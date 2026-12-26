/**
 * DBI202 · phần "🐘 Cùng việc đó trên PostgreSQL" đặt trong các bài viết tay của Chương 5–8 (26/12/2026, viết tay).
 * Dùng trong ../DBI202.mjs: ${SS.<khoá>.en} / ${SS.<khoá>.vi}. Bài 5.1, 6.1, 7.1 đã có phần này ngay trong coBan.mjs.
 * Khối PostgreSQL chạy thật: xem _chay.mjs và scripts/dbi202-chay-pg.mjs.
 */
import { cap, pg, ms, mo, kq, bang, lpg, ghiChu } from './_chay.mjs';

const H = (t) => `<h3>🐘 ${t('The same job on PostgreSQL', 'Cùng việc đó trên PostgreSQL')}</h3>`;
const TU = (t) => `<h4>${t('Try it', 'Tự làm')}</h4>`;
const DAU = (t) => [t('Idea', 'Việc'), 'SQL Server', 'PostgreSQL'];

/* 5.2 */
const kieu = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('Vietnamese text', 'chữ tiếng Việt'), "<code>NVARCHAR(100)</code>, <code>N'Hà Nội'</code>", t("<code>text</code> or <code>varchar(100)</code>, <code>'Hà Nội'</code>", "<code>text</code> hoặc <code>varchar(100)</code>, <code>'Hà Nội'</code>")],
  [t('money', 'tiền'), '<code>DECIMAL(18,2)</code>', t('<code>numeric(18,2)</code> (DECIMAL is accepted too)', '<code>numeric(18,2)</code> (viết DECIMAL cũng được)')],
  [t('yes / no', 'đúng / sai'), '<code>BIT</code>', '<code>boolean</code>'],
  [t('small number', 'số nhỏ'), '<code>TINYINT</code>', t('<code>smallint</code> (there is no tinyint)', '<code>smallint</code> (không có tinyint)')],
  [t('date and time', 'ngày giờ'), '<code>DATETIME2</code>', '<code>timestamp</code>'],
  [t('a moment in the world', 'một thời điểm trên thế giới'), '<code>DATETIMEOFFSET</code>', '<code>timestamptz</code>'],
  [t('long text', 'chữ dài'), '<code>NVARCHAR(MAX)</code>', '<code>text</code>'],
  [t('file, bytes', 'tệp, dãy byte'), '<code>VARBINARY(MAX)</code>', '<code>bytea</code>'],
  [t('automatic number', 'số tự tăng'), '<code>INT IDENTITY(1,1)</code>', '<code>int GENERATED ALWAYS AS IDENTITY</code>'],
  ['GUID', '<code>UNIQUEIDENTIFIER DEFAULT NEWID()</code>', '<code>uuid DEFAULT gen_random_uuid()</code>'],
])}
${pg(en, 'c52/kieu', `
CREATE TABLE kieu (
  id     int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  name   varchar(6) NOT NULL,
  price  numeric(12,2),
  active boolean DEFAULT true,
  at     timestamptz DEFAULT '2026-12-26 08:00+07'
);
INSERT INTO kieu (name, price) VALUES ('Hà Nội', 19.999);      -- 6 characters, price is rounded ||| 6 ký tự, giá bị làm tròn
INSERT INTO kieu (name) VALUES ('Đà Nẵng');                    -- 7 characters ||| 7 ký tự
BEGIN; INSERT INTO kieu (name) VALUES ('Vinh'); ROLLBACK;       -- cancelled ||| bị huỷ
INSERT INTO kieu (name) VALUES ('Huế');
SELECT * FROM kieu ORDER BY id;
SELECT 0.1::float8 + 0.2::float8 AS as_float, 0.1::numeric + 0.2::numeric AS as_numeric;
SET TIME ZONE 'UTC';
SELECT at FROM kieu WHERE id = 1;
`)}
<ul>
<li>${t('<code>varchar(6)</code> counts <strong>characters</strong>, so six Vietnamese letters fit. In SQL Server, <code>VARCHAR(6)</code> counts bytes; that is one more reason to use NVARCHAR there.', '<code>varchar(6)</code> đếm theo <strong>ký tự</strong>, nên sáu chữ tiếng Việt vẫn vừa. Ở SQL Server, <code>VARCHAR(6)</code> đếm theo byte; thêm một lý do để dùng NVARCHAR ở đó.')}</li>
<li>${t('Id 2 is missing. The insert that was rolled back used it up, exactly like IDENTITY in SQL Server.', 'Thiếu id 2. Câu thêm đã bị huỷ vẫn dùng mất số đó, giống hệt IDENTITY ở SQL Server.')}</li>
<li>${t('<code>timestamptz</code> shows the same moment in the time zone of the reader: 08:00 in Vietnam is 01:00 UTC. It does not remember that you typed +07. DATETIMEOFFSET does remember.', '<code>timestamptz</code> hiện cùng một thời điểm theo múi giờ của người xem: 08:00 ở Việt Nam là 01:00 UTC. Nó không nhớ bạn đã gõ +07. DATETIMEOFFSET thì có nhớ.')}</li>
</ul>
${TU(t)}
<p>${t('Translate to PostgreSQL:', 'Dịch sang PostgreSQL:')} <code>CREATE TABLE Post (id INT IDENTITY(1,1) PRIMARY KEY, title NVARCHAR(200) NOT NULL, body NVARCHAR(MAX), isPublic BIT DEFAULT 0, createdAt DATETIME2 DEFAULT SYSDATETIME());</code></p>
${mo(t('Answer', 'Lời giải'), pg(en, 'c52/bt', `
CREATE TABLE post (
  id         int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
  title      varchar(200) NOT NULL,
  body       text,
  is_public  boolean     DEFAULT false,
  created_at timestamptz DEFAULT now()
);
INSERT INTO post (title) VALUES ('Xin chào');
SELECT id, title, is_public FROM post;
`))}
${ghiChu(t)}
`);

/* 5.3 */
const rangBuoc = cap((en, t) => `
${H(t)}
<p>${t('The constraints themselves (PRIMARY KEY, UNIQUE, CHECK, FOREIGN KEY … ON DELETE) are written the same way. What differs is mostly ALTER TABLE.', 'Bản thân các ràng buộc (PRIMARY KEY, UNIQUE, CHECK, FOREIGN KEY … ON DELETE) viết giống nhau. Khác nhau chủ yếu ở ALTER TABLE.')}</p>
${bang(DAU(t), [
  [t('add a column', 'thêm cột'), '<code>ALTER TABLE T ADD c INT</code>', '<code>ALTER TABLE t ADD COLUMN c int</code>'],
  [t('make it required', 'bắt buộc có giá trị'), '<code>ALTER COLUMN c INT NOT NULL</code>', '<code>ALTER COLUMN c SET NOT NULL</code>'],
  [t('change the type', 'đổi kiểu'), '<code>ALTER COLUMN c BIGINT</code>', '<code>ALTER COLUMN c TYPE bigint</code>'],
  [t('add a default', 'thêm giá trị mặc định'), '<code>ADD CONSTRAINT df DEFAULT 0 FOR c</code>', '<code>ALTER COLUMN c SET DEFAULT 0</code>'],
  [t('rename a column', 'đổi tên cột'), "<code>EXEC sp_rename 'T.c', 'd', 'COLUMN'</code>", '<code>RENAME COLUMN c TO d</code>'],
  [t('add a rule, skip old rows', 'thêm luật, bỏ qua dòng cũ'), '<code>WITH NOCHECK ADD CONSTRAINT …</code>', '<code>ADD CONSTRAINT … NOT VALID</code>'],
])}
<p>${t('The same three steps as above: add the column, fill it, then tighten it.', 'Vẫn ba bước như trên: thêm cột, lấp dữ liệu, rồi siết lại.')}</p>
${pg(en, 'c53/alter', `
CREATE TABLE student (sid int PRIMARY KEY, name text NOT NULL);
INSERT INTO student VALUES (1, 'An'), (2, 'Bình');
ALTER TABLE student ADD COLUMN email text NOT NULL;                       -- too early ||| làm quá sớm
ALTER TABLE student ADD COLUMN email text;                                -- 1
UPDATE student SET email = 'sv' || sid || '@example.com';                 -- 2
ALTER TABLE student ALTER COLUMN email SET NOT NULL,                      -- 3
                    ADD CONSTRAINT uq_student_email UNIQUE (email);       -- 4
SELECT * FROM student;
`)}
<ul>
<li>${t('No GO is needed. PostgreSQL reads one statement at a time, so the UPDATE already sees the new column.', 'Không cần GO. PostgreSQL đọc từng câu một, nên câu UPDATE đã thấy cột mới.')}</li>
<li>${t('<code>||</code> turns the number sid into text by itself. In SQL Server you needed CONCAT.', '<code>||</code> tự đổi số sid thành chữ. Ở SQL Server bạn phải dùng CONCAT.')}</li>
</ul>
<h4>${t('Adding a rule to a table with bad rows', 'Thêm luật vào bảng đang có dòng sai')}</h4>
${pg(en, 'c53/ban', `
CREATE TABLE mark (id int PRIMARY KEY, grade numeric);
INSERT INTO mark VALUES (1, 8), (2, 15);
ALTER TABLE mark ADD CONSTRAINT ck_grade CHECK (grade BETWEEN 0 AND 10);
ALTER TABLE mark ADD CONSTRAINT ck_grade CHECK (grade BETWEEN 0 AND 10) NOT VALID;  -- guards new rows only ||| chỉ canh dòng mới
INSERT INTO mark VALUES (3, 11);
SELECT * FROM mark WHERE NOT (grade BETWEEN 0 AND 10);                    -- find the old bad rows ||| tìm dòng cũ bị sai
UPDATE mark SET grade = 10 WHERE id = 2;
ALTER TABLE mark VALIDATE CONSTRAINT ck_grade;                            -- now it covers everything ||| giờ áp cho mọi dòng
`)}
<h4>${t('Dropping a parent', 'Xoá bảng cha')}</h4>
${pg(en, 'c53/drop', `
CREATE TABLE enrolment (sid int REFERENCES student(sid), cid text);
DROP TABLE student;
DROP TABLE enrolment, student;
`)}
<p>${t('The hint offers CASCADE. In PostgreSQL that removes the <strong>foreign key</strong> of the child, not the child table. Read the hint, but do not copy it without thinking.', 'Dòng HINT gợi ý CASCADE. Trong PostgreSQL, CASCADE bỏ <strong>khoá ngoại</strong> của bảng con, không xoá bảng con. Hãy đọc gợi ý, đừng chép theo mà không nghĩ.')}</p>
<p>${t('Deeper:', 'Đọc sâu hơn:')} ${lpg('postgresql-3-4-alter-chuan-hoa', t('PostgreSQL 3.4: ALTER TABLE', 'PostgreSQL 3.4: ALTER TABLE'))}.</p>
${ghiChu(t)}
`);

/* 6.2 */
const noi = cap((en, t) => `
${H(t)}
<p>${t('INNER, LEFT, RIGHT, FULL and CROSS JOIN are identical. The two "ON or WHERE" queries give the same surprise:', 'INNER, LEFT, RIGHT, FULL và CROSS JOIN giống hệt nhau. Hai câu "đặt ở ON hay WHERE" cũng gây bất ngờ y như vậy:')}</p>
${pg(en, 'c62/join', `
CREATE TABLE department (did int PRIMARY KEY, dname text);
CREATE TABLE employee (eid int PRIMARY KEY, name text, did int REFERENCES department(did), salary int);
INSERT INTO department VALUES (10, 'Sales'), (20, 'IT'), (30, 'HR');
INSERT INTO employee VALUES (1, 'An', 10, 900), (2, 'Binh', 20, 1500), (3, 'Chi', NULL, 700), (4, 'Dung', 20, 1200);
SELECT e.name, d.dname FROM employee e FULL JOIN department d ON e.did = d.did ORDER BY e.eid;
SELECT e.name, d.dname FROM employee e LEFT JOIN department d ON e.did = d.did AND d.dname = 'IT' ORDER BY e.eid;
SELECT e.name, d.dname FROM employee e LEFT JOIN department d ON e.did = d.did WHERE d.dname = 'IT' ORDER BY e.eid;
`)}
<h4>${t('What is written differently', 'Chỗ viết khác')}</h4>
${bang(DAU(t), [
  [t('join text', 'nối chuỗi'), "<code>name + ' - ' + dname</code>", "<code>name || ' - ' || dname</code>"],
  [t('for each row, run a small query', 'với mỗi dòng, chạy một truy vấn nhỏ'), '<code>CROSS APPLY (…) x</code>', '<code>CROSS JOIN LATERAL (…) x</code>'],
  [t('same, but keep rows without a result', 'như trên, giữ cả dòng không có kết quả'), '<code>OUTER APPLY (…) x</code>', '<code>LEFT JOIN LATERAL (…) x ON true</code>'],
])}
<p>${t('In both systems text joined with NULL becomes NULL, while CONCAT treats NULL as empty. The best paid person of each department:', 'Ở cả hai hệ, nối chữ với NULL ra NULL, còn CONCAT coi NULL là rỗng. Người lương cao nhất của mỗi phòng:')}</p>
${pg(en, 'c62/khac', `
SELECT e.name || ' - ' || d.dname AS with_pipes, concat(e.name, ' - ', d.dname) AS with_concat
FROM employee e LEFT JOIN department d ON e.did = d.did WHERE e.eid >= 2 ORDER BY e.eid;
SELECT d.dname, x.name, x.salary
FROM department d
LEFT JOIN LATERAL (SELECT name, salary FROM employee e WHERE e.did = d.did ORDER BY salary DESC LIMIT 1) x ON true
ORDER BY d.did;
`)}
${ghiChu(t)}
`);

/* 6.3 */
const gom = cap((en, t) => `
${H(t)}
<p>${t('GROUP BY, HAVING and subqueries are the same. The functions around them are not always.', 'GROUP BY, HAVING và truy vấn con giống nhau. Các hàm đi kèm thì không phải lúc nào cũng vậy.')}</p>
${bang(DAU(t), [
  [t('average of whole numbers', 'trung bình của số nguyên'), t('<code>AVG(age)</code> cuts the decimals: write <code>AVG(age * 1.0)</code>', '<code>AVG(age)</code> cắt phần lẻ: hãy viết <code>AVG(age * 1.0)</code>'), t('<code>avg(age)</code> keeps them', '<code>avg(age)</code> giữ phần lẻ')],
  [t('list the names of a group', 'liệt kê tên trong nhóm'), "<code>STRING_AGG(name, ', ') WITHIN GROUP (ORDER BY name)</code>", "<code>string_agg(name, ', ' ORDER BY name)</code>"],
  [t('count with a condition', 'đếm có điều kiện'), '<code>SUM(CASE WHEN age >= 20 THEN 1 ELSE 0 END)</code>'.replace('>=', '&gt;='), t('the same, or <code>count(*) FILTER (WHERE age &gt;= 20)</code>', 'y như vậy, hoặc <code>count(*) FILTER (WHERE age &gt;= 20)</code>')],
  [t('group by month', 'gom theo tháng'), "<code>FORMAT(d, 'yyyy-MM')</code>, <code>YEAR(d), MONTH(d)</code>", "<code>to_char(d, 'YYYY-MM')</code>, <code>extract(month FROM d)</code>"],
  [t('30 days ago', '30 ngày trước'), '<code>DATEADD(day, -30, GETDATE())</code>', "<code>now() - interval '30 days'</code>"],
  [t('days between two dates', 'số ngày giữa hai ngày'), '<code>DATEDIFF(day, a, b)</code>', '<code>b - a</code>'],
])}
${pg(en, 'c63/gom', `
CREATE TABLE student (id int PRIMARY KEY, name text, age int, class_id int, joined date);
INSERT INTO student VALUES (1,'An',19,1,'2026-09-05'), (2,'Binh',20,1,'2026-09-20'), (3,'Chi',22,2,'2026-10-01'),
                           (4,'Dung',18,1,'2026-10-02'), (5,'Hoa',21,2,'2026-10-15');
SELECT class_id, count(*) AS total, round(avg(age), 2) AS avg_age,
       count(*) FILTER (WHERE age >= 20) AS from_20, string_agg(name, ', ' ORDER BY name) AS names
FROM student GROUP BY class_id HAVING count(*) >= 2 ORDER BY class_id;
SELECT to_char(joined, 'YYYY-MM') AS month, count(*) FROM student GROUP BY month ORDER BY month;
SELECT name, class_id, age FROM student GROUP BY class_id;
`)}
<ul>
<li>${t('The second query groups by the alias <code>month</code>. PostgreSQL allows it. SQL Server answers "Invalid column name", so there you repeat the whole expression.', 'Câu thứ hai gom theo bí danh <code>month</code>. PostgreSQL cho phép. SQL Server báo "Invalid column name", nên ở đó phải viết lại cả biểu thức.')}</li>
<li>${t('The third query fails in both: a column that is neither grouped nor aggregated has no single value for the group.', 'Câu thứ ba lỗi ở cả hai hệ: cột không gom nhóm cũng không tổng hợp thì không có một giá trị chung cho cả nhóm.')}</li>
</ul>
${TU(t)}
<p>${t('For each class show the youngest age and how many days passed between its first and last <code>joined</code> date.', 'Với mỗi lớp, hiện tuổi nhỏ nhất và số ngày giữa <code>joined</code> đầu tiên và cuối cùng.')}</p>
${mo(t('Answer', 'Lời giải'), pg(en, 'c63/bt', `
SELECT class_id, min(age) AS youngest, max(joined) - min(joined) AS days FROM student GROUP BY class_id ORDER BY class_id;
`) + `<p>SQL Server: <code>DATEDIFF(day, MIN(joined), MAX(joined))</code></p>`)}
${ghiChu(t)}
`);

/* 6.4 */
const long = cap((en, t) => `
${H(t)}
<p>${t('IN, EXISTS, ANY, ALL and the NOT IN trap behave the same. Run the trap yourself:', 'IN, EXISTS, ANY, ALL và cái bẫy NOT IN hoạt động y hệt. Hãy tự chạy cái bẫy:')}</p>
${pg(en, 'c64/bay', `
CREATE TABLE employee (eid int PRIMARY KEY, name text, mgr_id int, salary int);
INSERT INTO employee VALUES (1, 'An', NULL, 2000), (2, 'Binh', 1, 1500), (3, 'Chi', 2, 900);
SELECT name FROM employee WHERE eid NOT IN (SELECT mgr_id FROM employee);
SELECT name FROM employee e WHERE NOT EXISTS (SELECT 1 FROM employee x WHERE x.mgr_id = e.eid);
SELECT name FROM employee WHERE salary > ALL (SELECT salary FROM employee WHERE eid = 99) ORDER BY eid;
SELECT name FROM employee WHERE salary > ANY (SELECT salary FROM employee WHERE eid = 99);
SELECT name FROM employee WHERE salary = (SELECT salary FROM employee WHERE eid > 1);
`)}
<p>${t('First query: zero rows because of one NULL. Second: Chi, the right answer. Third and fourth: an empty set makes ALL true for everybody and ANY true for nobody. Last: the same runtime error that SQL Server reports as Msg 512.', 'Câu đầu: không dòng nào, chỉ vì một NULL. Câu hai: Chi, đáp án đúng. Câu ba và bốn: tập rỗng làm ALL đúng với mọi người và ANY không đúng với ai. Câu cuối: cùng lỗi lúc chạy mà SQL Server báo là Msg 512.')}</p>
${bang(DAU(t), [
  [t('one row, with ties', 'một dòng, giữ cả đồng hạng'), '<code>SELECT TOP 1 WITH TIES … ORDER BY x</code>', '<code>… ORDER BY x FETCH FIRST 1 ROW WITH TIES</code>'],
  [t('compare two columns with a set', 'so hai cột với một tập'), t('not available: use EXISTS', 'không có: dùng EXISTS'), '<code>WHERE (a, b) IN (SELECT a, b FROM …)</code>'],
  [t('recursive CTE', 'CTE đệ quy'), '<code>WITH t AS (…)</code>', '<code>WITH RECURSIVE t AS (…)</code>'],
])}
${pg(en, 'c64/dequy', `
WITH RECURSIVE chain AS (
  SELECT eid, name, mgr_id, 0 AS level FROM employee WHERE eid = 3
  UNION ALL
  SELECT m.eid, m.name, m.mgr_id, c.level + 1 FROM employee m JOIN chain c ON m.eid = c.mgr_id
)
SELECT level, name FROM chain ORDER BY level;
`)}
<p>${t('Everybody above Chi, up to the top. In SQL Server delete the word RECURSIVE and it runs.', 'Mọi người ở trên Chi, lên tới đỉnh. Ở SQL Server, bỏ chữ RECURSIVE là chạy.')}</p>
${ghiChu(t)}
`);

/* 6.5 */
const capNhat = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('get back what you inserted', 'lấy lại dòng vừa thêm'), '<code>INSERT … OUTPUT inserted.sid VALUES …</code>', '<code>INSERT … VALUES … RETURNING sid</code>'],
  [t('update from another table', 'sửa theo bảng khác'), '<code>UPDATE e SET … FROM Employee e JOIN Department d ON …</code>', '<code>UPDATE employee e SET … FROM department d WHERE …</code>'],
  [t('delete using another table', 'xoá theo bảng khác'), '<code>DELETE e FROM Employee e JOIN …</code>', '<code>DELETE FROM employee e USING department d WHERE …</code>'],
  [t('insert or update', 'thêm hoặc sửa'), '<code>MERGE</code>', t('<code>INSERT … ON CONFLICT (key) DO UPDATE</code> (MERGE also exists since version 15)', '<code>INSERT … ON CONFLICT (key) DO UPDATE</code> (từ bản 15 cũng có MERGE)')],
  [t('safe rehearsal', 'chạy thử an toàn'), '<code>BEGIN TRAN … ROLLBACK</code>', '<code>BEGIN … ROLLBACK</code>'],
  [t('empty a table and restart numbers', 'xoá sạch và đếm lại từ đầu'), '<code>TRUNCATE TABLE T</code>', '<code>TRUNCATE t RESTART IDENTITY</code>'],
])}
${pg(en, 'c65/sua', `
CREATE TABLE department (did int PRIMARY KEY, dname text);
CREATE TABLE employee (eid int GENERATED ALWAYS AS IDENTITY PRIMARY KEY, name text UNIQUE, did int, salary numeric);
INSERT INTO department VALUES (10, 'Sales'), (20, 'IT');
INSERT INTO employee (name, did, salary) VALUES ('An', 10, 1000), ('Binh', 20, 1000), ('Chi', 20, 2000) RETURNING eid, name;
BEGIN;
UPDATE employee e SET salary = salary * 1.1 FROM department d WHERE e.did = d.did AND d.dname = 'IT' RETURNING e.name, e.salary;
ROLLBACK;
SELECT name, salary FROM employee ORDER BY eid;
INSERT INTO employee (name, did, salary) VALUES ('An', 10, 1300)
ON CONFLICT (name) DO UPDATE SET salary = EXCLUDED.salary RETURNING eid, name, salary;
`)}
<p>${t('ROLLBACK brought the old salaries back. That is the rehearsal from the four-step ritual above, with RETURNING showing the rows at once.', 'ROLLBACK đưa lương cũ trở lại. Đó chính là buổi chạy thử trong nghi thức bốn bước ở trên, và RETURNING cho xem ngay các dòng.')}</p>
<h4>${t('Two traps when you translate UPDATE', 'Hai cái bẫy khi dịch UPDATE')}</h4>
${pg(en, 'c65/bay', `
UPDATE employee e SET e.salary = 1 WHERE e.eid = 1;
BEGIN;
UPDATE employee SET salary = 0 FROM employee e JOIN department d ON e.did = d.did WHERE d.dname = 'IT';
ROLLBACK;
`)}
<ul>
<li>${t('No alias in front of the column after SET.', 'Sau SET không viết bí danh trước tên cột.')}</li>
<li>${t('The second statement looks like T-SQL and is <strong>dangerous</strong>: it changed 3 rows, An of Sales included. PostgreSQL treats "employee" after UPDATE and "employee e" after FROM as two separate tables with nothing linking them. Never repeat the updated table in FROM.', 'Câu thứ hai trông giống T-SQL và rất <strong>nguy hiểm</strong>: nó sửa cả 3 dòng, kể cả An ở phòng Sales. PostgreSQL coi "employee" sau UPDATE và "employee e" sau FROM là hai bảng riêng, không có gì nối chúng. Đừng bao giờ lặp lại bảng cần sửa ở FROM.')}</li>
</ul>
${ghiChu(t)}
`);

/* 7.2 */
const view = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('create or change', 'tạo hoặc sửa'), '<code>CREATE OR ALTER VIEW</code>', '<code>CREATE OR REPLACE VIEW</code>'],
  [t('keep writes inside the filter', 'giữ lệnh ghi trong bộ lọc'), '<code>WITH CHECK OPTION</code>', '<code>WITH CHECK OPTION</code>'],
  [t('update through a view of several tables', 'sửa qua view nối nhiều bảng'), t('allowed when only one base table is changed', 'được, nếu chỉ đụng một bảng gốc'), t('refused, needs an INSTEAD OF trigger', 'bị từ chối, cần trigger INSTEAD OF')],
  [t('stored result', 'lưu sẵn kết quả'), t('indexed view, always up to date', 'indexed view, luôn mới'), t('<code>MATERIALIZED VIEW</code>, updated only when you run REFRESH', '<code>MATERIALIZED VIEW</code>, chỉ mới lại khi bạn chạy REFRESH')],
  [t('ORDER BY inside the view', 'ORDER BY trong view'), t('refused without TOP or OFFSET', 'bị từ chối nếu không có TOP hay OFFSET'), t('accepted, but sort in the outer query anyway', 'được, nhưng vẫn nên sắp ở truy vấn ngoài')],
])}
${pg(en, 'c72/view', `
CREATE TABLE department (did int PRIMARY KEY, dname text);
CREATE TABLE employee (eid int PRIMARY KEY, name text NOT NULL, did int REFERENCES department(did), salary int);
INSERT INTO department VALUES (20, 'IT'), (30, 'HR');
INSERT INTO employee VALUES (1, 'An', 20, 1000), (2, 'Binh', 20, 1500), (3, 'Chi', 30, 900);
CREATE VIEW v_it AS SELECT eid, name, did FROM employee WHERE did = 20 WITH CHECK OPTION;
UPDATE v_it SET name = 'An N.' WHERE eid = 1;
UPDATE v_it SET did = 30 WHERE eid = 1;
CREATE VIEW v_full AS SELECT e.eid, e.name, d.dname FROM employee e JOIN department d ON d.did = e.did;
UPDATE v_full SET name = 'Chi C.' WHERE eid = 3;
`)}
<p>${t('The view v_it hides salary and protects its own border. The joined view v_full can be read but not written.', 'View v_it giấu cột salary và tự giữ ranh giới của nó. View nối v_full đọc được nhưng không ghi được.')}</p>
<h4>${t('Materialized view: fast, but it can be old', 'Materialized view: nhanh, nhưng có thể cũ')}</h4>
${pg(en, 'c72/mat', `
CREATE MATERIALIZED VIEW m_cost AS SELECT did, sum(salary) AS total FROM employee GROUP BY did;
UPDATE employee SET salary = 5000 WHERE eid = 3;
SELECT * FROM m_cost ORDER BY did;
REFRESH MATERIALIZED VIEW m_cost;
SELECT * FROM m_cost ORDER BY did;
`)}
<p>${t('Before REFRESH, department 30 still shows 900. Use it for a daily report, not for a bank balance.', 'Trước REFRESH, phòng 30 vẫn hiện 900. Hãy dùng nó cho báo cáo theo ngày, đừng dùng cho số dư ngân hàng.')} ${lpg('postgresql-12-4-materialized-view', 'PostgreSQL 12.4')}.</p>
${ghiChu(t)}
`);

/* 7.3 */
const proc = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('call a procedure', 'gọi thủ tục'), '<code>EXEC sp_X @a = 1</code>', '<code>CALL x(1)</code>'],
  [t('variable', 'biến'), '<code>DECLARE @n INT; SET @n = 5;</code>', t('<code>n int := 5;</code> in the DECLARE part', '<code>n int := 5;</code> trong phần DECLARE')],
  [t('value out', 'trả giá trị ra'), '<code>@r NVARCHAR(100) OUTPUT</code>', '<code>INOUT r text</code>'],
  ['IF', '<code>IF … BEGIN … END</code>', '<code>IF … THEN … END IF;</code>'],
  [t('catch an error', 'bắt lỗi'), '<code>BEGIN TRY … END TRY BEGIN CATCH … END CATCH</code>', '<code>BEGIN … EXCEPTION WHEN … THEN … END;</code>'],
  [t('raise an error', 'ném lỗi'), "<code>THROW 50001, N'…', 1</code>", "<code>RAISE EXCEPTION '…'</code>"],
  [t('rows touched', 'số dòng bị chạm'), '<code>@@ROWCOUNT</code>', '<code>FOUND</code>, <code>GET DIAGNOSTICS n = ROW_COUNT</code>'],
  [t('may a function change data?', 'hàm có được sửa dữ liệu?'), t('no', 'không'), t('yes, but a procedure is clearer', 'được, nhưng dùng thủ tục thì rõ hơn')],
])}
<p>${t('The enrolment procedure from above, translated:', 'Thủ tục đăng ký ở trên, bản dịch:')}</p>
${pg(en, 'c73/proc', `
CREATE TABLE student   (sid int PRIMARY KEY, name text);
CREATE TABLE course    (cid char(6) PRIMARY KEY, seats int CHECK (seats >= 0));
CREATE TABLE enrolment (sid int REFERENCES student, cid char(6) REFERENCES course, grade numeric(4,2), PRIMARY KEY (sid, cid));
INSERT INTO student VALUES (1, 'An'), (2, 'Bình');
INSERT INTO course VALUES ('DBI202', 1);

CREATE PROCEDURE enrol_student(p_sid int, p_cid text, INOUT result text DEFAULT NULL)
LANGUAGE plpgsql AS $$
BEGIN
    IF NOT EXISTS (SELECT 1 FROM student WHERE sid = p_sid) THEN
        result := 'Không tìm thấy sinh viên';
        RETURN;
    END IF;
    INSERT INTO enrolment (sid, cid) VALUES (p_sid, p_cid);
    UPDATE course SET seats = seats - 1 WHERE cid = p_cid;
    result := 'OK';
EXCEPTION WHEN check_violation THEN
    result := 'Hết chỗ';
END;
$$;

CALL enrol_student(9, 'DBI202');
CALL enrol_student(1, 'DBI202');
CALL enrol_student(2, 'DBI202');
SELECT sid, cid FROM enrolment;
`)}
<p>${t('Bình was inserted first, then the seat count failed. The EXCEPTION block undid <strong>both</strong> steps by itself, so only An is enrolled. That is why the T-SQL version needs BEGIN TRANSACTION and ROLLBACK while this one does not.', 'Bình được thêm trước, rồi phép trừ chỗ bị lỗi. Khối EXCEPTION tự huỷ <strong>cả hai</strong> bước, nên chỉ An có đăng ký. Vì vậy bản T-SQL cần BEGIN TRANSACTION và ROLLBACK, còn bản này thì không.')}</p>
<h4>${t('A function that returns a table', 'Hàm trả về một bảng')}</h4>
${pg(en, 'c73/ham', `
CREATE FUNCTION students_of(p_cid text) RETURNS TABLE (sid int, name text)
LANGUAGE sql STABLE AS $$
    SELECT s.sid, s.name FROM student s JOIN enrolment e ON e.sid = s.sid WHERE e.cid = p_cid;
$$;
SELECT * FROM students_of('DBI202');
`)}
${TU(t)}
<p>${t('Write <code>gpa(p_sid)</code> that returns the average grade, and 0 when the student has none. Write it in T-SQL first.', 'Viết <code>gpa(p_sid)</code> trả về điểm trung bình, và 0 khi sinh viên chưa có điểm. Viết bằng T-SQL trước.')}</p>
${mo(t('Answer', 'Lời giải'), ms(en, `
CREATE FUNCTION dbo.Gpa(@sid INT) RETURNS DECIMAL(4,2) AS
BEGIN
    RETURN (SELECT ISNULL(AVG(grade), 0) FROM Enrolment WHERE sid = @sid);
END;
`) + pg(en, 'c73/bt', `
CREATE FUNCTION gpa(p_sid int) RETURNS numeric LANGUAGE sql STABLE AS $$
    SELECT COALESCE(round(avg(grade), 2), 0) FROM enrolment WHERE sid = p_sid;
$$;
SELECT gpa(1) AS no_grade_yet;
UPDATE enrolment SET grade = 8.5 WHERE sid = 1;
SELECT gpa(1);
`))}
<p>${t('Deeper:', 'Đọc sâu hơn:')} ${lpg('postgresql-12-1-ham', t('PostgreSQL 12.1: functions', 'PostgreSQL 12.1: hàm'))}.</p>
${ghiChu(t)}
`);

/* 7.4 */
const trigger = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('pieces to write', 'phải viết mấy mảnh'), t('one: CREATE TRIGGER', 'một: CREATE TRIGGER'), t('two: a function, then CREATE TRIGGER', 'hai: một hàm, rồi CREATE TRIGGER')],
  [t('runs', 'chạy'), t('once per statement', 'một lần mỗi câu lệnh'), t('<code>FOR EACH ROW</code> or <code>FOR EACH STATEMENT</code>, you choose', '<code>FOR EACH ROW</code> hoặc <code>FOR EACH STATEMENT</code>, tuỳ bạn')],
  [t('old and new data', 'dữ liệu cũ và mới'), t('tables <code>deleted</code>, <code>inserted</code>', 'bảng <code>deleted</code>, <code>inserted</code>'), t('row: <code>OLD</code>, <code>NEW</code>; statement: tables you name in REFERENCING', 'theo dòng: <code>OLD</code>, <code>NEW</code>; theo câu lệnh: bảng tự đặt tên trong REFERENCING')],
  [t('change the row before it is saved', 'sửa dòng trước khi lưu'), t('no BEFORE trigger', 'không có trigger BEFORE'), '<code>BEFORE INSERT OR UPDATE</code>'],
  [t('cancel the change', 'huỷ thay đổi'), '<code>THROW</code> / <code>ROLLBACK</code>', '<code>RAISE EXCEPTION</code>'],
  [t('"different, NULL included"', '"khác nhau, tính cả NULL"'), '<code>ISNULL(a,-1) &lt;&gt; ISNULL(b,-1)</code>', '<code>a IS DISTINCT FROM b</code>'],
  [t('who is connected', 'ai đang nối vào'), '<code>SUSER_SNAME()</code>', '<code>current_user</code>'],
])}
<p>${t('The audit trigger from above, statement by statement. We even keep the names inserted and deleted:', 'Trigger kiểm toán ở trên, bản theo câu lệnh. Ta giữ luôn tên inserted và deleted:')}</p>
${pg(en, 'c74/audit', `
CREATE TABLE enrolment (sid int, cid text, grade numeric(4,2), PRIMARY KEY (sid, cid));
CREATE TABLE grade_audit (sid int, cid text, old_grade numeric, new_grade numeric, changed_by text, changed_at timestamptz DEFAULT now());
INSERT INTO enrolment VALUES (1, 'DBI202', 6), (2, 'DBI202', NULL), (3, 'DBI202', 9);

CREATE FUNCTION audit_grade() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO grade_audit (sid, cid, old_grade, new_grade, changed_by)
    SELECT i.sid, i.cid, d.grade, i.grade, current_user
    FROM inserted i JOIN deleted d ON i.sid = d.sid AND i.cid = d.cid
    WHERE i.grade IS DISTINCT FROM d.grade;
    RETURN NULL;
END;
$$;
CREATE TRIGGER trg_enrolment_audit AFTER UPDATE ON enrolment
REFERENCING OLD TABLE AS deleted NEW TABLE AS inserted
FOR EACH STATEMENT EXECUTE FUNCTION audit_grade();

UPDATE enrolment SET grade = 8.5 WHERE sid <= 2;
UPDATE enrolment SET grade = 9 WHERE sid = 3;          -- same value: no record ||| vẫn giá trị cũ: không ghi
SELECT sid, old_grade, new_grade, changed_by FROM grade_audit ORDER BY sid;
`)}
<h4>${t('BEFORE: clean the data on its way in', 'BEFORE: làm sạch dữ liệu trên đường vào')}</h4>
${pg(en, 'c74/before', `
CREATE TABLE account (id int PRIMARY KEY, email text);
CREATE FUNCTION clean_email() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    IF position('@' in NEW.email) = 0 THEN
        RAISE EXCEPTION 'Email không hợp lệ: %', NEW.email;
    END IF;
    NEW.email := lower(trim(NEW.email));
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_clean_email BEFORE INSERT OR UPDATE ON account FOR EACH ROW EXECUTE FUNCTION clean_email();
INSERT INTO account VALUES (1, '  An@Example.COM ');
INSERT INTO account VALUES (2, 'binh');
SELECT * FROM account;
`)}
<p>${t('A BEFORE trigger must end with RETURN NEW. If it returns NULL, the row is silently skipped, which is a classic bug.', 'Trigger BEFORE phải kết thúc bằng RETURN NEW. Nếu trả NULL, dòng đó bị bỏ qua mà không báo gì; đây là một lỗi kinh điển.')}</p>
<h4>${t('Cursor', 'Cursor')}</h4>
<p>${t('PL/pgSQL hides the cursor in a loop: <code>FOR r IN SELECT … LOOP … END LOOP;</code>. No OPEN, FETCH or DEALLOCATE. The advice is the same: try one UPDATE first.', 'PL/pgSQL giấu cursor trong một vòng lặp: <code>FOR r IN SELECT … LOOP … END LOOP;</code>. Không OPEN, FETCH hay DEALLOCATE. Lời khuyên vẫn vậy: thử một câu UPDATE trước đã.')}</p>
${pg(en, 'c74/cursor', `
ALTER TABLE account ADD COLUMN gpa numeric(4,2);
INSERT INTO account VALUES (2, 'binh@example.com');
DO $$
DECLARE r record;
BEGIN
    FOR r IN SELECT id FROM account LOOP
        UPDATE account SET gpa = (SELECT avg(grade) FROM enrolment WHERE sid = r.id) WHERE id = r.id;
    END LOOP;
END $$;
-- the same work, one statement ||| cùng việc đó, một câu lệnh
UPDATE account a SET gpa = x.g FROM (SELECT sid, avg(grade) AS g FROM enrolment GROUP BY sid) x WHERE x.sid = a.id;
SELECT id, gpa FROM account ORDER BY id;
`)}
${ghiChu(t)}
`);

/* 8.1 */
const chiMuc = cap((en, t) => `
${H(t)}
<p>${t('<code>CREATE INDEX</code> is the same sentence. Here are 100,000 students, the same query before and after the index. EXPLAIN ANALYZE runs the query and tells you how it was done.', '<code>CREATE INDEX</code> viết y như vậy. Dưới đây là 100.000 sinh viên, cùng một truy vấn trước và sau khi có chỉ mục. EXPLAIN ANALYZE chạy truy vấn và kể lại nó đã làm thế nào.')}</p>
${pg(en, 'c81/truoc', `
CREATE TABLE student (id int PRIMARY KEY, email text NOT NULL, note text);
INSERT INTO student SELECT n, 'sv' || n || '@example.com', repeat('x', 100) FROM generate_series(1, 100000) n;
ANALYZE student;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT * FROM student WHERE email = 'sv77777@example.com';
`)}
${pg(en, 'c81/sau', `
CREATE INDEX idx_student_email ON student(email);
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT * FROM student WHERE email = 'sv77777@example.com';
`)}
<p>${t('Read two things. <code>Seq Scan</code> means "read the whole table"; <code>Index Scan</code> means "jump". <code>Buffers</code> counts 8 KB pages: from about two thousand to a handful. Your milliseconds will differ; the page counts will be close.', 'Đọc hai chỗ. <code>Seq Scan</code> là "đọc cả bảng"; <code>Index Scan</code> là "nhảy thẳng tới". <code>Buffers</code> đếm số trang 8 KB: từ khoảng hai nghìn xuống vài trang. Số mili-giây trên máy bạn sẽ khác; số trang thì gần như vậy.')}</p>
${bang(DAU(t), [
  [t('primary key', 'khoá chính'), t('creates a clustered index: the table is stored in that order', 'tạo chỉ mục gom cụm: bảng được lưu theo thứ tự đó'), t('creates a normal unique index; the table itself has no order', 'tạo chỉ mục duy nhất bình thường; bản thân bảng không có thứ tự')],
  [t('foreign key', 'khoá ngoại'), t('no index is created', 'không tự tạo chỉ mục'), t('no index is created', 'không tự tạo chỉ mục')],
  [t('see the plan', 'xem kế hoạch'), 'Ctrl+M (SSMS)', '<code>EXPLAIN ANALYZE</code>'],
])}
<p>${t('The second line is worth remembering: in both systems you add the index on a foreign key yourself.', 'Dòng thứ hai đáng nhớ: ở cả hai hệ, chỉ mục cho khoá ngoại là do bạn tự thêm.')}</p>
${ghiChu(t)}
`);

/* 8.2 */
const keHoach = cap((en, t) => `
${H(t)}
<p>${t('PostgreSQL has no clustered index that stays in order. Every index is a separate structure, like the "non-clustered" one above. INCLUDE and the left-prefix rule are the same. Here is the example query from this lesson on 300,000 enrolments:', 'PostgreSQL không có chỉ mục gom cụm giữ thứ tự lâu dài. Mọi chỉ mục đều là cấu trúc riêng, như loại "không gom cụm" ở trên. INCLUDE và quy tắc tiền tố trái giống hệt. Đây là truy vấn ví dụ của bài, trên 300.000 lượt đăng ký:')}</p>
${pg(en, 'c82/quet', `
CREATE TABLE enrolment (sid int, cid text, grade numeric(4,2), note text, PRIMARY KEY (sid, cid));
INSERT INTO enrolment
SELECT s, 'SUB' || lpad(c::text, 3, '0'), (s * 7 + c) % 101 / 10.0, repeat('x', 60)
FROM generate_series(1, 3000) s, generate_series(1, 100) c;
VACUUM ANALYZE enrolment;
SET max_parallel_workers_per_gather = 0;      -- keep the plan simple to read ||| để kế hoạch dễ đọc
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT sid, grade FROM enrolment WHERE cid = 'SUB042' ORDER BY grade DESC;
`)}
${pg(en, 'c82/phu', `
CREATE INDEX ix_cid ON enrolment (cid) INCLUDE (sid, grade);
VACUUM ANALYZE enrolment;
EXPLAIN (ANALYZE, COSTS OFF, TIMING OFF) SELECT sid, grade FROM enrolment WHERE cid = 'SUB042' ORDER BY grade DESC;
`)}
<p>${t('<code>Index Only Scan</code> is PostgreSQL\'s name for "covering index": <code>Heap Fetches: 0</code> says it never went back to the table. Notice the first plan too: the primary key (sid, cid) contains cid, but not as its first column, so it did not help.', '<code>Index Only Scan</code> là tên PostgreSQL gọi "chỉ mục phủ": <code>Heap Fetches: 0</code> nghĩa là không lần nào phải quay về bảng. Để ý cả kế hoạch đầu: khoá chính (sid, cid) có chứa cid, nhưng không phải cột đầu, nên không giúp được.')}</p>
${bang([t('SSMS shows', 'SSMS hiện'), t('EXPLAIN shows', 'EXPLAIN hiện')], [
  ['Table / Clustered Index Scan', 'Seq Scan'],
  ['Index Seek', 'Index Scan, Bitmap Index Scan'],
  ['Index Seek (covering)', 'Index Only Scan'],
  ['Key Lookup', t('the heap part of Index Scan, or Bitmap Heap Scan', 'phần đọc bảng của Index Scan, hoặc Bitmap Heap Scan')],
  ['Hash Match / Nested Loops / Merge Join', 'Hash Join / Nested Loop / Merge Join'],
  ['SET STATISTICS IO: logical reads', 'Buffers: shared hit + read'],
])}
<h4>${t('A function on the column', 'Bọc hàm quanh cột')}</h4>
${pg(en, 'c82/ham', `
CREATE TABLE orders (id int PRIMARY KEY, order_date date, total int);
INSERT INTO orders SELECT n, date '2024-01-01' + n % 1000, n % 500 FROM generate_series(1, 100000) n;
CREATE INDEX ix_order_date ON orders (order_date);
VACUUM ANALYZE orders;
EXPLAIN (COSTS OFF) SELECT sum(total) FROM orders WHERE extract(year FROM order_date) = 2026 AND extract(month FROM order_date) = 5;
EXPLAIN (COSTS OFF) SELECT sum(total) FROM orders WHERE order_date >= '2026-05-01' AND order_date < '2026-06-01';
`)}
<p>${t('Same question, but only the second form can use the index. The rule is the same as for YEAR(order_date) in SQL Server.', 'Cùng một câu hỏi, nhưng chỉ cách viết thứ hai dùng được chỉ mục. Quy tắc y như YEAR(order_date) ở SQL Server.')}</p>
${ghiChu(t)}
`);

/* 8.3 */
const giaoDich = cap((en, t) => `
${H(t)}
${bang(DAU(t), [
  [t('start', 'bắt đầu'), '<code>BEGIN TRANSACTION</code>', '<code>BEGIN</code>'],
  [t('a point to go back to', 'điểm quay lại'), '<code>SAVE TRANSACTION s</code> / <code>ROLLBACK TRANSACTION s</code>', '<code>SAVEPOINT s</code> / <code>ROLLBACK TO s</code>'],
  [t('error in the middle', 'lỗi ở giữa'), t('some errors let the next statement run, unless XACT_ABORT is ON', 'có lỗi vẫn cho câu sau chạy tiếp, trừ khi bật XACT_ABORT'), t('everything is refused until ROLLBACK', 'từ chối mọi câu cho tới khi ROLLBACK')],
  [t('lock a row while reading', 'khoá dòng khi đọc'), '<code>SELECT … FROM T WITH (UPDLOCK)</code>', '<code>SELECT … FOR UPDATE</code>'],
  [t('do readers wait for a writer?', 'người đọc có phải đợi người ghi?'), t('yes by default (READ COMMITTED with locks)', 'có, theo mặc định (READ COMMITTED dùng khoá)'), t('no: they see the last committed version', 'không: họ thấy bản đã commit gần nhất')],
  [t('dirty read', 'đọc bẩn'), t('possible with READ UNCOMMITTED / NOLOCK', 'có thể, với READ UNCOMMITTED / NOLOCK'), t('never, at any level', 'không bao giờ, ở mọi mức')],
  [t('deadlock error', 'lỗi khoá chết'), 'Msg 1205', 'SQLSTATE 40P01'],
])}
<h4>${t('An error stops the whole transaction', 'Một lỗi chặn cả giao dịch')}</h4>
${pg(en, 'c83/abort', `
CREATE TABLE account (id int PRIMARY KEY, balance int CHECK (balance >= 0));
INSERT INTO account VALUES (1, 500), (2, 100);
BEGIN;
UPDATE account SET balance = balance + 1000 WHERE id = 2;
UPDATE account SET balance = balance - 1000 WHERE id = 1;    -- An has only 500 ||| tài khoản 1 chỉ có 500
SELECT * FROM account;
COMMIT;
SELECT * FROM account ORDER BY id;
`)}
<p>${t('Look at the answer to COMMIT: <strong>ROLLBACK</strong>. The 1000 that account 2 had received for a moment is gone again.', 'Nhìn câu trả lời cho COMMIT: <strong>ROLLBACK</strong>. Khoản 1000 mà tài khoản 2 nhận được trong chốc lát đã biến mất.')}</p>
<h4>${t('The last seat, with two real sessions', 'Chỗ cuối cùng, với hai phiên thật')}</h4>
<p>${t('Open two terminals. A and B both want the last seat of DBI202.', 'Mở hai terminal. A và B cùng muốn chỗ cuối của DBI202.')}</p>
${kq('tay/c83-cho')}
<p>${t('B waited for A, then looked at the row <strong>again</strong>, saw 0 seats, and changed nothing. In your code, "0 rows updated" means "sold out". This one statement is the cheapest correct solution in both systems.', 'B đợi A, rồi nhìn lại dòng đó <strong>một lần nữa</strong>, thấy còn 0 chỗ nên không sửa gì. Trong mã của bạn, "sửa 0 dòng" nghĩa là "hết chỗ". Một câu lệnh này là cách đúng và rẻ nhất ở cả hai hệ.')}</p>
<h4>${t('A higher level: REPEATABLE READ', 'Mức cao hơn: REPEATABLE READ')}</h4>
${kq('tay/c83-rr')}
<p>${t('At this level B works on a snapshot taken at its first query. When it tries to write over a row that changed meanwhile, PostgreSQL refuses (SQLSTATE 40001). That is not a bug: your program must run the whole transaction again. PostgreSQL also shows no phantoms at this level, although the SQL standard would allow them.', 'Ở mức này, B làm việc trên ảnh chụp lấy từ câu truy vấn đầu tiên. Khi nó định ghi đè một dòng đã đổi trong lúc đó, PostgreSQL từ chối (SQLSTATE 40001). Đó không phải lỗi của bạn: chương trình phải chạy lại cả giao dịch. PostgreSQL cũng không để lộ bóng ma ở mức này, dù chuẩn SQL cho phép.')}</p>
<h4>${t('A deadlock', 'Một khoá chết')}</h4>
${kq('tay/c83-khoa')}
<p>${t('Each one held a row the other wanted. PostgreSQL noticed after about one second (setting <code>deadlock_timeout</code>), cancelled one, and the other finished. If both always updated account 1 before account 2, it could not happen.', 'Mỗi bên giữ một dòng mà bên kia cần. PostgreSQL nhận ra sau khoảng một giây (thiết lập <code>deadlock_timeout</code>), huỷ một bên, và bên còn lại chạy xong. Nếu cả hai luôn sửa tài khoản 1 trước tài khoản 2 thì chuyện này không xảy ra.')}</p>
<p>${t('Deeper:', 'Đọc sâu hơn:')} ${lpg('postgresql-11-3-muc-co-lap', t('PostgreSQL 11.3: isolation levels', 'PostgreSQL 11.3: mức cô lập'))} · ${lpg('postgresql-11-4-khoa-deadlock', t('11.4: locks and deadlock', '11.4: khoá và deadlock'))}.</p>
${ghiChu(t)}
`);

export default { kieu, rangBuoc, noi, gom, long, capNhat, view, proc, trigger, chiMuc, keHoach, giaoDich };
