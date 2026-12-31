import { bai, code } from './s03-bai.mjs';

const example = `
experiment: room-list-delay
scope: synthetic tenant, one reader
control: same fixture, direct route
fault: add 150 ms to selected reads
duration_limit_seconds: 300
stop: good_reads < 95 of 100 OR missing_sample
undo: remove delay rule
verify: fresh batch, no delay rule, 100 of 100 good
owner: bookings-on-call
`;

export default bai({
  title: "11.1 — Chaos principles at scale: steady state, hypotheses and blast radius|||11.1 — Nguyên tắc chaos ở quy mô lớn: trạng thái ổn định, giả thuyết và bán kính ảnh hưởng",
  slug: "vhl-11-1-nguyen-tac",
  description: "Viết giả thuyết từ SLI, giới hạn bán kính ảnh hưởng và thử điều kiện tự dừng bằng hai nhóm đọc.",
  file: "nguyen-tac.py",
  output: `
minute 1 control 100 test 98
minute 2 control 100 test 96
minute 3 control 100 test 94
stop 3 below 95
fault_off True
recheck 100
`,
  real: { en: code('text', example), vi: code('text', example) },
  en: `
<p class="lead">On Monday a campus opens its booking calendar. The team has rehearsed losing a reader, and the replacement came up in seconds. Yet the students who get through to the room list see a spinner until the last available slot is taken. The rehearsal measured the time to replace a process. Nobody recorded how long it took to see a room.</p>
<p>By the end of this lesson you can write a test that could prove your own prediction wrong. You will choose an observable result, set a limit on exposure and make the experiment undo its change when the result crosses a boundary.</p>
<h3>What would count as ordinary?</h3>
<p>Imagine watching a restaurant from the pavement. You can count people leaving with lunch and see how long they waited. From that position you cannot tell whether the kitchen has one cook or five. For a booking service, the equivalent observation is whether a student receives a usable list before the deadline.</p>
<p>We call the range of ordinary results the steady state. It includes variation. Take comparable periods of activity and ask what happens at the same time of day, at similar rates and with similar requests. A quiet Sunday gives you very little information about a Monday opening.</p>
<p>A service level indicator, or SLI, tells you how often the outcome you care about occurs. Here a good read returns the requested list within 200 milliseconds. A timeout, a response for the wrong campus or a late answer all count against the indicator. Record the total at the caller so vanished requests stay in the denominator.</p>
<p>If 98 of 100 reads are usable on time, divide 98 by 100 and multiply by 100 to get 98 percent. With a hundred observations, one request changes the result by a whole percentage point. That matters when you decide how much confidence to place in a small change.</p>
<p>Our local exercise counts timing alone because every fixture has the right content. In a service that builds lists from a replica, compare a known booking with its expected state as well. A fast answer from yesterday can look perfect on a latency graph.</p>
<h3>Write the prediction before looking</h3>
<p>The history of Netflix and Chaos Monkey is covered in <a href="/courses/incident-response/learn?lessonSlug=ir-11-2-chaos-la-gi">the introduction to chaos engineering</a>. The <a href="https://principlesofchaos.org/">Principles of Chaos Engineering</a> describe an experiment built around ordinary outcomes, a control group and a realistic disturbance.</p>
<p>For the room list, predict that both groups will deliver at least 95 good reads out of every 100 while one reader slows down. The groups get the same requests. Only the experimental route has a delay. Write down the threshold before you see any results, including what happens if a batch never arrives.</p>
<pre><code class="language-text">same fixture → control → ordinary reads → count good reads
             → trial   → selected delay → count good reads
                                              ↓
                                stop, undo, verify again</code></pre>
<p>The control gives you a second explanation to investigate. Suppose both groups drop to 90 while a shared database is busy. You have a reason to stop and investigate, but the difference between groups gives you little evidence about the effect of the delay.</p>
<p>If the control stays near its starting value and only the trial deteriorates, repeat with the delay removed. If the gap closes, you have a useful lead. In another run, switch the groups to see whether the slow route was already serving a different mix of requests.</p>
<h3>How much could go wrong?</h3>
<p>The blast radius describes the extent of harm if your prediction fails. One reader sounds small until you learn that every campus shares its client pool. A few requests waiting on that reader can occupy the last slots needed for a completely different operation.</p>
<p>Draw the route from the caller back to the data and mark everything shared. For the first attempt, choose synthetic accounts, a private fixture and a process that cannot reach a real booking API. Set a cap on requests, a time limit and a way to withdraw the change independently of the process doing the work.</p>
<p>Consider the time between observations. At ten reads a second, a monitor that takes thirty seconds to notice trouble can admit another 300 reads. If undo takes five seconds, add another fifty. Plan for those 350 reads as well as the work already in flight.</p>
<h3>Stop on the first bad batch</h3>
<p>Each round represents a minute. A temporary file enables the disturbance. The fixture starts with a hundred reads taking 80 milliseconds each. Two more reads receive an extra 150 milliseconds each round, so every affected read takes 230 milliseconds.</p>
<p>The control looks for a different marker that is never created. The trial checks a local STOP file at each boundary. Create that file before starting to try a manual stop, then remove your own file for a normal run. Ctrl+C also unwinds the temporary directory. There is no external service involved.</p>
<p>Save this as <code>nguyen-tac.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>The first batch has 98 timely reads. The second has 96. In the third the count reaches 94, which is below 95. The loop ends with two rounds still available. The control stayed at 100. The last check uses the same timing function after the marker disappears.</p>
<p>These are deterministic fixture results. They show that the stop rule fires and the disturbance is reversible. To learn how a service responds, you would need to replace the fixture with observations from an isolated deployment.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>This is a sample experiment record for a team review. The scope identifies the route that may change. The control gives the reviewer a comparison, and the limit covers the case where every measurement stays green. The owner must be able to cancel the run without using that route.</p>
<p>Test the missing sample case by withholding the next report in the rehearsal environment. Verify that the controller withdraws the delay and that a separate observer sees ordinary reads again. If the controller dies, a short lease on the rule should expire without a renewal.</p>
<h3>Reading an inconclusive result</h3>
<p>A trial with no traffic has no denominator. Even if your dashboard draws a flat green line, the service may be unable to answer a single request. Check the count of attempts and the timestamp of the last measurement before interpreting the percentage.</p>
<p>A five-minute run can also miss a problem that starts when a connection pool rotates after ten minutes. Record which behaviours the duration covered. Decide whether the next run should last longer or whether a smaller fixture can bring the rotation forward.</p>
<h3>Common mistakes</h3>
<p>Someone chooses a CPU threshold because it is easy to monitor. The reader spends most of its time waiting on the network, so CPU looks healthy while students wait. Keep resource indicators for diagnosis and use the caller's result to decide when to stop.</p>
<p>Another team declares success as soon as the injector exits. An upstream queue still holds requests that will time out. Check the oldest pending request and the result of a fresh batch before closing the exercise.</p>
<h3>When volume grows tenfold</h3>
<p>With ten times the traffic, a minute between checks admits ten times as much work. Limit exposure by count as well as by time. Watch each campus separately so a small group with a severe regression remains visible in the combined results.</p>
<h3>Abuse and defence</h3>
<p>A delay switch can interrupt a service. Keep it behind a dedicated role and require a fixed target, an expiry and an audit entry. In a test account, check that an ordinary application identity cannot create a rule or extend its lifetime.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which batch would end the trial if the limit were 97?</p>
<details><summary>Check the prediction</summary><p>The first count is 98. The second is 96, below 97, so the rule stops at minute two. The fresh batch still gives 100.</p></details>
<p><strong>Advanced.</strong> Set the limit to 94 and explain why the third batch can continue.</p>
<details><summary>One way to check</summary><p>Call trial with 94. The condition uses a strict comparison. Equality at minute three is allowed, then minute four gives 92 and triggers the stop.</p></details>
<p><strong>LabFlow.</strong> Choose one read that a student relies on. Describe a control, a failure you can reverse, the largest allowed group and the observation that will make you stop.</p>
<h3>Check your understanding</h3>
<p>A batch contains 97 timely replies and three timeouts. What is the SLI? A. 100 percent. B. 97 percent. C. 3 percent.</p>
<details><summary>Answer</summary><p>B includes every attempt. A drops the timeouts from the denominator. C is the share of failures.</p></details>
<p>What should happen if the observer stops reporting? A. Keep the last value. B. Extend the run. C. Withdraw the delay.</p>
<details><summary>Answer</summary><p>C bounds the risk when visibility is lost. A relies on old evidence and B expands exposure without new information.</p></details>
<p>Which observation best tests the hypothesis? A. Timely correct reads in each group. B. Reader count. C. Time to restart.</p>
<details><summary>Answer</summary><p>A measures the promised outcome. B counts resources and C measures one repair step.</p></details>
<p>Why might one reader have a large blast radius? A. It has a private fixture. B. Other routes share its pool. C. It logs each request.</p>
<details><summary>Answer</summary><p>B gives delays a path to other routes. A limits exposure and C alone says little about resource sharing.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you know a chaos test taught you anything?”</strong></p>
<p>I would ask what we expected before the run and what could have contradicted it. If the control stayed healthy and the trial failed, I'd repeat after undoing the fault. That gives me a concrete place to start investigating.</p>
<p><strong>“How do you pick the first target?”</strong></p>
<p>I'd pick a route with a clear user outcome and a small, isolated group. Then I'd try the stop path with no fault active. If I can't prove that the change expires independently, I'd keep the exercise local.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-2-tiem-loi">Next lesson</a> turns that plan into a small TCP experiment.</p>
`,
  vi: `
<p class="lead">Sáng thứ hai, trường mở lịch đặt phòng. Hôm trước đội mình đã thử cho một máy đọc dữ liệu ngừng hoạt động. Máy thay thế lên trong vài giây nên ai cũng yên tâm. Đến lúc mở lịch, sinh viên nhìn vòng tròn quay mãi. Khi danh sách phòng hiện ra thì chỗ cuối cùng đã có người đặt. Trong buổi thử, cả đội chỉ bấm giờ xem bao lâu có máy thay thế.</p>
<p>Bài này giúp bạn viết một dự đoán có thể bị chính số đo bác bỏ. Bạn sẽ chọn thứ cần đo từ phía sinh viên, giới hạn phạm vi thử và cho chương trình tự gỡ lỗi vừa tạo khi kết quả xuống dưới mức cho phép.</p>
<h3>Nhìn từ ngoài vào thì thế nào là bình thường?</h3>
<p>Đứng trước quán cơm, bạn đếm được bao nhiêu người nhận suất ăn, mỗi người chờ bao lâu. Bạn chẳng cần biết trong bếp có mấy người. Với dịch vụ đặt phòng, mình cũng bắt đầu từ chuyện sinh viên có nhận được danh sách dùng được trước lúc hết kiên nhẫn hay không.</p>
<p>Khoảng kết quả thường gặp ấy gọi là trạng thái ổn định (steady state). Bình thường vẫn có dao động. Muốn biết sáng thứ hai có gì lạ, hãy xem những buổi mở lịch có lượng người và loại yêu cầu tương tự. Số đo đêm chủ nhật ít người dùng khó giúp bạn trả lời.</p>
<p>Chỉ số mức dịch vụ (service level indicator, SLI) cho biết bao nhiêu lượt đạt yêu cầu. Mình tính một lượt tốt nếu trả đúng danh sách phòng trong vòng 200 mili giây. Hết hạn chờ, trả nhầm cơ sở hay trả muộn đều tính vào tổng lượt. Đếm ở phía gọi để cả những lượt mất hút cũng có mặt trong mẫu số.</p>
<p>Có 98 lượt tốt trong 100 lượt thì lấy 98 chia 100 rồi nhân 100, được 98 phần trăm. Với mẫu này, chỉ một lượt đổi kết quả cũng làm tỉ lệ nhích một điểm phần trăm. Nhớ điều đó khi bạn thấy hai lần chạy lệch nhau chút ít.</p>
<p>Trong lab, nội dung danh sách đã đúng sẵn nên mình chỉ đo thời gian. Với hệ thống đọc từ bản sao, bạn còn cần kiểm một lượt đặt vừa xác nhận có hiện ra đúng trạng thái hay không. Danh sách của hôm qua có thể trả về rất nhanh.</p>
<h3>Ghi giả thuyết trước khi xem kết quả</h3>
<p>Chuyện Netflix và Chaos Monkey đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-11-2-chaos-la-gi">bài nhập môn chaos engineering</a>. Trong <a href="https://principlesofchaos.org/">bản nguyên tắc chaos engineering</a>, người ta đề nghị chọn một kết quả quan sát được, đưa vào một biến cố giống ngoài đời rồi tìm chỗ kết quả của hai nhóm lệch nhau.</p>
<p>Với danh sách phòng, mình dự đoán cả hai nhóm vẫn có ít nhất 95 lượt tốt trong mỗi 100 lượt dù một máy đọc chậm đi. Hai nhóm nhận cùng loại yêu cầu. Chỉ đường đi của nhóm thử chịu thêm độ trễ. Ghi luôn cách xử lý nếu tới giờ mà bảng đo vẫn trống.</p>
<pre><code class="language-text">Cùng dữ liệu → nhóm đối chứng → đọc bình thường → đếm lượt tốt
             → nhóm thử       → thêm độ trễ     → đếm lượt tốt
                                                       ↓
                                          dừng, gỡ lỗi, đo lại</code></pre>
<p>Nhóm đối chứng (control group) giúp bạn nhận ra có chuyện khác đang xảy ra. Giả sử cả hai nhóm cùng tụt xuống 90 khi cơ sở dữ liệu dùng chung bận. Bạn có lý do để dừng và tìm hiểu. Tuy nhiên, mức chênh giữa hai nhóm lúc này chưa cho biết phần nào do độ trễ bạn thêm vào.</p>
<p>Nếu nhóm đối chứng vẫn như trước, chỉ nhóm thử xấu đi, hãy đo lại sau khi gỡ lỗi. Khoảng cách khép lại thì bạn có một đầu mối đáng theo. Lần sau có thể đổi vai hai nhóm để xem liệu đường đi chậm vốn đã nhận nhiều yêu cầu khó hơn hay chưa.</p>
<h3>Một máy chậm có thể ảnh hưởng tới ai?</h3>
<p>Bán kính ảnh hưởng (blast radius) là phạm vi có thể chịu thiệt nếu giả thuyết sai. Nghe nói chỉ thử một máy đọc, mình dễ nghĩ phạm vi nhỏ. Nhưng nếu mọi cơ sở dùng chung nhóm kết nối, vài lượt chờ máy ấy có thể chiếm hết chỗ mà đường đặt phòng cần dùng.</p>
<p>Vẽ đường đi từ người gọi tới dữ liệu rồi đánh dấu những chỗ dùng chung. Lần đầu, chọn tài khoản giả, dữ liệu riêng và tiến trình không gọi được tới nơi nhận đặt phòng thật. Đặt trần số lượt, giới hạn thời gian và một cách rút thay đổi độc lập với chương trình đang thử.</p>
<p>Tính cả khoảng trống giữa hai lần đo. Mỗi giây có mười lượt đọc, bộ theo dõi mất 30 giây mới phát hiện thì đã thêm 300 lượt. Gỡ lỗi mất năm giây nữa thì thêm 50 lượt. Vậy bạn cần tính tới 350 lượt ấy cùng số việc đã bắt đầu từ trước.</p>
<h3>Chương trình tự dừng khi gặp lô đầu tiên dưới ngưỡng</h3>
<p>Mỗi vòng tượng trưng cho một phút. Một tệp trong thư mục tạm bật lỗi. Ban đầu cả trăm lượt đều mất 80 mili giây. Mỗi vòng có thêm hai lượt bị cộng 150 mili giây, thành 230 mili giây cho mỗi lượt chậm.</p>
<p>Nhóm đối chứng tìm một tệp khác mà chương trình không tạo. Nhóm thử kiểm tệp STOP ở đầu mỗi vòng. Muốn thử dừng bằng tay, tạo tệp STOP trống trước khi chạy rồi bỏ chính tệp ấy đi để chạy bình thường. Nhấn Ctrl+C cũng khiến chương trình rời khối quản lý thư mục tạm và dọn phần đã tạo.</p>
<p>Lưu mã vào <code>nguyen-tac.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Lô đầu có 98 lượt đúng hạn, lô sau còn 96. Tới lô thứ ba chỉ còn 94, thấp hơn 95 nên vòng lặp dừng dù còn hai lượt thử. Nhóm đối chứng vẫn đạt 100. Phép kiểm cuối gọi lại cùng hàm tính thời gian sau khi tệp bật lỗi biến mất.</p>
<p>Kết quả này lặp lại được vì thời gian trong dữ liệu mẫu đã định sẵn. Bạn vừa kiểm được cách dừng và cách gỡ lỗi. Muốn biết một dịch vụ cụ thể chịu được tới đâu, hãy thay dữ liệu mẫu bằng số đo từ bản triển khai cô lập.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Đây là phiếu thử để cả đội xem trước. Phạm vi ghi đường được phép thay đổi. Nhóm đối chứng cho mình chỗ so sánh, còn giới hạn thời gian giúp kết thúc cả khi mọi số đo đều đẹp. Người đứng tên cần có cách dừng mà không phải đi qua chính đường đang thử.</p>
<p>Trong môi trường diễn tập, thử cho bộ đo bỏ qua một lần báo kết quả. Kiểm xem bộ điều khiển có rút quy tắc thêm trễ và một bên quan sát độc lập có thấy lượt đọc trở lại bình thường không. Nếu bộ điều khiển chết, quy tắc nên tự hết hiệu lực sau một khoảng ngắn nếu không được gia hạn.</p>
<h3>Khi kết quả chưa đủ để kết luận</h3>
<p>Lúc không có lượt nào, mình chẳng có mẫu số để tính tỉ lệ. Dù bảng theo dõi vẽ một đường xanh phẳng lì, dịch vụ có thể đã mất khả năng trả lời. Xem số lượt gọi và thời điểm nhận mẫu cuối trước khi đọc phần trăm.</p>
<p>Buổi thử năm phút cũng dễ bỏ sót lỗi chỉ xuất hiện lúc nhóm kết nối thay phiên sau mười phút. Ghi lại những gì đã diễn ra trong khoảng thử. Lần tới bạn có thể kéo dài thời gian hoặc cho nhóm kết nối trong lab thay phiên sớm hơn.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chọn ngưỡng CPU vì dễ đo. Máy đọc dành phần lớn thời gian chờ mạng nên CPU vẫn thấp dù sinh viên chờ mãi. Dùng số đo tài nguyên để tìm nguyên nhân, còn quyết định dừng nên dựa trên kết quả người gọi nhận được.</p>
<p>Một lỗi khác là báo xong ngay khi chương trình tạo lỗi thoát. Hàng đợi phía trên vẫn còn những lượt sắp hết hạn. Xem tuổi của yêu cầu cũ nhất và kiểm một lô mới trước khi kết thúc.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Cùng một phút chờ đo, lượng việc lọt vào tăng gấp mười. Đặt trần theo số lượt bên cạnh giới hạn thời gian. Tách số đo từng cơ sở để tình trạng xấu đi ở một nhóm nhỏ vẫn hiện rõ giữa hàng nghìn lượt tốt.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Quyền bật độ trễ có thể làm gián đoạn dịch vụ. Chỉ cấp cho vai chuyên trách, cố định đích, đặt hạn và ghi nhật ký. Dùng tài khoản thử để kiểm rằng vai chạy ứng dụng thường không tạo hay gia hạn được quy tắc.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Đổi ngưỡng thành 97 thì dừng ở lô nào?</p>
<details><summary>Xem cách tính</summary><p>Lô đầu đạt 98. Lô thứ hai còn 96, dưới 97 nên dừng ở phút hai. Lô kiểm lại vẫn đạt 100.</p></details>
<p><strong>Nâng cao.</strong> Đặt ngưỡng 94 và giải thích vì sao lô thứ ba vẫn qua.</p>
<details><summary>Xem cách làm</summary><p>Gọi trial với 94. Điều kiện dùng dấu nhỏ hơn nên bằng 94 vẫn được đi tiếp. Phút thứ tư còn 92, lúc này chương trình mới dừng.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một lượt đọc mà sinh viên cần. Ghi nhóm đối chứng, lỗi có thể gỡ, phạm vi tối đa và số đo khiến bạn dừng.</p>
<h3>Tự kiểm tra</h3>
<p>Một lô có 97 lượt đúng hạn và ba lượt hết hạn. SLI là bao nhiêu? A. 100 phần trăm. B. 97 phần trăm. C. 3 phần trăm.</p>
<details><summary>Đáp án</summary><p>B tính đủ mọi lượt. A bỏ mất các lượt hết hạn khỏi mẫu số. C là phần lượt lỗi.</p></details>
<p>Nếu bộ đo ngừng báo kết quả thì làm gì? A. Giữ số cũ. B. Kéo dài buổi thử. C. Gỡ quy tắc gây trễ.</p>
<details><summary>Đáp án</summary><p>C giới hạn tác động khi mất quan sát. A dựa vào dữ liệu cũ, còn B làm tăng phạm vi khi chưa có thêm bằng chứng.</p></details>
<p>Số nào kiểm được giả thuyết? A. Lượt đúng và kịp ở mỗi nhóm. B. Số máy đọc. C. Thời gian khởi động.</p>
<details><summary>Đáp án</summary><p>A đo kết quả đã hứa. B đếm tài nguyên, C chỉ đo một bước khôi phục.</p></details>
<p>Vì sao một máy đọc có thể ảnh hưởng rộng? A. Máy có dữ liệu riêng. B. Nhiều đường dùng chung nhóm kết nối. C. Máy ghi nhật ký từng lượt.</p>
<details><summary>Đáp án</summary><p>B cho độ trễ lan sang đường khác. A giúp cô lập, còn C chưa cho biết có tài nguyên nào dùng chung.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Làm sao biết lần thử chaos vừa rồi có ích?”</strong></p>
<p>Em hỏi trước buổi thử mình mong thấy gì và số nào có thể bác bỏ dự đoán. Nếu đối chứng vẫn tốt mà nhóm thử xấu đi, em đo lại sau khi gỡ lỗi. Từ đó em có chỗ cụ thể để tìm tiếp.</p>
<p><strong>“Em chọn thử ở đâu đầu tiên?”</strong></p>
<p>Em chọn một đường có kết quả rõ với người dùng và một nhóm nhỏ cô lập được. Em thử nút dừng trước khi bật lỗi. Nếu chưa chứng minh được thay đổi tự hết hạn, em giữ buổi thử trong lab.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-11-2-tiem-loi">Bài kế tiếp</a> sẽ dùng kế hoạch ấy để thử một kết nối TCP.</p>
`,
});
