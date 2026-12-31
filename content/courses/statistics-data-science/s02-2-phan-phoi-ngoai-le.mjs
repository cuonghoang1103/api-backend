import { bai, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["A technician wants to delete every day with unusually high demand before sending LabFlow’s staffing report. Two of those days might be the very ones the team needs to prepare for. You’ll draw three views of the same counts, flag unusual values and trace them back to the calendar.", "Kỹ thuật viên muốn xoá mọi ngày có nhu cầu cao bất thường trước khi gửi báo cáo nhân sự LabFlow. Hai ngày ấy có thể chính là ngày đội cần chuẩn bị. Bạn sẽ vẽ ba góc nhìn của cùng số đếm, đánh dấu giá trị lạ rồi lần về lịch."],
  noiDung: [
    h("How the same days can look different", "Cùng những ngày ấy có thể trông khác ra sao"),
    p("Imagine sorting booking slips into boxes labeled zero to nine, ten to nineteen and so on. A tall stack tells you that many days fall into one interval. This picture of how often values occur is a distribution, and the stacked boxes give you a histogram.", "Bạn hình dung xếp phiếu đặt vào hộp ghi từ 0 đến 9, từ 10 đến 19 và cứ thế tiếp tục. Chồng cao cho biết nhiều ngày rơi vào một khoảng. Bức tranh về tần suất giá trị là phân phối, còn các hộp xếp chồng cho bạn histogram."),
    p("Try moving the box boundaries by five bookings. Days near the old boundary can now land together and form a peak that was hard to see before. Check more than one bin width and starting point before telling the team there are two distinct kinds of day.", "Bạn thử dời ranh giới hộp năm lượt. Ngày gần ranh giới cũ giờ có thể vào chung hộp và tạo đỉnh khó thấy trước đó. Bạn kiểm nhiều độ rộng và điểm bắt đầu trước khi nói có hai loại ngày riêng."),
    soDo("A[Inspect the shape] --> B[Flag unusual days]\n  B --> C[Check the original event]", "A[Xem hình dạng] --> B[Đánh dấu ngày lạ]\n  B --> C[Đối chiếu sự kiện gốc]"),
    h("A smooth curve and a staircase", "Đường mượt và cầu thang"),
    p("Instead of dropping one slip into one box, imagine spreading a small mound of sand around each value. Adding the mounds gives a smooth curve called a kernel density estimate, or KDE. The bandwidth sets the width of each mound, so a wide setting can hide a small peak and a narrow setting can turn noise into bumps.", "Thay vì thả một phiếu vào một hộp, bạn hình dung rải gò cát nhỏ quanh mỗi giá trị. Cộng các gò cho đường mượt gọi là ước lượng mật độ hạt nhân (KDE). Băng thông đặt độ rộng gò nên quá rộng có thể che đỉnh nhỏ, quá hẹp có thể biến nhiễu thành gợn."),
    p("The height of that curve is a density. The area between two limits estimates the fraction in that interval, and the entire curve has area one before any display truncation. Smoothing integer counts can suggest impossible fractional or negative bookings, so use it to explore shape and check the actual counts.", "Chiều cao đường ấy là mật độ. Diện tích giữa hai mốc ước lượng phần nằm trong khoảng, cả đường có diện tích một trước khi cắt hiển thị. Làm mượt số nguyên có thể gợi ý lượt lẻ hoặc âm không thể có nên bạn dùng để khám phá hình dạng rồi kiểm số đếm thật."),
    p("For a capacity question, line up the days and count how many have reached each possible threshold or stayed below it. Divide by all days and you have the empirical cumulative distribution function, or ECDF. Its steps rise at observed values, and the height at ninety tells you the historical fraction at or below ninety bookings.", "Với câu hỏi sức chứa, bạn xếp ngày rồi đếm bao nhiêu ngày chạm từng ngưỡng hay thấp hơn. Chia cho mọi ngày được hàm phân phối tích luỹ thực nghiệm (ECDF). Bậc thang tăng tại giá trị quan sát, chiều cao ở chín mươi cho biết phần ngày có tối đa chín mươi lượt."),
    chay(`import pandas as pd
import seaborn as sns
import matplotlib.pyplot as plt

x = pd.read_csv("daily.csv").bookings
fig, ax = plt.subplots(1, 3, figsize=(12, 4))
sns.histplot(x=x, binwidth=10, ax=ax[0])
sns.kdeplot(x=x, cut=0, bw_adjust=.7, ax=ax[1])
sns.ecdfplot(x=x, ax=ax[2])
print("at most 90", (x <= 90).sum(), len(x), round((x <= 90).mean(), 3))
print("mean and median", round(x.mean(), 2), x.median())
fig.tight_layout()
fig.savefig("distribution.png")`,
      `at most 90 364 480 0.758
mean and median 74.6 79.0`, "python"),
    p("The first two imports supply the data and plotting functions, and the third creates a row of three panels. The histogram uses ten-booking bins, the density curve uses a narrower bandwidth than the default and stops at the observed limits, and the staircase uses the original values. The printed fraction lets you check the staircase without estimating its height by eye.", "Hai lệnh nhập đầu cung cấp dữ liệu và hàm vẽ, lệnh thứ ba tạo hàng ba khung. Histogram dùng khoảng mười lượt, đường mật độ dùng băng thông hẹp hơn mặc định và dừng ở biên quan sát, cầu thang dùng giá trị gốc. Tỷ lệ in ra giúp kiểm cầu thang không cần ước bằng mắt."),
    p("Look for a smaller concentration near the weekend counts and a larger one at higher weekday counts. The low end extends toward the holiday days, and the sparse high end reaches well beyond the main cluster. The mean falls below the median here, but that comparison alone cannot describe a distribution with several peaks.", "Bạn tìm cụm nhỏ gần mức cuối tuần và cụm lớn hơn ở mức ngày thường cao hơn. Đầu thấp kéo về ngày nghỉ, đầu cao thưa vươn xa cụm chính. Trung bình ở đây thấp hơn trung vị nhưng riêng phép so ấy không mô tả hết phân phối nhiều đỉnh."),
    h("When should a day raise a question?", "Khi nào một ngày đáng đặt câu hỏi?"),
    p("Imagine a queue where almost everyone waits ten minutes and a few wait hours. A long right tail stretches toward large values, and the distribution is right-skewed. A handful of extreme observations can also occur in ordinary distributions, so a long tail on a plot alone does not establish a particular probability model.", "Bạn hình dung hàng đợi mà gần như ai cũng chờ mười phút, vài người chờ hàng giờ. Đuôi phải dài kéo về giá trị lớn, phân phối lệch phải. Vài quan sát cực đoan cũng có thể có trong phân phối thông thường nên riêng đuôi dài chưa xác lập mô hình xác suất cụ thể."),
    p("One flagging rule extends the middle half by one and a half times its width at each end. Another asks how far each observation is from the median in units based on the median absolute deviation. Both give you candidates to investigate, and both can miss unusual days when the weekday pattern is strong.", "Một luật đánh dấu kéo dài nửa giữa thêm một lần rưỡi độ rộng ở mỗi đầu. Luật khác hỏi mỗi quan sát cách trung vị bao xa theo đơn vị dựa trên độ lệch tuyệt đối trung vị. Cả hai cho ứng viên điều tra và đều có thể bỏ sót ngày lạ khi nhịp theo thứ mạnh."),
    loi("A team removes every flagged row because the filter is called an outlier detector. The holiday then disappears from the history, and staffing estimates stop reflecting closures. Check the calendar and the logging system before deciding what belongs in a particular analysis.", "Đội bỏ mọi dòng bị đánh dấu vì bộ lọc gọi là phát hiện ngoại lệ. Dịp nghỉ biến mất khỏi lịch sử và dự toán nhân sự không còn phản ánh đóng cửa. Bạn kiểm lịch và hệ thống ghi log trước khi quyết định dữ liệu nào thuộc phân tích cụ thể."),
    p("The three lists tell a useful story about the choice of baseline. The overall IQR catches six dates, including the October spike, while the overall robust score catches five low days. Once you compare each day with its own weekday, the full nine-day holiday appears alongside the October spike.", "Ba danh sách kể chuyện chọn mốc. IQR chung bắt sáu ngày gồm đỉnh tháng Mười, còn điểm vững chung bắt năm ngày thấp. Khi so mỗi ngày với cùng thứ, cả chín ngày nghỉ xuất hiện bên cạnh đỉnh tháng Mười."),
    p("Notice what never appears in any of the three lists. The generator added forty-five bookings on May 20 as well as on October 7, yet the May increase stayed within these thresholds. The underlying trend makes a later increase more likely to exceed a fixed threshold built from all the dates.", "Bạn chú ý điều không xuất hiện trong cả ba danh sách. Bộ sinh cộng bốn mươi lăm lượt vào 20/05 cũng như 07/10 nhưng đợt tăng tháng Năm vẫn trong các ngưỡng này. Xu hướng nền khiến đợt tăng muộn dễ vượt ngưỡng cố định dựng từ mọi ngày hơn."),
    p("A useful next investigation would compare each date with nearby dates on the same weekday. That would let the expected level move as demand grows. You would still need to decide how much history to use because a very short window can make an ordinary fluctuation look extraordinary.", "Bước điều tra hữu ích tiếp theo là so từng ngày với ngày gần đó cùng thứ. Như vậy mức kỳ vọng có thể dịch khi nhu cầu tăng. Bạn vẫn cần quyết định dùng bao nhiêu lịch sử vì cửa sổ quá ngắn có thể khiến dao động thường trông bất thường."),
    p("For the staffing report, keep the high days and describe how you checked them. For a report about ordinary opening hours, you might separate the holiday using a calendar rule that was available before you saw the counts. Both reports can then use the same source while answering different questions.", "Với báo cáo nhân sự, bạn giữ ngày cao và mô tả cách kiểm. Với báo cáo về giờ mở cửa thường lệ, bạn có thể tách dịp nghỉ theo luật lịch đã có trước khi nhìn số. Hai báo cáo cùng dùng một nguồn mà trả lời câu khác nhau."),
    p("If a duplicate really caused a spike, correct it using the booking identifier and save the reason. A threshold alone cannot tell you which of the records is the duplicate.", "Nếu trùng thật sự gây đỉnh, bạn sửa theo mã đặt và lưu lý do. Riêng ngưỡng không cho biết bản ghi nào bị trùng."),
    p("When you hand the flagged dates to operations, include the rule and the comparison group next to them. Otherwise two teams can investigate different lists without realizing they used different definitions.", "Khi giao ngày bị đánh dấu, bạn ghi luật và nhóm so bên cạnh. Nếu không, hai đội có thể điều tra hai danh sách khác nhau mà không nhận ra họ dùng định nghĩa khác."),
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
    p("The first mask uses the two quartiles and their difference. The function centers the counts, checks that the median distance is positive and divides by it. The factor 0.6745 puts the score on roughly the usual standard deviation scale for a bell-shaped normal distribution.", "Mặt nạ đầu dùng hai tứ phân vị và hiệu của chúng. Hàm trừ tâm, kiểm khoảng cách trung vị dương rồi chia cho nó. Hệ số 0,6745 đưa điểm về gần thang độ lệch chuẩn thường dùng cho phân phối chuẩn hình chuông."),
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
