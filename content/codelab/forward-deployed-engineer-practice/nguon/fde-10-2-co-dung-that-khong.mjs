/** FDE 10.2 — bao nhiêu câu nháp được gửi đi mà không ai kịp đọc, theo tuần. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const NHAT_KY = {
  tenCsdl: 'co-dung-mini',
  csdl: `CREATE TABLE log (id int PRIMARY KEY, ticket int, action text, at timestamp, unchanged boolean);
INSERT INTO log VALUES
 (1, 801, 'opened', '2027-01-26 09:00:00', NULL), (2, 801, 'sent', '2027-01-26 09:00:41', true), (3, 802, 'opened', '2027-01-26 09:05:00', NULL), (4, 802, 'sent', '2027-01-26 09:06:10', false),
 (5, 803, 'opened', '2027-01-27 10:00:00', NULL), (6, 803, 'sent', '2027-01-27 10:00:05', true), (7, 804, 'opened', '2027-01-28 10:00:00', NULL), (8, 804, 'sent', '2027-01-28 10:00:30', true),
 (9, 901, 'opened', '2027-02-22 08:10:00', NULL), (10, 901, 'sent', '2027-02-22 08:10:03', true), (11, 902, 'opened', '2027-02-22 09:00:00', NULL), (12, 902, 'opened', '2027-02-22 09:20:00', NULL), (13, 902, 'sent', '2027-02-22 09:20:04', true),
 (14, 903, 'opened', '2027-02-23 11:00:00', NULL), (15, 903, 'sent', '2027-02-23 11:00:50', true), (16, 904, 'opened', '2027-02-23 12:00:00', NULL);`,
  ld: {
    en: '<p><b>Table</b> <code>log(id, ticket, action, at, unchanged)</code>. Every ticket here had a draft. <code>action</code> is <code>opened</code> or <code>sent</code>; a ticket is sent at most once but may be opened several times. <code>unchanged</code> is only set for <code>sent</code>.</p>',
    vi: '<p><b>Bảng</b> <code>log(id, ticket, action, at, unchanged)</code>. Phiếu nào ở đây cũng có câu nháp. <code>action</code> là <code>opened</code> (mở) hoặc <code>sent</code> (gửi); một phiếu gửi nhiều nhất một lần, nhưng có thể mở nhiều lần. <code>unchanged</code> chỉ có ở dòng <code>sent</code>.</p>',
  },
};
export default mod('fde-10-2-co-dung-that-khong', '10.2 Sent without reading', [
  pg({
    ...NHAT_KY, t: 'Sent too fast to be read', k: 'MEDIUM', p: 16, kn: ['JOIN', 'date_trunc', 'FILTER'], tag: ['report', 'aggregate'],
    en: '<p>For every <code>week</code> (the Monday of the sending, as a date) return <code>week, sent, too_fast</code>: the number of tickets sent, and how many of them were sent <strong>unchanged less than 8 seconds</strong> after the <strong>last</strong> time they were opened. Order by <code>week</code>.</p>',
    vi: '<p>Với mỗi <code>week</code> (ngày thứ Hai của tuần gửi, kiểu date), trả về <code>week, sent, too_fast</code>: số phiếu đã gửi, và bao nhiêu phiếu trong đó được gửi <strong>nguyên văn, chưa tới 8 giây</strong> sau lần mở <strong>cuối cùng</strong>. Sắp theo <code>week</code>.</p>',
    yc: [['A ticket that was opened but not sent does not count.', 'Phiếu đã mở mà chưa gửi thì không tính.'], ['Exactly 8 seconds is not too fast.', 'Đúng 8 giây thì chưa phải là quá nhanh.']],
    giai: `SELECT date_trunc('week', s.at)::date AS week,
       COUNT(*)::int AS sent,
       (COUNT(*) FILTER (WHERE s.unchanged AND s.at - o.last_open < INTERVAL '8 seconds'))::int AS too_fast
FROM log s
JOIN (SELECT ticket, MAX(at) AS last_open          -- one row per ticket, or tickets count twice
      FROM log WHERE action = 'opened' GROUP BY ticket) o ON o.ticket = s.ticket
WHERE s.action = 'sent'
GROUP BY week
ORDER BY week;`,
    kiem: [kq(['Two weeks', 'Hai tuần']), kqAn(['Exactly 8 seconds', 'Đúng 8 giây'], "INSERT INTO log VALUES (20, 905, 'opened', '2027-02-24 09:00:00', NULL), (21, 905, 'sent', '2027-02-24 09:00:08', true)"), kqAn(['Fast, but changed', 'Nhanh, mà có sửa'], "INSERT INTO log VALUES (22, 906, 'opened', '2027-03-01 09:00:00', NULL), (23, 906, 'opened', '2027-03-01 09:01:00', NULL), (24, 906, 'sent', '2027-03-01 09:01:05', false)")],
    sai: ["SELECT date_trunc('week', s.at)::date AS week, COUNT(*)::int AS sent, (COUNT(*) FILTER (WHERE s.unchanged AND s.at - o.at < INTERVAL '8 seconds'))::int AS too_fast FROM log s JOIN log o ON o.ticket = s.ticket AND o.action = 'opened' WHERE s.action = 'sent' GROUP BY week ORDER BY week", "SELECT date_trunc('week', s.at)::date AS week, COUNT(*)::int AS sent, (COUNT(*) FILTER (WHERE s.at - o.last_open <= INTERVAL '8 seconds'))::int AS too_fast FROM log s JOIN (SELECT ticket, MAX(at) AS last_open FROM log WHERE action = 'opened' GROUP BY ticket) o ON o.ticket = s.ticket WHERE s.action = 'sent' GROUP BY week ORDER BY week"],
    gy: [['First make one row per ticket with the last opening.', 'Trước hết làm mỗi phiếu một dòng, có lần mở cuối.'], ['Then join it to the rows with <code>sent</code>.', 'Rồi nối nó với các dòng <code>sent</code>.'], ['Two timestamps subtracted give an interval: compare with <code>INTERVAL \'8 seconds\'</code>.', 'Trừ hai mốc giờ thì ra một khoảng: so với <code>INTERVAL \'8 seconds\'</code>.']],
    lhg: [['Joining with every opening: a ticket opened twice is counted twice.', 'Nối với mọi lần mở: phiếu mở hai lần bị đếm hai lần.'], ['Adding the name of the agent to the result. Then the team learns to wait eight seconds, not to read.', 'Thêm tên nhân viên vào kết quả. Khi đó cả nhóm học được cách đợi tám giây, không phải cách đọc.']],
    gt: ['<p>"Sent unchanged" can stand still for weeks while this second column grows. It does not say why people have become faster. It tells you when to sit down next to them.</p>', '<p>"Gửi nguyên" có thể đứng yên suốt mấy tuần trong khi cột thứ hai này lớn dần. Nó không nói vì sao người ta nhanh hơn. Nó báo cho bạn lúc nào nên ngồi xuống cạnh họ.</p>'],
    tn: [tn('rubber-stamping', 'duyệt cho có')],
  }),
]);
