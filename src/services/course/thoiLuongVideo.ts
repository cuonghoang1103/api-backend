/**
 * Bài có video không, và thời lượng video có TIN ĐƯỢC không (WEB-30, 22/12/2026).
 *
 * Cột `lessons.video_duration_seconds` không trả lời được cả hai câu: 2.137/2.523 bài có video mang 0 giây (nên bị gọi
 * là "Bài đọc"), và 29/29 bài đo thử có số > 0 mà phát video riêng kèm bản YouTube đều mang số của bản YouTube
 * (một bài 9 phút ghi 12 giờ). Vì vậy: loại bài đọc từ LIÊN KẾT video; thời lượng chưa chắc thì trả 0, và tổng của
 * chương/khoá chỉ có khi MỌI bài có video đều có số tin được — giao diện ẩn khi 0.
 *
 * Sau khi dọn dữ liệu (đưa số cũ về 0 hoặc điền theo ffprobe — xem scripts/quet-thoi-luong-bai.mjs) thì bật COT_DA_SACH.
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

export const COT_DA_SACH = false;
const TRAN_GIAY = 2 * 3600;

interface BaiVideo {
  videoUrl?: string | null;
  videoDurationSeconds: number;
  details?: {
    videoUrl?: string | null; videoUrlVi?: string | null; videoUrlEn?: string | null; videoUrlYt?: string | null;
    defaultVideoTrack?: string | null;
  } | null;
}

const laYouTube = (u?: string | null) => /youtu\.?be/i.test(u ?? '');

export function coVideo(b: BaiVideo): boolean {
  const d = b.details;
  return Boolean(b.videoUrl || d?.videoUrl || d?.videoUrlVi || d?.videoUrlEn || d?.videoUrlYt);
}

/** Số giây tin được của bài, 0 = không biết. */
export function giayTin(b: BaiVideo): number {
  const giay = b.videoDurationSeconds || 0;
  if (giay <= 0 || COT_DA_SACH) return Math.max(0, giay);
  if (!coVideo(b)) return 0;
  const d = b.details;
  const coYt = Boolean(d?.videoUrlYt) || laYouTube(d?.videoUrl) || laYouTube(b.videoUrl);
  const coRieng = [d?.videoUrlVi, d?.videoUrlEn, d?.videoUrl, b.videoUrl].some((u) => u && !laYouTube(u));
  // Có cả video riêng lẫn YouTube, mặc định phát video riêng ⇒ số trong cột là của YouTube.
  if (coYt && coRieng && (d?.defaultVideoTrack ?? 'VI').toUpperCase() !== 'YT') return 0;
  return coRieng && giay > TRAN_GIAY ? 0 : giay;
}

/** Tổng thời lượng video; 0 khi còn bài có video mà chưa biết dài bao nhiêu. */
export function tongGiayTin(bai: readonly BaiVideo[]): number {
  let tong = 0;
  for (const b of bai) {
    if (!coVideo(b)) continue;
    const g = giayTin(b);
    if (!g) return 0;
    tong += g;
  }
  return tong;
}

/** `tongGiayTin` cho cả danh sách khoá (không kéo nội dung bài). Khoá vắng trong kết quả ⇒ không biết. */
export async function tongGiayTinTheoKhoa(courseIds: number[]): Promise<Map<number, number>> {
  const kq = new Map<number, number>();
  if (!courseIds.length) return kq;
  const rows = await prisma.$queryRaw<Array<BaiVideo['details'] & { courseId: number; lessonVideoUrl: string | null; giay: number }>>`
    SELECT cs.course_id AS "courseId", l.video_url AS "lessonVideoUrl", l.video_duration_seconds AS "giay",
           d.video_url AS "videoUrl", d.video_url_vi AS "videoUrlVi", d.video_url_en AS "videoUrlEn",
           d.video_url_yt AS "videoUrlYt", d.default_video_track AS "defaultVideoTrack"
    FROM lessons l
    JOIN course_sections cs ON cs.id = l.section_id
    LEFT JOIN lesson_details d ON d.lesson_id = l.id
    WHERE l.is_published = true AND cs.course_id IN (${Prisma.join(courseIds)})
      AND COALESCE(l.video_url, d.video_url, d.video_url_vi, d.video_url_en, d.video_url_yt) IS NOT NULL`;
  const theoKhoa = new Map<number, BaiVideo[]>();
  for (const r of rows) {
    const ds = theoKhoa.get(Number(r.courseId)) ?? [];
    ds.push({ videoUrl: r.lessonVideoUrl, videoDurationSeconds: Number(r.giay), details: r });
    theoKhoa.set(Number(r.courseId), ds);
  }
  for (const [id, ds] of theoKhoa) kq.set(id, tongGiayTin(ds));
  return kq;
}
