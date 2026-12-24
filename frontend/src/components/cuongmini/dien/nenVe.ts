/**
 * TÔ BẢN VẼ LÊN CANVAS. `hinhDien.ts` vẫn là bản vẽ duy nhất (một cây SVG); tệp này đọc cây đó một lần rồi mỗi hình chỉ tô lại. Vì sao: sửa thuộc tính của SVG đang nằm
 * trong trang thì mỗi hình trình duyệt phải tính lại kiểu, bố cục và danh sách vẽ. Cây để ngoài trang, tô lên một tấm canvas thì bỏ được cả ba (đo 24/12/2026).
 * Chỉ hiểu đúng những thứ bản vẽ dùng: g, path, rect, circle, ellipse, linearGradient theo toạ độ thật, clipPath, transform, opacity, display, nét đứt theo pathLength = 1.
 */
export type M6 = [number, number, number, number, number, number];
/** Phép đặt viết như trong SVG: dời, xoay, co giãn nối nhau từ trái sang phải. */
export class Dat {
  a = 1; b = 0; c = 0; d = 1; e = 0; f = 0;
  dau(x = 0, y = 0): this { this.a = 1; this.b = 0; this.c = 0; this.d = 1; this.e = x; this.f = y; return this; }
  doi(x: number, y: number): this { this.e += this.a * x + this.c * y; this.f += this.b * x + this.d * y; return this; }
  gian(x: number, y = x): this { this.a *= x; this.b *= x; this.c *= y; this.d *= y; return this; }
  xoay(g: number, x = 0, y = 0): this { if (!g) return this; const q = (g * Math.PI) / 180; const co = Math.cos(q); const si = Math.sin(q); this.doi(x, y); const { a, b, c, d } = this; this.a = a * co + c * si; this.b = b * co + d * si; this.c = c * co - a * si; this.d = d * co - b * si; return this.doi(-x, -y); }
  nhan(A: number, B: number, C: number, D: number, E: number, F: number): this { this.doi(E, F); const { a, b, c, d } = this; this.a = a * A + c * B; this.b = b * A + d * B; this.c = a * C + c * D; this.d = b * C + d * D; return this; }
  ra(): M6 { return [this.a, this.b, this.c, this.d, this.e, this.f]; }
}
interface Son { fill: string; stroke: string; /** fill-opacity, stroke-opacity */ fo: number; so: number; sw: number; cap: CanvasLineCap; join: CanvasLineJoin }
interface Nut { ten: string; a: Record<string, string>; con: Nut[]; m: M6 | null; mo: number; an: boolean; p: Path2D | null; cat: boolean; /** khung [x, y, rộng, cao] của phần đứng yên: vẽ một lần thành ảnh, mỗi hình chỉ dán; có gì đổi bên trong thì vẽ lại */ nuong: number[] | null; anh: HTMLCanvasElement | null; /** đồ nướng chứa nút này */ lo: Nut | null; son: Son; dai: number; dut: number }
interface Mau { /** thẳng: x1 y1 x2 y2; tròn: tâm, bán kính, tiêu điểm */ tron: boolean; x: M6; moc: Array<[number, string]>; m: M6 | null; g: CanvasGradient | null }

const RE = /(\w+)\(([^)]*)\)/g;
/** Đọc chuỗi transform viết sẵn trong bản vẽ (chỉ lúc dựng cây). */
export function maTran(s: string): M6 {
  const m = new Dat(); RE.lastIndex = 0; for (let k = RE.exec(s); k; k = RE.exec(s)) { const v = k[2].split(/[ ,]+/).map(Number); if (k[1] === 'translate') m.doi(v[0], v[1] ?? 0); else if (k[1] === 'scale') m.gian(v[0], v[1] ?? v[0]); else if (k[1] === 'rotate') m.xoay(v[0], v[1] ?? 0, v[2] ?? 0); else m.nhan(v[0], v[1], v[2], v[3], v[4], v[5]); } return m.ra();
}
const so = (v: string | undefined, md = 0) => (v === undefined ? md : Number(v));
function hinhCua(ten: string, a: Record<string, string>): Path2D | null {
  if (ten === 'path') return a.d ? new Path2D(a.d) : null; const p = new Path2D();
  if (ten === 'rect') { const w = so(a.width); const h = so(a.height); p.roundRect(so(a.x), so(a.y), w, h, Math.min(so(a.rx), w / 2, h / 2)); return p; }
  if (ten === 'circle' || ten === 'ellipse') { const rx = so(a.rx ?? a.r); const ry = so(a.ry ?? a.r); p.ellipse(so(a.cx), so(a.cy), rx, ry, 0, 0, Math.PI * 2); return p; } return null;
}
export class NenVe {
  readonly canvas = document.createElement('canvas'); private x: CanvasRenderingContext2D; private kho = new WeakMap<Element, Nut>(); private mau = new Map<string, Mau>(); private mauCua = new WeakMap<Element, Mau>(); private goc: Nut | null = null; private cayCu = true; private ban = true; private bien = new Map<string, string>(); private le: [number, number, number, number] = [0, 0, 0, 0]; private ti = 1;
  /** `size` là bề ngang robot tính bằng px trên trang. */
  constructor(private svg: SVGSVGElement, private noi: Element, private size: number) { this.canvas.setAttribute('aria-hidden', 'true'); this.canvas.style.cssText = 'position:absolute;pointer-events:none;max-width:none'; this.x = this.canvas.getContext('2d')!; noi.appendChild(this.canvas); this.docMau(); this.datLe([36, 48, 48, 10]); }
  /** Lề quanh khung 168×165 (trái, trên, phải, dưới): tay giơ, đồ, hạt giấy vượt ra ngoài khung. Lề vừa đủ thì tấm vẽ nhỏ và nhẹ. */
  datLe(le: [number, number, number, number]): void {
    const ti = (this.size / 168) * Math.min(3, window.devicePixelRatio || 1); /* mép tấm vẽ rơi đúng điểm ảnh, không thì cả hình bị nhoè nửa điểm */ le = le.map((v) => Math.ceil(v * ti) / ti) as typeof le; if (ti === this.ti && le.every((v, i) => v === this.le[i])) return; this.ti = ti; this.le = le; const w = 168 + le[0] + le[2]; const h = 165 + le[1] + le[3]; const k = this.size / 168;
    this.canvas.width = Math.ceil(w * ti); this.canvas.height = Math.ceil(h * ti); const s = this.canvas.style; s.width = `${this.canvas.width / ti * k}px`; s.height = `${this.canvas.height / ti * k}px`; s.left = `${-le[0] * k}px`; s.top = `${-le[1] * k}px`; for (const m of this.mau.values()) m.g = null; this.boNuong(this.goc); this.ban = true;
  }
  /** Thuộc tính gốc của phần tử vừa bị sửa trong cây: đọc lại từ đầu. */
  quen(e: Element): void { this.kho.delete(e); }
  /** Cây đổi hình dạng (thêm, bớt, chuyển chỗ): lần tô tới đọc lại. */
  doiCay(): void { this.cayCu = true; this.ban = true; }
  /** Đặt chỗ cho một nhóm, hoặc hướng cho một chuyển màu. */
  dat(e: Element, m: M6): void { this.ban = true; const g = this.mauCua.get(e); if (g) { g.m = m; g.g = null; return; } const n = this.nut(e); if (n) { n.m = m; if (n.lo) n.lo.anh = null; } }
  mo(e: Element, v: number): void { this.ban = true; const n = this.nut(e); if (n) { n.mo = v; if (n.lo) n.lo.anh = null; } }
  an(e: Element, v: boolean): void { this.ban = true; const n = this.nut(e); if (n) { n.an = v; if (n.lo) n.lo.anh = null; } }
  duong(e: Element, p: Path2D): void { this.ban = true; const n = this.nut(e); if (n) { n.p = p; if (n.lo) n.lo.anh = null; } }
  net(e: Element, v: number): void { this.ban = true; const n = this.nut(e); if (n) { n.dut = v; if (n.lo) n.lo.anh = null; } }
  thuoc(e: Element, k: string, v: number): void { this.ban = true; const n = this.nut(e); if (n) { n.a[k] = String(v); n.p = null; if (n.lo) n.lo.anh = null; } }
  private doi(v: string): string { const k = /^var\((--[\w-]+)\)$/.exec(v)?.[1]; if (!k) return v; let c = this.bien.get(k); if (c === undefined) { c = getComputedStyle(this.noi).getPropertyValue(k).trim(); this.bien.set(k, c); } return c; }
  private nut(e: Element): Nut | null {
    const co = this.kho.get(e); if (co) return co; const ten = e.tagName; if (ten === 'defs') return null; const a: Record<string, string> = {}; for (const t of Array.from(e.attributes)) a[t.name] = t.value; /* vệt sáng cắt theo viền mây: vẽ ngay sau mây, nên "chỉ tô lên chỗ đã có màu" cho cùng kết quả mà rẻ hơn cắt khung */ const cat = !!a['clip-path'];
    const n: Nut = { ten, a, con: [], m: a.transform ? maTran(a.transform) : null, mo: so(a.opacity, 1), an: (e as SVGElement).style.display === 'none' || a.display === 'none', p: null, cat, nuong: a['data-nuong'] ? a['data-nuong'].split(' ').map(Number) : null, anh: null, lo: null, son: null as unknown as Son, dai: a.pathLength ? (e as SVGPathElement).getTotalLength() : 0, dut: -1 }; this.kho.set(e, n); return n;
  }
  private dung(e: Element, cha: Son, lo: Nut | null = null, cat = false): Nut | null {
    const n = this.nut(e); if (!n || e.tagName === 'clipPath') return null; n.lo = lo; /* cắt theo khuôn áp cho cả nhóm con */ if (cat) n.cat = true; const a = n.a; n.son = { fill: a.fill ? this.doi(a.fill) : cha.fill, stroke: a.stroke ? this.doi(a.stroke) : cha.stroke, fo: so(a['fill-opacity'], cha.fo), so: so(a['stroke-opacity'], cha.so), sw: so(a['stroke-width'], cha.sw), cap: (a['stroke-linecap'] as CanvasLineCap) ?? cha.cap, join: (a['stroke-linejoin'] as CanvasLineJoin) ?? cha.join };
    n.con = []; for (const c of Array.from(e.children)) { const k = this.dung(c, n.son, n.nuong ? n : lo, n.cat); if (k) n.con.push(k); } return n;
  }
  docMau(): void {
    for (const e of Array.from(this.svg.querySelectorAll('linearGradient, radialGradient'))) if (!this.mauCua.has(e)) { const g = (k: string) => Number(e.getAttribute(k)); const tron = e.tagName === 'radialGradient'; const m: Mau = { tron, x: tron ? [g('cx'), g('cy'), g('r'), g('fx'), g('fy'), 0] : [g('x1'), g('y1'), g('x2'), g('y2'), 0, 0], m: null, g: null, moc: Array.from(e.children).map((s) => [Number(s.getAttribute('offset')), s.getAttribute('stop-color')! + Math.round(so(s.getAttribute('stop-opacity') ?? undefined, 1) * 255).toString(16).padStart(2, '0')]) }; this.mauCua.set(e, m); this.mau.set(e.id, m); }
  }
  private boNuong(n: Nut | null): void { if (!n) return; n.anh = null; for (const c of n.con) this.boNuong(c); }
  private docCay(): void {
    this.goc = this.dung(this.svg, { fill: '#000', stroke: 'none', fo: 1, so: 1, sw: 1, cap: 'butt', join: 'miter' }); this.cayCu = false;
  }
  private son(v: string): string | CanvasGradient {
    if (v[0] !== 'u') return v; const m = this.mau.get(v.slice(5, -1))!; if (m.g) return m.g; if (m.tron) { const [cx, cy, R, fx, fy] = m.x; const g = this.x.createRadialGradient(fx, fy, 0, cx, cy, R); for (const [t, c] of m.moc) g.addColorStop(t, c); m.g = g; return g; } let [x1, y1, x2, y2] = m.x; if (m.m) { const [a, b, c, d, e, f] = m.m; [x1, y1, x2, y2] = [a * x1 + c * y1 + e, b * x1 + d * y1 + f, a * x2 + c * y2 + e, b * x2 + d * y2 + f]; } const g = this.x.createLinearGradient(x1, y1, x2, y2); for (const [t, c] of m.moc) g.addColorStop(t, c); m.g = g; return g;
  }
  private nuongAnh(n: Nut): HTMLCanvasElement {
    if (n.anh) return n.anh; const [X, Y, W, H] = n.nuong!; const k = this.ti * 1.3; const anh = document.createElement('canvas'); anh.width = Math.ceil(W * k); anh.height = Math.ceil(H * k); const cu = this.x; this.x = anh.getContext('2d')!; this.phong = false;
    /* màu chuyển gắn với từng tấm vẽ: làm lại cho tấm này rồi bỏ */ for (const m of this.mau.values()) m.g = null; for (const c of n.con) this.veNut(c, k, 0, 0, k, -X * k, -Y * k, 1); for (const m of this.mau.values()) m.g = null; this.x = cu; this.phong = false; n.anh = anh; return anh;
  }
  private veNut(n: Nut, a: number, b: number, c: number, d: number, e: number, f: number, mo: number): void {
    if (n.an) return; const o = mo * n.mo; if (o < 0.004) return; const m = n.m; if (m) { const e2 = a * m[4] + c * m[5] + e; const f2 = b * m[4] + d * m[5] + f; const a2 = a * m[0] + c * m[1]; const b2 = b * m[0] + d * m[1]; c = a * m[2] + c * m[3]; d = b * m[2] + d * m[3]; a = a2; b = b2; e = e2; f = f2; }
    if (n.nuong) { const anh = this.nuongAnh(n); const [X, Y] = n.nuong; const k = this.ti * 1.3; const x = this.x; x.setTransform(a, b, c, d, e, f); x.globalAlpha = o; x.drawImage(anh, X, Y, anh.width / k, anh.height / k); return; }
    if (n.ten === 'g' || n.ten === 'svg') { for (const k of n.con) this.veNut(k, a, b, c, d, e, f, o); return; }
    if (n.ten === 'text') { this.veChu(n, a, b, c, d, e, f, o); return; }
    n.p ??= hinhCua(n.ten, n.a); if (!n.p) return; const x = this.x; const s = n.son; x.setTransform(a, b, c, d, e, f); if (n.cat) x.globalCompositeOperation = 'source-atop'; x.globalAlpha = o;
    if (s.fill !== 'none') { if (s.fo !== 1) x.globalAlpha = o * s.fo; x.fillStyle = this.son(s.fill); x.fill(n.p); } if (s.stroke !== 'none') { x.globalAlpha = o * s.so; x.strokeStyle = this.son(s.stroke); x.lineWidth = s.sw; x.lineCap = s.cap; x.lineJoin = s.join; if (n.dut >= 0) { x.setLineDash([n.dut * n.dai, 9999]); x.stroke(n.p); x.setLineDash([]); } else x.stroke(n.p); } if (n.cat) x.globalCompositeOperation = 'source-over';
  }
  /** Chữ đơn cách: ép mỗi ký tự đúng 0,6 cỡ chữ, nên máy nào có phông nào thì cột vẫn thẳng. `dut` = hiện mấy ký tự. */
  private rong = 0; private phong = false;
  private veChu(n: Nut, a: number, b: number, c: number, d: number, e: number, f: number, o: number): void { const s = n.a['data-chu'] ?? ''; const hien = n.dut >= 0 ? s.slice(0, n.dut) : s; if (!hien) return; const x = this.x; const co = Number(n.a['font-size']); x.setTransform(1, 0, 0, 1, 0, 0); if (!this.phong) x.font = '600 100px ui-monospace, SFMono-Regular, Menlo, Consolas, "DejaVu Sans Mono", monospace'; this.phong = true; this.rong ||= x.measureText('0').width || 60; const ky = co / 100; const kx = (0.6 * co) / this.rong; const X = Number(n.a.x); const Y = Number(n.a.y); x.setTransform(a * kx, b * kx, c * ky, d * ky, a * X + c * Y + e, b * X + d * Y + f); x.globalAlpha = o; x.fillStyle = this.son(n.son.fill); x.fillText(hien, 0, 0); }
  /** Tô lại nếu có gì đổi. */
  to(): void { if (!this.ban) return; if (this.cayCu) this.docCay(); this.ban = false; const x = this.x; x.setTransform(1, 0, 0, 1, 0, 0); x.globalAlpha = 1; x.clearRect(0, 0, this.canvas.width, this.canvas.height); const k = this.ti; this.veNut(this.goc!, k, 0, 0, k, this.le[0] * k, this.le[1] * k, 1); }
}
