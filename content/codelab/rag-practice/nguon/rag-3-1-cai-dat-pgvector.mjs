import { v, sau, chan, duoc, modun } from './_rag.mjs';

export default modun('rag-3-1-cai-dat-pgvector', '3.1 A table that refuses rubbish', [
  v({
    ten: ['A table for chunks', 'Bảng chứa các đoạn'], kho: 'EASY', phut: 12, kn: ['vector(n)', 'NOT NULL', 'CHECK'], csdl: '', tuy: { viDuVao: { en: 'An empty database. Your CREATE TABLE runs first, then the grader inserts one row without `access` and reads it back.', vi: 'Một CSDL trống. CREATE TABLE của bạn chạy trước, rồi máy chấm chèn một dòng không ghi `access` và đọc lại.' } },
    mo: ['Create the table `chunks` with these columns **in this order**: `id` (whole number, primary key; the loader writes the id itself), `text`, `embedding` with **3** numbers, `valid_from` and `valid_to` (dates), `access` (text). The database shall refuse what could only be a mistake.', 'Tạo bảng `chunks` gồm các cột sau, **theo đúng thứ tự này**: `id` (số nguyên, khoá chính; người nạp tự ghi id), `text`, `embedding` có **3** con số, `valid_from` và `valid_to` (ngày), `access` (chữ). Cơ sở dữ liệu phải từ chối những gì chỉ có thể là nhầm lẫn.'],
    yeu: [['All columns are required, except `valid_to` (empty: open end).', 'Mọi cột đều bắt buộc, trừ `valid_to` (trống: chưa có ngày hết).'], ['A last day before the first day must be refused.', 'Ngày hết trước ngày bắt đầu thì phải bị từ chối.'], ['Without a value `access` becomes `nhan-su`: whoever forgets the label must not publish a secret.', 'Không ghi gì thì `access` là `nhan-su`: ai quên nhãn thì cũng không làm lộ bí mật.']],
    giai: `
CREATE TABLE chunks (
  id          int PRIMARY KEY,
  text        text NOT NULL,
  embedding   vector(3) NOT NULL,                 -- a vector of another length is refused
  valid_from  date NOT NULL,
  valid_to    date CHECK (valid_to >= valid_from),   -- NULL passes a CHECK
  access      text NOT NULL DEFAULT 'nhan-su'     -- closed unless somebody opens it
);`,
    kiem: [
      duoc(['A complete row', 'Một dòng đầy đủ'], "INSERT INTO chunks VALUES (1, 'Nghỉ cưới 5 ngày.', '[1,0,0]', '2026-01-01', NULL, 'moi-nguoi')"),
      sau(['Without a label the row is closed', 'Không ghi nhãn thì dòng đó đóng'], "INSERT INTO chunks (id, text, embedding, valid_from) VALUES (1, 'x', '[1,0,0]', '2026-01-01'); SELECT id, access, valid_to IS NULL AS open_end FROM chunks"),
      chan(['Four numbers are refused', 'Bốn con số thì bị từ chối'], "INSERT INTO chunks VALUES (2, 'x', '[1,0,0,0]', '2026-01-01', NULL, 'moi-nguoi')"),
      chan(['No date, no row', 'Thiếu ngày thì không vào'], "INSERT INTO chunks (id, text, embedding) VALUES (3, 'x', '[1,0,0]')", '23502'),
      chan(['Ends before it begins', 'Hết trước khi bắt đầu'], "INSERT INTO chunks VALUES (4, 'x', '[1,0,0]', '2026-02-01', '2026-01-31', 'moi-nguoi')", '23514', { an: true }),
      duoc(['Valid for one single day', 'Chỉ có hiệu lực một ngày'], "INSERT INTO chunks VALUES (5, 'x', '[1,0,0]', '2026-02-01', '2026-02-01', 'moi-nguoi')", { an: true }),
      chan(['A row without a vector', 'Dòng không có vector'], "INSERT INTO chunks VALUES (6, 'x', NULL, '2026-02-01', NULL, 'moi-nguoi')", '23502', { an: true }),
    ],
    dung: [
      `CREATE TABLE chunks (id bigint NOT NULL, text text NOT NULL, embedding vector(3) NOT NULL, valid_from date NOT NULL, valid_to date, access text DEFAULT 'nhan-su' NOT NULL, PRIMARY KEY (id), CONSTRAINT in_order CHECK (valid_to IS NULL OR valid_from <= valid_to))`,
      `CREATE TABLE chunks (id int, text text, embedding vector(3), valid_from date, valid_to date, access text); ALTER TABLE chunks ADD PRIMARY KEY (id), ALTER text SET NOT NULL, ALTER embedding SET NOT NULL, ALTER valid_from SET NOT NULL, ALTER access SET DEFAULT 'nhan-su', ALTER access SET NOT NULL, ADD CHECK (NOT valid_to < valid_from)`,
    ],
    sai: ["CREATE TABLE chunks (id int PRIMARY KEY, text text NOT NULL, embedding vector NOT NULL, valid_from date NOT NULL, valid_to date CHECK (valid_to >= valid_from), access text NOT NULL DEFAULT 'nhan-su')", "CREATE TABLE chunks (id int PRIMARY KEY, text text NOT NULL, embedding vector(3), valid_from date NOT NULL, valid_to date CHECK (valid_to >= valid_from), access text NOT NULL DEFAULT 'nhan-su')", "CREATE TABLE chunks (id int PRIMARY KEY, text text NOT NULL, embedding vector(3) NOT NULL, valid_from date NOT NULL, valid_to date CHECK (valid_to > valid_from), access text NOT NULL DEFAULT 'moi-nguoi')"],
    goiY: [['The number of coordinates stands in the type: `vector(3)`.', 'Số chiều nằm ngay trong kiểu: `vector(3)`.'], ['`CHECK (valid_to >= valid_from)` lets `NULL` through, because the comparison is then unknown and not false.', '`CHECK (valid_to >= valid_from)` cho `NULL` qua, vì khi đó phép so là “không biết” chứ không phải sai.']],
    loi: [['`vector` without a number: the table takes vectors of any length, and the first search with `<=>` ends with an error.', '`vector` không ghi số: bảng nhận vector dài ngắn bất kỳ, và lần tìm đầu tiên bằng `<=>` sẽ báo lỗi.'], ['`DEFAULT \'moi-nguoi\'`: comfortable, until somebody loads the wage list without a label.', '`DEFAULT \'moi-nguoi\'`: tiện, cho tới khi có người nạp bảng lương mà quên ghi nhãn.']],
    gt: ['A label that is a real column can be checked by the database; one that stands in the text cannot. The strictest line is the last one: a forgotten label costs an employee an answer, not the company its secret.', 'Nhãn là cột thật thì cơ sở dữ liệu kiểm được; nhãn nằm trong chữ thì không. Dòng cuối là dòng chặt nhất: quên nhãn thì một nhân viên mất một câu trả lời, chứ công ty không mất bí mật.'],
  }),
]);
