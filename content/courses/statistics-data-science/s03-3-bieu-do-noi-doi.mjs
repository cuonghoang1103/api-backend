import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The new screen looks seven times better on a slide about repeat bookings. The numbers in the source table look much closer, and a second slide shows two lines moving together on separate axes. You’ll reconstruct both pictures and audit the choices that control their apparent message.", "Nhìn slide về lượt đặt lại, ai cũng tưởng màn hình mới hiệu quả gấp bảy lần màn hình cũ. Số trong bảng nguồn trông gần nhau hơn nhiều, slide thứ hai có hai đường đi cùng nhau trên trục riêng. Bạn sẽ dựng lại hai hình rồi kiểm các lựa chọn chi phối thông điệp nhìn thấy."],
  noiDung: [
    h("How much of a bar can you see?", "Bạn thấy bao nhiêu phần của thanh?"),
    p("Imagine a newspaper printing two columns for rates of twenty and twenty-three percent. If the bottom of the picture is nineteen percent, the visible lengths are one and four percentage points. The second bar appears four times as long even though the rates themselves differ by only three points.", "Bạn hình dung báo in hai cột tỷ lệ hai mươi và hai mươi ba phần trăm. Nếu đáy hình là mười chín phần trăm, chiều dài nhìn thấy là một và bốn điểm phần trăm. Thanh sau trông dài gấp bốn dù hai tỷ lệ chỉ lệch ba điểm."),
    p("A truncated axis starts above the natural baseline. For a bar chart, readers judge magnitude by length, so cutting off the bottom changes the comparison they see. A line chart can reasonably zoom in on a narrow range when the goal is to inspect fluctuations and the scale is explicit.", "Trục cắt bắt đầu cao hơn mốc tự nhiên. Với biểu đồ cột, người đọc xét độ lớn bằng chiều dài nên cắt đáy đổi phép so họ thấy. Biểu đồ đường có thể phóng vùng hẹp hợp lý khi mục tiêu là xem dao động và thang được ghi rõ."),
    soDo("A[Recover the original values] --> B[Inspect axes and dates]\n  B --> C[Redraw the comparison]", "A[Khôi phục số gốc] --> B[Kiểm trục và ngày]\n  B --> C[Vẽ lại phép so]"),
    h("A reported example and a local reconstruction", "Ví dụ trên báo và bản dựng local"),
    p("In late July 2012, Cavuto’s program on Fox Business showed a chart comparing the top income tax rate of 35% with a possible rate of 39.6%. Starting the axis at 34% left visible lengths of one and 5.6 percentage points, inviting viewers to mistake the ratio of the bars for the change in tax rates. The account comes from reporting on the chart, and the original broadcast remains unverified. Consult the original before using the image.", "Cuối tháng 7/2012, chương trình của Cavuto trên kênh Fox Business đưa đồ thị so mức thuế thu nhập cao nhất lúc đó là 35% với mức 39,6% có thể áp dụng. Vì trục bắt đầu ở 34%, phần cột nhìn thấy chỉ cao 1 và 5,6 điểm phần trăm, khiến người xem dễ tưởng mức thuế tăng hơn năm lần. Ta biết chi tiết này qua bản tường thuật, còn bản phát sóng gốc chưa kiểm được nên nếu muốn dùng hình, bạn cần tìm lại bản gốc trước."),
    p("Suppose twenty of a hundred people return with the old screen and twenty-one of a hundred with the new one. The rates differ by one percentage point, but one extra person relative to the original twenty represents a five percent increase. With the experiment file from lesson 0.1 we’ll calculate both quantities and see what the slide leads viewers to believe.", "Giả sử trong 100 người dùng màn hình cũ có 20 người đặt lại, còn ở màn hình mới có 21 người trên 100. Hai tỷ lệ cách nhau một điểm phần trăm, nhưng với nhóm cũ chỉ có 20 người quay lại thì thêm một người tương đương mức tăng 5%. Khi mở tệp experiment ở bài 0.1, ta sẽ tính cả hai con số để xem slide đang gợi cho người đọc hiểu theo cách nào."),
    p("You can reconstruct the same visual trick with the experiment file from lesson 0.1. Calculate the actual rates first and decide how to express the difference before looking at the bars. One percentage point is the difference between twenty and twenty-one percent, while a relative increase compares that difference with the starting rate.", "Bạn dựng lại thủ thuật thị giác với experiment ở bài 0.1. Tính tỷ lệ thật rồi quyết định diễn đạt chênh lệch thế nào trước khi nhìn thanh. Một điểm phần trăm là hiệu giữa hai mươi và hai mươi mốt phần trăm, còn mức tăng tương đối so hiệu ấy với tỷ lệ ban đầu."),
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("experiment.csv")
rates = d.groupby("variant").booked_again.mean().loc[["old", "new"]] * 100
fig, axes = plt.subplots(1, 2, figsize=(8, 4))
for ax, bottom in zip(axes, [0, 20]):
    bars = ax.bar(rates.index, rates)
    ax.set(ylim=(bottom, 26), ylabel="Booked again (%)", title=f"Axis starts at {bottom}%")
    ax.bar_label(bars, fmt="%.2f")
fig.tight_layout()
fig.savefig("axis.png")
old, new = rates
print(rates.round(2).to_dict())
print("points", round(new - old, 2), "relative percent", round(100 * (new - old) / old, 2))
print("visible ratio", round((new - 20) / (old - 20), 2))`,
      `{'old': 20.5, 'new': 23.49}
points 2.99 relative percent 14.61
visible ratio 6.99`, "python"),
    p("The grouped mean counts returning users as a fraction of assigned users. Multiplication by one hundred expresses that fraction as a percentage, and the explicit order puts the old screen first. The loop draws identical values twice, changing only the lower limit and its label. Check each baseline before comparing heights.", "Trung bình theo nhóm tính người quay lại trên người được chia nhóm. Nhân một trăm đổi sang phần trăm, thứ tự rõ ràng đặt màn hình cũ trước. Vòng lặp vẽ giá trị giống nhau hai lần, chỉ đổi giới hạn dưới và nhãn. Đọc mốc đáy trước khi so chiều cao."),
    // Hai khung cùng chiều cao. Khung phải trải 6 điểm phần trăm trên 26 đơn vị vẽ.
    hinh({ x: [0, 6], y: [-4, 33], soTruc: false, luoi: false, cao: 300, truc: ["", "", "Axis start (%)", "Mốc đáy (%)"], ve: [
      { tai: [1.5, 30], chu: "0%", mau: "den" },
      { doan: [[0.25, 0], [2.75, 0]], mau: "xam" },
      { cot: [[1, 100 * 607 / 2961]], be: 0.7, mau: "xanh" },
      { tai: [1, 22.2998], chu: ["20.50", "20,50"], mau: "den" },
      { tai: [1, -2], chu: ["Old", "Cũ"], mau: "den" },
      { cot: [[2, 100 * 714 / 3039]], be: 0.7, mau: "cam" },
      { tai: [2, 25.2946], chu: ["23.49", "23,49"], mau: "den" },
      { tai: [2, -2], chu: ["New", "Mới"], mau: "den" },
      { tai: [4.5, 30], chu: "20%", mau: "den" },
      { doan: [[3.25, 0], [5.75, 0]], mau: "xam" },
      { cot: [[4, (100 * 607 / 2961 - 20) * 26 / 6]], be: 0.7, mau: "xanh" },
      { tai: [4, 3.9659], chu: ["20.50", "20,50"], mau: "den" },
      { tai: [4, -2], chu: ["Old", "Cũ"], mau: "den" },
      { cot: [[5, (100 * 714 / 3039 - 20) * 26 / 6]], be: 0.7, mau: "cam" },
      { tai: [5, 16.9431], chu: ["23.49", "23,49"], mau: "den" },
      { tai: [5, -2], chu: ["New", "Mới"], mau: "den" }
    ] },
      "Same rebooking rates, both panels end at 26%.", "Cùng tỷ lệ đặt lại, cả hai khung dừng ở 26%."),
    p("Which panel exaggerates the gain?", "Khung nào phóng đại mức tăng?"),
    p("On the left the bars reach 20.50% and 23.49%, so the increase looks modest. On the right the 20% baseline leaves only about 0.50 and 3.49 percentage points visible. Dividing the unrounded visible lengths gives 6.99, while the measured increase is 2.99 percentage points, or 14.61% relative to the original rate.", "Bên trái, hai cột cao 20,50% và 23,49% nên bạn nhìn ra ngay mức tăng khá nhỏ. Bên phải, trục bắt đầu ở 20%, thành ra phần nhìn thấy chỉ còn khoảng 0,50 và 3,49 điểm phần trăm. Chia hai chiều dài ấy trước khi làm tròn cho ra 6,99 lần, trong khi tỷ lệ đặt lại thực sự chỉ tăng 2,99 điểm phần trăm, tương đương 14,61% so với mức cũ."),
    p("Someone looking only at the right panel might expect nearly seventy returners for every ten on the old screen. For groups of equal size, the observed rates imply closer to eleven or twelve.", "Nếu người đọc chỉ thấy hình bên phải, họ có thể tin rằng cứ mười người quay lại ở màn hình cũ thì màn hình mới có gần bảy mươi người. Với hai nhóm cùng cỡ, số thực tế chỉ gần mười một hoặc mười hai."),
    h("Two rulers can manufacture a meeting point", "Hai thước có thể tạo điểm gặp"),
    p("Imagine drawing temperatures and bookings on the same page. The first rises from ten to twenty degrees while the second rises from fifty to a hundred bookings. With two independent axes you can make the endpoints coincide or move them far apart by choosing different limits.", "Bạn hình dung vẽ nhiệt độ và lượt đặt cùng trang. Đại lượng đầu tăng từ mười lên hai mươi độ, đại lượng sau từ năm mươi lên một trăm lượt. Với hai trục độc lập bạn có thể cho đầu mút trùng hay cách xa bằng cách chọn giới hạn khác."),
    p("A dual-axis chart can therefore suggest a meaningful crossing where the units cannot even be compared. Separate panels with shared dates let readers inspect the timing without mistaking the heights for equal quantities. If the question concerns proportional changes, you can also express both series relative to a clearly named starting value.", "Biểu đồ hai trục vì vậy có thể gợi giao điểm có nghĩa khi hai đơn vị còn không so được. Khung riêng chung ngày cho người đọc xem thời điểm mà không nhầm độ cao thành lượng bằng nhau. Nếu hỏi thay đổi tỷ lệ, bạn cũng có thể biểu diễn cả hai so với mốc khởi đầu ghi rõ."),
    h("When a logarithmic scale earns its place", "Khi nào trục log hữu ích?"),
    p("Imagine bookings growing from ten to twenty, then from twenty to forty. The second increase adds twice as many bookings, yet both steps double the starting amount. A logarithmic axis gives equal space to equal ratios, so those two doublings occupy the same distance.", "Bạn hình dung lượt tăng từ mười lên hai mươi rồi từ hai mươi lên bốn mươi. Lần sau cộng gấp đôi số lượt nhưng cả hai bước đều nhân đôi mốc đầu. Trục log cho khoảng bằng nhau với tỷ số bằng nhau nên hai lần nhân đôi chiếm cùng khoảng."),
    p("Use this scale for positive values spanning very different magnitudes when proportional change matters. Mark the scale clearly and explain the tick labels. Zero has no finite logarithm, so silently dropping zero days would hide a potentially important part of the story.", "Bạn dùng thang này cho giá trị dương cách nhau nhiều bậc khi quan tâm thay đổi tương đối. Chẳng hạn nếu trục ghi 10, 20, 40 cách đều nhau, bạn ghi rõ đây là thang log để người đọc hiểu mỗi bước là nhân đôi. Số 0 không có log hữu hạn nên âm thầm bỏ ngày bằng 0 sẽ che phần có thể quan trọng."),
    loi("A presenter starts the chart at the lowest holiday day because it makes the rebound obvious. The audience may mistake the end of a closure for lasting growth. Show the wider history and explain any chosen interval in the caption.", "Người thuyết trình bắt đầu từ ngày nghỉ thấp nhất vì làm nổi bật phục hồi. Người xem dễ nhầm hết đóng cửa thành tăng trưởng lâu dài. Bạn hiện lịch sử rộng hơn và giải thích khoảng chọn trong chú thích."),
    p("Before publishing your own chart, try a short audit with a colleague who has never seen the underlying file. Ask them to describe the comparison in one sentence, including the unit and the population. If they say the new screen doubled bookings, you have learned that the picture invited a claim the data do not support.", "Trước khi công bố biểu đồ, bạn thử kiểm ngắn với đồng nghiệp chưa từng thấy tệp gốc. Nhờ họ mô tả phép so trong một câu gồm đơn vị và nhóm người. Nếu họ nói màn hình mới làm lượt đặt tăng gấp đôi, bạn đã biết hình gợi tuyên bố thiếu căn cứ."),
    p("First check that the title identifies the actual measurement. In the experiment, the flag records whether a person booked again, so the denominator is assigned users and the numerator is people who returned. A count of repeat bookings would need a different source because one person could return several times.", "Đầu tiên bạn kiểm tiêu đề xác định đúng phép đo. Trong thí nghiệm, cờ ghi người có đặt lại không nên mẫu số là người được chia nhóm, tử số là người quay lại. Đếm lượt đặt lại cần nguồn khác vì một người có thể quay lại nhiều lần."),
    p("Next check the baseline, units and axis labels against the raw numbers. For a chart with two vertical scales, cover the second scale and see whether a reader could still understand what the second line means. If the answer is unclear, try giving each series its own labeled panel.", "Tiếp theo bạn đối chiếu mốc, đơn vị và nhãn trục với số gốc. Với biểu đồ hai thang dọc, thử che thang thứ hai xem người đọc còn hiểu đường thứ hai nghĩa gì không. Nếu chưa rõ, bạn thử cho mỗi chuỗi khung riêng có nhãn."),
    p("Finally check what happened outside the displayed dates. The daily example shows a rebound from fewer than ten bookings per day to more than seventy, yet the average just before the holiday was already above seventy. A reader who sees only the rebound misses the most relevant comparison.", "Cuối cùng bạn kiểm chuyện ngoài khoảng ngày hiển thị. Ví dụ theo ngày cho thấy phục hồi từ dưới mười lượt lên hơn bảy mươi mỗi ngày, nhưng trung bình ngay trước nghỉ đã hơn bảy mươi. Người chỉ thấy phục hồi bỏ lỡ phép so liên quan nhất."),
    p("Save the source values and the chosen date range with the chart. That makes the audit repeatable when the next report uses a different month.", "Bạn lưu số nguồn và khoảng ngày chọn cùng hình. Nhờ vậy kiểm lại được khi báo cáo sau dùng tháng khác."),
    p("For the meeting, describe the observed change as roughly three percentage points. That wording keeps the comparison tied to the measured rates and gives the audience a clear baseline for discussion.", "Khi họp, bạn mô tả thay đổi quan sát khoảng ba điểm phần trăm. Cách nói ấy gắn phép so với tỷ lệ đã đo và cho người nghe mốc rõ để bàn."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Compare the holiday rebound with the whole 480-day history. Use equal vertical limits so the time selection is the only deliberate change.", "So phục hồi sau nghỉ với toàn lịch sử 480 ngày. Dùng giới hạn dọc bằng nhau để lựa chọn thời gian là thay đổi chủ đích duy nhất."],
    ["Report the average during the break, the next nine days and the preceding nine days. Decide whether the rebound alone establishes lasting growth.", "Báo trung bình dịp nghỉ, chín ngày tiếp và chín ngày trước. Quyết định riêng phục hồi có xác lập tăng trưởng lâu dài không."],
  ],
  giai: [
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("daily.csv", parse_dates=["day"])
start = pd.Timestamp("2026-02-14")
offset = (d.day - start).dt.days
short = d[offset.between(0, 17)]
fig, axes = plt.subplots(2, 1, figsize=(9, 6), sharey=True)
for ax, part in zip(axes, [short, d]):
    ax.plot(part.day, part.bookings)
    ax.set(ylabel="Bookings", ylim=(0, 150))
    ax.tick_params(axis="x", labelrotation=25)
fig.tight_layout()
fig.savefig("ranges.png")
for first in [-9, 0, 9]:
    values = d.loc[offset.between(first, first + 8), "bookings"]
    print(first, len(values), round(values.mean(), 2))`,
      `-9 9 72.67
0 9 9.56
9 9 74.67`, "python"),
    p("The offset measures calendar days from the first holiday date. The short panel takes eighteen days beginning there, while the lower panel displays the entire file. Both use the same vertical scale and show the actual observations in order.", "Độ lệch đo số ngày lịch từ ngày nghỉ đầu tiên. Khung ngắn lấy mười tám ngày từ đó, khung dưới hiện toàn tệp. Cả hai dùng cùng thang dọc và hiện quan sát thật theo thứ tự."),
    p("The loop compares equal-length periods before, during and after the holiday. The short chart emphasizes the jump, whereas the long chart shows that the low period interrupted an existing weekly pattern. The two outside averages give context for interpreting the recovery. Compare the outer bars.", "Vòng lặp so khoảng dài bằng nhau trước, trong và sau nghỉ. Hình ngắn nhấn cú nhảy, hình dài cho thấy kỳ thấp ngắt nhịp tuần sẵn có. Hai trung bình ngoài cho bối cảnh để hiểu phục hồi. So hai cột ngoài."),
    hinh({ x: [0, 3], y: [0, 95.5776], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Mean daily bookings", "Lượt đặt trung bình ngày"], ve: [
      { cot: [[0.5, 72.67]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 79.3903], chu: ["72.67", "72,67"], mau: "den" },
      { tai: [0.5, 90.3507], chu: ["Before", "Trước"], mau: "den" },
      { cot: [[1.5, 9.56]], be: 0.56, mau: "cam" },
      { tai: [1.5, 16.2803], chu: ["9.56", "9,56"], mau: "den" },
      { tai: [1.5, 90.3507], chu: ["Break", "Nghỉ"], mau: "den" },
      { cot: [[2.5, 74.67]], be: 0.56, mau: "tim" },
      { tai: [2.5, 81.3903], chu: ["74.67", "74,67"], mau: "den" },
      { tai: [2.5, 90.3507], chu: ["After", "Sau"], mau: "den" }
    ] },
      "Three consecutive nine-day windows.", "Ba khoảng chín ngày liên tiếp."),
    p("How much of the jump is recovery?", "Bao nhiêu phần của cú nhảy là phục hồi?"),
  ],
  tuKiem: [
    [["Why start bars at zero?", "Vì sao bắt đầu thanh từ 0?"], ["The visible length represents magnitude. A raised baseline changes the apparent ratio of lengths.", "Chiều dài nhìn thấy biểu thị độ lớn. Mốc nâng cao đổi tỷ số chiều dài nhìn thấy."]],
    [["Does a crossing on two axes imply equality?", "Giao điểm hai trục có nghĩa bằng nhau không?"], ["Each axis has its own units and limits. Changing those limits can move the crossing.", "Mỗi trục có đơn vị và giới hạn riêng. Đổi giới hạn có thể dời giao điểm."]],
    [["What does equal spacing on a log axis represent?", "Khoảng bằng nhau trên trục log biểu thị gì?"], ["It represents a constant ratio. Successive doublings therefore occupy equal distances.", "Nó biểu thị tỷ số cố định. Những lần nhân đôi liên tiếp chiếm khoảng bằng nhau."]],
    [["Why show the date range?", "Vì sao hiện khoảng ngày?"], ["Readers need to know which periods were included. A short window can hide a seasonal explanation.", "Người đọc cần biết kỳ nào được tính. Cửa sổ ngắn có thể che giải thích mùa vụ."]],
  ],
  phongVan: [
    [["How would you challenge a dramatic chart?", "Bạn chất vấn biểu đồ gây ấn tượng mạnh thế nào?"], ["“I’d ask for the underlying counts and redraw the chart with a common baseline. I’d also check whether the conclusion survives a longer time range.”", "“Em xin số đếm gốc rồi vẽ lại với mốc chung. Em cũng kiểm kết luận có đứng vững trên khoảng thời gian dài hơn không.”"]],
    [["When is a zoomed axis justified?", "Khi nào trục phóng to hợp lý?"], ["“I’d use it to inspect small fluctuations in a line chart, with the limits clearly visible. I’d give the full range alongside it if the overall magnitude matters.”", "“Em dùng để xem dao động nhỏ trên biểu đồ đường, ghi rõ giới hạn. Em kèm toàn khoảng nếu độ lớn chung quan trọng.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-3-4-mau-tiep-can", "3.4 — Color, labels and accessibility", "3.4 — Màu, nhãn và khả năng tiếp cận"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("math-for-ml", "math-ml-1-3-mu-log", "1.3 — Exponentials and logarithms, and why ML loves log", "1.3 — Mũ và logarit, và vì sao ML mê log"),
  ],
});
