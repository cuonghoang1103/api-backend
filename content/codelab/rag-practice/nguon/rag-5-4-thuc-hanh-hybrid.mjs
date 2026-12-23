import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-5-4-thuc-hanh-hybrid', '5.4 Hybrid search in one query', [
  v({
    ten: ['Meaning and words in one query', 'Nghĩa và từ trong một truy vấn'], kho: 'HARD', phut: 30, kn: ['WITH', 'row_number', 'FULL JOIN', 'RRF'],
    mo: ['For the question “làm thêm ban đêm” (vector `[0.05,0.5,0.8,0]`) join both searches by reciprocal rank fusion, in **one** query. Each search gives at most its best **3** pieces; the points are `1 / (60 + place)` from each list. Return `passage_id`, `part`, `points` of the best three.', 'Với câu hỏi “làm thêm ban đêm” (vector `[0.05,0.5,0.8,0]`), ghép hai cách tìm bằng reciprocal rank fusion trong **một** truy vấn. Mỗi cách cho nhiều nhất **3** mẩu tốt nhất của mình; điểm là `1 / (60 + hạng)` từ mỗi danh sách. Trả về `passage_id`, `part`, `points` của ba mẩu đứng đầu.'],
    yeu: [['By meaning: `<=>`, ties by `passage_id`, `part`.', 'Theo nghĩa: `<=>`, bằng nhau thì theo `passage_id`, `part`.'], ['By words: `to_tsquery(\'simple\', \'làm | thêm | ban | đêm\')` on `text`, ordered by `ts_rank(…, 1)`, same ties.', 'Theo từ: `to_tsquery(\'simple\', \'làm | thêm | ban | đêm\')` trên `text`, xếp theo `ts_rank(…, 1)`, bằng nhau cũng như trên.'], ['A piece that stands in one list only must not get lost. `points` rounded to 5 places; best first, same ties.', 'Mẩu chỉ có trong một danh sách không được mất. `points` làm tròn 5 chữ số; tốt nhất trước, bằng nhau cũng như trên.']],
    dau: `
WITH by_meaning AS (
  SELECT passage_id, part,
         row_number() OVER (ORDER BY embedding <=> '[0.05,0.5,0.8,0]', passage_id, part) AS place
  FROM pieces
  ORDER BY place
  LIMIT 3
)
SELECT * FROM by_meaning;`,
    giai: `
WITH by_meaning AS (
  SELECT passage_id, part,
         row_number() OVER (ORDER BY embedding <=> '[0.05,0.5,0.8,0]', passage_id, part) AS place
  FROM pieces
  ORDER BY place
  LIMIT 3
), by_words AS (
  SELECT passage_id, part,
         row_number() OVER (ORDER BY ts_rank(to_tsvector('simple', text), q, 1) DESC,
                                     passage_id, part) AS place
  FROM pieces, to_tsquery('simple', 'làm | thêm | ban | đêm') AS q
  WHERE to_tsvector('simple', text) @@ q
  ORDER BY place
  LIMIT 3
)
SELECT passage_id, part,
       round(coalesce(1.0 / (60 + m.place), 0) + coalesce(1.0 / (60 + w.place), 0), 5) AS points
FROM by_meaning m
FULL JOIN by_words w USING (passage_id, part)       -- FULL: also what only one list has
ORDER BY points DESC, passage_id, part
LIMIT 3;`,
    kiem: [
      kq(['The best three', 'Ba mẩu đứng đầu'], { thuTu: true }),
      kqAn(['A rule that only the words find', 'Quy định chỉ tìm theo từ mới thấy'], "INSERT INTO passages VALUES ('A-7', 'Đêm', 'Thử', '2026-01-01', NULL, 'moi-nguoi'); INSERT INTO pieces VALUES ('A-7', 1, 'Làm thêm ban đêm.', '[0,0,0,1]');", { thuTu: true }),
      kqAn(['A rule that only the meaning finds', 'Quy định chỉ tìm theo nghĩa mới thấy'], "INSERT INTO passages VALUES ('A-8', 'Ca khuya', 'Thử', '2026-01-01', NULL, 'moi-nguoi'); INSERT INTO pieces VALUES ('A-8', 1, 'Ca khuya: phụ cấp riêng.', '[0.05,0.5,0.8,0]'); DELETE FROM pieces WHERE passage_id = 'LTG-2' AND part = 1;", { thuTu: true }),
    ],
    dung: [
      `WITH q AS (SELECT to_tsquery('simple', 'làm | thêm | ban | đêm') AS q), lists AS (SELECT * FROM (SELECT passage_id, part, rank() OVER (ORDER BY embedding <=> '[0.05,0.5,0.8,0]', passage_id, part) AS place FROM pieces) a WHERE place <= 3 UNION ALL SELECT * FROM (SELECT passage_id, part, rank() OVER (ORDER BY ts_rank(to_tsvector('simple', text), q, 1) DESC, passage_id, part) AS place FROM pieces, q WHERE to_tsvector('simple', text) @@ q) b WHERE place <= 3) SELECT passage_id, part, round(sum(1.0 / (60 + place)), 5) AS points FROM lists GROUP BY passage_id, part ORDER BY points DESC, passage_id, part LIMIT 3`,
    ],
    sai: ["WITH m AS (SELECT passage_id, part, row_number() OVER (ORDER BY embedding <=> '[0.05,0.5,0.8,0]', passage_id, part) AS place FROM pieces ORDER BY place LIMIT 3), w AS (SELECT passage_id, part, row_number() OVER (ORDER BY ts_rank(to_tsvector('simple', text), q, 1) DESC, passage_id, part) AS place FROM pieces, to_tsquery('simple', 'làm | thêm | ban | đêm') AS q WHERE to_tsvector('simple', text) @@ q ORDER BY place LIMIT 3) SELECT passage_id, part, round(1.0 / (60 + m.place) + 1.0 / (60 + w.place), 5) AS points FROM m JOIN w USING (passage_id, part) ORDER BY points DESC, passage_id, part LIMIT 3", "WITH m AS (SELECT passage_id, part, row_number() OVER (ORDER BY embedding <=> '[0.05,0.5,0.8,0]', passage_id, part) AS place FROM pieces ORDER BY place LIMIT 3), w AS (SELECT passage_id, part, row_number() OVER (ORDER BY ts_rank(to_tsvector('simple', text), q, 1) DESC, passage_id, part) AS place FROM pieces, to_tsquery('simple', 'làm | thêm | ban | đêm') AS q WHERE to_tsvector('simple', text) @@ q ORDER BY place LIMIT 3) SELECT passage_id, part, round(1.0 / (60 + m.place) + 1.0 / (60 + w.place), 5) AS points FROM m FULL JOIN w USING (passage_id, part) ORDER BY points DESC, passage_id, part LIMIT 3"],
    goiY: [['Build a second `WITH` part for the words, exactly like the first one, and look at it alone before you join.', 'Dựng phần `WITH` thứ hai cho cách tìm theo từ, y như phần đầu, và xem riêng nó trước khi ghép.'], ['In a `FULL JOIN` the place is `NULL` where a list does not have the piece; `coalesce(…, 0)` turns this into no points.', 'Trong `FULL JOIN`, danh sách nào không có mẩu đó thì hạng là `NULL`; `coalesce(…, 0)` biến nó thành không điểm.']],
    loi: [['`JOIN` instead of `FULL JOIN`: only what both have found survives, and the strength of joining is gone.', '`JOIN` thay vì `FULL JOIN`: chỉ còn thứ cả hai cùng tìm thấy, và mất luôn cái hay của việc ghép.'], ['`1 / (60 + place)` with whole numbers gives 0. Write `1.0`. And without `coalesce`, anything plus `NULL` is `NULL`, which `DESC` puts in front.', '`1 / (60 + place)` với số nguyên thì ra 0. Phải viết `1.0`. Còn thiếu `coalesce` thì cộng với `NULL` ra `NULL`, và `DESC` đẩy nó lên đầu.']],
    gt: ['One query, one snapshot of the data, one place for the sieve. In the real search the conditions for day and role stand in **both** parts; here they are left out so that you see the joining.', 'Một truy vấn, một trạng thái dữ liệu, một chỗ đặt cái sàng. Ở khâu tìm thật, điều kiện về ngày và vai nằm trong **cả hai** phần; ở đây bỏ ra để bạn thấy rõ cách ghép.'],
  }),
]);
