/** FDE 12.3 — thép thiếu theo ca VÀ theo cân: chia thêm một cột trước khi đổ lỗi. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const THEP = {
  tenCsdl: 'thep-mini',
  csdl: `CREATE TABLE cut (lot text, at timestamp, shift text, scale text, kg int);
CREATE TABLE store (lot text PRIMARY KEY, kg text);
INSERT INTO cut VALUES ('L1', '2026-10-05 08:00', 'day', 'A', 500), ('L2', '2026-10-05 09:00', 'day', 'A', 900), ('L3', '2026-10-05 10:00', 'day', 'B', 518), ('L4', '2026-10-05 20:00', 'night', 'B', 1018), ('L4', '2026-10-05 20:00', 'night', 'B', 1018),
 ('L5', '2026-10-05 21:00', 'night', 'B', 418), ('L6', '2026-10-05 22:00', 'night', 'A', 700), ('L7', '2026-10-05 23:50', 'night', 'B', 818);
INSERT INTO store VALUES ('L1', '500'), ('L2', '0,900'), ('L3', '500'), ('L4', '1,000'), ('L5', '400'), ('L6', '700');`,
  ld: {
    en: '<p><b>Tables</b> (invented): <code>cut(lot, at, shift, scale, kg)</code>: tickets at the cutting table; the printer sometimes prints the <strong>same ticket twice</strong>. <code>store(lot, kg)</code>: the warehouse; <code>kg</code> is text, and with a comma it means <strong>tonnes</strong> ("0,900" is 900 kg). Lots still on their way are missing in <code>store</code>.</p>',
    vi: '<p><b>Các bảng</b> (đặt ra): <code>cut(lot, at, shift, scale, kg)</code>: phiếu cân ở bàn cắt; máy in thỉnh thoảng in <strong>cùng một phiếu hai lần</strong>. <code>store(lot, kg)</code>: kho; <code>kg</code> là chữ, có dấu phẩy thì là <strong>tấn</strong> ("0,900" là 900 kg). Lô còn trên đường thì chưa có trong <code>store</code>.</p>',
  },
};
export default mod('fde-12-3-take-home', '12.3 Is it the night shift?', [
  pg({
    ...THEP, t: 'Missing steel by scale and shift', k: 'HARD', p: 20, kn: ['DISTINCT', 'JOIN', 'CASE', 'text to number'], tag: ['data cleaning', 'aggregate'],
    en: '<p>For every pair of <code>scale</code> and <code>shift</code> return <code>scale, shift, lots, missing_kg</code>: how many lots reached the warehouse, and how many kg fewer were weighed there than at the cutting table. Count every ticket once, and only lots that have arrived. Order by <code>scale</code>, then <code>shift</code>.</p>',
    vi: '<p>Với mỗi cặp <code>scale</code> và <code>shift</code>, trả về <code>scale, shift, lots, missing_kg</code>: bao nhiêu lô đã tới kho, và kho cân được ít hơn bàn cắt bao nhiêu kg. Mỗi phiếu chỉ tính một lần, và chỉ tính lô đã tới. Sắp theo <code>scale</code>, rồi <code>shift</code>.</p>',
    yc: [['<code>lots</code> and <code>missing_kg</code> are whole numbers.', '<code>lots</code> và <code>missing_kg</code> là số nguyên.'], ['Two tickets are the same if all columns are equal.', 'Hai phiếu là một khi mọi cột đều giống nhau.']],
    giai: `SELECT c.scale, c.shift, COUNT(*)::int AS lots,
       (SUM(c.kg) - SUM(CASE WHEN s.kg LIKE '%,%'
                             THEN REPLACE(s.kg, ',', '.')::numeric * 1000   -- tonnes
                             ELSE s.kg::numeric END))::int AS missing_kg
FROM (SELECT DISTINCT * FROM cut) c        -- a ticket printed twice counts once
JOIN store s ON s.lot = c.lot              -- lots on their way drop out here
GROUP BY c.scale, c.shift
ORDER BY c.scale, c.shift;`,
    kiem: [kq(['One day', 'Một ngày']), kqAn(['Another double ticket and another lot on its way', 'Thêm một phiếu trùng và một lô trên đường'], "INSERT INTO cut VALUES ('L8', '2026-10-06 08:00', 'day', 'B', 318), ('L8', '2026-10-06 08:00', 'day', 'B', 318), ('L9', '2026-10-06 09:00', 'day', 'A', 999); INSERT INTO store VALUES ('L8', '300')"), kqAn(['Tonnes above one', 'Trên một tấn'], "INSERT INTO cut VALUES ('L10', '2026-10-06 20:00', 'night', 'A', 1250); INSERT INTO store VALUES ('L10', '1,250')")],
    sai: ["SELECT c.scale, c.shift, COUNT(*)::int AS lots, (SUM(c.kg) - SUM(CASE WHEN s.kg LIKE '%,%' THEN REPLACE(s.kg, ',', '.')::numeric * 1000 ELSE s.kg::numeric END))::int AS missing_kg FROM cut c JOIN store s ON s.lot = c.lot GROUP BY c.scale, c.shift ORDER BY c.scale, c.shift", "SELECT c.scale, c.shift, COUNT(*)::int AS lots, (SUM(c.kg) - SUM(COALESCE(CASE WHEN s.kg LIKE '%,%' THEN REPLACE(s.kg, ',', '.')::numeric * 1000 ELSE s.kg::numeric END, 0)))::int AS missing_kg FROM (SELECT DISTINCT * FROM cut) c LEFT JOIN store s ON s.lot = c.lot GROUP BY c.scale, c.shift ORDER BY c.scale, c.shift"],
    gy: [['First throw out double tickets, in a subquery with <code>DISTINCT</code>.', 'Trước hết bỏ phiếu trùng, trong một truy vấn con có <code>DISTINCT</code>.'], ['<code>REPLACE(kg, \',\', \'.\')::numeric * 1000</code> turns tonnes into kg.', '<code>REPLACE(kg, \',\', \'.\')::numeric * 1000</code> đổi tấn ra kg.'], ['An inner join leaves out the lots that have not arrived.', 'Nối trong (inner join) tự bỏ những lô chưa tới.']],
    lhg: [['Grouping only by shift. The night looks guilty, because it uses scale B more often.', 'Chỉ gộp theo ca. Ca đêm trông như có lỗi, vì họ dùng cân B nhiều hơn.'], ['A left join: a lot on its way counts as stolen.', 'Nối trái: lô còn trên đường bị tính là mất.']],
    gt: ['<p>18 kg for every lot on scale B, in both shifts, and nothing on scale A. The table says it without accusing anybody.</p>', '<p>Lô nào trên cân B cũng lệch 18 kg, ca nào cũng vậy, còn cân A thì không lệch. Cái bảng nói ra điều đó mà không buộc tội ai.</p>'],
    tn: [tn('confounder', 'yếu tố gây nhiễu')],
  }),
]);
