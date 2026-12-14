/**
 * Thói quen làm video mỗi ngày: "Mẹo hôm nay" (đổi theo ngày) và chuỗi ngày liên tiếp có xuất video. Hàm thuần.
 */

export const MEO: string[] = [
  'Bấm I rồi O để đánh dấu một đoạn, X để cắt bỏ nó — video gốc không bao giờ bị sửa.',
  'Kéo khối chữ trên timeline: điểm đầu/cuối tự "hít" vào đầu phát và mốc. Giữ ⌥ khi kéo để tắt hít.',
  'Phím M đặt mốc ở đầu phát — đánh dấu chỗ hay khi xem lại clip dài, rồi quay lại cắt sau.',
  'Một video 16:9 có thể ra bản TikTok 9:16: tab Khung → 9:16, chọn "Nền mờ" để không mất hình.',
  'Chữ và logo đặt theo khung ra, nên đổi 16:9 ↔ 9:16 chúng vẫn ở đúng chỗ tương đối.',
  'Kéo thanh trượt bao nhiêu lần cũng chỉ là MỘT bước hoàn tác — ⌘Z quay lại trạng thái trước khi kéo.',
  'Ảnh bìa đẹp nhất thường là khung có mặt người + chữ to. Tab Ảnh bìa → "Lấy khung tại đầu phát".',
  'Logo nên là PNG nền trong suốt, đặt góc trên phải, độ đục 80–90 % để không che nội dung.',
  'Video dọc: giữ chữ quan trọng trong 60 % giữa khung — mép trên/dưới bị giao diện TikTok che.',
  'Phụ đề song ngữ giúp người xem học từ: tab Phụ đề → Song ngữ, tiếng Việt to ở dưới.',
  'Trong trình phát, phím 0–9 nhảy tới 0–90 % video; ⇧ + mũi tên tua 30 giây.',
  'Thả nhiều clip mp4/mov từ iPhone hay Pocket 3 vào trang Thư viện để nhập một lượt.',
  'Một video mỗi ngày, dù chỉ 30 giây, tốt hơn một video hoàn hảo mỗi tháng.',
];

export function meoHomNay(ngay = new Date()): string {
  const n = Math.floor(Date.UTC(ngay.getFullYear(), ngay.getMonth(), ngay.getDate()) / 86_400_000);
  return MEO[n % MEO.length];
}

export const ngayCucBo = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;

/** Chuỗi ngày liên tiếp có xuất video, tính tới hôm nay (hôm nay chưa xuất thì tính tới hôm qua — chưa "đứt"). */
export function chuoiNgay(ds: string[], homNay = new Date()): { chuoi: number; homNayXong: boolean } {
  const co = new Set(ds);
  const d = new Date(homNay);
  const homNayXong = co.has(ngayCucBo(d));
  if (!homNayXong) d.setDate(d.getDate() - 1);
  let chuoi = 0;
  while (co.has(ngayCucBo(d))) { chuoi += 1; d.setDate(d.getDate() - 1); }
  return { chuoi, homNayXong };
}
