/** FDE 11.2 — tấm bản đồ: chỗ nào chưa ai nhận xoá, chỗ nào đã quá hạn mà vẫn còn. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const BAN_DO = {
  tenCsdl: 'ban-do-mini',
  csdl: `CREATE TABLE places (id int PRIMARY KEY, path text, owner text, keep_days int);
CREATE TABLE copies (id int PRIMARY KEY, place_id int REFERENCES places(id), made_on date, rows_with_people int);
INSERT INTO places VALUES (1, 'server/duyet.db', 'evening job', 90), (2, 'server/backups', 'backup job', 7), (3, 'desktop/for-khoa.json', NULL, NULL), (4, 'laptop/downloads', 'you', 30), (5, 'server/logs', 'evening job', 90), (6, 'chat/files', NULL, 30);
INSERT INTO copies VALUES (1, 1, '2027-01-20', 37), (2, 2, '2027-01-30', 51), (3, 2, '2027-01-20', 51), (4, 3, '2027-01-08', 37), (5, 4, '2027-01-04', 12), (6, 4, '2026-12-20', 0), (7, 5, '2026-10-01', 0), (8, 6, '2027-02-01', 4);`,
  ld: {
    en: '<p><b>Tables</b> <code>places(id, path, owner, keep_days)</code>: where data lies, who deletes it, after how many days. <code>owner</code> and <code>keep_days</code> may be empty. <code>copies(id, place_id, made_on, rows_with_people)</code>: what lies there; <code>rows_with_people</code> counts rows with personal data.</p>',
    vi: '<p><b>Các bảng</b> <code>places(id, path, owner, keep_days)</code>: dữ liệu nằm ở đâu, ai xoá, sau bao nhiêu ngày. <code>owner</code> và <code>keep_days</code> có thể trống. <code>copies(id, place_id, made_on, rows_with_people)</code>: ở đó có gì; <code>rows_with_people</code> đếm số dòng có dữ liệu cá nhân.</p>',
  },
};
export default mod('fde-11-2-ro-ri', '11.2 Who deletes this?', [
  pg({
    ...BAN_DO, t: 'Places that nobody looks after', k: 'MEDIUM', p: 14, kn: ['JOIN', 'date arithmetic', 'CASE', 'NULL'], tag: ['privacy', 'report'],
    en: '<p>Today is <strong>3 February 2027</strong>. Return <code>path, reason</code> for every place in which at least one copy <strong>with personal data</strong> is a problem. <code>reason</code> is <code>\'no owner\'</code> if the place has no owner or no number of days, otherwise <code>\'too old\'</code> if such a copy is older than <code>keep_days</code> days. Every place once. Order by <code>path</code>.</p>',
    vi: '<p>Hôm nay là <strong>3/2/2027</strong>. Trả về <code>path, reason</code> cho mọi chỗ có ít nhất một bản <strong>chứa dữ liệu cá nhân</strong> đang có vấn đề. <code>reason</code> là <code>\'no owner\'</code> nếu chỗ đó không có người giữ hoặc không có số ngày; nếu không thì <code>\'too old\'</code> khi có bản như vậy đã cũ hơn <code>keep_days</code> ngày. Mỗi chỗ một dòng. Sắp theo <code>path</code>.</p>',
    yc: [['Copies without personal data do not count.', 'Bản không có dữ liệu cá nhân thì không tính.'], ['Exactly <code>keep_days</code> days old is still allowed.', 'Vừa đúng <code>keep_days</code> ngày thì vẫn được phép.']],
    giai: `SELECT p.path,
       CASE WHEN p.owner IS NULL OR p.keep_days IS NULL THEN 'no owner' ELSE 'too old' END AS reason
FROM places p
JOIN copies c ON c.place_id = p.id AND c.rows_with_people > 0
WHERE p.owner IS NULL
   OR p.keep_days IS NULL                              -- a comparison with NULL is never true
   OR DATE '2027-02-03' - c.made_on > p.keep_days
GROUP BY p.path, p.owner, p.keep_days
ORDER BY p.path;`,
    kiem: [kq(['The map of today', 'Bản đồ hôm nay']), kqAn(['Exactly at the limit, and one day later', 'Vừa đúng hạn, và quá một ngày'], "INSERT INTO places VALUES (10, 'a/limit', 'Mai', 10), (11, 'a/over', 'Mai', 10); INSERT INTO copies VALUES (20, 10, '2027-01-24', 5), (21, 11, '2027-01-23', 5)"), kqAn(['An owner, but no number of days', 'Có người giữ mà không có số ngày'], "INSERT INTO places VALUES (12, 'b/forever', 'Khoa', NULL); INSERT INTO copies VALUES (22, 12, '2027-02-02', 9), (23, 12, '2027-02-03', 9)")],
    sai: ["SELECT p.path, CASE WHEN p.owner IS NULL OR p.keep_days IS NULL THEN 'no owner' ELSE 'too old' END AS reason FROM places p JOIN copies c ON c.place_id = p.id WHERE p.owner IS NULL OR p.keep_days IS NULL OR DATE '2027-02-03' - c.made_on > p.keep_days GROUP BY p.path, p.owner, p.keep_days ORDER BY p.path", "SELECT p.path, CASE WHEN p.owner IS NULL THEN 'no owner' ELSE 'too old' END AS reason FROM places p JOIN copies c ON c.place_id = p.id AND c.rows_with_people > 0 WHERE p.owner IS NULL OR DATE '2027-02-03' - c.made_on >= p.keep_days GROUP BY p.path, p.owner, p.keep_days ORDER BY p.path"],
    gy: [['Join only the copies with <code>rows_with_people &gt; 0</code>.', 'Chỉ nối với những bản có <code>rows_with_people &gt; 0</code>.'], ['Date minus date gives a number of days.', 'Ngày trừ ngày thì ra số ngày.'], ['Group by the place, so that each one appears once.', 'Gộp theo chỗ, để mỗi chỗ chỉ hiện một dòng.']],
    lhg: [['Relying on <code>made_on + keep_days</code> when <code>keep_days</code> is empty: the comparison gives NULL and the most dangerous line disappears.', 'So sánh khi <code>keep_days</code> trống: kết quả là NULL, và dòng nguy hiểm nhất biến mất khỏi báo cáo.'], ['Reporting places without personal data. The list becomes long, and nobody reads it.', 'Báo cả những chỗ không có dữ liệu cá nhân. Danh sách dài ra, và không ai đọc nữa.']],
    gt: ['<p>The missing owner is the more important finding. "Too old" is a job that did not run. "No owner" is a job that does not exist.</p>', '<p>Thiếu người giữ mới là phát hiện quan trọng hơn. "Quá cũ" là một việc quên chạy. "Không ai giữ" là một việc chưa từng có.</p>'],
    tn: [tn('data retention', 'thời hạn lưu giữ dữ liệu')],
  }),
]);
