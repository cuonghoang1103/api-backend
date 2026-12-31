export default {
  "title": "13.3 — The drill: primary failure, a leaked key and a dead cache — timed|||13.3 — Buổi diễn tập: CSDL chính chết, một khoá bị lộ và bộ đệm chết — có bấm giờ",
  "slug": "vhl-13-3-dien-tap",
  "type": "LESSON",
  "isFreePreview": true,
  "description": "Người dẫn gây lỗi bí mật, Chuyển dự phòng CSDL và đo RTO, Xoay khoá bị lộ.",
  content: `
<div class="ml-en">
<h2>13.3 — The drill: primary failure, a leaked key and a dead cache — timed</h2>
<p class="lead">The person leading the exercise sees the clock. The person on duty sees only the service. They will compare notes afterwards. If the operator starts timing at the first alert, the team loses the very interval it wanted to measure.</p>
<h3>Brief the team</h3>
<p>Work only on the isolated fixture or a private test installation. Use disposable keys. Agree on the maximum duration, the emergency stop, a person authorised to stop and a safe way to reset. Halt if the target is uncertain, the observer disappears or the agreed impact limit is reached.</p>
<p>The facilitator controls the terminal. The operator reads the growing CSV and asks for observations or actions. Relay the result of a requested check without volunteering the diagnosis. Keep the facilitator's clock and the operator's clock aligned. In LabFlow use a private channel for the scenario.</p>
<pre><code class="language-text">python3 san.py &gt; drill.csv
python3 san.py --seed 27 &gt; solo.csv</code></pre>
<p>Choose one command. In a solo run the seed determines the order of three events at seconds 60, 120 and 180. Use a fresh session. The event record appears on standard error after a normal finish. If you stop early, record what you observed and mark unknown times. The automated run does not wait for recovery before the next event. Use the recorded times, which may differ slightly from the schedule. For a fresh challenge, choose your own integer seed.</p>
<h3>Facilitator cards</h3>
<details><summary>Card 1. Loss of the primary</summary><p>Pick a book row in the CSV with <code>status</code> 201 and <code>shape_ok</code> equal to 1. Record its id. For example, if the id is 4, type <code>check 4</code> in the terminal running <code>san.py</code>. A successful lookup prints <code>check 4 200 1</code> on standard error. The 200 means the record was found. The 1 means both the id and room match. Use primary to close the main SQLite store. The second store has received the same successful writes. Observe whether cached reads still work. Record when the operator identifies the failure and how they confirm the new writer. The fixture permits one promotion per session.</p></details>
<details><summary>Card 2. Exposed credential</summary><p>Use leak to mark a fictional key as exposed. At the agreed time deliver a private security notice without a key value. The ordinary requests can still succeed. Ask for evidence that old access is denied and legitimate callers can continue. Keep the exercise entirely within the fixture.</p></details>
<details><summary>Card 3. Cache unavailable</summary><p>At peak demand record the status counters, then use cache. Observe how the rate of store reads changes. A healthy response alone cannot reveal the extra work. Ask the operator to demonstrate recovery under comparable demand.</p></details>
<h3>Control vocabulary</h3>
<p>The command status shows the store roles, revision, exposure flag, cache availability, cumulative hits and store reads. Use differences between two observations to measure traffic. The command promote selects the remaining store. The command warm creates an empty cache. Rotation uses rotate at the server and refresh at the driver. The command old probes the previous revision. These switches model effects. They do not implement a real credential service or distributed failover.</p>
<details><summary>Hint for the operator. How do you detect a silent exposure?</summary><p>A dashboard of successful bookings cannot establish confidentiality. Decide which security signal should start the response. For a solo run, request status periodically and record the first time you notice the flag.</p></details>
<details><summary>Second hint. When does a repair count?</summary><p>After <code>promote</code>, run <code>check</code> with the same id you recorded before the failure. Compare the result with the first lookup, then check a new booking too. For a cache, use a sustained observation window. For a credential, test both the old and replacement access.</p></details>
<h3>Keep two records</h3>
<table><tr><th>Event</th><th>Injection t0</th><th>First detection t1</th><th>Action and owner</th><th>Verified recovery t2</th><th>Evidence</th><th>Remaining risk</th></tr>
<tr><td>Primary</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Key</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Cache</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Calculate detection time as t1 minus t0. Calculate recovery time as t2 minus t0. Compare the latter with your recovery time objective (RTO). Record the time to act separately if useful. For a data loss check, compare the last confirmed write before failure with the recovered records.</p>
<p>If recovery overlaps the next fault, preserve the overlap. Mark an unfinished recovery as unfinished. Repeat isolated cases to understand each mechanism. For a cache failure in a quiet period, schedule a second run during the peak.</p>
<h3>Self-check</h3>
<p>Can someone reconstruct your decisions from the two records? Include the first symptom, the signal that led you to act, any incorrect hypothesis and what ruled it out. Record how you warned affected users and how you verified completion. Include the original plan and any changes made during the exercise.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-4-postmortem-bao-ve">Next lesson</a> turns the two records into a report and a defence.</p>
</div>
<div class="ml-vi">
<h2>13.3 — Buổi diễn tập: CSDL chính chết, một khoá bị lộ và bộ đệm chết — có bấm giờ</h2>
<p class="lead">Người dẫn nhìn đồng hồ, người trực chỉ thấy dịch vụ. Hai bên sẽ đối chiếu ghi chép sau buổi thử. Nếu người trực chỉ bấm giờ từ lúc có cảnh báo, cả đội mất đúng khoảng thời gian cần đo.</p>
<h3>Thống nhất trước khi thử</h3>
<p>Chỉ dùng bãi tập hoặc bản thử riêng. Dùng khoá bỏ được. Chốt thời gian tối đa, cách dừng khẩn cấp, ai có quyền dừng và cách đưa môi trường về trạng thái ban đầu. Dừng nếu chưa chắc đúng đích, mất quan sát hoặc vượt giới hạn tác động đã thống nhất.</p>
<p>Người dẫn giữ cửa sổ điều khiển. Người trực đọc tệp CSV đang được ghi, yêu cầu kiểm hoặc thao tác. Người dẫn chuyển kết quả được hỏi mà không nói hộ nguyên nhân. Đồng bộ hai đồng hồ. Nếu làm trên LabFlow, dùng kênh riêng để trao đổi kịch bản.</p>
<pre><code class="language-text">python3 san.py &gt; drill.csv
python3 san.py --seed 27 &gt; solo.csv</code></pre>
<p>Chọn một lệnh. Khi làm một mình, hạt ngẫu nhiên quyết định thứ tự ba biến cố ở giây 60, 120 và 180. Mỗi lần dùng phiên mới. Sau khi chạy hết, chương trình in nhật ký tạo lỗi ra luồng lỗi chuẩn. Nếu dừng sớm, ghi những gì bạn thấy và đánh dấu mốc chưa biết. Chương trình không đợi bạn sửa xong mới tạo lỗi kế tiếp. Dùng thời điểm ghi nhận được vì nó có thể lệch nhẹ so với lịch. Muốn thử bất ngờ, bạn có thể chọn một số nguyên khác làm hạt.</p>
<h3>Thẻ dành cho người dẫn</h3>
<details><summary>Thẻ 1. Mất máy chính</summary><p>Trong CSV, chọn một dòng book có <code>status</code> 201 và <code>shape_ok</code> bằng 1. Ghi lại id. Ví dụ, nếu id là 4, gõ <code>check 4</code> trong cửa sổ chạy <code>san.py</code>. Nếu tìm thấy đúng lượt đặt, bạn sẽ thấy <code>check 4 200 1</code> trên luồng lỗi chuẩn. Số 200 báo tìm thấy, số 1 cho biết mã và phòng đều khớp. Dùng primary để đóng kho SQLite chính. Kho thứ hai đã nhận cùng các lượt ghi thành công. Xem lượt đọc từ bộ đệm còn qua được không. Ghi lúc người trực phát hiện và cách bạn ấy xác nhận nơi ghi mới. Mỗi phiên chỉ thăng cấp được một lần.</p></details>
<details><summary>Thẻ 2. Lộ khoá</summary><p>Dùng leak để đánh dấu khoá giả đã lộ. Tới lúc đã hẹn, gửi cảnh báo bảo mật riêng, không gửi giá trị khoá. Các lượt bình thường vẫn có thể thành công. Yêu cầu bằng chứng quyền cũ đã bị từ chối và bên gọi hợp lệ vẫn làm việc được. Giữ toàn bộ phép thử trong bãi tập.</p></details>
<details><summary>Thẻ 3. Mất bộ đệm</summary><p>Lúc đông, ghi bộ đếm từ status rồi dùng cache. Quan sát tốc độ đọc xuống kho thay đổi thế nào. Chỉ nhìn mã thành công thì khó thấy phần việc tăng thêm. Yêu cầu người trực chứng minh đã hồi phục ở mức tải tương đương.</p></details>
<h3>Các lệnh điều khiển</h3>
<p>Lệnh status cho biết vai trò kho, phiên bản khoá, cờ lộ, tình trạng bộ đệm, tổng lượt trúng và tổng lượt đọc kho. Lấy chênh lệch giữa hai lần quan sát để tính tốc độ. Lệnh promote chọn kho còn lại. Lệnh warm tạo bộ đệm trống. Đổi khoá bằng rotate ở máy chủ và refresh ở bên gọi. Lệnh old thử phiên bản trước. Đây là công tắc mô phỏng tác động, chưa có dịch vụ quản lý khoá hay chuyển dự phòng phân tán thật.</p>
<details><summary>Gợi ý cho người trực. Làm sao phát hiện lộ khoá khi mọi lượt vẫn qua?</summary><p>Bảng đặt phòng thành công chưa nói được dữ liệu còn bí mật không. Chọn tín hiệu bảo mật để bắt đầu xử lý. Nếu làm một mình, kiểm status định kỳ rồi ghi lúc đầu tiên thấy cờ lộ.</p></details>
<details><summary>Gợi ý tiếp. Khi nào tính là đã sửa xong?</summary><p>Sau lệnh <code>promote</code>, dùng <code>check</code> với đúng mã đã ghi trước sự cố. So kết quả với lần đầu rồi kiểm thêm một lượt đặt mới. Với bộ đệm, theo dõi đủ lâu. Với khoá, thử cả quyền cũ lẫn quyền thay thế.</p></details>
<h3>Hai bản ghi cần đối chiếu</h3>
<table><tr><th>Biến cố</th><th>Tạo lỗi t0</th><th>Phát hiện t1</th><th>Thao tác và người làm</th><th>Xác nhận hồi phục t2</th><th>Bằng chứng</th><th>Rủi ro còn lại</th></tr>
<tr><td>Máy chính</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Khoá</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Bộ đệm</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Lấy t1 trừ t0 để tính thời gian phát hiện. Lấy t2 trừ t0 để tính thời gian hồi phục rồi so với mục tiêu phục hồi (RTO). Nếu cần, ghi riêng thời gian từ lúc báo tới lúc hành động. Để kiểm mất dữ liệu, so lượt ghi cuối đã xác nhận trước lỗi với các dòng phục hồi được.</p>
<p>Nếu quá trình hồi phục chồng lên lỗi tiếp theo, giữ nguyên khoảng chồng ấy. Chưa xong thì ghi chưa xong. Chạy lại từng trường hợp riêng để hiểu cơ chế. Nếu lỗi bộ đệm rơi vào giờ vắng, thử thêm một lần lúc đông.</p>
<h3>Tự kiểm</h3>
<p>Người khác có lần lại được quyết định của bạn qua hai bản ghi không? Ghi dấu hiệu đầu tiên, tín hiệu khiến bạn hành động, giả thuyết sai nếu có và bằng chứng loại nó. Ghi cách báo cho người bị ảnh hưởng và cách xác nhận công việc đã xong. Đính kèm kế hoạch gốc cùng những thay đổi trong buổi diễn tập.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-4-postmortem-bao-ve">Bài kế tiếp</a> sẽ dùng hai bản ghi để viết báo cáo và bảo vệ dự án.</p>
</div>
`,
};
