/**
 * J6 — kính đo trên KHUNG ĐANG XEM (canvas WebGL của LookXem nếu có, không thì thẻ <video>): waveform luma + vectorscope
 * vẽ bằng WebGL2 (mỗi điểm lấy mẫu = một điểm cộng dồn), histogram RGB tính trên ảnh thu nhỏ. Lần vẽ đầu đo thời gian:
 * nhẹ (< 4 ms) thì tự cập nhật ~8 lần/giây, không thì bấm "Đo" bằng tay. Số đo khớp bản xuất: công cụ `do_kinh`.
 */
import { useEffect, useRef, useState } from 'react';
import { tomTatKinh } from '../../shared/mauLop';

const GW = 192;
const GH = 108;
const VS = `#version 300 es
precision highp float;
uniform sampler2D uSrc; uniform int uLoai; uniform ivec2 uG;
out vec3 vMau;
void main() {
  int i = gl_VertexID; vec2 uv = (vec2(float(i % uG.x), float(i / uG.x)) + 0.5) / vec2(uG);
  vec3 c = texture(uSrc, uv).rgb;
  float y = dot(c, vec3(0.2126, 0.7152, 0.0722));
  if (uLoai == 0) { gl_Position = vec4(uv.x * 2.0 - 1.0, y * 1.9 - 0.95, 0.0, 1.0); vMau = vec3(0.35, 1.0, 0.45); }
  else { vec2 cc = vec2((c.b - y) / 1.8556, (c.r - y) / 1.5748) * 1.8; gl_Position = vec4(cc, 0.0, 1.0); vMau = mix(vec3(0.6), c, 0.7); }
  gl_PointSize = 1.0;
}`;
const FS = `#version 300 es
precision highp float; in vec3 vMau; uniform float uK; out vec4 o;
void main() { o = vec4(vMau * uK, 1.0); }`;

class MayKinh {
  gl: WebGL2RenderingContext;
  p: WebGLProgram;
  t: WebGLTexture;
  constructor(cv: HTMLCanvasElement) {
    const gl = cv.getContext('webgl2', { antialias: false, alpha: false, preserveDrawingBuffer: true });
    if (!gl) throw new Error('Không có WebGL2.');
    this.gl = gl;
    const sh = (l: number, s: string) => { const x = gl.createShader(l)!; gl.shaderSource(x, s); gl.compileShader(x); if (!gl.getShaderParameter(x, gl.COMPILE_STATUS)) throw new Error(String(gl.getShaderInfoLog(x))); return x; };
    this.p = gl.createProgram()!;
    gl.attachShader(this.p, sh(gl.VERTEX_SHADER, VS));
    gl.attachShader(this.p, sh(gl.FRAGMENT_SHADER, FS));
    gl.linkProgram(this.p);
    this.t = gl.createTexture()!;
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
    gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
  }
  /** Nạp nguồn ⇒ vẽ waveform (nửa trái) + vectorscope (nửa phải). */
  ve(nguon: TexImageSource): void {
    const gl = this.gl;
    const W = gl.canvas.width; const H = gl.canvas.height;
    gl.bindTexture(gl.TEXTURE_2D, this.t);
    gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, nguon);
    gl.bindFramebuffer(gl.FRAMEBUFFER, null);
    gl.viewport(0, 0, W, H);
    gl.clearColor(0.04, 0.04, 0.05, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.useProgram(this.p);
    gl.enable(gl.BLEND);
    gl.blendFunc(gl.ONE, gl.ONE);
    gl.uniform1i(gl.getUniformLocation(this.p, 'uSrc'), 0);
    gl.uniform2i(gl.getUniformLocation(this.p, 'uG'), GW, GH);
    for (const [loai, x, k] of [[0, 0, 0.09], [1, W / 2, 0.12]] as const) {
      gl.viewport(x, 0, W / 2, H);
      gl.uniform1i(gl.getUniformLocation(this.p, 'uLoai'), loai);
      gl.uniform1f(gl.getUniformLocation(this.p, 'uK'), k);
      gl.drawArrays(gl.POINTS, 0, GW * GH);
    }
    gl.disable(gl.BLEND);
  }
}

/** Nguồn khung đang xem: canvas look/màu (WebGL) nếu đang hiện, không thì video. */
function nguonXem(): HTMLCanvasElement | HTMLVideoElement | null {
  const c = document.querySelector<HTMLCanvasElement>('.khung-ra canvas[aria-label="Xem trước look"]');
  if (c && c.width > 0) return c;
  const v = document.querySelector<HTMLVideoElement>('.khung-ra video');
  return v && v.readyState >= 2 ? v : null;
}

export function KinhDoMau() {
  const cv = useRef<HTMLCanvasElement>(null);
  const cvH = useRef<HTMLCanvasElement>(null);
  const may = useRef<MayKinh | null>(null);
  const [tuDong, datTuDong] = useState<boolean | null>(null);
  const [so, datSo] = useState<ReturnType<typeof tomTatKinh> | null>(null);
  const [ms, datMs] = useState(0);

  const ve = (): number => {
    const n = nguonXem();
    const c = cv.current;
    if (!n || !c) return 0;
    const t0 = performance.now();
    try { may.current ??= new MayKinh(c); } catch { return 0; }
    may.current.ve(n);
    // Histogram: ảnh thu nhỏ 160 px.
    const o = document.createElement('canvas');
    o.width = 160; o.height = 90;
    const c2 = o.getContext('2d', { willReadFrequently: true })!;
    c2.drawImage(n, 0, 0, 160, 90);
    const px = c2.getImageData(0, 0, 160, 90).data;
    const k = tomTatKinh(px, 160, 90);
    const h = cvH.current?.getContext('2d');
    if (h) {
      const hist = [new Array(64).fill(0), new Array(64).fill(0), new Array(64).fill(0)];
      for (let i = 0; i < px.length; i += 4) for (let j = 0; j < 3; j += 1) hist[j][px[i + j] >> 2] += 1;
      h.clearRect(0, 0, 320, 60);
      h.fillStyle = 'rgba(0,0,0,0.55)'; h.fillRect(0, 0, 320, 60);
      const mx = Math.max(1, ...hist.flat());
      h.globalCompositeOperation = 'lighter';
      ['#e33', '#3d3', '#36f'].forEach((m, j) => { h.fillStyle = m; hist[j].forEach((v, i) => { const hh = (v / mx) * 58; h.fillRect(i * 5, 60 - hh, 5, hh); }); });
      h.globalCompositeOperation = 'source-over';
    }
    datSo(k);
    may.current.gl.finish();
    const d = performance.now() - t0;
    datMs(Math.round(d * 10) / 10);
    return d;
  };

  useEffect(() => {
    const h0 = window.setTimeout(() => { const d = ve(); datTuDong(d > 0 && d < 4); }, 300);
    return () => window.clearTimeout(h0);
  }, []); // eslint-disable-line react-hooks/exhaustive-deps
  useEffect(() => {
    if (!tuDong) return undefined;
    const h = window.setInterval(() => { if (document.visibilityState === 'visible') ve(); }, 125);
    return () => window.clearInterval(h);
  }, [tuDong]); // eslint-disable-line react-hooks/exhaustive-deps

  // Đường da trên vectorscope: 123° tính từ +Cb ngược chiều kim đồng hồ.
  const goc = (123 * Math.PI) / 180;
  return (
    <div style={{ display: 'grid', gap: 4 }}>
      <div style={{ position: 'relative' }}>
        <canvas ref={cv} width={512} height={160} aria-label="Waveform luma và vectorscope" style={{ width: '100%', borderRadius: 4, display: 'block' }} />
        <svg viewBox="0 0 512 160" preserveAspectRatio="none" style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none' }} aria-hidden>
          {[0.05, 0.5, 0.95].map((y) => <line key={y} x1={0} x2={256} y1={160 * (1 - y)} y2={160 * (1 - y)} stroke="currentColor" strokeOpacity={0.25} strokeWidth={1} />)}
          <ellipse cx={384} cy={80} rx={128 * 0.9} ry={80 * 0.9} fill="none" stroke="currentColor" strokeOpacity={0.2} />
          <line x1={384} y1={80} x2={384 + Math.cos(goc) * 120} y2={80 - Math.sin(goc) * 76} stroke="currentColor" strokeOpacity={0.45} strokeDasharray="3 3" />
          <line x1={256} x2={256} y1={0} y2={160} stroke="currentColor" strokeOpacity={0.3} />
        </svg>
      </div>
      <canvas ref={cvH} width={320} height={60} aria-label="Histogram RGB" style={{ width: '100%', borderRadius: 4 }} />
      <div className="hang" style={{ gap: 6, flexWrap: 'wrap' }}>
        <button className="nut trong nho" onClick={() => ve()}>Đo</button>
        <label className="hang" style={{ gap: 4 }}><input type="checkbox" checked={!!tuDong} onChange={(e) => datTuDong(e.target.checked)} />Tự cập nhật</label>
        <span className="goi-y">{ms ? `${ms} ms/lần` : ''}</span>
      </div>
      {so && (
        <span className="goi-y">
          Luma {so.lumaMin}–{so.lumaMax} % (TB {so.lumaTB}) · cháy {so.chay} % · bão hoà {so.baoHoaTB}
          {so.tongDa ? ` · tông da ${so.tongDa.lech > 0 ? '+' : ''}${so.tongDa.lech}°` : ''}
        </span>
      )}
    </div>
  );
}
