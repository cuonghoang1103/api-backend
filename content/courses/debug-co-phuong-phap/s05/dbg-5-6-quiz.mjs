/**
 * 5.6 — Kiểm tra Chương 5 (soạn 24/11/2026). 10 câu; đáp án dựa trên output chạy thật của bài 5.1–5.5
 * (Chrome 150 headless + CDP, React 19.3, Vite 8.3, API node:http). Phân bố đáp án: A3 B2 C3 D2.
 */
export default {
  title: '5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5',
  slug: 'dbg-5-6-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: đọc lỗi CORS preflight và AllowOriginMismatch, server trả 200 mà JS không đọc được, site và origin (localhost với 127.0.0.1), HttpOnly và document.cookie, DOM breakpoint tìm script xoá phần tử, Pause on caught exceptions dừng trong React, 304 trên dây còn fetch thấy 200, HAR chứa cookie phiên, service worker giữ bản cũ, prop 402 mà state 401.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, all taken from runs in this chapter. Read the explanation after submitting.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I find the first relevant error in a noisy Console and know which red lines are normal.</li>
<li>I can tell from Network whether a CORS failure happened at the preflight or at the response, and reproduce it with curl.</li>
<li>I use fetch, DOM and event-listener breakpoints, with the Ignore list, instead of guessing lines.</li>
<li>I read cookie warnings (SameSite, Secure, Path), and I know what HttpOnly and a HAR file mean for security.</li>
<li>I can clear a misbehaving service worker and compare a component's props with its state.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, đều lấy từ các lần chạy trong chương này. Đọc phần giải thích sau khi nộp.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi tìm được lỗi đầu tiên có liên quan trong một Console đầy nhiễu và biết dòng đỏ nào là bình thường.</li>
<li>Nhìn Network tôi biết lỗi CORS xảy ra ở preflight hay ở response, và tái hiện được bằng curl.</li>
<li>Tôi dùng breakpoint fetch, DOM, event listener kèm Ignore list thay vì đoán dòng.</li>
<li>Tôi đọc được cảnh báo cookie (SameSite, Secure, Path), và biết HttpOnly và tệp HAR có ý nghĩa gì với bảo mật.</li>
<li>Tôi gỡ được một service worker làm bậy và so được props với state của một component.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A React page is blank. The Console shows: [vite] connecting… · "Download the React DevTools" · favicon.ico 404 · 401 /api/toi (twice) · Uncaught TypeError: Cannot read properties of undefined (reading \'map\') at App.jsx:13. What do you investigate first?|||Trang React trắng tinh. Console hiện: [vite] connecting… · "Download the React DevTools" · favicon.ico 404 · 401 /api/toi (hai lần) · Uncaught TypeError: Cannot read properties of undefined (reading \'map\') ở App.jsx:13. Bạn điều tra gì trước?',
        options: [
          'The 401 response from /api/toi|||Phản hồi 401 từ /api/toi',
          'The missing favicon returned as 404|||Favicon bị thiếu trả mã 404',
          'The uncaught TypeError at App.jsx:13|||TypeError chưa bắt ở App.jsx:13',
          'The Vite connection notice|||Thông báo kết nối của Vite',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: 401 on "who am I" before login is the expected answer (twice because of Strict Mode); favicon and Vite lines are noise. The uncaught render error with no error boundary is what blanks the page — in lesson 5.1 the API had renamed lich to items.|||VI: 401 của "tôi là ai" trước khi đăng nhập là câu trả lời đúng mong đợi (hai lần do Strict Mode); favicon và dòng Vite là nhiễu. Lỗi render không ai bắt, không có error boundary mới là thứ làm trắng trang — ở bài 5.1 API đã đổi lich thành items.',
      },
      {
        question: 'Clicking Lưu shows in Network: OPTIONS /api/dat-cho 404, then POST /api/dat-cho (failed) "CORS error". The API log shows one OPTIONS and nothing else. What is true?|||Bấm Lưu, Network hiện: OPTIONS /api/dat-cho 404, rồi POST /api/dat-cho (failed) "CORS error". Log API chỉ có một dòng OPTIONS, không có gì khác. Điều nào đúng?',
        options: [
          'The failed preflight prevented the POST|||Preflight lỗi khiến POST không được gửi',
          'The server rejected the POST after parsing it|||Server từ chối POST sau khi phân tích',
          'The browser sent the POST without credentials|||Trình duyệt gửi POST không kèm thông tin xác thực',
          'The API returned a 404 for both requests|||API trả 404 cho cả hai request',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: JSON POST cross-origin is not a simple request ⇒ preflight first. 404 ⇒ "does not have HTTP ok status" (PreflightInvalidStatus) ⇒ no POST. curl -X OPTIONS with Origin + Access-Control-Request-* reproduces it. "no-cors" gives an opaque response your code cannot read.|||VI: POST JSON khác origin không phải request đơn giản ⇒ preflight trước. 404 ⇒ "does not have HTTP ok status" (PreflightInvalidStatus) ⇒ không có POST. curl -X OPTIONS kèm Origin + Access-Control-Request-* tái hiện được. "no-cors" cho response mờ mà mã của bạn không đọc được.',
      },
      {
        question: 'The server log says GET /api/phong → 200, Postman gets the JSON, but the page shows CORS error AllowOriginMismatch. What explains it?|||Log server ghi GET /api/phong → 200, Postman nhận được JSON, nhưng trang báo lỗi CORS AllowOriginMismatch. Điều gì giải thích?',
        options: [
          'The server returns a different status to Postman|||Server trả mã trạng thái khác cho Postman',
          'The browser requires a newer HTTP version|||Trình duyệt yêu cầu phiên bản HTTP mới hơn',
          'The JSON parser rejected the response body|||Bộ phân tích JSON từ chối nội dung phản hồi',
          'The response allows a different origin|||Phản hồi cho phép một origin khác',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: In lesson 5.2 the wire status was 200 while the fetch failed. CORS is enforced by the browser; Postman and curl ignore it. Compare Origin and Access-Control-Allow-Origin character by character.|||VI: Ở bài 5.2 mã trên dây là 200 trong khi fetch thất bại. CORS do trình duyệt thực thi; Postman và curl phớt lờ nó. So Origin với Access-Control-Allow-Origin từng ký tự.',
      },
      {
        question: 'With credentials enabled and CORS configured, why can a SameSite=Lax cookie fail on a fetch from localhost to 127.0.0.1?|||Đã bật credentials và cấu hình CORS, vì sao cookie SameSite=Lax vẫn có thể bị chặn khi fetch từ localhost tới 127.0.0.1?',
        options: [
          'HttpOnly prevents the browser from sending it|||HttpOnly ngăn trình duyệt gửi cookie',
          'Lax blocks cookies on a cross-site fetch|||Lax chặn cookie khi fetch khác site',
          'The cookie expires at the end of the request|||Cookie hết hạn khi request kết thúc',
          'A cookie cannot be set on a nonstandard port|||Không thể đặt cookie trên cổng không chuẩn',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Measured in 5.4 (config A): "blocked when saving: SameSiteLax". With a Vite proxy (same origin) the same Lax cookie works; SameSite=None needs Secure, otherwise SameSiteNoneInsecure.|||VI: Đo ở bài 5.4 (cấu hình A): "bị chặn khi lưu: SameSiteLax". Có proxy Vite (cùng origin) thì cùng cookie Lax chạy được; SameSite=None cần Secure, thiếu thì SameSiteNoneInsecure.',
      },
      {
        question: 'The sid cookie is present for this path and marked HttpOnly. Why is it missing from document.cookie?|||Cookie sid có trên đường dẫn này và được đánh dấu HttpOnly. Vì sao nó vắng trong document.cookie?',
        options: [
          'The browser failed to save the cookie|||Trình duyệt không lưu được cookie',
          'The Console uses a separate cookie store|||Console dùng kho cookie riêng',
          'HttpOnly hides the cookie from JavaScript|||HttpOnly giấu cookie với JavaScript',
          'The cookie is sent only when JavaScript reads it|||Cookie chỉ được gửi khi JavaScript đọc nó',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Config C in 5.4: cookie stored and sent, document.cookie = "". That is the point of HttpOnly. Secure (not HttpOnly) is the HTTPS-only flag.|||VI: Cấu hình C ở bài 5.4: cookie được lưu và gửi, document.cookie = "". Đó chính là mục đích của HttpOnly. Cờ chỉ-HTTPS là Secure chứ không phải HttpOnly.',
      },
      {
        question: 'A banner in index.html (outside React) disappears 1.5 s after load. Nothing in your code removes it. Fastest way to find the culprit?|||Một dải thông báo trong index.html (ngoài React) biến mất 1,5 giây sau khi tải. Mã của bạn không có chỗ nào xoá nó. Cách nhanh nhất tìm thủ phạm?',
        options: [
          'Break on node removal and inspect the stack|||Dừng khi xoá node rồi xem stack',
          'Search all files for the banner’s text|||Tìm nội dung banner trong mọi tệp',
          'Add a log statement in every component|||Thêm lệnh log vào mọi component',
          'Break on the next fetch request|||Dừng ở request fetch tiếp theo',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: In 5.3 the DOM breakpoint paused in donCho (widget-ho-tro.js:5): the third-party chat widget removed ".thong-bao" — a file not in your project, so searching your code finds nothing.|||VI: Ở bài 5.3 breakpoint DOM dừng ở donCho (widget-ho-tro.js:5): widget chat của bên thứ ba xoá ".thong-bao" — tệp không nằm trong dự án của bạn, nên tìm trong mã của mình không ra.',
      },
      {
        question: 'How can you keep pausing on caught errors in your code while skipping React internals?|||Làm sao vẫn dừng khi mã của mình bắt lỗi nhưng bỏ qua phần nội bộ React?',
        options: [
          'Disable source maps for your application|||Tắt source map cho ứng dụng',
          'Ignore node_modules in the debugger|||Bỏ node_modules khỏi lượt debug',
          'Debug the minified production build|||Debug bản production đã minify',
          'Pause only on uncaught exceptions|||Chỉ dừng ở ngoại lệ chưa bắt',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Our run: 9 pauses without the Ignore list, 6 with it; the remaining ones were our crash and the swallowed 401 in api.js — exactly what caught mode is for.|||VI: Lần chạy của chúng tôi: 9 lần dừng khi không có Ignore list, 6 lần khi có; những lần còn lại là chỗ sập của mình và cái 401 bị nuốt trong api.js — đúng thứ chế độ caught sinh ra để tìm.',
      },
      {
        question: 'On reload, DevTools shows GET /api/phong with status 304, but your code logs res.status === 200. Which is right?|||Khi tải lại, DevTools hiện GET /api/phong mã 304, nhưng mã của bạn in res.status === 200. Cái nào đúng?',
        options: [
          'DevTools reports the status of a different request|||DevTools báo trạng thái của request khác',
          'Fetch converts every 304 into an empty 200|||Fetch đổi mọi 304 thành 200 rỗng',
          'The server sent a new body with the 304|||Server gửi nội dung mới kèm 304',
          'Fetch exposes the revalidated cached response|||Fetch trả phản hồi cache đã xác thực lại',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 5.2: "200 (wire 304)". Disable cache removes If-None-Match and adds Cache-Control: no-cache / Pragma: no-cache.|||VI: Bài 5.2: "200 (dây 304)". Disable cache bỏ If-None-Match và thêm Cache-Control: no-cache / Pragma: no-cache.',
      },
      {
        question: 'Support asks a customer for a HAR file of a failed checkout. What is the main risk, and what do you do?|||Đội hỗ trợ xin khách tệp HAR của một lần thanh toán lỗi. Rủi ro chính là gì, và bạn làm gì?',
        options: [
          'Compress the HAR to protect session data|||Nén HAR để bảo vệ dữ liệu phiên',
          'Share it unchanged because it contains only timings|||Gửi nguyên tệp vì chỉ chứa thời gian',
          'Redact credentials before sharing the HAR|||Che thông tin xác thực trước khi chia sẻ HAR',
          'Remove response bodies and retain all headers|||Xoá body phản hồi và giữ toàn bộ header',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: In 5.2 the sid copied from a HAR worked with curl from another client: {"ten":"SE1804"}. Okta\'s support system breach (October 2023) used exactly such tokens.|||VI: Ở bài 5.2 sid chép từ HAR dùng được bằng curl từ một client khác: {"ten":"SE1804"}. Vụ lộ hệ thống hỗ trợ của Okta (tháng 10/2023) dùng đúng loại token đó.',
      },
      {
        question: 'After a deploy, a user still sees version 1.0.0; curl to the server returns 1.1.0; Network shows the file "(from service worker)". Which is the right short-term action and long-term fix?|||Sau khi deploy, một người dùng vẫn thấy bản 1.0.0; curl tới server ra 1.1.0; Network hiện tệp "(from service worker)". Việc trước mắt và cách sửa lâu dài đúng là gì?',
        options: [
          'Update the worker and clear old caches on activation|||Cập nhật worker và dọn cache cũ khi kích hoạt',
          'Disable HTTP caching now and increase the cache lifetime|||Tắt cache HTTP ngay rồi tăng thời gian sống của cache',
          'Restart the server now and cache HTML indefinitely|||Khởi động lại server rồi cache HTML vô thời hạn',
          'Clear the browser history and keep the same worker cache|||Xoá lịch sử trình duyệt và giữ cache worker cũ',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: A service worker answers before the HTTP cache, so Disable cache does not help. Lesson 5.4 and Lab 5.5 measured it; even the fixed worker needs one more navigation before it takes over for existing users.|||VI: Service worker trả lời trước cả HTTP cache, nên Disable cache vô dụng. Bài 5.4 và Lab 5.5 đã đo; kể cả worker đã sửa cũng cần thêm một lần điều hướng mới thay được worker cũ ở người dùng hiện có.',
      },
    ],
  },
};
