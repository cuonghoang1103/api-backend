/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-00-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-00-2', 'The RAG architecture at a glance', 'Kiến trúc RAG nhìn tổng thể', [
  [1, 'The RAG architecture at a glance', 'Kiến trúc RAG nhìn tổng thể',
    '<p>The personnel office of Sao Mai Express, a company we invented, answers the same questions thirty times a week. You will build an assistant for them, “Hỏi Sao Mai”, that answers from the labour code and the company rules and always says where it has read that. Today you see the whole machine at once: small, complete and quite bad.</p>',
    '<p>Phòng nhân sự của Sao Mai Express, một công ty mình bịa ra, trả lời cùng một loại câu hỏi ba mươi lần mỗi tuần. Bạn sẽ dựng cho họ một trợ lý, “Hỏi Sao Mai”, trả lời từ Bộ luật Lao động và nội quy công ty, và luôn nói mình đọc ở đâu. Hôm nay bạn thấy toàn bộ cỗ máy cùng lúc: nhỏ, đủ phần, và khá dở.</p>'],
  [2, 'Two phases', 'Hai giai đoạn',
    '<p>Phase one may take an hour, nobody waits, but it must notice every document that changed. Phase two must be fast, and it finds only what phase one has put in.</p>',
    '<p>Giai đoạn một chạy một giờ cũng được, không ai chờ; nhưng nó phải nhận ra mọi tài liệu đã đổi. Giai đoạn hai phải nhanh, và chỉ tìm được thứ mà giai đoạn một đã bỏ vào.</p>'],
  [3, 'Everything in one file', 'Tất cả, trong một tệp',
    '<p>Search: count shared words, take the best three passages. Prompt: the three passages with their names, then the question. Ask the model. Every part is as simple as possible, and bad.</p>',
    '<p>Tìm: đếm từ chung, lấy ba đoạn tốt nhất. Lời hỏi: ba đoạn kèm tên, rồi tới câu hỏi. Hỏi mô hình. Phần nào cũng đơn giản hết mức, và dở.</p>'],
  [4, '⏸ Three questions: which answer is wrong?', '⏸ Ba câu hỏi: câu trả lời nào sai?',
    '<p>The third is right too: the documents do not mention a bus, and the assistant says exactly that.</p>',
    '<p>Câu thứ ba cũng đúng: tài liệu không nhắc gì tới xe đưa đón, và trợ lý nói đúng như vậy.</p>'],
  [5, 'Every part can break, and each looks different', 'Phần nào cũng hỏng được, mỗi kiểu trông một khác',
    '<p>This table is the plan of the course.</p>',
    '<p>Bảng này chính là kế hoạch của cả khoá.</p>'],
  [6, 'Real answers, without paying', 'Câu trả lời thật, không tốn tiền',
    '<p>How to call a model properly, with limits and retries, is the subject of the course LLM Apps.</p>',
    '<p>Gọi mô hình cho đúng cách, có hạn mức và thử lại, là chuyện của khoá LLM Apps.</p>'],
  [7, '🔐 and practice', '🔐 và thực hành',
    '<p>The passage with fifty x is too long and disappears, the smaller one behind it still gets in, and the double one only once.</p>',
    '<p>Đoạn năm mươi chữ x dài quá nên bị bỏ, đoạn nhỏ hơn đứng sau vẫn được lấy, và đoạn có hai lần thì chỉ lấy một.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: your own lab, on your own computer.</p>',
    '<p>Bài tiếp: phòng thí nghiệm của bạn, trên máy của bạn.</p>'],
]);
