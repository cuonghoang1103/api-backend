/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-12-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-12-3', 'Context for passages, graphs, and the whole document in the prompt', 'Thêm ngữ cảnh cho đoạn, đồ thị, và đưa cả tài liệu vào lời hỏi', [
  [1, 'Context, graphs, and the whole document in the prompt', 'Thêm ngữ cảnh, đồ thị, và đưa cả tài liệu vào lời hỏi',
    '<p>Since chapter 8 one hole has been open: people say “deposit”, the law says “security by means of money”. Then we added words by hand, after reading the failures, and said honestly that this proves nothing. Now we do it properly.</p>',
    '<p>Từ Chương 8 còn một lỗ hổng: người ta nói “đặt cọc”, luật viết “biện pháp bảo đảm bằng tiền”. Hồi đó ta thêm từ bằng tay, sau khi đọc các câu hỏng, và nói thật là điều đó chưa chứng minh gì. Giờ ta làm cho đàng hoàng.</p>'],
  [2, 'Everyday words, written without seeing a question', 'Từ ngày thường, viết mà không thấy câu hỏi',
    '<p>You will meet this idea under two names: contextual retrieval, where a model writes for each piece which document it is from, and doc2query, where it writes the questions that the piece can answer. Ours is a relative of the second.</p>',
    '<p>Bạn sẽ gặp ý này dưới hai cái tên: contextual retrieval, mô hình viết cho mỗi mẩu một câu nói nó từ tài liệu nào, và doc2query, mô hình viết ra những câu hỏi mà mẩu đó trả lời được. Cách của ta là họ hàng của cách thứ hai.</p>'],
  [3, '⏸ Ten to nothing: how good is that really?', '⏸ Mười trên không: thật ra tốt tới đâu?',
    '<p>Still good, only less certain.</p>',
    '<p>Vẫn tốt, nhưng ít chắc hơn.</p>'],
  [4, '⏸ And without any search?', '⏸ Còn nếu không tìm gì cả?',
    '<p>Nine questions, chosen by us because they are hard, marked by the word list. That is a hint, not yet a result. Prices of 24 December 2026.</p>',
    '<p>Chín câu, do chúng tôi chọn vì khó, chấm bằng danh sách từ. Đây là một gợi ý, chưa phải kết quả. Giá ngày 24/12/2026.</p>'],
  [5, 'A graph?', 'Còn đồ thị?',
    '<p>Count the questions that need a graph before you build one.</p>',
    '<p>Đếm số câu cần đồ thị trước khi xây đồ thị.</p>'],
  [6, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: the interview.</p>',
    '<p>Bài tiếp: phỏng vấn.</p>'],
]);
