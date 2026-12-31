import { bai, code } from './s03-bai.mjs';

const example = `
SELECT relname, n_live_tup, n_dead_tup, last_autovacuum,
       pg_total_relation_size(relid) AS bytes
FROM pg_stat_user_tables ORDER BY bytes DESC LIMIT 10;

SELECT datname, age(datfrozenxid) AS xid_age,
       current_setting('autovacuum_freeze_max_age') AS freeze_limit
FROM pg_database ORDER BY xid_age DESC;
`;

export default bai({
  title: "5.5 — Routine maintenance: autovacuum, bloat, transaction ID wraparound and online reindex|||5.5 — Bảo trì định kỳ: autovacuum, phình bảng, vòng quay mã giao dịch và tạo lại chỉ mục trực tuyến",
  slug: 'vhl-5-5-bao-tri',
  description: "Đo kích thước bảng và chỉ mục trước, sau VACUUM và REINDEX CONCURRENTLY. Đọc tuổi giao dịch và lập dự báo dung lượng theo tuần.",
  file: 'bao-tri.sh',
  output: `
live|heap_bytes|index_bytes
1000|2416640|245760
1000|2416640|245760
1000|2416640|40960
age=13
manual_vacuum=1
`,
  real: { en: code('sql', example), vi: code('sql', example) },
  en: `
<p class="lead">The booking team deletes last term's temporary records. The next morning the disk alarm is still red. A colleague runs VACUUM and the file stays the same size. The team needs to know whether the next term can fit and how much time it has to arrange more space.</p>
<p>You will measure what happens to the table and its index after deletion, distinguish space that can be reused from space returned to the operating system and check whether routine maintenance is keeping up.</p>
<h3>What the disk alarm sees</h3>
<p>PostgreSQL can keep several versions of a row while transactions overlap. After a delete, an older transaction may still need the old version. Once no relevant reader needs it, the space can become available for reuse. The ordinary cleanup process is called vacuum.</p>
<p>Think of a notebook with a hundred pages. You erase most of the entries and can write on those pages again. The notebook still occupies the same space on the shelf. If you need room for a different notebook, the distinction matters.</p>
<pre><code class="language-text">Delete → old versions remain → vacuum makes space reusable
                                      ↓
                         later inserts can reuse it</code></pre>
<p>Bloat is space occupied beyond what the live contents need. A large table is not automatically bloated. Compare the live row count with the size of the same object under a similar workload. Watch the table and its indexes separately. The <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL lesson on vacuum and bloat</a> explains the storage mechanics.</p>
<h3>Can the cleaner keep up?</h3>
<p>Autovacuum is the background mechanism that decides when to clean tables. A table that changes rapidly can produce dead rows faster than the workers remove them. Look at the trend in estimated dead rows, the last maintenance times and the rate of updates and deletes.</p>
<p>Say a table produces 40,000 obsolete versions every minute. A worker removes 300,000 in ten minutes. That is 30,000 per minute, leaving an extra 10,000 per minute. After an hour the gap can grow by 600,000 rows. Check for an old transaction that keeps those rows visible before adding workers.</p>
<p>The estimates in pg_stat_user_tables are a starting point. Check whether the worker is making progress and whether the table keeps growing after comparable traffic. A table with no recent vacuum might be quiet. A table vacuumed repeatedly can still be falling behind.</p>
<h3>Run a cleanup on a temporary table</h3>
<p>The lab disables automatic cleanup for one disposable table so that you can see the effect of each manual operation. It inserts 10,000 rows and removes the first 9,000. Keeping the last rows matters because ordinary vacuum can sometimes truncate empty pages at the end.</p>
<p>The script prints the live count, heap size and primary key index size in bytes. It measures after deletion, after ordinary vacuum and after rebuilding the index concurrently. Finally it reads the age of the database's frozen transaction ID and waits for the manual vacuum counter to appear.</p>
<p>Save the script as <code>bao-tri.sh</code> and run the Docker command from its directory. I ran the same file on PostgreSQL 14.19 and, with this Docker command, on 17.12. The temporary cluster listens only on a private Unix socket and is removed on exit.</p>
<!-- lab -->
<p>The heap kept its 2,416,640 bytes in this run. The index stayed at 245,760 bytes after vacuum and fell to 40,960 after the rebuild. The difference is 204,800 bytes. The live count stayed at one thousand throughout. Sizes and transaction ages depend on the build, physical layout and activity during the run.</p>
<p>A concurrent rebuild lets ordinary writes continue while the new index is built. It still needs time, temporary space and locks at particular stages. The lab has no competing workload. Use the result to decide what to measure in a rehearsal, rather than to predict a production saving.</p>
<h3>Why age matters even on a quiet table</h3>
<p>Transaction identifiers come from a finite range and eventually wrap around. PostgreSQL needs to preserve the visibility of old rows across that boundary. Vacuum can mark old versions as frozen so they remain visible without relying on their original transaction age.</p>
<p>The database value datfrozenxid reflects an old boundary across its tables. The function age reports distance in transaction IDs, rather than days. A value of thirteen on a fresh lab cluster is unsurprising. A rapidly rising value on a busy database deserves attention even when the disk has plenty of space.</p>
<p>If the remaining margin to your alert threshold is 30 million transaction IDs and the system consumes five million per hour, the margin is about six hours at the current rate. A busy morning could shorten it. Monitor the oldest tables and inspect the progress of vacuum. PostgreSQL can refuse new transaction IDs to protect data when the danger becomes severe.</p>
<h3>Putting it into a real system</h3>
<p>Capture the following measurements regularly. The first query compares maintenance counters and storage for the largest user tables. The second puts the database age next to the current setting that triggers protective vacuum work. That setting is a maintenance threshold. It is not the point where the database stops accepting writes.</p>
<!-- real -->
<p>Store the time and database alongside the output. Compare the same table at the same time each week. If its total footprint rises from 80 GiB to 86 GiB and then to 92 GiB, the observed growth is six GiB per week. With thirty GiB of planned headroom, that gives five weeks before the margin is gone if the trend holds.</p>
<p>To verify a rebuild, measure the index before and after and check whether the service still meets its latency target during the operation. Keep enough room for the old and new index to coexist. Test what happens if the rebuild is interrupted and inspect validity before trying again.</p>
<p>For a table that changes sharply at semester boundaries, keep the previous term's measurements. Compare the weeks after each registration opening. A quiet week in the middle of term can give a very misleading estimate for the next opening.</p>
<h3>Common mistakes</h3>
<p>An operator runs VACUUM FULL because ordinary vacuum did not shrink the file. A full rewrite can block ordinary access and require more space. Check the expected savings and choose a maintenance window before considering it.</p>
<p>Another team disables automatic cleanup to stop a busy worker from competing with users. Dead versions and transaction age can then accumulate. Look for the source of the contention and test changes on one table first.</p>
<h3>When volume grows tenfold</h3>
<p>For a thousand tables, a global average can hide a single table approaching a critical age. Rank the oldest objects, the fastest growing objects and the ones with the largest backlog. Keep a separate disk budget for WAL, temporary files and rebuilds. The space used by a table alone cannot predict the next disk alarm.</p>
<h3>Abuse and defence</h3>
<p>Repeated updates to the same record can create a large amount of maintenance work. Limit unnecessary writes, check that clients cannot change records outside their scope and alert on unusual update rates. Keep maintenance privileges separate from the public application.</p>
<h3>Practice</h3>
<p><strong>Basic.</strong> What percentage of the original rows remains? How much index space was released in the sample?</p>
<details><summary>Show the calculation</summary><p>One thousand divided by ten thousand is ten percent. The index shrank by 245,760 minus 40,960, or 204,800 bytes.</p></details>
<p><strong>Advanced.</strong> Delete the last 9,000 rows instead of the first 9,000. What might change?</p>
<details><summary>One solution</summary><p>Replace the condition with id greater than 1000. The last heap pages can now be empty. Compare the first two size lines. Ordinary vacuum may truncate the empty tail if it can obtain the required lock. The count of live rows stays at one thousand.</p></details>
<p><strong>LabFlow.</strong> Choose one table with frequent updates. Record a week of size, dead-row and age measurements. Explain when you would investigate and how you would check that maintenance helped.</p>
<h3>Check your understanding</h3>
<p>1. Vacuum left the file size unchanged. What could still have improved? A. Reusable space. B. The disk size. C. The number of users.</p>
<details><summary>Answer</summary><p>A can increase without shrinking the file. B is a property of the storage device. C is unrelated to cleanup.</p></details>
<p>2. What does age measure here? A. Days. B. Transaction IDs. C. Bytes.</p>
<details><summary>Answer</summary><p>B gives distance in the transaction sequence. A requires a rate estimate. C measures storage.</p></details>
<p>3. What should you reserve for a rebuild? A. Only a new name. B. Only a new connection. C. Space for both indexes.</p>
<details><summary>Answer</summary><p>C covers the overlap. A and B overlook the physical copy.</p></details>
<p>4. Which signal suggests maintenance is falling behind? A. A single quiet hour. B. A growing backlog. C. A small table name.</p>
<details><summary>Answer</summary><p>B shows accumulation over time. A alone says little and C has no bearing on maintenance.</p></details>
<h3>At an interview</h3>
<p><strong>“Why didn't vacuum free disk space?”</strong></p>
<p>“I'd check whether it made room inside existing pages. If the tail still holds live rows, the file can stay the same size. I'd compare the table and index before deciding what to rebuild.”</p>
<p><strong>“How would you alert on transaction age?”</strong></p>
<p>“I'd use the oldest database and table ages, the recent rate of consumption and the time needed for vacuum. I'd want enough warning to investigate before a busy period.”</p>
<p>In <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-6-quiz">the chapter quiz</a>, you will make these decisions during a single busy shift.</p>
`,
  vi: `
<p class="lead">Đội đặt phòng xoá hết dữ liệu tạm của kỳ trước. Sáng hôm sau cảnh báo đĩa vẫn đỏ. Đồng nghiệp chạy VACUUM mà tệp vẫn to như cũ. Cả đội cần biết dữ liệu kỳ tới có vừa không và còn bao lâu để xin thêm chỗ.</p>
<p>Bạn sẽ đo bảng và chỉ mục sau khi xoá, phân biệt chỗ dùng lại được với chỗ trả về hệ điều hành và kiểm xem việc bảo trì thường ngày có theo kịp không.</p>
<h3>Đồng hồ báo đầy đĩa nhìn thấy gì?</h3>
<p>PostgreSQL có thể giữ nhiều phiên bản của một dòng khi các giao dịch chồng nhau. Sau khi xoá, giao dịch cũ có thể vẫn cần phiên bản trước. Khi không còn người đọc nào cần nó, khoảng trống ấy có thể được dùng lại. Việc dọn dẹp thông thường gọi là vacuum.</p>
<p>Hình dung cuốn sổ một trăm trang. Bạn tẩy gần hết chữ rồi viết lại trên các trang ấy. Cuốn sổ vẫn chiếm ngần ấy chỗ trên kệ. Nếu bạn cần đặt cuốn khác lên kệ thì sự khác biệt rất đáng kể.</p>
<pre><code class="language-text">Xoá → còn phiên bản cũ → vacuum tạo chỗ dùng lại
                                ↓
                       lượt chèn sau dùng lại</code></pre>
<p>Phình bảng (bloat) là phần dung lượng vượt quá nhu cầu của nội dung đang sống. Bảng lớn chưa chắc bị phình. So số dòng sống với kích thước cùng đối tượng dưới tải tương tự. Theo dõi riêng bảng và chỉ mục. Cơ chế lưu trữ đã có ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-14-3-vacuum-bloat">PostgreSQL 14.3</a>.</p>
<h3>Bên dọn có theo kịp không?</h3>
<p>Autovacuum là cơ chế chạy nền quyết định khi nào dọn bảng. Bảng đổi nhanh có thể sinh dòng chết nhanh hơn tốc độ dọn. Xem xu hướng số dòng chết ước tính, lần bảo trì gần nhất và tốc độ cập nhật, xoá.</p>
<p>Giả sử mỗi phút bảng sinh 40.000 phiên bản hết dùng. Worker dọn 300.000 trong mười phút, tức 30.000 mỗi phút. Mỗi phút tồn thêm 10.000. Sau một giờ có thể tăng 600.000 dòng. Kiểm tra giao dịch cũ còn cần những dòng ấy trước khi thêm worker.</p>
<p>Số ước tính trong pg_stat_user_tables chỉ là điểm bắt đầu. Xem worker có tiến triển không và bảng có tiếp tục tăng sau những đợt tải tương đương không. Bảng lâu chưa dọn có thể đang rất vắng. Bảng dọn liên tục vẫn có thể hụt hơi.</p>
<h3>Dọn một bảng tạm</h3>
<p>Lab tắt dọn tự động cho riêng bảng dùng một lần để bạn thấy tác dụng từng thao tác tay. Mã chèn 10.000 dòng rồi xoá 9.000 dòng đầu. Việc giữ các dòng cuối quan trọng vì vacuum thường có thể cắt bớt trang trống cuối tệp.</p>
<p>Mã in số dòng sống, kích thước phần dữ liệu bảng và chỉ mục khoá chính tính bằng byte. Đo sau xoá, sau vacuum thường và sau tạo lại chỉ mục đồng thời. Cuối cùng đọc tuổi mã giao dịch đã đóng băng của cơ sở dữ liệu rồi đợi bộ đếm vacuum thủ công xuất hiện.</p>
<p>Lưu mã vào tệp <code>bao-tri.sh</code>. Đứng trong thư mục chứa tệp, chạy lệnh Docker dưới đây. Mình chạy cùng tệp bằng PostgreSQL 14.19 và bằng đúng lệnh Docker này với bản 17.12. Cụm tạm chỉ nghe qua Unix socket riêng và được dọn khi thoát.</p>
<!-- lab -->
<p>Phần dữ liệu bảng giữ nguyên 2.416.640 byte trong lần này. Chỉ mục vẫn là 245.760 byte sau vacuum và xuống 40.960 sau khi dựng lại. Chênh 204.800 byte. Suốt buổi vẫn có một nghìn dòng sống. Kích thước và tuổi giao dịch tuỳ bản dựng, cách bố trí dữ liệu và hoạt động lúc chạy.</p>
<p>Dựng lại đồng thời cho phép ghi bình thường trong lúc tạo chỉ mục mới. Nó vẫn cần thời gian, chỗ tạm và khoá ở một số bước. Lab không có tải cạnh tranh. Dùng kết quả để chọn thứ cần đo khi diễn tập, đừng lấy đó dự báo số byte tiết kiệm ngoài đời.</p>
<h3>Vì sao bảng vắng vẫn cần xem tuổi?</h3>
<p>Mã giao dịch nằm trong một khoảng hữu hạn rồi sẽ quay vòng (wraparound). PostgreSQL cần giữ khả năng nhìn thấy dòng cũ qua vòng ấy. Vacuum có thể đánh dấu phiên bản cũ đã đóng băng (frozen) để chúng vẫn hiện ra mà không phụ thuộc tuổi giao dịch ban đầu.</p>
<p>Giá trị datfrozenxid phản ánh một mốc cũ trên các bảng trong cơ sở dữ liệu. Hàm age trả khoảng cách tính bằng mã giao dịch. Mười ba trên cụm mới dựng chẳng có gì lạ. Tuổi tăng nhanh ở máy bận đáng chú ý dù đĩa còn rộng.</p>
<p>Nếu còn ba mươi triệu mã giao dịch tới ngưỡng cảnh báo của bạn và hệ thống dùng năm triệu mỗi giờ, còn khoảng sáu giờ với nhịp hiện tại. Một buổi sáng đông có thể rút ngắn thời gian. Theo dõi bảng già nhất và tiến độ vacuum. Khi nguy cơ nghiêm trọng, PostgreSQL có thể từ chối cấp mã giao dịch mới để bảo vệ dữ liệu.</p>
<h3>Đưa vào hệ thống thật</h3>
<p>Lấy các số đo sau định kỳ. Câu đầu so bộ đếm bảo trì và dung lượng của các bảng người dùng lớn nhất. Câu sau đặt tuổi cơ sở dữ liệu cạnh thiết lập kích hoạt việc dọn bảo vệ. Đây là ngưỡng bảo trì, còn điểm ngừng nhận ghi nằm xa hơn.</p>
<!-- real -->
<p>Lưu giờ và tên cơ sở dữ liệu cạnh kết quả. So cùng bảng vào cùng giờ mỗi tuần. Nếu tổng dung lượng từ 80 GiB lên 86 rồi 92 GiB, mức tăng quan sát được là sáu GiB mỗi tuần. Với ba mươi GiB dự phòng theo kế hoạch, còn năm tuần nếu xu hướng giữ nguyên.</p>
<p>Để kiểm lần dựng lại, đo chỉ mục trước và sau, xem dịch vụ có đạt mục tiêu độ trễ khi đang chạy không. Chừa đủ chỗ cho chỉ mục cũ và mới cùng tồn tại. Thử tình huống bị ngắt và kiểm tính hợp lệ trước khi chạy lại.</p>
<p>Với bảng thay đổi mạnh lúc chuyển kỳ, giữ số đo của kỳ trước. So các tuần ngay sau ngày mở đăng ký. Lấy một tuần vắng giữa kỳ để dự báo đầu kỳ sau rất dễ sai.</p>
<h3>Lỗi hay gặp</h3>
<p>Có người chạy VACUUM FULL vì vacuum thường không thu nhỏ tệp. Viết lại cả bảng có thể chặn truy cập thường ngày và cần thêm chỗ. Tính phần tiết kiệm dự kiến và chọn giờ bảo trì trước khi cân nhắc.</p>
<p>Đội khác tắt dọn tự động để worker khỏi tranh tài nguyên với người dùng. Dòng chết và tuổi giao dịch có thể tích lại. Tìm nơi tranh chấp và thử thay đổi trên một bảng trước.</p>
<h3>Khi quy mô lớn hơn 10 lần thì đổi gì?</h3>
<p>Với một nghìn bảng, trung bình chung có thể che mất bảng sắp tới tuổi nguy hiểm. Xếp riêng đối tượng già nhất, tăng nhanh nhất và tồn việc nhiều nhất. Chừa ngân sách đĩa riêng cho WAL, tệp tạm và dựng lại chỉ mục. Chỉ nhìn dung lượng bảng thì khó dự đoán lần báo đầy tiếp theo.</p>
<h3>Góc bị tấn công hoặc lạm dụng và cách phòng</h3>
<p>Liên tục cập nhật cùng bản ghi có thể sinh nhiều việc bảo trì. Giới hạn lượt ghi thừa, kiểm khách không sửa được dữ liệu ngoài phạm vi và báo khi nhịp cập nhật bất thường. Tách quyền bảo trì khỏi ứng dụng công khai.</p>
<h3>Bài tự làm</h3>
<p><strong>Cơ bản.</strong> Còn bao nhiêu phần trăm dòng ban đầu? Chỉ mục trả lại bao nhiêu byte trong mẫu?</p>
<details><summary>Xem cách tính</summary><p>Một nghìn chia mười nghìn là mười phần trăm. Chỉ mục giảm 245.760 trừ 40.960, bằng 204.800 byte.</p></details>
<p><strong>Nâng cao.</strong> Xoá 9.000 dòng cuối thay vì đầu. Điều gì có thể thay đổi?</p>
<details><summary>Xem cách làm</summary><p>Đổi điều kiện thành id lớn hơn 1000. Các trang cuối bảng có thể trống. So hai dòng kích thước đầu. Vacuum thường có thể cắt phần đuôi trống nếu lấy được khoá cần thiết. Số dòng sống vẫn là một nghìn.</p></details>
<p><strong>Áp vào LabFlow.</strong> Chọn bảng hay cập nhật. Ghi một tuần số đo dung lượng, dòng chết và tuổi. Nêu lúc nào bạn sẽ điều tra và cách kiểm việc bảo trì đã giúp được gì.</p>
<h3>Tự kiểm tra</h3>
<p>1. Vacuum xong kích thước tệp giữ nguyên. Điều gì vẫn có thể tăng? A. Chỗ dùng lại. B. Dung lượng đĩa. C. Số người dùng.</p>
<details><summary>Đáp án</summary><p>A tăng được dù tệp không co. B thuộc thiết bị lưu trữ. C không liên quan đến dọn bảng.</p></details>
<p>2. Age ở đây đo gì? A. Ngày. B. Mã giao dịch. C. Byte.</p>
<details><summary>Đáp án</summary><p>B là khoảng cách trong dãy giao dịch. A cần ước lượng tốc độ. C đo dung lượng.</p></details>
<p>3. Dựng lại cần chừa gì? A. Chỉ tên mới. B. Chỉ kết nối mới. C. Chỗ cho cả hai chỉ mục.</p>
<details><summary>Đáp án</summary><p>C tính thời gian chồng nhau. A và B bỏ qua bản sao vật lý.</p></details>
<p>4. Tín hiệu nào cho thấy bảo trì hụt hơi? A. Một giờ vắng. B. Việc tồn tăng dần. C. Tên bảng ngắn.</p>
<details><summary>Đáp án</summary><p>B cho thấy tích luỹ theo thời gian. A riêng lẻ nói rất ít, C chẳng liên quan tới bảo trì.</p></details>
<h3>Khi đi phỏng vấn</h3>
<p><strong>“Sao vacuum không trả chỗ về đĩa?”</strong></p>
<p>“Em sẽ xem nó có tạo chỗ trong trang cũ không. Nếu đuôi tệp còn dòng sống thì kích thước có thể giữ nguyên. Em so bảng và chỉ mục trước khi chọn thứ cần dựng lại.”</p>
<p><strong>“Em cảnh báo tuổi giao dịch thế nào?”</strong></p>
<p>“Em xem tuổi cơ sở dữ liệu và bảng già nhất, nhịp tiêu thụ gần đây và thời gian cần để vacuum. Em muốn có đủ giờ điều tra trước đợt đông.”</p>
<p>Trong <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-5-6-quiz">bài kiểm tra chương</a>, bạn sẽ ra các quyết định ấy trong cùng một ca trực.</p>
`,
});
