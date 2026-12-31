import { bai, code } from './s03-bai.mjs';

const example = `
SELECT last_archived_wal, last_archived_time, failed_count, last_failed_time
FROM pg_stat_archiver;

SELECT count(*) AS waiting
FROM pg_ls_dir('pg_wal/archive_status') AS entry
WHERE entry LIKE '%.ready';
`;

export default bai({
  title: "6.2 — Base backups, continuous WAL archiving and point-in-time recovery, for real|||6.2 — Bản sao lưu nền, lưu trữ WAL liên tục và phục hồi về một thời điểm, làm thật",
  slug: 'vhl-6-2-pitr',
  description: "Tạo bản sao lưu nền, chuyển WAL vào kho, xoá nhầm rồi phục hồi cụm về mốc ngay trước lệnh xoá. Kiểm tra tệp và chuỗi phục hồi.",
  file: 'pitr.sh',
  output: `
after_delete=0
delete_segment=archived
restored=1,2
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">A technician clears yesterday's test bookings. The command runs against the live table and removes every booking. The standby faithfully applies the deletion. A nightly copy contains yesterday's work, but students have been booking rooms since breakfast.</p>
<p>You will restore a real PostgreSQL cluster to the moment before a delete, prove that a booking made after the base backup survived and learn how to check whether the archive can take you to the point you need.</p>
<h3>What the standby cannot do for you</h3>
<p>A replica is useful when the primary disappears. A valid delete is a change it is supposed to copy. To get back an earlier state you need a starting copy and a history of the changes that followed it.</p>
<p>Point-in-time recovery, or PITR, starts with a physical base backup and replays WAL until a chosen recovery target. Think of a photograph of a ledger followed by a recording of every entry. The photograph tells you where to start. The recording tells you how to reach a later page without continuing into the mistake.</p>
<pre><code class="language-text">base copy → booking 2 → target time → DELETE → archived WAL
    ↓                       ↑
    restore and replay ─────┘</code></pre>
<p>The starting copy must be old enough for the target and the required WAL must be available in order. A file from the end of the interval cannot replace a missing file in the middle. The <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL PITR lesson</a> explains the basic recovery mechanism. Here you will check the evidence for a particular target.</p>
<h3>Choose a point you can defend</h3>
<p>Suppose support reports empty schedules at 09:10. The first report tells you when someone noticed. Use application logs and the database history to narrow down when the deletion committed. Preserve evidence of the affected operation and any valid work after it.</p>
<p>If the last good booking committed at 09:07:15 and the delete committed at 09:07:20, a target at 09:07:18 includes the booking and precedes the delete, assuming those timestamps share an accurate clock. Ask what else happened between that point and the time you reopen. A whole-cluster recovery also reverses unrelated changes after the target.</p>
<p>For a single table, it may be safer to recover to a separate cluster and copy selected rows back after checking for conflicts. Keep the damaged original available for comparison. Do not redirect users until the team has decided how to reconcile subsequent work.</p>
<h3>Follow a file from the primary to the archive</h3>
<p>The server writes WAL in segments. With archiving enabled, PostgreSQL runs an archive command for a completed segment. A successful command must mean the file is safely available at its destination. A failed command can be retried, and unfinished archiving can leave files accumulating on the primary.</p>
<p>The lab uses a local directory and refuses to overwrite an existing name. This is a deliberately small example. A production archive needs safe handling of retries, including a file already copied successfully before a lost acknowledgement. Verify that an existing destination matches exactly before treating a retry as successful.</p>
<h3>Delete and recover</h3>
<p>The script starts the primary with archiving enabled, inserts booking one and takes a base backup. It inserts booking two after the backup, reads the database clock and immediately deletes the rows. The timestamp comes from the database rather than the shell.</p>
<p>It asks PostgreSQL to switch segments and waits for the segment containing the delete to appear in the archive. It checks the archiver's reported filename too. Then it stops the primary, writes the recovery settings to the copy and creates recovery.signal. The copy runs on the same private socket only after the first server stops.</p>
<p>Save the script as <code>pitr.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The original table was empty. The archive received the segment containing the deletion. The recovered copy shows IDs one and two. The second ID is important. It could not have come from the original base copy, so we know that replay advanced beyond the backup. The delete was present in the archived history but the target stopped recovery before it took effect.</p>
<p>The command asks PostgreSQL to promote once the target is reached. That makes the copy writable and starts a new timeline. In a real investigation, keep the recovered database isolated while checking it. In the lab there is no application traffic and both directories are discarded on exit.</p>
<h3>Putting it into a real system</h3>
<p>On the primary, inspect the archive statistics. The first query gives you the last successful archive, its time, the last failure and the failure count. The second identifies segments still waiting in the local archive status directory. It requires appropriate monitoring privileges.</p>
<!-- real -->
<p>Record the results at intervals. If the number of pending files grows while the last successful time stays fixed, check the archive destination and the primary's disk. A quiet database may simply have no new completed segment. Use an occasional test marker in an isolated exercise to distinguish silence from a broken path.</p>
<p>A green last-archive result tells you little about files that were removed later. Inventory the required segments from the selected base backup through the target, including timeline history where relevant. Verify the base backup and actually replay the interval on a separate machine. Only the restored data can tell you whether the target was usable.</p>
<p>Send copies outside the database machine and outside the region whose failure you are planning for. A local directory can disappear with the original disk. Test access from the recovery environment using the credentials and keys available during a regional outage.</p>
<h3>Common mistakes</h3>
<p>Someone restores the latest base backup to reach an earlier point. If that copy already contains the deletion, replay cannot run backwards. Choose a suitable earlier backup and check its recovery range before starting.</p>
<p>Another operator copies WAL files by name and treats an empty destination file as success. Recovery can stop much later when it needs that segment. Verify content and integrity, and make errors visible to the archive process.</p>
<h3>When volume grows tenfold</h3>
<p>If the primary generates 20 MiB of WAL per second and the archive can move only 15, the backlog grows by 5 MiB per second. Over ten minutes that is 3,000 MiB. Monitor the oldest waiting file and the free space on the primary. Keep enough time to repair the destination before the backlog threatens new writes.</p>
<h3>Abuse and defence</h3>
<p>An account allowed to delete both live data and all archived history can defeat your recovery plan. Give the writer limited permissions at the archive and separate retention administration. Protect recovery credentials and test that a routine application identity cannot remove archived files.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Why is the second booking the useful check in this lab?</p>
<details><summary>See the answer</summary><p>Booking one was in the base backup. Booking two arrived later. Seeing both after recovery demonstrates that the copy advanced beyond the backup and stopped before the delete.</p></details>
<p><strong>Advanced.</strong> Add a third booking after the chosen target but before the delete. Predict the recovered IDs.</p>
<details><summary>One solution</summary><p>Insert ID three immediately after the line assigning target. Keep the target unchanged. The original table becomes empty and the restored IDs remain one and two. The third commit happened after the target.</p></details>
<p><strong>LabFlow.</strong> Prepare an isolated recovery test for a mistaken room deletion. Specify the last good booking, the first bad change and the evidence you need before copying any records into a live system.</p>
<h3>Check your understanding</h3>
<p>1. Which copy can serve as the starting point? A. One made after the error. B. A suitable earlier base backup. C. A screenshot.</p>
<details><summary>Answer</summary><p>B provides a state from which replay can advance. A already contains the error. C cannot start recovery.</p></details>
<p>2. Why request a segment switch? A. To finish a segment for archiving. B. To undo a transaction. C. To promote a replica.</p>
<details><summary>Answer</summary><p>A makes the completed segment available to the archiver. B and C are unrelated operations.</p></details>
<p>3. The last archived file is recent. What is still uncertain? A. The clock exists. B. The database has a name. C. Earlier required files are intact.</p>
<details><summary>Answer</summary><p>C needs an inventory and a restore. A and B say nothing about the archive chain.</p></details>
<p>4. A successful booking happened after the target. What should you do? A. Ignore it. B. Reconcile it separately. C. Assume it was replayed.</p>
<details><summary>Answer</summary><p>B accounts for later work. A could lose a promise and C contradicts the chosen stopping point.</p></details>
<h3>At an interview</h3>
<p><strong>“Why didn't the replica save the deleted rows?”</strong></p>
<p>“The replica applied the delete as instructed. I'd look for an earlier base backup and a continuous archive, recover elsewhere and compare the missing rows with the live history.”</p>
<p><strong>“How do you know the archive works?”</strong></p>
<p>“I'd check pending files and failures during operation. Then I'd restore a known interval and verify a record created after the backup. That's the part that proves the log was useful.”</p>
<p>Next, <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Lesson 6.3</a> asks how much of that recovery work should already be done before a region fails.</p>
`,
  vi: `
<p class="lead">Kỹ thuật viên dọn lượt đặt thử hôm qua. Lệnh chạy nhầm trên bảng thật và xoá hết lịch đặt. Bản sao làm đúng nhiệm vụ, phát lại cả lệnh xoá. Bản lưu đêm qua có việc của hôm qua, nhưng sinh viên đã đặt phòng từ sáng.</p>
<p>Bạn sẽ phục hồi một cụm PostgreSQL thật về ngay trước lệnh xoá, chứng minh lượt đặt sau bản sao lưu nền vẫn còn và kiểm xem kho WAL có đưa mình tới đúng mốc cần thiết không.</p>
<h3>Việc bản sao không làm được</h3>
<p>Bản sao hữu ích khi máy chính biến mất. Lệnh xoá hợp lệ là thay đổi mà nó phải chép lại. Muốn về trạng thái trước đó, bạn cần bản xuất phát và lịch sử những thay đổi tiếp theo.</p>
<p>Phục hồi theo thời điểm (point-in-time recovery, PITR) bắt đầu từ bản sao lưu nền vật lý rồi phát lại WAL tới mốc chọn trước. Hình dung ảnh chụp cuốn sổ cùng bản ghi lại từng dòng sau đó. Ảnh cho biết bắt đầu ở đâu. Bản ghi giúp đi tới trang sau mà dừng trước lúc viết sai.</p>
<pre><code class="language-text">bản nền → lượt đặt 2 → mốc đích → DELETE → WAL đã lưu
   ↓                    ↑
   phục hồi, phát lại ──┘</code></pre>
<p>Bản xuất phát phải đủ cũ so với đích. WAL cần có đủ theo thứ tự. Tệp cuối khoảng không thay được tệp thiếu ở giữa. Cơ chế cơ bản đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>. Ở đây bạn sẽ kiểm bằng chứng cho một mốc cụ thể.</p>
<h3>Chọn mốc có căn cứ</h3>
<p>Giả sử hỗ trợ báo lịch trống lúc 09:10. Giờ ấy cho biết lúc có người phát hiện. Dùng nhật ký ứng dụng và lịch sử cơ sở dữ liệu để khoanh lúc lệnh xoá được xác nhận. Giữ bằng chứng về thao tác gây lỗi và công việc hợp lệ sau đó.</p>
<p>Nếu lượt đặt tốt cuối cùng xác nhận lúc 09:07:15 và lệnh xoá xác nhận lúc 09:07:20, mốc 09:07:18 chứa lượt đặt và đứng trước lệnh xoá, với giả định các mốc cùng đồng hồ chính xác. Hỏi thêm từ đó tới khi mở lại còn việc gì. Phục hồi cả cụm cũng đảo ngược những thay đổi không liên quan xảy ra sau mốc.</p>
<p>Với một bảng, có thể an toàn hơn nếu phục hồi sang cụm riêng rồi chép lại những dòng cần thiết sau khi kiểm xung đột. Giữ bản gốc bị lỗi để đối chiếu. Chỉ chuyển người dùng sang khi cả đội đã quyết định cách đối soát việc phát sinh sau đó.</p>
<h3>Theo dấu một tệp từ máy chính tới kho</h3>
<p>Máy chủ viết WAL thành từng đoạn. Khi bật lưu trữ, PostgreSQL chạy lệnh lưu cho đoạn đã hoàn thành. Lệnh thành công phải có nghĩa là tệp đã nằm an toàn ở đích. Lệnh lỗi có thể được thử lại, còn những tệp chưa lưu xong có thể tích trên máy chính.</p>
<p>Lab dùng thư mục cục bộ và từ chối ghi đè tên đã có. Đây là ví dụ nhỏ. Kho thật cần xử lý an toàn khi thử lại, kể cả khi đã chép xong nhưng mất phản hồi. Kiểm nội dung đích trùng khớp hoàn toàn trước khi coi lần thử lại thành công.</p>
<h3>Xoá rồi phục hồi</h3>
<p>Mã khởi động máy chính có lưu trữ, chèn lượt đặt một rồi lấy bản nền. Sau đó chèn lượt đặt hai, đọc đồng hồ cơ sở dữ liệu và xoá ngay các dòng. Mốc giờ lấy từ cơ sở dữ liệu.</p>
<p>Mã yêu cầu PostgreSQL chuyển đoạn WAL và đợi đoạn chứa lệnh xoá xuất hiện trong kho. Nó còn kiểm tên tệp bên lưu trữ báo về. Sau đó dừng máy chính, ghi thiết lập phục hồi vào bản sao và tạo recovery.signal. Bản sao chạy trên cùng socket riêng sau khi máy đầu đã dừng.</p>
<p>Lưu mã vào tệp <code>pitr.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Bảng gốc trống. Kho đã nhận đoạn chứa lệnh xoá. Bản phục hồi hiện mã một và hai. Mã thứ hai rất quan trọng. Nó ra đời sau khi lấy bản nền, nên ta biết quá trình phát lại đã đi xa hơn bản ấy. Lệnh xoá có trong lịch sử lưu trữ nhưng mốc đích khiến phục hồi dừng trước khi nó có hiệu lực.</p>
<p>Lệnh yêu cầu thăng cấp khi tới đích. Bản sao trở thành nơi ghi được và mở dòng thời gian mới. Khi điều tra thật, giữ cơ sở dữ liệu phục hồi cô lập trong lúc kiểm. Trong lab không có khách truy cập, cả hai thư mục đều được dọn khi thoát.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Trên máy chính, xem thống kê lưu trữ. Câu đầu cho biết lần lưu thành công cuối, giờ lưu, lỗi cuối và số lần lỗi. Câu sau tìm đoạn đang đợi trong thư mục trạng thái cục bộ. Bạn cần quyền theo dõi phù hợp.</p>
<!-- real -->
<p>Ghi kết quả định kỳ. Nếu số tệp chờ tăng mà giờ lưu thành công đứng yên, xem đích lưu và đĩa máy chính. Máy vắng có thể đơn giản là chưa có đoạn mới hoàn tất. Trong buổi thử riêng, tạo mốc kiểm để phân biệt im lặng với đường lưu bị hỏng.</p>
<p>Lần lưu cuối tốt chưa nói được tệp cũ có bị xoá sau đó không. Kiểm kê các đoạn cần từ bản nền đã chọn tới đích, kể cả lịch sử dòng thời gian khi liên quan. Kiểm bản nền rồi thực sự phát lại cả khoảng trên máy riêng. Dữ liệu phục hồi mới cho biết mốc có dùng được không.</p>
<p>Đưa bản sao ra khỏi máy cơ sở dữ liệu và ra khỏi vùng bạn đang tính chuyện mất. Thư mục cùng máy có thể biến mất cùng đĩa gốc. Thử truy cập từ nơi phục hồi bằng quyền và khoá có được khi cả vùng gặp sự cố.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người lấy bản nền mới nhất để về một thời điểm trước đó. Nếu bản ấy đã chứa lệnh xoá, phát lại không thể đi ngược. Chọn bản đủ sớm rồi kiểm khoảng có thể phục hồi trước khi bắt đầu.</p>
<p>Người khác chép WAL theo tên tệp và coi tệp đích rỗng là thành công. Phục hồi có thể dừng rất lâu sau đó khi cần đoạn ấy. Kiểm nội dung, tính toàn vẹn và báo lỗi về cho tiến trình lưu.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Máy chính sinh 20 MiB WAL mỗi giây mà kho chỉ chuyển được 15 thì tồn thêm 5 MiB mỗi giây. Mười phút là 3.000 MiB. Theo dõi tệp chờ lâu nhất và dung lượng còn lại trên máy chính. Chừa đủ thời gian sửa nơi nhận trước khi phần tồn đe doạ lệnh ghi mới.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tài khoản xoá được cả dữ liệu thật lẫn toàn bộ lịch sử lưu trữ có thể phá kế hoạch phục hồi. Cấp quyền hạn chế cho bên ghi vào kho, tách quyền quản lý thời hạn lưu. Bảo vệ thông tin đăng nhập phục hồi và kiểm tài khoản ứng dụng thường không xoá được tệp lưu.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Vì sao lượt đặt thứ hai là phép kiểm đáng giá?</p>
<details><summary>Xem kết quả</summary><p>Lượt một đã có trong bản nền. Lượt hai tới sau. Thấy cả hai khi phục hồi cho biết bản sao đã đi qua mốc sao lưu và dừng trước lệnh xoá.</p></details>
<p><strong>Nâng cao.</strong> Thêm lượt đặt thứ ba sau mốc đích nhưng trước lệnh xoá. Dự đoán mã phục hồi.</p>
<details><summary>Xem cách làm</summary><p>Chèn mã ba ngay sau dòng gán target. Giữ nguyên mốc. Bảng gốc thành rỗng, bản phục hồi vẫn có mã một và hai. Giao dịch thứ ba xác nhận sau mốc.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chuẩn bị phép thử riêng cho vụ xoá nhầm phòng. Ghi lượt đặt tốt cuối, thay đổi lỗi đầu tiên và bằng chứng cần có trước khi chép dòng nào về hệ thống thật.</p>
<h3>Tự kiểm tra</h3>
<p>1. Bản nào dùng làm điểm bắt đầu? A. Bản sau lỗi. B. Bản nền phù hợp trước lỗi. C. Ảnh màn hình.</p>
<details><summary>Đáp án</summary><p>B cho trạng thái để phát lại tiến tới. A đã chứa lỗi. C không thể khởi động phục hồi.</p></details>
<p>2. Chuyển đoạn WAL để làm gì? A. Chốt đoạn cho bên lưu. B. Huỷ giao dịch. C. Thăng cấp bản sao.</p>
<details><summary>Đáp án</summary><p>A giúp đoạn hoàn tất sẵn sàng để lưu. B và C là thao tác khác.</p></details>
<p>3. Tệp lưu cuối rất mới. Điều gì còn chưa chắc? A. Có đồng hồ. B. Cơ sở dữ liệu có tên. C. Các tệp cần trước đó còn nguyên.</p>
<details><summary>Đáp án</summary><p>C cần kiểm kê và phục hồi. A và B chẳng cho biết gì về chuỗi lưu.</p></details>
<p>4. Lượt đặt tốt xảy ra sau mốc đích. Làm gì? A. Bỏ qua. B. Đối soát riêng. C. Coi như đã phát lại.</p>
<details><summary>Đáp án</summary><p>B tính đến công việc tới sau. A có thể làm mất lời hứa. C trái mốc dừng đã chọn.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Sao bản sao không cứu được dòng bị xoá?”</strong></p>
<p>“Bản sao đã áp dụng lệnh xoá đúng như yêu cầu. Em sẽ tìm bản nền sớm hơn và kho WAL liền mạch, phục hồi ở nơi khác rồi so dòng thiếu với lịch sử thật.”</p>
<p><strong>“Làm sao biết kho WAL dùng được?”</strong></p>
<p>“Em xem tệp chờ và lỗi lúc vận hành. Sau đó em phục hồi một khoảng đã biết và kiểm bản ghi tạo sau khi sao lưu. Đó là phần chứng minh nhật ký có ích.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-3-dr">Bài 6.3</a>, bạn sẽ chọn phần nào nên chuẩn bị sẵn trước lúc mất cả vùng.</p>
`,
});
