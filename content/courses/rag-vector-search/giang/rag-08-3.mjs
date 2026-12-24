/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-08-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-08-3', 'Answer quality: a model as referee (LLM-as-judge)', 'Chất lượng câu trả lời: dùng mô hình làm trọng tài', [
  [1, 'Answer quality: a model as referee (LLM-as-judge)', 'Chất lượng câu trả lời: mô hình làm trọng tài',
    '<p>The check of lesson 7.4 is blind when a “not” gets lost. A language model reads both sentences and sees it at once. Usually. Before one model may mark another, it has to sit an exam itself. The judge of chapter 6 chooses passages before there is an answer; the referee of this lesson marks the finished answer.</p>',
    '<p>Phép kiểm ở Bài 7.4 mù trước một chữ “không” bị mất. Mô hình ngôn ngữ đọc cả hai câu và thấy ngay. Thường là vậy. Trước khi cho một mô hình đi chấm mô hình khác, ta bắt chính nó đi thi đã. Giám khảo ở Chương 6 chọn đoạn trước khi có câu trả lời; trọng tài ở bài này chấm câu trả lời đã xong.</p>'],
  [2, 'Two different jobs', 'Hai việc khác nhau',
    '<p>Twenty-six calls instead of one hundred and fifty-five.</p>',
    '<p>26 lần gọi thay vì 155.</p>'],
  [3, '⏸ The exam of the referee', '⏸ Bài thi cho trọng tài',
    '<p>Check.py found none of the sixty.</p>',
    '<p>check.py không tìm được câu nào trong 60 câu đó.</p>'],
  [4, '⏸ May he throw sentences out by himself?', '⏸ Cho ông ta tự bỏ câu được chưa?',
    '<p>The rarer the disease, the more false alarms, even with a good test. Doctors know this calculation well.</p>',
    '<p>Bệnh càng hiếm thì báo động nhầm càng nhiều, dù xét nghiệm tốt. Bác sĩ biết rõ phép tính này.</p>'],
  [5, '50 of 52, and nobody has read them', '50 trên 52, và chưa có người nào đọc',
    '<p>And nobody at all marks the field missing, although the employee reads it.</p>',
    '<p>Còn phần missing thì không ai chấm cả, mà nhân viên thì đọc nó.</p>'],
  [6, 'Kappa: agreement without luck', 'Kappa: mức khớp sau khi trừ tình cờ',
    '<p>If nearly everything is right, two blind men agree nearly always.</p>',
    '<p>Khi hầu hết đều đúng, hai người nhắm mắt chấm cũng khớp nhau gần như luôn luôn.</p>'],
  [7, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Seventy-five minutes. If both models are wrong, tell us: you would be the first person to correct this list.</p>',
    '<p>⏸ Bảy mươi lăm phút. Nếu thấy cả hai mô hình đều sai, hãy góp ý: đó sẽ là lần đầu có người sửa danh sách này.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: seven failures, and where they were lost.</p>',
    '<p>Bài tiếp: bảy câu hỏng, và chúng bị mất ở đâu.</p>'],
]);
