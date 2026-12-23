/**
 * Tuyết rơi không tốn luồng chính: mỗi lớp là MỘT canvas vẽ đúng một lần, lặp kín theo véc-tơ (lệch, cao), rồi trôi bằng hoạt ảnh
 * `transform` của trình duyệt (chạy trên luồng hợp thành, bước 20 lần/giây). Không có vòng lặp JavaScript nào.
 */
import { ngau, TAU } from './tuyetDong';

/** [số bông, cỡ nhỏ nhất, thêm, độ đậm, tốc độ px/giây, lệch ngang mỗi vòng, tỉ lệ canvas] — tổng dưới 50 bông mỗi màn. */
export const LOP_ROI = [{ so: 40, co: 1.1, them: 1.7, dam: 0.54, toc: 30, lech: 46, ti: 1 }, { so: 10, co: 1.7, them: 1.5, dam: 0.62, toc: 44, lech: -64, ti: 1 }] as const;
/** Số bước mỗi giây. Hai lớp bước cùng lúc nên trình duyệt chỉ dựng khung 20 lần/giây; đo 24/12/2026: chạy mượt liên tục tốn gấp đôi luồng hợp thành. */
const NHIP = 20;
export const soBong = (w: number, lop: number) => Math.max(5, Math.round(LOP_ROI[lop].so * Math.min(1, Math.max(0.36, w / 1440))));

export type VeHat = (c: CanvasRenderingContext2D, x: number, y: number, i: number) => void;
export function veLopRoi(cv: HTMLCanvasElement, w: number, h: number, lop: number, toi: boolean, ve?: VeHat) {
  const L = LOP_ROI[lop], le = Math.abs(L.lech), W = w + le, H = h * 2; cv.width = Math.round(W * L.ti); cv.height = Math.round(H * L.ti); cv.style.width = `${W}px`; cv.style.height = `${H}px`; cv.style.left = L.lech > 0 ? `${-le}px` : '0';
  const c = cv.getContext('2d'); if (!c) return; c.setTransform(L.ti, 0, 0, L.ti, 0, 0); const n = soBong(w, lop);
  for (let i = 0; i < n; i++) {
<<<<<<< HEAD
    const x0 = ngau(i, 41 + lop) * W, y0 = ((i + ngau(i, 43 + lop)) / n) * h, r = L.co + ngau(i, 45) * L.them, sao = lop === 1 && i % 4 === 0;
    if (ve) { for (const m of [0, 1]) for (const k of [-1, 0, 1]) { const x = x0 + m * L.lech + k * W, y = y0 + m * h; if (x > -14 && x < W + 14) { c.globalAlpha = 0.5 + 0.25 * ngau(i, 47); ve(c, x, y, i); } } continue; }
=======
    const x0 = ngau(i, 41 + lop) * W, y0 = ((i + ngau(i, 43 + lop)) / n) * h, r = L.co + ngau(i, 45) * L.them, sao = i % (lop === 1 ? 4 : 9) === 0;
>>>>>>> 7a4d99203
    c.globalAlpha = L.dam * (0.55 + 0.45 * ngau(i, 47)); c.fillStyle = c.strokeStyle = toi ? '#e6eefc' : '#7f9fd8';
    for (const m of [0, 1]) for (const k of [-1, 0, 1]) { const x = x0 + m * L.lech + k * W, y = y0 + m * h; if (x < -9 || x > W + 9) continue; if (!sao) { c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill(); continue; } c.lineWidth = 1; c.beginPath(); for (let a = 0; a < 6; a++) { const q = (a * TAU) / 6 + i, cx = Math.cos(q), sy = Math.sin(q), R = 5 + r; c.moveTo(x, y); c.lineTo(x + cx * R, y + sy * R); for (const s of [-0.7, 0.7]) { c.moveTo(x + cx * R * 0.55, y + sy * R * 0.55); c.lineTo(x + cx * R * 0.55 + Math.cos(q + s) * R * 0.3, y + sy * R * 0.55 + Math.sin(q + s) * R * 0.3); } } c.stroke(); }
  }
}
/** Hoạt ảnh của một lớp: đi đúng một véc-tơ lặp nên nối vòng không giật. Trả hàm huỷ. */
export function chayLopRoi(cv: HTMLCanvasElement, h: number, lop: number, cham: number, len = false): () => void {
  const L = LOP_ROI[lop], buoc = Math.max(40, Math.round((h / L.toc) * cham * NHIP)), giay = buoc / NHIP, a = cv.animate([{ transform: `translate3d(0, ${-h}px, 0)` }, { transform: `translate3d(${L.lech}px, 0, 0)` }], { duration: giay * 1000, iterations: Infinity, direction: len ? 'reverse' : 'normal', easing: `steps(${buoc})` }); return () => a.cancel();
}
