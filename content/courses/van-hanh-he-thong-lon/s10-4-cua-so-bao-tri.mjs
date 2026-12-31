import { bai, code } from './s03-bai.mjs';

const example = `
HTTP/1.1 503 Service Unavailable
Retry-After: 60
Content-Type: application/json
Cache-Control: no-store

{"code":"read_only","status_url":"/bookings/status"}
`;

export default bai({
  title: "10.4 — Maintenance windows and user communication: read-only mode and edge maintenance pages|||10.4 — Cửa sổ bảo trì và báo cho người dùng: chế độ chỉ đọc và trang bảo trì ở biên",
  slug: 'vhl-10-4-cua-so-bao-tri',
  description: "Chọn giờ bảo trì theo lưu lượng, chuyển sang chỉ đọc khi máy Node đang chạy và kiểm xem yêu cầu cũ hoàn tất còn lượt ghi mới được từ chối thế nào.",
  file: 'cua-so-bao-tri.mjs',
  output: `
quiet_hour 3 calls 19
active 1 reads 4 refused 6 retry_after 60
in_flight 201 active 0
reopened 201 count 2
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">At three in the morning the booking service goes into maintenance. A student who submitted a moment earlier sees an error and tries again later. The original request had already reserved the room. Meanwhile another student only wanted to check tomorrow's timetable and could not even open the page.</p>
<p>You will choose a maintenance window from actual demand, separate reads from writes and test a live switch that lets work already admitted finish. You will also prepare the information users need before and after the change.</p>
<h3>Do we need a complete stop?</h3>
<p>Start with the operation that requires exclusive access. If the database must change a structure that old readers cannot understand, a complete stop may be justified. If the change only prevents new bookings, the public timetable may still be safe to serve.</p>
<p>A read-only mode lets people inspect existing information while the service refuses new writes. It is useful only if those reads can still be trusted. A cached list of rooms may be fine with an update time. A student checking whether a just-submitted booking succeeded needs a more reliable result.</p>
<pre><code class="language-text">announce → stop new writes → drain existing work
                  ↓                  ↓
            keep safe reads      verify zero writers
                                     ↓
                               change and reopen</code></pre>
<p>A page served at the edge can explain the interruption even when the origin is offline. Prepare it in advance and test it without the origin. Give users a way to see the expected duration and where to check again. Keep a separate response for API callers that need a machine-readable failure.</p>
<h3>Choose an hour people can live with</h3>
<p>Measure the number of bookings, status checks and scheduled jobs by hour. A low count of page views can hide a large batch of reports. Ask the people who run the timetable whether an exam or an opening date changes the pattern.</p>
<p>Suppose three consecutive hours have 31, 19 and 22 calls. The middle hour is quietest. If the rehearsal takes seventy minutes, the quietest hour alone cannot contain it. Compare the possible overlapping intervals and include time for verification and reversal.</p>
<p>For a user-facing plan, record the time zone and the expected interval. A maintenance window that starts at three for one campus can land in the middle of a working day elsewhere. Confirm that the team responsible for the change and the person who can reverse it are both available.</p>
<h3>Switch a running server</h3>
<p>The Node example uses a small hourly fixture and starts a temporary HTTP server on 127.0.0.1. The client begins one booking and waits until the server has admitted it. A promise holds the work open so the experiment has a repeatable order.</p>
<p>The driver turns on read-only mode, sends four reads and six new writes, then releases the original booking. It reopens writes and submits another booking. The server closes in a finally block. The hourly traffic is invented, and the HTTP responses are real. Each successful write only increments <code>count</code> in memory. This lab does not write to a database.</p>
<p>Save the code as <code>cua-so-bao-tri.mjs</code> and run the command below.</p>
<!-- lab -->
<p>Hour three has nineteen calls in the fixture. While one write was active, all four reads succeeded and the six new writes received 503 with a Retry-After value of sixty seconds. The original write completed with 201. After reopening, the next write also succeeded and the count reached two.</p>
<p>The test makes a distinction that is easy to miss. The switch controls admission. It does not cancel the work already accepted. If an existing transaction is still active when you start the change, you can still interrupt it. Wait for the active count to reach zero and check the database as well.</p>
<h3>Putting it into a real system</h3>
<p>The following is a reference response for a temporarily unavailable write path. The retry interval is an estimate in seconds. Give clients a useful explanation and a status route. If the write may already have started, let the caller check its operation reference before trying again.</p>
<!-- real -->
<p>A service with several instances needs a shared admission decision and a way to verify that every instance has applied it. Check the workers, scheduled tasks and partner integrations as well as the public API. The switch from <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Lesson 3.5</a> gives you a way to measure propagation.</p>
<p>For a complete stop, keep the maintenance page independent of the system undergoing work. Check that it remains available while the origin is disabled. When the service returns, verify that the edge no longer serves the old message from cache.</p>
<h3>Tell people what will change</h3>
<p>Before the window, say which actions will be unavailable, which will still work and what to do about work already submitted. A useful notice might say that room booking will pause from 03:00 to 03:30 local time, that existing schedules remain visible and that users can check their booking history before retrying.</p>
<p>If the work runs late, update the estimate before the original window expires. After reopening, check an actual booking and tell users what has returned. If a backlog is still being processed, say so. The <a href="/courses/incident-response/learn?lessonSlug=ir-5-3-trang-trang-thai">Incident Response lesson on status pages</a> covers the communication process.</p>
<p><strong>Measure the time between the switch and the last write.</strong> A short test with one request is easy to interpret. A real service may have dozens of active operations with different deadlines. Record how many remain at each check and how old the oldest one is. If the count stops falling, identify the operation before choosing whether to postpone the change.</p>
<p>Imagine that the agreed window is thirty minutes and the rehearsal shows that the change itself takes eighteen. Verification takes five and the tested reversal takes six. That leaves one minute for everything else. If draining takes four minutes, the window is too short for the plan. The team can either start earlier with approval or reduce the work included in the release.</p>
<p>When the page returns, check a fresh browser and a client that loaded the maintenance notice earlier. A stale copy can leave the second client waiting long after the service is ready.</p>
<h3>Common mistakes</h3>
<p>A team disables a button in the browser and assumes writing has stopped. Older mobile clients and workers can still submit. Put the check at the service boundary and verify every writer.</p>
<p>Another team returns a successful status for a maintenance page on an API route. A client can interpret that response as a successful booking. Use an appropriate failure status and a response the client can understand.</p>
<h3>When volume grows tenfold</h3>
<p>A fixed reopening time can cause thousands of clients to retry together. Spread admission and watch the queue. For a service spanning regions, consider whether one group can continue reading while the other is changed. Test the shared dependencies before promising that separation.</p>
<h3>Abuse and defence</h3>
<p>A maintenance switch can deny service to everyone. Limit who can change it, log the reason and require a review for an extension. Test that an ordinary visitor cannot enable maintenance and that the public page reveals no internal operational details.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many writes completed and how many were refused?</p>
<details><summary>Show the calculation</summary><p>The first and last writes completed. Six attempts during the read-only interval were refused. The count of stored bookings is two.</p></details>
<p><strong>Advanced.</strong> Increase the number of new writes during maintenance to twelve. What result should you see?</p>
<details><summary>One solution</summary><p>Change the length of the attempts array to twelve. The refused count becomes twelve. The four reads still succeed, the in-flight write finishes and the final booking count remains two.</p></details>
<p><strong>LabFlow.</strong> Choose an hour based on a week of observations. Specify which routes remain available, how to verify the last writer has stopped and the text of the notice shown before and after the work.</p>
<h3>Check your understanding</h3>
<p>1. What happens to a write admitted before the switch? A. It can finish. B. It is always cancelled. C. It becomes a read.</p>
<details><summary>Answer</summary><p>A is the behaviour demonstrated here. B and C confuse admission with work already underway.</p></details>
<p>2. What does Retry-After tell the client? A. The booking succeeded. B. When a retry may be appropriate. C. The exact completion time.</p>
<details><summary>Answer</summary><p>B describes the waiting advice. A and C promise outcomes the header cannot establish.</p></details>
<p>3. What should be checked before changing the database? A. Only page colour. B. Only the announcement. C. Active writers.</p>
<details><summary>Answer</summary><p>C catches unfinished work. A and B cannot establish that writes have stopped.</p></details>
<p>4. Why keep a maintenance page at the edge? A. It can survive origin downtime. B. It repairs the database. C. It confirms bookings.</p>
<details><summary>Answer</summary><p>A explains its independent role. B and C require other services.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you choose a maintenance window?”</strong></p>
<p>“I'd compare hourly demand with the longest rehearsal and check scheduled jobs. I'd reserve time for verification and reversal, then confirm the interval with the people who depend on the service.”</p>
<p><strong>“How would you prove read-only mode works?”</strong></p>
<p>“I'd start a write, enable the mode and verify that new writes are refused while safe reads continue. Then I'd check the old write finished and no workers were still changing data.”</p>
<p>Finish with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-5-quiz">the Chapter 10 quiz</a> before testing resilience under controlled failures.</p>
`,
  vi: `
<p class="lead">Ba giờ sáng, dịch vụ đặt phòng vào bảo trì. Một bạn vừa gửi yêu cầu thì thấy lỗi, sau đó thử lại. Lượt đầu đã giữ phòng rồi. Trong khi đó bạn khác chỉ muốn xem lịch ngày mai mà không mở nổi trang.</p>
<p>Bạn sẽ chọn giờ bảo trì từ nhu cầu thực tế, tách đọc khỏi ghi và thử công tắc đang chạy cho phép việc đã nhận làm xong. Bạn cũng sẽ chuẩn bị thông tin người dùng cần trước và sau đợt đổi.</p>
<h3>Có cần dừng hết không?</h3>
<p>Bắt đầu từ thao tác cần quyền độc chiếm. Nếu cơ sở dữ liệu phải đổi cấu trúc mà bên đọc cũ không hiểu, có khi cần dừng hết. Nếu thay đổi chỉ ngăn đặt mới, lịch công khai vẫn có thể phục vụ an toàn.</p>
<p>Chế độ chỉ đọc (read-only) cho xem dữ liệu hiện có trong khi dịch vụ từ chối lệnh ghi mới. Cách này chỉ hữu ích khi phần đọc còn đáng tin. Danh sách phòng từ bộ đệm có thể dùng được nếu kèm giờ cập nhật. Người vừa đặt cần câu trả lời chắc hơn khi hỏi mình đã có chỗ chưa.</p>
<pre><code class="language-text">báo trước → chặn ghi mới → đợi việc cũ xong
               ↓                  ↓
         giữ lượt đọc an toàn   kiểm hết bên ghi
                                  ↓
                            thay đổi rồi mở</code></pre>
<p>Trang phục vụ ở biên có thể giải thích gián đoạn ngay khi máy gốc tắt. Chuẩn bị trước và thử khi thiếu máy gốc. Cho người dùng biết thời gian dự kiến và nơi xem lại. Có phản hồi riêng cho ứng dụng gọi API cần nhận biết lỗi bằng mã.</p>
<h3>Chọn giờ người dùng chịu được</h3>
<p>Đo lượt đặt phòng, tra trạng thái và việc đặt lịch theo giờ. Ít lượt xem trang có thể che một đợt báo cáo lớn. Hỏi người làm lịch xem kỳ thi hay ngày mở đăng ký có làm nhịp thay đổi không.</p>
<p>Giả sử ba giờ liền nhau có 31, 19 và 22 lượt. Giờ giữa vắng nhất. Nếu buổi diễn tập mất bảy mươi phút, riêng giờ vắng nhất không chứa đủ. So những khoảng có thể chồng lên nhau và tính cả thời gian kiểm tra, lùi lại.</p>
<p>Khi báo cho người dùng, ghi múi giờ và khoảng thời gian dự kiến. Ba giờ sáng ở một cơ sở có thể là giữa ngày làm việc ở nơi khác. Xác nhận đội thực hiện và người có quyền lùi đều có mặt.</p>
<h3>Đổi chế độ máy chủ đang chạy</h3>
<p>Ví dụ Node dùng mẫu lưu lượng theo giờ và mở máy chủ HTTP tạm tại 127.0.0.1. Bên gửi bắt đầu một lượt đặt rồi đợi máy chủ nhận. Một promise giữ việc ấy đang chạy để thứ tự thử lặp lại được.</p>
<p>Mã bật chỉ đọc, gửi bốn lượt đọc và sáu lệnh ghi mới rồi cho lượt đầu làm xong. Sau đó mở ghi lại và gửi thêm một lượt. Máy chủ đóng trong khối finally. Lưu lượng theo giờ là giả định còn phản hồi HTTP là thật. Mỗi lượt ghi thành công chỉ tăng biến <code>count</code> trong bộ nhớ. Lab chưa ghi vào cơ sở dữ liệu.</p>
<p>Lưu mã thành <code>cua-so-bao-tri.mjs</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Giờ thứ ba có mười chín lượt trong mẫu. Khi một lệnh ghi còn chạy, cả bốn lượt đọc qua được, sáu lệnh ghi mới nhận 503 kèm Retry-After sáu mươi giây. Lượt đầu xong với 201. Mở lại thì lượt sau cũng thành công và số đếm lên hai.</p>
<p>Công tắc kiểm việc nhận mới. Công việc đã nhận vẫn tiếp tục. Nếu giao dịch còn chạy khi bắt đầu thay đổi, bạn vẫn có thể làm nó gián đoạn. Đợi số đang chạy về không rồi kiểm cả cơ sở dữ liệu.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đây là phản hồi tham khảo cho đường ghi tạm ngừng. Khoảng thử lại ước tính bằng giây. Cho khách lời giải thích và đường tra trạng thái. Nếu lệnh ghi có thể đã bắt đầu, cho bên gọi kiểm mã thao tác trước khi thử lại.</p>
<!-- real -->
<p>Dịch vụ nhiều máy cần quyết định nhận việc chung và cách kiểm mọi máy đã áp dụng. Rà cả worker, tác vụ đặt lịch và kết nối đối tác bên cạnh API công khai. Công tắc ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-3-5-cong-tac">Bài 3.5</a> giúp bạn đo thời gian lan lệnh.</p>
<p>Nếu cần dừng hoàn toàn, giữ trang bảo trì độc lập với hệ thống đang sửa. Kiểm trang vẫn mở khi máy gốc tắt. Khi dịch vụ trở lại, xác minh tầng biên không còn trả thông báo cũ từ bộ đệm.</p>
<h3>Báo người dùng việc sẽ đổi</h3>
<p>Trước giờ bảo trì, nói rõ hành động nào tạm ngừng, phần nào vẫn dùng được và nên làm gì với việc đã gửi. Chẳng hạn, thông báo đặt phòng sẽ tạm dừng từ 03:00 tới 03:30 giờ địa phương, lịch cũ vẫn xem được và sinh viên có thể kiểm lịch sử trước khi bấm lại.</p>
<p>Nếu làm lâu hơn dự kiến, cập nhật giờ trước khi hết khoảng đã hẹn. Mở lại xong, thử một lượt đặt và báo phần nào đã trở lại. Nếu còn hàng đợi đang xử lý, nói rõ. Quy trình liên lạc đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-5-3-trang-trang-thai">Incident Response 5.3</a>.</p>
<p><strong>Đo từ lúc bật cờ tới lượt ghi cuối.</strong> Một yêu cầu trong lab dễ theo dõi. Dịch vụ thật có thể có hàng chục việc với hạn khác nhau. Ghi số còn lại mỗi lần kiểm và tuổi việc lâu nhất. Nếu số đếm không giảm, tìm việc ấy trước khi quyết định hoãn.</p>
<p>Giả sử cửa sổ dài ba mươi phút, thay đổi mất mười tám, kiểm năm và lùi sáu. Chỉ còn một phút cho mọi việc khác. Rút cạn mất bốn phút thì kế hoạch quá dài. Đội cần xin bắt đầu sớm hơn hoặc giảm phạm vi lần đổi.</p>
<p>Khi trang trở lại, kiểm cả trình duyệt mới và máy vừa xem thông báo bảo trì. Bản cũ trong bộ đệm có thể khiến khách thứ hai đợi lâu sau khi dịch vụ đã sẵn sàng.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội vô hiệu nút trên trình duyệt rồi tưởng đã hết ghi. Điện thoại bản cũ và worker vẫn có thể gửi. Đặt kiểm tra ngay ở biên dịch vụ và kiểm mọi bên ghi.</p>
<p>Đội khác trả mã thành công cho trang bảo trì trên đường API. Ứng dụng có thể hiểu là đặt phòng thành công. Dùng mã lỗi phù hợp cùng nội dung bên gọi hiểu được.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Giờ mở lại cố định có thể khiến hàng nghìn máy thử lại cùng lúc. Rải lượt nhận rồi theo dõi hàng. Với dịch vụ nhiều vùng, cân nhắc một nhóm tiếp tục đọc trong lúc nhóm kia thay đổi. Kiểm phụ thuộc dùng chung trước khi hứa tách được như vậy.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Công tắc bảo trì có thể làm mọi người mất dịch vụ. Giới hạn ai được đổi, ghi lý do và yêu cầu xem xét khi kéo dài. Kiểm khách thường không bật được bảo trì và trang công khai không lộ chi tiết vận hành nội bộ.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Bao nhiêu lệnh ghi hoàn tất và bao nhiêu bị từ chối?</p>
<details><summary>Xem cách tính</summary><p>Lệnh đầu và lệnh cuối hoàn tất. Sáu lượt trong khoảng chỉ đọc bị từ chối. Tổng lượt đặt đã lưu là hai.</p></details>
<p><strong>Nâng cao.</strong> Tăng số lệnh ghi mới khi bảo trì lên mười hai. Dự đoán kết quả.</p>
<details><summary>Xem cách làm</summary><p>Đổi chiều dài mảng attempts thành mười hai. Số từ chối lên mười hai. Bốn lượt đọc vẫn qua, lệnh đang dở hoàn tất và số lượt đặt cuối vẫn là hai.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn giờ từ số đo một tuần. Ghi đường còn hoạt động, cách kiểm bên ghi cuối đã dừng và nội dung thông báo trước, sau bảo trì.</p>
<h3>Tự kiểm tra</h3>
<p>1. Lệnh ghi đã nhận trước khi bật cờ thì sao? A. Có thể làm xong. B. Luôn bị huỷ. C. Thành lượt đọc.</p>
<details><summary>Đáp án</summary><p>A là hành vi trong lab. B và C nhầm việc nhận mới với việc đã chạy.</p></details>
<p>2. Retry-After cho biết gì? A. Đã đặt thành công. B. Khi nào nên thử lại. C. Giờ hoàn tất chính xác.</p>
<details><summary>Đáp án</summary><p>B là lời hẹn thử. A và C hứa kết quả mà phần đầu phản hồi chưa xác nhận.</p></details>
<p>3. Trước khi đổi cơ sở dữ liệu cần kiểm gì? A. Chỉ màu trang. B. Chỉ thông báo. C. Bên ghi đang hoạt động.</p>
<details><summary>Đáp án</summary><p>C phát hiện việc dở. A và B không chứng minh đã hết ghi.</p></details>
<p>4. Vì sao giữ trang bảo trì ở biên? A. Vẫn phục vụ khi máy gốc tắt. B. Sửa cơ sở dữ liệu. C. Xác nhận đặt phòng.</p>
<details><summary>Đáp án</summary><p>A giải thích vai trò độc lập. B và C cần dịch vụ khác.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em chọn giờ bảo trì thế nào?”</strong></p>
<p>“Em so nhu cầu từng giờ với lần diễn tập lâu nhất rồi kiểm công việc đặt lịch. Em chừa giờ kiểm và lùi, sau đó chốt với người phụ thuộc dịch vụ.”</p>
<p><strong>“Làm sao chứng minh chỉ đọc có tác dụng?”</strong></p>
<p>“Em bắt đầu một lượt ghi rồi bật chế độ. Em kiểm lệnh mới bị từ chối mà lượt đọc an toàn vẫn qua. Sau đó em xem lệnh cũ đã xong và không còn worker nào sửa dữ liệu.”</p>
<p>Làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-5-quiz">bài kiểm tra Chương 10</a> trước khi thử sức chịu lỗi có kiểm soát.</p>
`,
});
