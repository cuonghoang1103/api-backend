/**
 * 6.6 — Kiểm tra Chương 6 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 6.1–6.5
 * (curl 8.18, nginx 1.27.5, API node:http Node 22, Spring Boot 4.1.1, Chrome 150 + CDP). Phân bố đáp án: A3 B3 C2 D2.
 */
export default {
  title: '6.6 — Chapter 6 quiz|||6.6 — Kiểm tra Chương 6',
  slug: 'dbg-6-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: curl exit 7 với 28, 502 mà log app ghi 200, 504 và việc vẫn chạy tiếp, 404 do ai nói, -d gửi form, Copy as cURL rút gọn, id 64 bit bị JavaScript làm tròn, giờ không múi giờ lệch 7 tiếng, POST bị 301 thành GET, correlation ID bị mất ở chặng giữa, lỗi 400 trơn của Spring.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from runs in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I name the failing layer (DNS, TCP, TLS, proxy, app) from one line of client output or one proxy log line.</li>
<li>I turn a browser request into a minimal curl and know four ways a curl reproduction can lie.</li>
<li>I recognise big-number, encoding and time-zone bugs from their symptoms and know the contract that prevents each.</li>
<li>I can follow one request through nginx, Node and Spring with a correlation id, and I know where ids get lost.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các lần chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi gọi tên được tầng hỏng (DNS, TCP, TLS, proxy, app) từ một dòng output của client hoặc một dòng log của proxy.</li>
<li>Tôi biến được một request của trình duyệt thành curl tối giản và biết bốn cách một bản tái hiện bằng curl nói dối.</li>
<li>Tôi nhận ra lỗi số lớn, mã hoá ký tự, múi giờ qua triệu chứng và biết hợp đồng nào chặn từng loại.</li>
<li>Tôi lần theo được một request qua nginx, Node và Spring bằng correlation id, và biết id hay bị mất ở đâu.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'In the lab, curl immediately fails to connect on one port and times out on another host. How do codes 7 and 28 differ?|||Trong lab, curl báo không kết nối được ngay ở một cổng và hết thời gian chờ với máy khác. Mã 7 và 28 khác nhau thế nào?',
        options: [
          '7 is a connection failure, 28 is a timeout|||7 là lỗi kết nối, 28 là hết thời gian chờ',
          '7 is an HTTP error, 28 is a DNS failure|||7 là lỗi HTTP, 28 là lỗi DNS',
          '7 is a TLS failure, 28 is an HTTP error|||7 là lỗi TLS, 28 là lỗi HTTP',
          '7 is a timeout, 28 is a connection failure|||7 là hết thời gian chờ, 28 là lỗi kết nối',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Below HTTP there is no status code. Refused (7) is fast: the target kernel rejected the connection, so the process is down or bound elsewhere. Timeout (28) is slow: packets vanish — firewall, security group, wrong IP (lesson 6.1).|||VI: Dưới tầng HTTP thì không có mã trạng thái. Bị từ chối (7) đến ngay: nhân hệ điều hành máy đích từ chối kết nối, nên tiến trình đã chết hoặc nghe chỗ khác. Hết giờ (28) thì chậm: gói tin biến mất — tường lửa, security group, sai IP (bài 6.1).',
      },
      {
        question: 'Users get 502 on /api/header-to. The Node app log for that request says status 200. What do you check next?|||Người dùng nhận 502 ở /api/header-to. Log app Node của đúng request đó ghi status 200. Bạn xem gì tiếp?',
        options: [
          'The API’s success log for the same request|||Log thành công của API cho cùng request',
          'The database slow query log|||Log truy vấn chậm của CSDL',
          'The matching entry in nginx error.log|||Mục tương ứng trong error.log của nginx',
          'The browser’s local storage|||Bộ nhớ local storage của trình duyệt',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 502 is written by the proxy, so its error log names the cause. In lesson 6.1 the app answered 200 with a 16 KB header; nginx refused it (proxy_buffer_size) and returned 502. Never close a 502 by reading only the app log.|||VI: 502 do proxy viết, nên error log của proxy gọi tên nguyên nhân. Ở bài 6.1 app trả 200 kèm một header 16 KB; nginx từ chối (proxy_buffer_size) và trả 502. Đừng bao giờ đóng một ticket 502 chỉ bằng việc đọc log app.',
      },
      {
        question: 'A "send invoice email" endpoint sometimes returns 504 after exactly 60 s. Users click again. What is the most likely consequence?|||Endpoint "gửi email hoá đơn" thỉnh thoảng trả 504 sau đúng 60 s. Người dùng bấm lại. Hậu quả dễ xảy ra nhất là gì?',
        options: [
          'The gateway cancels the first send automatically|||Gateway tự huỷ lượt gửi đầu',
          'The first send may finish and cause duplicates|||Lượt gửi đầu có thể hoàn tất, gây trùng email',
          'The browser retries the original request by itself|||Trình duyệt tự thử lại request gốc',
          'The proxy guarantees exactly one email per user|||Proxy đảm bảo mỗi user chỉ nhận một email',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: 504 means the proxy stopped waiting (proxy_read_timeout), not that the work stopped. In lesson 6.1 the app finished after nginx had already returned 504. Make such operations idempotent and move slow work to a background job.|||VI: 504 nghĩa là proxy thôi chờ (proxy_read_timeout), không phải việc đã dừng. Ở bài 6.1 app làm xong sau khi nginx đã trả 504. Hãy làm thao tác đó idempotent và chuyển việc chậm sang job chạy nền.',
      },
      {
        question: 'In the lab, three 404 bodies show a missing room (a), an unknown API route (b) and the default nginx HTML page (c). Which layer generated each?|||Trong lab, ba phản hồi 404 lần lượt báo thiếu phòng (a), sai route API (b) và trang HTML mặc định nginx (c). Tầng nào tạo từng phản hồi?',
        options: [
          'a and b came from nginx, c from the app|||a và b từ nginx, c từ ứng dụng',
          'a and c came from the app, b from nginx|||a và c từ ứng dụng, b từ nginx',
          'b and c came from the app, a from nginx|||b và c từ ứng dụng, a từ nginx',
          'a and b came from the app, c from nginx|||a và b từ ứng dụng, c từ nginx',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: A proxy adds its Server header to every response it relays, so the header does not tell who answered. The body does: the app\'s JSON format vs nginx\'s HTML page (lesson 6.1).|||VI: Proxy gắn header Server cho mọi response nó chuyển qua, nên header đó không cho biết ai trả lời. Body mới cho biết: JSON đúng kiểu của app khác với trang HTML của nginx (bài 6.1).',
      },
      {
        question: 'The API parses only application/json. Why does curl -d with the same JSON fail when Postman succeeds?|||API chỉ đọc application/json. Vì sao curl -d với cùng JSON lại lỗi khi Postman thành công?',
        options: [
          'The default Content-Type for -d is form data|||Cờ -d mặc định gửi kiểu form',
          'Curl removes the JSON keys from the payload|||Curl xoá khoá JSON khỏi dữ liệu gửi',
          'Postman fills in all required fields automatically|||Postman tự điền đủ trường bắt buộc',
          'The API rejects all requests from curl|||API từ chối mọi request từ curl',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: The server reads the body according to Content-Type. curl -v shows "> Content-Type: application/x-www-form-urlencoded"; --json sets application/json (lesson 6.2). A browser fetch with a string body sends text/plain (Lab 6.5).|||VI: Server đọc body theo Content-Type. curl -v cho thấy "> Content-Type: application/x-www-form-urlencoded"; --json đặt application/json (bài 6.2). fetch của trình duyệt với body chuỗi thì gửi text/plain (Lab 6.5).',
      },
      {
        question: 'After masking secrets in a copied curl request, how do you isolate the headers needed to reproduce the failure?|||Sau khi che secret trong request curl đã chép, làm sao tìm các header cần để tái hiện lỗi?',
        options: [
          'Paste the full command into a public issue|||Dán cả lệnh vào issue công khai',
          'Remove one header at a time and retest|||Bỏ từng header rồi thử lại',
          'Recreate the request from memory|||Tạo lại request theo trí nhớ',
          'Disable TLS checks before retrying|||Tắt kiểm tra TLS trước khi thử lại',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Reducing header by header is the diagnosis: the header whose removal flips the result is part of the bug (Lab 6.5: Content-Type, Cookie). The raw copy contains cookies and tokens — mask before sharing (lesson 6.2).|||VI: Rút gọn từng header một chính là chẩn đoán: header nào xoá đi mà kết quả đổi thì nó là một phần của lỗi (Lab 6.5: Content-Type, Cookie). Bản chép thô chứa cookie và token — che trước khi chia sẻ (bài 6.2).',
      },
      {
        question: 'Spring returns {"id":1864276489217638401,…}. The front end opens the detail page with id 1864276489217638400 and gets 404. What is the best contract fix?|||Spring trả {"id":1864276489217638401,…}. Front-end mở trang chi tiết với id 1864276489217638400 và nhận 404. Cách sửa hợp đồng tốt nhất là gì?',
        options: [
          'Parse the ID with parseFloat|||Đọc ID bằng parseFloat',
          'Round the ID before building the URL|||Làm tròn ID trước khi tạo URL',
          'Send the ID as a JSON string|||Gửi ID dưới dạng chuỗi JSON',
          'Convert the ID to a smaller integer|||Đổi ID sang số nguyên nhỏ hơn',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: JS numbers are exact only up to 2^53 − 1; JSON.parse rounds the 64-bit id to the nearest double. Strings keep every digit for every client. A consumer you control can also read ctx.source in a JSON.parse reviver (lesson 6.3).|||VI: Số JS chỉ chính xác tới 2^53 − 1; JSON.parse làm tròn id 64 bit về số double gần nhất. Chuỗi giữ đủ chữ số cho mọi client. Phía dùng mà bạn kiểm soát cũng có thể đọc ctx.source trong reviver của JSON.parse (bài 6.3).',
      },
      {
        question: 'The booking form sends "2026-11-26T08:00" (no offset). On the developer\'s laptop the booking shows 08:00; in production it shows 15:00 for users in Vietnam. Why?|||Form đặt lượt gửi "2026-11-26T08:00" (không có độ lệch). Trên laptop của dev lượt hiện 08:00; trên production người dùng Việt Nam thấy 15:00. Vì sao?',
        options: [
          'The production database adds an extra hour|||CSDL production cộng thêm một giờ',
          'The machines parse the local time in different zones|||Hai máy đọc giờ cục bộ theo múi giờ khác nhau',
          'The browser always adds seven hours to timestamps|||Trình duyệt luôn cộng bảy giờ vào timestamp',
          'The proxy replaces the time with its own clock|||Proxy thay thời gian bằng đồng hồ riêng',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Without an offset the value is "local time" — local to whichever process parses it. Send instants with Z or +07:00, convert in the browser with toISOString(), reject offset-less strings in the API (lesson 6.3, BUG-602).|||VI: Không có độ lệch thì giá trị là "giờ địa phương" — địa phương của tiến trình nào đọc nó. Gửi thời điểm kèm Z hoặc +07:00, đổi ở trình duyệt bằng toISOString(), API từ chối chuỗi không có độ lệch (bài 6.3, BUG-602).',
      },
      {
        question: 'Network shows: POST /api/dat-cho/1/ghi-chu/ → 301, then GET /api/dat-cho/1/ghi-chu → 200. The UI says "saved", nothing is saved. What happened?|||Network hiện: POST /api/dat-cho/1/ghi-chu/ → 301, rồi GET /api/dat-cho/1/ghi-chu → 200. Giao diện báo "đã lưu", không có gì được lưu. Chuyện gì đã xảy ra?',
        options: [
          'The API repeated the POST after the redirect|||API lặp POST sau khi chuyển hướng',
          'The browser cached the successful POST|||Trình duyệt lưu cache POST thành công',
          'The browser blocked the request at preflight|||Trình duyệt chặn request ở bước preflight',
          'The redirect turned the POST into a GET|||Chuyển hướng đã đổi POST thành GET',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: After 301/302 browsers (and curl -L) change POST to GET and drop the body. Keep API URLs out of SEO rewrites; if a redirect is needed, 307/308 preserve method and body (Lab 6.5, BUG-603).|||VI: Sau 301/302, trình duyệt (và curl -L) đổi POST thành GET và bỏ body. Đừng để URL của API dính rewrite SEO; nếu thật sự cần chuyển hướng, 307/308 giữ nguyên method và body (Lab 6.5, BUG-603).',
      },
      {
        question: 'A customer\'s reference code is found only in the Node gateway log ("hoa-don returned 500"); the Spring log has the stack trace but with rid=-. Which pair of fixes addresses both problems?|||Mã tham chiếu của khách chỉ tìm thấy trong log cổng Node ("hoa-don trả 500"); log Spring có stack trace nhưng rid=-. Cặp sửa nào giải quyết cả hai vấn đề?',
        options: [
          'Forward the request ID and log errors before MDC cleanup|||Chuyển tiếp request ID và ghi lỗi trước khi dọn MDC',
          'Raise the log level and keep each service ID separate|||Tăng mức log rồi giữ ID riêng cho mỗi service',
          'Generate new IDs in each service and log them on exit|||Sinh ID mới ở từng service rồi ghi log khi thoát',
          'Match timestamps and replace error logs with metrics|||So timestamp rồi thay log lỗi bằng chỉ số',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: The id stops at the first hop that does not forward it, and Tomcat logs uncaught exceptions after the filter has cleared MDC (lesson 6.4: before/after runs). Generating new ids per service is exactly the bug.|||VI: Id dừng ở chặng đầu tiên không chuyền nó, và Tomcat ghi ngoại lệ không bắt sau khi filter đã xoá MDC (bài 6.4: lần chạy trước/sau). Mỗi dịch vụ tự sinh id mới chính là lỗi.',
      },
    ],
  },
};
