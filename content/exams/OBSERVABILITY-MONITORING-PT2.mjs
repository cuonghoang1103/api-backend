/**
 * Observability & Monitoring — Progress Test 2 (chương s05–s08).
 *
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi. Đề GIỮA KỲ,
 * dễ hơn FE một bậc.
 *
 * ┌── MÁY ĐO ────────────────────────────────────────────────────────────────┐
 * │ Node v22.21.0 · darwin-arm64 (macOS 25.6, Apple silicon)                 │
 * │ prom-client                        15.1.3                               │
 * │ @opentelemetry/api                  1.9.1                               │
 * │ @opentelemetry/sdk-trace-node       2.11.0                              │
 * │ @opentelemetry/core                 2.11.0                              │
 * └──────────────────────────────────────────────────────────────────────────┘
 * Thư mục đo nằm NGOÀI kho (`scratchpad/obs-pt/lab`); KHÔNG gói nào được thêm
 * vào `package.json` của dự án.
 *
 * ═══ NHỮNG CHỖ MÁY KHÁC GIÁO TRÌNH — ĐỀ THEO MÁY ═══
 *
 *  1. **Công thức `labels:` của chính bài 5.5 GIẾT `nodejs_version_info`.**
 *     Bài 5.5 dạy hai thứ trong cùng một bài: gắn nhãn chung cho mọi chỉ số
 *     mặc định bằng `labels: { service: 'backend', version: APP_VERSION }`, và
 *     dùng `nodejs_version_info` như một "info metric" mà DỮ LIỆU nằm ở nhãn.
 *     Hai thứ ấy va nhau. Đo thật, ba lượt giống nhau từng byte:
 *
 *       không có labels:
 *         nodejs_version_info{version="v22.21.0",major="22",minor="21",patch="0"} 1
 *       với labels: { service: 'backend', version: 'v1.4.0' }:
 *         nodejs_version_info{version="v1.4.0",major="22",minor="21",patch="0",service="backend"} 1
 *
 *     Nhãn `version` của người dùng ĐÈ lên nhãn `version` của chỉ số. Bản Node
 *     biến mất khỏi đúng cái chỉ số sinh ra để báo bản Node, và manh mối duy
 *     nhất còn lại là `version` mâu thuẫn với `major`/`minor`/`patch`. Câu 1
 *     dùng nguyên văn hai dòng trên.
 *
 *  2. **`nodejs_eventloop_lag_seconds` LUÔN TRỄ ĐÚNG MỘT LƯỢT LẤY MẪU, và
 *     biến mất hẳn ở lượt đầu khi có nhãn.** Đo thật, ba lượt, giống nhau:
 *
 *       không nhãn:  scrape1 = 0 · scrape2 = 0,00256875 · scrape3 = 0,004889042
 *       có nhãn:     scrape1 = VẮNG MẶT · scrape2 = 0,002798042 · scrape3 = 0,007941334
 *
 *     Đọc mã của prom-client thì rõ cơ chế: `collect()` chỉ gọi
 *     `setImmediate(reportEventloopLag, ...)` rồi trả về, nên giá trị được GHI
 *     một tick SAU khi phản hồi đã tuần tự hoá xong. Không nhãn thì Gauge có
 *     sẵn một ô mặc định giá trị 0 nên lượt đầu phục vụ số 0 đó; có nhãn thì
 *     chưa có ô nào nên chuỗi ấy KHÔNG XUẤT HIỆN. Giáo trình không nói chỗ
 *     này; đề FE có ghi nhận rằng chuỗi ấy đọc ra 0 trong khi p99 là 15,2 ms,
 *     còn đây là CƠ CHẾ đằng sau. Câu 2 ra đề theo phép đo trên.
 *
 *  3. **Bộ truyền ngữ cảnh W3C NHẬN version `01`, còn regex của giáo trình thì
 *     KHÔNG.** Bài 3.4 đưa `/^00-.../`. Đo thật với `W3CTraceContextPropagator`
 *     của `@opentelemetry/core` 2.11.0:
 *         00-...-01   NHẬN     (traceFlags 1)
 *         01-...-01   NHẬN     (version chưa biết vẫn phân giải — tương thích tiến)
 *         ...-ff      NHẬN     (traceFlags 255)
 *         chữ HOA     TỪ CHỐI
 *         trace-id toàn 0   TỪ CHỐI
 *         parent-id toàn 0  TỪ CHỐI
 *         31 ký tự hex      TỪ CHỐI
 *     Câu 9 ra đề theo chỗ lệch giữa `01` (nhận) và `ff` (đề FE đã dùng, bị
 *     từ chối vì `ff` là version DÀNH RIÊNG). Đây là điểm MỚI, không lặp lại
 *     phát hiện của đề FE.
 *
 * ═══ NHỮNG CHỖ CHỈ SUY THEO TÀI LIỆU, KHÔNG ĐO ĐƯỢC ═══
 *   • **Sentry (chương 7): KHÔNG đụng tới dịch vụ thật.** Không DSN, không đọc
 *     `.env`, không gửi sự kiện nào đi đâu, không đụng cơ sở dữ liệu. Bảy câu
 *     chương 7 hỏi CƠ CHẾ có tài liệu công khai (cách dựng vân tay từ khung
 *     in-app, `Error.cause`, `beforeSend` trả `null`, source map và release)
 *     cộng với mã CÓ THẬT trong kho này (`src/services/sentry.service.ts`,
 *     `src/middleware/errorHandler.ts`). Không câu nào bịa output của dịch vụ.
 *   • **Alertmanager, Grafana, GlitchTip**: mức tài liệu, không dựng.
 *   • **Chương 8**: số học của `interval × retries` và `stop_grace_period` là
 *     tính tay theo tài liệu Docker Compose, không phải một phép đo trên một
 *     cụm thật. Câu 32 mô phỏng đúng cái số học ấy bằng mã chạy được.
 *   • **Mọi con số nano giây và mọi con số độ trễ tuyệt đối**: KHÔNG đo lại,
 *     và không câu nào trong đề hỏi chúng. Máy đang có agent khác chạy.
 *
 * ═══ PHÂN BỐ CÂU THEO CHƯƠNG (30 câu trắc nghiệm) ═══
 *   Ch. 5  · vòng lặp, bộ nhớ, GC, bể kết nối, bật hết lên ....  8  (q1–q8)
 *   Ch. 6  · span, khởi tạo, lấy mẫu, waterfall, khi nào đáng ..  7  (q9–q15)
 *   Ch. 7  · gom nhóm, PII, release, nối bốn trụ cột ...........  7  (q16–q22)
 *   Ch. 8  · bốn lượt thăm dò, cửa sổ deploy, độ sâu, bên ngoài   8  (q23–q30)
 *   + 2 câu lập trình (5 điểm mỗi câu): q31 chương 6, q32 chương 8.
 *
 * Điểm thô 30 + 10 = 40, khai `totalPoints: 10`.
 *
 * Ba câu ghi "chọn HAI": q7, q15 và q27.
 * Phân bố vị trí đáp án (đếm mọi phần tử của correctIndexes, 33 đáp án trên 30
 * câu vì có ba câu "chọn HAI"): A 8 · B 8 · C 8 · D 9.
 *   node -e "import('./content/exams/OBSERVABILITY-MONITORING-PT2.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>q.kind==='MCQ').forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Kiểm: node scripts/exam-check.mjs content/exams/OBSERVABILITY-MONITORING-PT2.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/OBSERVABILITY-MONITORING-PT2.mjs --apply
 */
import { B, EX, code, c, sim, ptInstructions, mcq, codeQ } from './_lib/observability-exam-kit.mjs';

export default {
  course: { slug: 'observability-monitoring' },
  exams: [
    {
      kind: 'FE',
      code: 'PT2',
      source: 'SAMPLE',
      sortOrder: 2,
      title: B(
        'Progress Test 2 — Chapters 5–8 (Node internals, tracing, errors, health checks)',
        'Kiểm tra tiến độ 2 — Chương 5–8 (bên trong Node, trace, lỗi, kiểm tra sức khoẻ)',
      ),
      description: B(
        'The middle third of the Observability course: the metrics only a Node process can tell you, what a span adds that a log line cannot, the pillar with a name attached, and probes that mean something. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba giữa của khoá Quan trắc: những chỉ số mà chỉ một tiến trình Node mới nói được, thứ mà một span thêm vào so với một dòng log, cái trụ cột có tên người gắn kèm, và những lượt thăm dò có ý nghĩa. 30 câu trắc nghiệm cộng 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(2, '5–8'),
      questions: [
        // ── Chương 5 — chỉ số của riêng Node ─────────────────────────────
        mcq({
          prompt: B(
            'Lesson 5.5 gives two recipes. One attaches a common label set to every default metric; the other reads <code>nodejs_version_info</code> as an "info metric" whose DATA lives in its labels. Real output from prom-client 15.1.3, three runs, byte-identical:' + code(
              '// collectDefaultMetrics({ register })\n' +
              'nodejs_version_info{version="v22.21.0",major="22",minor="21",patch="0"} 1\n' +
              '\n' +
              "// collectDefaultMetrics({ register, labels: { service: 'backend', version: 'v1.4.0' } })\n" +
              'nodejs_version_info{version="v1.4.0",major="22",minor="21",patch="0",service="backend"} 1',
            ) + 'What has the second recipe done?',
            'Bài 5.5 đưa ra hai công thức. Một cái gắn một tập nhãn chung lên mọi chỉ số mặc định; cái kia đọc <code>nodejs_version_info</code> như một "info metric" mà DỮ LIỆU nằm ở các nhãn của nó. Output thật của prom-client 15.1.3, ba lượt giống nhau từng byte:' + code(
              '// collectDefaultMetrics({ register })\n' +
              'nodejs_version_info{version="v22.21.0",major="22",minor="21",patch="0"} 1\n' +
              '\n' +
              "// collectDefaultMetrics({ register, labels: { service: 'backend', version: 'v1.4.0' } })\n" +
              'nodejs_version_info{version="v1.4.0",major="22",minor="21",patch="0",service="backend"} 1',
            ) + 'Công thức thứ hai đã làm gì?',
          ),
          options: [
            B(
              'It attached the common labels cleanly and left the metric intact; <code>version</code> now means the application version across every series, while the Node version stays readable from <code>major</code>, <code>minor</code>, and <code>patch</code>',
              'Nó gắn hai nhãn chung đúng cách và giữ nguyên chỉ số; <code>version</code> giờ biểu thị phiên bản ứng dụng trên mọi chuỗi, còn phiên bản Node vẫn tra được đầy đủ từ ba nhãn <code>major</code>, <code>minor</code> và <code>patch</code>',
            ),
            B(
              'It created a second series under the same metric name, because a different label set always forms a new series; both lines are exported and Prometheus flags a duplicate-sample error on the target health page',
              'Nó tạo thêm một chuỗi thứ hai cho cùng tên chỉ số, vì tập nhãn khác nhau tạo thành chuỗi riêng; cả hai đều được xuất ra và Prometheus báo lỗi trùng mẫu ngay trên trang trạng thái của mục tiêu',
            ),
            B(
              'Your <code>version</code> label overwrote the metric\'s own <code>version</code> label. The metric meant to report the Node runtime now claims <code>v1.4.0</code>, contradicting <code>major="22" minor="21" patch="0"</code>',
              'Nhãn <code>version</code> của bạn đã đè lên nhãn <code>version</code> của chính chỉ số. Chỉ số vốn sinh ra để báo bản Node đang chạy giờ lại ghi <code>v1.4.0</code>, mâu thuẫn với <code>major="22" minor="21" patch="0"</code>',
            ),
            B(
              'It dropped <code>nodejs_version_info</code> and substituted a generic build-info metric, because prom-client refuses to export default series whose label names collide with user-defined labels',
              'Nó âm thầm bỏ <code>nodejs_version_info</code> và thay bằng một chuỗi build-info chung, vì prom-client từ chối xuất chỉ số mặc định khi tên nhãn bị trùng với tập nhãn người dùng truyền vào',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The user label <code>version</code> overwrites the metric\'s own <code>version</code> label, so any query joining on <code>version</code> to break down graphs by Node runtime silently returns the app version instead. The info-metric pattern is genuinely useful — a gauge whose value is always 1 and whose data is in the labels lets you join deployment facts onto a performance graph — but label names share a single namespace between the library and your app. After adding common labels, scrape once and read the output, and prefix your own labels (<code>app_version</code>, <code>service_name</code>) to avoid collisions.',
            'Nhãn <code>version</code> của người dùng đè lên nhãn <code>version</code> của chính chỉ số, nên mọi truy vấn nối theo <code>version</code> để tách đồ thị theo bản Node sẽ âm thầm trả về phiên bản ứng dụng. Khuôn "info metric" thật sự hữu ích — một gauge luôn có giá trị 1 với dữ liệu nằm ở nhãn cho phép nối thông tin triển khai vào đồ thị hiệu năng — nhưng tên nhãn là không gian tên dùng chung giữa thư viện và bạn. Sau khi thêm tập nhãn chung, hãy scrape một lần để đọc trực tiếp output, và đặt tiền tố cho nhãn của mình (<code>app_version</code>, <code>service_name</code>) để tránh va chạm.',
          ),
        }),

        mcq({
          prompt: B(
            'Real measurement on prom-client 15.1.3, three runs, byte-identical. Three consecutive scrapes of the same registry, looking only at <code>nodejs_eventloop_lag_seconds</code>:' + code(
              'no labels:                  scrape1  0\n' +
              '                            scrape2  0.00256875\n' +
              '                            scrape3  0.004889042\n' +
              '\n' +
              "labels: { service: 'backend' }   scrape1  ABSENT\n" +
              '                                scrape2  0.002798042\n' +
              '                                scrape3  0.007941334',
            ) + 'Reading prom-client\'s source, <code>collect()</code> schedules <code>setImmediate(reportEventloopLag, ...)</code> and returns. What does that mean for the series?',
            'Đo thật trên prom-client 15.1.3, ba lượt giống nhau từng byte. Ba lượt lấy mẫu liên tiếp trên cùng một registry, chỉ nhìn <code>nodejs_eventloop_lag_seconds</code>:' + code(
              'không nhãn:                 scrape1  0\n' +
              '                            scrape2  0.00256875\n' +
              '                            scrape3  0.004889042\n' +
              '\n' +
              "labels: { service: 'backend' }   scrape1  VẮNG MẶT\n" +
              '                                scrape2  0.002798042\n' +
              '                                scrape3  0.007941334',
            ) + 'Đọc mã nguồn prom-client thì <code>collect()</code> chỉ xếp lịch <code>setImmediate(reportEventloopLag, ...)</code> rồi trả về. Điều đó có nghĩa gì với cái chuỗi này?',
          ),
          options: [
            B(
              'The value is written one tick after the scrape response is already serialized, so this series is always one scrape stale — scrape 1 serves the Gauge\'s initial 0, or omits the series entirely when labels exist and no entry has been written yet',
              'Giá trị được ghi một tick sau khi phản hồi lấy mẫu đã tuần tự hóa xong, nên chuỗi này luôn trễ đúng một lượt — lượt đầu trả về số 0 khởi tạo của Gauge, hoặc vắng mặt hẳn khi có nhãn mà chưa ô nào kịp được ghi',
            ),
            B(
              'The value is sampled asynchronously so measuring the loop does not block it; scrape 1 is empty because <code>setImmediate</code> has not fired yet, but from scrape 2 onward each reading reflects the current scrape with no staleness',
              'Giá trị được lấy mẫu bất đồng bộ để việc đo không tự chặn vòng lặp; lượt đầu bị rỗng vì <code>setImmediate</code> chưa chạy kịp, nhưng từ lượt thứ hai trở đi mỗi số đọc đều là hiện thời và không còn bị trễ',
            ),
            B(
              'The missing first scrape is a bug in prom-client 15.1.3 affecting only labeled registries; calling <code>register.metrics()</code> once at startup and discarding the output makes both variants emit current values immediately',
              'Lượt đầu bị vắng là một lỗi của prom-client 15.1.3 chỉ gặp ở registry có nhãn; gọi <code>register.metrics()</code> một lần lúc khởi động rồi bỏ kết quả sẽ làm cả hai biến thể trả số liệu hiện thời ngay từ đầu',
            ),
            B(
              'The series measures the scheduling overhead of <code>setImmediate</code> itself rather than real event-loop lag, so its readings are unrelated to loop congestion and only the seven suffixed series measure actual lag',
              'Chuỗi này chỉ đo độ trễ xếp lịch của chính <code>setImmediate</code> chứ không phải độ trễ vòng lặp sự kiện, nên số liệu không phản ánh tình trạng nghẽn vòng lặp mà chỉ bảy chuỗi có hậu tố mới đo độ trễ thật',
            ),
          ],
          correct: 0,
          explanation: EX(
            'With a 15-second scrape interval, the unsuffixed series always describes the loop fifteen seconds earlier. Two practical consequences follow. First, prefer the seven suffixed variants (<code>_min_</code>, <code>_max_</code>, <code>_mean_</code>, <code>_stddev_</code>, <code>_p50_</code>, <code>_p90_</code>, <code>_p99_</code>), which are read synchronously from a <code>monitorEventLoopDelay</code> histogram inside <code>collect()</code> and are therefore current. Second, a series that is absent on the first scrape and appears afterward is not missing data — it simply had not been written yet when the first response was serialized.',
            'Với chu kỳ scrape 15 giây, chuỗi không hậu tố luôn mô tả vòng lặp của 15 giây trước. Có hai hệ quả thực tế. Một là nên ưu tiên bảy chuỗi có hậu tố (<code>_min_</code>, <code>_max_</code>, <code>_mean_</code>, <code>_stddev_</code>, <code>_p50_</code>, <code>_p90_</code>, <code>_p99_</code>), vì chúng được đọc đồng bộ từ histogram <code>monitorEventLoopDelay</code> ngay trong <code>collect()</code> nên luôn là số hiện thời. Hai là một chuỗi vắng ở lượt đầu rồi mới hiện về sau không phải mất dữ liệu — nó chỉ chưa kịp được ghi lúc phản hồi đầu tiên được tuần tự hóa.',
          ),
        }),

        mcq({
          prompt: B(
            'Which of these adds to event-loop lag, and which does not?' + code(
              'A  JSON.parse of a 5 MB AI response body\n' +
              'B  await prisma.note.findMany() against a slow Postgres\n' +
              'C  bcrypt.hashSync on the login path\n' +
              'D  await fetch() to the LLM gateway that takes 30 seconds',
            ),
            'Cái nào trong số này làm tăng độ trễ vòng lặp sự kiện, và cái nào không?' + code(
              'A  JSON.parse một thân phản hồi AI 5 MB\n' +
              'B  await prisma.note.findMany() trên một Postgres chậm\n' +
              'C  bcrypt.hashSync trên đường đăng nhập\n' +
              'D  await fetch() tới cổng LLM mất 30 giây',
            ),
          ),
          options: [
            B(
              'A and C add lag; B and D do not. Synchronous work on the main thread — parsing, sync crypto, regex backtracking, or <code>readFileSync</code> — blocks the loop, while async I/O yields until the response arrives',
              'A và C làm tăng độ trễ; B và D thì không. Tác vụ đồng bộ trên luồng chính — phân giải JSON, mã hóa đồng bộ, regex quay lui hay <code>readFileSync</code> — mới chặn vòng lặp, còn I/O bất đồng bộ nhường luồng khi chờ',
            ),
            B(
              'All four add lag, because each holds an active request open and keeps the loop from advancing past a pending continuation; the only difference is magnitude, with the 30-second fetch adding by far the most lag',
              'Cả bốn đều làm tăng độ trễ, vì cái nào cũng giữ một request đang mở và ngăn vòng lặp bước qua phần tiếp nối đang chờ; khác biệt chỉ ở mức độ, với lời gọi fetch 30 giây góp phần lớn nhất',
            ),
            B(
              'Only C adds lag. Because <code>JSON.parse</code> is implemented in C++ inside V8, Node offloads large payloads to the libuv thread pool automatically, whereas a synchronous bcrypt call still locks the main thread',
              'Chỉ C làm tăng độ trễ. Vì <code>JSON.parse</code> được viết bằng C++ trong V8 nên Node tự đẩy payload lớn sang bể luồng libuv, còn phép băm bcrypt đồng bộ vẫn khóa cứng luồng chính',
            ),
            B(
              'B and D add lag; A and C do not. Event-loop lag measures how long pending I/O completions wait in the queue before running, so slow network calls drive it up while synchronous work finishes before the next timer fires',
              'B và D làm tăng độ trễ; A và C thì không. Độ trễ vòng lặp đo thời gian các tác vụ I/O hoàn tất phải đợi trong hàng đợi trước khi chạy, nên gọi mạng chậm làm nó tăng còn việc đồng bộ xong trước timer kế tiếp',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Anything executed synchronously on the single event-loop thread — whether JS CPU work (<code>JSON.parse</code>, catastrophic regex backtracking, large sorts), synchronous native bindings (<code>bcrypt.hashSync</code>), or blocking synchronous I/O (<code>readFileSync</code>) — freezes the loop until it returns. Async I/O like Postgres queries or HTTP <code>fetch()</code> yields the thread, so a slow database raises request latency without moving event-loop lag at all. That is why lag is such a sharp saturation signal: it moves for problems inside your Node process, while outbound duration histograms catch slow dependencies like D.',
            'Bất cứ thứ gì chạy đồng bộ trên luồng chính của vòng lặp sự kiện — dù là việc CPU trong JS (<code>JSON.parse</code>, regex quay lui thảm họa, sắp xếp mảng lớn), mã native đồng bộ (<code>bcrypt.hashSync</code>), hay I/O đồng bộ chặn luồng (<code>readFileSync</code>) — đều giữ chặt vòng lặp cho tới khi xong. I/O bất đồng bộ như truy vấn Postgres hay gọi <code>fetch()</code> nhường luồng lại ngay, nên cơ sở dữ liệu chậm làm tăng độ trễ request mà không hề làm nhúc nhích độ trễ vòng lặp. Vì vậy độ trễ vòng lặp là tín hiệu bão hòa rất sắc nét: nó chỉ nhúc nhích với vấn đề nằm trong tiến trình Node, còn gọi ra ngoài chậm như D thì cần histogram thời lượng outbound.',
          ),
        }),

        mcq({
          prompt: B(
            'You expose event-loop lag yourself with a Gauge whose <code>collect()</code> reads a <code>monitorEventLoopDelay</code> histogram. A colleague removes the <code>h.reset()</code> at the end of the callback, calling it "one less side effect". What happens to the metric over the next week?',
            'Bạn tự phơi độ trễ vòng lặp bằng một Gauge mà <code>collect()</code> của nó đọc một histogram <code>monitorEventLoopDelay</code>. Một đồng nghiệp bỏ dòng <code>h.reset()</code> ở cuối callback, gọi đó là "bớt được một tác dụng phụ". Chỉ số ấy sẽ ra sao trong tuần tới?',
          ),
          options: [
            B(
              'Values stay accurate, but memory climbs steadily: the histogram stores every raw timestamp it has ever recorded, so a week of samples at default resolution grows to tens of megabytes and triggers an OOM kill',
              'Giá trị vẫn đúng, nhưng bộ nhớ tăng đều: histogram lưu lại từng mốc thời gian gốc nó từng đo, nên một tuần mẫu ở độ phân giải mặc định phình tới hàng chục megabyte và cuối cùng gây chết vì hết bộ nhớ',
            ),
            B(
              'The histogram accumulates from process start: <code>max</code> freezes as a permanent high-water mark, and <code>p99</code> grows sluggish as days of history dilute new spikes and stop reflecting the present',
              'Histogram tích lũy từ lúc khởi động: <code>max</code> kẹt mãi ở đỉnh cao nhất, còn <code>p99</code> ngày càng trơ vì nhiều ngày lịch sử làm loãng các cú vọt mới, không còn phản ánh hiện tại',
            ),
            B(
              'The gauge drops to zero after the first scrape, because <code>percentile()</code> drains the internal buckets when read and <code>reset()</code> is what re-arms the histogram to collect samples for the next interval',
              'Gauge tụt về 0 sau lượt lấy mẫu đầu tiên, vì <code>percentile()</code> rút cạn các bucket nội bộ mỗi khi đọc và <code>reset()</code> chính là lệnh kích hoạt lại histogram cho chu kỳ đo kế tiếp',
            ),
            B(
              'Nothing changes as long as the scrape interval is shorter than the internal window: <code>monitorEventLoopDelay</code> maintains a sliding window derived from <code>resolution</code>, and <code>reset()</code> only clears it early',
              'Không có gì thay đổi miễn chu kỳ lấy mẫu ngắn hơn cửa sổ nội bộ: <code>monitorEventLoopDelay</code> vốn tự giữ một cửa sổ trượt dựa theo <code>resolution</code>, còn <code>reset()</code> chỉ xóa sớm hơn một chút',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A percentile is only meaningful together with the window it covers. <code>monitorEventLoopDelay</code> uses a fixed-size HDR histogram (so memory does not grow), and without <code>reset()</code> the window is "since process start". Over days, <code>max</code> becomes a permanent high-water mark, while <code>p99</code> gets buried under millions of quiet samples so a brand-new 1-minute spike barely moves it (and conversely, a long early outage lingers far longer than the scrape window). State what window a scrape-time metric represents, and make sure the code enforces it.',
            'Một phân vị chỉ có ý nghĩa khi gắn với cửa sổ thời gian mà nó đại diện. <code>monitorEventLoopDelay</code> dùng HDR histogram kích thước cố định (nên không phình bộ nhớ), và khi bỏ <code>reset()</code> thì cửa sổ trở thành "từ lúc tiến trình khởi động". Qua nhiều ngày, <code>max</code> kẹt thành vạch đỉnh vĩnh viễn, còn <code>p99</code> bị hàng triệu mẫu yên tĩnh làm loãng nên một cú vọt mới kéo dài một phút gần như không làm nó nhúc nhích (ngược lại, một đợt nghẽn kéo dài ban đầu cũng ám ảnh lâu hơn nhiều so với chu kỳ scrape). Luôn xác định rõ cửa sổ thời gian của chỉ số và để mã thực thi đúng cửa sổ đó.',
          ),
        }),

        mcq({
          prompt: B(
            'A container is limited to 512 MB. The process is OOM-killed regularly, and every time it dies <code>nodejs_heap_size_used_bytes</code> reads around 300 MB — comfortably under the limit. What is going on?',
            'Một container bị giới hạn 512 MB. Tiến trình bị giết vì hết bộ nhớ đều đặn, và mỗi lần nó chết thì <code>nodejs_heap_size_used_bytes</code> đọc ra khoảng 300 MB — thoải mái dưới giới hạn. Chuyện gì đang xảy ra?',
          ),
          options: [
            B(
              '<code>nodejs_heap_size_used_bytes</code> only reports V8\'s young generation while old-space objects appear solely in <code>nodejs_heap_size_total_bytes</code>; alerting on the sum of heap total and external memory gives the exact container footprint',
              '<code>nodejs_heap_size_used_bytes</code> chỉ báo vùng thế hệ trẻ của V8 còn đối tượng vùng cũ chỉ nằm trong <code>nodejs_heap_size_total_bytes</code>; cảnh báo theo tổng heap total cộng external mới ra đúng mức bộ nhớ container',
            ),
            B(
              'The container limit is enforced on virtual address space rather than resident memory, so reserving pages without touching them triggers an OOM kill; disabling host overcommit stops it',
              'Giới hạn container áp lên bộ nhớ ảo thay vì bộ nhớ thường trú, nên đặt chỗ trước chưa dùng vẫn bị giết; tắt overcommit trên máy chủ Linux là hết',
            ),
            B(
              'The OOM killer watches total container memory (RSS), not just live JS objects in <code>heapUsed</code>. Unused heap pages, Buffers, native code, and stacks push RSS past 512 MB — alert on RSS and cap <code>--max-old-space-size</code>',
              'OOM killer tính theo tổng bộ nhớ container (RSS), không chỉ đối tượng JS trong <code>heapUsed</code>. Heap chưa dùng, Buffer, mã native và stack đẩy RSS vượt 512 MB — hãy cảnh báo RSS và hạ <code>--max-old-space-size</code>',
            ),
            B(
              'The heap gauge is read only at scrape time, so a transient allocation spike between scrapes goes unseen and 300 MB is just the last quiet sample; shortening the Prometheus scrape interval to one second fixes the blind spot',
              'Gauge heap chỉ đọc lúc lấy mẫu, nên cú vọt cấp phát ngắn giữa hai lượt scrape bị bỏ sót và mức 300 MB chỉ là mẫu yên tĩnh cuối cùng; rút chu kỳ scrape của Prometheus xuống một giây là bắt được đỉnh thật',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Node 22 does read cgroup memory limits via libuv, but the gap between 300 MB of <code>heapUsed</code> and a 512 MB OOM kill is everything outside live JS objects: reserved-but-unused V8 heap pages, <code>Buffer</code>/<code>ArrayBuffer</code> external memory, native C++ allocations (such as Prisma or image libraries), compiled code, and thread stacks. That is why the only memory alert tied directly to an OOM kill is <code>rss / container_memory_limit &gt; 0.85</code>, and why setting <code>NODE_OPTIONS=--max-old-space-size=...</code> comfortably below the container limit (leaving headroom for non-heap memory) helps V8 collect before RSS crosses 512 MB. Two weak alerts to avoid: "RSS rose since yesterday" (V8 rarely returns freed pages to the OS right away) and "heapUsed above a fixed MB" without knowing the container and heap limits.',
            'Node 22 có đọc giới hạn bộ nhớ cgroup qua libuv, nhưng khoảng chênh giữa 300 MB <code>heapUsed</code> và cú giết OOM ở 512 MB là toàn bộ phần nằm ngoài đối tượng JS đang sống: các trang heap V8 đã cấp nhưng chưa dùng, bộ nhớ ngoài (<code>Buffer</code>/<code>ArrayBuffer</code>), cấp phát C++ native (như Prisma hay thư viện xử lý ảnh), mã đã biên dịch và ngăn xếp luồng. Vì vậy cảnh báo bộ nhớ duy nhất gắn trực tiếp với nguy cơ OOM là <code>rss / giới_hạn_container &gt; 0,85</code>, và việc đặt <code>NODE_OPTIONS=--max-old-space-size=...</code> thấp hơn giới hạn container một khoảng đủ rộng giúp V8 thu gom rác trước khi RSS chạm 512 MB. Hai kiểu cảnh báo nên tránh là "RSS tăng so với hôm qua" (V8 hiếm khi trả ngay các trang đã giải phóng lại cho hệ điều hành) và "heapUsed vượt một số MB cố định" mà không đối chiếu với giới hạn container.',
          ),
        }),

        mcq({
          prompt: B(
            'You are shown four <code>heapUsed</code> graphs over six hours. Which one is the JavaScript leak signature, and what is the most common cause in a codebase this size?',
            'Bạn được xem bốn đồ thị <code>heapUsed</code> trong sáu tiếng. Cái nào là dấu hiệu của một rò rỉ JavaScript, và nguyên nhân phổ biến nhất trong một kho mã cỡ này là gì?',
          ),
          options: [
            B(
              'A line that climbs steadily and never drops. Because GC reclaims dead objects, a healthy graph must dip regularly; a monotonic climb means GC has stopped running, usually caused by an event listener added per request',
              'Một đường đi lên đều và không bao giờ hạ. Vì GC luôn thu hồi đối tượng chết nên đồ thị khỏe phải có nhịp tụt; đường tăng đơn điệu nghĩa là GC đã ngừng chạy, thường do listener gắn theo từng request không được gỡ',
            ),
            B(
              'A sawtooth whose peaks climb higher while its troughs stay flat. Since the OOM killer triggers on the peak value, rising peaks with a flat baseline are the real leak pattern, typically caused by occasional oversized requests',
              'Một hình răng cưa có các đỉnh cao dần trong khi đáy vẫn phẳng. Vì OOM killer kích hoạt theo đỉnh cao nhất nên đỉnh dâng với đáy phẳng mới là dấu hiệu rò rỉ thật, thường do thỉnh thoảng có request cấp phát quá lớn',
            ),
            B(
              'A flat line stuck at a high level. When memory stops oscillating, every allocation is being retained; the absence of a sawtooth is itself the leak signature',
              'Một đường phẳng kẹt ở mức cao. Khi bộ nhớ ngừng dao động nghĩa là mọi đối tượng mới đều bị giữ lại; việc vắng hình răng cưa mới là dấu hiệu rò rỉ',
            ),
            B(
              'A sawtooth whose troughs climb over hours. The teeth are normal GC working; a rising trough means the live set surviving every collection is growing — most often an unbounded module-level <code>Map</code> used as a cache',
              'Hình răng cưa mà các đáy tăng dần qua nhiều giờ. Răng cưa là GC bình thường; đáy dâng nghĩa là phần sống sót sau mọi lượt thu gom cứ phình ra — thường do <code>Map</code> cấp module làm cache không chặn',
            ),
          ],
          correct: 3,
          explanation: EX(
            'An unbounded module-level <code>Map</code> grows with distinct users or keys and grows fastest under load, yet survives code review because nothing looks broken — nobody forgot to free anything. Every module-level <code>Map</code>, <code>Set</code>, or array written to per request needs an explicit eviction policy where it is declared: an LRU size cap, a TTL, or a comment explaining why the key space is bounded. Meanwhile, a steadily rising RSS line that rarely drops is normal because V8 tends to hold onto freed OS pages.',
            'Một <code>Map</code> ở phạm vi module không có cơ chế đuổi sẽ phình theo số người dùng hoặc số khóa riêng biệt và phình nhanh nhất khi tải cao, nhưng rất dễ lọt qua review vì không ai quên giải phóng gì cả. Mọi <code>Map</code>, <code>Set</code> hay mảng cấp module mà request ghi vào đều cần chính sách đuổi nêu rõ ngay tại chỗ khai báo: giới hạn LRU, TTL, hoặc chú thích giải thích vì sao tập khóa bị chặn. Còn đường RSS đi lên ít khi tụt xuống lại là bình thường vì V8 thường giữ các trang đã giải phóng thay vì trả ngay cho hệ điều hành.',
          ),
        }),

        mcq({
          prompt: B(
            'Your pool gauge reports three numbers: <code>busy</code>, <code>idle</code> and <code>waiting</code>. Choose the TWO correct readings. (choose TWO)',
            'Cái gauge bể kết nối của bạn báo ba con số: <code>busy</code>, <code>idle</code> và <code>waiting</code>. Chọn HAI cách đọc ĐÚNG. (chọn HAI)',
          ),
          options: [
            B(
              '<code>busy</code> at the pool size with <code>waiting</code> at zero means you are exactly at capacity: fine right now, no headroom for a spike',
              '<code>busy</code> bằng kích thước bể và <code>waiting</code> bằng 0 nghĩa là bạn đang ở đúng giới hạn công suất: bây giờ thì ổn, nhưng không còn chỗ trống cho một cú vọt',
            ),
            B(
              '<code>busy</code> at the pool size with <code>waiting</code> above zero means requests are queueing for connections — the pool is exhausted, either because it is undersized for the concurrency or because slow queries hold connections too long',
              '<code>busy</code> bằng kích thước bể và <code>waiting</code> lớn hơn 0 nghĩa là các request đang phải xếp hàng chờ kết nối — bể đã cạn, vì kích thước bể quá nhỏ so với mức đồng thời hoặc vì truy vấn chậm giữ kết nối quá lâu',
            ),
            B(
              '<code>busy</code> at the pool size is by itself enough to diagnose pool exhaustion, since a full pool and a queue are the same condition observed at two moments',
              'Riêng <code>busy</code> bằng kích thước bể đã đủ để chẩn đoán bể bị vắt kiệt, vì một cái bể đầy và một cái hàng đợi là cùng một trạng thái quan sát ở hai thời điểm',
            ),
            B(
              '<code>waiting</code> above zero with <code>busy</code> low means the pool is fragmented and should be drained and rebuilt, which the client does automatically on the next reconnect',
              '<code>waiting</code> lớn hơn 0 trong khi <code>busy</code> thấp nghĩa là bể bị phân mảnh và nên xả rồi dựng lại, việc mà client tự làm ở lần kết nối lại kế tiếp',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            '<code>waiting</code> is the metric, and it is the one nothing else can substitute for: <code>busy</code> alone cannot distinguish "perfectly utilised" from "everyone is queueing", which is exactly the distinction that separates a two-hour investigation from a glance. The third reading in the set is the one that decides where to look next — <code>busy</code> low, <code>waiting</code> zero and query duration high means the DATABASE is slow, so <code>pg_stat_statements</code> is the right next stop. And note the sizing trap: Prisma\'s default pool is <code>num_cpus × 2 + 1</code> computed from the HOST\'s core count, not the container\'s allocation, so it changes silently when you move to a bigger VPS.',
            '<code>waiting</code> mới là cái chỉ số, và nó là cái không gì thay thế được: riêng <code>busy</code> không phân biệt nổi "được tận dụng hoàn hảo" với "ai cũng đang xếp hàng", mà đúng cái phân biệt ấy là ranh giới giữa một cuộc điều tra hai tiếng và một cái liếc mắt. Cách đọc thứ ba trong bộ ba là cái quyết định đi tìm ở đâu tiếp — <code>busy</code> thấp, <code>waiting</code> bằng 0 và thời lượng truy vấn cao thì CƠ SỞ DỮ LIỆU mới chậm, nên <code>pg_stat_statements</code> là điểm dừng đúng tiếp theo. Và để ý cái bẫy về kích thước: bể mặc định của Prisma là <code>num_cpus × 2 + 1</code> tính theo số nhân của MÁY CHỦ chứ không theo phần CPU cấp cho container, nên nó đổi âm thầm khi bạn chuyển sang một VPS lớn hơn.',
          ),
        }),

        mcq({
          prompt: B(
            'Calling <code>collectDefaultMetrics()</code> a second time on the same registry throws — measured: ' + c('Error: A metric with the name process_cpu_user_seconds_total has already been registered.') + ' It happens easily: a module imported by both the app and a test, or a hot-reloader re-evaluating a file. Someone fixes it with <code>register.clear()</code> before the call. What did they just build?',
            'Gọi <code>collectDefaultMetrics()</code> lần thứ hai trên cùng một registry thì ném lỗi — đo thật: ' + c('Error: A metric with the name process_cpu_user_seconds_total has already been registered.') + ' Chuyện này xảy ra rất dễ: một module bị import bởi cả ứng dụng lẫn một bài kiểm thử, hoặc một bộ nạp nóng đánh giá lại một file. Có người "sửa" bằng cách gọi <code>register.clear()</code> trước lời gọi. Họ vừa dựng ra cái gì?',
          ),
          options: [
            B(
              'A valid fix with one caveat: <code>clear()</code> drops metric definitions while preserving counter totals in the sample store, so counts keep climbing and only label metadata gets rebuilt',
              'Một cách sửa hợp lệ kèm một lưu ý: <code>clear()</code> gỡ định nghĩa chỉ số nhưng vẫn giữ giá trị tích lũy trong kho mẫu, nên counter chạy tiếp từ số cũ và chỉ siêu dữ liệu nhãn được dựng lại',
            ),
            B(
              'A silent wipe of every previously registered metric: custom app counters and histograms vanish from <code>/metrics</code> while only default metrics are re-added. Guard the call once or check <code>getSingleMetric()</code> and skip',
              'Một cú xóa sạch âm thầm mọi chỉ số đã đăng ký trước đó: counter và histogram riêng của ứng dụng biến mất khỏi <code>/metrics</code>, chỉ còn chỉ số mặc định được tạo lại. Hãy chặn gọi lặp hoặc kiểm <code>getSingleMetric()</code> rồi bỏ qua',
            ),
            B(
              'A crash on every subsequent Prometheus scrape: <code>clear()</code> removes metric names from the lookup table while leaving collectors attached, so <code>register.metrics()</code> throws an unregistered-metric error until the process restarts',
              'Một cú sập ở mọi lượt Prometheus lấy mẫu sau đó: <code>clear()</code> xóa tên chỉ số khỏi bảng tra cứu nhưng giữ nguyên các bộ thu thập, nên <code>register.metrics()</code> sẽ ném lỗi chỉ-số-chưa-đăng-ký cho tới khi khởi động lại tiến trình',
            ),
            B(
              'A duplicate-series error on scrape: after <code>clear()</code>, prom-client exports both the old and newly registered metric lines in the same response, so Prometheus rejects the entire scrape and marks every target series stale',
              'Một lỗi trùng chuỗi lúc lấy mẫu: sau <code>clear()</code>, prom-client xuất cả bộ dòng chỉ số cũ lẫn mới trong cùng một phản hồi, khiến Prometheus từ chối toàn bộ lượt scrape và đánh dấu cũ mọi chuỗi của mục tiêu',
            ),
          ],
          correct: 1,
          explanation: EX(
            '<code>register.clear()</code> empties the registry\'s internal metric map rather than resetting counters to zero. Your custom <code>Counter</code> and <code>Histogram</code> objects still hold their values in JS memory, but they are detached from the registry and vanish from <code>/metrics</code> — leaving dashboards blank and error-rate alerts silent while only the newly recreated default metrics are exported (and repeated <code>collectDefaultMetrics()</code> calls also leak extra GC observers and event-loop histograms). A loud throw at startup costs a minute; wiping your registry hides the loss of your telemetry. Guard the registration once or check <code>register.getSingleMetric(...)</code> and skip.',
            '<code>register.clear()</code> xóa rỗng bảng ánh xạ chỉ số bên trong registry chứ không đặt counter về 0. Các đối tượng <code>Counter</code> và <code>Histogram</code> tự khai báo vẫn giữ giá trị trong bộ nhớ JS nhưng bị tách khỏi registry và biến mất hẳn khỏi <code>/metrics</code> — khiến bảng theo dõi trống trơn và cảnh báo tắt ngấm, chỉ còn các chỉ số mặc định mới tạo lại được xuất ra (chưa kể gọi lặp <code>collectDefaultMetrics()</code> còn tạo thêm các observer GC và histogram không được hủy). Ném lỗi lúc khởi động thì ồn ào nhưng sửa mất một phút; xóa registry thì âm thầm làm mất bằng chứng quan trắc. Hãy chỉ gọi một lần hoặc kiểm <code>register.getSingleMetric(...)</code> rồi bỏ qua.',
          ),
        }),
        // ── Chương 6 — trace ─────────────────────────────────────────────
        mcq({
          prompt: B(
            'Real extraction test against <code>W3CTraceContextPropagator</code> (@opentelemetry/core 2.11.0). Two inbound headers that differ only in the VERSION field:' + code(
              'A  01-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01   -> ACCEPTED\n' +
              'B  ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01   -> REJECTED',
            ) + 'Lesson 3.4 validates the header with <code>/^00-.../</code>, which rejects both. Why does the library treat them differently?',
            'Phép kiểm rút ngữ cảnh thật với <code>W3CTraceContextPropagator</code> (@opentelemetry/core 2.11.0). Hai header gửi tới chỉ khác nhau ở trường VERSION:' + code(
              'A  01-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01   -> NHẬN\n' +
              'B  ff-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01   -> TỪ CHỐI',
            ) + 'Bài 3.4 kiểm header bằng <code>/^00-.../</code>, tức là từ chối cả hai. Vì sao thư viện lại xử hai cái khác nhau?',
          ),
          options: [
            B(
              'Because <code>01</code> is the current W3C version and <code>00</code> is deprecated, so the propagator accepts the newer format while the lesson regex is simply outdated; updating it to <code>/^0[01]-/</code> makes the regex match the library',
              'Vì <code>01</code> là phiên bản W3C hiện hành còn <code>00</code> đã lỗi thời, nên bộ truyền ngữ cảnh nhận khuôn mới hơn còn regex bài học chỉ bị cũ; sửa nó thành <code>/^0[01]-/</code> là khớp hoàn toàn với hành vi của thư viện',
            ),
            B(
              'Because the parser checks the version numerically against an internal allowlist capped at <code>0x7f</code>, so <code>01</code> fits within the signed-byte range while <code>ff</code> overflows it — an implementation quirk rather than a spec rule',
              'Vì bộ phân giải kiểm tra version theo giá trị số trong ngưỡng byte có dấu tối đa <code>0x7f</code>, nên <code>01</code> lọt vào dải cho phép còn <code>ff</code> bị tràn — đây là chi tiết cài đặt riêng chứ không phải quy định của đặc tả',
            ),
            B(
              'Because <code>ff</code> uses only hex letters while <code>01</code> uses digits, and the propagator applies a stricter digit-only rule to the version prefix than to the trace-id and parent-id fields for backwards compatibility',
              'Vì <code>ff</code> chỉ gồm chữ cái hex còn <code>01</code> gồm chữ số, và bộ truyền ngữ cảnh áp luật chỉ nhận chữ số cho trường version nghiêm ngặt hơn so với trường trace-id và parent-id để giữ tương thích ngược',
            ),
            B(
              'Because the W3C spec requires forward compatibility: unknown versions like <code>01</code> must still be parsed using known fields, whereas <code>ff</code> is explicitly reserved as invalid. Hand-written regexes test your reading of a spec, not the spec itself',
              'Vì đặc tả W3C đòi hỏi tương thích tiến: version chưa biết như <code>01</code> vẫn phải phân giải theo các trường đã hiểu, còn <code>ff</code> là giá trị dành riêng bị cấm hẳn. Tự viết regex chỉ kiểm tra cách bạn hiểu chuẩn, không phải bản thân cái chuẩn',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The rigidity of W3C Trace Context is what makes it work across a Go proxy, a Java service, and Cloudflare\'s edge without configuration — but rigid does not mean rejecting every unfamiliar version. Forward compatibility is an explicit requirement, and <code>ff</code> is the single reserved invalid sentinel. Hand-written validation diverges in both directions: the same naive regex that wrongly rejects <code>01</code> also wrongly accepts an all-zero trace-id that the real propagator rejects.',
            'Sự chặt chẽ của chuẩn W3C Trace Context giúp nó chạy xuyên qua proxy Go, dịch vụ Java và biên Cloudflare mà không cần cấu hình — nhưng chặt chẽ không đồng nghĩa với việc từ chối mọi version lạ. Tương thích tiến là yêu cầu tường minh, còn <code>ff</code> là giá trị dành riêng duy nhất bị cấm. Phép kiểm tự viết thường lệch theo cả hai chiều: đúng đoạn regex từ chối nhầm <code>01</code> ấy lại chấp nhận nhầm một trace-id toàn số 0 mà bộ truyền ngữ cảnh thật từ chối.',
          ),
        }),

        mcq({
          prompt: B(
            'Your <code>BatchSpanProcessor</code> is at its defaults: <code>maxQueueSize</code> 2048, flush every 5 seconds, batch 512. During a traffic spike, or while the collector is down, what happens to spans that do not fit?',
            'Bộ <code>BatchSpanProcessor</code> của bạn đang để mặc định: <code>maxQueueSize</code> 2048, xả mỗi 5 giây, mỗi lô 512. Trong một cú vọt lưu lượng, hoặc lúc bộ thu gom đang chết, thì các span không lọt vào hàng đợi bị làm sao?',
          ),
          options: [
            B(
              'They apply back-pressure and block the calling request until the queue drains, guaranteeing lossless tracing with latency bounded by the 5-second flush',
              'Chúng tạo áp lực ngược và chặn request gọi tới khi hàng đợi vơi bớt, bảo đảm không mất span nào với độ trễ bị chặn bởi chu kỳ xả 5 giây',
            ),
            B(
              'They spill over into a local buffer file on disk and are replayed once the collector comes back online, which is why the exporter includes a timeout option and why disk capacity is the main operational risk',
              'Chúng được xả tạm ra một file đệm trên đĩa rồi gửi lại khi bộ thu gom sống lại, đó là lý do bộ xuất có cấu hình thời gian chờ và dung lượng đĩa mới là rủi ro vận hành chính trên VPS nhỏ',
            ),
            B(
              'They are dropped in the SDK without throwing or slowing requests (only logging if the SDK diagnostic logger is enabled), so your real kept rate falls silently below your configured sampling rate',
              'Chúng bị vứt ngay ở SDK không ném lỗi hay làm chậm request (chỉ ghi cảnh báo nếu bật diag logger), nên tỉ lệ giữ trace thực tế âm thầm tụt dưới mức lấy mẫu đã đặt',
            ),
            B(
              'They trigger an immediate out-of-band export batch that bypasses the 5-second timer, turning traffic spikes into bursts of outbound OTLP requests so no spans are lost while the collector remains reachable',
              'Chúng kích hoạt ngay một lô xuất ngoài luồng bỏ qua bộ đếm 5 giây, biến cú vọt lưu lượng thành các đợt gửi OTLP liên tiếp để không mất span nào miễn bộ thu gom còn kết nối được',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Batching keeps tracing off the hot path: requests only push an object onto an in-memory array while network exports happen in the background. But "off the hot path" and "lossless" are different properties, and <code>maxQueueSize</code> is a drop threshold, not back-pressure. When the queue fills, the SDK drops spans (emitting a <code>diag.warn</code> only if you configured a diagnostic logger). Notice also that spans dropped inside the SDK never reach the collector, so the collector\'s failed-span counter cannot see them — you only catch SDK-side drops via SDK diagnostics or internal SDK metrics.',
            'Việc gom lô giữ tracing nằm ngoài đường nóng: request chỉ đẩy một object vào mảng trong bộ nhớ còn việc gửi mạng chạy nền theo hẹn giờ. Nhưng "ngoài đường nóng" và "không mất dữ liệu" là hai tính chất khác nhau, và <code>maxQueueSize</code> là ngưỡng vứt bỏ chứ không phải áp lực ngược. Khi hàng đợi đầy, SDK vứt span đi (chỉ phát <code>diag.warn</code> nếu bạn đã bật diagnostic logger). Lưu ý thêm là span rơi ngay ở SDK sẽ không bao giờ tới bộ thu gom, nên bộ đếm lỗi ở collector không thấy được chúng — bạn chỉ phát hiện rơi ở SDK qua diag logger hoặc chỉ số nội bộ của chính SDK.',
          ),
        }),

        mcq({
          prompt: B(
            'You move to tail sampling — buffer every span of a trace, then keep the ones that errored or were slow — and you run two collector instances behind a round-robin load balancer for redundancy. What do you get?',
            'Bạn chuyển sang lấy mẫu ở đuôi — đệm lại mọi span của một trace rồi giữ những cái có lỗi hoặc chậm — và bạn chạy HAI bản thu gom sau một bộ cân bằng tải quay vòng cho có dự phòng. Bạn nhận được gì?',
          ),
          options: [
            B(
              'Working redundancy at half the RAM cost: each collector buffers half the traces, so you can halve <code>num_traces</code> while keeping every slow or errored trace',
              'Dự phòng chạy đúng với nửa chi phí RAM: mỗi bộ thu gom đệm nửa số trace, nên giảm được một nửa <code>num_traces</code> mà vẫn giữ đủ mọi trace lỗi và chậm',
            ),
            B(
              'Duplicated traces, because both collectors receive the root span and evaluate it independently; the backend deduplicates by trace ID on ingest, so the only overhead is extra network bandwidth and double decision latency',
              'Các trace bị nhân đôi, vì cả hai bộ thu gom đều nhận span gốc rồi tự đánh giá riêng; kho lưu trữ khử trùng theo trace ID lúc nạp, nên chi phí duy nhất chỉ là thêm băng thông và gấp đôi độ trễ quyết định',
            ),
            B(
              'No difference from a single collector, because the keep-or-drop decision is already encoded in the <code>traceparent</code> flags byte, so both instances agree automatically without special load-balancer routing',
              'Không khác gì chạy một bộ thu gom, vì quyết định giữ hay bỏ đã được mã hóa sẵn trong byte cờ của <code>traceparent</code>, nên hai bản chạy tự thống nhất mà không cần cấu hình định tuyến đặc biệt ở bộ cân bằng tải',
            ),
            B(
              'Fragmented traces: tail sampling needs every span of a trace on the same collector, and round-robin splits them so one drops while one keeps. Route by trace ID — or run one collector',
              'Các mảnh trace vụn: lấy mẫu ở đuôi đòi mọi span cùng trace về chung một bộ thu gom, còn quay vòng tách chúng khiến bên vứt bên giữ. Hãy định tuyến theo trace ID — hoặc chạy một bộ thu gom',
            ),
          ],
          correct: 3,
          explanation: EX(
            'With round-robin, collector A might see the root and two fast DB spans, decide "not slow", and drop them, while collector B sees the slow gateway span and keeps it — leaving an orphan single-span "trace" with no parent or context. Tail sampling buys huge value (100% of errors and slow requests kept, plus a small baseline), but it requires every span of a trace to hit the same collector via trace-ID routing (such as a load-balancing exporter) and enough memory to buffer all in-flight traces. Below ~100 req/s on a repo this size, running one collector — or keeping everything — is much simpler.',
            'Với kiểu quay vòng, bộ A có thể chỉ thấy span gốc và hai span DB nhanh rồi quyết định vứt, còn bộ B thấy span gọi cổng chậm và giữ lại — tạo thành một "trace" mồ côi một span không cha, không ngữ cảnh. Lấy mẫu ở đuôi rất giá trị (giữ 100% lỗi và request chậm cùng một nền xác suất nhỏ), nhưng đòi hỏi mọi span cùng trace phải về chung một collector nhờ định tuyến theo trace ID (như load-balancing exporter) và đủ RAM để đệm các trace đang bay. Dưới cỡ 100 req/giây trên kho cỡ này, chạy một collector — hoặc giữ hết — đơn giản hơn nhiều.',
          ),
        }),

        mcq({
          prompt: B(
            'Traces are already collected, so a colleague builds the error-rate graph by counting error spans and multiplying by 100 to undo the 1% sampling. Why is that graph wrong in a way that matters?',
            'Trace thì đã thu sẵn rồi, nên một đồng nghiệp dựng đồ thị tỉ lệ lỗi bằng cách đếm số span có lỗi rồi nhân 100 để bù lại việc lấy mẫu 1%. Vì sao đồ thị ấy sai theo một kiểu đáng kể?',
          ),
          options: [
            B(
              'Because multiplication assumes uniform per-span sampling while the sampler is parent-based, so sampled traces emit all their spans and unsampled ones emit none; dividing by average spans per trace corrects the error rate',
              'Vì phép nhân giả định lấy mẫu đều theo từng span trong khi bộ lấy mẫu dựa theo cha, nên trace được chọn gửi hết span còn trace bỏ thì không gửi span nào; chia lại cho số span trung bình mỗi trace là sửa được',
            ),
            B(
              'Because the exporter retry queue prioritizes error spans, skewing the 1% sample upward so multiplying by 100 overcounts failures until you calibrate the factor',
              'Vì hàng đợi thử lại của bộ xuất ưu tiên giữ các span có trạng thái lỗi, làm mẫu 1% bị lệch tăng nên nhân 100 luôn đếm dư số lỗi; bạn phải đo hệ số nhân thực nghiệm thay vì giả định bằng 100',
            ),
            B(
              'Because scaling quantizes counts into jumps of 100: zero sampled errors reads "0" for an ongoing bug, and one trace jumps to "100". Metrics count every request — use spans to explain, not to count',
              'Vì nhân bù lượng tử hóa số đếm thành bước nhảy 100: không trúng mẫu nào thì báo "0" dù bug đang nổ, còn trúng một trace lại nhảy "100". Chỉ số đếm mọi request — dùng span để giải thích, không để đếm',
            ),
            B(
              'Because span counts include internal child spans created by manual instrumentation, counting the same failed request multiple times; filtering to <code>kind=SERVER</code> spans before multiplying by 100 produces an accurate alert metric',
              'Vì số đếm span tính cả các span con nội bộ do phần đo thủ công tạo ra, làm một request hỏng bị đếm nhiều lần; lọc riêng các span <code>kind=SERVER</code> trước khi nhân 100 sẽ cho ra chỉ số cảnh báo chính xác',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The scaling looks fine for high-volume totals, which is what makes the failure dangerous: it breaks on the rare-to-moderate failures you need alerts to catch. The graph stays at zero most of the time and spikes in steps of 100 the rest — unusable for alerting. The pillars exist separately because they have different cost models: a metric costs a few bytes per series regardless of traffic and is counted on every request before sampling, whereas a trace costs roughly eighteen log lines per request and must be sampled. Use metrics to produce numbers and alert; use spans to explain them.',
            'Phép nhân bù trông có vẻ ổn với tổng lưu lượng lớn, nhưng lại gãy đúng ở những lỗi hiếm hoặc vừa phải mà cảnh báo cần bắt. Đồ thị gần như nằm bệt ở 0 rồi nhảy từng nấc 100 — không thể dùng để cảnh báo. Các trụ cột tồn tại riêng vì có mô hình chi phí khác nhau: chỉ số chỉ tốn vài byte mỗi chuỗi bất kể tải nên đếm được trên mọi request trước khi lấy mẫu, còn trace tốn cỡ mười tám dòng log mỗi request nên phải lấy mẫu. Hãy dùng chỉ số để sinh con số và cảnh báo, dùng span để giải thích.',
          ),
        }),

        mcq({
          prompt: B(
            'A waterfall for a dashboard endpoint:' + code(
              'GET /api/v1/dashboard ─────────────────────────── 1180ms\n' +
              '  ├─ prisma:query Note.count ──── 18ms\n' +
              '  ├─ prisma:query Post.count ──── 22ms\n' +
              '  ├─ prisma:query Course.count ── 19ms\n' +
              '  ├─ prisma:query Message.count ─────────────────── 1170ms\n' +
              '  └─ prisma:query Media.count ─── 21ms',
            ) + 'All five children start at the same x-position. What is the shape, and why did the database duration metric not point at it?',
            'Một biểu đồ thác của một endpoint bảng điều khiển:' + code(
              'GET /api/v1/dashboard ─────────────────────────── 1180ms\n' +
              '  ├─ prisma:query Note.count ──── 18ms\n' +
              '  ├─ prisma:query Post.count ──── 22ms\n' +
              '  ├─ prisma:query Course.count ── 19ms\n' +
              '  ├─ prisma:query Message.count ─────────────────── 1170ms\n' +
              '  └─ prisma:query Media.count ─── 21ms',
            ) + 'Cả năm span con đều bắt đầu ở cùng một vị trí ngang. Đây là hình dạng gì, và vì sao chỉ số thời lượng truy vấn không chỉ ra được nó?',
          ),
          options: [
            B(
              'An N+1 staircase — five separate queries where one batched query would do. The duration metric missed it because each individual query stays fast and only the query count per request is high',
              'Một cầu thang N+1 — năm truy vấn riêng lẻ ở chỗ lẽ ra gộp thành một là đủ. Chỉ số thời lượng bỏ sót vì từng truy vấn riêng lẻ đều nhanh, chỉ có tổng số truy vấn trên mỗi request là cao',
            ),
            B(
              'A sequential ladder — each query waits for the previous one to finish so total latency equals their sum; the metric missed it because per-query histograms cannot show whether queries ran serially or concurrently',
              'Một cái thang tuần tự — mỗi truy vấn đợi cái trước xong nên tổng thời gian bằng tổng của chúng; chỉ số bỏ sót vì histogram từng truy vấn không thể hiện được chúng chạy nối tiếp hay đồng thời',
            ),
            B(
              'An uninstrumented gap — 1170 ms of work with no child spans inside it; the metric missed it because auto-instrumentation only traces I/O, so blocking JS CPU work gets billed to the nearest database span',
              'Một khoảng trống chưa đo — 1170 ms xử lý không có span con bên trong; chỉ số bỏ sót vì đo tự động chỉ theo dõi I/O, nên tác vụ CPU chặn vòng lặp trong JS bị gán nhầm vào span cơ sở dữ liệu gần nhất',
            ),
            B(
              'A parallel fan-out with one straggler: matching left edges mean all five run concurrently, so total time equals the slowest child (<code>Message.count</code>). <code>db_query_duration</code> merges all queries into one distribution, so p99 rises without naming which query',
              'Một cú tỏa song song có kẻ lê chân: cùng mép trái nghĩa là cả năm chạy đồng thời, nên tổng thời gian bằng span chậm nhất (<code>Message.count</code>). <code>db_query_duration</code> gộp mọi truy vấn vào một phân bố nên p99 tăng mà không chỉ rõ truy vấn nào',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Checking the left edges immediately tells two completely different fixes apart: aligned starts mean parallel fan-out (total time = slowest child, so adding parallel work looks free until one straggler dominates), while staggered starts mean sequential execution (total time = sum). The trace gives the straggler a name and SQL statement that an aggregated percentile cannot, and often points to a better fix than micro-optimizing the query — asking why a dashboard runs <code>COUNT(*)</code> on the largest table at all.',
            'Nhìn mép trái phân biệt ngay hai cách sửa hoàn toàn khác nhau: cùng điểm bắt đầu là chạy song song (tổng thời gian bằng con chậm nhất, thêm việc song song tưởng như miễn phí cho tới khi một kẻ lê chân kéo cả nhóm), còn lệch nhau là chạy tuần tự (tổng thời gian bằng tổng cộng dồn). Trace gọi thẳng tên và câu lệnh của kẻ lê chân mà phân vị tổng hợp không nói được, thường dẫn tới câu hỏi đúng hơn là tối ưu vi mô: vì sao bảng điều khiển lại chạy <code>COUNT(*)</code> trên bảng lớn nhất.',
          ),
        }),

        mcq({
          prompt: B(
            'Your logger has a careful redaction step. Your trace backend has looser access controls than your log store. A colleague enables detailed database reporting (recording <code>db.statement</code> and query parameter values) on database spans. What is the risk, and how do you settle it?',
            'Bộ log của bạn có bước che dữ liệu cẩn thận. Kho trace của bạn thì kiểm soát truy cập lỏng hơn kho log. Một đồng nghiệp bật chế độ ghi chi tiết cơ sở dữ liệu (ghi cả <code>db.statement</code> và giá trị tham số truy vấn) trên các span cơ sở dữ liệu. Rủi ro là gì, và giải quyết bằng cách nào?',
          ),
          options: [
            B(
              'There is no privacy risk: <code>db.statement</code> only ever contains parameterized SQL with <code>$1</code>, <code>$2</code> placeholders, because OpenTelemetry semantic conventions prohibit recording bound parameter values in any database instrumentation',
              'Không có rủi ro riêng tư nào: <code>db.statement</code> luôn chỉ chứa SQL đã tham số hóa với các chỗ giữ <code>$1</code>, <code>$2</code>, vì quy ước ngữ nghĩa OpenTelemetry cấm mọi bộ đo cơ sở dữ liệu ghi lại giá trị tham số',
            ),
            B(
              'Spans bypass logger redaction and land in a looser store, so <code>db.statement</code> or bound parameters can leak emails or user text. Inspect a real span, disable parameter capture, and strip <code>db.statement</code> in a span processor if needed',
              'Span bỏ qua bước che của bộ log và rơi vào kho lỏng hơn, nên <code>db.statement</code> hay tham số có thể lộ email hoặc nội dung người dùng. Hãy xem span thật, tắt ghi tham số và gỡ <code>db.statement</code> trong span processor nếu cần',
            ),
            B(
              'The risk is purely performance and storage: long SQL statements inflate each span from a few hundred bytes to several kilobytes, causing the exporter queue to overflow sooner under load — a cost trade-off rather than a data-exposure issue',
              'Rủi ro thuần túy là hiệu năng và lưu trữ: câu SQL dài làm mỗi span phình từ vài trăm byte lên vài kilobyte, khiến hàng đợi của bộ xuất tràn sớm hơn khi tải cao — đây chỉ là bài toán chi phí chứ không phải rủi ro lộ dữ liệu cá nhân',
            ),
            B(
              'The exposure is real in transit but harmless at rest: trace backends apply the same automatic PII scrubbing rules as error trackers, redacting sensitive SQL literals and bound parameters during ingestion before any engineer can view the span',
              'Rủi ro có thật khi truyền đi nhưng vô hại khi lưu trữ: kho trace áp sẵn các luật che PII tự động giống bộ theo dõi lỗi, xóa sạch mọi giá trị SQL nhạy cảm và tham số ngay lúc nạp trước khi kỹ sư nào kịp mở xem span',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Decide by what a field can contain, not what today\'s code happens to put in it. Depending on the driver, instrumentation options (for example, <code>enhancedDatabaseReporting</code> on <code>@opentelemetry/instrumentation-pg</code> controls bound parameter capture rather than removing <code>db.statement</code>, while Prisma\'s instrumentation does not even have that option), and whether any path interpolates literals into SQL, spans can carry emails, note text, or tokens straight into a store nobody audited for PII. Send a real request, open the actual span, and strip or sanitize sensitive attributes in a span processor whenever there is any doubt.',
            'Hãy quyết định dựa trên thứ một trường có thể chứa, không dựa trên thứ mã hôm nay tình cờ ghi vào. Tùy trình điều khiển, tùy chọn đo (ví dụ <code>enhancedDatabaseReporting</code> ở <code>@opentelemetry/instrumentation-pg</code> điều khiển việc ghi giá trị tham số chứ không gỡ <code>db.statement</code>, còn bộ đo của Prisma không có tùy chọn này) và tùy việc có đường mã nào nội suy thẳng vào SQL hay không, span có thể mang email, nội dung ghi chú hay token thẳng vào một kho chưa từng được kiểm soát PII. Hãy gửi một request thật, mở span ra đọc trực tiếp, và gỡ hoặc làm sạch thuộc tính nhạy cảm bằng span processor mỗi khi còn nghi ngờ.',
          ),
        }),

        mcq({
          prompt: B(
            'This repository has one backend, one frontend, one database, one cache and calls to two external APIs. Choose the TWO statements that are correct about adopting OpenTelemetry here. (choose TWO)',
            'Kho này có một backend, một frontend, một cơ sở dữ liệu, một bộ đệm và các lời gọi tới hai API bên ngoài. Chọn HAI phát biểu ĐÚNG về việc áp dụng OpenTelemetry ở đây. (chọn HAI)',
          ),
          options: [
            B(
              'The "poor man\'s trace" — an array of <code>{ name, ms }</code> accumulated in the request context and emitted as one field on the completion log line — costs about 80 extra bytes against 2,796 for a real trace, and finds the long pole, the sequential ladder and the unaccounted gap',
              '"Trace nhà nghèo" — một mảng <code>{ name, ms }</code> tích trong ngữ cảnh request rồi phát ra thành một trường trên dòng log hoàn tất — tốn thêm cỡ 80 byte so với 2.796 byte của một trace thật, và tìm ra được cái cột dài, cái thang tuần tự và cái khoảng trống chưa lý giải',
            ),
            B(
              'The poor man\'s version scales to a second service as long as both write to the same log store, because the request id already crosses that boundary and the timings array can simply be concatenated at query time',
              'Bản nhà nghèo mở rộng được sang dịch vụ thứ hai miễn là cả hai cùng ghi vào một kho log, vì cái request id vốn đã đi qua được ranh giới đó và mảng thời lượng chỉ việc nối lại lúc truy vấn',
            ),
            B(
              'The real trigger for adopting the full SDK is a SECOND service you wrote entering the request path — the value of a trace scales with the number of hops, and the poor man\'s version cannot express nesting or parallelism at all',
              'Cái ngưỡng thật sự để chuyển sang bộ SDK đầy đủ là một dịch vụ THỨ HAI do chính bạn viết bước vào đường request — giá trị của một trace tỉ lệ với số chặng, và bản nhà nghèo hoàn toàn không diễn đạt được sự lồng nhau hay tính song song',
            ),
            B(
              'Adopting it early is cheap insurance, because the instrumentation is passive: if no collector is configured the SDK runs in a no-op mode with no queue, no batching and no measurable cost, so there is no downside to turning it on before you need it',
              'Áp dụng sớm là một khoản bảo hiểm rẻ, vì phần đo là thụ động: nếu chưa cấu hình bộ thu gom nào thì SDK chạy ở chế độ không-làm-gì, không hàng đợi, không gom lô và không có chi phí đo được nào, nên bật nó lên trước khi cần cũng chẳng thiệt gì',
            ),
          ],
          correct: [0, 2],
          explanation: EX(
            'Option B is the trap that sounds most reasonable: the moment there are two services, a flat array of durations stops working entirely, because you can no longer tell which timings caused which — that is precisely the nesting the poor man\'s version cannot express, and it is the signal to adopt the real thing. The honest bill for OpenTelemetry on one service is half a day of setup, a collector to keep running, gigabytes a day at full sampling, a second place PII can leak, and the risk that a dependency upgrade silently breaks an instrumentation patch so spans just stop appearing with nothing alerting on their absence.',
            'Lựa chọn B là cái bẫy nghe hợp lý nhất: ngay khi có hai dịch vụ thì một mảng thời lượng phẳng thôi hoạt động hoàn toàn, vì bạn không còn nói được cái thời lượng nào GÂY RA cái nào — đó chính là sự lồng nhau mà bản nhà nghèo không diễn đạt nổi, và đó là tín hiệu để chuyển sang bản thật. Hoá đơn trung thực của OpenTelemetry trên một dịch vụ là nửa ngày dựng, một bộ thu gom phải nuôi cho sống, hàng gigabyte mỗi ngày ở mức lấy mẫu đầy đủ, một nơi THỨ HAI dữ liệu cá nhân có thể rò, và rủi ro một lần nâng cấp phụ thuộc âm thầm làm hỏng một bản vá đo tự động khiến các span đơn giản là ngừng xuất hiện mà chẳng có gì cảnh báo về sự vắng mặt ấy.',
          ),
        }),
        // ── Chương 7 — lỗi ───────────────────────────────────────────────
        mcq({
          prompt: B(
            'Two days after a refactor that extracted a helper function and reorganized a module, an error you triaged and ignored eight months ago reappears at the top of the issue list, marked "first seen today", with a new-issue alert right after the deploy. What happened, and what does it tell you about how the fingerprint is computed?',
            'Hai ngày sau một lần tái cấu trúc tách ra một hàm phụ và sắp xếp lại module, một lỗi bạn đã phân loại rồi bỏ qua từ tám tháng trước bỗng hiện lên đầu danh sách issue, gắn nhãn "thấy lần đầu hôm nay", kèm cảnh báo issue mới ngay sau lần deploy. Chuyện gì đã xảy ra, và nó nói gì về cách vân tay được tính?',
          ),
          options: [
            B(
              'Extracting the helper wrapped and changed the exception type, so Sentry hashed a different error class; rethrowing the original error instance without wrapping restores the original fingerprint and reopens the ignored issue',
              'Tách hàm phụ đã bọc và làm đổi kiểu ngoại lệ, nên Sentry băm theo một lớp lỗi khác; ném lại đúng đối tượng lỗi gốc không qua lớp bọc sẽ khôi phục vân tay cũ và mở lại đúng issue đã bỏ qua',
            ),
            B(
              'The eight-month-old issue was auto-purged after six months of inactivity, so the next event started a fresh row at count 1 while old history moved to cold archive',
              'Issue tám tháng tuổi đã bị tự động xóa khỏi danh sách hoạt động sau sáu tháng không phát sinh, nên sự kiện mới tạo ra một dòng issue mới đếm lại từ 1 còn lịch sử cũ được chuyển sang kho lưu trữ lạnh',
            ),
            B(
              'The deploy bumped the release string, and Sentry always alerts on any ignored issue that reappears under a new release as a brand-new regression unless it was closed specifically with the "ignore forever across releases" flag',
              'Lần deploy đổi chuỗi release, và Sentry luôn báo động bất kỳ issue đã bỏ qua nào xuất hiện lại ở release mới như một lỗi mới hoàn toàn trừ khi bạn đóng nó bằng cờ "bỏ qua vĩnh viễn qua mọi release"',
            ),
            B(
              'The fingerprint hashes exception type plus in-app stack frames, so extracting a helper changes it and resurfaces an old bug as new. Search ignored issues first, and pin explicit fingerprints for tracked errors',
              'Vân tay băm kiểu ngoại lệ cùng các khung stack thuộc ứng dụng, nên tách hàm phụ làm lỗi cũ hiện lại như mới. Hãy tra mục đã bỏ qua trước khi đổ cho diff, và ghim vân tay rõ cho lỗi cần theo dõi',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Sentry ignores raw line numbers by default, so merely shifting a function down forty lines preserves grouping — it is changing the in-app call stack (extracting helpers, renaming functions, or splitting files) that alters the fingerprint. The in-app filter normally works for you by excluding <code>node_modules</code> frames so the same bug reached through different library paths still groups together, at the cost of sensitivity to refactors in your own frames. Because the alert fires right after a deploy, it invites chasing an unrelated diff unless you search resolved and ignored issues first (or set an explicit fingerprint). When no usable stack exists, grouping falls back to the message, where interpolated IDs split one bug into thousands of issues.',
            'Sentry mặc định bỏ qua số dòng, nên chỉ dời hàm xuống bốn mươi dòng sẽ không phá gom nhóm — chính việc đổi ngăn xếp gọi thuộc ứng dụng (tách hàm phụ, đổi tên hàm, chia file) mới làm đổi vân tay. Bộ lọc in-app thường có lợi vì loại bỏ các khung <code>node_modules</code> để cùng một lỗi đi qua các nhánh thư viện khác nhau vẫn gom vào một issue, đổi lại nó nhạy với việc tái cấu trúc mã của chính bạn. Vì cảnh báo nổ ngay sau deploy, bạn rất dễ mất công soi nhầm diff nếu không tra trước các issue đã giải quyết/bỏ qua (hoặc ghim vân tay tường minh). Khi không có stack dùng được, gom nhóm lùi về thông điệp, nơi các ID nội suy sẽ chẻ một lỗi thành hàng nghìn issue.',
          ),
        }),

        mcq({
          prompt: B(
            'A thumbnail step is allowed to fail, so the code does this and moves on:' + code(
              'try {\n' +
              '  await generateThumbnail(file);\n' +
              '} catch (err) {\n' +
              "  logger.error('thumbnail failed', { error: err.message });\n" +
              '}',
            ) + 'It looks responsible: nothing crashes, something is written down. What is the objection, and what does a correct version add?',
            'Bước tạo ảnh thu nhỏ được phép hỏng, nên mã viết thế này rồi đi tiếp:' + code(
              'try {\n' +
              '  await generateThumbnail(file);\n' +
              '} catch (err) {\n' +
              "  logger.error('thumbnail failed', { error: err.message });\n" +
              '}',
            ) + 'Nhìn thì có trách nhiệm: không sập gì, và có ghi lại. Phản đối ở đây là gì, và một bản đúng thì thêm cái gì?',
          ),
          options: [
            B(
              'The objection is the log level: a failure the code recovers from belongs at <code>warn</code> instead of <code>error</code>, so changing one word stops handled failures from polluting the error-rate dashboard and alerting on-call engineers',
              'Phản đối nằm ở mức log: một lỗi mà mã tự phục hồi được thuộc mức <code>warn</code> chứ không phải <code>error</code>, nên chỉ cần đổi một chữ để các ca đã xử lý không làm nhiễu bảng tỉ lệ lỗi và báo động nhầm trực ban',
            ),
            B(
              'The objection is cardinality: <code>err.message</code> can contain dynamic filenames or paths, so logging it creates unbounded series; the fix is logging a fixed error enum and keeping raw message strings out of structured logs entirely',
              'Phản đối nằm ở độ đa dạng giá trị: <code>err.message</code> có thể chứa tên file hay đường dẫn động làm phình chuỗi chỉ số; cách sửa là chỉ ghi một mã enum cố định và loại hẳn chuỗi thông điệp gốc khỏi log có cấu trúc',
            ),
            B(
              'Swallowing the error hides it from 5xx metrics and the error tracker, leaving an unread log line. Increment a recoverable-error counter, log it, and comment why continuing is safe',
              'Nuốt lỗi làm nó biến mất khỏi cả chỉ số 5xx lẫn bộ theo dõi lỗi, chỉ còn dòng log không ai đọc. Hãy tăng counter lỗi phục hồi được, ghi log và chú thích rõ vì sao tiếp tục vẫn an toàn',
            ),
            B(
              'The objection is async safety: <code>await</code> inside <code>try</code> fails to catch rejections from background work started inside <code>generateThumbnail</code>, so Node 22 terminates the process with an unhandled rejection exit code',
              'Phản đối nằm ở an toàn bất đồng bộ: <code>await</code> trong <code>try</code> bỏ sót lời từ chối từ tác vụ nền khởi chạy trong <code>generateThumbnail</code>, khiến Node 22 lập tức kết thúc tiến trình với mã thoát lỗi chưa bắt',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A swallowed failure never reaches your error tracker — so it has no first-seen date, no affected-user count, no owner, and no regression alert — while your 5xx metric stays green and the lone log line disappears once log retention rotates it out. Adding a bounded recoverable-error counter turns silent degradation into a measurable signal you can graph and alert on, and requiring a comment forces you to state why proceeding is safe (if you cannot explain why, you are hiding a bug rather than recovering).',
            'Một lỗi bị nuốt không bao giờ tới bộ theo dõi lỗi — nên không có ngày thấy lần đầu, không có số người dùng ảnh hưởng, không ai phụ trách và không báo thoái lui — trong khi chỉ số 5xx vẫn xanh và dòng log lẻ loi sẽ trôi đi khi log hết hạn lưu trữ. Thêm một counter có nhãn giới hạn cho lỗi phục hồi được sẽ biến sự xuống cấp âm thầm thành tín hiệu vẽ đồ thị và cảnh báo được, còn dòng chú thích buộc bạn chứng minh vì sao đi tiếp vẫn an toàn (nếu không giải thích được thì bạn đang giấu lỗi chứ không phải phục hồi).',
          ),
        }),

        mcq({
          prompt: B(
            'This repository maps well-known Prisma error codes before building the response (and only reports <code>statusCode &gt;= 500</code> to Sentry):' + code(
              "if (!err.statusCode && typeof err.code === 'string' && /^P\\d{4}$/.test(err.code)) {\n" +
              "  if (err.code === 'P2002')      { statusCode = 409; message = 'Giá trị đã tồn tại'; }\n" +
              "  else if (err.code === 'P2025') { statusCode = 404; message = 'Không tìm thấy dữ liệu'; }\n" +
              "  else                           { statusCode = 400; message = 'Yêu cầu không hợp lệ'; }\n" +
              '}',
            ) + 'Besides hiding raw schema details from the client, what second job does this mapping do?',
            'Kho này ánh xạ các mã lỗi Prisma quen thuộc trước khi dựng phản hồi (và chỉ gửi <code>statusCode &gt;= 500</code> lên Sentry):' + code(
              "if (!err.statusCode && typeof err.code === 'string' && /^P\\d{4}$/.test(err.code)) {\n" +
              "  if (err.code === 'P2002')      { statusCode = 409; message = 'Giá trị đã tồn tại'; }\n" +
              "  else if (err.code === 'P2025') { statusCode = 404; message = 'Không tìm thấy dữ liệu'; }\n" +
              "  else                           { statusCode = 400; message = 'Yêu cầu không hợp lệ'; }\n" +
              '}',
            ) + 'Ngoài việc giấu chi tiết bảng và cột khỏi client, phép ánh xạ này làm việc thứ hai gì?',
          ),
          options: [
            B(
              'It controls what reaches your error tracker: turning a unique-constraint failure from a 500 into a 409 keeps expected user errors out of Sentry, showing that every 4xx/5xx classification decision directly governs signal quality',
              'Nó quyết định thứ gì đi vào bộ theo dõi lỗi: đổi lỗi trùng khóa từ 500 thành 409 giúp giữ lỗi người dùng bình thường ngoài Sentry, cho thấy mọi quyết định phân loại 4xx/5xx đều chi phối trực tiếp chất lượng tín hiệu',
            ),
            B(
              'It normalizes the payload into a structured field-error object the frontend can branch on to highlight individual duplicate inputs, with hiding raw database errors as a minor side effect of that normalization',
              'Nó chuẩn hóa payload thành cấu trúc lỗi theo từng trường để frontend tô sáng đúng ô nhập bị trùng trên biểu mẫu, còn việc giấu thông điệp cơ sở dữ liệu gốc chỉ là tác dụng phụ của phép chuẩn hóa này',
            ),
            B(
              'It replaces dynamic driver text with a fixed message per code so Sentry stops splitting one Prisma bug into thousands of separate issues whenever different table or column names appear in the error string',
              'Nó thay chuỗi động của trình điều khiển bằng thông điệp cố định theo mã để Sentry khỏi chẻ một lỗi Prisma thành hàng nghìn issue riêng mỗi khi tên bảng hay tên cột khác nhau xuất hiện trong thông điệp',
            ),
            B(
              'It cleanly separates bad client input from database outages, because Prisma reserves <code>Pxxxx</code> codes exclusively for user validation failures while connection and pool timeouts never match <code>/^P\\d{4}$/</code>',
              'Nó tách rạch ròi lỗi dữ liệu đầu vào của client với sự cố cơ sở dữ liệu, vì Prisma chỉ dành mã <code>Pxxxx</code> cho lỗi nhập liệu còn lỗi kết nối hay hết giờ bể kết nối không bao giờ khớp <code>/^P\\d{4}$/</code>',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The first job is security: raw Prisma errors expose table and column names to callers. The second is controlling your error tracker\'s signal-to-noise ratio — because Sentry only receives <code>statusCode &gt;= 500</code>, mapping <code>P2002</code> to 409 and <code>P2025</code> to 404 keeps normal user mistakes from flooding Sentry. Also note a real risk in that catch-all <code>else</code>: infrastructure failures such as <code>P2024</code> (connection pool timeout) or <code>P1001</code> (cannot reach database) also match <code>/^P\\d{4}$/</code>, so mapping every unmapped <code>Pxxxx</code> to 400 can accidentally hide real outages from Sentry unless you whitelist client-side codes explicitly.',
            'Việc thứ nhất là bảo mật: lỗi Prisma gốc làm lộ tên bảng và cột cho phía gọi. Việc thứ hai là kiểm soát tỉ lệ tín hiệu/nhiễu của bộ theo dõi lỗi — vì Sentry chỉ nhận <code>statusCode &gt;= 500</code>, ánh xạ <code>P2002</code> sang 409 và <code>P2025</code> sang 404 giúp lỗi thao tác thông thường không làm ngập Sentry. Đồng thời cần thấy rõ một rủi ro thật của nhánh <code>else</code> gom tất: các lỗi hạ tầng như <code>P2024</code> (hết giờ chờ bể kết nối) hay <code>P1001</code> (không kết nối được DB) cũng khớp <code>/^P\\d{4}$/</code>, nên biến mọi <code>Pxxxx</code> chưa ánh xạ thành 400 có thể vô tình giấu sự cố thật khỏi Sentry nếu bạn không chỉ liệt kê tường minh các mã lỗi phía client.',
          ),
        }),

        mcq({
          prompt: B(
            'A bug inside a retry loop fires on a busy service: 1 bug × 3 retries × 500 requests per second. Error trackers bill per EVENT, not per issue. How do you cap event volume before it leaves your process, and is that cap enabled by default?',
            'Một cái bug nằm trong vòng thử lại nổ trên một dịch vụ đang bận: 1 bug × 3 lần thử lại × 500 request mỗi giây. Các bộ theo dõi lỗi tính tiền theo SỰ KIỆN chứ không theo issue. Bạn chặn lượng sự kiện trước khi rời khỏi tiến trình bằng cách nào, và giới hạn này có bật sẵn không?',
          ),
          options: [
            B(
              'Project-level server rate limits enabled by default on every plan: excess events receive HTTP 429 and the SDK buffers and retries them with exponential backoff, so no error is lost and delivery is only smoothed out over time',
              'Giới hạn tần suất phía máy chủ bật sẵn ở mọi gói: các sự kiện vượt ngưỡng nhận mã 429 và SDK đệm lại rồi thử gửi lại có giãn cách, nên không mất lỗi nào mà chỉ dàn đều thời điểm giao nhận',
            ),
            B(
              'The <code>tracesSampleRate</code> setting, which samples both error events and performance transactions together; lowering it from the default 1.0 to 0.1 cuts the retry storm tenfold before events ever leave the process',
              'Tùy chọn <code>tracesSampleRate</code>, vốn lấy mẫu chung cho cả sự kiện lỗi lẫn giao dịch hiệu năng; hạ nó từ mặc định 1,0 xuống 0,1 giúp giảm mười lần lượng sự kiện bão thử lại trước khi rời khỏi tiến trình',
            ),
            B(
              'The issue-level "ignore until N more events" rule in the UI, which tells the SDK to stop sending occurrences of that fingerprint once it crosses your cap',
              'Quy tắc cấp issue "bỏ qua cho tới khi thêm N sự kiện" trên giao diện, ra lệnh cho SDK ngừng gửi các lần phát sinh của vân tay đó ngay khi vượt ngưỡng trong khi vẫn giữ nguyên các lỗi khác',
            ),
            B(
              'Write your own counter in <code>beforeSend</code> and return <code>null</code> once a cap is hit — no per-process rate cap is built in or enabled by default. Pair it with <code>maxValueLength</code> and <code>normalizeDepth</code> to bound payload size',
              'Tự viết bộ đếm giới hạn trong <code>beforeSend</code> rồi trả về <code>null</code> khi chạm trần — SDK không bật sẵn mức trần tần suất phía tiến trình. Đặt kèm <code>maxValueLength</code> và <code>normalizeDepth</code> để chặn kích thước payload',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A bug inside a retry loop is a billing incident as well as an outage: 90,000 events per minute from a single fault. While the SDK includes a default Dedupe integration (which only drops consecutive identical events) and Sentry offers server-side spike protection, neither replaces a client-side rate limiter you implement in <code>beforeSend</code> (returning <code>null</code> drops the event before transmission). Note also that HTTP 429 from Sentry causes the SDK to drop events during the cooldown window rather than buffering them all, and <code>tracesSampleRate</code> only governs transactions — not errors. Above all, report the FINAL retry outcome instead of every attempt.',
            'Một lỗi trong vòng thử lại vừa là sự cố vừa là hóa đơn lớn: 90.000 sự kiện mỗi phút từ đúng một lỗi. Dù SDK có sẵn tích hợp Dedupe (chỉ bỏ các sự kiện trùng liên tiếp) và phía máy chủ Sentry có spike protection, không cái nào thay thế được bộ giới hạn tần suất tự viết trong <code>beforeSend</code> (trả về <code>null</code> sẽ vứt sự kiện trước khi gửi đi). Lưu ý thêm: mã 429 từ Sentry khiến SDK bỏ sự kiện trong thời gian chờ chứ không đệm để gửi đủ, còn <code>tracesSampleRate</code> chỉ áp cho transaction chứ không áp cho lỗi. Quan trọng nhất là chỉ báo kết cục cuối cùng sau khi hết thử lại thay vì báo từng lần thử.',
          ),
        }),

        mcq({
          prompt: B(
            'Your frontend stack traces are unreadable: ' + c('at t (main-4f3a2b1c.js:1:48291)') + '. You add a build step that generates and uploads source maps per release. What must the step also do, and why?',
            'Vết ngăn xếp của frontend không đọc nổi: ' + c('at t (main-4f3a2b1c.js:1:48291)') + '. Bạn thêm một bước dựng để sinh và tải source map lên theo từng release. Bước ấy còn PHẢI làm gì nữa, và vì sao?',
          ),
          options: [
            B(
              'Upload the backend maps in the same pass as well, because Node ignores local <code>.map</code> files even with <code>--enable-source-maps</code> and Sentry refuses to symbolicate frontend stacks unless matching backend maps exist',
              'Tải luôn cả source map của backend trong cùng bước đó, vì Node bỏ qua file <code>.map</code> cục bộ kể cả khi bật <code>--enable-source-maps</code> và Sentry từ chối giải mã stack frontend nếu thiếu map backend đi kèm',
            ),
            B(
              'Delete <code>.map</code> files from the shipped build after uploading — public maps expose your frontend source — and tie uploads to a unique release (or Debug ID) so later builds never clobber old stacks',
              'Xóa file <code>.map</code> khỏi bản phát hành sau khi tải lên vì map công khai lộ mã nguồn frontend, và gắn với release duy nhất (hoặc Debug ID) để bản mới không đè hỏng vết lỗi cũ',
            ),
            B(
              'Run after minification but strictly before gzip or Brotli compression, because HTTP compression changes the byte offsets stored inside the source map and causes every stack frame to resolve to line 1 of the bundle',
              'Chạy sau khi rút gọn nhưng nhất thiết phải trước bước nén gzip hay Brotli, vì nén HTTP làm lệch các độ dời byte lưu trong source map khiến mọi khung ngăn xếp đều giải ngược về dòng 1 của gói',
            ),
            B(
              'Disable content hashes in bundle filenames, because error trackers look up uploaded artifacts strictly by static filename and a hash that changes on every build prevents any uploaded map from matching incoming stack traces',
              'Tắt mã băm nội dung trong tên file gói, vì bộ theo dõi lỗi chỉ tra cứu map đã tải lên theo tên file cố định và mã băm thay đổi qua mỗi lần dựng sẽ khiến map không bao giờ khớp được với vết ngăn xếp gửi về',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Upload-then-delete keeps original source out of your public static bundle while letting the error tracker resolve minified frames. When matching by release name (without Debug IDs), reusing a non-unique release such as <code>latest</code> or a branch name overwrites earlier maps and resolves old stacks to plausible-looking but wrong lines; modern Debug ID injection (<code>sourcemaps inject</code>) embeds a unique ID per artifact pair to prevent that collision as well.',
            'Quy trình tải-lên-rồi-xóa giữ mã nguồn gốc khỏi lộ ra ở bản tĩnh công khai trong khi bộ theo dõi lỗi vẫn giải mã được các khung đã rút gọn. Khi khớp map theo tên release (chưa dùng Debug ID), việc dùng lại tên không duy nhất như <code>latest</code> hay tên nhánh sẽ đè lên map cũ và giải vết lỗi cũ sang những dòng trông hợp lý nhưng sai hẳn; cơ chế nhúng Debug ID mới (<code>sourcemaps inject</code>) gắn UUID duy nhất cho từng cặp file để tránh hẳn kiểu va chạm này.',
          ),
        }),

        mcq({
          prompt: B(
            'This block is added inside the Express error handler:' + code(
              'const ctx = currentContext();\n' +
              'Sentry.withScope((scope) => {\n' +
              "  scope.setTag('request_id', ctx?.requestId ?? 'unknown');\n" +
              "  scope.setTag('trace_id',   ctx?.traceId   ?? 'unknown');\n" +
              '  const eventId = Sentry.captureException(err);\n' +
              "  logger.error('Express error handler', {\n" +
              '    error: err.message, path: req.path, method: req.method,\n' +
              '    requestId: ctx?.requestId, sentryEventId: eventId,\n' +
              '  });\n' +
              '});',
            ) + 'What does this block buy?',
            'Đoạn mã này được thêm vào bên trong bộ xử lý lỗi của Express:' + code(
              'const ctx = currentContext();\n' +
              'Sentry.withScope((scope) => {\n' +
              "  scope.setTag('request_id', ctx?.requestId ?? 'unknown');\n" +
              "  scope.setTag('trace_id',   ctx?.traceId   ?? 'unknown');\n" +
              '  const eventId = Sentry.captureException(err);\n' +
              "  logger.error('Express error handler', {\n" +
              '    error: err.message, path: req.path, method: req.method,\n' +
              '    requestId: ctx?.requestId, sentryEventId: eventId,\n' +
              '  });\n' +
              '});',
            ) + 'Đoạn mã ấy mua được gì?',
          ),
          options: [
            B(
              'Event deduplication: tagging each event with a request ID lets Sentry merge multiple exceptions thrown during the same request into a single event, preventing client retries from inflating the affected-user count',
              'Khử trùng sự kiện: gắn request ID lên sự kiện giúp Sentry gộp nhiều ngoại lệ phát sinh trong cùng một request thành một sự kiện duy nhất, tránh việc thử lại làm thổi phồng số người dùng bị ảnh hưởng',
            ),
            B(
              'Per-user event ordering: the tags allow Sentry to sort occurrences inside an issue chronologically by request chain, turning a noisy event stream into an ordered replay of one user\'s attempts during an incident',
              'Sắp thứ tự sự kiện theo người dùng: các nhãn cho phép Sentry xếp các lần phát sinh trong issue theo chuỗi request, biến luồng lỗi lộn xộn thành bản phát lại tuần tự các lần thử của một người dùng khi có sự cố',
            ),
            B(
              'Synchronized retention: sharing the trace ID between Sentry and the trace backend lets both systems expire the same request together, so data-deletion requests and retention windows can be managed from a single setting',
              'Đồng bộ thời hạn lưu trữ: dùng chung trace ID giữa Sentry và kho trace giúp hai hệ thống cùng hết hạn một request một lúc, nhờ đó yêu cầu xóa dữ liệu và thời gian giữ log cấu hình được tại một nơi',
            ),
            B(
              'Two-way navigation across pillars: <code>request_id</code> jumps from Sentry to every log line of that request, <code>sentryEventId</code> jumps from logs to the grouped issue, and <code>trace_id</code> opens the waterfall',
              'Khả năng đi hai chiều giữa các trụ cột: <code>request_id</code> nhảy từ Sentry sang mọi dòng log của request đó, <code>sentryEventId</code> nhảy từ log tới issue đã gom nhóm, còn <code>trace_id</code> mở biểu đồ thác',
            ),
          ],
          correct: 3,
          explanation: EX(
            'This closes the loop across all four pillars with shared join keys: from a Sentry issue you grab <code>request_id</code> to read every log line written before the failure, from a log line <code>sentryEventId</code> opens the grouped issue with stack, breadcrumbs, and user count, <code>trace_id</code> opens the waterfall, and a user\'s screenshot of <code>X-Request-ID</code> is the entry point to all three. Put the IDs in log lines first — once they are logged, every jump works even by copy-paste, whereas fancy dashboard links are useless if the logs cannot be correlated.',
            'Đoạn mã khép kín cả bốn trụ cột bằng các khóa nối dùng chung: từ issue Sentry bạn lấy <code>request_id</code> sang kho log xem mọi dòng ghi trước khi lỗi nổ, từ dòng log dùng <code>sentryEventId</code> mở thẳng issue đã gom nhóm kèm stack, breadcrumb và số người dùng, <code>trace_id</code> mở biểu đồ thác, còn ảnh chụp <code>X-Request-ID</code> của người dùng là cửa vào cả ba. Hãy đưa các ID vào log trước tiên — khi đã có trong log thì mọi bước nhảy đều khả thi kể cả bằng cách chép-dán, còn các đường nối đẹp trên dashboard sẽ vô dụng nếu log không nối được.',
          ),
        }),

        mcq({
          prompt: B(
            'Two projects. Project A has no Sentry DSN configured at all. Project B has Sentry running, 40,000 unresolved issues, an inbox nobody has opened since March and alerts routed to a Slack channel that was archived. Which is in the worse state, and why?',
            'Hai dự án. Dự án A không hề cấu hình DSN Sentry nào. Dự án B có Sentry đang chạy, 40.000 issue chưa xử lý, một hộp thư chẳng ai mở từ tháng Ba và các cảnh báo được định tuyến vào một kênh Slack đã lưu trữ. Cái nào ở trạng thái tệ hơn, và vì sao?',
          ),
          options: [
            B(
              'B is worse. A has a known gap everyone plans around; B creates false confidence so engineers stop logging because "Sentry will catch it", displacing the habits that actually surface failures',
              'B tệ hơn. A là lỗ hổng đã biết để mọi người tự bù đắp; B tạo niềm tin sai khiến kỹ sư thôi ghi log vì nghĩ "Sentry sẽ bắt", làm mất đi những thói quen lẽ ra giúp phát hiện sự cố',
            ),
            B(
              'A is worse, because B at least captures and retains every event so the team can triage the backlog whenever time opens up, whereas A permanently loses every error thrown while the DSN is missing',
              'A tệ hơn, vì B ít ra vẫn thu và lưu lại mọi sự kiện để nhóm đem ra phân loại bất cứ lúc nào rảnh, trong khi A mất vĩnh viễn toàn bộ lỗi xảy ra trong thời gian chưa cấu hình DSN',
            ),
            B(
              'They are practically equivalent: neither drives engineering action, so their operational impact matches and the only real difference is that B pays for hosting',
              'Hai dự án tương đương nhau trên thực tế: không cái nào dẫn tới hành động sửa lỗi nên tác động vận hành như nhau, khác biệt duy nhất chỉ là B tốn chi phí vận hành',
            ),
            B(
              'B is worse strictly for a quota reason: 40,000 unresolved issues fill the project\'s storage cap so Sentry rejects new error events at ingest, meaning clearing the backlog is enough to restore monitoring',
              'B tệ hơn thuần túy vì lý do hạn ngạch: 40.000 issue chưa xử lý làm đầy trần lưu trữ khiến Sentry từ chối nạp sự kiện lỗi mới, nên chỉ cần đóng bớt tồn đọng là khôi phục được khả năng giám sát',
            ),
          ],
          correct: 0,
          explanation: EX(
            'In B, postmortems even record "we should have seen this in Sentry" without asking whether anyone was looking — an error tracker paired with a real triage habit beats a better-configured one nobody opens. Every observability system decays toward this state because muting is easy and re-enabling requires noticing. The defense is a habit: whenever you disable a check, document what you gave up, the manual fallback, and how to re-arm it. A documented gap is a conscious decision; an undocumented silent tool looks indistinguishable from working.',
            'Ở B, biên bản hậu sự cố thậm chí còn ghi "lẽ ra phải thấy trên Sentry" mà không ai hỏi có ai đang xem hay không — một bộ theo dõi lỗi có thói quen phân loại đều đặn đáng giá hơn nhiều một hệ thống cấu hình đẹp nhưng bị bỏ hoang. Mọi hệ thống quan trắc đều trượt dần về trạng thái này vì tắt tiếng thì dễ còn bật lại cần có người để ý. Cách chống đỡ là kỷ luật ghi nhận: mỗi khi tắt một phép kiểm, hãy ghi rõ cái giá đánh đổi, phương án thay thế thủ công và cách bật lại. Lỗ hổng được ghi chép là một quyết định có ý thức; công cụ im lặng không ai biết thì trông chẳng khác gì đang chạy tốt.',
          ),
        }),
        // ── Chương 8 — kiểm tra sức khoẻ ─────────────────────────────────
        mcq({
          prompt: B(
            'Four probes can be asked four different questions. Which pairing of question to consequence is right?',
            'Bốn lượt thăm dò có thể hỏi bốn câu khác nhau. Cách ghép CÂU HỎI với HỆ QUẢ nào là đúng?',
          ),
          options: [
            B(
              'Liveness asks "should I receive traffic?" and removes the pod from the load balancer on failure, while readiness asks "am I wedged?" and triggers a container restart; startup simply delays both checks by a fixed timer',
              'Liveness hỏi "tôi có nên nhận lưu lượng không?" và gỡ bản chạy khỏi bộ cân bằng tải khi trượt, còn readiness hỏi "tôi có bị treo không?" và kích hoạt khởi động lại; startup chỉ hoãn cả hai bằng một bộ hẹn giờ cố định',
            ),
            B(
              'Liveness asks "is this process wedged?" (fail = restart, so no external dependencies). Readiness asks "should I get traffic?" (fail = pull from load balancer, do not restart; dependency checks go here). Startup delays both until boot finishes; deep checks are for humans only',
              'Liveness hỏi "tiến trình có bị treo không?" (trượt = khởi động lại, nên không kiểm phụ thuộc ngoài). Readiness hỏi "có nên nhận lưu lượng không?" (trượt = rút khỏi cân bằng tải, không khởi động lại; kiểm phụ thuộc đặt ở đây). Startup hoãn cả hai khi đang lên; kiểm sâu chỉ dành cho người',
            ),
            B(
              'All four ask the same health question at increasing depth, and the orchestrator picks the remediation purely from the restart policy: whichever endpoint fails simply marks the container unhealthy and triggers the same recovery path',
              'Cả bốn đều hỏi cùng một câu ở độ sâu tăng dần, và bộ điều phối chọn cách xử lý thuần túy theo chính sách khởi động lại: bất kể endpoint nào trượt cũng chỉ đánh dấu container không khỏe và chạy cùng một kịch bản khôi phục',
            ),
            B(
              'Liveness and readiness trigger the same orchestrator action and differ only in what they inspect; the real split is that deep checks alone may contact external dependencies while startup probes alone may exceed the default timeout',
              'Liveness và readiness kích hoạt cùng một hành động điều phối và chỉ khác ở nội dung kiểm tra; điểm tách biệt thật sự là chỉ phép kiểm sâu mới được chạm phụ thuộc ngoài còn chỉ lượt startup mới được chạy quá thời gian chờ mặc định',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The two failing actions are OPPOSITE, and that is the entire reason the probes exist separately. Consider Postgres being briefly unreachable: with a liveness probe that checks the database, every container fails, every one is killed and restarted, they all reconnect at once, and the database that was already struggling now takes a connection storm from every restarting instance. A twenty-second hiccup becomes a ten-minute outage caused entirely by the health check. With liveness independent of the database, the containers stay up, readiness fails, traffic stops, Postgres recovers, and a twenty-second hiccup is a twenty-second hiccup.' +
              sim('observability-health', 'obs-8-2-tu-ban-vao-chan', 'Watch a probe restart a healthy service'),
            'Hai hành động khi trượt là NGƯỢC NHAU, và đó là toàn bộ lý do hai lượt thăm dò này tồn tại riêng. Hãy hình dung Postgres tạm thời không với tới được: với một lượt liveness có kiểm cơ sở dữ liệu thì mọi container đều trượt, mọi cái đều bị giết rồi khởi động lại, tất cả cùng lúc kết nối lại, và cái cơ sở dữ liệu vốn đã chật vật giờ hứng một cơn bão kết nối từ mọi bản chạy đang khởi động. Một cú nấc hai mươi giây thành một cú sập mười phút, do chính phép kiểm sức khoẻ gây ra. Với liveness độc lập khỏi cơ sở dữ liệu thì các container vẫn sống, readiness trượt, lưu lượng dừng, Postgres hồi lại, và một cú nấc hai mươi giây vẫn chỉ là một cú nấc hai mươi giây.' +
              sim('observability-health', 'obs-8-2-tu-ban-vao-chan', 'Xem một lượt thăm dò khởi động lại một dịch vụ khoẻ mạnh'),
          ),
        }),

        mcq({
          prompt: B(
            'Your orchestrator\'s liveness probe has a 10-second timeout and calls an unconditional' + code("app.get('/health/live', (_req, res) => res.json({ status: 'ok' }));") + 'A runaway regex stalls the event loop for 6 seconds at a time, starving users, then briefly frees it. What does the probe do, and how do you make liveness catch this?',
            'Lượt thăm dò liveness của bộ điều phối có thời gian chờ 10 giây và gọi một handler vô điều kiện' + code("app.get('/health/live', (_req, res) => res.json({ status: 'ok' }));") + 'Một biểu thức chính quy chạy loạn làm vòng lặp sự kiện khựng từng đợt 6 giây, khiến người dùng chờ mòn mỏi, rồi nhả ra trong chốc lát. Lượt thăm dò làm gì, và làm sao để liveness bắt được tình trạng này?',
          ),
          options: [
            B(
              'It fails immediately during each stall, because Node\'s HTTP server cannot run the handler while the loop is blocked and actively rejects incoming sockets with <code>ECONNREFUSED</code>, so the unconditional probe already detects stalls',
              'Nó trượt ngay lập tức trong mỗi đợt khựng, vì máy chủ HTTP của Node không chạy được handler lúc vòng lặp bị chặn và lập tức từ chối kết nối mới bằng <code>ECONNREFUSED</code>, nên lượt thăm dò vô điều kiện vốn đã bắt được',
            ),
            B(
              'It returns 200 from Express\'s built-in response cache for idempotent GET routes while the loop is frozen; disabling response caching on health endpoints forces the probe to fail on every stall and lets the orchestrator drain the container cleanly',
              'Nó trả 200 từ bộ đệm phản hồi tích hợp sẵn của Express dành cho các route GET bất biến trong lúc vòng lặp đứng yên; tắt bộ đệm phản hồi trên route sức khỏe sẽ buộc lượt thăm dò trượt ở mỗi đợt khựng để bộ điều phối thay thế container',
            ),
            B(
              'It fails on every check, but as a timeout rather than HTTP 503: the kernel accepts TCP and then drops the connection after 5 seconds, which makes orchestrators deduct two failures per attempt from the configured retry budget',
              'Nó trượt ở mọi lần kiểm, nhưng dưới dạng hết giờ chứ không phải mã 503: nhân hệ điều hành nhận kết nối TCP rồi cắt sau 5 giây, khiến bộ điều phối trừ hai lần trượt cho mỗi lượt thăm dò vào ngân sách thử lại',
            ),
            B(
              'It still passes: the kernel accepts TCP and the handler returns 200 once the 6-second stall finishes before the 10-second timeout. Return 503 when event-loop lag p99 crosses a high threshold like 5000 ms (well above GC pauses)',
              'Nó vẫn đậu: nhân hệ điều hành nhận kết nối TCP và handler trả 200 ngay khi đợt khựng 6 giây kết thúc trước hạn chờ 10 giây. Hãy trả 503 khi độ trễ vòng lặp p99 vượt ngưỡng cao như 5000 ms (vượt xa các nhịp GC bình thường)',
            ),
          ],
          correct: 3,
          explanation: EX(
            'If the loop wedges permanently (longer than the 10-second timeout), the probe times out and fails anyway. The blind spot is severe recurring stalls shorter than the probe timeout: the kernel queues the TCP connection and the unconditional handler cheerfully replies 200 as soon as the 6-second block ends. Having <code>/health/live</code> inspect <code>monitorEventLoopDelay</code> p99 catches that state the moment the loop briefly frees up, returning 503 so an orchestrator (such as Kubernetes) can restart the pod. Keep the threshold generous (e.g., 5000 ms vs ~1 ms normal p99) so a GC pause or large <code>JSON.parse</code> never restarts a healthy container. Note also that standalone Docker Compose only marks a container unhealthy and does not auto-restart it without an orchestrator or sidecar.',
            'Nếu vòng lặp treo vĩnh viễn (lâu hơn thời gian chờ 10 giây) thì lượt thăm dò tự hết giờ và trượt. Điểm mù nằm ở các đợt khựng nặng nhưng ngắn hơn timeout: nhân hệ điều hành giữ kết nối TCP trong hàng đợi và handler vô điều kiện vẫn vui vẻ trả 200 ngay khi đợt khựng 6 giây kết thúc. Cho <code>/health/live</code> đọc p99 từ <code>monitorEventLoopDelay</code> giúp bắt đúng trạng thái này ngay khi vòng lặp vừa nhả ra, trả 503 để bộ điều phối (như Kubernetes) khởi động lại. Đặt ngưỡng thật rộng (chẳng hạn 5000 ms so với p99 bình thường ~1 ms) để một nhịp GC hay <code>JSON.parse</code> lớn không khởi động lại nhầm container khỏe. Lưu ý thêm: Docker Compose chạy lẻ chỉ đánh dấu unhealthy chứ không tự khởi động lại nếu thiếu bộ điều phối.',
          ),
        }),

        mcq({
          prompt: B(
            'Your service runs in Docker Compose with default stop settings. Your graceful shutdown fails readiness, waits 10 seconds for the load balancer to notice, then closes the server. Your slowest request is a 25-second LLM call. Deploys still cut requests off, and the last few seconds of log are missing every time. Why?',
            'Dịch vụ của bạn chạy bằng Docker Compose với cấu hình dừng mặc định. Phần tắt máy êm cho readiness trượt, chờ 10 giây để bộ cân bằng tải nhận ra, rồi đóng máy chủ. Request chậm nhất của bạn là một lời gọi LLM 25 giây. Các lần deploy vẫn cắt ngang request, và mấy giây log cuối cùng lần nào cũng mất. Vì sao?',
          ),
          options: [
            B(
              'Because <code>server.close()</code> refuses to finish while idle keep-alive sockets stay open, blocking process exit until clients disconnect; adding <code>server.closeIdleConnections()</code> immediately resolves both the severed requests and the missing log lines',
              'Vì <code>server.close()</code> không thể kết thúc khi các kết nối keep-alive nhàn rỗi còn mở, giữ chặt tiến trình cho tới khi client ngắt; gọi thêm <code>server.closeIdleConnections()</code> sẽ giải quyết ngay cả lỗi cắt request lẫn mất log',
            ),
            B(
              'Because the drain sleep starts before the load balancer has actually observed a failed readiness probe, so traffic keeps arriving during the sleep; delaying the timer until after the first 503 response fixes the cutoffs and log loss',
              'Vì lệnh ngủ rút lưu lượng chạy trước khi bộ cân bằng tải thật sự thấy một lượt readiness trượt, nên request vẫn đổ vào trong lúc ngủ; dời bộ đếm giờ sang sau phản hồi 503 đầu tiên sẽ hết cắt request và hết mất log',
            ),
            B(
              'Docker sends <code>SIGKILL</code> 10 seconds after <code>SIGTERM</code> by default, so your 10-second drain eats the whole budget, killing in-flight calls and discarding buffered stdout. Raise <code>stop_grace_period</code> past drain plus slowest request',
              'Docker mặc định gửi <code>SIGKILL</code> sau <code>SIGTERM</code> đúng 10 giây, nên 10 giây rút lưu lượng ăn sạch ngân sách, giết request đang chạy và vứt mất stdout còn trong đệm. Hãy nâng <code>stop_grace_period</code> vượt tổng thời gian rút cộng request chậm nhất',
            ),
            B(
              'Because the outbound LLM call has no request timeout of its own, allowing calls started before <code>SIGTERM</code> to outlive any shutdown hook; capping the LLM timeout at 25 seconds below nginx\'s 30 seconds avoids needing to change the container grace period',
              'Vì lời gọi LLM ra ngoài không có thời gian chờ riêng, khiến các gọi bắt đầu trước <code>SIGTERM</code> sống lâu hơn mọi móc tắt máy; đặt timeout LLM ở 25 giây thấp hơn ngưỡng 30 giây của nginx sẽ không cần đụng tới khoảng ân hạn của container',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Docker\'s default <code>stop_grace_period</code> is 10 seconds, and your drain sleep comes out of that same 10-second budget — so the moment the drain ends, <code>SIGKILL</code> terminates the process immediately, cutting off any 25-second LLM call and dropping buffered stdout logs before they flush. Set <code>stop_grace_period</code> comfortably above drain plus your slowest request (e.g., 40 seconds here) and add an internal <code>setTimeout(process.exit)</code> backstop so a hung shutdown still ends on your terms. The drain itself is still necessary because load balancers learn you are unready by polling (minimum wait = readiness interval × failure threshold + margin).',
            'Mặc định <code>stop_grace_period</code> của Docker là 10 giây, và 10 giây ngủ rút lưu lượng ăn vào đúng ngân sách đó — nên vừa hết ngủ là <code>SIGKILL</code> giết cứng tiến trình, cắt ngang lời gọi LLM 25 giây và bỏ luôn phần stdout còn nằm trong bộ đệm chưa kịp xả. Hãy đặt <code>stop_grace_period</code> vượt thoải mái tổng thời gian rút lưu lượng cộng request chậm nhất (chẳng hạn 40 giây ở đây) và thêm chốt <code>setTimeout(process.exit)</code> để một lần tắt bị treo vẫn kết thúc theo chủ định của bạn. Bản thân bước rút lưu lượng vẫn cần vì bộ cân bằng tải phát hiện chưa sẵn sàng bằng cách hỏi định kỳ (thời gian chờ tối thiểu = chu kỳ readiness × ngưỡng trượt + biên an toàn).',
          ),
        }),

        mcq({
          prompt: B(
            'A container runs under an orchestrator that replaces unhealthy containers and takes 50 seconds to cold-boot on a busy VPS. Its healthcheck is <code>interval: 10s</code>, <code>retries: 3</code>, <code>start_period: 15s</code>. What happens, and what are the two things to change?',
            'Một container chạy dưới bộ điều phối tự thay thế container không khỏe và mất 50 giây để khởi động nguội trên một VPS đang bận. Healthcheck của nó là <code>interval: 10s</code>, <code>retries: 3</code>, <code>start_period: 15s</code>. Chuyện gì xảy ra, và hai thứ cần đổi là gì?',
          ),
          options: [
            B(
              'A boot loop: only the 10-second check is ignored, then failures at 20s, 30s, and 40s mark it unhealthy and kill it before the 50-second boot finishes. Double <code>start_period</code> past worst-case boot time, and bind the listening port last',
              'Vòng lặp khởi động: chỉ lượt giây 10 được bỏ qua, còn ba lượt trượt ở giây 20, 30 và 40 giết container trước khi khởi động 50 giây kịp xong. Đặt <code>start_period</code> gấp đôi mức lên tệ nhất và mở cổng sau cùng',
            ),
            B(
              'Nothing breaks: <code>start_period</code> suppresses unhealthy transitions indefinitely until the first 200 response arrives, so a booting container can never be killed; the only useful tweaks are widening <code>interval</code> and lowering <code>retries</code> to cut log noise',
              'Chẳng có gì hỏng: <code>start_period</code> chặn vĩnh viễn việc chuyển sang trạng thái không khỏe cho tới khi có phản hồi 200 đầu tiên, nên container đang lên không bao giờ bị giết; hai chỗ nên chỉnh chỉ là tăng <code>interval</code> và giảm <code>retries</code> để đỡ nhiễu log',
            ),
            B(
              'The orchestrator marks it unhealthy at 40 seconds, stops probing, and leaves the container running once it finishes booting at 50 seconds; the two fixes are raising <code>timeout</code> to 60 seconds and switching the restart policy to <code>on-failure</code>',
              'Bộ điều phối đánh dấu không khỏe ở giây 40, ngừng thăm dò rồi để container tiếp tục chạy sau khi lên xong ở giây 50; hai chỗ cần sửa là nâng <code>timeout</code> lên 60 giây và đổi chính sách khởi động lại sang <code>on-failure</code>',
            ),
            B(
              'Early probes time out rather than return 503, and orchestrators do not count timeouts against <code>retries</code> until the app binds a socket; the container boots normally, and the two fixes are raising <code>timeout</code> and adding a startup route',
              'Các lượt thăm dò sớm hết giờ thay vì trả 503, và bộ điều phối không tính hết giờ vào <code>retries</code> khi cổng chưa mở; chỉ cần nâng <code>timeout</code> và thêm route khởi động',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Do the timeline arithmetic: at 10s the check is inside <code>start_period</code> (10 &lt; 15) and ignored; at 20s, 30s, and 40s it fails three consecutive times outside <code>start_period</code>, hitting <code>retries: 3</code> ten seconds before the 50-second cold boot completes. An orchestrator (or autoheal sidecar) that replaces unhealthy containers kills it and restarts the same 50-second boot forever. (Note: standalone <code>docker compose</code> only marks the container unhealthy without restarting it, which still breaks <code>service_healthy</code> dependencies.) Fix both halves of the startup window: set <code>start_period</code> comfortably above worst observed boot time, and bind the port LAST — after DB connection, config load, and route registration — so the server never accepts connections it cannot serve.',
            'Tính từng mốc thời gian: ở giây 10 lượt kiểm nằm trong <code>start_period</code> (10 &lt; 15) nên bỏ qua; ở giây 20, 30 và 40 nó trượt ba lần liên tiếp ngoài <code>start_period</code>, chạm đúng <code>retries: 3</code> trước khi quá trình khởi động 50 giây hoàn tất những 10 giây. Bộ điều phối (hoặc sidecar autoheal) tự thay thế container không khỏe sẽ giết và khởi động lại mãi. (Lưu ý: <code>docker compose</code> chạy lẻ chỉ đánh dấu unhealthy chứ không tự khởi động lại, nhưng vẫn làm hỏng các phụ thuộc <code>service_healthy</code>.) Sửa cả hai nửa cửa sổ khởi động: đặt <code>start_period</code> vượt thoải mái thời gian khởi động tệ nhất từng thấy, và mở cổng sau cùng — sau khi kết nối DB, nạp cấu hình và đăng ký route — để máy chủ không bao giờ nhận kết nối khi chưa sẵn sàng.',
          ),
        }),

        mcq({
          prompt: B(
            'Choose the TWO things a health probe must NOT do. (choose TWO)',
            'Chọn HAI thứ mà một lượt thăm dò sức khoẻ KHÔNG được làm. (chọn HAI)',
          ),
          options: [
            B(
              'Return a non-2xx status code such as 503 whenever the response body reports an unhealthy state, so orchestrators and humans agree',
              'Trả về mã trạng thái khác 2xx như 503 mỗi khi phần thân báo trạng thái không khỏe, để bộ điều phối và con người thấy cùng một kết quả',
            ),
            B(
              'Require authentication — a token that expires at 3am for reasons unrelated to health takes the probe down with it',
              'Đòi xác thực — một cái token hết hạn lúc 3 giờ sáng vì những lý do chẳng liên quan gì tới sức khoẻ sẽ kéo lượt thăm dò chết theo',
            ),
            B(
              'Read a gauge that another part of the process maintains, because the value may be stale relative to the moment the probe runs',
              'Đọc một cái gauge do một phần khác của tiến trình duy trì, vì giá trị ấy có thể đã cũ so với thời điểm lượt thăm dò chạy',
            ),
            B(
              'WRITE — a probe that INSERTs to prove the database works writes once every fifteen seconds forever, from every instance',
              'GHI — một lượt thăm dò chèn một bản ghi để chứng minh cơ sở dữ liệu chạy được sẽ ghi mười lăm giây một lần, mãi mãi, từ mọi bản chạy',
            ),
          ],
          correct: [1, 3],
          explanation: EX(
            'The list of things a health probe must NOT do is short: no authentication, no writes, nothing slow (a 15-second interval with a 5-second timeout leaves no room for a 4-second check), and no cascading into downstream readiness probes (one slow leaf would mark the whole tree unready). Check only what YOU need. By contrast, both the first option (returning 503 when unhealthy so status code and body match — never 200 with <code>{"status":"error"}</code>) and reading an in-process gauge (like event-loop lag) are good probe practices.',
            'Danh sách những thứ một lượt thăm dò sức khỏe KHÔNG được làm thì ngắn: không đòi xác thực, không ghi dữ liệu, không làm việc chậm (chu kỳ 15 giây với timeout 5 giây không chịu nổi phép kiểm 4 giây), và không kiểm dây chuyền sang readiness của dịch vụ phía dưới (một nút lá chậm sẽ kéo cả cây thành chưa sẵn sàng). Chỉ kiểm những gì chính bạn cần. Ngược lại, cả việc trả mã 503 khi không khỏe để mã trạng thái khớp phần thân (tuyệt đối không trả 200 kèm <code>{"status":"error"}</code>) lẫn việc đọc một gauge trong tiến trình (như độ trễ vòng lặp) đều là thực hành tốt.',
          ),
        }),

        mcq({
          prompt: B(
            'One command, run during an incident before touching anything:' + code(
              "curl -sS -o /dev/null -w \\\n" +
              "  'dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s code:%{http_code}\\n' \\\n" +
              '  https://cuongthai.com/api/v1/courses\n' +
              '\n' +
              'dns:0.021s tcp:0.089s tls:0.198s ttfb:0.412s code:200',
            ) + 'Which difference isolates the TLS handshake duration, and why can internal healthchecks still pass when DNS, TLS, or nginx is broken?',
            'Một câu lệnh, chạy trong lúc có sự cố trước khi đụng vào bất cứ thứ gì:' + code(
              "curl -sS -o /dev/null -w \\\n" +
              "  'dns:%{time_namelookup}s tcp:%{time_connect}s tls:%{time_appconnect}s ttfb:%{time_starttransfer}s code:%{http_code}\\n' \\\n" +
              '  https://cuongthai.com/api/v1/courses\n' +
              '\n' +
              'dns:0.021s tcp:0.089s tls:0.198s ttfb:0.412s code:200',
            ) + 'Hiệu nào cô lập thời lượng bắt tay TLS, và vì sao các phép kiểm nội bộ vẫn có thể đạt khi DNS, TLS hay nginx đang hỏng?',
          ),
          options: [
            B(
              '<code>time_connect</code> minus <code>time_namelookup</code> isolates the TLS handshake because TLS negotiation is bundled into the TCP handshake; internal checks only skip DNS and still exercise nginx and TLS on localhost',
              '<code>time_connect</code> trừ <code>time_namelookup</code> cô lập phần bắt tay TLS vì thương lượng TLS đi chung trong bắt tay TCP; phép kiểm nội bộ chỉ bỏ qua DNS nhưng vẫn đi qua nginx và TLS trên localhost',
            ),
            B(
              '<code>http_code</code> isolates both slow and expired TLS because curl always finishes the request and prints status 495 or 526; internal checks miss it because they read JSON body fields rather than HTTP status codes',
              '<code>http_code</code> cô lập cả TLS chậm lẫn hết hạn vì curl luôn chạy xong request rồi in mã 495 hoặc 526; phép kiểm nội bộ bỏ sót vì chúng chỉ đọc trường JSON trong phần thân chứ không kiểm mã trạng thái HTTP',
            ),
            B(
              '<code>time_appconnect - time_connect</code> isolates the TLS handshake (curl timers are cumulative). Internal checks hit Node directly, bypassing DNS, TLS, and nginx, covering only the app slice of <code>ttfb - time_appconnect</code>',
              '<code>time_appconnect - time_connect</code> cô lập bắt tay TLS (mốc curl cộng dồn). Phép kiểm nội bộ gọi thẳng vào Node, bỏ qua DNS, TLS và nginx, chỉ phủ phần app trong <code>ttfb - time_appconnect</code>',
            ),
            B(
              '<code>time_namelookup</code> isolates the TLS handshake because curl looks up the certificate issuer\'s OCSP responder before opening TCP; internal checks stay green because container resolvers cache the certificate locally',
              '<code>time_namelookup</code> cô lập bắt tay TLS vì curl phải phân giải tên máy chủ OCSP của bên cấp chứng chỉ trước khi mở TCP; phép kiểm nội bộ vẫn xanh vì bộ phân giải trong container đã lưu đệm sẵn chứng chỉ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Every <code>curl -w</code> timer is cumulative from transfer start: <code>time_namelookup</code> is DNS, <code>time_connect - time_namelookup</code> is TCP, <code>time_appconnect - time_connect</code> is the TLS handshake (and an expired certificate fails TLS verification outright with curl exit code 60 and <code>http_code</code> 000), and <code>time_starttransfer - time_appconnect</code> covers network round-trip, CDN/nginx, and your Node app. Docker healthchecks and localhost smoke tests hit Node directly, bypassing DNS, CDN, TLS, and nginx — so a passing 52-route smoke test and an expired certificate are completely compatible. Pair internal checks with at least one external HTTPS check and a certificate-expiry monitor.',
            'Mọi mốc thời gian của <code>curl -w</code> đều cộng dồn từ lúc bắt đầu: <code>time_namelookup</code> là DNS, <code>time_connect - time_namelookup</code> là TCP, <code>time_appconnect - time_connect</code> là bắt tay TLS (còn chứng chỉ hết hạn sẽ làm curl trượt xác thực ngay với mã thoát 60 và <code>http_code</code> 000), và <code>time_starttransfer - time_appconnect</code> bao gồm thời gian mạng đi-về, CDN/nginx và ứng dụng Node. Healthcheck của Docker và phép kiểm khói gọi thẳng vào Node, bỏ qua DNS, CDN, TLS và nginx — nên kiểm khói 52 route đạt và chứng chỉ hết hạn hoàn toàn có thể xảy ra cùng lúc. Hãy kết hợp kiểm nội bộ với ít nhất một phép kiểm HTTPS từ bên ngoài và cảnh báo hạn chứng chỉ.',
          ),
        }),

        mcq({
          prompt: B(
            'Your only external uptime check runs from one GitHub Actions runner. It goes red. What should the alert say, and what is the quieter failure of a single-location checker?',
            'Phép kiểm sống-chết từ bên ngoài duy nhất của bạn chạy trên một máy chạy GitHub Actions. Nó đỏ. Cảnh báo nên nói gì, và cú hỏng LẶNG LẼ hơn của một bộ kiểm chỉ đặt ở một nơi là gì?',
          ),
          options: [
            B(
              'It should say "GitHub\'s runner cannot reach us" rather than "we are down". The quieter failure is the reverse: one region stays green while a routing fault cuts off an entire country. Alert on agreement across two or more locations',
              'Nó nên báo "máy chạy GitHub không tới được chúng ta" thay vì "chúng ta đang sập". Cú hỏng lặng lẽ hơn đi theo chiều ngược lại: một vùng vẫn xanh trong khi sự cố định tuyến cắt đứt cả một quốc gia. Hãy cảnh báo khi từ hai nơi trở lên cùng trượt',
            ),
            B(
              'It should say "the site is down", because to users an unreachable service is an outage regardless of which path broke; the quieter failure is that scheduled workflows can queue for minutes under load, so alerts arrive late rather than never',
              'Nó nên báo "trang đang sập", vì với người dùng một dịch vụ không vào được là sập bất kể chặng mạng nào lỗi; cú hỏng lặng lẽ hơn là workflow theo lịch có thể bị hoãn vài phút lúc hệ thống bận nên cảnh báo tới muộn',
            ),
            B(
              'It should only open a low-priority ticket instead of paging, because an external probe can never separate its own network from yours; the quieter failure is that GitHub disables scheduled workflows automatically on inactive repositories',
              'Nó chỉ nên mở một phiếu ưu tiên thấp thay vì gọi trực ban, vì phép kiểm bên ngoài không bao giờ tách được mạng của nó với mạng của bạn; cú hỏng lặng lẽ hơn là GitHub tự tắt workflow theo lịch trên các kho ít hoạt động',
            ),
            B(
              'It should say "DNS or TLS failure", since those are the only two layers a single external runner can isolate; the quieter failure is aggressive DNS caching in data-center resolvers, which delays detecting broken DNS records',
              'Nó nên báo "lỗi DNS hoặc TLS", vì đó là hai tầng duy nhất một máy chạy bên ngoài đơn lẻ cô lập được; cú hỏng lặng lẽ hơn là bộ phân giải ở trung tâm dữ liệu đệm DNS quá lâu khiến việc phát hiện bản ghi DNS lỗi bị chậm',
            ),
          ],
          correct: 0,
          explanation: EX(
            'A single checker only reports on the path from that location, and repeated false alarms from runner hiccups quickly train a team to ignore uptime alerts. Meanwhile, the quieter failure leaves your single probe green during a regional outage. Both halves of the other options mention real caveats (workflow queue delays, GitHub disabling cron on inactive repos, resolver caching), but the core failure mode of single-location monitoring is false-positive alarm fatigue in one direction and regional blindness in the other — solved by alerting only when multiple locations agree.',
            'Một bộ kiểm đơn lẻ chỉ nói về đường mạng từ đúng vị trí đó, và những lần báo động giả do trục trặc phía máy chạy sẽ nhanh chóng tập cho nhóm thói quen phớt lờ cảnh báo sống-chết. Ngược lại, cú hỏng lặng lẽ hơn khiến bộ kiểm duy nhất vẫn xanh suốt sự cố vùng miền. Các phương án kia có nhắc tới những lưu ý có thật (workflow bị trễ lịch, GitHub tắt cron trên kho ngủ đông, bộ phân giải đệm DNS), nhưng lỗi cốt lõi của việc đo từ một điểm là báo động giả gây chai lì ở một chiều và mù sự cố khu vực ở chiều kia — khắc phục bằng cách chỉ cảnh báo khi nhiều vị trí cùng trượt.',
          ),
        }),

        mcq({
          prompt: B(
            'You add a synthetic check that logs in with a real account, creates a note, reads it back and deletes it. Which set of rules keeps it from becoming its own incident?',
            'Bạn thêm một phép kiểm tổng hợp: đăng nhập bằng một tài khoản thật, tạo một ghi chú, đọc lại rồi xoá đi. Bộ quy tắc nào giữ cho nó khỏi trở thành một sự cố của chính nó?',
          ),
          options: [
            B(
              'Run every 30 seconds for fast detection, reuse a normal user account so the path matches real traffic, and send failures to the same channel as health probes',
              'Chạy mỗi 30 giây để phát hiện nhanh, dùng lại một tài khoản người dùng bình thường để đường chạy giống hệt tải thật, và gửi cảnh báo vào cùng kênh với các lượt thăm dò sức khỏe để trực ban chỉ cần xem một nơi',
            ),
            B(
              'Use a dedicated account excluded from business metrics, always clean up rows, run every 5 minutes instead of 30 seconds because it writes to production, and send failures to a dedicated alert channel',
              'Dùng một tài khoản riêng được loại khỏi phân tích và chỉ số nghiệp vụ, luôn dọn sạch bản ghi đã tạo, chạy 5 phút một lần thay vì 30 giây vì nó ghi vào production, và định tuyến lỗi sang một kênh cảnh báo riêng',
            ),
            B(
              'Run inside the container to avoid DNS and TLS noise, share credentials with the deploy smoke test to simplify key rotation, and skip deleting the synthetic notes so those rows act as an audit trail of the last passing run',
              'Chạy bên trong container để tránh nhiễu từ DNS và TLS, dùng chung thông tin đăng nhập với phép kiểm khói lúc deploy cho gọn việc xoay khóa, và bỏ bước xóa để các ghi chú tạo ra làm nhật ký chứng minh lần chạy đạt gần nhất',
            ),
            B(
              'Wire it directly into the readiness probe so the orchestrator pulls the container from the load balancer the second any user journey fails, giving automatic mitigation without needing a separate alert channel or scheduler',
              'Gắn thẳng nó vào lượt thăm dò readiness để bộ điều phối rút container khỏi bộ cân bằng tải ngay khi một hành trình người dùng hỏng, tự động ngăn ảnh hưởng mà không cần kênh cảnh báo hay bộ lập lịch riêng',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A synthetic check is a level-3 check ("a real user journey succeeds") that belongs outside on a schedule, not in a health probe — it writes, requires credentials that can expire at 3am, and is too slow for a 5-second probe timeout. Each rule prevents a self-inflicted incident: excluding the dedicated account keeps it from inflating business metrics like <code>notes_created_total</code>; cleaning up prevents slow-motion disk fill; a 5-minute cadence avoids hammering production with writes; and a dedicated alert channel reflects that a whole user journey is broken. Wiring it into readiness turns one broken feature into an automatic full traffic cutoff.',
            'Phép kiểm tổng hợp là phép kiểm mức 3 ("một hành trình người dùng thật chạy thông") phải chạy từ bên ngoài theo lịch chứ không đưa vào health probe — vì nó ghi dữ liệu, cần thông tin đăng nhập có thể hết hạn lúc 3 giờ sáng, và quá chậm với timeout 5 giây. Mỗi quy tắc đều ngăn một sự cố tự gây ra: tách tài khoản riêng để không thổi phồng chỉ số nghiệp vụ như <code>notes_created_total</code>; dọn sạch để không làm đầy đĩa âm thầm; giãn nhịp 5 phút để không giã lệnh ghi vào production; và kênh cảnh báo riêng vì cả một hành trình người dùng đã gãy. Đưa nó vào readiness sẽ biến một tính năng hỏng thành lệnh cắt sạch lưu lượng tự động.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Turn a list of spans into a tree, and find the time nobody accounted for (chapter 6).</b> <code>SPANS</code> is a flat array in the shape <code>ConsoleSpanExporter</code> actually prints on @opentelemetry/sdk-trace-node 2.11.0: the span\'s own id is <code>id</code> (there is no <code>spanId</code> field), its parent lives in <code>parentSpanContext.spanId</code> (there is no <code>parentSpanId</code>), and <code>timestamp</code> and <code>duration</code> are both in MICROSECONDS. Implement <code>phanTichTrace(spans)</code>.</p>' +
            '<ul>' +
            '<li>The root is the span with no <code>parentSpanContext</code>. Order children by <code>timestamp</code>, breaking ties by <code>id</code>.</li>' +
            '<li>A span whose parent id is not present in the array is an ORPHAN. Report it in <code>moCoi</code> — do not attach it to the root and do not drop it.</li>' +
            '<li><b>Self time</b> is the duration minus the time covered by the UNION of its children\'s intervals. The union is the whole point: five one-second queries running concurrently under a 1.1-second parent sum to five seconds of child time inside 1.1 seconds of wall clock, so a naive "sum the children" gives a negative self time and hides the parallelism.</li>' +
            '<li>Return the tree flattened in start order with a depth, plus every span\'s self time, plus the ROOT\'s self time as <code>gocRiengMs</code> — the unaccounted gap.</li>' +
            '</ul>' +
            '<p>Sorting by duration always puts the root first and is never the answer; sorting by self time is. Keep the given data and the printing block exactly as they are, and do not require anything outside Node\'s built-in modules.</p>',

            '<p><b>Câu 31 — Biến một danh sách span thành một cái cây, và tìm ra khoảng thời gian chẳng ai lý giải được (chương 6).</b> <code>SPANS</code> là một mảng phẳng theo đúng hình dạng mà <code>ConsoleSpanExporter</code> in ra thật trên @opentelemetry/sdk-trace-node 2.11.0: id của chính span nằm ở <code>id</code> (không có trường <code>spanId</code>), cha của nó nằm ở <code>parentSpanContext.spanId</code> (không có <code>parentSpanId</code>), còn <code>timestamp</code> và <code>duration</code> đều tính bằng MICRO GIÂY. Hãy cài đặt <code>phanTichTrace(spans)</code>.</p>' +
            '<ul>' +
            '<li>Gốc là span không có <code>parentSpanContext</code>. Sắp các span con theo <code>timestamp</code>, trùng thì sắp theo <code>id</code>.</li>' +
            '<li>Một span có id cha không hề xuất hiện trong mảng là một span MỒ CÔI. Hãy báo nó trong <code>moCoi</code> — đừng gắn nó vào gốc và đừng vứt nó đi.</li>' +
            '<li><b>Thời gian riêng</b> là thời lượng trừ đi phần thời gian được HỢP của các khoảng của các span con phủ lên. Phép hợp mới là điểm mấu chốt: năm truy vấn một giây chạy đồng thời dưới một span cha 1,1 giây cộng lại thành năm giây thời gian con nằm trong 1,1 giây đồng hồ tường, nên một phép "cộng các con" ngây thơ sẽ cho thời gian riêng ÂM và giấu mất tính song song.</li>' +
            '<li>Trả về cây đã làm phẳng theo thứ tự bắt đầu kèm độ sâu, cộng thời gian riêng của từng span, cộng thời gian riêng của GỐC dưới tên <code>gocRiengMs</code> — chính là cái khoảng trống chưa lý giải.</li>' +
            '</ul>' +
            '<p>Sắp theo thời lượng thì lúc nào cũng đẩy span gốc lên đầu và không bao giờ là đáp án; sắp theo thời gian riêng mới là. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không dùng gì ngoài các module có sẵn của Node.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const TRACE = \'9c42276d11a43860da6d10affcaea46e\';\n' +
            'const cha = (spanId) => ({ traceId: TRACE, spanId, traceFlags: 1, traceState: undefined });\n' +
            'const SPANS = [\n' +
            '  { traceId: TRACE, name: \'auth.verifyJwt\',             id: \'aa01\', parentSpanContext: cha(\'r000\'), timestamp: 1002000, duration: 4000 },\n' +
            '  { traceId: TRACE, name: \'POST modelapi.vn (b)\',       id: \'cc02\', parentSpanContext: cha(\'bb00\'), timestamp: 1060000, duration: 80000 },\n' +
            '  { traceId: TRACE, name: \'GET /api/v1/feed\',           id: \'r000\', parentSpanContext: undefined,   timestamp: 1000000, duration: 2100000 },\n' +
            '  { traceId: TRACE, name: \'prisma:query Post.findMany\', id: \'aa02\', parentSpanContext: cha(\'r000\'), timestamp: 1010000, duration: 30000 },\n' +
            '  { traceId: TRACE, name: \'embed.batch\',                id: \'bb00\', parentSpanContext: cha(\'r000\'), timestamp: 1050000, duration: 100000 },\n' +
            '  { traceId: TRACE, name: \'POST modelapi.vn (a)\',       id: \'cc01\', parentSpanContext: cha(\'bb00\'), timestamp: 1055000, duration: 90000 },\n' +
            '  { traceId: TRACE, name: \'response.serialise\',         id: \'aa03\', parentSpanContext: cha(\'r000\'), timestamp: 3092000, duration: 8000 },\n' +
            '  { traceId: TRACE, name: \'cache.warm\',                 id: \'zz99\', parentSpanContext: cha(\'ffff\'), timestamp: 1500000, duration: 12000 },\n' +
            '];\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const r = phanTichTrace(SPANS);\n' +
            'console.log(\'CÂY (theo thứ tự bắt đầu)\');\n' +
            'for (const h of r.hang) {\n' +
            '  console.log(\'  \' + \'  \'.repeat(h.sau) + h.name.padEnd(30 - h.sau * 2) +\n' +
            '    \' dur=\' + h.ms.toFixed(1) + \'ms self=\' + h.riengMs.toFixed(1) + \'ms\');\n' +
            '}\n' +
            'console.log(\'THEO SELF TIME\');\n' +
            'for (const h of [...r.hang].sort((a, b) => b.riengMs - a.riengMs || (a.id < b.id ? -1 : 1))) {\n' +
            '  console.log(\'  \' + h.riengMs.toFixed(1).padStart(8) + \'ms  \' + h.name);\n' +
            '}\n' +
            'console.log(\'khoang trong cua goc = \' + r.gocRiengMs.toFixed(1) + \'ms\');\n' +
            'console.log(\'mo coi = \' + JSON.stringify(r.moCoi.map((s) => s.name)));\n',
          expectedOutput:
            'CÂY (theo thứ tự bắt đầu)\n' +
            '  GET /api/v1/feed               dur=2100.0ms self=1958.0ms\n' +
            '    auth.verifyJwt               dur=4.0ms self=4.0ms\n' +
            '    prisma:query Post.findMany   dur=30.0ms self=30.0ms\n' +
            '    embed.batch                  dur=100.0ms self=10.0ms\n' +
            '      POST modelapi.vn (a)       dur=90.0ms self=90.0ms\n' +
            '      POST modelapi.vn (b)       dur=80.0ms self=80.0ms\n' +
            '    response.serialise           dur=8.0ms self=8.0ms\n' +
            'THEO SELF TIME\n' +
            '    1958.0ms  GET /api/v1/feed\n' +
            '      90.0ms  POST modelapi.vn (a)\n' +
            '      80.0ms  POST modelapi.vn (b)\n' +
            '      30.0ms  prisma:query Post.findMany\n' +
            '      10.0ms  embed.batch\n' +
            '       8.0ms  response.serialise\n' +
            '       4.0ms  auth.verifyJwt\n' +
            'khoang trong cua goc = 1958.0ms\n' +
            'mo coi = ["cache.warm"]\n',
          sampleSolution:
            'function phanTichTrace(spans) {\n' +
            '  const theoId = new Map(spans.map((s) => [s.id, s]));\n' +
            '  const con = new Map();\n' +
            '  const goc = [];\n' +
            '  const moCoi = [];\n' +
            '  for (const s of spans) {\n' +
            '    const pid = s.parentSpanContext ? s.parentSpanContext.spanId : null;\n' +
            '    if (pid === null) { goc.push(s); continue; }\n' +
            '    if (!theoId.has(pid)) { moCoi.push(s); continue; }\n' +
            '    if (!con.has(pid)) con.set(pid, []);\n' +
            '    con.get(pid).push(s);\n' +
            '  }\n' +
            '  for (const ds of con.values()) ds.sort((a, b) => a.timestamp - b.timestamp || (a.id < b.id ? -1 : 1));\n' +
            '\n' +
            '  const gop = (khoang) => {\n' +
            '    const ds = [...khoang].sort((a, b) => a[0] - b[0]);\n' +
            '    let tong = 0, dau = null, cuoi = null;\n' +
            '    for (const [s, e] of ds) {\n' +
            '      if (dau === null) { dau = s; cuoi = e; continue; }\n' +
            '      if (s > cuoi) { tong += cuoi - dau; dau = s; cuoi = e; }\n' +
            '      else if (e > cuoi) cuoi = e;\n' +
            '    }\n' +
            '    if (dau !== null) tong += cuoi - dau;\n' +
            '    return tong;\n' +
            '  };\n' +
            '\n' +
            '  const rieng = (s) => {\n' +
            '    const ds = con.get(s.id) ?? [];\n' +
            '    return s.duration - gop(ds.map((c) => [c.timestamp, c.timestamp + c.duration]));\n' +
            '  };\n' +
            '\n' +
            '  const hang = [];\n' +
            '  const di = (s, sau) => {\n' +
            '    hang.push({ sau, name: s.name, id: s.id, ms: s.duration / 1000, riengMs: rieng(s) / 1000 });\n' +
            '    for (const c of con.get(s.id) ?? []) di(c, sau + 1);\n' +
            '  };\n' +
            '  goc.sort((a, b) => a.timestamp - b.timestamp);\n' +
            '  for (const g of goc) di(g, 0);\n' +
            '\n' +
            '  return { hang, moCoi, gocRiengMs: goc.length ? rieng(goc[0]) / 1000 : 0 };\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Simulate the orchestrator, not the probe (chapter 8).</b> The scaffold gives you a world timeline, two probe implementations and a Docker-style healthcheck config. Implement <code>moPhong(endpoint, cfg)</code>, which plays the healthcheck forward and reports what Docker would actually do.</p>' +
            '<ul>' +
            '<li>The first check runs at <code>interval</code> seconds after the current container started, and every <code>interval</code> after that, up to <code>horizon</code>.</li>' +
            '<li>A check that is still inside <code>start_period</code> — <code>t &lt; containerStart + startPeriod</code> — does NOT count toward the retry budget, and resets the consecutive-failure counter to zero. A success also resets it.</li>' +
            '<li>Outside the start period, each failure increments the counter. On reaching <code>retries</code> the container is UNHEALTHY and the restart policy replaces it: a new container starts <code>restartDelay</code> seconds later, its own start period begins then, the counter resets, and checks resume one <code>interval</code> after the new start.</li>' +
            '<li>Return the log and the number of restarts.</li>' +
            '</ul>' +
            '<p>Run it for both endpoints and read the two restart counts against each other. One of them is what happens when the liveness probe checks a dependency, and one is what happens when it checks the process. That difference is the answer to the whole chapter.</p>' +
            '<p>Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Mô phỏng bộ điều phối, không phải lượt thăm dò (chương 8).</b> Phần khung cho bạn một dòng thời gian của thế giới, hai bản cài đặt lượt thăm dò và một cấu hình healthcheck kiểu Docker. Hãy cài đặt <code>moPhong(endpoint, cfg)</code>, thứ chạy tới phép kiểm sức khoẻ và báo lại điều Docker sẽ thật sự làm.</p>' +
            '<ul>' +
            '<li>Lượt kiểm đầu tiên chạy sau <code>interval</code> giây kể từ lúc container hiện tại khởi động, rồi cứ mỗi <code>interval</code> một lần, cho tới <code>horizon</code>.</li>' +
            '<li>Một lượt kiểm còn nằm trong <code>start_period</code> — <code>t &lt; lúcContainerKhởiĐộng + startPeriod</code> — thì KHÔNG tính vào ngân sách thử lại, và đặt lại bộ đếm trượt-liên-tiếp về 0. Một lượt thành công cũng đặt lại nó.</li>' +
            '<li>Ngoài khoảng khởi động, mỗi lần trượt là một lần tăng bộ đếm. Chạm tới <code>retries</code> thì container bị coi là UNHEALTHY và chính sách khởi động lại thay nó: một container mới khởi động sau <code>restartDelay</code> giây, khoảng khởi động của riêng nó bắt đầu từ đó, bộ đếm đặt lại, và các lượt kiểm tiếp tục sau một <code>interval</code> kể từ lần khởi động mới.</li>' +
            '<li>Trả về nhật ký và số lần khởi động lại.</li>' +
            '</ul>' +
            '<p>Hãy chạy nó cho cả hai endpoint rồi đọc hai con số khởi động lại đối chiếu nhau. Một cái là điều xảy ra khi lượt liveness đi kiểm một phụ thuộc, cái kia là điều xảy ra khi nó kiểm chính tiến trình. Đúng cái chênh lệch ấy là đáp án của cả chương.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const THE_GIOI = [\n' +
            '  { t: 0,   db: \'up\',   loop: \'ok\' },\n' +
            '  { t: 40,  db: \'down\', loop: \'ok\' },\n' +
            '  { t: 200, db: \'up\',   loop: \'ok\' },\n' +
            '  { t: 240, db: \'up\',   loop: \'wedged\' },\n' +
            '];\n' +
            'const trangThai = (t) => THE_GIOI.filter((e) => e.t <= t).pop();\n' +
            '\n' +
            'const PROBE = {\n' +
            '  \'/health\':      (w) => (w.loop === \'ok\' && w.db === \'up\') ? 200 : 503,\n' +
            '  \'/health/live\': (w) => (w.loop === \'ok\') ? 200 : 503,\n' +
            '};\n' +
            '\n' +
            'const CAU_HINH = { interval: 15, timeout: 5, retries: 3, startPeriod: 30, restartDelay: 2, horizon: 300 };\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'for (const ep of [\'/health\', \'/health/live\']) {\n' +
            '  const r = moPhong(ep, CAU_HINH);\n' +
            '  console.log(\'=== \' + ep + \' ===\');\n' +
            '  for (const d of r.nhatKy) console.log(\'  \' + d);\n' +
            '  console.log(\'  SO LAN KHOI DONG LAI = \' + r.soLanTraiLai);\n' +
            '}\n',
          expectedOutput:
            '=== /health ===\n' +
            '  t=15s /health -> 200 truot=0\n' +
            '  t=30s /health -> 200 truot=0\n' +
            '  t=45s /health -> 503 truot=1/3\n' +
            '  t=60s /health -> 503 truot=2/3\n' +
            '  t=75s /health -> 503 truot=3/3\n' +
            '  t=75s UNHEALTHY -> khoi dong lai (lan 1)\n' +
            '  t=92s /health -> 503 (trong start_period, KHONG tinh) truot=0\n' +
            '  t=107s /health -> 503 truot=1/3\n' +
            '  t=122s /health -> 503 truot=2/3\n' +
            '  t=137s /health -> 503 truot=3/3\n' +
            '  t=137s UNHEALTHY -> khoi dong lai (lan 2)\n' +
            '  t=154s /health -> 503 (trong start_period, KHONG tinh) truot=0\n' +
            '  t=169s /health -> 503 truot=1/3\n' +
            '  t=184s /health -> 503 truot=2/3\n' +
            '  t=199s /health -> 503 truot=3/3\n' +
            '  t=199s UNHEALTHY -> khoi dong lai (lan 3)\n' +
            '  t=216s /health -> 200 truot=0\n' +
            '  t=231s /health -> 200 truot=0\n' +
            '  t=246s /health -> 503 truot=1/3\n' +
            '  t=261s /health -> 503 truot=2/3\n' +
            '  t=276s /health -> 503 truot=3/3\n' +
            '  t=276s UNHEALTHY -> khoi dong lai (lan 4)\n' +
            '  t=293s /health -> 503 (trong start_period, KHONG tinh) truot=0\n' +
            '  SO LAN KHOI DONG LAI = 4\n' +
            '=== /health/live ===\n' +
            '  t=15s /health/live -> 200 truot=0\n' +
            '  t=30s /health/live -> 200 truot=0\n' +
            '  t=45s /health/live -> 200 truot=0\n' +
            '  t=60s /health/live -> 200 truot=0\n' +
            '  t=75s /health/live -> 200 truot=0\n' +
            '  t=90s /health/live -> 200 truot=0\n' +
            '  t=105s /health/live -> 200 truot=0\n' +
            '  t=120s /health/live -> 200 truot=0\n' +
            '  t=135s /health/live -> 200 truot=0\n' +
            '  t=150s /health/live -> 200 truot=0\n' +
            '  t=165s /health/live -> 200 truot=0\n' +
            '  t=180s /health/live -> 200 truot=0\n' +
            '  t=195s /health/live -> 200 truot=0\n' +
            '  t=210s /health/live -> 200 truot=0\n' +
            '  t=225s /health/live -> 200 truot=0\n' +
            '  t=240s /health/live -> 503 truot=1/3\n' +
            '  t=255s /health/live -> 503 truot=2/3\n' +
            '  t=270s /health/live -> 503 truot=3/3\n' +
            '  t=270s UNHEALTHY -> khoi dong lai (lan 1)\n' +
            '  t=287s /health/live -> 503 (trong start_period, KHONG tinh) truot=0\n' +
            '  SO LAN KHOI DONG LAI = 1\n',
          sampleSolution:
            'function moPhong(endpoint, cfg) {\n' +
            '  const probe = PROBE[endpoint];\n' +
            '  const nhatKy = [];\n' +
            '  let batDau = 0;          // thời điểm container hiện tại khởi động\n' +
            '  let truot = 0;           // số lượt trượt LIÊN TIẾP đã tính\n' +
            '  let soLanTraiLai = 0;\n' +
            '  let t = batDau + cfg.interval;\n' +
            '\n' +
            '  while (t <= cfg.horizon) {\n' +
            '    const ma = probe(trangThai(t));\n' +
            '    const trongKhoiDong = t < batDau + cfg.startPeriod;\n' +
            '    if (ma === 200) {\n' +
            '      truot = 0;\n' +
            '      nhatKy.push(`t=${t}s ${endpoint} -> 200 truot=0`);\n' +
            '    } else if (trongKhoiDong) {\n' +
            '      truot = 0;\n' +
            '      nhatKy.push(`t=${t}s ${endpoint} -> ${ma} (trong start_period, KHONG tinh) truot=0`);\n' +
            '    } else {\n' +
            '      truot++;\n' +
            '      nhatKy.push(`t=${t}s ${endpoint} -> ${ma} truot=${truot}/${cfg.retries}`);\n' +
            '      if (truot >= cfg.retries) {\n' +
            '        soLanTraiLai++;\n' +
            '        nhatKy.push(`t=${t}s UNHEALTHY -> khoi dong lai (lan ${soLanTraiLai})`);\n' +
            '        batDau = t + cfg.restartDelay;\n' +
            '        truot = 0;\n' +
            '        t = batDau + cfg.interval;\n' +
            '        continue;\n' +
            '      }\n' +
            '    }\n' +
            '    t += cfg.interval;\n' +
            '  }\n' +
            '  return { nhatKy, soLanTraiLai };\n' +
            '}\n',
        }),
      ],
    },
  ],
};
