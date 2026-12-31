import { bai, code } from './s03-bai.mjs';

const example = `
SELECT current_database() AS db,
       current_setting('cluster_name') AS cluster,
       pg_is_in_recovery() AS replica;

SELECT source, max(verified_at) AS last_restore
FROM restore_checks
WHERE result = 'pass'
GROUP BY source;
`;

export default bai({
  title: "12.4 — GitLab, January 2017, seen from data operations: replication lag, the wrong host and untested backups|||12.4 — GitLab, 01/2017 nhìn từ vận hành dữ liệu: bản sao trễ, nhầm máy và sao lưu chưa từng thử",
  slug: "vhl-12-4-gitlab-2017",
  description: "Theo dõi sự cố dữ liệu GitLab, kiểm tuổi bản sao lưu, thử phục hồi và xác nhận đúng máy trước thao tác.",
  file: "gitlab-2017.py",
  output: `
RED empty
RED stale
RED wrong_count
GREEN fresh
lab/db-a/primary> allowed False
lab/db-b/replica> allowed True
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">An operator has two database sessions open. Both prompts show the same database name. One session points to the primary and one to a replica that needs rebuilding. The team has a nightly backup job, so the operator expects a way back even if something goes wrong. Nobody has checked what arrived at the destination.</p>
<p>You will follow the evidence in GitLab's report from the first signs of load to the choice of recovery copy. Then you will build two small checks that provide independent evidence about the target and the backup.</p>
<h3>How a replication problem became a recovery problem</h3>
<p>The <a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/">GitLab postmortem for January 31, 2017</a> gives its times in UTC. Around 19:00 the team saw higher database load and suspected spam. They later found that a background removal job contributed. Some users could no longer post comments on issues and merge requests.</p>
<p>Around 23:00 the PostgreSQL replica fell behind. The primary had already discarded segments that the replica still needed. Those segments contained the write-ahead log, or WAL, which records changes so they can be replayed. There was no WAL archive to supply the missing history.</p>
<pre><code class="language-text">load rises → replay falls behind → needed WAL disappears
                                      ↓
                             rebuild the replica
                                      ↓
                         primary data removed in error</code></pre>
<p>The team tried to copy the primary again. The backup command appeared to hang, and the investigation included the availability of replication connections. During the attempt to rebuild the replica, the data directory on the primary was removed in error. Stopping the operation quickly still left substantial loss.</p>
<p>For the incident response side, read <a href="/courses/incident-response/learn?lessonSlug=ir-12-1-gitlab-2017">the companion lesson on GitLab</a>. Here we will look at the assumptions that a database operator could test before needing a recovery copy.</p>
<h3>What was actually available?</h3>
<p>The scheduled logical backup used pg_dump. At the destination the team found no recent copy. The job ran on an application host, where the packaging logic selected pg_dump 9.2. The server ran PostgreSQL 9.6. The older client failed and the backup job ended with an error.</p>
<p>The error notification was supposed to arrive by email. The receiving side rejected the messages because the job mail lacked the expected DMARC setup. A configured notification and an observed notification are two separate pieces of evidence.</p>
<p>Disk snapshots were enabled for other servers but not for the database servers. There were LVM snapshots intended for staging, including one taken manually around 17:20 UTC on January 31. The team used that more recent copy to recover the database.</p>
<p>The report describes restoring the database to its 17:20 UTC state. The Git repositories and wikis were stored separately. The report uses different endpoints for the loss interval in its overview and detailed impact section, so we will use the confirmed recovery point and avoid inferring an exact count of lost changes.</p>
<h3>Ask what a copy can prove</h3>
<p>Here is my inference for a new system. A replica that follows the primary quickly is useful for availability. A backup kept separately gives you a chance to recover a past state. A restore rehearsal provides evidence that the copy can actually be used by the people who will need it.</p>
<p>Imagine a team needs a copy every hour. At minute 100 the newest completed copy carries a timestamp of 30. Subtract 30 from 100 to get an age of 70 minutes. The copy is ten minutes beyond the limit even if the job that created it reported success.</p>
<p>Measure the age of the data inside the copy. Uploading a file again today can give it a fresh modification time without updating a single row. A restore check can also pass on a very old copy, so keep the age and the restore result separate.</p>
<h3>Run the checks on a private fixture</h3>
<p>The Python script creates a temporary file. A sample contains the time of the copy and the number of restored rows, represented by two integers. The expected row count is four. The test clock stays at minute 100 and the age limit is sixty minutes.</p>
<p>The script tries an empty file, an old copy, a fresh copy with three rows and a fresh copy with four. Then it prints a prompt containing the environment, host and role. The target check compares both the host and the role against the approved pair.</p>
<p>Use Ctrl+C to stop or put STOP in the working directory to stop before the next sample. The temporary directory is removed on exit. Nothing connects to a database or performs a destructive operation.</p>
<p>Save this as <code>gitlab-2017.py</code> in a fresh directory and run the command below.</p>
<!-- lab -->
<p>The first three checks report RED with distinct reasons to investigate. Only the fourth meets the fixture's criteria. The primary prompt shows a refusal and the replica prompt a pass. A pass here only means the identity agrees with the exercise plan.</p>
<p>In a real backup check, parse errors and unreadable files should also trigger a failure report. The audit function marks malformed fields as invalid. The supplied cases use known formats. A production copy needs a genuine restore and checks against data that the operator expects to find.</p>
<h3>Putting it into a real system</h3>
<!-- real -->
<p>The first SQL query asks a connected PostgreSQL server about the current database, its configured cluster name and whether it is in recovery. Give each cluster a distinct name. Two replicas can still return the same three values. In the drill, connect directly to each server. For example, if each server has its own TLS certificate, match the server name on the verified certificate against an independent infrastructure inventory. Recheck the role on that same connection just before acting. Stop if you cannot confirm both identity and role. A replica may have been promoted since a terminal was opened.</p>
<p>The second query assumes a table populated by automated restore tests. It reports the last verified restore per source. Compare it against an independent inventory of expected sources. A source that has never passed is absent from the result, which should itself trigger an investigation.</p>
<p>Run the queries using a test account with read access. Compare the result with a known primary and a known replica. Insert a synthetic failure in the test history and confirm the last successful timestamp stays unchanged. Check that the failed run reaches the person responsible. In my temporary PostgreSQL 18.4 cluster the first query identified the primary. The second returned the earlier success for source A and omitted source B, which had only a failed check.</p>
<h3>Common mistakes</h3>
<p>A team trusts the scheduled job because the scheduler shows a recent run. The process may have failed before uploading anything. Have an independent reader check the destination and alert on absence as well as failure.</p>
<p>Another team trusts the colour of a terminal prompt. A session can be forwarded to a different host and a replica can change roles. Use the prompt as a reminder and require a live identity check before a sensitive operation.</p>
<h3>When volume grows tenfold</h3>
<p>Measure restore throughput with a representative copy and include verification time. If ten times the data travels over the same constrained storage path, a deadline that was comfortable can become impossible. Exercise the largest source and the slowest path.</p>
<h3>Abuse and defence</h3>
<p>Keep the account that writes backups separate from the account that controls retention. Confirm that a routine application account cannot delete the recovery copy or suppress the independent check. Restrict access to restored personal data.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Why is the sample with timestamp 95 and three rows rejected?</p>
<details><summary>Check the evidence</summary><p>It is five minutes old, which is within the limit. The fixture expects four rows and reports wrong_count.</p></details>
<p><strong>Advanced.</strong> Add a copy from minute 40 and one from minute 39, both with four rows.</p>
<details><summary>Try these boundaries</summary><p>Add the strings 40 4 and 39 4 to the sample list. The first is exactly sixty minutes old and passes. The second is sixty-one minutes old and reports stale.</p></details>
<p><strong>LabFlow.</strong> Choose a backup destination, a sample booking to verify after restoration and a person who will notice if the check stops running.</p>
<h3>Check your understanding</h3>
<p>Why could the replica no longer catch up? A. A missing WAL range. B. A changed prompt. C. An empty inbox.</p>
<details><summary>Answer</summary><p>A prevented replay. B concerns operator context and C concerns notification.</p></details>
<p>Which evidence is strongest? A. A scheduled job. B. A fresh filename. C. A verified restore within the target age.</p>
<details><summary>Answer</summary><p>C combines age and usability. A shows intent and B can be misleading.</p></details>
<p>What should happen if a replica is promoted? A. Keep the old label. B. Recheck the live role and stop the planned replica operation. C. Trust the hostname.</p>
<details><summary>Answer</summary><p>B detects the role change. A and C can both preserve an outdated assumption.</p></details>
<p>Why check for absent sources? A. A grouped query can omit them. B. It changes the backup format. C. It speeds up a restore.</p>
<details><summary>Answer</summary><p>A explains why a missing result can be important. B and C are unrelated to coverage.</p></details>
<h3>At an interview</h3>
<p><strong>“How would you know a backup is usable?”</strong></p>
<p>I'd restore it into an isolated environment and verify a recent transaction and a few business invariants. I'd record the source time and how long the full check took.</p>
<p><strong>“What would you change about a replica rebuild?”</strong></p>
<p>I'd make the approved target explicit and check the role on the live connection. If the identity or the role changed, I'd stop and ask for a new review.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Next lesson</a> looks at a migration and a sudden increase in demand.</p>
<h3>Where would LabFlow intervene?</h3>
<table><tr><th>Point</th><th>Control</th><th>Evidence</th></tr>
<tr><td>Replication</td><td>Track missing history</td><td>An alert arrives before replay stalls</td></tr>
<tr><td>Backup</td><td>Check age and restore</td><td>A known booking is readable</td></tr>
<tr><td>Rebuild</td><td>Verify target and role</td><td>A primary is refused</td></tr></table>
`,
  vi: `
<p class="lead">Bạn trực mở hai phiên cơ sở dữ liệu. Cả hai dấu nhắc đều hiện cùng tên cơ sở dữ liệu. Một phiên vào máy chính, phiên kia vào bản sao đang cần dựng lại. Đội có lịch sao lưu mỗi đêm nên bạn tin rằng nếu lỡ có chuyện vẫn còn đường lui. Chưa ai kiểm xem ở nơi nhận thực sự có gì.</p>
<p>Mình sẽ lần theo báo cáo GitLab từ lúc tải tăng tới lúc chọn bản phục hồi. Sau đó bạn sẽ viết hai phép kiểm riêng để xác nhận đích đang thao tác và chất lượng bản sao lưu.</p>
<h3>Từ lỗi nhân bản tới chuyện phải phục hồi</h3>
<p><a href="https://about.gitlab.com/blog/postmortem-of-database-outage-of-january-31/">Báo cáo GitLab về sự cố ngày 31/01/2017</a> dùng giờ UTC. Khoảng 19:00, đội thấy tải cơ sở dữ liệu tăng và nghi có thư rác. Về sau họ phát hiện một việc xoá dữ liệu chạy nền cũng góp phần. Một số người dùng không đăng được bình luận trên vấn đề và yêu cầu gộp mã.</p>
<p>Khoảng 23:00, bản sao PostgreSQL đã tụt lại. Máy chính bỏ mất những đoạn bản sao vẫn cần. Đó là các đoạn nhật ký ghi trước (write-ahead log, WAL), nơi lưu thay đổi để áp dụng lại. Khi ấy không có kho lưu trữ WAL để lấy phần lịch sử còn thiếu.</p>
<pre><code class="language-text">Tải tăng → bản sao trễ → mất đoạn WAL cần dùng
                                  ↓
                             dựng lại bản sao
                                  ↓
                       dữ liệu máy chính bị xoá nhầm</code></pre>
<p>Đội thử lấy lại bản sao từ máy chính. Lệnh sao chép có vẻ đứng yên nên nhóm kiểm cả số kết nối dành cho nhân bản. Trong lúc tìm cách dựng lại bản sao, thao tác xoá thư mục dữ liệu lại diễn ra trên máy chính. Dù thao tác được dừng nhanh, một phần lớn dữ liệu đã mất.</p>
<p>Chuyện ứng phó đã có trong <a href="/courses/incident-response/learn?lessonSlug=ir-12-1-gitlab-2017">bài về GitLab của khoá Incident Response</a>. Ở đây mình xem người vận hành dữ liệu có thể kiểm những giả định nào trước khi cần tới bản phục hồi.</p>
<h3>Thực tế còn bản nào?</h3>
<p>Lịch sao lưu logic dùng pg_dump. Tại nơi nhận, đội không tìm thấy bản gần đây. Việc sao lưu chạy trên máy ứng dụng, nơi cơ chế chọn chương trình lại lấy pg_dump 9.2. Máy chủ dùng PostgreSQL 9.6. Bản công cụ cũ gặp lỗi và việc sao lưu dừng.</p>
<p>Lẽ ra thư điện tử sẽ báo lỗi. Bên nhận từ chối thư vì thư của tác vụ thiếu thiết lập DMARC cần thiết. Có cấu hình gửi báo lỗi là một chuyện. Thấy báo lỗi thực sự tới tay người trực lại là chuyện khác.</p>
<p>Một số máy khác có ảnh chụp ổ đĩa nhưng các máy cơ sở dữ liệu chưa bật cơ chế ấy. Đội còn ảnh chụp LVM dùng cho môi trường thử, trong đó có một bản tạo thủ công khoảng 17:20 UTC ngày 31/01. Họ dùng bản gần hơn này để phục hồi.</p>
<p>Báo cáo mô tả cơ sở dữ liệu trở về trạng thái lúc 17:20 UTC. Kho Git và wiki được lưu riêng. Phần mở đầu và phần mô tả tác động ghi hai mốc kết thúc khoảng mất dữ liệu khác nhau. Mình dùng mốc phục hồi đã xác nhận và tránh suy ra con số chính xác về những thay đổi bị mất.</p>
<h3>Một bản sao chứng minh được gì?</h3>
<p>Đây là suy luận mình áp vào hệ thống mới. Bản sao theo sát máy chính giúp duy trì phục vụ. Bản sao lưu giữ riêng cho mình cơ hội quay lại trạng thái cũ. Phục hồi thử giúp biết người cần bản ấy có thực sự dùng được hay không.</p>
<p>Giả sử đội cần bản sao mỗi giờ. Tới phút 100, bản hoàn tất mới nhất mang mốc 30. Lấy 100 trừ 30, tuổi bản ấy là 70 phút. Như vậy đã quá hạn mười phút dù tác vụ tạo bản sao từng báo thành công.</p>
<p>Hãy đo tuổi dữ liệu bên trong. Đưa một tệp cũ lên lại hôm nay có thể làm giờ sửa tệp trông mới tinh dù chẳng có dòng nào thay đổi. Phục hồi một bản cũ vẫn có thể thành công, nên mình giữ riêng số đo tuổi và kết quả phục hồi.</p>
<h3>Chạy phép kiểm với dữ liệu riêng</h3>
<p>Chương trình Python tạo một tệp tạm. Mỗi mẫu chứa hai số nguyên, một số chỉ thời điểm sao lưu và một số chỉ lượng dòng đã phục hồi. Mình mong thấy bốn dòng. Đồng hồ đứng ở phút 100, giới hạn tuổi là 60 phút.</p>
<p>Chương trình thử tệp rỗng, bản cũ, bản mới có ba dòng rồi bản mới có bốn dòng. Sau đó nó in dấu nhắc gồm môi trường, máy và vai trò. Phép kiểm đích so cả tên máy lẫn vai trò với cặp đã được duyệt.</p>
<p>Nhấn Ctrl+C để dừng hoặc đặt STOP vào thư mục chạy để dừng trước mẫu tiếp theo. Thư mục tạm được dọn khi thoát. Lab không kết nối tới cơ sở dữ liệu hay thực hiện thao tác phá huỷ nào.</p>
<p>Lưu mã vào <code>gitlab-2017.py</code> trong thư mục riêng rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Ba lần đầu báo đỏ (RED), mỗi lần nêu một lý do khác nhau. Chỉ lần thứ tư đạt điều kiện của dữ liệu mẫu. Dấu nhắc máy chính đi kèm kết quả từ chối, còn dấu nhắc bản sao được phép qua. Lượt qua chỉ cho biết danh tính khớp kế hoạch thử.</p>
<p>Khi kiểm sao lưu thật, lỗi đọc tệp và lỗi phân tích nội dung cũng cần được báo. Hàm audit trả invalid khi nội dung sai định dạng. Các mẫu có sẵn đều dùng định dạng đã biết. Với dữ liệu đang phục vụ, bạn cần phục hồi thật và so với những gì mình mong thấy bên trong.</p>
<h3>Đưa vào hệ thống thật</h3>
<!-- real -->
<p>Câu SQL đầu hỏi máy PostgreSQL đang kết nối về cơ sở dữ liệu hiện tại, tên cụm đã đặt và trạng thái phục hồi. Đặt tên riêng cho từng cụm. Hai bản sao vẫn có thể trả cùng ba giá trị này. Trong buổi thử, nối trực tiếp tới từng máy. Ví dụ, nếu mỗi máy có chứng thư TLS riêng, đối chiếu tên máy trên chứng thư đã xác thực với danh mục hạ tầng độc lập. Kiểm lại vai trò trên chính kết nối sắp dùng. Nếu chưa chắc đúng máy và đúng vai trò, hãy dừng. Bản sao có thể đã được thăng cấp từ lúc bạn mở cửa sổ lệnh.</p>
<p>Câu thứ hai giả định có bảng do các lần phục hồi tự động ghi vào. Nó trả mốc phục hồi thành công gần nhất cho từng nguồn. So kết quả với danh sách nguồn cần có lấy từ nơi độc lập. Nguồn chưa từng qua phép kiểm sẽ vắng hẳn, bản thân sự vắng mặt ấy cũng cần được điều tra.</p>
<p>Chạy hai câu bằng tài khoản thử có quyền đọc. So kết quả với máy chính và bản sao đã biết. Thêm một lần thất bại giả vào lịch sử thử rồi kiểm mốc thành công gần nhất vẫn giữ nguyên. Kiểm tiếp thông báo hỏng có tới người phụ trách không. Mình đã chạy hai câu trên cụm PostgreSQL 18.4 tạm. Câu đầu nhận ra máy chính. Câu sau trả mốc thành công trước đó của nguồn A và bỏ qua nguồn B vì nguồn này chỉ có lần kiểm thất bại.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội tin lịch sao lưu vì bộ lập lịch báo vừa chạy. Tác vụ có thể đã hỏng trước khi chuyển được tệp đi. Cho một bên đọc độc lập kiểm nơi nhận và báo cả lúc thiếu bản sao lẫn lúc kiểm thất bại.</p>
<p>Có đội tin màu dấu nhắc trong cửa sổ lệnh. Phiên có thể được chuyển tới máy khác, bản sao có thể đổi vai. Dùng dấu nhắc để nhắc mình kiểm danh tính trực tiếp trước thao tác nhạy cảm.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Đo tốc độ phục hồi trên bản sao đại diện và tính cả thời gian xác minh. Khi dữ liệu tăng mười lần mà đường lưu trữ vẫn bị giới hạn như cũ, thời hạn từng khá rộng có thể trở nên bất khả thi. Thử cả nguồn lớn nhất và đường chậm nhất.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tách tài khoản ghi bản sao khỏi tài khoản quản lý thời hạn lưu. Kiểm tài khoản ứng dụng thường không xoá được bản phục hồi hay tắt được phép kiểm độc lập. Giới hạn quyền xem dữ liệu cá nhân đã phục hồi.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Mẫu ở phút 95 có ba dòng bị từ chối vì sao?</p>
<details><summary>Xem bằng chứng</summary><p>Bản ấy mới năm phút, còn trong hạn. Mình mong thấy bốn dòng nên chương trình báo wrong_count.</p></details>
<p><strong>Nâng cao.</strong> Thêm bản ở phút 40 và bản ở phút 39, mỗi bản có bốn dòng.</p>
<details><summary>Xem hai trường hợp sát ngưỡng</summary><p>Thêm chuỗi 40 4 và 39 4 vào danh sách mẫu. Bản đầu vừa đủ 60 phút nên qua. Bản sau đã 61 phút nên báo stale.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn nơi nhận bản sao, một lượt đặt cần kiểm sau phục hồi và người sẽ nhận ra khi phép kiểm ngừng chạy.</p>
<h3>Tự kiểm tra</h3>
<p>Vì sao bản sao không theo kịp nữa? A. Thiếu một đoạn WAL. B. Dấu nhắc đổi. C. Hộp thư trống.</p>
<details><summary>Đáp án</summary><p>A khiến bản sao không áp dụng tiếp được. B liên quan tới thông tin người thao tác thấy, C liên quan tới báo lỗi.</p></details>
<p>Bằng chứng nào đáng tin nhất? A. Có lịch chạy. B. Tên tệp mới. C. Đã phục hồi và kiểm bản còn trong hạn.</p>
<details><summary>Đáp án</summary><p>C cho biết cả tuổi và khả năng dùng được. A chỉ cho biết dự định, B có thể gây hiểu nhầm.</p></details>
<p>Bản sao vừa được thăng cấp thì làm gì? A. Giữ nhãn cũ. B. Kiểm vai hiện tại rồi dừng việc dành cho bản sao. C. Tin tên máy.</p>
<details><summary>Đáp án</summary><p>B phát hiện thay đổi vai trò. A và C đều có thể giữ lại giả định đã cũ.</p></details>
<p>Vì sao cần tìm nguồn vắng mặt? A. Truy vấn theo nhóm có thể bỏ sót nguồn ấy. B. Để đổi định dạng. C. Để phục hồi nhanh hơn.</p>
<details><summary>Đáp án</summary><p>A giải thích vì sao thiếu kết quả cũng đáng chú ý. B và C không nói gì về độ bao phủ.</p></details>
<h3>Phỏng vấn</h3>
<p><strong>“Em biết bản sao lưu dùng được bằng cách nào?”</strong></p>
<p>Em phục hồi vào môi trường cô lập, kiểm một giao dịch gần đây và vài điều kiện nghiệp vụ. Em ghi mốc dữ liệu nguồn cùng thời gian cần để kiểm xong.</p>
<p><strong>“Em sẽ sửa quy trình dựng lại bản sao thế nào?”</strong></p>
<p>Em ghi rõ đích đã duyệt rồi kiểm vai trò trên kết nối đang dùng. Nếu danh tính hay vai trò đổi, em dừng để xin xem lại kế hoạch.</p>
<p><a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-12-5-discord-ticketmaster">Bài kế tiếp</a> sẽ xem một cuộc chuyển kho dữ liệu và một đợt tải tăng mạnh.</p>
<h3>Nếu là LabFlow thì chặn ở đâu?</h3>
<table><tr><th>Điểm chặn</th><th>Cách làm</th><th>Bằng chứng</th></tr>
<tr><td>Lúc nhân bản</td><td>Theo dõi lịch sử còn lại</td><td>Báo trước khi hết WAL cần dùng</td></tr>
<tr><td>Lúc sao lưu</td><td>Kiểm tuổi và phục hồi</td><td>Đọc được lượt đặt đã biết</td></tr>
<tr><td>Lúc dựng lại</td><td>Kiểm đích và vai</td><td>Máy chính bị từ chối</td></tr></table>
`,
});
