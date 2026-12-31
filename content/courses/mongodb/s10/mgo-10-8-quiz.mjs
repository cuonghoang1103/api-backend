/**
 * 10.8 — Kiểm tra Chương 10 (soạn 24/11/2026, agent mgo). 10 câu, mỗi câu dựa trên một output chạy thật của Bài 10.1–10.7.
 * Phân bố đáp án: A ×3 (3, 7, 9) · B ×2 (1, 5) · C ×3 (2, 6, 10) · D ×2 (4, 8).
 */
const q = (question, options, correctIndex, explanation) => ({ question, options, correctIndex, points: 1, explanation });

export default {
  title: '10.8 — Chapter 10 quiz|||10.8 — Kiểm tra Chương 10',
  slug: 'mgo-10-8-quiz',
  type: 'QUIZ',
  isFreePreview: false,
  description: 'Mười tình huống vận hành từ Chương 10: mongorestore chạy lại báo 2260 failed, tệp sao lưu cắt cụt vẫn nạp được một phần, gzip không phải mã hoá, --oplogLimit dừng ở đâu, mongostat ghi SLV cho primary, ai giữ 156 kết nối, working set vượt cache, coordinated omission khi máy chủ đứng hình 2 giây, resume token của change stream, nhảy cóc 6.0 lên 8.0.',
  content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Quiz</span>
<h2>Chapter 10 check: operations</h2>
<p class="lead">Ten situations, each based on output you ran in Lessons 10.1–10.7. In operations the dangerous answers are the ones that <em>look</em> fine — a restore that "finished", a tool that says SLV, a p99 that hides a two-second stall — so read each output the way you would at 2 a.m.</p>
<h3>Self-check before you start</h3>
<ul>
<li>My backups are restored automatically every night and the check looks at exit code and counts.</li>
<li>I can find a bad write in the oplog and stop a replay just before it.</li>
<li>I know which four groups of server metrics to watch and the three commands I run first.</li>
<li>My load tests use an open model and report p99 against a target rate.</li>
</ul>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Kiểm tra</span>
<h2>Kiểm Chương 10: vận hành</h2>
<p class="lead">Mười tình huống, mỗi câu dựa trên một output bạn đã chạy ở Bài 10.1–10.7. Trong vận hành, câu trả lời nguy hiểm là câu <em>trông</em> ổn: một lần khôi phục "đã xong", một công cụ báo SLV, một p99 che mất hai giây đứng hình. Vì vậy hãy đọc từng output như khi bạn đọc nó lúc 2 giờ sáng.</p>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Bản sao lưu của tôi được tự động khôi phục thử mỗi đêm, và bước kiểm nhìn cả mã thoát lẫn số lượng.</li>
<li>Tôi tìm được một lần ghi sai trong oplog và dừng phát lại ngay trước nó.</li>
<li>Tôi biết bốn nhóm chỉ số máy chủ cần theo dõi và ba lệnh chạy đầu tiên.</li>
<li>Phép đo tải của tôi dùng mô hình mở và báo p99 theo một tốc độ mục tiêu.</li>
</ul>
</div>
`,
  quiz: {
    timeLimitSeconds: 720,
    questions: [
      q('You run the same `mongorestore --nsFrom ctshop.* --nsTo ctshop_kp.*` a second time, without `--drop`. The last line says "0 document(s) restored successfully. 2260 document(s) failed to restore." What happened?|||Bạn chạy lại đúng lệnh `mongorestore --nsFrom ctshop.* --nsTo ctshop_kp.*` lần thứ hai, không có `--drop`. Dòng cuối báo "0 document(s) restored successfully. 2260 document(s) failed to restore." Chuyện gì đã xảy ra?',
        ['The restore updated each existing document in place|||Lệnh restore cập nhật tại chỗ từng document có sẵn',
         'Existing _id values caused duplicate insert failures|||Các _id có sẵn khiến insert trùng bị lỗi',
         'The restore merged documents by modification time|||Lệnh restore gộp document theo thời gian sửa',
         'The restore skipped every collection without checking IDs|||Lệnh restore bỏ qua mọi collection mà không kiểm tra ID'], 1,
        'mongorestore never updates existing documents. A duplicate _id is a failed insert, and the command still exits like a finished job. To replace a collection use --drop — on a scratch target, never blindly on production.|||mongorestore không bao giờ cập nhật tài liệu đã có. _id trùng là một lần insert thất bại, và lệnh vẫn kết thúc như đã xong việc. Muốn thay cả collection thì dùng --drop — trên đích nháp, đừng bao giờ dùng mù quáng trên production.'),
      q('Your restore check restores a truncated archive. mongorestore prints "error demultiplexing archive", but Lesson 10.1 noticed several hundred orders had already been loaded. What must an automatic check look at?|||Bước kiểm khôi phục của bạn nạp một archive bị cắt cụt. mongorestore in "error demultiplexing archive", nhưng Bài 10.1 thấy vài trăm đơn đã được nạp trước đó. Một bước kiểm tự động phải nhìn vào đâu?',
        ['The target’s total size and the first restored document|||Tổng dung lượng đích và document đầu tiên được khôi phục',
         'The archive size compared with yesterday’s backup|||Dung lượng archive so với bản sao lưu hôm qua',
         'The exit code and counts for each collection|||Mã thoát và số đếm từng collection so với bản sao lưu',
         'The last progress message and the number of files|||Thông báo tiến độ cuối và số file'], 2,
        'A partial restore is the most deceptive failure: data is there, just not all of it. kiem-khoi-phuc.sh fails on a non-zero exit code first, then compares every collection with the counts saved next to the archive.|||Khôi phục dở dang là kiểu hỏng dễ đánh lừa nhất: có dữ liệu, chỉ là không đủ. kiem-khoi-phuc.sh báo hỏng khi mã thoát khác 0 trước, rồi so từng collection với số đếm lưu cạnh archive.'),
      q('`mongodump --archive -d ctshop | grep example.com` finds customer emails; with `--gzip` the same grep finds 0. What is the right conclusion?|||`mongodump --archive -d ctshop | grep example.com` tìm ra email khách; thêm `--gzip` thì cùng lệnh grep ra 0. Kết luận đúng là gì?',
        ['Compression hides text from grep without encrypting it|||Nén che chữ thường với grep nhưng không bảo mật',
         'Binary archives are safe to share without a key|||Archive nhị phân có thể chia sẻ an toàn không cần khoá',
         'The gzip flag removes personal data from the dump|||Cờ gzip loại dữ liệu cá nhân khỏi bản dump',
         'The database automatically encrypts the exported archive|||Database tự mã hoá archive xuất ra'], 0,
        'gzip is an encoding, not a protection. openssl enc (or age, or a KMS) makes the file unreadable without the key; the lab showed a wrong key fails with exit code 1. Community has no encryption at rest (Lesson 9.4).|||gzip là cách mã hoá dạng nén, không phải bảo vệ. openssl enc (hoặc age, hoặc KMS) làm tệp không đọc được nếu thiếu khoá; lab cho thấy khoá sai thì hỏng với mã thoát 1. Community không có mã hoá lúc lưu (Bài 9.4).'),
      q('On the scratch server you restored the 02:00 backup (2,000 orders), then replayed the extra oplog with `--oplogLimit` set to the timestamp of the first applyOps entry of the bad deleteMany. Which state do you get?|||Trên máy nháp, bạn đã khôi phục bản 02:00 (2.000 đơn), rồi phát lại phần oplog thêm với `--oplogLimit` đặt bằng dấu thời gian của mục applyOps đầu tiên của lệnh deleteMany sai. Bạn được trạng thái nào?',
        ['The state at 02:00 without any oplog replay|||Trạng thái lúc 02:00 không replay oplog',
         'The current state including all later orders|||Trạng thái hiện tại gồm mọi đơn sau đó',
         'The state after the first batch of deletes|||Trạng thái sau đợt xoá đầu',
         'The state just before the delete|||Trạng thái ngay trước khi bắt đầu xoá'], 3,
        'Entries at or after the limit timestamp are not applied ("applied 50 oplog entries" — the 50 orders written after the backup). Then only the missing documents are copied back to production: 2,070 orders, 973 PAID.|||Các mục từ mốc giới hạn trở đi không được áp dụng ("applied 50 oplog entries" — đúng 50 đơn ghi sau lúc sao lưu). Sau đó chỉ chép các tài liệu bị thiếu về production: 2.070 đơn, 973 PAID.'),
      q('During an incident, `mongostat` shows `SLV` in the repl column for the server your application writes to. What do you do first?|||Giữa sự cố, `mongostat` hiện `SLV` ở cột repl cho chính máy mà ứng dụng đang ghi vào. Bạn làm gì đầu tiên?',
        ['Start a failover based on the mongostat label|||Bắt đầu failover dựa trên nhãn mongostat',
         'Check db.hello() or rs.status() directly|||Kiểm tra trực tiếp db.hello() hoặc rs.status()',
         'Restart mongod to refresh its replica set role|||Khởi động lại mongod để làm mới vai trò replica set',
         'Point the application at a different member|||Chuyển ứng dụng sang member khác'], 1,
        'The tool looked for the old ismaster field, which 8.0 serverStatus no longer has. When a tool and the server disagree, believe the server.|||Công cụ tìm trường ismaster cũ, thứ mà serverStatus của 8.0 không còn. Khi công cụ và máy chủ nói khác nhau, tin máy chủ.'),
      q('Connections on production jump from about 10 to 162 out of 409. What is the fastest way to find out who holds them?|||Kết nối trên production nhảy từ khoảng 10 lên 162 trên 409. Cách nhanh nhất để biết ai đang giữ chúng là gì?',
        ['Group mongotop output by collection and read time|||Nhóm đầu ra mongotop theo collection và thời gian đọc',
         'Compare maxIncomingConnections with the pool limit|||So maxIncomingConnections với giới hạn pool',
         'Group $currentOp with idleConnections by appName and client|||Nhóm $currentOp theo appName và client',
         'Inspect only the active write operations in the profiler|||Chỉ xem thao tác ghi đang chạy trong profiler'], 2,
        'One aggregation showed 156 idle connections from appName "bao-cao-dem" — a report job that created a 50-connection pool per run and never closed it. Setting appName (and one database user per application) is what makes this answerable.|||Một lệnh aggregation cho thấy 156 kết nối nằm im từ appName "bao-cao-dem" — tác vụ báo cáo mỗi lần chạy tạo pool 50 kết nối mà không đóng. Đặt appName (và mỗi ứng dụng một user database) là thứ giúp trả lời được câu này.'),
      q('Lesson 10.3: a 768 MB machine with a 0.25 GB cache, a disk limited to 1,500 reads/s, 874 MiB of documents. Reads concentrated on 5% of the documents vs spread over all of them — what did the measurements show?|||Bài 10.3: máy 768 MB, cache 0,25 GB, ổ đĩa giới hạn 1.500 lần đọc/giây, 874 MiB tài liệu. Đọc dồn vào 5% tài liệu so với đọc rải đều mọi tài liệu — số đo cho thấy gì?',
        ['Hot reads hit cache, spread reads often hit disk|||Đọc tập trung trúng cache, đọc rải rác hay đọc đĩa',
         'Both workloads stayed cached because the index fit|||Cả hai tải đều trúng cache vì index vừa bộ nhớ',
         'Spread reads ran faster because they used more disks|||Đọc rải rác nhanh hơn vì dùng nhiều đĩa hơn',
         'Both workloads failed when data exceeded the cache|||Cả hai tải đều lỗi khi dữ liệu vượt cache'], 0,
        'The data was larger than the cache in both runs; what differed was the working set. Application threads also had to read pages from disk themselves — the counter in serverStatus that Lesson 10.2 tells you to alert on.|||Ở cả hai lượt, dữ liệu đều lớn hơn cache; khác nhau ở working set. Luồng ứng dụng còn phải tự đọc trang từ đĩa — đúng bộ đếm trong serverStatus mà Bài 10.2 bảo bạn đặt cảnh báo.'),
      q('Which load model reflects users arriving at a fixed rate during a two-second server pause?|||Mô hình tải nào phản ánh người dùng đến với tốc độ cố định trong lúc server dừng hai giây?',
        ['The closed model because it measured more requests|||Mô hình đóng vì đo nhiều request hơn',
         'The closed model because it includes every missed arrival|||Mô hình đóng vì tính mọi lượt đến bị bỏ lỡ',
         'Both models because a pause affects all requests equally|||Cả hai vì thời gian dừng ảnh hưởng mọi request như nhau',
         'The open model because requests keep arriving during the stall|||Mô hình mở vì request vẫn đến khi server đứng'], 3,
        'The closed run still showed max ≈ 2 s, but p99 hid it because almost no requests were sent during the pause. Measuring from the scheduled send time at a fixed rate shows what customers would feel.|||Lượt đóng vẫn có max ≈ 2 s, nhưng p99 che nó vì gần như không request nào được gửi trong lúc dừng. Đo từ thời điểm lẽ ra phải gửi, với tốc độ cố định, mới cho thấy khách hàng sẽ cảm thấy gì.'),
      q('A change-stream listener saves the resume token after each handled event. It is stopped; two orders are written; it starts again with resumeAfter. What does Lesson 10.5 show, and what is the limit?|||Một tiến trình nghe change stream lưu resume token sau mỗi sự kiện xử lý xong. Nó bị tắt; hai đơn được ghi; nó chạy lại với resumeAfter. Bài 10.5 cho thấy gì, và giới hạn là gì?',
        ['Both events arrive if the oplog still covers the token|||Cả hai đến nếu oplog còn vị trí token',
         'No events arrive because the listener was offline|||Không có sự kiện vì listener đã offline',
         'All events since collection creation arrive|||Mọi sự kiện từ khi tạo collection đều đến',
         'Only the latest event arrives because tokens overwrite each other|||Chỉ sự kiện cuối đến vì token ghi đè nhau'], 0,
        '"nối lại từ resume token đã lưu" then insert 9003 and 9004 — nothing lost, nothing repeated. If the listener is down longer than the oplog window, resuming fails (ChangeStreamHistoryLost). Delivery is at-least-once, so handlers must be idempotent.|||"nối lại từ resume token đã lưu" rồi insert 9003 và 9004 — không mất, không lặp. Nếu tiến trình tắt lâu hơn cửa sổ oplog, việc nối lại thất bại (ChangeStreamHistoryLost). Giao ít nhất một lần, nên phần xử lý phải idempotent.'),
      q('Data created by MongoDB 6.0 (FCV 6.0). The team swaps the image straight to mongo:8.0. What happened on the lab?|||Dữ liệu tạo bằng MongoDB 6.0 (FCV 6.0). Nhóm đổi thẳng ảnh sang mongo:8.0. Chuyện gì đã xảy ra trên lab?',
        ['Startup automatically upgraded the data to 8.0|||Khởi động tự nâng dữ liệu lên 8.0',
         'Startup succeeded in read-only mode until FCV changed|||Khởi động ở chế độ chỉ đọc đến khi đổi FCV',
         'Startup failed because FCV 6.0 was unsupported|||Khởi động lỗi vì FCV 6.0 không được hỗ trợ',
         'Startup reset the FCV to 7.0 automatically|||Khởi động tự đặt lại FCV thành 7.0'], 2,
        'Nothing was damaged — 7.0 started on the same volume with FCV still 6.0 — but production would be down until someone read the log. Raising FCV needs confirm: true, and Community does not support binary downgrades.|||Không có gì bị hỏng — 7.0 khởi động trên cùng volume với FCV vẫn là 6.0 — nhưng production sẽ sập cho tới khi có người đọc log. Nâng FCV cần confirm: true, và Community không hỗ trợ hạ binary.'),
    ],
  },
};
