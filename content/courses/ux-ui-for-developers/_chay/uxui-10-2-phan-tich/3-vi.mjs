// chay/3-vi.mjs — Kiểm tra báo cáo một trang trong bài làm mẫu (khớp lint-report.mjs trong vi.html).
const md = `# Kiểm thử thanh toán: Báo cáo một trang
Bối cảnh: 5 buổi test có điều phối, 20 phút mỗi buổi, bản v1.4.
Làm tốt: 5/5 chọn gói dưới 25 giây, 5/5 hiểu tổng tiền.

## Lỗi P0/P1 cho sprint 2,0 ngày (F1 + F6 + F2 + F4, dọn 34/44 = 77,3% điểm vướng)
- [P0] F1 (4/5, Mức 4, 0,50 ngày): Nút Gửi mờ như treo | Clip: P2 04:12-04:39 (27s) | Sửa: Giữ nút bật, hiện lỗi dưới ô | Owner: FE (Minh)
- [P0] F6 (1/5, Mức 4, 0,50 ngày): Thẻ quốc tế sập | Clip: P3 07:10-07:38 (28s) | Sửa: Bắt lỗi cổng thanh toán | Owner: BE (An)
- [P1] F2 (3/5, Mức 3, 0,50 ngày): Link mã giảm giá mờ | Clip: P3 06:05-06:34 (29s) | Sửa: Đổi thành nút có viền | Owner: FE (Minh)

Hoãn P1: F3 (1,00 ngày, mã đơn khuất). Ghép vừa 0,25 ngày thừa: F4. Backlog: F5.
Test lại: 3 người mới vào thứ Sáu sau khi sửa.`;

const words = md.trim().split(/\s+/).length;
const items = md.split('\n').filter((l) => /^- \[P[01]\]/.test(l.trim()));
const clipRe = /Clip:\s*P\d+\s+\d{2}:\d{2}-\d{2}:\d{2}\s+\((\d+)s\)/;
const ownerRe = /Owner:\s*\S+/;
const missingClip = items.filter((l) => !clipRe.test(l)).length;
const missingOwner = items.filter((l) => !ownerRe.test(l)).length;
const maxSec = Math.max(0, ...items.map((l) => Number(l.match(clipRe)?.[1] ?? 0)));
const ok =
  words <= 350 &&
  items.length >= 3 &&
  items.length <= 5 &&
  !missingClip &&
  !missingOwner &&
  maxSec <= 45;

console.log(`Số từ:       ${words} từ (tối đa 350 -> ${words <= 350 ? 'đạt' : 'quá dài'})`);
console.log(`Lỗi P0/P1:   ${items.length} mục (mục tiêu 3-5 -> ${items.length >= 3 && items.length <= 5 ? 'đạt' : 'kiểm tra'})`);
console.log(`Thiếu clip:  ${missingClip} | clip dài nhất: ${maxSec}s (tối đa 45s -> ${maxSec <= 45 ? 'đạt' : 'quá dài'})`);
console.log(`Thiếu người: ${missingOwner}`);
console.log(`Trạng thái:  ${ok ? 'sẵn sàng họp sprint' : 'cần sửa thêm'}`);
