/**
 * Observability & Monitoring — Progress Test 3 (chương s09–s12).
 *
 * 30 câu trắc nghiệm + 2 câu lập trình làm ngay trong phòng thi. Đề GIỮA KỲ,
 * dễ hơn FE một bậc.
 *
 * ┌── MÁY ĐO ────────────────────────────────────────────────────────────────┐
 * │ Node v22.21.0 · darwin-arm64 (macOS 25.6, Apple silicon)                 │
 * │ Prometheus                          v3.5.0 (container, Docker 29.5.3)   │
 * └──────────────────────────────────────────────────────────────────────────┘
 * Container Prometheus đã `docker rm -f` sau khi đo xong.
 *
 * ═══ NHỮNG CHỖ MÁY KHÁC GIÁO TRÌNH — ĐỀ THEO MÁY ═══
 *
 *  1. **(Bài 9.3 đã sửa 30/12/2026.) Bản cũ nói NGƯỢC về công dụng của cửa sổ NGẮN.** Nguyên văn phát hiện
 *     số 2 của bài: "cửa sổ ngắn là thứ ngăn cảnh báo tới muộn — riêng cửa sổ
 *     1 giờ phải mất ~20 phút mới vượt ngưỡng trong một cú sập toàn phần, còn
 *     đòi thêm cửa sổ 5 phút thì nó kêu sau khoảng 5 phút." Điều đó không thể
 *     đúng: luật là `burn(1h) >= 14,4 VÀ burn(5m) >= 14,4`, mà một phép VÀ thì
 *     không bao giờ đúng sớm hơn vế đúng muộn hơn.
 *
 *     Mô phỏng thật (chính là đáp án mẫu câu 31, chạy được trong bộ kiểm) trên
 *     một dòng thời gian 120 phút — nền 0,1%, sự cố 3% từ phút 30 tới 59, sạch
 *     từ phút 60 — với SLO 99,9%:
 *
 *         chỉ cửa sổ 60 phút : kêu từ phút 55 tới phút 90
 *         cả hai cửa sổ      : kêu từ phút 55 tới phút 61
 *
 *     Hai luật BẮT ĐẦU KÊU CÙNG MỘT PHÚT. Cái mà vế ngắn thật sự mua là TẮT
 *     NHANH: sự cố hết ở phút 59, luật hai-cửa-sổ im sau 2 phút còn luật một-
 *     cửa-sổ kêu thêm 31 phút nữa vào lúc chẳng còn gì hỏng. Đó đúng là lý do
 *     sách SRE của Google thêm vế ngắn, và phát hiện số 3 của chính bài 9.3
 *     ("vế cửa sổ dài là thứ ngăn báo động giả") thì lại đúng. Câu 31 bắt học
 *     viên tự tính ra chỗ này thay vì tin vào bài.
 *
 *  2. **Ngữ nghĩa `for:` — đo thật trên Prometheus v3.5.0.** Hai luật cùng một
 *     biểu thức `up{job="lab"} == 0`, `scrape_interval` và `evaluation_interval`
 *     đều 5 giây. Ngắt mục tiêu lúc 21:09:19 rồi hỏi `/api/v1/rules` mỗi 5 giây:
 *
 *         không có `for:`   -> firing ngay ở lần đánh giá đầu (21:09:24, ~5 giây)
 *         `for: 30s`        -> pending liên tục tới 21:09:49, firing ở 21:09:54
 *
 *     Tức là ~35 giây: một lần đánh giá để vào pending, cộng đúng 30 giây của
 *     `for`. Câu 3 dùng nguyên văn phép đo này.
 *
 * ═══ NHỮNG CHỖ CHỈ SUY THEO TÀI LIỆU, KHÔNG ĐO ĐƯỢC ═══
 *   • **Alertmanager (chương 9.4)**: `group_by`, `group_wait`, `repeat_interval`
 *     và `inhibit_rules` — mức tài liệu, KHÔNG dựng Alertmanager.
 *   • **Grafana (chương 10)**: mọi câu về trục y tự co, `$__rate_interval`, các
 *     phép tính chú giải (Mean/Max/Last), exemplar và derived field đều theo
 *     tài liệu Grafana. **Suy luận theo tài liệu, chưa chạy được.** Riêng phần
 *     SỐ HỌC của "đồ thị nói dối khi thu nhỏ" thì câu 32 tính thật bằng đúng
 *     thuật toán `histogram_quantile` đã đối chiếu với Prometheus v3.5.0 ở đề
 *     PT1, nên phần đó là tính toán chứ không phải suy đoán.
 *   • **`predict_linear`, `quantile_over_time`**: mức tài liệu.
 *   • **Sentry, GlitchTip, Slack**: không đụng dịch vụ thật nào, không DSN,
 *     không đọc `.env`, không đụng cơ sở dữ liệu.
 *   • **Bốn sự cố thật của kho này (chương 11.3)**: lấy nguyên văn phần ghi
 *     chép của dự án, KHÔNG dựng lại.
 *   • **Mọi con số nano giây và mọi số đo độ trễ tuyệt đối**: KHÔNG đo lại, và
 *     không câu nào trong đề hỏi chúng.
 *
 * ═══ PHÂN BỐ CÂU THEO CHƯƠNG (30 câu trắc nghiệm) ═══
 *   Ch. 9  · tầng cảnh báo, ngưỡng, SLO, mệt mỏi ..............  8  (q1–q8)
 *   Ch. 10 · khán giả, sáu cách đồ thị nói dối, ba cú bấm .....  7  (q9–q15)
 *   Ch. 11 · năm phút đầu, bảy hình dạng, bốn sự cố, bản ghi ...  8  (q16–q23)
 *   Ch. 12 · mọi con số đã đo, dựng cái gì trước ..............  7  (q24–q30)
 *   + 2 câu lập trình (5 điểm mỗi câu): q31 chương 9, q32 chương 10 + 4.
 *
 * Điểm thô 30 + 10 = 40, khai `totalPoints: 10`.
 *
 * Ba câu ghi "chọn HAI": q8, q15 và q23.
 * Phân bố vị trí đáp án (đếm mọi phần tử của correctIndexes, 33 đáp án trên 30
 * câu vì có ba câu "chọn HAI"): A 8 · B 8 · C 8 · D 9.
 *   node -e "import('./content/exams/OBSERVABILITY-MONITORING-PT3.mjs').then(m=>{const d={};m.default.exams[0].questions.filter(q=>q.kind==='MCQ').forEach(q=>q.correctIndexes.forEach(c=>d[c]=(d[c]||0)+1));console.log(d)})"
 *
 * Kiểm: node scripts/exam-check.mjs content/exams/OBSERVABILITY-MONITORING-PT3.mjs
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/OBSERVABILITY-MONITORING-PT3.mjs --apply
 */
import { B, EX, code, c, sim, ptInstructions, mcq, codeQ } from './_lib/observability-exam-kit.mjs';

export default {
  course: { slug: 'observability-monitoring' },
  exams: [
    {
      kind: 'FE',
      code: 'PT3',
      source: 'SAMPLE',
      sortOrder: 3,
      title: B(
        'Progress Test 3 — Chapters 9–12 (alerting, dashboards, diagnosis, what to build first)',
        'Kiểm tra tiến độ 3 — Chương 9–12 (cảnh báo, bảng theo dõi, chẩn đoán, dựng cái gì trước)',
      ),
      description: B(
        'The last third of the Observability course: when it is right to interrupt a person, how a chart drawn from correct data leads to the wrong conclusion, the first five minutes of an incident, and the order in which to build any of it. 30 multiple-choice questions plus 2 coding questions you write here in the exam room.',
        'Một phần ba cuối của khoá Quan trắc: khi nào thì được phép cắt ngang một con người, làm sao một đồ thị vẽ từ dữ liệu ĐÚNG lại dẫn tới kết luận SAI, năm phút đầu của một sự cố, và thứ tự dựng tất cả những thứ đó. 30 câu trắc nghiệm cộng 2 câu lập trình viết ngay trong phòng thi.',
      ),
      durationMinutes: 75,
      totalPoints: 10,
      passMark: 4,
      shuffleQuestions: false,
      shuffleOptions: false,
      isPublished: true,
      instructions: ptInstructions(3, '9–12'),
      questions: [
        // ── Chương 9 — cảnh báo ──────────────────────────────────────────
        mcq({
          prompt: B(
            'You have twelve alerts that ring a phone. A colleague suggests tuning their thresholds. What is the more useful move for a project maintained by one person, and why?',
            'Bạn có mười hai cảnh báo làm điện thoại reo. Một đồng nghiệp đề nghị chỉnh lại ngưỡng của chúng. Với một dự án do MỘT người duy trì thì nước đi hữu ích hơn là gì, và vì sao?',
          ),
          options: [
            B(
              'Route all twelve into one channel with an hourly digest so twelve notifications become one interruption; keeping every alert active while batching delivery lowers noise without losing any coverage',
              'Định tuyến cả mười hai cảnh báo vào một kênh duy nhất kèm bản tóm tắt mỗi giờ để biến mười hai thông báo thành một lần bị cắt ngang; giữ nguyên mọi cảnh báo và gom đợt gửi sẽ giảm nhiễu mà không mất phạm vi theo dõi',
            ),
            B(
              'Raise every threshold by a single factor based on last quarter\'s firing rate so total pages match a monthly target; scaling all twelve uniformly is faster and more consistent than revising each rule individually',
              'Nâng mọi ngưỡng lên theo cùng một hệ số dựa trên tần suất kêu của quý trước để tổng số lần gọi khớp với mục tiêu hằng tháng; nhân đều cả mười hai ngưỡng sẽ nhanh và nhất quán hơn sửa từng luật riêng lẻ',
            ),
            B(
              'Cut most alerts from paging instead of tuning thresholds. Keep only user-impacting, worsening, actionable conditions as pages, and demote the rest to tickets or dashboards so one maintainer handles just two or three pages',
              'Cắt bớt phần lớn khỏi tầng gọi trực thay vì chỉnh ngưỡng. Chỉ giữ mức gọi cho lỗi ảnh hưởng người dùng, đang xấu đi và xử lý được, còn lại hạ xuống phiếu hoặc bảng theo dõi để một người chỉ trực cỡ hai đến ba cảnh báo',
            ),
            B(
              'Add suppression windows around every deploy and scheduled cron job, since predictable maintenance creates most pages; silencing those windows makes all twelve phone alerts manageable without changing thresholds',
              'Thêm cửa sổ dập tiếng quanh mọi lần deploy và lịch cron, vì các hoạt động bảo trì đoán trước được tạo ra phần lớn số lần gọi; tắt tiếng các khung giờ đó sẽ giúp cả mười hai cảnh báo điện thoại trở nên kham nổi mà không cần đổi ngưỡng',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Alerting has three tiers and only one should wake a person: PAGE (users are affected, it is getting worse, and there is a clear action), TICKET (real condition, not urgent right now), and DASHBOARD (context you check when investigating). As a rule of thumb, a small team can sustain a modest set of page alerts, while a solo maintainer can realistically pay attention to only a handful — often two or three — before alert fatigue turns twelve pages into zero effective alerts. For a small service, the page list is usually site unreachable from outside, fast error-budget burn, and database unreachable; metrics like event-loop lag, memory, GC, disk, or cert expiry belong in tickets or dashboards. Option D (maintenance silences) is helpful practice, but it does not solve having twelve page-level rules.',
            'Cảnh báo có ba tầng và chỉ một tầng nên đánh thức con người: GỌI TRỰC (người dùng đang bị ảnh hưởng, tình hình đang xấu đi và có hành động xử lý rõ), PHIẾU (vấn đề có thật nhưng chưa cấp bách ngay lập tức) và BẢNG THEO DÕI (ngữ cảnh để xem khi điều tra). Theo kinh nghiệm thực tế, một đội nhỏ chỉ kham nổi một tập cảnh báo mức gọi vừa phải, còn một người duy trì đơn lẻ thường chỉ chú ý hiệu quả được vài cái — cỡ hai hoặc ba — trước khi mệt mỏi cảnh báo khiến mười hai cú gọi thành vô nghĩa. Với một dịch vụ nhỏ, danh sách gọi trực thường chỉ gồm trang không truy cập được từ bên ngoài, ngân sách lỗi đốt nhanh và cơ sở dữ liệu mất kết nối; những thứ như độ trễ vòng lặp, bộ nhớ, GC, đĩa hay hạn chứng chỉ nên để ở phiếu hoặc bảng theo dõi. Lựa chọn D (tắt tiếng khi bảo trì) có ích nhưng không giải quyết chuyện đang có tới mười hai cảnh báo mức gọi.',
          ),
        }),

        mcq({
          prompt: B(
            'Every alert you have fires when a number goes UP. Which alert is missing, and why is a business-metric version of it better than a raw HTTP traffic version?',
            'Mọi cảnh báo bạn có đều kêu khi một con số ĐI LÊN. Cảnh báo nào đang thiếu, và vì sao bản theo CHỈ SỐ NGHIỆP VỤ lại tốt hơn bản theo lưu lượng HTTP thô?',
          ),
          options: [
            B(
              'An alert on latency going DOWN, because p99 improving during an outage is the classic signature of requests failing fast instead of succeeding slowly; the business version is better because it stays independent of which routes still answer',
              'Một cảnh báo khi độ trễ ĐI XUỐNG, vì p99 tốt lên trong lúc có sự cố là dấu hiệu kinh điển của việc các request đang hỏng NHANH thay vì thành công CHẬM; bản nghiệp vụ tốt hơn vì nó không phụ thuộc vào việc route nào còn trả lời được',
            ),
            B(
              'An alert on the p99-to-p50 ratio falling, because a narrowing gap means the slow tail has stopped being served; the business version is better because a unitless ratio needs no threshold review as traffic grows over time',
              'Một cảnh báo khi tỉ số p99 trên p50 GIẢM, vì khoảng cách thu hẹp nghĩa là phần đuôi chậm không còn được phục vụ; bản nghiệp vụ tốt hơn vì một tỉ số không có đơn vị nên không bao giờ cần rà lại ngưỡng khi lưu lượng tăng',
            ),
            B(
              'An alert on scrape targets disappearing, because <code>up == 0</code> is the only signal that survives your own metrics stack failing; the business version is better because it runs at the edge and covers both Prometheus and the app in one query',
              'Một cảnh báo khi mục tiêu lấy mẫu biến mất, vì <code>up == 0</code> là tín hiệu duy nhất sống sót khi chính hệ chỉ số của bạn hỏng; bản nghiệp vụ tốt hơn vì nó được tính ở biên và phủ cả Prometheus lẫn ứng dụng trong một truy vấn',
            ),
            B(
              'An absence/drop-to-zero alert (using <code>absent()</code> or <code>or vector(0)</code> so missing series fire), catching DNS, TLS, or frontend failures that look like zero backend traffic. A business counter beats raw HTTP traffic because bots and health checks keep raw requests above zero',
              'Một cảnh báo vắng mặt/về 0 (dùng <code>absent()</code> hoặc <code>or vector(0)</code> để mất chuỗi vẫn kêu), bắt lỗi DNS, TLS hay frontend khiến backend thấy lưu lượng bằng 0. Bộ đếm nghiệp vụ hơn HTTP thô vì bot và health check vẫn giữ request trên 0',
            ),
          ],
          correct: 3,
          explanation: EX(
            'When a broken frontend, DNS misconfiguration, expired certificate, or CDN origin error blocks users before they reach your backend, every upward-threshold alert looks green: errors are zero, latency is low, and CPU is idle. Two technical details matter when writing the drop-to-zero alert in PromQL: first, if the backend is down or the series never appeared, <code>sum(rate(...))</code> returns an empty vector rather than <code>0</code>, so <code>== 0</code> alone stays silent — you need <code>absent()</code> or <code>(sum(rate(...)) or vector(0)) == 0</code>. Second, on a small service during genuinely quiet off-peak hours (like 4am), even real logins can legitimately drop to zero for 15 minutes, so pair business absence alerts with active-hour windows or an external synthetic uptime check. Option A describes a real phenomenon (fast failures lowering p99), which is why error rate belongs on the same panel as latency.',
            'Khi frontend hỏng, DNS cấu hình sai, chứng chỉ hết hạn hay lỗi origin ở CDN chặn người dùng trước khi tới backend, mọi cảnh báo vượt ngưỡng trên đều xanh: lỗi bằng 0, độ trễ thấp, CPU rảnh. Có hai chi tiết kỹ thuật quan trọng khi viết cảnh báo về 0 bằng PromQL: thứ nhất, khi backend chết hoặc chuỗi không còn tồn tại, <code>sum(rate(...))</code> trả về tập rỗng chứ không phải <code>0</code>, nên viết <code>== 0</code> đứng một mình sẽ không kêu — cần dùng <code>absent()</code> hoặc <code>(sum(rate(...)) or vector(0)) == 0</code>. Thứ hai, với dịch vụ nhỏ vào giờ vắng thật sự (như 4 giờ sáng), ngay cả lượt đăng nhập thật cũng có thể bằng 0 suốt 15 phút, nên cần điều chỉnh cửa sổ theo giờ hoạt động hoặc kết hợp thêm phép kiểm giả lập từ bên ngoài. Lựa chọn A mô tả hiện tượng có thật (lỗi nhanh làm giảm p99), đó là lý do tỉ lệ lỗi phải đặt cạnh độ trễ trên cùng bảng.',
          ),
        }),

        mcq({
          prompt: B(
            'Real measurement on Prometheus v3.5.0. Two rules with the identical expression <code>up{job="lab"} == 0</code>, scrape and evaluation intervals both 5s. The target was killed at 21:09:19 and <code>/api/v1/rules</code> was polled every 5 seconds:' + code(
              'no `for:`     21:09:24  firing\n' +
              '\n' +
              '`for: 30s`    21:09:24  pending\n' +
              '              21:09:29  pending\n' +
              '              ...\n' +
              '              21:09:49  pending\n' +
              '              21:09:54  firing',
            ) + 'What does <code>for:</code> cost you, and what does it buy?',
            'Đo thật trên Prometheus v3.5.0. Hai luật với biểu thức giống hệt nhau <code>up{job="lab"} == 0</code>, chu kỳ lấy mẫu và chu kỳ đánh giá đều 5 giây. Mục tiêu bị ngắt lúc 21:09:19 và <code>/api/v1/rules</code> được hỏi mỗi 5 giây:' + code(
              'không có `for:`   21:09:24  firing\n' +
              '\n' +
              '`for: 30s`        21:09:24  pending\n' +
              '                  21:09:29  pending\n' +
              '                  ...\n' +
              '                  21:09:49  pending\n' +
              '                  21:09:54  firing',
            ) + '<code>for:</code> làm bạn tốn gì, và mua được gì?',
          ),
          options: [
            B(
              'It costs the <code>for</code> window plus one evaluation (~35s vs ~5s here) and filters transients: the condition must hold across every check in that window, or a single false evaluation resets the timer',
              'Nó tốn khoảng <code>for</code> cộng một lần đánh giá (cỡ 35 giây so với 5 giây ở đây) và lọc cú thoáng qua: điều kiện phải đúng ở mọi lượt kiểm trong cửa sổ, chỉ một lượt sai là đặt lại đồng hồ ngay',
            ),
            B(
              'It adds no detection delay — Prometheus forwards <code>pending</code> alerts straight to Alertmanager, which applies its own <code>group_wait</code> before notifying — and it keeps the rules UI cleaner by hiding pending alerts from the alerts page',
              'Nó không tốn thêm thời gian phát hiện — Prometheus gửi thẳng trạng thái <code>pending</code> sang Alertmanager để bên đó áp <code>group_wait</code> trước khi báo — và giúp giao diện gọn hơn bằng cách ẩn các cảnh báo pending khỏi trang cảnh báo',
            ),
            B(
              'It costs the <code>for</code> duration and buys nothing a longer range selector could not: wrapping the query in <code>rate(...[30s])</code> filters out the same short blips with the same delay, making <code>for:</code> pure syntactic sugar',
              'Nó tốn đúng khoảng <code>for</code> và không mua được gì hơn một bộ chọn khoảng dài hơn: bọc truy vấn bằng <code>rate(...[30s])</code> lọc đúng những cú chớp ngắn ấy với cùng độ trễ, nên <code>for:</code> chỉ là cách viết tiện tay',
            ),
            B(
              'It costs only one evaluation interval no matter how long the <code>for</code> duration is, because Prometheus inspects past samples retroactively and fires immediately once it confirms the condition held before the rule loaded',
              'Nó chỉ tốn một chu kỳ đánh giá bất kể bạn đặt <code>for</code> dài bao nhiêu, vì Prometheus xét hồi tố trên các mẫu cũ đã lưu và phát tín hiệu <code>firing</code> ngay khi thấy điều kiện đã đúng từ trước khi nạp luật',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The trade is explicit and worth stating in the annotation next to the rule: you are buying quiet at the price of that many seconds of detection delay. For a page-level alert on a total outage, thirty seconds is cheap; for an alert whose whole purpose is to catch a two-minute blip, a <code>for:</code> longer than the blip means the alert can never fire at all — which is a failure mode that produces no error and no evidence, just an alert that has been silent for a year.',
            'Cái đánh đổi là tường minh và đáng ghi ngay vào phần chú thích cạnh luật: bạn đang mua sự yên tĩnh bằng đúng chừng ấy giây chậm phát hiện. Với một cảnh báo mức gọi cho một cú sập toàn phần thì ba mươi giây là rẻ; còn với một cảnh báo mà cả mục đích là bắt một cú chớp hai phút thì một <code>for:</code> dài hơn cú chớp ấy nghĩa là cảnh báo KHÔNG BAO GIỜ kêu được — một kiểu hỏng không sinh ra lỗi nào và bằng chứng nào, chỉ có một cảnh báo im lặng suốt một năm.',
          ),
        }),

        mcq({
          prompt: B(
            'Memory climbing is normal, so "memory above 400 MB" is meaningless without knowing the limit and the history. Which alert shape works, and what are its three properties?',
            'Bộ nhớ tăng dần là chuyện bình thường, nên "bộ nhớ trên 400 MB" là vô nghĩa nếu không biết giới hạn và lịch sử. Hình dạng cảnh báo nào hiệu quả, và ba thuộc tính của nó là gì?',
          ),
          options: [
            B(
              'Alert on the derivative crossing zero — <code>deriv(container_memory_working_set_bytes[1h]) &gt; 0</code> — because any sustained positive slope proves a memory leak; it works without a limit, history, or threshold and never needs tuning',
              'Cảnh báo khi đạo hàm vượt 0 — <code>deriv(container_memory_working_set_bytes[1h]) &gt; 0</code> — vì mọi độ dốc dương kéo dài đều chứng tỏ có rò bộ nhớ; nó chạy không cần giới hạn, lịch sử hay ngưỡng và không bao giờ phải chỉnh',
            ),
            B(
              'Alert on the trend hitting the limit: <code>predict_linear(container_memory_working_set_bytes[1h], 4*3600) &gt; container_spec_memory_limit_bytes</code>. It warns hours before OOM, uses the known limit instead of a guess for "normal", and ignores healthy sawtooth GC cycles',
              'Cảnh báo khi xu hướng sắp chạm trần: <code>predict_linear(container_memory_working_set_bytes[1h], 4*3600) &gt; container_spec_memory_limit_bytes</code>. Nó báo trước nhiều giờ trước khi OOM, dùng đúng giới hạn đã biết thay vì đoán mức "bình thường", và bỏ qua hình răng cưa GC khoẻ mạnh',
            ),
            B(
              'Alert on the ratio against the same hour yesterday, removing both the container limit and slope math from the rule; it compares like with like across daily traffic cycles, and a fixed percentage threshold never needs revisiting as load grows',
              'Cảnh báo theo tỉ số so với cùng giờ hôm qua để bỏ cả giới hạn container lẫn phép tính độ dốc khỏi luật; nó so cùng khung giờ theo chu kỳ ngày và ngưỡng phần trăm cố định không bao giờ cần xem lại khi lưu lượng tăng',
            ),
            B(
              'Alert on <code>heapUsed</code> at the daily minimum rather than container memory, since the bottom of the sawtooth is the live set; it ignores allocation churn, needs no container limit, and distinguishes JavaScript leaks from native ones on its own',
              'Cảnh báo trên <code>heapUsed</code> tại đáy trong ngày thay vì bộ nhớ container vì đáy răng cưa là tập đối tượng sống; nó bỏ qua nhiễu cấp phát, không cần giới hạn container và tự nó phân biệt được rò rỉ JavaScript với rò rỉ phía native',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Using cAdvisor\'s matching series <code>container_memory_working_set_bytes</code> and <code>container_spec_memory_limit_bytes</code> (with <code>&gt; 0</code> to exclude unlimited containers) ensures both sides share the same label set so PromQL binary matching works; if you instead use <code>process_resident_memory_bytes</code> from the app process, you must compare against a literal byte limit or align labels with <code>on()</code>/<code>ignoring()</code>. The three properties buy you a planned restart instead of a mid-request OOM kill: hours of lead time, a threshold anchored to the actual limit, and near-zero hourly slope on a healthy GC sawtooth. Option D is a valid long-term live-set check, not a pre-OOM limit alert. The same shape works for disk space: <code>predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt; 0</code>. <b>Suy luận theo tài liệu Prometheus, chưa chạy được</b> — no <code>predict_linear</code> query was executed for this exam.',
            'Dùng hai chuỗi cùng nguồn cAdvisor là <code>container_memory_working_set_bytes</code> và <code>container_spec_memory_limit_bytes</code> (kèm điều kiện <code>&gt; 0</code> để bỏ qua container không đặt giới hạn) bảo đảm hai vế cùng bộ nhãn để phép so sánh PromQL khớp được; nếu dùng <code>process_resident_memory_bytes</code> từ tiến trình ứng dụng thì phải so với hằng số byte hoặc ghép nhãn bằng <code>on()</code>/<code>ignoring()</code>. Ba thuộc tính ấy mua cho bạn một lần khởi động lại có chủ đích thay vì bị OOM-kill giữa chừng: báo trước nhiều giờ, ngưỡng bám vào đúng giới hạn có sẵn, và độ dốc theo giờ gần 0 trên hình răng cưa GC khoẻ mạnh. Lựa chọn D là cách theo dõi tập đối tượng sống dài hạn chứ không phải cảnh báo sắp chạm trần OOM. Hình dạng tương tự cũng dùng cho đĩa: <code>predict_linear(node_filesystem_avail_bytes{mountpoint="/"}[6h], 24*3600) &lt; 0</code>. <b>Suy luận theo tài liệu Prometheus, chưa chạy được</b> — không có truy vấn <code>predict_linear</code> nào được chạy cho đề này.',
          ),
        }),

        mcq({
          prompt: B(
            'Your alert is ' + c('error_rate > 1%') + '. On a busy afternoon, occasional errors stay well under 1%, yet at 4am just one or two failed requests cross 1% and wake you up. Why does a bare percentage behave this way, and what should a better expression add?',
            'Cảnh báo của bạn là ' + c('error_rate > 1%') + '. Vào buổi chiều bận rộn, vài lỗi lác đác nằm xa dưới 1%, nhưng lúc 4 giờ sáng chỉ một hai request hỏng đã vượt 1% và đánh thức bạn. Vì sao một tỉ lệ phần trăm trần lại cư xử như vậy, và biểu thức tốt hơn cần thêm gì?',
          ),
          options: [
            B(
              'Because the ratio uses a fixed 5-minute window and Prometheus collects fewer scrape samples at 4am, making the rate estimate noisy; replacing <code>[5m]</code> with Grafana\'s <code>$__rate_interval</code> stabilizes the alert rule without adding a second clause',
              'Vì tỉ số dùng cửa sổ 5 phút cố định mà lúc 4 giờ sáng Prometheus lấy được ít mẫu hơn nên ước lượng tốc độ bị nhiễu; thay <code>[5m]</code> bằng biến <code>$__rate_interval</code> của Grafana sẽ làm ổn định luật cảnh báo mà không cần thêm mệnh đề thứ hai',
            ),
            B(
              'Because percentages compare errors against all incoming requests, and overnight batch jobs inflate the denominator differently from daytime web requests; excluding batch routes from both numerator and denominator stops the 4am pages',
              'Vì tỉ lệ phần trăm so lỗi với toàn bộ request tới, mà các tác vụ chạy nền ban đêm làm lệch mẫu số so với request web ban ngày; loại các route chạy nền khỏi cả tử số lẫn mẫu số sẽ chặn được các cú gọi lúc 4 giờ sáng',
            ),
            B(
              'Because 1% is simply the wrong constant for this service and should be derived from history: take the worst normal value over the past two weeks and multiply by 1.5; the bare percentage expression itself needs no structural change',
              'Vì 1% đơn giản là hằng số sai với dịch vụ này và cần suy ra từ lịch sử: lấy giá trị bình thường tệ nhất trong hai tuần qua rồi nhân 1,5; bản thân biểu thức tỉ lệ phần trăm trần không cần thay đổi cấu trúc',
            ),
            B(
              'Because percentages hide traffic scale: at 500 req/s, 1% is 5 errors/s, while at 0.2 req/s over 5 minutes one failed request is 1.7%. Require BOTH the ratio and an error-rate floor like ' + c('sum(rate(http_requests_total{code=~"5.."}[5m])) > 0.1') + ' (>6/min)',
              'Vì phần trăm che mất quy mô lưu lượng: ở 500 req/s thì 1% là 5 lỗi/giây, còn ở 0,2 req/s trong 5 phút một lỗi đã là 1,7%. Đòi CẢ tỉ lệ lẫn sàn tốc độ lỗi như ' + c('sum(rate(http_requests_total{code=~"5.."}[5m])) > 0.1') + ' (hơn 6 lỗi/phút)',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A bare percentage is blind to traffic volume: at 500 req/s over 5 minutes, a couple of random errors barely move the percentage, whereas at 0.2 req/s (60 requests in 5 minutes), a single 5xx is 1.7% and pages you at 4am. Adding an absolute rate floor with <code>AND</code> — such as <code>&gt; 0.1</code> errors/sec, which is strictly more than 6 failures per minute — suppresses low-traffic noise while still firing on genuine high-volume incidents. Option A confuses a Grafana dashboard variable (<code>$__rate_interval</code>, which does not exist in Prometheus alerting rules) with low request volume, and Option C still leaves the rule blind to traffic volume.',
            'Một tỉ lệ phần trăm trần bị mù trước quy mô lưu lượng: ở 500 req/s trong 5 phút, vài lỗi ngẫu nhiên hầu như không làm nhúc nhích phần trăm, nhưng ở 0,2 req/s (60 request trong 5 phút), chỉ một lỗi 5xx đã là 1,7% và gọi bạn dậy lúc 4 giờ sáng. Thêm một ngưỡng sàn tuyệt đối bằng <code>AND</code> — chẳng hạn <code>&gt; 0.1</code> lỗi/giây, tức nhiều hơn 6 lỗi mỗi phút — sẽ chặn nhiễu lúc vắng khách mà vẫn kêu khi xảy ra sự cố lưu lượng lớn. Lựa chọn A nhầm biến bảng Grafana (<code>$__rate_interval</code>, không tồn tại trong luật cảnh báo Prometheus) với lưu lượng thấp, còn lựa chọn C vẫn để luật bị mù trước khối lượng request.',
          ),
        }),

        mcq({
          prompt: B(
            'You derive a latency threshold the recommended way: query the worst hourly p99 over the last fourteen days, then set the alert at one and a half times it. What is the failure mode of that method, and when should you use the other one?',
            'Bạn suy ra một ngưỡng độ trễ theo đúng cách được khuyến nghị: hỏi giá trị p99 theo giờ tệ nhất trong mười bốn ngày qua, rồi đặt cảnh báo ở một phẩy năm lần con số đó. Kiểu hỏng của phương pháp ấy là gì, và khi nào thì nên dùng phương pháp kia?',
          ),
          options: [
            B(
              'It bakes in anything already broken during those two weeks: "worst normal" absorbs a live slow query and puts the threshold above it, silencing future alerts. Check the graph first — if it is unacceptable, set the threshold from a user requirement',
              'Nó đóng gói luôn lỗi đang tồn tại trong hai tuần đó: mức "bình thường tệ nhất" gộp cả truy vấn chậm đang chạy rồi đẩy ngưỡng lên cao hơn, làm cảnh báo im bặt về sau. Xem đồ thị trước — nếu chưa đạt thì đặt ngưỡng theo yêu cầu người dùng',
            ),
            B(
              'It assumes latency is stationary when traffic shifts weekly, so a fortnight containing a public holiday biases the baseline low and triggers false pages on the next regular Monday; pulling a full quarter removes seasonality so the same query can run blindly afterward',
              'Nó giả định độ trễ dừng theo thời gian trong khi lưu lượng biến đổi theo tuần, nên hai tuần có ngày lễ sẽ kéo nền xuống thấp và gây báo động giả vào thứ Hai bình thường; lấy đủ một quý sẽ khử tính mùa vụ để truy vấn chạy tự động mà không cần nhìn lại',
            ),
            B(
              'It takes a percentile of a percentile, which is statistically undefined: chaining <code>quantile_over_time</code> on <code>histogram_quantile</code> compounds interpolation error by an unbounded factor, making the resulting threshold completely unusable for alerting',
              'Nó lấy phân vị của một phân vị, thứ không có định nghĩa thống kê rõ ràng: lồng <code>quantile_over_time</code> lên <code>histogram_quantile</code> làm chồng sai số nội suy theo hệ số không chặn, khiến con số thu được hoàn toàn vô dụng khi làm ngưỡng cảnh báo',
            ),
            B(
              'It misses gradual regressions slower than the sampling window: a service degrading by 2% each week stays under 1.5× the worst hour for months while doubling its latency, so a rate-of-change rule is the other required method and every threshold must be re-derived on a schedule',
              'Nó bỏ lọt sự chậm đi dần dần dài hơn cửa sổ lấy mẫu: dịch vụ tệ đi 2% mỗi tuần vẫn nằm dưới 1,5 lần giờ tệ nhất suốt nhiều tháng trong khi độ trễ tăng gấp đôi, nên luật theo tốc độ thay đổi mới là phương pháp kia và mọi ngưỡng phải tính lại theo lịch',
            ),
          ],
          correct: 0,
          explanation: EX(
            'The failure mode is self-sealing: the worse your service performed during the two-week window, the looser the threshold you derive, even though the math looks rigorous either way. The two methods answer different questions: deriving from data means "alert me when latency CHANGES", while deriving from users means "alert me when latency is UNACCEPTABLE". Use a user requirement whenever you can state one — for example, "a note must save in under one second so people do not type over an unsaved edit" gives you a 1s threshold regardless of what today\'s p99 happens to be.',
            'Kiểu hỏng này tự bịt miệng: dịch vụ càng tệ trong cửa sổ hai tuần thì ngưỡng bạn suy ra càng lỏng, dù phép tính trông vẫn chặt chẽ như nhau. Hai phương pháp trả lời hai câu hỏi khác nhau: suy từ dữ liệu nghĩa là "báo tôi khi độ trễ ĐỔI", còn suy từ người dùng nghĩa là "báo tôi khi độ trễ KHÔNG CHẤP NHẬN ĐƯỢC". Hãy dùng yêu cầu người dùng bất cứ khi nào phát biểu được — ví dụ "lưu ghi chú phải dưới một giây để người dùng không gõ đè lên bản chưa kịp lưu" cho bạn ngay ngưỡng 1 giây bất kể p99 hiện tại là bao nhiêu.',
          ),
        }),

        mcq({
          prompt: B(
            'Assume your SLI accurately measures real user traffic (excluding health checks) and your budget tracking is healthy. Your error budget has barely been touched for four months running. Your colleague calls it an unqualified success. What else could it mean?',
            'Giả sử SLI của bạn đo chính xác lưu lượng người dùng thật (đã loại health check) và hệ thống theo dõi ngân sách hoạt động bình thường. Ngân sách lỗi của bạn hầu như không bị đụng tới suốt bốn tháng liền. Đồng nghiệp gọi đó là thành công trọn vẹn. Nó CÒN có thể nghĩa là gì?',
          ),
          options: [
            B(
              'That you should switch the SLI from real user requests to synthetic health-check probes, because real traffic fluctuates too much to spend budget predictably while fixed-rate probes give a smooth, comparable availability curve',
              'Rằng bạn nên đổi SLI từ request người dùng thật sang các lượt thăm dò health-check giả lập, vì lưu lượng thật biến động quá mạnh để tiêu ngân sách đều đặn trong khi lượt thăm dò cố định cho đường khả dụng mượt và dễ so sánh hơn',
            ),
            B(
              'That a 30-day rolling window is too long and erases bad days from the total, so a single outage gets averaged out of the monthly budget; switching to a 24-hour window would expose budget spending that a 30-day calculation hides',
              'Rằng cửa sổ trượt 30 ngày quá dài nên làm biến mất các ngày tệ khỏi tổng số, khiến một sự cố đơn lẻ bị trung bình hoá khỏi ngân sách tháng; chuyển sang cửa sổ 24 giờ sẽ phơi bày phần tiêu hao mà phép tính 30 ngày che giấu',
            ),
            B(
              'That the SLO is set too loose, or you are being overly conservative and could ship faster. An error budget you never spend is capacity you paid for without using — its job is to turn risk tolerance into a number',
              'Rằng SLO đặt quá lỏng, hoặc bạn quá dè dặt và lẽ ra có thể ra tính năng nhanh hơn. Ngân sách lỗi không bao giờ đụng tới là năng lực đã trả giá mà không dùng — mục đích của nó là lượng hoá mức rủi ro chịu được',
            ),
            B(
              'That your burn-rate alerts are broken, because a properly tuned multi-window burn-rate rule is expected to fire at least once a month to verify the alerting path and confirm the error budget is actively being exercised',
              'Rằng các cảnh báo hệ số đốt đang hỏng, vì một luật hai-cửa-sổ chỉnh đúng được kỳ vọng phải kêu ít nhất mỗi tháng một lần để kiểm chứng đường cảnh báo và xác nhận ngân sách lỗi thật sự đang được dùng tới',
            ),
          ],
          correct: 2,
          explanation: EX(
            'When measurement bugs are ruled out, an untouched error budget is often a sign of over-caution or an overly loose target — not an automatic triumph. The point of an error budget is decision-making: with plenty of budget left you can ship riskier refactors because you can afford a rollback; when budget runs low you pause risky launches and focus on reliability. (In practice, always verify the SLI excludes health checks first, since including them is a separate common pitfall that inflates availability artificially.)',
            'Khi đã loại trừ lỗi đo đạc, một ngân sách lỗi không bao giờ bị đụng tới thường báo hiệu sự quá dè dặt hoặc mục tiêu quá lỏng — không hẳn là chiến thắng tuyệt đối. Giá trị của ngân sách lỗi nằm ở việc ra quyết định: khi còn nhiều ngân sách bạn có thể tung bản tái cấu trúc mạo hiểm hơn vì kham nổi một lần quay lui; khi gần cạn thì tạm dừng thay đổi rủi ro để củng cố độ tin cậy. (Thực tế luôn phải kiểm chắc SLI đã loại health check trước, vì lẫn health check là cái bẫy phổ biến khác làm đẹp giả tạo số liệu khả dụng.)',
          ),
        }),

        mcq({
          prompt: B(
            'During a real outage everything breaks at once, so an un-inhibited Alertmanager sends its largest burst of notifications at exactly the moment you need to concentrate. Choose the TWO mechanisms that turn eleven notifications into one. (choose TWO)',
            'Trong một cú sập thật thì mọi thứ hỏng cùng lúc, nên một Alertmanager chưa cấu hình dập chéo sẽ gửi chùm thông báo lớn nhất của nó đúng vào lúc bạn cần tập trung nhất. Chọn HAI cơ chế biến mười một thông báo thành một. (chọn HAI)',
          ),
          options: [
            B(
              'A shorter <code>evaluation_interval</code> on the rule group, so related alerts are evaluated in the same pass and Prometheus emits them as one notification rather than as separate ones',
              'Một <code>evaluation_interval</code> ngắn hơn cho nhóm luật, để các cảnh báo liên quan được đánh giá trong cùng một lượt và Prometheus phát chúng ra thành một thông báo duy nhất thay vì nhiều cái riêng lẻ',
            ),
            B(
              '<code>group_by</code> with <code>group_wait</code>, which collects related alerts for a short period before sending, so the same condition across six routes arrives as ONE notification with six entries',
              '<code>group_by</code> kèm <code>group_wait</code>, thứ gom các cảnh báo liên quan trong một khoảng ngắn trước khi gửi, để cùng một điều kiện xảy ra trên sáu route tới nơi thành MỘT thông báo có sáu mục',
            ),
            B(
              '<code>repeat_interval</code> set to zero, which stops Alertmanager re-sending anything at all while an alert is firing and therefore removes every duplicate notification for the duration of the incident',
              '<code>repeat_interval</code> đặt về 0, thứ chặn Alertmanager gửi lại bất cứ thứ gì trong lúc một cảnh báo đang kêu và do đó bỏ được mọi thông báo trùng suốt thời gian sự cố',
            ),
            B(
              '<code>inhibit_rules</code>, so that when the whole site is unreachable, the latency, pool-wait and error-rate pages are SUPPRESSED — one incident, one page, and the other ten stay visible on the dashboard when you look',
              '<code>inhibit_rules</code>, để khi cả trang không với tới được thì các cú gọi về độ trễ, chờ bể kết nối và tỉ lệ lỗi bị DẬP đi — một sự cố, một cú gọi, còn mười cái kia vẫn hiện trên bảng theo dõi khi bạn nhìn tới',
            ),
          ],
          correct: [1, 3],
          explanation: EX(
            'Inhibition is the one people skip and then most need, because it addresses the specific shape of a real outage: alerting on CAUSES rather than symptoms means Postgres slowing down produces a pool-wait page, a latency page, an error-rate page, a memory page and an event-loop page — five pages, one problem. Alert on the symptom users feel and keep the rest as dashboard context. <b>Suy luận theo tài liệu Alertmanager, chưa dựng.</b>',
            'Dập chéo là thứ người ta hay bỏ qua rồi lại cần nhất, vì nó nhắm đúng hình dạng của một cú sập thật: cảnh báo theo NGUYÊN NHÂN thay vì theo triệu chứng nghĩa là Postgres chậm đi sẽ sinh ra một cú gọi về chờ bể kết nối, một cú về độ trễ, một cú về tỉ lệ lỗi, một cú về bộ nhớ và một cú về vòng lặp sự kiện — năm cú gọi, một vấn đề. Hãy cảnh báo theo triệu chứng mà người dùng cảm thấy và giữ phần còn lại làm ngữ cảnh trên bảng theo dõi. <b>Suy luận theo tài liệu Alertmanager, chưa dựng.</b>',
          ),
        }),
        // ── Chương 10 — bảng theo dõi ────────────────────────────────────
        mcq({
          prompt: B(
            'A dashboard goes from six useful panels to forty unread ones over nine months, and nothing was done wrong at any step. What is the mechanism, and what is the fix?',
            'Một bảng theo dõi đi từ sáu khung hữu ích tới bốn mươi khung chẳng ai đọc trong chín tháng, mà không bước nào làm sai cả. Cơ chế là gì, và cách sửa là gì?',
          ),
          options: [
            B(
              'Panels get added faster than old metrics are retired, so dead queries pile up across every row; the fix is a quarterly audit deleting any panel whose query returns no data, which reliably keeps the board within one screen',
              'Khung được thêm nhanh hơn tốc độ loại bỏ chỉ số cũ nên các truy vấn rỗng tích tụ khắp các hàng; cách sửa là rà soát hằng quý để xoá mọi khung không trả về dữ liệu, cách đó luôn giữ bảng nằm gọn trong một màn hình',
            ),
            B(
              'Every panel solved a real issue and nobody deletes one, so it dies of reasonable decisions. Fix it with SCOPE: one audience, one question, and one time range per dashboard instead of mixing 1h, 6h, and 30d views',
              'Mỗi khung đều từng giải một việc có thật nhưng không ai xoá bớt, nên bảng phình ra từ những quyết định hợp lý. Cách sửa là PHẠM VI: mỗi bảng một khán giả, một câu hỏi và một khung thời gian thay vì trộn 1 giờ, 6 giờ và 30 ngày',
            ),
            B(
              'People add panels without knowing what the underlying metrics mean, filling the board with cryptic numbers; requiring a written description on every panel before saving stops clutter and doubles as the exported title',
              'Người ta thêm khung mà không hiểu chỉ số phía sau, làm bảng đầy những con số khó hiểu; bắt buộc viết mô tả cho mỗi khung trước khi lưu sẽ chặn phình to và kiêm luôn tiêu đề khi xuất bố cục',
            ),
            B(
              'The panel count is fine and only the ordering is wrong: moving symptom panels above the fold and pushing cause panels below makes all forty panels readable without ever having to agree on deleting anything',
              'Số lượng khung không có vấn đề mà chỉ thứ tự sắp xếp sai: đưa khung triệu chứng lên đầu màn hình và đẩy nguyên nhân xuống dưới giúp cả bốn mươi khung đều đọc được mà không cần thống nhất xoá khung nào',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Scope — specifically time range — is the clean test separating dashboards: a 3am triage board is read at ~1 hour, an investigation board at ~6 hours, and a capacity-planning board at ~30 days. Trying to serve all three on one board means opening a 30-day view during an incident, where each pixel spans tens of minutes and a brief 4-second spike is sub-pixel — averaged away or lost between step points. Structure the investigation dashboard in diagnostic order top-to-bottom: symptoms, this process, dependencies, and context (deploy markers, uptime, log errors).',
            'Phạm vi — đặc biệt là khoảng thời gian — là phép thử rõ ràng để tách bảng: bảng trực 3 giờ sáng xem ở mức ~1 giờ, bảng điều tra ở mức ~6 giờ, còn bảng lập kế hoạch ở mức ~30 ngày. Cố nhồi cả ba vào một bảng khiến bạn mở khung nhìn 30 ngày giữa sự cố, nơi mỗi điểm ảnh đại diện cho hàng chục phút nên một cú vọt 4 giây nhỏ hơn nhiều so với một điểm ảnh — bị làm phẳng hoặc lọt giữa các bước lấy mẫu. Hãy xếp bảng điều tra theo thứ tự chẩn đoán từ trên xuống: triệu chứng, tiến trình này, các phụ thuộc, và ngữ cảnh (dấu deploy, uptime, lỗi log).',
          ),
        }),

        mcq({
          prompt: B(
            'The 3am dashboard has four panels: is it up, error rate, p99 latency, budget remaining. It has NO graphs — just big numbers with color thresholds. Why is that the right choice for that audience?',
            'Bảng 3-giờ-sáng có bốn khung: còn sống không, tỉ lệ lỗi, độ trễ p99, ngân sách còn lại. Nó KHÔNG có đồ thị nào — chỉ là những con số to kèm ngưỡng màu. Vì sao đó là lựa chọn đúng cho khán giả ấy?',
          ),
          options: [
            B(
              'Because graphs require range queries that render too slowly over mobile connections compared to four instant queries; dropping graphs is purely a phone load-time optimization rather than a design choice for the reader',
              'Vì đồ thị đòi truy vấn theo khoảng nên tải quá chậm trên mạng di động so với bốn truy vấn tức thời; bỏ đồ thị thuần tuý là tối ưu tốc độ mở trên điện thoại chứ không phải lựa chọn thiết kế cho người đọc',
            ),
            B(
              'Because stat panels automatically aggregate across every backend service without writing PromQL expressions, whereas time-series graphs require separate per-route queries that break whenever a new endpoint is deployed',
              'Vì khung số liệu tự động tổng hợp trên mọi dịch vụ backend mà không cần viết biểu thức PromQL, còn đồ thị theo thời gian đòi truy vấn riêng cho từng route nên dễ hỏng mỗi khi triển khai thêm endpoint mới',
            ),
            B(
              'Because color thresholds can be evaluated directly as alert rules whereas graphs cannot, so keeping those four panels graph-free lets one dashboard configuration serve as both the visual display and the alerting engine',
              'Vì ngưỡng màu có thể được đánh giá trực tiếp làm luật cảnh báo còn đồ thị thì không, nên giữ bốn khung không có đồ thị giúp một cấu hình bảng duy nhất kiêm luôn phần hiển thị lẫn bộ máy phát cảnh báo',
            ),
            B(
              'Because it answers one question — "do I get out of bed?" — in ten seconds on a phone while half awake. A big colored number gives an instant verdict; save graphs for the investigation board',
              'Vì nó trả lời đúng một câu hỏi — "có cần dậy ngay không?" — trong mười giây trên điện thoại lúc nửa tỉnh. Con số to có màu cho kết luận ngay; đồ thị để dành cho bảng điều tra',
            ),
          ],
          correct: 3,
          explanation: EX(
            'At 3am a sparkline conveys less than a single color-coded number: this is the one dashboard where a red status beats exact historical curves. Once you decide to get up and investigate, you switch to the investigation dashboard at a wider time range. Putting "budget remaining" on the 3am board is deliberate too — it turns "is something wrong?" into "how much of this month\'s budget is this burning right now?", which tells you whether to act immediately or wait until morning.',
            'Lúc 3 giờ sáng, một đường đồ thị nhỏ truyền tải ít hơn một con số có mã màu: đây là bảng duy nhất mà trạng thái đỏ ăn đứt đường cong chi tiết. Khi đã quyết định thức dậy điều tra, bạn chuyển sang bảng điều tra ở khoảng thời gian rộng hơn. Đặt "ngân sách còn lại" lên bảng 3 giờ sáng cũng là có chủ ý — nó đổi câu hỏi "có gì sai không?" thành "lỗi này đang đốt bao nhiêu phần ngân sách tháng?", giúp bạn quyết định xử lý ngay hay đợi tới sáng.',
          ),
        }),

        mcq({
          prompt: B(
            'Grafana auto-scales the y-axis to fit the data. The error-rate panel is drawn from 0.40 to 0.44 and shows a dramatic peak. The same series on an axis from 0 to 100 is a flat line at 0.4%. When is auto-scale the right setting?',
            'Grafana tự co trục y cho vừa dữ liệu. Khung tỉ lệ lỗi được vẽ từ 0,40 tới 0,44 và hiện ra một cái đỉnh dữ dội. Vẫn chuỗi ấy trên một trục từ 0 tới 100 là một đường phẳng ở 0,4%. Khi nào thì tự-co-trục là thiết lập ĐÚNG?',
          ),
          options: [
            B(
              'When you read the series as a SHAPE (like latency during an incident, where climbing, spiking, or staying flat matters). For magnitudes like error rates, percentages, or counts, pin the minimum to zero so noise stays small',
              'Khi bạn đọc chuỗi theo HÌNH DẠNG (như độ trễ trong sự cố, nơi cần thấy rõ leo dốc, vọt đỉnh hay đi ngang). Với các độ lớn như tỉ lệ lỗi, phần trăm hay số đếm, hãy ghim cận dưới bằng 0 để nhiễu nhỏ không phóng đại',
            ),
            B(
              'When the series has a known upper bound like 100%, because Grafana pins the ceiling automatically and auto-scale behaves identically to a fixed axis; for unbounded metrics, auto-scale is mainly needed to keep lines from clipping off screen',
              'Khi chuỗi có cận trên biết trước như 100%, vì Grafana tự ghim trần nên tự-co-trục hoạt động y hệt một trục cố định; còn với chỉ số không có cận trên, tự-co-trục chủ yếu chỉ cần để đường vẽ không bị cắt cụt khỏi màn hình',
            ),
            B(
              'When the panel sits on the 3am triage dashboard, where stretching tiny fluctuations across the full y-axis is a helpful feature that wakes up a tired responder, while the exact magnitude can always be checked in the alert text',
              'Khi khung nằm trên bảng trực 3 giờ sáng, nơi kéo giãn những dao động nhỏ kín cả trục y là tính năng hữu ích giúp người trực đang buồn ngủ chú ý ngay, còn độ lớn chính xác có thể xem lại trong nội dung cảnh báo',
            ),
            B(
              'Never on any shared dashboard, because auto-scale changes the axis bounds based on the current time window, guaranteeing that two engineers opening the same panel minutes apart will misread the chart and draw conflicting conclusions',
              'Không bao giờ trên bất kỳ bảng dùng chung nào, vì tự-co-trục đổi biên trục theo khung thời gian đang xem, chắc chắn khiến hai kỹ sư mở cùng một khung cách nhau vài phút sẽ đọc sai đồ thị và rút ra hai kết luận trái ngược',
            ),
          ],
          correct: 0,
          explanation: EX(
            'What makes this whole family of charts dangerous is that every one of them is drawn from correct data by correctly-written software. There is no bug to find, and the wrong conclusion feels like a discovery. Option D is a real objection and it is not the rule: auto-scale genuinely is right for latency during an incident, where a fixed axis chosen for normal operation flattens the very spike you opened the panel to see.',
            'Thứ làm cho cả họ đồ thị này nguy hiểm là mỗi cái trong số chúng đều được vẽ từ dữ liệu ĐÚNG bởi phần mềm viết ĐÚNG. Chẳng có lỗi nào để tìm, và cái kết luận sai thì cho cảm giác như một phát hiện. Lựa chọn D là một phản đối có thật và nó không phải cái luật: tự-co-trục thật sự đúng cho độ trễ trong lúc có sự cố, khi mà một trục cố định chọn theo lúc bình thường sẽ làm phẳng đúng cái đỉnh mà bạn mở khung ấy ra để nhìn.',
          ),
        }),

        mcq({
          prompt: B(
            'A request-traffic panel shows a line that only climbs between process restarts — a smooth upward curve that never dips even when traffic slows down. What is it, and what is the tell?',
            'Một khung lưu lượng request hiện ra đường chỉ đi lên giữa các lần khởi động lại tiến trình — một đường cong mượt hướng lên mà không hề hạ xuống ngay cả khi lưu lượng giảm. Nó là gì, và dấu hiệu nhận ra là gì?',
          ),
          options: [
            B(
              'A gauge with a stale <code>collect()</code> callback: the value was written once and never refreshed, so Prometheus carries the last sample forward and the line climbs only because the panel plots cumulative time; the tell is <code>up == 1</code> with a single sample',
              'Một gauge có callback <code>collect()</code> bị kẹt: giá trị chỉ ghi một lần rồi không làm mới, nên Prometheus kéo tiếp mẫu cuối và đường đi lên chỉ vì khung vẽ thời gian tích luỹ; dấu hiệu là <code>up == 1</code> trong khi chỉ có một mẫu',
            ),
            B(
              'A histogram\'s <code>_sum</code> series plotted directly, which is the only metric type that looks like a duration while acting as an accumulator; the tell is that the y-axis unit is seconds and values climb into the thousands',
              'Chuỗi <code>_sum</code> của một histogram được vẽ thẳng, loại chỉ số duy nhất trông như thời lượng nhưng lại là bộ tích luỹ; dấu hiệu là đơn vị trục y tính bằng giây còn giá trị tăng lên tới hàng nghìn',
            ),
            B(
              'A raw COUNTER plotted without <code>rate()</code>. Between restarts it only increases, so when traffic halves the curve still climbs with a flatter slope — a traffic line that only rises and resets on restarts is the tell',
              'Một COUNTER vẽ thô thiếu <code>rate()</code>. Giữa các lần khởi động lại nó chỉ tăng, nên khi lưu lượng giảm một nửa đường vẫn leo với độ dốc thoải hơn — đường chỉ đi lên và chỉ về 0 lúc restart là dấu hiệu rõ nhất',
            ),
            B(
              'An <code>increase()</code> query whose range exceeds the panel time window, causing it to accumulate across the full dashboard span instead of per step; the tell is that zooming out raises the final number while leaving the curve shape identical',
              'Một phép <code>increase()</code> có khoảng dài hơn cửa sổ thời gian của khung, khiến nó tích luỹ trên cả quãng đang xem thay vì theo từng bước; dấu hiệu là thu nhỏ khung nhìn thì giá trị cuối tăng lên trong khi hình dạng đường cong giữ nguyên',
            ),
          ],
          correct: 2,
          explanation: EX(
            'A counter\'s raw value only counts "since this process started" and resets to 0 on restart — it is not the only metric that can climb (unbounded disk or memory leaks climb too), which is why the reset-to-zero pattern on a traffic panel is the classic tell. You rarely read a raw counter; you wrap it in <code>rate()</code> (or <code>increase()</code>), which tracks the slope and handles counter resets automatically. That is also why counters must never be decremented: calling <code>dec()</code> makes <code>rate()</code> mistake the drop for a process restart and add the pre-drop value back, creating fake spikes.',
            'Giá trị thô của counter chỉ đếm "từ lúc tiến trình khởi động" và về 0 khi khởi động lại — nó không phải loại đường duy nhất có thể đi lên (đĩa đầy dần hay rò bộ nhớ cũng đi lên), nên đường chỉ leo lên rồi rơi về 0 khi restart trên khung lưu lượng mới là dấu hiệu kinh điển. Ta hầu như không đọc counter thô mà bọc trong <code>rate()</code> (hoặc <code>increase()</code>) để lấy độ dốc và tự xử lý các lần về 0 khi restart. Đó cũng là lý do counter không bao giờ được giảm: gọi <code>dec()</code> khiến <code>rate()</code> tưởng là khởi động lại và cộng bù giá trị cũ, tạo ra đỉnh giả.',
          ),
        }),

        mcq({
          prompt: B(
            'The request-rate panel has a gap: the line stops, then resumes several minutes later. Which series do you check first, and how do you interpret its readings?',
            'Khung tốc độ request có một chỗ thủng: đường vẽ dừng lại rồi vài phút sau tiếp tục. Bạn kiểm chuỗi nào trước, và đọc các trạng thái của nó ra sao?',
          ),
          options: [
            B(
              'The deploy annotations, because any gap aligned with a deploy marker is automatically a benign container restart before the first scrape and needs no further check; only an unannotated gap can indicate a real scraping or availability failure',
              'Các chú thích deploy, vì mọi chỗ thủng trùng với dấu deploy mặc nhiên là một lần container khởi động lại vô hại trước lượt lấy mẫu đầu và không cần kiểm thêm; chỉ chỗ thủng không có chú thích mới báo lỗi lấy mẫu hoặc mất khả dụng thật',
            ),
            B(
              '<code>up{job="backend"}</code>. <code>up = 1</code> with a flat zero means scrapes worked and traffic stopped; <code>up = 0</code> means the scrape failed (target down or timed out); a gap in <code>up</code> means Prometheus itself stopped',
              '<code>up{job="backend"}</code>. <code>up = 1</code> kèm đường 0 nghĩa là lấy mẫu ổn và lưu lượng ngừng thật; <code>up = 0</code> nghĩa là lấy mẫu trượt (mục tiêu sập hoặc hết giờ); chính <code>up</code> thủng nghĩa là Prometheus đã dừng',
            ),
            B(
              'The error-rate panel, because a genuine traffic stop and a scrape failure differ in one reliable way — real traffic drops are always preceded by a 5xx spike while scrape failures happen silently without any prior error bump',
              'Khung tỉ lệ lỗi, vì lưu lượng ngừng thật và lỗi lấy mẫu khác nhau ở một dấu hiệu chắc chắn — lưu lượng ngừng thật luôn có cú vọt 5xx ngay trước đó, còn lỗi lấy mẫu xảy ra im lặng mà không có đỉnh lỗi nào trước đấy',
            ),
            B(
              'Nothing else is needed: a gap on a rate panel is always caused by a range selector shorter than the scrape interval, so replacing the fixed range with <code>$__rate_interval</code> closes the gap and proves the service stayed healthy',
              'Không cần kiểm thêm gì: chỗ thủng trên khung tốc độ luôn do bộ chọn khoảng ngắn hơn chu kỳ lấy mẫu, nên thay khoảng cố định bằng <code>$__rate_interval</code> sẽ lấp kín chỗ thủng và chứng minh dịch vụ vẫn khoẻ mạnh',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A missing line looks alarming — as if traffic vanished — yet often means you stopped collecting data rather than users stopping. Checking <code>up</code> first separates three distinct cases: <code>up = 1</code> (scrapes worked, so a flat zero really means zero requests), <code>up = 0</code> (Prometheus ran, but scraping failed — either a network/timeout issue or the backend actually crashed), and a gap in <code>up</code> itself (Prometheus itself was down or stalled, so no samples were written at all). That tells you whether to trust the rest of your dashboard before chasing a phantom outage. <b>Suy luận theo tài liệu Prometheus và Grafana, chưa dựng lại</b> — the <code>up</code> series is generated by Prometheus itself on each scrape attempt.',
            'Một đường vẽ đứt quãng trông rất đáng lo — như thể lưu lượng biến mất — nhưng thường lại có nghĩa bạn ngừng thu thập dữ liệu chứ không phải người dùng biến mất. Kiểm tra <code>up</code> trước tách rõ ba tình huống: <code>up = 1</code> (lấy mẫu ổn, nên đường bằng 0 nghĩa là thật sự không có request), <code>up = 0</code> (Prometheus vẫn chạy nhưng lấy mẫu trượt — do mạng/hết giờ hoặc chính backend đã sập), và chính <code>up</code> cũng bị thủng (bản thân Prometheus đã dừng hoặc treo nên không ghi mẫu nào). Nhờ vậy bạn biết có nên tin phần còn lại của bảng theo dõi hay không trước khi đuổi theo một sự cố ảo. <b>Suy luận theo tài liệu Prometheus và Grafana, chưa dựng lại</b> — chuỗi <code>up</code> do chính Prometheus sinh ra ở mỗi lượt lấy mẫu.',
          ),
        }),

        mcq({
          prompt: B(
            'A latency panel draws the p99 line correctly and is configured to show a single summary number underneath using the Mean legend calculation. What is wrong with that setting, and what should you use instead?',
            'Một khung độ trễ vẽ đúng đường p99 và đang được cấu hình hiện một con số tóm tắt bên dưới bằng phép tính chú giải Mean (trung bình). Thiết lập đó sai ở đâu, và nên dùng gì thay thế?',
          ),
          options: [
            B(
              'The mean of a p99 series is a valid summary of the panel window, so nothing is wrong mathematically; what needs changing is the decimal places setting, because showing six digits implies precision the histogram does not have',
              'Trung bình của một chuỗi p99 là con số tóm tắt hợp lệ cho cửa sổ của khung nên không sai về toán học; thứ cần đổi là số chữ số thập phân, vì hiển thị sáu chữ số tạo cảm giác chính xác mà histogram không có',
            ),
            B(
              'Mean computes across all series on the panel rather than along the time axis, so plotting p50, p95, and p99 together silently averages three different percentiles into one figure; splitting them into three separate panels fixes it',
              'Mean tính gộp trên mọi chuỗi trong khung chứ không tính dọc theo trục thời gian, nên vẽ chung p50, p95 và p99 sẽ âm thầm lấy trung bình ba phân vị khác nhau thành một số; tách chúng ra ba khung riêng sẽ sửa được',
            ),
            B(
              'Mean strips the panel units because legend calculations run on raw samples before unit formatting; the headline number under a seconds-based latency line therefore renders as a bare float, so switching to Last restores units',
              'Mean làm mất đơn vị của khung vì phép tính chú giải chạy trên mẫu thô trước bước định dạng đơn vị; con số dưới đường độ trễ tính bằng giây vì thế hiện thành số thực trần trụi, nên đổi sang Last mới khôi phục được đơn vị',
            ),
            B(
              'The line is accurate, but Mean averages a percentile over time and hides sharp p99 spikes behind a calm summary number. Set legend calculations to Max and Last so peaks and current latency stay clear',
              'Đường vẽ đúng nhưng Mean lại lấy trung bình phân vị theo thời gian, giấu các cú vọt p99 sau con số tóm tắt êm ả. Hãy đặt chú giải là Max và Last để đỉnh tệ nhất và độ trễ hiện tại luôn rõ',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Grafana time-series panels do not turn legend calculations on by default, and when someone enables Mean on a p99 line, both halves of the panel come from the same series yet only one tells the truth: a brief severe spike gets diluted across hours of calm traffic into a harmless-looking average. Setting legend calculations to Max and Last (not Null) surfaces the worst spike in view alongside the current state. <b>Suy luận theo tài liệu Grafana, chưa dựng.</b>',
            'Khung Time series của Grafana mặc định không bật phép tính chú giải nào, và khi có người bật Mean cho đường p99 thì cả hai nửa khung dùng chung một chuỗi nhưng chỉ một nửa nói thật: một cú vọt nghiêm trọng ngắn bị pha loãng qua nhiều giờ bình yên thành con số trung bình trông vô hại. Đặt phép tính chú giải là Max và Last (not Null) giúp hiện rõ đỉnh tệ nhất trong khung nhìn cùng trạng thái hiện tại. <b>Suy luận theo tài liệu Grafana, chưa dựng.</b>',
          ),
        }),

        mcq({
          prompt: B(
            'You are wiring the four links that turn separate tools into one path: ids in every log line, alert annotations carrying a dashboard link, derived fields turning ids into links, and exemplars turning a point on a latency graph into a trace. Choose the TWO correct statements about the order. (choose TWO)',
            'Bạn đang nối bốn đường liên kết biến các công cụ rời rạc thành một con đường: id trong mọi dòng log, chú thích cảnh báo mang theo link tới bảng theo dõi, derived field biến id thành link, và exemplar biến một điểm trên đồ thị độ trễ thành một trace. Chọn HAI phát biểu ĐÚNG về thứ tự. (chọn HAI)',
          ),
          options: [
            B(
              'Add trace or request IDs to log lines FIRST in your shared logger, because every downstream jump becomes possible right away — even by copy-paste — and nothing else in the chain works without it',
              'Thêm trace ID hoặc request ID vào các dòng log TRƯỚC TIÊN ngay trong lớp logger dùng chung, vì sau đó mọi bước nhảy đều làm được ngay — kể cả bằng chép-dán — và không có nó thì cả chuỗi phía sau đều đứt',
            ),
            B(
              'Build exemplars first, because they save the most clicks and everything downstream of a trace is reachable from the trace view; log IDs then only formalize a path the exemplar already opens',
              'Hãy dựng exemplar trước, vì chúng tiết kiệm nhiều cú bấm nhất và mọi thứ phía sau một trace đều với tới được từ giao diện trace; phần ID trong log sau đó chỉ chính thức hoá con đường mà exemplar vốn đã mở ra',
            ),
            B(
              'Building exemplars before putting IDs into logs is a common trap: latency points jump neatly into a trace, yet you still cannot query the matching log lines for that request',
              'Dựng exemplar trước khi đưa ID vào log là cái bẫy hay gặp: điểm trên đồ thị độ trễ nhảy mượt vào trace, nhưng bạn vẫn không có cách nào truy vấn ra các dòng log tương ứng của request đó',
            ),
            B(
              'Order does not matter because each link is independent; what matters is that all four exist before the next incident, since a partially wired chain produces invalid data across every tool',
              'Thứ tự không quan trọng vì mỗi đường liên kết là độc lập; thứ quan trọng là cả bốn phải tồn tại trước sự cố tiếp theo, vì một chuỗi nối dở dang sẽ sinh ra dữ liệu sai trên mọi công cụ',
            ),
          ],
          correct: [0, 2],
          explanation: EX(
            'Each link is worth building alone, which is why the ordering is by dependency rather than by impact. And every link in the chain breaks SILENTLY, in the direction of showing you plausible wrong data: traces kept 24 hours against metrics kept 30 days means every exemplar older than a day opens an empty trace view — not an error, just nothing, which reads as "the trace was not sampled" rather than "this link has been dead for weeks". The whole chain is a system with no tests, used only during incidents. Once a month, take a random exemplar older than a day and walk all three clicks.',
            'Mỗi đường liên kết đều đáng dựng ngay cả khi đứng một mình, nên thứ tự ở đây là theo PHỤ THUỘC chứ không theo mức tác động. Và mọi mắt xích trong chuỗi đều đứt trong IM LẶNG, theo hướng cho bạn xem dữ liệu sai mà hợp lý: trace giữ 24 giờ trong khi chỉ số giữ 30 ngày nghĩa là mọi exemplar cũ hơn một ngày đều mở ra một giao diện trace RỖNG — không phải một lỗi, chỉ là không có gì, thứ đọc ra thành "cái trace ấy không được lấy mẫu" chứ không phải "cái link này đã chết từ mấy tuần trước". Cả chuỗi ấy là một hệ thống KHÔNG có phép kiểm nào, chỉ được dùng trong lúc có sự cố. Mỗi tháng một lần, hãy lấy một exemplar bất kỳ cũ hơn một ngày và đi hết cả ba cú bấm.',
          ),
        }),
        // ── Chương 11 — chẩn đoán ────────────────────────────────────────
        mcq({
          prompt: B(
            'An incident timeline, reconstructed afterwards:' + code(
              '09:00  deploy v41 finished, all checks green\n' +
              '09:41  5xx rate climbs from 0.1% to 6%\n' +
              '09:43  engineer rolls back to v40 without opening a graph or a log\n' +
              '09:46  rollback done — 5xx still 6%, and a new error appears in the log',
            ) + 'What did the 09:43 action cost?',
            'Dòng thời gian một sự cố, dựng lại sau đó:' + code(
              '09:00  deploy v41 xong, mọi phép kiểm xanh\n' +
              '09:41  tỉ lệ 5xx leo từ 0,1% lên 6%\n' +
              '09:43  kỹ sư quay lui về v40, không mở đồ thị hay log nào\n' +
              '09:46  quay lui xong — 5xx vẫn 6%, và log có thêm một lỗi mới',
            ) + 'Hành động lúc 09:43 đã làm mất điều gì?',
          ),
          options: [
            B(
              'The clean evidence: two changes are now mixed, so nobody can say whether the new error belongs to the incident or to the rollback. The 41-minute gap after the deploy already hinted at another cause',
              'Bằng chứng sạch: giờ hai thay đổi trộn vào nhau, không ai nói được lỗi mới thuộc về sự cố hay do cú quay lui. Khoảng cách 41 phút sau deploy vốn đã gợi ý một nguyên nhân khác',
            ),
            B(
              'Nothing that matters: a rollback is always the safe first move, and it did its job here by proving that v41 was innocent, so the engineer can now search elsewhere with v41 fully ruled out of the picture',
              'Không mất gì đáng kể: quay lui luôn là bước đầu an toàn, và ở đây nó đã làm xong việc là chứng minh v41 vô can, nên giờ kỹ sư có thể tìm chỗ khác khi đã loại hẳn v41 ra khỏi diện nghi ngờ',
            ),
            B(
              'Only the three minutes spent on it: once the 5xx rate is unchanged the system is back in its 09:41 state, and the new log line must have been there all along, unnoticed because nobody had looked',
              'Chỉ mất ba phút: tỉ lệ 5xx không đổi nghĩa là hệ thống đã về đúng trạng thái lúc 09:41, còn dòng log mới hẳn đã nằm đó từ đầu, chỉ là chưa ai để ý vì chưa ai mở log ra xem',
            ),
            B(
              'The history in Prometheus: rolling back restarts the containers, and a restart erases the samples scraped before 09:43, so the climb at 09:41 can no longer be drawn or compared with the deploy marker',
              'Lịch sử trong Prometheus: quay lui làm container khởi động lại, mà khởi động lại thì xoá các mẫu đã quét trước 09:43, nên không vẽ lại được đoạn leo lúc 09:41 để so với mốc deploy nữa',
            ),
          ],
          correct: 0,
          explanation: EX(
            'What happens without a fixed procedure is measurable: page at 0:00, "I deployed an hour ago" at 0:10, read the diff until 2:00, start a rollback at 3:00, rollback done at 6:00 and still broken, and only at 7:00 start looking at data — having changed the system underneath yourself. The rollback was not unreasonable; it was untested against any evidence. Your reasoning is measurably worse during the first minutes: adrenaline narrows attention, you jump to the most recent thing you touched, and you start typing before you have read anything. The defense is a checklist you wrote when you were calm.',
            'Chuyện xảy ra khi không có một quy trình cố định là đo được: cú gọi lúc 0:00, "một tiếng trước mình vừa deploy" lúc 0:10, đọc diff tới 2:00, bắt đầu quay lui lúc 3:00, quay lui xong lúc 6:00 mà vẫn hỏng, và mãi tới 7:00 mới bắt đầu nhìn dữ liệu — sau khi đã tự tay đổi cái hệ thống dưới chân mình. Lần quay lui ấy không phải vô lý; nó chỉ là chưa được đối chiếu với bằng chứng nào. Khả năng suy luận của bạn tệ đi ĐO ĐƯỢC trong những phút đầu: adrenaline làm hẹp sự chú ý, bạn nhảy ngay tới thứ mình vừa động vào gần nhất, và bạn bắt đầu gõ trước khi đọc bất cứ thứ gì. Cái chống đỡ là một bảng kiểm bạn viết ra lúc còn bình tĩnh.',
          ),
        }),

        mcq({
          prompt: B(
            'Four commands, pasted in under a minute at the start of an incident:' + code(
              "1  curl -s -o /dev/null -w 'dns=%{time_namelookup} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}\\n' https://cuongthai.com\n" +
              "2  curl -s -o /dev/null -w '%{http_code}\\n' https://cuongthai.com/api/v1/notes\n" +
              "3  curl -s -w ' %{http_code}\\n' https://cuongthai.com/health/live  ;  curl -s -w ' %{http_code}\\n' https://cuongthai.com/health\n" +
              "4  docker ps --format '{{.Names}}\\t{{.Status}}'",
            ) + 'What is the value of running all four before forming a hypothesis?',
            'Bốn câu lệnh, dán chạy trong chưa tới một phút ở đầu một sự cố:' + code(
              "1  curl -s -o /dev/null -w 'dns=%{time_namelookup} tls=%{time_appconnect} ttfb=%{time_starttransfer} code=%{http_code}\\n' https://cuongthai.com\n" +
              "2  curl -s -o /dev/null -w '%{http_code}\\n' https://cuongthai.com/api/v1/notes\n" +
              "3  curl -s -w ' %{http_code}\\n' https://cuongthai.com/health/live  ;  curl -s -w ' %{http_code}\\n' https://cuongthai.com/health\n" +
              "4  docker ps --format '{{.Names}}\\t{{.Status}}'",
            ) + 'Giá trị của việc chạy cả bốn TRƯỚC khi hình thành một giả thuyết là gì?',
          ),
          options: [
            B(
              'They warm caches and connection pools before you begin measuring, preventing cold-start skew in the graphs you open next; running them upfront is a measurement-hygiene step rather than a diagnostic one, especially after quiet periods',
              'Chúng làm nóng bộ đệm và bể kết nối trước khi bạn bắt đầu đo để tránh sai lệch khởi động nguội trên các đồ thị mở sau đó; chạy chúng trước là bước vệ sinh phép đo chứ không phải chẩn đoán, nhất là sau các quãng vắng khách',
            ),
            B(
              'They create a timestamped log snippet you can paste straight into the incident report so the post-mortem timeline needs no reconstruction; their primary purpose is documentation so a second responder can skip repeating earlier checks',
              'Chúng tạo ra đoạn nhật ký có dấu thời gian để dán thẳng vào báo cáo sự cố nhằm khỏi phải dựng lại dòng thời gian sau này; mục đích chính là ghi chép để người hỗ trợ thứ hai không phải lặp lại các bước kiểm tra ban đầu',
            ),
            B(
              'They probe every network hop in strict top-down order so the first failing command automatically names the single root cause; that makes the sequence strictly faster than any dashboard, since dashboards cannot group panels by layer',
              'Chúng kiểm tra từng chặng mạng theo đúng thứ tự từ trên xuống để lệnh đầu tiên thất bại tự động chỉ ra nguyên nhân gốc duy nhất; nhờ đó chuỗi lệnh luôn nhanh hơn mọi bảng theo dõi vì bảng theo dõi không nhóm được khung theo tầng',
            ),
            B(
              'Each command ELIMINATES an entire failure category instead of confirming a hunch: TLS timing isolates certs, 502 points to an unreachable upstream behind nginx, <code>/health/live</code> 200 vs <code>/health</code> 503 isolates a dependency like Postgres, and resetting uptime exposes a crash loop',
              'Mỗi lệnh LOẠI BỎ hẳn một nhóm lỗi thay vì đi xác nhận phỏng đoán: mốc TLS khoanh vùng chứng chỉ, mã 502 chỉ ra upstream sau nginx không trả lời, <code>/health/live</code> 200 còn <code>/health</code> 503 cô lập phụ thuộc như Postgres, còn uptime tự đặt lại tố cáo vòng lặp khởi động lại',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Running four quick probes in under a minute tells you which subsystem to inspect next — DNS/TLS, reverse proxy, routing or deployment mismatch (for example a 404), app liveness vs. database readiness, or a container crash loop — before confirmation bias sends you down the wrong rabbit hole. The strongest bias in the first five minutes is checking whatever you touched most recently, and a code diff always looks suspicious enough to waste twenty minutes even when a certificate simply expired. Notice also why command 3 uses <code>-w \' %{http_code}\\n\'</code>: bare <code>curl -s</code> prints only the body and would hide a 503 status code unless the body includes it.',
            'Chạy bốn lệnh kiểm nhanh trong chưa tới một phút cho bạn biết ngay cần mở hệ con nào tiếp theo — DNS/TLS, reverse proxy, định tuyến hay lệch bản dựng (chẳng hạn mã 404), trạng thái sống của ứng dụng so với kết nối cơ sở dữ liệu, hay vòng lặp crash container — trước khi thiên kiến xác nhận kéo bạn đi sai hướng. Thiên kiến mạnh nhất trong năm phút đầu là kiểm ngay thứ mình vừa sửa, mà một cái diff thì lúc nào cũng có chỗ đáng nghi đủ để đốt hai mươi phút dù nguyên nhân thật chỉ là chứng chỉ hết hạn. Cũng để ý vì sao lệnh 3 dùng <code>-w \' %{http_code}\\n\'</code>: nếu chỉ chạy <code>curl -s</code> thì không in mã trạng thái HTTP nên sẽ không thấy được 503 nếu phần thân không ghi rõ.',
          ),
        }),

        mcq({
          prompt: B(
            'Latency has been degrading slowly and steadily over the last three hours — a ramp, not a cliff. What does that shape mean, and what is the next move?',
            'Độ trễ xấu đi chậm và đều suốt ba tiếng qua — một cái DỐC, không phải một cái VÁCH. Hình dạng đó nghĩa là gì, và nước đi tiếp theo là gì?',
          ),
          options: [
            B(
              'It means incoming load is rising, because a ramp is always the shape of a resource consumed in proportion to traffic; plotting errors against request rate and seeing a constant ratio confirms it within ten seconds',
              'Nó nghĩa là tải đầu vào đang tăng, vì một cái dốc luôn là hình dạng của tài nguyên bị tiêu thụ tỉ lệ thuận với lưu lượng; vẽ lỗi theo tốc độ request và thấy tỉ số không đổi sẽ xác nhận ngay trong mười giây',
            ),
            B(
              'It means an automatic restart or OOM loop is fighting the failure, because a ramp is simply how a sawtooth renders when the panel step is too coarse to show the teeth; zooming down to a one-minute step reveals the cycle',
              'Nó nghĩa là một vòng lặp khởi động lại hay OOM tự động đang vật lộn với sự cố, vì cái dốc chỉ là hình ảnh của đường răng cưa khi bước khung quá thô nên mờ các răng; phóng to về bước một phút sẽ thấy rõ chu kỳ',
            ),
            B(
              'It means something is ACCUMULATING — memory, leaked connections, a growing queue, or an unindexed table. Next, zoom OUT until you see where the ramp began: its start is a discrete point with a sharper timestamp',
              'Nó nghĩa là có thứ đang TÍCH TỤ — bộ nhớ, kết nối bị rò rỉ, hàng đợi phình dần hoặc bảng vượt chỉ mục. Tiếp theo, hãy NỚI khung thời gian để tìm điểm khởi đầu của cái dốc: đó là mốc rời rạc cho dấu thời gian rõ hơn',
            ),
            B(
              'It means the metric definition drifted rather than the service: changing histogram bucket boundaries mid-window interpolates from two different grids, bending a flat latency line into a steady ramp; check deploy markers for metrics edits first',
              'Nó nghĩa là phép đo đang trôi chứ không phải dịch vụ: đổi ranh giới các ô histogram giữa chừng khiến nội suy dùng hai lưới khác nhau, bẻ đường độ trễ phẳng thành cái dốc đều; hãy kiểm dấu deploy xem có sửa chỉ số không trước',
            ),
          ],
          correct: 2,
          explanation: EX(
            'The move from a ramp to its own cliff is the most reliable step in the whole pattern library, because a start time is the single most valuable fact in an incident and a ramp hides it by construction. Note the mirror-image reasoning for the other shapes: a cliff never has a gradual cause, so anything that ramps up — load, memory, a leak — is eliminated the moment you see a vertical edge.',
            'Bước đi từ một cái dốc về cái vách của chính nó là bước đáng tin nhất trong cả thư viện hình dạng, vì một thời điểm bắt đầu là dữ kiện quý nhất trong một sự cố, mà một cái dốc thì theo cấu tạo là giấu nó đi. Để ý lối suy luận soi gương cho các hình dạng khác: một cái vách không bao giờ có nguyên nhân từ từ, nên mọi thứ dâng dần — tải, bộ nhớ, một chỗ rò — đều bị loại ngay khoảnh khắc bạn thấy một cạnh dựng đứng.',
          ),
        }),

        mcq({
          prompt: B(
            'Latency spikes briefly and sharply, then returns to normal — every five minutes, exactly. What is the first thing to do with that number?',
            'Độ trễ vọt lên ngắn và gắt rồi trở lại bình thường — cứ mỗi năm phút một lần, chính xác. Việc đầu tiên phải làm với con số đó là gì?',
          ),
          options: [
            B(
              'Correlate it with the request-rate panel first, because a regular latency spike without a traffic spike always points to a capacity limit while one with a traffic spike points to a scheduling bug; the two need completely different fixes',
              'Đối chiếu với khung tốc độ request trước, vì cú vọt độ trễ đều không kèm cú vọt lưu lượng luôn là giới hạn công suất còn cái có kèm cú vọt lưu lượng là lỗi lập lịch; hai trường hợp đòi hỏi hai cách sửa hoàn toàn khác nhau',
            ),
            B(
              'Match the 5-minute interval against your crontabs, cache TTLs, and <code>scrape_interval</code>. Exact-period spikes point to a scheduled trigger (cron, synchronized cache expiry, or heavy scrape callback) to fix or stagger',
              'Đối chiếu chu kỳ 5 phút đó với crontab, thời hạn cache TTL và <code>scrape_interval</code>. Các cú vọt đúng chu kỳ chỉ về tác vụ định kỳ (cron, cache hết hạn đồng loạt hay callback lấy mẫu nặng) để bạn xử lý hoặc rải lịch',
            ),
            B(
              'Measure the width of each spike instead of its period, because spike duration alone uniquely names the subsystem: milliseconds is always GC, seconds is always SQL, and tens of seconds is always an external API call',
              'Đo bề rộng mỗi cú vọt thay vì chu kỳ, vì chỉ riêng thời lượng cú vọt đã gọi tên duy nhất hệ con gây ra: mức mili-giây luôn là thu gom rác, mức giây luôn là truy vấn SQL, còn hàng chục giây luôn là lời gọi API ngoài',
            ),
            B(
              'Check whether the spikes fall on the boundaries of the rate window, because <code>rate()</code> over 5 minutes always introduces periodic spikes whenever the range matches the panel step; switching to <code>$__rate_interval</code> removes them',
              'Kiểm xem các cú vọt có rơi đúng biên cửa sổ tốc độ không, vì <code>rate()</code> trên khoảng 5 phút luôn tạo đỉnh định kỳ mỗi khi khoảng bằng bước khung; đổi sang <code>$__rate_interval</code> sẽ làm các đỉnh đó biến mất hoàn toàn',
            ),
          ],
          correct: 1,
          explanation: EX(
            'A strictly regular period is machine-driven and points directly to whatever runs on that clock — cron jobs, synchronized cache expirations (cache stampede), or an expensive Prometheus <code>collect()</code> callback. Matching the schedule does NOT mean it is harmless: a heavy scheduled job can still degrade user requests and cause a real incident, so identifying the clock lets you fix, offload, or stagger the job instead of hunting random traffic. An irregular period, by contrast, is load-driven. Option A is a useful second check if nothing is scheduled on that interval.',
            'Một chu kỳ đều tăm tắp là do máy điều khiển và trỏ thẳng tới thứ chạy theo đồng hồ đó — tác vụ cron, bộ đệm hết hạn đồng loạt (cache stampede), hay một callback <code>collect()</code> tốn kém mỗi lần Prometheus lấy mẫu. Khớp lịch KHÔNG có nghĩa là vô hại: một việc chạy theo lịch quá nặng vẫn có thể làm chậm người dùng và gây sự cố thật, nên tìm ra đúng lịch chạy giúp bạn sửa, tách tải hoặc rải giờ chạy thay vì đi săn lưu lượng ngẫu nhiên. Ngược lại, chu kỳ không đều thường do tải điều khiển. Lựa chọn A là bước kiểm thứ hai tốt nếu không có gì chạy theo chu kỳ 5 phút.',
          ),
        }),

        mcq({
          prompt: B(
            'One low-traffic route returns 100% errors while every other route stays clean, so the overall error rate reads about 0.3%. What failure pattern is this, what is the next step, and which instrumentation choice made it visible?',
            'Một route ít lưu lượng trả về 100% lỗi trong khi mọi route khác đều sạch, nên tỉ lệ lỗi tổng thể chỉ đọc ra khoảng 0,3%. Đây là kiểu lỗi gì, bước tiếp theo là gì, và quyết định đo đạc nào giúp nhìn thấy nó?',
          ),
          options: [
            B(
              'A cliff scoped to one route; the next step is comparing that route\'s deploy annotation against neighboring routes, because a partial rollout is the only mechanism that breaks one route alone; deploy annotations on every panel made it visible',
              'Một cái vách gói gọn trong một route; bước tiếp theo là so dấu deploy của route đó với các route cạnh bên, vì triển khai từng phần là cơ chế duy nhất chỉ làm hỏng một route; dấu deploy trên mọi khung đã giúp nhìn thấy nó',
            ),
            B(
              'A load correlation limited to one route; the next step is plotting that route\'s error ratio against its own request rate, because a broken route and an overloaded route look identical in aggregate; histogram buckets made it visible',
              'Một sự tương quan với tải giới hạn ở một route; bước tiếp theo là vẽ tỉ lệ lỗi của route đó theo tốc độ request riêng của nó, vì route hỏng và route quá tải trông giống nhau khi gộp; các ô histogram đã giúp nhìn thấy nó',
            ),
            B(
              'A silence failure, because a route returning 100% errors emits zero successful requests and drops out of ratios computed over successes; the next step is checking <code>up</code>, and incrementing error counters before route resolution made it visible',
              'Một sự im lặng, vì route trả 100% lỗi không tạo request thành công nào nên biến mất khỏi tỉ số tính trên lượt thành công; bước tiếp theo là kiểm <code>up</code>, và việc tăng bộ đếm lỗi trước khi phân giải route đã giúp nhìn thấy nó',
            ),
            B(
              'A localized failure. Next, isolate the smallest failing slice (one user, route, or container) to narrow the cause. A bounded <code>route</code> label on HTTP metrics made it visible — without it, 0.3% hides below a 1% alert',
              'Sự cố cục bộ. Tiếp theo, khoanh lát cắt nhỏ nhất đang hỏng (một người dùng, route hay container) để thu hẹp nguyên nhân. Nhãn <code>route</code> có chặn giúp thấy nó — thiếu nhãn này, mức 0,3% chìm dưới ngưỡng 1%',
            ),
          ],
          correct: 3,
          explanation: EX(
            'A localized failure on one low-volume endpoint gets diluted in the aggregate error rate: 100% errors on a route carrying 0.3% of traffic reads as 0.3% overall, staying silently beneath a 1% global error alert. Finding the smallest failing slice points straight at the cause — one user suggests bad data, one route suggests that route\'s handler or dependency, one instance suggests a bad container. Tagging HTTP metrics with a bounded route template (never raw URL paths, which explode cardinality) is what makes per-route breakdowns possible.',
            'Một lỗi cục bộ trên endpoint ít lưu lượng sẽ bị pha loãng trong tỉ lệ lỗi tổng: 100% lỗi ở một route chiếm 0,3% lưu lượng chỉ hiện ra là 0,3% toàn cục, lọt êm dưới ngưỡng cảnh báo 1%. Tìm lát cắt nhỏ nhất đang hỏng sẽ trỏ thẳng vào nguyên nhân — một người dùng gợi ý lỗi dữ liệu, một route gợi ý handler hoặc phụ thuộc của route đó, một container gợi ý lỗi riêng máy đó. Gắn nhãn route theo mẫu có chặn (không bao giờ dùng đường dẫn URL thô gây nổ lực lượng) chính là thứ giúp bóc tách được theo từng route.',
          ),
        }),

        mcq({
          prompt: B(
            'A deploy at 14:03 introduces a memory leak. The resulting graph is a step followed by a slow climb, which matches no pattern cleanly. What is the move?',
            'Một lần deploy lúc 14:03 làm lọt vào một chỗ rò bộ nhớ. Đồ thị thu được là một bậc thang rồi tới một đoạn leo chậm, thứ không khớp gọn với khuôn mẫu nào. Nước đi là gì?',
          ),
          options: [
            B(
              'Set aside chart patterns entirely for this incident and debug only from raw logs, because a compound curve means pattern recognition has failed; applying shape heuristics to any mixed graph inevitably leads to confident wrong diagnoses',
              'Bỏ hẳn cách đọc hình dạng đồ thị cho sự cố này và chỉ dò từ log thô, vì đường cong phức hợp nghĩa là phân tích khuôn mẫu đã mất tác dụng; áp các hình dạng mẫu vào đồ thị pha trộn chắc chắn sẽ dẫn tới chẩn đoán sai mà quá tự tin',
            ),
            B(
              'Search for a single runtime bottleneck that creates both shapes simultaneously, because a step followed by a climb is specifically the signature of a config flag changing an allocation pool; finding that flag explains the entire graph at once',
              'Tìm một nút thắt runtime duy nhất đồng thời tạo ra cả hai hình dạng, vì bậc thang kèm đoạn leo là dấu hiệu đặc trưng của một cờ cấu hình đổi bể cấp phát; tìm ra cờ đó sẽ giải thích trọn vẹn cả đồ thị cùng lúc',
            ),
            B(
              'Separate the graph by TIME: read the first few minutes (the 14:03 step) and treat the climb after as a downstream consequence. Compound graphs bury the trigger under louder effects — anchoring on 14:03 points to the deploy diff',
              'Tách đồ thị theo THỜI GIAN: đọc vài phút đầu (bậc thang lúc 14:03) và coi đoạn leo sau là hệ quả kéo theo. Đồ thị phức hợp hay giấu tác nhân gốc sau hiệu ứng ồn hơn — bám mốc 14:03 sẽ trỏ thẳng vào bản diff deploy',
            ),
            B(
              'Split the panel by an app-version info metric so Prometheus draws separate lines per release; that automatically turns every compound incident into two flat lines at different levels, even when no deploy or version change was involved',
              'Tách khung theo chỉ số info mang nhãn phiên bản để Prometheus vẽ các đường riêng theo bản phát hành; cách đó tự động biến mọi sự cố phức hợp thành hai đường phẳng ở hai mức khác nhau ngay cả khi không có deploy hay đổi phiên bản',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Separating a compound graph by time lets you isolate the initial trigger before secondary effects dominate the screen. Here the 14:03 deploy step is the trigger and the slow leak ramp is its ongoing consequence; in other incidents, a trigger sets off an automatic reaction such as an OOM restart loop or retry storm whose visual noise steals attention from the root event. Option D (splitting by version) can help when a deploy is involved, but it does not generalize to compound incidents driven by traffic or orchestrator loops without a version change.',
            'Tách một đồ thị phức hợp theo thời gian giúp bạn cô lập cú kích hoạt ban đầu trước khi các hiệu ứng thứ cấp lấn át màn hình. Ở đây bậc thang lúc 14:03 là tác nhân khởi phát còn đoạn dốc rò bộ nhớ là hệ quả kéo theo; ở các sự cố khác, cú kích hoạt có thể kéo theo phản ứng tự động như vòng lặp khởi động lại do OOM hay bão retry khiến phần ồn ào che mất sự kiện gốc. Lựa chọn D (tách theo phiên bản) có ích khi có deploy liên quan, nhưng không tổng quát được cho các sự cố phức hợp do tải hay vòng lặp điều phối không gắn với thay đổi phiên bản.',
          ),
        }),

        mcq({
          prompt: B(
            'In a local Next.js incident, a rebuild changed a content-hashed file in <code>public/</code> (which Next.js indexes only at server start), leaving a page stuck on its loading screen with 404s for a file on disk. The developer tried restarting the server with <code>pkill -f "next start"</code> and <code>pkill -f "standalone/server.js"</code>, saw no output, started a new server, and the bug still persisted for two sessions because the old process never stopped holding port 3000. What is the most transferable lesson about why the restarts failed?',
            'Trong một sự cố Next.js ở máy cục bộ, lần dựng lại làm đổi tên file có mã băm trong <code>public/</code> (thư mục Next.js chỉ lập chỉ mục lúc khởi động máy chủ), khiến trang kẹt ở màn hình tải với lỗi 404 cho một file có sẵn trên đĩa. Người phát triển đã thử khởi động lại bằng <code>pkill -f "next start"</code> và <code>pkill -f "standalone/server.js"</code>, không thấy báo gì, chạy máy chủ mới, nhưng lỗi vẫn kéo dài hai phiên vì tiến trình cũ chưa từng nhả cổng 3000. Bài học dễ chuyển giao nhất về lý do các lần khởi động lại thất bại là gì?',
          ),
          options: [
            B(
              'Stop servers by PORT (e.g., <code>lsof -ti:3000 | xargs -r kill</code>) or a supervisor/PID file instead of guessing command strings with <code>pkill</code>. Next.js sets <code>process.title</code> to <code>next-server</code>, so <code>pkill -f</code> silently matched nothing while the old server kept serving and the new one failed with <code>EADDRINUSE</code>',
              'Dừng máy chủ theo CỔNG (ví dụ <code>lsof -ti:3000 | xargs -r kill</code>) hoặc qua trình quản lý tiến trình/PID file thay vì đoán chuỗi lệnh với <code>pkill</code>. Next.js đổi <code>process.title</code> thành <code>next-server</code> nên <code>pkill -f</code> trượt trong im lặng, tiến trình cũ tiếp tục phục vụ còn tiến trình mới chết vì <code>EADDRINUSE</code>',
            ),
            B(
              'Disable content-hashed filenames for everything served from directories enumerated at server start, because a changing hash guarantees the running manifest will drift from disk even after a clean process restart',
              'Tắt tên file có mã băm nội dung cho mọi tệp phục vụ từ thư mục được liệt kê lúc khởi động, vì mã băm thay đổi luôn bảo đảm bản kê trong bộ nhớ sẽ lệch khỏi đĩa ngay cả sau khi khởi động lại tiến trình sạch sẽ',
            ),
            B(
              'Add a client-side timeout to the loading screen that triggers a hard browser reload, because a fresh reload forces the running Next.js server to re-scan <code>public/</code> and serve the new hashed bundle without needing a restart',
              'Thêm thời gian chờ phía trình duyệt cho màn hình tải để tự tải lại trang, vì một lượt tải mới buộc máy chủ Next.js đang chạy phải quét lại thư mục <code>public/</code> và trả về gói mới mà không cần khởi động lại tiến trình',
            ),
            B(
              'Ignore local restart failures like this because Docker builds in production copy source and start a fresh container every deploy, meaning silent no-op shutdown commands cannot cause stale-process incidents outside a developer laptop',
              'Bỏ qua các lỗi khởi động lại kiểu này ở máy cục bộ vì Docker trên production luôn chép mã và chạy container mới mỗi lần deploy, nên các lệnh dừng tiến trình trượt trong im lặng không thể gây sự cố tiến trình cũ ngoài máy cá nhân',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Both halves are worth remembering — restart Next.js after changing <code>public/</code>, and never trust name-based <code>pkill</code> without verifying the port is free. Next.js rewrites its own <code>process.title</code> to <code>next-server</code>, so <code>pkill -f "next start"</code> matches nothing and prints no output (and if run with <code>|| true</code> or without checking exit status, looks indistinguishable from success). Targeting the listening port or using a proper process supervisor prevents the silent no-op trap — the same failure class as a green health check that checks nothing.',
            'Cả hai nửa đều đáng nhớ — khởi động lại Next.js sau khi sửa <code>public/</code>, và đừng tin lệnh <code>pkill</code> theo tên mà không kiểm tra cổng đã trống chưa. Chính Next.js ghi đè <code>process.title</code> thành <code>next-server</code>, nên <code>pkill -f "next start"</code> không khớp tiến trình nào và cũng không in gì ra màn hình (nếu đi kèm <code>|| true</code> hoặc không kiểm mã thoát thì trông y hệt thành công). Nhắm theo cổng đang nghe hoặc dùng trình quản lý tiến trình giúp tránh cái bẫy "lệnh chạy êm nhưng không làm gì" — cùng họ lỗi với một phép kiểm xanh nhưng không đo thứ gì.',
          ),
        }),

        mcq({
          prompt: B(
            'An incident write-up records: first 5xx at 14:03 (from metrics), user reported it at 14:07, you looked at 14:12, cause identified at 14:31, mitigated at 14:38. Choose the TWO correct readings of those timestamps. (choose TWO)',
            'Một bản ghi sự cố chép lại: lỗi 5xx đầu tiên lúc 14:03 (lấy từ chỉ số), người dùng báo lúc 14:07, bạn nhìn vào lúc 14:12, xác định nguyên nhân lúc 14:31, giảm thiểu xong lúc 14:38. Chọn HAI cách đọc ĐÚNG các mốc thời gian đó. (chọn HAI)',
          ),
          options: [
            B(
              'The nine minutes from 14:03 to 14:12 measure how long the mitigation took to design, which is the number a runbook improves; a longer runbook shortens it and that is the cheapest change available after any incident',
              'Chín phút từ 14:03 tới 14:12 đo thời gian thiết kế ra phương án giảm thiểu, con số mà một cuốn sổ tay vận hành cải thiện được; sổ tay dài hơn thì rút ngắn nó, và đó là thay đổi rẻ nhất có sau bất kỳ sự cố nào',
            ),
            B(
              'A USER discovered the outage at 14:07 (4 minutes after the first 5xx) before any alert fired, and you did not engage until 14:12 (9 minutes total) — an ALERTING gap that requires fixing monitoring separately from the code bug',
              'Một NGƯỜI DÙNG phát hiện sự cố lúc 14:07 (4 phút sau lỗi 5xx đầu tiên) trước mọi cảnh báo, còn bạn mãi tới 14:12 mới vào xem (tổng 9 phút) — một lỗ hổng CẢNH BÁO cần sửa riêng ở hệ thống giám sát chứ không chỉ sửa mã nguồn',
            ),
            B(
              'The gap from 14:07 to 14:12 is the only one worth optimizing, because the other two are bounded by human attention rather than by tooling; five minutes from report to acknowledgement is the metric an on-call rotation exists to reduce',
              'Khoảng từ 14:07 tới 14:12 là khoảng duy nhất đáng tối ưu, vì hai khoảng kia bị chặn bởi sự chú ý của con người chứ không phải bởi công cụ; năm phút từ lúc được báo tới lúc xác nhận là chỉ số mà một ca trực tồn tại để giảm',
            ),
            B(
              'TIME TO DIAGNOSE is 14:12 to 14:31 (19 minutes) — an OBSERVABILITY gap, and the post-incident question to ask is which single signal or dashboard link would have collapsed it',
              'THỜI GIAN CHẨN ĐOÁN là 14:12 tới 14:31 (19 phút) — một lỗ hổng QUAN TRẮC, và câu hỏi cần đặt ra sau sự cố là tín hiệu hay đường dẫn bảng theo dõi nào lẽ ra đã rút ngắn nó xuống chỉ còn vài phút',
            ),
          ],
          correct: [1, 3],
          explanation: EX(
            'Most write-ups record only the cause, which means they improve the code and never the ability to SEE — so over a year you get a codebase with fewer bugs and no better instrumentation, and the next NEW bug takes just as long. And "blameless" is about accuracy rather than politeness: "I forgot to add <code>-f</code> to the docker build command" is true and explains nothing, and it guarantees the only action item is "be more careful", which has never worked for anyone. The version that names a MISSING CHECK can be built.',
            'Phần lớn bản ghi sự cố chỉ chép lại NGUYÊN NHÂN, nghĩa là chúng cải thiện phần MÃ mà không bao giờ cải thiện khả năng NHÌN — nên sau một năm bạn có một kho mã ít bug hơn và không hề đo đạc tốt hơn, và cái bug MỚI tiếp theo vẫn tốn đúng chừng ấy thời gian. Còn "không đổ lỗi" là chuyện CHÍNH XÁC chứ không phải chuyện lịch sự: "tôi quên thêm <code>-f</code> vào lệnh docker build" là đúng và chẳng giải thích gì, và nó bảo đảm rằng hạng mục hành động duy nhất sẽ là "cẩn thận hơn", thứ chưa từng hiệu quả với ai. Bản viết gọi tên một PHÉP KIỂM CÒN THIẾU thì dựng được thành công cụ.',
          ),
        }),
        // ── Chương 12 — tổng kết ─────────────────────────────────────────
        mcq({
          prompt: B(
            'Week one of the recommended plan is: the HTTP middleware plus <code>collectDefaultMetrics</code>, histogram buckets, an external uptime check, and ONE alert. Which two details in that list are the ones most often skipped, and what does skipping each cost?',
            'Tuần đầu tiên của kế hoạch được khuyến nghị gồm: middleware HTTP cộng <code>collectDefaultMetrics</code>, các ô của histogram, một phép kiểm sống-chết từ bên ngoài, và MỘT cảnh báo. Hai chi tiết nào trong danh sách ấy hay bị bỏ qua nhất, và bỏ mỗi cái tốn gì?',
          ),
          options: [
            B(
              'The external check and the alert. Skipping the check leaves you blind to the network layers below your process, and skipping the alert turns the check into a dashboard nobody opens; both are cheap and usually get postponed to month two',
              'Phép kiểm bên ngoài và cảnh báo. Bỏ phép kiểm là để mù trước các tầng mạng dưới tiến trình của bạn, còn bỏ cảnh báo khiến phép kiểm chỉ là bảng theo dõi không ai mở; cả hai đều rẻ nhưng hay bị đẩy sang tháng thứ hai',
            ),
            B(
              'Sizing histogram buckets from YOUR latency data instead of defaults, and labeling routes with <code>req.baseUrl + req.route.path</code> (plus an <code>"unmatched"</code> fallback) instead of raw <code>req.path</code> — avoiding skewed quantiles and unbounded series',
              'Chọn các ô histogram từ dữ liệu độ trễ CỦA BẠN thay vì mặc định, và gắn nhãn route bằng <code>req.baseUrl + req.route.path</code> (kèm giá trị dự phòng <code>"unmatched"</code>) thay vì <code>req.path</code> thô — tránh méo phân vị và nổ chuỗi',
            ),
            B(
              'Binding <code>/metrics</code> to the internal network and setting a scrape timeout below the scrape interval. Skipping the first leaks an internal inventory; skipping the second lets slow scrapes overlap and stall every metric at once',
              'Buộc <code>/metrics</code> vào mạng nội bộ và đặt thời gian chờ lấy mẫu nhỏ hơn chu kỳ lấy mẫu. Bỏ cái đầu là lộ bản kiểm kê nội bộ; bỏ cái sau khiến các lượt lấy mẫu chậm chồng lên nhau làm mọi chỉ số cùng bị cũ',
            ),
            B(
              'Adding two business counters alongside HTTP metrics. Skipping them means every chart measures system health rather than user outcomes, so a broken login URL leaves every infrastructure panel green while users cannot sign in',
              'Thêm hai bộ đếm nghiệp vụ bên cạnh chỉ số HTTP. Bỏ chúng nghĩa là mọi đồ thị chỉ đo sức khoẻ hệ thống mà không đo kết quả người dùng, nên một URL đăng nhập gãy khiến mọi bảng hạ tầng đều xanh trong khi khách không vào được',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Both items in the correct answer fail silently with no error message attached. Default histogram buckets are generic and can severely skew linear interpolation for p95/p99 whenever your real latencies fall inside a wide bucket. For the route label in Express, raw <code>req.path</code> lets arbitrary 404 probes or IDs create permanent cardinality explosion in Prometheus; using <code>req.route ? req.baseUrl + req.route.path : "unmatched"</code> handles both mounted sub-routers (preserving <code>baseUrl</code>) and unmatched 404 requests safely. You can choose buckets from real data because day-one request logs already record durations.',
            'Cả hai chi tiết trong đáp án đều hỏng trong im lặng mà không báo lỗi. Bộ ô histogram mặc định mang tính chung chung và có thể làm lệch mạnh phép nội suy p95/p99 khi độ trễ thực của bạn rơi vào khoảng ô quá rộng. Với nhãn route trong Express, dùng <code>req.path</code> thô cho phép bất kỳ ai gọi URL 404 hoặc ID ngẫu nhiên làm nổ lực lượng chuỗi trong Prometheus; dùng <code>req.route ? req.baseUrl + req.route.path : "unmatched"</code> vừa giữ đủ tiền tố <code>baseUrl</code> của router lồng nhau vừa chặn an toàn các request 404 không khớp route. Bạn chọn được bộ ô từ dữ liệu thật nhờ log request của ngày đầu đã ghi sẵn thời lượng.',
          ),
        }),

        mcq({
          prompt: B(
            'You have a 6 GB VPS already running Postgres, Redis, the backend, the frontend, a TTS container, coturn and nginx. Someone proposes self-hosting the error tracker and the log store on it to avoid vendor bills. What is the objection?',
            'Bạn có một VPS 6 GB đang chạy sẵn Postgres, Redis, backend, frontend, một container TTS, coturn và nginx. Có người đề nghị tự dựng bộ theo dõi lỗi và kho log ngay trên đó để né hoá đơn của nhà cung cấp. Phản đối là gì?',
          ),
          options: [
            B(
              'That hosted free tiers already cover unlimited log and error retention, so the avoided vendor bill is guaranteed to stay zero regardless of traffic growth and RAM usage is the only trade-off worth considering',
              'Rằng các gói miễn phí của nhà cung cấp đã phủ trọn việc lưu log và lỗi không giới hạn, nên hoá đơn né được chắc chắn mãi bằng 0 bất kể lưu lượng tăng thế nào và chỉ còn phần RAM là đáng cân nhắc',
            ),
            B(
              'That a self-hosted stack mainly adds extra backups and schema migrations, while RAM and disk on a 6 GB VPS already running seven services are still comfortably sufficient for an error tracker and log store',
              'Rằng hệ thống tự dựng chủ yếu chỉ thêm việc sao lưu và chạy migration, còn phần RAM và dung lượng đĩa trên một VPS 6 GB đang gánh bảy dịch vụ vẫn thừa sức chạy thêm bộ theo dõi lỗi lẫn kho log',
            ),
            B(
              'That the error tracker\'s ingest path directly shares the backend\'s Node.js event loop because both containers sit on the same VPS, coupling error-burst ingestion straight to HTTP request latency',
              'Rằng đường nạp dữ liệu của bộ theo dõi lỗi dùng chung trực tiếp vòng lặp sự kiện Node.js với backend vì cả hai container nằm trên cùng một VPS, ghép thẳng bão lỗi vào độ trễ request HTTP',
            ),
            B(
              'Shared fate and resource contention: running monitoring on the same tight 6 GB host means a disk-full, OOM, or host crash knocks out your tracker and log store right when you need them; self-host only on separate hardware',
              'Chung điểm chết và tranh tài nguyên: chạy giám sát trên chính VPS 6 GB chật chội khiến đầy đĩa, OOM hay sập máy hạ gục luôn bộ theo dõi lỗi và kho log đúng lúc cần nhất; chỉ nên tự dựng trên phần cứng riêng',
            ),
          ],
          correct: 3,
          explanation: EX(
            'Running observability on the same machine it observes creates a shared failure domain: when an incident spikes error logs, fills the disk, or triggers OOM kills on an already crowded 6 GB VPS (seven services running), the monitoring tools compete for memory and disk and often go down right alongside the app. Self-hosted stacks also vary widely in footprint (from lightweight tools like GlitchTip or Loki up to full Sentry clusters requiring 16+ GB RAM), but regardless of tool choice, monitoring should live on independent infrastructure unless data residency or high volume justifies dedicated separate hardware. That is the same reason external uptime probes run outside the VPS.',
            'Chạy hệ thống quan trắc ngay trên cái máy nó đang giám sát tạo ra điểm chết chung: khi sự cố làm bão log lỗi, đầy đĩa hoặc gây OOM trên chiếc VPS 6 GB vốn đã gánh bảy dịch vụ, công cụ giám sát vừa tranh RAM/đĩa vừa dễ chết cùng lúc với ứng dụng. Chi phí tài nguyên của công cụ tự dựng cũng rất khác nhau (từ bộ gọn như GlitchTip hay Loki cho tới cụm Sentry đầy đủ cần từ 16 GB RAM trở lên), nhưng dù chọn công cụ nào thì hệ giám sát vẫn nên nằm trên hạ tầng độc lập trừ khi quy định dữ liệu hoặc lưu lượng lớn đòi hỏi dựng riêng trên máy khác. Đó cũng là lý do phép kiểm sống-chết chạy từ hạ tầng bên ngoài VPS.',
          ),
        }),

        mcq({
          prompt: B(
            'The recommended ordering is: fix four defects in hour one, see one request end to end on day one, metrics and one alert in week one, ship the logs and pick an SLO in month one. What property does that ordering deliberately have?',
            'Thứ tự được khuyến nghị là: sửa bốn khiếm khuyết trong giờ đầu, nhìn được một request từ đầu tới cuối trong ngày đầu, chỉ số và một cảnh báo trong tuần đầu, đẩy log ra ngoài và chọn một SLO trong tháng đầu. Thứ tự ấy có chủ ý mang thuộc tính gì?',
          ),
          options: [
            B(
              'EACH STAGE IS USEFUL ALONE: even if you stop after week two, you are still far better off than not starting — unlike building collectors, tracing, and dashboards first with no correlated answers yet',
              'MỖI GIAI ĐOẠN TỰ NÓ ĐÃ CÓ ÍCH: dù dừng lại ở tuần thứ hai, bạn vẫn ở trạng thái tốt hơn nhiều so với chưa làm gì — trái ngược với kiểu dựng bộ thu gom, trace và bảng theo dõi trước nhưng chưa nối ra câu trả lời nào',
            ),
            B(
              'It front-loads the cheapest items so cloud bills stay evenly spread across quarters, making observability easy to schedule next to features; the ordering is purely a budgeting technique rather than an engineering choice',
              'Nó dồn các hạng mục rẻ nhất lên trước để chi phí hạ tầng trải đều theo quý, giúp công việc quan trắc dễ xếp lịch cạnh tính năng; thứ tự này thuần tuý là mẹo chia ngân sách chứ không phải lựa chọn kỹ thuật',
            ),
            B(
              'It mirrors the textbook chapter sequence so each milestone maps one-to-one to a single chapter; keeping that pedagogical alignment is the main reason teams can execute the plan without writing a separate runbook',
              'Nó chép đúng thứ tự chương sách để mỗi cột mốc tương ứng một-một với một chương duy nhất; giữ đúng mạch sư phạm đó là lý do chính giúp nhóm thực thi kế hoạch mà không cần viết thêm sổ tay vận hành riêng',
            ),
            B(
              'It strictly defers every stage until prior data exists, so no later step could even be started out of order; the schedule is forced mechanically by hard technical dependencies rather than chosen for incremental value',
              'Nó hoãn chặt mọi giai đoạn cho tới khi có dữ liệu của bước trước, khiến không bước nào phía sau bắt đầu sớm hơn được; lịch trình này bị ép máy móc bởi phụ thuộc kỹ thuật cứng chứ không phải chọn theo giá trị tăng dần',
            ),
          ],
          correct: 0,
          explanation: EX(
            'Option D is true of one specific step — you cannot choose histogram buckets before you have a day of durations in the logs — and it is not the property being described. The stronger claim is about abandonment, which is the realistic failure mode for observability work: it competes with features and loses, so the ordering has to make a partial result valuable. Note that the four hour-one items are not features at all; they are bugs with names and line numbers.',
            'Lựa chọn D đúng với một bước cụ thể — bạn không chọn được các ô của histogram trước khi có một ngày dữ liệu thời lượng trong log — và nó không phải cái thuộc tính đang được mô tả. Khẳng định mạnh hơn nói về việc BỎ DỞ, kiểu hỏng thực tế của công việc quan trắc: nó cạnh tranh với việc làm tính năng và thua, nên thứ tự phải làm cho một kết quả DỞ DANG vẫn có giá trị. Để ý rằng bốn hạng mục của giờ đầu tiên hoàn toàn không phải tính năng; chúng là những cái bug có tên và có số dòng.',
          ),
        }),

        mcq({
          prompt: B(
            'A team adopts OpenTelemetry tracing for HTTP and database spans while leaving their application logs without request or trace IDs (no SDK log-injection instrumentation enabled). What do they end up with?',
            'Một nhóm áp dụng OpenTelemetry tracing cho các span HTTP và cơ sở dữ liệu nhưng vẫn để các dòng log ứng dụng không có request ID hay trace ID (không bật instrumentation chèn ID tự động vào log). Cuối cùng họ nhận được gì?',
          ),
          options: [
            B(
              'A duplicated correlation mechanism, because the tracing SDK generates a trace ID per request and logs automatically receive a conflicting second ID; reconciling the two IDs takes more work than skipping tracing altogether',
              'Một cơ chế nối ngữ cảnh bị trùng lặp, vì SDK tracing sinh trace ID cho mỗi request còn log tự động nhận một ID thứ hai xung đột với nó; hoà giải hai ID này tốn công hơn hẳn việc bỏ luôn tracing',
            ),
            B(
              'A complete debugging workflow with a gap only at async job queues, because auto-instrumentation covers HTTP and SQL spans while only background jobs that outlive a request need log IDs to diagnose what went wrong',
              'Một quy trình gỡ lỗi trọn vẹn chỉ hổng đúng ở ranh giới hàng đợi bất đồng bộ, vì đo tự động đã phủ HTTP và SQL còn chỉ những tác vụ nền sống lâu hơn request mới cần ID trong log để tìm ra chuyện gì xảy ra',
            ),
            B(
              'A waterfall with no explanation attached: a trace shows WHICH span was slow, not what your code did inside it, and without a trace or request ID in logs no query can pull up matching lines',
              'Biểu đồ thác thiếu lời giải thích: trace chỉ cho biết span NÀO chậm chứ không nói mã làm gì bên trong, và thiếu trace ID hay request ID trong log thì không truy vấn nào kéo ra được dòng khớp',
            ),
            B(
              'A pricier but functionally equivalent setup, since trace spans already record every structured business attribute and error detail that logs hold; putting IDs in text logs is purely a personal preference for grep users',
              'Một hệ thống đắt hơn nhưng tương đương về chức năng, vì các span của trace vốn đã lưu đủ mọi thuộc tính nghiệp vụ và chi tiết lỗi mà log có; đưa ID vào log văn bản chỉ là sở thích cá nhân của người quen dùng grep',
            ),
          ],
          correct: 2,
          explanation: EX(
            'You need all three pillars working together: metrics tell you something is wrong and how often, traces tell you WHERE time was spent, and logs tell you WHY. Note that OpenTelemetry does offer logger instrumentation (for pino, winston, bunyan, etc.) that injects <code>trace_id</code> and <code>span_id</code> automatically — if you skip both manual request IDs and that log-injection hook, you end up with traces that cannot jump to logs. Option B is also worth clarifying: async queue boundaries in tracing use a span LINK rather than a parent-child span because the job is triggered by, not contained inside, the HTTP request.',
            'Bạn cần cả ba trụ cột nối với nhau: chỉ số báo có gì sai và tần suất bao nhiêu, trace chỉ rõ chậm Ở ĐÂU, còn log giải thích VÌ SAO. Lưu ý rằng OpenTelemetry có sẵn bộ instrumentation cho logger (như pino, winston, bunyan) để tự động chèn <code>trace_id</code> và <code>span_id</code> — nếu bạn bỏ qua cả request ID thủ công lẫn phần chèn ID của SDK đó, bạn sẽ có những trace không tìm được log tương ứng. Về lựa chọn B: ranh giới hàng đợi bất đồng bộ trong tracing được nối bằng span LINK chứ không phải quan hệ cha-con, vì tác vụ nền được kích hoạt bởi request chứ không nằm bên trong vòng đời request.',
          ),
        }),

        mcq({
          prompt: B(
            'Four quick fixes — pointing container liveness checks away from the database, forwarding nginx\'s <code>$request_id</code>, logging that ID automatically, and setting Docker log-rotation limits — take under two hours total. A colleague frames this as "quality versus speed" and defers it until after the current feature. What is the more accurate framing, and why does the "quality" framing fail?',
            'Bốn việc sửa nhanh — tách liveness check của container khỏi cơ sở dữ liệu, chuyển tiếp <code>$request_id</code> từ nginx, tự động ghi ID đó vào log, và đặt giới hạn xoay vòng log Docker — cộng lại tốn chưa tới hai tiếng. Một đồng nghiệp gọi đây là "chất lượng đối lại tốc độ" rồi đẩy ra sau tính năng đang làm. Cách nhìn CHÍNH XÁC hơn là gì, và vì sao cách đóng khung "chất lượng" lại hỏng?',
          ),
          options: [
            B(
              'They are concrete operational bugs and incident-response speedups, not optional polish. Calling them "quality vs. speed" makes them lose to features indefinitely until an outage forces hurried, partial fixes under pressure',
              'Đây là các lỗi vận hành cụ thể và cách rút ngắn xử lý sự cố, không phải trau chuốt tuỳ chọn. Gọi là "chất lượng đổi tốc độ" khiến chúng mãi xếp sau tính năng cho đến khi sự cố nổ ra mới phải vá vội dưới áp lực',
            ),
            B(
              'They are pure financial risk transfer: two hours upfront lowers the expected probability of future outages, so the decision should be resolved solely through an insurance expected-value formula rather than engineering triage',
              'Đây thuần tuý là bài toán chuyển giao rủi ro tài chính: bỏ hai giờ lúc này để giảm xác suất kỳ vọng của sự cố tương lai, nên quyết định chỉ cần giải bằng công thức kỳ vọng bảo hiểm thay vì đánh giá kỹ thuật',
            ),
            B(
              'They are strict technical prerequisites for every later observability stage, so deferring them blocks deploying Prometheus metrics or external uptime checks; the quality framing fails because it treats a hard build dependency as optional',
              'Chúng là điều kiện kỹ thuật bắt buộc cho mọi giai đoạn quan trắc sau đó, nên trì hoãn chúng sẽ chặn luôn việc dựng chỉ số Prometheus hay phép kiểm sống-chết ngoài; cách gọi "chất lượng" sai vì coi phụ thuộc cứng như tuỳ chọn',
            ),
            B(
              'They are trivial one-line config tweaks whose total effort equals a short coffee break rather than a scheduled task, so the quality framing fails simply because the work is too tiny to track on a sprint board',
              'Chúng chỉ là vài dòng cấu hình vụn vặt tốn công ngang một cữ nghỉ giải lao chứ không phải đầu việc cần lên lịch, nên cách gọi "chất lượng" sai đơn giản vì khối lượng quá bé không đáng đưa vào bảng công việc',
            ),
          ],
          correct: 0,
          explanation: EX(
            'None of those four items is speculative polish — each removes a concrete failure mode or slashes debugging time: pointing Compose healthchecks at <code>/health/live</code> stops brief database hiccups from triggering container restart loops; forwarding nginx\'s <code>$request_id</code> and reading request context in your shared logger turns multi-step log archaeology into one query; and setting <code>max-size</code>/<code>max-file</code> keeps container logs from filling the host disk. Framing concrete operational fixes as "quality vs. speed" almost always pushes them behind feature deadlines until a real incident forces rushed work on only the single piece that just broke.',
            'Không mục nào trong bốn việc đó là tô vẽ lý thuyết — mỗi mục gỡ một kiểu hỏng cụ thể hoặc rút mạnh thời gian điều tra: trỏ healthcheck Compose vào <code>/health/live</code> ngăn một cú khựng ngắn của DB làm container khởi động lại liên tục; chuyển tiếp <code>$request_id</code> từ nginx và tự đọc ngữ cảnh request trong logger dùng chung biến việc lục log nhiều bước thành một truy vấn; còn đặt <code>max-size</code>/<code>max-file</code> ngăn log container làm đầy đĩa máy chủ. Đóng khung những lỗi vận hành cụ thể thành "chất lượng đổi tốc độ" gần như luôn khiến chúng xếp sau tính năng mới cho tới khi sự cố nổ ra mới phải vá vội đúng chỗ vừa gãy.',
          ),
        }),

        mcq({
          prompt: B(
            'Month one is the log pipeline. Which pair of configuration decisions is right, and what does each one prevent?',
            'Tháng đầu tiên là đường ống log. Cặp quyết định cấu hình nào là ĐÚNG, và mỗi cái ngăn được điều gì?',
          ),
          options: [
            B(
              'Filter to the backend container at ingest and promote <code>msg</code> to a label. The first keeps ingest volume tied only to your app code; the second turns searching for a specific log event into a fast index lookup rather than a scan',
              'Lọc riêng container backend ngay lúc nạp và nâng <code>msg</code> lên thành nhãn. Cái đầu giữ lượng dữ liệu nạp chỉ gắn với mã ứng dụng của bạn; cái sau biến việc tìm một sự kiện log cụ thể thành phép tra chỉ mục nhanh thay vì quét',
            ),
            B(
              'Ship EVERY container and filter at query time, and never promote <code>msg</code> to a label — catching nginx 502s that never reach the backend while avoiding a stream-cardinality explosion',
              'Đẩy log MỌI container rồi lọc lúc truy vấn, và không nâng <code>msg</code> thành nhãn — bắt được lỗi nginx 502 chưa từng tới backend đồng thời tránh bùng nổ số lượng luồng log',
            ),
            B(
              'Ship every container while promoting both <code>level</code> and <code>msg</code> to labels so error-rate graphs work without parsing; cardinality stays small because only distinct messages that appear at error level create new streams',
              'Đẩy mọi container nhưng nâng cả <code>level</code> lẫn <code>msg</code> thành nhãn để vẽ đồ thị tỉ lệ lỗi không cần phân giải; lực lượng vẫn nhỏ vì chỉ những thông điệp riêng biệt xuất hiện ở mức error mới tạo luồng mới',
            ),
            B(
              'Filter at ingest and shrink local log rotation at the same time so disk usage and cloud retention stay aligned; label promotion is purely a billing question that only matters once you exceed a log store\'s free-tier quota',
              'Lọc ngay lúc nạp và thu hẹp xoay vòng log cục bộ cùng lúc để dung lượng đĩa và thời hạn lưu khớp nhau; chuyện nâng nhãn thuần tuý là vấn đề chi phí chỉ đáng lo sau khi vượt hạn mức gói miễn phí của kho log',
            ),
          ],
          correct: 1,
          explanation: EX(
            'Ingest-time filtering fails silently: everything you do collect arrives cleanly, so you only discover the gap during an outage when nginx returned 502 and the backend never saw the request — filtering at query time costs a re-run, whereas dropping logs at ingest loses the evidence permanently. Likewise, promoting high-cardinality fields like <code>msg</code> to labels multiplies streams across every container and label combination, quickly hitting active-stream limits (for example, Grafana Loki\'s default <code>max_global_streams_per_user</code> is 5,000, and hosted tiers enforce strict stream caps too). Keep labels low-cardinality (container, service, level) and filter <code>msg</code> with LogQL line filters or JSON parsing at query time. Tighten local Docker <code>max-size</code> only after remote shipping is confirmed working.',
            'Lọc ngay lúc nạp hỏng trong im lặng: mọi thứ có thu đều tới nơi đầy đủ nên bạn chỉ nhận ra điểm mù giữa sự cố khi nginx trả 502 còn backend chưa từng nhận request — lọc sai lúc truy vấn chỉ tốn chạy lại, còn bỏ log lúc nạp là mất vĩnh viễn bằng chứng. Tương tự, nâng trường có lực lượng lớn như <code>msg</code> lên thành nhãn sẽ nhân bội số luồng theo từng tổ hợp container và nhãn, nhanh chóng vượt trần luồng hoạt động (ví dụ mặc định <code>max_global_streams_per_user</code> của Grafana Loki là 5.000, còn các gói hosted cũng có hạn mức chặt). Hãy giữ nhãn có lực lượng nhỏ (container, service, level) và lọc <code>msg</code> bằng bộ lọc dòng hoặc phân giải JSON lúc truy vấn. Chỉ siết <code>max-size</code> cục bộ của Docker sau khi chắc chắn đã đẩy log ra ngoài ổn định.',
          ),
        }),

        mcq({
          prompt: B(
            'You are a one-person project. Your realistic response time to a night-time outage is "next morning" (about 8 hours). How does that response time constrain the monthly SLO you can honestly commit to?',
            'Bạn duy trì một dự án một người. Thời gian phản hồi thực tế của bạn với một cú sập ban đêm là "sáng hôm sau" (khoảng 8 giờ). Thời gian phản hồi ấy ràng buộc thế nào tới mức SLO hằng tháng bạn có thể cam kết trung thực?',
          ),
          options: [
            B(
              '99.9% is still realistic, because an SLO measures the service rather than the responder: most overnight failures self-heal within minutes, so an 8-hour human sleep window rarely impacts the monthly error budget',
              '99,9% vẫn thực tế, vì SLO đo dịch vụ chứ không đo người trực: phần lớn sự cố ban đêm tự hồi phục trong vài phút, nên khoảng ngủ 8 giờ của con người hiếm khi làm ảnh hưởng tới ngân sách lỗi hằng tháng',
            ),
            B(
              '99.99% is achievable as long as your critical alerts fire within a minute, because the monthly error budget is determined by automated detection speed rather than how long it takes a human to wake up and mitigate',
              '99,99% vẫn đạt được miễn là các cảnh báo quan trọng kêu trong vòng một phút, vì ngân sách lỗi hằng tháng phụ thuộc vào tốc độ phát hiện tự động chứ không phụ thuộc vào thời gian con người thức dậy xử lý',
            ),
            B(
              'Arithmetic sets a hard ceiling: one 8-hour (480-min) outage exceeds the 30-day budget of 99.9% (43m), 99.5% (3.6h), and 99% (7.2h). Wire real wake-up paging or auto-recovery, or lower/scope the SLO honestly instead of silent Slack',
              'Số học đặt trần cứng: một cú sập 8 giờ (480 phút) đã vượt cả ngân sách 30 ngày của 99,9% (43 phút), 99,5% (3,6 giờ) và 99% (7,2 giờ). Hãy nối gọi trực thật hoặc tự phục hồi, hoặc hạ/giới hạn giờ SLO thay vì đẩy Slack im lặng',
            ),
            B(
              '99.5% (3.6 hours/month) is the exact tier designed for a solo maintainer who responds next morning, because 3.6 hours comfortably absorbs one overnight delay while leaving margin for daytime deploys without night paging',
              '99,5% (3,6 giờ/tháng) là bậc khớp vừa vặn cho một người duy trì phản hồi sáng hôm sau, vì 3,6 giờ đủ chứa thoải mái một lần trễ qua đêm mà vẫn còn dư cho các lần deploy ban ngày mà không cần gọi trực đêm',
            ),
          ],
          correct: 2,
          explanation: EX(
            'Over a 30-day month (43,200 minutes), the total error budgets are: 99.99% = 4.3 minutes, 99.9% = 43.2 minutes, 99.5% = 216 minutes (3.6 hours), and 99% = 432 minutes (7.2 hours). A single unrecovered 8-hour (480-minute) overnight outage breaks EVERY one of those tiers — which is why Options A, B, and D all fail basic arithmetic. If you want a high 24/7 SLO on a solo project, you need automated self-healing/failover or real paging that breaks through Do Not Disturb; otherwise, state your realistic response hours plainly and set a matching SLO (or business-hours SLO). Routing critical alerts to Slack overnight creates the illusion of paging when a message written at 02:14 is not read until 09:30.',
            'Trên một tháng 30 ngày (43.200 phút), tổng ngân sách lỗi lần lượt là: 99,99% = 4,3 phút, 99,9% = 43,2 phút, 99,5% = 216 phút (3,6 giờ) và 99% = 432 phút (7,2 giờ). Chỉ một cú sập kéo dài 8 giờ (480 phút) qua đêm đã phá vỡ TẤT CẢ các bậc đó — đó là lý do các lựa chọn A, B và D đều sai số học cơ bản. Nếu muốn giữ SLO 24/7 cao trên dự án một người, bạn cần cơ chế tự phục hồi/failover tự động hoặc hệ thống gọi trực xuyên qua chế độ Không Làm Phiền; nếu không, hãy nói thẳng khung giờ phản hồi thực tế và chọn SLO tương xứng (hoặc chỉ tính trong giờ hoạt động). Đẩy cảnh báo khẩn vào Slack ban đêm chỉ tạo ảo giác "có trực" khi tin nhắn gửi lúc 02:14 tới 09:30 mới được đọc.',
          ),
        }),

        // ── 2 câu lập trình ─────────────────────────────────────────────
        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q31 — Error budget, burn rate, and a claim from the lesson you should check (chapter 9).</b> <code>PHUT</code> is a 120-minute timeline of <code>{ total, errors }</code>: a 0.1% baseline for thirty minutes, a 3% incident from minute 30 to 59, and clean traffic from minute 60. The SLO is 99.9%. Implement four functions.</p>' +
            '<ul>' +
            '<li><code>nganSach(slo, ngay)</code> — the budget as a fraction of requests and as MINUTES over the window, rounded to one decimal.</li>' +
            '<li><code>tyLeLoi(rows, tu, den)</code> — the error ratio over an inclusive minute range, clamped at the start of the array.</li>' +
            '<li><code>heSoDot(rows, m, cuaSoPhut, slo)</code> — the burn rate over the trailing window ending at minute <code>m</code>: the error ratio divided by the budget fraction. A burn rate of 1 spends the budget exactly evenly over the window; 1000 spends it in 43 minutes.</li>' +
            '<li><code>danhGia(rows, slo, nguong)</code> — at every minute, evaluate the 60-minute burn rate and the 5-minute burn rate, and report both the LONG-WINDOW-ONLY rule and the rule that requires BOTH. Return the first and last minute each rule holds.</li>' +
            '</ul>' +
            '<p><b>Read the two ranges against each other before you accept a claim you will meet in many blog posts:</b> that the short window is what prevents a late alert. An <code>AND</code> of two conditions cannot become true before the later of them does — so compute it, and let the two ranges tell you what the short window actually buys.</p>' +
            '<p>Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 31 — Ngân sách lỗi, hệ số đốt, và một khẳng định phổ biến mà bạn nên kiểm lại (chương 9).</b> <code>PHUT</code> là một dòng thời gian 120 phút gồm <code>{ total, errors }</code>: nền 0,1% trong ba mươi phút, một sự cố 3% từ phút 30 tới 59, và lưu lượng sạch từ phút 60. SLO là 99,9%. Hãy cài đặt bốn hàm.</p>' +
            '<ul>' +
            '<li><code>nganSach(slo, ngay)</code> — ngân sách dưới dạng một phân số của số request và dưới dạng SỐ PHÚT trên cả cửa sổ, làm tròn một chữ số thập phân.</li>' +
            '<li><code>tyLeLoi(rows, tu, den)</code> — tỉ lệ lỗi trên một khoảng phút bao gồm hai đầu, kẹp lại ở đầu mảng.</li>' +
            '<li><code>heSoDot(rows, m, cuaSoPhut, slo)</code> — hệ số đốt trên cửa sổ lùi kết thúc ở phút <code>m</code>: tỉ lệ lỗi chia cho phân số ngân sách. Hệ số đốt bằng 1 nghĩa là tiêu ngân sách đều tăm tắp trên cả cửa sổ; bằng 1000 là tiêu hết trong 43 phút.</li>' +
            '<li><code>danhGia(rows, slo, nguong)</code> — ở mỗi phút, tính hệ số đốt cửa sổ 60 phút và cửa sổ 5 phút, rồi báo cả luật CHỈ-DÙNG-CỬA-SỔ-DÀI lẫn luật đòi CẢ HAI. Trả về phút đầu tiên và phút cuối cùng mà mỗi luật còn đúng.</li>' +
            '</ul>' +
            '<p><b>Hãy đọc hai khoảng đó đối chiếu nhau TRƯỚC khi chấp nhận một khẳng định gặp trong nhiều bài blog:</b> rằng cửa sổ ngắn là thứ ngăn cảnh báo tới muộn. Một phép <code>VÀ</code> của hai điều kiện thì không thể đúng trước khi cái đúng-muộn-hơn đúng — nên hãy TÍNH nó ra, và để hai cái khoảng tự nói cho bạn biết cửa sổ ngắn thật sự mua được gì.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const SLO = 0.999;                 // 99,9% trong cửa sổ 30 ngày\n' +
            'const PHUT = [];                   // 120 phút: {total, errors}\n' +
            'for (let m = 0; m < 120; m++) {\n' +
            '  if (m < 30)      PHUT.push({ m, total: 6000, errors: 6 });     // nền 0,1%\n' +
            '  else if (m < 60) PHUT.push({ m, total: 6000, errors: 180 });   // sự cố 3%\n' +
            '  else             PHUT.push({ m, total: 6000, errors: 0 });     // đã sửa\n' +
            '}\n' +
            'const NGUONG = 14.4;\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const ns = nganSach(SLO);\n' +
            'console.log(\'ngan sach: \' + (ns.phanSo * 100).toFixed(1) + \'% request = \' + ns.phut + \' phut / 30 ngay\');\n' +
            'const d = danhGia(PHUT, SLO, NGUONG);\n' +
            'console.log(\'phut | he so dot 60p | he so dot 5p | chi-60p | ca-hai\');\n' +
            'for (const m of [0, 29, 30, 34, 40, 50, 54, 55, 59, 60, 61, 64, 65, 90, 119]) {\n' +
            '  const x = d.kq[m];\n' +
            '  console.log(String(x.m).padStart(4) + \' | \' + x.dai.toFixed(2).padStart(13) + \' | \' + x.ngan.toFixed(2).padStart(12) +\n' +
            '    \' | \' + (x.chiDai ? \'BAN  \' : \'.    \').padStart(7) + \' | \' + (x.ca ? \'BAN\' : \'.\'));\n' +
            '}\n' +
            'console.log(\'chi 60p : ban tu phut \' + d.batDauChiDai + \' den phut \' + d.ketThucChiDai);\n' +
            'console.log(\'ca hai  : ban tu phut \' + d.batDauCa + \' den phut \' + d.ketThucCa);\n' +
            'console.log(\'ngan sach da tieu trong 120 phut nay = \' + daTieu(PHUT, SLO) + \' phut\');\n',
          expectedOutput:
            'ngan sach: 0.1% request = 43.2 phut / 30 ngay\n' +
            'phut | he so dot 60p | he so dot 5p | chi-60p | ca-hai\n' +
            '   0 |          1.00 |         1.00 |   .     | .\n' +
            '  29 |          1.00 |         1.00 |   .     | .\n' +
            '  30 |          1.94 |         6.80 |   .     | .\n' +
            '  34 |          5.14 |        30.00 |   .     | .\n' +
            '  40 |          8.78 |        30.00 |   .     | .\n' +
            '  50 |         12.94 |        30.00 |   .     | .\n' +
            '  54 |         14.18 |        30.00 |   .     | .\n' +
            '  55 |         14.46 |        30.00 |   BAN   | BAN\n' +
            '  59 |         15.50 |        30.00 |   BAN   | BAN\n' +
            '  60 |         15.48 |        24.00 |   BAN   | BAN\n' +
            '  61 |         15.47 |        18.00 |   BAN   | BAN\n' +
            '  64 |         15.42 |         0.00 |   BAN   | .\n' +
            '  65 |         15.40 |         0.00 |   BAN   | .\n' +
            '  90 |         14.50 |         0.00 |   BAN   | .\n' +
            ' 119 |          0.00 |         0.00 |   .     | .\n' +
            'chi 60p : ban tu phut 55 den phut 90\n' +
            'ca hai  : ban tu phut 55 den phut 61\n' +
            'ngan sach da tieu trong 120 phut nay = 0.93 phut\n',
          sampleSolution:
            'function nganSach(slo, ngay = 30) {\n' +
            '  const phanTram = 1 - slo;\n' +
            '  return { phanSo: phanTram, phut: Math.round(ngay * 24 * 60 * phanTram * 10) / 10 };\n' +
            '}\n' +
            '\n' +
            'function tyLeLoi(rows, tu, den) {\n' +
            '  let t = 0, e = 0;\n' +
            '  for (let i = Math.max(0, tu); i <= den && i < rows.length; i++) { t += rows[i].total; e += rows[i].errors; }\n' +
            '  return t === 0 ? 0 : e / t;\n' +
            '}\n' +
            '\n' +
            'function heSoDot(rows, m, cuaSoPhut, slo) {\n' +
            '  return tyLeLoi(rows, m - cuaSoPhut + 1, m) / (1 - slo);\n' +
            '}\n' +
            '\n' +
            'function danhGia(rows, slo, nguong) {\n' +
            '  const kq = [];\n' +
            '  for (const r of rows) {\n' +
            '    const dai = heSoDot(rows, r.m, 60, slo);\n' +
            '    const ngan = heSoDot(rows, r.m, 5, slo);\n' +
            '    kq.push({ m: r.m, dai, ngan, chiDai: dai >= nguong, ca: dai >= nguong && ngan >= nguong });\n' +
            '  }\n' +
            '  const dau = (f) => { const x = kq.find(f); return x ? x.m : null; };\n' +
            '  const cuoi = (f) => { const xs = kq.filter(f); return xs.length ? xs[xs.length - 1].m : null; };\n' +
            '  return {\n' +
            '    kq,\n' +
            '    batDauChiDai: dau((x) => x.chiDai),\n' +
            '    ketThucChiDai: cuoi((x) => x.chiDai),\n' +
            '    batDauCa: dau((x) => x.ca),\n' +
            '    ketThucCa: cuoi((x) => x.ca),\n' +
            '  };\n' +
            '}\n' +
            '\n' +
            'function daTieu(rows, slo) {\n' +
            '  const loi = rows.reduce((s, r) => s + r.errors, 0);\n' +
            '  const tong = rows.reduce((s, r) => s + r.total, 0);\n' +
            '  const phutDaTieu = (loi / tong) / (1 - slo) * (rows.length / (30 * 24 * 60)) * nganSach(slo).phut;\n' +
            '  return Math.round(phutDaTieu * 100) / 100;\n' +
            '}\n',
        }),

        codeQ({
          points: 5,
          prompt: B(
            '<p><b>Q32 — Make the zoom lie, then measure how big the lie is (chapters 10 and 4).</b> <code>PHUT</code> holds 60 minutes of latency observations as PER-BUCKET counts — how many observations fell INTO each bucket, not cumulative — against the boundaries in <code>LE</code>. Four of those minutes are an incident. Implement four functions.</p>' +
            '<ul>' +
            '<li><code>congDon(dem)</code> — turn per-bucket counts into the CUMULATIVE form Prometheus exposes.</li>' +
            '<li><code>phanVi(cum, q)</code> — the quantile, exactly as Prometheus computes it: linear interpolation inside the bucket that holds the target rank, the lower edge of the FIRST bucket is 0, a rank that falls in <code>+Inf</code> returns the largest finite boundary, and no observations means <code>NaN</code>.</li>' +
            '<li><code>theoTungPhut(rows, q)</code> — one quantile per minute, which is what a one-hour zoom draws.</li>' +
            '<li><code>gopRoiTinh(rows, q)</code> — sum the buckets across ALL the minutes FIRST, then compute the quantile ONCE. This is the correct order, and it is the whole fix.</li>' +
            '</ul>' +
            '<p>The printing block compares the mean of the per-minute quantiles — the naive combination a wide zoom performs — against the aggregate-then-quantile answer, and prints the ratio. That ratio is how much a bad hour SHRINKS when you widen the time range, which is why an incident can look calm on a seven-day view of the week it happened in.</p>' +
            '<p>Keep the given data and the printing block exactly as they are.</p>',

            '<p><b>Câu 32 — Bắt cái đồ thị nói dối khi thu nhỏ, rồi ĐO xem lời nói dối to cỡ nào (chương 10 và 4).</b> <code>PHUT</code> chứa 60 phút quan sát độ trễ dưới dạng số đếm THEO TỪNG Ô — bao nhiêu quan sát rơi VÀO mỗi ô, KHÔNG cộng dồn — ứng với các ranh giới trong <code>LE</code>. Bốn phút trong số đó là một sự cố. Hãy cài đặt bốn hàm.</p>' +
            '<ul>' +
            '<li><code>congDon(dem)</code> — biến số đếm theo từng ô thành dạng CỘNG DỒN mà Prometheus phơi ra.</li>' +
            '<li><code>phanVi(cum, q)</code> — phân vị, đúng theo cách Prometheus tính: nội suy tuyến tính bên trong cái ô chứa thứ hạng cần tìm, mép dưới của ô ĐẦU TIÊN là 0, một thứ hạng rơi vào <code>+Inf</code> thì trả về ranh giới hữu hạn lớn nhất, và không có quan sát nào thì trả <code>NaN</code>.</li>' +
            '<li><code>theoTungPhut(rows, q)</code> — một phân vị cho mỗi phút, đúng thứ mà một khung nhìn một giờ vẽ ra.</li>' +
            '<li><code>gopRoiTinh(rows, q)</code> — CỘNG các ô trên TẤT CẢ các phút TRƯỚC, rồi tính phân vị ĐÚNG MỘT LẦN. Đây mới là thứ tự đúng, và nó chính là toàn bộ cách sửa.</li>' +
            '</ul>' +
            '<p>Khối in kết quả so trung bình của các phân vị theo từng phút — phép gộp ngây thơ mà một khung nhìn rộng thực hiện — với đáp số gộp-ô-rồi-mới-tính, rồi in ra tỉ số. Tỉ số đó chính là mức mà một giờ tồi bị CO LẠI khi bạn nới khoảng thời gian ra, và đó là lý do một sự cố có thể trông êm ả trên khung nhìn bảy ngày của đúng cái tuần nó xảy ra.</p>' +
            '<p>Giữ nguyên phần dữ liệu cho sẵn và khối in kết quả.</p>',
          ),
          language: 'javascript',
          starterCode:
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const LE = [0.01, 0.025, 0.05, 0.1, 0.5, 1, 2.5, 5, Infinity];\n' +
            '// Mỗi phút: số quan sát RƠI VÀO từng ô (KHÔNG cộng dồn), theo đúng thứ tự LE.\n' +
            'const PHUT = [];\n' +
            'for (let m = 0; m < 60; m++) {\n' +
            '  if (m >= 20 && m <= 23) PHUT.push({ m, dem: [0, 3000, 0, 0, 0, 0, 0, 3000, 0] });\n' +
            '  else                    PHUT.push({ m, dem: [0, 5940, 0,  60, 0, 0, 0,    0, 0] });\n' +
            '}\n' +
            '\n' +
            '// ── VIẾT LỜI GIẢI CỦA BẠN Ở ĐÂY ────────────────────────────────────────\n' +
            '\n' +
            '  // TODO\n' +
            '\n' +
            '// ── ĐỀ CHO SẴN — KHÔNG SỬA ─────────────────────────────────────────────\n' +
            'const ms = (v) => (Number.isNaN(v) ? \'NaN\' : (v * 1000).toFixed(1) + \'ms\');\n' +
            'const tung = theoTungPhut(PHUT, 0.99);\n' +
            'const tbNaive = tung.reduce((a, b) => a + b, 0) / tung.length;\n' +
            'console.log(\'p99 phut 0  (binh thuong) = \' + ms(tung[0]));\n' +
            'console.log(\'p99 phut 20 (su co)       = \' + ms(tung[20]));\n' +
            'console.log(\'cao nhat trong 60 phut    = \' + ms(Math.max(...tung)));\n' +
            'console.log(\'TRUNG BINH cac p99 (zoom 7 ngay, SAI)   = \' + ms(tbNaive));\n' +
            'console.log(\'GOP O ROI TINH (dung)                   = \' + ms(gopRoiTinh(PHUT, 0.99)));\n' +
            'console.log(\'he so co lai = \' + (gopRoiTinh(PHUT, 0.99) / tbNaive).toFixed(2) + \'x\');\n' +
            'console.log(\'p50 gop = \' + ms(gopRoiTinh(PHUT, 0.5)) + \'  p90 gop = \' + ms(gopRoiTinh(PHUT, 0.9)));\n',
          expectedOutput:
            'p99 phut 0  (binh thuong) = 25.0ms\n' +
            'p99 phut 20 (su co)       = 4950.0ms\n' +
            'cao nhat trong 60 phut    = 4950.0ms\n' +
            'TRUNG BINH cac p99 (zoom 7 ngay, SAI)   = 353.3ms\n' +
            'GOP O ROI TINH (dung)                   = 4250.0ms\n' +
            'he so co lai = 12.03x\n' +
            'p50 gop = 17.8ms  p90 gop = 24.1ms\n',
          sampleSolution:
            'function congDon(dem) {\n' +
            '  const out = []; let s = 0;\n' +
            '  for (let i = 0; i < dem.length; i++) { s += dem[i]; out.push(s); }\n' +
            '  return out;\n' +
            '}\n' +
            '\n' +
            'function phanVi(cum, q) {\n' +
            '  const tong = cum[cum.length - 1];\n' +
            '  if (!(tong > 0)) return NaN;\n' +
            '  const rank = q * tong;\n' +
            '  let i = 0;\n' +
            '  while (i < cum.length && cum[i] < rank) i++;\n' +
            '  if (i === cum.length - 1) return LE[LE.length - 2];      // rơi vào +Inf\n' +
            '  const tren = LE[i];\n' +
            '  const duoi = i === 0 ? 0 : LE[i - 1];\n' +
            '  const truoc = i === 0 ? 0 : cum[i - 1];\n' +
            '  const trong = cum[i] - truoc;\n' +
            '  if (trong <= 0) return NaN;\n' +
            '  return duoi + (tren - duoi) * ((rank - truoc) / trong);\n' +
            '}\n' +
            '\n' +
            'function theoTungPhut(rows, q) {\n' +
            '  return rows.map((r) => phanVi(congDon(r.dem), q));\n' +
            '}\n' +
            '\n' +
            'function gopRoiTinh(rows, q) {\n' +
            '  const tong = new Array(LE.length).fill(0);\n' +
            '  for (const r of rows) for (let i = 0; i < LE.length; i++) tong[i] += r.dem[i];\n' +
            '  return phanVi(congDon(tong), q);\n' +
            '}\n',
        }),
      ],
    },
  ],
};
