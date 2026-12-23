import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-9-2-xoa-du-lieu', '9.2 What ends soon?', [
  v({
    ten: ['Rules that end without a successor', 'Quy định sắp hết mà chưa có bản thay'], kho: 'MEDIUM', phut: 18, kn: ['NOT EXISTS', 'dates'],
    csdl: `CREATE TABLE rules (id text PRIMARY KEY, topic text NOT NULL, valid_from date NOT NULL, valid_to date);
INSERT INTO rules VALUES ('PC26', 'phụ cấp', '2026-01-01', '2026-12-31'), ('BL26', 'khung lương', '2026-01-01', '2026-12-31'), ('BL27', 'khung lương', '2027-01-01', NULL), ('ST26', 'sổ tay', '2026-01-01', NULL), ('CTP', 'công tác phí', '2025-01-01', '2027-06-30'), ('TB-1', 'nghỉ lễ', '2026-04-01', '2026-05-05');`,
    ld: { en: '<p><b>Given:</b> <code>rules (id, topic, valid_from, valid_to)</code>. Several rules can have the same topic; <code>valid_to</code> is the last day.</p>', vi: '<p><b>Có sẵn:</b> <code>rules (id, topic, valid_from, valid_to)</code>. Nhiều quy định có thể cùng một chủ đề; <code>valid_to</code> là ngày cuối còn hiệu lực.</p>' },
    mo: ['Today is **2026-12-10**. List the rules that are still in force today, end within the next **30 days**, and have no rule on the same topic that is in force on the day after. Return `id`, `valid_to` and `days_left`.', 'Hôm nay là **2026-12-10**. Liệt kê những quy định hôm nay còn hiệu lực, sẽ hết trong vòng **30 ngày** tới, mà không có quy định nào cùng chủ đề có hiệu lực vào ngày kế tiếp. Trả về `id`, `valid_to` và `days_left`.'],
    yeu: [['`days_left`: days from today to the last day (`date - date`).', '`days_left`: số ngày từ hôm nay tới ngày cuối (`date - date`).'], ['Ordered by `valid_to`, `id`.', 'Xếp theo `valid_to`, `id`.']],
    giai: `
SELECT id, valid_to, valid_to - date '2026-12-10' AS days_left
FROM rules r
WHERE valid_from <= '2026-12-10'
  AND valid_to BETWEEN '2026-12-10' AND date '2026-12-10' + 30
  AND NOT EXISTS (                                  -- nobody takes over on the next day
    SELECT 1 FROM rules n
    WHERE n.topic = r.topic AND n.id <> r.id
      AND n.valid_from <= r.valid_to + 1
      AND (n.valid_to IS NULL OR n.valid_to > r.valid_to)
  )
ORDER BY valid_to, id;`,
    kiem: [
      kq(['Only the allowances are left alone', 'Chỉ có phụ cấp bị bỏ lửng'], { thuTu: true }),
      kqAn(['A successor that begins one day too late', 'Bản thay bắt đầu trễ một ngày'], "INSERT INTO rules VALUES ('PC27', 'phụ cấp', '2027-01-02', NULL)", { thuTu: true }),
      kqAn(['A successor without a gap', 'Bản thay nối liền'], "INSERT INTO rules VALUES ('PC27', 'phụ cấp', '2027-01-01', NULL), ('X-1', 'gửi xe', '2026-01-01', '2026-12-10'), ('X-2', 'đồng phục', '2026-01-01', '2027-01-09'), ('X-3', 'đào tạo', '2026-01-01', '2027-01-10')", { thuTu: true }),
      kqAn(['An older rule on the same topic is no successor', 'Quy định cũ cùng chủ đề không phải bản thay'], "INSERT INTO rules VALUES ('PC25', 'phụ cấp', '2025-01-01', '2025-12-31')", { thuTu: true }),
    ],
    dung: [
      `SELECT r.id, r.valid_to, r.valid_to - date '2026-12-10' AS days_left FROM rules r LEFT JOIN rules n ON n.topic = r.topic AND n.id <> r.id AND daterange(n.valid_from, n.valid_to, '[]') @> r.valid_to + 1 WHERE r.valid_from <= '2026-12-10' AND r.valid_to >= '2026-12-10' AND r.valid_to <= date '2026-12-10' + 30 AND n.id IS NULL ORDER BY r.valid_to, r.id`,
    ],
    sai: ["SELECT id, valid_to, valid_to - date '2026-12-10' AS days_left FROM rules WHERE valid_to BETWEEN '2026-12-10' AND date '2026-12-10' + 30 ORDER BY valid_to, id", "SELECT id, valid_to, valid_to - date '2026-12-10' AS days_left FROM rules r WHERE valid_to BETWEEN '2026-12-10' AND date '2026-12-10' + 30 AND NOT EXISTS (SELECT 1 FROM rules n WHERE n.topic = r.topic AND n.id <> r.id) ORDER BY valid_to, id", "SELECT id, valid_to, valid_to - date '2026-12-10' AS days_left FROM rules r WHERE valid_to BETWEEN '2026-12-10' AND date '2026-12-10' + 30 AND NOT EXISTS (SELECT 1 FROM rules n WHERE n.topic = r.topic AND n.valid_from > r.valid_to) ORDER BY valid_to, id"],
    goiY: [['`date + 30` is a date, `date - date` a number of days.', '`date + 30` ra ngày, `date - date` ra số ngày.'], ['The day after is `valid_to + 1`. A successor must have begun by then and must not have ended.', 'Ngày kế tiếp là `valid_to + 1`. Bản thay phải bắt đầu chậm nhất ngày đó và chưa hết.']],
    loi: [['Counting any rule on the same topic as a successor: the one of 2025 replaces nothing.', 'Coi bất kỳ quy định nào cùng chủ đề là bản thay: bản năm 2025 chẳng thay được gì.'], ['A successor that begins on 2 January leaves a hole of one day, and just on that day somebody asks.', 'Bản thay bắt đầu ngày 02/01 để hở đúng một ngày, và đúng ngày đó có người hỏi.']],
    gt: ['On the first of January nobody notices that the allowances have ended; the assistant only becomes silent about them. This query belongs into the morning report, a month before.', 'Ngày mùng một tháng Giêng không ai để ý là phụ cấp đã hết hiệu lực; chỉ có trợ lý lặng lẽ thôi trả lời. Truy vấn này nên nằm trong bản tin sáng, từ một tháng trước.'],
  }),
]);
