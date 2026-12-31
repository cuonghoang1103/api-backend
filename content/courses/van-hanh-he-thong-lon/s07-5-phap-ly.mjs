import { bai, code } from './s03-bai.mjs';

const example = `
SELECT request_id, reply_due, action_due
FROM privacy_requests
WHERE (replied_at IS NULL AND reply_due <= now())
   OR (completed_at IS NULL AND action_due <= now())
ORDER BY LEAST(reply_due, action_due);
`;

export default bai({
  title: "7.5 — Vietnam’s personal data rules in practice: Law 91/2025/QH15, consent, rights and breach notices|||7.5 — Pháp luật Việt Nam về dữ liệu cá nhân: Luật 91/2025/QH15, đồng ý, quyền và thông báo vi phạm",
  slug: 'vhl-7-5-phap-ly',
  description: "Áp dụng Luật 91/2025/QH15, Nghị định 356/2025/NĐ-CP và 330/2026/NĐ-CP vào luồng đồng ý, yêu cầu của người dùng và thông báo vi phạm.",
  file: 'phap-ly.py',
  output: `
received 2026-06-05 reply 2026-06-10
withdraw 2026-06-20 2026-06-25 2026-07-10
access 2026-06-15 2026-06-20 2026-06-30
delete 2026-06-25 2026-07-05 2026-07-25
second_extension rejected
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">On Friday a student asks LabFlow to stop sending promotional messages and delete her account. Support sends a reply on Monday and closes the ticket. On Tuesday a scheduled export sends her address to the mailing provider again. The team has answered the student, but nobody has completed the work.</p>
<p>You will turn a request into a set of dates, identify who must act and keep evidence that the action actually reached the service. You will also distinguish the clock for an individual request from the clock for reporting a violation.</p>
<h3>Which texts apply?</h3>
<p>Vietnam's Law on Personal Data Protection, No. 91/2025/QH15, took effect on 1 January 2026 under Article 38. Decree 356/2025/ND-CP of 31 December 2025 took effect on the same day and replaced Decree 13/2023. Chapter VII of Decree 392/2026 amended Decree 356 on 15 November 2026. Decree 330/2026/ND-CP of 19 August 2026 took effect that day and addresses administrative penalties in cybersecurity and personal data protection.</p>
<p>Updated 31 December 2026. Ask legal counsel to check the rules for your project. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<p>Article 2 distinguishes the person described by the data from the organisations involved. A controller decides why and how to process the data. A processor acts under an agreement on behalf of the controller or the party that both controls and processes it. An organisation can decide and carry out the work itself. Record the roles for each flow. A mailing provider's role depends on what it actually does under the agreement.</p>
<h3>What did the student agree to?</h3>
<p>Article 9 requires a voluntary, informed choice that can be verified. Explain the data, each purpose, the party responsible and the person's rights and obligations. Give the student a separate choice for each purpose. Silence or a missing response cannot count as agreement. Do not require agreement to an unrelated purpose as a condition of the booking.</p>
<p>Save the notice version, purpose, decision and time. For a withdrawal under Article 10, keep a verifiable request and ensure the processor receives the instruction. Withdrawal does not undo processing that happened before the request. For future work, check the affected purpose and any applicable legal basis. Article 19 lists cases where consent is not required and calls for oversight. An urgent need to protect life is one example.</p>
<pre><code class="language-text">request → verify scope and identity → reply → work at each destination
                                       ↓                 ↓
                                  track deadline     verify outcome</code></pre>
<p>Article 4 covers rights including access, correction, provision, deletion, restriction and objection. Article 13 covers correction, and Article 14 gives circumstances for deletion and exceptions. If a valid reason prevents correction or deletion, tell the requester. For children, Article 24 provides for representation and requires both the child aged seven or older and the legal representative to agree to processing aimed at disclosing the child's private life or personal secrets.</p>
<h3>Two different clocks</h3>
<p>Article 5 of Decree 356 sets a response deadline of two working days. The following completion periods are in days. The second number applies when performance involves a processor or third party. An extension is available once, subject to the applicable conditions. Treat the last column as a ceiling, never as extra time automatically granted.</p>
<pre><code class="language-text">Request                         direct   external   extension cap
withdraw, restrict, object       15       20         15
view, correct, provide           10       15         10
delete                           20       30         20</code></pre>
<p>For the Friday request, open separate tasks for stopping promotional processing and deletion. Record the time of receipt and whether an outside organisation is involved. A reply that acknowledges receipt should say what remains to be done. A completed task should have an outcome from the relevant system.</p>
<h3>Calculate the dates</h3>
<p>The Python example assumes an ordinary Monday to Friday workweek and an additional fictional closure on Monday 8 June. It starts counting on the following day. It treats the completion periods as calendar days and does not adjust their final dates. Check the actual calendar, starting event, final-day rules and conditions for an extension with counsel before using this logic for a live deadline.</p>
<p>Save the code as <code>phap-ly.py</code> and run the command below.</p>
<!-- lab -->
<p>Friday 5 June is the recorded date. Tuesday and Wednesday are the two working days, so the example gives 10 June for the reply. For direct deletion, twenty calendar days gives 25 June. With an external party it gives 5 July. The maximum example extension adds twenty days to reach 25 July. The last line shows the guard against extending twice.</p>
<h3>Putting it into a real system</h3>
<p>Keep the approved deadline for each task, the reason for an extension and the time of completion. This example queries an internal table of requests. It uses the approved dates already stored by the service. A missing reply and unfinished work have separate checks.</p>
<!-- real -->
<p>Run the query before the first deadline and again after the worker reports completion. Verify the mailing provider's result and the scheduled export. If the export can reintroduce the address, correcting the visible account alone leaves the work incomplete.</p>
<h3>When a violation is discovered</h3>
<p>Under Article 23(1), controllers, parties that both control and process, and third parties must notify the specialised personal data protection authority within 72 hours of discovery for violations that may harm national defence, national security, public order or safety, or infringe a person's life, health, honour, dignity or property. A processor must promptly notify the controller or the party that both controls and processes. Article 23(2) requires the controller or joint role to make a written record and cooperate with the authority.</p>
<p>Record discovery separately from the time of the event. If discovery was Friday at 16:00, seventy-two hours later is Monday at 16:00, including the weekend. Check the other notification cases in Article 23(3). In finance and banking, location data and biometrics, check specific rules under sector legislation and Decree 356 for notifying affected people. Early warning can help people protect themselves. Do not present that advice as a blanket statutory duty.</p>
<p>For comparison, GDPR Article 33 uses awareness of a personal data breach and a notification rule of 72 hours where feasible, with a risk exception. Check the applicable framework rather than copying the same trigger into every incident plan.</p>
<h3>Who can use a limited exemption?</h3>
<p>Under Article 38 of the Law and Article 41 of Decree 356, small enterprises and startups can choose whether to comply with Articles 21, 22 and Article 33(2) for five years from the law's effective date. Household businesses and microenterprises have a corresponding exemption. These provisions concern processing impact assessments, updates and designated protection personnel or services. They leave other obligations in place.</p>
<p>The exemption is unavailable to businesses selling personal data processing services, directly processing sensitive data or reaching the threshold of 100,000 data subjects. Count people rather than records. A school with 2,000 students and 100,000 bookings does not reach that threshold from those bookings alone.</p>
<h3>What the penalties mean</h3>
<p>Article 8 sets maximum administrative fines for organisations. Most other violations have a ceiling of VND 3 billion. Buying or selling personal data can carry a maximum of ten times the proceeds. Violating cross-border transfer rules can carry a maximum of five percent of the previous year's revenue. Where the relevant amount is absent or the calculation falls below the general ceiling, Article 8 applies the general rule. Individuals face half the organisational maximum for the same conduct.</p>
<p>Use Decree 330 to distinguish three cases. Article 43(2)(b) covers treating silence as consent when collecting or processing data. Article 44(3) covers missed deadlines for requests. For continued processing after withdrawal, check Article 45(1)(b) and the exceptions in Article 19 of the Law. Identify the actor and the conduct before looking up the penalty.</p>
<h3>Common mistakes</h3>
<p>Closing a ticket after replying hides unfinished work. Require evidence for each destination and keep an escalation path for missed deadlines. Counting the notification period in working days can also delay action beyond the limit.</p>
<h3>When volume grows tenfold</h3>
<p>A queue of thousands of requests needs a named owner for each destination. Rank tasks by their next deadline, flag missing evidence and audit a sample of completed cases against the actual records.</p>
<h3>Abuse and defence</h3>
<p>An impostor may request another person's data. Verify identity proportionately and deliver results through an authenticated channel. Avoid collecting extra identity documents by default.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What is the direct access deadline in the example?</p>
<details><summary>See the calculation</summary><p>Ten calendar days after 5 June is 15 June. The reply was due on 10 June under the sample calendar.</p></details>
<p><strong>Advanced.</strong> Remove the fictional closure and test a second extension.</p>
<details><summary>One solution</summary><p>Set closed to an empty set. The reply moves to 9 June. The second extension remains rejected because the one-extension check is separate.</p></details>
<p><strong>LabFlow.</strong> Prepare a request record for an address correction with an external mail provider. Include the two deadlines and the evidence required to close it.</p>
<h3>Check your understanding</h3>
<p>1. Does silence count as consent? A. Always. B. No. C. After two days.</p>
<details><summary>Answer</summary><p>B follows from Article 9. A and C invent permission from silence.</p></details>
<p>2. What starts the Article 23(1) clock? A. Discovery. B. The final report. C. The next working day.</p>
<details><summary>Answer</summary><p>A is the trigger. B and C can delay notification.</p></details>
<p>3. Which limit applies to direct deletion? A. Ten days. B. Fifteen days. C. Twenty days.</p>
<details><summary>Answer</summary><p>C is the direct period. A applies to access and B to withdrawal.</p></details>
<p>4. What does a small-business exemption cover? A. All duties. B. Specified provisions only. C. All breach reporting.</p>
<details><summary>Answer</summary><p>B reflects Article 38. A and C extend it beyond its scope.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you handle a withdrawal?”</strong></p>
<p>“I'd record the purpose, identify each consumer and verify the change at the external provider. I'd track the reply separately from completion.”</p>
<p><strong>“When would you start the incident clock?”</strong></p>
<p>“I'd preserve the discovery time immediately and get the responsible team to assess Article 23. I would not wait for a complete investigation.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-6-xoa-an-danh">7.6 — Retention, deletion and anonymisation: logs, backups and test environments</a> follows a deletion through every copy.</p>
`,
  vi: `
<p class="lead">Thứ sáu, một bạn yêu cầu LabFlow ngừng gửi quảng cáo và xoá tài khoản. Thứ hai bên hỗ trợ trả lời rồi đóng phiếu. Thứ ba, việc xuất dữ liệu theo lịch lại đưa địa chỉ của bạn ấy sang bên gửi thư. Đội đã trả lời mà chưa làm xong.</p>
<p>Bạn sẽ biến yêu cầu thành các mốc thời gian, tìm người chịu trách nhiệm và giữ bằng chứng việc đã tới từng dịch vụ. Bạn cũng sẽ phân biệt đồng hồ xử lý yêu cầu với đồng hồ thông báo vi phạm.</p>
<h3>Đang áp dụng văn bản nào?</h3>
<p>Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 có hiệu lực từ 01/01/2026 theo Điều 38. Nghị định 356/2025/NĐ-CP ngày 31/12/2025 quy định chi tiết, có hiệu lực cùng ngày với Luật và thay Nghị định 13/2023. Chương VII Nghị định 392/2026 sửa đổi Nghị định 356 từ 15/11/2026. Nghị định 330/2026/NĐ-CP ngày 19/8/2026 có hiệu lực ngay, quy định xử phạt hành chính trong lĩnh vực an ninh mạng và bảo vệ dữ liệu cá nhân.</p>
<p>Cập nhật ngày 31/12/2026. Hãy nhờ pháp chế kiểm tra quy định áp dụng cho dự án. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<p>Điều 2 phân biệt người được dữ liệu phản ánh với những bên tham gia. Bên kiểm soát quyết định mục đích và phương tiện xử lý. Bên xử lý làm theo yêu cầu trên cơ sở hợp đồng với bên kiểm soát hoặc bên vừa kiểm soát vừa xử lý. Một tổ chức có thể tự quyết định và trực tiếp làm. Ghi vai trò theo từng luồng. Nhà cung cấp gửi thư thuộc vai nào còn tuỳ công việc thực tế theo hợp đồng.</p>
<h3>Sinh viên đã đồng ý việc gì?</h3>
<p>Điều 9 yêu cầu lựa chọn tự nguyện, có đủ thông tin và kiểm chứng được. Giải thích dữ liệu nào, dùng vào từng mục đích gì, ai chịu trách nhiệm và người dùng có quyền, nghĩa vụ gì. Để sinh viên chọn riêng từng mục đích. Im lặng hoặc không trả lời không được tính là đồng ý. Đừng buộc người ta chấp nhận mục đích khác để được đặt phòng.</p>
<p>Lưu phiên bản thông báo, mục đích, quyết định và thời gian. Khi rút đồng ý theo Điều 10, giữ yêu cầu kiểm chứng được và bảo đảm bên xử lý nhận chỉ dẫn. Việc rút không áp dụng ngược cho hoạt động trước lúc yêu cầu. Với việc tiếp theo, kiểm mục đích bị ảnh hưởng và căn cứ áp dụng. Điều 19 nêu trường hợp không cần đồng ý, chẳng hạn bảo vệ tính mạng lúc cấp bách, và yêu cầu có cơ chế giám sát.</p>
<pre><code class="language-text">yêu cầu → xác minh danh tính, phạm vi → phản hồi → làm ở từng nơi
                                      ↓                ↓
                                   theo hạn       kiểm kết quả</code></pre>
<p>Điều 4 nêu các quyền xem, sửa, yêu cầu cung cấp, xoá, hạn chế và phản đối xử lý. Điều 13 quy định việc sửa, Điều 14 quy định trường hợp xoá cùng ngoại lệ. Nếu có lý do chính đáng khiến không sửa hoặc xoá được, phải báo cho người yêu cầu. Với trẻ em, Điều 24 quy định vai trò người đại diện. Khi xử lý để công bố, tiết lộ đời sống riêng tư hoặc bí mật cá nhân của trẻ từ đủ bảy tuổi, cần cả trẻ và người đại diện theo pháp luật đồng ý.</p>
<h3>Hai đồng hồ khác nhau</h3>
<p>Điều 5 Nghị định 356 yêu cầu phản hồi trong hai ngày làm việc. Thời hạn thực hiện dưới đây tính bằng ngày. Cột thứ hai về thời hạn dùng khi qua bên xử lý hoặc bên thứ ba. Chỉ gia hạn một lần khi đủ điều kiện. Cột cuối là mức tối đa, bạn đừng tự cộng sẵn.</p>
<pre><code class="language-text">Yêu cầu                         trực tiếp   qua bên khác   gia hạn tối đa
rút đồng ý, hạn chế, phản đối      15           20               15
xem, sửa, cung cấp                 10           15               10
xoá                                20           30               20</code></pre>
<p>Với yêu cầu thứ sáu, mở hai việc riêng cho ngừng quảng cáo và xoá. Ghi lúc nhận và có bên ngoài tham gia không. Phản hồi tiếp nhận cần nói còn việc gì. Khi hoàn thành, giữ kết quả từ nơi thực sự xử lý.</p>
<h3>Tính ngày đến hạn</h3>
<p>Ví dụ Python giả định tuần làm việc từ thứ hai tới thứ sáu và thêm ngày nghỉ giả định thứ hai 8/6. Bắt đầu đếm từ ngày sau. Mã tính thời hạn thực hiện theo ngày lịch, chưa điều chỉnh ngày cuối. Trước khi dùng thật, hãy kiểm lịch áp dụng, mốc bắt đầu, quy tắc ngày cuối và điều kiện gia hạn với người phụ trách pháp lý.</p>
<p>Lưu mã thành <code>phap-ly.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Thứ sáu 5/6 là ngày nhận. Thứ ba và thứ tư là hai ngày làm việc nên ví dụ cho hạn phản hồi 10/6. Xoá trực tiếp sau hai mươi ngày là 25/6. Qua bên ngoài thì tới 5/7. Nếu được gia hạn tối đa hai mươi ngày thì tới 25/7. Dòng cuối kiểm chặn gia hạn lần hai.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lưu hạn đã duyệt cho từng việc, lý do gia hạn và giờ hoàn thành. Ví dụ này truy vấn bảng yêu cầu nội bộ, dùng ngày đã được dịch vụ xác nhận. Chưa phản hồi và chưa làm xong được kiểm riêng.</p>
<!-- real -->
<p>Chạy truy vấn trước hạn đầu và sau khi worker báo xong. Kiểm kết quả bên gửi thư và tác vụ xuất theo lịch. Nếu tệp xuất đưa địa chỉ trở lại, chỉ sửa tài khoản hiển thị thì công việc còn dở.</p>
<h3>Khi phát hiện vi phạm</h3>
<p>Theo khoản 1 Điều 23, bên kiểm soát, bên vừa kiểm soát vừa xử lý và bên thứ ba phải báo cơ quan chuyên trách bảo vệ dữ liệu cá nhân chậm nhất 72 giờ kể từ khi phát hiện vi phạm có thể gây hại quốc phòng, an ninh quốc gia, trật tự, an toàn xã hội hoặc xâm phạm tính mạng, sức khoẻ, danh dự, nhân phẩm, tài sản của chủ thể dữ liệu. Bên xử lý phải báo kịp thời cho bên kiểm soát hoặc bên vừa kiểm soát vừa xử lý. Khoản 2 yêu cầu hai nhóm chịu trách nhiệm kiểm soát lập biên bản và phối hợp với cơ quan chuyên trách.</p>
<p>Ghi riêng lúc phát hiện và lúc xảy ra. Phát hiện thứ sáu lúc 16:00 thì 72 giờ sau là thứ hai 16:00, tính cả cuối tuần. Xem thêm trường hợp thông báo tại khoản 3 Điều 23. Với tài chính, ngân hàng, dữ liệu vị trí và sinh trắc học, tra quy định riêng về báo cho người bị ảnh hưởng trong luật chuyên ngành và Nghị định 356. Nên báo sớm để người dùng tự bảo vệ, tránh diễn đạt lời khuyên ấy thành nghĩa vụ chung.</p>
<p>Để đối chiếu, Điều 33 GDPR dùng mốc biết có vi phạm và quy tắc báo cơ quan giám sát trong 72 giờ khi khả thi, có ngoại lệ theo rủi ro. Kiểm khung áp dụng trước khi đưa điều kiện báo vào kế hoạch.</p>
<h3>Ai được miễn một phần?</h3>
<p>Theo Điều 38 của Luật và Điều 41 Nghị định 356, doanh nghiệp nhỏ và khởi nghiệp được lựa chọn thực hiện Điều 21, 22 và khoản 2 Điều 33 trong năm năm từ lúc Luật có hiệu lực. Hộ kinh doanh và doanh nghiệp siêu nhỏ được miễn tương ứng. Các điều này liên quan hồ sơ đánh giá tác động xử lý, cập nhật hồ sơ và bố trí nhân sự hoặc dịch vụ bảo vệ dữ liệu. Nghĩa vụ khác vẫn còn.</p>
<p>Các nhóm trên không được miễn nếu kinh doanh dịch vụ xử lý dữ liệu cá nhân, trực tiếp xử lý dữ liệu nhạy cảm hoặc đạt ngưỡng 100.000 chủ thể dữ liệu. Đếm người. Trường có 2.000 sinh viên và 100.000 lượt đặt thì riêng số lượt đặt chưa đưa trường tới ngưỡng ấy.</p>
<h3>Đọc mức phạt thế nào?</h3>
<p>Điều 8 đặt trần phạt hành chính cho tổ chức. Phần lớn vi phạm khác có trần ba tỷ đồng. Mua bán dữ liệu cá nhân có thể tới mười lần khoản thu từ vi phạm. Vi phạm quy định chuyển xuyên biên giới có thể tới năm phần trăm doanh thu năm liền trước. Nếu không có khoản thu hoặc doanh thu tương ứng, hoặc tính ra thấp hơn trần chung, Điều 8 áp dụng mức chung. Cá nhân cùng hành vi có trần bằng một nửa tổ chức.</p>
<p>Hãy phân biệt ba tình huống trong Nghị định 330. Điểm b khoản 2 Điều 43 quy định về việc thu thập hoặc xử lý dữ liệu khi tự coi im lặng là đồng ý. Khoản 3 Điều 44 đề cập việc trễ hạn thực hiện yêu cầu. Nếu vẫn xử lý sau khi người dùng rút lại sự đồng ý, hãy tra điểm b khoản 1 Điều 45 và ngoại lệ tại Điều 19 của Luật. Trước khi tra mức phạt, cần xác định bên thực hiện và hành vi cụ thể.</p>
<h3>Lỗi hay gặp</h3>
<p>Đóng phiếu sau khi trả lời che mất việc còn dở. Yêu cầu bằng chứng từng nơi và có đường báo khi trễ. Tính thời hạn báo vi phạm bằng ngày làm việc cũng có thể khiến đội quá hạn.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Hàng nghìn yêu cầu cần người phụ trách từng điểm đến. Xếp theo hạn tiếp theo, báo khi thiếu bằng chứng và kiểm mẫu đã đóng với bản ghi thật.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Người mạo danh có thể xin dữ liệu người khác. Xác minh danh tính tương xứng và giao kết quả qua kênh đã xác thực. Tránh mặc định đòi thêm giấy tờ.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Hạn xem trực tiếp trong ví dụ là ngày nào?</p>
<details><summary>Xem cách tính</summary><p>Mười ngày lịch sau 5/6 là 15/6. Hạn phản hồi theo lịch mẫu là 10/6.</p></details>
<p><strong>Nâng cao.</strong> Bỏ ngày nghỉ giả định và thử gia hạn lần hai.</p>
<details><summary>Xem cách làm</summary><p>Đặt closed thành tập rỗng. Hạn phản hồi chuyển sang 9/6. Gia hạn lần hai vẫn bị từ chối vì có phép kiểm riêng.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lập phiếu sửa địa chỉ khi có bên gửi thư ngoài. Ghi hai hạn và bằng chứng cần để đóng phiếu.</p>
<h3>Tự kiểm tra</h3>
<p>1. Im lặng có được tính là đồng ý? A. Luôn có. B. Không. C. Sau hai ngày.</p>
<details><summary>Đáp án</summary><p>B theo Điều 9. A và C tự suy ra quyền từ im lặng.</p></details>
<p>2. Mốc nào bắt đầu hạn khoản 1 Điều 23? A. Phát hiện. B. Báo cáo cuối. C. Ngày làm việc sau.</p>
<details><summary>Đáp án</summary><p>A là mốc tính. B và C có thể làm chậm thông báo.</p></details>
<p>3. Xoá trực tiếp có hạn nào? A. Mười ngày. B. Mười lăm ngày. C. Hai mươi ngày.</p>
<details><summary>Đáp án</summary><p>C là hạn trực tiếp. A dành cho xem, B cho rút đồng ý.</p></details>
<p>4. Miễn cho doanh nghiệp nhỏ bao gồm gì? A. Mọi nghĩa vụ. B. Các điều được nêu riêng. C. Mọi thông báo vi phạm.</p>
<details><summary>Đáp án</summary><p>B đúng Điều 38. A và C mở rộng quá phạm vi.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em xử lý rút đồng ý thế nào?”</strong></p>
<p>“Em ghi mục đích, tìm từng nơi dùng và kiểm kết quả ở nhà cung cấp. Em theo dõi phản hồi và hoàn thành riêng.”</p>
<p><strong>“Em bắt đầu tính giờ sự cố lúc nào?”</strong></p>
<p>“Em giữ mốc phát hiện ngay và báo đội phụ trách đánh giá Điều 23. Em không đợi điều tra xong.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-6-xoa-an-danh">7.6 — Giữ, xoá và ẩn danh hoá: log, bản sao lưu và môi trường thử nghiệm</a>, bạn sẽ theo dấu yêu cầu xoá qua từng bản sao.</p>
`,
});
