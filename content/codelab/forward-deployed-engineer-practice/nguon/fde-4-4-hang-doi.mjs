/** FDE 4.4 — hàng đợi trong một bảng. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const HANG = {
  tenCsdl: 'hang-doi-mini',
  csdl: `CREATE TABLE jobs (id int PRIMARY KEY, order_code text UNIQUE, state text, tries int, taken_at timestamp, error text);
INSERT INTO jobs VALUES
 (1, 'CT118001', 'done', 1, '2026-11-20 09:00', NULL), (2, 'CT118002', 'waiting', 2, '2026-11-20 16:40', 'HTTP 503'),
 (3, 'CT118003', 'failed', 1, '2026-11-20 10:00', 'invalid amount'), (4, 'CT118004', 'waiting', 0, NULL, NULL),
 (5, 'CT118005', 'doing', 1, '2026-11-20 11:15', NULL), (6, 'CT118006', 'waiting', 0, NULL, NULL),
 (7, 'CT118007', 'doing', 1, '2026-11-20 16:58', NULL);`,
  ld: {
    en: '<p><b>Table</b> <code>jobs(id, order_code, state, tries, taken_at, error)</code>. <code>state</code> is <code>waiting</code>, <code>doing</code>, <code>done</code> or <code>failed</code>.</p>',
    vi: '<p><b>Bảng</b> <code>jobs(id, order_code, state, tries, taken_at, error)</code>. <code>state</code> là <code>waiting</code> (chờ), <code>doing</code> (đang làm), <code>done</code> (xong) hoặc <code>failed</code> (hỏng).</p>',
  },
};
export default mod('fde-4-4-hang-doi', '4.4 A queue in one table', [
  pg({
    ...HANG, t: 'Take one job in a single statement', k: 'MEDIUM', p: 12, kn: ['UPDATE … RETURNING'], tag: ['queue', 'update'],
    en: '<p>Take the next waiting job: fewest <code>tries</code> first, then the smallest <code>id</code>. In <strong>one</strong> statement set it to <code>doing</code>, add 1 to <code>tries</code>, and return <code>id, order_code, tries</code> (the new value).</p>',
    vi: '<p>Lấy việc đang chờ kế tiếp: ít <code>tries</code> nhất trước, rồi tới <code>id</code> nhỏ nhất. Trong <strong>một</strong> câu, đổi nó thành <code>doing</code>, cộng 1 vào <code>tries</code>, và trả về <code>id, order_code, tries</code> (giá trị mới).</p>',
    yc: [['Exactly one row comes back.', 'Trả về đúng một dòng.'], ['Jobs in another state are not touched.', 'Không đụng tới việc ở trạng thái khác.']],
    giai: `UPDATE jobs
SET state = 'doing', tries = tries + 1
WHERE id = (SELECT id FROM jobs
            WHERE state = 'waiting'
            ORDER BY tries, id
            LIMIT 1
            FOR UPDATE SKIP LOCKED)        -- choose one that nobody else holds ...
RETURNING id, order_code, tries;           -- ... and see what you got`,
    kiem: [kq(['The job that never had a turn', 'Việc chưa tới lượt lần nào']), kqAn(['Only a job with two tries is left', 'Chỉ còn việc đã thử hai lần'], 'DELETE FROM jobs WHERE id IN (4, 6)'), kqAn(['A new job with a smaller number', 'Thêm việc mới có số nhỏ hơn'], "INSERT INTO jobs VALUES (0, 'CT118000', 'waiting', 0, NULL, NULL)")],
    sai: ["SELECT id, order_code, tries FROM jobs WHERE state = 'waiting' ORDER BY tries, id LIMIT 1", "UPDATE jobs SET state = 'doing', tries = tries + 1 WHERE state = 'waiting' RETURNING id, order_code, tries"],
    gy: [['The WHERE of the UPDATE may contain a subquery with LIMIT 1.', 'WHERE của UPDATE được chứa truy vấn con có LIMIT 1.'], ['RETURNING works like a SELECT on the changed row.', 'RETURNING giống như SELECT trên dòng vừa đổi.']],
    lhg: [['SELECT first, UPDATE later: two workers can take the same job.', 'SELECT trước rồi UPDATE sau: hai người thợ có thể cầm cùng một việc.'], ['Several workers without a lock: two of them end up with the same job.', 'Nhiều thợ mà không khoá: hai thợ cùng cầm một việc.'], ['Forgetting the subquery: every waiting job is marked at once.', 'Quên truy vấn con: mọi việc đang chờ bị đánh dấu cùng lúc.']],
    gt: ['<p>The checks here use one worker, so a solution without <code>FOR UPDATE SKIP LOCKED</code> passes too. With several workers on PostgreSQL you must add it to the subquery. We tried it with two connections on PostgreSQL 18.4: without it, the second worker waited and then got <strong>the same job</strong>. With <code>FOR UPDATE</code> it waited and got the next one. With <code>SKIP LOCKED</code> it got the next one at once. SQLite in lesson 4.4 does not need this, because only one connection can write at a time.</p>', '<p>Các phép kiểm ở đây chỉ dùng một thợ, nên lời giải không có <code>FOR UPDATE SKIP LOCKED</code> cũng đạt. Nhiều thợ trên PostgreSQL thì phải thêm nó vào truy vấn con. Bọn mình đã thử bằng hai kết nối trên PostgreSQL 18.4: thiếu nó, thợ thứ hai phải đợi rồi cầm <strong>đúng việc của thợ thứ nhất</strong>. Có <code>FOR UPDATE</code> thì đợi rồi lấy việc kế tiếp. Có <code>SKIP LOCKED</code> thì lấy ngay việc kế tiếp. SQLite ở bài 4.4 không cần điều này, vì mỗi lúc chỉ một kết nối được ghi.</p>'],
    tn: [tn('worker', 'người thợ')],
  }),
  pg({
    ...HANG, t: 'The message at 17:00', k: 'MEDIUM', p: 12, kn: ['OR', 'COALESCE', 'interval'], tag: ['queue', 'monitoring'],
    en: '<p>It is <code>2026-11-20 17:00</code>. Return <code>order_code, reason</code> for everything a person must see: all <code>failed</code> jobs with their error, and jobs that have been <code>doing</code> for more than 10 minutes, with the reason <code>stuck</code>. Order by <code>order_code</code>.</p>',
    vi: '<p>Bây giờ là <code>2026-11-20 17:00</code>. Trả về <code>order_code, reason</code> cho mọi việc cần người xem: mọi việc <code>failed</code> kèm lỗi của nó, và việc <code>doing</code> đã quá 10 phút, với lý do <code>stuck</code>. Sắp theo <code>order_code</code>.</p>',
    yc: [['A job that started two minutes ago is not stuck.', 'Việc mới bắt đầu hai phút trước thì chưa phải bị kẹt.'], ['Waiting jobs are not on the list, even if they had an error before.', 'Việc đang chờ không vào danh sách, dù trước đó từng lỗi.']],
    giai: `SELECT order_code,
       CASE WHEN state = 'failed' THEN error ELSE 'stuck' END AS reason
FROM jobs
WHERE state = 'failed'
   OR (state = 'doing' AND taken_at < timestamp '2026-11-20 17:00' - interval '10 minutes')
ORDER BY order_code;`,
    kiem: [kq(['One failed, one stuck', 'Một việc hỏng, một việc kẹt'], { thuTu: true }), kqAn(['A stuck job that had an error earlier', 'Việc kẹt từng có lỗi trước đó'], "INSERT INTO jobs VALUES (8, 'CT118008', 'doing', 2, '2026-11-20 08:00', 'HTTP 503')", { thuTu: true }), kqAn(['Only failed jobs', 'Chỉ còn việc hỏng'], "DELETE FROM jobs WHERE state = 'doing'", { thuTu: true })],
    sai: ["SELECT order_code, error AS reason FROM jobs WHERE state = 'failed' ORDER BY order_code", "SELECT order_code, COALESCE(error, 'stuck') AS reason FROM jobs WHERE state IN ('failed', 'doing') ORDER BY order_code"],
    gy: [['Two groups of rows, connected with OR. Put the second one into brackets.', 'Hai nhóm dòng nối bằng OR. Đặt nhóm thứ hai trong ngoặc.'], ["timestamp '…' - interval '10 minutes'", "timestamp '…' - interval '10 minutes'"]],
    lhg: [['Showing only failed jobs: a job that died in the middle stays invisible.', 'Chỉ hiện việc hỏng: việc chết giữa chừng thì không ai thấy.'], ['AND and OR without brackets: old waiting jobs slip in.', 'AND và OR không có ngoặc: việc chờ cũ lọt vào.']],
    gt: ['<p>A list for people needs a reason in every line. The state is for the machine, the reason is for Tam.</p>', '<p>Danh sách cho người đọc thì dòng nào cũng cần lý do. Trạng thái là cho máy, lý do là cho chị Tâm.</p>'],
    tn: [tn('stuck', 'bị kẹt')],
  }),
]);
