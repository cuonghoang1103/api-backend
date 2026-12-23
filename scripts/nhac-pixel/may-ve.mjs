/**
 * Máy vẽ pixel (23/12/2026): hình khai bằng khối tròn/bo trong hệ toạ độ thật, máy tính sắc độ theo hướng sáng rồi lượng tử về
 * 4–5 màu đã chọn tay, tự đi viền, tự đổ bóng tiếp xúc và chèn điểm trung gian ở góc cong. Nhờ vậy lưới mịn mà dáng vẫn tròn.
 */
const L = (() => { const v = [-0.46, -0.66, 0.6], n = Math.hypot(...v); return v.map((x) => x / n); })();
export const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
export const pha = (a, b, t) => { const x = hex(a), y = hex(b); return '#' + x.map((v, i) => Math.round(v + (y[i] - v) * t).toString(16).padStart(2, '0')).join(''); };
const sang = (nx, ny, nz) => Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]);

/** Khối: trả null nếu ở ngoài, hoặc độ sáng 0..1. */
export const E = (cx, cy, rx, ry, n = 2, xoay = 0) => { const co = Math.cos(xoay), si = Math.sin(xoay); return (x, y) => { const u = ((x - cx) * co + (y - cy) * si) / rx, v = (-(x - cx) * si + (y - cy) * co) / ry, q = Math.abs(u) ** n + Math.abs(v) ** n; if (q >= 1) return null; const nx = u * co - v * si, ny = u * si + v * co; return sang(nx, ny, Math.sqrt(Math.max(0, 1 - Math.min(1, u * u + v * v)))); }; };
export const V = (x1, y1, x2, y2, r1, r2 = r1) => (x, y) => { const dx = x2 - x1, dy = y2 - y1, t = Math.max(0, Math.min(1, ((x - x1) * dx + (y - y1) * dy) / (dx * dx + dy * dy || 1))), r = r1 + (r2 - r1) * t, a = (x - x1 - dx * t) / r, b = (y - y1 - dy * t) / r, q = a * a + b * b; return q >= 1 ? null : sang(a, b, Math.sqrt(1 - q)); };
export const Vong = (cx, cy, rx, ry, day, dk) => (x, y) => { if (dk && !dk(x, y)) return null; const a = Math.atan2((y - cy) / ry, (x - cx) / rx), px = cx + rx * Math.cos(a), py = cy + ry * Math.sin(a), d = Math.hypot(x - px, y - py) / day; if (d >= 1) return null; const ngoai = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 > 1 ? 1 : -1; return sang(Math.cos(a) * d * ngoai, Math.sin(a) * d * ngoai, Math.sqrt(1 - d * d)); };
export const DaGiac = (ds, s = 0.75) => (x, y) => { let t = false; for (let i = 0, j = ds.length - 1; i < ds.length; j = i++) { const [xi, yi] = ds[i], [xj, yj] = ds[j]; if (yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi) + xi) t = !t; } return t ? (typeof s === 'function' ? s(x, y) : s) : null; };
export const Hop = (x0, y0, w, h, s = 0.75) => (x, y) => (x >= x0 && x < x0 + w && y >= y0 && y < y0 + h ? (typeof s === 'function' ? s(x, y) : s) : null);
export const Gop = (...ds) => (x, y) => { let r = null; for (const f of ds) { const v = f(x, y); if (v !== null) r = r === null ? v : Math.max(r, v); } return r; };
export const Cat = (f, dk) => (x, y) => (dk(x, y) ? f(x, y) : null);
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);

export class Tranh {
  /** w,h tính bằng đơn vị; k = số pixel mỗi đơn vị. */
  constructor(w, h, k = 1) { this.k = k; this.W = Math.round(w * k); this.H = Math.round(h * k); this.p = new Array(this.W * this.H).fill(null); this.id = new Int16Array(this.W * this.H).fill(-1); this.bo = []; }
  moi(f) { for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) f((i + 0.5) / this.k, (j + 0.5) / this.k, j * this.W + i, i, j); }
  /** mau: dải tối → sáng. vien: màu viền ngoài. tach: màu đường ngăn khi đè lên khối khác. muot: 0..1 chấm trộn giữa hai sắc. */
  khoi(f, mau, o = {}) {
    const so = this.bo.push(o) - 1, n = mau.length, ng = o.nguong ?? (n === 5 ? [0.2, 0.42, 0.66, 0.9] : n === 4 ? [0.26, 0.52, 0.84] : n === 3 ? [0.35, 0.72] : [0.5]);
    const cu = o.tach ? Int16Array.from(this.id) : null;
    this.moi((x, y, q, i, j) => { let v = f(x, y); if (v === null) return; if (o.muot) v += (BAYER[(j % 4) * 4 + (i % 4)] - 0.5) * o.muot; let m = 0; while (m < ng.length && v >= ng[m]) m++; this.p[q] = mau[m]; this.id[q] = so; });
    if (cu) for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { const q = j * this.W + i; if (this.id[q] === so) continue; if (cu[q] < 0) continue; if ([[1, 0], [-1, 0], [0, 1], [0, -1]].some(([a, b]) => i + a >= 0 && i + a < this.W && j + b >= 0 && j + b < this.H && this.id[(j + b) * this.W + i + a] === so)) this.p[q] = o.tach; }
    return this;
  }
  dat(x, y, c, w = 1, h = 1) { const k = this.k; for (let j = Math.round(y * k); j < Math.round((y + h) * k); j++) for (let i = Math.round(x * k); i < Math.round((x + w) * k); i++) if (i >= 0 && j >= 0 && i < this.W && j < this.H) { this.p[j * this.W + i] = c; if (this.id[j * this.W + i] < 0) this.id[j * this.W + i] = -2; } return this; }
  luoi(rows, mau, x, y) { rows.forEach((r, j) => [...r].forEach((c, i) => mau[c] && this.dat(x + i, y + j, mau[c]))); return this; }
  /** Viền ngoài theo màu của khối kề, rồi điểm trung gian trong suốt ở góc cong. */
  vien(macDinh = '#1c1a2b', trungGian = 0.4) {
    const g = (i, j) => (i < 0 || j < 0 || i >= this.W || j >= this.H ? -1 : this.id[j * this.W + i]), them = [], nhoe = [];
    for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { if (g(i, j) !== -1) continue; const ke = [[0, 1], [1, 0], [-1, 0], [0, -1]].map(([a, b]) => g(i + a, j + b)).filter((v) => v !== -1); if (ke.length) { const o = this.bo[ke.find((v) => v >= 0) ?? -1]; if (o?.vien !== null) them.push([j * this.W + i, o?.vien ?? macDinh]); } }
    for (const [q, c] of them) { this.p[q] = c; this.id[q] = -3; }
    if (trungGian) { for (let j = 0; j < this.H; j++) for (let i = 0; i < this.W; i++) { if (g(i, j) !== -1) continue; const ng = [g(i - 1, j), g(i + 1, j)].some((v) => v === -3), d = [g(i, j - 1), g(i, j + 1)].some((v) => v === -3); if (ng && d) nhoe.push(j * this.W + i); } for (const q of nhoe) this.p[q] = macDinh + Math.round(trungGian * 255).toString(16).padStart(2, '0'); }
    return this;
  }
  /** Bóng đổ mềm hai nấc dưới chân, chỉ vẽ vào chỗ trống. */
  bong(cx, cy, rx, ry) { this.moi((x, y, q) => { if (this.p[q]) return; const d = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2; if (d < 0.6) this.p[q] = '#0a081a66'; else if (d < 1) this.p[q] = '#0a081a33'; }); return this; }
  rgba() { const b = Buffer.alloc(this.W * this.H * 4); this.p.forEach((c, i) => { if (!c) return; const [r, g, bl] = hex(c); b[i * 4] = r; b[i * 4 + 1] = g; b[i * 4 + 2] = bl; b[i * 4 + 3] = c.length > 7 ? parseInt(c.slice(7, 9), 16) : 255; }); return b; }
}
/** Xếp nhiều khung cùng cỡ thành lưới cot cột. */
export function xep(ds, cot = ds.length) { const { W, H } = ds[0], hg = Math.ceil(ds.length / cot), b = Buffer.alloc(W * cot * H * hg * 4); ds.forEach((t, n) => { const s = t.rgba(), ox = (n % cot) * W, oy = Math.floor(n / cot) * H; for (let j = 0; j < H; j++) s.copy(b, ((oy + j) * W * cot + ox) * 4, j * W * 4, (j + 1) * W * 4); }); return { b, w: W * cot, h: H * hg }; }
