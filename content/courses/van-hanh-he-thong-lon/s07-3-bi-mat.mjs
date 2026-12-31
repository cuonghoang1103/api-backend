import { bai, code } from './s03-bai.mjs';

const example = `
SELECT loaded_version, count(*) AS workers, min(last_seen) AS oldest_report
FROM worker_inventory
WHERE service = 'booking-reminders'
GROUP BY loaded_version;
`;

export default bai({
  title: "7.3 — Secrets management at scale: vaults, short-lived credentials and automatic rotation|||7.3 — Quản lý bí mật ở quy mô lớn: kho bí mật, thông tin đăng nhập ngắn hạn và xoay tự động",
  slug: 'vhl-7-3-bi-mat',
  description: "Theo dõi vòng đời bí mật, thử quét dữ liệu giả, hết hạn và thu hồi. Lập kế hoạch xoay khoá mà không làm gián đoạn worker.",
  file: 'bi-mat.py',
  output: `
before [2]
after []
at_59 True at_60 False
at_30_old False at_30_new True
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A booking worker stops sending reminders at midnight. The team changed the sender credential at six in the evening and verified that a new worker could send a message. The worker that runs the midnight batch had been alive since morning. It still had the old value in memory.</p>
<p>You will map who uses a secret, decide how to replace it without losing work and test what happens when a credential expires or is revoked early. You will also practise checking for a leak without printing the leaked value.</p>
<h3>What needs to stay secret?</h3>
<p>A service name tells the application where to connect. A credential lets it act as a particular identity. The distinction matters when a developer shares a failing request with another team. The address may be useful for diagnosis. The credential can give the recipient the ability to send mail or read personal data.</p>
<p>A vault is a controlled store for secrets. A workload proves its identity and receives only the values or permissions it needs. The worker that sends a booking reminder should not inherit access to database backups just because both teams use the same vault.</p>
<pre><code class="language-text">Worker identity → vault policy → short-lived credential
       ↓                                ↓
   job reference                 delivery service
                                        ↓
                             result without the secret</code></pre>
<p>Ask how the worker first proves its identity. If the answer is a permanent password copied into every machine image, the team has moved the problem to a different place. Prefer an identity supplied by the runtime with a limited audience and a policy tied to the workload.</p>
<h3>A short lifetime is a contract</h3>
<p>Suppose a credential lasts sixty minutes. The worker begins renewal after forty-five minutes. That leaves fifteen minutes for a failed renewal and retry. If the issuer is unreachable for twenty minutes from that point, the worker runs out of time. Make the failure visible while there is still time to act.</p>
<p>At one hundred workers, renewal at the same instant can produce a burst of one hundred calls. If you spread them over ten minutes, the average is ten per minute. Preserve a safe margin before expiry. A random delay that pushes renewal beyond the deadline defeats the purpose.</p>
<p>Inventory every consumer, including the scheduled task that runs once a week. Record the owner, scope, last successful use and the version currently loaded. You need to know which workers can refresh a value while running and which must restart.</p>
<h3>Test the lifecycle with a fake value</h3>
<p>The script creates a synthetic marker and random bytes in memory. It searches three sample lines and reports only the matching line numbers. It then replaces the literal with a reference. A tiny local registry checks expiry and revocation against a clock represented by integers.</p>
<p>Save the code as <code>bi-mat.py</code> and run the command below.</p>
<!-- lab -->
<p>Line two is the only match. The replacement leaves no matching lines. At time 59 the credential is valid. At 60 it has expired. The last example checks a separate decision at time 30, when the old credential has been revoked and its replacement works.</p>
<p>The registry is a test fixture, not an identity service. It deliberately uses an exact marker. A real scanner can miss unknown formats and flag harmless strings. Follow the actual detection and response workflow in <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">DevSecOps 2.5</a>.</p>
<h3>Putting it into a real system</h3>
<p>A rotation job needs a way to measure adoption. This example is a query against a service-owned inventory of workers. The worker reports the identifier of the version it has loaded, never the credential. Include scheduled jobs that have no recent heartbeat in a separate check.</p>
<!-- real -->
<p>If 49 workers report version two and one reports version one, changing the issuer to accept only version two can break the last worker. Check why it is behind. Run a test message from that worker, then confirm the receiving service accepted the new identity.</p>
<p>For a routine rotation, issue the replacement, update consumers and verify adoption before retiring the old value. If the old credential is exposed, the priority changes. Revoke it promptly, isolate affected jobs and restore them with a replacement. The <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security lesson on Git history</a> covers the repository side of the response.</p>
<h3>A legal boundary for the operator</h3>
<p>Article 37 of Vietnam's Law 91/2025/QH15 requires appropriate measures to protect personal data. A credential that opens a personal data store deserves a review of the access it grants. The presence of a secret in a log does not by itself establish which personal records were read. Preserve the evidence needed to make that assessment.</p>
<p>Updated 31 December 2026. This is background for engineers and does not replace legal advice. Search by document number in the <a href="https://vbpl.moj.gov.vn/">national legal database</a>.</p>
<p><strong>What if the replacement is valid but has the wrong permissions?</strong> Imagine a worker that can read the status of a delivery but cannot send one. Its first health check succeeds. At midnight the batch fails. A test should exercise the operation the worker actually needs, with a synthetic destination that cannot deliver a real message. Verify the exact permission and the reported version together.</p>
<p>For an issuer that supports overlapping versions, set a deadline for the old one before starting the change. Record the time of the last successful use of each version at the receiving service. If the old version is still in use after the planned transition, identify the consumer. An unexplained call may be a forgotten job or an unauthorised use. Both need investigation.</p>
<p>Finally, check how the job behaves after a failed renewal. A worker that retries indefinitely can fill the queue with duplicate work. Preserve the original job reference, limit retries and alert before the credential expires. After recovery, replay only the jobs whose delivery state is still pending.</p>
<h3>Common mistakes</h3>
<p>A developer deletes a secret from the latest commit and assumes it is gone. Earlier copies can still exist in history and build artifacts. Treat the exposed credential as compromised and check the scope of its use. Do not paste it into a support ticket to prove the finding.</p>
<p>Another team monitors only whether rotation succeeded at the issuer. The midnight job may still have yesterday's version. Test the consumer that runs least often. A single successful request from the new deployment says little about the rest.</p>
<h3>When volume grows tenfold</h3>
<p>As the fleet grows, give the issuer a budget for renewals and reserve capacity for emergency replacement. Test how quickly workers can recover after a temporary outage. Monitor time remaining on credentials rather than waiting for authentication failures to appear.</p>
<h3>Abuse and defence</h3>
<p>A worker with a credential for every environment can expose data beyond its intended task. Use separate identities for development and production, limit permissions and protect the renewal path. Test that a development worker cannot use a production secret reference.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What happens if the sample credential is checked at time 61 before revocation?</p>
<details><summary>Show the result</summary><p>The expiry is 60. The check uses a strict less-than comparison, so time 61 returns false.</p></details>
<p><strong>Advanced.</strong> Keep the old credential for an overlap period and check both credentials at time 30 and time 60.</p>
<details><summary>One solution</summary><p>Remove the deletion of the old lease in the sample. At 30 both are valid. At 60 the old one has expired and the new one remains valid until 90. This overlap is appropriate only for the routine example.</p></details>
<p><strong>LabFlow.</strong> Find a reminder job and a scheduled export. Record how each obtains its credential, how long it keeps it and how you would prove that the old value has stopped working.</p>
<h3>Check your understanding</h3>
<p>1. Which evidence shows a worker has adopted a new version? A. An issuer event alone. B. A repository edit. C. A successful call from that worker.</p>
<details><summary>Answer</summary><p>C tests the consumer. A and B do not prove it has loaded the new value.</p></details>
<p>2. A leaked key disappears from the latest commit. What is the urgent action? A. Revoke the key. B. Rename the file. C. Wait for expiry.</p>
<details><summary>Answer</summary><p>A removes the old permission. B leaves the credential usable and C leaves an exposure window.</p></details>
<p>3. What should a scan report contain? A. The full key. B. A location and a finding type. C. The live password.</p>
<details><summary>Answer</summary><p>B supports investigation without disclosing the value. A and C create another copy.</p></details>
<p>4. Why begin renewal before expiry? A. To extend every permission forever. B. To skip identity checks. C. To leave time for recovery.</p>
<details><summary>Answer</summary><p>C allows retries within the existing lifetime. A and B would defeat the control.</p></details>
<h3>At an interview</h3>
<p><strong>“How do you rotate a key without downtime?”</strong></p>
<p>“I'd list every consumer and support both versions during a routine transition. I'd verify use of the new one at each consumer and then retire the old version. For an exposed key I'd prioritise revocation.”</p>
<p><strong>“What if the vault is down?”</strong></p>
<p>“I'd check how long current credentials remain valid and whether renewals are failing. I'd keep the failure visible and plan a safe pause for jobs that cannot authenticate.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Lesson 7.4</a> examines what an authenticated worker is actually allowed to do.</p>
`,
  vi: `
<p class="lead">Đúng nửa đêm, worker đặt phòng ngừng gửi thư nhắc. Sáu giờ tối đội đã đổi thông tin đăng nhập của bên gửi, thử worker mới thấy gửi được. Worker chạy lô nửa đêm đã sống từ sáng. Trong bộ nhớ nó vẫn giữ giá trị cũ.</p>
<p>Bạn sẽ lập danh sách nơi dùng bí mật, chọn cách thay mà không mất việc và thử chuyện hết hạn hay thu hồi sớm. Bạn cũng sẽ kiểm dấu vết lộ mà không in ra giá trị bị lộ.</p>
<h3>Thứ gì cần giữ kín?</h3>
<p>Tên dịch vụ giúp ứng dụng biết nối tới đâu. Thông tin đăng nhập (credential) cho nó hành động dưới một danh tính cụ thể. Phân biệt hai thứ ấy rất quan trọng khi gửi yêu cầu lỗi cho đội khác. Địa chỉ có thể hữu ích để tìm lỗi. Thông tin đăng nhập có thể cho người nhận quyền gửi thư hoặc đọc dữ liệu cá nhân.</p>
<p>Kho bí mật (vault) là nơi lưu có kiểm soát. Tiến trình chứng minh danh tính rồi nhận đúng giá trị hoặc quyền cần dùng. Worker gửi nhắc đặt phòng không nên được đọc bản sao lưu chỉ vì hai đội dùng chung kho.</p>
<pre><code class="language-text">Danh tính worker → chính sách kho → thông tin ngắn hạn
       ↓                                ↓
     mã việc                       dịch vụ gửi thư
                                        ↓
                              kết quả không kèm bí mật</code></pre>
<p>Hỏi xem worker chứng minh danh tính lần đầu bằng cách nào. Nếu câu trả lời là mật khẩu vĩnh viễn chép trong mọi ảnh máy, đội mới chuyển vấn đề sang chỗ khác. Ưu tiên danh tính do môi trường chạy cấp, giới hạn bên nhận và gắn chính sách với đúng công việc.</p>
<h3>Hạn ngắn là một cam kết</h3>
<p>Giả sử thông tin đăng nhập có hạn sáu mươi phút. Worker bắt đầu gia hạn sau bốn mươi lăm phút. Còn mười lăm phút để thử lại nếu lỗi. Nếu nơi cấp mất liên lạc hai mươi phút từ đó, worker sẽ hết giờ. Báo lỗi khi vẫn còn thời gian xử lý.</p>
<p>Một trăm worker cùng gia hạn một lúc có thể tạo đợt một trăm cuộc gọi. Rải trong mười phút thì trung bình mười lượt mỗi phút. Nhớ chừa khoảng an toàn trước hạn. Đợi ngẫu nhiên tới quá giờ gia hạn thì mất hết tác dụng.</p>
<p>Liệt kê mọi bên dùng, kể cả việc đặt lịch mỗi tuần mới chạy. Ghi người quản lý, phạm vi quyền, lần dùng thành công cuối và phiên bản đang nạp. Bạn cần biết worker nào tự làm mới lúc chạy và worker nào phải khởi động lại.</p>
<h3>Thử vòng đời bằng giá trị giả</h3>
<p>Mã ghép dấu hiệu giả với byte ngẫu nhiên trong bộ nhớ. Nó tìm trong ba dòng mẫu và chỉ in số dòng khớp. Sau đó thay giá trị trực tiếp bằng mã tham chiếu. Một bảng nhỏ tại máy kiểm thời hạn và thu hồi với đồng hồ biểu diễn bằng số nguyên.</p>
<p>Lưu mã thành <code>bi-mat.py</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Chỉ dòng hai khớp. Sau khi thay thì không còn dòng khớp. Ở thời điểm 59 thông tin còn hợp lệ. Tới 60 thì hết hạn. Ví dụ cuối kiểm tình huống riêng ở thời điểm 30, lúc đã thu hồi bản cũ và bản thay thế dùng được.</p>
<p>Bảng này chỉ dùng để thử. Nó tìm đúng dấu hiệu đã đặt trước. Bộ quét thật có thể bỏ sót định dạng lạ và báo nhầm chuỗi vô hại. Quy trình phát hiện và xử lý đã có ở <a href="/courses/devsecops/learn?lessonSlug=dso-2-5-lo-roi">DevSecOps 2.5</a>.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Việc xoay bí mật cần đo được bên dùng đã chuyển tới đâu. Đây là câu truy vấn mẫu trên danh sách worker do dịch vụ quản lý. Worker báo mã phiên bản nó đã nạp, tuyệt đối tránh báo giá trị bí mật. Kiểm riêng các việc đặt lịch lâu chưa báo về.</p>
<!-- real -->
<p>Nếu 49 worker báo bản hai và một worker báo bản một, cho bên cấp chỉ nhận bản hai có thể làm worker cuối hỏng. Hỏi vì sao nó chậm. Gửi thư thử từ đúng worker ấy, rồi kiểm phía nhận đã chấp nhận danh tính mới.</p>
<p>Khi xoay định kỳ, cấp bản thay thế, cập nhật các bên dùng rồi kiểm xong mới cho bản cũ nghỉ. Nếu bản cũ lộ, ưu tiên thay đổi. Thu hồi sớm, cô lập việc bị ảnh hưởng và phục hồi với bản thay thế. Phần xử lý trong kho mã đã có ở <a href="/courses/web-security/learn?lessonSlug=sec-7-2-git">Web Security 7.2</a>.</p>
<h3>Ranh giới pháp lý</h3>
<p>Điều 37 Luật 91/2025/QH15 yêu cầu biện pháp bảo vệ dữ liệu cá nhân phù hợp. Nếu thông tin đăng nhập mở được kho dữ liệu cá nhân, hãy rà quyền nó cấp. Thấy bí mật trong nhật ký chưa đủ kết luận có ai đọc hồ sơ nào. Giữ bằng chứng để đánh giá việc ấy.</p>
<p>Cập nhật ngày 31/12/2026. Đây là kiến thức nền cho người làm kỹ thuật, không thay cho tư vấn của luật sư. Tra số hiệu văn bản trên <a href="https://vbpl.moj.gov.vn/">Cơ sở dữ liệu quốc gia về văn bản pháp luật</a>.</p>
<p><strong>Nếu bản mới hợp lệ nhưng sai quyền thì sao?</strong> Giả sử worker đọc được trạng thái giao thư mà không được gửi. Kiểm sức khoẻ ban đầu vẫn qua. Đến nửa đêm cả lô lỗi. Hãy thử đúng thao tác cần làm với địa chỉ giả không thể gửi ra ngoài. Kiểm cả quyền và phiên bản đang dùng.</p>
<p>Nếu nơi cấp cho phép chạy chồng, đặt hạn cho bản cũ trước khi đổi. Ghi giờ dùng thành công cuối của từng bản ở dịch vụ nhận. Vẫn thấy bản cũ sau giờ chuyển thì tìm bên gọi. Có thể là việc đặt lịch bị quên hoặc người dùng trái phép. Cả hai đều cần điều tra.</p>
<p>Cuối cùng, thử lúc gia hạn thất bại. Worker thử lại mãi có thể làm đầy hàng đợi bằng việc trùng. Giữ mã việc ban đầu, giới hạn số lần thử và cảnh báo trước lúc hết hạn. Sau khi phục hồi, chỉ chạy lại việc còn chờ gửi.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người xoá bí mật trong commit mới nhất rồi tưởng đã hết. Bản cũ có thể còn trong lịch sử và sản phẩm dựng. Coi thông tin đã lộ là không còn an toàn, kiểm phạm vi sử dụng. Đừng dán nó vào phiếu hỗ trợ để chứng minh.</p>
<p>Đội khác chỉ theo dõi việc xoay có thành công bên cấp không. Việc nửa đêm vẫn có thể giữ bản hôm qua. Hãy thử bên ít chạy nhất. Một yêu cầu thành công từ bản mới cho biết rất ít về phần còn lại.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Khi tăng máy, đặt ngân sách gia hạn và chừa sức cho việc thay khẩn cấp. Thử worker phục hồi nhanh tới đâu sau gián đoạn ngắn. Theo dõi thời gian còn lại của thông tin đăng nhập trước khi lỗi xác thực xuất hiện.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Worker có quyền mọi môi trường có thể làm lộ dữ liệu ngoài nhiệm vụ. Tách danh tính phát triển và hệ thống thật, thu hẹp quyền và bảo vệ đường gia hạn. Kiểm worker phát triển không dùng được tham chiếu bí mật của hệ thống thật.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Trước khi thu hồi, kiểm giá trị mẫu ở thời điểm 61 thì sao?</p>
<details><summary>Xem kết quả</summary><p>Hạn là 60. Phép kiểm dùng điều kiện nhỏ hơn nghiêm ngặt nên 61 trả về sai.</p></details>
<p><strong>Nâng cao.</strong> Giữ bản cũ trong thời gian chuyển tiếp, kiểm cả hai bản ở thời điểm 30 và 60.</p>
<details><summary>Xem cách làm</summary><p>Bỏ lệnh xoá quyền cũ trong mẫu. Lúc 30 cả hai hợp lệ. Lúc 60 bản cũ hết hạn, bản mới còn tới 90. Chỉ áp dụng khoảng chồng này cho ví dụ xoay định kỳ.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn việc gửi nhắc và xuất tệp định kỳ. Ghi mỗi bên lấy thông tin ở đâu, giữ bao lâu và cách chứng minh bản cũ không còn dùng được.</p>
<h3>Tự kiểm tra</h3>
<p>1. Điều gì cho thấy worker đã đổi bản? A. Chỉ sự kiện bên cấp. B. Đổi kho mã. C. Lượt gọi thành công từ đúng worker.</p>
<details><summary>Đáp án</summary><p>C kiểm bên dùng. A và B chưa chứng minh worker nạp bản mới.</p></details>
<p>2. Khoá lộ đã biến mất khỏi commit cuối. Làm gì gấp? A. Thu hồi khoá. B. Đổi tên tệp. C. Đợi hết hạn.</p>
<details><summary>Đáp án</summary><p>A rút quyền cũ. B vẫn để khoá dùng được, C để lại khoảng nguy hiểm.</p></details>
<p>3. Báo cáo quét cần gì? A. Khoá đầy đủ. B. Vị trí và loại phát hiện. C. Mật khẩu thật.</p>
<details><summary>Đáp án</summary><p>B giúp điều tra mà không lộ giá trị. A và C tạo thêm bản sao.</p></details>
<p>4. Sao gia hạn trước lúc hết hạn? A. Kéo dài mọi quyền mãi mãi. B. Bỏ kiểm danh tính. C. Chừa giờ xử lý lỗi.</p>
<details><summary>Đáp án</summary><p>C cho phép thử lại trong hạn. A và B phá mục tiêu kiểm soát.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Xoay khoá sao cho không gián đoạn?”</strong></p>
<p>“Em liệt kê mọi bên dùng và cho phép hai bản trong thời gian chuyển định kỳ. Em kiểm từng bên đã dùng bản mới rồi cho bản cũ nghỉ. Nếu khoá lộ, em ưu tiên thu hồi.”</p>
<p><strong>“Kho bí mật mất liên lạc thì sao?”</strong></p>
<p>“Em kiểm thông tin hiện tại còn hạn bao lâu và gia hạn có lỗi không. Em báo sớm và chuẩn bị dừng an toàn việc không còn xác thực được.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-7-4-quyen-toi-thieu">Bài 7.4</a>, bạn sẽ xem worker đã xác thực được làm những gì.</p>
`,
});
