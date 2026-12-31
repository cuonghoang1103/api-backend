import { bai, hinh, p, h, loi, chay, mau, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The operations lead wants to know whether bookings are rising or whether Friday simply looked busy. Your colleague has a database query and you have a daily file. You’ll agree on the boundaries of a histogram and a seven-day average, then reproduce both with DuckDB.", "Trưởng vận hành hỏi lượt đặt đang tăng hay thứ Sáu tình cờ đông. Đồng nghiệp có truy vấn cơ sở dữ liệu còn bạn có tệp theo ngày. Hai người sẽ thống nhất biên histogram và trung bình bảy ngày rồi bạn dựng lại cả hai bằng DuckDB."],
  noiDung: [
    h("A question you can answer near the data", "Câu hỏi có thể trả lời ngay cạnh dữ liệu"),
    p("Imagine a year of booking slips in a cabinet. To count the days with more than ninety bookings, you could carry every slip to your desk or ask the person at the cabinet to count the relevant ones. SQL lets the engine do that counting where it can read the data directly.", "Bạn hình dung một năm phiếu đặt trong tủ. Để đếm ngày vượt chín mươi lượt, bạn có thể mang mọi phiếu về bàn hoặc nhờ người cạnh tủ đếm phiếu liên quan. SQL cho phép công cụ đếm ngay nơi đọc được dữ liệu."),
    p("That can save time when a database can filter early and send a small result across the network. If the table is already in memory and you need a custom Python calculation, pandas may be quicker. Compare the full path from reading the data to receiving the result before choosing.", "Cách ấy có thể tiết kiệm thời gian khi cơ sở dữ liệu lọc sớm rồi gửi kết quả nhỏ qua mạng. Nếu bảng đã trong bộ nhớ và bạn cần phép tính Python riêng, pandas có thể nhanh hơn. Bạn so cả đường từ đọc dữ liệu tới nhận kết quả trước khi chọn."),
    soDo("A[Agree on boundaries] --> B[Query the file]\n  B --> C[Check the result against the source]", "A[Thống nhất biên] --> B[Truy vấn tệp]\n  B --> C[Đối chiếu nguồn]"),
    h("Where do the boundary values go?", "Giá trị sát biên rơi vào đâu?"),
    p("Suppose the team wants five bins of thirty bookings each, starting at zero. A day with twenty-nine belongs in the first bin and a day with thirty belongs in the second. A day with exactly one hundred and fifty needs a separate overflow category because the upper endpoint is excluded.", "Giả sử đội cần năm khoảng mỗi khoảng ba mươi lượt, bắt đầu từ 0. Ngày hai mươi chín vào khoảng đầu, ngày ba mươi vào khoảng hai. Ngày đúng một trăm năm mươi cần nhóm vượt biên riêng vì đầu trên bị loại."),
    p("PostgreSQL calls this operation width_bucket. With ascending boundaries the bucket numbers run from one to the requested count, with zero below the lower limit and one more than the count at or above the upper limit. The following PostgreSQL statement is for reading only and was not run here.", "PostgreSQL gọi phép này là width_bucket. Với biên tăng, số khoảng chạy từ một tới số yêu cầu, dưới biên thấp là 0 và từ biên cao trở lên là số khoảng cộng một. Câu PostgreSQL sau chỉ đọc hiểu, chưa chạy."),
    mau("sql", "SELECT width_bucket(bookings, 0, 150, 5) AS bucket, count(*) AS days FROM daily GROUP BY 1 ORDER BY 1;"),
    p("The four arguments are the measured value, the lower endpoint, the upper endpoint and the number of equal intervals. Grouping by the first output column puts days in the same bucket together. Sorting by that column keeps the intervals in numeric order for a chart.", "Bốn đối số là giá trị đo, đầu dưới, đầu trên và số khoảng bằng nhau. Nhóm theo cột kết quả đầu gom ngày vào cùng khoảng. Sắp theo cột ấy giữ khoảng theo thứ tự số để vẽ."),
    h("Check the same rule on a local file", "Kiểm cùng luật trên tệp local"),
    p("Every row of daily.csv contains a date and a count. The histogram needs only the count, so we create a Parquet copy that lets the reader select individual columns. Before querying the file, try values near the boundaries to catch a day with thirty bookings being assigned to the first bin.", "Trong tệp daily ở bài 0.1, mỗi ngày có một dòng ghi ngày và số lượt đặt. Khi đếm ngày theo khoảng, ta chỉ cần cột lượt đặt nên lưu thêm một bản Parquet, định dạng cho phép đọc riêng từng cột. Trước khi truy vấn cả tệp, ta thử đưa vào vài số nằm sát biên để phát hiện trường hợp ngày có 30 lượt bị tính nhầm vào hộp đầu."),
    chay(`import duckdb

db = duckdb.connect()
db.execute("COPY (SELECT * FROM 'daily.csv') TO 'daily.parquet' (FORMAT PARQUET)")
bucket = """CASE WHEN bookings < 0 THEN 0 WHEN bookings >= 150 THEN 6
            ELSE floor(bookings / 30)::INTEGER + 1 END"""
print(db.sql(f"""
    SELECT bookings, {bucket} AS bin
    FROM (VALUES (-1), (0), (29), (30), (149), (150)) AS t(bookings)
    ORDER BY bookings
""").fetchall())
rows = db.sql(f"""
    SELECT {bucket} AS bin, count(*) AS days
    FROM 'daily.parquet' GROUP BY 1 ORDER BY 1
""").fetchall()
print(rows, sum(n for _, n in rows))`,
      `[(-1, 0), (0, 1), (29, 1), (30, 2), (149, 5), (150, 6)]
[(1, 10), (2, 114), (3, 224), (4, 130), (5, 2)] 480`, "python"),
    p("The connection lives in the current Python process. The copy writes the CSV rows to a derived file, and the expression handles the two outside cases before rounding down the quotient for ordinary values. Adding one moves the first interval from zero to one.", "Kết nối sống trong tiến trình Python hiện tại. Lệnh copy ghi dòng CSV sang tệp dẫn xuất, biểu thức xử lý hai trường hợp ngoài trước khi làm tròn xuống thương số cho giá trị thường. Cộng một chuyển khoảng đầu từ 0 sang một."),
    p("The first query tests the edges using six invented counts. The second reads the Parquet file and returns one row per occupied interval. The final sum should recover all 480 days, and an empty interval would need an explicit zero if you wanted to display it. Locate the tallest bin.", "Truy vấn đầu kiểm biên với sáu số đếm giả. Truy vấn sau đọc Parquet và trả mỗi khoảng có dữ liệu một dòng. Tổng cuối phải khôi phục đủ 480 ngày, khoảng trống cần số 0 rõ ràng nếu muốn hiển thị. Tìm cột cao nhất."),
    hinh({ x: [0, 150], y: [0, 257.6], truc: ["Bookings", "Lượt đặt", "Days", "Ngày"], ve: [
      { cot: [[15.0, 10], [45.0, 114], [75.0, 224], [105.0, 130], [135.0, 2]], be: 30, mau: "xanh" }
    ] },
      "The five SQL buckets, each thirty bookings wide.", "Năm khoảng SQL, mỗi khoảng rộng ba mươi lượt."),
    p("Does 90 belong to the tallest bin?", "90 có thuộc cột cao nhất không?"),
    h("A window that travels with each day", "Cửa sổ đi theo từng ngày"),
    p("Suppose Monday has 60 bookings, Tuesday 90 and Wednesday 120. For one average, add the counts to get 270 and divide by three to get 90. If the lead wants to see what changed between Tuesday and Wednesday, keep each day and add a running calculation beside it so the original counts remain available.", "Chẳng hạn thứ Hai có 60 lượt, thứ Ba 90 và thứ Tư 120. Nếu chỉ muốn biết ba ngày trung bình bao nhiêu, bạn cộng được 270 rồi chia ba, ra 90. Nhưng nếu trưởng nhóm cần xem nhu cầu đã đổi thế nào từ thứ Ba sang thứ Tư, ta phải giữ từng dòng và gắn thêm trung bình tính tới ngày đó."),
    p("A grouped average would collapse a week into one row. A window function keeps each day and looks at neighboring rows to calculate an extra value. Imagine sliding a ruler over seven calendar squares and writing the average on the last square each time.", "Trung bình theo nhóm sẽ gộp tuần thành một dòng. Hàm cửa sổ giữ từng ngày và nhìn các dòng lân cận để tính giá trị thêm. Bạn hình dung trượt thước qua bảy ô lịch rồi viết trung bình vào ô cuối mỗi lần."),
    p("If Tuesday is missing, the last seven rows can span eight days because SQL reaches back into the previous week. In PostgreSQL, order by date and use <code>RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW</code> for seven calendar days. The frame runs from six days ago through today, but a missing Tuesday still leaves only six measurements, so report the count as well.", "Giả sử bảng thiếu thứ Ba, bảy dòng cuối có thể trải qua tám ngày vì SQL phải lấy thêm một dòng của tuần trước. Muốn lấy đúng bảy ngày lịch trong PostgreSQL, bạn dùng <code>RANGE BETWEEN INTERVAL '6 days' PRECEDING AND CURRENT ROW</code> sau khi sắp theo ngày. Cách này lấy từ sáu ngày trước đến hôm nay, nhưng nếu thứ Ba thiếu thì vẫn chỉ có sáu số để tính, nên bạn cần báo cả số ngày có dữ liệu."),
    loi("An analyst filters for the final week before calculating a moving average because only that week will appear in the report. The first six days then lose part of their history. Compute the window first and filter its result afterwards.", "Nhà phân tích lọc tuần cuối trước khi tính trung bình trượt vì báo cáo chỉ hiện tuần đó. Sáu ngày đầu mất một phần lịch sử. Bạn tính cửa sổ trước rồi lọc kết quả sau."),
    p("There is a quick way to check the interpretation of the final result. The last day has ninety-six bookings, yet the seven-day average is below ninety. That makes sense if quieter days earlier in the week brought the average down, and you can verify it by adding the seven counts directly.", "Có cách nhanh để kiểm cách hiểu kết quả cuối. Ngày cuối có chín mươi sáu lượt nhưng trung bình bảy ngày dưới chín mươi. Điều đó hợp lý nếu ngày vắng hơn đầu tuần kéo trung bình xuống, bạn có thể kiểm bằng cách cộng trực tiếp bảy số."),
    p("The average also changes slowly because two adjacent windows share six days. A small drop between Wednesday and Thursday could come from the day that left the window rather than a dramatic change in demand. Compare the incoming and outgoing counts before describing a sudden shift.", "Trung bình cũng đổi chậm vì hai cửa sổ kề nhau chung sáu ngày. Mức giảm nhỏ từ thứ Tư sang thứ Năm có thể do ngày ra khỏi cửa sổ chứ không do nhu cầu đổi mạnh. Bạn so số vào và ra trước khi mô tả biến động đột ngột."),
    p("For a trend report, keep the raw daily values beside the moving average so the reader can see both the weekly cycle and the broader movement. If you need a comparison between two distinct weeks, choose two windows that share no days. Otherwise the same busy day can influence both sides of the comparison.", "Với báo cáo xu hướng, bạn giữ số ngày gốc cạnh trung bình trượt để người đọc thấy cả chu kỳ tuần và biến động rộng hơn. Nếu cần so hai tuần riêng, bạn chọn hai cửa sổ không chung ngày nào. Nếu không, cùng một ngày đông có thể ảnh hưởng cả hai phía."),
    p("DuckDB uses <code>quantile_cont</code> below to find the three cut points that divide ordered values into quarters. In PostgreSQL you would write <code>SELECT percentile_cont(ARRAY[0.25, 0.5, 0.75]) WITHIN GROUP (ORDER BY bookings) FROM daily;</code> The array names the quarter, halfway and three-quarter positions, and the ordering uses booking counts. This PostgreSQL example is for reading only and was not run.", "Để tìm ba mốc chia danh sách đã sắp thành bốn phần, DuckDB dùng <code>quantile_cont</code> như bên dưới. Trong PostgreSQL, câu tương ứng là <code>SELECT percentile_cont(ARRAY[0.25, 0.5, 0.75]) WITHIN GROUP (ORDER BY bookings) FROM daily;</code> Ba số trong mảng chỉ vị trí một phần tư, một nửa và ba phần tư, còn <code>ORDER BY</code> cho biết phải xếp ngày theo số lượt đặt. Câu PostgreSQL này đọc hiểu, chưa chạy."),
    p("One detail matters for the boundary test. The negative count is deliberately impossible in the booking file, and it checks the lower overflow branch. A real negative count should prompt a source audit before you publish the distribution.", "Có chi tiết quan trọng trong phép thử biên. Số đếm âm cố ý bất khả thi trong tệp đặt phòng để kiểm nhánh dưới biên. Số âm thật cần được kiểm nguồn trước khi công bố phân phối."),
    p("With the boundary rule recorded, you can compare next month’s histogram using exactly the same intervals.", "Khi đã ghi luật biên, bạn có thể so histogram tháng sau bằng đúng các khoảng ấy."),
    p("When comparing outputs, you may be surprised to find a SQL average on day one and <code>NaN</code> in pandas. SQL uses the available days for the first six rows, whereas <code>rolling(7)</code> waits for seven measurements by default. The final three dates have full windows in both calculations.", "Khi đối chiếu hai bảng, bạn có thể ngạc nhiên vì SQL đã có trung bình ngay ngày đầu, còn pandas lại hiện <code>NaN</code>. Với sáu dòng đầu, SQL tính trên số ngày hiện có, trong khi <code>rolling(7)</code> mặc định chờ đủ bảy số. Vì thế ta so ba ngày cuối, nơi cả hai bên đều có đủ một tuần."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use DuckDB to compute three booking percentiles and the last three seven-day averages. Verify the calendar and compare the answers with pandas.", "Dùng DuckDB tính ba phân vị lượt đặt và ba trung bình bảy ngày cuối. Kiểm lịch và so đáp án với pandas."],
    ["Use the original CSV so the exercise runs independently. Explain which days contribute to the final window.", "Dùng CSV gốc để bài chạy độc lập. Giải thích ngày nào góp vào cửa sổ cuối."],
  ],
  giai: [
    chay(`import duckdb
import pandas as pd

d = pd.read_csv("daily.csv", parse_dates=["day"]).sort_values("day")
assert d.day.diff().dropna().eq(pd.Timedelta(days=1)).all()
q = duckdb.sql("""
    SELECT quantile_cont(bookings, [0.25, 0.5, 0.75]) FROM 'daily.csv'
""").fetchall()[0][0]
assert q == d.bookings.quantile([.25, .5, .75]).tolist()
print(q)
rows = duckdb.sql("""
    WITH trends AS (
        SELECT day, bookings, avg(bookings) OVER (
            ORDER BY day ROWS BETWEEN 6 PRECEDING AND CURRENT ROW
        ) AS avg7 FROM 'daily.csv'
    )
    SELECT day, bookings, round(avg7, 2) FROM trends ORDER BY day DESC LIMIT 3
""").fetchall()
print([(str(day), n, value) for day, n, value in rows])
assert [r[2] for r in rows] == d.bookings.rolling(7).mean().round(2).tolist()[-3:][::-1]`,
      `[58.75, 79.0, 90.0]
[('2026-12-24', 96, 89.86), ('2026-12-23', 107, 90.71), ('2026-12-22', 104, 90.57)]`, "python"),
    p("The date check demands a one-day gap between adjacent rows. The continuous quantile function interpolates between observations when necessary, and the first assertion checks the same three positions in pandas. The query then orders days and includes the current row plus six preceding ones.", "Phép kiểm ngày đòi khoảng cách một ngày giữa dòng kề. Hàm phân vị liên tục nội suy giữa quan sát khi cần, phép kiểm đầu so cùng ba vị trí trong pandas. Truy vấn sau sắp ngày rồi lấy dòng hiện tại cùng sáu dòng trước."),
    p("The outer query selects the latest three dates only after calculating the averages. The last check reverses the pandas values to match descending SQL order. The last average includes the final date and its six calendar predecessors. Compare the last dot with the dashed mean.", "Truy vấn ngoài chọn ba ngày muộn nhất sau khi tính trung bình. Phép kiểm cuối đảo giá trị pandas cho khớp thứ tự SQL giảm dần. Trung bình cuối gồm ngày cuối và sáu ngày lịch trước nó. So chấm cuối với trung bình nét đứt."),
    hinh({ x: [17, 25], y: [30, 120], truc: ["December 2026", "Tháng 12/2026", "Bookings", "Lượt đặt"], ve: [
      { gay: [[18, 95], [19, 72], [20, 57], [21, 98], [22, 104], [23, 107], [24, 96]], mau: "xanh" },
      { diem: [[18, 95], [19, 72], [20, 57], [21, 98], [22, 104], [23, 107], [24, 96]], mau: "xanh" },
      { doan: [[18, 89.86], [24, 89.86]], mau: "cam", net: "dut", chu: ["89.86", "89,86"], lech: [95, -8] }
    ] },
      "Seven days behind the final SQL average.", "Bảy ngày tạo nên trung bình SQL cuối."),
    p("Which days pull it down?", "Ngày nào kéo trung bình xuống?"),
  ],
  tuKiem: [
    [["Why check the exact upper boundary?", "Vì sao kiểm đúng biên trên?"], ["The upper endpoint belongs to overflow. Counting it in the final bin would change the histogram.", "Đầu trên thuộc nhóm vượt biên. Đếm vào khoảng cuối sẽ đổi histogram."]],
    [["Does a window reduce the row count?", "Cửa sổ có giảm số dòng không?"], ["The calculation adds a value to each row. A later filter can reduce the displayed rows.", "Phép tính thêm giá trị cho từng dòng. Bộ lọc sau có thể giảm số dòng hiện."]],
    [["Why might Parquet help?", "Vì sao Parquet có thể hữu ích?"], ["The reader can skip unused columns. That reduces reading when a wide file supplies only a few needed fields.", "Trình đọc có thể bỏ cột thừa. Như vậy giảm đọc khi tệp rộng chỉ cần vài trường."]],
    [["What breaks a seven-row daily average?", "Điều gì làm hỏng trung bình ngày bảy dòng?"], ["Missing or duplicate dates break the calendar interpretation. Check both before reporting a weekly trend.", "Ngày thiếu hoặc trùng phá nghĩa lịch. Bạn kiểm cả hai trước khi báo xu hướng tuần."]],
  ],
  phongVan: [
    [["When do you choose SQL over pandas?", "Khi nào bạn chọn SQL thay pandas?"], ["“I’d start with SQL when the data already sit in a database and I only need a small summary. I’d measure the transfer cost as part of the comparison.”", "“Em bắt đầu bằng SQL khi dữ liệu sẵn trong cơ sở dữ liệu và chỉ cần tóm tắt nhỏ. Em tính cả chi phí truyền khi so.”"]],
    [["How do you verify a moving average?", "Bạn kiểm trung bình trượt thế nào?"], ["“I’d calculate one window by hand and check the dates it covers. Then I’d compare the full result with a second implementation and inspect the first incomplete windows.”", "“Em tính tay một cửa sổ và kiểm ngày nó bao phủ. Sau đó em so kết quả với cách làm thứ hai và xem các cửa sổ thiếu ở đầu.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-6-du-lieu-lon", "2.6 — EDA when data is bigger than RAM: DuckDB, Polars, sampling and chunked reading", "2.6 — EDA khi dữ liệu lớn hơn RAM: DuckDB, Polars, lấy mẫu và đọc từng khúc"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("postgresql", "postgresql-8-1-window-la-gi", "8.1 — What a window function is: aggregate without collapsing", "8.1 — Hàm cửa sổ là gì: tổng hợp mà không gộp dòng"),
    link("data-engineering", "dataeng-5-3-query-engine", "5.3 — Query engines on the lake: DuckDB, Trino, Spark", "5.3 — Công cụ truy vấn trên lake: DuckDB, Trino, Spark"),
  ],
});
