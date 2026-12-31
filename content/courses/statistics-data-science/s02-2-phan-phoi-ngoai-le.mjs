import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A technician wants to delete every day with unusually high demand before sending LabFlow’s staffing report. Two of those days might be the very ones the team needs to prepare for. You’ll draw three views of the same counts, flag unusual values and trace them back to the calendar.", "Kỹ thuật viên muốn xoá mọi ngày có nhu cầu cao bất thường trước khi gửi báo cáo nhân sự LabFlow. Hai ngày ấy có thể chính là ngày đội cần chuẩn bị. Bạn sẽ vẽ ba góc nhìn của cùng số đếm, đánh dấu giá trị lạ rồi lần về lịch."],
  noiDung: [
    h("How the same days can look different", "Cùng những ngày ấy có thể trông khác ra sao"),
    p("Label a row of boxes 0–9, 10–19 and so on. Drop one slip into the right box for every day, and the fullest box tells you which range occurred most often. The way the days spread across the boxes reveals their distribution. A histogram turns each stack into a bar.", "Lấy mấy chiếc hộp, dán nhãn 0–9, 10–19 rồi cứ thế tiếp. Mỗi ngày có bao nhiêu lượt đặt thì thả một phiếu vào hộp tương ứng, đến cuối tháng nhìn hộp nào đầy nhất là biết khoảng nào hay gặp. Cách các ngày rải ra giữa những khoảng ấy cho ta hình dung về phân phối, còn biểu đồ dựng một cột cho mỗi hộp gọi là histogram."),
    p("Days with nine and ten bookings begin in different boxes. Shift the labels by five and both land in the 5–14 box, potentially producing a peak you never saw before. Before telling the team there are two distinct types of day, check whether the peaks survive a change in bin width.", "Chẳng hạn hai ngày có 9 và 10 lượt ban đầu nằm ở hai hộp khác nhau. Nếu dời nhãn đi năm lượt, cả hai sẽ cùng vào hộp 5–14, và có khi mọc ra một đỉnh lúc nãy bạn không hề thấy. Trước khi bảo đội rằng có hai kiểu ngày riêng biệt, bạn thử xem các đỉnh ấy còn xuất hiện khi đổi độ rộng hộp hay không."),
    soDo("A[Inspect the shape] --> B[Flag unusual days]\n  B --> C[Check the original event]", "A[Xem hình dạng] --> B[Đánh dấu ngày lạ]\n  B --> C[Đối chiếu sự kiện gốc]"),
    h("A smooth curve and a staircase", "Đường mượt và cầu thang"),
    p("Instead of dropping one slip into one box, imagine spreading a small mound of sand around each value. Adding the mounds gives a smooth curve called a kernel density estimate, or KDE. The bandwidth sets the width of each mound, so a wide setting can hide a small peak and a narrow setting can turn noise into bumps.", "Thay vì thả một phiếu vào một hộp, bạn hình dung rải gò cát nhỏ quanh mỗi giá trị. Cộng các gò cho đường mượt gọi là ước lượng mật độ hạt nhân (KDE). Băng thông đặt độ rộng gò nên quá rộng có thể che đỉnh nhỏ, quá hẹp có thể biến nhiễu thành gợn."),
    p("The height of that curve is a density. The area between two limits estimates the fraction in that interval, and the entire curve has area one before any display truncation. Smoothing integer counts can suggest impossible fractional or negative bookings, so use it to explore shape and check the actual counts.", "Chiều cao đường ấy là mật độ. Diện tích giữa hai mốc ước lượng phần nằm trong khoảng, cả đường có diện tích một trước khi cắt hiển thị. Làm mượt số nguyên có thể gợi ý lượt lẻ hoặc âm không thể có nên bạn dùng để khám phá hình dạng rồi kiểm số đếm thật."),
    p("Suppose capacity is 90 bookings and the last four counts were 80, 90, 90 and 110. Three days were at or below the limit, so capacity covered three quarters of them. Plot that fraction at every threshold and you get the empirical cumulative distribution function, or ECDF. The two days tied at 90 produce a double jump. Look at the jump at 90.", "Giả sử phòng chỉ phục vụ được 90 lượt mỗi ngày, còn bốn ngày vừa qua có 80, 90, 90 và 110 lượt. Ba ngày bằng hoặc thấp hơn ngưỡng nên tỷ lệ đáp ứng là ba phần tư. Làm phép đếm ấy cho từng ngưỡng rồi vẽ thành cầu thang, ta có hàm phân phối tích luỹ thực nghiệm (ECDF). Hai ngày cùng đúng 90 khiến bậc thang nhảy hai nấc tại đó. Nhìn bước nhảy tại 90."),
    hinh({ x: [70, 120], y: [0, 1.15], truc: ["Bookings", "Lượt đặt", "Share", "Tỷ lệ"], ve: [
      { gay: [[70, 0], [80, 0], [80, 0.25], [90, 0.25], [90, 0.75], [110, 0.75], [110, 1], [120, 1]], mau: "xanh" },
      { diem: [[90, 0.75]], chu: "75%", mau: "cam" }
    ] },
      "Illustrative ECDF for four days.", "Minh hoạ ECDF của bốn ngày."),
    p("How many days contribute to this jump?", "Mấy ngày góp vào bước nhảy này?"),
    chay(`import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

x = pd.read_csv("daily.csv").bookings
fig, ax = plt.subplots(1, 3, figsize=(12, 4))
sns.histplot(x=x, binwidth=10, binrange=(0, 150), ax=ax[0])
sns.kdeplot(x=x, cut=0, bw_adjust=.7, ax=ax[1])
sns.ecdfplot(x=x, ax=ax[2])
print("at most 90", (x <= 90).sum(), len(x), round((x <= 90).mean(), 3))
print("mean and median", round(x.mean(), 2), x.median())
fig.tight_layout()
fig.savefig("distribution.png")`,
      `at most 90 364 480 0.758
mean and median 74.6 79.0`, "python"),
    p("Three imports provide data handling and plotting, then <code>plt.subplots(1, 3)</code> creates a row of three panels. The first uses <code>binrange</code> to span zero to 150 in fifteen bins of ten. Without it seaborn starts at the minimum of five, shifting the edges away from our opening example. The middle curve uses a narrower bandwidth than the default, and the last panel counts 364 of 480 days at or below 90. Find the two busiest bins in different clusters.", "Ba lệnh nhập giúp ta đọc bảng và vẽ hình, sau đó <code>plt.subplots(1, 3)</code> tạo một hàng ba khung. Khung đầu dùng <code>binrange</code> để bắt đầu từ 0 và kết thúc ở 150, chia thành 15 hộp rộng 10 lượt. Nếu bỏ tham số ấy, seaborn bắt đầu từ giá trị nhỏ nhất là 5 nên các mép hộp sẽ lệch khỏi ví dụ đầu bài. Khung giữa làm mượt với băng thông hẹp hơn mặc định, còn khung cuối đếm được 364 trên 480 ngày có tối đa 90 lượt. Tìm cột cao nhất ở mỗi cụm."),
    hinh({ x: [0, 150], y: [0, 121.9], truc: ["Bookings", "Lượt đặt", "Days", "Ngày"], ve: [
      { cot: [[5.0, 4], [15.0, 5], [25.0, 1], [35.0, 24], [45.0, 45], [55.0, 45], [65.0, 24], [75.0, 94], [85.0, 106], [95.0, 100], [105.0, 30], [115.0, 0], [125.0, 1], [135.0, 0], [145.0, 1]], be: 10, mau: "xanh" }
    ] },
      "480 days in bins ten bookings wide.", "480 ngày chia theo khoảng rộng mười lượt."),
    p("Which cluster contains more days?", "Cụm nào chứa nhiều ngày hơn?"),
    p("Look for a smaller concentration near the weekend counts and a larger one at higher weekday counts. The low end extends toward the holiday days, and the sparse high end reaches well beyond the main cluster. The mean falls below the median here, but that comparison alone cannot describe a distribution with several peaks.", "Bạn tìm cụm nhỏ gần mức cuối tuần và cụm lớn hơn ở mức ngày thường cao hơn. Đầu thấp kéo về ngày nghỉ, đầu cao thưa vươn xa cụm chính. Trung bình ở đây thấp hơn trung vị nhưng riêng phép so ấy không mô tả hết phân phối nhiều đỉnh."),
    h("When should a day raise a question?", "Khi nào một ngày đáng đặt câu hỏi?"),
    p("Imagine a queue where almost everyone waits ten minutes and a few wait hours. A long right tail stretches toward large values, and the distribution is right-skewed. A handful of extreme observations can also occur in ordinary distributions, so a long tail on a plot alone does not establish a particular probability model.", "Bạn hình dung hàng đợi mà gần như ai cũng chờ mười phút, vài người chờ hàng giờ. Đuôi phải dài kéo về giá trị lớn, phân phối lệch phải. Vài quan sát cực đoan cũng có thể có trong phân phối thông thường nên riêng đuôi dài chưa xác lập mô hình xác suất cụ thể."),
    p("Suppose the middle half of the counts runs from 60 to 80, an interquartile range of 20. Extending each end by one and a half times that width adds 30, flagging days below 30 or above 110. A robust z-score instead measures distance from the median using the median absolute deviation as its ruler. Both methods can miss a spike when weekdays and weekends differ sharply.", "Giả sử nửa giữa của số lượt đặt nằm từ 60 đến 80, tức khoảng tứ phân vị (IQR) rộng 20 lượt. Kéo thêm một lần rưỡi độ rộng ấy, tức 30 lượt, về mỗi phía thì ngày dưới 30 hoặc trên 110 sẽ bị đánh dấu. Cách thứ hai tính điểm z vững để xem một ngày cách trung vị bao xa, lấy độ lệch tuyệt đối trung vị (MAD) làm thước đo. Cả hai đều có thể bỏ sót đỉnh nếu ngày thường và cuối tuần vốn rất khác nhau."),
    p("Consider a day with 105 bookings against the previous lesson’s median of 79 and MAD of 13. The difference is 26, exactly twice the MAD. Multiplying two by 0.6745 puts that distance on the normal reference scale, giving about 1.35. A rule that flags scores more than 3.5 units from zero would pass this day over, even though it might be extraordinary for a Sunday.", "Với điểm z vững, lấy ví dụ ngày có 105 lượt, trung vị 79 và MAD 13 như bài trước. Ngày đó cách tâm 26 lượt, tức hai lần MAD. Khi đổi sang thang dùng cho phân phối chuẩn, ta nhân hai với 0,6745, được khoảng 1,35. Nếu quy ước chỉ xem xét ngày có điểm cách 0 hơn 3,5 thì ngày này chưa bị đánh dấu, dù có thể rất đông đối với một Chủ nhật."),
    loi("A team removes every flagged row because the filter is called an outlier detector. The holiday then disappears from the history, and staffing estimates stop reflecting closures. Check the calendar and the logging system before deciding what belongs in a particular analysis.", "Đội bỏ mọi dòng bị đánh dấu vì bộ lọc gọi là phát hiện ngoại lệ. Dịp nghỉ biến mất khỏi lịch sử và dự toán nhân sự không còn phản ánh đóng cửa. Bạn kiểm lịch và hệ thống ghi log trước khi quyết định dữ liệu nào thuộc phân tích cụ thể."),
    p("The three lists tell a useful story about the choice of baseline. The overall IQR catches six dates, including the October spike, while the overall robust score catches five low days. Once you compare each day with its own weekday, the full nine-day holiday appears alongside the October spike.", "Ba danh sách kể chuyện chọn mốc. IQR chung bắt sáu ngày gồm đỉnh tháng Mười, còn điểm vững chung bắt năm ngày thấp. Khi so mỗi ngày với cùng thứ, cả chín ngày nghỉ xuất hiện bên cạnh đỉnh tháng Mười."),
    p("When you hand the flagged dates to operations, include the rule and the comparison group next to them. Otherwise two teams can investigate different lists without realizing they used different definitions.", "Khi giao ngày bị đánh dấu, bạn ghi luật và nhóm so bên cạnh. Nếu không, hai đội có thể điều tra hai danh sách khác nhau mà không nhận ra họ dùng định nghĩa khác."),
    p("Notice what never appears in any of the three lists. The generator added forty-five bookings on May 20 as well as on October 7, yet the May increase stayed within these thresholds. The underlying trend makes a later increase more likely to exceed a fixed threshold built from all the dates.", "Bạn chú ý điều không xuất hiện trong cả ba danh sách. Bộ sinh cộng bốn mươi lăm lượt vào 20/05 cũng như 07/10 nhưng đợt tăng tháng Năm vẫn trong các ngưỡng này. Xu hướng nền khiến đợt tăng muộn dễ vượt ngưỡng cố định dựng từ mọi ngày hơn."),
    p("A useful next investigation would compare each date with nearby dates on the same weekday. That would let the expected level move as demand grows. You would still need to decide how much history to use because a very short window can make an ordinary fluctuation look extraordinary.", "Bước điều tra hữu ích tiếp theo là so từng ngày với ngày gần đó cùng thứ. Như vậy mức kỳ vọng có thể dịch khi nhu cầu tăng. Bạn vẫn cần quyết định dùng bao nhiêu lịch sử vì cửa sổ quá ngắn có thể khiến dao động thường trông bất thường."),
    p("For the staffing report, keep the high days and describe how you checked them. For a report about ordinary opening hours, you might separate the holiday using a calendar rule that was available before you saw the counts. Both reports can then use the same source while answering different questions.", "Với báo cáo nhân sự, bạn giữ ngày cao và mô tả cách kiểm. Với báo cáo về giờ mở cửa thường lệ, bạn có thể tách dịp nghỉ theo luật lịch đã có trước khi nhìn số. Hai báo cáo cùng dùng một nguồn mà trả lời câu khác nhau."),
    p("If a duplicate really caused a spike, correct it using the booking identifier and save the reason. A threshold alone cannot tell you which of the records is the duplicate.", "Nếu trùng thật sự gây đỉnh, bạn sửa theo mã đặt và lưu lý do. Riêng ngưỡng không cho biết bản ghi nào bị trùng."),
    p("That is why the solution also compares each day with others on the same weekday, using a separate reference for each part of the week.", "Đó là lý do trong lời giải ta thử thêm một cách so sánh, lấy riêng những ngày cùng thứ làm mốc thay vì gộp cả tuần."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Flag days using the IQR fences and a robust z-score above 3.5 in absolute value. Compare the dates with the holiday and the two spikes in lesson 0.1.", "Đánh dấu ngày bằng hàng rào IQR và z-score vững có trị tuyệt đối trên 3,5. So ngày với dịp nghỉ và hai đỉnh bài 0.1."],
    ["Repeat the score within each weekday. Explain why the two methods can differ.", "Tính lại điểm trong từng thứ. Giải thích vì sao hai cách có thể khác nhau."],
  ],
  giai: [
    chay(`import pandas as pd

d = pd.read_csv("daily.csv", parse_dates=["day"])
x = d.bookings
lo, hi = x.quantile([.25, .75])
fence = (x < lo - 1.5 * (hi - lo)) | (x > hi + 1.5 * (hi - lo))
def robust_z(values):
    distance = values - values.median()
    mad = distance.abs().median()
    assert mad > 0
    return .6745 * distance / mad

weekday = x.groupby(d.day.dt.day_of_week).transform(robust_z)
for mask in [fence, robust_z(x).abs() > 3.5, weekday.abs() > 3.5]:
    print(mask.sum(), d.loc[mask, "day"].dt.strftime("%Y-%m-%d").tolist())`,
      `6 ['2026-02-14', '2026-02-15', '2026-02-20', '2026-02-21', '2026-02-22', '2026-10-07']
5 ['2026-02-14', '2026-02-15', '2026-02-20', '2026-02-21', '2026-02-22']
10 ['2026-02-14', '2026-02-15', '2026-02-16', '2026-02-17', '2026-02-18', '2026-02-19', '2026-02-20', '2026-02-21', '2026-02-22', '2026-10-07']`, "python"),
    p("The first mask uses the two quartiles and their difference. The function centers the counts, checks that the median distance is positive and divides by it. The factor 0.6745 puts the score on roughly the usual standard deviation scale for a bell-shaped normal distribution.", "Dòng đầu lấy hai tứ phân vị làm biên, rồi phép so đánh dấu ngày nằm ngoài hai hàng rào. Trong hàm tính điểm, ta lấy số lượt trừ trung vị rồi kiểm MAD có lớn hơn 0 để tránh chia cho 0. Sau khi chia khoảng cách cho MAD, ta nhân với 0,6745 để đổi sang thang độ lệch chuẩn của phân phối chuẩn hình chuông."),
    p("The grouped calculation returns a score for each original row relative to the same weekday. The loop prints the flagged dates in calendar order. A zero MAD needs another rule, such as inspecting departures from a constant baseline directly.", "Phép tính theo nhóm trả điểm từng dòng gốc so với cùng thứ. Vòng lặp in ngày đánh dấu theo thứ tự lịch. MAD bằng 0 cần luật khác như xem trực tiếp mức lệch khỏi mốc cố định."),
  ],
  tuKiem: [
    [["What does the ECDF show at a threshold?", "ECDF hiện gì tại một ngưỡng?"], ["It gives the fraction at or below that value. Repeated values create a larger jump.", "Nó cho phần ở ngưỡng hoặc thấp hơn. Giá trị lặp tạo bước nhảy lớn hơn."]],
    [["Can a KDE show impossible values?", "KDE có thể hiện giá trị bất khả thi không?"], ["Yes, the smoothing can extend past the data. Check the measurement limits and the raw observations.", "Có, làm mượt có thể vượt dữ liệu. Bạn kiểm giới hạn phép đo và quan sát thô."]],
    [["Why compare weekdays separately?", "Vì sao so riêng từng thứ?"], ["A normal Monday can look extreme beside Sundays. A weekday baseline compares more similar days.", "Thứ Hai bình thường có thể trông cực đoan cạnh Chủ nhật. Mốc theo thứ so ngày tương đồng hơn."]],
    [["Does a flag prove a recording error?", "Cờ có chứng minh lỗi ghi không?"], ["It signals a departure from a chosen rule. A real event can produce the same departure.", "Nó báo lệch khỏi luật đã chọn. Sự kiện thật cũng có thể gây lệch ấy."]],
  ],
  phongVan: [
    [["How would you handle a suspicious spike?", "Bạn xử lý đỉnh đáng ngờ thế nào?"], ["“I’d check for duplicate bookings and compare the count with the operating calendar. If the spike is real, I’d keep it and explain what it means for capacity.”", "“Em kiểm lượt trùng và so số đếm với lịch vận hành. Nếu đỉnh thật, em giữ và giải thích ý nghĩa với sức chứa.”"]],
    [["Why use a robust score?", "Vì sao dùng điểm vững?"], ["“A huge value can move the ordinary mean and inflate the spread used to judge itself. A median-based score gives me a less sensitive reference for investigation.”", "“Giá trị khổng lồ có thể kéo trung bình và làm phồng độ phân tán dùng để xét chính nó. Điểm dựa trên trung vị cho em mốc ít nhạy hơn để điều tra.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-3-du-lieu-thieu", "2.3 — Missing data: MCAR, MAR, MNAR and what to do about each", "2.3 — Dữ liệu thiếu: MCAR, MAR, MNAR và xử lý từng loại"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("python", "py-10-2-pandas-doc-du-lieu", "10.2 — Loading and exploring data with pandas", "10.2 — Đọc và khám phá dữ liệu với pandas"),
  ],
});
