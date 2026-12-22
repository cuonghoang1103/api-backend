/**
 * Vài phép thuần của trang khoá / Academy (KH-08, 10, 12, 13 — 22/12/2026). Test: `npx tsx --test frontend/src/lib/hocNhanh.test.ts`.
 */
import { boDau } from './soDoHoc';

/** Bài thủ tục của môn Academy (hồ sơ môn, cách tính điểm, CLO, giáo trình, kế hoạch buổi, điều kiện qua môn) — không phải bài học. */
export const laDeCuong = (slug: string | null | undefined): boolean => /-flm-(?:0-\d+|quiz-0)(?:-|$)|-dieu-kien-qua-mon$/.test(slug ?? '');

/** Bài học đầu tiên thật sự; môn chỉ có đề cương ⇒ bài đầu. */
export function baiHocDau<T extends { slug?: string | null }>(ds: readonly T[]): T | undefined {
  return ds.find((b) => !laDeCuong(b.slug)) ?? ds[0];
}
/** Chương chỉ gồm bài thủ tục ⇒ hiện thành mục "Đề cương", không đánh số chương. */
export const laChuongDeCuong = (bai: ReadonlyArray<{ slug?: string | null }>): boolean => bai.length > 0 && bai.every((b) => laDeCuong(b.slug));

/** Khoá mở gần nhất đứng đầu; chưa mở bài nào thì xếp sau, theo ngày ghi danh. */
export function xepGanNhat<T extends { lastAccessedAt?: string | null; enrolledAt?: string | null }>(ds: readonly T[]): T[] {
  const so = (x?: string | null) => { const n = x ? Date.parse(x) : NaN; return Number.isFinite(n) ? n : 0; };
  return [...ds].sort((a, b) => so(b.lastAccessedAt) - so(a.lastAccessedAt) || so(b.enrolledAt) - so(a.enrolledAt));
}

export interface MonTim { courseCode?: string | null; title: string; shortDescription?: string | null; slug?: string }
/** Tìm môn: mã, tên Anh và Việt, mô tả ngắn, gợi ý tiếng Việt của môn (COURSE_HINTS). Đúng mã đứng đầu, khớp tên trước mô tả. */
export function timMon<T extends MonTim>(q: string, ds: readonly T[], goiY: Record<string, string>, toiDa = 12): T[] {
  const cum = boDau(q.trim()); if (!cum) return [];
  const tu = cum.split(/\s+/);
  const hang = (m: T) => {
    const ma = boDau(m.courseCode ?? ''); const ten = `${ma} ${boDau(m.title)}`; const viet = boDau((goiY[(m.courseCode ?? '').trim().toUpperCase()] ?? '').split('—')[0]);
    const het = `${ten} ${viet} ${boDau(m.shortDescription ?? '')}`;
    if (!tu.every((t) => het.includes(t))) return -1;
    return ma === cum ? 0 : ma.startsWith(cum) ? 1 : tu.every((t) => ten.includes(t) || viet.includes(t)) ? 2 : 3;
  };
  return ds.map((m) => ({ m, h: hang(m) })).filter((x) => x.h >= 0).sort((a, b) => a.h - b.h || (a.m.courseCode ?? '').localeCompare(b.m.courseCode ?? '')).slice(0, toiDa).map((x) => x.m);
}
