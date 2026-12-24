/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-12-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-12-2', 'Collect: files, mail exports and an API into one place', 'Thu gom: tệp, thư xuất ra và API về một chỗ', [
  [1, 'Collect: files, mail exports and an API', 'Thu gom: tệp, thư xuất ra và API',
    '<p>People drop files into a folder: twice, half copied, inside a mail, sometimes the price list by mistake. The program runs every morning and one day it will be stopped in the middle. Afterwards everything must still be right. The secret is not the reading. It is the order of the steps.</p>',
    '<p>Người ta bỏ tệp vào một thư mục: có tệp bỏ hai lần, có tệp chép dở, có tệp nằm trong thư, có khi bỏ nhầm bảng giá. Chương trình chạy mỗi sáng, và sẽ có ngày bị tắt giữa chừng. Sau đó mọi thứ vẫn phải đúng. Bí quyết không nằm ở chuyện đọc, mà ở thứ tự các bước.</p>'],
  [2, '⏸ Save first or move first?', '⏸ Lưu trước hay dời trước?',
    '<p>The rule for all programs of this kind: the step that may be repeated comes last.</p>',
    '<p>Luật chung cho mọi chương trình kiểu này: việc nào lặp lại được thì làm sau cùng.</p>'],
  [3, '⏸ 100, then 70, then 100 again', '⏸ 100, rồi 70, rồi lại 100',
    '<p>Everything stands inside one transaction: a mail with three tables goes in with all three or with none. The same rows replace the same rows, so taking a file twice does no harm.</p>',
    '<p>Mọi thứ nằm trong một giao dịch: một lá thư có ba bảng thì vào cả ba hoặc không bảng nào. Các dòng y hệt thay các dòng y hệt, nên nhận một tệp hai lần cũng vô hại.</p>'],
  [4, 'One bad row: the whole file goes back', 'Một dòng hỏng: trả lại cả tệp',
    '<p>One strange file must not block three branches. Everything that can go wrong with one file ends as Refused, with a sentence that names file, line and column.</p>',
    '<p>Một tệp lạ không được chặn cả ba chi nhánh. Mọi thứ có thể sai ở một tệp đều kết thúc bằng Refused, kèm một câu nêu tệp, dòng và cột.</p>'],
  [5, 'The morning of 23 December, twice', 'Sáng 23/12, chạy hai lượt',
    '<p>The second run finds nothing to do. That is exactly what we want.</p>',
    '<p>Lượt hai không có việc gì để làm. Đúng như ta muốn.</p>'],
  [6, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>Our report says “HUE changed its file, version 2”. A forged file gets seen by a human.</p>',
    '<p>Báo cáo của ta ghi “HUE changed its file, version 2”. Nhờ vậy tệp giả sẽ có người nhìn thấy.</p>'],
  [7, 'Practice, 75 minutes', 'Thực hành, 75 phút',
    '<p>Less than thirty thousand bytes become thirty million. People call this a ZIP bomb.</p>',
    '<p>Chưa tới ba mươi nghìn byte nở ra thành ba mươi triệu. Người ta gọi đó là bom ZIP.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: her Excel form, her colours, our numbers.</p>',
    '<p>Bài tiếp: mẫu Excel của chị, màu của chị, số của mình.</p>'],
]);
