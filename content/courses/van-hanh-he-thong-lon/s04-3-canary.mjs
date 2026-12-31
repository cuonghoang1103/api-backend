import { bai } from './s03-bai.mjs';

export default bai({
  slug: 'vhl-4-3-canary',
  title: "4.3 — Canary releases with automatic analysis: 1% → 10% → 100% and when to stop|||4.3 — Phát hành canary có phân tích tự động: 1% → 10% → 100% và khi nào dừng",
  description: "Tách nhóm người dùng ổn định, đặt tiêu chí dừng bằng SLI và phân biệt mẫu quá nhỏ với bằng chứng cần lùi bản ngay.",
  file: 'canary.py',
  output: `
stable 1 50 0 hold
stable 1 500 0 advance
stable 10 5000 9 advance
stable 100 50000 101 advance
regression 1 50 0 hold
regression 1 500 0 advance
regression 10 5000 113 stop
tiny hold
severe stop
`,
  real: { file: 'chon-nhom.mjs', output: `
1 accounts 97 lost 0
10 accounts 963 lost 0
100 accounts 10000 lost 0
`,
  },
  en: `
<p class="lead">At 14:00 the team releases a new booking service to one percent of accounts. A minute later the dashboard is green. The release engineer wants to go straight to everyone. A colleague opens the trace list and finds that the new service has handled just two bookings. Neither used a room with an equipment deposit.</p>
<p>You will build a decision rule that can wait for evidence, stop on a clear fault and allow a wider release when the results are good enough. You'll also choose the people who get the first version and check whether the same people stay in the group.</p>
<h3>What are we testing?</h3>
<p>A <strong>canary release</strong> gives a small group the new version while the rest continue on the previous one. The old group is a useful comparison because it is working under the same conditions. If the database slows down for both groups, compare the two before blaming the new code.</p>
<p>A booking service may support a simple room, a room with a deposit and a room that needs approval. If the new version changes deposit handling, a hundred ordinary bookings can all succeed without exercising the changed path. Include the relevant journey in the release decision.</p>
<p>You can choose a percentage of requests, or keep a percentage of users together. With a single public read, sending individual calls to different versions can be reasonable. A student who starts a booking on one version and finishes it on another may lose the draft. Use a stable key for a journey that needs continuity.</p>
<pre><code class="language-text">Account → stable group → old version → measure outcome
                       ↘ new version → measure outcome
                                    ↓
                            hold / stop / advance</code></pre>
<h3>Choose a result that matters</h3>
<p>An indicator of service quality, or <strong>SLI</strong>, can count the fraction of eligible bookings resolved correctly within five seconds. In this example a confirmed booking and a correct refusal for a full room can both be good outcomes. An unexpected error or a decision after five seconds counts against the indicator.</p>
<p>Suppose the new group finishes 495 of 500 correctly on time. Its SLI is 495 ÷ 500 = 99%. The old group has 998 good outcomes out of 1,000, or 99.8%. Both may meet a 99% target. The new group is still 0.8 percentage points worse. Decide before the release whether that difference is acceptable.</p>
<p>Look at the mix of users too. If the old group has mostly simple bookings and the new group has a large share of deposit cases, compare the same kind of booking in both. A global comparison can make a perfectly good release look bad, or hide a real regression.</p>
<h3>How much evidence is enough?</h3>
<p>Zero failures in two calls feels reassuring. Suppose the true failure probability were one percent and attempts independent. The chance of seeing no failures in two calls would be 0.99 × 0.99 = 98.01%. Even a faulty release could easily look fine.</p>
<p>With 300 independent calls, the same calculation gives 0.99 to the power of 300, about 4.9%. That gives you a reason to wait for hundreds of calls in this example. It does not establish that every path is safe. Requests from the same account or machine can share a single cause of failure, so the independence assumption can be too optimistic.</p>
<p>Set a minimum number of completed journeys and a minimum observation period. The second is the <strong>bake time</strong>. It lets you catch delayed failures such as a job that runs every ten minutes. If a relevant job runs hourly, a ten-minute hold can completely miss it. If traffic is low, use a controlled test of the changed path and keep the rollout small until you have enough evidence.</p>
<h3>Run a decision rule</h3>
<p>Save <code>canary.py</code> and run it with Python 3. The example uses a fixed baseline of 0.2% bad outcomes. At 100% this is a historical reference because there is no old group left. I ran it three times with Python 3.15.2. Different random draws can change individual counts. The random seed is 43, and each line is a separate observation window.</p>
<p>A severe signal stops the rollout immediately. Here that means at least five bad outcomes and a failure fraction above three percent. Otherwise the rule waits for at least 500 observations and ten minutes. With both conditions met, it stops if the SLI falls below 99% or the error fraction exceeds the reference by more than half a percentage point. The thresholds are choices for this exercise.</p>
<!-- lab -->
<p>Read the columns as group, intended share, completed observations, bad outcomes and decision. Both versions have no errors in the first fifty observations. Both must wait. At 500 observations the rule lets them advance.</p>
<p>At ten percent, the stable version has nine bad outcomes out of 5,000. That is 0.18%, below the reference. The regression has 113 out of 5,000, or 2.26%. The SLI falls to 97.74% and the difference from the reference is 2.06 percentage points. The rule stops before full rollout.</p>
<p>The last two lines illustrate a deliberate choice. One failure in two calls leaves us waiting. Five in twenty stops the rollout. A verified duplicate charge or a breach of access control would stop my release even after one occurrence. Such a rule needs a separate signal and an owner who can investigate it.</p>
<h3>Putting it into a real system</h3>
<p>Save the next file as <code>chon-nhom.mjs</code> and run it with Node 22 or later. It assigns each of ten thousand test accounts a number from zero through 9,999. The release identifier stays fixed across stages. I ran it three times and got the same groups.</p>
<!-- real -->
<p>The digest gives a repeatable value for the account and release. The threshold for one percent is 100. Raising it to 1,000 keeps the original members and adds more. In this sample there are 97 accounts at the first stage and 963 at the second. The actual traffic share may differ if some accounts book much more often.</p>
<p>Use the authenticated account or a stable journey identifier at the routing point. Record the version that served the request. If you change the release identifier between stages, the groups can change. Try that in the script and count lost members before putting a change into service.</p>
<h3>Common mistakes</h3>
<p>A team treats missing measurements as zero failures and advances automatically. If the new build stopped reporting metrics, the server could be broken and the graph empty. Require recent data from both groups and hold the release if the measurement path is uncertain.</p>
<p>Another team checks only the new version's error rate. If both groups deteriorate, an automatic rollback may do nothing. Pause expansion, test the shared dependency and keep the old version available until the cause is clearer.</p>
<p>In July 2024, a CrowdStrike content update caused failures on Windows systems. For our release plan, the lesson is to stage data and content changes as carefully as program changes. Keep the next group untouched until the first group has had time to reveal a problem.</p>
<h3>When the fleet grows tenfold</h3>
<p>One percent of a million accounts can already affect ten thousand people. Set an absolute exposure limit as well as a percentage. Start with a small representative group and check regional coverage. A release that has only seen the easiest traffic should wait before it reaches a busy region.</p>
<h3>Abuse and defence</h3>
<p>A public request header that selects the new version lets callers choose a path that may be less tested. Make the routing decision on the server. Keep authentication and permission checks identical across versions and verify them with test accounts in both groups.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Does a window of 500 calls with four failures pass after ten minutes?</p>
<details><summary>Show the calculation</summary><p>Four in 500 is 0.8%. The SLI is 99.2%, but the difference from the reference is 0.6 percentage points. The rule stops.</p></details>
<p><strong>Advanced.</strong> Make the regression appear at the first stage. Find the earliest decision to stop.</p>
<details><summary>One solution</summary><p>Replace the regression rate function with lambda share: 0.025. The first fifty calls can produce a small sample, so inspect the severe condition first. With this seed the first window holds with one failure and the 500-call window stops with thirteen.</p></details>
<p><strong>LabFlow.</strong> Choose a new booking rule and define a cohort, a minimum count, an observation period and an outcome that would stop the release immediately. Include a test of the path that actually changed.</p>
<h3>Check your understanding</h3>
<p>1. What should happen after two good calls? A. Promote to all. B. Hold for evidence. C. Declare the target met.</p>
<details><summary>Answer</summary><p>B fits the small sample. A and C assume that two observations represent the whole release.</p></details>
<p>2. Which group assignment preserves a booking journey? A. A stable account key. B. A fresh random draw per call. C. The time of each request.</p>
<details><summary>Answer</summary><p>A keeps a user together. B and C may change the route halfway through a booking.</p></details>
<p>3. Both groups slow down together. What should you check? A. Only the new code. B. Only the release date. C. Shared dependencies.</p>
<details><summary>Answer</summary><p>C can explain both groups. A overlooks the control group. B gives timing without a cause.</p></details>
<p>4. Which result stops this exercise immediately? A. Zero failures in fifty. B. Five failures in twenty. C. One failure in two.</p>
<details><summary>Answer</summary><p>B meets both severe thresholds. A has no failures. C has too few failures for that particular rule.</p></details>
<h3>At an interview</h3>
<p><strong>“How long should a canary run?”</strong></p>
<p>“I'd ask when the changed path actually runs. If a background job starts once an hour, I'd want to see it finish. I'd also set a minimum number of completed journeys so a quiet hour doesn't count as a successful trial.”</p>
<p><strong>“What do you do after the stop signal?”</strong></p>
<p>“I'd keep new users off that version, check the old version can still handle the data and verify that the affected journey recovers. Then I'd look at the requests already in progress and any side effects we need to reconcile.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Lesson 4.4</a>, both versions share a database while its structure changes.</p>
`,
  vi: `
<p class="lead">Hai giờ chiều, đội bạn cho một phần trăm tài khoản dùng dịch vụ đặt phòng mới. Một phút sau bảng theo dõi xanh hết. Người phát hành muốn mở luôn cho tất cả. Bạn bên cạnh mở danh sách yêu cầu ra xem thì thấy bản mới vừa xử lý đúng hai lượt đặt. Cả hai đều đặt phòng không cần tiền cọc thiết bị.</p>
<p>Bạn sẽ viết luật biết lúc nào nên chờ thêm, lúc nào cần dừng và khi nào đủ căn cứ để mở rộng. Bạn cũng sẽ chọn nhóm dùng bản đầu tiên rồi kiểm tra xem qua mỗi bậc có ai bị rơi khỏi nhóm không.</p>
<h3>Mình đang thử điều gì?</h3>
<p><strong>Phát hành canary</strong> cho một nhóm nhỏ dùng bản mới trong lúc phần còn lại dùng bản cũ. Nhóm cũ giúp bạn so sánh vì cùng làm việc trong điều kiện tương tự. Nếu cả hai cùng chậm khi cơ sở dữ liệu đuối sức, hãy xem cả hai trước khi kết luận do mã mới.</p>
<p>Dịch vụ có thể cho đặt phòng thường, phòng cần cọc và phòng phải xin duyệt. Nếu bản mới sửa cách thu cọc thì một trăm lượt đặt thường đều thành công vẫn chưa thử tới chỗ vừa sửa. Hãy đưa đúng hành trình ấy vào điều kiện cho mở rộng.</p>
<p>Bạn có thể chia theo tỉ lệ lượt gọi hoặc giữ một nhóm người dùng cố định. Với lượt đọc công khai đơn lẻ, chia từng yêu cầu qua các bản có thể hợp lý. Sinh viên bắt đầu đặt ở bản này rồi kết thúc ở bản khác có khi mất phần đã nhập. Dùng khoá ổn định cho hành trình cần liền mạch.</p>
<pre><code class="language-text">Tài khoản → nhóm cố định → bản cũ → đo kết quả
                         ↘ bản mới → đo kết quả
                                         ↓
                               chờ / dừng / mở rộng</code></pre>
<h3>Chọn kết quả có ý nghĩa</h3>
<p>Chỉ số chất lượng dịch vụ (SLI) có thể đếm tỉ lệ lượt đặt đủ điều kiện được quyết định đúng trong năm giây. Ở đây, xác nhận có chỗ và báo hết chỗ đúng đều có thể tính là tốt. Lỗi bất ngờ hoặc quyết định sau năm giây đều làm chỉ số giảm.</p>
<p>Giả sử nhóm mới xử lý đúng hạn 495 trên 500 lượt. SLI bằng 495 ÷ 500 = 99%. Nhóm cũ có 998 lượt tốt trên 1.000, tức 99,8%. Cả hai đều có thể đạt mục tiêu 99%, nhưng nhóm mới kém 0,8 điểm phần trăm. Trước khi phát hành, bạn cần thống nhất chênh lệch ấy có chấp nhận được không.</p>
<p>Xem cả thành phần mỗi nhóm. Nếu nhóm cũ chủ yếu đặt phòng thường mà nhóm mới có nhiều lượt cần cọc, hãy so cùng loại đặt phòng. Số chung có thể làm một bản tốt trông có vẻ lỗi hoặc che mất lỗi thật.</p>
<h3>Bao nhiêu dữ liệu thì đủ?</h3>
<p>Hai lượt đều tốt nghe khá yên tâm. Giả sử xác suất lỗi thật là một phần trăm và các lượt độc lập. Xác suất không thấy lỗi trong hai lượt là 0,99 × 0,99 = 98,01%. Ngay cả bản có lỗi cũng rất dễ qua được phép thử ấy.</p>
<p>Với 300 lượt độc lập, phép tính tương tự cho 0,99 mũ 300, xấp xỉ 4,9%. Đây là một lý do để đợi tới hàng trăm lượt trong ví dụ này. Bạn vẫn chưa biết mọi đường đi đều an toàn. Các yêu cầu từ cùng tài khoản hoặc cùng máy có thể gặp chung nguyên nhân lỗi, nên giả định độc lập có thể quá lạc quan.</p>
<p>Đặt cả số hành trình hoàn tất tối thiểu lẫn thời gian quan sát tối thiểu. Khoảng đợi ấy gọi là <strong>thời gian ủ</strong> (bake time). Nó giúp bạn thấy lỗi tới muộn, chẳng hạn công việc chạy mười phút một lần. Nếu việc liên quan chạy mỗi giờ thì đợi mười phút có thể bỏ qua hẳn. Lúc vắng khách, hãy thử có kiểm soát đúng phần vừa sửa và giữ nhóm nhỏ tới khi đủ bằng chứng.</p>
<h3>Chạy luật ra quyết định</h3>
<p>Lưu <code>canary.py</code> rồi chạy bằng Python 3. Ví dụ dùng mốc so sánh cố định 0,2% lượt xấu. Đến bậc 100% thì đây là mốc lịch sử vì không còn nhóm cũ. Mình chạy ba lần trên Python 3.15.2. Dãy ngẫu nhiên khác có thể làm đổi số đếm. Hạt giống là 43, mỗi dòng ứng với một khoảng đo riêng.</p>
<p>Tín hiệu nghiêm trọng khiến hệ thống dừng ngay. Ở đây là có ít nhất năm lượt xấu và tỉ lệ lỗi trên ba phần trăm. Nếu chưa tới mức đó, luật đợi đủ 500 lượt và mười phút. Đủ cả hai thì dừng nếu SLI dưới 99% hoặc tỉ lệ lỗi cao hơn mốc so sánh quá nửa điểm phần trăm. Các ngưỡng này do mình chọn cho bài thử.</p>
<!-- lab -->
<p>Đọc lần lượt tên nhóm, tỉ lệ dự kiến, số lượt hoàn tất, số lượt xấu và quyết định. Cả hai bản đều không lỗi trong năm mươi lượt đầu. Cả hai phải đợi. Tới 500 lượt, luật cho phép mở rộng.</p>
<p>Ở bậc mười phần trăm, bản ổn định có chín lượt xấu trên 5.000, tức 0,18%, thấp hơn mốc so sánh. Bản có lỗi phát sinh thêm (regression) có 113 trên 5.000, tức 2,26%. SLI còn 97,74%, chênh lệch tỉ lệ lỗi là 2,06 điểm phần trăm. Luật dừng trước khi mở cho tất cả.</p>
<p>Hai dòng cuối cho thấy một lựa chọn có chủ đích. Một lỗi trong hai lượt thì chờ. Năm lỗi trong hai mươi lượt thì dừng. Nếu xác minh được một lần thu tiền trùng hay lộ quyền truy cập, mình sẽ dừng ngay cả khi mới gặp một lần. Luật ấy cần tín hiệu riêng và người chịu trách nhiệm điều tra.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lưu đoạn tiếp theo thành <code>chon-nhom.mjs</code>, chạy bằng Node 22 trở lên. Mã gán mỗi tài khoản trong mười nghìn tài khoản thử một số từ 0 tới 9.999. Mã đợt phát hành giữ nguyên qua các bậc. Mình chạy ba lần đều được cùng nhóm.</p>
<!-- real -->
<p>Hàm băm cho giá trị lặp lại được theo tài khoản và đợt phát hành. Ngưỡng một phần trăm là 100. Nâng lên 1.000 thì giữ được người cũ và thêm người mới. Mẫu này có 97 tài khoản ở bậc đầu, 963 ở bậc sau. Tỉ lệ lượt gọi thực tế có thể khác nếu vài người đặt nhiều hơn hẳn.</p>
<p>Dùng tài khoản đã xác thực hoặc mã hành trình ổn định ở nơi định tuyến. Ghi bản thực sự phục vụ. Nếu đổi mã đợt giữa chừng, thành viên nhóm có thể đổi. Thử làm trong mã rồi đếm người bị rơi trước khi đưa thay đổi vào dùng.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội coi thiếu số đo là không có lỗi rồi tự mở rộng. Nếu bản mới ngừng gửi chỉ số, máy có thể hỏng mà đồ thị trống trơn. Yêu cầu dữ liệu mới từ cả hai nhóm và tạm giữ nguyên khi đường đo chưa đáng tin.</p>
<p>Đội khác chỉ kiểm tỉ lệ lỗi bản mới. Nếu cả hai nhóm cùng xấu đi, lùi bản có thể chẳng giúp gì. Dừng mở rộng, thử dịch vụ chung và giữ bản cũ sẵn sàng đến khi rõ hơn.</p>
<p>Tháng 7/2024, một bản cập nhật nội dung của CrowdStrike gây sự cố trên máy Windows. Với kế hoạch của mình, bạn cần chia đợt cả khi đổi dữ liệu và nội dung. Giữ nguyên nhóm tiếp theo cho đến khi nhóm đầu có đủ thời gian bộc lộ vấn đề.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một phần trăm của một triệu tài khoản là mười nghìn người. Đặt thêm trần số người chịu ảnh hưởng. Bắt đầu bằng nhóm nhỏ có đủ tình huống cần thử rồi kiểm tra từng vùng. Bản chỉ mới gặp lượt dễ nên đợi thêm trước khi sang vùng bận.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Nếu khách tự chọn bản qua một trường trong yêu cầu, họ có thể đi vào nhánh ít được thử hơn. Hãy quyết định ở máy chủ. Giữ kiểm tra danh tính và quyền giống nhau giữa các bản, thử bằng tài khoản ở cả hai nhóm.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Sau mười phút, 500 lượt có bốn lỗi thì có qua không?</p>
<details><summary>Xem cách tính</summary><p>Bốn trên 500 là 0,8%. SLI đạt 99,2%, nhưng chênh với mốc so sánh tới 0,6 điểm phần trăm. Luật dừng.</p></details>
<p><strong>Nâng cao.</strong> Cho lỗi xuất hiện ngay bậc đầu. Tìm lúc sớm nhất luật quyết định dừng.</p>
<details><summary>Xem một cách làm</summary><p>Đổi hàm tỉ lệ của regression thành lambda share: 0.025. Kiểm điều kiện nghiêm trọng ở năm mươi lượt đầu. Với hạt giống này, khoảng đầu có một lỗi nên vẫn chờ, khoảng 500 lượt có mười ba lỗi thì dừng.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một quy tắc đặt phòng mới, xác định nhóm thử, số lượt tối thiểu, thời gian quan sát và tình huống phải dừng ngay. Gợi ý là thử đúng đường vừa thay đổi.</p>
<h3>Tự kiểm tra</h3>
<p>1. Hai lượt đều tốt thì làm gì? A. Mở cho tất cả. B. Chờ thêm bằng chứng. C. Công bố đạt mục tiêu.</p>
<details><summary>Đáp án</summary><p>B hợp với mẫu nhỏ. A và C coi hai lần quan sát là đại diện cho cả đợt.</p></details>
<p>2. Cách nào giữ hành trình đặt phòng liền mạch? A. Khoá tài khoản ổn định. B. Bốc thăm từng lượt. C. Giờ gửi mỗi lượt.</p>
<details><summary>Đáp án</summary><p>A giữ người dùng trong nhóm. B và C có thể đổi đường giữa lúc đặt.</p></details>
<p>3. Cả hai nhóm cùng chậm. Nên kiểm gì? A. Chỉ mã mới. B. Chỉ ngày phát hành. C. Dịch vụ dùng chung.</p>
<details><summary>Đáp án</summary><p>C có thể giải thích cả hai nhóm. A bỏ qua nhóm đối chứng. B chỉ cho biết thời gian.</p></details>
<p>4. Trường hợp nào khiến luật trong bài dừng ngay? A. Không lỗi trong năm mươi lượt. B. Năm lỗi trong hai mươi lượt. C. Một lỗi trong hai lượt.</p>
<details><summary>Đáp án</summary><p>B đạt cả hai ngưỡng nghiêm trọng. A không có lỗi. C chưa đủ số lỗi theo luật này.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Canary nên chạy bao lâu?”</strong></p>
<p>“Em hỏi xem lúc nào phần vừa sửa thực sự chạy. Nếu việc nền mỗi giờ mới bắt đầu, em muốn thấy nó chạy xong. Em còn đặt số hành trình tối thiểu để một giờ vắng khách không tự biến thành phép thử thành công.”</p>
<p><strong>“Có tín hiệu dừng rồi em làm gì?”</strong></p>
<p>“Em ngừng đưa người mới sang bản đó, kiểm tra bản cũ còn xử lý được dữ liệu và xem hành trình bị lỗi đã phục hồi chưa. Sau đó em xem các yêu cầu đang dở và những thay đổi cần đối soát.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-4-migration">Bài 4.4</a>, hai bản cùng dùng một cơ sở dữ liệu đang đổi cấu trúc.</p>
`,
});
