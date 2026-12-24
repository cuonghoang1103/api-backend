/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-06-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-06-3', 'Calling a reranking API/model', 'Gọi API/model rerank', [
  [1, 'Calling a reranking API/model', 'Gọi API/model rerank',
    '<p>There are three ways to a second judge: a small model at home, a rented reranking service, and a language model that you simply ask. We measure two of them; for the third you get the program.</p>',
    '<p>Có ba cách để có giám khảo thứ hai: một mô hình nhỏ ở nhà, một dịch vụ rerank đi thuê, và một mô hình ngôn ngữ mà bạn cứ thế hỏi. Ta đo hai cách, còn cách thứ ba thì bạn nhận được chương trình.</p>'],
  [2, 'The rented one', 'Loại đi thuê',
    '<p>The answer never contains your texts, only their places.</p>',
    '<p>Câu trả lời không chứa lại đoạn chữ của bạn, chỉ có số thứ tự.</p>'],
  [3, 'The one you ask', 'Loại mà bạn hỏi',
    '<p>One morning the model answers “Passages 2 and 1 help, because in 2026 …”. Whoever only picks digits out of the text takes 2026 as well. So the answer must be numbers and nothing else.</p>',
    '<p>Một buổi sáng mô hình trả lời “Đoạn 2 và 1 giúp được, vì năm 2026 …”. Nếu chỉ mò lấy chữ số thì bạn lấy luôn cả 2026. Vì vậy câu trả lời phải là số, không gì khác.</p>'],
  [4, '⏸ The table: did you expect that?', '⏸ Bảng điểm: bạn có ngờ không?',
    '<p>The answers are real answers of Claude Haiku 5.5, recorded on 24 December 2026. The five lines of the prompt were written once and not tuned afterwards.</p>',
    '<p>Các câu trả lời là câu thật của Claude Haiku 5.5, ghi lại ngày 24/12/2026. Năm dòng lời hỏi được viết một lần và không chỉnh lại sau đó.</p>'],
  [5, '🔐 A passage that gives orders', '🔐 Đoạn trích biết ra lệnh',
    '<p>This is called prompt injection: text in the data that pretends to be an order. Chapter 7 and Chapter 11 go on with it.</p>',
    '<p>Cái này gọi là prompt injection: chữ trong dữ liệu giả làm mệnh lệnh. Chương 7 và Chương 11 sẽ nói tiếp.</p>'],
  [6, 'Practice, 40 minutes', 'Thực hành, 40 phút',
    '<p>⏸ Forty minutes.</p>',
    '<p>⏸ Bốn mươi phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: better with the judge, alive without him.</p>',
    '<p>Bài tiếp: có giám khảo thì hay hơn, thiếu vẫn chạy.</p>'],
]);
