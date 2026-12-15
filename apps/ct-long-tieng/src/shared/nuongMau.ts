/**
 * Nướng MÀU TOÀN BÀI (`duAn.mau`) thành một LUT 3D bằng CHÍNH chuỗi ffmpeg của bản xuất (`hieuUng.ts › locMau`), để khung
 * xem vẽ đúng màu bản xuất qua WebGL (xemLook.ts) thay cho CSS gần đúng (sepia/saturate — lệch ΔE00 4–10, đo 15/12/2026).
 *
 * Cách làm: ảnh lưới N³ điểm RGB, viết THẲNG ở YUV 4:2:0 709 tv như khung video giải mã (tính trong JS — đổi rgb24⇒yuv bằng swscale
 * lệch −1,3/255; vào yuv444p thì swscale đi đường làm tròn khác, lệch −2/255), mỗi điểm một ô 4×4 (đọc lại 2×2 giữa) ⇒ `locMau` (LUT · nhánh trộn · nhiệt độ · eq · bánh xe · đường cong · HSL) ⇒ RGB 709 ⇒ đọc lại ⇒ .cube.
 * Chỉ nướng phép theo-từng-điểm-ảnh; tối viền / hạt / làm mịn / lớp phủ giữ cách xem cũ (phụ thuộc vị trí hoặc thời gian).
 */
import type { MauToanBai } from './hieuUng';
import { locMau } from './hieuUng';
import { doiMau } from './mau709';

/** Số điểm lưới mỗi chiều (33 như J6 / bản xuất LUT thông dụng). */
export const N_NUONG = 33;
/** Cỡ ô mỗi điểm lưới: 4×4 — chuỗi xuất có bước rgba⇒yuv420p (lấy mẫu sắc độ ½) + phóng sắc độ song tuyến, ô 2×2 thì
 * trộn màu ô bên cạnh (đo: lệch −2/255); ô 4×4 rồi chỉ đọc 2×2 giữa thì mọi bộ lọc sắc độ chỉ chạm trong ô. */
const O = 4;
/** Rộng ảnh lưới làm tròn lên bội 32: swscale (yuv420p⇒rgba) với rộng KHÔNG chia hết 16 rơi về đường C làm tròn khác
 * đường SIMD mà video thật (1920, 3840…) đi — đo: xám 128 ra 126. */
const rongLuoi = (N: number) => Math.ceil((N * N * O) / 32) * 32;

/** Phần nướng được của màu toàn bài (bỏ tối viền, hạt, làm mịn, lớp phủ); null = không có gì để nướng. */
export function mauNuongDuoc(m: MauToanBai): MauToanBai | null {
  const c: MauToanBai = { ...m, hat: 0, toiVien: 0, lamMin: 0, lopPhu: null };
  const bx = c.banhXe && [...c.banhXe.toi, ...c.banhXe.trung, ...c.banhXe.sang].some((x) => Math.abs(x) > 1e-3);
  const hsl = Object.values(c.hsl ?? {}).some((v) => v && (v.sac || v.bao || v.sang));
  const co = (!!c.lut && c.lutManh > 1e-3) || !!c.sang || !!c.tuongPhan || !!c.baoHoa || !!c.nhietDo || bx || hsl || (c.duongCong?.length ?? 0) >= 2;
  if (!co) return null;
  if (!c.lut || c.lutManh <= 1e-3) { c.lut = null; c.lutTen = ''; }
  return c;
}

/** Khoá bộ nhớ đệm: đổi khoá ⇔ phải nướng lại. */
export const khoaNuong = (m: MauToanBai | null): string => (m ? JSON.stringify([m.lut, m.lut ? m.lutManh : 0, m.sang, m.tuongPhan, m.baoHoa, m.nhietDo, m.banhXe ?? null, m.duongCong ?? null, m.hsl ?? null]) : '');

/** Lệnh ffmpeg: đọc ảnh lưới yuv420p ở stdin, ghi ảnh kết quả rgb24 ra stdout. `lut` = đường dẫn tuyệt đối của .cube trong kho. */
export function lenhNuong(m: MauToanBai, lut: string | null, N = N_NUONG): { args: string[]; W: number; H: number } {
  const W = rongLuoi(N);
  const H = N * O;
  const loc = [`[0:v]${doiMau('yuv420p')}[nv]`, ...locMau(m, lut, '[nv]', '[nm]'), `[nm]${doiMau('rgb24')}[nr]`];
  return {
    W, H,
    args: ['-hide_banner', '-nostdin', '-v', 'error', '-f', 'rawvideo', '-pix_fmt', 'yuv420p', '-s', `${W}x${H}`, '-i', 'pipe:0',
      '-filter_complex', loc.join(';'), '-map', '[nr]', '-frames:v', '1', '-f', 'rawvideo', '-pix_fmt', 'rgb24', 'pipe:1'],
  };
}

/** Ảnh lưới (yuv420p, BT.709 tv): điểm (r, g, b) ở ô (x = r + N·g, y = b), mỗi ô O×O điểm ảnh. */
export function anhLuoi(N = N_NUONG): Buffer {
  const W = rongLuoi(N);
  const H = N * O;
  const b = Buffer.alloc((W * H * 3) / 2);
  const C = W * H;
  const Q = C / 4;
  for (let bl = 0; bl < N; bl += 1) for (let g = 0; g < N; g += 1) for (let r = 0; r < N; r += 1) {
    const [R, G, B] = [r, g, bl].map((i) => i / (N - 1));
    const y = 0.2126 * R + 0.7152 * G + 0.0722 * B;
    const Y = Math.round(16 + 219 * y);
    const U = Math.round(128 + 224 * ((B - y) / 1.8556));
    const V = Math.round(128 + 224 * ((R - y) / 1.5748));
    for (let dy = 0; dy < O; dy += 1) for (let dx = 0; dx < O; dx += 1) b[(bl * O + dy) * W + (r + N * g) * O + dx] = Y;
    for (let dy = 0; dy < O / 2; dy += 1) for (let dx = 0; dx < O / 2; dx += 1) {
      const c = (bl * (O / 2) + dy) * (W / 2) + (r + N * g) * (O / 2) + dx;
      b[C + c] = U; b[C + Q + c] = V;
    }
  }
  return b;
}

/** Ảnh kết quả ⇒ RGBA Float32 (x = R nhanh nhất, rồi G, rồi B — đúng thứ tự .cube / texImage3D), trung bình 2×2 giữa ô. */
export function lutTuAnh(ra: Buffer, N = N_NUONG): Float32Array {
  const W = rongLuoi(N);
  const du = new Float32Array(N * N * N * 4);
  for (let bl = 0; bl < N; bl += 1) for (let g = 0; g < N; g += 1) for (let r = 0; r < N; r += 1) {
    const s = [0, 0, 0];
    for (let dy = 1; dy < 3; dy += 1) for (let dx = 1; dx < 3; dx += 1) {
      const p = (((bl * O + dy) * W) + (r + N * g) * O + dx) * 3;
      s[0] += ra[p]; s[1] += ra[p + 1]; s[2] += ra[p + 2];
    }
    const i = (r + N * g + N * N * bl) * 4;
    du[i] = s[0] / (4 * 255); du[i + 1] = s[1] / (4 * 255); du[i + 2] = s[2] / (4 * 255); du[i + 3] = 1;
  }
  return du;
}
