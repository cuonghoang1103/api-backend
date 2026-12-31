import { bai, code } from './s03-bai.mjs';

const example = `
{
  "id": "booking-west",
  "owner": "booking-team",
  "severity": "page",
  "first_action": "Run a synthetic booking in west",
  "expected": "Confirmation visible within five seconds",
  "runbook": "booking.md"
}
`;

export default bai({
  title: "9.4 — From alert to runbook to on-call in a large organisation|||9.4 — Từ cảnh báo tới runbook tới người trực ở một tổ chức lớn",
  slug: 'vhl-9-4-runbook-truc',
  description: "Kiểm tệp cảnh báo và hướng dẫn thao tác, xác định nơi nhận tin và thử hành động đầu tiên trước khi cho phép gọi người trực.",
  file: 'runbook-truc.py',
  output: `
FAIL 3
booking: missing owner
booking: missing first_action
booking: missing file
PASS 0
`,
  real: { en: code('json', example), vi: code('json', example) },
  en: `
<p class="lead">At 03:17 the booking alert reaches a team that stopped owning the service two months ago. The link opens a document about an older version. The engineer who finally receives the page knows how to restart the application but has no idea whether doing so will help.</p>
<p>You will build a small check that catches missing instructions before a page can wake someone. You will also learn how to test the first action and how to turn a lesson from an incident into a change that survives the next reorganisation.</p>
<h3>Follow the page to a person</h3>
<p>An alert rule describes a condition. A routing policy chooses a destination. An on-call schedule identifies the person responsible at that moment. A runbook gives that person a tested sequence of checks and actions for a known situation.</p>
<pre><code class="language-text">condition → alert → owner → current on-call contact
                   ↓                    ↓
                severity          first safe check
                                        ↓
                                  runbook and evidence</code></pre>
<p>The owner should normally be a team or service role. A person's name can go stale when people change jobs. Check that the team exists in the routing directory and that someone is assigned to the current shift. The schedules and escalation process are covered in <a href="/courses/incident-response/learn?lessonSlug=ir-2-2-lich-truc">Incident Response 2.2</a> and <a href="/courses/incident-response/learn?lessonSlug=ir-2-3-leo-thang">Lesson 2.3</a>.</p>
<p>For a booking failure, the first action might be to check whether a fresh test booking succeeds in the affected region. The runbook should say what result to expect and what to do if the test disagrees with the graph. If a step would change live data, give it a clear authorisation boundary.</p>
<h3>What belongs on the first screen?</h3>
<p>A useful page says which journey is affected, how large the impact is, where to look and what can safely be done first. The person receiving it should be able to open the right service view with the time range and region already selected.</p>
<p>Suppose the alert says 240 of 2,000 bookings failed in five minutes. The fraction is twelve percent. A second region had two failures in 1,000. Combining them gives 242 in 3,000, about 8.07%. A global graph alone points the operator towards all regions when the first one deserves attention.</p>
<p>Use a severity that matches the urgency. A broken booking path may justify an immediate page. A report that can be delivered tomorrow may need a ticket. Include the evidence that would make you raise or lower the urgency.</p>
<h3>Check a configuration before publishing it</h3>
<p>The Python script writes a small JSON configuration and two short runbook files in a temporary directory. It checks for a non-empty owner, severity, first action and runbook name. It also checks that the severity belongs to the example vocabulary and that the named file exists in the same directory.</p>
<p>The first test is expected to fail. The script then fills the missing fields, creates the file and runs the same check again. The temporary directory disappears when the script finishes.</p>
<p>Save the code as <code>runbook-truc.py</code> and run the command below.</p>
<!-- lab -->
<p>The booking rule had no owner, no first action and no file at its stated destination. The mail rule passed. After the repair, both rules passed. The result proves only that the configuration satisfies these checks. A file with an obsolete instruction would still pass.</p>
<p>A useful extension is to keep the validator separate from the fixture and run it on the version to be published. The test should fail the release if a page is missing essential information. Make sure a disabled rule cannot be enabled later without passing the same check.</p>
<h3>Putting it into a real system</h3>
<p>Here is a sample alert record for a regional booking failure. The first action uses a test account, and the evidence specifies what the operator should see. The example assumes the team directory already maps booking-team to a current rotation.</p>
<!-- real -->
<p>Check the link using the permissions of the on-call role. A link that works for the author may be inaccessible to the recipient. Exercise the first step in staging and time how long it takes a colleague unfamiliar with the service to complete it.</p>
<p>For a trial of twelve alerts, suppose nine reached the correct team and eight of those had a usable first step. The end-to-end success rate is eight out of twelve, or about 66.7%. Reporting eight out of nine hides the three pages that never found their owner.</p>
<h3>What changes after an incident?</h3>
<p>A blameless postmortem examines the conditions that made a mistake possible. The full process is in <a href="/courses/incident-response/learn?lessonSlug=ir-10-1-van-hoa">Incident Response 10.1</a>. For this service, imagine the operator opened the wrong dashboard because the link had no regional filter.</p>
<p>The engineering response can be a test that checks the link includes the region from the alert. Give the test an owner and run it on every configuration change. Then replay the incident with another person. If the new page still sends them to the wrong place, the correction is incomplete.</p>
<p><strong>Try a handover before the first page.</strong> Give a colleague the message from the example and ask them to act without opening the source repository. They should know which service to check, what a normal result looks like and where to send the evidence. If they have to ask for the name of the dashboard, put the link where they looked first.</p>
<p>Now repeat the test with a different region. A link that always opens the western dashboard will pass the first rehearsal and fail the second. Carry the region from the alert into the destination and show it visibly on the page. If the operator changes the region manually, record that choice alongside the result. The next shift should be able to repeat the exact comparison.</p>
<p>A final check is to follow the route after a change of ownership. A service registry may already show the new team while the paging system still uses the previous one. Compare the paging route with the registry. If it still points to the old team, update it. Send a test through the authorised channel and confirm it reaches the new team.</p>
<h3>Common mistakes</h3>
<p>A team checks that each alert contains a URL but never opens it. The page can point to an inaccessible document or an old service. Test the destination as the intended reader after each change in ownership.</p>
<p>Another team puts a restart command at the top of every runbook. In a booking incident it can interrupt active writes and create a connection storm. Begin with the observation that distinguishes the likely failure from other causes.</p>
<h3>When volume grows tenfold</h3>
<p>With hundreds of services, keep a shared alert schema and a registry of valid team identifiers. Run a periodic reconciliation between the registry, the routing system and the service inventory. Retain a fallback route for an unknown owner and investigate why that route was needed.</p>
<h3>Abuse and defence</h3>
<p>An alert can contain fields derived from user input. Keep untrusted values out of commands and clickable destinations. Restrict who may change a runbook or its routing policy. Require a review for actions that can affect the whole fleet.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Remove the severity from the repaired booking rule. What should the second check report?</p>
<details><summary>Show the result</summary><p>Insert alerts[0].pop("severity") before the second write. The check reports a missing severity and the final assertion fails. The failed process is the intended result for this variant.</p></details>
<p><strong>Advanced.</strong> Add a rule for a second region with a team name that does not exist. Make the validator catch it.</p>
<details><summary>One solution</summary><p>Define an allowed set containing booking-team and messaging. Check membership after checking that the owner is present. A new owner outside that set produces an unknown-owner error. In a live system use the current team registry.</p></details>
<p><strong>LabFlow.</strong> Choose a page about a booking failure. Ask a colleague to follow the first step with ordinary on-call permissions. Record the time, the evidence they found and the first question they had to ask you.</p>
<h3>Check your understanding</h3>
<p>1. Which field should survive a change of staff? A. A personal phone number. B. A team identifier. C. A former engineer's name.</p>
<details><summary>Answer</summary><p>B points to a maintained rotation. A and C become stale when people change roles.</p></details>
<p>2. A file exists. What is still unknown? A. Whether the instruction works. B. Whether it has a name. C. Whether a file exists.</p>
<details><summary>Answer</summary><p>A needs a rehearsal. B and C follow from the file check.</p></details>
<p>3. Which action belongs first in the booking example? A. Restart every machine. B. Delete the queue. C. Check a booking in the affected region.</p>
<details><summary>Answer</summary><p>C checks the symptom. A and B can harm unrelated work.</p></details>
<p>4. How do you verify a postmortem action? A. Replay the fault. B. Close the document. C. Rename the alert.</p>
<details><summary>Answer</summary><p>A tests the correction. B and C do not show that the next operator can act.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you know a runbook is usable?”</strong></p>
<p>“I'd ask someone with ordinary on-call access to use it during a rehearsal. I'd time the first check and note where they needed help. Then I'd test the corrected version with someone else.”</p>
<p><strong>“What if the page reaches the wrong team?”</strong></p>
<p>“I'd get the right team involved first. Then I'd compare the service registry with the routing rule and add a check that fails when the owner is missing or obsolete.”</p>
<p>Finish with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-5-quiz">the Chapter 9 quiz</a> before moving on to maintenance.</p>
`,
  vi: `
<p class="lead">Ba giờ mười bảy, cảnh báo đặt phòng tới đội đã bàn giao dịch vụ hai tháng trước. Đường dẫn mở tài liệu của bản cũ. Người cuối cùng nhận tin biết cách khởi động lại ứng dụng nhưng chẳng biết làm vậy có giúp gì không.</p>
<p>Bạn sẽ dựng phép kiểm nhỏ để bắt hướng dẫn thiếu trước khi gọi người trực. Bạn cũng sẽ thử hành động đầu tiên và biến bài học sau sự cố thành thay đổi còn tác dụng qua lần tổ chức lại đội.</p>
<h3>Lần theo tin tới người nhận</h3>
<p>Luật cảnh báo mô tả điều kiện. Chính sách định tuyến chọn nơi nhận. Lịch trực xác định ai chịu trách nhiệm lúc đó. Hướng dẫn thao tác (runbook) đưa cho người ấy chuỗi kiểm tra và hành động đã thử với tình huống quen thuộc.</p>
<pre><code class="language-text">điều kiện → cảnh báo → đội phụ trách → người đang trực
                         ↓                  ↓
                       mức độ           phép kiểm đầu
                                            ↓
                                  hướng dẫn và bằng chứng</code></pre>
<p>Nơi phụ trách thường nên là đội hoặc vai dịch vụ. Tên cá nhân dễ cũ khi người ta đổi việc. Kiểm đội còn trong danh mục định tuyến và ca hiện tại có người nhận. Phần lịch trực và leo thang đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-2-2-lich-truc">Incident Response 2.2</a> và <a href="/courses/incident-response/learn?lessonSlug=ir-2-3-leo-thang">Bài 2.3</a>.</p>
<p>Với lỗi đặt phòng, bước đầu có thể là kiểm lượt đặt thử mới trong vùng bị ảnh hưởng. Hướng dẫn cần nói mong đợi gì và làm gì nếu kết quả khác đồ thị. Bước nào làm đổi dữ liệu thật thì ghi rõ ai được phép thực hiện.</p>
<h3>Màn hình đầu cần gì?</h3>
<p>Tin gọi trực cần nói hành trình nào lỗi, mức tác động, nơi xem và bước an toàn đầu tiên. Người nhận nên mở được bảng đúng dịch vụ với khoảng giờ và vùng đã chọn sẵn.</p>
<p>Giả sử cảnh báo ghi 240 trong 2.000 lượt đặt lỗi trong năm phút. Tỉ lệ là mười hai phần trăm. Vùng khác có hai lỗi trên một nghìn. Gộp lại là 242 trên 3.000, khoảng 8,07%. Chỉ nhìn đồ thị chung dễ khiến người trực đi xem cả hai vùng trong khi vùng đầu cần chú ý trước.</p>
<p>Chọn mức độ theo tính khẩn. Đường đặt phòng hỏng có thể cần gọi ngay. Báo cáo giao được ngày mai có thể chỉ cần phiếu. Ghi bằng chứng nào khiến bạn nâng hoặc hạ mức khẩn.</p>
<h3>Kiểm cấu hình trước khi phát hành</h3>
<p>Mã Python ghi tệp JSON nhỏ và hai tệp hướng dẫn ngắn trong thư mục tạm. Nó kiểm người phụ trách, mức độ, hành động đầu và tên tệp có giá trị. Nó còn kiểm mức độ thuộc tập cho phép và tệp được nêu có trong cùng thư mục.</p>
<p>Lần đầu dự kiến trượt. Mã điền trường thiếu, tạo tệp và chạy đúng phép kiểm ấy lần nữa. Thư mục tạm biến mất khi chương trình kết thúc.</p>
<p>Lưu mã thành <code>runbook-truc.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Luật đặt phòng thiếu người phụ trách, hành động đầu và tệp ở đích đã ghi. Luật thư qua được. Sau sửa cả hai đều qua. Kết quả chỉ chứng minh cấu hình đạt những điều kiện này. Tệp có chỉ dẫn lỗi thời vẫn có thể qua.</p>
<p>Bạn có thể tách bộ kiểm khỏi dữ liệu mẫu rồi chạy trên bản sắp phát hành. Nếu tin gọi trực thiếu thông tin thiết yếu, phép kiểm cần làm lần phát hành trượt. Đảm bảo luật đang tắt cũng phải qua kiểm trước khi bật lại.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Đây là bản ghi mẫu cho lỗi đặt phòng ở một vùng. Bước đầu dùng tài khoản thử, phần bằng chứng ghi điều người trực cần thấy. Ví dụ giả định danh mục đội đã nối booking-team với lịch trực hiện tại.</p>
<!-- real -->
<p>Mở đường dẫn bằng quyền người trực. Đường dẫn tác giả mở được có thể không mở được với người nhận. Thử bước đầu trong môi trường thử rồi bấm giờ cho đồng nghiệp chưa quen dịch vụ làm xong.</p>
<p>Trong mười hai cảnh báo thử, giả sử chín tới đúng đội, trong đó tám có bước đầu dùng được. Tỉ lệ đạt từ đầu tới cuối là tám trên mười hai, khoảng 66,7%. Báo tám trên chín sẽ che mất ba lượt chưa tìm được người phụ trách.</p>
<h3>Sau sự cố, đổi gì?</h3>
<p>Bản rà soát không đổ lỗi (blameless postmortem) xem điều kiện nào khiến sai sót có thể xảy ra. Quy trình đầy đủ đã có ở <a href="/courses/incident-response/learn?lessonSlug=ir-10-1-van-hoa">Incident Response 10.1</a>. Giả sử người trực mở sai bảng vì đường dẫn thiếu bộ lọc vùng.</p>
<p>Cách sửa kỹ thuật có thể là phép kiểm đường dẫn chứa vùng từ cảnh báo. Giao người phụ trách rồi chạy mỗi khi đổi cấu hình. Sau đó phát lại sự cố với người khác. Nếu tin mới vẫn dẫn sai nơi, việc sửa chưa xong.</p>
<p><strong>Thử bàn giao trước lần gọi đầu.</strong> Đưa đồng nghiệp thông báo trong ví dụ rồi nhờ họ xử lý mà không mở kho mã. Họ cần biết kiểm dịch vụ nào, kết quả bình thường ra sao và gửi bằng chứng tới đâu. Nếu họ phải hỏi tên bảng, đặt đường dẫn vào nơi họ tìm đầu tiên.</p>
<p>Thử lại với vùng khác. Đường dẫn luôn mở bảng phía tây sẽ qua lần đầu rồi trượt lần sau. Truyền vùng từ cảnh báo tới đích và hiện rõ trên trang. Nếu người trực tự đổi vùng, ghi lựa chọn cạnh kết quả để ca sau lặp lại đúng phép so.</p>
<p>Cuối cùng, thử đường đi sau lần đổi đội phụ trách. Danh mục có thể đã hiện đội mới mà hệ thống gọi người vẫn dùng đội cũ. Đối chiếu tuyến gọi người với danh mục. Nếu còn trỏ tới đội cũ, sửa tuyến. Gửi tin thử qua kênh được phép và xác nhận tin tới đúng đội mới.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội kiểm mỗi cảnh báo có đường dẫn nhưng chẳng bao giờ mở thử. Tin có thể trỏ tới tài liệu không được phép xem hoặc dịch vụ cũ. Thử bằng quyền người đọc sau mỗi lần đổi đội phụ trách.</p>
<p>Đội khác đặt lệnh khởi động lại lên đầu mọi hướng dẫn. Lúc đặt phòng lỗi, việc ấy có thể cắt lệnh ghi và gây bão kết nối. Bắt đầu bằng dấu hiệu phân biệt lỗi nghi ngờ với nguyên nhân khác.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với hàng trăm dịch vụ, giữ cấu trúc cảnh báo chung và danh sách mã đội hợp lệ. Định kỳ đối chiếu danh sách với hệ thống định tuyến và danh mục dịch vụ. Có đường dự phòng khi chưa biết đội phụ trách, rồi điều tra vì sao phải dùng đường đó.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Cảnh báo có thể chứa trường từ đầu vào người dùng. Tránh đưa giá trị chưa tin cậy vào lệnh và đích có thể bấm. Giới hạn người được sửa hướng dẫn hoặc luật định tuyến. Yêu cầu rà trước với hành động có thể ảnh hưởng cả cụm.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Bỏ mức độ khỏi luật đặt phòng đã sửa. Lần kiểm sau báo gì?</p>
<details><summary>Xem kết quả</summary><p>Thêm alerts[0].pop("severity") trước lần ghi thứ hai. Mã báo thiếu mức độ và phép khẳng định cuối trượt. Đây là kết quả mong đợi cho biến thể này.</p></details>
<p><strong>Nâng cao.</strong> Thêm luật vùng khác với tên đội không tồn tại. Cho bộ kiểm bắt được lỗi.</p>
<details><summary>Xem cách làm</summary><p>Tạo tập cho phép gồm booking-team và messaging. Sau khi kiểm có tên, kiểm tên thuộc tập ấy. Người phụ trách ngoài tập sinh lỗi không rõ đội. Khi chạy thật dùng danh mục đội mới nhất.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn tin báo lỗi đặt phòng. Nhờ đồng nghiệp làm bước đầu với quyền trực thường. Ghi thời gian, bằng chứng tìm thấy và câu đầu họ phải hỏi bạn.</p>
<h3>Tự kiểm tra</h3>
<p>1. Trường nào nên dùng được qua lần đổi nhân sự? A. Điện thoại cá nhân. B. Mã đội. C. Tên kỹ sư cũ.</p>
<details><summary>Đáp án</summary><p>B trỏ tới lịch trực được duy trì. A và C dễ cũ khi người đổi vai.</p></details>
<p>2. Tệp tồn tại. Còn gì chưa biết? A. Hướng dẫn có tác dụng không. B. Tệp có tên không. C. Có tệp không.</p>
<details><summary>Đáp án</summary><p>A cần diễn tập. B và C đã có từ phép kiểm tệp.</p></details>
<p>3. Bước đầu nào hợp với ví dụ đặt phòng? A. Khởi động lại mọi máy. B. Xoá hàng đợi. C. Thử đặt trong vùng lỗi.</p>
<details><summary>Đáp án</summary><p>C kiểm triệu chứng. A và B có thể làm hỏng việc khác.</p></details>
<p>4. Kiểm việc sửa sau sự cố bằng gì? A. Phát lại tình huống. B. Đóng tài liệu. C. Đổi tên cảnh báo.</p>
<details><summary>Đáp án</summary><p>A thử kết quả sửa. B và C chưa cho thấy người sau làm được gì.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em biết hướng dẫn dùng được bằng cách nào?”</strong></p>
<p>“Em nhờ người có quyền trực thường làm theo trong buổi diễn tập. Em bấm giờ bước đầu và ghi chỗ họ cần trợ giúp. Sửa xong em nhờ người khác thử lại.”</p>
<p><strong>“Tin tới sai đội thì sao?”</strong></p>
<p>“Em đưa đúng đội vào trước. Sau đó em so danh mục dịch vụ với luật định tuyến và thêm phép kiểm báo lỗi khi thiếu hoặc sai người phụ trách.”</p>
<p>Làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-9-5-quiz">bài kiểm tra Chương 9</a> rồi sang phần bảo trì.</p>
`,
});
