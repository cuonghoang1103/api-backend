/**
 * 10.11 — Kiểm tra Chương 10 (soạn 24/11/2026). 12 câu; mọi đáp số dựa trên output thật của OUT['s10/*'].
 * Phân bố đáp án: A ×3 (2, 7, 11) · B ×3 (1, 5, 10) · C ×3 (3, 8, 12) · D ×3 (4, 6, 9).
 */
export default {
  title: '10.11 — Chapter 10 quiz|||10.11 — Kiểm tra Chương 10',
  slug: 'log-10-11-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Mười hai câu: ai sinh ra 499/502/504, urt=- nghĩa là gì, đọc rt và urt, connect() failed (111), jq dừng ở dòng không phải JSON, request id giữa nginx và app, chuỗi Caused by của Java, placeholder {} của SLF4J, MDC qua @Async, additivity, Log4Shell và log-api vs log-core, chèn log bằng ký tự xuống dòng.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>Web server and application logs</h2>
<p class="lead">Twelve questions built on the real output of this chapter's lab. Think about which component wrote each line before you answer.</p>
<h3>Self-check before you start</h3>
<ul>
<li>For any status code I can say who produced it and which log I open next.</li>
<li>I can tell "slow in the app" from "slow to the client" with rt and urt.</li>
<li>I can follow one request id from nginx into a Node or Spring log.</li>
<li>I read Java stack traces from the last "Caused by".</li>
<li>I can configure Logback appenders, levels, MDC and rolling files, and I know the SLF4J traps.</li>
<li>I can explain Log4Shell and find its traces; I recognise scanners, password spraying and log injection.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Log web server và log ứng dụng</h2>
<p class="lead">Mười hai câu dựa trên output thật của lab trong chương. Trước khi trả lời, hãy nghĩ xem thành phần nào đã viết ra dòng đó.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Với bất kỳ mã trạng thái nào, tôi nói được ai sinh ra nó và tiếp theo phải mở log nào.</li>
<li>Tôi phân biệt được "chậm trong app" với "chậm khi gửi về khách" bằng rt và urt.</li>
<li>Tôi lần theo được một request id từ nginx sang log Node hoặc Spring.</li>
<li>Tôi đọc stack trace Java từ dòng "Caused by" cuối cùng.</li>
<li>Tôi cấu hình được appender, mức log, MDC và rolling file của Logback, và biết các bẫy của SLF4J.</li>
<li>Tôi giải thích được Log4Shell và tìm được dấu vết của nó; tôi nhận ra máy quét, password spraying và chèn log.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 1080,
    questions: [
      {
        question: 'An nginx access line ends with "499 0 … rt=0.500 urt=0.500". What happened?|||Một dòng access của nginx kết thúc bằng "499 0 … rt=0.500 urt=0.500". Chuyện gì đã xảy ra?',
        options: [
          'The application returned an HTTP 499 response|||Ứng dụng trả phản hồi HTTP 499',
          'The client disconnected before nginx could respond|||Client ngắt trước khi nginx kịp trả lời',
          'The proxy read timeout expired after half a second|||Proxy hết thời gian chờ đọc sau nửa giây',
          'The rate limiter rejected the request after a delay|||Giới hạn tốc độ từ chối request sau một khoảng chờ',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: 499 is nginx-only: client closed request. The upstream time equals the request time because nginx stopped the upstream request when the client left. A timeout would be 504; a rate limit 429/503 with urt=-.|||VI: 499 là mã riêng của nginx: khách đóng request. Thời gian upstream bằng thời gian request vì nginx dừng request sang upstream khi khách bỏ đi. Hết giờ chờ sẽ là 504; giới hạn tốc độ là 429/503 với urt=-.',
      },
      {
        question: 'In Lab 10, a burst of 502s comes with "connect() failed (111: Connection refused) while connecting to upstream". The most likely cause is…|||Trong Lab 10, một loạt 502 đi kèm "connect() failed (111: Connection refused) while connecting to upstream". Nguyên nhân khả dĩ nhất là…',
        options: [
          'Nothing was listening on the target port|||Không có dịch vụ nghe ở cổng đích',
          'The app accepted the connection but responded slowly|||App nhận kết nối nhưng phản hồi chậm',
          'The client sent a body larger than the limit|||Client gửi body vượt giới hạn',
          'The proxy could not resolve the upstream name|||Proxy không phân giải được tên upstream',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: errno 111 = ECONNREFUSED: the host answered "no listener". In the lab the Node process had died from an unhandled rejection and restarted 3 s later. Slow app = 504 "upstream timed out (110)"; large body = 413.|||VI: errno 111 = ECONNREFUSED: máy trả lời "không có ai lắng nghe". Trong lab, tiến trình Node đã chết vì một rejection không được xử lý và khởi động lại sau 3 giây. App chậm = 504 "upstream timed out (110)"; body quá lớn = 413.',
      },
      {
        question: 'A large response has rt=2.400 and urt=0.020. With no proxy queueing, which path likely accounts for the gap?|||Phản hồi lớn có rt=2.400 và urt=0.020. Nếu proxy không xếp hàng, đoạn nào có thể chiếm phần chênh lệch?',
        options: [
          'In the app’s database query|||Trong truy vấn DB của app',
          'In the upstream response time|||Trong thời gian phản hồi upstream',
          'Between nginx and the client|||Giữa nginx và client',
          'In the upstream TLS handshake|||Trong bắt tay TLS của upstream',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: The app answered in 20 ms (urt). rt ≫ urt means the time was spent receiving the request or sending the response to the client. The app team is not the place to start.|||VI: App trả lời trong 20 ms (urt). rt ≫ urt nghĩa là thời gian tiêu vào việc nhận request hoặc gửi phản hồi về khách. Không nên bắt đầu từ đội app.',
      },
      {
        question: 'jq -c \'select(.level >= 50) | .msg\' app.log prints 8 lines, then "parse error: Invalid numeric literal at line 109". What is the right conclusion?|||jq -c \'select(.level >= 50) | .msg\' app.log in 8 dòng, rồi "parse error: Invalid numeric literal at line 109". Kết luận đúng là gì?',
        options: [
          'The file contains exactly eight matching errors|||File có đúng tám lỗi khớp',
          'The parser skipped line 109 and processed all later lines|||Parser bỏ dòng 109 và xử lý mọi dòng sau',
          'The error confirms a malformed numeric field in pino|||Lỗi xác nhận trường số sai định dạng trong pino',
          'Parsing stopped, so later records may be missing|||Parser dừng nên có thể thiếu bản ghi sau',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Node printed a plain-text crash report into the same file. jq stops at the first non-JSON line, so the 8 results are only the part before the crash; with fromjson? the real count was 58 error records.|||VI: Node in báo cáo sập dạng chữ vào cùng tệp. jq dừng ở dòng không phải JSON đầu tiên, nên 8 kết quả chỉ là phần trước cú sập; với fromjson? con số thật là 58 bản ghi lỗi.',
      },
      {
        question: 'In the lab, which shared field let grep identify one request in both nginx and Node logs?|||Trong lab, trường chung nào giúp grep nhận diện cùng request trong log nginx và Node?',
        options: [
          'Both logs used the same millisecond timestamp|||Cả hai log dùng cùng timestamp mili giây',
          'Both logs carried the same request ID|||Cả hai log chứa cùng request ID',
          'Each request had a unique client IP address|||Mỗi request có IP client riêng',
          'The Node app read nginx’s access log directly|||App Node đọc trực tiếp access log nginx',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: A shared request id is the "tracking number". Timestamps differ slightly between components and IPs repeat. In Spring the same idea is MDC requestId and the traceId from Micrometer Tracing.|||VI: Request id dùng chung chính là "mã vận đơn". Mốc thời gian giữa các thành phần lệch nhau chút ít, còn IP thì lặp lại. Trong Spring cùng ý tưởng đó là requestId trong MDC và traceId của Micrometer Tracing.',
      },
      {
        question: 'A Java stack trace: "OrderLoadException: cannot load order 13 … Caused by: IllegalStateException: bad price row … Caused by: NumberFormatException: For input string: "13.5"". What do you fix first?|||Một stack trace Java: "OrderLoadException: cannot load order 13 … Caused by: IllegalStateException: bad price row … Caused by: NumberFormatException: For input string: "13.5"". Bạn sửa cái gì trước?',
        options: [
          'The outer OrderLoadException at the top|||OrderLoadException bên ngoài ở đầu trace',
          'The most numerous Tomcat stack frames|||Các frame Tomcat chiếm đa số',
          'The intermediate IllegalStateException wrapper|||Lớp bọc IllegalStateException ở giữa',
          'The decimal input passed to an integer parser|||Số thập phân truyền cho parser số nguyên',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Read Java chains from the last "Caused by" — the root cause. Upper exceptions are wrappers that add context. Then find the first frame in your own package for file and line.|||VI: Đọc chuỗi Java từ "Caused by" cuối cùng — nguyên nhân gốc. Các ngoại lệ phía trên là lớp bọc thêm ngữ cảnh. Sau đó tìm khung đầu tiên thuộc package của bạn để có tệp và dòng.',
      },
      {
        question: 'With the level at INFO, LogBench measured about 342 ms for log.debug("cart = " + cart) but about 0.1 ms for log.debug("cart = {}", cart). Why?|||Với mức INFO, LogBench đo được khoảng 342 ms cho log.debug("cart = " + cart) nhưng chỉ khoảng 0,1 ms cho log.debug("cart = {}", cart). Vì sao?',
        options: [
          'Concatenation calls toString before the level check|||Nối chuỗi gọi toString trước khi xét mức log',
          'The first form writes to disk even at INFO|||Dạng đầu vẫn ghi xuống đĩa ở mức INFO',
          'SLF4J caches the formatted value on the second call|||SLF4J cache giá trị đã format ở lần gọi thứ hai',
          'The placeholder forces a faster disk flush|||Placeholder buộc flush đĩa nhanh hơn',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Nothing was written in either case. Java evaluates arguments before the call, so "+" ran the expensive toString 200 000 times. Use {} placeholders; use isDebugEnabled() when computing the argument itself is expensive.|||VI: Cả hai trường hợp đều không ghi gì. Java tính đối số trước khi gọi hàm, nên "+" chạy toString đắt đỏ 200 000 lần. Dùng chỗ giữ chỗ {}; dùng isDebugEnabled() khi chính việc tính đối số đã đắt.',
      },
      {
        question: 'After an @Async call, the log line on thread mail-1 shows [rid=] (empty) while the request thread showed rid=req-c0ffee03. What is missing?|||Sau một lời gọi @Async, dòng log trên luồng mail-1 hiện [rid=] (rỗng) trong khi luồng request hiện rid=req-c0ffee03. Thiếu gì?',
        options: [
          'A new MDC key for the same request identifier|||Key MDC mới cho cùng mã request',
          'A separate logger for every worker thread|||Logger riêng cho từng worker thread',
          'A TaskDecorator that propagates MDC to the worker|||TaskDecorator truyền MDC sang worker',
          'A response header with the request identifier|||Header phản hồi chứa mã request',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: MDC lives in a ThreadLocal; work handed to another thread does not carry it. The lab ran the same app with MDC_DECORATOR=false to show exactly this.|||VI: MDC sống trong ThreadLocal; công việc giao sang luồng khác không mang theo nó. Lab đã chạy cùng app với MDC_DECORATOR=false để cho thấy đúng điều này.',
      },
      {
        question: 'How do you stop duplicate MailService output while keeping its own CONSOLE appender and the root configuration?|||Làm sao ngăn MailService in trùng mà vẫn giữ CONSOLE riêng và cấu hình root?',
        options: [
          'Set additivity="true" on MailService|||Đặt additivity="true" trên MailService',
          'Set the root level to WARN instead of INFO|||Đặt level root là WARN thay vì INFO',
          'Wrap both appenders in AsyncAppender|||Bọc cả hai appender bằng AsyncAppender',
          'Set additivity="false" on the MailService logger|||Đặt additivity="false" trên MailService',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Additivity (default true) passes each event to the parent’s appenders too. Turning it off stops the event at the child logger. Lowering root would hide other INFO logs.|||VI: Additivity (mặc định true) còn chuyển mỗi sự kiện lên appender của cha. Tắt nó đi thì sự kiện dừng ở logger con. Hạ mức root sẽ làm mất các log INFO khác.',
      },
      {
        question: 'A Spring Boot app uses log4j-api and log4j-to-slf4j with Logback, without log4j-core. What does this mean for CVE-2021-44228?|||App Spring Boot dùng log4j-api và log4j-to-slf4j với Logback, không có log4j-core. Điều đó có nghĩa gì với CVE-2021-44228?',
        options: [
          'The API jar alone contains the vulnerable lookup|||Chỉ jar API đã chứa lookup bị lỗi',
          'The affected lookup implementation is absent|||Thiếu phần cài đặt lookup bị ảnh hưởng',
          'The bridge enables the vulnerable lookup on Java 8|||Bridge bật lookup bị lỗi trên Java 8',
          'The output format determines whether the flaw applies|||Định dạng đầu ra quyết định lỗi có áp dụng không',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Log4Shell is in log4j-core ≤ 2.14.1 (fully fixed through 2.17.1). log4j-api + log4j-to-slf4j is Spring Boot’s default bridge. Still keep dependencies up to date and check with mvn dependency:tree.|||VI: Log4Shell nằm ở log4j-core ≤ 2.14.1 (vá hoàn chỉnh qua tới 2.17.1). log4j-api + log4j-to-slf4j là cầu nối mặc định của Spring Boot. Vẫn phải cập nhật phụ thuộc và kiểm tra bằng mvn dependency:tree.',
      },
      {
        question: 'What behaviour in the isolated Log4j 2.14.1 demo made untrusted message text dangerous?|||Hành vi nào trong demo Log4j 2.14.1 cô lập khiến nội dung thông báo không tin cậy trở nên nguy hiểm?',
        options: [
          'The logger evaluated message text as a lookup|||Logger diễn giải nội dung thông báo thành lookup',
          'The logger rejected every message containing a variable|||Logger từ chối mọi thông báo chứa biến',
          'The logger printed all placeholders as literal text|||Logger in mọi placeholder thành văn bản nguyên dạng',
          'The logger changed the log level for each message|||Logger đổi mức log cho từng thông báo',
        ],
        correctIndex: 0, points: 1,
        explanation: 'The demo showed that the logging library interpreted part of the input rather than treating the whole message as plain text.|||Demo cho thấy thư viện log diễn giải một phần đầu vào thay vì coi toàn bộ thông báo là văn bản thuần.',
      },
      {
        question: 'A test username contains a newline followed by text that looks like another log entry. Which output can create a fake second record?|||Tên thử nghiệm có ký tự xuống dòng rồi đến nội dung giống bản ghi log mới. Đầu ra nào có thể tạo bản ghi thứ hai giả?',
        options: [
          'The JSON logger that escapes newline characters|||Logger JSON escape ký tự xuống dòng',
          'Both loggers because they print the same username|||Cả hai logger vì cùng in tên người dùng',
          'The plain-text logger that preserves raw newlines|||Logger văn bản thuần giữ nguyên ký tự xuống dòng',
          'Neither logger because usernames cannot span lines|||Không logger nào vì tên người dùng không thể nhiều dòng',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Log injection (CWE-117). JSON escapes \\n, so pino kept one record (level 40) with the forged text inside the user field. For text logs, escape CR/LF before writing; also escape HTML in log viewers.|||VI: Chèn log (CWE-117). JSON thoát \\n, nên pino giữ một bản ghi (mức 40) với đoạn chữ giả nằm trong trường user. Với log chữ, phải thoát CR/LF trước khi ghi; trình xem log cũng phải thoát HTML.',
      },
    ],
  },
};
