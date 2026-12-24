/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-02-5.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-02-5', 'Dirty documents: PDF with and without text, headers in the middle of a sentence, footnotes', 'Tài liệu bẩn: PDF có chữ và PDF scan, đầu trang chen giữa câu, chú thích cuối trang', [
  [1, 'Dirty documents', 'Tài liệu bẩn',
    '<p>The gazette is a beautiful document: beautiful for eyes. Your eye skips the head of the page by itself, sees that the small print belongs to the bottom, and reads on across the page break. A program reads everything in one row.</p>',
    '<p>Tờ Công báo là một tài liệu đẹp: đẹp cho mắt. Mắt bạn tự bỏ qua đầu trang, tự thấy chữ nhỏ thuộc về cuối trang, và đọc tiếp qua chỗ sang trang. Chương trình thì đọc tất cả thành một hàng.</p>'],
  [2, '⏸ Is there any text in it?', '⏸ Trong đó có chữ không đã?',
    '<p>A picture of a page looks exactly like a page.</p>',
    '<p>Ảnh chụp một trang giấy trông y như trang giấy.</p>'],
  [3, 'Read like the program reads', 'Đọc như chương trình đọc',
    '<p>The numbers of the footnotes stand inside the text as well: “3.33” is clause 3 with footnote 33.</p>',
    '<p>Số của chú thích cũng nằm luôn trong chữ, dính ngay sau số khoản.</p>'],
  [4, 'Clean step by step, and measure each step', 'Dọn từng bước, bước nào cũng đo',
    '<p>Make such a table for each new kind of document. It costs an hour, and from then on you know what you are searching in.</p>',
    '<p>Gặp loại tài liệu mới nào cũng hãy lập một bảng như vậy. Mất một tiếng, và từ đó bạn biết mình đang tìm trong cái gì.</p>'],
  [5, 'A mistake we made ourselves', 'Lỗi mà chính chúng tôi đã mắc',
    '<p>A second AI model found it, because it read the articles instead of only counting them.</p>',
    '<p>Mô hình AI thứ hai thấy ra lỗi này, vì nó đọc các điều luật chứ không chỉ đếm.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Fifty minutes. Then try it on the gazette: it finds “CÔNG BÁO” by itself.</p>',
    '<p>⏸ Năm mươi phút. Rồi thử trên tờ Công báo: nó tự tìm ra dòng “CÔNG BÁO”.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: your own collection, and the first look into the drawer.</p>',
    '<p>Tiếp theo là lab: kho của chính bạn, và lần đầu mở ngăn kéo.</p>'],
]);
