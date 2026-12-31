import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow analyst wants to compare the first three days of September with the same days next month. The nightly job has been writing one large export, and every small question starts by opening the whole file. You’ll turn the event export into a lake organised by date, then test what changes when you use a month instead.","Nhà phân tích LabFlow muốn so ba ngày đầu tháng chín với ba ngày tương ứng tháng sau. Việc chạy đêm đang xuất một tệp lớn, thành ra câu hỏi nhỏ nào cũng bắt đầu bằng mở cả tệp. Bạn sẽ biến bản xuất sự kiện thành hồ dữ liệu xếp theo ngày rồi thử đổi sang tháng."],
  noiDung: [
    h("What a folder means in a bucket",
      "Thư mục trong bucket có nghĩa gì?"),
    p("A data lake keeps files from different sources in shared storage so several tools can use them. LabFlow can keep the original event delivery for recovery and a smaller, typed copy for analysis. The two copies serve different readers, so they need different rules for access and replacement.",
      "Hồ dữ liệu (data lake) giữ tệp từ nhiều nguồn trong kho dùng chung để nhiều công cụ cùng sử dụng. LabFlow có thể giữ bản giao sự kiện gốc để phục hồi và bản nhỏ hơn có kiểu dữ liệu rõ ràng để phân tích. Hai bản phục vụ người đọc khác nhau nên cần quy tắc truy cập và thay thế riêng."),
    p("Object storage such as S3 or R2 stores each object under a key inside a bucket. A key can contain slashes, which lets a browser present the objects as folders. A reader asking for keys beginning with a given prefix can find the files for one date without listing unrelated datasets.",
      "Kho đối tượng (object storage) như S3 hay R2 lưu từng đối tượng dưới một khoá trong bucket. Khoá có thể chứa dấu gạch chéo để trình duyệt hiển thị như thư mục. Bên đọc xin các khoá bắt đầu bằng một tiền tố (prefix) có thể tìm tệp của một ngày mà không cần liệt kê bộ dữ liệu khác."),
    p("For example, the key below tells an analyst where the cleaned events for September first live. The date is part of the name, so the writer must decide what clock it represents. If the reader assumes event time while the writer uses arrival time, a late event will quietly land under the wrong date for the report.",
      "Ví dụ khoá dưới đây cho nhà phân tích biết nơi chứa sự kiện đã làm sạch của ngày đầu tháng chín. Ngày nằm trong tên nên bên ghi phải quyết định nó theo đồng hồ nào. Nếu bên đọc hiểu là thời điểm xảy ra còn bên ghi dùng thời điểm nhận, sự kiện đến muộn sẽ nằm sai ngày đối với báo cáo."),
    mau("text", "silver/events/day=2026-09-01/data_0.parquet"),
    h("Follow one delivery through the lake",
      "Theo một lô qua hồ dữ liệu"),
    p("Suppose a delivery contains a malformed timestamp. The engineer needs the exact input to reproduce the error, so the raw area holds the received bytes under a unique delivery identifier. Record the source, reception time and a checksum beside it, and restrict access because the original file can contain personal details.",
      "Giả sử một lô chứa mốc thời gian sai định dạng. Kỹ sư cần đúng đầu vào để tái hiện lỗi nên vùng raw giữ nguyên byte nhận được dưới mã lô riêng. Ghi nguồn, giờ nhận và mã kiểm tra (checksum) bên cạnh, đồng thời giới hạn truy cập vì tệp gốc có thể chứa thông tin cá nhân."),
    p("The bronze area turns the delivery into readable records with a reference back to the source. At this point you can separate rows that failed parsing and explain why the number of usable rows differs from the original count. Keeping that reference makes a later correction traceable to the delivery that introduced it.",
      "Vùng bronze chuyển lô thành bản ghi đọc được kèm tham chiếu về nguồn. Lúc này bạn có thể tách hàng không đọc được và giải thích vì sao số hàng dùng được khác số gốc. Giữ tham chiếu giúp lần sửa sau truy ngược tới lô đã đưa lỗi vào."),
    p("In silver, the team agrees on column types, checks event identifiers for duplicates and chooses the business date. The gold area answers a particular question, such as daily submissions by room. If two teams define submissions differently, each gold dataset needs its own definition and owner.",
      "Ở silver, đội thống nhất kiểu cột, kiểm mã sự kiện trùng và chọn ngày nghiệp vụ. Vùng gold trả lời câu hỏi cụ thể như lượt gửi mỗi ngày theo phòng. Nếu hai đội định nghĩa lượt gửi khác nhau, mỗi bộ gold cần định nghĩa và người phụ trách riêng."),
    soDo(`A[Raw delivery] --> B[Bronze records]
  B --> C[Silver events]
  C --> D[Gold daily totals]`,
      `A[Lô gốc raw] --> B[Bản ghi bronze]
  B --> C[Sự kiện silver]
  C --> D[Tổng ngày gold]`),
    p("The distinction becomes useful when an analyst asks why a chart changed. You can trace a gold total to the silver rows, then find the bronze delivery record and the raw input that produced it.",
      "Phân biệt ấy hữu ích khi nhà phân tích hỏi vì sao biểu đồ đổi. Bạn có thể lần từ tổng gold về hàng silver rồi tìm bản ghi lô bronze và đầu vào raw đã tạo ra nó."),
    p("If you join a team using Databricks’ medallion terminology, you may hear people call the original delivery bronze. In that convention bronze is where raw data lives. We give the original file its own raw area here so you can see exactly which bytes to replay when a parser gets a date wrong.",
      "Khi vào đội dùng cách gọi medallion của Databricks, bạn có thể nghe họ gọi ngay lô gốc là bronze. Theo cách ấy, bronze chính là nơi giữ dữ liệu thô. Khoá này tách riêng vùng raw để khi bộ đọc hiểu sai ngày, bạn thấy rõ cần lấy lại đúng tệp nào để chạy lại."),
    h("Write the date into the path",
      "Ghi ngày vào đường dẫn"),
    p(
      "Run the script with Python and DuckDB beside <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". It uses a temporary local directory as a stand-in for object storage. S3 and R2 access are for reading only here and were not run.",
      "Chạy script bằng Python và DuckDB cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Script dùng thư mục tạm cục bộ thay kho đối tượng. Phần truy cập S3 và R2 ở đây chỉ để đọc hiểu, chưa chạy."),
    p("Parquet stores values by column and carries the types needed to read them back. DuckDB can write separate Parquet files for groups of rows sharing a partition value. The convention that places a column name and value in a directory name is called Hive partitioning.",
      "Parquet lưu giá trị theo cột và mang theo kiểu cần để đọc lại. DuckDB có thể ghi tệp Parquet riêng cho nhóm hàng cùng giá trị phân vùng. Quy ước đặt tên cột và giá trị trong tên thư mục gọi là phân vùng Hive (Hive partitioning)."),
    chay(`import duckdb
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(dir='.') as root:
    duckdb.sql(f"""COPY (
        SELECT event_id, lab_id, event_name, event_at,
               event_at::DATE AS day
        FROM read_csv_auto('events.csv')
    ) TO '{root}/silver' (FORMAT PARQUET, PARTITION_BY (day), PER_THREAD_OUTPUT false)""")
    files = sorted(Path(root).rglob('*.parquet'))
    print(len(files), files[0].parent.name, files[-1].parent.name)
    data = duckdb.sql(f"""SELECT day, count(*), count(DISTINCT event_id)
        FROM read_parquet('{root}/silver/*/*.parquet', hive_partitioning=true)
        WHERE day BETWEEN DATE '2026-09-01' AND DATE '2026-09-03'
        GROUP BY day ORDER BY day""")
    for row in data.fetchall():
        print(*row)`,
      `91 day=2026-09-01 day=2026-11-30
2026-09-01 221 221
2026-09-02 249 249
2026-09-03 203 203`, "python"),
    p("Why start with a temporary directory? If you reuse yesterday’s output, a second run can leave you wondering whether the 221 events came from one delivery or two. The copy reads the CSV, keeps the fields needed for the chart and leaves out the user identifier. It takes the date from the event time, which works here because the sample uses one clock throughout.",
      "Vì sao bắt đầu bằng thư mục tạm? Nếu dùng lại đầu ra hôm qua, khi chạy lần hai bạn sẽ phải đoán 221 sự kiện đến từ một lô hay hai. Lệnh sao chép đọc CSV, giữ những trường biểu đồ cần và bỏ mã người dùng. Nó lấy ngày từ lúc xảy ra sự kiện vì cả bộ mẫu dùng chung một đồng hồ."),
    p("The partition clause sends each row to the directory for its date. We turn off separate output per thread because we want to compare dates without multiplying files by the number of writers. After sorting the paths, the script shows the two ends of the range. The wildcard then lets DuckDB find the files, and the Hive option turns the directory names back into a date column for the filter.",
      "Mệnh đề phân vùng đưa từng hàng vào thư mục của ngày tương ứng. Ta tắt chế độ xuất riêng từng luồng vì muốn so các ngày mà không làm số tệp tăng theo số luồng ghi. Sau khi xếp đường dẫn, script in hai đầu khoảng ngày. Ký tự đại diện giúp DuckDB tìm tệp, còn tuỳ chọn Hive biến tên thư mục thành cột ngày để lọc."),
    p("All ninety-one days have data in this run. The first day has 221 rows and 221 distinct event identifiers, and the following two dates also agree on their two counts. This check catches duplicates within each day, although a repeated identifier under a different date would need a check across the entire dataset.",
      "Cả 91 ngày đều có dữ liệu trong lần chạy này. Ngày đầu có 221 hàng và 221 mã sự kiện phân biệt, hai ngày tiếp theo cũng khớp hai số đếm. Phép kiểm bắt trùng trong ngày, còn mã lặp dưới ngày khác cần kiểm toàn bộ dữ liệu."),
    p("The writer also needs a plan for the first day of a new month. A batch received shortly after midnight may contain yesterday’s final events as well as today’s first ones. If the job replaces an entire partition using just that batch, yesterday’s earlier records disappear. Rebuild each affected date from all its inputs, or use a table format that can track the new files alongside the old ones.",
      "Bên ghi cũng cần kế hoạch cho ngày đầu tháng mới. Lô nhận ngay sau nửa đêm có thể chứa cả sự kiện cuối hôm qua lẫn sự kiện đầu hôm nay. Nếu việc chạy thay nguyên phân vùng chỉ bằng lô ấy, bản ghi trước đó của hôm qua sẽ biến mất. Dựng lại từng ngày bị ảnh hưởng từ mọi đầu vào hoặc dùng định dạng bảng theo dõi được tệp mới cùng tệp cũ."),
    p("One way to test the plan is to repeat the same delivery and compare the list of identifiers with the first run. Checking the day total alone could miss an event that was replaced by another one.",
      "Một cách thử là gửi lại cùng lô rồi so danh sách mã với lượt đầu. Chỉ kiểm tổng ngày có thể bỏ sót trường hợp một sự kiện bị thay bằng sự kiện khác."),
    h("The cost of a thousand tiny objects",
      "Cái giá của nghìn đối tượng nhỏ"),
    p("Imagine receiving a new file every minute for every active room. A query that needs one day might spend most of its time listing keys, opening objects and reading file metadata. Combining small files into larger ones, a process called compaction, reduces that overhead while preserving the logical rows.",
      "Hình dung mỗi phút nhận một tệp mới cho từng phòng hoạt động. Truy vấn cần một ngày có thể mất phần lớn thời gian liệt kê khoá, mở đối tượng và đọc siêu dữ liệu. Gom tệp nhỏ thành tệp lớn hơn gọi là compaction, giúp giảm chi phí ấy mà vẫn giữ các hàng logic."),
    loi("A developer appends a compacted file alongside the originals so readers can switch gradually. The existing wildcard now reads both copies and doubles the total. Publish a complete replacement under a separate location, check the counts, then switch readers to the new version before retiring the old one.",
      "Lập trình viên thêm tệp đã gom cạnh bản gốc để người đọc chuyển dần. Ký tự đại diện hiện tại đọc cả hai bản và làm tổng tăng gấp đôi. Công bố bản thay thế đầy đủ ở vị trí riêng, kiểm số đếm rồi chuyển người đọc sang phiên bản mới trước khi bỏ bản cũ."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Change the partition expression to the first day of each month and show all monthly counts. Keep the distinct identifier check.","Đổi biểu thức phân vùng thành ngày đầu mỗi tháng rồi hiện mọi số đếm tháng. Giữ phép kiểm mã phân biệt."],
    ["Run the script twice and compare the total and the number of files. Explain what happens to a query for September second if it filters only on the new partition value.","Chạy script hai lần rồi so tổng và số tệp. Giải thích chuyện gì xảy ra với truy vấn ngày 2 tháng chín nếu chỉ lọc giá trị phân vùng mới."],
  ],
  giai: [
    p("The script changes the expression for the partition and removes the three-day restriction. The field still has the name <code>day</code> for comparison, although a production dataset should call it <code>month_start</code>.",
      "Script đổi biểu thức phân vùng và bỏ giới hạn ba ngày. Trường vẫn mang tên <code>day</code> để so sánh, còn bộ dữ liệu thật nên gọi là <code>month_start</code>."),
    chay(`import duckdb
from pathlib import Path
from tempfile import TemporaryDirectory

with TemporaryDirectory(dir='.') as root:
    duckdb.sql(f"""COPY (
        SELECT event_id, lab_id, event_name, event_at,
               date_trunc('month', event_at)::DATE AS day
        FROM read_csv_auto('events.csv')
    ) TO '{root}/silver' (FORMAT PARQUET, PARTITION_BY (day), PER_THREAD_OUTPUT false)""")
    files = sorted(Path(root).rglob('*.parquet'))
    print(len(files), files[0].parent.name, files[-1].parent.name)
    data = duckdb.sql(f"""SELECT day, count(*), count(DISTINCT event_id)
        FROM read_parquet('{root}/silver/*/*.parquet', hive_partitioning=true)
        WHERE day IS NOT NULL
        GROUP BY day ORDER BY day""")
    for row in data.fetchall():
        print(*row)`,
      `3 day=2026-09-01 day=2026-11-01
2026-09-01 6622 6622
2026-10-01 6836 6836
2026-11-01 6542 6542`, "python"),
    p("The counts add up to 20,000 across three files on this run. The September file contains every day in the month, so a reader needs a separate event time condition to isolate the second. For daily investigations I would keep the daily layout until measurement showed that opening files dominated the cost.",
      "Các số đếm cộng thành 20.000 trên ba tệp ở lượt này. Tệp tháng chín chứa mọi ngày trong tháng nên người đọc cần điều kiện riêng trên giờ sự kiện để tách ngày 2. Với điều tra từng ngày tôi giữ bố trí ngày tới khi số đo cho thấy mở tệp chiếm phần lớn chi phí."),
  ],
  tuKiem: [
    [["Why retain the raw delivery?","Vì sao giữ lô gốc?"],
      ["A parser can misinterpret a field and lose information. The original bytes let you correct the parser and reproduce the affected records.","Bộ đọc có thể hiểu sai một trường và làm mất thông tin. Byte gốc giúp sửa bộ đọc và dựng lại bản ghi bị ảnh hưởng."]],
    [["Does a slash in an object key create a real directory?","Dấu gạch trong khoá có tạo thư mục thật không?"],
      ["The slash is a character in the key. Tools use the shared prefix to present related objects together.","Dấu gạch là ký tự trong khoá. Công cụ dùng tiền tố chung để trình bày các đối tượng liên quan cùng nhau."]],
    [["Where does an event received tomorrow belong?","Sự kiện nhận ngày mai thuộc đâu?"],
      ["Suppose a student presses Submit at 23:59 and the receiver gets it at 00:01. We put the event under yesterday in silver so the activity chart stays accurate, while the raw delivery can be filed under today.","Giả sử sinh viên nhấn Gửi lúc 23:59 và bên nhận có tin lúc 00:01. Ta xếp sự kiện vào ngày hôm qua ở silver để biểu đồ hoạt động đúng giờ, còn lô gốc có thể lưu theo ngày hôm nay."]],
    [["Why avoid a partition for each user?","Vì sao tránh chia mỗi người một phân vùng?"],
      ["Many users contribute very few rows, which can leave many tiny files. It also puts identifiers into paths that may appear in logs.","Nhiều người chỉ góp vài hàng nên có thể để lại rất nhiều tệp nhỏ. Cách ấy còn đưa mã người dùng vào đường dẫn có thể xuất hiện trong nhật ký."]],
  ],
  phongVan: [
    [["How do you choose a partition size?","Bạn chọn kích thước phân vùng thế nào?"],
      ["“I’d look at the dates people filter on and how much data lands per day. I’d test the common query on daily and monthly layouts, counting opened files and bytes read. Then I’d check whether the writer can keep files reasonably large.”","“Em xem người dùng lọc ngày nào và mỗi ngày có bao nhiêu dữ liệu. Em thử truy vấn phổ biến trên bố trí ngày và tháng, đếm tệp mở và byte đọc. Sau đó em kiểm bên ghi có giữ được tệp đủ lớn không.”"]],
    [["How would you replay yesterday’s delivery?","Bạn nạp lại lô hôm qua thế nào?"],
      ["“I’d find the original delivery identifier and rebuild the affected dates separately. Before publishing, I’d compare the event identifiers and totals with the old version. If a correction moves an event between dates, I’d replace both dates together.”","“Em tìm mã lô gốc rồi dựng lại riêng các ngày bị ảnh hưởng. Trước khi công bố em so mã sự kiện và tổng với bản cũ. Nếu bản sửa chuyển sự kiện sang ngày khác, em thay cả hai ngày cùng lúc.”"]],
  ],
  tiep: link("data-engineering", "dataeng-5-2-table-format", "5.2 — Table formats", "5.2 — Định dạng bảng"),
  lien: [
    link("data-engineering", "dataeng-1-3-dinh-dang", "File formats", "Định dạng tệp"),
    link("privacy-data-law", "pdl-5-2-toi-thieu", "Data minimisation", "Tối thiểu hoá dữ liệu"),
  ],
});
