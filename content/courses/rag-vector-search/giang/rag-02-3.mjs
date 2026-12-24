/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-02-3.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-02-3', 'Semantic and structure-aware chunking', 'Chia theo ngữ nghĩa và cấu trúc tài liệu', [
  [1, 'Semantic and structure-aware chunking', 'Chia theo ngữ nghĩa và cấu trúc tài liệu',
    '<p>In a ministry somebody has thought for weeks: what belongs into one article, what into one clause, which exception goes with which rule. This work lies in the document already, for free. The bread knife throws it away.</p>',
    '<p>Ở bộ có người đã nghĩ hàng tuần: điều gì vào chung một điều, điều gì vào một khoản, ngoại lệ nào đi với quy định nào. Công sức đó nằm sẵn trong tài liệu, không mất tiền. Con dao cắt bánh mì ném nó đi.</p>'],
  [2, 'By article, and by clause if it is long', 'Theo điều, và theo khoản với điều dài',
    '<p>300 word pieces is a comfortable choice: small enough for the model, big enough for a rule with its exception.</p>',
    '<p>300 mảnh chữ là chọn cho tiện: đủ nhỏ cho mô hình, đủ lớn cho một quy định kèm ngoại lệ.</p>'],
  [3, '⏸ Against every knife', '⏸ Đấu với mọi con dao',
    '<p>The limits 128, 300 and 480 hardly differ. The titles bring one more question.</p>',
    '<p>Giới hạn 128, 300 hay 480 hầu như không khác nhau. Tên điều đem lại thêm một câu.</p>'],
  [4, 'Tables', 'Bảng',
    '<p>A cut through the middle of a table turns facts into bare numbers.</p>',
    '<p>Con dao đi qua giữa bảng là biến sự thật thành những con số trơ.</p>'],
  [5, 'And “semantic chunking”?', 'Còn “semantic chunking”?',
    '<p>If the document has headings, the author has done this work already, and better.</p>',
    '<p>Tài liệu có đề mục thì tác giả đã làm việc này, và làm tốt hơn.</p>'],
  [6, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Fifty minutes.</p>',
    '<p>⏸ Năm mươi phút.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: a label on every jar.</p>',
    '<p>Bài tiếp: lọ nào cũng phải dán nhãn.</p>'],
]);
