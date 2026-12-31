/**
 * 9.7 — Kiểm tra Chương 9 (soạn 24/11/2026, agent lgz). 8 câu; mọi đáp số dựa trên output thật OUT['s09/*'] (Lab 9, Chrome 150).
 * Phân bố đáp án: A ×2 (3, 7) · B ×2 (1, 5) · C ×2 (2, 6) · D ×2 (4, 8).
 */
export default {
  title: '9.7 — Chapter 9 quiz|||9.7 — Kiểm tra Chương 9',
  slug: 'log-9-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: 'Tám câu: ai viết dòng Console, mức Verbose bị ẩn, lỗi CORS che lỗi 500, trạng thái -1 trong HAR, chế độ xuất HAR "sanitized" còn sót gì, đọc pha thời gian, nhiễu trong NetLog, và bài học log của vụ Okta 2023.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Quiz</span>
<h2>Console, Network, HAR, NetLog and front-end errors</h2>
<p class="lead">Eight questions built on the real output of Lab 9. For each one, ask: who wrote this line — my code, the browser, or the server?</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can tell lines written by my code from lines written by the browser.</li>
<li>I check the server log by request id before blaming CORS.</li>
<li>I filter HAR failures including status -1/0.</li>
<li>I know what Chrome's sanitised HAR export removes — and what it leaves.</li>
<li>I can say which timing phase points at the server.</li>
<li>I can separate NetLog noise from the error that ended a request.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Console, Network, HAR, NetLog và lỗi phía giao diện</h2>
<p class="lead">Tám câu dựa trên output thật của Lab 9. Với mỗi câu, tự hỏi: ai đã viết dòng này — mã của tôi, trình duyệt, hay máy chủ?</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được dòng do mã của tôi viết với dòng do trình duyệt viết.</li>
<li>Tôi xem log máy chủ theo request id trước khi đổ lỗi cho CORS.</li>
<li>Tôi lọc lỗi trong HAR kể cả trạng thái -1/0.</li>
<li>Tôi biết cách xuất HAR "sanitized" của Chrome bỏ gì — và để lại gì.</li>
<li>Tôi nói được pha thời gian nào chỉ về phía máy chủ.</li>
<li>Tôi tách được nhiễu trong NetLog khỏi lỗi đã kết thúc một request.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      {
        question: 'The Console shows "(network) Failed to load resource: the server responded with a status of 404 (Not Found) — logo-moi.png". Who wrote this line?|||Console hiện "(network) Failed to load resource: the server responded with a status of 404 (Not Found) — logo-moi.png". Ai đã viết dòng này?',
        options: [
          'The application’s console.error call|||Lệnh console.error của ứng dụng',
          'The browser’s network diagnostics|||Chẩn đoán mạng của trình duyệt',
          'The web server’s response headers|||Header phản hồi của web server',
          'The CSP reporting endpoint|||Endpoint nhận báo cáo CSP',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lines tagged (network)/(security)/(javascript) are browser-written; our own lines carry a file:line like app.js:20. The image tag failed before any script ran.|||VI: Dòng gắn (network)/(security)/(javascript) là do trình duyệt viết; dòng của ta có tệp:dòng kiểu app.js:20. Thẻ ảnh hỏng trước khi script nào kịp chạy.',
      },
      {
        question: 'Why might console.debug be invisible in Chrome DevTools with Default levels selected?|||Vì sao console.debug có thể bị ẩn trong Chrome DevTools khi chọn Default levels?',
        options: [
          'The browser supports console.debug only in Node.js|||Trình duyệt chỉ hỗ trợ console.debug trong Node.js',
          'The page’s CSP blocks debug output|||CSP của trang chặn đầu ra debug',
          'The default filter hides Verbose messages|||Bộ lọc mặc định ẩn thông báo Verbose',
          'The missing source map suppresses console messages|||Thiếu source map làm ẩn thông báo console',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: DevTools has four levels; Verbose (console.debug) is off by default. In Lab 9 the [verbose] line was there all along.|||VI: DevTools có bốn mức; Verbose (console.debug) mặc định tắt. Ở Lab 9, dòng [verbose] vẫn luôn ở đó.',
      },
      {
        question: 'Console: "blocked by CORS policy: No \'Access-Control-Allow-Origin\' header" on /api/orders, a call that worked yesterday. What do you do first?|||Console: "blocked by CORS policy: No \'Access-Control-Allow-Origin\' header" ở /api/orders, lời gọi hôm qua vẫn chạy. Việc đầu tiên bạn làm?',
        options: [
          'Trace the request through access and app logs|||Theo dấu request qua access log và log app',
          'Add a wildcard origin to every response|||Thêm origin ký tự đại diện vào mọi phản hồi',
          'Disable CORS checks in the testing browser|||Tắt kiểm tra CORS trong trình duyệt thử nghiệm',
          'Replace fetch with XMLHttpRequest in the client|||Thay fetch bằng XMLHttpRequest ở client',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: In Lab 9 the access log had 500 and the app log had TypeError … userId for the same rid — the error path forgot CORS headers. A wildcard would only hide the next bug.|||VI: Ở Lab 9, access log ghi 500 và log ứng dụng có TypeError … userId cho cùng rid — nhánh lỗi quên header CORS. Dùng dấu * chỉ giấu tiếp lỗi sau.',
      },
      {
        question: 'In the lab’s HAR, why did select(.response.status >= 400) miss the failed order request?|||Trong HAR của lab, vì sao select(.response.status >= 400) bỏ sót request đơn hàng bị lỗi?',
        options: [
          'The recorder excludes all requests made with fetch|||Trình ghi bỏ mọi request dùng fetch',
          'The filter removes responses with a JSON body|||Bộ lọc loại phản hồi có body JSON',
          'The filter treats negative status values as strings|||Bộ lọc coi status âm là chuỗi',
          'The request has status -1, below the threshold|||Request có status -1, dưới ngưỡng lọc',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: CORS-blocked and network-failed requests have no HTTP status in a HAR. Always include -1/0 and read _failureText.|||VI: Request bị CORS chặn hoặc lỗi mạng không có mã HTTP trong HAR. Luôn tính cả -1/0 và đọc _failureText.',
      },
      {
        question: 'What sensitive data remained in the lesson’s sanitized HAR export?|||Dữ liệu nhạy cảm nào còn trong bản HAR đã lọc của bài?',
        options: [
          'Only cookies in the response headers|||Chỉ cookie trong header phản hồi',
          'Passwords and tokens in bodies or URLs|||Mật khẩu và token trong body hoặc URL',
          'Only the original Authorization header|||Chỉ header Authorization ban đầu',
          'Only public URLs without query parameters|||Chỉ URL công khai không có tham số truy vấn',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The sanitized export drops Cookie, Set-Cookie and Authorization headers only. After the same removal, tim-bi-mat.bash still found 2 JWTs, token= in a URL and the password.|||VI: Bản sanitized chỉ bỏ header Cookie, Set-Cookie và Authorization. Sau khi bỏ đúng chừng đó, tim-bi-mat.bash vẫn thấy 2 JWT, token= trên URL và mật khẩu.',
      },
      {
        question: 'A reused connection takes 2,004 ms, including 2,002 ms waiting for the server response. Where did most time go?|||Kết nối dùng lại mất 2.004 ms, trong đó chờ phản hồi server 2.002 ms. Phần lớn thời gian nằm ở đâu?',
        options: [
          'Resolving the server’s DNS name|||Phân giải tên DNS của server',
          'Establishing a new TLS connection|||Thiết lập kết nối TLS mới',
          'Waiting for the first response byte|||Chờ byte phản hồi đầu tiên',
          'Downloading the response body|||Tải body phản hồi',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Almost all time is TTFB on a reused connection and the server measured the same duration — backend work, here a 2 s gateway timeout to a 5 s service.|||VI: Gần như toàn bộ thời gian là TTFB trên kết nối dùng lại và máy chủ đo đúng con số đó — việc của backend, ở đây là cổng timeout 2 giây chờ một dịch vụ cần 5 giây.',
      },
      {
        question: 'A lab NetLog shows failed IPv6 probes on separate sockets, while the site’s URL_REQUEST ends with ERR_CERT_AUTHORITY_INVALID. How should you classify the probes?|||NetLog lab có phép dò IPv6 lỗi trên socket khác, còn URL_REQUEST của trang kết thúc với ERR_CERT_AUTHORITY_INVALID. Nên phân loại các phép dò thế nào?',
        options: [
          'Treat them as unrelated IPv6 probes|||Coi đó là phép dò IPv6 không liên quan',
          'Treat them as proof of a DNS outage|||Coi đó là bằng chứng DNS ngừng hoạt động',
          'Treat them as the cause of the certificate error|||Coi đó là nguyên nhân lỗi chứng chỉ',
          'Treat them as a failed TLS handshake for the site|||Coi đó là bắt tay TLS lỗi của trang',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Count errors, then follow only the ones attached to the failed URL_REQUEST (URL_REQUEST → SSL_CONNECT_JOB → SOCKET → CERT_VERIFIER_JOB). ERR_ABORTED preconnects are noise too.|||VI: Đếm lỗi, rồi chỉ đi theo những lỗi gắn với URL_REQUEST hỏng (URL_REQUEST → SSL_CONNECT_JOB → SOCKET → CERT_VERIFIER_JOB). Các kết nối mở sẵn ERR_ABORTED cũng là nhiễu.',
      },
      {
        question: 'A fictional support app logs file-tab downloads separately from attachment opens. A search for attachment opens misses downloads. Why?|||App hỗ trợ giả lập ghi tải từ tab file riêng với mở tệp đính kèm. Tìm sự kiện mở tệp bỏ sót lượt tải. Vì sao?',
        options: [
          'The application deleted events after each download|||Ứng dụng xoá sự kiện sau mỗi lượt tải',
          'The system recorded downloads only in encrypted HAR files|||Hệ thống chỉ ghi lượt tải trong HAR đã mã hoá',
          'The search included all event types but excluded the user|||Tìm kiếm gồm mọi loại sự kiện nhưng bỏ người dùng',
          'The query omitted the event type for direct downloads|||Truy vấn bỏ sót loại sự kiện tải trực tiếp',
        ],
        correctIndex: 3, points: 1,
        explanation: 'Search both event names and compare them with a known test download.|||Tìm cả hai tên sự kiện rồi đối chiếu với một lượt tải thử đã biết.',
      },
    ],
  },
};
