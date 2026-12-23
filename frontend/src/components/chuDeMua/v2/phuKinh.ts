/**
 * Lớp tuyết phủ khi treo tab: mặt tuyết dâng từ đáy lên như cửa kính phủ tuyết, chuột đi qua thì lau được từng vệt có gờ hai bên.
 * Vẽ ở nửa độ phân giải trên canvas riêng rồi dán lên canvas chung; chỉ dựng lại khi có gì đổi, nên phủ kín đứng yên gần như không tốn gì.
 */
import { muot, ngau, TAU } from './tuyetDong';

const TI = 0.5, O = 40; // tỉ lệ vẽ; cỡ ô đo phần đã lau
export class PhuKinh {
  private lop: HTMLCanvasElement; private vet: HTMLCanvasElement; private go: HTMLCanvasElement; private nen: HTMLCanvasElement | null = null;
  private w = 0; private h = 0; private muc = -1; private ban = false; private lau = new Set<number>(); private lauLuc = -1e9; private phaiLuc = 0;
  /** 0..1 khi đang tan; 1 = không tan */
  private tan = 1; private dangTan = false;
  constructor() { const m = () => document.createElement('canvas'); this.lop = m(); this.vet = m(); this.go = m(); }
  get coPhu() { return this.muc > 0.004; }
  get tanXong() { return !this.dangTan; }
  co(w: number, h: number) { if (w === this.w && h === this.h) return; this.w = w; this.h = h; for (const v of [this.lop, this.vet, this.go]) { v.width = Math.ceil(w * TI); v.height = Math.ceil(h * TI); } this.lau.clear(); this.ban = true; }
  /** Phần màn đã lau, 0..1. */
  phanLau() { return this.lau.size / Math.max(1, Math.ceil(this.w / O) * Math.ceil(this.h / O)); }
  xoa() { this.muc = 0; this.dangTan = false; this.tan = 1; this.lau.clear(); for (const v of [this.lop, this.vet, this.go]) v.getContext('2d')!.clearRect(0, 0, v.width, v.height); }
  /** Tan hết: người dùng đã quay lại. */
  tanDi() { if (this.coPhu) this.dangTan = true; }
  lauVet(x0: number, y0: number, x1: number, y1: number, luc: number, R = 46) {
    if (!this.coPhu || this.dangTan) return; this.lauLuc = luc; this.ban = true; const g = Math.hypot(x1 - x0, y1 - y0);
    for (const [v, r, mo] of [[this.vet, R, 1], [this.go, R + 9, 0.9]] as const) { const c = v.getContext('2d')!; c.setTransform(TI, 0, 0, TI, 0, 0); c.lineCap = c.lineJoin = 'round'; for (const [k, a] of [[1, 0.45], [0.9, 0.7], [0.78, 1]]) { c.strokeStyle = `rgba(255,255,255,${a * mo})`; c.lineWidth = r * 2 * k; c.beginPath(); c.moveTo(x0, y0); c.lineTo(x1 + 0.01, y1); c.stroke(); } if (g > 4) for (const s of [-1, 1]) { const q = ngau(Math.round(x1 + y1 * 3), s + 5), rr = R * (0.3 + 0.3 * q) + (r - R); c.fillStyle = `rgba(255,255,255,${mo})`; c.beginPath(); c.arc(x1 - ((y1 - y0) / g) * s * R * 0.74, y1 + ((x1 - x0) / g) * s * R * 0.74, rr, 0, TAU); c.fill(); } } // mép vệt lồi lõm như tay gạt
    const n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0) / O)), cot = Math.ceil(this.w / O); for (let i = 0; i <= n; i++) { const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n; for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) { const cx = Math.floor((x + a * O * 0.8) / O), cy = Math.floor((y + b * O * 0.8) / O); if (cx >= 0 && cy >= 0 && cx < cot && cy * O < this.h) this.lau.add(cy * cot + cx); } }
  }
  /** Nền tuyết 1024×1024 ghép liền: hạt mịn, mảng sáng tối mềm, vài bông tuyết rất nhạt. */
  private veNen(): HTMLCanvasElement {
    if (this.nen) return this.nen; const v = document.createElement('canvas'), S = 1024; v.width = v.height = S; const c = v.getContext('2d')!;
    const quanh = (x: number, y: number, r: number, f: (x: number, y: number) => void) => { for (const a of [-S, 0, S]) for (const b of [-S, 0, S]) if (x + a > -r && x + a < S + r && y + b > -r && y + b < S + r) f(x + a, y + b); };
    for (let i = 0; i < 84; i++) { const r = 40 + ngau(i, 3) * 80, x = ngau(i, 1) * S, y = ngau(i, 2) * S, s = i % 2; quanh(x, y, r, (a, b) => { const g = c.createRadialGradient(a, b, 0, a, b, r); g.addColorStop(0, s ? 'rgba(255,255,255,0.5)' : 'rgba(150,178,222,0.2)'); g.addColorStop(1, s ? 'rgba(255,255,255,0)' : 'rgba(150,178,222,0)'); c.fillStyle = g; c.fillRect(a - r, b - r, r * 2, r * 2); }); }
    for (let i = 0; i < 13000; i++) { c.fillStyle = ngau(i, 6) > 0.62 ? 'rgba(98,128,182,0.17)' : 'rgba(255,255,255,0.75)'; c.fillRect(Math.floor(ngau(i, 4) * S), Math.floor(ngau(i, 5) * S), 1, 1); }
    c.lineCap = 'round'; for (let i = 0; i < 34; i++) { const x = ngau(i, 7) * S, y = ngau(i, 8) * S, R = 9 + ngau(i, 9) * 20, q = ngau(i, 10) * TAU; quanh(x, y, R, (a, b) => { c.save(); c.translate(a, b); c.rotate(q); c.strokeStyle = 'rgba(128,160,214,0.26)'; c.lineWidth = 1.5; for (let k = 0; k < 6; k++) { c.rotate(TAU / 6); c.beginPath(); c.moveTo(0, 0); c.lineTo(0, -R); for (const d of [0.45, 0.7]) { c.moveTo(-R * 0.2, -R * (d + 0.16)); c.lineTo(0, -R * d); c.lineTo(R * 0.2, -R * (d + 0.16)); } c.stroke(); } c.restore(); }); }
    return (this.nen = v);
  }
  private mat(x: number, muc: number, lop: number): number { // mặt tuyết: đáy → quá đỉnh màn, hai mép cao hơn giữa
    const p = muc ** 1.15, day = this.h - p * (this.h + 150) + 24 * (1 - p), le = Math.abs(x / this.w - 0.5) * 2;
    return day - lop * 30 * Math.min(1, muc * 9) - le ** 2.4 * 70 * Math.min(1, muc * 5) - (muot(x / 210 + lop * 9, 21) - 0.5) * 92 * Math.min(1, muc * 6) - (muot(x / 64 + lop * 5, 22) - 0.5) * 24 * Math.min(1, muc * 8);
  }
  private dung(toi: boolean) {
    const c = this.lop.getContext('2d')!, { w, h, muc } = this; c.setTransform(TI, 0, 0, TI, 0, 0); c.globalCompositeOperation = 'source-over'; c.clearRect(0, 0, w, h);
    const duong = (lop: number) => { c.beginPath(); c.moveTo(-10, h + 10); for (let x = -10; x <= w + 14; x += 14) c.lineTo(x, this.mat(x, muc, lop)); c.lineTo(w + 14, h + 10); c.closePath(); };
    duong(1); c.fillStyle = toi ? 'rgba(168,190,226,0.9)' : 'rgba(186,206,238,0.94)'; c.fill();
    duong(0); const dinh = Math.max(0, this.mat(w / 2, muc, 0) - 60), g = c.createLinearGradient(0, dinh, 0, Math.max(dinh + 260, h)); g.addColorStop(0, '#fbfdff'); g.addColorStop(0.35, '#eff4fb'); g.addColorStop(1, toi ? '#cfdcf0' : '#d6e3f6'); c.fillStyle = g; c.fill();
    c.globalCompositeOperation = 'source-atop'; c.fillStyle = c.createPattern(this.veNen(), 'repeat')!; c.fillRect(0, 0, w, h);
    c.setTransform(1, 0, 0, 1, 0, 0); if (this.lau.size) { c.globalAlpha = 0.95; c.drawImage(this.go, 0, 0); c.globalAlpha = 1; c.globalCompositeOperation = 'destination-out'; c.drawImage(this.vet, 0, 0); } c.globalCompositeOperation = 'source-over';
  }
  /** Mỗi khung. Trả true nếu còn đang đổi (cần 60 khung/giây). */
  buoc(dt: number, luc: number, muc: number, toi: boolean): boolean {
    if (this.dangTan) { this.tan -= dt / 0.38; if (this.tan <= 0) { this.xoa(); return false; } return true; }
    if (muc <= 0) { if (this.muc > 0) this.xoa(); return false; }
    const cu = this.muc; if (Math.abs(muc - cu) * this.h > 0.9 || (muc === 1 && cu !== 1)) { this.muc = muc; this.ban = true; }
    if (this.lau.size && luc - this.lauLuc > 5 && luc - this.phaiLuc > 0.12) { // vệt lau mờ dần khi thôi động
      this.phaiLuc = luc; for (const v of [this.vet, this.go]) { const c = v.getContext('2d')!; c.setTransform(1, 0, 0, 1, 0, 0); c.globalCompositeOperation = 'destination-out'; c.fillStyle = 'rgba(0,0,0,0.05)'; c.fillRect(0, 0, v.width, v.height); c.globalCompositeOperation = 'source-over'; } this.ban = true; if (luc - this.lauLuc > 14) { this.lau.clear(); }
    }
    if (this.ban) { this.ban = false; this.dung(toi); return true; } return luc - this.lauLuc < 0.4;
  }
  ve(c: CanvasRenderingContext2D) { if (!this.coPhu) return; c.save(); const k = Math.max(0, this.tan); c.globalAlpha = k * k * (3 - 2 * k); c.imageSmoothingQuality = 'high'; c.drawImage(this.lop, 0, (1 - k) * 46, this.w, this.h); c.restore(); }
}
