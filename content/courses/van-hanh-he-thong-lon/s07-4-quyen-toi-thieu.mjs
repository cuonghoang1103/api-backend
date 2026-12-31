import { bai, code } from './s03-bai.mjs';

const example = `
SELECT current_user,
       has_table_privilege(current_user, 'bookings', 'SELECT') AS can_read,
       has_table_privilege(current_user, 'bookings', 'DELETE') AS can_delete,
       row_security_active('bookings') AS rls_active;
`;

export default bai({
  title: "7.4 — Least privilege and audit logs: database roles, break-glass access and tamper-evident trails|||7.4 — Quyền tối thiểu và nhật ký kiểm toán: vai trên CSDL, truy cập khẩn cấp và dấu vết chống sửa",
  slug: 'vhl-7-4-quyen-toi-thieu',
  description: "Thử quyền đọc theo hàng trên PostgreSQL, kiểm quyền ghi và phát hiện bản ghi kiểm toán bị sửa bằng chuỗi băm có mốc đối chiếu.",
  file: 'quyen-toi-thieu.sh',
  output: `
before=2
student_a=R1
student_b=R2
delete=denied
chain=t
after_edit=f
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A support engineer needs to check one student's room number. The team lends her the application account. It can read the whole booking table and delete rows. Later the student asks who opened the record. The database log shows only the shared account.</p>
<p>You will separate the permissions needed for ordinary work, test row-level security with two database roles and check whether someone has changed the audit history. You will also design a temporary path for urgent access.</p>
<h3>Start with the task</h3>
<p>Least privilege means giving an identity the permissions needed for its task and no more. A report reader may need to count bookings by room. A booking worker may need to insert a reservation. A migration tool may need to add a column. The person who runs a report rarely needs all three powers.</p>
<pre><code class="language-text">student → app identity → approved booking operations
support → read-only view → limited fields
migration job → schema role → reviewed change
emergency operator → temporary grant → audit record</code></pre>
<p>A role is a named set of permissions. Start with separate identities for the application, reporting, migrations and administration. Use a read-only view for a report that needs fewer columns. Restrict the migration identity to the deployment process and avoid giving the application ownership of the tables.</p>
<p>If a service has four workers and all use the same broad account, losing control of one worker can expose every operation the account permits. Splitting the roles by function gives you a smaller set of actions to investigate.</p>
<h3>A table is still too wide</h3>
<p>A SELECT grant answers whether a role may read a table. Row-level security, or RLS, can decide which rows are visible to that role. Think of a filing cabinet where each person has permission to open only their own drawer.</p>
<p>For a table containing two students' bookings, a policy can compare the owner column to the current database role. An application that uses a common pool needs a trustworthy way to carry the authenticated user's identity to the database. A role shared by everyone cannot distinguish people on its own.</p>
<p>Keep the policy test separate from the application test. A database owner, superuser or role with bypass privileges may see more than an ordinary role. A test run as administrator can give the wrong impression about what a user sees.</p>
<h3>What makes a useful audit record?</h3>
<p>An audit record should answer who performed which operation, on whose record, at what time and with what result. Include the service identity, the human actor where applicable, a request reference and a reason for exceptional access. Avoid copying the sensitive field into the log.</p>
<p>A hash chain links entries. Each entry's digest covers the previous digest and the new entry. Changing an earlier action changes the digest that should appear at the end. Keep a trusted checkpoint outside the system that writes the log. Without it, someone with control of the log could replace the history and its final digest together.</p>
<h3>Try two roles and a changed history</h3>
<p>The script creates a disposable cluster, two roles and two booking rows. Both roles get SELECT. The first count comes before the policy is enabled. After the policy is enabled, each role reads its own room. A DELETE attempt must fail with a permission error.</p>
<p>The audit test stores two actions, keeps the final digest in the shell and recomputes it from the actions. It then changes the first action in the temporary table and runs the check again.</p>
<p>Save the code as <code>quyen-toi-thieu.sh</code> and run the command below. I ran it on PostgreSQL 14.19 and 17.12. The disposable cluster listens on a private Unix socket and cleans up on exit.</p>
<!-- lab -->
<p>The first role sees two rows before the policy. Afterwards student_a sees R1 and student_b sees R2. Neither got DELETE permission. The initial chain check is true and the check after the edit is false. The action changed while the trusted digest stayed the same.</p>
<p>The lab uses a fixed two-entry format. For a longer history, check sequence continuity, every link and the final checkpoint. Use a canonical encoding of fields so two machines can reproduce the same bytes. A digest can show that the history changed. It cannot establish that an entry was truthful when first written.</p>
<h3>Putting it into a real system</h3>
<p>An operator can use the following query to inspect effective permissions for the current account. Run it once as an ordinary application role and once as the reporting role. Compare the result with the intended access matrix.</p>
<!-- real -->
<p>A true result for SELECT still leaves the row policy to check. Test with two records belonging to different users and verify both the allowed and denied cases. Check that a connection returned to the pool cannot carry an earlier user's identity into the next request. The <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Web Security lesson on permission tests</a> covers the application side.</p>
<p>For emergency access, use a break-glass procedure. Record the reason, approver, scope and expiry before granting access. Have a second person review the actions and verify that the grant and active session have ended. If the emergency lasts longer than expected, make the extension a new recorded decision.</p>
<h3>Responsibility for the records</h3>
<p>Article 37 of Vietnam's Law 91/2025/QH15 calls for appropriate organisational and technical safeguards. A restricted audit history helps show what happened. It can itself contain personal data, so define who can read it and how long it stays. The law does not prescribe the particular two-entry chain used here.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<p>For a real audit trail, test the path in both directions. Start with a support ticket and find the corresponding access record. Then choose a record and find the approval that justified it. If the team can do only the first lookup, it may miss accesses that had no ticket in the first place. Include a denied attempt and verify that its outcome is recorded too.</p>
<p>A useful review also checks inherited grants. A role with no direct permission may still inherit access through membership in a group. Ask the database for the effective permission and compare it with the intended scope.</p>
<h3>Common mistakes</h3>
<p>A team tests with a database owner because the connection is convenient. The owner may bypass ordinary row policies. Run the same checks with the actual application role and record the effective identity.</p>
<p>Another team stores only the latest digest in the same database as the log. It can detect accidental damage but provides weaker evidence against deliberate replacement. Copy signed or otherwise protected checkpoints to an independently controlled destination.</p>
<h3>When volume grows tenfold</h3>
<p>A million reads a day can create a large audit history. Choose the events needed to answer specific questions. Protect the identity mapping and keep a searchable index of references. Test retrieval for one account across a date boundary and measure how long the investigation takes.</p>
<h3>Abuse and defence</h3>
<p>A temporary grant that never expires becomes a permanent path into the service. Limit its duration, alert on use and review outstanding grants. Test that a former operator cannot use a saved session after access has been withdrawn.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What did the SELECT grant allow before the policy?</p>
<details><summary>Show the result</summary><p>The first role could see both rows. After RLS it saw one. The grant remained in place and the policy narrowed the visible set.</p></details>
<p><strong>Advanced.</strong> Change the second action instead of the first. Predict the final verification.</p>
<details><summary>One solution</summary><p>In the final update use seq=2. The digest calculation now sees a different second action. The original checkpoint stays fixed, so the final result is false.</p></details>
<p><strong>LabFlow.</strong> Write a permission matrix for support, the booking API and migration jobs. Include a denied test for each role, then design an emergency access record with a deadline.</p>
<h3>Check your understanding</h3>
<p>1. What limits the visible rows? A. The policy. B. A table name. C. The connection count.</p>
<details><summary>Answer</summary><p>A filters rows. B identifies an object and C measures sessions.</p></details>
<p>2. Which account should run an ordinary permission test? A. A superuser. B. The actual service role. C. The table owner.</p>
<details><summary>Answer</summary><p>B exercises the real permissions. A and C may bypass the policy.</p></details>
<p>3. Where should a trusted checkpoint live? A. In the same editable row. B. In the request body. C. Under separate control.</p>
<details><summary>Answer</summary><p>C gives an independent reference. A can change with the log and B gives the requester control.</p></details>
<p>4. What should happen after emergency access ends? A. Verify revocation. B. Keep the grant. C. Remove the audit record.</p>
<details><summary>Answer</summary><p>A closes the temporary path. B keeps it open and C removes evidence.</p></details>
<h3>At an interview</h3>
<p><strong>“A support agent needs one record. What would you grant?”</strong></p>
<p>“I'd give access through a narrow view or a restricted operation. I'd check the actor and the target record in the audit trail. If the agent needs more, I'd use a temporary approved grant.”</p>
<p><strong>“Can a hash chain prove nobody changed a log?”</strong></p>
<p>“I'd need a trusted checkpoint and a way to verify the sequence. The chain helps detect edits relative to that checkpoint. I'd also check who could write the original events.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Lesson 7.5</a> turns a student's request into a set of deadlines and checks.</p>
`,
  vi: `
<p class="lead">Nhân viên hỗ trợ cần xem số phòng của một sinh viên. Đội cho bạn ấy mượn tài khoản ứng dụng. Tài khoản này đọc được cả bảng và xoá được dòng. Sau đó sinh viên hỏi ai mở hồ sơ. Nhật ký cơ sở dữ liệu chỉ hiện tài khoản dùng chung.</p>
<p>Bạn sẽ tách quyền cho từng công việc, thử bảo mật mức dòng với hai vai PostgreSQL và kiểm xem lịch sử kiểm toán có bị sửa không. Bạn cũng sẽ thiết kế đường truy cập tạm khi cần xử lý khẩn.</p>
<h3>Bắt đầu từ việc cần làm</h3>
<p>Quyền tối thiểu (least privilege) là cấp cho một danh tính đúng phần cần cho nhiệm vụ. Bên làm báo cáo có thể cần đếm lượt đặt theo phòng. Worker đặt phòng cần thêm lượt mới. Công cụ migration cần thêm cột. Người chạy báo cáo hiếm khi cần cả ba quyền.</p>
<pre><code class="language-text">sinh viên → danh tính ứng dụng → thao tác đặt đã duyệt
hỗ trợ → khung nhìn chỉ đọc → ít trường
migration → vai đổi cấu trúc → thay đổi đã duyệt
người trực khẩn → quyền tạm → nhật ký kiểm toán</code></pre>
<p>Vai (role) là tập quyền có tên. Bắt đầu bằng danh tính riêng cho ứng dụng, báo cáo, migration và quản trị. Dùng khung nhìn chỉ đọc nếu báo cáo cần ít cột hơn. Chỉ cho quy trình triển khai dùng vai migration và tránh để ứng dụng sở hữu bảng.</p>
<p>Nếu dịch vụ có bốn worker cùng dùng tài khoản quyền rộng, mất quyền kiểm soát một worker có thể làm lộ mọi thao tác tài khoản đó cho phép. Tách vai theo nhiệm vụ giúp thu hẹp phần cần điều tra.</p>
<h3>Cả bảng vẫn quá rộng</h3>
<p>Quyền SELECT trả lời vai có được đọc bảng không. Bảo mật mức dòng (row-level security, RLS) quyết định vai thấy những dòng nào. Hình dung tủ hồ sơ mà mỗi người chỉ được mở ngăn của mình.</p>
<p>Với bảng đặt phòng của hai sinh viên, chính sách có thể so cột chủ sở hữu với vai hiện tại. Ứng dụng dùng chung nhóm kết nối cần cách đáng tin để truyền danh tính người đã xác thực tới cơ sở dữ liệu. Một vai chung cho mọi người không tự phân biệt được từng người.</p>
<p>Tách phép thử chính sách khỏi phép thử ứng dụng. Chủ bảng, quản trị cao nhất hoặc vai được phép bỏ qua chính sách có thể thấy nhiều hơn vai thường. Thử bằng quản trị dễ khiến bạn hiểu sai về điều người dùng thấy.</p>
<h3>Nhật ký kiểm toán cần ghi gì?</h3>
<p>Bản ghi kiểm toán cần trả lời ai làm thao tác gì, trên hồ sơ của ai, lúc nào và kết quả ra sao. Ghi danh tính dịch vụ, người thao tác nếu có, mã yêu cầu và lý do truy cập đặc biệt. Tránh chép trường nhạy cảm vào nhật ký.</p>
<p>Chuỗi băm (hash chain) nối các bản ghi. Giá trị băm mỗi dòng bao gồm giá trị trước và nội dung mới. Sửa hành động cũ làm đổi kết quả lẽ ra phải có ở cuối. Giữ mốc đối chiếu đáng tin bên ngoài nơi ghi nhật ký. Nếu thiếu nó, người kiểm soát nhật ký có thể thay cả lịch sử lẫn giá trị cuối.</p>
<h3>Thử hai vai và một lịch sử bị sửa</h3>
<p>Mã tạo cụm tạm, hai vai và hai dòng đặt phòng. Cả hai được cấp SELECT. Lần đếm đầu diễn ra trước khi bật chính sách. Bật xong thì mỗi vai đọc phòng của mình. Lệnh DELETE phải bị từ chối vì thiếu quyền.</p>
<p>Phần kiểm toán lưu hai hành động, giữ giá trị băm cuối trong shell rồi tính lại từ hành động. Sau đó mã đổi hành động đầu tiên trong bảng tạm và kiểm lại.</p>
<p>Lưu mã thành <code>quyen-toi-thieu.sh</code> rồi chạy lệnh dưới đây. Mình đã chạy trên PostgreSQL 14.19 và 17.12. Cụm tạm chỉ nghe trên Unix socket riêng, tự dọn lúc thoát.</p>
<!-- lab -->
<p>Vai đầu thấy hai dòng trước khi có chính sách. Sau đó student_a thấy R1, student_b thấy R2. Cả hai đều chưa được cấp DELETE. Lần kiểm chuỗi đầu trả đúng, sau sửa trả sai. Hành động đổi mà mốc đáng tin vẫn nguyên.</p>
<p>Lab dùng định dạng cố định hai bản ghi. Với lịch sử dài, kiểm thứ tự liên tục, từng mắt nối và mốc cuối. Dùng cách mã hoá trường thống nhất để hai máy tạo lại cùng dãy byte. Giá trị băm cho thấy lịch sử đã đổi, chưa chứng minh nội dung lúc ghi đầu tiên là thật.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Người trực có thể dùng câu sau để xem quyền thực tế của tài khoản hiện tại. Chạy một lần bằng vai ứng dụng thường, một lần bằng vai báo cáo. So kết quả với bảng quyền dự kiến.</p>
<!-- real -->
<p>SELECT trả đúng vẫn cần kiểm chính sách dòng. Thử với bản ghi của hai người và xác minh cả trường hợp được phép lẫn bị từ chối. Kiểm kết nối trả về nhóm không mang danh tính người trước sang lượt sau. Phần ứng dụng đã có ở <a href="/courses/web-security/learn?lessonSlug=sec-3-4-test-quyen">Web Security 3.4</a>.</p>
<p>Khi cần quyền khẩn, dùng quy trình mở quyền khẩn cấp (break-glass). Ghi lý do, người duyệt, phạm vi và hạn trước khi cấp. Nhờ người thứ hai rà thao tác và xác minh quyền cùng phiên đang mở đã kết thúc. Nếu sự cố kéo dài, ghi gia hạn thành quyết định mới.</p>
<h3>Trách nhiệm với bản ghi</h3>
<p>Điều 37 Luật 91/2025/QH15 yêu cầu biện pháp quản lý và kỹ thuật phù hợp. Lịch sử kiểm toán giới hạn quyền giúp làm rõ sự việc. Chính nó cũng có thể chứa dữ liệu cá nhân nên bạn cần xác định người đọc và thời gian giữ. Luật không quy định phải dùng chuỗi hai dòng như bài thử.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<p>Với nhật ký thật, thử cả hai chiều. Từ phiếu hỗ trợ tìm bản ghi truy cập. Rồi chọn một bản ghi và tìm quyết định duyệt tương ứng. Nếu chỉ làm được chiều đầu, đội có thể bỏ sót những lần truy cập vốn không có phiếu. Thử thêm một lượt bị từ chối và kiểm kết quả cũng được ghi.</p>
<p>Khi rà quyền, xem cả quyền thừa hưởng. Vai không được cấp trực tiếp vẫn có thể đọc qua nhóm mà nó tham gia. Hỏi cơ sở dữ liệu về quyền thực tế rồi so với phạm vi dự kiến.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội thử bằng chủ bảng vì tiện nối. Chủ bảng có thể bỏ qua chính sách thông thường. Chạy cùng phép kiểm với vai ứng dụng thật và ghi danh tính có hiệu lực.</p>
<p>Đội khác lưu giá trị băm cuối ngay trong cơ sở dữ liệu chứa nhật ký. Cách ấy có thể bắt hỏng tình cờ nhưng yếu hơn trước việc thay thế có chủ ý. Đưa mốc có chữ ký hoặc được bảo vệ riêng tới nơi do bên độc lập quản lý.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Một triệu lượt đọc mỗi ngày có thể tạo lịch sử rất lớn. Chọn sự kiện cần để trả lời câu hỏi cụ thể. Bảo vệ bảng nối danh tính và giữ chỉ mục tra cứu mã tham chiếu. Thử tìm một tài khoản qua mốc đổi ngày rồi đo thời gian điều tra.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Quyền tạm không hết hạn sẽ thành đường vào thường trực. Giới hạn thời gian, báo khi có người dùng và rà quyền còn mở. Thử xem người đã bị thu hồi quyền có dùng được phiên đã lưu không.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Quyền SELECT cho phép gì trước khi có chính sách?</p>
<details><summary>Xem kết quả</summary><p>Vai đầu thấy cả hai dòng. Sau RLS chỉ thấy một. Quyền cấp vẫn nguyên, chính sách thu hẹp phần nhìn thấy.</p></details>
<p><strong>Nâng cao.</strong> Sửa hành động thứ hai thay vì đầu. Dự đoán lần kiểm cuối.</p>
<details><summary>Xem cách làm</summary><p>Trong câu cập nhật cuối dùng seq=2. Phép tính gặp hành động thứ hai khác trước. Mốc cũ giữ nguyên nên kết quả cuối là sai.</p></details>
<p><strong>Áp vào LabFlow.</strong> Lập bảng quyền cho hỗ trợ, API đặt phòng và migration. Mỗi vai có một phép thử bị từ chối. Gợi ý là viết thêm bản ghi truy cập khẩn có hạn.</p>
<h3>Tự kiểm tra</h3>
<p>1. Điều gì giới hạn dòng nhìn thấy? A. Chính sách. B. Tên bảng. C. Số kết nối.</p>
<details><summary>Đáp án</summary><p>A lọc dòng. B nhận diện đối tượng, C đếm phiên.</p></details>
<p>2. Nên thử quyền thường bằng tài khoản nào? A. Quản trị cao nhất. B. Vai dịch vụ thực tế. C. Chủ bảng.</p>
<details><summary>Đáp án</summary><p>B thử đúng quyền. A và C có thể bỏ qua chính sách.</p></details>
<p>3. Mốc đáng tin nên nằm đâu? A. Trong dòng sửa được. B. Trong yêu cầu của khách. C. Nơi kiểm soát riêng.</p>
<details><summary>Đáp án</summary><p>C cho căn cứ độc lập. A có thể đổi cùng nhật ký, B trao quyền cho bên gọi.</p></details>
<p>4. Hết giờ truy cập khẩn thì làm gì? A. Kiểm thu hồi. B. Giữ quyền. C. Xoá nhật ký.</p>
<details><summary>Đáp án</summary><p>A đóng đường tạm. B để mở, C làm mất bằng chứng.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Hỗ trợ cần một hồ sơ thì em cấp quyền gì?”</strong></p>
<p>“Em cho xem qua khung nhìn hẹp hoặc thao tác giới hạn. Em kiểm người xem và hồ sơ đích trong nhật ký. Nếu cần thêm, em dùng quyền tạm có duyệt.”</p>
<p><strong>“Chuỗi băm chứng minh nhật ký chưa từng bị sửa được không?”</strong></p>
<p>“Em cần mốc đáng tin và cách kiểm cả dãy. Chuỗi giúp phát hiện sửa so với mốc ấy. Em còn xem ai được ghi sự kiện gốc.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-5-phap-ly">Bài 7.5</a>, bạn sẽ biến yêu cầu của sinh viên thành các hạn xử lý và phép kiểm.</p>
`,
});
