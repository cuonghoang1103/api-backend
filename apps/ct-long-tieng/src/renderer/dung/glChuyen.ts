/**
 * Chuyển cảnh GL Transitions (GLSL trong kho CT Studio) — vẽ bằng WebGL ngay trong renderer.
 * CÙNG một hàm vẽ cho "Xem chuyển cảnh thật" và cho bản xuất (main lấy khung hai bên chỗ nối bằng ffmpeg, renderer
 * vẽ shader, gửi PNG lại) ⇒ bản xuất khớp đúng cái đã xem.
 */
import { duongDanGL } from '../../shared/hieuUng';
import { urlKho } from './KhoLuoi';

const VS = 'attribute vec2 p; varying vec2 _uv; void main() { _uv = p * 0.5 + 0.5; gl_Position = vec4(p, 0.0, 1.0); }';

/** Bọc mã một chuyển cảnh theo chuẩn gl-transitions (`vec4 transition(vec2 uv)`, `getFromColor`, `progress`, `ratio`). */
export function bocShader(src: string): string {
  return `precision highp float;
varying vec2 _uv;
uniform sampler2D from, to;
uniform float progress, ratio;
vec4 getFromColor(vec2 uv) { return texture2D(from, uv); }
vec4 getToColor(vec2 uv) { return texture2D(to, uv); }
${src}
void main() { gl_FragColor = transition(_uv); }`;
}

export interface ThamSoGL { kieu: string; ten: string; gt: number[] }

/** Tham số mặc định khai trong chú thích: `uniform vec2 d; // = vec2(1.0, 0.0)` hoặc dạng khối chú thích sau tên. */
export function docThamSo(src: string): ThamSoGL[] {
  const ra: ThamSoGL[] = [];
  for (const dong of src.split('\n')) {
    const m = /^\s*uniform\s+(\w+)\s+(\w+)\s*(?:\/\*\s*=\s*(.+?)\s*\*\/)?\s*;\s*(?:\/\/\s*=\s*(.+?)\s*;?\s*)?$/.exec(dong);
    if (!m) continue;
    const v = (m[3] ?? m[4] ?? '').trim();
    if (!v) continue;
    const gt = v === 'true' ? [1] : v === 'false' ? [0] : (v.replace(/^[a-z]+\d?\s*\(/i, '').match(/-?\d*\.?\d+(?:e-?\d+)?/gi) ?? []).map(Number);
    if (gt.length) ra.push({ kieu: m[1], ten: m[2], gt });
  }
  return ra;
}

const boDem = new Map<string, Promise<string>>();
/** Mã GLSL của chuyển cảnh `ten` (đọc từ kho, nhớ đệm). */
export function taiShaderGL(ten: string): Promise<string> {
  let p = boDem.get(ten);
  if (!p) {
    p = fetch(urlKho(duongDanGL(ten))).then((r) => {
      if (!r.ok) throw new Error(`Không tìm thấy chuyển cảnh "${ten}" trong kho CT Studio.`);
      return r.text();
    });
    p.catch(() => boDem.delete(ten));
    boDem.set(ten, p);
  }
  return p;
}

/** Bộ vẽ một chuyển cảnh GL ở cỡ W×H. */
export class VeGL {
  readonly canvas: HTMLCanvasElement;
  private gl: WebGLRenderingContext;
  private ct: WebGLProgram | null = null;
  private tex: [WebGLTexture, WebGLTexture];

  constructor(W: number, H: number) {
    this.canvas = document.createElement('canvas');
    this.canvas.width = W;
    this.canvas.height = H;
    const gl = this.canvas.getContext('webgl', { preserveDrawingBuffer: true, premultipliedAlpha: false, antialias: false });
    if (!gl) throw new Error('Máy này không mở được WebGL — không vẽ được chuyển cảnh GL.');
    this.gl = gl;
    const buf = gl.createBuffer();
    gl.bindBuffer(gl.ARRAY_BUFFER, buf);
    gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 1, -1, -1, 1, -1, 1, 1, -1, 1, 1]), gl.STATIC_DRAW);
    const tao = () => {
      const t = gl.createTexture()!;
      gl.bindTexture(gl.TEXTURE_2D, t);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_S, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_WRAP_T, gl.CLAMP_TO_EDGE);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MIN_FILTER, gl.LINEAR);
      gl.texParameteri(gl.TEXTURE_2D, gl.TEXTURE_MAG_FILTER, gl.LINEAR);
      return t;
    };
    this.tex = [tao(), tao()];
  }

  /** Nạp mã shader; lỗi biên dịch ⇒ ném lỗi tiếng Việt kèm dòng đầu của nhật ký. */
  nap(src: string): void {
    const gl = this.gl;
    if (/uniform\s+sampler2D/.test(src)) throw new Error('Chuyển cảnh này cần thêm ảnh phụ (bản đồ dịch chuyển / luma) — app chưa hỗ trợ, chọn kiểu khác.');
    const bd = (loai: number, ma: string) => {
      const s = gl.createShader(loai)!;
      gl.shaderSource(s, ma);
      gl.compileShader(s);
      if (!gl.getShaderParameter(s, gl.COMPILE_STATUS)) throw new Error(`Shader chuyển cảnh lỗi: ${(gl.getShaderInfoLog(s) ?? '').split('\n')[0]}`);
      return s;
    };
    const ct = gl.createProgram()!;
    gl.attachShader(ct, bd(gl.VERTEX_SHADER, VS));
    gl.attachShader(ct, bd(gl.FRAGMENT_SHADER, bocShader(src)));
    gl.linkProgram(ct);
    if (!gl.getProgramParameter(ct, gl.LINK_STATUS)) throw new Error(`Shader chuyển cảnh lỗi: ${gl.getProgramInfoLog(ct) ?? ''}`);
    gl.useProgram(ct);
    const p = gl.getAttribLocation(ct, 'p');
    gl.enableVertexAttribArray(p);
    gl.vertexAttribPointer(p, 2, gl.FLOAT, false, 0, 0);
    gl.uniform1i(gl.getUniformLocation(ct, 'from'), 0);
    gl.uniform1i(gl.getUniformLocation(ct, 'to'), 1);
    gl.uniform1f(gl.getUniformLocation(ct, 'ratio'), this.canvas.width / this.canvas.height);
    for (const u of docThamSo(src)) {
      const l = gl.getUniformLocation(ct, u.ten);
      if (!l) continue;
      const g = u.gt;
      if (u.kieu === 'float') gl.uniform1f(l, g[0]);
      else if (u.kieu === 'int' || u.kieu === 'bool') gl.uniform1i(l, Math.round(g[0]));
      else if (u.kieu === 'vec2') gl.uniform2f(l, g[0], g[1] ?? g[0]);
      else if (u.kieu === 'vec3') gl.uniform3f(l, g[0], g[1] ?? g[0], g[2] ?? g[0]);
      else if (u.kieu === 'vec4') gl.uniform4f(l, g[0], g[1] ?? g[0], g[2] ?? g[0], g[3] ?? g[0]);
      else if (u.kieu === 'ivec2') gl.uniform2i(l, Math.round(g[0]), Math.round(g[1] ?? g[0]));
    }
    this.ct = ct;
  }

  /** Vẽ một khung: `a` = cảnh đi, `b` = cảnh tới, `p` = 0..1. */
  ve(a: TexImageSource, b: TexImageSource, p: number): void {
    const gl = this.gl;
    if (!this.ct) throw new Error('Chưa nạp shader.');
    gl.viewport(0, 0, this.canvas.width, this.canvas.height);
    gl.pixelStorei(gl.UNPACK_FLIP_Y_WEBGL, true);
    [a, b].forEach((x, k) => {
      gl.activeTexture(k ? gl.TEXTURE1 : gl.TEXTURE0);
      gl.bindTexture(gl.TEXTURE_2D, this.tex[k]);
      gl.texImage2D(gl.TEXTURE_2D, 0, gl.RGBA, gl.RGBA, gl.UNSIGNED_BYTE, x);
    });
    gl.uniform1f(gl.getUniformLocation(this.ct, 'progress'), p);
    gl.clearColor(0, 0, 0, 1);
    gl.clear(gl.COLOR_BUFFER_BIT);
    gl.drawArrays(gl.TRIANGLES, 0, 6);
  }

  png(): Promise<Blob> {
    return new Promise((res, rej) => this.canvas.toBlob((b) => (b ? res(b) : rej(new Error('Không đọc được khung GL.'))), 'image/png'));
  }

  huy(): void { this.gl.getExtension('WEBGL_lose_context')?.loseContext(); }
}

const anh = async (b: Uint8Array | null): Promise<ImageBitmap> => {
  if (!b) throw new Error('Thiếu khung chuyển cảnh.');
  // UNPACK_FLIP_Y_WEBGL KHÔNG áp cho ImageBitmap ⇒ lật ngay lúc tạo (gốc toạ độ GL ở dưới-trái).
  return createImageBitmap(new Blob([b as BlobPart], { type: 'image/png' }), { imageOrientation: 'flipY' });
};

/**
 * Vẽ mọi chỗ nối GL của một phiên xuất: đọc khung hai bên từ main, vẽ shader, gửi PNG lại.
 * `giu` = true ⇒ trả thêm các khung đã vẽ (để xem thử ngay trong app).
 */
export async function veChuyenGLPhien(phien: string, bao?: (da: number, tong: number) => void, giu = false): Promise<Array<{ i: number; ten: string; khung: ImageBitmap[] }>> {
  const r = await window.ctlt.xuatCanhGL(phien);
  if (!r.ok) throw new Error(r.loi ?? 'Không lấy được khung chuyển cảnh.');
  const ds = r.canh ?? [];
  const tong = ds.reduce((s, c) => s + c.so, 0);
  let da = 0;
  const ra: Array<{ i: number; ten: string; khung: ImageBitmap[] }> = [];
  for (const c of ds) {
    const v = new VeGL(c.rong, c.cao);
    const khung: ImageBitmap[] = [];
    try {
      v.nap(await taiShaderGL(c.ten));
      for (let k = 0; k < c.so; k += 1) {
        const [a, b] = await Promise.all([anh(await window.ctlt.xuatDocCanh(phien, c.i, 'a', k)), anh(await window.ctlt.xuatDocCanh(phien, c.i, 'b', k))]);
        v.ve(a, b, k / c.so);
        a.close();
        b.close();
        if (giu) khung.push(await createImageBitmap(v.canvas));
        else {
          const kq = await window.ctlt.xuatKhungCanh(phien, c.i, k, new Uint8Array(await (await v.png()).arrayBuffer()));
          if (!kq.ok) throw new Error(kq.loi ?? 'Không gửi được khung chuyển cảnh.');
        }
        da += 1;
        bao?.(da, tong);
      }
    } catch (e) {
      throw new Error(`Chuyển cảnh "${c.ten}" (trước clip ${c.i + 1}): ${(e as Error).message}`);
    } finally {
      v.huy();
    }
    ra.push({ i: c.i, ten: c.ten, khung });
  }
  return ra;
}
