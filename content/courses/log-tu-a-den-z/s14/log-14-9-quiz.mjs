/**
 * 14.9 — Kiểm tra Chương 14 (soạn 24/11/2026, agent lgz). 12 câu; đáp số dựa trên output thật OUT['s14/*'] (vu14/lab14 sinh bởi tao-vu.py + EVTX công khai) và attack.mitre.org v19.2 (kiểm 24/11/2026).
 * Phân bố đáp án: A ×3 (3, 6, 9) · B ×3 (1, 8, 11) · C ×3 (2, 5, 12) · D ×3 (4, 7, 10).
 */
export default {
  title: '14.9 — Chapter 14 quiz|||14.9 — Kiểm tra Chương 14',
  slug: 'log-14-9-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười hai câu đọc tình huống thật của chương: nhận ra stuffing/spraying/brute force, chọn ngưỡng đúng, giải mã 4771 và Logon Type 10 từ loopback, auid của auditd, phiên mồ côi, tệp log bị viết lại, 1102, chuẩn hoá thời gian, số ATT&CK hiện hành, vì sao một quy tắc Sigma im lặng, và gắn kỹ thuật cho Lab 14.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 14 · Quiz</span>
<h2>Investigating with logs</h2>
<p class="lead">Twelve questions built on the real output of this chapter. For each, name the log line or field that proves your answer.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell brute force, spraying and stuffing apart by their shape, and choose a threshold for each.</li>
<li>I can build a baseline and list first-seen logons; I know the limits of impossible travel.</li>
<li>I can find escalation and persistence in auth.log, auditd and Windows events, and use auid.</li>
<li>I can prove that logs were deleted: central copy, orphans, gaps, file metadata, 1102/104.</li>
<li>I can build a UTC timeline with evidence, map it to ATT&amp;CK v19.2, and read a Sigma rule's filters.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 14 · Kiểm tra</span>
<h2>Điều tra bằng log</h2>
<p class="lead">Mười hai câu dựa trên output thật của chương. Với mỗi câu, chỉ ra dòng log hoặc trường chứng minh câu trả lời của bạn.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được brute force, spraying và stuffing qua hình dạng, và chọn được ngưỡng cho từng loại.</li>
<li>Tôi dựng được đường nền và liệt kê lần đăng nhập "lần đầu thấy"; biết giới hạn của impossible travel.</li>
<li>Tôi tìm được leo thang và bám trụ trong auth.log, auditd và sự kiện Windows, và dùng được auid.</li>
<li>Tôi chứng minh được log đã bị xoá: bản trung tâm, mồ côi, khoảng lặng, siêu dữ liệu tệp, 1102/104.</li>
<li>Tôi dựng được dòng thời gian UTC có bằng chứng, gắn ATT&amp;CK v19.2, và đọc được filter của quy tắc Sigma.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 1200,
    questions: [
      {
        question: 'A simulated login test tries 598 distinct username and password pairs from a leaked list, once each. Which pattern is this?|||Phép thử đăng nhập giả lập dùng 598 cặp tên và mật khẩu khác nhau từ danh sách rò rỉ, mỗi cặp một lần. Đây là kiểu nào?',
        options: [
          'Brute force against one account with many passwords|||Brute force một tài khoản với nhiều mật khẩu',
          'Credential stuffing using a list of login pairs|||Credential stuffing dùng danh sách cặp đăng nhập',
          'Password spraying with one shared password|||Password spraying với một mật khẩu dùng chung',
          'A denial-of-service attempt against the login page|||Tấn công từ chối dịch vụ vào trang đăng nhập',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 14.1: pairs tried once each, many unknown accounts, spread over proxies = stuffing (T1110.004).|||VI: Bài 14.1: mỗi cặp thử một lần, nhiều tài khoản không tồn tại, rải qua proxy = stuffing (T1110.004).',
      },
      {
        question: 'In a lab, one source tries 12 distinct accounts in an hour, once each and never more than once a minute. Other sources try at most two accounts each. Which rule isolates it?|||Trong lab, một nguồn thử 12 tài khoản trong một giờ, mỗi tài khoản một lần và tối đa một lần mỗi phút. Nguồn khác thử tối đa hai tài khoản mỗi nguồn. Quy tắc nào tách được nguồn này?',
        options: [
          '≥ 5 failures per IP per minute|||≥ 5 lần lỗi mỗi IP mỗi phút',
          '≥ 3 failures per account per hour|||≥ 3 lần lỗi mỗi tài khoản mỗi giờ',
          '≥ 10 distinct accounts per IP per hour|||≥ 10 tài khoản khác nhau mỗi IP mỗi giờ',
          '≥ 100 failures per server per day|||≥ 100 lần lỗi mỗi server mỗi ngày',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The source crosses the ten-account threshold within an hour. The other sources stay below it, and the one-attempt pattern avoids a per-account threshold.|||VI: Nguồn này vượt ngưỡng mười tài khoản trong một giờ. Các nguồn khác thấp hơn ngưỡng, còn mỗi tài khoản chỉ bị thử một lần nên không vượt ngưỡng theo tài khoản.',
      },
      {
        question: 'In a domain controller’s event 4771, what does Status 0x18 indicate in a password-based logon?|||Trong sự kiện 4771 của domain controller, Status 0x18 cho biết gì khi đăng nhập bằng mật khẩu?',
        options: [
          'The account exists but the password was wrong|||Tài khoản tồn tại nhưng sai mật khẩu',
          'The account name does not exist|||Tên tài khoản không tồn tại',
          'The account has been locked by policy|||Tài khoản bị khoá theo chính sách',
          'The password has expired and must be changed|||Mật khẩu hết hạn và phải đổi',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 14.1 Step 3: 0x18 = bad password for a real account; 4768 0x6 = unknown name.|||VI: Bài 14.1 Bước 3: 0x18 = sai mật khẩu của tài khoản có thật; 4768 0x6 = tên không có.',
      },
      {
        question: 'A workstation shows 4624 with Logon Type 10 and IpAddress 127.0.0.1. Most likely?|||Một máy trạm có 4624 với Logon Type 10 và IpAddress 127.0.0.1. Khả năng cao nhất?',
        options: [
          'An interactive logon at the local keyboard|||Đăng nhập tương tác tại bàn phím máy',
          'A Windows service starting under its account|||Dịch vụ Windows khởi động bằng tài khoản riêng',
          'A network logon to a shared folder|||Đăng nhập qua mạng tới thư mục chia sẻ',
          'An RDP session forwarded through a local tunnel|||Kết nối RDP qua đường hầm cục bộ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 14.2 Step 3: RemoteInteractive from loopback = forwarded RDP (here via an SSH server running as sshd_server).|||VI: Bài 14.2 Bước 3: RemoteInteractive từ loopback = RDP được chuyển tiếp (ở đây qua máy chủ SSH chạy dưới sshd_server).',
      },
      {
        question: 'In a simulated audit record with uid=0 and auid=1001, what does auid identify?|||Trong bản ghi audit giả lập có uid=0 và auid=1001, auid nhận diện gì?',
        options: [
          'A random number assigned to the session|||Số ngẫu nhiên gán cho phiên',
          'The effective user ID of the running process|||ID người dùng hiệu lực của tiến trình đang chạy',
          'The original login user’s numeric ID|||ID số của người đăng nhập ban đầu',
          'The process ID of the login shell|||ID tiến trình của shell đăng nhập',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 14.3 Step 3: the audit login uid is set at login and survives sudo/su.|||VI: Bài 14.3 Bước 3: audit login uid gắn lúc đăng nhập và giữ nguyên qua sudo/su.',
      },
      {
        question: 'A complete lab SSH log has a session-open entry but no expected Accepted line for that PID. Which hypothesis should you investigate?|||Log SSH đầy đủ trong lab có mục mở phiên nhưng thiếu dòng Accepted dự kiến cho PID đó. Nên kiểm tra giả thuyết nào?',
        options: [
          'Some entries may have been removed|||Một số mục có thể đã bị xoá',
          'Public-key logins never produce Accepted entries|||Đăng nhập bằng khoá công khai không bao giờ có Accepted',
          'A clock change automatically removes old entries|||Đổi đồng hồ tự xoá các mục cũ',
          'The session started before authentication ran|||Phiên bắt đầu trước khi xác thực chạy',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 14.4 Step 2: the attacker removed lines with the IP; the session line has no IP — an orphan.|||VI: Bài 14.4 Bước 2: kẻ tấn công xoá các dòng chứa IP; dòng session không có IP — thành mồ côi.',
      },
      {
        question: 'In a lab with no rotation that night, auth.log has a new birth time at 02:23. What might explain it?|||Trong lab không xoay log đêm đó, auth.log có thời điểm tạo mới lúc 02:23. Điều gì có thể giải thích?',
        options: [
          'The file was only appended to as usual|||File chỉ được ghi thêm như thường lệ',
          'The disk filled and changed the creation time|||Đĩa đầy và làm đổi thời điểm tạo file',
          'The time zone changed only for auth.log|||Múi giờ đổi riêng cho auth.log',
          'A replacement file may have a new inode|||File thay thế có thể có inode mới',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 14.4 Step 4: sed -i writes a new file and renames it; birth time and inode change.|||VI: Bài 14.4 Bước 4: sed -i ghi tệp mới rồi đổi tên; birth time và inode đổi.',
      },
      {
        question: 'Which event records the actor who cleared the Windows Security log?|||Sự kiện nào ghi người đã xoá log Security của Windows?',
        options: [
          'Event 104 in the Application log|||Sự kiện 104 trong log Application',
          'Event 1102 in the new Security log|||Sự kiện 1102 trong log Security mới',
          'Event 4719 in the new Security log|||Sự kiện 4719 trong log Security mới',
          'Event 6006 in the System log|||Sự kiện 6006 trong log System',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 14.4 Step 5: Security → 1102; any other log → 104 in System.|||VI: Bài 14.4 Bước 5: Security → 1102; log khác → 104 trong System.',
      },
      {
        question: 'The timestamp in "audit(1795029750.764:12813)" is…|||Mốc thời gian trong "audit(1795029750.764:12813)" là…',
        options: [
          'Unix seconds with a fractional part|||Giây Unix kèm phần thập phân',
          'Local clock time in the server’s time zone|||Giờ địa phương theo múi giờ server',
          'Milliseconds since the system booted|||Mili giây từ khi hệ thống khởi động',
          'Windows FILETIME in 100 ns units|||Windows FILETIME theo đơn vị 100 ns',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Lesson 14.5 Step 1: epoch seconds (UTC); 12813 is the event serial that joins SYSCALL/PATH records.|||VI: Bài 14.5 Bước 1: giây epoch (UTC); 12813 là số thứ tự sự kiện dùng ghép các bản ghi SYSCALL/PATH.',
      },
      {
        question: 'In ATT&CK v19.2, "Clear Linux or Mac System Logs" is…|||Trong ATT&CK v19.2, "Clear Linux or Mac System Logs" là…',
        options: [
          'T1070.001|||T1070.001',
          'T1562.012|||T1562.012',
          'T1070.003|||T1070.003',
          'T1685.006|||T1685.006',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 14.6: renumbered from T1070.002 (tactic Defense Impairment); T1070.003 is Clear Command History.|||VI: Bài 14.6: đánh số lại từ T1070.002 (chiến thuật Defense Impairment); T1070.003 là Clear Command History.',
      },
      {
        question: 'The lab’s Sigma rule misses two 4625 events with SubStatus 0xC0000072 and SubjectUserSid S-1-0-0. Why?|||Rule Sigma trong lab bỏ qua hai sự kiện 4625 có SubStatus 0xC0000072 và SubjectUserSid S-1-0-0. Vì sao?',
        options: [
          'The rule selects only event ID 4624|||Rule chỉ chọn event ID 4624',
          'The rule excludes SubjectUserSid S-1-0-0|||Rule loại SubjectUserSid S-1-0-0',
          'The rule requires an enabled account|||Rule yêu cầu tài khoản đang bật',
          'The rule compares SubStatus case-sensitively|||Rule so SubStatus có phân biệt hoa thường',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 14.7: both attempts came over SMB with a null subject; the filter that reduces noise also creates a blind spot.|||VI: Bài 14.7: cả hai lần đến qua SMB với chủ thể rỗng; filter giảm nhiễu cũng tạo ra điểm mù.',
      },
      {
        question: 'Lab 14: "crontab[…]: (www-data) REPLACE" then "(www-data) CMD (/var/tmp/.cache/kthreadd …)" every minute. Which pair of techniques?|||Lab 14: "crontab[…]: (www-data) REPLACE" rồi "(www-data) CMD (/var/tmp/.cache/kthreadd …)" mỗi phút. Cặp kỹ thuật nào?',
        options: [
          'T1110.001 + T1078.002|||T1110.001 + T1078.002',
          'T1543.002 + T1685.006|||T1543.002 + T1685.006',
          'T1053.003 + T1036.005|||T1053.003 + T1036.005',
          'T1505.003 + T1041|||T1505.003 + T1041',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lab 14 Q7: cron persistence (T1053.003) + a kernel-thread name in a hidden folder (T1036.005); the miner itself is T1496.001.|||VI: Lab 14 câu 7: bám trụ bằng cron (T1053.003) + tên luồng nhân trong thư mục ẩn (T1036.005); bản thân trình đào là T1496.001.',
      },
    ],
  },
};
