/**
 * 12.6 — Kiểm tra Chương 12 (soạn 24/11/2026, agent lgz). 8 câu; đáp số dựa trên output thật OUT['s12/*'].
 * Phân bố đáp án: A ×2 (2, 7) · B ×2 (1, 5) · C ×2 (3, 8) · D ×2 (4, 6).
 */
export default {
  title: '12.6 — Chapter 12 quiz|||12.6 — Kiểm tra Chương 12',
  slug: 'log-12-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Tám câu: collector làm docker logs im lặng, đọc phiên theo PID, 53300, log chậm so với pg_stat_statements, cái giá của ngưỡng 0, log_statement bỏ sót khối DO, mật khẩu lọt qua câu lỗi, và state của lỗi 18456.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 12 · Quiz</span>
<h2>Database logs</h2>
<p class="lead">Eight questions built on the real output of this chapter. For each one, ask: which log line — or which missing line — answers it?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can find any PostgreSQL log with <code>pg_current_logfile()</code>.</li>
<li>My <code>log_line_prefix</code> has user, database, application and client.</li>
<li>I can read a lock wait, a deadlock and a 53300.</li>
<li>I use the slow log for "which execution" and pg_stat_statements for "which query in total".</li>
<li>I know what <code>log_statement</code> misses and what pgAudit adds.</li>
<li>I can tell SQL Server's 18456 State 5 from State 8.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 12 · Kiểm tra</span>
<h2>Log cơ sở dữ liệu</h2>
<p class="lead">Tám câu dựa trên output thật của chương này. Với mỗi câu, tự hỏi: dòng log nào — hay dòng log nào vắng mặt — trả lời được nó?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được log PostgreSQL bất kỳ bằng <code>pg_current_logfile()</code>.</li>
<li><code>log_line_prefix</code> của tôi có người dùng, CSDL, ứng dụng và máy khách.</li>
<li>Tôi đọc được một lần chờ khoá, một deadlock và một 53300.</li>
<li>Tôi dùng slow log cho "lần chạy nào" và pg_stat_statements cho "câu nào tính tổng".</li>
<li>Tôi biết <code>log_statement</code> bỏ sót gì và pgAudit thêm được gì.</li>
<li>Tôi phân biệt được State 5 và State 8 của lỗi 18456 trong SQL Server.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'PostgreSQL uses logging_collector=on and log_destination=stderr. Why does docker logs stop showing new entries after restart?|||PostgreSQL dùng logging_collector=on và log_destination=stderr. Vì sao docker logs không còn hiện mục mới sau restart?',
        options: [
          'PostgreSQL disables logging until pg_reload_conf()|||PostgreSQL tắt ghi log đến khi gọi pg_reload_conf()',
          'The collector redirects output to log files|||Collector chuyển đầu ra sang file log',
          'Docker stops reading stderr after reaching max-size|||Docker ngừng đọc stderr khi đạt max-size',
          'The collector forwards all output to journald|||Collector chuyển mọi đầu ra tới journald',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In 12.1 the last two Docker lines were the redirect LOG and HINT ("Future log output will appear in directory log"); then ls log/ showed .log and .json files. Pick one path on purpose.|||VI: Ở 12.1, hai dòng cuối Docker thấy là LOG chuyển hướng và HINT ("Future log output will appear in directory log"); sau đó ls log/ có tệp .log và .json. Hãy chọn một đường có chủ đích.',
      },
      {
        question: 'A session log shows: "connection authenticated: identity="app" … connection authorized: user=app database=shopp … FATAL: database "shopp" does not exist". What do you tell the developer?|||Log một phiên có: "connection authenticated: identity="app" … connection authorized: user=app database=shopp … FATAL: database "shopp" does not exist". Bạn nói gì với lập trình viên?',
        options: [
          'The login worked but the database name is wrong|||Đã xác thực nhưng sai tên database',
          'Authentication failed because the password is wrong|||Xác thực lỗi vì sai mật khẩu',
          'The client IP was rejected by pg_hba.conf|||IP client bị pg_hba.conf từ chối',
          'The server has no connection slots left|||Server không còn slot kết nối',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: "authenticated" means the password check passed. The client only saw "database does not exist"; the server log proves it is not a credentials problem (SQLSTATE 3D000, not 28P01).|||VI: "authenticated" nghĩa là kiểm mật khẩu đã qua. Máy khách chỉ thấy "database does not exist"; log máy chủ chứng minh không phải lỗi thông tin đăng nhập (SQLSTATE 3D000, không phải 28P01).',
      },
      {
        question: 'max_connections = 12, superuser_reserved_connections = 3, nine app sessions are open. The API gets "remaining connection slots are reserved for roles with the SUPERUSER attribute". Best first action on a real project?|||max_connections = 12, superuser_reserved_connections = 3, đang có chín phiên của ứng dụng. API nhận "remaining connection slots are reserved for roles with the SUPERUSER attribute". Việc nên làm đầu tiên ở dự án thật?',
        options: [
          'Grant the app access to reserved superuser slots|||Cấp cho app quyền dùng slot dành cho superuser',
          'Restart the database to release all connections|||Khởi động lại DB để giải phóng mọi kết nối',
          'Check total pool demand and long-held connections|||Kiểm tra tổng nhu cầu pool và kết nối bị giữ lâu',
          'Lower deadlock_timeout to release idle sessions|||Giảm deadlock_timeout để giải phóng phiên idle',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 53300 is capacity: 9 normal slots were full. Raising max_connections costs memory per process; superuser for the app is a security hole (12.3). Fix the demand side first (pool, PgBouncer, slow queries).|||VI: 53300 là chuyện năng lực: 9 chỗ thường đã đầy. Tăng max_connections tốn bộ nhớ cho mỗi tiến trình; cho ứng dụng quyền siêu người dùng là lỗ hổng bảo mật (12.3). Sửa phía nhu cầu trước (pool, PgBouncer, truy vấn chậm).',
      },
      {
        question: 'With log_min_duration_statement = 50ms, a report job ran a 15 ms query 600 times and left 0 lines in the log. pg_stat_statements shows 9016 ms total for it, versus 88 ms for the one "slow" e-mail lookup. Conclusion?|||Với log_min_duration_statement = 50ms, một job báo cáo chạy câu 15 ms 600 lần và không để lại dòng nào trong log. pg_stat_statements ghi câu đó tốn tổng 9016 ms, so với 88 ms của câu tra email "chậm" duy nhất. Kết luận?',
        options: [
          'The slowest individual query consumed the most time|||Truy vấn đơn lẻ chậm nhất tốn nhiều thời gian nhất',
          'The missing log lines prove the query never ran|||Thiếu dòng log chứng minh truy vấn chưa chạy',
          'The threshold measures cumulative time across all calls|||Ngưỡng đo thời gian cộng dồn qua mọi lượt gọi',
          'The frequent query consumed more total database time|||Truy vấn thường xuyên tốn tổng thời gian DB lớn hơn',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 12.2 step 4 — the "thousand small cuts". The log is per execution above a threshold; pg_stat_statements aggregates all executions.|||VI: Bài 12.2 bước 4 — "nghìn vết cắt nhỏ". Log là từng lần chạy vượt ngưỡng; pg_stat_statements cộng dồn mọi lần chạy.',
      },
      {
        question: 'Measured in 12.2 with pgbench: threshold -1 gave 64 960 tps; threshold 0 gave 40 874 tps and 9 + 9 MiB of log in 10 s. Which proposal follows from it?|||Đo ở 12.2 bằng pgbench: ngưỡng -1 cho 64 960 tps; ngưỡng 0 cho 40 874 tps và 9 + 9 MiB log trong 10 giây. Đề xuất nào rút ra được?',
        options: [
          'Log every statement but only in JSON format|||Ghi mọi câu lệnh nhưng chỉ ở định dạng JSON',
          'Use a realistic threshold and sample frequent queries|||Đặt ngưỡng hợp lý và lấy mẫu truy vấn',
          'Disable the collector to eliminate logging costs|||Tắt collector để bỏ chi phí ghi log',
          'Increase max_connections to offset the slowdown|||Tăng max_connections để bù tốc độ giảm',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: −37% throughput and ~150 GB/day for lines saying "0.023 ms" — plus every parameter value in the log. Sampling keeps a view of all traffic at a fraction of the cost.|||VI: −37% thông lượng và ~150 GB/ngày cho những dòng ghi "0.023 ms" — cộng mọi giá trị tham số trong log. Lấy mẫu giữ được góc nhìn toàn bộ lưu lượng với một phần nhỏ chi phí.',
      },
      {
        question: 'In the lab, a successful DO block executes a dynamic DELETE with log_statement=\'mod\'. What appears in the normal log and what could record the nested write?|||Trong lab, khối DO chạy DELETE động thành công với log_statement=\'mod\'. Log thường ghi gì và công cụ nào có thể ghi lượt ghi lồng?',
        options: [
          'A DELETE entry because mod logs every nested write|||Mục DELETE vì mod ghi mọi lượt ghi lồng nhau',
          'An ERROR entry with the entire dynamic statement|||Mục ERROR kèm toàn bộ câu lệnh động',
          'A DO entry with the expanded SQL text|||Mục DO kèm SQL đã khai triển',
          'No statement entry, but pgAudit WRITE can record it|||Không có statement, pgAudit WRITE có thể ghi',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: In 12.3 the table went from 90 to 50 rows with no log line; after enabling pgaudit.log = \'write, ddl, role\' the same pattern produced "AUDIT: SESSION,1,1,WRITE,DELETE,TABLE,public.orders_old,…".|||VI: Ở 12.3 bảng từ 90 còn 50 dòng mà log không có dòng nào; sau khi bật pgaudit.log = \'write, ddl, role\', cùng kiểu đó sinh ra "AUDIT: SESSION,1,1,WRITE,DELETE,TABLE,public.orders_old,…".',
      },
      {
        question: 'A lab ALTER ROLE statement contains a dummy password and a syntax error. With log_statement=none and log_min_error_statement=error, what can happen?|||Câu ALTER ROLE trong lab chứa mật khẩu giả và lỗi cú pháp. Với log_statement=none và log_min_error_statement=error, điều gì có thể xảy ra?',
        options: [
          'The error log can include the failed statement|||Log lỗi có thể chứa câu lệnh thất bại',
          'pgAudit always redacts the entire statement|||pgAudit luôn che toàn bộ câu lệnh',
          'log_statement=none disables all error logging|||log_statement=none tắt mọi log lỗi',
          'Only the JSON destination records syntax errors|||Chỉ đích JSON ghi lỗi cú pháp',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: log_min_error_statement can record the failed SQL text even when routine statement logging is off. Check both text and JSON destinations for sensitive values.|||VI: log_min_error_statement có thể ghi SQL bị lỗi dù tắt log câu lệnh thường. Kiểm tra dữ liệu nhạy cảm ở cả đầu ra văn bản và JSON.',
      },
      {
        question: 'SQL Server reports error 18456 with State 38 and then State 8. What do the two states mean?|||SQL Server báo lỗi 18456 với State 38 rồi State 8. Hai trạng thái này nghĩa là gì?',
        options: [
          'Login disabled, then unknown user|||Đăng nhập bị tắt, rồi không có user',
          'Wrong password, then database unavailable|||Sai mật khẩu, rồi không mở được database',
          'Database unavailable, then wrong password|||Không mở được database, rồi sai mật khẩu',
          'Server starting, then connection limit reached|||Server đang khởi động, rồi hết slot kết nối',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 12.4: State 38 = "Failed to open the explicitly specified database", State 8 = "Password did not match", State 5 = unknown login; a disabled login is a different error, 18470.|||VI: 12.4: State 38 = "Failed to open the explicitly specified database", State 8 = "Password did not match", State 5 = không có login; login bị vô hiệu hoá là một mã lỗi khác, 18470.',
      },
    ],
  },
};
