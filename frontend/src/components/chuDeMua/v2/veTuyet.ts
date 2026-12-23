/** Vẽ tuyết đọng, quả cầu, người tuyết và mảnh vụn lên canvas chung của lớp mùa. */
import { BoTuyet, DX, TAU, muot, nenThanh, ngau, type Cau, type Thanh } from './tuyetDong';

type C = CanvasRenderingContext2D;
let hatMin: HTMLCanvasElement | null = null; // hạt mịn rắc trên mặt tuyết cho đỡ phẳng
function hatNen(): HTMLCanvasElement { if (hatMin) return hatMin; const v = document.createElement('canvas'); v.width = v.height = 96; const c = v.getContext('2d')!; for (let i = 0; i < 620; i++) { c.fillStyle = ngau(i, 3) > 0.5 ? 'rgba(96,122,170,0.13)' : 'rgba(255,255,255,0.5)'; c.fillRect(Math.floor(ngau(i, 1) * 96), Math.floor(ngau(i, 2) * 96), 1, 1); } hatMin = v; return v; }
let mauHat: { c: C; p: CanvasPattern } | null = null;
const pat = (c: C): CanvasPattern => { if (mauHat?.c !== c) mauHat = { c, p: c.createPattern(hatNen(), 'repeat')! }; return mauHat.p; };
const MAU = (toi: boolean) => (toi ? { dinh: '#f6f8fc', day: '#cfd9ea', vien: 'rgba(14,20,36,0.35)', bong: 'rgba(0,0,0,0.34)', dom: 'rgba(130,152,194,0.34)' } : { dinh: '#ffffff', day: '#cfdef5', vien: 'rgba(98,134,196,0.62)', bong: 'rgba(66,102,170,0.3)', dom: 'rgba(120,150,206,0.4)' });

/** Mảng sáng tối mềm cho gò lớn, vẽ sẵn một lần. */
let mangTo: HTMLCanvasElement | null = null;
function mang(): HTMLCanvasElement { if (mangTo) return mangTo; const v = document.createElement('canvas'); v.width = 480; v.height = 120; const c = v.getContext('2d')!; for (let i = 0; i < 13; i++) { const x = ngau(i, 61) * 480, y = 25 + ngau(i, 62) * 85, r = 34 + ngau(i, 63) * 56, g = c.createRadialGradient(x, y, 0, x, y, r); const m = i % 3 ? '120,146,196' : '255,255,255'; g.addColorStop(0, `rgba(${m},${i % 3 ? 0.17 : 0.5})`); g.addColorStop(1, `rgba(${m},0)`); c.fillStyle = g; for (const l of [-480, 0, 480]) { c.save(); c.translate(l, 0); c.fillRect(x - r, y - r, r * 2, r * 2); c.restore(); } } mangTo = v; return v; }

function duongThanh(c: C, t: Thanh, lech = 0) {
  const n = t.h.length, y = (i: number) => t.y + nenThanh(t, (i + 0.5) * DX) - t.h[i] + lech, x = (i: number) => t.x + (i + 0.5) * DX;
  let a = 0, b = n - 1; while (a < n && t.h[a] < 0.3) a++; while (b > a && t.h[b] < 0.3) b--; if (b - a < 2) return false;
  const duoi = (i: number) => t.y + nenThanh(t, (i + 0.5) * DX) + lech + Math.min(t.h[i] * 0.2, 0.5 + 2.6 * muot((i * DX) / 46, t.hat + 7)) + 0.4;
  c.beginPath(); c.moveTo(x(a) - DX * 0.6, duoi(a)); c.quadraticCurveTo(x(a) - DX * 0.9, y(a), x(a), y(a));
  for (let i = a; i < b; i++) { const mx = (x(i) + x(i + 1)) / 2, my = (y(i) + y(i + 1)) / 2; c.quadraticCurveTo(x(i), y(i), mx, my); }
  c.quadraticCurveTo(x(b) + DX * 0.9, y(b), x(b) + DX * 0.6, duoi(b)); for (let i = b; i > a; i -= 3) c.lineTo(x(i), duoi(i)); c.closePath(); return true;
}
/** Vẽ một thanh. Toạ độ thật của thanh; nơi gọi đã dời gốc canvas. */
export function veThanh(c: C, t: Thanh, toi: boolean) {
  const m = MAU(toi); let dinh = 0; for (let i = 0; i < t.h.length; i += 2) if (t.h[i] > dinh) dinh = t.h[i];
  if (duongThanh(c, t, 1.6)) { c.fillStyle = m.bong; c.fill(); }
  if (!duongThanh(c, t)) return;
  const g = c.createLinearGradient(0, t.y - Math.max(dinh, t.tran), 0, t.y + 5); g.addColorStop(0, m.dinh); g.addColorStop(dinh > 30 ? 0.3 : 0.45, m.dinh); g.addColorStop(1, m.day); c.fillStyle = g; c.fill();
  c.fillStyle = pat(c); c.fill(); if (!toi) { c.strokeStyle = m.vien; c.lineWidth = 0.8; c.stroke(); }
  if (dinh > 26) { c.save(); c.clip(); for (let x = t.x; x < t.x + t.w; x += 480) c.drawImage(mang(), x, t.y - dinh - 8, 480, dinh + 14); c.restore(); }
}
function khoiCau(c: C, x: number, y: number, r: number, hat: number, goc: number, toi: boolean, tron = 0.055) {
  const m = MAU(toi), n = 11; c.beginPath(); const p = Array.from({ length: n }, (_, i) => { const a = (i * TAU) / n + goc, k = r * (1 - tron + 2 * tron * ngau(i, hat % 97)); return [x + Math.cos(a) * k, y + Math.sin(a) * k] as const; });
  for (let i = 0; i < n; i++) { const [a, b] = p[i], [d, e] = p[(i + 1) % n]; if (!i) c.moveTo((p[n - 1][0] + a) / 2, (p[n - 1][1] + b) / 2); c.quadraticCurveTo(a, b, (a + d) / 2, (b + e) / 2); } c.closePath();
  const g = c.createRadialGradient(x - r * 0.38, y - r * 0.42, r * 0.1, x, y, r * 1.08); g.addColorStop(0, '#ffffff'); g.addColorStop(0.55, m.dinh); g.addColorStop(1, m.day); c.fillStyle = g; c.fill(); if (!toi) { c.strokeStyle = m.vien; c.lineWidth = 0.8; c.stroke(); }
  if (r > 5) { c.fillStyle = m.dom; for (let i = 0; i < 4; i++) { const a = goc + i * 1.7 + (hat % 7), d = r * (0.3 + 0.32 * ngau(i, hat % 89)); c.beginPath(); c.ellipse(x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.13, r * 0.075, a + 1.2, 0, TAU); c.fill(); } }
}
function nguoiTuyet(c: C, x: number, y: number, o: Cau, toi: boolean, noel: boolean, t: number) {
  const r = o.r, d = o.dau, vay = o.vay > 0, ng = Math.sin(t * 9) * 0.1 * o.lac; c.save(); c.translate(x, y); c.rotate(ng);
  const hy = -r * 1.86 - d * 0.72; c.lineCap = 'round'; c.strokeStyle = toi ? '#8a6243' : '#6b4527'; c.lineWidth = Math.max(1.3, r * 0.11);
  for (const s of [-1, 1]) { const g = s > 0 && vay ? -1.05 + Math.sin(t * 13) * 0.42 : -0.42, x0 = s * r * 0.72, y0 = -r * 1.25, x1 = x0 + s * Math.cos(g) * r * 0.95, y1 = y0 + Math.sin(g) * r * 0.95; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1, y1); c.moveTo(x1 - s * Math.cos(g) * r * 0.28, y1 - Math.sin(g) * r * 0.28); c.lineTo(x1 - s * r * 0.06, y1 - r * 0.32); c.stroke(); }
  khoiCau(c, 0, -r * 0.92, r, o.hat, 0.3, toi, 0.03); khoiCau(c, 0, hy, d, o.hat + 3, 1.1, toi, 0.03);
  const k = d / 10; c.fillStyle = '#c8323c'; c.beginPath(); c.ellipse(0, hy + d * 0.86, d * 0.84, d * 0.24, 0, 0, TAU); c.fill(); c.beginPath(); c.moveTo(d * 0.3, hy + d * 0.9); c.lineTo(d * 0.78, hy + d * 1.75); c.lineTo(d * 0.36, hy + d * 1.82); c.lineTo(d * 0.06, hy + d * 1); c.fill();
  c.fillStyle = '#1f2433'; for (const [a, b, s] of [[-3.3, -1.4, 1.25], [3.3, -1.4, 1.25]]) { c.beginPath(); if (vay && t % 1.4 < 0.7) { c.lineWidth = 1.3 * k; c.strokeStyle = '#1f2433'; c.arc(a * k, hy + (b + 0.7) * k, 1.4 * k, Math.PI, TAU); c.stroke(); } else { c.arc(a * k, hy + b * k, s * k, 0, TAU); c.fill(); } }
  c.beginPath(); c.arc(0, -r * 1.2, r * 0.075 + 0.4, 0, TAU); c.arc(0, -r * 0.82, r * 0.075 + 0.4, 0, TAU); c.fill();
  c.fillStyle = '#ef7d2a'; c.beginPath(); c.moveTo(-0.5 * k, hy - 0.4 * k); c.lineTo(7.4 * k, hy + 1.5 * k); c.lineTo(-0.3 * k, hy + 2.5 * k); c.closePath(); c.fill();
  c.strokeStyle = '#1f2433'; c.lineWidth = Math.max(0.8, 0.9 * k); c.beginPath(); c.arc(0, hy + 2.2 * k, 3.6 * k, 0.5, Math.PI - 0.5); c.stroke();
  if (noel) { c.fillStyle = '#d32f3c'; c.beginPath(); c.moveTo(-d * 0.86, hy - d * 0.5); c.quadraticCurveTo(-d * 0.5, hy - d * 1.75, d * 0.62, hy - d * 1.72); c.quadraticCurveTo(d * 1.15, hy - d * 1.5, d * 1.18, hy - d * 0.92); c.quadraticCurveTo(d * 0.86, hy - d * 1.3, d * 0.6, hy - d * 1.12); c.lineTo(d * 0.86, hy - d * 0.5); c.closePath(); c.fill(); c.fillStyle = '#fff'; c.strokeStyle = toi ? 'rgba(150,165,195,0.5)' : 'rgba(98,134,196,0.7)'; c.lineWidth = 0.8; c.beginPath(); c.ellipse(0, hy - d * 0.56, d * 0.98, d * 0.26, 0, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.arc(d * 1.18, hy - d * 0.82, d * 0.27, 0, TAU); c.fill(); c.stroke(); }
  c.restore();
}
/** Phần chuyển động của một thanh: cầu, người tuyết, mảnh vụn sinh ra từ thanh đó. Trả hộp bao (toạ độ thật) để lần sau chỉ xoá chỗ đó. */
export function veSong(c: C, b: BoTuyet, nha: Thanh, o: { toi: boolean; noel: boolean; t: number }): [number, number, number, number] | null {
  const m = MAU(o.toi); let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9; const bao = (x: number, y: number, r: number) => { x0 = Math.min(x0, x - r); y0 = Math.min(y0, y - r); x1 = Math.max(x1, x + r); y1 = Math.max(y1, y + r); };
  for (const k of b.cau) {
    if (k.nha !== nha) continue; if (!k.th) { khoiCau(c, k.u, k.y, k.r, k.hat, k.goc, o.toi); bao(k.u, k.y, k.r + 3); continue; }
    const no = Math.min(1, 0.5 + k.tu * 3), x = k.th.x + k.u, y = b.matTuyet(k) + 1; c.fillStyle = m.bong; c.beginPath(); c.ellipse(x + 1, y + 0.6, k.r * 0.86, Math.max(1.2, k.r * 0.16), 0, 0, TAU); c.fill();
    if (k.dau) { nguoiTuyet(c, x, y, k, o.toi, o.noel, o.t); bao(x, y - k.r * 1.6, k.r * 2.9 + 4); } else { khoiCau(c, x, y - k.r * 0.93 * no, k.r, k.hat, k.goc, o.toi); bao(x, y - k.r * 0.9, k.r + 5); }
  }
  c.fillStyle = o.toi ? '#f1f4fa' : '#a9c1ea'; for (const k of b.manh) { if (k.nha !== nha) continue; c.globalAlpha = Math.min(1, (k.doi - k.tuoi) * 3); c.beginPath(); c.arc(k.x, k.y, k.s, 0, TAU); c.fill(); bao(k.x, k.y, k.s + 1); } c.globalAlpha = 1;
  return x1 > x0 ? [x0 - 2, y0 - 2, x1 + 2, y1 + 2] : null;
}
