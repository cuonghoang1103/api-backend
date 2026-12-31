import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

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
    print(round(model.predict(pd.DataFrame({"semesters": [5]})).iloc[0], 3))`,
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
    p("The first line groups error scores by semester count and gives six means ranging from 9.59 to 3.58. Writing <code>C(semesters)</code> tells the model to treat each count as a category, use zero semesters as the baseline and create five indicators. For example, the column for five semesters is one for someone with exactly five semesters and zero otherwise. This is a dummy variable.",
      "Dòng đầu gom điểm lỗi theo số học kỳ, cho sáu trung bình từ 9,59 đến 3,58. Khi viết <code>C(semesters)</code>, ta bảo máy coi mỗi mức là một nhóm riêng, lấy nhóm chưa có học kỳ nào làm mốc rồi tạo năm cột chỉ báo. Chẳng hạn cột cho học kỳ thứ năm bằng một nếu người đó đã dùng phòng đúng năm học kỳ, còn lại bằng không. Cột như thế gọi là biến giả (dummy variable)."),
    p("Read down the coefficients and subtract 6.014 on the last row from 9.590 on the first to get 3.576 for five semesters. Without <code>C</code> the model must use the same decline for every extra semester, giving 3.513 instead. The final lines pass the same one-person pandas table to both models so we can check the arithmetic. Compare dots to the straight fit.",
      "Đọc bảng hệ số, bạn lấy 9,590 ở dòng đầu rồi trừ 6,014 ở dòng cuối, được 3,576 cho nhóm năm học kỳ. Nếu bỏ chữ <code>C</code> thì máy phải dùng cùng một mức giảm cho mỗi học kỳ thêm vào, nên dự đoán còn 3,513. Hai dòng cuối đưa cùng một bảng pandas chỉ có một người vào cả hai mô hình để mình kiểm tra phép tính ấy. So từng chấm với đường hồi quy."),
    hinh({ x: [-0.5, 5.5], y: [2, 11], truc: ["Semesters", "Học kỳ", "Error score", "Điểm lỗi"], ve: [
      { doan: [[0, 9.52], [5, 3.513]], mau: "cam" },
      { diem: [[0, 9.59], [1, 8.27], [2, 7.07], [3, 5.96], [4, 4.64], [5, 3.58]], mau: "xanh" }
    ] },
      "Six group means versus a constant slope.", "Sáu trung bình nhóm so với đường có độ dốc cố định."),
    p("Must the line hit every dot?", "Đường phải đi qua mọi chấm không?"),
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
    p("Suppose the months column alone accounts for nine tenths of the variation in semesters. Only one tenth remains to distinguish the two columns, so the coefficient variance can be ten times what it would be with no overlap. The variance inflation factor, or VIF, measures this as one divided by one minus R², where R² is the share of variation in the chosen column explained by the other predictors.",
      "Nếu chỉ biết số tháng mà đoán đúng được chín phần mười mức biến thiên của số học kỳ, ta chỉ còn một phần mười thông tin riêng để phân biệt hai cột. Khi ấy phương sai của hệ số có thể phình lên gấp mười lần so với trường hợp hai cột không trùng thông tin. Hệ số phóng đại phương sai (VIF) đo mức ấy bằng cách lấy một chia cho một trừ R², trong đó R² là phần biến thiên của cột đang xét mà các cột còn lại giải thích được."),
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
print(model.conf_int().loc["trained:risky_work"].round(3).to_numpy())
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
[-0.345  0.129]
[1.9  3.21]
-0.695
0.495
VIF 299.9`, 'python'),
    p("The asterisk includes both variables and their product. The first call to <code>t_test</code> takes the attendance coefficient for ordinary work, and the second adds the interaction for risky work, accounting for how the estimates vary together when computing the interval. The next two lines print the interaction itself and its own interval to answer the original question.",
      "Dấu sao trong công thức đưa cả hai biến và tích của chúng vào mô hình. Lần đầu <code>t_test</code> lấy riêng hệ số tham dự cho việc thường, lần sau cộng thêm hệ số tương tác cho việc rủi ro, đồng thời tính khoảng cho tổng ấy có xét cách hai ước lượng cùng dao động. Hai dòng tiếp in riêng hệ số tương tác và khoảng của chính nó để trả lời câu hỏi ban đầu."),
    p("To explore a reversal we create a hypothetical score by adding 1.5 points for every attendee, then print average experience by group. The loop compares attendance alone with a model that also knows experience and risk. Finally we add a noisy copy and retrieve the input matrix <code>exog</code>, whose columns are the intercept, semesters and the copy. Index 2 therefore selects the third column for the VIF calculation.",
      "Để thử chuyện đổi dấu, ta tạo một cột điểm giả định, cộng 1,5 điểm cho mỗi người dự rồi in số học kỳ trung bình theo nhóm. Vòng lặp so hệ số khi chỉ biết việc tham dự với khi biết thêm kinh nghiệm và rủi ro. Cuối cùng ta tạo bản sao có nhiễu, lấy bảng đầu vào <code>exog</code> gồm hệ số chặn, học kỳ và bản sao, nên chỉ số 2 chọn đúng cột thứ ba để tính VIF."),
    h("Read the sign change in the right order",
      "Đọc sự đổi dấu theo đúng thứ tự"),
    p("For ordinary work the fitted score for attendees is 0.974 points lower, compared with 1.083 points lower for risky work. The difference between those contrasts is about −0.108 points, but its own interval runs from −0.345 to 0.129 and includes zero. We have insufficient evidence that guidance works differently across the two work types, and the generating rule includes no such interaction. Check the bottom interval against zero.",
      "Với việc thường, người dự có điểm khớp thấp hơn 0,974 điểm, còn với việc rủi ro thì thấp hơn 1,083 điểm. Hiệu giữa hai mức chênh lệch vào khoảng −0,108 điểm, nhưng khoảng cho chính hiệu ấy chạy từ −0,345 đến 0,129, qua cả số không. Vậy chưa đủ bằng chứng rằng buổi hướng dẫn có tác dụng khác nhau giữa hai loại việc, và trong quy luật sinh dữ liệu cũng không có phần tương tác này. So khoảng cuối với số không."),
    hinh({ x: [-1.5, 0.5], y: [0.45, 3.55], cao: 293, truc: ["Score difference", "Chênh lệch điểm", "", ""], ve: [
      { doan: [[0, 0.45], [0, 3.35]], mau: "xam", net: "dut" },
      { doan: [[-1.109, 3], [-0.84, 3]], mau: "xanh", day: 4 },
      { doan: [[-1.109, 2.92], [-1.109, 3.08]], mau: "xanh" },
      { doan: [[-0.84, 2.92], [-0.84, 3.08]], mau: "xanh" },
      { tai: [-0.9745, 3.26], chu: ["Routine", "Việc thường"], mau: "xanh" },
      { diem: [[-0.974, 3]], mau: "xanh" },
      { doan: [[-1.288, 2], [-0.878, 2]], mau: "cam", day: 4 },
      { doan: [[-1.288, 1.92], [-1.288, 2.08]], mau: "cam" },
      { doan: [[-0.878, 1.92], [-0.878, 2.08]], mau: "cam" },
      { tai: [-1.083, 2.26], chu: ["Risky", "Rủi ro"], mau: "cam" },
      { diem: [[-1.083, 2]], mau: "cam" },
      { doan: [[-0.345, 1], [0.129, 1]], mau: "tim", day: 4 },
      { doan: [[-0.345, 0.92], [-0.345, 1.08]], mau: "tim" },
      { doan: [[0.129, 0.92], [0.129, 1.08]], mau: "tim" },
      { tai: [-0.108, 1.26], chu: ["Interaction", "Tương tác"], mau: "tim" },
      { diem: [[-0.108, 1]], mau: "tim" }
    ] },
      "Attendance differences and their difference.", "Hai chênh lệch tham dự và hiệu giữa chúng."),
    p("Which interval crosses zero?", "Khoảng nào đi qua số không?"),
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
