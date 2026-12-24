/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-04-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-04-1', 'Modeling chunks in Prisma', 'Mô hình hoá chunk trong Prisma', [
  [1, 'Modeling chunks in Prisma', 'Mô hình hoá chunk trong Prisma',
    '<p>Article 219 stands in the table as ten pieces, and each carries a copy of the dates. Now the article ends on 30 June. Ten rows have to be changed, and if one is forgotten, a tenth of the article is valid for ever.</p>',
    '<p>Điều 219 nằm trong bảng thành mười đoạn, và đoạn nào cũng mang một bản sao của ngày hiệu lực. Giờ điều luật hết hạn ngày 30 tháng 6. Phải sửa mười dòng, và quên một dòng thì một phần mười của điều luật có hiệu lực mãi mãi.</p>'],
  [2, 'Two tables', 'Hai bảng',
    '<p>Two more columns are needed later: origin, from which file a rule came, and fingerprint, which tells whether something has changed.</p>',
    '<p>Còn hai cột nữa cho các bài sau: origin, quy định tới từ tệp nào, và fingerprint, cho biết có gì đổi không.</p>'],
  [3, 'The same tables through the eyes of Prisma', 'Cũng hai bảng đó, qua mắt Prisma',
    '<p>If you do not use Node.js, read 4.1 and 4.2 without the commands; the later lessons do not depend on them.</p>',
    '<p>Nếu bạn không dùng Node.js thì đọc phần chữ của 4.1 và 4.2, bỏ qua các lệnh; các bài sau không phụ thuộc vào chúng.</p>'],
  [4, '⏸ Two traps in migrations', '⏸ Hai cái bẫy trong migration',
    '<p>Write CREATE EXTENSION and CREATE INDEX into the migration yourself.</p>',
    '<p>Hãy tự viết CREATE EXTENSION và CREATE INDEX vào migration.</p>'],
  [5, 'Trap, and 🔐', 'Bẫy, và 🔐',
    '<p>Rights in the database hold even when the program forgets.</p>',
    '<p>Quyền đặt ở cơ sở dữ liệu thì vẫn giữ được cả khi chương trình quên.</p>'],
  [6, 'Practice, 40 minutes: the second net', 'Thực hành, 40 phút: lưới thứ hai',
    '<p>The first net is still your own eyes.</p>',
    '<p>Lưới thứ nhất vẫn là mắt bạn.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: one backtick between you and the salary table.</p>',
    '<p>Bài tiếp: một dấu nháy ngược giữa bạn và bảng lương.</p>'],
]);
