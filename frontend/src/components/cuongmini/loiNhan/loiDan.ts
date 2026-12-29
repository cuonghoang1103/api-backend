/**
 * LỜI DẪN của CuongMini trong khoá ngoại ngữ (30/12/2026, CMDAN3012): mở khoá thì nhắc hôm nay học gì, xong một phần thì chỉ phần kế, được nửa buổi thì rủ nghỉ.
 * Chỉ lên tiếng đúng ba lúc ấy; đang đọc hay làm bài vẫn im. Thuần, có test (loiDan.test.ts). Câu nói và động tác nằm ở cuongmini/phanUng.
 */
import type { ViecHoc } from '../gan/baoHoc';

/** [tiếng Việt, tiếng Anh]: chữ của CuongMini theo Cài đặt → CuongMini. */
export type Loi = readonly [vi: string, en: string];
export interface Phan { id: string; title: string; minutes?: number }

/** Tên bài để đọc bằng mắt: bỏ dấu soạn thảo, giữ chữ Hán của `{漢字|かな}`; dài quá thì cắt ở ranh giới từ. */
export function tenGon(t: string, dai = 56): string {
  const s = t.replace(/\{([^{}|]+)\|[^{}]*\}/g, '$1').replace(/\*\*/g, '').replace(/\s+/g, ' ').trim(); if (s.length <= dai) return s;
  const c = s.slice(0, dai - 1); const k = c.lastIndexOf(' '); return `${(k > dai * 0.5 ? c.slice(0, k) : c).replace(/[\s·:,;–—-]+$/, '')}…`;
}
const phut = (p: Phan): Loi => (p.minutes ? [`, khoảng ${p.minutes} phút`, `, about ${p.minutes} min`] : ['', '']);

/** Mở khoá. `buoi` là tên buổi ("Ngày 1"); hết bài thì rủ ôn lại. */
export function loiMoKhoa(tiep: Phan | null, buoi: string): Loi {
  if (!tiep) return ['Bạn đã học hết khoá này. Ôn lại phần nào cũng được.', 'You finished this course. Review any part you like.'];
  const t = tenGon(tiep.title), [v, e] = phut(tiep), b = buoi ? `${buoi}, ` : ''; return [`Hôm nay học: ${b}${t}${v}.`, `Today: ${b}${t}${e}.`];
}

/**
 * Vừa xong phần `id`. `cacPhan` là các phần đã mở của buổi theo thứ tự, `done` là sổ TRƯỚC khi ghi phần này.
 * Trọn buổi ⇒ 'xongChuong'. Vừa qua nửa buổi (buổi từ bốn phần) ⇒ `nghi`: rủ nghỉ thay cho lời khen thường, nếu lâu rồi chưa rủ.
 */
export function loiXongPhan(o: { cacPhan: readonly Phan[]; id: string; done: readonly string[]; buoi: string; buoiSau: string | null }): { viec: Extract<ViecHoc, 'xong' | 'xongChuong'>; nghi: boolean; keo: Loi | undefined } {
  const co = new Set(o.done).add(o.id), n = o.cacPhan.length, xong = o.cacPhan.filter((p) => co.has(p.id)).length, i = o.cacPhan.findIndex((p) => p.id === o.id);
  if (i < 0) return { viec: 'xong', nghi: false, keo: undefined };
  if (xong === n) return { viec: n > 1 ? 'xongChuong' : 'xong', nghi: false, keo: o.buoiSau ? [`Xong trọn ${o.buoi}. Lần tới: ${o.buoiSau}.`, `${o.buoi} complete. Up next: ${o.buoiSau}.`] : [`Xong trọn ${o.buoi}, buổi cuối của khoá!`, `${o.buoi} complete, the last one in the course!`] };
  const sau = [...o.cacPhan.slice(i + 1), ...o.cacPhan.slice(0, i)].find((p) => !co.has(p.id))!, t = tenGon(sau.title), [v, e] = phut(sau), nghi = n >= 4 && xong === Math.ceil(n / 2);
  return { viec: 'xong', nghi, keo: nghi ? [`Được nửa buổi rồi, còn ${n - xong} phần. Tiếp theo: ${t}${v}.`, `Halfway there, ${n - xong} to go. Next: ${t}${e}.`] : [`Tiếp theo: ${t}${v}.`, `Next: ${t}${e}.`] };
}
