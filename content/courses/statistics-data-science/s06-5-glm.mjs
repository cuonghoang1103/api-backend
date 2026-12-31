import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team wants to compare the chance of booking again on two interfaces and the number of daily bookings on weekends. A straight line can predict a negative count or a probability above one. You’ll fit two models that respect the possible outcomes and translate their coefficients into language the team can use.",
      "Nhóm LabFlow muốn so khả năng đặt lại trên hai giao diện và số lượt đặt mỗi ngày cuối tuần. Đường thẳng có thể dự đoán số đếm âm hoặc xác suất trên một. Bạn sẽ khớp hai mô hình tôn trọng phạm vi kết quả rồi chuyển hệ số thành lời cả nhóm dùng được."],
  noiDung: [
    h("Two ways to describe a return visit",
      "Hai cách mô tả lượt quay lại"),
    p("Imagine a group of a hundred visitors in which twenty return and eighty stay away. You could say one person in five returns, or you could say that for every returning visitor there are four who stay away. The first description is a probability, while the second compares successes with failures and gives odds of one to four.",
      "Trong một trăm khách có hai mươi người quay lại, vậy cứ năm người có một người đặt lại, tức xác suất là một phần năm. Nhưng nếu chỉ so với tám mươi người không quay lại, cứ một người đặt lại thì có bốn người không đặt. Tỷ số giữa hai nhóm ấy gọi là số chênh (odds), ở đây bằng một phần tư."),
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
print("rates", fit.predict(pd.DataFrame({"new": [0, 1]})).to_numpy().round(4))
print("odds ratio", round(ratio, 3))
print("interval", np.exp(fit.conf_int().loc["new"]).to_numpy().round(3))
rng = np.random.default_rng(65)
for p in (.05, .5):
    odds = p / (1 - p) * ratio
    q = odds / (1 + odds)
    print(p, round(q, 4), rng.binomial(10000, q))`,
`rates [0.205  0.2349]
odds ratio 1.191
interval [1.054 1.346]
0.05 0.059 568
0.5 0.5436 5407`, 'python'),
    p("The <code>new</code> line marks the new screen with one and the old screen with zero. We fit a binomial model because each person has two possible outcomes, then pass a two-row table to <code>predict</code> to read the old rate first and the new rate second. The <code>new</code> coefficient is on a logarithmic scale, so exponentiating gives the odds ratio of 1.191. Doing the same to both endpoints gives a 95% interval from 1.054 to 1.346.",
      "Dòng <code>new</code> đánh dấu giao diện mới bằng một, còn giao diện cũ bằng không. Ta khớp mô hình nhị thức vì mỗi người chỉ có hai khả năng, rồi đưa bảng hai dòng vào <code>predict</code> để đọc tỷ lệ cũ trước, mới sau. Hệ số của <code>new</code> nằm trên thang logarit nên phải lấy hàm mũ để được tỷ số chênh 1,191. Đổi thang cả hai đầu khoảng theo cách ấy cho khoảng 95% từ 1,054 đến 1,346."),
    p("Start with fifty returns per hundred, giving odds of fifty divided by fifty, or one. Multiply by 1.191 and divide by one plus 1.191 to get a probability near 54.36%. The loop does this for starting rates of 5% and 50%, then draws the count of returns in 10,000 trials. The same odds ratio adds less than one percentage point at the lower baseline and more than four at the higher one. Compare the dots at 5% and 50%.",
      "Thử bắt đầu từ 50 người quay lại trên 100, tức số chênh là 50 chia 50, bằng một. Nhân với 1,191 rồi chia cho một cộng 1,191 thì xác suất mới khoảng 54,36%. Vòng lặp làm đúng việc ấy cho hai mức ban đầu 5% và 50%, rồi rút số người quay lại trong 10.000 lượt giả lập. Cùng một tỷ số chênh nhưng mức tăng ở nhóm đầu chưa tới một điểm phần trăm, còn nhóm sau tăng hơn bốn điểm. So hai chấm tại 5% và 50%."),
    hinh({
      x: [0, 100], y: [0, 5], truc: ['Baseline (%)', 'Tỷ lệ đầu (%)', 'Gain (percentage points)', 'Mức tăng (điểm phần trăm)'],
      ve: [
        { ham: x => {
          const oddsRatio = (714 / 2325) / (607 / 2354);
          return 100 * oddsRatio * x / (100 - x + oddsRatio * x) - x;
        } },
        { diem: [[5, 0.9]], chu: ['0.90', '0,90'], mau: 'cam', lech: [19, 14] },
        { diem: [[50, 4.36]], chu: ['4.36', '4,36'], mau: 'cam' },
      ],
    },
      "Illustrative probability gains at fixed odds ratio.", "Minh hoạ mức tăng xác suất khi giữ tỷ số chênh cố định."),
    p("Where does the same multiplier matter more?", "Cùng hệ số nhân tác động mạnh hơn ở đâu?"),
    h("What the model transforms",
      "Mô hình biến đổi đại lượng nào?"),
    p("A generalized linear model, or GLM, connects the expected outcome to a linear combination of predictors through a link function. For logistic regression the link is the logit, the natural logarithm of the odds. If p is the probability of returning, the odds are p divided by one minus p, and taking the logarithm gives a scale that can extend in either direction.",
      "Mô hình tuyến tính tổng quát (generalized linear model, GLM) nối kết quả kỳ vọng với tổ hợp tuyến tính của biến giải thích qua hàm liên kết (link function). Với hồi quy logistic, hàm liên kết là logit, logarit tự nhiên của số chênh. Nếu p là xác suất quay lại thì số chênh bằng p chia một trừ p, còn lấy logarit cho thang có thể mở rộng theo cả hai hướng."),
    p("A one-unit increase in an input adds its coefficient to the log odds at fixed values of the other predictors. Undoing the logarithm turns that addition into multiplication of the odds. The Machine Learning lesson on " + link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")[0] + " covers classification, where a team might use the fitted probabilities to choose which users to contact.",
      "Tăng một đơn vị đầu vào cộng hệ số của nó vào log số chênh khi giữ cố định các biến khác. Đảo phép logarit biến phép cộng ấy thành phép nhân số chênh. Bài " + link("machine-learning", "ml-7-1-logistic-regression", "Logistic regression", "Hồi quy logistic")[1] + " của khoá Machine Learning trình bày phân loại, nơi nhóm có thể dùng xác suất khớp để chọn người cần liên hệ."),
    h("When each row counts a day’s bookings",
      "Khi mỗi dòng là số lượt đặt trong ngày"),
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
print("NB", round(np.exp(nb.params["weekend"]), 3))

import warnings

for formula in (base, full):
    with warnings.catch_warnings(record=True) as notices:
        estimated = smf.negativebinomial(formula, days).fit(disp=False)
    print("alpha", round(estimated.params["alpha"], 4),
          "converged", estimated.mle_retvals["converged"])
    for notice in notices:
        print(notice.category.__name__, notice.message)`,
`0.558 1.418
0.565 0.514
NB 0.563
alpha 0.0077 converged True
alpha 0.0 converged False
ConvergenceWarning Maximum Likelihood optimization failed to converge. Check mle_retvals`, 'python'),
    p("We parse the dates so weekday numbers starting at five identify Saturday and Sunday. Since the file contains consecutive days in order, the row index measures elapsed time. After marking the holiday, we fit one Poisson model with trend and weekend alone and another that also knows about the holiday. The print statement exponentiates the weekend coefficient before calculating the dispersion diagnostic.",
      "Khi đọc tệp, ta chuyển cột ngày sang kiểu ngày tháng để nhận ra thứ Bảy và Chủ nhật qua số thứ từ 5 trở lên. Vì tệp có đủ ngày theo thứ tự, chỉ mục dòng cho biết bao nhiêu ngày đã trôi qua. Sau khi đánh dấu kỳ nghỉ, ta khớp lần lượt hai mô hình Poisson, một mô hình chỉ biết xu hướng và cuối tuần, mô hình kia biết thêm ngày nghỉ. Dòng in lấy hàm mũ hệ số cuối tuần rồi mới tính chỉ số phân tán."),
    p("Suppose the model predicts 25 bookings and we observe 30. Under Poisson the standard deviation is the square root of 25, or five bookings, so the Pearson residual is the five-booking miss divided by five, giving one. We square these residuals, add them and divide by the number of days minus the number of fitted coefficients. If the model captures the variability well, the result should be near one.",
      "Giả sử máy dự đoán 25 lượt mà thực tế có 30. Theo Poisson, độ lệch chuẩn là căn của 25, tức năm lượt, nên phần dư Pearson bằng năm lượt chênh chia cho năm, ra một. Ta bình phương từng phần dư như thế, cộng lại rồi chia cho số ngày trừ số hệ số đã khớp. Nếu mô hình mô tả đúng mức dao động, kết quả thường quanh một."),
    h("Why the holiday changes the diagnosis",
      "Vì sao kỳ nghỉ làm đổi chẩn đoán"),
    p("The first fit leaves more variation than a simple Poisson model would suggest. Once we account for the holiday, the diagnostic drops below one, indicating less variation than that model expects. This example shows why checking the mean structure can matter more than switching to a distribution that automatically allows larger variance. Compare both bars with one.",
      "Mô hình đầu để lại biến thiên lớn hơn mức mô hình Poisson đơn giản gợi ý. Khi tính đến kỳ nghỉ, chỉ số chẩn đoán xuống dưới một, cho thấy biến thiên ít hơn mức mô hình kỳ vọng. Ví dụ này cho thấy vì sao kiểm cấu trúc trung bình có thể quan trọng hơn đổi sang phân phối tự động cho phép phương sai lớn hơn. So hai cột với mốc một."),
    hinh({ x: [0, 3], y: [0, 1.8], truc: ["Break indicator", "Biến kỳ nghỉ", "Dispersion", "Chỉ số phân tán"], ve: [
      { cot: [[1, 1.418]], be: 0.6, mau: "xanh" },
      { cot: [[2, 0.514]], be: 0.6, mau: "cam" },
      { doan: [[0, 1], [3, 1]], mau: "den", net: "dut" },
      { tai: [1, 1.57], chu: ["Omitted", "Bỏ qua"], mau: "den" },
      { tai: [2, 0.68], chu: ["Included", "Đã tính"], mau: "den" }
    ] },
      "Poisson dispersion before and after modelling the break.", "Độ phân tán Poisson trước và sau khi tính kỳ nghỉ."),
    p("Which model leaves less variation than expected?", "Mô hình nào còn ít biến thiên hơn dự kiến?"),
    p("The <code>NB</code> line gives a weekend ratio of 0.563 when we fix the extra dispersion parameter <code>alpha</code> at 0.01. Letting <code>negativebinomial</code> estimate it gives about 0.0077 before accounting for holidays. With the holiday included the estimate approaches zero and the fit fails to converge. That suggests movement toward the Poisson boundary, so we should treat the estimate cautiously.",
      "Dòng <code>NB</code> cho tỷ số cuối tuần 0,563 khi ta đặt sẵn mức phân tán thêm <code>alpha</code> bằng 0,01. Nếu để máy tự tìm mức ấy bằng <code>negativebinomial</code>, mô hình chưa biết kỳ nghỉ cho khoảng 0,0077. Thêm kỳ nghỉ thì ước lượng tiến sát không và phép khớp báo chưa hội tụ, nên ta chỉ đọc đây là dấu hiệu mô hình đang tiến về biên Poisson, chưa thể coi đó là ước lượng đáng tin."),
    p("This fits the diagnostic of 0.514. Once the holiday is included, counts vary less than Poisson predicts, while the negative binomial can only add variance. Switching just because the first diagnostic was 1.418 would miss the main feature of the data, a nine-day stretch with demand far below ordinary levels.",
      "Chuyện này khớp với chỉ số 0,514 ở trên. Khi đã tính đến kỳ nghỉ, số lượt đặt dao động ít hơn mức Poisson dự kiến, trong khi nhị thức âm chỉ cho phép thêm phương sai. Nếu cứ đổi sang nhị thức âm vì thấy chỉ số ban đầu 1,418, ta sẽ bỏ qua điều quan trọng nhất là cả chín ngày nghỉ đều có nhu cầu khác hẳn ngày thường."),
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
