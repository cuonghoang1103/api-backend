/**
 * 17.4 — Kiểm tra Chương 17 (soạn 24/11/2026, agent lgz). 10 câu tình huống kiểu phỏng vấn; số liệu từ output thật OUT['s17/tra-loi'] và các đoạn log của 17.2.
 * Phân bố đáp án: A ×2 (3, 8) · B ×3 (1, 5, 10) · C ×3 (2, 6, 9) · D ×2 (4, 7).
 */
export default {
  title: '17.4 — Chapter 17 quiz|||17.4 — Kiểm tra Chương 17',
  slug: 'log-17-4-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu tình huống kiểu phỏng vấn: bước đầu tiên khi web lỗi, đọc 502/504, lần thành công sau chuỗi thất bại, vì sao khởi động lại không cứu lỗi cấu hình, deadlock, MDC qua luồng, dữ liệu cá nhân trên query string, câu nói làm mất điểm, chọn chứng chỉ, và viết dòng CV.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 17 · Quiz</span>
<h2>Interviews and career</h2>
<p class="lead">Ten interview-style situations. For each one, pick the answer a senior engineer would be happy to hear — the one that names evidence and a next step.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can answer with the frame hypothesis → source → command → evidence/action.</li>
<li>I did the eight rounds of lesson 17.2 out loud with a timer.</li>
<li>I know which certification fits which path, and that a backend OJT needs none.</li>
<li>I have at least one CV line with a real number from my own lab.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 17 · Kiểm tra</span>
<h2>Phỏng vấn và nghề nghiệp</h2>
<p class="lead">Mười tình huống kiểu phỏng vấn. Với mỗi câu, chọn đáp án mà một kỹ sư senior nghe sẽ hài lòng — đáp án gọi tên bằng chứng và bước tiếp theo.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi trả lời được theo khung giả thuyết → nguồn → lệnh → bằng chứng/hành động.</li>
<li>Tôi đã làm tám vòng của bài 17.2 thành tiếng, có bấm giờ.</li>
<li>Tôi biết chứng chỉ nào hợp con đường nào, và OJT backend thì không cần cái nào.</li>
<li>Tôi có ít nhất một dòng CV chứa con số thật từ lab của chính mình.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'Which first step measures the start and scale of a reported HTTP server error spike?|||Bước đầu nào đo thời điểm bắt đầu và quy mô đợt tăng lỗi HTTP phía server?',
        options: [
          'Restart the application server and check the next request|||Khởi động lại server ứng dụng rồi kiểm tra request kế',
          'Count 5xx responses by time window in the access log|||Đếm phản hồi 5xx theo khoảng thời gian',
          'Enable debug logging everywhere and wait for another error|||Bật debug log khắp nơi rồi chờ lỗi tiếp theo',
          'Ask the database team about their most recent change|||Hỏi nhóm DB về thay đổi gần nhất',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Size and start time come first — they tell you whether it is one endpoint or everything, and which window to read in other logs. In 17.1: 137 errors, all in the 14:00 hour, 80×502 + 57×504. Restarting first destroys evidence; DEBUG everywhere costs and leaks.|||VI: Quy mô và thời điểm bắt đầu đi trước — chúng cho biết lỗi ở một endpoint hay toàn bộ, và cần đọc khung giờ nào ở các log khác. Ở 17.1: 137 lỗi, đều trong giờ 14, 80×502 + 57×504. Khởi động lại trước tiên là huỷ bằng chứng; bật DEBUG khắp nơi vừa tốn vừa lộ dữ liệu.',
      },
      {
        question: 'An access log shows a 504 with rt=5.000 urt=5.000, and error.log says "upstream timed out (110)". What is the best reading?|||Access log có một 504 với rt=5.000 urt=5.000, error.log ghi "upstream timed out (110)". Cách đọc đúng nhất?',
        options: [
          'The upstream refused the connection immediately|||Upstream từ chối kết nối ngay',
          'The client closed the connection before the reply|||Client đóng kết nối trước khi có phản hồi',
          'The upstream missed the proxy timeout|||Upstream phản hồi quá hạn chờ của proxy',
          'The proxy rejected the request due to a rate limit|||Proxy từ chối request do giới hạn tốc độ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: rt equal to the timeout plus "upstream timed out" = slow upstream (504). "Connection refused (111)" would be a dead app (502); a client closing early is nginx\'s 499. Raising the timeout hides the 504 but not the slowness.|||VI: rt bằng đúng ngưỡng timeout cộng "upstream timed out" = upstream chậm (504). "Connection refused (111)" mới là app chết (502); máy khách đóng sớm là mã 499 của nginx. Tăng timeout làm mất 504 nhưng không hết chậm.',
      },
      {
        question: 'In a lab, one IP fails 15 logins across multiple names, then succeeds with demo_user. What should you investigate first?|||Trong lab, một IP đăng nhập lỗi 15 lần với nhiều tên rồi thành công bằng demo_user. Nên điều tra gì trước?',
        options: [
          'Investigate possible compromise of the successful login|||Điều tra khả năng tài khoản bị chiếm',
          'Treat the failures as unrelated background traffic|||Coi các lỗi là lưu lượng nền không liên quan',
          'Assume the user mistyped their own password|||Giả định người dùng gõ sai mật khẩu của mình',
          'Wait for a packet capture before investigating the login|||Chờ bản bắt gói trước khi điều tra lượt đăng nhập',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The successful login following a burst of failures warrants checking the session and subsequent activity. The sequence alone does not prove who logged in.|||Đăng nhập thành công sau một loạt lỗi cần kiểm tra phiên và hoạt động sau đó. Chuỗi này chưa đủ xác định ai đã đăng nhập.',
      },
      {
        question: 'A container exits with code 1, OOMKilled=false, RestartCount=3, last log line "FATAL: missing environment variable DB_URL". The team wants to raise the restart limit to 10. Your answer?|||Một container thoát mã 1, OOMKilled=false, RestartCount=3, dòng log cuối "FATAL: thiếu biến môi trường DB_URL". Nhóm muốn nâng giới hạn khởi động lại lên 10. Bạn trả lời?',
        options: [
          'Increase retries to cover a temporary network failure|||Tăng số lần thử để vượt lỗi mạng tạm thời',
          'Increase memory to prevent the next restart|||Tăng bộ nhớ để tránh lần khởi động lại tới',
          'Change the log driver to capture more output|||Đổi driver log để ghi thêm đầu ra',
          'Provide DB_URL and validate it before deployment|||Cấp DB_URL và kiểm tra trước khi triển khai',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Exit 1 with the app\'s own FATAL message is a deliberate exit; it will fail identically every time. Memory would show exit 137 with OOMKilled=true.|||VI: Mã 1 kèm thông điệp FATAL của chính app là thoát có chủ đích; lần nào cũng hỏng y như vậy. Thiếu RAM thì sẽ thấy mã 137 với OOMKilled=true.',
      },
      {
        question: 'Two PostgreSQL transactions lock the same two accounts in opposite orders. How do you prevent this deadlock pattern?|||Hai transaction PostgreSQL khoá cùng hai tài khoản theo thứ tự ngược nhau. Ngăn kiểu deadlock này thế nào?',
        options: [
          'Increase the number of available database connections|||Tăng số kết nối database sẵn có',
          'Lock accounts in a consistent order|||Khoá tài khoản theo thứ tự nhất quán',
          'Give each transaction a longer lock wait timeout|||Cho mỗi transaction chờ khoá lâu hơn',
          'Disable logging for lock waits in PostgreSQL|||Tắt ghi log chờ khoá trong PostgreSQL',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: A deadlock is an ordering problem, not a capacity one. PostgreSQL aborts one victim; consistent lock order removes the cycle and a retry covers the rare remaining case.|||VI: Deadlock là lỗi thứ tự, không phải thiếu tài nguyên. PostgreSQL huỷ một nạn nhân; khoá theo thứ tự thống nhất xoá vòng chờ, còn thử lại lo phần hiếm gặp còn sót.',
      },
      {
        question: 'In a Spring app, the controller\'s log line has requestId but the line written by an @Async mail sender does not. Why, and what fixes it?|||Trong app Spring, dòng log của controller có requestId nhưng dòng do bộ gửi mail @Async ghi thì không. Vì sao, sửa thế nào?',
        options: [
          'The JSON encoder drops fields, so switch to plain text|||Encoder JSON bỏ trường nên chuyển sang văn bản thuần',
          'The mail sender logs at DEBUG, so raise its level|||Bên gửi mail ghi DEBUG nên tăng mức log',
          'MDC is thread-local, so propagate it to the executor|||MDC riêng từng thread nên cần truyền sang executor',
          'SLF4J lacks request IDs, so replace the logging API|||SLF4J thiếu request ID nên thay API ghi log',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: In 17.2 round 6 both lines share req-c0ffee01 across http-nio-8080-exec-1 and mail-1 precisely because the executor copies the MDC.|||VI: Ở vòng 6 của 17.2, hai dòng có chung req-c0ffee01 qua luồng http-nio-8080-exec-1 và mail-1 chính vì executor đã chép MDC sang.',
      },
      {
        question: 'An app masks email in its own logs but accepts POST /confirm?email=demo@example.org. What privacy risk remains?|||App che email trong log riêng nhưng nhận POST /confirm?email=demo@example.org. Còn rủi ro riêng tư nào?',
        options: [
          'The application’s masking also covers all proxy logs|||App che dữ liệu thì mọi log proxy cũng được che',
          'HTTPS hides the query string from the receiving proxy|||HTTPS che query string với cả proxy nhận request',
          'Database encryption protects the address in the URL|||Mã hoá DB bảo vệ địa chỉ trong URL',
          'The query string can expose the address in access logs|||Query string có thể làm lộ địa chỉ trong access log',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: HTTPS protects the URL on the wire, but the server, proxies and the browser still record it in clear. Secrets and personal data do not belong in URLs.|||VI: HTTPS bảo vệ URL trên đường truyền, nhưng máy chủ, proxy và trình duyệt vẫn ghi lại nó ở dạng rõ. Bí mật và dữ liệu cá nhân không thuộc về URL.',
      },
      {
        question: 'Which answer to "what is event ID for a failed Windows logon?" sounds best when you are not 100 % sure?|||Khi không chắc 100 %, câu trả lời nào cho "mã sự kiện đăng nhập Windows thất bại là gì?" nghe tốt nhất?',
        options: [
          'I think it is 4625 and would verify it in Security|||Mình nghĩ là 4625 và sẽ kiểm tra trong Security',
          'I am certain it is 4624 because that covers logons|||Mình chắc là 4624 vì mã đó ghi đăng nhập',
          'I would check only the Application log for failures|||Mình sẽ chỉ xem log Application để tìm lỗi',
          'I think Windows records only successful logons|||Mình nghĩ Windows chỉ ghi đăng nhập thành công',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Honest confidence plus a way to verify plus the next fields to read is what interviewers want. 4624 is a success; guessing confidently and wrongly loses more than saying "I believe".|||VI: Tự tin vừa phải + cách kiểm lại + các trường cần đọc tiếp là điều người phỏng vấn muốn nghe. 4624 là thành công; đoán chắc nịch mà sai mất điểm hơn nói "em nghĩ là".',
      },
      {
        question: 'How can a junior backend applicant demonstrate practical log analysis without paying for an exam?|||Ứng viên backend mới vào nghề thể hiện kỹ năng phân tích log thực tế thế nào mà không cần trả phí thi?',
        options: [
          'Choose the newest certification based on its release date|||Chọn chứng chỉ mới nhất dựa vào ngày phát hành',
          'List every logging platform mentioned in job listings|||Liệt kê mọi nền tảng log xuất hiện trong tin tuyển dụng',
          'Build a project with structured logs and an incident report|||Làm dự án có log cấu trúc và báo cáo sự cố',
          'Study exam questions without building a practice project|||Học câu hỏi thi mà không làm dự án thực hành',
        ],
        correctIndex: 2, points: 1,
        explanation: 'A reproducible project lets a reviewer inspect your evidence, reasoning and response.|||Dự án có thể chạy lại giúp người xem kiểm tra bằng chứng, lập luận và cách xử lý.',
      },
      {
        question: 'Which CV line demonstrates a specific analysis task and a deliverable?|||Dòng CV nào thể hiện công việc phân tích cụ thể và sản phẩm bàn giao?',
        options: [
          'Studied Event Viewer, Linux logs and several search tools|||Học Event Viewer, log Linux và nhiều công cụ tìm kiếm',
          'Analysed simulated SSH failures and documented the timeline|||Phân tích lỗi SSH giả lập và ghi lại dòng thời gian',
          'Completed several tutorials on logging and security|||Hoàn thành nhiều bài hướng dẫn về log và bảo mật',
          'Explored logging tools and common incident categories|||Tìm hiểu công cụ log và các nhóm sự cố thường gặp',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The line identifies both an analysis task and a concrete output that a reviewer can inspect.|||VI: Dòng này nêu cả công việc phân tích lẫn sản phẩm cụ thể để người xem kiểm tra.',
      },
    ],
  },
};
