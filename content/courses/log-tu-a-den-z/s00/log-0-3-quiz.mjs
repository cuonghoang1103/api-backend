/**
 * 0.3 — Kiểm tra Mục 0 (soạn 22/11/2026). 10 câu: log để làm gì, metric/trace, lịch sử, sự cố có nguồn (Target, Equifax),
 * lab an toàn, gói log tất định, đạo đức/pháp lý, che dữ liệu. Phân bố: A ×3 (2, 6, 9) · B ×2 (1, 7) · C ×3 (3, 5, 10) · D ×2 (4, 8).
 */
export default {
  title: '0.3 — Section 0 quiz|||0.3 — Kiểm tra Mục 0',
  slug: 'log-0-3-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười câu: log trả lời câu hỏi nào còn metric và trace trả lời câu nào, syslog và journald, bài học Target 2013 và Equifax 2017, dựng lab an toàn, vì sao gói log mẫu tự sinh, được đọc log của ai, dữ liệu cá nhân trong một dòng log, che trước khi chia sẻ.',
  content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Quiz</span>
<h2>Before Chapter 1: check the foundations</h2>
<p class="lead">Ten short situations about why logs matter, where they came from, how to practise safely and what you may read. Read every explanation — they repeat the points that matter for the rest of the course.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain the difference between a log, a metric and a trace with an everyday example.</li>
<li>I can name the main milestones from syslog to journald and OpenTelemetry.</li>
<li>I can say what Target 2013 and Equifax 2017 teach about logs and monitoring.</li>
<li>I have a lab (Linux environment + generated log pack) and know what I must not do on my real machine.</li>
<li>I know whose logs I may read and how to mask a line before sharing it.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Kiểm tra</span>
<h2>Trước Chương 1: kiểm lại phần nền</h2>
<p class="lead">Mười tình huống ngắn về vì sao log quan trọng, log từ đâu ra, luyện tập an toàn thế nào và được đọc những gì. Đọc kỹ mọi lời giải thích — chúng nhắc lại những điểm quan trọng cho cả khoá.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được log, metric, trace khác nhau ra sao bằng một ví dụ đời thường.</li>
<li>Tôi kể được các mốc chính từ syslog tới journald và OpenTelemetry.</li>
<li>Tôi nói được Target 2013 và Equifax 2017 dạy gì về log và giám sát.</li>
<li>Tôi đã có lab (môi trường Linux + gói log tự sinh) và biết không được làm gì trên máy thật.</li>
<li>Tôi biết được đọc log của ai và cách che một dòng trước khi chia sẻ.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 600,
    questions: [
      {
        question: 'An alert says "error rate 12% for 5 minutes". Which source tells you WHAT the errors were, for which user?|||Cảnh báo báo "tỉ lệ lỗi 12% trong 5 phút". Nguồn nào cho biết lỗi CỤ THỂ là gì, với người dùng nào?',
        options: [
          'The error-rate metric behind the alert|||Metric tỷ lệ lỗi tạo cảnh báo',
          'The application log for that interval|||Log ứng dụng trong khoảng thời gian đó',
          'The CPU chart for the same interval|||Biểu đồ CPU trong cùng khoảng thời gian',
          'A trace of one unrelated request|||Trace của một request không liên quan',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Metrics say THAT something is wrong (a number over time); logs say WHAT happened to whom; traces show where one request spent its time. Yesterday’s trace says nothing about today.|||VI: Metric nói CÓ chuyện (một con số theo thời gian); log nói CHUYỆN GÌ xảy ra với ai; trace cho thấy một request tốn thời gian ở đâu. Trace của hôm qua chẳng nói gì về hôm nay.',
      },
      {
        question: 'Which statement about the history of logging is correct?|||Câu nào về lịch sử ghi log là đúng?',
        options: [
          'RFC 5424 adds a year and time zone to syslog timestamps|||RFC 5424 thêm năm và múi giờ vào timestamp syslog',
          'RFC 3164 requires a year and time zone on every message|||RFC 3164 yêu cầu năm và múi giờ trên mọi thông điệp',
          'Windows NT introduced syslog as its event format|||Windows NT giới thiệu syslog làm định dạng sự kiện',
          'journald replaced syslog on all Linux systems|||journald thay syslog trên mọi hệ thống Linux',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Eric Allman wrote syslog for Sendmail in the 1980s; RFC 3164 (2001) only documented existing practice; RFC 5424 (2009) is the standard. Windows NT (1993) had its own event logs; journald (2011) is Linux systemd.|||VI: Eric Allman viết syslog cho Sendmail thập niên 1980; RFC 3164 (2001) chỉ ghi lại thực tế; RFC 5424 (2009) mới là chuẩn. Windows NT (1993) có event log riêng; journald (2011) thuộc systemd của Linux.',
      },
      {
        question: 'A fictional monitor still sees encrypted traffic but stops inspecting it. Renewing a certificate fixes it. What failed?|||Thiết bị giám sát giả định vẫn thấy lưu lượng mã hoá nhưng ngừng kiểm tra nội dung. Gia hạn chứng chỉ thì hết lỗi. Nguyên nhân là gì?',
        options: [
          'The monitoring device was never installed|||Thiết bị giám sát chưa từng được cài đặt',
          'The nightly job deleted the stored logs|||Job chạy đêm xoá log đã lưu',
          'The certificate used for traffic inspection expired|||Chứng chỉ của thiết bị kiểm tra hết hạn',
          'The network link stopped carrying traffic|||Đường mạng ngừng truyền dữ liệu',
        ],
        correctIndex: 2, points: 1,
        explanation: 'The inspection service depended on a valid certificate. Monitoring its expiry would have exposed the gap.|||Dịch vụ kiểm tra cần chứng chỉ còn hạn. Theo dõi ngày hết hạn sẽ giúp phát hiện khoảng trống giám sát.',
      },
      {
        question: 'A team recorded several warnings but nobody investigated them. Which change addresses that failure?|||Một nhóm ghi nhận nhiều cảnh báo nhưng không ai điều tra. Thay đổi nào giải quyết vấn đề đó?',
        options: [
          'Increase log retention without changing alert handling|||Tăng thời gian lưu log mà giữ nguyên cách xử lý cảnh báo',
          'Collect more events before reviewing any warnings|||Thu thêm sự kiện rồi mới xem cảnh báo',
          'Disable alerts until an incident is confirmed|||Tắt cảnh báo đến khi xác nhận có sự cố',
          'Assign someone to review and act on alerts|||Phân công người xem và xử lý cảnh báo',
        ],
        correctIndex: 3, points: 1,
        explanation: 'The warnings were already available. A clear owner and a response procedure turn them into action.|||Cảnh báo đã có sẵn. Cần người phụ trách và quy trình xử lý để hành động kịp thời.',
      },
      {
        question: 'Before changing Windows audit policy in a lab, what lets you roll back the system configuration?|||Trước khi đổi chính sách audit Windows trong lab, cách nào cho phép khôi phục cấu hình hệ thống?',
        options: [
          'Clear all event logs before the experiment|||Xoá toàn bộ log sự kiện trước khi thử',
          'Export only the current Security log|||Chỉ xuất log Security hiện tại',
          'Create a restore point or take a VM snapshot|||Tạo điểm khôi phục hoặc snapshot máy ảo',
          'Save a screenshot of the log viewer|||Lưu ảnh chụp màn hình trình xem log',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Read on your real machine, experiment only where you can undo. Clearing logs destroys evidence and is itself a suspicious event (1102); disabling protection is never part of a lab.|||VI: Trên máy thật thì đọc, chỉ thử nghiệm ở nơi hoàn tác được. Xoá log là huỷ bằng chứng và bản thân nó là sự kiện đáng ngờ (1102); tắt bảo vệ không bao giờ là một phần của lab.',
      },
      {
        question: 'Why does the course generate its sample log pack with a script instead of offering a zip of real logs?|||Vì sao khoá tự sinh gói log mẫu bằng script thay vì đưa một tệp zip log thật?',
        options: [
          'To reproduce the same results with synthetic data|||Để tái hiện cùng kết quả bằng dữ liệu giả lập',
          'To reduce the number of events in each exercise|||Để giảm số sự kiện trong từng bài tập',
          'To match the logs on each learner’s own computer|||Để khớp log trên máy riêng của từng người học',
          'To make every run produce a different sample|||Để mỗi lần chạy tạo một mẫu khác nhau',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Its own number generator makes every run identical, and all IPs come from RFC 5737 (192.0.2.x, 198.51.100.x, 203.0.113.x). Real logs would carry real people’s data. If a file looks wrong, regenerate it.|||VI: Bộ sinh số tự viết làm mọi lần chạy giống hệt nhau, và mọi IP lấy từ RFC 5737 (192.0.2.x, 198.51.100.x, 203.0.113.x). Log thật sẽ mang dữ liệu của người thật. Tệp trông sai thì sinh lại.',
      },
      {
        question: 'A shared network exposes a router’s admin page without a password. You have no permission to inspect it. What should you do?|||Mạng dùng chung mở trang quản trị router không cần mật khẩu. Bạn không có quyền kiểm tra. Nên làm gì?',
        options: [
          'Read a few lines to confirm the router’s identity|||Đọc vài dòng để xác nhận danh tính router',
          'Report the exposure without opening the logs|||Báo lỗi truy cập mà không mở log',
          'Download the logs for private practice|||Tải log về để tự luyện tập',
          'Change the router password to prevent further access|||Đổi mật khẩu router để ngăn truy cập tiếp',
        ],
        correctIndex: 1, points: 1,
        explanation: 'An open page does not grant permission. Tell the network administrator what you observed without inspecting other people’s data.|||Trang mở sẵn không có nghĩa bạn được cấp quyền. Báo cho quản trị mạng điều đã thấy mà không xem dữ liệu của người khác.',
      },
      {
        question: 'Which set of potentially identifying fields appears in a standard combined nginx access log line?|||Nhóm trường nào có thể nhận diện người dùng trong một dòng access log nginx dạng combined chuẩn?',
        options: [
          'IP address, timestamp, password and account number|||IP, thời điểm, mật khẩu và số tài khoản',
          'Browser, operating system, phone number and birthday|||Trình duyệt, hệ điều hành, số điện thoại và ngày sinh',
          'Requested path, GPS coordinates, contacts and photos|||Đường dẫn yêu cầu, toạ độ GPS, danh bạ và ảnh',
          'IP address, timestamp, requested path and User-Agent|||IP, thời điểm, đường dẫn yêu cầu và User-Agent',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A combined-format line holds IP, timestamp, request, status, referrer and User-Agent. Over time these reveal daily habits, which is why logs are personal data. Passwords must never be in logs at all.|||VI: Một dòng định dạng combined chứa IP, thời điểm, request, mã trạng thái, referrer và User-Agent. Gom theo thời gian, chúng lộ ra thói quen hằng ngày — vì thế log là dữ liệu cá nhân. Mật khẩu thì không bao giờ được có trong log.',
      },
      {
        question: 'A teammate needs to see three error lines from the production server. What is the right way to share them?|||Bạn cùng nhóm cần xem ba dòng lỗi từ server production. Chia sẻ thế nào là đúng?',
        options: [
          'Mask sensitive values and share only the three relevant lines|||Che dữ liệu nhạy cảm rồi gửi đúng ba dòng',
          'Send the whole terminal screenshot to the team chat|||Gửi ảnh toàn bộ terminal vào chat nhóm',
          'Paste the full log into a public troubleshooting tool|||Dán cả log vào công cụ chẩn đoán công khai',
          'Send the raw file and ask the recipient to redact it|||Gửi file gốc rồi nhờ người nhận che dữ liệu',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Least data, masked, as searchable text. Screenshots spread uncontrollably and often show more than intended; public tools may keep what you paste, including session tokens and customer data.|||VI: Ít dữ liệu nhất, đã che, dạng chữ tìm được. Ảnh chụp lan đi không kiểm soát và thường lộ nhiều hơn ý định; công cụ công cộng có thể giữ lại những gì bạn dán, kể cả token phiên và dữ liệu khách hàng.',
      },
      {
        question: 'Compared with the course VM, what does the WSL2 setup lack for the later labs?|||So với máy ảo trong khoá, cấu hình WSL2 của bài thiếu gì khi làm các lab sau?',
        options: [
          'The ability to read systemd logs with journalctl|||Khả năng đọc log systemd bằng journalctl',
          'The standard text tools grep, awk and jq|||Các công cụ xử lý văn bản grep, awk và jq',
          'A standalone boot and isolated network for the lab|||Khởi động độc lập và mạng riêng cho lab',
          'The ability to process plain-text server logs|||Khả năng xử lý log server dạng văn bản',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Ubuntu installed with wsl --install runs systemd by default, so journalctl works, and the text tools are normal Linux tools. What WSL lacks is a real boot, real exposure and its own network — hence the VM from Chapter 7.|||VI: Ubuntu cài bằng wsl --install mặc định chạy systemd, nên journalctl dùng được, còn các công cụ chữ là công cụ Linux bình thường. Thứ WSL thiếu là quá trình khởi động thật, phơi ra ngoài thật và mạng riêng — vì thế từ Chương 7 mới cần máy ảo.',
      },
    ],
  },
};
