export default {
  "title": "13.4 — Postmortem, operations report and defending your work|||13.4 — Postmortem, báo cáo vận hành và bảo vệ dự án",
  "slug": "vhl-13-4-postmortem-bao-ve",
  "type": "LESSON",
  "isFreePreview": true,
  "description": "Postmortem không đổ lỗi cho buổi diễn tập, Báo cáo SLO, chi phí, năng lực, Việc cần làm có người và hạn.",
  content: `
<div class="ml-en">
<h2>13.4 — Postmortem, operations report and defending your work</h2>
<p class="lead">You have a graph with a gap, a recovery that took longer than planned and a release you stopped. A reviewer asks whether the project was successful. Show what you learned from the run and what you would change before the next opening.</p>
<h3>Write a blameless postmortem</h3>
<p>Choose one incident and label it as a drill. Separate observed facts from inferences. Describe what the operator could see at the time. If an action looked reasonable then, explain why. Identify the missing control or misleading signal that made the decision difficult.</p>
<pre><code class="language-text">Run and environment ___
Impact on each journey ___
Timeline and evidence references ___
Trigger and contributing conditions ___
What helped, what delayed recovery ___
Unknowns and competing explanations ___
Prevention and verification ___</code></pre>
<table><tr><th>Action</th><th>Owner</th><th>Due date</th><th>Acceptance test</th><th>Evidence link</th></tr>
<tr><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>A task to improve monitoring is hard to close. Specify a condition to reproduce, who should receive the alert and how you will measure delivery. Make one person accountable for each task.</p>
<h3>One page for the service owner</h3>
<pre><code class="language-text">Period, scope, build and test data ___
SLO by journey, actual SLI and remaining budget ___
Peak demand, sustainable capacity and headroom ___
Cost, currency, period and cost per successful booking ___
Changes, reversals and unresolved risks ___
Next decision, owner and date ___</code></pre>
<p>Separate observed expenditure from estimates. State the price assumptions and the number of successful bookings used as the divisor. For zero bookings leave the unit cost undefined. Keep the raw traces in an appendix.</p>
<h3>Score out of 100</h3>
<p>Give each row 20, 10 or zero points. Choose the highest level supported by evidence. A failed experiment can earn full marks when the evidence is complete and the decision follows the original criteria.</p>
<table><tr><th>Area</th><th>20 points</th><th>10 points</th><th>0 points</th></tr>
<tr><td>Preparation</td><td>Three measurable promises, tested forecast and reviewed procedures</td><td>Plan exists with untested assumptions</td><td>No usable plan</td></tr>
<tr><td>Peak</td><td>Minute counts reconcile and capacity limits are justified</td><td>Partial counts or missing baseline</td><td>No trace</td></tr>
<tr><td>Change</td><td>Both changes have prior limits and verified outcomes</td><td>One change has evidence</td><td>Neither can be reconstructed</td></tr>
<tr><td>Drill</td><td>Three timelines with detection, recovery or documented failure and verification</td><td>Some events or checks missing</td><td>No timed run</td></tr>
<tr><td>Report</td><td>Evidence, uncertainty, costs and owned actions are traceable</td><td>Report lacks a key measure or owner</td><td>No report</td></tr></table>
<h3>Ten questions for your defence</h3>
<details><summary>1. Why these three journeys?</summary><p>Connect each to a user consequence and a measurable outcome.</p></details>
<details><summary>2. Which requests count against the objective?</summary><p>Account for timeouts, valid refusals and exclusions using the raw log.</p></details>
<details><summary>3. Where does the forecast fail?</summary><p>Show an assumption, a measured difference and a revised limit.</p></details>
<details><summary>4. Why stop or continue the canary?</summary><p>Show the rule written beforehand and the two groups at the same load.</p></details>
<details><summary>5. What did the migration block?</summary><p>Supply timing evidence, compatibility checks and the limits of the test.</p></details>
<details><summary>6. How much data could be lost?</summary><p>Name the last confirmed write and show what survived recovery.</p></details>
<details><summary>7. How did you contain the exposure?</summary><p>Demonstrate rejection of old access and successful replacement access.</p></details>
<details><summary>8. Did the cache recover?</summary><p>Compare store reads and hit rates over comparable intervals.</p></details>
<details><summary>9. What would another unit of capacity cost?</summary><p>State the pricing basis, uncertainty and expected improvement.</p></details>
<details><summary>10. Which conclusion would you challenge?</summary><p>Identify a weak assumption and a repeatable test that could overturn it.</p></details>
<h3>Credit and limitations</h3>
<p>Record which tools helped and what you checked yourself. For AI assistance, name the task, the suggested change, the evidence used to accept or reject it and any remaining doubts. Mark incomplete work explicitly. Redact credentials and identifiers before sharing anything.</p>
<h3>Three lines for a résumé</h3>
<pre><code class="language-text">Operated ___ in a local exercise at ___ measured requests/s, tracking ___ over ___.
Tested ___ against ___, observed ___ and decided ___.
Rehearsed ___, detected it in ___ and verified recovery in ___ using ___.</code></pre>
<p>Fill the gaps from your own evidence. If recovery was incomplete, describe the finding and the follow-up instead. Label simulations as simulations. A local peak says little about the number of real users a production service could support.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-5-quiz">Next lesson</a> contains thirty decisions drawn from the rest of the course.</p>
</div>
<div class="ml-vi">
<h2>13.4 — Postmortem, báo cáo vận hành và bảo vệ dự án</h2>
<p class="lead">Bạn có đồ thị bị khuyết, một lần hồi phục lâu hơn dự kiến và một đợt phát hành phải dừng. Người xem hỏi dự án có thành công không. Hãy cho họ thấy bạn học được gì từ lần chạy và sẽ sửa gì trước buổi mở lịch tiếp theo.</p>
<h3>Viết postmortem không đổ lỗi</h3>
<p>Chọn một sự cố và ghi rõ đây là diễn tập. Tách điều quan sát được khỏi suy luận. Mô tả người trực nhìn thấy gì lúc quyết định. Nếu hành động lúc ấy có vẻ hợp lý, giải thích vì sao. Tìm chốt kiểm còn thiếu hoặc tín hiệu dễ khiến người trực hiểu nhầm.</p>
<pre><code class="language-text">Lần chạy và môi trường ___
Ảnh hưởng lên từng hành trình ___
Dòng thời gian và nơi xem bằng chứng ___
Tác nhân khởi đầu và điều kiện góp phần ___
Điều giúp ích, điều làm chậm hồi phục ___
Điều chưa biết và các giả thuyết khác ___
Cách phòng và phép kiểm lại ___</code></pre>
<table><tr><th>Việc cần làm</th><th>Người phụ trách</th><th>Hạn</th><th>Phép nghiệm thu</th><th>Nơi xem bằng chứng</th></tr>
<tr><td>___</td><td>___</td><td>___</td><td>___</td><td>___</td></tr></table>
<p>Một việc ghi chung chung là cải thiện theo dõi thì khó đóng. Hãy ghi tình huống cần tái hiện, ai phải nhận cảnh báo và cách đo thời gian chuyển tin. Mỗi việc cần một người chịu trách nhiệm tới cùng.</p>
<h3>Một trang cho người phụ trách dịch vụ</h3>
<pre><code class="language-text">Khoảng đo, phạm vi, bản dựng và dữ liệu thử ___
SLO từng hành trình, SLI thực tế và ngân sách lỗi còn lại ___
Đỉnh tải, sức phục vụ bền vững và phần dư ___
Chi phí, đơn vị tiền, kỳ tính và chi phí mỗi lượt đặt thành công ___
Thay đổi, lần quay lại và rủi ro còn tồn tại ___
Quyết định tiếp theo, người phụ trách và ngày ___</code></pre>
<p>Tách khoản đã chi khỏi ước tính. Ghi giả định về giá và số lượt đặt thành công dùng làm mẫu số. Nếu chưa có lượt nào thành công, để chi phí đơn vị ở trạng thái chưa xác định. Đưa số đo gốc vào phụ lục.</p>
<h3>Thang 100 điểm</h3>
<p>Mỗi dòng nhận 20, 10 hoặc không điểm. Chọn mức cao nhất có đủ bằng chứng. Một lần thử thất bại vẫn có thể đạt tối đa nếu hồ sơ đầy đủ và quyết định đúng theo tiêu chí ban đầu.</p>
<table><tr><th>Phần</th><th>20 điểm</th><th>10 điểm</th><th>0 điểm</th></tr>
<tr><td>Chuẩn bị</td><td>Ba lời hứa đo được, dự báo đã thử, hướng dẫn đã duyệt</td><td>Có kế hoạch nhưng còn giả định chưa thử</td><td>Thiếu kế hoạch dùng được</td></tr>
<tr><td>Đỉnh tải</td><td>Đối chiếu đủ lượt từng phút, giải thích được giới hạn</td><td>Thiếu lượt hoặc thiếu đường nền</td><td>Không có số đo</td></tr>
<tr><td>Thay đổi</td><td>Cả hai thay đổi có ngưỡng trước và kết quả đã kiểm</td><td>Có bằng chứng cho một thay đổi</td><td>Không lần lại được cả hai</td></tr>
<tr><td>Diễn tập</td><td>Ba dòng thời gian có phát hiện, hồi phục hoặc ghi rõ thất bại và phép kiểm</td><td>Thiếu biến cố hoặc phép kiểm</td><td>Không bấm giờ</td></tr>
<tr><td>Báo cáo</td><td>Lần được bằng chứng, điều chưa chắc, chi phí và việc có chủ</td><td>Thiếu số đo chính hoặc người phụ trách</td><td>Không có báo cáo</td></tr></table>
<h3>Mười câu hỏi khi bảo vệ</h3>
<details><summary>1. Vì sao chọn ba hành trình này?</summary><p>Nối từng hành trình với hậu quả cho người dùng và kết quả đo được.</p></details>
<details><summary>2. Lượt nào tính vào mục tiêu?</summary><p>Giải thích lượt hết hạn, từ chối hợp lệ và lượt bị loại bằng nhật ký gốc.</p></details>
<details><summary>3. Dự báo sai ở đâu?</summary><p>Chỉ ra giả định, chênh lệch đo được và giới hạn đã sửa.</p></details>
<details><summary>4. Vì sao dừng hay tiếp tục canary?</summary><p>Đưa quy tắc viết trước và số đo hai nhóm ở cùng mức tải.</p></details>
<details><summary>5. Migration chặn việc gì?</summary><p>Đưa số đo thời gian, phép kiểm tương thích và giới hạn lần thử.</p></details>
<details><summary>6. Có thể mất bao nhiêu dữ liệu?</summary><p>Chỉ ra lượt ghi cuối đã xác nhận và dữ liệu còn lại sau phục hồi.</p></details>
<details><summary>7. Đã giới hạn tác động của việc lộ khoá thế nào?</summary><p>Chứng minh quyền cũ bị từ chối và quyền mới dùng được.</p></details>
<details><summary>8. Bộ đệm đã hồi phục chưa?</summary><p>So lượt đọc xuống kho và tỉ lệ trúng trong các khoảng tương đương.</p></details>
<details><summary>9. Thêm một đơn vị năng lực tốn bao nhiêu?</summary><p>Nêu căn cứ tính giá, điều chưa chắc và lợi ích dự kiến.</p></details>
<details><summary>10. Em muốn kiểm lại kết luận nào?</summary><p>Nêu giả định yếu và phép thử có thể bác bỏ nó.</p></details>
<h3>Ghi công cụ và giới hạn</h3>
<p>Ghi công cụ nào đã giúp và phần nào bạn tự kiểm. Nếu dùng AI, nêu việc đã nhờ, thay đổi được đề xuất, bằng chứng khiến bạn nhận hay bỏ đề xuất và điều còn nghi ngờ. Đánh dấu rõ phần chưa làm được. Che thông tin đăng nhập và mã định danh trước khi chia sẻ.</p>
<h3>Ba dòng trong CV</h3>
<pre><code class="language-text">Vận hành ___ trong buổi thử cục bộ ở mức đo được ___ lượt/giây, theo dõi ___ trong ___.
Thử ___ theo tiêu chí ___, quan sát ___ và quyết định ___.
Diễn tập ___, phát hiện sau ___ và xác nhận hồi phục sau ___ bằng ___.</code></pre>
<p>Điền từ bằng chứng của mình. Nếu chưa hồi phục xong, hãy mô tả phát hiện và việc tiếp theo. Ghi rõ phần mô phỏng. Đỉnh tải trên máy cá nhân chưa cho biết dịch vụ thật phục vụ được bao nhiêu người.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-13-5-quiz">Bài kế tiếp</a> gồm 30 tình huống và câu hỏi từ các chương trước.</p>
</div>
`,
};
