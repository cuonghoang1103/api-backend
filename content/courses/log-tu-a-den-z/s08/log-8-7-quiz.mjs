/**
 * 8.7 — Kiểm tra Chương 8 (soạn 24/11/2026, agent lgz). 10 câu; mọi đáp số dựa trên output thật OUT['s08/*'] (máy ảo lab7 + keodo).
 * Phân bố đáp án: A ×2 (4, 9) · B ×3 (1, 5, 8) · C ×3 (2, 6, 10) · D ×2 (3, 7).
 */
export default {
  title: '8.7 — Chapter 8 quiz|||8.7 — Kiểm tra Chương 8',
  slug: 'log-8-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: máy Ubuntu không có auth.log, đọc PRI, thứ tự tệp trong rsyslog.d và stop, UDP khi máy nhận đơ, Invalid user, bẫy sudo grep tự khớp, auid qua sudo, auditd bị dừng trên Ubuntu, copytruncate mất dòng, tệp đã xoá mà đĩa vẫn đầy.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 8 · Quiz</span>
<h2>/var/log, rsyslog, auth logs, auditd and logrotate</h2>
<p class="lead">Ten questions built on the real output of lab7 and keodo. For each one, ask: which program wrote this line, and can it be trusted?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I check who writes logs on a machine before I look for files.</li>
<li>I can decode a PRI and write a selector, and I know rules run in file-name order.</li>
<li>I can tell a nonexistent account from a wrong password in sshd lines, and count without matching my own commands.</li>
<li>I know what auid is and why auditd answers "which human" better than auth.log.</li>
<li>I can explain create + postrotate vs copytruncate with file descriptors.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 8 · Kiểm tra</span>
<h2>/var/log, rsyslog, log xác thực, auditd và logrotate</h2>
<p class="lead">Mười câu dựa trên output thật của lab7 và keodo. Với mỗi câu, tự hỏi: chương trình nào viết dòng này, và tin được tới đâu?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kiểm ai đang ghi log trên máy trước khi đi tìm tệp.</li>
<li>Tôi giải mã được PRI, viết được selector, và biết luật chạy theo thứ tự tên tệp.</li>
<li>Tôi phân biệt được tài khoản không tồn tại với sai mật khẩu trong dòng sshd, và đếm mà không khớp lệnh của chính mình.</li>
<li>Tôi biết auid là gì và vì sao auditd trả lời câu "con người nào" tốt hơn auth.log.</li>
<li>Tôi giải thích được create + postrotate so với copytruncate bằng mã mô tả tệp.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A minimal Ubuntu lab VM uses journald without rsyslog. Where should you look for SSH logins if /var/log/auth.log is missing?|||VM Ubuntu tối giản trong lab dùng journald không có rsyslog. Tìm đăng nhập SSH ở đâu khi thiếu /var/log/auth.log?',
        options: [
          'Assume nobody has logged in since boot|||Giả định chưa ai đăng nhập từ lúc boot',
          'Check the journal for sshd events|||Kiểm tra sự kiện sshd trong journal',
          'Assume sshd logging is disabled in its configuration|||Giả định cấu hình sshd đã tắt ghi log',
          'Check /var/log/secure as Ubuntu’s default path|||Xem /var/log/secure vì đó là đường dẫn mặc định trên Ubuntu',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: In 8.1, systemctl status rsyslog said "could not be found", yet journalctl -t sshd showed Accepted lines. After apt install rsyslog, auth.log appeared. Always check who writes logs first.|||VI: Ở Bài 8.1, systemctl status rsyslog báo "could not be found", nhưng journalctl -t sshd vẫn hiện các dòng Accepted. Cài rsyslog xong thì auth.log xuất hiện. Luôn kiểm ai đang ghi log trước.',
      },
      {
        question: 'A raw syslog packet starts with <155>. Which facility and severity is it?|||Một gói syslog thô bắt đầu bằng <155>. Đó là facility và severity nào?',
        options: [
          'auth.notice|||auth.notice',
          'daemon.err|||daemon.err',
          'local3.err|||local3.err',
          'local5.warning|||local5.warning',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: PRI = facility × 8 + severity. 155 = 19 × 8 + 3; facility 19 = local3, severity 3 = err. That was our logger -p local3.err line in 8.2.|||VI: PRI = facility × 8 + severity. 155 = 19 × 8 + 3; facility 19 = local3, severity 3 = err. Đó là dòng logger -p local3.err của ta ở Bài 8.2.',
      },
      {
        question: 'You add /etc/rsyslog.d/90-gui-di.conf with "*.* action(type="omfwd" …)". user.err lines reach the server, local3 lines do not. 30-shop.conf ends with "local3.* stop". Why?|||Bạn thêm /etc/rsyslog.d/90-gui-di.conf với "*.* action(type="omfwd" …)". Dòng user.err tới máy nhận, dòng local3 thì không. 30-shop.conf kết thúc bằng "local3.* stop". Vì sao?',
        options: [
          'The forwarding module ignores all local facilities|||Module chuyển tiếp bỏ mọi facility local',
          'The receiving server rejects local3 by default|||Server nhận mặc định từ chối local3',
          'The transport drops local3 before filtering|||Transport làm mất local3 trước khi lọc',
          'The earlier stop rule prevents forwarding local3 messages|||Quy tắc stop trước đó chặn chuyển tiếp local3',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Renaming the file to 20-gui-di.conf made the local3 line arrive. "stop" discards the message for all later rules and files.|||VI: Đổi tên thành 20-gui-di.conf thì dòng local3 tới nơi. "stop" bỏ thông điệp với mọi luật và tệp phía sau.',
      },
      {
        question: 'The log server process was frozen (kill -STOP) while 200,000 lines were sent by UDP. 217 arrived. What did the sender see?|||Tiến trình máy chủ log bị làm đơ (kill -STOP) trong lúc gửi 200.000 dòng qua UDP. Tới nơi 217 dòng. Bên gửi thấy gì?',
        options: [
          'A send report without delivery feedback|||Báo đã gửi nhưng không xác nhận đã nhận',
          'A separate error for each lost message|||Mỗi thông điệp mất có một lỗi riêng',
          'A blocked send until the receiver resumed|||Lệnh gửi bị chặn đến khi bên nhận chạy lại',
          'An automatic retry over a TCP connection|||Tự thử lại qua kết nối TCP',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Blocking is what TCP did (5.05 s instead of 0.26 s, 0 lost). UDP loses silently — use TCP with a queue, or RELP.|||VI: Bị chặn là chuyện của TCP (5.05 s thay vì 0.26 s, mất 0). UDP mất âm thầm — dùng TCP có hàng đợi, hoặc RELP.',
      },
      {
        question: 'A test log shows "Invalid user demo_db from 192.0.2.88" followed by "Failed password for invalid user demo_db". What does this indicate?|||Log thử nghiệm ghi "Invalid user demo_db from 192.0.2.88" rồi "Failed password for invalid user demo_db". Điều đó cho biết gì?',
        options: [
          'The account exists but is temporarily locked|||Tài khoản tồn tại nhưng bị khoá tạm thời',
          'The SSH server does not recognise that account|||Server SSH không nhận diện tài khoản đó',
          'The database rejected a connection from that host|||Database từ chối kết nối từ host đó',
          'The password was accepted but the key was missing|||Mật khẩu được chấp nhận nhưng thiếu khoá',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: sshd still asks for a password for nonexistent names so the attacker cannot tell real names from fake ones. "Failed password for root" (no "invalid user") means the account exists.|||VI: sshd vẫn hỏi mật khẩu cho tên không tồn tại để kẻ dò không phân biệt được tên thật với tên giả. "Failed password for root" (không có "invalid user") nghĩa là tài khoản có thật.',
      },
      {
        question: 'Running "sudo grep -c \'Failed password\' /var/log/auth.log" three times gives 196, 197, 198 with no attack going on. Why?|||Chạy "sudo grep -c \'Failed password\' /var/log/auth.log" ba lần ra 196, 197, 198 trong khi không có tấn công nào. Vì sao?',
        options: [
          'grep estimates the count when the file is large|||grep ước lượng số đếm khi file lớn',
          'rsyslog flushes exactly one old line per search|||rsyslog ghi đúng một dòng cũ mỗi lần tìm',
          'sudo logs the command containing the search text itself|||sudo ghi lệnh có chứa chính chuỗi tìm kiếm',
          'The SSH server records a login failure for every read|||Server SSH ghi lỗi đăng nhập mỗi lần đọc',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: sudo records the command line, including the search phrase itself. Restrict the count to entries written by sshd.|||VI: sudo ghi cả dòng lệnh, bao gồm chính cụm đang tìm. Chỉ đếm những dòng do sshd ghi.',
      },
      {
        question: 'Which audit field identifies the original login user after sudo changes the effective user to root?|||Trường audit nào nhận diện người đăng nhập ban đầu sau khi sudo đổi người dùng hiệu lực thành root?',
        options: [
          'uid|||uid',
          'euid|||euid',
          'comm|||comm',
          'auid|||auid',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The audit login ID (auid) tracks the original login across privilege changes. The effective UID can become root.|||ID đăng nhập audit (auid) theo dõi người đăng nhập ban đầu qua các lần đổi quyền. UID hiệu lực có thể chuyển thành root.',
      },
      {
        question: 'In the Ubuntu lab, a file change occurs during an audit daemon outage. What did the audit log show?|||Trong lab Ubuntu, file thay đổi khi audit daemon ngừng hoạt động. Log audit ghi gì?',
        options: [
          'A complete file event written directly by the kernel|||Sự kiện file đầy đủ do kernel ghi trực tiếp',
          'A gap between DAEMON_END and DAEMON_START|||Khoảng trống giữa DAEMON_END và DAEMON_START',
          'A continuous log because immutable rules keep the daemon running|||Log liên tục vì quy tắc bất biến giữ daemon chạy',
          'A file event forwarded automatically to auth.log|||Sự kiện file tự chuyển vào auth.log',
        ],
        correctIndex: 1, points: 1,
        explanation: 'The lab showed a gap in recorded events. Locking the audit configuration does not guarantee continuous collection.|||Lab cho thấy khoảng trống trong chuỗi sự kiện. Khoá cấu hình audit không đảm bảo thu thập liên tục.',
      },
      {
        question: 'In the lesson’s copytruncate benchmark at 140,000 lines/s, what happened?|||Trong phép đo copytruncate của bài ở 140.000 dòng/giây, điều gì xảy ra?',
        options: [
          'About 2,000 lines were lost between the copy and truncation|||Mất khoảng 2.000 dòng giữa copy và truncate',
          'No lines were lost because rotation was atomic|||Không mất dòng nào vì xoay log là nguyên tử',
          'All new lines were redirected to the rotated file|||Mọi dòng mới được chuyển vào file đã xoay',
          'The application stopped writing when the file vanished|||Ứng dụng ngừng ghi khi file biến mất',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lines 438,001–440,000 were in neither file. "All new lines went into app.log.1" is version A (create without postrotate). create + postrotate HUP lost 0.|||VI: Các dòng 438.001–440.000 không nằm ở tệp nào. "Mọi dòng mới vào app.log.1" là bản A (create mà không postrotate). create + postrotate HUP mất 0.',
      },
      {
        question: 'A deleted log still occupies space because the running app has it open. How do you release the space without stopping the app?|||Log đã xoá vẫn chiếm chỗ vì app đang mở file. Làm sao giải phóng chỗ mà không dừng app?',
        options: [
          'Remove the same path again using rm -f|||Xoá lại cùng đường dẫn bằng rm -f',
          'Compress the old log at its original path|||Nén log cũ tại đường dẫn ban đầu',
          'Make the app reopen its log and close the old descriptor|||Cho app mở lại log và đóng descriptor cũ',
          'Rotate the current pathname without reopening the file|||Xoay log theo tên hiện tại mà không mở lại file',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: In 8.5 usage went 958 → 971 MB after rm, and fell to 938 MB only after SIGHUP closed the old descriptor. Next time truncate with ": > file" instead of rm.|||VI: Ở Bài 8.5, dung lượng dùng tăng 958 → 971 MB sau rm, và chỉ giảm về 938 MB khi SIGHUP đóng mã mô tả cũ. Lần sau cắt bằng ": > tệp" thay vì rm.',
      },
    ],
  },
};
