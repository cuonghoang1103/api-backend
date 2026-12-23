/**
 * ============================================================
 * Social Feed Service — Personal Social Network
 * ============================================================
 *
 * Handles all business logic for the social feed module:
 * - Create, read, update, delete posts
 * - Like/unlike posts and comments
 * - Comment and reply threads
 * - Save/unsave posts to folders
 * - Share tracking
 * - Feed pagination with cursor-based navigation
 * - Rich query with author, media, like/comment counts
 */

import type { Prisma } from '@prisma/client';
import { prisma } from '../config/database.js';
import { AppError } from '../middleware/errorHandler.js';
import { registerSocketEmitter } from '../socket/messaging.socket.js';
import { deleteByUrls } from '../storage/uploadService.js';
import { getAcceptedFriendIds } from './friend.service.js';
import { logger } from '../utils/logger.js';
import { moKhoaNhac, moKhoaNhacMot, nhacChoBaiViet } from './nhac/nhacBaiViet.js';
import { batHieuUng, tinhMuc } from './nguoiDung/mucHoSo.js';
import { damBaoMfaAdmin, type MfaClaims } from './mfa/adminMfa.js';

// ─── Huy hiệu PRO trên bình luận (13/09/2026) ─────────────────────────────
//
// Bình luận trước đây không mang thông tin Pro nào, nên "Huy hiệu PRO" trong
// bảng quyền lợi thực chất chưa hiện ở đâu cả.
//
// Lấy `isPro` + `proExpiresAt` thay vì gọi `isProEffective()` cho từng bình
// luận: một trang có thể có 20 bình luận + 60 phản hồi, tức 80 truy vấn phụ
// chỉ để vẽ một cái viền. Hai cột này đi kèm ngay trong `select` sẵn có nên
// KHÔNG tốn thêm một vòng nào.
//
// ⚠️ CỐ Ý không tính admin ở đây. `isProEffective()` trả true cho admin,
// nhưng admin đã có huy hiệu riêng; gộp vào thì mọi bình luận của chủ web
// đều đeo nhãn PRO và nhãn đó mất ý nghĩa "người đã trả tiền".
const CHON_TAC_GIA = {
  id: true, username: true, fullName: true, avatarUrl: true,
  isPro: true, proExpiresAt: true, preferences: true,
} as const;

/** Pro CÒN HẠN hay không. `proExpiresAt = null` khi isPro = vĩnh viễn. */
function proConHan(u: { isPro?: boolean | null; proExpiresAt?: Date | null } | null | undefined): boolean {
  if (!u?.isPro) return false;
  return !u.proExpiresAt || u.proExpiresAt > new Date();
}

/** Bỏ cột nội bộ, chỉ để lại cờ `isPro` cho client. */
function tacGiaCongKhai<T extends { isPro?: boolean | null; proExpiresAt?: Date | null; preferences?: unknown }>(u: T | null | undefined) {
  if (!u) return u;
  const { proExpiresAt: _bo, preferences: _tuyChon, ...con } = u as T & { proExpiresAt?: Date | null; preferences?: unknown };
  return { ...con, isPro: proConHan(u), ...tinhMuc({ isPro: u.isPro, proExpiresAt: u.proExpiresAt, hieuUng: batHieuUng(u.preferences) }) };
}

// ─── Access control: post visibility ─────────────────────────────
//
// SECURITY: post `visibility` (PUBLIC | FRIENDS | PRIVATE) MUST be
// enforced server-side on every read path. We never trust a
// client-supplied `visibility` filter — doing so let anonymous
// callers pull everyone's PRIVATE posts via `?visibility=PRIVATE`.
//
// Rules:
//   • anonymous viewer → PUBLIC posts only
//   • logged-in viewer → PUBLIC, their OWN posts (any visibility),
//     or FRIENDS posts authored by an accepted friend
//
// `buildPostVisibilityWhere` returns a Prisma `where` fragment that
// AND-combines with the caller's other filters (authorId, cursor,
// type, …). `canViewPost` is the single-row equivalent for by-id
// reads.

export async function buildPostVisibilityWhere(
  currentUserId?: number,
): Promise<Record<string, unknown>> {
  if (!currentUserId) return { visibility: 'PUBLIC' };
  const friendIds = await getAcceptedFriendIds(currentUserId);
  return {
    OR: [
      { visibility: 'PUBLIC' },
      { authorId: currentUserId },
      { visibility: 'FRIENDS', authorId: { in: friendIds } },
    ],
  };
}

export async function canViewPost(
  post: { authorId: number; visibility: string },
  currentUserId?: number,
): Promise<boolean> {
  if (post.visibility === 'PUBLIC') return true;
  if (currentUserId && post.authorId === currentUserId) return true;
  if (post.visibility === 'FRIENDS' && currentUserId) {
    const friendIds = await getAcceptedFriendIds(currentUserId);
    return friendIds.includes(post.authorId);
  }
  return false;
}

/**
 * Returns true if the user has the ADMIN role. Used by delete
 * endpoints so admins can remove any post/comment on the feed.
 * We cache the check per-request via a Map because the same
 * userId can call multiple admin-gated deletes in one request.
 */
// SECURITY: cache admin status with a SHORT TTL (not process-lifetime).
// A demoted admin previously kept moderation powers until the process
// restarted because entries were never invalidated. 30s bounds the
// window while still absorbing bursts of admin-gated deletes in one
// request. (The requireRole/requireAdmin middlewares still re-check the
// DB every request — this cache only backs the social service-layer
// override.)
const ADMIN_CACHE_TTL_MS = 30_000;
const adminCheckCache = new Map<number, { value: boolean; expiresAt: number }>();
async function isUserAdmin(userId: number): Promise<boolean> {
  const cached = adminCheckCache.get(userId);
  if (cached && cached.expiresAt > Date.now()) return cached.value;
  const user = await prisma.user.findUnique({
    where: { id: userId },
    include: { roles: { include: { role: true } } },
  });
  const isAdmin = !user
    ? false
    : user.roles.some((ur) => {
        const name = ur.role.name.toUpperCase();
        return name === 'ADMIN' || name === 'ROLE_ADMIN' || name === 'SUPER_ADMIN' || name === 'ROLE_SUPER_ADMIN';
      });
  adminCheckCache.set(userId, { value: isAdmin, expiresAt: Date.now() + ADMIN_CACHE_TTL_MS });
  return isAdmin;
}

/** Reset the per-request admin cache. Call this from tests. */
export function _clearAdminCache() {
  adminCheckCache.clear();
}

// ─── Types ─────────────────────────────────────────────────────────

/**
 * Multi-bot AI news network (2026-10-11). One of these tags a feed post with
 * the bot channel that produced it; `null`/absent = a normal human post. The
 * home feed filters on it (GET /posts?newsCategory=claude); no filter = "All"
 * = everything (bot + human), exactly as before. Plain string union (not a
 * Prisma enum) so adding a channel needs no migration — the column is
 * VARCHAR(20) and `cleanNewsCategory` is the single gate that rejects anything
 * off this list before it reaches the DB.
 */
// 'hoc' (10/11/2026) = bài "Học mỗi ngày" của CuongMini (techTrends/hocFeed).
export const NEWS_CATEGORIES = ['claude', 'codex', 'gemini', 'antigravity', 'tech', 'ai-compare', 'hoc'] as const;
export type NewsCategory = (typeof NEWS_CATEGORIES)[number];
/** Coerce arbitrary input to a known channel or null (never store junk). */
export function cleanNewsCategory(v: unknown): NewsCategory | null {
  return typeof v === 'string' && (NEWS_CATEGORIES as readonly string[]).includes(v)
    ? (v as NewsCategory)
    : null;
}

export interface CreatePostInput {
  authorId: number;
  content: string;
  visibility?: 'PUBLIC' | 'FRIENDS' | 'PRIVATE';
  // News-channel tag for feed bots (see NEWS_CATEGORIES). Only the news bots
  // set this; the human composer route never passes it, so user posts stay
  // NULL. Invalid values are coerced to NULL in createPost.
  newsCategory?: NewsCategory | string | null;
  latitude?: number;
  longitude?: number;
  locationName?: string;
  // Optional YouTube URL. The frontend uses this when the user
  // pastes a YouTube link into the composer instead of uploading a
  // video file. Validation lives in the service layer (light check
  // — we accept any URL the renderer can later embed).
  youtubeUrl?: string;
  // Content-type bucket for the feed tabs. When omitted, the service
  // derives it from the attached media / youtubeUrl (see
  // deriveSocialPostType) so older API clients keep working.
  type?: 'POST' | 'VIDEO' | 'FILE';
  // Optional video category id (only meaningful for VIDEO posts). Flows
  // straight through `...postData` into the create, so no extra wiring
  // is needed beyond accepting it here.
  videoCategoryId?: number | null;
  // Composer checkbox "Hiện ở mục Tất cả". Only honoured for VIDEO posts
  // that picked a category; every other combination is forced to true in
  // createPost so a post can never become invisible on every surface.
  showInAll?: boolean;
  media?: Array<{
    type: string;
    url: string;
    thumbnail?: string;
    width?: number;
    height?: number;
    duration?: number;
    fileSize?: bigint;
    mimeType?: string;
    fileName?: string;
    alt?: string;
    sortOrder?: number;
  }>;
  // Phase 2 — optional poll attached to the post.
  poll?: {
    question: string;
    options: string[];
    multiChoice?: boolean;
    closesAt?: Date;
  };
  // Phase 4 add — Instagram-style music sticker (full version).
  // The composer picker passes the picked song id plus the
  // trimmed snippet offset (startSec to endSec, both seconds,
  // 1-second resolution, endSec <= startSec + 40). We persist
  // this as a PostMusic join row (1 post <-> 1 snippet). The
  // legacy `musicTrackId` / `musicStartSec` columns on SocialPost
  // remain (kept for old clients); new code uses `postMusic`.
  postMusic?: {
    songId: number;
    startSec?: number;
    endSec?: number;
  };
  // Phase 3 legacy fields. Kept for backward compat with the old
  // composer that didn't go through the new picker; they
  // produce the same PostMusic row on the server side.
  musicTrackId?: number;
  musicStartSec?: number;
}

export interface FeedOptions {
  cursor?: number;
  limit?: number;
  authorId?: number;
  visibility?: string;
  /** Filter feed to posts whose content contains this hashtag (case-insensitive). */
  hashtag?: string;
  // Phase 5 home upgrade: feed filter tabs.
  // • sort: 'recent' (default) or 'popular' (last 7 days, top by
  //   likes + comments + saves so the "Popular" tab feels alive
  //   without exposing spam-prone ranking signals).
  // • following: when true, restrict to posts whose authorId is
  //   in the viewer's following set. Requires `currentUserId`.
  sort?: 'recent' | 'popular';
  following?: boolean;
  // Content-type tab filter (home feed). When set, restrict the feed
  // to posts of this bucket; omitted/undefined = "Tất cả" (all types).
  type?: 'POST' | 'VIDEO' | 'FILE';
  // Video-category filter (home feed video pills). When set, restrict to
  // posts with this videoCategoryId. Only used alongside type=VIDEO.
  videoCategoryId?: number;
  // Multi-bot AI news channel filter. When set, restrict the feed to posts
  // of exactly this channel (claude · codex · gemini · antigravity · tech ·
  // ai-compare). Omitted/undefined = "Tất cả" = every post (bot + human),
  // which is the unchanged default.
  newsCategory?: string;
  // Bỏ hẳn bài của các loạt nhiều kỳ (100 Ngày Java/Database/Tiếng Anh) khỏi
  // kết quả. Dùng cho bảng tin chung, nơi chúng chiếm 82% số bài và dìm hết
  // bài thường; các loạt có màn riêng của mình để xem theo ngày.
  excludeSeries?: boolean;
}

/**
 * Derive a post's content-type bucket from its media + youtubeUrl.
 * Mirrors the SQL backfill in the add_social_post_type migration so a
 * post created without an explicit `type` lands in the same tab whether
 * it's classified at write time (here) or by the migration.
 *   VIDEO: any VIDEO media or a YouTube link.
 *   FILE:  no video, but has FILE / CODE_FILE media.
 *   POST:  everything else (text, images, polls).
 */
export function deriveSocialPostType(
  media: Array<{ type: string }> | undefined,
  youtubeUrl?: string | null,
): 'POST' | 'VIDEO' | 'FILE' {
  const list = media ?? [];
  if (youtubeUrl || list.some((m) => m.type === 'VIDEO')) return 'VIDEO';
  if (list.some((m) => m.type === 'FILE' || m.type === 'CODE_FILE')) return 'FILE';
  return 'POST';
}

export interface CommentInput {
  userId: number;
  postId: number;
  parentId?: number;
  content: string;
  // Optional @mention list. Either Int[] or string[] of numeric
  // ids; coerced in the service. Stored verbatim on the comment
  // so the notification job can fan out without re-parsing the
  // text body.
  mentions?: Array<number | string>;
  // Optional rich media (GIF / sticker), mirrors Message.mediaUrl/Kind.
  mediaUrl?: string | null;
  mediaKind?: string | null;
}

// ─── Post CRUD ────────────────────────────────────────────────────

export async function createPost(input: CreatePostInput) {
  const { media, poll, ...postData } = input;

  // Validate poll first so we don't half-create a post with
  // an invalid poll attached.
  let pollCreateData: any = undefined;
  if (poll) {
    const q = poll.question?.trim();
    if (!q) throw new AppError('Poll question is required', 400, 'POLL_QUESTION_REQUIRED');
    if (q.length > 500) throw new AppError('Poll question is too long', 400, 'POLL_QUESTION_TOO_LONG');
    if (!Array.isArray(poll.options) || poll.options.length < 2 || poll.options.length > 10) {
      throw new AppError('A poll must have between 2 and 10 options', 400, 'POLL_OPTIONS_RANGE');
    }
    const cleaned = poll.options.map((o) => (o ?? '').toString().trim()).filter(Boolean);
    if (cleaned.length !== poll.options.length) {
      throw new AppError('Poll options cannot be blank', 400, 'POLL_OPTIONS_BLANK');
    }
    if (cleaned.some((o) => o.length > 255)) {
      throw new AppError('Each poll option must be 255 characters or less', 400, 'POLL_OPTION_TOO_LONG');
    }
    pollCreateData = {
      create: {
        question: q,
        multiChoice: !!poll.multiChoice,
        closesAt: poll.closesAt || undefined,
        options: {
          create: cleaned.map((text, sortOrder) => ({ text, sortOrder })),
        },
      },
    };
  }

  // Resolve the content-type bucket: trust an explicit choice from the
  // composer, otherwise derive from the attached media / youtubeUrl.
  const resolvedType = postData.type ?? deriveSocialPostType(media, postData.youtubeUrl);

  // ─── Phase 5 — music sticker sanity-check ───────────────────────
  // If the composer is attaching a track, validate it exists AND
  // is active BEFORE we touch the social_posts table. Without this
  // check a typo'd / hidden / deleted songId would either:
  //   1. fail with an opaque Prisma FK error after the post row is
  //      created, leaving a half-built post in the DB, OR
  //   2. succeed with an orphaned PostMusic row pointing at a
  //      non-existent Song.
  // We surface a clear 400 to the composer so the picker can react.
  const songId =
    input.postMusic?.songId ?? input.musicTrackId ?? null;
  if (songId != null) {
    const song = await prisma.song.findUnique({
      where: { id: songId },
      select: { id: true, isActive: true },
    });
    if (!song) {
      throw new AppError(
        `Bài nhạc #${songId} không tồn tại — vui lòng chọn bài khác.`,
        400,
        'SONG_NOT_FOUND',
      );
    }
    if (!song.isActive) {
      throw new AppError(
        `Bài nhạc "${songId}" đã bị ẩn — vui lòng chọn bài khác.`,
        400,
        'SONG_INACTIVE',
      );
    }
  }

  const post = await (prisma.socialPost.create as any)({
    data: {
      ...(postData as Record<string, unknown>),
      // (the `as Record<string, unknown>` above widens the legacy
      // PostCreateInput type enough that TypeScript lets us add
      // the new postMusic / type / resolvedType fields without
      // fighting the Prisma generated types. The Prisma runtime
      // doesn't care about extra fields at the type level — it
      // only validates at query time.)
      type: resolvedType,
      // News-channel tag (multi-bot AI news). Coerced to a known channel or
      // NULL so an arbitrary string can never reach the column. Set AFTER the
      // `...postData` spread so it always wins.
      newsCategory: cleanNewsCategory((input as { newsCategory?: unknown }).newsCategory),
      // "Hiện ở mục Tất cả" — only a VIDEO post WITH a category may opt
      // out of the no-category feeds; anything else is forced visible so
      // a post can't end up hidden everywhere (e.g. unchecked box but no
      // category picked, or a plain text post).
      showInAll:
        resolvedType === 'VIDEO' && postData.videoCategoryId
          ? postData.showInAll !== false
          : true,
      // Phase 3 — music sticker. We pass these top-level (not
      // through `...postData`) because the destructure above
      // already stripped them out into `input` directly. Both
      // are optional; Prisma skips them when undefined.
      //
      // Phase 4 update: the composer picker now passes a
      // `postMusic` block (songId + startSec + endSec) which
      // is the canonical source. The legacy `musicTrackId` /
      // `musicStartSec` fields still work (so old callers /
      // unsynced drafts don't break), but new clients use the
      // structured PostMusic row.
      ...(input.postMusic != null
        ? {
            postMusic: {
              create: {
                songId: input.postMusic.songId,
                startSec: input.postMusic.startSec ?? 0,
                endSec: input.postMusic.endSec ?? null,
              },
            },
          }
        : input.musicTrackId != null
        ? {
            // Legacy single-column path. The comment promised
            // "translate to the PostMusic row" but the code
            // only wrote the legacy columns — the actual
            // PostMusic join was never created. The serializer
            // reads from `post.postMusic.song`, so without the
            // join row the music sticker has no audio data on
            // the frontend and MusicSticker errors out with
            // "Khong the phat track nay". Create the join row
            // here too so both legacy and new composer flows
            // produce the same shape.
            musicTrackId: input.musicTrackId,
            musicStartSec: input.musicStartSec ?? null,
            postMusic: {
              create: {
                songId: input.musicTrackId,
                startSec: input.musicStartSec ?? 0,
                endSec: null,
              },
            },
          }
        : { poll: undefined }) as Record<string, unknown>,
      media: media ? {
        createMany: {
          // Server-side sanitizing: browser-local object/data URLs must never
          // be persisted — they only resolve inside the session that created
          // them, so a stored one is a permanently broken asset for every
          // viewer (8 posts shipped blob: posters this way, 2026-06-20→27).
          // A blob/data `url` means the upload never actually happened, so
          // the whole item is dropped; a blob/data `thumbnail` is nulled and
          // the player simply starts without a poster.
          data: media
            .filter((m: any) => m.url && !/^(blob|data):/i.test(m.url))
            .map((m: any, idx: number) => ({
            type: m.type,
            url: m.url,
            thumbnail: m.thumbnail && !/^(blob|data):/i.test(m.thumbnail) ? m.thumbnail : null,
            width: m.width,
            height: m.height,
            duration: m.duration,
            fileSize: m.fileSize ? BigInt(m.fileSize) : undefined,
            mimeType: m.mimeType,
            fileName: m.fileName,
            alt: m.alt,
            sortOrder: m.sortOrder ?? idx,
          })),
        },
      } : undefined,
      poll: pollCreateData,
    },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          fullName: true,
          displayName: true,
          avatarUrl: true,
        },
      },
      media: {
        orderBy: { sortOrder: 'asc' as const },
      },
      poll: {
        include: { options: { orderBy: { sortOrder: 'asc' as const } } },
      },
      postMusic: { include: { song: true } },
      _count: {
        select: {
          likes: true,
          comments: true,
          saves: true,
        },
      },
    },
  });

  // Run the same shape the feed uses so the freshly created post
  // matches what PostCard / PostPoll expect. Without this the card
  // crashes because `isLiked` / `poll.userVotes` / `likesCount` are
  // missing on the response — only the feed enriches them.
  const freshUserVotes = post.poll
    ? (await prisma.socialPollVote.findMany({
        where: { pollId: post.poll.id, userId: input.authorId },
        select: { optionId: true },
      })).map((v) => v.optionId)
    : [];

  // Phase 5 home upgrade: ping every follower so the feed banner
  // can show "X bài viết mới" without polling. We only ping
  // PUBLIC + FRIENDS posts; PRIVATE never triggers a banner.
  // The actual feed fetch is still on the client (cursor fetch) —
  // we just emit a tiny ping here.
  if (post.visibility !== 'PRIVATE') {
    pingFollowersAboutNewPost(post.authorId, post.id);
  }

  // ─── Confirm pending uploads ─────────────────────────────────────────────
  // Any PendingUpload rows whose r2Key matches a media URL on this
  // post should be marked CONFIRMED so the nightly cron skips them
  // during cleanup. This handles the case where the user successfully
  // posts — the uploaded videos should NOT be deleted as orphans.
  if (media && media.length > 0) {
    const mediaUrls = media.map((m) => m.url);
    await prisma.pendingUpload.updateMany({
      where: {
        userId: input.authorId,
        status: 'PENDING',
        url: { in: mediaUrls },
      },
      data: { status: 'CONFIRMED' },
    }).catch(() => {
      // Non-fatal: if the table doesn't exist yet, skip
      logger.warn('[social] pending_upload confirmation skipped');
    });
  }

  return moKhoaNhacMot(serializePost(post, {
    currentUserId: input.authorId,
    pollUserVotes: freshUserVotes,
  }), input.authorId);
}

// ─── Phase 5 home upgrade: socket ping for "X bài viết mới" ─────
// Fire-and-forget so the createPost response stays fast. We
// intentionally do NOT await — the user is already seeing the
// new post in their composer-out / optimistic-insert path; this
// ping is only for *other* viewers' feeds.
function pingFollowersAboutNewPost(authorId: number, _postId: number): void {
  // Fetch the followers list in the background and emit a ping.
  // We don't surface errors — socket unreachability is non-fatal.
  setImmediate(async () => {
    try {
      const emitter = registerSocketEmitter();
      if (!emitter) return; // socket not ready yet, skip
      const followers = await prisma.follow.findMany({
        where: { followingId: authorId },
        select: { followerId: true },
      });
      // We send a single "new posts available" count rather than
      // the post itself — the client calls /posts?cursor= to pick
      // up new ones so the socket payload stays tiny.
      for (const f of followers) {
        emitter.emit('feed:has-new', { viewerId: f.followerId, count: 1 });
      }
    } catch {
      // Swallow — logging here would just spam logs when socket
      // is offline. Next REST poll will pick up the new post.
    }
  });
}

export async function getPostById(postId: number, currentUserId?: number) {
  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    include: {
      author: {
        select: {
          id: true,
          username: true,
          fullName: true,
          displayName: true,
          avatarUrl: true,
        },
      },
      media: {
        orderBy: { sortOrder: 'asc' as const },
      },
      poll: {
        include: { options: { orderBy: { sortOrder: 'asc' as const } } },
      },
      postMusic: { include: { song: true } },
      _count: {
        select: {
          likes: true,
          comments: true,
          saves: true,
        },
      },
      likes: currentUserId ? {
        where: { userId: currentUserId },
        select: { id: true, userId: true },
      } : false,
      saves: currentUserId ? {
        where: { userId: currentUserId },
        select: { id: true, userId: true, folder: true },
      } : false,
    },
  });

  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  // SECURITY: enforce visibility on by-id reads. Return 404 (not
  // 403) so we don't leak the existence of a private post.
  if (!(await canViewPost(post, currentUserId))) {
    throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  }

  // Augment poll with the viewer's vote(s) so the UI can show the
  // selected state immediately. Skip for anonymous viewers.
  const pollUserVotes = post.poll && currentUserId
    ? (await prisma.socialPollVote.findMany({
        where: { pollId: post.poll.id, userId: currentUserId },
        select: { optionId: true },
      })).map((v) => v.optionId)
    : [];

  // ─── Reaction breakdown (groupBy SocialLike.type) ─────────────
  // SocialLike.type stores the reaction type (LIKE / LOVE / HAHA /
  // SAD / ANGRY). The groupBy gives per-type counts so PostCard
  // can render the emoji stack without an extra round-trip.
  const grouped = await prisma.socialLike.groupBy({
    by: ['type'],
    where: { postId: post.id },
    _count: { type: true },
  });
  // Dựng TỪ `REACTION_TYPES` chứ không liệt kê tay: thêm một loại ở trên mà
  // quên sửa chỗ này thì `row.type in reactionBreakdown` trượt và loại mới
  // luôn đếm 0 — hỏng câm, không lỗi nào.
  const reactionBreakdown = boDemCamXucRong();
  for (const row of grouped as Array<{ type: string; _count: { type: number } }>) {
    if (row.type in reactionBreakdown) {
      reactionBreakdown[row.type as ReactionType] = row._count.type;
    }
  }
  // myReactionType: read the current user's reaction row from
  // SocialLike. The LIKE button stores 'LIKE'; the emoji picker
  // stores LOVE / HAHA / SAD / ANGRY in the same column.
  const myReactionType = currentUserId
    ? (post.likes as Array<{ type: string }> | undefined)?.[0]?.type ?? null
    : null;

  // Phase 6 — legacy music lookup. Same pattern as in getFeed.
  // See the comment there for the rationale.
  if (post.musicTrackId && !post.postMusic?.song) {
    const song = await prisma.song.findUnique({
      where: { id: post.musicTrackId },
      select: { id: true, title: true, artist: true, audioUrl: true, coverImage: true, durationSec: true },
    });
    if (song) (post as any)._song = song;
  }

  return moKhoaNhacMot(serializePost(post, {
    currentUserId,
    pollUserVotes,
    reactionBreakdown,
    myReactionType,
  }), currentUserId);
}

export async function deletePost(postId: number, userId: number, mfaClaims?: MfaClaims) {
  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    select: {
      authorId: true,
      // Fetch media URLs BEFORE deleting — needed to clean up R2.
      // SocialMedia has `onDelete: Cascade`, so media rows vanish
      // the moment we delete the post. We must grab URLs first.
      media: { select: { url: true, thumbnail: true } },
    },
  });

  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  // Allow post author OR any user with the ADMIN role to delete.
  // This implements the requirement "admin có quyền cao nhất trong n,
  // có thể xoá bài viết của bất kì user hay tài khoản nào".
  if (post.authorId !== userId) {
    if (!(await isUserAdmin(userId))) throw new AppError('Unauthorized', 403, 'FORBIDDEN');
    // Xoá bài NGƯỜI KHÁC = dùng quyền admin ⇒ step-up MFA.
    await damBaoMfaAdmin(userId, mfaClaims);
  }

  // ── Best-effort R2 cleanup ─────────────────────────────────────
  // Collect every storage URL attached to this post so we can delete
  // the backing R2 objects after the DB row is gone.
  // deleteByUrls() is safe to call even when URLs point to
  // local/dev storage or are null/empty — it only acts on real R2 keys.
  const urlsToDelete: string[] = [];

  for (const m of post.media) {
    if (m.url) urlsToDelete.push(m.url);
    if (m.thumbnail) urlsToDelete.push(m.thumbnail);
  }

  // Fire-and-forget: deleting R2 objects must NOT block or fail the
  // DB transaction. If the R2 delete fails we log a warning but still
  // confirm the post deletion so the user's delete action succeeds.
  void deleteByUrls(urlsToDelete).catch((err) => {
    console.warn('[social] R2 cleanup failed after post delete:', postId, err?.message);
  });

  await prisma.socialPost.delete({ where: { id: postId } });
  return { message: 'Post deleted' };
}

export async function updatePost(postId: number, userId: number, data: {
  content?: string;
  visibility?: string;
}) {
  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    select: { authorId: true },
  });

  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');
  if (post.authorId !== userId) throw new AppError('Unauthorized', 403, 'FORBIDDEN');

  const updated = await prisma.socialPost.update({
    where: { id: postId },
    data,
    include: {
      author: {
        select: CHON_TAC_GIA,
      },
      media: { orderBy: { sortOrder: 'asc' } },
      postMusic: { include: { song: true } },
      _count: { select: { likes: true, comments: true, saves: true } },
    },
  });

  return {
    ...updated,
    author: tacGiaCongKhai(updated.author),
    postMusic: null, // không trả dòng Song thô (có link R2) — giao diện chỉ cần nội dung vừa sửa
    likesCount: updated._count.likes,
    commentsCount: updated._count.comments,
    savesCount: updated._count.saves,
  };
}

// ─── Feed ────────────────────────────────────────────────────────

export async function getFeed(options: FeedOptions & { currentUserId?: number }) {
  const { cursor, limit = 20, authorId, currentUserId, hashtag, sort = 'recent', following, type, videoCategoryId, excludeSeries, newsCategory } = options;
  // Only a known channel narrows the feed; anything else behaves as "no
  // filter" (= everything), so a bad query string can never hide the feed.
  const newsCategoryFilter = cleanNewsCategory(newsCategory);

  // SECURITY: enforce post visibility server-side. We intentionally
  // ignore any client-supplied `visibility` filter — it was the
  // vector that let anonymous callers read everyone's PRIVATE posts.
  const visibilityWhere = await buildPostVisibilityWhere(currentUserId);

  // Phase 5 home upgrade: "Following" tab. Only return posts from
  // authors the viewer follows. Anonymous viewers (no currentUserId)
  // fall back to the public recent feed.
  let followingAuthorIds: number[] | undefined;
  if (following && currentUserId) {
    const edges = await prisma.follow.findMany({
      where: { followerId: currentUserId },
      select: { followingId: true },
    });
    followingAuthorIds = edges.map((e) => e.followingId);
    // No follows yet → empty feed rather than "show everyone".
    if (followingAuthorIds.length === 0) {
      return { items: [], nextCursor: null, hasMore: false, sort };
    }
  }

  // Keyset (createdAt, id) — 01/11/2026. Trước đây lọc `id < cursor` nhưng sắp theo createdAt ⇒ bài có
  // createdAt lệch thứ tự id (nhập/hẹn giờ/bot tin) bị LẶP hoặc SÓT khi cuộn. Con trỏ vẫn là id (app cũ không đổi).
  const sauConTro = cursor ? await keysetSauBai(cursor) : null;
  const posts = await prisma.socialPost.findMany({
    where: {
      ...visibilityWhere,
      ...(authorId ? { authorId } : {}),
      ...(followingAuthorIds ? { authorId: { in: followingAuthorIds } } : {}),
      ...(sauConTro ? { AND: [sauConTro] } : {}),
      // Hashtag filter: ILIKE '%#tag%' — uses the GIN trigram index on
      // social_posts.content (created at startup if pg_trgm is available).
      ...(hashtag ? { content: { contains: `#${hashtag}`, mode: 'insensitive' as const } } : {}),
      // Content-type tab filter (Bài viết / Video / File). Omitted = all.
      ...(type ? { type } : {}),
      // Multi-bot news channel filter. Omitted = "Tất cả" = every post.
      ...(newsCategoryFilter ? { newsCategory: newsCategoryFilter } : {}),
      // Loại bài thuộc các LOẠT NHIỀU KỲ khỏi bảng tin chung.
      //
      // Vì sao cần: đo 20/08/2026, bảng tin có 165 bài thì 135 là bài của ba
      // loạt (Java 100, Database 30, Tiếng Anh 5) — tức 82%. Người mở bảng tin
      // "Tất cả" gần như chỉ thấy bài học, còn bài thường bị đẩy chìm.
      //
      // Lọc ở ĐÂY chứ không ở client: nếu client tự bỏ, mỗi lượt tải 20 bài chỉ
      // còn ~4 bài hiện lên, cuộn mãi không hết trang, và số đếm ở tab cũng sai.
      ...(excludeSeries
        ? { NOT: SERIES_TAGS.map((tag) => ({ content: { contains: `#${tag}-`, mode: 'insensitive' as const } })) }
        : {}),
      // Video-category filter (home feed video pills). Omitted = all
      // categories — but then posts that opted out of "Tất cả"
      // (showInAll=false) are excluded. Profile feeds (authorId) skip the
      // exclusion so an author always sees their own posts in full.
      ...(videoCategoryId ? { videoCategoryId } : authorId ? {} : { showInAll: true }),
      // "Popular" tab: scope to last 7 days so the ranking doesn't
      // freeze on all-time favourites. We sort by composite score
      // below (likes*2 + comments + saves).
      ...(sort === 'popular' ? { createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } } : {}),
    },
    // For popular we want a weighted ranking, not pure createdAt;
    // pagination is keyset on (createdAt, id) — id is the tiebreaker.
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    include: {
      author: {
        select: {
          id: true,
          username: true,
          fullName: true,
          displayName: true,
          avatarUrl: true,
        },
      },
      videoCategory: { select: { id: true, name: true, slug: true } },
      media: {
        orderBy: { sortOrder: 'asc' as const },
        select: {
          id: true,
          type: true,
          url: true,
          thumbnail: true,
          width: true,
          height: true,
          duration: true,
          mimeType: true,
          // fileName + fileSize power the File tab's download rows.
          // Additive to the select; existing readers ignore them.
          fileName: true,
          fileSize: true,
          alt: true,
          sortOrder: true,
        },
      },
      poll: {
        include: { options: { orderBy: { sortOrder: 'asc' as const } } },
      },
      postMusic: { include: { song: true } },
      _count: {
        select: {
          likes: true,
          comments: true,
          saves: true,
        },
      },
      likes: currentUserId ? {
        where: { userId: currentUserId },
        select: { id: true, type: true },
      } : false,
      saves: currentUserId ? {
        where: { userId: currentUserId },
        select: { id: true, folder: true },
      } : false,
    },
  });

  const hasNextPage = posts.length > limit;
  let items = hasNextPage ? posts.slice(0, limit) : posts;

  // Phase 5 home upgrade: for the "Popular" tab we re-rank by a
  // composite engagement score (likes*2 + comments + saves) so the
  // feed shows what's trending, not just what's newest. The DB
  // still scans by createdAt (with a 7-day cutoff), and we re-rank
  // in memory — fine for limit<=50.
  if (sort === 'popular') {
    items = [...items].sort((a: any, b: any) => {
      const scoreA = a._count.likes * 2 + a._count.comments + a._count.saves;
      const scoreB = b._count.likes * 2 + b._count.comments + b._count.saves;
      if (scoreB !== scoreA) return scoreB - scoreA;
      // Tiebreaker: newer wins.
      return b.id - a.id;
    });
  }

  const nextCursor = hasNextPage ? items[items.length - 1]?.id : null;

  // Bulk-load the viewer's poll votes for the visible polls to avoid
  // an N+1 query. The PostCard needs userVotes to highlight the
  // selected state in the bars.
  const pollIds = items.map((p: any) => p.poll?.id).filter((x: any) => Boolean(x));
  const pollVotesByPollId = currentUserId
    ? await loadPollVotes(pollIds, currentUserId)
    : {};

  // Per-post reaction breakdown + viewer's own reaction type. We
  // do a single groupBy across the visible post ids so the
  // PostCard can render the emoji stack without N extra queries.
  const postIds = items.map((p: any) => p.id);
  const reactionGrouped = postIds.length > 0
    ? await prisma.socialLike.groupBy({
        by: ['postId', 'type'],
        where: { postId: { in: postIds } },
        _count: { type: true },
      })
    : [];
  const breakdownByPost = new Map<number, Record<ReactionType, number>>();
  for (const row of reactionGrouped as Array<{ postId: number; type: string; _count: { type: number } }>) {
    let cur = breakdownByPost.get(row.postId);
    if (!cur) {
      cur = boDemCamXucRong();
      breakdownByPost.set(row.postId, cur);
    }
    if (row.type in cur) {
      cur[row.type as ReactionType] = row._count.type;
    }
  }

  // Phase 6 — bulk-load songs for legacy posts. Posts created
  // BEFORE the Phase-4 / Phase-5 fixes only have the legacy
  // `musicTrackId` column populated (the PostMusic join row was
  // never created). The new serializer handles the canonical
  // `post.postMusic.song` join, but legacy posts need a direct
  // song lookup. We do ONE query per feed load (instead of N+1)
  // and attach the song row to each legacy post as `_song`.
  const legacySongIds = items
    .filter((p: any) => p.musicTrackId && !p.postMusic?.song)
    .map((p: any) => p.musicTrackId)
    .filter((id: any, idx: number, arr: any[]) => arr.indexOf(id) === idx);
  let songsById = new Map<number, any>();
  if (legacySongIds.length > 0) {
    const songs = await prisma.song.findMany({
      where: { id: { in: legacySongIds } },
      select: { id: true, title: true, artist: true, audioUrl: true, coverImage: true, durationSec: true },
    });
    songsById = new Map(songs.map((s) => [s.id, s]));
  }

  return {
    data: await moKhoaNhac(items.map((post: any) => {
      // Attach the pre-loaded song as `_song` for legacy posts so
      // serializePost can read it without a per-post query.
      if (post.musicTrackId && !post.postMusic?.song && songsById.has(post.musicTrackId)) {
        post._song = songsById.get(post.musicTrackId);
      }
      return serializePost(post, {
        currentUserId,
        pollUserVotes: pollVotesByPollId[post.poll?.id] || [],
        reactionBreakdown: breakdownByPost.get(post.id) ?? boDemCamXucRong(),
        // SocialLike.type stores the reaction type (LIKE / LOVE / HAHA /
        // SAD / ANGRY). Both the legacy LIKE button and the new emoji
        // picker write to this column so this single read covers both.
        myReactionType:
          (post.likes as Array<{ type: string }> | undefined)?.[0]?.type ?? null,
      });
    }), currentUserId),
    pagination: {
      nextCursor,
      hasNextPage,
      limit,
    },
  };
}

/**
 * Per-content-type counts for the home feed tabs (Tất cả / Bài viết /
 * Video / File). Mirrors the default feed scope so each tab's badge
 * matches what it will actually show. One cheap GROUP BY; the frontend
 * fetches it once per visit (and after composing a post).
 */
export async function getFeedCounts(options: { visibility?: string; excludeSeries?: boolean } = {}) {
  const where = {
    ...(options.visibility ? { visibility: options.visibility } : {}),
    // Match what the "Tất cả" surfaces actually render: posts that opted
    // out of the no-category feeds don't count toward the tab badges.
    showInAll: true,
    // Phải nhận CÙNG cờ với `getFeed`, không thì con số trên tab đếm cả bài
    // của các loạt mà danh sách bên dưới lại không hiện chúng — tab ghi 165
    // rồi cuộn ra 30 bài là hết.
    ...(options.excludeSeries
      ? { NOT: SERIES_TAGS.map((tag) => ({ content: { contains: `#${tag}-`, mode: 'insensitive' as const } })) }
      : {}),
  };
  const grouped = await prisma.socialPost.groupBy({
    by: ['type'],
    where,
    _count: { _all: true },
  });
  const counts = { all: 0, post: 0, video: 0, file: 0 };
  for (const g of grouped as Array<{ type: string; _count: { _all: number } }>) {
    const n = g._count._all;
    counts.all += n;
    if (g.type === 'VIDEO') counts.video += n;
    else if (g.type === 'FILE') counts.file += n;
    else counts.post += n;
  }
  return counts;
}

/**
 * Bulk-loads the viewer's poll votes for a list of poll ids. Used by
 * both the feed and the single-post page so the renderer can highlight
 * the options the viewer voted for.
 */
async function loadPollVotes(
  pollIds: (number | undefined | null)[],
  currentUserId: number,
): Promise<Record<number, number[]>> {
  const filtered = pollIds.filter((x): x is number => typeof x === 'number' && !Number.isNaN(x));
  if (filtered.length === 0) return {};
  const userVotes = await prisma.socialPollVote.findMany({
    where: { pollId: { in: filtered }, userId: currentUserId },
    select: { pollId: true, optionId: true },
  });
  return userVotes.reduce((acc, v) => {
    (acc[v.pollId] ||= []).push(v.optionId);
    return acc;
  }, {} as Record<number, number[]>);
}

/**
 * Bulk-load per-post reaction breakdown + the viewer's poll votes for a
 * list of already-fetched posts. Extracted from getFeed so OTHER readers
 * (e.g. the profile "Bài viết" tab in user.routes) produce the SAME
 * interaction data — without this, reactions/poll state render empty on
 * those surfaces even though the counts exist in the DB. One groupBy +
 * one votes query, no N+1.
 */
export async function loadReactionData(
  posts: Array<{ id: number; poll?: { id: number } | null }>,
  currentUserId?: number,
): Promise<{
  breakdownByPost: Map<number, Record<ReactionType, number>>;
  pollVotesByPollId: Record<number, number[]>;
}> {
  const postIds = posts.map((p) => p.id);
  const pollIds = posts.map((p) => p.poll?.id).filter((x): x is number => Boolean(x));
  const [reactionGrouped, pollVotesByPollId] = await Promise.all([
    postIds.length > 0
      ? prisma.socialLike.groupBy({ by: ['postId', 'type'], where: { postId: { in: postIds } }, _count: { type: true } })
      : Promise.resolve([] as Array<{ postId: number; type: string; _count: { type: number } }>),
    currentUserId ? loadPollVotes(pollIds, currentUserId) : Promise.resolve({} as Record<number, number[]>),
  ]);
  const breakdownByPost = new Map<number, Record<ReactionType, number>>();
  for (const row of reactionGrouped as Array<{ postId: number; type: string; _count: { type: number } }>) {
    let cur = breakdownByPost.get(row.postId);
    if (!cur) {
      cur = boDemCamXucRong();
      breakdownByPost.set(row.postId, cur);
    }
    if (row.type in cur) cur[row.type as ReactionType] = row._count.type;
  }
  return { breakdownByPost, pollVotesByPollId };
}

/**
 * Shape a Prisma post + viewer-scoped data into the wire format the
 * frontend expects. Centralised so createPost, getFeed, getPostById
 * and any other reader all return the same shape — otherwise a
 * freshly-created post (with no likes/saves yet) would crash the
 * PostCard because `likesCount` / `isLiked` / `poll.userVotes` are
 * missing.
 */
export function serializePost(
  post: any,
  opts: {
    currentUserId?: number;
    pollUserVotes?: number[];
    // Reaction breakdown + viewer's own reaction type (added 2026-06-20).
    // These are optional so legacy callers (createPost) keep working
    // — the resulting post just won't carry the new fields. PostCard
    // falls back to a default when the fields are missing.
    reactionBreakdown?: Record<ReactionType, number>;
    myReactionType?: string | null;
  } = {},
) {
  const { currentUserId, pollUserVotes, reactionBreakdown, myReactionType } = opts;
  return {
    id: post.id,
    content: post.content,
    visibility: post.visibility,
    latitude: post.latitude ?? null,
    longitude: post.longitude ?? null,
    locationName: post.locationName ?? null,
    // `youtubeUrl` may not be selected by every query — fall back to
    // null so the renderer can defensively check.
    youtubeUrl: post.youtubeUrl ?? null,
// Phase 3 add — Instagram-style music sticker. When the
    // include selected `musicTrack`, we pass it through; when
    // not, we still expose the raw musicTrackId so the client
    // can fetch the track separately if it needs to render the
    // sticker (it falls back to looking up by id).
    //
    // ─── Phase 4 fix (2026-06-28) ────────────────────────────
    // The old SocialPost had a `musicTrack` relation directly on
    // the post. Phase 4 moved the relation to a separate
    // PostMusic join table (1-1 with the post + song metadata),
    // so the legacy `post.musicTrack` field is now always
    // `undefined`. The PostCard frontend, however, still reads
    // `post.musicTrack` — and `MusicSticker.tsx` expects a
    // shape compatible with `MusicTrackMini`. Without this
    // mapping, the sticker NEVER renders on the new posts
    // written via the Phase-4 composer. We map the join into
    // the legacy field here so the frontend keeps working.
    //
    // ─── Phase 6 fix (2026-06-28) ────────────────────────────
    // Legacy posts written BEFORE the Phase-4 / Phase-5 fixes
    // only have the legacy `musicTrackId` column populated (the
    // PostMusic join row was never created — see the
    // `createPost` legacy-branch fix earlier). For those posts
    // `post.postMusic` is null but `post.musicTrackId` is set,
    // so the `post.postMusic?.song` check above would yield
    // null and the user would see a post-with-no-music.
    //
    // The serializer does an extra Prisma lookup (`song` here)
    // ONLY when (a) the new join row is missing AND (b) the
    // legacy musicTrackId column is populated. The lookup is
    // cheap because the Song table is small (≤ a few hundred
    // rows in practice) AND we cache nothing — the same lookup
    // was effectively being done on every feed load anyway via
    // the (broken) postMusic join.
    musicTrackId: post.musicTrackId ?? (post.postMusic?.songId ?? null),
    musicStartSec: post.musicStartSec ?? (post.postMusic?.startSec ?? null),
    // End of the trimmed snippet (null = play to the track's end). Only the
    // PostMusic join carries this; there's no denormalized column.
    musicEndSec: post.postMusic?.endSec ?? null,
    // Mặc định KHOÁ; `moKhoaNhac` (services/nhac/nhacBaiViet.ts) mở cho người được nghe. Bài cũ chỉ có cột
    // `musicTrackId` thì getFeed/getPostById đã gắn sẵn dòng Song vào `post._song`.
    musicTrack: nhacChoBaiViet(post.postMusic?.song ?? post._song) ?? ((post as any).musicTrack ?? null),
    // Content-type bucket for the feed tabs / per-type badge. Falls back
    // to POST for any row/query that didn't select it.
    type: post.type ?? 'POST',
    // Multi-bot AI news channel (null for normal human posts). The frontend
    // uses this to render the per-bot badge and to power the channel filter.
    newsCategory: post.newsCategory ?? null,
    viewCount: post.viewCount ?? 0,
    createdAt: post.createdAt,
    updatedAt: post.updatedAt,
    author: post.author,
    // `fileSize` on SocialMedia is a Prisma BigInt; JSON.stringify
    // throws "Do not know how to serialize a BigInt" when we try
    // to ship it across the wire. Convert to a regular number
    // (the cap is 500MB for video which fits safely in a JS
    // double). `fileName` is included so the post card can show
    // the original filename on the download row.
    media: (post.media ?? []).map((m: any) => ({
      ...m,
      fileSize:
        typeof m.fileSize === 'bigint' ? Number(m.fileSize) : m.fileSize ?? null,
    })),
    poll: post.poll
      ? {
          ...post.poll,
          userVotes:
            pollUserVotes ??
            (currentUserId ? [] : []),
        }
      : null,
    likesCount: post._count?.likes ?? 0,
    commentsCount: post._count?.comments ?? 0,
    savesCount: post._count?.saves ?? 0,
    // Phase 6 — sharesCount and isShared
    sharesCount: post.sharesCount ?? 0,
    // ⚠️ Cặp ngoặc quanh `?? 0` là BẮT BUỘC. Không có nó, JavaScript đọc
    //     (x)?.length ?? 0 > 0
    // thành
    //     (x)?.length ?? (0 > 0)
    // vì `>` ưu tiên cao hơn `??`. Khi `length` tồn tại thì biểu thức trả về
    // chính CON SỐ đó, không phải boolean — `isLiked: 1` thay vì `isLiked: true`.
    //
    // Web viết bằng JS nên không ai phát hiện suốt nhiều tháng: 0/1 dùng được
    // y như false/true trong mọi câu `if`. Nhưng app iOS giải mã JSON theo
    // kiểu chặt, gặp số ở chỗ khai Bool là hỏng NGAY — và hỏng cả mảng, nên
    // TOÀN BỘ bảng tin trắng trơn chứ không phải mất mỗi một trường.
    // Tìm ra 19/08/2026 khi dựng app iOS.
    isLiked: currentUserId ? ((post.likes as unknown[] | undefined)?.length ?? 0) > 0 : false,
    isSaved: currentUserId ? ((post.saves as unknown[] | undefined)?.length ?? 0) > 0 : false,
    isShared: currentUserId ? ((post.shares as unknown[] | undefined)?.length ?? 0) > 0 : false,
    // ─── Reaction fields (added 2026-06-20) ────────────────────
    // The user's current reaction type (or null if they haven't
    // reacted). PostCard reads this to highlight the right emoji.
    myReaction: myReactionType ?? null,
    // Per-type counts. Empty default so the PostCard can always
    // call `breakdown.LIKE` without a null check.
    reactionBreakdown: reactionBreakdown ?? boDemCamXucRong(),
    savedFolder:
      currentUserId && Array.isArray(post.saves) && (post.saves as unknown[]).length > 0
        ? (post.saves[0] as { folder?: string }).folder ?? null
        : null,
  };
}

// ─── Like / Unlike / React ────────────────────────────────────────

// Allow-list of reaction types the API accepts. Anything else is
// rejected with 400. We keep this as a runtime constant (not a
// Prisma enum) so we can add new emojis in the future without a
// schema migration — the column is a plain VARCHAR(16).
// 20/08/2026 — thêm WOW và CARE cho đủ bộ như Facebook. Cột `type` là
// VARCHAR(16) chứ không phải enum Postgres, nên thêm ở đây là đủ, KHÔNG cần
// migration (xem chú thích tại `model SocialLike` trong schema).
export const REACTION_TYPES = ['LIKE', 'LOVE', 'CARE', 'HAHA', 'WOW', 'SAD', 'ANGRY'] as const;

/**
 * Bộ đếm cảm xúc RỖNG, dựng từ `REACTION_TYPES`.
 *
 * Có hàm này vì `tsc` vừa bắt được BA chỗ liệt kê tay năm loại cũ. Liệt kê tay
 * nghĩa là thêm một cảm xúc mới thì phải nhớ sửa đủ bốn nơi, quên chỗ nào thì
 * loại đó đếm 0 vĩnh viễn — hỏng câm.
 */
export function boDemCamXucRong(): Record<ReactionType, number> {
  return Object.fromEntries(REACTION_TYPES.map((t) => [t, 0])) as Record<ReactionType, number>;
}
export type ReactionType = (typeof REACTION_TYPES)[number];

/** Reject anything that isn't in the allow-list. */
function normaliseReactionType(raw: unknown): ReactionType {
  if (typeof raw !== 'string') return 'LIKE';
  const upper = raw.toUpperCase();
  return (REACTION_TYPES as readonly string[]).includes(upper)
    ? (upper as ReactionType)
    : 'LIKE';
}

export async function likePost(postId: number, userId: number) {
  // Legacy endpoint — kept as a thin wrapper around reactPost()
  // so the original /social/posts/:id/like route continues to
  // work unchanged. Internally we just write a 'LIKE' reaction.
  return reactPost(postId, userId, 'LIKE');
}

export async function unlikePost(postId: number, userId: number) {
  // Clear ALL reaction types the user has on this post (legacy
  // behaviour: unlike = remove any reaction). We don't filter by
  // type so a user who reacted with 'LOVE' and then hits the
  // legacy unlike endpoint still gets cleared.
  await prisma.socialLike.deleteMany({
    where: { postId, userId },
  });

  const count = await prisma.socialLike.count({ where: { postId } });
  return { liked: false, likesCount: count };
}

/**
 * New multi-emoji reaction endpoint.
 *
 * Semantics (spec'd by the user):
 *   - First time the user reacts with type T on a post: insert a
 *     row. The post is now "reacted to" with T.
 *   - The user clicks the SAME emoji again: remove the row (toggle
 *     off). The post is no longer reacted to with T.
 *   - The user clicks a DIFFERENT emoji while already having T:
 *     remove T, insert the new one (swap reaction). The
 *     @@unique([postId, userId, type]) constraint makes this safe.
 *
 * Always returns a small payload that lets the PostCard update
 * its UI without an extra round-trip:
 *   { reacted: bool, type, likesCount, myReactions: [{ type, count }] }
 */
export async function reactPost(
  postId: number,
  userId: number,
  rawType: unknown,
) {
  const type = normaliseReactionType(rawType);

  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  const existing = await prisma.socialLike.findFirst({
    where: { postId, userId, type },
    select: { id: true },
  });

  if (existing) {
    // Same type clicked twice → unreact
    await prisma.socialLike.delete({ where: { id: existing.id } });
  } else {
    // If the user has a DIFFERENT reaction on this post, drop it
    // so the (post, user) pair has at most one reaction row.
    // This matches Facebook's "swap reaction" UX.
    await prisma.socialLike.deleteMany({ where: { postId, userId } });
    await prisma.socialLike.create({
      data: { postId, userId, type },
    });
  }

  // Recompute counts. We return a per-type breakdown so the
  // PostCard can render the emoji stack ("👍 12  ❤️ 3  😆 1").
  const [total, grouped] = await Promise.all([
    prisma.socialLike.count({ where: { postId } }),
    prisma.socialLike.groupBy({
      by: ['type'],
      where: { postId },
      _count: { type: true },
    }),
  ]);

  const breakdown = boDemCamXucRong();
  for (const row of grouped as Array<{ type: string; _count: { type: number } }>) {
    if (row.type in breakdown) {
      breakdown[row.type as ReactionType] = row._count.type;
    }
  }

  // Look up the user's CURRENT reaction (might be null if they
  // just unreacted). The PostCard reads this to know which emoji
  // to highlight.
  const mine = await prisma.socialLike.findFirst({
    where: { postId, userId },
    select: { type: true },
  });

  // Real-time fan-out: anyone who has this post in their feed
  // (and is currently connected) should see the new counts
  // without a page refresh. We emit a per-post event so it
  // doesn't leak to other posts. The frontend `usePostReactionsSocket`
  // listener picks it up and patches the matching PostCard in
  // place via the existing `updatePostReactions` store action.
  //
  // Note: the reactor's own card already shows the optimistic
  // update so the server-side broadcast is mostly for *other*
  // viewers — but emitting to everyone is safe and the
  // receiver-side `myReaction` field is null in the payload,
  // so the reactor's card doesn't double-update.
  const emitter = registerSocketEmitter();
  emitter?.emit('post:reacted' as any, {
    postId,
    likesCount: total,
    breakdown,
    actorId: userId,
  });

  return {
    reacted: !!mine,
    myType: (mine?.type as ReactionType | undefined) ?? null,
    likesCount: total,
    breakdown,
  };
}

/**
 * Returns the per-type breakdown for a post (used by the feed
 * service to enrich the wire payload so PostCard can render the
 * emoji stack without an extra round-trip).
 */
export async function getReactionBreakdown(postId: number) {
  const grouped = await prisma.socialLike.groupBy({
    by: ['type'],
    where: { postId },
    _count: { type: true },
  });
  const breakdown = boDemCamXucRong();
  for (const row of grouped as Array<{ type: string; _count: { type: number } }>) {
    if (row.type in breakdown) {
      breakdown[row.type as ReactionType] = row._count.type;
    }
  }
  const total = Object.values(breakdown).reduce((a, b) => a + b, 0);
  return { total, breakdown };
}

export async function likeComment(commentId: number, userId: number) {
  const existing = await (prisma.socialCommentLike as any).findUnique({
    where: { commentId, userId },
  });

  if (existing) {
    await (prisma.socialCommentLike as any).delete({
      where: { commentId, userId },
    });
    const count = await prisma.socialCommentLike.count({ where: { commentId } });
    await prisma.socialComment.update({
      where: { id: commentId },
      data: { likesCount: count },
    });
    return { liked: false };
  }

  await prisma.socialCommentLike.create({
    data: { commentId, userId },
  });

  const count = await prisma.socialCommentLike.count({ where: { commentId } });
  await prisma.socialComment.update({
    where: { id: commentId },
    data: { likesCount: count },
  });
  return { liked: true };
}

// ─── Comments ────────────────────────────────────────────────────

export async function createComment(input: CommentInput) {
  const post = await prisma.socialPost.findUnique({
    where: { id: input.postId },
    select: { id: true, authorId: true },
  });
  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  // Optional parent comment for replies. We validate it belongs
  // to the same post so a reply can't be cross-attached.
  let resolvedParentId: number | null = null;
  let parentDepth = -1;
  let parentRootId: number | null = null;
  if (input.parentId != null) {
    const parent = await prisma.socialComment.findUnique({
      where: { id: input.parentId },
      select: { id: true, postId: true, depth: true, rootId: true },
    });
    if (!parent) {
      throw new AppError('Parent comment not found', 404, 'PARENT_COMMENT_NOT_FOUND');
    }
    if (parent.postId !== input.postId) {
      throw new AppError('Parent comment does not belong to this post', 400, 'PARENT_COMMENT_MISMATCH');
    }
    // Phase 5 home upgrade: enforce maxDepth=2. A reply to a
    // depth-1 comment (i.e. reply-to-reply) is rejected so the
    // thread stays at 2 visible levels (top-level + one reply).
    // Frontend also hides the reply button at depth>=1, so this
    // is the server-side safety net.
    if (parent.depth >= 1) {
      throw new AppError(
        'Đã đạt giới hạn 2 cấp trả lời. Hãy trả lời trực tiếp bình luận gốc.',
        400,
        'MAX_COMMENT_DEPTH',
      );
    }
    resolvedParentId = parent.id;
    parentDepth = parent.depth;
    parentRootId = parent.rootId ?? parent.id;
  }

  // Phase 5 home upgrade: depth + rootId.
  // • depth: 0 for top-level, 1 for first-level reply.
  // • rootId: pointer to the top-level comment so the UI can load
  //   the whole thread in one query (parent + all its replies).
  const computedDepth = parentDepth + 1; // 0 → reply is 1
  const computedRootId = parentRootId; // null for top-level, parent's root for reply

  // Optional @mentions. We accept either a number[] (preferred) or
  // a string[] that we'll attempt to coerce. De-dupe and drop
  // mentions of the commenter themselves (no point notifying
  // yourself).
  const rawMentions = (input as any).mentions;
  const cleanedMentions: number[] = Array.isArray(rawMentions)
    ? Array.from(new Set(
        rawMentions
          .map((m: unknown) => (typeof m === 'number' ? m : parseInt(String(m), 10)))
          .filter((n: number) => Number.isFinite(n) && n > 0 && n !== input.userId),
      ))
    : [];

  // Optional rich media (GIF / sticker) — mirrors Message.mediaUrl/Kind.
  // Only a valid kind + fully-qualified URL is stored; otherwise null.
  const kind = input.mediaKind === 'gif' || input.mediaKind === 'sticker' || input.mediaKind === 'image' ? input.mediaKind : null;
  const mediaUrl = kind && typeof input.mediaUrl === 'string' && /^https?:\/\//i.test(input.mediaUrl.trim())
    ? input.mediaUrl.trim()
    : null;
  const mediaKind = mediaUrl ? kind : null;

  const comment = await prisma.socialComment.create({
    data: {
      postId: input.postId,
      userId: input.userId,
      parentId: resolvedParentId,
      depth: computedDepth,
      rootId: computedRootId,
      content: input.content,
      mentions: cleanedMentions,
      mediaUrl,
      mediaKind,
    },
    include: {
      user: {
        select: CHON_TAC_GIA,
      },
      _count: {
        select: { likes: true },
      },
    },
  });

  // Bump the parent's `repliesCount` so the UI can show "View N
  // replies" without a count query. We only do this for replies
  // (parentId set); top-level comments don't have a parent to
  // bump.
  if (resolvedParentId != null) {
    await prisma.socialComment.update({
      where: { id: resolvedParentId },
      data: { repliesCount: { increment: 1 } },
    });
  }

  return {
    ...comment,
    // Bình luận vừa tạo cũng phải mang cờ Pro, nếu không thì bình luận của
    // chính mình hiện KHÔNG viền cho tới khi tải lại trang — nhìn như lỗi.
    user: tacGiaCongKhai(comment.user),
    likesCount: comment._count.likes,
    isLiked: false,
    repliesCount: comment.repliesCount,
    parentId: resolvedParentId,
    mentions: cleanedMentions,
  };
}

// How many replies to eagerly load per top-level comment. Beyond this
// the card shows "Xem thêm N phản hồi" and lazy-loads via
// getCommentReplies. Previously replies had no `take` and pulled the
// ENTIRE thread (a viral comment = thousands of rows per page fetch).
const REPLIES_FETCH_LIMIT = 3;

export async function getComments(
  postId: number,
  options: { cursor?: number; limit?: number; currentUserId?: number } = {},
) {
  const { cursor, limit = 20, currentUserId } = options;
  // Only load the VIEWER's own like row (≤1) to compute `isLiked`,
  // instead of every like on every comment/reply. Anonymous viewers
  // skip it entirely (isLiked=false).
  const viewerLike = currentUserId
    ? ({ where: { userId: currentUserId }, select: { userId: true } } as const)
    : (false as const);

  // Cursor-based pagination. The frontend (`socialStore.ts:514`)
  // uses a "load more" pattern: store `nextCursor` from the response
  // and pass it back as `?cursor=<id>`. The list is sorted `id ASC`
  // (oldest first, since `id` is monotonically increasing with
  // insertion order) and the UI renders the same order top-to-bottom.
  // "Xem thêm bình luận" therefore expects *older* comments on
  // subsequent pages — that means smaller id, which we reach via
  // at `items[items.length-1].id` (newest in the page) — skip: 1
  // then ORDER BY id ASC walks forward to the next page. The
  // previous `items[0]?.id` was wrong: with ASC order it would
  // re-fetch the same page. Mirror pattern in
  // `src/routes/notifications.routes.ts:71` which uses the analogous
  // end-of-page id under DESC order.
  const comments = await prisma.socialComment.findMany({
    where: { postId, parentId: null },
    orderBy: { id: 'asc' },
    take: limit + 1,
  ...(cursor != null ? { cursor: { id: cursor }, skip: 1 } : {}),
    include: {
      user: {
        select: CHON_TAC_GIA,
      },
      _count: { select: { likes: true } },
      replies: {
        orderBy: { createdAt: 'asc' as const },
        take: REPLIES_FETCH_LIMIT,
        include: {
          user: {
            select: CHON_TAC_GIA,
          },
          _count: { select: { likes: true } },
          likes: viewerLike,
        },
      },
      likes: viewerLike,
    },
  });

  const hasNextPage = comments.length > limit;
  const items = hasNextPage ? comments.slice(0, limit) : comments;
  const nextCursor = hasNextPage ? items[items.length - 1]?.id : null;

  const enriched = items.map((c: any) => ({
    id: c.id,
    postId: c.postId,
    content: c.content,
    mediaUrl: c.mediaUrl ?? null,
    mediaKind: c.mediaKind ?? null,
    // @mention ids — the PostCard reads this to render
    // `<a>@username</a>` inside the comment body.
    mentions: Array.isArray(c.mentions) ? c.mentions : [],
    likesCount: c._count?.likes ?? 0,
    repliesCount: c.repliesCount,
    // Phase 5 home upgrade: when the stored repliesCount exceeds
    // what we eagerly fetched (we capped at REPLIES_FETCH_LIMIT
    // below), signal the client so it can render "Xem thêm N
    // phản hồi" and lazy-load the rest on click.
    repliesShown: c.replies.length,
    hasMoreReplies: c.repliesCount > c.replies.length,
    isEdited: c.isEdited,
    createdAt: c.createdAt,
    updatedAt: c.updatedAt,
    user: tacGiaCongKhai(c.user),
    // viewerLike is scoped to the current user, so a non-empty array
    // means THIS viewer liked it (fixes the old bug where any like
    // made isLiked=true for everyone).
    isLiked: Array.isArray(c.likes) && c.likes.length > 0,
    replies: c.replies.map((r: any) => ({
      id: r.id,
      postId: r.postId,
      parentId: r.parentId,
      depth: r.depth ?? 1,
      content: r.content,
      mediaUrl: r.mediaUrl ?? null,
      mediaKind: r.mediaKind ?? null,
      mentions: Array.isArray(r.mentions) ? r.mentions : [],
      likesCount: r._count?.likes ?? 0,
      repliesCount: r.repliesCount,
      isEdited: r.isEdited,
      createdAt: r.createdAt,
      updatedAt: r.updatedAt,
      user: tacGiaCongKhai(r.user),
      isLiked: Array.isArray(r.likes) && r.likes.length > 0,
    })),
  }));

  return { data: enriched, pagination: { nextCursor, hasNextPage, limit } };
}

// ─── Phase 5 home upgrade: lazy-load replies for a comment thread ─
// When a thread has more than REPLIES_FETCH_LIMIT replies, the
// PostCard shows "Xem thêm N phản hồi" and calls this endpoint
// on click. We always fetch only depth=1 children of `rootId`
// (Phase 5 enforces maxDepth=2 so no deeper nesting is possible).
//
// Cursor is the id of the last reply already shown; we return
// replies with `id > cursor` in ASC order so the client can
// append to the existing list.
export async function getCommentReplies(
  rootId: number,
  _currentUserId: number | undefined,
  options: { cursor?: number; limit?: number } = {},
) {
  const { cursor, limit = 10 } = options;

  // Verify the root comment exists (so 404 surfaces clearly
  // rather than returning an empty list).
  const root = await prisma.socialComment.findUnique({
    where: { id: rootId },
    select: { id: true, postId: true, depth: true },
  });
  if (!root) throw new AppError('Root comment not found', 404, 'COMMENT_NOT_FOUND');

  const replies = await prisma.socialComment.findMany({
    where: {
      rootId,
      ...(cursor != null ? { id: { gt: cursor } } : {}),
    },
    orderBy: { id: 'asc' },
    take: limit + 1,
    include: {
      user: {
        select: CHON_TAC_GIA,
      },
      _count: { select: { likes: true } },
      likes: { select: { userId: true } },
    },
  });

  const hasNextPage = replies.length > limit;
  const items = hasNextPage ? replies.slice(0, limit) : replies;
  const nextCursor = hasNextPage ? items[items.length - 1]?.id : null;

  const data = items.map((r: any) => ({
    id: r.id,
    postId: r.postId,
    parentId: r.parentId,
    depth: r.depth ?? 1,
    content: r.content,
    mediaUrl: r.mediaUrl ?? null,
    mediaKind: r.mediaKind ?? null,
    mentions: Array.isArray(r.mentions) ? r.mentions : [],
    likesCount: r._count?.likes ?? 0,
    repliesCount: r.repliesCount,
    isEdited: r.isEdited,
    createdAt: r.createdAt,
    updatedAt: r.updatedAt,
    user: tacGiaCongKhai(r.user),
    isLiked: (r.likes as any[]).some((l: any) => l.userId !== undefined),
  }));

  return { data, pagination: { nextCursor, hasNextPage, limit } };
}

export async function deleteComment(commentId: number, userId: number, mfaClaims?: MfaClaims) {
  const comment = await prisma.socialComment.findUnique({
    where: { id: commentId },
    select: { userId: true, parentId: true, postId: true },
  });

  if (!comment) throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');

  // Allow comment author OR any admin to delete.
  if (comment.userId !== userId) {
    if (!(await isUserAdmin(userId))) throw new AppError('Unauthorized', 403, 'FORBIDDEN');
    // Xoá bình luận NGƯỜI KHÁC = dùng quyền admin ⇒ step-up MFA.
    await damBaoMfaAdmin(userId, mfaClaims);
  }

  await prisma.socialComment.delete({ where: { id: commentId } });

  if (comment.parentId) {
    await prisma.socialComment.update({
      where: { id: comment.parentId },
      data: { repliesCount: { decrement: 1 } },
    });
  }

  return { message: 'Comment deleted' };
}

export async function updateComment(commentId: number, userId: number, content: string) {
  const comment = await prisma.socialComment.findUnique({
    where: { id: commentId },
    select: { userId: true },
  });

  if (!comment) throw new AppError('Comment not found', 404, 'COMMENT_NOT_FOUND');
  if (comment.userId !== userId) throw new AppError('Unauthorized', 403, 'FORBIDDEN');

  const updated = await prisma.socialComment.update({
    where: { id: commentId },
    data: { content, isEdited: true },
    include: {
      user: {
        select: CHON_TAC_GIA,
      },
      _count: { select: { likes: true } },
    },
  });

  return {
    ...updated,
    user: tacGiaCongKhai(updated.user),
    likesCount: updated._count.likes,
  };
}

// ─── Save / Unsave ───────────────────────────────────────────────

export async function savePost(postId: number, userId: number, folder?: string) {
  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  const existing = await prisma.socialSave.findFirst({
    where: { postId, userId },
  });

  if (existing) {
    await prisma.socialSave.updateMany({
      where: { postId, userId },
      data: { folder },
    });
    return { saved: true, folder };
  }

  await prisma.socialSave.create({
    data: { postId, userId, folder },
  });

  return { saved: true, folder };
}

export async function unsavePost(postId: number, userId: number) {
  await prisma.socialSave.deleteMany({
    where: { postId, userId },
  });
  return { saved: false };
}

export async function getSavedPosts(userId: number, folder?: string, cursor?: number, limit = 20) {
  const saves = await prisma.socialSave.findMany({
    where: {
      userId,
      ...(folder ? { folder } : {}),
      ...(cursor ? await keysetSauLuu(cursor) : {}),
    },
    // Keyset (createdAt, id) như feed chính — xem keysetSauBai.
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    include: {
      post: {
        include: {
          author: {
            select: CHON_TAC_GIA,
          },
          media: {
            orderBy: { sortOrder: 'asc' as const },
            select: {
              id: true, type: true, url: true, thumbnail: true,
              width: true, height: true, duration: true, sortOrder: true,
            },
          },
          _count: { select: { likes: true, comments: true, saves: true } },
          likes: { where: { userId }, select: { id: true } },
        },
      },
    },
  });

  const hasNextPage = saves.length > limit;
  const items = hasNextPage ? saves.slice(0, limit) : saves;
  const nextCursor = hasNextPage ? items[items.length - 1]?.id : null;

  const enriched = items.map((s: any) => ({
    savedId: s.id,
    folder: s.folder,
    savedAt: s.createdAt,
    post: {
      ...s.post,
      author: tacGiaCongKhai(s.post.author),
      likesCount: s.post._count?.likes ?? 0,
      commentsCount: s.post._count?.comments ?? 0,
      savesCount: s.post._count?.saves ?? 0,
      isLiked: (s.post.likes ?? []).length > 0,
      isSaved: true,
      likes: undefined,
      _count: undefined,
    },
  }));

  return { data: enriched, pagination: { nextCursor, hasNextPage, limit } };
}

export async function getSaveFolders(userId: number) {
  const saves = await prisma.socialSave.groupBy({
    by: ['folder'],
    where: { userId, folder: { not: null } },
    _count: { folder: true },
    orderBy: { _count: { folder: 'desc' } },
  });

  const total = await prisma.socialSave.count({ where: { userId } });
  const uncategorized = await prisma.socialSave.count({
    where: { userId, folder: null },
  });

  return {
    folders: saves.map((s: any) => ({
      name: s.folder,
      count: s._count?.folder ?? 0,
    })),
    total,
    uncategorized,
  };
}

// ─── Share / Repost ─────────────────────────────────────────────
//
// Repost is a toggle: first click = repost (create SocialShare row),
// second click = un-repost (delete the row). We use a unique
// constraint on (postId, userId) to guarantee idempotency — if the
// row already exists, upsert-delete handles it safely.

export async function sharePost(postId: number, userId: number, platform?: string) {
  const post = await prisma.socialPost.findUnique({
    where: { id: postId },
    select: { id: true },
  });
  if (!post) throw new AppError('Post not found', 404, 'POST_NOT_FOUND');

  // Use transaction to update sharesCount atomically
  return prisma.$transaction(async (tx) => {
    // Check if already shared
    const existing = await tx.socialShare.findUnique({
      where: {
        uk_social_share_post_user: { postId, userId },
      },
    });

    if (existing) {
      // Already shared → unshare (toggle off)
      await tx.socialShare.delete({
        where: { id: existing.id },
      });
      // Decrement sharesCount
      await tx.socialPost.update({
        where: { id: postId },
        data: { sharesCount: { decrement: 1 } },
      });
      return { shared: false };
    } else {
      // Not shared → create share (toggle on)
      await tx.socialShare.create({
        data: { postId, userId, platform },
      });
      // Increment sharesCount
      await tx.socialPost.update({
        where: { id: postId },
        data: { sharesCount: { increment: 1 } },
      });
      return { shared: true };
    }
  });
}

/**
 * Get share status for a post — returns whether the current user
 * has shared this post.
 */
export async function getShareStatus(postId: number, userId: number) {
  const share = await prisma.socialShare.findUnique({
    where: { uk_social_share_post_user: { postId, userId } },
  });
  return { isShared: !!share };
}

// ════════════════════════════════════════════════════════════════
// Polls (Phase 2)
// ════════════════════════════════════════════════════════════════

/**
 * Cast a vote on a poll. Replaces any previous vote if not
 * multi-choice. Increments total_votes on the poll and votes_count
 * on the option. The transaction prevents partial writes if the
 * user double-submits (unique constraint blocks duplicates).
 */
export async function votePoll(pollId: number, userId: number, optionIds: number[]) {
  if (!Array.isArray(optionIds) || optionIds.length === 0) {
    throw new AppError('At least one option id is required', 400, 'MISSING_OPTIONS');
  }

  return prisma.$transaction(async (tx) => {
    const poll = await tx.socialPoll.findUnique({
      where: { id: pollId },
      include: { options: true },
    });
    if (!poll) throw new AppError('Poll not found', 404, 'POLL_NOT_FOUND');

    if (poll.closesAt && poll.closesAt.getTime() < Date.now()) {
      throw new AppError('Poll has closed', 400, 'POLL_CLOSED');
    }

    if (!poll.multiChoice && optionIds.length > 1) {
      throw new AppError('This poll only allows a single choice', 400, 'POLL_SINGLE_CHOICE');
    }

    const validIds = new Set(poll.options.map((o: any) => o.id));
    for (const id of optionIds) {
      if (!validIds.has(id)) {
        throw new AppError(`Option ${id} is not part of this poll`, 400, 'INVALID_OPTION');
      }
    }

    // Remove previous vote(s) for this user on this poll (re-vote)
    const previous = await tx.socialPollVote.findMany({
      where: { pollId, userId },
    });
    if (previous.length > 0) {
      const prevOptionIds = previous.map((v: any) => v.optionId);
      await tx.socialPollVote.deleteMany({ where: { pollId, userId } });
      // Decrement counts — one batched updateMany instead of N updates.
      // prevOptionIds are distinct (unique constraint on (pollId,userId)
      // means at most one prior vote row per user, hence one option id).
      await tx.socialPollOption.updateMany({
        where: { id: { in: prevOptionIds } },
        data: { votesCount: { decrement: 1 } },
      });
      await tx.socialPoll.update({
        where: { id: pollId },
        data: { totalVotes: { decrement: previous.length } },
      });
    }

    // Apply new votes — one createMany + one updateMany instead of 2N
    // statements. Semantics are identical: a multi-option payload that
    // would violate the (pollId,userId) unique still throws and rolls the
    // whole transaction back, exactly as the per-row create loop did.
    await tx.socialPollVote.createMany({
      data: optionIds.map((optionId) => ({ pollId, optionId, userId })),
    });
    await tx.socialPollOption.updateMany({
      where: { id: { in: optionIds } },
      data: { votesCount: { increment: 1 } },
    });

    await tx.socialPoll.update({
      where: { id: pollId },
      data: { totalVotes: { increment: optionIds.length } },
    });

    const fresh = await tx.socialPoll.findUnique({
      where: { id: pollId },
      include: {
        options: { orderBy: { sortOrder: 'asc' } },
      },
    });
    return fresh;
  });
}

/**
 * Returns the poll with the viewer's selection(s) flagged.
 * Used by the post-card to render the bars + selected state.
 */
export async function getPollForViewer(pollId: number, userId?: number) {
  const poll = await prisma.socialPoll.findUnique({
    where: { id: pollId },
    include: { options: { orderBy: { sortOrder: 'asc' } } },
  });
  if (!poll) throw new AppError('Poll not found', 404, 'POLL_NOT_FOUND');

  const userVotes = userId
    ? await prisma.socialPollVote.findMany({ where: { pollId, userId } })
    : [];
  const userOptionIds = new Set(userVotes.map((v: any) => v.optionId));

  return {
    ...poll,
    userVotes: Array.from(userOptionIds),
  };
}

// ════════════════════════════════════════════════════════════════
// Feed Collections — multi-folder saved posts (added 2026-06-20)
// ════════════════════════════════════════════════════════════════
//
// Two-table design (FeedCollection + FeedSavedPost) — one row
// per (user, post, collection) triple. This supersedes the old
// single-folder `SocialSave.folder` model for new saves, but we
// keep `SocialSave` for backward compatibility with any code
// path that still writes to it (the legacy /social/posts/:id/
// save route is untouched and continues to use it).
//
// Functions below:
//   - listCollections(userId)        → user-facing collection list
//   - createCollection(userId, name) → create + return new row
//   - deleteCollection(userId, id)   → owner-only delete + cascade
//   - renameCollection(userId, id)   → owner-only rename
//   - savePostToCollections(...)     → multi-folder save/un-save
//   - listSavedPostsInCollection     → posts in a specific folder
//   - getPostSaveContext             → which collections a post is in
//
// `SocialSave` is intentionally NOT updated by these functions —
// the legacy single-folder table becomes a read-only mirror. We
// still update `SocialPost.savesCount` so the existing feed card
// counters stay accurate (the feed cares about "saved? yes/no",
// not which folder).

/** Normalise a collection name. We lowercase for uniqueness
 *  checks but keep the original casing for display. We trim
 *  whitespace, collapse runs of internal whitespace, and
 *  cap at 80 chars (matches `FeedCollection.name` schema). */
function normaliseCollectionName(raw: string): string {
  return raw.trim().replace(/\s+/g, ' ').slice(0, 80);
}

/** List all collections owned by `userId` plus per-collection
 *  save counts and an `uncategorized` bucket count. Sorted by
 *  user-defined sortOrder then by createdAt (oldest first). */
export async function listCollections(userId: number) {
  const collections = await prisma.feedCollection.findMany({
    where: { ownerId: userId },
    orderBy: [{ sortOrder: 'asc' }, { createdAt: 'asc' }],
    include: {
      _count: { select: { saves: { where: { userId } } } },
    },
  });

  // The "uncategorised" bucket = legacy `SocialSave` rows with
  // a NULL folder. New multi-collection saves always go through
  // `FeedSavedPost`, which requires a non-null collectionId by
  // schema. This legacy bucket stays visible so existing users
  // don't lose access to posts they saved before this feature.
  const legacyUncategorised = await prisma.socialSave.count({
    where: { userId, folder: null },
  });

  // 21/12/2026 — `total` = số BÀI KHÁC NHAU đã lưu, đếm trên `SocialSave`
  // (unique postId+userId ⇒ một hàng mỗi bài). Trước đây cộng số lượt lưu của
  // từng bộ sưu tập + bucket chưa phân loại ⇒ một bài nằm ở hai bộ sưu tập bị
  // đếm hai lần, còn bài lưu kiểu cũ có `folder` mà không có hàng FeedSavedPost
  // thì được đếm 0 lần nhưng vẫn "đã lưu" trên thẻ bài. Tab "Tất cả" của /saved
  // giờ đọc đúng tập này (listAllSavedPosts) nên số đếm khớp danh sách.
  const totalPosts = await prisma.socialSave.count({ where: { userId } });

  return {
    collections: collections.map((c: any) => ({
      id: c.id,
      name: c.name,
      icon: c.icon,
      sortOrder: c.sortOrder,
      count: c._count.saves,
      createdAt: c.createdAt,
    })),
    uncategorized: legacyUncategorised,
    total: totalPosts,
  };
}

/** Create a new collection owned by `userId`. Throws
 *  DUPLICATE_COLLECTION_NAME if a folder with the same
 *  (case-insensitive) name already exists. */
export async function createCollection(userId: number, rawName: string, icon?: string | null) {
  const name = normaliseCollectionName(rawName);
  if (name.length === 0) {
    throw new AppError('Tên bộ sưu tập không được để trống', 400, 'EMPTY_NAME');
  }
  // Case-insensitive duplicate check. Postgres `mode: 'insensitive'`
  // is supported by Prisma for the `contains`/`equals` filters.
  const existing = await prisma.feedCollection.findFirst({
    where: {
      ownerId: userId,
      name: { equals: name, mode: 'insensitive' as any },
    },
  });
  if (existing) {
    throw new AppError('Bạn đã có bộ sưu tập với tên này', 409, 'DUPLICATE_COLLECTION_NAME');
  }
  // Compute sortOrder = max + 1 so new collections appear at the
  // bottom of the list by default. The user can re-order later.
  const maxRow = await prisma.feedCollection.findFirst({
    where: { ownerId: userId },
    orderBy: { sortOrder: 'desc' },
    select: { sortOrder: true },
  });
  const nextOrder = (maxRow?.sortOrder ?? 0) + 1;

  const created = await prisma.feedCollection.create({
    data: {
      name,
      ownerId: userId,
      icon: icon && icon.length <= 8 ? icon : null,
      sortOrder: nextOrder,
    },
  });
  return created;
}

/** Owner-only delete. Cascades to FeedSavedPost rows so no
 *  orphan saves survive. */
export async function deleteCollection(userId: number, collectionId: number) {
  const c = await prisma.feedCollection.findUnique({ where: { id: collectionId } });
  if (!c) throw new AppError('Collection not found', 404, 'COLLECTION_NOT_FOUND');
  if (c.ownerId !== userId) {
    throw new AppError('Bạn không có quyền xoá bộ sưu tập này', 403, 'NOT_OWNER');
  }
  const affected = await prisma.feedSavedPost.count({ where: { collectionId } });
  await prisma.feedCollection.delete({ where: { id: collectionId } });
  return { deletedCollectionId: collectionId, affectedPosts: affected };
}

/** Owner-only rename. */
export async function renameCollection(userId: number, collectionId: number, rawName: string) {
  const name = normaliseCollectionName(rawName);
  if (name.length === 0) throw new AppError('Tên không được để trống', 400, 'EMPTY_NAME');
  const c = await prisma.feedCollection.findUnique({ where: { id: collectionId } });
  if (!c) throw new AppError('Collection not found', 404, 'COLLECTION_NOT_FOUND');
  if (c.ownerId !== userId) throw new AppError('Không có quyền đổi tên', 403, 'NOT_OWNER');
  const dupe = await prisma.feedCollection.findFirst({
    where: {
      ownerId: userId,
      id: { not: collectionId },
      name: { equals: name, mode: 'insensitive' as any },
    },
  });
  if (dupe) throw new AppError('Đã có bộ sưu tập trùng tên', 409, 'DUPLICATE_COLLECTION_NAME');
  const updated = await prisma.feedCollection.update({
    where: { id: collectionId },
    data: { name },
  });
  return updated;
}

/**
 * Save a post into one or more collections. The semantics
 * are "set the membership to exactly these collections" —
 * any prior (post,user,collection) rows for this user NOT
 * in the new list are removed. This mirrors how Facebook's
 * bookmark popup works: check a few boxes, click Save, the
 *   "checked" set is the new state.
 *
 * Body params:
 *   - postId:        number (required)
 *   - collectionIds: number[] (optional — empty = remove ALL saves
 *                                for this (post,user))
 *
 * The legacy `SocialSave` row is also written/cleared so the
 * feed card's `isSaved` flag stays consistent across both
 * tables. (The feed card only reads `SocialPost.isSaved`, which
 * is derived from `SocialSave.exists` in `serializePost`.)
 */
export async function savePostToCollections(
  userId: number,
  postId: number,
  collectionIds: number[],
) {
  // 1. Validate post exists.
  const post = await prisma.socialPost.findUnique({ where: { id: postId } });
  if (!post) throw new AppError('Bài viết không tồn tại', 404, 'POST_NOT_FOUND');

  // 2. Validate collections belong to user (and exist).
  let validIds: number[] = [];
  if (Array.isArray(collectionIds) && collectionIds.length > 0) {
    const ids = Array.from(new Set(collectionIds.map((n) => Number(n)).filter((n) => Number.isInteger(n) && n > 0)));
    if (ids.length > 0) {
      const owned = await prisma.feedCollection.findMany({
        where: { id: { in: ids }, ownerId: userId },
        select: { id: true },
      });
      validIds = owned.map((o: any) => o.id);
      if (validIds.length !== ids.length) {
        throw new AppError('Một hoặc nhiều bộ sưu tập không hợp lệ', 400, 'INVALID_COLLECTION');
      }
    }
  }

  return prisma.$transaction(async (tx) => {
    // 3. Read existing memberships so we can compute the
    //    delta on the post's `isSaved` UI flag.
    const existing = await tx.feedSavedPost.findMany({
      where: { userId, postId },
      select: { collectionId: true },
    });
    const prev = new Set(existing.map((e: any) => e.collectionId));
    const next = new Set(validIds);

    const toAdd   = validIds.filter((id) => !prev.has(id));
    const toRemove = Array.from(prev).filter((id) => !next.has(id));

    // 4. Insert the new rows in one batch. toAdd already excludes
    //    existing memberships and validIds was de-duplicated, so a
    //    single createMany replaces the per-row create loop;
    //    skipDuplicates guards against a concurrent double-save race.
    if (toAdd.length > 0) {
      await tx.feedSavedPost.createMany({
        data: toAdd.map((cid) => ({ userId, postId, collectionId: cid })),
        skipDuplicates: true,
      });
    }

    // 5. Delete the removed rows.
    if (toRemove.length > 0) {
      await tx.feedSavedPost.deleteMany({
        where: { userId, postId, collectionId: { in: toRemove } },
      });
    }

    // 6. Mirror to legacy `SocialSave` so the feed card's
    //    `isSaved` stays accurate. The legacy table stores a
    //    single folder name — we use the FIRST collection's
    //    name for display, or NULL if the user removed all
    //    collections.
    const isSaved = validIds.length > 0;
    if (isSaved) {
      const firstCollection = await tx.feedCollection.findUnique({
        where: { id: validIds[0] },
        select: { name: true },
      });
      // SocialSave doesn't expose a composite unique key in
      // the Prisma schema (no named @@unique), so we
      // upsert by find-then-create/update on the (postId,
      // userId) pair. Cheaper to deleteMany + create than
      // a full transaction here.
      await tx.socialSave.deleteMany({ where: { postId, userId } });
      await tx.socialSave.create({
        data: { postId, userId, folder: firstCollection?.name ?? null },
      });
    } else {
      await tx.socialSave.deleteMany({ where: { postId, userId } });
    }

    return {
      postId,
      collectionIds: validIds,
      added: toAdd,
      removed: toRemove,
      isSaved,
    };
  });
}

/** Which collections does THIS user have THIS post in?
 *  Used by the popover to pre-tick checkboxes when the
 *  user opens it on an already-saved post. */
export async function getPostSaveContext(userId: number, postId: number) {
  const rows = await prisma.feedSavedPost.findMany({
    where: { userId, postId },
    select: {
      collectionId: true,
      collection: { select: { id: true, name: true, icon: true } },
    },
  });
  return {
    collectionIds: rows.map((r: any) => r.collectionId),
    collections: rows.map((r: any) => r.collection),
    isSaved: rows.length > 0,
  };
}

/** MỌI bài viewer đã lưu (tab "Tất cả" của /saved), mới lưu trước.
 *  Đọc `SocialSave` — bảng mà cả lưu kiểu cũ lẫn lưu nhiều bộ sưu tập (v2,
 *  luôn ghi gương sang đây) đều đi qua, một hàng mỗi bài ⇒ không lặp bài nằm
 *  ở nhiều bộ sưu tập, và khớp `listCollections().total`.
 *  21/12/2026: trước đó tab "Tất cả" không gọi API nào (query bị tắt) nên
 *  luôn báo trống dù tiêu đề ghi "4 bài viết". */
export async function listAllSavedPosts(
  userId: number,
  cursor: number | null,
  limit: number,
) {
  const rows = await prisma.socialSave.findMany({
    where: { userId },
    include: {
      post: {
        include: {
          _count: { select: { likes: true, comments: true, saves: true } },
          author: true,
          media: true,
          poll: true,
          likes: { where: { userId }, select: { id: true } },
          saves: { where: { userId }, select: { id: true, folder: true } },
        },
      },
    },
    orderBy: [{ createdAt: 'desc' }, { id: 'desc' }],
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = rows.length > limit;
  const sliced = rows.slice(0, limit);
  return {
    items: await Promise.all(sliced.map(async (r: any) => ({
      saveId: r.id,
      savedAt: r.createdAt,
      folder: r.folder,
      post: await moKhoaNhacMot(serializePost(r.post, { currentUserId: userId }), userId),
    }))),
    nextCursor: hasMore ? sliced[sliced.length - 1].id : null,
  };
}

/** List posts in a specific collection. Cursor-paginated.
 *  Returns the full SocialPost rows so the page can render
 *  them with PostCard without an extra fetch. */
export async function listSavedPostsInCollection(
  userId: number,
  collectionId: number | null,
  cursor: number | null,
  limit: number,
) {
  // Validate ownership for non-null collections.
  if (collectionId !== null) {
    const owned = await prisma.feedCollection.findFirst({
      where: { id: collectionId, ownerId: userId },
      select: { id: true },
    });
    if (!owned) throw new AppError('Collection not found', 404, 'COLLECTION_NOT_FOUND');
  }

  const where: any = collectionId === null
    ? { userId, collectionId: null as any } // sentinel — see below
    : { userId, collectionId };

  // The schema requires a non-null collectionId on
  // FeedSavedPost; for the "Chưa phân loại" bucket we fall
  // back to the legacy `SocialSave.folder IS NULL` query and
  // shape it the same way so the page renders identically.
  if (collectionId === null) {
    const legacyRows = await prisma.socialSave.findMany({
      where: { userId, folder: null },
      include: {
        post: {
          include: {
            _count: { select: { likes: true, comments: true, saves: true } },
            author: true,
            media: true,
            poll: true,
            // viewer-scoped (≤1 row each) so serializePost computes
            // isLiked/isSaved/savedFolder without pulling EVERY like+save
            // of each post (thousands on popular posts).
            likes: { where: { userId }, select: { id: true } },
            saves: { where: { userId }, select: { id: true, folder: true } },
          },
        },
      },
      orderBy: { createdAt: 'desc' },
      take: limit + 1,
      ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
    });
    const hasMore = legacyRows.length > limit;
    const sliced = legacyRows.slice(0, limit);
    return {
      items: await Promise.all(sliced.map(async (r: any) => ({
        saveId: r.id,
        savedAt: r.createdAt,
        folder: r.folder,
        post: await moKhoaNhacMot(serializePost(r.post, { currentUserId: userId }), userId),
      }))),
      nextCursor: hasMore ? sliced[sliced.length - 1].id : null,
    };
  }

  const rows = await prisma.feedSavedPost.findMany({
    where,
    include: {
      post: {
        include: {
          _count: { select: { likes: true, comments: true, saves: true } },
          author: true,
          media: true,
          poll: true,
          // viewer-scoped (≤1 row each) — see the legacy branch above.
          likes: { where: { userId }, select: { id: true } },
          saves: { where: { userId }, select: { id: true, folder: true } },
        },
      },
      collection: { select: { id: true, name: true } },
    },
    orderBy: { createdAt: 'desc' },
    take: limit + 1,
    ...(cursor ? { cursor: { id: cursor }, skip: 1 } : {}),
  });
  const hasMore = rows.length > limit;
  const sliced = rows.slice(0, limit);
  return {
    items: await Promise.all(sliced.map(async (r: any) => {
      // Pass collection name so savedFolder appears correctly on the card.
      const serialized = await moKhoaNhacMot(serializePost(r.post, { currentUserId: userId }), userId);
      serialized.savedFolder = r.collection?.name ?? null;
      return {
        saveId: r.id,
        savedAt: r.createdAt,
        collectionId: r.collectionId,
        post: serialized,
      };
    })),
    nextCursor: hasMore ? sliced[sliced.length - 1].id : null,
  };
}

// ─── Mục lục loạt bài nhiều kỳ ("100 Ngày Java") ─────────────────
//
// Một loạt 100 kỳ không thể duyệt bằng cách cuộn feed: muốn đọc lại Ngày 1
// khi đang ở Ngày 100 thì phải kéo qua 99 bài. Hàm này trả một MỤC LỤC nhẹ
// (ngày → id bài → tên bài) để giao diện nhảy thẳng tới một ngày bất kỳ.
//
// Vì sao không gọi thẳng `/social/posts?limit=100`: mỗi bài dài ~5KB kèm
// media, tác giả, số lượt thích — gần 1MB tải về chỉ để dựng một thanh
// điều hướng. Ở đây Postgres cắt sẵn hai đầu chuỗi, phần thân bài không
// bao giờ rời khỏi DB.
//
// Danh sách loạt bài KHOÁ CỨNG trong mã nguồn chứ không nhận slug tuỳ ý từ
// client: một tham số tự do ở đây là một endpoint quét `LIKE '%…%'` trên
// toàn bảng bài viết theo yêu cầu của người lạ.
const POST_SERIES: Record<string, { tag: string; label: string; total: number }> = {
  '100-ngay-java': {
    tag: '100NgayJava', // mỗi bài kết thúc bằng #100NgayJava-Day007
    label: '100 Ngày Java với CuongThai',
    total: 100,
  },
  '100-ngay-database': {
    tag: '100NgayDatabase', // mỗi bài kết thúc bằng #100NgayDatabase-Day007
    label: '100 Ngày Database với CuongThai',
    total: 100,
  },
  '100-ngay-tieng-anh': {
    tag: '100NgayTiengAnh', // mỗi bài kết thúc bằng #100NgayTiengAnh-Day007
    label: '100 Ngày Tiếng Anh với CuongThai',
    total: 100,
  },
};
/// Hashtag của mọi loạt bài, DẪN XUẤT từ `POST_SERIES` ngay trên chứ không chép
/// tay — thêm một loạt mới thì bộ lọc `excludeSeries` tự biết, khỏi sửa hai chỗ.
const SERIES_TAGS: string[] = Object.values(POST_SERIES).map((d) => d.tag);


export interface PostSeriesIndex {
  slug: string;
  label: string;
  total: number;
  items: Array<{ day: number; postId: number; title: string }>;
}

// Mục lục chỉ đổi khi có bài mới (một lần mỗi ngày) nhưng lại được hỏi ở
// mỗi lần mở feed → nhớ tạm 60 giây là đủ để DB không phải trả lời lặp.
const seriesCache = new Map<string, { at: number; data: PostSeriesIndex }>();
const SERIES_CACHE_TTL_MS = 60_000;

export async function getPostSeriesIndex(slug: string): Promise<PostSeriesIndex | null> {
  const def = POST_SERIES[slug];
  if (!def) return null;

  const cached = seriesCache.get(slug);
  if (cached && Date.now() - cached.at < SERIES_CACHE_TTL_MS) return cached.data;

  // `head` = tiêu đề bài, `tail` = hashtag ngày (seeder nối vào cuối).
  // Cắt ngay trong SQL nên 100 bài chỉ tốn ~40KB thay vì ~500KB.
  const rows = await prisma.$queryRaw<Array<{ id: number; head: string; tail: string }>>`
    SELECT id,
           left(content, 220)  AS head,
           right(content, 220) AS tail
      FROM social_posts
     WHERE visibility = 'PUBLIC'
       AND status = 'PUBLISHED'
       AND content LIKE ${`%#${def.tag}-Day%`}
     ORDER BY id ASC
  `;

  const dayRe = new RegExp(`#${def.tag}-Day(\\d{1,3})`, 'i');
  const byDay = new Map<number, { day: number; postId: number; title: string }>();

  for (const row of rows) {
    const m = dayRe.exec(row.tail) ?? dayRe.exec(row.head);
    const day = m ? parseInt(m[1], 10) : NaN;
    if (!Number.isFinite(day) || day < 1) continue;

    // "📮 100 NGÀY JAVA — NGÀY 10: METHOD & PASS-BY-VALUE" → phần sau dấu
    // hai chấm. Không có dấu hai chấm thì lấy nguyên dòng đầu.
    const firstLine = (row.head.split('\n')[0] ?? '').trim();
    const colon = firstLine.indexOf(':');
    const title = (colon >= 0 ? firstLine.slice(colon + 1) : firstLine).trim();

    // Chạy lại seeder chỉ CẬP NHẬT bài cũ, nhưng nếu vì lý do nào đó có hai
    // bài cùng ngày thì bài mới nhất (id lớn hơn) là bài đang hiển thị.
    byDay.set(day, { day, postId: row.id, title: title || `Ngày ${day}` });
  }

  const data: PostSeriesIndex = {
    slug,
    label: def.label,
    total: def.total,
    items: [...byDay.values()].sort((a, b) => a.day - b.day),
  };
  seriesCache.set(slug, { at: Date.now(), data });
  return data;
}

/**
 * Điều kiện "đứng SAU con trỏ" theo thứ tự (createdAt desc, id desc). Con trỏ là id của phần tử cuối
 * trang trước; tra createdAt của nó rồi lấy (createdAt nhỏ hơn) HOẶC (cùng createdAt và id nhỏ hơn).
 * Phần tử con trỏ đã bị xoá ⇒ lùi về `id < cursor` như cũ.
 */
export async function keysetSauBai(cursor: number): Promise<Prisma.SocialPostWhereInput> {
  const c = await prisma.socialPost.findUnique({ where: { id: cursor }, select: { createdAt: true } });
  if (!c) return { id: { lt: cursor } };
  return { OR: [{ createdAt: { lt: c.createdAt } }, { createdAt: c.createdAt, id: { lt: cursor } }] };
}

async function keysetSauLuu(cursor: number): Promise<Prisma.SocialSaveWhereInput> {
  const c = await prisma.socialSave.findUnique({ where: { id: cursor }, select: { createdAt: true } });
  if (!c) return { id: { lt: cursor } };
  return { OR: [{ createdAt: { lt: c.createdAt } }, { createdAt: c.createdAt, id: { lt: cursor } }] };
}
