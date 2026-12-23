/** 3.1 — Xin quyền chỉ đọc bằng một email có sẵn câu lệnh, và không làm chậm hệ thống đang chạy. */
import { bai, bang, bash, bay, cauAnh, chu, cl, cs, fd, py, ra, sql, tap, thuatNgu, tomTat } from '../_chung.mjs';
import { CODE, OUT } from '../_ma.mjs';

export default bai({
  slug: 'fde-3-1-vao-csdl-an-toan', chuong: 3, so: '3.1',
  en: 'Entering a production database safely', vi: 'Vào CSDL đang chạy cho an toàn',
  moTa: 'The request for a read-only account, word for word, and two limits that keep you from freezing the customer’s system.|||Email xin tài khoản chỉ đọc, viết sẵn từng chữ, và hai giới hạn giữ bạn khỏi làm đứng hệ thống của khách.',
  L: (t, en) => `
<p class="lead">${t(
    'So far you worked on a copy. For a tool that is used every day you need the living database, the one that prints today’s delivery lists. Khoa has good reasons to be nervous. This lesson is about earning that access and never making him regret it.',
    'Tới giờ bạn làm trên bản sao. Muốn có công cụ dùng hằng ngày thì phải vào CSDL đang sống, cái đang in danh sách giao hàng của hôm nay. Anh Khoa có lý do để lo. Bài này nói về cách được tin mà cấp quyền, và không bao giờ làm anh phải hối hận.')}</p>

<h3>${t('A guest in the kitchen', 'Khách vào bếp nhà hàng')}</h3>
<p>${t('A restaurant lets you watch the cooks during the lunch rush. You stand where they tell you, you touch nothing, and you do not ask the chef for a fifteen-minute explanation while twenty orders are waiting. Do that, and you may come back tomorrow.', 'Nhà hàng cho bạn vào bếp xem nấu giữa giờ trưa. Bạn đứng đúng chỗ người ta chỉ, không đụng vào gì, và không bắt bếp trưởng giảng giải mười lăm phút khi đang có hai mươi món chờ. Làm được vậy thì ngày mai bạn còn được vào.')}</p>

<h3>${t('Send the request with the solution inside', 'Gửi lời xin kèm sẵn cách làm')}</h3>
<p>${t('"Can I have database access?" gives Khoa work and worries. Send him something he can read in a minute and run in another.', '"Cho em xin quyền vào CSDL" đẩy cho anh Khoa cả việc lẫn nỗi lo. Hãy gửi thứ anh đọc một phút là hiểu, chạy một phút là xong.')}</p>
${chu(t(`Subject: Read-only account for the reply assistant, 5 tables, script attached

Hi Khoa,

For the order screen I need to read five tables: orders, customers, scan_events,
tickets, drivers. From customers only id and phone. From orders everything except
the receiver's name and phone. Nothing else, and never write.

The attached script creates the account. It
- can only SELECT these tables and columns,
- stops any query after 5 seconds,
- opens at most 2 connections.

Which hours should I avoid? My plan is one short query per opened ticket and
nothing at all between 7:00 and 8:00, when you print the delivery lists.
If anything becomes slow, please switch me off first and call me after. The first
line stops new logins, the second one ends what is running:
    ALTER ROLE fde_doc NOLOGIN;
    SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'fde_doc';

Could we do this together on Thursday? Ten minutes are enough.`, `Tiêu đề: Tài khoản chỉ đọc cho trợ lý trả lời, 5 bảng, kèm script

Chào anh Khoa,

Để làm màn hình đơn, em cần đọc năm bảng: orders, customers, scan_events, tickets,
drivers. Bảng customers chỉ lấy id và phone. Bảng orders không lấy tên và số của
người nhận. Không đọc gì khác, và không ghi gì cả.

Script đính kèm tạo tài khoản đó. Nó
- chỉ SELECT được đúng những bảng và cột này,
- tự dừng mọi câu truy vấn sau 5 giây,
- mở nhiều nhất 2 kết nối.

Giờ nào em nên tránh ạ? Em dự tính mỗi phiếu mở ra thì chạy một câu ngắn, và không
chạy gì từ 7 tới 8 giờ, lúc bên anh in danh sách giao hàng.
Nếu thấy chậm, anh cứ dừng em trước rồi gọi em sau. Dòng đầu chặn đăng nhập mới,
dòng sau ngắt câu đang chạy:
    ALTER ROLE fde_doc NOLOGIN;
    SELECT pg_terminate_backend(pid) FROM pg_stat_activity WHERE usename = 'fde_doc';

Thứ Năm mình làm chung được không anh? Mười phút là xong.`))}
${sql(CODE['chi-doc.sql'])}
<p>${t('Then test the account together with him, in front of his eyes:', 'Rồi thử tài khoản cùng anh, ngay trước mắt anh:')}</p>
${bang([t('You run', 'Bạn chạy'), t('It must answer', 'Nó phải trả lời')], [
    ['<code>SELECT count(*) FROM orders;</code>', t('a number', 'một con số')],
    ['<code>SELECT receiver FROM orders;</code>', '<code>permission denied for table orders</code>'],
    ['<code>SELECT name FROM customers;</code>', '<code>permission denied for table customers</code>'],
    ['<code>DELETE FROM orders;</code>', '<code>cannot execute DELETE in a read-only transaction</code>'],
    ['<code>SET default_transaction_read_only = off;</code><br><code>DELETE FROM orders;</code>', '<code>permission denied for table orders</code>'],
  ])}
<p>${t('The second line is worth more than any promise: the receivers of the parcels are out of your reach, and Khoa has seen it. Be exact about the last two lines, because somebody in IT will ask. The grants are the lock. The two <code>ALTER ROLE … SET</code> lines are only default settings, which the account can change itself. They protect against your own mistakes, not against a thief.', 'Dòng hai đáng giá hơn mọi lời hứa: bạn không với tới được người nhận hàng, và anh Khoa đã tận mắt thấy. Hãy nói cho đúng về hai dòng cuối, vì thế nào bên IT cũng hỏi. Quyền được cấp mới là ổ khoá. Hai dòng <code>ALTER ROLE … SET</code> chỉ là mức mặc định mà chính tài khoản tự đổi được. Chúng chặn lỗi lỡ tay của bạn, không chặn kẻ gian.')}</p>
<p>${t('The column list also has a price: <code>SELECT *</code> is refused now, so your programs must name every column they read. That is a good habit anyway. With another database only the words change: SQL Server and MySQL can grant single columns too. The idea stays: few tables, few columns, no writing, a time limit, a switch.', 'Cấp theo cột cũng có cái giá: giờ <code>SELECT *</code> bị từ chối, nên chương trình phải gọi tên từng cột nó đọc. Đằng nào đó cũng là thói quen tốt. Khách dùng hệ khác thì chỉ đổi chữ: SQL Server và MySQL cũng cấp quyền theo từng cột được. Ý vẫn vậy: ít bảng, ít cột, không ghi, có giới hạn giờ, có công tắc tắt.')}</p>

<h3>${t('The report that froze Co Trang', 'Báo cáo từng làm Cò Trắng đứng hình')}</h3>
<p>${t(
    'Khoa told you: one report stopped the whole software for ten minutes. A query can be read-only and still do harm, because it uses the same disk and processor as everybody else. The classic accident is a forgotten join condition. Three tables of {{don_tong}} orders without a condition make {{don_tong}} × {{don_tong}} × {{don_tong}} rows.',
    'Anh Khoa đã kể: một báo cáo làm cả phần mềm đứng mười phút. Truy vấn chỉ đọc vẫn gây hại được, vì nó dùng chung ổ đĩa và bộ xử lý với mọi người. Tai nạn kinh điển là quên điều kiện nối bảng. Ba lần bảng {{don_tong}} đơn mà không có điều kiện nối thì ra {{don_tong}} × {{don_tong}} × {{don_tong}} dòng.')}</p>
<p>${t('Try it on your copy, with a brake. SQLite has no <code>statement_timeout</code>, so we build one. Save as <code>hoi_gioi_han.py</code>:', 'Thử trên bản sao của bạn, có phanh. SQLite không có <code>statement_timeout</code> nên ta tự làm. Lưu thành <code>hoi_gioi_han.py</code>:')}</p>
${py(CODE['hoi_gioi_han.py'])}
${bash('python3 hoi_gioi_han.py "SELECT COUNT(*) FROM orders a, orders b, orders c"')}
${ra(OUT['hoi_gioi_han.py'])}
${en ? '<p class="ghi-chu">"Stopped after 2 seconds. Look at the query again before the next attempt."</p>' : ''}
<p>${t('Without the brake this would run for days. Three habits prevent most accidents: a time limit in the account, <code>LIMIT 100</code> on every query you type by hand, and trying anything new on the copy first.', 'Không có phanh thì câu này chạy nhiều ngày. Ba thói quen tránh được phần lớn tai nạn: giới hạn giờ đặt ngay trong tài khoản, <code>LIMIT 100</code> ở mọi câu gõ tay, và thứ gì mới thì thử trên bản sao trước.')}</p>
${cl('info', `<p>${t(
    `<strong>Foundations, if you need them:</strong> how a plan is read and why an index helps is in ${cs('postgresql', 'postgresql-10-1-doc-explain', 'reading EXPLAIN')}; why connections are expensive is in ${cs('postgresql', 'postgresql-14-1-gia-ket-noi', 'the price of a connection')}. Here you need one rule: at the customer, <em>your</em> slow query is <em>their</em> outage.`,
    `<strong>Phần nền, nếu bạn cần:</strong> đọc kế hoạch chạy và vì sao chỉ mục giúp nhanh thì ở bài ${cs('postgresql', 'postgresql-10-1-doc-explain', 'đọc EXPLAIN')}; vì sao kết nối tốn kém thì ở bài ${cs('postgresql', 'postgresql-14-1-gia-ket-noi', 'giá của một kết nối')}. Ở đây chỉ cần một luật: tại chỗ khách, truy vấn chậm <em>của bạn</em> là sự cố <em>của họ</em>.`)}</p>`)}
${bay(t('Trap — "just use my login".', 'Bẫy — "dùng tạm tài khoản của anh đi".'), t(
    'Khoa is busy and offers you his administrator password. It saves him ten minutes today. In March something is deleted, the log says "khoa", and neither of you can prove anything. Thank him, and send the script again.',
    'Anh Khoa bận và đưa luôn mật khẩu quản trị cho bạn. Hôm nay đỡ được mười phút. Tới tháng Ba có thứ bị xoá, nhật ký ghi "khoa", và cả hai không ai chứng minh được gì. Hãy cảm ơn, và gửi lại script.'))}
${cauAnh([
    ['Which hours should I stay away from the system?', 'Giờ nào em không nên đụng vào hệ thống ạ?', 'Before the first query', 'Trước câu truy vấn đầu tiên'],
    ['If you see a problem, switch my account off first. Then call me.', 'Thấy có gì lạ thì anh cứ khoá tài khoản em trước, rồi gọi em sau.', 'Giving IT the power to stop you', 'Trao cho IT quyền dừng mình'],
    ['I would rather have my own account, so that the log shows who did what.', 'Em xin tài khoản riêng, để nhật ký ghi rõ ai làm gì.', 'Somebody offers you a shared password', 'Khi ai đó đưa mật khẩu dùng chung'],
  ], en)}
${tap(en, t('write the request for a school', 'viết lời xin cho một trường học'), 20, `<p>${t('Your real customer is a school office. You want to read the class lists and the attendance sheet, stored in SQL Server. Write the email: which tables, which limits, which hours to avoid, how they can stop you.', 'Khách thật của bạn là văn phòng một trường. Bạn muốn đọc danh sách lớp và bảng điểm danh, lưu trong SQL Server. Viết email: bảng nào, giới hạn gì, tránh giờ nào, họ dừng bạn bằng cách nào.')}</p>`,
    t('the reader can say yes without asking you a question.', 'người đọc trả lời "được" mà không phải hỏi lại câu nào.'),
    `<p>${t('Tables: Classes, Students (without address and parents), Attendance. Limits: SELECT only, own login, 5 seconds. Avoid: 7:00 to 8:30, when teachers enter attendance, and the days before the end of term. Stop: <code>ALTER LOGIN fde_doc DISABLE;</code> against new logins, and <code>KILL</code> with the session number for the query that is running. Note that you left out the students’ addresses without being asked.',
      'Bảng: Classes, Students (không lấy địa chỉ và phụ huynh), Attendance. Giới hạn: chỉ SELECT, tài khoản riêng, 5 giây. Tránh: 7:00 tới 8:30 lúc thầy cô điểm danh, và những ngày cuối kỳ. Cách dừng: <code>ALTER LOGIN fde_doc DISABLE;</code> để chặn đăng nhập mới, và <code>KILL</code> kèm số phiên để ngắt câu đang chạy. Để ý: bạn đã tự bỏ địa chỉ của học sinh ra mà không đợi ai nhắc.')}</p>`)}
${thuatNgu([
    [t('Production', 'Production (hệ thống đang chạy thật)'), t('The system people are working with right now', 'Hệ thống mọi người đang dùng để làm việc ngay lúc này')],
    ['<code>statement_timeout</code>', t('PostgreSQL stops a query that runs longer than this', 'PostgreSQL tự dừng câu chạy lâu hơn mức này')],
    ['Role', t('An account in the database, with its own rights', 'Tài khoản trong CSDL, có quyền riêng')],
  ], en)}
${tomTat([
    t('Attach the solution to the request, and the switch that stops you.', 'Gửi lời xin kèm cách làm, và kèm công tắc để dừng bạn.'),
    t('Read-only does not mean harmless. Limit time, connections and hours.', 'Chỉ đọc không có nghĩa là vô hại. Giới hạn thời gian, số kết nối và khung giờ.'),
    t('Your own account, always.', 'Luôn dùng tài khoản riêng.'),
  ], en)}
<p>${t('Next', 'Bài tiếp')}: ${fd('fde-3-2-sql-tren-du-lieu-la', t('3.2 questions to a database nobody has explained', '3.2 hỏi một CSDL không ai giải thích'))}.</p>`,
});
