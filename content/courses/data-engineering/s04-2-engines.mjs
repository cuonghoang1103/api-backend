import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["Two numbers on the LabFlow dashboard suddenly double. A delayed import has brought back old booking statuses, and a retry has sent the same activity batch twice. You’ll work out why the two errors need different fixes, then build a table that keeps the latest booking and another that serves hourly counts.","Hai con số trên bảng điều khiển LabFlow bỗng tăng gấp đôi. Một đợt nhập muộn mang trạng thái đặt phòng cũ trở lại, còn lần thử lại gửi cùng lô hoạt động hai lần. Bạn sẽ tìm cách xử lý từng lỗi, dựng bảng giữ bản đặt phòng mới nhất và bảng phục vụ số đếm theo giờ."],
  noiDung: [
    h("Which row should survive?",
      "Hàng nào cần giữ?"),
    p("A booking changes as people act on it. When a student completes a session, the application can update the original row, but the warehouse may receive a second record carrying the same booking identifier and a higher revision number. That number has to come from the source in a way that preserves the order of changes for each booking.",
      "Một lượt đặt phòng thay đổi theo thao tác của người dùng. Khi sinh viên hoàn tất buổi học, ứng dụng có thể cập nhật hàng ban đầu, còn kho nhận thêm bản ghi cùng mã đặt phòng với số phiên bản cao hơn. Nguồn phải cấp số ấy sao cho giữ được thứ tự thay đổi của từng lượt đặt."),
    p("ClickHouse offers a variant of MergeTree called ReplacingMergeTree. It considers rows with the same full sorting key to be versions of one record and, when given a version column, keeps the greatest version among rows being merged. The booking identifier belongs in the key, while the changing status and revision belong outside it.",
      "ClickHouse có biến thể MergeTree tên ReplacingMergeTree. Máy coi các hàng trùng toàn bộ khoá sắp xếp là những phiên bản của cùng bản ghi và khi có cột phiên bản, máy giữ bản có số lớn nhất trong các hàng đang gộp. Mã đặt phòng nằm trong khoá, trạng thái và số phiên bản thay đổi nằm bên ngoài."),
    p("The background worker chooses which parts to merge and when. Even after several merges another copy can survive in a different part, so a report that needs current values can request reconciliation at read time with <code>FINAL</code>. That costs extra work, particularly for broad scans, and does not rewrite the stored table.",
      "Tiến trình nền chọn part cần gộp và thời điểm gộp. Qua vài lần gộp vẫn có thể còn bản khác trong part riêng, nên báo cáo cần trạng thái hiện tại có thể yêu cầu đối chiếu ngay khi đọc bằng <code>FINAL</code>. Việc này tốn thêm công sức, nhất là khi quét rộng, và không ghi lại bảng trên đĩa."),
    soDo(`A[Revision two] --> C[Same booking key]
  B[Late revision one] --> C
  C --> D[Keep highest revision]`,
      `A[Bản hai] --> C[Cùng mã đặt phòng]
  B[Bản một đến muộn] --> C
  C --> D[Giữ bản cao nhất]`),
    h("Recreate the late import",
      "Dựng lại lần nhập muộn"),
    p(
      "Run each SQL block separately with <code>clickhouse local --multiquery</code> and a fresh process in the directory holding " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". The first test uses the current bookings as revision two. For completed sessions alone, it invents an earlier pending version so we can see whether arrival order wins.",
      "Chạy riêng từng khối SQL bằng <code>clickhouse local --multiquery</code> trong tiến trình mới ở thư mục chứa " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Phép thử đầu lấy lượt đặt hiện tại làm bản hai. Riêng lượt đã hoàn tất, ta tạo bản một đang chờ để xem thứ tự đến có quyết định kết quả không."),
    chay(`CREATE TABLE revisions
(booking_id UInt32, status String, rev UInt32)
ENGINE = ReplacingMergeTree(rev) ORDER BY booking_id
SETTINGS max_bytes_to_merge_at_max_space_in_pool=1;

INSERT INTO revisions SELECT booking_id, status, 2
FROM file('bookings.csv', CSVWithNames);
INSERT INTO revisions SELECT booking_id, 'pending', 1
FROM (SELECT booking_id FROM file('bookings.csv', CSVWithNames)
      WHERE status='completed');

SELECT count(), countIf(status='pending') FROM revisions;
SELECT count(), countIf(status='pending') FROM revisions FINAL;
OPTIMIZE TABLE revisions FINAL;
SELECT count(), countIf(status='pending') FROM revisions;`,
      `8644	3789
5000	145
5000	145`, "sql"),
    p("Read the table definition as a decision about identity. The booking number tells ClickHouse which rows compete, and <code>rev</code> tells it which one wins. We set the background merge size limit to one byte so the two inserts stay apart long enough to compare them. The first loads every current status, while the second takes just the completed booking numbers and gives them an earlier pending version.",
      "Nhìn vào định nghĩa bảng, bạn sẽ thấy ClickHouse dựa vào đâu để nhận ra cùng một lượt đặt. Mã đặt phòng cho máy biết những hàng nào cần so với nhau, còn <code>rev</code> quyết định bản nào thắng. Ta giới hạn kích thước gộp nền ở một byte để hai lô còn tách riêng khi kiểm. Lệnh chèn đầu nạp mọi trạng thái hiện tại, lệnh sau chỉ lấy mã lượt đã hoàn tất rồi gán cho mỗi mã một bản cũ đang chờ."),
    p("The plain count sees 8,644 rows, including 3,789 pending ones. The second count applies the replacement rule as it reads, recovering 5,000 bookings and 145 still pending. The forced merge then rewrites the parts, so a plain count gives the same answer on this small table.",
      "Phép đếm thường thấy 8.644 hàng, trong đó 3.789 hàng đang chờ. Lần hai áp dụng quy tắc chọn bản khi đọc, lấy lại 5.000 lượt đặt và 145 lượt còn chờ. Lệnh ép gộp sau đó ghi lại các part nên phép đếm thường cho cùng đáp án trên bảng nhỏ này."),
    p("In production, forcing a full merge every hour can consume the bandwidth needed for new inserts. I would first check whether the report can restrict its scan to a useful range of stable keys. I would also keep every revision of a booking in the same partition, because background merges stay within partition boundaries.",
      "Trong hệ thống thật, ép gộp toàn bộ mỗi giờ có thể chiếm băng thông cần cho các lượt chèn mới. Trước tiên tôi kiểm xem báo cáo có thể thu hẹp vùng quét theo dải khoá ổn định không. Tôi cũng giữ các phiên bản của một lượt đặt trong cùng phân vùng vì gộp nền chỉ diễn ra trong từng phân vùng."),
    loi("Someone adds status to the sorting key so pending searches will be faster. Now the pending row and the completed row have different keys, so even a forced merge leaves both behind. A report can count one booking in two categories with no error message.",
      "Có người thêm trạng thái vào khoá sắp xếp để tìm lượt đang chờ nhanh hơn. Giờ hàng đang chờ và hàng hoàn tất có hai khoá khác nhau nên ép gộp vẫn giữ cả hai. Báo cáo có thể đếm một lượt ở hai nhóm mà chẳng báo lỗi."),
    p("Suppose the warehouse receives a cancellation after the finance team closes the month. Keeping only the latest version answers what the application shows today, but it loses the evidence needed to explain the earlier report. Save the original change history separately if the business needs to reconstruct what was known at a particular cutoff.",
      "Giả sử kho nhận tin huỷ sau khi đội tài chính chốt tháng. Chỉ giữ bản mới nhất giúp trả lời hôm nay ứng dụng hiển thị gì, nhưng mất bằng chứng giải thích báo cáo trước đó. Nếu nghiệp vụ cần dựng lại những gì đã biết tại mốc chốt, hãy giữ riêng lịch sử thay đổi ban đầu."),
    p("What if a booking disappears from the next export? LabFlow might have deleted it, or the importer might have missed a page. With the change feed from lesson 3.3, the source can send a higher revision carrying <code>is_deleted = 1</code>. In <code>ReplacingMergeTree(version, is_deleted)</code>, a read with <code>FINAL</code> hides that booking when the deletion wins, so an older delivery cannot silently bring it back.",
      "Nếu lần xuất tiếp theo thiếu một lượt đặt thì sao? Có thể LabFlow đã xoá lượt ấy, cũng có thể chương trình nhập bỏ sót một trang. Với luồng thay đổi ở bài 3.3, nguồn có thể gửi phiên bản cao hơn kèm <code>is_deleted = 1</code>. Khi dùng <code>ReplacingMergeTree(version, is_deleted)</code>, lượt đọc có <code>FINAL</code> sẽ ẩn lượt đặt nếu bản xoá thắng, nên lô cũ đến sau không làm nó hiện trở lại."),
    h("Do the counting once per incoming block",
      "Đếm một lần cho mỗi khối mới vào"),
    p("The activity chart asks a different question. It counts every event in each room and hour, and the same hour can appear in several incoming blocks. A materialized view here acts as an insert trigger that runs a query on each new block and writes its result to a destination table.",
      "Biểu đồ hoạt động hỏi chuyện khác. Nó đếm mọi sự kiện theo phòng và giờ, mà cùng một giờ có thể xuất hiện ở nhiều khối mới vào. Khung nhìn vật hoá (materialized view) ở đây hoạt động như bộ kích hoạt khi chèn, chạy truy vấn trên từng khối mới rồi ghi kết quả vào bảng đích."),
    p("Why save a count in a special format when an integer would do? ClickHouse lets us use the same pattern for calculations that need more information, such as an average. If one block covers three sessions and another covers two, averaging their two averages gives the smaller block too much weight. An aggregate state keeps what the calculation needs to continue, and AggregatingMergeTree can combine states for equal keys as parts merge.",
      "Vì sao phải lưu số đếm theo kiểu riêng khi một số nguyên đã đủ? ClickHouse cho ta dùng cùng cách làm với những phép tính cần nhiều thông tin hơn, chẳng hạn tính trung bình. Nếu một khối có ba buổi và khối kia có hai, lấy trung bình của hai số trung bình sẽ khiến khối nhỏ có trọng số quá lớn. Trạng thái tổng hợp (aggregate state) giữ thông tin cần để tính tiếp, còn AggregatingMergeTree có thể ghép trạng thái cùng khoá khi gộp part."),
    chay(`CREATE TABLE traffic (event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree
ORDER BY (lab_id, event_at, event_id);

CREATE TABLE hourly
(hour DateTime('UTC'), lab_id UInt16, hits AggregateFunction(count))
ENGINE = AggregatingMergeTree ORDER BY (hour, lab_id);

CREATE MATERIALIZED VIEW tally TO hourly AS
SELECT toStartOfHour(event_at) AS hour, lab_id, countState() AS hits
FROM traffic GROUP BY hour, lab_id;

INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames) WHERE event_id <= 10000;
INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames) WHERE event_id > 10000;

SELECT hour, lab_id, countMerge(hits) AS n
FROM hourly GROUP BY hour, lab_id ORDER BY n DESC, hour, lab_id LIMIT 3;
SELECT sum(n) FROM
(SELECT countMerge(hits) AS n FROM hourly GROUP BY hour, lab_id);`,
      `2026-09-18 10:00:00	6	5
2026-09-28 21:00:00	8	5
2026-10-09 13:00:00	4	5
20000`, "sql"),
    p("The first definition stores raw events in UTC. The second gives each hour and room a count state, then the view rounds event time down to the hour and builds that state with <code>countState</code>. Creating the view before the two inserts means both halves of the file flow through it.",
      "Định nghĩa đầu lưu sự kiện gốc theo UTC. Định nghĩa thứ hai cấp trạng thái đếm cho từng giờ và phòng, rồi view làm tròn thời điểm xảy ra xuống đầu giờ và tạo trạng thái bằng <code>countState</code>. Tạo view trước hai lần chèn giúp cả hai nửa tệp đều đi qua đó."),
    p("A useful check is to ask what the view can see. If the first block contains three events for one room and the next block contains two more, the second invocation starts from those two. The two partial results become five only when the destination combines their states, either during a merge or during the read.",
      "Một cách kiểm hữu ích là hỏi view nhìn thấy gì. Nếu khối đầu có ba sự kiện của một phòng và khối sau có thêm hai, lần gọi thứ hai bắt đầu từ hai sự kiện ấy. Hai kết quả riêng chỉ thành năm khi bảng đích kết hợp trạng thái lúc gộp hoặc lúc đọc."),
    p("The reader groups by the same pair and uses <code>countMerge</code> to combine all surviving states, even when background work is unfinished. Sorting by count and then by time and room makes ties reproducible. The final query adds every hourly count and gives the same 20,000 as the source file.",
      "Lượt đọc nhóm theo cùng cặp khoá rồi dùng <code>countMerge</code> kết hợp mọi trạng thái còn lại ngay cả khi gộp nền chưa xong. Xếp theo số đếm rồi theo giờ và phòng giúp thứ tự khi bằng nhau lặp lại được. Truy vấn cuối cộng mọi số đếm theo giờ và được đúng 20.000 như tệp nguồn."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Keep the hourly table and view. Just before the first hourly query, insert all the events again to simulate a retry after a lost acknowledgement.","Giữ bảng theo giờ và view. Ngay trước truy vấn giờ đầu tiên, chèn lại toàn bộ sự kiện để mô phỏng thử lại sau khi mất xác nhận."],
    ["Compare the top three groups and the grand total with the first run. Explain whether merging the source could fix the destination.","So ba nhóm đầu và tổng toàn bộ với lần đầu. Giải thích liệu gộp bảng nguồn có sửa được bảng đích không."],
    ["Design a recovery that works if the duplicate batch was already published to a dashboard. Identify the evidence you need before replacing any totals.","Thiết kế cách phục hồi khi lô trùng đã xuất hiện trên bảng điều khiển. Nêu bằng chứng cần có trước khi thay số liệu."],
  ],
  giai: [
    p("Insert the following SQL and keep both reads from the original example. Each room and hour now receives the same contribution twice.",
      "Chèn SQL dưới đây rồi giữ cả hai lượt đọc của ví dụ ban đầu. Giờ mỗi phòng và giờ nhận cùng phần đóng góp hai lần."),
    chay(`INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames);`,
      `2026-09-18 10:00:00	6	10
2026-09-28 21:00:00	8	10
2026-10-09 13:00:00	4	10
40000`, "sql"),
    p("The busiest groups rise from five to ten and the total reaches 40,000. The view has no reason to reject the repeated events because the aggregation only sees the incoming block. Even replacing rows in the source later would leave the target counts untouched.",
      "Các nhóm bận nhất tăng từ năm lên mười và tổng đạt 40.000. View chẳng có lý do loại sự kiện lặp vì phép tổng hợp chỉ thấy khối mới vào. Kể cả chọn lại bản ghi ở nguồn sau đó thì số đếm đích vẫn giữ nguyên."),
    p("Would every retry double the total? Replicated tables normally recognise a repeated insert block within their deduplication window. Ordinary MergeTree starts with <code>non_replicated_deduplication_window = 0</code>, so our example accepts the replay. For a retry of the same logical batch, set a positive window and reuse its <code>insert_deduplication_token</code> while the token is still remembered.",
      "Có phải lần thử lại nào cũng làm tổng tăng gấp đôi? Các bảng Replicated* mặc định nhận ra khối chèn lặp khi nó còn nằm trong cửa sổ khử trùng. MergeTree thường có <code>non_replicated_deduplication_window = 0</code> nên ví dụ này nhận cả lô gửi lại. Để thử lại cùng một lô, bạn đặt cửa sổ lớn hơn không rồi dùng lại <code>insert_deduplication_token</code> của lô ấy khi máy còn nhớ mã."),
    p("In a separate lab test, a window of 100 and the same token on both attempts kept the row counts unchanged in both the source and the view’s destination. Give the next delivery a fresh token, or the database may discard perfectly good events as a retry.",
      "Trong phép thử riêng, khi đặt cửa sổ 100 và dùng cùng mã cho hai lần gửi, số hàng ở bảng nguồn lẫn bảng đích của view đều giữ nguyên. Lô tiếp theo cần mã mới, nếu không máy có thể bỏ cả những sự kiện hợp lệ vì tưởng là lần thử lại."),
    p("I would identify the affected hours using the batch log, rebuild those hours from one verified event per identifier and compare the result with the distinct source count. Before switching readers, I would account for events arriving during the rebuild so the correction does not lose fresh traffic.",
      "Tôi tìm các giờ bị ảnh hưởng từ nhật ký lô, dựng lại từ một sự kiện đã xác minh cho mỗi mã rồi so với số mã phân biệt ở nguồn. Trước khi chuyển lượt đọc, tôi tính cả sự kiện đến trong lúc dựng lại để bản sửa không làm mất hoạt động mới."),
  ],
  tuKiem: [
    [["Why keep the revision outside the sorting key?","Vì sao để phiên bản ngoài khoá sắp xếp?"],
      ["Different versions must share a key to compete for the same place. Including the revision would make each version a separate record.","Các phiên bản phải chung khoá mới được so với nhau. Đưa số phiên bản vào khoá sẽ biến từng bản thành bản ghi riêng."]],
    [["Does FINAL wait for a background merge?","FINAL có đợi gộp nền không?"],
      ["It resolves versions during the query. Another reader can still see the original rows because the query leaves the parts alone.","Nó chọn phiên bản trong lúc truy vấn. Lượt đọc khác vẫn có thể thấy các hàng cũ vì truy vấn không sửa part."]],
    [["Why group when reading the hourly table?","Vì sao đọc bảng theo giờ vẫn phải nhóm?"],
      ["Suppose the two halves of the file contribute three and two events to the same room and hour. Until the parts merge, the reader needs to group those two states together to get five.","Giả sử hai nửa tệp góp lần lượt ba và hai sự kiện cho cùng phòng trong cùng giờ. Khi các part chưa gộp, bên đọc phải nhóm hai trạng thái ấy lại mới ra năm."]],
    [["Will a new view include yesterday’s data?","View mới có tính dữ liệu hôm qua không?"],
      ["The view processes future inserts into its source. Existing rows need a separate historical load with a clear boundary to avoid counting new events twice.","View xử lý các lượt chèn sau khi tạo vào nguồn. Hàng có sẵn cần nạp bù riêng với ranh giới rõ ràng để tránh đếm sự kiện mới hai lần."]],
  ],
  phongVan: [
    [["How do you handle changes that arrive out of order?","Bạn xử lý thay đổi đến sai thứ tự thế nào?"],
      ["“I’d ask for a stable record key and a source revision that increases with each change. Then I can explain why a late pending message loses to a completed revision. If two different payloads claim the same revision, I’d investigate the source instead of relying on arrival order.”","“Em xin khoá bản ghi ổn định và số phiên bản tăng theo mỗi thay đổi ở nguồn. Khi ấy em giải thích được vì sao tin đang chờ đến muộn thua bản đã hoàn tất. Nếu hai nội dung khác nhau cùng nhận một phiên bản, em điều tra nguồn thay vì dựa vào thứ tự đến.”"]],
    [["Would you put a count view over a replacing table?","Bạn đặt view đếm trên bảng tự chọn bản mới nhất chứ?"],
      ["“Only if the metric counts incoming changes. For current bookings I’d need to account for the old status leaving its group, or rebuild from reconciled records. Otherwise each update adds another count and the dashboard drifts further away from the application.”","“Chỉ khi chỉ số đếm các thay đổi đi vào. Với lượt đặt hiện tại, em phải tính việc trạng thái cũ rời nhóm hoặc dựng lại từ bản ghi đã đối chiếu. Nếu không, mỗi lần cập nhật lại cộng một lượt khiến bảng điều khiển ngày càng lệch ứng dụng.”"]],
  ],
  tiep: link("data-engineering", "dataeng-4-3-toi-uu", "4.3 — Query optimisation", "4.3 — Tối ưu truy vấn"),
  lien: [
    link("data-engineering", "dataeng-3-3-cdc-debezium", "Change data capture", "Thu nhận thay đổi"),
    link("background-jobs", "job-2-1-retry", "Retries and backoff", "Thử lại và lùi dần"),
  ],
});
