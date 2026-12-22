/**
 * Bài có video không, và video MÌNH LÀM dài bao nhiêu (WEB-30; số thật từ 22/12/2026).
 *
 * Luật của chủ web: tính bài giảng giọng Việt (`videoUrlVi`) + video tiếng Anh tự quay (`videoUrlEn`). YouTube là video
 * tham khảo, KHÔNG cộng. Bài có cả hai thì cộng cả hai; một tệp gắn cho nhiều bài trong cùng khoá/chương chỉ tính một lần.
 *
 * Số lấy từ `lesson_details.video_{vi,en}_seconds` (ffprobe lúc gắn video, hoặc lúc admin tải lên) — null = CHƯA ĐO, không
 * đoán. KHÔNG đọc `lessons.video_duration_seconds` để tính: cột đó từng do trình phát của người xem ghi, lẫn số của YouTube
 * (bài 9 phút ghi 12 giờ). Nay cột chỉ là bản chép của `giayTin` cho nơi đọc thẳng cột (scripts/thoi-luong-seed.mjs giữ khớp).
 */
import { Prisma } from '@prisma/client';
import { prisma } from '../../config/database.js';

export interface BaiVideo {
  videoUrl?: string | null;
  details?: {
    videoUrl?: string | null; videoUrlVi?: string | null; videoUrlEn?: string | null; videoUrlYt?: string | null;
    videoViSeconds?: number | null; videoEnSeconds?: number | null;
  } | null;
}

export interface TongThoiLuong {
  /** Tổng phần ĐÃ đo = giayVi + giayEn. */
  giay: number;
  giayVi: number;
  giayEn: number;
  /** Số video mình làm (tệp khác nhau) và số video đã đo. Bằng nhau ⇒ tổng là đủ. */
  soVideo: number;
  soDaDo: number;
}

const laYouTube = (u?: string | null) => /youtu\.?be/i.test(u ?? '');

export function coVideo(b: BaiVideo): boolean {
  const d = b.details;
  return Boolean(b.videoUrl || d?.videoUrl || d?.videoUrlVi || d?.videoUrlEn || d?.videoUrlYt);
}

/** Video mình làm của một bài. Bài đời cũ chỉ có `videoUrl` (không phải YouTube) ⇒ coi là bài giảng giọng Việt. */
function videoRieng(b: BaiVideo): Array<{ loai: 'VI' | 'EN'; url: string; giay: number }> {
  const d = b.details;
  const en = d?.videoUrlEn || null;
  const cu = d?.videoUrl || b.videoUrl || null;
  const vi = d?.videoUrlVi || (cu !== en ? cu : null);
  const ra: Array<{ loai: 'VI' | 'EN'; url: string; giay: number }> = [];
  if (vi && !laYouTube(vi)) ra.push({ loai: 'VI', url: vi, giay: Math.max(0, d?.videoViSeconds ?? 0) });
  if (en && !laYouTube(en)) ra.push({ loai: 'EN', url: en, giay: Math.max(0, d?.videoEnSeconds ?? 0) });
  return ra;
}

/** Số giây video mình làm của bài (Việt + Anh), phần chưa đo tính 0. */
export const giayTin = (b: BaiVideo): number => videoRieng(b).reduce((t, v) => t + v.giay, 0);

/** Phần tiếng Anh tự quay trong `giayTin` — để ghi tách. */
export const giayTiengAnh = (b: BaiVideo): number => videoRieng(b).reduce((t, v) => t + (v.loai === 'EN' ? v.giay : 0), 0);

/** Bài chỉ có YouTube ⇒ "Video tham khảo", không vào tổng giờ. */
export const chiThamKhao = (b: BaiVideo): boolean => coVideo(b) && videoRieng(b).length === 0;

export function tongThoiLuong(bai: readonly BaiVideo[]): TongThoiLuong {
  const tep = new Map<string, { loai: 'VI' | 'EN'; giay: number }>();
  for (const b of bai) {
    for (const v of videoRieng(b)) {
      const k = `${v.loai} ${v.url}`;
      tep.set(k, { loai: v.loai, giay: Math.max(v.giay, tep.get(k)?.giay ?? 0) });
    }
  }
  const kq: TongThoiLuong = { giay: 0, giayVi: 0, giayEn: 0, soVideo: tep.size, soDaDo: 0 };
  for (const { loai, giay } of tep.values()) {
    if (!giay) continue;
    kq.giay += giay;
    kq.soDaDo++;
    if (loai === 'EN') kq.giayEn += giay; else kq.giayVi += giay;
  }
  return kq;
}

/** `tongThoiLuong` cho cả danh sách khoá bằng MỘT truy vấn gộp (chỉ bài đã xuất bản). Khoá vắng ⇒ không có video mình làm. */
export async function tongThoiLuongTheoKhoa(courseIds: number[]): Promise<Map<number, TongThoiLuong>> {
  if (!courseIds.length) return new Map();
  const rows = await prisma.$queryRaw<Array<{ courseId: number; giayVi: number; giayEn: number; soVideo: number; soDaDo: number }>>`
    WITH tep AS (
      SELECT cs.course_id, v.loai, v.url, MAX(GREATEST(v.giay, 0)) AS giay
      FROM lessons l
      JOIN course_sections cs ON cs.id = l.section_id
      LEFT JOIN lesson_details d ON d.lesson_id = l.id
      CROSS JOIN LATERAL (SELECT NULLIF(d.video_url_en, '') AS en, COALESCE(NULLIF(d.video_url, ''), NULLIF(l.video_url, '')) AS cu) x
      CROSS JOIN LATERAL (VALUES
        ('VI', COALESCE(NULLIF(d.video_url_vi, ''), CASE WHEN x.cu IS DISTINCT FROM x.en THEN x.cu END), COALESCE(d.video_vi_seconds, 0)),
        ('EN', x.en, COALESCE(d.video_en_seconds, 0))
      ) AS v(loai, url, giay)
      WHERE l.is_published = true AND l.lesson_type <> 'TOOLKIT' -- video Bộ công cụ dùng chung mọi khoá, không phải giờ học của khoá
        AND cs.course_id IN (${Prisma.join(courseIds)})
        AND v.url IS NOT NULL AND v.url !~* 'youtu[.]?be'
      GROUP BY 1, 2, 3
    )
    SELECT course_id AS "courseId",
           COALESCE(SUM(giay) FILTER (WHERE loai = 'VI'), 0)::int AS "giayVi",
           COALESCE(SUM(giay) FILTER (WHERE loai = 'EN'), 0)::int AS "giayEn",
           COUNT(*)::int AS "soVideo",
           (COUNT(*) FILTER (WHERE giay > 0))::int AS "soDaDo"
    FROM tep GROUP BY 1`;
  return new Map(rows.map((r) => [r.courseId, {
    giay: r.giayVi + r.giayEn, giayVi: r.giayVi, giayEn: r.giayEn, soVideo: r.soVideo, soDaDo: r.soDaDo,
  }]));
}

/**
 * Chốt lại số giây sau khi admin sửa bài: link nào ĐỔI so với `truoc` thì số cũ bị bỏ (là của tệp khác); `nhapTay` chỉ dùng
 * khi bài có đúng một video chưa đo và số gõ vào khác số đang hiện trên form. Cột của bài = Việt + Anh.
 */
export async function chotThoiLuong(lessonId: number, truoc?: BaiVideo | null, nhapTay?: number): Promise<number> {
  const bai = await prisma.lesson.findUnique({ where: { id: lessonId }, include: { details: true } });
  if (!bai) return 0;
  const cu = truoc ? new Map(videoRieng(truoc).map((v) => [v.loai, v])) : null;
  const co = videoRieng(bai).map((v) => (cu && cu.get(v.loai)?.url !== v.url ? { ...v, giay: 0 } : v));
  const go = Math.round(Number(nhapTay));
  if (co.length === 1 && !co[0]!.giay && go > 0 && go <= 24 * 3600 && go !== (truoc ? giayTin(truoc) : 0)) co[0]!.giay = go;
  const so = (loai: 'VI' | 'EN') => co.find((v) => v.loai === loai)?.giay || null;
  const tong = co.reduce((t, v) => t + v.giay, 0);
  if (bai.details && (bai.details.videoViSeconds !== so('VI') || bai.details.videoEnSeconds !== so('EN'))) {
    await prisma.lessonDetail.update({ where: { lessonId }, data: { videoViSeconds: so('VI'), videoEnSeconds: so('EN') } });
  }
  if (bai.videoDurationSeconds !== tong) await prisma.lesson.update({ where: { id: lessonId }, data: { videoDurationSeconds: tong } });
  return tong;
}
