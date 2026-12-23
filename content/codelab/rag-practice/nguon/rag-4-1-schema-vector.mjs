import { v, sau, chan, duoc, modun } from './_rag.mjs';

export default modun('rag-4-1-schema-vector', '4.1 Pieces do not outlive their rule', [
  v({
    ten: ['Two tables that hang together', 'Hai bảng dính vào nhau'], kho: 'EASY', phut: 12, kn: ['foreign key', 'ON DELETE CASCADE', 'composite key'],
    csdl: `CREATE TABLE rules (id text PRIMARY KEY, title text NOT NULL, valid_to date);
INSERT INTO rules VALUES ('ST26-2', 'Nghỉ phép năm', NULL), ('LTG-2', 'Mức trả làm thêm giờ', NULL);`,
    ld: { en: '<p><b>Given:</b> table <code>rules (id text primary key, title text, valid_to date)</code> with the rules <code>ST26-2</code> and <code>LTG-2</code>.</p>', vi: '<p><b>Có sẵn:</b> bảng <code>rules (id text primary key, title text, valid_to date)</code> với hai quy định <code>ST26-2</code> và <code>LTG-2</code>.</p>' },
    mo: ['Create the table `parts` with `rule_id`, `part` (number of the piece), `text` and `embedding vector(4)`. A piece belongs to exactly one rule and disappears together with it.', 'Tạo bảng `parts` gồm `rule_id`, `part` (số thứ tự của mẩu), `text` và `embedding vector(4)`. Mỗi mẩu thuộc đúng một quy định và biến mất cùng quy định đó.'],
    yeu: [['Everything is required.', 'Cột nào cũng bắt buộc.'], ['The same rule cannot have piece 1 twice; two rules can both have a piece 1.', 'Một quy định không có hai mẩu số 1; hai quy định thì mỗi cái có một mẩu số 1 được.'], ['A piece without its rule is refused.', 'Mẩu mà không có quy định thì bị từ chối.']],
    giai: `
CREATE TABLE parts (
  rule_id    text NOT NULL REFERENCES rules(id) ON DELETE CASCADE,   -- goes when its rule goes
  part       int  NOT NULL,
  text       text NOT NULL,
  embedding  vector(4) NOT NULL,
  PRIMARY KEY (rule_id, part)                                        -- both together are unique
);`,
    kiem: [
      duoc(['Two rules, each with a piece 1', 'Hai quy định, mỗi cái có mẩu 1'], "INSERT INTO parts VALUES ('ST26-2', 1, 'a', '[1,0,0,0]'), ('LTG-2', 1, 'b', '[0,1,0,0]'), ('LTG-2', 2, 'c', '[0,0,1,0]')"),
      sau(['Deleting a rule takes its pieces along', 'Xoá quy định thì các mẩu mất theo'], "INSERT INTO parts VALUES ('ST26-2', 1, 'a', '[1,0,0,0]'), ('LTG-2', 1, 'b', '[0,1,0,0]'), ('LTG-2', 2, 'c', '[0,0,1,0]'); DELETE FROM rules WHERE id = 'LTG-2'; SELECT rule_id, part FROM parts"),
      chan(['The same piece twice', 'Hai lần cùng một mẩu'], "INSERT INTO parts VALUES ('ST26-2', 1, 'a', '[1,0,0,0]'), ('ST26-2', 1, 'b', '[1,0,0,0]')", '23505'),
      chan(['A piece of an unknown rule', 'Mẩu của quy định không tồn tại'], "INSERT INTO parts VALUES ('X-9', 1, 'a', '[1,0,0,0]')", '23503', { an: true }),
      chan(['A piece without a vector', 'Mẩu không có vector'], "INSERT INTO parts (rule_id, part, text) VALUES ('ST26-2', 1, 'a')", '23502', { an: true }),
    ],
    dung: [
      `CREATE TABLE parts (rule_id text NOT NULL, part int NOT NULL, text text NOT NULL, embedding vector(4) NOT NULL, UNIQUE (rule_id, part), CONSTRAINT of_rule FOREIGN KEY (rule_id) REFERENCES rules ON DELETE CASCADE)`,
    ],
    sai: ['CREATE TABLE parts (rule_id text NOT NULL REFERENCES rules(id), part int NOT NULL, text text NOT NULL, embedding vector(4) NOT NULL, PRIMARY KEY (rule_id, part))', 'CREATE TABLE parts (rule_id text NOT NULL REFERENCES rules(id) ON DELETE CASCADE, part int PRIMARY KEY, text text NOT NULL, embedding vector(4) NOT NULL)', 'CREATE TABLE parts (rule_id text NOT NULL, part int NOT NULL, text text NOT NULL, embedding vector(4) NOT NULL, PRIMARY KEY (rule_id, part))'],
    goiY: [['The primary key can consist of two columns: `PRIMARY KEY (rule_id, part)`.', 'Khoá chính có thể gồm hai cột: `PRIMARY KEY (rule_id, part)`.'], ['What happens to the pieces when a rule is deleted is said after `REFERENCES`.', 'Xoá quy định thì các mẩu ra sao: điều đó ghi ngay sau `REFERENCES`.']],
    loi: [['`REFERENCES` without `ON DELETE CASCADE`: deleting is refused, and somebody will write a program that forgets the vectors.', '`REFERENCES` mà thiếu `ON DELETE CASCADE`: lệnh xoá bị từ chối, và rồi sẽ có người viết chương trình xoá mà quên vector.'], ['`part` alone as primary key: there can be only one piece 1 in the whole company.', 'Chỉ lấy `part` làm khoá chính: cả công ty chỉ có được một mẩu số 1.']],
    gt: ['Labels such as `valid_to` stand once, at the rule. The pieces only carry text and vector. Whoever ends a rule changes one row, and no vector can be forgotten.', 'Nhãn như `valid_to` chỉ nằm một chỗ, ở quy định. Mẩu chỉ mang chữ và vector. Ai kết thúc một quy định thì sửa đúng một dòng, và không vector nào bị bỏ quên.'],
  }),
]);
