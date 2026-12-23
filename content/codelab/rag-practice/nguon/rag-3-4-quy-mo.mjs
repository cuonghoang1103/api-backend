import { v, kq, sau, modun } from './_rag.mjs';

export default modun('rag-3-4-quy-mo', '3.4 Half the space', [
  v({
    ten: ['halfvec next to vector', 'halfvec đặt cạnh vector'], kho: 'MEDIUM', phut: 15, kn: ['halfvec', 'generated column', 'pg_column_size'],
    mo: ['`halfvec` stores each number in 2 bytes instead of 4. Add a column `small` of type `halfvec(4)` to `pieces` that PostgreSQL always fills **by itself** from `embedding`. Then show `passage_id`, `part`, the bytes of both columns (`bytes_vector`, `bytes_half`) for the rule `LTG-2`, ordered by `part`.', '`halfvec` lưu mỗi con số trong 2 byte thay vì 4. Thêm vào `pieces` cột `small` kiểu `halfvec(4)` mà PostgreSQL **tự** điền từ `embedding`. Rồi in ra `passage_id`, `part`, số byte của hai cột (`bytes_vector`, `bytes_half`) cho quy định `LTG-2`, xếp theo `part`.'],
    yeu: [['`small` is a stored generated column.', '`small` là cột sinh, có lưu sẵn.'], ['`pg_column_size(x)` gives the bytes of a value.', '`pg_column_size(x)` cho biết số byte của một giá trị.']],
    giai: `
ALTER TABLE pieces
  ADD COLUMN small halfvec(4) GENERATED ALWAYS AS (embedding::halfvec(4)) STORED;

SELECT passage_id, part,
       pg_column_size(embedding) AS bytes_vector,      -- 5 bytes of head + 4 for each number
       pg_column_size(small)     AS bytes_half         -- 5 bytes of head + 2 for each number
FROM pieces
WHERE passage_id = 'LTG-2'
ORDER BY part;`,
    kiem: [
      kq(['Bytes of both columns', 'Số byte của hai cột'], { thuTu: true }),
      sau(['New rows are filled as well', 'Dòng mới cũng được điền'], "INSERT INTO pieces (passage_id, part, text, embedding) VALUES ('GH-1', 2, 'x', '[0.5,0.25,0,1]'); SELECT small::text AS small FROM pieces WHERE passage_id = 'GH-1' AND part = 2"),
      sau(['And changed ones', 'Dòng bị sửa cũng vậy'], "UPDATE pieces SET embedding = '[1,1,1,1]' WHERE passage_id = 'COD-3'; SELECT small::text AS small FROM pieces WHERE passage_id = 'COD-3'", { an: true }),
      sau(['The nearest piece is the same with half the bytes', 'Nửa số byte vẫn ra mẩu gần nhất đó'], "SELECT passage_id FROM pieces ORDER BY small <=> '[0.8,0.4,0,0]' LIMIT 1", { an: true }),
    ],
    dung: [
      `ALTER TABLE pieces ADD small halfvec(4) GENERATED ALWAYS AS (CAST(embedding AS halfvec(4))) STORED; SELECT p.passage_id, p.part, pg_column_size(p.embedding) AS bytes_vector, pg_column_size(p.small) AS bytes_half FROM pieces p WHERE p.passage_id = 'LTG-2' ORDER BY 2`,
    ],
    sai: ["ALTER TABLE pieces ADD COLUMN small halfvec(4); UPDATE pieces SET small = embedding::halfvec(4); SELECT passage_id, part, pg_column_size(embedding) AS bytes_vector, pg_column_size(small) AS bytes_half FROM pieces WHERE passage_id = 'LTG-2' ORDER BY part", "ALTER TABLE pieces ADD COLUMN small vector(4) GENERATED ALWAYS AS (embedding) STORED; SELECT passage_id, part, pg_column_size(embedding) AS bytes_vector, pg_column_size(small) AS bytes_half FROM pieces WHERE passage_id = 'LTG-2' ORDER BY part"],
    goiY: [['`embedding::halfvec(4)` converts one value.', '`embedding::halfvec(4)` đổi một giá trị.'], ['A generated column is written as `GENERATED ALWAYS AS (…) STORED`, behind its type.', 'Cột sinh viết là `GENERATED ALWAYS AS (…) STORED`, đặt sau kiểu của cột.']],
    loi: [['Filling the column once with `UPDATE`: tomorrow’s rules have an empty `small`, and the search does not find them.', 'Điền cột một lần bằng `UPDATE`: quy định ngày mai có `small` trống, và khâu tìm không thấy nó.'], ['Expecting exactly half: every value carries a head, 5 bytes for a short value like these, 8 for a long one. With 384 numbers that no longer matters (1,544 and 776).', 'Chờ đúng một nửa: giá trị nào cũng mang phần đầu, 5 byte với giá trị ngắn như ở đây, 8 byte với giá trị dài. Với 384 con số thì chuyện đó không đáng kể nữa (1.544 và 776).']],
    gt: ['Half the numbers after the decimal point are enough to say who stands near. In the course it changed almost no result. Usually one keeps `vector` in the table and builds only the **index** on `halfvec`; the generated column shows the same idea in the open.', 'Bớt một nửa độ chính xác vẫn đủ để nói ai đứng gần. Trong khoá, việc này gần như không đổi kết quả nào. Thường người ta giữ `vector` trong bảng và chỉ dựng **index** trên `halfvec`; cột sinh ở đây cho thấy rõ cùng ý đó.'],
  }),
]);
