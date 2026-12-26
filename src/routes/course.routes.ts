import { khungAiBan } from '../services/llm/loiCongAi.js';
import { Router, type Request, Response } from 'express';
import rateLimit from 'express-rate-limit';
import multer from 'multer';
import type { Prisma } from '@prisma/client';
import path from 'path';
import { moTaBaiEn, themMoTaEn } from '../services/course/moTaEn.js';
import { layMuc, type HienMuc } from '../services/nguoiDung/mucHoSo.js';
import { prisma } from '../config/database.js';
import { authenticate, optionalAuth, optionalAuthConHan, requireAdmin } from '../middleware/auth.js';
import { AppError } from '../middleware/errorHandler.js';
import { chayLuotGiaSu, huyLuotGiaSu, moLuotGiaSu, type KetQuaHoi, type LuotGiaSu, type TutorAskOpts } from '../services/courseTutor.service.js';
import { laMaModel, loiTuChoi } from '../services/cuongMini/luotModel.js';
import { luuLuotHoi } from '../services/courseTutor.luu.js';
import { docCauHoi, docLichSu, docQuizGui } from '../utils/cauHoiAi.js';
import { capNeuDu } from '../services/chungNhan/dichVu.js';
import { batDauQuiz, duocXemDapAnTheoBai, nopQuiz } from '../services/course/nopQuiz.js';
import { chuanTrack, docDoanHoi } from '../services/video/phuDeRieng.js';
import { docSlideHoi } from '../services/courseTutor.context.js';
import { uploadDocument, deleteByUrl, UploadError } from '../storage/uploadService.js';
import { getStorageProvider } from '../storage/StorageProvider.js';
import { buildKey } from '../storage/keys.js';
import {
  getSignedUploadUrl as r2SignedUploadUrl,
  headObject as r2HeadObject,
  buildPublicUrl as r2BuildPublicUrl,
} from '../config/r2.js';
import { logger } from '../utils/logger.js';
import type { ApiResponse } from '../types/index.js';
import { damBaoMfaAdmin } from '../services/mfa/adminMfa.js';
import { kyHopLe, nhomSapRaMat, xepChuongTrinh } from '../config/chuongTrinhKhoaHoc.js';
import { SAP_RA_MAT, chanSapRaMat, laSapRaMat } from '../services/khoaSapRaMat.js';
import {
  GHI_DANH_CON_HIEU_LUC, chanKhoaNhap, ghiDanhConHieuLuc, RIENG_ADMIN, assertCanAccessCourseContent, chanBaiKhongQuyen, chanTaiLieu, coQuyenHocKhoa, laAdminNguoiDung, laRiengAdmin, loiBaiKhoa, quyenXemBai,
} from '../services/course/quyenNoiDung.js';
import { baiHocThuCuaKhoa } from '../services/course/hocThu.js';
import { toMauBai } from '../services/course/toMau/index.js';
import { dongBoTheoBai } from '../services/course/xemTruoc/index.js';
import { cauHinhQuyen, hieuLuc, hieuLucKhoa, quyenHocCongKhai, truongQuyen, type CauHinhQuyen } from '../services/course/cheDoQuyen.js';
import { isProEffective } from '../services/pro.service.js';
import { demBaiDaSoan, laDangSoan, tinhBaoGom } from '../services/khoaDaSoan.js';
import { baiTinhCuaKhoa, BAI_TINH_TIEN_DO, laBaiKhongTinh } from '../services/course/baiKhongTinh.js';
import { chiThamKhao, chotThoiLuong, coVideo, giayTiengAnh, giayTin, tongThoiLuong, tongThoiLuongTheoKhoa, type BaiVideo, type TongThoiLuong } from '../services/course/thoiLuongVideo.js';
import { videoChungVoi } from '../services/course/videoChung.js';
import { tinHieuKhachDong } from '../utils/khachDong.js';
import { laAppIos } from '../utils/appIos.js';
import { courseSuggestionRouter } from './courseSuggestion.routes.js';
import { courseProjectRouter } from './courseProject.routes.js';

const router = Router();

// Góp ý & bổ sung cho khoá (14/11/2026) — `/api/v1/courses/:slug/suggestions…`, xem courseSuggestion.routes.ts.
router.use('/:slug/suggestions', courseSuggestionRouter);
// Dự án xuyên suốt khoá (21/11/2026) — `/api/v1/courses/:slug/du-an…`, xem courseProject.routes.ts.
router.use('/:slug/du-an', courseProjectRouter);

// ─── Helper: gate paid course content on enrollment ────────────────
//
// Background: previously the public course endpoints (GET /:slug,
// GET /:id/curriculum, GET /:courseId/lessons/:lessonId) returned
// the full curriculum — including `videoUrl`, `teachingNotes`,
// `sourceCodeUrl`, and `documents` — to anyone, even users who
// hadn't paid. The frontend /learn page tried to gate on
// `isEnrolled`, but a determined user could bypass the UI by
// hitting the API directly and download every video/document URL.
//
// This helper is the single chokepoint: any endpoint that returns
// a course's lesson content must call it first. It checks:
//
//   1. User is authenticated
//   2. Course is free (price=0 or isFree=true) OR
//      user has an active Enrollment (status='ACTIVE' and not expired)
//
// On failure it throws a 402 (Payment Required) — a stronger
// signal than 403 for paid content so the frontend can render
// the correct "Buy this course" CTA.
//
// The `mode` arg lets the caller opt into a slightly more lenient
// view: 'preview' allows access to lessons flagged `isFreePreview`
// even when the user is not enrolled. Use that for the public
// course detail page where the marketing site needs to show
// sample lessons.
/**
 * `Enrollment.source = 'AUTO'` — dòng ghi danh do MÁY tạo khi người học tích
 * "đã học xong" một bài trong khoá họ vốn đã được đọc (khoá FREE, thành viên
 * Pro, admin, giảng viên). Xem `POST /:id/progress`.
 *
 * ⚠️ NHỮNG DÒNG NÀY KHÔNG ĐƯỢC ĐẾM VÀO SỐ "HỌC VIÊN" hiện công khai trên
 * trang khoá học. Con số đó lấy từ `_count.enrollments`, nên nếu không lọc thì
 * mỗi cú tích của một người đọc ngang sẽ thổi nó lên — người dùng chốt
 * 15/09/2026 là phải tách bạch "chủ động ghi danh" với "tự ghi danh khi học".
 *
 * Dùng lại cột `source` sẵn có thay vì thêm cột mới: nó vốn được đặt ra để ghi
 * "người này vào khoá bằng đường nào", đúng câu hỏi ở đây — và thêm cột là
 * thêm một migration cho một thông tin đã có chỗ chứa.
 */
const GHI_DANH_TU_DONG = 'AUTO';

/** Điều kiện đếm học viên THẬT — bỏ những dòng máy tự tạo. */
const CHI_GHI_DANH_THAT = { source: { not: GHI_DANH_TU_DONG } } as const;

// 24/11/2026: luật paywall chuyển sang services/course/quyenNoiDung.ts (công cụ hoc_lieu của CuongMini dùng CHUNG — một luật duy nhất).

// ─── Helper: serialize a CourseDocument for JSON response ──────────
//
// The Prisma model declares `fileSizeBytes` as BigInt. Express
// uses `JSON.stringify` under the hood, which throws on BigInt
// values. We coerce BigInt to Number here so the rest of the
// payload (which we just spread) is JSON-safe.
//
// This is the same pattern used in getBySlug below (see
// `documents: lesson.documents.map((document) => ...)`); we
// extract it into a helper so every lesson-returning endpoint
// applies the same coercion.
function serializeDocument(document: any) {
  return {
    ...document,
    fileSizeBytes: Number(document.fileSizeBytes),
  };
}

// ─── Multer config for lesson document uploads ──────────────────────
//
// Lesson documents are auxiliary materials the instructor
// attaches to a lesson (zip, doc, pdf, ...). Capped at 20 MB
// per file as requested — anything larger belongs on a CDN
// or a dedicated file service. We store on local disk under
// `uploads/lesson-documents/<lessonId>/` and serve via
// Nginx's existing /uploads/ proxy. The DB only holds the
// metadata + URL.
const documentUpload = multer({
  storage: multer.memoryStorage(),
  limits: {
    fileSize: 20 * 1024 * 1024, // 20 MB hard cap
    files: 1,
  },
});

function slugify(value: string): string {
  return value
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .toLowerCase()
    .trim()
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-');
}

async function ensureUniqueCourseSlug(baseValue: string, excludeId?: number): Promise<string> {
  const baseSlug = slugify(baseValue) || `course-${Date.now()}`;
  let candidate = baseSlug;
  let suffix = 1;

  while (true) {
    const existing = await prisma.course.findFirst({
      where: {
        slug: candidate,
        ...(excludeId ? { NOT: { id: excludeId } } : {}),
      },
      select: { id: true },
    });

    if (!existing) return candidate;
    candidate = `${baseSlug}-${suffix++}`;
  }
}

function toNullableString(value: unknown): string | null {
  if (value == null) return null;
  const normalized = String(value).trim();
  return normalized.length > 0 ? normalized : null;
}

function toOptionalNumber(value: unknown): number | undefined {
  if (value == null || value === '') return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : undefined;
}

function toOptionalDate(value: unknown): Date | null | undefined {
  if (value === undefined) return undefined;
  if (value === null || value === '') return null;
  const parsed = new Date(String(value));
  if (Number.isNaN(parsed.getTime())) {
    throw new AppError('Invalid date value', 400);
  }
  return parsed;
}

function normalizeCourseStatus(status?: unknown): string {
  const normalized = String(status || 'DRAFT').toUpperCase();
  return normalized || 'DRAFT';
}

function normalizeLessonType(lessonType?: unknown): string {
  const normalized = String(lessonType || 'VIDEO').toUpperCase();
  return normalized || 'VIDEO';
}

function normalizeVideoPlatform(videoPlatform?: unknown): string {
  const normalized = String(videoPlatform || 'EMBED').toUpperCase();
  return normalized || 'EMBED';
}

// ─── DIRECT (R2-hosted) video privacy ──────────────────────────────
// Videos uploaded to R2 live in a PRIVATE space (videos/lesson/...).
// We NEVER expose the raw object URL: at play time the single-lesson
// endpoint hands the enrolled student a short-lived signed GET URL; in
// list/curriculum payloads we redact the raw URL so it can't be scraped
// by anyone who can read the course JSON.
const VIDEO_MAX_BYTES = 2 * 1024 * 1024 * 1024; // 2 GB — direct-to-R2, off the API server heap
const VIDEO_KEY_RE = /^videos\/lesson\/[\w./-]+$/;
const VIDEO_SIGNED_TTL = 6 * 60 * 60; // 6h — a full watch + seeking within one session

// True when a DIRECT video URL points at OUR OWN R2 (vs an external
// .mp4 link an admin pasted). Only our own objects are private/signed.
function isPrivateDirectVideo(videoPlatform: string | undefined, videoUrl: string | null | undefined): boolean {
  return videoPlatform === 'DIRECT' && !!videoUrl && !!getStorageProvider().keyFromUrl(videoUrl);
}

// List/curriculum payloads: strip the raw URL of a private DIRECT video.
function redactDirectVideoUrl(videoPlatform: string | undefined, videoUrl: string | null | undefined): string | null {
  if (isPrivateDirectVideo(videoPlatform, videoUrl)) return null;
  return videoUrl ?? null;
}

// Play-time: hand back a short-lived signed GET URL for a private
// DIRECT video; pass through external DIRECT links and non-DIRECT URLs.
async function signDirectVideoUrl(videoPlatform: string | undefined, videoUrl: string | null | undefined): Promise<string | null> {
  if (!videoUrl) return null;
  if (!isPrivateDirectVideo(videoPlatform, videoUrl)) return videoUrl;
  const provider = getStorageProvider();
  const key = provider.keyFromUrl(videoUrl);
  if (!key) return videoUrl;
  try {
    // No filename arg → no Content-Disposition attachment → the browser
    // streams the video inline (and honours Range requests for seeking).
    return await provider.signedUrl(key, VIDEO_SIGNED_TTL);
  } catch {
    return null;
  }
}

/* ── Video tracks (VI / EN / YT) ────────────────────────────────────────────
   A lesson can carry the instructor's own Vietnamese recording, an English
   recording, and a curated third-party YouTube lecture at once. The learn
   page renders one pill per track that actually has a URL and opens on
   `defaultVideoTrack`.

   `lesson_details.video_url` / `video_platform` remain the legacy single-video
   columns: they are the fallback source for whichever track matches (YouTube →
   YT, anything else → VI), which is what keeps every lesson seeded before this
   feature playing without a data migration on the content side. */
export type VideoTrackKey = 'VI' | 'EN' | 'YT';
const VIDEO_TRACK_KEYS: VideoTrackKey[] = ['VI', 'EN', 'YT'];

const isYouTubeUrl = (url: string | null | undefined): boolean =>
  !!url && /(?:youtube\.com|youtube-nocookie\.com|youtu\.be)/i.test(url);

function normalizeVideoTrack(raw: unknown): VideoTrackKey {
  const v = String(raw ?? '').trim().toUpperCase();
  // 'VN' is what the UI labels the Vietnamese pill; accept it as an alias so
  // an admin (or a seed file) typing the visible label still lands on VI.
  if (v === 'VN') return 'VI';
  return (VIDEO_TRACK_KEYS as string[]).includes(v) ? (v as VideoTrackKey) : 'YT';
}

type LessonDetailVideoFields = {
  videoPlatform?: string | null;
  videoUrl?: string | null;
  videoUrlVi?: string | null;
  videoPlatformVi?: string | null;
  videoUrlEn?: string | null;
  videoPlatformEn?: string | null;
  videoUrlYt?: string | null;
  videoYtCredit?: string | null;
  defaultVideoTrack?: string | null;
};

export type SerializedVideoTrack = {
  track: VideoTrackKey;
  url: string | null;
  platform: string;
  credit?: string | null;
  /** true when the URL was withheld (private R2) rather than absent. */
  locked?: boolean;
};

/** Raw (unredacted) tracks, legacy column folded in as the fallback. */
function resolveVideoTracks(
  detail: LessonDetailVideoFields | null | undefined,
  lessonVideoUrl?: string | null,
): Array<{ track: VideoTrackKey; url: string; platform: string; credit?: string | null }> {
  // Cột cũ chép theo track mặc định: bài chỉ có EX thì nó chính là link EN, không phải thêm một video VN.
  const cot = detail?.videoUrl ?? lessonVideoUrl ?? null;
  const legacyUrl = cot && cot === detail?.videoUrlEn ? null : cot;
  const legacyPlatform = detail?.videoPlatform ?? (isYouTubeUrl(legacyUrl) ? 'EMBED' : 'DIRECT');
  const legacyIsYouTube = isYouTubeUrl(legacyUrl);

  const vi = detail?.videoUrlVi ?? (legacyUrl && !legacyIsYouTube ? legacyUrl : null);
  const viPlatform = detail?.videoUrlVi
    ? (detail.videoPlatformVi ?? (isYouTubeUrl(detail.videoUrlVi) ? 'EMBED' : 'DIRECT'))
    : legacyPlatform;
  const en = detail?.videoUrlEn ?? null;
  const enPlatform = detail?.videoPlatformEn ?? (isYouTubeUrl(en) ? 'EMBED' : 'DIRECT');
  const yt = detail?.videoUrlYt ?? (legacyIsYouTube ? legacyUrl : null);

  const out: Array<{ track: VideoTrackKey; url: string; platform: string; credit?: string | null }> = [];
  if (vi) out.push({ track: 'VI', url: vi, platform: viPlatform });
  if (en) out.push({ track: 'EN', url: en, platform: enPlatform });
  if (yt) out.push({ track: 'YT', url: yt, platform: 'EMBED', credit: detail?.videoYtCredit ?? null });
  return out;
}

/** The track the player should open on: the stored default when it has a
 *  URL, otherwise the first track that does. */
function resolveDefaultVideoTrack(
  tracks: Array<{ track: VideoTrackKey }>,
  detail: LessonDetailVideoFields | null | undefined,
): VideoTrackKey | null {
  if (!tracks.length) return null;
  const wanted = normalizeVideoTrack(detail?.defaultVideoTrack);
  return tracks.some((t) => t.track === wanted) ? wanted : tracks[0].track;
}

/** Curriculum/list payloads: private R2 URLs are withheld (marked `locked`)
 *  so the JSON can't be scraped; the single-lesson endpoint signs them. */
function serializeVideoTracks(
  detail: LessonDetailVideoFields | null | undefined,
  lessonVideoUrl?: string | null,
  opts?: { raw?: boolean },
): SerializedVideoTrack[] {
  return resolveVideoTracks(detail, lessonVideoUrl).map((t) => {
    const priv = isPrivateDirectVideo(t.platform, t.url);
    return {
      track: t.track,
      url: opts?.raw || !priv ? t.url : null,
      platform: t.platform,
      ...(t.credit ? { credit: t.credit } : {}),
      ...(priv && !opts?.raw ? { locked: true } : {}),
    };
  });
}

/** Play-time: same list, private R2 URLs replaced by short-lived signed ones. */
async function signVideoTracks(
  detail: LessonDetailVideoFields | null | undefined,
  lessonVideoUrl?: string | null,
): Promise<SerializedVideoTrack[]> {
  const tracks = resolveVideoTracks(detail, lessonVideoUrl);
  return Promise.all(
    tracks.map(async (t) => ({
      track: t.track,
      url: await signDirectVideoUrl(t.platform, t.url),
      platform: t.platform,
      ...(t.credit ? { credit: t.credit } : {}),
    })),
  );
}

/** Build the LessonDetail write payload for whichever track fields the
 *  request actually sent (PATCH semantics — an absent field is left alone).
 *  The legacy `videoUrl`/`videoPlatform` pair is kept pointing at the default
 *  track so older readers still resolve to the same video. */
function videoTrackWritePatch(body: Record<string, unknown>): Record<string, unknown> {
  const patch: Record<string, unknown> = {};
  const sent = (k: string) => body[k] !== undefined;

  if (sent('videoUrlVi')) patch.videoUrlVi = toNullableString(body.videoUrlVi);
  if (sent('videoPlatformVi')) patch.videoPlatformVi = body.videoPlatformVi ? normalizeVideoPlatform(body.videoPlatformVi) : null;
  if (sent('videoUrlEn')) patch.videoUrlEn = toNullableString(body.videoUrlEn);
  if (sent('videoPlatformEn')) patch.videoPlatformEn = body.videoPlatformEn ? normalizeVideoPlatform(body.videoPlatformEn) : null;
  if (sent('videoUrlYt')) patch.videoUrlYt = toNullableString(body.videoUrlYt);
  if (sent('videoYtCredit')) patch.videoYtCredit = toNullableString(body.videoYtCredit);
  if (sent('defaultVideoTrack')) patch.defaultVideoTrack = normalizeVideoTrack(body.defaultVideoTrack);
  return patch;
}

/** After a track write, re-point the legacy columns at the default track so
 *  course cards / older clients keep resolving to the right video. */
async function syncLegacyVideoColumns(lessonId: number): Promise<void> {
  const detail = await prisma.lessonDetail.findUnique({ where: { lessonId } });
  if (!detail) return;
  const tracks = resolveVideoTracks(detail);
  const def = resolveDefaultVideoTrack(tracks, detail);
  const chosen = tracks.find((t) => t.track === def) ?? null;
  if (!chosen) return;
  if (detail.videoUrl === chosen.url && detail.videoPlatform === chosen.platform) return;
  await prisma.lessonDetail.update({
    where: { lessonId },
    data: { videoUrl: chosen.url, videoPlatform: chosen.platform },
  });
  // The Lesson row mirrors the URL for course-card totals and the older
  // curriculum readers; keep it on the same video.
  await prisma.lesson.update({ where: { id: lessonId }, data: { videoUrl: chosen.url } }).catch(() => undefined);
}

function normalizePublishedAt(status: string, currentPublishedAt?: Date | null): Date | null {
  if (status === 'PUBLISHED') {
    return currentPublishedAt ?? new Date();
  }
  return null;
}

/** Trường thời lượng của một bài trong mọi mục lục. App đã phát hành đọc `videoDurationSeconds` ⇒ giữ tên. */
function truongThoiLuong(bai: BaiVideo) {
  const en = giayTiengAnh(bai);
  return {
    videoDurationSeconds: giayTin(bai),
    coVideo: coVideo(bai),
    ...(en ? { giayTiengAnh: en } : {}),
    ...(chiThamKhao(bai) ? { chiThamKhao: true } : {}),
  };
}

async function syncCourseStats(courseId: number) {
  const sections = await prisma.courseSection.findMany({
    where: { courseId },
    include: { lessons: true },
  });

  const totalLessons = sections.reduce((sum, section) => sum + section.lessons.filter((l) => !laBaiKhongTinh(l.lessonType)).length, 0);
  const totalDurationSeconds = (await tongThoiLuongTheoKhoa([courseId])).get(courseId)?.giay ?? 0;

  await prisma.course.update({
    where: { id: courseId },
    data: {
      totalLessons,
      totalDurationSeconds,
    },
  });
}

async function serializeCourse(
  courseId: number,
  options?: { includeDraftLessons?: boolean; userId?: number; coGocHocThu?: boolean }
) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    include: {
      category: true,
      instructor: { select: { id: true, username: true, avatarUrl: true, bio: true } },
      semester: true,
      tags: true,
      sections: {
        include: {
          lessons: {
            where: options?.includeDraftLessons ? undefined : { isPublished: true },
            include: {
              details: true,
              documents: { where: { isActive: true }, orderBy: { createdAt: 'asc' } },
              assignments: {
                orderBy: { sortOrder: 'asc' },
                include: options?.userId
                  ? {
                      submissions: {
                        where: { userId: options.userId },
                        take: 1,
                        orderBy: { submittedAt: 'desc' },
                      },
                    }
                  : undefined,
              },
            },
            orderBy: { sortOrder: 'asc' },
          },
        },
        orderBy: { sortOrder: 'asc' },
      },
      reviews: { where: { isApproved: true }, take: 10, orderBy: { createdAt: 'desc' } },
      _count: { select: { enrollments: { where: CHI_GHI_DANH_THAT }, reviews: true } },
    },
  });

  if (!course) throw new AppError('Course not found', 404);

  const enrollment = options?.userId
    ? await prisma.enrollment.findUnique({
        where: { userId_courseId: { userId: options.userId, courseId } },
        include: { lessonProgress: true },
      })
    : null;

  // Ai học được cả khoá: MỘT cửa duy nhất — quyenNoiDung.ts › coQuyenHocKhoa (chế độ khoá do admin đặt, Pro, đơn đã trả,
  // mã kích hoạt, ghi danh trước khi khoá thôi miễn phí). Trước 22/12/2026 công thức này chép lại ở đây và trôi dần khỏi bản gốc.
  const cheDo = truongQuyen(course, await cauHinhQuyen());
  const hasPaidAccess = Boolean(options?.includeDraftLessons)
    || (options?.userId ? await coQuyenHocKhoa(options.userId, courseId) : false);

  // Admin/builder view (includeDraftLessons): return the REAL DIRECT video
  // URL, never the redacted null — otherwise the /admin builder loads an
  // empty field and a subsequent save wipes the uploaded video. Students
  // still get the redacted URL + a signed one at play time.
  const isAdminView = Boolean(options?.includeDraftLessons);
  const hocThu = await baiHocThuCuaKhoa(courseId); // luật duy nhất: services/course/hocThu.ts

  const totalPublishedLessons = course.sections.reduce(
    (sum, section) => sum + section.lessons.length,
    0,
  );
  const completedLessons = enrollment?.lessonProgress?.filter((item) => item.isCompleted).length ?? 0;
  const enrollmentProgress = totalPublishedLessons > 0
    ? Math.round((completedLessons / totalPublishedLessons) * 100)
    : 0;
  const thoiLuong = tongThoiLuong(course.sections.flatMap((s) => s.lessons));

  return {
    id: course.id,
    title: course.title,
    courseCode: course.courseCode,
    slug: course.slug,
    shortDescription: course.shortDescription,
    description: course.description,
    thumbnailUrl: course.thumbnailUrl,
    previewVideoUrl: course.previewVideoUrl,
    // Màn soạn của admin nhận cột GỐC; mọi nơi khác nhận chế độ đang hiệu lực.
    price: isAdminView ? Number(course.price) : cheDo.price,
    discountPrice: isAdminView ? (course.discountPrice ? Number(course.discountPrice) : undefined) : cheDo.discountPrice,
    mienPhiToi: cheDo.mienPhiToi,
    cheDoQuyen: cheDo.accessType,
    discountExpiresAt: course.discountExpiresAt,
    level: course.level,
    language: course.language,
    academyType: course.academyType,
    accessType: isAdminView ? course.accessType : cheDo.accessType,
    isFree: isAdminView ? course.isFree : cheDo.isFree,
    isFeatured: course.isFeatured,
    isPublished: course.isPublished,
    publishedAt: course.publishedAt,
    totalDurationSeconds: thoiLuong.giay,
    thoiLuong,
    totalLessons: course.totalLessons,
    // Real enrollment count (accurate on every load) instead of the
    // drifting totalStudents counter — the counter wasn't incremented on
    // every enroll path (paid/code), so it under-reported. _count is the
    // source of truth.
    totalStudents: course._count.enrollments,
    totalReviews: course.totalReviews,
    avgRating: Number(course.avgRating),
    requirements: course.requirements,
    whatYouLearn: course.whatYouLearn,
    documentsNote: course.documentsNote,
    startDate: course.startDate,
    endDate: course.endDate,
    status: course.status,
    createdAt: course.createdAt,
    updatedAt: course.updatedAt,
    categoryId: course.categoryId,
    categoryName: course.category?.name,
    categorySlug: course.category?.slug,
    instructorId: course.instructorId,
    instructorName: course.instructor?.username,
    instructorAvatar: course.instructor?.avatarUrl,
    semesterId: course.semesterId,
    semesterName: course.semester?.name,
    semesterCode: course.semester?.code,
    semesterOrdinal: course.semester?.ordinal,
    loTrinhKy: course.loTrinhKy,
    loTrinhThuTu: course.loTrinhThuTu,
    tags: course.tags.map((courseTag) => courseTag.tag),
    sections: course.sections.map((section) => ({
      id: section.id,
      courseId: section.courseId,
      title: section.title,
      description: section.description,
      sortOrder: section.sortOrder,
      isLocked: section.isLocked,
      lessonCount: section.lessons.filter((l) => !laBaiKhongTinh(l.lessonType)).length,
      totalDurationSeconds: tongThoiLuong(section.lessons).giay,
      createdAt: section.createdAt,
      updatedAt: section.updatedAt,
      lessons: section.lessons.map((lesson) => {
        // Base shape — public marketing metadata (title, duration,
        // preview flag) is always visible.
        const base = {
          id: lesson.id,
          sectionId: lesson.sectionId,
          title: lesson.title,
          slug: lesson.slug,
          description: lesson.description,
          lessonType: lesson.lessonType,
          ...truongThoiLuong(lesson),
          thumbnailUrl: lesson.thumbnailUrl,
          // Màn soạn của admin nhận cờ GỐC trong CSDL (lưu lại không được làm đổi dữ liệu); mọi nơi khác theo luật học thử.
          isFreePreview: isAdminView || options?.coGocHocThu ? lesson.isFreePreview : hocThu.has(lesson.id),
          isPublished: lesson.isPublished,
          sortOrder: lesson.sortOrder,
          createdAt: lesson.createdAt,
          updatedAt: lesson.updatedAt,
          documents: lesson.documents.map(serializeDocument),
          assignments: lesson.assignments.map((assignment) => ({
            ...assignment,
            mySubmission: ('submissions' in assignment ? (assignment as typeof assignment & { submissions?: Array<unknown> }).submissions?.[0] : null) || null,
            submissions: undefined,
          })),
        };

        if (hasPaidAccess) {
          // Enrolled / admin / free-course: full content. The
          // learn page renders this without a second API call.
          // DIRECT (private R2) video URLs are redacted here — the
          // learn page fetches a signed URL from the single-lesson
          // endpoint at play time.
          const platform = lesson.details?.videoPlatform ?? 'EMBED';
          const tracks = serializeVideoTracks(lesson.details, lesson.videoUrl, { raw: isAdminView });
          return {
            ...base,
            content: lesson.content,
            videoUrl: isAdminView ? lesson.videoUrl : redactDirectVideoUrl(platform, lesson.videoUrl),
            videoPlatform: platform,
            videoTracks: tracks,
            defaultVideoTrack: resolveDefaultVideoTrack(tracks, lesson.details),
            sourceCodeUrl: lesson.details?.sourceCodeUrl,
            teachingNotes: lesson.details?.teachingNotes,
            details: lesson.details
              ? {
                  ...lesson.details,
                  // Cả ba cột video, không chỉ cột cũ: videoUrlVi/En từng lọt URL R2 gốc cạnh `videoTracks` đã che.
                  ...(isAdminView ? {} : {
                    videoUrl: redactDirectVideoUrl(platform, lesson.details.videoUrl),
                    videoUrlVi: redactDirectVideoUrl(lesson.details.videoPlatformVi ?? 'DIRECT', lesson.details.videoUrlVi),
                    videoUrlEn: redactDirectVideoUrl(lesson.details.videoPlatformEn ?? 'DIRECT', lesson.details.videoUrlEn),
                  }),
                }
              : lesson.details,
          };
        }

        // Not enrolled on a paid course: strip the paid content
        // fields. Exception: trial lessons (hocThu.ts) stay public
        // (with documents) so the marketing site can show what
        // the student would get. All other lessons hide their
        // document list too — even a doc ID would let an
        // attacker hit /documents/:id/download if they could
        // guess it.
        if (hocThu.has(lesson.id)) {
          const previewTracks = serializeVideoTracks(lesson.details, lesson.videoUrl);
          return {
            ...base,
            content: lesson.content,
            videoUrl: redactDirectVideoUrl(lesson.details?.videoPlatform, lesson.videoUrl),
            videoPlatform: lesson.details?.videoPlatform ?? 'EMBED',
            videoTracks: previewTracks,
            defaultVideoTrack: resolveDefaultVideoTrack(previewTracks, lesson.details),
            sourceCodeUrl: lesson.details?.sourceCodeUrl,
            teachingNotes: undefined,
            details: undefined,
            // Documents ARE shown for free previews so the
            // marketing page can show "Sample materials
            // available" with a download link. The /download
            // endpoint re-checks enrollment for free previews
            // only when there is a price; for genuinely free
            // courses every document is reachable.
            documents: lesson.documents.map(serializeDocument),
          };
        }

        return {
          ...base,
          // Strip documents from non-preview lessons on a paid
          // course. The /:courseId/lessons/:lessonId endpoint
          // already 401s/402s this case so this is defense in
          // depth, but it also stops any future code path that
          // exposes this object from leaking document IDs.
          documents: [],
          // Đề bài tập (instructions…) cũng là nội dung khoá: trước 22/12/2026 khách đọc được ở mọi bài không học thử.
          assignments: [],
        };
      }),
    })),
    reviews: course.reviews,
    // "isEnrolled" is the frontend's gate for entering the /learn page.
    // Anyone with full access should pass: admins/instructor
    // (includeDraftLessons), and — the key case — a logged-in user on a
    // FREE course (hasPaidAccess) who has no enrollment row. Otherwise the
    // learn page bounces them back to the detail page. Anonymous users have
    // hasPaidAccess=false, so they still get the public detail page.
    // Dòng ghi danh KHÔNG còn quyền học (khoá đã thôi miễn phí) không tính là đã ghi danh — chỉ giữ cho ghi danh HẾT HẠN, để
    // trang nói đúng "đã hết hạn, gia hạn" (kèm enrollmentExpiresAt).
    isEnrolled: hasPaidAccess || Boolean(enrollment?.expiresAt && enrollment.expiresAt.getTime() < Date.now()),
    // Admins / the instructor: surface an explicit flag so the detail page
    // can show a direct "Vào học ngay" button that bypasses the
    // free/code/paid enrollment options entirely.
    isAdmin: Boolean(options?.includeDraftLessons),
    hasPaidAccess,
    enrollmentProgress,
    enrollmentSource: enrollment?.source,
    enrollmentExpiresAt: enrollment?.expiresAt?.toISOString(),
    enrollmentCount: course._count.enrollments,
    reviewCount: course._count.reviews,
  };
}

// Bảng bỏ dấu tiếng Việt cho translate() trong SQL (cùng thứ tự từng ký tự). Chữ HOA đã được lower() trước khi translate.
const DAU_VIET = 'àáạảãâầấậẩẫăằắặẳẵèéẹẻẽêềếệểễìíịỉĩòóọỏõôồốộổỗơờớợởỡùúụủũưừứựửữỳýỵỷỹđ';
const KHONG_DAU = 'aaaaaaaaaaaaaaaaaeeeeeeeeeeeiiiiiooooooooooooooooouuuuuuuuuuuyyyyyd';
function boDau(s: string): string {
  const m = new Map([...DAU_VIET].map((c, i) => [c, KHONG_DAU[i]!] as const));
  return [...s.toLowerCase()].map((c) => m.get(c) ?? c).join('').replace(/[%_\\]/g, '').trim();
}

/** Cột của một THẺ khoá trong `GET /courses`. ⛔ Không thêm `sections`/`lessons` hay cột văn bản dài vào đây. */
const CHON_THE_KHOA = {
  id: true, slug: true, title: true, courseCode: true,
  shortDescription: true, thumbnailUrl: true,
  price: true, discountPrice: true, discountExpiresAt: true, accessType: true,
  isFree: true, isFeatured: true, isPublished: true, publishedAt: true,
  level: true, language: true, status: true, academyType: true,
  totalLessons: true, totalDurationSeconds: true, totalReviews: true, avgRating: true,
  startDate: true, endDate: true, createdAt: true, updatedAt: true,
  loTrinhKy: true, loTrinhThuTu: true,
  categoryId: true, instructorId: true, semesterId: true,
  category: { select: { name: true, slug: true } },
  instructor: { select: { username: true, avatarUrl: true } },
  semester: { select: { name: true, code: true, ordinal: true } },
  _count: { select: { sections: true, enrollments: { where: CHI_GHI_DANH_THAT } } },
} as const satisfies Prisma.CourseSelect;

type HangTheKhoa = Prisma.CourseGetPayload<{ select: typeof CHON_THE_KHOA }>;

/** Một thẻ khoá trong `GET /courses` — cùng tên trường với `serializeCourse`, bỏ phần nội dung. */
export function dongGoiTheKhoa(c: HangTheKhoa, isEnrolled: boolean, cfg: CauHinhQuyen, thoiLuong?: TongThoiLuong) {
  const { _count, category, instructor, semester, avgRating, ...con } = c;
  return {
    ...con,
    // Giá + nhãn miễn phí/Pro/trả phí theo chế độ ĐANG HIỆU LỰC (admin đặt), đè ba cột CSDL.
    // ⚠️ Số phải là Number (truongQuyen đã đổi) — Decimal ra JSON là CHUỖI, app iOS khai Double ⇒ giải mã hỏng câm.
    ...truongQuyen(c, cfg),
    ...truongTongGio(thoiLuong),
    avgRating: Number(avgRating),
    // Đếm thật, không lấy cột `totalStudents` — cột đó trôi vì không phải lối ghi danh nào cũng cộng vào.
    totalStudents: _count.enrollments,
    sectionCount: _count.sections,
    categoryName: category?.name,
    categorySlug: category?.slug,
    instructorName: instructor?.username,
    instructorAvatar: instructor?.avatarUrl,
    semesterName: semester?.name,
    semesterCode: semester?.code,
    semesterOrdinal: semester?.ordinal,
    isEnrolled,
  };
}

/** Tổng giờ trên thẻ khoá — cùng nguồn với trang khoá. `thoiLuongThieu` = còn video chưa đo ⇒ giao diện ghi "hơn …". */
function truongTongGio(t?: TongThoiLuong) {
  return { totalDurationSeconds: t?.giay ?? 0, ...(t && t.soDaDo < t.soVideo ? { thoiLuongThieu: true } : {}) };
}

/**
 * Tập khoá mang `isEnrolled: true` cho người đang xem — truy vấn theo LÔ, không N+1.
 * `chiGhiDanh` (đường `?gon=1`): khoá có dòng ghi danh. Ngược lại: khoá VÀO HỌC ĐƯỢC, cùng luật với `isEnrolled` của trang
 * chi tiết (`quyenXemBai` + ghi danh hết hạn) vì bản app cũ đọc nghĩa đó.
 */
async function khoaVaoHocDuoc(userId: number | undefined, ds: HangTheKhoa[], chiGhiDanh: boolean, cfg: CauHinhQuyen): Promise<Set<number>> {
  if (!userId || ds.length === 0) return new Set();
  const ids = ds.map((c) => c.id);
  const ghiDanh = await prisma.enrollment.findMany({
    where: { userId, courseId: { in: ids } },
    select: { courseId: true, status: true, source: true, expiresAt: true, enrolledAt: true },
  });
  if (chiGhiDanh) return new Set(ghiDanh.map((r) => r.courseId));
  const [pro, don] = await Promise.all([
    isProEffective(userId),
    prisma.courseOrder.findMany({
      where: { userId, courseId: { in: ids }, status: { in: ['PAID', 'COMPLETED'] } },
      select: { courseId: true },
    }),
  ]);
  const daTra = new Set(don.map((d) => d.courseId));
  const theoKhoa = new Map(ghiDanh.map((g) => [g.courseId, g]));
  const ra = new Set<number>();
  for (const c of ds) {
    const h = hieuLuc(c, cfg);
    const g = theoKhoa.get(c.id);
    const hetHan = Boolean(g?.expiresAt && g.expiresAt.getTime() < Date.now());
    const conQuyen = g !== undefined && GHI_DANH_CON_HIEU_LUC.includes(g.status) && (g.source === 'CODE' || daTra.has(c.id) || Boolean(h.giuTu && g.enrolledAt < h.giuTu));
    if (h.kieu === 'FREE' || pro || c.instructorId === userId || hetHan || conQuyen) ra.add(c.id);
  }
  return ra;
}

router.get('/', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const { keyword, category, level, academy } = req.query;
    // `limit` = tên khác của `size` (WEB-42: trước đây bị bỏ qua, `?limit=1` vẫn trả 12 khoá). App đã phát hành gửi `size`
    // ⇒ có cả hai thì `size` thắng; không gửi gì vẫn là 12 như cũ.
    const soDuong = (v: unknown, macDinh: number) => { const n = Math.floor(Number(v)); return Number.isFinite(n) && n > 0 ? n : macDinh; };
    const size = soDuong(req.query.size ?? req.query.limit, 12);
    const page = soDuong(req.query.page, 1);
    const skip = (page - 1) * size;

    // Khoá "Sắp ra mắt" không bao giờ lẫn vào danh sách như khoá học được (app iOS/desktop đọc đường này).
    // Khoá riêng admin vốn đã isPublished=false; chặn thêm theo status phòng khi ai đó lỡ bật isPublished.
    const where: Record<string, unknown> = { isPublished: true, status: { notIn: [SAP_RA_MAT, RIENG_ADMIN] } };
    if (keyword) {
      const kw = String(keyword).trim();
      // Bỏ dấu cả hai phía (14/10/2026): "lap trinh" khớp "Lập trình". So khớp bằng translate() của Postgres — không cần
      // extension unaccent. Slug KHÔNG dùng được cho việc này: nhiều khoá có slug tiếng Anh (web-foundations).
      const kwKhongDau = boDau(kw);
      const idKhongDau = kwKhongDau
        ? (await prisma.$queryRaw<{ id: number }[]>`
            SELECT id FROM courses WHERE is_published = true AND
              translate(lower(concat_ws(' ', title, short_description, course_code)), ${DAU_VIET}, ${KHONG_DAU}) LIKE ${'%' + kwKhongDau + '%'}
            LIMIT 500`).map((r) => r.id)
        : [];
      where.OR = [
        { title: { contains: kw, mode: 'insensitive' } },
        { shortDescription: { contains: kw, mode: 'insensitive' } },
        { courseCode: { contains: kw, mode: 'insensitive' } },
        ...(idKhongDau.length ? [{ id: { in: idKhongDau } }] : []),
      ];
    }
    if (category) where.category = { slug: String(category) };
    if (level) where.level = String(level);
    // Academy (FPTU) courses live in the same table but are surfaced ONLY
    // under the dedicated "FPTU Academy" tab — never in the general "All"
    // list. The reliable discriminator is membership in an FPT semester
    // (semesterId), the same filter the /academy page groups by — NOT
    // academyType, whose default ('FPT') makes it unreliable for this.
    // academy=1/fpt/true switches to the Academy-only view.
    const wantAcademy = ['1', 'fpt', 'true', 'FPT'].includes(String(academy));
    where.semesterId = wantAcademy ? { not: null } : null;

    /*
     * DANH SÁCH chỉ trả thông tin THẺ — không bao giờ kéo cây chương → bài (22/12/2026).
     *
     * Trước đó đường mặc định gọi `serializeCourse` cho từng khoá: 12 khoá = 49,2 MB, 13,5 s trên production, 98% là
     * `sections[].lessons[].content`. Đã rà mọi nơi đọc đường này, kể cả bản app CŨ đã phát hành: iOS (`struct Course`),
     * Android (`data class Course`), desktop (KhoaHocPage từ 08/2026) đều KHÔNG đọc `sections` của danh sách — cây chương
     * lấy ở `/courses/:slug` và `/courses/:id/curriculum`.
     *
     * `?gon=1` nay cùng hình dạng, chỉ khác nghĩa `isEnrolled` (gọn = có dòng ghi danh; mặc định = được vào học, như cũ).
     */
    const gon = String(req.query.gon || '') === '1';
    const [danhSach, total] = await Promise.all([
      prisma.course.findMany({
        where, skip,
        take: size,
        orderBy: { createdAt: 'desc' },
        select: CHON_THE_KHOA,
      }),
      prisma.course.count({ where }),
    ]);
    const cfg = await cauHinhQuyen();
    const [vaoHocDuoc, giay] = await Promise.all([
      khoaVaoHocDuoc(req.userId, danhSach, gon, cfg),
      tongThoiLuongTheoKhoa(danhSach.map((c) => c.id)),
    ]);

    // Có người đăng nhập ⇒ phản hồi mang isEnrolled riêng của họ ⇒ KHÔNG cho tầng cache chung giữ (22/10/2026).
    if (req.userId) res.set('Cache-Control', 'private, no-store');
    else if (gon) res.set('Cache-Control', 'public, max-age=120, stale-while-revalidate=600');
    res.json({
      success: true,
      data: danhSach.map((c) => dongGoiTheKhoa(c, vaoHocDuoc.has(c.id), cfg, giay.get(c.id))),
      pagination: { page, limit: size, total, totalPages: Math.ceil(total / size) },
    });
  } catch (error) { next(error); }
});

/** Các cột mà trang chương trình đào tạo (web + iOS) cần — bản gọn, không có `sections`. */
const CHON_MON_CHUONG_TRINH = {
  id: true, slug: true, title: true, courseCode: true,
  shortDescription: true, thumbnailUrl: true,
  price: true, discountPrice: true, isFree: true, accessType: true, semesterId: true,
  level: true, language: true,
  totalLessons: true, totalDurationSeconds: true,
  avgRating: true, totalReviews: true,
  loTrinhKy: true, loTrinhThuTu: true,
  status: true,
  createdAt: true,
  category: { select: { name: true, slug: true } },
  _count: { select: { enrollments: { where: CHI_GHI_DANH_THAT } } },
} as const;

type HangMonChuongTrinh = {
  id: number; slug: string; title: string; courseCode: string | null;
  shortDescription: string | null; thumbnailUrl: string | null;
  price: unknown; discountPrice: unknown; isFree: boolean;
  level: string; language: string;
  totalLessons: number; totalDurationSeconds: number;
  avgRating: unknown; totalReviews: number;
  loTrinhKy: number | null; loTrinhThuTu: number | null;
  status?: string;
  createdAt: Date;
  category: { name: string; slug: string } | null;
  _count: { enrollments: number };
};

/**
 * Một khoá trong `GET /courses/chuong-trinh`. Tách ra để kiểm được (bẫy Decimal → chuỗi như `dongGoiMonGon`).
 * `tienDo` = % bài đã tích xong; chỉ có khi đăng nhập VÀ đã có dòng ghi danh — không thì `null`.
 */
export function dongGoiMonChuongTrinh(
  c: HangMonChuongTrinh,
  ghiDanh?: { soBaiXong: number } | undefined,
) {
  const tienDo = ghiDanh
    ? (c.totalLessons > 0 ? Math.min(100, Math.round((ghiDanh.soBaiXong / c.totalLessons) * 100)) : 0)
    : null;
  return {
    id: c.id,
    slug: c.slug,
    title: c.title,
    courseCode: c.courseCode,
    shortDescription: c.shortDescription,
    thumbnailUrl: c.thumbnailUrl,
    // ⚠️ Number(...) bắt buộc — Decimal ra JSON là CHUỖI, app iOS khai Double.
    price: Number(c.price),
    discountPrice: c.discountPrice != null ? Number(c.discountPrice) : null,
    isFree: c.isFree,
    level: c.level,
    language: c.language,
    totalLessons: c.totalLessons,
    totalDurationSeconds: c.totalDurationSeconds,
    totalStudents: c._count.enrollments,
    avgRating: Number(c.avgRating),
    totalReviews: c.totalReviews,
    categoryName: c.category?.name ?? null,
    categorySlug: c.category?.slug ?? null,
    loTrinhKy: c.loTrinhKy,
    loTrinhThuTu: c.loTrinhThuTu,
    isEnrolled: Boolean(ghiDanh),
    progress: tienDo,
    sapRaMat: laSapRaMat(c),
  };
}

/**
 * GET /courses/chuong-trinh — CHƯƠNG TRÌNH ĐÀO TẠO của /courses (khoá ngoài Academy): 4 năm → 15 kỳ → khoá.
 *
 * Hợp đồng (web + app iOS):
 *   { nam: [{ so, ten, tenEn, moTa, moTaEn, ky: [{ so, nam, ten, tenEn, moTa, moTaEn, mon: [Mon] }] }],
 *     chuaXep: [Mon],                 // khoá xuất bản chưa gán kỳ — mục "Khoá mới", KHÔNG BAO GIỜ giấu
 *     sapRaMat: [{ ma, ten, tenEn, mon: [Mon + soChuongDuKien, soBaiDuKien] }],  // môn tự chọn status=COMING_SOON
 *     tong: { khoa, bai, gio, sapRaMat } }  // khoa/bai/gio: chỉ khoá học được (đã xếp + chưa xếp)
 *
 * Hai truy vấn, không N+1: một lấy mọi khoá, một lấy tiến độ của người đang xem (nếu đăng nhập).
 * ⚠️ Đặt TRƯỚC `/:slug` — không thì "chuong-trinh" bị đọc thành slug khoá.
 */
router.get('/chuong-trinh', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const tatCa = await prisma.course.findMany({
      // Cùng điều kiện với danh sách chung `GET /courses` (xuất bản + KHÔNG thuộc học kỳ Academy), cộng khoá
      // "Sắp ra mắt" (lưu isPublished=false — xem services/khoaSapRaMat.ts) để hiện ở nhóm `sapRaMat`.
      where: { semesterId: null, OR: [{ isPublished: true }, { status: SAP_RA_MAT }] },
      orderBy: { createdAt: 'desc' },
      select: CHON_MON_CHUONG_TRINH,
    });
    const ds = tatCa.filter((c) => !laSapRaMat(c));
    const sapRa = tatCa.filter((c) => laSapRaMat(c));

    // Khoá sắp ra mắt: đếm KHUNG (chương + bài dự kiến, kể cả bài chưa xuất bản) — một truy vấn cho cả nhóm.
    const khung = new Map<number, { soChuong: number; soBai: number }>();
    if (sapRa.length) {
      const chuong = await prisma.courseSection.findMany({
        where: { courseId: { in: sapRa.map((c) => c.id) } },
        select: { courseId: true, _count: { select: { lessons: true } } },
      });
      for (const ch of chuong) {
        const k = khung.get(ch.courseId) ?? { soChuong: 0, soBai: 0 };
        k.soChuong++;
        k.soBai += ch._count.lessons;
        khung.set(ch.courseId, k);
      }
    }

    const giay = await tongThoiLuongTheoKhoa(ds.map((c) => c.id));
    const ghiDanh = new Map<number, { soBaiXong: number }>();
    if (req.userId && ds.length > 0) {
      const rows = await prisma.enrollment.findMany({
        where: { userId: req.userId, courseId: { in: ds.map((c) => c.id) } },
        select: { courseId: true, _count: { select: { lessonProgress: { where: { isCompleted: true, lesson: BAI_TINH_TIEN_DO } } } } },
      });
      for (const r of rows) ghiDanh.set(r.courseId, { soBaiXong: r._count.lessonProgress });
    }

    // Khoá mới có khung (bài chỉ là đoạn giới thiệu) ⇒ `dangSoan: true` — trang /courses gắn nhãn "Đang soạn".
    const soan = await demBaiDaSoan(ds.map((c) => c.id));
    const cfg = await cauHinhQuyen();
    const theoCheDo = (c: (typeof ds)[number]) => { const q = truongQuyen(c, cfg); return { ...q, discountPrice: q.discountPrice ?? null }; };
    const mon = ds.map((c) => ({
      ...dongGoiMonChuongTrinh(c, ghiDanh.get(c.id)),
      ...theoCheDo(c),
      dangSoan: laDangSoan(soan.get(c.id)),
      ...truongTongGio(giay.get(c.id)),
    }));
    const { nam, chuaXep } = xepChuongTrinh(mon);
    const sapRaMat = nhomSapRaMat(sapRa.map((c) => ({
      ...dongGoiMonChuongTrinh(c),
      soChuongDuKien: khung.get(c.id)?.soChuong ?? 0,
      soBaiDuKien: khung.get(c.id)?.soBai ?? 0,
    })));
    const tongGiay = mon.reduce((s, m) => s + m.totalDurationSeconds, 0);

    // Có người đăng nhập ⇒ câu trả lời mang tiến độ RIÊNG của họ ⇒ không cho bộ đệm chung giữ.
    res.set('Cache-Control', req.userId
      ? 'private, max-age=30'
      : 'public, max-age=120, stale-while-revalidate=600');
    res.json({
      success: true,
      data: {
        nam,
        chuaXep,
        sapRaMat,
        tong: {
          sapRaMat: sapRa.length,
          khoa: mon.length,
          bai: mon.reduce((s, m) => s + m.totalLessons, 0),
          gio: Math.round(tongGiay / 3600),
        },
      },
    });
  } catch (error) { next(error); }
});

/** Hiện đang miễn phí tới đâu — trang /pro, trang khoá và app đọc để nói đúng câu chữ. Cấu hình: /admin/quyen-khoa-hoc. */
router.get('/quyen-hoc', async (_req, res: Response<ApiResponse>, next) => {
  try {
    res.set('Cache-Control', 'public, max-age=30');
    res.json({ success: true, data: await quyenHocCongKhai() });
  } catch (error) { next(error); }
});

router.get('/featured', async (req, res: Response<ApiResponse>, next) => {
  try {
    const limit = parseInt(req.query.limit as string) || 6;
    const courses = await prisma.course.findMany({
      where: { isPublished: true, isFeatured: true },
      take: limit,
      orderBy: { createdAt: 'desc' },
      include: { category: true, instructor: { select: { id: true, username: true, avatarUrl: true } } },
    });
    res.json({ success: true, data: courses });
  } catch (error) { next(error); }
});

router.get('/my', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const enrollments = await prisma.enrollment.findMany({
      where: { userId: req.userId, status: { in: GHI_DANH_CON_HIEU_LUC } }, // khoá học xong vẫn nằm trong "Khoá của tôi"
      // CHỈ lấy cột cần dùng (21/12/2026): trước đây `include` kéo NGUYÊN hàng mọi bài học (cả nội dung bài) của
      // mọi khoá đã ghi danh ⇒ tài khoản ghi danh nhiều khoá chờ ~26 s, nút chính ở trang chủ kẹt ô giữ chỗ.
      select: {
        id: true,
        userId: true,
        courseId: true,
        enrolledAt: true,
        expiresAt: true,
        status: true,
        course: {
          select: {
            title: true,
            slug: true,
            thumbnailUrl: true,
            courseCode: true,
            semester: { select: { name: true } },
            sections: {
              select: { lessons: { where: { isPublished: true }, select: { id: true, title: true, slug: true, lessonType: true } } },
            },
          },
        },
        lessonProgress: { select: { lessonId: true, isCompleted: true, lesson: { select: { lessonType: true } }, updatedAt: true, lastPositionSeconds: true } },
        certificate: { select: { id: true, certificateNumber: true } },
      },
      orderBy: { enrolledAt: 'desc' },
    });

    const serializedEnrollments = enrollments.map((enrollment) => {
      const totalLessons = enrollment.course.sections.reduce((sum, section) => sum + section.lessons.filter((l) => !laBaiKhongTinh(l.lessonType)).length, 0);
      const completedLessons = enrollment.lessonProgress.filter((item) => item.isCompleted && !laBaiKhongTinh(item.lesson.lessonType)).length;
      const progressPercent = totalLessons > 0 ? Math.round((completedLessons / totalLessons) * 100) : 0;
      const lastProgress = [...enrollment.lessonProgress]
        .sort((a, b) => new Date(b.updatedAt).getTime() - new Date(a.updatedAt).getTime())[0];
      const lastLesson = lastProgress
        ? enrollment.course.sections.flatMap((section) => section.lessons).find((lesson) => lesson.id === lastProgress.lessonId)
        : null;

      return {
        id: enrollment.id,
        userId: enrollment.userId,
        courseId: enrollment.courseId,
        courseTitle: enrollment.course.title,
        courseSlug: enrollment.course.slug,
        courseThumbnail: enrollment.course.thumbnailUrl,
        courseCode: enrollment.course.courseCode,
        semesterName: enrollment.course.semester?.name,
        enrolledAt: enrollment.enrolledAt,
        expiresAt: enrollment.expiresAt,
        status: progressPercent >= 100 ? 'COMPLETED' : progressPercent > 0 ? 'IN_PROGRESS' : enrollment.status,
        progressPercent,
        completedLessons, // số bài đã xong, không kể bài không tính tiến độ: cái cây mùa xuân ở web đếm từ đây
        lastLessonId: lastLesson?.id,
        lastLessonSlug: lastLesson?.slug,
        lastLessonTitle: lastLesson?.title,
        lastPositionSeconds: lastLesson && !lastProgress?.isCompleted ? lastProgress?.lastPositionSeconds : undefined,
        lastAccessedAt: lastProgress?.updatedAt,
        certificateId: enrollment.certificate?.id,
        certificateNumber: enrollment.certificate?.certificateNumber,
      };
    });

    res.json({ success: true, data: serializedEnrollments });
  } catch (error) { next(error); }
});

router.get('/admin/all', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const { page = 0, size = 10, keyword, status, categoryId } = req.query;
    const pageNumber = Math.max(0, Number(page));
    const pageSize = Math.min(50, Math.max(1, Number(size)));
    const skip = pageNumber * pageSize;

    const where: Record<string, unknown> = {
      ...(keyword ? {
        OR: [
          { title: { contains: String(keyword), mode: 'insensitive' } },
          { shortDescription: { contains: String(keyword), mode: 'insensitive' } },
          { slug: { contains: String(keyword), mode: 'insensitive' } },
          // Match by course code (mã môn) too — the admin search box lets you
          // look up a course by its code, not just its title.
          { courseCode: { contains: String(keyword), mode: 'insensitive' } },
        ],
      } : {}),
      ...(status ? { status: String(status) } : {}),
      ...(categoryId ? { categoryId: Number(categoryId) } : {}),
    };

    const [courses, total] = await Promise.all([
      prisma.course.findMany({
        where,
        skip,
        take: pageSize,
        orderBy: { createdAt: 'desc' },
        select: { id: true },
      }),
      prisma.course.count({ where }),
    ]);

    const serializedCourses = await Promise.all(courses.map((course) => serializeCourse(course.id, { includeDraftLessons: true })));

    res.json({
      success: true,
      data: serializedCourses,
      pagination: { page: pageNumber, limit: pageSize, total, totalPages: Math.ceil(total / pageSize) },
    });
  } catch (error) { next(error); }
});

router.get('/admin/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    const serializedCourse = await serializeCourse(courseId, { includeDraftLessons: true });
    res.json({ success: true, data: serializedCourse });
  } catch (error) { next(error); }
});

/**
 * Đóng gói một môn cho đường `?gon=1`.
 *
 * Tách khỏi route để kiểm được — cái bẫy ở đây không nhìn ra bằng mắt:
 * `price` là `Decimal`, `JSON.stringify` biến nó thành CHUỖI.
 */
export function dongGoiMonGon<T extends { _count: { enrollments: number }; price: unknown }>(
  m: T,
): Omit<T, '_count' | 'price'> & { price: number; totalStudents: number } {
  const { _count, price, ...c } = m;
  return { ...c, price: Number(price), totalStudents: _count.enrollments };
}

router.get('/semester/:semesterId', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const semesterId = parseInt(req.params.semesterId, 10);
    // Public access: any user (including guests) can see PUBLISHED courses.
    // Admins / course owners can opt-in to see DRAFT courses (e.g. while
    // editing in /admin/academy) by passing ?includeDraft=true. The public
    // /academy page never sets this, so it still only ever sees PUBLISHED
    // courses.
    // Chỉ admin: trước 22/12/2026 cờ này không kiểm quyền ⇒ khách thêm ?includeDraft=true là thấy cả khoá nháp / ADMIN_ONLY.
    const includeDraft = String(req.query.includeDraft || '').toLowerCase() === 'true'
      && Boolean(req.userId) && await laAdminNguoiDung(req.userId!);
    const where = { semesterId, ...(includeDraft ? {} : { status: 'PUBLISHED' as const }) };
    const thuTu = [{ courseCode: 'asc' as const }, { createdAt: 'asc' as const }];

    /*
     * ?gon=1 — DANH SÁCH, không phải chi tiết.
     *
     * ⚠️ Đường mặc định ở dưới gọi `serializeCourse` MỘT LẦN CHO MỖI MÔN, và
     * mỗi lần đó kéo về TOÀN BỘ cây chương → bài → chi tiết bài. Đo thật trên
     * production 09/09/2026, trang /academy nạp 9 kỳ song song:
     *
     *     9 request · 2.072 KB · trường `sections` chiếm 1.803 KB (93%)
     *     mỗi request ~1,9-2,0 giây — tất cả cùng về một lúc, dấu hiệu kinh
     *     điển của tranh nhau ở máy chủ chứ không phải mạng chậm
     *
     * Mà trang danh sách chỉ hiện 8 trường: tên, mã, ảnh, mô tả ngắn, số bài.
     * Nó KHÔNG đọc `sections` lấy một lần.
     *
     * ⛔ KHÔNG cắt `sections` khỏi đường mặc định: app desktop và app iOS
     * đang lấy sẵn cây chương từ chính endpoint này (xem chú thích đầu
     * `desktop/src/renderer/features/academy/HocVienPage.tsx`). Nên đây là
     * đường MỚI, chọn bằng tham số — ai không truyền gì thì không đổi gì.
     */
    if (String(req.query.gon || '') === '1') {
      const cfg = await cauHinhQuyen();
      const gon = await prisma.course.findMany({
        where,
        orderBy: thuTu,
        select: {
          id: true, slug: true, title: true, courseCode: true,
          thumbnailUrl: true, shortDescription: true, description: true,
          // ⚠️ Lấy ĐÚNG CỘT mà `serializeCourse` trả về (dòng
          // `totalLessons: course.totalLessons`), không đếm lại. Đếm lại thì
          // phải join cả bảng bài, và nếu cột từng lệch thì con số trên màn
          // hình sẽ ĐỔI so với trước — người dùng thấy khác mà không ai biết
          // vì sao. Cột này do `syncCourseStats()` giữ đồng bộ (6 nơi gọi).
          totalLessons: true,
          /*
           * ⚠️ BỐN TRƯỜNG DƯỚI ĐÂY BẮT BUỘC PHẢI CÓ, dù trang web không hiện
           * cái nào. `struct Course` của app iOS khai chúng KHÔNG optional:
           *
           *     let price: Double        let isFree: Bool
           *     let level: String        let totalStudents: Int
           *
           * Thiếu một cái là `JSONDecoder` ném lỗi và màn Học viện trên iOS
           * TRẮNG TRƠN — hỏng câm, không có thông báo nào. Chúng đều là số/
           * chuỗi ngắn nên gần như không tốn gì.
           */
          price: true,
          isFree: true,
          accessType: true,
          semesterId: true,
          level: true,
          _count: { select: { enrollments: { where: CHI_GHI_DANH_THAT } } },
        },
      });
      // Bản của admin có khoá nháp ⇒ không cho tầng cache chung giữ (khoá cache là URL, khách gõ đúng URL đó sẽ đọc được).
      res.set('Cache-Control', includeDraft ? 'private, no-store' : 'public, max-age=120, stale-while-revalidate=600');
      res.json({
        success: true,
        // `totalStudents` lấy từ _count như đường cũ, không lấy cột đếm sẵn
        // (cột đó trôi vì không phải lối ghi danh nào cũng cộng vào).
        //
        // ⚠️ `Number(price)` KHÔNG được bỏ. `price` là `Decimal` trong Prisma
        // và ra JSON thành CHUỖI ("0", không phải 0). App iOS khai
        // `let price: Double`, gặp chuỗi là `JSONDecoder` ném lỗi và màn Học
        // viện trắng trơn — hỏng câm, không thông báo gì. Đường cũ đã làm
        // đúng ở `serializeCourse` (`price: Number(course.price)`); bản gọn
        // đầu tiên của tôi quên, và chỉ lộ ra khi soi KIỂU trong JSON thật
        // chứ không phải khi soi tên trường.
        data: gon.map((c) => ({ ...dongGoiMonGon(c), ...truongQuyen(c, cfg) })),
      });
      return;
    }

    const courses = await prisma.course.findMany({
      where,
      orderBy: thuTu,
      select: { id: true },
    });

    const serialized = await Promise.all(courses.map((course) => serializeCourse(course.id, req.userId ? { userId: req.userId, coGocHocThu: includeDraft } : undefined)));
    // Có người đăng nhập ⇒ phản hồi mang isEnrolled riêng của họ ⇒ KHÔNG cho tầng cache chung giữ (22/10/2026).
    res.set('Cache-Control', req.userId ? 'private, no-store' : 'public, max-age=120, stale-while-revalidate=600');
    res.json({ success: true, data: serialized });
  } catch (error) { next(error); }
});

/**
 * Đọc `loTrinhKy` / `loTrinhThuTu` (chương trình đào tạo) từ body của admin. Chỉ trả những trường CÓ gửi.
 * '' / null ⇒ gỡ khỏi chương trình (khoá về mục "Khoá mới"). Sai kiểu/ngoài khoảng ⇒ 400, không lặng lẽ bỏ qua.
 */
export function docLoTrinh(body: Record<string, unknown>): { loTrinhKy?: number | null; loTrinhThuTu?: number | null } {
  const ra: { loTrinhKy?: number | null; loTrinhThuTu?: number | null } = {};
  const so = (v: unknown) => (v === '' || v == null ? null : Number(v));
  if (body.loTrinhKy !== undefined) {
    const ky = so(body.loTrinhKy);
    if (ky !== null && !kyHopLe(ky)) throw new AppError('loTrinhKy phải là số nguyên 1–15 (hoặc để trống)', 400);
    ra.loTrinhKy = ky;
  }
  if (body.loTrinhThuTu !== undefined) {
    const tt = so(body.loTrinhThuTu);
    if (tt !== null && !(Number.isInteger(tt) && tt >= 1 && tt <= 99)) {
      throw new AppError('loTrinhThuTu phải là số nguyên 1–99 (hoặc để trống)', 400);
    }
    ra.loTrinhThuTu = tt;
  }
  return ra;
}

router.post('/', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const title = String(req.body.title || '').trim();
    if (!title) throw new AppError('Title is required', 400);

    const status = normalizeCourseStatus(req.body.status);
    const slug = await ensureUniqueCourseSlug(title);
    const publishedAt = normalizePublishedAt(status, null);

    const created = await prisma.course.create({
      data: {
        title,
        slug,
        shortDescription: toNullableString(req.body.shortDescription),
        description: toNullableString(req.body.description),
        thumbnailUrl: toNullableString(req.body.thumbnailUrl),
        previewVideoUrl: toNullableString(req.body.previewVideoUrl),
        categoryId: toOptionalNumber(req.body.categoryId),
        instructorId: toOptionalNumber(req.body.instructorId) ?? req.userId!,
        semesterId: toOptionalNumber(req.body.semesterId),
        courseCode: toNullableString(req.body.courseCode),
        academyType: toNullableString(req.body.academyType) ?? 'FPT',
        price: req.body.price != null ? Number(req.body.price) : 0,
        discountPrice: req.body.discountPrice != null && req.body.discountPrice !== '' ? Number(req.body.discountPrice) : null,
        discountExpiresAt: toOptionalDate(req.body.discountExpiresAt) ?? null,
        level: toNullableString(req.body.level) ?? 'BEGINNER',
        language: toNullableString(req.body.language) ?? 'Vietnamese',
        isFree: Boolean(req.body.isFree),
        isFeatured: Boolean(req.body.isFeatured),
        isPublished: status === 'PUBLISHED',
        accessType: toNullableString(req.body.accessType) ?? 'FREE',
        enrollmentDurationDays: req.body.enrollmentDurationDays != null ? Number(req.body.enrollmentDurationDays) : 0,
        requirements: toNullableString(req.body.requirements),
        whatYouLearn: toNullableString(req.body.whatYouLearn),
        documentsNote: toNullableString(req.body.documentsNote),
        startDate: toOptionalDate(req.body.startDate) ?? null,
        endDate: toOptionalDate(req.body.endDate) ?? null,
        ...docLoTrinh(req.body),
        status,
        publishedAt,
      },
      select: { id: true },
    });

    const serialized = await serializeCourse(created.id, { includeDraftLessons: true });
    res.status(201).json({ success: true, data: serialized });
  } catch (error) { next(error); }
});

router.put('/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.course.findUnique({ where: { id } });
    if (!existing) throw new AppError('Course not found', 404);

    const nextTitle = req.body.title ? String(req.body.title).trim() : existing.title;
    const nextSlug = nextTitle !== existing.title
      ? await ensureUniqueCourseSlug(nextTitle, id)
      : existing.slug;
    const status = req.body.status ? normalizeCourseStatus(req.body.status) : existing.status;
    const publishedAt = normalizePublishedAt(status, existing.publishedAt);

    await prisma.course.update({
      where: { id },
      data: {
        ...(req.body.title !== undefined ? { title: nextTitle, slug: nextSlug } : {}),
        ...(req.body.shortDescription !== undefined ? { shortDescription: toNullableString(req.body.shortDescription) } : {}),
        ...(req.body.description !== undefined ? { description: toNullableString(req.body.description) } : {}),
        ...(req.body.thumbnailUrl !== undefined ? { thumbnailUrl: toNullableString(req.body.thumbnailUrl) } : {}),
        ...(req.body.previewVideoUrl !== undefined ? { previewVideoUrl: toNullableString(req.body.previewVideoUrl) } : {}),
        ...(req.body.categoryId !== undefined ? { categoryId: toOptionalNumber(req.body.categoryId) ?? null } : {}),
        ...(req.body.instructorId !== undefined ? { instructorId: toOptionalNumber(req.body.instructorId) ?? null } : {}),
        ...(req.body.semesterId !== undefined ? { semesterId: toOptionalNumber(req.body.semesterId) ?? null } : {}),
        ...(req.body.courseCode !== undefined ? { courseCode: toNullableString(req.body.courseCode) } : {}),
        ...(req.body.academyType !== undefined ? { academyType: toNullableString(req.body.academyType) ?? 'FPT' } : {}),
        ...(req.body.price !== undefined ? { price: Number(req.body.price) } : {}),
        ...(req.body.discountPrice !== undefined ? { discountPrice: req.body.discountPrice === '' || req.body.discountPrice == null ? null : Number(req.body.discountPrice) } : {}),
        ...(req.body.discountExpiresAt !== undefined ? { discountExpiresAt: toOptionalDate(req.body.discountExpiresAt) ?? null } : {}),
        ...(req.body.level !== undefined ? { level: toNullableString(req.body.level) ?? 'BEGINNER' } : {}),
        ...(req.body.language !== undefined ? { language: toNullableString(req.body.language) ?? 'Vietnamese' } : {}),
        ...(req.body.isFree !== undefined ? { isFree: Boolean(req.body.isFree) } : {}),
        ...(req.body.isFeatured !== undefined ? { isFeatured: Boolean(req.body.isFeatured) } : {}),
        ...(req.body.accessType !== undefined ? { accessType: toNullableString(req.body.accessType) ?? 'FREE' } : {}),
        ...(req.body.enrollmentDurationDays !== undefined ? { enrollmentDurationDays: Number(req.body.enrollmentDurationDays) } : {}),
        ...(req.body.requirements !== undefined ? { requirements: toNullableString(req.body.requirements) } : {}),
        ...(req.body.whatYouLearn !== undefined ? { whatYouLearn: toNullableString(req.body.whatYouLearn) } : {}),
        ...(req.body.documentsNote !== undefined ? { documentsNote: toNullableString(req.body.documentsNote) } : {}),
        ...(req.body.startDate !== undefined ? { startDate: toOptionalDate(req.body.startDate) ?? null } : {}),
        ...(req.body.endDate !== undefined ? { endDate: toOptionalDate(req.body.endDate) ?? null } : {}),
        ...docLoTrinh(req.body),
        ...(req.body.status !== undefined ? { status, isPublished: status === 'PUBLISHED', publishedAt } : {}),
      },
    });

    const serialized = await serializeCourse(id, { includeDraftLessons: true });
    res.json({ success: true, data: serialized });
  } catch (error) { next(error); }
});

router.delete('/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.course.delete({ where: { id } });
    res.json({ success: true, data: { id } });
  } catch (error) { next(error); }
});

router.post('/sections', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = Number(req.body.courseId);
    const title = String(req.body.title || '').trim();
    if (!courseId || !title) throw new AppError('courseId and title are required', 400);

    const created = await prisma.courseSection.create({
      data: {
        courseId,
        title,
        description: toNullableString(req.body.description),
        sortOrder: toOptionalNumber(req.body.sortOrder) ?? 0,
        isLocked: Boolean(req.body.isLocked),
      },
    });

    const serialized = await prisma.courseSection.findUnique({
      where: { id: created.id },
      include: { lessons: { orderBy: { sortOrder: 'asc' } } },
    });
    res.status(201).json({ success: true, data: serialized });
  } catch (error) { next(error); }
});

router.put('/sections/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updated = await prisma.courseSection.update({
      where: { id },
      data: {
        ...(req.body.courseId !== undefined ? { courseId: Number(req.body.courseId) } : {}),
        ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
        ...(req.body.description !== undefined ? { description: toNullableString(req.body.description) } : {}),
        ...(req.body.sortOrder !== undefined ? { sortOrder: Number(req.body.sortOrder) } : {}),
        ...(req.body.isLocked !== undefined ? { isLocked: Boolean(req.body.isLocked) } : {}),
      },
      include: { lessons: { orderBy: { sortOrder: 'asc' } } },
    });
    res.json({ success: true, data: updated });
  } catch (error) { next(error); }
});

router.delete('/sections/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.courseSection.delete({ where: { id } });
    res.json({ success: true, data: { id } });
  } catch (error) { next(error); }
});

router.post('/lessons', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const sectionId = Number(req.body.sectionId);
    const title = String(req.body.title || '').trim();
    if (!sectionId || !title) throw new AppError('sectionId and title are required', 400);

    const baseSlug = toNullableString(req.body.slug) || slugify(title) || `lesson-${Date.now()}`;
    const created = await prisma.lesson.create({
      data: {
        sectionId,
        title,
        slug: baseSlug,
        description: toNullableString(req.body.description),
        content: toNullableString(req.body.content),
        lessonType: normalizeLessonType(req.body.lessonType),
        videoUrl: toNullableString(req.body.videoUrl),
        thumbnailUrl: toNullableString(req.body.thumbnailUrl),
        isFreePreview: Boolean(req.body.isFreePreview),
        isPublished: Boolean(req.body.isPublished),
        sortOrder: toOptionalNumber(req.body.sortOrder) ?? 0,
        details: {
          create: {
            videoPlatform: normalizeVideoPlatform(req.body.videoPlatform),
            videoUrl: toNullableString(req.body.videoUrl),
            sourceCodeUrl: toNullableString(req.body.sourceCodeUrl),
            teachingNotes: toNullableString(req.body.teachingNotes),
            ...videoTrackWritePatch(req.body),
            ...(req.body.quizData !== undefined ? { quizData: req.body.quizData ?? undefined } : {}),
          },
        },
      },
      include: {
        details: true,
        documents: true,
        assignments: { orderBy: { sortOrder: 'asc' } },
      },
    });

    await syncLegacyVideoColumns(created.id);
    await chotThoiLuong(created.id, null, toOptionalNumber(req.body.videoDurationSeconds));

    const courseId = (await prisma.courseSection.findUnique({ where: { id: sectionId }, select: { courseId: true } }))?.courseId;
    if (courseId) await syncCourseStats(courseId);
    void dongBoTheoBai(sectionId); // xem trước của bài: chạy nền, hỏng không ảnh hưởng việc lưu

    res.status(201).json({ success: true, data: {
      ...created,
      videoPlatform: created.details?.videoPlatform ?? 'EMBED',
      videoTracks: serializeVideoTracks(created.details, created.videoUrl, { raw: true }),
      defaultVideoTrack: normalizeVideoTrack(created.details?.defaultVideoTrack),
      sourceCodeUrl: created.details?.sourceCodeUrl,
      teachingNotes: created.details?.teachingNotes,
      documents: (created.documents || []).map(serializeDocument),
    } });
  } catch (error) { next(error); }
});

router.put('/lessons/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const existing = await prisma.lesson.findUnique({ where: { id }, include: { section: true, details: true } });
    if (!existing) throw new AppError('Lesson not found', 404);

    const nextTitle = req.body.title !== undefined ? String(req.body.title).trim() : existing.title;
    const nextSlug = req.body.slug !== undefined
      ? (toNullableString(req.body.slug) || slugify(nextTitle) || existing.slug)
      : existing.slug;

    const updated = await prisma.lesson.update({
      where: { id },
      data: {
        ...(req.body.sectionId !== undefined ? { sectionId: Number(req.body.sectionId) } : {}),
        ...(req.body.title !== undefined ? { title: nextTitle } : {}),
        ...(req.body.slug !== undefined ? { slug: nextSlug } : {}),
        ...(req.body.description !== undefined ? { description: toNullableString(req.body.description) } : {}),
        ...(req.body.content !== undefined ? { content: toNullableString(req.body.content) } : {}),
        ...(req.body.lessonType !== undefined ? { lessonType: normalizeLessonType(req.body.lessonType) } : {}),
        ...(req.body.videoUrl !== undefined ? { videoUrl: toNullableString(req.body.videoUrl) } : {}),
        ...(req.body.thumbnailUrl !== undefined ? { thumbnailUrl: toNullableString(req.body.thumbnailUrl) } : {}),
        ...(req.body.isFreePreview !== undefined ? { isFreePreview: Boolean(req.body.isFreePreview) } : {}),
        ...(req.body.isPublished !== undefined ? { isPublished: Boolean(req.body.isPublished) } : {}),
        ...(req.body.sortOrder !== undefined ? { sortOrder: Number(req.body.sortOrder) } : {}),
      },
      include: {
        details: true,
        documents: true,
        assignments: { orderBy: { sortOrder: 'asc' } },
      },
    });

    const trackPatch = videoTrackWritePatch(req.body);
    if (
      req.body.videoPlatform !== undefined ||
      req.body.videoUrl !== undefined ||
      req.body.sourceCodeUrl !== undefined ||
      req.body.teachingNotes !== undefined ||
      Object.keys(trackPatch).length > 0
    ) {
      await prisma.lessonDetail.upsert({
        where: { lessonId: id },
        create: {
          lessonId: id,
          videoPlatform: normalizeVideoPlatform(req.body.videoPlatform),
          videoUrl: toNullableString(req.body.videoUrl),
          sourceCodeUrl: toNullableString(req.body.sourceCodeUrl),
          teachingNotes: toNullableString(req.body.teachingNotes),
          ...trackPatch,
          ...(req.body.quizData !== undefined ? { quizData: req.body.quizData ?? undefined } : {}),
        },
        update: {
          ...(req.body.videoPlatform !== undefined ? { videoPlatform: normalizeVideoPlatform(req.body.videoPlatform) } : {}),
          ...(req.body.videoUrl !== undefined ? { videoUrl: toNullableString(req.body.videoUrl) } : {}),
          ...(req.body.sourceCodeUrl !== undefined ? { sourceCodeUrl: toNullableString(req.body.sourceCodeUrl) } : {}),
          ...(req.body.teachingNotes !== undefined ? { teachingNotes: toNullableString(req.body.teachingNotes) } : {}),
          ...trackPatch,
          ...(req.body.quizData !== undefined ? { quizData: req.body.quizData ?? undefined } : {}),
        },
      });
      // Only re-point the legacy columns when a TRACK changed: a plain
      // `videoUrl` edit (the old single-video form) must stay authoritative.
      if (Object.keys(trackPatch).length > 0) await syncLegacyVideoColumns(id);
    }
    await chotThoiLuong(id, existing, toOptionalNumber(req.body.videoDurationSeconds));

    const courseId = (await prisma.courseSection.findUnique({ where: { id: updated.sectionId }, select: { courseId: true } }))?.courseId;
    if (courseId) await syncCourseStats(courseId);
    if (req.body.content !== undefined || req.body.title !== undefined) void dongBoTheoBai(updated.sectionId);

    const refreshed = await prisma.lesson.findUnique({
      where: { id },
      include: {
        details: true,
        documents: { where: { isActive: true } },
        assignments: { orderBy: { sortOrder: 'asc' } },
      },
    });

    res.json({ success: true, data: {
      ...refreshed,
      videoPlatform: refreshed?.details?.videoPlatform ?? 'EMBED',
      videoTracks: serializeVideoTracks(refreshed?.details, refreshed?.videoUrl, { raw: true }),
      defaultVideoTrack: normalizeVideoTrack(refreshed?.details?.defaultVideoTrack),
      sourceCodeUrl: refreshed?.details?.sourceCodeUrl,
      teachingNotes: refreshed?.details?.teachingNotes,
      // CourseDocument.fileSizeBytes is a BigInt in Prisma. Express'
      // res.json() uses JSON.stringify which can't serialize BigInt.
      // We map documents here (and on every other lesson response)
      // so the entire payload is JSON-safe.
      documents: (refreshed?.documents || []).map(serializeDocument),
    } });
  } catch (error) { next(error); }
});

router.delete('/lessons/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const lesson = await prisma.lesson.findUnique({ where: { id }, select: { sectionId: true } });
    await prisma.lesson.delete({ where: { id } });
    if (lesson?.sectionId) {
      const courseId = (await prisma.courseSection.findUnique({ where: { id: lesson.sectionId }, select: { courseId: true } }))?.courseId;
      if (courseId) await syncCourseStats(courseId);
    }
    res.json({ success: true, data: { id } });
  } catch (error) { next(error); }
});

router.put('/lessons/:lessonId/detail', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const lessonId = parseInt(req.params.lessonId, 10);
    const trackPatch = videoTrackWritePatch(req.body);
    const truoc = await prisma.lesson.findUnique({ where: { id: lessonId }, include: { details: true } });
    await prisma.lessonDetail.upsert({
      where: { lessonId },
      create: {
        lessonId,
        videoPlatform: normalizeVideoPlatform(req.body.videoPlatform),
        videoUrl: toNullableString(req.body.videoUrl),
        sourceCodeUrl: toNullableString(req.body.sourceCodeUrl),
        teachingNotes: toNullableString(req.body.teachingNotes),
        ...trackPatch,
        ...(req.body.quizData !== undefined ? { quizData: req.body.quizData ?? undefined } : {}),
      },
      update: {
        ...(req.body.videoPlatform !== undefined ? { videoPlatform: normalizeVideoPlatform(req.body.videoPlatform) } : {}),
        ...(req.body.videoUrl !== undefined ? { videoUrl: toNullableString(req.body.videoUrl) } : {}),
        ...(req.body.sourceCodeUrl !== undefined ? { sourceCodeUrl: toNullableString(req.body.sourceCodeUrl) } : {}),
        ...(req.body.teachingNotes !== undefined ? { teachingNotes: toNullableString(req.body.teachingNotes) } : {}),
        ...trackPatch,
        ...(req.body.quizData !== undefined ? { quizData: req.body.quizData ?? undefined } : {}),
      },
    });
    if (Object.keys(trackPatch).length > 0) await syncLegacyVideoColumns(lessonId);
    await chotThoiLuong(lessonId, truoc);
    const detail = await prisma.lessonDetail.findUnique({ where: { lessonId } });
    res.json({ success: true, data: {
      ...detail,
      videoTracks: serializeVideoTracks(detail, null, { raw: true }),
      defaultVideoTrack: normalizeVideoTrack(detail?.defaultVideoTrack),
    } });
  } catch (error) { next(error); }
});

router.get('/:courseId/lessons/:lessonId', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.courseId, 10);
    const lessonId = parseInt(req.params.lessonId, 10);
    if (isNaN(courseId) || isNaN(lessonId)) {
      throw new AppError('Invalid course or lesson id', 400);
    }

    const lesson = await prisma.lesson.findFirst({
      where: {
        id: lessonId,
        section: { courseId },
      },
      include: {
        details: true,
        section: { select: { course: { select: { slug: true } } } },
        documents: { where: { isActive: true }, orderBy: { createdAt: 'asc' } },
        assignments: {
          orderBy: { sortOrder: 'asc' },
          include: req.userId
            ? {
                submissions: {
                  where: { userId: req.userId },
                  take: 1,
                  orderBy: { submittedAt: 'desc' },
                },
              }
            : undefined,
        },
      },
    });

    if (!lesson) throw new AppError('Lesson not found', 404);
    // Quyền: một cửa duy nhất (quyenNoiDung.ts › quyenXemBai) — có quyền học khoá, hoặc là bài học thử.
    const quyen = await quyenXemBai(req.userId, { id: lesson.id, courseId, isPublished: lesson.isPublished });
    if (!lesson.isPublished && !quyen.laAdmin) throw new AppError('Lesson not found', 404);
    if (!quyen.xem) throw loiBaiKhoa(req.userId);
    const coMau = String(req.query.mau || '') === '1';

    res.json({
      success: true,
      data: {
        ...lesson,
        section: undefined, // chỉ lấy để tra bản EN
        ...moTaBaiEn(lesson.section.course.slug, lesson.description, lesson.title),
        isFreePreview: quyen.laHocThu,
        videoPlatform: lesson.details?.videoPlatform ?? 'EMBED',
        sourceCodeUrl: lesson.details?.sourceCodeUrl,
        // Ghi chú giảng dạy KHÔNG nằm trong phần học thử — như serializeCourse và /curriculum.
        teachingNotes: quyen.day ? (coMau ? await toMauBai(lesson.details?.teachingNotes) : lesson.details?.teachingNotes) : undefined,
        quizData: lesson.details?.quizData,
        // For a private DIRECT video this returns a short-lived signed
        // GET URL the browser can stream; for YouTube/embed/external it
        // passes the URL through unchanged.
        videoUrl: await signDirectVideoUrl(lesson.details?.videoPlatform, lesson.videoUrl),
        // Same treatment per track, so the VN / EN / YT switcher can play a
        // private R2 recording without the raw object URL ever being public.
        videoTracks: await signVideoTracks(lesson.details, lesson.videoUrl),
        defaultVideoTrack: resolveDefaultVideoTrack(resolveVideoTracks(lesson.details, lesson.videoUrl), lesson.details),
        // Video giảng này cũng là của một bài đứng trước ⇒ trang học nhắc để khỏi xem hai lần.
        videoChungVoi: await videoChungVoi(courseId, lesson.id, resolveVideoTracks(lesson.details, lesson.videoUrl).find((v) => v.track === 'VI')?.url).catch(() => null),
        // Lesson body text is paid content too. Even a free
        // preview gets the marketing copy via description, but
        // `content` (the full article) is gated.
        // ?mau=1 (trang học): lệnh, log, mã đã tô sẵn ở máy chủ. Chỉ là lớp trình bày — màn soạn của admin và app cũ không
        // gửi tham số này nên luôn nhận bản gốc, không có đường nào để thẻ màu quay ngược vào CSDL.
        content: coMau ? await toMauBai(lesson.content) : lesson.content,
        documents: lesson.documents.map(serializeDocument),
        assignments: lesson.assignments.map((assignment) => ({
          ...assignment,
          mySubmission: ('submissions' in assignment ? (assignment as typeof assignment & { submissions?: Array<unknown> }).submissions?.[0] : null) || null,
          submissions: undefined,
        })),
        details: undefined, // we already flattened the relevant fields
      },
    });
  } catch (error) { next(error); }
});

router.get('/lessons/:lessonId/assignments', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const lessonId = parseInt(req.params.lessonId, 10);
    if (isNaN(lessonId)) throw new AppError('Invalid lesson id', 400);

    // Đề bài tập là nội dung khoá ⇒ cùng cửa quyền với bài học.
    await chanBaiKhongQuyen(req.userId, lessonId);

    const assignments = await prisma.assignment.findMany({
      where: { lessonId },
      orderBy: { sortOrder: 'asc' },
      include: req.userId
        ? {
            submissions: {
              where: { userId: req.userId },
              take: 1,
              orderBy: { submittedAt: 'desc' },
            },
          }
        : undefined,
    });

    res.json({ success: true, data: assignments.map((assignment) => ({
      ...assignment,
      mySubmission: ('submissions' in assignment ? (assignment as typeof assignment & { submissions?: Array<unknown> }).submissions?.[0] : null) || null,
      submissions: undefined,
    })) });
  } catch (error) { next(error); }
});

router.post('/assignments', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const lessonId = Number(req.body.lessonId);
    const title = String(req.body.title || '').trim();
    if (!lessonId || !title) throw new AppError('lessonId and title are required', 400);

    const created = await prisma.assignment.create({
      data: {
        lessonId,
        title,
        instructions: toNullableString(req.body.instructions),
        deadline: toOptionalDate(req.body.deadline) ?? null,
        sortOrder: toOptionalNumber(req.body.sortOrder) ?? 0,
        isPublished: req.body.isPublished !== undefined ? Boolean(req.body.isPublished) : true,
        maxScore: req.body.maxScore != null ? Number(req.body.maxScore) : 10,
      },
    });
    res.status(201).json({ success: true, data: created });
  } catch (error) { next(error); }
});

router.put('/assignments/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    const updated = await prisma.assignment.update({
      where: { id },
      data: {
        ...(req.body.lessonId !== undefined ? { lessonId: Number(req.body.lessonId) } : {}),
        ...(req.body.title !== undefined ? { title: String(req.body.title).trim() } : {}),
        ...(req.body.instructions !== undefined ? { instructions: toNullableString(req.body.instructions) } : {}),
        ...(req.body.deadline !== undefined ? { deadline: toOptionalDate(req.body.deadline) ?? null } : {}),
        ...(req.body.sortOrder !== undefined ? { sortOrder: Number(req.body.sortOrder) } : {}),
        ...(req.body.isPublished !== undefined ? { isPublished: Boolean(req.body.isPublished) } : {}),
        ...(req.body.maxScore !== undefined ? { maxScore: Number(req.body.maxScore) } : {}),
      },
    });
    res.json({ success: true, data: updated });
  } catch (error) { next(error); }
});

router.delete('/assignments/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    await prisma.assignment.delete({ where: { id } });
    res.json({ success: true, data: { id } });
  } catch (error) { next(error); }
});

router.post('/assignments/submit', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const assignmentId = Number(req.body.assignmentId);
    const submissionUrl = String(req.body.submissionUrl || '').trim();
    if (!assignmentId || !submissionUrl) throw new AppError('assignmentId and submissionUrl are required', 400);
    const de = await prisma.assignment.findUnique({ where: { id: assignmentId }, select: { lessonId: true, isPublished: true } });
    if (!de || (!de.isPublished && !await laAdminNguoiDung(req.userId!))) throw new AppError('Assignment not found', 404);
    await chanBaiKhongQuyen(req.userId, de.lessonId); // cùng cửa quyền với tuyến đọc đề

    const saved = await prisma.assignmentSubmission.upsert({
      where: { assignmentId_userId: { assignmentId, userId: req.userId! } },
      create: {
        assignmentId,
        userId: req.userId!,
        submissionUrl,
        notes: toNullableString(req.body.notes),
        status: 'SUBMITTED',
      },
      update: {
        submissionUrl,
        notes: toNullableString(req.body.notes),
        status: 'SUBMITTED',
      },
    });

    res.json({ success: true, data: saved });
  } catch (error) { next(error); }
});

// ─── Course reviews (ratings 1–5) ──────────────────────────────────
// Public list; only enrolled learners (or admin/instructor) may post.
// New reviews are auto-approved (isApproved=true) so they appear at once.
function serializeReview(r: {
  id: number; courseId: number; userId: number; rating: number; title: string | null; content: string | null; createdAt: Date;
  user?: { id: number; username: string | null; fullName: string | null; avatarUrl: string | null } | null;
}) {
  return {
    id: r.id,
    courseId: r.courseId,
    userId: r.userId,
    userFullName: r.user?.fullName || r.user?.username || 'Học viên',
    userAvatar: r.user?.avatarUrl ?? undefined,
    rating: r.rating,
    title: r.title ?? undefined,
    content: r.content ?? undefined,
    createdAt: r.createdAt,
  };
}

router.get('/:id/reviews', optionalAuth, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    if (isNaN(courseId)) throw new AppError('Invalid course ID', 400);
    const khoa = await prisma.course.findUnique({ where: { id: courseId }, select: { isPublished: true, status: true, instructorId: true } });
    if (!khoa) throw new AppError('Course not found', 404);
    if (!laSapRaMat(khoa)) await chanKhoaNhap(req.userId, khoa); // "Sắp ra mắt" có trang giới thiệu công khai
    const reviews = await prisma.courseReview.findMany({
      where: { courseId, isApproved: true },
      include: { user: { select: { id: true, username: true, fullName: true, avatarUrl: true } } },
      orderBy: { createdAt: 'desc' },
      take: 100,
    });
    const muc = await layMuc(reviews.map((r) => r.userId)).catch(() => new Map<number, HienMuc>());
    res.json({ success: true, data: reviews.map((r) => ({ ...serializeReview(r), ...muc.get(r.userId) })) });
  } catch (error) { next(error); }
});

router.post('/reviews', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = Number(req.body.courseId);
    const rating = Math.round(Number(req.body.rating));
    if (!courseId || !(rating >= 1 && rating <= 5)) {
      throw new AppError('courseId và rating (1-5) là bắt buộc', 400);
    }
    // Gate: only enrolled learners (or admin/instructor) may review. The
    // 'admin-or-enrolled' mode does NOT take the free-course bypass, so a
    // free course still requires an actual enrollment here.
    await assertCanAccessCourseContent(req.userId, courseId, 'admin-or-enrolled');
    await chanKhoaNhap(req.userId, await prisma.course.findUniqueOrThrow({ where: { id: courseId }, select: { isPublished: true, status: true, instructorId: true } }));

    const title = toNullableString(req.body.title);
    const content = toNullableString(req.body.content);
    const review = await prisma.courseReview.upsert({
      where: { courseId_userId: { courseId, userId: req.userId! } },
      create: { courseId, userId: req.userId!, rating, title, content, isApproved: true },
      update: { rating, title, content, isApproved: true },
    });

    // Recompute the course's aggregate rating + count.
    const agg = await prisma.courseReview.aggregate({
      where: { courseId, isApproved: true },
      _avg: { rating: true },
      _count: { _all: true },
    });
    await prisma.course.update({
      where: { id: courseId },
      data: { avgRating: agg._avg.rating ?? 0, totalReviews: agg._count._all },
    });

    const withUser = await prisma.courseReview.findUnique({
      where: { id: review.id },
      include: { user: { select: { id: true, username: true, fullName: true, avatarUrl: true } } },
    });
    res.status(201).json({ success: true, data: withUser ? serializeReview(withUser) : null });
  } catch (error) { next(error); }
});

// ─── Admin review moderation ───────────────────────────────────────
// List ALL reviews (approved + hidden), newest first. Optional ?courseId=.
router.get('/reviews/moderation', authenticate, requireAdmin('ROLE_ADMIN'), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const courseId = req.query.courseId ? parseInt(String(req.query.courseId), 10) : undefined;
    const reviews = await prisma.courseReview.findMany({
      where: { ...(courseId ? { courseId } : {}) },
      include: {
        user: { select: { id: true, username: true, fullName: true, avatarUrl: true } },
        course: { select: { id: true, title: true, slug: true } },
      },
      orderBy: { createdAt: 'desc' },
      take: 300,
    });
    res.json({
      success: true,
      data: reviews.map((r) => ({ ...serializeReview(r), isApproved: r.isApproved, course: r.course })),
    });
  } catch (error) { next(error); }
});

async function recomputeCourseRating(courseId: number) {
  const agg = await prisma.courseReview.aggregate({
    where: { courseId, isApproved: true }, _avg: { rating: true }, _count: { _all: true },
  });
  await prisma.course.update({ where: { id: courseId }, data: { avgRating: agg._avg.rating ?? 0, totalReviews: agg._count._all } });
}

// Approve / hide a review (isApproved toggle) — recomputes the course rating.
router.patch('/reviews/:id/moderate', authenticate, requireAdmin('ROLE_ADMIN'), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) throw new AppError('Invalid id', 400);
    const review = await prisma.courseReview.findUnique({ where: { id }, select: { courseId: true } });
    if (!review) throw new AppError('Review not found', 404);
    const isApproved = Boolean(req.body?.isApproved);
    await prisma.courseReview.update({ where: { id }, data: { isApproved } });
    await recomputeCourseRating(review.courseId);
    res.json({ success: true, data: { id, isApproved } });
  } catch (error) { next(error); }
});

// Delete a review — recomputes the course rating.
router.delete('/reviews/:id', authenticate, requireAdmin('ROLE_ADMIN'), async (req: any, res: Response<ApiResponse>, next) => {
  try {
    const id = parseInt(req.params.id, 10);
    if (isNaN(id)) throw new AppError('Invalid id', 400);
    const review = await prisma.courseReview.findUnique({ where: { id }, select: { courseId: true } });
    if (!review) throw new AppError('Review not found', 404);
    await prisma.courseReview.delete({ where: { id } });
    await recomputeCourseRating(review.courseId);
    res.json({ success: true, data: { id } });
  } catch (error) { next(error); }
});

/**
 * Bản giới thiệu của khoá "Sắp ra mắt": giữ phần mô tả của `serializeCourse`, thay `sections` bằng MỤC LỤC (chỉ tên),
 * ép tắt mọi cờ cho phép học/mua. Tách ra để test được.
 */
export function khungSapRaMat<T extends Record<string, unknown>>(
  khoa: T,
  courseId: number,
  chuong: Array<{
    id: number; title: string; description: string | null; sortOrder: number;
    lessons: Array<{ id: number; title: string; sortOrder: number; lessonType: string }>;
  }>,
) {
  return {
    ...khoa,
    comingSoon: true,
    isEnrolled: false,
    hasPaidAccess: false,
    isAdmin: false,
    enrollmentProgress: 0,
    enrollmentSource: undefined,
    enrollmentExpiresAt: undefined,
    previewVideoUrl: null,
    soChuongDuKien: chuong.length,
    soBaiDuKien: chuong.reduce((t, c) => t + c.lessons.length, 0),
    sections: chuong.map((c) => ({
      id: c.id,
      courseId,
      title: c.title,
      description: c.description,
      sortOrder: c.sortOrder,
      isLocked: true,
      lessonCount: c.lessons.length,
      totalDurationSeconds: 0,
      lessons: c.lessons.map((l) => ({
        id: l.id, sectionId: c.id, title: l.title, slug: null, description: null,
        lessonType: l.lessonType, videoDurationSeconds: 0, thumbnailUrl: null,
        isFreePreview: false, isPublished: false, sortOrder: l.sortOrder,
        documents: [], assignments: [],
      })),
    })),
  };
}

router.get('/:slug', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const course = await prisma.course.findUnique({
      where: { slug: req.params.slug },
      include: {
        category: true,
        instructor: { select: { id: true, username: true, avatarUrl: true, bio: true } },
        sections: {
          // `details` (chỉ cột liên kết video) để đếm đúng bài có video.
          include: { lessons: { where: { isPublished: true }, orderBy: { sortOrder: 'asc' }, include: { details: { select: { videoUrl: true, videoUrlVi: true, videoUrlEn: true, videoUrlYt: true, videoViSeconds: true, videoEnSeconds: true } } } } },
          orderBy: { sortOrder: 'asc' },
        },
        reviews: { where: { isApproved: true }, take: 10, orderBy: { createdAt: 'desc' } },
        _count: { select: { enrollments: { where: CHI_GHI_DANH_THAT }, reviews: true } },
      },
    });
    if (!course) throw new AppError('Course not found', 404);
    // Admins (and the course's instructor) get direct access to any course
    // — no free/code/payment required. Detect the role here and pass the
    // trust flag so serializeCourse marks them enrolled + unlocks content.
    let isAdminViewer = false;
    if (req.userId) {
      const viewer = await prisma.user.findUnique({
        where: { id: req.userId },
        select: { roles: { select: { role: { select: { name: true } } } } },
      });
      const roleNames = viewer?.roles?.map((ur) => ur.role.name) || [];
      isAdminViewer = roleNames.some((n) => /^(role_)?(admin|superadmin)$/i.test(n));
    }
    // Khoá riêng admin: người khác nhận 404 y như khoá không tồn tại (xem quyenNoiDung.ts › RIENG_ADMIN).
    if (laRiengAdmin(course) && !isAdminViewer && course.instructorId !== req.userId) {
      throw new AppError('Course not found', 404);
    }
    // Khoá nháp: 404 với người ngoài (cửa bài học đã chặn khách từ trước, cửa này thì chưa). Ai đã ghi danh vẫn vào được.
    if (!course.isPublished && !laSapRaMat(course) && !isAdminViewer && course.instructorId !== req.userId) {
      const daGhiDanh = req.userId
        ? await prisma.enrollment.findUnique({ where: { userId_courseId: { userId: req.userId, courseId: course.id } }, select: { id: true } })
        : null;
      if (!daGhiDanh) throw new AppError('Course not found', 404);
    }
    // Bản EN của mô tả thêm ở đây chứ không ở serializeCourse: màn soạn `/admin/:id` phải nhận đúng dữ liệu trong CSDL.
    const serializedCourse = themMoTaEn(await serializeCourse(
      course.id,
      req.userId ? { userId: req.userId, includeDraftLessons: isAdminViewer } : undefined,
    ), String(req.query.en || '') === '1');

    // Khoá "Sắp ra mắt": người thường chỉ thấy KHUNG — tên chương/bài, không nội dung, mọi cờ truy cập tắt.
    // Admin / giảng viên của khoá vẫn thấy bản đầy đủ để soạn.
    if (laSapRaMat(course) && !isAdminViewer && course.instructorId !== req.userId) {
      const chuong = await prisma.courseSection.findMany({
        where: { courseId: course.id },
        orderBy: { sortOrder: 'asc' },
        select: {
          id: true, title: true, description: true, sortOrder: true,
          lessons: { orderBy: { sortOrder: 'asc' }, select: { id: true, title: true, sortOrder: true, lessonType: true } },
        },
      });
      res.json({ success: true, data: khungSapRaMat(serializedCourse, course.id, chuong) });
      return;
    }

    /*
     * ?gon=1 — TRANG GIỚI THIỆU khoá học, không phải trang học.
     *
     * Trang landing (`CoursePageClient.tsx`) vẽ mục lục: tên chương, tên bài,
     * thời lượng, bài nào học thử được. Nó KHÔNG đọc `lesson.content` một lần
     * nào — grep `.content` trong file đó chỉ ra `review.content`.
     *
     * Đo thật 19/09/2026 trên `GET /api/v1/courses/linux-bash`:
     *
     *     474 KB tổng · 69 bài trong 13 chương
     *     `content` của các bài chiếm 421 KB = 89% payload — tải về rồi vứt
     *
     * ⛔ KHÔNG bỏ `content` ở đường mặc định: TRANG HỌC
     * (`LearnPageClient.tsx`) vẽ ngay `currentLesson.content` lấy từ gói này
     * để có chữ hiện liền, rồi mới gọi `getLesson` bổ sung sau (fire-and-
     * forget). Cắt đi là bài học chớp một nhịp trống trước khi chữ hiện.
     * Nên đây là đường MỚI chọn bằng tham số.
     */
    if (String(req.query.gon || '') === '1') {
      // "Khoá học này gồm" (chương/bài/quiz/video/slide/Code Lab/đề thi) + cờ đang soạn — chỉ trang giới thiệu đọc,
      // nên chỉ tính ở đường gọn (trang học không trả thêm hai truy vấn này).
      const baoGom = await tinhBaoGom(course, course.sections).catch((e) => {
        logger.warn('[courses/:slug] tinhBaoGom lỗi — bỏ qua', e);
        return null;
      });
      const goiGon = {
        ...serializedCourse,
        baoGom,
        sections: serializedCourse.sections.map((sec) => ({
          ...sec,
          lessons: sec.lessons.map((bai) => {
            // Bỏ đúng hai thứ nặng; giữ nguyên mọi trường mục lục cần
            // (title, duration, type, isFreePreview, sortOrder...).
            const { content: _content, details: _details, ...mucLuc } = bai as Record<string, unknown>;
            return mucLuc;
          }),
        })),
      };
      res.json({ success: true, data: goiGon });
      return;
    }

    res.json({ success: true, data: serializedCourse });
  } catch (error) { next(error); }
});

router.get('/:id/curriculum', optionalAuthConHan, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.id, 10);
    if (isNaN(courseId)) {
      throw new AppError('Invalid course id', 400);
    }

    // Paywall check: anyone reading the curriculum gets the same
    // access check as the /:slug endpoint. We don't want a
    // unauthenticated user to enumerate every lesson's videoUrl
    // by hitting this endpoint.
    //
    // For 'preview' mode, only isFreePreview lessons are exposed
    // for non-enrolled callers — so the marketing site can show
    // a sample but never the full curriculum. The caller below
    // applies that filter to the response.
    const access = await assertCanAccessCourseContent(req.userId, courseId, 'preview');

    // Match the serializeCourse logic: an enrollment row alone is
    // not enough to see paid content. We also need a real paid
    // order for any non-free course. isAdmin/isOwner take
    // precedence (assertCanAccessCourseContent returns isAdmin
    // for those).
    let hasPaidOrder = false;
    if (req.userId && access.isEnrolled && !access.isFree && !access.isAdmin) {
      const order = await prisma.courseOrder.findFirst({
        where: {
          userId: req.userId,
          courseId,
          status: { in: ['PAID', 'COMPLETED'] },
        },
        select: { id: true },
      });
      hasPaidOrder = Boolean(order);
    }
    // "real" enrollment = paid access or CODE enrollment (not just an old free row)
    const hasFullAccess = access.isFree
      || access.isAdmin
      || (access.isEnrolled && (hasPaidOrder || access.hasCodeEnrollment));

    const hocThu = await baiHocThuCuaKhoa(courseId);
    const course = await prisma.course.findUnique({
      where: { id: courseId },
      include: {
        sections: {
          include: {
            lessons: {
              // Admin thấy cả bài nháp; người học chỉ thấy bài đã xuất bản (như serializeCourse).
              // Trước 22/10/2026 điều kiện này thiếu ⇒ app iOS (đọc /curriculum) hiện cả bài nháp.
              where: access.isAdmin ? undefined : { isPublished: true },
              orderBy: { sortOrder: 'asc' },
              include: { details: true },
            },
          },
          orderBy: { sortOrder: 'asc' },
        },
      },
    });
    if (!course) throw new AppError('Course not found', 404);

    // Apply the same redaction as serializeCourse: paid courses
    // expose only lesson metadata, plus the video of trial lessons
    // (hocThu.ts). Mục lục luôn đủ bài (22/12/2026: trước đó bài khoá bị bỏ
    // khỏi danh sách, app lùi về đường này thấy khoá chỉ có vài bài).
    const sections = course.sections.map(section => ({
      id: section.id,
      courseId: section.courseId,
      title: section.title,
      description: section.description,
      sortOrder: section.sortOrder,
      isLocked: section.isLocked,
      lessons: section.lessons
        .map(lesson => {
          if (hasFullAccess) {
            return {
              id: lesson.id,
              title: lesson.title,
              slug: lesson.slug,
              description: lesson.description,
              lessonType: lesson.lessonType,
              ...truongThoiLuong(lesson),
              thumbnailUrl: lesson.thumbnailUrl,
              isFreePreview: access.isAdmin ? lesson.isFreePreview : hocThu.has(lesson.id),
              sortOrder: lesson.sortOrder,
              videoUrl: redactDirectVideoUrl(lesson.details?.videoPlatform, lesson.videoUrl),
              videoPlatform: lesson.details?.videoPlatform ?? 'EMBED',
              videoTracks: serializeVideoTracks(lesson.details, lesson.videoUrl),
              defaultVideoTrack: resolveDefaultVideoTrack(resolveVideoTracks(lesson.details, lesson.videoUrl), lesson.details),
              sourceCodeUrl: lesson.details?.sourceCodeUrl,
              teachingNotes: lesson.details?.teachingNotes,
            };
          }
          const mucLuc = {
            id: lesson.id,
            title: lesson.title,
            slug: lesson.slug,
            description: lesson.description,
            lessonType: lesson.lessonType,
            ...truongThoiLuong(lesson),
            thumbnailUrl: lesson.thumbnailUrl,
            isFreePreview: hocThu.has(lesson.id),
            sortOrder: lesson.sortOrder,
          };
          if (!hocThu.has(lesson.id)) return mucLuc;
          return {
            ...mucLuc,
            videoUrl: redactDirectVideoUrl(lesson.details?.videoPlatform, lesson.videoUrl),
            videoPlatform: lesson.details?.videoPlatform ?? 'EMBED',
            videoTracks: serializeVideoTracks(lesson.details, lesson.videoUrl),
            defaultVideoTrack: resolveDefaultVideoTrack(resolveVideoTracks(lesson.details, lesson.videoUrl), lesson.details),
            // We deliberately omit teachingNotes + sourceCodeUrl
            // for preview lessons — those are bonus materials
            // only for paying students.
          };
        }),
    }));

    res.json({ success: true, data: sections });
  } catch (error) { next(error); }
});

router.get('/:id/progress', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.userId!, courseId: parseInt(req.params.id) } },
      include: { lessonProgress: true },
    });
    res.json({ success: true, data: enrollment?.lessonProgress || [] });
  } catch (error) { next(error); }
});

// App và bản web cũ vẫn gửi thời lượng đo ở máy người xem về đây. Từ 22/12/2026 KHÔNG ghi gì nữa: số do ffprobe đo lúc gắn
// video (scripts/do-thoi-luong-video.mjs → thoi-luong-seed.mjs) hoặc lúc admin tải lên. Trước đó người xem đầu tiên quyết định
// con số, nên bài postgresql 0.2 mang 15574 giây (4h20 — video YouTube cả khoá). Giữ đường này để máy khách cũ không nhận 404.
router.post('/lessons/:lessonId/duration', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const lessonId = parseInt(req.params.lessonId, 10);
    if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400);
    const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { videoUrl: true, details: true } });
    if (!lesson) throw new AppError('Lesson not found', 404);
    res.json({ success: true, data: { lessonId, videoDurationSeconds: giayTin(lesson) } });
  } catch (error) { next(error); }
});

router.post('/:id/enroll', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const course = await prisma.course.findUnique({ where: { id: courseId } });
    if (!course) throw new AppError('Course not found', 404);
    chanSapRaMat(course); // khoá "Sắp ra mắt" chưa mở ghi danh
    await chanKhoaNhap(req.userId, course);

    // Only courses with accessType='FREE' (or legacy isFree=true with price=0)
    // can be enrolled via this endpoint. Paid/code courses must go through
    // their respective payment or code-activation flows.
    const { kieu } = await hieuLucKhoa(course);
    if (kieu !== 'FREE') {
      // Pro / đã mua… vốn vào học được ngay, không cần dòng ghi danh; tích bài đầu tiên là máy chủ tự ghi (source AUTO).
      throw new AppError(
        kieu === 'PRO' ? 'Khoá này dành cho tài khoản Pro.' : 'Khoá này hiện không miễn phí. Mua khoá hoặc nhập mã kích hoạt để học.',
        402,
        kieu === 'PRO' ? 'COURSE_PRO_ONLY' : 'COURSE_NOT_FREE',
      );
    }

    const existing = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.userId!, courseId } },
    });
    if (existing) throw new AppError('Already enrolled', 409);

    const enrollment = await prisma.enrollment.create({
      data: { userId: req.userId!, courseId },
    });

    await prisma.course.update({
      where: { id: courseId },
      data: { totalStudents: { increment: 1 } },
    });

    res.status(201).json({ success: true, data: enrollment });
  } catch (error) { next(error); }
});

/** Cấp chứng nhận nếu đã đủ; hỏng thì chỉ ghi log. */
async function capTo(req: Request, courseId: number): Promise<string | null> {
  try { return await capNeuDu(req.userId!, courseId, req.cookies?.locale === 'en' ? 'en' : 'vi'); } catch (e) { logger.warn('chứng nhận: cấp tờ hỏng', { courseId, userId: req.userId, error: (e as Error).message }); return null; }
}

router.post('/:id/progress', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const courseId = parseInt(req.params.id);
    const { lessonId, isCompleted, watchTimeSeconds, lastPositionSeconds } = req.body;
    if (!Number.isInteger(courseId) || !Number.isInteger(lessonId)) throw new AppError('courseId và lessonId phải là số nguyên', 400);
    // Bài phải thuộc đúng khoá này. Kiểm TRƯỚC khi tạo dòng ghi danh hay dòng tiến độ.
    if (!await prisma.lesson.findFirst({ where: { id: lessonId, section: { courseId } }, select: { id: true } })) throw new AppError('Bài này không thuộc khoá học', 404);

    /*
     * ============================================================
     * ĐỌC ĐƯỢC THÌ PHẢI LƯU ĐƯỢC TIẾN ĐỘ
     * ============================================================
     *
     * Người dùng 15/09/2026: *"nút tích xong tiến độ học trên web đang bị lỗi,
     * tôi tích mỗi bài khi học xong để đánh dấu tiến độ không được"*.
     *
     * Đo thật trên production: tài khoản đó có 7 dòng ghi danh trên tổng 592
     * khoá, và khoá đang học (SWT301, `accessType: FREE`) KHÔNG có dòng nào.
     * Bài vẫn đọc bình thường vì `assertCanAccessCourseContent` — chốt DUY
     * NHẤT quyết định "được đọc hay không" — trả `isEnrolled: true` cho khoá
     * FREE, cho admin/giảng viên, và cho thành viên Pro, KỂ CẢ khi không có
     * dòng ghi danh nào. Nhưng chỗ này lại đòi đúng dòng ghi danh ấy.
     *
     * Tức là hai chốt nói hai chuyện khác nhau: một bên cho đọc, một bên
     * không cho lưu. Người học bấm tích, nhận 400, và màn hình chỉ nói
     * "Unable to save progress" — không nói vì sao, và họ thì đang đọc bài
     * ngon lành nên không có lý do gì để nghĩ tới chữ "ghi danh".
     *
     * Vá: hỏi chính cái chốt đọc. Nó cho qua ⇒ tạo dòng ghi danh rồi lưu.
     * Nó từ chối ⇒ ném nguyên lỗi 402/403 của nó, không nuốt.
     *
     * ⚠️ ĐÁNH DẤU `source: 'AUTO'`, VÀ CHỖ ĐẾM PHẢI LỌC NÓ RA. Con số "học
     * viên" hiện công khai trên trang khoá học lấy từ `_count.enrollments`,
     * nên nếu không tách thì mỗi cú tích của một người đọc ngang sẽ thổi nó
     * lên. Xem `GHI_DANH_TU_DONG` / `CHI_GHI_DANH_THAT` ở đầu file.
     */
    let enrollment = await prisma.enrollment.findUnique({
      where: { userId_courseId: { userId: req.userId!, courseId } },
    });
    // Không có ghi danh, hoặc có mà bị ngưng / hết hạn ⇒ hỏi chốt đọc. Khoá miễn phí, Pro, admin thì vẫn qua và lưu được.
    if (!enrollment || !ghiDanhConHieuLuc(enrollment)) await assertCanAccessCourseContent(req.userId, courseId);   // ném 402/403 nếu thật sự không được vào
    if (!enrollment) {
      enrollment = await prisma.enrollment.upsert({
        /* `upsert` chứ không `create`: hai bài học xong gần như cùng lúc (bấm
           tích rồi bấm ngay bài sau) là hai lời gọi song song, và `create` thứ
           hai sẽ vỡ vì ràng buộc duy nhất — đúng lúc người dùng vừa thấy nó
           chạy được lần đầu. */
        where: { userId_courseId: { userId: req.userId!, courseId } },
        create: { userId: req.userId!, courseId, source: GHI_DANH_TU_DONG },
        update: {},
      });
    }

    const progress = await prisma.lessonProgress.upsert({
      where: { enrollmentId_lessonId: { enrollmentId: enrollment.id, lessonId } },
      create: {
        enrollmentId: enrollment.id,
        lessonId,
        isCompleted: isCompleted || false,
        completedAt: isCompleted ? new Date() : null,
        watchTimeSeconds: watchTimeSeconds || 0,
        lastPositionSeconds: lastPositionSeconds || 0,
      },
      update: {
        ...(isCompleted !== undefined && { isCompleted, completedAt: isCompleted ? new Date() : null }),
        ...(watchTimeSeconds !== undefined && { watchTimeSeconds }),
        ...(lastPositionSeconds !== undefined && { lastPositionSeconds }),
      },
    });

    const courseLessons = await prisma.lesson.count({
      where: baiTinhCuaKhoa(courseId),
    });
    // Cùng một tập bài ở tử số và mẫu số: bài nháp không chặn ai ở 99 %, tích bài của khoá khác không cộng vào khoá này.
    const completedCount = await prisma.lessonProgress.count({
      where: {
        enrollmentId: enrollment.id,
        isCompleted: true,
        lesson: baiTinhCuaKhoa(courseId),
      },
    });

    const isCourseComplete = courseLessons > 0 && completedCount >= courseLessons;

    await prisma.enrollment.update({
      where: { id: enrollment.id },
      data: {
        progressPercent: courseLessons > 0 ? (completedCount / courseLessons) * 100 : 0,
        lastLessonId: lessonId,
        lastAccessedAt: new Date(),
      },
    });
    // Trạng thái chỉ đổi qua lại ACTIVE ⇄ COMPLETED. Điều kiện nằm trong câu UPDATE nên admin ngưng đúng lúc này cũng không bị ghi đè.
    await prisma.enrollment.updateMany({
      where: { id: enrollment.id, status: { in: GHI_DANH_CON_HIEU_LUC }, OR: [{ expiresAt: null }, { expiresAt: { gte: new Date() } }] },
      data: { status: isCourseComplete ? 'COMPLETED' : 'ACTIVE' },
    });

    // Chứng nhận: máy chủ tự tính lại đủ điều kiện (đủ bài VÀ quiz từng chương từ 80%), không tin "đã xong" ở lời gọi này.
    // Lỗi khi cấp không được làm hỏng việc lưu tiến độ; lần đánh dấu hoặc lần nộp quiz sau sẽ cấp lại.
    const certificateNumber = isCompleted ? (await capTo(req, courseId)) ?? undefined : undefined;

    res.json({ success: true, data: { ...progress, isCourseComplete, certificateNumber } });
  } catch (error) { next(error); }
});

// ════════════════════════════════════════════════════════════════
// LESSON DOCUMENTS — admin uploads, students download
// ════════════════════════════════════════════════════════════════
//
// Files the instructor attaches to a lesson: zip, doc, pdf, etc.
// Capped at 20 MB per file. We don't stream-chunk — local disk
// write is fast enough at this size and we want the upload to
// commit atomically (the file is visible to students only
// after the DB row is created, so a partial write leaves no
// dangling rows).
//
// Storage layout:
//   uploads/lesson-documents/<lessonId>/<timestamp>-<random>.<ext>
// Served by the existing Nginx /uploads/ proxy.
//
// Why a separate table (CourseDocument) instead of reusing
// the generic FileAttachment? Because:
//   1. Each document tracks its own downloadCount per lesson
//   2. Cascade-delete with the lesson (already in the schema)
//   3. Students query documents via the lesson payload — no
//      join through a generic file table needed
// ────────────────────────────────────────────────────────────────

/**
 * POST /api/v1/courses/lessons/:lessonId/documents
 *
 * Admin-only. Multipart form-data with a single `file` field and
 * a `title` field (used as the display name in the download list).
 * Returns the persisted CourseDocument.
 */
router.post(
  '/lessons/:lessonId/documents',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  documentUpload.single('file'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) {
        throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      }
      if (!req.file) {
        throw new AppError('No file provided', 400, 'NO_FILE');
      }
      // The title field is optional — fall back to the
      // original filename so the download list still reads
      // sensibly when the admin uploads in bulk.
      const title = (req.body?.title || req.file.originalname || '').toString().trim().slice(0, 255) || 'Document';

      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: { id: true },
      });
      if (!lesson) {
        throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');
      }

      // Upload through the unified pipeline. We pass the
      // bucket key straight through to the CourseDocument row
      // (we'll sign the URL on download).
      const input = {
        buffer: req.file.buffer,
        originalName: req.file.originalname || 'document',
        mimetype: req.file.mimetype,
        size: req.file.size,
      };
      const stored = await uploadDocument(input, { userId: req.userId, scope: 'lesson' });

      // Best-effort type detection from the extension when
      // multer can't determine a content-type (it sometimes
      // returns application/octet-stream for .docx etc.).
      const ext = path.extname(input.originalName).toLowerCase().slice(0, 16) || '';
      const fileType = input.mimetype && input.mimetype !== 'application/octet-stream'
        ? input.mimetype
        : ext.replace('.', '').toLowerCase() || null;

      // We store the bucket KEY, not the public URL. The
      // download endpoint signs a short-lived URL on demand so
      // the file stays private (course documents are gated on
      // enrollment).
      const document = await prisma.courseDocument.create({
        data: {
          lessonId,
          title,
          fileUrl: stored.url, // legacy field — full R2 URL, retained for backwards-compat reads
          fileSizeBytes: BigInt(stored.size),
          fileType,
        },
      });

      // Also persist the bucket key in the row's metadata-ish
      // fields so the download handler can sign a fresh URL.
      // We piggy-back on `fileType` only as a side-channel; a
      // proper migration would add a `fileKey` column, but
      // extracting the key from the URL is cheaper than a
      // schema change right now.
      // (see getStorageProvider().keyFromUrl(fileUrl))

      res.status(201).json({
        success: true,
        data: {
          id: document.id,
          lessonId: document.lessonId,
          title: document.title,
          fileUrl: document.fileUrl,
          fileSizeBytes: Number(document.fileSizeBytes),
          fileType: document.fileType,
          downloadCount: document.downloadCount,
          createdAt: document.createdAt,
        },
        message: 'Document uploaded successfully',
      });
    } catch (error) {
      if (error instanceof UploadError) {
        return next(new AppError(error.message, error.status, error.code));
      }
      next(error);
    }
  }
);

// ─── Lesson documents — Google Drive / external LINK ──────────────────────
// A "link" document has no R2 object: fileUrl is the external URL (e.g. a
// Google Drive folder). The download endpoint's keyFromUrl() returns null
// for a non-R2 URL, so it already 302-redirects straight to it (still
// enrollment-gated). fileType 'link' lets the UI render it distinctly.
router.post(
  '/lessons/:lessonId/documents/link',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const url = (req.body?.url || '').toString().trim();
      const title = (req.body?.title || '').toString().trim().slice(0, 255) || 'Tài liệu';
      if (!/^https?:\/\/.+/i.test(url) || url.length > 500) {
        throw new AppError('A valid http(s) URL is required', 400, 'INVALID_URL');
      }
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      const document = await prisma.courseDocument.create({
        data: { lessonId, title, fileUrl: url, fileSizeBytes: BigInt(0), fileType: 'link' },
      });
      res.status(201).json({
        success: true,
        data: {
          id: document.id,
          lessonId: document.lessonId,
          title: document.title,
          fileUrl: document.fileUrl,
          fileSizeBytes: 0,
          fileType: document.fileType,
          downloadCount: document.downloadCount,
          createdAt: document.createdAt,
        },
        message: 'Link added',
      });
    } catch (error) { next(error); }
  },
);

// ─── Lesson documents — DIRECT-to-R2 upload (files up to 150MB, any type) ──
// Two-step: (1) /presign returns a presigned PUT URL + object key, the
// browser PUTs the file straight to R2 (needs an R2 CORS rule allowing PUT
// from the site origin); (2) /register verifies the object landed and
// creates the CourseDocument row. This keeps big files off the API server's
// memory/bandwidth. Course documents are ADMIN-authored and served as
// attachments through the enrollment-gated download endpoint, so any file
// type is allowed here (unlike the public media upload guard).
const DOC_MAX_BYTES = 150 * 1024 * 1024; // 150 MB
const DOC_KEY_RE = /^documents\/lesson\/[\w./-]+$/;

router.post(
  '/lessons/:lessonId/documents/presign',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const { filename, contentType, size } = req.body ?? {};
      if (!filename || typeof filename !== 'string') {
        throw new AppError('filename is required', 400, 'MISSING_FILENAME');
      }
      const numSize = Number(size);
      if (!Number.isFinite(numSize) || numSize <= 0 || numSize > DOC_MAX_BYTES) {
        throw new AppError(`File exceeds the ${Math.round(DOC_MAX_BYTES / (1024 * 1024))}MB limit`, 400, 'FILE_TOO_LARGE');
      }
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      const ct = typeof contentType === 'string' && contentType ? contentType : 'application/octet-stream';
      const key = buildKey('documents/lesson', filename, { userId: req.userId });
      const uploadUrl = await r2SignedUploadUrl(key, ct, 3600);
      res.json({
        success: true,
        data: { uploadUrl, key, method: 'PUT', headers: { 'Content-Type': ct }, expiresIn: 3600 },
      });
    } catch (error) { next(error); }
  },
);

router.post(
  '/lessons/:lessonId/documents/register',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const { key, title: rawTitle, originalName } = req.body ?? {};
      if (!key || typeof key !== 'string' || !DOC_KEY_RE.test(key) || key.includes('..')) {
        throw new AppError('Invalid object key', 400, 'INVALID_KEY');
      }
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      const head = await r2HeadObject(key);
      if (!head) throw new AppError('Uploaded object not found — did the PUT succeed?', 404, 'OBJECT_NOT_FOUND');
      if (head.size > DOC_MAX_BYTES) throw new AppError('Uploaded object exceeds the size limit', 400, 'FILE_TOO_LARGE');

      const name = (typeof originalName === 'string' && originalName) ? originalName : key.split('/').pop() || 'document';
      const title = (rawTitle || name || 'Document').toString().trim().slice(0, 255) || 'Document';
      const ext = path.extname(name).toLowerCase().replace('.', '').slice(0, 50) || null;
      const fileType = (head.contentType && head.contentType !== 'application/octet-stream') ? head.contentType.slice(0, 50) : ext;

      const document = await prisma.courseDocument.create({
        data: {
          lessonId,
          title,
          fileUrl: r2BuildPublicUrl(key),
          fileSizeBytes: BigInt(head.size),
          fileType,
        },
      });
      res.status(201).json({
        success: true,
        data: {
          id: document.id,
          lessonId: document.lessonId,
          title: document.title,
          fileUrl: document.fileUrl,
          fileSizeBytes: Number(document.fileSizeBytes),
          fileType: document.fileType,
          downloadCount: document.downloadCount,
          createdAt: document.createdAt,
        },
        message: 'Document uploaded successfully',
      });
    } catch (error) { next(error); }
  },
);

// ─── Lesson video — DIRECT-to-R2 upload (private, signed playback) ──────────
// Same two-step presign → PUT → register as documents, but the object lives in
// a PRIVATE space (videos/lesson/...) and is NEVER served via its public URL.
// On register we set the lesson's videoUrl (both Lesson.videoUrl and
// LessonDetail.videoUrl, so every serving path is consistent) and mark
// LessonDetail.videoPlatform='DIRECT'. Enrolled students receive a 6-hour
// signed GET URL from the single-lesson endpoint at play time.
router.post(
  '/lessons/:lessonId/video/presign',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const { filename, contentType, size } = req.body ?? {};
      if (!filename || typeof filename !== 'string') {
        throw new AppError('filename is required', 400, 'MISSING_FILENAME');
      }
      const numSize = Number(size);
      if (!Number.isFinite(numSize) || numSize <= 0 || numSize > VIDEO_MAX_BYTES) {
        throw new AppError(`Video exceeds the ${Math.round(VIDEO_MAX_BYTES / (1024 * 1024 * 1024))}GB limit`, 400, 'FILE_TOO_LARGE');
      }
      const lesson = await prisma.lesson.findUnique({ where: { id: lessonId }, select: { id: true } });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      const ct = typeof contentType === 'string' && contentType.startsWith('video/') ? contentType : 'video/mp4';
      const key = buildKey('videos/lesson', filename, { userId: req.userId });
      const uploadUrl = await r2SignedUploadUrl(key, ct, 3600);
      res.json({
        success: true,
        data: { uploadUrl, key, method: 'PUT', headers: { 'Content-Type': ct }, expiresIn: 3600 },
      });
    } catch (error) { next(error); }
  },
);

router.post(
  '/lessons/:lessonId/video/register',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const { key, durationSeconds, track: rawTrack } = req.body ?? {};
      if (!key || typeof key !== 'string' || !VIDEO_KEY_RE.test(key) || key.includes('..')) {
        throw new AppError('Invalid object key', 400, 'INVALID_KEY');
      }
      // Which track this upload fills. Absent → legacy single-video
      // behaviour. YT is a curated third-party link, never an R2 upload.
      const track: 'VI' | 'EN' | null = rawTrack === undefined ? null : (normalizeVideoTrack(rawTrack) as VideoTrackKey) === 'EN' ? 'EN' : 'VI';
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: {
          id: true,
          videoUrl: true,
          details: { select: { videoPlatform: true, videoUrlVi: true, videoPlatformVi: true, videoUrlEn: true, videoPlatformEn: true } },
        },
      });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      const head = await r2HeadObject(key);
      if (!head) throw new AppError('Uploaded object not found — did the PUT succeed?', 404, 'OBJECT_NOT_FOUND');
      if (head.size > VIDEO_MAX_BYTES) throw new AppError('Uploaded object exceeds the size limit', 400, 'FILE_TOO_LARGE');

      const publicUrl = r2BuildPublicUrl(key);
      const dur = Number(durationSeconds);
      const hasDur = Number.isFinite(dur) && dur > 0;
      const giayMoi = hasDur ? Math.round(dur) : null; // trình duyệt của admin đo từ tệp gốc; thiếu ⇒ để trống, không giữ số cũ

      // Remember the OLD DIRECT video so we can delete it from R2 after we
      // swap in the new one — no orphaned/duplicated objects on replace.
      const oldUrl = track === 'EN'
        ? lesson.details?.videoUrlEn ?? null
        : track === 'VI'
          ? lesson.details?.videoUrlVi ?? null
          : lesson.videoUrl;
      const oldPlatform = track === 'EN'
        ? lesson.details?.videoPlatformEn
        : track === 'VI'
          ? lesson.details?.videoPlatformVi
          : lesson.details?.videoPlatform;
      const oldWasPrivateDirect = isPrivateDirectVideo(oldPlatform ?? undefined, oldUrl) && oldUrl !== publicUrl;

      const trackData = track === 'EN'
        ? { videoUrlEn: publicUrl, videoPlatformEn: 'DIRECT', videoEnSeconds: giayMoi }
        : track === 'VI'
          ? { videoUrlVi: publicUrl, videoPlatformVi: 'DIRECT', videoViSeconds: giayMoi }
          : { videoPlatform: 'DIRECT', videoUrl: publicUrl, ...(lesson.details?.videoUrlVi ? {} : { videoViSeconds: giayMoi }) };

      await prisma.lesson.update({
        where: { id: lessonId },
        data: {
          // A track upload leaves the lesson-level URL to syncLegacyVideoColumns,
          // which points it at whichever track is the default.
          ...(track ? {} : { videoUrl: publicUrl }),
          details: {
            upsert: {
              create: { videoPlatform: 'DIRECT', ...(track ? {} : { videoUrl: publicUrl }), ...trackData },
              update: trackData,
            },
          },
        },
      });
      if (track) await syncLegacyVideoColumns(lessonId);
      await chotThoiLuong(lessonId);

      // Fire-and-forget delete of the previous R2 object (never block the
      // response; a failed delete just leaves one object the sweep can catch).
      if (oldWasPrivateDirect && oldUrl) {
        deleteByUrl(oldUrl).catch((err) => logger.warn(`[video] old object delete failed: ${err?.message || err}`));
      }

      // Keep course aggregates (totalDuration) in sync.
      {
        const sectionCourse = await prisma.lesson.findUnique({
          where: { id: lessonId },
          select: { section: { select: { courseId: true } } },
        });
        const courseId = sectionCourse?.section?.courseId;
        if (courseId) await syncCourseStats(courseId);
      }

      res.status(201).json({
        success: true,
        data: {
          lessonId,
          ...(track ? { track } : {}),
          videoPlatform: 'DIRECT',
          videoUrl: publicUrl,
          ...(hasDur ? { videoDurationSeconds: Math.round(dur) } : {}),
        },
        message: 'Video uploaded successfully',
      });
    } catch (error) { next(error); }
  },
);

// Admin preview: a short signed URL to play a lesson's saved DIRECT video
// inside the builder (the stored URL is a private object). Non-DIRECT
// (YouTube/embed/external) URLs are returned as-is.
router.get(
  '/lessons/:lessonId/video-preview',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: { videoUrl: true, details: true },
      });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');
      // `?track=VI|EN|YT` previews one track; without it, the legacy single video.
      if (req.query.track !== undefined) {
        const want = normalizeVideoTrack(req.query.track);
        const found = resolveVideoTracks(lesson.details, lesson.videoUrl).find((t) => t.track === want);
        const signed = found ? await signDirectVideoUrl(found.platform, found.url) : null;
        res.json({ success: true, data: { track: want, videoPlatform: found?.platform ?? 'EMBED', videoUrl: signed } });
        return;
      }
      const platform = lesson.details?.videoPlatform ?? 'EMBED';
      const url = await signDirectVideoUrl(platform, lesson.videoUrl);
      res.json({ success: true, data: { videoPlatform: platform, videoUrl: url } });
    } catch (error) { next(error); }
  },
);

// Admin: remove a lesson's video — clears the lesson fields AND deletes the
// R2 object (only when it's our own private DIRECT object) to free storage.
router.delete(
  '/lessons/:lessonId/video',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const lessonId = parseInt(req.params.lessonId, 10);
      if (isNaN(lessonId)) throw new AppError('Invalid lesson ID', 400, 'INVALID_ID');
      const lesson = await prisma.lesson.findUnique({
        where: { id: lessonId },
        select: { id: true, videoUrl: true, details: true },
      });
      if (!lesson) throw new AppError('Lesson not found', 404, 'LESSON_NOT_FOUND');

      // `?track=VI|EN|YT` clears just that track and re-points the legacy
      // columns; without it, the legacy single-video clear (unchanged).
      if (req.query.track !== undefined) {
        const want = normalizeVideoTrack(req.query.track);
        const found = resolveVideoTracks(lesson.details, lesson.videoUrl).find((t) => t.track === want);
        const clear = want === 'EN'
          ? { videoUrlEn: null, videoPlatformEn: null }
          : want === 'VI'
            ? { videoUrlVi: null, videoPlatformVi: null }
            : { videoUrlYt: null, videoYtCredit: null };
        await prisma.lessonDetail.upsert({
          where: { lessonId },
          create: { lessonId, videoPlatform: 'EMBED', ...clear },
          update: clear,
        });
        // The legacy pair may still be pointing at the track we just cleared.
        if (found && (lesson.details?.videoUrl === found.url || lesson.videoUrl === found.url)) {
          await prisma.lessonDetail.update({ where: { lessonId }, data: { videoUrl: null } });
          await prisma.lesson.update({ where: { id: lessonId }, data: { videoUrl: null } });
        }
        await syncLegacyVideoColumns(lessonId);
        await chotThoiLuong(lessonId, lesson);
        if (found && isPrivateDirectVideo(found.platform, found.url)) {
          deleteByUrl(found.url).catch((err) => logger.warn(`[video] delete failed: ${err?.message || err}`));
        }
        res.json({ success: true, data: { lessonId, track: want }, message: 'Video removed' });
        return;
      }

      const wasPrivateDirect = isPrivateDirectVideo(lesson.details?.videoPlatform, lesson.videoUrl);
      const oldUrl = lesson.videoUrl;

      await prisma.lesson.update({
        where: { id: lessonId },
        data: {
          videoUrl: null,
          details: { upsert: { create: { videoPlatform: 'EMBED', videoUrl: null }, update: { videoPlatform: 'EMBED', videoUrl: null } } },
        },
      });

      await chotThoiLuong(lessonId, lesson);

      if (wasPrivateDirect && oldUrl) {
        deleteByUrl(oldUrl).catch((err) => logger.warn(`[video] delete failed: ${err?.message || err}`));
      }
      res.json({ success: true, data: { lessonId }, message: 'Video removed' });
    } catch (error) { next(error); }
  },
);

// ─── COURSE-LEVEL documents (the fixed "Tài liệu" area, alongside chapters) ─
// Same three flows as lesson documents but scoped to a whole course
// (CourseDocument.courseId set, lessonId null). Reuses the documents/lesson
// R2 key prefix + DOC_KEY_RE; only the DB row differs.

// List a course's course-level documents (admin builder + enrolled learners).
router.get(
  '/:courseId/documents',
  authenticate,
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const courseId = parseInt(req.params.courseId, 10);
      if (isNaN(courseId)) throw new AppError('Invalid course ID', 400, 'INVALID_ID');
      await chanTaiLieu(req.userId, courseId);
      const docs = await prisma.courseDocument.findMany({
        where: { courseId, isActive: true },
        orderBy: { createdAt: 'asc' },
      });
      res.json({
        success: true,
        data: docs.map((d) => ({
          id: d.id,
          courseId: d.courseId,
          title: d.title,
          fileUrl: d.fileUrl,
          fileSizeBytes: Number(d.fileSizeBytes),
          fileType: d.fileType,
          downloadCount: d.downloadCount,
          createdAt: d.createdAt,
        })),
      });
    } catch (error) { next(error); }
  },
);

router.post(
  '/:courseId/documents/link',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      const courseId = parseInt(req.params.courseId, 10);
      if (isNaN(courseId)) throw new AppError('Invalid course ID', 400, 'INVALID_ID');
      const url = (req.body?.url || '').toString().trim();
      const title = (req.body?.title || '').toString().trim().slice(0, 255) || 'Tài liệu';
      if (!/^https?:\/\/.+/i.test(url) || url.length > 500) {
        throw new AppError('A valid http(s) URL is required', 400, 'INVALID_URL');
      }
      const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
      if (!course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');
      const document = await prisma.courseDocument.create({
        data: { courseId, title, fileUrl: url, fileSizeBytes: BigInt(0), fileType: 'link' },
      });
      res.status(201).json({
        success: true,
        data: {
          id: document.id,
          courseId: document.courseId,
          title: document.title,
          fileUrl: document.fileUrl,
          fileSizeBytes: 0,
          fileType: document.fileType,
          downloadCount: document.downloadCount,
          createdAt: document.createdAt,
        },
        message: 'Link added',
      });
    } catch (error) { next(error); }
  },
);

router.post(
  '/:courseId/documents/presign',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const courseId = parseInt(req.params.courseId, 10);
      if (isNaN(courseId)) throw new AppError('Invalid course ID', 400, 'INVALID_ID');
      const { filename, contentType, size } = req.body ?? {};
      if (!filename || typeof filename !== 'string') throw new AppError('filename is required', 400, 'MISSING_FILENAME');
      const numSize = Number(size);
      if (!Number.isFinite(numSize) || numSize <= 0 || numSize > DOC_MAX_BYTES) {
        throw new AppError(`File exceeds the ${Math.round(DOC_MAX_BYTES / (1024 * 1024))}MB limit`, 400, 'FILE_TOO_LARGE');
      }
      const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
      if (!course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');
      const ct = typeof contentType === 'string' && contentType ? contentType : 'application/octet-stream';
      const key = buildKey('documents/lesson', filename, { userId: req.userId });
      const uploadUrl = await r2SignedUploadUrl(key, ct, 3600);
      res.json({ success: true, data: { uploadUrl, key, method: 'PUT', headers: { 'Content-Type': ct }, expiresIn: 3600 } });
    } catch (error) { next(error); }
  },
);

router.post(
  '/:courseId/documents/register',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req: any, res: Response<ApiResponse>, next) => {
    try {
      if (getStorageProvider().kind !== 'r2') {
        throw new AppError('Direct upload unavailable on this storage backend', 400, 'PRESIGN_UNAVAILABLE');
      }
      const courseId = parseInt(req.params.courseId, 10);
      if (isNaN(courseId)) throw new AppError('Invalid course ID', 400, 'INVALID_ID');
      const { key, title: rawTitle, originalName } = req.body ?? {};
      if (!key || typeof key !== 'string' || !DOC_KEY_RE.test(key) || key.includes('..')) {
        throw new AppError('Invalid object key', 400, 'INVALID_KEY');
      }
      const course = await prisma.course.findUnique({ where: { id: courseId }, select: { id: true } });
      if (!course) throw new AppError('Course not found', 404, 'COURSE_NOT_FOUND');
      const head = await r2HeadObject(key);
      if (!head) throw new AppError('Uploaded object not found — did the PUT succeed?', 404, 'OBJECT_NOT_FOUND');
      if (head.size > DOC_MAX_BYTES) throw new AppError('Uploaded object exceeds the size limit', 400, 'FILE_TOO_LARGE');
      const name = (typeof originalName === 'string' && originalName) ? originalName : key.split('/').pop() || 'document';
      const title = (rawTitle || name || 'Document').toString().trim().slice(0, 255) || 'Document';
      const ext = path.extname(name).toLowerCase().replace('.', '').slice(0, 50) || null;
      const fileType = (head.contentType && head.contentType !== 'application/octet-stream') ? head.contentType.slice(0, 50) : ext;
      const document = await prisma.courseDocument.create({
        data: { courseId, title, fileUrl: r2BuildPublicUrl(key), fileSizeBytes: BigInt(head.size), fileType },
      });
      res.status(201).json({
        success: true,
        data: {
          id: document.id,
          courseId: document.courseId,
          title: document.title,
          fileUrl: document.fileUrl,
          fileSizeBytes: Number(document.fileSizeBytes),
          fileType: document.fileType,
          downloadCount: document.downloadCount,
          createdAt: document.createdAt,
        },
        message: 'Document uploaded successfully',
      });
    } catch (error) { next(error); }
  },
);

/**
 * DELETE /api/v1/courses/documents/:id
 *
 * Admin-only. Soft-delete (isActive=false) keeps the row for
 * audit but hides it from the lesson payload. Hard-removes the
 * file from disk in the background; we don't block the response
 * on fs.rm.
 */
router.delete(
  '/documents/:id',
  authenticate,
  requireAdmin('ROLE_ADMIN'),
  async (req, res: Response<ApiResponse>, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid document ID', 400, 'INVALID_ID');
      }
      const document = await prisma.courseDocument.findUnique({ where: { id } });
      if (!document) {
        throw new AppError('Document not found', 404, 'NOT_FOUND');
      }

      await prisma.courseDocument.update({
        where: { id },
        data: { isActive: false },
      });

      // Best-effort storage cleanup. We don't await so the API
      // responds fast and a slow R2 call never blocks the UI.
      // Errors here are logged but not surfaced to the client.
      // deleteByUrl handles both R2 (delete the object) and
      // legacy local paths (no-op, since the file is the
      // admin's responsibility to clean up).
      deleteByUrl(document.fileUrl).catch((err) => {
        logger.warn(`[lesson-documents] failed to remove ${document.fileUrl}: ${(err as Error).message}`);
      });

      res.json({ success: true, message: 'Document removed' });
    } catch (error) { next(error); }
  }
);

/**
 * GET /api/v1/courses/documents/:id/download
 *
 * Authenticated students only (we have to gate this so a
 * stranger can't scrape materials). Increments downloadCount
 * and 302-redirects to the actual file URL. Sending a
 * Content-Disposition: attachment header is left to Nginx
 * (see nginx config for /uploads/).
 */
router.get(
  '/documents/:id/download',
  authenticate,
  async (req, res: Response, next) => {
    try {
      const id = parseInt(req.params.id, 10);
      if (isNaN(id)) {
        throw new AppError('Invalid document ID', 400, 'INVALID_ID');
      }
      const document = await prisma.courseDocument.findUnique({
        where: { id },
        include: {
          // We need the lesson's courseId to check enrollment.
          lesson: { select: { section: { select: { courseId: true } } } },
        },
      });
      if (!document || !document.isActive) {
        throw new AppError('Document not found', 404, 'NOT_FOUND');
      }

      // Paywall check: documents are gated on enrollment, just
      // like the lesson content itself. We do this BEFORE
      // incrementing the download counter so denied attempts
      // don't pollute analytics. A doc is either course-level
      // (document.courseId) or lesson-level (via its section).
      const courseId = document.courseId ?? document.lesson?.section?.courseId;
      if (courseId) {
        await chanTaiLieu(req.userId!, courseId);
      }

      // Atomic increment so two students clicking at the
      // same time don't both see the same count.
      await prisma.courseDocument.update({
        where: { id },
        data: { downloadCount: { increment: 1 } },
      });

      // We don't redirect to the raw fileUrl because course
      // documents are private. Instead, we extract the R2 key
      // (the URL is `${publicBaseUrl}/${key}` so we can read
      // it back) and hand the student a 5-minute signed URL
      // that supports Range requests. Falls back to the
      // legacy redirect if the URL is from the old local
      // layout (keyFromUrl returns null).
      const provider = getStorageProvider();
      const key = provider.keyFromUrl(document.fileUrl);
      if (key) {
        // ?inline=1 → sign WITHOUT a filename so no Content-Disposition
        // attachment is set → the browser renders it inline (PDF viewer in
        // an <iframe>) instead of forcing a download. Default keeps the
        // attachment behaviour for the "Tải về" button.
        const inline = String((req as any).query?.inline || '') === '1';
        const signed = inline
          ? await provider.signedUrl(key, 300)
          : await provider.signedUrl(key, 300, document.title);
        // ?resolve=1 → return the signed URL as JSON instead of redirecting.
        // Needed for formats the browser can't render natively (docx/pptx):
        // the frontend hands this public, self-authenticating signed URL to
        // an external embed (Google Docs Viewer), which fetches it directly
        // and therefore can't carry our auth cookie the way an <a>/<iframe>
        // navigation does.
        if (String((req as any).query?.resolve || '') === '1') {
          res.json({ success: true, data: { url: signed, fileType: document.fileType, title: document.title } });
          return;
        }
        return res.redirect(302, signed);
      }
      // Legacy local file (`/uploads/...`) — keep the old 302
      // behavior so existing docs still work until we migrate
      // them.
      res.redirect(302, document.fileUrl);
    } catch (error) { next(error); }
  }
);

// POST /api/v1/courses/activate-code
// Proxy server-side so the httpOnly backend_token cookie is forwarded to the
// real activate-code handler in academy.routes.ts without the nginx
// CORS restriction.
router.post('/activate-code', async (req: any, res: any, next) => {
  try {
    const { courseId, code } = req.body;

    const result = await fetch(
      `${process.env.INTERNAL_BACKEND_URL || 'http://localhost:3001'}/api/v1/academy/activate-code`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(req.headers.cookie ? { Cookie: req.headers.cookie } : {}),
        },
        body: JSON.stringify({ courseId, code }),
      },
    );

    const data = await result.json();
    res.status(result.status).json(data);
  } catch (error) {
    next(error);
  }
});

// ─── Gia sư AI cho từng bài học Academy (Pro only) ─────────────────
/**
 * ============================================================
 * ẢNH DÁN VÀO CÂU HỎI GIA SƯ
 * ============================================================
 *
 * Người dùng 15/09/2026: "tôi có thể chụp ảnh màn hình paste copy qua đó dán
 * để hỏi những chỗ chi tiết thì càng tốt".
 *
 * Client gửi data URL. Ở đây tách ra {media_type, data} và kiểm ba thứ —
 * KHÔNG tin client, vì ba thứ này đều là đường làm hỏng thật:
 *
 *  • LOẠI — chỉ png/jpeg/webp/gif. Một data URL `image/svg+xml` là XML, và
 *    model nhận vào sẽ trả lời về một tấm ảnh nó không đọc được.
 *  • CỠ — 5MB mỗi tấm tính trên chuỗi base64 (đã phình 4/3 so với byte gốc),
 *    đúng thứ cổng đo. Không chặn thì một ảnh 4K dán vào là một lượt gọi
 *    khổng lồ, chậm và đắt, rồi cổng từ chối bằng một lỗi không nói vì sao.
 *  • SỐ LƯỢNG — tối đa 3. Hội thoại được GỬI LẠI TOÀN BỘ ở mỗi lượt, nên ảnh
 *    thứ tư không chỉ tốn một lần mà tốn lại ở mọi câu hỏi tiếp theo.
 *
 * Tấm nào sai thì BỎ RIÊNG TẤM ĐÓ, không ném lỗi cả lượt: người học dán bốn
 * tấm mà bị từ chối cả câu hỏi thì tệ hơn là được trả lời theo ba tấm hợp lệ.
 */
const ANH_HOP_LE = /^image\/(png|jpeg|jpg|webp|gif)$/;
const TRAN_ANH_B64 = 5 * 1024 * 1024;
const MAX_ANH_HOI = 3;

export function docAnhDan(raw: unknown): { media_type: string; data: string }[] | undefined {
  if (!Array.isArray(raw) || !raw.length) return undefined;
  const ra: { media_type: string; data: string }[] = [];
  for (const x of raw) {
    if (typeof x !== 'string') continue;
    const m = /^data:([^;,]+);base64,(.+)$/s.exec(x.trim());
    if (!m) continue;
    const loai = m[1].toLowerCase();
    if (!ANH_HOP_LE.test(loai)) continue;
    const than = m[2];
    if (!than || than.length > TRAN_ANH_B64) continue;
    // `image/jpg` không phải media type thật — cổng trả 400 cho nó.
    ra.push({ media_type: loai === 'image/jpg' ? 'image/jpeg' : loai, data: than });
    if (ra.length >= MAX_ANH_HOI) break;
  }
  return ra.length ? ra : undefined;
}

// ─── Quiz trong bài: máy chủ ghi lượt làm (QUIZLO2212) ───────────────
// Trình duyệt vẫn tự chấm để hiện kết quả ngay; hai tuyến này để máy chủ biết ai ĐÃ NỘP — gia sư chỉ được thấy đáp án khi đó.
/** Một lượt làm là 2 lời gọi; 30/phút/người dư cho bấm nhanh, đủ chặn vòng lặp dội hàng. */
const gioiHanQuiz = rateLimit({
  windowMs: 60_000, max: 30, standardHeaders: true, legacyHeaders: false,
  keyGenerator: (req) => `quiz-bai:${(req as Request).userId}`,
  message: { success: false, message: 'Bạn thao tác hơi nhanh — đợi một chút nhé.', code: 'RATE_LIMIT_EXCEEDED' },
});
router.post('/lessons/:id(\\d+)/quiz/start', authenticate, gioiHanQuiz, async (req, res: Response<ApiResponse>, next) => {
  try {
    await chanBaiKhongQuyen(req.userId, Number(req.params.id));
    res.json({ success: true, data: await batDauQuiz(req.userId!, Number(req.params.id)) });
  } catch (e) { next(e); }
});
router.post('/lessons/:id(\\d+)/quiz/submit', authenticate, gioiHanQuiz, async (req, res: Response<ApiResponse>, next) => {
  try {
    await chanBaiKhongQuyen(req.userId, Number(req.params.id));
    const kq = await nopQuiz(req.userId!, Number(req.params.id), req.body?.answers);
    // Quiz có thể là phần cuối cùng còn thiếu của chứng nhận.
    const bai = await prisma.lesson.findUnique({ where: { id: Number(req.params.id) }, select: { section: { select: { courseId: true } } } });
    res.json({ success: true, data: { ...kq, certificateNumber: (bai && await capTo(req, bai.section.courseId)) ?? undefined } });
  } catch (e) { next(e); }
});

/** Thân request của MỘT câu hỏi gia sư, dùng chung cho hai tuyến dưới: thiếu một trường ở một tuyến là gia sư "quên" bối cảnh đúng lúc phải đi đường lùi. */
function docLuotHoi(req: Request, res: Response): TutorAskOpts {
  const b = (req.body ?? {}) as Record<string, unknown>;
  const giay = Number(b.phuDeGiay);
  return {
    userId: req.userId!,
    model: laMaModel(b.model) ? b.model : undefined,
    question: docCauHoi(b.question),
    history: docLichSu(b.history),
    english: b.english === true,
    ngonNguWeb: b.ngonNguWeb === 'en' ? 'en' : 'vi',
    // Chỉ để BÁO đây là câu mẫu; máy chủ tự đối chiếu câu hỏi và tự dựng khoá (`courseTutor.cauMau.ts`).
    cacheKey: typeof b.cacheKey === 'string' ? b.cacheKey.slice(0, 80) : undefined,
    // "Hỏi lại mới": bỏ qua ĐỌC cache nhưng vẫn GHI ĐÈ — đường duy nhất sửa được một mục cache hỏng (xem TutorAskOpts.refresh).
    refresh: b.refresh === true,
    quizContext: docQuizGui(b.quizContext),
    images: docAnhDan(b.images),
    // PHÒNG HỌC VIDEO: gia sư đọc phụ đề của chính video đang xem; `phuDeGiay` để câu "giải thích đoạn này" trả lời đúng chỗ.
    phongVideo: b.phongVideo === true,
    phuDeGiay: Number.isFinite(giay) ? Math.max(0, Math.floor(giay)) : undefined,
    // Track đang xem (VI = video riêng R2 ⇒ phụ đề riêng). Thiếu ⇒ YouTube như cũ.
    videoTrack: chuanTrack(b.videoTrack),
    // "Hỏi phần này" / "Hỏi đoạn đang xem" / "Hỏi slide này" — chỉ mốc + số, máy chủ tự cắt chữ.
    doan: docDoanHoi(b.doan),
    slide: docSlideHoi(b.slide),
    signal: tinHieuKhachDong(res),
  };
}
/** Mở lượt: quyền xem bài, câu có sẵn, lượt trong ngày. Client có màn hết lượt (`hoiKhiHet`) nhận mã lỗi; app cũ thì lượt đó tự chạy 3.11. */
async function moLuotHoi(req: Request, res: Response, onCho?: (dang: boolean) => void): Promise<LuotGiaSu> {
  await chanBaiKhongQuyen(req.userId, Number(req.params.id)); // gia sư đọc nội dung bài ⇒ cùng cửa quyền
  const l = await moLuotGiaSu(Number(req.params.id), { ...docLuotHoi(req, res), ...(onCho ? { onCho } : {}) });
  if (l.tuChoi && req.body?.hoiKhiHet === true) { huyLuotGiaSu(l); throw loiTuChoi(l.tuChoi, { en: req.body?.ngonNguWeb === 'en', ios: laAppIos(req) }); }
  return l;
}
const traVeHoi = (out: KetQuaHoi) => ({ answer: out.answer, cached: out.cached, english: out.english, ...(out.model ? { model: out.model } : {}), ...(out.fellBack ? { fellBack: true } : {}), ...(out.luot ? { luot: out.luot } : {}) });
/** Chống dội: 40 câu/phút mỗi tài khoản, không ai gõ tay tới mức này. */
const gioiHanHoi = rateLimit({
  windowMs: 60_000, max: 40, standardHeaders: true, legacyHeaders: false, keyGenerator: (req) => `gia-su:${(req as Request).userId}`,
  message: { success: false, message: 'Bạn hỏi hơi nhanh, đợi một chút rồi hỏi tiếp nhé.', code: 'RATE_LIMIT_EXCEEDED' },
});

// POST /api/v1/courses/lessons/:id/ai/ask — hỏi bất cứ điều gì về bài đang học. Hợp đồng chọn model + lượt: docs/cuongmini-luot-model.md.
router.post('/lessons/:id(\\d+)/ai/ask', authenticate, gioiHanHoi, async (req, res: Response<ApiResponse>, next) => {
  try {
    const out = await chayLuotGiaSu(await moLuotHoi(req, res));
    res.json({ success: true, data: traVeHoi(out) });
    // Cả đường LÙI (không stream) cũng phải lưu. Chỉ gắn ở đường stream thì mọi lượt hỏi lúc SSE hỏng sẽ biến mất khỏi "Câu hỏi thường gặp".
    await luuLuotHoi(Number(req.params.id), req.userId!, out);
  } catch (e) {
    const data = (e as { data?: unknown }).data;
    if (e instanceof AppError && data && !res.headersSent) { res.status(e.statusCode).json({ success: false, message: e.message, code: e.code, data } as ApiResponse); return; }
    next(e);
  }
});

// POST /api/v1/courses/lessons/:id/ai/ask-stream — bản STREAM (SSE), "gõ từng chữ".
// Khung: {type:'delta',text}… rồi {type:'done',answer} (bản chuẩn cuối) hoặc
// {type:'error',error,code?}. {type:'cho',dang} khi lượt này phải xếp hàng sau câu trước rồi tới lượt. Frontend hiện dần theo delta, chốt bằng answer; hỏng thì
// tự lùi về route /ai/ask thường. Không được dùng bậc đã chọn ⇒ trả JSON kèm mã lỗi, KHÔNG mở SSE.
router.post('/lessons/:id(\\d+)/ai/ask-stream', authenticate, gioiHanHoi, async (req, res) => {
  const send = (obj: unknown): void => { if (!res.writableEnded) res.write(`data: ${JSON.stringify(obj)}\n\n`); };
  let keepalive: NodeJS.Timeout | undefined;
  const moSse = (): void => {
    if (res.headersSent) return;
    res.setHeader('Content-Type', 'text/event-stream');
    res.setHeader('Cache-Control', 'no-cache, no-transform');
    res.setHeader('Connection', 'keep-alive');
    res.setHeader('X-Accel-Buffering', 'no'); // tắt buffer của Nginx cho SSE
    res.flushHeaders?.();
    // Giữ kết nối sống qua Nginx (60s) + reset đồng hồ nhàn của client.
    keepalive = setInterval(() => { if (!res.writableEnded) res.write(': ka\n\n'); }, 15_000);
  };
  res.on('close', () => clearInterval(keepalive));

  try {
    const luot = await moLuotHoi(req, res, (dang) => send({ type: 'cho', dang }));
    moSse();
    const out = await chayLuotGiaSu(luot, (delta) => send({ type: 'delta', text: delta }));
    // cached:true ⇒ out.answer là bản có sẵn, không có delta nào trước đó → frontend
    // hiện thẳng answer + gắn nhãn "⚡ Trả lời có sẵn".
    send({ type: 'done', ...traVeHoi(out) });
    /* Lưu SAU khi đã gửi xong cho người dùng: ghi vào DB không được nằm giữa
       họ và câu trả lời. Lưu cả lượt lấy từ cache — mục "Câu hỏi thường gặp"
       là lịch sử AI ĐÃ TRẢ LỜI AI, không phải nhật ký gọi model. */
    await luuLuotHoi(Number(req.params.id), req.userId!, out);
  } catch (e) {
    const data = (e as { data?: unknown }).data;
    if (e instanceof AppError && data && !res.headersSent) { res.status(e.statusCode).json({ success: false, message: e.message, code: e.code, data }); return; }
    moSse(); // lỗi khác giữ dạng cũ: khung `error` trong SSE, client cũ đọc được
    const ban = khungAiBan(e, req); send({ type: 'error', error: ban?.cau ?? ((e as Error)?.message || 'AI chưa trả lời được. Thử lại nhé.'), code: ban?.ma ?? (e as { code?: string })?.code });
  } finally {
    clearInterval(keepalive);
    if (!res.writableEnded) res.end();
  }
});

// ── GET /api/v1/courses/lessons/:id/ai/asks ───────────────────────
// "Câu hỏi thường gặp" của một bài: mọi người hỏi gì, AI trả lời ra sao.
//
// CHUNG cho mọi người học, không phải riêng tư — đó là toàn bộ giá trị: người
// thứ hai gặp đúng chỗ khó ấy không phải hỏi lại (và không tốn thêm một lượt
// gọi model). Vì thế trả kèm TÊN người hỏi.
router.get('/lessons/:id(\\d+)/ai/asks', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const lessonId = Number(req.params.id);
    await chanBaiKhongQuyen(req.userId, lessonId); // câu trả lời của gia sư trích từ nội dung bài
    /* Trần 40 MỖI TRANG: đủ để một bài đông người hỏi vẫn có cái mà đọc, mà
       không biến một lời gọi thành vài trăm KB. Câu trả lời trả về NGUYÊN VĂN
       — cắt ở đây thì mục này mất hẳn ý nghĩa.

       ⚠️ `truoc` là PHÂN TRANG, thêm 15/09/2026. Người dùng chốt rằng câu hỏi
       ở đây "không bao giờ biến mất trừ khi chính user đó hoặc admin muốn
       xoá". Trong CSDL đúng là không có gì xoá chúng — không cron, không TTL,
       chỉ mỗi route DELETE có kiểm quyền. Nhưng trước bản này danh sách dừng ở
       40 câu mới nhất và không có đường nào xem tiếp, nên câu thứ 41 trở đi
       biến mất khỏi TẦM MẮT — mà với người dùng thì hai chuyện đó là một.

       Phân trang theo ID chứ không `skip`: `skip` trượt khi có câu mới chen
       vào giữa hai lần gọi, và người đọc sẽ thấy lặp hoặc hụt mất một câu. */
    const truoc = Number(req.query.truoc);
    /* Bài QUIZ mà người xem chưa nộp: câu trả lời cho người ĐÃ nộp có thể nêu đáp án ⇒ chỉ thấy câu của chính mình (QUIZLO2212). */
    const xemHet = await duocXemDapAnTheoBai(req.userId, lessonId);
    const rows = await prisma.lessonTutorAsk.findMany({
      where: { lessonId, ...(xemHet ? {} : { userId: req.userId! }), ...(Number.isFinite(truoc) && truoc > 0 ? { id: { lt: truoc } } : {}) },
      orderBy: { id: 'desc' },
      take: 41,
      select: {
        id: true, question: true, answer: true, lang: true, createdAt: true, userId: true,
        user: { select: { username: true, displayName: true, avatarUrl: true } },
      },
    });
    /* Lấy 41 để BIẾT có còn nữa không, rồi trả về 40. Đếm riêng bằng
       `count()` là thêm một lượt truy vấn cho đúng một bit thông tin. */
    const conNua = rows.length > 40;
    res.json({
      success: true,
      data: {
        conNua,
        items: rows.slice(0, 40).map((r) => ({
          id: r.id,
          question: r.question,
          answer: r.answer,
          lang: r.lang,
          createdAt: r.createdAt,
          nguoiHoi: r.user?.displayName || r.user?.username || 'Người học',
          avatar: r.user?.avatarUrl ?? null,
          cuaToi: r.userId === req.userId,
        })),
      },
    });
  } catch (error) {
    next(error);
  }
});

// ── DELETE /api/v1/courses/lessons/:id/ai/asks/:askId ──────────────
// Xoá một lượt. Chỉ người hỏi hoặc admin — mục này công khai, nên không thể
// để ai cũng xoá được câu của người khác.
router.delete('/lessons/:id(\\d+)/ai/asks/:askId(\\d+)', authenticate, async (req, res: Response<ApiResponse>, next) => {
  try {
    const askId = Number(req.params.askId);
    const cu = await prisma.lessonTutorAsk.findUnique({ where: { id: askId }, select: { userId: true } });
    if (!cu) throw new AppError('Không tìm thấy câu hỏi', 404, 'NOT_FOUND');

    const laAdmin = (await prisma.user.findUnique({
      where: { id: req.userId! },
      select: { roles: { select: { role: { select: { name: true } } } } },
    }))?.roles.some((r) => r.role.name.replace(/^ROLE_/, '').toUpperCase() === 'ADMIN') ?? false;

    if (cu.userId !== req.userId && !laAdmin) {
      throw new AppError('Chỉ người hỏi hoặc admin mới xoá được', 403, 'FORBIDDEN');
    }
    if (cu.userId !== req.userId) await damBaoMfaAdmin(req.userId!, req.user); // quyền admin ⇒ step-up MFA
    await prisma.lessonTutorAsk.delete({ where: { id: askId } });
    res.json({ success: true, data: { deleted: askId } });
  } catch (error) {
    next(error);
  }
});

export default router;
