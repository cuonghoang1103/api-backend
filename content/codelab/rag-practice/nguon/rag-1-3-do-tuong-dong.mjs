import { v, kq, kqAn, ma, modun } from './_rag.mjs';

export default modun('rag-1-3-do-tuong-dong', '1.3 Three ways to measure', [
  v({
    ten: ['Similarity from the database', 'Độ giống lấy từ cơ sở dữ liệu'], kho: 'EASY', phut: 10, kn: ['<=>', 'cosine'],
    mo: ['pgvector gives **distances**: 0 means the same direction. People like to read **similarities**: 1 means the same direction. For the question vector `[0.8,0.4,0,0]` (“days off for a wedding”) return `passage_id`, `part` and `similarity` of the three best pieces.', 'pgvector trả về **khoảng cách**: 0 là cùng hướng. Người ta thích đọc **độ giống**: 1 là cùng hướng. Với vector câu hỏi `[0.8,0.4,0,0]` (“cưới được nghỉ mấy ngày”), trả về `passage_id`, `part` và `similarity` của ba mẩu giống nhất.'],
    yeu: [['`similarity` is the cosine, rounded to 3 places: `round((…)::numeric, 3)`.', '`similarity` là cosine, làm tròn 3 chữ số: `round((…)::numeric, 3)`.'], ['The best piece first.', 'Mẩu giống nhất đứng đầu.'], ['Do not calculate the cosine yourself.', 'Không tự tính cosine.']],
    giai: `
SELECT passage_id, part,
       round((1 - (embedding <=> '[0.8,0.4,0,0]'))::numeric, 3) AS similarity   -- distance -> similarity
FROM pieces
ORDER BY embedding <=> '[0.8,0.4,0,0]'     -- the smallest distance first
LIMIT 3;`,
    kiem: [kq(['The three nearest pieces', 'Ba mẩu gần nhất'], { thuTu: true }), kqAn(['A new rule that fits better', 'Có thêm quy định hợp hơn'], "INSERT INTO passages VALUES ('X-1', 'Nghỉ cưới', 'Thử', '2026-01-01', NULL); INSERT INTO pieces VALUES ('X-1', 1, 'Nghỉ cưới 6 ngày.', '[8,4,0,0]');", { thuTu: true }), ma(['Uses <=>', 'Dùng <=>'], '<=>')],
    dung: [
      `WITH d AS (SELECT passage_id, part, embedding <=> '[0.8,0.4,0,0]' AS far FROM pieces) SELECT passage_id, part, round((1 - far)::numeric, 3) AS similarity FROM d ORDER BY far LIMIT 3`,
      `SELECT passage_id, part, round(1 - (embedding <=> '[0.8,0.4,0,0]'::vector)::numeric, 3) AS similarity FROM pieces ORDER BY 1 - (embedding <=> '[0.8,0.4,0,0]') DESC FETCH FIRST 3 ROWS ONLY`,
    ],
    sai: ["SELECT passage_id, part, round((embedding <=> '[0.8,0.4,0,0]')::numeric, 3) AS similarity FROM pieces ORDER BY embedding <=> '[0.8,0.4,0,0]' LIMIT 3", "SELECT passage_id, part, round((1 - (embedding <=> '[0.8,0.4,0,0]'))::numeric, 3) AS similarity FROM pieces ORDER BY similarity LIMIT 3", "SELECT passage_id, part, round((1 - (embedding <-> '[0.8,0.4,0,0]'))::numeric, 3) AS similarity FROM pieces ORDER BY embedding <-> '[0.8,0.4,0,0]' LIMIT 3"],
    goiY: [['`embedding <=> \'[…]\'` is the cosine distance, that is 1 minus the cosine.', '`embedding <=> \'[…]\'` là khoảng cách cosine, tức là 1 trừ cosine.'], ['Order by the distance itself, not by the rounded similarity: only then can an index help.', 'Xếp theo chính khoảng cách, đừng theo độ giống đã làm tròn: chỉ khi đó index mới giúp được.']],
    loi: [['`ORDER BY similarity` without `DESC`: you get the three worst pieces, and they look like results.', '`ORDER BY similarity` mà quên `DESC`: ra ba mẩu tệ nhất, và chúng vẫn trông như kết quả.'], ['`<->` instead of `<=>`: that is the straight line. A vector ten times as long points in the same direction but stands far away.', '`<->` thay vì `<=>`: đó là đường thẳng. Vector dài gấp mười thì cùng hướng mà lại đứng rất xa.']],
    gt: ['`<=>` cosine distance, `<->` straight line, `<#>` negative dot product. With vectors of length 1 all three give the same order; here they do not have length 1, and the hidden check shows the difference.', '`<=>` là khoảng cách cosine, `<->` là đường thẳng, `<#>` là tích vô hướng đổi dấu. Vector dài 1 thì cả ba cho cùng thứ tự; ở đây vector không dài 1, và phép kiểm ẩn cho thấy khác nhau ở đâu.'],
    tu: [['cosine distance', 'khoảng cách cosine (1 trừ cosine)']],
  }),
]);
