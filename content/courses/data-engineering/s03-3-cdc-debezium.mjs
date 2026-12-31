import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A booking disappears from LabFlow after a correction. The nightly loader sees no row to copy, so the analytical database keeps charging for a visit that no longer exists. You’ll follow a committed change from PostgreSQL to a reporting table, reproduce the deletion locally and explain why a stopped connector can fill the source disk.",
      "Một lượt đặt biến mất khỏi LabFlow sau khi sửa sai. Bộ nạp đêm không thấy dòng nào để chép nên cơ sở dữ liệu phân tích vẫn tính phí lượt không còn tồn tại. Bạn sẽ lần theo thay đổi đã xác nhận từ PostgreSQL tới bảng báo cáo, tái hiện việc xoá cục bộ rồi giải thích vì sao bộ kết nối dừng có thể làm đầy đĩa nguồn."],
  noiDung: [
    h("Ask for changes rather than current rows",
      "Hỏi về thay đổi thay vì chỉ xem dòng hiện tại"),
    p("Change data capture, or CDC, is a way to collect inserts, updates and deletes as they happen. The important distinction for the analyst is that a delete can carry the identity of the removed booking. That gives the destination a chance to remove its own copy even after the source row is gone.",
      "Thu nhận thay đổi dữ liệu (change data capture, CDC) là cách thu thao tác thêm, sửa và xoá khi chúng xảy ra. Điều quan trọng với chuyên viên là thao tác xoá có thể mang mã của lượt bị bỏ. Nhờ vậy đích có cơ hội xoá bản sao ngay cả khi dòng nguồn đã biến mất."),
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
    p("The outer name identifies the connector in Connect. The class chooses the PostgreSQL implementation, and the connection fields identify the lab database and account. The plugin selects PostgreSQL’s logical output format, while the slot and publication names identify the objects used to follow changes.",
      "Tên ngoài cùng xác định bộ kết nối trong Connect. Lớp chọn bản triển khai cho PostgreSQL, còn trường kết nối xác định cơ sở dữ liệu và tài khoản lab. Plugin chọn định dạng đầu ra logic của PostgreSQL, còn tên slot và publication xác định đối tượng dùng để theo dõi thay đổi."),
    p("Disabling automatic publication creation puts that setup in the database administrator’s hands. The topic prefix gives the connector a namespace, the table filter narrows its scope and the initial mode requests a first copy when there is no saved position. For production, let a secret provider supply credentials outside the checked-in configuration.",
      "Tắt tự tạo publication giao phần thiết lập đó cho quản trị viên cơ sở dữ liệu. Tiền tố topic cấp vùng tên cho bộ kết nối, bộ lọc bảng thu hẹp phạm vi và chế độ initial yêu cầu chép lần đầu khi chưa có vị trí lưu. Khi vận hành thật, bạn để hệ thống cấp bí mật cung cấp thông tin đăng nhập ngoài cấu hình lưu trong mã nguồn."),
    h("Which fee should the warehouse keep?",
      "Kho dữ liệu nên giữ khoản phí nào?"),
    p("The local exercise models a few changes to " + lab[0] + ".",
      "Bài tập cục bộ mô phỏng vài thay đổi trên " + lab[1] + "."),
    p("A change event carries a key and an operation. In Debezium’s usual envelope, a snapshot read uses <code>r</code>, creation uses <code>c</code>, an update uses <code>u</code> and deletion uses <code>d</code>. The after image gives the new values, while the available old values depend on how PostgreSQL identifies the previous row.",
      "Sự kiện thay đổi mang khoá và thao tác. Trong cấu trúc thông thường của Debezium, đọc bản chụp dùng <code>r</code>, tạo dùng <code>c</code>, cập nhật dùng <code>u</code> và xoá dùng <code>d</code>. Phần after cho giá trị mới, còn giá trị cũ có được tuỳ cách PostgreSQL nhận diện dòng trước đó."),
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
    p("The dictionary starts with one entry per booking. Each operation replaces the fields needed for the report or removes the key, and the saved position skips the same changes on the second pass. The row count returns to 5,000 while completed revenue falls by 150,000 đồng.",
      "Từ điển bắt đầu với mỗi lượt một mục. Mỗi thao tác thay các trường báo cáo cần hoặc bỏ khoá, còn vị trí đã lưu giúp bỏ qua thay đổi cũ ở lượt hai. Số dòng trở lại 5.000 trong khi doanh thu hoàn tất giảm 150.000 đồng."),
    loi("An operator stops the connector after a failed experiment and assumes the source has stopped doing work for it. The abandoned slot can keep WAL segments on disk while other transactions continue, eventually exhausting free space. Monitor retained log volume and reader progress together, and confirm ownership and recovery plans before retiring a slot.",
      "Người vận hành dừng bộ kết nối sau thử nghiệm thất bại rồi tưởng nguồn đã ngừng làm việc cho nó. Slot bị bỏ quên có thể giữ các đoạn WAL trên đĩa khi giao dịch khác vẫn tiếp tục, cuối cùng làm cạn chỗ trống. Bạn theo dõi lượng nhật ký giữ lại cùng tiến độ bên đọc rồi xác nhận bên sở hữu và phương án khôi phục trước khi bỏ slot."),
    h("What does a restart really guarantee?",
      "Khởi động lại thực sự bảo đảm điều gì?"),
    p("The simulation keeps its position in memory, so a process restart would lose it. A working consumer records its progress durably and coordinates it with the write to the analytical database. If the write succeeds but the progress update fails, the consumer must be able to recognise a replayed change and leave the result alone.",
      "Mô phỏng giữ vị trí trong bộ nhớ nên khởi động lại tiến trình sẽ làm mất vị trí ấy. Bên nhận khi vận hành ghi tiến độ bền vững rồi phối hợp với lần ghi vào cơ sở dữ liệu phân tích. Nếu ghi thành công nhưng cập nhật tiến độ thất bại, bên nhận phải nhận ra thay đổi phát lại và giữ nguyên kết quả."),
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
