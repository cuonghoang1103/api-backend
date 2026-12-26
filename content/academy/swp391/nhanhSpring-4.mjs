/** SWP391 · R.4 — mẫu SDS điền sẵn cho chức năng "cho mượn sách" (26/12/2026), theo mục của Template2 SDS. Khớp với mã ở R.3. */
import { sql } from '../../courses/spring-boot/_chung.mjs';
import { L, bang, ds, mo, chu, ve } from './nhanhSpring-1.mjs';
import { RA } from './nhanhSpring-ma.mjs';

const than = (en) => {
  const t = (x, y) => (en ? x : y);
  return `<span class="eyebrow">${t('React + Spring Boot track · R.4', 'Nhánh React + Spring Boot · R.4')}</span>
<h2>${t('A filled SDS for this architecture', 'Một bản SDS điền sẵn cho kiến trúc này')}</h2>
<p class="lead">${t(
    'The teacher\'s SDS template was drawn for Servlet/JSP. This lesson keeps its section numbers and shows what goes into each section when you use React and Spring Boot. The example is the function "lend a book" from R.3, so you can compare every box with real code.',
    'Mẫu SDS của giảng viên vẽ cho Servlet/JSP. Bài này giữ nguyên số mục và cho thấy mỗi mục viết gì khi dùng React và Spring Boot. Ví dụ là chức năng "cho mượn sách" ở R.3, nên bạn đối chiếu được từng ô với mã thật.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Fill sections 1.1, 1.2, 1.3, 2 and 3.x of the template for your own function.', 'Điền được mục 1.1, 1.2, 1.3, 2 và 3.x của mẫu cho chức năng của mình.'),
    t('Draw only what exists in the code.', 'Chỉ vẽ những gì có trong mã.'),
    t('Write an API specification that the front end can use.', 'Viết được đặc tả API mà phía giao diện dùng được.'),
  ])}
<p>${t('How the template is read page by page is in', 'Cách đọc mẫu từng trang nằm ở')} ${L.swp('swp391-3-sds-document', t('lesson 3.5', 'bài 3.5'))}. ${t('Ask your teacher one question first: may the SDS have an extra section for the API? The original template has none.', 'Hỏi giảng viên một câu trước: SDS có được thêm một mục cho API không? Mẫu gốc không có mục này.')}</p>
<div class="callout"><strong>${t('How to reuse the diagrams', 'Dùng lại sơ đồ thế nào')}</strong><p>${t('They are written in Mermaid. Copy the source, change the names, and export a picture for Word at <code>mermaid.live</code>. If your class asks for draw.io, redraw the same boxes there.', 'Các sơ đồ viết bằng Mermaid. Chép mã nguồn, đổi tên, rồi xuất ảnh để dán vào Word ở <code>mermaid.live</code>. Nếu lớp yêu cầu draw.io, hãy vẽ lại đúng các ô đó.')}</p></div>

<h2>I. Record of Changes</h2>
${bang(['Date', 'A/M/D', 'In charge', 'Change description'], [
    [t('(iteration 1)', '(iteration 1)'), 'A', t('Member C', 'Thành viên C'), t('3.3 Lend a book: class diagram, sequence, API, queries', '3.3 Cho mượn sách: sơ đồ lớp, sequence, API, câu truy vấn')],
    [t('(iteration 1)', '(iteration 1)'), 'M', t('Member C', 'Thành viên C'), t('1.3 loan: partial index <code>ix_loan_open</code>', '1.3 loan: chỉ mục một phần <code>ix_loan_open</code>')],
  ])}

<h2>1.1 Software Architecture</h2>
${ve(`
flowchart TB
  subgraph FE["Front end, React"]
    PG["pages and components"] --> AP["api client"]
  end
  subgraph BE["Back end, Spring Boot"]
    CT["Controller"] --> SV["Service"]
    SV --> RP["Repository"]
    CT -.-> ER["Error handler"]
  end
  AP -->|HTTP and JSON| CT
  RP -->|JPA and JDBC| DB[("PostgreSQL")]
  FW["Flyway migrations"] -->|at start-up| DB`)}
${bang([t('Box', 'Ô'), t('Technology', 'Công nghệ'), t('Responsible for', 'Chịu trách nhiệm'), t('Must not do', 'Không được làm')], [
    [t('Pages and components', 'Trang và component'), 'React 18', t('show data, collect input, show messages', 'hiện dữ liệu, nhận nhập liệu, hiện thông báo'), t('decide business rules', 'quyết định luật nghiệp vụ')],
    ['API client', 'fetch', t('one place for addresses and errors', 'một chỗ duy nhất cho địa chỉ và lỗi'), t('keep page state', 'giữ trạng thái của trang')],
    ['Controller', 'Spring MVC', t('HTTP address, input check, status code', 'địa chỉ HTTP, kiểm dữ liệu vào, mã trạng thái'), t('SQL, business rules', 'SQL, luật nghiệp vụ')],
    ['Service', 'Spring', t('rules and transactions', 'luật và transaction'), t('know about HTTP', 'biết gì về HTTP')],
    ['Repository', 'Spring Data JPA', t('queries', 'câu truy vấn'), t('rules', 'luật')],
    ['Database', 'PostgreSQL 18', t('data, keys, constraints', 'dữ liệu, khóa, ràng buộc'), ''],
  ])}
<p>${t('Do you need the word MVC for your teacher? The controller is the C. The JSON plus the React page is the V. Service, repository and entity form the M.', 'Giảng viên hỏi MVC nằm đâu? Controller là C. JSON cùng trang React là V. Service, repository và entity là M.')} (${L.swp('swp391-3-2-mvc-api', t('lesson 3.3', 'bài 3.3'))})</p>

<h2>1.2 Package Diagram</h2>
<h3>${t('Back end', 'Máy chủ')}: com.example.library</h3>
${ve(`
flowchart LR
  loan --> member
  loan --> book
  loan --> common`)}
${bang(['No', 'Package', t('Description', 'Mô tả')], [
    ['01', '<code>member</code>', t('entity <code>Member</code>, repository with the locked read', 'entity <code>Member</code>, repository có câu đọc kèm khóa')],
    ['02', '<code>book</code>', t('entity <code>Book</code>, repository that takes a copy, <code>GET /api/books</code>', 'entity <code>Book</code>, repository lấy một bản sách, <code>GET /api/books</code>')],
    ['03', '<code>loan</code>', t('entity <code>Loan</code>, <code>LoanService</code> with BR-01 to BR-04, <code>LoanController</code>', 'entity <code>Loan</code>, <code>LoanService</code> giữ BR-01 tới BR-04, <code>LoanController</code>')],
    ['04', '<code>common</code>', t('error format, page format, two exceptions; depends on no other package', 'định dạng lỗi, định dạng phân trang, hai exception; không phụ thuộc package nào khác')],
  ])}
<p>${t('Naming rule: <code>XxxController</code>, <code>XxxService</code>, <code>XxxRepository</code>; input records end with <code>Request</code>, output records with <code>Response</code>. Arrows go one way only. If <code>book</code> ever needs <code>loan</code>, you have a cycle: move the shared part to <code>common</code> or turn the call around.', 'Quy ước tên: <code>XxxController</code>, <code>XxxService</code>, <code>XxxRepository</code>; dữ liệu vào kết thúc bằng <code>Request</code>, dữ liệu ra bằng <code>Response</code>. Mũi tên chỉ đi một chiều. Nếu <code>book</code> lại cần <code>loan</code> thì đã thành vòng: chuyển phần chung sang <code>common</code> hoặc đảo chiều lời gọi.')}</p>
<h3>${t('Front end', 'Giao diện')}: src</h3>
${ve(`
flowchart LR
  pages --> components
  pages --> api
  components --> api`)}
${bang(['No', t('Folder', 'Thư mục'), t('Description', 'Mô tả')], [
    ['01', '<code>pages</code>', t('one file per screen; loads data', 'mỗi màn hình một tệp; tải dữ liệu')],
    ['02', '<code>components</code>', t('forms and tables', 'biểu mẫu và bảng')],
    ['03', '<code>api</code>', t('functions that call the back end', 'các hàm gọi máy chủ')],
  ])}

<h2>1.3 Database Design</h2>
${ve(`
erDiagram
  member ||--o{ loan : borrows
  book ||--o{ loan : "is lent in"
  member {
    bigint id PK
    varchar code UK
    varchar full_name
  }
  book {
    bigint id PK
    varchar title
    varchar author
    int total_copies
    int available_copies
  }
  loan {
    bigint id PK
    bigint member_id FK
    bigint book_id FK
    date borrowed_on
    date due_on
    date returned_on
  }`)}
<p>${t('One table in the format of the template. Do the same for the others:', 'Một bảng theo định dạng của mẫu. Làm tương tự cho các bảng còn lại:')} <strong>loan</strong></p>
${bang([t('Field', 'Trường'), t('Type', 'Kiểu'), 'PK', 'FK', 'UN', 'NN', t('Meaning', 'Ý nghĩa')], [
    ['id', 'bigint', 'x', '', 'x', 'x', t('generated', 'tự sinh')],
    ['member_id', 'bigint', '', 'member', '', 'x', t('who borrows', 'ai mượn')],
    ['book_id', 'bigint', '', 'book', '', 'x', t('which book', 'cuốn nào')],
    ['borrowed_on', 'date', '', '', '', 'x', t('day of the loan', 'ngày mượn')],
    ['due_on', 'date', '', '', '', 'x', t('BR-02; check: not before borrowed_on', 'BR-02; ràng buộc: không trước borrowed_on')],
    ['returned_on', 'date', '', '', '', '', t('empty while the loan is open', 'để trống khi đang mượn')],
  ])}
${ds([
    t('<code>available_copies</code> could be counted from <code>loan</code>. We store it so that taking the last copy is one safe UPDATE. The price: two places must agree, so every change happens in one transaction.', '<code>available_copies</code> có thể đếm từ <code>loan</code>. Chúng tôi lưu nó để việc lấy bản cuối cùng là một câu UPDATE an toàn. Cái giá: hai nơi phải khớp nhau, nên mọi thay đổi nằm trong một transaction.'),
    t('Index <code>ix_loan_open (member_id, due_on) where returned_on is null</code> serves BR-01 and BR-04.', 'Chỉ mục <code>ix_loan_open (member_id, due_on) where returned_on is null</code> phục vụ BR-01 và BR-04.'),
  ])}

<h2>2. State Transition Diagram: Loan</h2>
${ve(`
stateDiagram-v2
  [*] --> Open : lend, BR-01 to BR-04 pass
  Open --> Overdue : today is after due_on
  Open --> Returned : return
  Overdue --> Returned : return
  Returned --> [*]`)}
<p>${t('<em>Overdue</em> is not stored. It is calculated from <code>due_on</code> and today, so no job has to change it at midnight. Say this in the document, because a reader will look for a <code>status</code> column. More about state diagrams:', '<em>Overdue</em> không được lưu. Nó tính từ <code>due_on</code> và hôm nay, nên không cần chương trình nào đổi nó lúc nửa đêm. Hãy ghi rõ điều này trong tài liệu, vì người đọc sẽ đi tìm cột <code>status</code>. Xem thêm về sơ đồ trạng thái:')} ${L.swp('swp391-3-11-so-do-trang-thai', t('lesson 3.11', 'bài 3.11'))}.</p>

<h2>3.3 Lend a book (UC-05)</h2>
<h3>a. Class diagram</h3>
${ve(`
classDiagram
  class LoanController {
    +open(page, size) PageResult
    +lend(request) LoanResponse
  }
  class LoanService {
    -MAX_OPEN_LOANS = 3
    -LOAN_DAYS = 14
    +lend(request) LoanResponse
    +findOpen(page, size) PageResult
  }
  class LoanRepository {
    <<interface>>
    +countByMemberIdAndReturnedOnIsNull(memberId) long
    +existsByMemberIdAndReturnedOnIsNullAndDueOnBefore(memberId, day) boolean
    +findByReturnedOnIsNull(pageable) Page
  }
  class MemberRepository {
    <<interface>>
    +findByCodeForUpdate(code) Optional
  }
  class BookRepository {
    <<interface>>
    +takeOneCopy(id) int
  }
  class Loan {
    -id
    -borrowedOn
    -dueOn
    -returnedOn
  }
  class Member {
    -id
    -code
    -fullName
  }
  class Book {
    -id
    -title
    -availableCopies
  }
  LoanController --> LoanService
  LoanService --> LoanRepository
  LoanService --> MemberRepository
  LoanService --> BookRepository
  LoanRepository ..> Loan
  MemberRepository ..> Member
  BookRepository ..> Book
  Loan "*" --> "1" Member
  Loan "*" --> "1" Book`)}
<p>${t('React components are functions, not classes. Do not draw them as classes. A small tree is enough:', 'Component React là hàm, không phải lớp. Đừng vẽ chúng thành lớp. Một cây nhỏ là đủ:')}</p>
${chu(`
LoanPage            state: books, loans, page, reloadKey, error
├── LoanForm        props: books, onLent     state: form, errors, message, sending
└── LoanTable       props: data, onPage`)}
<h3>b. Sequence diagram</h3>
${ve(`
sequenceDiagram
  actor L as Librarian
  participant F as LoanForm
  participant C as LoanController
  participant S as LoanService
  participant M as MemberRepository
  participant B as BookRepository
  participant R as LoanRepository
  L->>F: press Lend
  F->>C: POST /api/loans
  Note over C: empty fields give 400
  C->>S: lend(request)
  S->>M: findByCodeForUpdate(code)
  M-->>S: member, row locked
  S->>B: findById(bookId)
  B-->>S: book
  S->>R: existsBy... overdue (BR-04)
  R-->>S: false
  S->>R: countBy... open loans (BR-01)
  R-->>S: 0 to 2
  S->>B: takeOneCopy(bookId) (BR-03)
  B-->>S: 1
  S->>R: save(loan), due in 14 days (BR-02)
  S-->>C: LoanResponse
  C-->>F: 201 Created
  F-->>L: name, book, due date`)}
<p>${t('The refusals, in a table instead of six more arrows:', 'Các trường hợp bị từ chối, để trong bảng thay vì vẽ thêm sáu mũi tên:')}</p>
${bang([t('When', 'Khi nào'), t('Exception', 'Exception'), 'HTTP'], [
    [t('no member with this code, or no such book', 'không có mã bạn đọc này, hoặc không có sách'), '<code>NotFoundException</code>', '404'],
    ['BR-04, BR-01', '<code>RuleBrokenException</code>', '409'],
    [t('<code>takeOneCopy</code> returns 0 (BR-03)', '<code>takeOneCopy</code> trả 0 (BR-03)'), '<code>RuleBrokenException</code>', '409'],
  ])}
<h3>c. API specification</h3>
${bang([t('Item', 'Mục'), 'POST /api/loans'], [
    [t('Purpose', 'Mục đích'), t('lend one copy of a book to a member', 'cho một bạn đọc mượn một bản sách')],
    [t('Who may call', 'Ai được gọi'), t('Librarian (the sample has no sign-in yet)', 'Thủ thư (mẫu chưa có đăng nhập)')],
    [t('Body', 'Nội dung gửi'), t('<code>memberCode</code> text, required; <code>bookId</code> number, required', '<code>memberCode</code> chữ, bắt buộc; <code>bookId</code> số, bắt buộc')],
    ['201', '<code>id, memberCode, memberName, bookTitle, borrowedOn, dueOn, overdue</code>'],
    ['400', t('<code>errors</code>: message for each empty field', '<code>errors</code>: thông báo cho từng ô bỏ trống')],
    ['404', t('<code>errors.memberCode</code> or <code>errors.bookId</code>', '<code>errors.memberCode</code> hoặc <code>errors.bookId</code>')],
    ['409', t('<code>rule</code> (BR-01, BR-03, BR-04) and <code>detail</code> for the user', '<code>rule</code> (BR-01, BR-03, BR-04) và <code>detail</code> cho người dùng')],
  ])}
${bang([t('Item', 'Mục'), 'GET /api/loans'], [
    [t('Purpose', 'Mục đích'), t('open loans, the earliest due date first', 'các lượt đang mượn, hạn gần nhất trước')],
    [t('Parameters', 'Tham số'), t('<code>page</code> from 0, default 0; <code>size</code> 1 to 50, default 5', '<code>page</code> từ 0, mặc định 0; <code>size</code> 1 tới 50, mặc định 5')],
    ['200', '<code>items[], page, size, totalItems, totalPages</code>'],
  ])}
<p>${t('Large projects generate this part from the code with OpenAPI:', 'Dự án lớn sinh phần này từ mã bằng OpenAPI:')} ${L.sb('sb-12-1-openapi-spring', 'Spring Boot 12.1')}. ${t('Keep the table in the SDS anyway: it is written before the code.', 'Vẫn nên giữ bảng trong SDS: nó được viết trước khi có mã.')}</p>
<h3>d. Database queries</h3>
<p>${t('The template asks for the SQL. With JPA you do not write all of it, but you must know it. Turn on <code>logging.level.org.hibernate.SQL=debug</code>, use the page once and copy. This is what one successful loan ran (aliases removed for reading):', 'Mẫu yêu cầu ghi SQL. Dùng JPA thì bạn không viết hết, nhưng phải biết nó. Bật <code>logging.level.org.hibernate.SQL=debug</code>, dùng trang một lần rồi chép lại. Một lượt mượn thành công đã chạy các câu sau (đã bỏ bí danh cho dễ đọc):')}</p>
${sql(RA.sql)}
<p>${t('<code>for no key update</code> is how Hibernate asks PostgreSQL to lock the member row until the transaction ends.', '<code>for no key update</code> là cách Hibernate yêu cầu PostgreSQL khóa dòng bạn đọc tới khi transaction kết thúc.')}</p>

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
${bang([t('Mistake', 'Lỗi'), t('Fix', 'Cách sửa')], [
    [t('Diagrams drawn at the end, from memory', 'Vẽ sơ đồ lúc cuối, theo trí nhớ'), t('Draw before coding, correct it in the same pull request as the code.', 'Vẽ trước khi viết mã, sửa trong cùng pull request với mã.')],
    [t('A method in the diagram that does not exist in the code', 'Phương thức có trong sơ đồ mà không có trong mã'), t('Open the class and the picture side by side before each submission.', 'Trước mỗi lần nộp, mở lớp và sơ đồ cạnh nhau để so.')],
    [t('One sequence diagram for "CRUD of everything"', 'Một sequence diagram cho "CRUD mọi thứ"'), t('One diagram for one use case. Choose the ones that contain a rule.', 'Mỗi use case một sơ đồ. Chọn use case có luật.')],
    [t('The React page is missing: arrows start at the controller', 'Thiếu trang React: mũi tên bắt đầu từ controller'), t('Start with the actor and the page.', 'Bắt đầu từ tác nhân và trang web.')],
    [t('Diagrams made by AI and pasted without reading', 'Dán sơ đồ AI vẽ mà không đọc'), t('AI often invents packages. Check every name with a search in your code.', 'AI hay bịa package. Tìm từng tên trong mã của bạn để kiểm.')],
  ])}

<h2>${t('Your turn', 'Tự làm')}</h2>
${ds([
    t('Write section 3.4 "Return a book" before you write its code: API table, sequence diagram, refusal table.', 'Viết mục 3.4 "Trả sách" trước khi viết mã: bảng API, sequence diagram, bảng từ chối.')
      + mo(t('Hint', 'Gợi ý'), `<p>${t('Which row must be protected when two people press Return together? Which UPDATE tells you that somebody else was first?', 'Khi hai người cùng bấm Return, dòng nào cần được bảo vệ? Câu UPDATE nào cho bạn biết người khác đã bấm trước?')}</p>`),
    t('Give your section 3.3 to a teammate. They mark every name that they cannot find in the code.', 'Đưa mục 3.3 của bạn cho một bạn khác. Bạn ấy đánh dấu mọi tên không tìm thấy trong mã.'),
  ], 'ol')}
<h3>${t('Check yourself', 'Tự kiểm')}</h3>
${ds([
    [t('Where is BR-03 visible in the SDS?', 'BR-03 xuất hiện ở đâu trong SDS?'), t('In the sequence (takeOneCopy), in the refusal table, in the API (409) and in query 5.', 'Trong sequence (takeOneCopy), bảng từ chối, API (409) và câu truy vấn số 5.')],
    [t('Why is there no <code>status</code> column?', 'Vì sao không có cột <code>status</code>?'), t('The state follows from two dates. A stored status could disagree with them.', 'Trạng thái suy ra được từ hai ngày. Nếu lưu thêm status, nó có thể mâu thuẫn với hai ngày đó.')],
  ].map(([h, d]) => mo(h, `<p>${d}</p>`)), 'ol')}
<p>${t('Next', 'Bài sau')}: ${L.swp('swp391-r-5-demo-hoi-dap', t('R.5, the demo and the questions', 'R.5, demo và hỏi đáp'))}.</p>`;
};
export const R4 = {
  title: 'R.4 — A filled SDS for React + Spring Boot: packages, ERD, states, classes, sequence, API|||R.4 — SDS điền sẵn cho React + Spring Boot: package, ERD, trạng thái, lớp, sequence, API',
  slug: 'swp391-r-4-sds-mau',
  type: 'LESSON',
  description: 'Giữ số mục của Template2 SDS, điền cho chức năng cho mượn sách: kiến trúc, package hai phía, ERD, bảng trường, trạng thái, sơ đồ lớp, sequence, đặc tả API, SQL thật do Hibernate chạy; lỗi hay gặp và bài tự làm.',
  than,
};
