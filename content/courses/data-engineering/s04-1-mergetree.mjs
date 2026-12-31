import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The support team opens a chart for Lab 7 and waits while ClickHouse looks through months of activity. The analyst who built it already sorted the results by time, so why does the database still have so much work to do? You’ll build two copies of the same event table, change the order on disk and measure the work behind one number.","Đội hỗ trợ mở biểu đồ phòng 7 rồi chờ ClickHouse dò qua mấy tháng hoạt động. Người viết báo cáo đã sắp kết quả theo giờ, sao máy vẫn phải đọc nhiều thế? Bạn sẽ dựng hai bản của cùng bảng sự kiện, đổi thứ tự lưu trên đĩa và đo lượng việc đằng sau một con số."],
  noiDung: [
    h("What the reader needs to find",
      "Người đọc cần tìm gì?"),
    p("A student says the booking form stopped responding in October. Before looking at individual requests, the engineer wants to know how much activity there was in that room during the month. A view, a form opening and a submission are three different events, and all three count towards this particular workload.",
      "Một sinh viên báo biểu mẫu đặt phòng bị đơ trong tháng mười. Trước khi xem từng yêu cầu, kỹ sư muốn biết phòng ấy có bao nhiêu hoạt động trong tháng. Xem phòng, mở biểu mẫu và gửi yêu cầu là ba sự kiện khác nhau, ở đây ta đếm cả ba."),
    p("Imagine the records in a paper ledger. If each room gets its own section and entries within a section run by date, you can turn straight to room seven and stop when you reach November. If the ledger runs by date first, you have to visit every October page because room seven could appear anywhere on it.",
      "Hình dung bạn đang tra sổ giấy. Nếu mỗi phòng có một phần riêng và từng phần ghi theo ngày, bạn mở thẳng tới phòng 7 rồi dừng khi gặp tháng mười một. Nếu sổ xếp theo ngày trước, bạn phải xem từng trang tháng mười vì phòng 7 có thể xuất hiện ở bất cứ đâu."),
    p("The same choice appears in the table definition. ClickHouse calls the tuple after <code>ORDER BY</code> the sorting key, and compares its fields from left to right. The clause at the end of a query sorts the rows you return, so adding it to the chart cannot rearrange a single stored record.",
      "Bạn chọn thứ tự ấy ngay khi định nghĩa bảng. ClickHouse gọi bộ giá trị sau <code>ORDER BY</code> là khoá sắp xếp (sorting key) và so từng trường từ trái sang phải. Mệnh đề ở cuối truy vấn chỉ sắp hàng trả về, nên thêm nó vào biểu đồ chẳng đổi vị trí bản ghi nào trên đĩa."),
    h("What happens when two batches arrive",
      "Khi hai lô đến, chuyện gì xảy ra?"),
    p("A table engine decides how a table stores and reads data. With the MergeTree engine, an insert writes one or more independently sorted pieces called parts. Each part has its own files and index, so the next batch can land without rewriting the first one.",
      "Bộ máy bảng (table engine) quyết định cách lưu và đọc dữ liệu. Với MergeTree, một lần chèn tạo một hoặc nhiều mảnh đã sắp riêng gọi là part. Mỗi part có tệp và chỉ mục riêng nên lô tiếp theo có thể vào mà chẳng cần ghi lại lô đầu."),
    p("Suppose the first batch contains events from rooms one through ten and the second contains a late event from room seven. The reader checks both parts for room seven, even though each part is sorted. Later a background merge reads selected parts in order, writes a larger sorted part and replaces the inputs for new readers.",
      "Giả sử lô đầu có sự kiện từ phòng 1 đến phòng 10, lô sau có một sự kiện đến muộn của phòng 7. Người đọc phải tìm phòng 7 trong cả hai part dù từng part đã xếp thứ tự. Sau đó tiến trình gộp nền (background merge) đọc các part được chọn theo thứ tự, ghi part lớn hơn rồi dùng nó thay các part đầu vào cho lượt đọc mới."),
    soDo(`A[Batch one] --> B[Sorted part]
  C[Late batch] --> D[Sorted part]
  B --> E[Background merge]
  D --> E`,
      `A[Lô đầu] --> B[Part đã xếp]
  C[Lô muộn] --> D[Part đã xếp]
  B --> E[Gộp nền]
  D --> E`),
    p("Merging costs disk bandwidth and needs space for the new files while the old ones are still in use. A stream of single-row inserts can create parts faster than the server can combine them. Before adding hardware, check whether the sender could collect a few seconds of events and write a batch instead.",
      "Gộp tốn băng thông đĩa và cần chỗ cho tệp mới trong khi tệp cũ vẫn đang được dùng. Nếu cứ chèn từng hàng, số part có thể tăng nhanh hơn tốc độ gộp. Trước khi thêm máy, bạn thử xem bên gửi có gom được sự kiện trong vài giây rồi ghi thành lô không."),
    h("How a short index saves a long read",
      "Chỉ mục ngắn giúp tránh đọc dài ra sao?"),
    p("Within each part the engine reads groups of neighbouring rows called granules. A sparse primary index stores key values at marks along the sorted data, rather like the first word printed on each dictionary page. It can rule out stretches that cannot contain a match, then the query checks the actual rows in the remaining groups.",
      "Trong từng part, máy đọc theo nhóm hàng liền kề gọi là granule. Chỉ mục chính thưa (sparse primary index) lưu giá trị khoá tại các mốc dọc dữ liệu đã xếp, giống từ đầu trang từ điển. Máy loại những đoạn chắc chắn chẳng có kết quả rồi kiểm từng hàng trong các nhóm còn lại."),
    p("Unless you give a separate primary key, the sorting key supplies it. Here the index can narrow the room first and then the month within that room. The final event identifier breaks ties between events at the same second, but the engine will happily store two records with the very same key.",
      "Nếu bạn không khai báo khoá chính riêng, máy dùng khoá sắp xếp làm khoá chính. Ở đây chỉ mục thu hẹp theo phòng rồi tới tháng trong phòng ấy. Mã sự kiện cuối cùng phân thứ tự các sự kiện cùng giây, nhưng máy vẫn nhận hai bản ghi có khoá giống hệt nhau."),
    loi("A developer puts the unique event identifier first because primary keys worked well for point lookups in the application database. The chart knows the room and the month but has no identifier to search for. With unrelated rooms mixed throughout the key range, the reader may have to visit almost every group.",
      "Lập trình viên đặt mã sự kiện duy nhất lên đầu vì khoá chính từng giúp tra từng bản ghi nhanh trong cơ sở dữ liệu ứng dụng. Biểu đồ chỉ biết phòng và tháng, chẳng có mã để tìm. Các phòng nằm lẫn khắp dải khoá khiến máy có thể phải ghé gần hết các nhóm."),
    p("The choice also affects compression. When neighbouring events share a room, a column containing room numbers has long runs of the same value. That pattern can be cheaper to encode, although the best layout for compression still needs to be tested against the questions people ask every day.",
      "Thứ tự còn ảnh hưởng tới nén. Khi các sự kiện liền nhau thuộc cùng phòng, cột mã phòng có những dải dài cùng giá trị. Kiểu dữ liệu ấy có thể mã hoá gọn hơn, dù bạn vẫn cần thử bố trí tối ưu cho nén với những câu hỏi người dùng đặt ra hằng ngày."),
    h("Measure the work behind the chart",
      "Đo lượng việc phía sau biểu đồ"),
    p(
      "Put the script beside <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + " and run it with Python where the <code>clickhouse</code> executable is available. The local command runs a database in your process without a server. A temporary directory keeps the table between calls and disappears when the script finishes.",
      "Đặt script cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + " rồi chạy bằng Python ở nơi gọi được lệnh <code>clickhouse</code>. Chế độ local chạy cơ sở dữ liệu ngay trong tiến trình, không cần máy chủ. Thư mục tạm giữ bảng giữa các lần gọi và biến mất khi script kết thúc."),
    p("The helper sends SQL to the command and asks for JSON only when measuring a query. The output field <code>rows_read</code> supplies our <code>read_rows</code> measure, the number of input rows read for that query. Keeping just that field and the count lets you compare runs without timing noise.",
      "Hàm phụ gửi SQL vào lệnh và chỉ yêu cầu JSON khi đo truy vấn. Trường <code>rows_read</code> cho ta số hàng đọc <code>read_rows</code> của truy vấn ấy. Chỉ in trường này cùng số đếm giúp bạn so các lượt chạy mà không bị nhiễu bởi thời gian."),
    chay(`import json
import subprocess
from tempfile import TemporaryDirectory

def run(sql):
    return subprocess.check_output(
        ['clickhouse', 'local', '--path', path, '--multiquery', '--query', sql],
        text=True)

def measure(sql):
    result = json.loads(run(sql + ' FORMAT JSON'))
    read_rows = result['statistics']['rows_read']
    print(result['data'][0]['hits'], read_rows)

with TemporaryDirectory(dir='.') as path:
    for key in ['lab_id, event_at, event_id', 'event_at, lab_id, event_id']:
        run(f"""CREATE TABLE traffic (event_id UInt32, lab_id UInt16, event_name String, event_at DateTime('UTC'))
ENGINE = MergeTree
ORDER BY ({key}) SETTINGS index_granularity = 256;
INSERT INTO traffic (event_id, lab_id, event_name, event_at)
SELECT event_id, lab_id, event_name, event_at
FROM file('events.csv', CSVWithNames);""")
        measure("""SELECT count() AS hits FROM traffic
WHERE lab_id = 7 AND event_at >= '2026-10-01' AND event_at < '2026-11-01'""")
        run('DROP TABLE traffic SYNC')`,
      `351 513
351 7168`, "python"),
    p("The loop creates one table at a time with the same four types and the same input. The explicit UTC clock keeps month boundaries identical, while a small granule setting makes the index visible on a tiny dataset. At the usual setting of 8,192 rows per granule, this sample would offer very few chances to skip anything.",
      "Vòng lặp dựng từng bảng với bốn kiểu dữ liệu và đầu vào giống nhau. Ghi rõ giờ UTC giúp ranh giới tháng giống hệt nhau, còn granule nhỏ giúp nhìn thấy tác dụng của chỉ mục trên bộ mẫu. Với mức thường dùng 8.192 hàng mỗi granule, bộ này có rất ít cơ hội bỏ qua dữ liệu."),
    p("The insert maps the named CSV columns to the declared order and leaves out user details. The lower bound includes midnight on October first, and the upper bound excludes November first, so consecutive months never share an event. Each iteration drops the table synchronously before the next definition takes its name.",
      "Lệnh chèn đưa các cột có tên trong CSV vào đúng thứ tự khai báo và bỏ thông tin người dùng. Mốc dưới tính cả nửa đêm đầu tháng mười, mốc trên loại đầu tháng mười một nên hai tháng liền nhau chẳng đếm chung sự kiện nào. Mỗi lượt đợi xoá xong bảng trước khi dùng lại tên ấy."),
    p("Both readers find 351 events. The room-first copy reads 513 rows on this run, while the other reads 7,168 because its October range covers all rooms. Even the better result includes neighbours, which is what you would expect when a mark points to a group rather than a single match.",
      "Hai lượt đều tìm được 351 sự kiện. Bản xếp phòng trước đọc 513 hàng trong lần đo này, bản kia đọc 7.168 vì dải tháng mười chứa mọi phòng. Ngay bản tốt hơn vẫn đọc cả hàng lân cận vì một mốc trỏ đến cả nhóm."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Write down which key you expect to win if the operations team wants every room in October. Keep both table definitions and the same granule setting.","Ghi dự đoán khoá nào thắng nếu đội vận hành muốn xem mọi phòng trong tháng mười. Giữ cả hai định nghĩa bảng và mức granule."],
    ["Remove just the room predicate and run twice. Record both counts and explain why the result should match even if the read totals differ.","Chỉ bỏ điều kiện phòng rồi chạy hai lần. Ghi cả hai số đếm và giải thích vì sao kết quả phải khớp dù lượng đọc khác nhau."],
    ["Choose a key for a dashboard with a hundred room queries per day and one monthly export. Explain what you would measure before committing to it.","Chọn khoá cho bảng điều khiển có trăm lượt hỏi từng phòng mỗi ngày và một lần xuất báo cáo tháng. Nêu phép đo bạn cần trước khi chốt."],
  ],
  giai: [
    p("Replace the call to <code>measure</code> inside the loop with the following call. The output still lists the room-first table first.",
      "Thay lời gọi <code>measure</code> trong vòng lặp bằng đoạn sau. Kết quả vẫn ghi bảng xếp phòng trước ở dòng đầu."),
    chay(`        measure("""SELECT count() AS hits FROM traffic
WHERE event_at >= '2026-10-01' AND event_at < '2026-11-01'""")`,
      `6836 15105
6836 513`, "python"),
    p("The date-first table now gives the engine a single contiguous interval to read. In the other table it has to find the October interval separately for each room, and the ends of those intervals bring extra rows along. For the stated workload I would favour the room-first key, then check the actual distribution of dates and the cost of the export on a larger sample.",
      "Bảng xếp ngày trước giờ cho máy một khoảng liền mạch để đọc. Ở bảng kia máy phải tìm riêng khoảng tháng mười cho từng phòng, hai đầu mỗi khoảng kéo theo hàng thừa. Với khối lượng việc đã nêu, tôi ưu tiên phòng trước rồi kiểm phân bố ngày và chi phí xuất báo cáo trên mẫu lớn hơn."),
  ],
  tuKiem: [
    [["Does sorting prevent duplicate events?","Sắp xếp có ngăn sự kiện trùng không?"],
      ["MergeTree accepts repeated keys. The ordering helps readers find records, but the sender or a separate reconciliation step has to handle repeated deliveries.","MergeTree nhận cả khoá lặp. Thứ tự giúp tìm bản ghi, còn bên gửi hoặc bước đối soát riêng phải xử lý việc giao lặp."]],
    [["Why can a single query read more rows than it counts?","Vì sao truy vấn đọc nhiều hàng hơn số đếm?"],
      ["The index locates candidate groups. Filtering the rows inside those groups removes neighbours that happen to share a page with the matches.","Chỉ mục tìm nhóm có khả năng chứa kết quả. Bước lọc bên trong nhóm loại hàng lân cận nằm chung trang với hàng cần tìm."]],
    [["What does merging change for a reader?","Gộp thay đổi gì với người đọc?"],
      ["A new reader can consult fewer parts after a merge. For ordinary MergeTree the same logical rows remain, so the chart total should stay fixed.","Sau khi gộp, lượt đọc mới có thể tra ít part hơn. Với MergeTree thường, các hàng logic vẫn còn nên tổng trên biểu đồ phải giữ nguyên."]],
    [["Would you use 256 rows per granule everywhere?","Có nên dùng 256 hàng mỗi granule ở mọi nơi?"],
      ["Smaller groups give finer skipping at the cost of more marks and index overhead. The small setting here makes a teaching example visible, so I would test representative data before changing production settings.","Nhóm nhỏ giúp bỏ qua chính xác hơn nhưng tăng số mốc và chi phí chỉ mục. Mức nhỏ ở đây giúp thấy rõ ví dụ nên tôi sẽ thử trên dữ liệu đại diện trước khi đổi cấu hình thật."]],
  ],
  phongVan: [
    [["How would you diagnose a slow chart after a schema change?","Bạn tìm nguyên nhân biểu đồ chậm sau khi đổi lược đồ thế nào?"],
      ["“I’d take the exact filters from the chart and run the old and new layouts on the same input. First I’d check that the totals match, then I’d look at the rows read and the number of parts. If the new key puts an unused field first, I’d test a layout that starts with the most common filter.”","“Em lấy đúng điều kiện lọc của biểu đồ rồi chạy hai cách bố trí trên cùng đầu vào. Em kiểm tổng trước, sau đó xem số hàng đọc và số part. Nếu khoá mới đặt trường chẳng ai lọc lên đầu, em thử bố trí lại với điều kiện phổ biến nhất đứng trước.”"]],
    [["What if the team needs both room history and a global activity feed?","Nếu đội cần cả lịch sử từng phòng lẫn luồng hoạt động chung thì sao?"],
      ["“I’d ask how often each view is opened and how fresh it has to be. A nightly export can afford a wider scan, while a feed refreshed by every operator might deserve another layout. I’d count the extra writes and storage before keeping two copies.”","“Em hỏi tần suất mở từng màn hình và yêu cầu độ mới. Bản xuất mỗi đêm có thể chấp nhận quét rộng, còn màn hình ai cũng làm mới liên tục có thể đáng để bố trí thêm một bản. Em tính lượng ghi và dung lượng tăng thêm trước khi giữ hai bản.”"]],
  ],
  tiep: link("data-engineering", "dataeng-4-2-engines", "4.2 — Table engines", "4.2 — Các bộ máy bảng"),
  lien: [
    link("postgresql", "postgresql-10-1-doc-explain", "Reading EXPLAIN", "Đọc EXPLAIN"),
    link("data-engineering", "dataeng-1-4-duckdb", "DuckDB on your laptop", "DuckDB trên laptop"),
  ],
});
