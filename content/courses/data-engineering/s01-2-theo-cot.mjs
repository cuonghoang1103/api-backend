import { bai, p, h, soDo, loi, link, chay, mau } from './_chung.mjs';

const lab = link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1");

export default bai({
  lead: ["The facilities report has grown from one room to every room in LabFlow. It asks for a status and a fee, yet the application stores seven other values with every booking. You’ll count how much data the report could skip, see why repeated values compress well and set up a fairer comparison between two storage layouts.",
      "Báo cáo vận hành của LabFlow đã mở rộng từ một phòng ra mọi phòng. Báo cáo cần trạng thái và phí, trong khi ứng dụng lưu thêm bảy giá trị cho mỗi lượt đặt. Bạn sẽ đếm lượng dữ liệu có thể bỏ qua, tìm hiểu vì sao các giá trị lặp dễ nén và chuẩn bị phép so sánh công bằng hơn giữa hai cách lưu."],
  noiDung: [
    h("Where does the next value live?",
      "Giá trị kế tiếp nằm ở đâu?"),
    p("At the desk, finding booking 1 is only the beginning. The receptionist also needs to know who booked, when the visit starts and how long it lasts. PostgreSQL normally stores those fields together in a row, so the same page that holds the identifier can supply the rest of the answer. This arrangement is called a row store.",
      "Ở quầy, tìm được lượt 1 mới chỉ là bước đầu. Nhân viên còn cần biết ai đặt, giờ bắt đầu và thời lượng. PostgreSQL thường lưu các trường ấy cạnh nhau trên một dòng, nên trang chứa mã đặt có thể cung cấp luôn phần còn lại của câu trả lời. Cách xếp ấy gọi là lưu theo dòng (row store)."),
    p("A column store puts values from the same field together for a block of records. Now the next value after one fee is likely to be another fee. The engine can read the status and fee blocks for the report and leave the timestamp blocks alone.",
      "Kho lưu theo cột (column store) đặt các giá trị cùng trường cạnh nhau trong một khối bản ghi. Giờ sau một khoản phí thường là khoản phí tiếp theo. Bộ máy có thể đọc các khối trạng thái và phí cho báo cáo rồi bỏ qua các khối thời gian."),
    soDo("A[Booking records] --> B[Status and fee columns] --> C[Keep completed rows] --> D[Add matching fees]",
      "A[Bản ghi đặt phòng] --> B[Cột trạng thái và phí] --> C[Giữ lượt hoàn tất] --> D[Cộng phí tương ứng]"),
    p("To see how the fields line up, open a terminal in the folder containing " + lab[0] + ".",
      "Để thấy các trường khớp nhau thế nào, bạn mở terminal trong thư mục chứa " + lab[1] + "."),
    chay(`python - <<'PY'
import csv
from collections import Counter
with open('bookings.csv') as f:
    rows = list(csv.DictReader(f))
columns = {key: [r[key] for r in rows] for key in rows[0]}
print('cells', len(rows) * len(columns), len(rows) * 2)
for key in ('status', 'booking_id'):
    print(key, len(Counter(columns[key])))
print('fees', sum(int(v) for v, s in zip(columns['fee_vnd'], columns['status'])
                  if s == 'completed'))
PY`,
      `cells 45000 10000
status 4
booking_id 5000
fees 218010000`, 'bash'),
    p("The script opens the CSV and uses its header to name the fields in each dictionary. It then walks through the rows once per field, so the fee at position 0 belongs to the status at position 0. After printing the number of cells and counting distinct values for two fields, it pairs the lists with <code>zip</code> and adds only the fees whose status is completed.",
      "Đoạn mã mở CSV rồi dùng dòng tiêu đề đặt tên trường trong từng từ điển. Sau đó nó duyệt các dòng một lượt cho mỗi trường, nên phí ở vị trí 0 thuộc về trạng thái ở vị trí 0. Sau khi in số ô và đếm giá trị phân biệt của hai trường, nó dùng <code>zip</code> ghép hai danh sách rồi chỉ cộng phí của lượt hoàn tất."),
    p("There are 45,000 cells in the nine fields and 10,000 in the two lists the calculation needs. That ratio describes values, not bytes, because a timestamp and a status can occupy different amounts of space. This Python illustration actually reads every field first, so it demonstrates the layout without saving any disk reads.",
      "Chín trường có 45.000 ô, còn hai danh sách phép tính cần có 10.000 ô. Tỉ lệ ấy mô tả số giá trị chứ chưa cho biết số byte vì thời gian và trạng thái có thể chiếm chỗ khác nhau. Ví dụ Python thực ra đọc hết trường trước, nên nó minh hoạ cách xếp mà chưa tiết kiệm lượt đọc đĩa nào."),
    h("Why repeated values are worth finding",
      "Vì sao nên tìm giá trị lặp?"),
    p("The status list contains only four distinct values. A dictionary encoder can store the four strings once and replace each occurrence with a small integer referring to that dictionary. With 5,000 distinct booking identifiers, the same trick would need a much bigger dictionary and might save little.",
      "Danh sách trạng thái chỉ có bốn giá trị phân biệt. Bộ mã hoá từ điển có thể lưu bốn chuỗi một lần rồi thay mỗi lần xuất hiện bằng số nguyên nhỏ trỏ vào từ điển. Với 5.000 mã đặt khác nhau, cách ấy cần từ điển lớn hơn nhiều và có thể tiết kiệm rất ít."),
    p("Another technique, run-length encoding, records a value and how often it repeats consecutively. A hundred adjacent completed bookings can become one value with a count of one hundred. Sorting by status can make those runs longer, although that order might be inconvenient for reports that focus on a particular date.",
      "Kỹ thuật khác gọi là mã hoá độ dài chuỗi lặp (run-length encoding) lưu giá trị cùng số lần nó lặp liên tiếp. Một trăm lượt hoàn tất liền nhau có thể thành một giá trị kèm số đếm một trăm. Sắp theo trạng thái có thể kéo dài các chuỗi ấy, dù thứ tự đó có thể bất tiện cho báo cáo tập trung vào một ngày cụ thể."),
    p("Compression trades some processor work for fewer bytes to move. If reading from storage is the slow part, spending a little time decoding can make the whole query faster. When all the data is already in memory, the balance can change, which is why a file size alone can’t predict query time.",
      "Nén dùng thêm một phần công sức xử lý để giảm số byte cần chuyển. Nếu đọc từ nơi lưu trữ là bước chậm, bỏ chút thời gian giải mã có thể giúp cả truy vấn nhanh hơn. Khi toàn bộ dữ liệu đã ở trong RAM, cán cân có thể đổi, nên riêng kích thước tệp chưa dự đoán được thời gian truy vấn."),
    h("A batch of values at a time",
      "Xử lý từng nhóm giá trị"),
    p("DuckDB uses vectorized execution, meaning an operator works on a batch of values before handing results to the next operator. A filter can mark the positions of completed bookings in a batch, then the sum can use those positions in the corresponding fee batch. This reduces the overhead of calling an operation for every individual row.",
      "DuckDB thực thi theo vector (vectorized execution), nghĩa là mỗi toán tử xử lý một nhóm giá trị rồi chuyển kết quả sang toán tử kế tiếp. Bộ lọc có thể đánh dấu vị trí lượt hoàn tất trong nhóm, sau đó phép cộng dùng các vị trí ấy ở nhóm phí tương ứng. Nhờ vậy giảm chi phí gọi thao tác cho từng dòng riêng lẻ."),
    p("A column layout helps because values of the same type are close together. The execution strategy and the storage format are still separate decisions, so an engine can also read a row-oriented file and assemble batches in memory. The next example writes a columnar file called Parquet so the reader can select columns at the source.",
      "Cách lưu theo cột có lợi vì giá trị cùng kiểu nằm gần nhau. Chiến lược thực thi và định dạng lưu trữ vẫn là hai quyết định riêng, nên bộ máy cũng có thể đọc tệp theo dòng rồi gom nhóm trong RAM. Ví dụ tiếp theo ghi tệp dạng cột gọi là Parquet để bộ đọc chọn cột ngay tại nguồn."),
    chay(`python sql.py <<'SQL'
COPY (SELECT * FROM read_csv('bookings.csv') ORDER BY booking_id)
TO 'layout.parquet' (FORMAT PARQUET);
SELECT count(*) AS visits, sum(fee_vnd) AS fees
FROM read_parquet('layout.parquet') WHERE status = 'completed';
SQL`,
      `visits,fees
3644,218010000`, 'bash'),
    p("The first statement copies the nine fields in booking order. The second reads the resulting file and needs only the status for filtering and the fee for the sum. The count and total match the CSV report, which gives us a useful check before comparing performance.",
      "Câu đầu chép chín trường theo thứ tự mã đặt. Câu thứ hai đọc tệp kết quả và chỉ cần trạng thái để lọc cùng phí để cộng. Số lượt và tổng trùng báo cáo CSV, cho ta phép kiểm hữu ích trước khi so hiệu năng."),
    loi("A team compares a first scan of a remote row table with a second scan of a local column file and credits the entire difference to layout. The second run may benefit from cached data and avoids a network trip. Record where the data lives, what was cached and what the query returned.",
      "Một đội so lần quét đầu trên bảng dòng ở xa với lần quét thứ hai trên tệp cột cục bộ rồi quy hết chênh lệch cho cách lưu. Lần sau có thể hưởng lợi từ dữ liệu đệm và tránh chuyến đi qua mạng. Bạn ghi lại nơi dữ liệu nằm, phần nào đã vào bộ đệm và truy vấn trả gì."),
    h("An optional experiment with fifty million rows",
      "Thử thêm với năm mươi triệu dòng"),
    p("The following DuckDB run repeats the 5,000 bookings ten thousand times and gives each copy a distinct identifier. It’s an artificial workload with very regular repetition, so use the light exercise below if memory or temporary disk space is limited. The numbers printed here are checks on the data, not timings.",
      "Lượt chạy DuckDB sau nhân 5.000 lượt đặt lên mười nghìn lần và cấp mã riêng cho từng bản. Đây là tải giả lập có độ lặp rất đều, nên bạn chọn bài tập nhẹ bên dưới nếu thiếu RAM hoặc chỗ trống tạm. Số in ở đây dùng để kiểm dữ liệu chứ chưa đo thời gian."),
    chay(`python sql.py <<'SQL'
CREATE VIEW bookings AS FROM read_csv('bookings.csv');
CREATE TABLE bench AS
SELECT b.status, b.fee_vnd, b.lab_id, b.user_id, b.minutes,
       b.booking_id + 5000 * r.i AS id
FROM bookings b CROSS JOIN generate_series(0, 9999) AS r(i);

SELECT count(*) AS visits, sum(fee_vnd) AS fees
FROM bench WHERE status = 'completed';
SQL`,
      `visits,fees
36440000,2180100000000`, 'bash'),
    p("For a timed run, put the creation statements in a Python script and execute them once on a single DuckDB connection. Start a timer immediately before running the final SELECT and stop it after fetching the row. That includes the time to return the answer and keeps the cost of building fifty million rows out of the measurement.",
      "Để đo thời gian, bạn đặt các câu tạo bảng vào đoạn Python rồi chạy một lần trên cùng kết nối DuckDB. Bạn bắt đầu bấm giờ ngay trước SELECT cuối và dừng sau khi lấy dòng kết quả. Cách ấy tính cả thời gian trả kết quả và tách chi phí dựng năm mươi triệu dòng khỏi số đo."),
    p("On one machine I timed three consecutive runs of that aggregate in DuckDB using Python’s <code>perf_counter</code>. They took 63.7, 48.9 and 44.8 milliseconds after the table had been built, and each returned the same two values shown above. Those are observations from one session with the default settings, so expect your own timings to vary.",
      "Trên một máy, tôi dùng <code>perf_counter</code> của Python để đo ba lần chạy liên tiếp phép tổng hợp ấy trong DuckDB. Sau khi bảng đã dựng xong, ba lần mất 63,7, 48,9 và 44,8 mili giây, mỗi lần đều trả cùng hai giá trị vừa thấy. Đây là số đo trong một phiên với thiết lập mặc định, nên thời gian trên máy bạn có thể khác."),
    p("The PostgreSQL script is for reading only and was not run here. In a fresh local database, the temporary table accepts the nine CSV fields and the client’s copy command reads the file. The expansion writes to an unlogged table because PostgreSQL cannot scan a temporary table in parallel. That choice suits a disposable benchmark because a crash can erase the table’s contents.",
      "Đoạn PostgreSQL thuộc phần đọc hiểu, chưa chạy. Trong cơ sở dữ liệu cục bộ mới, bảng tạm nhận chín trường CSV và lệnh copy của ứng dụng khách đọc tệp. Phép nhân dòng ghi vào bảng không ghi nhật ký (unlogged) vì PostgreSQL không thể quét song song bảng tạm. Cách này dùng được cho phép đo thử vì nếu máy gặp sự cố, nội dung bảng có thể mất hết."),
    mau("SQL", `CREATE TEMP TABLE bookings (
  booking_id bigint, lab_id bigint, user_id bigint, status text,
  booked_at timestamp, starts_at timestamp, minutes bigint,
  fee_vnd bigint, updated_at timestamp
);
\\copy bookings FROM 'bookings.csv' WITH (FORMAT csv, HEADER)
CREATE UNLOGGED TABLE bench AS
SELECT b.status, b.fee_vnd, b.lab_id, b.user_id, b.minutes,
       b.booking_id + 5000 * r.i AS id
FROM bookings b CROSS JOIN generate_series(0, 9999) AS r(i);
ANALYZE bench;

SELECT count(*) AS visits, sum(fee_vnd) AS fees
FROM bench WHERE status = 'completed';
EXPLAIN (ANALYZE, BUFFERS)
SELECT count(*) AS visits, sum(fee_vnd) AS fees
FROM bench WHERE status = 'completed';
DROP TABLE bench;`),
    p("After expanding the rows, <code>ANALYZE</code> collects statistics that help PostgreSQL plan the scan. Check the total first, then read the plan and buffer activity to see whether the engine actually used parallel workers. Drop the benchmark table after measuring, and compare repeated runs on the same machine with the cache state and thread counts recorded.",
      "Sau khi nhân dòng, <code>ANALYZE</code> thu thập thống kê giúp PostgreSQL lập kế hoạch quét. Bạn kiểm tổng trước rồi đọc kế hoạch và hoạt động bộ đệm để xem bộ máy có thực sự dùng nhiều tiến trình song song không. Đo xong bạn xoá bảng thử rồi so các lượt chạy trên cùng máy, có ghi trạng thái bộ đệm và số luồng."),
    p("For a second comparison, ask both engines for every field of a single booking. In the row table, an index on the identifier can lead directly to the record, while a column scan may have to visit several blocks to reconstruct it. That experiment explains why the original desk query and the facilities report may favour different designs even when they use identical data.",
      "Để so thêm, bạn yêu cầu cả hai bộ máy trả mọi trường của một lượt đặt. Trong bảng dòng, chỉ mục trên mã có thể dẫn thẳng đến bản ghi, còn lượt quét cột có thể phải ghé nhiều khối để ghép lại. Thử nghiệm đó giải thích vì sao truy vấn ở quầy và báo cáo vận hành có thể hợp với những thiết kế khác nhau dù dùng cùng dữ liệu."),
    p("There’s another trap in the larger test. Repeating a small file preserves the proportions of the statuses but produces a much more predictable sequence than an actual year of bookings. For a capacity decision, try a second dataset that matches the real spread of dates and identifiers and check whether the result still holds.",
      "Phép thử lớn còn một cái bẫy. Lặp tệp nhỏ giữ được tỉ lệ các trạng thái nhưng tạo chuỗi dễ đoán hơn nhiều so với một năm đặt phòng thực tế. Khi quyết định cần bao nhiêu tài nguyên, bạn thử thêm bộ dữ liệu có phân bố ngày và mã sát thực tế rồi xem kết quả còn đúng không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the small Parquet file above to count distinct rooms, durations and prices. Predict which fields could use a compact dictionary.",
      "Dùng tệp Parquet nhỏ ở trên để đếm số phòng, thời lượng và giá phân biệt. Dự đoán trường nào có thể dùng từ điển gọn."],
    ["Group completed bookings by duration and check that their fees add up to the earlier total. Identify the extra column this query needs.",
      "Gom lượt hoàn tất theo thời lượng rồi kiểm tra tổng phí có bằng số trước đó không. Xác định cột truy vấn này cần đọc thêm."],
  ],
  giai: [
    chay(`python sql.py <<'SQL'
SELECT count(*) AS rows_read, count(DISTINCT lab_id) AS rooms,
       count(DISTINCT minutes) AS durations, count(DISTINCT fee_vnd) AS prices
FROM read_parquet('layout.parquet');
SQL`,
      `rows_read,rooms,durations,prices
5000,20,3,4`, 'bash'),
    p("All three fields have few distinct values relative to the row count. The fourth price comes from cancelled bookings with zero fees, so a report restricted to completed visits sees only three prices.",
      "Cả ba trường đều có ít giá trị phân biệt so với số dòng. Mức giá thứ tư đến từ lượt huỷ có phí bằng 0, nên báo cáo chỉ lấy lượt hoàn tất sẽ thấy ba mức giá."),
    chay(`python sql.py <<'SQL'
SELECT minutes, count(*) AS visits, sum(fee_vnd) AS fees
FROM read_parquet('layout.parquet')
WHERE status = 'completed'
GROUP BY minutes ORDER BY minutes;
SQL`,
      `minutes,visits,fees
60,1213,36390000
120,1239,74340000
180,1192,107280000`, 'bash'),
    p("Grouping adds the minutes column to the two already needed. The three-hour group contributes the most money even though the two-hour group has more visits, because each longer visit costs more.",
      "Gom nhóm cần thêm cột phút bên cạnh hai cột đã dùng. Nhóm ba giờ đóng góp nhiều tiền nhất dù nhóm hai giờ có nhiều lượt hơn, vì mỗi lượt dài hơn có giá cao hơn."),
  ],
  tuKiem: [
    [["Why can a column reader skip timestamps?",
      "Vì sao bộ đọc cột bỏ qua được thời gian?"],
     ["The query neither returns nor filters on timestamps. Their values occupy separate blocks that the reader can leave untouched.",
      "Truy vấn không trả về hay lọc theo thời gian. Các giá trị ấy nằm trong khối riêng mà bộ đọc có thể bỏ qua."]],
    [["Does a dictionary always save space?",
      "Từ điển có luôn tiết kiệm chỗ không?"],
     ["It works best when values recur many times. A dictionary of unique identifiers may cost more than the original values.",
      "Nó hiệu quả nhất khi giá trị lặp nhiều lần. Từ điển mã duy nhất có thể tốn chỗ hơn giá trị ban đầu."]],
    [["What makes a run longer?",
      "Điều gì kéo dài chuỗi lặp?"],
     ["Equal values have to be adjacent. Sorting by the encoded field can bring matching values together.",
      "Các giá trị bằng nhau phải đứng cạnh nhau. Sắp theo trường cần mã hoá có thể đưa chúng lại gần."]],
    [["Why keep row order aligned across columns?",
      "Vì sao phải giữ thứ tự dòng khớp giữa các cột?"],
     ["The positions identify which values belong to one record. Sorting the fee list alone would attach prices to the wrong statuses.",
      "Vị trí xác định giá trị nào thuộc cùng bản ghi. Sắp riêng danh sách phí sẽ gắn giá vào sai trạng thái."]],
  ],
  phongVan: [
    [["Would you migrate the booking system to column storage?",
      "Bạn chuyển hệ thống đặt phòng sang lưu cột chứ?"],
     ["“I’d keep the live writes where short transactions work well. I’d first move the report to a columnar copy and check whether the scans actually improve.”",
      "“Em giữ phần ghi trực tiếp ở nơi xử lý giao dịch ngắn tốt. Em chuyển báo cáo sang bản sao dạng cột trước rồi kiểm tra lượt quét có thực sự cải thiện không.”"]],
    [["How would you defend a benchmark result?",
      "Bạn bảo vệ kết quả đo thế nào?"],
     ["“I’d show the query, the data distribution and the matching totals. Then I’d show repeated measurements and explain what was different about the engines and their caches.”",
      "“Em đưa truy vấn, phân bố dữ liệu và các tổng trùng nhau. Sau đó em đưa số đo lặp lại rồi giải thích khác biệt giữa hai bộ máy và bộ đệm.”"]],
  ],
  tiep: link("data-engineering", "dataeng-1-3-dinh-dang", "1.3 — File formats: CSV, JSON, Parquet, ORC, Avro", "1.3 — Định dạng file: CSV, JSON, Parquet, ORC, Avro"),
  lien: [
    link("postgresql", "postgresql-10-1-doc-explain", "Reading EXPLAIN", "Đọc EXPLAIN"),
    link("data-engineering", "dataeng-1-1-oltp-olap", "1.1 — OLTP vs OLAP workloads", "1.1 — Khối lượng việc OLTP và OLAP"),
  ],
});
