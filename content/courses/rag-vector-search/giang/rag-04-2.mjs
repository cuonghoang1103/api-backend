/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-04-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-04-2', 'Raw SQL for vector search inside Prisma', 'SQL thô cho tìm kiếm vector trong Prisma', [
  [1, 'Raw SQL for vector search inside Prisma', 'SQL thô cho tìm kiếm vector trong Prisma',
    '<p>The web site has the question, Python has the model, PostgreSQL has the vectors. Three programs, two connections, forty lines of TypeScript.</p>',
    '<p>Trang web có câu hỏi, Python có mô hình, PostgreSQL có vector. Ba chương trình, hai kết nối, bốn mươi dòng TypeScript.</p>'],
  [2, 'Who does what', 'Ai làm việc gì',
    '<p>The numbers are those of lesson 3.3, 0.883 and 0.889. If a second program gives other numbers for the same question, look at the prefix first.</p>',
    '<p>Đúng các con số của Bài 3.3, 0,883 và 0,889. Chương trình thứ hai mà cho số khác với cùng câu hỏi thì xem cái tiền tố trước tiên.</p>'],
  [3, 'What the backtick does', 'Dấu nháy ngược làm gì',
    '<p>It looks like a string and is none.</p>',
    '<p>Nó trông như một chuỗi mà không phải là chuỗi.</p>'],
  [4, '⏸ The attack, really run', '⏸ Cuộc tấn công, chạy thật',
    '<p>In the editor both look the same. A column name cannot be a parameter; use your own list: newest means valid_from, name means title.</p>',
    '<p>Trong trình soạn thảo, hai truy vấn trông như nhau. Còn tên cột thì không làm tham số được; hãy dùng danh sách của riêng bạn: newest là valid_from, name là title.</p>'],
  [5, '🔐 Three programs, each right, and all goes out', '🔐 Ba chương trình đều đúng, mà cả kho đi ra ngoài',
    '<p>And a limit on the number of questions per person and hour.</p>',
    '<p>Và giới hạn số câu hỏi mỗi người mỗi giờ.</p>'],
  [6, 'Trap, and practice', 'Bẫy, và thực hành',
    '<p>After that you know what the backtick does, because you have built it.</p>',
    '<p>Sau đó bạn biết dấu nháy ngược làm gì, vì chính bạn đã dựng nó.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Next: a program that you may start as often as you like.</p>',
    '<p>Bài tiếp: một chương trình muốn chạy bao nhiêu lần cũng được.</p>'],
]);
