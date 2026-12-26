/** SWP391 · R.3 — chức năng "cho mượn sách" đi trọn từ yêu cầu tới test (26/12/2026). Mã và output từ dự án mẫu chạy thật (nhanhSpring-ma.mjs). */
import { java, sql, bash, js, out } from '../../courses/spring-boot/_chung.mjs';
import { L, bang, ds, mo, chu, ve, chung } from './nhanhSpring-1.mjs';
import { MA, RA } from './nhanhSpring-ma.mjs';

const B = 'backend/src/main/java/com/example/library/';
const T = 'backend/src/test/java/com/example/library/loan/';
const F = 'frontend/src/';
const tep = (p, f) => chung(`<p><code>${p}</code></p>\n${f(MA[p])}`);
const moMa = (ten, ma) => chung(mo(ten, ma));

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  return `<span class="eyebrow">${t('React + Spring Boot track · R.3', 'Nhánh React + Spring Boot · R.3')}</span>
<h2>${t('One function from requirement to test: lend a book', 'Một chức năng từ yêu cầu tới test: cho mượn sách')}</h2>
<p class="lead">${t(
    'This is the lesson to keep open while you code your first function. You follow one small function through every layer: rule, table, API, page, test. Then you build the next one, "return a book", by yourself.',
    'Đây là bài nên mở sẵn khi bạn viết chức năng đầu tiên. Bạn đi theo một chức năng nhỏ qua mọi tầng: luật, bảng, API, trang web, test. Sau đó bạn tự làm chức năng kế tiếp: trả sách.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Work in an order where each step can be checked before the next.', 'Làm theo thứ tự mà bước nào cũng kiểm được trước khi sang bước sau.'),
    t('Put each rule in the right place.', 'Đặt mỗi luật vào đúng chỗ.'),
    t('Show the user a clear message for every refusal.', 'Cho người dùng thấy thông báo rõ ràng khi bị từ chối.'),
    t('Prove it with three kinds of tests.', 'Chứng minh bằng ba loại test.'),
  ])}
<p>${t('Everything below was run: Java 21.0.9, Spring Boot 4.2.1, PostgreSQL 18.4, React 18.3.1. New to one of the layers? Read the linked lesson first, then come back.', 'Mọi thứ bên dưới đã được chạy: Java 21.0.9, Spring Boot 4.2.1, PostgreSQL 18.4, React 18.3.1. Tầng nào còn lạ thì đọc bài được dẫn trước, rồi quay lại.')}</p>
${ve(`
sequenceDiagram
  actor L as Librarian
  participant P as LoanForm (React)
  participant C as LoanController
  participant S as LoanService
  participant D as PostgreSQL
  L->>P: member code + book, Lend
  P->>C: POST /api/loans
  C->>S: lend(request)
  S->>D: lock the member, check the rules
  alt a rule says no
    S-->>P: 409 with the rule
    P-->>L: message, input kept
  else all rules pass
    S->>D: take one copy, save the loan
    C-->>P: 201 with the loan
    P-->>L: due date, list refreshed
  end`)}

<h2>${t('Step 1. What must be true', 'Bước 1. Điều gì phải đúng')}</h2>
<p>${t('Take these from your SRS. How to write them is in', 'Lấy từ SRS của bạn. Cách viết nằm ở')} <a href="/courses/software-requirements/learn?lessonSlug=swr302-loi-di-ngan-do-an">SWR302 A.11</a>.</p>
${bang([t('Rule', 'Luật'), t('Text', 'Nội dung'), t('Cases to test', 'Ca cần kiểm')], [
    ['BR-01', t('at most 3 open loans for one member', 'mỗi bạn đọc giữ tối đa 3 cuốn'), t('holds 2: allowed; holds 3: refused', 'đang giữ 2: được; đang giữ 3: từ chối')],
    ['BR-02', t('a loan is due after 14 days', 'hạn trả sau 14 ngày'), t('4 January gives 18 January', 'mượn 4/1 thì hạn 18/1')],
    ['BR-03', t('the book must have an available copy', 'sách phải còn bản'), t('0 left: refused; 1 left and two librarians: exactly one succeeds', 'còn 0: từ chối; còn 1 mà hai thủ thư cùng bấm: đúng một người được')],
    ['BR-04', t('no new loan while a book is overdue', 'đang có sách quá hạn thì không mượn thêm'), t('due yesterday: refused; due today: allowed', 'hạn hôm qua: từ chối; hạn hôm nay: được')],
  ])}

<h2>${t('Step 2. Agree on the JSON', 'Bước 2. Thống nhất JSON')}</h2>
<p>${t('Write this table before any code. The page and the back end can then be written at the same time.', 'Viết bảng này trước khi viết mã. Nhờ nó, trang web và máy chủ có thể viết song song.')}</p>
${bang([t('Call', 'Lời gọi'), t('Answer', 'Trả lời')], [
    ['<code>GET /api/books</code>', t('200, list of <code>id, title, availableCopies</code>', '200, danh sách <code>id, title, availableCopies</code>')],
    ['<code>GET /api/loans?page=0&amp;size=5</code>', t('200, <code>items, page, size, totalItems, totalPages</code>; open loans only', '200, <code>items, page, size, totalItems, totalPages</code>; chỉ lượt đang mượn')],
    ['<code>POST /api/loans</code> <code>{memberCode, bookId}</code>', t('201 with the loan', '201 kèm lượt mượn')],
    ['', t('400 with <code>errors</code> by field: the input is not complete', '400 kèm <code>errors</code> theo từng ô: dữ liệu nhập chưa đủ')],
    ['', t('404 with <code>errors</code>: no such member or book', '404 kèm <code>errors</code>: không có bạn đọc hoặc sách này')],
    ['', t('409 with <code>rule</code>: a business rule refuses', '409 kèm <code>rule</code>: bị một luật nghiệp vụ từ chối')],
  ])}

<h2>${t('Step 3. Tables', 'Bước 3. Bảng dữ liệu')}</h2>
${tep('backend/src/main/resources/db/migration/V1__create_library.sql', sql)}
<p>${t('The database is the last guard. Even if the Java code has a bug, <code>ck_book_available</code> never lets the number of copies go below zero. More in', 'Cơ sở dữ liệu là chốt chặn cuối. Dù mã Java có lỗi, <code>ck_book_available</code> không bao giờ để số bản xuống dưới 0. Xem thêm')} ${L.pg('postgresql-3-3-rang-buoc-cot', 'PostgreSQL 3.3')}.</p>
<p>${t('The second file holds demo data. It is made so that every rule can be shown:', 'Tệp thứ hai chứa dữ liệu demo. Nó được chọn sao cho luật nào cũng trình diễn được:')}</p>
${moMa('V2__demo_data.sql', sql(MA['backend/src/main/resources/db/migration/V2__demo_data.sql']))}
<div class="pitfall co-tieu-de"><strong>${t('Check that the numbers fit together.', 'Kiểm các con số có khớp nhau không.')}</strong><p>${t('Copies left must equal total copies minus open loans. The first version of this file got it wrong. This query must return no rows:', 'Số bản còn lại phải bằng tổng số bản trừ số lượt đang mượn. Bản đầu của tệp này đã sai đúng chỗ đó. Câu lệnh sau phải không trả về dòng nào:')}</p>
${sql(`
select b.title, b.total_copies, b.available_copies, count(l.id) as open_loans
from book b left join loan l on l.book_id = b.id and l.returned_on is null
group by b.id
having b.available_copies <> b.total_copies - count(l.id);`)}</div>

<h2>${t('Step 4. Entities and queries', 'Bước 4. Entity và câu truy vấn')}</h2>
<p>${t('<code>Member</code> and <code>Book</code> are ordinary entities. <code>Loan</code> points at both:', '<code>Member</code> và <code>Book</code> là entity bình thường. <code>Loan</code> trỏ tới cả hai:')}</p>
${tep(`${B}loan/Loan.java`, java)}
${moMa('Book.java', java(MA[`${B}book/Book.java`]))}
${moMa('Member.java', java(MA[`${B}member/Member.java`]))}
<p>${t('Three repositories. Each special query exists because of one rule:', 'Ba repository. Mỗi câu truy vấn đặc biệt có mặt vì một luật:')}</p>
${tep(`${B}loan/LoanRepository.java`, java)}
${tep(`${B}member/MemberRepository.java`, java)}
${tep(`${B}book/BookRepository.java`, java)}
<p>${t('Background', 'Kiến thức nền')}: ${L.sb('sb-6-1-entity-repository', 'Spring Boot 6.1')}, ${L.sb('sb-6-3-quan-he-jpa', '6.3')}, ${t('one query per row', 'mỗi dòng một câu truy vấn')} ${L.sb('sb-7-1-n-cong-1', '7.1')}.</p>

<h2>${t('Step 5. The rules, in one method', 'Bước 5. Các luật, trong một phương thức')}</h2>
${tep(`${B}loan/LoanService.java`, java)}
${ds([
    t('<strong><code>@Transactional</code></strong>: taking the copy and saving the loan happen together or not at all.', '<strong><code>@Transactional</code></strong>: lấy một bản sách và lưu lượt mượn cùng xảy ra, hoặc cùng không.'),
    t('<strong>The member row is locked</strong>: when two desks lend to the same member, the second waits. Without the lock both could count 2 books and both could save a third and a fourth.', '<strong>Khóa dòng bạn đọc</strong>: hai quầy cùng cho một bạn đọc mượn thì quầy sau phải chờ. Không khóa thì cả hai cùng đếm được 2 cuốn và cùng lưu cuốn thứ ba, thứ tư.'),
    t('<strong>The copy is taken by a conditional UPDATE</strong>: the database checks and subtracts in one step.', '<strong>Lấy sách bằng UPDATE có điều kiện</strong>: cơ sở dữ liệu kiểm và trừ trong cùng một bước.'),
    t('<strong>The clock is injected</strong>: a test can decide what "today" is.', '<strong>Đồng hồ được truyền vào</strong>: test tự quyết định "hôm nay" là ngày nào.'),
    t('<strong>Rules carry their number</strong>, so a message, a test and the SRS can be matched.', '<strong>Luật mang theo số hiệu</strong> nên đối chiếu được thông báo, test và SRS.'),
  ])}
${moMa('LibraryApplication.java, NotFoundException, RuleBrokenException, PageResult', java(MA[`${B}LibraryApplication.java`]) + java(MA[`${B}common/NotFoundException.java`]) + java(MA[`${B}common/RuleBrokenException.java`]) + java(MA[`${B}common/PageResult.java`]))}

<h2>${t('Step 6. The API', 'Bước 6. API')}</h2>
${tep(`${B}loan/CreateLoanRequest.java`, java)}
${tep(`${B}loan/LoanResponse.java`, java)}
${tep(`${B}loan/LoanController.java`, java)}
${moMa('BookController.java', java(MA[`${B}book/BookController.java`]))}
<p>${t('One class turns every kind of refusal into the same JSON shape. This is how the page can show it without guessing:', 'Một lớp duy nhất đổi mọi kiểu từ chối thành cùng một dạng JSON. Nhờ vậy trang web hiện được mà không phải đoán:')}</p>
${tep(`${B}common/ApiErrors.java`, java)}
<p>${t('Check it with <code>curl</code> (or Postman) before you write the page. Real answers:', 'Kiểm bằng <code>curl</code> (hoặc Postman) trước khi viết trang. Các câu trả lời thật:')}</p>
${chung(out(RA.curl))}
<p>${t('Saving these calls as an automatic check is taught in', 'Lưu các lời gọi này thành bộ kiểm tự động được dạy ở')} ${L.tst('tst-10b-5-newman-ci', 'Testing 10B.5')}.</p>

<h2>${t('Step 7. The page', 'Bước 7. Trang web')}</h2>
${tep(`${F}api/loans.js`, js)}
${tep(`${F}pages/LoanPage.jsx`, js)}
${tep(`${F}components/LoanForm.jsx`, js)}
${moMa('LoanTable.jsx, main.jsx', js(MA[`${F}components/LoanTable.jsx`]) + js(MA[`${F}main.jsx`]))}
${ds([
    t('After a refusal the form keeps what the librarian typed. Only a successful loan empties it.', 'Bị từ chối thì biểu mẫu giữ nguyên những gì thủ thư đã gõ. Chỉ khi thành công mới xóa trắng.'),
    t('The button is disabled while sending, so a double click does not lend twice.', 'Nút bị khóa trong lúc gửi, nên bấm đúp không thành hai lượt mượn.'),
    t('After success the page asks the server again. It does not guess the new number of copies.', 'Thành công xong, trang hỏi lại máy chủ. Trang không tự đoán số bản còn lại.'),
    t('<code>role="alert"</code> and <code>role="status"</code> let screen readers announce the messages, and tests find them.', '<code>role="alert"</code> và <code>role="status"</code> giúp trình đọc màn hình đọc thông báo, và giúp test tìm thấy chúng.'),
  ])}
<p>${t('Background', 'Kiến thức nền')}: ${L.fer('fer202-8-1-usestate-useeffect', 'FER202 8.1')}, ${L.fer('fer202-6-1-events-forms', '6.1')}, ${L.fer('fer202-11-6-json-server-sang-spring', '11.6')}.</p>

<h2>${t('Step 8. Tests', 'Bước 8. Test')}</h2>
${bang([t('Test', 'Test'), t('Question', 'Câu hỏi'), t('Needs', 'Cần gì'), t('Speed here', 'Tốc độ ở đây')], [
    ['<code>LoanServiceTest</code>', t('are the rules right?', 'luật có đúng không?'), t('nothing', 'không cần gì'), RA.tgService],
    ['<code>LoanApiTest</code>', t('do JSON, status and SQL work together?', 'JSON, mã trạng thái và SQL có khớp nhau không?'), 'PostgreSQL', RA.tgApi],
    ['<code>LastCopyTest</code>', t('what if two people click together?', 'hai người cùng bấm thì sao?'), 'PostgreSQL', RA.tgLast],
    ['<code>e2e/lend.mjs</code>', t('does a user really see it?', 'người dùng có thật sự thấy không?'), t('all three programs', 'cả ba chương trình'), RA.tgE2e],
  ])}
${tep(`${T}LoanServiceTest.java`, java)}
${moMa('LoanApiTest.java', java(MA[`${T}LoanApiTest.java`]))}
<p>${t('The most interesting test. It sends two loans for the last copy at the same moment:', 'Test đáng xem nhất. Nó gửi hai lượt mượn cho bản cuối cùng, cùng một lúc:')}</p>
${moMa('LastCopyTest.java', java(MA[`${T}LastCopyTest.java`]))}
<p><code>backend/src/test/resources/application-test.properties</code> ${t('points the tests at', 'trỏ các test vào')} <code>library_test</code>:</p>
${chu(MA['backend/src/test/resources/application-test.properties'])}
${bash(t(`
cd backend
./mvnw test        # DB_PASSWORD must be set in this terminal`, `
cd backend
./mvnw test        # cửa sổ này phải đặt DB_PASSWORD`))}
${chung(out(RA.test))}
<h3>${t('Does the test really protect us?', 'Test có thật sự bảo vệ mình không?')}</h3>
<p>${t('We replaced the conditional UPDATE by the version most people write first: read the number, check it in Java, save the number minus one. Then we ran the same test:', 'Chúng tôi thay UPDATE có điều kiện bằng cách mà đa số viết lần đầu: đọc số bản, kiểm trong Java, rồi lưu số trừ một. Sau đó chạy lại đúng test đó:')}</p>
${chung(out(RA.ngayTho))}
<p>${t('Two people received the same last book. On one laptop with one user you would never see this.', 'Hai người cùng nhận một cuốn cuối cùng. Chạy trên một máy với một người dùng, bạn sẽ không bao giờ thấy lỗi này.')}</p>
<div class="pitfall co-tieu-de"><strong>${t('A mistake we made while writing this lesson', 'Lỗi chúng tôi gặp khi soạn bài này')}</strong>
<p>${t('The first run of <code>LoanApiTest</code> was red: after a loan, the list still showed 3 copies instead of 2. An UPDATE written with <code>@Modifying</code> goes straight to the database, but inside the same transaction Hibernate still remembered the old <code>Book</code>. The fix is <code>clearAutomatically = true</code> in <code>BookRepository</code>.', 'Lần chạy đầu, <code>LoanApiTest</code> bị đỏ: cho mượn xong, danh sách vẫn hiện 3 bản thay vì 2. UPDATE viết bằng <code>@Modifying</code> đi thẳng xuống cơ sở dữ liệu, nhưng trong cùng transaction Hibernate vẫn nhớ <code>Book</code> cũ. Cách sửa là <code>clearAutomatically = true</code> trong <code>BookRepository</code>.')}</p>
${out(RA.loiCu)}</div>
<p>${t('Finally, the script that uses the page like a person. Run it while both servers are up and the demo data is fresh:', 'Cuối cùng là kịch bản dùng trang web như một người thật. Chạy khi cả hai máy chủ đang bật và dữ liệu demo còn mới:')}</p>
${tep('frontend/e2e/lend.mjs', js)}
${chung(out(RA.e2e))}
<p>${t('Learn Playwright in', 'Học Playwright ở')} ${L.tst('tst-7-1-playwright', 'Testing 7.1')}. ${t('Tests of the back end in depth', 'Test máy chủ kỹ hơn')}: ${L.sb('sb-11-2-mockito', 'Spring Boot 11.2')}, ${L.sb('sb-11-3-mockmvc', '11.3')}, ${L.sb('sb-11-4-testcontainers', '11.4')}.</p>

<h2>${t('Step 9. Definition of done', 'Bước 9. Thế nào là xong')}</h2>
${ds([
    t('Every rule has a test with its number in the name or in the assertion.', 'Luật nào cũng có test, số hiệu nằm trong tên hoặc trong phép kiểm.'),
    t('The page was tried with: empty input, wrong input, a refusal, no data, server stopped.', 'Trang đã thử với: bỏ trống, nhập sai, bị từ chối, không có dữ liệu, máy chủ tắt.'),
    t('The API table and the SDS match the code.', 'Bảng API và SDS khớp với mã.'),
    t('Another member reviewed it, and can explain it.', 'Một bạn khác đã review, và giải thích được nó.'),
  ])}
<h3>${t('What this sample does not have', 'Mẫu này chưa có gì')}</h3>
<p>${t('There is no sign-in: anybody can lend. A real project needs it. Add it with', 'Chưa có đăng nhập: ai cũng cho mượn được. Dự án thật phải có. Thêm bằng')} ${L.sb('sb-9-3-dang-nhap-jwt', 'Spring Boot 9.3')}, ${L.sb('sb-9-6-phan-quyen-role', '9.6')} ${t('and', 'và')} ${L.sb('sb-21-2-jwt-refresh-cookie', '21.2')}. ${t('It also has no styling, so that you can see the logic.', 'Mẫu cũng không có phần trang trí để bạn nhìn rõ logic.')}</p>

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${bang([t('Mistake', 'Lỗi'), t('Why it hurts', 'Hại ở đâu')], [
    [t('Checking BR-01 only in React', 'Chỉ kiểm BR-01 trong React'), t('anyone can call the API without the page', 'ai cũng gọi được API mà không qua trang web')],
    [t('Returning the entity itself as JSON', 'Trả thẳng entity ra JSON'), t('private columns leak, and a change in the table breaks the page', 'lộ cột riêng tư, và sửa bảng là hỏng trang web')],
    [t('Answering 200 with <code>"success": false</code>', 'Trả 200 kèm <code>"success": false</code>'), t('<code>res.ok</code> is true, so the page shows success', '<code>res.ok</code> là true nên trang báo thành công')],
    [t('<code>LocalDate.now()</code> inside the rule', 'Gọi <code>LocalDate.now()</code> ngay trong luật'), t('the test for "due today" works only on one day', 'test cho ca "hạn hôm nay" chỉ đúng vào một ngày')],
    [t('Testing only the correct input', 'Chỉ test dữ liệu đúng'), t('most bugs of this function are in the refusals', 'phần lớn lỗi của chức năng này nằm ở các ca bị từ chối')],
  ])}

<h2>${t('Your turn: return a book', 'Tự làm: trả sách')}</h2>
<p>${t('No solution is given. Use the same order of steps.', 'Bài không có lời giải sẵn. Hãy làm theo đúng thứ tự các bước ở trên.')}</p>
${ds([
    t('Each open loan has a <em>Return</em> button.', 'Mỗi lượt đang mượn có nút <em>Return</em>.'),
    t('Returning sets <code>returned_on</code> to today and gives the copy back.', 'Trả sách thì ghi <code>returned_on</code> là hôm nay và cộng lại một bản.'),
    t('The same loan cannot be returned twice, even when two people click together.', 'Không trả được hai lần cùng một lượt mượn, kể cả khi hai người cùng bấm.'),
    t('A member whose overdue book was returned can borrow again.', 'Bạn đọc đã trả cuốn quá hạn thì mượn lại được.'),
  ], 'ol')}
<p>${t('One gap is left in the sample for you: no test checks "due today: allowed" against the real database. Add it to <code>LoanApiTest</code>.', 'Mẫu còn chừa cho bạn một chỗ trống: chưa có test nào kiểm ca "hạn hôm nay: được" trên cơ sở dữ liệu thật. Hãy thêm vào <code>LoanApiTest</code>.')}</p>
${mo(t('Hint 1: the API', 'Gợi ý 1: API'), `<p>${t('<code>POST /api/loans/{id}/return</code>. Which status for an unknown loan? Which for a loan that is already returned?', '<code>POST /api/loans/{id}/return</code>. Lượt mượn không tồn tại thì trả mã nào? Đã trả rồi thì mã nào?')}</p>`)}
${mo(t('Hint 2: twice', 'Gợi ý 2: trả hai lần'), `<p>${t('Look at how <code>takeOneCopy</code> uses the number of changed rows. An UPDATE with <code>where returned_on is null</code> can do the same job.', 'Xem <code>takeOneCopy</code> dùng số dòng bị đổi thế nào. Một câu UPDATE có <code>where returned_on is null</code> làm được việc tương tự.')}</p>`)}
${mo(t('Hint 3: tests', 'Gợi ý 3: test'), `<p>${t('Write the test for the second click first. It must be red before you write the rule.', 'Viết test cho lần bấm thứ hai trước. Nó phải đỏ trước khi bạn viết luật.')}</p>`)}
<h3>${t('Check yourself', 'Tự kiểm')}</h3>
${ds([
    [t('Why 409 and not 400 when a member holds 3 books?', 'Vì sao trả 409 mà không phải 400 khi bạn đọc đã giữ 3 cuốn?'), t('The input is complete and correct. The current state of the data forbids the action.', 'Dữ liệu nhập đủ và đúng. Trạng thái hiện tại của dữ liệu không cho phép.')],
    [t('Which test would fail if someone deleted the check of BR-04?', 'Ai đó xóa phần kiểm BR-04 thì test nào đỏ?'), '<code>aMemberWithAnOverdueBookIsRefused</code>'],
    [t('Is "due today" overdue? Where is that decided?', 'Hạn hôm nay có phải quá hạn không? Quyết định ở đâu?'), t('No. In the SRS first, then in the code: <code>DueOnBefore(today)</code>.', 'Không. Quyết định trong SRS trước, rồi mới tới mã: <code>DueOnBefore(today)</code>.')],
  ].map(([h, d]) => mo(h, `<p>${d}</p>`)), 'ol')}
<p>${t('Next', 'Bài sau')}: ${L.swp('swp391-r-4-sds-mau', t('R.4, write this function into the SDS', 'R.4, đưa chức năng này vào SDS'))}.</p>`;
};
export const R3 = {
  title: 'R.3 — One function from requirement to table, API, page and test: lend a book|||R.3 — Một chức năng từ yêu cầu tới bảng, API, trang web và test: cho mượn sách',
  slug: 'swp391-r-3-mot-chuc-nang',
  type: 'LESSON',
  description: 'Chín bước với mã chạy thật: bốn luật nghiệp vụ, migration, JPA, service có khóa, API trả 400/404/409, trang React, test Mockito, MockMvc, hai người cùng bấm và Playwright; kèm output thật và bài tự làm "trả sách".',
  than,
};
