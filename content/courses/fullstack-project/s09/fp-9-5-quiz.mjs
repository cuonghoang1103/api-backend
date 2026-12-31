/**
 * 9.5 — Kiểm tra Chương 9 (soạn 25/11/2026, phiên Mac tiếp quản agent fsp). BÀI THÊM (không có trong khung), slug mới fp-9-5-quiz.
 * 10 câu; đáp án dựa trên output chạy thật của bài 9.1–9.4 (Docker + compose trên máy nhà, cổng 41830).
 * Phân bố đáp án: A2 B3 C3 D2.
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '9.5 — Chapter 9 quiz|||9.5 — Kiểm tra Chương 9',
  slug: 'fp-9-5-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống từ chính lúc Docker hoá ChiaSe: ảnh 2,44 GB có .env bên trong, docker stop thoát mã 1, postinstall hỏng ở tầng deps, Prisma Studio lọt vào ảnh production, zod thiếu khi dựng web, tệp thiếu trả 200, WebSocket âm thầm kẹt polling, URL tải ảnh trỏ vào "kho", kẻ dò mật khẩu khoá luôn người khác sau Nginx, và trust proxy dư một lớp.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations taken from what actually happened while ChiaSe was containerized. Read every explanation, including for the questions you got right.</p>
<h3>Self-check before you start</h3>
<ul>
<li>From a clean clone I can run the whole app with <code>cp .env.example .env</code> + <code>docker compose up -d --build --wait</code>.</li>
<li>I can show that my API image has no <code>.env</code>, no source, no dev tools, and does not run as root.</li>
<li>I can explain why both <code>npm ci</code> steps are CACHED after a source-only change.</li>
<li>I can prove the login limiter counts the real user behind Nginx, and that a forged header does not help.</li>
<li>My Checkpoint 9 passes 20/20 (21/21 with Checkpoint 8).</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống lấy từ chính những gì đã xảy ra khi Docker hoá ChiaSe. Đọc mọi phần giải thích, kể cả câu bạn làm đúng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Từ một bản clone sạch tôi chạy được cả ứng dụng bằng <code>cp .env.example .env</code> + <code>docker compose up -d --build --wait</code>.</li>
<li>Tôi cho thấy được ảnh API không có <code>.env</code>, không mã nguồn, không công cụ dev, và không chạy bằng root.</li>
<li>Tôi giải thích được vì sao cả hai bước <code>npm ci</code> đều CACHED khi chỉ sửa mã nguồn.</li>
<li>Tôi chứng minh được bộ giới hạn đăng nhập đếm đúng người dùng thật sau Nginx, và header giả không giúp gì.</li>
<li>Checkpoint 9 của tôi đạt 20/20 (21/21 khi gọi cả Checkpoint 8).</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      q('The tutorial Dockerfile (FROM node:22-slim, COPY . ., RUN npm ci) built fine. Inside the image, apps/api/.env with the real JWT key was present. What is the most robust fix?|||Dockerfile "như tutorial" (FROM node:22-slim, COPY . ., RUN npm ci) dựng ổn. Trong ảnh có apps/api/.env chứa khoá JWT thật. Cách sửa chắc chắn nhất là gì?',
        ['Delete apps/api/.env in the last image layer with RUN rm|||Xoá apps/api/.env ở layer cuối bằng RUN rm',
         'Exclude .env files via .dockerignore and inject config at runtime|||Loại tệp .env bằng .dockerignore rồi truyền cấu hình lúc chạy',
         'Keep the file in the image and restrict registry access|||Giữ tệp trong image và giới hạn quyền truy cập registry',
         'Pass the key as a build argument instead of copying it|||Truyền khoá qua đối số build thay vì chép tệp'],
        1,
        'EN: rm in a later layer leaves the file in the earlier layer (anyone with the image can extract it); ARG values end up in the image history; "private" only narrows who can pull — Codecov 2021 lost a credential from its image-building process. What is never in the context can never be in an image.|||VI: rm ở tầng sau vẫn để tệp nằm ở tầng trước (ai có ảnh cũng lôi ra được); giá trị ARG nằm lại trong lịch sử ảnh; "riêng tư" chỉ thu hẹp ai kéo được — Codecov 2021 mất thông tin xác thực từ chính quy trình dựng ảnh. Thứ không bao giờ có trong ngữ cảnh thì không bao giờ có trong ảnh.'),
      q('In the lab, npm is PID 1 and the API has a SIGTERM handler. Why does docker stop report npm error signal SIGTERM and exit code 1?|||Trong lab, npm là PID 1 và API có handler cho SIGTERM. Vì sao docker stop báo npm error signal SIGTERM và mã thoát 1?',
        ['npm as PID 1 reports a failed script|||npm ở PID 1 báo script thất bại',
         'The API lacks a handler for SIGTERM|||API thiếu handler cho SIGTERM',
         'Docker uses exit code 1 for any stopped container|||Docker dùng mã thoát 1 cho mọi container bị dừng',
         'The base image blocks signals to Node|||Image nền chặn tín hiệu tới Node'],
        0,
        'EN: docker top showed three processes: npm, sh, node. The server.ts handler exists (Chapter 7) — with CMD ["node", "apps/api/dist/server.js"] the same image stops in 1.20 s with exit 0 and both shutdown log lines. And it was the slim image, not alpine.|||VI: docker top cho thấy ba tiến trình: npm, sh, node. Hàm xử lý trong server.ts có sẵn (Chương 7) — với CMD ["node", "apps/api/dist/server.js"] cùng ảnh đó tắt trong 1,20 s, mã 0, đủ hai dòng log. Và đó là ảnh slim, không phải alpine.'),
      q('In the deps stage (only package*.json copied), npm ci -w apps/api fails with "Could not find Prisma Schema". What happened?|||Ở tầng deps (mới chép package*.json), npm ci -w apps/api hỏng với "Could not find Prisma Schema". Chuyện gì xảy ra?',
        ['Prisma lacks support for container builds|||Prisma thiếu hỗ trợ build trong container',
         'The build stage lacks DATABASE_URL|||Bước build thiếu DATABASE_URL',
         'Postinstall ran before the schema was copied|||Postinstall chạy trước khi chép schema',
         'The lockfile points to an outdated package|||Lockfile trỏ tới gói cũ'],
        2,
        'EN: postinstall is convenient in dev and wrong in a cache-friendly Dockerfile, where the schema arrives one stage later. generate does not need a database (prisma.config.ts does not require DATABASE_URL for it, Chapter 2). argon2 and sharp did not need install scripts either: prebuilt binaries.|||VI: postinstall tiện lúc dev và sai trong một Dockerfile tối ưu cache, nơi schema tới muộn một tầng. generate không cần CSDL (prisma.config.ts không đòi DATABASE_URL cho bước này, Chương 2). argon2 và sharp cũng không cần script cài: có bản nhị phân dựng sẵn.'),
      q('The prod-deps stage uses npm ci --omit=dev, yet the image still contains the Prisma CLI, Prisma Studio and react-dom (864 MB). Why?|||Tầng prod-deps dùng npm ci --omit=dev, vậy mà ảnh vẫn có Prisma CLI, Prisma Studio và react-dom (864 MB). Vì sao?',
        ['npm ignores --omit=dev without NODE_ENV|||npm bỏ qua --omit=dev khi thiếu NODE_ENV',
         'The npm cache restores development packages|||Cache npm khôi phục gói dành cho dev',
         'The API depends directly on react-dom|||API phụ thuộc trực tiếp vào react-dom',
         'The optional peer is marked devOptional|||Peer tuỳ chọn được đánh dấu devOptional'],
        3,
        'EN: npm explain prisma showed "peerOptional prisma@* from @prisma/client"; Studio pulled React as a peer. The fix deletes every devOptional package listed in the lockfile — a rule from data, not a hand-made list. Result: 176 MB of runtime dependencies, 0 dev tools.|||VI: npm explain prisma in ra "peerOptional prisma@* from @prisma/client"; Studio kéo React theo dạng peer. Cách sửa xoá mọi gói devOptional mà lockfile liệt kê — luật lấy từ dữ liệu, không phải danh sách viết tay. Kết quả: 176 MB thư viện chạy, 0 công cụ dev.'),
      q('Building the web image with npm ci -w apps/web fails: "../api/src/schemas/error.schema.ts: Cannot find module zod". It always worked on your laptop. Best fix?|||Dựng ảnh web với npm ci -w apps/web thì hỏng: "../api/src/schemas/error.schema.ts: Cannot find module zod". Trên máy bạn lúc nào cũng chạy. Cách sửa tốt nhất?',
        ['Copy the root node_modules into the image|||Chép node_modules ở gốc vào image',
         'Declare zod as a web devDependency|||Thêm zod vào devDependencies của web',
         'Disable type checking during the Docker build|||Tắt kiểm kiểu lúc build Docker',
         'Run npm install instead of npm ci|||Chạy npm install thay cho npm ci'],
        1,
        'EN: npm ls zod showed it belongs only to api. The web imports the contract with import type, so zod never reaches the browser; tsc still needs its declarations. Docker starts from nothing, which makes it a detector for undeclared dependencies.|||VI: npm ls zod cho thấy nó chỉ thuộc api. Web import hợp đồng bằng import type nên zod không tới trình duyệt; tsc vẫn cần khai báo kiểu của nó. Docker bắt đầu từ số không, nên nó là máy dò phụ thuộc chưa khai.'),
      q('curl -I localhost:41830/khong-co.png returns 200 text/html. You add location ~ \\.[a-zA-Z0-9]+$ { try_files $uri =404; } and now every post image under /chiase/ is 404. Why?|||curl -I localhost:41830/khong-co.png trả 200 text/html. Bạn thêm location ~ \\.[a-zA-Z0-9]+$ { try_files $uri =404; } và giờ mọi ảnh bài viết dưới /chiase/ đều 404. Vì sao?',
        ['The regex outranks the plain prefix|||Regex ưu tiên hơn prefix thường',
         'MinIO rejects the proxied image requests|||MinIO từ chối request ảnh qua proxy',
         'Nginx skips proxying files with extensions|||Nginx bỏ qua proxy cho tệp có phần mở rộng',
         'The fallback needs to point to index.html|||Đường dẫn dự phòng cần trỏ tới index.html'],
        0,
        'EN: Order: exact (=), then longest prefix — if it is ^~ stop — then regex in file order, then the remembered prefix. Images end in .webp, so the regex won. The same rule then broke index.html caching (internal redirect to /index.html), fixed with location = /index.html.|||VI: Thứ tự: khớp chính xác (=), rồi tiền tố dài nhất — nếu có ^~ thì dừng — rồi regex theo thứ tự trong tệp, rồi tới tiền tố đã nhớ. Ảnh có đuôi .webp nên regex thắng. Cũng luật đó sau đó làm index.html mất no-cache (chuyển hướng nội bộ tới /index.html), sửa bằng location = /index.html.'),
      q('Without the two lines proxy_set_header Upgrade/Connection in location /socket.io/, what did the measurement show?|||Thiếu hai dòng proxy_set_header Upgrade/Connection trong location /socket.io/, phép đo cho thấy gì?',
        ['Socket.IO emitted connect_error|||Socket.IO phát connect_error',
         'Nginx returned 426 Upgrade Required|||Nginx trả 426 Upgrade Required',
         'Socket.IO stayed on long-polling|||Socket.IO vẫn dùng long-polling',
         'The browser switched to Server-Sent Events|||Trình duyệt chuyển sang Server-Sent Events'],
        2,
        'EN: "connect sau 31 ms, kiểu truyền: polling … sau 3 s: polling" versus an upgrade to websocket after 147 ms with the headers. Silent degradation: the app "works", each event costs a request, and multi-instance needs sticky sessions. Measure the transport.|||VI: "connect sau 31 ms, kiểu truyền: polling … sau 3 s: polling" so với nâng cấp lên websocket sau 147 ms khi đủ header. Suy giảm âm thầm: ứng dụng vẫn "chạy", mỗi sự kiện tốn một request, nhiều instance thì cần sticky session. Phải đo kiểu truyền.'),
      q('The browser cannot resolve kho in a presigned URL. How can ChiaSe keep direct signed uploads through the existing proxy?|||Trình duyệt không phân giải được kho trong URL đã ký. ChiaSe giữ cách tải trực tiếp qua proxy hiện có thế nào?',
        ['Publish the storage port and edit each client’s hosts file|||Mở cổng kho và sửa tệp hosts trên mỗi máy client',
         'Send the upload through the API instead of a signed URL|||Gửi tệp qua API thay vì URL đã ký',
         'Rewrite the signed host in the client before the PUT|||Đổi host đã ký ở client trước khi PUT',
         'Sign the public endpoint and preserve Host at the proxy|||Ký endpoint công khai và giữ nguyên Host tại proxy'],
        3,
        'EN: The signature covers the host, so rewriting it on the frontend gives 403 — so did $host (port dropped): SignatureDoesNotMatch. Uploading through the API throws away the design of Chapter 4. Also measured: Nginx\'s default 1 MB body limit returned 413 for a 3.6 MB photo until client_max_body_size 6m.|||VI: Chữ ký bao gồm host, nên sửa host ở frontend sẽ ra 403 — y như $host (mất cổng): SignatureDoesNotMatch. Tải qua API là vứt bỏ thiết kế của Chương 4. Cũng đo được: giới hạn thân 1 MB mặc định của Nginx trả 413 cho ảnh 3,6 MB tới khi đặt client_max_body_size 6m.'),
      q('Behind Nginx with trust proxy off, a bot makes 12 wrong logins from machine A. A real user on machine B logs in correctly for the first time. Result?|||Sau Nginx, trust proxy tắt, một con bot đăng nhập sai 12 lần từ máy A. Người dùng thật ở máy B đăng nhập đúng lần đầu tiên. Kết quả?',
        ['200 because the limiter counts by email|||200 vì bộ giới hạn đếm theo email',
         '429 because both clients share the proxy IP|||429 vì hai client dùng chung IP proxy',
         '401 because the first login changed the password|||401 vì lần đăng nhập đầu đổi mật khẩu',
         '502 because Nginx blocks the second machine|||502 vì Nginx chặn máy thứ hai'],
        1,
        'EN: Measured: "429 QUA_NHIEU_LAN" for B. express-rate-limit had warned ERR_ERL_UNEXPECTED_X_FORWARDED_FOR in the API log. With TRUST_PROXY=1 B got 200 and A stayed limited.|||VI: Đo được: B nhận "429 QUA_NHIEU_LAN". express-rate-limit đã cảnh báo ERR_ERL_UNEXPECTED_X_FORWARDED_FOR trong log API. Với TRUST_PROXY=1, B nhận 200 còn A vẫn bị chặn.'),
      q('There is exactly one proxy (Nginx). Someone sets TRUST_PROXY=2 "to be safe". An attacker sends 200 wrong logins, each with a different fake X-Forwarded-For. What happens?|||Chỉ có đúng một proxy (Nginx). Ai đó đặt TRUST_PROXY=2 "cho chắc". Kẻ tấn công gửi 200 lần đăng nhập sai, mỗi lần một X-Forwarded-For giả khác nhau. Điều gì xảy ra?',
        ['The fake header is removed before rate limiting|||Header giả bị xoá trước khi giới hạn tần suất',
         'Express refuses the proxy configuration|||Express từ chối cấu hình proxy',
         'All 200 get 401 as the trusted IP changes|||Cả 200 lượt nhận 401 vì IP tin cậy thay đổi',
         'The first ten get 401 and the rest get 429|||Mười lượt đầu nhận 401, còn lại nhận 429'],
        2,
        'EN: Measured "200 401". Nginx appends (proxy_add_x_forwarded_for), it does not strip what the client sent. Trust exactly the real number of hops; config.ts rejects "true". (Express refusing to start is what happens with TRUST_PROXY=true in ChiaSe, not with 2.)|||VI: Đo được "200 401". Nginx ghi THÊM (proxy_add_x_forwarded_for), không gỡ phần người gửi tự viết. Tin đúng số lớp thật; config.ts từ chối "true". (Từ chối khởi động là chuyện xảy ra với TRUST_PROXY=true trong ChiaSe, không phải với 2.)'),
    ],
  },
};
