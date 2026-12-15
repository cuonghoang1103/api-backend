/**
 * MAU — người tách (Vision, "chữ sau người" / xoá phông) và vật roto "trước" (J3) ở khung xem phải mang CÙNG màu với
 * nền: bản xuất dán lại người lấy từ CHÍNH khung đã qua cả chuỗi màu (J6 lớp màu → màu toàn bài → look K1, xem
 * `lenhXuat` › tachNguoi: lượt 1 `chiHinh` ra [vc] đã chỉnh màu, lượt 2 alphamerge mặt nạ lên [vc]). Ảnh người main trả
 * về (`khungMau(…, 'nguoi')`) là khung GỐC ⇒ trước đây dán thẳng lên canvas phủ thì người lệch màu nền (ΔE00 ~7).
 * Ở đây chỉ lấy ALPHA của ảnh người, còn điểm màu lấy từ canvas LookXem (đã vẽ đúng chuỗi màu như nền), rồi phủ tối viền
 * CSS của màu toàn bài (lớp `.xem-toi-vien` nằm DƯỚI canvas phủ nên không tự phủ lên người).
 */

/** Canvas 2D tối thiểu dùng ở đây (để test được không cần DOM). */
export interface Ve2d {
  globalCompositeOperation: string;
  fillStyle: unknown;
  clearRect(x: number, y: number, w: number, h: number): void;
  drawImage(img: CanvasImageSource, x: number, y: number, w: number, h: number): void;
  fillRect(x: number, y: number, w: number, h: number): void;
  save(): void;
  restore(): void;
  setTransform(a: number, b: number, c: number, d: number, e: number, f: number): void;
  createRadialGradient(x0: number, y0: number, r0: number, x1: number, y1: number, r1: number): { addColorStop(o: number, c: string): void };
}
export interface CanvasTam { width: number; height: number; getContext(k: '2d'): Ve2d | null }

/**
 * Người (alpha của `nguoi`) tô bằng điểm màu của `mau` (canvas LookXem, cỡ bất kỳ — phủ kín khung) ⇒ vẽ vào `tam` W×H.
 * `mau` null (dự án không có màu toàn bài / J6 / look) ⇒ trả nguyên `nguoi` như trước.
 */
export function nguoiTheoMau(nguoi: CanvasImageSource, mau: CanvasImageSource | null, W: number, H: number, tam: CanvasTam, toiVien = 0): CanvasImageSource {
  if (!mau) return nguoi;
  if (tam.width !== W) tam.width = W;
  if (tam.height !== H) tam.height = H;
  const c = tam.getContext('2d');
  if (!c) return nguoi;
  c.save();
  c.globalCompositeOperation = 'source-over';
  c.clearRect(0, 0, W, H);
  c.drawImage(nguoi, 0, 0, W, H);
  // Giữ alpha của người, thay điểm màu bằng khung đã chỉnh màu (đúng chỗ đó).
  c.globalCompositeOperation = 'source-in';
  c.drawImage(mau, 0, 0, W, H);
  c.globalCompositeOperation = 'source-atop';
  veToiVien(c, W, H, toiVien);
  c.restore();
  return tam as unknown as CanvasImageSource;
}

/**
 * Tối viền của màu toàn bài = y hệt `.xem-toi-vien` (styles.css): radial-gradient(ellipse at center, transparent 45%,
 * rgba(0,0,0,0.85) 100%) với độ mờ toiVien. Ellipse farthest-corner: bán trục = nửa cạnh × √2 ⇒ vẽ tròn bán kính W/2·√2
 * rồi co dọc theo H/W. Dùng cho thứ vẽ trên canvas phủ (nằm TRÊN lớp CSS đó) mà bản xuất lại có tối viền (lấy từ [vc]).
 */
export function veToiVien(c: Ve2d, W: number, H: number, toiVien: number): void {
  if (!(toiVien > 0)) return;
  c.save();
  c.setTransform(1, 0, 0, H / W, 0, 0);
  const g = c.createRadialGradient(W / 2, W / 2, 0, W / 2, W / 2, (W / 2) * Math.SQRT2);
  g.addColorStop(0.45, 'rgba(0,0,0,0)');
  g.addColorStop(1, `rgba(0,0,0,${(0.85 * Math.min(1, toiVien)).toFixed(4)})`);
  c.fillStyle = g;
  c.fillRect(0, 0, W, W);
  c.restore();
}
