/** FDE 8.6 — kho nào đang im lặng, kể cả kho chưa từng có lượt quét. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const KHO = {
  tenCsdl: 'giam-sat-mini',
  csdl: `CREATE TABLE depots (name text PRIMARY KEY);
CREATE TABLE scans (id int PRIMARY KEY, depot text, at timestamp);
INSERT INTO depots VALUES ('North'), ('South'), ('East'), ('West');
INSERT INTO scans VALUES (1, 'North', '2026-11-24 13:58'), (2, 'North', '2026-11-24 09:10'), (3, 'South', '2026-11-24 14:05'), (4, 'East', '2026-11-24 08:49'), (5, 'East', '2026-11-23 17:20');`,
  ld: {
    en: '<p><b>Tables</b> <code>depots(name)</code> · <code>scans(id, depot, at)</code>. It is <code>2026-11-24 14:06</code>.</p>',
    vi: '<p><b>Các bảng</b> <code>depots(name)</code> · <code>scans(id, depot, at)</code>. Bây giờ là <code>2026-11-24 14:06</code>.</p>',
  },
};
export default mod('fde-8-6-giam-sat', '8.6 A signal that must see something', [
  pg({
    ...KHO, t: 'Which depots are silent?', k: 'MEDIUM', p: 14, kn: ['LEFT JOIN', 'HAVING'], tag: ['monitoring', 'freshness'],
    en: '<p>Return <code>depot, minutes</code> for every depot whose newest scan is <strong>more than 120 minutes</strong> old at <code>2026-11-24 14:06</code>. A depot without any scan at all is silent, too: return it with <code>minutes</code> = NULL. Order by <code>depot</code>.</p>',
    vi: '<p>Trả về <code>depot, minutes</code> cho mọi kho mà lượt quét mới nhất đã cũ <strong>hơn 120 phút</strong> tính tới <code>2026-11-24 14:06</code>. Kho chưa có lượt quét nào cũng là im lặng: trả về nó với <code>minutes</code> = NULL. Sắp theo <code>depot</code>.</p>',
    yc: [['<code>minutes</code> is a whole number.', '<code>minutes</code> là số nguyên.'], ['Exactly 120 minutes is still all right.', 'Đúng 120 phút thì vẫn chưa sao.']],
    giai: `SELECT d.name AS depot,
       (EXTRACT(EPOCH FROM TIMESTAMP '2026-11-24 14:06' - MAX(s.at)) / 60)::int AS minutes
FROM depots d
LEFT JOIN scans s ON s.depot = d.name          -- keeps the depot that never scanned
GROUP BY d.name
HAVING MAX(s.at) IS NULL
    OR MAX(s.at) < TIMESTAMP '2026-11-24 14:06' - INTERVAL '120 minutes'
ORDER BY d.name;`,
    kiem: [kq(['East is quiet, West never scanned', 'Kho East im, kho West chưa từng quét']), kqAn(['Exactly 120 minutes', 'Đúng 120 phút'], "INSERT INTO scans VALUES (6, 'East', '2026-11-24 12:06')"), kqAn(['Nobody has scanned anything', 'Chưa ai quét gì'], 'DELETE FROM scans')],
    sai: ["SELECT depot, (EXTRACT(EPOCH FROM TIMESTAMP '2026-11-24 14:06' - MAX(at)) / 60)::int AS minutes FROM scans GROUP BY depot HAVING MAX(at) < TIMESTAMP '2026-11-24 14:06' - INTERVAL '120 minutes' ORDER BY depot", "SELECT d.name AS depot, (EXTRACT(EPOCH FROM TIMESTAMP '2026-11-24 14:06' - MAX(s.at)) / 60)::int AS minutes FROM depots d LEFT JOIN scans s ON s.depot = d.name GROUP BY d.name HAVING MAX(s.at) <= TIMESTAMP '2026-11-24 14:06' - INTERVAL '120 minutes' OR MAX(s.at) IS NULL ORDER BY d.name"],
    gy: [['Start from the list of depots, not from the scans.', 'Bắt đầu từ danh sách kho, đừng bắt đầu từ lượt quét.'], ['A condition on <code>MAX(...)</code> belongs into <code>HAVING</code>.', 'Điều kiện trên <code>MAX(...)</code> thì nằm ở <code>HAVING</code>.'], ['Comparing with NULL is never true. Ask for it with <code>IS NULL</code>.', 'So sánh với NULL không bao giờ đúng. Phải hỏi bằng <code>IS NULL</code>.']],
    lhg: [['Reading only the table of scans: the depot that is completely dead is missing in the answer, and everything looks green.', 'Chỉ đọc bảng lượt quét: kho chết hẳn thì vắng mặt trong kết quả, và mọi thứ trông xanh.'], ['Putting the newest scan into <code>WHERE</code>: then old scans disappear before the newest one has been found.', 'Đặt điều kiện vào <code>WHERE</code>: các lượt quét cũ biến mất trước khi tìm ra lượt mới nhất.']],
    gt: ['<p>The worst failure leaves no rows. That is why the question must begin with the list of those who <em>should</em> be there.</p>', '<p>Cú hỏng nặng nhất thì không để lại dòng nào. Vì vậy câu hỏi phải bắt đầu từ danh sách những ai <em>đáng lẽ</em> phải có mặt.</p>'],
    tn: [tn('freshness', 'độ tươi của dữ liệu')],
  }),
]);
