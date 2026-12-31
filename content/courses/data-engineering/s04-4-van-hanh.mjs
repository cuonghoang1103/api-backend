import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow chart goes quiet while a monthly export is running. The operator restarts ClickHouse and the chart returns, but nobody knows whether the next export will take it down again. You’ll set a budget for one query, rehearse a retention change against a fixed clock and check what a local archive can actually recover.","Biểu đồ LabFlow im bặt khi đang xuất báo cáo tháng. Người trực khởi động lại ClickHouse thì biểu đồ chạy, nhưng chẳng ai biết lần xuất sau có làm nó ngừng nữa không. Bạn sẽ đặt ngân sách cho một truy vấn, thử đổi thời hạn lưu với đồng hồ cố định và kiểm bản lưu cục bộ khôi phục được gì."],
  noiDung: [
    h("Find out what ran out first",
      "Tìm tài nguyên cạn đầu tiên"),
    p("An export that groups by room and hour may produce a small answer. During the calculation the engine can still keep many groups in memory, and a join may need a second large structure for lookups. If the chart and the import are busy at the same time, each query can fit on its own while their combined demand exceeds the available memory.",
      "Lần xuất nhóm theo phòng và giờ có thể cho đáp án nhỏ. Trong lúc tính, máy vẫn có thể giữ nhiều nhóm trong bộ nhớ, còn phép nối có thể cần thêm cấu trúc lớn để tra cứu. Nếu biểu đồ và đợt nhập cùng bận, từng truy vấn có thể vừa bộ nhớ nhưng tổng nhu cầu lại vượt mức có sẵn."),
    p("Suppose the chart stopped at 09:15. Look up the queries running then and compare their errors with the host’s record of process exits. If ClickHouse rejected just the export, you can investigate its query limit. If the operating system killed the server, check what else was using memory at that moment, and if a merge filled the disk, look for space before changing any memory settings.",
      "Giả sử biểu đồ ngừng lúc 09:15. Bạn tìm các truy vấn đang chạy khi ấy rồi so lỗi của chúng với nhật ký tiến trình trên máy chủ. Nếu ClickHouse chỉ từ chối lần xuất báo cáo, bạn có thể xem giới hạn của truy vấn ấy. Nếu hệ điều hành dừng cả máy chủ, hãy xem lúc đó còn tiến trình nào chiếm bộ nhớ, còn nếu đĩa đầy lúc gộp thì cần tìm chỗ trống trước khi chỉnh bộ nhớ."),
    p("A per-query memory limit puts a ceiling on memory tracked for that query. The thread setting limits parallel work in parts of the execution plan, which can reduce simultaneous buffers. Neither setting reserves space for the operating system, the application or background merges, so leave headroom and limit how many exports can run together.",
      "Giới hạn bộ nhớ mỗi truy vấn đặt trần cho lượng bộ nhớ được theo dõi của truy vấn ấy. Thiết lập số luồng giới hạn công việc song song ở một số phần kế hoạch, có thể giảm số bộ đệm cùng lúc. Cả hai không dành sẵn chỗ cho hệ điều hành, ứng dụng hay gộp nền nên cần chừa dư và giới hạn số lần xuất đồng thời."),
    loi("A team gives each export the entire server budget because one export passed a test. Two people click at once, and the host runs out of memory. Test the busiest combination of imports, reports and merges, then give interactive reads a separate account and a smaller workload to protect their response time.",
      "Đội cấp cho từng lần xuất cả ngân sách máy chủ vì một lần xuất đã qua thử nghiệm. Hai người bấm cùng lúc khiến máy hết bộ nhớ. Thử tổ hợp nhập, báo cáo và gộp bận nhất rồi cấp tài khoản riêng cho lượt đọc tương tác với khối lượng việc nhỏ hơn để giữ thời gian phản hồi."),
    p("How do you choose the first budget? Start with a representative export and observe its peak memory alongside a normal import. Repeat with two exports and see whether the chart still responds within the agreed time. If the database rejects one export, the application should queue it or explain the limit to the user instead of immediately sending the same expensive request again.",
      "Chọn ngân sách ban đầu thế nào? Khởi đầu bằng lần xuất đại diện và quan sát đỉnh bộ nhớ cùng một đợt nhập bình thường. Lặp với hai lần xuất rồi xem biểu đồ còn phản hồi trong thời gian đã hẹn không. Nếu cơ sở dữ liệu từ chối một lần xuất, ứng dụng nên xếp hàng hoặc giải thích giới hạn cho người dùng thay vì lập tức gửi lại đúng yêu cầu tốn kém ấy."),
    p("A setting changed inside a session disappears when that session ends. For a shared service, put the chosen limits in the settings profile attached to the reporting account and verify them through a fresh connection from the application. This catches a surprisingly common mistake where the engineer tests a restricted account but the dashboard connects with a different one.",
      "Thiết lập đổi trong phiên mất đi khi phiên kết thúc. Với dịch vụ dùng chung, đưa giới hạn đã chọn vào hồ sơ thiết lập (settings profile) gắn với tài khoản báo cáo rồi kiểm qua kết nối mới từ ứng dụng. Cách này bắt được lỗi kỹ sư thử tài khoản có giới hạn nhưng bảng điều khiển lại kết nối bằng tài khoản khác."),
    h("Define what can expire",
      "Xác định dữ liệu được phép hết hạn"),
    p("The team wants to keep raw clicks for ninety days and retain longer trends as hourly totals. A time to live rule, or TTL, calculates when a row becomes eligible for removal. Here the clock starts when the event occurred, so a delayed upload can arrive with very little time left.",
      "Đội muốn giữ lượt nhấn gốc chín mươi ngày và giữ xu hướng dài hơn dưới dạng tổng theo giờ. Quy tắc thời hạn sống (time to live, TTL) tính lúc hàng đủ điều kiện bị xoá. Ở đây đồng hồ bắt đầu khi sự kiện xảy ra nên bản tải lên muộn có thể còn rất ít thời gian."),
    p(
      "Run each SQL block with <code>clickhouse local --multiquery</code> beside " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". This first block prints the definition that ClickHouse stores, which lets you check the clock and interval before loading anything.",
      "Chạy riêng từng khối SQL bằng <code>clickhouse local --multiquery</code> cạnh " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Khối đầu in định nghĩa ClickHouse lưu để bạn kiểm đồng hồ và khoảng thời gian trước khi nạp."),
    chay(`CREATE TABLE traffic (event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_at)
ORDER BY (lab_id, event_at, event_id)
TTL event_at + INTERVAL 90 DAY DELETE;
SHOW CREATE TABLE traffic FORMAT TSVRaw;`,
      `CREATE TABLE default.traffic
(
    \`event_id\` UInt32,
    \`lab_id\` UInt16,
    \`event_name\` String,
    \`event_at\` DateTime('UTC')
)
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_at)
ORDER BY (lab_id, event_at, event_id)
TTL event_at + toIntervalDay(90)
SETTINGS index_granularity = 8192`, "sql"),
    p("The first line declares the columns and gives event time an explicit UTC clock. The engine groups parts by calendar month and sorts within them by room, time and identifier. The TTL adds ninety days to each event, and the printed definition expresses the same interval as a function.",
      "Dòng đầu khai báo cột và ghi rõ giờ UTC cho thời điểm sự kiện. Bộ máy gom part theo tháng lịch rồi sắp trong đó theo phòng, thời gian và mã. TTL cộng chín mươi ngày vào từng sự kiện, định nghĩa in ra diễn đạt cùng khoảng bằng hàm."),
    p("Will the September clicks disappear at midnight on the day they expire? ClickHouse removes expired rows during merges, and <code>merge_with_ttl_timeout</code> defaults to 14,400 seconds, or four hours, between repeated deletion merges. That interval does not guarantee a deletion time, so a chart that must exclude expired rows immediately needs its own date filter.",
      "Đến nửa đêm ngày hết hạn, lượt nhấn tháng chín có biến mất ngay không? ClickHouse xoá hàng hết hạn trong lúc gộp. Theo mặc định, <code>merge_with_ttl_timeout</code> quy định phải đợi ít nhất 14.400 giây, tức bốn giờ, giữa các lần gộp để xoá lặp lại. Khoảng này không bảo đảm giờ xoá, nên biểu đồ cần loại ngay hàng hết hạn phải có điều kiện lọc ngày riêng."),
    p("If retention follows whole months, <code>ttl_only_drop_parts = 1</code> lets ClickHouse discard a part once all its rows expire instead of rewriting it to keep the younger rows. With our rolling ninety-day rule, a part can span the cutoff. Keeping it intact saves writes but leaves expired rows visible longer.",
      "Nếu kỳ lưu trùng cả tháng, bạn có thể đặt <code>ttl_only_drop_parts = 1</code> để ClickHouse bỏ nguyên part khi mọi hàng đã hết hạn, khỏi ghi lại để giữ hàng mới hơn. Với quy tắc chín mươi ngày tính từ từng sự kiện, một part có thể chứa hàng ở cả hai phía mốc chốt. Giữ nguyên part giúp giảm lượng ghi nhưng khiến hàng hết hạn còn hiện lâu hơn."),
    h("Rehearse the change without deleting data",
      "Thử đổi chính sách mà không xoá dữ liệu"),
    p("The next query uses a fixed midnight so the exercise works regardless of the date on your laptop. It counts candidates for expiry and shows the earliest and latest event in each affected month. This previews the policy without waiting for a merge or relying on the current wall clock.",
      "Truy vấn tiếp theo dùng mốc nửa đêm cố định để bài chạy được bất kể ngày trên laptop. Nó đếm hàng đủ điều kiện hết hạn và cho biết sự kiện sớm nhất, muộn nhất trong từng tháng bị ảnh hưởng. Ta xem trước chính sách mà không phải chờ gộp hay phụ thuộc đồng hồ hiện tại."),
    chay(`SET session_timezone = 'UTC';
SET max_memory_usage = 67108864;
SET max_threads = 2;
SELECT toYYYYMM(event_at) AS month, count(), min(event_at), max(event_at)
FROM file('events.csv', CSVWithNames)
WHERE event_at + INTERVAL 90 DAY <= toDateTime('2026-12-01 00:00:00', 'UTC')
GROUP BY month ORDER BY month;`,
      `202609	221	2026-09-01 00:07:12	2026-09-01 23:49:15`, "sql"),
    p("The first line makes ClickHouse read the times in the file as UTC. Leave it out and the server uses its own time zone: a laptop set to Vietnam time reports 299 rows instead of 221, because the cutoff lands seven hours later on its clock. The next setting allows 64 MiB of tracked memory for a query in this session, and the last asks for two threads. These are demonstration values, not sizing advice for a server. The filter includes rows whose deadline has arrived, giving 221 candidates from September alone.",
      "Dòng đầu bảo ClickHouse hiểu giờ trong tệp là giờ UTC. Bỏ dòng này thì máy chủ dùng múi giờ của chính nó: laptop đặt giờ Việt Nam sẽ báo 299 hàng thay vì 221, vì mốc chốt rơi muộn hơn bảy tiếng theo đồng hồ của nó. Thiết lập kế tiếp cho phép 64 MiB bộ nhớ được theo dõi mỗi truy vấn trong phiên, thiết lập cuối yêu cầu hai luồng. Đây là giá trị minh hoạ để thử trên mẫu. Điều kiện nhận hàng đã tới hạn, cho 221 hàng đều thuộc tháng chín."),
    h("Recover something you can verify",
      "Khôi phục thứ có thể kiểm chứng"),
    soDo(`A[Private database] --> B[Dated archive]
  B --> C[Isolated restore]
  C --> D[Compare counts and dates]`,
      `A[Cơ sở dữ liệu riêng] --> B[Bản lưu theo ngày]
  B --> C[Khôi phục biệt lập]
  C --> D[So số đếm và ngày]`),
    p("The following local export is a logical copy of four columns. Run it in a fresh directory containing the CSV, since the archive name is fixed. The table deliberately omits expiry so we can recover the full sample on any date.",
      "Lần xuất cục bộ sau tạo bản sao logic bốn cột. Vì tên bản lưu cố định, bạn cần chạy trong thư mục mới chứa CSV để lần sau không đụng vào bản xuất trước. Bảng cố ý bỏ quy tắc hết hạn để khôi phục được trọn bộ mẫu vào bất kỳ ngày nào."),
    chay(`CREATE TABLE traffic (event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree
PARTITION BY toYYYYMM(event_at)
ORDER BY (lab_id, event_at, event_id);
INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames);
INSERT INTO FUNCTION file('archive.parquet', Parquet)
SELECT * FROM traffic ORDER BY event_id;
SELECT count(), uniqExact(event_id), min(event_at), max(event_at)
FROM file('archive.parquet', Parquet);`,
      `20000	20000	2026-09-01 00:07:12.000	2026-11-30 23:47:12.000`, "sql"),
    p("The insert loads events, then the file function writes them in identifier order to Parquet. Reading that file back gives 20,000 rows and 20,000 distinct identifiers across the original date range. A real recovery also needs table definitions, views, access rules and a record of where ingestion should resume.",
      "Lệnh chèn nạp sự kiện rồi hàm tệp ghi theo thứ tự mã ra Parquet. Đọc lại được 20.000 hàng và 20.000 mã phân biệt trong khoảng ngày ban đầu. Phục hồi thật còn cần định nghĩa bảng, view, quyền truy cập và ghi nhận điểm tiếp tục nạp."),
    p("A successful upload only confirms that something reached storage. The restore test should use the same permissions and recovery instructions that the on-call engineer would have during an outage.",
      "Tải lên thành công chỉ xác nhận có dữ liệu tới kho. Phép thử khôi phục cần dùng đúng quyền và hướng dẫn phục hồi mà người trực có khi xảy ra sự cố."),
    p("For R2 this is a design exercise only. R2 lacks S3 bucket versioning, so give every backup a separate timestamped prefix in a private bucket and use a bucket lock to prevent overwrites or deletion during retention. With a dedicated account scoped to the required objects, rehearse the restore elsewhere and time it through the last batch check and the rebuild of the hourly summary.",
      "Phần R2 chỉ để đọc hiểu, chưa chạy. R2 không hỗ trợ tính năng lưu phiên bản của bucket như S3, nên mỗi bản sao lưu cần một tiền tố riêng có ngày giờ trong bucket riêng tư. Dùng bucket lock để chặn ghi đè hoặc xoá trong thời hạn giữ. Khi diễn tập trên máy biệt lập, bạn dùng tài khoản riêng chỉ có quyền với các đối tượng cần thiết rồi đo thời gian tới khi kiểm xong lô cuối và dựng lại tổng theo giờ."),
    p("Keep database ports on a private network or loopback, with access through a controlled application or tunnel. Give the chart a read-only account and restrict the writer to the tables it needs. Verify from outside the private network that the database ports are unreachable before accepting the deployment.",
      "Giữ cổng cơ sở dữ liệu trong mạng riêng hoặc chỉ trên máy cục bộ, truy cập qua ứng dụng hay đường hầm có kiểm soát. Cấp tài khoản chỉ đọc cho biểu đồ và giới hạn bên ghi vào bảng cần thiết. Kiểm từ ngoài mạng riêng rằng không kết nối được các cổng cơ sở dữ liệu trước khi nhận bản triển khai."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["The operator proposes cutting retention to sixty days. Predict which months would be touched at the same cutoff and run the preview twice.","Người trực đề xuất giảm thời hạn xuống sáu mươi ngày. Dự đoán tháng bị ảnh hưởng tại cùng mốc rồi chạy xem trước hai lần."],
    ["Decide whether dropping both months would preserve every eligible report. Write down what you would verify before putting the change into effect.","Xét việc bỏ cả hai tháng có giữ được mọi báo cáo còn hạn không. Ghi những gì cần kiểm trước khi áp dụng."],
  ],
  giai: [
    p("Keep the three session settings and replace the preview query with this version.",
      "Giữ ba thiết lập phiên rồi thay truy vấn xem trước bằng bản sau."),
    chay(`SET session_timezone = 'UTC';
SELECT toYYYYMM(event_at) AS month, count(), min(event_at), max(event_at)
FROM file('events.csv', CSVWithNames)
WHERE event_at + INTERVAL 60 DAY <= toDateTime('2026-12-01 00:00:00', 'UTC')
GROUP BY month ORDER BY month;`,
      `202609	6622	2026-09-01 00:07:12	2026-09-30 23:57:54
202610	202	2026-10-01 00:04:00	2026-10-01 23:54:30`, "sql"),
    p("All 6,622 September events qualify, but only 202 October events do. Dropping October would remove thousands of rows that are still in scope. Before changing the TTL I would verify the archived data, the hourly totals and the space needed to rewrite mixed parts.",
      "Cả 6.622 sự kiện tháng chín đủ điều kiện nhưng tháng mười chỉ có 202. Bỏ tháng mười sẽ xoá hàng nghìn hàng còn hạn. Trước khi đổi TTL tôi kiểm dữ liệu lưu, tổng theo giờ và chỗ cần để ghi lại part lẫn ngày."),
  ],
  tuKiem: [
    [["Does a query limit cap server memory?","Giới hạn truy vấn có chặn bộ nhớ cả máy không?"],
      ["It applies to one query’s tracked allocations. Other queries and background tasks can still raise demand beyond the host budget.","Nó áp dụng cho phần cấp phát được theo dõi của một truy vấn. Truy vấn khác và việc nền vẫn có thể đẩy nhu cầu vượt ngân sách máy."]],
    [["Does TTL remove a row at the exact second?","TTL có xoá hàng đúng giây hết hạn không?"],
      ["A click can remain visible after its deadline because the database still has to merge the part that contains it. If the chart has a strict cutoff, filter by event time as well.","Lượt nhấn có thể vẫn hiện sau hạn vì cơ sở dữ liệu còn phải gộp part chứa nó. Nếu biểu đồ cần chốt đúng giờ, bạn lọc thêm theo lúc xảy ra sự kiện."]],
    [["Why check distinct identifiers in an archive?","Vì sao kiểm mã phân biệt trong bản lưu?"],
      ["A repeated row can hide a missing row in the total count. Distinct counts expose that particular failure, though checking the exact identifiers gives stronger evidence.","Một hàng lặp có thể che một hàng thiếu trong tổng số. Đếm mã phân biệt phát hiện lỗi ấy, còn so chính xác tập mã cho bằng chứng tốt hơn."]],
    [["Why restore elsewhere?","Vì sao khôi phục ở nơi khác?"],
      ["You can test the backup without overwriting fresh data. It also reveals missing dependencies before the team needs them in an emergency.","Bạn thử bản sao mà không ghi đè dữ liệu mới. Cách này còn phát hiện thành phần thiếu trước lúc đội cần trong tình huống khẩn."]],
  ],
  phongVan: [
    [["How would you settle a dispute over retention?","Bạn giải quyết tranh luận về thời hạn lưu thế nào?"],
      ["“I’d ask which reports must survive and how far back a correction can arrive. Then I’d preview the affected rows and restore a sample from the archive. That gives the team something concrete to compare against the space saved.”","“Em hỏi báo cáo nào phải giữ và bản sửa có thể đến muộn bao xa. Sau đó em xem trước các hàng bị ảnh hưởng rồi phục hồi mẫu từ bản lưu. Đội có thứ cụ thể để so với dung lượng tiết kiệm được.”"]],
    [["What would you do after a server restart?","Bạn làm gì sau khi máy khởi động lại?"],
      ["“I’d check whether ingestion resumed at the right point and compare the latest batch with the source. Then I’d replay the export under a controlled budget while watching the chart and the host. That tells me whether I fixed the cause or just cleared the symptom.”","“Em kiểm luồng nạp có tiếp tục đúng điểm không rồi so lô cuối với nguồn. Sau đó em chạy lại lần xuất với ngân sách có kiểm soát và theo dõi biểu đồ cùng máy chủ. Như vậy em biết đã sửa nguyên nhân hay chỉ dẹp triệu chứng.”"]],
  ],
  tiep: link("data-engineering", "dataeng-4-5-so-sanh", "4.5 — Choosing a warehouse", "4.5 — Chọn kho dữ liệu"),
  lien: [
    link("observability-monitoring", "obs-9-2-nguong-suy-ra", "Choosing alert thresholds", "Chọn ngưỡng cảnh báo"),
    link("privacy-data-law", "pdl-8-3-sao-luu", "Backups and deletion", "Sao lưu và xoá"),
    link("background-jobs", "job-4-4-bao-tri", "Maintenance jobs", "Việc bảo trì"),
  ],
});
