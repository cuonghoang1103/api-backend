/**
 * Xem trước LOOK (K1) bằng WebGL2 — CÙNG tham số với bản xuất (`thamSoLook` ở shared/look.ts), dựng lại từng khâu của
 * chuỗi ffmpeg trong shader để khung xem ≈ khung xuất:
 *   ghép (nền mờ + video đúng vị trí) → LUT 3D (độ mạnh) + quang sai (kênh đỏ lấy ở toạ độ phóng to quanh tâm, như
 *   extractplanes+scale+crop) → [quầng: độ sáng Rec.709 của ĐẦU VÀO (trước LUT) thu 1/8 hộp (scale area) → cắt ngưỡng
 *   ×mx (lut) → Gauss ngang/dọc (gblur) → phóng song tuyến → screen với độ mờ từng kênh doMo] → tối viền (cos⁴ của
 *   `vignette`, bản xuất dùng mặt nạ tĩnh × multiply) → hạt (Gauss σ = 0,57·Sy·255/219 theo khung ở lưới Wg×Hg, phóng
 *   song tuyến; bản xuất cộng trên Y) → khung đen.
 * Trước look: lớp màu J6 (xemMauLop.ts) rồi MÀU TOÀN BÀI (LUT nướng từ chuỗi `locMau` của bản xuất — xemMauDuAn.ts).
 * Hạt là ngẫu nhiên nên chỉ khớp THỐNG KÊ (độ lệch chuẩn, cỡ hạt), không khớp từng điểm.
 * Mọi bộ đệm giữ "hàng 0 = mép TRÊN ảnh"; chỉ lượt cuối lật ra canvas.
 */
import type { Look, ThamSoLook } from '../../shared/look';
import { NOISE_LECH_TREN_S, NOISE_SIGMA_TREN_S, thamSoLook } from '../../shared/look';
import { urlKho } from '../cauNoi';
import type { LopMau } from '../../shared/mauLop';
import { MayMauLop } from './xemMauLop';
import type { LutNuong } from './xemMauDuAn';

const VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FS_GHEP = `#version 300 es
precision highp float;
uniform sampler2D uVid; uniform sampler2D uNen; uniform vec4 uRect; uniform vec2 uWH; uniform int uCoNen; uniform int uCoVid;
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy; // hàng 0 của bộ đệm = mép trên ảnh
  vec4 c = vec4(0.0, 0.0, 0.0, 1.0);
  if (uCoNen == 1) c = vec4(texture(uNen, p / uWH).rgb, 1.0);
  vec2 q = (p - uRect.xy) / uRect.zw;
  if (uCoVid == 1 && q.x >= 0.0 && q.y >= 0.0 && q.x <= 1.0 && q.y <= 1.0) c = vec4(texture(uVid, q).rgb, 1.0);
  o = c;
}`;

const FS_MAU = `#version 300 es
precision highp float; precision highp sampler3D;
uniform sampler2D uSrc; uniform sampler3D uLut; uniform float uLutN; uniform float uLutManh; uniform vec2 uWH;
uniform int uCa; uniform vec4 uCaR; // Wr, Hr, ox, oy
out vec4 o;
vec3 lut(vec3 c) {
  if (uLutManh <= 0.0) return c;
  vec3 t = (clamp(c, 0.0, 1.0) * (uLutN - 1.0) + 0.5) / uLutN;
  return mix(c, texture(uLut, t).rgb, uLutManh);
}
void main() {
  vec2 p = gl_FragCoord.xy;
  vec3 c = lut(texture(uSrc, p / uWH).rgb);
  if (uCa == 1) {
    vec2 r = (p + uCaR.zw) / uCaR.xy; // điểm ảnh x của bản phóng Wr×Hr cắt từ (ox, oy) ⇒ toạ độ chuẩn trong ảnh gốc
    c.r = lut(texture(uSrc, r).rgb).r;
  }
  o = vec4(c, 1.0);
}`;

const FS_THU = `#version 300 es
precision highp float;
uniform sampler2D uSrc; uniform vec2 uWH; uniform vec2 uWHq; uniform float uNguong; uniform float uMx;
out vec4 o;
float y709(vec2 p) { return dot(texture(uSrc, p / uWH).rgb, vec3(0.2126, 0.7152, 0.0722)); }
void main() {
  // Trung bình hộp k×k (scale=area) của độ sáng ĐẦU VÀO: 4×4 mẫu song tuyến, mỗi mẫu = 2×2 điểm (k = 8 ⇒ đủ 64 điểm).
  vec2 k = uWH / uWHq; vec2 goc = (gl_FragCoord.xy - 0.5) * k;
  float s = 0.0;
  for (int i = 0; i < 4; i++) for (int j = 0; j < 4; j++) s += y709(goc + (vec2(float(i), float(j)) * 2.0 + 1.0) * k / 8.0);
  float v = floor(s / 16.0 * 255.0 + 0.5);
  o = vec4(vec3(clamp((v - uNguong) * (255.0 / (255.0 - uNguong)) * uMx, 0.0, 255.0) / 255.0), 1.0);
}`;

const FS_NHOE = `#version 300 es
precision highp float;
uniform sampler2D uSrc; uniform vec2 uWHq; uniform vec2 uHuong; uniform float uSigma;
out vec4 o;
void main() {
  int r = int(ceil(uSigma * 3.0));
  vec3 s = vec3(0.0); float w = 0.0;
  for (int i = -32; i <= 32; i++) {
    if (i < -r || i > r) continue;
    float g = exp(-0.5 * float(i * i) / (uSigma * uSigma));
    s += g * texture(uSrc, (gl_FragCoord.xy + uHuong * float(i)) / uWHq).rgb; w += g;
  }
  o = vec4(s / w, 1.0);
}`;

const FS_CUOI = `#version 300 es
precision highp float;
uniform sampler2D uSrc; uniform sampler2D uQuang; uniform vec2 uWH; uniform int uCoQuang; uniform vec3 uMauQuang;
uniform float uGoc; uniform int uHat; uniform float uS; uniform vec2 uWHg; uniform float uKhung; uniform float uBars;
out vec4 o;
uint hash(uvec3 v) {
  v = v * 1664525u + 1013904223u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y;
  v ^= v >> 16u; v.x += v.y * v.z; v.y += v.z * v.x; v.z += v.x * v.y; return v.x ^ v.y ^ v.z;
}
float gauss(ivec2 o2) {
  uint h1 = hash(uvec3(uvec2(o2), uint(uKhung)));
  uint h2 = hash(uvec3(uvec2(o2) + uvec2(7919u, 104729u), uint(uKhung) + 31u));
  float u1 = (float(h1 >> 8u) + 0.5) / 16777216.0; float u2 = float(h2 >> 8u) / 16777216.0;
  return sqrt(-2.0 * log(u1)) * cos(6.2831853 * u2);
}
float hat(vec2 px) { // px: chỉ số điểm ảnh (hàng 0 = trên)
  float sig = ${NOISE_SIGMA_TREN_S} * uS, lech = ${NOISE_LECH_TREN_S} * uS;
  if (uWHg.x >= uWH.x - 0.5) return gauss(ivec2(px)) * sig + lech;
  vec2 s = (px + 0.5) * uWHg / uWH - 0.5; vec2 i0 = floor(s); vec2 f = s - i0;
  ivec2 a = ivec2(clamp(i0, vec2(0.0), uWHg - 1.0)); ivec2 b = ivec2(clamp(i0 + 1.0, vec2(0.0), uWHg - 1.0));
  float n00 = gauss(a), n10 = gauss(ivec2(b.x, a.y)), n01 = gauss(ivec2(a.x, b.y)), n11 = gauss(b);
  return mix(mix(n00, n10, f.x), mix(n01, n11, f.x), f.y) * sig + lech;
}
void main() {
  vec2 px = vec2(gl_FragCoord.x - 0.5, uWH.y - gl_FragCoord.y + 0.5 - 1.0); // lật: canvas hàng 0 = dưới
  vec2 uv = (px + 0.5) / uWH;
  vec3 c = texture(uSrc, uv).rgb;
  if (uCoQuang == 1) { float g = texture(uQuang, uv).r; c = c + uMauQuang * g * (1.0 - c); } // screen, độ mờ từng kênh = doMo
  if (uGoc > 0.0) {
    vec2 xy = trunc(px - uWH / 2.0); float dmax = length(uWH / 2.0); float dn = length(xy) / dmax;
    float k = dn > 1.0 ? 0.0 : pow(cos(uGoc * dn), 4.0);
    c *= k;
  }
  if (uHat == 1) c += hat(px) / 255.0;
  if (px.y < uBars || px.y >= uWH.y - uBars) c = vec3(0.0);
  o = vec4(clamp(c, 0.0, 1.0), 1.0);
}`;

type Tex = { t: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };

/** `video` có thể là ẢNH (MAU: khung người tách ở main — đi đúng chuỗi màu như video, xem nguoiMau.ts). */
export interface NguonVe { video: HTMLVideoElement | HTMLImageElement | null; rect: { x: number; y: number; w: number; h: number } | null; nen: HTMLCanvasElement | null }

/** Bộ vẽ look trên một canvas (WebGL2). */
export class MayLook {
  private gl: WebGL2RenderingContext;
  private ct: Record<string, WebGLProgram> = {};
  private loc = new Map<WebGLProgram, Map<string, WebGLUniformLocation | null>>();
  private tex: Record<string, Tex> = {};
  private tVid: WebGLTexture;
  private tNen: WebGLTexture;
  private lut = new Map<string, { t: WebGLTexture; n: number } | 'dang' | 'loi'>();
  private tLutRong: WebGLTexture;
  /** Đo hiệu năng: số khung đã vẽ + tổng ms CPU của `ve`. */
  do = { khung: 0, ms: 0 };
  /** Chỉnh màu nhiều lớp (J6) — chạy sau ghép, trước look. */
  mauLop: MayMauLop | null = null;
  /** Màu toàn bài nướng sẵn (sau J6, trước look) — nạp lại khi khoá đổi. */
  private duAn: { khoa: string; t: WebGLTexture; n: number } | null = null;

  constructor(public canvas: HTMLCanvasElement) {
    const gl = canvas.getContext('webgl2', { premultipliedAlpha: false, preserveDrawingBuffer: true, antialias: false, alpha: false });
    if (!gl) throw new Error('Máy không có WebGL2.');
    this.gl = gl;
    for (const [k, fs] of Object.entries({ ghep: FS_GHEP, mau: FS_MAU, thu: FS_THU, nhoe: FS_NHOE, cuoi: FS_CUOI })) this.ct[k] = this.ctrinh(fs);
    this.tVid = this.tex2d();
    this.tNen = this.tex2d();
    this.tLutRong = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, this.tLutRong);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA8, 1, 1, 1, 0, gl.RGBA, gl.UNSIGNED_BYTE, new Uint8Array(4));
  }

  private ctrinh(fs: string): WebGLProgram {
    const gl = this.gl;
    const sh = (loai: number, src: string) => {
      const s = gl.createShader(loai)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Shader look: ${gl.getShaderInfoLog(s)}`);
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Shader look: ${gl.getProgramInfoLog(p)}`);
    this.loc.set(p, new Map());
    return p;
  }

  private u(p: WebGLProgram, ten: string): WebGLUniformLocation | null {
    const m = this.loc.get(p)!;
    if (!m.has(ten)) m.set(ten, this.gl.getUniformLocation(p, ten));
    return m.get(ten)!;
  }

  private tex2d(): WebGLTexture {
    const gl = this.gl;
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
    return t;
  }

  private bo(ten: string, w: number, h: number): Tex {
    const gl = this.gl;
    const c = this.tex[ten];
    if (c && c.w === w && c.h === h) return c;
    if (c) { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.fb); }
    const t = this.tex2d();
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    this.tex[ten] = { t, fb, w, h };
    return this.tex[ten];
  }

  /** Nạp LUT .cube của kho (một lần mỗi tệp). Trả null khi chưa sẵn (đang tải / lỗi) — gọi `ve` lại sau. */
  napLut(rel: string, xong: () => void): { t: WebGLTexture; n: number } | null {
    const c = this.lut.get(rel);
    if (c && c !== 'dang' && c !== 'loi') return c;
    if (!c) {
      this.lut.set(rel, 'dang');
      void fetch(urlKho(rel)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))).then((s) => {
        const { n, du } = docCube(s);
        const gl = this.gl;
        const t = gl.createTexture()!;
        gl.bindTexture(gl.TEXTURE_3D, t);
        gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
        gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
        for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.CLAMP_TO_EDGE);
        gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, n, n, n, 0, gl.RGBA, gl.FLOAT, du);
        this.lut.set(rel, { t, n });
        xong();
      }).catch(() => this.lut.set(rel, 'loi'));
    }
    return null;
  }

  private chay(p: WebGLProgram, dich: Tex | null, w: number, h: number, dat: () => void): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dich ? dich.fb : null);
    gl.viewport(0, 0, w, h);
    gl.useProgram(p);
    dat();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private gan(p: WebGLProgram, ten: string, don: number, t: WebGLTexture, loai: number = this.gl.TEXTURE_2D): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + don);
    gl.bindTexture(loai, t);
    gl.uniform1i(this.u(p, ten), don);
  }

  /** Vẽ một khung: `W×H` = cỡ khung xuất; `khung` = số thứ tự khung (hạt đổi theo khung). Trả false nếu LUT chưa sẵn. */
  ve(look: Look, nguon: NguonVe, W: number, H: number, khung: number, khiLutXong: () => void, lopMau: LopMau[] = [], mauDuAn: LutNuong | null = null): boolean {
    const t0 = performance.now();
    const gl = this.gl;
    if (this.canvas.width !== W) this.canvas.width = W;
    if (this.canvas.height !== H) this.canvas.height = H;
    const p: ThamSoLook = thamSoLook(look, W, H);
    const lut = look.lut && p.lutManh > 0 ? this.napLut(look.lut, khiLutXong) : null;
    const v = nguon.video;
    const coVid = !!(v && (v instanceof HTMLImageElement ? v.complete && v.naturalWidth : v.readyState >= 2 && v.videoWidth) && nguon.rect);
    if (coVid) {
      gl.bindTexture(gl.TEXTURE_2D, this.tVid);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, v!);
    }
    if (nguon.nen) {
      gl.bindTexture(gl.TEXTURE_2D, this.tNen);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nguon.nen);
    }
    const A = this.bo('ghep', W, H);
    const B = this.bo('mau', W, H);
    const pg = this.ct.ghep;
    this.chay(pg, A, W, H, () => {
      this.gan(pg, 'uVid', 0, this.tVid);
      this.gan(pg, 'uNen', 1, this.tNen);
      const r = nguon.rect ?? { x: 0, y: 0, w: 1, h: 1 };
      gl.uniform4f(this.u(pg, 'uRect'), r.x, r.y, r.w, r.h);
      gl.uniform2f(this.u(pg, 'uWH'), W, H);
      gl.uniform1i(this.u(pg, 'uCoNen'), nguon.nen ? 1 : 0);
      gl.uniform1i(this.u(pg, 'uCoVid'), coVid ? 1 : 0);
    });
    let goc = lopMau.length ? (this.mauLop ??= new MayMauLop(gl)).ap(A.t, W, H, lopMau, khiLutXong) : A.t; // J6
    const pm = this.ct.mau;
    const ld = mauDuAn ? this.lutDuAn(mauDuAn) : null;
    if (ld) { // màu toàn bài: cùng chương trình LUT, độ mạnh 1, không quang sai
      const D = this.bo('duAn', W, H);
      const src = goc;
      this.chay(pm, D, W, H, () => {
        this.gan(pm, 'uSrc', 0, src);
        this.gan(pm, 'uLut', 1, ld.t, gl.TEXTURE_3D);
        gl.uniform1f(this.u(pm, 'uLutN'), ld.n);
        gl.uniform1f(this.u(pm, 'uLutManh'), 1);
        gl.uniform2f(this.u(pm, 'uWH'), W, H);
        gl.uniform1i(this.u(pm, 'uCa'), 0);
      });
      goc = D.t;
    }
    this.chay(pm, B, W, H, () => {
      this.gan(pm, 'uSrc', 0, goc);
      this.gan(pm, 'uLut', 1, lut?.t ?? this.tLutRong, gl.TEXTURE_3D);
      gl.uniform1f(this.u(pm, 'uLutN'), lut?.n ?? 1);
      gl.uniform1f(this.u(pm, 'uLutManh'), lut ? p.lutManh : 0);
      gl.uniform2f(this.u(pm, 'uWH'), W, H);
      gl.uniform1i(this.u(pm, 'uCa'), p.ca ? 1 : 0);
      if (p.ca) gl.uniform4f(this.u(pm, 'uCaR'), p.ca.Wr, p.ca.Hr, p.ca.ox, p.ca.oy);
    });
    let Q: Tex | null = null;
    if (p.glow) {
      const { Wq, Hq } = p.glow;
      const q1 = this.bo('q1', Wq, Hq);
      const q2 = this.bo('q2', Wq, Hq);
      const pt = this.ct.thu;
      this.chay(pt, q1, Wq, Hq, () => {
        this.gan(pt, 'uSrc', 0, goc); // quầng lấy từ độ sáng TRƯỚC LUT (như bản xuất)
        gl.uniform2f(this.u(pt, 'uWH'), W, H);
        gl.uniform2f(this.u(pt, 'uWHq'), Wq, Hq);
        gl.uniform1f(this.u(pt, 'uNguong'), Math.round(p.glow!.nguong * 255));
        gl.uniform1f(this.u(pt, 'uMx'), p.glow!.mx);
      });
      const pn = this.ct.nhoe;
      for (const [tu, den, h] of [[q1, q2, [1, 0]], [q2, q1, [0, 1]]] as const) {
        this.chay(pn, den, Wq, Hq, () => {
          this.gan(pn, 'uSrc', 0, tu.t);
          gl.uniform2f(this.u(pn, 'uWHq'), Wq, Hq);
          gl.uniform2f(this.u(pn, 'uHuong'), h[0], h[1]);
          gl.uniform1f(this.u(pn, 'uSigma'), Math.min(10, p.glow!.sigma));
        });
      }
      Q = q1;
    }
    const pc = this.ct.cuoi;
    this.chay(pc, null, W, H, () => {
      this.gan(pc, 'uSrc', 0, B.t);
      this.gan(pc, 'uQuang', 1, Q ? Q.t : B.t);
      gl.uniform2f(this.u(pc, 'uWH'), W, H);
      gl.uniform1i(this.u(pc, 'uCoQuang'), Q ? 1 : 0);
      if (p.glow) gl.uniform3f(this.u(pc, 'uMauQuang'), ...p.glow.doMo);
      gl.uniform1f(this.u(pc, 'uGoc'), p.vignette);
      gl.uniform1i(this.u(pc, 'uHat'), p.hat ? 1 : 0);
      gl.uniform1f(this.u(pc, 'uS'), p.hat ? (p.hat.Sy * 255) / 219 : 0); // bản xuất cộng Sy trên Y ⇒ RGB nhận Sy·255/219
      gl.uniform2f(this.u(pc, 'uWHg'), p.hat?.Wg ?? W, p.hat?.Hg ?? H);
      gl.uniform1f(this.u(pc, 'uKhung'), khung % 100000);
      gl.uniform1f(this.u(pc, 'uBars'), p.bars);
    });
    this.do.khung += 1;
    this.do.ms += performance.now() - t0;
    return !(look.lut && p.lutManh > 0 && !lut);
  }

  /** Nạp (hoặc dùng lại) LUT màu toàn bài theo khoá. */
  private lutDuAn(l: LutNuong): { t: WebGLTexture; n: number } {
    if (this.duAn?.khoa === l.khoa) return this.duAn;
    const gl = this.gl;
    const t = this.duAn?.t ?? gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, t);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.CLAMP_TO_EDGE);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, l.n, l.n, l.n, 0, gl.RGBA, gl.FLOAT, l.du);
    this.duAn = { khoa: l.khoa, t, n: l.n };
    return this.duAn;
  }

  huy(): void {
    const gl = this.gl;
    if (this.duAn) gl.deleteTexture(this.duAn.t);
    for (const x of Object.values(this.tex)) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.fb); }
    for (const x of this.lut.values()) if (typeof x === 'object') gl.deleteTexture(x.t);
    this.mauLop?.huy();
    gl.getExtension('WEBGL_lose_context')?.loseContext();
  }
}

/** Đọc tệp .cube (LUT_3D_SIZE N, R chạy nhanh nhất) ⇒ Float32 RGBA cho texImage3D (x = R, y = G, z = B). */
export function docCube(s: string): { n: number; du: Float32Array } {
  const m = /LUT_3D_SIZE\s+(\d+)/.exec(s);
  const n = m ? Number(m[1]) : 0;
  if (!(n >= 2 && n <= 129)) throw new Error('Tệp .cube không hợp lệ.');
  const du = new Float32Array(n * n * n * 4);
  let k = 0;
  for (const dong of s.split('\n')) {
    const x = dong.trim();
    if (!x || !/^[-\d.]/.test(x)) continue;
    const ph = x.split(/\s+/);
    if (ph.length < 3) continue;
    du[k * 4] = Number(ph[0]); du[k * 4 + 1] = Number(ph[1]); du[k * 4 + 2] = Number(ph[2]); du[k * 4 + 3] = 1;
    k += 1;
    if (k >= n * n * n) break;
  }
  if (k < n * n * n) throw new Error('Tệp .cube thiếu dòng.');
  return { n, du };
}
