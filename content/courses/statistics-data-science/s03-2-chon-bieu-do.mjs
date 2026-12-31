import { bai, hinh, p, h, loi, bang, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["The meeting starts in five minutes and you have a pie chart of bookings by weekday. The manager wants to know which two days need extra staffing, and the largest slices look almost identical. You’ll choose a chart by the comparison someone needs to make and test your choice with the booking counts.", "Cuộc họp bắt đầu sau năm phút và bạn có biểu đồ tròn lượt đặt theo thứ. Quản lý muốn biết hai ngày nào cần thêm nhân sự, các lát lớn nhất trông gần như nhau. Bạn sẽ chọn biểu đồ theo phép so người đọc cần làm rồi kiểm bằng số lượt đặt."],
  noiDung: [
    h("What should a reader be able to do?", "Người đọc cần làm được gì?"),
    p("Imagine two glasses on a table. If their bases line up and the glasses have the same shape, you can quickly tell which holds more water. If one glass is wide and the other narrow, the higher water level can belong to the smaller amount.", "Bạn hình dung hai ly trên bàn. Nếu đáy thẳng hàng và ly cùng hình, bạn nhanh chóng biết ly nào nhiều nước hơn. Nếu một ly rộng và một ly hẹp, mực cao hơn có thể thuộc lượng nước ít hơn."),
    p("A chart makes a similar choice about what a reader must compare. The manager might need an exact ranking, a sense of how much daily counts vary or a quick view of the share that weekends contribute. Each task gives a different reason to choose a picture.", "Biểu đồ cũng chọn thứ người đọc phải so. Quản lý có thể cần xếp hạng chính xác, hình dung lượt ngày biến động bao nhiêu hay nhìn nhanh phần cuối tuần đóng góp. Mỗi nhiệm vụ cho một lý do khác để chọn hình."),
    soDo("A[State the comparison] --> B[Choose the easiest visual task]\n  B --> C[Check the answer with numbers]", "A[Nêu phép so] --> B[Chọn tác vụ thị giác dễ nhất]\n  B --> C[Kiểm đáp án bằng số]"),
    h("Five common questions", "Năm câu hỏi thường gặp"),
    p("For comparison, imagine marking two totals on the same ruler. You can judge the gap by the distance between positions. For a distribution, imagine putting one mark per day along that ruler and looking for clusters, gaps and unusually crowded places.", "Để so sánh, bạn hình dung đánh dấu hai tổng trên cùng thước. Bạn xét chênh lệch bằng khoảng cách giữa vị trí. Với phân phối, bạn đặt mỗi ngày một dấu trên thước rồi tìm cụm, khoảng trống và nơi đông bất thường."),
    p("A relationship needs two values from the same observation, such as hours before and after a booking change. Composition asks how parts contribute to a defined whole, and change asks how a measurement moves through an ordered sequence. A single table can support several of these questions once you choose the right unit.", "Quan hệ cần hai giá trị cùng quan sát như giờ trước và sau đổi giao diện. Cơ cấu hỏi phần đóng góp vào tổng thể đã định, còn thay đổi hỏi phép đo đi qua chuỗi có thứ tự thế nào. Một bảng có thể trả lời vài câu khi bạn chọn đúng đơn vị."),
    bang([["Question", "Câu hỏi"], ["First choice", "Lựa chọn đầu"], ["Check before publishing", "Kiểm trước khi công bố"]], [["Comparison", "So sánh"], ["Aligned dots or bars", "Điểm hoặc cột thẳng hàng"], ["Same unit and baseline", "Cùng đơn vị và mốc"]], [["Distribution", "Phân phối"], ["Histogram or cumulative curve", "Histogram hoặc đường tích luỹ"], ["Bin width and sample size", "Độ rộng khoảng và cỡ mẫu"]], [["Relationship", "Quan hệ"], ["Scatter plot", "Biểu đồ phân tán"], ["One pair per observation", "Mỗi quan sát một cặp"]], [["Composition", "Cơ cấu"], ["Stacked bar with a labeled total", "Thanh chồng có nhãn tổng"], ["Parts cover the whole once", "Mỗi phần chỉ tính một lần"]], [["Change", "Thay đổi"], ["Line with dates in order", "Đường có ngày theo thứ tự"], ["Missing periods and time spacing", "Kỳ thiếu và khoảng thời gian"]]),
    h("Why the ruler is easier to read", "Vì sao thước dễ đọc hơn?"),
    p("Cleveland and McGill’s 1984 work on graphical perception placed positions along a common scale first, with length, direction and angle together above area. Their 1986 experiment put lengths second, angles third and areas last. For a manager comparing nearly equal days, that gives us a reason to line up the bar endpoints against the same ruler.", "Trong nghiên cứu năm 1984, Cleveland và McGill tìm hiểu người đọc so sánh bằng mắt chính xác đến đâu. Vị trí trên cùng một thang đứng đầu, còn chiều dài, hướng và góc được xếp cùng bậc trên diện tích. Đến thí nghiệm năm 1986, hai tác giả thấy chiều dài đứng thứ hai, góc đứng thứ ba và diện tích cuối cùng. Vì vậy khi quản lý cần phân biệt hai ngày gần ngang nhau, ta nên đặt hai đầu thanh trên cùng một thước."),
    p("Try drawing two slices that take twenty and twenty-two percent of a circle. Their angles differ by only a little, and your eye must compare shapes pointing in different directions. Two aligned bars give you endpoints that can be read against the same scale.", "Bạn thử vẽ hai lát chiếm hai mươi và hai mươi hai phần trăm hình tròn. Góc chỉ khác chút ít và mắt phải so hình quay hướng khác nhau. Hai thanh thẳng hàng cho đầu mút đọc được trên cùng thang."),
    p("A pie can communicate a simple split such as half and half, but several similar slices are difficult to rank. A three-dimensional tilt makes the problem worse because parts closer to the viewer look larger. Choose flat marks when the third dimension carries no measured variable.", "Biểu đồ tròn có thể truyền đạt chia đơn giản như mỗi bên một nửa, nhưng nhiều lát gần nhau khó xếp hạng. Góc nghiêng ba chiều làm vấn đề nặng hơn vì phần gần người xem trông lớn hơn. Bạn chọn dấu phẳng khi chiều ba không mang biến đo nào."),
    h("Give the manager an answer", "Đưa quản lý câu trả lời"),
    p("The 480 days in lesson 0.1 include 69 Mondays and only 68 Sundays. Even if every day brought exactly fifty bookings, the extra Monday alone would put its total fifty ahead. For shift planning we divide each weekday’s total by its number of appearances and then check whether unusually busy days call for extra staff.", "Trong 480 ngày của tệp bài 0.1, thứ Hai xuất hiện 69 lần còn Chủ nhật chỉ có 68 lần. Giả sử mỗi ngày đều có 50 lượt thì riêng việc có thêm một thứ Hai đã khiến tổng của thứ Hai cao hơn 50 lượt. Để xếp người cho một ca, ta cần chia tổng mỗi thứ cho số lần thứ ấy xuất hiện, rồi xem những ngày đông bất thường có đòi hỏi thêm người không."),
    p("The daily file from lesson 0.1 covers 480 consecutive dates. Some weekdays occur one more time than others, so totals can reward a day for appearing more often. Use the mean per occurrence to compare staffing needs on a typical shift, then inspect the spread before setting a capacity target.", "Tệp daily ở bài 0.1 phủ 480 ngày liên tiếp. Vài thứ xuất hiện nhiều hơn thứ khác một lần nên tổng có thể thưởng cho thứ xuất hiện nhiều. Bạn dùng trung bình mỗi lần xuất hiện để so nhu cầu nhân sự ca thường rồi xem độ phân tán trước khi đặt sức chứa."),
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("daily.csv", parse_dates=["day"])
names = ["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"]
g = d.groupby(d.day.dt.day_of_week).bookings
means = g.mean().sort_values()
fig, ax = plt.subplots(figsize=(7, 4))
ax.barh([names[i] for i in means.index], means)
ax.set(xlabel="Mean bookings per day", xlim=(0, 100))
ax.bar_label(ax.containers[0], fmt="%.1f", padding=3)
fig.tight_layout()
fig.savefig("staffing.png")
print([(names[i], int(g.size()[i]), round(float(v), 1)) for i, v in means.items()])`,
      `[('Sun', 68, 43.5), ('Sat', 68, 51.7), ('Fri', 68, 80.8), ('Thu', 69, 85.4), ('Mon', 69, 85.6), ('Tue', 69, 86.6), ('Wed', 69, 88.0)]`, "python"),
    p("The grouping uses Monday as zero and the name list gives each number a label. Sorting the means puts the largest bar at the top in this horizontal layout. The shared zero baseline makes lengths comparable and the printed values double as a check on the labels.", "Phép nhóm dùng thứ Hai là 0 và danh sách tên cho mỗi số một nhãn. Sắp trung bình đặt thanh lớn nhất lên đầu trong bố cục ngang. Mốc 0 chung cho phép so chiều dài, giá trị in ra còn giúp kiểm nhãn."),
    p("In the chart below Wednesday leads at 88.0 bookings after rounding, followed by Tuesday at 86.6. Their endpoints are so close that someone sitting across the room may struggle to tell which is longer without the numerical labels. Compare the top two ends.", "Trong hình bên dưới, thứ Tư đứng đầu với 88,0 lượt sau khi làm tròn, còn thứ Ba đứng kế với 86,6 lượt. Hai thanh chỉ cách nhau một đoạn nhỏ, nên nếu bạn bỏ nhãn số, người ngồi xa khó biết bên nào dài hơn. So hai đầu thanh trên cùng."),
    hinh({ x: [-14, 100], y: [0.4, 7.6], soTruc: false, luoi: false, cao: 300, truc: ["", "", "Mean bookings", "Lượt đặt trung bình"], ve: [
      { doan: [[0, 7], [88.0, 7]], mau: "xanh", day: 13 },
      { tai: [-7, 7], chu: ["Wed", "T4"], mau: "den" },
      { tai: [94.0, 7], chu: ["88.0", "88,0"], mau: "den" },
      { doan: [[0, 6], [86.6, 6]], mau: "xanh", day: 13 },
      { tai: [-7, 6], chu: ["Tue", "T3"], mau: "den" },
      { tai: [92.6, 6], chu: ["86.6", "86,6"], mau: "den" },
      { doan: [[0, 5], [85.6, 5]], mau: "xanh", day: 13 },
      { tai: [-7, 5], chu: ["Mon", "T2"], mau: "den" },
      { tai: [91.6, 5], chu: ["85.6", "85,6"], mau: "den" },
      { doan: [[0, 4], [85.4, 4]], mau: "xanh", day: 13 },
      { tai: [-7, 4], chu: ["Thu", "T5"], mau: "den" },
      { tai: [91.4, 4], chu: ["85.4", "85,4"], mau: "den" },
      { doan: [[0, 3], [80.8, 3]], mau: "xanh", day: 13 },
      { tai: [-7, 3], chu: ["Fri", "T6"], mau: "den" },
      { tai: [86.8, 3], chu: ["80.8", "80,8"], mau: "den" },
      { doan: [[0, 2], [51.7, 2]], mau: "xanh", day: 13 },
      { tai: [-7, 2], chu: ["Sat", "T7"], mau: "den" },
      { tai: [57.7, 2], chu: ["51.7", "51,7"], mau: "den" },
      { doan: [[0, 1], [43.5, 1]], mau: "xanh", day: 13 },
      { tai: [-7, 1], chu: ["Sun", "CN"], mau: "den" },
      { tai: [49.5, 1], chu: ["43.5", "43,5"], mau: "den" }
    ] },
      "Average bookings per occurrence, ranked.", "Xếp hạng theo trung bình mỗi lần xuất hiện."),
    p("Can you rank them without labels?", "Che số đi, bạn còn xếp được thứ tự không?"),
    p("The chart clearly separates weekdays from weekends, but the two longest bars are close. Wednesday averages 87.96 bookings against Tuesday’s 86.61, a gap of 1.35. To judge the ranking, compare that gap with the uncertainty in the estimate across possible samples. The 95% confidence interval runs from −3.5 to 6.2 bookings, so the order could easily reverse.", "Nhìn hình, bạn sẽ thấy ngày thường đông hơn cuối tuần khá rõ, còn hai thanh đầu gần như ngang nhau. Thứ Tư trung bình 87,96 lượt, thứ Ba 86,61 lượt, tức chênh 1,35 lượt. Muốn biết thứ hạng có đáng tin không, ta phải so chênh lệch với độ bất định của nó, tức xem ước lượng có thể dao động đến đâu nếu lấy dữ liệu khác. Khoảng tin cậy 95% cho hiệu này chạy từ −3,5 đến 6,2 lượt, nên thứ tự rất dễ đảo."),
    loi("A designer uses a line through categories sorted by their totals because it looks like growth. The slope then reflects the chosen order rather than time. Keep sorted categories in a comparison chart and reserve connecting lines for a meaningful sequence.", "Người thiết kế dùng đường qua nhóm sắp theo tổng vì trông như tăng trưởng. Độ dốc khi ấy phản ánh thứ tự chọn chứ không phải thời gian. Bạn giữ nhóm đã sắp trong biểu đồ so sánh và dành đường nối cho chuỗi có nghĩa."),
    p("Consider what happens if the lead changes the question during the meeting. She now wants to know whether a Wednesday shift ever needs to handle more than one hundred bookings. A bar showing the average cannot answer that question, even if it has a perfectly accurate label.", "Bạn xét chuyện gì xảy ra nếu trưởng nhóm đổi câu hỏi trong cuộc họp. Chị muốn biết ca thứ Tư có khi nào phải xử lý hơn một trăm lượt không. Cột trung bình không trả lời được dù nhãn hoàn toàn chính xác."),
    p("You could instead put the Wednesday counts on a cumulative curve and mark one hundred on the horizontal axis. The height at that point tells you the fraction that stayed within capacity. The remaining share gives the frequency of days that exceeded it, which directly addresses the staffing question. Find dots above the dashed limit.", "Bạn có thể đặt lượt thứ Tư trên đường tích luỹ và đánh dấu một trăm trên trục ngang. Độ cao tại đó cho biết phần nằm trong sức chứa. Phần còn lại cho tần suất ngày vượt ngưỡng, trực tiếp trả lời câu hỏi nhân sự. Tìm chấm trên nét đứt."),
    hinh({ x: [0, 70], y: [0, 150], truc: ["Wednesday index", "Thứ Tư thứ mấy", "Bookings", "Lượt đặt"], ve: [
      { diem: [
        [1, 72], [2, 72], [3, 70], [4, 73], [5, 77], [6, 70],
        [7, 79], [8, 77], [9, 79], [10, 76], [11, 73], [12, 80],
        [13, 79], [14, 78], [15, 86], [16, 79], [17, 79], [18, 80],
        [19, 79], [20, 85], [21, 76], [22, 84], [23, 80], [24, 81],
        [25, 12], [26, 78], [27, 78], [28, 82], [29, 88], [30, 90],
        [31, 83], [32, 89], [33, 90], [34, 85], [35, 88], [36, 88],
        [37, 85], [38, 129], [39, 89], [40, 87], [41, 89], [42, 97],
        [43, 93], [44, 90], [45, 95], [46, 83], [47, 100], [48, 96],
        [49, 91], [50, 95], [51, 94], [52, 93], [53, 94], [54, 97],
        [55, 100], [56, 91], [57, 101], [58, 143], [59, 102], [60, 104],
        [61, 96], [62, 106], [63, 93], [64, 102], [65, 103], [66, 100],
        [67, 103], [68, 106], [69, 107],
      ], mau: "xanh", r: 3 },
      { doan: [[0, 100], [70, 100]], mau: "cam", net: "dut" }
    ] },
      "All 69 Wednesdays in calendar order.", "Cả 69 ngày thứ Tư theo lịch."),
    p("Does the highest dot fit within capacity?", "Chấm cao nhất có nằm trong sức chứa không?"),
    p("Another option is to show a dot for each Wednesday and draw the capacity threshold beside the dots. That works particularly well if the team wants to see just how far the most demanding day exceeded the limit. It also exposes the possibility that one exceptional event drives the answer.", "Cách khác là hiện mỗi thứ Tư một điểm rồi vẽ ngưỡng sức chứa cạnh điểm. Cách ấy đặc biệt hợp nếu đội muốn xem ngày đông nhất vượt giới hạn bao xa. Nó cũng lộ khả năng một sự kiện đặc biệt quyết định đáp án."),
    p("Moving someone from Tuesday to Wednesday on the strength of the longer bar could leave Tuesday understaffed. Since the interval still includes negative differences, a better staffing question is how often each day exceeded capacity and by how much.", "Nếu chuyển một nhân viên từ thứ Ba sang thứ Tư chỉ vì thanh thứ Tư dài hơn, bạn có thể làm ca thứ Ba thiếu người mà chẳng giải quyết được vấn đề nào. Với khoảng ước lượng còn bao gồm cả chênh lệch âm, cách hữu ích hơn là xem từng ngày đã vượt sức chứa bao nhiêu lần và mức vượt lớn nhất là bao nhiêu."),
    p("A reader who wants to check the ranking can recover it from the printed values even without seeing the chart. That is a useful test of whether your labels carry the essential information.", "Người muốn kiểm thứ hạng có thể lấy từ giá trị in dù không thấy hình. Đó là phép thử hữu ích xem nhãn có mang thông tin thiết yếu không."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Show the weekend share of all bookings and the daily pattern over time in separate panels. Explain why one panel uses a total and the other uses dates.", "Hiện phần cuối tuần trong mọi lượt đặt và nhịp theo thời gian trong hai khung. Giải thích vì sao một khung dùng tổng, khung kia dùng ngày."],
    ["Check the share by summing the raw counts and verify that the two parts cover every booking exactly once.", "Kiểm tỷ trọng bằng cộng số gốc và xác nhận hai phần phủ mỗi lượt đúng một lần."],
  ],
  giai: [
    chay(`import pandas as pd
import matplotlib.pyplot as plt

d = pd.read_csv("daily.csv", parse_dates=["day"]).sort_values("day")
weekend = d.day.dt.day_of_week >= 5
parts = d.groupby(weekend).bookings.sum()
total = d.bookings.sum()
assert parts.sum() == total
share = parts[True] / total
fig, ax = plt.subplots(2, 1, figsize=(8, 5))
ax[0].barh(["Bookings"], [1 - share], label="Weekdays")
ax[0].barh(["Bookings"], [share], left=1 - share, label="Weekend")
ax[0].legend(loc="upper center", bbox_to_anchor=(.5, 1.25), ncol=2)
ax[1].plot(d.day, d.bookings)
ax[1].set_ylabel("Bookings per day")
fig.tight_layout()
fig.savefig("composition.png")
print(parts.to_dict(), total, round(share * 100, 2))`,
      `{False: 29336, True: 6472} 35808 18.07`, "python"),
    p("The Boolean split places every day in exactly one group. The first bar covers the weekday fraction and the second starts where it ends, so the combined length is one. The printed percentage uses all bookings as its denominator.", "Phép chia đúng sai đặt mỗi ngày vào đúng một nhóm. Thanh đầu phủ phần ngày thường, thanh sau bắt đầu ở điểm kết thúc nên chiều dài gộp bằng một. Phần trăm in ra dùng mọi lượt đặt làm mẫu số."),
    p("The lower panel keeps chronological order and reveals weekly oscillations, a holiday dip and two unusually high points. The upper panel answers how much business came on weekends, while the lower one shows when the workload arrived.", "Khung dưới giữ thứ tự thời gian và lộ dao động tuần, đáy dịp nghỉ và hai điểm cao lạ. Khung trên trả lời cuối tuần góp bao nhiêu lượt, khung dưới cho thấy công việc đến lúc nào."),
  ],
  tuKiem: [
    [["Why align bar baselines?", "Vì sao căn mốc thanh?"], ["A shared start makes lengths comparable. Different starts can exaggerate small differences.", "Điểm đầu chung giúp so chiều dài. Điểm đầu khác có thể phóng đại chênh lệch nhỏ."]],
    [["When is a scatter plot appropriate?", "Khi nào nên dùng biểu đồ phân tán?"], ["Use it for paired numerical measurements. Each dot should represent an identifiable observation.", "Dùng cho phép đo số theo cặp. Mỗi điểm cần đại diện một quan sát xác định được."]],
    [["Why check the whole in a composition chart?", "Vì sao kiểm tổng thể trong biểu đồ cơ cấu?"], ["Overlapping categories can count the same booking twice. The displayed shares then misrepresent the total.", "Nhóm chồng có thể đếm cùng lượt hai lần. Tỷ trọng hiện ra khi ấy mô tả sai tổng."]],
    [["Why avoid a tilted pie?", "Vì sao tránh biểu đồ tròn nghiêng?"], ["Perspective changes apparent slice sizes. The viewer can mistake proximity for a larger share.", "Phối cảnh đổi cỡ lát nhìn thấy. Người xem có thể nhầm gần hơn thành tỷ trọng lớn hơn."]],
  ],
  phongVan: [
    [["What chart would you use for seven similar percentages?", "Bạn dùng gì cho bảy tỷ lệ gần nhau?"], ["“I’d put them on a common scale and label the values. If the team needs to rank them, I’d sort the categories and show the denominators alongside.”", "“Em đặt trên cùng thang rồi ghi giá trị. Nếu đội cần xếp hạng, em sắp nhóm và hiện mẫu số bên cạnh.”"]],
    [["How do you choose between a line and bars?", "Bạn chọn giữa đường và cột thế nào?"], ["“I’d use a line when the order and the change between observations matter. For independent categories I’d choose aligned bars or dots so the reader can compare sizes directly.”", "“Em dùng đường khi thứ tự và thay đổi giữa quan sát quan trọng. Với nhóm độc lập, em chọn thanh hoặc điểm thẳng hàng để so trực tiếp.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-3-3-bieu-do-noi-doi", "3.3 — How charts lie: truncated axes, dual axes, cherry-picked ranges", "3.3 — Biểu đồ nói dối thế nào: trục cắt, hai trục, chọn khoảng có lợi"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("data-engineering", "dataeng-9-1-metabase", "9.1 — Metabase: questions, dashboards, alerts", "9.1 — Metabase: câu hỏi, dashboard, cảnh báo"),
  ],
});
