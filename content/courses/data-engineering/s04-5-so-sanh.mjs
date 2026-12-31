import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team has a working ClickHouse report. Finance asks whether moving it to a managed warehouse would save money, and the analyst asks why a laptop cannot do the job. You’ll use the same revenue question on two engines and turn the answers into a choice the team can defend.","Đội LabFlow đã có báo cáo chạy được trên ClickHouse. Tài chính hỏi chuyển sang kho được quản lý có tiết kiệm không, còn nhà phân tích hỏi sao không làm ngay trên laptop. Bạn sẽ đặt cùng câu hỏi doanh thu cho hai bộ máy rồi dùng kết quả để chọn phương án có thể giải thích với đội."],
  noiDung: [
    h("Agree on the number before comparing machines",
      "Chốt con số trước khi so máy"),
    p("A finance report needs the total fee for completed bookings, by the faculty that owns each room. The user table also has a faculty column, and a student can book outside their department. A perfectly fast query that joins the wrong table will award the money to the wrong faculty.",
      "Báo cáo tài chính cần tổng phí lượt đặt hoàn tất theo khoa quản lý từng phòng. Bảng người dùng cũng có cột khoa, mà sinh viên có thể đặt phòng ngoài khoa mình. Truy vấn chạy rất nhanh nhưng nối sai bảng sẽ tính tiền cho sai khoa."),
    p(
      "Use <code>bookings.csv</code> and <code>labs.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". In a fresh <code>clickhouse local --multiquery</code> session, start with a breakdown that makes the status rule visible. This gives the team a baseline for checking any replacement engine.",
      "Dùng <code>bookings.csv</code> và <code>labs.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Trong phiên <code>clickhouse local --multiquery</code> mới, bắt đầu bằng bảng phân tích làm rõ quy tắc trạng thái. Đội có mốc đối chiếu khi thử bộ máy thay thế."),
    chay(`SELECT status, count(), sum(fee_vnd)
FROM file('bookings.csv', CSVWithNames)
GROUP BY status ORDER BY status;`,
      `cancelled	875	0
completed	3644	218010000
no_show	336	20220000
pending	145	8790000`, "sql"),
    p("The file function reads the header as column names. Grouping keeps the four statuses separate, and the ordered result lets you compare the lines across runs. Notice that pending and missed sessions have positive fees, so summing every fee would overstate this particular revenue measure.",
      "Hàm tệp đọc hàng đầu làm tên cột. Phép nhóm tách bốn trạng thái, kết quả có thứ tự giúp so từng dòng qua các lượt chạy. Lượt đang chờ và vắng mặt vẫn có phí dương nên cộng mọi khoản sẽ làm chỉ số doanh thu này cao hơn thực tế."),
    p("The next query joins each booking to its room, selects the completed rows and sorts faculties by their total. The second sort field resolves ties. The team can now reconcile the four counts with 3,644 completed bookings and the four amounts with 218,010,000 đồng.",
      "Truy vấn tiếp theo nối từng lượt đặt với phòng, chọn hàng hoàn tất rồi xếp khoa theo tổng. Trường sắp thứ hai xử lý trường hợp bằng nhau. Đội giờ có thể đối chiếu bốn số đếm với 3.644 lượt hoàn tất và bốn khoản với 218.010.000 đồng."),
    chay(`SELECT l.faculty, count(), sum(b.fee_vnd) AS revenue
FROM file('bookings.csv', CSVWithNames) AS b
JOIN file('labs.csv', CSVWithNames) AS l USING (lab_id)
WHERE b.status = 'completed'
GROUP BY l.faculty ORDER BY revenue DESC, l.faculty;`,
      `Physics	1282	77370000
Biology	910	54180000
Computing	872	51960000
Chemistry	580	34500000`, "sql"),
    h("How much service do we need?",
      "Ta cần dịch vụ đến mức nào?"),
    p("For one weekly export, why keep a warehouse running between requests? DuckDB can run inside the analyst’s Python process as an embedded engine, reading the two files only when the report is due. DuckDB 2.0 LTS also offers a server mode called Quack for sharing access across processes, but its protocol is still unstable. I would keep this report local until sharing it becomes a real requirement.",
      "Nếu mỗi tuần chỉ xuất một lần, vì sao phải giữ kho chạy suốt thời gian giữa hai lần xuất? DuckDB có thể chạy ngay trong tiến trình Python của nhà phân tích dưới dạng bộ máy nhúng (embedded engine), đến hạn mới đọc hai tệp. DuckDB 2.0 LTS còn có chế độ máy chủ Quack để nhiều tiến trình dùng chung, nhưng giao thức chưa ổn định. Tôi sẽ giữ báo cáo này trên máy cá nhân đến khi thực sự cần chia sẻ."),
    p("If twenty people open the same dashboard while events arrive, the team needs a way to manage concurrent queries and share fresh data. A ClickHouse server can serve those readers from a sorted table and maintain hourly summaries. Running it yourself means someone owns upgrades, recovery, capacity planning and the call when a disk fills.",
      "Nếu hai mươi người mở cùng bảng điều khiển lúc sự kiện đang đến, đội cần quản lý truy vấn đồng thời và chia sẻ dữ liệu mới. Máy chủ ClickHouse có thể phục vụ họ từ bảng đã xếp và duy trì tổng theo giờ. Tự vận hành nghĩa là có người chịu trách nhiệm nâng cấp, phục hồi, tính sức chứa và xử lý khi đầy đĩa."),
    p("A managed warehouse shifts much of the infrastructure work to a provider. The team still controls what it loads, who can see it and which reports run repeatedly. This is where the billing unit matters, because the same chart can generate very different bills under different plans.",
      "Kho được quản lý chuyển phần lớn công việc hạ tầng sang nhà cung cấp. Đội vẫn quyết định nạp gì, ai được xem và báo cáo nào chạy lặp. Đây là lúc đơn vị tính phí quan trọng vì cùng biểu đồ có thể sinh hoá đơn rất khác theo từng gói."),
    soDo(`A[Revenue definition] --> B[One analyst and a file]
  A --> C[Shared live charts]
  A --> D[Many teams and workloads]`,
      `A[Định nghĩa doanh thu] --> B[Một người và một tệp]
  A --> C[Biểu đồ chung cập nhật liên tục]
  A --> D[Nhiều đội và nhiều loại việc]`),
    h("Read the meter that drives the bill",
      "Đọc đúng đồng hồ tính phí"),
    p("Suppose ten readers request the same four faculty totals. With BigQuery’s on-demand pricing the bill depends on bytes processed, but identical eligible queries against unchanged tables can reuse a result for about 24 hours at no query charge. If LabFlow has just added rows or the query calls <code>CURRENT_TIMESTAMP()</code>, that shortcut is unavailable. Adding <code>LIMIT</code> to a scan of an ordinary unclustered table will not reduce the billed bytes either.",
      "Giả sử mười người cùng xin tổng của bốn khoa. Với gói BigQuery tính theo lượng xử lý, hoá đơn phụ thuộc số byte đọc, nhưng nếu truy vấn giống hệt nhau, đủ điều kiện và bảng không đổi thì máy có thể trả kết quả đã lưu trong cache khoảng 24 giờ mà không tính phí truy vấn. Nếu LabFlow vừa thêm hàng hoặc câu SQL gọi <code>CURRENT_TIMESTAMP()</code>, máy không dùng được kết quả ấy. Thêm <code>LIMIT</code> khi quét bảng thường không phân cụm cũng chẳng giảm số byte tính phí."),
    p("What if the finance team suddenly needs a report on just one faculty? With a scan-based plan, the engine may still read every room’s fees to find it. Before estimating costs, compare the bytes processed by a query that selects every column with one that reads only the room number, status and fee, then check whether the date filter can eliminate whole partitions.",
      "Nếu tài chính đột nhiên chỉ cần báo cáo của một khoa thì sao? Với gói tính theo lượng quét, máy vẫn có thể phải đọc phí của mọi phòng để tìm khoa ấy. Trước khi ước tính chi phí, bạn so số byte xử lý khi chọn mọi cột với khi chỉ đọc mã phòng, trạng thái và phí, rồi kiểm xem lọc ngày có loại được cả phân vùng nào không."),
    p("Snowflake lets LabFlow run the import and the chart on separate pools of compute called virtual warehouses. Suspending an idle warehouse saves compute time, but each restart incurs at least 60 seconds of billing before per-second billing takes over. If the chart runs briefly every few minutes, compare several restarts with leaving the warehouse running through the meeting.",
      "Snowflake cho LabFlow chạy đợt nhập và biểu đồ trên hai nhóm tài nguyên tính toán riêng gọi là kho ảo (virtual warehouse). Tạm dừng kho lúc rỗi giúp tiết kiệm, nhưng mỗi lần bật lại đều tính tối thiểu 60 giây rồi mới tính tiếp theo từng giây. Nếu cứ vài phút biểu đồ lại chạy một lát, bạn thử so phí bật lại nhiều lần với phí giữ kho chạy suốt cuộc họp."),
    p("Redshift is worth testing when a team already runs its data workflows in the AWS ecosystem. Compare a provisioned cluster with serverless capacity using the actual schedule, concurrency and periods of inactivity. Include the cost of moving the input and the effort of maintaining access across services.",
      "Redshift đáng thử khi đội đã chạy luồng dữ liệu trong hệ sinh thái AWS. So cụm cấp sẵn với công suất serverless bằng lịch thực, số truy vấn đồng thời và khoảng nghỉ. Tính cả chi phí chuyển đầu vào và công duy trì quyền truy cập giữa các dịch vụ."),
    p("A PostgreSQL team can use TimescaleDB to keep sensor readings in time-based chunks and maintain recent summaries as continuous aggregates. Before relying on that design, ask the hosting provider which edition it supplies. TigerData’s Community Edition includes continuous aggregates, columnar compression and retention under the Timescale License (TSL), while a managed PostgreSQL service may offer only the Apache 2.0 features.",
    p("The company behind TimescaleDB now goes by TigerData. Even if the service includes the features you need, replay a busy period with both bookings and sensor queries running before putting them on the same database. A fast sensor report is a poor trade if students now have to wait to reserve a room.",
      "Công ty phát triển TimescaleDB nay tên là TigerData. Ngay cả khi dịch vụ có đủ tính năng, bạn vẫn nên phát lại một giờ cao điểm với cả giao dịch đặt phòng lẫn truy vấn cảm biến trước khi dùng chung cơ sở dữ liệu. Báo cáo cảm biến nhanh hơn cũng chẳng đáng nếu sinh viên phải đợi mới đặt được phòng."),
      "Đội quen PostgreSQL có thể dùng TimescaleDB để chia số đo cảm biến thành khối theo thời gian và duy trì tổng gần đây bằng phép tổng hợp liên tục (continuous aggregate). Trước khi chọn cách này, bạn hỏi nhà cung cấp đang cho dùng bản nào. Bản Community Edition của TigerData có tổng hợp liên tục, nén theo cột và quản lý thời hạn lưu theo giấy phép Timescale (TSL), còn dịch vụ PostgreSQL thuê ngoài có thể chỉ cung cấp phần Apache 2.0."),
    loi("The team compares a server’s monthly rental with a single successful warehouse query. The first figure omits staff time and backups, and the second omits every refresh and retry. Both can look cheap until the workload includes a busy week and a recovery drill.",
      "Đội so tiền thuê máy cả tháng với một truy vấn kho chạy thành công. Số đầu bỏ qua công vận hành và sao lưu, số sau bỏ qua mọi lần làm mới và thử lại. Cả hai có vẻ rẻ cho tới khi tính thêm tuần bận và buổi diễn tập phục hồi."),
    h("Build a comparison that survives a review",
      "Lập phép so sánh đứng vững khi được hỏi lại"),
    p("Record how many reports run, how much each reads, how long the busiest group waits and how soon a new event must appear. Add storage, backups, data transfer and staff time to the compute estimate. For a trial, keep the same data, filters and expected answers, then repeat with realistic concurrent readers.",
      "Ghi số báo cáo chạy, lượng đọc mỗi báo cáo, thời gian nhóm bận nhất chờ và sự kiện mới phải xuất hiện sớm đến đâu. Cộng lưu trữ, sao lưu, truyền dữ liệu và công người vào ước tính tính toán. Khi thử, giữ cùng dữ liệu, điều kiện và đáp án rồi lặp với số người đọc đồng thời sát thực tế."),
    p("For example, suppose a dashboard has six panels, each of which issues a query when a reader opens the page. Ten readers opening it once produce sixty requests before anyone changes a filter. A refresh every minute during a meeting can easily dominate the work of the nightly import, even when the import writes far more rows than any single panel returns.",
      "Ví dụ bảng điều khiển có sáu ô, mỗi ô phát một truy vấn khi người đọc mở trang. Mười người mở một lần tạo sáu mươi yêu cầu trước khi ai đó đổi bộ lọc. Làm mới mỗi phút trong cuộc họp có thể tạo nhiều việc hơn đợt nhập ban đêm dù đợt nhập ghi nhiều hàng hơn bất cứ ô nào trả về."),
    p("Ask the team which part of that workload could be shared. If all six panels use yesterday’s closed totals, a single scheduled calculation can feed many readers. If the panels are used to manage a live queue, the team must also measure how much stale data costs the operator before lengthening the refresh interval.",
      "Hỏi đội phần việc nào có thể dùng chung. Nếu cả sáu ô dùng tổng đã chốt hôm qua, một lần tính theo lịch có thể phục vụ nhiều người. Nếu các ô dùng để quản lý hàng chờ trực tiếp, đội cần đo thiệt hại do dữ liệu cũ trước khi kéo dài khoảng làm mới."),
    p("A useful way to narrow the shortlist is to write down the first failure the team cannot tolerate. For an analyst it might be losing an afternoon of work, while for a shared dashboard it could be a missed operational decision. Those two risks call for different recovery tests.",
      "Để rút gọn danh sách, bạn có thể ghi ra sự cố đầu tiên đội không chấp nhận được. Nhà phân tích có thể sợ mất cả buổi chiều làm việc, còn bảng điều khiển chung có thể khiến người trực bỏ lỡ quyết định. Hai rủi ro ấy cần phép thử phục hồi khác nhau."),
    p("The cloud options here are for reading only and were not run. The local comparison below checks whether the business definition travels with the SQL. It cannot tell you how a managed service would behave under load.",
      "Các lựa chọn cloud ở đây chỉ để đọc hiểu, chưa chạy. Phép so cục bộ dưới đây kiểm định nghĩa nghiệp vụ có đi cùng SQL không. Nó không cho biết dịch vụ được quản lý sẽ phản ứng ra sao khi chịu tải."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Reproduce the faculty report in DuckDB using Python. Keep the room join, the completed status and both sort fields.","Dựng lại báo cáo khoa bằng DuckDB trong Python. Giữ phép nối phòng, trạng thái hoàn tất và hai trường sắp xếp."],
    ["Compare every line with the ClickHouse result twice. Decide which option you would choose for a weekly export and what would make you reconsider it.","So từng dòng với kết quả ClickHouse qua hai lượt. Chọn phương án xuất hằng tuần và nêu điều gì sẽ khiến bạn cân nhắc lại."],
  ],
  giai: [
    p("The Python call reads both CSV files directly and returns one tuple per faculty. The loop prints the fields in the same order as the earlier report.",
      "Lời gọi Python đọc trực tiếp hai tệp CSV và trả một bộ giá trị mỗi khoa. Vòng lặp in các trường theo cùng thứ tự báo cáo trước."),
    chay(`import duckdb

for row in duckdb.sql("""SELECT l.faculty, count(), sum(b.fee_vnd) AS revenue
FROM read_csv_auto('bookings.csv') AS b
JOIN read_csv_auto('labs.csv') AS l USING (lab_id)
WHERE b.status = 'completed'
GROUP BY l.faculty ORDER BY revenue DESC, l.faculty""").fetchall():
    print(*row)`,
      `Physics 1282 77370000
Biology 910 54180000
Computing 872 51960000
Chemistry 580 34500000`, "python"),
    p("Physics leads with 77,370,000 đồng from 1,282 sessions. With one weekly export I would start with DuckDB and retain the query and input version for reproducibility. I would revisit the decision when readers need a shared service with fresher data and predictable concurrency.",
      "Physics dẫn đầu với 77.370.000 đồng từ 1.282 buổi. Với một lần xuất hằng tuần tôi bắt đầu bằng DuckDB và giữ truy vấn cùng phiên bản đầu vào để tái lập. Tôi xem lại quyết định khi người đọc cần dịch vụ chung với dữ liệu mới hơn và khả năng phục vụ đồng thời ổn định."),
  ],
  tuKiem: [
    [["Why compare each faculty instead of only the grand total?","Vì sao so từng khoa thay vì chỉ so tổng?"],
      ["A join to the user’s faculty could preserve the total while changing the allocation. Comparing each line exposes that difference.","Nối theo khoa người dùng có thể giữ tổng nhưng đổi phân bổ. So từng dòng phát hiện khác biệt ấy."]],
    [["What makes a scan-based bill grow?","Điều gì làm hoá đơn tính theo lượng quét tăng?"],
      ["A meeting can trigger dozens of scans if the table keeps changing and BigQuery cannot reuse cached results. I would count the cache misses and look at the bytes billed for those runs.","Một cuộc họp có thể phát sinh hàng chục lần quét nếu bảng liên tục thay đổi khiến BigQuery không dùng lại được kết quả trong cache. Tôi sẽ đếm số lần không dùng được cache rồi xem số byte tính phí trong những lượt ấy."]],
    [["When does a laptop stop being enough?","Khi nào laptop không còn đủ?"],
      ["A shared service becomes useful when people need access while the analyst is offline. A larger file is only one reason to move.","Dịch vụ chung hữu ích khi người khác cần truy cập lúc nhà phân tích ngoại tuyến. Tệp lớn chỉ là một lý do để chuyển."]],
    [["What does managed hosting leave to the team?","Dịch vụ được quản lý để lại việc gì cho đội?"],
      ["The team still owns the metric, data access and query schedule. A provider cannot decide which fees count as revenue for LabFlow.","Đội vẫn chịu trách nhiệm về chỉ số, quyền dữ liệu và lịch truy vấn. Nhà cung cấp không thể quyết định khoản nào tính vào doanh thu LabFlow."]],
  ],
  phongVan: [
    [["Which warehouse would you pick for a new product?","Bạn chọn kho nào cho sản phẩm mới?"],
      ["“I’d start by asking who needs the figures and how soon. If one analyst sends a weekly file, I can ship that with DuckDB. If teams need live charts, I’d test a shared service and compare operating effort with the managed options.”","“Em hỏi ai cần số liệu và cần sớm đến đâu. Nếu một người gửi tệp mỗi tuần, em làm được bằng DuckDB. Nếu các đội cần biểu đồ trực tiếp, em thử dịch vụ chung rồi so công vận hành với các lựa chọn được quản lý.”"]],
    [["How would you defend a migration proposal?","Bạn bảo vệ đề xuất chuyển kho thế nào?"],
      ["“I’d bring a week of representative queries, their expected answers and the full cost of running them. I’d also show how long recovery takes and who handles an incident. Those details often change the decision more than the fastest query in a benchmark.”","“Em mang theo một tuần truy vấn đại diện, đáp án mong đợi và toàn bộ chi phí chạy. Em cũng cho biết thời gian phục hồi và ai xử lý sự cố. Những chi tiết ấy thường ảnh hưởng quyết định nhiều hơn truy vấn nhanh nhất trong bài đo.”"]],
  ],
  tiep: link("data-engineering", "dataeng-5-1-lake", "5.1 — Data lakes", "5.1 — Data lake"),
  lien: [
    link("data-engineering", "dataeng-1-4-duckdb", "DuckDB on your laptop", "DuckDB trên laptop"),
    link("data-engineering", "dataeng-11-3-chi-phi", "Platform costs", "Chi phí nền tảng"),
  ],
});
