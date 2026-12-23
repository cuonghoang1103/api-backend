/** FDE 10.5 — yêu cầu nào có bằng chứng: đếm khách khác nhau và số lần, bỏ những dòng chỉ là ý kiến. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const GHI_CHU = {
  tenCsdl: 'phan-hoi-mini',
  csdl: `CREATE TABLE notes (id int PRIMARY KEY, need text, customer text, times int, hours_lost numeric);
INSERT INTO notes VALUES
 (1, 'stop drafts for one group', 'co-trang', 18, 4), (2, 'stop drafts for one group', 'warehouse-hn', 6, 2.5), (3, 'log in with their accounts', 'co-trang', 1, 3), (4, 'log in with their accounts', 'bank-dn', 1, 16), (5, 'log in with their accounts', 'school-hue', 1, 8),
 (6, 'blue button', 'co-trang', NULL, NULL), (7, 'dark mode', 'co-trang', NULL, NULL), (8, 'dark mode', 'school-hue', NULL, NULL), (9, 'stop drafts for one group', 'co-trang', 3, 1);`,
  ld: {
    en: '<p><b>Table</b> <code>notes(id, need, customer, times, hours_lost)</code>, from several FDEs. <code>times</code> says how often it really happened. It is NULL if somebody only had a wish.</p>',
    vi: '<p><b>Bảng</b> <code>notes(id, need, customer, times, hours_lost)</code>, do nhiều FDE ghi. <code>times</code> là số lần chuyện đó thật sự xảy ra. Nó là NULL nếu chỉ có người mong muốn.</p>',
  },
};
export default mod('fde-10-5-phan-hoi-san-pham', '10.5 Evidence, not wishes', [
  pg({
    ...GHI_CHU, t: 'What the product team should read first', k: 'MEDIUM', p: 14, kn: ['COUNT DISTINCT', 'GROUP BY'], tag: ['report', 'aggregate'],
    en: '<p>Use only notes with evidence (<code>times</code> is not NULL). For every <code>need</code> return <code>need, customers, happened, hours</code>: the number of <strong>different</strong> customers, how often it happened in total, and the hours lost in total. Order by customers (most first), then hours (most first), then need.</p>',
    vi: '<p>Chỉ dùng ghi chú có bằng chứng (<code>times</code> khác NULL). Với mỗi <code>need</code>, trả về <code>need, customers, happened, hours</code>: số khách <strong>khác nhau</strong>, tổng số lần đã xảy ra, tổng số giờ đã mất. Sắp theo customers (nhiều trước), rồi hours (nhiều trước), rồi need.</p>',
    yc: [['Two notes from the same customer are still one customer.', 'Hai ghi chú của cùng một khách vẫn là một khách.'], ['A wish without evidence does not appear at all.', 'Mong muốn không có bằng chứng thì không xuất hiện.']],
    giai: `SELECT need,
       COUNT(DISTINCT customer)::int AS customers,
       SUM(times)::int AS happened,
       SUM(hours_lost) AS hours
FROM notes
WHERE times IS NOT NULL
GROUP BY need
ORDER BY customers DESC, hours DESC, need;`,
    kiem: [kq(['Notes of several FDEs', 'Ghi chú của nhiều FDE']), kqAn(['The loudest customer writes ten times', 'Khách ồn nhất ghi mười lần'], "INSERT INTO notes SELECT 100 + g, 'export to excel', 'bank-dn', 1, 0.5 FROM generate_series(1, 10) g"), kqAn(['A wish gets evidence', 'Một mong muốn có thêm bằng chứng'], "INSERT INTO notes VALUES (30, 'dark mode', 'night-shift', 2, 0.5)")],
    sai: ["SELECT need, COUNT(*)::int AS customers, SUM(times)::int AS happened, SUM(hours_lost) AS hours FROM notes WHERE times IS NOT NULL GROUP BY need ORDER BY customers DESC, hours DESC, need", "SELECT need, COUNT(DISTINCT customer)::int AS customers, SUM(times)::int AS happened, SUM(hours_lost) AS hours FROM notes GROUP BY need ORDER BY customers DESC, hours DESC, need"],
    gy: [['First throw out the wishes with <code>WHERE</code>.', 'Bỏ các mong muốn ra trước bằng <code>WHERE</code>.'], ['<code>COUNT(DISTINCT …)</code> counts each customer once.', '<code>COUNT(DISTINCT …)</code> đếm mỗi khách một lần.'], ['Three sort keys: <code>ORDER BY … DESC, … DESC, need</code>.', 'Ba khoá sắp xếp: <code>ORDER BY … DESC, … DESC, need</code>.']],
    lhg: [['Counting notes instead of customers: whoever writes most, wins.', 'Đếm ghi chú thay vì đếm khách: ai viết nhiều nhất thì thắng.'], ['Sorting by <code>happened</code> only. Eighteen small things at one customer beat a locked door at three.', 'Chỉ sắp theo <code>happened</code>. Mười tám chuyện nhỏ ở một khách sẽ thắng một cánh cửa khoá ở ba khách.']],
    gt: ['<p>Your own need does not come first here. You see why the product team chose the other one, and what yours is missing: a third customer.</p>', '<p>Ở đây yêu cầu của chính bạn không đứng đầu. Bạn thấy vì sao nhóm sản phẩm chọn cái kia, và yêu cầu của mình còn thiếu gì: khách thứ ba.</p>'],
    tn: [tn('evidence', 'bằng chứng')],
  }),
]);
