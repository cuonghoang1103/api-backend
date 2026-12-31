import { bai, code, source } from './s03-bai.mjs';

const example = `
-- Source, using the saved final LSN as a bound parameter
SELECT slot_name, confirmed_flush_lsn >= $1::pg_lsn AS caught_up
FROM pg_replication_slots WHERE slot_name = 'lab_sub';

-- Target
SELECT srrelid::regclass, srsubstate FROM pg_subscription_rel;
`;

export default bai({
  title: "10.2 — Major PostgreSQL upgrades: pg_upgrade --check and --link, and logical replication for near-zero downtime|||10.2 — Nâng cấp PostgreSQL phiên bản lớn: pg_upgrade --check và --link, và nhân bản logic để gần như không downtime",
  slug: 'vhl-10-2-nang-cap-pg',
  description: "Nâng PostgreSQL 14 lên 18 trên cụm tạm, xử lý lỗi checksum, kiểm thống kê và thử chuyển ghi bằng nhân bản logic.",
  file: 'nang-cap-pg.sh',
  output: `
old=1000|661a9f0af4d6e5ebcdf302de93c99944 stats=2 room_distinct=7
old cluster does not use data checksums but the new one does
check=ok
new=1000|661a9f0af4d6e5ebcdf302de93c99944 stats=2 room_distinct=7
after_analyze=2 room_distinct=7
paused old=5 new=2
pending_bytes=27728
caught_up=5 elapsed_ms=320
sequence=1 called=false
note_columns=0
large_objects=0
first_new_id=6
new_writer=6
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">The team has booked a half-hour maintenance window. The first upgrade check fails because the old and new clusters disagree about data checksums. The engineer running the change wants to start the new cluster anyway. The person responsible for recovery asks which files the old server would still be able to use.</p>
<p>You will repeat that failure on disposable clusters, fix the initialization choice and verify a major upgrade. Then you will run a separate logical replication trial and move the first new write to PostgreSQL 18.</p>
<h3>Two ways to move the data</h3>
<p>A major upgrade changes the server's storage and catalog expectations. Installing a new executable and pointing it at the old data directory is unsafe. The pg_upgrade tool prepares a new cluster and transfers the existing data into a form the new server can use. The old and new binaries must both be available.</p>
<p>Logical replication takes a different route. The publisher sends changes to selected tables and the subscriber applies them to a separately prepared schema. You can copy the initial rows while users continue writing to the source, then stop writes briefly to finish the move.</p>
<pre><code class="language-text">physical   old stopped → check → upgrade → new starts
logical    old writes → initial copy → follow changes
                         pause writes → catch up → switch</code></pre>
<p>The physical route can be a good fit for a short planned outage. The logical route can reduce the interruption but adds work before and after the switch. Measure the entire period during which users cannot write, including the time it takes for application pools to reconnect.</p>
<h3>Decide what you can roll back</h3>
<p>Start with a backup you have actually restored. Record the extension versions, database settings, roles and expected data. Check the new binaries and extensions in the target environment. A successful backup job is only a starting point. See <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Lesson 6.4</a> for the recovery drill.</p>
<p>The default copy approach needs space for another set of data files. If the old data occupies 600 GiB, allowing another 600 GiB for the copy is only the beginning. Include WAL, temporary files and room for the service to grow during the exercise.</p>
<p>With <code>--link</code>, the tool uses hard links to share underlying files on a suitable filesystem. That can save copying time. Once the new cluster has started, it can modify files shared with the old one. Do not start the old cluster as a rollback. Restore a separate tested copy instead. Even with independent files, returning to the old cluster after new writes requires a plan for those writes.</p>
<h3>A real upgrade on private sockets</h3>
<p>Run as an ordinary account in a short writable directory. The command below uses the two Homebrew binary directories on the test machine. On another machine set OLD_BIN and NEW_BIN to the absolute directories containing the respective tools. Do not point them at data directories.</p>
<p>The script creates a fresh temporary directory under the current directory. It uses only its own data directories, high port numbers and a private Unix socket. It disables TCP listeners. The cleanup trap stops only the clusters it creates and removes that directory. Use a private working directory because the exercise trusts local socket connections.</p>
<p>Save the code as <code>nang-cap-pg.sh</code> and run the command below.</p>
<!-- lab -->
<p>I ran this with PostgreSQL 14.19 and 18.4. The first check fails because the new initialization enables checksums by default while the old one does not. The script moves the unused target aside and creates another with checksums disabled. It does not change the source. Choosing matching settings for this experiment is separate from deciding how to protect production data.</p>
<p>The second check passes. The script upgrades with copy mode and compares the count and a digest of all ordered ID and room pairs. Both show 1,000 rows and the same digest. The digest here is a compact comparison for a small fixture. In a large database, verify representative ranges and business invariants as well.</p>
<p>The old and upgraded tables each report two column statistics entries. The room column has an estimated seven distinct values in both. PostgreSQL 18 can transfer optimizer statistics during upgrade. Here those values were present before ANALYZE and remained after it. That does not establish that every statistic in a real database survives. Review the upgrade output and refresh statistics where needed.</p>
<h3>Follow the logical copy</h3>
<p>The second half creates another pair of clusters. The source publishes a table and the target subscribes to it. The script waits for the initial copy and the ready state, disables the subscription and inserts three bookings on the source. There are five rows on the source and two on the target.</p>
<p>The pending byte count compares a source WAL position with the slot's confirmed position. In this run it was 27,728 bytes. This interval includes WAL beyond the rows themselves. The byte count and the 320 milliseconds measured from enabling the subscription until the checks passed can vary. That time includes polling and client startup. It is not a promise about downtime.</p>
<p>The target reaches five rows, but its sequence is still unused. The extra column on the source did not appear and neither did the large object. Logical replication of the published table does not carry sequence state, schema changes or PostgreSQL large objects. The script removes the subscription, stops the source, aligns the sequence and inserts the next row. The new ID is six.</p>
<h3>Putting it into a real system</h3>
<p>For the logical route, prepare compatible schemas and check the identity used for updates and deletes. Test permissions on the subscriber. Keep a list of changes that need a separate transfer. A large object referenced by a row needs its contents copied as well as its identifier.</p>
<p>Before the switch, stop all writers including scheduled jobs. Save the source position after the final commit. Check the subscription and compare counts and selected values. The following example assumes a single subscription and uses the source slot to compare progress with a saved position.</p>
<!-- real -->
<p>Keep the old writer fenced. Once the target has caught up, align each sequence with the actual values and its allocation policy. The lab uses a nonempty table with a simple increasing sequence. A real system may have reserved values or gaps, so check the old sequence state too. Verify a write through the application before opening the rest of the traffic.</p>
<p>For Linux or Windows with Docker, save the supplied Dockerfile.pg14-18 and script in one directory. The image recipe uses the PGDG repository expected in the PostgreSQL 18 image. I built this image on a Linux machine and ran both copy and link modes; both passed. The build needs access to the package repository.</p>
${code("dockerfile", source("Dockerfile.pg14-18"))}
<pre><code class="language-text">docker build -f Dockerfile.pg14-18 -t lab-pg14-18 .
docker run --rm lab-pg14-18</code></pre>
<h3>Common mistakes</h3>
<p>An engineer sees identical row counts and assumes the switch is safe. The next generated ID can collide with an existing row. Check the sequence before admitting new work and test an insert that uses the default value.</p>
<p>A team stops the application but leaves a scheduled job writing. It can commit after the final progress check. Include all writers in the freeze and check for active transactions before taking the final position.</p>
<h3>When volume grows tenfold</h3>
<p>A slow subscriber can cause the publisher to retain WAL for the replication slot. If the gap grows by 10 MiB every second, ten minutes add 6,000 MiB. Track free space and slot progress. Agree on the point at which the team will stop the rehearsal and clean up the subscription.</p>
<h3>Abuse and defence</h3>
<p>The replication account can read sensitive changes. Restrict the publication, protect credentials and authenticate the connection. The lab uses trusted local sockets only. In production, verify the identity of the peer and restrict access to the migration network.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> Which result proves the target received the three additional rows?</p>
<details><summary>Show the answer</summary><p>The source has five rows while the paused target has two. After resuming, the target has five and the slot reaches the saved position. The later sixth row is a new write on the target.</p></details>
<p><strong>Advanced.</strong> Run the disposable lab with MODE=link before the two binary variables. What can you compare?</p>
<details><summary>One solution</summary><p>Prefix the same command with MODE=link. I ran that variant on the temporary clusters and got the same count and digest. Compare elapsed time and space on a representative test. Never start the old linked cluster after starting the upgraded one.</p></details>
<p><strong>LabFlow.</strong> Choose a booking table and list every writer, sequence, schema change and external object that needs attention. Define the last old write, the first new write and the point beyond which rollback requires reconciliation.</p>
<h3>Check your understanding</h3>
<p>1. Why did the first check fail? A. The row count changed. B. Checksum settings differed. C. The socket was public.</p>
<details><summary>Answer</summary><p>B is the reported mismatch. A was checked later and C contradicts the private socket setup.</p></details>
<p>2. What is unsafe after starting a linked upgrade? A. Restarting the old cluster. B. Checking the new count. C. Reading the upgrade log.</p>
<details><summary>Answer</summary><p>A risks using shared files changed by the new server. B and C are ordinary checks.</p></details>
<p>3. What did logical replication leave behind? A. All table rows. B. The initial copy. C. Sequence state and schema changes.</p>
<details><summary>Answer</summary><p>C matches the test. A and B contradict the five copied rows.</p></details>
<p>4. What must happen before taking the final position? A. Resume every job. B. Stop all old writers. C. Drop the target table.</p>
<details><summary>Answer</summary><p>B prevents later commits from escaping the check. A adds writers and C destroys the destination.</p></details>
<h3>At an interview</h3>
<p><strong>“Would you use pg_upgrade or logical replication?”</strong></p>
<p>“I'd compare the outage we can tolerate with the measured physical upgrade time. If we need a shorter pause, I'd rehearse logical replication and account for everything outside the publication.”</p>
<p><strong>“Why run ANALYZE after an upgrade?”</strong></p>
<p>“I'd check what statistics the new version transferred first. In our 18 trial the room estimate survived. I'd refresh missing or stale statistics and compare plans for the important queries.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-3-nang-cap-runtime">Lesson 10.3</a>, the application runtime and its libraries get the same scrutiny.</p>
`,
  vi: `
<p class="lead">Đội đã đặt lịch bảo trì nửa giờ. Lần kiểm nâng cấp đầu tiên trượt vì cụm cũ và mới khác thiết lập tổng kiểm dữ liệu. Người chạy định cứ bật cụm mới. Người phụ trách phục hồi hỏi lúc đó máy cũ còn dùng được tệp nào.</p>
<p>Bạn sẽ tái hiện lỗi trên cụm tạm, sửa lựa chọn lúc khởi tạo rồi kiểm bản nâng cấp. Sau đó bạn sẽ thử nhân bản logic trên một cặp cụm khác và chuyển lệnh ghi đầu tiên sang PostgreSQL 18.</p>
<h3>Hai đường chuyển dữ liệu</h3>
<p>Đổi phiên bản lớn làm thay đổi cách máy chủ hiểu lưu trữ và danh mục hệ thống. Cài chương trình mới rồi trỏ thẳng vào thư mục dữ liệu cũ rất nguy hiểm. Công cụ pg_upgrade chuẩn bị cụm mới và chuyển dữ liệu sang dạng máy mới dùng được. Cần có chương trình của cả hai phiên bản.</p>
<p>Nhân bản logic (logical replication) đi đường khác. Nguồn phát thay đổi trên các bảng đã chọn, bên nhận áp dụng lên cấu trúc chuẩn bị riêng. Bạn có thể chép dữ liệu đầu trong lúc người dùng tiếp tục ghi, rồi dừng ghi ngắn để hoàn tất.</p>
<pre><code class="language-text">vật lý   dừng máy cũ → kiểm → nâng cấp → bật máy mới
logic    máy cũ ghi → chép ban đầu → theo thay đổi
                       dừng ghi → bắt kịp → chuyển</code></pre>
<p>Đường vật lý có thể hợp với khoảng dừng đã hẹn. Đường logic có thể rút ngắn gián đoạn nhưng thêm việc trước và sau lúc chuyển. Đo cả khoảng người dùng không ghi được, kể cả giờ nhóm kết nối ứng dụng nối lại.</p>
<h3>Quay về được tới đâu?</h3>
<p>Bắt đầu bằng bản sao đã phục hồi thật. Ghi phiên bản phần mở rộng, cấu hình, vai và dữ liệu dự kiến. Kiểm chương trình và phần mở rộng mới ở môi trường đích. Phép diễn tập phục hồi đã có ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-4-dien-tap-dr">Bài 6.4</a>.</p>
<p>Cách chép mặc định cần chỗ cho thêm bộ tệp. Nếu dữ liệu cũ chiếm 600 GiB, dành thêm 600 GiB mới chỉ là bước đầu. Tính cả WAL, tệp tạm và chỗ cho dịch vụ tăng trong lúc diễn tập.</p>
<p>Với <code>--link</code>, công cụ dùng liên kết cứng để chia sẻ tệp trên hệ thống tệp phù hợp. Nhờ vậy có thể bớt giờ chép. Khi cụm mới đã chạy, nó có thể sửa tệp chung với cụm cũ. Đừng bật lại cụm cũ để lùi. Hãy phục hồi bản riêng đã thử. Ngay cả khi tệp độc lập, quay về sau lượt ghi mới vẫn cần kế hoạch xử lý những lượt ấy.</p>
<h3>Nâng cấp thật trên socket riêng</h3>
<p>Chạy bằng tài khoản thường trong thư mục có đường dẫn ngắn và ghi được. Lệnh dưới dùng hai thư mục chương trình Homebrew trên máy thử. Với máy khác, đặt OLD_BIN và NEW_BIN thành đường dẫn tuyệt đối tới nơi chứa công cụ tương ứng. Đừng trỏ vào thư mục dữ liệu.</p>
<p>Mã tạo thư mục tạm mới bên dưới thư mục hiện tại. Nó chỉ dùng thư mục dữ liệu tự tạo, cổng cao và Unix socket riêng. TCP bị tắt. Khi thoát, mã chỉ dừng các cụm tự tạo rồi dọn thư mục ấy. Dùng thư mục làm việc riêng vì bài thử tin kết nối cục bộ tới socket này.</p>
<p>Lưu mã thành <code>nang-cap-pg.sh</code> rồi chạy lệnh dưới đây.</p>
<!-- lab -->
<p>Mình chạy bằng PostgreSQL 14.19 và 18.4. Lần kiểm đầu trượt vì khởi tạo mới mặc định bật tổng kiểm dữ liệu (data checksums), còn bản cũ không dùng. Mã chuyển cụm đích chưa dùng sang một bên rồi tạo lại với tổng kiểm tắt. Nguồn không bị sửa. Chọn thiết lập khớp cho bài thử là việc riêng với quyết định bảo vệ dữ liệu thật.</p>
<p>Lần kiểm sau qua. Mã nâng bằng chế độ chép rồi so số dòng và giá trị băm của mọi cặp mã và phòng đã sắp thứ tự. Cả hai có 1.000 dòng và cùng giá trị. Phép băm ở đây giúp so gọn tập nhỏ. Với cơ sở dữ liệu lớn, kiểm thêm các khoảng đại diện và điều kiện nghiệp vụ luôn phải đúng.</p>
<p>Bảng cũ và bảng đã nâng đều có hai mục thống kê cột. Cột phòng có ước tính bảy giá trị riêng biệt ở cả hai. PostgreSQL 18 có thể chuyển thống kê phục vụ tối ưu truy vấn khi nâng cấp. Ở đây các số ấy đã có trước ANALYZE và vẫn còn sau đó. Chưa thể suy ra mọi thống kê ngoài đời đều được giữ. Đọc kết quả nâng cấp rồi làm mới phần cần thiết.</p>
<h3>Theo dõi bản sao logic</h3>
<p>Nửa sau dựng cặp cụm khác. Nguồn công bố một bảng, đích đăng ký nhận. Mã đợi chép ban đầu và trạng thái sẵn sàng, tắt đăng ký rồi thêm ba lượt đặt ở nguồn. Nguồn có năm dòng, đích có hai.</p>
<p>Số byte còn chờ so vị trí WAL ở nguồn với vị trí khe nhân bản đã xác nhận. Lần này là 27.728 byte. Khoảng ấy gồm cả WAL ngoài các dòng vừa thêm. Số byte và 320 mili giây từ lúc bật lại tới khi phép kiểm qua có thể thay đổi. Thời gian ấy gồm lúc hỏi định kỳ và khởi động chương trình khách. Đừng dùng nó để hứa thời gian gián đoạn.</p>
<p>Đích lên đủ năm dòng nhưng bộ sinh số (sequence) vẫn chưa dùng. Cột thêm ở nguồn không xuất hiện, đối tượng lớn cũng vậy. Nhân bản logic bảng đã công bố không chuyển trạng thái sequence, thay đổi cấu trúc (DDL) hay large object của PostgreSQL. Mã gỡ đăng ký, dừng nguồn, chỉnh sequence rồi thêm dòng tiếp theo. Mã mới là sáu.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Với đường logic, chuẩn bị cấu trúc tương thích và kiểm mã nhận diện dòng dùng cho cập nhật, xoá. Thử quyền bên nhận. Liệt kê thay đổi phải chuyển riêng. Nếu dòng chứa mã đối tượng lớn, bạn còn phải chép nội dung của nó.</p>
<p>Trước khi chuyển, dừng mọi bên ghi kể cả việc đặt lịch. Lưu vị trí nguồn sau giao dịch cuối. Kiểm đăng ký nhận, so số dòng và một số giá trị. Ví dụ sau giả định có một đăng ký, dùng khe ở nguồn để so tiến độ với mốc đã lưu.</p>
<!-- real -->
<p>Giữ rào chắn máy ghi cũ. Khi đích đã bắt kịp, chỉnh từng sequence theo dữ liệu thật và quy tắc cấp số. Lab dùng bảng có dữ liệu với dãy tăng đơn giản. Ngoài đời có thể có số đã dành riêng hoặc khoảng trống, nên kiểm cả trạng thái dãy cũ. Thử ghi qua ứng dụng rồi mới mở hết tải.</p>
<p>Với Linux hoặc Windows có Docker, lưu Dockerfile.pg14-18 và script cùng thư mục. Công thức dùng kho PGDG dự kiến có trong ảnh PostgreSQL 18. Mình đã dựng ảnh này trên một máy Linux rồi chạy cả hai chế độ chép và liên kết, đều qua. Các lệnh sau dành cho máy khác có quyền truy cập kho gói.</p>
${code("dockerfile", source("Dockerfile.pg14-18"))}
<pre><code class="language-text">docker build -f Dockerfile.pg14-18 -t lab-pg14-18 .
docker run --rm lab-pg14-18</code></pre>
<h3>Lỗi hay gặp</h3>
<p>Có người thấy số dòng giống nhau rồi cho rằng chuyển được. Mã sinh tiếp theo có thể trùng dòng cũ. Kiểm sequence trước lúc nhận việc mới và thử chèn dùng giá trị mặc định.</p>
<p>Đội khác tắt ứng dụng nhưng còn việc đặt lịch ghi. Nó có thể xác nhận sau phép kiểm tiến độ cuối. Tính mọi bên ghi vào lệnh dừng và kiểm giao dịch còn hoạt động trước khi lấy mốc.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Bên nhận chậm khiến nguồn giữ WAL cho khe nhân bản. Nếu khoảng cách tăng 10 MiB mỗi giây, mười phút thêm 6.000 MiB. Theo dõi chỗ trống và tiến độ khe. Chốt trước lúc nào đội phải dừng buổi thử và dọn đăng ký.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Tài khoản nhân bản có thể đọc thay đổi nhạy cảm. Giới hạn bảng công bố, bảo vệ thông tin đăng nhập và xác thực kết nối. Lab chỉ tin socket cục bộ riêng. Khi chạy thật, kiểm danh tính đầu bên kia và thu hẹp đường mạng dùng cho chuyển đổi.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Kết quả nào chứng minh đích đã nhận ba dòng thêm?</p>
<details><summary>Xem kết quả</summary><p>Nguồn có năm dòng, đích tạm dừng có hai. Chạy tiếp thì đích có năm và khe đạt mốc đã lưu. Dòng thứ sáu là lệnh ghi mới trên đích.</p></details>
<p><strong>Nâng cao.</strong> Chạy lab tạm với MODE=link trước hai biến chương trình. Bạn so được gì?</p>
<details><summary>Xem cách làm</summary><p>Thêm MODE=link trước lệnh cũ. Mình đã chạy biến thể này trên cụm tạm và thu được cùng số dòng và giá trị băm. So thời gian và chỗ dùng trên bài thử đại diện. Tuyệt đối không bật cụm cũ đã liên kết sau khi bật cụm mới.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn bảng đặt phòng và liệt kê mọi bên ghi, sequence, thay đổi cấu trúc và đối tượng ngoài cần xử lý. Xác định lệnh ghi cũ cuối, lệnh ghi mới đầu và mốc mà sau đó muốn lùi phải đối soát.</p>
<h3>Tự kiểm tra</h3>
<p>1. Vì sao lần kiểm đầu trượt? A. Số dòng đổi. B. Thiết lập checksum khác. C. Socket công khai.</p>
<details><summary>Đáp án</summary><p>B là lỗi được báo. A được kiểm sau đó. C trái với socket riêng.</p></details>
<p>2. Bật cụm nâng bằng liên kết rồi thì việc gì nguy hiểm? A. Bật cụm cũ lại. B. Kiểm số dòng mới. C. Đọc nhật ký.</p>
<details><summary>Đáp án</summary><p>A có thể dùng tệp chung đã bị cụm mới sửa. B và C là phép kiểm bình thường.</p></details>
<p>3. Nhân bản logic bỏ lại gì? A. Mọi dòng. B. Bản chép đầu. C. Trạng thái sequence và thay đổi cấu trúc.</p>
<details><summary>Đáp án</summary><p>C khớp bài thử. A và B trái với năm dòng đã chép.</p></details>
<p>4. Trước khi lấy mốc cuối cần gì? A. Cho mọi việc chạy tiếp. B. Dừng mọi bên ghi cũ. C. Xoá bảng đích.</p>
<details><summary>Đáp án</summary><p>B ngăn giao dịch sau lọt khỏi phép kiểm. A thêm bên ghi, C phá nơi nhận.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Em chọn pg_upgrade hay nhân bản logic?”</strong></p>
<p>“Em so thời gian dừng chịu được với số đo nâng vật lý. Nếu cần dừng ngắn hơn, em diễn tập nhân bản logic và tính cả thứ nằm ngoài phần công bố.”</p>
<p><strong>“Sao cần ANALYZE sau nâng cấp?”</strong></p>
<p>“Em xem bản mới chuyển được thống kê nào trước. Trong lần thử bản 18, ước tính số phòng vẫn còn. Em sẽ làm mới phần thiếu hoặc cũ rồi so kế hoạch các truy vấn quan trọng.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-10-3-nang-cap-runtime">Bài 10.3</a>, bạn sẽ kiểm môi trường chạy và thư viện của ứng dụng.</p>
`,
});
