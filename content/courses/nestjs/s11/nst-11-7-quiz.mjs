/**
 * 11.7 — Kiểm tra Chương 11 (khoá nestjs, soạn 24/11/2026). 10 câu; đáp án đối chiếu output chạy thật (scratchpad/nst/lab/c11/o):
 * câu 1 111-Dockerfile-migrate-cuoi, câu 2 111-npm-ls + 111-sau, câu 3 111-sigterm-debian, câu 4 112 (lập luận + 112-pg-chet),
 * câu 5 112-song-lo, câu 6 112-tat-D, câu 7 113-ci-thieu-generate, câu 8 114-cache-lo, câu 9 115-throttle-hai-ban, câu 10 114-nang-sau-node24 + 114-nang-node24-co.
 * Phân bố đáp án: A3 B2 C3 D2.
 */
export default {
  title: '11.7 — Chapter 11 quiz|||11.7 — Kiểm tra Chương 11',
  slug: 'nst-11-7-quiz',
  type: 'QUIZ',
  isFreePreview: true,
  description: '10 câu tình huống về Chương 11: target mặc định của docker build, devOptional và --omit, CMD dạng shell với SIGTERM, liveness có nên hỏi DB, attempt() của terminus làm lộ dữ liệu, đóng pool sai hook, CI thiếu prisma generate, CacheInterceptor toàn cục, throttler khi có hai bản, Nest 12 + Jest trên Node 24. Câu nào cũng đối chiếu output chạy thật.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 11 · Check</span>
<h2>Check what stuck</h2>
<p class="lead">Ten situations, each checked against real output from this chapter (Docker BuildKit, node:22 / node:22-alpine, Nest 12.6, @nestjs/terminus 12.2, @nestjs/throttler 6.8, @nestjs/cache-manager 12.0, Prisma 7.10, nginx 1.29, HAProxy 3.2, Jest 30.5).</p>
<h3>Self-check before you start</h3>
<ul>
<li>I can write a four-stage Dockerfile for a Nest + Prisma project and explain every <code>--omit</code> flag.</li>
<li>I know who PID 1 is in my container and what happens on <code>docker stop</code>.</li>
<li>I can write liveness and readiness correctly and know the order of shutdown hooks.</li>
<li>I can read a red CI run and name the cause from the first error.</li>
<li>I know which "quick wins" (global cache, <code>audit fix --force</code>, adapter switch) are traps.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 11 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì</h2>
<p class="lead">Mười tình huống, câu nào cũng đã đối chiếu với output chạy thật trong chương (Docker BuildKit, node:22 / node:22-alpine, Nest 12.6, @nestjs/terminus 12.2, @nestjs/throttler 6.8, @nestjs/cache-manager 12.0, Prisma 7.10, nginx 1.29, HAProxy 3.2, Jest 30.5).</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi viết được Dockerfile bốn tầng cho dự án Nest + Prisma và giải thích được từng cờ <code>--omit</code>.</li>
<li>Tôi biết ai là PID 1 trong container của mình và chuyện gì xảy ra khi <code>docker stop</code>.</li>
<li>Tôi viết đúng liveness và readiness, và biết thứ tự các hook lúc tắt.</li>
<li>Tôi đọc được một lượt CI đỏ và gọi tên nguyên nhân từ lỗi đầu tiên.</li>
<li>Tôi biết "mẹo nhanh" nào (cache toàn cục, <code>audit fix --force</code>, đổi adapter) là bẫy.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 900,
    questions: [
      {
        question: 'A Dockerfile defines stages deps, build, prod-deps, runtime and then migrate (last). CI runs `docker build -t api .` and deploys the result. What is deployed?|||Một Dockerfile có các tầng deps, build, prod-deps, runtime rồi migrate (cuối cùng). CI chạy `docker build -t api .` và deploy kết quả. Thứ được deploy là gì?',
        options: [
          'The runtime stage named in the Dockerfile|||Stage runtime có tên trong Dockerfile',
          'The first stage, deps|||Stage đầu tiên là deps',
          'The last stage, migrate|||Stage cuối cùng là migrate',
          'No stage because --target is required|||Không stage nào vì bắt buộc có --target',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 11.1, trap 1. Keep runtime last or always pass --target runtime.|||VI: Bài 11.1, bẫy 1. Giữ runtime ở cuối hoặc luôn truyền --target runtime.',
      },
      {
        question: 'In the lesson\'s npm build, prisma and typescript are marked devOptional. Which install command removed both from the runtime stage?|||Trong bản build npm của bài, prisma và typescript được đánh dấu devOptional. Lệnh nào loại cả hai khỏi stage runtime?',
        options: [
          'npm ci --omit=dev --omit=optional',
          'npm ci --omit=dev --omit=peer',
          'npm ci --omit=optional --omit=peer',
          'npm ci --omit=dev --include=optional',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: Both packages were dev dependencies and optional peers of @prisma/client. The lockfile marked them devOptional. Omitting both groups reduced the measured installation from 464 MB to 192 MB.|||VI: Cả hai gói vừa là dev dependency vừa là optional peer của @prisma/client. Lockfile đánh dấu devOptional. Bỏ cả hai nhóm giảm dung lượng cài đặt đo được từ 464 MB xuống 192 MB.',
      },
      {
        question: 'In the lesson\'s node:22 Debian image, shell-form CMD npm run start:prod leaves /bin/sh as PID 1. What did docker stop do?|||Trong image node:22 Debian của bài, CMD npm run start:prod kiểu shell đặt /bin/sh làm PID 1. docker stop làm gì?',
        options: [
          'Stops in about 0.2 s with exit code 0 — enableShutdownHooks handles SIGTERM|||Dừng trong khoảng 0,2 giây với mã 0 — enableShutdownHooks xử lý SIGTERM',
          'Waited about 10 seconds, then killed it with exit 137|||Chờ khoảng 10 giây rồi kill với mã 137',
          'Stops immediately with exit 1 because npm reports an error|||Dừng ngay với mã 1 vì npm báo lỗi',
          'Stopped after the shutdown hook closed the database|||Dừng sau khi hook shutdown đóng database',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 11.1, section 5: 10.4 s, ExitCode 137 on Debian. On Alpine busybox sh execs the last command, so the same line looks fine — a trap when the base image changes. Exec form ["node","dist/main.js"]: 0.2 s, 0.|||VI: Bài 11.1, mục 5: 10,4 giây, ExitCode 137 trên Debian. Trên Alpine, sh của busybox exec luôn lệnh cuối nên cùng dòng đó trông ổn — bẫy khi đổi ảnh nền. Dạng exec ["node","dist/main.js"]: 0,2 giây, mã 0.',
      },
      {
        question: 'All replicas use a database ping for liveness. PostgreSQL stays down longer than the probe failure threshold. What happens?|||Mọi replica dùng ping database cho liveness. PostgreSQL sập lâu hơn ngưỡng lỗi probe. Chuyện gì xảy ra?',
        options: [
          'Nothing changes — liveness and readiness are treated the same|||Không có gì khác — liveness và readiness được xử lý như nhau',
          'Traffic is moved to healthy replicas — exactly what we want|||Request được chuyển sang các bản khoẻ — đúng điều ta muốn',
          'The platform pauses only new deployments|||Nền tảng chỉ tạm dừng deploy mới',
          'All replicas fail liveness and restart repeatedly|||Mọi replica trượt liveness và khởi động lại liên tục',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: Lesson 11.2, section 1. All replicas share the same DB, so "move traffic to healthy replicas" is impossible — there are none.|||VI: Bài 11.2, mục 1. Mọi bản dùng chung một DB nên "chuyển sang bản khoẻ" là không thể — chẳng còn bản nào khoẻ.',
      },
      {
        question: 'With @nestjs/terminus 12.2 a readiness indicator is written `this.hi.check("db").attempt(() => this.pool.query("SELECT 1"))`. What does GET /health/ready return?|||Với @nestjs/terminus 12.2, một indicator readiness viết `this.hi.check("db").attempt(() => this.pool.query("SELECT 1"))`. GET /health/ready trả gì?',
        options: [
          'The full pg result inside details.db|||Toàn bộ kết quả pg trong details.db',
          'Only the indicator\'s status inside details.db|||Chỉ trạng thái indicator trong details.db',
          'A 500, because attempt() must return a boolean|||Lỗi 500, vì attempt() phải trả boolean',
          'Only the row count inside details.db|||Chỉ số dòng trong details.db',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: In the Terminus 12.2 experiment, attempt() included the value returned by the callback in the indicator details. Returning the entire query result exposed driver internals and triggered a deprecation warning.|||VI: Trong phép thử Terminus 12.2, attempt() đưa giá trị callback trả về vào chi tiết indicator. Trả toàn bộ kết quả truy vấn làm lộ thông tin nội bộ driver và gây cảnh báo deprecation.',
      },
      {
        question: 'TerminusModule has gracefulShutdownTimeoutMs: 1500. A provider closes the pg pool in onModuleDestroy. During the 1.5 s after SIGTERM, requests that touch the DB get…|||TerminusModule đặt gracefulShutdownTimeoutMs: 1500. Một provider đóng pool pg ở onModuleDestroy. Trong 1,5 giây sau SIGTERM, request chạm DB nhận…',
        options: [
          '200 because the grace period precedes every hook|||200 vì thời gian chờ diễn ra trước mọi hook',
          'Connection refused because the HTTP server closed|||Kết nối bị từ chối vì HTTP server đã đóng',
          '500 because the pool is already closed|||500 vì pool đã đóng',
          '503 from every route, set by terminus|||503 ở mọi route, do terminus đặt',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Lesson 11.2, config D. Close pools in onApplicationShutdown, which runs after the HTTP server is closed.|||VI: Bài 11.2, cấu hình D. Đóng pool ở onApplicationShutdown, hook chạy sau khi server HTTP đã đóng.',
      },
      {
        question: 'CI on a fresh checkout fails at `npm run typecheck` with "Property \'booking\' does not exist on type \'PrismaService\'" and TS2307 for ./generated/prisma/client.js. Locally everything compiles. Most likely cause?|||CI trên bản checkout mới đỏ ở `npm run typecheck` với "Property \'booking\' does not exist on type \'PrismaService\'" và TS2307 cho ./generated/prisma/client.js. Ở máy thì biên dịch được hết. Nguyên nhân khả dĩ nhất?',
        options: [
          'TypeScript version differs between CI and the laptop|||Phiên bản TypeScript khác nhau giữa CI và laptop',
          'CI skipped prisma generate on the fresh checkout|||CI bỏ qua prisma generate khi checkout mới',
          'PostgreSQL service is not healthy yet|||Service PostgreSQL chưa healthy',
          'CI ran a different linter before checking types|||CI chạy linter khác trước khi kiểm tra kiểu',
        ],
        correctIndex: 1, points: 1,
        explanation: 'EN: Lesson 11.3, red run #2. Typecheck does not touch the DB, so service health is irrelevant here.|||VI: Bài 11.3, lần đỏ thứ hai. Typecheck không chạm DB nên sức khoẻ service không liên quan.',
      },
      {
        question: 'With default CacheInterceptor and two users on one instance, what happens when both request GET /bookings/mine within the TTL?|||Với CacheInterceptor mặc định và hai user trên cùng instance, điều gì xảy ra khi cả hai gọi GET /bookings/mine trong TTL?',
        options: [
          'Nothing — CacheInterceptor skips requests with an Authorization header|||Không sao — CacheInterceptor tự bỏ qua request có header Authorization',
          'Only POST requests are cached, so GET is safe|||Chỉ POST được cache, nên GET an toàn',
          'Each user gets a cache entry keyed by Authorization|||Mỗi user có mục cache riêng theo Authorization',
          'The second user receives the first user\'s cached bookings|||User thứ hai nhận lịch đặt trong cache của user đầu',
        ],
        correctIndex: 3, points: 1,
        explanation: 'EN: The default cache key uses the URL. Both users requested the same path, so the second request hit the first response. Skip caching personal data or include the user identity in the key.|||VI: Key cache mặc định dựa vào URL. Hai người dùng gọi cùng đường dẫn nên request sau lấy phản hồi trước. Hãy bỏ cache dữ liệu riêng hoặc đưa danh tính người dùng vào key.',
      },
      {
        question: 'Two replicas with separate in-memory counters each allow 100 requests per minute per IP. With even distribution in one window, how many requests can pass?|||Hai replica có bộ đếm RAM riêng, mỗi replica cho 100 request mỗi phút mỗi IP. Nếu chia đều trong một cửa sổ, tối đa bao nhiêu request qua được?',
        options: [
          '100',
          '50',
          '200',
          '300',
        ],
        correctIndex: 2, points: 1,
        explanation: 'EN: Each replica counts requests independently. An even split can therefore admit 200 requests. The actual test admitted 199, while a shared Redis counter rejected request 101.|||VI: Từng replica đếm request độc lập nên chia đều có thể cho qua 200 request. Phép thử thực tế cho qua 199 request, còn bộ đếm Redis dùng chung từ chối request thứ 101.',
      },
      {
        question: 'In the lesson\'s Nest 12 migration test with Jest on Node 24.22, which setting enabled vm.SourceTextModule?|||Trong phép thử chuyển sang Nest 12 với Jest trên Node 24.22 của bài, thiết lập nào bật vm.SourceTextModule?',
        options: [
          'NODE_OPTIONS=--experimental-vm-modules',
          'NODE_OPTIONS=--enable-source-maps',
          'NODE_OPTIONS=--experimental-require-module',
          'NODE_OPTIONS=--experimental-strip-types',
        ],
        correctIndex: 0, points: 1,
        explanation: 'EN: In the tested Jest setup the flag made vm.SourceTextModule available. With it, all four tests passed.|||VI: Trong cấu hình Jest đã thử, cờ này cho phép dùng vm.SourceTextModule. Khi bật cờ, cả bốn test đều đạt.',
      },
    ],
  },
};
