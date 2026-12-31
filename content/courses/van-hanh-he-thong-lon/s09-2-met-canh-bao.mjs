import { bai, code } from './s03-bai.mjs';

const example = `
(burn_ratio_60m >= 10)
and on (service, region)
(burn_ratio_5m >= 10)
`;

export default bai({
  title: "9.2 — Alert fatigue at scale: dedup, grouping, routing and alerts that demand action|||9.2 — Mệt mỏi cảnh báo ở quy mô lớn: chống trùng, gom nhóm, định tuyến và cảnh báo buộc hành động",
  slug: 'vhl-9-2-met-canh-bao',
  description: "Gom cảnh báo theo sự cố, giữ lại lỗi độc lập, tính tỉ lệ báo động có hành động và thử luật tốc độ tiêu ngân sách lỗi trên hai cửa sổ.",
  file: 'met-canh-bao.py',
  output: `
raw 401 actionable 2 pct 0.5
dedup 41 actionable 2 pct 4.88
grouped 2 actionable 2 pct 100.0
owners [('database', 1), ('messaging', 1)]
recovered burn_60m 18.33 burn_5m 0.0 page False
brief burn_60m 1.67 burn_5m 20.0 page False
ongoing burn_60m 12.0 burn_5m 12.0 page True
`,
  real: { en: code('promql', example), vi: code('promql', example) },
  en: `
<p class="lead">At 02:10 the booking database stops answering. The phone of the engineer on duty vibrates every few seconds. Search, bookings and dozens of individual machines all report a problem. In the middle of that noise a separate mail delivery failure is easy to miss.</p>
<p>You will turn a stream of notifications into a small number of decisions, measure how many pages prompted useful action and test a rule that looks at both the recent and the sustained error rate.</p>
<h3>What deserves to wake somebody?</h3>
<p>A page is an urgent call for a person to act. A ticket can wait for an agreed review time. A metric may be useful on a dashboard without needing either. Start with the action. If the only thing the recipient can do is wait for another team, ask whether the notification should go to that team instead.</p>
<p>A symptom is something a user experiences. A cause is the mechanism behind it. A student cannot confirm a booking. The database pool might be full, a dependency might be unavailable or the new application version might have changed the query. Page on the failed journey and include the evidence that helps the recipient choose a first move.</p>
<p>The basic distinction between an alert and a page is covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. Here the difficult part is deciding how many teams should be interrupted when several services share a dependency.</p>
<pre><code class="language-text">booking timeout ─┐
search timeout ──┼→ incident db-42 → database team
pool warning ────┘
mail failure ─────→ incident mail-7 → messaging team</code></pre>
<h3>Three different reductions</h3>
<p>Deduplication recognises repeated notifications about the same condition. Use a stable identity for the alert. A field that changes on every attempt can make a repeated condition look new. Keep the start time and the most recent observation instead of opening another incident.</p>
<p>Grouping puts related conditions into a single message. For example, a group can show that ten instances of one service are slow and that another service has the same dependency. The person receiving the page needs a summary and a way to see the individual observations.</p>
<p>Inhibition temporarily suppresses a dependent notification when a relevant parent alert is active. A known database outage can explain failed probes on its clients. Keep those observations and let them notify again if the parent clears while the symptoms continue. Limit the scope to the affected region or dependency. A blanket rule could hide a second failure.</p>
<h3>How much of the budget is burning?</h3>
<p>Suppose the service objective is 99.9% good requests. That leaves one bad request per thousand as the allowed fraction. If twelve out of every thousand fail, the burn rate is twelve times that allowance. The <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability lesson on burn rate</a> covers the underlying calculation.</p>
<p>Choose two windows for a decision. The longer one establishes sustained impact. The shorter one checks whether the problem is still happening. If a service has recovered, an alarming long-window average may be a reason to review the incident rather than wake someone again.</p>
<p>In this exercise the threshold is ten times the allowance in both the last hour and the last five minutes. That threshold is a teaching choice. A low-volume service may need a minimum observation count or a separate synthetic check. A single error in a tiny sample can produce an enormous rate.</p>
<h3>Measure pages and useful actions</h3>
<p>The synthetic incident emits two signals for each of ten machines in each of two services, once a minute for ten minutes. That is 2 × 10 × 2 × 10 = 400 events. One unrelated mail fault brings the total to 401. The fixture supplies the incident IDs and the owners, so the program knows which conditions belong together.</p>
<p>For this exercise each incident needs one action. We count the first page that leads to that action as useful. This is a defined model of the shift, not a claim that every real incident needs exactly one action.</p>
<p>Save the code as <code>met-canh-bao.py</code> and run the command below.</p>
<!-- lab -->
<p>The raw feed has two useful notifications out of 401, about 0.5%. Deduplication leaves forty distinct database symptoms and one mail alert. Two out of 41 is about 4.88%. Grouping by the supplied incident IDs produces two pages, both useful in this model.</p>
<p>The first burn example is a recovered service. The hour still contains 1,100 failures in 60,000 requests. That is 18.33 times the allowance, while the last five minutes are clean. The brief example has twenty failures per thousand in the last five minutes but only 100 failures in the hour. Both conditions are true only in the ongoing example.</p>
<h3>Putting it into a real system</h3>
<p>Below is an example recording-rule expression. It assumes the two rates are computed from the same eligible request population and grouped by service and region. The two series represent burn ratios, not raw percentages. Attach the owner and a runbook to the resulting alert.</p>
<!-- real -->
<p>Test three cases before enabling the page. The service recovers, the fault is brief and the fault continues. Then test the case where a region stops reporting entirely. Missing data should have its own check. A missing denominator must not be silently treated as a healthy service.</p>
<p>Review a week of pages with the recipients. Mark which notifications led to action, which repeated an existing decision and which arrived too late. Pick one noisy rule and replay the old events against a proposed change. Check that an independent failure still reaches its owner.</p>
<p>For a real shift, record the time between the first failed booking and the first useful action. If a change reduces notifications from hundreds to two but delays the first response by half an hour, the fraction of useful pages has improved at a cost. Compare both results with the previous week and inspect any incident that was discovered by a customer rather than a page.</p>
<h3>Common mistakes</h3>
<p>A team removes duplicate pages by grouping everything under one service name. Two unrelated failures in different regions now look like one case. Keep the scope and a reliable incident identity in the grouping decision.</p>
<p>Another team silences the dependent services for an entire night. When the parent recovers, a client that remains broken stays quiet. Give inhibition a clear condition and test the transition out of it.</p>
<h3>When volume grows tenfold</h3>
<p>A central service can have hundreds of clients. A single parent alert may suppress thousands of dependent notifications. Retain the raw evidence, monitor the number of suppressed events and give the operator a view of groups that are still failing after the parent clears.</p>
<h3>Abuse and defence</h3>
<p>A burst of untrusted events can fill the notification channel and hide real incidents. Authenticate the event sources, restrict who can silence alerts and keep a history of suppression changes. Do not include private request bodies in pages.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many repeated notifications does deduplication remove?</p>
<details><summary>See the calculation</summary><p>The raw feed has 401 entries and the distinct set has 41. The difference is 360. Grouping reduces the remaining 41 to two pages.</p></details>
<p><strong>Advanced.</strong> Change the ongoing example so that the last five minutes have no failures. Predict the decision.</p>
<details><summary>One solution</summary><p>Replace the last list with [12]*55 + [0]*5. The hour gives eleven times the allowance and the last five minutes give zero. The page condition is false.</p></details>
<p><strong>LabFlow.</strong> Choose two routes that share a dependency and one independent job. Write the grouping scope, a safe inhibition condition and the evidence that the independent job still reaches the correct team.</p>
<h3>Check your understanding</h3>
<p>1. What should identify a repeated alert? A. A fresh request ID. B. A stable condition and scope. C. The last delivery time alone.</p>
<details><summary>Answer</summary><p>B allows repeated observations to be recognised. A changes each time and C can merge unrelated events.</p></details>
<p>2. The hour is bad and the last five minutes are clean. What does this rule do? A. Hold the page. B. Page every team. C. Delete the incident.</p>
<details><summary>Answer</summary><p>A follows from the two-window condition. B ignores the short window. C loses the history.</p></details>
<p>3. Why keep suppressed events? A. To increase page volume. B. To remove ownership. C. To see what persists after recovery.</p>
<details><summary>Answer</summary><p>C helps uncover a remaining failure. A and B defeat the routing decision.</p></details>
<p>4. What remains independent in the lab? A. Each database symptom. B. The mail fault. C. Every retry.</p>
<details><summary>Answer</summary><p>B has its own incident and owner. A and C belong to the repeated database case.</p></details>
<h3>At an interview</h3>
<p><strong>“Would you aim for a hundred percent actionable alerts?”</strong></p>
<p>“I'd treat that as a review signal. A team could reach it by sending almost nothing. I'd also check missed incidents, time to detection and whether the first page reached somebody who could act.”</p>
<p><strong>“How do you stop a shared outage from waking every team?”</strong></p>
<p>“I'd keep the user impact visible, group by the affected dependency and route the first page to its owner. I'd test that separate incidents and symptoms that outlast the parent still get through.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Lesson 9.3</a> asks what it costs to retain all that evidence.</p>
`,
  vi: `
<p class="lead">Hai giờ mười sáng, cơ sở dữ liệu đặt phòng ngừng trả lời. Điện thoại người trực cứ vài giây lại rung. Tìm kiếm, đặt phòng và hàng chục máy riêng lẻ cùng báo lỗi. Giữa đợt ấy có thêm một sự cố gửi thư độc lập rất dễ bị bỏ qua.</p>
<p>Bạn sẽ gom luồng thông báo thành vài quyết định, đo bao nhiêu lượt gọi người dẫn tới hành động hữu ích và thử luật nhìn cả tỉ lệ lỗi gần đây lẫn lỗi kéo dài.</p>
<h3>Chuyện gì đáng đánh thức người trực?</h3>
<p>Một lượt gọi khẩn (page) cần người hành động ngay. Phiếu công việc có thể đợi tới giờ đã hẹn. Chỉ số có thể hữu ích trên bảng mà chẳng cần cả hai. Hãy bắt đầu từ hành động. Nếu người nhận chỉ có thể đợi đội khác, xem có nên chuyển thẳng thông báo cho đội ấy không.</p>
<p>Triệu chứng là điều người dùng gặp. Nguyên nhân là cơ chế phía sau. Sinh viên không xác nhận được lượt đặt. Có thể nhóm kết nối đầy, dịch vụ phụ thuộc hỏng hoặc phiên bản mới đổi truy vấn. Gọi người theo hành trình thất bại rồi gửi kèm bằng chứng giúp chọn bước đầu.</p>
<p>Phần phân biệt cảnh báo và gọi người đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-1-loi-hua-danh-thuc">Observability 9.1</a>. Chỗ khó ở đây là quyết định bao nhiêu đội cần bị đánh thức khi nhiều dịch vụ dùng chung một nơi.</p>
<pre><code class="language-text">đặt phòng hết giờ ─┐
tìm kiếm hết giờ ──┼→ sự cố db-42 → đội cơ sở dữ liệu
nhóm kết nối đầy ──┘
gửi thư lỗi ─────────→ sự cố mail-7 → đội gửi thư</code></pre>
<h3>Ba cách giảm số lượt gọi</h3>
<p>Chống trùng (deduplication) nhận ra thông báo lặp về cùng điều kiện. Dùng mã ổn định cho cảnh báo. Trường thay đổi sau mỗi lần thử có thể làm cùng một lỗi trông như lỗi mới. Giữ giờ bắt đầu và lần quan sát gần nhất thay vì mở thêm sự cố.</p>
<p>Gom nhóm (grouping) đưa những điều kiện liên quan vào cùng thông báo. Chẳng hạn, nhóm cho thấy mười máy của một dịch vụ chậm và một dịch vụ khác dùng cùng nơi phụ thuộc. Người nhận cần bản tóm tắt cùng cách xem từng quan sát.</p>
<p>Ghìm cảnh báo (inhibition) tạm ngăn thông báo phụ thuộc khi cảnh báo gốc liên quan đang hoạt động. Lỗi cơ sở dữ liệu đã biết có thể giải thích phép kiểm phía khách thất bại. Giữ các quan sát và cho phép báo lại khi lỗi gốc hết mà triệu chứng còn. Giới hạn theo vùng hoặc phụ thuộc bị ảnh hưởng. Luật bao trùm có thể che sự cố thứ hai.</p>
<h3>Ngân sách đang bị tiêu nhanh thế nào?</h3>
<p>Giả sử mục tiêu dịch vụ là 99,9% yêu cầu tốt. Phần được phép lỗi là một trong một nghìn. Nếu cứ một nghìn có mười hai lỗi thì tốc độ tiêu ngân sách (burn rate) gấp mười hai lần mức cho phép. Phép tính cơ bản đã có ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-9-3-slo-va-toc-do-dot">Observability 9.3</a>.</p>
<p>Chọn hai cửa sổ cho một quyết định. Cửa sổ dài cho biết tác động kéo dài. Cửa sổ ngắn kiểm xem vấn đề còn xảy ra không. Khi dịch vụ đã hồi phục, số trung bình trong khoảng dài vẫn cao có thể là lý do rà sự cố sau đó.</p>
<p>Trong bài này, ngưỡng là mười lần mức cho phép ở cả giờ vừa qua và năm phút cuối. Đây là ngưỡng để học. Dịch vụ ít lượt có thể cần số quan sát tối thiểu hoặc phép thử chủ động riêng. Một lỗi trong mẫu rất nhỏ có thể tạo ra tỉ lệ cực lớn.</p>
<h3>Đo số lượt báo và hành động hữu ích</h3>
<p>Sự cố giả sinh hai tín hiệu cho mỗi máy trong mười máy của từng dịch vụ, có hai dịch vụ, mỗi phút một đợt trong mười phút. Vậy có 2 × 10 × 2 × 10 = 400 sự kiện. Lỗi thư riêng nâng tổng lên 401. Dữ liệu mẫu cấp sẵn mã sự cố và người phụ trách nên chương trình biết nhóm nào đi cùng nhau.</p>
<p>Trong bài thử, mỗi sự cố cần một hành động. Ta tính thông báo đầu tiên dẫn tới hành động ấy là hữu ích. Đây là cách chấm cho ca trực giả định, ngoài đời một sự cố có thể cần nhiều hành động.</p>
<p>Lưu mã thành <code>met-canh-bao.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Luồng ban đầu có hai lượt hữu ích trên 401, khoảng 0,5%. Chống trùng còn bốn mươi triệu chứng riêng của cơ sở dữ liệu và một lỗi thư. Hai trên 41 là khoảng 4,88%. Gom theo mã sự cố có sẵn thì còn hai lượt gọi, cả hai đều hữu ích trong mô hình.</p>
<p>Ví dụ đầu đã phục hồi. Trong giờ vẫn còn 1.100 lỗi trên 60.000 lượt, tức gấp 18,33 lần mức cho phép, trong khi năm phút cuối sạch. Ví dụ ngắn có hai mươi lỗi trên một nghìn trong năm phút cuối nhưng cả giờ chỉ có 100 lỗi. Chỉ lần đang tiếp diễn đạt cả hai điều kiện.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Dưới đây là ví dụ biểu thức dùng hai chỉ số đã tính sẵn. Giả sử hai tốc độ tính trên cùng nhóm yêu cầu hợp lệ và gom theo dịch vụ, vùng. Hai chuỗi biểu diễn hệ số tiêu ngân sách. Gắn người phụ trách và hướng dẫn thao tác vào cảnh báo sinh ra.</p>
<!-- real -->
<p>Thử ba tình huống trước khi bật gọi người. Dịch vụ đã hồi phục, lỗi chỉ thoáng qua và lỗi vẫn tiếp diễn. Sau đó thử trường hợp một vùng ngừng gửi số đo. Thiếu dữ liệu cần phép kiểm riêng. Đừng mặc định mẫu số biến mất là dịch vụ khoẻ.</p>
<p>Rà một tuần gọi người cùng người nhận. Đánh dấu lần nào dẫn tới hành động, lần nào lặp lại quyết định đã có và lần nào tới quá muộn. Chọn một luật ồn rồi phát lại sự kiện cũ qua bản sửa. Kiểm xem lỗi độc lập còn tới đúng đội không.</p>
<p>Với ca thật, đo từ lượt đặt lỗi đầu tới hành động hữu ích đầu tiên. Nếu sửa luật giúp giảm hàng trăm lượt gọi còn hai nhưng phản ứng muộn thêm nửa giờ thì tỉ lệ đẹp lên có cái giá của nó. So cả hai số với tuần trước và rà vụ nào khách phát hiện trước cảnh báo.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chống trùng bằng cách gom mọi thứ dưới một tên dịch vụ. Hai lỗi độc lập ở hai vùng giờ trông như một vụ. Giữ phạm vi và mã sự cố đáng tin trong quyết định gom.</p>
<p>Đội khác tắt tiếng các dịch vụ phụ thuộc suốt đêm. Khi nơi gốc phục hồi, khách còn lỗi vẫn im lặng. Đặt điều kiện ghìm rõ ràng và thử lúc thoát khỏi điều kiện ấy.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một dịch vụ trung tâm có thể có hàng trăm bên dùng. Một cảnh báo gốc có thể ghìm hàng nghìn thông báo phụ thuộc. Giữ bằng chứng ban đầu, theo dõi số lượt bị ghìm và cho người trực xem nhóm nào vẫn lỗi sau khi nơi gốc hồi phục.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Đợt sự kiện từ nguồn không đáng tin có thể lấp đầy kênh thông báo và che lỗi thật. Xác thực nguồn, giới hạn người được tắt cảnh báo và giữ lịch sử thay đổi. Tránh đưa nội dung yêu cầu riêng tư vào tin gọi người.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Chống trùng bỏ được bao nhiêu thông báo lặp?</p>
<details><summary>Xem cách tính</summary><p>Luồng thô có 401 mục, tập riêng biệt có 41. Chênh 360. Gom nhóm giảm 41 mục còn hai lượt gọi.</p></details>
<p><strong>Nâng cao.</strong> Đổi ví dụ đang tiếp diễn để năm phút cuối không lỗi. Dự đoán quyết định.</p>
<details><summary>Xem cách làm</summary><p>Đổi danh sách cuối thành [12]*55 + [0]*5. Cả giờ gấp mười một lần mức cho phép, năm phút cuối bằng không. Điều kiện gọi người sai.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn hai đường chung phụ thuộc và một việc độc lập. Viết phạm vi gom, điều kiện ghìm an toàn và bằng chứng việc độc lập vẫn tới đúng đội.</p>
<h3>Tự kiểm tra</h3>
<p>1. Dùng gì nhận diện cảnh báo lặp? A. Mã yêu cầu mới. B. Điều kiện và phạm vi ổn định. C. Chỉ giờ gửi cuối.</p>
<details><summary>Đáp án</summary><p>B nhận ra cùng quan sát. A thay đổi từng lượt, C dễ gộp nhầm sự kiện khác.</p></details>
<p>2. Cả giờ tệ, năm phút cuối sạch. Luật làm gì? A. Chưa gọi. B. Gọi mọi đội. C. Xoá sự cố.</p>
<details><summary>Đáp án</summary><p>A đúng điều kiện hai cửa sổ. B bỏ qua khoảng ngắn, C làm mất lịch sử.</p></details>
<p>3. Vì sao giữ sự kiện bị ghìm? A. Tăng số lượt gọi. B. Bỏ người phụ trách. C. Xem lỗi nào còn sau phục hồi.</p>
<details><summary>Đáp án</summary><p>C giúp tìm lỗi tồn tại. A và B phá mục tiêu định tuyến.</p></details>
<p>4. Phần nào độc lập trong lab? A. Từng triệu chứng cơ sở dữ liệu. B. Lỗi thư. C. Mỗi lượt thử lại.</p>
<details><summary>Đáp án</summary><p>B có mã sự cố và đội riêng. A và C thuộc nhóm lỗi cơ sở dữ liệu lặp.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em có đặt mục tiêu mọi cảnh báo đều có hành động không?”</strong></p>
<p>“Em dùng tỉ lệ đó để rà. Gửi gần như không có gì cũng đạt được một trăm phần trăm. Em còn xem lỗi bị bỏ sót, thời gian phát hiện và tin đầu có tới người xử lý được không.”</p>
<p><strong>“Sao tránh đánh thức mọi đội khi dịch vụ chung hỏng?”</strong></p>
<p>“Em giữ thông tin tác động tới khách, gom theo phụ thuộc rồi gọi đội phụ trách. Em thử xem lỗi riêng và triệu chứng còn sau khi nơi gốc hồi phục có báo được không.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-3-chi-phi-quan-sat">Bài 9.3</a>, bạn sẽ tính chi phí giữ những bằng chứng ấy.</p>
`,
});
