import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The LabFlow import used to copy every booking each night. As the history grows, the job runs into the morning rush, so the team asks you to fetch only records that changed. You’ll design a restart point, reproduce a boundary where a naïve query loses a booking and test a retry that leaves the report unchanged.",
      "Tác vụ nhập của LabFlow từng chép mọi lượt đặt mỗi đêm. Lịch sử dài dần khiến tác vụ kéo tới giờ cao điểm sáng, nên đội nhờ bạn chỉ lấy bản ghi đã đổi. Bạn sẽ thiết kế điểm chạy tiếp, tái hiện ranh giới khiến truy vấn đơn giản mất lượt đặt rồi thử chạy lại mà báo cáo vẫn giữ nguyên."],
  noiDung: [
    h("What is the unit of a run?",
      "Mỗi lần chạy xử lý đơn vị nào?"),
    p("A batch is a bounded collection of records processed together. It might be a file for one day or the set of rows visible in one database snapshot. A scheduled job decides when to start, while the batch definition tells it what belongs in that run.",
      "Một đợt (batch) là tập bản ghi có giới hạn được xử lý cùng nhau. Đó có thể là tệp của một ngày hoặc tập dòng nhìn thấy trong một bản chụp cơ sở dữ liệu. Tác vụ định kỳ quyết định khi nào bắt đầu, còn định nghĩa đợt cho biết lần ấy gồm những gì."),
    p("A full extraction reads the entire chosen population every time. For a directory of twenty rooms this is often the easiest option because the loader can replace the previous copy after checking the new one. It can even detect a missing room by comparing the two complete sets of identifiers.",
      "Trích toàn bộ (full extraction) đọc hết tập đã chọn mỗi lần. Với danh sách hai mươi phòng, đây thường là lựa chọn dễ nhất vì bộ nạp có thể thay bản trước sau khi kiểm bản mới. Nó còn phát hiện được phòng biến mất bằng cách so hai tập mã đầy đủ."),
    p("An incremental extraction reads only changes since a saved position. That position is called a watermark here, and it records how far the loader has successfully processed the source. The source needs a reliable way to expose a change, such as a timestamp updated on every edit.",
      "Trích tăng dần (incremental extraction) chỉ đọc thay đổi kể từ vị trí đã lưu. Vị trí này gọi là mốc tiến độ (watermark), ghi bộ nạp đã xử lý thành công tới đâu trong nguồn. Nguồn cần cách đáng tin để thể hiện thay đổi, chẳng hạn mốc thời gian được cập nhật mỗi lần sửa."),
    p("Test whether the update timestamp alone can distinguish every record in " + lab[0] + ".",
      "Bạn kiểm xem riêng giờ cập nhật có phân biệt được từng bản ghi trong " + lab[1] + "."),
    chay(`python sql.py <<'SQL'
WITH b AS (SELECT * FROM read_csv('bookings.csv'))
SELECT count(*) AS rows, count(DISTINCT updated_at) AS timestamps,
       count(*) - count(DISTINCT updated_at) AS extra_at_same_time
FROM b;
SQL`,
      `rows,timestamps,extra_at_same_time
5000,4909,91`, 'bash'),
    p("The first count measures bookings, the second counts distinct update times and the subtraction measures extra rows sharing a timestamp. There are 91 such extra rows, so it matters what happens if a page ends in the middle of a group with the same time.",
      "Số đầu đo lượt đặt, số thứ hai đếm giờ cập nhật phân biệt, còn phép trừ đo số dòng dư dùng chung mốc. Có 91 dòng dư như vậy, nên chuyện gì xảy ra khi trang kết thúc giữa nhóm cùng thời điểm trở nên quan trọng."),
    chay(`python sql.py <<'SQL'
SELECT updated_at, count(*) AS n, min(booking_id) AS first_id, max(booking_id) AS last_id
FROM read_csv('bookings.csv') GROUP BY updated_at HAVING count(*) > 1
ORDER BY updated_at LIMIT 1;
SQL`,
      `updated_at,n,first_id,last_id
2026-09-02 22:48:00,2,1907,3340`, 'bash'),
    p("Grouping by the update time and filtering to groups with duplicates reveals the earliest tie. Suppose a page ends with booking 1907 at 22:48 on 2 September. A strict comparison with that timestamp would skip booking 3340 even though the loader has never seen it.",
      "Gom theo giờ cập nhật rồi lọc nhóm trùng cho thấy lần trùng sớm nhất. Giả sử trang kết thúc ở lượt 1907 lúc 22 giờ 48 ngày 2 tháng 9. Phép so lớn hơn hẳn mốc đó sẽ bỏ lượt 3340 dù bộ nạp chưa từng thấy nó."),
    h("Give the position a second component",
      "Thêm thành phần thứ hai cho vị trí"),
    p("Use the pair of update time and booking identifier as the position. The next query asks for pairs that sort after the last saved pair, comparing the identifier only when the times tie. Its ordering uses the same two fields so that the last returned row can become the next position.",
      "Bạn dùng cặp giờ cập nhật và mã đặt làm vị trí. Truy vấn tiếp theo lấy cặp đứng sau cặp đã lưu cuối, chỉ so mã khi giờ bằng nhau. Nó sắp theo đúng hai trường để dòng cuối trả về có thể trở thành vị trí tiếp theo."),
    chay(`python sql.py <<'SQL'
SELECT updated_at, booking_id
FROM read_csv('bookings.csv')
WHERE (updated_at, booking_id) > (TIMESTAMP '2026-09-02 22:48:00', 1907)
ORDER BY updated_at, booking_id LIMIT 3;
SQL`,
      `updated_at,booking_id
2026-09-02 22:48:00,3340
2026-09-02 23:02:00,1366
2026-09-02 23:25:00,1295`, 'bash'),
    p("Booking 3340 appears first, followed by two later updates. This solves ties within a stable snapshot, but a concurrent transaction can commit a record after the scan with an earlier timestamp. The next scan may then pass over it even with the second component.",
      "Lượt 3340 hiện đầu tiên, tiếp theo là hai lần cập nhật muộn hơn. Cách này xử lý được trùng giờ trong bản chụp ổn định, nhưng giao dịch đồng thời có thể xác nhận bản ghi sau lượt quét với giờ sớm hơn. Lượt quét kế tiếp khi đó có thể bỏ qua nó dù đã có thành phần thứ hai."),
    p("One practical mitigation is to reread a recent overlap and merge by key, choosing the window from observed delays. A longer overlap costs more and still cannot cover arbitrarily late commits. If you need every change, look for a source log that gives you an ordered record of committed transactions.",
      "Một cách giảm rủi ro là đọc lại đoạn gần đây có chồng lấn rồi gộp theo khoá, chọn độ dài dựa trên độ trễ quan sát được. Đoạn chồng dài hơn tốn thêm công và vẫn không bao phủ được giao dịch xác nhận muộn tuỳ ý. Nếu cần mọi thay đổi, bạn tìm nhật ký nguồn ghi giao dịch đã xác nhận theo thứ tự."),
    soDo("A[Read saved position] --> B[Extract bounded page] --> C[Apply and check] --> D[Save next position]",
      "A[Đọc vị trí đã lưu] --> B[Trích trang có giới hạn] --> C[Áp dụng và kiểm] --> D[Lưu vị trí tiếp]"),
    h("What if the job crashes?",
      "Nếu tác vụ gặp sự cố thì sao?"),
    p("Imagine the destination commits a page but the process crashes before saving its new position. The next run will fetch that page again. An idempotent operation is one you can repeat on the same input and still end up with the same state, so a retry becomes an ordinary part of recovery.",
      "Bạn hình dung đích xác nhận một trang nhưng tiến trình gặp sự cố trước khi lưu vị trí mới. Lần sau sẽ lấy lại trang đó. Thao tác chạy lại an toàn (idempotent) là thao tác lặp trên cùng đầu vào vẫn cho cùng trạng thái, nên thử lại trở thành phần bình thường của việc khôi phục."),
    p("When the position lives in the same database, save it in the transaction that applies the page. If it lives elsewhere, commit the data first and design for replay. Saving the position first can lose the entire page if the write subsequently fails.",
      "Khi vị trí nằm trong cùng cơ sở dữ liệu, bạn lưu nó trong giao dịch áp dụng trang. Nếu nó ở nơi khác, bạn xác nhận dữ liệu trước rồi thiết kế để phát lại được. Lưu vị trí trước có thể làm mất cả trang nếu ghi thất bại sau đó."),
    loi("A developer appends the page again because the source query returned the same records. The destination now contains two copies of every fee on that page. Replace matching keys within a transaction or use a supported upsert that updates existing rows and inserts new ones.",
      "Lập trình viên nối thêm trang lần nữa vì truy vấn nguồn trả cùng bản ghi. Đích giờ chứa hai bản sao của từng khoản phí trong trang. Bạn thay khoá khớp trong giao dịch hoặc dùng upsert được hỗ trợ để cập nhật dòng cũ và thêm dòng mới."),
    h("Which tool should own the state?",
      "Công cụ nào nên giữ trạng thái?"),
    p("A short Python job can make the page boundary and retry policy easy to inspect. A connector tool such as Airbyte can manage extraction for many sources, while a Python library such as dlt lets you define a load in code. For either choice, check how the specific connector handles cursors, key conflicts and deletions before relying on it.",
      "Tác vụ Python ngắn có thể giúp dễ xem ranh giới trang và chính sách thử lại. Công cụ kết nối như Airbyte có thể quản lý việc trích từ nhiều nguồn, còn thư viện Python như dlt cho bạn định nghĩa cách nạp bằng mã. Với cả hai lựa chọn, bạn kiểm cách bộ kết nối cụ thể xử lý vị trí đọc, xung đột khoá và việc xoá trước khi dựa vào nó."),
    p("Before scheduling the first run, decide how the initial copy hands over to incremental reads. If the job reads all bookings and only then asks for the current time, a change made during the copy can fall between those two operations. The first incremental run will start too late to see it.",
      "Trước khi lập lịch lần đầu, bạn quyết định cách bản chép ban đầu bàn giao cho lượt đọc tăng dần. Nếu tác vụ đọc hết lượt đặt rồi mới hỏi giờ hiện tại, thay đổi diễn ra trong lúc chép có thể lọt giữa hai thao tác. Lần tăng dần đầu sẽ bắt đầu quá muộn để thấy thay đổi ấy."),
    p("For a source with reliable update times, capture a starting boundary before the copy and allow the first incremental run to overlap it. Some records will be seen twice, which the merge must handle. Keep the source snapshot and the saved boundary together in the run record so you can explain which period the first report covers.",
      "Với nguồn có giờ cập nhật đáng tin, bạn lấy mốc bắt đầu trước khi chép rồi cho lượt tăng dần đầu đọc chồng qua mốc đó. Một số bản ghi sẽ được thấy hai lần và bước gộp phải xử lý được. Bạn giữ bản chụp nguồn cùng mốc đã lưu trong hồ sơ lần chạy để giải thích báo cáo đầu bao phủ khoảng nào."),
    p("A useful operational check is the age of the last successfully applied change. A job can start on schedule and still fall further behind on every run if pages arrive faster than they can be written. Compare the saved position with the latest source position and investigate a growing gap before the next morning rush.",
      "Một phép kiểm vận hành hữu ích là tuổi của thay đổi đã áp dụng thành công gần nhất. Tác vụ có thể bắt đầu đúng lịch mà mỗi lần vẫn tụt lại xa hơn nếu trang tới nhanh hơn khả năng ghi. Bạn so vị trí đã lưu với vị trí mới nhất ở nguồn rồi điều tra khoảng cách ngày càng lớn trước giờ cao điểm sáng hôm sau."),
  ],
  may: true, phut: 30,
  viec: [
    ["Split bookings at the start of October by update time. Treat the earlier rows as the destination and apply the later rows twice, replacing matching keys each time.",
      "Chia lượt đặt ở đầu tháng Mười theo giờ cập nhật. Bạn coi dòng trước mốc là dữ liệu đích rồi áp dụng dòng sau mốc hai lần, mỗi lần thay khoá khớp."],
    ["Simulate a hard delete by removing booking 1 from a complete source copy. Compare the two key sets and explain why a timestamp filter cannot discover this change.",
      "Giả lập xoá cứng bằng cách bỏ lượt 1 khỏi bản nguồn đầy đủ. Bạn so hai tập khoá rồi giải thích vì sao bộ lọc thời gian không phát hiện được thay đổi này."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
CREATE TEMP TABLE src AS FROM read_csv('bookings.csv');
CREATE TEMP TABLE dest AS SELECT * FROM src WHERE updated_at < TIMESTAMP '2026-10-01';
CREATE TEMP TABLE delta AS SELECT * FROM src WHERE updated_at >= TIMESTAMP '2026-10-01';
BEGIN;
DELETE FROM dest WHERE booking_id IN (SELECT booking_id FROM delta);
INSERT INTO dest SELECT * FROM delta;
COMMIT;
BEGIN;
DELETE FROM dest WHERE booking_id IN (SELECT booking_id FROM delta);
INSERT INTO dest SELECT * FROM delta;
COMMIT;
SELECT count(*) AS n, count(DISTINCT booking_id) AS ids,
       sum(fee_vnd) FILTER (WHERE status='completed') AS revenue
FROM dest;
SQL`,
      `n,ids,revenue
5000,5000,218010000`, 'bash'),
    p("The two ranges meet at midnight without overlapping. Each transaction removes destination rows whose identifiers are in the delta and then inserts that same delta. The second pass replaces its own work, leaving 5,000 unique bookings and the original completed total.",
      "Hai khoảng gặp nhau lúc nửa đêm mà không chồng nhau. Mỗi giao dịch xoá dòng đích có mã nằm trong phần thay đổi rồi chèn chính phần đó. Lượt hai thay kết quả của mình, để lại 5.000 lượt riêng biệt và tổng hoàn tất ban đầu."),
    p("This example assumes one source row per key and one writer. With several versions in a batch, choose the latest valid version per key first and prevent an older retry from overwriting a newer update. The timestamp alone may need a source sequence to distinguish those versions.",
      "Ví dụ này giả định mỗi khoá có một dòng nguồn và chỉ một bên ghi. Nếu đợt chứa nhiều phiên bản, bạn chọn bản hợp lệ mới nhất cho từng khoá trước rồi ngăn lần thử cũ ghi đè cập nhật mới. Riêng mốc thời gian có thể cần thêm số thứ tự từ nguồn để phân biệt các phiên bản."),
    chay(`python sql.py <<'SQL'
WITH target AS (SELECT booking_id FROM read_csv('bookings.csv')),
source_now AS (SELECT booking_id FROM target WHERE booking_id <> 1)
SELECT t.booking_id AS missing_id FROM target t
LEFT JOIN source_now s USING (booking_id)
WHERE s.booking_id IS NULL ORDER BY missing_id;
SQL`,
      `missing_id
1`, 'bash'),
    p("The left join exposes a key present only in the destination. A hard delete removes the source row itself, so there is no updated timestamp to select. A complete reconciliation, a retained deletion flag or a change log can supply that missing evidence.",
      "Phép nối trái làm lộ khoá chỉ còn ở đích. Xoá cứng bỏ chính dòng nguồn nên không còn giờ cập nhật để chọn. Đối chiếu toàn bộ, giữ cờ xoá hoặc dùng nhật ký thay đổi có thể cấp bằng chứng còn thiếu."),
  ],
  tuKiem: [
    [["When would you choose a full copy?",
      "Khi nào bạn chọn chép toàn bộ?"],
     ["A small directory is a good candidate. Replacing a checked copy is simple and makes missing keys visible.",
      "Danh sách nhỏ là ứng viên tốt. Thay bản đã kiểm vừa đơn giản vừa làm lộ khoá thiếu."]],
    [["Why save two fields as a position?",
      "Vì sao lưu hai trường làm vị trí?"],
     ["Several records can share the same timestamp. A unique identifier gives them a repeatable order within that timestamp.",
      "Nhiều bản ghi có thể chung giờ. Mã duy nhất cho chúng thứ tự lặp lại được trong cùng mốc đó."]],
    [["When should the loader advance the watermark?",
      "Khi nào bộ nạp nên tiến mốc tiến độ?"],
     ["Advance it with or after the durable write. Otherwise a failed write can leave the loader believing it already processed the records.",
      "Bạn tiến mốc cùng lúc hoặc sau khi ghi bền vững. Nếu không, lần ghi hỏng có thể khiến bộ nạp tưởng đã xử lý bản ghi."]],
    [["Can a retry fix a hard delete?",
      "Thử lại có phát hiện được xoá cứng không?"],
     ["Repeating the same incremental query still finds no row. The loader needs a separate signal that the key disappeared.",
      "Lặp truy vấn tăng dần vẫn không thấy dòng. Bộ nạp cần tín hiệu riêng báo khoá đã biến mất."]],
  ],
  phongVan: [
    [["How would you test a restart?",
      "Bạn thử việc khởi động lại thế nào?"],
     ["“I’d stop the job just after a page commits and before the position advances. Then I’d restart it and compare keys and totals with a clean run.”",
      "“Em dừng tác vụ ngay sau khi xác nhận trang và trước lúc tiến vị trí. Sau đó em khởi động lại rồi so khoá và tổng với lần chạy sạch.”"]],
    [["What if the source clock is unreliable?",
      "Nếu đồng hồ nguồn không đáng tin thì sao?"],
     ["“I’d measure how late updates can appear and use overlap for bounded delays. If we need an exact history, I’d ask for a committed change log instead.”",
      "“Em đo cập nhật có thể xuất hiện muộn đến đâu rồi đọc chồng lấn nếu độ trễ có giới hạn. Nếu cần lịch sử chính xác, em xin nhật ký thay đổi đã xác nhận.”"]],
  ],
  tiep: link("data-engineering", "dataeng-3-3-cdc-debezium", "3.3 — Change data capture with Debezium", "3.3 — CDC bằng Debezium"),
  lien: [
    link("background-jobs", "job-4-1-cron", "Cron in a multi-instance world", "Cron khi chạy nhiều máy"),
    link("postgresql", "postgresql-11-2-mvcc", "Snapshots and MVCC", "Ảnh chụp dữ liệu và MVCC"),
  ],
});
