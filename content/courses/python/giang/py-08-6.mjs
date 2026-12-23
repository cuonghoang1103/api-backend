/** SINH bởi scripts/giang-hai-tieng.mjs từ scripts/slides-src/py-08-6.mjs. Đừng sửa tay. */
import { walk } from '../_slides.mjs';

export default walk('py-08-6', 'Lab: a client for a shaky partner', 'Lab: client cho đối tác hay giở chứng', [
  [1, 'Lab: a client for a shaky partner', 'Lab: client cho đối tác hay giở chứng',
    '<p>Every integration project has such a partner. Write the client that you will copy into your next three projects. Two hours.</p>',
    '<p>Dự án tích hợp nào cũng có một đối tác như vậy. Hãy viết cái client mà bạn sẽ chép sang ba dự án tiếp theo. Hai tiếng.</p>'],
  [2, 'The partner has a bad day', 'Đối tác gặp một ngày tệ',
    '<p>⏸ Go through the six troubles: which one do you repeat, which one do you note, which one stops everything?</p>',
    '<p>⏸ Đi qua sáu trục trặc: cái nào thử lại, cái nào ghi lại, cái nào phải dừng hẳn?</p>'],
  [3, 'What you build', 'Bạn dựng cái gì',
    '<p>Stop here and write it. Start with the tests that need no server.</p>',
    '<p>Dừng ở đây và viết. Bắt đầu từ những test không cần máy chủ.</p>'],
  [4, 'The heart: pace before every attempt', 'Phần lõi: giữ nhịp trước mọi lần thử',
    '<p><code>retry</code> wraps around <code>_get_page</code>, and the waiting stands inside. So a second attempt keeps the pace, too. The other way round, the partner counts your violations.</p>',
    '<p><code>retry</code> bọc quanh <code>_get_page</code>, còn việc chờ nằm bên trong. Nhờ vậy lần thử lại cũng giữ nhịp. Làm ngược lại thì đối tác đếm số lần bạn vi phạm.</p>'],
  [5, 'Bad rows are noted, not lost', 'Dòng hỏng thì ghi lại, không mất',
    '<p>39 good, one bad, complete. Seven calls and never too fast. Ten tests, without a server.</p>',
    '<p>39 dòng tốt, một dòng hỏng, đủ. Bảy lời gọi và không lần nào quá nhanh. Mười test, không cần máy chủ.</p>'],
  [6, 'Why is 500 repeated here?', 'Vì sao ở đây lại thử lại mã 500?',
    '<p>The rule of lesson 7.1 again: a test that was never red proves nothing.</p>',
    '<p>Lại là luật của Bài 7.1: test chưa từng đỏ thì chưa chứng minh được gì.</p>'],
  [7, 'Points', 'Thang điểm',
    '<p>The last point is the reason for the whole class.</p>',
    '<p>Điểm cuối chính là lý do có cả cái class này.</p>'],
  [8, 'Summary', 'Tóm tắt',
    '<p>Then the quiz: ten situations. In Chapter 9 you look under the bonnet of async.</p>',
    '<p>Rồi tới quiz: mười tình huống. Sang Chương 9, bạn mở nắp máy của async ra xem.</p>'],
]);
