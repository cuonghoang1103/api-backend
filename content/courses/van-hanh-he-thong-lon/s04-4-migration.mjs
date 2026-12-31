import { bai, code, source } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-4-4-migration',
  title: "4.4 — Database migrations at scale: locks, CREATE INDEX CONCURRENTLY and batched backfills|||4.4 — Migration cơ sở dữ liệu ở quy mô lớn: khoá, CREATE INDEX CONCURRENTLY và lấp dữ liệu theo lô",
  description: "Đo khoá đọc ghi trên PostgreSQL tạm, tạo chỉ mục đồng thời và lấp dữ liệu theo lô có điểm dừng, kiểm tra được sau khi chạy lại.",
  file: 'khoa.py',
  output: `
add read timeout
add write timeout
index read ok
index write timeout
concurrent index valid t
`,
  real: { en: code('sql', source('lap.sql')), vi: code('sql', source('lap.sql')) },
  en: `
<p class="lead">At lunchtime a developer adds an optional label to the booking table. The statement itself takes almost no time once it runs. The booking page hangs for a minute. A reporting job had opened a transaction earlier and was still holding a lock when the migration arrived.</p>
<p>You will reproduce a lock conflict on a temporary PostgreSQL cluster, identify the difference between adding a column and building an index, and write a backfill that can stop and resume while bookings continue.</p>
<h3>What the migration is waiting for</h3>
<p>A <strong>migration</strong> changes the structure or contents of a database. A <strong>lock</strong> temporarily prevents operations that would interfere with each other. A transaction can keep a lock until it commits or rolls back, even when the statement that acquired it has already returned.</p>
<p>Think of a library with a reader at a desk. A builder wants to replace the desk. The reader may have finished looking at a book, but until they leave, the builder has to wait. When the builder is already waiting, new readers can be held back too. That is how a short change can produce a long queue.</p>
<pre><code class="language-text">Reader A holds a table lock
         ↓
ALTER waits for exclusive access
         ↓
Reader B arrives and may wait behind ALTER</code></pre>
<p>Adding a nullable column without a default can be quick. PostgreSQL still needs an exclusive table lock for this change. A plain index build normally allows reads while blocking writes to the table. The distinction matters when you are choosing a maintenance window. See <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3</a> for the underlying migration plan.</p>
<h3>Give the change a deadline</h3>
<p>A <strong>lock timeout</strong> limits how long a statement may wait for a lock. A statement timeout limits the time spent on the statement as a whole. If you allow an index build to take minutes, you might still want to give up quickly when it cannot acquire a lock.</p>
<p>Suppose a table handles 300 writes a second. If new writes spend four seconds waiting behind a change, as many as 1,200 can accumulate at that rate. If the service has only 60 database connections, some callers will be waiting outside the database. Looking at the database alone can hide much of the queue.</p>
<p>Use a short lock timeout for the migration session and choose it from the application's delay budget. If the attempt fails, inspect the blocker and decide whether to try later. An immediate loop of retries can keep placing a new waiter in front of incoming work. In a transaction, roll back a failed attempt before starting another.</p>
<h3>Measure two locks on a new cluster</h3>
<p>Save <code>khoa.py</code> in a short writable directory. You need Python 3 and PostgreSQL tools <code>initdb</code>, <code>pg_ctl</code> and <code>psql</code> on your path. Run as an ordinary user. The script creates a disposable cluster under the current directory and uses a private Unix socket. It disables TCP listeners. Use a private directory because the temporary cluster trusts local connections to its socket.</p>
<p>The first session runs a change inside a transaction and signals readiness after the statement returns. It keeps the transaction open. A second session tries a read and a write with a 150 ms lock timeout. The first session rolls back. The script repeats the experiment with an ordinary index, then builds a concurrent index outside a transaction block.</p>
<!-- lab -->
<p>I ran this three times on PostgreSQL 14.19. A repeat on 17.12 gave the same results, including the backfill below. The added column blocked both operations. The ordinary index allowed the read and blocked the write. Both experiments deliberately held the transaction open. They measure lock compatibility, not how long the statements take on a large table.</p>
<p>The last line checks the catalog flag for a valid index. The concurrent build finished on a tiny table without competing traffic. This result alone cannot establish the effect on a busy database. If your machine has very long directory names, use a shorter directory for the socket. Other PostgreSQL versions can differ in behaviour and diagnostics.</p>
<h3>Putting it into a real system</h3>
<p>For a busy table, consider <code>CREATE INDEX CONCURRENTLY</code>. It lets ordinary writes continue during the build, but still needs locks and can wait for existing transactions. It may take more work than an ordinary build. Run it outside a transaction block and check whether your migration runner wraps statements automatically.</p>
<p>If the build fails, inspect the index before retrying. An invalid index can remain and still cost work on writes. Check the definition and validity, then use your approved recovery procedure. A name alone tells you very little about whether the planner can use it.</p>
<p>The familiar <strong>expand and contract</strong> sequence lets old and new code coexist. Add the nullable label first. Make new writes populate it and let readers fall back to the room number. Fill the old rows in the background. Only remove the fallback after every writer has been updated and the data has been checked.</p>
<p>Here is a batch for the table from the exercise after adding <code>label</code>. The lab rolled the change back, so create the test table afresh in a disposable database before running the batch. Give it an integer primary key called id, a non-null integer room and a nullable text label. Assume room numbers are present and stable. The first part selects up to 100 rows in ID order and skips locked rows. The update checks again that the label is absent. The returned IDs tell you what changed.</p>
<!-- real -->
<p>I tested the statement on 205 rows in a separate temporary database. Four executions changed 100, 100, five and zero rows. Commit each batch separately in a real worker. If the worker dies, a restart can pick up remaining rows. A zero count can also mean all remaining rows were locked. Check the total number of missing labels before declaring completion.</p>
<h3>Common mistakes</h3>
<p>A team sets a timeout for the whole application because a migration once waited too long. Now routine requests fail under normal contention. Apply the limit to the migration session and verify the effective value there. Keep the connection used for the change separate from ordinary request traffic.</p>
<p>Another team wraps every batch in one transaction to simplify recovery. Locks and uncommitted changes can accumulate until the last batch. The team loses the ability to stop cleanly after a small amount of work.</p>
<h3>When volume grows tenfold</h3>
<p>At 100 rows per batch, ten million rows need at least 100,000 batches. At five batches per second that takes 20,000 seconds, about five hours and thirty-three minutes. Monitor write latency, replica lag and disk use. Pause when the agreed limit is exceeded and resume after recovery. Repeated scans of completed rows can become expensive, so examine the plan as the remaining set shrinks.</p>
<h3>Abuse and defence</h3>
<p>A migration account often has broad privileges. Keep it separate from the application identity and limit who can run an approved change. Record the exact SQL and target database. Before starting, verify the target and test the credentials against a disposable environment.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many batches change rows for 205 bookings at a limit of 100?</p>
<details><summary>See the calculation</summary><p>The first two batches cover 200. Five remain for the third. The fourth execution changed zero in my isolated test.</p></details>
<p><strong>Advanced.</strong> Keep one row locked in a separate session while running the batch against a table with one missing label. What would you check before stopping?</p>
<details><summary>One solution</summary><p>Start a transaction and select the row for update. The batch skips it and returns zero rows. A separate count of missing labels still finds one. Release the lock, repeat the batch and check that the count reaches zero.</p></details>
<p><strong>LabFlow.</strong> Plan a new display label for old bookings. Include a test for an old writer, a stop condition for the background job and a query that detects missing labels after the final run.</p>
<h3>Check your understanding</h3>
<p>1. What does the timeout in the lab limit? A. Total build time. B. Waiting for a lock. C. The lifetime of a row.</p>
<details><summary>Answer</summary><p>B describes lock_timeout. A needs a statement deadline. C is unrelated to the lock.</p></details>
<p>2. Which operation succeeded during the ordinary index build transaction? A. The write. B. Both probes. C. The read.</p>
<details><summary>Answer</summary><p>C could proceed. A waited for a conflicting lock. B includes the blocked write.</p></details>
<p>3. Where should a concurrent index build run? A. Outside a transaction block. B. Inside a batch transaction. C. Inside the booking request.</p>
<details><summary>Answer</summary><p>A meets the command's requirement. B wraps the operation in a transaction. C places maintenance in a user request and can have the same transaction problem.</p></details>
<p>4. A batch returns no IDs. What should you check? A. Only the clock. B. The remaining rows. C. The release title.</p>
<details><summary>Answer</summary><p>B catches skipped rows. A and C cannot tell whether work remains.</p></details>
<h3>At an interview</h3>
<p><strong>“Why did a fast ALTER block the site?”</strong></p>
<p>“I'd check how long it waited for its lock and how long the transaction stayed open afterwards. A short statement can sit behind a long reader, with new requests waiting behind it.”</p>
<p><strong>“How do you resume a backfill?”</strong></p>
<p>“I'd commit small batches and select only rows that still need work. I'd check for old writers that can create new gaps, then verify the remaining count before removing the old read path.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Lesson 4.5</a> treats a configuration file as a release in its own right.</p>
`,
  vi: `
<p class="lead">Giữa trưa, một bạn thêm cột nhãn không bắt buộc vào bảng đặt phòng. Khi chạy được, câu lệnh xong gần như tức thì. Trang đặt phòng lại đứng cả phút. Trước đó tiến trình lập báo cáo đã mở giao dịch và vẫn giữ khoá lúc lệnh đổi bảng tới.</p>
<p>Bạn sẽ dựng lại xung đột khoá trên cụm PostgreSQL tạm, thấy khác biệt giữa thêm cột và tạo chỉ mục, rồi viết lệnh lấp dữ liệu có thể dừng và chạy tiếp trong lúc người dùng vẫn đặt phòng.</p>
<h3>Lệnh đổi bảng đang đợi ai?</h3>
<p><strong>Migration</strong> là thay đổi cấu trúc hoặc nội dung cơ sở dữ liệu. <strong>Khoá</strong> (lock) tạm ngăn những thao tác có thể cản trở nhau. Giao dịch có thể giữ khoá tới khi xác nhận hoặc huỷ, dù câu lệnh lấy khoá đã trả kết quả.</p>
<p>Hình dung trong thư viện có người đang ngồi ở bàn đọc. Thợ muốn thay bàn. Người đọc đã xem xong sách nhưng chưa đứng lên thì thợ vẫn phải đợi. Khi thợ đã chờ, người đọc mới cũng có thể phải đứng ngoài. Một việc làm rất nhanh có thể tạo ra hàng dài như thế.</p>
<pre><code class="language-text">Người đọc A giữ khoá bảng
         ↓
ALTER đợi quyền độc chiếm
         ↓
Người đọc B tới và có thể phải đợi sau ALTER</code></pre>
<p>Thêm cột cho phép rỗng, không có giá trị mặc định, có thể rất nhanh. PostgreSQL vẫn cần khoá độc chiếm bảng cho việc ấy. Tạo chỉ mục thường cho phép đọc nhưng chặn ghi vào bảng. Khác biệt này quan trọng khi chọn giờ bảo trì. Phần lập kế hoạch đổi bảng đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-3-khoa-va-thoi-gian">Deploy VPS 5.3</a>.</p>
<h3>Cho lệnh đổi bảng một hạn chót</h3>
<p><strong>Thời hạn đợi khoá</strong> (lock timeout) giới hạn thời gian một lệnh được đợi khoá. Thời hạn câu lệnh (statement timeout) giới hạn thời gian cho cả câu. Bạn có thể cho phép tạo chỉ mục mất vài phút mà vẫn muốn bỏ cuộc sớm nếu chưa lấy được khoá.</p>
<p>Giả sử bảng nhận 300 lệnh ghi mỗi giây. Nếu việc mới đợi bốn giây sau lệnh đổi bảng, có thể tích lại 1.200 lượt với tốc độ ấy. Nếu dịch vụ chỉ có sáu mươi kết nối, một số người đang chờ bên ngoài cơ sở dữ liệu. Chỉ nhìn trong đó thì bạn dễ bỏ sót phần lớn hàng đợi.</p>
<p>Đặt hạn đợi khoá ngắn cho phiên chạy migration, dựa vào thời gian ứng dụng chịu được. Nếu trượt, kiểm tra ai đang chặn rồi quyết định lúc nào thử tiếp. Cứ thử ngay liên tục có thể đặt thêm người đợi trước các yêu cầu mới. Trong giao dịch, huỷ lần thất bại trước khi bắt đầu lần khác.</p>
<h3>Đo hai loại khoá trên cụm mới</h3>
<p>Lưu <code>khoa.py</code> trong thư mục có đường dẫn ngắn và ghi được. Bạn cần Python 3 cùng các lệnh <code>initdb</code>, <code>pg_ctl</code> và <code>psql</code> trong đường tìm lệnh. Chạy bằng người dùng thường. Mã tạo cụm tạm dưới thư mục hiện tại, dùng Unix socket riêng và tắt cổng TCP. Hãy dùng thư mục riêng tư vì cụm tạm tin các kết nối cục bộ tới socket ấy.</p>
<p>Phiên đầu chạy thay đổi trong giao dịch, báo sẵn sàng sau khi câu lệnh trả về rồi giữ giao dịch mở. Phiên thứ hai thử đọc và ghi, mỗi lần chỉ đợi khoá 150 mili giây. Phiên đầu huỷ giao dịch. Mã lặp lại với chỉ mục thường rồi tạo chỉ mục đồng thời bên ngoài khối giao dịch.</p>
<!-- lab -->
<p>Mình chạy ba lần trên PostgreSQL 14.19. Lần kiểm lại trên 17.12 cho kết quả giống hệt, kể cả phần lấp dữ liệu bên dưới. Thêm cột chặn cả hai thao tác. Chỉ mục thường cho đọc nhưng chặn ghi. Cả hai lần đều chủ động giữ giao dịch mở. Phép đo cho biết các khoá có xung đột không. Muốn biết lệnh chạy bao lâu trên bảng lớn, bạn cần thử riêng.</p>
<p>Dòng cuối kiểm tra cờ báo chỉ mục hợp lệ trong danh mục hệ thống. Lần tạo đồng thời chạy trên bảng nhỏ lúc không có tải cạnh tranh. Chừng ấy chưa đủ để kết luận về cơ sở dữ liệu đang bận. Nếu đường dẫn quá dài, dùng thư mục ngắn hơn cho socket. Bản PostgreSQL khác có thể cho chẩn đoán và hành vi khác.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Với bảng đang bận, cân nhắc <code>CREATE INDEX CONCURRENTLY</code>. Cách này cho phép ghi thông thường trong lúc tạo, nhưng vẫn cần khoá và có thể đợi giao dịch đang mở. Nó có thể tốn công hơn tạo thường. Chạy ngoài khối giao dịch và kiểm tra công cụ migration có tự bọc câu lệnh vào giao dịch không.</p>
<p>Nếu tạo thất bại, xem chỉ mục trước khi thử lại. Có thể còn sót chỉ mục không hợp lệ mà mỗi lần ghi vẫn tốn công cập nhật. Kiểm tra định nghĩa và tính hợp lệ rồi dùng quy trình phục hồi đã duyệt. Chỉ thấy tên chưa biết bộ lập kế hoạch truy vấn có dùng được nó không.</p>
<p>Cách <strong>mở rộng rồi thu hẹp</strong> (expand and contract) cho phép mã cũ và mới cùng chạy. Thêm cột nhãn cho phép rỗng trước. Cho lượt ghi mới điền nhãn, bên đọc thiếu nhãn thì dùng số phòng. Lấp các dòng cũ ở nền. Chỉ bỏ đường đọc dự phòng khi mọi bên ghi đã cập nhật và dữ liệu đã được kiểm tra.</p>
<p>Đây là một lô cho bảng trong bài thử sau khi thêm <code>label</code>. Lab đã huỷ thay đổi, nên để thử riêng, bạn tạo bảng bookings mới trong cơ sở dữ liệu dùng một lần. Cho bảng khoá chính id kiểu số nguyên, room kiểu số nguyên bắt buộc và label kiểu văn bản cho phép rỗng. Giả sử số phòng luôn có và ổn định. Phần đầu lấy tối đa 100 dòng theo thứ tự mã, bỏ qua dòng đang bị khoá. Lệnh cập nhật kiểm tra lại nhãn còn thiếu. Danh sách mã trả về cho biết dòng nào đã đổi.</p>
<!-- real -->
<p>Mình thử câu lệnh trên 205 dòng trong cơ sở dữ liệu tạm riêng. Bốn lần đổi được 100, 100, năm và không dòng nào. Khi chạy thật, xác nhận từng lô riêng. Worker chết thì lần sau lấy tiếp dòng còn thiếu. Số không cũng có thể do mọi dòng còn lại đang bị khoá. Đếm tổng nhãn còn thiếu trước khi báo xong.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội đặt hạn chờ cho cả ứng dụng vì một lần migration đợi quá lâu. Giờ yêu cầu thường ngày cũng lỗi khi có tranh chấp bình thường. Áp dụng giới hạn cho phiên migration và kiểm tra giá trị thực tế ở đó. Tách kết nối đổi bảng khỏi lưu lượng khách.</p>
<p>Đội khác gói mọi lô vào một giao dịch cho dễ phục hồi. Khoá và thay đổi chưa xác nhận có thể tích lại tới lô cuối. Đội mất khả năng dừng gọn sau một ít việc.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Mỗi lô 100 dòng, mười triệu dòng cần ít nhất 100.000 lô. Chạy năm lô mỗi giây mất 20.000 giây, khoảng năm giờ ba mươi ba phút. Theo dõi độ trễ ghi, độ trễ bản sao và dung lượng đĩa. Vượt ngưỡng đã thống nhất thì tạm dừng, ổn lại mới tiếp. Quét lại dòng đã xong có thể tốn sức, nên xem kế hoạch truy vấn khi phần còn lại ít dần.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tài khoản migration thường có quyền rộng. Tách khỏi tài khoản ứng dụng và giới hạn người được chạy thay đổi đã duyệt. Ghi đúng câu SQL và cơ sở dữ liệu đích. Trước lúc bắt đầu, xác minh đích và thử quyền trên môi trường dùng một lần.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Có 205 lượt đặt, mỗi lô tối đa 100. Bao nhiêu lô thực sự đổi dữ liệu?</p>
<details><summary>Xem cách tính</summary><p>Hai lô đầu làm 200. Lô thứ ba còn năm. Lần thứ tư không đổi dòng nào trong bài thử riêng của mình.</p></details>
<p><strong>Nâng cao.</strong> Giữ khoá một dòng ở phiên khác trong lúc chạy lô trên bảng chỉ còn một nhãn thiếu. Trước khi dừng cần kiểm gì?</p>
<details><summary>Xem một cách làm</summary><p>Mở giao dịch và đọc dòng ấy bằng SELECT FOR UPDATE. Lô bỏ qua nó và trả không dòng nào. Đếm riêng nhãn thiếu vẫn thấy một. Nhả khoá, chạy lại rồi kiểm số thiếu về không.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lập kế hoạch thêm nhãn hiển thị cho lượt đặt cũ. Gợi ý là thử bên ghi còn chạy bản cũ, đặt điều kiện dừng việc nền và viết câu kiểm nhãn thiếu cuối buổi.</p>
<h3>Tự kiểm tra</h3>
<p>1. Hạn trong lab giới hạn gì? A. Tổng giờ tạo chỉ mục. B. Thời gian đợi khoá. C. Tuổi dòng.</p>
<details><summary>Đáp án</summary><p>B đúng với lock_timeout. A cần hạn cho cả câu lệnh. C không liên quan tới khoá.</p></details>
<p>2. Thao tác nào qua được khi giao dịch tạo chỉ mục thường còn mở? A. Ghi. B. Cả hai. C. Đọc.</p>
<details><summary>Đáp án</summary><p>C vẫn chạy được. A gặp khoá xung đột. B tính cả lượt ghi bị chặn.</p></details>
<p>3. Nên tạo chỉ mục đồng thời ở đâu? A. Ngoài khối giao dịch. B. Trong giao dịch của lô. C. Trong yêu cầu đặt phòng.</p>
<details><summary>Đáp án</summary><p>A đúng yêu cầu câu lệnh. B bọc nó trong giao dịch. C đưa việc bảo trì vào yêu cầu khách và có thể gặp cùng lỗi giao dịch.</p></details>
<p>4. Lô không trả mã nào. Kiểm gì tiếp? A. Chỉ xem giờ. B. Số dòng còn thiếu. C. Tên bản phát hành.</p>
<details><summary>Đáp án</summary><p>B phát hiện được dòng bị bỏ qua. A và C chẳng cho biết còn việc không.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Sao ALTER chạy nhanh mà chặn cả trang?”</strong></p>
<p>“Em sẽ xem nó đợi khoá bao lâu và sau đó giao dịch mở tới lúc nào. Một câu ngắn có thể đứng sau lượt đọc dài, còn yêu cầu mới lại đợi sau nó.”</p>
<p><strong>“Em chạy tiếp việc lấp dữ liệu thế nào?”</strong></p>
<p>“Em xác nhận từng lô nhỏ và chỉ chọn dòng còn thiếu. Em kiểm tra bên ghi cũ có tạo thêm chỗ trống không, rồi đếm phần còn lại trước khi bỏ đường đọc cũ.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-5-cau-hinh">Bài 4.5</a>, bạn sẽ coi mỗi lần đổi tệp cấu hình như một lần phát hành.</p>
`,
});
