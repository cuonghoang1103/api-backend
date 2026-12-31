import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team wants to compare the chance of booking again on two interfaces and the number of daily bookings on weekends. A straight line can predict a negative count or a probability above one. You’ll fit two models that respect the possible outcomes and translate their coefficients into language the team can use.",
      "Nhóm LabFlow muốn so khả năng đặt lại trên hai giao diện và số lượt đặt mỗi ngày cuối tuần. Đường thẳng có thể dự đoán số đếm âm hoặc xác suất trên một. Bạn sẽ khớp hai mô hình tôn trọng phạm vi kết quả rồi chuyển hệ số thành lời cả nhóm dùng được."],
  noiDung: [
    h("Two ways to describe a return visit",
      "Hai cách mô tả lượt quay lại"),
    p("Imagine a group of a hundred visitors in which twenty return and eighty stay away. You could say one person in five returns, or you could say that for every returning visitor there are four who stay away. The first description is a probability, while the second compares successes with failures and gives odds of one to four.",
      "Bạn hình dung nhóm một trăm khách có hai mươi người quay lại và tám mươi người không quay lại. Bạn có thể nói cứ năm người có một người quay lại hoặc cứ một khách quay lại có bốn người không quay lại. Cách đầu là xác suất, cách thứ hai so thành công với thất bại và cho số chênh (odds) một trên bốn."),
    p("Now imagine a second group where forty return and sixty stay away. The probability doubles, but the odds go from one quarter to two thirds. The odds ratio is the new odds divided by the old odds, which in this example is eight thirds, well above two.",
      "Giờ bạn hình dung nhóm thứ hai có bốn mươi người quay lại và sáu mươi người không quay lại. Xác suất tăng gấp đôi nhưng số chênh đi từ một phần tư lên hai phần ba. Tỷ số chênh (odds ratio) là số chênh mới chia số chênh cũ, ở đây bằng tám phần ba, lớn hơn hai khá nhiều."),
    soDo("A[Choose the outcome] --> B[Model the mean on a transformed scale]; B --> C[Convert back]; C --> D[Report the comparison]",
      "A[Chọn kết quả] --> B[Mô hình hoá trung bình trên thang biến đổi]; B --> C[Đổi về thang gốc]; C --> D[Báo phép so]"),
    h("See the same odds ratio at two starting rates",
      "Xem cùng tỷ số chênh ở hai tỷ lệ ban đầu"),
    p("The experiment file from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " records one yes or no outcome for each user. We’ll fit a logistic regression with one indicator for the new screen and use the resulting odds ratio to simulate two hypothetical populations. Before running it, predict whether the same ratio will add the same number of returning visitors in each population.",
      "Tệp thí nghiệm ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " ghi một kết quả có hoặc không cho mỗi người. Ta sẽ khớp hồi quy logistic với một chỉ báo cho giao diện mới rồi dùng tỷ số chênh thu được để mô phỏng hai tổng thể giả định. Trước khi chạy bạn dự đoán cùng tỷ số có làm tăng cùng số người quay lại trong mỗi tổng thể không."),
    chay(`import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

data = pd.read_csv("experiment.csv")
data["new"] = (data.variant == "new").astype(int)
fit = smf.glm("booked_again ~ new", data, family=sm.families.Binomial()).fit()
ratio = np.exp(fit.params["new"])
print("rates", fit.predict({"new": [0, 1]}).to_numpy().round(4))
print("odds ratio", round(ratio, 3))
rng = np.random.default_rng(65)
for p in (.05, .5):
    odds = p / (1 - p) * ratio
    q = odds / (1 + odds)
    print(p, round(q, 4), rng.binomial(10000, q))`,
`rates [0.205  0.2349]
odds ratio 1.191
0.05 0.059 568
0.5 0.5436 5407`, 'python'),
    p("The first lines create a numerical indicator and fit a binomial model for the binary outcome. The predictions give probabilities for the two screens and the exponential of the new coefficient gives their odds ratio. The loop converts each starting probability to odds, multiplies by that ratio and converts back before drawing the number of returning visitors.",
      "Những dòng đầu tạo chỉ báo số rồi khớp mô hình nhị thức cho kết quả nhị phân. Dự đoán cho xác suất của hai giao diện và hàm mũ của hệ số mới cho tỷ số chênh. Vòng lặp đổi mỗi xác suất ban đầu thành số chênh, nhân tỷ số rồi đổi ngược trước khi rút số khách quay lại."),
    p("The simulation gives different gains because the same multiplication of odds has different consequences near the middle of the probability scale and near its ends. For a product discussion the observed rates are particularly useful. They put the change in the experiment at about three additional returning users per hundred assigned to the new screen.",
      "Mô phỏng cho các mức tăng khác nhau vì cùng phép nhân số chênh có hệ quả khác nhau ở giữa thang xác suất và gần hai đầu. Với thảo luận sản phẩm, tỷ lệ quan sát đặc biệt hữu ích. Chúng cho mức thay đổi trong thí nghiệm khoảng ba người quay lại thêm trên trăm người được chia vào giao diện mới."),
    h("What the model transforms",
      "Mô hình biến đổi đại lượng nào?"),
    p("A generalized linear model, or GLM, connects the expected outcome to a linear combination of predictors through a link function. For logistic regression the link is the logit, the natural logarithm of the odds. If p is the probability of returning, the odds are p divided by one minus p, and taking the logarithm gives a scale that can extend in either direction.",
      "Mô hình tuyến tính tổng quát (generalized linear model, GLM) nối kết quả kỳ vọng với tổ hợp tuyến tính của biến giải thích qua hàm liên kết (link function). Với hồi quy logistic, hàm liên kết là logit, logarit tự nhiên của số chênh. Nếu p là xác suất quay lại thì số chênh bằng p chia một trừ p, còn lấy logarit cho thang có thể mở rộng theo cả hai hướng."),
    p("A one-unit increase in an input adds its coefficient to the log odds at fixed values of the other predictors. Undoing the logarithm turns that addition into multiplication of the odds. The Machine Learning lesson on " + link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")[0] + " covers classification, where a team might use the fitted probabilities to choose which users to contact.",
      "Tăng một đơn vị đầu vào cộng hệ số của nó vào log số chênh khi giữ cố định các biến khác. Đảo phép logarit biến phép cộng ấy thành phép nhân số chênh. Bài " + link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")[1] + " của khoá Machine Learning trình bày phân loại, nơi nhóm có thể dùng xác suất khớp để chọn người cần liên hệ."),
    h("When the outcome is a count",
      "Khi kết quả là số đếm"),
    p("Imagine counting bookings during a full day, then doing the same for a day when the rooms open for only half as long. Even at the same booking rate the expected counts would differ. A model for counts needs a clear observation window, and when exposure varies we can include the logarithm of exposure as a fixed contribution called an offset.",
      "Bạn hình dung đếm lượt đặt trong cả ngày rồi làm tương tự với ngày phòng chỉ mở nửa thời gian. Ngay cả khi tốc độ đặt giống nhau thì số đếm kỳ vọng vẫn khác. Mô hình số đếm cần cửa sổ quan sát rõ ràng, khi thời gian tiếp xúc thay đổi ta có thể đưa logarit của thời gian ấy vào như phần đóng góp cố định gọi là offset."),
    p("For equal daily windows, a Poisson regression often starts with the logarithm of the expected count as its link. Exponentiating a coefficient then gives a ratio of expected counts at fixed values of the other inputs. A weekend ratio of one half would mean the expected count is half the weekday count at the same point in the trend.",
      "Với cửa sổ ngày bằng nhau, hồi quy Poisson thường bắt đầu bằng logarit số đếm kỳ vọng làm hàm liên kết. Lấy hàm mũ hệ số cho tỷ số số đếm kỳ vọng khi giữ đầu vào khác cố định. Tỷ số cuối tuần bằng một nửa nghĩa là số đếm kỳ vọng bằng nửa ngày trong tuần tại cùng điểm trên xu hướng."),
    p("The Poisson model assumes the conditional variance equals the conditional mean. If daily counts vary much more than that after accounting for the predictors, we call it overdispersion. A negative binomial model can allow extra variation that grows with the square of the mean, although a missing holiday effect or dependence across days needs its own investigation.",
      "Mô hình Poisson giả định phương sai có điều kiện bằng trung bình có điều kiện. Nếu số lượt từng ngày dao động nhiều hơn mức ấy sau khi xét biến giải thích, ta gọi là quá phân tán (overdispersion). Mô hình nhị thức âm có thể cho phép biến thiên thêm tăng theo bình phương trung bình, dù hiệu ứng kỳ nghỉ bị bỏ sót hay phụ thuộc giữa ngày vẫn cần điều tra riêng."),
    loi("A manager reads an odds ratio of 1.2 as an increase of twenty percentage points because the number looks like a percentage multiplier. The multiplier applies to odds, and the change in probability depends on the baseline. Show both fitted probabilities beside the ratio.",
      "Quản lý đọc tỷ số chênh 1,2 thành tăng hai mươi điểm phần trăm vì con số giống hệ số nhân phần trăm. Hệ số nhân áp dụng cho số chênh, còn mức đổi xác suất phụ thuộc mốc ban đầu. Bạn trình bày cả hai xác suất khớp cạnh tỷ số."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use daily.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + " to mark weekends and the holiday from 14 through 22 February 2026. Fit a Poisson model with a linear time trend and a weekend indicator, then add the holiday indicator.",
      "Dùng daily.csv ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + " để đánh dấu cuối tuần và kỳ nghỉ từ 14 đến 22 tháng 2 năm 2026. Bạn khớp mô hình Poisson với xu hướng tuyến tính theo thời gian và chỉ báo cuối tuần rồi thêm chỉ báo kỳ nghỉ."],
    ["Print the weekend ratio and the sum of squared Pearson residuals divided by residual degrees of freedom for each fit. Compare the result with one, the rough reference value for a well-specified Poisson model.",
      "Bạn in tỷ số cuối tuần và tổng bình phương phần dư Pearson chia số bậc tự do phần dư cho từng mô hình. So kết quả với một, mốc gần đúng cho mô hình Poisson được đặc tả tốt."],
    ["Fit a negative binomial model with an illustrative fixed dispersion parameter and compare its weekend ratio. Explain why the two unusual days and the time order deserve attention before reporting uncertainty.",
      "Khớp mô hình nhị thức âm với tham số phân tán cố định để minh hoạ rồi so tỷ số cuối tuần. Bạn giải thích vì sao hai ngày bất thường và thứ tự thời gian cần được xem trước khi báo độ bất định."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
import statsmodels.api as sm
import statsmodels.formula.api as smf

days = pd.read_csv("daily.csv", parse_dates=["day"])
days["time"] = days.index
days["weekend"] = (days.day.dt.day_of_week >= 5).astype(int)
days["holiday"] = days.day.between("2026-02-14", "2026-02-22").astype(int)
base = "bookings ~ time + weekend"
full = base + " + holiday"
for formula in (base, full):
    fit = smf.glm(formula, days, family=sm.families.Poisson()).fit()
    print(round(np.exp(fit.params["weekend"]), 3),
          round(fit.pearson_chi2 / fit.df_resid, 3))
nb = smf.glm(full, days, family=sm.families.NegativeBinomial(alpha=.01)).fit()
print("NB", round(np.exp(nb.params["weekend"]), 3))`,
`0.558 1.418
0.565 0.514
NB 0.563`, 'python'),
    p("The date column supplies the weekday number and the holiday flag, while the row index measures elapsed days in this complete ordered file. Each Pearson residual divides the observed minus fitted count by the model’s estimated standard deviation. Squaring and adding these deviations gives a diagnostic for the amount of variation left after fitting.",
      "Cột ngày cung cấp số thứ trong tuần và cờ nghỉ, còn chỉ mục dòng đo số ngày trôi qua trong tệp đầy đủ đã xếp thứ tự. Mỗi phần dư Pearson chia số đếm quan sát trừ số khớp cho độ lệch chuẩn mô hình ước lượng. Bình phương rồi cộng sai lệch cho chỉ số chẩn đoán mức biến thiên còn lại sau khi khớp."),
    h("Why the holiday changes the diagnosis",
      "Vì sao kỳ nghỉ làm đổi chẩn đoán"),
    p("The first fit leaves more variation than a simple Poisson model would suggest. Once we account for the holiday, the diagnostic drops below one, indicating less variation than that model expects. This example shows why checking the mean structure can matter more than switching to a distribution that automatically allows larger variance.",
      "Mô hình đầu để lại biến thiên lớn hơn mức mô hình Poisson đơn giản gợi ý. Khi tính đến kỳ nghỉ, chỉ số chẩn đoán xuống dưới một, cho thấy biến thiên ít hơn mức mô hình kỳ vọng. Ví dụ này cho thấy vì sao kiểm cấu trúc trung bình có thể quan trọng hơn đổi sang phân phối tự động cho phép phương sai lớn hơn."),
    p("The negative binomial fit uses a fixed illustrative value for the extra dispersion parameter, so the code has imposed a particular amount of extra variation. The weekend ratio changes little, but that agreement alone gives us no reason to prefer the second model. We would need to examine how well each model represents the daily variation and the residual patterns over time.",
      "Mô hình nhị thức âm dùng giá trị minh hoạ cố định cho tham số phân tán thêm nên mã đã áp đặt một mức biến thiên thêm cụ thể. Tỷ số cuối tuần đổi ít nhưng riêng sự tương đồng ấy chưa đủ lý do ưu tiên mô hình thứ hai. Ta cần xem mỗi mô hình biểu diễn biến thiên ngày và xu hướng phần dư theo thời gian tốt đến đâu."),
    p("The bookings on 20 May and 7 October 2026 were deliberately raised in the teaching data. An analyst who did not know that rule could check the calendar for special events and inspect the largest residuals before making a staffing decision. A ratio averaged across the whole year can hide precisely the days when the rooms need extra help.",
      "Lượt đặt ngày 20 tháng 5 và 7 tháng 10 năm 2026 được chủ động tăng trong dữ liệu học tập. Người phân tích chưa biết quy luật ấy có thể kiểm lịch sự kiện đặc biệt và xem phần dư lớn nhất trước khi quyết định xếp người. Tỷ số trung bình cả năm có thể che đúng những ngày phòng cần hỗ trợ thêm."),
  ],
  tuKiem: [
    [["What is the difference between odds and probability?","Số chênh khác xác suất thế nào?"], ["Probability compares successes with all trials. Odds compare successes with failures, so they can exceed one.","Xác suất so số thành công với mọi lượt thử. Số chênh so thành công với thất bại nên có thể vượt một."]],
    [["Why take an exponential?","Vì sao lấy hàm mũ?"], ["It reverses the logarithm used in the link. A difference on the log scale becomes a ratio on the original scale.","Nó đảo phép logarit dùng trong hàm liên kết. Hiệu trên thang log trở thành tỷ số trên thang gốc."]],
    [["What does a weekend ratio below one mean?","Tỷ số cuối tuần dưới một nghĩa là gì?"], ["The fitted weekend count is lower at the same values of the other inputs. Individual weekend days can still be unusually busy.","Số đếm khớp cuối tuần thấp hơn tại cùng giá trị đầu vào khác. Từng ngày cuối tuần vẫn có thể đông bất thường."]],
    [["Why include an offset?","Vì sao thêm offset?"], ["It accounts for different amounts of time or opportunity to observe events. The coefficient of log exposure is fixed at one in the rate model.","Nó tính đến thời gian hay cơ hội quan sát sự kiện khác nhau. Hệ số log thời gian tiếp xúc cố định bằng một trong mô hình tốc độ."]],
  ],
  phongVan: [
    [["How would you explain a logistic coefficient?","Bạn giải thích hệ số logistic thế nào?"], ["“I’d convert it to an odds ratio and then show the predicted probabilities for two realistic profiles. That gives the team a change in returning users it can picture.”","“Em sẽ đổi sang tỷ số chênh rồi trình bày xác suất dự đoán cho hai hồ sơ thực tế. Nhóm nhờ đó hình dung được thay đổi số người quay lại.”"]],
    [["What would you investigate after finding overdispersion?","Bạn điều tra gì sau khi thấy quá phân tán?"], ["“I’d check holidays, unusual events and whether neighboring days move together. Then I’d compare count models that allow extra variation and verify the assumptions behind their intervals.”","“Em sẽ kiểm kỳ nghỉ, sự kiện bất thường và xem các ngày gần nhau có cùng biến động không. Sau đó em so mô hình số đếm cho phép biến thiên thêm rồi kiểm giả định đằng sau khoảng.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-7-1-tu-duy-bayes", "7.1 — Bayesian thinking: priors, likelihoods and posteriors applied to data", "7.1 — Tư duy Bayes: prior, likelihood và posterior áp lên dữ liệu"),
  lien: [link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")],
});
