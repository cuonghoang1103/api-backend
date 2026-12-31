import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A safety analyst sends a regression table to the LabFlow team and highlights a negative number beside attendance. The team wants to know whether that number is measured in points or percentages and why a second column has a much smaller value. You’ll reconstruct the table and read each column in the context of a real comparison.",
      "Người phân tích an toàn gửi bảng hồi quy cho nhóm LabFlow và tô đậm số âm cạnh biến tham dự. Nhóm muốn biết số ấy tính bằng điểm hay phần trăm và vì sao cột thứ hai nhỏ hơn nhiều. Bạn sẽ dựng lại bảng và đọc từng cột theo một phép so cụ thể."],
  noiDung: [
    h("Start with a line you can check by hand",
      "Bắt đầu từ đường có thể kiểm bằng tay"),
    p("Imagine that two visitors have used the rooms for the same number of semesters and both do risky work. One attended the guidance session and the other did not. To estimate the average difference between such visitors, we need a rule that gives each person a fitted score using the same units as the outcome.",
      "Bạn hình dung hai khách dùng phòng cùng số học kỳ và đều làm việc rủi ro. Một người dự hướng dẫn còn người kia không dự. Để ước lượng chênh lệch trung bình giữa những khách như vậy, ta cần quy tắc cho mỗi người một điểm khớp cùng đơn vị với kết quả."),
    p("Take someone with three semesters of experience who does risky work and has not attended guidance. The teaching rule in " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " starts at nine points, takes off 1.1 per semester, or 3.3 in total, and adds 2.5 for risky work. That gives 8.2 points before noise. How much should we take off for attendance? Let’s try three values and see which gets closest.",
      "Cứ lấy người đã dùng phòng ba học kỳ, làm việc rủi ro và chưa dự hướng dẫn. Theo quy luật sinh dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", ta bắt đầu từ 9 điểm, bớt 1,1 điểm mỗi học kỳ, tức bớt 3,3, rồi cộng 2,5 vì công việc rủi ro, thành 8,2 điểm trước khi thêm nhiễu. Giờ nếu người ấy đi dự thì nên bớt thêm bao nhiêu? Mình thử ba mức để xem mức nào giúp dự đoán sát nhất."),
    soDo("A[Specify the formula] --> B[Fit the coefficients]; B --> C[Read the uncertainty]; C --> D[Compare two profiles]",
      "A[Viết công thức] --> B[Khớp hệ số]; B --> C[Đọc độ bất định]; C --> D[So hai hồ sơ]"),
    chay(`import pandas as pd
import statsmodels.formula.api as smf

data = pd.read_csv("training.csv")
base = 9 - 1.1 * data.semesters + 2.5 * data.risky_work
for b in (-2, -1, 0):
    residual = data.error_score - (base + b * data.trained)
    print(b, round((residual ** 2).sum(), 1))
fit = smf.ols("error_score ~ trained + semesters + risky_work", data).fit()
print(fit.summary().tables[1])
print("R2", round(fit.rsquared, 4), round(fit.rsquared_adj, 4))`,
`-2 7959.8
-1 6599.0
0 7916.2
==============================================================================
                 coef    std err          t      P>|t|      [0.025      0.975]
------------------------------------------------------------------------------
Intercept      8.9926      0.051    175.258      0.000       8.892       9.093
trained       -1.0054      0.059    -16.974      0.000      -1.121      -0.889
semesters     -1.0909      0.017    -64.072      0.000      -1.124      -1.058
risky_work     2.4758      0.060     40.926      0.000       2.357       2.594
==============================================================================
R2 0.7185 0.7182`, 'python'),
    p("The <code>base</code> line computes that starting score for everyone. The loop tries subtracting two points, subtracting one or making no change when <code>trained</code> is one. Subtract the fitted score from the recorded one to get a residual. A two-point miss contributes four when squared, compared with one for a one-point miss. Ordinary least squares, or OLS, lets the computer choose all four coefficients to minimize that sum. Find the lowest dot.",
      "Dòng <code>base</code> tính điểm như vừa làm cho từng người. Vòng lặp thử bớt hai điểm, bớt một điểm hoặc giữ nguyên khi <code>trained</code> bằng một, rồi lấy điểm thực trừ điểm đoán để có phần dư (residual). Sai hai điểm thì bình phương thành bốn, sai một điểm chỉ thành một, nên cộng các bình phương sẽ khiến những lần đoán trượt xa có sức nặng hơn. Bình phương tối thiểu thông thường (OLS) cho máy tự tìm cả bốn hệ số để tổng ấy nhỏ nhất. Tìm chấm thấp nhất."),
    hinh({ x: [-2.5, 0.5], y: [6000, 8500], truc: ["Attendance coefficient", "Hệ số tham dự", "Sum of squared residuals", "Tổng bình phương phần dư"], ve: [
      { diem: [[-2, 7959.8], [0, 7916.2]], mau: "xanh" },
      { diem: [[-1, 6599]], chu: "6599", mau: "cam" }
    ] },
      "Three trials with other coefficients fixed.", "Ba lần thử giữ nguyên các hệ số khác."),
    p("Which trial misses least in squared terms?", "Mức nào cho tổng bình phương nhỏ nhất?"),
    p("The formula follows the style used in R, with the outcome to the left of the tilde and predictors separated by plus signs to the right. The formula interface adds an intercept by default, so the first row is the fitted score for a visitor with zero semesters, no risky work and no guidance. The printed table selects the coefficient section of the summary to keep the output focused on the comparison.",
      "Công thức theo kiểu dùng trong R, với kết quả bên trái dấu ngã và biến giải thích ngăn bằng dấu cộng bên phải. Giao diện công thức mặc định thêm hệ số chặn (intercept) nên dòng đầu là điểm khớp cho khách có không học kỳ, không làm việc rủi ro và không dự hướng dẫn. Bảng in lấy phần hệ số trong tóm tắt để tập trung vào phép so."),
    h("Read across the attendance row",
      "Đọc ngang dòng tham dự"),
    p("The coefficient tells you how much the fitted score changes when attendance moves from zero to one at fixed experience and risk. The semesters coefficient describes a one-semester increase with attendance and risk held fixed. This model assigns the same slope to the first and fifth semesters, which is a modeling assumption worth checking against group averages.",
      "Hệ số cho biết điểm khớp đổi bao nhiêu khi tham dự chuyển từ không sang một ở mức kinh nghiệm và rủi ro cố định. Hệ số học kỳ mô tả thêm một học kỳ khi giữ việc tham dự và rủi ro cố định. Mô hình gán cùng độ dốc cho học kỳ đầu và thứ năm, giả định cần đối chiếu với trung bình nhóm."),
    p("Imagine collecting another three thousand records from the same process and fitting again. The coefficient would change a little, and the standard error estimates the spread of those repeated estimates. The default calculation here assumes independent errors with a common variance, so the standard error depends on the design as well as the size of the residuals.",
      "Bạn hình dung thu thêm ba nghìn hồ sơ từ cùng quá trình rồi khớp lại. Hệ số sẽ đổi một chút và sai số chuẩn ước lượng độ phân tán các ước lượng lặp ấy. Phép tính mặc định ở đây giả định sai số độc lập với phương sai chung nên sai số chuẩn phụ thuộc thiết kế lẫn độ lớn phần dư."),
    p("If the coefficient is minus one point and its standard error is half a point, the estimate lies two standard errors below zero. The t column records that division, minus one divided by 0.5, giving −2 in this small example. The next column gives a two-sided p-value under that null and the model assumptions, using a t reference distribution. The final two columns give the endpoints of a confidence interval, which lets a reader compare the plausible magnitudes with a practical target.",
      "Nếu hệ số là âm một điểm và sai số chuẩn là nửa điểm, thì hệ số cách mốc không đúng hai sai số chuẩn về phía âm. Cột t ghi phép chia ấy, ở ví dụ nhỏ này là âm một chia 0,5, được −2. Cột tiếp cho p-value hai phía dưới giả thuyết không ấy và giả định mô hình, dùng phân phối tham chiếu t. Hai cột cuối cho hai đầu khoảng tin cậy để người đọc so độ lớn hợp lý với mục tiêu thực tế."),
    h("How much variation does the model account for?",
      "Mô hình giải thích bao nhiêu biến thiên?"),
    p("Suppose predicting one average score for everyone gives a sum of squared misses of 100. With experience, risk and attendance it falls to 28, removing 72 of the original 100 units and giving an R² of 0.72. The value of 0.7185 below the LabFlow table likewise means the model accounts for about 72% of the squared variation in this sample.",
      "Giả sử đoán cùng một điểm cho mọi người thì tổng bình phương sai lệch là 100, còn dùng kinh nghiệm, rủi ro và việc tham dự thì chỉ còn 28. Mô hình đã giảm được 72 trong 100 đơn vị sai lệch bình phương, nên R² bằng 0,72. Ngay dưới bảng LabFlow, giá trị 0,7185 cũng có nghĩa là mô hình giải thích khoảng 72% biến thiên bình phương trong mẫu này."),
    p("Adding predictors to the same sample cannot increase the minimum squared loss because the model could set the new coefficients to zero. Adjusted R² accounts for the number of fitted terms relative to the number of observations and can fall when a new term contributes little. Neither score establishes that the attendance comparison is causal.",
      "Thêm biến vào cùng mẫu không thể tăng tổng bình phương sai lệch tối thiểu vì mô hình có thể đặt hệ số mới bằng không. R² hiệu chỉnh tính đến số thành phần khớp so với số quan sát và có thể giảm khi biến mới đóng góp ít. Cả hai chỉ số đều chưa xác lập tính nhân quả cho phép so tham dự."),
    h("A second look at the printed rows",
      "Xem lại các dòng đã in"),
    p("Among the three trial contributions, a decrease of one point gives the smallest sum of squared misses. The fitted value is close to that trial, but the model also moves the starting value and the other slopes slightly. The trial values were chosen using the known teaching rule, whereas the fitted coefficients come from the observations alone.",
      "Trong ba mức đóng góp thử, giảm một điểm cho tổng bình phương sai lệch nhỏ nhất. Giá trị khớp gần mức thử ấy nhưng mô hình cũng dịch nhẹ giá trị xuất phát và các độ dốc khác. Mức thử được chọn theo quy luật học tập đã biết, còn hệ số khớp đến từ riêng quan sát."),
    p("The row for risky work indicates an increase of nearly two and a half points when comparing people with the same experience and attendance. That is a larger difference than the one associated with guidance, so a comparison that mixes risky and ordinary work could obscure the attendance pattern. It helps to state which categories the zero and one values represent when sharing the table.",
      "Dòng công việc rủi ro cho thấy mức tăng gần hai điểm rưỡi khi so người cùng kinh nghiệm và việc tham dự. Chênh lệch ấy lớn hơn chênh lệch gắn với hướng dẫn nên phép so trộn việc rủi ro và thông thường có thể che khuất xu hướng tham dự. Bạn nên ghi rõ giá trị không và một đại diện nhóm nào khi chia sẻ bảng."),
    p("All four rows display a probability rounded to three decimal places. For attendance, the absolute t statistic is nearly seventeen, which puts the observed result far into the tail of the reference distribution. You can report a probability below one thousandth and still give the estimated difference and interval the most space in the report.",
      "Cả bốn dòng hiển thị xác suất làm tròn ba chữ số thập phân. Với tham dự, trị tuyệt đối thống kê t gần mười bảy, đưa kết quả quan sát xa vào đuôi phân phối tham chiếu. Bạn có thể báo xác suất dưới một phần nghìn và vẫn dành nhiều chỗ nhất trong báo cáo cho hiệu ước lượng và khoảng."),
    p("For a manager considering a minimum improvement of one full point, the interval is particularly informative. It includes reductions both smaller and larger than that target, even though the test against zero gives strong evidence of an association. The team can now see why the choice of comparison value matters to the decision.",
      "Với quản lý cân nhắc mức cải thiện tối thiểu một điểm trọn vẹn, khoảng đặc biệt hữu ích. Nó chứa cả mức giảm nhỏ hơn lẫn lớn hơn mục tiêu dù phép kiểm so với không cho bằng chứng mạnh về liên hệ. Nhóm giờ thấy vì sao giá trị chọn làm mốc so quan trọng với quyết định."),
    loi("A reader interprets the standard error as the typical prediction error for one user because both quantities use score units. The individual scores can vary much more than the estimated group difference. Use the coefficient interval for the comparison and examine individual residuals for prediction errors.",
      "Người đọc hiểu sai số chuẩn là sai số dự đoán điển hình của một người vì hai đại lượng đều tính bằng điểm. Điểm cá nhân có thể dao động lớn hơn nhiều so với hiệu nhóm ước lượng. Bạn dùng khoảng hệ số cho phép so và xem phần dư cá nhân để đánh giá lỗi dự đoán."),
  ],
  may: true, phut: 30,
  viec: [
    ["Fit the full model and construct two profiles with three semesters and risky work. Change only attendance and print the fitted score for each visitor and the difference between them.",
      "Khớp mô hình đầy đủ rồi tạo hai hồ sơ có ba học kỳ và làm việc rủi ro. Bạn chỉ đổi việc tham dự rồi in điểm khớp mỗi khách và hiệu giữa họ."],
    ["Compare that difference with the coefficient and its confidence interval. Calculate the t statistic from the coefficient and standard error, then verify it against the fitted model.",
      "So hiệu với hệ số và khoảng tin cậy của nó. Bạn tính thống kê t từ hệ số và sai số chuẩn rồi đối chiếu với mô hình đã khớp."],
    ["Fit a second model with attendance alone and compare the two adjusted R² values. Describe why the two attendance comparisons differ even though the outcome is identical.",
      "Khớp mô hình thứ hai chỉ có tham dự rồi so hai R² hiệu chỉnh. Bạn mô tả vì sao hai phép so tham dự khác nhau dù kết quả giống hệt."],
  ],
  giai: [
    chay(`import pandas as pd
import statsmodels.formula.api as smf

data = pd.read_csv("training.csv")
fit = smf.ols("error_score ~ trained + semesters + risky_work", data).fit()
pair = pd.DataFrame({"trained": [0, 1], "semesters": [3, 3], "risky_work": [1, 1]})
scores = fit.predict(pair)
print(scores.to_numpy().round(3), round(scores.iloc[1] - scores.iloc[0], 3))
print(fit.conf_int().loc["trained"].to_numpy().round(3))
t = fit.params["trained"] / fit.bse["trained"]
print(round(t, 3), round(fit.tvalues["trained"], 3))
simple = smf.ols("error_score ~ trained", data).fit()
print(round(simple.rsquared_adj, 4), round(fit.rsquared_adj, 4))
frame = fit.get_prediction(pair).summary_frame(alpha=.05)
print(frame.iloc[0].round(2))`,
`[8.196 7.19 ] -1.005
[-1.121 -0.889]
-16.974 -16.974
0.152 0.7182
mean              8.20
mean_se           0.06
mean_ci_lower     8.07
mean_ci_upper     8.32
obs_ci_lower      5.28
obs_ci_upper     11.11
Name: 0, dtype: float64`, 'python'),
    p("Both rows of <code>pair</code> have three semesters and risky work. Subtracting the first fitted score from the second cancels the experience and risk contributions, leaving the estimated attendance contrast of −1.005 points. The <code>conf_int</code> line gives its interval, and dividing the coefficient by its standard error reproduces the table’s t statistic. With attendance alone, adjusted R² falls from 0.7182 to 0.152 because we dropped two major sources of variation between users.",
      "Hai dòng trong <code>pair</code> đều có ba học kỳ và công việc rủi ro. Khi lấy điểm dòng sau trừ dòng trước, phần do kinh nghiệm và rủi ro tự triệt tiêu, để lại đúng hiệu ứng ước lượng của việc tham dự là −1,005 điểm. Dòng <code>conf_int</code> cho khoảng của hiệu ấy, còn phép chia hệ số cho sai số chuẩn cho ra cùng thống kê t như trong bảng. Cuối cùng, khi chỉ giữ biến tham dự, R² hiệu chỉnh giảm từ 0,7182 xuống 0,152 vì ta đã bỏ hai nguồn khác biệt lớn giữa người dùng."),
    p("What if one nonattendee walks in right now and we need a range for that person? The last line calls <code>get_prediction</code> for both profiles and takes the first row, whose prediction is 8.196. The <code>mean_ci</code> columns give 8.07–8.32 for the mean of people like this, while <code>obs_ci</code> gives 5.28–11.11 for one person. The latter is about 23 times as wide because individuals can differ considerably from their group mean. Compare widths around the same prediction.",
      "Vậy nếu người chưa dự bước vào phòng ngay bây giờ thì điểm của riêng người ấy sẽ nằm đâu? Dòng cuối dùng <code>get_prediction</code> cho hai hồ sơ rồi lấy dòng đầu, nơi dự đoán là 8,196. Hai cột bắt đầu bằng <code>mean_ci</code> cho khoảng 8,07–8,32 của trung bình cả nhóm người như thế, còn <code>obs_ci</code> cho khoảng dự đoán 5,28–11,11 của một người. Khoảng sau rộng hơn khoảng 23 lần vì còn phải tính đến chuyện từng người có thể lệch xa trung bình nhóm. So độ rộng quanh cùng dự đoán."),
    hinh({ x: [4, 12], y: [0.45, 2.55], cao: 237, truc: ["Error score", "Điểm lỗi", "", ""], ve: [
      { doan: [[8.07, 2], [8.32, 2]], mau: "xanh", day: 4 },
      { doan: [[8.07, 1.92], [8.07, 2.08]], mau: "xanh" },
      { doan: [[8.32, 1.92], [8.32, 2.08]], mau: "xanh" },
      { tai: [8.195, 2.26], chu: ["Mean", "Trung bình"], mau: "xanh" },
      { diem: [[8.196, 2]], mau: "xanh" },
      { doan: [[5.28, 1], [11.11, 1]], mau: "cam", day: 4 },
      { doan: [[5.28, 0.92], [5.28, 1.08]], mau: "cam" },
      { doan: [[11.11, 0.92], [11.11, 1.08]], mau: "cam" },
      { tai: [8.195, 1.26], chu: ["Individual", "Cá nhân"], mau: "cam" },
      { diem: [[8.196, 1]], mau: "cam" }
    ] },
      "Intervals for a group mean and one new person.", "Khoảng cho trung bình nhóm và một người mới."),
    p("Which includes individual variation?", "Khoảng nào tính cả dao động cá nhân?"),
  ],
  tuKiem: [
    [["What does the intercept describe?","Hệ số chặn mô tả gì?"], ["It is the fitted mean when all numerical inputs are zero. Check whether that combination occurs before giving it a practical interpretation.","Đó là trung bình khớp khi mọi đầu vào số bằng không. Bạn kiểm tra tổ hợp ấy có xuất hiện trước khi diễn giải thực tế."]],
    [["Why is the t statistic negative?","Vì sao thống kê t âm?"], ["The estimated contrast is negative and its standard error is positive. The sign records the direction of the comparison.","Chênh lệch ước lượng âm và sai số chuẩn dương. Dấu ghi hướng phép so."]],
    [["Can adjusted R² fall after adding a variable?","Thêm biến có thể làm R² hiệu chỉnh giảm không?"], ["A new term can reduce squared loss by very little. The adjustment for the extra fitted term can outweigh that improvement.","Biến mới có thể giảm tổng bình phương sai lệch rất ít. Phần hiệu chỉnh cho thành phần mới có thể lấn át cải thiện ấy."]],
    [["Does a rounded zero p-value mean impossibility?","P-value làm tròn thành không có nghĩa bất khả thi sao?"], ["The table shows three decimal places, so even 0.0001 appears as 0.000. Reporting p below 0.001 makes the rounding clear.","Bảng chỉ in ba chữ số sau dấu phẩy, nên cả p-value 0,0001 cũng hiện thành 0,000. Khi viết báo cáo, bạn có thể ghi p nhỏ hơn 0,001 để người đọc hiểu đây là kết quả làm tròn."]],
  ],
  phongVan: [
    [["What would you tell the safety lead?","Bạn nói gì với người phụ trách an toàn?"], ["“At the same recorded experience and risk level, attendees have a fitted mean about one point lower. I’d show the interval and explain how voluntary attendance affects the interpretation.”","“Ở cùng kinh nghiệm và rủi ro ghi nhận, người dự có trung bình khớp thấp hơn khoảng một điểm. Em sẽ trình bày khoảng và giải thích việc tự đăng ký ảnh hưởng diễn giải thế nào.”"]],
    [["How would you check a coefficient quickly?","Bạn kiểm tra nhanh hệ số thế nào?"], ["“I’d build two realistic profiles that differ in that input alone and compare their fitted values. That also helps me catch a reversed coding or the wrong unit.”","“Em sẽ dựng hai hồ sơ thực tế chỉ khác đầu vào ấy rồi so giá trị khớp. Cách đó còn giúp em phát hiện mã hoá ngược hoặc sai đơn vị.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-3-gia-dinh-phan-du", "6.3 — Assumptions and residual diagnostics", "6.3 — Giả định và chẩn đoán phần dư"),
  lien: [link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")],
});
