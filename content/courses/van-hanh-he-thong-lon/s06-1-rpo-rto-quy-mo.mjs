import { bai, code } from './s03-bai.mjs';

const example = `
-- Example recovery worksheet, all durations in minutes
SELECT sum(minutes) AS estimated_minutes
FROM (VALUES ('access', 5), ('fetch', 20), ('restore', 130),
             ('replay', 25), ('verify_and_open', 10)) AS phases(task, minutes);
`;

export default bai({
  title: "6.1 — RPO and RTO at scale: how long does restoring a terabyte really take?|||6.1 — RPO và RTO ở quy mô lớn: phục hồi một terabyte thật ra mất bao lâu?",
  slug: 'vhl-6-1-rpo-rto-quy-mo',
  description: "Đo thời gian sao lưu logic, phục hồi và sao lưu nền. Từ số đo, lập dự toán phục hồi một terabyte kèm thời gian phát lại WAL và kiểm tra ứng dụng.",
  file: 'rpo-rto-quy-mo.sh',
  output: `
table_bytes=15220736
dump ms=147
dump_bytes=628309
restore ms=138
restored=25000
base ms=435
base_KiB=81260
manifest=ok
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">The team can restore a small booking database before the next class starts. A year later the archive holds a terabyte. The registrar asks whether the same promise still holds. The engineer who wrote the backup job knows how long the upload takes. Nobody has timed the return journey.</p>
<p>You will measure three operations on PostgreSQL, turn a small test into a provisional estimate and identify the measurements you still need before promising a recovery time.</p>
<h3>How much history can you lose?</h3>
<p>At 10:00 a database becomes unavailable. The latest recoverable state is 09:55. If students were still booking rooms, five minutes of decisions may need to be reconstructed. The recovery point objective, or RPO, is the maximum acceptable distance back in time. The observed loss in this example is five minutes of history.</p>
<p>If the service becomes usable again at 10:42, the interruption lasted forty-two minutes. The recovery time objective, or RTO, is the target for that interval. Agree on what usable means. A database accepting connections is only one step towards a student completing a booking.</p>
<pre><code class="language-text">09:55 recoverable point → 10:00 failure → 10:42 booking works
       five minutes at risk       forty-two minutes down</code></pre>
<p>A team with a two-minute RPO and a one-hour RTO would miss the first target and meet the second. If the lost interval contained no writes, the number of missing bookings could be zero. Keep the time measure and the business count together.</p>
<h3>Which data deserves the tighter target?</h3>
<p>A course description can be republished from an editorial system. An accepted booking or a payment reference can be much harder to reconstruct. Ask which decisions must survive, what independent records exist and how long reconciliation takes.</p>
<p>If payments and bookings share a transaction history, restoring each to an unrelated time can create a payment without a booking. Pick a consistent recovery point and keep the external reference needed to check what the payment service actually did.</p>
<h3>Measure a round trip</h3>
<p>A logical dump describes database objects and their contents. Restoring it can include recreating indexes. A physical base backup copies the cluster files and enough WAL for a consistent starting point. It has a different purpose and a different cost. See <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a> for the dump format and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2</a> for the basic restore workflow.</p>
<p>The script creates 25,000 rows with repeated text and a unique index. It measures a compressed dump, a restore into an empty database and a physical backup with streamed WAL. The clock is read through PostgreSQL before and after each command. That includes the cost of starting the client and taking the final reading.</p>
<p>Save the script as <code>rpo-rto-quy-mo.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The table and its index took 15,220,736 bytes. The dump was only 628,309 bytes because the text repeats. The restore returned 25,000 rows in 138 milliseconds. The physical backup took 435 milliseconds and occupied 81,260 KiB on this filesystem. The manifest verification succeeded.</p>
<p>Times, sizes and compression ratios can differ on your machine. The physical backup includes cluster files beyond this one table. The script uses a fast checkpoint to keep the exercise short. In an earlier run with the default checkpoint behaviour the backup took 36,639 milliseconds before I changed the checkpoint option. Forcing a checkpoint can concentrate disk work, so measure its effect before changing a production schedule.</p>
<h3>What does that say about a terabyte?</h3>
<p>Use the same unit on both sides. Here one terabyte means 1,000,000,000,000 bytes. The observed restore rate measured against the original table size is 15,220,736 ÷ 0.138, about 110 million bytes per second. At that rate a terabyte would take about 9,067 seconds, or roughly two and a half hours.</p>
<p>This is arithmetic under a constant-rate assumption. The test fits in memory, the source and destination share a machine and the text compresses unusually well. A different index mix, a cold disk or a slow download can change the rate. Even the time for the client to start is large compared with this short restore.</p>
<p>For a more useful estimate, measure several sizes with realistic data and include the slowest run. Time the transfer from the storage location you would actually use. A backup held in another region can take longer to fetch than to load locally.</p>
<h3>Putting it into a real system</h3>
<p>Make a worksheet for the recovery path. Record the measured size and duration for transfer, restore, WAL replay and verification separately. The pairs below are an example in minutes for a rehearsal. For a logical restore without WAL replay, leave that phase out.</p>
<!-- real -->
<p>In this example the steps are sequential and add up to 190 minutes. If transfer and restore overlap, use the measured time for the combined step. For a physical recovery, 120 GiB of WAL at 80 MiB per second takes 120 × 1,024 ÷ 80 = 1,536 seconds, or 25.6 minutes. Replay speed can vary with the work recorded in the log.</p>
<p>Set a target with the service owner after measuring the full path. Include deciding to recover, obtaining access, checking data and reopening the service. Repeat the exercise with a different operator to see whether the plan depends on one person knowing a shortcut.</p>
<p>Two repeats of the same file restored the table in 214 and 216 milliseconds. Using the slower of those two results in the same calculation gives about 14,191 seconds for a terabyte. That is close to four hours. Even on one machine with the same input, choosing the fastest run would give a very different promise.</p>
<h3>Common mistakes</h3>
<p>A team divides the compressed dump size by the restore time and applies that rate to the size of the live database. The numerator changes meaning halfway through the calculation. Label each rate with the exact bytes it represents.</p>
<p>Another team treats a verified manifest as a successful recovery. Verification helps detect damage to a physical backup. It cannot tell you whether the application will work with the restored data. Run a real restore and check a business operation.</p>
<h3>When volume grows tenfold</h3>
<p>If a terabyte takes two and a half hours under the simple estimate, ten terabytes would take roughly twenty-five hours at the same rate. Test parallel restore with the real storage limits. If the recovery window is still too long, consider a standby that already has most of the data.</p>
<h3>Abuse and defence</h3>
<p>Backups can contain the entire history of a service. Restrict access, encrypt copies and test that authorised staff can obtain the recovery keys during an outage. A missing key can make a perfectly intact backup unusable. Keep the recovery environment separate from live notifications and payments.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> A failure occurs at 11:00. The latest safe record is from 10:57. Service returns at 11:25. What did you observe?</p>
<details><summary>Show the calculation</summary><p>The recoverable point is three minutes behind the failure. The interruption lasted twenty-five minutes. Compare both measurements with the agreed objectives.</p></details>
<p><strong>Advanced.</strong> Double the row count in the script. Compare restore time per original byte.</p>
<details><summary>One solution</summary><p>Change the upper bound to 50000. Verify restored=50000. Divide the table size by the restore time in seconds for both runs. The row count doubles, but startup and index work need not scale in the same proportion.</p></details>
<p><strong>LabFlow.</strong> Choose a booking and a public timetable. Propose a recovery point and time for each, then produce a worksheet whose times begin at detection and end at a successful application check.</p>
<h3>Check your understanding</h3>
<p>1. Which objective limits the acceptable loss of recent history? A. RPO. B. RTO. C. Index size.</p>
<details><summary>Answer</summary><p>A describes the recovery point. B concerns duration. C measures storage.</p></details>
<p>2. The database starts but booking fails. Has the agreed booking service recovered? A. Yes. B. Only if the dump is small. C. No.</p>
<details><summary>Answer</summary><p>C follows from the service definition. A stops the clock too early. B confuses size with usability.</p></details>
<p>3. Which number belongs in a rate based on original table bytes? A. Compressed file size. B. Original table size. C. Number of accounts.</p>
<details><summary>Answer</summary><p>B matches the stated unit. A measures different bytes. C is a count of people.</p></details>
<p>4. What should follow a manifest check? A. A restoration trial. B. Deleting all other copies. C. Declaring the application healthy.</p>
<details><summary>Answer</summary><p>A tests usability. B removes alternatives. C assumes a result the manifest cannot prove.</p></details>
<h3>At an interview</h3>
<p><strong>“How long will it take to restore a terabyte?”</strong></p>
<p>“I'd ask what kind of backup we have and where it lives. I'd measure transfer and restore on representative data, add replay and verification, and give a range based on repeated runs.”</p>
<p><strong>“Which target would you tighten first?”</strong></p>
<p>“I'd ask what we cannot reconstruct. For a confirmed booking I might need a much tighter recovery point than for a public description. I'd check whether the two can be restored consistently.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Lesson 6.2</a> you will recover the exact state before a mistaken delete.</p>
`,
  vi: `
<p class="lead">Đội bạn từng phục hồi cơ sở dữ liệu đặt phòng nhỏ trước khi lớp tiếp theo bắt đầu. Một năm sau, dữ liệu đã tới một terabyte. Phòng đào tạo hỏi lời hứa cũ còn giữ được không. Người viết việc sao lưu biết tải lên mất bao lâu. Chưa ai bấm giờ đường về.</p>
<p>Bạn sẽ đo ba thao tác trên PostgreSQL, lấy phép thử nhỏ để ước tính ban đầu và tìm những số còn thiếu trước khi hứa giờ phục hồi.</p>
<h3>Bạn chấp nhận mất bao nhiêu lịch sử?</h3>
<p>Lúc 10:00, cơ sở dữ liệu ngừng phục vụ. Trạng thái mới nhất phục hồi được là 09:55. Nếu sinh viên vẫn đặt phòng, có thể phải dựng lại các quyết định trong năm phút. Mục tiêu điểm phục hồi (recovery point objective, RPO) là khoảng lùi tối đa chấp nhận được. Lần này quan sát thấy khoảng lùi năm phút.</p>
<p>Nếu dịch vụ dùng lại được lúc 10:42 thì gián đoạn bốn mươi hai phút. Mục tiêu thời gian phục hồi (recovery time objective, RTO) là mức nhắm tới cho khoảng này. Hãy thống nhất thế nào là dùng được. Cơ sở dữ liệu nhận kết nối mới chỉ là một bước trên đường tới lượt đặt thành công.</p>
<pre><code class="language-text">09:55 mốc phục hồi → 10:00 sự cố → 10:42 đặt được phòng
       năm phút có nguy cơ         gián đoạn 42 phút</code></pre>
<p>RPO hai phút và RTO một giờ thì lần này trượt mục tiêu đầu, đạt mục tiêu sau. Nếu khoảng bị mất không có lệnh ghi, số lượt đặt thiếu có thể bằng không. Ghi cả khoảng thời gian và số việc nghiệp vụ.</p>
<h3>Dữ liệu nào cần mục tiêu chặt hơn?</h3>
<p>Mô tả môn học có thể đăng lại từ hệ thống biên tập. Lượt đặt đã nhận hay mã tham chiếu thanh toán có thể khó dựng lại hơn nhiều. Hỏi quyết định nào phải giữ được, có bản ghi độc lập nào và đối soát mất bao lâu.</p>
<p>Nếu thanh toán và đặt phòng cùng chung lịch sử giao dịch, phục hồi mỗi bên về một giờ khác nhau có thể tạo khoản đã trả mà không có lượt đặt. Chọn mốc nhất quán và giữ mã tham chiếu bên ngoài để kiểm xem bên thanh toán đã thực hiện gì.</p>
<h3>Đo cả lượt đi lẫn lượt về</h3>
<p>Bản sao lưu logic mô tả đối tượng và nội dung trong cơ sở dữ liệu. Khi phục hồi có thể phải tạo lại chỉ mục. Bản sao lưu nền vật lý sao chép tệp của cả cụm và đủ WAL cho điểm bắt đầu nhất quán. Mục đích và chi phí khác nhau. Xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a> về định dạng và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS 10.2</a> về cách phục hồi cơ bản.</p>
<p>Mã tạo 25.000 dòng có văn bản lặp và một chỉ mục duy nhất. Nó đo sao lưu nén, phục hồi vào cơ sở dữ liệu trống và sao lưu vật lý kèm WAL truyền trực tiếp. Đồng hồ lấy qua PostgreSQL trước và sau từng lệnh. Phép đo tính cả chi phí khởi động chương trình khách và lần đọc giờ cuối.</p>
<p>Lưu mã vào tệp <code>rpo-rto-quy-mo.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Bảng và chỉ mục chiếm 15.220.736 byte. Tệp nén chỉ có 628.309 byte vì văn bản lặp. Phục hồi được 25.000 dòng trong 138 mili giây. Sao lưu vật lý mất 435 mili giây và chiếm 81.260 KiB trên hệ thống tệp này. Kiểm danh mục tệp thành công.</p>
<p>Thời gian, kích thước và tỉ lệ nén có thể khác trên máy bạn. Bản vật lý còn có tệp của cả cụm ngoài bảng này. Mã dùng checkpoint nhanh để rút ngắn buổi thử. Một lần trước với cách checkpoint mặc định, sao lưu mất 36.639 mili giây trước khi mình đổi tuỳ chọn checkpoint. Buộc checkpoint nhanh có thể dồn việc xuống đĩa, nên hãy đo tác động trước khi đổi lịch thật.</p>
<h3>Một terabyte mất bao lâu?</h3>
<p>Dùng cùng đơn vị ở hai đầu. Ở đây một terabyte là 1.000.000.000.000 byte. Tốc độ phục hồi tính theo bảng ban đầu là 15.220.736 ÷ 0,138, khoảng 110 triệu byte mỗi giây. Giữ nhịp ấy thì một terabyte mất khoảng 9.067 giây, tức chừng hai tiếng rưỡi.</p>
<p>Đây là phép tính giả định tốc độ không đổi. Dữ liệu thử vừa trong bộ nhớ, nguồn và đích chung máy, văn bản nén rất tốt. Chỉ mục khác, đĩa lạnh hoặc đường tải chậm đều có thể làm tốc độ đổi. Ngay thời gian mở chương trình khách cũng chiếm phần đáng kể trong lượt ngắn này.</p>
<p>Muốn ước tính sát hơn, đo nhiều kích thước với dữ liệu gần thực tế và ghi cả lần chậm nhất. Đo thời gian chuyển từ đúng nơi sẽ lấy bản sao. Tệp để ở vùng khác có thể mất nhiều thời gian tải hơn thời gian nạp tại chỗ.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lập bảng cho cả đường phục hồi. Ghi riêng kích thước và thời gian chuyển tệp, phục hồi, phát lại WAL và kiểm tra. Các cặp dưới đây là ví dụ tính bằng phút trong một buổi diễn tập. Nếu phục hồi logic không phát lại WAL thì bỏ bước đó.</p>
<!-- real -->
<p>Trong ví dụ, các bước nối tiếp cộng thành 190 phút. Nếu chuyển tệp và phục hồi chồng lên nhau, dùng thời gian đo được của cả hai. Với phục hồi vật lý, 120 GiB WAL ở tốc độ 80 MiB mỗi giây cần 120 × 1.024 ÷ 80 = 1.536 giây, tức 25,6 phút. Tốc độ phát lại còn tuỳ việc ghi trong nhật ký.</p>
<p>Chốt mục tiêu với người phụ trách sau khi đo cả đường đi. Tính cả lúc quyết định phục hồi, lấy quyền truy cập, kiểm dữ liệu và mở lại dịch vụ. Nhờ người khác làm lại để xem kế hoạch có phụ thuộc một người biết đường tắt không.</p>
<p>Hai lần chạy lại cùng tệp phục hồi bảng trong 214 và 216 mili giây. Lấy lần chậm hơn tính như trên thì một terabyte cần khoảng 14.191 giây, gần bốn giờ. Ngay cùng máy và dữ liệu, chọn lần nhanh nhất đã khiến lời hứa chênh nhiều.</p>
<h3>Lỗi hay gặp</h3>
<p>Có đội chia kích thước tệp nén cho thời gian phục hồi rồi áp tốc độ đó vào kích thước cơ sở dữ liệu đang chạy. Tử số đã đổi nghĩa giữa chừng. Ghi rõ từng tốc độ tính theo loại byte nào.</p>
<p>Đội khác coi kiểm danh mục tệp thành công là đã phục hồi được. Phép kiểm giúp phát hiện hư hỏng của bản vật lý. Nó chưa cho biết ứng dụng chạy được với dữ liệu ấy không. Hãy phục hồi thật và thử thao tác nghiệp vụ.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Nếu một terabyte mất hai tiếng rưỡi theo ước tính đơn giản, mười terabyte sẽ mất khoảng hai mươi lăm giờ với cùng nhịp. Thử phục hồi song song trong giới hạn kho lưu trữ thật. Nếu vẫn quá lâu, cân nhắc bản sao đã có sẵn phần lớn dữ liệu.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Bản sao lưu có thể chứa cả lịch sử dịch vụ. Giới hạn quyền, mã hoá bản sao và kiểm người được phép lấy được khoá lúc sự cố. Mất khoá thì tệp nguyên vẹn cũng có thể vô dụng. Tách môi trường phục hồi khỏi việc gửi thông báo và thanh toán thật.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Sự cố lúc 11:00. Mốc an toàn mới nhất là 10:57. Dịch vụ trở lại lúc 11:25. Bạn đo được gì?</p>
<details><summary>Xem cách tính</summary><p>Mốc phục hồi lùi ba phút. Gián đoạn hai mươi lăm phút. So cả hai với mục tiêu đã thống nhất.</p></details>
<p><strong>Nâng cao.</strong> Tăng gấp đôi số dòng. So thời gian phục hồi theo số byte bảng gốc.</p>
<details><summary>Xem cách làm</summary><p>Đổi giới hạn trên thành 50000. Kiểm restored=50000. Chia dung lượng bảng cho số giây phục hồi ở cả hai lượt. Số dòng tăng gấp đôi nhưng thời gian mở chương trình và dựng chỉ mục có thể tăng khác tỉ lệ.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn một lượt đặt phòng và một thời khoá biểu công khai. Đề xuất mốc và giờ phục hồi cho từng phần. Lập bảng tính từ lúc phát hiện tới khi ứng dụng thử thành công.</p>
<h3>Tự kiểm tra</h3>
<p>1. Mục tiêu nào giới hạn phần lịch sử có thể mất? A. RPO. B. RTO. C. Kích thước chỉ mục.</p>
<details><summary>Đáp án</summary><p>A chỉ điểm phục hồi. B nói về thời gian gián đoạn. C đo dung lượng.</p></details>
<p>2. Cơ sở dữ liệu đã chạy nhưng chưa đặt được phòng. Dịch vụ đặt phòng đã phục hồi chưa? A. Rồi. B. Tuỳ tệp nén nhỏ không. C. Chưa.</p>
<details><summary>Đáp án</summary><p>C đúng theo định nghĩa dịch vụ. A dừng đồng hồ sớm. B nhầm kích thước với khả năng sử dụng.</p></details>
<p>3. Tốc độ tính trên byte bảng gốc dùng số nào? A. Tệp nén. B. Bảng gốc. C. Số tài khoản.</p>
<details><summary>Đáp án</summary><p>B đúng đơn vị. A đo loại byte khác. C đếm người.</p></details>
<p>4. Sau khi kiểm danh mục tệp nên làm gì? A. Phục hồi thử. B. Xoá mọi bản khác. C. Báo ứng dụng khoẻ.</p>
<details><summary>Đáp án</summary><p>A kiểm khả năng sử dụng. B làm mất phương án khác. C kết luận quá điều phép kiểm chứng minh được.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Phục hồi một terabyte mất bao lâu?”</strong></p>
<p>“Em sẽ hỏi loại bản sao và nơi lưu. Em đo chuyển tệp và phục hồi trên dữ liệu đại diện, cộng thời gian phát lại và kiểm tra rồi báo một khoảng dựa trên nhiều lần chạy.”</p>
<p><strong>“Em siết mục tiêu nào trước?”</strong></p>
<p>“Em hỏi phần nào mình khó dựng lại. Lượt đặt đã xác nhận có thể cần mốc chặt hơn mô tả công khai. Em còn kiểm xem hai phần có thể phục hồi nhất quán không.”</p>
<p>Sang <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-6-2-pitr">Bài 6.2</a>, bạn sẽ phục hồi về ngay trước lệnh xoá nhầm.</p>
`,
});
