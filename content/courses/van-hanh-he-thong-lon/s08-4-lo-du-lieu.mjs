import { bai, code } from './s03-bai.mjs';

const example = `
SELECT count(*) AS deliveries, count(DISTINCT subject_ref) AS people
FROM delivery_ledger
WHERE destination_id = $1 AND sent_at >= $2 AND sent_at < $3;
`;

export default bai({
  title: "8.4 — When data leaks: the operator’s first 24 hours, alongside the incident process|||8.4 — Khi lộ dữ liệu: 24 giờ đầu của người vận hành, song song với quy trình sự cố",
  slug: 'vhl-8-4-lo-du-lieu',
  description: "Khoanh vùng đường rò, bảo toàn bằng chứng, thu hồi phiên và đếm người bị ảnh hưởng. Phối hợp thông báo theo Điều 23 Luật 91/2025/QH15.",
  file: 'lo-du-lieu.py',
  output: `
sending 1 generation 1 sessions 2
sending 0 generation 2 sessions 0
sent_events subjects 3 2
pending 1
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">At 09:10 the team learns that a scheduled export has been sending booking details to the wrong destination. The next batch is due in five minutes. A colleague wants to read every log before switching anything off. Another wants to delete the export directory immediately.</p>
<p>You will practise the first technical decisions of the response, stop further delivery while retaining evidence and distinguish the number of delivery events from the number of people involved. You will also prepare the facts the responsible team needs for notification.</p>
<h3>The first five minutes</h3>
<p>Use a reversible control to stop the suspected path. Pause the export, disable the affected integration or block delivery at the receiving boundary. Verify that the next scheduled run cannot send. If ordinary bookings can continue safely, keep that path available.</p>
<p>Record when the report arrived, what you observed and when you changed the system. Preserve the job configuration and relevant logs before rotating or deleting anything that might destroy evidence. Where an immediate stop is needed, take it first and record what you could preserve.</p>
<pre><code class="language-text">report → stop delivery → check no new sends
            ↓                     ↓
       preserve evidence → scope people and fields
                                  ↓
                      notification and recovery checks</code></pre>
<p>A delayed queue may still contain work created earlier. Disabling a schedule stops it from creating more jobs. Other sources can still add jobs and existing workers may keep running. Check the queue, the sender and the receiving service. A quiet scheduler is only one observation.</p>
<h3>Which credentials need attention?</h3>
<p>If the affected integration used an exposed credential, revoke it and issue a replacement through the approved path. Review active sessions and any other credentials that grant equivalent access. A password change can leave an existing session available.</p>
<p>Do not rotate unrelated keys simply because an incident is underway. Start with the identities that could read or transmit the affected data. Check whether the service accepts the old version and whether a deliberately revoked test session is refused. Keep a working route for the authorised response team.</p>
<p>The human response process belongs in <a href="/courses/incident-response/learn?lessonSlug=ir-6-3-khoanh-vung-bao-mat">Incident Response 6.3</a>. Your job here is to provide a clear technical picture and make the containment decision verifiable.</p>
<h3>Count what you can establish</h3>
<p>Suppose each delivery logs one ID for the student whose data was sent. Across 540 successful deliveries there are 420 distinct student IDs. That leaves 120 repeat appearances. One ID can appear many times. These counts do not tell you how many people received the data.</p>
<p>Separate the number of records involved from the people described by those records. A successful send is evidence of delivery to a destination. It does not establish who opened the file. If you have no reliable recipient-side evidence, record that uncertainty and avoid claiming a precise readership.</p>
<h3>A small containment exercise</h3>
<p>The SQLite database contains four invented delivery events, two sessions and an export control. Three deliveries completed and one remains pending. The script switches off the sender, invalidates the sessions and increments the credential generation inside one transaction. It leaves the evidence table intact.</p>
<p>Save the code as <code>lo-du-lieu.py</code> and run the command below.</p>
<!-- lab -->
<p>The first line shows an enabled sender, generation one and two active sessions. Afterwards the sender is disabled, generation two is current and there are no active sessions. Three sent events describe two subjects. The pending event is still visible for investigation.</p>
<p>The control table represents the intended state of a fictional service. A real sender also has to check the flag before transmitting. A new generation only protects the service if the receiving side rejects older credentials. Test those two conditions separately.</p>
<h3>Putting it into a real system</h3>
<p>Use an isolated record of the time window and affected fields. The query below assumes an internal delivery ledger with an event time, a destination identifier and a pseudonymous subject reference. Bind the destination and window as parameters. Give the result to the incident lead without attaching raw contact details.</p>
<!-- real -->
<p>The half-open interval includes the start and excludes the end. Adjacent windows can therefore be counted without duplicating boundary events. Distinct people across windows must be counted over the whole interval rather than added from the individual totals.</p>
<p>Preserve the original evidence in a restricted location. Record its source, collection time, custodian and integrity check. Work on a copy. Limit the number of people who can see the raw contents and avoid putting sensitive records in a general incident channel.</p>
<h3>The notification clock</h3>
<p>Under Article 23(1) of Vietnam's Law 91/2025/QH15, the controller, the party that both controls and processes, or a third party must notify the specialised authority within 72 hours of discovery for the violations described there. They include violations that may harm national defence, security, public order or safety, or infringe a person's life, health, honour, dignity or property. A processor must promptly notify the controller or the party that both controls and processes.</p>
<p>Article 23(2) requires the controller or the party that both controls and processes to make a written record and cooperate with the authority. Check paragraph three for other notification cases. The first twenty-four hours in this lesson are an operational exercise, not a separate legal deadline.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<p>If discovery was at 09:10 on Monday, the 72-hour point is 09:10 on Thursday. Give the responsible team the discovery time and the facts already available. Do not wait for the final recipient count to begin the assessment.</p>
<p>Check the sector-specific duties and Decree 356/2025/ND-CP for notifying people in finance and banking, location data and biometrics. Early communication may help an affected person protect an account. Avoid treating that recommendation as a universal statutory requirement.</p>
<p>By the end of the first day, give the next shift a timeline and a list of open questions. Include the last confirmed delivery, the time the sender stopped, the current status of the queue and the person checking the destination. Separate observations from estimates. If the next shift sees new delivery events, it should know which control to check first and who can keep the export paused.</p>
<p>Keep the recovery decision separate from the decision to stop the leak. A working containment measure buys time to check the next batch safely.</p>
<h3>Common mistakes</h3>
<p>Deleting the export folder can destroy the only evidence of what was transmitted. Restrict access and preserve the relevant copy first. Agree on any later deletion with the people responsible for the investigation.</p>
<p>Another team reopens delivery as soon as the new credential works. The destination may still be wrong. Verify the destination, use a synthetic record and check the result end to end before releasing pending work.</p>
<h3>When volume grows tenfold</h3>
<p>At larger scale, several services may report overlapping groups of people. Use a controlled common reference for deduplication and record which sources are incomplete. Publish a confirmed count and a separately labelled estimate while the investigation continues.</p>
<h3>Abuse and defence</h3>
<p>A false incident report can pressure staff into sending sensitive evidence to the wrong recipient. Confirm the designated contact and use the approved private channel. Keep the contents of the investigation out of broad support tickets.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many subjects appear in the three completed deliveries?</p>
<details><summary>Show the result</summary><p>The completed rows reference 11, 11 and 12. That gives two distinct subjects. The pending row for 13 is outside the completed set.</p></details>
<p><strong>Advanced.</strong> Mark the fourth event as sent before containment. How do the counts change?</p>
<details><summary>One solution</summary><p>Change the fourth row's sent value from zero to one. The result becomes four events and three subjects. The pending count is zero. This still does not prove who opened the export.</p></details>
<p><strong>LabFlow.</strong> Prepare an incident worksheet for a report delivered to the wrong destination. Include the discovery time, affected fields, stop condition and verification steps. Mark any unknowns explicitly.</p>
<h3>Check your understanding</h3>
<p>1. Which action should stop the next delivery? A. Rename the report. B. Pause the sender and verify it. C. Close the ticket.</p>
<details><summary>Answer</summary><p>B targets the active path. A and C can leave delivery running.</p></details>
<p>2. Three sends cover two distinct IDs. How many people are represented? A. Two. B. Three. C. Five.</p>
<details><summary>Answer</summary><p>A counts distinct references. B counts events and C adds unlike quantities.</p></details>
<p>3. What starts the specified 72-hour period? A. The next weekday. B. The final investigation. C. Discovery.</p>
<details><summary>Answer</summary><p>C matches Article 23(1). A and B can delay action.</p></details>
<p>4. What should happen before releasing pending exports? A. Test the corrected destination. B. Delete evidence. C. Trust the new password alone.</p>
<details><summary>Answer</summary><p>A verifies the route. B removes evidence and C leaves the destination untested.</p></details>
<h3>At an interview</h3>
<p><strong>“What would you do in the first minutes?”</strong></p>
<p>“I'd stop the affected delivery path and check for work already in flight. I'd preserve the logs and notify the incident lead with the discovery time, the affected fields and what we still don't know.”</p>
<p><strong>“How would you report the number affected?”</strong></p>
<p>“I'd separate events, records and people. I'd deduplicate within the affected interval and explain which sources were missing. I'd avoid claiming that every recipient opened the data.”</p>
<p>Finish with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-5-quiz">the Chapter 8 quiz</a> before studying observability at scale.</p>
`,
  vi: `
<p class="lead">Lúc 09:10, đội biết công việc xuất dữ liệu theo lịch đang gửi thông tin đặt phòng sai nơi. Năm phút nữa có lô tiếp theo. Một bạn muốn đọc hết nhật ký trước khi tắt. Bạn khác muốn xoá ngay thư mục xuất.</p>
<p>Bạn sẽ tập các quyết định kỹ thuật đầu tiên, ngừng gửi thêm mà vẫn giữ bằng chứng và phân biệt số lần gửi với số người liên quan. Bạn cũng sẽ chuẩn bị thông tin để đội phụ trách đánh giá nghĩa vụ thông báo.</p>
<h3>Năm phút đầu</h3>
<p>Dùng biện pháp có thể đảo ngược để chặn đường nghi ngờ. Tạm dừng xuất, tắt kết nối liên quan hoặc ngăn gửi tại điểm tiếp nhận. Kiểm lô tiếp theo không thể gửi. Nếu đặt phòng bình thường vẫn an toàn, giữ đường đó hoạt động.</p>
<p>Ghi giờ nhận tin, điều quan sát được và giờ thay đổi hệ thống. Giữ cấu hình công việc cùng nhật ký liên quan trước khi xoay hay xoá thứ có thể làm mất bằng chứng. Nếu cần dừng ngay, hãy dừng trước rồi ghi những gì giữ được.</p>
<pre><code class="language-text">tin báo → dừng gửi → kiểm không có lượt mới
             ↓                    ↓
       giữ bằng chứng → xác định người và trường dữ liệu
                                 ↓
                       thông báo và kiểm phục hồi</code></pre>
<p>Hàng đợi có thể còn việc tạo trước đó. Tắt lịch chỉ ngăn lịch ấy tạo thêm việc. Nguồn khác vẫn có thể thêm việc và worker cũ vẫn có thể chạy. Kiểm hàng đợi, bên gửi và dịch vụ nhận. Lịch im ắng mới là một dấu hiệu.</p>
<h3>Thông tin đăng nhập nào cần xử lý?</h3>
<p>Nếu kết nối bị ảnh hưởng dùng thông tin đăng nhập đã lộ, thu hồi rồi cấp bản thay thế qua đường đã duyệt. Rà phiên đang mở và thông tin khác có quyền tương đương. Đổi mật khẩu có thể vẫn để phiên cũ hoạt động.</p>
<p>Đừng xoay cả những khoá không liên quan chỉ vì đang có sự cố. Bắt đầu từ danh tính có thể đọc hoặc gửi dữ liệu bị ảnh hưởng. Kiểm dịch vụ còn nhận bản cũ không và phiên thử đã thu hồi có bị từ chối không. Giữ đường làm việc cho đội ứng cứu được phép.</p>
<p>Quy trình phối hợp đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-6-3-khoanh-vung-bao-mat">Incident Response 6.3</a>. Việc của bạn ở đây là cung cấp tình hình kỹ thuật rõ ràng và để người khác kiểm được quyết định khoanh vùng.</p>
<h3>Đếm điều xác định được</h3>
<p>Giả sử mỗi lần gửi gắn với một mã sinh viên có dữ liệu được gửi đi. Trong 540 lần gửi thành công có 420 mã riêng biệt. Vậy có 120 lần lặp mã sau lần đầu. Một mã có thể lặp nhiều lần. Các số này chưa cho biết có bao nhiêu người nhận.</p>
<p>Tách số bản ghi liên quan khỏi số người được mô tả. Gửi thành công là bằng chứng đã chuyển tới một đích. Nó chưa cho biết ai mở tệp. Nếu thiếu bằng chứng đáng tin từ bên nhận, ghi rõ điều chưa biết, tránh khẳng định chính xác số người đã đọc.</p>
<h3>Một buổi thử khoanh vùng</h3>
<p>Cơ sở dữ liệu SQLite có bốn sự kiện gửi giả, hai phiên và công tắc xuất. Ba lượt đã gửi, một lượt còn chờ. Mã tắt bên gửi, vô hiệu phiên và tăng phiên bản thông tin đăng nhập trong một giao dịch. Bảng bằng chứng được giữ nguyên.</p>
<p>Lưu mã thành <code>lo-du-lieu.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Dòng đầu cho thấy bên gửi đang bật, bản một và hai phiên hoạt động. Sau đó bên gửi tắt, bản hai có hiệu lực và không còn phiên hoạt động. Ba sự kiện đã gửi liên quan hai người. Sự kiện chờ vẫn còn để điều tra.</p>
<p>Bảng điều khiển chỉ biểu diễn trạng thái dự kiến của dịch vụ giả. Bên gửi thật còn phải kiểm cờ trước khi truyền. Tăng phiên bản chỉ bảo vệ được nếu nơi nhận từ chối thông tin cũ. Hãy thử riêng hai điều kiện này.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Dùng bản ghi riêng về khoảng giờ và trường dữ liệu chịu ảnh hưởng. Câu dưới giả định sổ gửi nội bộ có giờ sự kiện, mã điểm đến và mã chủ thể dùng bí danh. Truyền điểm đến và khoảng giờ làm tham số. Gửi kết quả cho người chỉ huy mà không đính kèm địa chỉ gốc.</p>
<!-- real -->
<p>Khoảng tính cả đầu và loại cuối. Nhờ vậy hai khoảng liền nhau không đếm trùng sự kiện đúng ranh giới. Muốn biết số người riêng biệt qua nhiều khoảng, đếm trên cả khoảng thay vì cộng từng tổng.</p>
<p>Giữ bằng chứng gốc ở nơi giới hạn quyền. Ghi nguồn, giờ thu, người giữ và phép kiểm toàn vẹn. Làm việc trên bản sao. Giới hạn người đọc nội dung gốc và tránh đưa hồ sơ nhạy cảm vào kênh sự cố chung.</p>
<h3>Đồng hồ thông báo</h3>
<p>Theo khoản 1 Điều 23 Luật 91/2025/QH15, bên kiểm soát, bên vừa kiểm soát vừa xử lý hoặc bên thứ ba phải báo cơ quan chuyên trách chậm nhất 72 giờ kể từ khi phát hiện loại vi phạm nêu tại đó. Phạm vi gồm vi phạm có thể gây hại quốc phòng, an ninh quốc gia, trật tự, an toàn xã hội hoặc xâm phạm tính mạng, sức khoẻ, danh dự, nhân phẩm, tài sản của chủ thể. Bên xử lý báo kịp thời cho bên kiểm soát hoặc bên vừa kiểm soát vừa xử lý.</p>
<p>Khoản 2 Điều 23 yêu cầu hai nhóm chịu trách nhiệm kiểm soát lập biên bản và phối hợp với cơ quan chuyên trách. Xem khoản 3 về các trường hợp thông báo khác. Hai mươi bốn giờ đầu trong bài là khoảng diễn tập vận hành, không phải một hạn pháp lý riêng.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<p>Nếu phát hiện lúc 09:10 thứ hai, mốc 72 giờ là 09:10 thứ năm. Gửi người phụ trách giờ phát hiện và những gì đã biết. Đừng đợi đếm xong mọi người nhận mới bắt đầu đánh giá.</p>
<p>Với tài chính, ngân hàng, vị trí và sinh trắc học, xem quy định riêng về báo người bị ảnh hưởng trong luật chuyên ngành và Nghị định 356/2025/NĐ-CP. Báo sớm có thể giúp người bị ảnh hưởng tự bảo vệ tài khoản. Tránh coi lời khuyên ấy là nghĩa vụ chung.</p>
<p>Cuối ngày đầu, bàn giao dòng thời gian và câu hỏi còn mở. Ghi lượt gửi cuối đã xác nhận, lúc bên gửi dừng, tình trạng hàng đợi và người kiểm đích. Tách điều quan sát khỏi ước tính. Nếu ca sau thấy lượt gửi mới, họ cần biết kiểm công tắc nào trước và ai có quyền giữ việc xuất tạm dừng.</p>
<p>Tách quyết định mở lại khỏi quyết định chặn đường rò. Khi đã chặn được, bạn có thêm thời gian để kiểm lô tiếp theo một cách an toàn.</p>
<h3>Lỗi hay gặp</h3>
<p>Xoá thư mục xuất có thể phá bằng chứng duy nhất về thứ đã gửi. Hạn chế truy cập và giữ bản cần dùng trước. Thống nhất việc xoá sau đó với người phụ trách điều tra.</p>
<p>Đội khác mở lại việc gửi ngay khi thông tin mới dùng được. Điểm đến vẫn có thể sai. Kiểm đích, dùng bản ghi giả và thử đầu cuối trước khi thả hàng đợi.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Nhiều dịch vụ có thể báo các nhóm người chồng nhau. Dùng mã tham chiếu chung có kiểm soát để loại trùng và ghi nguồn nào chưa đủ. Báo số đã xác nhận và số ước tính có nhãn riêng khi điều tra còn tiếp tục.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tin báo giả có thể ép nhân viên gửi bằng chứng nhạy cảm nhầm nơi. Xác minh đầu mối được chỉ định và dùng kênh riêng đã duyệt. Giữ nội dung điều tra ngoài phiếu hỗ trợ nhiều người xem.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Ba lần gửi xong liên quan bao nhiêu chủ thể?</p>
<details><summary>Xem kết quả</summary><p>Các dòng đã gửi có mã 11, 11 và 12. Có hai người riêng biệt. Dòng chờ của 13 ngoài tập đã gửi.</p></details>
<p><strong>Nâng cao.</strong> Đánh dấu sự kiện thứ tư đã gửi trước lúc chặn. Số đếm đổi ra sao?</p>
<details><summary>Xem cách làm</summary><p>Đổi sent ở dòng bốn từ không thành một. Kết quả là bốn sự kiện, ba chủ thể, không còn lượt chờ. Vẫn chưa biết ai mở tệp.</p></details>
<p><strong>Áp vào LabFlow.</strong> Soạn phiếu sự cố cho báo cáo gửi sai nơi. Ghi giờ phát hiện, trường chịu ảnh hưởng, điều kiện dừng và bước kiểm. Đánh dấu rõ phần chưa biết.</p>
<h3>Tự kiểm tra</h3>
<p>1. Việc nào chặn lượt gửi tới? A. Đổi tên báo cáo. B. Tạm dừng bên gửi và kiểm lại. C. Đóng phiếu.</p>
<details><summary>Đáp án</summary><p>B tác động tới đường đang chạy. A và C có thể để việc gửi tiếp tục.</p></details>
<p>2. Ba lần gửi có hai mã riêng. Có bao nhiêu người được phản ánh? A. Hai. B. Ba. C. Năm.</p>
<details><summary>Đáp án</summary><p>A đếm mã riêng. B đếm sự kiện, C cộng hai loại khác nhau.</p></details>
<p>3. Mốc nào bắt đầu hạn 72 giờ nói trên? A. Ngày làm việc sau. B. Điều tra xong. C. Phát hiện.</p>
<details><summary>Đáp án</summary><p>C khớp khoản 1 Điều 23. A và B có thể làm chậm.</p></details>
<p>4. Trước khi gửi phần đang chờ, làm gì? A. Thử đích đã sửa. B. Xoá bằng chứng. C. Chỉ tin mật khẩu mới.</p>
<details><summary>Đáp án</summary><p>A kiểm đường gửi. B làm mất dấu vết, C chưa thử đích.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em làm gì trong mấy phút đầu?”</strong></p>
<p>“Em chặn đường gửi bị ảnh hưởng và kiểm việc đang chạy dở. Em giữ nhật ký rồi báo người chỉ huy giờ phát hiện, trường bị ảnh hưởng và phần chưa biết.”</p>
<p><strong>“Em báo số người liên quan thế nào?”</strong></p>
<p>“Em tách sự kiện, bản ghi và người. Em loại trùng trong cả khoảng bị ảnh hưởng, ghi nguồn chưa đủ và tránh khẳng định mọi người nhận đều đã mở dữ liệu.”</p>
<p>Làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-8-5-quiz">bài kiểm tra Chương 8</a> trước khi sang phần quan sát ở quy mô lớn.</p>
`,
});
