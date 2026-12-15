/**
 * Xem trước CHỈNH MÀU NHIỀU LỚP (J6) bằng WebGL2 — chạy trong MayLook (xemLook.ts) ngay sau bước ghép, TRƯỚC look.
 * Mỗi khâu của `keHoachMau` = một LUT 3D 33³ nướng bằng CHÍNH hàm của bản xuất (`baLutMau`, RGBA16F, lấy mẫu song tuyến
 * ba chiều như `lut3d interp=trilinear`) + mặt nạ hình tính trong shader theo công thức `giaTriMatNa` (lượng tử 8-bit như
 * khung mặt nạ geq của bản xuất). Bộ đệm giữa các khâu RGBA8 như luồng rgba của ffmpeg.
 * So sánh trước/sau: `soSanhMau` (chia đôi kéo được / giữ để xem gốc) — chỉ ảnh hưởng xem trước.
 */
import { useSyncExternalStore } from 'react';
import { baLutMau, CO_LUT, docCubeRgb, keHoachMau, khoaKhau, lutCanNap, thamSoMatNa, type CubeDoc, type LopMau } from '../../shared/mauLop';
import { urlKho } from '../cauNoi';

// ── Trạng thái so sánh trước/sau (dùng chung TabMau ⇄ LookXem) ─────────────────
export type CheSoSanh = 'tat' | 'chia' | 'goc';
let ss: { che: CheSoSanh; x: number } = { che: 'tat', x: 0.5 };
const ngheSs = new Set<() => void>();
export const soSanhMau = {
  lay: () => ss,
  dat: (x: Partial<typeof ss>) => { ss = { ...ss, ...x }; ngheSs.forEach((f) => f()); },
  nghe: (f: () => void) => { ngheSs.add(f); return () => { ngheSs.delete(f); }; },
};
export const useSoSanhMau = () => useSyncExternalStore(soSanhMau.nghe, soSanhMau.lay);

const VS = `#version 300 es
void main() { vec2 p = vec2(float((gl_VertexID << 1) & 2), float(gl_VertexID & 2)); gl_Position = vec4(p * 2.0 - 1.0, 0.0, 1.0); }`;

const FS_KHAU = `#version 300 es
precision highp float; precision highp sampler3D;
uniform sampler2D uSrc; uniform sampler3D uLut; uniform float uN; uniform vec2 uWH;
uniform int uMat; uniform vec4 uM0; uniform vec4 uM1; uniform int uElip; uniform int uDao;
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy; // hàng 0 của bộ đệm = mép TRÊN ảnh (quy ước MayLook) ⇒ p = chỉ số + 0,5 như giaTriMatNa
  vec3 c = texture(uSrc, p / uWH).rgb;
  vec3 g = texture(uLut, (clamp(c, 0.0, 1.0) * (uN - 1.0) + 0.5) / uN).rgb;
  float m = 1.0;
  if (uMat == 1) {
    vec2 d = p - uM0.xy;
    float u = (d.x * uM1.x + d.y * uM1.y) / uM0.z; float v = (d.y * uM1.x - d.x * uM1.y) / uM0.w;
    float k = uElip == 1 ? length(vec2(u, v)) : max(abs(u), abs(v));
    float t = clamp((k - uM1.z) / (uM1.w - uM1.z), 0.0, 1.0);
    m = 1.0 - t * t * (3.0 - 2.0 * t);
    if (uDao == 1) m = 1.0 - m;
    m = floor(m * 255.0 + 0.5) / 255.0;
  }
  o = vec4(mix(c, clamp(g, 0.0, 1.0), m), 1.0);
}`;

const FS_CHIA = `#version 300 es
precision highp float;
uniform sampler2D uGoc; uniform sampler2D uMoi; uniform vec2 uWH; uniform float uX;
out vec4 o;
void main() {
  vec2 p = gl_FragCoord.xy; vec2 uv = p / uWH; float x = uX * uWH.x;
  vec3 c = p.x < x ? texture(uGoc, uv).rgb : texture(uMoi, uv).rgb;
  if (abs(p.x - x) < max(1.0, uWH.x / 960.0)) c = vec3(1.0);
  o = vec4(c, 1.0);
}`;

type Tex = { t: WebGLTexture; fb: WebGLFramebuffer; w: number; h: number };

export class MayMauLop {
  private ctK: WebGLProgram;
  private ctC: WebGLProgram;
  private tex: Tex[] = [];
  private lut = new Map<string, WebGLTexture>();
  private cube = new Map<string, CubeDoc | 'dang' | 'loi'>();
  /** Đo: số khung + ms CPU (kể cả nướng LUT khi đổi thông số). */
  do = { khung: 0, ms: 0, nuong: 0, msNuong: 0 };

  constructor(private gl: WebGL2RenderingContext) {
    this.ctK = this.ctrinh(FS_KHAU);
    this.ctC = this.ctrinh(FS_CHIA);
  }

  private ctrinh(fs: string): WebGLProgram {
    const gl = this.gl;
    const sh = (loai: number, src: string) => {
      const s = gl.createShader(loai)!;
      gl.shaderSource(s, src);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Shader màu: ${gl.getShaderInfoLog(s)}`);
      return s;
    };
    const p = gl.createProgram()!;
    gl.attachShader(p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(p, sh(gl.FRAGMENT_SHADER, fs));
    gl.linkProgram(p);
    if (!gl.getProgramParameter(p, gl.LINK_STATUS)) throw new Error(`Shader màu: ${gl.getProgramInfoLog(p)}`);
    return p;
  }

  private bo(i: number, w: number, h: number): Tex {
    const gl = this.gl;
    const c = this.tex[i];
    if (c && c.w === w && c.h === h) return c;
    if (c) { gl.deleteTexture(c.t); gl.deleteFramebuffer(c.fb); }
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, t);
    for (const [k, v] of [[gl.TEXTURE_MIN_FILTER, gl.LINEAR], [gl.TEXTURE_MAG_FILTER, gl.LINEAR], [gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE], [gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE]]) gl.texParameteri(gl.TEXTURE_2D, k, v);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA8, w, h, 0, gl.RGBA, gl.UNSIGNED_BYTE, null);
    const fb = gl.createFramebuffer()!;
    gl.bindFramebuffer(gl.FRAMEBUFFER, fb);
    gl.framebufferTexture2D(gl.FRAMEBUFFER, gl.COLOR_ATTACHMENT0, gl.TEXTURE_2D, t, 0);
    this.tex[i] = { t, fb, w, h };
    return this.tex[i];
  }

  /** LUT kho của lớp: tải một lần; null khi chưa xong (gọi `xong` để vẽ lại). */
  private napCube(rel: string, xong: () => void): CubeDoc | null {
    const c = this.cube.get(rel);
    if (c && c !== 'dang' && c !== 'loi') return c;
    if (!c) {
      this.cube.set(rel, 'dang');
      void fetch(urlKho(rel)).then((r) => (r.ok ? r.text() : Promise.reject(new Error(String(r.status))))).then((s) => { this.cube.set(rel, docCubeRgb(s)); xong(); })
        .catch(() => this.cube.set(rel, 'loi'));
    }
    return null;
  }

  /** LUT 3D của một khâu (bộ đệm theo khoá nội dung; giữ ≤ 24 bản). */
  private lutKhau(lops: LopMau[], cubes: Map<string, CubeDoc>): WebGLTexture {
    const k = khoaKhau(lops);
    const c = this.lut.get(k);
    if (c) return c;
    const gl = this.gl;
    const t0 = performance.now();
    const du = baLutMau(lops, cubes, CO_LUT);
    const n = CO_LUT;
    const rgba = new Float32Array(n * n * n * 4);
    for (let i = 0; i < n * n * n; i += 1) { rgba[i * 4] = du[i * 3]; rgba[i * 4 + 1] = du[i * 3 + 1]; rgba[i * 4 + 2] = du[i * 3 + 2]; rgba[i * 4 + 3] = 1; }
    const t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_3D, t);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_3D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    for (const w of [gl.TEXTURE_WRAP_S, gl.TEXTURE_WRAP_T, gl.TEXTURE_WRAP_R]) gl.texParameteri(gl.TEXTURE_3D, w, gl.CLAMP_TO_EDGE);
    gl.texImage3D(gl.TEXTURE_3D, 0, gl.RGBA16F, n, n, n, 0, gl.RGBA, gl.FLOAT, rgba);
    if (this.lut.size >= 24) { const [k0, t1] = this.lut.entries().next().value as [string, WebGLTexture]; gl.deleteTexture(t1); this.lut.delete(k0); }
    this.lut.set(k, t);
    this.do.nuong += 1;
    this.do.msNuong += performance.now() - t0;
    return t;
  }

  private chay(p: WebGLProgram, dich: Tex, w: number, h: number, dat: () => void): void {
    const gl = this.gl;
    gl.bindFramebuffer(gl.FRAMEBUFFER, dich.fb);
    gl.viewport(0, 0, w, h);
    gl.useProgram(p);
    dat();
    gl.drawArrays(gl.TRIANGLES, 0, 3);
  }

  private gan(p: WebGLProgram, ten: string, don: number, t: WebGLTexture, loai: number = this.gl.TEXTURE_2D): void {
    const gl = this.gl;
    gl.activeTexture(gl.TEXTURE0 + don);
    gl.bindTexture(loai, t);
    gl.uniform1i(gl.getUniformLocation(p, ten), don);
  }

  /** Áp chuỗi lớp lên texture `vao` (W×H, hàng 0 = trên) ⇒ texture đã chỉnh. LUT kho chưa tải xong ⇒ trả `vao`. */
  ap(vao: WebGLTexture, W: number, H: number, lops: LopMau[], xong: () => void): WebGLTexture {
    const t0 = performance.now();
    const s = soSanhMau.lay();
    if (s.che === 'goc' || !lops.length) return vao;
    const cubes = new Map<string, CubeDoc>();
    for (const rel of lutCanNap(lops)) { const c = this.napCube(rel, xong); if (!c) return vao; cubes.set(rel, c); }
    const gl = this.gl;
    let cur = vao;
    keHoachMau(lops).forEach((k, i) => {
      const dich = this.bo(i % 2, W, H);
      const lut = this.lutKhau(k.lops, cubes);
      const src = cur;
      this.chay(this.ctK, dich, W, H, () => {
        const p = this.ctK;
        this.gan(p, 'uSrc', 0, src);
        this.gan(p, 'uLut', 1, lut, gl.TEXTURE_3D);
        gl.uniform1f(gl.getUniformLocation(p, 'uN'), CO_LUT);
        gl.uniform2f(gl.getUniformLocation(p, 'uWH'), W, H);
        gl.uniform1i(gl.getUniformLocation(p, 'uMat'), k.matNa ? 1 : 0);
        if (k.matNa) {
          const m = thamSoMatNa(k.matNa, W, H);
          gl.uniform4f(gl.getUniformLocation(p, 'uM0'), m.cx, m.cy, m.rx, m.ry);
          gl.uniform4f(gl.getUniformLocation(p, 'uM1'), m.cos, m.sin, m.e0, m.e1);
          gl.uniform1i(gl.getUniformLocation(p, 'uElip'), m.elip ? 1 : 0);
          gl.uniform1i(gl.getUniformLocation(p, 'uDao'), m.dao ? 1 : 0);
        }
      });
      cur = dich.t;
    });
    if (s.che === 'chia') {
      const dich = this.bo(2, W, H);
      const moi = cur;
      this.chay(this.ctC, dich, W, H, () => {
        this.gan(this.ctC, 'uGoc', 0, vao);
        this.gan(this.ctC, 'uMoi', 1, moi);
        gl.uniform2f(gl.getUniformLocation(this.ctC, 'uWH'), W, H);
        gl.uniform1f(gl.getUniformLocation(this.ctC, 'uX'), s.x);
      });
      cur = dich.t;
    }
    this.do.khung += 1;
    this.do.ms += performance.now() - t0;
    return cur;
  }

  huy(): void {
    const gl = this.gl;
    for (const x of this.tex) if (x) { gl.deleteTexture(x.t); gl.deleteFramebuffer(x.fb); }
    for (const t of this.lut.values()) gl.deleteTexture(t);
  }
}
