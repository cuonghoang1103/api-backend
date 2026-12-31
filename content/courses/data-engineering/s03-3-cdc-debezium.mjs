import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A booking disappears from LabFlow after a correction. The nightly loader sees no row to copy, so the analytical database keeps charging for a visit that no longer exists. You’ll follow a committed change from PostgreSQL to a reporting table, reproduce the deletion locally and explain why a stopped connector can fill the source disk.",
      "Một lượt đặt biến mất khỏi LabFlow sau khi sửa sai. Bộ nạp đêm không thấy dòng nào để chép nên cơ sở dữ liệu phân tích vẫn tính phí lượt không còn tồn tại. Bạn sẽ lần theo thay đổi đã xác nhận từ PostgreSQL tới bảng báo cáo, tái hiện việc xoá cục bộ rồi giải thích vì sao bộ kết nối dừng có thể làm đầy đĩa nguồn."],
  noiDung: [
    h("Ask for changes rather than current rows",
      "Hỏi về thay đổi thay vì chỉ xem dòng hiện tại"),
    p("What could the loader have read before booking 3 vanished? A query against today’s table comes too late, but the database recorded the operation that removed the row. Change data capture (CDC) collects inserts, updates and deletes as they happen, so the warehouse can learn which key to remove even after the source row is gone. For a small directory that you replace in full, comparing two complete copies may be enough.",
      "Bộ nạp có thể đọc gì trước khi lượt đặt 3 biến mất? Truy vấn bảng hôm nay đã quá muộn, nhưng cơ sở dữ liệu có ghi lại thao tác xoá dòng ấy. Thu nhận thay đổi dữ liệu (CDC) lấy các lần thêm, sửa và xoá khi chúng xảy ra, nên kho vẫn biết phải bỏ khoá nào dù dòng nguồn đã mất. Với danh sách nhỏ được thay toàn bộ mỗi lần, so hai bản chép đầy đủ có thể đã đủ."),
    p("PostgreSQL records changes in a write-ahead log, or WAL, so it can recover after a crash. Logical decoding turns information from that log into a sequence of changes to named tables. Logical replication uses that representation to send changes to another system that can interpret the records without sharing the original disk layout.",
      "PostgreSQL ghi thay đổi vào nhật ký ghi trước (write-ahead log, WAL) để khôi phục sau sự cố. Giải mã logic (logical decoding) chuyển thông tin trong nhật ký thành chuỗi thay đổi trên các bảng có tên. Nhân bản logic dùng cách biểu diễn đó để gửi thay đổi sang hệ thống khác có thể hiểu bản ghi mà không cần cùng cách bố trí đĩa."),
    p("Debezium is a connector that reads those changes and produces events. Kafka Connect runs the connector, and Kafka keeps events in named logs called topics so consumers can read them independently. Our consumer will maintain an analytical copy of bookings and rebuild the revenue report from that copy.",
      "Debezium là bộ kết nối đọc các thay đổi ấy rồi phát sự kiện. Kafka Connect chạy bộ kết nối, còn Kafka giữ sự kiện trong nhật ký có tên gọi là topic để bên nhận đọc độc lập. Bên nhận của ta sẽ duy trì bản chép lượt đặt để phân tích rồi dựng lại báo cáo doanh thu từ đó."),
    soDo("A[PostgreSQL WAL] --> B[Logical decoding] --> C[Debezium events] --> D[Kafka topic] --> E[Analytical booking state]",
      "A[WAL của PostgreSQL] --> B[Giải mã logic] --> C[Sự kiện Debezium] --> D[Topic Kafka] --> E[Trạng thái đặt phòng để phân tích]"),
    h("How does the connector start?",
      "Bộ kết nối bắt đầu thế nào?"),
    p("The first run needs the bookings that already exist as well as changes that happen later. An initial snapshot reads existing rows from a consistent view, and the connector uses a matching log position to continue with changes. That handover is what keeps a booking edited during the initial copy from falling through a gap.",
      "Lần chạy đầu cần cả lượt đã có lẫn thay đổi xảy ra sau đó. Bản chụp ban đầu đọc dòng đã có từ góc nhìn nhất quán, rồi bộ kết nối dùng vị trí nhật ký tương ứng để tiếp tục với thay đổi. Bước bàn giao ấy giúp lượt được sửa trong lúc chép ban đầu không lọt qua khoảng trống."),
    p("A publication tells PostgreSQL which tables and operations to publish. A replication slot tracks the progress of one reader and keeps the log information that reader may still need. The two serve different purposes, so choosing one table for publication does not mean the server only has to retain log bytes for that table.",
      "Publication cho PostgreSQL biết cần công bố bảng và thao tác nào. Khe nhân bản (replication slot) theo dõi tiến độ một bên đọc và giữ thông tin nhật ký bên đó có thể vẫn cần. Hai thứ phục vụ mục đích khác nhau, nên chọn một bảng để công bố không có nghĩa máy chủ chỉ cần giữ byte nhật ký của riêng bảng ấy."),
    p("The configuration below is for reading only and was not run against a server. It assumes a separate local PostgreSQL lab with logical decoding enabled, a pre-created publication and a user with the required replication and table access. The disposable password belongs only to the isolated example from the first lesson.",
      "Cấu hình sau thuộc phần đọc hiểu, chưa chạy với máy chủ. Nó giả định phòng lab PostgreSQL cục bộ riêng đã bật giải mã logic, có publication tạo trước và người dùng đủ quyền nhân bản cùng quyền đọc bảng. Mật khẩu dùng thử chỉ dành cho ví dụ cách ly ở bài đầu."),
    mau("json", `{
  "name": "labflow-bookings",
  "config": {
    "connector.class": "io.debezium.connector.postgresql.PostgresConnector",
    "database.hostname": "postgres",
    "database.port": "5432",
    "database.dbname": "labflow",
    "database.user": "lab",
    "database.password": "lab-only",
    "plugin.name": "pgoutput",
    "slot.name": "labflow_bookings",
    "publication.name": "labflow_pub",
    "publication.autocreate.mode": "disabled",
    "topic.prefix": "labflow",
    "table.include.list": "public.bookings",
    "snapshot.mode": "initial"
  }
}`),
    p("Start with the name Kafka Connect will use to identify the job, then read the class that selects the PostgreSQL connector. The host, port and database tell it where to connect, and the next two fields give it the lab account. The <code>pgoutput</code> plugin supplies the logical changes, while the slot records progress and the publication defines which changes PostgreSQL can send.",
      "Bạn bắt đầu từ tên mà Kafka Connect dùng để nhận diện tác vụ rồi đọc tên lớp chọn bộ kết nối PostgreSQL. Máy chủ, cổng và tên cơ sở dữ liệu cho biết cần nối tới đâu, còn hai trường tiếp cấp tài khoản lab. Plugin <code>pgoutput</code> cung cấp thay đổi dạng logic, còn slot ghi tiến độ và publication xác định PostgreSQL có thể gửi những thay đổi nào."),
    p("Disabling automatic publication creation puts that setup in the database administrator’s hands. The topic prefix gives the connector a namespace, the table filter narrows its scope and the initial mode requests a first copy when there is no saved position. For production, let a secret provider supply credentials outside the checked-in configuration.",
      "Tắt tự tạo publication giao phần thiết lập đó cho quản trị viên cơ sở dữ liệu. Tiền tố topic cấp vùng tên cho bộ kết nối, bộ lọc bảng thu hẹp phạm vi và chế độ initial yêu cầu chép lần đầu khi chưa có vị trí lưu. Khi vận hành thật, bạn để hệ thống cấp bí mật cung cấp thông tin đăng nhập ngoài cấu hình lưu trong mã nguồn."),
    h("Which fee should the warehouse keep?",
      "Kho dữ liệu nên giữ khoản phí nào?"),
    p("The local exercise models a few changes to " + lab[0] + ".",
      "Bài tập cục bộ mô phỏng vài thay đổi trên " + lab[1] + "."),
    p("How does the consumer know what to do with booking 3? Debezium puts an operation alongside the key, using <code>r</code> for a snapshot read, <code>c</code> for creation, <code>u</code> for an update and <code>d</code> for deletion. The new values appear in the after image, while the old values available depend on how PostgreSQL identifies the previous row.",
      "Bên nhận biết phải làm gì với lượt 3 bằng cách nào? Debezium gửi thao tác cạnh khoá, dùng <code>r</code> khi đọc bản chụp, <code>c</code> khi tạo, <code>u</code> khi sửa và <code>d</code> khi xoá. Giá trị mới nằm trong phần after, còn việc lấy được giá trị cũ nào tuỳ cách PostgreSQL nhận diện dòng trước đó."),
    p("By default a delete is followed by a tombstone, a record with the same key and a null value that lets Kafka clean up that key when it compacts the topic. Apply the deletion when you see <code>d</code> and skip the empty value before trying to read any fields. An update needs a different check because an unchanged long text field can arrive as <code>__debezium_unavailable_value</code>. Keep the stored text when you see that marker, or a change to the fee could destroy the booking notes.",
      "Mặc định sau lần xoá có thêm bản ghi tombstone, mang cùng khoá và giá trị rỗng để Kafka dọn khoá ấy khi nén topic. Bạn áp dụng lần xoá khi thấy <code>d</code> rồi bỏ qua giá trị rỗng trước khi đọc các trường. Khi cập nhật, cột văn bản dài giữ nguyên có thể tới dưới dạng <code>__debezium_unavailable_value</code>. Gặp dấu này, bạn giữ đoạn chữ đã lưu, nếu không chỉ một lần đổi phí cũng có thể làm mất ghi chú đặt phòng."),
    chay(`python sql.py <<'SQL'
SELECT booking_id, status, fee_vnd FROM read_csv('bookings.csv')
WHERE booking_id IN (1,3) ORDER BY booking_id;
SQL`,
      `booking_id,status,fee_vnd
1,completed,90000
3,completed,90000`, 'bash'),
    p("The two selected bookings each contribute 90,000 đồng. In the simulation, cancel the first, remove the third and create a new completed booking worth 30,000. A small integer stands for the order of the changes here, so the exercise does not need a running broker.",
      "Hai lượt được chọn mỗi lượt đóng góp 90.000 đồng. Trong mô phỏng, ta huỷ lượt đầu, bỏ lượt thứ ba rồi tạo lượt hoàn tất mới trị giá 30.000 đồng. Số nguyên nhỏ đại diện thứ tự thay đổi ở đây nên bài tập không cần máy chủ truyền tin đang chạy."),
    chay(`python - <<'PY'
import csv
with open('bookings.csv') as f:
    rows = {int(r['booking_id']): r for r in csv.DictReader(f)}
changes = [
    (1, 'u', 1, 'cancelled', 0),
    (2, 'd', 3, None, None),
    (3, 'c', 5001, 'completed', 30000),
]
def report():
    visits = [r for r in rows.values() if r['status'] == 'completed']
    print(len(rows), len(visits), sum(int(r['fee_vnd']) for r in visits))

report()
last = 0
for attempt in range(2):
    for position, op, key, status, fee in changes:
        if position <= last:
            continue
        if op == 'd':
            rows.pop(key, None)
        else:
            rows[key] = {'status': status, 'fee_vnd': fee}
        last = position
    report()
PY`,
      `5000 3644 218010000
5000 3643 217860000
5000 3643 217860000`, 'bash'),
    p("The dictionary starts with one entry per booking, and the list gives the three changes in order. The report counts all rows and completed visits before adding the fees. Starting from position zero, the loop skips processed positions, removes deleted keys and replaces the fields needed for the report on other changes. The second pass finds nothing new, so both reports after the changes show 5,000 rows and a revenue drop of 150,000 đồng.",
      "Từ điển ban đầu có mỗi lượt một mục, còn danh sách ghi ba thay đổi theo thứ tự. Hàm báo cáo đếm mọi dòng và lượt hoàn tất rồi mới cộng phí. Từ vị trí 0, vòng lặp bỏ qua vị trí đã xử lý, xoá khoá bị bỏ và thay các trường cần cho báo cáo ở những lần sửa khác. Lượt hai không thấy gì mới, nên cả hai báo cáo sau thay đổi đều hiện 5.000 dòng và doanh thu giảm 150.000 đồng."),
    loi("An operator stops the connector and assumes PostgreSQL will reclaim the disk space. The slot can still hold WAL segments for that reader while other transactions continue, so the disk may fill up. Check who owns the slot and how the consumer would recover before retiring it.",
      "Người vận hành dừng bộ kết nối rồi tưởng PostgreSQL sẽ thu hồi chỗ trống trên đĩa. Slot vẫn có thể giữ các đoạn WAL cho bên đọc ấy trong khi giao dịch khác tiếp tục, khiến đĩa đầy dần. Bạn kiểm ai đang dùng slot và bên nhận sẽ khôi phục thế nào trước khi bỏ nó."),
    h("What does a restart really guarantee?",
      "Khởi động lại thực sự bảo đảm điều gì?"),
    p("The simulation keeps its position in memory, so a process restart would lose it. A working consumer records its progress durably and coordinates it with the write to the analytical database. If the write succeeds but the progress update fails, the consumer must be able to recognise a replayed change and leave the result alone.",
      "Mô phỏng giữ vị trí trong bộ nhớ nên khởi động lại tiến trình sẽ làm mất vị trí ấy. Bên nhận khi vận hành ghi tiến độ bền vững rồi phối hợp với lần ghi vào cơ sở dữ liệu phân tích. Nếu ghi thành công nhưng cập nhật tiến độ thất bại, bên nhận phải nhận ra thay đổi phát lại và giữ nguyên kết quả."),
    p("What if Debezium is running and the disk is still filling? The booking table may be quiet while other databases on the same server generate plenty of WAL, leaving the connector with little to acknowledge. Set <code>heartbeat.interval.ms</code> to send periodic progress messages and, when the monitored database itself needs a change, use <code>heartbeat.action.query</code> to generate one there.",
      "Nếu Debezium vẫn chạy mà đĩa cứ đầy thì sao? Bảng đặt phòng có thể ít thay đổi trong khi cơ sở dữ liệu khác trên cùng máy chủ sinh nhiều WAL, khiến bộ kết nối ít có dịp xác nhận tiến độ. Bạn đặt <code>heartbeat.interval.ms</code> để gửi thông báo định kỳ, còn khi cần tạo thay đổi ngay trong cơ sở dữ liệu đang theo dõi thì dùng <code>heartbeat.action.query</code>."),
    p("There’s also a limit you can set on how much WAL a slot can retain. The default <code>max_slot_wal_keep_size</code> of −1 leaves it unlimited. A finite limit protects disk space at a cost because a reader that falls too far behind can lose the log it needs and require a fresh snapshot.",
      "Bạn còn có thể giới hạn lượng WAL mà slot được giữ. Mặc định <code>max_slot_wal_keep_size</code> bằng −1 nghĩa là không giới hạn. Đặt trần giúp bảo vệ chỗ trống trên đĩa, nhưng nếu bên đọc tụt quá xa, slot có thể mất phần nhật ký cần thiết và bạn phải chụp lại dữ liệu."),
    p("A source log position helps locate a change in PostgreSQL, while a Kafka offset locates a record within a particular partition of a topic. Those positions solve different recovery problems. Keep the origin of each position explicit so a person investigating an incident knows whether to inspect the connector or the reporting consumer.",
      "Vị trí nhật ký nguồn giúp định vị thay đổi trong PostgreSQL, còn offset Kafka định vị bản ghi trong một phân vùng cụ thể của topic. Hai vị trí giải quyết hai vấn đề khôi phục khác nhau. Bạn ghi rõ nguồn của từng vị trí để người điều tra sự cố biết cần xem bộ kết nối hay bên nhận phục vụ báo cáo."),
    p("For example, a connector may have copied all available changes to Kafka while the analytical consumer is hours behind. The source slot can look healthy even though the report is stale. Compare the time of the last applied change with the time of the latest available one before telling the manager the import is current.",
      "Chẳng hạn bộ kết nối có thể đã chép mọi thay đổi hiện có sang Kafka trong khi bên nhận phân tích chậm vài giờ. Slot nguồn vẫn có thể trông ổn dù báo cáo đã cũ. Bạn so giờ thay đổi đã áp dụng cuối cùng với giờ thay đổi mới nhất hiện có trước khi báo quản lý dữ liệu đã cập nhật."),
  ],
  may: true, phut: 30,
  viec: [
    ["Add a fourth change restoring booking 1 with a fee of 60,000 đồng. Use SQL to select the latest change per key and combine those changes with untouched bookings.",
      "Thêm thay đổi thứ tư khôi phục lượt 1 với phí 60.000 đồng. Bạn dùng SQL chọn thay đổi cuối mỗi khoá rồi ghép với các lượt chưa đụng tới."],
    ["Verify the number of distinct identifiers and the completed total. Explain what would happen if you removed deletion records before choosing the last change.",
      "Kiểm số mã riêng biệt và tổng hoàn tất. Bạn giải thích chuyện gì xảy ra nếu bỏ bản ghi xoá trước khi chọn thay đổi cuối."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
WITH edits(position, booking_id, op, status, fee_vnd) AS (
  VALUES (1, 1, 'u', 'cancelled', 0), (2, 3, 'd', NULL, NULL),
         (3, 5001, 'c', 'completed', 30000), (4, 1, 'u', 'completed', 60000)
), latest AS (
  SELECT * FROM edits
  QUALIFY row_number() OVER (PARTITION BY booking_id ORDER BY position DESC) = 1
), result AS (
  SELECT b.booking_id, b.status, b.fee_vnd FROM read_csv('bookings.csv') b
  WHERE NOT EXISTS (SELECT 1 FROM latest l WHERE l.booking_id = b.booking_id)
  UNION ALL
  SELECT booking_id, status, fee_vnd FROM latest WHERE op <> 'd'
)
SELECT count(*) AS rows, count(DISTINCT booking_id) AS ids,
       sum(fee_vnd) FILTER (WHERE status = 'completed') AS revenue
FROM result;
SQL`,
      `rows,ids,revenue
5000,5000,217920000`, 'bash'),
    p("The window function picks the largest position for each key. The first branch excludes every touched key from the original copy, and the second adds only surviving versions. Booking 3 stays absent and restoring booking 1 adds 60,000 đồng to the previous result.",
      "Hàm cửa sổ chọn vị trí lớn nhất theo từng khoá. Nhánh đầu loại mọi khoá đã đụng tới khỏi bản gốc, còn nhánh sau chỉ thêm phiên bản còn tồn tại. Lượt 3 vẫn vắng, còn việc khôi phục lượt 1 thêm 60.000 đồng vào kết quả trước."),
    p("If you discarded the delete first, the original booking 3 would have no matching change and would survive the merge. For a reporting table, a deletion event is evidence that the old version must disappear even when there is no new value to insert.",
      "Nếu bỏ bản ghi xoá trước, lượt 3 gốc sẽ không có thay đổi khớp và vẫn còn sau khi gộp. Với bảng báo cáo, sự kiện xoá là bằng chứng bản cũ phải biến mất dù không có giá trị mới để chèn."),
  ],
  tuKiem: [
    [["Why start with a snapshot?",
      "Vì sao bắt đầu bằng bản chụp?"],
     ["The log stream alone may start after existing bookings were created. The snapshot supplies a starting state for applying later changes.",
      "Luồng nhật ký có thể bắt đầu sau khi lượt cũ được tạo. Bản chụp cấp trạng thái đầu để áp dụng thay đổi sau."]],
    [["What does the slot protect?",
      "Slot bảo vệ điều gì?"],
     ["It keeps log information a reader may still need. A stalled reader can therefore create storage pressure on the source.",
      "Nó giữ thông tin nhật ký bên đọc có thể vẫn cần. Bên đọc bị kẹt vì thế có thể gây áp lực lưu trữ ở nguồn."]],
    [["What does a delete need to carry?",
      "Bản ghi xoá cần mang gì?"],
     ["The destination needs enough identity to locate the old row. A stable booking key is sufficient for this example.",
      "Đích cần đủ thông tin nhận diện để tìm dòng cũ. Khoá đặt ổn định đã đủ cho ví dụ này."]],
    [["Can a replay change the total twice?",
      "Phát lại có thể làm tổng thay đổi hai lần không?"],
     ["It can if the consumer simply adds every fee. Replacing state by key and checking the applied position prevents that in the simulation.",
      "Có nếu bên nhận cứ cộng mọi khoản phí. Thay trạng thái theo khoá và kiểm vị trí đã áp dụng ngăn việc đó trong mô phỏng."]],
  ],
  phongVan: [
    [["How would you respond to growing WAL usage?",
      "Bạn xử lý WAL tăng thế nào?"],
     ["“I’d check which slot is holding the oldest needed position and whether its reader is advancing. Before removing anything I’d find out whether the consumer can recover or needs a fresh snapshot.”",
      "“Em kiểm slot nào giữ vị trí cần thiết cũ nhất và bên đọc có tiến không. Trước khi bỏ gì em tìm hiểu bên nhận có khôi phục được hay cần bản chụp mới.”"]],
    [["Why use CDC instead of an update timestamp?",
      "Vì sao dùng CDC thay giờ cập nhật?"],
     ["“I’d choose CDC when deletes or intermediate states matter. A timestamp query only sees rows that still exist when it runs, so it can miss both.”",
      "“Em chọn CDC khi cần lần xoá hoặc trạng thái trung gian. Truy vấn theo giờ chỉ thấy dòng còn tồn tại lúc chạy nên có thể bỏ sót cả hai.”"]],
  ],
  tiep: link("data-engineering", "dataeng-3-4-streaming", "3.4 — Streaming ingestion: Kafka to ClickHouse", "3.4 — Nạp streaming: Kafka vào ClickHouse"),
  lien: [
    link("postgresql", "postgresql-15-3-nhan-ban", "Streaming replication", "Nhân bản streaming"),
    link("kafka", "kafka-7-2-cdc-debezium", "PostgreSQL CDC with Debezium", "CDC PostgreSQL với Debezium"),
  ],
});
