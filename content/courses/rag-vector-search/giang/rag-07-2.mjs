/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-07-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-07-2', 'Prompting for inline citations', 'Viết prompt để có trích dẫn ngay trong câu trả lời', [
  [1, 'Prompting for inline citations', 'Viết prompt để có trích dẫn ngay trong câu trả lời',
    '<p>In lesson 0.2 the assistant wrote [ST24-3] behind its sentence. That looks like a proof, but it is only the claim that there is one: a model writes those few characters as easily as anything else.</p>',
    '<p>Ở Bài 0.2, trợ lý viết [ST24-3] sau câu của mình. Trông như bằng chứng, nhưng đó chỉ là lời nói rằng có bằng chứng: mô hình viết ra mấy ký tự đó cũng dễ như viết bất cứ thứ gì.</p>'],
  [2, 'What must a citation carry?', 'Một trích dẫn phải mang theo gì?',
    '<p>One sentence, one source, one exact quote.</p>',
    '<p>Một câu, một nguồn, một câu trích nguyên văn.</p>'],
  [3, 'The prompt', 'Lời hỏi',
    '<p>The question stands last, after the passages, in the very words of the person who asks.</p>',
    '<p>Câu hỏi đứng cuối, sau các đoạn trích, đúng chữ của người hỏi.</p>'],
  [4, '⏸ Three questions: which endings?', '⏸ Ba câu hỏi: kết cục nào?',
    '<p>The question typed without accents is understood, and answered in proper Vietnamese.</p>',
    '<p>Câu không dấu được hiểu và trả lời bằng tiếng Việt tử tế.</p>'],
  [5, 'Read it strictly', 'Đọc cho khắt khe',
    '<p>Our first version of read let the text five, a number, pass. The whole assistant died three steps later.</p>',
    '<p>Bản đầu của hàm read để lọt một câu trả lời mà phần chữ là con số năm. Ba bước sau, cả trợ lý chết.</p>'],
  [6, '🔐 and practice', '🔐 và thực hành',
    '<p>⏸ Forty-five minutes.</p>',
    '<p>⏸ Bốn mươi lăm phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: the proof on the screen of a phone.</p>',
    '<p>Bài tiếp: bằng chứng trên màn hình điện thoại.</p>'],
]);
