/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-09-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-09-4', 'Cost at scale: embeddings, storage, rerank calls', 'Chi phí khi mở rộng quy mô: embedding, lưu trữ, gọi rerank', [
  [1, 'Cost at scale: embeddings, storage, rerank calls', 'Chi phí khi mở rộng quy mô',
    '<p>Somebody reads that a cache saves 70% of the cost of the language model, and builds one for two weeks. Our assistant costs twenty cents a month. Before you save, write the bill.</p>',
    '<p>Có người đọc thấy bộ nhớ đệm tiết kiệm 70% chi phí mô hình ngôn ngữ, và bỏ hai tuần ra xây. Trợ lý của ta tốn 20 xu một tháng. Trước khi tiết kiệm, hãy viết hoá đơn.</p>'],
  [2, '⏸ What does one question cost?', '⏸ Một câu hỏi tốn bao nhiêu?',
    '<p>Prices of Anthropic of 24 December 2026, counted with our own tokenizer, so an estimate. And always set limits: dollars a day, and questions per person and minute, for the night in which a loop asks 200,000 times.</p>',
    '<p>Giá của Anthropic ngày 24/12/2026, đếm bằng bộ tách chữ của ta nên là ước lượng. Và dù thế nào cũng đặt trần: số đô mỗi ngày, số câu mỗi người mỗi phút, vì cái đêm một vòng lặp hỏi 200.000 lần.</p>'],
  [3, '⏸ A cache: what belongs in the key?', '⏸ Bộ nhớ đệm: khoá gồm những gì?',
    '<p>With 100,000 questions a day and the large model the bill is above two hundred dollars a day. Then remembering is worth it. Any cache in front of the assistant, also the one of the web server, needs the role in its key.</p>',
    '<p>Với 100.000 câu một ngày và mô hình lớn thì hoá đơn hơn 200 đô mỗi ngày, lúc đó nhớ lại câu trả lời mới đáng. Bộ nhớ đệm nào đặt trước trợ lý, kể cả của máy chủ web, cũng phải có vai trong khoá.</p>'],
  [4, '⏸ Similar questions, the same answer?', '⏸ Câu gần giống thì cùng câu trả lời?',
    '<p>These pairs were chosen to show the trap. Count in your own log. With a better model the numbers change, the danger stays.</p>',
    '<p>Các cặp này được chọn để thấy cái bẫy; hãy đếm trên nhật ký của bạn. Mô hình tốt hơn thì con số đổi, mối nguy vẫn còn.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty minutes. Two decisions, one sentence each.</p>',
    '<p>⏸ Bốn mươi phút. Hai quyết định, mỗi cái một câu.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: half past six in the morning.</p>',
    '<p>Tiếp theo là lab: sáu rưỡi sáng.</p>'],
]);
