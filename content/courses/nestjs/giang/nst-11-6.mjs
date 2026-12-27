/** Giảng theo slide — bài 11.6 (deck nst-11-6, 20 slide). EN/VI cùng ý; VI tự nhiên cho người mới học. */
import { walkNst } from '../_slides.mjs';

export default walkNst(
  'nst-11-6',
  'Project milestone 11: Docker & CI',
  'Mốc dự án 11: đưa dự án vào Docker kèm CI',
  [
    [
      1,
      'Project milestone 11: Docker & CI in action',
      `<p>Lesson 11.6 wraps up Chapter 11 by assembling everything we measured in lessons 11.1 through 11.5 into the real <code>lab-booking</code> repository. The goal is simple and concrete: a reviewer clones the project, starts the whole stack with one command, and sees CI green on every push.</p>`,
      `<p>Bài 11.6 khép lại Chương 11 bằng cách lắp ghép toàn bộ những gì ta đã đo từ bài 11.1 đến 11.5 vào dự án <code>lab-booking</code> thật. Mục tiêu rất rõ ràng: người chấm chỉ cần clone mã nguồn, chạy đúng một lệnh để dựng toàn bộ hệ thống, và thấy CI (tích hợp liên tục) xanh sau mỗi lần đẩy mã.</p>`,
    ],
    [
      2,
      'What Milestone 11 adds to lab-booking',
      `<p>We start from Milestone 10 (lesson 10.6), which already has 47 passing tests, a realtime gateway, and two API replicas wired through Redis. Milestone 11 layers on the four-stage Docker image, Compose orchestration, health endpoints, graceful shutdown, a shared Redis rate limiter, and three CI jobs — bringing the suite to 52 passing tests.</p><p>Remember that your own project follows this exact same blueprint; only the service names and domain modules change.</p>`,
      `<p>Ta xuất phát từ Mốc 10 (bài 10.6), vốn đã có 47 test xanh, cổng realtime và hai bản sao (replica) API nối qua Redis. Mốc 11 bổ sung thêm ảnh Docker bốn tầng, điều phối Compose, các endpoint kiểm tra sức khoẻ, quy trình tắt êm (graceful shutdown), bộ giới hạn tần suất dùng chung trên Redis và ba job CI — nâng tổng số lên 52 test xanh.</p><p>Hãy nhớ đề tài của bạn cũng đi theo đúng bản thiết kế này, chỉ khác tên dịch vụ và nghiệp vụ.</p>`,
    ],
    [
      3,
      'Everyday example first: a sealed container at customs',
      `<p>Handing someone raw source code and a long setup wiki is like shipping loose machine parts — something always breaks on another laptop. Docker and Compose act like a sealed shipping container that carries the exact runtime, database, and proxy together.</p><p>CI acts like an automated customs gate: every single push must pass linting, typechecks, real database tests, and a clean Docker build before anyone merges it.</p>`,
      `<p>Gửi cho người khác mã nguồn rời kèm một trang hướng dẫn cài đặt dài dằng dặc giống như giao linh kiện tháo rời — sang máy khác kiểu gì cũng trục trặc. Docker và Compose giống một thùng container niêm phong, gói trọn môi trường chạy, cơ sở dữ liệu và proxy đi cùng nhau.</p><p>Còn CI giống cổng kiểm định tự động: mọi lần đẩy mã đều phải qua kiểm lỗi cú pháp, kiểu dữ liệu, test với DB thật và bước dựng ảnh Docker sạch trước khi được gộp nhánh.</p>`,
    ],
    [
      4,
      'Six pass criteria for Milestone 11',
      `<p>These six cards are the complete pass checklist from the project brief: a four-stage non-root <code>Dockerfile</code> with a tight <code>.dockerignore</code>, a health-gated <code>compose.yaml</code>, public unthrottled health probes, config-driven graceful shutdown, a shared Redis rate limiter, and a three-job GitHub Actions workflow with a clear README.</p><p>Use these six boxes as your pre-submission checklist — every item maps directly to an automated test or a grading criterion.</p>`,
      `<p>Sáu thẻ này là bảng kiểm đạt trọn vẹn theo đề bài: <code>Dockerfile</code> bốn tầng chạy bằng user không phải root kèm <code>.dockerignore</code> gọn sạch, <code>compose.yaml</code> có cổng chờ sức khoẻ, endpoint health công khai không bị giới hạn tần suất, tắt êm theo cấu hình, bộ giới hạn tần suất dùng chung trên Redis, và quy trình GitHub Actions ba job kèm README rõ ràng.</p><p>Hãy dùng sáu ô này làm danh sách rà soát trước khi nộp — từng mục đều tương ứng trực tiếp với một bài test hoặc tiêu chí chấm điểm.</p>`,
    ],
    [
      5,
      'Architecture: one command boots the whole stack',
      `<p>The top strip shows the strict startup order enforced by Compose: PostgreSQL and Redis become healthy first, then the one-shot <code>migrate</code> container runs and exits cleanly, then <code>api-1</code>, <code>api-2</code>, and <code>worker</code> boot, and finally nginx opens port 42150.</p><p>At runtime, nginx distributes client traffic across both API replicas, polls <code>/health/ready</code> internally, and blocks external requests to <code>/health/</code> so internal dependency status never leaks to the public.</p>`,
      `<p>Dải trên cùng cho thấy thứ tự khởi động chặt chẽ do Compose bảo đảm: PostgreSQL và Redis phải khoẻ trước, tiếp đến container <code>migrate</code> chạy một lần rồi thoát sạch, sau đó <code>api-1</code>, <code>api-2</code> và <code>worker</code> mới khởi chạy, và cuối cùng nginx mở cổng 42150.</p><p>Khi vận hành, nginx chia tải giữa hai bản API, tự gọi <code>/health/ready</code> ở mạng nội bộ và chặn mọi truy cập <code>/health/</code> từ bên ngoài để không lộ trạng thái hạ tầng ra công chúng.</p>`,
    ],
    [
      6,
      'Step 1 — two new configuration variables',
      `<p>Milestone 11 introduces two Zod-validated environment variables in <code>env.schema.ts</code>: <code>RATE_LIMIT_PER_MIN</code> (default 100) and <code>SHUTDOWN_GRACE_MS</code> (default 0, capped at 30 seconds).</p><p>Defaulting the shutdown grace period to zero is intentional: local development and automated test suites shut down immediately without artificial delays, while production Compose sets a value at least as long as the load balancer health-check interval.</p>`,
      `<p>Mốc 11 thêm hai biến môi trường được kiểm định bằng Zod trong <code>env.schema.ts</code>: <code>RATE_LIMIT_PER_MIN</code> (mặc định 100) và <code>SHUTDOWN_GRACE_MS</code> (mặc định 0, tối đa 30 giây).</p><p>Để mặc định thời gian chờ tắt bằng 0 là có chủ ý: môi trường dev và bộ test tắt ngay lập tức không bị chờ vô ích, còn môi trường chạy thật trong Compose sẽ cấu hình giá trị lớn hơn hoặc bằng chu kỳ kiểm tra sức khoẻ của bộ cân bằng tải (load balancer).</p>`,
    ],
    [
      7,
      'Why in-memory throttling fails with two replicas',
      `<p>Nest's default throttler stores request counters inside each Node process's own RAM. With two API replicas behind nginx, a single IP can hit <code>api-1</code> 100 times and <code>api-2</code> 100 times — effectively doubling the limit to 200 requests per minute.</p><p>Moving the counter to Redis gives every replica one shared truth, so request number 101 receives HTTP 429 regardless of which container handles it. Because <code>@nest-lab/throttler-storage-redis</code> 1.2.0 did not yet support Nest 12, we write a clean ~25-line adapter ourselves using <code>ioredis</code>.</p>`,
      `<p>Bộ giới hạn tần suất (throttler) mặc định của Nest lưu bộ đếm ngay trong RAM của từng tiến trình Node. Khi chạy hai bản API sau nginx, một địa chỉ IP có thể gọi 100 lần vào <code>api-1</code> và 100 lần vào <code>api-2</code> — vô tình nhân đôi hạn mức thành 200 request mỗi phút.</p><p>Chuyển bộ đếm sang Redis giúp mọi bản API dùng chung một con số duy nhất, nên request thứ 101 chắc chắn nhận mã 429 dù rơi vào container nào. Vì gói <code>@nest-lab/throttler-storage-redis</code> 1.2.0 chưa hỗ trợ Nest 12, ta tự viết lớp lưu trữ gọn khoảng 25 dòng bằng <code>ioredis</code>.</p>`,
    ],
    [
      8,
      'Step 2a — implementing RedisThrottlerStorage',
      `<p>Inside <code>increment()</code>, one Redis <code>MULTI</code> pipeline runs <code>INCR</code>, <code>PEXPIRE ... NX</code>, and two <code>PTTL</code> reads atomically. The <code>NX</code> flag is crucial: it sets the expiry only on the very first request so the fixed window does not keep extending forever.</p><p>Once <code>hits &gt; limit</code>, we write a separate block key (<code>${'${k}'}:chan</code>) with millisecond expiry <code>PX blockDuration</code> so abusive clients stay blocked for the full penalty window.</p>`,
      `<p>Bên trong hàm <code>increment()</code>, một khối <code>MULTI</code> của Redis chạy gộp <code>INCR</code>, <code>PEXPIRE ... NX</code> và hai lệnh đọc <code>PTTL</code> một cách nguyên tử. Cờ <code>NX</code> rất quan trọng: nó chỉ đặt thời hạn hết hiệu lực ở lượt đầu tiên để cửa sổ cố định không bị kéo dài mãi.</p><p>Khi <code>hits &gt; limit</code>, ta tạo thêm một khoá chặn riêng (<code>${'${k}'}:chan</code>) sống đúng <code>blockDuration</code> mili-giây bằng cờ <code>PX</code> để tiếp tục chặn người gọi vượt mức cho đến hết thời gian phạt.</p>`,
    ],
    [
      9,
      'Step 2b — wiring AppModule & resetting Redis in tests',
      `<p>In <code>AppModule</code>, we switch to <code>ThrottlerModule.forRootAsync()</code>, import <code>ThrottlerStorageModule</code>, and inject both <code>ConfigService</code> and <code>RedisThrottlerStorage</code> so every replica shares the same storage and configured limit. We also register <code>HealthModule</code>.</p><p>Because counters now live in Redis rather than fresh per-test RAM, <code>db-reset.ts</code> must delete all <code>thr:*</code> keys before each test file — otherwise an earlier spec file can exhaust the quota of the next one.</p>`,
      `<p>Trong <code>AppModule</code>, ta chuyển sang dùng <code>ThrottlerModule.forRootAsync()</code>, nạp <code>ThrottlerStorageModule</code> và tiêm cả <code>ConfigService</code> lẫn <code>RedisThrottlerStorage</code> để mọi bản API dùng chung kho đếm và hạn mức từ cấu hình, đồng thời đăng ký <code>HealthModule</code>.</p><p>Vì bộ đếm giờ nằm trong Redis chứ không tự mất khi tạo app mới trong RAM, tệp <code>db-reset.ts</code> phải xoá sạch các khoá <code>thr:*</code> trước mỗi tệp test — nếu không, tệp test chạy trước sẽ tiêu hết hạn mức của tệp chạy sau.</p>`,
    ],
    [
      10,
      'Milestone 11 trap: double shutdown hook',
      `<p>This was a real surprise found while building Milestone 11: <code>RedisThrottlerStorage</code> is registered under two DI tokens — its own class in <code>ThrottlerStorageModule</code> and the <code>ThrottlerStorage</code> token inside <code>ThrottlerModule</code>. During shutdown, Nest invokes <code>onApplicationShutdown()</code> twice in parallel on the exact same instance.</p><p>Calling <code>this.redis.quit()</code> directly causes the second call to throw <code>"Connection is closed"</code>. Memoizing the promise with <code>this.dong ??= this.redis.quit()</code> makes the shutdown hook idempotent no matter how many times Nest calls it.</p>`,
      `<p>Đây là một bẫy thực tế phát hiện ngay lúc làm Mốc 11: <code>RedisThrottlerStorage</code> được đăng ký dưới hai token tiêm phụ thuộc (DI token) — chính tên lớp của nó trong <code>ThrottlerStorageModule</code> và token <code>ThrottlerStorage</code> của <code>ThrottlerModule</code>. Lúc tắt ứng dụng, Nest gọi <code>onApplicationShutdown()</code> hai lần song song trên cùng một instance.</p><p>Nếu gọi thẳng <code>this.redis.quit()</code>, lần gọi thứ hai sẽ ném lỗi <code>"Connection is closed"</code>. Ghi nhớ promise bằng <code>this.dong ??= this.redis.quit()</code> biến hook tắt thành luỹ đẳng (idempotent): gọi bao nhiêu lần cũng chỉ đóng kết nối đúng một lần.</p>`,
    ],
    [
      11,
      'Step 3 — health & graceful shutdown wiring',
      `<p><code>cauHinhApp(app)</code> in <code>setup-app.ts</code> is the single place where app-level settings live: JSON body limit, <code>trust proxy</code> (0 locally, 1 behind nginx so rate limiting reads the real client IP), <code>enableShutdownHooks()</code>, and the <code>TatEm</code> middleware.</p><p>Follow the four-step sequence on the right: when <code>SIGTERM</code> hits the exec-form Node process, <code>TatEm.onModuleDestroy()</code> flips its flag first so responses carry <code>Connection: close</code>, breaking sticky keep-alive sockets before the grace timer and pool teardown finish.</p>`,
      `<p>Hàm <code>cauHinhApp(app)</code> trong <code>setup-app.ts</code> gom toàn bộ cấu hình mức ứng dụng vào một chỗ: giới hạn dung lượng JSON, <code>trust proxy</code> (0 khi chạy trực tiếp, 1 khi đứng sau một lớp nginx để bộ giới hạn đọc đúng IP người dùng), <code>enableShutdownHooks()</code> và middleware <code>TatEm</code>.</p><p>Nhìn chuỗi bốn bước bên phải: khi tín hiệu <code>SIGTERM</code> đến tiến trình Node (chạy bằng <code>CMD</code> dạng exec), <code>TatEm.onModuleDestroy()</code> chạy đầu tiên để gắn header <code>Connection: close</code>, cắt các kết nối keep-alive bám dính trước khi chờ hết thời gian grace rồi mới đóng pool DB và Redis.</p>`,
    ],
    [
      12,
      'Step 4a — five new e2e tests (moc11.e2e.spec.ts)',
      `<p>We capture every Milestone 11 guarantee in five real e2e tests running against live PostgreSQL and Redis: liveness stays dependency-free, readiness returns only <code>status</code> and <code>responseTime</code> without leaking internals, 120 rapid calls to <code>/health/live</code> never hit 429, two alternating app instances enforce one shared 100-request cap, and triggering <code>TatEm.onModuleDestroy()</code> flips responses to <code>Connection: close</code>.</p>`,
      `<p>Ta khoá chặt mọi cam kết của Mốc 11 bằng năm bài test e2e chạy trên PostgreSQL và Redis thật: <code>/health/live</code> không hỏi DB/Redis, <code>/health/ready</code> chỉ trả <code>status</code> và <code>responseTime</code> không lộ dữ liệu nội bộ, 120 lượt gọi liên tục tới <code>/health/live</code> không bị chặn 429, hai app chạy luân phiên vẫn chung đúng hạn mức 100 lượt, và gọi <code>TatEm.onModuleDestroy()</code> làm header đổi sang <code>Connection: close</code>.</p>`,
    ],
    [
      13,
      'Step 4b — first run red & two testing traps',
      `<p>On the first test run, <code>env.schema.spec.ts</code> failed because it pins every default field and <code>SHUTDOWN_GRACE_MS: 0</code> had just appeared. That is a healthy failure — adding a new environment variable should always be a conscious, reviewed change.</p><p>Writing the new tests also surfaced two subtle traps: supertest closes sockets by default (hiding a missing <code>TatEm</code> middleware unless you explicitly send <code>Connection: keep-alive</code>), and calling <code>/rooms</code> in the shutdown test hit 429 because the preceding test had just filled the shared Redis bucket.</p>`,
      `<p>Ở lần chạy đầu tiên, <code>env.schema.spec.ts</code> báo đỏ vì bài test này ghim chặt mọi giá trị mặc định, mà schema vừa có thêm <code>SHUTDOWN_GRACE_MS: 0</code>. Đó là một lần đỏ đúng ý nghĩa — thêm biến môi trường mới phải là thay đổi có chủ đích.</p><p>Lúc viết test mới ta còn gặp hai bẫy tinh vi: supertest mặc định tự đóng kết nối nên phải gửi rõ <code>Connection: keep-alive</code> mới kiểm được middleware <code>TatEm</code>; và bài test tắt êm gọi <code>/rooms</code> bị 429 vì bài test phía trên vừa dùng cạn hạn mức chung trong Redis — nên phải đổi sang gọi <code>/health/live</code>.</p>`,
    ],
    [
      14,
      'Step 5 — 52/52 green & proof that the tests bite',
      `<p>After updating the schema expectation and fixing the two test quirks, all 11 files and 52 tests pass. Never stop at green, though: a test that always passes might be testing nothing.</p><p>On the right, we remove each protection once — <code>@SkipThrottle()</code>, Redis storage, and <code>TatEm.middleware</code> — and verify that its exact test fails with the expected 429 or header assertion error. Only then do we trust the suite alongside the green CI run and 11.5 restart numbers.</p>`,
      `<p>Sau khi cập nhật kỳ vọng schema và sửa hai bẫy test vừa rồi, toàn bộ 11 tệp với 52 bài test đều xanh. Tuy nhiên đừng dừng lại ở màu xanh, vì một bài test luôn qua có thể chẳng kiểm tra gì cả.</p><p>Ở khung bên phải, ta lần lượt gỡ từng lớp bảo vệ một lần — <code>@SkipThrottle()</code>, kho Redis và <code>TatEm.middleware</code> — để chứng minh đúng bài test tương ứng bật đỏ với lỗi 429 hoặc lỗi header như dự kiến. Chỉ khi đó ta mới thật sự tin bộ test, cùng với ba job CI xanh và kết quả đo khởi động lại của bài 11.5.</p>`,
    ],
    [
      15,
      'Step 6 — CI pipeline (ci.yml) & one-command README',
      `<p>Every push or pull request triggers <code>.github/workflows/ci.yml</code> across three jobs: <code>kiem</code> for lint, types, and unit tests; <code>e2e</code> against real Postgres and Redis; and <code>anh</code> to build the Docker image and run a smoke check.</p><p>At the top of <code>README.md</code>, a live status badge proves <code>main</code> is green, followed by three copy-paste commands that generate a random <code>JWT_SECRET</code>, boot the full stack with <code>--wait</code>, and verify <code>/rooms</code> responds.</p>`,
      `<p>Mỗi lần đẩy mã hay mở PR đều kích hoạt <code>.github/workflows/ci.yml</code> gồm ba job: <code>kiem</code> soát lint, kiểu dữ liệu và unit test; <code>e2e</code> chạy test với PostgreSQL và Redis thật; và <code>anh</code> dựng ảnh Docker kèm kiểm tra khởi chạy nhanh (smoke check).</p><p>Đầu tệp <code>README.md</code> gắn huy hiệu trạng thái trực tiếp chứng minh nhánh <code>main</code> đang xanh, ngay dưới là ba dòng lệnh cho người chấm tự tạo <code>JWT_SECRET</code> ngẫu nhiên, dựng trọn hệ thống với <code>--wait</code> và kiểm tra phản hồi từ <code>/rooms</code>.</p>`,
    ],
    [
      16,
      'Adapting Milestone 11 to your own project',
      `<p>Your own project may differ in tech choices, and that is completely fine as long as the production discipline stays intact. TypeORM skips Prisma's generate step, yet database migrations must still run as a separate one-shot service before any API container starts.</p><p>If your app has no Redis, you may keep in-memory throttling only with a single API replica — and state that trade-off clearly in the README. If you have a frontend, place it behind the same load balancer, and bring your 11.5 restart-under-load measurements to your defence.</p>`,
      `<p>Đề tài của bạn có thể khác đôi chút về công nghệ, điều đó hoàn toàn ổn miễn là giữ đúng kỷ luật vận hành. Dùng TypeORM thay Prisma thì không cần bước generate, nhưng migration vẫn bắt buộc chạy ở một dịch vụ một lần riêng trước khi API khởi động.</p><p>Nếu hệ thống không có Redis, bạn chỉ được dùng throttler trong RAM khi chạy đúng một bản API — và hãy ghi rõ đánh đổi đó trong README. Nếu có frontend, hãy đặt nó sau cùng bộ cân bằng tải, và giữ lại số liệu thí nghiệm khởi động lại dưới tải từ bài 11.5 để bảo vệ đồ án.</p>`,
    ],
    [
      17,
      'Self-assessment rubric (10 points)',
      `<p>Milestone 11 is graded out of 10 points split evenly across five areas worth two points each: clean non-root Docker build with pull size in README, one-command Compose boot from a wiped <code>down -v</code> state, private health probes, three required CI jobs with one deliberately red proof run each, and a measured restart-under-load experiment.</p><p>Always test from <code>docker compose down -v</code> before submitting so stale local volumes cannot hide missing migration steps.</p>`,
      `<p>Mốc 11 tự chấm theo thang 10 điểm chia đều năm mảng, mỗi mảng 2 điểm: ảnh Docker sạch không chạy root có ghi dung lượng tải trong README, dựng Compose xanh ngay từ trạng thái xoá sạch <code>down -v</code>, probe sức khoẻ chuẩn và không lộ chi tiết, ba job CI bắt buộc trên <code>main</code> kèm bằng chứng từng cố tình làm đỏ, và thí nghiệm khởi động lại dưới tải có số liệu giải thích.</p><p>Luôn chạy thử từ <code>docker compose down -v</code> trước khi nộp để chắc chắn volume cũ trên máy không che giấu lỗi thiếu bước migration.</p>`,
    ],
    [
      18,
      'Exercise: diagnose three Milestone 11 bugs',
      `<p>Test your debugging instincts on three symptoms pulled straight from this lesson: <code>Connection is closed</code> during container stop, 150 requests slipping past a 100/min limit across two replicas, and a shutdown test that passes even after deleting <code>TatEm.middleware</code>.</p><p>Pause and connect each symptom to its root cause before checking the green box: double DI token shutdown hooks, fallback to per-process RAM storage, and supertest's default connection-close behaviour.</p>`,
      `<p>Hãy thử phản xạ gỡ lỗi với ba triệu chứng rút ra trực tiếp từ bài này: lỗi <code>Connection is closed</code> khi dừng container, 150 request lọt qua giới hạn 100/phút trên hai bản API, và bài test tắt êm vẫn qua dù đã xoá <code>TatEm.middleware</code>.</p><p>Dừng lại và tự tìm nguyên nhân gốc trước khi xem hộp xanh: hook tắt bị gọi hai lần do đăng ký dưới hai token, bộ đếm tụt về RAM riêng từng tiến trình, và hành vi tự đóng kết nối mặc định của supertest.</p>`,
    ],
    [
      19,
      'Check yourself',
      `<p>Three quick review questions to lock in the milestone: why <code>env.schema.spec.ts</code> going red was a good sign, why <code>db-reset.ts</code> must wipe <code>thr:*</code> keys between files, and how to prove your Milestone 11 tests truly catch regressions.</p><p>Answer each one out loud before reading the green box.</p>`,
      `<p>Ba câu hỏi tự kiểm để chốt kiến thức của mốc: vì sao <code>env.schema.spec.ts</code> đỏ ở lần chạy đầu lại là tín hiệu tốt, vì sao <code>db-reset.ts</code> phải xoá các khoá <code>thr:*</code> giữa các tệp test, và làm sao chứng minh bộ test Mốc 11 thật sự bắt được lỗi hồi quy.</p><p>Tự trả lời thành lời trước khi đối chiếu với hộp xanh.</p>`,
    ],
    [
      20,
      'Summary — Milestone 11 complete',
      `<p>Milestone 11 turns <code>lab-booking</code> into a production-ready delivery: a four-stage non-root Docker image, health-gated Compose stack, Redis-backed rate limiting with an idempotent shutdown hook, terminus health probes, graceful <code>Connection: close</code> draining, 52/52 verified tests, and a three-job CI pipeline documented with a three-line launch.</p><p>Run the 10-point rubric on your own repository next, verify a clean PR through <code>ci.yml</code>, and keep your restart-under-load evidence ready for defence.</p>`,
      `<p>Mốc 11 biến <code>lab-booking</code> thành một bản bàn giao chuẩn vận hành: ảnh Docker bốn tầng không root, stack Compose có cổng chờ sức khoẻ, bộ giới hạn tần suất dùng chung trên Redis kèm hook tắt luỹ đẳng, endpoint health bằng terminus, tắt êm với <code>Connection: close</code>, 52/52 test đã chứng minh có răng, và CI ba job kèm hướng dẫn chạy ba dòng trong README.</p><p>Bước tiếp theo: áp thang 10 điểm lên kho mã của chính bạn, đẩy một PR sạch qua <code>ci.yml</code> và giữ sẵn số liệu khởi động lại dưới tải của bài 11.5 cho buổi bảo vệ.</p>`,
    ],
  ],
);
