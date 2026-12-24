/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/rag-03-6.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('rag-03-6', 'Lab: the collection in PostgreSQL, with tests', 'Lab: kho nằm trong PostgreSQL, có test', [
  [1, 'Lab: the collection in PostgreSQL, with tests', 'Lab: kho nằm trong PostgreSQL, có test',
    '<p>The search is now ten lines of SQL. Ten lines are changed quickly, by you in March or by a colleague in May. In this lab you write down what must always be true, so that a machine checks it and not somebody’s memory.</p>',
    '<p>Cách tìm giờ nằm trong mười dòng SQL. Mười dòng thì sửa nhanh lắm, bạn sửa vào tháng Ba hay đồng nghiệp sửa vào tháng Năm. Lab này viết ra những điều phải luôn đúng, để máy kiểm chứ không phải trí nhớ của ai đó.</p>'],
  [2, 'What must always be true', 'Những điều phải luôn đúng',
    '<p>Two independent ways to the same result are the best test of a search.</p>',
    '<p>Hai cách độc lập ra cùng một kết quả là phép thử tốt nhất cho việc tìm.</p>'],
  [3, '⏸ A database only for tests', '⏸ Một cơ sở dữ liệu chỉ dành cho test',
    '<p>Afterwards no test could notice it any more. The row that somebody had added by hand was gone.</p>',
    '<p>Chạy xong rồi thì không test nào nhận ra được nữa. Dòng mà ai đó thêm vào bằng tay thì mất.</p>'],
  [4, 'Warm up: one fixture, two tests', 'Bước đệm: một fixture, hai test',
    '<p>These two only read, so they may use the real table. The lab writes, and therefore needs its own room.</p>',
    '<p>Hai test này chỉ đọc nên được dùng bảng thật. Còn lab thì có ghi, vì vậy mới cần căn phòng riêng.</p>'],
  [5, '⏸ Your 90 minutes, then break it', '⏸ 90 phút của bạn, rồi phá nó',
    '<p>Break search.py in four places, one at a time, and put each back. A test that has never been red has proved nothing.</p>',
    '<p>Phá search.py bốn chỗ, mỗi lần một chỗ, rồi trả lại. Test chưa bao giờ đỏ thì chưa chứng minh được gì.</p>'],
  [6, 'Points: 10', 'Thang điểm: 10',
    '<p>Done with eight points or more.</p>',
    '<p>Đạt khi được từ tám điểm.</p>'],
  [7, 'Summary', 'Tóm tắt',
    '<p>Chapter 4: the same collection from TypeScript, with Prisma.</p>',
    '<p>Chương 4: cũng kho này, dùng từ TypeScript, qua Prisma.</p>'],
]);
