/** Con số của /ct-courses từ API công khai — thuần, có test. Thiếu dữ liệu nào thì bỏ ô đó. */
import type { AppSite } from '@/components/appsite/types';

const so = (v: unknown): number | null => (typeof v === 'number' && Number.isFinite(v) && v > 0 ? v : null);

/** `ct` = GET /courses/chuong-trinh (cùng số với hero /courses) · `cl` = GET /code-lab/stats (cùng số với /code-lab). */
export function conSoTuApi(ct: unknown, cl: unknown, nn: 'vi' | 'en'): AppSite['conSo'] {
  const tong = ((ct ?? {}) as { tong?: { khoa?: unknown; bai?: unknown } }).tong;
  const lab = (cl ?? {}) as { exercises?: unknown; graded?: unknown };
  const o: Array<[number | null, string, string]> = [
    [so(tong?.khoa), 'khoá học xếp theo kỳ', 'courses arranged by term'],
    [so(tong?.bai), 'bài học: video, slide, bài đọc', 'lessons: videos, slides, readings'],
    [so(lab.exercises), 'đề Code Lab', 'Code Lab problems'],
    [so(lab.graded), 'đề Code Lab có máy chấm', 'auto-graded Code Lab problems'],
  ];
  return o.flatMap(([n, vi, en]) => (n === null ? [] : [{ so: n.toLocaleString(nn === 'en' ? 'en-US' : 'vi-VN'), nhan: nn === 'en' ? en : vi }]));
}
