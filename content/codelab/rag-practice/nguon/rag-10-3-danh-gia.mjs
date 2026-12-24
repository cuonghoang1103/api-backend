import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-10-3-danh-gia', '10.3 Search small, read large', [
  v({
    ten: ['From the piece to the whole rule', 'Từ một mẩu tới cả quy định'], kho: 'MEDIUM', phut: 18, kn: ['GROUP BY', 'string_agg', 'min'],
    mo: ['For the question vector `[0.06,0.55,0.8,0.02]` find the **two** nearest rules (a rule is as near as its nearest piece) and return each of them complete: `id`, and `full_text` with all its pieces in the right order, joined with one blank.', 'Với vector câu hỏi `[0.06,0.55,0.8,0.02]`, tìm **hai** quy định gần nhất (quy định gần bằng mẩu gần nhất của nó) và trả về trọn vẹn từng quy định: `id`, và `full_text` gồm mọi mẩu theo đúng thứ tự, nối bằng một dấu cách.'],
    yeu: [['A rule appears once, however many of its pieces are near.', 'Mỗi quy định chỉ xuất hiện một lần, dù bao nhiêu mẩu của nó nằm gần.'], ['Nearest rule first.', 'Quy định gần nhất đứng đầu.']],
    giai: `
SELECT passage_id AS id,
       string_agg(text, ' ' ORDER BY part) AS full_text        -- all pieces, in their order
FROM pieces
GROUP BY passage_id
ORDER BY min(embedding <=> '[0.06,0.55,0.8,0.02]')                -- as near as its nearest piece
LIMIT 2;`,
    kiem: [
      kq(['Two complete rules', 'Hai quy định trọn vẹn'], { thuTu: true }),
      kqAn(['A long rule with one good piece at the end', 'Quy định dài có một mẩu hợp nằm ở cuối'], "INSERT INTO passages VALUES ('L-1', 'Dài', 'Thử', '2026-01-01', NULL, 'moi-nguoi'); INSERT INTO pieces VALUES ('L-1', 3, 'Mẩu ba.', '[0.06,0.55,0.8,0.02]'), ('L-1', 1, 'Mẩu một.', '[1,0,0,0]'), ('L-1', 2, 'Mẩu hai.', '[0,0,0,1]');", { thuTu: true }),
      kqAn(['Five near pieces of one rule do not push the second rule out', 'Năm mẩu gần của một quy định không đẩy quy định thứ hai ra ngoài'], "INSERT INTO pieces SELECT 'LTG-2', n, 'thêm ' || n || '.', '[0.06,0.55,0.8,0.02]' FROM generate_series(3, 7) n;", { thuTu: true }),
    ],
    dung: [
      `WITH near AS (SELECT passage_id, min(embedding <=> '[0.06,0.55,0.8,0.02]') AS far FROM pieces GROUP BY passage_id ORDER BY far LIMIT 2) SELECT passage_id AS id, (SELECT string_agg(p.text, ' ' ORDER BY p.part) FROM pieces p WHERE p.passage_id = near.passage_id) AS full_text FROM near ORDER BY far`,
    ],
    sai: ["SELECT passage_id AS id, text AS full_text FROM pieces ORDER BY embedding <=> '[0.06,0.55,0.8,0.02]' LIMIT 2", "SELECT passage_id AS id, string_agg(text, ' ' ORDER BY part) AS full_text FROM (SELECT * FROM pieces ORDER BY embedding <=> '[0.06,0.55,0.8,0.02]' LIMIT 2) n GROUP BY passage_id ORDER BY min(embedding <=> '[0.06,0.55,0.8,0.02]')", "SELECT passage_id AS id, string_agg(text, ' ' ORDER BY part) AS full_text FROM pieces GROUP BY passage_id ORDER BY avg(embedding <=> '[0.06,0.55,0.8,0.02]') LIMIT 2"],
    goiY: [['Group by the rule. Then `min(…)` of all distances is the distance of its best piece.', 'Gộp theo quy định. Khi đó `min(…)` của các khoảng cách là khoảng cách của mẩu tốt nhất.'], ['`string_agg(text, \' \' ORDER BY part)` joins the pieces in their order.', '`string_agg(text, \' \' ORDER BY part)` nối các mẩu theo thứ tự.']],
    loi: [['`avg` instead of `min`: a long article is punished for its many other paragraphs.', '`avg` thay vì `min`: điều luật dài bị phạt vì có nhiều khoản khác.'], ['`LIMIT` before grouping: two pieces of one rule leave no room for the second rule.', '`LIMIT` trước khi gộp: hai mẩu của một quy định chiếm hết chỗ của quy định thứ hai.']],
    gt: ['A small piece is a precise address, but the exception often stands in the paragraph beside it. In the course one question had the right article and the wrong piece; this repair gave the model the rest of it. (With an index one first takes, say, 50 pieces and groups them afterwards.)', 'Mẩu nhỏ là địa chỉ chính xác, nhưng ngoại lệ hay nằm ở khoản bên cạnh. Trong khoá có câu tìm đúng điều luật mà sai mẩu; cách này đưa cho mô hình phần còn lại. (Có index thì lấy trước chừng 50 mẩu rồi mới gộp.)'],
  }),
]);
