import { bai, code } from './s03-bai.mjs';

const example = `
id: booking-capacity-01
owner: booking-team
due: 2027-01-08
evidence: peak_queue=150 at 90 requests/s
change: verify spare capacity under the same arrivals
accept: queue empty within 10 seconds of loss
repeat: compare both loads with the original trace
reviewer: operations-on-call
`;

export default bai({
  title: "11.4 — Load plus faults: game days at scale and what to measure|||11.4 — Tải cộng lỗi: game day ở quy mô lớn và đo những gì",
  slug: "vhl-11-4-tai-va-loi",
  description: "So thời gian phát hiện và hồi phục dưới hai mức tải, tính phần việc tồn và viết phiếu nghiệm thu sau diễn tập.",
  file: "tai-va-loi.py",
  output: `
load 30 peak_queue 0 detect_s 4 recover_s 6
load 90 peak_queue 150 detect_s 2 recover_s 20
owner=booking-team due=2027-01-08 action=verify_spare_capacity
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">The team rehearses losing a booking worker after lunch. The standby is ready in five seconds and nobody notices a change. On registration morning the same replacement takes five seconds. Students keep waiting long after the dashboard says the worker is healthy, and the help desk starts taking duplicate requests.</p>
<p>You will run the same fault at two arrival rates and measure detection and recovery from a common starting point. Then you will turn the gap into an assignment that another engineer can verify.</p>
<h3>What the rehearsal should answer</h3>
<p>The organisation of a game day, including roles and communication, is covered in <a href="/courses/incident-response/learn?lessonSlug=ir-11-4-game-day">Running a game day end to end</a>. Here the question for the team is narrower. How much demand can we serve while replacing a worker, and how long will the waiting work take to clear?</p>
<p>Start with a trace of arrivals, meaning a list of the times requests reached the service. In the lab we use constant rates to keep the calculation visible. In a larger rehearsal, preserve bursts and gaps. A hundred calls spread across a second can behave differently from a hundred arriving together.</p>
<p>Choose a workload that includes the operations you want to protect. If registration is mostly writes, a benchmark made entirely of cheap reads will exaggerate the remaining capacity. Measure completed work per second under each mix before choosing a fault.</p>
<h3>Three timestamps</h3>
<p>The driver records the instant at which it removes capacity. That is time zero. Detection occurs when the observer has enough evidence to report the fault. Recovery occurs when the service is back at its intended capacity and the queue has drained.</p>
<pre><code class="language-text">loss → lower capacity → spare ready → drain → recovery
  └── observer reports the loss at its own time</code></pre>
<p>The first two timestamps give the time to detect. Subtract time zero from the last timestamp to get time to recover. If you also want the time taken by responders, measure from the report to recovery and label that interval separately.</p>
<p>For a team exercise, specify whether detection means a rule firing, a message arriving or a human acknowledging it. Those events can be minutes apart. Our observer is a rule in the simulation. There is no human reaction time in its result.</p>
<h3>Calculate what waits</h3>
<p>At full capacity the service can finish 100 requests per second. It loses a worker that contributes 40. During the next five seconds it can finish 60 each second.</p>
<p>At 30 arrivals per second there is room to spare. The queue stays empty. At 90 arrivals, subtract 60 from 90 to get 30 waiting requests per second. Over five seconds that gives 150 waiting requests.</p>
<p>Once full capacity returns, current arrivals still need 90 places. Only ten places per second are available for old work. Divide 150 by ten and the backlog takes fifteen more seconds to clear. Add the five seconds of reduced capacity and recovery takes twenty.</p>
<p>If arrivals reach 100, the spare can keep up with new work but the queue will never shrink at that rate. Decide how to recognise that condition before a run, and set a maximum duration even when all processes look healthy.</p>
<h3>Watch both runs</h3>
<p>The Python script counts requests in one-second intervals. At the end of each second it checks the queue. A queue of at least forty triggers detection. A separate worker check reports the loss at the end of the fourth second if the queue has not already triggered a report.</p>
<p>The spare is ready at the start of the sixth interval. Recovery is recorded at the end of the first full interval with normal capacity and no backlog. That convention explains why a quiet run takes six seconds even though the spare starts after five.</p>
<p>The driver checks STOP each second of simulated time and ends a case after thirty ticks. Ctrl+C ends the whole script. The queue exists only as a number in memory. The owner and due date are fictional, and the exercise creates no tickets.</p>
<p>Save this as <code>tai-va-loi.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>During the quiet run the worker check detects the fault at four seconds. During the busy run the queue reaches sixty at two seconds and triggers the earlier report. Faster detection accompanies slower recovery because the two measurements answer different questions.</p>
<p>Read the last line as an action generated by the presence of a backlog. It is a prompt to investigate the spare. It does not prove that adding a worker is the cheapest way to meet a recovery target.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This is an example of a follow-up record. The evidence identifies the workload and observed peak. The change describes the test the owner must perform. The acceptance condition tells the reviewer how to decide whether the work can be closed.</p>
<p>In the fixture, try a temporary capacity of 120 after the first five seconds. With 90 new arrivals, thirty old requests can finish each second. Five more seconds drain the queue. That meets the ten-second target if the extra capacity is ready on time.</p>
<p>Repeat both runs and attach their results. Check that the faster recovery did not come from dropping queued requests. Count requests refused at entry separately. At the time of the check, put each accepted request in one group. Count those waiting, running, completed successfully, failed or cancelled after joining the queue. These counts should add up to the number accepted.</p>
<h3>Look at the people still waiting</h3>
<p>A queue of 150 can represent 150 different people or a handful of clients retrying. The difference matters when deciding whether to slow admission or shorten work. Record original request identifiers separately from retry attempts, using synthetic identifiers for the rehearsal.</p>
<p>A queue can also empty because callers abandon their requests. Include the oldest waiting age, the number of late answers and the count of users who actually completed the journey. The last request may finish much later than the first healthy response.</p>
<p>In a real exercise, agree on a stable period before declaring recovery. If the queue briefly reaches zero between bursts, a single empty observation can be misleading. Use several consecutive intervals and a fresh end-to-end check.</p>
<h3>Common mistakes</h3>
<p>A team starts the stopwatch when the alert arrives. The silent interval disappears from the report, and a delayed detector looks like a quicker recovery. Preserve the injection timestamp even when nobody notices the change.</p>
<p>Another team reads the queue only after the run. Both cases end at zero, which hides the peak of 150. Save the time series or at least the maximum and the time spent above the limit.</p>
<h3>When volume grows tenfold</h3>
<p>Separate results by campus and operation. A shared pool may recover while a small group continues waiting. Compare the slowest group with the total and check whether the spare can serve its particular workload.</p>
<h3>Abuse and defence</h3>
<p>Limit the load generator to named test routes and a fixed total request count. Stop if the destination changes or the observer disappears. Confirm that generated bookings cannot consume real rooms or trigger customer notifications.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> At 80 arrivals per second, how much work waits when the spare becomes ready?</p>
<details><summary>Work it out</summary><p>Twenty requests wait each second for five seconds, giving a peak of 100. Full capacity clears twenty per second, so recovery is at ten seconds.</p></details>
<p><strong>Advanced.</strong> Try 100 arrivals. What will the script show at its time limit?</p>
<details><summary>Check the result</summary><p>Call drill with 100. The peak is 200, detection is at one second and recover_s is None. The queue stays at 200 because every slot serves new demand.</p></details>
<p><strong>LabFlow.</strong> Design two traces for a booking deadline. Choose the first observation that counts as detection, a recovery criterion and a team to own the next test.</p>
<h3>Check your understanding</h3>
<p>When does the observer report the busy run? A. At five seconds. B. At two seconds. C. At twenty seconds.</p>
<details><summary>Answer</summary><p>B follows from the first queue above forty. A is when the spare starts and C is recovery.</p></details>
<p>What clears a backlog? A. A green health check. B. A new alert. C. Capacity left after current arrivals.</p>
<details><summary>Answer</summary><p>C gives the drain rate. A reports readiness and B reports a condition without doing work.</p></details>
<p>Why does the quiet run take six seconds? A. The rule requires a full healthy interval. B. Six people waited. C. The spare starts late.</p>
<details><summary>Answer</summary><p>A describes the measurement convention. B conflicts with the empty queue and C changes the given schedule.</p></details>
<p>Which record makes closure testable? A. Improve speed soon. B. Repeat at 90 per second and drain within ten seconds. C. Discuss the graph.</p>
<details><summary>Answer</summary><p>B specifies an input and a measurable outcome. A lacks a threshold and C lacks a test.</p></details>
<h3>At an interview</h3>
<p><strong>“Why did the busier run detect the fault sooner?”</strong></p>
<p>The queue grew by thirty every second, so it crossed the threshold before the worker check ran. I'd keep both signals because the queue stays empty when demand is low.</p>
<p><strong>“What would you report to the product team?”</strong></p>
<p>I'd say the replacement took five seconds in both runs. At peak demand people still waited for another fifteen seconds of catch-up. I'd show how many bookings finished on time before promising a shorter interruption.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-5-quiz">Next lesson</a> checks your decisions before we read the incident reports.</p>
`,
  vi: `
<p class="lead">Đội mình diễn tập mất một tiến trình đặt phòng sau giờ ăn trưa. Năm giây sau máy dự phòng đã sẵn sàng, chẳng ai nhận thấy khác biệt. Sáng đăng ký môn, cũng mất đúng năm giây để thay máy. Bảng điều khiển báo xanh từ lâu mà sinh viên vẫn chờ, bộ phận hỗ trợ bắt đầu nhận những yêu cầu trùng nhau.</p>
<p>Bạn sẽ cho cùng một lỗi xảy ra dưới hai mức tải, đo từ lúc mất năng lực phục vụ tới lúc phát hiện và hồi phục. Từ phần chênh lệch, bạn sẽ viết một đầu việc đủ rõ để người khác kiểm lại được.</p>
<h3>Buổi diễn tập cần trả lời câu hỏi gì?</h3>
<p>Cách tổ chức game day, phân vai và liên lạc đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-11-4-game-day">bài tổ chức buổi diễn tập từ đầu đến cuối</a>. Ở đây mình muốn biết trong lúc thay máy, hệ thống chịu được bao nhiêu lượt và mất bao lâu để giải quyết hết phần đang chờ.</p>
<p>Bắt đầu từ dấu vết lượt tới (arrival trace), tức danh sách thời điểm yêu cầu tới dịch vụ. Lab dùng tốc độ đều để dễ tính. Khi diễn tập lớn hơn, giữ lại cả những đợt dồn và khoảng nghỉ. Một trăm lượt rải trong một giây khác với một trăm lượt đến cùng lúc.</p>
<p>Chọn đúng loại việc cần bảo vệ. Nếu ngày đăng ký chủ yếu là ghi mà bài đo toàn lượt đọc nhẹ, bạn dễ tưởng máy còn dư sức. Đo số việc hoàn tất mỗi giây với từng cách phối hợp trước khi chọn lỗi.</p>
<h3>Ba mốc thời gian</h3>
<p>Chương trình ghi lại lúc rút bớt năng lực phục vụ. Đó là mốc không. Thời điểm phát hiện là lúc bên quan sát có đủ bằng chứng để báo lỗi. Thời điểm hồi phục là lúc sức phục vụ đã trở lại mức cần thiết và hàng đợi đã hết.</p>
<pre><code class="language-text">Mất máy → giảm sức phục vụ → máy dự phòng lên → dọn hàng → hồi phục
  └── bộ quan sát báo lỗi theo lịch riêng</code></pre>
<p>Lấy mốc phát hiện trừ mốc không, bạn có thời gian phát hiện (time to detect). Lấy mốc cuối trừ mốc không, bạn có thời gian hồi phục (time to recover). Nếu muốn biết đội xử lý mất bao lâu, tính riêng từ lúc báo tới lúc hồi phục và ghi rõ tên khoảng ấy.</p>
<p>Khi cả đội cùng diễn tập, hãy thống nhất phát hiện nghĩa là quy tắc đã báo, tin đã tới hay người trực đã xác nhận. Ba mốc này có thể cách nhau vài phút. Trong lab, bộ quan sát là một quy tắc trong chương trình. Số đo chưa gồm phản ứng của người trực.</p>
<h3>Tính phần việc phải chờ</h3>
<p>Lúc đủ máy, dịch vụ hoàn tất được 100 lượt mỗi giây. Một máy phụ trách 40 lượt ngừng hoạt động. Trong năm giây tiếp theo, mỗi giây hệ thống làm được 60 lượt.</p>
<p>Nếu chỉ có 30 lượt tới mỗi giây thì vẫn dư chỗ. Hàng đợi luôn trống. Nếu có 90 lượt tới, lấy 90 trừ 60, mỗi giây có thêm 30 lượt phải chờ. Qua năm giây, đã có 150 lượt trong hàng.</p>
<p>Khi sức phục vụ trở lại, lượt mới vẫn cần 90 chỗ. Mỗi giây chỉ còn mười chỗ cho việc cũ. Lấy 150 chia mười, cần thêm 15 giây để dọn hết hàng. Cộng năm giây thiếu máy, thời gian hồi phục là 20 giây.</p>
<p>Nếu lượng tới lên đúng 100, máy dự phòng đủ để theo kịp việc mới nhưng hàng cũ sẽ không ngắn đi với mức tải ấy. Hãy tính trước cách nhận ra tình huống này và đặt hạn chạy kể cả khi mọi tiến trình đều báo khoẻ.</p>
<h3>Xem hai lần chạy</h3>
<p>Chương trình Python đếm lượt theo từng giây. Cuối mỗi giây, nó kiểm hàng đợi. Có ít nhất 40 lượt thì báo phát hiện. Nếu hàng đợi chưa khiến hệ thống báo, phép kiểm máy riêng sẽ phát hiện lỗi vào cuối giây thứ tư.</p>
<p>Máy dự phòng sẵn sàng từ đầu giây thứ sáu. Mình ghi nhận hồi phục ở cuối giây đầu tiên có đủ sức phục vụ và hàng đợi trống. Quy ước ấy giải thích vì sao lúc vắng mất sáu giây dù máy thay thế lên sau năm giây.</p>
<p>Chương trình kiểm tệp STOP mỗi giây mô phỏng và giới hạn từng lượt thử ở 30 nhịp. Nhấn Ctrl+C để kết thúc cả chương trình. Hàng đợi chỉ là một số trong bộ nhớ. Tên đội và hạn làm việc là ví dụ, lab không tạo phiếu thật.</p>
<p>Lưu mã vào <code>tai-va-loi.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Lúc vắng, phép kiểm máy phát hiện lỗi ở giây thứ tư. Lúc đông, hàng đợi đã lên 60 ở giây thứ hai nên báo sớm hơn. Phát hiện nhanh hơn mà hồi phục lại lâu hơn, vì hai phép đo trả lời hai câu hỏi khác nhau.</p>
<p>Dòng cuối là đề xuất việc cần làm khi có hàng đợi. Nó gợi ý kiểm sức phục vụ của máy dự phòng. Mình chưa có đủ dữ liệu để kết luận tăng máy là cách rẻ nhất để đạt mục tiêu hồi phục.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Đây là ví dụ một phiếu theo dõi sau diễn tập. Phần bằng chứng ghi tải và đỉnh hàng đợi. Phần thay đổi nói đội phụ trách cần thử gì. Điều kiện nghiệm thu giúp người xem lại quyết định đã đóng việc được chưa.</p>
<p>Trong mô hình, thử cho hệ thống đạt 120 lượt mỗi giây sau năm giây đầu. Với 90 lượt mới, mỗi giây mình giải quyết thêm được 30 việc cũ. Mất năm giây nữa thì hàng trống. Như vậy đạt mục tiêu mười giây nếu năng lực bổ sung có mặt đúng lúc.</p>
<p>Chạy lại cả hai mức tải rồi đính kèm kết quả. Kiểm xem thời gian rút ngắn có phải do bỏ bớt yêu cầu đang chờ hay không. Khi làm thật, tách lượt bị từ chối ngay khỏi lượt đã nhận. Với mỗi lượt đã nhận, ghi một trạng thái tại lúc kiểm. Đếm riêng lượt còn chờ, đang chạy, đã hoàn tất thành công, đã thất bại và đã bị huỷ sau khi vào hàng. Tổng phải khớp số đã nhận.</p>
<h3>Nhìn vào những người còn đợi</h3>
<p>Hàng dài 150 lượt có thể là 150 người khác nhau hoặc chỉ vài bên gọi cứ gửi lại. Phân biệt được hai trường hợp này sẽ giúp bạn chọn giữa làm chậm lúc nhận việc và rút ngắn thời gian xử lý. Trong buổi thử, ghi mã yêu cầu gốc riêng với số lần thử lại, dùng mã giả.</p>
<p>Hàng đợi cũng có thể trống vì người gọi bỏ cuộc. Đo tuổi lượt chờ lâu nhất, số câu trả lời về muộn và số người làm xong việc. Lượt cuối có thể hoàn tất rất lâu sau khi bạn thấy câu trả lời tốt đầu tiên.</p>
<p>Khi diễn tập thật, thống nhất cần ổn định bao lâu rồi mới báo đã hồi phục. Nếu hàng vừa trống giữa hai đợt dồn, một lần nhìn thấy số không dễ khiến mình kết luận sớm. Theo dõi vài khoảng liên tiếp rồi thử lại trọn hành trình.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội bấm giờ từ lúc nhận cảnh báo. Khoảng im lặng trước đó biến mất khỏi báo cáo, làm bộ phát hiện chậm trông như giúp hồi phục nhanh. Giữ mốc tạo lỗi ngay cả khi chưa ai nhận thấy.</p>
<p>Có đội chỉ đọc hàng đợi sau khi kết thúc. Cả hai lần đều về không nên chẳng thấy đỉnh 150. Giữ chuỗi số đo theo thời gian hoặc ít nhất ghi mức cao nhất và thời gian vượt ngưỡng.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Tách kết quả theo cơ sở và theo thao tác. Nhóm máy dùng chung có thể đã hồi phục trong khi một nhóm nhỏ vẫn đợi. So nhóm chậm nhất với toàn hệ thống rồi kiểm xem máy dự phòng có xử lý được loại việc riêng của nhóm ấy không.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Giới hạn chương trình gửi tải vào các đường thử đã ghi tên và đặt trần tổng số lượt. Dừng khi đích thay đổi hoặc mất quan sát. Kiểm các lượt đặt giả không chiếm phòng thật hay gửi thông báo cho khách.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Với 80 lượt tới mỗi giây, có bao nhiêu lượt đợi lúc máy dự phòng lên?</p>
<details><summary>Xem cách tính</summary><p>Mỗi giây đọng 20 lượt, qua năm giây là 100. Khi đủ máy, mỗi giây dọn được 20 lượt nên hồi phục ở giây thứ mười.</p></details>
<p><strong>Nâng cao.</strong> Thử 100 lượt tới. Đến hạn chạy, chương trình in gì?</p>
<details><summary>Xem kết quả</summary><p>Gọi drill với 100. Đỉnh hàng là 200, phát hiện ở giây đầu, recover_s là None. Hàng giữ nguyên 200 vì tất cả chỗ đều dành cho lượt mới.</p></details>
<p><strong>Áp vào LabFlow.</strong> Thiết kế hai lịch lượt tới cho giờ chốt đặt phòng. Chọn bằng chứng đầu tiên được tính là phát hiện, điều kiện hồi phục và đội chịu trách nhiệm thử tiếp.</p>
<h3>Tự kiểm tra</h3>
<p>Lúc đông, bộ quan sát báo lỗi khi nào? A. Giây thứ năm. B. Giây thứ hai. C. Giây thứ hai mươi.</p>
<details><summary>Đáp án</summary><p>B là lúc hàng vượt 40 lần đầu. A là mốc máy dự phòng lên, C là lúc hồi phục.</p></details>
<p>Nhờ đâu hàng cũ ngắn đi? A. Phép kiểm báo xanh. B. Có cảnh báo mới. C. Còn sức sau khi xử lý lượt mới.</p>
<details><summary>Đáp án</summary><p>C cho biết tốc độ dọn hàng. A báo máy sẵn sàng, B báo tình trạng mà chưa giải quyết việc nào.</p></details>
<p>Vì sao lúc vắng cần sáu giây? A. Phải qua trọn một giây bình thường. B. Có sáu người đợi. C. Máy dự phòng lên trễ.</p>
<details><summary>Đáp án</summary><p>A đúng theo quy ước đo. B trái với hàng trống, C thay đổi lịch đã cho.</p></details>
<p>Phiếu nào có thể nghiệm thu? A. Sớm cải thiện tốc độ. B. Thử lại ở 90 lượt mỗi giây, dọn hết hàng trong mười giây. C. Bàn về đồ thị.</p>
<details><summary>Đáp án</summary><p>B có đầu vào và kết quả đo được. A thiếu ngưỡng, C thiếu phép thử.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Vì sao lúc đông lại phát hiện lỗi sớm hơn?”</strong></p>
<p>Hàng tăng 30 lượt mỗi giây nên vượt ngưỡng trước lúc phép kiểm máy chạy. Em giữ cả hai tín hiệu vì khi vắng, hàng đợi vẫn trống.</p>
<p><strong>“Em báo gì cho đội sản phẩm?”</strong></p>
<p>Em nói cả hai lần đều mất năm giây để thay máy. Lúc đông còn mất thêm 15 giây để xử lý phần tồn. Trước khi hứa rút ngắn gián đoạn, em sẽ cho đội xem bao nhiêu lượt đặt hoàn tất đúng hạn.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-5-quiz">Bài kế tiếp</a> kiểm tra các quyết định trước khi mình sang đọc báo cáo sự cố.</p>
`,
});
