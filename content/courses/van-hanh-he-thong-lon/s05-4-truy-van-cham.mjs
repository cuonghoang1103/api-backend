import { bai, code } from './s03-bai.mjs';

const example = `
SELECT queryid, calls, total_exec_time, mean_exec_time
FROM pg_stat_statements
WHERE dbid = (SELECT oid FROM pg_database WHERE datname = current_database())
ORDER BY total_exec_time DESC LIMIT 10;

SELECT pid, application_name, now() - xact_start AS age,
       pg_blocking_pids(pid) AS blockers
FROM pg_stat_activity WHERE wait_event_type = 'Lock';

-- Within an explicit transaction
SET LOCAL statement_timeout = '800ms';
`;

export default bai({
  title: "5.4 — Slow queries in production: pg_stat_statements, lock waits and killing safely|||5.4 — Truy vấn chậm trên production: pg_stat_statements, chờ khoá và dừng truy vấn an toàn",
  slug: 'vhl-5-4-truy-van-cham',
  description: "Xếp truy vấn theo tổng thời gian thực thi, tìm phiên giữ khoá và phân biệt huỷ câu lệnh với ngắt cả phiên.",
  file: 'truy-van-cham.sh',
  output: `
3|t
blocked_by=holder
cancel=true
holder_alive=1
terminate=true
1
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">Just after lunch the booking page takes twelve seconds to respond. The longest query on the dashboard is a report that ran once. A much shorter query has run thousands of times, and thirty booking requests are waiting behind one open transaction. Which should you investigate first?</p>
<p>You will use PostgreSQL to distinguish expensive work from waiting, find the session that holds up a booking and choose between cancelling a statement and ending a session. The lab lets you check what happened to the data afterwards.</p>
<h3>Two ways to be expensive</h3>
<p>Suppose a report takes eight seconds once an hour. A room lookup takes twenty milliseconds and runs 10,000 times in the same hour. The report accounts for eight seconds of execution. The lookups account for 20 × 10,000 = 200,000 milliseconds, or 200 seconds. Saving five milliseconds per lookup saves fifty seconds over that hour.</p>
<p>That calculation tells you where an optimisation might pay off. It does not tell you why a particular student is waiting right now. A single stalled transaction can block the entire booking path while consuming very little CPU. Start with the live queue when users are waiting. Use the totals to decide what to improve afterwards.</p>
<pre><code class="language-text">Slow page → inspect live waits → find blocker → check owner
          ↘ compare recent statement totals → choose a query</code></pre>
<p>The extension pg_stat_statements groups similar statements and records cumulative statistics. Look at calls, total_exec_time and mean_exec_time together. A statement with a high total may be cheap per call. A high mean on a single call may represent a rare job. Execution time is elapsed time in the executor, so it can include waiting. It is not a measure of CPU alone.</p>
<p>Compare two snapshots taken across the busy interval. If a statement goes from 300 seconds to 380 seconds in one minute, it added eighty seconds of execution across its calls. Several sessions can run at once. Check the number of calls added and whether statistics were reset or entries disappeared before trusting the difference.</p>
<h3>Follow the waiting chain</h3>
<p>A session can be active and still be waiting. In pg_stat_activity, look at wait_event_type, wait_event, the transaction start and the statement start. A session marked idle in transaction has finished its last statement while keeping its transaction open. It may still hold locks.</p>
<p>The function pg_blocking_pids takes a backend process ID and returns the processes blocking it. A waiting process may itself block another. Follow the chain until you find the session whose work you can explain. Before taking action, check the account, application, transaction age and owner. The <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">monitoring lesson in PostgreSQL 14.4</a> covers the basic views.</p>
<h3>Cancel the statement or terminate the session?</h3>
<p>Cancelling a query asks the backend to stop its current statement. The connection can remain available, although an error inside an explicit transaction usually means the client must roll back before continuing. Terminating a backend ends the session. Uncommitted work is rolled back and the client loses its connection.</p>
<p>Imagine the booking desk waiting on a report. Stopping the report may be enough. If the report finished and the desk still holds a lock in an idle transaction, there may be no active statement to cancel. Ask the owner to end the transaction. If that is impossible and the damage from waiting is greater, an authorised operator can decide to terminate the session.</p>
<h3>Watch the lock change hands</h3>
<p>The script enables pg_stat_statements on a new cluster and runs three short sleeps. The sleeps represent known execution time, so we can check the counter without relying on a particular query plan. A session called holder then changes a row inside a transaction and sleeps. Another called writer attempts to update the same row.</p>
<p>Instead of guessing how long to wait, the script checks that the holder is sleeping and that writer has a blocker. It cancels the waiting writer, verifies that the holder remains and terminates the holder. These signals target only sessions created for the exercise.</p>
<p>Save the script as <code>truy-van-cham.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The first line means three calls accumulated at least 150 milliseconds. The first wait was caused by holder. Cancelling writer returned true but left the holder alive. Termination also returned true. The final row ID is one, the original value. Neither update committed.</p>
<p>The output shows why it matters which session you choose. Cancelling a waiting request can free an application connection while leaving the cause untouched. In this lab the client exits after the error. That is a choice made by the test client, not proof that cancellation always closes a connection.</p>
<h3>Putting it into a real system</h3>
<p>Take the first snapshot before the busy interval and the second afterwards. The first query ranks expensive statements in the current database. The second lists waiting sessions and the processes in their way. The last statement sets a time limit only for the transaction in which it runs.</p>
<!-- real -->
<p>Use a short statement_timeout as a guard for interactive work, based on the actual deadline. A report may need a different allowance. A timeout can return control to the caller before the whole pool is occupied. If the client immediately retries the same query, the timeout can become the start of another storm.</p>
<p>Check the effect by comparing the waiting count, the oldest transaction and the time to complete a booking. Before signalling a backend, recheck its identity and current activity. A process ID copied earlier may now refer to a different session. A successful signal tells you the request was sent, so verify completion separately.</p>
<p>Keep a sample of the waiting chain before you intervene. Once a transaction ends, the evidence can vanish from the live views. The next morning the team will need those details to decide whether the slow report and the blocked bookings were related.</p>
<h3>Common mistakes</h3>
<p>A team kills the query with the largest total because the list is sorted by cost. That may be a useful report from yesterday. Check the current window and the live blocker before taking action.</p>
<p>Another team logs full query text with every parameter for convenience. That can expose student details. Store restricted diagnostic samples and use a query identifier for routine comparisons.</p>
<h3>When volume grows tenfold</h3>
<p>At thousands of sessions, sampling every query every second can itself become expensive. Use a bounded list of current blockers and compare a small set of statement fingerprints across intervals. Split totals by database and service so a batch job cannot hide a regression in checkout.</p>
<h3>Abuse and defence</h3>
<p>A public endpoint that accepts unbounded report filters can occupy all available sessions. Limit the size of the result, use a separate reporting budget and enforce a deadline. Keep the right to signal other sessions out of the ordinary application role.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How much execution time did the three sleeps request?</p>
<details><summary>Work it out</summary><p>Three times 0.05 seconds is 0.15 seconds, or 150 milliseconds. Actual time can be higher. The first line tests the lower bound.</p></details>
<p><strong>Advanced.</strong> Move the cancellation to the holder and let the writer finish. Predict the final ID.</p>
<details><summary>One solution</summary><p>Cancel the holder while it is sleeping, wait for its failed client and then wait for writer to succeed. Remove the later termination step. The first transaction rolls back and the writer changes ID one to three. Check that the final output is three.</p></details>
<p><strong>LabFlow.</strong> Find a booking that waited in a test environment. Capture the waiting session, blocking session and transaction age. Propose an action and explain how you would verify the result without exposing personal data.</p>
<h3>Check your understanding</h3>
<p>1. Which measure ranks accumulated work? A. Last call time. B. Total execution time. C. Process ID.</p>
<details><summary>Answer</summary><p>B adds time across calls. A describes one event. C identifies a session.</p></details>
<p>2. The waiting writer is cancelled. What remains in the lab? A. The holder. B. A committed update. C. No sessions.</p>
<details><summary>Answer</summary><p>A is still sleeping. B never committed and C ignores the holder.</p></details>
<p>3. Which function identifies a blocker? A. pg_sleep. B. pg_cancel_backend. C. pg_blocking_pids.</p>
<details><summary>Answer</summary><p>C returns blocking IDs. A pauses work and B asks a statement to stop.</p></details>
<p>4. What happens to an uncommitted change on termination? A. It commits. B. It rolls back. C. It becomes a backup.</p>
<details><summary>Answer</summary><p>B follows from ending the session. A would require a successful commit. C has no connection to termination.</p></details>
<h3>At an interview</h3>
<p><strong>“Would you kill the oldest session?”</strong></p>
<p>“I'd first see whether it is blocking anyone and what work it owns. If the owner can finish safely, I'd prefer that. If we must terminate it, I'd check the rollback and the affected user journey.”</p>
<p><strong>“Why is the most expensive query sometimes fast?”</strong></p>
<p>“A small cost repeated thousands of times can dominate the total. I'd compare calls and time across the same interval, then test a change against the actual workload.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">Lesson 5.5</a> the work is over but the old row versions are still taking up space.</p>
`,
  vi: `
<p class="lead">Sau giờ trưa, trang đặt phòng mất mười hai giây mới trả lời. Truy vấn dài nhất trên bảng theo dõi là báo cáo chỉ chạy một lần. Một câu ngắn hơn nhiều đã chạy hàng nghìn lần, còn ba mươi lượt đặt đang đợi sau một giao dịch mở. Bạn xem cái nào trước?</p>
<p>Bạn sẽ phân biệt công việc tốn sức với thời gian chờ, tìm phiên đang cản lượt đặt và chọn giữa huỷ câu lệnh với ngắt cả phiên. Trong lab, bạn còn kiểm được dữ liệu cuối cùng ra sao.</p>
<h3>Hai cách tốn thời gian</h3>
<p>Giả sử báo cáo chạy tám giây một lần mỗi giờ. Câu tra phòng mất hai mươi mili giây nhưng chạy 10.000 lần trong giờ ấy. Báo cáo chiếm tám giây. Tra phòng chiếm 20 × 10.000 = 200.000 mili giây, tức 200 giây. Tiết kiệm năm mili giây mỗi lượt tra thì bớt được năm mươi giây trong giờ đó.</p>
<p>Phép tính cho biết tối ưu chỗ nào có thể đáng công. Nó chưa giải thích vì sao một bạn đang đợi ngay lúc này. Một giao dịch mắc kẹt có thể chặn cả đường đặt phòng mà chẳng dùng mấy CPU. Khi khách đang đợi, xem hàng hiện tại trước. Sau đó dùng tổng thời gian để chọn chỗ cần cải thiện.</p>
<pre><code class="language-text">Trang chậm → xem phiên đang đợi → tìm bên chặn → hỏi người phụ trách
          ↘ so tổng thời gian gần đây → chọn truy vấn</code></pre>
<p>Phần mở rộng pg_stat_statements gom các câu tương tự và ghi số liệu tích luỹ. Xem calls, total_exec_time và mean_exec_time cùng nhau. Tổng lớn có thể do mỗi lượt rất nhẹ nhưng chạy nhiều. Trung bình cao từ một lượt có thể là việc hiếm. Thời gian thực thi có thể bao gồm cả chờ đợi nên đừng coi đó là thời gian CPU.</p>
<p>So hai ảnh chụp số liệu ở hai đầu khoảng đông. Nếu một câu tăng từ 300 lên 380 giây trong một phút, nó đã dùng thêm tám mươi giây thực thi trên mọi lượt. Nhiều phiên có thể chạy cùng lúc. Kiểm số lượt tăng thêm, xem có lần đặt lại thống kê hoặc mất bản ghi nào không trước khi tin số chênh.</p>
<h3>Lần theo hàng đợi</h3>
<p>Một phiên có thể đang hoạt động mà vẫn đợi. Trong pg_stat_activity, xem wait_event_type, wait_event, giờ bắt đầu giao dịch và giờ bắt đầu câu lệnh. Phiên ghi idle in transaction đã làm xong câu cuối nhưng giao dịch còn mở. Nó vẫn có thể giữ khoá.</p>
<p>Hàm pg_blocking_pids nhận mã tiến trình phía máy chủ và trả về các tiến trình đang chặn nó. Người đang đợi có thể lại chặn người khác. Lần theo tới phiên mà bạn giải thích được việc đang làm. Trước khi can thiệp, xem tài khoản, ứng dụng, tuổi giao dịch và người phụ trách. Các bảng theo dõi cơ bản đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-4-giam-sat">PostgreSQL 14.4</a>.</p>
<h3>Huỷ câu lệnh hay ngắt cả phiên?</h3>
<p>Huỷ truy vấn yêu cầu tiến trình dừng câu đang chạy. Kết nối có thể vẫn dùng được, dù lỗi trong giao dịch mở rõ ràng thường buộc bên gọi huỷ giao dịch trước khi tiếp tục. Ngắt tiến trình kết thúc cả phiên. Phần chưa xác nhận bị huỷ và khách mất kết nối.</p>
<p>Hình dung quầy đặt phòng đang đợi báo cáo. Dừng báo cáo có thể đủ. Nhưng nếu báo cáo đã xong mà giao dịch rảnh vẫn giữ khoá thì có khi chẳng còn câu nào để huỷ. Hãy nhờ người phụ trách kết thúc giao dịch. Nếu không thể và thiệt hại do chờ lớn hơn, người có quyền mới quyết định ngắt phiên.</p>
<h3>Theo dõi người giữ khoá</h3>
<p>Mã bật pg_stat_statements trên cụm mới rồi chạy ba lần đợi ngắn. Ta biết trước thời gian đợi nên kiểm được bộ đếm mà không phụ thuộc kế hoạch truy vấn. Phiên tên holder đổi một dòng trong giao dịch rồi ngủ. Phiên writer thử cập nhật cùng dòng.</p>
<p>Mã kiểm holder đang ngủ và writer có người chặn thay vì đoán phải chờ bao lâu. Nó huỷ writer đang đợi, xác nhận holder vẫn sống rồi ngắt holder. Tín hiệu chỉ nhắm tới các phiên tạo cho bài thử này.</p>
<p>Lưu mã vào tệp <code>truy-van-cham.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Dòng đầu cho biết ba lượt cộng lại mất ít nhất 150 mili giây. Người chặn là holder. Huỷ writer trả về đúng nhưng holder còn sống. Ngắt holder cũng trả về đúng. Mã dòng cuối cùng vẫn là một, giá trị ban đầu. Cả hai lệnh sửa đều chưa được xác nhận.</p>
<p>Bạn thấy vì sao phải chọn đúng phiên. Huỷ bên đợi có thể giải phóng một kết nối ứng dụng mà nguyên nhân vẫn còn. Trong lab, chương trình khách thoát sau lỗi. Đó là lựa chọn của chương trình thử, đừng suy ra huỷ câu lệnh luôn đóng kết nối.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lấy ảnh chụp đầu trước giờ đông và ảnh thứ hai sau đó. Câu đầu xếp các truy vấn tốn thời gian trong cơ sở dữ liệu hiện tại. Câu thứ hai liệt kê phiên đang đợi và bên chặn. Câu cuối đặt hạn thời gian chỉ trong giao dịch đang chạy nó.</p>
<!-- real -->
<p>Dùng statement_timeout ngắn làm lưới an toàn cho việc tương tác, dựa vào hạn thực tế. Báo cáo có thể cần thời gian khác. Hết hạn giúp trả quyền điều khiển trước khi cả nhóm kết nối bị chiếm. Nếu khách gọi lại ngay, hạn chờ có thể mở đầu một cơn bão khác.</p>
<p>Kiểm tác dụng bằng số phiên đợi, giao dịch lâu nhất và thời gian hoàn tất đặt phòng. Trước lúc gửi tín hiệu, kiểm lại danh tính và việc đang làm. Mã tiến trình chép từ trước có thể đã thuộc phiên khác. Tín hiệu thành công cho biết yêu cầu đã gửi, bạn còn phải xác nhận việc đã dừng.</p>
<p>Giữ mẫu chuỗi chờ trước khi can thiệp. Giao dịch kết thúc thì dấu vết có thể biến mất khỏi bảng theo dõi. Sáng hôm sau đội cần thông tin ấy để biết báo cáo chậm có liên quan tới lượt đặt bị chặn không.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội dừng câu có tổng lớn nhất vì danh sách xếp theo chi phí. Đó có thể là báo cáo hữu ích của hôm qua. Xem khoảng hiện tại và bên đang chặn trước khi hành động.</p>
<p>Đội khác ghi cả câu truy vấn với từng tham số vì tiện. Làm vậy có thể lộ thông tin sinh viên. Giới hạn quyền xem mẫu chẩn đoán và dùng mã truy vấn cho việc so sánh thường ngày.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với hàng nghìn phiên, lấy mẫu mọi câu mỗi giây cũng tốn sức. Lấy danh sách có giới hạn những bên đang chặn, so một nhóm nhỏ mã truy vấn qua từng khoảng. Tách tổng theo cơ sở dữ liệu và dịch vụ để việc chạy lô không che mất lỗi mới ở đường thanh toán.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Đường báo cáo công khai cho phép bộ lọc không giới hạn có thể chiếm hết phiên. Giới hạn lượng kết quả, dành ngân sách riêng cho báo cáo và đặt hạn. Tài khoản ứng dụng thông thường không nên có quyền gửi tín hiệu tới phiên khác.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Ba lần ngủ yêu cầu tổng thời gian bao nhiêu?</p>
<details><summary>Xem cách tính</summary><p>Ba lần 0,05 giây là 0,15 giây, tức 150 mili giây. Thực tế có thể cao hơn. Dòng đầu kiểm mức tối thiểu ấy.</p></details>
<p><strong>Nâng cao.</strong> Chuyển lệnh huỷ sang holder rồi để writer làm xong. Dự đoán mã cuối.</p>
<details><summary>Xem cách làm</summary><p>Huỷ holder lúc đang ngủ, đợi chương trình khách của nó báo lỗi rồi đợi writer thành công. Bỏ bước ngắt sau đó. Giao dịch đầu bị huỷ, writer đổi mã một thành ba. Kiểm dòng cuối là ba.</p></details>
<p><strong>Áp vào LabFlow.</strong> Tìm lượt đặt phải đợi trong môi trường thử. Ghi phiên đợi, phiên chặn và tuổi giao dịch. Đề xuất hành động và cách kiểm kết quả mà không lộ dữ liệu cá nhân.</p>
<h3>Tự kiểm tra</h3>
<p>1. Số nào xếp được công việc tích luỹ? A. Giờ gọi cuối. B. Tổng thời gian thực thi. C. Mã tiến trình.</p>
<details><summary>Đáp án</summary><p>B cộng thời gian qua các lượt. A mô tả một sự kiện, C nhận diện phiên.</p></details>
<p>2. Huỷ writer đang đợi. Lab còn gì? A. Holder. B. Lệnh sửa đã xác nhận. C. Không còn phiên.</p>
<details><summary>Đáp án</summary><p>A vẫn ngủ. B chưa xác nhận, C bỏ qua holder.</p></details>
<p>3. Hàm nào tìm bên chặn? A. pg_sleep. B. pg_cancel_backend. C. pg_blocking_pids.</p>
<details><summary>Đáp án</summary><p>C trả mã bên chặn. A tạm dừng, B yêu cầu dừng câu.</p></details>
<p>4. Ngắt phiên thì thay đổi chưa xác nhận ra sao? A. Được ghi. B. Bị huỷ. C. Thành bản sao lưu.</p>
<details><summary>Đáp án</summary><p>B là hệ quả của kết thúc phiên. A cần xác nhận thành công. C chẳng liên quan tới ngắt phiên.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em có ngắt phiên lâu nhất không?”</strong></p>
<p>“Em xem nó chặn ai và đang làm việc gì trước. Nếu người phụ trách kết thúc được an toàn thì em ưu tiên cách đó. Nếu phải ngắt, em kiểm phần bị huỷ và hành trình người dùng bị ảnh hưởng.”</p>
<p><strong>“Sao câu tốn nhất lại có thể chạy nhanh?”</strong></p>
<p>“Chi phí nhỏ lặp hàng nghìn lần có thể chiếm phần lớn tổng. Em so số lượt và thời gian trong cùng khoảng rồi thử thay đổi với tải thật.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-5-bao-tri">Bài 5.5</a>, việc đã xong mà phiên bản dòng cũ vẫn chiếm chỗ.</p>
`,
});
