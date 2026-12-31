/**
 * 18.7 — Bài thi cuối khoá (soạn 24/11/2026, agent lgz). 30 câu phủ Mục 0 → Chương 18; câu về Ch18 dựa trên OUT['s18/*'].
 * Phân bố đáp án: A ×8 · B ×8 · C ×7 · D ×7 (kiểm bằng node khi soạn).
 */
const C = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '18.7 — Final exam|||18.7 — Bài thi cuối khoá',
  slug: 'log-18-7-thi-cuoi',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Ba mươi câu tổng hợp cả khoá: định dạng và mức syslog, grep/jq, mã sự kiện Windows (4624/4625/4672/4740/1102, Logon Type, Sysmon), Get-WinEvent, journalctl và journal bền vững, auth.log/auditd, inode khi log bị sed -i, biến thời gian của nginx, Log4Shell, MDC và request id, HAR và sự cố Okta 2023, không ghi bí mật (Twitter 2018), xoay log Docker, nhãn Loki, log truy vấn chậm PostgreSQL, thời gian lưu PCI DSS, và các tình huống của dự án cuối khoá. Mỗi câu có giải thích.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 18 · Final exam</span>
<h2>Reading &amp; Mastering Logs A–Z — final exam</h2>
<p class="lead">Thirty questions across the whole course. Aim for 24/30. For every question you miss, reopen the lesson named in the explanation.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can open, filter and explain the logs of Windows, Linux, web servers, applications, databases, containers and network devices.</li>
<li>I can normalise time, correlate by IP/user/request id, and prove tampering.</li>
<li>I can turn an investigation into a UTC timeline, an ATT&amp;CK mapping and a report.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 18 · Thi cuối khoá</span>
<h2>Đọc &amp; làm chủ log từ A–Z — bài thi cuối khoá</h2>
<p class="lead">Ba mươi câu trải khắp khoá học. Mục tiêu 24/30. Câu nào sai, mở lại bài được nhắc trong phần giải thích.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi mở, lọc và giải thích được log của Windows, Linux, web server, ứng dụng, CSDL, container và thiết bị mạng.</li>
<li>Tôi chuẩn hoá được thời gian, tương quan theo IP/người dùng/request id, và chứng minh được log bị sửa.</li>
<li>Tôi biến được một cuộc điều tra thành dòng thời gian UTC, bảng ATT&amp;CK và báo cáo.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 2700,
    questions: [
      C('Which syslog standard adds the year, a time zone offset and STRUCTURED-DATA to each message?|||Chuẩn syslog nào thêm năm, độ lệch múi giờ và STRUCTURED-DATA vào mỗi thông điệp?',
        ['RFC 3164|||RFC 3164', 'RFC 5424|||RFC 5424', 'RFC 3339|||RFC 3339', 'RFC 7230|||RFC 7230'], 1,
        'EN: RFC 5424 (2009) replaced the BSD format of RFC 3164, whose timestamp has no year or zone (Lesson 1.4).|||VI: RFC 5424 (2009) thay định dạng BSD của RFC 3164 — vốn không có năm và múi giờ (bài 1.4).'),
      C('A syslog message has severity 3. What is it?|||Thông điệp syslog có severity 3. Đó là mức nào?',
        ['warning|||warning', 'notice|||notice', 'crit|||crit', 'err|||err'], 3,
        'EN: 0 emerg, 1 alert, 2 crit, 3 err, 4 warning, 5 notice, 6 info, 7 debug — lower number = more severe (Lesson 1.3).|||VI: 0 emerg, 1 alert, 2 crit, 3 err, 4 warning, 5 notice, 6 info, 7 debug — số càng nhỏ càng nặng (bài 1.3).'),
      C('A line contains the same literal token IP three times. Which command counts occurrences rather than matching lines?|||Một dòng có chuỗi IP ba lần. Lệnh nào đếm số lần xuất hiện thay vì số dòng khớp?',
        ['grep -o IP file | wc -l|||grep -o IP tệp | wc -l', 'grep -c IP file|||grep -c IP file', 'grep -l IP file | wc -l|||grep -l IP file | wc -l', 'grep -v IP file | wc -l|||grep -v IP file | wc -l'], 0,
        'EN: -c counts lines; -o prints each match on its own line, so wc -l counts occurrences (Lesson 2.2).|||VI: -c đếm dòng; -o in mỗi lần khớp một dòng nên wc -l đếm số lần xuất hiện (bài 2.2).'),
      C('In a pino JSON log, what does "level":50 mean?|||Trong log JSON của pino, "level":50 nghĩa là gì?',
        ['warn|||warn', 'info|||info', 'error|||error', 'fatal|||fatal'], 2,
        'EN: pino: 10 trace, 20 debug, 30 info, 40 warn, 50 error, 60 fatal (Lessons 2.4, 10.4).|||VI: pino: 10 trace, 20 debug, 30 info, 40 warn, 50 error, 60 fatal (bài 2.4, 10.4).'),
      C('Which Windows event says "special privileges assigned to new logon" (an admin-level logon)?|||Sự kiện Windows nào báo "special privileges assigned to new logon" (đăng nhập có quyền quản trị)?',
        ['4634|||4634', '4648|||4648', '4672|||4672', '4720|||4720'], 2,
        'EN: 4672 follows a 4624 when the account has sensitive privileges; 4634 is logoff, 4648 explicit credentials, 4720 account created (Chapter 4).|||VI: 4672 đi sau 4624 khi tài khoản có đặc quyền nhạy cảm; 4634 là đăng xuất, 4648 dùng thông tin đăng nhập tường minh, 4720 tạo tài khoản (Chương 4).'),
      C('A 4624 event has LogonType 10. What kind of logon?|||Sự kiện 4624 có LogonType 10. Kiểu đăng nhập nào?',
        ['RemoteInteractive via RDP|||RemoteInteractive qua RDP', 'Network access via SMB|||Truy cập mạng qua SMB', 'Service account startup|||Khởi động tài khoản dịch vụ', 'Unlock of a local session|||Mở khoá phiên cục bộ'], 0,
        'EN: 2 interactive, 3 network, 5 service, 7 unlock, 10 RemoteInteractive (RDP) (Lesson 4.1).|||VI: 2 tại máy, 3 mạng, 5 dịch vụ, 7 mở khoá, 10 RemoteInteractive (RDP) (bài 4.1).'),
      C('Which event ID tells you the Security log was cleared?|||Mã sự kiện nào cho biết Security log đã bị xoá?',
        ['4719|||4719', '6005|||6005', '7045|||7045', '1102|||1102'], 3,
        'EN: 1102 "The audit log was cleared" (Security); 104 is the System-log equivalent; 4719 = audit policy changed (Lessons 4.3, 14.4).|||VI: 1102 "The audit log was cleared" (Security); 104 là tương đương ở System log; 4719 = đổi audit policy (bài 4.3, 14.4).'),
      C('Monday morning a user cannot log in; the Security log shows 4740 at 22:57 on Saturday. What happened?|||Sáng thứ Hai người dùng không đăng nhập được; Security log có 4740 lúc 22:57 tối thứ Bảy. Chuyện gì đã xảy ra?',
        ['The password expired overnight|||Mật khẩu hết hạn qua đêm', 'The account was locked out|||Tài khoản bị khoá', 'The account was deleted|||Tài khoản bị xoá', 'The computer rebooted unexpectedly|||Máy khởi động lại đột ngột'], 1,
        'EN: 4740 = account locked out; look at the 4625s before it for the source (Lesson 4.2, Chapter 18).|||VI: 4740 = tài khoản bị khoá; xem các 4625 ngay trước để biết nguồn (bài 4.2, Chương 18).'),
      C('Why is Get-WinEvent -FilterHashtable much faster than piping everything to Where-Object?|||Vì sao Get-WinEvent -FilterHashtable nhanh hơn nhiều so với lấy hết rồi lọc bằng Where-Object?',
        ['The command processes all events on multiple CPU cores|||Lệnh xử lý mọi sự kiện trên nhiều lõi CPU', 'The command ignores events older than seven days|||Lệnh bỏ sự kiện cũ hơn bảy ngày', 'The service filters events before passing them to PowerShell|||Dịch vụ lọc sự kiện trước khi gửi tới PowerShell', 'The command reads only the XML header of every event|||Lệnh chỉ đọc header XML của từng sự kiện'], 2,
        'EN: FilterHashtable becomes an XPath query evaluated by the log service — only matching events are materialised (Lesson 5.2).|||VI: FilterHashtable thành truy vấn XPath do dịch vụ log thực thi — chỉ sự kiện khớp mới được tạo ra (bài 5.2).'),
      C('Sysmon Event ID 1 records…|||Sysmon Event ID 1 ghi lại…',
        ['Process creation|||Tạo tiến trình', 'Network connections|||Kết nối mạng', 'File creation|||Tạo file', 'Registry value changes|||Thay đổi giá trị registry'], 0,
        'EN: 1 ProcessCreate, 3 NetworkConnect, 11 FileCreate, 13 RegistryEvent (value set) (Lesson 5.6).|||VI: 1 ProcessCreate, 3 NetworkConnect, 11 FileCreate, 13 RegistryEvent (đặt giá trị) (bài 5.6).'),
      C('journalctl -b -1 shows nothing on a server whose journal lives only in /run/log/journal. Why?|||journalctl -b -1 không ra gì trên máy chủ mà journal chỉ nằm ở /run/log/journal. Vì sao?',
        ['The previous boot had no error messages|||Lần boot trước không có thông báo lỗi', 'The volatile journal was lost on reboot|||Journal tạm mất lúc reboot', 'The -b flag always requires root privileges|||Cờ -b luôn cần quyền root', 'The -1 offset refers to the previous hour|||Độ lệch -1 chỉ giờ trước'], 1,
        'EN: /run is tmpfs; enable persistence with Storage=persistent or by creating /var/log/journal (Lesson 7.1).|||VI: /run là tmpfs; bật lưu bền bằng Storage=persistent hoặc tạo /var/log/journal (bài 7.1).'),
      C('journalctl -p err shows…|||journalctl -p err hiển thị…',
        ['Only messages at priority err|||Chỉ thông báo ở mức err', 'Priorities err, warning, notice and info|||Các mức err, warning, notice và info', 'Only errors from the kernel journal|||Chỉ lỗi từ journal của kernel', 'Priorities err, crit, alert and emerg|||Các mức err, crit, alert và emerg'], 3,
        'EN: -p X shows X and all MORE severe levels; use -p err..err for one level only (Lesson 7.2).|||VI: -p X hiện X và mọi mức NẶNG hơn; muốn đúng một mức dùng -p err..err (bài 7.2).'),
      C('In the lesson’s RHEL-style rsyslog configuration, which file corresponds to Ubuntu’s /var/log/auth.log?|||Trong cấu hình rsyslog kiểu RHEL của bài, file nào tương ứng với /var/log/auth.log của Ubuntu?',
        ['/var/log/messages|||/var/log/messages', '/var/log/secure|||/var/log/secure', '/var/log/audit/audit.log|||/var/log/audit/audit.log', '/var/log/btmp|||/var/log/btmp'], 1,
        'EN: rsyslog on RHEL-family writes authpriv to /var/log/secure (Lesson 8.1).|||VI: rsyslog họ RHEL ghi authpriv vào /var/log/secure (bài 8.1).'),
      C('In auditd, why is auid more useful than uid for attribution?|||Trong auditd, vì sao auid hữu ích hơn uid khi quy trách nhiệm?',
        ['auid tracks the effective identity after each sudo call|||auid theo dõi danh tính hiệu lực sau mỗi lệnh sudo', 'auid tracks the original login across sudo or su|||auid theo dõi lần đăng nhập gốc qua sudo hoặc su', 'auid identifies the process that wrote the record|||auid nhận diện tiến trình ghi bản ghi', 'auid changes to root whenever the command uses sudo|||auid đổi thành root mỗi khi lệnh dùng sudo'], 1,
        'EN: uid becomes 0 after sudo; auid keeps the original login account (Lessons 8.4, 14.3).|||VI: uid thành 0 sau sudo; auid giữ tài khoản đăng nhập gốc (bài 8.4, 14.3).'),
      C('A log file has been replaced but rsyslog still has the unlinked inode open. Which command lists such open files?|||File log đã bị thay nhưng rsyslog vẫn mở inode bị gỡ liên kết. Lệnh nào liệt kê các file mở kiểu này?',
        ['lsof +L1|||lsof +L1', 'ls -la /var/log|||ls -la /var/log', 'tail -f auth.log|||tail -f auth.log', 'journalctl --verify|||journalctl --verify'], 0,
        'EN: sed -i replaces the file (new inode); rsyslog’s open descriptor still points to the old, unlinked inode — lsof +L1 lists open files with link count 0 (Chapter 18).|||VI: sed -i thay tệp (inode mới); bộ mô tả tệp rsyslog đang mở vẫn trỏ vào inode cũ đã bị gỡ — lsof +L1 liệt kê tệp đang mở có số liên kết 0 (Chương 18).'),
      C('Which nginx variable measures the time spent receiving the full upstream response?|||Biến nginx nào đo thời gian nhận toàn bộ phản hồi từ upstream?',
        ['$request_time|||$request_time', '$upstream_connect_time|||$upstream_connect_time', '$upstream_response_time|||$upstream_response_time', '$upstream_header_time|||$upstream_header_time'], 2,
        'EN: $upstream_response_time measures the upstream response interval. $request_time covers the whole client request, while $upstream_header_time stops at the response header.|||VI: $upstream_response_time đo khoảng thời gian phản hồi upstream. $request_time tính cả request của client, còn $upstream_header_time dừng khi nhận header phản hồi.'),
      C('What made Log4Shell (CVE-2021-44228) possible?|||Điều gì khiến Log4Shell (CVE-2021-44228) xảy ra được?',
        ['The logger stored messages without encryption|||Logger lưu thông báo không mã hoá', 'Log4j evaluated lookups in logged message text|||Log4j xử lý lookup trong nội dung log', 'The logger made log files writable by everyone|||Logger cho mọi người ghi vào file log', 'Logback sent messages over an unencrypted UDP link|||Logback gửi thông báo qua UDP không mã hoá'], 1,
        'EN: message lookup substitution let attacker-controlled text trigger a JNDI/LDAP fetch and code loading (Lesson 10.7).|||VI: cơ chế thay thế lookup trong thông điệp cho phép chuỗi kẻ tấn công điều khiển kích hoạt tải JNDI/LDAP và nạp mã (bài 10.7).'),
      C('What is the SLF4J MDC used for in a Spring application?|||SLF4J MDC được dùng làm gì trong ứng dụng Spring?',
        ['Compressing log files after a request finishes|||Nén file log khi request kết thúc', 'Sending log entries to Kafka on every request|||Gửi log tới Kafka ở mỗi request', 'Selecting a different log level for every thread|||Chọn mức log riêng cho từng thread', 'Attaching request context to log entries on a thread|||Gắn ngữ cảnh request vào log của thread'], 3,
        'EN: MDC is a thread-local map printed by the pattern/encoder; clear it at the end of the request (Lesson 10.7).|||VI: MDC là map theo luồng, được pattern/encoder in ra; nhớ xoá ở cuối request (bài 10.7).'),
      C('nginx sets $request_id and forwards it as X-Request-Id to the app, which logs it. What does this give you?|||nginx đặt $request_id và chuyển tiếp thành X-Request-Id cho ứng dụng, ứng dụng ghi lại. Điều này cho bạn gì?',
        ['A cache key for reusing previous HTTP responses|||Key cache để dùng lại phản hồi HTTP trước', 'A login token for authenticating the requesting user|||Token đăng nhập để xác thực người gửi request', 'A shared key for correlating the request across logs|||Key chung để đối chiếu request giữa các log', 'A rotation key for grouping logs by date|||Key xoay log để nhóm theo ngày'], 2,
        'EN: correlation id — used in Chapter 18 to follow a sqlmap request into the app log (Lesson 10.7, Chapter 18).|||VI: correlation id — Chương 18 dùng nó để lần một request sqlmap sang log ứng dụng (bài 10.7, Chương 18).'),
      C('Why should a team inspect a HAR before sharing it with support?|||Vì sao nhóm nên kiểm tra HAR trước khi gửi cho bộ phận hỗ trợ?',
        ['They can include reusable session cookies and tokens|||Chúng có thể chứa cookie phiên và token', 'They always include saved passwords from the browser|||Chúng luôn chứa mật khẩu đã lưu trong trình duyệt', 'They automatically execute JavaScript when opened|||Chúng tự chạy JavaScript khi mở', 'They automatically publish the browser’s history|||Chúng tự công khai lịch sử trình duyệt'], 0,
        'EN: Session tokens can grant access to anyone who receives the file. Inspect URLs, headers and bodies before sharing.|||VI: Token phiên có thể cấp quyền truy cập cho người nhận file. Kiểm tra URL, header và body trước khi chia sẻ.'),
      C('A sample application writes passwords into its internal logs. How should the team prevent and detect recurrence?|||Ứng dụng mẫu ghi mật khẩu vào log nội bộ. Nhóm nên ngăn và phát hiện lỗi lặp lại thế nào?',
        ['Encrypt the log disk and keep raw request bodies|||Mã hoá đĩa log và giữ nguyên body request', 'Rotate logs every day and keep the same fields|||Xoay log mỗi ngày và giữ cùng các trường', 'Switch to JSON and preserve the original values|||Chuyển sang JSON và giữ giá trị gốc', 'Redact secrets before logging and scan for leaks|||Che dữ liệu trước khi ghi và quét rò rỉ'], 3,
        'Remove sensitive values before the logger receives them and test the resulting output for leaks.|||Loại giá trị nhạy cảm trước khi logger nhận rồi kiểm tra đầu ra để phát hiện rò rỉ.'),
      C('A container writes 2 GB a day using json-file without a size limit or external rotation. What happens?|||Container ghi 2 GB mỗi ngày bằng json-file không giới hạn kích thước và không xoay log bên ngoài. Điều gì xảy ra?',
        ['Docker drops all lines above 100 MB|||Docker bỏ mọi dòng sau mốc 100 MB', 'The log grows until the disk fills|||Log lớn dần đến khi đầy đĩa', 'journald rotates the file automatically|||journald tự xoay file', 'Docker compresses the file every hour|||Docker nén file mỗi giờ'], 1,
        'EN: json-file has no max-size by default — set log-opts max-size/max-file (or use the local driver) (Chapter 13, Lab 16).|||VI: json-file mặc định không có max-size — đặt log-opts max-size/max-file (hoặc dùng driver local) (Chương 13, Lab 16).'),
      C('Why should you NOT make request_id a Loki label?|||Vì sao KHÔNG nên đặt request_id làm nhãn (label) của Loki?',
        ['Labels cannot contain hyphens in their values|||Giá trị label không được có dấu gạch nối', 'LogQL cannot filter by indexed labels|||LogQL không thể lọc theo label đã index', 'Unique IDs create too many streams|||ID riêng tạo quá nhiều stream', 'Labels are discarded before ingestion|||Label bị bỏ trước khi nhận dữ liệu'], 2,
        'EN: keep labels few and stable (host, source); search ids with |= or json filters (Chapter 15, Lesson 18.2).|||VI: nhãn ít và ổn định (máy, nguồn); tìm id bằng |= hoặc lọc json (Chương 15, bài 18.2).'),
      C('PostgreSQL logs connections, has log_statement=none and log_min_duration_statement=1000, with no auditing. A new session runs a successful 0.3 s SELECT. What appears?|||PostgreSQL ghi kết nối, đặt log_statement=none và log_min_duration_statement=1000, không audit. Phiên mới chạy SELECT thành công trong 0,3 giây. Log có gì?',
        ['Connection entries without the SELECT|||Mục kết nối, không có câu SELECT', 'The SELECT and its full duration|||Câu SELECT và toàn bộ thời lượng', 'An ERROR entry for the short query|||Mục ERROR cho truy vấn ngắn', 'No entries even for the new connection|||Không có mục nào kể cả kết nối mới'], 0,
        'EN: only statements ≥ 1 s are logged; Chapter 18 caught the COPY only because it took 8.4 s — use pgAudit for sensitive tables (Lessons 12.2, 12.3).|||VI: chỉ câu ≥ 1 giây được ghi; Chương 18 bắt được lệnh COPY chỉ vì nó chạy 8,4 giây — dùng pgAudit cho bảng nhạy cảm (bài 12.2, 12.3).'),
      C('On a lab host, sudo is denied. Which separate permission can still grant host-level control?|||Trên host lab, sudo bị từ chối. Quyền riêng nào vẫn có thể cho phép kiểm soát host?',
        ['Access to a personal SSH key|||Quyền truy cập khoá SSH cá nhân', 'Permission to log in with a password|||Quyền đăng nhập bằng mật khẩu', 'Permission to read system cron schedules|||Quyền đọc lịch cron hệ thống', 'Access to a privileged Docker daemon|||Quyền dùng Docker daemon đặc quyền'], 3,
        'A privileged daemon is a separate trust boundary. Review access to its socket as well as sudo permissions.|||Daemon có đặc quyền là một ranh giới tin cậy riêng. Cần kiểm tra quyền truy cập socket của nó cùng với quyền sudo.'),
      C('In a lab, auth.log was replaced and new entries reappeared only after rsyslog reopened its files. Why was there a gap?|||Trong lab, auth.log bị thay và mục mới chỉ xuất hiện lại sau khi rsyslog mở lại file. Vì sao có khoảng trống?',
        ['logrotate removed all matching entries by IP address|||logrotate xoá mọi mục khớp theo địa chỉ IP', 'rsyslog kept writing to the old unlinked inode|||rsyslog tiếp tục ghi vào inode cũ đã gỡ liên kết', 'journald stopped collecting events for every service|||journald ngừng thu sự kiện của mọi dịch vụ', 'The clock jumped forward and skipped a time window|||Đồng hồ nhảy tới và bỏ qua một khoảng thời gian'], 1,
        'EN: proven by stat (Birth 16:19:55Z), the cron heartbeat gap and the journal still having those lines (Lesson 18.3, Q7).|||VI: chứng minh bằng stat (Birth 16:19:55Z), nhịp cron bị đứt và journal vẫn còn các dòng đó (bài 18.3, câu 7).'),
      C('How did the capstone estimate a 97-second clock skew between a router and a Windows host?|||Bài tổng kết ước lượng độ lệch 97 giây giữa router và máy Windows thế nào?',
        ['Ask the ISP for the local router’s timezone|||Hỏi ISP về múi giờ router nội bộ', 'Compare unrelated requests in two access logs|||So request không liên quan trong hai access log', 'Match the same TCP connection in two logs|||So timestamp cùng kết nối TCP trong hai log', 'Read the configured NTP server name on the router|||Đọc tên server NTP đã cấu hình trên router'], 2,
        'EN: 15 pairs, −98.1 to −97.2 s; the config only tells you NTP is off, not by how much (Lesson 18.2).|||VI: 15 cặp, từ −98,1 tới −97,2 giây; cấu hình chỉ cho biết NTP tắt, không cho biết lệch bao nhiêu (bài 18.2).'),
      C('In the capstone Docker network, what was 172.18.0.1 when PostgreSQL saw connections from .1 and .3?|||Trong mạng Docker của bài tổng kết, 172.18.0.1 là gì khi PostgreSQL thấy kết nối từ .1 và .3?',
        ['The Docker bridge gateway on the host|||Gateway Docker bridge trên host', 'The external client’s public IP address|||IP công khai của client bên ngoài', 'The application container’s own address|||Địa chỉ riêng của container ứng dụng', 'The physical router on the office network|||Router vật lý trong mạng văn phòng'], 0,
        'EN: the app container connects directly (172.18.0.3); host processes go through docker-proxy and appear as the gateway — the web shell’s psql did (Lesson 18.3, Q11).|||VI: container ứng dụng kết nối trực tiếp (172.18.0.3); tiến trình trên máy chủ đi qua docker-proxy nên hiện là cổng bridge — psql của webshell là như vậy (bài 18.3, câu 11).'),
      C('Under the PCI DSS 10.5.1 rule discussed in the lesson, how long must audit logs be retained?|||Theo quy tắc PCI DSS 10.5.1 trong bài, log audit cần được giữ bao lâu?',
        ['At least 3 months, with the latest month readily available|||Ít nhất 3 tháng, tháng gần nhất sẵn để truy cập', 'At least 7 years, with all records immediately available|||Ít nhất 7 năm, mọi bản ghi sẵn để truy cập', 'At least 30 days, with the latest week readily available|||Ít nhất 30 ngày, tuần gần nhất sẵn để truy cập', 'At least 12 months, with the latest 3 readily available|||Ít nhất 12 tháng, 3 tháng gần nhất sẵn để truy cập'], 3,
        'EN: an international example; Vietnamese rules and contracts may require other periods (Chapter 16).|||VI: ví dụ quốc tế; quy định Việt Nam và hợp đồng có thể yêu cầu khác (Chương 16).'),
      C('A team sends a log archive for investigation. What should you do first to preserve evidence?|||Nhóm gửi archive log để điều tra. Nên làm gì đầu tiên để bảo toàn bằng chứng?',
        ['Record the source and hash the originals before analysis|||Ghi nguồn và tính hash bản gốc trước khi phân tích', 'Search the original files for the word hack first|||Tìm từ hack trong file gốc trước', 'Open the archive and edit timestamps into one timezone|||Mở archive rồi sửa timestamp về một múi giờ', 'Import all files into a spreadsheet and remove duplicates|||Nhập mọi file vào bảng tính rồi xoá dòng trùng'], 0,
        'EN: preserve first (chain of custody), then time zones, then questions and search (Lessons 18.1–18.2).|||VI: bảo toàn trước (chuỗi lưu giữ), rồi múi giờ, rồi mới đặt câu hỏi và tìm (bài 18.1–18.2).'),
    ],
  },
};
