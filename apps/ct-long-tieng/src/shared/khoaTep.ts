/**
 * Khoá bộ đệm theo TỆP (đo video `do-video.json`, tư liệu xem trước proxy / sóng âm / dải ảnh trong userData/tu-lieu).
 * Trước 16/12 khoá = đường dẫn + cỡ + mtime: tệp KHÁC được chép vào đúng đường dẫn cũ mà giữ nguyên mtime và trùng cỡ
 * (ditto / cp -p / khôi phục từ bản sao lưu, mục thư viện tạo lại cùng tên) ⇒ dùng nhầm proxy + số đo của tệp cũ
 * (J6 gặp khi thử: proxy của mục mới là hình của tệp trước). Thêm inode: tệp chép/tạo mới luôn có inode mới, còn tệp
 * không đổi giữ nguyên inode ⇒ không làm lại tư liệu thừa. Đổi khoá ⇒ tư liệu cũ được tạo lại một lần (nền, ưu tiên thấp).
 */
export function chuoiKhoaTep(p: string, st: { size: number; mtimeMs: number; ino: number | bigint }): string {
  return `${p}\u0000${st.size}\u0000${st.mtimeMs}\u0000${String(st.ino)}`;
}
