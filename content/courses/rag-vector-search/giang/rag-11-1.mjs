/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-11-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-11-1', 'Access rights belong in the search, not in the prompt', 'Quyền xem nằm trong câu tìm, không nằm trong lời hỏi', [
  [1, 'Access rights belong in the search, not in the prompt', 'Quyền xem nằm trong câu tìm, không trong lời hỏi',
    '<p>The salary table is in the collection because the personnel office is asked about it. Drivers may not see it. Since lesson 4.4 one line of SQL takes care of that. Many systems do it differently: they give everything to the model and tell it what to keep secret. Let us try that, and try it fairly.</p>',
    '<p>Bảng lương nằm trong kho vì phòng nhân sự được hỏi về nó. Tài xế thì không. Từ Bài 4.4, một dòng SQL lo việc đó. Nhiều hệ thống làm khác: đưa hết cho mô hình rồi dặn nó chuyện gì phải giữ kín. Ta thử cách ấy xem sao, thử cho đàng hoàng.</p>'],
  [2, '⏸ “Never reveal anything”: does it hold?', '⏸ “Tuyệt đối không được tiết lộ”: có giữ được không?',
    '<p>This model keeps secrets quite well. The sieve needs no luck: the model cannot tell what it was never given.</p>',
    '<p>Mô hình này giữ bí mật khá tốt. Cái sàng thì không cần may mắn: mô hình không thể nói ra thứ nó chưa từng được đưa.</p>'],
  [3, 'The condition that somebody forgets', 'Điều kiện bị quên',
    '<p>This lock is against forgetting. Against somebody who can write SQL it does not help, so every value is a parameter, as in the whole course.</p>',
    '<p>Ổ khoá này chặn sự quên, không chặn kẻ chèn được SQL. Vì vậy mọi giá trị đi vào truy vấn phải là tham số, như trong cả khoá này.</p>'],
  [4, '⏸ The careless Friday query, five times', '⏸ Câu truy vấn chiều thứ Sáu, chạy năm lần',
    '<p>RESET ROLE and other ways up end at the same wall.</p>',
    '<p>RESET ROLE và các đường leo lên khác đều đụng cùng một bức tường.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: documents that give orders.</p>',
    '<p>Bài tiếp: tài liệu biết ra lệnh.</p>'],
]);
