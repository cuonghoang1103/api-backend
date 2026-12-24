/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-02-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-02-1', 'Why you cannot embed a whole document', 'Vì sao không thể nhúng nguyên cả tài liệu', [
  [1, 'Why you cannot embed a whole document', 'Vì sao không thể nhúng nguyên cả tài liệu',
    '<p>So far the passages were simply there: one article each, one rule each. Somebody had cut them for you. In real life you get a PDF file of 88 pages. The first idea is to give it to the model as it is. Let us try, because the model will not complain.</p>',
    '<p>Tới giờ các đoạn đều có sẵn: mỗi đoạn một điều, một quy định. Có người đã cắt giúp bạn. Ngoài đời bạn nhận một tệp PDF 88 trang. Ý đầu tiên là cứ đưa nguyên vậy cho mô hình. Ta thử luôn, vì mô hình sẽ không than phiền gì.</p>'],
  [2, '⏸ How much of the labour code does the model read?', '⏸ Mô hình đọc được bao nhiêu phần bộ luật?',
    '<p>Articles 4 to 220 are in no vector at all. The two vectors, of the whole code and of its beginning, agree to 1.0000. A single rule lies clearly nearer to the question than the whole handbook.</p>',
    '<p>Điều 4 tới Điều 220 không nằm trong vector nào cả. Hai vector, của cả bộ luật và của phần đầu, giống nhau tới 1,0000. Riêng một quy định thì nằm gần câu hỏi hơn hẳn cả quyển sổ tay.</p>'],
  [3, '⏸ Then cut very small?', '⏸ Thế cắt thật nhỏ thì sao?',
    '<p>A prompt full of sixty such shreds is waste paper, not a source.</p>',
    '<p>Một lời hỏi đầy chừng sáu mươi mẩu như thế là đống giấy vụn chứ không phải nguồn.</p>'],
  [4, 'A fair ruler for cutting', 'Thước đo công bằng cho việc cắt',
    '<p>We look at these two columns through the whole chapter. A cut right through “employees who marry get 5 days” makes no piece right at all.</p>',
    '<p>Cả chương này ta nhìn hai cột đó. Nhát cắt đi qua giữa câu “Nhân viên kết hôn được nghỉ 5 ngày” thì không đoạn nào đúng cả.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>These three little functions belong into every project before the first question is asked.</p>',
    '<p>Ba hàm nhỏ này nên có trong mọi dự án, trước cả câu hỏi đầu tiên.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: the simplest knife.</p>',
    '<p>Bài tiếp: con dao đơn giản nhất.</p>'],
]);
