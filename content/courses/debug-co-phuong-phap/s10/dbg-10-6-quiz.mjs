/**
 * 10.6 — Kiểm tra Chương 10 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 10.1–10.5
 * (Node 22 + CDP, Spring Boot 4.1 + JDI, PostgreSQL 16, pino 9, nginx 1.27, Docker Compose). Phân bố đáp án: A2 B3 C2 D3.
 */
export default {
  title: '10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10',
  slug: 'dbg-10-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: breakpoint vào tiến trình Node đang phục vụ, Suspend All và Suspend Thread của IntelliJ, BEGIN READ WRITE vượt default_transaction_read_only, AND/OR thiếu ngoặc bị bắt nhờ đếm trước, recreate container xoá log, log DTO Java lộ mật khẩu, log debug tạm thời cho một người dùng, chia nhóm cờ bằng băm ổn định, canary 1,65% tổng thể nhưng 33% theo phiên bản, rollback mã mà để nguyên cờ (Knight Capital), histogram của app không thấy event loop bị chặn.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from runs in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain why a breakpoint on a server is an outage, in Node and in Java.</li>
<li>I can investigate with read-only access, and change data with a procedure that catches mistakes.</li>
<li>I take evidence before restarting, and I know what a recreate destroys.</li>
<li>I can add a temporary, scoped, safe debug log and remove it afterwards.</li>
<li>I know which lever to pull — flag, traffic, rollback — and what each one undoes.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các lần chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được vì sao breakpoint trên server là một sự cố, ở Node lẫn Java.</li>
<li>Tôi điều tra được bằng quyền chỉ đọc, và sửa dữ liệu theo một quy trình bắt được sai sót.</li>
<li>Tôi lấy bằng chứng trước khi restart, và biết recreate phá huỷ những gì.</li>
<li>Tôi thêm được một log debug tạm thời, giới hạn phạm vi, an toàn, và gỡ nó đi sau đó.</li>
<li>Tôi biết kéo cần gạt nào — cờ, lưu lượng, rollback — và mỗi cái gỡ được gì.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A single Node process pauses at a breakpoint for five seconds. What happens to a health request during that pause?|||Một tiến trình Node dừng ở breakpoint năm giây. Request health trong lúc dừng sẽ ra sao?',
        options: [
          'It runs normally because the route differs|||Request chạy bình thường vì khác route',
          'It moves to another worker automatically|||Request tự chuyển sang worker khác',
          'It waits for the JavaScript thread to resume|||Request chờ thread JavaScript chạy tiếp',
          'It receives a 503 from the HTTP server|||Request nhận 503 từ HTTP server',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 10.1: 9/9 users including /health gave up after 3 s; after Continue the breakpoint stopped four more times on other users\' requests. A load balancer would mark the instance dead.|||VI: Bài 10.1: 9/9 người dùng kể cả /health bỏ cuộc sau 3 s; sau Continue, breakpoint dừng thêm bốn lần ở request của người khác. Load balancer sẽ đánh dấu instance đã chết.',
      },
      {
        question: 'A remote JVM breakpoint is configured with Suspend: All. What stops when it fires?|||Breakpoint JVM từ xa đặt Suspend: All. Khi chạm breakpoint, phần nào dừng?',
        options: [
          'All JVM threads, including other requests|||Mọi thread JVM, kể cả request khác',
          'Only the thread that hit the breakpoint|||Chỉ thread chạm breakpoint',
          'Only threads serving the same controller|||Chỉ thread phục vụ cùng controller',
          'Only threads waiting for a database lock|||Chỉ thread đang chờ khoá CSDL',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 10.1: Suspend All froze 36/36 threads; even the separate management port timed out. Suspend Thread kept /actuator/health alive but every user reaching the same line still stopped.|||VI: Bài 10.1: Suspend All treo 36/36 luồng; cả cổng quản trị riêng cũng hết giờ chờ. Suspend Thread giữ /actuator/health sống nhưng mọi người dùng chạm cùng dòng đó vẫn dừng.',
      },
      {
        question: 'The role has only pg_read_all_data and default_transaction_read_only = on. After BEGIN READ WRITE, what prevents UPDATE?|||Vai trò chỉ có pg_read_all_data và default_transaction_read_only = on. Sau BEGIN READ WRITE, điều gì ngăn UPDATE?',
        options: [
          'The default transaction mode blocks writes|||Chế độ giao dịch mặc định chặn ghi',
          'The explicit transaction allows every write|||Giao dịch tường minh cho phép mọi lệnh ghi',
          'The statement timeout blocks the update|||Timeout của câu lệnh chặn UPDATE',
          'The role lacks UPDATE privileges|||Vai trò thiếu quyền UPDATE',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 10.1: BEGIN READ WRITE overrides the read-only default (a seat belt); the permission is the lock — "permission denied for table dat_lich".|||VI: Bài 10.1: BEGIN READ WRITE ghi đè mặc định chỉ đọc (dây an toàn); quyền mới là ổ khoá — "permission denied for table dat_lich".',
      },
      {
        question: 'Ticket: cancel 20 bookings of room 3 on the 25th and 26th. You count with "WHERE phong_id = 3 AND ngay = \'2026-11-25\' OR ngay = \'2026-11-26\'" and get 210. What is the right next step?|||Ticket: huỷ 20 lượt đặt của phòng 3 ngày 25 và 26. Bạn đếm bằng "WHERE phong_id = 3 AND ngay = \'2026-11-25\' OR ngay = \'2026-11-26\'" và ra 210. Bước tiếp theo đúng là gì?',
        options: [
          'Run the update using the original filter|||Chạy update với bộ lọc ban đầu',
          'Group the dates with IN and count again|||Gom các ngày bằng IN rồi đếm lại',
          'Limit the update to the first 20 matches|||Giới hạn update ở 20 hàng khớp đầu tiên',
          'Restore the database before changing the filter|||Khôi phục CSDL trước khi sửa bộ lọc',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The count is there to disagree with the ticket. The WHERE meant "(room 3 on the 25th) or (any room on the 26th)". With IN it is 20; back up those rows, UPDATE … RETURNING, verify, second reader, COMMIT.|||VI: Phép đếm có mặt để bất đồng với ticket. Mệnh đề WHERE nghĩa là "(phòng 3 ngày 25) hoặc (mọi phòng ngày 26)". Dùng IN thì ra 20; sao lưu đúng những dòng đó, UPDATE … RETURNING, kiểm, người thứ hai đọc, COMMIT.',
      },
      {
        question: 'With local container logs and no external collector, what does docker compose logs show after force-recreate removes the old container?|||Với log cục bộ và không có bộ thu ngoài, docker compose logs hiện gì sau khi force-recreate gỡ container cũ?',
        options: [
          'Logs from both container generations|||Log của cả hai đời container',
          'Only errors from the old container|||Chỉ lỗi của container cũ',
          'Logs from the replacement container|||Log của container thay thế',
          'All service logs from the past day|||Mọi log của service trong ngày qua',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 10.1: zero of the five requests remained; only the file saved beforehand had "học kỳ không hợp lệ: HK0". One minute of evidence first: logs, docker inspect, a diagnostic report or thread dump.|||VI: Bài 10.1: không còn request nào trong năm request; chỉ tệp lưu từ trước còn dòng "học kỳ không hợp lệ: HK0". Một phút bằng chứng trước: log, docker inspect, báo cáo chẩn đoán hoặc thread dump.',
      },
      {
        question: 'A Java record with default toString holds email and password. What does parameterized SLF4J logging of the record expose?|||Java record dùng toString mặc định chứa email và mật khẩu. Ghi log record qua tham số SLF4J làm lộ gì?',
        options: [
          'The record class name without values|||Tên lớp record không kèm giá trị',
          'The email and password in plain text|||Email và mật khẩu dạng văn bản rõ',
          'The email with a masked password|||Email với mật khẩu được che',
          'A hash of the serialized record|||Mã băm của record đã tuần tự hoá',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 10.2: "body=DangNhap[email=…, matKhau=An@2005-fpt]". Log chosen fields with addKeyValue (email_hash, co_mat_khau), never the DTO; add redaction as a safety net.|||VI: Bài 10.2: "body=DangNhap[email=…, matKhau=An@2005-fpt]". Log các trường đã chọn bằng addKeyValue (email_hash, co_mat_khau), đừng log DTO; thêm redact làm lưới an toàn.',
      },
      {
        question: 'A user reports an incorrect fee. The service supports scoped logging. What is the safest next diagnostic step?|||Người dùng báo phí sai. Service hỗ trợ log theo phạm vi. Bước chẩn đoán an toàn nhất là gì?',
        options: [
          'Set the entire application to DEBUG for a day|||Đặt toàn ứng dụng ở mức DEBUG cả ngày',
          'Pause the shared service at a breakpoint|||Dừng service dùng chung ở breakpoint',
          'Ask the user to send their full session data|||Nhờ người dùng gửi toàn bộ dữ liệu phiên',
          'Enable brief targeted logging with an audit trail|||Bật log có thời hạn cho một người và ghi vết',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 10.2: the scoped debug line showed khoa "K20-CLC", giamPhanTram 0 (Number("20-CLC") = NaN); other users got no debug lines and it switched itself off after 20 s.|||VI: Bài 10.2: dòng debug giới hạn phạm vi cho thấy khoa "K20-CLC", giamPhanTram 0 (Number("20-CLC") = NaN); người khác không có dòng debug nào và nó tự tắt sau 20 s.',
      },
      {
        question: 'A canary gets 5% of traffic. The dashboard shows 1.65% errors overall, below the 2% alert. What should you look at?|||Canary nhận 5% lưu lượng. Bảng theo dõi cho thấy tổng thể 1,65% lỗi, dưới ngưỡng cảnh báo 2%. Bạn nên nhìn vào đâu?',
        options: [
          'The error rate broken down by version|||Tỉ lệ lỗi tách theo phiên bản',
          'The average error rate across all versions|||Tỉ lệ lỗi trung bình của mọi phiên bản',
          'The database CPU usage during the rollout|||Mức dùng CPU của CSDL lúc triển khai',
          'The overall error rate from yesterday|||Tỉ lệ lỗi chung của hôm qua',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 10.3: 2.3.1 had 0% errors, 2.4.0 had 33%. A canary is a comparison between groups at the same time; every response must say which version produced it.|||VI: Bài 10.3: 2.3.1 có 0% lỗi, 2.4.0 có 33%. Canary là phép so giữa các nhóm cùng lúc; mọi response phải nói rõ phiên bản nào tạo ra nó.',
      },
      {
        question: 'A team rolls back to a version where the same enabled flag selects a legacy path. What happens across the fleet?|||Nhóm quay về bản mà cùng cờ đang bật kích hoạt nhánh cũ. Điều gì xảy ra trên các server?',
        options: [
          'The rollback automatically disables the flag|||Rollback tự tắt cờ tính năng',
          'Only the canary can run the old code|||Chỉ bản canary chạy được mã cũ',
          'The flag has no effect on the old release|||Cờ không ảnh hưởng bản cũ',
          'Every server can run the legacy path|||Mọi server có thể chạy nhánh cũ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 10.3: after the code rollback all 8 machines sent 10 million child orders; only switching the flag off stopped it. A rollback undoes code, not flags or data.|||VI: Bài 10.3: sau khi rollback mã, cả 8 máy gửi 10 triệu lệnh con; chỉ tắt cờ mới dừng được. Rollback gỡ mã, không gỡ cờ hay dữ liệu.',
      },
      {
        question: 'nginx shows 822 of 8,564 /phong requests slower than 250 ms, but the app\'s own histogram says all of them finished under 250 ms. nodejs_eventloop_lag_p99_ms is 184. What is the most likely explanation?|||nginx cho thấy 822 trên 8.564 request /phong chậm hơn 250 ms, nhưng histogram của chính ứng dụng nói tất cả xong dưới 250 ms. nodejs_eventloop_lag_p99_ms là 184. Giải thích khả dĩ nhất là gì?',
        options: [
          'Nginx adds a fixed delay to every response|||Nginx thêm độ trễ cố định cho mọi phản hồi',
          'Requests queue before the handler timer starts|||Request chờ trước khi bộ đo của handler bắt đầu',
          'The network drops every slow request|||Mạng bỏ mọi request chậm',
          'The histogram includes only failed requests|||Histogram chỉ tính request lỗi',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 10.5: pbkdf2Sync for every calendar event blocked the only JavaScript thread, so every route on the instance waited. Measure latency at the edge and watch event-loop lag.|||VI: Bài 10.5: pbkdf2Sync cho mỗi sự kiện lịch chặn luồng JavaScript duy nhất, nên mọi route trên instance đó phải chờ. Đo độ trễ ở rìa và theo dõi event loop lag.',
      },
    ],
  },
};
