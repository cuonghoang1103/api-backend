/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-05-2.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-05-2', 'PostgreSQL full-text search with tsvector', 'Full-text search của PostgreSQL với tsvector', [
  [1, 'PostgreSQL full-text search with tsvector', 'Full-text search của PostgreSQL với tsvector',
    '<p>PostgreSQL has had a search by words for twenty years. It lies right beside our vectors, and one of the two most obvious ways to call it finds nothing at all with our questions.</p>',
    '<p>PostgreSQL có sẵn tìm kiếm theo từ từ hai mươi năm nay. Nó nằm ngay cạnh các vector của ta, và một trong hai cách gọi dễ nghĩ tới nhất thì không tìm được gì với bộ câu hỏi này.</p>'],
  [2, 'In five sentences', 'Gói trong năm câu',
    '<p>The column words is filled by the database itself whenever the text changes. Nobody can forget it.</p>',
    '<p>Cột words do cơ sở dữ liệu tự điền mỗi khi phần chữ đổi. Không ai quên được.</p>'],
  [3, '⏸ Three ways of asking', '⏸ Ba cách hỏi',
    '<p>The two functions of every tutorial are the ones that find nothing.</p>',
    '<p>Hai hàm mà bài hướng dẫn nào cũng đưa ra lại chính là hai hàm không tìm được gì.</p>'],
  [4, '⏸ Take the accents away on both sides?', '⏸ Bỏ dấu cả hai bên?',
    '<p>As a reserve plan you can keep two columns: with accents for those who type them, without for the others.</p>',
    '<p>Làm phương án dự phòng thì có thể giữ hai cột: ai gõ có dấu thì tìm có dấu, ai gõ không dấu thì tìm không dấu.</p>'],
  [5, 'Trap, 🔐 and practice', 'Bẫy, 🔐 và thực hành',
    '<p>⏸ Forty-five minutes.</p>',
    '<p>⏸ Bốn mươi lăm phút.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next: two lists become one.</p>',
    '<p>Bài tiếp: hai danh sách thành một.</p>'],
]);
