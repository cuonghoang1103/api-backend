/**
 * Vẽ đống cánh hoa, lá, kẹo trên mép khung, và quả lăn, con vật khi hai quả gộp lại. Dùng chung bộ tính của tuyết (tuyetDong.ts): cùng một dải độ cao,
 * chỉ khác cách vẽ. Mỗi chỗ trên dải có một hình cố định; độ cao vượt qua chỗ đó thì hình hiện ra, nên đống dày lên từng cánh một.
 */
import { DX, TAU, nenThanh, ngau, type BoTuyet, type Cau, type Thanh } from './tuyetDong';
import { BANG, biNgo, dat, hinh, layHinh, liXi, type Hinh } from './hinhVat';

type C = CanvasRenderingContext2D;
export type ConVat = 'chim' | 'liXi' | 'nhim' | 'biNgo';
export interface VatLieu { id: string; hinh: readonly Hinh[]; /** cỡ hình trên đống, px */ co: number; /** màu nền dưới đống cao */ nen: readonly [toi: string, sang: string]; /** quả lăn: bó hình hay bí ngô */ cau: 'bo' | 'biNgo'; con: ConVat }
export const VAT_LIEU: Record<'dao' | 'tet' | 'la' | 'maQuai', VatLieu> = {
  dao: { id: 'dao', hinh: BANG.dao, co: 9.5, nen: ['#c96d8c', '#f3a9bf'], cau: 'bo', con: 'chim' },
  tet: { id: 'tet', hinh: BANG.tet, co: 10, nen: ['#c48a24', '#f2c45a'], cau: 'bo', con: 'liXi' },
  la: { id: 'la', hinh: BANG.la, co: 12.5, nen: ['#8f4a1c', '#c9803a'], cau: 'bo', con: 'nhim' },
  maQuai: { id: 'maQuai', hinh: BANG.maQuai, co: 12, nen: ['#6e3a1e', '#a8632f'], cau: 'biNgo', con: 'biNgo' },
};

/** Vẽ phần đống từ cột a tới cột b. Toạ độ thật của thanh; nơi gọi đã dời gốc và cắt vùng. */
export function veDongVat(c: C, t: Thanh, v: VatLieu, toi: boolean, a = 0, b = t.h.length - 1) {
  const n = t.h.length, B = v.co * 0.6, T = v.co * 0.42, u0 = Math.max(0, Math.floor((a * DX - v.co) / B)), u1 = Math.ceil((b * DX + v.co) / B); let dinh = 0; for (let i = Math.max(0, a - 3); i <= Math.min(n - 1, b + 3); i++) dinh = Math.max(dinh, t.h[i]);
  const cao = (u: number) => t.h[Math.max(0, Math.min(n - 1, Math.floor(u / DX)))];
  if (dinh > v.co * 1.6) for (let i = Math.max(0, a - 4), mo = -1; i <= Math.min(n - 1, b + 4) + 1; i++) { // nền dưới chỗ đống cao, thụt vào trong để không lộ mép
    const du = i <= Math.min(n - 1, b + 4) && t.h[i] > v.co * 1.2; if (du && mo < 0) mo = i; if (du || mo < 0) continue;
    const u = (k: number) => (k + 0.5) * DX, y = (k: number) => t.y + nenThanh(t, u(k)); c.beginPath(); c.moveTo(t.x + u(mo), y(mo)); for (let k = mo; k < i; k++) c.lineTo(t.x + u(k), y(k) - t.h[k] + v.co * 0.85); c.lineTo(t.x + u(i - 1), y(i - 1)); c.closePath(); c.fillStyle = v.nen[toi ? 0 : 1]; c.fill(); mo = -1;
  }
  for (let l = 0; l * T < dinh; l++) for (let k = u0; k <= u1; k++) {
    const s = l * 997 + k + t.hat * 13, u = (k + 0.5 + (l % 2) * 0.5) * B + (ngau(s, 1) - 0.5) * B * 0.9, h = l * T + ngau(s, 2) * T * 1.4 + 0.5; if (u < 2 || u > t.w - 2 || h > cao(u)) continue;
    dat(c, layHinh(v.hinh, Math.floor(ngau(s, 3) * 97), v.co), t.x + u, t.y + nenThanh(t, u) - h - v.co * 0.12, v.co * (0.85 + 0.3 * ngau(s, 4)), ngau(s, 5) * TAU, 0.62 + 0.38 * ngau(s, 6));
  }
}
function bo(c: C, x: number, y: number, r: number, hat: number, goc: number, v: VatLieu, toi: boolean) {
  c.fillStyle = v.nen[toi ? 0 : 1]; c.beginPath(); c.arc(x, y, r * 0.8, 0, TAU); c.fill(); const co = Math.min(v.co * 1.15, r * 1.25);
  for (const [vong, d] of [[Math.max(5, Math.round((r * 5) / co)), 0.72], [Math.max(3, Math.round((r * 2.6) / co)), 0.36], [1, 0]] as const) for (let i = 0; i < vong; i++) { const a = goc + (i * TAU) / vong + d * 3, s = hat + i * 7 + Math.round(d * 100); dat(c, layHinh(v.hinh, Math.floor(ngau(s, 3) * 97), v.co), x + Math.cos(a) * r * d, y + Math.sin(a) * r * d, co * (0.85 + 0.3 * ngau(s, 4)), a + ngau(s, 5) * 2, 0.75 + 0.25 * ngau(s, 6)); }
}
const qua = (c: C, x: number, y: number, r: number, hat: number, goc: number, v: VatLieu, toi: boolean) => { if (v.cau === 'biNgo' && r > 4) dat(c, hinh('biNgo', 40, biNgo(true)), x, y - r * 0.02, r * 2.34, goc); else bo(c, x, y, r, hat, goc, v, toi); };

const mat = (c: C, x: number, y: number, r: number, nham: boolean) => { if (nham) { c.strokeStyle = '#2a1c18'; c.lineWidth = Math.max(1, r * 0.7); c.beginPath(); c.arc(x, y + r * 0.5, r, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); return; } c.fillStyle = '#2a1c18'; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); c.fillStyle = '#fff'; c.beginPath(); c.arc(x - r * 0.3, y - r * 0.35, r * 0.36, 0, TAU); c.fill(); };
/** Hai quả gộp lại thành một con. (x, y) = chỗ chân chạm đống; bấm vào thì chào. */
function conVat(c: C, x: number, y: number, o: Cau, v: VatLieu, t: number) {
  const r = o.r, vay = o.vay > 0, nh = vay ? Math.abs(Math.sin(t * 7)) * r * 0.35 : 0, nham = vay && t % 1.2 < 0.7; c.save(); c.translate(x, y - nh); c.rotate(Math.sin(t * 9) * 0.1 * o.lac); c.lineCap = c.lineJoin = 'round';
  if (v.con === 'biNgo') { // bí ngô lớn đội mũ phù thuỷ
    dat(c, hinh('biNgo', 40, biNgo(!vay || t % 0.5 < 0.32)), 0, -r * 1.02, r * 2.6, 0); const m = o.dau, hy = -r * 1.86; c.fillStyle = '#4a2f7d'; c.strokeStyle = '#28174a'; c.lineWidth = Math.max(0.8, m * 0.1); c.beginPath(); c.ellipse(0, hy, m * 1.55, m * 0.36, -0.08, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-m * 0.9, hy - m * 0.1); c.quadraticCurveTo(-m * 0.2, hy - m * 1.1, m * 0.7, hy - m * 1.9); c.quadraticCurveTo(m * 0.5, hy - m * 0.9, m * 0.9, hy - m * 0.12); c.quadraticCurveTo(0, hy + m * 0.16, -m * 0.9, hy - m * 0.1); c.fill(); c.stroke(); c.strokeStyle = '#f59a2f'; c.lineWidth = m * 0.24; c.beginPath(); c.moveTo(-m * 0.78, hy - m * 0.3); c.quadraticCurveTo(0, hy - m * 0.04, m * 0.8, hy - m * 0.32); c.stroke();
  } else if (v.con === 'nhim') { // nhím khoác lá
    c.fillStyle = '#a9764c'; c.beginPath(); c.ellipse(0, -r * 0.82, r * 1.18, r * 0.86, 0, 0, TAU); c.fill(); for (let i = 0; i < 22; i++) { const a = Math.PI * (0.86 + (i / 21) * 0.92), d = i % 2 ? 1.04 : 0.72; dat(c, layHinh(v.hinh, Math.floor(ngau(o.hat + i, 3) * 97), v.co), -r * 0.12 + Math.cos(a) * r * 1.12 * d, -r * 0.8 + Math.sin(a) * r * 0.98 * d, Math.min(v.co * 1.2, r), a + 1.6, 0.85); }
    c.fillStyle = '#f1d3a8'; c.strokeStyle = '#8a5a34'; c.lineWidth = Math.max(0.8, r * 0.07); c.beginPath(); c.moveTo(r * 0.42, -r * 1.36); c.quadraticCurveTo(r * 1.22, -r * 1.2, r * 1.62, -r * 0.6); c.quadraticCurveTo(r * 1.5, -r * 0.12, r * 0.66, -r * 0.1); c.quadraticCurveTo(r * 0.1, -r * 0.6, r * 0.42, -r * 1.36); c.fill(); c.stroke(); c.fillStyle = '#c9976a'; c.beginPath(); c.arc(r * 0.5, -r * 1.26, r * 0.2, 0, TAU); c.fill(); c.stroke();
    c.fillStyle = '#2a1c18'; c.beginPath(); c.arc(r * 1.6, -r * 0.62, r * 0.17, 0, TAU); c.fill(); mat(c, r * 0.98, -r * 0.76, r * 0.14, nham); c.strokeStyle = '#7a4a2c'; c.lineWidth = Math.max(0.8, r * 0.07); c.beginPath(); c.arc(r * 1.16, -r * 0.44, r * 0.2, 0.3, 2.2); c.stroke(); c.fillStyle = 'rgba(240,120,110,0.5)'; c.beginPath(); c.arc(r * 0.82, -r * 0.46, r * 0.15, 0, TAU); c.fill();
    c.fillStyle = '#c9976a'; for (const d of [-0.5, 0.5]) { c.beginPath(); c.ellipse(r * d, -r * 0.04, r * 0.24, r * 0.13, 0, 0, TAU); c.fill(); }
  } else if (v.con === 'chim') { // chim non nằm ổ hoa
    c.fillStyle = '#ffd85c'; c.strokeStyle = '#c98f16'; c.lineWidth = Math.max(0.8, r * 0.07); c.beginPath(); c.ellipse(0, -r * 1.32, r * 0.86, r * 0.92, 0, 0, TAU); c.fill(); c.stroke(); for (const s of [-1, 1]) { c.save(); c.translate(s * r * 0.78, -r * 1.2); c.rotate(s * (vay ? -0.9 + Math.sin(t * 16) * 0.5 : 0.35)); c.beginPath(); c.ellipse(s * r * 0.16, 0, r * 0.34, r * 0.22, 0, 0, TAU); c.fill(); c.stroke(); c.restore(); }
    for (const d of [-0.34, 0, 0.34]) { c.beginPath(); c.moveTo(0, -r * 2.2); c.quadraticCurveTo(r * d, -r * 2.5, r * d * 1.4, -r * 2.62); c.stroke(); } mat(c, -r * 0.32, -r * 1.5, r * 0.13, nham); mat(c, r * 0.32, -r * 1.5, r * 0.13, nham); c.fillStyle = '#ff9238'; c.beginPath(); c.moveTo(-r * 0.16, -r * 1.34); c.lineTo(r * 0.16, -r * 1.34); c.lineTo(0, -r * 1.12); c.closePath(); c.fill(); c.fillStyle = 'rgba(255,120,120,0.45)'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * r * 0.55, -r * 1.28, r * 0.13, 0, TAU); c.fill(); }
    for (let i = 0; i < 13; i++) { const p = i / 12 - 0.5; dat(c, layHinh(v.hinh, i * 5 + o.hat, v.co), p * r * 2.7, -r * (0.62 - 0.9 * p * p) + (i % 2) * r * 0.22, Math.min(v.co * 1.15, r * 1.2), p * 2 + i, 0.9); }
  } else { // bao lì xì đứng giữa hoa, biết cười
    const k = r * 2.7; dat(c, hinh('liXi', 60, liXi), 0, -k * 0.5, k * 1.1, vay ? Math.sin(t * 8) * 0.12 : 0); mat(c, -k * 0.13, -k * 0.38, k * 0.045, nham); mat(c, k * 0.13, -k * 0.38, k * 0.045, nham); c.strokeStyle = '#ffe9b0'; c.lineWidth = Math.max(1, k * 0.028); c.beginPath(); c.arc(0, -k * 0.36, k * 0.09, 0.4, 2.74); c.stroke();
    for (let i = 0; i < 9; i++) { const p = i / 8 - 0.5; dat(c, layHinh(v.hinh, i * 3 + o.hat, v.co), p * r * 2.3, -r * 0.14 + (i % 2) * r * 0.12, Math.min(v.co * 1.1, r * 1.1), p * 3 + i, 0.95); }
    if (vay) for (let i = 0; i < 3; i++) { const q = (t * 0.9 + i / 3) % 1; c.globalAlpha = 1 - q; c.fillStyle = '#ffd75e'; c.beginPath(); c.arc((i - 1) * k * 0.36, -k * (1 + q * 0.32), k * 0.055, 0, TAU); c.fill(); } c.globalAlpha = 1;
  }
  c.restore();
}
/** Phần chuyển động của một thanh, cùng hợp đồng với veTuyet.ts › veSong. */
export function veSongVat(c: C, b: BoTuyet, nha: Thanh, v: VatLieu, o: { toi: boolean; t: number }): [number, number, number, number] | null {
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const bao = (x: number, y: number, r: number) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  for (const k of b.cau) {
    if (k.nha !== nha) continue; if (!k.th) { qua(c, k.u, k.y, k.r, k.hat, k.goc, v, o.toi); bao(k.u, k.y, k.r * 1.3 + 9); continue; }
    const x = k.th.x + k.u, y = b.matTuyet(k) + 1; c.fillStyle = o.toi ? 'rgba(0,0,0,0.34)' : 'rgba(80,50,30,0.24)'; c.beginPath(); c.ellipse(x + 1, y + 0.6, k.r * 0.9, Math.max(1.2, k.r * 0.16), 0, 0, TAU); c.fill();
    if (k.dau) { conVat(c, x, y, k, v, o.t); bao(x, y - k.r * 1.6, k.r * 3 + 10); } else { qua(c, x, y - k.r * 0.93 * Math.min(1, 0.5 + k.tu * 3), k.r, k.hat, k.goc, v, o.toi); bao(x, y - k.r * 0.9, k.r * 1.3 + 9); }
  }
  for (const [i, k] of b.manh.entries()) { if (k.nha !== nha) continue; c.globalAlpha = Math.min(1, (k.doi - k.tuoi) * 3); dat(c, layHinh(v.hinh, Math.floor(k.s * 900) + i, v.co), k.x, k.y, v.co * 0.8, k.tuoi * 9 + k.s * 20, 0.4 + 0.6 * Math.abs(Math.cos(k.tuoi * 8 + k.s * 9))); bao(k.x, k.y, v.co); } c.globalAlpha = 1;
  return x1 > x0 ? [x0 - 2, y0 - 2, x1 + 2, y1 + 2] : null;
}
/** Thứ CuongMini ném: một quả (bó lá, bó hoa, bí ngô) và chùm văng ra lúc trúng góc màn. */
export function anhNem(v: VatLieu): { qua: HTMLCanvasElement; vo: HTMLCanvasElement } {
  const tam = (w: number, le: string, ve: (c: C) => void) => { const cv = document.createElement('canvas'); cv.width = cv.height = w * 2; cv.style.cssText = `display:block;width:${w}px;height:${w}px;margin:${le}`; const c = cv.getContext('2d')!; c.scale(2, 2); ve(c); return cv; };
  return {
    qua: tam(20, '-3px', (c) => qua(c, 10, 10, 7.6, 5, 0.6, v, false)),
    vo: tam(80, '0', (c) => { for (let i = 0; i < 16; i++) { const a = i * 2.4, d = 6 + 27 * Math.sqrt(ngau(i, 91)); dat(c, layHinh(v.hinh, i, v.co), 40 + Math.cos(a) * d, 40 + Math.sin(a) * d, 13 - d * 0.1, ngau(i, 92) * TAU, 0.7 + 0.3 * ngau(i, 93)); } }),
  };
}
