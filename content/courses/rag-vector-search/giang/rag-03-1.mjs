/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-1.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-1', 'Installing the pgvector extension', 'Cài extension pgvector', [
  [1, 'Installing the pgvector extension', 'Cài extension pgvector',
    '<p>So far the vectors lie in a file and Python compares with all of them. Fast and right. But two programs cannot change a file at the same time, a deleted rule stays in it, and the sieve for dates and rights exists only if every programmer remembers it. Databases solved these things forty years ago. Ours only has to learn what a vector is.</p>',
    '<p>Tới giờ các vector nằm trong một tệp, và Python so với tất cả. Vừa nhanh vừa đúng. Nhưng hai chương trình không sửa tệp cùng lúc được, quy định đã xoá vẫn nằm đó, và cái sàng về ngày với quyền chỉ có nếu lập trình viên nào cũng nhớ. Cơ sở dữ liệu giải xong mấy chuyện này từ bốn mươi năm trước. Nó chỉ cần học thêm vector là gì.</p>'],
  [2, 'A database with pgvector', 'Một cơ sở dữ liệu có pgvector',
    '<p>pgvector is an extension, an extra package for PostgreSQL.</p>',
    '<p>pgvector là một extension: gói cài thêm vào PostgreSQL.</p>'],
  [3, 'The table', 'Bảng dữ liệu',
    '<p>valid_to may be empty: still in force.</p>',
    '<p>valid_to được trống: còn hiệu lực.</p>'],
  [4, 'The first search in SQL', 'Lần tìm đầu tiên bằng SQL',
    '<p>359 pieces of 297 passages stand in the table.</p>',
    '<p>Trong bảng có 359 mẩu của 297 đoạn.</p>'],
  [5, 'Is it still the old search?', 'Còn đúng là cách tìm cũ không?',
    '<p>In the finished search the date removes one of the two.</p>',
    '<p>Trong cách tìm hoàn chỉnh, cái ngày sẽ loại một trong hai.</p>'],
  [6, 'Errors you will meet, and a trap', 'Những lỗi bạn sẽ gặp, và một cái bẫy',
    '<p>Print the version at the beginning of each measurement.</p>',
    '<p>Hãy in phiên bản ra ở đầu mỗi lần đo.</p>'],
  [7, 'Practice, 45 minutes', 'Thực hành, 45 phút',
    '<p>It shows you where two documents speak about the same thing, and one of them is probably out of date.</p>',
    '<p>Nó chỉ cho bạn chỗ hai tài liệu nói về cùng một chuyện, và có lẽ một cái đã lỗi thời.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Next: an index that is faster because it does not look everywhere.</p>',
    '<p>Bài tiếp: loại index nhanh hơn, vì nó không nhìn hết.</p>'],
]);
