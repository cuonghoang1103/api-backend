import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow team wants to know whether guidance helps equally across different kinds of work. A colleague puts a separate column for every category into a regression and gets a confusing table. You’ll choose a reference category, read a difference between differences and investigate why a coefficient can change sign when another variable appears.",
      "Nhóm LabFlow muốn biết hướng dẫn có giúp tương đương giữa các loại công việc không. Đồng nghiệp đưa một cột riêng cho mỗi nhóm vào hồi quy rồi nhận bảng khó hiểu. Bạn sẽ chọn nhóm tham chiếu, đọc hiệu giữa hai chênh lệch và tìm hiểu vì sao hệ số có thể đổi dấu khi thêm biến."],
  noiDung: [
    h("Give each comparison a starting point",
      "Cho mỗi phép so một điểm xuất phát"),
    p("Imagine a price list for three types of room. One way to explain it is to quote the ordinary room price and then give the extra amount for each of the other types. If the ordinary room costs ten units and the others cost twelve and fifteen, the two extras are two and five.",
      "Bạn hình dung bảng giá ba loại phòng. Một cách giải thích là báo giá phòng thường rồi cho phần tăng thêm của từng loại còn lại. Nếu phòng thường giá mười đơn vị còn hai loại kia giá mười hai và mười lăm thì hai phần tăng là hai và năm."),
    p("In the training file from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ", the column risky_work already gives us a simple version of that arrangement. A zero indicates ordinary work and a one indicates risky work, so a model can use the ordinary group as its starting point. We’ll first compare two models that treat experience differently to see how the starting point changes the table.",
      "Trong tệp hướng dẫn ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", cột risky_work đã cho ta bản đơn giản của cách bố trí ấy. Số không chỉ công việc thường và số một chỉ việc rủi ro nên mô hình có thể dùng nhóm thường làm điểm xuất phát. Ta sẽ so hai mô hình xử lý kinh nghiệm khác nhau để xem điểm xuất phát đổi bảng thế nào."),
    soDo("A[Choose a reference] --> B[Build indicators]; B --> C[Compare fitted profiles]; C --> D[Check overlapping predictors]",
      "A[Chọn nhóm tham chiếu] --> B[Tạo biến chỉ báo]; B --> C[So hồ sơ khớp]; C --> D[Kiểm biến giải thích trùng thông tin]"),
    chay(`import pandas as pd
import statsmodels.formula.api as smf

data = pd.read_csv("training.csv")
print(data.groupby("semesters").error_score.mean().to_numpy().round(2))
levels = smf.ols("error_score ~ C(semesters)", data).fit()
line = smf.ols("error_score ~ semesters", data).fit()
print(levels.params.round(3))
for model in (levels, line):
    print(round(model.predict({"semesters": [5]}).iloc[0], 3))`,
`[9.59 8.27 7.07 5.96 4.64 3.58]
Intercept            9.590
C(semesters)[T.1]   -1.325
C(semesters)[T.2]   -2.519
C(semesters)[T.3]   -3.631
C(semesters)[T.4]   -4.951
C(semesters)[T.5]   -6.014
dtype: float64
3.576
3.513`, 'python'),
    p("The first line of results gives the mean score for each semester count. The function C in the formula asks for categories, so the fitted model uses the observed zero-semester group as its reference and creates five indicator columns. A dummy variable is one of these indicators, taking the value one for members of its category and zero for everyone else.",
      "Dòng kết quả đầu cho trung bình điểm ở mỗi số học kỳ. Hàm C trong công thức yêu cầu dùng nhóm nên mô hình lấy nhóm không học kỳ làm tham chiếu rồi tạo năm cột chỉ báo. Biến giả (dummy variable) là một chỉ báo như vậy, nhận giá trị một cho thành viên nhóm và không cho mọi người khác."),
    p("The intercept is the average score in the reference group, and each remaining coefficient gives a difference from that average. The second model treats semesters as a number and estimates one common change for every additional semester. The two fitted values at five semesters show how much the assumption of a constant step matters at the far end.",
      "Hệ số chặn là điểm trung bình nhóm tham chiếu, mỗi hệ số còn lại cho hiệu so với trung bình ấy. Mô hình thứ hai coi học kỳ là số và ước lượng một thay đổi chung cho mỗi học kỳ thêm. Hai giá trị khớp ở năm học kỳ cho biết giả định bước đổi cố định ảnh hưởng đầu xa bao nhiêu."),
    p("If you include an intercept and one indicator for every group, the indicators always sum to one. You could add a point to the intercept and subtract one from every group coefficient without changing any fitted score. Omitting the reference indicator gives the model a unique way to express these differences.",
      "Nếu đưa hệ số chặn và một chỉ báo cho mọi nhóm thì các chỉ báo luôn cộng thành một. Bạn có thể cộng một điểm vào hệ số chặn rồi trừ một ở mọi hệ số nhóm mà không đổi điểm khớp nào. Bỏ chỉ báo nhóm tham chiếu cho mô hình một cách duy nhất để biểu diễn các hiệu ấy."),
    h("When a difference depends on the group",
      "Khi chênh lệch phụ thuộc nhóm"),
    p("Imagine that guidance reduces the average error score by one point in ordinary work and by two points in risky work. The extra reduction of one point is the difference between the two attendance contrasts. A model that adds the same attendance contribution everywhere cannot express that extra reduction.",
      "Bạn hình dung hướng dẫn giảm điểm lỗi trung bình một điểm trong việc thường và hai điểm trong việc rủi ro. Mức giảm thêm một điểm là hiệu giữa hai chênh lệch tham dự. Mô hình cộng cùng đóng góp tham dự ở mọi nơi không thể biểu diễn mức giảm thêm ấy."),
    p("An interaction lets the attendance difference depend on the work category. Multiply the two indicators and the product becomes one only for a trained person doing risky work. Its coefficient gives the extra difference for that combination after accounting for the separate contributions of attendance and risk.",
      "Tương tác (interaction) cho phép chênh lệch tham dự phụ thuộc nhóm công việc. Nhân hai chỉ báo thì tích chỉ bằng một cho người đã dự và làm việc rủi ro. Hệ số của tích cho chênh lệch thêm ở tổ hợp ấy sau khi tính phần đóng góp riêng của tham dự và rủi ro."),
    p("In the exercise the formula uses an asterisk between trained and risky_work to include both main terms and their product. For ordinary work the attendance contrast is just the trained coefficient. For risky work it is that coefficient plus the interaction, so the uncertainty of the sum depends on how the two estimates vary together.",
      "Trong bài tập công thức dùng dấu sao giữa trained và risky_work để đưa cả hai thành phần chính và tích vào. Với việc thường, chênh lệch tham dự chính là hệ số trained. Với việc rủi ro, đó là hệ số ấy cộng tương tác nên độ bất định của tổng phụ thuộc cách hai ước lượng cùng dao động."),
    h("When two columns tell the same story",
      "Khi hai cột kể cùng một chuyện"),
    p("Suppose one column records semesters and another records months of experience using exactly six months per semester. Either column can describe the same trend, and the model has no unique way to divide the credit between them. Even a slightly noisy version of the second column can make the separate coefficients unstable while leaving the fitted scores fairly steady.",
      "Giả sử một cột ghi học kỳ còn cột kia ghi tháng kinh nghiệm theo đúng sáu tháng mỗi học kỳ. Cột nào cũng mô tả cùng xu hướng và mô hình không có cách duy nhất chia phần đóng góp giữa chúng. Ngay cả phiên bản hơi nhiễu của cột thứ hai cũng có thể làm hệ số riêng thiếu ổn định dù điểm khớp vẫn khá ổn."),
    p("This overlap is called multicollinearity. The variance inflation factor, or VIF, asks how well the other predictors can reconstruct a particular predictor. It equals one divided by one minus the R² of that auxiliary regression, so a predictor that is ninety percent explained by the others has a factor of ten.",
      "Sự trùng lặp này gọi là đa cộng tuyến (multicollinearity). Hệ số phóng đại phương sai (variance inflation factor, VIF) hỏi các biến giải thích khác tái dựng một biến cụ thể tốt đến đâu. Nó bằng một chia cho một trừ R² của hồi quy phụ ấy nên biến được các biến khác giải thích chín mươi phần trăm có hệ số bằng mười."),
    loi("A reviewer sees a sign change after adding experience and immediately blames collinearity. The comparison itself has changed because the adjusted model now compares people at the same experience level. Check the group composition and the stability of the estimates before deciding what caused the reversal.",
      "Người duyệt thấy đổi dấu sau khi thêm kinh nghiệm rồi lập tức quy cho đa cộng tuyến. Chính phép so đã đổi vì mô hình điều chỉnh giờ so người cùng mức kinh nghiệm. Bạn kiểm thành phần nhóm và độ ổn định ước lượng trước khi kết luận nguyên nhân đảo dấu."),
  ],
  may: true, phut: 30,
  viec: [
    ["Fit the interaction model and calculate the two attendance differences with their confidence intervals. Compare the extra difference with the teaching rule, which assigns the same effect before rounding and clipping.",
      "Khớp mô hình tương tác rồi tính hai chênh lệch tham dự cùng khoảng tin cậy. Bạn so chênh lệch thêm với quy luật học tập vốn gán cùng hiệu ứng trước khi làm tròn và chặn."],
    ["Create a hypothetical score by adding one and a half points for every attendee. Compare the raw and adjusted attendance coefficients and explain the sign reversal using the average semesters in each group.",
      "Tạo điểm giả định bằng cách cộng một điểm rưỡi cho mỗi người tham dự. Bạn so hệ số tham dự thô và điều chỉnh rồi giải thích đảo dấu bằng số học kỳ trung bình từng nhóm."],
    ["Add a noisy copy of semesters and calculate its VIF with the original column present. Explain why this problem differs from the reversal in the previous step.",
      "Thêm bản sao có nhiễu của số học kỳ rồi tính VIF khi có cột gốc. Bạn giải thích vì sao vấn đề này khác đảo dấu ở bước trước."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
import statsmodels.formula.api as smf
from statsmodels.stats.outliers_influence import variance_inflation_factor

data = pd.read_csv("training.csv")
model = smf.ols("error_score ~ trained * risky_work + semesters", data).fit()
for contrast in ("trained", "trained + trained:risky_work"):
    test = model.t_test(contrast)
    print(test.effect.round(3), test.conf_int().round(3))
print("interaction", round(model.params["trained:risky_work"], 3))
data["score"] = data.error_score + 1.5 * data.trained
print(data.groupby("trained").semesters.mean().to_numpy().round(2))
for formula in ("score ~ trained", "score ~ trained + semesters + risky_work"):
    print(round(smf.ols(formula, data).fit().params["trained"], 3))
data["copy"] = data.semesters + np.random.default_rng(64).normal(0, .1, len(data))
x = smf.ols("score ~ semesters + copy", data).exog
print("VIF", round(variance_inflation_factor(x, 2), 1))`,
`[-0.974] [[-1.109 -0.84 ]]
[-1.083] [[-1.288 -0.878]]
interaction -0.108
[1.9  3.21]
-0.695
0.495
VIF 299.9`, 'python'),
    p("The two linear contrasts use the fitted covariance matrix to obtain intervals for the ordinary and risky groups. The hypothetical score changes the attendance contribution by the same amount in both models, leaving the background imbalance visible. The final calculation creates a separate example of overlapping information by adding random noise to a copy of experience.",
      "Hai phép so tuyến tính dùng ma trận hiệp phương sai đã khớp để lấy khoảng cho nhóm thường và rủi ro. Điểm giả định đổi đóng góp tham dự cùng mức trong cả hai mô hình, để lộ mất cân bằng nền. Phép tính cuối tạo ví dụ riêng về thông tin trùng lặp bằng cách thêm nhiễu ngẫu nhiên vào bản sao kinh nghiệm."),
    h("Read the sign change in the right order",
      "Đọc sự đổi dấu theo đúng thứ tự"),
    p("The first two intervals describe separate comparisons, and the interaction is about a tenth of a point in the negative direction. To find out how precise that extra difference is, read the interval for the interaction term itself. Comparing the two separate intervals by eye does not account for the way the fitted estimates move together.",
      "Hai khoảng đầu mô tả phép so riêng, còn tương tác khoảng một phần mười điểm theo hướng âm. Muốn biết chênh lệch thêm chính xác đến đâu, bạn đọc khoảng của chính thành phần tương tác. So hai khoảng riêng bằng mắt không tính đến cách các ước lượng khớp cùng dao động."),
    p("The next line gives a clue to the reversal in the hypothetical score. Nonattendees have fewer than two semesters on average, while attendees have more than three. Since experience is associated with much lower error scores, the experienced group can look better overall even after we add a penalty to every attendee’s score.",
      "Dòng tiếp cho manh mối về đảo dấu ở điểm giả định. Người vắng có trung bình dưới hai học kỳ còn người dự có hơn ba. Vì kinh nghiệm liên hệ với điểm lỗi thấp hơn nhiều, nhóm giàu kinh nghiệm có thể trông tốt hơn chung cuộc ngay cả sau khi ta cộng điểm phạt cho mọi người dự."),
    p("Once the model compares people with the same experience and risk, the hypothetical attendance coefficient becomes positive. We deliberately created this outcome to make the reversal visible, and the actual error score still has a negative attendance coefficient in both models. A report should label the hypothetical calculation so nobody mistakes it for an observed effect.",
      "Khi mô hình so người cùng kinh nghiệm và rủi ro, hệ số tham dự giả định trở thành dương. Ta chủ động tạo kết quả này để nhìn rõ đảo dấu, còn điểm lỗi thực vẫn có hệ số tham dự âm trong cả hai mô hình. Báo cáo cần ghi rõ phép tính giả định để tránh nhầm với hiệu ứng quan sát."),
    p("The last output gives a VIF close to three hundred for the noisy copy. In the usual equal-variance model, this factor concerns the variance of its coefficient and the corresponding standard error grows by the square root of the factor. The original comparison can change direction even without adding that duplicate column.",
      "Kết quả cuối cho VIF gần ba trăm với bản sao có nhiễu. Trong mô hình phương sai đều thông thường, hệ số này nói về phương sai của hệ số hồi quy và sai số chuẩn tương ứng tăng theo căn bậc hai của nó. Phép so ban đầu có thể đổi hướng ngay cả khi chưa thêm cột trùng."),
  ],
  tuKiem: [
    [["What does a reference category do?","Nhóm tham chiếu làm gì?"], ["It provides the baseline for the other category coefficients. Changing the baseline changes the labels of the comparisons while preserving fitted scores.","Nó làm mốc cho hệ số các nhóm khác. Đổi mốc làm đổi nhãn phép so nhưng giữ điểm khớp."]],
    [["What does an interaction coefficient measure?","Hệ số tương tác đo gì?"], ["With two binary predictors it measures the difference between two contrasts. The main terms give contrasts at the reference levels.","Với hai biến nhị phân nó đo hiệu giữa hai chênh lệch. Thành phần chính cho chênh lệch tại mức tham chiếu."]],
    [["Why can VIF be large?","Vì sao VIF có thể lớn?"], ["Other predictors can nearly reconstruct the column. Little independent variation remains to estimate its separate contribution.","Biến khác có thể tái dựng gần hết cột. Còn rất ít biến thiên riêng để ước lượng đóng góp tách biệt."]],
    [["Does a sign change prove a mistake?","Đổi dấu chứng minh có lỗi không?"], ["A new variable can change which people are compared. Inspect the conditional and unconditional comparisons before diagnosing a coding error.","Biến mới có thể đổi những người được so. Bạn kiểm phép so có và không có điều kiện trước khi kết luận lỗi mã hoá."]],
  ],
  phongVan: [
    [["How would you explain an interaction?","Bạn giải thích tương tác thế nào?"], ["“I’d show the fitted attendance difference for ordinary work and then for risky work. The interaction describes how far apart those two differences are.”","“Em sẽ trình bày chênh lệch tham dự khớp cho việc thường rồi cho việc rủi ro. Tương tác mô tả hai chênh lệch ấy cách nhau bao xa.”"]],
    [["Would you drop a predictor with a high VIF?","Bạn bỏ biến có VIF cao chứ?"], ["“I’d first check whether it duplicates a measurement or represents an important adjustment. Removing it could change the comparison I’m trying to make.”","“Em sẽ xem nó có lặp phép đo hay đại diện điều chỉnh quan trọng không. Bỏ nó có thể đổi phép so em đang muốn thực hiện.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-5-glm", "6.5 — Generalized linear models: logistic for odds ratios, Poisson for counts", "6.5 — Mô hình tuyến tính tổng quát: logistic cho tỉ số chênh, Poisson cho số đếm"),
  lien: [link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")],
});
