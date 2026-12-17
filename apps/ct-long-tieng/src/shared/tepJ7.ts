/**
 * Tệp dựng sẵn cho clip CHẠY NGƯỢC / ĐÓNG BĂNG KHUNG (J7) — dùng CHUNG cho xem trước và bản xuất ⇒ hai bên đọc đúng
 * một tệp, khớp từng khung. Hàm thuần, có test (`tepJ7.test.ts`).
 *
 * - Chạy ngược: bộ lọc `reverse` của ffmpeg GIỮ MỌI KHUNG của đầu vào trong RAM (1080p ≈ 3 MB/khung ⇒ 30 s @30 fps ≈ 8 GB;
 *   4K gấp 4) — nên KHÔNG đặt `reverse` vào đồ thị lọc của bản xuất. Main dựng một tệp ngược theo TỪNG ĐOẠN ngắn (mỗi
 *   đoạn vừa ngân sách RAM, `doanNguoc`) rồi nối các đoạn theo thứ tự đảo (concat, không mã hoá lại). Tệp R phủ khúc
 *   nguồn [A, B]: giây p của R = giây nguồn B − p.
 * - Đóng băng: một tệp khung đứng 30 s (đủ cho mọi độ dài) của khung tại giây nguồn t, giữ YUV (không qua RGB).
 *
 * Clip ánh xạ sang "clip phát xuôi" trên tệp đó (`clipTrenTep`) ⇒ đường cong tốc độ, chuyển cảnh, look, keyframe âm lượng…
 * chạy y như clip thường. Nguồn của clip ánh xạ là `@j7:<khoá>`.
 */
import type { Clip } from './duAn';
import { DONG_BANG_MAX } from './toc';

export type YeuCauJ7 =
  | { loai: 'nguoc'; nguon: string; ban: 'vi' | 'viGoc'; a: number; b: number }
  | { loai: 'dong'; nguon: string; ban: 'vi' | 'viGoc'; t: number };

export const TIEN_TO_J7 = '@j7:';
/** Độ dài tệp khung đứng. */
export const DAI_TEP_DONG = DONG_BANG_MAX;

const r3 = (x: number) => Math.round(x * 1000) / 1000;

/** Tệp cần cho clip (null = clip thường). `ban` = bản video của nguồn (vi / viGoc) — như xem trước & bản xuất chọn. */
export function yeuCauJ7(c: Clip, ban: 'vi' | 'viGoc'): YeuCauJ7 | null {
  if (c.dongBang) return { loai: 'dong', nguon: c.nguon, ban, t: r3(c.a) };
  if (c.nguoc) {
    // Khúc của clip nằm trong tệp ngược đã dựng ⇒ dùng chung (tách clip không phải dựng lại); kéo mép ra ngoài ⇒ tệp mới.
    const trong = c.a >= c.nguoc.a - 1e-6 && c.b <= c.nguoc.b + 1e-6;
    const [a, b] = trong ? [c.nguoc.a, c.nguoc.b] : [c.a, c.b];
    return { loai: 'nguoc', nguon: c.nguon, ban, a: r3(a), b: r3(b) };
  }
  return null;
}

export const khoaJ7 = (y: YeuCauJ7): string => (y.loai === 'nguoc' ? `nguoc|${y.ban}|${y.nguon}|${y.a}|${y.b}` : `dong|${y.ban}|${y.nguon}|${y.t}`);

/**
 * Ngược của `khoaJ7` (nguồn `@j7:<khoá>` trong chuỗi PHÁT renderer gửi cho main — khung xem khi dừng): null = không phải
 * khoá J7 hợp lệ. Tên mục có thể chứa "|" ⇒ tách số từ HAI ĐẦU.
 */
export function yeuCauTuKhoa(khoa: string): YeuCauJ7 | null {
  const p = khoa.split('|');
  if (p[0] === 'nguoc' && p.length >= 5) return kiemYeuCauJ7({ loai: 'nguoc', ban: p[1], nguon: p.slice(2, -2).join('|'), a: Number(p[p.length - 2]), b: Number(p[p.length - 1]) });
  if (p[0] === 'dong' && p.length >= 4) return kiemYeuCauJ7({ loai: 'dong', ban: p[1], nguon: p.slice(2, -1).join('|'), t: Number(p[p.length - 1]) });
  return null;
}

/** Đổi giây nguồn của các vệt (reframe / tự zoom) sang giây của tệp; `moc` có ⇒ khung đứng: một điểm gần mốc nhất ở giây 0. */
function doiVet<T extends number[]>(ds: T[] | undefined, f: (t: number) => number, moc?: number): T[] | undefined {
  if (!ds?.length) return undefined;
  if (moc !== undefined) {
    let gan = ds[0];
    for (const p of ds) if (Math.abs(p[0] - moc) < Math.abs(gan[0] - moc)) gan = p;
    return [[0, ...gan.slice(1)] as T];
  }
  return ds.map((p) => [r3(f(p[0])), ...p.slice(1)] as T).sort((x, y) => x[0] - y[0]);
}

/**
 * Clip phát XUÔI trên tệp J7 (nguồn `@j7:<khoá>`), cùng thời lượng dựng với clip gốc. Bỏ tiếng tách / tiếng thay (tệp
 * ngược mang tiếng ngược của chính nó; khung đứng không tiếng).
 */
export function clipTrenTep(c: Clip, y: YeuCauJ7): Clip {
  const z: Clip = { ...c, nguon: `${TIEN_TO_J7}${khoaJ7(y)}` };
  delete z.amNguon;
  if (y.loai === 'dong') {
    const t0 = c.a;
    z.a = 0; z.b = c.dongBang ?? 1;
    delete z.dongBang; delete z.toc; delete z.duongCong; delete z.diemToc; delete z.cuaSo; delete z.tiengToc; delete z.noiSuy; delete z.nguoc;
    const th = doiVet(c.theo, (t) => t, t0);
    if (th) z.theo = th; else delete z.theo;
    const tz = doiVet(c.tuZoom, (t) => t, t0);
    if (tz) z.tuZoom = tz; else delete z.tuZoom;
    return z;
  }
  const B = y.b;
  z.a = r3(B - c.b); z.b = r3(B - c.a);
  delete z.nguoc;
  const th = doiVet(c.theo, (t) => B - t);
  if (th) z.theo = th; else delete z.theo;
  const tz = doiVet(c.tuZoom, (t) => B - t);
  if (tz) z.tuZoom = tz; else delete z.tuZoom;
  return z;
}

/**
 * Chuỗi phát (xem trước) / chuỗi xuất: clip J7 ⇒ clip trên tệp (nếu tệp đã có — `co(khoá)`), chưa có thì tạm phát
 * xuôi / gần đứng (thời lượng vẫn đúng). Clip thường giữ nguyên (cùng đối tượng ⇒ React không vẽ lại thừa).
 */
export function chuoiTrenTep(ch: Clip[], banCua: (nguon: string) => 'vi' | 'viGoc', co: (khoa: string) => boolean): Clip[] {
  let doi = false;
  const ra = ch.map((c) => {
    const y = yeuCauJ7(c, banCua(c.nguon));
    if (!y) return c;
    doi = true;
    if (co(khoaJ7(y))) return clipTrenTep(c, y);
    if (y.loai === 'dong') {
      // Chưa có tệp: phát khúc nguồn thật chậm (0,1×) — vẫn đúng thời lượng; tệp dựng xong (< 1 s) thì thay.
      const z: Clip = { ...c, b: c.a + (c.dongBang ?? 1) * 0.1, toc: 0.1 };
      delete z.dongBang;
      return z;
    }
    const z: Clip = { ...c };
    delete z.nguoc;
    return z;
  });
  return doi ? ra : ch;
}

/** Ngân sách RAM cho một đoạn của bộ lọc `reverse` (byte) và độ dài đoạn (giây, theo lưới khung). */
export const RAM_DOAN_NGUOC = 768 * 1024 * 1024;
export function doanNguoc(rong: number, cao: number, fps: number, bitSau = 8, ram = RAM_DOAN_NGUOC): number {
  const byteKhung = rong * cao * 1.5 * (bitSau > 8 ? 2 : 1);
  const f = Math.max(1, Math.min(120, fps || 30));
  const khung = Math.max(8, Math.floor(ram / Math.max(1, byteKhung)));
  return Math.max(8, Math.min(Math.round(f * 10), khung)) / f;
}

/** Các đoạn [ss, dài] của khúc [a, b] (giây nguồn) — dựng mỗi đoạn ngược rồi nối theo thứ tự đảo. */
export function chiaDoan(a: number, b: number, doan: number): Array<{ ss: number; dai: number }> {
  const ra: Array<{ ss: number; dai: number }> = [];
  for (let s = a; s < b - 1e-6; s += doan) ra.push({ ss: r3(s), dai: r3(Math.min(doan, b - s)) });
  return ra;
}

/** Kiểm yêu cầu renderer gửi qua IPC (dữ liệu KHÔNG tin). */
export function kiemYeuCauJ7(v: unknown): YeuCauJ7 | null {
  if (typeof v !== 'object' || !v) return null;
  const o = v as Record<string, unknown>;
  const n = o.nguon;
  if (typeof n !== 'string' || n.length > 255 || /[\\/\u0000]/.test(n) || n === '.' || n === '..') return null;
  const ban = o.ban === 'viGoc' ? 'viGoc' : 'vi';
  const so = (x: unknown): x is number => typeof x === 'number' && Number.isFinite(x) && x >= 0 && x < 1e6;
  if (o.loai === 'dong' && so(o.t)) return { loai: 'dong', nguon: n, ban, t: r3(o.t) };
  if (o.loai === 'nguoc' && so(o.a) && so(o.b) && o.b - o.a >= 0.05 && o.b - o.a <= 3 * 3600) return { loai: 'nguoc', nguon: n, ban, a: r3(o.a), b: r3(o.b) };
  return null;
}
