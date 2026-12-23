/** FDE 7.6 — chia nhỏ con số trung bình; câu bị bỏ vì sai sự thật ở kho đang hỏng. */
import { kq, kqAn, mod, pg, tn } from './_chung.mjs';

const DUYET = {
  tenCsdl: 'bao-cao-mini',
  csdl: `CREATE TABLE reviews (id int PRIMARY KEY, day date, depot text, has_draft boolean, result text, reason text);
INSERT INTO reviews VALUES
 (1, '2027-01-12', 'East', true, 'sent', NULL), (2, '2027-01-12', 'East', true, 'sent', NULL), (3, '2027-01-13', 'East', true, 'edited', NULL), (4, '2027-01-14', 'East', true, 'sent', NULL),
 (5, '2027-01-12', 'North', true, 'sent', NULL), (6, '2027-01-13', 'North', true, 'rejected', 'wrong facts'), (7, '2027-01-14', 'North', true, 'sent', NULL), (8, '2027-01-15', 'North', false, 'written by hand', NULL),
 (9, '2027-01-20', 'East', true, 'rejected', 'wrong facts'), (10, '2027-01-20', 'East', true, 'sent', NULL), (11, '2027-01-21', 'East', true, 'rejected', 'wrong facts'), (12, '2027-01-22', 'East', true, 'rejected', 'unfriendly'), (13, '2027-01-22', 'East', false, 'written by hand', NULL),
 (14, '2027-01-19', 'North', true, 'sent', NULL), (15, '2027-01-20', 'North', true, 'sent', NULL), (16, '2027-01-21', 'North', true, 'edited', NULL);`,
  ld: {
    en: '<p><b>Table</b> <code>reviews(id, day, depot, has_draft, result, reason)</code>. <code>result</code> is <code>sent</code>, <code>edited</code>, <code>rejected</code> or <code>written by hand</code>. <code>reason</code> is only set for rejected drafts.</p>',
    vi: '<p><b>Bảng</b> <code>reviews(id, day, depot, has_draft, result, reason)</code>. <code>result</code> là <code>sent</code> (gửi nguyên), <code>edited</code> (sửa), <code>rejected</code> (bỏ) hoặc <code>written by hand</code> (tự viết). <code>reason</code> chỉ có khi câu nháp bị bỏ.</p>',
  },
};
export default mod('fde-7-6-bao-cao-tuan', '7.6 The Friday report', [
  pg({
    ...DUYET, t: 'Wrong facts per 100 drafts, by depot and week', k: 'MEDIUM', p: 14, kn: ['FILTER', 'date_trunc'], tag: ['report', 'aggregate'],
    en: '<p>For every <code>depot</code> and every <code>week</code> (the Monday, as a date) return <code>depot, week, drafts, per_100</code>: the number of tickets <strong>with a draft</strong>, and how many of 100 such drafts were rejected because of <code>wrong facts</code>, rounded to whole numbers. Order by depot, then week.</p>',
    vi: '<p>Với mỗi <code>depot</code> và mỗi <code>week</code> (ngày thứ Hai, kiểu date), trả về <code>depot, week, drafts, per_100</code>: số phiếu <strong>có câu nháp</strong>, và trên 100 câu nháp như vậy có bao nhiêu câu bị bỏ vì <code>wrong facts</code>, làm tròn thành số nguyên. Sắp theo depot, rồi week.</p>',
    yc: [['Tickets without a draft do not count, neither above nor below the line.', 'Phiếu không có câu nháp thì không tính, cả ở tử lẫn ở mẫu.'], ['A draft rejected for another reason counts as a draft, but not as wrong facts.', 'Câu nháp bị bỏ vì lý do khác vẫn là một câu nháp, nhưng không phải sai sự thật.']],
    giai: `SELECT depot,
       date_trunc('week', day)::date AS week,
       COUNT(*) AS drafts,
       ROUND(100.0 * COUNT(*) FILTER (WHERE reason = 'wrong facts') / COUNT(*))::int AS per_100
FROM reviews
WHERE has_draft
GROUP BY depot, week
ORDER BY depot, week;`,
    kiem: [kq(['Two depots, two weeks', 'Hai kho, hai tuần']), kqAn(['A depot with one draft only', 'Một kho chỉ có một câu nháp'], "INSERT INTO reviews VALUES (17, '2027-01-18', 'South', true, 'rejected', 'wrong facts')"), kqAn(['Many tickets written by hand', 'Nhiều phiếu tự viết'], "INSERT INTO reviews SELECT 100 + g, '2027-01-21', 'North', false, 'written by hand', NULL FROM generate_series(1, 9) g")],
    sai: ["SELECT depot, date_trunc('week', day)::date AS week, COUNT(*) AS drafts, ROUND(100.0 * COUNT(*) FILTER (WHERE reason = 'wrong facts') / COUNT(*))::int AS per_100 FROM reviews GROUP BY depot, week ORDER BY depot, week", "SELECT depot, date_trunc('week', day)::date AS week, COUNT(*) AS drafts, ROUND(100.0 * COUNT(*) FILTER (WHERE result = 'rejected') / COUNT(*))::int AS per_100 FROM reviews WHERE has_draft GROUP BY depot, week ORDER BY depot, week"],
    gy: [['Filter the rows first: only tickets with a draft.', 'Lọc dòng trước: chỉ giữ phiếu có câu nháp.'], ['<code>COUNT(*) FILTER (WHERE …)</code> counts a part, <code>COUNT(*)</code> all of the group.', '<code>COUNT(*) FILTER (WHERE …)</code> đếm một phần, <code>COUNT(*)</code> đếm cả nhóm.'], ['Multiply by 100.0, not 100: two whole numbers would be divided without the rest.', 'Nhân với 100.0, đừng nhân 100: hai số nguyên chia nhau thì mất phần lẻ.']],
    lhg: [['Reporting the number for the whole company: North hides what happens in the East.', 'Báo cáo một con số cho cả công ty: kho Bắc che mất chuyện ở kho Đông.'], ['Dividing by all tickets. On a day with many handwritten answers the assistant suddenly looks better.', 'Chia cho mọi phiếu. Ngày nào nhiều câu tự viết thì trợ lý bỗng trông giỏi hơn.']],
    gt: ['<p>East, second week: every other draft was wrong. Together with the drafts column the reader also sees how few drafts that number rests on.</p>', '<p>Kho Đông, tuần thứ hai: cứ hai câu thì một câu sai. Có thêm cột drafts, người đọc còn thấy con số đó dựa trên ít câu nháp tới mức nào.</p>'],
    tn: [tn('segment', 'chia nhóm')],
  }),
]);
