/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-08-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-08-4', 'Closing the loop: fixing retrieval from eval results', 'Khép vòng lặp: sửa khâu tìm dựa trên kết quả đánh giá', [
  [1, 'Closing the loop: fixing retrieval from eval results', 'Khép vòng lặp: sửa khâu tìm từ kết quả đánh giá',
    '<p>Seven of 55 questions do not pass our ruler. The reflex is to polish the prompt. First we look at where each of the seven was lost.</p>',
    '<p>Bảy trên 55 câu không qua cái thước của ta. Phản xạ tự nhiên là đi trau chuốt lời hỏi. Trước hết ta xem mỗi câu trong bảy câu đó bị mất ở đâu.</p>'],
  [2, '⏸ At which station was it lost?', '⏸ Mất ở trạm nào?',
    '<p>Walk back from the end to the first station where something was already missing: search, judge, answer, ruler.</p>',
    '<p>Đi ngược từ cuối về trạm đầu tiên mà ở đó đã thiếu: tìm, giám khảo, trả lời, cái thước.</p>'],
  [3, 'One cause', 'Một nguyên nhân',
    '<p>This is called the vocabulary gap. We try two repairs.</p>',
    '<p>Cái này gọi là khoảng cách từ vựng. Ta thử hai cách sửa.</p>'],
  [4, '⏸ Repair one: ask again in other words', '⏸ Cách sửa thứ nhất: hỏi lại bằng lời khác',
    '<p>The judge and the answer still get the original question; only the search uses the new words.</p>',
    '<p>Giám khảo và phần trả lời vẫn nhận câu hỏi gốc; chỉ khâu tìm dùng lời mới.</p>'],
  [5, '⏸ Repair two: put their words beside the rule', '⏸ Cách sửa thứ hai: đưa lời người hỏi vào quy định',
    '<p>The personnel office knows how people talk. Let them write it down, without having seen the exam.</p>',
    '<p>Phòng nhân sự biết người ta hay nói thế nào. Hãy để họ ghi ra, khi chưa xem đề.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty-five minutes.</p>',
    '<p>⏸ Bốn mươi lăm phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: one command that says yes or no.</p>',
    '<p>Tiếp theo là lab: một lệnh trả lời được hay không được.</p>'],
]);
