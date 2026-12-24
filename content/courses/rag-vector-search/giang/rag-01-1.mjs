/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-01-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-01-1', 'Choosing an embedding model', 'Chọn model embedding', [
  [1, 'Choosing an embedding model', 'Chọn model embedding',
    '<p>Search for “embedding tutorial”, and on every second page you meet all-MiniLM-L6-v2: small, fast, free, downloaded more than a hundred million times a month. Let us simply ask it our own questions.</p>',
    '<p>Tìm “embedding tutorial” thì cứ hai trang bạn gặp all-MiniLM-L6-v2 một lần: nhỏ, nhanh, miễn phí, mỗi tháng được tải hơn một trăm triệu lần. Ta cứ hỏi thẳng nó bằng câu hỏi của mình xem sao.</p>'],
  [2, '⏸ Three candidates, the same questions', '⏸ Ba ứng viên, cùng một bộ câu hỏi',
    '<p>The bars count the ordinary questions with the right passage among the first five. Whoever only looks whether it “seems sensible” builds three weeks on such a foundation.</p>',
    '<p>Các thanh đếm số câu thường có đoạn đúng nằm trong năm kết quả đầu. Nếu chỉ thử bằng cách nhìn xem “có vẻ hợp lý không”, thì bạn đã xây ba tuần trên nền đó.</p>'],
  [3, 'Better, or not proven?', 'Tốt hơn, hay chưa chứng minh được?',
    '<p>This is the tool of lesson 0.4 at work: the same questions, wins and losses, and how often a coin would do the same.</p>',
    '<p>Đây là công cụ của Bài 0.4: cùng bộ câu, đếm thắng thua, và tung đồng xu thì bao nhiêu lần ra như vậy.</p>'],
  [4, 'Six questions before you choose', 'Sáu câu hỏi trước khi chọn',
    '<p>Ranking lists such as MTEB are good for finding five candidates. They measure other texts in other languages, and some models are trained to look good there. Take five from the list, and let your questions decide.</p>',
    '<p>Các bảng xếp hạng như MTEB tốt để tìm ra năm ứng viên. Nhưng chúng đo trên văn bản khác, ngôn ngữ khác, và có mô hình được luyện để đẹp trên bảng đó. Hãy lấy năm cái từ bảng, rồi để câu hỏi của chính bạn quyết.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>Is bigger better? Usually, and slower. With 300 passages ours is enough. With three million, or when a wrong answer costs a lot, try a bigger one. The program stays the same, but every vector has to be calculated again.</p>',
    '<p>Càng lớn càng tốt? Thường là vậy, và chậm hơn. Với 300 đoạn thì cái của ta là vừa. Với ba triệu đoạn, hoặc khi một câu trả lời sai tốn nhiều tiền, hãy thử cái lớn hơn. Chương trình giữ nguyên, nhưng mọi vector phải tính lại.</p>'],
  [6, 'Practice, 40 minutes', 'Thực hành, 40 phút',
    '<p>And start three_models.py on your computer. The hits should be the same, or one more or less; the milliseconds certainly not.</p>',
    '<p>Và chạy three_models.py trên máy bạn. Số câu tìm được phải giống, hoặc hơn kém một; mili giây thì chắc chắn khác.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: the same vectors over the network.</p>',
    '<p>Bài tiếp: cũng những vector đó, qua mạng.</p>'],
]);
