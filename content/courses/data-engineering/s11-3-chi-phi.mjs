import { bai, h, p, link, soDo, bang, loi, chay } from './_chung.mjs';

export default bai({
  lead: ["The finance dashboard at LabFlow refreshes every few minutes, even though the booking data arrives once an hour. The team wants to know why the reporting bill grew while the number of bookings stayed flat. You’ll estimate how much work each refresh repeats, test a smaller reporting file and compare the costs of hosting the service yourself with paying for usage.", "Dashboard tài chính LabFlow làm mới vài phút một lần dù dữ liệu đặt phòng mỗi giờ mới tới. Cả đội muốn biết vì sao hoá đơn báo cáo tăng trong khi số lượt đặt đứng yên. Bạn sẽ ước tính công việc lặp ở mỗi lần làm mới, thử tệp báo cáo nhỏ hơn và so chi phí tự vận hành với trả theo mức sử dụng."],
  noiDung: [
    h("Separate keeping data from reading it",
    "Tách việc giữ dữ liệu khỏi việc đọc"),
    p("The team kept the same booking history this month. Then it added a dashboard to a shared office display, and the display began asking for the same totals all day. The volume of stored data barely moved, but the warehouse had much more work to do.",
    "Tháng này đội vẫn giữ cùng lịch sử đặt phòng. Sau đó họ thêm dashboard lên màn hình chung trong văn phòng và màn hình liên tục hỏi cùng các tổng suốt ngày. Dung lượng lưu gần như đứng yên nhưng kho phải làm nhiều việc hơn."),
    p("<strong>Storage</strong> pays for keeping the data available over time. Include the original files, transformed tables, copies for recovery and any old versions retained for investigation. A table that fits comfortably today may have several copies by the time the team has protected it against a failed release.",
    "<strong>Storage</strong> là khoản để giữ dữ liệu sẵn dùng theo thời gian. Bạn tính cả tệp gốc, bảng đã biến đổi, bản phục hồi và phiên bản cũ giữ để điều tra. Một bảng hôm nay nằm vừa trong kho có thể có nhiều bản sao khi đội đã chuẩn bị để phục hồi sau lần phát hành hỏng."),
    p("<strong>Compute</strong> pays for work such as reading, filtering, joining and sorting records. Some services charge according to the bytes a query scans, while others charge for the capacity reserved or the time a machine runs. Find the billing unit before deciding which optimisation will save money.",
    "<strong>Compute</strong> là khoản cho công việc như đọc, lọc, nối và sắp bản ghi. Có dịch vụ tính theo số byte truy vấn quét, có nơi tính theo năng lực dành sẵn hoặc thời gian máy chạy. Bạn tìm đơn vị tính tiền trước khi quyết định tối ưu nào sẽ tiết kiệm."),
    soDo("A[Hourly load] --> B[Reporting table]\n  B --> C[Repeated queries]\n  B --> D[Recovery copy]\n  C --> E[Compute usage]\n  D --> F[Storage usage]",
    "A[Nạp mỗi giờ] --> B[Bảng báo cáo]\n  B --> C[Truy vấn lặp]\n  B --> D[Bản phục hồi]\n  C --> E[Mức tính toán]\n  D --> F[Mức lưu trữ]"),
    h("Estimate the repeated work",
    "Ước tính phần việc lặp"),
    p("Imagine a report that scans 2 GB per refresh and runs every five minutes for ten hours. That gives twelve scans an hour, or 120 scans in a workday. With no reuse, the report scans 240 GB in that day, even if every refresh returns the same four numbers.",
    "Giả sử báo cáo quét 2 GB mỗi lần làm mới và chạy năm phút một lần trong mười giờ. Như vậy mỗi giờ có mười hai lần quét, tức 120 lần trong ngày làm việc. Nếu không dùng lại kết quả, báo cáo quét 240 GB hôm ấy dù mỗi lần chỉ trả cùng bốn con số."),
    p("If a single refresh follows each successful hourly load, ten scans cover the same ten hours. At the assumed size that comes to 20 GB. The difference of 220 GB is a planning estimate, and the bill depends on the service’s actual accounting rules and whether other readers can reuse the result.",
    "Nếu mỗi lần nạp thành công theo giờ có một lần làm mới theo sau thì mười lần quét bao phủ cùng mười giờ. Với kích thước giả định, tổng là 20 GB. Chênh lệch 220 GB là ước tính để lập kế hoạch, còn hoá đơn phụ thuộc quy tắc tính thực tế và khả năng người khác dùng lại kết quả."),
    p("The next question is how a query that returns a single row can scan so much. An aggregate may need to inspect every input row before it knows the answer. A limit on the output can therefore leave the amount read almost unchanged.",
    "Câu tiếp theo là vì sao truy vấn trả một dòng lại quét nhiều đến thế. Phép tổng hợp có thể cần xem từng dòng đầu vào mới biết kết quả. Vì vậy giới hạn số dòng trả về có thể khiến lượng đọc gần như giữ nguyên."),
    h("Check the answer before changing the source",
    "Kiểm câu trả lời trước khi đổi nguồn"),
    p("Open DuckDB next to the files from lesson 0.1. The team wants the completed booking fees for the first month of the sample, which starts on September 1. Use the start of October as the exclusive boundary so every September timestamp qualifies for the date test.",
    "Mở DuckDB cạnh tệp bài 0.1. Đội muốn biết phí lượt hoàn tất trong tháng đầu của mẫu, bắt đầu ngày 1/9. Bạn dùng đầu tháng Mười làm cận loại trừ để mọi mốc tháng Chín đều qua điều kiện ngày."),
    chay(`SELECT count(*) AS rows_seen, sum(fee_vnd) AS vnd
FROM read_csv_auto('bookings.csv')
WHERE status = 'completed' AND booked_at < '2026-10-01';`,
    `rows_seen	vnd
1217	72990000`, 'sql'),
    p("The two aggregates count the matching rows and sum the fees. The filter uses the status and booking timestamp, so the calculation needs just three fields from the source. The result gives you a reference for the next experiment, including the number of bookings behind the money figure.",
    "Hai phép tổng hợp đếm dòng phù hợp và cộng phí. Bộ lọc dùng trạng thái và giờ đặt nên phép tính chỉ cần ba trường từ nguồn. Kết quả cho bạn mốc đối chiếu cho thí nghiệm tiếp theo, gồm cả số lượt đặt đứng sau số tiền."),
    p("A <strong>columnar file</strong> stores values from the same field together. In Parquet, a reader can skip columns the query never asks for, and statistics about groups of rows can sometimes let it skip whole groups. Whether this helps depends on the file layout and the filters the reader can apply.",
    "<strong>Tệp theo cột</strong> lưu giá trị cùng trường cạnh nhau. Với Parquet, bộ đọc có thể bỏ qua cột truy vấn không cần, còn thống kê của nhóm dòng đôi khi cho phép bỏ qua cả nhóm. Hiệu quả phụ thuộc cách bố trí tệp và bộ lọc mà bộ đọc áp dụng được."),
    loi("A developer assumes the September filter cuts the scan to one month because the result covers just that month. A file with dates mixed throughout may require reading every group. Check the query plan and measured bytes before promising a reduction.",
    "Lập trình viên nghĩ bộ lọc tháng Chín giảm lượng quét còn một tháng vì kết quả chỉ phủ tháng ấy. Tệp có ngày trộn khắp nơi có thể buộc đọc mọi nhóm. Bạn kiểm kế hoạch truy vấn và số byte đo được trước khi hứa giảm."),
    h("Compare operating models",
    "So cách vận hành"),
    p("A rented virtual server gives the team a regular capacity bill. Add disk space, backups, network transfers and the engineering time needed to patch the machine and recover it. A server that handles the average hour may still struggle when the daily load and ten dashboards run together.",
    "Máy chủ ảo thuê cho đội khoản chi đều đặn theo năng lực. Bạn cộng dung lượng đĩa, sao lưu, truyền mạng và thời gian kỹ sư vá máy rồi phục hồi khi cần. Máy đủ cho giờ trung bình vẫn có thể chật vật khi lô hằng ngày chạy cùng mười dashboard."),
    p("A managed service can shift some of that work to a provider. Compare the expected usage for a quiet day and a peak day, including failed retries and data transfers. Then ask who receives an alert when usage rises and who can pause an expensive workload without interrupting a critical report.",
    "Dịch vụ được quản lý có thể chuyển một phần công việc sang nhà cung cấp. Bạn so mức dùng dự kiến ngày vắng và ngày cao điểm, kể cả lần thử lại lỗi và truyền dữ liệu. Sau đó hỏi ai nhận cảnh báo khi mức dùng tăng và ai có thể tạm dừng tác vụ đắt mà vẫn giữ báo cáo quan trọng."),
    p("A useful comparison starts with the same service target for both choices. Suppose the team needs a report by 08:00 and can tolerate a delay of one hour after a failed load. Ask what it would take to meet that target during a disk failure, since a single inexpensive server may need a second place to restore the data.",
    "Phép so hữu ích bắt đầu từ cùng mục tiêu dịch vụ cho cả hai lựa chọn. Giả sử đội cần báo cáo trước 08:00 và chịu được trễ một giờ sau lần nạp hỏng. Bạn hỏi cần gì để đạt mục tiêu khi đĩa hỏng vì một máy chủ giá thấp có thể cần nơi thứ hai để phục hồi dữ liệu."),
    bang([["Budget line", "Khoản dự toán"], ["What to measure", "Điều cần đo"], ["Where to look", "Nơi tìm"]],
    [["Storage", "Lưu trữ"], ["Average retained bytes by class", "Số byte trung bình giữ theo loại"], ["Inventory and retention policy", "Danh sách tệp và chính sách lưu"]],
    [["Compute", "Tính toán"], ["Scans or running hours", "Lượt quét hoặc giờ chạy"], ["Query history and usage report", "Lịch sử truy vấn và báo cáo sử dụng"]],
    [["Transfers", "Truyền dữ liệu"], ["Bytes leaving each service", "Số byte đi khỏi từng dịch vụ"], ["Network usage", "Mức dùng mạng"]],
    [["Operations", "Vận hành"], ["Time spent on a recovery drill", "Thời gian diễn tập phục hồi"], ["Team log", "Nhật ký đội"]]),
    p("Use the table to build a monthly estimate with the rates for the deployment you are considering. Keep each quantity next to its unit, especially when a provider quotes a price per unit of capacity per month. If you multiply that rate by the sum of daily storage readings, you will count the same retained data many times.",
    "Bạn dùng bảng để lập dự toán tháng với đơn giá của phương án đang cân nhắc. Giữ đại lượng cạnh đơn vị, nhất là khi nhà cung cấp báo giá theo đơn vị dung lượng mỗi tháng. Nếu nhân giá ấy với tổng các lần đọc dung lượng hằng ngày thì bạn sẽ tính cùng dữ liệu lưu nhiều lần."),
    p("When you test a change, keep the input and the reporting period fixed. Run the original query and its replacement against the same snapshot, then record whether either result came from a cache. A faster second run may reflect a warm cache, so a single timing tells you very little about the cost of a fresh scan.",
    "Khi thử thay đổi, bạn giữ cố định đầu vào và kỳ báo cáo. Chạy truy vấn gốc và bản thay thế trên cùng bản chụp rồi ghi xem kết quả nào đến từ cache. Lần hai nhanh hơn có thể do cache đã có dữ liệu nên một lần đo thời gian cho biết rất ít về chi phí quét mới."),
  ],
  may: true, phut: 30,
  viec: [
    ["Create a new working directory with a copy of bookings.csv from lesson 0.1. Write a three-column Parquet file named short.parquet, then run the September calculation on that file twice.", "Tạo thư mục làm việc mới với bản sao bookings.csv từ bài 0.1. Ghi tệp Parquet ba cột tên short.parquet rồi chạy phép tính tháng Chín trên tệp ấy hai lần."],
    ["Check the row count written and compare both aggregates with the CSV result. Write down what else you would need to measure before claiming that the change lowers the bill.", "Kiểm số dòng đã ghi rồi so cả hai tổng với kết quả CSV. Bạn ghi thêm điều cần đo trước khi khẳng định thay đổi làm giảm hoá đơn."],
  ],
  giai: [
    chay(`COPY (
  SELECT status, booked_at, fee_vnd
  FROM read_csv_auto('bookings.csv')
  ORDER BY booking_id
) TO 'short.parquet' (FORMAT PARQUET);`,
    `Count
5000`, 'sql'),
    p("The column list keeps only the fields the report needs. The order by booking identifier gives a predictable input order, and the copy writes all 5,000 records to the new file. The format option tells DuckDB to create a Parquet file.",
    "Phần chọn cột chỉ giữ trường báo cáo cần. Sắp theo mã lượt đặt cho thứ tự đầu vào ổn định, còn lệnh copy ghi đủ 5.000 bản ghi vào tệp mới. Tuỳ chọn định dạng báo DuckDB tạo tệp Parquet."),
    chay(`SELECT count(*) AS rows_seen, sum(fee_vnd) AS vnd
FROM read_parquet('short.parquet')
WHERE status = 'completed' AND booked_at < '2026-10-01';`,
    `rows_seen	vnd
1217	72990000`, 'sql'),
    p("The second query changes only the source. Both totals match, so this report can use the narrower file for the sample. Measure the cost of building and storing that extra file as well as the bytes billed for each query before adopting it.",
    "Truy vấn thứ hai chỉ đổi nguồn. Hai tổng khớp nên báo cáo này dùng được tệp hẹp hơn với mẫu. Bạn đo cả chi phí tạo và giữ tệp thêm cùng số byte tính tiền mỗi truy vấn trước khi áp dụng."),
  ],
  tuKiem: [
    [["Why can a small result be expensive?", "Vì sao kết quả nhỏ vẫn có thể đắt?"], ["The database may read a large input to calculate one total. Billing by bytes scanned follows the input work rather than the output size.", "Cơ sở dữ liệu có thể đọc đầu vào lớn để tính một tổng. Tính tiền theo byte quét dựa trên công việc đọc đầu vào thay vì kích thước đầu ra."]],
    [["When would hourly refreshes be unsuitable?", "Khi nào làm mới mỗi giờ không phù hợp?"], ["A report may need to reflect corrections more quickly. Check the promised freshness and the actual arrival schedule before changing the refresh rate.", "Báo cáo có thể cần phản ánh bản sửa sớm hơn. Bạn kiểm cam kết độ tươi và lịch dữ liệu tới thực tế trước khi đổi tần suất."]],
    [["Does Parquet guarantee a cheaper query?", "Parquet đảm bảo truy vấn rẻ hơn không?"], ["The file format enables selective reads. The actual benefit depends on the layout, the engine and the service’s billing unit.", "Định dạng tệp cho phép đọc chọn lọc. Lợi ích thực tế tuỳ bố cục, bộ máy truy vấn và đơn vị tính tiền của dịch vụ."]],
    [["What belongs in a self-hosting budget?", "Ngân sách tự vận hành gồm gì?"], ["Include capacity, storage, transfers and time spent maintaining the service. A recovery drill helps estimate the labour involved when something fails.", "Bạn tính năng lực máy, lưu trữ, truyền dữ liệu và thời gian bảo trì. Diễn tập phục hồi giúp ước lượng công sức khi có lỗi."]],
  ],
  phongVan: [
    [["How would you investigate a rising bill?", "Bạn điều tra hoá đơn tăng thế nào?"], ["“I’d break usage down by workload and compare refresh counts with load times. If one screen keeps asking for the same data, I’d try refreshing after publication and check that users still get a timely answer.”", "“Em chia mức dùng theo tác vụ rồi so số lần làm mới với giờ nạp. Nếu một màn hình liên tục hỏi cùng dữ liệu, em thử làm mới sau khi công bố rồi kiểm người dùng vẫn nhận câu trả lời kịp thời.”"]],
    [["What saving did you demonstrate?", "Bạn đã chứng minh mức tiết kiệm nào?"], ["“I showed that the September totals matched on a three-column file. I’d need billed scan measurements and the cost of producing that file to put a number on the saving.”", "“Em chứng minh tổng tháng Chín khớp trên tệp ba cột. Em cần số quét được tính tiền và chi phí tạo tệp để tính mức tiết kiệm.”"]],
  ],
  tiep: link("data-engineering",
    "dataeng-11-4-chung-chi",
    "11.4 — Choosing a certification",
    "11.4 — Chọn chứng chỉ"),
  lien: [
    link("data-engineering",
    "dataeng-0-1-cai-dat",
    "Lesson 0.1 and the sample data",
    "Bài 0.1 và bộ dữ liệu mẫu"),
    link("observability-monitoring",
    "obs-9-2-nguong-suy-ra",
    "Alert thresholds",
    "Ngưỡng cảnh báo vận hành"),
    link("python",
    "py-5-7-csv-excel",
    "Reading CSV in Python",
    "Đọc CSV bằng Python"),
  ],
});
