/**
 * 1.8 — Kiểm tra Chương 1 (soạn 22/11/2026). 10 câu tình huống; đáp số có lệnh đã chạy thật (OUT['s01/thoi-gian'], OUT['s01/muc-log']).
 * Phân bố đáp án: A ×2 (câu 2, 5) · B ×2 (4, 7) · C ×3 (1, 6, 9) · D ×3 (3, 8, 10).
 */
export default {
  title: '1.8 — Chapter 1 quiz|||1.8 — Kiểm tra Chương 1',
  slug: 'log-1-8-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười tình huống: epoch giây hay mili giây, bẫy date -u, giải mã PRI, mức của pino, máy tự khởi động lại xem log nào, RFC 3164 thiếu gì, bản xuất Windows kiểu Mỹ, nginx báo upstream timed out, 25 lỗi giống nhau, và chứng minh lệch đồng hồ.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 1 · Quiz</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations you will meet for real. Every answer with a number was produced by a command in this chapter. Read the explanation after submitting — especially for questions you got right by guessing.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can name the six fields of a log line and find them in a format I have never seen.</li>
<li>I can translate levels between syslog (0–7), Windows, pino (10–60) and PostgreSQL.</li>
<li>I can read RFC 3164, RFC 5424, JSON lines, logfmt and CEF, and pick a tool for each.</li>
<li>I can convert epoch seconds and milliseconds, and local times without a zone, to UTC correctly.</li>
<li>I can prove a clock offset with an event that two sources recorded.</li>
<li>I know where each kind of log lives and how to check how long it is kept.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 1 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống bạn sẽ gặp thật. Đáp án nào có con số đều do một lệnh trong chương này tạo ra. Đọc phần giải thích sau khi nộp — nhất là những câu bạn đúng nhờ đoán.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi gọi tên được sáu trường của một dòng log và tìm ra chúng trong một định dạng chưa gặp bao giờ.</li>
<li>Tôi dịch được mức log giữa syslog (0–7), Windows, pino (10–60) và PostgreSQL.</li>
<li>Tôi đọc được RFC 3164, RFC 5424, JSON lines, logfmt, CEF và chọn được công cụ cho mỗi loại.</li>
<li>Tôi đổi đúng epoch giây, mili giây, và giờ địa phương không ghi múi giờ sang UTC.</li>
<li>Tôi chứng minh được độ lệch đồng hồ bằng một sự kiện mà hai nguồn cùng ghi.</li>
<li>Tôi biết mỗi loại log nằm ở đâu và kiểm được nó được giữ bao lâu.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'An app log has "time": 1795158253088. A teammate runs date -u -d @1795158253088 and gets "Wed Apr 19 14:18:08 UTC 58856". What happened?|||Log của app có "time": 1795158253088. Bạn cùng nhóm chạy date -u -d @1795158253088 và nhận "Wed Apr 19 14:18:08 UTC 58856". Chuyện gì đã xảy ra?',
        options: [
          'The server clock was set to the wrong year|||Đồng hồ server được đặt sai năm',
          'The 32-bit date limit caused an overflow|||Giới hạn ngày 32 bit gây tràn số',
          'Milliseconds were interpreted as seconds|||Mili giây bị hiểu thành giây',
          'The UTC flag added a time-zone offset|||Cờ UTC cộng thêm độ lệch múi giờ',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Thirteen digits = milliseconds. date -u -d @1795158253 prints Fri Nov 20 07:04:13 UTC 2026. The 2038 problem concerns 32-bit seconds, and -u only chooses how to display, it adds nothing.|||VI: Mười ba chữ số = mili giây. date -u -d @1795158253 in ra Fri Nov 20 07:04:13 UTC 2026. Vấn đề năm 2038 là chuyện số giây 32-bit, còn -u chỉ chọn cách hiển thị, không cộng thêm gì.',
      },
      {
        question: 'An nginx error log uses UTC+07:00 and shows 2026/11/20 14:05:15. What is the UTC timestamp?|||Error log nginx dùng UTC+07:00 và ghi 2026/11/20 14:05:15. Timestamp UTC là gì?',
        options: [
          '2026-11-20T07:05:15Z|||2026-11-20T07:05:15Z',
          '2026-11-20T14:05:15Z|||2026-11-20T14:05:15Z',
          '2026-11-20T21:05:15Z|||2026-11-20T21:05:15Z',
          '2026-11-19T21:05:15Z|||2026-11-19T21:05:15Z',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: nginx error log times are server local time with no offset. Vietnam is UTC+7, so subtract 7 hours: putting TZ="Asia/Ho_Chi_Minh" inside the date string prints 07:05:15Z. The year is in the line (2026/11/20); it is the zone that is missing.|||VI: Giờ trong error log nginx là giờ địa phương của server, không có độ lệch. Việt Nam là UTC+7, nên trừ 7 giờ: đặt TZ="Asia/Ho_Chi_Minh" ngay trong chuỗi ngày giờ thì in ra 07:05:15Z. Năm có trong dòng (2026/11/20); cái thiếu là múi giờ.',
      },
      {
        question: 'A router sends syslog messages that start with <86>. What are the facility and severity?|||Một router gửi thông điệp syslog bắt đầu bằng <86>. Facility và severity là gì?',
        options: [
          'Facility 8, severity 6|||Facility 8, severity 6',
          'Facility 6, severity 2|||Facility 6, severity 2',
          'Facility 11, severity 2|||Facility 11, severity 2',
          'Facility 10, severity 6|||Facility 10, severity 6',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: 86 / 8 = 10 remainder 6 (the shell gives "facility 10, severity 6"). Reading digits separately is the tempting mistake; severity only goes 0–7.|||VI: 86 / 8 = 10 dư 6 (shell in ra "facility 10, severity 6"). Đọc từng chữ số riêng là sai lầm dễ mắc; severity chỉ chạy từ 0 tới 7.',
      },
      {
        question: 'A Node.js app uses pino. jq -r .level app.jsonl | sort | uniq -c prints "695 30", "22 40", "25 50". How many error records are there?|||Một app Node.js dùng pino. jq -r .level app.jsonl | sort | uniq -c in ra "695 30", "22 40", "25 50". Có bao nhiêu bản ghi lỗi?',
        options: [
          '695 records at level 30|||695 bản ghi mức 30',
          '25 records at level 50|||25 bản ghi mức 50',
          '47 records at levels 40 and 50|||47 bản ghi mức 40 và 50',
          '22 records at level 40|||22 bản ghi mức 40',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: pino: 10 trace, 20 debug, 30 info, 40 warn, 50 error, 60 fatal — the opposite direction to syslog, which is exactly why mixing the two scales misleads. Warnings are not errors.|||VI: pino: 10 trace, 20 debug, 30 info, 40 warn, 50 error, 60 fatal — ngược chiều với syslog, chính vì vậy trộn hai thang là dễ nhầm. Cảnh báo không phải lỗi.',
      },
      {
        question: 'Your Windows laptop restarted by itself at night. Which log do you open first?|||Laptop Windows của bạn tự khởi động lại trong đêm. Bạn mở nhật ký nào đầu tiên?',
        options: [
          'Windows Logs → System|||Windows Logs → System',
          'Windows Logs → Security|||Windows Logs → Security',
          'Windows Logs → Application|||Windows Logs → Application',
          'Windows Logs → Setup|||Windows Logs → Setup',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Unexpected restarts leave Kernel-Power 41, EventLog 6008, and for planned ones User32 1074 — all in the System log (Chapter 4). Security is about logons and permissions; apps rarely restart the machine.|||VI: Khởi động lại bất thường để lại Kernel-Power 41, EventLog 6008, còn khởi động lại có chủ đích là User32 1074 — đều ở nhật ký System (Chương 4). Security là chuyện đăng nhập và quyền; app hiếm khi khởi động lại máy.',
      },
      {
        question: 'Which line uses the RFC 3164 timestamp without a year or time zone?|||Dòng nào dùng timestamp RFC 3164 không có năm và múi giờ?',
        options: [
          '{"time":"2026-11-20T02:10:03+07:00","app":"sshd"}|||{"time":"2026-11-20T02:10:03+07:00","app":"sshd"}',
          '<38>1 2026-11-20T02:10:03.512+07:00 web-01 sshd 41001 - - …|||<38>1 2026-11-20T02:10:03.512+07:00 web-01 sshd 41001 - - …',
          '<38>Nov 20 02:10:03 web-01 sshd[41001]: …|||<38>Nov 20 02:10:03 web-01 sshd[41001]: …',
          'CEF:0|OpenBSD|OpenSSH|9.6|100|Login|5|src=192.0.2.1|||CEF:0|OpenBSD|OpenSSH|9.6|100|Login|5|src=192.0.2.1',
        ],
        correctIndex: 2, points: 1,
        explanation: 'RFC 3164 uses Mmm dd hh:mm:ss. RFC 5424 adds a version after PRI and uses a timestamp with a year and zone.|||RFC 3164 dùng Mmm dd hh:mm:ss. RFC 5424 thêm phiên bản sau PRI và dùng timestamp có năm, múi giờ.',
      },
      {
        question: 'An Event Viewer export made on a PC set to UTC+7 shows TimeCreated "11/20/2026 2:07:41 PM". What is it in UTC?|||Một bản xuất Event Viewer làm trên máy đặt UTC+7 ghi TimeCreated "11/20/2026 2:07:41 PM". Đổi ra UTC là bao nhiêu?',
        options: [
          '2026-11-20T14:07:41Z|||2026-11-20T14:07:41Z',
          '2026-11-20T07:07:41Z|||2026-11-20T07:07:41Z',
          '2026-11-20T02:07:41Z|||2026-11-20T02:07:41Z',
          '2026-11-20T21:07:41Z|||2026-11-20T21:07:41Z',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Windows stores UTC but Event Viewer and CSV exports display local time without a zone, US month/day order. PowerShell ConvertTimeToUtc with Asia/Ho_Chi_Minh prints 2026-11-20T07:07:41. Under Vietnamese culture "11/20/2026" is not even a valid date.|||VI: Windows lưu UTC nhưng Event Viewer và bản xuất CSV hiện giờ địa phương không ghi múi giờ, thứ tự tháng/ngày kiểu Mỹ. PowerShell ConvertTimeToUtc với Asia/Ho_Chi_Minh in ra 2026-11-20T07:07:41. Theo văn hoá Việt Nam, "11/20/2026" thậm chí không phải ngày hợp lệ.',
      },
      {
        question: 'nginx’s error log says "upstream timed out (110: Connection timed out) while reading response header from upstream … upstream: http://10.0.0.30:4000/…". Where do you look next?|||Error log nginx ghi "upstream timed out (110: Connection timed out) while reading response header from upstream … upstream: http://10.0.0.30:4000/…". Bạn xem tiếp ở đâu?',
        options: [
          'The nginx process startup logs|||Log khởi động tiến trình nginx',
          'The browser’s local storage records|||Dữ liệu local storage của trình duyệt',
          'The DNS resolver’s query logs|||Log truy vấn của DNS resolver',
          'The upstream application’s request logs|||Log request của ứng dụng upstream',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The source (nginx) is not the subject. nginx is working; the upstream did not send a response header within the timeout, so the app (and then what the app waits for, such as the database) is next. An IP address needs no DNS.|||VI: Nguồn (nginx) không phải chủ thể. nginx vẫn chạy; upstream không gửi phần đầu phản hồi trong thời gian chờ, nên tiếp theo là app (rồi thứ app đang chờ, như CSDL). Địa chỉ IP thì không cần DNS.',
      },
      {
        question: 'The app logs 25 database query failures with distinct request IDs in four minutes. Which hypothesis should you investigate first?|||App ghi 25 lỗi truy vấn DB với request ID khác nhau trong bốn phút. Nên kiểm tra giả thuyết nào trước?',
        options: [
          'A separate code bug in each request|||Lỗi code riêng trong từng request',
          'A single log line duplicated by the collector|||Một dòng log bị collector sao chép nhiều lần',
          'A shared failure affecting multiple database requests|||Một lỗi chung ảnh hưởng nhiều request',
          'A mistaken severity level for normal operations|||Gán nhầm mức độ cho thao tác bình thường',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Count by message, not only by level: identical messages in a short window usually share one root cause (here: the database server lost power). Each line had its own request id, so they are not duplicates.|||VI: Đếm theo thông điệp, đừng chỉ đếm theo mức: thông điệp giống nhau trong một khoảng ngắn thường chung một nguyên nhân gốc (ở đây: server CSDL mất điện). Mỗi dòng có request id riêng, nên không phải ghi trùng.',
      },
      {
        question: 'nginx on proxy-01 logs "no live upstreams" at 14:09:05, but the API’s own journal on api-01 shows it was down only from 14:06:02 to 14:06:07 (both Vietnam time). What is the best conclusion and next step?|||nginx trên proxy-01 ghi "no live upstreams" lúc 14:09:05, nhưng journal của chính API trên api-01 cho thấy nó chỉ chết từ 14:06:02 tới 14:06:07 (cả hai đều giờ Việt Nam). Kết luận và bước tiếp theo tốt nhất là gì?',
        options: [
          'Assume a second crash went unrecorded on api-01|||Giả định api-01 sập lần hai mà không ghi log',
          'Trust the journal because its format is binary|||Tin journal vì định dạng của nó là nhị phân',
          'Convert the proxy timestamp from UTC to local time|||Đổi timestamp proxy từ UTC sang giờ địa phương',
          'Check whether the proxy-01 clock is about three minutes fast|||Kiểm tra đồng hồ proxy-01 có nhanh ba phút không',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: "No live upstreams" only fits the five seconds the API was down; shifting nginx by −180 s makes every nginx line match (the first timeout lands 60 s after the app’s first DB error). A format does not make a clock right, and a second crash would have left journal lines.|||VI: "No live upstreams" chỉ khớp với năm giây API chết; lùi nginx 180 giây thì mọi dòng nginx đều khớp (lần hết giờ đầu tiên rơi đúng 60 giây sau lỗi CSDL đầu tiên của app). Định dạng không làm đồng hồ đúng, và một lần sập thứ hai thì đã để lại dòng trong journal.',
      },
    ],
  },
};
