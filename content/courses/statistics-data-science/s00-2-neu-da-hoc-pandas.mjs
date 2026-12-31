import { bai, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A colleague says the new booking screen gained twenty minutes per person. You get the same number in pandas, yet her report describes regular users and yours covers everyone. You’ll turn five habits into checks that let both of you find the first place your definitions diverge.", "Đồng nghiệp báo màn hình đặt phòng mới giúp mỗi người dùng thêm hai mươi phút. Bạn tính bằng pandas ra cùng con số, nhưng báo cáo của chị ấy nói về khách quen còn của bạn tính mọi người. Bạn sẽ tập năm thói quen để cả hai tìm được chỗ định nghĩa bắt đầu khác nhau."],
  noiDung: [
    h("Start with the unit of observation", "Bắt đầu từ đơn vị quan sát"),
    p("Before counting people, imagine that a single person booked three rooms this month. Counting rows in a booking log would give you three, while counting people would give you one. The experiment file from lesson 0.1 promises one row per assigned user, which makes that promise worth testing before you calculate anything.", "Trước khi đếm người, bạn hình dung một người đặt ba phòng trong tháng. Đếm dòng trong nhật ký đặt phòng thì ra ba, đếm người thì ra một. Tệp thí nghiệm ở bài 0.1 hứa mỗi người được chia nhóm có một dòng, nên bạn kiểm lời hứa đó trước khi tính."),
    soDo("A[Check the contract] --> B[Record each exclusion]\n  B --> C[Compare independent totals]", "A[Kiểm quy ước] --> B[Ghi từng lần loại]\n  B --> C[Đối chiếu tổng độc lập]"),
    h("First habit, read the type and the unit together", "Thói quen đầu tiên, đọc kiểu cùng đơn vị"),
    p("A numeric column can contain minutes, hours or the number of sessions. A type check will catch text in a column of hours, but it can’t tell you whether the export changed units last Tuesday. Write down the unit from the source and check a record against a duration you can verify.", "Cột số có thể chứa phút, giờ hoặc số phiên. Kiểm kiểu sẽ bắt được chữ trong cột giờ nhưng không biết đợt xuất tệp thứ Ba tuần trước có đổi đơn vị không. Bạn ghi đơn vị theo nguồn rồi đối chiếu một bản ghi với thời lượng kiểm chứng được."),
    p("The two hour columns here cover different months. A user with zero hours before the change might be trying the service for the first time, so zero is a legitimate measurement. An empty cell would leave you wondering whether the time was recorded at all.", "Hai cột giờ ở đây ứng với hai tháng khác nhau. Người có số giờ bằng 0 trước thay đổi có thể đang dùng dịch vụ lần đầu nên số 0 là phép đo hợp lệ. Ô trống lại khiến bạn phải hỏi thời gian có được ghi nhận hay chưa."),
    h("Second habit, keep a record of who leaves", "Thói quen thứ hai, ghi lại ai bị loại"),
    p("The team wants a separate figure for people who used a room before the experiment. Suppose you take out people with no hours last month and then keep only those who booked again. You have just changed the question twice, and the second change depends on something the new screen itself can influence.", "Đội muốn có số riêng cho người đã dùng phòng trước thí nghiệm. Giả sử bạn bỏ người không có giờ tháng trước rồi chỉ giữ người đặt lại. Bạn vừa đổi câu hỏi hai lần, lần thứ hai còn phụ thuộc vào điều chính màn hình mới có thể tác động."),
    chay(`import pandas as pd

d = pd.read_csv("experiment.csv")
assert d.user_id.is_unique and d.user_id.notna().all()
assert set(d.variant) == {"new", "old"}
assert d.booked_again.isin([0, 1]).all()
hours = d[["hours_before", "hours_after"]]
assert hours.ge(0).all().all()
print(hours.dtypes.to_dict())
print("all", len(d))
for name, keep in [("prior use", d.hours_before > 0),
                   ("returned", d.booked_again == 1)]:
    removed = d.loc[~keep, "variant"].value_counts().to_dict()
    d = d.loc[keep]
    print(name, len(d), sorted(removed.items()))`,
      `{'hours_before': dtype('float64'), 'hours_after': dtype('float64')}
all 6000
prior use 5970 [('new', 16), ('old', 14)]
returned 1317 [('new', 2311), ('old', 2342)]`, "python"),
    p("The first checks reject duplicate or missing identifiers, unexpected screen labels and invalid booking flags. The hour check requires both measurements to be present and nonnegative in these data. The printout shows the inferred types, which you can compare with the expected numeric columns.", "Các phép kiểm đầu chặn mã trùng hoặc thiếu, tên màn hình lạ và cờ đặt lại sai. Trong bộ này, phép kiểm giờ yêu cầu đủ cả hai phép đo và đều không âm. Dòng in cho thấy kiểu suy ra để bạn đối chiếu với hai cột số mong đợi."),
    p("The loop builds both masks from the original table. At each step the current index aligns with the original mask, so the removed counts refer only to people still eligible at that step. Add the removed counts to the final count and you should recover the starting population.", "Vòng lặp tạo cả hai mặt nạ lọc từ bảng ban đầu. Mỗi bước, chỉ số hiện tại khớp với mặt nạ gốc nên số bị loại chỉ tính những người còn đủ điều kiện ở bước ấy. Bạn cộng số bị loại với số cuối thì phải ra số ban đầu."),
    loi("It’s tempting to keep people who returned because they seem more engaged. If the screen changes who returns, the two remaining groups may differ in motivation even after a fair assignment. Keep the full comparison and label the narrower result separately.", "Dễ muốn giữ người quay lại vì họ có vẻ tích cực hơn. Nếu màn hình làm thay đổi ai quay lại thì hai nhóm còn lại có thể khác động lực dù ban đầu chia công bằng. Bạn giữ phép so đầy đủ và ghi riêng kết quả cho nhóm hẹp."),
    h("Third habit, make the calculation repeatable", "Thói quen thứ ba, làm cho phép tính chạy lại được"),
    p("Suppose the analyst sampled a hundred people to check individual durations. Tomorrow she wants to inspect the same records after a correction. A fixed random state helps her repeat the draw on the same ordered input, and a saved list of identifiers lets her follow those people even when the file order changes.", "Giả sử nhà phân tích chọn một trăm người để kiểm từng thời lượng. Ngày mai chị muốn xem lại đúng các bản ghi ấy sau khi sửa. Trạng thái ngẫu nhiên cố định giúp lặp lượt rút trên đầu vào cùng thứ tự, còn danh sách mã đã lưu giúp tìm lại đúng người kể cả khi tệp đổi thứ tự."),
    p("Keep the original input, the code, the package lock and the rule for choosing records together. A colleague should be able to run the analysis in a fresh process and recover the same counts before worrying about tiny differences in the last decimal place. If the totals disagree, compare the first filter log before touching the arithmetic.", "Bạn giữ đầu vào gốc, mã, tệp khoá gói và luật chọn bản ghi cùng nhau. Đồng nghiệp cần chạy trong tiến trình mới và lấy lại đúng số đếm trước khi lo khác biệt nhỏ ở chữ số thập phân cuối. Nếu tổng lệch, bạn đối chiếu nhật ký lọc đầu tiên rồi mới xem phép tính."),
    h("Fourth habit, let the engine plan the work", "Thói quen thứ tư, để công cụ lên kế hoạch"),
    p("Imagine asking for two totals from a year of logs. Bringing every column into memory before choosing two of them can waste most of the available space. A lazy Polars query describes the work first, letting the engine discard unused columns early and process suitable operations in batches.", "Bạn hình dung cần hai tổng từ nhật ký cả năm. Đưa hết cột vào bộ nhớ rồi mới chọn hai cột có thể phí phần lớn chỗ trống. Truy vấn trì hoãn (lazy) của Polars mô tả công việc trước, cho phép công cụ bỏ sớm cột thừa và xử lý theo lô khi phép tính phù hợp."),
    p("This helps with files larger than memory when the intermediate state and final answer fit. A global sort or many distinct groups can still require substantial space. Try the same question on a small fixture where you know the answer before trusting a larger run.", "Cách này hữu ích với tệp lớn hơn RAM khi trạng thái trung gian và kết quả cuối vừa bộ nhớ. Sắp xếp toàn bộ hay quá nhiều nhóm riêng vẫn có thể cần nhiều chỗ. Bạn thử cùng câu hỏi trên bộ nhỏ đã biết đáp án rồi mới tin lần chạy lớn."),
    h("Fifth habit, ask SQL the same question", "Thói quen thứ năm, hỏi SQL cùng câu hỏi"),
    p("An independent query is especially useful when a report mixes units. If the two engines agree on counts and total hours but disagree on the mean, you can check the denominator directly. For basic grouping and joins, the linked Python and Machine Learning lessons cover the mechanics.", "Truy vấn độc lập đặc biệt hữu ích khi báo cáo trộn đơn vị. Nếu hai công cụ cùng ra số đếm và tổng giờ nhưng lệch trung bình, bạn kiểm trực tiếp mẫu số. Hai bài Python và Machine Learning liên kết bên dưới hướng dẫn thao tác nhóm và ghép cơ bản."),
    p("Before sending the result, ask a teammate to reconstruct it using only your final sentence and the original export. If they choose the difference between each person’s two months, you have found an ambiguity. The question you answered compares two groups in the same month, whereas your teammate has measured a change over time.", "Trước khi gửi, bạn nhờ đồng đội dựng lại kết quả chỉ từ câu cuối và tệp xuất gốc. Nếu họ lấy hiệu hai tháng của từng người thì bạn đã tìm ra chỗ mơ hồ. Câu bạn trả lời so hai nhóm trong cùng tháng, còn đồng đội đo thay đổi theo thời gian."),
    p("Both comparisons can be useful. For example, a month with fewer open days could lower usage across both groups while leaving a gap between the two screens. A sentence that mentions the measurement period and the comparison group lets a reader tell these stories apart.", "Cả hai phép so đều có ích. Chẳng hạn tháng ít ngày mở cửa hơn có thể làm giảm giờ dùng của cả hai nhóm trong khi hai màn hình vẫn có chênh lệch. Câu nêu rõ kỳ đo và nhóm so sánh giúp người đọc phân biệt hai chuyện."),
    p("When you hand over the files, include the count of users with prior use and the rule that produced it. The team can then decide whether to investigate newcomers separately without changing the meaning of the original figure. This small habit saves a second meeting about which spreadsheet was correct.", "Khi bàn giao, bạn kèm số người từng dùng phòng và luật tính ra số đó. Đội có thể quyết định có xem riêng người mới hay không mà vẫn giữ nghĩa của con số ban đầu. Thói quen nhỏ ấy giúp cả đội khỏi họp thêm lần nữa để hỏi bảng nào đúng."),
    p("A useful handover also names the owner of the original measurement. That gives the next analyst somewhere to ask about a change in units.", "Bản bàn giao cũng nên ghi ai phụ trách phép đo gốc. Nhờ vậy người phân tích tiếp theo biết hỏi ai về việc đổi đơn vị."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Use all assigned users in experiment.csv. Compute each screen’s mean hours after assignment and the difference in minutes.", "Dùng toàn bộ người được chia nhóm trong experiment.csv. Tính giờ trung bình sau chia nhóm theo màn hình và chênh lệch tính bằng phút."],
    ["Check the totals in SQL and Polars. Write a sentence that makes clear whether the figure covers regular users only.", "Kiểm tổng trong SQL và Polars. Viết câu nêu rõ con số có chỉ tính khách quen không."],
  ],
  giai: [
    chay(`import pandas as pd
import polars as pl
import duckdb

d = pd.read_csv("experiment.csv")
g = d.groupby("variant").hours_after
expected = [(v, len(x), round(float(x.sum()), 1)) for v, x in g]
print(expected)
sql = duckdb.sql("""
    SELECT variant, count(*), round(sum(hours_after), 1)
    FROM 'experiment.csv' GROUP BY variant ORDER BY variant
""").fetchall()
lazy = (pl.scan_csv("experiment.csv").group_by("variant")
        .agg(pl.len(), pl.col("hours_after").sum().round(1))
        .sort("variant").collect(engine="streaming"))
assert sql == expected == lazy.rows()
means = g.mean()
print(means.round(4).to_dict())
print(round(60 * (means["new"] - means["old"]), 2))`,
      `[('new', 3039, 25328.9), ('old', 2961, 23723.5)]
{'new': 8.3346, 'old': 8.012}
19.36`, "python"),
    p("Pandas produces the reference triples in screen order. SQL counts rows and sums hours, while Polars postpones execution until collection and explicitly sorts the groups. The assertion checks all three results at the precision of the original measurements.", "Pandas tạo bộ ba đối chiếu theo thứ tự màn hình. SQL đếm dòng và cộng giờ, còn Polars trì hoãn tới lúc thu kết quả rồi sắp nhóm rõ ràng. Phép kiểm so cả ba ở độ chính xác của phép đo gốc."),
    p("Subtract before rounding and multiply by sixty because each hour contains sixty minutes. The observed gap is about nineteen minutes per assigned user, including people with no prior use. That wording gives your colleague enough information to decide whether her regular-user report answers the same question.", "Bạn trừ trước khi làm tròn rồi nhân sáu mươi vì mỗi giờ có sáu mươi phút. Chênh lệch quan sát khoảng mười chín phút mỗi người được chia nhóm, kể cả người chưa từng dùng. Cách viết ấy đủ để đồng nghiệp quyết định báo cáo khách quen có trả lời cùng câu hỏi không."),
  ],
  tuKiem: [
    [["Does a float prove a duration is in hours?", "Kiểu float có chứng minh thời lượng tính bằng giờ không?"], ["The type describes the representation. The source definition and a checked record establish the unit.", "Kiểu chỉ mô tả cách biểu diễn. Định nghĩa nguồn và bản ghi đã kiểm mới xác nhận đơn vị."]],
    [["Why count exclusions by screen?", "Vì sao đếm người bị loại theo màn hình?"], ["A filter can remove people unevenly. The breakdown shows where the groups changed.", "Bộ lọc có thể loại người không đều. Danh sách theo nhóm chỉ ra chỗ hai nhóm thay đổi."]],
    [["Can a fixed seed replace saving the input?", "Hạt giống cố định có thay việc lưu đầu vào được không?"], ["The seed controls random choices. Different input records can still produce different results.", "Hạt giống điều khiển lựa chọn ngẫu nhiên. Bản ghi đầu vào khác vẫn có thể cho kết quả khác."]],
    [["Why sort before comparing rows?", "Vì sao sắp xếp trước khi so dòng?"], ["Engines can return groups in different orders. Sorting makes corresponding groups line up.", "Các công cụ có thể trả nhóm theo thứ tự khác nhau. Sắp xếp giúp các nhóm tương ứng đứng cùng vị trí."]],
  ],
  phongVan: [
    [["How do you investigate a discrepancy between SQL and pandas?", "Bạn tìm nguyên nhân số SQL và pandas lệch nhau thế nào?"], ["“I start with counts at each filter and check whether both sides count missing values the same way. Then I compare totals and denominators separately.”", "“Em bắt đầu từ số đếm sau từng bộ lọc và kiểm hai bên có tính giá trị thiếu giống nhau không. Sau đó em so riêng tổng và mẫu số.”"]],
    [["When would you switch to Polars?", "Khi nào bạn chuyển sang Polars?"], ["“I’d try a lazy scan when reading all the columns puts pressure on memory. I’d check the plan and measure the actual workload before switching the team over.”", "“Em thử quét trì hoãn khi đọc hết cột gây áp lực lên bộ nhớ. Em xem kế hoạch và đo trên công việc thật trước khi chuyển cả đội.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-1-1-loai-cau-hoi", "1.1 — Six kinds of questions: descriptive, exploratory, inferential, predictive, causal, mechanistic", "1.1 — Sáu loại câu hỏi: mô tả, khám phá, suy luận, dự đoán, nhân quả, cơ chế"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("python", "py-10-3-pandas-bien-doi", "10.3 — Cleaning and transforming data", "10.3 — Làm sạch và biến đổi dữ liệu"),
    link("machine-learning", "ml-4-4-groupby-merge", "4.4 — GroupBy and merging datasets", "4.4 — GroupBy và ghép nhiều tập dữ liệu"),
    link("data-engineering", "dataeng-5-3-query-engine", "5.3 — Query engines on the lake: DuckDB, Trino, Spark", "5.3 — Công cụ truy vấn trên lake: DuckDB, Trino, Spark"),
  ],
});
