import { bai, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The booking export now spans years and your laptop runs out of memory while loading it. The team needs a total by screen and a closer look at rare cases. You’ll solve the first problem with small intermediate results and the second with a sample whose selection chances you can explain.", "Bản xuất đặt phòng giờ trải qua nhiều năm và laptop hết bộ nhớ khi nạp. Đội cần tổng theo màn hình và xem kỹ trường hợp hiếm. Bạn sẽ giải bài đầu bằng kết quả trung gian nhỏ và bài sau bằng mẫu có cơ hội chọn giải thích được."],
  noiDung: [
    h("What needs to fit on the desk?", "Thứ gì cần vừa mặt bàn?"),
    p("Imagine counting tickets from a hundred boxes. You can open one box at a time, write down how many tickets it contains and add the counts at the end. The boxes never have to fit on the desk together, provided you keep the running total.", "Bạn hình dung đếm vé từ một trăm hộp. Bạn mở từng hộp, ghi số vé bên trong rồi cộng số đếm cuối cùng. Các hộp không cần vừa trên bàn cùng lúc miễn bạn giữ tổng đang chạy."),
    p("The same idea works for a mean if you keep the sum and the number of known observations. Suppose one box contains two visits averaging ten minutes and another contains eight averaging twenty. Averaging the two averages gives fifteen, but the ten visits together average eighteen because the larger box contributes more.", "Ý ấy dùng được cho trung bình nếu giữ tổng và số quan sát đã biết. Giả sử một hộp có hai lượt trung bình mười phút, hộp khác tám lượt trung bình hai mươi. Trung bình hai trung bình là mười lăm nhưng cả mười lượt trung bình mười tám vì hộp lớn góp nhiều hơn."),
    soDo("A[Read a bounded batch] --> B[Keep mergeable summaries]\n  B --> C[Verify the final totals]", "A[Đọc lô giới hạn] --> B[Giữ tóm tắt cộng được]\n  B --> C[Kiểm tổng cuối]"),
    h("Practice with a deliberately small limit", "Luyện với giới hạn nhỏ có chủ đích"),
    p("The experiment file from lesson 0.1 fits comfortably in memory. Give yourself a limit of seven hundred rows at a time to practice the same method without downloading a huge file. The final batch will be shorter, which makes it a useful test of your arithmetic.", "Tệp experiment ở bài 0.1 vừa bộ nhớ dễ dàng. Bạn tự giới hạn bảy trăm dòng mỗi lần để luyện cách làm mà không tải tệp khổng lồ. Lô cuối ngắn hơn nên là phép thử tốt cho phép tính."),
    chay(`import pandas as pd

totals = {}
for part in pd.read_csv("experiment.csv", usecols=["variant", "hours_after"], chunksize=700):
    for name, rows in part.groupby("variant"):
        count, hours = totals.get(name, (0, 0.0))
        totals[name] = (count + rows.hours_after.count(), hours + rows.hours_after.sum())
for name, (count, hours) in sorted(totals.items()):
    print(name, count, round(hours, 1), round(hours / count, 4))`,
      `new 3039 25328.9 8.3346
old 2961 23723.5 8.012`, "python"),
    p("The reader selects two columns and yields the next batch on each iteration. Inside the batch the group loop retrieves the previous count and sum, starting from zero for a new screen. The update adds known hours and counts only known measurements, so missing durations would not inflate the denominator.", "Trình đọc chọn hai cột và trả lô tiếp theo mỗi vòng. Trong lô, vòng nhóm lấy số đếm và tổng trước đó, bắt đầu từ 0 cho màn hình mới. Cập nhật cộng giờ đã biết và chỉ đếm phép đo đã biết nên thời lượng thiếu không làm phồng mẫu số."),
    p("The last loop sorts for a stable display and divides only after all batches have contributed. A group with no known values would need a separate missing result rather than a division by zero. In this file both groups have complete hours.", "Vòng cuối sắp để hiển thị ổn định rồi chỉ chia sau khi mọi lô đã góp. Nhóm không có giá trị biết cần kết quả thiếu riêng thay vì chia cho 0. Trong tệp này cả hai nhóm đủ giờ."),
    h("Let an engine choose the reading plan", "Để công cụ chọn kế hoạch đọc"),
    p("DuckDB can query a file directly, and a Parquet reader can often skip columns you never request. A CSV reader still has to find the fields in each text record. Both can produce the same small summary, but the amount of work required can differ.", "DuckDB truy vấn trực tiếp tệp, còn trình đọc Parquet thường bỏ qua được cột chưa yêu cầu. Trình đọc CSV vẫn phải tìm trường trong từng bản ghi chữ. Cả hai có thể tạo cùng tóm tắt nhỏ nhưng lượng việc cần làm có thể khác."),
    p("Polars offers a lazy query that describes operations before execution. Imagine giving a kitchen the whole order at once so the cook can reuse ingredients and avoid preparing a dish that nobody requested. The engine can similarly move filters and column selection closer to the read.", "Polars cung cấp truy vấn trì hoãn (lazy) mô tả thao tác trước khi chạy. Bạn hình dung đưa bếp cả đơn một lần để đầu bếp tận dụng nguyên liệu và tránh chuẩn bị món không ai gọi. Công cụ cũng có thể đẩy lọc và chọn cột gần bước đọc hơn."),
    chay(`import duckdb
import polars as pl

db = duckdb.connect()
db.execute("COPY (SELECT * FROM 'experiment.csv') TO 'large_demo.parquet' (FORMAT PARQUET)")
for file in ["experiment.csv", "large_demo.parquet"]:
    rows = db.sql(f"""
        SELECT variant, count(hours_after), round(avg(hours_after), 4)
        FROM '{file}' GROUP BY variant ORDER BY variant
    """).fetchall()
    print(file, rows)
query = (pl.scan_parquet("large_demo.parquet").group_by("variant")
         .agg(pl.col("hours_after").count().alias("known"), pl.col("hours_after").mean().round(4))
         .sort("variant"))
print(query.collect(engine="streaming").rows())`,
      `experiment.csv [('new', 3039, 8.3346), ('old', 2961, 8.012)]
large_demo.parquet [('new', 3039, 8.3346), ('old', 2961, 8.012)]
[('new', 3039, 8.3346), ('old', 2961, 8.012)]`, "python"),
    p("The copy creates a second representation for this small demonstration. The SQL loop changes only the input file and counts nonmissing values before calculating the average. The Polars expression describes the same grouped result, and collection requests streaming execution before returning the two rows.", "Lệnh copy tạo bản biểu diễn thứ hai cho minh hoạ nhỏ. Vòng SQL chỉ đổi tệp vào và đếm giá trị không thiếu trước khi tính trung bình. Biểu thức Polars mô tả cùng kết quả nhóm, lệnh thu kết quả yêu cầu chạy theo luồng trước khi trả hai dòng."),
    p("Streaming can reduce memory use when operations can work in batches. A huge join, a global sort or a result with millions of distinct keys can still need considerable memory or temporary disk space. Check the workload on representative data before promising that a particular plan will fit.", "Xử lý theo luồng có thể giảm bộ nhớ khi thao tác làm theo lô được. Phép ghép lớn, sắp toàn bộ hoặc kết quả hàng triệu khoá riêng vẫn có thể cần nhiều RAM hay đĩa tạm. Bạn kiểm công việc trên dữ liệu đại diện trước khi hứa kế hoạch sẽ vừa."),
    loi("A reviewer reads only the first thousand rows because they load quickly. If the file is sorted by date or room, the sample can describe a single period or location. Draw across the entire frame and record the chance each record had of being selected.", "Người kiểm chỉ đọc nghìn dòng đầu vì tải nhanh. Nếu tệp sắp theo ngày hay phòng, mẫu có thể chỉ mô tả một giai đoạn hay địa điểm. Bạn rút trên toàn khung và ghi cơ hội mỗi bản ghi được chọn."),
    p("The sample in this exercise is especially useful for a review of the booking experience. A reviewer gets twenty chances to inspect a return visit even though returning users make up only about a fifth of the original file. That gives the team more material for diagnosing rare problems without pretending that half of all users returned.", "Mẫu trong bài đặc biệt hữu ích để kiểm trải nghiệm đặt phòng. Người kiểm có hai mươi cơ hội xem lượt quay lại dù người quay lại chỉ chiếm khoảng một phần năm tệp gốc. Đội có thêm tư liệu chẩn đoán vấn đề hiếm mà không cần coi một nửa người dùng đã quay lại."),
    p("For a large export you can draw a fixed number of records without knowing the final size in advance. Start by filling a small container with the first records you read. When the next record arrives, give it a chance to replace one of the records in the container, with that chance decreasing as the number seen grows.", "Với bản xuất lớn, bạn có thể rút số bản ghi cố định mà không biết trước cỡ cuối. Bạn bắt đầu bằng cách lấp hộp nhỏ với bản ghi đầu. Khi bản ghi tiếp theo đến, cho nó cơ hội thay một bản ghi trong hộp, cơ hội ấy giảm khi số đã xem tăng."),
    p("For example, if the container holds ten records and you have just seen the twentieth, let that record enter with probability ten out of twenty. If it enters, replace one of the ten current records uniformly at random. This procedure is called reservoir sampling and gives every record seen so far the same chance of being retained.", "Chẳng hạn hộp chứa mười bản ghi và bạn vừa thấy bản ghi thứ hai mươi, bạn cho nó vào với xác suất mười trên hai mươi. Nếu vào thì thay ngẫu nhiên đều một trong mười bản ghi hiện tại. Cách này gọi là lấy mẫu hồ chứa (reservoir sampling) và cho mọi bản ghi đã thấy cơ hội được giữ ngang nhau."),
    p("The reason is easiest to see with a container of one. The first ticket starts inside, the second has a one-in-two chance to replace it and the third has a one-in-three chance. Each of the first two survives the third draw with probability two out of three, leaving all three tickets equally likely to be inside.", "Lý do dễ thấy nhất với hộp một chỗ. Vé đầu nằm trong, vé thứ hai có cơ hội một trên hai thay nó và vé thứ ba có cơ hội một trên ba. Mỗi vé đầu sống sót qua lượt ba với xác suất hai trên ba, khiến cả ba vé có cơ hội nằm trong hộp ngang nhau."),
    p("Keep a separate container for each group and count how many records passed through each one. This gives you the group sizes needed for weighting and a bounded sample, provided the number of groups itself stays manageable.", "Bạn giữ hộp riêng cho từng nhóm và đếm số bản ghi đi qua từng hộp. Như vậy có cỡ nhóm cần cho trọng số và mẫu giới hạn, miễn số nhóm vẫn quản lý được."),
    p("For a manual audit, save the selected identifiers as well as the random seed. A later export may reorder the same users, and you want to know which records the reviewer actually examined.", "Khi kiểm thủ công, bạn lưu mã đã chọn cùng hạt giống. Bản xuất sau có thể đổi thứ tự cùng người dùng, bạn cần biết người kiểm đã xem bản ghi nào."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Inspect twenty users who booked again and twenty who did not. Compare the unweighted share with the original share and a weighted estimate.", "Xem hai mươi người đặt lại và hai mươi người không đặt lại. So tỷ lệ chưa gán trọng số với tỷ lệ gốc và ước lượng có trọng số."],
    ["Use the same sample to estimate mean hours. Explain what information you would need to repeat this design on a much larger file.", "Dùng cùng mẫu ước lượng giờ trung bình. Giải thích cần thông tin gì để lặp thiết kế trên tệp lớn hơn nhiều."],
  ],
  giai: [
    chay(`import pandas as pd

d = pd.read_csv("experiment.csv")
groups = d.groupby("booked_again")
counts = groups.size()
sample = groups.sample(n=20, random_state=19)
weight = sample.booked_again.map(counts) / 20
print(counts.to_dict(), len(sample))
for field in ["booked_again", "hours_after"]:
    x = sample[field]
    print(field, round(x.mean(), 4), round((x * weight).sum() / weight.sum(), 4),
          round(d[field].mean(), 4))`,
      `{0: 4679, 1: 1321} 40
booked_again 0.5 0.2202 0.2202
hours_after 7.585 7.5066 8.1754`, "python"),
    p("The group counts give the original sizes and the sample draws twenty distinct records from each. Each sampled person represents the original group size divided by twenty. The weighted calculation adds the represented values and divides by the total represented population.", "Số đếm nhóm cho cỡ gốc, mẫu rút hai mươi bản ghi riêng mỗi nhóm. Mỗi người trong mẫu đại diện cỡ nhóm gốc chia hai mươi. Phép tính trọng số cộng giá trị đại diện rồi chia tổng dân số đại diện."),
    p("The booking share is exact after weighting because the groups were defined by that flag. The hours estimate still varies because the sampled people can differ from others within each group. On a large file you could count groups in one pass and maintain a random sample within each group in another.", "Tỷ lệ đặt lại chính xác sau gán trọng số vì nhóm được định nghĩa bằng chính cờ đó. Ước lượng giờ vẫn biến động vì người được chọn có thể khác người khác cùng nhóm. Với tệp lớn, bạn có thể đếm nhóm lượt đầu rồi giữ mẫu ngẫu nhiên trong từng nhóm ở lượt khác."),
  ],
  tuKiem: [
    [["Why keep counts alongside sums?", "Vì sao giữ số đếm cạnh tổng?"], ["The count supplies the denominator for the combined mean. Batch averages alone lose that information.", "Số đếm cấp mẫu số cho trung bình gộp. Riêng trung bình lô mất thông tin ấy."]],
    [["Can you average batch medians?", "Lấy trung bình trung vị lô được không?"], ["That generally fails to recover the overall median. You need information about the ordering across batches.", "Cách ấy thường không khôi phục trung vị chung. Bạn cần thông tin thứ tự qua các lô."]],
    [["Does lazy execution guarantee low memory use?", "Chạy trì hoãn đảm bảo dùng ít bộ nhớ không?"], ["It gives the engine an opportunity to optimize. The operations and size of the result still matter.", "Nó cho công cụ cơ hội tối ưu. Thao tác và cỡ kết quả vẫn quan trọng."]],
    [["Why sample rare cases deliberately?", "Vì sao chủ động lấy mẫu ca hiếm?"], ["You get enough examples to inspect. Population estimates then need the original selection chances.", "Bạn có đủ ví dụ để xem. Ước lượng tổng thể khi ấy cần cơ hội chọn gốc."]],
  ],
  phongVan: [
    [["How do you approach a file larger than RAM?", "Bạn tiếp cận tệp lớn hơn RAM thế nào?"], ["“I’d identify the columns and the smallest summary that answers the question. Then I’d try a direct query or a batch calculation and check the result on a known subset.”", "“Em xác định cột và tóm tắt nhỏ nhất trả lời được câu hỏi. Sau đó em thử truy vấn trực tiếp hay tính theo lô rồi kiểm trên tập con đã biết.”"]],
    [["How would you sample for a manual review?", "Bạn lấy mẫu để kiểm thủ công thế nào?"], ["“I’d define groups that need separate attention and draw randomly within each. I’d keep the group sizes so we can distinguish the review sample from the population.”", "“Em định nhóm cần chú ý riêng rồi rút ngẫu nhiên trong từng nhóm. Em giữ cỡ nhóm để phân biệt mẫu kiểm với tổng thể.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-3-1-ngu-phap-do-hoa", "3.1 — The grammar of graphics: data, aesthetics, geometry", "3.1 — Ngữ pháp đồ hoạ: dữ liệu, thuộc tính thị giác, hình học"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("data-engineering", "dataeng-5-3-query-engine", "5.3 — Query engines on the lake: DuckDB, Trino, Spark", "5.3 — Công cụ truy vấn trên lake: DuckDB, Trino, Spark"),
    link("python", "py-10-2-pandas-doc-du-lieu", "10.2 — Loading and exploring data with pandas", "10.2 — Đọc và khám phá dữ liệu với pandas"),
  ],
});
