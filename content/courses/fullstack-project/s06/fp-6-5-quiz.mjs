/**
 * 6.5 — Kiểm tra Chương 6 (soạn 24/11/2026, agent fsp). BÀI THÊM (không có trong khung), slug mới fp-6-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 6.1–6.4 (Chrome 150, Vite 8.3.8, React 19.3, React Router 8.5.2).
 * Phân bố đáp án: A3 B2 C2 D3.
 */
export default {
  title: '6.5 — Chapter 6 quiz|||6.5 — Kiểm tra Chương 6',
  slug: 'fp-6-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống: CORS chặn gì và không chặn gì, preflight, vì sao dùng proxy một origin, biến VITE_, StrictMode làm trùng danh sách, refresh chưa gộp làm F5 "đăng xuất", hai tab và phát hiện dùng lại, token hết hạn với ba request, hai requestSubmit() cùng tác vụ, và XSS khi token đã ở trong bộ nhớ.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 6 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened when ChiaSe got its React frontend. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can explain, with my own Network tab, what CORS blocked and what it did not.</li>
<li>I can reload my app in development and see exactly one refresh request.</li>
<li>I can open two tabs, reload both, and stay logged in — and explain why.</li>
<li>I can show that HTML typed into a comment is displayed as text.</li>
<li>My Checkpoint 6 passes 23/23 on a clean clone.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 6 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi ChiaSe có frontend React. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được, bằng tab Network của chính mình, CORS đã chặn gì và không chặn gì.</li>
<li>Tôi tải lại app khi dev và thấy đúng một request refresh.</li>
<li>Tôi mở hai tab, tải lại cả hai, vẫn đăng nhập — và giải thích được vì sao.</li>
<li>Tôi chứng minh được HTML gõ vào bình luận hiện ra dạng chữ.</li>
<li>Checkpoint 6 của tôi đạt 23/23 trên clone sạch.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'The page on localhost:41811 fetched http://localhost:41815/api/posts. Chrome printed "blocked by CORS policy". What did the API log show?|||Trang ở localhost:41811 fetch http://localhost:41815/api/posts. Chrome in "blocked by CORS policy". Log của API cho thấy gì?',
        options: [
          'Two GET requests returned 200|||Hai request GET trả 200',
          'No request reached the API|||Không request nào đến API',
          'One OPTIONS request returned 403|||Một request OPTIONS trả 403',
          'One GET request returned 401|||Một request GET trả 401',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured: the API log had GET /api/posts?limit=3 200 twice (StrictMode ran the effect twice). A simple GET is sent and executed; CORS only decides whether the page may read the answer. It protects users from other sites, not your server.|||VI: Đã đo: log API có GET /api/posts?limit=3 200 hai lần (StrictMode chạy effect hai lần). GET đơn giản vẫn được gửi và thực thi; CORS chỉ quyết định trang có được đọc câu trả lời không. Nó bảo vệ người dùng khỏi site khác, không bảo vệ máy chủ của bạn.',
      },
      {
        question: 'In the chapter’s browser trace, three parallel GET requests carried Authorization. What appeared first in the API log?|||Trong log trình duyệt của bài, ba request GET song song mang Authorization. Log API ghi gì trước?',
        options: [
          'Three GET requests without preflight|||Ba request GET không có preflight',
          'Three OPTIONS requests with status 204|||Ba request OPTIONS có mã 204',
          'Two OPTIONS requests with status 204|||Hai request OPTIONS có mã 204',
          'One OPTIONS request with status 405|||Một request OPTIONS có mã 405',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Measured: OPTIONS /api/me 204 twice, then the three GETs; after a 6-second pause the next GET needed a new preflight (Chrome caches about 5 s without Access-Control-Max-Age). A custom header such as Authorization makes any method non-simple.|||VI: Đã đo: OPTIONS /api/me 204 hai lần, rồi ba GET; sau 6 giây nghỉ, GET tiếp theo lại cần preflight mới (Chrome nhớ khoảng 5 s khi không có Access-Control-Max-Age). Header riêng như Authorization làm mọi method thành không đơn giản.',
      },
      {
        question: 'Why does ChiaSe use Vite\'s proxy for /api in development instead of enabling CORS in the API?|||Vì sao khi dev ChiaSe dùng proxy /api của Vite thay vì bật CORS ở API?',
        options: [
          'It makes CORS work locally|||Nó giúp CORS chạy cục bộ',
          'It mirrors production’s single origin|||Nó mô phỏng một origin như production',
          'It encrypts requests to the API|||Nó mã hoá request tới API',
          'It prevents direct access to the API|||Nó ngăn truy cập trực tiếp vào API',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Same origin in dev and prod: Vite forwards /api now, Nginx later (Chapter 11). The API keeps no CORS policy that could be misconfigured. CORS works on localhost (we measured it); it is just unnecessary here.|||VI: Cùng origin ở dev và production: Vite chuyển tiếp /api bây giờ, Nginx sau này (Chương 11). API không giữ chính sách CORS nào có thể bị cấu hình sai. CORS vẫn chạy trên localhost (ta đã đo); chỉ là không cần.',
      },
      {
        question: 'The client reads VITE_API_URL and a private VITE_ANALYTICS_KEY. What is the problem?|||Client đọc VITE_API_URL và khoá bí mật VITE_ANALYTICS_KEY. Vấn đề là gì?',
        options: [
          'Vite ignores variables containing underscores|||Vite bỏ qua biến có dấu gạch dưới',
          'Both variables stay inside vite.config.ts|||Cả hai biến chỉ có trong vite.config.ts',
          'Git ignores the file, keeping both values private|||Git bỏ qua tệp nên cả hai giá trị vẫn kín',
          'The client bundle exposes the secret|||Bundle phía client làm lộ khoá bí mật',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: .gitignore keeps the file out of git, not out of the bundle. ChiaSe\'s proxy target is API_URL (no prefix), read only by vite.config.ts; Checkpoint 6 scans dist/ for the API\'s secrets.|||VI: .gitignore giữ tệp khỏi git, không giữ khỏi bundle. Đích proxy của ChiaSe là API_URL (không tiền tố), chỉ vite.config.ts đọc; Checkpoint 6 quét dist/ tìm bí mật của API.',
      },
      {
        question: 'The first feed loaded page one in useEffect and appended it: setItems(old => [...old, ...page.items]). In development the list showed 20 rows for 10 posts. Best fix?|||Feed đầu tiên tải trang một trong useEffect rồi nối thêm: setItems(cu => [...cu, ...trang.items]). Khi dev danh sách hiện 20 dòng cho 10 bài. Cách sửa tốt nhất?',
        options: [
          'Abort stale requests in effect cleanup|||Huỷ request cũ khi cleanup effect',
          'Remove StrictMode from the entry point|||Gỡ StrictMode khỏi điểm vào ứng dụng',
          'Use the array index as the React key|||Dùng chỉ số mảng làm key trong React',
          'Fetch the page inside the render function|||Tải trang trong hàm render',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: StrictMode ran the effect twice to show it was not safe to repeat. With AbortController in the cleanup the first request is cancelled (net::ERR_ABORTED in the log) and never appends. Removing StrictMode hides the bug; index keys hide the warning and break identity.|||VI: StrictMode chạy effect hai lần để chỉ ra nó không an toàn khi lặp. Có AbortController trong phần dọn, request đầu bị huỷ (net::ERR_ABORTED trong log) và không bao giờ nối thêm. Bỏ StrictMode là giấu lỗi; dùng chỉ số làm key là giấu cảnh báo và phá danh tính.',
      },
      {
        question: 'Before merging refresh, every F5 in development showed the user as logged out. What did the database show for that session family?|||Khi chưa gộp refresh, mỗi lần F5 khi dev giao diện đều báo đã đăng xuất. CSDL cho thấy gì về họ phiên đó?',
        options: [
          'Zero live tokens after family revocation|||Không còn token hợp lệ sau khi thu hồi cả nhóm',
          'No rows because the browser deleted the cookie|||Không có hàng nào vì trình duyệt xoá cookie',
          'One live token from the winning refresh|||Một token còn hiệu lực từ lượt refresh thắng',
          'Two live tokens, one per refresh|||Hai token còn hiệu lực, mỗi lượt refresh một token',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Measured: refresh 401 + refresh 200 on every reload; refresh_tokens showed the family with 1 live of 3. The rotation\'s conditional update let exactly one win. The client had to merge its refreshes into one shared promise.|||VI: Đã đo: mỗi lần tải lại có refresh 401 + refresh 200; refresh_tokens cho thấy họ token còn 1 sống trên 3. Lệnh cập nhật có điều kiện của xoay vòng cho đúng một cái thắng. Client phải gộp các lần refresh thành một promise dùng chung.',
      },
      {
        question: 'Refresh was merged inside each tab. Two tabs reloaded at the same moment; on the second round BOTH tabs were logged out. Why?|||Refresh đã gộp trong từng tab. Hai tab tải lại cùng lúc; ở lượt thứ hai CẢ HAI tab bị đăng xuất. Vì sao?',
        options: [
          'The browser blocked Web Locks on localhost|||Trình duyệt chặn Web Locks trên localhost',
          'SameSite blocked the second tab’s cookie|||SameSite chặn cookie của tab thứ hai',
          'The tabs shared an expired access token|||Hai tab dùng chung access token hết hạn',
          'A tab reused a rotated refresh token|||Một tab dùng lại refresh token đã xoay',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The API logged "token đã dùng bị dùng lại — thu hồi họ …". Each tab has its own merge variable. With a named Web Lock, the second tab waits; by then the browser holds the new cookie. Result: 0/20 failures, 41 successful refreshes.|||VI: API ghi "token đã dùng bị dùng lại — thu hồi họ …". Mỗi tab có biến gộp riêng. Với khoá Web Lock có tên, tab thứ hai chờ; tới lượt thì trình duyệt đã giữ cookie mới. Kết quả: 0/20 lần hỏng, 41 lần refresh thành công.',
      },
      {
        question: 'Access tokens live 5 seconds. After 6 seconds the page sends three protected requests at once. What did the Network log show?|||Access token sống 5 giây. Sau 6 giây trang gửi ba request cần đăng nhập cùng lúc. Log mạng cho thấy gì?',
        options: [
          'Three 401s, three refreshes, three successful retries|||Ba lỗi 401, ba lượt refresh, ba lần thử lại thành công',
          'Three 401s, one refresh, three successful retries|||Ba lỗi 401, một refresh, ba lần thử lại thành công',
          'One 401, one refresh, two delayed requests|||Một lỗi 401, một lượt refresh, hai request gửi trễ',
          'Three 401s followed by a login redirect|||Ba lỗi 401 rồi chuyển về trang đăng nhập',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: The requests were already in flight when the first 401 arrived; each 401 with code TOKEN_HET_HAN called lamMoiToken(), which returned the same pending promise. One retry each — never a loop. Other 401 codes (wrong password) do not trigger refresh.|||VI: Các request đã bay khi 401 đầu tiên về; mỗi 401 mã TOKEN_HET_HAN gọi lamMoiToken() và nhận cùng một promise đang chờ. Mỗi request thử lại một lần — không bao giờ lặp. Mã 401 khác (sai mật khẩu) không kích hoạt refresh.',
      },
      {
        question: 'Without the ref guard, how many posts did a double click and two requestSubmit calls in one task produce in the lab?|||Thiếu ref chặn gửi trùng, nhấp đúp và gọi requestSubmit hai lần trong cùng task tạo bao nhiêu bài trong lab?',
        options: [
          'One post by double click, two by requestSubmit|||Một bài khi nhấp đúp, hai bài khi gọi requestSubmit',
          'Two posts by double click, two by requestSubmit|||Hai bài khi nhấp đúp, hai bài khi gọi requestSubmit',
          'One post by double click, one by requestSubmit|||Một bài khi nhấp đúp, một bài khi gọi requestSubmit',
          'Two posts by double click, one by requestSubmit|||Hai bài khi nhấp đúp, một bài khi gọi requestSubmit',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Measured both. React 19 commits updates of discrete events (click) before the next click, so the button is already disabled. Two requestSubmit() calls in one task both see disabled = false. A ref changes immediately — keep it, and make the server idempotent.|||VI: Đã đo cả hai. React 19 áp cập nhật của sự kiện rời rạc (click) trước cú click sau, nên nút đã bị vô hiệu. Hai lời gọi requestSubmit() trong một tác vụ đều thấy disabled = false. Ref đổi ngay lập tức — giữ nó, và làm server idempotent.',
      },
      {
        question: 'Access token in memory, refresh token in an httpOnly cookie. A comment is rendered with dangerouslySetInnerHTML and contains <img src=x onerror="…">. What could the injected code do, as measured?|||Access token trong bộ nhớ, refresh token trong cookie httpOnly. Một bình luận được hiện bằng dangerouslySetInnerHTML và chứa <img src=x onerror="…">. Mã chèn làm được gì, theo số đo?',
        options: [
          'Read the refresh token through document.cookie|||Đọc refresh token qua document.cookie',
          'Read the in-memory token from localStorage|||Đọc token trong RAM qua localStorage',
          'Modify the page but send no authenticated requests|||Sửa trang nhưng không gửi được request có xác thực',
          'Request a fresh access token through refresh|||Xin access token mới qua endpoint refresh',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Measured in Chrome: the console printed "XSS lấy được access token: eyJhbGci…" on each load. httpOnly prevents stealing the 30-day token, not abusing the session. The defence is rendering user content as text ({c.body}), plus sanitising and CSP if HTML is ever required.|||VI: Đo trong Chrome: console in "XSS lấy được access token: eyJhbGci…" mỗi lần tải. httpOnly ngăn lấy cắp token 30 ngày, không ngăn lạm dụng phiên. Phòng thủ là hiện nội dung người dùng dạng chữ ({c.body}), cộng làm sạch và CSP nếu buộc phải có HTML.',
      },
    ],
  },
};
