/**
 * DBI202 · phần đọc đầy đủ cho chín bài cốt lõi vốn ngắn (0.1, 0.2, 0.3, 1.1, 2.1, 3.1, 5.1, 6.1, 7.1) — viết tay, 26/12/2026.
 * Chèn vào giữa bài cũ trong ../DBI202.mjs (${CB.<khoá>.en} / ${CB.<khoá>.vi}); nội dung cũ giữ nguyên quanh nó.
 * Khối PostgreSQL chạy thật: xem _chay.mjs và scripts/dbi202-chay-pg.mjs.
 */
import { cap, pg, ms, ma, mo, kq, bang, bai, lpg, lsb, ghiChu } from './_chay.mjs';

/* ───────────── 0.1 Giới thiệu ───────────── */
const gioiThieu = cap((en, t) => `
<h3>${t('What you can do at the end', 'Học xong bạn làm được gì')}</h3>
<ul>
<li>${t('Read a business story and draw the tables it needs.', 'Đọc một câu chuyện nghiệp vụ rồi vẽ ra các bảng cần có.')}</li>
<li>${t('Spot a table that repeats data, and split it correctly.', 'Nhận ra bảng nào đang lặp dữ liệu và tách nó cho đúng.')}</li>
<li>${t('Write SQL that joins, groups and filters without looking up every line.', 'Viết SQL nối bảng, gom nhóm và lọc mà không phải tra từng dòng.')}</li>
<li>${t('Explain why a query is slow, and why two people cannot buy the last seat.', 'Giải thích vì sao một truy vấn chậm, và vì sao hai người không thể cùng mua chỗ cuối cùng.')}</li>
</ul>

<h3>${t('Your first query, before anything else', 'Câu truy vấn đầu tiên, làm luôn')}</h3>
<p>${t('Do not worry about the words yet. Read it from top to bottom: make a table, put three rows in it, ask a question.', 'Chưa cần hiểu hết các từ. Hãy đọc từ trên xuống: tạo một bảng, bỏ vào ba dòng, rồi hỏi một câu.')}</p>
${pg(en, 'c01/dau', `
CREATE TABLE Book (id INT PRIMARY KEY, title VARCHAR(100), price INT);
INSERT INTO Book VALUES (1, 'Clean Code', 320000), (2, 'SQL Basics', 90000), (3, 'Java 21', 250000);
SELECT title, price FROM Book WHERE price >= 200000 ORDER BY price;
`)}
<p>${t('The last line says: give me the title and price of every book that costs at least 200,000, cheapest first. You describe <strong>what</strong> you want. The database decides <strong>how</strong> to find it. This code uses only common SQL, so it also works on SQL Server.', 'Dòng cuối nghĩa là: cho tôi tên và giá của mọi cuốn sách từ 200.000 trở lên, rẻ trước. Bạn chỉ nói mình <strong>muốn gì</strong>. Cơ sở dữ liệu tự tính <strong>làm thế nào</strong> để tìm ra. Đoạn này chỉ dùng SQL phổ thông nên SQL Server cũng chạy được.')}</p>

<h3>${t('Why two databases appear in this course', 'Vì sao khoá này có hai hệ cơ sở dữ liệu')}</h3>
${bang([t('', ''), 'SQL Server', 'PostgreSQL'], [
  [t('Where you need it', 'Bạn cần nó ở đâu'), t('labs, the practical exam and the final exam of DBI202', 'bài lab, thi thực hành và thi cuối kỳ của DBI202'), t('your Spring Boot project', 'dự án Spring Boot của bạn')],
  [t('What it calls its language', 'Tên ngôn ngữ riêng'), 'T-SQL', 'PL/pgSQL'],
  [t('How much is the same', 'Giống nhau bao nhiêu'), t('tables, keys, SELECT, JOIN, GROUP BY, transactions', 'bảng, khoá, SELECT, JOIN, GROUP BY, giao dịch'), t('the same list; a few words are spelled differently', 'y như vậy; chỉ vài từ viết khác')],
])}
<p>${t('Learn SQL Server first, because that is what the exam uses. From Chapter 5 on, look for the 🐘 heading "The same job on PostgreSQL": it shows only what changes.', 'Hãy học SQL Server trước, vì thi bằng nó. Từ Chương 5, tìm mục 🐘 "Cùng việc đó trên PostgreSQL": ở đó chỉ nêu những chỗ khác.')}</p>

<h3>${t('How to study one chapter', 'Cách học một chương')}</h3>
<ol>
<li>${t('Read the core lesson first (1.1, 2.1, 3.1, …). It gives you the idea and a small example.', 'Đọc bài cốt lõi trước (1.1, 2.1, 3.1, …). Bài đó cho bạn ý chính và một ví dụ nhỏ.')}</li>
<li>${t('Go through the 📑 lessons with the slides of your class beside you.', 'Đi qua các bài 📑, mở slide trên lớp đặt bên cạnh.')}</li>
<li>${t('Type the examples yourself. Change one thing, guess the result, then run it.', 'Tự gõ lại ví dụ. Đổi một chỗ, đoán kết quả, rồi mới chạy.')}</li>
<li>${t('Do the 🧪 practice lesson with the answers closed.', 'Làm bài 🧪 thực hành, khép lời giải lại.')}</li>
<li>${t('Take the quiz. For every wrong answer, reread only that part.', 'Làm quiz. Sai câu nào thì chỉ đọc lại đúng phần đó.')}</li>
</ol>
<h3>${t('When to move on', 'Khi nào thì sang chương sau')}</h3>
${bang([t('Chapter', 'Chương'), t('Move on when you can…', 'Sang tiếp khi bạn đã có thể…')], [
  ['1', t('say in your own words three things a DBMS does that a file cannot', 'tự kể ba việc DBMS làm được mà tệp thường không làm được')],
  ['2', t('point at the primary key and foreign keys of any table', 'chỉ ra khoá chính và khoá ngoại của một bảng bất kỳ')],
  ['3', t('turn a ten-line story into a diagram with cardinalities', 'biến một câu chuyện mười dòng thành sơ đồ có bản số')],
  ['4', t('find a candidate key by closure and bring a table to 3NF', 'tìm khoá dự tuyển bằng bao đóng và đưa một bảng về 3NF')],
  ['5', t('write CREATE TABLE with all five constraints from memory', 'viết CREATE TABLE đủ năm loại ràng buộc mà không nhìn tài liệu')],
  ['6', t('answer "who has none?" and "how many per group?" on three tables', 'trả lời "ai không có cái nào?" và "mỗi nhóm có bao nhiêu?" trên ba bảng')],
  ['7', t('write a procedure with a parameter and a trigger that handles many rows', 'viết một thủ tục có tham số và một trigger xử lý được nhiều dòng')],
  ['8', t('explain a transaction with a money transfer, and pick one useful index', 'giải thích giao dịch bằng ví dụ chuyển tiền, và chọn được một chỉ mục có ích')],
])}
<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('Change the query above so that it lists books cheaper than 300,000, most expensive first.', 'Sửa câu truy vấn trên để liệt kê các sách rẻ hơn 300.000, đắt trước.')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('Two places change: the comparison, and one word after ORDER BY price.', 'Có hai chỗ phải đổi: phép so sánh, và thêm một từ sau ORDER BY price.')}</p>`)}
${mo(t('Answer', 'Lời giải'), pg(en, 'c01/bt1', `
SELECT title, price FROM Book WHERE price < 300000 ORDER BY price DESC;
`))}</li>
<li>${t('Think of an app you use every day. Name three tables it must have, and one column that links two of them.', 'Nghĩ tới một ứng dụng bạn dùng hằng ngày. Kể ba bảng nó phải có, và một cột nối hai bảng trong số đó.')}
${mo(t('Sample answer', 'Ví dụ trả lời'), `<p>${t('A food app: Customer, Restaurant, Order. The column customer_id in Order links an order to the person who placed it.', 'Ứng dụng đặt đồ ăn: Customer, Restaurant, Order. Cột customer_id trong Order nối một đơn với người đặt.')}</p>`)}</li>
</ol>
`);

/* ───────────── 0.2 Điều kiện qua môn ───────────── */
const dieuKien = cap((en, t) => `
<h3>${t('Work out your own average', 'Tự tính điểm trung bình của mình')}</h3>
<p>${t('Multiply each score by its weight, then add. Three students, three different endings:', 'Lấy từng điểm nhân với trọng số rồi cộng lại. Ba sinh viên, ba kết cục khác nhau:')}</p>
${bang([t('Student', 'Sinh viên'), 'Assignment 20%', 'Lab 10%', 'PE 30%', 'Progress 10%', 'FE 30%', t('Average', 'Trung bình'), t('Result', 'Kết quả')], [
  ['An', '7,0', '8,0', '5,0', '6,0', '4,0', '1,40 + 0,80 + 1,50 + 0,60 + 1,20 = <strong>5,50</strong>', t('pass', 'qua môn')],
  ['Bình', '9,0', '9,0', '8,0', '8,0', '3,5', '1,80 + 0,90 + 2,40 + 0,80 + 1,05 = <strong>6,95</strong>', t('fail: FE is under 4', 'trượt: FE dưới 4')],
  ['Chi', '7,0', '8,0', '0', '8,0', '8,0', '1,40 + 0,80 + 0 + 0,80 + 2,40 = <strong>5,40</strong>', t('fail: PE must be above 0', 'trượt: PE phải lớn hơn 0')],
].map((h) => h.map((x) => (en ? x.replace(/(\d),(\d)/g, '$1.$2') : x))))}
<p>${t('Bình has the best average and still fails. So check the gates first and the average second.', 'Bình có trung bình cao nhất mà vẫn trượt. Vì vậy hãy xét các cửa điều kiện trước, rồi mới xét trung bình.')}</p>

<h3>${t('The same sum in SQL', 'Vẫn phép tính đó, viết bằng SQL')}</h3>
<p>${t('You will be able to write this after Chapter 6. For now, just notice that the rules above became one CASE. The query uses only common SQL.', 'Học xong Chương 6 bạn sẽ tự viết được câu này. Giờ chỉ cần để ý: các luật ở trên đã thành một biểu thức CASE. Câu này chỉ dùng SQL phổ thông.')}</p>
${pg(en, 'c02/diem', `
CREATE TABLE Mark (name VARCHAR(20), asm DECIMAL(3,1), lab DECIMAL(3,1), pe DECIMAL(3,1), pt DECIMAL(3,1), fe DECIMAL(3,1));
INSERT INTO Mark VALUES ('An', 7, 8, 5, 6, 4), ('Binh', 9, 9, 8, 8, 3.5), ('Chi', 7, 8, 0, 8, 8);
SELECT name,
       CAST(asm*0.2 + lab*0.1 + pe*0.3 + pt*0.1 + fe*0.3 AS DECIMAL(4,2)) AS average,
       CASE WHEN asm > 0 AND lab > 0 AND pe > 0 AND pt > 0 AND fe >= 4
             AND asm*0.2 + lab*0.1 + pe*0.3 + pt*0.1 + fe*0.3 >= 5 THEN 'pass' ELSE 'fail' END AS result
FROM Mark ORDER BY name;
`)}

<h3>${t('What to prepare for each part', 'Mỗi cột điểm cần chuẩn bị gì')}</h3>
${bang([t('Part', 'Phần'), t('What it checks', 'Kiểm tra điều gì'), t('Where to train here', 'Luyện ở đâu trong khoá')], [
  ['Assignment', t('design a database from a story and build it', 'thiết kế một CSDL từ câu chuyện rồi dựng lên'), bai('dbi202-xuong-erd', t('3.4 ERD workshop', '3.4 Xưởng ERD'))],
  ['Lab', t('short SQL tasks at a computer', 'các bài SQL ngắn làm trên máy'), t('the 🧪 lesson at the end of each chapter', 'bài 🧪 ở cuối mỗi chương')],
  ['PE', t('write SQL alone, 85 minutes', 'một mình viết SQL, 85 phút'), bai('dbi202-on-pe', t('9.1 PE playbook', '9.1 Cẩm nang PE'))],
  ['Progress test', t('ideas and small calculations', 'khái niệm và phép tính nhỏ'), t('the quiz of each chapter', 'quiz của từng chương')],
  ['FE', t('the whole subject, 60 minutes', 'cả môn, 60 phút'), bai('dbi202-final-exam-fe', t('FE lesson', 'Bài FE'))],
])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
<ul>
<li>${t('Skipping one lab because "it is only 2%". A zero there fails the subject.', 'Bỏ một bài lab vì "có 2% thôi mà". Điểm 0 ở đó là trượt môn.')}</li>
<li>${t('Learning syntax by reading. The PE gives you an empty query window, so practise with an empty query window.', 'Học cú pháp bằng cách đọc. PE cho bạn một cửa sổ truy vấn trống, nên hãy luyện với cửa sổ trống.')}</li>
<li>${t('Trusting an old rule. These figures come from syllabus 12039. Check the syllabus of your own term on FLM, because the school can change it.', 'Tin vào luật cũ. Các con số này lấy từ syllabus 12039. Hãy xem lại syllabus đúng kỳ của bạn trên FLM, vì trường có thể thay đổi.')}</li>
</ul>
<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('You have Assignment 6, Lab 7, Progress 5, and you expect FE 4. What is the lowest PE that still passes?', 'Bạn có Assignment 6, Lab 7, Progress 5, và dự kiến FE 4. PE thấp nhất là bao nhiêu thì vẫn qua?')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('Add up everything except PE. How much is missing to reach 5.0? Divide that by 0.3.', 'Cộng mọi phần trừ PE. Còn thiếu bao nhiêu để đủ 5,0? Lấy số đó chia cho 0,3.')}</p>`)}
${mo(t('Answer', 'Lời giải'), `<p>${t('6×0.2 + 7×0.1 + 5×0.1 + 4×0.3 = 1.2 + 0.7 + 0.5 + 1.2 = 3.6. Missing: 1.4. 1.4 / 0.3 = 4.67, so you need about 4.7 in the PE.', '6×0,2 + 7×0,1 + 5×0,1 + 4×0,3 = 1,2 + 0,7 + 0,5 + 1,2 = 3,6. Còn thiếu 1,4. 1,4 / 0,3 = 4,67, vậy cần khoảng 4,7 điểm PE.')}</p>`)}</li>
</ol>
`);

/* ───────────── 0.3 Kiểm môi trường ───────────── */
const caiDat = cap((en, t) => `
<p>${t('The full installation steps and more than ten connection errors are in', 'Các bước cài đầy đủ và hơn mười lỗi kết nối nằm ở bài')} ${bai('dbi202-cai-dat-ket-noi', t('Start here (2/2)', 'Bắt đầu tại đây (2/2)'))}. ${t('This page is the check you do afterwards: ten minutes to prove that your machine is ready, before the first lab.', 'Trang này là phần kiểm lại sau khi cài: mười phút để chắc chắn máy đã sẵn sàng, trước buổi lab đầu tiên.')}</p>
<h3>${t('Two programs, not one', 'Hai chương trình, không phải một')}</h3>
${bang([t('Program', 'Chương trình'), t('Its job', 'Việc của nó'), t('If it is off', 'Nếu nó tắt')], [
  ['SQL Server', t('the server: keeps the data and runs your SQL', 'máy chủ: giữ dữ liệu và chạy câu SQL của bạn'), t('every client fails to connect', 'mọi công cụ đều không kết nối được')],
  ['SSMS', t('the client: a window where you type', 'máy khách: cửa sổ để bạn gõ lệnh'), t('nothing is lost, open it again', 'không mất gì, mở lại là xong')],
])}
<p>${t('Closing SSMS does not stop SQL Server. Your tables are still there tomorrow.', 'Đóng SSMS không làm SQL Server dừng. Ngày mai các bảng của bạn vẫn còn.')}</p>

<h3>${t('Check 1: SQL Server', 'Kiểm 1: SQL Server')}</h3>
<p>${t('Open a new query window, paste this, press F5.', 'Mở cửa sổ truy vấn mới, dán đoạn này, bấm F5.')}</p>
${ms(en, `
SELECT @@VERSION;               -- which server am I on? ||| tôi đang ở máy chủ nào?
CREATE DATABASE CheckDB;
GO
USE CheckDB;
GO
CREATE TABLE Test (id INT IDENTITY(1,1) PRIMARY KEY, note NVARCHAR(50));
INSERT INTO Test (note) VALUES (N'Xin chào'), (N'Hà Nội');
SELECT * FROM Test;             -- expect 2 rows with correct accents ||| phải thấy 2 dòng, đúng dấu tiếng Việt
GO
USE master;
GO
DROP DATABASE CheckDB;
`)}
<p>${t('You are ready when you see two rows numbered 1 and 2, with the Vietnamese accents intact. If you see "Xin ch?o", you forgot the N before the quote.', 'Bạn đã sẵn sàng khi thấy hai dòng số 1 và 2, còn nguyên dấu tiếng Việt. Nếu thấy dấu "?" thay cho chữ có dấu, bạn đã quên chữ N trước dấu nháy.')}</p>

<h3>${t('Check 2: PostgreSQL (for your project later)', 'Kiểm 2: PostgreSQL (cho dự án sau này)')}</h3>
<p>${t('You can wait until Chapter 5 to install it. In a terminal, type <code>psql -U postgres</code>, then:', 'Tới Chương 5 mới cần cài cũng được. Trong terminal, gõ <code>psql -U postgres</code>, rồi:')}</p>
${pg(en, 'c03/kiem', `
SHOW server_version;
CREATE TABLE test (id INT GENERATED ALWAYS AS IDENTITY PRIMARY KEY, note text);
INSERT INTO test (note) VALUES ('Xin chào'), ('Hà Nội');
SELECT * FROM test;
DROP TABLE test;
`)}

<h3>${t('Good habits from day one', 'Thói quen tốt từ ngày đầu')}</h3>
<ul>
<li>${t('Save your work as <code>.sql</code> files (Ctrl+S in SSMS). The database can be rebuilt from the file. The file cannot be rebuilt from memory.', 'Lưu bài thành tệp <code>.sql</code> (Ctrl+S trong SSMS). Từ tệp dựng lại được CSDL. Còn tệp mất thì không nhớ lại được.')}</li>
<li>${t('Write the script so that it runs twice without error: drop the old table first, then create it.', 'Viết script sao cho chạy lần hai không lỗi: xoá bảng cũ trước, rồi mới tạo.')}</li>
</ul>
${ms(en, `
DROP TABLE IF EXISTS Test;      -- works in both systems ||| dùng được ở cả hai hệ
CREATE TABLE Test (id INT PRIMARY KEY);
`)}
<ul>
<li>${t('In SSMS, select one statement and press F5 to run only that statement. Look at what is selected before you press it, above all with DELETE.', 'Trong SSMS, bôi đen một câu rồi bấm F5 thì chỉ câu đó chạy. Hãy nhìn phần đang bôi đen trước khi bấm, nhất là với DELETE.')}</li>
</ul>
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${bang([t('What you see', 'Bạn thấy'), t('Cause', 'Nguyên nhân'), t('Fix', 'Cách sửa')], [
  [t('Tables appear under <code>master</code>', 'Bảng nằm trong <code>master</code>'), t('you forgot <code>USE</code>', 'quên <code>USE</code>'), t('run <code>USE YourDB;</code> at the top of the file', 'đặt <code>USE YourDB;</code> ở đầu tệp')],
  ['Invalid object name', t('wrong database, or the table is not created yet', 'sai CSDL, hoặc chưa tạo bảng'), t('look at the database box at the top left', 'nhìn ô chọn CSDL ở góc trên bên trái')],
  ["Incorrect syntax near 'GO'", t('GO is not SQL; only SSMS and sqlcmd understand it, and it must stand alone on its line', 'GO không phải SQL; chỉ SSMS và sqlcmd hiểu nó, và nó phải đứng riêng một dòng'), t('put GO on its own line, or remove it when you send SQL from Java', 'để GO một mình một dòng, hoặc bỏ nó khi gửi SQL từ Java')],
  ['Cannot drop database … currently in use', t('a window is still connected to it', 'còn cửa sổ đang nối vào nó'), t('run <code>USE master;</code> first and close the other tabs', 'chạy <code>USE master;</code> trước và đóng các tab khác')],
])}
<h3>${t('Try it', 'Tự làm')}</h3>
<p>${t('Write a file <code>lab0.sql</code> that creates a table Subject(code, name) with three subjects of your term and prints them. Run it twice in a row. Both runs must finish without a red line.', 'Viết tệp <code>lab0.sql</code> tạo bảng Subject(code, name), thêm ba môn trong kỳ của bạn và in ra. Chạy hai lần liên tiếp. Cả hai lần đều không được có dòng đỏ.')}</p>
${mo(t('Hint', 'Gợi ý'), `<p>${t('The second run fails if the table already exists. Which line above solves that?', 'Lần hai sẽ lỗi nếu bảng đã có. Dòng nào ở trên giải quyết việc đó?')}</p>`)}
${mo(t('Answer', 'Lời giải'), ms(en, `
DROP TABLE IF EXISTS Subject;
CREATE TABLE Subject (code CHAR(6) PRIMARY KEY, name NVARCHAR(100) NOT NULL);
INSERT INTO Subject VALUES ('DBI202', N'Các hệ cơ sở dữ liệu'), ('FER202', N'Phát triển web với React'), ('SWT301', N'Kiểm thử phần mềm');
SELECT * FROM Subject ORDER BY code;
`))}
`);

/* ───────────── 1.1 CSDL & DBMS ───────────── */
const csdl = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Say what a database, a DBMS and SQL are, and not mix them up.', 'Nói được cơ sở dữ liệu, DBMS và SQL là gì, không lẫn ba thứ.')}</li>
<li>${t('Show with your own hands four things a plain file cannot do.', 'Tự tay làm thử bốn việc mà tệp thường không làm được.')}</li>
</ul>
${bang([t('Word', 'Từ'), t('Plain meaning', 'Nghĩa dễ hiểu'), t('Example', 'Ví dụ')], [
  ['Database', t('the organised data itself', 'chính khối dữ liệu có tổ chức'), t('all students, classes and marks of a school', 'mọi sinh viên, lớp và điểm của một trường')],
  ['DBMS', t('the program that keeps and serves the data', 'chương trình giữ và phục vụ dữ liệu'), 'SQL Server, PostgreSQL, MySQL'],
  ['SQL', t('the language you use to talk to that program', 'ngôn ngữ để nói chuyện với chương trình đó'), '<code>SELECT name FROM Student</code>'],
  ['Schema', t('the shape: which tables, which columns, which rules', 'hình dạng: có bảng nào, cột nào, luật nào'), t('Student has id, name, age', 'Student có id, name, age')],
])}

<h3>${t('Problem 1: two people write at the same time', 'Vấn đề 1: hai người cùng ghi một lúc')}</h3>
<p>${t('This small Python program adds 1 to a number in a file, a thousand times. Start two copies together. The right answer is 2000.', 'Chương trình Python nhỏ này cộng 1 vào một con số trong tệp, một nghìn lần. Hãy chạy hai bản cùng lúc. Đáp án đúng phải là 2000.')}</p>
${ma(en, 'python', `
# add.py
for _ in range(1000):
    with open("count.txt") as f:
        n = int(f.read() or 0)
    with open("count.txt", "w") as f:
        f.write(str(n + 1))
`)}
<p>${t('Three real attempts gave <strong>2</strong>, <strong>35</strong> and <strong>1</strong>. Both copies read the same number, both write "that number plus 1", and one of the additions is lost. Sometimes a copy even reads the file while the other one has just emptied it.', 'Ba lần chạy thật ra <strong>2</strong>, <strong>35</strong> và <strong>1</strong>. Hai bản cùng đọc một số, cùng ghi "số đó cộng 1", nên một lần cộng bị mất. Có lúc một bản còn đọc đúng khi bản kia vừa xoá trắng tệp.')}</p>
<p>${t('Now the same job in PostgreSQL: two connections, each running <code>UPDATE counter SET n = n + 1</code> a thousand times.', 'Giờ làm việc đó trong PostgreSQL: hai kết nối, mỗi bên chạy <code>UPDATE counter SET n = n + 1</code> một nghìn lần.')}</p>
${kq('tay/c11-dem')}
<p>${t('Not one addition was lost. The DBMS makes the second writer wait until the first has finished with that row. This is <strong>concurrency control</strong>.', 'Không mất lần cộng nào. DBMS bắt người ghi sau đợi người ghi trước xong với dòng đó. Đây là <strong>điều khiển đồng thời</strong> (concurrency control).')}</p>

<h3>${t('Problem 2: wrong data', 'Vấn đề 2: dữ liệu sai')}</h3>
<p>${t('A text file accepts anything. A table accepts only what its rules allow:', 'Tệp chữ nhận mọi thứ. Bảng chỉ nhận những gì luật của nó cho phép:')}</p>
${pg(en, 'c11/luat', `
CREATE TABLE Class   (id INT PRIMARY KEY, name VARCHAR(20) NOT NULL);
CREATE TABLE Student (
  id      INT PRIMARY KEY,
  name    VARCHAR(50) NOT NULL,
  age     INT CHECK (age >= 16),
  classId INT REFERENCES Class(id)
);
INSERT INTO Class   VALUES (1, 'SE1801');
INSERT INTO Student VALUES (1, 'An', 19, 1);     -- fine ||| hợp lệ
INSERT INTO Student VALUES (2, 'Binh', -5, 1);   -- impossible age ||| tuổi vô lý
INSERT INTO Student VALUES (3, 'Chi', 20, 99);   -- class 99 does not exist ||| không có lớp 99
SELECT * FROM Student;
`)}
<p>${t('Two inserts were refused and the table stayed clean. It does not matter whether the bad value came from a web form, a script or a tired teammate. These rules are called <strong>constraints</strong>. The error names the rule that was broken, so read it instead of closing it.', 'Hai câu thêm bị từ chối và bảng vẫn sạch. Giá trị sai tới từ form web, từ script hay từ một bạn cùng nhóm đang buồn ngủ đều như nhau. Các luật này gọi là <strong>ràng buộc</strong> (constraint). Thông báo lỗi ghi rõ luật nào bị phạm, nên hãy đọc nó, đừng bấm tắt.')}</p>

<h3>${t('Problem 3: the machine dies in the middle', 'Vấn đề 3: máy chết giữa chừng')}</h3>
<p>${t('Order 1 was saved. Then a second connection started a transaction, added order 2, but did not confirm it with COMMIT:', 'Đơn 1 đã lưu. Sau đó một kết nối khác mở giao dịch, thêm đơn 2, nhưng chưa xác nhận bằng COMMIT:')}</p>
${kq('tay/c11-truoc')}
<p>${t('At that moment the server was killed on purpose (<code>pg_ctl stop -m immediate</code>, like pulling the plug) and started again:', 'Đúng lúc đó máy chủ bị tắt đột ngột một cách cố ý (<code>pg_ctl stop -m immediate</code>, giống rút điện) rồi bật lại:')}</p>
${kq('tay/c11-sau')}
<p>${t('What was confirmed is still there. What was half done is gone, as if it had never started. The server writes every change to a log first, and reads that log when it wakes up. This is <strong>recovery</strong>.', 'Việc đã xác nhận thì còn. Việc làm dở thì biến mất, như chưa từng bắt đầu. Máy chủ ghi mọi thay đổi vào nhật ký trước, và đọc lại nhật ký khi khởi động. Đây là <strong>phục hồi</strong> (recovery).')}</p>

<h3>${t('Problem 4: not everybody may see everything', 'Vấn đề 4: không phải ai cũng được xem mọi thứ')}</h3>
${pg(en, 'c11/quyen', `
CREATE ROLE viewer;
GRANT SELECT ON Class TO viewer;          -- viewer may read Class, nothing else ||| viewer chỉ được đọc Class
SET ROLE viewer;                          -- act as viewer ||| đóng vai viewer
SELECT * FROM Class;
SELECT * FROM Student;
DELETE FROM Class;
RESET ROLE;
DROP OWNED BY viewer;
DROP ROLE viewer;
`)}
<p>${t('<code>GRANT</code> and <code>REVOKE</code> have the same meaning in SQL Server.', '<code>GRANT</code> và <code>REVOKE</code> có cùng ý nghĩa ở SQL Server.')}</p>

<h3>${t('Where the DBMS stands in your project', 'DBMS đứng ở đâu trong dự án của bạn')}</h3>
<div class="diagram">${t('Browser (React) → HTTP → Spring Boot → SQL → DBMS (SQL Server / PostgreSQL) → disk', 'Trình duyệt (React) → HTTP → Spring Boot → SQL → DBMS (SQL Server / PostgreSQL) → ổ đĩa')}</div>
<p>${t('The browser never talks to the database. If it did, anyone could open the developer tools and read every table.', 'Trình duyệt không bao giờ nói chuyện thẳng với CSDL. Nếu có, ai cũng mở được công cụ nhà phát triển và đọc hết các bảng.')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
<ul>
<li>${t('Saying "I installed SQL". SQL is a language. You installed a DBMS that understands it.', 'Nói "em cài SQL rồi". SQL là ngôn ngữ. Thứ bạn cài là một DBMS hiểu ngôn ngữ đó.')}</li>
<li>${t('Checking rules only in the Java code. A second program, or a hand-typed UPDATE, goes around that code. Put the rule in the table too.', 'Chỉ kiểm luật trong mã Java. Một chương trình khác, hay một câu UPDATE gõ tay, sẽ đi vòng qua đoạn mã đó. Hãy đặt luật ở cả trong bảng.')}</li>
<li>${t('Thinking Excel is a database. It has tables, but no real constraints, no transactions and no safe way for 500 people to write at once.', 'Nghĩ Excel là CSDL. Nó có bảng, nhưng không có ràng buộc thật, không có giao dịch, và không an toàn khi 500 người cùng ghi.')}</li>
</ul>

<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('For each story, name the DBMS job that is missing: (a) two staff sell the same last ticket; (b) an order points to a deleted customer; (c) an intern opens the salary list; (d) after a power cut, half of yesterday\'s confirmed orders are gone.', 'Với mỗi chuyện, gọi tên việc của DBMS đang thiếu: (a) hai nhân viên bán cùng một vé cuối; (b) một đơn hàng trỏ tới khách đã bị xoá; (c) thực tập sinh mở được bảng lương; (d) mất điện xong, một nửa số đơn đã xác nhận hôm qua biến mất.')}
${mo(t('Answer', 'Lời giải'), `<p>(a) ${t('concurrency control', 'điều khiển đồng thời')}. (b) ${t('integrity, here a foreign key', 'toàn vẹn dữ liệu, ở đây là khoá ngoại')}. (c) ${t('security', 'bảo mật')}. (d) ${t('recovery (durability)', 'phục hồi (tính bền vững)')}.</p>`)}</li>
<li>${t('In the Student table above, write one INSERT that breaks NOT NULL and one that breaks the primary key. Guess both messages before you run them.', 'Với bảng Student ở trên, viết một câu INSERT phạm NOT NULL và một câu phạm khoá chính. Đoán cả hai thông báo trước khi chạy.')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('Which column must have a value? Which id is already used?', 'Cột nào bắt buộc có giá trị? id nào đã dùng rồi?')}</p>`)}
${mo(t('Answer', 'Lời giải'), pg(en, 'c11/bt2', `
INSERT INTO Student VALUES (2, NULL, 18, 1);
INSERT INTO Student VALUES (1, 'Dung', 18, 1);
`))}</li>
</ol>
${ghiChu(t)}
`);

/* ───────────── 2.1 Mô hình quan hệ ───────────── */
const quanHe = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Use the right words: relation, tuple, attribute, domain, degree, cardinality.', 'Dùng đúng từ: quan hệ, bộ, thuộc tính, miền giá trị, bậc, lực lượng.')}</li>
<li>${t('Find every candidate key of a small table and choose the primary key.', 'Tìm mọi khoá dự tuyển của một bảng nhỏ và chọn khoá chính.')}</li>
<li>${t('Predict which INSERT, UPDATE and DELETE a foreign key will refuse.', 'Đoán trước câu INSERT, UPDATE, DELETE nào bị khoá ngoại từ chối.')}</li>
</ul>
<h3>${t('The words, on one table', 'Các từ, chỉ trên một bảng')}</h3>
${bang(['id', 'code', 'email', 'name', 'classId'], [
  ['1', 'SE180001', 'an@fpt.edu.vn', 'An', '1'],
  ['2', 'SE180002', 'binh@fpt.edu.vn', 'Bình', '1'],
  ['3', 'SE180003', 'chi@fpt.edu.vn', 'Chi', '2'],
])}
${bang([t('Theory word', 'Từ lý thuyết'), t('SQL word', 'Từ trong SQL'), t('In this table', 'Ở bảng này')], [
  [t('relation', 'quan hệ (relation)'), 'table', 'Student'],
  [t('tuple', 'bộ (tuple)'), 'row', '(1, SE180001, an@fpt.edu.vn, An, 1)'],
  [t('attribute', 'thuộc tính (attribute)'), 'column', 'email'],
  [t('domain', 'miền giá trị (domain)'), 'type + CHECK', t('id is a whole number', 'id là số nguyên')],
  [t('degree', 'bậc (degree)'), t('number of columns', 'số cột'), '5'],
  [t('cardinality', 'lực lượng (cardinality)'), t('number of rows', 'số dòng'), '3'],
  [t('schema', 'lược đồ (schema)'), t('name plus columns', 'tên bảng và các cột'), 'Student(id, code, email, name, classId)'],
])}
<p>${t('Two facts from the theory save you trouble later. First, a relation has <strong>no order</strong>: without ORDER BY, the DBMS may return rows in any order. Second, a relation has <strong>no duplicate rows</strong>, but an SQL table without a key does accept them. That is why every table should have a primary key.', 'Hai điều trong lý thuyết sẽ giúp bạn đỡ khổ về sau. Một: quan hệ <strong>không có thứ tự</strong>; không viết ORDER BY thì DBMS trả dòng theo thứ tự nào cũng được. Hai: quan hệ <strong>không có dòng trùng</strong>, nhưng bảng SQL không có khoá thì vẫn nhận dòng trùng. Vì vậy bảng nào cũng nên có khoá chính.')}</p>

<h3>${t('Finding the keys, step by step', 'Tìm khoá, từng bước')}</h3>
<ol>
<li>${t('Ask of each column alone: can two different students share this value? id: no. code: no. email: no. name: yes. classId: yes.', 'Hỏi từng cột riêng: hai sinh viên khác nhau có thể cùng giá trị này không? id: không. code: không. email: không. name: có. classId: có.')}</li>
<li>${t('So {id}, {code} and {email} each identify a row. No column can be removed from them, so they are <strong>candidate keys</strong>.', 'Vậy {id}, {code}, {email} mỗi cái đều xác định một dòng. Không bỏ bớt cột nào được nữa, nên chúng là <strong>khoá dự tuyển</strong> (candidate key).')}</li>
<li>${t('{id, name} is also unique, but name is not needed. It is a <strong>super key</strong>, not a candidate key.', '{id, name} cũng duy nhất, nhưng name là thừa. Nó là <strong>siêu khoá</strong> (super key), không phải khoá dự tuyển.')}</li>
<li>${t('Choose one candidate key that is short and never changes: id. That is the <strong>primary key</strong>. The others get UNIQUE.', 'Chọn một khoá dự tuyển ngắn và không bao giờ đổi: id. Đó là <strong>khoá chính</strong> (primary key). Các khoá còn lại đặt UNIQUE.')}</li>
</ol>
<div class="pitfall">${t('<b>Do not decide a key by looking at the rows.</b> In the three rows above, name is also different everywhere. Tomorrow a second An arrives. A key is a rule of the business, not an accident of today\'s data.', '<b>Đừng nhìn dữ liệu mà kết luận khoá.</b> Trong ba dòng trên, name cũng đều khác nhau. Ngày mai có thêm một bạn An nữa là hỏng. Khoá là luật của nghiệp vụ, không phải sự tình cờ của dữ liệu hôm nay.')}</div>

<h3>${t('A key made of two columns', 'Khoá gồm hai cột')}</h3>
<p>${t('Enrolment(studentId, courseId, grade): one student takes many courses, one course has many students. Neither column is unique alone. The pair is. That is a <strong>composite key</strong>.', 'Enrolment(studentId, courseId, grade): một sinh viên học nhiều môn, một môn có nhiều sinh viên. Từng cột đứng riêng đều không duy nhất. Cả cặp thì có. Đó là <strong>khoá ghép</strong> (composite key).')}</p>

<h3>${t('What a foreign key refuses', 'Khoá ngoại từ chối những gì')}</h3>
${pg(en, 'c21/khoa', `
CREATE TABLE Class (id INT PRIMARY KEY, name VARCHAR(20) NOT NULL UNIQUE);
CREATE TABLE Student (
  id      INT PRIMARY KEY,
  code    CHAR(8)     NOT NULL UNIQUE,
  name    VARCHAR(50) NOT NULL,
  classId INT REFERENCES Class(id)
);
CREATE TABLE Enrolment (
  studentId INT REFERENCES Student(id),
  courseId  CHAR(6),
  grade     DECIMAL(4,2),
  PRIMARY KEY (studentId, courseId)
);
INSERT INTO Class VALUES (1, 'SE1801'), (2, 'SE1802');
INSERT INTO Student VALUES (1, 'SE180001', 'An', 1), (2, 'SE180002', 'Binh', 1), (3, 'SE180003', 'Chi', NULL);
INSERT INTO Enrolment VALUES (1, 'DBI202', 8.5), (1, 'FER202', 7), (2, 'DBI202', 6);
`)}
<p>${t('Now try to break it. Guess each result before you read on.', 'Giờ thử phá nó. Hãy đoán từng kết quả trước khi đọc tiếp.')}</p>
${pg(en, 'c21/pha', `
INSERT INTO Enrolment VALUES (1, 'DBI202', 9);              -- A
INSERT INTO Student VALUES (4, 'SE180004', 'Dung', 9);      -- B
DELETE FROM Class WHERE id = 1;                             -- C
DELETE FROM Class WHERE id = 2;                             -- D
UPDATE Student SET classId = NULL WHERE id = 2;             -- E
`)}
${bang(['', t('Result', 'Kết quả'), t('Why', 'Vì sao')], [
  ['A', t('refused', 'bị từ chối'), t('the pair (1, DBI202) already exists', 'cặp (1, DBI202) đã có')],
  ['B', t('refused', 'bị từ chối'), t('there is no class 9', 'không có lớp 9')],
  ['C', t('refused', 'bị từ chối'), t('two students still point to class 1', 'còn hai sinh viên trỏ tới lớp 1')],
  ['D', t('done', 'được'), t('nobody points to class 2', 'không ai trỏ tới lớp 2')],
  ['E', t('done', 'được'), t('a foreign key may be NULL: "no class yet"', 'khoá ngoại được phép NULL: "chưa xếp lớp"')],
])}
<p>${t('So a foreign key guards both sides: the child cannot point to nothing, and the parent cannot leave while children remain. In SQL Server the same statements give the same yes or no; only the wording differs (Msg 2627 for a duplicate primary key, Msg 547 for a foreign key).', 'Vậy khoá ngoại canh cả hai phía: dòng con không được trỏ vào chỗ trống, và dòng cha không được biến mất khi còn dòng con. Ở SQL Server, các câu này cho cùng kết quả được hay không; chỉ khác lời thông báo (Msg 2627 khi trùng khoá chính, Msg 547 khi phạm khoá ngoại).')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
<ul>
<li>${t('"A table can have two primary keys." No. It has one primary key, which may contain two columns.', '"Bảng có hai khoá chính." Không. Bảng chỉ có một khoá chính, và khoá đó có thể gồm hai cột.')}</li>
<li>${t('Using a phone number as the key. People change numbers, and every table that copied it must change too.', 'Lấy số điện thoại làm khoá. Người ta đổi số, và mọi bảng đã chép số đó cũng phải đổi.')}</li>
<li>${t('Giving a foreign key a different type from the key it points to (INT and BIGINT). Keep them identical.', 'Đặt khoá ngoại khác kiểu với khoá mà nó trỏ tới (INT và BIGINT). Hãy để hai bên giống hệt nhau.')}</li>
</ul>

<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('Room(building, number, floor, seats). A room number is unique inside one building. Name one super key that is not a candidate key, the candidate key, and explain why {number} alone is not enough.', 'Room(building, number, floor, seats). Số phòng là duy nhất trong một toà. Hãy nêu một siêu khoá không phải khoá dự tuyển, nêu khoá dự tuyển, và giải thích vì sao chỉ {number} thì chưa đủ.')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('Can building Alpha and building Beta both have a room 201?', 'Toà Alpha và toà Beta có thể cùng có phòng 201 không?')}</p>`)}
${mo(t('Answer', 'Lời giải'), `<p>${t('Candidate key: {building, number}. Super key that is not minimal: {building, number, floor}. {number} fails because Alpha 201 and Beta 201 are two rooms.', 'Khoá dự tuyển: {building, number}. Siêu khoá chưa tối tiểu: {building, number, floor}. {number} không đủ vì Alpha 201 và Beta 201 là hai phòng khác nhau.')}</p>`)}</li>
<li>${t('A library lets the same reader borrow the same book again next month. Why is {readerId, bookId} wrong as the key of Loan? Fix it.', 'Thư viện cho cùng một bạn đọc mượn lại cùng cuốn sách vào tháng sau. Vì sao {readerId, bookId} không làm khoá của Loan được? Hãy sửa.')}
${mo(t('Answer', 'Lời giải'), `<p>${t('The second loan would be a duplicate. Add the date: {readerId, bookId, borrowedOn}, or use a separate loanId as the primary key and keep a UNIQUE on the three columns.', 'Lần mượn thứ hai sẽ bị coi là trùng. Thêm ngày: {readerId, bookId, borrowedOn}, hoặc dùng một cột loanId làm khoá chính và đặt UNIQUE trên ba cột đó.')}</p>`)}</li>
</ol>
${ghiChu(t)}
`);

/* ───────────── 3.1 ER ───────────── */
const er = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Pick entities, attributes and relationships out of a paragraph.', 'Nhặt được thực thể, thuộc tính và liên kết từ một đoạn văn.')}</li>
<li>${t('Decide the cardinality by asking two questions, not by guessing.', 'Quyết định bản số bằng hai câu hỏi, không đoán.')}</li>
<li>${t('Turn the diagram into tables that run.', 'Biến sơ đồ thành các bảng chạy được.')}</li>
</ul>
<h3>${t('A full example', 'Một ví dụ trọn vẹn')}</h3>
<div class="out">${t('A club manages its events. A <b>member</b> has a student code, a name and a phone number. The club has several <b>teams</b> (media, logistics, …). Every member belongs to exactly one team. The club runs <b>events</b>, each with a title and a date. A member can sign up for many events, and an event has many members. For each sign-up we keep the role (host, photographer, …).', 'Một câu lạc bộ quản lý sự kiện. <b>Thành viên</b> có mã sinh viên, tên và số điện thoại. CLB có nhiều <b>ban</b> (truyền thông, hậu cần, …). Mỗi thành viên thuộc đúng một ban. CLB tổ chức <b>sự kiện</b>, mỗi sự kiện có tên và ngày. Một thành viên đăng ký được nhiều sự kiện, và một sự kiện có nhiều thành viên. Với mỗi lượt đăng ký, ta lưu vai trò (MC, chụp ảnh, …).')}</div>
<h4>${t('Step 1. Underline the nouns', 'Bước 1. Gạch chân danh từ')}</h4>
<p>${t('A noun that has its own details is an <strong>entity</strong>: Member, Team, Event. A noun that only describes another one is an <strong>attribute</strong>: code, name, phone, title, date.', 'Danh từ có thông tin riêng của nó là <strong>thực thể</strong>: Member, Team, Event. Danh từ chỉ mô tả danh từ khác là <strong>thuộc tính</strong>: mã, tên, số điện thoại, tên sự kiện, ngày.')}</p>
<p>${t('Quick test: would you ever keep a list of it alone? You keep a list of events. You never keep a list of phone numbers without people.', 'Cách thử nhanh: có bao giờ bạn lập một danh sách chỉ riêng nó không? Có danh sách sự kiện. Không ai lập danh sách số điện thoại mà không có người.')}</p>
<h4>${t('Step 2. Find the verbs', 'Bước 2. Tìm động từ')}</h4>
<p>${t('Member <em>belongs to</em> Team. Member <em>signs up for</em> Event. Each verb between two entities is a <strong>relationship</strong>.', 'Member <em>thuộc về</em> Team. Member <em>đăng ký</em> Event. Mỗi động từ giữa hai thực thể là một <strong>liên kết</strong>.')}</p>
<h4>${t('Step 3. Ask two questions per relationship', 'Bước 3. Hỏi hai câu cho mỗi liên kết')}</h4>
${bang([t('Question', 'Câu hỏi'), t('Answer', 'Trả lời'), t('Result', 'Kết luận')], [
  [t('One member: how many teams?', 'Một thành viên: mấy ban?'), t('exactly 1', 'đúng 1'), t('Team side is 1', 'phía Team là 1')],
  [t('One team: how many members?', 'Một ban: mấy thành viên?'), t('0 or many', '0 hoặc nhiều'), t('Member side is N → Team 1 : N Member', 'phía Member là N → Team 1 : N Member')],
  [t('One member: how many events?', 'Một thành viên: mấy sự kiện?'), t('0 or many', '0 hoặc nhiều'), t('Event side is N', 'phía Event là N')],
  [t('One event: how many members?', 'Một sự kiện: mấy thành viên?'), t('0 or many', '0 hoặc nhiều'), t('Member side is M → Member M : N Event', 'phía Member là M → Member M : N Event')],
])}
<p>${t('"Exactly one" also tells you the <strong>participation</strong>: the team is required, so the foreign key will be NOT NULL.', '"Đúng một" còn cho biết <strong>mức tham gia</strong> (participation): bắt buộc phải có ban, nên khoá ngoại sẽ là NOT NULL.')}</p>
<h4>${t('Step 4. Place the leftover attribute', 'Bước 4. Đặt thuộc tính còn sót')}</h4>
<p>${t('Where does "role" go? Not in Member: An is a host at one event and a photographer at another. Not in Event: every member has a different role there. It belongs to the sign-up itself, so it sits on the relationship.', '"Vai trò" đặt ở đâu? Không ở Member: An làm MC ở sự kiện này, chụp ảnh ở sự kiện khác. Không ở Event: mỗi người một vai. Nó thuộc về chính lượt đăng ký, nên nằm trên liên kết.')}</p>
<div class="diagram">[Team] 1 ──&lt;${t('has', 'có')}&gt;── N [Member] M ──&lt;${t('signs up: role', 'đăng ký: vai trò')}&gt;── N [Event]</div>
<h4>${t('Step 5. Draw tables from the diagram', 'Bước 5. Từ sơ đồ ra bảng')}</h4>
<ul>
<li>${t('Each entity becomes a table with a primary key.', 'Mỗi thực thể thành một bảng có khoá chính.')}</li>
<li>${t('1 : N puts the foreign key on the N side: Member gets team_id.', '1 : N thì đặt khoá ngoại ở phía N: Member có thêm team_id.')}</li>
<li>${t('M : N becomes a new table with both keys, plus the attributes of the relationship: SignUp(member_id, event_id, role).', 'M : N thành một bảng mới giữ cả hai khoá, cộng thuộc tính của liên kết: SignUp(member_id, event_id, role).')}</li>
</ul>
${pg(en, 'c31/bang', `
CREATE TABLE Team   (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL UNIQUE);
CREATE TABLE Member (
  id INT PRIMARY KEY, code CHAR(8) NOT NULL UNIQUE, name VARCHAR(50) NOT NULL, phone VARCHAR(15),
  team_id INT NOT NULL REFERENCES Team(id)              -- 1 : N, required ||| 1 : N, bắt buộc
);
CREATE TABLE Event  (id INT PRIMARY KEY, title VARCHAR(100) NOT NULL, held_on DATE NOT NULL);
CREATE TABLE SignUp (                                   -- M : N
  member_id INT REFERENCES Member(id),
  event_id  INT REFERENCES Event(id),
  role      VARCHAR(30) NOT NULL,
  PRIMARY KEY (member_id, event_id)                     -- nobody signs up twice for one event ||| không ai đăng ký hai lần một sự kiện
);
`)}
<h4>${t('Step 6. Test the design with a question', 'Bước 6. Thử bản thiết kế bằng một câu hỏi')}</h4>
<p>${t('A diagram is good when the real questions can be answered. "Who hosts what, and from which team?"', 'Sơ đồ tốt là khi trả lời được câu hỏi thật. "Ai làm vai gì ở sự kiện nào, thuộc ban nào?"')}</p>
${pg(en, 'c31/hoi', `
INSERT INTO Team VALUES (1, 'Media'), (2, 'Logistics');
INSERT INTO Member VALUES (1, 'SE180001', 'An', '0901', 1), (2, 'SE180002', 'Binh', NULL, 2);
INSERT INTO Event VALUES (10, 'Welcome Day', '2026-09-10'), (11, 'Tet Market', '2027-01-20');
INSERT INTO SignUp VALUES (1, 10, 'host'), (1, 11, 'photographer'), (2, 10, 'photographer');
SELECT e.title, m.name, s.role, t.name AS team
FROM SignUp s JOIN Member m ON m.id = s.member_id JOIN Event e ON e.id = s.event_id JOIN Team t ON t.id = m.team_id
ORDER BY e.held_on, m.name;
`)}
<p>${t('An has two different roles, and nothing about An was written twice. That is what the junction table bought us.', 'An có hai vai khác nhau, và không thông tin nào của An bị ghi hai lần. Đó là cái lợi của bảng trung gian.')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${bang([t('Mistake', 'Lỗi'), t('What happens', 'Hậu quả'), t('Fix', 'Cách sửa')], [
  [t('columns event1, event2, event3 in Member', 'cột event1, event2, event3 trong Member'), t('the fourth event has no place', 'sự kiện thứ tư không có chỗ'), t('a junction table', 'bảng trung gian')],
  [t('foreign key on the 1 side of 1 : N', 'đặt khoá ngoại ở phía 1 của 1 : N'), t('a team could store only one member', 'mỗi ban chỉ lưu được một thành viên'), t('move it to the N side', 'chuyển sang phía N')],
  [t('an entity called "System" or "Admin panel"', 'thực thể tên "Hệ thống" hay "Trang quản trị"'), t('you store nothing about it', 'bạn không lưu gì về nó'), t('remove it: entities are data, not screens', 'bỏ đi: thực thể là dữ liệu, không phải màn hình')],
  [t('storing age', 'lưu tuổi'), t('wrong again next year', 'năm sau lại sai'), t('store the birth date and compute the age', 'lưu ngày sinh rồi tính tuổi')],
])}

<h3>${t('Try it', 'Tự làm')}</h3>
<p>${t('A dormitory has buildings. Each building has many rooms. A student stays in one room at a time, but over the years may stay in several, and we keep the start and end date of each stay. Draw the diagram and list the tables with their keys.', 'Ký túc xá có nhiều toà. Mỗi toà có nhiều phòng. Một sinh viên mỗi lúc ở một phòng, nhưng qua các năm có thể ở nhiều phòng, và ta lưu ngày bắt đầu, ngày kết thúc của mỗi lần ở. Hãy vẽ sơ đồ và liệt kê các bảng kèm khoá.')}</p>
${mo(t('Hint 1', 'Gợi ý 1'), `<p>${t('"One room at a time" sounds like 1 : N. But we keep history. Over time, how many rooms per student, and how many students per room?', '"Mỗi lúc một phòng" nghe như 1 : N. Nhưng ta giữ lịch sử. Tính theo thời gian thì một sinh viên có mấy phòng, một phòng có mấy sinh viên?')}</p>`)}
${mo(t('Hint 2', 'Gợi ý 2'), `<p>${t('The same student may come back to the same room. What must be added to the key?', 'Cùng một sinh viên có thể quay lại đúng phòng cũ. Khoá phải thêm gì?')}</p>`)}
${mo(t('Answer', 'Lời giải'), `<p>Building(<u>id</u>, name) · Room(<u>id</u>, building_id → Building, number, UNIQUE(building_id, number)) · Student(<u>id</u>, code, name) · Stay(<u>student_id, room_id, start_date</u>, end_date NULL).</p><p>${t('end_date is NULL while the student still lives there. The rule "one room at a time" is not visible in the keys; it needs an extra check, which you will meet in Chapter 7.', 'end_date để NULL khi sinh viên còn đang ở. Luật "mỗi lúc một phòng" không hiện ra trong khoá; nó cần thêm một phép kiểm mà bạn sẽ gặp ở Chương 7.')}</p>`)}
<p>${t('More stories to practise on:', 'Thêm đề để luyện:')} ${bai('dbi202-xuong-erd', t('ERD workshop, ten business stories', 'Xưởng ERD, mười đề nghiệp vụ'))}.</p>
${ghiChu(t)}
`);

/* ───────────── 5.1 DDL ───────────── */
const ddl = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Create two linked tables in the right order, on SQL Server and on PostgreSQL.', 'Tạo hai bảng liên kết đúng thứ tự, trên SQL Server và trên PostgreSQL.')}</li>
<li>${t('Read an error message and know which constraint spoke.', 'Đọc thông báo lỗi và biết ràng buộc nào vừa lên tiếng.')}</li>
<li>${t('Choose what happens to the children when a parent row is deleted.', 'Chọn chuyện gì xảy ra với dòng con khi dòng cha bị xoá.')}</li>
</ul>
<h3>${t('How to read one column line', 'Cách đọc một dòng khai báo cột')}</h3>
<div class="diagram">email &nbsp; VARCHAR(100) &nbsp; NOT NULL &nbsp; UNIQUE</div>
<p>${t('Name, then type, then rules. The type limits what kind of value fits. The rules limit which values are allowed.', 'Tên, rồi kiểu, rồi luật. Kiểu giới hạn loại giá trị chứa được. Luật giới hạn giá trị nào được phép.')}</p>

<h3>${t('Step 1. Parent first, child second', 'Bước 1. Bảng cha trước, bảng con sau')}</h3>
<p>${t('Student points to Class, so Class must exist first. SQL Server version:', 'Student trỏ tới Class, nên Class phải có trước. Bản SQL Server:')}</p>
${ms(en, `
CREATE TABLE Class (
    id    INT IDENTITY(1,1) PRIMARY KEY,
    name  NVARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE Student (
    id         INT IDENTITY(1,1) PRIMARY KEY,
    name       NVARCHAR(100) NOT NULL,
    email      VARCHAR(100)  UNIQUE,
    age        INT           CHECK (age >= 16),
    active     BIT           NOT NULL DEFAULT 1,
    createdAt  DATETIME2     NOT NULL DEFAULT GETDATE(),
    classId    INT           FOREIGN KEY REFERENCES Class(id)
);
`)}
<h3>🐘 ${t('The same job on PostgreSQL', 'Cùng việc đó trên PostgreSQL')}</h3>
${pg(en, 'c51/tao', `
CREATE TABLE class (
    id    int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name  text NOT NULL UNIQUE
);
CREATE TABLE student (
    id         int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name       text NOT NULL,
    email      text UNIQUE,
    age        int  CHECK (age >= 16),
    active     boolean     NOT NULL DEFAULT true,
    created_at timestamptz NOT NULL DEFAULT now(),
    class_id   int REFERENCES class(id)
);
`)}
${bang([t('Idea', 'Ý'), 'SQL Server', 'PostgreSQL'], [
  [t('automatic number', 'số tự tăng'), '<code>INT IDENTITY(1,1)</code>', '<code>int GENERATED ALWAYS AS IDENTITY</code>'],
  [t('Vietnamese text', 'chữ tiếng Việt'), "<code>NVARCHAR(n)</code>, <code>N'…'</code>", "<code>text</code>, <code>'…'</code>"],
  [t('yes / no', 'đúng / sai'), '<code>BIT</code>, 1 / 0', '<code>boolean</code>, true / false'],
  [t('now', 'bây giờ'), '<code>GETDATE()</code>, <code>SYSDATETIME()</code>', '<code>now()</code>'],
  [t('foreign key written on the column', 'khoá ngoại viết ngay ở cột'), '<code>FOREIGN KEY REFERENCES Class(id)</code>', t('<code>REFERENCES class(id)</code>, without the words FOREIGN KEY', '<code>REFERENCES class(id)</code>, không có chữ FOREIGN KEY')],
  [t('names', 'cách đặt tên'), 'createdAt', t('created_at: names without quotes become lowercase', 'created_at: tên không có ngoặc kép tự thành chữ thường')],
])}

<h3>${t('Step 2. Put rows in', 'Bước 2. Thêm dòng')}</h3>
${pg(en, 'c51/them', `
INSERT INTO class (name) VALUES ('SE1801'), ('SE1802');
INSERT INTO student (name, email, age, class_id) VALUES
  ('Nguyễn Văn An', 'an@example.com',   19, 1),
  ('Trần Thị Bình', 'binh@example.com', 20, 1),
  ('Lê Chi',        NULL,               18, 2);
SELECT id, name, email, age, active, class_id FROM student;
`)}
<p>${t('Nobody typed id or active: the database filled them. On SQL Server, write <code>N</code> before each Vietnamese string.', 'Không ai gõ id hay active: CSDL tự điền. Trên SQL Server, nhớ viết <code>N</code> trước mỗi chuỗi tiếng Việt.')}</p>

<h3>${t('Step 3. Break every rule once', 'Bước 3. Phạm mỗi luật một lần')}</h3>
${pg(en, 'c51/loi', `
INSERT INTO student (email) VALUES ('no-name@example.com');
INSERT INTO student (name, email) VALUES ('Dũng', 'an@example.com');
INSERT INTO student (name, age) VALUES ('Em', 12);
INSERT INTO student (name, class_id) VALUES ('Giang', 77);
INSERT INTO student (id, name) VALUES (1, 'Hoa');
`)}
<p>${t('Read the quoted name in each message: <code>student_email_key</code> is the UNIQUE on email, <code>student_age_check</code> is the CHECK on age, <code>student_class_id_fkey</code> is the foreign key. PostgreSQL builds these names from table and column. SQL Server adds random letters unless you name the constraint yourself, which is why', 'Hãy nhìn tên trong ngoặc kép của mỗi thông báo: <code>student_email_key</code> là UNIQUE của email, <code>student_age_check</code> là CHECK của age, <code>student_class_id_fkey</code> là khoá ngoại. PostgreSQL ghép tên từ bảng và cột. SQL Server thêm chữ ngẫu nhiên nếu bạn không tự đặt tên, vì vậy')} ${bai('dbi202-rang-buoc-sql', t('lesson 5.3', 'bài 5.3'))} ${t('teaches you to name them.', 'dạy bạn tự đặt tên.')}</p>
${bang([t('Broken rule', 'Luật bị phạm'), t('SQL Server message number', 'Số thông báo của SQL Server')], [
  ['NOT NULL', 'Msg 515'], ['UNIQUE', 'Msg 2627'], ['CHECK, FOREIGN KEY', 'Msg 547'],
  [t('writing into an IDENTITY column', 'tự ghi vào cột IDENTITY'), 'Msg 544'],
])}

<h3>${t('Step 4. Decide what happens on delete', 'Bước 4. Quyết định khi xoá thì sao')}</h3>
<p>${t('Three children of the same parent, three different choices:', 'Ba bảng con của cùng một bảng cha, ba lựa chọn khác nhau:')}</p>
${pg(en, 'c51/xoa', `
CREATE TABLE customer (id int PRIMARY KEY);
CREATE TABLE cart    (id int PRIMARY KEY, customer_id int REFERENCES customer(id) ON DELETE CASCADE);
CREATE TABLE review  (id int PRIMARY KEY, customer_id int REFERENCES customer(id) ON DELETE SET NULL);
CREATE TABLE invoice (id int PRIMARY KEY, customer_id int REFERENCES customer(id));
INSERT INTO customer VALUES (1), (2);
INSERT INTO cart VALUES (10, 1);  INSERT INTO review VALUES (20, 1);  INSERT INTO invoice VALUES (30, 2);
DELETE FROM customer WHERE id = 1;
SELECT (SELECT count(*) FROM cart) AS carts, (SELECT count(*) FROM review) AS reviews,
       (SELECT count(*) FROM review WHERE customer_id IS NULL) AS reviews_without_owner;
DELETE FROM customer WHERE id = 2;
`)}
<p>${t('The cart left with its owner. The review stayed but lost its owner. The customer who has an invoice cannot be deleted at all, and that is right: you must never lose accounting data by accident.', 'Giỏ hàng đi theo chủ. Bài đánh giá ở lại nhưng mất chủ. Khách đã có hoá đơn thì không xoá được, và thế là đúng: không bao giờ được mất dữ liệu kế toán vì một cú xoá nhầm.')}</p>

<h3>${t('One real difference: UNIQUE and NULL', 'Một khác biệt thật: UNIQUE và NULL')}</h3>
<p>${t('Email is optional and UNIQUE. How many students may have no email?', 'Email không bắt buộc và có UNIQUE. Bao nhiêu sinh viên được phép không có email?')}</p>
${pg(en, 'c51/unique', `
INSERT INTO student (name, email) VALUES ('Khoa', NULL), ('Linh', NULL);
SELECT count(*) AS no_email FROM student WHERE email IS NULL;
`)}
<p>${t('PostgreSQL: as many as you like. SQL Server: only <strong>one</strong>, because its UNIQUE constraint treats two NULLs as equal. There, use a filtered index instead:', 'PostgreSQL: bao nhiêu cũng được. SQL Server: chỉ <strong>một</strong>, vì UNIQUE của nó coi hai NULL là bằng nhau. Ở đó, hãy thay bằng chỉ mục có điều kiện:')}</p>
${ms(en, `
CREATE UNIQUE INDEX ux_student_email ON Student(email) WHERE email IS NOT NULL;
`)}

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
<ul>
<li>${t('Creating the child first: "relation class does not exist" (SQL Server: "references invalid table"). Create parents first, drop children first.', 'Tạo bảng con trước: "relation class does not exist" (SQL Server: "references invalid table"). Tạo thì cha trước, xoá thì con trước.')}</li>
<li>${t('A comma after the last column. Both systems answer with a syntax error near the closing bracket.', 'Dấu phẩy sau cột cuối cùng. Cả hai hệ đều báo lỗi cú pháp ở gần dấu đóng ngoặc.')}</li>
<li>${t('Copying <code>INT FOREIGN KEY REFERENCES …</code> into PostgreSQL. Delete the two words FOREIGN KEY.', 'Chép <code>INT FOREIGN KEY REFERENCES …</code> sang PostgreSQL. Hãy bỏ hai chữ FOREIGN KEY.')}</li>
<li>${t('Naming a table <code>Order</code> or <code>User</code>. They are reserved words. Use orders and app_user.', 'Đặt tên bảng là <code>Order</code> hay <code>User</code>. Đó là từ dành riêng. Hãy dùng orders và app_user.')}</li>
</ul>

<h3>${t('Try it', 'Tự làm')}</h3>
<p>${t('Write the tables for a shop: Category(name) and Product(name, price, stock, category). Rules: a name is required; two categories never share a name; price is above 0; stock starts at 0 and is never negative; a category that still has products cannot be deleted. Write the SQL Server version, then the PostgreSQL version.', 'Viết các bảng cho một cửa hàng: Category(name) và Product(name, price, stock, category). Luật: tên là bắt buộc; hai loại hàng không trùng tên; giá lớn hơn 0; tồn kho bắt đầu bằng 0 và không bao giờ âm; loại còn sản phẩm thì không xoá được. Viết bản SQL Server trước, rồi bản PostgreSQL.')}</p>
${mo(t('Hint', 'Gợi ý'), `<p>${t('Six rules, six pieces of syntax: NOT NULL, UNIQUE, CHECK, DEFAULT, CHECK again, and a foreign key with its default behaviour. Use DECIMAL for money, not FLOAT.', 'Sáu luật ứng với sáu mẩu cú pháp: NOT NULL, UNIQUE, CHECK, DEFAULT, CHECK lần nữa, và khoá ngoại với hành vi mặc định. Tiền thì dùng DECIMAL, không dùng FLOAT.')}</p>`)}
${mo(t('Answer, SQL Server', 'Lời giải, SQL Server'), ms(en, `
CREATE TABLE Category (
    id   INT IDENTITY(1,1) PRIMARY KEY,
    name NVARCHAR(50) NOT NULL UNIQUE
);
CREATE TABLE Product (
    id         INT IDENTITY(1,1) PRIMARY KEY,
    name       NVARCHAR(100) NOT NULL,
    price      DECIMAL(12,2) NOT NULL CHECK (price > 0),
    stock      INT NOT NULL DEFAULT 0 CHECK (stock >= 0),
    categoryId INT NOT NULL REFERENCES Category(id)
);
`))}
${mo(t('Answer, PostgreSQL, with a test', 'Lời giải, PostgreSQL, kèm phép thử'), pg(en, 'c51/bt', `
CREATE TABLE category (
    id   int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name text NOT NULL UNIQUE
);
CREATE TABLE product (
    id          int GENERATED ALWAYS AS IDENTITY PRIMARY KEY,
    name        text NOT NULL,
    price       numeric(12,2) NOT NULL CHECK (price > 0),
    stock       int NOT NULL DEFAULT 0 CHECK (stock >= 0),
    category_id int NOT NULL REFERENCES category(id)
);
INSERT INTO category (name) VALUES ('Books');
INSERT INTO product (name, price, category_id) VALUES ('Clean Code', 320000, 1);
UPDATE product SET stock = stock - 1 WHERE id = 1;     -- must fail ||| phải lỗi
DELETE FROM category WHERE id = 1;                     -- must fail ||| phải lỗi
`))}
${ghiChu(t)}
`);

/* ───────────── 6.1 SELECT / JOIN ───────────── */
const select = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Write SELECT with a filter, an order and a limit.', 'Viết SELECT có lọc, có sắp xếp và lấy một số dòng đầu.')}</li>
<li>${t('Join two and three tables, and explain where every row came from.', 'Nối hai và ba bảng, và giải thích từng dòng từ đâu ra.')}</li>
<li>${t('Know when INNER JOIN loses rows that you needed.', 'Biết khi nào INNER JOIN làm mất dòng mà bạn cần.')}</li>
</ul>
<h3>${t('The data', 'Dữ liệu')}</h3>
<p>${t('Create these three small tables and keep the window open. Every query below uses them. The script runs on both systems.', 'Hãy tạo ba bảng nhỏ này và để nguyên cửa sổ. Mọi câu bên dưới đều dùng chúng. Script chạy được trên cả hai hệ.')}</p>
${pg(en, 'c61/dulieu', `
CREATE TABLE Class     (id INT PRIMARY KEY, name VARCHAR(20) NOT NULL);
CREATE TABLE Student   (id INT PRIMARY KEY, name VARCHAR(50) NOT NULL, age INT, email VARCHAR(100), classId INT REFERENCES Class(id));
CREATE TABLE Enrolment (studentId INT REFERENCES Student(id), course CHAR(6), grade DECIMAL(4,2), PRIMARY KEY (studentId, course));
INSERT INTO Class VALUES (1, 'SE1801'), (2, 'SE1802'), (3, 'SE1803');
INSERT INTO Student VALUES
  (1, 'An',   19, 'an@example.com',   1),
  (2, 'Binh', 17, 'binh@example.com', 1),
  (3, 'Chi',  20, NULL,               2),
  (4, 'Dung', 18, 'dung@example.com', NULL),
  (5, 'Hoa',  21, 'hoa@example.com',  2);
INSERT INTO Enrolment VALUES (1, 'DBI202', 8.5), (1, 'FER202', 7), (2, 'DBI202', 6), (3, 'DBI202', NULL), (5, 'FER202', 9);
`)}
<p>${t('Notice three traps hidden in it: class 3 has no students, Dung has no class, Chi has no email and no grade yet.', 'Để ý ba cái bẫy trong đó: lớp 3 không có sinh viên, Dung chưa có lớp, Chi không có email và chưa có điểm.')}</p>

<h3>${t('1. Choose columns, filter rows, sort', '1. Chọn cột, lọc dòng, sắp xếp')}</h3>
${pg(en, 'c61/loc', `
SELECT name, age FROM Student WHERE age >= 18 AND classId = 2 ORDER BY age DESC;
SELECT name FROM Student WHERE age BETWEEN 17 AND 19 AND name LIKE '%n%' ORDER BY name;
SELECT name FROM Student WHERE classId IN (1, 2) AND email IS NOT NULL ORDER BY name;
`)}
${bang([t('You want', 'Bạn muốn'), t('Write', 'Viết')], [
  [t('one of several values', 'một trong nhiều giá trị'), '<code>IN (1, 2)</code>'],
  [t('a range, both ends included', 'một khoảng, tính cả hai đầu'), '<code>BETWEEN 17 AND 19</code>'],
  [t('text that contains, starts, has a second letter', 'chữ có chứa, bắt đầu bằng, có chữ thứ hai là'), "<code>LIKE '%n%'</code>, <code>'A%'</code>, <code>'_o%'</code>"],
  [t('no value', 'không có giá trị'), '<code>IS NULL</code>'],
])}
<h3>${t('2. NULL is not a value', '2. NULL không phải là một giá trị')}</h3>
${pg(en, 'c61/null', `
SELECT count(*) AS wrong FROM Student WHERE email = NULL;
SELECT count(*) AS right_way FROM Student WHERE email IS NULL;
SELECT count(*) AS not_an FROM Student WHERE email <> 'an@example.com';
`)}
<p>${t('NULL means "unknown". Is an unknown email equal to an unknown email? Nobody knows, so the row is not kept. For the same reason the last query returns 3 and not 4: Chi is missing.', 'NULL nghĩa là "không biết". Một email không biết có bằng một email không biết không? Không ai trả lời được, nên dòng đó bị loại. Cũng vì vậy câu cuối trả 3 chứ không phải 4: thiếu Chi.')}</p>

<h3>${t('3. The first rows only', '3. Chỉ lấy vài dòng đầu')}</h3>
${ms(en, `
SELECT TOP 2 name, age FROM Student ORDER BY age DESC;
-- page 2, two rows per page ||| trang 2, mỗi trang hai dòng
SELECT name, age FROM Student ORDER BY age DESC OFFSET 2 ROWS FETCH NEXT 2 ROWS ONLY;
`)}
<p>🐘 ${t('PostgreSQL', 'PostgreSQL')}:</p>
${pg(en, 'c61/top', `
SELECT name, age FROM Student ORDER BY age DESC LIMIT 2;
SELECT name, age FROM Student ORDER BY age DESC LIMIT 2 OFFSET 2;
`)}
<p>${t('Without ORDER BY, "first" means nothing: you get some two rows, and tomorrow maybe other ones.', 'Không có ORDER BY thì "đầu tiên" vô nghĩa: bạn nhận hai dòng nào đó, ngày mai có thể là hai dòng khác.')}</p>

<h3>${t('4. JOIN, done by hand once', '4. JOIN, làm tay một lần')}</h3>
<p>${t('Take each student and look for the class whose id equals its classId.', 'Lấy từng sinh viên, tìm lớp có id bằng classId của bạn đó.')}</p>
${bang(['Student', 'classId', t('Class found', 'Lớp tìm được'), 'INNER JOIN', 'LEFT JOIN'], [
  ['An', '1', 'SE1801', t('kept', 'giữ'), t('kept', 'giữ')],
  ['Binh', '1', 'SE1801', t('kept', 'giữ'), t('kept', 'giữ')],
  ['Chi', '2', 'SE1802', t('kept', 'giữ'), t('kept', 'giữ')],
  ['Dung', 'NULL', t('none', 'không có'), t('<strong>lost</strong>', '<strong>mất</strong>'), t('kept, class is NULL', 'giữ, lớp là NULL')],
  ['Hoa', '2', 'SE1802', t('kept', 'giữ'), t('kept', 'giữ')],
])}
${pg(en, 'c61/join', `
SELECT s.name, c.name AS class FROM Student s JOIN Class c ON c.id = s.classId ORDER BY s.name;
SELECT s.name, c.name AS class FROM Student s LEFT JOIN Class c ON c.id = s.classId ORDER BY s.name;
`)}
<p>${t('The blank cell in Dung\'s row is NULL. Ask yourself every time: "may the partner be missing, and do I still want the row?" If yes, use LEFT JOIN.', 'Ô trống ở dòng Dung là NULL. Mỗi lần nối, hãy tự hỏi: "bên kia có thể thiếu không, và mình có vẫn muốn dòng này không?" Nếu có, dùng LEFT JOIN.')}</p>

<h3>${t('5. Three tables, and "who has none?"', '5. Ba bảng, và câu hỏi "ai không có?"')}</h3>
${pg(en, 'c61/ba', `
SELECT c.name AS class, s.name AS student, e.course, e.grade
FROM Class c JOIN Student s ON s.classId = c.id JOIN Enrolment e ON e.studentId = s.id
WHERE e.course = 'DBI202' ORDER BY e.grade DESC NULLS LAST;
SELECT c.name AS empty_class FROM Class c LEFT JOIN Student s ON s.classId = c.id WHERE s.id IS NULL;
`)}
<p>${t('<code>NULLS LAST</code> is PostgreSQL syntax. SQL Server already puts NULL last when you sort DESC, so there you simply remove it. The second query is a pattern worth learning by heart: LEFT JOIN, then keep the rows where the right key is NULL.', '<code>NULLS LAST</code> là cú pháp PostgreSQL. SQL Server vốn xếp NULL cuối khi sắp DESC, nên ở đó chỉ việc bỏ nó đi. Câu thứ hai là một khuôn nên thuộc lòng: LEFT JOIN, rồi giữ các dòng có khoá bên phải là NULL.')}</p>

<h3>${t('6. The order in which SQL works', '6. Thứ tự SQL làm việc')}</h3>
<div class="diagram">FROM / JOIN → WHERE → GROUP BY → HAVING → SELECT → ORDER BY → TOP / LIMIT</div>
<p>${t('SELECT is written first but works late. That explains this very common error:', 'SELECT viết đầu tiên nhưng làm việc sau. Điều đó giải thích lỗi rất hay gặp này:')}</p>
${pg(en, 'c61/thutu', `
SELECT name, age + 1 AS next_age FROM Student WHERE next_age > 20;
SELECT name, age + 1 AS next_age FROM Student WHERE age + 1 > 20 ORDER BY next_age;
`)}
<p>${t('WHERE runs before SELECT has given the name next_age. ORDER BY runs after, so it may use it.', 'WHERE chạy khi SELECT chưa kịp đặt tên next_age. ORDER BY chạy sau nên dùng được.')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${pg(en, 'c61/loi', `
SELECT id FROM Student s JOIN Class c ON c.id = s.classId;
SELECT count(*) AS forgot_the_link FROM Student s CROSS JOIN Class c;
SELECT name FROM Student WHERE name = 'an';
`)}
<ul>
<li>${t('<strong>Ambiguous column.</strong> Both tables have id. Write s.id or c.id.', '<strong>Cột mơ hồ.</strong> Cả hai bảng đều có id. Hãy viết s.id hoặc c.id.')}</li>
<li>${t('<strong>No link between the tables.</strong> 5 students × 3 classes = 15 rows. If a result is far too big, check your ON.', '<strong>Quên điều kiện nối.</strong> 5 sinh viên × 3 lớp = 15 dòng. Thấy kết quả lớn bất thường thì xem lại ON.')}</li>
<li>${t('<strong>Upper and lower case.</strong> PostgreSQL finds nothing for \'an\'. SQL Server with its usual collation finds An. In PostgreSQL write <code>name ILIKE \'an\'</code> or <code>lower(name) = \'an\'</code>.', '<strong>Hoa và thường.</strong> PostgreSQL không tìm thấy gì với \'an\'. SQL Server với collation thường dùng thì tìm ra An. Ở PostgreSQL, viết <code>name ILIKE \'an\'</code> hoặc <code>lower(name) = \'an\'</code>.')}</li>
</ul>

<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('Names and emails of students aged 18 or more. Show "no email" where it is missing.', 'Tên và email của sinh viên từ 18 tuổi. Ai không có email thì hiện "no email".')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('COALESCE(a, b) returns b when a is NULL. It works in both systems; ISNULL(a, b) is SQL Server only.', 'COALESCE(a, b) trả b khi a là NULL. Dùng được ở cả hai hệ; ISNULL(a, b) chỉ có ở SQL Server.')}</p>`)}
${mo(t('Answer', 'Lời giải'), pg(en, 'c61/bt1', `
SELECT name, COALESCE(email, 'no email') AS email FROM Student WHERE age >= 18 ORDER BY name;
`))}</li>
<li>${t('Every student with the courses they take. Students without any course must appear too.', 'Mọi sinh viên kèm môn đang học. Sinh viên chưa học môn nào cũng phải hiện ra.')}
${mo(t('Answer', 'Lời giải'), pg(en, 'c61/bt2', `
SELECT s.name, e.course FROM Student s LEFT JOIN Enrolment e ON e.studentId = s.id ORDER BY s.name, e.course;
`))}</li>
<li>${t('Classes and their DBI202 students, keeping all classes. A first try with WHERE e.course = \'DBI202\' loses SE1803. Why, and how do you fix it?', 'Các lớp và sinh viên học DBI202, giữ đủ mọi lớp. Lần thử đầu với WHERE e.course = \'DBI202\' làm mất SE1803. Vì sao, và sửa thế nào?')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('WHERE runs after the join. For SE1803 the course is NULL, and NULL = \'DBI202\' is not true. Where else can the condition go?', 'WHERE chạy sau phép nối. Với SE1803 thì course là NULL, và NULL = \'DBI202\' không đúng. Điều kiện còn đặt được ở đâu?')}</p>`)}
${mo(t('Answer', 'Lời giải'), pg(en, 'c61/bt3', `
SELECT c.name AS class, x.name AS student
FROM Class c
LEFT JOIN (SELECT s.classId, s.name FROM Student s JOIN Enrolment e ON e.studentId = s.id AND e.course = 'DBI202') x
       ON x.classId = c.id
ORDER BY c.name, x.name;
`))}</li>
</ol>
<p>${t('Next:', 'Tiếp theo:')} ${bai('dbi202-join-day-du', t('6.2, all the joins side by side', '6.2, đủ các phép nối đặt cạnh nhau'))}.</p>
${ghiChu(t)}
`);

/* ───────────── 7.1 View, thủ tục, hàm, trigger ───────────── */
const lapTrinh = cap((en, t) => `
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Tell the four objects apart by one question: who runs it, and what does it return?', 'Phân biệt bốn loại đối tượng bằng một câu hỏi: ai chạy nó, và nó trả về gì?')}</li>
<li>${t('Write one small example of each in T-SQL, and read the PostgreSQL version.', 'Viết một ví dụ nhỏ cho mỗi loại bằng T-SQL, và đọc được bản PostgreSQL.')}</li>
</ul>
<div class="note-ct">${t('The syllabus says "PL/SQL". PL/SQL is the language of Oracle. In DBI202 you write <strong>T-SQL</strong>, the language of SQL Server. PostgreSQL has <strong>PL/pgSQL</strong>. The three have the same ideas and different spelling.', 'Syllabus viết "PL/SQL". PL/SQL là ngôn ngữ của Oracle. Ở DBI202 bạn viết <strong>T-SQL</strong>, ngôn ngữ của SQL Server. PostgreSQL có <strong>PL/pgSQL</strong>. Ba thứ cùng ý tưởng, khác cách viết.')}</div>
${bang([t('Object', 'Đối tượng'), t('Who runs it', 'Ai chạy nó'), t('Returns', 'Trả về'), t('Use it for', 'Dùng khi')], [
  ['View', t('you, inside FROM', 'bạn, trong FROM'), t('rows', 'các dòng'), t('a query many people repeat', 'một truy vấn nhiều người dùng lại')],
  ['Stored procedure', t('you, with EXEC / CALL', 'bạn, bằng EXEC / CALL'), t('nothing, or OUTPUT values', 'không gì, hoặc giá trị OUTPUT'), t('a job that changes data in several steps', 'một việc sửa dữ liệu qua nhiều bước')],
  ['Function', t('you, inside a query', 'bạn, ngay trong truy vấn'), t('one value or a table', 'một giá trị hoặc một bảng'), t('a calculation used in SELECT or WHERE', 'một phép tính dùng trong SELECT hay WHERE')],
  ['Trigger', t('the database itself, when data changes', 'chính CSDL, khi dữ liệu thay đổi'), t('nothing', 'không gì'), t('a rule nobody may forget, such as history', 'một luật không ai được quên, như ghi lịch sử')],
])}
<h3>${t('The story: a small wallet', 'Câu chuyện: một ví tiền nhỏ')}</h3>
${pg(en, 'c71/dulieu', `
CREATE TABLE Wallet    (id INT PRIMARY KEY, owner VARCHAR(50) NOT NULL, balance DECIMAL(12,2) NOT NULL CHECK (balance >= 0));
CREATE TABLE WalletLog (walletId INT, oldBalance DECIMAL(12,2), newBalance DECIMAL(12,2));
INSERT INTO Wallet VALUES (1, 'An', 500), (2, 'Binh', 100), (3, 'Chi', 0);
`)}

<h3>1. View</h3>
<p>${t('Same text in both systems:', 'Viết giống nhau ở cả hai hệ:')}</p>
${pg(en, 'c71/view', `
CREATE VIEW ActiveWallet AS SELECT id, owner, balance FROM Wallet WHERE balance > 0;
SELECT * FROM ActiveWallet ORDER BY id;
`)}
<p>${t('A view stores the question, not the answer. If Chi receives money, Chi appears here by itself.', 'View lưu câu hỏi, không lưu câu trả lời. Nếu Chi nhận được tiền, Chi tự hiện ra ở đây.')}</p>

<h3>2. ${t('Stored procedure: move money', 'Thủ tục: chuyển tiền')}</h3>
${ms(en, `
CREATE PROCEDURE Transfer @from INT, @to INT, @amount DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    SET XACT_ABORT ON;                 -- any error cancels everything ||| có lỗi là huỷ hết
    BEGIN TRANSACTION;
        UPDATE Wallet SET balance = balance - @amount WHERE id = @from;
        UPDATE Wallet SET balance = balance + @amount WHERE id = @to;
    COMMIT TRANSACTION;
END;
GO
EXEC Transfer @from = 1, @to = 3, @amount = 200;
`)}
<p>🐘 PostgreSQL:</p>
${pg(en, 'c71/proc', `
CREATE PROCEDURE transfer(p_from int, p_to int, p_amount numeric)
LANGUAGE plpgsql AS $$
BEGIN
    UPDATE Wallet SET balance = balance - p_amount WHERE id = p_from;
    UPDATE Wallet SET balance = balance + p_amount WHERE id = p_to;
END;
$$;
CALL transfer(1, 3, 200);
SELECT * FROM Wallet ORDER BY id;
CALL transfer(2, 3, 5000);          -- Binh has only 100 ||| Binh chỉ có 100
SELECT * FROM Wallet ORDER BY id;
`)}
<p>${t('The second call broke CHECK (balance >= 0) and nothing changed. In PostgreSQL one CALL is one transaction unless you open a bigger one, so no BEGIN TRANSACTION is needed inside.', 'Lời gọi thứ hai phạm CHECK (balance >= 0) và không có gì thay đổi. Ở PostgreSQL, một CALL là một giao dịch (trừ khi bạn đang mở giao dịch lớn hơn), nên bên trong không cần BEGIN TRANSACTION.')}</p>

<h3>3. ${t('Function: a value inside a query', 'Hàm: một giá trị ngay trong truy vấn')}</h3>
${ms(en, `
CREATE FUNCTION dbo.WalletLevel(@balance DECIMAL(12,2)) RETURNS VARCHAR(10)
AS
BEGIN
    RETURN CASE WHEN @balance >= 300 THEN 'gold' WHEN @balance > 0 THEN 'basic' ELSE 'empty' END;
END;
GO
SELECT owner, dbo.WalletLevel(balance) AS level FROM Wallet;   -- dbo. is required ||| bắt buộc có dbo.
`)}
<p>🐘 PostgreSQL:</p>
${pg(en, 'c71/ham', `
CREATE FUNCTION wallet_level(balance numeric) RETURNS text
LANGUAGE sql IMMUTABLE AS $$
    SELECT CASE WHEN balance >= 300 THEN 'gold' WHEN balance > 0 THEN 'basic' ELSE 'empty' END;
$$;
SELECT owner, balance, wallet_level(balance) AS level FROM Wallet ORDER BY id;
`)}

<h3>4. ${t('Trigger: history that nobody can forget', 'Trigger: lịch sử mà không ai quên được')}</h3>
${ms(en, `
CREATE TRIGGER trg_Wallet_Log ON Wallet AFTER UPDATE
AS
BEGIN
    SET NOCOUNT ON;
    INSERT INTO WalletLog (walletId, oldBalance, newBalance)
    SELECT i.id, d.balance, i.balance
    FROM inserted i JOIN deleted d ON d.id = i.id
    WHERE i.balance <> d.balance;
END;
`)}
<p>🐘 ${t('PostgreSQL needs two pieces: a function, then the trigger that calls it.', 'PostgreSQL cần hai mảnh: một hàm, rồi trigger gọi hàm đó.')}</p>
${pg(en, 'c71/trigger', `
CREATE FUNCTION log_wallet() RETURNS trigger LANGUAGE plpgsql AS $$
BEGIN
    INSERT INTO WalletLog VALUES (NEW.id, OLD.balance, NEW.balance);
    RETURN NEW;
END;
$$;
CREATE TRIGGER trg_wallet_log AFTER UPDATE ON Wallet
FOR EACH ROW WHEN (OLD.balance IS DISTINCT FROM NEW.balance) EXECUTE FUNCTION log_wallet();
UPDATE Wallet SET balance = balance + 50 WHERE balance > 0;
SELECT * FROM WalletLog ORDER BY walletId;
`)}
<p>${t('One UPDATE touched three rows and the log has three lines. SQL Server runs its trigger <strong>once per statement</strong> and gives you all rows in inserted and deleted. This PostgreSQL trigger runs <strong>once per row</strong> and gives you OLD and NEW. That is the biggest difference in the chapter.', 'Một câu UPDATE chạm ba dòng và nhật ký có ba dòng. SQL Server chạy trigger <strong>một lần cho mỗi câu lệnh</strong> và đưa cả tập dòng trong inserted và deleted. Trigger PostgreSQL này chạy <strong>một lần cho mỗi dòng</strong> và đưa OLD, NEW. Đó là khác biệt lớn nhất của chương.')}</p>

<h3>${t('In a Spring Boot project', 'Trong dự án Spring Boot')}</h3>
<p>${t('Most business steps, such as the transfer, are written in Java inside a <code>@Transactional</code> method, because they are easier to test there. Views and history triggers stay useful in the database. For the exam you must be able to write all four.', 'Phần lớn bước nghiệp vụ, như chuyển tiền, được viết bằng Java trong một phương thức <code>@Transactional</code>, vì ở đó dễ kiểm thử hơn. View và trigger ghi lịch sử vẫn có ích trong CSDL. Còn để thi, bạn phải viết được cả bốn loại.')} ${lsb('sb-6-5-transaction', t('Spring Boot 6.5: transactions', 'Spring Boot 6.5: giao dịch'))}.</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
<ul>
<li>${t('"CREATE VIEW must be the first statement in a query batch" on SQL Server: put GO on the line before it. The same rule applies to procedures, functions and triggers.', '"CREATE VIEW must be the first statement in a query batch" ở SQL Server: thêm GO vào dòng trước nó. Thủ tục, hàm và trigger cũng theo luật này.')}</li>
<li>${t('Calling a scalar function without <code>dbo.</code> in SQL Server.', 'Gọi hàm vô hướng mà thiếu <code>dbo.</code> ở SQL Server.')}</li>
<li>${t('Reading one value from inserted into a variable. With a ten-row UPDATE, nine rows are ignored. Always write INSERT … SELECT FROM inserted.', 'Đọc một giá trị từ inserted vào biến. Với UPDATE mười dòng, chín dòng bị bỏ qua. Luôn viết INSERT … SELECT FROM inserted.')}</li>
<li>${t('Naming a PL/pgSQL parameter exactly like a column. Use a prefix such as p_.', 'Đặt tham số PL/pgSQL trùng tên cột. Hãy thêm tiền tố như p_.')}</li>
</ul>

<h3>${t('Try it', 'Tự làm')}</h3>
<ol>
<li>${t('Which object fits? (a) every page needs the same four-table join; (b) every change of a grade must be recorded; (c) show the age from the birth date in many queries; (d) close the month: copy, sum, then delete.', 'Chọn loại nào? (a) trang nào cũng cần cùng phép nối bốn bảng; (b) mọi lần đổi điểm phải được ghi lại; (c) hiện tuổi từ ngày sinh trong nhiều truy vấn; (d) khoá sổ tháng: chép, cộng, rồi xoá.')}
${mo(t('Answer', 'Lời giải'), '<p>(a) view. (b) trigger. (c) function. (d) stored procedure.</p>')}</li>
<li>${t('Write a procedure Deposit that adds money to one wallet and refuses an amount that is not positive.', 'Viết thủ tục Deposit nạp tiền vào một ví và từ chối số tiền không dương.')}
${mo(t('Hint', 'Gợi ý'), `<p>${t('T-SQL: IF @amount <= 0 THROW 50001, \'…\', 1; and the statement before THROW must end with a semicolon. PL/pgSQL: RAISE EXCEPTION.', 'T-SQL: IF @amount <= 0 THROW 50001, \'…\', 1; và câu lệnh ngay trước THROW phải kết thúc bằng dấu chấm phẩy. PL/pgSQL: RAISE EXCEPTION.').replace(/<=/g, '&lt;=')}</p>`)}
${mo(t('Answer, SQL Server', 'Lời giải, SQL Server'), ms(en, `
CREATE PROCEDURE Deposit @id INT, @amount DECIMAL(12,2)
AS
BEGIN
    SET NOCOUNT ON;
    IF @amount <= 0
        THROW 50001, N'Số tiền phải lớn hơn 0', 1;
    UPDATE Wallet SET balance = balance + @amount WHERE id = @id;
    IF @@ROWCOUNT = 0
        THROW 50002, N'Không có ví này', 1;
END;
`))}
${mo(t('Answer, PostgreSQL', 'Lời giải, PostgreSQL'), pg(en, 'c71/bt', `
CREATE PROCEDURE deposit(p_id int, p_amount numeric)
LANGUAGE plpgsql AS $$
BEGIN
    IF p_amount <= 0 THEN
        RAISE EXCEPTION 'Số tiền phải lớn hơn 0';
    END IF;
    UPDATE Wallet SET balance = balance + p_amount WHERE id = p_id;
    IF NOT FOUND THEN
        RAISE EXCEPTION 'Không có ví %', p_id;
    END IF;
END;
$$;
CALL deposit(3, 100);
CALL deposit(3, -5);
CALL deposit(9, 100);
SELECT owner, balance FROM Wallet WHERE id = 3;
`))}</li>
</ol>
<p>${t('Details:', 'Chi tiết:')} ${bai('dbi202-view', '7.2 View')} · ${bai('dbi202-proc-function', t('7.3 Procedures and functions', '7.3 Thủ tục và hàm'))} · ${bai('dbi202-trigger-cursor', t('7.4 Triggers and cursors', '7.4 Trigger và cursor'))}.</p>
${ghiChu(t)}
`);

export default { gioiThieu, dieuKien, caiDat, csdl, quanHe, er, ddl, select, lapTrinh };
