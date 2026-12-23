/**
 * Debug có phương pháp — khoá học CuongThai (Courses, GENERAL). KHUNG dựng 20/11/2026 theo bảng soát khoảng trống P0-1
 * (video-bai-giang/scratchpad/soat-kho/bang-khoang-trong.md): gỡ lỗi là việc chiếm nhiều giờ nhất của intern, kho chỉ có mảnh rời.
 * Người học: SV SE FPT năm 3 (Node.js + Spring Boot + React + PostgreSQL), mục tiêu OJT FPT Software SP27, chưa tự gõ code nhiều.
 * Trục khoá: PHƯƠNG PHÁP (tái hiện → khoanh vùng → giả thuyết → kiểm) + làm chủ DEBUGGER (VS Code, IntelliJ, DevTools).
 * KHÔNG dạy lại — chỉ dẫn link: log-tu-a-den-z (đọc log), observability-monitoring ch11 (từ cảnh báo tới nguyên nhân),
 * web-foundations 10.2 (nhập môn debug), kubernetes ch9, git 2.4 (lệnh bisect), docker 13.2 (debugger trong container),
 * performance-load-testing ch6 (profiling), incident-response ch10 (postmortem).
 * Kế hoạch + bảng phủ: content/courses/debug-co-phuong-phap/_KE-HOACH.md. Soạn theo content/courses/docker/_HOP-DONG.md.
 * Khi soạn một chương: thay phần tử trong `sections` bằng tệp chương thật, GIỮ NGUYÊN slug bài và title chương.
 */
import { khung } from './_chung/khung.mjs';
import { ghep } from './debug-co-phuong-phap/_chung.mjs';
import s00 from './debug-co-phuong-phap/s00-bat-dau.mjs';
import s01 from './debug-co-phuong-phap/s01-tu-duy.mjs';
import s02 from './debug-co-phuong-phap/s02-stack-trace.mjs';
import s03 from './debug-co-phuong-phap/s03-debugger-vscode.mjs';
import s04 from './debug-co-phuong-phap/s04-debugger-intellij.mjs';
import s05 from './debug-co-phuong-phap/s05-debugger-devtools.mjs';
import s06 from './debug-co-phuong-phap/s06-api-http.mjs';
import s07 from './debug-co-phuong-phap/s07-co-so-du-lieu.mjs';
import s08 from './debug-co-phuong-phap/s08-bat-dinh.mjs';
import s09 from './debug-co-phuong-phap/s09-hom-qua-con-chay.mjs';
import s10 from './debug-co-phuong-phap/s10-production.mjs';
import s11 from './debug-co-phuong-phap/s11-bao-cao.mjs';
import s12 from './debug-co-phuong-phap/s12-du-an-cuoi.mjs';
import { veKhoa } from './_chung/hai-thu-tieng.mjs';

/** Bài ĐÃ SOẠN (debug-co-phuong-phap/sNN-*.mjs, cùng slug) thay bài khung; bài chưa soạn giữ khung. Tiêu đề chương giữ nguyên từ khung. */
const DA_SOAN = [s00, s01, s02, s03, s04, s05, s06, s07, s08, s09, s10, s11, s12];

export default veKhoa({
  category: { slug: 'backend', name: 'Backend', icon: 'Server', sortOrder: 1 },
  course: {
    slug: 'debug-co-phuong-phap',
    title: 'Debugging Methodically',
    level: 'INTERMEDIATE',
    language: 'Vietnamese',
    status: 'PUBLISHED',
    isFeatured: false,
    syncOrder: true,
    thumbnailUrl: 'https://media.cuongthai.com/images/course-covers/debug-co-phuong-phap.png?v=1',
    shortDescription: 'Stop guessing: reproduce, isolate, hypothesise, verify. Read stack traces, master VS Code, IntelliJ and browser debuggers, debug HTTP, SQL, races and leaks, bisect regressions — then hunt 10 planted bugs.|||Thôi đoán mò: tái hiện, khoanh vùng, giả thuyết, kiểm chứng. Đọc stack trace, làm chủ debugger VS Code, IntelliJ, trình duyệt, gỡ lỗi HTTP, SQL, race, rò rỉ, bisect — cuối khoá săn 10 lỗi cài sẵn.',
    description: 'Khoá dạy gỡ lỗi như một quy trình chứ không phải may rủi, cho người sắp đi thực tập/đi làm. Mỗi chương xoay quanh một loại lỗi bạn sẽ gặp ở tuần đầu OJT: NullPointerException trong Spring, request trả 500 mà không ai biết vì sao, nút bấm không chạy trên trình duyệt, truy vấn trả sai dòng, hai người đặt trùng một lịch, "hôm qua còn chạy". Bạn học phương pháp tái hiện → khoanh vùng → giả thuyết → kiểm, rồi luyện thành thạo debugger của VS Code (Node.js, trình duyệt), IntelliJ IDEA (Java/Spring, cả remote debug vào container) và DevTools. Mọi lab chạy trên máy thật với một dự án mẫu Node + Spring + React + PostgreSQL trong Docker Compose. Cuối khoá: săn 10 lỗi cài sẵn, mỗi lỗi một nhật ký gỡ lỗi, một test chặn tái phát và một báo cáo ngắn.',
    whatYouLearn: 'Áp dụng quy trình tái hiện → khoanh vùng → giả thuyết → kiểm cho mọi lỗi; đọc nhanh stack trace Java, JavaScript/TypeScript và Python; dùng breakpoint điều kiện, logpoint, watch, evaluate, exception breakpoint, attach vào tiến trình đang chạy và remote debug JVM; gỡ lỗi giao diện bằng DevTools; khoanh lỗi HTTP bằng curl/Postman; thấy SQL thật mà ORM sinh ra, bắt N+1 và khoá; tái hiện race condition và lỗi thời gian; nhận biết rò rỉ bộ nhớ; tìm commit gây lỗi bằng git bisect run; gỡ lỗi production mà không gây sự cố mới; viết bug report và postmortem nhỏ.',
    requirements: 'Đọc được code Java và JavaScript/TypeScript cơ bản; biết Git, HTTP/REST và SQL nhập môn. Nên học khoá "IDE & đồ nghề dev" trước hoặc song song.',
    documentsNote: 'Tài liệu chính: VS Code Docs — Debugging & Node.js debugging • JetBrains IntelliJ IDEA Docs — Debugging code • Chrome DevTools docs (developer.chrome.com/docs/devtools) • Node.js Docs — Debugging guide (--inspect) • Oracle JPDA/JDWP docs • git-scm.com/docs/git-bisect • PostgreSQL Docs — pg_locks, EXPLAIN • "Why Programs Fail" (Andreas Zeller) • "Debugging: The 9 Indispensable Rules" (David Agans) • Google SRE Book — Effective Troubleshooting. Tài nguyên tra cứu: Từ điển lệnh tiến trình & hiệu năng (/tu-dien-lenh/nhom/tien-trinh) để tra nhanh cú pháp, ví dụ bấm là chép, output mẫu và lỗi hay gặp • Từ điển lệnh đầy đủ (/tu-dien-lenh) cho hơn 700 lệnh Linux, macOS, Windows, git, docker, cloud.',
  },
  sections: khung('dbg', [
    ['Section 0 — Debugging is the job', 'Mục 0 — Gỡ lỗi chính là công việc', 'Vì sao gỡ lỗi chiếm nửa thời gian của intern, và khoá này dạy nó như một quy trình.', [
      ['bat-dau-tai-day', 'Start here (1/2) — Why debugging is most of the job, and what this course gives you', 'Bắt đầu tại đây (1/2) — Vì sao gỡ lỗi là phần lớn công việc, và khoá này cho bạn điều gì', 'Một ngày của intern: đọc lỗi, tái hiện, sửa, chứng minh · Lịch sử chữ "bug": con bướm đêm trong máy Mark II (1947) và vì sao từ này có trước đó · Liên tưởng: bác sĩ khám bệnh — hỏi triệu chứng, xét nghiệm, chẩn đoán, không kê thuốc bừa · Lộ trình 12 chương và dự án 10 lỗi cài sẵn · Câu phỏng vấn hay gặp: "kể về lỗi khó nhất bạn từng sửa"'],
      ['bat-dau-khi-khong-co', 'Start here (2/2) — Debugging without a method: endless console.log, random edits', 'Bắt đầu tại đây (2/2) — Gỡ lỗi không phương pháp: console.log hàng giờ, sửa bừa', 'Ba kiểu gỡ lỗi tốn ngày: đoán rồi sửa, sửa nhiều chỗ một lúc, không ghi lại · Sự cố thật có nguồn: Cloudflare 02/07/2019 (một regex làm CPU 100% toàn cầu) · Knight Capital 2012 (cờ cũ bật lại, 440 triệu USD trong 45 phút) · Tình huống đồ án nhóm: cả nhóm sửa cùng một lỗi suốt đêm · Cam kết của khoá: mỗi lỗi một nhật ký gỡ lỗi'],
      ['moi-truong-lab', 'Lab setup: the buggy sample app in Docker Compose', 'Dựng môi trường lab: ứng dụng mẫu nhiều lỗi trong Docker Compose', 'Clone repo dbg-lab, docker compose up, kiểm 4 dịch vụ chạy · Cài VS Code, IntelliJ IDEA, Chrome, curl, Postman/Bruno · Mac M1 vs Windows/WSL2: khác nhau chỗ nào · Lab: mở 3 lỗi mẫu, ghi lại triệu chứng chưa sửa'],
    ]],
    ['Chapter 1 — The debugging mindset: science on code', 'Chương 1 — Tư duy gỡ lỗi: phương pháp khoa học trên code', 'Tái hiện → khoanh vùng → giả thuyết → kiểm → sửa → chặn tái phát.', [
      ['quy-trinh', 'The loop: reproduce, isolate, hypothesise, test, fix, prevent', 'Vòng lặp: tái hiện, khoanh vùng, giả thuyết, kiểm, sửa, chặn tái phát', 'Mỗi bước trả lời một câu hỏi · Liên tưởng thợ sửa xe máy: nghe tiếng, thay từng bộ phận nghi ngờ · Sửa triệu chứng vs sửa nguyên nhân gốc · Mẫu nhật ký gỡ lỗi (triệu chứng, đã thử, kết quả, kết luận)'],
      ['tai-hien', 'Reproducing reliably and the minimal reproduction', 'Tái hiện chắc chắn và bản tái hiện tối giản', 'Thu nhỏ dữ liệu, bước, môi trường cho tới khi bỏ thêm gì cũng hết lỗi · Lỗi "thỉnh thoảng": ghi điều kiện, tăng tần suất · Lab: thu một lỗi từ 200 dòng về 10 dòng · Tình huống thật: khách báo "thỉnh thoảng không đăng nhập được"'],
      ['khoanh-vung', 'Isolating: binary search across layers, code and data', 'Khoanh vùng: chia đôi theo tầng, theo code, theo dữ liệu', 'Trình duyệt → API → service → DB: lỗi nằm ở tầng nào · Wolf fence, comment-out, tắt bớt tính năng · Chia đôi dữ liệu đầu vào · Lab: khoanh một lỗi 500 xuống đúng một hàm'],
      ['gia-thuyet', 'Hypotheses, reading the error first, and knowing when to ask', 'Giả thuyết, đọc kỹ thông báo lỗi trước, và biết lúc nào nên hỏi', 'Đọc hết thông báo lỗi trước khi đoán · Mỗi lần chỉ đổi một thứ · Thiên kiến xác nhận, rubber duck · Quy tắc 30 phút: hỏi kèm "đã thử gì, thấy gì" · Hỏi AI mà không dán bí mật'],
      ['lab', 'Lab: Five small bugs with a written debugging log', 'Lab: Năm lỗi nhỏ, mỗi lỗi một nhật ký gỡ lỗi', 'Không dùng debugger, chỉ phương pháp · Đạt khi: 5 nhật ký đủ 4 mục + mỗi lỗi một test chặn · Tự chấm theo rubric'],
      ['quiz', 'Chapter 1 quiz', 'Kiểm tra Chương 1', '10 câu có giải thích: thứ tự các bước · nhận ra sửa triệu chứng · chọn cách tái hiện lỗi bất định'],
    ]],
    ['Chapter 2 — Reading errors and stack traces: Java, JavaScript, Python', 'Chương 2 — Đọc thông báo lỗi và stack trace: Java, JavaScript, Python', 'Một stack trace dài 200 dòng thường chỉ có 1–2 dòng là của bạn.', [
      ['giai-phau', 'Anatomy of a stack trace: frames, order, and which line is yours', 'Giải phẫu stack trace: frame, thứ tự đọc, dòng nào là code của bạn', 'Call stack là gì (liên tưởng chồng đĩa) · Frame trên cùng vs nguyên nhân · Lọc theo package/thư mục của dự án · Lab: tô màu dòng "của mình" trong 5 trace thật'],
      ['java', 'Java: NullPointerException, "Caused by" chains and the Spring wall of text', 'Java: NullPointerException, chuỗi "Caused by" và bức tường chữ của Spring', 'Helpful NPE (JEP 358, JDK 14+) nói biến nào null · Đọc "Caused by" từ dưới lên, "... 42 more" nghĩa là gì · BeanCreationException, LazyInitializationException, ConstraintViolation · Lab: 6 trace Spring Boot, tìm dòng gốc trong 1 phút · Tình huống OJT: app không khởi động sau khi merge'],
      ['javascript', 'JavaScript and Node: async traces, unhandled rejections, source maps', 'JavaScript và Node: trace bất đồng bộ, promise bị từ chối, source map', 'Async stack trace và vì sao có lúc mất khung gọi · UnhandledPromiseRejection làm sập tiến trình · TypeScript → JS: bật source map để trace trỏ về .ts · Bundle đã nén trên trình duyệt: đọc bằng source map · Lab: lỗi Express không vào error handler'],
      ['python', 'Python: tracebacks read bottom-up, chained exceptions', 'Python: traceback đọc từ dưới lên, ngoại lệ lồng nhau', 'Dòng cuối là loại lỗi · "During handling of the above exception…" · KeyError/AttributeError/TypeError hay gặp · So sánh nhanh ba ngôn ngữ trong một bảng'],
      ['tra-cuu', 'Searching an error well: docs, issues, Stack Overflow, AI', 'Tra cứu lỗi cho đúng: docs, issue, Stack Overflow, AI', 'Chép phần ổn định, bỏ id/đường dẫn/thời gian · Đọc issue GitHub và changelog phiên bản · Kiểm đáp án trước khi dán · Góc hacker: dán log có token/mật khẩu lên diễn đàn, AI công cộng — và cách che'],
      ['lab', 'Lab: Ten real stack traces, ten root lines', 'Lab: Mười stack trace thật, mười dòng gốc', 'Trộn Java/Node/Python · Đạt khi: chỉ đúng dòng gốc + giải thích nguyên nhân trong 2 câu'],
      ['quiz', 'Chapter 2 quiz', 'Kiểm tra Chương 2', '10 câu: đọc Caused by · source map · unhandled rejection · traceback Python'],
    ]],
    ['Chapter 3 — The VS Code debugger for Node.js and the browser', 'Chương 3 — Debugger VS Code cho Node.js và trình duyệt', 'Thay console.log bằng breakpoint, watch và evaluate.', [
      ['launch-json', 'Launch vs attach, launch.json, auto attach and the JavaScript Debug Terminal', 'Launch hay attach, launch.json, auto attach và JavaScript Debug Terminal', 'Hai cách gắn debugger · Cấu hình cho npm script, tsx/ts-node, nodemon · Debug TypeScript qua source map · Lab: debug API Express của dự án mẫu bằng F5'],
      ['breakpoint', 'Breakpoints in depth: conditional, hit count, logpoints, exception and function breakpoints', 'Breakpoint chuyên sâu: điều kiện, đếm lượt, logpoint, ngoại lệ, hàm', 'Dừng chỉ khi userId === 42 · Logpoint: in log mà không sửa code · Dừng ở ngoại lệ caught/uncaught · Lab: bắt lỗi chỉ xảy ra ở lượt lặp thứ 500'],
      ['buoc-va-quan-sat', 'Stepping and inspecting: step into/over/out, watch, debug console', 'Đi từng bước và quan sát: step into/over/out, watch, debug console', 'Khi nào step into, khi nào step out · Bỏ qua code thư viện (skipFiles) · Evaluate biểu thức và gọi hàm khi đang dừng · Restart frame · Lab: lần một request từ route xuống Prisma'],
      ['attach', 'Attaching to a running process: --inspect, --inspect-brk and Docker', 'Gắn vào tiến trình đang chạy: --inspect, --inspect-brk và Docker', 'Mở cổng inspector 9229, attach từ VS Code · Debug trong container: expose cổng, remoteRoot/localRoot · Góc hacker: cổng inspector mở ra Internet = chạy được mã tuỳ ý — chỉ bind 127.0.0.1, dùng SSH tunnel · Liên kết docker 13.2 (không dạy lại)'],
      ['trinh-duyet', 'Debugging front-end code from VS Code: React and Next.js (server + client)', 'Gỡ lỗi front-end từ VS Code: React và Next.js (server + client)', 'Launch Chrome/Edge từ VS Code · Breakpoint trong component React · Next.js: phần chạy server vs phần chạy trình duyệt · Lab: state không cập nhật sau khi bấm nút'],
      ['lab', 'Lab: Four Node.js bugs with the debugger only (no console.log allowed)', 'Lab: Bốn lỗi Node.js chỉ bằng debugger (cấm console.log)', 'Mỗi lỗi bắt buộc một kỹ thuật: breakpoint điều kiện, logpoint, exception breakpoint, attach · Đạt khi: nhật ký + ảnh chụp màn hình debugger'],
      ['quiz', 'Chapter 3 quiz', 'Kiểm tra Chương 3', '10 câu: launch vs attach · logpoint · skipFiles · bảo mật cổng 9229'],
    ]],
    ['Chapter 4 — The IntelliJ IDEA debugger for Java and Spring Boot', 'Chương 4 — Debugger IntelliJ IDEA cho Java và Spring Boot', 'Công cụ chính khi OJT trên dự án Java.', [
      ['co-ban', 'Debug run configurations, frames, variables, Evaluate Expression and watches', 'Cấu hình chạy debug, frame, biến, Evaluate Expression và watch', 'Debug Spring Boot và Tomcat cục bộ · Evaluate (Alt+F8 / ⌥F8) gọi được cả repository · Set Value để thử giả thuyết không cần sửa code · Lab: tìm vì sao giá đơn hàng bị làm tròn sai'],
      ['breakpoint-nang-cao', 'Advanced breakpoints: conditions, suspend policy, log-only, exceptions, watchpoints', 'Breakpoint nâng cao: điều kiện, suspend, chỉ ghi log, ngoại lệ, watchpoint', 'Suspend All vs Thread · Exception breakpoint cho NullPointerException · Field watchpoint: ai đã đổi giá trị này · Method breakpoint chậm — vì sao tránh · Lab: tìm nơi trường status bị ghi đè'],
      ['stream-hotswap', 'Streams, lambdas, Drop Frame, Force Return and HotSwap', 'Stream, lambda, Drop Frame, Force Return và HotSwap', 'Trace Current Stream Chain xem từng bước stream · Drop Frame để chạy lại hàm · Force Return giả lập kết quả · HotSwap sửa thân hàm khi đang chạy và giới hạn của nó · Lab: stream lọc mất bản ghi'],
      ['spring', 'Debugging Spring itself: which bean, which controller, which query', 'Gỡ lỗi chính Spring: bean nào, controller nào, truy vấn nào', 'Đặt breakpoint trong thư viện (Download Sources) · DispatcherServlet: request đi vào controller nào · Bean không được tạo / tạo hai lần · Bật log SQL Hibernate kèm tham số · Tình huống OJT: endpoint trả 403 mà không biết filter nào chặn'],
      ['remote-jvm', 'Remote JVM debugging over JDWP: Docker containers and test servers', 'Debug JVM từ xa qua JDWP: container Docker và máy test', 'Cờ -agentlib:jdwp=transport=dt_socket,server=y,suspend=n,address=*:5005 · Cấu hình Remote JVM Debug trong IntelliJ · Debug ứng dụng trong Docker Compose · Góc hacker: cổng JDWP mở = chạy mã tuỳ ý trên server — chỉ mở nội bộ, SSH tunnel, tắt khi xong · Không bao giờ trên production'],
      ['lab', 'Lab: A Spring Boot bug hunt with four IntelliJ techniques', 'Lab: Săn lỗi Spring Boot với bốn kỹ thuật IntelliJ', 'Evaluate, field watchpoint, exception breakpoint, remote debug vào container · Đạt khi: nhật ký + test JUnit chặn tái phát'],
      ['quiz', 'Chapter 4 quiz', 'Kiểm tra Chương 4', '10 câu: suspend policy · watchpoint · HotSwap làm được gì · JDWP an toàn'],
    ]],
    ['Chapter 5 — Front-end debugging with browser DevTools', 'Chương 5 — Gỡ lỗi giao diện bằng DevTools của trình duyệt', 'Nút bấm không chạy, dữ liệu không hiện, trang trắng.', [
      ['console', 'Console beyond console.log: levels, $0, preserve log, pause on exceptions', 'Console hơn cả console.log: mức log, $0, giữ log khi chuyển trang, dừng ở ngoại lệ', 'Đọc lỗi đỏ đầu tiên chứ không phải cuối cùng · Lọc theo mức và nguồn · Live expression · Lab: trang trắng do lỗi JS khi tải'],
      ['network', 'Network: status, headers, CORS errors, cache, throttling, HAR', 'Network: mã trạng thái, header, lỗi CORS, cache, mạng chậm, HAR', 'CORS là trình duyệt chặn, không phải server sập · Preflight OPTIONS · Disable cache, Slow 3G · Copy as cURL để tái hiện ngoài trình duyệt · Lưu HAR gửi đồng nghiệp — và che cookie/token trước khi gửi'],
      ['sources', 'Sources: breakpoints, DOM, fetch/XHR and event-listener breakpoints, local overrides', 'Sources: breakpoint, breakpoint DOM, fetch/XHR, event listener, local overrides', 'Ai đã xoá phần tử này: DOM breakpoint · Dừng khi gọi tới URL chứa /api/booking · Sửa thử JS/CSS ngay trên trang bằng overrides · Lab: nút "Lưu" gọi API hai lần'],
      ['storage-react', 'Application tab and React DevTools: cookies, storage, service workers', 'Tab Application và React DevTools: cookie, storage, service worker', 'Cookie SameSite/HttpOnly/Secure và vì sao đăng nhập "mất" · Service worker cũ giữ bản cũ · React DevTools: props sai, render thừa (Profiler) · Liên kết log-tu-a-den-z ch9 (đọc log trình duyệt) và web-foundations 10.2 (nhập môn)'],
      ['lab', 'Lab: Five front-end bugs in the sample React app', 'Lab: Năm lỗi giao diện trong ứng dụng React mẫu', 'CORS, cookie SameSite, gọi API hai lần, state cũ, service worker · Đạt khi: mỗi lỗi chỉ ra bằng chứng trong DevTools'],
      ['quiz', 'Chapter 5 quiz', 'Kiểm tra Chương 5', '10 câu: đọc lỗi CORS · preflight · HttpOnly · DOM breakpoint'],
    ]],
    ['Chapter 6 — Debugging APIs and HTTP', 'Chương 6 — Gỡ lỗi API và HTTP', 'Lỗi ở client, proxy hay server?', [
      ['phan-tang', 'Which layer is wrong: DNS, TLS, proxy, app — and what each status code really says', 'Tầng nào sai: DNS, TLS, proxy, ứng dụng — và mỗi mã trạng thái thật sự nói gì', '401 vs 403, 404 do route vs do dữ liệu, 502 vs 504 (nginx nói hay app nói) · Liên tưởng gửi bưu phẩm qua nhiều trạm · Lab: cùng một lỗi 502, ba nguyên nhân khác nhau'],
      ['curl-postman', 'Reproducing requests: curl -v, Postman/Bruno environments, Copy as cURL', 'Tái hiện request: curl -v, môi trường Postman/Bruno, Copy as cURL', 'curl -v/-i/--resolve/-H · Đọc header Content-Type, Authorization · Postman console và biến môi trường · Góc hacker: lưu collection có token lên workspace công khai — cách tách bí mật'],
      ['du-lieu', 'Payload bugs: JSON, encoding, dates and time zones, big numbers', 'Lỗi dữ liệu gửi nhận: JSON, mã hoá ký tự, ngày giờ và múi giờ, số lớn', 'Thiếu Content-Type: application/json · Tiếng Việt bị vỡ (UTF-8) · Date ISO 8601 và lệch 7 giờ · Long Java > 2^53 bị JS làm tròn · Lab: id đơn hàng sai 1 đơn vị'],
      ['tuong-quan', 'Following one request across services with a correlation ID', 'Lần theo một request qua nhiều dịch vụ bằng correlation ID', 'Gắn X-Request-Id ở cổng vào · Tìm cùng id trong log Node và Spring · Liên kết observability-monitoring ch3 và ch11 (không dạy lại) · Tình huống OJT: khách gửi ảnh lỗi kèm mã tham chiếu'],
      ['lab', 'Lab: An API that fails only from the front end', 'Lab: Một API chỉ lỗi khi gọi từ giao diện', 'Tái hiện bằng curl, so sánh với request của trình duyệt, tìm header khác biệt · Đạt khi: request tối giản tái hiện được + bản sửa'],
      ['quiz', 'Chapter 6 quiz', 'Kiểm tra Chương 6', '10 câu: 502 vs 504 · Copy as cURL · số lớn trong JSON · correlation ID'],
    ]],
    ['Chapter 7 — Debugging the database: wrong results, slow queries, locks', 'Chương 7 — Gỡ lỗi cơ sở dữ liệu: kết quả sai, truy vấn chậm, khoá', 'ORM che SQL — bước đầu là nhìn thấy SQL thật.', [
      ['sql-that', 'Seeing the real SQL: Prisma and Hibernate query logs, pg_stat_statements', 'Nhìn thấy SQL thật: log truy vấn Prisma, Hibernate, pg_stat_statements', 'Bật log đúng cách ở môi trường dev · Nhận ra N+1 từ log · Chạy lại truy vấn trong psql/DBeaver · Lab: trang danh sách bắn 101 truy vấn'],
      ['ket-qua-sai', 'Wrong results: NULL logic, JOIN multiplying rows, GROUP BY, collation, timestamptz', 'Kết quả sai: logic NULL, JOIN nhân dòng, GROUP BY, collation, timestamptz', 'NULL = NULL không đúng · LEFT JOIN thành INNER vì điều kiện WHERE · Đếm trùng do JOIN · So sánh chuỗi tiếng Việt · Lab: báo cáo doanh thu gấp đôi thực tế'],
      ['cham', 'Slow queries: reading EXPLAIN ANALYZE just enough to find the cause', 'Truy vấn chậm: đọc EXPLAIN ANALYZE vừa đủ để tìm nguyên nhân', 'Seq Scan vs Index Scan · Ước lượng dòng sai · Thiếu index trên khoá ngoại · Chỉ nhận biết — tối ưu sâu xem khoá PostgreSQL'],
      ['khoa', 'Locks and deadlocks: pg_locks, pg_stat_activity, "idle in transaction"', 'Khoá và deadlock: pg_locks, pg_stat_activity, "idle in transaction"', 'Vì sao một UPDATE treo mãi · Tìm phiên đang giữ khoá · Đọc log "deadlock detected" · Lab: tạo deadlock bằng hai cửa sổ psql rồi sửa thứ tự cập nhật · Tình huống OJT: API treo sau khi ai đó mở transaction trong DBeaver quên commit'],
      ['lab', 'Lab: Three database bugs in the booking app', 'Lab: Ba lỗi cơ sở dữ liệu trong ứng dụng đặt lịch', 'N+1, JOIN nhân dòng, khoá treo · Đạt khi: SQL trước/sau + số truy vấn/thời gian đo được'],
      ['quiz', 'Chapter 7 quiz', 'Kiểm tra Chương 7', '10 câu: N+1 · NULL · đọc EXPLAIN · tìm phiên giữ khoá'],
    ]],
    ['Chapter 8 — Nondeterministic bugs: concurrency, time, cache and memory', 'Chương 8 — Lỗi bất định: đồng thời, thời gian, cache và bộ nhớ', 'Lỗi "lúc có lúc không" — khó nhất và hay gặp nhất.', [
      ['race', 'Race conditions: double booking, lost updates, check-then-act', 'Race condition: đặt trùng, mất cập nhật, kiểm-rồi-làm', 'Liên tưởng hai người cùng rút tiền một tài khoản · Tái hiện bằng nhiều request song song (k6/autocannon, Promise.all, ExecutorService) · Sửa bằng ràng buộc UNIQUE, transaction, optimistic locking · Lab: hai người đặt cùng một phòng lab'],
      ['thoi-gian', 'Time bugs: time zones, DST, month index 0, clock skew', 'Lỗi thời gian: múi giờ, giờ mùa hè, tháng bắt đầu từ 0, lệch đồng hồ', 'Lưu UTC, hiển thị giờ địa phương · new Date(2026, 0, 1) là tháng 1 · Server khác múi giờ máy dev · Tiêm đồng hồ giả vào test · Lab: lịch hẹn lệch một ngày với khách Nhật'],
      ['cache', 'Stale state: "I fixed it but it still fails" — browser, CDN, Redis, old builds', 'Trạng thái cũ: "sửa rồi mà vẫn lỗi" — trình duyệt, CDN, Redis, bản build cũ', 'Kiểm bạn đang chạy đúng phiên bản chưa (commit hash trong /health) · Xoá đúng lớp cache · Container chạy ảnh cũ · Tình huống thật: route 404 vì bản build cũ còn chạy'],
      ['bo-nho', 'Memory leaks, recognition level: growing heap, heap snapshots, OOMKilled', 'Rò rỉ bộ nhớ ở mức nhận biết: heap tăng mãi, heap snapshot, OOMKilled', 'Dấu hiệu: bộ nhớ tăng theo thời gian, exit 137 · Node: so sánh hai heap snapshot trong DevTools · Java: jcmd GC.class_histogram, VisualVM · Nguyên nhân hay gặp: listener không gỡ, cache không giới hạn · Đào sâu ở performance-load-testing ch6 và khoá OS'],
      ['lab', 'Lab: A race, a time bug and a leak', 'Lab: Một race, một lỗi thời gian và một rò rỉ', 'Tái hiện được bằng script trước khi sửa · Đạt khi: script tái hiện đỏ → sửa → xanh 100 lần liên tiếp'],
      ['quiz', 'Chapter 8 quiz', 'Kiểm tra Chương 8', '10 câu: check-then-act · lưu thời gian · lớp cache · dấu hiệu rò rỉ'],
    ]],
    ['Chapter 9 — "It worked yesterday": bisecting history and environments', 'Chương 9 — "Hôm qua còn chạy": chia đôi lịch sử và môi trường', 'Lỗi hồi quy: tìm cái gì đã thay đổi.', [
      ['bisect-run', 'git bisect run with an automatic test script', 'git bisect run với script kiểm tự động', 'Lệnh bisect đã dạy ở git 2.4 — ở đây áp dụng: viết script trả 0/1/125 · Bisect qua 500 commit trong 9 bước · Lab: tìm commit làm hỏng tính năng xuất báo cáo'],
      ['moi-truong', '"Works on my machine": diffing versions, env vars, lockfiles, OS and data', '"Máy em chạy mà": so phiên bản, biến môi trường, lockfile, hệ điều hành và dữ liệu', 'Bảng so sánh Node/Java/DB version · .env thiếu biến · CRLF và chữ hoa/thường trong đường dẫn (Windows vs Linux) · Dữ liệu thật khác dữ liệu seed · Tình huống đồ án nhóm: bạn dùng Windows không chạy được'],
      ['phu-thuoc', 'Dependency regressions: lockfile diffs, npm ls, mvn dependency:tree', 'Lỗi hồi quy do thư viện: diff lockfile, npm ls, mvn dependency:tree', 'Phiên bản "^" tự nâng · Hai bản cùng một thư viện · Ghim phiên bản rồi chia đôi phiên bản · Đọc changelog tìm breaking change'],
      ['lab', 'Lab: Find the breaking commit and the breaking dependency', 'Lab: Tìm commit gây lỗi và thư viện gây lỗi', 'Một lỗi do code (bisect run), một lỗi do thư viện (so lockfile) · Đạt khi: chỉ đúng commit/phiên bản + giải thích'],
      ['quiz', 'Chapter 9 quiz', 'Kiểm tra Chương 9', '10 câu: mã thoát 125 · so lockfile · CRLF · chọn cách chia đôi'],
    ]],
    ['Chapter 10 — Debugging production safely', 'Chương 10 — Gỡ lỗi trên production an toàn', 'Không debugger, không sửa tay — vẫn tìm được nguyên nhân.', [
      ['nguyen-tac', 'Golden rules: read-only first, never pause production, never hand-edit data', 'Luật vàng: chỉ đọc trước, không dừng production, không sửa tay dữ liệu', 'Vì sao breakpoint trên prod làm treo mọi người dùng · Quyền truy cập và nhật ký kiểm toán · Khôi phục trước, điều tra sau · Liên kết incident-response (không dạy lại)'],
      ['log-de-debug', 'Logs as your debugger: temporary structured logs, no PII', 'Log làm debugger: log có cấu trúc tạm thời, không ghi dữ liệu cá nhân', 'Thêm log đúng chỗ để thu hẹp giả thuyết · Gỡ log tạm sau khi xong · Góc hacker: log chứa token/mật khẩu bị lộ qua hệ thống gom log · Đọc log: liên kết log-tu-a-den-z'],
      ['feature-flag', 'Feature flags, kill switches, canaries and rollback', 'Feature flag, công tắc ngắt, canary và rollback', 'Tắt tính năng hỏng không cần deploy · Bật cho 5% người dùng trước · Cờ cũ là bom hẹn giờ (Knight Capital) · Lab: thêm cờ cho một tính năng và tắt khi lỗi'],
      ['tu-canh-bao', 'From alert to cause in a real stack — where to go next', 'Từ cảnh báo tới nguyên nhân trên một hệ thống thật — học tiếp ở đâu', 'Quy trình rút gọn 5 bước · Đào sâu: observability-monitoring ch11 · Cluster: kubernetes ch9 · Tình huống OJT: bạn là người trực đầu tiên thấy lỗi'],
      ['lab', 'Lab: Diagnose a "production" incident from logs and metrics only', 'Lab: Chẩn đoán một sự cố "production" chỉ bằng log và số đo', 'Môi trường mô phỏng không cho attach debugger · Đạt khi: nguyên nhân + bằng chứng + đề xuất sửa + cờ tắt tạm'],
      ['quiz', 'Chapter 10 quiz', 'Kiểm tra Chương 10', '10 câu: điều cấm trên prod · log an toàn · feature flag · rollback'],
    ]],
    ['Chapter 11 — Bug reports, fix write-ups and mini postmortems', 'Chương 11 — Bug report, ghi lại bản sửa và postmortem nhỏ', 'Gỡ lỗi xong mà không ghi lại là gỡ một nửa.', [
      ['bug-report', 'A bug report people can act on', 'Bug report người khác làm được ngay', 'Mẫu trên CT Work/Jira · Severity vs priority · Ảnh, video, HAR, log đã che dữ liệu · Bản tiếng Anh: liên kết khoá Tiếng Anh kỹ thuật khi đi làm'],
      ['ghi-lai-ban-sua', 'Writing up the fix: root cause, change, test that prevents regression', 'Ghi lại bản sửa: nguyên nhân gốc, thay đổi, test chặn tái phát', 'Mô tả PR kiểu "vì sao" chứ không chỉ "cái gì" · Sổ lỗi 5 dòng: triệu chứng, nguyên nhân, cách sửa, ảnh hưởng, bài học · Lab: viết lại 3 PR sửa lỗi mơ hồ'],
      ['postmortem-nho', 'A mini postmortem: timeline, five whys, actions, no blame', 'Postmortem nhỏ: dòng thời gian, 5 Whys, hành động, không đổ lỗi', 'Một trang là đủ cho lỗi nhỏ · 5 Whys và chỗ nó dễ dẫn sai · Hành động phải có người và hạn · Đầy đủ: incident-response ch10'],
      ['lab', 'Lab: Report, fix write-up and postmortem for one bug from Lab 8', 'Lab: Báo cáo, ghi bản sửa và postmortem cho một lỗi ở Lab 8', 'Đạt khi: người khác đọc xong tái hiện được lỗi và hiểu vì sao bản sửa đúng'],
      ['quiz', 'Chapter 11 quiz', 'Kiểm tra Chương 11', '10 câu: thiếu gì trong bug report · severity/priority · 5 Whys · không đổ lỗi'],
    ]],
    ['Chapter 12 — Capstone: hunt 10 planted bugs', 'Chương 12 — Dự án cuối khoá: săn 10 lỗi cài sẵn', 'Một ứng dụng đặt lịch phòng lab (Spring Boot + Node + React + PostgreSQL) với 10 lỗi.', [
      ['de-bai', 'The brief: the app, the 10 bug reports, rules and grading', 'Đề bài: ứng dụng, 10 bug report, luật chơi và cách chấm', 'Mỗi lỗi: nhật ký gỡ lỗi + test chặn tái phát + PR nhỏ · Không được hỏi AI "sửa giúp" — chỉ được hỏi giải thích · Rubric chấm theo phương pháp, không chỉ kết quả'],
      ['loi-1-5', 'Bugs 1–5: Spring NPE, pagination off-by-one, CORS, time zone, N+1', 'Lỗi 1–5: NPE trong Spring, phân trang lệch một, CORS, múi giờ, N+1', 'Mỗi lỗi gợi ý theo 3 tầng (hướng nhìn, công cụ, vùng code) · Kỹ thuật bắt buộc: IntelliJ, DevTools, curl, log SQL'],
      ['loi-6-10', 'Bugs 6–10: double booking race, deadlock, memory leak, stale cache, regression', 'Lỗi 6–10: race đặt trùng, deadlock, rò rỉ bộ nhớ, cache cũ, lỗi hồi quy', 'Kỹ thuật bắt buộc: script tái hiện song song, pg_locks, heap snapshot, kiểm phiên bản đang chạy, git bisect run'],
      ['bao-cao', 'Final report and a postmortem for the hardest bug', 'Báo cáo cuối và postmortem cho lỗi khó nhất', 'Bảng 10 lỗi: thời gian, kỹ thuật, bài học · Postmortem 1 trang · Đưa vào hồ sơ thực tập'],
      ['phong-van', 'Interview questions on debugging (with model answers)', 'Câu hỏi phỏng vấn về gỡ lỗi (kèm gợi ý trả lời)', '"Kể lỗi khó nhất bạn từng sửa" theo STAR · "Lỗi chỉ xảy ra trên production thì làm gì" · "NullPointerException ở dòng này nghĩa là gì" · "Bạn dùng debugger thế nào" · Câu hỏi của trưởng nhóm khi review PR sửa lỗi'],
      ['tong-ket', 'Final quiz and checklist', 'Kiểm tra tổng kết và checklist', '20 câu trộn cả khoá · Checklist gỡ lỗi in ra dán cạnh màn hình'],
    ]],
  ]).map((sec, i) => (DA_SOAN[i] ? ghep(sec, DA_SOAN[i]) : sec)),
});
