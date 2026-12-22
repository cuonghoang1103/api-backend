/**
 * "Sắc lại chữ cũ": ôn từ của những bài đã học phần Từ vựng, giãn cách 1 · 2 · 4 · 8 · 15 · 30 ngày. Hàm THUẦN + đọc/ghi máy.
 * Lưu riêng ở `<khoá>:on-chu` trên máy này; không đụng tiến độ, điểm, lịch.
 */
import type { Course } from '@/components/sach-hoc/course';

export const GIAN = [1, 2, 4, 8, 15, 30];
export type OChu = { /** Nấc giãn cách đã qua (0 = vừa quên / chưa ôn). */ nac: number; /** Ngày tới lượt, YYYY-MM-DD. */ han: string };
export type KhoOn = Record<string, OChu>;
export type TuOn = { w: string; ipa: string; vi: string };

export function congNgay(iso: string, n: number): string {
  const [y, m, d] = iso.split('-').map(Number);
  const x = new Date(Date.UTC(y, m - 1, d + n));
  return x.toISOString().slice(0, 10);
}

/** Từ của các bài đã đánh dấu học xong phần Từ vựng. */
export function tuDaHoc(course: Course, done: readonly string[]): TuOn[] {
  const co = new Set<string>();
  return course.days.flatMap((d) => {
    const tv = d.lessons.filter((l) => l.kind === 'vocab');
    if (!tv.length || !tv.every((l) => done.includes(l.id))) return [];
    return course.summary(d).vocab.filter((v) => !co.has(v.w) && co.add(v.w)).map(({ w, ipa, vi }) => ({ w, ipa, vi }));
  });
}

/** Tới lượt hôm nay: chữ hẹn lâu nhất trước, rồi tới chữ chưa ôn lần nào theo thứ tự bài. */
export function toiLuot(ds: readonly TuOn[], kho: KhoOn, homNay: string): TuOn[] {
  return ds
    .map((t, i) => ({ t, i, han: kho[t.w]?.han ?? '' }))
    .filter((x) => x.han <= homNay)
    .sort((a, b) => (a.han || '9999').localeCompare(b.han || '9999') || a.i - b.i)
    .map((x) => x.t);
}

/** Nhớ ⇒ lên một nấc; quên ⇒ về đầu, mai gặp lại. */
export function chamOn(kho: KhoOn, w: string, nho: boolean, homNay: string): KhoOn {
  const nac = nho ? Math.min(GIAN.length, (kho[w]?.nac ?? 0) + 1) : 0;
  return { ...kho, [w]: { nac, han: congNgay(homNay, nac ? GIAN[nac - 1] : 1) } };
}

const khoa = (storageKey: string) => `${storageKey}:on-chu`;
export function docKho(storageKey: string): KhoOn {
  try {
    const v = JSON.parse(localStorage.getItem(khoa(storageKey)) || '{}') as unknown;
    if (!v || typeof v !== 'object' || Array.isArray(v)) return {};
    return Object.fromEntries(Object.entries(v as KhoOn).filter(([, o]) => typeof o?.nac === 'number' && /^\d{4}-\d\d-\d\d$/.test(o?.han)));
  } catch { return {}; }
}
export function ghiKho(storageKey: string, kho: KhoOn) { try { localStorage.setItem(khoa(storageKey), JSON.stringify(kho)); } catch { /* chế độ riêng tư */ } }
