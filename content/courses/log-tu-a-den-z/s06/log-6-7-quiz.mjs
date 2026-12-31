/**
 * 6.7 — Kiểm tra Chương 6 (soạn 25/11/2026, agent Mac tiếp quản lgz). 8 câu; mọi đáp số dựa trên output thật của OUT['s06/*'] (MacBook macOS 27.2.1).
 * Phân bố đáp án: A ×2 (2, 7) · B ×2 (1, 5) · C ×2 (4, 8) · D ×2 (3, 6).
 */
export default {
  title: '6.7 — Chapter 6 quiz|||6.7 — Kiểm tra Chương 6',
  slug: 'log-6-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Tám câu: lệnh log trong script zsh, mức debug có được lưu không, <private> và cái bẫy hằng số, CONTAINS phân biệt hoa thường, đọc báo cáo .ips (exit 133 = SIGTRAP), dòng sudo giả viết bằng logger, chữ "crash" trong last, giữ log bao lâu trên Mac.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Quiz</span>
<h2>macOS: unified logging, Console and security logs</h2>
<p class="lead">Eight questions built on the real output of the lab MacBook. For each one, ask yourself which field, which level or which log the answer depends on.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain which levels are stored and why a debug line can vanish.</li>
<li>I know why messages show &lt;private&gt; and how a developer controls it.</li>
<li>I can write a predicate with process/subsystem/messageType and case-insensitive text.</li>
<li>I can read a crash report's exception, termination and faulting frame.</li>
<li>I can tell a fake log line from a real one and corroborate "crash" in <code>last</code>.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>macOS: unified logging, Console và log bảo mật</h2>
<p class="lead">Tám câu dựa trên output thật của MacBook lab. Với mỗi câu, tự hỏi đáp án phụ thuộc vào trường nào, mức nào hay log nào.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được mức nào được lưu và vì sao một dòng debug có thể biến mất.</li>
<li>Tôi biết vì sao thông điệp hiện &lt;private&gt; và lập trình viên điều khiển nó thế nào.</li>
<li>Tôi viết được predicate với process/subsystem/messageType và tìm chữ không phân biệt hoa thường.</li>
<li>Tôi đọc được exception, termination và khung gây lỗi của một báo cáo crash.</li>
<li>Tôi phân biệt được dòng log giả với dòng thật và đối chứng chữ "crash" trong <code>last</code>.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'In the lesson’s macOS setup, why does log show --last 5m fail in a non-interactive zsh script but work in Terminal?|||Trong cấu hình macOS của bài, vì sao log show --last 5m lỗi trong script zsh không tương tác nhưng chạy được ở Terminal?',
        options: [
          'The script lacks permission to read the unified log|||Script thiếu quyền đọc unified log',
          'Non-interactive zsh resolves log to its builtin command|||zsh không tương tác dùng lệnh log tích hợp',
          'The --last option accepts only seconds in scripts|||Tuỳ chọn --last chỉ nhận giây trong script',
          'The shell disables unified logging during scripts|||Shell tắt unified logging trong khi chạy script',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: zsh -f -c \'type log\' printed "log is a shell builtin"; Terminal printed "/usr/bin/log" because /etc/zshrc line 13 says "disable log". Scripts do not read /etc/zshrc.|||VI: zsh -f -c \'type log\' in "log is a shell builtin"; Terminal in "/usr/bin/log" vì dòng 13 của /etc/zshrc là "disable log". Script không đọc /etc/zshrc.',
      },
      {
        question: 'You emit one message at each level, with "log stream --level debug" running. Afterwards, "log show --last 1m --info --debug" returns the info line but not the debug line. What does that show?|||Bạn phát một thông điệp ở mỗi mức, trong lúc "log stream --level debug" đang chạy. Sau đó "log show --last 1m --info --debug" ra dòng info nhưng không ra dòng debug. Điều đó cho thấy gì?',
        options: [
          'The debug entry appeared live but was never written to disk|||Mục debug hiện trực tiếp nhưng không được lưu',
          'The live stream deleted the entry after displaying it|||Luồng trực tiếp xoá mục sau khi hiển thị',
          'The debug entry went to /var/log/system.log instead|||Mục debug được chuyển sang /var/log/system.log',
          'The --debug option must precede --info|||Tuỳ chọn --debug phải đứng trước --info',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: The stream printed "Db … debug: chi thay khi dang stream"; the show a second later returned only the header line. Info stays in memory (seen with --info); default/error/fault go to disk.|||VI: Luồng in "Db … debug: chi thay khi dang stream"; lệnh show một giây sau chỉ ra dòng tiêu đề. Info ở RAM (thấy bằng --info); default/error/fault xuống đĩa.',
      },
      {
        question: 'In the lesson’s Mac test, how did log show display an interpolated runtime email and a string literal constant?|||Trong phép thử Mac của bài, log show hiển thị email nhận lúc chạy và hằng chuỗi literal được nội suy thế nào?',
        options: [
          'Both values visible at notice level|||Cả hai hiện rõ ở mức notice',
          'Both values hidden by default|||Cả hai mặc định bị che',
          'Runtime value visible, literal hidden|||Giá trị runtime hiện rõ, literal bị che',
          'Runtime value hidden, literal visible|||Giá trị runtime bị che, literal hiện rõ',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Output: "email=<private>" and "Liên hệ hỗ trợ: hotro@example.com"; with privacy: .private the constant became <private>. Do not rely on defaults; never log secrets.|||VI: Output: "email=<private>" và "Liên hệ hỗ trợ: hotro@example.com"; thêm privacy: .private thì hằng số thành <private>. Đừng dựa vào mặc định; đừng bao giờ log bí mật.',
      },
      {
        question: 'The subsystem is com.example.shopmac and the message is "Mở CSDL thất bại: disk I/O error". Which predicate matches?|||Subsystem là com.example.shopmac và thông báo là "Mở CSDL thất bại: disk I/O error". Predicate nào khớp?',
        options: [
          'subsystem == "com.example.shopmac" AND eventMessage CONTAINS "csdl"|||subsystem == "com.example.shopmac" AND eventMessage CONTAINS "csdl"',
          'subsystem == "com.example.shopmac" AND eventMessage BEGINSWITH[c] "csdl"|||subsystem == "com.example.shopmac" AND eventMessage BEGINSWITH[c] "csdl"',
          'subsystem == "com.example.shopmac" AND eventMessage CONTAINS[c] "csdl"|||subsystem == "com.example.shopmac" AND eventMessage CONTAINS[c] "csdl"',
          'subsystem == "com.example.shopmac" AND eventMessage == "csdl"|||subsystem == "com.example.shopmac" AND eventMessage == "csdl"',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: CONTAINS is case-sensitive ("csdl" found only our own log-run lines); an unquoted dotted value gives "no such field"; == needs the whole message. [c] ignores case, [cd] also diacritics.|||VI: CONTAINS phân biệt hoa thường ("csdl" chỉ ra các dòng log run của chính ta); giá trị có dấu chấm không ngoặc kép báo "no such field"; == đòi khớp cả thông điệp. [c] bỏ qua hoa thường, [cd] bỏ qua cả dấu.',
      },
      {
        question: 'A tool exits with code 133 and its .ips shows exception.type EXC_BREAKPOINT. What happened?|||Một công cụ thoát với mã 133 và tệp .ips ghi exception.type EXC_BREAKPOINT. Chuyện gì đã xảy ra?',
        options: [
          'A forced termination by SIGKILL|||Dừng cưỡng bức bằng SIGKILL',
          'A trap signalled by SIGTRAP|||Trap được báo bằng SIGTRAP',
          'An invalid memory access signalled by SIGSEGV|||Truy cập bộ nhớ sai báo bằng SIGSEGV',
          'A termination request signalled by SIGTERM|||Yêu cầu dừng báo bằng SIGTERM',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: termination.indicator "Trace/BPT trap: 5", first frame in our image: main motep.swift:11 (Int(…)!). SIGSEGV would be EXC_BAD_ACCESS/139; a Gatekeeper/signature kill shows namespace CODESIGNING.|||VI: termination.indicator "Trace/BPT trap: 5", khung đầu tiên trong image của ta: main motep.swift:11 (Int(…)!). SIGSEGV sẽ là EXC_BAD_ACCESS/139; bị giết vì chữ ký thì namespace là CODESIGNING.',
      },
      {
        question: 'A test log message resembles sudo output, but processImagePath is /usr/bin/logger and userID is 501. What can you infer?|||Thông báo log thử nghiệm giống đầu ra sudo nhưng processImagePath là /usr/bin/logger và userID là 501. Có thể suy ra gì?',
        options: [
          'The writer was sudo, which always uses logger on macOS|||Tiến trình ghi là sudo vì macOS luôn dùng logger',
          'The writer was root because the message contains USER=root|||Tiến trình ghi là root vì thông báo chứa USER=root',
          'The writer is unknown because process metadata is unavailable|||Không rõ tiến trình ghi vì thiếu metadata',
          'The writer was logger, so a sudo action remains unconfirmed|||Tiến trình ghi là logger, chưa thể kết luận về sudo',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The system identifies the process that wrote the entry. The message body can contain arbitrary text.|||Hệ thống nhận diện tiến trình ghi log. Nội dung thông báo có thể là văn bản tuỳ ý.',
      },
      {
        question: 'On a lab Mac, last shows "crash" before a reboot with no shutdown entry. How do you verify the cause?|||Trên Mac lab, last ghi "crash" trước khi khởi động lại mà không có mục shutdown. Xác minh nguyên nhân thế nào?',
        options: [
          'Correlate the session with reboot and installation logs|||Xem log khởi động lại và cài đặt',
          'Treat the crash label as proof of a kernel panic|||Coi nhãn crash là bằng chứng kernel panic',
          'Use only the last command’s session duration|||Chỉ dùng thời lượng phiên từ lệnh last',
          'Check only the current uptime for confirmation|||Chỉ xem uptime hiện tại để xác nhận',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: "crash" only means no logout record before the next boot. Four sources showed a user-started update to 27.2.1 (MSU_UPDATE_26B131_patch_27.2.1) and reboot at 19:10:22. system.log is nearly empty today; erasing logs destroys evidence.|||VI: "crash" chỉ nghĩa là không có bản ghi đăng xuất trước lần khởi động kế. Bốn nguồn cho thấy một lần cập nhật lên 27.2.1 (MSU_UPDATE_26B131_patch_27.2.1) do người dùng bắt đầu và khởi động lại lúc 19:10:22. system.log hôm nay gần trống; xoá log là huỷ bằng chứng.',
      },
      {
        question: 'The lab Mac’s unified log covers 12 days. Where should you look for evidence of a problem three weeks ago?|||Unified log trên Mac lab có 12 ngày. Nên tìm dấu vết lỗi cách đây ba tuần ở đâu?',
        options: [
          'Assume all unified logs last at least 30 days|||Giả định mọi unified log lưu ít nhất 30 ngày',
          'Assume logs persist until manually erased|||Giả định log còn đến khi bị xoá thủ công',
          'Check longer-lived sources such as crash reports|||Xem nguồn lưu lâu hơn như báo cáo crash',
          'Search only debug messages from that week|||Chỉ tìm thông báo debug của tuần đó',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: log stats: start 13 Nov, end 25 Nov, 2.3 GB; the ttl row shows millions of messages living 1–14 days. Retention is a size budget, not a fixed number of days — collect early next time.|||VI: log stats: bắt đầu 13/11, kết thúc 25/11, 2,3 GB; dòng ttl cho thấy hàng triệu thông điệp chỉ sống 1–14 ngày. Thời gian giữ là ngân sách dung lượng, không phải số ngày cố định — lần sau hãy thu log sớm.',
      },
    ],
  },
};
