/**
 * Spring Boot — 9.9: nhật ký thay đổi nghiệp vụ (audit log) (+ quiz 9.10). Bổ sung 26/12/2026, đặt cuối Chương 9 (đã có đăng nhập ⇒ biết "ai").
 * Đã chạy thật: Spring Boot 4.1.2, Spring Security 7.1.2, Hibernate 7.4.13, OpenJDK 21.0.9, PostgreSQL 18.4. Chưa chạy trên 4.2.1 (máy soạn bài không có starter-security 4.2.1).
 */
import { java, sql, props, out } from './_chung.mjs';
import { NK } from './_bo-sung-ma.mjs';
import { Q, lk, mo, bang, ds, luuY, baiMoi, quizMoi } from './_bo-sung.mjs';

const CHAY = out(`
# curl -u an asks for the password: an-demo for an, binh-demo for binh (see SecurityConfig)
$ curl -u an -X PUT localhost:8080/api/books/1/price -H "Content-Type: application/json" -d '{"price":180000}'
{"title":"Clean Code","price":180000}                                       -> 200
$ curl -u binh -X PUT … -d '{"price":210000}'
{"title":"Clean Code","price":210000}                                       -> 200
$ curl -u an -X PUT … -d '{"price":210000}'        # same price: nothing to record
{"title":"Clean Code","price":210000}                                       -> 200
$ curl -u an -X PUT … -d '{"price":-5}'            # the CHECK in the table refuses
{"detail":"The database refused this change", … "status":409}               -> 409
$ curl -u an localhost:8080/api/books/1/history    # an is STAFF, not ADMIN
                                                                            -> 403
$ curl -u binh localhost:8080/api/books/1/history
[{"at":"2026-12-26T14:10:27.380140Z","actor":"binh","action":"PRICE_CHANGED",
  "before":{"price":180000,"title":"Clean Code"},"after":{"price":210000,"title":"Clean Code"}},
 {"at":"2026-12-26T14:10:27.229589Z","actor":"an","action":"PRICE_CHANGED",
  "before":{"price":200000,"title":"Clean Code"},"after":{"price":180000,"title":"Clean Code"}}]
`);
const BANG = out(`
 id | actor |    action     | entity_id |               before_data                |                after_data
----+-------+---------------+-----------+------------------------------------------+------------------------------------------
  1 | an    | PRICE_CHANGED |         1 | {"price": 200000, "title": "Clean Code"} | {"price": 180000, "title": "Clean Code"}
  2 | binh  | PRICE_CHANGED |         1 | {"price": 180000, "title": "Clean Code"} | {"price": 210000, "title": "Clean Code"}
(2 rows)
`);
const KHONG_TX = out(`
IllegalTransactionStateException: No existing transaction found for transaction marked with propagation 'mandatory'
`);
const LO_MK = out(`
{"email":"an@example.com","passwordHash":"$2a$10$N9qo8uLOickgx2ZMRZoMye"}
`);
const TV1 = sql(`
select at::time(0), actor, before_data->>'price' as old_price, after_data->>'price' as new_price
from audit_log
where entity_type = 'BOOK' and entity_id = 1
order by at desc;
`);
const KQ1 = out(`
    at    | actor | old_price | new_price
----------+-------+-----------+-----------
 21:10:27 | binh  | 180000    | 210000
 21:10:27 | an    | 200000    | 180000
`);
const TV2 = sql(`
select a.id, a.actor, n.key as field, a.before_data -> n.key as old, n.value as new
from audit_log a, jsonb_each(a.after_data) n
where n.value is distinct from a.before_data -> n.key
order by a.id;
`);
const KQ2 = out(`
 id | actor | field |  old   |  new
----+-------+-------+--------+--------
  1 | an    | price | 200000 | 180000
  2 | binh  | price | 180000 | 210000
`);
const TV3 = sql(`
-- who raised a price, and how many times?
select actor, count(*) from audit_log
where (after_data->>'price')::int > (before_data->>'price')::int
group by actor;
`);
const KQ3 = out(`
 actor | count
-------+-------
 binh  |     1
`);
const QUYEN = sql(`
create role shop_app login;
grant select, insert on audit_log to shop_app;      -- no update, no delete
`);
const KQ_QUYEN = out(`
shop_app=> insert into audit_log (actor, action, entity_type, entity_id) values ('test','TEST','BOOK',99);
INSERT 0 1
shop_app=> update audit_log set actor = 'someone else';
ERROR:  permission denied for table audit_log
shop_app=> delete from audit_log;
ERROR:  permission denied for table audit_log
`);

const BAI = baiMoi({
  so: '9.9', slug: 'sb-9-9-nhat-ky-thay-doi',
  ten: ['A change history: who changed what, when, from what to what', 'Nhật ký thay đổi: ai đổi gì, lúc nào, từ giá trị nào sang giá trị nào'],
  nhan: ['Chapter 9 · Lesson 9.9', 'Chương 9 · Bài 9.9'],
  moTa: 'Bảng audit_log với jsonb: ghi người làm, việc, giá trị trước và sau trong cùng một giao dịch với thay đổi; không ghi mật khẩu; truy vấn lịch sử; tài khoản ứng dụng chỉ được thêm, không được sửa hay xoá.',
  than: (t, en) => `<p class="lead">${t(
    'A customer says: "Yesterday this book was 200,000 dong, today it is 210,000. Who changed it?" The books table cannot answer. It only knows the price now. An <strong>audit log</strong> is a second table that remembers every important change.',
    'Một khách hỏi: "Hôm qua cuốn này 200.000 đồng, hôm nay 210.000. Ai đổi giá?" Bảng sách không trả lời được. Nó chỉ biết giá lúc này. <strong>Nhật ký thay đổi (audit log)</strong> là một bảng thứ hai, nhớ mọi thay đổi quan trọng.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Record who, what, when, and the values before and after.', 'Ghi được ai, việc gì, lúc nào, giá trị trước và sau.'),
    t('Save the record in the same transaction as the change.', 'Lưu bản ghi trong cùng một giao dịch với thay đổi.'),
    t('Keep passwords and other secrets out of it.', 'Không để mật khẩu và bí mật lọt vào đó.'),
    t('Answer real questions with SQL on a <code>jsonb</code> column.', 'Trả lời các câu hỏi thật bằng SQL trên cột <code>jsonb</code>.'),
  ])}
<p>${t('You need', 'Bạn cần học trước')} ${lk('sb-6-5-transaction', t('6.5 (transactions)', '6.5 (giao dịch)'))} ${t('and', 'và')} ${lk('sb-9-6-phan-quyen-role', t('9.6 (roles)', '9.6 (vai trò)'))}.</p>

<h3>${t('An everyday picture', 'Liên tưởng đời thường')}</h3>
<p>${t(
    'Think of the logbook at the gate of a dormitory. The guard writes one line for each event: time, name, what happened. Nobody tears out a page, and a mistake is corrected with a new line, not with an eraser.',
    'Hãy nghĩ tới sổ trực ở cổng ký túc xá. Mỗi việc bảo vệ ghi một dòng: giờ, tên, chuyện gì. Không ai xé trang, và ghi sai thì viết thêm một dòng đính chính chứ không tẩy.')}</p>
<p>${t('Do not confuse it with the application log:', 'Đừng nhầm với log của ứng dụng:')}</p>
${bang(['', t('Application log', 'Log ứng dụng'), t('Audit log', 'Nhật ký thay đổi')], [
    [t('Reader', 'Ai đọc'), t('developers', 'lập trình viên'), t('managers, support staff, sometimes the customer', 'quản lý, người hỗ trợ, đôi khi cả khách')],
    [t('Place', 'Nằm ở'), t('files, deleted after some weeks', 'tệp, xoá sau vài tuần'), t('the database, next to the data', 'cơ sở dữ liệu, cạnh dữ liệu')],
    [t('If one line is lost', 'Mất một dòng'), t('annoying', 'hơi phiền'), t('a hole in the evidence', 'thủng một lỗ trong bằng chứng')],
  ])}

<h3>${t('Step 1: the table', 'Bước 1: bảng')}</h3>
${mo('V1__books_and_audit.sql', sql(NK['V1__books_and_audit.sql']), true)}
${ds([
    t('One table serves every kind of thing, because <code>jsonb</code> (JSON stored in a form that PostgreSQL can search) can hold any set of fields.', 'Một bảng dùng cho mọi loại đối tượng, vì <code>jsonb</code> (JSON lưu ở dạng PostgreSQL tìm kiếm được) chứa được tập trường bất kỳ.'),
    t('There is no foreign key to <code>books</code>. History must survive when the book is gone.', 'Không có khoá ngoại sang <code>books</code>. Lịch sử phải còn dù cuốn sách không còn.'),
    t('The time comes from the database (<code>default now()</code>), so all servers use one clock.', 'Thời điểm lấy từ cơ sở dữ liệu (<code>default now()</code>), nên mọi máy chủ dùng chung một đồng hồ.'),
  ])}

<h3>${t('Step 2: one class that writes', 'Bước 2: một lớp chuyên ghi')}</h3>
${mo('AuditLog.java', java(NK.AuditLog), true)}
<p>${t('Three points:', 'Ba điểm cần hiểu:')}</p>
${ds([
    `<strong>${t('Who:', 'Ai:')}</strong> ${t('the name comes from <code>SecurityContextHolder</code>, which Spring Security filled after checking the password or the token. Never take the name from the request body: anyone could write somebody else\'s name there.', 'tên lấy từ <code>SecurityContextHolder</code>, nơi Spring Security điền sau khi đã kiểm mật khẩu hoặc token. Đừng bao giờ lấy tên từ thân request: ai cũng ghi được tên người khác vào đó.')}`,
    `<strong>${t('Same transaction:', 'Cùng giao dịch:')}</strong> ${t('<code>JdbcClient</code> and JPA share one connection and one transaction here. Both lines are saved, or neither.', '<code>JdbcClient</code> và JPA ở đây dùng chung một kết nối và một giao dịch. Hoặc cả hai được lưu, hoặc không cái nào.')}`,
    `<strong><code>MANDATORY</code>:</strong> ${t('if somebody calls <code>record</code> without a transaction, it refuses instead of writing a lonely line. We called it that way on purpose:', 'nếu ai đó gọi <code>record</code> khi không có giao dịch, nó từ chối chứ không ghi một dòng lẻ loi. Chúng tôi cố ý gọi sai như vậy:')}`,
  ])}
${KHONG_TX}

<h3>${t('Step 3: the business method', 'Bước 3: phương thức nghiệp vụ')}</h3>
${mo('BookService.java', java(NK.BookService), true)}
${mo('Book.java', java(NK.Book), true)}
<p>${t(
    'Read the order: take a picture before, change, record both pictures. <code>Snapshot</code> is a small record that lists the fields we want to show. It is written by hand on purpose, because of the next trap.',
    'Đọc theo thứ tự: chụp lại trước khi đổi, đổi, rồi ghi cả hai bản chụp. <code>Snapshot</code> là một record nhỏ liệt kê những trường ta muốn cho xem. Viết tay là có chủ ý, vì cái bẫy ngay dưới đây.')}</p>
${luuY(t('Trap: do not turn the whole entity into JSON.', 'Bẫy: đừng biến cả entity thành JSON.'), t('It is one line shorter, and this is what we got for a member:', 'Cách đó ngắn hơn một dòng, và đây là thứ nhận được với một thành viên:'))}
${LO_MK}
<p>${t(
    'The hash of the password is now copied into a table that many people may read, and it stays there for years. For a password change, record only the action <code>PASSWORD_CHANGED</code> with no values. The same goes for tokens, card numbers and identity numbers.',
    'Mã băm của mật khẩu đã bị chép vào một bảng nhiều người được đọc, và nằm đó nhiều năm. Khi đổi mật khẩu, chỉ ghi việc <code>PASSWORD_CHANGED</code>, không ghi giá trị nào. Token, số thẻ, số căn cước cũng vậy.')}</p>

<h3>${t('Step 4: endpoints and who may read', 'Bước 4: endpoint và ai được đọc')}</h3>
${mo('BookController.java', java(NK.BookController))}
${mo('SecurityConfig.java', java(NK.SecurityConfig), true)}
${mo(t('The other files', 'Các tệp còn lại'), `${java(NK.AuditApplication)}${java(NK.BookRepository)}${props(NK['application.properties'])}<p>${t('Starters: webmvc, data-jpa, security, flyway; plus <code>flyway-database-postgresql</code> and the <code>postgresql</code> driver. Package <code>com.example.audit</code>. Create an empty database <code>shop</code> first.', 'Starter: webmvc, data-jpa, security, flyway; thêm <code>flyway-database-postgresql</code> và driver <code>postgresql</code>. Gói <code>com.example.audit</code>. Tạo trước cơ sở dữ liệu rỗng <code>shop</code>.')}</p>`)}

<h3>${t('Run it', 'Chạy thử')}</h3>
${CHAY}
<p>${t('Six calls, and the table holds two lines:', 'Sáu lần gọi, và bảng có đúng hai dòng:')}</p>
${BANG}
<p>${t(
    'The interesting one is <code>-5</code>. The code had already written the audit line when the database refused the price. Because both were in one transaction, the line was rolled back too. History never claims something that did not happen.',
    'Đáng chú ý nhất là <code>-5</code>. Mã đã ghi dòng nhật ký rồi thì cơ sở dữ liệu mới từ chối giá. Vì cả hai nằm trong một giao dịch, dòng đó cũng bị huỷ theo. Lịch sử không bao giờ kể một việc chưa từng xảy ra.')}</p>
<p>${t('Sometimes you want the opposite: to remember a <em>failed</em> attempt, such as a wrong password. Then the record needs its own transaction (<code>REQUIRES_NEW</code>), as measured in', 'Có lúc bạn muốn ngược lại: nhớ một lần làm <em>không thành</em>, ví dụ nhập sai mật khẩu. Khi đó bản ghi cần giao dịch riêng (<code>REQUIRES_NEW</code>), đã đo ở')} ${lk('sb-7-3-propagation', t('lesson 7.3', 'bài 7.3'))}.</p>

<h3>${t('Ask questions with SQL', 'Đặt câu hỏi bằng SQL')}</h3>
<p>${t('<code>-></code> takes a field as JSON, <code>->></code> takes it as text.', '<code>-></code> lấy một trường ở dạng JSON, <code>->></code> lấy ở dạng chữ.').replace(/->/g, '-&gt;').replace(/-&gt;>/g, '-&gt;&gt;')}</p>
<p>${t('The story of one book:', 'Câu chuyện của một cuốn sách:')}</p>
${TV1}${KQ1}
<p>${t('Only the fields that really changed:', 'Chỉ những trường thật sự thay đổi:')}</p>
${TV2}${KQ2}
<p>${t('A question about people:', 'Câu hỏi về người:')}</p>
${TV3}${KQ3}

<h3>${t('Protect the evidence', 'Giữ cho bằng chứng đáng tin')}</h3>
<p>${t('If the app can edit the history, so can someone who breaks into the app. Give the account used by the app only the right to add and read:', 'Nếu ứng dụng sửa được lịch sử thì kẻ đột nhập vào ứng dụng cũng sửa được. Hãy cho tài khoản của ứng dụng chỉ quyền thêm và đọc:')}</p>
${QUYEN}
${KQ_QUYEN}
<p>${t('This works only when the app does not connect as the owner of the table. Let one account run the migrations and another one run the app.', 'Cách này chỉ có tác dụng khi ứng dụng không kết nối bằng tài khoản chủ của bảng. Hãy để một tài khoản chạy migration và một tài khoản khác chạy ứng dụng.')}</p>

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${bang([t('Mistake', 'Lỗi'), t('What happens', 'Hậu quả')], [
    [t('Writing the record in a second call after the change is saved', 'Ghi nhật ký ở lần gọi thứ hai, sau khi đã lưu thay đổi'), t('The app stops between the two, and a change has no author.', 'Ứng dụng tắt giữa hai bước, và có một thay đổi không ai đứng tên.')],
    [t('Taking "before" after the change', 'Lấy "trước" sau khi đã đổi'), t('JPA gives you the same object, so before and after are equal. Take the snapshot first.', 'JPA đưa cho bạn đúng cùng một đối tượng, nên trước và sau giống nhau. Hãy chụp trước.')],
    [t('Recording every click', 'Ghi mọi cú bấm'), t('Nobody can find anything. Record what someone will ask about: money, permissions, status, deletion.', 'Không ai tìm được gì. Hãy ghi thứ sẽ có người hỏi: tiền, quyền, trạng thái, việc xoá.')],
    [t('Changing prices with SQL by hand', 'Đổi giá bằng SQL gõ tay'), t('The service is skipped, so nothing is recorded. A trigger in the database can cover this; we did not run one here.', 'Bỏ qua service nên không có gì được ghi. Trigger trong cơ sở dữ liệu lo được việc này; bài này chưa chạy trigger.')],
  ])}
<p>${t('You may also hear about <strong>Hibernate Envers</strong>, a library that keeps a full copy of each version of an entity. It is less code, but you control less of what is stored. We did not run it here.', 'Bạn cũng có thể nghe nói tới <strong>Hibernate Envers</strong>, thư viện giữ bản sao đầy đủ từng phiên bản của entity. Ít mã hơn, nhưng bạn kiểm soát được ít hơn những gì bị lưu. Bài này chưa chạy nó.')}</p>

<h3>${t('Your turn', 'Tự làm')}</h3>
${ds([
    t('Build the project and get the same two lines in the table.', 'Dựng dự án và có được đúng hai dòng như trên trong bảng.'),
    `${t('Add <code>POST /api/books</code> and <code>DELETE /api/books/{id}</code> with <code>BOOK_CREATED</code> and <code>BOOK_DELETED</code>.', 'Thêm <code>POST /api/books</code> và <code>DELETE /api/books/{id}</code> với <code>BOOK_CREATED</code> và <code>BOOK_DELETED</code>.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('Creation has no "before", deletion has no "after": pass <code>null</code>. For creation, save first, or the book has no id yet.', 'Tạo mới thì không có "trước", xoá thì không có "sau": truyền <code>null</code>. Khi tạo mới phải lưu trước, nếu không sách chưa có id.')}</p>`)}`,
    `${t('Prove the rollback: throw an exception at the end of <code>changePrice</code> and check both tables.', 'Chứng minh việc huỷ: ném một ngoại lệ ở cuối <code>changePrice</code> rồi xem cả hai bảng.')}`,
    `<strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): choose two actions that people will argue about later. Record who, when, before, after; no secrets; same transaction; a history page for administrators only; one test proves that a failed action leaves no line.', '(chỉ nêu yêu cầu): chọn hai việc mà sau này sẽ có người tranh cãi. Ghi ai, lúc nào, trước, sau; không có bí mật; cùng giao dịch; trang lịch sử chỉ dành cho quản trị; một test chứng minh việc không thành thì không để lại dòng nào.')}`,
  ], 'ol')}
<p><strong>${t('How to know you are done:', 'Tự kiểm đã đúng chưa:')}</strong> ${t('for any line in the table you can say who did it and what the value was before, and searching the whole table for "password" or "hash" finds no value.', 'với bất kỳ dòng nào trong bảng, bạn nói được ai làm và giá trị trước đó là gì; và tìm chữ "password" hay "hash" trong cả bảng không ra giá trị nào.')}</p>

<h3>${t('Words to keep', 'Thuật ngữ')}</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">audit log</span><span class="v">${t('a lasting record of business changes', 'bản ghi lâu dài về các thay đổi nghiệp vụ')}</span></div>
  <div class="kv"><span class="k">actor</span><span class="v">${t('the person or program that did it', 'người hoặc chương trình đã làm')}</span></div>
  <div class="kv"><span class="k">snapshot</span><span class="v">${t('the chosen values at one moment', 'các giá trị được chọn tại một thời điểm')}</span></div>
  <div class="kv"><span class="k">append-only</span><span class="v">${t('you can add lines, never edit or remove them', 'chỉ thêm dòng, không sửa hay xoá')}</span></div>
</div>
<p>${lk('sb-9-10-quiz-nhat-ky', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t(
    'Run for real on 26 December 2026: Spring Boot 4.1.2, Spring Security 7.1.2, Hibernate 7.4.13, OpenJDK 21.0.9, PostgreSQL 18.4. Not run on 4.2.1. The two users with fixed passwords are for the demo only; keep the JWT sign-in from this chapter in your project.',
    'Đã chạy thật ngày 26/12/2026: Spring Boot 4.1.2, Spring Security 7.1.2, Hibernate 7.4.13, OpenJDK 21.0.9, PostgreSQL 18.4. Chưa chạy trên 4.2.1. Hai người dùng có mật khẩu cố định chỉ để demo; trong dự án hãy giữ cách đăng nhập JWT của chương này.')}</em></p>`,
});

const QUIZ = quizMoi({
  so: '9.10', slug: 'sb-9-10-quiz-nhat-ky', ten: ['Quiz: change history', 'Kiểm tra: nhật ký thay đổi'], nhan: ['Chapter 9 · Quiz', 'Chương 9 · Kiểm tra'],
  moTa: 'Tám câu về audit log: cùng giao dịch, ai là người làm, không ghi bí mật, jsonb và quyền chỉ thêm.',
  cau: [
    Q('9b-1', 'Which question can the books table NOT answer by itself?|||Câu nào mà riêng bảng books KHÔNG trả lời được?', ['What is the price now?|||Giá hiện giờ là bao nhiêu?', 'Who changed the price yesterday?|||Hôm qua ai đổi giá?', 'How many books are there?|||Có bao nhiêu cuốn?', 'Which books cost over 100,000?|||Cuốn nào giá trên 100.000?'], 1, 'A normal table keeps only the present.|||Bảng thường chỉ giữ hiện tại.'),
    Q('9b-2', 'Why write the audit line in the same transaction as the change?|||Vì sao ghi dòng nhật ký trong cùng giao dịch với thay đổi?', ['It avoids a second write to the database|||Giảm được một lần ghi vào cơ sở dữ liệu', 'Both are saved or neither is|||Cả hai cùng được lưu hoặc cùng không', 'PostgreSQL requires it|||PostgreSQL bắt buộc', 'To save space|||Để tiết kiệm chỗ'], 1, 'In the lesson, the price -5 was refused and its audit line disappeared too.|||Trong bài, giá -5 bị từ chối và dòng nhật ký của nó cũng biến mất.'),
    Q('9b-3', 'Where should the name of the actor come from?|||Tên người làm nên lấy từ đâu?', ['A field in the JSON body|||Một trường trong thân JSON', 'The username in a header sent by the page|||Tên người dùng trong header do trang gửi', 'The user in SecurityContextHolder|||Người dùng trong SecurityContextHolder', 'The IP address|||Địa chỉ IP'], 2, 'Only the server\'s own check can be trusted. A body or a header can carry any name.|||Chỉ kết quả kiểm tra của máy chủ mới đáng tin. Thân request hay header thì ghi tên ai cũng được.'),
    Q('9b-4', 'record(...) has Propagation.MANDATORY and is called without a transaction. What happens?|||record(...) có Propagation.MANDATORY và bị gọi khi không có giao dịch. Chuyện gì xảy ra?', ['It starts a new transaction before writing|||Nó mở transaction mới trước khi ghi', 'It writes without a transaction|||Nó ghi mà không cần giao dịch', 'It throws IllegalTransactionStateException|||Nó ném IllegalTransactionStateException', 'It waits|||Nó đứng chờ'], 2, 'MANDATORY means "I only work inside somebody else\'s transaction".|||MANDATORY nghĩa là "tôi chỉ chạy bên trong giao dịch của người gọi".'),
    Q('9b-5', 'A user changes the password. What belongs in the audit log?|||Người dùng đổi mật khẩu. Nhật ký nên ghi gì?', ['Old and new password|||Mật khẩu cũ và mới', 'The old and new password hashes|||Mã băm của mật khẩu cũ và mới', 'The action, user and time|||Thao tác, người dùng và thời điểm', 'Nothing at all|||Không ghi gì'], 2, 'The event matters; the secret must not be copied, not even as a hash.|||Sự kiện thì cần ghi; bí mật thì không được chép, kể cả ở dạng băm.'),
    Q('9b-6', "What does after_data->>'price' return?|||after_data->>'price' trả về gì?", ['The field as text|||Trường đó ở dạng chữ', 'The entire JSON document as text|||Cả tài liệu JSON dưới dạng văn bản', 'True or false|||Đúng hoặc sai', 'The type of the field|||Kiểu của trường'], 0, 'Use ->> for text and cast it, for example ::int, before comparing numbers.|||Dùng ->> để lấy chữ, rồi ép kiểu, ví dụ ::int, trước khi so sánh số.'),
    Q('9b-7', 'You read the entity, change the price, then take the "before" snapshot. What do you record?|||Bạn đọc entity, đổi giá, rồi mới chụp "trước". Bạn ghi được gì?', ['The old price from the initial query|||Giá cũ từ truy vấn ban đầu', 'The new price in both snapshots|||Giá mới trong cả hai bản chụp', 'The null value from an empty snapshot|||Giá trị null từ bản chụp rỗng', 'An error from reading a modified entity|||Lỗi do đọc entity đã sửa'], 1, 'It is one object. Take the snapshot before you touch it.|||Đó là cùng một đối tượng. Hãy chụp trước khi sửa.'),
    Q('9b-8', 'The app account has only SELECT and INSERT on audit_log. What does that prevent?|||Tài khoản ứng dụng chỉ có SELECT và INSERT trên audit_log. Điều đó ngăn được gì?', ['Reading the history|||Đọc lịch sử', 'Changing existing entries|||Sửa các dòng đã ghi', 'Appending new entries from the application|||Thêm dòng mới từ ứng dụng', 'Backups|||Sao lưu'], 1, 'PostgreSQL answers "permission denied". The account must not be the owner of the table.|||PostgreSQL trả "permission denied". Tài khoản đó không được là chủ của bảng.'),
  ],
});
export default [BAI, QUIZ];
