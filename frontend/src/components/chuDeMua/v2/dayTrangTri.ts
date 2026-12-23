/**
 * Dây trang trí dưới thanh menu cho các chủ đề khác Noel: cùng khuôn ảnh lặp ngang của dây đèn (dayDen.ts), nên gắn và đo giống hệt nhau.
 * `sang` rỗng = dây đứng yên hẳn (hoa, lá). Lồng đèn và bí ngô có ba dải sáng thay nhau như bóng đèn.
 */
import { veDayDen, type AnhDen } from './dayDen';
import { BANG, biNgo, dat, hinh, layHinh } from './hinhVat';
import { ngau, TAU } from './tuyetDong';

export type Day = 'den' | 'longDen' | 'hoa' | 'la' | 'biNgo' | 'coNho' | 'ongSao' | 'sao' | 'tim' | 'hong';
/** Khoảng cách giữa hai món treo, px. */
export const buocDay = (nho: boolean) => (nho ? 34 : 46);
const quang = (c: CanvasRenderingContext2D, x: number, y: number, r: number, m: string) => { const g = c.createRadialGradient(x, y, 1, x, y, r); g.addColorStop(0, m); g.addColorStop(1, m.slice(0, 7) + '00'); c.fillStyle = g; c.fillRect(x - r, y - r, r * 2, r * 2); };
const longDen = (c: CanvasRenderingContext2D, x: number, y: number, r: number, sang: boolean) => { if (sang) quang(c, x, y, r * 2.5, '#ff8a3caa'); c.fillStyle = sang ? '#ff5a45' : '#d5333b'; c.beginPath(); c.ellipse(x, y, r, r * 0.84, 0, 0, TAU); c.fill(); if (sang) { c.fillStyle = 'rgba(255,226,130,0.75)'; c.beginPath(); c.ellipse(x, y, r * 0.5, r * 0.62, 0, 0, TAU); c.fill(); } c.strokeStyle = '#9b1a26'; c.lineWidth = 0.7; for (const k of [1, 0.5]) { c.beginPath(); c.ellipse(x, y, r * k, r * 0.84, 0, 0, TAU); c.stroke(); } c.fillStyle = '#f2b93b'; c.fillRect(x - r * 0.45, y - r * 1.02, r * 0.9, r * 0.26); c.fillRect(x - r * 0.45, y + r * 0.74, r * 0.9, r * 0.26); c.strokeStyle = '#f2b93b'; c.lineWidth = 1; c.beginPath(); c.moveTo(x, y + r); c.lineTo(x, y + r * 1.55); c.stroke(); };
const doi = (c: CanvasRenderingContext2D, x: number, y: number, k: number) => { c.save(); c.translate(x, y); c.scale(k, k); c.fillStyle = '#6b48b0'; c.strokeStyle = '#3a2268'; c.lineWidth = 0.8; c.beginPath(); c.moveTo(-2, -5); c.lineTo(-1, -3); c.lineTo(1, -3); c.lineTo(2, -5); c.lineTo(3, -1); c.quadraticCurveTo(7, -6, 13, -4); c.quadraticCurveTo(11, 0, 11.4, 2); c.quadraticCurveTo(8, 0, 6.4, 3); c.quadraticCurveTo(3, 1.6, 0, 5); c.quadraticCurveTo(-3, 1.6, -6.4, 3); c.quadraticCurveTo(-8, 0, -11.4, 2); c.quadraticCurveTo(-11, 0, -13, -4); c.quadraticCurveTo(-7, -6, -3, -1); c.closePath(); c.fill(); c.stroke(); c.fillStyle = '#ffd95a'; for (const s of [-1, 1]) { c.beginPath(); c.arc(s * 1.2, -0.8, 0.8, 0, TAU); c.fill(); } c.restore(); };

export function veDay(loai: Day, toi: boolean, nho: boolean): AnhDen {
  if (loai === 'den') return veDayDen(toi, nho);
  const O = buocDay(nho), N = 12, W = O * N, H = nho ? 18 : 28, D = Math.min(2, window.devicePixelRatio || 1), v = nho ? 7 : 11, k = nho ? 0.66 : 1;
  const tam = (f: (c: CanvasRenderingContext2D) => void) => { const cv = document.createElement('canvas'); cv.width = W * D; cv.height = H * D; const c = cv.getContext('2d')!; c.scale(D, D); c.lineCap = 'round'; f(c); return cv.toDataURL(); };
  const day = (c: CanvasRenderingContext2D, m: string, w: number) => { c.strokeStyle = m; c.lineWidth = w; for (let i = 0; i < N; i++) { c.beginPath(); c.moveTo(i * O, -1); c.quadraticCurveTo(i * O + O / 2, v * 1.7, (i + 1) * O, -1); c.stroke(); } };
  const x = (i: number) => i * O + O / 2, y = v * 0.85, quaBi = (c: CanvasRenderingContext2D, i: number, sang: boolean) => { if (sang) quang(c, x(i), y + 9 * k, 17 * k, '#ff9a3caa'); dat(c, hinh('biNgo' + (sang ? '' : 'Tat'), 20, biNgo(sang)), x(i), y + 8.4 * k, 18 * k, 0); };
  const nen = tam((c) => {
    if (loai === 'longDen') { day(c, toi ? '#a8433c' : '#b8352f', 1.6); for (let i = 0; i < N; i++) if (i % 2) dat(c, layHinh(BANG.tet, i % 4 === 1 ? 3 : 5, 14), x(i), y + 3 * k, 13 * k, i); else longDen(c, x(i), y + 8 * k, 6.6 * k, false); }
    else if (loai === 'hoa') { day(c, toi ? '#6d9a5c' : '#5d8f4b', 1.8); for (let i = 0; i < N; i++) { for (const p of [0.14, 0.3, 0.7, 0.86]) { const q = i * O + p * O, yy = 2 * p * (1 - p) * v * 1.7; c.fillStyle = toi ? '#7fb56a' : '#79b45f'; c.save(); c.translate(q, yy + 1); c.rotate((p < 0.5 ? 0.6 : -0.6) + (ngau(i, p * 9) - 0.5)); c.beginPath(); c.ellipse(0, 2.4 * k, 1.7 * k, 3.6 * k, 0, 0, TAU); c.fill(); c.restore(); } dat(c, layHinh(BANG.dao, i % 3 === 2 ? 1 : 4, 14), x(i), y + 2 * k, (i % 3 === 2 ? 10 : 13) * k, i * 0.7); } }
    else if (loai === 'la') { day(c, toi ? '#8a6a48' : '#8a6138', 1.4); for (let i = 0; i < N * 2; i++) { const p = i % 2 ? 0.5 : 0.02, q = Math.floor(i / 2) * O + p * O, yy = 2 * p * (1 - p) * v * 1.7; dat(c, layHinh(BANG.la, i, 16), q, yy + 6 * k, (i % 2 ? 14.5 : 10.5) * k, Math.PI + (ngau(i, 4) - 0.5) * 0.9); } }
    else if (loai === 'coNho') { day(c, toi ? '#8a97bd' : '#7a88b0', 1.4); const M = ['#ff6b5e', '#ffc93d', '#3fb0ea', '#3fc98a']; for (let i = 0; i < N * 2; i++) { const p = i % 2 ? 0.72 : 0.28, q = Math.floor(i / 2) * O + p * O, yy = 2 * p * (1 - p) * v * 1.7, r = 6 * k; c.fillStyle = M[i % 4]; c.beginPath(); c.moveTo(q - r, yy); c.lineTo(q + r, yy); c.lineTo(q, yy + 12.6 * k); c.closePath(); c.fill(); } }
    else if (loai === 'ongSao') { day(c, toi ? '#a8433c' : '#b8352f', 1.5); for (let i = 0; i < N; i++) if (i % 2) longDen(c, x(i), y + 7.4 * k, 5.6 * k, false); else dat(c, layHinh([BANG.ram[4]], 0, 20), x(i), y + 8 * k, 18 * k, 0); }
    else if (loai === 'sao') { day(c, toi ? '#6b78b8' : '#5d6cb0', 1.3); for (let i = 0; i < N; i++) if (i % 2) dat(c, layHinh(BANG.giay, i, 14), x(i), y + 5 * k, 11 * k, i); else dat(c, layHinh([BANG.ram[0]], 0, 18), x(i), y + 7 * k, 15 * k, 0.2); }
    else if (loai === 'tim') { day(c, toi ? '#a84a6b' : '#c9527d', 1.4); for (let i = 0; i < N; i++) dat(c, layHinh(BANG.tim, i, 16), x(i), y + 7 * k, (i % 2 ? 11 : 15) * k, 0); }
    else if (loai === 'hong') { day(c, toi ? '#6d9a5c' : '#5d8f4b', 1.8); for (let i = 0; i < N; i++) { for (const p of [0.16, 0.32, 0.68, 0.84]) { const q = i * O + p * O, yy = 2 * p * (1 - p) * v * 1.7; c.fillStyle = '#74b05c'; c.save(); c.translate(q, yy + 1); c.rotate(p < 0.5 ? 0.6 : -0.6); c.beginPath(); c.ellipse(0, 2.6 * k, 2 * k, 3.8 * k, 0, 0, TAU); c.fill(); c.restore(); } dat(c, layHinh([BANG.hong[3], BANG.hong[4], BANG.hong[3]], i, 18), x(i), y + 4 * k, (i % 3 === 1 ? 11 : 15) * k, 0); } }
    else { day(c, toi ? '#6a5a86' : '#5b4a78', 1.4); for (let i = 0; i < N; i++) if (i % 2) doi(c, x(i), y + 6 * k, 0.86 * k); else quaBi(c, i, false); }
  });
  const saoSang = (c: CanvasRenderingContext2D, i: number) => { const b = loai === 'ongSao'; quang(c, x(i), y + 8 * k, 17 * k, b ? '#ff9a4aaa' : '#ffd75eaa'); dat(c, layHinh([BANG.ram[b ? 4 : 0]], 0, b ? 20 : 18), x(i), y + (b ? 8 : 7) * k, (b ? 18.6 : 16) * k, b ? 0 : 0.2); };
  const sang = loai === 'longDen' || loai === 'biNgo' || loai === 'ongSao' || loai === 'sao' ? [0, 1, 2].map((q) => tam((c) => { for (let i = q * 2; i < N; i += 6) if (loai === 'longDen') longDen(c, x(i), y + 8 * k, 6.6 * k, true); else if (loai === 'biNgo') quaBi(c, i, true); else saoSang(c, i); })) : [];
  return { rong: W, cao: H, nen, sang };
}
