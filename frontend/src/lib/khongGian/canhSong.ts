/**
 * CẢNH SỐNG (22/12/2026) — một shader cho sáu cảnh, đổi theo giờ và thời tiết. Mô-đun độc lập: không React, không biết tới trang nhạc,
 * nên trang khác dùng lại được:
 *
 *   const c = new CanhSong(canvas, taiAnh);           // taiAnh(tên) ⇒ ImageBitmap, xem anhCanh.ts
 *   if (!c.duoc) …dùng ảnh tĩnh…                     // máy không có WebGL2
 *   await c.mo('bien'); c.dat({ gio: 17.5, mua: 1 }); c.ve(giây, dt);   … c.huy();
 *
 * `batCanh()` ở dưới lo luôn vòng vẽ: tối đa 1,5 điểm ảnh, tự giảm khi máy chậm, dừng khi ẩn tab, đứng yên khi giảm chuyển động.
 */
import { CANH, DUOI, GLSL_CHUNG } from './canhGlsl';

export type MaCanh = keyof typeof CANH;
export const MA_CANH = ['phong', 'tau', 'nha', 'ho', 'san', 'bien'] as const satisfies readonly MaCanh[];
/** gio 0..24; còn lại 0..1. */
export interface TroiDat { gio: number; mua: number; tuyet: number; suong: number; den: number }
export type TaiAnh = (ten: string) => Promise<ImageBitmap>;
type Mau = [number, number, number];

// [giờ, đỉnh trời, chân trời, nắng (đêm: trăng), ánh trời]
const MAU: Array<[number, Mau, Mau, Mau, Mau]> = [
  [0, [0.010, 0.018, 0.052], [0.040, 0.055, 0.120], [0.14, 0.19, 0.34], [0.032, 0.048, 0.105]],
  [4.6, [0.013, 0.022, 0.062], [0.060, 0.068, 0.140], [0.14, 0.18, 0.32], [0.036, 0.052, 0.112]],
  [5.5, [0.09, 0.15, 0.34], [0.86, 0.44, 0.32], [0.95, 0.40, 0.24], [0.24, 0.25, 0.39]],
  [6.6, [0.18, 0.35, 0.70], [0.98, 0.76, 0.56], [1.6, 1.12, 0.72], [0.42, 0.47, 0.60]],
  [9, [0.13, 0.35, 0.80], [0.66, 0.80, 0.92], [1.95, 1.75, 1.45], [0.52, 0.62, 0.80]],
  [12, [0.11, 0.33, 0.80], [0.60, 0.79, 0.95], [2.0, 1.9, 1.7], [0.55, 0.66, 0.86]],
  [15.5, [0.13, 0.35, 0.76], [0.80, 0.80, 0.78], [2.0, 1.6, 1.1], [0.52, 0.58, 0.72]],
  [17, [0.17, 0.29, 0.58], [1.05, 0.66, 0.36], [1.95, 1.0, 0.45], [0.45, 0.41, 0.50]],
  [17.8, [0.14, 0.15, 0.38], [1.05, 0.40, 0.20], [1.5, 0.48, 0.18], [0.32, 0.24, 0.37]],
  [18.4, [0.055, 0.080, 0.25], [0.58, 0.23, 0.29], [0.46, 0.17, 0.17], [0.15, 0.13, 0.26]],
  [19.4, [0.014, 0.027, 0.085], [0.085, 0.085, 0.18], [0.13, 0.17, 0.31], [0.045, 0.060, 0.130]],
  [24, [0.010, 0.018, 0.052], [0.040, 0.055, 0.120], [0.14, 0.19, 0.34], [0.032, 0.048, 0.105]],
];
/** THUẦN: màu trời ở giờ `g`: [đỉnh, chân trời, nắng, ánh trời]. */
export function mauGio(g: number): [Mau, Mau, Mau, Mau] {
  let i = 0;
  while (i < MAU.length - 2 && g >= MAU[i + 1]![0]) i++;
  const a = MAU[i]!, b = MAU[i + 1]!, k = Math.min(1, Math.max(0, (g - a[0]) / (b[0] - a[0]))), t = k * k * (3 - 2 * k);
  const tron = (x: Mau, y: Mau): Mau => [x[0] + (y[0] - x[0]) * t, x[1] + (y[1] - x[1]) * t, x[2] + (y[2] - x[2]) * t];
  return [tron(a[1], b[1]), tron(a[2], b[2]), tron(a[3], b[3]), tron(a[4], b[4])];
}

const ANH_CANH: Record<MaCanh, [string, 'pho' | 'nui']> = { phong: ['phong', 'pho'], tau: ['tau', 'nui'], nha: ['nha', 'nui'], ho: ['', 'nui'], san: ['', 'pho'], bien: ['', 'nui'] };
/** Tâm giữ lại khi khung hẹp hoặc thấp hơn 16:9. */
const TIEU: Record<MaCanh, number> = { phong: 0.47, tau: 0.5, nha: 0.74, ho: 0.5, san: 0.45, bien: 0.5 };
const TIEU2: Record<MaCanh, number> = { phong: 0.72, tau: 0.5, nha: 0.8, ho: 0.62, san: 0.6, bien: 0.7 };
/** Điện thoại dựng đứng: cảnh chiếm phần trên, phần dưới dành cho nút. */
const DOC_DUNG = 0.62;
export const tiLeDoc = (w: number, h: number) => (w <= 760 && h > w ? DOC_DUNG : 1);
const tamNgang = (k: MaCanh, doc: number) => (doc < 1 && k === 'nha' ? 0.82 : TIEU[k]);

/** THUẦN: điểm (x, y) trong ảnh 16:9 nằm ở đâu trên khung w×h, theo phần trăm — cùng phép cắt với shader. */
export function viTriTrenKhung(k: MaCanh, x: number, y: number, w: number, h: number): [number, number] {
  const doc = tiLeDoc(w, h), a = w / (h * doc), b = 16 / 9, ty = TIEU2[k];
  if (a > b) return [x * 100, ((y - ty) * (a / b) + ty) * 100];
  const n = a / b / 2, c = Math.max(n, Math.min(1 - n, tamNgang(k, doc)));
  return [(((x - c) * b) / a + 0.5) * 100, y * doc * 100];
}

interface ChuongTrinh { p: WebGLProgram; u: Record<string, WebGLUniformLocation | null> }

export class CanhSong {
  private gl: WebGL2RenderingContext | null;
  private P: Partial<Record<MaCanh, ChuongTrinh>> = {};
  private A: Record<string, WebGLTexture> = {};
  private dung: { k: MaCanh; r: Record<string, WebGLTexture> } | null = null;
  private s: TroiDat = { gio: 18, mua: 0, tuyet: 0, suong: 0, den: 1 };
  private h: TroiDat = { ...this.s };
  private mh: [number, number] = [0, 0];
  private luotMo = 0;
  /** Chuột −1..1: cảnh ngoài cửa sổ dịch nhẹ. */
  m: [number, number] = [0, 0];
  /** 0..1: đèn thở theo nhạc. */
  nhip = 0;
  /** 0..1: chớp. Người gọi tự cho tắt dần. */
  chop = 0;
  doc = 1;

  constructor(readonly cv: HTMLCanvasElement, private tai: TaiAnh) {
    this.gl = cv.getContext('webgl2', { antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance' });
    this.khoiDong();
  }
  /** Máy có vẽ được không (có WebGL2 và chưa mất ngữ cảnh). */
  get duoc() { return !!this.gl && !this.gl.isContextLost(); }
  get dangMo() { return this.dung?.k ?? null; }

  private khoiDong() {
    const g = this.gl;
    if (!g) return;
    g.bindBuffer(g.ARRAY_BUFFER, g.createBuffer());
    g.bufferData(g.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), g.STATIC_DRAW);
    g.enableVertexAttribArray(0);
    g.vertexAttribPointer(0, 2, g.FLOAT, false, 0, 0);
  }
  /** Card đồ hoạ vừa trả lại ngữ cảnh: dựng lại từ đầu. */
  async phucHoi() { const k = this.dung?.k; this.P = {}; this.A = {}; this.dung = null; this.khoiDong(); if (k) await this.mo(k); }

  private ct(k: MaCanh): ChuongTrinh {
    const co = this.P[k];
    if (co) return co;
    const g = this.gl!, p = g.createProgram()!;
    const sh = (t: number, ma: string) => { const o = g.createShader(t)!; g.shaderSource(o, ma); g.compileShader(o); g.attachShader(p, o); g.deleteShader(o); };
    sh(g.VERTEX_SHADER, '#version 300 es\nlayout(location=0) in vec2 v; void main(){ gl_Position=vec4(v,0,1); }');
    sh(g.FRAGMENT_SHADER, `${GLSL_CHUNG}${CANH[k]}\nfloat tieu2(){ return ${TIEU2[k].toFixed(2)}; }${DUOI}`);
    g.linkProgram(p);
    if (!g.getProgramParameter(p, g.LINK_STATUS) && !g.isContextLost()) throw new Error(`Cảnh ${k}: máy không dựng được shader. ${g.getProgramInfoLog(p) ?? ''}`);
    const u: ChuongTrinh['u'] = {}, n = Number(g.getProgramParameter(p, g.ACTIVE_UNIFORMS)) || 0;
    for (let i = 0; i < n; i++) { const a = g.getActiveUniform(p, i); if (a) u[a.name] = g.getUniformLocation(p, a.name); }
    return (this.P[k] = { p, u });
  }
  private async anh(t: string, lap: boolean): Promise<WebGLTexture> {
    const co = this.A[t];
    if (co) return co;
    const b = await this.tai(t), g = this.gl;
    if (!g) { b.close?.(); throw new Error('cảnh đã đóng'); }
    const x = g.createTexture()!;
    g.bindTexture(g.TEXTURE_2D, x);
    g.pixelStorei(g.UNPACK_FLIP_Y_WEBGL, false);
    g.texImage2D(g.TEXTURE_2D, 0, g.RGB, g.RGB, g.UNSIGNED_BYTE, b);
    g.generateMipmap(g.TEXTURE_2D);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_MIN_FILTER, g.LINEAR_MIPMAP_LINEAR);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_S, lap ? g.REPEAT : g.CLAMP_TO_EDGE);
    g.texParameteri(g.TEXTURE_2D, g.TEXTURE_WRAP_T, g.CLAMP_TO_EDGE);
    b.close?.();
    return (this.A[t] = x);
  }
  /** false: không vẽ được, hoặc trong lúc tải đã có lượt đổi cảnh mới hơn. */
  async mo(k: MaCanh): Promise<boolean> {
    if (!this.duoc) return false;
    const luot = ++this.luotMo, [p, n] = ANH_CANH[k];
    const ds: Record<string, [string, boolean]> = { m0: ['may0', true], m1: ['may1', true] };
    if (p) { ds.pT = [`${p}_troi`, false]; ds.pD = [`${p}_den`, false]; ds.pM = [`${p}_mat`, false]; }
    (n === 'pho' ? ['pho_troi', 'pho_nang', 'pho_dem', 'pho_xa'] : ['nui_mau', 'nui_sang', 'nui_mat']).forEach((t, i) => { ds[`a${i}`] = [t, false]; });
    const r: Record<string, WebGLTexture> = {};
    await Promise.all(Object.entries(ds).map(async ([u, [t, lap]]) => { r[u] = await this.anh(t, lap); }));
    if (luot !== this.luotMo || !this.duoc) return false;
    this.ct(k);
    this.dung = { k, r };
    return true;
  }
  dat(o: Partial<TroiDat>, ngay = false) { Object.assign(this.s, o); if (ngay) Object.assign(this.h, o); }

  /** Vẽ một khung. t = giây của cảnh, dt = giây từ khung trước. */
  ve(t: number, dt = 0.016) {
    if (!this.dung || !this.duoc) return;
    const g = this.gl!, h = this.h, s = this.s, e = 1 - Math.exp(-dt * 1.6);
    let dg = s.gio - h.gio;
    if (dg > 12) dg -= 24;
    if (dg < -12) dg += 24;
    h.gio = (h.gio + dg * e + 24) % 24;
    for (const k of ['mua', 'tuyet', 'suong', 'den'] as const) h[k] += (s[k] - h[k]) * e;
    this.mh[0] += (this.m[0] - this.mh[0]) * Math.min(1, dt * 3);
    this.mh[1] += (this.m[1] - this.mh[1]) * Math.min(1, dt * 3);
    const { p, u } = this.ct(this.dung.k);
    g.useProgram(p);
    g.viewport(0, 0, this.cv.width, this.cv.height);
    let i = 0;
    for (const [k, x] of Object.entries(this.dung.r)) { if (!u[k]) continue; g.activeTexture(g.TEXTURE0 + i); g.bindTexture(g.TEXTURE_2D, x); g.uniform1i(u[k]!, i++); }

    const G = h.gio, dem = Math.min(1, Math.max(0, G < 12 ? 5.6 - G : G - 18.3)), am = Math.max(h.mua, h.tuyet * 0.55, h.suong * 0.6);
    const xam = (c: Mau, k: number, f: number): Mau => { const l = (c[0] + c[1] + c[2]) / 3; const q = (v: number, m: number) => (v + (l * m - v) * k) * f; return [q(c[0], 0.94), q(c[1], 1), q(c[2], 1.08)]; };
    const cop = Math.max(0, Math.min(1, this.chop)), them = (c: Mau, k: number): Mau => [c[0] + cop * k * 0.72, c[1] + cop * k * 0.82, c[2] + cop * k];
    const [z0, r0, n0, a0] = mauGio(G);
    const zen = them(xam(z0, am * 0.75, 1 - am * 0.12), 0.34), hor = them(xam(r0, am * 0.7, 1 - am * 0.34), 0.46), amb = them(xam(a0, am * 0.5, 1 - am * 0.28), 0.22);
    const nang: Mau = [n0[0] * (1 - am * 0.85), n0[1] * (1 - am * 0.85), n0[2] * (1 - am * 0.85)];
    const ngay = (G - 5.4) / 13, toi = ((G + 24 - 18.6) % 24) / 11, cung = (x: number) => Math.sin(Math.PI * Math.min(1, Math.max(0, x)));
    const sun: [number, number] = dem > 0.5 ? [0.2 + 0.62 * toi, 0.5 - 0.34 * cung(toi)] : [0.86 - 0.66 * ngay, 1.02 - 0.92 * cung(ngay)];

    const f1 = (k: string, v: number) => { if (u[k]) g.uniform1f(u[k]!, v); };
    const f2 = (k: string, v: [number, number]) => { if (u[k]) g.uniform2f(u[k]!, v[0], v[1]); };
    const f3 = (k: string, v: Mau) => { if (u[k]) g.uniform3f(u[k]!, v[0], v[1], v[2]); };
    f2('R', [this.cv.width, this.cv.height]); f2('M', this.mh); f1('T', t); f1('gio', G); f1('mua', h.mua); f1('tuyet', h.tuyet); f1('suong', h.suong);
    f1('dem', dem); f1('den', h.den); f1('nhip', this.nhip); f1('tieu', tamNgang(this.dung.k, this.doc)); f1('doc', this.doc);
    f3('zen', zen); f3('hor', hor); f3('nang', nang); f3('amb', amb); f2('sun', sun);
    g.drawArrays(g.TRIANGLES, 0, 3);
  }
  /** Trả bộ nhớ card đồ hoạ. Không gọi loseContext: canvas còn dùng lại (React chạy effect hai lần) thì ngữ cảnh đã mất là mất luôn. */
  huy() { this.luotMo++; this.dung = null; const g = this.gl; if (g) { Object.values(this.A).forEach((x) => g.deleteTexture(x)); Object.values(this.P).forEach((x) => g.deleteProgram(x.p)); } this.A = {}; this.P = {}; this.gl = null; }
}

export interface MayCanh {
  canh: CanhSong;
  /** Đổi cảnh, chồng mờ từ khung hình cũ sang. false ⇒ hãy để ảnh tĩnh. */
  doi(k: MaCanh): Promise<boolean>;
  dat(o: Partial<TroiDat>, ngay?: boolean): void;
  /** Tiếng sấm báo tới: gần 0..1. Giảm chuyển động thì bỏ qua. */
  chop(gan: number): void;
  /** ms trung bình giữa hai khung, tỉ lệ điểm ảnh đang dùng. */
  so(): { ms: number; tiLe: number; rong: number; cao: number };
  huy(): void;
}
/** Vẽ khoảng 30 khung mỗi giây: cảnh tĩnh lặng không cần hơn, đỡ nóng máy. */
const KHUNG_MS = 32;

/** Cảnh + vòng vẽ. `cu` là canvas 2D phủ trên để chuyển cảnh; `nhip` trả mức nhạc 0..1. */
export function batCanh(o: { khung: HTMLElement; cv: HTMLCanvasElement; cu: HTMLCanvasElement; tai: TaiAnh; nhip?: () => number; mat?: () => void }): MayCanh {
  const c = new CanhSong(o.cv, o.tai);
  const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, truoc = 0, muot = 33, ti = 1, veLai = true, hien = true, t0 = 20, chopLuc = -1e9, chopTo = 0, demKhung = 0;
  const io = new IntersectionObserver((e) => { hien = e[e.length - 1]!.isIntersecting; });
  io.observe(o.khung);
  const khungMoi = (ngay: boolean, dt: number) => {
    const W = o.khung.clientWidth, H = o.khung.clientHeight;
    if (!W || !H) return;
    c.doc = tiLeDoc(W, H);
    const q = Math.min(1.5, window.devicePixelRatio || 1) * ti, w = Math.max(2, Math.round(W * q)), h = Math.max(2, Math.round(H * q));
    if (o.cv.width !== w || o.cv.height !== h) { o.cv.width = w; o.cv.height = h; veLai = true; }
    if (!mq.matches) { t0 += dt; c.ve(t0, dt); } else if (veLai || ngay) { c.ve(t0, 9); }
    veLai = false;
  };
  const vong = (t: number) => {
    raf = requestAnimationFrame(vong);
    if (!hien || document.hidden || !c.duoc) { truoc = 0; return; }
    if (!truoc) { truoc = t - KHUNG_MS; }
    const kh = t - truoc;
    if (kh < KHUNG_MS - 5) return;
    truoc = t;
    // Máy chậm (giữa hai khung hơn 46 ms) ⇒ bớt điểm ảnh từng nấc, tới nửa thì thôi.
    // Một lần khựng lẻ (tải ảnh, mở bảng) không tính: phải chậm đều chừng 3 giây.
    if (kh < 160) { muot += (kh - muot) * 0.04; if (++demKhung > 70 && muot > 46 && ti > 0.5) { ti = Math.max(0.5, ti - 0.12); muot = 33; demKhung = 0; } }
    const n = o.nhip?.() ?? 0;
    c.nhip += (n - c.nhip) * 0.35;
    const x = (t - chopLuc) / 1000;
    // Hai nháy, nháy sau yếu hơn, cách nhau 0,38 giây: dưới ngưỡng ba nháy mỗi giây.
    c.chop = x < 1.6 ? chopTo * (Math.exp(-x * 7) + (x > 0.38 ? 0.55 * Math.exp(-(x - 0.38) * 5) : 0)) : 0;
    khungMoi(false, Math.min(0.1, kh / 1000));
  };
  raf = requestAnimationFrame(vong);
  const mat = (e: Event) => { e.preventDefault(); o.mat?.(); };
  const lai = () => { void c.phucHoi().then(() => { veLai = true; }); };
  o.cv.addEventListener('webglcontextlost', mat);
  o.cv.addEventListener('webglcontextrestored', lai);
  return {
    canh: c,
    async doi(k) {
      const co = c.dangMo && c.duoc;
      if (co) { // chụp khung đang hiện (vẽ rồi chép ngay trong cùng một lượt, khỏi phải giữ bộ đệm vẽ)
        khungMoi(true, 0);
        c.ve(t0, 0);
        o.cu.width = o.cv.width; o.cu.height = o.cv.height;
        o.cu.getContext('2d')?.drawImage(o.cv, 0, 0);
        o.cu.style.transition = 'none'; o.cu.style.opacity = '1';
      }
      const ok = await c.mo(k).catch((e: unknown) => { if (c.duoc) console.warn('[không gian] cảnh', e); return false; });
      veLai = true;
      if (ok) khungMoi(true, 0);
      if (co) requestAnimationFrame(() => requestAnimationFrame(() => { o.cu.style.transition = ''; o.cu.style.opacity = '0'; }));
      return ok || !!c.dangMo;
    },
    dat(x, ngay) { c.dat(x, ngay); veLai = true; },
    chop(gan) { if (!mq.matches) { chopLuc = performance.now(); chopTo = 0.25 + 0.5 * gan; } },
    so: () => ({ ms: Math.round(muot * 10) / 10, tiLe: ti, rong: o.cv.width, cao: o.cv.height }),
    huy() { cancelAnimationFrame(raf); io.disconnect(); o.cv.removeEventListener('webglcontextlost', mat); o.cv.removeEventListener('webglcontextrestored', lai); c.huy(); },
  };
}
