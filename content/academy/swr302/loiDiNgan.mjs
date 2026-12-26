/**
 * SWR302 · A.11 — Lối đi ngắn cho đồ án (26/12/2026): Vision & Scope → use case → business rule → SRS → tiêu chí chấp nhận.
 * Ví dụ "cho mượn sách" trùng với SWP391 R.3 (mã chạy thật ở đó): đổi luật ở đây thì đổi cả bên kia.
 */
import { bi } from './_slides.mjs';

const swr = (s, c) => `<a href="/courses/software-requirements/learn?lessonSlug=${s}">${c}</a>`;
const swp = (s, c) => `<a href="/courses/software-development-project/learn?lessonSlug=${s}">${c}</a>`;
const bang = (dau, hang) => `<div class="table-wrap"><table>
<thead><tr>${dau.map((x) => `<th>${x}</th>`).join('')}</tr></thead>
<tbody>
${hang.map((h) => `<tr>${h.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('\n')}
</tbody>
</table></div>`;
const ds = (m, the = 'ul') => `<${the}>\n${m.map((x) => `<li>${x}</li>`).join('\n')}\n</${the}>`;
const mau = (s) => `<pre><code class="language-text">${s.trim().replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;')}</code></pre>`;

const VS = { en: `
VISION & SCOPE - Faculty library lending                       version 0.1

Problem     Loans are written in a paper book. On 12 Oct the librarian could not
            say who had 7 of 40 missing books.          <- a fact, with its source
Vision      For librarians who lend books at the desk, the system records each
            loan in seconds and always shows who has which book.
Goal BO-1   Books nobody can trace: from 7 of 40 today to 0, one term after release.

In scope    FE-1  manage members and books
            FE-2  lend and return books
            FE-3  list of open and overdue loans
Out         buying books, e-books, online payment of fines
Assumption  every member has a member code (to be confirmed by the librarian)`,
vi: `
VISION & SCOPE - Mượn trả sách thư viện khoa                   bản 0.1

Vấn đề      Lượt mượn ghi trong sổ giấy. Ngày 12/10, thủ thư không biết ai đang
            giữ 7 trong 40 cuốn bị thiếu.               <- sự thật, có nguồn
Tầm nhìn    Dành cho thủ thư cho mượn sách tại quầy: hệ thống ghi mỗi lượt mượn
            trong vài giây và luôn cho biết ai đang giữ cuốn nào.
Mục tiêu    BO-1  Số sách không rõ ai giữ: từ 7/40 hiện nay xuống 0, sau một kỳ.

Trong phạm vi   FE-1  quản lý bạn đọc và sách
                FE-2  cho mượn và nhận trả sách
                FE-3  danh sách đang mượn và quá hạn
Ngoài           mua sách, sách điện tử, thu tiền phạt trực tuyến
Giả định        bạn đọc nào cũng có mã (chờ thủ thư xác nhận)` };

const UC = { en: `
UC-05  Lend a book                                             realises FE-2
Actor          Librarian
Trigger        A member brings a book to the desk
Precondition   The librarian is signed in
Normal flow    1. The librarian enters the member code and chooses the book.
               2. The system checks the member and the book.          BR-01 BR-03 BR-04
               3. The system records the loan and its due date.       BR-02
               4. The system shows the member's name, the book and the due date.
Exceptions     2a. Unknown member code: the system says so. Nothing is saved.
               2b. A rule refuses: the system names the reason. Nothing is saved.
Postcondition  One loan exists and one copy fewer is available,
               or nothing has changed.`,
vi: `
UC-05  Cho mượn sách                                           thực hiện FE-2
Tác nhân         Thủ thư
Khởi động        Bạn đọc mang sách tới quầy
Điều kiện trước  Thủ thư đã đăng nhập
Luồng chính      1. Thủ thư nhập mã bạn đọc và chọn sách.
                 2. Hệ thống kiểm tra bạn đọc và sách.               BR-01 BR-03 BR-04
                 3. Hệ thống ghi lượt mượn và hạn trả.                BR-02
                 4. Hệ thống hiện tên bạn đọc, tên sách và hạn trả.
Ngoại lệ         2a. Không có mã bạn đọc: hệ thống báo. Không lưu gì.
                 2b. Bị một luật từ chối: hệ thống nói rõ lý do. Không lưu gì.
Điều kiện sau    Có thêm một lượt mượn và số bản còn lại giảm một,
                 hoặc không có gì thay đổi.` };

const SRS = { en: `
3.2 Lending                               Priority: High     Source: UC-05

LEND-1  The system shall record a loan with the member, the book and the date.
LEND-2  The system shall set the due date according to BR-02.
LEND-3  The system shall refuse a loan that breaks BR-01, BR-03 or BR-04,
        and shall show which condition was not met.
LEND-4  When a loan is refused, the system shall keep the data the librarian typed.
LEND-5  When two librarians lend the last copy at the same moment,
        the system shall record exactly one loan.

QA-1    With 10,000 loans in the database, 95% of loan requests
        shall be answered within 1 second.`,
vi: `
3.2 Cho mượn sách                         Ưu tiên: Cao       Nguồn: UC-05

LEND-1  Hệ thống phải ghi lượt mượn gồm bạn đọc, sách và ngày mượn.
LEND-2  Hệ thống phải đặt hạn trả theo BR-02.
LEND-3  Hệ thống phải từ chối lượt mượn vi phạm BR-01, BR-03 hoặc BR-04,
        và cho biết điều kiện nào chưa đạt.
LEND-4  Khi từ chối, hệ thống phải giữ nguyên dữ liệu thủ thư đã nhập.
LEND-5  Khi hai thủ thư cùng cho mượn bản cuối cùng,
        hệ thống phải ghi đúng một lượt mượn.

QA-1    Với 10.000 lượt mượn trong cơ sở dữ liệu, 95% yêu cầu cho mượn
        phải được trả lời trong 1 giây.` };

const AC = { en: `
AC-1  (BR-01, below the limit)
  Given a member who holds 2 books, none overdue
  When  the librarian lends one more book that is available
  Then  the loan is saved and the member holds 3 books

AC-2  (BR-01, at the limit)
  Given a member who holds 3 books
  When  the librarian lends one more
  Then  the loan is refused, the reason is shown, and the number of copies stays the same

AC-3  (BR-04, boundary)
  Given a member whose only book is due today
  When  the librarian lends another book
  Then  the loan is saved, because a book is overdue only from tomorrow`,
vi: `
AC-1  (BR-01, dưới giới hạn)
  Cho    bạn đọc đang giữ 2 cuốn, không cuốn nào quá hạn
  Khi    thủ thư cho mượn thêm một cuốn đang còn
  Thì    lượt mượn được lưu và bạn đọc giữ 3 cuốn

AC-2  (BR-01, chạm giới hạn)
  Cho    bạn đọc đang giữ 3 cuốn
  Khi    thủ thư cho mượn thêm một cuốn
  Thì    hệ thống từ chối, hiện lý do, và số bản còn lại không đổi

AC-3  (BR-04, đúng biên)
  Cho    bạn đọc có một cuốn duy nhất tới hạn hôm nay
  Khi    thủ thư cho mượn thêm một cuốn
  Thì    lượt mượn được lưu, vì phải tới ngày mai cuốn đó mới tính là quá hạn` };

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  const k = en ? 'en' : 'vi';
  return `<span class="eyebrow">${t('Group Assignment · A.11 · For your project', 'Assignment nhóm · A.11 · Dành cho đồ án')}</span>
<h2>${t('The short path: five small documents for one project', 'Lối đi ngắn: năm tài liệu nhỏ cho một đồ án')}</h2>
<p class="lead">${t(
    'This course is long. When you start a project such as SWP391, you need the shortest path that still gives good requirements. Here it is: five steps, one short template for each, all filled in with the same small example.',
    'Khóa này dài. Khi bắt đầu một đồ án như SWP391, bạn cần con đường ngắn nhất mà yêu cầu vẫn tốt. Đây là con đường đó: năm bước, mỗi bước một mẫu ngắn, tất cả điền sẵn cho cùng một ví dụ nhỏ.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Know which document answers which question, and in which order to write them.', 'Biết tài liệu nào trả lời câu hỏi nào, và viết theo thứ tự nào.'),
    t('Write the first version of all five for one function in one evening.', 'Viết bản đầu của cả năm cho một chức năng trong một buổi tối.'),
    t('Follow one rule from the first page to the test.', 'Lần theo được một luật từ trang đầu tới ca kiểm thử.'),
  ])}
${bang([t('Step', 'Bước'), t('Question it answers', 'Câu hỏi nó trả lời'), t('Length for a first version', 'Độ dài bản đầu')], [
    ['1. Vision &amp; Scope', t('Why do we build this, and what do we leave out?', 'Vì sao làm, và bỏ qua những gì?'), t('1 page', '1 trang')],
    ['2. Use case', t('Who does what with the system, step by step?', 'Ai làm gì với hệ thống, từng bước ra sao?'), t('half a page each', 'nửa trang mỗi cái')],
    ['3. Business rule', t('Which rules of the business must always hold?', 'Luật nào của nghiệp vụ luôn phải đúng?'), t('1 table', '1 bảng')],
    ['4. SRS', t('What exactly shall the system do?', 'Chính xác thì hệ thống phải làm gì?'), t('5 to 8 sentences per function', '5 tới 8 câu mỗi chức năng')],
    [t('5. Acceptance criteria', '5. Tiêu chí chấp nhận'), t('How do we know it is done?', 'Làm sao biết là đã xong?'), t('2 to 4 per rule', '2 tới 4 cái mỗi luật')],
  ])}
<p>${t('Example used below: a small faculty library that lends books at a desk. The people and numbers are invented for the lesson.', 'Ví dụ dùng bên dưới: thư viện nhỏ của khoa, cho mượn sách tại quầy. Người và con số trong ví dụ là giả định cho bài học.')}</p>

<h2>${t('Step 1. Vision &amp; Scope', 'Bước 1. Vision &amp; Scope')}</h2>
<p>${t('Write the problem as a fact, not as a feeling. Give the goal a number and a date. The most useful line is "Out": it protects your team when someone asks for more in week 6.', 'Viết vấn đề bằng một sự thật, không bằng cảm nhận. Mục tiêu phải có con số và thời hạn. Dòng có ích nhất là "Ngoài": nó bảo vệ nhóm khi có người đòi thêm ở tuần 6.')}</p>
${mau(VS[k])}
<p><strong>${t('Check', 'Tự soát')}</strong>: ${t('can a stranger tell in one minute what you will not build?', 'một người lạ đọc một phút có biết nhóm sẽ không làm gì không?')}</p>
<p>${t('Learn more', 'Học kỹ')}: ${swr('swr302-5v-1-ch5-business-req-vision', '5V.1')}, ${swr('swr302-5v-2-ch5-scope-context', '5V.2')}, ${swr('swr302-assignment-huong-dan-1-2', 'A.6')}, ${t('context diagram', 'sơ đồ ngữ cảnh')} ${swr('swr302-lab-context-diagram', 'L.2')}.</p>

<h2>${t('Step 2. Use case', 'Bước 2. Use case')}</h2>
<p>${t('Take one feature and tell the story of one successful visit. Then ask at every step: what can go wrong here? Name a rule by its number; do not copy its text into the flow.', 'Lấy một tính năng và kể một lần dùng thành công. Sau đó ở mỗi bước hãy hỏi: chỗ này có thể hỏng thế nào? Nhắc luật bằng số hiệu, đừng chép nội dung luật vào luồng.')}</p>
${mau(UC[k])}
<p><strong>${t('Check', 'Tự soát')}</strong>: ${t('is there at least one exception? Does the postcondition also say what happens after a refusal?', 'có ít nhất một ngoại lệ chưa? Điều kiện sau có nói cả trường hợp bị từ chối không?')}</p>
<p>${t('Learn more', 'Học kỹ')}: ${swr('swr302-4-1-use-case-user-story', '4.1')}, ${swr('swr302-4-4-ch8-anatomy', '4.4')}, ${t('full template', 'mẫu đầy đủ')} ${swr('swr302-4-6-ch8-template', '4.6')}.</p>

<h2>${t('Step 3. Business rules', 'Bước 3. Luật nghiệp vụ')}</h2>
<p>${t('A business rule is true even without software: the paper book had it too. Give each rule a number, a type and a source. Then every other document can point at the number.', 'Luật nghiệp vụ đúng cả khi không có phần mềm: hồi dùng sổ giấy cũng đã có nó. Mỗi luật có số hiệu, loại và nguồn. Các tài liệu khác chỉ cần trỏ tới số hiệu.')}</p>
${bang(['ID', t('Rule', 'Luật'), t('Type', 'Loại'), t('Source', 'Nguồn')], [
    ['BR-01', t('A member holds at most 3 books at the same time.', 'Một bạn đọc giữ tối đa 3 cuốn cùng lúc.'), 'Constraint', t('library regulation', 'nội quy thư viện')],
    ['BR-02', t('A loan is due 14 days after the day it starts.', 'Hạn trả là 14 ngày sau ngày mượn.'), 'Computation', t('library regulation', 'nội quy thư viện')],
    ['BR-03', t('A book can be lent only while at least one copy is available.', 'Chỉ cho mượn khi sách còn ít nhất một bản.'), 'Constraint', t('librarian', 'thủ thư')],
    ['BR-04', t('A member who has an overdue book cannot borrow.', 'Bạn đọc đang có sách quá hạn thì không được mượn thêm.'), 'Constraint', t('librarian', 'thủ thư')],
    ['BR-05', t('A loan is overdue when today is later than its due date and the book has not been returned.', 'Lượt mượn là quá hạn khi hôm nay đã qua hạn trả mà sách chưa trả.'), 'Inference', t('librarian', 'thủ thư')],
  ])}
<p><strong>${t('Check', 'Tự soát')}</strong>: ${t('look for the words "many", "late", "soon". Replace each with a number or a definition, as BR-05 does for "overdue".', 'tìm các từ "nhiều", "trễ", "sớm". Thay từng từ bằng con số hoặc định nghĩa, như BR-05 đã làm với chữ "quá hạn".')}</p>
<p>${t('Learn more', 'Học kỹ')}: ${t('the five types', 'năm loại luật')} ${swr('swr302-9r-1-ch9-taxonomy', '9R.1')}, ${t('from rules to requirements', 'từ luật tới yêu cầu')} ${swr('swr302-9r-3-ch9-rules-to-requirements', '9R.3')}, ${swr('swr302-assignment-huong-dan-3-5', 'A.7')}.</p>

<h2>${t('Step 4. SRS', 'Bước 4. SRS')}</h2>
<p>${t('Now say what the system shall do. One sentence is one requirement, with its own number. Write "shall". Describe what can be seen from outside, not the table or the class that does it.', 'Giờ hãy nói hệ thống phải làm gì. Mỗi câu là một yêu cầu, có số hiệu riêng. Dùng chữ "phải" (shall). Mô tả điều nhìn thấy được từ bên ngoài, không nói tới bảng hay lớp nào thực hiện.')}</p>
${mau(SRS[k])}
<p><strong>${t('Check', 'Tự soát')}</strong>: ${t('read each sentence and ask "how would I test this?" If you cannot answer, rewrite it.', 'đọc từng câu và hỏi "mình kiểm câu này thế nào?" Không trả lời được thì viết lại.')}</p>
<p>${t('Learn more', 'Học kỹ')}: ${swr('swr302-5-1-srs-ieee-830', '5.1')}, ${swr('swr302-5-5-ch11-writing', '5.5')}, ${swr('swr302-5-6-ch11-ambiguity', '5.6')}. ${t('For the exact sections your SWP391 teacher expects, use', 'Còn các mục mà giảng viên SWP391 yêu cầu thì theo')} ${swp('swp391-2-4-srs-template', t('SWP391 lesson 2.4', 'bài 2.4 của SWP391'))}.</p>

<h2>${t('Step 5. Acceptance criteria', 'Bước 5. Tiêu chí chấp nhận')}</h2>
<p>${t('One example is worth more than a paragraph. Use Given, When, Then. For a rule with a number, write one case just below the limit and one at the limit.', 'Một ví dụ cụ thể có ích hơn cả đoạn văn. Dùng Cho, Khi, Thì (Given, When, Then). Luật có con số thì viết một ca ngay dưới giới hạn và một ca chạm giới hạn.')}</p>
${mau(AC[k])}
<p><strong>${t('Check', 'Tự soát')}</strong>: ${t('could a teammate who did not write it say "pass" or "fail" without asking you?', 'một bạn không viết ra nó có tự nói được "đạt" hay "không đạt" mà không phải hỏi bạn không?')}</p>
<p>${t('Learn more', 'Học kỹ')}: ${swr('swr302-6-1-tham-dinh', '6.1')}, ${swr('swr302-6-4-ch17-testing-acceptance', '6.4')}.</p>

<h2>${t('Tie the five together', 'Nối năm bước lại')}</h2>
<p>${t('One row per rule is enough. This small table is called a traceability matrix.', 'Mỗi luật một dòng là đủ. Bảng nhỏ này gọi là ma trận truy vết (traceability matrix).')}</p>
${bang([t('Feature', 'Tính năng'), 'Use case', t('Rule', 'Luật'), t('Requirement', 'Yêu cầu'), t('Criterion', 'Tiêu chí')], [
    ['FE-2', 'UC-05', 'BR-01', 'LEND-3', 'AC-1, AC-2'],
    ['FE-2', 'UC-05', 'BR-02', 'LEND-2', t('to be written', 'chưa viết')],
    ['FE-2', 'UC-05', 'BR-03', 'LEND-3, LEND-5', t('to be written', 'chưa viết')],
    ['FE-2', 'UC-05', 'BR-04, BR-05', 'LEND-3', 'AC-3'],
  ])}
<p>${t('An empty cell is useful: it shows today\'s missing work. More in', 'Ô trống là thông tin có ích: nó cho thấy việc còn thiếu. Xem thêm')} ${swr('swr302-7-2-traceability', '7.2')}.</p>

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${bang([t('Mistake', 'Lỗi'), t('Fix', 'Cách sửa')], [
    [t('Writing the whole SRS before talking to anyone', 'Viết hết SRS rồi mới đi hỏi'), t('Finish all five steps for one function, show it, then do the next function.', 'Làm đủ năm bước cho một chức năng, đem cho xem, rồi mới sang chức năng khác.')],
    [t('The same rule written in three places with three numbers', 'Một luật viết ở ba nơi với ba con số khác nhau'), t('Text of the rule lives in one table. Everywhere else, only its ID.', 'Nội dung luật chỉ nằm trong một bảng. Nơi khác chỉ ghi số hiệu.')],
    [t('"The system must be fast and easy to use"', '"Hệ thống phải nhanh và dễ dùng"'), t('Give a number and a condition, as in QA-1.', 'Cho con số và điều kiện, như QA-1.')],
    [t('Only the happy path', 'Chỉ có luồng thành công'), t('Every step that checks something needs an exception.', 'Bước nào có kiểm tra thì bước đó phải có ngoại lệ.')],
    [t('An AI tool wrote it and nobody checked the facts', 'AI viết hộ mà không ai kiểm sự thật'), t('AI may draft the wording. Facts, numbers and rules must come from a person you asked. Mark the rest "to be confirmed".', 'AI có thể giúp viết nháp. Sự thật, con số và luật phải đến từ người bạn đã hỏi. Phần còn lại ghi "chờ xác nhận".')],
  ])}

<h2>${t('Your turn', 'Tự làm')}</h2>
${ds([
    t('Write AC-4 for BR-02 and AC-5 for BR-03.', 'Viết AC-4 cho BR-02 và AC-5 cho BR-03.')
      + `<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('BR-02: choose a start date near the end of a month, so that a wrong calculation shows. BR-03: one case with 1 copy left, one with 0.', 'BR-02: chọn ngày mượn gần cuối tháng để lộ ra nếu tính sai. BR-03: một ca còn 1 bản, một ca còn 0 bản.')}</p></details>`,
    t('Write UC-06 "Return a book" with two exceptions.', 'Viết UC-06 "Nhận trả sách" với hai ngoại lệ.')
      + `<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('What if the book was already returned? What if it is late?', 'Nếu sách đã trả rồi thì sao? Nếu trả trễ thì sao?')}</p></details>`,
    t('Do all five steps for the most important function of your own project. Stop at one page per step.', 'Làm cả năm bước cho chức năng quan trọng nhất trong đồ án của bạn. Mỗi bước không quá một trang.'),
  ], 'ol')}
<h3>${t('Check yourself', 'Tự kiểm')}</h3>
${ds([
    [t('Is "the loan table has a due_on column" a requirement?', '"Bảng loan có cột due_on" có phải là yêu cầu không?'), t('No. It is a design decision. The requirement is LEND-2.', 'Không. Đó là quyết định thiết kế. Yêu cầu là LEND-2.')],
    [t('The library changes the limit from 3 to 5. How many places in your documents change?', 'Thư viện đổi giới hạn từ 3 lên 5. Phải sửa mấy chỗ trong tài liệu?'), t('The rule table, plus the acceptance criteria that use the number. The use case and the SRS point at BR-01, so they stay.', 'Bảng luật, và các tiêu chí chấp nhận có dùng con số đó. Use case và SRS chỉ trỏ tới BR-01 nên giữ nguyên.')],
    [t('Which step would have stopped a request for online payment in week 6?', 'Bước nào giúp chặn yêu cầu thanh toán trực tuyến ở tuần 6?'), t('Step 1, the "Out" line.', 'Bước 1, dòng "Ngoài".')],
  ].map(([h, d]) => `<details><summary>${h}</summary><p>${d}</p></details>`), 'ol')}
<p>${t('What happens next: the same function becomes tables, an API, a page and tests in', 'Đi tiếp: chính chức năng này được làm thành bảng, API, trang web và test ở')} ${swp('swp391-r-3-mot-chuc-nang', t('SWP391 R.3', 'SWP391 R.3'))}. ${t('A full package of eight documents is in', 'Trọn bộ tám tài liệu nằm ở')} ${swr('swr302-assignment-bai-mau', 'A.9')}.</p>`;
};

export const A11 = {
  title: 'A.11 — The short path for a project: Vision & Scope, use case, business rules, SRS, acceptance criteria|||A.11 — Lối đi ngắn cho đồ án: Vision & Scope, use case, luật nghiệp vụ, SRS, tiêu chí chấp nhận',
  slug: 'swr302-loi-di-ngan-do-an',
  type: 'DOCUMENT',
  description: 'Năm bước, mỗi bước một mẫu ngắn điền sẵn cho cùng một ví dụ (cho mượn sách), cách tự soát, bảng truy vết, lỗi hay gặp và đường dẫn tới bài học kỹ. Dùng khi bắt đầu SWP391.',
  content: bi(than(true), than(false)),
};
