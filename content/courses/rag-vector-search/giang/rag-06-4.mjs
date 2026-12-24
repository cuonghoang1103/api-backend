/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-06-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-06-4', 'Putting it in the pipeline: retrieve then rerank', 'Ráp vào pipeline: tìm kiếm rồi rerank', [
  [1, 'Putting it in the pipeline: retrieve, then rerank', 'Ráp vào pipeline: tìm kiếm rồi rerank',
    '<p>A second judge is one more thing that can break at nine in the morning. The search has to survive that, and the users may at most notice a slightly worse order.</p>',
    '<p>Thêm giám khảo thứ hai là thêm một thứ có thể hỏng lúc chín giờ sáng. Việc tìm phải sống sót qua chuyện đó, và người dùng cùng lắm chỉ thấy thứ tự kém đi một chút.</p>'],
  [2, 'The whole way', 'Trọn con đường',
    '<p>The sieve stands before the judge, so he never sees what the person may not read. In the log only the kind of the error: messages like to repeat what somebody asked. And one exception: if the question names an article that exists, it is shown, whatever the judge says.</p>',
    '<p>Cái sàng đứng trước giám khảo, nên ông ta không bao giờ thấy đoạn mà người hỏi không được đọc. Trong nhật ký chỉ ghi loại lỗi: lời báo lỗi hay nhắc lại nội dung người ta hỏi. Và một ngoại lệ: câu hỏi nêu số điều có thật thì vẫn đưa ra, mặc giám khảo nói gì.</p>'],
  [3, '⏸ “None of these helps”', '⏸ “Không đoạn nào giúp được”',
    '<p>Lesson 1.3 showed that no limit on the cosine can do this. Now there is a judge who may say no.</p>',
    '<p>Bài 1.3 đã cho thấy không mức cosine nào làm được chuyện này. Giờ có một giám khảo được phép nói không.</p>'],
  [4, '⏸ Two passages instead of five: does that save money?', '⏸ Hai đoạn thay vì năm: có tiết kiệm không?',
    '<p>Prices of 24 December 2026, dollars for a million tokens read: Haiku 5.5 ten cents, Sonnet 5.6 two dollars.</p>',
    '<p>Bảng giá ngày 24/12/2026, đô la cho một triệu token đọc vào: Haiku 5.5 mười xu, Sonnet 5.6 hai đô.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>For the answer people wait a minute if they have to. For a nicer order nobody waits longer than three seconds.</p>',
    '<p>Câu trả lời thì người ta chờ một phút cũng được. Để có thứ tự hay hơn thì không ai chờ quá ba giây.</p>'],
  [6, 'Practice, 60 minutes: judges of three lines', 'Thực hành, 60 phút: giám khảo dài ba dòng',
    '<p>The judge is a parameter. That is why a fake one is so easy to put in.</p>',
    '<p>Giám khảo là một tham số. Vì vậy đặt đồ giả vào rất dễ.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: the second look into the drawer.</p>',
    '<p>Tiếp theo là lab: lần thứ hai mở ngăn kéo.</p>'],
]);
