import { bai, p, h, soDo, loi, link, chay } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["A colleague sends the monthly bookings as a spreadsheet export. The next day a service sends the same information with an extra field, and a report silently reads a room number as a user number. You’ll choose a file format for each handoff and inspect a file closely enough to tell which parts a query can skip.",
      "Đồng nghiệp gửi lượt đặt trong tháng bằng tệp xuất từ bảng tính. Hôm sau một dịch vụ gửi cùng thông tin nhưng thêm một trường, khiến báo cáo âm thầm đọc mã phòng thành mã người dùng. Bạn sẽ chọn định dạng cho từng lần giao dữ liệu và đọc cấu trúc tệp để biết truy vấn có thể bỏ qua phần nào."],
  noiDung: [
    h("What does the sender promise?",
      "Bên gửi hứa điều gì?"),
    p("Suppose the sender inserts a room number just before the user number. Both look like integers, so how would your import know which one to use? A schema gives the fields names and types, and an importer that checks those names can reject a file that no longer matches the agreed layout. The schema can also say whether a value may be absent, but you’ll still need to ask the sender what an empty cell means.",
      "Giả sử bên gửi chèn mã phòng ngay trước mã người dùng. Cả hai đều trông như số nguyên, vậy chương trình nhập biết lấy số nào bằng cách nào? Lược đồ (schema) ghi tên và kiểu từng trường, giúp chương trình kiểm tên để từ chối tệp đã lệch cách xếp hai bên thống nhất. Lược đồ còn có thể cho biết trường nào được phép thiếu, nhưng bạn vẫn phải hỏi bên gửi ô trống nghĩa là gì."),
    p("Start with the booking header in " + lab[0] + ".",
      "Bạn bắt đầu từ dòng tên cột của tệp đặt phòng trong " + lab[1] + "."),
    p("CSV gives you a row of text with separators and usually a header. The reader has to decide whether a token like 001 is a number or a code whose leading zeros matter. When someone changes the order of the fields, a reader using positions can produce convincing but incorrect results.",
      "CSV cho bạn dòng văn bản có dấu phân cách và thường có dòng tên cột. Bộ đọc phải quyết định 001 là số hay mã cần giữ các số 0 ở đầu. Khi ai đó đổi thứ tự trường, bộ đọc dựa vào vị trí có thể tạo kết quả nhìn rất hợp lý mà lại sai."),
    p("For a small handoff, agree on the encoding, separator, quoting rules and treatment of empty cells. A room name containing a comma needs quoting, and a name containing a line break can span two physical lines. Use a CSV parser to count records because counting newlines can give the wrong answer.",
      "Với lần giao nhỏ, hai bên thống nhất bảng mã, dấu phân cách, quy tắc đặt ngoặc kép và cách xử lý ô trống. Tên phòng có dấu phẩy cần đặt trong ngoặc kép, còn tên có ký tự xuống dòng có thể trải trên hai dòng văn bản. Bạn dùng bộ phân tích CSV để đếm bản ghi vì đếm ký tự xuống dòng có thể cho số sai."),
    p("JSON pairs field names with values and can nest a list of equipment inside a booking. If each line holds one complete JSON object, a receiver can process records as they arrive, a convention called newline-delimited JSON. The text distinguishes numbers from strings, yet it still takes an agreement to decide whether a missing equipment list means unknown or empty.",
      "JSON ghép tên trường với giá trị và có thể lồng danh sách thiết bị vào lượt đặt. Khi mỗi dòng chứa một đối tượng JSON hoàn chỉnh, bên nhận xử lý được từng bản ghi khi nó tới, quy ước gọi là JSON phân tách bằng dòng mới. Văn bản phân biệt số với chuỗi, nhưng hai bên vẫn phải thống nhất danh sách thiết bị vắng mặt nghĩa là chưa biết hay trống."),
    h("When the reader wants just two columns",
      "Khi bên đọc chỉ cần hai cột"),
    p("Imagine opening the booking file just to total completed fees. Parquet lets the reader fetch the status and fee columns without decoding the other seven, because it stores each typed column separately inside a batch of records called a row group. The file includes a map of those chunks, part of the descriptive information called metadata, so the reader knows where to look.",
      "Bạn hình dung mình mở tệp đặt phòng chỉ để cộng phí lượt hoàn tất. Parquet cho phép bộ đọc lấy cột trạng thái và phí mà khỏi giải mã bảy cột còn lại, vì trong mỗi nhóm dòng (row group) nó lưu riêng từng cột có kiểu dữ liệu rõ ràng. Tệp còn ghi vị trí từng phần trong siêu dữ liệu (metadata), nhờ vậy bộ đọc biết phải tìm ở đâu."),
    p("ORC also stores data by column and divides a file into sections called stripes. If the tools that write and query your existing tables already handle ORC well, keeping it can save a conversion. For a fresh analytical dataset, Parquet is a practical default because many readers can select its columns and use its statistics.",
      "ORC cũng lưu theo cột và chia tệp thành các phần gọi là stripe. Nếu công cụ ghi và truy vấn bảng hiện tại đều xử lý ORC tốt, giữ nguyên định dạng giúp tiết kiệm một lần chuyển đổi. Với bộ dữ liệu phân tích mới, Parquet là lựa chọn mặc định thực dụng vì nhiều bộ đọc chọn được cột và dùng được thống kê của nó."),
    p("Avro takes a record-oriented approach. Its object container file includes the writer’s schema, so a reader can interpret records written before a field was added. With compatible schemas, a reader can supply a default for a newly introduced field, a useful property when producers and consumers deploy on different days.",
      "Avro tổ chức dữ liệu theo bản ghi. Tệp chứa đối tượng của nó mang lược đồ bên ghi, nên bên đọc có thể hiểu bản ghi được viết trước khi thêm trường mới. Với hai lược đồ tương thích, bên đọc có thể cấp giá trị mặc định cho trường mới, hữu ích khi hai bên triển khai vào những ngày khác nhau."),
    p("A stream of individual Avro messages may use a separate service to keep schemas and put only an identifier in each message. Before saving those messages for later, check that you can still retrieve the corresponding definitions. A file that survives longer than its schema can become very difficult to decode.",
      "Luồng thông điệp Avro riêng lẻ có thể dùng dịch vụ khác để giữ lược đồ và chỉ đặt mã vào từng thông điệp. Trước khi lưu thông điệp lâu dài, bạn kiểm tra sau này còn lấy được định nghĩa tương ứng không. Tệp sống lâu hơn lược đồ của nó có thể rất khó giải mã."),
    soDo("A[File metadata] --> B[Choose possible groups] --> C[Read requested columns] --> D[Test individual rows]",
      "A[Siêu dữ liệu tệp] --> B[Chọn nhóm có thể khớp] --> C[Đọc cột cần dùng] --> D[Kiểm từng dòng]"),
    h("Reading the boundaries",
      "Đọc ranh giới"),
    p("To see the boundaries on a small file, start by copying the bookings in identifier order and ask for groups of 2,048 rows. The next query reads the file’s metadata and selects the group number, size and two extremes. Since each column has its own statistics, the filter keeps only those for the booking identifier before the final sort puts the groups in file order.",
      "Để thấy ranh giới trên tệp nhỏ, bạn chép lượt đặt theo thứ tự mã rồi yêu cầu nhóm 2.048 dòng. Truy vấn tiếp đọc siêu dữ liệu để lấy số thứ tự nhóm, kích thước và hai đầu mút. Vì mỗi cột có thống kê riêng, bộ lọc chỉ giữ thống kê của mã đặt rồi bước cuối sắp nhóm theo thứ tự trong tệp."),
    chay(`python sql.py <<'SQL'
COPY (SELECT * FROM read_csv('bookings.csv') ORDER BY booking_id)
TO 'by_id.parquet' (FORMAT PARQUET, ROW_GROUP_SIZE 2048);
SELECT row_group_id, row_group_num_rows AS n,
       stats_min_value AS low_id, stats_max_value AS high_id
FROM parquet_metadata('by_id.parquet')
WHERE path_in_schema = 'booking_id'
ORDER BY row_group_id;
SQL`,
      `row_group_id,n,low_id,high_id
0,2048,1,2048
1,2048,2049,4096
2,904,4097,5000`, 'bash'),
    p("The two statistics give the smallest and largest identifier in each group. A query for booking 4,300 can rule out the first two groups without reading their booking records. This is called row group pruning, and it works when the reader can use the available statistics to prove a group has no match.",
      "Hai số thống kê cho biết mã nhỏ nhất và lớn nhất trong từng nhóm. Truy vấn tìm lượt 4.300 có thể loại hai nhóm đầu mà khỏi đọc bản ghi đặt phòng trong đó. Việc này gọi là loại nhóm dòng (row group pruning), thực hiện được khi bộ đọc dùng thống kê sẵn có để chứng minh một nhóm không có dòng khớp."),
    p("What if the request spans the boundary? The next filter includes both endpoints, so the first two groups remain candidates. The query selects three columns and orders the four matching rows by identifier.",
      "Nếu yêu cầu đi qua ranh giới thì sao? Bộ lọc tiếp theo lấy cả hai đầu mút nên hai nhóm đầu đều có thể chứa kết quả. Truy vấn chọn ba cột rồi sắp bốn dòng khớp theo mã."),
    chay(`python sql.py <<'SQL'
SELECT booking_id, status, fee_vnd
FROM read_parquet('by_id.parquet')
WHERE booking_id BETWEEN 2047 AND 2050
ORDER BY booking_id;
SQL`,
      `booking_id,status,fee_vnd
2047,cancelled,0
2048,completed,30000
2049,completed,60000
2050,completed,60000`, 'bash'),
    p("Notice how the status changes between the first two records. The identifier range helped us locate the records, but only reading the status column could tell us which one was cancelled. Choosing a sort order is a bet about which filters people will use most often.",
      "Bạn để ý trạng thái đổi giữa hai bản ghi đầu. Khoảng mã giúp định vị bản ghi, nhưng phải đọc cột trạng thái mới biết lượt nào bị huỷ. Chọn thứ tự sắp xếp là dự đoán người dùng sẽ lọc theo điều kiện nào nhiều nhất."),
    loi("A developer sees a minimum of 1 and a maximum of 2,048 and assumes every identifier between them is present. A deleted booking can leave a gap without changing either extreme. Use the range to exclude impossible matches and inspect actual records to establish presence.",
      "Lập trình viên thấy giá trị nhỏ nhất là 1, lớn nhất là 2.048 rồi tưởng mọi mã ở giữa đều có mặt. Lượt đặt bị xoá có thể để lại khoảng trống mà không đổi hai đầu. Bạn dùng khoảng để loại trường hợp bất khả thi rồi xem bản ghi thực để xác nhận có mặt."),
    h("How large should a group be?",
      "Nên gom nhóm lớn đến đâu?"),
    p("Imagine that the whole file fits in a single group. A reader looking for booking 4,300 could still skip unused columns, but the identifier range would cover every booking. Smaller groups give the reader a chance to reject more records before decoding them, especially when identifiers arrive in order.",
      "Bạn hình dung cả tệp vừa trong một nhóm. Bộ đọc tìm lượt 4.300 vẫn bỏ được cột thừa nhưng khoảng mã sẽ bao phủ mọi lượt đặt. Nhóm nhỏ hơn cho bộ đọc cơ hội loại thêm nhiều bản ghi trước khi giải mã, nhất là khi mã đến theo thứ tự."),
    p("Why stop at groups of a few thousand instead of making a group for every booking? Every group needs its own descriptive information, and the reader has to examine that information before deciding what to fetch. Repeated values also have fewer neighbours to compress together when you split them into tiny pieces.",
      "Vì sao dừng ở nhóm vài nghìn dòng thay vì mỗi lượt đặt một nhóm? Mỗi nhóm cần thông tin mô tả riêng và bộ đọc phải xem thông tin ấy trước khi biết cần lấy gì. Giá trị lặp cũng có ít hàng xóm để nén chung hơn khi bạn chia thành mảnh nhỏ."),
    p("For larger files, DuckDB recommends roughly 100,000 to one million rows per group. Why does that matter for speed? DuckDB splits a Parquet scan across workers by row group, so a single enormous group leaves just one worker scanning that file. Our groups are deliberately small because the entire LabFlow sample has only 5,000 bookings.",
      "Với tệp lớn, DuckDB khuyên dùng khoảng 100.000 đến một triệu dòng mỗi nhóm. Kích thước ấy ảnh hưởng đến tốc độ thế nào? DuckDB chia lượt quét Parquet cho các luồng theo nhóm dòng, nên tệp chỉ có một nhóm khổng lồ sẽ chỉ có một luồng quét tệp ấy. Ta cố ý chọn nhóm nhỏ vì cả mẫu LabFlow chỉ có 5.000 lượt đặt."),
  ],
  may: true, phut: 25,
  viec: [
    ["Write a second Parquet file ordered by status and then identifier. Inspect the status boundaries of the three groups and predict which ones could contain pending bookings.",
      "Ghi tệp Parquet thứ hai theo trạng thái rồi mã đặt. Xem ranh giới trạng thái của ba nhóm và dự đoán nhóm nào có thể chứa lượt đang chờ."],
    ["Query the pending count and sum of fees. Explain why the size of the candidate group differs from the number of matches.",
      "Truy vấn số lượt đang chờ và tổng phí. Giải thích vì sao kích thước nhóm có thể khớp khác số lượt thực sự khớp."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
COPY (SELECT * FROM read_csv('bookings.csv') ORDER BY status, booking_id)
TO 'by_status.parquet' (FORMAT PARQUET, ROW_GROUP_SIZE 2048);
SELECT row_group_id, row_group_num_rows AS n,
       stats_min_value AS low_status, stats_max_value AS high_status
FROM parquet_metadata('by_status.parquet') WHERE path_in_schema = 'status'
ORDER BY row_group_id;
SQL`,
      `row_group_id,n,low_status,high_status
0,2048,cancelled,completed
1,2048,completed,completed
2,904,completed,pending`, 'bash'),
    p("The second copy puts all rows with the same status together and uses the identifier to order ties. This time the metadata query looks at the status column, so the first two groups end at completed, which sorts before pending. Only the third range can contain pending rows, and its lower bound tells you it contains other rows too.",
      "Bản chép thứ hai đặt các dòng cùng trạng thái cạnh nhau rồi dùng mã đặt để sắp thứ tự trong nhóm. Lần này truy vấn siêu dữ liệu xem cột trạng thái, nên bạn thấy hai nhóm đầu kết thúc ở completed, đứng trước pending. Chỉ nhóm thứ ba có thể chứa lượt đang chờ và cận dưới cho biết nhóm còn chứa cả dòng khác."),
    chay(`python sql.py <<'SQL'
SELECT status, count(*) AS n, sum(fee_vnd) AS fees
FROM read_parquet('by_status.parquet')
WHERE status = 'pending' GROUP BY status ORDER BY status;
SQL`,
      `status,n,fees
pending,145,8790000`, 'bash'),
    p("The filter finds 145 matches among 904 candidates. The fee total is the value of those requests at their current prices, so the manager should keep it out of completed revenue.",
      "Bộ lọc tìm 145 dòng khớp trong 904 ứng viên. Tổng phí là giá trị các yêu cầu ấy theo giá hiện tại, nên quản lý cần để riêng ngoài doanh thu hoàn tất."),
  ],
  tuKiem: [
    [["Why can a CSV import lose leading zeros?",
      "Vì sao nhập CSV có thể mất số 0 đầu mã?"],
     ["The reader may infer an integer from the text. Declare the field as a string when its spelling carries meaning.",
      "Bộ đọc có thể suy ra kiểu số nguyên từ văn bản. Bạn khai kiểu chuỗi khi cách viết mã có ý nghĩa."]],
    [["Does a Parquet schema define revenue?",
      "Lược đồ Parquet có định nghĩa doanh thu không?"],
     ["It describes the storage type of the fee. The rule selecting completed bookings belongs in the business definition.",
      "Nó mô tả kiểu lưu phí. Quy tắc chọn lượt hoàn tất nằm trong định nghĩa nghiệp vụ."]],
    [["Why might a reader scan all groups?",
      "Vì sao bộ đọc có thể quét hết nhóm?"],
     ["Statistics may be missing or every range may overlap the filter. Either way the reader lacks proof that a group can be skipped.",
      "Có thể thiếu thống kê hoặc mọi khoảng đều giao với bộ lọc. Cả hai trường hợp đều thiếu căn cứ để bỏ qua nhóm."]],
    [["When is Avro useful?",
      "Khi nào Avro hữu ích?"],
     ["It suits record exchange between services that evolve independently. Compatible writer and reader schemas let a consumer interpret earlier records.",
      "Nó hợp trao đổi bản ghi giữa dịch vụ phát triển độc lập. Lược đồ tương thích cho phép bên nhận hiểu bản ghi cũ."]],
  ],
  phongVan: [
    [["Which format would you choose for a year of reports?",
      "Bạn chọn định dạng nào cho một năm báo cáo?"],
     ["“I’d start with Parquet and check the filters people actually use. If most queries ask about a month, I’d group nearby dates together and verify the boundaries.”",
      "“Em bắt đầu với Parquet rồi kiểm tra bộ lọc người dùng thực sự dùng. Nếu đa số hỏi theo tháng, em xếp ngày gần nhau rồi kiểm tra ranh giới.”"]],
    [["How do you handle a changed export?",
      "Bạn xử lý tệp xuất thay đổi thế nào?"],
     ["“I’d compare the fields and types with the agreed schema before loading it. If a required field moved or changed meaning, I’d check with the sender and replay from the original file.”",
      "“Em so trường và kiểu với lược đồ đã thống nhất trước khi nạp. Nếu trường bắt buộc đổi vị trí hay ý nghĩa, em hỏi bên gửi rồi chạy lại từ tệp gốc.”"]],
  ],
  tiep: link("data-engineering", "dataeng-1-4-duckdb", "1.4 — DuckDB: analytics on your laptop", "1.4 — DuckDB: phân tích ngay trên laptop"),
  lien: [
    link("python", "py-6-1-uv", "Virtual environments and uv", "Môi trường ảo và uv"),
    link("data-engineering", "dataeng-1-2-theo-cot", "1.2 — Row stores vs column stores", "1.2 — Lưu theo dòng và lưu theo cột"),
  ],
});
