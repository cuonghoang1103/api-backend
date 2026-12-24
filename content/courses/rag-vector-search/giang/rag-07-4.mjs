/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-07-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-07-4', 'Detecting unsupported claims (hallucination)', 'Phát hiện khẳng định không có căn cứ (bịa)', [
  [1, 'Detecting unsupported claims (hallucination)', 'Phát hiện khẳng định không có căn cứ',
    '<p>We asked the model for quotes so that we need not trust it. Now we look them up. Thirty lines, no second model, and they find what tired eyes skip.</p>',
    '<p>Ta đã đòi mô hình đưa câu trích để khỏi phải tin nó. Giờ thì tra lại. Ba mươi dòng, không cần mô hình thứ hai, và nó tìm ra những thứ mà người mệt mỏi đọc lướt qua.</p>'],
  [2, 'Three questions a program can answer', 'Ba câu hỏi mà chương trình trả lời được',
    '<p>Numbers deserve a check of their own: people act on them, and they are the easiest thing to look up.</p>',
    '<p>Con số đáng có phép kiểm riêng: đó là thứ người ta dựa vào để hành động, và cũng là thứ dễ tra nhất.</p>'],
  [3, '⏸ One alarm in 96 sentences', '⏸ Một báo động trên 96 câu',
    '<p>But one alarm in 96 can mean two things: the model is good, or the check is blind.</p>',
    '<p>Nhưng một báo động trên 96 câu có thể có hai nghĩa: mô hình giỏi, hoặc phép kiểm bị mù.</p>'],
  [4, '⏸ Break 95 good sentences on purpose', '⏸ Cố ý phá 95 câu tốt',
    '<p>Units slip through as well, five months beside a quote of five days, and scraps like “employees”, which are long enough and prove nothing.</p>',
    '<p>Đơn vị cũng lọt: năm tháng đứng cạnh câu trích năm ngày. Và cả mẩu vụn kiểu “Nhân viên”, đủ dài mà không chứng minh gì.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Fifty minutes.</p>',
    '<p>⏸ Năm mươi phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: the whole assistant.</p>',
    '<p>Tiếp theo là lab: trọn trợ lý.</p>'],
]);
