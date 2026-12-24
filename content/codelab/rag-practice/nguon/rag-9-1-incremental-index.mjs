import { v, kq, kqAn, sau, ma, modun } from './_rag.mjs';

export default modun('rag-9-1-incremental-index', '9.1 A queue inside PostgreSQL', [
  v({
    ten: ['Take the next job', 'Lấy việc kế tiếp'], kho: 'HARD', phut: 20, kn: ['SKIP LOCKED', 'UPDATE … RETURNING'],
    csdl: `CREATE TABLE jobs (file text PRIMARY KEY, wanted timestamp NOT NULL, tries int NOT NULL DEFAULT 0, not_before timestamp NOT NULL DEFAULT '2026-01-01', taken_until timestamp);
INSERT INTO jobs VALUES ('phu-cap.md', '2026-12-23 08:02', 0, '2026-01-01', NULL), ('so-tay.md', '2026-12-23 08:00', 1, '2026-12-23 09:30', NULL), ('giao-hang.md', '2026-12-23 08:01', 0, '2026-01-01', '2026-12-23 09:05'), ('dong-phuc.md', '2026-12-23 08:03', 0, '2026-01-01', '2026-12-23 08:40');`,
    ld: { en: '<p><b>Given:</b> <code>jobs (file, wanted, tries, not_before, taken_until)</code>. <code>not_before</code>: after an error the job rests until then. <code>taken_until</code>: a worker has it until then; if this time is over, the worker is dead and the job is free again.</p>', vi: '<p><b>Có sẵn:</b> <code>jobs (file, wanted, tries, not_before, taken_until)</code>. <code>not_before</code>: hỏng thì việc nghỉ tới lúc đó. <code>taken_until</code>: có thợ đang giữ tới lúc đó; quá giờ nghĩa là thợ đã chết và việc lại rảnh.</p>' },
    mo: ['It is `2026-12-23 09:00`. In **one** command take the free job that has been waiting longest (`wanted`): set `taken_until` to 5 minutes from now, raise `tries` by 1, and return `file` and `tries`. Two workers that ask at the same moment must get two different jobs, and nobody waits.', 'Bây giờ là `2026-12-23 09:00`. Bằng **một** lệnh, lấy việc rảnh đã chờ lâu nhất (`wanted`): đặt `taken_until` thành 5 phút sau, tăng `tries` thêm 1, trả về `file` và `tries`. Hai người thợ hỏi cùng lúc phải nhận hai việc khác nhau, và không ai phải đứng chờ.'],
    yeu: [['Free: `not_before` has been reached, and `taken_until` is empty or over.', 'Rảnh: đã tới `not_before`, và `taken_until` trống hoặc đã qua.'], ['`UPDATE … WHERE file = (SELECT … FOR UPDATE SKIP LOCKED) RETURNING …`; write the time as `timestamp \'2026-12-23 09:00\'` instead of `now()`, so that the result is always the same.', '`UPDATE … WHERE file = (SELECT … FOR UPDATE SKIP LOCKED) RETURNING …`; viết thời điểm là `timestamp \'2026-12-23 09:00\'` thay cho `now()`, để kết quả lúc nào cũng như nhau.']],
    giai: `
UPDATE jobs
SET taken_until = timestamp '2026-12-23 09:00' + interval '5 minutes',
    tries = tries + 1
WHERE file = (
  SELECT file FROM jobs
  WHERE not_before <= timestamp '2026-12-23 09:00'
    AND (taken_until IS NULL OR taken_until < timestamp '2026-12-23 09:00')
  ORDER BY wanted
  LIMIT 1
  FOR UPDATE SKIP LOCKED          -- a row that another worker holds is passed over
)
RETURNING file, tries;`,
    kiem: [
      kq(['The right job', 'Đúng việc cần lấy']),
      sau(['It is marked as taken, the others are untouched', 'Việc đó được đánh dấu, việc khác giữ nguyên'], 'SELECT file, tries, taken_until::text AS taken_until FROM jobs ORDER BY file', { thuTu: true }),
      kqAn(['A dead worker: his job is free again', 'Thợ đã chết: việc của nó rảnh trở lại'], "DELETE FROM jobs WHERE file = 'phu-cap.md'"),
      kqAn(['Nothing free: no row, no error', 'Không có việc rảnh: không dòng nào, không lỗi'], "DELETE FROM jobs WHERE file IN ('phu-cap.md', 'dong-phuc.md')", { choPhepRong: true }),
      ma(['SKIP LOCKED', 'SKIP LOCKED'], 'skip\\s+locked'),
    ],
    dung: [
      `WITH next AS (SELECT file FROM jobs WHERE not_before <= timestamp '2026-12-23 09:00' AND coalesce(taken_until, '-infinity') < timestamp '2026-12-23 09:00' ORDER BY wanted LIMIT 1 FOR UPDATE SKIP LOCKED) UPDATE jobs j SET taken_until = timestamp '2026-12-23 09:05', tries = j.tries + 1 FROM next WHERE j.file = next.file RETURNING j.file, j.tries`,
    ],
    sai: ["UPDATE jobs SET taken_until = timestamp '2026-12-23 09:05', tries = tries + 1 WHERE file = (SELECT file FROM jobs WHERE taken_until IS NULL ORDER BY wanted LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING file, tries", "UPDATE jobs SET taken_until = timestamp '2026-12-23 09:05', tries = tries + 1 WHERE file = (SELECT file FROM jobs WHERE not_before <= timestamp '2026-12-23 09:00' AND taken_until IS NULL ORDER BY wanted LIMIT 1 FOR UPDATE SKIP LOCKED) RETURNING file, tries", "UPDATE jobs SET taken_until = timestamp '2026-12-23 09:05', tries = tries + 1 WHERE file = (SELECT file FROM jobs WHERE not_before <= timestamp '2026-12-23 09:00' AND (taken_until IS NULL OR taken_until < timestamp '2026-12-23 09:00') ORDER BY wanted LIMIT 1 FOR UPDATE) RETURNING file, tries"],
    goiY: [['First write the inner `SELECT` alone and see whether it picks the right file.', 'Viết riêng câu `SELECT` bên trong trước, xem nó có chọn đúng tệp không.'], ['`FOR UPDATE SKIP LOCKED` stands at the very end of the inner query, after `LIMIT`.', '`FOR UPDATE SKIP LOCKED` đứng cuối cùng trong truy vấn con, sau `LIMIT`.']],
    loi: [['First `SELECT`, then `UPDATE` as two commands: in between a second worker reads the same row, and both do the same job.', 'Chạy `SELECT` rồi `UPDATE` thành hai lệnh: xen giữa, người thợ thứ hai đọc trúng dòng đó, và cả hai cùng làm một việc.'], ['Forgetting the time limit of a dead worker: his job stays taken for ever.', 'Quên hạn giờ của người thợ đã chết: việc của nó bị giữ mãi mãi.']],
    gt: ['The checker has only one connection, so it cannot let two workers run against each other; it looks for `SKIP LOCKED` in your text. In Lesson 9.1 you see two real workers.', 'Máy chấm chỉ có một kết nối nên không cho hai người thợ tranh nhau thật được; nó tìm chữ `SKIP LOCKED` trong bài của bạn. Ở Bài 9.1 bạn thấy hai người thợ thật.'],
  }),
]);
