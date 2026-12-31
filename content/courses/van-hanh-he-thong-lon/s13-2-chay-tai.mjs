export default {
  "title": "13.2 — Run the peak: load, a canary deploy and a live migration under traffic|||13.2 — Chạy giờ cao điểm: tải, một lần deploy canary và một migration ngay trong lúc có lưu lượng",
  "slug": "vhl-13-2-chay-tai",
  "type": "LESSON",
  "isFreePreview": true,
  "description": "Tăng tải theo kịch bản đầu kỳ, Deploy canary có tiêu chí dừng, Migration thêm cột và chỉ mục không khoá bảng.",
  content: `
<div class="ml-en">
<h2>13.2 — Run the peak: load, a canary deploy and a live migration under traffic</h2>
<p class="lead">The first students are already booking when a change is due. The release looks fine in the combined graph. A handful of callers on the new version see errors. You have to decide whether to let the next group in while keeping enough evidence to explain the decision.</p>
<p>Run a peak, a canary and a schema change. Keep the three experiments distinguishable. You choose the limits and take the actions. The practice service supplies controls but cannot judge whether your release is safe.</p>
<h3>Write the decision before the run</h3>
<table><tr><th>Change</th><th>First group</th><th>Minimum evidence</th><th>Pause when</th><th>Stop when</th><th>Who decides</th><th>How to reverse</th></tr>
<tr><td>Canary</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Column</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Index</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Include an absolute safety limit for incorrect bookings. Set a time limit for waiting on evidence. A small sample may justify holding the current share while collecting more observations. State how you will act if the old version also deteriorates.</p>
<h3>Make demand visible</h3>
<pre><code class="language-text">python3 san.py &gt; peak.csv</code></pre>
<p>Keep the terminal open. Use a second terminal to inspect the growing CSV with tail. Record a time reference before sending a command. Send commands one per line. The CSV contains caller start time in seconds, action, synthetic identifier, version, status, a basic response check and elapsed milliseconds. Control replies appear in the terminal. Record their timestamps separately. Avoid overwriting a previous run.</p>
<p>The driver schedules 4, 12, 24, 24 and 6 list requests per second in successive minutes. In two full runs on my machine the totals by minute were 360, 960, 1,860, 1,860 and 510. Treat the counts as a check on the driver. They include failures. Each fourth list adds a booking, and there is one check each second. The pool has twelve workers. In the first minute the driver schedules 240 lists, 60 bookings and 60 checks. If your file has fewer than 360 rows, investigate the difference before interpreting the SLI. Compare the observed rate with the schedule and check whether the sender itself fell behind.</p>
<p>The practice service stores one record per booking identifier. It has no seat inventory. The response check tests the room and identifier or the presence of a count. Verify business correctness separately. A status check may race a write in the same batch. Investigate a 404 against the order of events.</p>
<h3>Read the graph in minutes</h3>
<table><tr><th>Minute</th><th>Journey</th><th>Version</th><th>Attempts</th><th>Good</th><th>SLI</th><th>p95 ms</th><th>Missing</th><th>Change or decision</th></tr>
<tr><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Use one row for each combination. A spreadsheet pivot table can group the raw data by minute, action and version. Add a column for your definition of a good result first. Assign attempts to the minute they started. Keep transport failures with status zero. Mark empty groups as having no evidence. Compare total counts with the raw file, including requests that finished after the minute ended.</p>
<details><summary>First hint. Which graph should you inspect?</summary><p>Separate the new version from the old at the same load. Compare the same journey on both sides.</p></details>
<details><summary>Second hint. Why is the share uneven?</summary><p>The fixture uses the identifier modulo 100. Bookings use every fourth identifier. Check the achieved share among writes separately from the configured share.</p></details>
<h3>Run a canary</h3>
<p>In the fixture, canary N sets the percentage from zero to one hundred. The command bad makes new-version calls return 500. The command good removes that fault. Both versions share the same store. This is a routing exercise with simulated versions. In LabFlow use two actual builds of your own and preserve their identifiers.</p>
<p>Document the first observation, the decision and the time when the last new-version request finished. Run a healthy comparison as well as a failing case. Keep the original stop criteria visible, even if you later decide to revise them.</p>
<h3>Change the schema while traffic continues</h3>
<p>Choose a nullable column and a useful index. In LabFlow test the old reader and writer against the expanded schema. Record lock waits, failed operations, index validity and query plans. For PostgreSQL, revisit <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">lesson 4.4</a> before selecting the index build method.</p>
<p>In the fixture, column adds note and index builds by_room. Both execute real SQLite statements in the service process. They can briefly block its event loop. They do not demonstrate PostgreSQL's concurrent index creation. Use status to check the schema flags and row count. Run the change while requests are arriving.</p>
<details><summary>Hint. What would make the result convincing?</summary><p>Find requests on both sides of each command. Check their durations and verify that earlier bookings remain readable. If the table is tiny, state what this tells you about compatibility and what remains unknown about a large table.</p></details>
<h3>What to submit</h3>
<p>Keep the raw observations, your minute table, a release decision log and a migration record. Include the exact environment and the time spent waiting on each step. If the sample is too small, label the decision inconclusive and propose a repeat. Save the evidence before starting another session.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-3-dien-tap">Next lesson</a> asks you to operate the service during unexpected failures.</p>
</div>
<div class="ml-vi">
<h2>13.2 — Chạy giờ cao điểm: tải, một lần deploy canary và một migration ngay trong lúc có lưu lượng</h2>
<p class="lead">Sinh viên đã bắt đầu đặt phòng thì tới giờ phát hành. Đồ thị chung trông vẫn ổn, nhưng vài bạn dùng bản mới gặp lỗi. Bạn phải quyết định có mở cho nhóm kế tiếp hay không và giữ lại bằng chứng để giải thích quyết định ấy.</p>
<p>Bạn sẽ chạy đỉnh tải, phát hành canary và đổi cấu trúc dữ liệu. Hãy tách ba phép thử để còn biết thay đổi nào dẫn tới kết quả nào. Bạn tự chọn giới hạn và ra lệnh. Bãi tập có công tắc nhưng không biết bản phát hành của bạn có an toàn hay không.</p>
<h3>Viết trước quyết định</h3>
<table><tr><th>Thay đổi</th><th>Nhóm đầu</th><th>Bằng chứng tối thiểu</th><th>Khi nào chờ</th><th>Khi nào dừng</th><th>Ai quyết định</th><th>Cách quay lại</th></tr>
<tr><td>Canary</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Thêm cột</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Tạo chỉ mục</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Đặt giới hạn riêng cho trường hợp đặt phòng sai. Ghi cả thời hạn chờ đủ bằng chứng. Khi mẫu còn nhỏ, bạn có thể giữ nguyên tỉ lệ để quan sát thêm. Hãy nói trước sẽ làm gì nếu cả bản cũ cũng xấu đi.</p>
<h3>Nhìn rõ lượng việc tới</h3>
<pre><code class="language-text">python3 san.py &gt; peak.csv</code></pre>
<p>Giữ cửa sổ lệnh mở. Dùng cửa sổ thứ hai để xem phần cuối tệp CSV bằng tail. Ghi mốc thời gian trước mỗi lệnh. Mỗi dòng bạn gõ là một lệnh. CSV ghi giây bắt đầu ở bên gọi, thao tác, mã giả, phiên bản, trạng thái, kết quả kiểm sơ bộ và thời gian tính bằng mili giây. Phản hồi điều khiển hiện trên màn hình. Ghi lại các mốc ấy riêng. Đặt tên mới để tránh ghi đè lần trước.</p>
<p>Chương trình lên lịch lần lượt 4, 12, 24, 24 và 6 lượt xem mỗi giây trong năm phút. Hai lần chạy đủ trên máy mình đều ghi lần lượt 360, 960, 1.860, 1.860 và 510 lượt theo phút. Dùng các số này để kiểm chương trình gửi tải. Trong đó có cả lượt lỗi. Cứ bốn lượt xem có thêm một lượt đặt, mỗi giây có một lượt kiểm tra. Nhóm gửi có 12 luồng. Phút đầu có 240 lượt xem, 60 lượt đặt và 60 lượt kiểm tra. Nếu tệp có ít hơn 360 dòng dữ liệu cho phút này, hãy tìm phần chênh trước khi đọc SLI. So tốc độ thực tế với lịch để biết chính máy gửi có bị hụt hơi không.</p>
<p>Bãi tập lưu một dòng cho mỗi mã đặt, chưa có sức chứa của phòng. Phép kiểm sơ bộ chỉ xem mã phòng cùng mã đặt hoặc sự hiện diện của số đếm. Bạn cần kiểm riêng tính đúng nghiệp vụ. Lượt kiểm tra có thể tới trước lượt ghi trong cùng lô. Gặp 404, hãy xem lại thứ tự.</p>
<h3>Ghi SLI theo phút</h3>
<table><tr><th>Phút</th><th>Hành trình</th><th>Phiên bản</th><th>Tổng lượt</th><th>Lượt tốt</th><th>SLI</th><th>p95 ms</th><th>Thiếu</th><th>Thay đổi hoặc quyết định</th></tr>
<tr><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Mỗi tổ hợp ghi một dòng. Trong bảng tính, thêm cột đánh dấu lượt tốt theo định nghĩa của bạn rồi dùng bảng tổng hợp để nhóm theo phút, thao tác và phiên bản. Tính lượt theo phút bắt đầu. Giữ cả lỗi đường truyền có mã trạng thái bằng không. Nhóm rỗng thì ghi chưa có bằng chứng. So tổng với tệp gốc, tính cả lượt kết thúc sau khi phút ấy đã qua.</p>
<details><summary>Gợi ý đầu. Xem đồ thị nào?</summary><p>Tách bản mới khỏi bản cũ ở cùng mức tải. So cùng một hành trình ở hai nhóm.</p></details>
<details><summary>Gợi ý thêm. Vì sao tỉ lệ không đều?</summary><p>Bãi tập lấy phần dư của mã khi chia cho 100. Lượt đặt dùng mỗi mã thứ tư. Hãy kiểm tỉ lệ thực tế của riêng lệnh ghi.</p></details>
<h3>Thử phát hành canary</h3>
<p>Trong bãi tập, canary N đặt tỉ lệ phần trăm từ không tới một trăm. Lệnh bad khiến lượt vào bản mới nhận 500. Lệnh good gỡ lỗi này. Hai bản dùng chung kho. Đây là phép thử định tuyến với phiên bản giả. Nếu làm trên LabFlow, dùng hai bản dựng của bạn và lưu mã nhận diện từng bản.</p>
<p>Ghi quan sát đầu tiên, quyết định và lúc lượt cuối cùng trên bản mới kết thúc. Thử cả trường hợp bình thường lẫn trường hợp có lỗi. Giữ nguyên bản tiêu chí dừng ban đầu để đối chiếu nếu về sau bạn muốn sửa.</p>
<h3>Đổi cấu trúc khi vẫn còn người gọi</h3>
<p>Chọn một cột cho phép để trống và một chỉ mục có ích. Với LabFlow, thử cả bên đọc lẫn bên ghi cũ trên cấu trúc mở rộng. Ghi thời gian chờ khoá, thao tác thất bại, tình trạng chỉ mục và kế hoạch truy vấn. Nếu dùng PostgreSQL, xem lại <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">bài 4.4</a> trước khi chọn cách tạo chỉ mục.</p>
<p>Trong bãi tập, column thêm cột note và index tạo chỉ mục by_room. Cả hai chạy lệnh SQLite thật trong tiến trình phục vụ. Chúng có thể giữ vòng lặp sự kiện một lúc. Phép thử này chưa chứng minh được cách tạo chỉ mục đồng thời của PostgreSQL. Dùng status để xem cờ cấu trúc và số dòng. Thực hiện thay đổi khi vẫn có lượt tới.</p>
<details><summary>Gợi ý. Bằng chứng nào thuyết phục?</summary><p>Tìm các lượt trước và sau từng lệnh. Kiểm thời gian của chúng và xem lượt đặt cũ còn đọc được không. Nếu bảng nhỏ, nói rõ bạn đã biết gì về tính tương thích và chưa biết gì khi bảng lớn.</p></details>
<h3>Hồ sơ cần nộp</h3>
<p>Giữ số đo gốc, bảng phút, nhật ký quyết định phát hành và biên bản migration. Ghi môi trường cụ thể và thời gian chờ từng bước. Nếu mẫu quá nhỏ, ghi chưa đủ căn cứ rồi đề xuất lần thử mới. Lưu bằng chứng trước khi mở phiên khác.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-3-dien-tap">Bài kế tiếp</a> sẽ đặt bạn vào ca trực có lỗi bất ngờ.</p>
</div>
`,
};
