/** Hình nhỏ của các mùa và lễ (cánh hoa, lá, kẹo, bao lì xì…): tự vẽ bằng canvas, mỗi hình vẽ một lần rồi dùng lại ở mọi chỗ: rơi, đọng, quả lăn. */
import { ngau, TAU } from './tuyetDong';

type C = CanvasRenderingContext2D;
export type Ve = (c: C) => void;
const kho = new Map<string, HTMLCanvasElement>();
/** Ô vuông `co` px, vẽ ở 3×; gốc toạ độ giữa ô, đơn vị = 1/20 ô (hình nằm trong ±10). */
export function hinh(khoa: string, co: number, ve: Ve): HTMLCanvasElement {
  const k = `${khoa}@${co}`, cu = kho.get(k); if (cu) return cu;
  const v = document.createElement('canvas'), n = Math.ceil(co * 3); v.width = v.height = n; const c = v.getContext('2d')!; c.scale(n / 20, n / 20); c.translate(10, 10); c.lineJoin = c.lineCap = 'round'; ve(c); kho.set(k, v); return v;
}
const gr = (c: C, x0: number, y0: number, x1: number, y1: number, a: string, b: string) => { const g = c.createLinearGradient(x0, y0, x1, y1); g.addColorStop(0, a); g.addColorStop(1, b); return g; };
const canhDuong = (c: C) => { c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(7.6, 4.4, 7.4, -5, 2.4, -8); c.quadraticCurveTo(1, -7.4, 0, -5.4); c.quadraticCurveTo(-1, -7.4, -2.4, -8); c.bezierCurveTo(-7.4, -5, -7.6, 4.4, 0, 8); c.closePath(); };

/** Một cánh anh đào, đầu cánh khuyết. */
const canh = (a: string, b: string, net: string): Ve => (c) => { canhDuong(c); c.fillStyle = gr(c, 0, -8, 0, 8, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.7; c.stroke(); c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(0.6, 1, 0, -3); c.lineWidth = 0.5; c.stroke(); };
/** Bông năm cánh nhìn thẳng. */
const bong = (a: string, b: string, net: string, nhuy: string): Ve => (c) => {
  for (let i = 0; i < 5; i++) { c.save(); c.rotate((i * TAU) / 5); c.translate(0, -5); c.scale(0.62, 0.62); canhDuong(c); c.fillStyle = gr(c, 0, -8, 0, 8, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.9; c.stroke(); c.restore(); }
  c.strokeStyle = nhuy; c.fillStyle = nhuy; c.lineWidth = 0.55; for (let i = 0; i < 8; i++) { const q = (i * TAU) / 8 + 0.3; c.beginPath(); c.moveTo(0, 0); c.lineTo(Math.cos(q) * 3.1, Math.sin(q) * 3.1); c.stroke(); c.beginPath(); c.arc(Math.cos(q) * 3.4, Math.sin(q) * 3.4, 0.62, 0, TAU); c.fill(); }
};
/** Lá phong nhiều thuỳ. */
const phong = (a: string, b: string, net: string): Ve => (c) => {
  const nua = [[0, -9.4], [1.5, -6], [3.6, -7], [3.2, -3.4], [6, -5], [6.4, -3.4], [9.2, -3.2], [7.6, -0.8], [8.4, 0.4], [4.4, 3], [5, 4.6], [0.6, 4.2]];
  c.beginPath(); nua.forEach(([x, y], i) => (i ? c.lineTo(x, y) : c.moveTo(x, y))); [...nua].reverse().forEach(([x, y]) => c.lineTo(-x, y)); c.closePath(); c.fillStyle = gr(c, -4, -9, 4, 6, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.7; c.stroke();
  c.lineWidth = 0.6; c.beginPath(); c.moveTo(0.6, 9.4); c.quadraticCurveTo(-0.4, 6, 0, 3.6); c.lineTo(0, -6.6); for (const s of [-1, 1]) { c.moveTo(0, 3); c.lineTo(s * 6.2, -2.6); c.moveTo(0, 0); c.lineTo(s * 2.8, -4.8); } c.stroke();
};
/** Lá bầu, có gân. */
const bau = (a: string, b: string, net: string): Ve => (c) => { c.beginPath(); c.moveTo(0, -9); c.bezierCurveTo(6.4, -5, 6.2, 3, 0, 6.6); c.bezierCurveTo(-6.2, 3, -6.4, -5, 0, -9); c.closePath(); c.fillStyle = gr(c, -5, -6, 5, 5, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.7; c.stroke(); c.lineWidth = 0.6; c.beginPath(); c.moveTo(0.5, 9.4); c.lineTo(0, -6.8); for (const [y, d] of [[3.4, 3.4], [0.2, 4], [-3, 3]]) for (const s of [-1, 1]) { c.moveTo(0, y); c.lineTo(s * d, y - 2.6); } c.stroke(); };
/** Lá rẻ quạt. */
const quat = (a: string, b: string, net: string): Ve => (c) => { c.beginPath(); c.moveTo(0, 5); c.bezierCurveTo(-2.4, 1.4, -8, 0.4, -9.2, -2.6); c.bezierCurveTo(-7, -6.4, -3.8, -7.8, -0.8, -7.2); c.lineTo(0, -4.4); c.lineTo(0.8, -7.2); c.bezierCurveTo(3.8, -7.8, 7, -6.4, 9.2, -2.6); c.bezierCurveTo(8, 0.4, 2.4, 1.4, 0, 5); c.closePath(); c.fillStyle = gr(c, 0, -8, 0, 5, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.7; c.stroke(); c.lineWidth = 0.4; c.beginPath(); for (const x of [-7, -4.6, -2.2, 2.2, 4.6, 7]) { c.moveTo(0, 3.8); c.lineTo(x, -4 - (3 - Math.abs(x) * 0.36)); } c.stroke(); c.lineWidth = 0.9; c.beginPath(); c.moveTo(0, 5); c.quadraticCurveTo(0.4, 7.6, 1.6, 9.4); c.stroke(); };
/** Kẹo gói hai đầu xoắn. */
const keo = (a: string, soc: string, net: string): Ve => (c) => { c.fillStyle = a; c.strokeStyle = net; c.lineWidth = 0.8; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 4, 0); c.lineTo(s * 9.2, -3.8); c.lineTo(s * 8, 0); c.lineTo(s * 9.2, 3.8); c.closePath(); c.fill(); c.stroke(); } c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.fill(); c.save(); c.clip(); c.strokeStyle = soc; c.lineWidth = 2; for (const x of [-4.4, 0, 4.4]) { c.beginPath(); c.moveTo(x - 2.4, -6); c.quadraticCurveTo(x + 2.4, 0, x - 1.6, 6); c.stroke(); } c.restore(); c.strokeStyle = net; c.lineWidth = 0.8; c.beginPath(); c.arc(0, 0, 5, 0, TAU); c.stroke(); };
/** Bao lì xì có khoá vàng. */
export const liXi: Ve = (c) => { c.fillStyle = gr(c, 0, -9, 0, 9, '#e8313c', '#c0182a'); c.strokeStyle = '#7f0e1b'; c.lineWidth = 0.7; c.beginPath(); c.roundRect(-5.8, -9, 11.6, 18, 1.4); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-5.6, -7.6); c.quadraticCurveTo(0, -0.4, 5.6, -7.6); c.strokeStyle = '#f7c948'; c.lineWidth = 0.9; c.stroke(); c.fillStyle = '#ffd75e'; c.beginPath(); c.arc(0, -2.6, 2.5, 0, TAU); c.fill(); c.strokeStyle = '#b97a12'; c.lineWidth = 0.5; c.stroke(); c.fillStyle = '#c0182a'; c.fillRect(-0.8, -3.4, 1.6, 1.6); c.strokeStyle = '#f7c948'; c.lineWidth = 0.7; c.beginPath(); c.moveTo(-3, 4); c.lineTo(3, 4); c.moveTo(-2, 6); c.lineTo(2, 6); c.stroke(); };
/** Bí ngô có mặt cười. */
export const biNgo = (sang = true): Ve => (c) => {
  c.fillStyle = '#4c7a35'; c.strokeStyle = '#2c4a20'; c.lineWidth = 0.6; c.beginPath(); c.moveTo(-1.1, -5.6); c.quadraticCurveTo(-0.6, -8.4, 1.4, -9.2); c.lineTo(2.6, -8); c.quadraticCurveTo(1.2, -7.2, 1.2, -5.6); c.closePath(); c.fill(); c.stroke();
  c.strokeStyle = '#a8480e'; c.lineWidth = 0.7; for (const [x, r] of [[-5, 4.2], [5, 4.2], [-2.6, 4.8], [2.6, 4.8], [0, 4.4]]) { c.fillStyle = gr(c, x, -6, x, 8, '#ff9d3c', '#e8691a'); c.beginPath(); c.ellipse(x, 1.2, r, 7, 0, 0, TAU); c.fill(); c.stroke(); }
  const t = sang ? '#ffe27a' : '#3b1a08'; c.fillStyle = t; c.strokeStyle = '#7c2f06'; c.lineWidth = 0.5; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(s * 1.7, 0.4); c.lineTo(s * 5.2, 0.4); c.lineTo(s * 3.4, -3); c.closePath(); c.fill(); c.stroke(); }
  c.beginPath(); c.moveTo(-5.6, 2.6); c.quadraticCurveTo(0, 4.4, 5.6, 2.6); c.lineTo(4.4, 5); c.lineTo(3, 4.2); c.lineTo(2, 6.2); c.lineTo(0.6, 4.9); c.lineTo(-0.8, 6.4); c.lineTo(-2.2, 4.6); c.lineTo(-3.4, 5.6); c.closePath(); c.fill(); c.stroke();
};

/** Bảng hình của từng chủ đề. Màu đậm hơn một chút ở nền sáng nhờ nét viền, nên dùng chung cho cả hai nền. */
export type Hinh = [khoa: string, ve: Ve];
const D1 = canh('#ffe4ec', '#f79bb8', '#d56d90'), D2 = canh('#ffc9d9', '#ef7ba0', '#c4557c'), D3 = canh('#fff3f7', '#ffbfd3', '#dd86a3'), M1 = canh('#ffe88a', '#f6bd1f', '#c08a0c'), M2 = canh('#fff1ae', '#ffd043', '#c9971a');
const BD: Hinh = ['bongDao', bong('#ffd9e5', '#f48bab', '#cf6388', '#b43662')], BM: Hinh = ['bongMai', bong('#ffe98f', '#f8c227', '#c08a0c', '#b4571a')];
const L1 = phong('#f0702f', '#c23a1e', '#7d220f'), L2 = phong('#f7ab35', '#df6a1c', '#93400c'), L3 = bau('#f2c14a', '#d98a1f', '#8d5410'), L4 = bau('#cf5a2b', '#9c3320', '#5f1d10'), L5 = quat('#ffdf6b', '#eab024', '#a8770f'), L6 = bau('#b9a03f', '#8a7427', '#574812');
// ── Hạ, Trung thu, Năm mới, Valentine, Ngày Phụ nữ, Sinh nhật ─────────────────────────────────────
const vo = (a: string, b: string, net: string): Ve => (c) => { c.beginPath(); c.moveTo(-3, 6.4); c.bezierCurveTo(-9.6, 3, -9, -6.6, 0, -7.6); c.bezierCurveTo(9, -6.6, 9.6, 3, 3, 6.4); c.closePath(); c.fillStyle = gr(c, 0, -8, 0, 7, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.8; c.stroke(); c.lineWidth = 0.6; c.beginPath(); for (const x of [-6, -3, 0, 3, 6]) { c.moveTo(x * 0.3, 6); c.quadraticCurveTo(x * 0.7, 0, x, -5.4 + Math.abs(x) * 0.42); } c.stroke(); c.fillStyle = b; c.beginPath(); c.roundRect(-3.6, 5.4, 7.2, 2.6, 1.2); c.fill(); c.stroke(); };
const saoBien: Ve = (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = (i * TAU) / 10 - TAU / 4, r = i % 2 ? 4 : 9; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fillStyle = gr(c, 0, -9, 0, 9, '#ffa36b', '#ef6f4a'); c.fill(); c.strokeStyle = '#b0432a'; c.lineWidth = 0.9; c.stroke(); c.fillStyle = '#ffd9bd'; for (let i = 0; i < 5; i++) { const a = (i * TAU) / 5 - TAU / 4; for (const d of [2.4, 4.8]) { c.beginPath(); c.arc(Math.cos(a) * d, Math.sin(a) * d, 0.7, 0, TAU); c.fill(); } } };
const soi = (a: string, net: string): Ve => (c) => { c.beginPath(); c.ellipse(0, 1.4, 6.4, 4.6, 0.2, 0, TAU); c.fillStyle = a; c.fill(); c.strokeStyle = net; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.6)'; c.beginPath(); c.arc(-1.6, 0.4, 2.6, 3.4, 4.8); c.stroke(); };
/** Bong bóng nước: viền óng, một vệt sáng. */
export const bongNuoc: Ve = (c) => { const g = c.createRadialGradient(0, 0, 4, 0, 0, 9); g.addColorStop(0, 'rgba(150,215,255,0.06)'); g.addColorStop(0.75, 'rgba(120,200,255,0.22)'); g.addColorStop(1, 'rgba(90,175,245,0.6)'); c.fillStyle = g; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.fill(); c.strokeStyle = '#6fb9ee'; c.lineWidth = 0.8; c.stroke(); c.strokeStyle = 'rgba(255,170,210,0.7)'; c.lineWidth = 0.9; c.beginPath(); c.arc(0, 0, 7.4, 0.3, 1.5); c.stroke(); c.strokeStyle = '#fff'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 6.2, 3.5, 4.5); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(-1, -6.4, 0.8, 0, TAU); c.fill(); };
/** Bóng bãi biển sáu múi. */
export const bongBien: Ve = (c) => { const m = ['#ff6b5e', '#fff7ea', '#ffc93d', '#fff7ea', '#3fb0ea', '#fff7ea']; m.forEach((k, i) => { c.fillStyle = k; c.beginPath(); c.moveTo(0, 0); c.arc(0, 0, 9, (i * TAU) / 6, ((i + 1) * TAU) / 6); c.closePath(); c.fill(); }); c.strokeStyle = '#3b5573'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, 0, 9, 0, TAU); c.stroke(); c.fillStyle = '#fff'; c.beginPath(); c.arc(0, 0, 1.9, 0, TAU); c.fill(); c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.4; c.beginPath(); c.arc(0, 0, 6.6, 3.7, 4.6); c.stroke(); };
const saoGiay = (a: string, b: string, net: string): Ve => (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const q = (i * TAU) / 10 - TAU / 4, r = i % 2 ? 4.2 : 9; c[i ? 'lineTo' : 'moveTo'](Math.cos(q) * r, Math.sin(q) * r); } c.closePath(); c.fillStyle = gr(c, -4, -8, 4, 8, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.9; c.stroke(); c.globalAlpha = 0.45; c.lineWidth = 0.6; c.beginPath(); for (let i = 0; i < 5; i++) { const q = (i * TAU) / 5 - TAU / 4; c.moveTo(0, 0); c.lineTo(Math.cos(q) * 8.4, Math.sin(q) * 8.4); } c.stroke(); c.globalAlpha = 1; };
/** Bánh trung thu nhìn từ trên. */
export const banhTrungThu: Ve = (c) => { c.beginPath(); for (let i = 0; i < 12; i++) { const a = (i * TAU) / 12; c.moveTo(Math.cos(a) * 7.4 + 2, Math.sin(a) * 7.4); c.arc(Math.cos(a) * 7.4, Math.sin(a) * 7.4, 2.1, 0, TAU); } c.fillStyle = '#c9782c'; c.fill(); c.strokeStyle = '#8a4a14'; c.lineWidth = 0.6; c.stroke(); c.fillStyle = gr(c, 0, -8, 0, 8, '#f0ae55', '#d5842f'); c.beginPath(); c.arc(0, 0, 7.8, 0, TAU); c.fill(); c.strokeStyle = '#9a5518'; c.lineWidth = 0.8; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.stroke(); for (let i = 0; i < 6; i++) { const a = (i * TAU) / 6; c.beginPath(); c.ellipse(Math.cos(a) * 3.1, Math.sin(a) * 3.1, 1.9, 1.1, a, 0, TAU); c.stroke(); } c.beginPath(); c.arc(0, 0, 1.2, 0, TAU); c.stroke(); };
const giay = (a: string, net: string, kieu: 0 | 1 | 2): Ve => (c) => { c.fillStyle = a; c.strokeStyle = net; c.lineWidth = 0.8; c.beginPath(); if (kieu === 0) c.roundRect(-6.4, -3.4, 12.8, 6.8, 0.8); else if (kieu === 1) c.arc(0, 0, 5, 0, TAU); else { c.moveTo(-8, 2); c.bezierCurveTo(-5, -6, -2, 6, 1, 0); c.bezierCurveTo(3, -5, 5, 4, 8, -2); c.lineTo(8, 1.4); c.bezierCurveTo(5, 7, 3, -1.6, 1, 3.4); c.bezierCurveTo(-2, 9, -5, -2.4, -8, 5.4); c.closePath(); } c.fill(); c.stroke(); };
export const timDuong = (c: C, k = 1) => { c.beginPath(); c.moveTo(0, 8 * k); c.bezierCurveTo(-11 * k, 1 * k, -8.4 * k, -8.4 * k, -3.4 * k, -7.4 * k); c.quadraticCurveTo(-0.8 * k, -6.9 * k, 0, -3.8 * k); c.quadraticCurveTo(0.8 * k, -6.9 * k, 3.4 * k, -7.4 * k); c.bezierCurveTo(8.4 * k, -8.4 * k, 11 * k, 1 * k, 0, 8 * k); c.closePath(); };
const tim = (a: string, b: string, net: string): Ve => (c) => { timDuong(c); c.fillStyle = gr(c, -4, -8, 4, 8, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.9; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.7)'; c.lineWidth = 1.3; c.beginPath(); c.arc(-3.4, -3.4, 2.6, 3.1, 4.5); c.stroke(); };
/** Cánh hồng: rộng, mép cong. */
const canhHong = (a: string, b: string, net: string): Ve => (c) => { c.beginPath(); c.moveTo(0, 8); c.bezierCurveTo(-9, 4, -9.4, -5, -4.6, -7.4); c.quadraticCurveTo(-1.6, -8.6, 0, -6.6); c.quadraticCurveTo(2, -8.8, 5, -7); c.bezierCurveTo(9.4, -4.4, 8.6, 4.4, 0, 8); c.closePath(); c.fillStyle = gr(c, 0, -8, 0, 8, a, b); c.fill(); c.strokeStyle = net; c.lineWidth = 0.7; c.stroke(); c.strokeStyle = 'rgba(255,255,255,0.45)'; c.beginPath(); c.moveTo(-5, -4.6); c.quadraticCurveTo(-5.6, 0, -2.4, 3.6); c.stroke(); };
/** Bông hồng nhìn nghiêng. */
export const bongHong = (a: string, b: string, net: string): Ve => (c) => { c.fillStyle = '#5a9a4c'; c.strokeStyle = '#386b2e'; c.lineWidth = 0.6; for (const s of [-1, 1]) { c.beginPath(); c.moveTo(0, 6); c.quadraticCurveTo(s * 7, 9, s * 8.6, 4.4); c.quadraticCurveTo(s * 4, 3.4, 0, 6); c.fill(); c.stroke(); } c.strokeStyle = net; c.lineWidth = 0.8; c.fillStyle = b; c.beginPath(); c.arc(0, -0.6, 7.2, 0, TAU); c.fill(); c.stroke(); c.fillStyle = a; c.beginPath(); c.arc(-0.8, -1.4, 5, 0, TAU); c.fill(); c.stroke(); c.beginPath(); c.moveTo(-4.6, -1.8); c.quadraticCurveTo(-1, 3.4, 3.8, -0.4); c.moveTo(-3, -4); c.quadraticCurveTo(0.8, -0.6, 2.4, -4.4); c.moveTo(-1.6, -4.4); c.arc(-0.6, -3.4, 1.4, 3.6, 7.6); c.stroke(); };
const V1 = saoGiay('#ffe27a', '#f5b32a', '#a8720c'), V2 = saoGiay('#ff9d7a', '#e5533c', '#8f2a1a'), T1 = tim('#ff8fb0', '#ef4d7c', '#b02a55'), T2 = tim('#ffb9cd', '#f884a6', '#c9527d'), T3 = tim('#f2607a', '#c72a4c', '#841732'), HG1 = canhHong('#ff7d93', '#d9304f', '#94172f'), HG2 = canhHong('#ffc2d0', '#f27f9c', '#bf4a6a');
export const BANG: Record<'dao' | 'tet' | 'la' | 'maQuai' | 'bien' | 'bong' | 'ram' | 'giay' | 'tim' | 'hong', readonly Hinh[]> = {
  dao: [['dao1', D1], ['dao2', D2], ['dao3', D3], ['dao1', D1], BD],
  tet: [['mai1', M1], ['dao2', D2], ['mai2', M2], BM, ['dao1', D1], BD],
  la: [['la1', L1], ['la3', L3], ['la2', L2], ['la5', L5], ['la4', L4], ['la6', L6]],
  maQuai: [['la2', L2], ['la4', L4], ['keoTim', keo('#8b5bd6', '#d9c3ff', '#4a2a80')], ['la1', L1], ['keoXanh', keo('#4fae5a', '#d6f3c8', '#24602c')], ['la6', L6]],
  bien: [['voHong', vo('#ffe3da', '#f7a493', '#b5614f')], ['soi1', soi('#d8cbb8', '#8f7f68')], ['voVang', vo('#fff0c9', '#f0bf6a', '#a87a2c')], ['saoBien', saoBien], ['soi2', soi('#b9c6cc', '#6f828c')], ['voTim', vo('#eadfff', '#b79be8', '#7555ab')]],
  bong: [['bongNuoc', bongNuoc]],
  ram: [['saoV', V1], ['la3', L3], ['saoV', V1], ['la5', L5], ['saoD', V2], ['canhCuc', canh('#fff3b8', '#ffc93d', '#b8860b')]],
  giay: [['g1', giay('#ff6b8b', '#a83353', 0)], ['g2', giay('#4aa8ff', '#1f66ad', 1)], ['g3', giay('#ffc93d', '#a87a0c', 2)], ['g4', giay('#3fc98a', '#1f7d52', 0)], ['g5', giay('#a57bf0', '#6440ab', 1)], ['g6', giay('#ff9a4a', '#ab571a', 2)]],
  tim: [['tim1', T1], ['tim2', T2], ['tim3', T3], ['tim2', T2]],
  hong: [['hong1', HG1], ['hong2', HG2], ['hong1', HG1], ['bongHong', bongHong('#ff7d93', '#d9304f', '#94172f')], ['hong2', HG2]],
};
export const layHinh = (ds: readonly Hinh[], i: number, co: number): HTMLCanvasElement => { const [k, ve] = ds[((i % ds.length) + ds.length) % ds.length]; return hinh(k, co, ve); };
/** Đặt một hình ở (x, y), xoay `goc`, cỡ `co` px, `lat` = bóp ngang (0..1) cho cảm giác nghiêng. */
export function dat(c: C, im: HTMLCanvasElement, x: number, y: number, co: number, goc: number, lat = 1) { const k = c.getTransform(); c.translate(x, y); c.rotate(goc); if (lat !== 1) c.scale(lat, 1); c.drawImage(im, -co / 2, -co / 2, co, co); c.setTransform(k); }
export { ngau };
