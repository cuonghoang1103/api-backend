/**
 * KHÁM PHÁ CÙNG CUONGMINI — danh mục (chip lọc trên trang /kham-pha).
 *
 * `ma`   — mã ổn định, dùng trong URL (`/kham-pha?dm=internet`) và trong trường `danhMuc` của từng video. ĐỪNG đổi
 *          mã đã có video: link người dùng đã chia sẻ sẽ rơi về "Tất cả".
 * `mau`  — hai màu cho bìa dựng sẵn (video "Sắp ra mắt" chưa có ảnh bìa Gemini) và vạch màu trên chip.
 * `thuTu`— thứ tự chip.
 */
export default [
  { ma: 'phim', ten: 'Phim CuongMini', bieuTuong: '🎬', mau: ['#5b3df5', '#0891b2'], thuTu: 0,
    moTa: 'Phim hoạt hình ngắn: CuongMini và những người bạn đi tìm câu trả lời cho những câu hỏi to đùng.' },
  { ma: 'may-tinh', ten: 'Máy tính & phần cứng', bieuTuong: '🖥️', mau: ['#2563eb', '#7c3aed'], thuTu: 1,
    moTa: 'Bên trong chiếc máy bạn đang dùng: transistor, CPU, bộ nhớ, ổ cứng.' },
  { ma: 'internet', ten: 'Internet & mạng', bieuTuong: '🌐', mau: ['#0891b2', '#2563eb'], thuTu: 2,
    moTa: 'Dữ liệu đi từ máy bạn ra thế giới: cáp quang, Wi-Fi, DNS, định tuyến.' },
  { ma: 'ai', ten: 'Trí tuệ nhân tạo', bieuTuong: '🤖', mau: ['#7c3aed', '#db2777'], thuTu: 3,
    moTa: 'AI học, đoán và "sáng tạo" thế nào — và nó sai ở đâu.' },
  { ma: 'lap-trinh', ten: 'Lập trình', bieuTuong: '💻', mau: ['#059669', '#0891b2'], thuTu: 4,
    moTa: 'Từ dòng code bạn gõ tới hệ thống phục vụ hàng triệu người.' },
  { ma: 'toan', ten: 'Toán học', bieuTuong: '📐', mau: ['#d97706', '#dc2626'], thuTu: 5,
    moTa: 'Toán đứng sau mật mã, bản đồ, máy tính — kể bằng hình, không bằng công thức khô.' },
  { ma: 'khoa-hoc', ten: 'Khoa học', bieuTuong: '🔬', mau: ['#16a34a', '#0d9488'], thuTu: 6,
    moTa: 'Vật lý, hoá học trong đồ vật hằng ngày: pin, màn hình, GPS.' },
  { ma: 'vu-tru', ten: 'Vũ trụ', bieuTuong: '🚀', mau: ['#1e1b4b', '#7c3aed'], thuTu: 7,
    moTa: 'Ánh sáng, vệ tinh, tàu thăm dò — công nghệ đi xa nhất của loài người.' },
  { ma: 'dai-duong', ten: 'Đại dương', bieuTuong: '🌊', mau: ['#0c4a6e', '#0891b2'], thuTu: 8,
    moTa: 'Thế giới dưới nước: âm thanh, áp suất, dòng hải lưu và robot lặn.' },
  { ma: 'lich-su', ten: 'Lịch sử công nghệ', bieuTuong: '📜', mau: ['#92400e', '#d97706'], thuTu: 9,
    moTa: 'Những phát minh, sự cố và con người làm nên thế giới số.' },
  { ma: 'bao-mat', ten: 'An ninh mạng', bieuTuong: '🛡️', mau: ['#991b1b', '#7c3aed'], thuTu: 10,
    moTa: 'Kẻ gian tấn công thế nào, và bạn tự bảo vệ ra sao.' },
  { ma: 'doi-song', ten: 'Công nghệ đời sống', bieuTuong: '☕', mau: ['#be185d', '#d97706'], thuTu: 11,
    moTa: 'Mã QR, thanh toán chạm, thuật toán gợi ý — công nghệ bạn chạm vào mỗi ngày.' },
];
