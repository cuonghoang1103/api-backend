/**
 * Observability & Monitoring — Progress Test 1 (chương s00–s04).
 *
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi. Đề GIỮA KỲ,
 * dễ hơn FE một bậc: mỗi câu hỏi đúng MỘT cơ chế, không câu nào bắt ghép ba
 * chương lại với nhau.
 *
 * ┌── MÁY ĐO ────────────────────────────────────────────────────────────────┐
 * │ Node v22.21.0 · darwin-arm64 (macOS 25.6, Apple silicon)                 │
 * │ prom-client                        15.1.3                               │
 * │ pino                               10.3.1                               │
 * │ @opentelemetry/api                  1.9.1                               │
 * │ @opentelemetry/sdk-trace-node       2.11.0                              │
 * │ Prometheus                          v3.5.0 (container)                  │
 * │ Docker Engine                       29.5.3                              │
 * └──────────────────────────────────────────────────────────────────────────┘
 * Thư mục đo nằm NGOÀI kho (`scratchpad/obs-pt/lab`); KHÔNG gói nào được thêm
 * vào `package.json` của dự án. Container Prometheus và container Alpine dùng
 * để đọc file `-json.log` thật đều đã `docker rm -f` sau khi đo xong.
 *
 * ═══ NHỮNG CHỖ MÁY KHÁC GIÁO TRÌNH — ĐỀ THEO MÁY ═══
 *
 *  1. **Hệ số phình của phong bì json-file KHÔNG phải một hằng số.** Giáo
 *     trình (2.1) đưa đúng một con số, 1,62×, và mọi phép ước lượng đĩa trong
 *     chương đó dựa vào nó. Đo lại bằng chính khuôn phong bì mà Docker 29.5.3
 *     ghi ra (đọc file `-json.log` thật, không suy từ tài liệu):
 *         28 byte  → 106 byte   3,79×
 *        102 byte  → 190 byte   1,86×
 *        157 byte  → 255 byte   1,62×   ← đúng bằng con số của giáo trình
 *         73 byte  → 143 byte   1,96×   ← dòng chữ THUẦN, KHÔNG dấu ngoặc nào
 *     Phần bọc có ~70 byte cố định (`"log":`, `"stream":"stdout"`, `"time":`
 *     với 9 chữ số nano giây) cộng 1 byte cho mỗi dấu ngoặc kép bị thoát. Nên
 *     dòng CÀNG NGẮN hệ số CÀNG LỚN, và một dòng không có dấu ngoặc kép nào
 *     vẫn phình gần gấp đôi. 1,62× chỉ đúng cho đúng dòng 157 byte ấy. Câu 10
 *     ra đề theo bảng đo trên.
 *
 *  2. **pino phát ra JSON có KHOÁ TRÙNG, và không hề báo gì.** Một `child()`
 *     mang `requestId` rồi chỗ gọi truyền thêm `requestId` khác thì dòng ra là
 *     `{"level":30,"service":"notes","requestId":"req_A","requestId":"req_B",...}`
 *     — hai khoá cùng tên trong một object. Đo 3 lượt, giống nhau từng byte.
 *     `JSON.parse` giữ cái CUỐI (`req_B`) và `Object.keys` chỉ còn một khoá.
 *     Giáo trình chương 1 không nói tới trường hợp này. Câu 4 dùng nguyên văn.
 *
 *  3. **Đoạn regex kiểm `traceparent` của giáo trình (3.4) NHẬN cả hai giá trị
 *     mà W3C gọi là "invalid".** `/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/`
 *     khớp cả `trace-id` toàn số 0 lẫn `parent-id` toàn số 0. Đo thật: đưa hai
 *     chuỗi ấy cho bộ truyền ngữ cảnh W3C của OpenTelemetry thì nó TỪ CHỐI cả
 *     hai (`trace.getSpanContext()` trả `undefined`), còn regex trên thì nhận.
 *     Câu 22 ra đề theo chỗ lệch này.
 *
 * ═══ NHỮNG CHỖ CHỈ SUY THEO TÀI LIỆU, KHÔNG ĐO ĐƯỢC ═══
 *   • **LogQL / Loki (chương 2): KHÔNG dựng được Loki.** Câu 15 hỏi NGỮ NGHĨA
 *     chi phí truy vấn (nhãn được đánh chỉ mục, nội dung dòng thì không) theo
 *     tài liệu Grafana. **Suy luận theo tài liệu, chưa chạy được.**
 *   • **Vector / trình thu gom log, hợp đồng giao nhận (chương 2.3)**: mức tài
 *     liệu. Không dựng.
 *   • **Mọi con số nano giây của chương 1.4 và 1.5** (571 ns, 1.310 ns,
 *     4.985 ns) và **677 ns của AsyncLocalStorage**: **KHÔNG đo lại**, và
 *     KHÔNG câu nào trong đề này hỏi chúng. Máy đang chạy nhiều agent khác nên
 *     số đo độ trễ lấy lúc có tải là số vô nghĩa. Các câu liên quan chỉ hỏi CƠ
 *     CHẾ và TỈ LỆ.
 *   • Bảng lực lượng nhãn của câu 27 là PHÉP NHÂN thuần tuý (tự tính), không
 *     phải phép đo trên một Prometheus có dữ liệu thật.
 *
 * ═══ NHỮNG PHÉP ĐO CÓ CHẠY THẬT VÀ ĐƯỢC DÙNG TRONG ĐỀ ═══
 *   • Phong bì `-json.log` thật, đọc từ trong máy ảo Docker 29.5.3 (câu 10).
 *   • pino 10.3.1: khoá trùng, mức mặc định `info` (câu 4).
 *   • Nén 200.000 dòng log của chính tôi: thô 29,52 MB · gzip -6 2,42 MB
 *     (12,20×) · zstd 2,13 MB (13,88×). Ba lượt giống nhau từng byte (câu 13).
 *   • AsyncLocalStorage so với một biến ở phạm vi module, trên một lịch đan
 *     xen ba request. Ba lượt giống nhau từng byte (câu 17).
 *   • prom-client 15.1.3 + Prometheus v3.5.0 thật: mọi giá trị `histogram_quantile`
 *     trong câu 24, câu 25 và trong đáp án mẫu của câu 32 đều lấy từ
 *     `/api/v1/query` của một Prometheus đang chạy, không phải từ trí nhớ.
 *
 * ═══ PHÂN BỐ CÂU THEO CHƯƠNG (30 câu trắc nghiệm) ═══
 *   Mục 0  · đồng hồ, trụ cột thứ tư, cách đọc số đo ......  3  (q1–q3)
 *   Ch. 1  · log có cấu trúc, mức, trường, stdout .........  6  (q4–q9)
 *   Ch. 2  · phong bì, xoay vòng, nén, giao nhận, LogQL ...  6  (q10–q15)
 *   Ch. 3  · ngữ cảnh, ranh giới, traceparent .............  7  (q16–q22)
 *   Ch. 4  · loại chỉ số, histogram, lực lượng nhãn .......  8  (q23–q30)
 *   + 2 câu lập trình (5 điểm mỗi câu): q31 chương 1+2, q32 chương 4.
 *
 * Điểm thô 30 + 10 = 40, khai `totalPoints: 10`.
 *
 * Ba câu ghi "chọn HAI": q9, q21 và q30.
 * Phân bố vị trí đáp án (đếm mọi phần tử của correctIndexes, 33 đáp án trên 30 câu
 * vì có ba câu "chọn HAI"): A 8 · B 9 · C 8 · D 8.
 *   node -e "import('./content/exams/OBSERVABILITY-MONITORING-PT1.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>q.kind==='MCQ').forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Kiểm: node scripts/exam-check.mjs content/exams/OBSERVABILITY-MONITORING-PT1.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/OBSERVABILITY-MONITORING-PT1.mjs --apply
 */
import { B, EX, code, c, sim, ptInstructions, mcq, codeQ } from './_lib/observability-exam-kit.mjs';

export default {
  course: { slug: 'observability-monitoring' },
  exams: [
    {
      kind: 'FE',
      code: 'PT1',
      source: 'SAMPLE',
      sortOrder: 1,
      title: B(
        'Progress Test 1 — Chapters 0–4 (structured logs, the pipeline, correlation, metrics)',
        'Kiểm tra tiến độ 1 — Chương 0–4 (log có cấu trúc, đường ống log, nối ngữ cảnh, chỉ số)',
      ),
      description: B(
        'The first third of the Observability course: how a log line is built and what it costs, where it goes after it leaves the process, how one request becomes traceable, and the four kinds of metric. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba đầu của khoá Quan trắc: một dòng log được dựng ra sao và tốn những gì, nó đi đâu sau khi rời tiến trình, làm sao để một request theo dõi được, và bốn loại chỉ số. 30 câu trắc nghiệm cộng 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(1, '0–4'),
      questions: [
        // ── Mục 0 ────────────────────────────────────────────────────────
        mcq({
          prompt: B(
            'A duration in your request log occasionally comes out NEGATIVE, and the code that computes it looks correct. It uses ' + c('Date.now()') + ' at both ends. What is happening, and what should it use instead?',
            'Một khoảng thời gian trong log request thỉnh thoảng ra số ÂM, mà đoạn mã tính nó nhìn thì đúng. Nó dùng ' + c('Date.now()') + ' ở cả hai đầu. Chuyện gì đang xảy ra, và nên dùng gì thay thế?',
          ),
          options: [
            B(
              'The two calls ran in different event-loop turns, so the second one was scheduled before the first completed; the fix is to read both timestamps inside the same synchronous block rather than across an <code>await</code>',
              'Hai lời gọi rơi vào hai vòng lặp sự kiện khác nhau nên cái thứ hai được xếp lịch trước khi cái thứ nhất xong; cách sửa là đọc cả hai dấu thời gian trong cùng một khối đồng bộ thay vì đặt ở hai bên một <code>await</code>',
            ),
            B(
              '<code>Date.now()</code> reads the wall clock, which NTP or VM time sync can step backward, making subtraction negative. Use monotonic <code>process.hrtime.bigint()</code> for durations instead.',
              '<code>Date.now()</code> đọc đồng hồ tường, vốn có thể lùi khi NTP hoặc máy ảo đồng bộ lại giờ nên hiệu ra âm. Hãy dùng đồng hồ đơn điệu <code>process.hrtime.bigint()</code> cho mọi phép đo thời lượng.',
            ),
            B(
              '<code>Date.now()</code> has only millisecond resolution, so two calls inside the same millisecond can invert order depending on rounding; switching to <code>performance.now()</code> adds sub-millisecond precision and removes the tie',
              '<code>Date.now()</code> chỉ có độ phân giải mili-giây nên hai lời gọi trong cùng một mili-giây có thể đảo thứ tự tùy cách làm tròn; chuyển sang <code>performance.now()</code> cho độ chính xác dưới mili-giây và hết trùng',
            ),
            B(
              'The epoch timestamp is serialized through JSON and exceeds IEEE 754 safe integer precision, so subtracting two millisecond timestamps overflows the safe integer range; storing them as BigInt strings prevents the negative wrap',
              'Dấu thời gian epoch đi qua JSON và vượt quá độ chính xác số nguyên an toàn chuẩn IEEE 754 nên hiệu của hai mốc mili-giây bị tràn tầm số nguyên an toàn; lưu chúng dưới dạng chuỗi BigInt sẽ hết bị quay vòng sang âm',
            ),
          ],
          correct: 1,
          explanation: EX(
            'This is why every duration in this course uses <code>process.hrtime.bigint()</code> and every <em>timestamp</em> uses <code>Date.now()</code>. The wall clock gets adjusted whenever NTP steps it, a VM resumes from a snapshot, or a container finishes time sync after startup; clamping a negative subtraction to zero silently throws away the samples taken during the jump. A monotonic clock cannot go backward by construction, so subtracting two readings is always meaningful.',
            'Đây chính là lý do mọi khoảng thời gian trong khóa này dùng <code>process.hrtime.bigint()</code> còn mọi <em>dấu thời gian</em> dùng <code>Date.now()</code>. Đồng hồ tường bị chỉnh mỗi khi NTP nhảy giờ, máy ảo khôi phục từ ảnh chụp, hay container hoàn tất đồng bộ giờ sau khi khởi động; kẹp một hiệu âm về 0 chính là âm thầm vứt bỏ những mẫu lấy ngay trong lúc nhảy. Đồng hồ đơn điệu về bản chất không lùi được nên phép trừ trên nó luôn có nghĩa.',
          ),
        }),

        mcq({
          prompt: B(
            'Error rate starts rising at 14:02 and your dashboard shows only the error-rate line. Beyond logs, metrics, and traces, which fourth signal is missing, and why does it end most investigations before they start?',
            'Tỉ lệ lỗi bắt đầu tăng lúc 14:02 và bảng theo dõi chỉ hiện mỗi đường tỉ lệ lỗi. Ngoài log, chỉ số và trace, tín hiệu thứ tư nào đang thiếu, và vì sao nó thường chấm dứt cuộc điều tra trước khi bắt đầu?',
          ),
          options: [
            B(
              'Distributed traces. Without a request waterfall you cannot pinpoint which downstream service started failing, and a service map is the only signal that turns a rising error-rate curve into a concrete failure location right away',
              'Trace phân tán. Không có biểu đồ thác của request thì không xác định được dịch vụ phía sau nào đang hỏng, và bản đồ dịch vụ là tín hiệu duy nhất biến đường tỉ lệ lỗi đang tăng thành một vị trí hỏng cụ thể ngay lập tức',
            ),
            B(
              'Continuous CPU profiling. A profile captured at 14:02 names the exact function suddenly consuming time, which no other signal can identify, and the V8 profiler is lightweight enough to run continuously in production with negligible cost',
              'Hồ sơ hiệu năng CPU liên tục. Một bản hồ sơ chụp lúc 14:02 gọi tên đúng hàm vừa tăng thời gian chạy, điều không tín hiệu nào khác làm được, và bộ lấy mẫu V8 đủ nhẹ để chạy liên tục trên production với chi phí không đáng kể',
            ),
            B(
              'Change events—deploys, config edits, feature flags, migrations. Most incidents follow a change, so a vertical marker at 14:01 with a commit hash usually points straight to the cause and takes just one deploy-script log line',
              'Sự kiện thay đổi—deploy, sửa cấu hình, cờ tính năng, migration. Phần lớn sự cố xuất phát từ một thay đổi, nên vạch dọc lúc 14:01 kèm mã commit thường chỉ thẳng nguyên nhân mà chỉ tốn một dòng log từ script deploy',
            ),
            B(
              'External uptime probes. Without outside synthetic checks you cannot confirm whether errors are real, and an external probe is the only signal that survives an outage of your own metrics stack',
              'Phép kiểm sống-chết từ bên ngoài. Không có kiểm tra giả lập từ ngoài thì không xác nhận được lỗi có thật không, và bộ kiểm ngoài là tín hiệu duy nhất sống sót khi hệ thống chỉ số của bạn sập',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Logs, metrics, and traces are the canonical three pillars; change events are the fourth signal teams most often forget, and by far the cheapest to build. This repository already knows all three facts a change event needs—a timestamp, a commit hash, and who ran it—inside <code>deploy-nha.sh</code>, and emitting one line into the log stream lets dashboards draw a deploy marker right next to the error spike. The other three options are genuinely useful, but none is as cheap or as immediately decisive for a sudden 14:02 jump.',
            'Log, chỉ số và trace là ba trụ cột kinh điển; sự kiện thay đổi là tín hiệu thứ tư thường bị quên nhất và cũng rẻ nhất để dựng. Kho này đã biết sẵn cả ba dữ kiện một sự kiện thay đổi cần—dấu thời gian, mã commit và ai chạy—ngay trong <code>deploy-nha.sh</code>; chỉ cần phát thêm một dòng vào luồng log là bảng theo dõi vẽ được vạch deploy ngay cạnh cú vọt lỗi. Ba lựa chọn còn lại đều hữu ích, nhưng không cái nào rẻ và chốt nhanh nguyên nhân cho cú tăng lúc 14:02 bằng dấu mốc thay đổi.',
          ),
        }),

        mcq({
          prompt: B(
            'You re-run one of the course benchmarks on your own laptop and every ns/op figure comes out about 30% lower than the printed one. What should you conclude?',
            'Bạn chạy lại một phép đo của giáo trình trên máy mình và mọi con số ns/thao tác đều thấp hơn bản in khoảng 30%. Bạn nên kết luận gì?',
          ),
          options: [
            B(
              'Nothing is wrong. Absolute timings depend on the CPU; what must reproduce are the ratios between measurements. As long as relative costs hold, the lesson stands—and always cite the machine, Node version, and date alongside any timing figure',
              'Không có gì sai. Con số tuyệt đối phụ thuộc vào CPU; thứ cần lặp lại được là tỉ lệ giữa các phép đo. Miễn các tỉ lệ chi phí vẫn giữ nguyên thì bài học vẫn đứng, và khi trích số đo hãy luôn ghi kèm máy chạy, bản Node và ngày đo',
            ),
            B(
              'The benchmark is broken and needs a much larger N, because a 30% gap exceeds warm-up variance and shows the JIT has not compiled the hot path; raise N until two consecutive runs agree within a few percent, then re-check the printed figure',
              'Phép đo hỏng và cần N lớn hơn nhiều, vì chênh 30% vượt xa dao động làm nóng và cho thấy JIT chưa biên dịch đường nóng; nâng N tới khi hai lượt chạy liên tiếp khớp trong vài phần trăm rồi mới so lại với bản in',
            ),
            B(
              'Your Node version differs from the lesson, so the figures are incomparable and the chapter must be re-measured before its conclusions apply; pin the exact Node version in a container and re-run every script there first',
              'Bản Node của bạn khác bản trong bài nên các con số hoàn toàn không so được và cả chương phải đo lại trước khi dùng kết luận; hãy ghim đúng bản Node đó trong container rồi chạy lại mọi script trước đã',
            ),
            B(
              'The course figures were taken under background load and are inflated, so your lower laptop numbers are the accurate ones and should replace the printed figures in any technical note or comparison you write',
              'Số trong giáo trình đo lúc máy đang có tải nền nên bị thổi phồng, vì vậy con số thấp hơn trên máy bạn mới trung thực và nên thay thế bản in trong mọi ghi chú hay bảng so sánh bạn viết',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The course states this explicitly: ±30% on any ns/op figure is expected across different silicon. What must reproduce are the ratios—for example, a timestamp call still more than doubling the cost of a log line—and whenever you quote a timing figure you should quote the machine, Node version, and date it came from, because a number without its conditions turns a measurement into folklore. What is worth chasing is a ratio changing, such as an idle event-loop p50 above 5 ms or <code>JSON.stringify</code> coming out faster than 400 ns (usually meaning a cached string). This exam follows the same rule, so no question depends on an absolute nanosecond number.',
            'Giáo trình nói thẳng điều này: chênh ±30% ở bất kỳ con số ns/thao tác nào là bình thường giữa các con chip khác nhau. Thứ phải lặp lại được là các TỈ LỆ—ví dụ lời gọi lấy dấu thời gian vẫn làm hơn gấp đôi chi phí một dòng log—và mỗi khi trích số đo cần ghi rõ máy nào, Node bản nào, ngày nào, vì một con số không kèm điều kiện rất dễ biến thành lời đồn. Thứ đáng đi truy là khi tỉ lệ đổi, như p50 vòng lặp sự kiện trên 5 ms lúc rỗi hay <code>JSON.stringify</code> nhanh hơn 400 ns (thường là đang đo chuỗi lưu sẵn). Đề này theo đúng luật đó nên không câu nào ăn thua ở số nano giây tuyệt đối.',
          ),
        }),
        // ── Chương 1 — log có cấu trúc ───────────────────────────────────
        mcq({
          prompt: B(
            'Real output from pino 10.3.1 on Node v22.21.0, three runs, byte-identical. A child logger carries a request id and the call site passes another one:' + code(
              "const log = pino({ base: null, timestamp: false });\n" +
              "const child = log.child({ service: 'notes', requestId: 'req_A' });\n" +
              "child.info({ requestId: 'req_B', ms: 7 }, 'note created');\n" +
              '\n' +
              '// what it actually printed:\n' +
              '{"level":30,"service":"notes","requestId":"req_A","requestId":"req_B","ms":7,"msg":"note created"}',
            ) + 'What has happened, and what does a consumer of this line see?',
            'Output thật của pino 10.3.1 trên Node v22.21.0, ba lượt giống nhau từng byte. Một bộ log con mang sẵn một request id và chỗ gọi truyền thêm một cái nữa:' + code(
              "const log = pino({ base: null, timestamp: false });\n" +
              "const child = log.child({ service: 'notes', requestId: 'req_A' });\n" +
              "child.info({ requestId: 'req_B', ms: 7 }, 'note created');\n" +
              '\n' +
              '// và đây là thứ nó in ra thật:\n' +
              '{"level":30,"service":"notes","requestId":"req_A","requestId":"req_B","ms":7,"msg":"note created"}',
            ) + 'Chuyện gì đã xảy ra, và một bên đọc dòng này sẽ thấy gì?',
          ),
          options: [
            B(
              'pino writes child bindings and call-site fields in order without deduplicating, so the key appears twice silently. It still parses: <code>JSON.parse</code> keeps the last value (<code>req_B</code>) with no warning',
              'pino ghi các trường của logger con rồi tới chỗ gọi mà không khử trùng lặp, nên khóa lặp hai lần trong im lặng. Dòng vẫn phân giải được: <code>JSON.parse</code> giữ giá trị cuối (<code>req_B</code>), không báo lỗi',
            ),
            B(
              'pino merges the two objects before serializing, so only one key is written and the child binding wins because bindings are applied last; the printed line above must come from an older version before merging was implemented',
              'pino gộp hai object trước khi tuần tự hóa nên chỉ một khóa được ghi ra, và trường của logger con thắng vì bindings áp sau cùng; dòng in ở trên chắc hẳn đến từ một bản cũ hơn trước khi tính năng gộp được thêm vào',
            ),
            B(
              'The line is invalid JSON: the RFC grammar forbids duplicate keys inside one object, so every standard parser rejects it and the shipper drops the line at ingest with a parse error recorded in the shipper log',
              'Dòng ấy là JSON không hợp lệ: đặc tả RFC cấm khóa trùng trong cùng một object nên mọi bộ phân giải chuẩn đều từ chối, và trình thu gom vứt bỏ dòng đó ngay lúc nạp kèm một lỗi phân giải ghi trong log của nó',
            ),
            B(
              'pino automatically renames the second key to <code>requestId_1</code> during serialization so the object stays well-formed as two distinct fields once parsed',
              'pino tự động đổi tên khóa thứ hai thành <code>requestId_1</code> lúc tuần tự hóa để object giữ đúng khuôn và tách thành hai trường riêng sau khi phân giải',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Measured, three runs, identical: <code>JSON.parse(line).requestId</code> is <code>"req_B"</code> and <code>Object.keys()</code> returns five names, not six—nothing errors, nothing warns, and the shadowing is visible only in the raw bytes. Duplicate names are legal in the JSON grammar and most mainstream parsers resolve them last-wins, but that is a convention rather than a guarantee across every log store, <code>jq</code> filter, or Go parser. Decide field names in one place so a child binding and a call-site field never collide.',
            'Đo thật, ba lượt, giống hệt: <code>JSON.parse(line).requestId</code> ra <code>"req_B"</code> và <code>Object.keys()</code> trả về năm tên chứ không phải sáu—không lỗi, không cảnh báo, và việc che nhau chỉ thấy được ở byte thô. Tên trùng hợp lệ trong văn phạm JSON và đa số bộ phân giải phổ biến xử theo kiểu "cái cuối thắng", nhưng đó chỉ là quy ước chứ không phải bảo đảm đồng nhất giữa mọi kho log, bộ lọc <code>jq</code> hay bộ phân giải viết bằng Go. Hãy quy ước tên trường ở một chỗ để trường của logger con không bao giờ va chạm với chỗ gọi.',
          ),
        }),

        mcq({
          prompt: B(
            'Your service logs every 404 at <code>error</code>. Someone points out that the error rate on the dashboard is dominated by people typing bad URLs. Why is that worth fixing, in terms of what a level actually promises?',
            'Dịch vụ của bạn ghi mọi lỗi 404 ở mức <code>error</code>. Có người chỉ ra rằng tỉ lệ lỗi trên bảng theo dõi bị lấn át bởi những người gõ sai URL. Vì sao chuyện đó đáng sửa, xét theo cái mà một MỨC LOG thật sự hứa hẹn?',
          ),
          options: [
            B(
              'Because <code>error</code> is reserved by convention for thrown exceptions that carry a stack trace, and a 404 produced by the Express router never throws, so the level is factually invalid even before looking at the dashboard',
              'Vì <code>error</code> theo quy ước chỉ dành cho các ngoại lệ ném ra có kèm vết ngăn xếp, mà một lỗi 404 do bộ định tuyến Express trả về không hề ném lỗi, nên mức ấy sai về mặt sự kiện ngay cả trước khi xét bảng theo dõi',
            ),
            B(
              'Because error-level lines are written to file descriptor 2 while other levels go to descriptor 1, so a flood of 404s at error level fills the stderr pipe and starves the stdout pipe carrying your normal request logs',
              'Vì các dòng mức error được ghi vào bộ mô tả file số 2 còn mọi mức khác vào số 1, nên một trận lụt 404 ở mức error làm đầy ống stderr và bỏ đói ống stdout đang mang các dòng log request bình thường của bạn',
            ),
            B(
              'A level is a promise about human action: <code>error</code> means a failure someone may need to fix, while a 404 is normal behavior. Logging handled 404s as errors hides real spikes and makes error-count alerts unusable',
              'Mức log là lời hứa về hành động của con người: <code>error</code> báo lỗi thật có thể cần can thiệp, còn 404 là hệ thống chạy đúng. Ghi 404 ở mức error làm chìm các cú vọt thật và khiến cảnh báo đếm lỗi mất tác dụng',
            ),
            B(
              'Because each level has a different byte footprint: production drops <code>debug</code> and attaches extra stack metadata to <code>error</code>, roughly doubling the bytes per line and inflating the log bill for an event nobody acts on',
              'Vì mỗi mức có dung lượng khác nhau: production bỏ <code>debug</code> nhưng tự đính thêm siêu dữ liệu ngăn xếp vào dòng <code>error</code>, làm gần như gấp đôi số byte mỗi dòng và đội hóa đơn log cho sự kiện chẳng ai xử lý',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A 404 is the system working correctly, so it belongs at <code>info</code> or nowhere. Once handled client errors are logged at <code>error</code>, any alert built on error count either fires permanently or gets raised so high it misses real outages. This repository applies the same rule on the Sentry side in <code>src/middleware/errorHandler.ts</code>: "Client errors (4xx) are not bugs and would just spam the dashboard." The practical test is "would you page someone at 3am for this?"—yes is <code>error</code>, "no but I want to know" is <code>warn</code>, and if you cannot classify it, delete the line.' +
              sim('observability-levels', 'obs-1-3-muc-log', 'Watch the level scheme decay'),
            'Một lỗi 404 là hệ thống đang chạy đúng, nên nó thuộc về <code>info</code> hoặc không cần ghi riêng. Một khi các lỗi client đã xử lý bị ghi ở mức <code>error</code>, mọi cảnh báo dựng trên số đếm error hoặc kêu liên tục, hoặc bị nâng ngưỡng cao tới mức bỏ lọt sự cố thật. Kho này áp đúng luật ấy ở phía Sentry trong <code>src/middleware/errorHandler.ts</code>: "Client errors (4xx) are not bugs and would just spam the dashboard." Phép thử dứt điểm mọi tranh cãi là "có gọi người dậy lúc 3 giờ sáng vì cái này không?"—có thì <code>error</code>, "không nhưng muốn biết" thì <code>warn</code>, còn không phân loại nổi thì xóa dòng đó đi.' +
              sim('observability-levels', 'obs-1-3-muc-log', 'Xem mô phỏng thang mức log mục ruỗng'),
          ),
        }),

        mcq({
          prompt: B(
            'A list endpoint logs' + code("logger.info('notes listed', { items })") + 'where <code>items</code> is the array it just returned. In development the array has three entries and nobody notices. What does this line do in production, and what is the fix?',
            'Một endpoint danh sách ghi log' + code("logger.info('notes listed', { items })") + 'với <code>items</code> là chính cái mảng nó vừa trả về. Ở môi trường phát triển mảng ấy có ba phần tử nên chẳng ai để ý. Dòng này làm gì trên production, và sửa thế nào?',
          ),
          options: [
            B(
              'Nothing harmful. The serializer writes the array once per line and log storage compresses repeated JSON keys extremely well—measured at over twelve times on realistic log text—so the extra payload bytes largely vanish before billing',
              'Chẳng hại gì. Bộ tuần tự hóa ghi mảng đúng một lần mỗi dòng và kho log nén các khóa JSON lặp lại cực tốt—đo được hơn mười hai lần trên văn bản log thực tế—nên phần byte thừa gần như biến mất trước khi bị tính tiền',
            ),
            B(
              'It dumps the full returned array onto one line per request, so log volume grows faster than traffic and slows search with no error raised. Log <code>{ itemCount: items.length }</code> instead, or a capped list of IDs only if truly needed',
              'Nó đổ cả mảng trả về lên một dòng mỗi request, làm lượng log phình nhanh hơn tải và chậm tìm kiếm mà không báo lỗi. Hãy ghi <code>{ itemCount: items.length }</code>, hoặc chỉ ghi danh sách ID có giới hạn nếu thật sự cần',
            ),
            B(
              'It throws once the array exceeds the serializer depth limit, so the request fails with a 500 and the line never appears—a failure that only shows up under production data volumes and looks like a database error',
              'Nó ném lỗi khi mảng vượt quá giới hạn độ sâu của bộ tuần tự hóa, khiến request hỏng với mã 500 và dòng log không xuất hiện—một lỗi chỉ lộ dưới khối lượng dữ liệu production và dễ bị đọc nhầm thành sự cố cơ sở dữ liệu',
            ),
            B(
              'It leaks nothing and adds negligible overhead at <code>info</code>, because the production logger builds context lazily and only serializes the array when a downstream consumer reads the line',
              'Nó không rò gì và chi phí không đáng kể ở mức <code>info</code>, vì bộ log production dựng ngữ cảnh theo kiểu lười và chỉ tuần tự hóa cái mảng khi có bên đọc phía sau thật sự đọc tới dòng đó',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Every field is paid for on every occurrence of the event, forever. An unbounded payload field hurts most because it raises no error, survives code review, and stays tiny in dev while scaling with both request rate and list size in production. Logging <code>{ itemCount: items.length }</code> keeps the field constant-size (orders of magnitude smaller than full objects); even logging every ID still grows linearly with list length unless explicitly capped. The three questions that decide any field are: will you filter on it, will you aggregate on it (then make it numeric), and is it identical on every line (then attach it once on the stream).',
            'Mỗi trường đều phải trả giá trên mọi lần sự kiện xảy ra, mãi mãi. Một trường payload không có chặn là dạng đau nhất vì nó không gây lỗi, dễ qua vòng rà soát, và rất nhỏ ở môi trường phát triển nhưng trên production lại phình theo cả lưu lượng lẫn độ dài danh sách. Ghi <code>{ itemCount: items.length }</code> giữ kích thước cố định (nhỏ hơn nhiều bậc so với mảng object đầy đủ); ngay cả ghi toàn bộ danh sách ID vẫn tăng tuyến tính theo độ dài mảng trừ khi có giới hạn rõ ràng. Ba câu hỏi quyết định mọi trường là: có lọc theo nó không, có tính gộp theo nó không (thì phải là số), và nó có giống nhau trên mọi dòng không (thì gắn một lần vào luồng).',
          ),
        }),

        mcq({
          prompt: B(
            'This repo\'s logger drops debug lines in production with' + code("if (level === 'debug' && config.nodeEnv === 'production') return;") + 'A service contains' + code("logger.debug('state', { snapshot: structuredClone(bigObject) })") + 'What does that call cost in production?',
            'Bộ log của kho này bỏ các dòng debug trên production bằng' + code("if (level === 'debug' && config.nodeEnv === 'production') return;") + 'Một service có dòng' + code("logger.debug('state', { snapshot: structuredClone(bigObject) })") + 'Lời gọi đó tốn gì trên production?',
          ),
          options: [
            B(
              'Nothing. The guard is the first statement in <code>emit()</code>, so the function returns before the context object is touched—which is why an early return is enough for a level filter',
              'Chẳng tốn gì. Phép kiểm là câu lệnh đầu tiên trong <code>emit()</code> nên hàm trả về trước khi đụng tới object ngữ cảnh—vì vậy một lệnh trả về sớm là đủ cho bộ lọc mức log',
            ),
            B(
              'Only allocating the outer object literal—one small heap object per call—because <code>structuredClone</code> defers copying until properties are read and the dropped path never reads them',
              'Chỉ tốn cấp phát object bao ngoài—một object nhỏ trên heap mỗi lần gọi—vì <code>structuredClone</code> hoãn việc sao chép tới khi thuộc tính được đọc, mà nhánh bị bỏ chẳng đọc bao giờ',
            ),
            B(
              'The full deep clone runs on every production request because JavaScript evaluates call arguments before entering <code>emit()</code>. The log line is hidden, but its CPU and memory cost is not; guard expensive context at the call site',
              'Toàn bộ phép sao chép sâu vẫn chạy trên mọi request ở production vì JavaScript tính đối số trước khi vào <code>emit()</code>. Dòng log thì ẩn đi nhưng chi phí CPU và bộ nhớ vẫn còn, nên hãy chặn ngữ cảnh đắt ngay tại chỗ gọi',
            ),
            B(
              'Both the clone and JSON serialization, because the guard only suppresses the write after <code>JSON.stringify</code> finishes; moving the level check above record creation removes both costs',
              'Cả phép sao chép lẫn tuần tự hóa JSON, vì phép kiểm chỉ chặn bước ghi sau khi <code>JSON.stringify</code> chạy xong; đưa phép kiểm lên trên chỗ dựng bản ghi sẽ bỏ được cả hai chi phí',
            ),
          ],
          correct: 2,
          explanation: EX(
            'JavaScript evaluates arguments before calling the function. By the time <code>emit()</code> checks the level, <code>structuredClone(bigObject)</code> has already executed and allocated a full copy only to throw it away. An early return inside the logger is not enough whenever building the context does real work—either guard at the call site or keep debug context cheap enough that constructing it does not matter.',
            'JavaScript tính các đối số trước khi gọi hàm. Tới lúc <code>emit()</code> kiểm tra mức log thì <code>structuredClone(bigObject)</code> đã chạy xong và cấp phát cả một bản sao chỉ để vứt đi. Lệnh trả về sớm bên trong logger không đủ mỗi khi việc dựng ngữ cảnh tốn công—hoặc chặn ngay tại chỗ gọi, hoặc giữ ngữ cảnh debug đủ rẻ để dựng lên cũng không đáng kể.',
          ),
        }),

        mcq({
          prompt: B(
            'Why does the log-backpressure failure in lesson 1.5 rarely appear during local development, yet show up in default containerized production?',
            'Vì sao lỗi nghẽn ngược của log ở bài 1.5 hiếm khi xuất hiện lúc phát triển ở máy cá nhân, nhưng lại xảy ra trong môi trường container mặc định trên production?',
          ),
          options: [
            B(
              'Because development runs with a stricter log-level filter so output volume stays below the threshold where Node begins buffering; starting the local process with <code>LOG_LEVEL=debug</code> reproduces the same heap growth directly',
              'Vì môi trường phát triển chạy với bộ lọc mức log chặt hơn nên lượng đầu ra không bao giờ chạm ngưỡng Node bắt đầu đệm; chỉ cần chạy tiến trình ở máy với <code>LOG_LEVEL=debug</code> là tái hiện y hệt hiện tượng phình heap',
            ),
            B(
              'On Unix, Node writes synchronously to a TTY or redirected file—typical local outputs—but asynchronously to a pipe, buffering in heap. In a default container run (without <code>tty: true</code> or file redirection), fd 1 is a pipe to Docker',
              'Trên Unix, Node ghi đồng bộ vào TTY hay file ở máy cá nhân, nhưng ghi bất đồng bộ vào ống và đệm trong heap. Container chạy mặc định (không <code>tty: true</code> hay chuyển ra file) dùng ống làm fd 1 nối tới Docker',
            ),
            B(
              'Because the failure only requires a slow reader, and a local terminal drains immediately; the destination type makes no difference, so redirecting stdout to a file on a slow disk produces the exact same unbounded heap buffering',
              'Vì cú hỏng chỉ cần một bên đọc chậm, mà terminal ở máy đọc tức thì; loại đích không ảnh hưởng, nên chuyển hướng stdout ra một file trên đĩa chậm cũng tạo ra đúng kiểu đệm heap phình vô hạn ấy',
            ),
            B(
              'Because the Docker daemon applies container-level backpressure that pauses the Node process whenever its log driver falls behind, whereas running directly on your laptop has no daemon pausing writes',
              'Vì daemon Docker tự áp nghẽn ngược ở mức container, tạm dừng tiến trình Node mỗi khi trình ghi log tụt lại, còn chạy trực tiếp trên máy cá nhân thì không có daemon nào tạm dừng việc ghi',
            ),
          ],
          correct: 1,
          explanation: EX(
            'The asymmetry is the whole lesson: on Unix, Node writes synchronously to a terminal (TTY) and to a regular file, and asynchronously to a pipe, queuing unwritten chunks in the process heap. <code>console.log</code> only knows "write to fd 1"; whoever starts the process decides what fd 1 points to. While explicit container configurations such as <code>tty: true</code> (<code>docker run -t</code>) or shell redirection (<code>&gt; app.log</code>) can turn fd 1 into a TTY or file, standard containerized production runs attach fd 1 to a pipe read by the container runtime. When that reader falls behind, unwritten bytes pile up in YOUR heap—measured at 47.8 MB queued for 400,000 lines, RSS rising 43 → 122 MB, with no error and <code>process.stdout.writableNeedDrain</code> sitting at <code>true</code> unread.',
            'Chính sự bất đối xứng đó là toàn bộ bài học: trên Unix, Node ghi đồng bộ vào terminal (TTY) và vào file thường, nhưng ghi bất đồng bộ vào ống và xếp các phần chưa ghi được vào heap của tiến trình. <code>console.log</code> chỉ biết "ghi vào fd 1"; người khởi động tiến trình mới quyết định fd 1 trỏ vào đâu. Dù cấu hình đặc biệt như <code>tty: true</code> (<code>docker run -t</code>) hay chuyển hướng shell (<code>&gt; app.log</code>) có thể đổi fd 1 thành TTY hoặc file, cách chạy container chuẩn trên production nối fd 1 vào một cái ống do runtime đọc. Khi bên đọc tụt lại, dữ liệu chưa thoát dồn trong heap CỦA BẠN—đo được 47,8 MB xếp hàng cho 400.000 dòng, RSS từ 43 lên 122 MB, không báo lỗi và <code>process.stdout.writableNeedDrain</code> nằm ở <code>true</code> mà ít ứng dụng nào kiểm tra.',
          ),
        }),

        mcq({
          prompt: B(
            'An incident\'s log stops several seconds BEFORE the timestamp on the crash. Which TWO of the following discard buffered stdout without waiting for it to drain? (choose TWO)',
            'Log của một sự cố dừng lại mấy giây TRƯỚC dấu thời gian của cú sập. HAI thứ nào dưới đây vứt bỏ phần stdout còn trong đệm mà không chờ nó thoát hết? (chọn HAI)',
          ),
          options: [
            B(
              'A call to <code>process.exit()</code> in your own shutdown handler',
              'Một lời gọi <code>process.exit()</code> trong chính bộ xử lý tắt máy của bạn',
            ),
            B(
              '<code>server.close()</code> followed by letting the event loop empty on its own',
              '<code>server.close()</code> rồi để vòng lặp sự kiện tự cạn',
            ),
            B(
              'A SIGKILL from the OOM killer, or <code>docker kill</code>',
              'Một tín hiệu SIGKILL từ bộ diệt-khi-hết-bộ-nhớ, hoặc <code>docker kill</code>',
            ),
            B(
              'A SIGTERM handler that stops accepting new connections and then returns',
              'Một bộ xử lý SIGTERM ngừng nhận kết nối mới rồi trả về',
            ),
          ],
          correct: [0, 2],
          explanation: EX(
            'Pipe writes are asynchronous, so anything still in <code>process.stdout</code>\'s buffer is gone if the process ends before it drains — and <code>process.exit()</code>, an uncaught exception\'s default handler, SIGKILL and <code>docker kill</code> all end it without waiting. The nasty part is the timing: logging spikes during an incident, so the buffer is deepest exactly when the evidence matters most. The habit that fixes it is in the other two options — stop accepting requests, then let an empty event loop exit on its own, because only then are the buffers actually flushed.',
            'Ghi vào ống là bất đồng bộ, nên bất cứ thứ gì còn nằm trong đệm của <code>process.stdout</code> sẽ mất nếu tiến trình kết thúc trước khi đệm thoát hết — và <code>process.exit()</code>, bộ xử lý mặc định của một ngoại lệ không bắt, SIGKILL và <code>docker kill</code> đều kết thúc nó mà không chờ. Chỗ ác là ở thời điểm: lượng log vọt lên trong lúc có sự cố, nên đệm sâu nhất đúng vào lúc bằng chứng quý nhất. Thói quen sửa được nó nằm ở hai lựa chọn còn lại — ngừng nhận request, rồi để một vòng lặp sự kiện rỗng tự thoát, vì chỉ khi đó đệm mới thật sự được xả.',
          ),
        }),
        // ── Chương 2 — đường ống log ─────────────────────────────────────
        mcq({
          prompt: B(
            'Measured on Docker Engine 29.5.3 by reading a real <code>-json.log</code> file. Four application lines of different lengths, each wrapped by the json-file driver:' + code(
              'app line   on disk   ratio   escaped quotes\n' +
              '  28 B  →   106 B    3.79x    8\n' +
              ' 102 B  →   190 B    1.86x   18\n' +
              ' 157 B  →   255 B    1.62x   28\n' +
              '  73 B  →   143 B    1.96x    0   (plain text, no JSON at all)',
            ) + 'The course quotes 1.62× as <em>the</em> expansion factor. What do these four rows actually say?',
            'Đo thật trên Docker Engine 29.5.3 bằng cách đọc một file <code>-json.log</code> thật. Bốn dòng ứng dụng dài ngắn khác nhau, mỗi cái bị trình ghi json-file bọc lại:' + code(
              'dòng app   trên đĩa   hệ số   dấu ngoặc kép bị thoát\n' +
              '  28 B  →   106 B    3.79x    8\n' +
              ' 102 B  →   190 B    1.86x   18\n' +
              ' 157 B  →   255 B    1.62x   28\n' +
              '  73 B  →   143 B    1.96x    0   (chữ thuần, không hề có JSON)',
            ) + 'Giáo trình trích 1,62× như thể đó LÀ hệ số phình. Bốn hàng trên thật ra nói gì?',
          ),
          options: [
            B(
              'That the driver compresses short lines less effectively than long ones, which is why the ratio falls as the line grows; setting <code>compress: "true"</code> on the logging options flattens the curve and keeps 1.62× at every length',
              'Rằng trình ghi nén dòng ngắn kém hiệu quả hơn dòng dài nên hệ số giảm khi dòng dài ra; đặt <code>compress: "true"</code> trong tùy chọn logging sẽ làm phẳng đường cong và giữ 1,62× ở mọi độ dài',
            ),
            B(
              'That 1.62× is a measurement error: three of the four rows disagree with it, so the true constant is the average of the four ratios, about 2.3×, and every disk estimate in the chapter should multiply by that figure instead',
              'Rằng 1,62× là phép đo sai vì ba trong bốn hàng lệch khỏi nó, nên hằng số đúng là trung bình của bốn hệ số, khoảng 2,3×, và mọi ước lượng dung lượng đĩa trong chương phải nhân với con số đó thay vì 1,62×',
            ),
            B(
              'That the ratio is driven almost entirely by escaped quotes, so it depends on how many JSON fields your logger emits rather than line length; a quote-free plain-text line should therefore expand by almost nothing',
              'Rằng hệ số bị chi phối gần như hoàn toàn bởi số dấu ngoặc kép bị thoát, tức phụ thuộc số trường JSON bộ log phát ra chứ không theo độ dài dòng; do đó một dòng chữ thuần không có dấu ngoặc kép lẽ ra chỉ phình không đáng kể',
            ),
            B(
              'Expansion is not a constant: the envelope adds ~70 fixed bytes plus one byte per escaped quote, so shorter lines expand more and even quote-free plain text nearly doubles; 1.62× holds only for that 157-byte line',
              'Hệ số phình không cố định: phong bì cộng ~70 byte cố định và một byte mỗi dấu ngoặc kép bị thoát, nên dòng càng ngắn phình càng mạnh và chữ thuần vẫn gần gấp đôi; 1,62× chỉ đúng với dòng 157 byte đó',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The envelope is <code>{"log":"…\\n","stream":"stdout","time":"2026-09-10T14:01:24.765172754Z"}</code>—verbatim from a container on Docker 29.5.3, adding ~70 fixed bytes (<code>"log":</code>, <code>"stream":"stdout"</code>, and a nanosecond <code>"time"</code>) plus one byte per escaped quote. First, the fixed part hits non-JSON lines too, which is why the 73-byte plain-text row still expands 1.96×. Second, structured JSON lines also pay per quote. Treating one measured ratio as a universal constant makes disk estimates drift with your real line length; measure your own lines or estimate from the envelope parts.',
            'Cái phong bì là <code>{"log":"…\\n","stream":"stdout","time":"2026-09-10T14:01:24.765172754Z"}</code>—nguyên văn từ một container trên Docker 29.5.3, cộng thêm khoảng 70 byte cố định (<code>"log":</code>, <code>"stream":"stdout"</code> và trường <code>"time"</code> tới nano giây) cùng một byte cho mỗi dấu ngoặc kép bị thoát. Thứ nhất, phần cố định tính cho cả dòng không phải JSON nên dòng chữ thuần 73 byte vẫn phình 1,96×. Thứ hai, dòng JSON nhiều trường trả thêm phần thoát ngoặc kép. Coi một tỉ lệ đo được như hằng số chung sẽ làm mọi ước lượng đĩa lệch theo độ dài dòng thật của bạn; hãy đo dòng của chính mình hoặc ước lượng từ các thành phần của phong bì.',
          ),
        }),

        mcq({
          prompt: B(
            'You are debugging a failure that started at 09:40. At 09:55 you redeploy to try a fix. At 10:05 you run <code>docker logs</code> looking for the original error and find nothing before 09:56. What happened?',
            'Bạn đang gỡ một cú hỏng bắt đầu lúc 09:40. Tới 09:55 bạn deploy lại để thử một cách sửa. Tới 10:05 bạn chạy <code>docker logs</code> để tìm lỗi ban đầu và không thấy gì trước 09:56. Chuyện gì đã xảy ra?',
          ),
          options: [
            B(
              'The log driver rotated the file when the deploy pushed it past its size limit, and <code>docker logs</code> reads only the active file, so the earlier history sits in a rotated sibling under <code>/var/lib/docker</code>',
              'Trình ghi log đã xoay vòng file khi lần deploy đẩy nó vượt giới hạn kích thước, mà <code>docker logs</code> chỉ đọc file hiện hành, nên phần lịch sử trước đó nằm trong một file đã xoay dưới <code>/var/lib/docker</code>',
            ),
            B(
              'The deploy updated the image and changed the container\'s log schema, so <code>docker logs</code> silently skips lines it cannot decode under the new driver metadata; passing <code>--details</code> exposes the older lines again',
              'Lần deploy cập nhật ảnh và đổi khuôn log của container, nên <code>docker logs</code> âm thầm bỏ qua các dòng không giải mã được theo siêu dữ liệu trình ghi mới; thêm cờ <code>--details</code> sẽ làm các dòng cũ hiện lại',
            ),
            B(
              'The deploy recreated the container. <code>docker logs</code> reads that container ID\'s <code>-json.log</code> file, so the new container starts with a fresh, empty file and earlier logs vanish with the old one',
              'Lần deploy đã tạo lại container. <code>docker logs</code> đọc file <code>-json.log</code> gắn với container ID đó, nên container mới bắt đầu bằng một file rỗng mới tinh và log trước đó biến mất cùng container cũ',
            ),
            B(
              'The default <code>--since</code> window is one hour and filters on Docker\'s <code>time</code> field instead of your <code>ts</code>; under a backlog those timestamps diverge by minutes, hiding the earlier lines behind the default cutoff',
              'Mặc định của <code>--since</code> là một giờ và lọc theo trường <code>time</code> của Docker thay vì <code>ts</code> của bạn; khi có tồn đọng hai mốc này lệch nhau nhiều phút, khiến các dòng trước đó bị ngưỡng mặc định che khuất',
            ),
          ],
          correct: 2,
          explanation: EX(
            '<code>docker logs</code> is not a live tap—it opens <code>/var/lib/docker/containers/&lt;id&gt;/&lt;id&gt;-json.log</code>. Restarting a container keeps that file, whereas recreating it during a deploy gives you a new container ID and an empty inode, deleting the evidence of the original failure in the same motion—which is the core argument for shipping logs off the container. The <code>--since</code> timestamp drift in option D is real under a backlog, and rotation renames older files, but neither empties the current container\'s log at deploy time.',
            '<code>docker logs</code> không phải một cái vòi cắm sống—nó mở <code>/var/lib/docker/containers/&lt;id&gt;/&lt;id&gt;-json.log</code>. Khởi động lại (restart) container thì giữ file, còn tạo lại (recreate) khi deploy sinh ra container ID mới cùng một inode rỗng, vô tình xóa luôn bằng chứng của sự cố ban đầu—và đó chính là lý lẽ cốt lõi để dùng trình thu gom đẩy log ra khỏi container. Độ lệch dấu thời gian của <code>--since</code> ở lựa chọn D có thật khi tồn đọng, còn xoay vòng chỉ đổi tên file cũ; không cái nào làm rỗng log của container mới như việc tạo lại.',
          ),
        }),

        mcq({
          prompt: B(
            'You add a machine-wide default to <code>/etc/docker/daemon.json</code>:' + code('{ "log-driver": "json-file",\n  "log-opts": { "max-size": "50m", "max-file": "3", "compress": "true" } }') + 'then restart the Docker daemon. An hour later this still prints an empty map:' + code("docker inspect -f '{{.HostConfig.LogConfig}}' cuonghoangdev_backend\n{json-file map[]}") + 'Why, and what does the setting buy you once it does apply?',
            'Bạn thêm một mặc định cho cả máy vào <code>/etc/docker/daemon.json</code>:' + code('{ "log-driver": "json-file",\n  "log-opts": { "max-size": "50m", "max-file": "3", "compress": "true" } }') + 'rồi khởi động lại daemon Docker. Một tiếng sau lệnh này vẫn in ra một map rỗng:' + code("docker inspect -f '{{.HostConfig.LogConfig}}' cuonghoangdev_backend\n{json-file map[]}") + 'Vì sao, và khi nó có hiệu lực thì cấu hình đó mua cho bạn cái gì?',
          ),
          options: [
            B(
              'Daemon defaults are not retroactive: existing containers keep the log options they were created with until recreated—restarting is not enough. Once active, rotation enforces a hard per-container ceiling at write time (3 × 50 MB = 150 MB)',
              'Mặc định của daemon không có hiệu lực hồi tố: container cũ giữ nguyên cấu hình lúc tạo cho tới khi được tạo lại, khởi động lại là chưa đủ. Khi đã áp dụng, xoay vòng tạo trần cứng theo từng container ngay lúc ghi (3 × 50 MB = 150 MB)',
            ),
            B(
              '<code>compress: "true"</code> is invalid for <code>json-file</code>, so the daemon rejected the whole <code>log-opts</code> block and fell back to empty options; removing it applies the other two on the next container restart',
              '<code>compress: "true"</code> không hợp lệ với <code>json-file</code> nên daemon bỏ cả khối <code>log-opts</code> và quay về map rỗng; xóa khóa đó đi thì hai tùy chọn còn lại có hiệu lực ở lần khởi động lại kế tiếp',
            ),
            B(
              '<code>docker inspect</code> only shows options written in the compose file, not daemon defaults; the new setting is already active and an empty map just means nothing overrode the host default',
              '<code>docker inspect</code> chỉ hiện tùy chọn ghi trong file compose chứ không hiện mặc định của daemon; cấu hình mới đã chạy rồi và map rỗng chỉ báo rằng không có gì ghi đè mặc định của máy',
            ),
            B(
              'Daemon-wide logging settings apply only to standalone containers; anything launched by compose inherits compose project defaults instead, so you must repeat a <code>logging:</code> block on every service',
              'Cấu hình logging cấp daemon chỉ áp cho container chạy lẻ; mọi container do compose tạo sẽ kế thừa mặc định riêng của compose, nên bắt buộc phải lặp lại khối <code>logging:</code> ở từng service',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Rotation is a ceiling the daemon enforces continuously at write time, known in advance rather than discovered after disk exhaustion; by contrast, a weekly cron truncating files over 200 MB runs too late and destroys the log explaining why the file grew. Also note the second non-retroactive fact: enabling rotation does not shrink an existing 4 GB file—rotation triggers on the next write crossing the limit and renames rather than shrinks.',
            'Xoay vòng là một cái trần do daemon áp liên tục ngay lúc ghi, biết trước thay vì đợi đầy đĩa mới phát hiện; ngược lại, một cron hàng tuần cắt trắng file trên 200 MB vừa chạy quá muộn vừa phá hủy đúng phần log giải thích vì sao file phình. Cũng lưu ý chi tiết không-hồi-tố thứ hai: bật xoay vòng không thu nhỏ một file đã 4 GB—xoay vòng chỉ kích hoạt ở lần ghi kế tiếp vượt ngưỡng và thực hiện đổi tên chứ không co nhỏ file.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured on 200,000 realistic log lines, three runs, byte-identical:' + code(
              'raw       29.52 MB   (154.8 bytes/line)\n' +
              'gzip -6    2.42 MB   12.20x smaller\n' +
              'zstd       2.13 MB   13.88x smaller',
            ) + 'Which decision does that ratio change?',
            'Đo trên 200.000 dòng log thực tế, ba lượt giống nhau từng byte:' + code(
              'thô       29,52 MB   (154,8 byte/dòng)\n' +
              'gzip -6    2,42 MB   nhỏ hơn 12,20 lần\n' +
              'zstd       2,13 MB   nhỏ hơn 13,88 lần',
            ) + 'Hệ số đó làm đổi quyết định nào?',
          ),
          options: [
            B(
              'Retention can be set to forever at negligible cost, because a year of compressed logs takes roughly the space of a month of raw logs today; the only practical ceiling left is index size, which depends on distinct labels rather than bytes',
              'Có thể đặt thời gian giữ log thành vĩnh viễn với chi phí không đáng kể, vì một năm log nén chỉ tốn cỡ một tháng log thô hôm nay; trần thực tế duy nhất còn lại là kích thước chỉ mục, vốn phụ thuộc số nhãn riêng biệt chứ không theo số byte',
            ),
            B(
              'Compression should be turned off, because the CPU spent reaching 12× costs more per month than the disk saved on a small VPS, and the shipper has the least CPU headroom; benchmark shipper CPU and keep whichever leaves more margin',
              'Nên tắt nén, vì phần CPU tiêu tốn để đạt 12× đắt hơn dung lượng đĩa tiết kiệm được trên một VPS cỡ nhỏ, mà trình thu gom lại dư ít CPU nhất; hãy đo CPU của trình thu gom trước và sau rồi giữ cấu hình chừa nhiều dư địa hơn',
            ),
            B(
              'It changes where logs live, not retention: compressed chunk storage uses over 10× less disk than Docker\'s default uncompressed local files. Since many managed stores bill mainly per GB ingested, cutting volume is what moves the bill',
              'Nó đổi nơi log sống chứ không quyết định giữ bao lâu: kho nén theo khối tốn ít hơn trên 10 lần so với file mặc định chưa nén của Docker. Vì nhiều kho quản lý tính phí chủ yếu theo GB nạp vào, giảm lượng log mới làm đổi hóa đơn',
            ),
            B(
              'Local rotation limits can be relaxed because <code>compress: "true"</code> applies the same 12× ratio to both the active file and rotated files, turning a 50 MB cap into roughly 600 MB of local history',
              'Có thể nới giới hạn xoay vòng cục bộ vì <code>compress: "true"</code> áp đúng tỉ lệ 12× cho cả file đang ghi lẫn file đã xoay, biến mức trần 50 MB thành khoảng 600 MB lịch sử cục bộ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Structured logs compress extraordinarily well because the same field names repeat on every line, so two different numbers govern two different decisions: uncompressed size governs local disk (Docker\'s <code>json-file</code> writes uncompressed by default, and even with <code>compress: "true"</code> only rotated files are gzipped—never the active file), while compressed chunk size governs long-term storage. Because many hosted log platforms bill primarily on ingestion volume rather than compressed bytes stored, the real cost levers are cutting volume: dropping debug, emitting one completion line per request, and skipping successful health probes.',
            'Log có cấu trúc nén cực tốt vì vẫn những tên trường đó lặp trên mọi dòng, nên hai con số khác nhau quyết định hai việc khác nhau: kích thước chưa nén quyết định đĩa cục bộ (<code>json-file</code> của Docker mặc định ghi không nén, và kể cả khi bật <code>compress: "true"</code> thì chỉ file ĐÃ XOAY mới được gzip—không bao giờ nén file đang ghi), còn kích thước sau nén quyết định dung lượng lưu trữ dài hạn. Vì nhiều nền tảng log quản lý tính tiền chủ yếu theo lượng dữ liệu nạp vào hơn là số byte nén nằm trên đĩa, cần gạt giảm hóa đơn thật sự là giảm lượng log: bỏ debug, ghi một dòng hoàn tất cho mỗi request và bỏ qua các lượt kiểm tra sức khỏe thành công.',
          ),
        }),

        mcq({
          prompt: B(
            'Your shipper gives you at-least-once delivery, which is what every real shipper offers. A colleague builds an alert on ' + c('count of lines matching level="error" in the last 5 minutes') + '. What is the objection?',
            'Trình thu gom log của bạn cho hợp đồng giao ÍT NHẤT MỘT LẦN, đúng thứ mà mọi trình thu gom thật đều cho. Một đồng nghiệp dựng cảnh báo trên ' + c('số dòng khớp level="error" trong 5 phút vừa rồi') + '. Phản đối ở đây là gì?',
          ),
          options: [
            B(
              'At-least-once means a retry can deliver a line twice, so a log count is an estimate rather than a measurement. Exact counts belong in an in-process counter metric, and scanning logs also slows down as traffic grows',
              'Giao ít-nhất-một-lần nghĩa là dòng gửi lại có thể tới hai lần, nên đếm dòng log chỉ là ước lượng. Đếm chính xác cần counter ngay trong tiến trình, còn quét log sẽ chậm dần khi lưu lượng tăng',
            ),
            B(
              'At-least-once means log lines can arrive out of order, so a five-minute window includes six-minute-old entries while missing four-minute-old ones; widening the alert window to fifteen minutes eliminates the skew and makes the count exact',
              'Giao ít-nhất-một-lần nghĩa là các dòng log có thể tới sai thứ tự, nên cửa sổ năm phút dính dòng từ sáu phút trước và sót dòng từ bốn phút trước; nới cửa sổ cảnh báo lên mười lăm phút sẽ hết lệch và làm phép đếm chính xác',
            ),
            B(
              'There is no real objection: duplicate deliveries are rare enough to fall below normal alert thresholds, and counting error log lines is the standard way to alert when Prometheus is not deployed yet',
              'Không có gì đáng phản đối: bản gửi trùng trong thực tế đủ hiếm để nằm dưới ngưỡng cảnh báo thông thường, và đếm dòng log lỗi là cách tiêu chuẩn để tạo cảnh báo khi bạn chưa triển khai Prometheus',
            ),
            B(
              'At-least-once only affects the network hop; every log store automatically deduplicates all retried lines on ingest and guarantees exact-once counts, so the only valid objection to this alert is query latency',
              'Giao ít-nhất-một-lần chỉ ảnh hưởng chặng mạng; mọi kho log đều tự động khử trùng lặp toàn bộ dòng gửi lại lúc nạp và bảo đảm số đếm đúng-một-lần, nên phản đối hợp lý duy nhất với cảnh báo này chỉ là độ trễ truy vấn',
            ),
          ],
          correct: 0,
          explanation: EX(
            'True exactly-once delivery is not on offer for log pipelines; anyone promising it means at-least-once plus best-effort deduplication. Even stores such as Loki that suppress identical-timestamp, identical-line duplicates within the same stream do not provide an exact-once counting contract across re-timestamped retries, multiple streams, or pipeline drops. So a log-line count is always an estimate, and scanning logs gets slower as traffic rises until flaky alerts time out and get muted. If you need an exact count, increment a Counter metric in the request path before shipping.',
            'Hợp đồng giao đúng-một-lần thật sự không có sẵn cho đường ống log; nơi nào hứa như vậy đều là giao ít-nhất-một-lần kèm khử trùng lặp mức cố gắng tốt nhất. Ngay cả những kho như Loki có bỏ qua bản ghi trùng hệt cả dấu thời gian lẫn nội dung trong cùng một luồng cũng không bảo đảm phép đếm đúng-một-lần trước các lần gửi lại bị gắn dấu thời gian mới, khác luồng, hay mất dòng khi nghẽn. Vì vậy đếm dòng log luôn chỉ là ước lượng, và việc quét log chậm dần theo lưu lượng tới khi cảnh báo hết giờ rồi bị tắt tiếng. Cần số đếm chính xác thì tăng một chỉ số Counter ngay trên đường request trước khi thu gom.',
          ),
        }),

        mcq({
          prompt: B(
            'Two LogQL queries against a Loki that holds every container on the VPS:' + code(
              'A   {container="cuonghoangdev_backend"} |= "notes"\n' +
              'B   {level="error"} |= "notes"',
            ) + 'Both are short and both return results. Why is B the dangerous one?',
            'Hai truy vấn LogQL trên một Loki đang chứa mọi container của VPS:' + code(
              'A   {container="cuonghoangdev_backend"} |= "notes"\n' +
              'B   {level="error"} |= "notes"',
            ) + 'Cả hai đều ngắn và cả hai đều trả về kết quả. Vì sao B mới là cái nguy hiểm?',
          ),
          options: [
            B(
              '<code>level</code> is a high-cardinality label while <code>container</code> is bounded, so B fans out across far more distinct streams; dropping <code>level</code> from labels and parsing it with <code>| json</code> makes B as cheap as A',
              '<code>level</code> là nhãn có lực lượng cao còn <code>container</code> có chặn nên B chọn nhiều luồng riêng biệt hơn hẳn; bỏ <code>level</code> khỏi tập nhãn và rút nó bằng <code>| json</code> lúc truy vấn sẽ làm B rẻ ngang A',
            ),
            B(
              'B pins only <code>level</code>, so it matches across every container and job. Because Loki indexes labels—not line content—the line filter must scan every byte of all selected streams; always pin container or job first',
              'B chỉ ghim <code>level</code> nên chọn luồng ở mọi container và job. Vì Loki không đánh chỉ mục nội dung dòng, bộ lọc phải quét hết các luồng khớp; hãy ghim container hoặc job trước',
            ),
            B(
              '<code>|=</code> does a raw substring match instead of a field match, so B hits the word "notes" inside JSON keys as well as values and returns far more rows than intended; switching to <code>| json | msg=~"notes"</code> fixes the cost',
              '<code>|=</code> khớp chuỗi con thô thay vì khớp theo trường nên B trúng cả chữ "notes" nằm trong tên khóa JSON lẫn giá trị và trả về nhiều dòng hơn dự kiến; đổi sang <code>| json | msg=~"notes"</code> sẽ hết tốn kém',
            ),
            B(
              'B specifies no time range, so Loki defaults to its full retention period; adding an explicit range such as <code>[1h]</code> bounds the scan and makes both queries cost the same',
              'B không ghi khoảng thời gian nên Loki quét toàn bộ thời gian lưu trữ mặc định; thêm bộ chọn khoảng như <code>[1h]</code> sẽ chặn phạm vi quét và làm hai truy vấn tốn ngang nhau',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Every LogQL query picks streams by indexed labels, then greps inside those streams—so on a shared store, pinning only <code>level</code> can fan out across thousands of streams and hundreds of gigabytes. A short query can still carry a huge scan bill. Loki stays cheap because it does NOT build a full-text index, so your first selector should always pin the container or job and narrow from there. <strong>Suy luận theo tài liệu Grafana, chưa chạy được</strong> — no Loki instance was stood up for this exam, so this question asks about query semantics rather than a measured timing.',
            'Mọi truy vấn LogQL đều chọn luồng theo nhãn đã đánh chỉ mục rồi mới grep bên trong chúng—nên trên một kho dùng chung, chỉ ghim mỗi <code>level</code> có thể kéo vào hàng nghìn luồng và hàng trăm gigabyte. Truy vấn ngắn nhưng chi phí quét vẫn rất lớn. Loki rẻ vì KHÔNG dựng chỉ mục toàn văn, nên bộ chọn đầu tiên phải luôn ghim container hoặc job rồi mới thu hẹp dần. <strong>Suy luận theo tài liệu Grafana, chưa chạy được</strong> — không có bản Loki nào được dựng cho đề này, nên câu này hỏi ngữ nghĩa truy vấn chứ không hỏi số đo thời gian.',
          ),
        }),
        // ── Chương 3 — nối ngữ cảnh ──────────────────────────────────────
        mcq({
          prompt: B(
            'Two middlewares that both compile and both look reasonable. Only one puts the whole request inside the store:' + code(
              '// A\n' +
              'requestContext.run({ requestId: id }, next);\n' +
              '\n' +
              '// B\n' +
              'requestContext.run({ requestId: id }, () => {});\n' +
              'next();',
            ) + 'What does B produce, and why?',
            'Hai middleware, cả hai đều biên dịch được và cả hai đều nhìn hợp lý. Chỉ một cái đặt được cả cái request vào trong ngữ cảnh:' + code(
              '// A\n' +
              'requestContext.run({ requestId: id }, next);\n' +
              '\n' +
              '// B\n' +
              'requestContext.run({ requestId: id }, () => {});\n' +
              'next();',
            ) + 'B sinh ra cái gì, và vì sao?',
          ),
          options: [
            B(
              'B behaves identically to A: <code>run()</code> binds the store to the current async resource and every subsequent continuation inherits it, so invoking <code>next()</code> on the following line stays inside the same async context',
              'B chạy y hệt A: <code>run()</code> gắn store vào tài nguyên bất đồng bộ hiện hành và mọi phần tiếp nối tạo sau đó đều thừa kế nó, nên gọi <code>next()</code> ở dòng kế tiếp vẫn nằm trong cùng ngữ cảnh bất đồng bộ',
            ),
            B(
              'B throws at runtime because <code>run()</code> requires its callback to remain pending across the request; an empty arrow function returns at once and leaves the store pointing at a destroyed async resource',
              'B ném lỗi lúc chạy vì <code>run()</code> đòi callback phải giữ trạng thái chờ xuyên suốt request; một hàm mũi tên rỗng trả về ngay lập tức và để store trỏ vào một tài nguyên bất đồng bộ đã bị hủy',
            ),
            B(
              'B binds the store to the response object rather than the request, so lines emitted after <code>res.on(&quot;finish&quot;)</code> include the id while earlier handler lines lack it—making completion logs look fine while error logs lose it',
              'B gắn store vào đối tượng response thay vì request, nên các dòng phát ra sau <code>res.on(&quot;finish&quot;)</code> đều có id còn các dòng trong handler trước đó bị thiếu—khiến log hoàn tất trông đúng nhưng log lỗi mất id',
            ),
            B(
              'B opens and closes the store on the same line, so <code>next()</code> and the rest of the request run outside it and <code>getStore()</code> returns <code>undefined</code> everywhere; pass <code>next</code> into <code>run()</code>',
              'B mở rồi đóng phạm vi store ngay trên cùng một dòng, nên <code>next()</code> và toàn bộ phần còn lại của request chạy ngoài nó khiến <code>getStore()</code> trả về <code>undefined</code> ở mọi nơi; cần truyền thẳng <code>next</code> vào <code>run()</code>',
            ),
          ],
          correct: 3,
          explanation: EX(
            'The store follows the async chain started inside <code>run(store, cb)</code>: everything <code>cb</code> calls—later middlewares, router, handler, awaited services, and error handler—sees the store. Passing <code>next</code> into <code>run()</code> is the whole trick. With an empty callback, the scope ends immediately and the failure is completely silent: a logger that attaches <code>requestId</code> only when a store exists will simply emit lines without it forever.',
            'Cái store đi theo chuỗi bất đồng bộ bắt đầu bên trong <code>run(store, cb)</code>: mọi thứ <code>cb</code> gọi—các middleware sau, bộ định tuyến, handler, service được await và bộ xử lý lỗi—đều thấy store này. Truyền <code>next</code> vào trong <code>run()</code> chính là toàn bộ cái mẹo. Với một callback rỗng, phạm vi kết thúc ngay lập tức và lỗi này hoàn toàn im lặng: một logger chỉ gắn <code>requestId</code> khi có ngữ cảnh sẽ cứ thế ghi ra những dòng thiếu id mãi mãi.',
          ),
        }),

        mcq({
          prompt: B(
            'Measured on Node v22.21.0, three runs, byte-identical. Three concurrent requests A, B and C, each setting a module-level <code>currentId</code> and also entering an <code>AsyncLocalStorage</code> store, then awaiting for a different delay:' + code(
              'A.start        als=A module=A\n' +
              'B.start        als=B module=B\n' +
              'C.start        als=C module=C\n' +
              'B.afterAwait   als=B module=C\n' +
              'C.afterAwait   als=C module=C\n' +
              'A.afterAwait   als=A module=C',
            ) + 'Read the <code>module</code> column. What exactly is wrong with it, and why is that worse than having no id at all?',
            'Đo trên Node v22.21.0, ba lượt giống nhau từng byte. Ba request A, B, C chạy đồng thời, mỗi cái vừa gán một biến <code>currentId</code> ở phạm vi module vừa vào một store <code>AsyncLocalStorage</code>, rồi await với độ trễ khác nhau:' + code(
              'A.start        als=A module=A\n' +
              'B.start        als=B module=B\n' +
              'C.start        als=C module=C\n' +
              'B.afterAwait   als=B module=C\n' +
              'C.afterAwait   als=C module=C\n' +
              'A.afterAwait   als=A module=C',
            ) + 'Hãy đọc cột <code>module</code>. Nó sai chính xác ở chỗ nào, và vì sao thế còn tệ hơn là không có id nào?',
          ),
          options: [
            B(
              'All three <code>afterAwait</code> lines are wrong because a module variable is never restored after an <code>await</code>; the column carries no useful data and every line from it must be discarded',
              'Cả ba dòng <code>afterAwait</code> đều sai vì biến ở phạm vi module không bao giờ được khôi phục sau <code>await</code>; cột này vô nghĩa và mọi dòng sinh ra từ nó đều phải vứt bỏ',
            ),
            B(
              'Only A is wrong because A had the longest delay and resumed last; requests finishing in start order are unaffected, which is why the pattern works in services with short handlers',
              'Chỉ mình A sai vì A có độ trễ lâu nhất nên chạy tiếp sau cùng; những request kết thúc đúng thứ tự bắt đầu không bị ảnh hưởng, nên khuôn mẫu này vẫn ổn ở các dịch vụ handler ngắn',
            ),
            B(
              'Nothing is wrong: the module column tracks the most recently started request, which is valid context that simply answers a different question than the <code>AsyncLocalStorage</code> column',
              'Không có gì sai: cột module ghi lại request được bắt đầu gần nhất, một thông tin ngữ cảnh hợp lệ chỉ trả lời một câu hỏi khác với cột <code>AsyncLocalStorage</code>',
            ),
            B(
              'Both A and B log C\'s ID after awaiting, while C is right only by accident because it wrote last. Nothing errors or looks blank—unlike missing context, borrowed context creates confident, wrong evidence',
              'Cả A lẫn B đều ghi nhầm ID của C sau khi await, còn C chỉ đúng do tình cờ gán sau cùng. Không có lỗi hay trường trống—khác với ngữ cảnh thiếu dễ thấy, ngữ cảnh bị mượn tạo ra bằng chứng sai đầy tự tin',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Two of the three <code>afterAwait</code> lines carry the wrong ID (A and B both say C) and the third is right only by coincidence, so even a spot check has a one-in-three chance of misleading you. A module-level variable appears to work in local development where requests rarely overlap, then silently corrupts logs under real concurrency. Because <code>AsyncLocalStorage</code> attaches each store to its own async execution chain, concurrent requests stay isolated.' +
              sim('observability-context', 'obs-3-2-asynclocalstorage', 'Watch two requests share one variable'),
            'Hai trong ba dòng <code>afterAwait</code> mang nhầm ID (cả A và B đều ghi C), còn dòng thứ ba chỉ đúng do ngẫu nhiên, nên ngay cả kiểm tra lướt cũng có một phần ba cơ hội đánh lừa bạn. Biến phạm vi module có vẻ chạy tốt ở môi trường phát triển nơi ít có request chồng chéo, rồi âm thầm làm hỏng dữ liệu khi chạy đồng thời thật. Vì <code>AsyncLocalStorage</code> gắn từng store vào chuỗi thực thi bất đồng bộ riêng, các request đồng thời không bao giờ nhìn thấy hay đè lên nhau.' +
              sim('observability-context', 'obs-3-2-asynclocalstorage', 'Xem hai request dùng chung một biến'),
          ),
        }),

        mcq({
          prompt: B(
            'Two facts about this repository, both checkable with grep:' + code(
              '$ grep -n "proxy_set_header" nginx/nginx.conf\n' +
              '171:  proxy_set_header Host $host;\n' +
              '172:  proxy_set_header X-Real-IP $remote_addr;\n' +
              '173:  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n' +
              '174:  proxy_set_header X-Forwarded-Proto $scheme;\n' +
              '\n' +
              '$ grep -c "X-Request-ID\\|request_id" nginx/nginx.conf\n' +
              '0',
            ) + 'The Express middleware honors an inbound <code>X-Request-ID</code>. What is the consequence of these two facts together?',
            'Hai dữ kiện về kho này, cả hai đều kiểm được bằng grep:' + code(
              '$ grep -n "proxy_set_header" nginx/nginx.conf\n' +
              '171:  proxy_set_header Host $host;\n' +
              '172:  proxy_set_header X-Real-IP $remote_addr;\n' +
              '173:  proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;\n' +
              '174:  proxy_set_header X-Forwarded-Proto $scheme;\n' +
              '\n' +
              '$ grep -c "X-Request-ID\\|request_id" nginx/nginx.conf\n' +
              '0',
            ) + 'Middleware của Express có tôn trọng một <code>X-Request-ID</code> gửi tới. Hai dữ kiện đó cộng lại dẫn tới hệ quả gì?',
          ),
          options: [
            B(
              'None that matters: because <code>proxy_pass</code> forwards inbound client headers by default, nginx and Express automatically share and record the same request ID across both access logs and backend logs with no extra nginx configuration',
              'Chẳng hệ quả gì đáng kể: vì mặc định <code>proxy_pass</code> chuyển tiếp mọi header của client, nginx và Express tự động dùng chung và ghi lại cùng một request ID trong cả access log lẫn log backend mà không cần cấu hình thêm ở nginx',
            ),
            B(
              'Client-sent <code>X-Request-ID</code> passes through nginx unoverwritten, while normal requests get a fresh Express ID; because nginx neither logs nor forwards <code>$request_id</code>, nginx 502s and backend errors cannot be joined',
              '<code>X-Request-ID</code> do client gửi đi thẳng qua nginx không bị ghi đè, còn request thường được Express tự tạo ID mới; vì nginx không ghi log lẫn chuyển tiếp <code>$request_id</code>, lỗi 502 của nginx không nối được với log backend',
            ),
            B(
              'nginx rejects any request carrying an <code>X-Request-ID</code> header with HTTP 400 because headers omitted from <code>proxy_set_header</code> are treated as disallowed, so Express\'s inbound-ID branch can never execute in production',
              'nginx từ chối mọi request mang header <code>X-Request-ID</code> bằng mã HTTP 400 vì các header không nằm trong danh sách <code>proxy_set_header</code> bị coi là không hợp lệ, nên nhánh đọc ID gửi tới ở Express không bao giờ chạy',
            ),
            B(
              'nginx automatically injects <code>$request_id</code> as <code>X-Request-ID</code> on every proxied request, so you should remove Express\'s inbound-ID branch to stop the two logs from disagreeing',
              'nginx tự động chèn <code>$request_id</code> vào header <code>X-Request-ID</code> trên mọi request chuyển tiếp, nên cần xóa nhánh nhận ID ở Express để tránh hai bên ghi hai giá trị khác nhau',
            ),
          ],
          correct: 1,
          explanation: EX(
            'In nginx, <code>proxy_pass_request_headers</code> is <code>on</code> by default, so <code>proxy_set_header</code> overrides or adds headers rather than acting as an allowlist. That creates two problems here: any client-supplied <code>X-Request-ID</code> passes straight through to Express unverified (allowing clients to choose or spoof IDs), while ordinary browser requests arrive with no header so Express mints its own. Meanwhile nginx generates <code>$request_id</code> for every request and this config neither logs it nor forwards it, leaving nginx 502s and backend errors unjoinable. The two-line fix is to add <code>$request_id</code> to <code>log_format</code> and set <code>proxy_set_header X-Request-ID $request_id;</code>.',
            'Trong nginx, <code>proxy_pass_request_headers</code> mặc định là <code>on</code>, nên <code>proxy_set_header</code> chỉ ghi đè hoặc thêm header chứ không phải danh sách cho phép. Điều này gây hai hệ quả: mọi <code>X-Request-ID</code> do client gửi đều lọt thẳng tới Express không bị ghi đè (client có thể tự đặt hoặc giả mạo ID), còn request trình duyệt bình thường không có header nên Express tự sinh ID riêng. Trong khi đó nginx có sẵn <code>$request_id</code> cho từng request nhưng cấu hình này không ghi log lẫn chuyển tiếp nó, khiến lỗi 502 ở nginx và lỗi backend không nối được với nhau. Cách sửa gọn trong hai dòng: thêm <code>$request_id</code> vào <code>log_format</code> và đặt <code>proxy_set_header X-Request-ID $request_id;</code>.',
          ),
        }),

        mcq({
          prompt: B(
            'Postgres logs a slow query, and the line contains only SQL:' + code('duration: 4821.332 ms  execute: SELECT ... FROM "Note" WHERE ...') + 'Express cannot send a header to Postgres. How do you make that line joinable to the request that caused it?',
            'Postgres ghi lại một truy vấn chậm, và dòng ấy chỉ có SQL:' + code('duration: 4821.332 ms  execute: SELECT ... FROM "Note" WHERE ...') + 'Express không gửi được header sang Postgres. Làm sao để nối dòng ấy về đúng cái request đã gây ra nó?',
          ),
          options: [
            B(
              'Set a transaction-scoped session variable at the start of each request with <code>SET LOCAL app.request_id = ...</code>; Postgres automatically appends every custom session variable to its slow-query log entries when a statement exceeds the threshold',
              'Đặt một biến phiên theo giao dịch ở đầu mỗi request bằng <code>SET LOCAL app.request_id = ...</code>; Postgres tự động gắn mọi biến phiên tùy chỉnh vào bản ghi slow-query log mỗi khi câu lệnh vượt ngưỡng thời gian',
            ),
            B(
              'Dedicate one pooled connection per request so the Postgres backend PID uniquely identifies the request; the pool already logs which request holds each connection, making the join a simple lookup on PID and timestamp',
              'Cấp riêng một kết nối trong bể cho mỗi request để PID phía sau của Postgres định danh duy nhất request đó; bản thân bể đã ghi request nào giữ kết nối nào, nên phép nối chỉ cần tra theo PID và dấu thời gian',
            ),
            B(
              'You cannot join Postgres logs to requests because the database has its own clock and protocol; log query duration on the app side instead and match entries by duration and timestamp',
              'Không nối được log Postgres với request vì cơ sở dữ liệu có đồng hồ và giao thức riêng; hãy ghi thời lượng truy vấn ở phía ứng dụng rồi khớp hai bên theo thời lượng và dấu thời gian',
            ),
            B(
              'Embed the context in a leading SQL comment (the sqlcommenter convention), such as <code>/*requestId="V1StGXR8_Z5j",route="/api/v1/notes"*/ SELECT ...</code>, so it appears verbatim in Postgres\'s slow-query log and joins to your app logs',
              'Đưa ngữ cảnh vào chú thích SQL ở đầu lệnh (sqlcommenter), như <code>/*requestId="V1StGXR8_Z5j",route="/api/v1/notes"*/ SELECT ...</code>, để nó hiện nguyên văn trong slow-query log của Postgres và nối với log ứng dụng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Adding an SQL comment preserves the per-request context verbatim in Postgres\'s slow-query log (and <code>pg_stat_activity</code>), so you can search for the same <code>requestId</code> across both application logs and database slow-query entries. Note that this is for the slow-query log rather than <code>pg_stat_statements</code>: <code>pg_stat_statements</code> aggregates by normalized <code>queryid</code> (ignoring comments) and retains only the first execution\'s query text, so a per-request ID stored there would belong to whichever request ran first. Together, "the API was slow" and "this exact query took 4.8 seconds" become conclusive.',
            'Thêm chú thích SQL giúp giữ nguyên ngữ cảnh của từng request trong slow-query log của Postgres (và <code>pg_stat_activity</code>), nhờ đó bạn tìm được cùng một <code>requestId</code> trong cả log ứng dụng lẫn bản ghi truy vấn chậm. Lưu ý điều này áp dụng cho slow-query log chứ không phải <code>pg_stat_statements</code>: <code>pg_stat_statements</code> gộp câu lệnh theo <code>queryid</code> đã chuẩn hóa (bỏ qua chú thích) và chỉ giữ nguyên văn câu lệnh của lần chạy đầu tiên, nên <code>requestId</code> ở đó thuộc về request đầu tiên chứ không phải mọi request về sau. Khi đứng cạnh nhau, "API chậm" và "truy vấn này mất 4,8 giây" cho kết luận rõ ràng.',
          ),
        }),

        mcq({
          prompt: B(
            'Your service sits behind Cloudflare and then nginx, so <code>X-Forwarded-For</code> arrives at Express as ' + c('<client>, <cloudflare>') + ' (with nginx as the direct peer). A colleague reads the leftmost value into the log line and into the rate limiter. What is wrong, and what is the correct configuration?',
            'Dịch vụ của bạn nằm sau Cloudflare rồi tới nginx, nên <code>X-Forwarded-For</code> tới Express ở dạng ' + c('<client>, <cloudflare>') + ' (còn nginx là đầu nối TCP trực tiếp). Một đồng nghiệp lấy giá trị ngoài cùng bên trái đưa vào dòng log và bộ giới hạn tần suất. Sai ở đâu, và cấu hình đúng là gì?',
          ),
          options: [
            B(
              'Proxies append to the right and clients can pre-fill the header, making the leftmost IP spoofable in logs and rate limits. Set <code>app.set("trust proxy", 2)</code> and read <code>req.ip</code> so Express skips your two proxies from the right',
              'Proxy nối vào bên phải còn client tự điền được header, nên IP ngoài cùng bên trái dễ bị giả mạo trong log và rate limit. Đặt <code>app.set("trust proxy", 2)</code> và đọc <code>req.ip</code> để Express bỏ hai proxy từ phải sang',
            ),
            B(
              'The leftmost value is trustworthy by specification because reverse proxies prepend rather than append their peer address, so the log line is right and only the rate limiter is wrong for not keying on the authenticated user ID',
              'Giá trị ngoài cùng bên trái là đáng tin theo đặc tả vì reverse proxy chèn địa chỉ phía trước vào đầu chứ không nối vào cuối, nên dòng log đã đúng và chỉ bộ giới hạn tần suất sai vì không khóa theo user ID đã xác thực',
            ),
            B(
              'Reading the leftmost entry works correctly behind two proxies, but IP addresses are personal data under privacy laws, so the proper fix is to strip the header before logging and rate-limit on a salted hash of it instead',
              'Đọc phần tử ngoài cùng bên trái hoạt động đúng sau hai lớp proxy, nhưng địa chỉ IP là dữ liệu cá nhân theo quy định bảo mật, nên cách sửa đúng là xóa header trước khi ghi log và giới hạn tần suất theo mã băm có muối của nó',
            ),
            B(
              'The only bug is leaving <code>trust proxy</code> unset; setting it to <code>true</code> tells Express the whole chain is trustworthy and returns the leftmost address automatically',
              'Lỗi duy nhất là chưa bật <code>trust proxy</code>; đặt nó thành <code>true</code> sẽ báo Express tin cả chuỗi và tự động trả về địa chỉ ngoài cùng bên trái đúng như bạn cần',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Each proxy appends the IP of its caller to the right of <code>X-Forwarded-For</code>: Cloudflare appends <code>&lt;client&gt;</code>, and nginx appends <code>&lt;cloudflare&gt;</code> while connecting to Express as the direct peer. If an attacker sends a pre-populated header, Express sees <code>&lt;spoofed&gt;, &lt;client&gt;, &lt;cloudflare&gt;</code>. With <code>app.set("trust proxy", 2)</code>, Express skips the two hops you actually control from the right (nginx as the socket peer, then Cloudflare) and returns <code>&lt;client&gt;</code>. Option D (<code>trust proxy: true</code>) is a common production bug: trusting the whole chain hands back the attacker-controlled leftmost value.',
            'Mỗi proxy nối địa chỉ của bên gọi mình vào bên phải <code>X-Forwarded-For</code>: Cloudflare nối <code>&lt;client&gt;</code>, rồi nginx nối <code>&lt;cloudflare&gt;</code> còn bản thân nginx là đầu nối TCP trực tiếp tới Express. Nếu kẻ tấn công điền sẵn header, Express nhận <code>&lt;spoofed&gt;, &lt;client&gt;, &lt;cloudflare&gt;</code>. Với <code>app.set("trust proxy", 2)</code>, Express bỏ qua đúng hai chặng bạn kiểm soát tính từ phải (nginx ở socket rồi Cloudflare) và trả về <code>&lt;client&gt;</code>. Lựa chọn D (<code>trust proxy: true</code>) là lỗi rất hay bị đẩy lên production: tin cả chuỗi đồng nghĩa trả về đúng giá trị ngoài cùng bên trái do kẻ tấn công chèn vào.',
          ),
        }),

        mcq({
          prompt: B(
            'You receive ' + c('traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01') + ' and then make an outbound call to the LLM gateway. Choose the TWO statements that describe the header you must send. (choose TWO)',
            'Bạn nhận được ' + c('traceparent: 00-4bf92f3577b34da6a3ce929d0e0e4736-00f067aa0ba902b7-01') + ' rồi gọi ra ngoài tới cổng LLM. Chọn HAI phát biểu mô tả đúng cái header bạn phải gửi đi. (chọn HAI)',
          ),
          options: [
            B(
              'The trace-id stays byte-for-byte identical, because it names the logical operation and never changes for its whole life',
              'Phần trace-id giữ nguyên từng byte, vì nó gọi tên cái thao tác logic và không bao giờ đổi trong suốt vòng đời của nó',
            ),
            B(
              'The parent-id must be a NEW 16-hex value — your own span\'s id — because that field means "who called me" and changes at every hop',
              'Phần parent-id phải là một giá trị 16 chữ số hex MỚI — id span của chính bạn — vì trường ấy có nghĩa là "ai đã gọi tôi" và đổi ở mỗi chặng',
            ),
            B(
              'The parent-id must be copied through unchanged, because the far end needs to know which span originally started the trace',
              'Phần parent-id phải được chép nguyên xi, vì đầu bên kia cần biết span nào đã khởi đầu cái trace này',
            ),
            B(
              'The flags byte should be recomputed from your own sampling decision, so that each service decides independently whether the call it makes is worth keeping',
              'Byte cờ nên được tính lại theo quyết định lấy mẫu của chính bạn, để mỗi dịch vụ tự quyết một cách độc lập xem lời gọi mình thực hiện có đáng giữ hay không',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'Four fields, fixed widths, dash-separated: version, trace-id (16 bytes / 32 hex, one per logical operation), parent-id (8 bytes / 16 hex, THIS span, changes at every hop) and flags. Option C inverts the meaning of parent-id — it is not the root, it is your immediate caller, which is exactly what lets a tool draw a tree rather than a list. Option D is the mistake the flags byte exists to prevent: whoever decides "keep this trace" decides ONCE, at the edge, and every downstream service honors it. Sampling independently at each hop is how you get traces with holes in them.',
            'Bốn trường, độ rộng cố định, ngăn bằng dấu gạch: version, trace-id (16 byte / 32 hex, một cái cho mỗi thao tác logic), parent-id (8 byte / 16 hex, chính là SPAN NÀY, đổi ở mỗi chặng) và flags. Lựa chọn C hiểu ngược nghĩa của parent-id — nó không phải cái gốc, nó là bên gọi TRỰC TIẾP của bạn, và đúng điều đó mới cho phép một công cụ vẽ ra một cái cây thay vì một danh sách. Lựa chọn D là đúng cái sai lầm mà byte cờ sinh ra để ngăn: ai quyết "giữ trace này" thì quyết MỘT LẦN, ở biên, và mọi dịch vụ phía sau tôn trọng quyết định đó. Mỗi chặng tự lấy mẫu riêng chính là cách bạn thu được những cái trace thủng lỗ chỗ.',
          ),
        }),

        mcq({
          prompt: B(
            'The middleware accepts an inbound id when it is at most 64 characters. Measured against the OpenTelemetry W3C propagator (API 1.9.1), the validation regex the course gives for <code>traceparent</code> — ' + c('/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/') + ' — ACCEPTS an all-zero trace-id and an all-zero parent-id, while the propagator REJECTS both. What is the general lesson for an id that arrives from the internet?',
            'Middleware nhận một id gửi tới khi nó dài không quá 64 ký tự. Đo thật với bộ truyền ngữ cảnh W3C của OpenTelemetry (API 1.9.1): đoạn regex kiểm <code>traceparent</code> mà giáo trình đưa ra — ' + c('/^00-([0-9a-f]{32})-([0-9a-f]{16})-([0-9a-f]{2})$/') + ' — NHẬN cả trace-id toàn số 0 lẫn parent-id toàn số 0, trong khi bộ truyền ngữ cảnh TỪ CHỐI cả hai. Bài học chung cho một cái id đến từ internet là gì?',
          ),
          options: [
            B(
              'An inbound correlation ID should never be honored under any circumstances—even from your own edge proxy or internal gateway—because any header originating on a network hop can be manipulated, so every service must always ignore it and mint a new ID',
              'Không bao giờ được tôn trọng ID tương quan gửi tới trong bất kỳ trường hợp nào—kể cả từ proxy biên hay cổng nội bộ của chính bạn—vì mọi header qua chặng mạng đều có thể bị sửa, nên dịch vụ nào cũng phải bỏ qua và luôn tự sinh ID mới',
            ),
            B(
              'The regex must be replaced by the OpenTelemetry propagator in every case, because a third-party library implementing a standard is always bug-free and writing custom validation for an internal request ID is never justified',
              'Luôn phải thay regex bằng bộ truyền ngữ cảnh OpenTelemetry trong mọi trường hợp, vì thư viện bên thứ ba cài đặt chuẩn luôn không có lỗi và việc tự viết hàm kiểm tra cho request ID nội bộ không bao giờ hợp lý',
            ),
            B(
              'A length cap or loose regex is not enough for an external join key: validate both allowed characters and spec rules (such as rejecting all-zero trace/parent IDs), generate a fresh ID on failure, and accept inbound IDs only from a proxy you control',
              'Chặn độ dài hay một regex lỏng là chưa đủ cho khóa nối từ bên ngoài: cần kiểm cả tập ký tự hợp lệ lẫn quy tắc đặc tả (như từ chối trace-id/parent-id toàn số 0), tự sinh ID mới nếu sai và chỉ nhận ID gửi tới từ proxy bạn kiểm soát',
            ),
            B(
              'The 64-character cap is the wrong limit: trace IDs are 32 hex characters and request IDs are 12, so tightening the cap to 32 automatically guarantees a valid format',
              'Mức chặn 64 ký tự là sai ngưỡng: trace ID đúng 32 ký tự hex còn request ID là 12, nên chỉ cần siết trần xuống 32 là tự động bảo đảm đúng định dạng hợp lệ',
            ),
          ],
          correct: 2,
          explanation: EX(
            'An inbound ID is a join key, not harmless text. First, untrusted internet clients should not choose your join key at all: a client sending the same constant ID on every request merges unrelated traffic in queries, and one reusing another user\'s ID pollutes that timeline—so accept inbound IDs only across a boundary you control. Second, length checks and naive pattern checks miss semantic rules: W3C Trace Context explicitly marks all-zero trace-id and parent-id values invalid, which the OpenTelemetry propagator rejects while a plain hex regex lets through. Enforce both safe characters and spec constraints (rejecting degenerate values), and fall back to minting your own ID when validation fails.',
            'Một ID gửi tới là khóa nối chứ không phải chuỗi vô hại. Thứ nhất, client ngoài internet không được quyền tự chọn khóa nối của bạn: gửi cùng một ID cố định trên mọi request sẽ trộn lẫn lưu lượng không liên quan trong truy vấn, còn tái sử dụng ID của người khác sẽ làm bẩn dòng thời gian của họ—nên chỉ nhận ID gửi tới qua ranh giới do bạn kiểm soát. Thứ hai, chặn độ dài hay kiểm hình dạng sơ sài đều bỏ sót quy tắc ngữ nghĩa: đặc tả W3C Trace Context coi trace-id và parent-id toàn số 0 là không hợp lệ nên bộ truyền OpenTelemetry từ chối, còn regex chỉ đếm ký tự hex vẫn cho qua. Hãy kiểm cả tập ký tự an toàn lẫn ràng buộc đặc tả (loại giá trị suy biến) và tự sinh ID mới khi không đạt.',
          ),
        }),
        // ── Chương 4 — chỉ số ────────────────────────────────────────────
        mcq({
          prompt: B(
            'A queue occasionally backs up to 4,000 jobs for about 200 milliseconds and then drains. You expose <code>queue_depth</code> as a Gauge and Prometheus scrapes it every 15 seconds. What does the dashboard show, and what should you do about it?',
            'Một hàng đợi thỉnh thoảng dồn lên tới 4.000 việc trong khoảng 200 mili-giây rồi rút hết. Bạn phơi <code>queue_depth</code> dưới dạng Gauge và Prometheus lấy mẫu mỗi 15 giây. Bảng theo dõi hiện ra cái gì, và bạn nên làm gì?',
          ),
          options: [
            B(
              'It shows the burst as a spike whose height is accurate but whose width is stretched: Prometheus holds the scraped value until the next scrape, so a 200 ms burst renders as a 15-second plateau that looks far worse than reality',
              'Nó hiện cú dồn thành một đỉnh cao đúng nhưng rộng bị kéo dài: Prometheus giữ nguyên giá trị vừa lấy cho tới kỳ sau, nên cú dồn 200 ms bị vẽ thành cao nguyên 15 giây trông nghiêm trọng hơn thực tế rất nhiều',
            ),
            B(
              'It shows every burst accurately because <code>prom-client</code> tracks the peak value observed since the previous scrape and exports that maximum instead of the instantaneous reading, which is why Gauges remain reliable at low scrape rates',
              'Nó hiện chính xác mọi cú dồn vì <code>prom-client</code> tự giữ giá trị cực đại xuất hiện từ lần lấy mẫu trước và xuất con số đó thay vì giá trị tức thời, giúp Gauge vẫn đáng tin khi lấy mẫu thưa',
            ),
            B(
              'It draws a sawtooth matching the scrape interval because Prometheus resets every Gauge to zero immediately after a successful scrape; wrapping the Gauge in <code>rate()</code> over the interval reconstructs the true peak depth',
              'Nó vẽ hình răng cưa có chu kỳ đúng bằng khoảng lấy mẫu vì Prometheus đặt lại mọi Gauge về 0 ngay sau mỗi lần lấy mẫu thành công; bọc Gauge trong <code>rate()</code> trên khoảng đó sẽ khôi phục đúng đỉnh dồn thật',
            ),
            B(
              'Almost nothing: a Gauge is sampled at scrape time, so a 200 ms burst between 15 s scrapes has roughly a 1-in-75 chance of being seen. Count bursts with a Counter or bucket wait times with a Histogram instead',
              'Gần như không thấy gì: Gauge chỉ lấy mẫu lúc scrape nên cú dồn 200 ms giữa chu kỳ 15 giây chỉ có cỡ 1/75 cơ hội lọt vào. Hãy đếm bằng Counter hoặc chia ô bằng Histogram',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A Gauge is sampled, not accumulated: its raw value tells you "how full is it right now" at the exact instant of the scrape, and anything that rises and drains between two scrapes is completely invisible. A Counter never misses an event because every burst increments it monotonically, while a Histogram captures the distribution of queue depths or wait times. Keep the Gauge for current depth, and pair it with a Counter or Histogram when short spikes matter. The four metric kinds map to four questions: how many (Counter), how much right now (Gauge), how long across instances (Histogram), and pre-computed single-instance quantiles you cannot aggregate (Summary).',
            'Gauge được lấy mẫu chứ không tích lũy: giá trị thô của nó chỉ trả lời "ngay lúc này đầy tới đâu" tại đúng khoảnh khắc lấy mẫu, nên mọi cú vọt nổi lên rồi rút hết giữa hai kỳ scrape đều tàng hình. Counter không bỏ sót sự kiện nào vì mỗi lần dồn đều tăng đơn điệu, còn Histogram ghi lại phân bố độ sâu hay thời gian chờ. Hãy giữ Gauge cho trạng thái hiện tại và kết hợp Counter hoặc Histogram khi các cú dồn ngắn quan trọng. Bốn loại chỉ số ứng với bốn câu hỏi: bao nhiêu lần (Counter), ngay lúc này bao nhiêu (Gauge), mất bao lâu có thể gộp nhiều bản chạy (Histogram), và phân vị tính sẵn trên một bản chạy không gộp được (Summary).',
          ),
        }),

        mcq({
          prompt: B(
            'Verbatim from a real <code>register.metrics()</code> on prom-client 15.1.3, after six observations on one route:' + code(
              'http_request_duration_seconds_bucket{le="0.01",method="GET",route="/notes/:id"} 0\n' +
              'http_request_duration_seconds_bucket{le="0.025",method="GET",route="/notes/:id"} 2\n' +
              'http_request_duration_seconds_bucket{le="0.05",method="GET",route="/notes/:id"} 4\n' +
              'http_request_duration_seconds_bucket{le="0.1",method="GET",route="/notes/:id"} 4\n' +
              'http_request_duration_seconds_bucket{le="0.5",method="GET",route="/notes/:id"} 5\n' +
              'http_request_duration_seconds_bucket{le="1",method="GET",route="/notes/:id"} 5\n' +
              'http_request_duration_seconds_bucket{le="+Inf",method="GET",route="/notes/:id"} 6\n' +
              'http_request_duration_seconds_sum{method="GET",route="/notes/:id"} 2.825\n' +
              'http_request_duration_seconds_count{method="GET",route="/notes/:id"} 6',
            ) + 'How many requests took MORE than 25 ms but no more than 50 ms, and how many exceeded the largest finite boundary?',
            'Nguyên văn từ một lời gọi <code>register.metrics()</code> thật trên prom-client 15.1.3, sau sáu phép quan sát trên một route:' + code(
              'http_request_duration_seconds_bucket{le="0.01",method="GET",route="/notes/:id"} 0\n' +
              'http_request_duration_seconds_bucket{le="0.025",method="GET",route="/notes/:id"} 2\n' +
              'http_request_duration_seconds_bucket{le="0.05",method="GET",route="/notes/:id"} 4\n' +
              'http_request_duration_seconds_bucket{le="0.1",method="GET",route="/notes/:id"} 4\n' +
              'http_request_duration_seconds_bucket{le="0.5",method="GET",route="/notes/:id"} 5\n' +
              'http_request_duration_seconds_bucket{le="1",method="GET",route="/notes/:id"} 5\n' +
              'http_request_duration_seconds_bucket{le="+Inf",method="GET",route="/notes/:id"} 6\n' +
              'http_request_duration_seconds_sum{method="GET",route="/notes/:id"} 2.825\n' +
              'http_request_duration_seconds_count{method="GET",route="/notes/:id"} 6',
            ) + 'Có bao nhiêu request mất HƠN 25 ms nhưng không quá 50 ms, và bao nhiêu cái vượt ranh giới hữu hạn lớn nhất?',
          ),
          options: [
            B(
              'Four in that range and six above the top boundary, treating each <code>_bucket</code> counter as the count falling only inside that band and <code>+Inf</code> as the overflow count',
              'Bốn cái trong khoảng đó và sáu cái vượt ranh giới trên cùng, đọc mỗi giá trị <code>_bucket</code> là số quan sát rơi riêng vào dải đó và <code>+Inf</code> là tổng số quan sát bị tràn',
            ),
            B(
              'Two in that range and one above 1 second. Histogram buckets are cumulative (<code>le</code> means less-than-or-equal), so <code>(0.025, 0.05]</code> holds 4 − 2 = 2 and <code>+Inf</code> holds 6 − 5 = 1 above 1 second',
              'Hai cái trong khoảng đó và một cái vượt 1 giây. Các ô histogram là cộng dồn (<code>le</code> nghĩa là nhỏ hơn hoặc bằng), nên <code>(0.025, 0.05]</code> có 4 − 2 = 2 và <code>+Inf</code> có 6 − 5 = 1 vượt quá 1 giây',
            ),
            B(
              'Two in that range and none above the top boundary, because <code>+Inf</code> is just a formatting alias for <code>_count</code> and does not indicate whether any sample exceeded 1 second',
              'Hai cái trong khoảng đó và không cái nào vượt ranh giới trên cùng, vì <code>+Inf</code> chỉ là bí danh định dạng của <code>_count</code> chứ không cho biết có mẫu nào vượt 1 giây hay không',
            ),
            B(
              'It cannot be determined from this block because Prometheus bucket exposition omits which side of a boundary an observation landed on, which is why <code>_sum</code> is exported alongside it',
              'Không xác định được từ khối này vì khuôn phơi ô của Prometheus bỏ qua thông tin mẫu rơi về phía nào của ranh giới, nên mới phải xuất thêm <code>_sum</code> đi kèm',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Observing a request increments every bucket it fits in, making bucket values cumulative and addable across instances—buckets are counters, counters add, and percentiles are computed after summing. Here <code>le="0.05"</code> minus <code>le="0.025"</code> is 4 − 2 = 2, and <code>+Inf</code> minus <code>le="1"</code> is 6 − 5 = 1 observation strictly above 1 second (all <code>+Inf</code> can tell you about it). The six real observations behind this block were 12, 18, 31, 44, 220, and 2500 ms.',
            'Ghi nhận một request là tăng mọi ô mà nó lọt vào, làm các giá trị mang tính cộng dồn và cộng được giữa nhiều bản chạy—ô là counter, counter cộng được, và phân vị được tính sau khi cộng. Ở đây <code>le="0.05"</code> trừ <code>le="0.025"</code> ra 4 − 2 = 2, còn <code>+Inf</code> trừ <code>le="1"</code> ra 6 − 5 = 1 quan sát lớn hơn hẳn 1 giây (đó là thông tin duy nhất ô <code>+Inf</code> cho biết về nó). Sáu quan sát thật đằng sau khối này là 12, 18, 31, 44, 220 và 2500 ms.',
          ),
        }),

        mcq({
          prompt: B(
            'Real query against Prometheus v3.5.0, on the histogram in the previous question (observations 12, 18, 31, 44, 220, 2500 ms):' + code(
              'histogram_quantile(0.50, sum by (le) (http_request_duration_seconds_bucket{route="/notes/:id"}))\n' +
              '  -> 0.0375\n' +
              '\n' +
              'http_request_duration_seconds_sum / http_request_duration_seconds_count\n' +
              '  -> 0.4708333333333334',
            ) + 'The third-smallest of the six samples is 31 ms. Why does the histogram report 37.5 ms?',
            'Truy vấn thật trên Prometheus v3.5.0, trên đúng cái histogram ở câu trước (các quan sát 12, 18, 31, 44, 220, 2500 ms):' + code(
              'histogram_quantile(0.50, sum by (le) (http_request_duration_seconds_bucket{route="/notes/:id"}))\n' +
              '  -> 0.0375\n' +
              '\n' +
              'http_request_duration_seconds_sum / http_request_duration_seconds_count\n' +
              '  -> 0.4708333333333334',
            ) + 'Mẫu nhỏ thứ ba trong sáu mẫu là 31 ms. Vì sao histogram lại báo 37,5 ms?',
          ),
          options: [
            B(
              '<code>histogram_quantile</code> uses <code>_sum</code> to adjust for skew inside the chosen bucket, pulling the estimate toward the 470.8 ms mean; with only six observations that adjustment is large and fades once sample count grows',
              '<code>histogram_quantile</code> dùng <code>_sum</code> để hiệu chỉnh độ lệch trong ô được chọn, kéo ước lượng về phía trung bình 470,8 ms; với chỉ sáu quan sát phần hiệu chỉnh này lớn và giảm dần khi số mẫu tăng lên',
            ),
            B(
              'Prometheus computes the median as the exact midpoint between the third and fourth observations—31 ms and 44 ms—and 37.5 ms is that arithmetic midpoint between the two middle samples rather than a bucket effect',
              'Prometheus tính trung vị bằng đúng điểm giữa của mẫu thứ ba và thứ tư là 31 ms và 44 ms, và 37,5 ms chính là trung bình cộng giữa hai mẫu ở giữa đó chứ không phải hiệu ứng do chia ô',
            ),
            B(
              'The 2500 ms outlier landed in <code>+Inf</code> with no upper bound, shifting every quantile below p99 upward by its missing weight; excluding that sample would return 31 ms',
              'Mẫu 2500 ms rơi vào ô <code>+Inf</code> không có cận trên nên đẩy mọi phân vị dưới p99 lên cao; nếu loại mẫu đó khỏi tập đếm thì kết quả sẽ trả về đúng 31 ms',
            ),
            B(
              'A histogram discards exact positions and interpolates linearly across the bucket holding the target rank: rank 3 of 6 sits in <code>(0.025, 0.05]</code> (2 samples), giving 0.025 + 0.025 × (3 − 2) / 2 = 0.0375',
              'Histogram không lưu vị trí chính xác mà nội suy tuyến tính qua ô chứa thứ hạng cần tìm: hạng 3/6 nằm trong ô <code>(0.025, 0.05]</code> có 2 mẫu nên ra 0,025 + 0,025 × (3 − 2) / 2 = 0,0375',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Linear interpolation assumes observations are spread evenly inside a bucket—it is neither a bug nor a rounding error, and the wider the bucket relative to where your data clumps, the larger the silent error. The remedy is to measure first and pick buckets second: log durations for a day, compute real percentiles once, then place narrow buckets around the thresholds you care about. Notice also the mean in the same block: 470.8 ms, a number no single request came near.',
            'Phép nội suy tuyến tính giả định các quan sát trải đều bên trong một ô—đây không phải lỗi phần mềm hay sai số làm tròn, và ô càng rộng so với chỗ dữ liệu thật vón cục thì sai số im lặng càng lớn. Cách xử lý là đo trước rồi mới chọn ô: ghi log thời lượng trong một ngày, tính các phân vị thật một lần rồi đặt các ô hẹp quanh những ngưỡng quan trọng. Cũng để ý giá trị trung bình trong cùng khối: 470,8 ms, một con số mà chẳng có request nào gần đó.',
          ),
        }),

        mcq({
          prompt: B(
            'You replace your latency histogram\'s buckets with a set derived from a day of real request logs, and deploy. The p99 graph does not break — it BENDS at the deploy, and the bend looks exactly like a latency regression caused by whatever else shipped that day. What happened?',
            'Bạn thay bộ ô của histogram độ trễ bằng một bộ suy ra từ một ngày log request thật, rồi deploy. Đồ thị p99 không vỡ — nó BẺ CONG ngay tại lần deploy, và chỗ bẻ ấy trông y hệt một cú thoái lui hiệu năng do bất cứ thứ gì khác lên cùng ngày hôm đó gây ra. Chuyện gì đã xảy ra?',
          ),
          options: [
            B(
              'The new buckets are denser, so each one holds fewer observations and the quantile estimate becomes noisier; the bend is sampling noise that settles once enough data fills the new boundaries—roughly one scrape interval times the number of buckets',
              'Bộ ô mới dày hơn nên mỗi ô chứa ít quan sát hơn và ước lượng phân vị nhiễu hơn; chỗ bẻ là nhiễu lấy mẫu và sẽ ổn định khi đủ dữ liệu lấp đầy các ranh giới mới—mất khoảng một chu kỳ lấy mẫu nhân với số ranh giới mới',
            ),
            B(
              'Prometheus rejected the new series because a histogram\'s bucket set is part of its immutable type declaration; the graph is carrying forward the last known good values, which makes it bend smoothly while scrape errors climb on the target',
              'Prometheus từ chối các chuỗi mới vì bộ ô của histogram là phần khai báo kiểu bất biến không đổi được; đồ thị đang kéo dài giá trị tốt cuối cùng nên bẻ cong mượt thay vì đứt, còn lỗi bị từ chối hiện trong bộ đếm lỗi lấy mẫu',
            ),
            B(
              'Bucket boundaries are part of the series identity (<code>le="0.025"</code> differs from <code>le="0.03"</code>). Old series stop at deploy and new ones start at zero, so queries spanning the deploy mix different bucket sets and bend the curve',
              'Ranh giới ô là một phần danh tính của chuỗi thời gian (<code>le="0.025"</code> khác <code>le="0.03"</code>). Khi deploy, chuỗi cũ dừng và chuỗi mới bắt đầu từ 0, nên truy vấn vắt qua mốc deploy trộn hai bộ ô khác nhau làm bẻ cong đồ thị',
            ),
            B(
              'The derived buckets have a lower top boundary than the defaults, so slower requests spill into <code>+Inf</code> and clamp the quantile flat; raising the top boundary back to 10 removes the bend completely',
              'Bộ ô mới có ranh giới trên thấp hơn mặc định nên request chậm tràn vào <code>+Inf</code> và kẹp phẳng phân vị; chỉ cần nâng ranh giới trên về lại 10 là đường đồ thị hết bẻ cong',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Because <code>le</code> is a label, changing bucket boundaries changes the metric\'s series identity. At deploy time, the old series stop receiving samples and new series start from zero, so any range query crossing the deploy evaluates against whichever boundaries exist on each side without throwing an error. Changing buckets is often worth doing—default buckets can be 69% wrong on a bimodal latency distribution—but always change them deliberately, note the date beside alert thresholds, and avoid comparing percentiles across that deploy line.',
            'Vì <code>le</code> là một nhãn, đổi ranh giới ô đồng nghĩa đổi danh tính chuỗi thời gian của chỉ số. Tại thời điểm deploy, các chuỗi cũ ngừng nhận mẫu còn chuỗi mới bắt đầu từ 0, nên truy vấn vắt qua lần deploy tự tính theo bộ ranh giới ở từng phía mà không hề báo lỗi. Đổi ô thường là việc nên làm—bộ mặc định có thể sai tới 69% trên phân bố độ trễ hai đỉnh—nhưng hãy đổi có chủ đích, ghi ngày thay đổi cạnh ngưỡng cảnh báo và đừng so sánh trực tiếp đường phân vị vắt qua ranh giới đó.',
          ),
        }),

        mcq({
          prompt: B(
            'You have <code>http_request_duration_seconds{method,route}</code> with 16 bucket boundaries, and the label values are bounded at 8 methods × 28 routes. Someone asks to add a <code>code</code> label with about 10 values so the dashboard can split latency by status. How many series does the histogram go from, and to?',
            'Bạn có <code>http_request_duration_seconds{method,route}</code> với 16 ranh giới ô, và các giá trị nhãn có chặn ở 8 method × 28 route. Có người xin thêm một nhãn <code>code</code> khoảng 10 giá trị để bảng theo dõi tách được độ trễ theo mã trạng thái. Histogram đi từ bao nhiêu chuỗi lên bao nhiêu chuỗi?',
          ),
          options: [
            B(
              'From 224 to 234. Adding a label appends one series per distinct value it takes, so ten status codes add ten series, and the histogram bucket boundaries are stored once per metric name rather than repeated per label set',
              'Từ 224 lên 234. Thêm một nhãn chỉ cộng thêm một chuỗi cho mỗi giá trị riêng biệt của nó nên mười mã trạng thái tăng thêm mười chuỗi, còn các ranh giới ô được lưu chung theo tên chỉ số chứ không lặp lại cho từng tổ hợp nhãn',
            ),
            B(
              'From 224 to 2,240. Only the combinations of non-bucket labels multiply when you add <code>code</code> (8 × 28 × 10), because Prometheus stores all sixteen bucket boundaries internally inside a single histogram series',
              'Từ 224 lên 2.240. Chỉ các tổ hợp nhãn ngoài ô mới nhân lên khi thêm <code>code</code> (8 × 28 × 10), vì Prometheus lưu toàn bộ mười sáu ranh giới ô bên trong một chuỗi histogram duy nhất chứ không tách thành chuỗi riêng',
            ),
            B(
              'From 3,584 to 35,840. The sixteen finite bucket boundaries multiply across every label combination, whereas <code>+Inf</code>, <code>_sum</code>, and <code>_count</code> are derived aggregates computed at query time rather than stored series',
              'Từ 3.584 lên 35.840. Mười sáu ranh giới ô hữu hạn nhân theo từng tổ hợp nhãn, trong khi <code>+Inf</code>, <code>_sum</code> và <code>_count</code> là các giá trị gộp được tính lúc truy vấn chứ không phải chuỗi lưu riêng',
            ),
            B(
              'From 4,256 to 42,560. Each label combination emits 19 series (16 finite buckets + <code>+Inf</code> + <code>_sum</code> + <code>_count</code>): 8 × 28 × 19 = 4,256, and multiplying by 10 status codes gives 42,560',
              'Từ 4.256 lên 42.560. Mỗi tổ hợp nhãn sinh ra 19 chuỗi (16 ô hữu hạn + <code>+Inf</code> + <code>_sum</code> + <code>_count</code>): 8 × 28 × 19 = 4.256, rồi nhân thêm 10 mã trạng thái thành 42.560',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A label never adds—it always multiplies, turning 224 combinations into 2,240 and 4,256 series into 42,560 (10× more series from a single bounded label). Before adding any label, state its hard maximum out loud and what bounds it: HTTP methods (~8), status codes (~40), and declared route templates are bounded. If the maximum "depends on users" or "depends on requests", it belongs in a log field, not a Prometheus label.',
            'Một nhãn không bao giờ cộng thêm—nó luôn nhân lên, biến 224 tổ hợp thành 2.240 và 4.256 chuỗi thành 42.560 (gấp 10 lần chỉ từ một nhãn có chặn). Trước khi thêm bất kỳ nhãn nào, hãy nói rõ số giá trị tối đa và thứ gì chặn nó: phương thức HTTP (~8), mã trạng thái (~40) hay số mẫu route đã khai báo đều có chặn. Nếu câu trả lời là "tùy số người dùng" hay "tùy request" thì đó là trường log, không phải nhãn Prometheus.',
          ),
        }),

        mcq({
          prompt: B(
            'A colleague adds <code>errors_total{message}</code> so the dashboard can show which errors are most common. It looks like the single most useful label anyone has added. Why does it detonate?',
            'Một đồng nghiệp thêm <code>errors_total{message}</code> để bảng theo dõi hiện được lỗi nào hay gặp nhất. Nó trông như cái nhãn hữu ích nhất từ trước tới nay. Vì sao nó nổ tung?',
          ),
          options: [
            B(
              'Error messages are long strings and Prometheus writes the full label text into every sample chunk, so memory scales with string length rather than distinct values and a few hundred verbose errors exhaust the VPS',
              'Thông điệp lỗi là chuỗi dài mà Prometheus ghi nguyên văn nhãn vào từng khối mẫu, nên bộ nhớ tăng theo độ dài chuỗi chứ không theo số giá trị riêng biệt và chỉ vài trăm lỗi dài dòng là cạn bộ nhớ VPS',
            ),
            B(
              'Error messages embed interpolated IDs, IPs, ports, and line numbers, so every unique error creates a permanent series—exploding cardinality right when failures spike. Label with a bounded error class and keep full messages in logs',
              'Thông điệp lỗi chứa dữ liệu nội suy như ID, IP, cổng và số dòng, nên mỗi lỗi khác nhau tạo thêm một chuỗi vĩnh viễn—làm nổ lực lượng nhãn đúng lúc sự cố bùng phát. Hãy gắn nhãn bằng lớp lỗi có chặn và giữ chi tiết trong log',
            ),
            B(
              'A counter labeled by error message cannot be aggregated safely: two series with different text represent distinct counters, so <code>sum(rate(errors_total[5m]))</code> silently double-counts every retried request',
              'Một counter gắn nhãn theo thông điệp lỗi không cộng gộp an toàn được: hai chuỗi khác nội dung là hai bộ đếm riêng, nên <code>sum(rate(errors_total[5m]))</code> âm thầm đếm gấp đôi mọi request có thử lại',
            ),
            B(
              'Error strings contain punctuation invalid in Prometheus labels, so <code>prom-client</code> escapes them into colliding forms—merging unrelated error messages into one series with no warning',
              'Chuỗi lỗi chứa dấu câu không hợp lệ với nhãn Prometheus nên <code>prom-client</code> thoát chúng thành dạng trùng nhau—gộp các lỗi không liên quan vào chung một chuỗi mà không cảnh báo',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Real error messages carry interpolated values—<code>connect ETIMEDOUT 10.0.0.5:5432</code>, <code>Cannot read property \'x\' of undefined at line 42</code>, <code>Invalid note id abc123</code>—so the metric grows fastest precisely during an outage, killing Prometheus at the exact moment you need it. Memory climbs, <code>/metrics</code> swells to millions of lines, scrapes time out (creating gaps in healthy metrics too), and Prometheus enters an OOM-kill/WAL-replay loop. Bounded classes like <code>kind="db_timeout"</code>, <code>kind="validation"</code>, and <code>kind="upstream_5xx"</code> keep cardinality tiny while detailed messages stay in structured logs.',
            'Thông điệp lỗi thật mang dữ liệu nội suy—<code>connect ETIMEDOUT 10.0.0.5:5432</code>, <code>Cannot read property \'x\' of undefined at line 42</code>, <code>Invalid note id abc123</code>—nên chỉ số phình nhanh nhất đúng vào lúc hệ thống hỏng nặng nhất, giết chết Prometheus ngay khoảnh khắc bạn cần nó nhất. Bộ nhớ leo thang, phản hồi <code>/metrics</code> phình hàng triệu dòng, các lượt scrape hết giờ (tạo lỗ hổng cho cả những chỉ số khác), rồi Prometheus rơi vào vòng lặp OOM-kill và phát lại WAL. Các lớp lỗi có chặn như <code>kind="db_timeout"</code>, <code>kind="validation"</code>, <code>kind="upstream_5xx"</code> giữ số chuỗi rất nhỏ còn thông điệp chi tiết nằm trong log có cấu trúc.',
          ),
        }),

        mcq({
          prompt: B(
            'You expose <code>/metrics</code> and it is reachable from the public internet with no authentication. Name the two costs, and how you verify the fix.',
            'Bạn phơi <code>/metrics</code> và nó truy cập được từ internet công cộng, không cần xác thực. Hãy nêu hai cái giá phải trả, và cách bạn kiểm chứng rằng đã sửa xong.',
          ),
          options: [
            B(
              'The only real cost is minor bandwidth overhead, and you verify the fix by inspecting the nginx config for a <code>deny all</code> rule inside <code>location = /metrics</code>; the metrics themselves reveal no sensitive facts because every line holds only numeric counts or byte totals',
              'Cái giá thật sự duy nhất chỉ là chút băng thông phụ, và cách kiểm chứng là rà file cấu hình nginx xem có chỉ thị <code>deny all</code> trong <code>location = /metrics</code> hay chưa; bản thân các chỉ số không lộ gì nhạy cảm vì mọi dòng chỉ chứa số đếm hoặc dung lượng byte',
            ),
            B(
              'The costs are that competitors can scrape your Prometheus instance directly and perturb your scrape interval; you verify the fix by confirming <code>up{job="backend"}</code> stays at 1 for an hour, proving only your scraper reaches it',
              'Cái giá là đối thủ có thể scrape thẳng máy chủ Prometheus của bạn và làm nhiễu chu kỳ lấy mẫu; bạn kiểm chứng bằng cách theo dõi <code>up{job="backend"}</code> giữ mức 1 suốt một giờ để chắc chỉ bộ thu của mình truy cập được',
            ),
            B(
              'The costs are leaking commercial business counters and bypassing your Express rate limiter; the proper fix is moving the endpoint to a random secret path scanners will not guess and skipping it in morgan so access logs stay clean every fifteen seconds',
              'Cái giá là làm lộ các counter nghiệp vụ mang tính thương mại và đi vòng qua bộ giới hạn tần suất của Express; cách sửa đúng là chuyển endpoint sang đường dẫn ngẫu nhiên khó đoán và thêm vào danh sách bỏ qua của morgan để access log không bị đầy mỗi mười lăm giây',
            ),
            B(
              'It exposes a live inventory of routes, upstream hosts, runtime versions, and business counters—and is a cheap DoS target since each request serializes thousands of series. Restrict it to internal networks or auth, then verify with an external <code>curl</code>',
              'Nó phơi bản kiểm kê sống về tên route, máy chủ phụ thuộc, phiên bản runtime cùng chỉ số nghiệp vụ—và là mục tiêu DoS rẻ tiền vì mỗi lượt gọi phải tuần tự hóa hàng nghìn chuỗi. Hãy khóa vào mạng nội bộ hoặc bật xác thực, rồi kiểm lại bằng <code>curl</code> từ bên ngoài',
            ),
          ],
          correct: 3,
          explanation: EX(
            'One unauthenticated GET hands an attacker an inventory refreshed every 15 seconds—routes, upstream hosts, memory, uptime, app and Node versions, plus growth counters like <code>notes_created_total</code> and <code>logins_total</code>—while letting them trigger expensive full-registry serialization on demand. Verify from outside rather than trusting config files alone: ' + c('curl -s -o /dev/null -w "%{http_code}" https://cuongthai.com/metrics') + ' must not return 200. Security by obscurity (option C) is not access control.',
            'Một lời gọi GET không xác thực trao thẳng cho kẻ tấn công bản kiểm kê làm mới mỗi 15 giây—tên route, máy chủ phụ thuộc, bộ nhớ, thời gian chạy, phiên bản ứng dụng và Node cùng các bộ đếm tăng trưởng như <code>notes_created_total</code> và <code>logins_total</code>—đồng thời cho phép họ kích hoạt thao tác tuần tự hóa toàn bộ registry tốn kém bất cứ lúc nào. Hãy kiểm chứng từ bên ngoài thay vì chỉ đọc file cấu hình: ' + c('curl -s -o /dev/null -w "%{http_code}" https://cuongthai.com/metrics') + ' không được trả về 200. Giấu đường dẫn (lựa chọn C) không phải kiểm soát truy cập.',
          ),
        }),

        mcq({
          prompt: B(
            'A resource (such as a worker pool or database connection pool) is at 100% utilization. Choose the TWO statements that are correct about what that does and does not tell you. (choose TWO)',
            'Một tài nguyên (như nhóm worker hay bể kết nối cơ sở dữ liệu) đang ở mức sử dụng 100%. Chọn HAI phát biểu đúng về điều đó nói lên gì và KHÔNG nói lên gì. (chọn HAI)',
          ),
          options: [
            B(
              'A resource at 100% utilization may still be keeping up smoothly—utilization alone cannot distinguish "fully busy" from "work is queueing up", which is why the USE method tracks SATURATION separately for queued work',
              'Một tài nguyên dùng tới 100% vẫn có thể đang xử lý trơn tru—riêng mức sử dụng không phân biệt được "đang chạy hết công suất" với "việc đang xếp hàng chờ", và đó là lý do phương pháp USE tách riêng số hạng BÃO HÒA cho lượng việc tồn đọng',
            ),
            B(
              'Among the four golden signals, saturation focuses on remaining headroom and impending exhaustion—while latency and errors mainly report degradation already underway, rising saturation warns that capacity is running out before requests start failing',
              'Trong bốn tín hiệu vàng, bão hòa tập trung vào phần dư công suất và nguy cơ sắp cạn kiệt—trong khi độ trễ và lỗi chủ yếu tường thuật sự suy giảm đang diễn ra, mức bão hòa tăng cảnh báo hệ thống sắp hết chỗ trước khi request bắt đầu hỏng',
            ),
            B(
              'Utilization at 100% is by definition a saturation event, so the two terms measure the same thing at different scales and a dashboard needs only one of them',
              'Mức sử dụng 100% theo định nghĩa chính là một sự kiện bão hòa, nên hai số hạng ấy đo cùng một thứ ở hai thang khác nhau và một bảng theo dõi chỉ cần một trong hai',
            ),
            B(
              'For a Node process the right utilization number is CPU percentage, and the right saturation number is memory, because those are the two resources a single-threaded runtime can exhaust',
              'Với một tiến trình Node thì con số sử dụng đúng là phần trăm CPU, còn con số bão hòa đúng là bộ nhớ, vì đó là hai tài nguyên mà một runtime đơn luồng có thể làm cạn kiệt',
            ),
          ],
          correct: [0, 1],
          explanation: EX(
            'RED is for anything that SERVES requests—rate, errors, duration. USE is for anything that is a RESOURCE—utilization, saturation, errors—and the separate saturation term exists precisely for the 100%-utilized resource case in the prompt. Option D gets the Node answer backwards: overall CPU percentage is a misleading saturation signal for a single-threaded runtime, because one fully blocked thread on a four-core machine reads as 25% busy; event-loop lag is the signal that shows when the Node thread is actually saturated.',
            'RED dành cho bất cứ thứ gì PHỤC VỤ request—tốc độ, lỗi, thời lượng. USE dành cho bất cứ thứ gì là một TÀI NGUYÊN—mức sử dụng, bão hòa, lỗi—và số hạng bão hòa riêng ra đời chính vì trường hợp tài nguyên dùng 100% trong đề bài. Lựa chọn D nói ngược về Node: phần trăm CPU tổng dễ gây hiểu nhầm cho runtime đơn luồng, vì một luồng bị nghẽn hoàn toàn trên máy bốn nhân vẫn chỉ đọc ra 25% bận; độ trễ vòng lặp sự kiện mới là tín hiệu cho thấy luồng Node đang thật sự bão hòa.',
          ),
        }),
        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Read the pipeline back (chapters 1 and 2).</b> <code>RAW</code> holds eight lines exactly as Docker\'s json-file driver writes them into ' + c('<id>-json.log') + ': one JSON envelope per line with the fields <code>log</code>, <code>stream</code> and <code>time</code>, where <code>log</code> is your application\'s own line with a trailing newline. Implement <code>phanTich(raw)</code>.</p>' +
            '<ul>' +
            '<li>Unwrap each envelope, strip the trailing newline from <code>log</code>, and try to parse the result as JSON.</li>' +
            '<li>A line counts under a level only when it parses AND its <code>level</code> is one of <code>info</code>, <code>warn</code>, <code>error</code>. Everything else — a startup banner, a blank line, a JSON object with no level — goes into <code>chuaDoc</code> as <code>{ stream, line }</code>, in order. <b>Do not drop it.</b> A pipeline that discards what it cannot parse is the ' + c('parse_json!') + ' trap from lesson 2.3, and the lines it eats are the stack traces.</li>' +
            '<li><code>rawBytes</code> is the total size of the application lines <b>including one byte for the newline</b>; <code>envelopeBytes</code> is the total size of the envelope lines, also plus one byte each. <code>heSoPhinh</code> is <code>envelopeBytes / rawBytes</code> rounded to two decimals.</li>' +
            '<li><code>errorRequestIds</code> lists the <code>requestId</code> of every error line, in order; use <code>null</code> when the field is absent.</li>' +
            '</ul>' +
            '<p>One trap is deliberate. Docker\'s <code>stream</code> field records which file descriptor a line came from, not how bad it is — plenty of well-behaved programs write ordinary progress to stderr. <b>Classify by your own <code>level</code> field, never by <code>stream</code>.</b></p>' +
            '<p>Keep the given data and the printing block exactly as they are, and do not require anything outside Node\'s built-in modules.</p>',

            '<p><b>Câu 31 — Đọc ngược đường ống log (chương 1 và 2).</b> <code>RAW</code> chứa tám dòng đúng như trình ghi json-file của Docker viết vào ' + c('<id>-json.log') + ': mỗi dòng một phong bì JSON với các trường <code>log</code>, <code>stream</code> và <code>time</code>, trong đó <code>log</code> là dòng của chính ứng dụng bạn kèm một ký tự xuống dòng ở cuối. Hãy cài đặt <code>phanTich(raw)</code>.</p>' +
            '<ul>' +
            '<li>Bóc từng phong bì, cắt ký tự xuống dòng ở cuối <code>log</code>, rồi thử phân giải phần còn lại thành JSON.</li>' +
            '<li>Một dòng chỉ được tính vào một mức khi nó phân giải được VÀ <code>level</code> của nó là một trong <code>info</code>, <code>warn</code>, <code>error</code>. Mọi thứ khác — một dòng chào của thư viện, một dòng trắng, một object JSON không có level — đi vào <code>chuaDoc</code> dưới dạng <code>{ stream, line }</code>, đúng thứ tự. <b>Không được vứt.</b> Một đường ống vứt đi thứ nó không phân giải nổi chính là cái bẫy ' + c('parse_json!') + ' của bài 2.3, và những dòng nó nuốt là các vết ngăn xếp.</li>' +
            '<li><code>rawBytes</code> là tổng kích thước các dòng ứng dụng <b>tính cả một byte cho ký tự xuống dòng</b>; <code>envelopeBytes</code> là tổng kích thước các dòng phong bì, cũng cộng một byte mỗi dòng. <code>heSoPhinh</code> là <code>envelopeBytes / rawBytes</code> làm tròn hai chữ số thập phân.</li>' +
            '<li><code>errorRequestIds</code> liệt kê <code>requestId</code> của mọi dòng mức error, đúng thứ tự; dùng <code>null</code> khi thiếu trường đó.</li>' +
            '</ul>' +
            '<p>Có một cái bẫy cố ý. Trường <code>stream</code> của Docker ghi lại dòng ấy đến từ bộ mô tả file nào, chứ không phải nó nghiêm trọng tới đâu — rất nhiều chương trình đàng hoàng vẫn ghi tiến độ bình thường ra stderr. <b>Hãy phân loại theo trường <code>level</code> của chính bạn, đừng bao giờ theo <code>stream</code>.</b></p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả, và không dùng gì ngoài các module có sẵn của Node.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const boc = (app, stream, time) =>\n' +
            '  JSON.stringify({ log: app + \'\\n\', stream, time });\n' +
            '\n' +
            'const RAW = [\n' +
            '  boc(\'{"ts":"2026-09-10T02:00:00.000Z","level":"info","msg":"request completed","route":"/api/v1/notes","ms":42,"requestId":"r_aaa"}\', \'stdout\', \'2026-09-10T02:00:00.100000000Z\'),\n' +
            '  boc(\'{"ts":"2026-09-10T02:00:00.500Z","level":"error","msg":"upstream failed","route":"/api/v1/notes","ms":30002,"requestId":"r_bbb"}\', \'stderr\', \'2026-09-10T02:00:00.600000000Z\'),\n' +
            '  boc(\'Prisma schema loaded from prisma/schema.prisma\', \'stderr\', \'2026-09-10T02:00:01.000000000Z\'),\n' +
            '  boc(\'{"ts":"2026-09-10T02:00:01.200Z","level":"warn","msg":"gateway fell back","model":"claude-sonnet-5","requestId":"r_ccc"}\', \'stdout\', \'2026-09-10T02:00:01.300000000Z\'),\n' +
            '  boc(\'{"level":"info","msg":"ok"}\', \'stdout\', \'2026-09-10T02:00:01.400000000Z\'),\n' +
            '  boc(\'{"ts":"2026-09-10T02:00:02.000Z","level":"error","msg":"Express error handler","requestId":"r_ddd"}\', \'stdout\', \'2026-09-10T02:00:02.100000000Z\'),\n' +
            '  boc(\'  \', \'stdout\', \'2026-09-10T02:00:02.200000000Z\'),\n' +
            '  boc(\'{"ts":"2026-09-10T02:00:03.000Z","msg":"no level here","requestId":"r_eee"}\', \'stdout\', \'2026-09-10T02:00:03.100000000Z\'),\n' +
            '];\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const r = phanTich(RAW);\n' +
            'console.log(\'total=\' + r.total);\n' +
            'console.log(\'info=\' + r.byLevel.info + \' warn=\' + r.byLevel.warn + \' error=\' + r.byLevel.error);\n' +
            'console.log(\'chuaDoc=\' + r.chuaDoc.length);\n' +
            'for (const u of r.chuaDoc) console.log(\'  [\' + u.stream + \'] \' + JSON.stringify(u.line));\n' +
            'console.log(\'rawBytes=\' + r.rawBytes + \' envelopeBytes=\' + r.envelopeBytes + \' heSoPhinh=\' + r.heSoPhinh);\n' +
            'console.log(\'errorRequestIds=\' + JSON.stringify(r.errorRequestIds));\n',
          expectedOutput:
            'total=8\n' +
            'info=2 warn=1 error=2\n' +
            'chuaDoc=3\n' +
            '  [stderr] "Prisma schema loaded from prisma/schema.prisma"\n' +
            '  [stdout] "  "\n' +
            '  [stdout] "{\\"ts\\":\\"2026-09-10T02:00:03.000Z\\",\\"msg\\":\\"no level here\\",\\"requestId\\":\\"r_eee\\"}"\n' +
            'rawBytes=631 envelopeBytes=1291 heSoPhinh=2.05\n' +
            'errorRequestIds=["r_bbb","r_ddd"]\n',
          sampleSolution:
            'function phanTich(raw) {\n' +
            '  const byLevel = { info: 0, warn: 0, error: 0 };\n' +
            '  const chuaDoc = [];\n' +
            '  const errorRequestIds = [];\n' +
            '  let rawBytes = 0, envelopeBytes = 0;\n' +
            '\n' +
            '  for (const line of raw) {\n' +
            '    envelopeBytes += Buffer.byteLength(line) + 1;\n' +
            '    const env = JSON.parse(line);\n' +
            '    const app = env.log.endsWith(\'\\n\') ? env.log.slice(0, -1) : env.log;\n' +
            '    rawBytes += Buffer.byteLength(app) + 1;\n' +
            '\n' +
            '    let obj = null;\n' +
            '    try { obj = JSON.parse(app); } catch { obj = null; }\n' +
            '    const level = obj && typeof obj === \'object\' && typeof obj.level === \'string\' ? obj.level : null;\n' +
            '    if (level && Object.prototype.hasOwnProperty.call(byLevel, level)) {\n' +
            '      byLevel[level]++;\n' +
            '      if (level === \'error\') errorRequestIds.push(obj.requestId ?? null);\n' +
            '    } else {\n' +
            '      chuaDoc.push({ stream: env.stream, line: app });\n' +
            '    }\n' +
            '  }\n' +
            '  return {\n' +
            '    total: raw.length,\n' +
            '    byLevel,\n' +
            '    chuaDoc,\n' +
            '    rawBytes,\n' +
            '    envelopeBytes,\n' +
            '    heSoPhinh: Math.round((envelopeBytes / rawBytes) * 100) / 100,\n' +
            '    errorRequestIds,\n' +
            '  };\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — A percentile out of a text block (chapter 4).</b> <code>METRICS</code> is a real Prometheus exposition body. Implement two functions.</p>' +
            '<p><code>docHistogram(text, ten)</code> — parse every ' + c('<ten>_bucket') + ', ' + c('<ten>_sum') + ' and ' + c('<ten>_count') + ' line, ignore comments and any other metric, and group the series by their label set <b>excluding <code>le</code></b>. Sort each bucket list by boundary, with <code>le="+Inf"</code> becoming <code>Infinity</code>.</p>' +
            '<p><code>phanVi(h, q)</code> — compute the quantile the way Prometheus does. The bucket values are CUMULATIVE.</p>' +
            '<ul>' +
            '<li>Let <code>rank = q × (the +Inf count)</code>, and find the first bucket whose cumulative count reaches it.</li>' +
            '<li>If that bucket is <code>+Inf</code>, <b>return the largest FINITE boundary</b>. This is the case that matters: every observation was above your top bucket, and the answer that comes back is a perfectly plausible number with nothing on the dashboard to say it is a floor rather than a measurement.</li>' +
            '<li>Otherwise interpolate linearly between the previous boundary and this one — and when the selected bucket is the FIRST one, the lower edge is <b>0</b>, not the first boundary.</li>' +
            '<li>Return <code>NaN</code> when there is nothing to interpolate: no observations at all, or an empty selected bucket.</li>' +
            '</ul>' +
            '<p>Every expected value below was produced by querying a real Prometheus v3.5.0 over the same numbers, so your output has to match a running Prometheus rather than a description of one. Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Rút một phân vị ra từ một khối văn bản (chương 4).</b> <code>METRICS</code> là phần thân phơi chỉ số thật của Prometheus. Hãy cài đặt hai hàm.</p>' +
            '<p><code>docHistogram(text, ten)</code> — phân giải mọi dòng ' + c('<ten>_bucket') + ', ' + c('<ten>_sum') + ' và ' + c('<ten>_count') + ', bỏ qua các dòng chú thích và mọi chỉ số khác, rồi gom các chuỗi theo tập nhãn của chúng <b>trừ nhãn <code>le</code></b>. Sắp mỗi danh sách ô theo ranh giới, với <code>le="+Inf"</code> thành <code>Infinity</code>.</p>' +
            '<p><code>phanVi(h, q)</code> — tính phân vị đúng theo cách Prometheus làm. Giá trị các ô là CỘNG DỒN.</p>' +
            '<ul>' +
            '<li>Đặt <code>rank = q × (số đếm ở ô +Inf)</code>, rồi tìm cái ô ĐẦU TIÊN có số cộng dồn chạm tới nó.</li>' +
            '<li>Nếu cái ô đó là <code>+Inf</code> thì <b>trả về ranh giới HỮU HẠN lớn nhất</b>. Đây mới là ca đáng nói: mọi quan sát đều nằm trên cái ô trên cùng của bạn, và con số trả về là một con số hoàn toàn hợp lý mà chẳng có gì trên bảng theo dõi nói cho bạn biết đó là một cái SÀN chứ không phải một phép đo.</li>' +
            '<li>Ngược lại thì nội suy tuyến tính giữa ranh giới trước đó và ranh giới này — và khi cái ô được chọn là ô ĐẦU TIÊN thì mép dưới là <b>0</b>, không phải cái ranh giới đầu tiên.</li>' +
            '<li>Trả về <code>NaN</code> khi không có gì để nội suy: không có quan sát nào, hoặc cái ô được chọn rỗng.</li>' +
            '</ul>' +
            '<p>Mọi giá trị mong đợi dưới đây đều được tạo ra bằng cách hỏi một Prometheus v3.5.0 thật trên đúng những con số ấy, nên output của bạn phải khớp với một Prometheus ĐANG CHẠY chứ không phải với một lời mô tả về nó. Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const METRICS = [\n' +
            '  \'# HELP http_request_duration_seconds HTTP request duration\',\n' +
            '  \'# TYPE http_request_duration_seconds histogram\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.01",route="/a"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.025",route="/a"} 2\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.05",route="/a"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.1",route="/a"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.5",route="/a"} 5\',\n' +
            '  \'http_request_duration_seconds_bucket{le="1",route="/a"} 5\',\n' +
            '  \'http_request_duration_seconds_bucket{le="+Inf",route="/a"} 6\',\n' +
            '  \'http_request_duration_seconds_sum{route="/a"} 2.825\',\n' +
            '  \'http_request_duration_seconds_count{route="/a"} 6\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.01",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.025",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.05",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.1",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.5",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="1",route="/b"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="+Inf",route="/b"} 5\',\n' +
            '  \'http_request_duration_seconds_sum{route="/b"} 254\',\n' +
            '  \'http_request_duration_seconds_count{route="/b"} 5\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.01",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.025",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.05",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.1",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.5",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="1",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="+Inf",route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_sum{route="/c"} 0.01\',\n' +
            '  \'http_request_duration_seconds_count{route="/c"} 4\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.01",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.025",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.05",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.1",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="0.5",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="1",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_bucket{le="+Inf",route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_sum{route="/d"} 0\',\n' +
            '  \'http_request_duration_seconds_count{route="/d"} 0\',\n' +
            '  \'# HELP http_requests_total HTTP requests handled\',\n' +
            '  \'# TYPE http_requests_total counter\',\n' +
            '  \'http_requests_total{route="/a",code="200"} 6\',\n' +
            '].join(\'\\n\');\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const ms = (v) => (Number.isNaN(v) ? \'NaN\' : (v * 1000).toFixed(1) + \'ms\');\n' +
            'const hs = docHistogram(METRICS, \'http_request_duration_seconds\');\n' +
            'console.log(\'series=\' + hs.size);\n' +
            'for (const [key, h] of [...hs.entries()].sort()) {\n' +
            '  const tb = h.count > 0 ? ms(h.sum / h.count) : \'NaN\';\n' +
            '  console.log(key + \'  n=\' + h.count +\n' +
            '    \'  p50=\' + ms(phanVi(h, 0.5)) +\n' +
            '    \'  p90=\' + ms(phanVi(h, 0.9)) +\n' +
            '    \'  p99=\' + ms(phanVi(h, 0.99)) +\n' +
            '    \'  mean=\' + tb);\n' +
            '}\n',
          expectedOutput:
            'series=4\n' +
            'route=/a  n=6  p50=37.5ms  p90=1000.0ms  p99=1000.0ms  mean=470.8ms\n' +
            'route=/b  n=5  p50=1000.0ms  p90=1000.0ms  p99=1000.0ms  mean=50800.0ms\n' +
            'route=/c  n=4  p50=5.0ms  p90=9.0ms  p99=9.9ms  mean=2.5ms\n' +
            'route=/d  n=0  p50=NaN  p90=NaN  p99=NaN  mean=NaN\n',
          sampleSolution:
            'function docHistogram(text, ten) {\n' +
            '  const out = new Map();\n' +
            '  const re = new RegExp(\'^\' + ten + \'_(bucket|sum|count)\\\\{([^}]*)\\\\}\\\\s+(\\\\S+)$\');\n' +
            '  for (const line of text.split(\'\\n\')) {\n' +
            '    if (!line || line.startsWith(\'#\')) continue;\n' +
            '    const m = re.exec(line.trim());\n' +
            '    if (!m) continue;\n' +
            '    const [, kind, labelText, rawValue] = m;\n' +
            '    const labels = {};\n' +
            '    for (const p of labelText.split(\',\')) {\n' +
            '      const i = p.indexOf(\'=\');\n' +
            '      labels[p.slice(0, i)] = p.slice(i + 1).replace(/^"|"$/g, \'\');\n' +
            '    }\n' +
            '    const le = labels.le;\n' +
            '    delete labels.le;\n' +
            '    const key = Object.keys(labels).sort().map((k) => k + \'=\' + labels[k]).join(\',\');\n' +
            '    if (!out.has(key)) out.set(key, { labels, buckets: [], sum: 0, count: 0 });\n' +
            '    const h = out.get(key);\n' +
            '    const value = Number(rawValue);\n' +
            '    if (kind === \'bucket\') h.buckets.push({ le: le === \'+Inf\' ? Infinity : Number(le), cum: value });\n' +
            '    else if (kind === \'sum\') h.sum = value;\n' +
            '    else h.count = value;\n' +
            '  }\n' +
            '  for (const h of out.values()) h.buckets.sort((a, b) => a.le - b.le);\n' +
            '  return out;\n' +
            '}\n' +
            '\n' +
            'function phanVi(h, q) {\n' +
            '  if (!(q >= 0 && q <= 1)) return NaN;\n' +
            '  const b = h.buckets;\n' +
            '  if (b.length < 2) return NaN;\n' +
            '  const total = b[b.length - 1].cum;\n' +
            '  if (!(total > 0)) return NaN;\n' +
            '  const rank = q * total;\n' +
            '  let i = 0;\n' +
            '  while (i < b.length && b[i].cum < rank) i++;\n' +
            '  if (i === b.length - 1) return b[b.length - 2].le;   // rơi vào +Inf\n' +
            '  const tren = b[i].le;\n' +
            '  const duoi = i === 0 ? 0 : b[i - 1].le;\n' +
            '  const truoc = i === 0 ? 0 : b[i - 1].cum;\n' +
            '  const trong = b[i].cum - truoc;\n' +
            '  if (trong <= 0) return NaN;\n' +
            '  return duoi + (tren - duoi) * ((rank - truoc) / trong);\n' +
            '}\n',
        }),
      ],
    },
  ],
};
