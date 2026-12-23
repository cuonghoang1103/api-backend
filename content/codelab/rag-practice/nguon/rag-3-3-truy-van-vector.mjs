import { v, kq, kqAn, modun } from './_rag.mjs';

export default modun('rag-3-3-truy-van-vector', '3.3 First sieve, then five', [
  v({
    ten: ['Three results were asked, one came', 'Xin ba kết quả, ra một'], kho: 'MEDIUM', phut: 12, kn: ['WHERE before LIMIT', 'JOIN'],
    mo: ['The query in the editor takes the three nearest pieces and throws out afterwards what a driver may not read. For a question about money (`[0.02,1,0.1,0]`) this leaves too little. Repair it: the **three nearest among the allowed ones**, on 2026-06-01.', 'Truy vấn trong khung soạn thảo lấy ba mẩu gần nhất rồi mới bỏ những gì tài xế không được đọc. Với câu hỏi về tiền (`[0.02,1,0.1,0]`) thì còn lại quá ít. Hãy sửa: lấy **ba mẩu gần nhất trong những mẩu được phép**, vào ngày 2026-06-01.'],
    yeu: [['Columns: `passage_id`, `part`, nearest first.', 'Cột: `passage_id`, `part`, gần nhất đứng trước.'], ['Allowed: `access = \'moi-nguoi\'`, begun, and not ended (`valid_to` is the last day).', 'Được phép: `access = \'moi-nguoi\'`, đã bắt đầu và chưa hết (`valid_to` là ngày cuối còn hiệu lực).']],
    dau: `
SELECT passage_id, part
FROM (
  SELECT * FROM pieces ORDER BY embedding <=> '[0.02,1,0.1,0]' LIMIT 3
) AS nearest
JOIN passages ON passages.id = passage_id
WHERE access = 'moi-nguoi' AND valid_from <= '2026-06-01'
  AND (valid_to IS NULL OR valid_to >= '2026-06-01');`,
    giai: `
SELECT passage_id, part
FROM pieces
JOIN passages ON passages.id = passage_id
WHERE access = 'moi-nguoi' AND valid_from <= '2026-06-01'     -- the sieve comes first
  AND (valid_to IS NULL OR valid_to >= '2026-06-01')
ORDER BY embedding <=> '[0.02,1,0.1,0]'
LIMIT 3;                                                      -- and only then three of them`,
    kiem: [
      kq(['Three allowed pieces', 'Ba mẩu được phép'], { thuTu: true }),
      kqAn(['Five new secret rules in front', 'Thêm năm quy định kín đứng trước'], "INSERT INTO passages SELECT 'S-' || n, 'Bí mật', 'Thử', '2026-01-01', NULL, 'nhan-su' FROM generate_series(1, 5) n; INSERT INTO pieces SELECT 'S-' || n, 1, 'kín', '[0.02,1,0.1,0]' FROM generate_series(1, 5) n;", { thuTu: true }),
      kqAn(['A rule about money that has ended', 'Một quy định về tiền đã hết hiệu lực'], "INSERT INTO passages VALUES ('OLD', 'Ăn ca cũ', 'Thử', '2025-01-01', '2026-05-31', 'moi-nguoi'); INSERT INTO pieces VALUES ('OLD', 1, 'Ăn ca 30.000 đồng.', '[0.02,1,0.1,0]');", { thuTu: true }),
    ],
    dung: [
      `WITH ok AS (SELECT id FROM passages WHERE access = 'moi-nguoi' AND valid_from <= '2026-06-01' AND coalesce(valid_to, 'infinity') >= '2026-06-01') SELECT passage_id, part FROM pieces WHERE passage_id IN (SELECT id FROM ok) ORDER BY embedding <=> '[0.02,1,0.1,0]' LIMIT 3`,
    ],
    sai: ["SELECT passage_id, part FROM (SELECT * FROM pieces ORDER BY embedding <=> '[0.02,1,0.1,0]' LIMIT 5) AS n JOIN passages ON passages.id = passage_id WHERE access = 'moi-nguoi' AND valid_from <= '2026-06-01' AND (valid_to IS NULL OR valid_to >= '2026-06-01') ORDER BY embedding <=> '[0.02,1,0.1,0]' LIMIT 3", "SELECT passage_id, part FROM pieces JOIN passages ON passages.id = passage_id WHERE access = 'moi-nguoi' AND valid_from <= '2026-06-01' ORDER BY embedding <=> '[0.02,1,0.1,0]' LIMIT 3"],
    goiY: [['`WHERE` works before `LIMIT`, if both stand in the same query.', '`WHERE` làm trước `LIMIT` nếu cả hai nằm trong cùng một truy vấn.'], ['You need no inner query at all.', 'Không cần truy vấn con nào cả.']],
    loi: [['Making the inner `LIMIT` larger: with 5 it works today, and with six secret rules it breaks again.', 'Tăng `LIMIT` bên trong: hôm nay 5 thì đủ, có sáu quy định kín là lại hỏng.'], ['Filtering in the program after the query: the same mistake in another place.', 'Lọc trong chương trình sau khi truy vấn: vẫn lỗi đó, chỉ đổi chỗ.']],
    gt: ['The number of results must be counted among the allowed ones. An index with a filter can lose rows as well, for the same reason; that is what the iterative scan of pgvector is for.', 'Số kết quả phải được đếm trong những gì được phép. Index kèm bộ lọc cũng có thể hụt dòng vì đúng lý do này; phép quét lặp của pgvector sinh ra để chữa chuyện đó.'],
  }),
]);
