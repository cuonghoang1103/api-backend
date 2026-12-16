/**
 * KHUNG043 — clip + ô khung mà BẢN XUẤT hiện ở giây dựng T của chuỗi clip nối thẳng (khung xem khi dừng, khung màu thật,
 * khung nháp). Mép clip của bản xuất nằm trên lưới khung của cả bài (`khungXuat.ts › oKhungChuoi`, `lenhXuat` cắt mỗi luồng
 * clip đúng số khung giữa hai mốc lưới) ⇒ ô khung của clip thứ 2 trở đi KHÔNG suy được từ "giây nguồn của T", và trong nửa
 * khung quanh mép clip bản xuất có thể đang hiện clip KỀ BÊN.
 *
 * Mô hình được: clip tốc độ KHÔNG ĐỔI (1, 0,5×, 2×…) không có chuyển cảnh VÀO (tay cầm trước dời gốc luồng clip; tay cầm
 * sau của clip đứng trước chuyển cảnh không dời gì — khoảng xfade do khung nháp lo). Clip sau chuyển cảnh vẫn nằm trên lưới
 * (đo: xfade 0,4 s ở clip 3, clip 4–5 vẫn bắt đầu đúng ô `oDauClip`). Còn lại (đường cong tốc độ, phát ngược, đóng băng — đi
 * tệp dựng sẵn) ⇒ null, nơi gọi giữ cách cũ.
 */
import type { Clip } from './duAn';
import { giaiChuyen } from './hieuUng';
import { oKhungChuoi, soKhungClip } from './khungXuat';
import { buocToc, coDoiToc, daiDung } from './toc';

/** Tốc độ không đổi của clip; null = đường cong / ngược / đóng băng. */
export function tocKhongDoi(c: Clip): number | null {
  if (c.nguoc || c.dongBang) return null;
  if (!coDoiToc(c)) return 1;
  const b = buocToc(c);
  return b.length && b.every((x) => Math.abs(x.v - b[0].v) < 1e-9) ? b[0].v : null;
}

const coChuyenVao = (ch: Clip[], i: number) => i > 0 && i < ch.length && !!ch[i].chuyen && !!giaiChuyen(ch[i].chuyen!.kieu);

export interface KhungXuatO {
  /** Clip bản xuất đang hiện (có thể là clip kề của clip timeline ở mép clip). */
  i: number;
  /** Ô khung trong luồng của clip (0 = khung đầu clip). */
  m: number;
  /** Tốc độ không đổi của clip. */
  v: number;
  /** Số khung bản xuất của clip. */
  so: number;
}

/** Ô khung bản xuất ở T; null = clip đó không mô hình được (giữ cách cũ). */
export function khungXuatO(ch: Clip[], T: number, fps = 30): KhungXuatO | null {
  const dai = ch.map((c) => daiDung(c));
  const x = oKhungChuoi(dai, T, fps);
  if (!x) return null;
  const v = tocKhongDoi(ch[x.i]);
  if (v === null || coChuyenVao(ch, x.i)) return null;
  return { ...x, v, so: soKhungClip(dai, fps)[x.i] };
}

/**
 * Giới hạn giây nguồn (khung bản xuất phải < giới hạn): tốc độ 1 ⇒ đầu vào `-t (b − a)` đo từ khung đầu đọc được
 * (mốc tua + `d0`), nên khung ngay sau b vẫn có thể lọt vào; đổi tốc độ ⇒ `trim=end=b` cắt đúng b.
 */
export const hanNguon = (c: Pick<Clip, 'a' | 'b'>, v: number, moc: number, d0: number): number => (Math.abs(v - 1) > 1e-9 ? c.b : moc + Math.max(0, d0) + (c.b - c.a));
