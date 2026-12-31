import { code, source } from './s03-bai.mjs';

const files = ['phong.mjs', 'san.py', 'du-muc.py'].map(file =>
  '<h4>' + file + '</h4>' + code(file.endsWith('.py') ? 'python' : 'javascript', source(file))
).join('\n');

export default {
  "title": "13.1 — Preparation: SLOs, dashboards, runbooks and a capacity plan for registration day|||13.1 — Chuẩn bị: SLO, bảng theo dõi, runbook và kế hoạch năng lực cho ngày mở đăng ký",
  "slug": "vhl-13-1-chuan-bi",
  "type": "LESSON",
  "isFreePreview": true,
  "description": "SLO cho ba hành trình chính, Dự báo tải và thử tải xác nhận, Runbook cho năm hỏng hóc dễ gặp.",
  content: `
<div class="ml-en">
<h2>13.1 — Preparation: SLOs, dashboards, runbooks and a capacity plan for registration day</h2>
<p class="lead">At eight on registration morning the department opens the booking page. A student sees a free room, reserves it and checks the result. Which of those three steps would you notice first if it broke? Your job is to give the person on duty enough evidence to answer that question before the phone rings.</p>
<p>This is your project. You get a practice service, blank forms, hints and checks. You write the operating plan and make the decisions. There is no finished LabFlow implementation or answer key. If you have no LabFlow installation, use the practice service for all four assignments and document its limits.</p>
<h3>Choose your environment</h3>
<p>Use a private copy with invented students and rooms. For LabFlow, identify the actual endpoints, data stores, owners and recovery paths. For the practice service, use Python 3 on Linux or macOS and Node 22.13 or later with built-in SQLite. Copy the three files below into one directory. No package installation is needed.</p>
<pre><code class="language-text">python3 san.py --probe
python3 du-muc.py --template &gt; plan.json
python3 du-muc.py plan.json</code></pre>
<p>The probe starts a child on a random loopback port, checks three requests and exits. Look for list 200, book 201, check 200 and one stored row. Each run starts empty. A control message on standard error shows the state. In my one-minute run the driver recorded 360 attempts. That count includes every outcome. Expect timings and the order of concurrent requests to vary. Ctrl+C or the command stop ends a session. Closing the input to <code>san.py</code> disables keyboard commands. The driver prints <code>no keyboard input, traffic continues</code> and keeps sending requests until the scheduled end unless you interrupt the driver with Ctrl+C.</p>
<p>The other two commands create a blank plan and check it. Expect RED followed by 81 missing fields and their paths. Keep the JSON keys and put your own text in each empty string. GREEN confirms presence alone. A meaningless string can pass. Ask a teammate to use the plan without asking you what you meant.</p>
<h3>Three promises</h3>
<table><tr><th>Journey</th><th>Good result</th><th>Eligible attempts</th><th>Deadline</th><th>Target</th><th>Window</th></tr>
<tr><td>Find a room</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Reserve</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Check a reservation</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Define the service level indicator (SLI) as good attempts divided by eligible attempts. Write the service level objective (SLO) and evaluation window alongside it. Choose what to do with a valid refusal, an ambiguous reply and a request that times out. Record the reason for any exclusion.</p>
<details><summary>Hint 1. What does a student actually need?</summary><p>A fast answer can be wrong. Pick a fact that can be checked independently, such as whether the confirmed reservation appears on the next read.</p></details>
<details><summary>Hint 2. How can you audit your denominator?</summary><p>Start with the caller's log. Count attempts before filtering responses. Compare against the server log to find calls that never reached it.</p></details>
<h3>Predict the opening rush</h3>
<table><tr><th>Period</th><th>Active users U</th><th>Calls per user C</th><th>Seconds T</th><th>Calls/s</th><th>Tested capacity</th><th>Spare capacity</th></tr>
<tr><td>Quiet</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Opening</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Peak</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Rate = U × C ÷ T. Spare capacity = sustainable calls per second minus predicted rate. Count retries separately if C excludes them. State the source of each assumption and how short a burst your average might conceal. Measure capacity at the point where all three promises still hold.</p>
<p>For the practice service, start with a one-minute baseline. The driver schedules four lists per second, a booking for every fourth list and one status check each second. Distinguish offered work from completed work. You can vary the rates in a private copy of the driver. Record the exact change.</p>
<pre><code class="language-text">python3 san.py --minutes 1 &gt; baseline.csv</code></pre>
<p>The dashboard can be a spreadsheet. Include the minute, journey, number of good and eligible attempts, missing results and alert state. Write down the data source, clock and refresh interval. Test whether a missing minute is visible.</p>
<h3>Five blank runbooks</h3>
<table><tr><th>Case</th><th>Signal</th><th>Owner</th><th>First action</th><th>Stop condition</th><th>Recovery</th><th>Verification</th></tr>
<tr><td>Primary unavailable</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Exposed key</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Cache unavailable</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Canary regression</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Migration delay</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>A runbook is a procedure someone else can follow under pressure. Include the scope of the action, the authority it requires and the route to escalate. Ask the reviewer to point to the first step that could make the situation worse.</p>
<table><tr><th>Check</th><th>Owner</th><th>When</th><th>Evidence or gap</th></tr>
<tr><td>Backup copy</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Isolated restore</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Data inventory</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Access review</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Retention</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Deletion test</td><td>___</td><td>___</td><td>___
</td></tr></table><h3>Before you start</h3>
<p>Check the backup source, age, access, restore destination, validation and owner. In the practice session snapshot copies booking rows in memory and verify restores them into a separate temporary store. Record the result and the limitations. Nothing survives shutdown.</p>
<p>For personal data, inventory fields and copies, define access and retention, then test deletion with a synthetic record. Inspect logs and exports. If a control is missing, document the gap, owner and next test. Never put a real key or student identifier in the evidence.</p>
<p>Submit the plan, baseline, dashboard and a dated review. Re-run the structure check after any revision. Keep a copy of the plan from before the experiment.</p>
<h3>Practice files</h3>
<p>The code below provides the fixture and tools. The operator's work is yours.</p>
<p>${files}</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-2-chay-tai">Next lesson</a> puts the plan under load.</p>
</div>
<div class="ml-vi">
<h2>13.1 — Chuẩn bị: SLO, bảng theo dõi, runbook và kế hoạch năng lực cho ngày mở đăng ký</h2>
<p class="lead">Tám giờ sáng, khoa mở lịch đăng ký phòng. Một bạn thấy phòng còn trống, bấm đặt rồi mở lại để kiểm tra. Nếu một trong ba bước ấy hỏng, bạn trực sẽ nhận ra bước nào trước? Việc đầu tiên của bạn là chuẩn bị đủ bằng chứng để người trực trả lời được trước khi điện thoại reo.</p>
<p>Đây là dự án bạn tự làm. Mình đưa bãi tập, mẫu trống, gợi ý theo nấc và cách tự kiểm. Bạn tự viết kế hoạch, chọn ngưỡng và chịu trách nhiệm về quyết định của mình. Chương này không có lời giải đầy đủ hay mã làm sẵn cho LabFlow. Chưa có LabFlow thì bạn vẫn làm trọn bốn bài trên bãi tập, nhớ ghi rõ giới hạn của nó.</p>
<h3>Chọn nơi làm</h3>
<p>Dùng bản riêng với sinh viên và phòng giả. Nếu có LabFlow, hãy xác định đường gọi, kho dữ liệu, người phụ trách và đường phục hồi thực tế. Với bãi tập, dùng Python 3 trên Linux hoặc macOS và Node từ 22.13 có SQLite đi kèm. Chép ba tệp cuối bài vào cùng thư mục. Bạn không cần cài thêm gói.</p>
<pre><code class="language-text">python3 san.py --probe
python3 du-muc.py --template &gt; plan.json
python3 du-muc.py plan.json</code></pre>
<p>Lệnh đầu mở tiến trình con trên một cổng ngẫu nhiên ở 127.0.0.1, thử ba lượt rồi thoát. Bạn cần thấy list 200, book 201, check 200 và một dòng đã lưu. Mỗi lần chạy bắt đầu từ kho trống. Thông tin điều khiển in ra luồng lỗi chuẩn. Lần chạy một phút của mình ghi 360 lượt, tính cả lượt hỏng. Thời gian và thứ tự các yêu cầu đồng thời có thể khác trên máy bạn. Gõ stop hoặc nhấn Ctrl+C để dừng. Nếu đóng đầu vào của <code>san.py</code>, bạn không gõ lệnh được nữa. Bạn sẽ thấy dòng <code>no keyboard input, traffic continues</code>. Chương trình vẫn tạo tải đến hết thời gian đã chọn, trừ khi bạn ngắt nó bằng Ctrl+C.</p>
<p>Hai lệnh sau tạo kế hoạch trống rồi kiểm. Bạn sẽ thấy RED, số 81 và danh sách đường dẫn tới từng trường còn thiếu. Giữ tên trường JSON, điền nội dung vào từng chuỗi trống. GREEN chỉ xác nhận đã có chữ. Một câu vô nghĩa vẫn qua được. Hãy nhờ một bạn dùng kế hoạch mà không hỏi lại bạn định nói gì.</p>
<h3>Ba lời hứa với sinh viên</h3>
<table><tr><th>Hành trình</th><th>Kết quả tốt</th><th>Lượt tính vào mẫu</th><th>Hạn chờ</th><th>Mục tiêu</th><th>Cửa sổ</th></tr>
<tr><td>Tìm phòng</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Đặt phòng</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Kiểm tra lượt đặt</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Chỉ số mức dịch vụ (SLI) bằng số lượt tốt chia cho số lượt đủ điều kiện. Ghi mục tiêu mức dịch vụ (SLO) và cửa sổ đánh giá bên cạnh. Chọn cách tính khi phòng đã hết thật, khi câu trả lời mơ hồ và khi hết hạn chờ. Nếu loại lượt nào, ghi lý do.</p>
<details><summary>Gợi ý 1. Sinh viên cần biết gì?</summary><p>Trả nhanh vẫn có thể sai. Chọn một điều kiểm được độc lập, chẳng hạn lượt đặt đã xác nhận có xuất hiện khi đọc lại không.</p></details>
<details><summary>Gợi ý 2. Làm sao kiểm mẫu số?</summary><p>Bắt đầu từ nhật ký bên gọi. Đếm lượt trước khi lọc câu trả lời. So với nhật ký máy chủ để tìm lượt chưa tới nơi.</p></details>
<h3>Dự báo buổi mở lịch</h3>
<table><tr><th>Giai đoạn</th><th>Người hoạt động U</th><th>Lượt mỗi người C</th><th>Số giây T</th><th>Lượt/giây</th><th>Năng lực đã thử</th><th>Phần dư</th></tr>
<tr><td>Vắng</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Mở lịch</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Đỉnh</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Tốc độ tới bằng U × C ÷ T. Phần dư bằng sức phục vụ bền vững mỗi giây trừ tốc độ dự báo. Nếu C chưa tính lượt thử lại thì cộng riêng. Ghi nguồn từng giả định và khoảng dồn ngắn mà số trung bình dễ che mất. Đo sức phục vụ ở mức cả ba lời hứa vẫn giữ được.</p>
<p>Với bãi tập, đo đường nền một phút. Chương trình lên lịch bốn lượt xem mỗi giây, cứ bốn lượt xem có một lượt đặt và mỗi giây có một lượt kiểm tra. Tách lượng định gửi khỏi lượng hoàn tất. Bạn có thể đổi tốc độ trong bản riêng của chương trình tạo tải. Ghi lại đã đổi gì.</p>
<pre><code class="language-text">python3 san.py --minutes 1 &gt; baseline.csv</code></pre>
<p>Bảng theo dõi có thể là bảng tính. Ghi phút, hành trình, số lượt tốt, tổng lượt, số kết quả thiếu và trạng thái cảnh báo. Ghi nguồn dữ liệu, đồng hồ và chu kỳ cập nhật. Thử bỏ một phút để xem bảng có báo thiếu không.</p>
<h3>Năm khung runbook để trống</h3>
<table><tr><th>Tình huống</th><th>Tín hiệu</th><th>Người trực</th><th>Việc đầu tiên</th><th>Điều kiện dừng</th><th>Phục hồi</th><th>Kiểm lại</th></tr>
<tr><td>Mất máy chính</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Lộ khoá</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Mất bộ đệm</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Canary xấu đi</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Migration chậm</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Runbook là hướng dẫn để người khác làm được khi đang chịu áp lực. Ghi phạm vi thao tác, quyền cần có và nơi nhờ hỗ trợ. Nhờ người đọc chỉ ra bước đầu tiên có thể làm tình hình xấu thêm.</p>
<h3>Kiểm trước khi bắt đầu</h3>
<table><tr><th>Việc kiểm</th><th>Người phụ trách</th><th>Thời điểm</th><th>Bằng chứng hoặc chỗ thiếu</th></tr>
<tr><td>Bản sao lưu</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Phục hồi riêng</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Danh mục dữ liệu</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Quyền truy cập</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Thời hạn giữ</td><td>___</td><td>___</td><td>___</td></tr>
<tr><td>Thử xoá</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Với sao lưu, kiểm nguồn, tuổi bản sao, quyền truy cập, nơi phục hồi, phép xác minh và người phụ trách. Trong bãi tập, lệnh snapshot chép các dòng đặt phòng vào bộ nhớ. Lệnh verify phục hồi vào kho tạm riêng. Ghi kết quả và giới hạn. Thoát chương trình là mất cả hai.</p>
<p>Với dữ liệu cá nhân, liệt kê trường và bản sao, xác định quyền xem, thời hạn giữ rồi thử xoá một bản ghi giả. Xem cả nhật ký và tệp xuất. Nếu thiếu biện pháp nào, ghi rõ chỗ thiếu, người phụ trách và lần kiểm tới. Tránh đưa khoá thật hay mã sinh viên thật vào hồ sơ.</p>
<p>Nộp kế hoạch, đường nền, bảng theo dõi và nhận xét có ngày. Chạy lại phép kiểm đủ mục khi sửa. Giữ một bản kế hoạch từ trước lúc thử.</p>
<h3>Ba tệp cho bãi tập</h3>
<p>Mã dưới đây chỉ dựng môi trường và công cụ. Phần vận hành do bạn tự làm.</p>
<p>${files}</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-2-chay-tai">Bài kế tiếp</a> sẽ đưa kế hoạch vào giờ cao điểm.</p>
</div>
`,
};
