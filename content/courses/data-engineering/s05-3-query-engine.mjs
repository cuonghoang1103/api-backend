import { bai, h, p, loi, chay, mau, link, soDo } from './_chung.mjs';

export default bai({
  lead: ["The product team asks which rooms received the most submission attempts on October first. An engineer proposes a cluster because the events now live in a lake. You’ll measure how many files the question touches, then decide whether a second machine would help and sketch how the job would run in PySpark.","Đội sản phẩm hỏi phòng nào nhận nhiều lượt gửi nhất ngày đầu tháng mười. Một kỹ sư đề nghị dựng cụm vì sự kiện đã nằm trong hồ dữ liệu. Bạn sẽ đo số tệp câu hỏi chạm tới rồi quyết định máy thứ hai có giúp không và phác cách chạy công việc bằng PySpark."],
  noiDung: [
    h("Storage and computation can live apart",
      "Lưu trữ và tính toán có thể tách rời"),
    p("The lake holds the events after the writer goes offline. A query engine opens the files, applies the filters and calculates the answer when somebody asks. That separation allows the same data to serve a laptop investigation and a scheduled job without moving it permanently into either machine.",
      "Hồ giữ sự kiện sau khi bên ghi tắt máy. Bộ máy truy vấn (query engine) mở tệp, áp dụng bộ lọc và tính đáp án khi có người hỏi. Cách tách này giúp cùng dữ liệu phục vụ cả điều tra trên laptop và việc theo lịch mà không cần chuyển hẳn vào máy nào."),
    p("A local engine such as DuckDB can use several cores inside one process. A distributed engine spreads the work over several machines and needs a way to coordinate the pieces. The extra machines help when there is enough independent work to repay the cost of scheduling and exchanging data.",
      "Bộ máy cục bộ như DuckDB có thể dùng nhiều lõi trong một tiến trình. Bộ máy phân tán (distributed engine) chia việc qua nhiều máy và cần cách phối hợp từng phần. Máy bổ sung giúp ích khi có đủ việc độc lập để bù chi phí lập lịch và trao đổi dữ liệu."),
    soDo(`A[Date filter] --> B[Choose files]
  B --> C[Count locally]
  B --> D[Count on workers]
  D --> E[Combine room totals]`,
      `A[Lọc ngày] --> B[Chọn tệp]
  B --> C[Đếm cục bộ]
  B --> D[Đếm trên máy thợ]
  D --> E[Ghép tổng theo phòng]`),
    h("Check the size of one question",
      "Kiểm quy mô một câu hỏi"),
    p(
      "Run this Python script with DuckDB next to <code>events.csv</code> from " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[0] + ". It builds a fresh local copy of the daily lake from the earlier lesson. The room ranking counts submission events, so it measures attempts rather than completed reservations.",
      "Chạy script Python với DuckDB cạnh <code>events.csv</code> thuộc " + link("data-engineering", "dataeng-0-1-cai-dat", "the dataset from lesson 0.1", "bộ dữ liệu ở bài 0.1")[1] + ". Script dựng bản hồ phân ngày mới trên máy từ bài trước. Xếp hạng phòng đếm sự kiện gửi nên đo lượt thử gửi thay vì lượt đặt hoàn tất."),
    chay(`import duckdb
from tempfile import TemporaryDirectory

with TemporaryDirectory(dir='.') as root:
    duckdb.sql(f"""COPY (
        SELECT lab_id, event_name, event_at::DATE AS day
        FROM read_csv_auto('events.csv')
    ) TO '{root}/silver' (FORMAT PARQUET, PARTITION_BY(day))""")
    source = f"read_parquet('{root}/silver/*/*.parquet', hive_partitioning=true)"
    query = f"""SELECT lab_id, count(*) AS hits FROM {source}
        WHERE day = DATE '2026-10-01' AND event_name = 'submit_booking'
        GROUP BY lab_id ORDER BY hits DESC, lab_id LIMIT 3"""
    for row in duckdb.sql(query).fetchall():
        print(*row)
    plan = duckdb.sql('EXPLAIN ' + query).fetchall()[0][1]
    for line in plan.splitlines():
        if 'Scanning Files' in line:
            print(line.strip(' │'))`,
      `1 2
2 2
4 2
Scanning Files: 1/91`, "python"),
    p("The copy keeps the room, event name and calendar date, then writes separate Parquet groups by date. The source expression reads those files and reconstructs the date from the directory name. The query narrows the day and event type before grouping, so a room with no submission on that date never appears.",
      "Lệnh sao chép giữ phòng, tên sự kiện và ngày lịch rồi ghi nhóm Parquet riêng theo ngày. Biểu thức nguồn đọc các tệp và dựng lại ngày từ tên thư mục. Truy vấn thu hẹp ngày và loại sự kiện trước khi nhóm nên phòng không có lượt gửi hôm ấy sẽ vắng mặt."),
    p("The requested top three all have two hits. Ordering tied rooms by identifier gives a reproducible list, but three places can hide another room with the same total. If the decision concerns every room tied for the lead, ask for all leaders rather than a fixed number of rows.",
      "Ba phòng đầu theo yêu cầu đều có hai lượt. Xếp phòng bằng nhau theo mã cho danh sách lặp lại được, nhưng ba vị trí có thể che phòng khác cùng tổng. Nếu quyết định liên quan mọi phòng đồng dẫn đầu, cần lấy tất cả phòng dẫn đầu thay vì số hàng cố định."),
    p("The last lines ask DuckDB for the plan and print the file selection line. The engine can discard files just from the date in their paths, a technique called partition pruning. It selects one file out of ninety-one, so distributing this particular scan across machines would give most of them very little to do.",
      "Các dòng cuối xin kế hoạch từ DuckDB rồi in dòng chọn tệp. Máy có thể loại tệp chỉ từ ngày trên đường dẫn, kỹ thuật gọi là loại phân vùng (partition pruning). Máy chọn một trong 91 tệp nên phân tán lần quét này sẽ khiến hầu hết máy có rất ít việc."),
    loi("An engineer sees three rows in the output and assumes the query read only three rows. The engine has to consider every eligible room before ranking them. Inspect the file selection and the filters that reach the scan before drawing conclusions about the cost.",
      "Kỹ sư thấy ba hàng đầu ra nên nghĩ truy vấn chỉ đọc ba hàng. Máy phải xét mọi phòng đủ điều kiện trước khi xếp hạng. Kiểm việc chọn tệp và bộ lọc được đẩy tới bước quét trước khi kết luận về chi phí."),
    h("When several machines earn their place",
      "Khi nào đáng dùng nhiều máy?"),
    p("Imagine a year of sensor readings from every room, with a large file arriving each hour. A daily report comparing today with the previous year may need to scan thousands of files and join them with the booking history. First try selecting fewer columns and dates, then measure whether the remaining scan misses its deadline on one machine.",
      "Hình dung một năm số đo cảm biến từ mọi phòng, mỗi giờ đến một tệp lớn. Báo cáo chạy hằng ngày để so với cả năm trước có thể cần quét hàng nghìn tệp rồi nối lịch sử đặt phòng. Trước hết thử chọn ít cột và ngày hơn, sau đó đo liệu phần quét còn lại có trễ hạn trên một máy không."),
    p("Suppose the analyst wants to see the room name beside each count, but the names still live in PostgreSQL. Trino lets the analyst ask one SQL question across the lake and the database. A connector tells Trino how to locate and read each source, then a coordinator splits the work among workers. For the single-file question above, setting up that service would add work without solving a problem.",
      "Giả sử nhà phân tích muốn xem tên phòng bên cạnh số đếm, nhưng tên vẫn nằm trong PostgreSQL. Với Trino, họ có thể hỏi bằng một câu SQL trên cả hồ và cơ sở dữ liệu. Bộ kết nối (connector) cho Trino biết cách tìm và đọc từng nguồn, rồi máy điều phối chia việc cho các máy thợ. Với câu hỏi chỉ cần một tệp ở trên, dựng thêm dịch vụ ấy chỉ tăng công vận hành."),
    p("When the join crosses systems, check how much data each connector can filter at the source. If a predicate cannot be pushed down, the workers may have to fetch the entire remote table. A short SQL statement can then generate a long transfer that no amount of local sorting will fix.",
      "Khi phép nối qua nhiều hệ, kiểm từng connector lọc được bao nhiêu dữ liệu tại nguồn. Nếu không đẩy được điều kiện xuống, máy thợ có thể phải lấy cả bảng từ xa. Câu SQL ngắn khi ấy có thể gây truyền dữ liệu kéo dài mà sắp xếp cục bộ bao nhiêu cũng chẳng sửa được."),
    h("Read a PySpark job from top to bottom",
      "Đọc một công việc PySpark từ đầu đến cuối"),
    p("Spark can distribute a sequence of transformations and write a new dataset. PySpark is its Python interface, and a DataFrame describes a table of typed columns and the operations to apply. The following sketch is for reading only and was not run, as were the Trino and cloud examples.",
      "Spark có thể phân tán chuỗi biến đổi rồi ghi bộ dữ liệu mới. PySpark là giao diện Python, còn DataFrame mô tả bảng cột có kiểu cùng thao tác cần áp dụng. Phác thảo sau chỉ để đọc hiểu, chưa chạy, tương tự phần Trino và cloud."),
    mau("python", `from pyspark.sql import SparkSession, functions as F

spark = SparkSession.builder.appName("labflow").getOrCreate()
events = spark.read.parquet("silver")
day = events.filter(F.col("day") == F.lit("2026-10-01").cast("date"))
sent = day.filter(F.col("event_name") == "submit_booking")
totals = sent.groupBy("lab_id").count()
top = totals.orderBy(F.desc("count"), "lab_id").limit(3)
top.show()`),
    p("The first line imports the session builder and the column functions. The session connects Python to Spark, and the next line points at the root of a saved daily dataset that all workers can reach. The local exercise removes its files when it exits, so keep a separate copy if you want to try the sketch later.",
      "Dòng đầu nhập công cụ tạo phiên và các hàm xử lý cột. Phiên kết nối Python với Spark, còn dòng tiếp theo trỏ tới thư mục gốc của bộ dữ liệu đã chia theo ngày mà mọi máy thợ đều đọc được. Bài cục bộ xoá tệp lúc thoát nên nếu muốn thử phác thảo này sau, bạn cần giữ một bản riêng."),
    p("The first filter casts the date literal to match the partition column, and the second keeps only submissions. Grouping by room gives each worker a chance to count locally before exchanging partial totals across the network, an exchange called a shuffle. Sorting by descending count and then room number settles ties before the limit takes three rows. Only the final action, <code>show</code>, asks Spark to execute the plan and display them.",
      "Bộ lọc đầu đổi chuỗi ngày sang kiểu của cột phân vùng, bộ lọc sau chỉ giữ lượt gửi. Nhóm theo phòng cho từng máy thợ cơ hội đếm tại chỗ trước khi trao đổi tổng từng phần qua mạng, thao tác gọi là shuffle. Xếp số đếm giảm dần rồi theo mã phòng giúp xử lý trường hợp bằng nhau trước khi lấy ba hàng. Đến hành động cuối là <code>show</code>, Spark mới thực thi kế hoạch và hiển thị kết quả."),
    p("A slow worker can decide when the entire job finishes. Imagine that one room accounts for most of the readings and the job groups by room before calculating a complex statistic. A worker responsible for that room may receive far more data than its neighbours, a problem known as skew. Examine the distribution of work across tasks before assuming the cluster needs more machines.",
      "Một máy thợ chậm có thể quyết định lúc cả việc hoàn tất. Hình dung một phòng chiếm phần lớn số đo và công việc nhóm theo phòng trước khi tính thống kê phức tạp. Máy phụ trách phòng ấy có thể nhận nhiều dữ liệu hơn hẳn các máy bên cạnh, vấn đề gọi là lệch phân bố (skew). Xem phân bố công việc giữa các tác vụ trước khi cho rằng cụm cần thêm máy."),
    p("For a count, each worker can produce small subtotals close to the input. The final stage combines those subtotals, which can move much less data than sending every individual event to the same machine. That is one reason to inspect the plan before rewriting working code.",
      "Với phép đếm, từng máy thợ có thể tạo tổng nhỏ ngay gần đầu vào. Bước cuối ghép các tổng ấy, có thể chuyển ít dữ liệu hơn nhiều so với gửi từng sự kiện tới cùng máy. Đó là một lý do nên xem kế hoạch trước khi viết lại mã đang chạy."),
    p("The same distinction matters when Spark reads the lake. A filter on the directory date can spare the job a long list of unrelated files, while a filter on the event name may still need to inspect the selected files. Check the plan for both effects.",
      "Phân biệt này cũng quan trọng khi Spark đọc hồ. Lọc ngày trong tên thư mục giúp bỏ qua nhiều tệp không liên quan, còn lọc tên sự kiện có thể vẫn phải xem tệp đã chọn. Kiểm cả hai tác dụng trong kế hoạch."),
    h("Count the bytes that leave storage",
      "Đếm byte ra khỏi kho"),
    p("Imagine the team reading last month’s files every morning. R2 does not charge for direct egress, the bytes leaving storage, but the Infrequent Access class still charges USD 0.01 per GB retrieved. A lower storage bill can therefore disappear into retrieval costs if the same files are read often. Compare the actual reading schedule with the storage and request charges before moving the files.",
      "Hình dung sáng nào đội cũng đọc lại tệp tháng trước. R2 không tính phí egress trực tiếp, tức lượng dữ liệu đi ra khỏi kho, nhưng lớp Infrequent Access vẫn tính phí truy xuất 0,01 USD mỗi GB. Vì thế tiền tiết kiệm được khi lưu có thể tiêu hết vào truy xuất nếu cứ đọc đi đọc lại cùng tệp. Trước khi chuyển lớp lưu trữ, bạn so lịch đọc thực tế với phí lưu và phí yêu cầu."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Change the local query to count submissions by day for the first week of October. Keep the plan inspection and order by date.","Đổi truy vấn cục bộ để đếm lượt gửi theo ngày trong tuần đầu tháng mười. Giữ kiểm kế hoạch và xếp theo ngày."],
    ["Run twice and compare the selected files with the earlier one-day scan. Explain whether the displayed plan tells you the network bill.","Chạy hai lần rồi so số tệp được chọn với lần quét một ngày. Giải thích kế hoạch hiển thị có cho biết hoá đơn mạng không."],
  ],
  giai: [
    p("Use the same script and replace the query with this version. The date range includes both endpoints and the grouping now returns one row per active date.",
      "Dùng cùng script và thay truy vấn bằng bản này. Khoảng ngày tính cả hai đầu và phép nhóm giờ trả một hàng mỗi ngày có hoạt động."),
    chay(`    query = f"""SELECT day, count(*) AS hits FROM {source}
        WHERE day BETWEEN DATE '2026-10-01' AND DATE '2026-10-07' AND event_name = 'submit_booking'
        GROUP BY day ORDER BY day"""`,
      `2026-10-01 24
2026-10-02 27
2026-10-03 33
2026-10-04 32
2026-10-05 29
2026-10-06 31
2026-10-07 36
Scanning Files: 7/91`, "python"),
    p("The first day has 24 submissions, and seven files survive the filter. The number of files says nothing about how many bytes crossed a network, especially in a local exercise. For an actual lake, compare storage request logs and transferred bytes with the plan.",
      "Ngày đầu có 24 lượt gửi và bảy tệp qua bộ lọc. Số tệp không cho biết bao nhiêu byte đi qua mạng, nhất là trong bài cục bộ. Với hồ thật, so nhật ký yêu cầu kho và byte đã truyền với kế hoạch."),
  ],
  tuKiem: [
    [["Why can DuckDB skip whole files?","Vì sao DuckDB bỏ qua được cả tệp?"],
      ["For October first, DuckDB can read the dates in the directory names before opening the Parquet files. That is how it selects just one of the 91 files in this example.","Khi bạn hỏi ngày đầu tháng mười, DuckDB đọc được ngày trong tên thư mục trước khi mở tệp Parquet. Nhờ vậy máy chỉ chọn một trong 91 tệp ở ví dụ này."]],
    [["What does the coordinator do in Trino?","Máy điều phối Trino làm gì?"],
      ["It plans and coordinates distributed work. Workers execute the pieces that read and process the data.","Nó lập kế hoạch và điều phối việc phân tán. Máy thợ thực thi các phần đọc và xử lý dữ liệu."]],
    [["What causes a shuffle?","Điều gì gây shuffle?"],
      ["Rows for one group may be scattered over workers. Combining them can require sending partial results to a common destination.","Hàng của một nhóm có thể nằm rải qua nhiều máy thợ. Ghép chúng có thể cần gửi kết quả từng phần tới một đích chung."]],
    [["Does free egress make a query free?","Egress miễn phí có làm truy vấn miễn phí không?"],
      ["Storage and requests can still cost money. The engine also needs compute resources to process what it reads.","Lưu trữ và yêu cầu vẫn có thể tốn tiền. Bộ máy còn cần tài nguyên tính toán để xử lý phần đọc được."]],
  ],
  phongVan: [
    [["When would you move a job to Spark?","Khi nào bạn chuyển công việc sang Spark?"],
      ["“I’d measure the local run after narrowing the files and columns. If it still misses its deadline and the work can be split, I’d try a distributed run and inspect the shuffle. I’d include the startup time because the user waits for that too.”","“Em đo lượt chạy cục bộ sau khi thu hẹp tệp và cột. Nếu vẫn trễ hạn và chia việc được, em thử chạy phân tán rồi xem shuffle. Em tính cả thời gian khởi động vì người dùng cũng phải chờ phần ấy.”"]],
    [["How would you support analysts across sources?","Bạn hỗ trợ nhà phân tích qua nhiều nguồn thế nào?"],
      ["“I’d test Trino with the connectors they actually need. I’d start with a common join and see where the filters run. If the same remote data crosses the network on every refresh, I’d consider publishing a small local copy on a schedule.”","“Em thử Trino với đúng connector họ cần. Em bắt đầu bằng phép nối phổ biến rồi xem bộ lọc chạy ở đâu. Nếu cùng dữ liệu từ xa đi qua mạng mỗi lần làm mới, em cân nhắc công bố bản cục bộ nhỏ theo lịch.”"]],
  ],
  tiep: link("data-engineering", "dataeng-6-1-dbt-co-ban", "6.1 — dbt basics: models, refs, sources", "6.1 — dbt cơ bản: model, ref, source"),
  lien: [
    link("data-engineering", "dataeng-1-4-duckdb", "DuckDB on your laptop", "DuckDB trên laptop"),
    link("python", "py-5-7-csv-excel", "Reading CSV in Python", "Đọc CSV bằng Python"),
  ],
});
