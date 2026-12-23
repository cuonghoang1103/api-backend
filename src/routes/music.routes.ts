/**
 * ============================================================
 * Music Routes — Spotify Clone Streaming API
 *
 * Endpoint chinh:
 *   GET /api/v1/music/stream/:id
 *     HTTP 206 Partial Content
 *     Tiep nhan Range header tu trinh duyet
 *     Tra ve chunk du lieu am thanh
 *     Ho tro tua nhac (seek) tren giao dien
 *
 * How browsers request audio:
 *
 *  1. Browser gui: GET /api/v1/music/stream/1
 *     Header: Range: bytes=0-1 (chi hoi 2 bytes dau)
 *     Backend tra: HTTP 416 Range Not Satisfiable
 *     Backend tra: Content-Range: bytes STAR_SLASH TOTAL_SIZE
 *     Browser biet duoc totalSize
 *
 *  2. Browser gui: GET /api/v1/music/stream/1
 *     Header: Range: bytes=0-CHUNK_SIZE
 *     Backend tra: HTTP 206 Partial Content
 *     Tra ve chunk dau tien
 *
 *  3. Browser gui: GET /api/v1/music/stream/1
 *     Header: Range: bytes=SEEK_POSITION-TOTAL_SIZE_MINUS_1
 *     Backend tra: HTTP 206 Partial Content
 *     Tra ve chunk tu vi tri seek
 * ============================================================
 */

import { Router, type Response, type NextFunction } from 'express';
import multer from 'multer';

import { musicService } from '../services/music.service.js';
import { normalizeAudio, isFFmpegAvailable } from '../services/ffmpeg.service.js';
import { getMusicAccessMode, quyenNhac } from '../services/musicAccess.service.js';
import { optionalAuth, optionalAuthConHan, authenticate, requireRole } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { uploadAudio, uploadImage, UploadError, keyBelongsToUser } from '../storage/uploadService.js';
import { config } from '../config/env.js';
import { logger } from '../utils/logger.js';
import type { ApiResponse } from '../types/index.js';
import { guiLuongNhac } from '../services/nhac/guiLuong.js';
import { loiKhongQuyenNhac } from '../middleware/congNhac.js';
import { prisma } from '../config/database.js';
import { CHON_QUYEN, duocNgheTep, laNhacHoc } from '../services/nhac/cachNghe.js';
import { sachChu } from '../services/nhac/chuBai.js';
import { doAmLuong } from '../services/nhac/amLuong.js';
import { nguonPhat } from '../services/nhac/nguonPhat.js';
import { VE_SONG_GIAY, kiemVe, nguoiTuAppCu, taoVe } from '../services/nhac/veNghe.js';
import { damBaoMfaAdmin } from '../services/mfa/adminMfa.js';
import { layIdVideoYouTube, layIdPlaylistYouTube } from '../utils/linkYouTube.js';

const router = Router();

// Multer: single middleware that handles both audio and cover fields
// fileFilter checks fieldname to decide which MIME types are allowed
const uploadMiddleware = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 200 * 1024 * 1024, // 200MB max for audio
  },
  fileFilter: (_req, file: Express.Multer.File, cb) => {
    if (file.fieldname === 'audio') {
      const allowed = [
        'audio/mpeg', 'audio/mp3', 'audio/wav', 'audio/ogg',
        'audio/flac', 'audio/aac', 'audio/mp4', 'audio/x-m4a',
        'audio/opus', 'video/mp4',
      ];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Unsupported audio format: ${file.mimetype}`));
      }
    } else if (file.fieldname === 'cover') {
      const allowed = ['image/jpeg', 'image/png', 'image/gif', 'image/webp'];
      if (allowed.includes(file.mimetype)) {
        cb(null, true);
      } else {
        cb(new Error(`Unsupported image format: ${file.mimetype}`));
      }
    } else {
      cb(new Error(`Unexpected field: ${file.fieldname}`));
    }
  },
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/access — can the current viewer see the /music page?
// Public (optionalAuth): guests get hasAccess only in EVERYONE mode.
// ════════════════════════════════════════════════════════════════
router.get(
  '/access',
  optionalAuthConHan,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const [nguoi, mode] = await Promise.all([quyenNhac(req.userId, req.user?.roleVersion ?? 0), getMusicAccessMode()]);
      res.set('Cache-Control', 'private, no-store');
      res.json({ success: true, data: { hasAccess: nguoi.duoc, mode, laChu: nguoi.laChu } });
    } catch (err) {
      next(err);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/ve — vé nghe 10 phút của người đang gọi (cổng nhạc đã kiểm quyền).
// Trình phát giữ một vé tươi và gắn vào link phát lúc bấm, nên bấm là phát ngay trong cử chỉ chạm (iPhone cần vậy).
// ════════════════════════════════════════════════════════════════
router.get('/ve', optionalAuth, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const nguoi = req.nguoiNghe ?? (await quyenNhac(req.userId, req.user?.roleVersion ?? 0));
    if (!nguoi.duoc) throw loiKhongQuyenNhac(!!req.userId);
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data: { ve: taoVe(nguoi.userId), songGiay: VE_SONG_GIAY } });
  } catch (error) { next(error); }
});

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/tracks
// ════════════════════════════════════════════════════════════════
router.get(
  '/tracks',
  optionalAuth,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const result = await musicService.getTracks({
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        size: req.query.size ? parseInt(req.query.size as string, 10) : undefined,
        keyword: req.query.keyword as string | undefined,
        sortBy: req.query.sortBy as string | undefined,
        sortDir: req.query.sortDir as string | undefined,
        // Content bucket: omitted/invalid → NORMAL (regular library, the
        // "Tất cả" listing). Pass ?category=REMIX for the /music/remix deck.
        category: req.query.category as string | undefined,
      });

      const serializedData = result.data.map((track: any) => {
        const t = { ...track };
        if (t.id !== undefined) t.id = Number(t.id);
        if (t.fileSize !== undefined) t.fileSize = Number(t.fileSize);
        if (t.durationSeconds !== undefined) t.durationSeconds = Number(t.durationSeconds);
        if (t.playCount !== undefined) t.playCount = Number(t.playCount);
        return t;
      });

      const pag: any = result.pagination;
      const serializedPagination = {
        page: Number(pag.page),
        limit: Number(pag.limit ?? pag.size),
        total: Number(pag.total),
        totalPages: Number(pag.totalPages),
      };

      res.json({
        success: true,
        data: serializedData,
        pagination: serializedPagination,
      });
    } catch (error) {
      next(error);
    }
  },
);

// ─── Helper: serialize a playlist object for API responses ────────────────────
function serializePlaylist(raw: any): any {
  const out: any = { ...raw };

  // Numeric fields
  if (out.id !== undefined) out.id = Number(out.id);
  if (out.userId !== undefined) out.userId = Number(out.userId);
  if (out.trackCount !== undefined) out.trackCount = Number(out.trackCount);
  if (out.totalDurationSeconds !== undefined) out.totalDurationSeconds = Number(out.totalDurationSeconds);
  if (out.ownerId !== undefined) out.ownerId = Number(out.ownerId);

  // user.username → createdByName for frontend convenience
  if (raw.user?.username) out.createdByName = raw.user.username;

  // Prisma _count.tracks → trackCount
  if (raw._count?.tracks !== undefined && out.trackCount === undefined) {
    out.trackCount = raw._count.tracks;
  }

  // Số người được chia sẻ (playlist riêng tư dạng "chia sẻ", 05/10/2026).
  if (raw._count?.shares !== undefined) out.shareCount = raw._count.shares;

  // Prisma junction tracks: [{ track: {...} }] → [track] (flatten for frontend)
  if (Array.isArray(raw.tracks)) {
    out.tracks = raw.tracks.map((pt: any) => {
      if (pt.track) {
        const t: any = { ...pt.track };
        if (t.id !== undefined) t.id = Number(t.id);
        if (t.durationSeconds !== undefined) t.durationSeconds = Number(t.durationSeconds);
        if (t.fileSize !== undefined) t.fileSize = Number(t.fileSize);
        if (t.playCount !== undefined) t.playCount = Number(t.playCount);
        return t;
      }
      return pt;
    });
  }

  return out;
}

// ─── Helper: serialize multiple playlists ──────────────────────────────────────
function serializePlaylists(items: any[]): any[] {
  return items.map(serializePlaylist);
}

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/tracks/:id
// ════════════════════════════════════════════════════════════════
router.get(
  '/tracks/:id',
  optionalAuth,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      }

      const track: any = await musicService.getTrackById(id);
      if (track.fileSize !== undefined) {
        track.fileSize = Number(track.fileSize);
      }
      // Serialize BigInt fields
      const serializedTrack = { ...track };
      delete serializedTrack.playlists; // tên playlist riêng tư của người khác — không ai cần ở đây
      if (serializedTrack.fileSize !== undefined) serializedTrack.fileSize = Number(serializedTrack.fileSize);
      if (serializedTrack.playCount !== undefined) serializedTrack.playCount = Number(serializedTrack.playCount);
      if (serializedTrack.id !== undefined) serializedTrack.id = Number(serializedTrack.id);
      if (serializedTrack.uploadedBy !== undefined) serializedTrack.uploadedBy = Number(serializedTrack.uploadedBy);
      if (serializedTrack.durationSeconds !== undefined) serializedTrack.durationSeconds = Number(serializedTrack.durationSeconds);

      res.json({ success: true, data: serializedTrack });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/admin/tracks
// ⛔ CHỈ ADMIN (+ step-up MFA qua requireRole) từ 08/12/2026 — trước đó chỉ
// `authenticate` ⇒ mọi tài khoản đọc được cả bài đã ẩn (`includeInactive=true`).
// Người gọi duy nhất: trang /admin/music.
// ════════════════════════════════════════════════════════════════
router.get(
  '/admin/tracks',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const result = await musicService.getAdminTracks({
        page: req.query.page ? parseInt(req.query.page as string, 10) : undefined,
        size: req.query.size ? parseInt(req.query.size as string, 10) : undefined,
        keyword: req.query.keyword as string | undefined,
        sortBy: req.query.sortBy as string | undefined,
        sortDir: req.query.sortDir as string | undefined,
        includeInactive: req.query.includeInactive === 'true',
        // Admin sees both buckets unless a category filter is passed.
        category: req.query.category as string | undefined,
      });

      // Serialize BigInt fields in data array
      const serializedData = result.data.map((track: any) => {
        const t = { ...track };
        if (t.id !== undefined) t.id = Number(t.id);
        if (t.fileSize !== undefined) t.fileSize = Number(t.fileSize);
        if (t.durationSeconds !== undefined) t.durationSeconds = Number(t.durationSeconds);
        if (t.playCount !== undefined) t.playCount = Number(t.playCount);
        return t;
      });

      // Serialize BigInt in pagination
      const pag: any = result.pagination;
      const serializedPagination = {
        page: Number(pag.page),
        limit: Number(pag.limit ?? pag.size),
        total: Number(pag.total),
        totalPages: Number(pag.totalPages),
      };

      res.json({
        success: true,
        data: serializedData,
        pagination: serializedPagination,
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/stream/:id
// CORE: HTTP 206 Partial Content — Spotify-style streaming
// ════════════════════════════════════════════════════════════════
router.get('/stream/:id', optionalAuth, async (req: any, res: Response, next) => {
  try {
    // ─── Step 1: Parse track ID ───────────────────────────
    const trackId = parseInt(req.params.id, 10);
    if (isNaN(trackId) || trackId <= 0) {
      res.status(400);
      res.json({ success: false, message: 'Invalid track ID' });
      return;
    }

    // ─── Step 1b: Quyền nghe ──────────────────────────────
    // Vé trong link (thẻ <audio>) → tài khoản đăng nhập (app tải về) → app desktop cũ gọi không vé.
    let nguoiId: number | null = req.userId ?? null;
    let roleVersion: number | undefined = req.user?.roleVersion ?? 0;
    if (typeof req.query.ve === 'string') {
      const kq = kiemVe(req.query.ve, 'n', trackId);
      if (!kq.ok) {
        throw new AppError(kq.lyDo === 'het-han' ? 'Link nghe đã hết hạn' : 'Link nghe không hợp lệ', 401, kq.lyDo === 'het-han' ? 'VE_HET_HAN' : 'VE_SAI');
      }
      nguoiId = kq.userId;
      roleVersion = undefined;
    } else if (!nguoiId) {
      nguoiId = nguoiTuAppCu(req, trackId);
      roleVersion = undefined;
    }
    const nguoi = await quyenNhac(nguoiId, roleVersion);
    const bai = await prisma.musicTrack.findUnique({ where: { id: trackId }, select: CHON_QUYEN });
    // Nhạc lúc học: chủ máy mở từng bài cho mọi người, không phụ thuộc mức của trang nhạc.
    if (!(bai && laNhacHoc(bai))) {
      if (!nguoi.duoc) throw loiKhongQuyenNhac(!!nguoiId);
      // Bài của người khác: chỉ quản trị nghe bằng tệp, người khác nghe qua trình phát YouTube chính thức.
      if (bai && !duocNgheTep(bai, nguoi) && !['youtube', 'ngoai'].includes(nguonPhat(bai)?.loai ?? '')) {
        throw new AppError('Bài này nghe qua trình phát YouTube.', 403, 'NGHE_QUA_YOUTUBE');
      }
    }

    // ─── Step 2: Lấy Range header từ trình duyệt ───────
    // Browser gửi: Range: bytes=0-102400
    // Browser seek:  Range: bytes=5000000-6000000
    const rangeHeader = req.headers.range as string | undefined;

    // ─── Step 3: Get stream options từ service ───────────
    const { streamResult, track } = await musicService.getStreamOptions(trackId, rangeHeader);
    guiLuongNhac(req, res, streamResult, String((track as { title?: string }).title ?? 'audio'), rangeHeader !== undefined);
  } catch (error) {
    next(error);
  }
});

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/tracks
// Upload track (audio + cover image) + create DB record
// Auto-normalizes audio using FFmpeg loudnorm after upload
// ════════════════════════════════════════════════════════════════
router.post(
  '/tracks',
  authenticate,
  uploadMiddleware.fields([
    { name: 'audio', maxCount: 1 },
    { name: 'cover', maxCount: 1 },
  ]),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const { title, artist, durationSeconds } = req.body;

      // ─── Validate required fields ────────────────────────
      if (!title?.trim()) {
        throw new AppError('Track title is required', 400, 'MISSING_TITLE');
      }
      if (!artist?.trim()) {
        throw new AppError('Artist name is required', 400, 'MISSING_ARTIST');
      }

      // ─── Handle audio file upload ───────────────────────
      //
      // Flow:
      //   1. Stream the original upload to R2 (no local disk I/O
      //      for the raw file).
      //   2. If FFmpeg is available and the file is worth
      //      normalizing (>100KB), download the just-uploaded
      //      object to `/tmp`, run loudnorm, re-upload the
      //      normalized version, and delete the original. The
      //      final R2 key is what we store in the DB.
      //   3. On any normalization failure, keep the original
      //      upload — the track is still playable, just not
      //      volume-equalized.
      let audioKey: string | undefined;
      let audioFileSize: number | undefined;

      const audioFile = req.files?.audio?.[0] as Express.Multer.File | undefined;
      if (audioFile) {
        const input = {
          buffer: audioFile.buffer,
          originalName: audioFile.originalname,
          mimetype: audioFile.mimetype,
          size: audioFile.size,
        };
        const initial = await uploadAudio(input, { userId: req.userId, kind: 'nhac' });
        audioKey = initial.key;
        audioFileSize = initial.size;

        const ffmpegAvailable = await isFFmpegAvailable();
        if (ffmpegAvailable && audioFile.size > 100 * 1024) {
          try {
            // Download → normalize → re-upload via a /tmp staging
            // pair. We use Node's `os.tmpdir()` so the file
            // lands on the host's actual /tmp, not inside the
            // container's read-only rootfs.
            const { tmpdir } = await import('os');
            const { promises: fsp } = await import('fs');
            const pathMod = await import('path');
            const { getStorageProvider } = await import('../storage/StorageProvider.js');
            const provider = getStorageProvider();

            const tmpIn = pathMod.join(tmpdir(), `norm-in-${Date.now()}.mp3`);
            const tmpOut = pathMod.join(tmpdir(), `norm-out-${Date.now()}.mp3`);

            // Pull the just-uploaded bytes back. For R2 this is
            // a network round-trip; for local it's a copy. Both
            // are tolerable here because the file is already
            // small (capped at 200MB by multer) and normalization
            // is the slow path anyway.
            const { createWriteStream } = await import('fs');
            const dl = await provider.readStream(initial.key);
            const writer = createWriteStream(tmpIn);
            await new Promise<void>((resolve, reject) => {
              dl.stream.on('error', reject);
              writer.on('error', reject);
              writer.on('finish', () => resolve());
              dl.stream.pipe(writer);
            });

            await normalizeAudio(tmpIn, tmpOut);
            const normalized = await fsp.readFile(tmpOut);
            const normalizedSize = normalized.length;
            const normalizedKey = initial.key.replace(/\.mp3$/i, '') + '-norm.mp3';
            await provider.put(normalizedKey, normalized, initial.contentType);

            // Drop the un-normalized original; the normalized
            // version is what users should hear.
            await provider.delete(initial.key);

            audioKey = normalizedKey;
            audioFileSize = normalizedSize;

            // Best-effort cleanup of the staging files. We
            // never block the response on these.
            fsp.unlink(tmpIn).catch(() => { /* ignore */ });
            fsp.unlink(tmpOut).catch(() => { /* ignore */ });
          } catch (normErr) {
            logger.warn('Normalization failed, using original', { error: normErr instanceof Error ? normErr.message : String(normErr) });
            // Keep the original `audioKey` and `audioFileSize`
            // we set above.
          }
        }
      }

      // ─── Handle cover image upload ────────────────────
      let coverUrl: string | undefined;
      const coverFile = req.files?.cover?.[0] as Express.Multer.File | undefined;
      if (coverFile) {
        const coverRes = await uploadImage(
          {
            buffer: coverFile.buffer,
            originalName: coverFile.originalname,
            mimetype: coverFile.mimetype,
            size: coverFile.size,
          },
          'images/playlist-covers',
          { userId: req.userId },
        );
        coverUrl = coverRes.url;
      }

      // ─── Create track record ────────────────────────────
      // We persist the R2 key in `localPath` (the column name
      // is a vestige of the pre-R2 design; renaming it would
      // require a migration). The streaming endpoint knows how
      // to interpret it as either a local path or an R2 key.
      const am = audioFile ? await doAmLuong(audioFile.buffer) : null;
      const track = await musicService.createTrack({
        title: title.trim(),
        artist: artist.trim(),
        localPath: audioKey,
        coverImage: coverUrl,
        nguoiThemId: req.userId,
        // Tệp vừa qua loudnorm (đuôi -norm) thì đã về sẵn −14 LUFS; còn lại dùng số đo của tệp gốc.
        ...(audioKey?.endsWith('-norm.mp3') ? { lufs: -14, dinhDb: -1.5 } : am ? { lufs: am.lufs, dinhDb: am.dinhDb } : {}),
        durationSeconds: durationSeconds
          ? parseInt(durationSeconds as string, 10)
          : undefined,
        fileSize: audioFileSize,
        // NORMAL (default) or REMIX — picked in the admin upload form.
        category: req.body.category as string | undefined,
      });

      // Serialize BigInt fields for JSON response
      const serialized = track as Record<string, unknown>;
      if (serialized.fileSize !== undefined) {
        serialized.fileSize = Number(serialized.fileSize);
      }

      res.status(201).json({
        success: true,
        data: serialized,
        message: 'Track created successfully',
      });
    } catch (error) {
      if (error instanceof UploadError) {
        return next(new AppError(error.message, error.status, error.code));
      }
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// PUT /api/v1/music/tracks/:id
// Update track metadata
//
// ⛔ CHỈ ADMIN (08/12/2026). Trước đó chỉ có `authenticate` ⇒ bất kỳ tài khoản nào
// gửi `{ active: false }` là "xoá" được bài của thư viện DÙNG CHUNG (cùng lỗ hổng
// DELETE đã vá 05/09), hoặc đổi tên/ảnh bìa bài người khác. Chỉ trang /admin/music gọi.
// ════════════════════════════════════════════════════════════════
router.put(
  '/tracks/:id',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      }

      const {
        title,
        artist,
        coverImage,
        durationSeconds,
        active,
        category,
      } = req.body;

      const track: any = await musicService.updateTrack(id, {
        ...(title !== undefined && { title: sachChu(title) }),
        ...(artist !== undefined && { artist: sachChu(artist) }),
        ...(coverImage !== undefined && { coverImage }),
        ...(durationSeconds !== undefined && { durationSeconds }),
        ...(active !== undefined && { active }),
        ...(category !== undefined && { category }),
      });

      const serialized: any = { ...track };
      if (serialized.id !== undefined) serialized.id = Number(serialized.id);
      if (serialized.fileSize !== undefined) serialized.fileSize = Number(serialized.fileSize);
      if (serialized.durationSeconds !== undefined) serialized.durationSeconds = Number(serialized.durationSeconds);
      if (serialized.playCount !== undefined) serialized.playCount = Number(serialized.playCount);

      res.json({ success: true, data: serialized, message: 'Track updated' });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// DELETE /api/v1/music/tracks/:id
// Soft delete (set active = false)
// ════════════════════════════════════════════════════════════════
/*
 * ⛔ CHỈ ADMIN. Trước 05/09/2026 route này chỉ có `authenticate`.
 *
 * `MusicTrack` KHÔNG có trường chủ sở hữu — nhạc là thư viện DÙNG CHUNG cho cả
 * hệ thống. Nên "đã đăng nhập" không phải một quyền: bất kỳ tài khoản nào cũng
 * xoá được bài của mọi người, và thứ duy nhất đang chặn việc đó là giao diện
 * chưa có nút. Một lỗ hổng chỉ đóng bằng cách "không ai biết đường" thì nó
 * đang mở.
 *
 * Cùng mức quyền với `download-audio` ngay dưới, vốn đã đòi ADMIN.
 */
router.delete(
  '/tracks/:id',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      }

      await musicService.deleteTrack(id);

      res.json({
        success: true,
        message: 'Track deleted (soft delete)',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/tracks/:id/download-audio
// ────────────────────────────────────────────────────────────────
// Extract a YouTube track's audio to R2 so it plays via <audio>
// (background + lock-screen on mobile) instead of the YouTube iframe.
//
// 22/12/2026: chỉ CHỦ TRANG NHẠC (quản trị, không đòi step-up MFA vì phiên app desktop không có). Mỗi bài ≤ 30 MB,
// chặn sớm bài > 20 phút. Máy chủ chỉ chạy MỘT lần rút một lúc (youtubeAudio.service).
// ════════════════════════════════════════════════════════════════
const RUT_TOI_DA_BYTE = 30 * 1024 * 1024;
const RUT_TOI_DA_GIAY = 20 * 60;

/** BigInt → number cho JSON (fileSize/playCount/…); bỏ quan hệ playlists nặng. */
function serializeTrack(raw: unknown): Record<string, unknown> {
  const t: Record<string, unknown> = { ...(raw as Record<string, unknown>) };
  for (const k of ['id', 'fileSize', 'durationSeconds', 'playCount', 'uploadedBy']) {
    if (t[k] !== undefined && t[k] !== null) t[k] = Number(t[k]);
  }
  delete t.playlists;
  return t;
}

/**
 * Rút âm thanh một dòng YouTube về R2 — DÙNG CHUNG cho `download-audio` (mọi tài khoản,
 * trần lượt/ngày nằm ở route) và `admin/tracks/:id/luu-r2` (trang /music, chỉ ADMIN).
 * Bài đã có bản R2 ⇒ trả luôn (`daCo: true`), không rút lại.
 */
async function rutBaiVeR2(id: number, userId: number | undefined): Promise<{ track: Record<string, unknown>; daCo: boolean }> {
  const track = (await musicService.getTrackById(id, true)) as {
    audioUrl?: string | null;
    localPath?: string | null;
    coverImage?: string | null;
    durationSeconds?: number | null;
  };

  // Already backed by an R2 object → nothing to do (idempotent).
  if (track.localPath && !track.localPath.startsWith('http')) {
    return { track: serializeTrack(track), daCo: true };
  }

  // For a YouTube track, getTrackById returns audioUrl = the YouTube
  // watch URL (buildAudioUrl passes it through when set).
  const youtubeUrl = track.audioUrl || '';
  const thoiLuong = Number(track.durationSeconds) || 0;
  if (thoiLuong > RUT_TOI_DA_GIAY) {
    throw new AppError(`Bài dài ${Math.round(thoiLuong / 60)} phút — chỉ rút được bài dưới ${RUT_TOI_DA_GIAY / 60} phút (≤ 30 MB).`, 413, 'TOO_LONG');
  }

  const { extractYoutubeAudioToR2, downloadImageToR2, YoutubeAudioError } = await import(
    '../services/youtubeAudio.service.js'
  );
  try {
    const { key, size, amLuong } = await extractYoutubeAudioToR2(youtubeUrl, { userId, maxBytes: RUT_TOI_DA_BYTE });

    // Also copy the cover to R2 when it's still a YouTube thumbnail, so
    // the track is fully self-contained (cover never breaks if YouTube
    // removes the video). Best-effort — audio already succeeded.
    let coverUrl: string | null = null;
    const cover = track.coverImage || '';
    if (/ytimg\.com|ggpht\.com|youtube\.com/.test(cover)) {
      coverUrl = await downloadImageToR2(cover, { userId });
    }

    const updated = await musicService.markTrackDownloaded(id, key, size, coverUrl, youtubeUrl, amLuong);
    return { track: serializeTrack(updated), daCo: false };
  } catch (e) {
    if (e instanceof YoutubeAudioError) {
      throw new AppError(e.message, e.status, e.code);
    }
    throw e;
  }
}

router.post(
  '/tracks/:id/download-audio',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      }
      // 22/12/2026: tải âm thanh từ YouTube là luồng RIÊNG của chủ trang nhạc (trước mở cho mọi tài khoản từ 05/10).
      // Không đòi step-up MFA vì phiên app desktop không có — vai trò đọc từ CSDL.
      if (!(await quyenNhac(req.userId, req.user?.roleVersion ?? 0)).laChu) {
        throw new AppError('Bài này nghe qua trình phát YouTube. Tải về máy chủ chỉ dành cho chủ trang nhạc.', 403, 'CHI_CHU_TRANG_NHAC');
      }
      const kq = await rutBaiVeR2(id, req.user?.userId);
      if (kq.daCo) {
        res.json({ success: true, message: 'Đã tải về site rồi', data: kq.track });
        return;
      }
      res.json({ success: true, message: 'Đã tải nhạc về site', data: kq.track });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// Thao tác ADMIN ngay trên trang /music (08/12/2026)
// ────────────────────────────────────────────────────────────────
// Trước đây "lưu về R2" / thêm bài từ link phải qua /admin/music. Hai tuyến dưới
// đây cho trang /music làm thẳng, và quyền nằm ở MÁY CHỦ: `requireRole('ADMIN')`
// (đọc lại vai trò từ DB + step-up MFA admin — web tự bật hộp nhập mã khi 403
// MFA_REQUIRED). Ẩn nút ở giao diện chỉ là lớp phụ. Xoá bài dùng tuyến có sẵn
// `DELETE /tracks/:id` (cũng requireRole('ADMIN')).
// ════════════════════════════════════════════════════════════════

/** POST /api/v1/music/admin/tracks/:id/luu-r2 — rút bài YouTube đã có trong thư viện về R2. */
router.post(
  '/admin/tracks/:id/luu-r2',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      const kq = await rutBaiVeR2(id, req.user?.userId);
      res.json({ success: true, message: kq.daCo ? 'Bài đã có bản trên R2' : 'Đã lưu bài về R2', data: kq });
    } catch (error) {
      next(error);
    }
  },
);

/**
 * POST /api/v1/music/admin/tracks/tu-youtube — thêm bài từ một video YouTube (thường là
 * link vừa dán vào ô tìm) rồi, mặc định, rút luôn về R2.
 * body { videoId | url, title?, artist?, durationSeconds?, luuR2? = true }
 * Bài đã có (so theo mã video, kể cả bài đã rút — link gốc nằm ở `publicId`) ⇒ dùng lại dòng cũ.
 * Thêm được mà rút R2 hỏng ⇒ vẫn 2xx với `daLuuR2: false` + `loiR2` (bài đã vào thư viện,
 * nghe qua YouTube được; bấm "Lưu về R2" lại sau).
 */
router.post(
  '/admin/tracks/tu-youtube',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const b = (req.body ?? {}) as {
        videoId?: string; url?: string; title?: string; artist?: string;
        durationSeconds?: number; luuR2?: boolean;
      };
      const videoId = (typeof b.videoId === 'string' && /^[A-Za-z0-9_-]{11}$/.test(b.videoId))
        ? b.videoId
        : layIdVideoYouTube(String(b.url ?? ''));
      if (!videoId) throw new AppError('Link/mã video YouTube không hợp lệ', 400, 'INVALID_YOUTUBE_URL');
      const audioUrl = `https://www.youtube.com/watch?v=${videoId}`;

      let taoMoi = false;
      let row = (await musicService.getTrackByAudioUrl(audioUrl)) as { id: number | bigint } | null;
      if (!row) {
        let title = typeof b.title === 'string' ? b.title.trim() : '';
        let artist = typeof b.artist === 'string' ? b.artist.trim() : '';
        let durationSeconds = typeof b.durationSeconds === 'number' && Number.isFinite(b.durationSeconds) && b.durationSeconds > 0
          ? Math.floor(b.durationSeconds) : 0;
        // Thiếu tên/thời lượng ⇒ hỏi YouTube (nếu có khoá API); không có khoá vẫn thêm được với tên tạm.
        if ((!title || !durationSeconds) && config.youtubeApiKey) {
          const u = new URL('https://www.googleapis.com/youtube/v3/videos');
          u.searchParams.set('part', 'snippet,contentDetails');
          u.searchParams.set('id', videoId);
          u.searchParams.set('key', config.youtubeApiKey);
          const r = await fetch(u.toString()).catch(() => null);
          if (r?.ok) {
            const d = (await r.json()) as { items?: Array<{ snippet: { title: string; channelTitle: string }; contentDetails?: { duration?: string } }> };
            const v = d.items?.[0];
            if (!v) throw new AppError('Không tìm thấy video này trên YouTube (riêng tư hoặc đã xoá)', 404, 'VIDEO_NOT_FOUND');
            const kq = ketQuaYouTube(videoId, v.snippet.title, v.snippet.channelTitle, parseYouTubeDuration(v.contentDetails?.duration || ''));
            if (!title) { title = kq.title; artist = artist || kq.artist; }
            if (!durationSeconds) durationSeconds = kq.durationSeconds;
          }
        }
        row = (await musicService.createTrack({
          title: (title || `YouTube ${videoId}`).slice(0, 255),
          artist: (artist || 'YouTube').slice(0, 255),
          audioUrl,
          coverImage: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
          durationSeconds: durationSeconds || undefined,
        })) as { id: number | bigint };
        taoMoi = true;
      }
      const id = Number(row.id);
      const ma = taoMoi ? 201 : 200;

      if (b.luuR2 === false) {
        res.status(ma).json({
          success: true,
          message: taoMoi ? 'Đã thêm vào thư viện' : 'Bài đã có trong thư viện',
          data: { track: serializeTrack(await musicService.getTrackById(id, true)), taoMoi, daLuuR2: false },
        });
        return;
      }
      try {
        const kq = await rutBaiVeR2(id, req.user?.userId);
        res.status(ma).json({
          success: true,
          message: kq.daCo ? 'Bài đã có trong thư viện (đã ở R2)' : 'Đã thêm và lưu bài về R2',
          data: { track: kq.track, taoMoi, daLuuR2: true },
        });
      } catch (e) {
        const loiR2 = e instanceof Error ? e.message : String(e);
        logger.warn('[music] tu-youtube: thêm được nhưng rút R2 hỏng', { id, loiR2 });
        res.status(ma).json({
          success: true,
          message: 'Đã thêm vào thư viện nhưng chưa lưu được về R2',
          data: { track: serializeTrack(await musicService.getTrackById(id, true)), taoMoi, daLuuR2: false, loiR2 },
        });
      }
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// PATCH /api/v1/music/tracks/:id/duration — điền thời lượng THẬT cho bài còn trống (08/12/2026)
// ────────────────────────────────────────────────────────────────
// Vài bài tải lên không kèm thời lượng ⇒ danh sách hiện "0:00". Trình phát biết thời
// lượng thật khi nạp xong file nên báo về đây. CHỈ điền khi cột đang trống/0 — không ai
// sửa được thời lượng đã có, nên mọi tài khoản đã đăng nhập gọi được (cùng mức với gán
// nhãn ngôn ngữ). Giới hạn 1 giây … 10 giờ.
// ════════════════════════════════════════════════════════════════
router.patch(
  '/tracks/:id/duration',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      const giay = Math.round(Number(req.body?.durationSeconds));
      if (!Number.isFinite(giay) || giay < 1 || giay > 36000) {
        throw new AppError('durationSeconds phải trong khoảng 1 … 36000', 400, 'INVALID_DURATION');
      }
      const capNhat = await musicService.dienThoiLuongNeuTrong(id, giay);
      res.json({ success: true, data: { id, durationSeconds: giay, capNhat } });
    } catch (error) {
      next(error);
    }
  },
);


// ════════════════════════════════════════════════════════════════
// PATCH /api/v1/music/tracks/:id/language — gán loại Nhạc Việt / Anh / Trung (05/10/2026)
// body { language: 'vi' | 'en' | 'zh' | null } — null = trả về "tự đoán theo tên".
// Mọi tài khoản đã đăng nhập: chỉ là NHÃN phân loại của thư viện chung, không xoá/sửa gì
// khác (giống thêm bài vào thư viện) — và đổi lại được bất cứ lúc nào.
// ════════════════════════════════════════════════════════════════
router.patch(
  '/tracks/:id/language',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      const raw = req.body?.language;
      if (raw !== null && raw !== 'vi' && raw !== 'en' && raw !== 'zh') {
        throw new AppError('language phải là vi, en, zh hoặc null', 400, 'INVALID_LANGUAGE');
      }
      await musicService.getTrackById(id, true);
      await musicService.setTrackLanguage(id, raw);
      res.json({ success: true, message: 'Đã đổi loại nhạc', data: { id, language: raw } });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// DELETE /api/v1/music/tracks/:id/audio — gỡ bản âm thanh trên R2 (05/10/2026)
// ────────────────────────────────────────────────────────────────
// Ai RÚT bài đó (khoá R2 mang đoạn `u<userId>`) thì gỡ được; admin gỡ được bản
// người khác rút nhưng đó là quyền admin ⇒ step-up MFA. Thư viện là DÙNG CHUNG,
// nên tài khoản thường không được gỡ bản người khác đã rút.
// ════════════════════════════════════════════════════════════════
router.delete(
  '/tracks/:id/audio',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) throw new AppError('Invalid track ID', 400, 'INVALID_ID');
      const track = (await musicService.getTrackById(id, true)) as { localPath?: string | null };
      const laChu = keyBelongsToUser(track.localPath, req.user?.userId);
      if (!laChu) {
        const laAdmin = (req.user?.roles ?? []).some((r: string) => /^(ROLE_)?ADMIN$/i.test(r));
        if (!laAdmin) throw new AppError('Bản trên máy chủ do người khác rút — chỉ xoá được bản trên máy bạn.', 403, 'NOT_OWNER');
        await damBaoMfaAdmin(req.userId!, req.user);
      }
      const kq = await musicService.goBanR2(id);
      res.json({ success: true, message: kq, data: { ketQua: kq } });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/admin/tracks/refresh-covers
// ────────────────────────────────────────────────────────────────
// Batch-copy YouTube-thumbnail covers to R2 for older tracks (admin).
// Idempotent + re-runnable: processes up to N per call, once a cover is
// on R2 it stops matching. Long-running (fetch+upload per track).
// ════════════════════════════════════════════════════════════════
router.post(
  '/admin/tracks/refresh-covers',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const result = await musicService.refreshYoutubeCovers({ userId: req.user?.userId });
      res.json({
        success: true,
        message: `Đã cập nhật ${result.updated}/${result.scanned} ảnh bìa lên R2`,
        data: result,
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/playlists
// ════════════════════════════════════════════════════════════════
router.get(
  '/playlists',
  optionalAuth,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const playlists = await musicService.getPlaylists(req.userId);
      const serialized = serializePlaylists(playlists);
      res.json({ success: true, data: serialized });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/playlists/:id
// ════════════════════════════════════════════════════════════════
router.get(
  '/playlists/:id',
  optionalAuth,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }

      const playlist = await musicService.getPlaylistById(id);
      if (!playlist) {
        throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
      }
      // 05/10/2026: trước đây KHÔNG kiểm gì — playlist riêng tư mở được bằng id. Không có quyền ⇒ 404
      // (không lộ là playlist có tồn tại). Admin xem được; sửa/xoá của admin vẫn qua MFA ở tuyến khác.
      const laAdmin = (req.user?.roles ?? []).some((r: string) => /^(ROLE_)?ADMIN$/i.test(r));
      if (!(await musicService.coTheXemPlaylist(playlist as { id: number; userId: number | null; isPublic: boolean }, req.userId, laAdmin))) {
        throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
      }

      const serialized = serializePlaylist(playlist);
      res.json({ success: true, data: serialized });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/playlists
// ════════════════════════════════════════════════════════════════
router.post(
  '/playlists',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const { name, description, coverUrl, isPublic } = req.body;

      if (!name?.trim()) {
        throw new AppError('Playlist name is required', 400, 'MISSING_NAME');
      }

      const playlist: any = await musicService.createPlaylist({
        name: name.trim(),
        description,
        coverUrl,
        userId: req.userId,
        // 05/10/2026: playlist mới mặc định RIÊNG TƯ — nhiều người nghe nhạc cá nhân; muốn công khai thì bật.
        isPublic: isPublic ?? false,
      });

      const serialized = serializePlaylist(playlist);

      res.status(201).json({
        success: true,
        data: serialized,
        message: 'Playlist created',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// PUT /api/v1/music/playlists/:id
// ════════════════════════════════════════════════════════════════
router.put(
  '/playlists/:id',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }

      // ─── Ownership check: only the creator or an admin can edit ───
      const existing = await musicService.getPlaylistById(id);
      if (!existing) {
        throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
      }
      const isOwner = (existing as any).userId === req.userId;
      const isAdmin = req.user?.roles?.some(
        (r: string) => r.toUpperCase().replace('ROLE_', '') === 'ADMIN',
      );
      if (!isOwner && !isAdmin) {
        throw new AppError('You do not have permission to edit this playlist', 403, 'FORBIDDEN');
      }
      // Sửa/xoá playlist NGƯỜI KHÁC = quyền admin ⇒ step-up MFA.
      if (!isOwner) await damBaoMfaAdmin(req.userId!, req.user);

      const { name, description, coverUrl, isPublic } = req.body;

      const playlist: any = await musicService.updatePlaylist(id, {
        ...(name !== undefined && { name }),
        ...(description !== undefined && { description }),
        ...(coverUrl !== undefined && { coverUrl }),
        ...(isPublic !== undefined && { isPublic }),
      });

      const serialized = serializePlaylist(playlist);

      res.json({ success: true, data: serialized, message: 'Playlist updated' });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/playlists/:id/cover  (Phase 2b)
// Upload a custom cover image to R2 and set it on the playlist.
// Multipart field name: `cover`. Reuses the same R2 image-upload
// path as track covers ('images/playlist-covers'). Same owner/admin
// guard as PUT /playlists/:id.
// ════════════════════════════════════════════════════════════════
router.post(
  '/playlists/:id/cover',
  authenticate,
  uploadMiddleware.fields([{ name: 'cover', maxCount: 1 }]),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }

      // ─── Ownership check: only the creator or an admin ───
      const existing = await musicService.getPlaylistById(id);
      if (!existing) {
        throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
      }
      const isOwner = (existing as any).userId === req.userId;
      const isAdmin = req.user?.roles?.some(
        (r: string) => r.toUpperCase().replace('ROLE_', '') === 'ADMIN',
      );
      if (!isOwner && !isAdmin) {
        throw new AppError('You do not have permission to edit this playlist', 403, 'FORBIDDEN');
      }
      // Sửa/xoá playlist NGƯỜI KHÁC = quyền admin ⇒ step-up MFA.
      if (!isOwner) await damBaoMfaAdmin(req.userId!, req.user);

      const coverFile = req.files?.cover?.[0] as Express.Multer.File | undefined;
      if (!coverFile) {
        throw new AppError('No cover image uploaded (field name: cover)', 400, 'NO_COVER');
      }

      const coverRes = await uploadImage(
        {
          buffer: coverFile.buffer,
          originalName: coverFile.originalname,
          mimetype: coverFile.mimetype,
          size: coverFile.size,
        },
        'images/playlist-covers',
        { userId: req.userId },
      );

      const playlist: any = await musicService.updatePlaylist(id, {
        coverUrl: coverRes.url,
      });

      const serialized = serializePlaylist(playlist);
      res.json({ success: true, data: serialized, message: 'Cover updated' });
    } catch (error) {
      if (error instanceof UploadError) {
        return next(new AppError(error.message, error.status, error.code));
      }
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET/PUT /api/v1/music/playlists/:id/chia-se — người được chia sẻ playlist riêng tư (05/10/2026)
// PUT body { userIds: number[] } — GHI ĐÈ danh sách. Chỉ chủ playlist (admin thì qua MFA).
// ════════════════════════════════════════════════════════════════
const chuHoacAdmin = async (req: any, id: number) => {
  const p: any = await musicService.getPlaylistById(id);
  if (!p) throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
  const isOwner = p.userId === req.userId;
  const isAdmin = (req.user?.roles ?? []).some((r: string) => /^(ROLE_)?ADMIN$/i.test(r));
  if (!isOwner && !isAdmin) throw new AppError('Chỉ chủ playlist mới sửa hoặc chia sẻ được', 403, 'FORBIDDEN');
  if (!isOwner) await damBaoMfaAdmin(req.userId!, req.user);
  return p;
};
router.get('/playlists/:id/chia-se', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id) || id <= 0) throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
    await chuHoacAdmin(req, id);
    res.set('Cache-Control', 'private, no-store');
    res.json({ success: true, data: await musicService.danhSachChiaSe(id) });
  } catch (error) { next(error); }
});
router.put('/playlists/:id/chia-se', authenticate, async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id) || id <= 0) throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
    const p = await chuHoacAdmin(req, id);
    const userIds = Array.isArray(req.body?.userIds) ? req.body.userIds.map(Number) : [];
    res.json({ success: true, data: await musicService.datChiaSe(id, p.userId ?? null, userIds) });
  } catch (error) { next(error); }
});

// ════════════════════════════════════════════════════════════════
// DELETE /api/v1/music/playlists/:id
// ════════════════════════════════════════════════════════════════
router.delete(
  '/playlists/:id',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id) || id <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }

      // ─── Ownership check: only the creator or an admin can delete ───
      const existing = await musicService.getPlaylistById(id);
      if (!existing) {
        throw new AppError('Playlist not found', 404, 'PLAYLIST_NOT_FOUND');
      }
      const isOwner = (existing as any).userId === req.userId;
      const isAdmin = req.user?.roles?.some(
        (r: string) => r.toUpperCase().replace('ROLE_', '') === 'ADMIN',
      );
      if (!isOwner && !isAdmin) {
        throw new AppError('You do not have permission to delete this playlist', 403, 'FORBIDDEN');
      }
      // Sửa/xoá playlist NGƯỜI KHÁC = quyền admin ⇒ step-up MFA.
      if (!isOwner) await damBaoMfaAdmin(req.userId!, req.user);

      await musicService.deletePlaylist(id);

      res.json({ success: true, message: 'Playlist deleted' });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/tracks/remote
// Create a "remote" track record (e.g. YouTube) without uploading a file.
// The frontend uses this when a user picks a YouTube result from the
// search bar and wants to save it into a playlist — the existing
// /playlists/:id/tracks endpoint requires a numeric trackId from the
// music_tracks table, so we need a real DB row first.
//
// Returns the newly-created track in the same shape as the upload
// endpoint, so the frontend can replace the yt- placeholder id with
// the real numeric id.
// ════════════════════════════════════════════════════════════════
router.post(
  '/tracks/remote',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next): Promise<Response<ApiResponse> | void> => {
    try {
      // `source` is accepted from the client (e.g. "youtube") for
      // future analytics / filtering. We currently don't persist it
      // anywhere, hence the void cast below.
      const { title, artist, audioUrl, coverImage, durationSeconds } = req.body;
      void req.body.source;

      if (!title?.trim()) {
        throw new AppError('Track title is required', 400, 'MISSING_TITLE');
      }
      if (!artist?.trim()) {
        throw new AppError('Artist name is required', 400, 'MISSING_ARTIST');
      }
      if (!audioUrl?.trim()) {
        throw new AppError('audioUrl is required for remote tracks', 400, 'MISSING_AUDIO_URL');
      }

      // De-dupe by audioUrl: if a track with the same audioUrl already
      // exists (e.g. user re-searches the same song), reuse it instead
      // of creating a duplicate row. This also keeps playlists stable —
      // the same YouTube video always maps to the same numeric trackId.
      const existing: any = await musicService.getTrackByAudioUrl(audioUrl);
      if (existing) {
        return res.status(200).json({
          success: true,
          data: {
            ...existing,
            id: Number(existing.id),
            durationSeconds: existing.durationSeconds != null ? Number(existing.durationSeconds) : null,
            fileSize: existing.fileSize != null ? Number(existing.fileSize) : null,
          },
          message: 'Track already exists',
        });
      }

      const created: any = await musicService.createTrack({
        title: String(title).trim().slice(0, 255),
        artist: String(artist).trim().slice(0, 255),
        audioUrl: String(audioUrl).trim().slice(0, 700),
        coverImage: coverImage ? String(coverImage).trim().slice(0, 700) : undefined,
        durationSeconds: typeof durationSeconds === 'number' && Number.isFinite(durationSeconds) && durationSeconds > 0
          ? Math.floor(durationSeconds)
          : undefined,
      });

      return res.status(201).json({
        success: true,
        data: {
          ...created,
          id: Number(created.id),
          durationSeconds: created.durationSeconds != null ? Number(created.durationSeconds) : null,
          fileSize: created.fileSize != null ? Number(created.fileSize) : null,
        },
        message: 'Remote track created',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/playlists/:id/tracks
// Add track to playlist
// ════════════════════════════════════════════════════════════════
router.post(
  '/playlists/:id/tracks',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const playlistId = parseInt(req.params.id, 10);
      const { trackId } = req.body;

      if (isNaN(playlistId) || playlistId <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }
      if (!trackId || isNaN(parseInt(trackId as string, 10))) {
        throw new AppError('Valid trackId is required', 400, 'INVALID_TRACK_ID');
      }

      await chuHoacAdmin(req, playlistId); // trước 22/12 ai đăng nhập cũng sửa được playlist người khác
      await musicService.addTrackToPlaylist(
        playlistId,
        parseInt(trackId as string, 10),
      );

      // Return the full updated playlist so frontend can update its store
      const updatedPlaylist: any = await musicService.getPlaylistById(playlistId);
      const serialized = serializePlaylist(updatedPlaylist);

      res.status(201).json({
        success: true,
        data: serialized,
        message: 'Track added to playlist',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// DELETE /api/v1/music/playlists/:id/tracks/:trackId
// Remove track from playlist
// ════════════════════════════════════════════════════════════════
router.delete(
  '/playlists/:id/tracks/:trackId',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const playlistId = parseInt(req.params.id, 10);
      const trackId = parseInt(req.params.trackId, 10);

      if (isNaN(playlistId) || isNaN(trackId)) {
        throw new AppError('Invalid IDs', 400, 'INVALID_ID');
      }

      await chuHoacAdmin(req, playlistId); // trước 22/12 ai đăng nhập cũng sửa được playlist người khác
      await musicService.removeTrackFromPlaylist(playlistId, trackId);

      // Return full updated playlist so frontend can update its store
      const updatedPlaylist: any = await musicService.getPlaylistById(playlistId);
      const serialized = serializePlaylist(updatedPlaylist);

      res.json({
        success: true,
        data: serialized,
        message: 'Track removed from playlist',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// PUT /api/v1/music/playlists/:id/tracks/reorder
// Reorder tracks in playlist
// ════════════════════════════════════════════════════════════════
router.put(
  '/playlists/:id/tracks/reorder',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const playlistId = parseInt(req.params.id, 10);
      const { trackIds } = req.body;

      if (isNaN(playlistId) || playlistId <= 0) {
        throw new AppError('Invalid playlist ID', 400, 'INVALID_ID');
      }
      if (!Array.isArray(trackIds) || trackIds.length === 0) {
        throw new AppError('trackIds array is required', 400, 'INVALID_TRACK_IDS');
      }

      await chuHoacAdmin(req, playlistId); // trước 22/12 ai đăng nhập cũng sửa được playlist người khác
      await musicService.reorderPlaylistTracks(
        playlistId,
        trackIds.map((id: string | number) => parseInt(String(id), 10)),
      );

      res.json({
        success: true,
        message: 'Playlist tracks reordered',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// POST /api/v1/music/admin/youtube-import
// Import a track from YouTube URL (video URL + thumbnail)
// ⛔ CHỈ ADMIN (+ step-up MFA qua requireRole) từ 08/12/2026 — trước đó chỉ
// `authenticate` ⇒ mọi tài khoản thêm được bài vào thư viện chung bằng tuyến "admin"
// (và tiêu hạn mức YouTube Data API). Người gọi duy nhất: trang /admin/music.
// ════════════════════════════════════════════════════════════════
router.post(
  '/admin/youtube-import',
  authenticate,
  requireRole('ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const { url, title, artist } = req.body as {
        url?: string;
        title?: string;
        artist?: string;
      };

      if (!url?.trim()) {
        throw new AppError('YouTube URL is required', 400, 'MISSING_URL');
      }

      const apiKey = config.youtubeApiKey;
      if (!apiKey) {
        throw new AppError(
          'YouTube API key is not configured. Set YOUTUBE_API_KEY in environment.',
          503,
          'YOUTUBE_NOT_CONFIGURED',
        );
      }

      // Parse video ID from various YouTube URL formats
      const videoIdMatch = url.match(
        /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/,
      );
      if (!videoIdMatch) {
        throw new AppError('Invalid YouTube URL', 400, 'INVALID_YOUTUBE_URL');
      }
      const videoId = videoIdMatch[1];

      // Fetch video details from YouTube Data API
      const detailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
      detailsUrl.searchParams.set('part', 'snippet,contentDetails');
      detailsUrl.searchParams.set('id', videoId);
      detailsUrl.searchParams.set('key', apiKey);

      const detailsRes = await fetch(detailsUrl.toString());
      if (!detailsRes.ok) {
        const errText = await detailsRes.text();
        logger.error('YouTube Import API error', { body: errText });
        throw new AppError('Failed to fetch YouTube video details', 502, 'YOUTUBE_ERROR');
      }
      const detailsData = await detailsRes.json() as {
        items?: Array<{
          snippet: {
            title: string;
            channelTitle: string;
            thumbnails: { maxres?: { url?: string }; high?: { url?: string }; medium?: { url?: string } };
          };
          contentDetails: { duration?: string };
        }>;
        error?: { message?: string };
      };

      if (detailsData.error?.message) {
        throw new AppError(`YouTube API error: ${detailsData.error.message}`, 502, 'YOUTUBE_ERROR');
      }

      const item = detailsData.items?.[0];
      if (!item) {
        throw new AppError('YouTube video not found', 404, 'VIDEO_NOT_FOUND');
      }

      const snippet = item.snippet;
      const rawDuration = item.contentDetails?.duration || '';

      // Parse ISO 8601 duration to seconds
      function parseDuration(iso: string): number {
        if (!iso) return 0;
        const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
        if (!match) return 0;
        return (
          parseInt(match[1] || '0', 10) * 3600
          + parseInt(match[2] || '0', 10) * 60
          + parseInt(match[3] || '0', 10)
        );
      }

      const trackTitle = (title?.trim() || sachChu(snippet.title) || 'Unknown').replace(/["\n\r]/g, ' ').trim();
      const trackArtist = (artist?.trim() || sachChu(snippet.channelTitle) || 'Unknown Artist').replace(/["\n\r]/g, ' ').trim();
      const thumbnail =
        snippet.thumbnails?.maxres?.url
        || snippet.thumbnails?.high?.url
        || snippet.thumbnails?.medium?.url
        || '';
      const durationSeconds = parseDuration(rawDuration);

      // Build the embed/audio URL (uses YouTube nocookie embed — no ads)
      const audioUrl = `https://www.youtube.com/watch?v=${videoId}`;

      // Create track in database
      const track = await musicService.createTrack({
        title: trackTitle,
        artist: trackArtist,
        audioUrl,
        coverImage: thumbnail || undefined,
        durationSeconds: durationSeconds || undefined,
        // Optional — defaults to NORMAL when omitted by the importer.
        category: (req.body as { category?: string }).category,
      });

      const serialized = track as Record<string, unknown>;
      if (serialized.id !== undefined) serialized.id = Number(serialized.id);
      if (serialized.fileSize !== undefined) serialized.fileSize = Number(serialized.fileSize);
      if (serialized.durationSeconds !== undefined) serialized.durationSeconds = Number(serialized.durationSeconds);

      res.status(201).json({
        success: true,
        data: serialized,
        message: 'Track imported from YouTube successfully',
      });
    } catch (error) {
      next(error);
    }
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/youtube-search (PUBLIC — anyone can search)
// Used by the in-app search bar so guests and regular users get the
// same experience as admins. Result is metadata only — playback for
// YouTube tracks still happens client-side (no DB row created).
// ════════════════════════════════════════════════════════════════
router.get(
  '/youtube-search',
  optionalAuth,
  async (req: any, res: Response<ApiResponse>, next) => {
    return handleYouTubeSearch(req, res, next);
  },
);

// ════════════════════════════════════════════════════════════════
// GET /api/v1/music/admin/youtube-search (ADMIN — kept for back-compat)
// Functionally identical to the public route, but reserved as a
// separate path so we can enrich admin-only fields later (e.g.
// private tracks, import-into-library action).
// ════════════════════════════════════════════════════════════════
router.get(
  '/admin/youtube-search',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    return handleYouTubeSearch(req, res, next);
  },
);

// ─── Shared YouTube search handler ────────────────────────────
async function handleYouTubeSearch(
  req: any,
  res: Response<ApiResponse>,
  next: NextFunction,
): Promise<void> {
  try {
    const { q } = req.query as { q?: string };

    if (!q?.trim()) {
      throw new AppError('Search query is required', 400, 'MISSING_QUERY');
    }

    const apiKey = config.youtubeApiKey;
    if (!apiKey) {
      throw new AppError(
        'YouTube API key is not configured. Set YOUTUBE_API_KEY in environment.',
        503,
        'YOUTUBE_NOT_CONFIGURED',
      );
    }

    const query = q.trim();

    /* Dán LINK YouTube vào ô tìm (04/10/2026): tìm theo từ khoá thì YouTube coi
       cả cái link là chữ và trả về bài khác. Nhận ra link ⇒ lấy ĐÚNG video đó,
       trả về cùng hình dạng một kết quả tìm — nút nghe / thêm thư viện / rút về
       R2 phía app và web dùng lại nguyên. Không lọc thể loại Nhạc như khi tìm. */
    const idTuLink = layIdVideoYouTube(query);
    if (idTuLink) {
      const u = new URL('https://www.googleapis.com/youtube/v3/videos');
      u.searchParams.set('part', 'snippet,contentDetails');
      u.searchParams.set('id', idTuLink);
      u.searchParams.set('key', apiKey);
      const r = await fetch(u.toString());
      if (!r.ok) {
        logger.error('YouTube video-by-link API error', { body: await r.text() });
        throw new AppError('YouTube lookup failed', 502, 'YOUTUBE_ERROR');
      }
      const d = (await r.json()) as { items?: Array<{ id: string; snippet: { title: string; channelTitle: string }; contentDetails?: { duration?: string } }> };
      const v = d.items?.[0];
      res.json({ success: true, data: v ? [ketQuaYouTube(v.id, v.snippet.title, v.snippet.channelTitle, parseYouTubeDuration(v.contentDetails?.duration || ''))] : [] });
      return;
    }

    /* Dán link DANH SÁCH PHÁT (`youtube.com/playlist?list=…`, 08/12/2026): trả tối đa 50
       bài đầu của danh sách, cùng hình dạng kết quả tìm. Bài riêng tư/đã xoá bị bỏ (không
       có `videoOwnerChannelTitle`). Tốn 2 đơn vị quota (playlistItems + videos). */
    const idDanhSach = layIdPlaylistYouTube(query);
    if (idDanhSach) {
      const u = new URL('https://www.googleapis.com/youtube/v3/playlistItems');
      u.searchParams.set('part', 'snippet,contentDetails');
      u.searchParams.set('playlistId', idDanhSach);
      u.searchParams.set('maxResults', '50');
      u.searchParams.set('key', apiKey);
      const r = await fetch(u.toString());
      if (r.status === 404) { res.json({ success: true, data: [] }); return; }
      if (!r.ok) {
        logger.error('YouTube playlist-by-link API error', { body: await r.text() });
        throw new AppError('YouTube lookup failed', 502, 'YOUTUBE_ERROR');
      }
      const d = (await r.json()) as {
        items?: Array<{ snippet?: { title?: string; videoOwnerChannelTitle?: string }; contentDetails?: { videoId?: string } }>;
      };
      const muc = (d.items ?? []).filter((it) => it.contentDetails?.videoId && it.snippet?.videoOwnerChannelTitle);
      const thoiLuong: Record<string, number> = {};
      if (muc.length > 0) {
        const v = new URL('https://www.googleapis.com/youtube/v3/videos');
        v.searchParams.set('part', 'contentDetails');
        v.searchParams.set('id', muc.map((it) => it.contentDetails!.videoId).join(','));
        v.searchParams.set('key', apiKey);
        const rv = await fetch(v.toString());
        if (rv.ok) {
          const dv = (await rv.json()) as { items?: Array<{ id: string; contentDetails?: { duration?: string } }> };
          for (const it of dv.items ?? []) thoiLuong[it.id] = parseYouTubeDuration(it.contentDetails?.duration || '');
        }
      }
      res.json({
        success: true,
        data: muc.map((it) => {
          const vid = it.contentDetails!.videoId!;
          // Kênh "Ca sĩ - Topic" của YouTube Music: bỏ đuôi " - Topic" cho tên ca sĩ gọn.
          const kenh = (it.snippet!.videoOwnerChannelTitle || '').replace(/(?<!\s)\s+-\s+Topic$/i, '');
          return ketQuaYouTube(vid, it.snippet!.title || '', kenh, thoiLuong[vid] ?? 0);
        }),
      });
      return;
    }

    // Step 1: Search YouTube for the music video
    const searchUrl = new URL('https://www.googleapis.com/youtube/v3/search');
    searchUrl.searchParams.set('part', 'snippet');
    searchUrl.searchParams.set('q', query);
    searchUrl.searchParams.set('type', 'video');
    searchUrl.searchParams.set('videoCategoryId', '10'); // Music category
    searchUrl.searchParams.set('maxResults', '20');
    searchUrl.searchParams.set('key', apiKey);

    const searchRes = await fetch(searchUrl.toString());
    if (!searchRes.ok) {
      const errText = await searchRes.text();
      logger.error('YouTube Search API error', { body: errText });
      throw new AppError('YouTube search failed', 502, 'YOUTUBE_ERROR');
    }
    const searchData = (await searchRes.json()) as {
      items?: Array<{ id: { kind?: string; videoId?: string; channelId?: string }; snippet: { title: string; channelTitle: string; thumbnails: { medium?: { url?: string }; high?: { url?: string } } } }>;
      error?: { message?: string };
    };

    if (searchData.error?.message) {
      throw new AppError(`YouTube API error: ${searchData.error.message}`, 502, 'YOUTUBE_ERROR');
    }

    const items = searchData.items || [];
    if (items.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }

    // Filter out non-video items. We request `type=video` on the
    // YouTube API but the API still occasionally returns channel
    // / playlist entries (a known quirk for short Vietnamese
    // queries — the API seems to think "sơn tùng" matches the
    // official channel by name, even when we asked for videos).
    // Without this filter the frontend gets items with no
    // `videoId`, the play button silently no-ops, and the user
    // sees a "song" they can't play.
    const videoItems = items.filter(
      (item) => item.id?.kind === 'youtube#video' && item.id.videoId,
    );
    if (videoItems.length === 0) {
      res.json({ success: true, data: [] });
      return;
    }

    // Step 2: Get video durations
    const videoIds = videoItems.map((item) => item.id.videoId).filter(Boolean);
    const videoDetailsUrl = new URL('https://www.googleapis.com/youtube/v3/videos');
    videoDetailsUrl.searchParams.set('part', 'contentDetails');
    videoDetailsUrl.searchParams.set('id', videoIds.join(','));
    videoDetailsUrl.searchParams.set('key', apiKey);

    const detailsRes = await fetch(videoDetailsUrl.toString());
    const durationMap: Record<string, string> = {};
    if (detailsRes.ok) {
      const detailsData = (await detailsRes.json()) as {
        items?: Array<{ id: string; contentDetails: { duration?: string } }>;
      };
      if (detailsData.items) {
        for (const item of detailsData.items) {
          if (item.contentDetails?.duration) {
            durationMap[item.id] = item.contentDetails.duration;
          }
        }
      }
    }

    // Step 3: Build result array. `videoItems` was filtered to
    // items with `id.videoId` present, so the non-null assertion
    // is safe here.
    const results = videoItems.map((item) => {
      const videoId = item.id.videoId!;
      return ketQuaYouTube(videoId, item.snippet.title || '', item.snippet.channelTitle, parseYouTubeDuration(durationMap[videoId] || ''));
    });

    res.json({ success: true, data: results });
  } catch (error) {
    next(error);
  }
}



/* layIdVideoYouTube / layIdPlaylistYouTube sống ở utils/linkYouTube.ts (hàm thuần, có test chung với web). */
export { layIdVideoYouTube };

/** Một dòng kết quả YouTube — tách "Ca sĩ - Tên bài" và bỏ đuôi "(Official Video)"… */
function ketQuaYouTube(videoId: string, rawTitle: string, channelTitle: string | undefined, durationSeconds: number) {
  rawTitle = sachChu(rawTitle, 500); // API tìm của YouTube trả tên đã mã HTML (`&#39;`)
  let artistName = sachChu(channelTitle).replace(/(?<!\s)\s+-\s+Topic$/i, '') || 'Không rõ';
  let trackTitle = rawTitle;
  // Common separators: " - ", " — ", " | " — usually artist first, title second.
  for (const sep of [' - ', ' — ', ' | ', ' – ', ' // ']) {
    if (rawTitle.includes(sep)) {
      const parts = rawTitle.split(sep);
      artistName = parts[0].trim();
      trackTitle = parts.slice(1).join(sep).trim();
      break;
    }
  }
  for (const pat of [
    /\(Official (?:Music )?Video\)/i, /\(Official (?:Music )?Audio\)/i, /\(Lyric (?:Video|Audio)\)/i,
    /\[Official (?:Music )?Video\]/i, /\[Official (?:Music )?Audio\]/i, /\[Lyric (?:Video|Audio)\]/i,
    /\(Audio\)/i, /\[Audio\]/i,
  ]) trackTitle = trackTitle.replace(pat, '').trim();
  return {
    id: videoId,
    title: sachChu(trackTitle),
    artist: sachChu(artistName),
    // Ảnh dựng thẳng từ CDN i.ytimg.com theo mã video — URL trong API đôi khi bị
    // chặn hotlink theo từng video; hqdefault luôn tồn tại.
    thumbnail: `https://i.ytimg.com/vi/${videoId}/hqdefault.jpg`,
    videoId,
    durationSeconds,
    duration: formatDuration(durationSeconds),
  };
}

function parseYouTubeDuration(iso: string): number {
  if (!iso) return 0;
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  return (
    parseInt(match[1] || '0', 10) * 3600
    + parseInt(match[2] || '0', 10) * 60
    + parseInt(match[3] || '0', 10)
  );
}

function formatDuration(seconds: number): string {
  if (!seconds) return '0:00';
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, '0')}:${s.toString().padStart(2, '0')}`;
  return `${m}:${s.toString().padStart(2, '0')}`;
}

export default router;
