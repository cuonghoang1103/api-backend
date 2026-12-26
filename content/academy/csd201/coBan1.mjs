/**
 * CSD201 · phần đọc đầy đủ cho các bài cốt lõi vốn ngắn, phần 1 (0.1, 0.2, 0.4, 0.3, 1.1, 1.2) — viết tay, 27/12/2026.
 * Chèn vào ../CSD201.mjs: ${CB.<khoá>.en.dau} sau câu mở bài, ${CB.<khoá>.en.than} trước phần "Ngoài giáo trình"; nội dung cũ giữ nguyên quanh nó.
 */
import { jv, ma, kq, c, mo, bang, ul, ol, p, cap, bai, goi, giai, mucTieu, chiPhi, ghiChu } from './_chayJava.mjs';
import { out } from '../../courses/spring-boot/_chung.mjs';

/* ───────────── 0.1 Giới thiệu ───────────── */
const gioiThieu = cap((en, t) => ({
  dau: `<h3>${t('What you can do at the end', 'Học xong bạn làm được gì')}</h3>
${ul(
    t('Look at a task and name the structure that fits it: list, stack, queue, heap, tree, graph or hash table.', 'Nhìn một việc cần làm và chỉ ra cấu trúc hợp với nó: danh sách, ngăn xếp, hàng đợi, heap, cây, đồ thị hay bảng băm.'),
    t('Write each of those structures yourself in Java, with nothing but arrays and nodes.', 'Tự viết từng cấu trúc đó bằng Java, chỉ dùng mảng và nút.'),
    t('Say how the running time grows when the data grows, and prove it by counting steps.', 'Nói được thời gian chạy tăng thế nào khi dữ liệu tăng, và chứng minh bằng cách đếm bước.'),
    t('Know which ready-made Java class to use at work, and why.', 'Biết khi đi làm nên dùng lớp có sẵn nào của Java, và vì sao.'))}`,
  than: `<h3>${t('Two words in the name of the course', 'Hai cụm từ trong tên môn học')}</h3>
${bang([t('Word', 'Từ'), t('Plain meaning', 'Nghĩa dễ hiểu'), t('Example from daily life', 'Ví dụ đời thường')], [
    [t('Data structure', 'Cấu trúc dữ liệu (data structure)'), t('a way to arrange data in memory', 'cách sắp đặt dữ liệu trong bộ nhớ'), t('books on a shelf in order of title', 'sách xếp trên kệ theo tên')],
    [t('Algorithm', 'Thuật toán (algorithm)'), t('the steps you follow to get a result', 'các bước làm để ra kết quả'), t('open the shelf in the middle, then go left or right', 'mở kệ ở giữa, rồi sang trái hoặc sang phải')],
  ])}
${p(t('The two go together. The quick search in the example only works because the books are in order.', 'Hai thứ này đi với nhau. Cách tìm nhanh trong ví dụ chỉ dùng được vì sách đã xếp theo thứ tự.'))}
<h3>${t('One question, two structures', 'Một câu hỏi, hai cấu trúc')}</h3>
${p(t('We put 50,000 numbers in a list and in a set, then ask both: "Is 49999 in there?"', 'Ta bỏ 50.000 số vào một danh sách (list) và một tập hợp (set), rồi hỏi cả hai: "Có số 49999 không?"'))}
${jv(en, 'gioi/haicach')}
${p(t('Both answers are right. But the list had to open 50,000 boxes one after another, while the set computed an address from the number and went straight there. Chapter 7 shows how it does that. This is what the whole course is about: same answer, very different amount of work.', 'Cả hai đều trả lời đúng. Nhưng danh sách phải mở lần lượt 50.000 ô, còn tập hợp tính ra địa chỉ từ chính con số rồi tới thẳng đó. Chương 7 sẽ cho bạn thấy nó làm thế nào. Cả môn học xoay quanh điều này: cùng một đáp án, nhưng công sức khác nhau rất xa.'))}
<h3>${t('Java you need before you start', 'Phần Java cần có trước khi bắt đầu')}</h3>
${p(t('If your Java is weak, check this list first. You need only these things.', 'Nếu bạn còn yếu Java, hãy kiểm danh sách này trước. Chỉ cần chừng này thôi.'))}
${bang([t('You should be able to…', 'Bạn cần làm được…'), t('Where it is used', 'Dùng ở đâu')], [
    [t('write a <code>for</code> and a <code>while</code> loop over an array', 'viết vòng <code>for</code> và <code>while</code> đi qua một mảng'), t('everywhere', 'mọi chương')],
    [t('write a class with fields and a constructor', 'viết một lớp có trường và hàm dựng (constructor)'), t('Node in Chapters 1 to 5', 'lớp Node ở Chương 1 tới 5')],
    [t('explain what a reference is: a variable that holds the address of an object, or <code>null</code>', 'giải thích tham chiếu (reference) là gì: biến giữ địa chỉ của một đối tượng, hoặc <code>null</code>'), t('linked lists, trees', 'danh sách liên kết, cây')],
    [`${t('read', 'đọc hiểu')} ${c('List<Integer>')}`, t('all examples with JDK classes', 'mọi ví dụ dùng lớp có sẵn của JDK')],
  ])}
<h3>${t('How to study one chapter', 'Cách học một chương')}</h3>
${ol(
    t('Read the core lesson of the chapter (1.1, 2.1, 3.1, …). Follow the step-by-step output with a pen.', 'Đọc bài cốt lõi của chương (1.1, 2.1, 3.1, …). Cầm bút, đi theo từng dòng kết quả.'),
    t('Type the program again yourself. Change the input, guess the output, then run it.', 'Tự gõ lại chương trình. Đổi dữ liệu vào, đoán kết quả, rồi mới chạy.'),
    t('Go through the 📑 lessons with the slides of your class beside you.', 'Đi qua các bài 📑, đặt slide trên lớp bên cạnh.'),
    t('Close the page and write the structure from memory on an empty file. This is what the practical exam asks for.', 'Đóng trang lại và viết cấu trúc đó từ trí nhớ trên một tệp trống. Thi thực hành đòi đúng việc này.'),
    t('Do the 🧪 lesson, then the quiz. For each wrong answer, reread only that part.', 'Làm bài 🧪, rồi làm quiz. Sai câu nào thì chỉ đọc lại phần đó.'))}
<h3>${t('When to move on', 'Khi nào thì sang chương sau')}</h3>
${bang([t('Chapter', 'Chương'), t('Move on when you can…', 'Sang tiếp khi bạn đã có thể…')], [
    ['1', t('insert, delete and reverse in a linked list without losing a node', 'chèn, xoá và đảo ngược danh sách liên kết mà không làm mất nút nào')],
    ['2', t('say which end each operation touches, and trace a heap by hand', 'nói được mỗi thao tác chạm vào đầu nào, và vẽ tay từng bước của heap')],
    ['3', t('point at the base case of any recursive method', 'chỉ ra ca cơ sở của một hàm đệ quy bất kỳ')],
    ['4', t('write the four traversals and the three delete cases of a BST', 'viết bốn phép duyệt và ba trường hợp xoá của BST')],
    ['5', t('write BFS and DFS from an adjacency list', 'viết BFS và DFS từ danh sách kề')],
    ['6', t('trace every sort on six numbers and give its cost', 'đi từng bước mọi thuật toán sắp xếp trên sáu số và nói được chi phí')],
    ['7', t('explain a collision and write equals and hashCode', 'giải thích va chạm và viết được equals, hashCode')],
    ['8', t('build a Huffman tree on paper', 'dựng cây Huffman trên giấy')],
  ])}
<h3>${t('Try it', 'Tự làm')}</h3>
${ol(
    `${t('In the program above, look for 0 instead of 49999. How many boxes does the list open?', 'Trong chương trình trên, tìm số 0 thay cho 49999. Danh sách phải mở bao nhiêu ô?')} ${goi(t, t('Where is 0 in the list?', 'Số 0 nằm ở đâu trong danh sách?'))} ${giai(t, p(t('One box: 0 is the first item. The best case of a search in a list is O(1), the worst is O(n).', 'Một ô: số 0 đứng đầu. Tìm trong danh sách, trường hợp tốt nhất là O(1), xấu nhất là O(n).')))}`,
    `${t('Name a daily situation for each: "last in, first out" and "first in, first out".', 'Nêu một tình huống đời thường cho mỗi kiểu: "vào sau ra trước" và "vào trước ra trước".')} ${goi(t, t('Think of plates and of a ticket counter.', 'Nghĩ tới chồng đĩa và quầy bán vé.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 0.2 Điều kiện qua môn ───────────── */
const dieuKien = cap((en, t) => ({
  dau: '',
  than: `<h3>${t('Work out your own average', 'Tự tính điểm trung bình của mình')}</h3>
${p(t('Multiply each score by its weight, then add. Here are four students. Watch how two of them fail with a good average.', 'Lấy từng điểm nhân với trọng số rồi cộng lại. Dưới đây là bốn sinh viên. Hãy để ý hai bạn trượt dù trung bình cao.'))}
${bang([t('Student', 'Sinh viên'), 'PT 20%', 'AS 20%', 'PE 30%', 'FE 30%', t('Average', 'Trung bình'), t('Result', 'Kết quả')], [
    ['An', '6', '7', '4,5', '4,5', '1,2 + 1,4 + 1,35 + 1,35 = <strong>5,30</strong>', t('pass', 'qua môn')],
    ['Bình', '9', '9', '8', '3,5', '1,8 + 1,8 + 2,4 + 1,05 = <strong>7,05</strong>', t('fail: the final is under 4', 'trượt: thi cuối kỳ dưới 4')],
    ['Chi', '8', '9', '0', '8', '1,6 + 1,8 + 0 + 2,4 = <strong>5,80</strong>', t('fail: PE is 0', 'trượt: PE bằng 0')],
    ['Dũng', '5', '6', '3', '5', '1,0 + 1,2 + 0,9 + 1,5 = <strong>4,60</strong>', t('fail: average under 5', 'trượt: trung bình dưới 5')],
  ].map((h) => h.map((x) => (en ? x.replace(/(\d),(\d)/g, '$1.$2') : x))))}
${p(t('So check the gates first, and the average last. The same rules as a Java method:', 'Vì vậy hãy xét các cửa điều kiện trước, trung bình xét sau cùng. Vẫn các luật đó, viết thành một hàm Java:'))}
${jv(en, 'dieukien/diem')}
${p(t('Attendance is not in this method: under 80% of the sessions, you may not sit the final at all.', 'Hàm này chưa xét chuyên cần: dự dưới 80% số buổi thì bạn không được thi cuối kỳ.'))}
<h3>${t('What to prepare for each part', 'Mỗi cột điểm cần chuẩn bị gì')}</h3>
${bang([t('Part', 'Phần'), t('Prepare by', 'Chuẩn bị bằng cách'), t('Where in this course', 'Ở đâu trong khoá')], [
    ['Progress test', t('definitions, Big-O, small traces on paper', 'định nghĩa, Big-O, đi từng bước trên giấy'), t('the quiz at the end of each chapter', 'quiz ở cuối mỗi chương')],
    ['Assignment', t('finish on time and be able to explain every line you hand in', 'nộp đúng hạn và giải thích được từng dòng đã nộp'), t('the 🧪 lesson of each chapter', 'bài 🧪 của từng chương')],
    ['PE', t('write a structure from an empty file, against the clock', 'viết cấu trúc từ tệp trống, có bấm giờ'), bai('csd201-on-pe', t('9.1, the PE playbook', '9.1, cẩm nang PE'))],
    [t('Final exam', 'Thi cuối kỳ'), t('the whole subject, theory first', 'cả môn, nghiêng về lý thuyết'), `${bai('csd201-ngan-hang-cau-hoi', t('9.2, question bank', '9.2, ngân hàng câu hỏi'))}, ${bai('csd201-bang-tra-do-phuc-tap', t('9.3, cheat sheet', '9.3, bảng tra'))}`],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${ul(
    t('Reading code instead of writing it. You understand the page, then the empty file in the exam stops you. Write each structure at least three times from memory.', 'Chỉ đọc code mà không viết. Đọc thì hiểu, nhưng vào thi gặp tệp trống lại không viết ra được. Hãy viết mỗi cấu trúc ít nhất ba lần từ trí nhớ.'),
    t('Skipping one part because the others are good. A zero in PT, Assignment or PE fails the subject, whatever the average.', 'Bỏ một cột vì các cột khác đã tốt. Điểm 0 ở PT, Assignment hoặc PE là trượt môn, trung bình cao cũng vậy.'),
    t('Leaving theory for the last week. The final has its own gate of 4.0.', 'Để dành lý thuyết tới tuần cuối. Bài thi cuối kỳ có cửa riêng là 4,0.'),
    t('Trusting old numbers. The figures here come from the syllabus used for this course. Check the syllabus of your own term, because the school can change it.', 'Tin vào con số cũ. Các số ở đây lấy từ syllabus mà khoá này dùng. Hãy xem lại syllabus đúng kỳ của bạn, vì trường có thể thay đổi.'))}
<h3>${t('Try it', 'Tự làm')}</h3>
${ol(
    `${t('You have PT 6 and AS 7, and you expect 4 in the final. What is the lowest PE that still passes?', 'Bạn có PT 6, AS 7, và dự kiến thi cuối được 4. PE thấp nhất là bao nhiêu thì vẫn qua?')} ${goi(t, t('Add up everything except PE. How much is missing to reach 5.0? Divide that by 0.3.', 'Cộng mọi phần trừ PE. Còn thiếu bao nhiêu để đủ 5,0? Lấy số đó chia cho 0,3.'))} ${giai(t, p(t('6×0.2 + 7×0.2 + 4×0.3 = 1.2 + 1.4 + 1.2 = 3.8. Missing: 1.2. 1.2 / 0.3 = 4.0, so you need at least 4.0 in the PE.', '6×0,2 + 7×0,2 + 4×0,3 = 1,2 + 1,4 + 1,2 = 3,8. Còn thiếu 1,2. 1,2 / 0,3 = 4,0, vậy cần ít nhất 4,0 điểm PE.')))}`,
    `${t('Put your own expected scores in the program and find the weakest part.', 'Điền điểm dự kiến của chính bạn vào chương trình và tìm ra cột yếu nhất.')} ${goi(t, t('Raise one score by 1 and look at the average. A part with weight 30% moves it by 0.3, a part with 20% by 0.2.', 'Tăng một cột thêm 1 điểm rồi xem trung bình. Cột 30% làm trung bình tăng 0,3, cột 20% tăng 0,2.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 0.4 Cài đặt ───────────── */
const caiDat = cap((en, t) => ({
  dau: mucTieu(t,
    t('Know what the JDK does and what the IDE does.', 'Biết JDK làm gì và IDE làm gì.'),
    t('Prove that your machine is ready with three commands.', 'Kiểm chứng máy đã sẵn sàng bằng ba lệnh.'),
    t('Read an error message of the compiler and find the line to fix.', 'Đọc được thông báo lỗi của trình biên dịch và tìm ra dòng cần sửa.')),
  than: `<h3>${t('Three names, three jobs', 'Ba cái tên, ba việc')}</h3>
${bang([t('Name', 'Tên'), t('Job', 'Việc'), t('Command', 'Lệnh')], [
    ['JDK', t('the full kit for programmers: compiler, runner and library', 'bộ đầy đủ cho người lập trình: trình biên dịch, trình chạy và thư viện'), '—'],
    [t('Compiler', 'Trình biên dịch (compiler)'), t('turns <code>Hello.java</code> into <code>Hello.class</code>, and reports mistakes', 'biến <code>Hello.java</code> thành <code>Hello.class</code>, và báo lỗi'), '<code>javac</code>'],
    ['JVM', t('runs the <code>.class</code> file', 'chạy tệp <code>.class</code>'), '<code>java</code>'],
    ['IDE', t('the window where you type; it calls the JDK for you', 'cửa sổ để bạn gõ code; nó gọi JDK giúp bạn'), 'Eclipse, IntelliJ…'],
  ])}
${p(t('If the IDE breaks, the JDK still works. That is why it is worth knowing the commands.', 'IDE có hỏng thì JDK vẫn chạy được. Vì vậy nên biết dùng lệnh.'))}
<h3>${t('Check in three steps', 'Kiểm tra trong ba bước')}</h3>
${ol(
    t('Open a terminal and type <code>javac -version</code>, then <code>java -version</code>. Both must print a version, and it should be the same version.', 'Mở terminal, gõ <code>javac -version</code>, rồi <code>java -version</code>. Cả hai phải in ra phiên bản, và nên cùng một phiên bản.'),
    t('Save the file below as <code>Hello.java</code>. The file name must be the class name, with the same capital letters.', 'Lưu tệp dưới đây với tên <code>Hello.java</code>. Tên tệp phải trùng tên lớp, đúng cả chữ hoa chữ thường.'),
    t('In the folder of the file, type <code>javac Hello.java</code>, then <code>java Hello</code> (no <code>.class</code>).', 'Trong thư mục chứa tệp, gõ <code>javac Hello.java</code>, rồi <code>java Hello</code> (không gõ <code>.class</code>).'))}
${jv(en, 'caidat/hello')}
${p(t('Your first line may show another version. If the two greetings appear, you are ready.', 'Dòng đầu trên máy bạn có thể là phiên bản khác. Thấy hai lời chào là máy đã sẵn sàng.'))}
<h3>${t('Set the level to Java 8', 'Đặt mức Java 8')}</h3>
${p(t('This course writes Java 8 code, so that it also compiles on an older JDK. In Eclipse: Project → Properties → Java Compiler → Compiler compliance level → 1.8. On the command line: <code>javac --release 8 Hello.java</code>. Then the compiler warns you as soon as you use something newer, such as <code>var</code> or <code>record</code>.', 'Khoá này viết code Java 8 để JDK cũ cũng biên dịch được. Trong Eclipse: Project → Properties → Java Compiler → Compiler compliance level → 1.8. Ở dòng lệnh: <code>javac --release 8 Hello.java</code>. Khi đó, hễ bạn dùng thứ mới hơn như <code>var</code> hay <code>record</code>, trình biên dịch sẽ báo ngay.'))}
<h3>${t('How to read an error', 'Cách đọc một lỗi')}</h3>
${ma(en, 'caidat/thieu')}
${kq('caidat/thieu')}
${p(t('Read it in this order: <strong>file</strong> (Main.java), <strong>line</strong> (4), <strong>what is wrong</strong> (a semicolon is expected), and the <code>^</code> that points at the place. Fix the first error only, then compile again. After you add the semicolon, a second problem shows up, because two imports are missing:', 'Đọc theo thứ tự: <strong>tệp</strong> (Main.java), <strong>dòng</strong> (4), <strong>sai gì</strong> (thiếu dấu chấm phẩy), và dấu <code>^</code> chỉ đúng chỗ. Chỉ sửa lỗi đầu tiên, rồi biên dịch lại. Sau khi thêm dấu chấm phẩy, lỗi thứ hai mới hiện ra, vì thiếu import:'))}
${kq('caidat/thieuimport')}
${p(t('"cannot find symbol" means: I do not know this name. Here the fix is <code>import java.util.*;</code> on the first line.', '"cannot find symbol" nghĩa là: tôi không biết cái tên này. Ở đây chỉ cần thêm <code>import java.util.*;</code> ở dòng đầu.'))}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. The file name is not the class name.</strong> Here <code>class Hello</code> was saved in <code>Main.java</code>:', '<strong>1. Tên tệp khác tên lớp.</strong> Ở đây <code>class Hello</code> được lưu trong <code>Main.java</code>:'))}
${kq('caidat/saiten')}
${p(t('<strong>2. Compiled with a new JDK, run with an old one.</strong> We compiled with JDK 27 and ran with JDK 21:', '<strong>2. Biên dịch bằng JDK mới, chạy bằng JDK cũ.</strong> Ta biên dịch bằng JDK 27 và chạy bằng JDK 21:'))}
${out('Error: LinkageError occurred while loading main class Hello\n\tjava.lang.UnsupportedClassVersionError: Hello has been compiled by a more recent version of the Java Runtime (class file version 71.0), this version of the Java Runtime only recognizes class file versions up to 65.0')}
${p(t('Compiling the same file with <code>--release 8</code> made it run normally on JDK 21.', 'Biên dịch lại đúng tệp đó với <code>--release 8</code> thì chạy bình thường trên JDK 21.'))}
${p(t('<strong>3. The terminal does not know <code>javac</code>.</strong> The JDK is not installed, or its <code>bin</code> folder is not in PATH. Open a new terminal after installing, because the old one keeps the old PATH.', '<strong>3. Terminal không biết lệnh <code>javac</code>.</strong> Hoặc chưa cài JDK, hoặc thư mục <code>bin</code> của nó chưa nằm trong PATH. Cài xong hãy mở terminal mới, vì cửa sổ cũ vẫn giữ PATH cũ.'))}
<h3>${t('Try it', 'Tự làm')}</h3>
${ol(
    `${t('Create a project named CSD201 with one package per chapter (ch1, ch2, …). Put Hello in ch1 and run it.', 'Tạo project tên CSD201, mỗi chương một package (ch1, ch2, …). Đặt Hello vào ch1 và chạy.')} ${goi(t, t('A file inside a package starts with a line <code>package ch1;</code>. Eclipse writes it for you.', 'Tệp nằm trong package có dòng đầu <code>package ch1;</code>. Eclipse tự viết dòng này cho bạn.'))}`,
    `${t('Break Hello on purpose in three ways: remove a bracket, misspell <code>String</code>, change the class name. Read each message before you fix it.', 'Cố ý làm hỏng Hello theo ba cách: xoá một dấu ngoặc, viết sai chữ <code>String</code>, đổi tên lớp. Đọc từng thông báo trước khi sửa.')} ${goi(t, t('For the missing bracket, the reported line is often the last line of the file, not the line you broke.', 'Với lỗi thiếu ngoặc, dòng được báo thường là dòng cuối tệp, không phải dòng bạn làm hỏng.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 0.3 Big-O ───────────── */
const bigO = cap((en, t) => ({
  dau: mucTieu(t,
    t('Say what O(1), O(log n), O(n), O(n log n) and O(n²) mean in plain words.', 'Nói được O(1), O(log n), O(n), O(n log n) và O(n²) nghĩa là gì bằng lời thường.'),
    t('Look at a piece of Java code and give its Big-O.', 'Nhìn một đoạn Java và nói được Big-O của nó.'),
    t('Tell best, average and worst case apart.', 'Phân biệt trường hợp tốt nhất, trung bình và xấu nhất.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('You look for a name in a printed list. If the list is not in order, you read it line by line. A list twice as long takes twice as long: that is <strong>linear</strong> growth, O(n). If the list is in order, you open it in the middle and drop the half that cannot hold the name. A list twice as long costs only one more look: that is <strong>logarithmic</strong> growth, O(log n).', 'Bạn tìm một cái tên trong danh sách in trên giấy. Nếu danh sách không theo thứ tự, bạn đọc từng dòng. Danh sách dài gấp đôi thì mất gấp đôi thời gian: đó là tăng <strong>tuyến tính</strong> (linear), O(n). Nếu danh sách đã xếp theo thứ tự, bạn mở ở giữa và bỏ đi nửa chắc chắn không có. Danh sách dài gấp đôi chỉ tốn thêm một lần nhìn: đó là tăng <strong>logarit</strong> (logarithmic), O(log n).'))}
${p(t('Big-O does not measure seconds. Seconds depend on the machine. Big-O answers one question: <strong>when n doubles, what happens to the work?</strong>', 'Big-O không đo bằng giây. Số giây phụ thuộc vào máy. Big-O trả lời một câu hỏi: <strong>khi n tăng gấp đôi, công việc tăng thế nào?</strong>'))}
${bang(['Big-O', t('n doubles → the work…', 'n gấp đôi → công việc…')], [
    ['O(1)', t('stays the same', 'giữ nguyên')],
    ['O(log n)', t('grows by one step', 'thêm một bước')],
    ['O(n)', t('doubles', 'gấp đôi')],
    ['O(n log n)', t('a little more than doubles', 'hơn gấp đôi một chút')],
    ['O(n²)', t('is four times as big', 'gấp bốn')],
    ['O(2ⁿ)', t('is squared: one more item already doubles it', 'thành bình phương: chỉ thêm một phần tử là đã gấp đôi')],
  ])}
<h3>${t('Step by step: look for 97 in 16 numbers', 'Đi từng bước: tìm số 97 trong 16 số')}</h3>
${jv(en, 'bigo/timnhiphan')}
${ol(
    t('Look 1: the range is 0 to 15, the middle is 7, a[7] = 41. 97 is bigger, so indexes 0 to 7 are out. 8 numbers are left.', 'Lần 1: khoảng xét từ 0 tới 15, giữa là 7, a[7] = 41. 97 lớn hơn nên bỏ các chỉ số 0 tới 7. Còn 8 số.'),
    t('Look 2: range 8 to 15, middle 11, a[11] = 85. 97 is bigger again. 4 numbers are left.', 'Lần 2: khoảng 8 tới 15, giữa là 11, a[11] = 85. 97 vẫn lớn hơn. Còn 4 số.'),
    t('Look 3: range 12 to 15, middle 13, a[13] = 94. 2 numbers are left.', 'Lần 3: khoảng 12 tới 15, giữa là 13, a[13] = 94. Còn 2 số.'),
    t('Look 4: range 14 to 15, middle 14, a[14] = 97. Found.', 'Lần 4: khoảng 14 tới 15, giữa là 14, a[14] = 97. Tìm thấy.'))}
${p(t('16 → 8 → 4 → 2: the range is halved each time. How many times can you halve n before 1 is left? That number is log₂ n. The linear search needed 15 looks for the same answer.', '16 → 8 → 4 → 2: mỗi lần khoảng xét giảm một nửa. Chia đôi n bao nhiêu lần thì còn 1? Con số đó chính là log₂ n. Tìm tuần tự cần 15 lần nhìn cho cùng đáp án.'))}
<h3>${t('From code to Big-O: four rules', 'Từ code ra Big-O: bốn quy tắc')}</h3>
${ol(
    t('<strong>One after another: add</strong>, then keep the biggest. A loop of n and then a loop of n is 2n, which is O(n).', '<strong>Nối tiếp nhau thì cộng</strong>, rồi giữ phần lớn nhất. Một vòng n rồi thêm một vòng n là 2n, tức O(n).'),
    t('<strong>One inside another: multiply.</strong> n times n is O(n²).', '<strong>Lồng vào nhau thì nhân.</strong> n nhân n là O(n²).'),
    t('<strong>The counter is halved or doubled: log.</strong> <code>i = i / 2</code> or <code>i = i * 2</code> gives O(log n).', '<strong>Biến đếm chia đôi hoặc nhân đôi thì là log.</strong> <code>i = i / 2</code> hoặc <code>i = i * 2</code> cho O(log n).'),
    t('<strong>Drop constants and smaller terms.</strong> n²/2 − n/2 is O(n²).', '<strong>Bỏ hằng số và phần nhỏ hơn.</strong> n²/2 − n/2 là O(n²).'))}
${jv(en, 'bigo/dem')}
${p(t('Read the last column from n = 1000 to 2000 to 4000: about 0.5 million, 2 million, 8 million. Each doubling of n gives four times the work. Now read the "halving" column: from 1000 to 100,000 it grows only from 10 to 17.', 'Đọc cột cuối khi n = 1000, 2000, 4000: khoảng 0,5 triệu, 2 triệu, 8 triệu. Mỗi lần n gấp đôi, công việc gấp bốn. Giờ đọc cột "halving": từ 1000 lên 100.000, nó chỉ tăng từ 10 lên 17.'))}
<h3>${t('Real time, for comparison', 'Đo thời gian thật để so sánh')}</h3>
${p(t('Is there a duplicate in the array? Way 1 compares all pairs. Way 2 remembers what it has seen in a <code>HashSet</code>.', 'Trong mảng có số nào trùng không? Cách 1 so mọi cặp. Cách 2 ghi nhớ những số đã gặp trong một <code>HashSet</code>.'))}
${jv(en, 'bigo/do')}
${p(t('These times come from one run on a Mac that was busy with other work, so your numbers will be different, and small ones jump around. The pattern is what matters: when n doubles, the pairs take about four times as long.', 'Đây là số đo của một lần chạy trên máy Mac đang bận việc khác, nên số của bạn sẽ khác, và các số nhỏ dao động nhiều. Điều đáng nhìn là quy luật: n gấp đôi thì cách so mọi cặp lâu gấp khoảng bốn lần.'))}
<h3>${t('Best, average, worst', 'Tốt nhất, trung bình, xấu nhất')}</h3>
${p(t('The same code can take a short or a long path, depending on the data. When nobody says which case, people usually mean the worst one.', 'Cùng một đoạn code có thể chạy đường ngắn hoặc đường dài, tuỳ dữ liệu. Khi không ai nói rõ là trường hợp nào, thường người ta nói về trường hợp xấu nhất.'))}
${chiPhi(t, [
    [t('Linear search', 'Tìm tuần tự'), 'O(1)', 'O(n)', 'O(n)', t('the item may be first, in the middle, or absent', 'phần tử có thể đứng đầu, ở giữa, hoặc không có')],
    [t('Binary search (sorted array)', 'Tìm nhị phân (mảng đã sắp)'), 'O(1)', 'O(log n)', 'O(log n)', t('each look drops half of what is left', 'mỗi lần nhìn bỏ đi một nửa phần còn lại')],
    ['HashSet.contains', 'O(1)', 'O(1)', t('O(log n) to O(n)', 'O(log n) tới O(n)'), t('worst when most items share one bucket; see 7.1', 'xấu nhất khi phần lớn phần tử dồn vào một ngăn; xem bài 7.1')],
    [t('Duplicate by all pairs', 'Tìm trùng bằng mọi cặp'), 'O(1)', '—', 'O(n²)', t('stops at once if the first two are equal; with no duplicate it checks every pair', 'dừng ngay nếu hai số đầu bằng nhau; không có số trùng thì phải xét mọi cặp')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. A hidden loop.</strong> <code>list.contains(x)</code> is one line, but it walks the list. Inside a <code>for</code> it makes O(n²). The same goes for <code>s = s + ch</code> in a loop: each time, the whole string is copied. Use <code>StringBuilder</code>.', '<strong>1. Vòng lặp ẩn.</strong> <code>list.contains(x)</code> chỉ là một dòng, nhưng nó đi hết danh sách. Đặt trong vòng <code>for</code> là thành O(n²). <code>s = s + ch</code> trong vòng lặp cũng vậy: mỗi lần lại chép cả chuỗi. Hãy dùng <code>StringBuilder</code>.'))}
${p(t('<strong>2. Counting steps in an <code>int</code>.</strong> The number of pairs grows so fast that it no longer fits, and Java gives no error:', '<strong>2. Đếm bước bằng <code>int</code>.</strong> Số cặp tăng nhanh tới mức không còn vừa, mà Java không báo lỗi gì:'))}
${jv(en, 'bigo/tran')}
${p(t('<strong>3. Putting a <code>long</code> into an <code>int</code>.</strong> Here the compiler does stop you:', '<strong>3. Gán <code>long</code> vào <code>int</code>.</strong> Lần này trình biên dịch có chặn:'))}
${ma(en, 'bigo/loikieu')}
${kq('bigo/loikieu')}
${p(t('Fix: declare <code>long pairs</code>. Do not write <code>(int)</code> just to silence it, or you are back at mistake 2.', 'Cách sửa: khai báo <code>long pairs</code>. Đừng ép kiểu <code>(int)</code> cho hết báo lỗi, vì như vậy là quay lại lỗi số 2.'))}
${p(t('<strong>4. Thinking that O(n) is always faster than O(n²).</strong> For n = 5 the simple double loop can win. Big-O speaks about large n.', '<strong>4. Nghĩ rằng O(n) lúc nào cũng nhanh hơn O(n²).</strong> Với n = 5, hai vòng lặp đơn giản vẫn có thể thắng. Big-O nói về n lớn.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${ul(
    t('<strong>N+1 queries.</strong> You load 100 orders with one query, then ask the database for the customer of each order. That is 1 + 100 queries. The work grows with the number of rows, and every step crosses the network. One JOIN, or one query with <code>WHERE id IN (…)</code>, removes the loop.', '<strong>Truy vấn N+1.</strong> Bạn lấy 100 đơn hàng bằng một câu truy vấn, rồi với mỗi đơn lại hỏi cơ sở dữ liệu tên khách. Tổng cộng 1 + 100 câu. Công việc tăng theo số dòng, và mỗi bước đều phải đi qua mạng. Một câu JOIN, hoặc một câu <code>WHERE id IN (…)</code>, là bỏ được vòng lặp đó.'),
    t('<strong>Index or no index.</strong> Without an index, finding one user by email reads the whole table: O(n). With a B-tree index it is O(log n).', '<strong>Có chỉ mục hay không.</strong> Không có chỉ mục (index), tìm một người dùng theo email phải đọc cả bảng: O(n). Có chỉ mục B-tree thì là O(log n).'),
    t('<strong>Matching two lists.</strong> Two nested loops cost O(n × m). Put one list in a <code>HashMap</code> first and it becomes O(n + m).', '<strong>Ghép hai danh sách.</strong> Hai vòng lồng nhau tốn O(n × m). Bỏ một danh sách vào <code>HashMap</code> trước thì còn O(n + m).'),
    t('<strong>Paging.</strong> An endpoint that returns every row is O(n) in time and memory. It is fine with 50 test rows and falls over with a million. Return pages.', '<strong>Phân trang.</strong> Một API trả về toàn bộ dòng tốn O(n) cả thời gian lẫn bộ nhớ. Với 50 dòng thử thì ổn, với một triệu dòng thì sập. Hãy trả theo trang.'))}
${p(t('The habit to build: before you write a loop, ask how big n can become in production.', 'Thói quen nên có: trước khi viết một vòng lặp, hãy hỏi khi chạy thật n có thể lớn tới đâu.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('For n = 1000, how many times does the innermost line run? A: two loops of n, one after the other. B: a loop of n, and inside it <code>for (j = 1; j &lt; n; j = j * 2)</code>. C: a loop of n, and inside it a loop of 5. Give the Big-O too.', 'Với n = 1000, dòng trong cùng chạy bao nhiêu lần? A: hai vòng n nối tiếp nhau. B: một vòng n, bên trong là <code>for (j = 1; j &lt; n; j = j * 2)</code>. C: một vòng n, bên trong là vòng 5 lần. Nói cả Big-O.')} ${goi(t, t('For B, write down the values of j: 1, 2, 4, 8, … How many are below 1000?', 'Với B, viết ra các giá trị của j: 1, 2, 4, 8, … Có bao nhiêu số nhỏ hơn 1000?'))} ${giai(t, `${jv(en, 'bigo/bt')}\n${p(t('A is O(n), B is O(n log n), C is O(n).', 'A là O(n), B là O(n log n), C là O(n).'))}`)}`,
    `${t('Search for 1 (not in the array) with both methods above. Guess the number of looks before you run it.', 'Tìm số 1 (không có trong mảng) bằng cả hai cách ở trên. Đoán số lần nhìn trước khi chạy.')} ${goi(t, t('Binary search always goes left here: middle 7, then 3, then 1, then 0.', 'Tìm nhị phân ở đây luôn rẽ trái: giữa là 7, rồi 3, rồi 1, rồi 0.'))}`,
    `${t('A method takes 2 seconds for n = 10,000 and is O(n²). About how long for n = 50,000?', 'Một hàm O(n²) chạy 2 giây với n = 10.000. Với n = 50.000 thì khoảng bao lâu?')} ${goi(t, t('n is 5 times as big. What does n² do?', 'n lớn gấp 5. Vậy n² lớn gấp mấy?'))} ${giai(t, p(t('5² = 25 times as long, so about 50 seconds.', '5² = 25 lần, tức khoảng 50 giây.')))}`,
    `${t('Write a method that says whether two unsorted arrays of n numbers have a common number. First in O(n²), then in O(n) on average.', 'Viết hàm cho biết hai mảng chưa sắp, mỗi mảng n số, có số nào chung không. Lần đầu O(n²), lần sau O(n) trung bình.')} ${goi(t, t('Put the first array in a HashSet, then walk the second array once.', 'Bỏ mảng thứ nhất vào HashSet, rồi đi qua mảng thứ hai một lượt.'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 1.1 Mảng ───────────── */
const mang = cap((en, t) => ({
  dau: mucTieu(t,
    t('Explain why reading a[i] is instant and inserting in the middle is not.', 'Giải thích vì sao đọc a[i] là tức thì, còn chèn vào giữa thì không.'),
    t('Write your own growing array, with add, insert and remove.', 'Tự viết một mảng tự lớn, có add, insert và remove.'),
    t('Use <code>ArrayList</code> correctly and avoid its three classic errors.', 'Dùng <code>ArrayList</code> đúng cách và tránh ba lỗi kinh điển.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('An <strong>array</strong> is a row of lockers standing side by side, all the same width. If locker 0 starts at metre 100 and each is 1 metre wide, locker 37 is at metre 137. No search, one small calculation. That is why <code>a[i]</code> is O(1).', '<strong>Mảng</strong> (array) là một dãy tủ đứng sát nhau, rộng bằng nhau. Tủ 0 bắt đầu ở mét thứ 100, mỗi tủ rộng 1 mét, thì tủ 37 ở mét 137. Không phải tìm, chỉ một phép tính nhỏ. Vì vậy <code>a[i]</code> là O(1).'))}
${p(t('The price: the lockers must stay side by side. To put something new between locker 1 and 2, everything from 2 on has to move one place. And when the row is full, there is no room to add a locker at the end: you must get a longer row and move everything.', 'Cái giá phải trả: các tủ luôn phải đứng sát nhau. Muốn đặt thêm đồ vào giữa tủ 1 và 2, mọi thứ từ tủ 2 trở đi phải dời một ô. Và khi dãy đã đầy thì không nối thêm tủ được: phải lấy một dãy dài hơn rồi chuyển hết đồ sang.'))}
${bang([t('Word', 'Từ'), t('Plain meaning', 'Nghĩa dễ hiểu')], [
    [t('index', 'chỉ số (index)'), t('the number of a box; the first is 0, the last is length − 1', 'số thứ tự của ô; ô đầu là 0, ô cuối là length − 1')],
    [t('size', 'kích thước (size)'), t('how many boxes hold real data', 'bao nhiêu ô đang chứa dữ liệu thật')],
    [t('capacity', 'dung lượng (capacity)'), t('how many boxes exist; size ≤ capacity', 'có tất cả bao nhiêu ô; size ≤ capacity')],
    [t('dynamic array', 'mảng động (dynamic array)'), t('an array that swaps itself for a longer one when it is full', 'mảng tự đổi sang mảng dài hơn khi đầy')],
  ])}
<h3>${t('Write it yourself', 'Tự viết một mảng động')}</h3>
${p(t('This class does what <code>ArrayList</code> does, for <code>int</code> only. It prints its boxes after every step.', 'Lớp này làm việc như <code>ArrayList</code>, nhưng chỉ cho <code>int</code>. Sau mỗi bước nó in ra toàn bộ các ô.'))}
${jv(en, 'mang/xay')}
<h3>${t('Read the output line by line', 'Đọc kết quả từng dòng')}</h3>
${ol(
    t('<code>add 5</code>, <code>add 7</code>, <code>add 8</code>: each number goes into the next free box. Nothing else moves. O(1).', '<code>add 5</code>, <code>add 7</code>, <code>add 8</code>: mỗi số vào ô trống kế tiếp. Không ô nào khác phải dời. O(1).'),
    t('<code>insert(1,9)</code>: the loop starts <em>from the right</em>. First 8 moves from box 2 to box 3, then 7 moves from box 1 to box 2. The two "shift" lines show this. Only now is box 1 free for 9.', '<code>insert(1,9)</code>: vòng lặp bắt đầu <em>từ bên phải</em>. Trước hết 8 dời từ ô 2 sang ô 3, rồi 7 dời từ ô 1 sang ô 2. Hai dòng "shift" cho thấy điều đó. Tới lúc này ô 1 mới trống để đặt 9.'),
    t('<code>add 6</code>: the array is full (size 4, capacity 4). <code>grow</code> makes a new array of 8 boxes and copies four numbers. Then 6 goes in.', '<code>add 6</code>: mảng đã đầy (size 4, capacity 4). <code>grow</code> tạo mảng mới 8 ô và chép bốn số sang. Sau đó mới đặt 6.'),
    t('<code>removeAt(0)</code>: this time the loop goes <em>from the left</em>; every number moves one box to the left.', '<code>removeAt(0)</code>: lần này vòng lặp đi <em>từ bên trái</em>; mọi số dời sang trái một ô.'))}
${p(t('What if you shift from the left when inserting? 7 would overwrite 8 before 8 was saved. Try it: the wrong direction is the most common bug in this exercise.', 'Nếu khi chèn mà dời từ bên trái thì sao? Số 7 sẽ đè lên số 8 trước khi 8 kịp được giữ lại. Hãy thử: dời sai chiều là lỗi hay gặp nhất của bài này.'))}
<h3>${t('Why grow by a factor and not by 10 boxes', 'Vì sao lớn theo bội số chứ không thêm 10 ô')}</h3>
${jv(en, 'mang/tang')}
${p(t('With a factor (×2 or ×1.5), 10,000 appends copy a few items per append at most. That is what "O(1) amortised" means: some appends are expensive, but the total divided by n stays small. Adding 10 boxes each time copies about 5 million items: O(n²) in total. The <code>ArrayList</code> of the JDK grows by about ×1.5, not ×2. Both work, because both are factors.', 'Khi lớn theo bội số (×2 hoặc ×1,5), 10.000 lần thêm chỉ phải chép trung bình vài phần tử cho mỗi lần. "O(1) khấu hao" (amortised) nghĩa là vậy: vài lần thêm thì đắt, nhưng tổng chia cho n vẫn nhỏ. Còn mỗi lần chỉ thêm 10 ô thì phải chép khoảng 5 triệu phần tử: tổng cộng O(n²). <code>ArrayList</code> của JDK lớn khoảng ×1,5, không phải ×2. Cả hai đều ổn, vì đều là bội số.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['get(i), set(i, x)', 'O(1)', 'O(1)', 'O(1)', t('the address is computed, not searched', 'địa chỉ được tính ra, không phải tìm')],
    [t('add at the end', 'thêm vào cuối'), 'O(1)', t('O(1) amortised', 'O(1) khấu hao'), 'O(n)', t('worst when the array is full and everything is copied', 'xấu nhất khi mảng đầy và phải chép hết')],
    [t('insert / remove at i', 'chèn / xoá tại i'), 'O(1)', 'O(n)', 'O(n)', t('at the end nothing moves; at the front everything moves', 'ở cuối thì không dời gì; ở đầu thì dời tất cả')],
    [t('search, unsorted', 'tìm, mảng chưa sắp'), 'O(1)', 'O(n)', 'O(n)', t('you must look box by box', 'phải nhìn từng ô')],
    [t('search, sorted (binary)', 'tìm nhị phân, mảng đã sắp'), 'O(1)', 'O(log n)', 'O(log n)', t('each look drops half', 'mỗi lần nhìn bỏ được một nửa')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. One step too far.</strong> An array of length 3 has indexes 0, 1, 2.', '<strong>1. Đi quá một bước.</strong> Mảng dài 3 có các chỉ số 0, 1, 2.'))}
${jv(en, 'mang/loichiso')}
${p(t('Read the message: index 3, length 3, line 5. Fix: <code>i &lt; a.length</code>.', 'Đọc thông báo: chỉ số 3, độ dài 3, dòng 5. Cách sửa: <code>i &lt; a.length</code>.'))}
${p(t(`<strong>2. ${c('List<int>')}.</strong> Generics hold objects, not primitive types.`, `<strong>2. ${c('List<int>')}.</strong> Generic chỉ chứa đối tượng, không chứa kiểu nguyên thuỷ.`))}
${ma(en, 'mang/loikieu')}
${kq('mang/loikieu')}
${p(t(`Write ${c('List<Integer>')}. Java converts between <code>int</code> and <code>Integer</code> for you.`, `Hãy viết ${c('List<Integer>')}. Java tự đổi giữa <code>int</code> và <code>Integer</code>.`))}
${p(t('<strong>3. Removing while walking.</strong>', '<strong>3. Vừa đi vừa xoá.</strong>'))}
${jv(en, 'mang/loixoa')}
${p(t('The for-each loop notices that the list changed under its feet and stops. Use <code>removeIf</code>. The next program also shows the trap of <code>remove(1)</code>: an <code>int</code> is an index, an object is a value.', 'Vòng for-each nhận ra danh sách bị sửa trong lúc nó đang đi, nên dừng lại. Hãy dùng <code>removeIf</code>. Chương trình sau còn cho thấy cái bẫy của <code>remove(1)</code>: truyền <code>int</code> là chỉ số, truyền đối tượng là giá trị.'))}
${jv(en, 'mang/suaxoa')}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${ul(
    t('<strong>Rows from the database.</strong> A repository method that returns many rows gives you a <code>List</code>, in practice an <code>ArrayList</code>. You read it from start to end and turn it into JSON. Arrays are perfect for that: add at the end, read in order.', '<strong>Các dòng từ cơ sở dữ liệu.</strong> Hàm repository trả về nhiều dòng cho bạn một <code>List</code>, trên thực tế là <code>ArrayList</code>. Bạn đọc từ đầu tới cuối rồi đổi thành JSON. Mảng rất hợp việc này: thêm ở cuối, đọc theo thứ tự.'),
    t('<strong>Sending in batches.</strong> 10,000 rows to insert: cut the list with <code>subList(from, to)</code> and send 500 at a time.', '<strong>Gửi theo lô.</strong> Có 10.000 dòng cần ghi: cắt danh sách bằng <code>subList(from, to)</code> và gửi mỗi lần 500 dòng.'),
    t('<strong>Reading a file or a request body.</strong> Data arrives in a <code>byte[]</code> buffer of fixed size.', '<strong>Đọc tệp hoặc thân yêu cầu.</strong> Dữ liệu được đọc vào một bộ đệm <code>byte[]</code> cỡ cố định.'),
    t('<strong>What to avoid.</strong> <code>list.remove(0)</code> in a loop moves everything each time. If you take from the front, use <code>ArrayDeque</code> (lesson 2.1).', '<strong>Điều cần tránh.</strong> <code>list.remove(0)</code> trong vòng lặp dời cả danh sách mỗi lần. Nếu cần lấy từ đầu, dùng <code>ArrayDeque</code> (bài 2.1).'))}
${p(t(`<strong>Your own class or the JDK?</strong> At work, always <code>ArrayList</code>. It is tested, generic and fast. If you know the size, write ${c('new ArrayList<>(10000)')} and no copying happens. Write your own only to learn, or when an exam asks for it.`, `<strong>Tự viết hay dùng JDK?</strong> Đi làm thì luôn dùng <code>ArrayList</code>. Nó đã được kiểm thử kỹ, dùng được cho mọi kiểu và nhanh. Nếu biết trước số phần tử, viết ${c('new ArrayList<>(10000)')} thì không phải chép lần nào. Chỉ tự viết để học, hoặc khi đề thi yêu cầu.`))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('Add a method <code>indexOf(int x)</code> to MyArrayList. It returns −1 when x is not there.', 'Thêm hàm <code>indexOf(int x)</code> vào MyArrayList. Trả về −1 khi không có x.')} ${goi(t, t('Loop to <code>size</code>, not to <code>data.length</code>. Otherwise you find zeros that nobody added.', 'Lặp tới <code>size</code>, không phải tới <code>data.length</code>. Nếu không, bạn sẽ tìm thấy những số 0 không ai thêm vào.'))}`,
    `${t('Reverse an array in place, without a second array.', 'Đảo ngược một mảng ngay tại chỗ, không dùng mảng thứ hai.')} ${goi(t, t('Swap the first and the last, then step inwards. Stop when the two indexes meet.', 'Đổi chỗ số đầu và số cuối, rồi tiến dần vào trong. Dừng khi hai chỉ số gặp nhau.'))}`,
    `${t('Move all zeros to the end and keep the order of the other numbers: [0, 3, 0, 5, 8] becomes [3, 5, 8, 0, 0]. One loop only.', 'Dồn mọi số 0 về cuối, giữ nguyên thứ tự các số khác: [0, 3, 0, 5, 8] thành [3, 5, 8, 0, 0]. Chỉ một vòng lặp.')} ${goi(t, t('Keep a second index, <code>write</code>: the next place for a number that is not 0.', 'Giữ thêm một chỉ số <code>write</code>: chỗ kế tiếp dành cho một số khác 0.'))} ${giai(t, jv(en, 'mang/bt'))}`,
    `${t('Make MyArrayList generic, so that it can hold String.', 'Đổi MyArrayList thành generic để chứa được String.')} ${goi(t, t(`Java does not allow ${c('new T[4]')}. Use <code>(T[]) new Object[4]</code>, and in <code>removeAt</code> set the free box to <code>null</code>, not 0.`, `Java không cho viết ${c('new T[4]')}. Hãy dùng <code>(T[]) new Object[4]</code>, và trong <code>removeAt</code> gán ô vừa trống bằng <code>null</code> chứ không phải 0.`))}`,
    `${t('<strong>For your LabFlow project.</strong> The page "equipment list" shows 20 items per page. Decide which part of the work the database should do and which part your Java list should do.', '<strong>Cho dự án LabFlow của bạn.</strong> Trang "danh sách thiết bị" hiện 20 thiết bị mỗi trang. Hãy quyết định phần nào để cơ sở dữ liệu làm, phần nào để danh sách trong Java làm.')} ${goi(t, t('How many rows travel over the network if you load all of them and then call <code>subList</code>?', 'Nếu bạn lấy hết các dòng về rồi mới gọi <code>subList</code>, có bao nhiêu dòng phải đi qua mạng?'))}`)}
${ghiChu(t)}`,
}));

/* ───────────── 1.2 Danh sách liên kết ───────────── */
const linkedList = cap((en, t) => ({
  dau: mucTieu(t,
    t('Draw a linked list and say what <code>next</code> holds.', 'Vẽ được một danh sách liên kết và nói <code>next</code> chứa gì.'),
    t('Insert, delete and reverse without losing a node.', 'Chèn, xoá và đảo ngược mà không làm mất nút nào.'),
    t('Know the three kinds: singly, doubly, circular, and when an array is the better choice.', 'Biết ba loại: đơn, đôi, vòng, và biết khi nào mảng là lựa chọn tốt hơn.')),
  than: `<h3>${t('The idea in everyday words', 'Hiểu bằng lời thường')}</h3>
${p(t('Think of a treasure hunt. Each paper has a message and tells you where the next paper is. The papers can lie anywhere in the city. To add one, you change a single address. But to read paper number 10, you must visit the first nine.', 'Hãy nghĩ tới trò chơi truy tìm kho báu. Mỗi mảnh giấy có một lời nhắn và cho biết mảnh kế tiếp nằm ở đâu. Các mảnh giấy có thể nằm bất cứ đâu trong thành phố. Muốn thêm một mảnh, chỉ cần sửa một địa chỉ. Nhưng muốn đọc mảnh số 10, bạn phải đi qua chín mảnh trước.'))}
${p(t('In Java, each paper is an object called a <strong>node</strong>. Its field <code>next</code> holds the address (a <strong>reference</strong>) of the next node. The last node has <code>next = null</code>. The variable <code>head</code> holds the address of the first node. If you lose <code>head</code>, you lose the whole list.', 'Trong Java, mỗi mảnh giấy là một đối tượng gọi là <strong>nút</strong> (node). Trường <code>next</code> giữ địa chỉ, tức <strong>tham chiếu</strong> (reference), của nút kế tiếp. Nút cuối có <code>next = null</code>. Biến <code>head</code> giữ địa chỉ của nút đầu. Mất <code>head</code> là mất cả danh sách.'))}
${p(t('One sentence to remember: <code>p = p.next</code> means "walk one step". <code>p.next = q</code> means "change an arrow". The first never changes the list, the second always does.', 'Một câu cần nhớ: <code>p = p.next</code> nghĩa là "đi một bước". <code>p.next = q</code> nghĩa là "đổi một mũi tên". Câu đầu không bao giờ làm đổi danh sách, câu sau thì có.'))}
<h3>${t('The full program', 'Chương trình đầy đủ')}</h3>
${jv(en, 'lk/xay')}
<h3>${t('Read the output line by line', 'Đọc kết quả từng dòng')}</h3>
${ol(
    t('<code>addLast 7</code> on an empty list: head and tail both become node 7. This special case needs its own line of code.', '<code>addLast 7</code> khi danh sách rỗng: head và tail cùng là nút 7. Trường hợp đặc biệt này cần một dòng code riêng.'),
    t('<code>addFirst 4</code>: the new node first points at 7, then head moves to 4. No other node is touched.', '<code>addFirst 4</code>: nút mới trỏ tới 7 trước, rồi head mới chuyển sang 4. Không nút nào khác bị đụng tới.'),
    t('<code>insertAfter 7,3</code>: walk to node 7. The new node 3 first points at 9, then 7 points at 3. Order matters: see mistake 2 below.', '<code>insertAfter 7,3</code>: đi tới nút 7. Nút mới 3 trỏ tới 9 trước, rồi 7 mới trỏ tới 3. Thứ tự rất quan trọng: xem lỗi 2 bên dưới.'),
    t('<code>remove 4</code>: 4 is the head, so there is no node before it. We only move head.', '<code>remove 4</code>: 4 là nút đầu, không có nút nào đứng trước. Ta chỉ cần dời head.'),
    t('<code>remove 9</code>: 9 is the tail. The node before it (3) becomes the new tail. If you forget this, the next <code>addLast</code> hangs its node on a removed node.', '<code>remove 9</code>: 9 là nút cuối. Nút đứng trước nó (3) trở thành tail mới. Quên bước này thì lần <code>addLast</code> sau sẽ gắn nút mới vào một nút đã bị xoá.'),
    t('<code>reverse</code>: each round takes the first node of "left", turns its arrow back, and puts it in front of "done". After three rounds "left" is empty and "done" is the answer.', '<code>reverse</code>: mỗi vòng lấy nút đầu của phần "left", quay mũi tên của nó lại, rồi đặt lên đầu phần "done". Sau ba vòng, "left" rỗng và "done" là kết quả.'))}
<h3>${t('Doubly and circular lists', 'Danh sách đôi và danh sách vòng')}</h3>
${p(t('A <strong>doubly</strong> linked list also keeps <code>prev</code>. So you can remove a node when you hold only that node. In a singly linked list you also need the node before it, and finding that one means walking. In a <strong>circular</strong> list the last node points to the first, so you can go round for ever.', 'Danh sách <strong>đôi</strong> (doubly) giữ thêm <code>prev</code>. Nhờ vậy bạn xoá được một nút khi chỉ cầm chính nút đó. Ở danh sách đơn, bạn còn cần nút đứng trước nó, mà muốn tìm nút đó thì phải đi từ đầu. Ở danh sách <strong>vòng</strong> (circular), nút cuối trỏ về nút đầu, nên có thể đi vòng mãi.'))}
${jv(en, 'lk/doi')}
${p(t('A loop over a circular list must not wait for <code>null</code>. Stop when you are back at the start node, or count the steps.', 'Vòng lặp trên danh sách vòng không được chờ gặp <code>null</code>. Hãy dừng khi quay lại nút bắt đầu, hoặc đếm số bước.'))}
<h3>${t('Cost', 'Chi phí')}</h3>
${chiPhi(t, [
    ['addFirst', 'O(1)', 'O(1)', 'O(1)', t('two arrows change, whatever the length', 'chỉ đổi hai mũi tên, dài bao nhiêu cũng vậy')],
    [t('addLast with tail', 'addLast có tail'), 'O(1)', 'O(1)', 'O(1)', t('tail tells us where the end is; without tail it is O(n)', 'tail cho biết cuối ở đâu; không có tail thì là O(n)')],
    [t('get by position', 'lấy theo vị trí'), 'O(1)', 'O(n)', 'O(n)', t('you walk from the head', 'phải đi từ đầu')],
    [t('search for a value', 'tìm một giá trị'), 'O(1)', 'O(n)', 'O(n)', t('the value can be last or absent', 'giá trị có thể ở cuối hoặc không có')],
    [t('insert after a node you hold', 'chèn sau nút đang cầm'), 'O(1)', 'O(1)', 'O(1)', t('no walking, no shifting', 'không phải đi, không phải dời')],
    [t('remove by value', 'xoá theo giá trị'), 'O(1)', 'O(n)', 'O(n)', t('removing is O(1), finding is O(n)', 'xoá thì O(1), nhưng tìm thì O(n)')],
  ])}
<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${p(t('<strong>1. Forgetting the empty list.</strong>', '<strong>1. Quên trường hợp danh sách rỗng.</strong>'))}
${jv(en, 'lk/loinull')}
${p(t('The message says exactly what is null: <code>head</code>. (Before JDK 14 the message has no explanation, only the line number.) Test every method on three lists: empty, one node, many nodes.', 'Thông báo nói đúng thứ đang null: <code>head</code>. (Trước JDK 14, thông báo không có lời giải thích, chỉ có số dòng.) Hãy thử mỗi hàm trên ba danh sách: rỗng, một nút, nhiều nút.'))}
${p(t('<strong>2. Changing the arrows in the wrong order.</strong> No error appears, but the list bites its own tail:', '<strong>2. Đổi mũi tên sai thứ tự.</strong> Không có lỗi nào hiện ra, nhưng danh sách tự quay vòng vào chính nó:'))}
${jv(en, 'lk/loithutu')}
${p(t('Node 2 is gone, and a normal <code>while (cur != null)</code> would never end. Rule: connect the <em>new</em> node first, then change the old one.', 'Nút 2 đã mất, và vòng <code>while (cur != null)</code> bình thường sẽ chạy mãi. Quy tắc: nối nút <em>mới</em> trước, rồi mới sửa nút cũ.'))}
${p(t('<strong>3. Walking with <code>head</code> itself.</strong> In mistake 1, <code>head = head.next</code> also destroys the list. Use another variable: <code>Node p = head;</code>.', '<strong>3. Dùng chính <code>head</code> để đi.</strong> Ở lỗi 1, câu <code>head = head.next</code> còn làm mất danh sách. Hãy dùng biến khác: <code>Node p = head;</code>.'))}
<h3>${t('Where it is used in backend work', 'Dùng ở đâu trong backend')}</h3>
${p(t('You will rarely write a linked list at work, but you use it every day inside other classes.', 'Đi làm bạn hiếm khi tự viết danh sách liên kết, nhưng ngày nào cũng dùng nó bên trong các lớp khác.'))}
${ul(
    t('<strong>Small cache that forgets the oldest.</strong> An LRU cache (least recently used) is a hash map plus a doubly linked list: the map finds the entry, the list keeps the order of use. The JDK already has it, <code>LinkedHashMap</code>:', '<strong>Bộ nhớ đệm nhỏ, tự quên mục cũ nhất.</strong> Cache kiểu LRU (least recently used, lâu nhất không dùng thì bỏ) là một bảng băm cộng một danh sách liên kết đôi: bảng băm tìm ra mục, danh sách giữ thứ tự dùng. JDK có sẵn, đó là <code>LinkedHashMap</code>:'))}
${jv(en, 'lk/lru')}
${ul(
    t('<strong>Buckets of a hash table.</strong> Entries with the same address hang in a small linked list (lesson 7.1).', '<strong>Các ngăn của bảng băm.</strong> Những mục trùng địa chỉ được nối thành một danh sách liên kết ngắn (bài 7.1).'),
    t('<strong>Taking turns.</strong> Sending requests to servers A, B, C, A, B, C… (round robin) is a walk on a circle. In practice an array and <code>i % n</code> do the same job more simply.', '<strong>Chia lượt.</strong> Gửi yêu cầu lần lượt tới máy A, B, C, A, B, C… (round robin) chính là đi trên một vòng tròn. Trên thực tế, một mảng và <code>i % n</code> làm được việc đó đơn giản hơn.'))}
${p(t('<strong>Your own class or the JDK?</strong> Use <code>ArrayList</code> for a list and <code>ArrayDeque</code> for a queue. <code>java.util.LinkedList</code> exists, but each item needs an extra node object and <code>get(i)</code> walks, so it is seldom the best choice. The <code>LinkedHashMap</code> above is not safe when several threads use it at once; on a server use a cache library.', '<strong>Tự viết hay dùng JDK?</strong> Cần danh sách thì dùng <code>ArrayList</code>, cần hàng đợi thì dùng <code>ArrayDeque</code>. <code>java.util.LinkedList</code> có sẵn, nhưng mỗi phần tử tốn thêm một đối tượng nút và <code>get(i)</code> phải đi bộ, nên hiếm khi là lựa chọn tốt nhất. <code>LinkedHashMap</code> ở trên không an toàn khi nhiều luồng (thread) dùng cùng lúc; trên máy chủ hãy dùng thư viện cache.'))}
<h3>${t('Exercises', 'Bài tập')}</h3>
${ol(
    `${t('Write <code>int length()</code> for MyLinkedList.', 'Viết <code>int length()</code> cho MyLinkedList.')} ${goi(t, t('Start with <code>Node p = head</code> and count until p is null. An empty list must give 0.', 'Bắt đầu từ <code>Node p = head</code> và đếm tới khi p là null. Danh sách rỗng phải cho 0.'))}`,
    `${t('Find the middle node in one walk, without counting first. For four nodes return the third.', 'Tìm nút ở giữa chỉ bằng một lượt đi, không đếm trước. Với bốn nút thì trả về nút thứ ba.')} ${goi(t, t('Two walkers: one makes one step, the other makes two. Where is the slow one when the fast one arrives?', 'Cho hai người cùng đi: một người bước một, một người bước hai. Khi người nhanh tới nơi thì người chậm đang ở đâu?'))} ${giai(t, jv(en, 'lk/bt'))}`,
    `${t('Insert a number into a sorted list so that it stays sorted.', 'Chèn một số vào danh sách đã sắp sao cho vẫn đúng thứ tự.')} ${goi(t, t('Stop at the last node that is still smaller than the new number. The case "smaller than head" is addFirst.', 'Dừng ở nút cuối cùng còn nhỏ hơn số mới. Trường hợp "nhỏ hơn cả head" chính là addFirst.'))}`,
    `${t('Tell whether a list contains a circle.', 'Cho biết một danh sách có bị quay vòng hay không.')} ${goi(t, t('Use the two walkers of exercise 2 again. In a circle the fast one meets the slow one.', 'Dùng lại hai người đi của bài 2. Nếu có vòng, người nhanh sẽ gặp người chậm.'))}`)}
${p(t(`Next: ${bai('csd201-doubly-sentinel', '1.3')} removes the special cases with sentinel nodes, and ${bai('csd201-java-list-api', '1.4')} compares ArrayList and LinkedList.`, `Tiếp theo: bài ${bai('csd201-doubly-sentinel', '1.3')} bỏ các trường hợp đặc biệt bằng nút lính canh, và bài ${bai('csd201-java-list-api', '1.4')} so ArrayList với LinkedList.`))}
${ghiChu(t)}`,
}));

export default { gioiThieu, dieuKien, caiDat, bigO, mang, linkedList };
