/**
 * Hoa văn chống sao chép sinh từ mã (bản TypeScript của Mau-chung-chi/hoa-van.mjs, cùng thuật toán). Cùng mã ra cùng hoa
 * văn. Trả danh sách hình để vừa vẽ ra SVG/ảnh vừa vẽ thẳng vào PDF dạng nét.
 */
import { netChu, rong } from './phong.js';

export const MUC = {
  xanh: ['#1b5a52', '#b0783a'], lam: ['#24477a', '#a8763a'], tim: ['#4b3a78', '#a8763a'],
  nau: ['#7a3b22', '#3f6b5e'], den: ['#2b2f36', '#a8763a'],
} as const;
export type Muc = keyof typeof MUC;
export interface HinhVe { d: string; net?: string; day?: number; to?: string; mo?: number }

/** FNV-1a + mulberry32. */
function hat(ma: string): () => number {
  let h = 2166136261;
  for (const c of ma) { h ^= c.codePointAt(0)!; h = Math.imul(h, 16777619); }
  return () => { h = (h + 0x6d2b79f5) | 0; let t = Math.imul(h ^ (h >>> 15), 1 | h); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; };
}
const f = (x: number) => Math.round(x * 10) / 10;
const duong = (P: number[][], kin = false) => 'M' + P.map((p) => `${f(p[0]!)} ${f(p[1]!)}`).join('L') + (kin ? 'Z' : '');

function hoa(cx: number, cy: number, R: number, n: number, m: number, b: number, c: number, lop: number, buoc: number): string {
  let D = '';
  for (let i = 0; i < lop; i++) {
    const P: number[][] = []; const ph = (i / lop) * Math.PI * 2;
    for (let k = 0; k < buoc; k++) { const t = (k / buoc) * Math.PI * 2; const r = R * (1 - b - c + b * Math.cos(n * t + ph) + c * Math.cos(m * t - ph)); P.push([cx + r * Math.cos(t), cy + r * Math.sin(t)]); }
    D += duong(P, true);
  }
  return D;
}
function dai(x0: number, y0: number, x1: number, y1: number, day: number, song: number, nhip: number, lop: number): string {
  const L = Math.hypot(x1 - x0, y1 - y0); const ux = (x1 - x0) / L; const uy = (y1 - y0) / L; const N = Math.round(L / 3.2); let D = '';
  for (let i = 0; i < lop; i++) {
    const P: number[][] = []; const ph = (i / lop) * Math.PI * 2;
    for (let k = 0; k <= N; k++) { const s = k / N; const a = (day / 2) * (0.62 + 0.38 * Math.cos(s * nhip * Math.PI * 2)) * Math.sin(s * song * Math.PI * 2 + ph); P.push([x0 + ux * s * L - uy * a, y0 + uy * s * L + ux * a]); }
    D += duong(P);
  }
  return D;
}
const tron = (x: number, y: number, r: number) => `M${x - r} ${y}A${r} ${r} 0 1 0 ${x + r} ${y}A${r} ${r} 0 1 0 ${x - r} ${y}Z`;

export const W = 1485;
export const H = 1050;

export function hoaVan(ma: string, { muc = 'xanh', kieu = 'dam' }: { muc?: Muc; kieu?: 'dam' | 'nhat' } = {}): HinhVe[] {
  const r = hat(ma); const ng = (a: number, b: number) => a + Math.floor(r() * (b - a + 1));
  const [A, B] = MUC[muc]; const dam = kieu === 'dam'; const o: HinhVe[] = [];
  const m = 58; const d = dam ? 46 : 22; const s1 = ng(20, 30); const nh = ng(5, 9); const n = ng(7, 13); const k = n + ng(3, 9); const g = ng(6, 10);
  const x0 = m; const y0 = m; const x1 = W - m; const y1 = H - m;
  const sD = Math.round(s1 * (y1 - y0) / (x1 - x0)); const nD = Math.max(3, Math.round(nh * 0.7)); const lop = dam ? 9 : 4;
  o.push({ d: hoa(W / 2, H / 2, 420, n, k, 0.2, 0.13, dam ? 16 : 9, 720), net: A, day: 0.8, mo: dam ? 0.17 : 0.12 });
  if (dam) o.push({ d: hoa(W / 2, H / 2, 640, g, g * 2 + 1, 0.12, 0.2, 10, 720), net: B, day: 0.7, mo: 0.13 });
  o.push({ d: dai(x0, y0, x1, y0, d, s1, nh, lop) + dai(x0, y1, x1, y1, d, s1, nh, lop) + dai(x0, y0, x0, y1, d, sD, nD, lop) + dai(x1, y0, x1, y1, d, sD, nD, lop), net: A, day: dam ? 1.05 : 0.9, mo: 0.9 });
  const kh = (q: number, day: number, net: string, mo: number) => o.push({ d: `M${q} ${q}L${W - q} ${q}L${W - q} ${H - q}L${q} ${H - q}Z`, net, day, mo });
  kh(m - d / 2 - 6, 2.4, A, 1); kh(m + d / 2 + 6, 1.3, A, 1); kh(m + d / 2 + 13, 0.8, B, 0.9);
  if (dam) for (const [x, y] of [[x0, y0], [x1, y0], [x0, y1], [x1, y1]] as const) {
    o.push({ d: tron(x, y, 53), to: '#f7f2e6' }, { d: hoa(x, y, 52, g, g + 3, 0.2, 0.14, 10, 260), net: B, day: 0.9 }, { d: tron(x, y, 53), net: A, day: 1.8 });
  }
  // Chữ siêu nhỏ: nhìn xa như một nét kẻ. Lặp tới khi đầy dòng, không cắt giữa chữ.
  const q = m + d / 2 + 24; const cum = `CUONGTHAI.COM ${ma}`;
  const lan = Math.max(1, Math.floor((W - 2 * q) / (rong(cum, 'thuong', 5.2) + 1.4)));
  const buoc = (W - 2 * q) / lan; const dan = (buoc - rong(cum, 'thuong', 5.2) - 1.4) / cum.length / 5.2; // giãn chữ cho kín đều
  for (const y of [q, H - q + 4]) { let D = ''; for (let i = 0; i < lan; i++) D += netChu(cum, 'thuong', 5.2, q + i * buoc, y, dan); o.push({ d: D, to: A, mo: 0.75 }); }
  return o;
}

export const raSvg = (ds: HinhVe[]): string => ds.map((h) =>
  `<path d="${h.d}" fill="${h.to ?? 'none'}"${h.net ? ` stroke="${h.net}" stroke-width="${h.day}" stroke-linejoin="round"` : ''}${h.mo != null && h.mo < 1 ? ` opacity="${h.mo}"` : ''}/>`).join('');
