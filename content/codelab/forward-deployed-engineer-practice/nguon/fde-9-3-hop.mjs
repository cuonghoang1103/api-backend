/** FDE 9.3 — hai con số cho hai phòng, trên cùng một bảng. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const HAI_PHONG = {
  tenCsdl: 'hai-phong-mini',
  csdl: `CREATE TABLE questions (id int PRIMARY KEY, depot text, asked_at timestamp, last_scan timestamp, promised_day date);
INSERT INTO questions VALUES
 (1, 'East', '2026-11-24 10:00', '2026-11-22 18:00', '2026-11-23'), (2, 'East', '2026-11-24 11:00', NULL, '2026-11-26'), (3, 'East', '2026-11-24 12:00', '2026-11-24 08:00', '2026-11-24'), (4, 'East', '2026-11-25 09:00', '2026-11-23 20:00', '2026-11-24'),
 (5, 'North', '2026-11-24 09:30', '2026-11-24 07:10', '2026-11-25'), (6, 'North', '2026-11-24 15:00', '2026-11-22 09:00', '2026-11-23'), (7, 'North', '2026-11-25 10:15', '2026-11-25 08:00', '2026-11-25');`,
  ld: {
    en: '<p><b>Table</b> <code>questions(id, depot, asked_at, last_scan, promised_day)</code>: every ticket that asks about a parcel. <code>last_scan</code> is the last scan known at that moment, NULL if there was none.</p>',
    vi: '<p><b>Bảng</b> <code>questions(id, depot, asked_at, last_scan, promised_day)</code>: mọi phiếu hỏi về một đơn. <code>last_scan</code> là lượt quét cuối biết được lúc đó, NULL nếu chưa có.</p>',
  },
};
export default mod('fde-9-3-hop', '9.3 Both sides on one table', [
  pg({
    ...HAI_PHONG, t: 'A number for each side', k: 'MEDIUM', p: 14, kn: ['FILTER', 'NULL'], tag: ['report', 'aggregate'],
    en: '<p>For every <code>depot</code> return <code>depot, questions, no_fresh_scan, not_late_yet</code>, all counts. <code>no_fresh_scan</code>: the last scan was <strong>more than 24 hours</strong> old when the shop asked, or there was none. <code>not_late_yet</code>: the promised day had not passed (asking on the promised day itself is not late). Order by <code>depot</code>.</p>',
    vi: '<p>Với mỗi <code>depot</code>, trả về <code>depot, questions, no_fresh_scan, not_late_yet</code>, đều là số đếm. <code>no_fresh_scan</code>: lúc shop hỏi, lượt quét cuối đã cũ <strong>hơn 24 giờ</strong>, hoặc chưa có lượt nào. <code>not_late_yet</code>: chưa qua ngày hẹn (hỏi đúng ngày hẹn thì chưa phải là trễ). Sắp theo <code>depot</code>.</p>',
    yc: [['One question may count in both columns.', 'Một câu hỏi có thể được đếm ở cả hai cột.'], ['Exactly 24 hours is still fresh.', 'Đúng 24 giờ thì vẫn còn mới.']],
    giai: `SELECT depot,
       COUNT(*)::int AS questions,
       (COUNT(*) FILTER (WHERE last_scan IS NULL OR asked_at - last_scan > INTERVAL '24 hours'))::int AS no_fresh_scan,
       (COUNT(*) FILTER (WHERE asked_at::date <= promised_day))::int AS not_late_yet
FROM questions
GROUP BY depot
ORDER BY depot;`,
    kiem: [kq(['Two depots', 'Hai kho']), kqAn(['Exactly 24 hours', 'Đúng 24 giờ'], "INSERT INTO questions VALUES (8, 'South', '2026-11-24 10:00', '2026-11-23 10:00', '2026-11-23')"), kqAn(['Many parcels without any scan', 'Nhiều đơn chưa có lượt quét nào'], "INSERT INTO questions SELECT 100 + g, 'South', '2026-11-24 23:50', NULL, '2026-11-24' FROM generate_series(1, 5) g")],
    sai: ["SELECT depot, COUNT(*)::int AS questions, (COUNT(*) FILTER (WHERE asked_at - last_scan > INTERVAL '24 hours'))::int AS no_fresh_scan, (COUNT(*) FILTER (WHERE asked_at::date <= promised_day))::int AS not_late_yet FROM questions GROUP BY depot ORDER BY depot", "SELECT depot, COUNT(*)::int AS questions, (COUNT(*) FILTER (WHERE last_scan IS NULL OR asked_at - last_scan > INTERVAL '24 hours'))::int AS no_fresh_scan, (COUNT(*) FILTER (WHERE asked_at <= promised_day))::int AS not_late_yet FROM questions GROUP BY depot ORDER BY depot"],
    gy: [['Two conditions, one pass over the table: <code>COUNT(*) FILTER (WHERE …)</code>.', 'Hai điều kiện, đi qua bảng một lần: <code>COUNT(*) FILTER (WHERE …)</code>.'], ['A missing scan makes the subtraction NULL, and NULL is not "more than 24 hours".', 'Chưa có lượt quét thì phép trừ ra NULL, mà NULL thì không "hơn 24 giờ".'], ['A date compared with a timestamp means midnight at its beginning.', 'Đem ngày so với giờ thì ngày đó được hiểu là 0 giờ, lúc vừa bắt đầu.']],
    lhg: [['Leaving out the parcels without any scan: exactly the cases Hanh is angry about disappear from the table.', 'Bỏ sót đơn chưa có lượt quét nào: đúng những ca làm chị Hạnh bực thì biến mất khỏi bảng.'], ['Splitting by driver or by agent. Then the meeting is about guilt, not about parcels.', 'Chia theo tài xế hay theo nhân viên. Khi đó buổi họp bàn chuyện ai có lỗi, không bàn chuyện đơn hàng.']],
    gt: ['<p>Each side finds its own number, and it is true. The meeting begins with "you are both right", and that is a good beginning.</p>', '<p>Bên nào cũng thấy con số của mình, và nó đúng. Buổi họp mở đầu bằng "hai bên đều đúng", mà đó là một mở đầu tốt.</p>'],
    tn: [tn('conditional count', 'đếm có điều kiện')],
  }),
]);
