/**
 * Hiệu năng & load testing — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 30/09/2026 theo
 * content/courses/_KE-HOACH-KHOA-MOI-3009.md (Nhóm B — Bảo mật 2 + Vận hành). Công khai như các khoá khung khác (bài chưa
 * soạn hiện "Đang soạn"). Soạn chi tiết theo quy trình khoá Docker (content/courses/docker/_HOP-DONG.md). Xem _chung/khung.mjs.
 *
 * KHÔNG TRÙNG khoá cũ/khoá mới cùng đợt:
 *  - observability-monitoring Ch4 (phân vị, histogram) và Ch5 (event loop lag, heap, GC) dạy THU THẬP chỉ số — ở đây dùng
 *    chúng để ĐO TẢI và TỐI ƯU; một bài "Nếu đã học" rồi đi sâu.
 *  - postgresql Ch9 (index), Ch10 (EXPLAIN), Ch14 (pool) — ở đây chỉ ôn một trang, đi sâu vào tìm truy vấn chậm dưới tải, N+1
 *    trong ORM, cỡ pool đo bằng số liệu.
 *  - redis Ch6 (bộ đệm, stampede, đo bộ đệm) — ở đây là đặt cache ở đâu trong cả đường đi và đo trước–sau.
 *  - nextjs Ch18 và seo-analytics Ch4 (Core Web Vitals) — chương frontend ở đây chỉ nhập môn + trỏ link.
 *  - system-design dạy THIẾT KẾ/ƯỚC LƯỢNG trên giấy — ở đây là ĐO & TỐI ƯU thực hành trên hệ thống thật.
 *  - ddos-protection dùng k6 để đo điểm gãy khi bị đánh — ở đây là k6 từ đầu, đầy đủ.
 * AN TOÀN/PHÁP LÝ: load test chỉ trên hệ thống của chính mình, ưu tiên staging, báo trước cho người liên quan và nhà cung cấp;
 * đo tải hệ thống người khác có thể bị coi là tấn công từ chối dịch vụ. Ảnh bìa: logo simple-icons k6 (người điều phối dựng).
 */
import { khung } from './_chung/khung.mjs';
import { daSoan } from './performance-load-testing/_da-soan.mjs';

export default {
  category: { slug: 'devops', name: 'DevOps & Vận hành', icon: 'Server', sortOrder: 4 },
  course: {
    slug: 'performance-load-testing',
    title: 'Performance & Load Testing',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/performance-load-testing.png?v=4',
    shortDescription: 'Performance from zero to expert: measure p95/p99 honestly, USE and RED, load tests with k6 (plus JMeter and Gatling), profile Node.js and Java with flame graphs, fix slow queries, N+1 and pools, cache and CDN, capacity planning.|||Hiệu năng từ số 0 tới chuyên gia: đo p95/p99 trung thực, USE và RED, load test bằng k6 (và JMeter, Gatling), profiling Node.js và Java bằng flame graph, sửa truy vấn chậm, N+1 và pool, cache và CDN, capacity planning, và số liệu trước–sau.',
    description: 'Khoá hiệu năng cho người tự vận hành web (Cloudflare + nginx + VPS + Docker + Node.js/Spring Boot + PostgreSQL + Redis). Vì sao "chạy nhanh trên máy em" không nói gì; lịch sử và sự cố có tên: healthcare.gov 2013 sập ngày ra mắt, Pokémon Go 2016 vượt dự báo tải nhiều lần, Ticketmaster 2022 đợt bán vé Eras Tour; đo đúng (phân vị, throughput, bão hoà, định luật Little, coordinated omission, USE/RED/bốn tín hiệu vàng); các loại test (smoke, load, stress, spike, soak, breakpoint) và mô hình tải mở/đóng; k6 từ cơ bản tới scenario, threshold, ramp và chạy trong CI; JMeter, Gatling và các công cụ khác; load test an toàn và hợp lệ; profiling Node.js (--cpu-prof, clinic, flame graph, heap snapshot) và Java (JFR, async-profiler, GC, thread pool, virtual threads); cơ sở dữ liệu dưới tải (pg_stat_statements, EXPLAIN, index, N+1, cỡ pool); cache và CDN; tầng máy chủ và container; Core Web Vitals nhập môn; capacity planning và chống thoái lui hiệu năng; dự án cuối khoá: load test và tối ưu một API giống LabFlow/cuongthai.com với số liệu trước–sau.',
    whatYouLearn: 'Đặt mục tiêu hiệu năng bằng SLO và phân vị thay vì "nhanh hơn"; viết kịch bản k6 có scenario, threshold và dữ liệu thật, chạy trong CI; chọn đúng loại test và mô hình tải; đọc flame graph để tìm hàm nóng trong Node.js và Java; tìm truy vấn chậm bằng pg_stat_statements, sửa N+1 và chỉnh cỡ pool bằng số đo; đặt cache/CDN đúng chỗ và đo tỉ lệ trúng; phân tích bão hoà CPU/bộ nhớ/đĩa/mạng và giới hạn container; ước lượng dung lượng cho mùa cao điểm; viết báo cáo tối ưu có số liệu trước–sau.',
    requirements: 'Đã viết và deploy một API (Node.js/Express hoặc Spring Boot) có PostgreSQL; biết Docker và dòng lệnh Linux cơ bản. Nên học trước: /courses/observability-monitoring (Ch4, Ch5), /courses/postgresql (Ch9, Ch10, Ch14); nên có /courses/redis (Ch6), /courses/nodejs, /courses/testing. JavaScript đủ đọc kịch bản k6.',
    documentsNote: 'Tài liệu chính: grafana.com/docs/k6 (scenarios, executors, thresholds) • jmeter.apache.org • docs.gatling.io • nodejs.org/en/learn (Profiling Node.js applications, Flame graphs) • clinicjs.org • docs.oracle.com (JDK Flight Recorder, JDK Mission Control) • github.com/async-profiler/async-profiler • postgresql.org/docs (pg_stat_statements, auto_explain, Using EXPLAIN) • github.com/brettwooldridge/HikariCP (About Pool Sizing) • brendangregg.com (USE Method, Flame Graphs, Linux Performance) • sre.google (The Four Golden Signals) • web.dev (Core Web Vitals) • Gil Tene, "How NOT to Measure Latency" (bài nói, người soạn kiểm link chính thức).',
  },
  sections: daSoan(khung('perf', [
    ['Section 0 — Why performance is a feature', 'Mục 0 — Vì sao hiệu năng là một tính năng', 'Hiệu năng là gì, những lần sập vì tải, học xong làm được gì, điểm nối với các khoá cũ, và dựng lab đo.', [
      ['bat-dau-tai-day', 'Start here (1/2) — Performance in everyday words, and launches that collapsed under load', 'Bắt đầu tại đây (1/2) — Hiệu năng bằng lời đời thường, và những lần ra mắt sập vì tải', 'Quán phở giờ trưa: bao nhiêu bát một phút, khách chờ bao lâu, bếp nào nghẽn · healthcare.gov 2013 sập ngày ra mắt · Pokémon Go 2016 vượt dự báo tải nhiều lần · Ticketmaster 2022 đợt bán vé Eras Tour · Con số "100 ms chậm hơn mất x% doanh thu" hay được trích — nguồn và giới hạn của nó · Vì sao không đo thì mọi tối ưu chỉ là đoán'],
      ['bat-dau-hoc-xong', 'Start here (2/2) — What you can do after this course, and how to study it', 'Bắt đầu tại đây (2/2) — Học xong làm được gì, và học khoá này thế nào', 'Vai trò: performance engineer, SRE, backend developer lo tải, QA/performance tester · Bản đồ khoá: đo đúng → tạo tải → tìm nút thắt → sửa → đo lại · Khoá nền: observability-monitoring, postgresql, redis, nodejs · Luật vàng: một thay đổi, một phép đo, một con số'],
      ['neu-da-hoc', 'If you took Observability, PostgreSQL, Redis or System Design: what this course adds', 'Nếu đã học Observability, PostgreSQL, Redis hay System Design: khoá này thêm gì', 'observability Ch4/Ch5 dạy thu chỉ số — ở đây dùng chúng dưới tải · postgresql Ch9/Ch10/Ch14 dạy index, EXPLAIN, pool — ở đây tìm và sửa khi đang chịu tải · redis Ch6 dạy bộ đệm — ở đây đo tác động trong cả đường đi · system-design ước lượng trên giấy — ở đây đo trên máy thật'],
      ['an-toan', 'Safe and legitimate load testing: your systems, staging, advance notice', 'Load test an toàn và hợp lệ: hệ thống của mình, staging, báo trước', 'Chỉ đo tải hệ thống của mình hoặc có văn bản đồng ý · Đo tải máy người khác có thể bị coi là tấn công từ chối dịch vụ (trỏ /courses/ddos-protection) · Ưu tiên staging; production thì chọn giờ thấp điểm, báo trước, có nút dừng · Điều khoản của Cloudflare và nhà cung cấp VPS/cloud trước khi đo · Không bắn vào API bên thứ ba (thanh toán, LLM, email)'],
      ['cai-lab', 'Building the lab: a target stack, a load machine and dashboards', 'Dựng lab: hệ thống mục tiêu, máy phát tải và bảng số liệu', 'Docker Compose: nginx + Express/Spring Boot + PostgreSQL + Redis · Máy phát tải tách riêng khỏi máy bị đo · k6 + Prometheus + Grafana · Dữ liệu mẫu đủ lớn (hàng trăm nghìn dòng) · Ghi phiên bản, cấu hình, thời điểm cho mỗi lần đo'],
    ]],
    ['Chapter 1 — Measuring correctly', 'Chương 1 — Đo cho đúng', 'Chọn đúng con số trước khi đi tìm cách làm nó đẹp hơn.', [
      ['do-tre', 'Latency: p50, p95, p99 and why the average lies', 'Độ trễ: p50, p95, p99 và vì sao trung bình nói dối', 'Nhắc observability 4.2–4.3 · Đuôi phân phối là trải nghiệm thật của nhiều người dùng · Không cộng/trung bình các phân vị · Đo phía client vs phía server'],
      ['thong-luong', 'Throughput, concurrency and Little’s Law', 'Thông lượng, độ đồng thời và định luật Little', 'RPS vs số người dùng đồng thời · L = λ × W bằng ví dụ quán phở · Tính số kết nối cần từ RPS và độ trễ · Vì sao "1000 user" là yêu cầu mơ hồ'],
      ['bao-hoa', 'Saturation and the knee of the curve', 'Bão hoà và điểm gãy của đường cong', 'Độ trễ tăng vọt khi mức dùng tiến tới 100% · Hàng đợi hình thành trước khi CPU chạm trần · Tìm "đầu gối" bằng test tăng dần · Chừa khoảng trống an toàn'],
      ['use-red', 'USE, RED and the four golden signals', 'USE, RED và bốn tín hiệu vàng', 'USE (Brendan Gregg): Utilization, Saturation, Errors cho tài nguyên · RED (Tom Wilkie): Rate, Errors, Duration cho dịch vụ · Bốn tín hiệu vàng của Google SRE · Bảng số liệu một trang cho lab'],
      ['coordinated-omission', 'Coordinated omission and other ways benchmarks lie', 'Coordinated omission và những cách phép đo nói dối', 'Gil Tene và công cụ đo "chờ phản hồi rồi mới gửi tiếp" · Máy phát tải tự thành nút thắt · Khởi động nguội (JIT, cache rỗng) · Đo trên laptop đang chạy trình duyệt'],
    ]],
    ['Chapter 2 — Test types and workload models', 'Chương 2 — Các loại test và mô hình tải', 'Mỗi câu hỏi cần một kiểu test riêng.', [
      ['loai-test', 'Smoke, load, stress, spike, soak and breakpoint tests', 'Smoke, load, stress, spike, soak và breakpoint test', 'Mỗi loại trả lời một câu hỏi khác · Smoke trước mọi thứ · Soak để lộ rò bộ nhớ và pool cạn · Breakpoint để biết giới hạn'],
      ['mo-dong', 'Open vs closed workload models', 'Mô hình tải mở vs đóng', 'Đóng: N người dùng chờ phản hồi · Mở: request đến theo nhịp bất kể hệ thống chậm · Internet là mô hình mở · Chọn sai mô hình thì giấu mất nút thắt'],
      ['kich-ban', 'Realistic scenarios: user journeys, think time, data variety', 'Kịch bản thực tế: hành trình người dùng, thời gian nghĩ, dữ liệu đa dạng', 'Rút tỉ lệ endpoint từ log nginx/analytics · Đăng nhập → xem → tìm → ghi · Dữ liệu ngẫu nhiên để không trúng cache giả · Đừng chỉ đo trang chủ'],
      ['tieu-chi', 'Pass/fail criteria from SLOs', 'Tiêu chí đạt/không đạt lấy từ SLO', 'p95 < X ms, lỗi < Y% ở Z RPS · Viết tiêu chí trước khi chạy · Trỏ /courses/observability-monitoring cho SLO · Một phép đo không có tiêu chí chỉ là một biểu đồ đẹp'],
      ['moi-truong', 'Test environments: staging parity and its limits', 'Môi trường test: staging giống production tới đâu', 'Cùng phiên bản, cùng cấu hình, khác quy mô · Dữ liệu staging nhỏ làm planner chọn kế hoạch khác · Mạng giữa máy phát tải và mục tiêu · Khi nào đo production có kiểm soát'],
    ]],
    ['Chapter 3 — k6 fundamentals', 'Chương 3 — k6 căn bản', 'Viết kịch bản tải bằng JavaScript, đọc kết quả, đặt ngưỡng.', [
      ['gioi-thieu', 'k6 in context: from load-impact to Grafana k6', 'k6 trong bối cảnh: từ Load Impact tới Grafana k6', 'Ra mắt 2017, Grafana Labs mua 2021 · Lõi Go, kịch bản JavaScript · Cài bằng gói hoặc Docker · k6 OSS vs Grafana Cloud k6'],
      ['script-dau', 'Your first script: VUs, duration, http.get and checks', 'Kịch bản đầu tiên: VU, thời lượng, http.get và check', 'Vòng đời init / setup / default / teardown · check() không làm test thất bại · sleep() và think time · Đọc bảng tóm tắt cuối'],
      ['threshold', 'Thresholds: turning numbers into a pass/fail', 'Threshold: biến con số thành đạt/không đạt', 'http_req_duration p(95)<300 · http_req_failed rate<0.01 · abortOnFail · Mã thoát khác 0 để CI bắt'],
      ['metric-tag', 'Built-in metrics, custom metrics and tags', 'Chỉ số có sẵn, chỉ số tự định nghĩa và tag', 'http_req_waiting vs http_req_duration · Counter, Gauge, Rate, Trend · Tag theo endpoint để tách số · group() cho hành trình'],
      ['auth-data', 'Auth flows and test data: tokens, SharedArray, CSV', 'Luồng đăng nhập và dữ liệu test: token, SharedArray, CSV', 'Đăng nhập một lần trong setup() hay mỗi VU · SharedArray tiết kiệm bộ nhớ · Tài khoản test riêng, không dùng tài khoản thật · Dọn dữ liệu sau test'],
    ]],
    ['Chapter 4 — k6 in depth: scenarios, ramps and CI', 'Chương 4 — k6 chuyên sâu: scenario, ramp và CI', 'Mô hình tải chính xác, nhiều luồng cùng lúc, chạy tự động.', [
      ['executor', 'Scenarios and executors: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate', 'Scenario và executor: constant-vus, ramping-vus, constant-arrival-rate, ramping-arrival-rate', 'Executor dựa VU = mô hình đóng, dựa arrival-rate = mô hình mở · preAllocatedVUs và maxVUs · Cảnh báo "insufficient VUs" nghĩa là gì · Chọn executor theo câu hỏi'],
      ['nhieu-scenario', 'Mixing scenarios: browsing, writing and background traffic together', 'Trộn scenario: đọc, ghi và lưu lượng nền cùng lúc', 'Mỗi scenario một hàm và một nhịp · startTime để chạy nối tiếp · Tỉ lệ đọc/ghi thật · Threshold theo từng scenario qua tag'],
      ['ws-browser', 'Beyond HTTP: WebSocket, gRPC and the browser module', 'Ngoài HTTP: WebSocket, gRPC và module browser', 'Đo kết nối lâu dài (Socket.IO của web này ở mức khái niệm) · gRPC cho dịch vụ nội bộ · k6 browser đo chỉ số trang ở mức giới thiệu · Chi phí tài nguyên của browser test'],
      ['xuat-so-lieu', 'Streaming results to Prometheus and Grafana', 'Đẩy kết quả sang Prometheus và Grafana', 'Output experimental-prometheus-rw · Đặt số liệu tải cạnh số liệu máy chủ trên cùng một bảng · Chú thích thời điểm bắt đầu/kết thúc test · So nhiều lần chạy'],
      ['ci', 'Load tests in CI: smoke on every PR, full runs on schedule', 'Load test trong CI: smoke mỗi PR, chạy đầy đủ theo lịch', 'GitHub Actions chạy k6 với threshold · Máy runner dùng chung làm số nhiễu · Chạy đầy đủ trên staging theo lịch · Trỏ /courses/github-actions'],
      ['phan-tan', 'Generating more load: distributed runs and when you need them', 'Tạo tải lớn hơn: chạy phân tán và khi nào cần', 'Một máy k6 tạo được bao nhiêu · Giới hạn cổng, file descriptor, băng thông của máy phát · k6-operator trên Kubernetes ở mức khái niệm · Dịch vụ cloud trả phí'],
    ]],
    ['Chapter 5 — JMeter, Gatling and other tools', 'Chương 5 — JMeter, Gatling và các công cụ khác', 'Biết đủ để đọc được dự án của người khác và chọn đúng công cụ.', [
      ['jmeter', 'Apache JMeter: test plans, thread groups, listeners', 'Apache JMeter: test plan, thread group, listener', 'Ra đời 1998, phổ biến ở doanh nghiệp và đội QA · GUI để soạn, dòng lệnh -n để chạy · Listener nặng làm sai số liệu · Báo cáo HTML'],
      ['gatling', 'Gatling: simulations as code on the JVM', 'Gatling: mô phỏng dưới dạng mã trên JVM', 'DSL Scala/Java/Kotlin · Injection profile mở và đóng · Báo cáo HTML chi tiết · Hợp với dự án Spring Boot (LabFlow)'],
      ['cong-cu-nho', 'Quick tools: wrk, autocannon, hey, vegeta, Locust', 'Công cụ nhanh: wrk, autocannon, hey, vegeta, Locust', 'wrk/autocannon đo một endpoint trong vài giây · vegeta tốc độ cố định · Locust viết bằng Python · Dùng cho vi đo, không cho kịch bản'],
      ['chon', 'Choosing a tool: a decision table', 'Chọn công cụ: bảng quyết định', 'Ngôn ngữ đội đang dùng · Mô hình tải cần có · Tích hợp CI và bảng số liệu · Chuyển kịch bản giữa công cụ'],
    ]],
    ['Chapter 6 — Profiling Node.js', 'Chương 6 — Profiling Node.js', 'Load test cho biết chậm, profiler cho biết chậm ở dòng nào.', [
      ['neu-da-hoc-obs', 'If you took Observability: event loop lag, heap and GC in one page', 'Nếu đã học Observability: event loop lag, heap và GC trong một trang', 'Ôn observability Ch5 · Chỉ số cho biết "có chuyện", profile cho biết "ở đâu" · CPU-bound vs I/O-bound · Đi sâu: bắt profile khi đang chịu tải'],
      ['cpu-prof', 'CPU profiles: --prof, --cpu-prof and Chrome DevTools', 'Profile CPU: --prof, --cpu-prof và Chrome DevTools', 'node --prof + --prof-process · --cpu-prof ra file .cpuprofile · --inspect và tab Performance · Chạy k6 song song khi đang profile'],
      ['flamegraph', 'Reading flame graphs: width is time, not order', 'Đọc flame graph: bề rộng là thời gian, không phải thứ tự', 'Brendan Gregg phát minh flame graph (2011) · Tìm "cao nguyên" rộng · Hàm của mình vs thư viện vs V8 · 0x và speedscope'],
      ['clinic', 'Clinic.js: doctor, flame and bubbleprof', 'Clinic.js: doctor, flame và bubbleprof', 'doctor chẩn đoán loại vấn đề · flame cho CPU · bubbleprof cho chờ bất đồng bộ · Tình trạng bảo trì của dự án — người soạn kiểm trước khi dạy'],
      ['bo-nho', 'Memory: heap snapshots, leaks and GC pressure', 'Bộ nhớ: heap snapshot, rò rỉ và áp lực GC', 'So hai snapshot để tìm đối tượng tăng mãi · Cache không giới hạn và listener quên gỡ · --max-old-space-size và giới hạn container · Soak test để lộ rò rỉ'],
      ['sua-thuong-gap', 'Common Node.js fixes: blocking code, JSON, crypto, worker threads', 'Cách sửa thường gặp trong Node.js: code chặn, JSON, crypto, worker thread', 'JSON.parse/stringify payload lớn · bcrypt/sharp chặn event loop — dùng bản bất đồng bộ · worker_threads cho việc CPU · Stream thay vì đọc cả file'],
    ]],
    ['Chapter 7 — Profiling Java and Spring Boot', 'Chương 7 — Profiling Java và Spring Boot', 'Cùng phương pháp, khác công cụ: JVM cho bạn nhiều số liệu hơn nếu biết hỏi.', [
      ['jfr', 'JDK Flight Recorder and Mission Control', 'JDK Flight Recorder và Mission Control', 'JFR mã nguồn mở từ JDK 11 · Bật khi chạy với chi phí thấp · Đọc hot methods, allocation, lock contention trong JMC · jcmd JFR.start trên container đang chạy'],
      ['async-profiler', 'async-profiler and flame graphs for the JVM', 'async-profiler và flame graph cho JVM', 'Không bị safepoint bias · CPU, allocation, wall-clock, lock · Xuất flame graph HTML · Chạy trong Docker cần quyền gì'],
      ['gc', 'Garbage collection basics: G1, ZGC and heap sizing in containers', 'GC căn bản: G1, ZGC và cỡ heap trong container', 'Mặc định G1 · ZGC cho độ trễ thấp · -XX:MaxRAMPercentage thay -Xmx cứng · Đọc log GC khi p99 nhảy'],
      ['thread-pool', 'Thread pools, Tomcat limits and virtual threads (Java 21)', 'Thread pool, giới hạn Tomcat và virtual thread (Java 21)', 'server.tomcat.threads.max và hàng đợi · Thread dump khi mọi thread đang chờ · Virtual threads và chỗ chúng không giúp (CSDL vẫn là nút thắt) · Micrometer + Actuator để đo'],
      ['spring-sua', 'Common Spring Boot fixes: JPA fetch, serialization, logging', 'Cách sửa thường gặp trong Spring Boot: JPA fetch, serialization, logging', 'open-in-view và truy vấn ẩn · Jackson với đồ thị đối tượng lớn · Log đồng bộ quá nhiều dưới tải · Khởi động nguội và JIT warm-up'],
    ]],
    ['Chapter 8 — The database under load', 'Chương 8 — Cơ sở dữ liệu dưới tải', 'Nút thắt phổ biến nhất của một web nhỏ là PostgreSQL, và thường là do cách gọi nó.', [
      ['neu-da-hoc-pg', 'If you took PostgreSQL: index, EXPLAIN and pooling in one page', 'Nếu đã học PostgreSQL: index, EXPLAIN và pool trong một trang', 'Ôn postgresql Ch9, Ch10, Ch14 · EXPLAIN (ANALYZE, BUFFERS) · Seq Scan không phải lúc nào cũng xấu · Đi sâu: tìm truy vấn nào đáng sửa khi cả hệ thống đang chịu tải'],
      ['tim-cham', 'Finding slow queries: pg_stat_statements, auto_explain, slow log', 'Tìm truy vấn chậm: pg_stat_statements, auto_explain, log truy vấn chậm', 'Xếp theo tổng thời gian chứ không theo lần chậm nhất · auto_explain.log_min_duration · Reset thống kê trước mỗi lần đo · Prisma/Hibernate log truy vấn'],
      ['n-cong-1', 'N+1 queries in Prisma and JPA', 'Truy vấn N+1 trong Prisma và JPA', 'Một trang danh sách thành 101 truy vấn · include/select trong Prisma, JOIN FETCH/EntityGraph trong JPA · Đếm số truy vấn mỗi request trong test · Nạp quá nhiều cũng là lỗi'],
      ['pool', 'Connection pool sizing by measurement', 'Chọn cỡ connection pool bằng phép đo', 'Công thức gợi ý của HikariCP và vì sao pool lớn hơn lại chậm hơn · Prisma connection_limit, HikariCP maximumPoolSize · Nhiều instance × pool > max_connections · PgBouncer khi nào cần'],
      ['phan-trang-khoa', 'Pagination, locks and write contention', 'Phân trang, khoá và tranh chấp ghi', 'OFFSET lớn vs keyset pagination · Dòng "nóng" bị nhiều request cùng cập nhật · pg_locks và pg_stat_activity khi đang chịu tải · Gom ghi, hàng đợi (trỏ /courses/background-jobs)'],
    ]],
    ['Chapter 9 — Caching and CDN', 'Chương 9 — Cache và CDN', 'Request nhanh nhất là request không phải chạy tới backend.', [
      ['tang-cache', 'Where to cache: browser, CDN, nginx, application, database', 'Cache ở đâu: trình duyệt, CDN, nginx, ứng dụng, cơ sở dữ liệu', 'Mỗi tầng một độ tươi và một cái giá · Header Cache-Control, ETag · Dữ liệu theo người dùng không cache ở biên · Sơ đồ tầng cache cho cuongthai.com'],
      ['neu-da-hoc-redis', 'If you took Redis: cache patterns and stampedes in one page', 'Nếu đã học Redis: khuôn cache và stampede trong một trang', 'Ôn redis Ch6 · cache-aside, TTL, invalidation · Stampede và khoá đơn luồng · Đi sâu: đo tác động của cache lên p95 toàn đường đi'],
      ['cdn', 'CDN caching with Cloudflare: cache rules, hit ratio, tiered cache', 'Cache CDN với Cloudflare: cache rules, tỉ lệ trúng, tiered cache', 'Cache Rules và Edge TTL · Đọc cf-cache-status (HIT/MISS/DYNAMIC) · nginx nuốt Cache-Control của Next.js (bài học thật của web này) · Đo bằng curl -I, không đọc cấu hình rồi tin'],
      ['do-cache', 'Measuring cache impact: hit ratio, before/after, cold vs warm', 'Đo tác động của cache: tỉ lệ trúng, trước/sau, nguội vs ấm', 'Tỉ lệ trúng theo endpoint · Chạy k6 với cache nguội và ấm · Cache che mất truy vấn chậm · Khi nào cache làm mọi thứ khó hơn'],
    ]],
    ['Chapter 10 — The host, containers and the network path', 'Chương 10 — Máy chủ, container và đường mạng', 'Khi code và truy vấn đã ổn mà vẫn chậm: nhìn xuống tầng dưới.', [
      ['60-giay', 'Linux performance in 60 seconds: uptime, vmstat, iostat, pidstat, sar', 'Hiệu năng Linux trong 60 giây: uptime, vmstat, iostat, pidstat, sar', 'Checklist của Brendan Gregg · Load average nghĩa là gì trên Linux · iowait và đĩa chậm · Nhắc linux-bash Ch12 (chẩn đoán máy chủ)'],
      ['container', 'Container limits: CPU throttling, memory limits and OOM', 'Giới hạn container: bị bóp CPU, giới hạn bộ nhớ và OOM', 'cgroups và cpu quota · nr_throttled làm p99 nhảy dù CPU máy còn trống · Exit 137 và OOM killer · docker stats vs số liệu thật'],
      ['perf-ebpf', 'perf, eBPF and bpftrace at a glance', 'perf, eBPF và bpftrace nhìn nhanh', 'perf record/report và flame graph toàn hệ thống · eBPF quan sát không cần sửa code · Công cụ bcc có sẵn · Chỉ dùng trên máy của mình, cần quyền root'],
      ['mang-nginx', 'Network and proxy: keep-alive, compression, HTTP/2, timeouts', 'Mạng và proxy: keep-alive, nén, HTTP/2, timeout', 'Keep-alive từ nginx tới upstream · gzip/brotli và cái giá CPU · Nhắc nginx 6.3 (chi phí bắt tay) và networking-for-developers Ch13 · Timeout dây chuyền Cloudflare → nginx → app'],
    ]],
    ['Chapter 11 — Frontend performance essentials', 'Chương 11 — Hiệu năng frontend nhập môn', 'Người dùng cảm nhận hiệu năng ở trình duyệt, không phải ở p95 của API.', [
      ['cwv', 'Core Web Vitals in one lesson: LCP, INP, CLS', 'Core Web Vitals trong một bài: LCP, INP, CLS', 'INP thay FID từ 2024 · Ngưỡng tốt/cần cải thiện/kém · Chi tiết và cách sửa ở /courses/seo-analytics Ch4 · Liên hệ backend: TTFB là một phần của LCP'],
      ['lab-field', 'Lab vs field: Lighthouse, WebPageTest, RUM', 'Phòng lab vs thực địa: Lighthouse, WebPageTest, RUM', 'Lighthouse trên máy mạnh cho số đẹp giả · Giả lập mạng/CPU chậm · RUM bằng thư viện web-vitals gửi về backend · Phân vị ở phía người dùng'],
      ['bundle', 'JavaScript cost: bundle analysis and waterfalls', 'Cái giá của JavaScript: phân tích bundle và thác request', 'Phân tích bundle của Next.js · Thác request API nối tiếp nhau · Gộp hoặc song song hoá request · Nhắc nextjs Ch18 (ảnh, font, gửi ít JS hơn)'],
      ['lighthouse-ci', 'Performance budgets and Lighthouse CI', 'Ngân sách hiệu năng và Lighthouse CI', 'Ngân sách theo KB và theo chỉ số · Lighthouse CI chạy mỗi PR · Nhiễu và cách lấy trung vị nhiều lần chạy · Chặn PR làm chậm trang'],
    ]],
    ['Chapter 12 — Capacity planning and preventing regressions', 'Chương 12 — Capacity planning và chống thoái lui hiệu năng', 'Trả lời "chịu được mùa cao điểm không?" bằng số, và giữ nó đúng qua mỗi lần deploy.', [
      ['uoc-luong', 'From measurements to capacity: headroom, peak factors, growth', 'Từ số đo tới dung lượng: khoảng trống, hệ số cao điểm, tăng trưởng', 'RPS tối đa ở p95 đạt SLO từ breakpoint test · Hệ số cao điểm (mùa thi, mở đăng ký môn) · Mục tiêu mức dùng 60–70% · Nhắc system-design 1.1 cho ước lượng trên giấy'],
      ['chi-phi', 'Cost per request and scaling choices', 'Chi phí mỗi request và các lựa chọn mở rộng', 'Scale dọc (VPS lớn hơn) vs scale ngang · Chi phí trên một nghìn request · Tối ưu code vs mua máy · Autoscale và ngưỡng (trỏ /courses/kubernetes)'],
      ['thoai-lui', 'Performance regression testing and benchmarks in CI', 'Kiểm thử thoái lui hiệu năng và benchmark trong CI', 'Microbenchmark (tinybench, JMH) và cạm bẫy của chúng · So với mốc của nhánh main · Ngưỡng thay đổi chấp nhận được · Ghi kết quả theo commit'],
      ['continuous', 'Continuous profiling in production: Pyroscope and friends', 'Profiling liên tục trên production: Pyroscope và các công cụ tương tự', 'Profile lấy mẫu chi phí thấp chạy mọi lúc · So flame graph trước/sau deploy · Grafana Pyroscope ở mức nối vào · Quyền riêng tư và dữ liệu trong profile'],
      ['van-hoa', 'Performance culture: budgets, owners and postmortems for slowness', 'Văn hoá hiệu năng: ngân sách, người phụ trách và postmortem cho sự chậm', 'Mỗi endpoint quan trọng có SLO và người phụ trách · Sự cố chậm cũng là sự cố (trỏ /courses/incident-response) · Báo cáo hiệu năng hằng tháng · Tránh tối ưu sớm'],
    ]],
    ['Chapter 13 — Interviews and certifications', 'Chương 13 — Phỏng vấn và chứng chỉ', 'Kể được điều mình đã đo và đã sửa, bằng số.', [
      ['phong-van', 'Performance questions in backend, SRE and QA interviews', 'Câu hỏi hiệu năng trong phỏng vấn backend, SRE và QA', 'p99 là gì và vì sao quan trọng · "API chậm, bạn làm gì?" theo thứ tự đo → khoanh vùng → sửa → đo lại · N+1 và cỡ pool · Load test vs stress test'],
      ['tinh-huong', 'Scenario rounds: read a flame graph, a k6 summary, an EXPLAIN plan', 'Vòng tình huống: đọc flame graph, bảng tóm tắt k6, kế hoạch EXPLAIN', 'Chỉ ra hàm nóng · Nhận ra máy phát tải là nút thắt · Chỉ ra Seq Scan đáng lo · Đề xuất có ước lượng tác động'],
      ['chung-chi', 'Certifications that touch this topic', 'Chứng chỉ có liên quan', 'ISTQB Certified Tester Performance Testing (CT-PT) — người soạn kiểm tên và phiên bản hiện hành · Chứng chỉ Grafana/k6 nếu có (kiểm trước khi nêu) · Chứng chỉ Java/Spring phần hiệu năng · Báo cáo tối ưu có số liệu giá trị hơn chứng chỉ'],
    ]],
    ['Chapter 14 — Capstone: load test and optimise an API like LabFlow or cuongthai.com', 'Chương 14 — Dự án cuối khoá: load test và tối ưu một API giống LabFlow hoặc cuongthai.com', 'Từ mốc ban đầu tới báo cáo có số liệu trước–sau, trên hạ tầng giống thật.', [
      ['moc', 'Baseline: SLOs, scenarios and the first numbers', 'Mốc ban đầu: SLO, kịch bản và những con số đầu tiên', 'Chọn 5 endpoint quan trọng (danh sách, tìm kiếm, chi tiết, ghi, đăng nhập) · Kịch bản k6 mô hình mở với tỉ lệ thật · Chạy trên staging, báo trước · Ghi p50/p95/p99, RPS, lỗi, CPU, pool'],
      ['tim-nut-that', 'Find the bottlenecks: profile, queries, host', 'Tìm nút thắt: profile, truy vấn, máy chủ', 'Flame graph khi đang chịu tải · pg_stat_statements top 10 · Bão hoà theo USE · Xếp hạng theo tác động ước lượng'],
      ['toi-uu', 'Optimise one change at a time', 'Tối ưu từng thay đổi một', 'Index, sửa N+1, cỡ pool · Cache Redis và Cloudflare · Bỏ code chặn event loop / chỉnh thread pool · Đo lại sau mỗi thay đổi, giữ nhật ký'],
      ['bao-cao', 'Report, CI guard and interview story', 'Báo cáo, chốt chặn CI và câu chuyện phỏng vấn', 'Bảng trước–sau có số liệu và biểu đồ · Ước lượng dung lượng mùa cao điểm · Smoke k6 + threshold trong CI · Kể dự án trong phỏng vấn'],
    ]],
  ])),
};
