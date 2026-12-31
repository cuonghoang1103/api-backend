import { bai, code } from './s03-bai.mjs';

const example = `
SELECT d.request_id
FROM completed_deletions d
WHERE EXISTS (SELECT 1 FROM sessions s WHERE s.owner = d.subject_id)
   OR EXISTS (SELECT 1 FROM outbox o
              WHERE o.owner = d.subject_id AND o.sent_at IS NULL);
`;

export default bai({
  title: "7.6 — Retention, deletion and anonymisation: logs, backups and test environments|||7.6 — Giữ, xoá và ẩn danh hoá: log, bản sao lưu và môi trường thử nghiệm",
  slug: 'vhl-7-6-xoa-an-danh',
  description: "Đếm dữ liệu còn sót sau khi xoá tài khoản, thử nối lại dữ liệu giả và kiểm tra nguy cơ tái nhận dạng trước khi đưa dữ liệu sang môi trường thử.",
  file: 'xoa-an-danh.py',
  output: `
after_account [2, 1, 1, 1]
after_cleanup [0, 0, 0, 0]
group_id min_group 2
group_id,room min_group 1
unique_matches 4
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A student asks to delete an account. The application reports success. The next morning a reminder arrives from a queue created before the deletion. A month later the team restores an old backup for a rehearsal and the account appears again.</p>
<p>You will trace a deletion through several stores, design a check for restored copies and test how much information a supposedly anonymous export still reveals. All the records in the exercise are invented.</p>
<h3>What did the button do?</h3>
<p>A disabled account cannot sign in. A row marked deleted may still contain a name, an address and a history of visits. A physically removed account row can leave related records untouched. A user asking for deletion deserves a clear explanation of which actions the service has taken.</p>
<pre><code class="language-text">request → verify identity → decide scope → account and sessions
                              ↓             → exports and logs
                              ↓             → external processors
                        recovery check      → old copies</code></pre>
<p>Use the map from Lesson 7.1. For each destination, record the owner, the identifier used there, the retention rule and the result of the action. A notification queue may use a delivery ID rather than an account number. Keep a way to locate the pending work before deleting the mapping.</p>
<p>If the service has a valid reason to retain a particular record, separate it from ordinary use. Limit access to the purpose that remains. Explain what you retained and why through the approved process. Do not silently leave the whole profile active.</p>
<h3>What the law requires</h3>
<p>Article 3 of Law 91/2025/QH15 ties the storage period to the purpose unless other legal rules apply. Article 14 covers deletion and destruction, including cases where the purpose is complete or a statutory period expires. It also provides exceptions to a person's request, including cases under Article 19. If there is a legitimate reason why deletion cannot be carried out, the controller or the party that both controls and processes must inform the person.</p>
<p>Article 14 requires safe deletion and protection against unauthorised restoration. It also requires close control over de-identification and prohibits re-identification after that process except where the law provides otherwise. The exercise below compares invented records before any release. It does not use real de-identified data.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<h3>How long should each copy remain?</h3>
<p>Choose a period for each purpose. A login session might end at logout. A debug log may need a few days for investigation. A transaction record may be subject to separate obligations. These examples are engineering choices. Ask the owner for the applicable rule before assigning a duration.</p>
<p>Suppose the service keeps seven daily snapshots. A user is deleted immediately after a snapshot is made. The next recovery drill could still bring the old account back. Keep a protected record of deletion decisions outside the restored dataset and apply the relevant decisions before reopening. Give that record its own purpose, access limit and retention period.</p>
<p>Test the return path with a synthetic account. Restore an older copy into isolation, run the deletion checks, then ask the application to look up the test account. The <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS lesson on proving recovery</a> covers the general restore check.</p>
<h3>Count what remains</h3>
<p>The SQLite script creates a profile, two sessions, a log entry, an export and a toy snapshot for account one. The snapshot is an editable table so that you can see the effect immediately. Real backups can be immutable and need a separate lifecycle.</p>
<p>The script then compares a fictional export with an independent synthetic fixture. The two tables have no real identities. The first grouping uses a broad group label. The second includes the room, which makes the combinations more specific.</p>
<p>Save the code as <code>xoa-an-danh.py</code> and run the command below.</p>
<!-- lab -->
<p>After deleting the profile, two sessions and one record in each of the other three places remain. The subsequent cleanup leaves zero matches in all four. The second student's records are outside the scope of the deletion.</p>
<p>The first grouping has at least two records per group. Grouping by both fields reduces the minimum to one. The join returns four matches, one for each synthetic row. The test shows that a second source with the same combinations can make a supposedly anonymous row unique.</p>
<h3>What does k-anonymity buy you?</h3>
<p>For a chosen set of identifying characteristics, k-anonymity requires each combination to occur at least k times. With k equal to two, every person shares those characteristics with at least one other person. It matters which characteristics you include. A room and an exact time can distinguish people who otherwise look alike.</p>
<p>Even when all groups meet the chosen threshold, a group may share the same private outcome. Knowing a person belongs to that group could reveal the outcome. Use a risk review, reduce detail and prefer synthetic records for development. Replacing names with stable IDs is pseudonymisation when the link can still be recovered.</p>
<h3>Putting it into a real system</h3>
<p>Before opening a restored copy, check the outstanding deletion list against active sessions and queued messages. This SQL assumes a controlled table of approved requests and a service-owned outbox. The result should contain no rows for the cases already completed.</p>
<!-- real -->
<p>The first check finds sessions still capable of accessing the service. The second finds work that could contact the person again. Keep the service closed to external traffic until both checks pass and the owner confirms exceptions. Run the checks with a fresh test account before relying on them.</p>
<p>For staging, start with generated data. If an issue needs a particular distribution of dates or room numbers, generate those patterns independently. Test that the staging environment cannot send real reminders or reach production payment services.</p>
<p>Give the person responsible for the final check a list of expected destinations. A zero count from a store that could not be reached is a misleading result. Record an explicit unknown state when the check fails, and keep the task open until the owner can supply evidence.</p>
<h3>Common mistakes</h3>
<p>A team reports completion after removing the account and leaves exports on a shared drive. The user may still appear in tomorrow's report. Ask the export owner to confirm the result and check the next scheduled run.</p>
<p>Another team removes names and calls the result anonymous. A stable ID, precise date or rare room can still distinguish a person. Review the combination with a synthetic test before considering release.</p>
<h3>When volume grows tenfold</h3>
<p>At scale, keep a queue of deletion tasks grouped by destination. Retry safely and record confirmation from each processor. A count of successful tasks is useful only alongside the number overdue and the oldest unfinished request.</p>
<h3>Abuse and defence</h3>
<p>An unauthorised deletion can destroy another person's history. Verify the request and keep a review path for exceptional cases. Restrict the account allowed to run bulk deletion and record counts rather than the original personal fields.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> How many records remain after removing only the account?</p>
<details><summary>Show the count</summary><p>Two sessions plus one log, one export and one snapshot entry give five. The later cleanup leaves zero in the four checks.</p></details>
<p><strong>Advanced.</strong> Remove room from the synthetic comparison. How many candidate pairs does the join produce?</p>
<details><summary>One solution</summary><p>Use only group_id in the join. Each of two rows in group A can match two fixture rows, and group B behaves the same way. That gives eight pairs. Count candidate pairs separately from unique matches.</p></details>
<p><strong>LabFlow.</strong> Write a deletion checklist for a test account that has a pending reminder and an old backup. Specify the point at which you would allow the restored environment to send messages again.</p>
<h3>Check your understanding</h3>
<p>1. The profile has gone. Which evidence still matters? A. The button colour. B. Remaining copies. C. The page title.</p>
<details><summary>Answer</summary><p>B shows whether the scope was covered. A and C only describe the interface.</p></details>
<p>2. Why keep deletion decisions outside a backup? A. To apply them after recovery. B. To grow the database. C. To open every account.</p>
<details><summary>Answer</summary><p>A prevents a restored account from becoming active again. B and C do not address the recovery problem.</p></details>
<p>3. The smallest group has one record. Does it meet k equal to two? A. Always. B. If the name is gone. C. No.</p>
<details><summary>Answer</summary><p>C follows from the group count. A and B ignore the minimum size.</p></details>
<p>4. What should a staging test use first? A. A complete live export. B. Generated records. C. A shared administrator account.</p>
<details><summary>Answer</summary><p>B can reproduce the pattern with less exposure. A copies personal data and C grants unnecessary access.</p></details>
<h3>At an interview</h3>
<p><strong>“Can you delete a row from every backup?”</strong></p>
<p>“I'd check whether the backup is immutable and what retention rules apply. I'd restrict access and make sure approved deletions are reapplied before a recovered system serves users.”</p>
<p><strong>“How do you know the export is anonymous?”</strong></p>
<p>“I'd review the combinations that can identify someone and test them on synthetic fixtures. A minimum group size helps answer one question, but I'd also check what a group reveals about its members.”</p>
<p>Finish with <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-7-quiz">the Chapter 7 quiz</a> before moving to security operations.</p>
`,
  vi: `
<p class="lead">Một bạn yêu cầu xoá tài khoản. Ứng dụng báo thành công. Sáng hôm sau, thư nhắc từ hàng đợi tạo trước lúc xoá vẫn tới. Một tháng sau, đội phục hồi bản sao cũ để diễn tập thì tài khoản ấy xuất hiện trở lại.</p>
<p>Bạn sẽ theo dấu việc xoá qua nhiều nơi, thiết kế phép kiểm cho bản vừa phục hồi và thử xem tệp tưởng đã ẩn danh còn tiết lộ bao nhiêu. Mọi bản ghi trong bài đều là giả.</p>
<h3>Nút xoá đã làm gì?</h3>
<p>Tài khoản bị vô hiệu hoá không đăng nhập được. Dòng đánh dấu đã xoá có thể vẫn chứa tên, địa chỉ và lịch sử truy cập. Xoá hẳn dòng tài khoản cũng có thể để nguyên bản ghi liên quan. Người yêu cầu cần được giải thích rõ dịch vụ đã làm những gì.</p>
<pre><code class="language-text">yêu cầu → xác minh → quyết định phạm vi → tài khoản và phiên
                       ↓                → tệp xuất và nhật ký
                       ↓                → bên xử lý ngoài
                 kiểm phục hồi          → bản sao cũ</code></pre>
<p>Dùng bản đồ Bài 7.1. Mỗi điểm đến cần có người phụ trách, mã dùng ở đó, quy tắc lưu và kết quả xử lý. Hàng đợi gửi thư có thể dùng mã giao thư thay vì mã tài khoản. Giữ cách tìm việc đang chờ trước khi xoá bảng nối.</p>
<p>Nếu có lý do hợp lệ phải giữ một bản ghi, tách nó khỏi việc sử dụng thường ngày. Giới hạn quyền theo mục đích còn lại. Giải thích đã giữ gì và vì sao qua quy trình được duyệt. Tránh để cả hồ sơ tiếp tục hoạt động mà người dùng không biết.</p>
<h3>Đọc quy định về xoá</h3>
<p>Điều 3 Luật 91/2025/QH15 gắn thời gian lưu với mục đích, trừ khi luật có quy định khác. Điều 14 nói về xoá, huỷ, gồm cả trường hợp đã xong mục đích hoặc hết hạn lưu theo luật. Điều này cũng nêu ngoại lệ với yêu cầu của cá nhân, trong đó có các trường hợp tại Điều 19. Nếu có lý do chính đáng khiến không thể xoá, bên kiểm soát hoặc bên vừa kiểm soát vừa xử lý phải báo cho người yêu cầu.</p>
<p>Điều 14 yêu cầu xoá an toàn, ngăn khôi phục trái phép, kiểm soát chặt việc khử nhận dạng và cấm tái nhận dạng sau đó trừ khi pháp luật có quy định khác. Bài thử dưới đây so hồ sơ giả trước khi công bố. Bạn không dùng dữ liệu thật đã khử nhận dạng để làm bài.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<h3>Mỗi bản nên giữ bao lâu?</h3>
<p>Chọn thời gian theo mục đích. Phiên đăng nhập có thể kết thúc khi đăng xuất. Nhật ký gỡ lỗi có thể cần vài ngày để điều tra. Bản ghi giao dịch có thể chịu nghĩa vụ riêng. Đây là ví dụ kỹ thuật. Hỏi người phụ trách quy định áp dụng trước khi đặt thời hạn.</p>
<p>Giả sử dịch vụ giữ bảy bản chụp hằng ngày. Một người được xoá ngay sau lần chụp. Buổi diễn tập tiếp theo có thể làm tài khoản cũ sống lại. Giữ bản ghi quyết định xoá có bảo vệ ở ngoài tập dữ liệu được phục hồi, áp dụng các quyết định liên quan trước khi mở lại. Bản ghi này cũng cần mục đích, giới hạn quyền và thời hạn riêng.</p>
<p>Thử đường quay về với tài khoản giả. Phục hồi bản cũ ở nơi cô lập, chạy kiểm xoá rồi nhờ ứng dụng tra tài khoản thử. Phép kiểm phục hồi chung đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4</a>.</p>
<h3>Đếm phần còn sót</h3>
<p>Mã SQLite tạo hồ sơ, hai phiên, một dòng nhật ký, một tệp xuất và một bản chụp mẫu cho tài khoản một. Bản chụp là bảng sửa được để bạn thấy tác dụng ngay. Bản sao thật có thể bất biến và cần vòng đời riêng.</p>
<p>Mã tiếp tục so tệp xuất giả với bảng đối chiếu giả độc lập. Hai bảng đều không có danh tính thật. Lần đầu chỉ nhóm theo nhãn chung. Lần sau thêm phòng, khiến tổ hợp cụ thể hơn.</p>
<p>Lưu mã thành <code>xoa-an-danh.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Xoá hồ sơ rồi vẫn còn hai phiên và một dòng ở mỗi nơi trong ba nơi kia. Dọn tiếp thì cả bốn phép đếm về không. Tài khoản thứ hai nằm ngoài phạm vi xoá.</p>
<p>Lần nhóm đầu có ít nhất hai dòng mỗi nhóm. Thêm trường phòng thì mức thấp nhất còn một. Phép nối trả bốn lượt khớp, mỗi dòng giả ứng với một lượt. Một nguồn thứ hai có cùng tổ hợp có thể khiến dòng tưởng đã ẩn danh trở thành duy nhất.</p>
<h3>K-ẩn danh giúp được bao nhiêu?</h3>
<p>Với tập đặc điểm đã chọn, k-ẩn danh (k-anonymity) yêu cầu mỗi tổ hợp xuất hiện ít nhất k lần. Với k bằng hai, mỗi người có ít nhất một người khác cùng đặc điểm. Chọn đặc điểm nào rất quan trọng. Phòng và giờ chính xác có thể phân biệt những người vốn trông giống nhau.</p>
<p>Ngay khi mọi nhóm đạt ngưỡng, cả nhóm vẫn có thể chung một kết quả riêng tư. Biết ai thuộc nhóm ấy có thể tiết lộ kết quả. Hãy đánh giá rủi ro, giảm chi tiết và ưu tiên dữ liệu giả để phát triển. Thay tên bằng mã ổn định vẫn chỉ là dùng bí danh (pseudonymisation) nếu nối lại được.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Trước khi mở bản phục hồi, so danh sách xoá còn hiệu lực với phiên đang mở và thư chờ gửi. SQL dưới đây giả định có bảng yêu cầu đã duyệt và hộp thư đi của dịch vụ. Các trường hợp đã hoàn tất phải không trả dòng nào.</p>
<!-- real -->
<p>Phép kiểm đầu tìm phiên vẫn truy cập được. Phép sau tìm việc có thể liên hệ lại với người ấy. Giữ hệ thống đóng với khách tới khi cả hai qua và người phụ trách xác nhận ngoại lệ. Thử với tài khoản mới trước khi dựa vào phép kiểm.</p>
<p>Với môi trường staging, bắt đầu bằng dữ liệu tự sinh. Nếu lỗi cần phân bố ngày hoặc phòng đặc biệt, tạo riêng mẫu ấy. Kiểm môi trường thử không gửi thư thật hoặc đi tới dịch vụ thanh toán thật được.</p>
<p>Đưa người kiểm cuối danh sách các điểm đến cần xem. Số không từ nơi không liên lạc được dễ gây hiểu nhầm. Khi phép kiểm lỗi, ghi rõ chưa biết và để việc mở tới khi người phụ trách đưa được bằng chứng.</p>
<h3>Lỗi hay gặp</h3>
<p>Đội báo xong sau khi xoá tài khoản nhưng để tệp xuất trên ổ chung. Người dùng có thể vẫn hiện trong báo cáo ngày mai. Nhờ người phụ trách xác nhận rồi kiểm lần xuất theo lịch.</p>
<p>Đội khác bỏ tên rồi gọi là ẩn danh. Mã ổn định, ngày chính xác hoặc phòng hiếm vẫn có thể phân biệt một người. Kiểm tổ hợp trên dữ liệu giả trước khi cân nhắc công bố.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với quy mô lớn, giữ hàng đợi việc xoá theo từng điểm đến. Thử lại an toàn và lưu xác nhận của từng bên xử lý. Số việc thành công cần đi cùng số việc quá hạn và yêu cầu dở lâu nhất.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Xoá trái phép có thể phá lịch sử người khác. Xác minh yêu cầu và có đường xem xét ngoại lệ. Giới hạn tài khoản được xoá hàng loạt, ghi số lượng thay vì nội dung cá nhân gốc.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Chỉ xoá tài khoản thì còn bao nhiêu bản ghi?</p>
<details><summary>Xem cách tính</summary><p>Hai phiên cộng một dòng nhật ký, một dòng xuất và một dòng bản chụp là năm. Sau khi dọn, cả bốn phép đếm đều về không.</p></details>
<p><strong>Nâng cao.</strong> Bỏ phòng khỏi phép so giả. Có bao nhiêu cặp ứng viên?</p>
<details><summary>Xem cách làm</summary><p>Chỉ dùng group_id trong phép nối. Hai dòng nhóm A mỗi dòng khớp hai dòng đối chiếu, nhóm B cũng vậy. Có tám cặp. Đếm cặp ứng viên riêng với lượt khớp duy nhất.</p></details>
<p><strong>Áp vào LabFlow.</strong> Viết danh sách kiểm xoá tài khoản thử còn thư chờ và bản sao cũ. Ghi lúc nào bạn cho phép môi trường phục hồi gửi thư trở lại.</p>
<h3>Tự kiểm tra</h3>
<p>1. Hồ sơ đã biến mất. Bằng chứng nào còn cần? A. Màu nút. B. Bản sao còn lại. C. Tiêu đề trang.</p>
<details><summary>Đáp án</summary><p>B cho biết phạm vi đã đủ chưa. A và C chỉ mô tả giao diện.</p></details>
<p>2. Vì sao giữ quyết định xoá ngoài bản sao lưu? A. Để áp dụng sau phục hồi. B. Để tăng bảng. C. Để mở mọi tài khoản.</p>
<details><summary>Đáp án</summary><p>A ngăn tài khoản cũ hoạt động lại. B và C không giải quyết việc phục hồi.</p></details>
<p>3. Nhóm nhỏ nhất có một dòng. Đạt k bằng hai không? A. Luôn đạt. B. Nếu bỏ tên. C. Không.</p>
<details><summary>Đáp án</summary><p>C đúng theo số dòng. A và B bỏ qua kích thước tối thiểu.</p></details>
<p>4. Staging nên thử gì trước? A. Toàn bộ dữ liệu thật. B. Dữ liệu tự sinh. C. Tài khoản quản trị chung.</p>
<details><summary>Đáp án</summary><p>B giữ được mẫu cần thử với ít rủi ro hơn. A chép dữ liệu cá nhân, C cấp quyền thừa.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em xoá một dòng trong mọi bản sao lưu được không?”</strong></p>
<p>“Em sẽ kiểm bản sao có bất biến không và quy tắc lưu nào áp dụng. Em giới hạn quyền và bảo đảm chạy lại quyết định xoá đã duyệt trước khi phục vụ khách.”</p>
<p><strong>“Làm sao biết tệp đã ẩn danh?”</strong></p>
<p>“Em xem tổ hợp nào có thể nhận diện người rồi thử trên dữ liệu giả. Kích thước nhóm trả lời được một phần. Em còn xem nhóm ấy tiết lộ điều gì về thành viên.”</p>
<p>Làm <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-7-quiz">bài kiểm tra Chương 7</a> trước khi sang vận hành bảo mật.</p>
`,
});
