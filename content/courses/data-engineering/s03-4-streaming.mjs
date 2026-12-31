import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A LabFlow operator wants to know how many people are opening booking forms right now. The dashboard refreshes every few seconds, but yesterday it jumped when a consumer restarted. You’ll follow the journey from Kafka into ClickHouse, replay a delivery locally and decide whether the operator needs a continuous stream at all.",
      "Nhân viên vận hành LabFlow muốn biết ngay lúc này có bao nhiêu người đang mở biểu mẫu đặt phòng. Bảng điều khiển làm mới vài giây một lần nhưng hôm qua số nhảy vọt khi bên nhận khởi động lại. Bạn sẽ lần theo hành trình từ Kafka vào ClickHouse, phát lại một lần giao cục bộ rồi quyết định nhân viên có thực sự cần luồng liên tục không."],
  noiDung: [
    h("How fresh does the answer need to be?",
      "Câu trả lời cần mới đến mức nào?"),
    p("Imagine the form suddenly stops accepting submissions while visitors keep opening it. The operator wants to see that change before the next meeting, so a process stays ready to receive successive events and write them to ClickHouse. That’s streaming ingestion, and it can still group several records into one write. The question is how long the operator can afford to wait while those records accumulate.",
      "Bạn hình dung biểu mẫu đột nhiên không nhận bài gửi dù khách vẫn mở liên tục. Nhân viên muốn phát hiện chuyện ấy trước cuộc họp tiếp theo, nên một tiến trình luôn sẵn sàng nhận sự kiện rồi ghi vào ClickHouse. Đó là nạp theo luồng (streaming ingestion), vẫn có thể gom nhiều bản ghi vào một lần ghi. Câu hỏi là nhân viên có thể chờ bao lâu trong lúc hệ thống gom dữ liệu."),
    p("If the operator will only change staffing at the next hourly meeting, a batch every five minutes may be enough. If a sudden spike means an overloaded form needs immediate attention, measure how much earlier the team could respond with a stream. Include the time to detect and act on the spike, because a fast import alone may save very little.",
      "Nếu nhân viên chỉ đổi ca ở cuộc họp mỗi giờ, một đợt nạp năm phút một lần có thể đủ. Nếu lượt tăng đột ngột báo biểu mẫu quá tải cần xử lý ngay, bạn đo xem luồng giúp đội phản ứng sớm hơn bao lâu. Bạn tính cả thời gian phát hiện và xử lý đợt tăng vì riêng nhập nhanh có thể tiết kiệm rất ít."),
    h("Who moves the events?",
      "Ai chuyển sự kiện?"),
    p("Suppose two changes to booking 1 arrive at different times. If the producer consistently routes that booking key to the same partition, the consumer can read them in the order Kafka recorded them. Each partition is an ordered part of a topic, and the offset marks a position in that part so the consumer knows where to resume after a restart.",
      "Giả sử hai thay đổi của lượt đặt 1 tới vào hai thời điểm khác nhau. Nếu bên phát luôn đưa mã đó vào cùng phân vùng, bên nhận có thể đọc theo thứ tự Kafka đã ghi. Mỗi phân vùng (partition) là một phần có thứ tự của topic, còn offset đánh dấu vị trí trong phần ấy để bên nhận biết đọc tiếp từ đâu sau khi khởi động lại."),
    soDo("A[Kafka partitions] --> B[Consumer reads a batch] --> C[ClickHouse stores events] --> D[Consumer saves progress]",
      "A[Phân vùng Kafka] --> B[Bên nhận đọc một đợt] --> C[ClickHouse lưu sự kiện] --> D[Bên nhận lưu tiến độ]"),
    p("One option is the ClickHouse Kafka table engine, which lets ClickHouse consume a topic. A materialized view can then run a transformation on incoming blocks and write the result into a storage table. The receiving table and the table used for queries have different jobs, so point the dashboard at the stored data.",
      "Một lựa chọn là bộ máy bảng Kafka của ClickHouse, cho phép ClickHouse nhận dữ liệu từ topic. Khung nhìn vật hoá (materialized view) sau đó có thể biến đổi khối mới tới rồi ghi kết quả vào bảng lưu. Bảng nhận và bảng dùng để truy vấn có việc khác nhau, nên bạn trỏ bảng điều khiển tới dữ liệu đã lưu."),
    p("ClickPipes offers a managed ingestion route in ClickHouse Cloud. A team that wants to run its own service can instead write a consumer that validates each message, groups records and sends inserts to ClickHouse. That choice gives the team control over rejection rules along with responsibility for retries, monitoring and upgrades.",
      "ClickPipes cung cấp cách nạp có quản lý trong ClickHouse Cloud. Đội muốn tự chạy dịch vụ có thể viết bên nhận kiểm từng thông điệp, gom bản ghi rồi gửi lệnh chèn tới ClickHouse. Lựa chọn ấy cho đội quyền điều khiển quy tắc loại bản ghi cùng trách nhiệm thử lại, giám sát và nâng cấp."),
    p("What if the only source is PostgreSQL and the only destination is ClickHouse? ClickPipes can capture changes directly from PostgreSQL for ClickHouse Cloud, while PeerDB offers a route for teams running their own infrastructure. Kafka earns its place when several systems need to read the same changes independently, such as a warehouse and a separate service that sends notifications.",
      "Nếu nguồn duy nhất là PostgreSQL và đích duy nhất là ClickHouse thì sao? ClickPipes có thể thu thay đổi trực tiếp từ PostgreSQL cho ClickHouse Cloud, còn PeerDB là lựa chọn cho đội tự vận hành. Kafka đáng dựng khi nhiều hệ thống cần đọc cùng luồng thay đổi một cách độc lập, chẳng hạn kho dữ liệu và dịch vụ gửi thông báo riêng."),
    p("These integrations are for reading only and were not run here. To see why the counter jumped, we’ll write directly to a local database and deliberately repeat a delivery. That isolates the effect of a retry without involving a broker.",
      "Các cách tích hợp trên thuộc phần đọc hiểu, chưa chạy. Để tìm hiểu vì sao bộ đếm nhảy vọt, ta ghi thẳng vào cơ sở dữ liệu cục bộ rồi cố ý giao lại một lần. Nhờ vậy ta thấy riêng tác động của việc thử lại mà khỏi cần máy chủ truyền tin."),
    h("Why did the counter jump?",
      "Vì sao bộ đếm nhảy vọt?"),
    p("Run the example in the directory containing " + lab[0] + ".",
      "Bạn chạy ví dụ trong thư mục chứa " + lab[1] + "."),
    p("The local command runs several statements in one session. The table starts with three numeric identifiers, followed by the action name and two clocks so we can tell when it happened and when it arrived. MergeTree writes sorted parts that can merge later, and ordering by event identifier and receipt time keeps repeated deliveries near one another without enforcing uniqueness.",
      "Lệnh cục bộ chạy nhiều câu trong cùng phiên. Bảng bắt đầu bằng ba mã dạng số, tiếp theo là tên thao tác và hai mốc giờ để biết lúc xảy ra và lúc tới. MergeTree ghi các phần đã sắp xếp rồi có thể gộp về sau. Sắp theo mã sự kiện và giờ nhận giúp các lần giao lại nằm gần nhau mà vẫn cho phép trùng mã."),
    chay(`clickhouse local --multiquery <<'SQL'
CREATE TABLE inbox (
  event_id UInt64, user_id UInt32, lab_id UInt32,
  event_name String, event_at DateTime, received_at DateTime
) ENGINE = MergeTree ORDER BY (event_id, received_at);
INSERT INTO inbox SELECT * FROM file('events.csv', CSVWithNames);
INSERT INTO inbox SELECT * FROM inbox WHERE event_id <= 10;
SELECT count() AS deliveries, uniqExact(event_id) AS actions
FROM inbox FORMAT CSVWithNames;
SQL`,
      `"deliveries","actions"
20010,20000`, 'bash'),
    p("The first insert reads the CSV with its header, and the second copies the first ten identifiers back into the table to simulate a retry. The query counts all 20,010 deliveries, then uses an exact distinct count to recover the 20,000 actions. The final format clause prints the column names so you can tell which count the dashboard should use.",
      "Lần chèn đầu đọc CSV có tiêu đề, còn lần thứ hai chép lại các dòng mang mười mã đầu để giả lập thử lại. Truy vấn đếm đủ 20.010 lần giao rồi đếm chính xác số mã riêng biệt để tìm lại 20.000 thao tác. Phần định dạng cuối in tên cột để bạn biết bảng điều khiển nên dùng số nào."),
    p("A consumer may write a block successfully and then crash before recording its progress. On restart, it can receive the same block again. Saving progress before the write would introduce the opposite problem, because a crash could cause the consumer to skip records it never stored.",
      "Bên nhận có thể ghi khối thành công rồi gặp sự cố trước khi ghi tiến độ. Khi khởi động lại, nó có thể nhận cùng khối lần nữa. Lưu tiến độ trước lúc ghi sẽ gây vấn đề ngược lại vì sự cố có thể khiến bên nhận bỏ qua bản ghi chưa từng lưu."),
    loi("A team assumes the table’s sort key guarantees uniqueness because it resembles a primary key in a transactional database. A retry then inflates every count that reads the raw rows. Define the event identity explicitly and test a replay against the published metric.",
      "Một đội tưởng khoá sắp xếp bảo đảm duy nhất vì trông giống khoá chính trong cơ sở dữ liệu giao dịch. Lần thử lại khiến mọi phép đếm đọc dòng thô tăng lên. Bạn định nghĩa rõ mã nhận diện sự kiện rồi thử phát lại trên chỉ số công bố."),
    h("What order can the report rely on?",
      "Báo cáo dựa được vào thứ tự nào?"),
    p("Within a partition, the broker’s sequence tells you the order of records in that log. Across partitions there is no single offset that orders all events. Even within one partition, the order of arrival can differ from the order in which people acted on their devices.",
      "Trong một phân vùng, chuỗi của máy chủ truyền tin cho biết thứ tự bản ghi trong nhật ký đó. Giữa các phân vùng không có offset chung để sắp hết sự kiện. Ngay trong một vùng, thứ tự tới có thể khác thứ tự người dùng thao tác trên thiết bị."),
    chay(`python sql.py <<'SQL'
SELECT event_id, event_at, received_at
FROM read_csv('events.csv')
WHERE received_at > event_at + INTERVAL 5 MINUTE
ORDER BY event_at, event_id LIMIT 3;
SQL`,
      `event_id,event_at,received_at
16008,2026-09-01 00:07:12,2026-09-01 05:05:13
19442,2026-09-01 06:58:59,2026-09-01 10:42:00
17476,2026-09-01 08:40:39,2026-09-01 11:55:40`, 'bash'),
    p("The query orders delayed records by action time and uses the identifier to break ties. The first action took place shortly after midnight and arrived after five in the morning. A report that closes the midnight hour at one o’clock would miss it unless the team allows later corrections.",
      "Truy vấn sắp bản ghi muộn theo giờ thao tác và dùng mã để phân định lúc bằng nhau. Thao tác đầu diễn ra ngay sau nửa đêm nhưng tới sau năm giờ sáng. Báo cáo chốt giờ đầu ngày lúc một giờ sẽ bỏ sót nếu đội không cho phép sửa sau."),
    h("What should the operator see during a delay?",
      "Nhân viên nên thấy gì khi có độ trễ?"),
    p("Suppose the dashboard shows no new openings for ten minutes. That could mean the form has stopped attracting visitors, or it could mean the consumer has stopped reading. Show the time of the last successful write alongside the action count, and compare the consumer’s saved position with the end of each partition.",
      "Giả sử bảng điều khiển không hiện lượt mở mới trong mười phút. Có thể biểu mẫu không còn thu hút khách hoặc bên nhận đã ngừng đọc. Bạn hiện giờ ghi thành công gần nhất cạnh số thao tác rồi so vị trí đã lưu của bên nhận với cuối từng phân vùng."),
    p("The gap between those positions is called consumer lag. A growing gap tells you the reader is losing ground, but the number of waiting records alone cannot tell you how many minutes the report is behind. A busy hour can generate the same backlog in seconds that a quiet hour generates over several minutes.",
      "Khoảng cách giữa các vị trí ấy gọi là độ trễ bên nhận (consumer lag). Khoảng cách tăng cho biết bên đọc ngày càng tụt lại nhưng riêng số bản ghi chờ không cho biết báo cáo chậm bao nhiêu phút. Giờ cao điểm có thể tạo trong vài giây lượng tồn mà giờ vắng mất nhiều phút mới tạo ra."),
    p("Keep the original question in view when you choose the counter. The operator asked about people, so after removing duplicate deliveries you still need to count distinct users who opened the form in the chosen interval. One visitor opening a form three times represents three actions and one person.",
      "Bạn nhớ câu hỏi ban đầu khi chọn bộ đếm. Nhân viên hỏi về người, nên sau khi bỏ lần giao trùng bạn vẫn cần đếm người dùng riêng biệt đã mở biểu mẫu trong khoảng đã chọn. Một khách mở biểu mẫu ba lần tạo ba thao tác và vẫn chỉ là một người."),
  ],
  may: true, phut: 30,
  viec: [
    ["Repeat the ten deliveries and compare raw and distinct counts by action name. Use ClickHouse local if available, or run the equivalent DuckDB query with the light setup.",
      "Lặp mười lần giao rồi so số đếm thô và số phân biệt theo tên thao tác. Bạn dùng ClickHouse local nếu có hoặc chạy truy vấn DuckDB tương đương với mức nhẹ."],
    ["Group actions by the hour in which they happened. Count those received at or after the end of that hour and list the three hours with the most late arrivals.",
      "Gom thao tác theo giờ xảy ra. Đếm lượt nhận đúng hoặc sau lúc kết thúc giờ đó rồi liệt kê ba giờ có nhiều lượt tới muộn nhất."],
  ],
  giai: [
    chay(`clickhouse local --multiquery <<'SQL'
CREATE TABLE inbox (
  event_id UInt64, user_id UInt32, lab_id UInt32,
  event_name String, event_at DateTime, received_at DateTime
) ENGINE = MergeTree ORDER BY (event_id, received_at);
INSERT INTO inbox SELECT * FROM file('events.csv', CSVWithNames);
INSERT INTO inbox SELECT * FROM inbox WHERE event_id <= 10;
SELECT event_name, count() AS deliveries, uniqExact(event_id) AS actions
FROM inbox GROUP BY event_name ORDER BY event_name FORMAT CSVWithNames;
SQL`,
      `"event_name","deliveries","actions"
"open_form",4967,4963
"submit_booking",2954,2953
"view_lab",12089,12084`, 'bash'),
    p("The grouped query shows four extra form openings, one extra submission and five extra views. A distinct count corrects this particular report because every retry preserves its identifier and name.",
      "Truy vấn gom nhóm cho thấy dư bốn lần mở biểu mẫu, một lần gửi và năm lượt xem. Phép đếm phân biệt sửa được báo cáo này vì mọi lần thử lại đều giữ mã và tên."),
    chay(`python sql.py <<'SQL'
WITH inbox AS (
  SELECT * FROM read_csv('events.csv')
  UNION ALL
  SELECT * FROM read_csv('events.csv') WHERE event_id <= 10
)
SELECT event_name, count(*) AS deliveries, count(DISTINCT event_id) AS actions
FROM inbox GROUP BY event_name ORDER BY event_name;
SQL`,
      `event_name,deliveries,actions
open_form,4967,4963
submit_booking,2954,2953
view_lab,12089,12084`, 'bash'),
    p("The light version appends the same ten events in a temporary query and uses the SQL distinct count. It produces the same numbers with different CSV quoting, so compare the values rather than the punctuation.",
      "Bản nhẹ nối thêm cùng mười sự kiện trong truy vấn tạm rồi dùng phép đếm phân biệt của SQL. Nó cho cùng số với cách đặt ngoặc CSV khác, nên bạn so giá trị thay vì dấu câu."),
    chay(`python sql.py <<'SQL'
WITH e AS (
  SELECT *, date_trunc('hour', event_at) AS hour_start FROM read_csv('events.csv')
)
SELECT hour_start, count(*) AS actions,
       count(*) FILTER (WHERE received_at >= hour_start + INTERVAL 1 HOUR) AS after_close
FROM e GROUP BY hour_start ORDER BY after_close DESC, hour_start LIMIT 3;
SQL`,
      `hour_start,actions,after_close
2026-10-08 10:00:00,16,4
2026-09-05 10:00:00,13,3
2026-09-10 21:00:00,9,3`, 'bash'),
    p("The first step rounds action time down to the hour. The filter then compares receipt with the next hour boundary, so even a short delay can cross it. On 8 October at 10:00, four of sixteen actions arrived too late for a report frozen at eleven.",
      "Bước đầu làm tròn giờ thao tác xuống đầu giờ. Bộ lọc sau đó so giờ nhận với đầu giờ kế tiếp, nên trễ ngắn cũng có thể vượt mốc. Trong giờ 10 ngày 8 tháng 10, bốn trong mười sáu thao tác tới quá muộn cho báo cáo chốt lúc mười một giờ."),
  ],
  tuKiem: [
    [["Is an offset unique across a topic?",
      "Offset có duy nhất trong cả topic không?"],
     ["Each partition has its own sequence. You need the topic and partition as well as the offset to identify a record.",
      "Mỗi phân vùng có chuỗi riêng. Bạn cần cả topic, phân vùng và offset để nhận diện bản ghi."]],
    [["Why can a successful insert be repeated?",
      "Vì sao lần chèn thành công vẫn có thể lặp?"],
     ["The consumer can crash before saving its progress. A restart then reads the same records again.",
      "Bên nhận có thể gặp sự cố trước khi lưu tiến độ. Khởi động lại khi đó đọc cùng bản ghi lần nữa."]],
    [["Does sorting by event identifier remove duplicates?",
      "Sắp theo mã sự kiện có xoá trùng không?"],
     ["The order key controls storage order in this table. Duplicate deliveries remain available to the query.",
      "Khoá thứ tự điều khiển cách xếp trong bảng này. Các lần giao trùng vẫn còn để truy vấn."]],
    [["Why can an hour change after it ends?",
      "Vì sao số của một giờ đổi sau khi giờ đó kết thúc?"],
     ["Some actions reach the collector later. A report grouped by action time can add them to an earlier hour.",
      "Một số thao tác tới bộ thu muộn. Báo cáo gom theo giờ thao tác có thể thêm chúng vào giờ trước."]],
  ],
  phongVan: [
    [["How would you choose between a stream and five-minute batches?",
      "Bạn chọn giữa luồng và đợt năm phút thế nào?"],
     ["“I’d ask what someone can do with the earlier answer. If the decision happens hourly, I’d start with batches and measure the actual delay.”",
      "“Em hỏi người dùng làm được gì với câu trả lời sớm hơn. Nếu quyết định mỗi giờ, em bắt đầu với nạp theo đợt rồi đo độ trễ thật.”"]],
    [["How do you handle duplicate deliveries?",
      "Bạn xử lý giao trùng thế nào?"],
     ["“I’d give each action a stable key and make the destination safe to replay. Then I’d simulate a crash after the write and compare the published count with a clean run.”",
      "“Em cấp khoá ổn định cho từng thao tác rồi thiết kế đích để phát lại an toàn. Sau đó em giả lập sự cố sau khi ghi rồi so số đã công bố với lần chạy sạch.”"]],
  ],
  tiep: link("data-engineering", "dataeng-3-5-api-file", "3.5 — APIs, files and third-party sources", "3.5 — API, file và nguồn bên thứ ba"),
  lien: [
    link("kafka", "kafka-3-3-commit-offset", "Committing offsets", "Commit offset"),
    link("data-engineering", "dataeng-2-4-su-kien", "2.4 — Event data and tracking plans", "2.4 — Dữ liệu sự kiện và kế hoạch tracking"),
  ],
});
