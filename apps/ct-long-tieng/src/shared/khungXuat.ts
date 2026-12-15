/**
 * MAU — chọn ĐÚNG khung mà bản xuất hiện ở một giây dựng, để "khung màu thật" / người tách (main › khungMauThat) không
 * lệch bản xuất một khung.
 *
 * Bản xuất (`lenhXuat`): đầu vào clip tua `-ss a` (giây nguồn a ⇒ mốc 0) rồi `fps=30` làm tròn GẦN NHẤT: ô khung n (giây
 * n/30 của clip) lấy khung nguồn CUỐI CÙNG có (pts − a) < (n + ½)/30 (khung 60 fps: khung sau; 24 fps: ô trống lặp khung
 * trước). Còn `-ss tn` của khung màu thật trước đây lấy khung ĐẦU TIÊN có pts ≥ tn ⇒ lệch +1 khung khi tn nằm giữa hai mốc
 * 1/30 (dừng sau khi phát — gần như luôn thế) hoặc khi nguồn lệch lưới quá nửa khung (iPhone VFR: khung ở k/30 + 0,0117 s).
 * Đọc cửa sổ [hết − D, hết) với hết = a + (n + ½)/30 rồi lấy khung CUỐI = đúng khung của bản xuất.
 */

/** Cửa sổ đọc (giây nguồn): `-ss ss -t dai -i tệp` ⇒ khung cuối cùng giải mã ra là khung bản xuất. */
export function cuaSoKhungXuat(a: number, tn: number, fps = 30, D = 0.1): { ss: number; dai: number } {
  const n = Math.max(0, Math.floor((tn - a) * fps + 1e-6));
  const het = a + (n + 0.5) / fps;
  const ss = Math.max(a, het - D);
  return { ss, dai: het - ss };
}

/** Khung bản xuất chọn (pts tuyệt đối) trong danh sách pts nguồn — mô phỏng `fps` làm tròn gần nhất; để test. */
export function khungXuatTai(pts: number[], a: number, tn: number, fps = 30): number | null {
  const n = Math.max(0, Math.floor((tn - a) * fps + 1e-6));
  let chon: number | null = null;
  for (const p of pts) if (p >= a && Math.round((p - a) * fps + 1e-9) <= n && (chon === null || p > chon)) chon = p;
  return chon;
}
