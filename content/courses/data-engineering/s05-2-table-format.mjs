import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["Finance opened the LabFlow report on Monday and saw one total. On Tuesday another analyst changed the eligibility rule, and now the same link gives a different number. You’ll learn how a table can publish a complete version of its files, recover an older answer and add a column without pretending that old records contain it.","Thứ Hai, tài chính mở báo cáo LabFlow và thấy một tổng. Thứ Ba, nhà phân tích khác đổi quy tắc tính, giờ cùng liên kết cho số khác. Bạn sẽ tìm hiểu cách bảng công bố một phiên bản tệp hoàn chỉnh, lấy lại đáp án cũ và thêm cột mà vẫn thể hiện đúng những gì bản ghi cũ có."],
  noiDung: [
    h("What a list of files cannot tell you",
      "Điều danh sách tệp không nói được"),
    p("Imagine that the writer replaces September and October in separate operations. A reader opens the new September file while October still holds the previous rule. Every file is readable, yet the combined answer represents a version that the writer never intended to publish.",
      "Hình dung bên ghi thay tháng chín và tháng mười bằng hai thao tác riêng. Bên đọc mở tệp tháng chín mới khi tháng mười vẫn dùng quy tắc trước. Tệp nào cũng đọc được, nhưng đáp án ghép lại thuộc phiên bản bên ghi chưa từng định công bố."),
    p("An open table format specifies how to describe a table and its changes in shared storage. A snapshot identifies one consistent view of the table, including which files belong to it. The files can be ordinary Parquet, while the metadata tells readers which ones to use together.",
      "Định dạng bảng mở (open table format) quy định cách mô tả bảng và thay đổi trong kho dùng chung. Một ảnh chụp (snapshot) xác định một góc nhìn nhất quán của bảng, gồm những tệp nào thuộc về nó. Tệp có thể là Parquet thông thường, còn siêu dữ liệu cho bên đọc biết cần dùng chung những tệp nào."),
    p("A catalog lets a reader find the table by name and locate its current metadata. Depending on the format, a catalog service, transaction log or another coordination mechanism helps writers publish changes safely. The reader should resolve a version once for the whole query, so a change during the scan cannot mix two versions.",
      "Danh mục (catalog) giúp bên đọc tìm bảng theo tên và xác định siêu dữ liệu hiện hành. Tuỳ định dạng, dịch vụ catalog, nhật ký giao dịch hoặc cơ chế phối hợp khác giúp bên ghi công bố thay đổi an toàn. Bên đọc nên xác định phiên bản một lần cho cả truy vấn để thay đổi lúc quét không trộn hai bản."),
    soDo(`A[Write new files] --> B[Validate complete version]
  B --> C[Publish metadata]
  C --> D[Readers select a snapshot]`,
      `A[Ghi tệp mới] --> B[Kiểm phiên bản đầy đủ]
  B --> C[Công bố siêu dữ liệu]
  C --> D[Người đọc chọn ảnh chụp]`),
    h("What the four letters in ACID buy you",
      "Bốn chữ ACID mang lại gì?"),
    p("Atomicity means a reader sees the entire change or none of it. If the writer crashes after uploading a file but before publishing the version, the file can remain in storage without becoming part of the visible table. A later cleanup can handle unused files once it knows they are safe to remove.",
      "Tính nguyên tử (atomicity) nghĩa là bên đọc thấy toàn bộ thay đổi hoặc chưa thấy gì. Nếu bên ghi sập sau khi tải tệp nhưng trước khi công bố phiên bản, tệp có thể còn trong kho mà không thuộc bảng đang thấy. Bước dọn sau đó xử lý tệp thừa khi xác định xoá an toàn."),
    p("Consistency means a successful change preserves the rules enforced by the table. A compatible schema can be one such rule, whereas the business decision to include missed sessions requires a separate check. A technically valid transaction can still publish the wrong revenue definition.",
      "Tính nhất quán (consistency) nghĩa là thay đổi thành công giữ các quy tắc bảng thực thi. Lược đồ tương thích có thể là một quy tắc như vậy, còn quyết định tính cả lượt vắng cần phép kiểm riêng. Giao dịch hợp lệ về kỹ thuật vẫn có thể công bố sai định nghĩa doanh thu."),
    p("Isolation governs how concurrent changes interact. Two writers might start from the same version, and a conflict check can force one to refresh its view and retry. Durability means a committed result survives a restart, which depends on the storage and the mechanism that publishes the commit.",
      "Tính cô lập (isolation) chi phối cách các thay đổi đồng thời tương tác. Hai bên ghi có thể bắt đầu cùng phiên bản, phép kiểm xung đột có thể buộc một bên đọc lại rồi thử lại. Tính bền vững (durability) nghĩa là kết quả đã chốt còn sau khởi động lại, điều này phụ thuộc kho và cơ chế công bố giao dịch."),
    h("A small model of publication",
      "Mô hình nhỏ về công bố phiên bản"),
    p(
      "Use Python and DuckDB beside <code>bookings.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". This local model uses one file per version and a DuckDB table as a catalog. The three production formats discussed later are for reading only and were not run.",
      "Dùng Python và DuckDB cạnh <code>bookings.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Mô hình cục bộ dùng một tệp mỗi phiên bản và bảng DuckDB làm catalog. Ba định dạng thật bàn ở phần sau chỉ để đọc hiểu, chưa chạy."),
    chay(`import duckdb
from tempfile import TemporaryDirectory

with TemporaryDirectory(dir='.') as root:
    db = duckdb.connect()
    db.execute("""CREATE TABLE catalog (version INT, path VARCHAR)""")
    for version, condition in [(1, "status='completed'"), (2, "status='completed' OR status='no_show'")]:
        path = f'{root}/v{version}.parquet'
        db.execute(f"""COPY (SELECT booking_id, status, fee_vnd
            FROM read_csv_auto('bookings.csv') WHERE {condition})
            TO '{path}' (FORMAT PARQUET)""")
        db.execute('BEGIN')
        db.execute('INSERT INTO catalog VALUES (?, ?)', [version, path])
        db.execute('COMMIT')
    for version, path in db.execute('SELECT * FROM catalog ORDER BY version').fetchall():
        result = db.execute("""SELECT count(*), sum(fee_vnd)
            FROM read_parquet(?)""", [path]).fetchone()
        print(version, *result)`,
      `1 3644 218010000
2 3980 238230000`, "python"),
    p("The connection creates an empty version list with a path for each entry. The first loop writes completed bookings to one file, then writes a second file that also includes missed sessions. The conditions are fixed strings in the exercise, while the catalog insert passes its values as parameters.",
      "Kết nối tạo danh sách phiên bản trống kèm đường dẫn cho mỗi mục. Vòng lặp đầu ghi lượt hoàn tất vào một tệp, rồi ghi tệp thứ hai tính cả lượt vắng. Điều kiện là chuỗi cố định trong bài, còn lệnh chèn catalog truyền giá trị bằng tham số."),
    p("Each transaction starts after the file is ready and commits its catalog entry. The second loop reads the versions in order, opens the exact path and prints the version, row count and fee total. The first result is 218,010,000 đồng, and the second adds 336 missed sessions worth 20,220,000 đồng.",
      "Mỗi giao dịch bắt đầu khi tệp đã sẵn sàng rồi chốt mục catalog. Vòng lặp sau đọc phiên bản theo thứ tự, mở đúng đường dẫn rồi in phiên bản, số hàng và tổng phí. Kết quả đầu là 218.010.000 đồng, bản sau thêm 336 lượt vắng trị giá 20.220.000 đồng."),
    p("Reading an earlier version is called time travel. The example keeps both copies only until the temporary directory closes, and the catalog itself lives in memory. It illustrates publication order without providing crash recovery or coordination between competing writers.",
      "Đọc phiên bản trước gọi là du hành thời gian (time travel). Ví dụ giữ cả hai bản tới khi thư mục tạm đóng, bản thân catalog nằm trong bộ nhớ. Nó minh hoạ thứ tự công bố mà chưa cung cấp phục hồi khi sập hay phối hợp giữa các bên ghi cạnh tranh."),
    loi("An analyst uses a wildcard to read every file under the table path because all the files are valid Parquet. Both versions contain the completed sessions, so the report counts those sessions twice. Use the format’s reader and select the intended snapshot.",
      "Nhà phân tích dùng ký tự đại diện đọc mọi tệp dưới đường dẫn bảng vì tất cả đều là Parquet hợp lệ. Cả hai phiên bản chứa lượt hoàn tất nên báo cáo đếm chúng hai lần. Dùng bộ đọc của định dạng và chọn đúng ảnh chụp."),
    p("Before you enable automatic cleanup, ask how long the finance team needs access to a closed month. Suppose a report links to a snapshot that expires after a week, but the first review happens a month later. The report may still show its total in a cached copy, while the files needed to reproduce the calculation are already gone.",
      "Trước khi bật dọn tự động, hỏi đội tài chính cần truy cập tháng đã chốt trong bao lâu. Giả sử báo cáo trỏ đến ảnh chụp hết hạn sau một tuần, nhưng một tháng sau mới có buổi soát đầu tiên. Báo cáo có thể vẫn hiện tổng trong bản lưu tạm trong khi tệp cần tái lập phép tính đã mất."),
    p("A practical compromise is to record the identifiers of the input snapshots alongside the published report and keep the calculation itself under version control. When someone asks why Monday differs from Tuesday, you can run the old calculation on the new data and the new calculation on the old data. That separates a change in the records from a change in the rule.",
      "Một cách thực tế là ghi mã ảnh chụp đầu vào bên cạnh báo cáo đã công bố rồi quản lý phiên bản phép tính. Khi có người hỏi vì sao thứ Hai khác thứ Ba, bạn có thể chạy phép tính cũ trên dữ liệu mới và phép tính mới trên dữ liệu cũ. Như vậy bạn tách được thay đổi bản ghi khỏi thay đổi quy tắc."),
    p("The other direction matters too. Keeping every historical snapshot can preserve personal information long after it disappears from the current table. Agree on a retention period and a deletion process that covers old versions as well as current ones, then test a restore against that policy.",
      "Chiều ngược lại cũng quan trọng. Giữ mọi ảnh chụp lịch sử có thể giữ thông tin cá nhân lâu sau khi nó biến mất khỏi bảng hiện hành. Thống nhất thời hạn lưu và quy trình xoá bao trùm cả bản cũ lẫn bản hiện tại rồi thử phục hồi theo chính sách ấy."),
    h("Three ways to keep track of changes",
      "Ba cách theo dõi thay đổi"),
    p("Apache Iceberg describes snapshots through metadata and lists of files called manifests. A reader can use these lists to find relevant files, and stable field identifiers help it follow a column through a rename. That makes Iceberg worth testing when several engines must share the same evolving table.",
      "Apache Iceberg mô tả ảnh chụp qua siêu dữ liệu và danh sách tệp gọi là manifest. Bên đọc dùng danh sách để tìm tệp liên quan, mã trường ổn định giúp theo dõi cột qua lần đổi tên. Iceberg đáng thử khi nhiều bộ máy cần chung một bảng đang thay đổi."),
    p("Delta Lake records table changes in a transaction log. Readers reconstruct a version from the log and its checkpoints, which summarise earlier entries. If a team already uses Spark for transformations, check whether every downstream reader understands the Delta features the writer enables.",
      "Delta Lake ghi thay đổi bảng trong nhật ký giao dịch. Bên đọc dựng lại phiên bản từ nhật ký và các điểm lưu (checkpoint) tóm tắt mục trước. Nếu đội đã dùng Spark để biến đổi, kiểm mọi bộ đọc phía sau có hiểu tính năng Delta bên ghi bật không."),
    p("Apache Hudi tracks changes along a timeline and supports updating existing records by key. A team receiving frequent booking updates can compare rewriting data files on write with accumulating changes for later merging. The choice shifts work between writers, readers and background maintenance.",
      "Apache Hudi theo dõi thay đổi trên trục thời gian và hỗ trợ cập nhật bản ghi theo khoá. Đội nhận cập nhật đặt phòng thường xuyên có thể so ghi lại tệp khi ghi với tích luỹ thay đổi rồi gộp sau. Lựa chọn chuyển việc giữa bên ghi, bên đọc và bảo trì nền."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Simulate adding a room column halfway through an import. Write odd booking identifiers without the column and even ones with it, then read both files together by column name.","Mô phỏng thêm cột phòng giữa đợt nhập. Ghi mã đặt lẻ không có cột và mã chẵn có cột rồi đọc chung hai tệp theo tên cột."],
    ["Check total rows, populated room values and distinct identifiers twice. Explain how you would handle a report that requires every booking to have a room.","Kiểm tổng hàng, số giá trị phòng có dữ liệu và số mã phân biệt hai lần. Giải thích cách xử lý báo cáo yêu cầu mọi lượt đặt đều có phòng."],
  ],
  giai: [
    p("The loop changes the selected columns and uses the remainder after division by two to choose disjoint rows. Reading by name aligns the two schemas and fills missing fields with null values.",
      "Vòng lặp đổi cột được chọn và dùng số dư khi chia hai để chọn các hàng tách biệt. Đọc theo tên căn chỉnh hai lược đồ và điền giá trị null vào trường thiếu."),
    chay(`import duckdb
from tempfile import TemporaryDirectory

with TemporaryDirectory(dir='.') as root:
    for version, extra in [(1, ''), (2, ', lab_id')]:
        duckdb.sql(f"""COPY (
            SELECT booking_id, fee_vnd {extra}
            FROM read_csv_auto('bookings.csv')
            WHERE booking_id % 2 = {version % 2}
        ) TO '{root}/v{version}.parquet' (FORMAT PARQUET)""")
    print(*duckdb.sql(f"""SELECT count(*), count(lab_id),
        count(DISTINCT booking_id)
        FROM read_parquet('{root}/*.parquet', union_by_name=true)""").fetchall()[0])`,
      `5000 2500 5000`, "python"),
    p("All 5,000 identifiers survive but only half the rows carry a room. This is a simple example of schema evolution, where a table definition changes as the business grows. For a complete room report I would recover the missing values from a trusted source keyed by booking identifier and check every match before publishing.",
      "Cả 5.000 mã còn đủ nhưng chỉ nửa số hàng có phòng. Đây là ví dụ đơn giản về tiến hoá lược đồ (schema evolution), khi định nghĩa bảng đổi theo nghiệp vụ. Để báo cáo phòng đầy đủ tôi lấy giá trị thiếu từ nguồn đáng tin theo mã đặt rồi kiểm từng kết quả trước khi công bố."),
  ],
  tuKiem: [
    [["What makes a snapshot useful during a write?","Ảnh chụp giúp gì khi đang ghi?"],
      ["A reader can keep using the version it opened. Newly published files only affect readers that select the new version.","Bên đọc tiếp tục dùng phiên bản đã mở. Tệp mới công bố chỉ ảnh hưởng lượt đọc chọn phiên bản mới."]],
    [["Does a valid commit guarantee accurate revenue?","Giao dịch hợp lệ bảo đảm doanh thu đúng không?"],
      ["The table can enforce its storage rules while accepting a mistaken business filter. Compare the result with an independently agreed definition.","Bảng có thể thực thi quy tắc lưu trữ mà vẫn nhận điều kiện nghiệp vụ sai. So kết quả với định nghĩa đã thống nhất độc lập."]],
    [["Can every past version be recovered forever?","Có lấy lại mọi phiên bản cũ mãi được không?"],
      ["A retention policy can expire snapshots and remove files. A reproducible report needs its inputs retained for the agreed period.","Chính sách lưu có thể cho ảnh chụp hết hạn và xoá tệp. Báo cáo cần tái lập phải giữ đầu vào trong thời gian đã thoả thuận."]],
    [["Why avoid replacing a missing room with zero?","Vì sao tránh thay phòng thiếu bằng số không?"],
      ["Zero would look like a real identifier to some readers. A null preserves the distinction between an unknown room and a recorded value.","Số không có thể trông như mã thật với một số bên đọc. Null giữ được khác biệt giữa phòng chưa biết và giá trị đã ghi."]],
  ],
  phongVan: [
    [["How would you reproduce Monday’s report?","Bạn dựng lại báo cáo thứ Hai thế nào?"],
      ["“I’d look up the snapshot identifier and the query version used for that run. I’d also check the calendar cutoff and any joined tables. A single snapshot is only part of the evidence when the report depends on several inputs.”","“Em tìm mã ảnh chụp và phiên bản truy vấn dùng hôm ấy. Em kiểm cả mốc chốt và các bảng nối. Một ảnh chụp chỉ là một phần bằng chứng khi báo cáo phụ thuộc nhiều đầu vào.”"]],
    [["Which format would you choose for frequent updates?","Bạn chọn định dạng nào khi thường xuyên cập nhật?"],
      ["“I’d try the actual update pattern on the engines we operate. I want to know how many files a small correction touches, how concurrent writers behave and whether downstream readers see the result correctly. Those tests would decide the choice for me.”","“Em thử kiểu cập nhật thật trên các bộ máy đang vận hành. Em muốn biết bản sửa nhỏ đụng bao nhiêu tệp, các bên ghi đồng thời xử lý ra sao và bên đọc phía sau có thấy đúng kết quả không. Em sẽ chọn dựa trên các phép thử ấy.”"]],
  ],
  tiep: link("data-engineering", "dataeng-5-3-query-engine", "5.3 — Query engines", "5.3 — Công cụ truy vấn"),
  lien: [
    link("data-engineering", "dataeng-8-3-contract", "Data contracts", "Hợp đồng dữ liệu"),
    link("data-engineering", "dataeng-3-3-cdc-debezium", "Change data capture", "Thu nhận thay đổi"),
  ],
});
