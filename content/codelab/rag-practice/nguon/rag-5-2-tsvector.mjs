import { v, kq, kqAn, ma, modun } from './_rag.mjs';

export default modun('rag-5-2-tsvector', '5.2 Words, in Vietnamese', [
  v({
    ten: ['Typed without accents', 'Gõ không dấu'], kho: 'EASY', phut: 10, kn: ['unaccent', 'both sides'],
    mo: ['A driver types `dung xe`. Find the rules whose `title` contains both words, whether the accents were typed or not. Return `id`, `title`, ordered by `id`.', 'Tài xế gõ `dung xe`. Tìm những quy định có `title` chứa cả hai từ, bất kể gõ có dấu hay không. Trả về `id`, `title`, xếp theo `id`.'],
    yeu: [['Use `unaccent` on **both** sides and the configuration `simple`.', 'Dùng `unaccent` ở **cả hai** bên, cấu hình `simple`.'], ['The words come from the text `\'dung xe\'`; do not type them with accents.', 'Các từ lấy từ chữ `\'dung xe\'`; đừng tự gõ dấu vào.']],
    giai: `
SELECT id, title
FROM passages
WHERE to_tsvector('simple', unaccent(title))
      @@ plainto_tsquery('simple', unaccent('dung xe'))     -- plainto: both words must occur
ORDER BY id;`,
    kiem: [kq(['The accident rule', 'Quy định về đụng xe'], { thuTu: true }), kqAn(['And what else looks the same without accents', 'Và những gì bỏ dấu đi thì trông giống'], "INSERT INTO passages VALUES ('XE-1', 'Dùng xe công ty', 'Thử', '2026-01-01', NULL, 'moi-nguoi'), ('XE-2', 'Gửi xe', 'Thử', '2026-01-01', NULL, 'moi-nguoi');", { thuTu: true }), ma(['Uses unaccent', 'Có dùng unaccent'], 'unaccent')],
    dung: [
      `SELECT id, title FROM passages WHERE to_tsvector('simple', unaccent(title)) @@ to_tsquery('simple', replace(unaccent('dung xe'), ' ', ' & ')) ORDER BY id`,
    ],
    sai: ["SELECT id, title FROM passages WHERE to_tsvector('simple', title) @@ plainto_tsquery('simple', 'dung xe') ORDER BY id", "SELECT id, title FROM passages WHERE to_tsvector('simple', title) @@ plainto_tsquery('simple', unaccent('dung xe')) ORDER BY id"],
    goiY: [['`unaccent(\'Đụng\')` is `Dung`.', '`unaccent(\'Đụng\')` cho ra `Dung`.'], ['What is compared must have gone through the same treatment on both sides.', 'Hai thứ đem so phải qua cùng một cách xử lý.']],
    loi: [['Taking the accents off only the question: the stored words still have theirs.', 'Chỉ bỏ dấu ở câu hỏi: các từ trong kho vẫn còn dấu.'], ['Thinking this is free: “đụng xe” and “dùng xe” become the same.', 'Tưởng việc này không mất gì: “đụng xe” và “dùng xe” trở thành một.']],
    gt: ['The hidden check shows the price: “Dùng xe công ty” is found as well. In the course this helped people without accents (10 of 16) and harmed those who type properly (25 down to 21 of 28). That is why Lesson 5.5 puts the accents back instead.', 'Phép kiểm ẩn cho thấy cái giá: “Dùng xe công ty” cũng bị tìm ra. Trong khoá, cách này giúp người gõ không dấu (10 trên 16) và làm hại người gõ đúng (25 xuống 21 trên 28). Vì vậy Bài 5.5 chọn cách thêm dấu lại.'],
  }),
  v({
    ten: ['Any word, not every word', 'Có từ nào hay từ đó'], kho: 'MEDIUM', phut: 15, kn: ['tsvector', 'to_tsquery', 'ts_rank'],
    mo: ['Somebody asks “làm thêm ban đêm được cộng bao nhiêu”. If **all** words must occur, nothing is found. Search the column `text` of `pieces` for pieces with **at least one** of the words `đêm`, `thêm`, `cộng`, and return `passage_id`, `part`, `rank`.', 'Có người hỏi “làm thêm ban đêm được cộng bao nhiêu”. Bắt **mọi** từ phải có mặt thì không ra gì. Hãy tìm trong cột `text` của `pieces` những mẩu có **ít nhất một** trong các từ `đêm`, `thêm`, `cộng`, và trả về `passage_id`, `part`, `rank`.'],
    yeu: [['Configuration `simple` on both sides.', 'Cả hai bên dùng cấu hình `simple`.'], ['`rank` is `ts_rank` with length taken into account (last parameter `1`), rounded to 4 places.', '`rank` là `ts_rank` có tính độ dài (tham số cuối là `1`), làm tròn 4 chữ số.'], ['Best first; equal ranks by `passage_id`, `part`.', 'Tốt nhất đứng đầu; bằng nhau thì theo `passage_id`, `part`.']],
    giai: `
SELECT passage_id, part,
       round(ts_rank(to_tsvector('simple', text), q, 1)::numeric, 4) AS rank
FROM pieces, to_tsquery('simple', 'đêm | thêm | cộng') AS q       -- | means: or
WHERE to_tsvector('simple', text) @@ q
ORDER BY rank DESC, passage_id, part;`,
    kiem: [kq(['Pieces with one of the words', 'Các mẩu có một trong các từ'], { thuTu: true }), kqAn(['A new rule with only one of the words', 'Có thêm quy định chỉ chứa một từ'], "INSERT INTO pieces VALUES ('GH-1', 2, 'Giao hàng ban đêm phải bật đèn và mặc áo phản quang theo đúng hướng dẫn của kho.', '[0,0.1,0.3,0.8]');", { thuTu: true }), ma(['No LIKE', 'Không dùng LIKE'], 'like', true)],
    dung: [
      `WITH q AS (SELECT websearch_to_tsquery('simple', 'đêm or thêm or cộng') AS q), w AS (SELECT passage_id, part, to_tsvector('simple', text) AS v FROM pieces) SELECT passage_id, part, round(ts_rank(v, q, 1)::numeric, 4) AS rank FROM w CROSS JOIN q WHERE v @@ q ORDER BY 3 DESC, 1, 2`,
    ],
    sai: ["SELECT passage_id, part, round(ts_rank(to_tsvector('simple', text), q, 1)::numeric, 4) AS rank FROM pieces, plainto_tsquery('simple', 'đêm thêm cộng') AS q WHERE to_tsvector('simple', text) @@ q ORDER BY rank DESC, passage_id, part", "SELECT passage_id, part, round(ts_rank(to_tsvector('simple', text), q)::numeric, 4) AS rank FROM pieces, to_tsquery('simple', 'đêm | thêm | cộng') AS q WHERE to_tsvector('simple', text) @@ q ORDER BY rank DESC, passage_id, part"],
    goiY: [['In a `tsquery`, `&` means “and”, `|` means “or”.', 'Trong `tsquery`, `&` là “và”, `|` là “hoặc”.'], ['Put the query into `FROM … AS q`, then you can use it three times.', 'Đặt câu tìm vào `FROM … AS q` thì dùng được ba lần.']],
    loi: [['`plainto_tsquery` joins with `&`: whole questions find nothing at all.', '`plainto_tsquery` nối bằng `&`: gõ cả câu hỏi thì không ra gì.'], ['`ts_rank` without the last parameter: long pieces win because they contain more of everything.', '`ts_rank` thiếu tham số cuối: mẩu dài thắng vì cái gì cũng có nhiều.']],
    gt: ['`simple` only writes small letters; it cuts no endings, and Vietnamese has none. With “or” many pieces are found, and the rank has to do the work: who has more of the words, and is short, stands in front.', '`simple` chỉ đổi sang chữ thường; nó không cắt đuôi từ, mà tiếng Việt cũng không có đuôi. Dùng “hoặc” thì ra nhiều mẩu, và thứ hạng phải làm phần việc còn lại: mẩu nào có nhiều từ hơn mà ngắn thì đứng trước.'],
  }),
]);
