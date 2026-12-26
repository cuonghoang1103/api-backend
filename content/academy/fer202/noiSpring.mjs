/**
 * FER202 · 11.6 — Từ json-server sang API Spring Boot thật (thêm 26/12/2026) + quiz.
 * Chỉ là bài CẦU NỐI: đổi địa chỉ, CORS, lỗi 400/401/409, phân trang phía máy chủ. Đăng nhập thật, refresh cookie và triển khai
 * đã có ở khoá Spring Boot chương 21 — ở đây chỉ dẫn sang. Mã: ./noiSpring-ma.mjs (đã chạy thật).
 */
import { bi } from './_slides.mjs';
import { java, js, props, bash, out } from '../../courses/spring-boot/_chung.mjs';
import { MA } from './noiSpring-ma.mjs';

const lk = (slug, chu) => `<a href="/courses/spring-boot/learn?lessonSlug=${slug}">${chu}</a>`;
const bai = (slug, chu) => `<a href="/courses/front-end-web-development-with-react/learn?lessonSlug=${slug}">${chu}</a>`;
const mo = (ten, ma) => `<details><summary>${ten}</summary>${ma}</details>`;
const CU = js(`
// before: json-server
fetch('http://localhost:9999/books?_page=1&_per_page=2')
`);
const ENV_VITE = props(`
# .env (Vite)
VITE_API_URL=http://localhost:8080
`);
const ENV_CRA = props(`
# .env (Create React App)
REACT_APP_API_URL=http://localhost:8080
`);
const CORS_PROPS = props(`
app.cors.origins=http://localhost:3000,http://localhost:5173
`);
const RA_CORS = out(`
Access to fetch at 'http://localhost:8080/api/books?page=0&size=2&q=' from origin 'http://localhost:4000'
has been blocked by CORS policy: No 'Access-Control-Allow-Origin' header is present on the requested resource.
`);
const RA_JS = out(`
{ "first": 1, "prev": null, "next": 2, "last": 3, "pages": 3, "items": 5, "data": [ …2 books… ] }
`);
const RA_SB = out(`
{ "items": [ …2 books… ], "page": 0, "size": 2, "totalItems": 5, "totalPages": 3 }
`);
const R400 = out(`
HTTP/1.1 400
Content-Type: application/problem+json

{"detail":"Some fields are not valid","status":400,"title":"Bad Request",
 "errors":{"price":"Price must be at least 1000","title":"Title is required"}}
`);
const R401 = out(`
HTTP/1.1 401

{"status":401,"title":"Unauthorized","detail":"Please sign in"}
`);
const R409 = out(`
HTTP/1.1 409
Content-Type: application/problem+json

{"detail":"A book named \\"clean code\\" already exists","status":409,"title":"Conflict"}
`);
const JS_RAC = out(`
POST /books  {"title":"","author":"","price":-5}
→ { "title": "", "author": "", "price": -5, "id": "OEnuUw-bDe4" }
`);
const CURL = bash(`
curl "http://localhost:8080/api/books?page=0&size=2"
curl "http://localhost:8080/api/books?q=java&page=1&size=1"
`);
const DS_BE = (en) => [
  [en ? 'Book.java, BookRequest.java, PageResult.java: the shapes of the data' : 'Book.java, BookRequest.java, PageResult.java: hình dạng dữ liệu', java(MA.book) + java(MA.yeuCau) + java(MA.trang)],
  [en ? 'BookService.java: list, page, create' : 'BookService.java: liệt kê, phân trang, thêm mới', java(MA.dichVu) + java(MA.trung)],
  ['BookController.java', java(MA.dieuKhien)],
  [en ? 'ApiErrors.java: turns exceptions into 400 and 409' : 'ApiErrors.java: đổi ngoại lệ thành 400 và 409', java(MA.loi)],
  [en ? 'DemoTokenInterceptor.java: a fake sign-in, only to practise 401' : 'DemoTokenInterceptor.java: đăng nhập giả, chỉ để tập xử lý 401', java(MA.token)],
].map(([a, b]) => mo(a, b)).join('\n');

const THAN = (en) => {
  const t = (a, b) => (en ? a : b);
  return `<span class="eyebrow">${t('Chapter 11 · Lesson 11.6 · Bridge to a real backend', 'Chương 11 · Bài 11.6 · Cầu nối sang backend thật')}</span>
<h2>${t('From json-server to a real Spring Boot API', 'Từ json-server sang API Spring Boot thật')}</h2>
<p class="lead">${t(
    'json-server accepts anything you send. A real backend checks, refuses and pages. The React code changes in four places only: the address, CORS, the error handling and the paging. This lesson changes them one at a time.',
    'json-server nhận mọi thứ bạn gửi. Backend thật thì kiểm tra, từ chối và chia trang. Phía React chỉ phải đổi bốn chỗ: địa chỉ, CORS, cách xử lý lỗi và phân trang. Bài này đổi từng chỗ một.')}</p>
<h3>${t('Goals', 'Mục tiêu')}</h3>
<ul>
<li>${t('Keep the API address in one place.', 'Giữ địa chỉ API ở đúng một chỗ.')}</li>
<li>${t('Explain a CORS error and know who has to fix it.', 'Giải thích được lỗi CORS và biết bên nào phải sửa.')}</li>
<li>${t('Show 400 next to the field, ask for sign-in on 401, explain 409.', 'Hiện lỗi 400 ngay cạnh ô nhập, mời đăng nhập khi 401, giải thích khi 409.')}</li>
<li>${t('Let the server do the paging and searching.', 'Để máy chủ chia trang và tìm kiếm.')}</li>
</ul>
<p>${t('You should have finished', 'Bạn nên học xong')} ${bai('fer202-11-1-fetch-async', '11.1')} ${t('and', 'và')} ${bai('fer202-11-ex26-json-server', 'Exercise 26')}. ${t('You do not have to know Java to follow the React side.', 'Không cần biết Java vẫn theo được phần React.')}</p>

<h2>${t('What really changes', 'Thật ra thay đổi những gì')}</h2>
<table>
<thead><tr><th></th><th>json-server 1.0</th><th>Spring Boot</th></tr></thead>
<tbody>
<tr><td>${t('Address', 'Địa chỉ')}</td><td><code>localhost:9999/books</code></td><td><code>localhost:8080/api/books</code></td></tr>
<tr><td>CORS</td><td>${t('open to everyone', 'mở cho mọi nơi')}</td><td>${t('closed until you allow an origin', 'đóng, tới khi bạn cho phép một origin')}</td></tr>
<tr><td>${t('Empty title', 'Tên sách trống')}</td><td>${t('saved', 'vẫn lưu')}</td><td>400</td></tr>
<tr><td>${t('Not signed in', 'Chưa đăng nhập')}</td><td>${t('saved', 'vẫn lưu')}</td><td>401</td></tr>
<tr><td>${t('Same title twice', 'Trùng tên sách')}</td><td>${t('saved', 'vẫn lưu')}</td><td>409</td></tr>
<tr><td>${t('First page', 'Trang đầu')}</td><td><code>_page=1</code></td><td><code>page=0</code> ${t('(the usual Spring habit)', '(thói quen của Spring)')}</td></tr>
<tr><td>id</td><td>${t('text', 'chuỗi')}: <code>"1"</code></td><td>${t('number', 'số')}: <code>1</code></td></tr>
</tbody>
</table>
<p>${t('This is json-server accepting a book that makes no sense:', 'Đây là json-server nhận một cuốn sách vô lý:')}</p>
${JS_RAC}

<h2>${t('The backend used here', 'Backend dùng trong bài')}</h2>
<p>${t(
    'A small Spring Boot project named book-api. Create it with Spring Initializr (Maven, Java 21, dependencies Spring Web and Validation) and add these files to the package <code>com.example.books</code>. If you only want the React side, read past them.',
    'Một dự án Spring Boot nhỏ tên book-api. Tạo bằng Spring Initializr (Maven, Java 21, chọn Spring Web và Validation) rồi thêm các file sau vào gói <code>com.example.books</code>. Nếu chỉ quan tâm phần React, bạn có thể đọc lướt.')}
<a href="/courses/ide-va-do-nghe-dev/learn?lessonSlug=ide-1-7-java-spring-vscode">${t('How to create and run it in VS Code', 'Cách tạo và chạy nó trong VS Code')}</a>.</p>
${DS_BE(en)}
<p>${t('Check the API alone before touching React:', 'Kiểm riêng API trước khi đụng tới React:')}</p>
${CURL}

<h2>${t('Change 1: the address lives in one place', 'Đổi 1: địa chỉ nằm ở một chỗ')}</h2>
${CU}
<p>${t('Do not type the address in ten components. Put it in an environment file and read it in a single file, <code>api.js</code>.', 'Đừng gõ địa chỉ vào mười component. Đặt nó trong file môi trường và chỉ đọc ở một file là <code>api.js</code>.')}</p>
${ENV_VITE}
${ENV_CRA}
<p>${t('In Create React App, write <code>process.env.REACT_APP_API_URL</code> instead of <code>import.meta.env.VITE_API_URL</code>. Restart the dev server after changing <code>.env</code>. Everything in <code>.env</code> of a front end ends up in the browser, so never put a password there.', 'Với Create React App, viết <code>process.env.REACT_APP_API_URL</code> thay cho <code>import.meta.env.VITE_API_URL</code>. Sửa <code>.env</code> xong phải khởi động lại máy chủ dev. Mọi thứ trong <code>.env</code> của frontend đều xuống tới trình duyệt, nên đừng bao giờ để mật khẩu ở đó.')}</p>
${js(MA.api)}
<p>${t(
    '<code>fetch</code> only fails by itself when no response arrives. A 400 or a 409 is still "a response", so <code>call</code> checks <code>res.ok</code> and throws an <code>ApiError</code> that carries the status and the field errors.',
    '<code>fetch</code> chỉ tự báo lỗi khi không nhận được phản hồi nào. 400 hay 409 vẫn là "có phản hồi", nên <code>call</code> kiểm <code>res.ok</code> rồi ném <code>ApiError</code> mang theo mã trạng thái và lỗi của từng ô.')}</p>

<h2>${t('Change 2: CORS', 'Đổi 2: CORS')}</h2>
<p>${t(
    'An <strong>origin</strong> is protocol + host + port. The page on <code>localhost:5173</code> and the API on <code>localhost:8080</code> are two origins. The browser lets the page read an answer from another origin only if that server says it is allowed. If not, the console shows:',
    '<strong>Origin</strong> gồm giao thức + tên máy + cổng. Trang ở <code>localhost:5173</code> và API ở <code>localhost:8080</code> là hai origin khác nhau. Trình duyệt chỉ cho trang đọc phản hồi từ origin khác khi máy chủ bên đó nói là được phép. Nếu không, console hiện:')}</p>
${RA_CORS}
<p>${t(
    'React only receives <code>Failed to fetch</code>, with no status. The fix belongs to the <strong>server</strong>: it lists the origins it trusts. Nothing you write in <code>fetch</code> can fix it, and <code>mode: "no-cors"</code> only hides the answer from you.',
    'React chỉ nhận được <code>Failed to fetch</code>, không có mã trạng thái. Phải sửa ở <strong>máy chủ</strong>: khai các origin được tin. Không có cách viết <code>fetch</code> nào sửa được, còn <code>mode: "no-cors"</code> chỉ giấu luôn phản hồi khỏi bạn.')}</p>
${java(MA.cauHinh)}
<p><code>application.properties</code>:</p>
${CORS_PROPS}
<p>${t(
    'A POST with JSON is sent in two steps: the browser first sends <code>OPTIONS</code> to ask for permission (a <strong>preflight</strong>), then the real POST. That is why the Network tab shows two lines. curl and Postman do not have this rule, so "it works in Postman" does not prove that CORS is right.',
    'Một lệnh POST gửi JSON đi hai bước: trình duyệt gửi <code>OPTIONS</code> để xin phép trước (gọi là <strong>preflight</strong>), rồi mới gửi POST thật. Vì vậy tab Network có hai dòng. curl và Postman không có luật này, nên "chạy được trong Postman" chưa chứng minh CORS đúng.')}</p>

<h2>${t('Change 3: errors the user can act on', 'Đổi 3: lỗi mà người dùng xử lý được')}</h2>
<p>${t('Real answers from the project:', 'Phản hồi thật từ dự án:')}</p>
${R400}
${R401}
${R409}
<table>
<thead><tr><th>${t('Status', 'Mã')}</th><th>${t('Means', 'Nghĩa là')}</th><th>${t('On the screen', 'Trên màn hình')}</th></tr></thead>
<tbody>
<tr><td>400</td><td>${t('the data is not valid', 'dữ liệu không hợp lệ')}</td><td>${t('message next to each wrong field; keep what was typed', 'báo cạnh từng ô sai; giữ nguyên chữ đã gõ')}</td></tr>
<tr><td>401</td><td>${t('the server does not know who you are', 'máy chủ chưa biết bạn là ai')}</td><td>${t('ask to sign in; do not lose the form', 'mời đăng nhập; đừng làm mất form')}</td></tr>
<tr><td>409</td><td>${t('valid, but conflicts with existing data', 'hợp lệ nhưng đụng dữ liệu đang có')}</td><td>${t('say what is already taken', 'nói rõ thứ gì đã có')}</td></tr>
<tr><td>${t('no status', 'không có mã')}</td><td>${t('server off, no network, or CORS', 'máy chủ tắt, mất mạng, hoặc CORS')}</td><td>${t('"Cannot reach the server", keep the form', '"Không kết nối được máy chủ", giữ form')}</td></tr>
</tbody>
</table>
${js(MA.form)}
<p>${t(
    'Checking in React as well is good for the user, but it never replaces the check on the server: anyone can call the API without your page.',
    'Kiểm thêm ở phía React giúp người dùng đỡ mất công, nhưng không thay được kiểm tra ở máy chủ: ai cũng gọi được API mà không cần trang của bạn.')}</p>

<h2>${t('Change 4: the server does the paging', 'Đổi 4: máy chủ chia trang')}</h2>
<p>json-server:</p>
${RA_JS}
<p>Spring Boot:</p>
${RA_SB}
<p>${t(
    'Do not download all the books and cut the list with <code>slice</code>: that works with 5 books and fails with 50,000. Send <code>page</code>, <code>size</code> and <code>q</code>, and draw only what comes back.',
    'Đừng tải hết sách về rồi cắt bằng <code>slice</code>: 5 cuốn thì được, 50.000 cuốn thì không. Hãy gửi <code>page</code>, <code>size</code>, <code>q</code> và chỉ vẽ những gì nhận về.')}</p>
${js(MA.ds)}
<ul>
<li>${t('The code counts from 0, the screen shows <code>page + 1</code>.', 'Trong mã đếm từ 0, trên màn hình hiện <code>page + 1</code>.')}</li>
<li>${t('A new search goes back to page 0, or the user may stand on page 3 of a 1-page result.', 'Tìm từ khóa mới thì về trang 0, nếu không người dùng có thể đứng ở trang 3 của một kết quả chỉ có 1 trang.')}</li>
<li>${t('<code>ignore</code> drops the answer of an old request that arrives late.', '<code>ignore</code> bỏ qua phản hồi của yêu cầu cũ về muộn.')}</li>
</ul>
${mo(t('main.jsx: puts the two parts together', 'main.jsx: ghép hai phần lại'), js(MA.app))}
<p>${t('What the real browser showed, step by step:', 'Kết quả thật trên trình duyệt, theo từng bước:')}</p>
${out(`
open page            Clean Code, Refactoring              Page 1 of 3
Next                Effective Java, Head First Java      Page 2 of 3
search "java"       Effective Java, Head First Java      Page 1 of 1
Save, not signed in Please sign in, then try again.      (title still in the box)
Save, empty title   Title is required / Price must be at least 1000
Save "refactoring"  A book named "refactoring" already exists
Save "Test Driven"  Saved "Test Driven"
`)}

<h2>${t('Common mistakes', 'Lỗi hay gặp')}</h2>
<table>
<thead><tr><th>${t('What you see', 'Bạn thấy')}</th><th>${t('Usual cause', 'Nguyên nhân thường gặp')}</th></tr></thead>
<tbody>
<tr><td><code>Failed to fetch</code></td><td>${t('Backend not running, wrong port, or CORS. Look at the console first, then open the API address in a new tab.', 'Backend chưa chạy, sai cổng, hoặc CORS. Xem console trước, rồi mở địa chỉ API ở một tab mới.')}</td></tr>
<tr><td>${t('Address becomes', 'Địa chỉ thành')} <code>undefined/api/books</code></td><td>${t('Wrong variable name in <code>.env</code>, or the dev server was not restarted.', 'Sai tên biến trong <code>.env</code>, hoặc chưa khởi động lại máy chủ dev.')}</td></tr>
<tr><td>${t('CORS works for GET but not POST', 'GET qua được CORS nhưng POST thì không')}</td><td>${t('POST is missing in <code>allowedMethods</code>, or a filter blocks <code>OPTIONS</code>.', 'Thiếu POST trong <code>allowedMethods</code>, hoặc có bộ lọc chặn <code>OPTIONS</code>.')}</td></tr>
<tr><td>${t('403 "Invalid CORS request"', '403 "Invalid CORS request"')}</td><td>${t('The origin is not in the list. <code>http://localhost:3000</code> and <code>http://127.0.0.1:3000</code> are different origins.', 'Origin không có trong danh sách. <code>http://localhost:3000</code> và <code>http://127.0.0.1:3000</code> là hai origin khác nhau.')}</td></tr>
<tr><td>${t('The list is empty although there is data', 'Danh sách rỗng dù có dữ liệu')}</td><td>${t('You asked for <code>page=1</code> when the first page is 0.', 'Bạn xin <code>page=1</code> trong khi trang đầu là 0.')}</td></tr>
<tr><td>json-server: <code>"items": 0</code></td><td>${t('Version 1.0 uses <code>_per_page</code>. The old <code>_limit</code> is read as a filter and matches nothing.', 'Bản 1.0 dùng <code>_per_page</code>. <code>_limit</code> của bản cũ bị hiểu là điều kiện lọc nên không khớp gì.')}</td></tr>
</tbody>
</table>

<h2>${t('Your turn', 'Tự làm')}</h2>
<ol>
<li>${t('Take your page from Exercise 26 or 27 and move every address into <code>api.js</code>.', 'Lấy trang của bạn ở Exercise 26 hoặc 27, chuyển mọi địa chỉ vào <code>api.js</code>.')}</li>
<li>${t('Remove your port from <code>app.cors.origins</code>, reproduce the CORS error, read it in the console, then fix it.', 'Bỏ cổng của bạn khỏi <code>app.cors.origins</code>, tạo lại lỗi CORS, đọc nó trong console rồi sửa.')}</li>
<li>${t('Stop the backend and press Save. The text in the form must still be there.', 'Tắt backend rồi bấm Save. Chữ trong form phải còn nguyên.')}</li>
<li>${t('Add a page-size box (2, 5, 10). Which page should the user be on after changing it?', 'Thêm ô chọn số dòng mỗi trang (2, 5, 10). Đổi xong thì người dùng nên đứng ở trang nào?')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Page 3 of 2 rows is not page 3 of 10 rows. The simplest safe choice is page 0.', 'Trang 3 khi mỗi trang 2 dòng không phải là trang 3 khi mỗi trang 10 dòng. Lựa chọn đơn giản và an toàn là về trang 0.')}</p></details></li>
<li>${t('Wait until typing stops before searching (300 ms).', 'Đợi người dùng ngừng gõ 300 ms rồi mới tìm.')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('<code>setTimeout</code> inside <code>useEffect</code>, and <code>clearTimeout</code> in the cleanup function.', '<code>setTimeout</code> trong <code>useEffect</code>, và <code>clearTimeout</code> trong hàm dọn dẹp.')}</p></details></li>
<li><strong>${t('In your own project', 'Trong dự án của bạn')}</strong> ${t('(requirements only): pick one list page. It must read from your backend, page on the server, show field errors on 400, keep the form on 401 and explain a 409. Write down which status your API returns in each case before coding.', '(chỉ nêu yêu cầu): chọn một trang danh sách. Trang phải đọc từ backend của bạn, chia trang ở máy chủ, hiện lỗi từng ô khi 400, giữ form khi 401 và giải thích khi 409. Trước khi viết mã, hãy ghi ra API trả mã nào trong từng trường hợp.')}
<details><summary>${t('Hint', 'Gợi ý')}</summary><p>${t('Start with GET only. Add one error at a time and try each with curl before the browser.', 'Bắt đầu với GET thôi. Thêm từng loại lỗi một, thử bằng curl trước rồi mới tới trình duyệt.')}</p></details></li>
</ol>

<h2>${t('Where next', 'Học gì tiếp')}</h2>
<ul>
<li>${lk('sb-21-1-kien-truc-spa', t('Spring Boot 21.1: dev proxy, CORS or one origin', 'Spring Boot 21.1: dev proxy, CORS hay cùng origin'))}</li>
<li>${lk('sb-21-2-jwt-refresh-cookie', t('Spring Boot 21.2: real sign-in with access and refresh tokens', 'Spring Boot 21.2: đăng nhập thật với access token và refresh token'))}. ${t('The fake token in this lesson is only for practising 401.', 'Token giả trong bài này chỉ để tập xử lý 401.')}</li>
<li>${lk('sb-21-3-cors-loi', t('Spring Boot 21.3: ProblemDetail in React forms', 'Spring Boot 21.3: ProblemDetail trong form React'))}</li>
</ul>
<p>${bai('fer202-11-6-quiz', t('Take the quiz for this lesson', 'Làm bài kiểm tra của bài này'))}.</p>
<p><em>${t(
    'Run for real on 26 December 2026: Spring Boot 4.2.1, OpenJDK 21.0.9, React 18.3.1, json-server 1.0.0-beta.15, Chromium. The data lives in memory, so restarting the backend resets it.',
    'Đã chạy thật ngày 26/12/2026: Spring Boot 4.2.1, OpenJDK 21.0.9, React 18.3.1, json-server 1.0.0-beta.15, Chromium. Dữ liệu nằm trong bộ nhớ nên khởi động lại backend là về như ban đầu.')}</em></p>`;
};

const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, explanation });
export default [
  {
    title: '11.6 — From json-server to a real Spring Boot API: address, CORS, 400/401/409, server paging|||11.6 — Từ json-server sang API Spring Boot thật: địa chỉ, CORS, 400/401/409, phân trang',
    slug: 'fer202-11-6-json-server-sang-spring',
    type: 'LESSON',
    description: 'Bài cầu nối: giữ trang React, thay json-server bằng API Spring Boot. Đổi bốn chỗ: địa chỉ trong .env, CORS, lỗi 400/401/409 và phân trang phía máy chủ. Mã chạy thật, có lỗi hay gặp, bài tự làm và đường sang chương 21 của khoá Spring Boot.',
    content: bi(THAN(true), THAN(false)),
  },
  {
    title: '11.6 — Quiz: json-server to Spring Boot|||11.6 — Kiểm tra: json-server sang Spring Boot',
    slug: 'fer202-11-6-quiz',
    type: 'QUIZ',
    description: 'Tám câu tình huống về địa chỉ API, CORS, mã lỗi và phân trang.',
    quiz: {
      timeLimitSeconds: 720,
      questions: [
        q('The console says "blocked by CORS policy". Where is the fix?|||Console báo "blocked by CORS policy". Sửa ở đâu?', ['In the React component|||Trong component React', 'In the backend: allow the origin of the page|||Ở backend: cho phép origin của trang', 'Add mode: "no-cors" to fetch|||Thêm mode: "no-cors" vào fetch', 'Clear the browser cache|||Xóa bộ nhớ đệm trình duyệt'], 1, 'The server decides who may read its answers. "no-cors" only hides the answer.|||Máy chủ quyết định ai được đọc phản hồi của nó. "no-cors" chỉ giấu phản hồi đi.'),
        q('A request works in Postman but fails in the browser with a CORS error. Why?|||Yêu cầu chạy được trong Postman nhưng trên trình duyệt báo lỗi CORS. Vì sao?', ['Postman uses another port|||Postman dùng cổng khác', 'Only browsers apply the CORS rule|||Chỉ trình duyệt áp dụng luật CORS', 'Postman is signed in|||Postman đã đăng nhập', 'React is too old|||React quá cũ'], 1, 'CORS protects people using a browser. Other programs do not check it.|||CORS bảo vệ người dùng trình duyệt. Chương trình khác không kiểm luật này.'),
        q('fetch receives status 409. What does the promise do?|||fetch nhận mã 409. Promise sẽ ra sao?', ['It rejects|||Bị reject', 'It resolves, with res.ok false|||Resolve, với res.ok là false', 'It never finishes|||Không bao giờ xong', 'It sends the request again|||Tự gửi lại'], 1, 'fetch rejects only when there is no response. Check res.ok yourself.|||fetch chỉ reject khi không có phản hồi. Bạn phải tự kiểm res.ok.'),
        q('The user saves a book whose title already exists. Which status fits best?|||Người dùng lưu cuốn sách có tên đã tồn tại. Mã nào hợp nhất?', ['200', '401', '404', '409'], 3, 'The data is valid but conflicts with what is stored.|||Dữ liệu hợp lệ nhưng đụng với thứ đang lưu.'),
        q('The API answers 401 while the user is filling in a long form. What should the page do?|||API trả 401 khi người dùng đang điền một form dài. Trang nên làm gì?', ['Clear the form and go home|||Xóa form rồi về trang chủ', 'Show "Unknown error"|||Hiện "Lỗi không xác định"', 'Keep the form and ask to sign in|||Giữ form và mời đăng nhập', 'Send the request again every second|||Gửi lại mỗi giây'], 2, '401 means the server does not know who is asking. The typed text must not be lost.|||401 nghĩa là máy chủ chưa biết ai đang hỏi. Không được làm mất chữ đã gõ.'),
        q('There are 5 books and size=2. Which request returns only the last book, when pages start at 0?|||Có 5 cuốn sách, size=2. Trang đếm từ 0 thì yêu cầu nào chỉ trả cuốn cuối?', ['page=1', 'page=2', 'page=3', 'page=5'], 1, 'Pages 0, 1, 2 hold 2 + 2 + 1 books.|||Các trang 0, 1, 2 chứa 2 + 2 + 1 cuốn.'),
        q('Why call setPage(0) when the search text changes?|||Vì sao gọi setPage(0) khi chữ tìm kiếm đổi?', ['React requires it|||React bắt buộc', 'The new result may have fewer pages than the current page number|||Kết quả mới có thể ít trang hơn số trang đang đứng', 'It makes the search faster|||Cho tìm nhanh hơn', 'To clear errors|||Để xóa lỗi'], 1, 'Otherwise the user can stand on a page that does not exist and see an empty list.|||Nếu không, người dùng có thể đứng ở trang không tồn tại và thấy danh sách rỗng.'),
        q('Which of these must never go into the .env of a React app?|||Thứ nào không bao giờ được để trong .env của ứng dụng React?', ['The address of the API|||Địa chỉ của API', 'The name of the app|||Tên ứng dụng', 'The database password|||Mật khẩu cơ sở dữ liệu', 'The default page size|||Số dòng mặc định mỗi trang'], 2, 'These values are built into the files the browser downloads, so everyone can read them.|||Các giá trị này nằm trong file mà trình duyệt tải về, nên ai cũng đọc được.'),
      ],
    },
  },
];
