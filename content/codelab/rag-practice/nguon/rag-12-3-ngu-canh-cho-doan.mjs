import { v, sau, modun } from './_rag.mjs';

export default modun('rag-12-3-ngu-canh-cho-doan', '12.3 Everyday words', [
  v({
    ten: ['Search reads them, answers do not quote them', 'Khâu tìm có đọc, câu trả lời không trích'], kho: 'MEDIUM', phut: 18, kn: ['generated column', 'tsvector', 'setweight'],
    mo: ['The handbook says “Kết hôn”, people type “đám cưới”. Give `pieces` a column `other` (text, required, empty at first) for everyday words, and a stored generated column `words` that contains the words of `text` **and** `other`. Then give the rule `ST26-3` the words `đám cưới, lấy vợ, lấy chồng`.', 'Sổ tay viết “Kết hôn”, người ta gõ “đám cưới”. Thêm vào `pieces` cột `other` (chữ, bắt buộc, lúc đầu trống) chứa từ ngày thường, và một cột sinh có lưu `words` gồm các từ của `text` **lẫn** `other`. Rồi ghi cho quy định `ST26-3` các từ `đám cưới, lấy vợ, lấy chồng`.'],
    yeu: [['Configuration `simple`. `text` itself is not changed.', 'Cấu hình `simple`. Không sửa `text`.'], ['The official text weighs more: weight `A` for the words of `text`, `B` for those of `other` (`setweight`).', 'Chữ chính thức nặng hơn: trọng số `A` cho từ của `text`, `B` cho từ của `other` (`setweight`).'], ['A GIN index on `words`.', 'Một index GIN trên `words`.']],
    giai: `
ALTER TABLE pieces ADD COLUMN other text NOT NULL DEFAULT '';
ALTER TABLE pieces ADD COLUMN words tsvector GENERATED ALWAYS AS (
  setweight(to_tsvector('simple', text), 'A') || setweight(to_tsvector('simple', other), 'B')
) STORED;
CREATE INDEX pieces_words ON pieces USING gin (words);

UPDATE pieces SET other = 'đám cưới, lấy vợ, lấy chồng' WHERE passage_id = 'ST26-3';`,
    kiem: [
      sau(['“đám cưới” finds the rule', '“đám cưới” tìm ra quy định'], "SELECT passage_id FROM pieces WHERE words @@ to_tsquery('simple', 'đám & cưới')"),
      sau(['All the everyday words are found, and the official text is unchanged', 'Tìm được đủ các từ ngày thường, và chữ chính thức còn nguyên'], "SELECT text, words @@ to_tsquery('simple', 'đám & cưới & lấy & vợ & chồng') AS found FROM pieces WHERE passage_id = 'ST26-3'"),
      sau(['New rows need no everyday words', 'Dòng mới không bắt buộc có từ ngày thường'], "INSERT INTO pieces (passage_id, part, text, embedding) VALUES ('GH-1', 2, 'Chụp ảnh hiện trường.', '[0,0,0.1,1]'); SELECT words::text AS words, other FROM pieces WHERE passage_id = 'GH-1' AND part = 2"),
      sau(['The official word weighs more than the everyday one', 'Từ chính thức nặng hơn từ ngày thường'], "UPDATE pieces SET other = 'nghỉ' WHERE passage_id = 'COD-3'; SELECT passage_id FROM pieces WHERE words @@ to_tsquery('simple', 'nghỉ') ORDER BY ts_rank(words, to_tsquery('simple', 'nghỉ')) LIMIT 1", { an: true }),
      sau(['There is a GIN index', 'Có index GIN'], "SELECT count(*)::int AS n FROM pg_indexes WHERE tablename = 'pieces' AND indexdef ILIKE '%using gin (words)%'", { an: true }),
    ],
    dung: [
      `ALTER TABLE pieces ADD COLUMN other text NOT NULL DEFAULT ''; UPDATE pieces SET other = 'đám cưới lấy vợ lấy chồng' WHERE passage_id = 'ST26-3'; ALTER TABLE pieces ADD COLUMN words tsvector GENERATED ALWAYS AS (setweight(to_tsvector('simple', text), 'A') || setweight(to_tsvector('simple', other), 'B')) STORED; CREATE INDEX ON pieces USING gin (words)`,
    ],
    sai: ["UPDATE pieces SET text = text || ' đám cưới, lấy vợ, lấy chồng' WHERE passage_id = 'ST26-3'; ALTER TABLE pieces ADD COLUMN other text NOT NULL DEFAULT ''; ALTER TABLE pieces ADD COLUMN words tsvector GENERATED ALWAYS AS (to_tsvector('simple', text)) STORED; CREATE INDEX pieces_words ON pieces USING gin (words)", "ALTER TABLE pieces ADD COLUMN other text; ALTER TABLE pieces ADD COLUMN words tsvector GENERATED ALWAYS AS (setweight(to_tsvector('simple', text), 'A') || setweight(to_tsvector('simple', other), 'B')) STORED; CREATE INDEX pieces_words ON pieces USING gin (words); UPDATE pieces SET other = 'đám cưới, lấy vợ, lấy chồng' WHERE passage_id = 'ST26-3'", "ALTER TABLE pieces ADD COLUMN other text NOT NULL DEFAULT ''; ALTER TABLE pieces ADD COLUMN words tsvector GENERATED ALWAYS AS (to_tsvector('simple', text || ' ' || other)) STORED; CREATE INDEX pieces_words ON pieces USING gin (words); UPDATE pieces SET other = 'đám cưới, lấy vợ, lấy chồng' WHERE passage_id = 'ST26-3'"],
    goiY: [['Two `tsvector` values are joined with `||`.', 'Hai giá trị `tsvector` nối với nhau bằng `||`.'], ['Anything joined with `NULL` is `NULL`; therefore `other` needs `NOT NULL DEFAULT \'\'`.', 'Nối với `NULL` thì ra `NULL`; vì vậy `other` cần `NOT NULL DEFAULT \'\'`.']],
    loi: [['Writing the words into `text`: the assistant then quotes “lấy vợ” as if it stood in the handbook.', 'Ghi các từ vào `text`: trợ lý sẽ trích “lấy vợ” như thể sổ tay viết vậy.'], ['`other` without `NOT NULL`: the rows without everyday words get an empty `words` and are never found.', '`other` thiếu `NOT NULL`: những dòng chưa có từ ngày thường có `words` rỗng và không bao giờ được tìm thấy.']],
    gt: ['Who writes these words must not see the test questions. In the course a model wrote them for 293 rules, and the search found 5 more questions on each half and lost none. What the answers gain has not been measured.', 'Người viết các từ này không được xem câu hỏi kiểm tra. Trong khoá, một mô hình viết cho 293 quy định, và khâu tìm được thêm 5 câu ở mỗi phần, không mất câu nào. Câu trả lời khá hơn bao nhiêu thì chưa đo.'],
  }),
]);
