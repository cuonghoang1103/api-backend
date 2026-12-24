/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-00-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-00-1', 'What embeddings are, intuitively', 'Embedding là gì, hiểu một cách trực quan', [
  [1, 'What embeddings are, intuitively', 'Embedding là gì, hiểu một cách trực quan',
    '<p>An employee asks: “I am about to get married, how many days can I stay at home?” The handbook says: “Employees who marry get 5 days of paid leave.” In Vietnamese the two sentences share almost no important word. A person sees at once that one answers the other. A program needs something to compare: we turn meaning into numbers.</p>',
    '<p>Một nhân viên hỏi: “Tôi sắp cưới vợ thì được ở nhà mấy hôm?” Sổ tay viết: “Nhân viên kết hôn được nghỉ 5 ngày hưởng nguyên lương.” Gần như không chữ quan trọng nào trùng nhau. Con người nhìn là biết câu sau trả lời câu trước. Còn chương trình thì phải có thứ để so: ta đổi nghĩa thành con số.</p>'],
  [2, 'A place on the map', 'Một chỗ trên bản đồ',
    '<p>Sentences about similar things get places close together, whatever words they use.</p>',
    '<p>Các đoạn chữ nói về chuyện gần giống nhau thì được xếp gần nhau, dù dùng chữ gì.</p>'],
  [3, '⏸ First a bad map, made by hand', '⏸ Trước hết: một bản đồ dở, tự làm',
    '<p>How close are two vectors? We measure the angle. Cosine is 1 when they point the same way, and 0 when they have nothing in common.</p>',
    '<p>Hai vector gần nhau tới đâu? Ta đo góc giữa chúng. Cosine bằng 1 khi hai vector cùng hướng, bằng 0 khi chúng không có gì chung.</p>'],
  [4, 'What the model has learned', 'Mô hình đã học được gì',
    '<p>The sentence about marriage stands first, although it contains neither “wife” nor “at home”. This is the model of the course; you install it in lesson 0.3.</p>',
    '<p>Câu về kết hôn đứng đầu, dù trong đó không có chữ “cưới vợ” hay “ở nhà”. Đây là mô hình của khoá này; bạn cài nó ở Bài 0.3.</p>'],
  [5, '⏸ What it does not know', '⏸ Điều nó không biết',
    '<p>And look at the last line: without accents, the way people type on a phone, the sentence is further away than one about drivers and cash. We will meet this again many times.</p>',
    '<p>Và nhìn dòng cuối: gõ không dấu, như người ta nhắn trên điện thoại, thì câu đó xa hơn cả câu nói về tài xế và tiền. Ta sẽ còn gặp lại chuyện này nhiều lần.</p>'],
  [6, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>The paper is linked at the end of the lesson.</p>',
    '<p>Link tới bài nghiên cứu nằm ở cuối bài đọc.</p>'],
  [7, 'Practice, 30 minutes', 'Thực hành, 30 phút',
    '<p>And write down five sentences from your own life, two about the same thing with other words, one with the same words about something else. You try them in lesson 0.3.</p>',
    '<p>Và ghi ra năm câu trong đời bạn, hai câu cùng chuyện mà khác chữ, một câu cùng chữ mà khác chuyện. Bạn sẽ thử chúng ở Bài 0.3.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: the whole machine in one file.</p>',
    '<p>Bài tiếp: cả cỗ máy trong một tệp.</p>'],
]);
