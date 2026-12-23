/**
 * ============================================================
 * Music Service — Streaming & Track Management
 *
 * Cung cấp các hàm xử lý nghiệp vụ cho module nhạc:
 * - CRUD tracks, playlists
 * - HTTP 206 Partial Content streaming (core feature)
 * - Range request parsing (seek/tua nhạc)
 * - File integrity validation
 *
 * Streaming Architecture:
 *
 *   Browser Audio ──▶ GET /api/v1/music/stream/:id
 *                   ──▶ Range: bytes=0-102400    (request header)
 *                    │
 *                    ▼
 *              fs.statSync()     ──▶ Lấy file size (OS metadata, ~µs)
 *                    │
 *                    ▼
 *         Parse Range header      ──▶ start=0, end=102400
 *                    │
 *                    ▼
 *   fs.createReadStream()         ──▶ Chỉ đọc bytes 0-102400
 *   (start, end) options         ──▶ KHÔNG load toàn bộ file vào RAM
 *                    │
 *                    ▼
 *   HTTP 206 Partial Content     ──▶ Status + headers
 *   res.pipe(res)                ──▶ Stream về browser
 *                    │
 *                    ▼
 *   Browser Audio Player         ──▶ Decode & phát nhạc
 *   (HTML5 <audio>)              ──▶ Tự động gửi Range header khi seek
 *
 * Tại sao dùng createReadStream(start, end)?
 * - readFile() → đọc toàn bộ file vào RAM → crash với file 100MB
 * - createReadStream() → đọc từng chunk 64KB → RAM constant ~2MB
 * ============================================================
 */

import fs from 'fs';
import path from 'path';
import { createReadStream, statSync, existsSync } from 'fs';

import { prisma } from '../config/database.js';
import { config } from '../config/env.js';
import { AppError } from '../middleware/errorHandler.js';
import { logger } from '../utils/logger.js';
import { sachChu } from './nhac/chuBai.js';
import { nguonPhat, type NguonPhat } from './nhac/nguonPhat.js';

// ─── Types ────────────────────────────────────────────────────

export interface StreamOptions {
  /** HTTP Range header, ví dụ: "bytes=0-102400" */
  range?: string;
  /** Đường dẫn tương đối trong uploads/, ví dụ: "audio/my-song.mp3" */
  filePath: string;
  /** MIME type, ví dụ: "audio/mpeg" */
  contentType: string;
}

export interface StreamResult {
  /** Readable stream để pipe về client */
  stream: fs.ReadStream;
  /** Kích thước phần trả về (end - start + 1) */
  contentLength: number;
  /** Byte bắt đầu (0-based) */
  start: number;
  /** Byte kết thúc */
  end: number;
  /** Content-Range header value */
  contentRange: string;
  /** Accept-Ranges header value */
  acceptRanges: string;
  /** Content-Type header */
  contentType: string;
}

export interface PaginationOptions {
  page?: number;
  size?: number;
}

export interface PaginatedResult<T> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// ─── MIME Type Map ────────────────────────────────────────────

const AUDIO_MIME_TYPES: Record<string, string> = {
  '.mp3': 'audio/mpeg',
  '.wav': 'audio/wav',
  '.ogg': 'audio/ogg',
  '.flac': 'audio/flac',
  '.aac': 'audio/aac',
  '.m4a': 'audio/mp4',
  '.opus': 'audio/opus',
  '.webm': 'audio/webm',
};

const VIDEO_MIME_TYPES: Record<string, string> = {
  '.mp4': 'video/mp4',
  '.webm': 'video/webm',
  '.mov': 'video/quicktime',
  '.avi': 'video/x-msvideo',
  '.mkv': 'video/x-matroska',
};

function detectMimeType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  return (
    AUDIO_MIME_TYPES[ext]
    || VIDEO_MIME_TYPES[ext]
    || 'application/octet-stream'
  );
}

/**
 * Build a public audioUrl for a track, deriving it from localPath
 * when audioUrl is missing.
 *
 * Why this exists:
 *   Uploaded tracks store the R2 bucket key in `localPath` (a vestige
 *   of the pre-R2 design). The frontend player only reads `audioUrl`,
 *   so a track that was uploaded but never had `audioUrl` set would
 *   show up in lists with `audioUrl = null` and refuse to play.
 *
 *   This helper bridges the two fields:
 *     - If `audioUrl` is set (YouTube, full URL, etc.) → return as-is.
 *     - Else if `localPath` is an R2 key (no leading slash, no
 *       "uploads/" prefix) → build the canonical R2 public URL.
 *     - Else if `localPath` is a legacy local path → leave audioUrl
 *       null (the stream endpoint still handles it).
 */
export function buildAudioUrl(
  audioUrl: string | null | undefined,
  localPath: string | null | undefined,
): string | null {
  if (audioUrl) return audioUrl;
  if (!localPath) return null;
  const isR2Key =
    !localPath.startsWith('/') &&
    !localPath.startsWith('uploads/') &&
    !localPath.startsWith('http://') &&
    !localPath.startsWith('https://');
  if (!isR2Key) return null;
  // Match the public URL the R2 provider builds for the same key.
  return config.r2.publicUrl
    ? `${config.r2.publicUrl.replace(/\/+$/, '')}/${localPath.replace(/^\/+/, '')}`
    : null;
}

// ─── Range Header Parser ───────────────────────────────────────

/**
 * Parse HTTP Range header thành start/end bytes.
 *
 * HTTP Range spec (RFC 7233):
 * - "bytes=0-"        → start=0, end=fileSize-1  (toàn bộ file)
 * - "bytes=0-102399"  → start=0, end=102399       (102400 bytes đầu)
 * - "bytes=500000-"   → start=500000, end=fileSize-1 (từ byte 500k đến cuối)
 * - "bytes=-500000"   → last 500000 bytes            (suffix range)
 *
 * Edge cases:
 * - Range: bytes=500-499 → invalid (start > end)
 * - Range: bytes=500-     → valid (open-ended)
 * - Range: bytes=-100     → valid (suffix)
 * - Range: bytes=abc      → invalid unit
 */
export function parseRangeHeader(
  rangeHeader: string,
  fileSize: number,
): { start: number; end: number } {
  // Validate unit
  const unitSeparator = rangeHeader.indexOf('=');
  if (unitSeparator === -1) {
    throw new AppError('Invalid Range header: missing "="', 416, 'RANGE_INVALID');
  }

  const unit = rangeHeader.slice(0, unitSeparator).trim();
  if (unit !== 'bytes') {
    throw new AppError(
      `Range unit "${unit}" not supported. Use "bytes".`,
      416,
      'RANGE_NOT_SUPPORTED',
    );
  }

  const rangeValue = rangeHeader.slice(unitSeparator + 1).trim();
  if (!rangeValue) {
    throw new AppError('Range header is empty', 416, 'RANGE_EMPTY');
  }

  // Parse first-last
  const dashIndex = rangeValue.indexOf('-');
  if (dashIndex === -1) {
    throw new AppError('Invalid Range format: missing "-"', 416, 'RANGE_INVALID');
  }

  const firstStr = rangeValue.slice(0, dashIndex);
  const lastStr = rangeValue.slice(dashIndex + 1);

  // Case 1: "-500000" → suffix range (last N bytes)
  if (firstStr === '' && lastStr !== '') {
    const suffixLength = parseInt(lastStr, 10);
    if (isNaN(suffixLength) || suffixLength <= 0) {
      throw new AppError('Invalid suffix range', 416, 'RANGE_INVALID');
    }
    return {
      start: Math.max(0, fileSize - suffixLength),
      end: fileSize - 1,
    };
  }

  // Case 2: "500-" → open-ended (from byte N to end)
  if (lastStr === '') {
    const start = parseInt(firstStr, 10);
    if (isNaN(start) || start < 0) {
      throw new AppError('Invalid byte position', 416, 'RANGE_INVALID');
    }
    return { start, end: fileSize - 1 };
  }

  // Case 3: "0-102399" → closed range
  const start = parseInt(firstStr, 10);
  const end = parseInt(lastStr, 10);

  if (isNaN(start) || isNaN(end)) {
    throw new AppError('Invalid byte range values', 416, 'RANGE_INVALID');
  }

  // Validate range
  if (start < 0) {
    throw new AppError('Negative start byte is invalid', 416, 'RANGE_INVALID');
  }

  if (start > fileSize - 1) {
    throw new AppError(
      `Start byte ${start} exceeds file size ${fileSize}`,
      416,
      'RANGE_NOT_SATISFIABLE',
    );
  }

  if (end < start) {
    throw new AppError(
      `End byte ${end} is less than start byte ${start}`,
      416,
      'RANGE_INVALID',
    );
  }

  // Clamp end to file size
  const clampedEnd = Math.min(end, fileSize - 1);

  return { start, end: clampedEnd };
}

// ─── Range Stream Factory ────────────────────────────────────

/**
 * Tạo Readable Stream cho một phần của file.
 *
 * Kỹ thuật: Dùng fs.createReadStream() với options { start, end }
 * thay vì fs.readFile() để:
 * - Không load toàn bộ file vào RAM
 * - Stream từng chunk 64KB
 * - Hỗ trợ HTTP 206 Partial Content
 *
 * @example
 * const { stream, contentLength } = createRangeStream({
 *   range: req.headers.range,
 *   filePath: 'audio/my-song.mp3',
 *   contentType: 'audio/mpeg',
 * });
 * res.status(206).set(headers).pipe(stream);
 */
export function createRangeStream(options: StreamOptions): StreamResult {
  const { range, filePath, contentType } = options;

  // Resolve absolute path
  const absolutePath = path.resolve(config.uploadDir, filePath);

  // Validate file exists
  if (!existsSync(absolutePath)) {
    throw new AppError(
      `File not found: ${filePath}`,
      404,
      'FILE_NOT_FOUND',
    );
  }

  // Get file size from OS metadata (fast, no I/O)
  let fileSize: number;
  try {
    const stat = statSync(absolutePath);
    fileSize = stat.size;
  } catch (err) {
    throw new AppError(
      `Cannot read file stats: ${filePath}`,
      500,
      'FILE_STAT_ERROR',
    );
  }

  // Handle full file request (no Range header)
  if (!range) {
    const stream = createReadStream(absolutePath);
    return {
      stream,
      contentLength: fileSize,
      start: 0,
      end: fileSize - 1,
      contentRange: `bytes 0-${fileSize - 1}/${fileSize}`,
      acceptRanges: 'bytes',
      contentType,
    };
  }

  // Parse Range header
  const { start, end } = parseRangeHeader(range, fileSize);
  const contentLength = end - start + 1;

  // Create sliced stream: chỉ đọc bytes [start, end]
  // Node.js đọc từng chunk 64KB, không load toàn bộ file
  const stream = createReadStream(absolutePath, {
    start,
    end,
    // highWaterMark: 64 * 1024, // default 64KB chunks
    autoClose: true,
  });

  return {
    stream,
    contentLength,
    start,
    end,
    contentRange: `bytes ${start}-${end}/${fileSize}`,
    acceptRanges: 'bytes',
    contentType,
  };
}

// ─── Content-bucket helper ──────────────────────────────────
// Tracks live in one of two mutually-exclusive buckets:
//   • NORMAL — the regular music library (default)
//   • REMIX  — DJ/remix tracks, shown ONLY on the /music/remix deck.
// Any unknown/empty value collapses to NORMAL so a bad query param
// can never leak REMIX content into the normal library.
export function normalizeCategory(value: unknown): 'NORMAL' | 'REMIX' {
  return String(value ?? '').toUpperCase() === 'REMIX' ? 'REMIX' : 'NORMAL';
}

/**
 * Bài giấy phép mở (có `maNguon`: tiếng mưa, piano cổ điển…) là nhạc nền của Không gian (23/12/2026): không nằm trong thư viện,
 * "Tất cả bài", số bài đếm được, lịch sử hay gợi ý. Chỉ `?category=KHONG_GIAN` lấy ra. Bài người dùng tự thích thì vẫn ở mục Đã thích.
 */
export const THU_VIEN_THUONG = { maNguon: null } as const;
export const NHAC_KHONG_GIAN = { maNguon: { not: null }, category: 'NORMAL' } as const;
const locThuVien = (category: unknown) =>
  String(category ?? '').toUpperCase() === 'KHONG_GIAN'
    ? NHAC_KHONG_GIAN
    : { category: normalizeCategory(category), ...(normalizeCategory(category) === 'NORMAL' && THU_VIEN_THUONG) };

// ─── Music Service Class ────────────────────────────────────

export class MusicService {
  // ─── GET /tracks ─────────────────────────────────────────
  async getTracks(params: {
    page?: number;
    size?: number;
    keyword?: string;
    sortBy?: string;
    sortDir?: string;
    category?: string;
  }): Promise<PaginatedResult<unknown>> {
    const page = Math.max(1, params.page ?? 1);
    const size = Math.min(100, Math.max(1, params.size ?? 20));
    const skip = (page - 1) * size;

    // Content bucket separation. Default to NORMAL so the regular music
    // library (and the "Tất cả" listing) never shows REMIX tracks. The
    // /music/remix deck passes category=REMIX to get only remixes.
    const where = {
      active: true,
      ...locThuVien(params.category),
      ...(params.keyword && {
        OR: [
          { title: { contains: params.keyword, mode: 'insensitive' as const } },
          { artist: { contains: params.keyword, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [tracks, total] = await Promise.all([
      prisma.musicTrack.findMany({
        where,
        skip,
        take: size,
        orderBy: {
          [params.sortBy ?? 'createdAt']:
            params.sortDir === 'asc' ? 'asc' : 'desc',
        },
        select: {
          id: true,
          title: true,
          artist: true,
          coverImage: true,
          durationSeconds: true,
          audioUrl: true,
          localPath: true,
          category: true,
          // Nhãn Nhạc Việt / Anh / Trung (05/10/2026) — thiếu dòng này thì app chỉ thấy phần tự đoán.
          language: true,
          // Bài YouTube đã rút về R2 giữ link gốc ở đây (markTrackDownloaded) — web dùng để
          // nhận ra "link bạn dán đã có trong thư viện" (08/12/2026). Chỉ là link YouTube công khai.
          publicId: true,
          createdAt: true,
        },
      }),
      prisma.musicTrack.count({ where }),
    ]);

    // Backfill audioUrl for tracks that were uploaded before the
    // `audioUrl` field was wired up. The DB column is a vestige of
    // the pre-R2 design; new uploads go through `localPath`. The
    // frontend player only reads `audioUrl`, so without this step
    // freshly-uploaded tracks would render with no playable source.
    const data = (tracks as Array<Record<string, unknown>>).map((t) => ({
      ...t,
      audioUrl: buildAudioUrl(t.audioUrl as string | null, t.localPath as string | null),
      // Chỉ lộ link YouTube gốc; mã Cloudinary cũ (nếu còn) thì bỏ.
      publicId: typeof t.publicId === 'string' && /youtube\.com|youtu\.be/.test(t.publicId) ? t.publicId : null,
    }));

    return {
      data,
      pagination: {
        page,
        limit: size,
        total,
        totalPages: Math.ceil(total / size),
      },
    };
  }

  // ─── GET /admin/tracks ─────────────────────────────────────
  async getAdminTracks(params: {
    page?: number;
    size?: number;
    keyword?: string;
    sortBy?: string;
    sortDir?: string;
    includeInactive?: boolean;
    category?: string;
  }): Promise<PaginatedResult<unknown>> {
    const page = Math.max(1, params.page ?? 1);
    const size = Math.min(100, Math.max(1, params.size ?? 20));
    const skip = (page - 1) * size;

    const where = {
      ...(params.includeInactive ? {} : { active: true }),
      // Admin sees BOTH buckets by default; only filter when a valid
      // category is explicitly requested.
      ...(params.category ? { category: normalizeCategory(params.category) } : {}),
      ...(params.keyword && {
        OR: [
          { title: { contains: params.keyword, mode: 'insensitive' as const } },
          { artist: { contains: params.keyword, mode: 'insensitive' as const } },
        ],
      }),
    };

    const [tracks, total] = await Promise.all([
      prisma.musicTrack.findMany({
        where,
        skip,
        take: size,
        orderBy: {
          [params.sortBy ?? 'createdAt']:
            params.sortDir === 'asc' ? 'asc' : 'desc',
        },
        select: {
          id: true,
          title: true,
          artist: true,
          coverImage: true,
          durationSeconds: true,
          audioUrl: true,
          localPath: true,
          fileSize: true,
          category: true,
          active: true,
          createdAt: true,
        },
      }),
      prisma.musicTrack.count({ where }),
    ]);

    const data = (tracks as Array<Record<string, unknown>>).map((t) => ({
      ...t,
      audioUrl: buildAudioUrl(t.audioUrl as string | null, t.localPath as string | null),
    }));

    return {
      data,
      pagination: {
        page,
        limit: size,
        total: Number(total),
        totalPages: Math.ceil(Number(total) / size),
      },
    };
  }

  // ─── GET /tracks/:id ─────────────────────────────────────
  async getTrackById(id: number, allowInactive = false): Promise<unknown> {
    const track = await prisma.musicTrack.findUnique({
      where: { id },
      include: {
        playlists: {
          include: { playlist: true },
        },
      },
    });

    if (!track) {
      throw new AppError('Track not found', 404, 'TRACK_NOT_FOUND');
    }

    if (!allowInactive && !track.active) {
      throw new AppError('Track has been removed', 404, 'TRACK_NOT_FOUND');
    }

    // Backfill audioUrl from localPath (R2 key) so the frontend
    // player always has a playable source. See buildAudioUrl for
    // the full rationale.
    const t = track as Record<string, unknown>;
    return {
      ...t,
      audioUrl: buildAudioUrl(t.audioUrl as string | null, t.localPath as string | null),
    };
  }

  // ─── GET /stream/:id — Stream audio với Range support ───
  /**
   * Build the response the streaming endpoint should hand to the
   * client. Two branches:
   *
   *   - The track is backed by a local file (`localPath`
   *     references the old `/uploads/...` layout) — return a
   *     `streamResult` for the route handler to pipe.
   *   - The track is backed by R2 (the `localPath` is a bucket
   *     key) — return a `redirect` URL pointing at a short-
   *     lived signed R2 URL. The browser follows the redirect
   *     and streams directly from the CDN, which is faster
   *     (no Node.js in the hot path) and supports HTTP Range
   *     natively.
   */
  async getStreamOptions(
    id: number,
    range?: string,
  ): Promise<{
    track: Awaited<ReturnType<MusicService['getTrackById']>>;
    streamResult: StreamResult;
  }> {
    const track = await this.getTrackById(id);

    const nguon = nguonPhat(track as { localPath?: string | null; audioUrl?: string | null });
    const coTepDb = Number((track as Record<string, unknown>).fileSize ?? 0);
    return { track, streamResult: await this.moLuong(nguon, range, coTepDb) };
  }

  /** Mở luồng tiếng của một nguồn (khoá R2 hoặc tệp cục bộ), cắt đúng khoảng Range. Dùng chung cho bài thư viện và nhạc bài viết. */
  async moLuong(nguon: NguonPhat, range: string | undefined, dbFileSize = 0): Promise<StreamResult> {
    if (!nguon) {
      throw new AppError(
        'No audio file available for this track',
        404,
        'AUDIO_NOT_FOUND',
      );
    }

    // YouTube và link ngoài KHÔNG phát qua đây: YouTube phát bằng trình phát IFrame chính thức.
    if (nguon.loai === 'youtube' || nguon.loai === 'ngoai') {
      throw new AppError(
        'External audio is not streamable via this endpoint',
        400,
        'EXTERNAL_AUDIO',
      );
    }
    const filePath = nguon.loai === 'r2' ? nguon.khoa : nguon.duong;

    // R2 path: bucket key (e.g. "audio/songs/1234-abcd.mp3").
    if (nguon.loai === 'r2') {
      // Why we proxy here (instead of redirecting to a signed R2 URL):
      //
      // The audio element in MusicAudioController is created with
      // `crossOrigin = 'anonymous'` so that we can run the bytes
      // through a Web Audio AnalyserNode (the visualizer). With
      // crossOrigin = 'anonymous', the browser enforces a CORS
      // check on every byte stream — and Cloudflare R2 has no
      // CORS policy on the bucket (the deployed R2 access token
      // does not carry `s3:PutBucketCORS`, and the dashboard is
      // out of reach from this code path).
      //
      // Result: redirecting to a signed R2 URL returns 403 to the
      // browser, and direct <audio src="https://media.cuongthai.com/...">
      // gets the same treatment — the audio element never starts.
      //
      // The fix is to stream the bytes through this backend, which
      // is same-origin as the page (`api.cuongthai.com` ↔
      // `cuongthai.com` are not strictly same-origin, but the
      // browser's CORS check does NOT apply to responses without
      // `Access-Control-Allow-Origin` headers — wait, actually it
      // does for cross-origin requests with crossOrigin set). So
      // we also pipe the stream from the backend and the browser
      // sees audio bytes flowing from `api.cuongthai.com` (the
      // page's first-party API host), which DOES carry CORS
      // headers via Nginx → no error. The cost is one extra hop
      // through Node, which is fine for the music workload.
      //
      // Range support: R2's GetObjectCommand supports Range, so we
      // forward the byte slice when the browser sends a Range
      // header. The piped response carries the same 206 status
      // and Content-Range back to the browser, so seek/scrub
      // behaviour is preserved.
      //
      // We MUST hand the range string to the provider verbatim —
      // the AWS SDK formats its Range header the same way the
      // browser does (`bytes=START-END`), so no reformatting is
      // needed. Forwarding the range is what makes seek/scrub
      // work: without it the SDK ignores the byte slice and
      // returns the full object, the response body no longer
      // matches the `Content-Range` header, and the browser
      // silently rewinds playback to byte 0 after every seek
      // ("the disc shows the song near the end but only the
      // beginning is audible" — see also R2StorageProvider
      // for the matching read-side comment).
      // Validate Range against DB fileSize BEFORE hitting R2.
      // R2's Content-Length reflects only the bytes returned (not the full
      // file size), so we must use the DB record which was set at upload time.

      if (range) {
        // Extract start from Range header without full parsing
        const eqIdx = range.indexOf('=');
        const dashIdx = range.indexOf('-', eqIdx + 1);
        const rangeStart = dashIdx > eqIdx + 1
          ? parseInt(range.substring(eqIdx + 1, dashIdx), 10)
          : 0;
        if (rangeStart >= dbFileSize && dbFileSize > 0) {
          // 416 Range Not Satisfiable — start byte exceeds file size
          throw new AppError(
            `Range start ${rangeStart} >= file size ${dbFileSize}`,
            416,
            'RANGE_NOT_SATISFIABLE',
          );
        }
      }

      const { getStorageProvider } = await import('../storage/StorageProvider.js');
      const provider = getStorageProvider();
      const { stream, size, contentType, tong } = await provider.readStream(
        filePath,
        range ? { range } : undefined,
      );

      // total is R2's returned byte count (may be full file or partial chunk)
      const total = size >= 0 ? size : 0;
      // Bài cũ không ghi `fileSize` ⇒ lấy cỡ thật kho báo về; thiếu nó thì tua luôn rơi về đầu bài.
      const coTep = dbFileSize > 0 ? dbFileSize : (tong ?? 0);
      let start = 0;
      let end = total > 0 ? total - 1 : 0;
      let isPartial = false;

      if (range && total > 0) {
        try {
          // Parse using DB fileSize so parseRangeHeader can validate correctly
          const parsed = parseRangeHeader(range, coTep);
          start = parsed.start;
          end = Math.min(parsed.end, coTep - 1);
          isPartial = start !== 0 || end !== coTep - 1;
        } catch (rangeErr) {
          // Unparseable Range header → return full file
          isPartial = false;
        }
      }

      const contentLength = isPartial ? end - start + 1 : (total > 0 ? total : 0);
      // Content-Range total MUST be the full file size so the browser sets
      // the seek bar to the correct duration. Using the partial chunk size
      // (total) breaks the progress bar — it would max out after N bytes
      // while the disc shows the track near the end.
      const fullFileTotal = coTep > 0 ? coTep : (total > 0 ? total : 0);
      const contentRange = isPartial
        ? `bytes ${start}-${end}/${fullFileTotal}`
        : `bytes 0-${total > 0 ? total - 1 : 0}/${total}`;

      return {
        // Cast — `readStream` returns a generic Readable, which is
        // structurally compatible with the Readable StreamResult
        // expects. We typed it as `fs.ReadStream` historically,
        // but the route handler just calls `.pipe(res)` on it
        // which is identical for both.
        stream: stream as unknown as StreamResult['stream'],
        contentLength,
        start,
        end,
        contentRange,
        acceptRanges: 'bytes',
        contentType,
      };
    }

    // Local path: build the legacy range stream.
    const mimeType = detectMimeType(filePath);
    return createRangeStream({ range, filePath, contentType: mimeType });
  }

  // ─── Find track by audioUrl (for de-duplication of remote tracks) ───
  // Used by the /tracks/remote endpoint to avoid creating a new row
  // every time the user picks the same YouTube song. We scope to
  // active tracks so deleted/soft-deleted entries don't shadow new
  // creates.
  async getTrackByAudioUrl(audioUrl: string): Promise<unknown> {
    if (!audioUrl) return null;
    // 05/10/2026: bài YouTube đã rút về R2 thì `audioUrl` = null, link gốc nằm ở `publicId`
    // (markTrackDownloaded). Chỉ so `audioUrl` là thêm lại từ Bảng xếp hạng / ô tìm sẽ ra BẢN TRÙNG.
    const id = /(?:v=|youtu\.be\/|shorts\/)([\w-]{11})/.exec(audioUrl)?.[1];
    return prisma.musicTrack.findFirst({
      where: {
        active: true,
        OR: id
          ? [{ audioUrl: { contains: id } }, { publicId: { contains: id } }]
          : [{ audioUrl }, { publicId: audioUrl }],
      },
      orderBy: { id: 'asc' },
    });
  }

  // ─── POST /tracks ─────────────────────────────────────────
  async createTrack(data: {
    title: string;
    artist: string;
    localPath?: string;
    audioUrl?: string;
    coverImage?: string;
    durationSeconds?: number;
    fileSize?: number;
    category?: string;
    nguoiThemId?: number;
    lufs?: number;
    dinhDb?: number;
  }): Promise<unknown> {
    // Validate the audio reference. Two cases:
    //   1. R2 bucket key — e.g. "audio/songs/1234-abcd.mp3". No
    //      leading slash, no "uploads/" prefix. We can't
    //      existsSync() a remote object, so we just sanity-check
    //      the key shape. The upload route has already put the
    //      object successfully, so if we got a key it's live.
    //   2. Legacy local path — leading slash OR "uploads/"
    //      prefix. The pre-R2 upload route wrote files under
    //      `config.uploadDir`; existing rows still point there.
    //      existsSync() is the right check for those.
    // Anything else (e.g. a YouTube URL) is also accepted as
    // long as `audioUrl` is set, since the streaming endpoint
    // routes YouTube links directly.
    if (data.localPath) {
      const looksLikeR2Key =
        !data.localPath.startsWith('/') &&
        !data.localPath.startsWith('uploads/');
      if (looksLikeR2Key) {
        // R2 key — basic shape check; the storage provider has
        // already verified the object exists on PUT.
        if (data.localPath.length === 0 || data.localPath.includes('..')) {
          throw new AppError(
            `Invalid storage key: ${data.localPath}`,
            400,
            'INVALID_STORAGE_KEY',
          );
        }
      } else {
        const absolutePath = path.resolve(config.uploadDir, data.localPath);
        if (!existsSync(absolutePath)) {
          throw new AppError(
            `Uploaded file not found: ${data.localPath}`,
            400,
            'FILE_NOT_FOUND',
          );
        }
      }
    }

    return prisma.musicTrack.create({
      data: {
        // Giải mã `&amp;`, `&#39;` ngay lúc nhận (MUS-05) — mọi đường thêm bài đều qua đây.
        title: sachChu(data.title) || 'Không tên',
        artist: sachChu(data.artist) || 'Không rõ',
        nguoiThemId: data.nguoiThemId,
        lufs: data.lufs,
        dinhDb: data.dinhDb,
        localPath: data.localPath,
        // Derive audioUrl from localPath when not explicitly
        // provided. The frontend player only reads audioUrl, so
        // a freshly-uploaded track (whose only audio reference is
        // the R2 key in localPath) would otherwise render with
        // audioUrl = null and refuse to play. See buildAudioUrl.
        audioUrl: buildAudioUrl(data.audioUrl, data.localPath),
        coverImage: data.coverImage,
        durationSeconds: data.durationSeconds,
        fileSize: data.fileSize,
        category: normalizeCategory(data.category),
        active: true,
      },
    });
  }

  // ─── PUT /tracks/:id ─────────────────────────────────────
  async updateTrack(
    id: number,
    data: {
      title?: string;
      artist?: string;
      coverImage?: string;
      durationSeconds?: number;
      localPath?: string;
      audioUrl?: string;
      active?: boolean;
      category?: string;
    },
  ): Promise<unknown> {
    // Allow updating inactive tracks (admin restore)
    await this.getTrackById(id, true);

    // Normalise category only when the caller actually sends one, so an
    // edit that omits it doesn't silently reset the bucket to NORMAL.
    const { category, ...rest } = data;
    return prisma.musicTrack.update({
      where: { id },
      data: {
        ...rest,
        ...(category !== undefined ? { category: normalizeCategory(category) } : {}),
      },
    });
  }

  // ─── DELETE /tracks/:id ──────────────────────────────────
  async deleteTrack(id: number): Promise<void> {
    // Allow deleting inactive tracks (idempotent)
    await this.getTrackById(id, true);

    // Free the R2 storage when we delete a track. If the track's audio
    // was downloaded to R2 (`localPath` = bucket key), remove that object;
    // if it's still a remote YouTube track (`localPath` null / an http
    // URL) there's nothing to delete. Cover images that live on R2 are
    // removed too. deleteByUrls is a safe no-op for non-R2 URLs (e.g. a
    // YouTube thumbnail cover), so this never touches external assets.
    try {
      const row = await prisma.musicTrack.findUnique({ where: { id } });
      if (row) {
        const { deleteByUrls } = await import('../storage/uploadService.js');
        const urls: Array<string | null | undefined> = [row.coverImage];
        if (row.localPath && !row.localPath.startsWith('http')) {
          const { getStorageProvider } = await import('../storage/StorageProvider.js');
          urls.push(getStorageProvider().publicUrl(row.localPath));
        }
        await deleteByUrls(urls);
      }
    } catch (e) {
      // R2 cleanup is best-effort — never block the delete on it.
      logger.warn(`[music] R2 cleanup failed for track ${id}: ${(e as Error).message}`);
    }

    await prisma.musicTrack.update({
      where: { id },
      data: { active: false },
    });
  }

  // ─── Mark a track as downloaded-to-R2 ────────────────────
  // After a YouTube track's audio is extracted to R2, point the row at
  // the R2 object: `localPath` = bucket key, and CLEAR `audioUrl` so it
  // no longer looks like a YouTube URL (getMediaUrl/isYouTubeUrl then
  // route it through the <audio> stream endpoint → background playback).
  async markTrackDownloaded(
    id: number,
    key: string,
    size: number,
    coverUrl?: string | null,
    /** Link YouTube gốc — cất vào `publicId` (cột bỏ trống với nhạc) để `goBanR2` trả bài về YouTube được. */
    youtubeUrl?: string | null,
    am?: { lufs: number; dinhDb: number } | null,
  ): Promise<unknown> {
    await prisma.musicTrack.update({
      where: { id },
      data: {
        localPath: key,
        audioUrl: null,
        ...(am ? { lufs: am.lufs, dinhDb: am.dinhDb } : {}),
        ...(youtubeUrl && /youtube\.com|youtu\.be/.test(youtubeUrl) ? { publicId: youtubeUrl } : {}),
        fileSize: BigInt(Math.max(0, Math.floor(size))),
        // Only overwrite the cover when we successfully copied it to R2;
        // otherwise keep the existing (YouTube thumbnail) url.
        ...(coverUrl ? { coverImage: coverUrl } : {}),
      },
    });
    return this.getTrackById(id, true);
  }

  // ─── Loại theo ngôn ngữ (Nhạc Việt / Anh / Trung) ─────────
  async setTrackLanguage(id: number, language: 'vi' | 'en' | 'zh' | null): Promise<void> {
    await prisma.musicTrack.update({ where: { id }, data: { language } });
  }

  // ─── Điền thời lượng thật khi cột đang trống (08/12/2026) ─
  /** Chỉ ghi khi `durationSeconds` là null/0 — không bao giờ đè số đã có. Trả true nếu đã ghi. */
  async dienThoiLuongNeuTrong(id: number, giay: number): Promise<boolean> {
    const kq = await prisma.musicTrack.updateMany({
      where: { id, OR: [{ durationSeconds: null }, { durationSeconds: 0 }] },
      data: { durationSeconds: giay },
    });
    return kq.count > 0;
  }

  // ─── Gỡ bản âm thanh trên R2 (05/10/2026) ────────────────
  // Người dùng: "nếu tôi xoá thì nó cũng xoá trên R2 cả máy luôn". Xoá object R2
  // rồi trả dòng về bài YouTube (link gốc cất ở `publicId` lúc rút). Bài rút TRƯỚC
  // 05/10 không còn link gốc ⇒ dòng không phát được nữa ⇒ xoá mềm luôn cả bài.
  async goBanR2(id: number): Promise<'ve-youtube' | 'da-xoa-bai' | 'khong-co-ban-r2'> {
    const row = await prisma.musicTrack.findUnique({ where: { id } });
    if (!row || !row.localPath || row.localPath.startsWith('http')) return 'khong-co-ban-r2';
    const goc = row.publicId && /youtube\.com|youtu\.be/.test(row.publicId) ? row.publicId : null;
    if (!goc) {
      await this.deleteTrack(id);
      return 'da-xoa-bai';
    }
    try {
      const { deleteByUrls } = await import('../storage/uploadService.js');
      const { getStorageProvider } = await import('../storage/StorageProvider.js');
      await deleteByUrls([getStorageProvider().publicUrl(row.localPath)]);
    } catch (e) {
      logger.warn(`[music] goBanR2 ${id}: xoá R2 lỗi ${(e as Error).message}`);
    }
    await prisma.musicTrack.update({ where: { id }, data: { localPath: null, fileSize: null, audioUrl: goc, publicId: null } });
    return 've-youtube';
  }

  // ─── Batch: copy YouTube-thumbnail covers to R2 (admin) ──
  // For tracks whose coverImage is still a YouTube thumbnail URL, download
  // it to R2 and repoint coverImage — makes older downloaded tracks fully
  // self-contained. Idempotent: once a cover is on R2 it no longer matches
  // the filter, so re-running only touches the remaining ones. Sequential
  // to protect the 1G VPS.
  async refreshYoutubeCovers(
    options: { userId?: number; limit?: number } = {},
  ): Promise<{ scanned: number; updated: number; failed: number }> {
    const limit = Math.min(Math.max(1, options.limit ?? 100), 300);
    const rows = await prisma.musicTrack.findMany({
      where: {
        OR: [
          { coverImage: { contains: 'ytimg.com' } },
          { coverImage: { contains: 'ggpht.com' } },
          { coverImage: { contains: 'youtube.com' } },
        ],
      },
      select: { id: true, coverImage: true },
      take: limit,
    });

    const { downloadImageToR2 } = await import('./youtubeAudio.service.js');
    let updated = 0;
    let failed = 0;
    for (const row of rows) {
      if (!row.coverImage) continue;
      try {
        const url = await downloadImageToR2(row.coverImage, { userId: options.userId });
        if (url) {
          await this.updateTrack(row.id, { coverImage: url });
          updated += 1;
        } else {
          failed += 1;
        }
      } catch {
        failed += 1;
      }
    }
    return { scanned: rows.length, updated, failed };
  }

  // ─── Hard delete (admin cleanup) ─────────────────────────
  async hardDeleteTrack(id: number): Promise<void> {
    // Capture the storage references BEFORE we delete the row
    // so we know what to remove from R2 afterwards.
    const track = await prisma.musicTrack.findUnique({ where: { id } });
    if (track) {
      const { deleteByUrls } = await import('../storage/uploadService.js');
      const urls: Array<string | null | undefined> = [track.coverImage];
      // Only the audio row is deletable on R2 — the localPath
      // might be a remote (YouTube) URL, in which case
      // deleteByUrl is a no-op.
      if (track.localPath && !track.localPath.startsWith('http')) {
        // The track's localPath stores the bucket key, not a
        // URL. Build the canonical public URL so deleteByUrls
        // can extract the key.
        const { getStorageProvider } = await import('../storage/StorageProvider.js');
        urls.push(getStorageProvider().publicUrl(track.localPath));
      }
      await deleteByUrls(urls);
    }
    await prisma.musicTrack.delete({ where: { id } });
  }

  // ─── GET /playlists ──────────────────────────────────────
  async getPlaylists(userId?: number): Promise<unknown[]> {
    // 05/10/2026: + playlist RIÊNG TƯ được chia sẻ cho người này.
    const where = userId
      ? { OR: [{ userId }, { isPublic: true }, { shares: { some: { userId } } }] }
      : { isPublic: true };

    return prisma.musicPlaylist.findMany({
      where,
      include: {
        user: {
          select: { id: true, username: true, avatarUrl: true },
        },
        tracks: {
          include: { track: true },
          orderBy: { position: 'asc' },
          take: 5,
        },
        _count: { select: { tracks: true, shares: true } },
      },
      orderBy: { createdAt: 'desc' },
    });
  }

  // ─── Quyền riêng tư playlist (05/10/2026) ─────────────────
  /** Xem được khi: công khai · là chủ · được chia sẻ · admin. */
  async coTheXemPlaylist(p: { id: number; userId: number | null; isPublic: boolean }, userId?: number, laAdmin = false): Promise<boolean> {
    if (p.isPublic || laAdmin) return true;
    if (!userId) return false;
    if (p.userId === userId) return true;
    return (await prisma.musicPlaylistShare.count({ where: { playlistId: p.id, userId } })) > 0;
  }
  async danhSachChiaSe(playlistId: number) {
    const rows = await prisma.musicPlaylistShare.findMany({ where: { playlistId }, orderBy: { createdAt: 'asc' } });
    if (!rows.length) return [];
    const users = await prisma.user.findMany({ where: { id: { in: rows.map((r) => r.userId) } }, select: { id: true, username: true, fullName: true, avatarUrl: true } });
    return users;
  }
  /** Ghi đè danh sách người được chia sẻ (tối đa 50). Có người ⇒ playlist thành riêng tư (chế độ "chia sẻ"). */
  async datChiaSe(playlistId: number, ownerId: number | null, userIds: number[]) {
    const ds = [...new Set(userIds.filter((x) => Number.isInteger(x) && x > 0 && x !== ownerId))].slice(0, 50);
    const coThat = ds.length ? (await prisma.user.findMany({ where: { id: { in: ds } }, select: { id: true } })).map((u) => u.id) : [];
    await prisma.$transaction([
      prisma.musicPlaylistShare.deleteMany({ where: { playlistId, userId: { notIn: coThat } } }),
      ...coThat.map((userId) => prisma.musicPlaylistShare.upsert({ where: { uk_playlist_share: { playlistId, userId } }, create: { playlistId, userId }, update: {} })),
      ...(coThat.length ? [prisma.musicPlaylist.update({ where: { id: playlistId }, data: { isPublic: false } })] : []),
    ]);
    return this.danhSachChiaSe(playlistId);
  }

  // ─── GET /playlists/:id ──────────────────────────────────
  async getPlaylistById(id: number): Promise<unknown> {
    return prisma.musicPlaylist.findUnique({
      where: { id },
      include: {
        user: {
          select: { id: true, username: true, avatarUrl: true },
        },
        tracks: {
          include: { track: true },
          orderBy: { position: 'asc' },
        },
      },
    });
  }

  // ─── POST /playlists ──────────────────────────────────────
  async createPlaylist(data: {
    name: string;
    description?: string;
    coverUrl?: string;
    userId?: number;
    isPublic?: boolean;
  }): Promise<unknown> {
    return prisma.musicPlaylist.create({
      data: {
        name: data.name,
        description: data.description,
        coverUrl: data.coverUrl,
        userId: data.userId,
        isPublic: data.isPublic ?? true,
      },
      include: {
        user: {
          select: { id: true, username: true, avatarUrl: true },
        },
        _count: {
          select: { tracks: true },
        },
      },
    });
  }

  // ─── PUT /playlists/:id ──────────────────────────────────
  async updatePlaylist(
    id: number,
    data: {
      name?: string;
      description?: string;
      coverUrl?: string;
      isPublic?: boolean;
    },
  ): Promise<unknown> {
    return prisma.musicPlaylist.update({
      where: { id },
      data,
      include: {
        user: { select: { id: true, username: true, avatarUrl: true } },
        _count: { select: { tracks: true } },
      },
    });
  }

  // ─── DELETE /playlists/:id ───────────────────────────────
  async deletePlaylist(id: number): Promise<void> {
    await prisma.musicPlaylist.delete({ where: { id } });
  }

  // ─── POST /playlists/:id/tracks ──────────────────────────
  async addTrackToPlaylist(
    playlistId: number,
    trackId: number,
  ): Promise<unknown> {
    // Verify both exist
    await Promise.all([
      prisma.musicPlaylist.findUnique({ where: { id: playlistId } }),
      prisma.musicTrack.findUnique({ where: { id: trackId, active: true } }),
    ]);

    // Get current max position
    const maxPos = await prisma.musicPlaylistTrack.aggregate({
      where: { playlistId },
      _max: { position: true },
    });

    return prisma.musicPlaylistTrack.create({
      data: {
        playlistId,
        trackId,
        position: (maxPos._max.position ?? -1) + 1,
      },
    });
  }

  // ─── DELETE /playlists/:id/tracks/:trackId ──────────────
  async removeTrackFromPlaylist(
    playlistId: number,
    trackId: number,
  ): Promise<void> {
    await prisma.musicPlaylistTrack.delete({
      where: {
        playlistId_trackId: { playlistId, trackId },
      },
    });
  }

  // ─── PUT /playlists/:id/tracks/reorder ──────────────────
  async reorderPlaylistTracks(
    playlistId: number,
    trackIds: number[],
  ): Promise<void> {
    await Promise.all(
      trackIds.map((trackId, index) =>
        prisma.musicPlaylistTrack.update({
          where: {
            playlistId_trackId: { playlistId, trackId },
          },
          data: { position: index },
        }),
      ),
    );
  }

  // ─── Batch create tracks (admin) ─────────────────────────
  async batchCreateTracks(
    tracks: Array<{
      title: string;
      artist: string;
      localPath?: string;
      audioUrl?: string;
      coverImage?: string;
      durationSeconds?: number;
      fileSize?: number;
    }>,
  ): Promise<unknown> {
    return prisma.$transaction(
      tracks.map((t) =>
        prisma.musicTrack.create({
          data: { ...t, active: true },
        }),
      ),
    );
  }
}

export const musicService = new MusicService();
