import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-9-3-giam-sat', '9.3 A log without questions', [
  v({
    ten: ['How silent was each day?', 'Mỗi ngày im lặng bao nhiêu?'], kho: 'MEDIUM', phut: 15, kn: ['generate_series', 'LEFT JOIN', 'percentages'],
    csdl: `CREATE TABLE asked (at timestamp NOT NULL, outcome text NOT NULL, ms int NOT NULL);
INSERT INTO asked VALUES ('2026-12-21 08:10', 'answered', 1900), ('2026-12-21 09:00', 'nothing', 700), ('2026-12-21 10:30', 'answered', 2100), ('2026-12-21 23:59', 'answered', 2500), ('2026-12-23 00:00', 'nothing', 650), ('2026-12-23 08:00', 'broken', 30000), ('2026-12-23 09:00', 'answered', 1800);`,
    ld: { en: '<p><b>Given:</b> <code>asked (at, outcome, ms)</code>: one row for each question, without the question itself. <code>outcome</code> is <code>answered</code>, <code>nothing</code> or <code>broken</code>.</p>', vi: '<p><b>Có sẵn:</b> <code>asked (at, outcome, ms)</code>: mỗi câu hỏi một dòng, không ghi nội dung câu hỏi. <code>outcome</code> là <code>answered</code>, <code>nothing</code> hoặc <code>broken</code>.</p>' },
    mo: ['For each day from 2026-12-21 to 2026-12-23: `day` (date), `asked` (number), `silent` (share of `nothing` in whole percent) and `broken` (number). A day without questions must appear, too.', 'Với mỗi ngày từ 2026-12-21 tới 2026-12-23: `day` (ngày), `asked` (số câu), `silent` (tỉ lệ `nothing`, phần trăm tròn) và `broken` (số câu). Ngày không có câu nào cũng phải có mặt.'],
    yeu: [['`silent` is `NULL` on a day without questions, not 0.', 'Ngày không có câu hỏi thì `silent` là `NULL`, không phải 0.'], ['`round(…)::int` for the percentage; counts as `int`; ordered by `day`.', 'Phần trăm dùng `round(…)::int`; số đếm là `int`; xếp theo `day`.']],
    giai: `
SELECT d::date AS day,
       count(a.at)::int AS asked,                    -- count(*) would count the empty day as 1
       round(100.0 * count(*) FILTER (WHERE outcome = 'nothing')
             / nullif(count(a.at), 0))::int AS silent,
       (count(*) FILTER (WHERE outcome = 'broken'))::int AS broken
FROM generate_series(timestamp '2026-12-21', '2026-12-23', '1 day') AS d
LEFT JOIN asked a ON a.at >= d AND a.at < d + interval '1 day'
GROUP BY d
ORDER BY d;`,
    kiem: [
      kq(['Three days, one of them empty', 'Ba ngày, một ngày trống'], { thuTu: true }),
      kqAn(['A minute before midnight and midnight itself', 'Trước nửa đêm một phút và đúng nửa đêm'], "INSERT INTO asked VALUES ('2026-12-22 00:00', 'nothing', 600), ('2026-12-22 23:59:59', 'nothing', 600), ('2026-12-24 00:00', 'broken', 1)", { thuTu: true }),
      kqAn(['A day on which everything was out of order', 'Ngày mọi thứ đều trục trặc'], "DELETE FROM asked; INSERT INTO asked VALUES ('2026-12-21 08:00', 'broken', 1), ('2026-12-21 08:01', 'broken', 1), ('2026-12-21 08:02', 'broken', 1)", { thuTu: true }),
    ],
    dung: [
      `WITH days AS (SELECT generate_series(date '2026-12-21', date '2026-12-23', interval '1 day')::date AS day), n AS (SELECT at::date AS day, count(*) AS asked, sum((outcome = 'nothing')::int) AS nothing, sum((outcome = 'broken')::int) AS broken FROM asked GROUP BY 1) SELECT day, coalesce(asked, 0)::int AS asked, round(100.0 * nothing / asked)::int AS silent, coalesce(broken, 0)::int AS broken FROM days LEFT JOIN n USING (day) ORDER BY day`,
    ],
    sai: ["SELECT at::date AS day, count(*)::int AS asked, round(100.0 * count(*) FILTER (WHERE outcome = 'nothing') / count(*))::int AS silent, (count(*) FILTER (WHERE outcome = 'broken'))::int AS broken FROM asked GROUP BY 1 ORDER BY 1", "SELECT d::date AS day, count(*)::int AS asked, round(100.0 * count(*) FILTER (WHERE outcome = 'nothing') / count(*))::int AS silent, (count(*) FILTER (WHERE outcome = 'broken'))::int AS broken FROM generate_series(timestamp '2026-12-21', '2026-12-23', '1 day') AS d LEFT JOIN asked a ON a.at::date = d::date GROUP BY d ORDER BY d", "SELECT d::date AS day, count(a.at)::int AS asked, (100 * (count(*) FILTER (WHERE outcome <> 'answered') / nullif(count(a.at), 0)))::int AS silent, (count(*) FILTER (WHERE outcome = 'broken'))::int AS broken FROM generate_series(timestamp '2026-12-21', '2026-12-23', '1 day') AS d LEFT JOIN asked a ON a.at::date = d::date GROUP BY d ORDER BY d"],
    goiY: [['Make the days first (`generate_series`), then hang the questions on them.', 'Dựng các ngày trước (`generate_series`), rồi treo câu hỏi vào.'], ['`count(*)` counts rows, `count(a.at)` only those with a question. `nullif(x, 0)` avoids the division by zero.', '`count(*)` đếm dòng, `count(a.at)` chỉ đếm dòng có câu hỏi. `nullif(x, 0)` tránh chia cho không.']],
    loi: [['Grouping the log alone: the day on which the assistant was completely dead does not appear at all.', 'Chỉ gộp nhóm trên nhật ký: ngày trợ lý chết hẳn không hề xuất hiện.'], ['Counting `broken` as silent: then a dead server looks like missing rules.', 'Tính `broken` là im lặng: máy chủ chết trông như thiếu quy định.']],
    gt: ['An empty day is the most important line of the report. And whether 33% is a lot after 25% is a question for Lesson 9.3: with three questions a day it is nothing.', 'Ngày trống là dòng quan trọng nhất của báo cáo. Còn 33% sau 25% có phải là nhiều không thì hỏi Bài 9.3: mỗi ngày ba câu thì chẳng nói lên gì.'],
  }),
]);
