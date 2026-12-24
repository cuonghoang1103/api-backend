/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-04-4.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-04-4', 'Filtering by metadata before vector search', 'Lọc theo metadata trước khi tìm kiếm vector', [
  [1, 'Filtering by metadata before vector search', 'Lọc theo metadata trước khi tìm kiếm vector',
    '<p>Suppose Sao Mai sells its assistant. After a year two hundred companies lie in these two tables, five hundred pieces each. Every question belongs to one company. The other 99,500 vectors must not take part, because of the speed, and because of the lawyers.</p>',
    '<p>Giả sử Sao Mai đem bán trợ lý của mình. Sau một năm có hai trăm công ty nằm chung trong hai bảng này, mỗi công ty năm trăm mẩu. Câu hỏi nào cũng chỉ thuộc về một công ty. 99.500 vector còn lại không được đem ra tìm, vì tốc độ, và vì luật sư.</p>'],
  [2, '⏸ How many vectors are really compared?', '⏸ Thật sự phải so bao nhiêu vector?',
    '<p>The order is decided by PostgreSQL itself. You can read it in the plan, and influence it with ordinary indexes. The number that counts is “rows=333”.</p>',
    '<p>Thứ tự làm do PostgreSQL tự quyết. Bạn nhìn thấy được trong kế hoạch, và tác động được bằng index thường. Con số quyết định là “rows=333”.</p>'],
  [3, 'A condition every question has', 'Điều kiện mà câu hỏi nào cũng có',
    '<p>An index with a WHERE is called a partial index.</p>',
    '<p>Index có WHERE gọi là index một phần.</p>'],
  [4, 'Three sizes, three answers', 'Ba cỡ, ba câu trả lời',
    '<p>This is the summary of lessons 3.3 and 4.4 in one table.</p>',
    '<p>Bảng này gom lại Bài 3.3 và 4.4.</p>'],
  [5, '🔐 and practice', '🔐 và thực hành',
    '<p>The factors 5 and 4 are invented for this exercise.</p>',
    '<p>Hệ số 5 và 4 là bịa cho bài tập này.</p>'],
  [6, 'Summary', 'Tóm tắt',
    '<p>Next, the lab: break it on Friday, not on Monday.</p>',
    '<p>Tiếp theo là lab: phá nó vào thứ Sáu, đừng để tới thứ Hai.</p>'],
]);
