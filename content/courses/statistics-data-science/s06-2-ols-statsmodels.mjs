import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["A safety analyst sends a regression table to the LabFlow team and highlights a negative number beside attendance. The team wants to know whether that number is measured in points or percentages and why a second column has a much smaller value. You’ll reconstruct the table and read each column in the context of a real comparison.",
      "Người phân tích an toàn gửi bảng hồi quy cho nhóm LabFlow và tô đậm số âm cạnh biến tham dự. Nhóm muốn biết số ấy tính bằng điểm hay phần trăm và vì sao cột thứ hai nhỏ hơn nhiều. Bạn sẽ dựng lại bảng và đọc từng cột theo một phép so cụ thể."],
  noiDung: [
    h("Start with a line you can check by hand",
      "Bắt đầu từ đường có thể kiểm bằng tay"),
    p("Imagine that two visitors have used the rooms for the same number of semesters and both do risky work. One attended the guidance session and the other did not. To estimate the average difference between such visitors, we need a rule that gives each person a fitted score using the same units as the outcome.",
      "Bạn hình dung hai khách dùng phòng cùng số học kỳ và đều làm việc rủi ro. Một người dự hướng dẫn còn người kia không dự. Để ước lượng chênh lệch trung bình giữa những khách như vậy, ta cần quy tắc cho mỗi người một điểm khớp cùng đơn vị với kết quả."),
    p("A straight line with several inputs adds a starting value and one contribution for each input. For a first rehearsal we can try several possible attendance contributions and see how far the resulting scores fall from the actual records in training.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ". Large misses count heavily when we square the differences before adding them.",
      "Đường tuyến tính với nhiều đầu vào cộng giá trị xuất phát với một phần đóng góp cho mỗi đầu vào. Để thử lần đầu ta có thể chọn vài mức đóng góp của việc tham dự rồi xem điểm thu được lệch hồ sơ thực trong training.csv ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " bao xa. Sai lệch lớn có sức nặng khi ta bình phương hiệu trước khi cộng."),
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
    p("The first loop tries three attendance contributions while holding the starting value and the other slopes fixed at the teaching rule. The next line fits all four coefficients together using ordinary least squares, or OLS, which chooses values that minimize the sum of squared residuals. A residual is an observed score minus the score fitted for that record.",
      "Vòng đầu thử ba mức đóng góp của việc tham dự trong khi giữ giá trị xuất phát và các độ dốc khác theo quy luật học tập. Dòng tiếp khớp cả bốn hệ số cùng lúc bằng bình phương tối thiểu thông thường (ordinary least squares, OLS), chọn giá trị làm tổng bình phương phần dư nhỏ nhất. Phần dư (residual) là điểm quan sát trừ điểm khớp cho hồ sơ ấy."),
    p("The formula follows the style used in R, with the outcome to the left of the tilde and predictors separated by plus signs to the right. The formula interface adds an intercept by default, so the first row is the fitted score for a visitor with zero semesters, no risky work and no guidance. The printed table selects the coefficient section of the summary to keep the output focused on the comparison.",
      "Công thức theo kiểu dùng trong R, với kết quả bên trái dấu ngã và biến giải thích ngăn bằng dấu cộng bên phải. Giao diện công thức mặc định thêm hệ số chặn (intercept) nên dòng đầu là điểm khớp cho khách có không học kỳ, không làm việc rủi ro và không dự hướng dẫn. Bảng in lấy phần hệ số trong tóm tắt để tập trung vào phép so."),
    h("Read across the attendance row",
      "Đọc ngang dòng tham dự"),
    p("The coefficient tells you how much the fitted score changes when attendance moves from zero to one at fixed experience and risk. The semesters coefficient describes a one-semester increase with attendance and risk held fixed. This model assigns the same slope to the first and fifth semesters, which is a modeling assumption worth checking against group averages.",
      "Hệ số cho biết điểm khớp đổi bao nhiêu khi tham dự chuyển từ không sang một ở mức kinh nghiệm và rủi ro cố định. Hệ số học kỳ mô tả thêm một học kỳ khi giữ việc tham dự và rủi ro cố định. Mô hình gán cùng độ dốc cho học kỳ đầu và thứ năm, giả định cần đối chiếu với trung bình nhóm."),
    p("Imagine collecting another three thousand records from the same process and fitting again. The coefficient would change a little, and the standard error estimates the spread of those repeated estimates. The default calculation here assumes independent errors with a common variance, so the standard error depends on the design as well as the size of the residuals.",
      "Bạn hình dung thu thêm ba nghìn hồ sơ từ cùng quá trình rồi khớp lại. Hệ số sẽ đổi một chút và sai số chuẩn ước lượng độ phân tán các ước lượng lặp ấy. Phép tính mặc định ở đây giả định sai số độc lập với phương sai chung nên sai số chuẩn phụ thuộc thiết kế lẫn độ lớn phần dư."),
    p("The t column divides the estimated coefficient by its standard error for a test against zero. The next column gives a two-sided p-value under that null and the model assumptions, using a t reference distribution. The final two columns give the endpoints of a confidence interval, which lets a reader compare the plausible magnitudes with a practical target.",
      "Cột t chia hệ số ước lượng cho sai số chuẩn để kiểm định so với không. Cột tiếp cho p-value hai phía dưới giả thuyết không ấy và giả định mô hình, dùng phân phối tham chiếu t. Hai cột cuối cho hai đầu khoảng tin cậy để người đọc so độ lớn hợp lý với mục tiêu thực tế."),
    h("How much variation does the model account for?",
      "Mô hình giải thích bao nhiêu biến thiên?"),
    p("Imagine predicting the same average score for everyone. The sum of squared misses from that baseline gives a reference for the variation in the scores. The ordinary R² reports the fraction of that sum removed by the fitted model, so a value near two thirds would mean roughly two thirds of the squared variation was accounted for in this sample.",
      "Bạn hình dung dự đoán cùng một điểm trung bình cho mọi người. Tổng bình phương sai lệch từ mốc ấy cho mức tham chiếu về biến thiên điểm. R² thông thường báo phần tổng đó được mô hình khớp loại bỏ nên giá trị gần hai phần ba nghĩa là khoảng hai phần ba biến thiên bình phương được giải thích trong mẫu này."),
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
print(round(simple.rsquared_adj, 4), round(fit.rsquared_adj, 4))`,
`[8.196 7.19 ] -1.005
[-1.121 -0.889]
-16.974 -16.974
0.152 0.7182`, 'python'),
    p("The two rows share every predictor except attendance, so subtracting their fitted means cancels the intercept and both background contributions. The difference equals the attendance coefficient, and its interval concerns the estimated contrast rather than the score of a future individual. The simpler model compares all attendees with all nonattendees regardless of their backgrounds.",
      "Hai dòng giống mọi biến trừ tham dự nên trừ trung bình khớp sẽ triệt tiêu hệ số chặn và cả hai đóng góp nền. Hiệu bằng hệ số tham dự, còn khoảng của nó nói về chênh lệch ước lượng thay vì điểm cá nhân tương lai. Mô hình đơn giản so mọi người tham dự với mọi người vắng bất kể hoàn cảnh."),
  ],
  tuKiem: [
    [["What does the intercept describe?","Hệ số chặn mô tả gì?"], ["It is the fitted mean when all numerical inputs are zero. Check whether that combination occurs before giving it a practical interpretation.","Đó là trung bình khớp khi mọi đầu vào số bằng không. Bạn kiểm tra tổ hợp ấy có xuất hiện trước khi diễn giải thực tế."]],
    [["Why is the t statistic negative?","Vì sao thống kê t âm?"], ["The estimated contrast is negative and its standard error is positive. The sign records the direction of the comparison.","Chênh lệch ước lượng âm và sai số chuẩn dương. Dấu ghi hướng phép so."]],
    [["Can adjusted R² fall after adding a variable?","Thêm biến có thể làm R² hiệu chỉnh giảm không?"], ["A new term can reduce squared loss by very little. The adjustment for the extra fitted term can outweigh that improvement.","Biến mới có thể giảm tổng bình phương sai lệch rất ít. Phần hiệu chỉnh cho thành phần mới có thể lấn át cải thiện ấy."]],
    [["Does a rounded zero p-value mean impossibility?","P-value làm tròn thành không có nghĩa bất khả thi sao?"], ["A tiny probability may round to zero on display. Report a bound consistent with the precision of the calculation.","Xác suất rất nhỏ có thể làm tròn thành không khi hiển thị. Bạn báo một cận phù hợp độ chính xác phép tính."]],
  ],
  phongVan: [
    [["What would you tell the safety lead?","Bạn nói gì với người phụ trách an toàn?"], ["“At the same recorded experience and risk level, attendees have a fitted mean about one point lower. I’d show the interval and explain how voluntary attendance affects the interpretation.”","“Ở cùng kinh nghiệm và rủi ro ghi nhận, người dự có trung bình khớp thấp hơn khoảng một điểm. Em sẽ trình bày khoảng và giải thích việc tự đăng ký ảnh hưởng diễn giải thế nào.”"]],
    [["How would you check a coefficient quickly?","Bạn kiểm tra nhanh hệ số thế nào?"], ["“I’d build two realistic profiles that differ in that input alone and compare their fitted values. That also helps me catch a reversed coding or the wrong unit.”","“Em sẽ dựng hai hồ sơ thực tế chỉ khác đầu vào ấy rồi so giá trị khớp. Cách đó còn giúp em phát hiện mã hoá ngược hoặc sai đơn vị.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-3-gia-dinh-phan-du", "6.3 — Assumptions and residual diagnostics", "6.3 — Giả định và chẩn đoán phần dư"),
  lien: [link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")],
});
