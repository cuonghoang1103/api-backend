/** Hạt rắc quanh con lớn. Sao, tim, nốt nhạc là số liệu cho CSS nên không có vòng lặp JS; pháo giấy là số liệu cho PhaoGiay.tsx. */
import type { KieuHat } from './bang';
export interface Hat { hinh: 'sao' | 'tim' | 'not' | 'khoi'; mau: string; /** px so với tâm, cho cỡ 100 */ x1: number; y1: number; x2: number; y2: number; xoay: number; co: number; tre: number; dai: number }
export const MAU = ['#ff5f8f', '#ffb21a', '#22b8e6', '#8a6cff', '#27c48a', '#ff8a3d']; const HONG = ['#ff5f8f', '#ff86a8', '#ff4778'];
const SO: Record<Exclude<KieuHat, null | 'phao' | 'phaoLon'>, number> = { sao: 11, tim: 11, not: 8, timNhe: 4, khoi: 3 };
const ngauCo = (goc: number) => { let s = (goc * 9301 + 49297) % 233280; return () => { s = (s * 9301 + 49297) % 233280; return s / 233280; }; };
/** `giam` 0..1: máy chậm thì thưa bớt. Ngẫu nhiên có gốc để cùng một lần diễn vẽ lại không đổi. */
export function taoHat(kieu0: KieuHat, goc: number, giam = 1): Hat[] {
  if (!kieu0) return []; const kieu = kieu0 === 'phao' || kieu0 === 'phaoLon' ? 'sao' : kieu0; const r = ngauCo(goc); const n = Math.max(2, Math.round(SO[kieu] * giam));
  return Array.from({ length: n }, (_, i) => {
    if (kieu === 'khoi') return { hinh: 'khoi', mau: 'currentColor', x1: 14 + i * 7, y1: -44, x2: 20 + i * 9 + r() * 8, y2: -82, xoay: 0, co: 9 + r() * 4, tre: i * 0.5, dai: 1.7 } as Hat;
    if (kieu === 'timNhe') { const x = (i % 2 ? 1 : -1) * (34 + r() * 18); return { hinh: 'tim', mau: HONG[i % 3], x1: x, y1: -18 - r() * 12, x2: x * 1.12, y2: -66 - r() * 14, xoay: r() * 30 - 15, co: 11 + r() * 4, tre: 0.25 + i * 0.22, dai: 1.6 }; }
    const g = -Math.PI + (Math.PI * (i + r() * 0.7)) / n; const xa = 58 + r() * 26; const x = Math.cos(g) * xa; const y = Math.sin(g) * xa;
    return { hinh: kieu, mau: kieu === 'tim' ? HONG[i % 3] : MAU[(i * 2 + 1) % 6], x1: x * 0.86, y1: y * 0.9, x2: x * 1.12, y2: y * 1.05 - (kieu === 'sao' ? 4 : 26), xoay: (r() - 0.5) * (kieu === 'sao' ? 200 : 50), co: (kieu === 'not' ? 16 : 12) + r() * 9, tre: 0.06 + r() * 0.42, dai: 1.15 + r() * 0.5 };
  });
}

/** Mảnh giấy: đơn vị là bề ngang con lớn và giây. Bay lên nhanh, sức cản hãm lại, rồi rơi lượn. */
export interface Manh { x0: number; vx: number; vy: number; co: number; mau: number; tron: boolean; quay: number; pha: number; tre: number }
export const SO_MANH = { vua: 40, lon: 60 } as const; export const DAI_PHAO = 1.45; const CAN = 3.4; const RUNG = 0.05; const ROI = 1.25;
export function manhGiay(goc: number, n: number): Manh[] { const r = ngauCo(goc); return Array.from({ length: Math.min(60, Math.max(8, n)) }, (_, i) => { const ben = i % 2 ? 1 : -1; const g = Math.PI / 2 + ben * (0.12 + r() * 0.72); const v = 3.3 + r() * 2.9; return { x0: ben * 0.3, vx: -Math.cos(g) * v, vy: -Math.sin(g) * v, co: 0.044 + r() * 0.034, mau: i % 6, tron: i % 7 === 3, quay: (r() - 0.5) * 18, pha: r() * 6.28, tre: n > 48 && i % 3 === 0 ? 0.22 : r() * 0.05 }; }); }
export function viTri(m: Manh, t0: number): { x: number; y: number; xoay: number; dep: number; mo: number } | null { const t = t0 - m.tre; if (t < 0) return null; const e = (1 - Math.exp(-CAN * t)) / CAN; return { x: m.x0 + m.vx * e + Math.sin(t * 7 + m.pha) * RUNG * t, y: m.vy * e + ROI * t * t * 0.62, xoay: m.pha + m.quay * t, dep: 0.25 + 0.75 * Math.abs(Math.cos(t * 9 + m.pha)), mo: Math.max(0, Math.min(1, (DAI_PHAO - t0) / 0.35)) }; }
