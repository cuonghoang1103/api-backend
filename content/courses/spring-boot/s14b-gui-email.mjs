/**
 * Spring Boot — 14.8: gửi email (xác nhận đăng ký, quên mật khẩu) (+ quiz 14.9). Bổ sung 26/12/2026, đặt cuối Chương 14.
 * Đã chạy thật: Spring Boot 4.0.6 / Framework 7.0.7 / Angus Mail 2.0.5 (máy soạn bài chưa có starter-mail 4.1 hay 4.2), OpenJDK 21.0.9,
 * PostgreSQL 18.4, hộp thư giả fake-smtp.mjs trên Node 22. Chưa gửi qua máy chủ thư thật (Gmail…), chưa chạy Mailpit.
 */
import { java, js, sql, xml, props, bash, out, esc } from './_chung.mjs';
import { THU } from './_bo-sung-ma.mjs';
import { Q, lk, mo, bang, ds, luuY, baiMoi, quizMoi } from './_bo-sung.mjs';

const POM = xml(`
<dependency>
    <groupId>org.springframework.boot</groupId>
    <artifactId>spring-boot-starter-mail</artifactId>
</dependency>
`);
const SO_DO = out(`
browser          Spring Boot                         PostgreSQL        mail server
   |  register       |                                    |                 |
   |---------------->| begin                              |                 |
   |                 |--- save member + hash of token --->|                 |
   |                 |    publish MailRequested (waits)   |                 |
   |                 |--- commit ------------------------>|                 |
   |<---- 201 -------|                                    |                 |
   |                 |   another thread: send ------------------------------>|
`);
const CHAY_HOP = bash(`
node fake-smtp.mjs
`);
const GUI = out(`
$ curl -i localhost:8080/api/auth/register -H "Content-Type: application/json" \\
       -d '{"email":"an@example.com","fullName":"An <b>Trần</b>","password":"mat-khau-1"}'
HTTP/1.1 201
`);
const THU_DEN = out(`
----- new email -----
From: Book Shop <no-reply@bookshop.example>
To: an@example.com
Subject: Xác nhận email của bạn

<!doctype html>
<html lang="vi">
<body style="font-family: sans-serif">
  <h2>Chào An &lt;b&gt;Trần&lt;/b&gt;,</h2>
  <p>Bấm vào đường dẫn sau để xác nhận email. Đường dẫn có hạn 1440 phút.</p>
  <p><a href="http://localhost:5173/verify-email#token=MbYgXWNgnpJ9fbTK5UQAG-4bImoRGRZzu-OU05Kc9pw">Xác nhận email</a></p>
  <p>Nếu bạn không đăng ký, hãy bỏ qua thư này.</p>
</body>
</html>
`);
const DUNG_TOKEN = out(`
POST /api/auth/verify-email    {"token":"MbYg…"}                          -> 204
POST /api/auth/verify-email    {"token":"MbYg…"}   (second click)         -> 400
POST /api/auth/forgot-password {"email":"an@example.com"}                 -> 202   an email arrives
POST /api/auth/forgot-password {"email":"nobody@example.com"}             -> 202   no email, same answer
POST /api/auth/verify-email    {"token":"<the reset token>"}              -> 400   wrong purpose
POST /api/auth/reset-password  {"token":"YjiN…","newPassword":"…"}        -> 204
POST /api/auth/reset-password  {"token":"YjiN…","newPassword":"…"}        -> 400   already used
`);
const TRONG_CSDL = out(`
 id |    purpose     |   token_hash    | used
----+----------------+-----------------+------
  1 | VERIFY_EMAIL   | f29f5f969d7f... | t
  2 | RESET_PASSWORD | 0775e84e19ff... | t
`);
const SAI = java(`
@Transactional
public void register(...) {
    members.save(member);
    mails.send(welcome);                                    // the email leaves NOW
    throw new IllegalStateException("later step failed");   // and the member is rolled back
}
`);
const KQ_SAI = out(`
send inside the transaction : member saved? false     email received: "Welcome sai@example.com"
event, sent after commit    : member saved? false     email received: none
`);
const THU_LAI = out(`
21:13:52.587  task-3  sending MailRequested[template=reset-password]      (refused)
21:13:53.597  task-3  sending MailRequested[template=reset-password]      (refused)
21:13:55.602  task-3  sending MailRequested[template=reset-password]
21:13:55.617  task-3  sent MailRequested[template=reset-password]
`);
const BO_CUOC = out(`
21:13:57.927  sending …      21:13:58.939  sending …      21:14:00.946  sending …      21:14:04.948  sending …
21:14:04.951  ERROR gave up on MailRequested[template=reset-password]: Mail server connection failed.
              Couldn't connect to host, port: localhost, 2525; timeout 5000
`);
const THAT = props(`
# set on the server, never in Git
MAIL_HOST=smtp.your-provider.example
MAIL_PORT=587
MAIL_USERNAME=…
MAIL_PASSWORD=…
WEB_URL=https://your-site.example
SPRING_PROFILES_ACTIVE=prod
`);
const PROD = props(`
# application-prod.properties
spring.mail.properties.mail.smtp.auth=true
spring.mail.properties.mail.smtp.starttls.enable=true
spring.mail.properties.mail.smtp.starttls.required=true
`);
const TLS = out(`
gave up on MailRequested[template=reset-password]: … jakarta.mail.MessagingException: STARTTLS is required but host does not support STARTTLS
`);
const TRANG = js(`
// page /verify-email of the front end
const token = new URLSearchParams(location.hash.slice(1)).get('token');
// show a button "Confirm my email"; when it is pressed:
await fetch('/api/auth/verify-email', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ token }),
});
`);
const html = (s) => `<pre><code class="language-html">${esc(s)}</code></pre>`;

const BAI = baiMoi({
  so: '14.8', slug: 'sb-14-8-gui-email',
  ten: ['Sending email: confirm an address, reset a password', 'Gửi email: xác nhận địa chỉ, đặt lại mật khẩu'],
  nhan: ['Chapter 14 · Lesson 14.8', 'Chương 14 · Bài 14.8'],
  moTa: 'JavaMailSender với hộp thư giả tự viết: thư xác nhận và quên mật khẩu, mẫu HTML, mã dùng một lần chỉ lưu bản băm, gửi sau khi giao dịch đã lưu, thử lại bằng @Retryable, và giữ kín mật khẩu SMTP.',
  than: (t, en) => `<p class="lead">${t(
    'Two emails appear in nearly every project: "confirm your address" and "reset your password". The sending itself is ten lines. The hard part is around it: do not send for a member who was never saved, do not make the user wait, do not leak the secret link.',
    'Gần như dự án nào cũng có hai lá thư: "xác nhận địa chỉ" và "đặt lại mật khẩu". Phần gửi chỉ mười dòng. Phần khó nằm xung quanh: đừng gửi cho một thành viên chưa hề được lưu, đừng bắt người dùng đứng chờ, đừng để lộ đường dẫn bí mật.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
${ds([
    t('Send an HTML email with <code>JavaMailSender</code> and see it without a real mail account.', 'Gửi thư HTML bằng <code>JavaMailSender</code> và xem được thư mà không cần tài khoản thật.'),
    t('Send only after the data is saved, on another thread, with a few retries.', 'Chỉ gửi sau khi dữ liệu đã lưu, trên một luồng khác, có thử lại vài lần.'),
    t('Make a link that works once and expires.', 'Tạo đường dẫn chỉ dùng được một lần và có hạn.'),
    t('Keep the mail password out of the code.', 'Không để mật khẩu gửi thư trong mã.'),
  ])}
<p>${t('You need', 'Bạn cần học trước')} ${lk('sb-14-3-application-event', t('14.3 (events after commit)', '14.3 (sự kiện sau commit)'))} ${t('and', 'và')} ${lk('sb-9-2-password-encoder', t('9.2 (password hashing)', '9.2 (băm mật khẩu)'))}.</p>

<h3>${t('How an email leaves', 'Thư rời đi thế nào')}</h3>
<p>${t(
    'Your app does not deliver mail to people. It hands the message to a <strong>mail server</strong> using a protocol called <strong>SMTP</strong>, the way you drop a letter at the post office. The post office may be slow, closed, or say "come back later".',
    'Ứng dụng của bạn không tự mang thư tới từng người. Nó đưa thư cho một <strong>máy chủ thư</strong> qua giao thức <strong>SMTP</strong>, giống như bạn gửi thư ở bưu điện. Bưu điện có thể chậm, đóng cửa, hoặc bảo "lát nữa quay lại".')}</p>
${SO_DO}

<h3>${t('Step 1: a fake mailbox on your computer', 'Bước 1: hộp thư giả trên máy bạn')}</h3>
<p>${t('While you develop, never send to real people. This small Node program speaks just enough SMTP to receive a message and print it. It needs no library.', 'Trong lúc phát triển, đừng bao giờ gửi cho người thật. Chương trình Node nhỏ này nói vừa đủ SMTP để nhận thư và in ra. Không cần thư viện nào.')}</p>
${mo('fake-smtp.mjs', js(THU['fake-smtp']), true)}
${CHAY_HOP}
<p>${t('You do not have to understand every line. If you use Docker, a ready-made tool named <strong>Mailpit</strong> does the same with a web page to read the mails; we did not run it for this lesson.', 'Bạn không cần hiểu từng dòng. Nếu dùng Docker, có công cụ làm sẵn tên <strong>Mailpit</strong> làm việc tương tự, kèm trang web để đọc thư; bài này chưa chạy nó.')}</p>

<h3>${t('Step 2: settings', 'Bước 2: cấu hình')}</h3>
${POM}
${mo('application.properties', props(THU['application.properties']), true)}
${ds([
    t('<code>${MAIL_PASSWORD:}</code> means: read the environment variable, or use an empty text. The real password never appears in the project.', '<code>${MAIL_PASSWORD:}</code> nghĩa là: đọc biến môi trường, không có thì dùng chuỗi rỗng. Mật khẩu thật không bao giờ xuất hiện trong dự án.').replaceAll('${', '&#36;{'),
    t('The three timeouts matter. We tried a server that accepts the connection and then says nothing: with these lines the app gave up after 5 seconds. The library has no limit of its own.', 'Ba dòng timeout rất quan trọng. Chúng tôi đã thử một máy chủ nhận kết nối rồi im lặng: có ba dòng này, ứng dụng bỏ cuộc sau 5 giây. Bản thân thư viện không tự đặt giới hạn.'),
  ])}

<h3>${t('Step 3: the message', 'Bước 3: lá thư')}</h3>
<p>${t('The text lives in a file, so you can change a sentence without touching Java.', 'Lời thư nằm trong tệp riêng, nên bạn sửa một câu mà không phải đụng tới Java.')}</p>
${mo('src/main/resources/mail/verify-email.html', html(THU['verify-email.html']), true)}
${mo('src/main/resources/mail/reset-password.html', html(THU['reset-password.html']))}
${mo('MailSenderService.java', java(THU.MailSenderService), true)}
${ds([
    t('<code>MimeMessageHelper</code> with <code>"UTF-8"</code> keeps Vietnamese letters correct in the subject and the body.', '<code>MimeMessageHelper</code> với <code>"UTF-8"</code> giữ đúng chữ tiếng Việt trong tiêu đề và thân thư.'),
    t('<code>htmlEscape</code> is needed because the name was typed by a stranger. Without it, somebody could put their own link inside <em>your</em> email.', 'Cần <code>htmlEscape</code> vì tên do người lạ gõ. Không có nó, ai đó có thể nhét đường dẫn của họ vào thư của <em>bạn</em>.'),
    `${t('If you already use Thymeleaf', 'Nếu bạn đã dùng Thymeleaf')} (${lk('sb-19-2-thymeleaf-co-ban', t('lesson 19.2', 'bài 19.2'))}), ${t('it can fill these templates and escapes by itself.', 'nó điền được các mẫu này và tự escape.')}`,
  ])}

<h3>${t('Step 4: a link that works once', 'Bước 4: đường dẫn dùng một lần')}</h3>
${mo('V1__members.sql', sql(THU['V1__members.sql']))}
${mo('OneTimeTokens.java', java(THU.OneTimeTokens), true)}
<p>${t(
    'Whoever holds a reset link can take over the account, so treat it like a password. The database keeps only its SHA-256 hash: someone who steals the table cannot build a link from it. Plain SHA-256 is enough here because the token is 32 random bytes, which nobody can guess. A password chosen by a person still needs BCrypt.',
    'Ai cầm đường dẫn đặt lại mật khẩu là chiếm được tài khoản, nên hãy coi nó như mật khẩu. Cơ sở dữ liệu chỉ giữ bản băm SHA-256: kẻ lấy được bảng cũng không dựng lại được đường dẫn. Ở đây SHA-256 là đủ vì mã gồm 32 byte ngẫu nhiên, không ai đoán được. Mật khẩu do người đặt thì vẫn phải dùng BCrypt.')}</p>

<h3>${t('Step 5: say "send it", but only after the commit', 'Bước 5: nói "gửi đi", nhưng chỉ sau khi commit')}</h3>
${mo('MemberService.java', java(THU.MemberService), true)}
${mo('MailRequested.java', java(THU.MailRequested), true)}
${mo('MailListener.java', java(THU.MailListener), true)}
${mo(t('Controller, entity and main class', 'Controller, entity và lớp chính'), java(THU.MemberController) + java(THU.Member) + java(THU.MemberRepository) + java(THU.MemberApplication))}
<p>${t('The other starters of this project: webmvc, data-jpa, validation and flyway, plus <code>flyway-database-postgresql</code>, the <code>postgresql</code> driver and <code>spring-security-crypto</code> (only for BCrypt).', 'Các starter còn lại của dự án: webmvc, data-jpa, validation và flyway, cộng <code>flyway-database-postgresql</code>, driver <code>postgresql</code> và <code>spring-security-crypto</code> (chỉ để dùng BCrypt).')}</p>
<p>${t('Why not simply call <code>mails.send</code> inside <code>register</code>? We ran both ways with a step that fails at the end:', 'Vì sao không gọi thẳng <code>mails.send</code> trong <code>register</code>? Chúng tôi chạy cả hai cách, với một bước bị lỗi ở cuối:')}</p>
${SAI}
${KQ_SAI}
<p>${t('An email cannot be taken back. In the first way, a stranger receives a welcome for an account that does not exist.', 'Thư đã gửi thì không rút lại được. Với cách đầu, có người nhận lời chào cho một tài khoản không tồn tại.')}</p>

<h3>${t('Run it', 'Chạy thử')}</h3>
${GUI}
<p>${t('The terminal of the fake mailbox prints:', 'Cửa sổ của hộp thư giả in ra:')}</p>
${THU_DEN}
<p>${t('Vietnamese is correct, and the <code>&lt;b&gt;</code> in the name became harmless text. Then the links:', 'Tiếng Việt đúng, và <code>&lt;b&gt;</code> trong tên đã thành chữ vô hại. Tiếp theo là các đường dẫn:')}</p>
${DUNG_TOKEN}
${TRONG_CSDL}
<p>${t(
    'Look at <code>nobody@example.com</code>. The answer is 202 in both cases, so a stranger cannot use this page to find out who has an account. Registration still answers 409 for a known address, which does tell. Many shops accept that; a clinic or a bank should answer the same thing every time and explain by email.',
    'Hãy nhìn <code>nobody@example.com</code>. Cả hai trường hợp đều trả 202, nên người lạ không dùng trang này để dò xem ai có tài khoản. Riêng đăng ký thì vẫn trả 409 với địa chỉ đã có, tức là vẫn lộ. Nhiều cửa hàng chấp nhận điều đó; phòng khám hay ngân hàng thì nên luôn trả giống nhau và giải thích qua thư.')}</p>
<h4>${t('The page behind the link', 'Trang đứng sau đường dẫn')}</h4>
${TRANG}
<p>${t(
    'The token sits after <code>#</code>, and the browser never sends that part to a server, so it stays out of server logs. The page asks for a click before it calls the API. Some mail systems open every link in a letter to scan it; if a plain GET confirmed the address, the scanner would use up the link before the person did.',
    'Mã nằm sau dấu <code>#</code>, phần này trình duyệt không gửi lên máy chủ, nên nó không lọt vào log. Trang chờ người dùng bấm rồi mới gọi API. Một số hệ thống thư tự mở mọi đường dẫn để quét; nếu chỉ cần GET là xác nhận xong thì máy quét đã dùng mất đường dẫn trước người nhận.')}</p>

<h3>${t('When the mail server has a bad day', 'Khi máy chủ thư trục trặc')}</h3>
<p>${t('Start the mailbox with <code>FAIL=2 node fake-smtp.mjs</code>. It refuses twice with "451 try again later". <code>@Retryable</code>, built into Spring Framework 7, waits 1 second, then 2, then 4. (In Windows PowerShell, type <code>$env:FAIL=2; node fake-smtp.mjs</code>.)', 'Khởi động hộp thư bằng <code>FAIL=2 node fake-smtp.mjs</code>. Nó từ chối hai lần với "451 try again later". <code>@Retryable</code>, có sẵn trong Spring Framework 7, chờ 1 giây, rồi 2, rồi 4. (Trên Windows PowerShell, gõ <code>$env:FAIL=2; node fake-smtp.mjs</code>.)')}</p>
${THU_LAI}
<p>${t('Now stop the mailbox completely. The user still gets 202 in a few milliseconds, and the log shows four tries:', 'Giờ tắt hẳn hộp thư. Người dùng vẫn nhận 202 sau vài mili giây, còn log cho thấy bốn lần thử:')}</p>
${BO_CUOC}
<p>${t(
    'After that the email is lost. For these two letters that is acceptable, because the user can press "send again". For an invoice it is not: store the request in a table and let a job send it, as in',
    'Sau đó lá thư mất hẳn. Với hai loại thư này thì chấp nhận được, vì người dùng bấm "gửi lại" được. Với hoá đơn thì không: hãy lưu yêu cầu vào một bảng rồi để một việc nền gửi, như ở')} ${lk('sb-14-4-outbox', t('lesson 14.4, the outbox', 'bài 14.4, outbox'))}.</p>

<h3>${t('Going live', 'Khi dùng thật')}</h3>
<p>${t('The code does not change. Only the environment variables do:', 'Mã không đổi. Chỉ biến môi trường đổi:')}</p>
${THAT}
${PROD}
<p>${t('<code>required=true</code> means "never send in clear text". We checked it against the fake mailbox, which has no encryption, and the app refused:', '<code>required=true</code> nghĩa là "không bao giờ gửi dạng không mã hoá". Chúng tôi thử với hộp thư giả, vốn không có mã hoá, và ứng dụng từ chối gửi:')}</p>
${TLS}
${luuY(t('Trap: the password in Git.', 'Bẫy: mật khẩu nằm trong Git.'), t(
    'Deleting it in the next commit does not help; it stays in the history. If it happens, create a new password at the provider first, then clean up. With Gmail you need an "app password", not your normal one, and Gmail limits how many letters you can send per day.',
    'Xoá ở commit sau không cứu được; nó vẫn nằm trong lịch sử. Nếu lỡ, hãy tạo mật khẩu mới ở nhà cung cấp trước, rồi mới dọn. Với Gmail bạn cần "mật khẩu ứng dụng", không phải mật khẩu thường, và Gmail giới hạn số thư mỗi ngày.'))}

<h3>${t('Common mistakes', 'Lỗi hay gặp')}</h3>
${bang([t('What you see', 'Bạn thấy'), t('Cause and fix', 'Nguyên nhân và cách sửa')], [
    [`<code>Couldn't connect to host, port: localhost, 2525</code>`, t('The fake mailbox is not running.', 'Hộp thư giả chưa chạy.')],
    [t('No email and no error at all', 'Không có thư, cũng không có lỗi'), t('The event was published outside a transaction, so the listener was never called. Add <code>@Transactional</code> to the method.', 'Sự kiện được phát ngoài giao dịch nên listener không bao giờ được gọi. Thêm <code>@Transactional</code> vào phương thức.')],
    [t('It is tried only once', 'Chỉ thử đúng một lần'), t('<code>@EnableResilientMethods</code> is missing, or the method is called from inside the same class.', 'Thiếu <code>@EnableResilientMethods</code>, hoặc phương thức được gọi từ chính lớp đó.')],
    [t('The link appears in the log', 'Đường dẫn lọt vào log'), t('A record prints all its fields. That is why <code>MailRequested</code> has its own <code>toString</code>.', 'Record tự in mọi trường của nó. Vì thế <code>MailRequested</code> có <code>toString</code> riêng.')],
    [t('Letters go to the spam folder', 'Thư vào mục spam'), t('The domain needs SPF, DKIM and DMARC records. Your provider tells you which lines to add to the DNS.', 'Tên miền cần các bản ghi SPF, DKIM và DMARC. Nhà cung cấp cho bạn biết phải thêm dòng nào vào DNS.')],
  ])}

<h3>${t('Your turn', 'Tự làm')}</h3>
${ds([
    t('Run the project and confirm an address from start to end. Then try the same link again.', 'Chạy dự án và xác nhận một địa chỉ từ đầu tới cuối. Rồi thử lại đúng đường dẫn đó.'),
    t('Restart the mailbox with <code>FAIL=5</code>. How many tries do you see, and what does the user see?', 'Khởi động lại hộp thư với <code>FAIL=5</code>. Bạn thấy bao nhiêu lần thử, và người dùng thấy gì?'),
    `${t('Add "send again" for the confirmation email, at most once per minute, and make the older link stop working.', 'Thêm nút "gửi lại" cho thư xác nhận, tối đa mỗi phút một lần, và làm cho đường dẫn cũ hết tác dụng.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('Store <code>created_at</code> in the token table and look at the newest row. To cancel older links, set <code>used_at</code> on them in the same transaction.', 'Lưu <code>created_at</code> trong bảng mã và xem dòng mới nhất. Muốn huỷ đường dẫn cũ, đặt <code>used_at</code> cho chúng trong cùng giao dịch.')}</p>`)}`,
    `${t('After a password reset, sign out all devices.', 'Sau khi đặt lại mật khẩu, đăng xuất mọi thiết bị.')} ${mo(t('Hint', 'Gợi ý'), `<p>${t('Revoke the refresh tokens of that member, in the same transaction. See', 'Thu hồi các refresh token của thành viên đó, trong cùng giao dịch. Xem')} ${lk('sb-9-5-refresh-token', t('lesson 9.5', 'bài 9.5'))}.</p>`)}`,
    `<strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): forgot-password from the page to the email to the new password. The answer never tells whether an account exists; the link lasts 15 minutes and works once; no secret in Git or in the log; the user never waits for the mail server.', '(chỉ nêu yêu cầu): quên mật khẩu, từ trang web tới thư tới mật khẩu mới. Câu trả lời không bao giờ cho biết tài khoản có tồn tại không; đường dẫn sống 15 phút và dùng một lần; không có bí mật trong Git hay log; người dùng không phải chờ máy chủ thư.')}`,
  ], 'ol')}
<p><strong>${t('How to know you are done:', 'Tự kiểm đã đúng chưa:')}</strong> ${t('with the mailbox off, registering is still fast; searching the log for a token finds nothing; and the second use of a link gives 400.', 'tắt hộp thư mà đăng ký vẫn nhanh; tìm một mã trong log không thấy gì; và dùng đường dẫn lần hai thì nhận 400.')}</p>

<h3>${t('Words to keep', 'Thuật ngữ')}</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">SMTP</span><span class="v">${t('the protocol used to hand over an email', 'giao thức dùng để chuyển thư đi')}</span></div>
  <div class="kv"><span class="k">STARTTLS</span><span class="v">${t('switches an open connection to an encrypted one', 'chuyển một kết nối đang mở sang dạng mã hoá')}</span></div>
  <div class="kv"><span class="k">one-time token</span><span class="v">${t('a random code that works once and expires', 'mã ngẫu nhiên, dùng một lần và có hạn')}</span></div>
  <div class="kv"><span class="k">retry / backoff</span><span class="v">${t('try again, waiting longer each time', 'thử lại, mỗi lần chờ lâu hơn')}</span></div>
</div>
<p>${lk('sb-14-9-quiz-gui-email', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t(
    'Run for real on 26 December 2026 with Spring Boot 4.0.6, Spring Framework 7.0.7, Angus Mail 2.0.5, OpenJDK 21.0.9, PostgreSQL 18.4 and Node 22. This is older than the 4.1.2 of the rest of the course: the mail starter for newer versions was not on the computer where the lesson was written. We expect the same code to work there, but have not run it. Nothing was sent through a real mail provider, and the small page script was not opened in a browser.',
    'Đã chạy thật ngày 26/12/2026 với Spring Boot 4.0.6, Spring Framework 7.0.7, Angus Mail 2.0.5, OpenJDK 21.0.9, PostgreSQL 18.4 và Node 22. Bản này cũ hơn bản 4.1.2 của các bài khác: máy soạn bài không có sẵn starter gửi thư của bản mới hơn. Chúng tôi nghĩ mã này chạy được ở bản mới, nhưng chưa chạy thử. Chưa gửi qua nhà cung cấp thư thật nào, và đoạn mã của trang web chưa mở trên trình duyệt.')}</em></p>`,
});

const QUIZ = quizMoi({
  so: '14.9', slug: 'sb-14-9-quiz-gui-email', ten: ['Quiz: sending email', 'Kiểm tra: gửi email'], nhan: ['Chapter 14 · Quiz', 'Chương 14 · Kiểm tra'],
  moTa: 'Tám câu về gửi thư sau commit, thử lại, mã dùng một lần, không lộ tài khoản và mật khẩu SMTP.',
  cau: [
    Q('14b-1', 'send() is called inside the transaction and a later step throws. What is the result?|||send() được gọi trong giao dịch và một bước sau đó ném lỗi. Kết quả?', ['No member and no email after rollback|||Không có thành viên và email sau rollback', 'No member, but the email was sent|||Không có thành viên, nhưng thư đã gửi', 'The member was saved but the email was cancelled|||Đã lưu thành viên nhưng huỷ gửi email', 'Both are saved|||Cả hai đều được lưu'], 1, 'A rollback undoes the database, not the outside world.|||Rollback chỉ hoàn tác cơ sở dữ liệu, không hoàn tác thế giới bên ngoài.'),
    Q('14b-2', 'When does a method with @TransactionalEventListener run by default?|||Mặc định phương thức có @TransactionalEventListener chạy khi nào?', ['As soon as the event is published|||Ngay khi sự kiện được phát', 'After the transaction commits|||Sau khi giao dịch commit', 'After a rollback|||Sau khi rollback', 'Every minute|||Mỗi phút'], 1, 'AFTER_COMMIT is the default phase.|||AFTER_COMMIT là pha mặc định.'),
    Q('14b-3', 'You publish the event from a method without @Transactional. What happens to the email?|||Bạn phát sự kiện từ một phương thức không có @Transactional. Lá thư sẽ ra sao?', ['It is sent immediately because no commit is pending|||Email được gửi ngay vì không phải chờ commit', 'It is skipped without an error|||Email bị bỏ qua mà không báo lỗi', 'It is sent twice|||Được gửi hai lần', 'The app stops|||Ứng dụng dừng'], 1, 'No transaction means no commit to wait for, so the listener is skipped silently.|||Không có giao dịch thì không có commit để chờ, nên listener bị bỏ qua lặng lẽ.'),
    Q('14b-4', 'Why store only a hash of the reset token?|||Vì sao chỉ lưu bản băm của mã đặt lại mật khẩu?', ['It is shorter|||Ngắn hơn', 'A leaked hash cannot serve as the reset token|||Mã băm bị lộ không dùng làm token đặt lại được', 'PostgreSQL needs a hash to enforce uniqueness on tokens|||PostgreSQL cần mã băm để đảm bảo token không trùng', 'To make the link prettier|||Để đường dẫn đẹp hơn'], 1, 'The link opens the account, so it deserves the same care as a password.|||Đường dẫn mở được tài khoản, nên phải giữ như giữ mật khẩu.'),
    Q('14b-5', 'forgot-password receives an address that has no account. Best answer?|||forgot-password nhận một địa chỉ không có tài khoản. Trả lời thế nào là tốt nhất?', ['404 with a message that the account does not exist|||404 kèm thông báo tài khoản không tồn tại', '202 with the usual response|||202 với phản hồi như thường lệ', '409', '500'], 1, 'Different answers let a stranger test who has an account.|||Trả lời khác nhau thì người lạ dò được ai có tài khoản.'),
    Q('14b-6', 'maxRetries = 3 and the mail server is down. How many attempts are made in total?|||maxRetries = 3 và máy chủ thư đang tắt. Tổng cộng có mấy lần gửi?', ['1', '3', '4', '6|||6'], 2, 'The first try plus three retries. The log in the lesson shows four "sending" lines.|||Lần đầu cộng ba lần thử lại. Log trong bài có bốn dòng "sending".'),
    Q('14b-7', 'Where does the SMTP password belong?|||Mật khẩu SMTP để ở đâu?', ['A committed entry in application.properties|||Một mục trong application.properties đã commit', 'A constant in Java|||Một hằng trong Java', 'An environment variable on the server|||Biến môi trường trên máy chủ', 'An environment variable in the React build|||Biến môi trường khi build ứng dụng React'], 2, 'The project only names the variable. The value is set where the app runs.|||Dự án chỉ ghi tên biến. Giá trị được đặt ở nơi ứng dụng chạy.'),
    Q('14b-8', 'An invoice email must never be lost. Which design fits?|||Thư hoá đơn không được phép mất. Thiết kế nào hợp?', ['Run the email task with @Async and retry three times|||Chạy tác vụ gửi email bằng @Async rồi thử lại ba lần', 'Save a pending email in an outbox for a worker to send|||Lưu email chờ gửi vào outbox để worker xử lý', 'Send the email inside the same database transaction as the invoice|||Gửi email trong cùng transaction cơ sở dữ liệu với hoá đơn', 'Keep the user waiting for a successful SMTP response|||Để người dùng chờ tới khi SMTP trả thành công'], 1, 'After the retries give up, only something saved in the database can be tried again tomorrow.|||Khi đã hết lượt thử, chỉ thứ đã lưu trong cơ sở dữ liệu mới gửi lại được vào ngày mai.'),
  ],
});
export default [BAI, QUIZ];
