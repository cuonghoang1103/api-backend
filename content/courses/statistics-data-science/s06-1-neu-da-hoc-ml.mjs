import { bai, hinh, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow safety team asks for a list of users who may need help. A second request arrives from the same team asking whether a guidance session reduces errors. You can use the same training records for both conversations, but the evidence that makes a good forecast can leave the second question unresolved.",
      "Nhóm an toàn LabFlow xin danh sách người có thể cần hỗ trợ. Cũng nhóm ấy gửi yêu cầu thứ hai hỏi liệu buổi hướng dẫn có làm giảm lỗi không. Bạn có thể dùng cùng hồ sơ hướng dẫn cho cả hai cuộc trao đổi, nhưng bằng chứng giúp dự báo tốt vẫn có thể để ngỏ câu hỏi thứ hai."],
  noiDung: [
    h("The two jobs of a model",
      "Hai công việc của mô hình"),
    p("Imagine a technician who sees wet umbrellas at the door and predicts that the floor will be slippery. The umbrellas are useful clues even if taking them away would do very little to dry the floor. A person choosing where to put a warning sign and a person deciding how to prevent slips need different evidence.",
      "Bạn hình dung kỹ thuật viên thấy ô ướt ở cửa và dự đoán sàn sẽ trơn. Những chiếc ô là dấu hiệu hữu ích dù mang chúng đi cũng chẳng giúp sàn khô hơn bao nhiêu. Người chọn chỗ đặt biển cảnh báo và người quyết định cách ngăn trượt ngã cần bằng chứng khác nhau."),
    p("In training.csv from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ", users choose whether to attend guidance. A person with several semesters of experience may both be more likely to attend and make fewer mistakes. The attendance flag can therefore help predict a score even if part of its association with the outcome comes from experience.",
      "Trong training.csv của bộ dữ liệu ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", người dùng tự chọn có dự hướng dẫn không. Người có kinh nghiệm vài học kỳ có thể vừa dễ tham dự hơn vừa ít mắc lỗi hơn. Cờ tham dự vì thế có thể giúp dự đoán điểm dù một phần liên hệ với kết quả đến từ kinh nghiệm."),
    soDo("A[Choose the decision] --> B[Predict future scores]; A --> C[Explain score differences]; C --> D[Check the comparison]",
      "A[Chọn quyết định] --> B[Dự đoán điểm tương lai]; A --> C[Giải thích chênh lệch điểm]; C --> D[Kiểm tra phép so]"),
    h("A simple prediction exercise",
      "Một lần thử dự đoán"),
    p("To predict a numerical score we can fit a regression, a rule that describes how the expected score changes with the inputs. Here we use a straight-line rule with an additive contribution from each input. We will deliberately compare a model that knows only about attendance with one that also knows experience and whether the work is risky.",
      "Để dự đoán điểm dạng số ta có thể khớp hồi quy, quy tắc mô tả điểm kỳ vọng thay đổi thế nào theo đầu vào. Ở đây ta dùng quy tắc tuyến tính với phần đóng góp cộng thêm từ từng đầu vào. Ta chủ động so mô hình chỉ biết việc tham dự với mô hình còn biết kinh nghiệm và công việc có rủi ro không."),
    p("The Machine Learning lesson on " + link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")[0] + " goes deeper into prediction. Suppose your first prediction misses by one point and the second by three. Squaring gives one and nine, averaging gives five and taking the square root brings us back to about 2.24 points. That is root mean squared error, or RMSE, which gives a three-point miss much more weight than a one-point miss. Compare contributions from errors of one and three.",
      "Bài " + link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")[1] + " của khoá Machine Learning đi sâu vào cách đánh giá dự đoán. Ở đây, giả sử bạn dự đoán sai một điểm cho người đầu và ba điểm cho người thứ hai. Bình phương hai sai số được một và chín, lấy trung bình được năm rồi lấy căn để trở về đơn vị điểm, khoảng 2,24. Đó là RMSE, cách đo khiến lần đoán trượt ba điểm có sức nặng hơn hẳn lần trượt một điểm. So phần đóng góp của sai số một và ba."),
    hinh({ x: [0, 2], y: [0, 11.52], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Squared error (points²)", "Bình phương sai số (điểm²)"], ve: [
      { cot: [[0.5, 1]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 1.81], chu: "1", mau: "den" },
      { tai: [0.5, 10.89], chu: ["1 point", "1 điểm"], mau: "den" },
      { cot: [[1.5, 9]], be: 0.56, mau: "cam" },
      { tai: [1.5, 9.81], chu: "9", mau: "den" },
      { tai: [1.5, 10.89], chu: ["3 points", "3 điểm"], mau: "den" }
    ] },
      "Illustration of squaring before averaging.", "Minh hoạ bình phương trước khi lấy trung bình."),
    p("Which error supplies nine tenths of the sum?", "Sai số nào góp chín phần mười tổng?"),
    chay(`import pandas as pd
from sklearn.linear_model import LinearRegression
from sklearn.metrics import root_mean_squared_error

data = pd.read_csv("training.csv")
test = data.user_id % 5 == 0
for columns in (["trained"], ["trained", "semesters", "risky_work"]):
    x = data[columns]
    y = data.error_score
    model = LinearRegression().fit(x[~test], y[~test])
    predictions = model.predict(x[test])
    print(len(columns), round(root_mean_squared_error(y[test], predictions), 3),
          round(model.coef_[0], 3))`,
`1 2.568 -2.188
3 1.463 -0.999`, 'python'),
    p("After reading the file we hold out users whose identifiers are divisible by five, giving both models the same exam. The loop takes first one and then three columns as inputs <code>x</code>, with the error score as the target <code>y</code>. The <code>fit</code> line learns only from users outside the test group, then <code>predict</code> uses the held-out inputs. The print statement gives the number of columns, test RMSE and the coefficient of the first column, attendance.",
      "Sau khi đọc tệp, ta giữ riêng những người có mã chia hết cho năm để cả hai mô hình cùng thi trên một đề. Vòng lặp lấy lần lượt một rồi ba cột làm đầu vào <code>x</code>, còn <code>y</code> là điểm lỗi cần đoán. Dòng <code>fit</code> chỉ học từ những người ngoài nhóm kiểm tra, rồi <code>predict</code> mới dùng đầu vào của nhóm giữ riêng. Dòng in cho biết số cột, RMSE trên nhóm ấy và hệ số của cột đầu tiên, tức việc tham dự."),
    p("With attendance alone the model misses by 2.568 points on this scale. Adding experience and risk brings the error down to 1.463 and moves the attendance coefficient from −2.188 to −0.999. Why did both numbers change? With only one clue to go on, the model folded differences between beginners and experienced users into the contrast between attendees and nonattendees. Compare errors on the same people.",
      "Chỉ biết ai dự hướng dẫn thì mô hình sai tới 2,568 điểm theo thước đo này. Thêm kinh nghiệm và mức rủi ro, sai số giảm còn 1,463 điểm, còn hệ số tham dự từ −2,188 về −0,999. Tại sao hai con số cùng đổi? Trước kia chỉ có một cột để đoán, nên sự khác nhau giữa người mới và người nhiều kinh nghiệm cũng bị gộp vào chênh lệch giữa người dự và người vắng. So sai số trên cùng nhóm người."),
    hinh({ x: [0, 2], y: [0, 3.28704], soTruc: false, luoi: false, cao: 218, truc: ["", "", "Test RMSE (points)", "RMSE kiểm tra (điểm)"], ve: [
      { cot: [[0.5, 2.568]], be: 0.56, mau: "xanh" },
      { tai: [0.5, 2.79912], chu: ["2.568", "2,568"], mau: "den" },
      { tai: [0.5, 3.10728], chu: ["1 input", "1 đầu vào"], mau: "den" },
      { cot: [[1.5, 1.463]], be: 0.56, mau: "cam" },
      { tai: [1.5, 1.69412], chu: ["1.463", "1,463"], mau: "den" },
      { tai: [1.5, 3.10728], chu: ["3 inputs", "3 đầu vào"], mau: "den" }
    ] },
      "Prediction error on held-out records.", "Sai số dự đoán trên hồ sơ giữ riêng."),
    p("Does a shorter bar explain why people attend?", "Cột thấp hơn có giải thích được vì sao người ta đi học không?"),
    h("What would count as an explanation?",
      "Thế nào là một lời giải thích?"),
    p("The comparison in the richer model asks how much the mean error score differs between people with the same semesters and risk category but different attendance. This is a conditional association, meaning the comparison is made at fixed values of the recorded variables. It would take further assumptions to identify the change that would follow from sending a particular person to the session.",
      "Phép so trong mô hình nhiều thông tin hỏi điểm lỗi trung bình khác bao nhiêu giữa người có cùng số học kỳ và mức rủi ro nhưng khác việc tham dự. Đây là liên hệ có điều kiện (conditional association), nghĩa là so tại giá trị cố định của các biến đã ghi. Muốn xác định thay đổi khi đưa một người cụ thể đi dự buổi hướng dẫn cần thêm giả định."),
    p("Suppose careful users both attend more often and follow safety procedures more closely. Without a measure of that habit, even a very precise comparison at fixed experience could credit guidance for some of the benefit of carefulness. In the teaching data we know the rule that generated the scores, so we can check how well the adjustment recovers the intended effect.",
      "Giả sử người cẩn thận vừa hay dự hơn vừa tuân thủ quy trình an toàn sát hơn. Khi thiếu thước đo thói quen ấy, ngay cả phép so rất chính xác ở cùng kinh nghiệm cũng có thể quy một phần lợi ích của sự cẩn thận cho hướng dẫn. Trong dữ liệu học tập ta biết quy luật sinh điểm nên có thể kiểm tra phép điều chỉnh khôi phục hiệu ứng dự kiến tốt đến đâu."),
    p("In his 2001 paper <em>Statistical Modeling: The Two Cultures</em>, Leo Breiman described a tension between modeling a data-generating process and using an algorithm that predicts well. The LabFlow tickets illustrate why the choice of question matters even with the same straight-line model. A predictive check can expose a model that generalizes poorly, while a study of the assignment process can expose a comparison that mixes different kinds of users.",
      "Trong bài <em>Statistical Modeling: The Two Cultures</em> năm 2001, Leo Breiman mô tả sự khác biệt giữa mô hình hoá quá trình sinh dữ liệu và dùng thuật toán dự đoán tốt. Hai yêu cầu LabFlow minh hoạ vì sao chọn câu hỏi quan trọng ngay cả khi dùng cùng mô hình tuyến tính. Kiểm tra dự đoán có thể lộ mô hình khó áp dụng cho dữ liệu mới, còn tìm hiểu cách phân nhóm có thể lộ phép so trộn nhiều kiểu người."),
    p("For further reading, look up Galit Shmueli’s 2010 article <em>To Explain or to Predict?</em> The title and year have been checked here, so consult the original before quoting details. A question to bring to the reading is whether a column that helps predict scores can also explain what would happen if LabFlow changed the way it invited people to attend.",
      "Nếu muốn đọc tiếp, bạn có thể mở bài <em>To Explain or to Predict?</em> của Galit Shmueli năm 2010. Mình mới đối chiếu tên bài và năm công bố, nên khi cần trích dẫn chi tiết bạn hãy xem bản gốc. Với hai yêu cầu của LabFlow, câu hỏi để mang theo khi đọc là liệu một cột giúp đoán đúng điểm có giúp giải thích điều gì xảy ra nếu ta thay đổi cách mời người dự hay không."),
    loi("The team picks whichever model has the lowest prediction error and calls its attendance coefficient a treatment effect. A variable can improve forecasts by capturing differences that existed before the session. Check the timing and the reasons people attend before making a causal claim.",
      "Nhóm chọn mô hình có sai số dự đoán thấp nhất rồi gọi hệ số tham dự là tác động điều trị. Một biến có thể cải thiện dự báo nhờ nắm bắt khác biệt có từ trước buổi hướng dẫn. Bạn kiểm thời điểm và lý do tham dự trước khi phát biểu nhân quả."),
  ],
  may: true, phut: 30,
  viec: [
    ["Use the full training file to estimate the attendance difference with and without adjustment. Before fitting, write down why you expect the experience variable to change the comparison.",
      "Dùng toàn bộ tệp hướng dẫn để ước lượng chênh lệch tham dự có và chưa điều chỉnh. Trước khi khớp bạn ghi vì sao kỳ vọng biến kinh nghiệm làm đổi phép so."],
    ["Resample users with replacement three hundred times and refit the adjusted model. Print the spread of the resulting coefficients as a bootstrap standard error and the middle ninety-five percent of the estimates as an approximate confidence interval.",
      "Rút lại người dùng có hoàn lại ba trăm lần rồi khớp lại mô hình điều chỉnh. Bạn in độ phân tán hệ số làm sai số chuẩn bootstrap và phần chín mươi lăm phần trăm ở giữa làm khoảng tin cậy xấp xỉ."],
    ["Compare the result with the generating rule of one point fewer for trained users before rounding and clipping at zero. Write one sentence for the safety team about precision and another about what the design allows you to claim.",
      "So kết quả với quy luật sinh giảm một điểm cho người dự trước khi làm tròn và chặn tại không. Bạn viết một câu cho nhóm an toàn về độ chính xác và câu khác về điều thiết kế cho phép phát biểu."],
  ],
  giai: [
    chay(`import numpy as np
import pandas as pd
import statsmodels.formula.api as smf

data = pd.read_csv("training.csv")
formula = "error_score ~ trained + semesters + risky_work"
for spec in ("error_score ~ trained", formula):
    print(round(smf.ols(spec, data).fit().params["trained"], 3))
rng = np.random.default_rng(61)
estimates = []
for _ in range(300):
    sample = data.sample(frac=1, replace=True, random_state=rng)
    estimates.append(smf.ols(formula, sample).fit().params["trained"])
print("SE", round(np.std(estimates, ddof=1), 3))
print("interval", np.percentile(estimates, [2.5, 97.5]).round(3))`,
`-2.195
-1.005
SE 0.058
interval [-1.117 -0.888]`, 'python'),
    p("Both formulas put the error score to the left of the tilde, but the second adds semesters and risky work on the right. After printing the coefficients we initialize the generator just once with seed 61. Each call to <code>sample</code> takes fresh random numbers from that same generator to draw a full set of records with replacement. Resetting seed 61 inside the loop would repeat one sample 300 times and make the coefficient look perfectly stable.",
      "Hai công thức cùng đặt điểm lỗi bên trái dấu ngã, nhưng công thức thứ hai thêm số học kỳ và công việc rủi ro vào bên phải. Sau khi in hai hệ số, ta khởi động bộ sinh với hạt giống 61 đúng một lần. Mỗi lần gọi <code>sample</code>, cùng bộ sinh ấy cấp tiếp một dãy số ngẫu nhiên mới để rút lại đủ số hồ sơ, có hoàn lại. Nếu đặt lại hạt giống 61 ngay trong vòng lặp, bạn sẽ rút đúng một mẫu 300 lần và tưởng hệ số chẳng bao giờ dao động."),
    p("Each refit contributes just the attendance coefficient. The <code>SE</code> line measures the standard deviation of those 300 estimates, and the last line trims 2.5% from each tail to give a range from −1.117 to −0.888 points. Drawing whole records keeps each person’s experience, risk and score together, a connection we would lose by resampling columns separately.",
      "Mỗi lần khớp lại ta chỉ giữ hệ số tham dự. Dòng <code>SE</code> đo độ lệch chuẩn của 300 hệ số ấy, còn dòng cuối cắt 2,5% mỗi đầu để có khoảng từ −1,117 đến −0,888 điểm. Cách rút cả hồ sơ giữ số học kỳ, mức rủi ro và điểm lỗi của cùng một người đi với nhau, điều rất dễ làm sai nếu rút riêng từng cột."),
    h("What the two reports would say",
      "Hai báo cáo sẽ viết gì?"),
    p("For the scheduling team, the model with three inputs misses by about one and a half points on the root mean squared scale in the held-out group. That is an average measure of error, and a particular user can still have a much larger miss. Before using the predictions to offer support, the team should examine whether people doing risky work are systematically underestimated.",
      "Với nhóm xếp lịch, mô hình ba đầu vào sai khoảng một điểm rưỡi theo thang RMSE trong nhóm giữ riêng. Đó là thước đo sai số trung bình, còn một người cụ thể vẫn có thể bị dự đoán lệch nhiều hơn. Trước khi dùng dự đoán để đề nghị hỗ trợ, nhóm cần xem người làm việc rủi ro có bị dự đoán thấp một cách hệ thống không."),
    p("For the safety team, the raw difference is roughly two points and the adjusted difference is close to one. The bootstrap interval is fairly tight around the latter estimate, and the known generating rule provides a useful check in this exercise. In an actual observational study we would have to defend the choice of adjustment variables without access to that rule.",
      "Với nhóm an toàn, chênh lệch thô khoảng hai điểm còn chênh lệch điều chỉnh gần một điểm. Khoảng bootstrap khá hẹp quanh ước lượng sau và quy luật sinh đã biết là mốc kiểm tra hữu ích trong bài. Trong nghiên cứu quan sát thật ta phải giải thích lựa chọn biến điều chỉnh mà không có quy luật ấy trong tay."),
    p("The two reports use slightly different coefficients because the prediction exercise fits only the training portion, while the explanatory exercise uses the full sample. That is a useful detail to record when a reviewer compares the outputs. A change of a few thousandths of a point here is small compared with the sampling variation we estimated by resampling users.",
      "Hai báo cáo dùng hệ số hơi khác vì bài dự đoán chỉ khớp phần huấn luyện còn bài giải thích dùng toàn bộ mẫu. Đây là chi tiết cần ghi khi người duyệt đối chiếu kết quả. Mức đổi vài phần nghìn điểm ở đây nhỏ so với biến thiên lấy mẫu ước lượng bằng cách rút lại người dùng."),
  ],
  tuKiem: [
    [["Why keep a test group for prediction?","Vì sao giữ nhóm kiểm tra để dự đoán?"], ["It lets us evaluate predictions on people the fitting procedure did not see. Training errors can look optimistic because the model was chosen using those records.","Nhờ đó ta đánh giá dự đoán trên người quy trình khớp chưa thấy. Sai số huấn luyện có thể lạc quan vì mô hình được chọn bằng chính hồ sơ ấy."]],
    [["What does a negative coefficient describe?","Hệ số âm mô tả gì?"], ["It describes a lower fitted mean for attendance one than for attendance zero at fixed inputs. Its magnitude is measured in error-score points.","Nó mô tả trung bình khớp thấp hơn khi tham dự bằng một so với bằng không khi giữ các đầu vào khác cố định. Độ lớn tính bằng điểm lỗi."]],
    [["Can a narrow interval settle causation?","Khoảng hẹp có xác lập nhân quả không?"], ["It can show precision under a model and sampling design. Unmeasured differences between the groups can still bias the comparison.","Nó có thể cho thấy độ chính xác dưới mô hình và cách lấy mẫu. Khác biệt chưa đo giữa nhóm vẫn có thể làm lệch phép so."]],
    [["When is a predictor available too late?","Khi nào biến dự đoán xuất hiện quá muộn?"], ["A score recorded after the session cannot guide a decision made before it. Check that every input is available at the intended prediction time.","Điểm ghi sau buổi hướng dẫn không thể dẫn dắt quyết định trước buổi ấy. Bạn kiểm tra mỗi đầu vào có sẵn lúc cần dự đoán."]],
  ],
  phongVan: [
    [["How would you handle both requests?","Bạn xử lý cả hai yêu cầu thế nào?"], ["“I’d validate the forecast on users whose scores were held out. For the guidance question I’d examine who signed up and whether we could compare similar users or randomize an invitation.”","“Em sẽ kiểm dự báo trên người có điểm giữ riêng. Với câu hỏi hướng dẫn em sẽ xem ai đăng ký và liệu có thể so người tương tự hay chia lời mời ngẫu nhiên không.”"]],
    [["Why might a useful predictor have a misleading coefficient?","Vì sao biến dự đoán hữu ích có hệ số dễ gây hiểu nhầm?"], ["“It can stand in for another factor that the model never sees. Attendance might capture experience, so I’d check how the coefficient changes when experience enters the comparison.”","“Nó có thể đại diện cho yếu tố mô hình chưa thấy. Tham dự có thể phản ánh kinh nghiệm nên em sẽ kiểm hệ số đổi thế nào khi đưa kinh nghiệm vào phép so.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-2-ols-statsmodels", "6.2 — Reading an OLS summary table in statsmodels", "6.2 — Đọc bảng tóm tắt OLS trong statsmodels"),
  lien: [link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")],
});
