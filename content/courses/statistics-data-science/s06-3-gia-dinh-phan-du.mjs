import { bai, link, h, p, soDo, chay, loi } from './_chung.mjs';

export default bai({
  lead: ["The safety team has accepted the regression table, but a reviewer asks what happened to users whose predicted error scores were very low. Their scores cannot fall below zero, so a straight line may behave differently near that boundary. You’ll inspect the residuals, compare two standard errors and investigate a record that has unusual influence on the fit.",
      "Nhóm an toàn đã nhận bảng hồi quy nhưng người duyệt hỏi chuyện gì xảy ra với người có điểm lỗi dự đoán rất thấp. Điểm của họ không thể xuống dưới không nên đường thẳng có thể hoạt động khác ở sát biên. Bạn sẽ xem phần dư, so hai sai số chuẩn và điều tra một hồ sơ có ảnh hưởng khác thường lên mô hình."],
  noiDung: [
    h("Look at the misses instead of the scores",
      "Nhìn sai lệch thay vì điểm"),
    p("Imagine a tailor who uses one rule to estimate sleeve length from height. If the shortest and tallest customers always need longer sleeves than the rule predicts, the average mistake might still be zero because the middle group needs shorter sleeves. A plot of the mistakes against the predicted lengths would reveal the curve that the average hides.",
      "Bạn hình dung thợ may dùng một quy tắc để ước lượng chiều dài tay áo từ chiều cao. Nếu khách thấp nhất và cao nhất luôn cần tay dài hơn dự đoán thì sai lệch trung bình vẫn có thể bằng không vì nhóm giữa cần tay ngắn hơn. Đồ thị sai lệch theo chiều dài dự đoán sẽ lộ đường cong mà trung bình che đi."),
    p("In the training file from " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[0] + ", the residual is the recorded error score minus the fitted score. A positive residual means the model underestimated the score. We can inspect every residual and also summarize groups of people with identical predictor values, which helps when many points sit on top of each other.",
      "Trong tệp hướng dẫn ở " + link("statistics-data-science", "stats-ds-0-1-cai-dat", "Lesson 0.1", "bài 0.1")[1] + ", phần dư là điểm lỗi ghi nhận trừ điểm khớp. Phần dư dương nghĩa là mô hình ước lượng điểm thấp quá. Ta có thể xem từng phần dư lẫn tóm tắt nhóm người có cùng giá trị biến giải thích, hữu ích khi nhiều điểm chồng lên nhau."),
    soDo("A[Fit scores] --> B[Plot residuals]; B --> C[Check the assumptions]; C --> D[Investigate influential records]",
      "A[Khớp điểm] --> B[Vẽ phần dư]; B --> C[Kiểm giả định]; C --> D[Điều tra hồ sơ ảnh hưởng lớn]"),
    chay(`import pandas as pd
import statsmodels.formula.api as smf
from scipy.stats import probplot
from matplotlib.figure import Figure

data = pd.read_csv("training.csv")
fit = smf.ols("error_score ~ trained + semesters + risky_work", data).fit()
fig = Figure(figsize=(9, 4))
left, right = fig.subplots(1, 2)
left.scatter(fit.fittedvalues, fit.resid, s=6, alpha=.25)
left.axhline(0, color="black")
left.set(xlabel="Fitted", ylabel="Residual")
probplot(fit.resid, plot=right)
fig.tight_layout()
fig.savefig("residuals.png")
groups = fit.resid.groupby(fit.fittedvalues).agg(["size", "mean", "std"])
print(groups.iloc[[0, -1]].round(3))`,
`           size   mean    std
2.532493    253  0.056  1.511
11.468371   115 -0.188  1.461`, 'python'),
    p("After fitting the model we open a figure with two panels. The left panel puts fitted scores on the horizontal axis and residuals on the vertical axis, with a line at zero for an exact fit. If the fitted score is three and the recorded score is five, the dot sits two units above that line. The right panel uses <code>probplot</code> to compare ordered residuals with the corresponding positions in a normal distribution.",
      "Khớp xong mô hình, ta mở một hình có hai ô. Ô trái đặt điểm khớp trên trục ngang, phần dư trên trục dọc, rồi kẻ đường ngang ở số không để thấy chỗ mô hình đoán vừa đúng. Chẳng hạn điểm khớp là 3 mà người dùng ghi nhận 5 thì chấm nằm cao hơn đường ấy hai đơn vị. Ô phải dùng <code>probplot</code> để so phần dư đã sắp thứ tự với các mốc của phân phối chuẩn."),
    p("Open <code>residuals.png</code> and the dots form vertical bands because people with the same semesters, work type and attendance get the same fitted score. To see how many people occupy a band, <code>groups</code> collects records by fitted score and computes the count, mean and standard deviation of residuals. The last line prints the outermost bands, with 253 people at the low end and 115 at the high end.",
      "Mở <code>residuals.png</code>, bạn sẽ thấy các chấm xếp thành dải dọc vì người có cùng số học kỳ, cùng loại việc và cùng tình trạng tham dự nhận cùng điểm khớp. Để biết một dải có bao nhiêu người, dòng <code>groups</code> gom theo điểm khớp rồi tính số người, trung bình và độ lệch chuẩn phần dư. Dòng cuối chỉ in hai dải ngoài cùng, có 253 người ở đầu thấp và 115 người ở đầu cao."),
    h("Four questions for the reviewer",
      "Bốn câu hỏi cho người duyệt"),
    p("Linearity concerns the conditional mean. Our rule assumes each extra semester makes the same difference, so a curved pattern in the average residual by experience would suggest revisiting that assumption. A good overall fit can hide a problem in one subgroup, which is why it helps to inspect the residuals by risk category too.",
      "Tính tuyến tính liên quan trung bình có điều kiện. Quy tắc giả định mỗi học kỳ thêm vào tạo cùng mức chênh nên xu hướng cong trong phần dư trung bình theo kinh nghiệm gợi ý xem lại giả định. Mô hình khớp tốt chung có thể che vấn đề trong một nhóm con nên xem phần dư theo nhóm rủi ro cũng hữu ích."),
    p("Independence concerns how the errors travel together across people. If several users share a supervisor, a missed safety instruction could affect their scores at the same time. A cloud of points can look perfectly ordinary in that situation, so checking the collection process and available group identifiers matters more than inspecting a single plot.",
      "Tính độc lập liên quan cách sai số cùng biến động giữa người với nhau. Nếu vài người chung người giám sát, một chỉ dẫn an toàn bị bỏ sót có thể ảnh hưởng điểm của họ cùng lúc. Đám điểm vẫn có thể trông bình thường nên kiểm quá trình thu thập và mã nhóm sẵn có quan trọng hơn xem một đồ thị duy nhất."),
    p("Equal variance means that the spread around the conditional mean stays roughly constant across predictor values. A widening funnel suggests heteroskedasticity, meaning that some profiles have more variable errors than others. Compare the group spreads with the counts because a small group can appear unusually tight just by chance.",
      "Phương sai đều nghĩa là độ phân tán quanh trung bình có điều kiện gần như giữ nguyên qua các giá trị biến giải thích. Hình phễu mở rộng gợi ý phương sai thay đổi (heteroskedasticity), tức vài hồ sơ có sai số biến thiên nhiều hơn hồ sơ khác. Bạn so độ phân tán nhóm cùng số đếm vì nhóm nhỏ có thể trông tập trung bất thường do ngẫu nhiên."),
    p("Normality of the errors helps justify exact small-sample t and F calculations in the classical model. The residuals are only estimates of those errors, and the fitted line itself imposes constraints on them. With many independent users, approximate inference can work well despite modest deviations, but extreme observations still deserve a closer look.",
      "Tính chuẩn của sai số giúp biện minh phép tính t và F chính xác với mẫu nhỏ trong mô hình cổ điển. Phần dư chỉ là ước lượng các sai số ấy và chính đường khớp đặt ràng buộc lên chúng. Với nhiều người độc lập, suy luận xấp xỉ có thể hoạt động tốt dù lệch nhẹ, nhưng quan sát cực đoan vẫn cần xem kỹ."),
    h("Which record could move the line?",
      "Hồ sơ nào có thể dịch đường khớp?"),
    p("A customer with unusually long arms may be hard to fit, while a customer whose height lies far outside the usual range can pull the fitted line toward them. That second property is called leverage and depends on the inputs. Cook’s distance combines the size of a residual with leverage to measure how much the fitted values would change if a record were removed.",
      "Khách có tay dài bất thường có thể khó khớp, còn khách có chiều cao xa phạm vi thường gặp có thể kéo đường khớp về phía mình. Đặc tính thứ hai gọi là đòn bẩy (leverage) và phụ thuộc đầu vào. Khoảng cách Cook (Cook’s distance) kết hợp độ lớn phần dư với đòn bẩy để đo giá trị khớp sẽ đổi bao nhiêu nếu bỏ một hồ sơ."),
    p("For independent records with unequal error variances, a robust standard error called HC3 adjusts the uncertainty calculation using each residual and its leverage. A point with high leverage can make its own residual look artificially small, so HC3 increases the contribution from such points. The fitted coefficients stay the same because the adjustment changes the estimated covariance of the coefficients.",
      "Với hồ sơ độc lập có phương sai sai số không đều, sai số chuẩn vững HC3 điều chỉnh phép tính độ bất định bằng từng phần dư và đòn bẩy của nó. Điểm đòn bẩy cao có thể làm phần dư của chính nó nhỏ giả tạo nên HC3 tăng đóng góp từ các điểm ấy. Hệ số khớp giữ nguyên vì điều chỉnh thay đổi hiệp phương sai ước lượng của các hệ số."),
    p("If one visitor makes ten bookings, all ten rows may reflect that person’s habit of arriving late. HC3 still treats the rows as independent, so in projects 13.2 and 13.3 check whether bookings from one person or readings from one machine belong in a cluster. For repeated records per user, the penultimate line of the solution allows errors within a cluster to move together while still requiring independence between clusters.",
      "Nhưng nếu một người có mười lượt đặt thì mười dòng ấy có thể cùng mang thói quen đến muộn của người đó. HC3 vẫn coi các dòng độc lập, nên khi làm dự án 13.2 và 13.3 bạn cần xem có phải gom các lượt của cùng người hoặc cùng máy thành một cụm hay không. Với tệp nhiều lượt theo người, dòng áp chót trong lời giải cho phép sai số trong cùng cụm đi cùng nhau, còn giữa các cụm vẫn cần giả định độc lập."),
    h("What the two panels show together",
      "Hai ô đồ thị cho thấy gì khi xem cùng nhau?"),
    p("The normal comparison is close to a straight line through most of the plot. Near the ends there are fewer observations and a little more departure from the line. In the residual plot the lowest fitted group has a score near two and a half, so a residual below minus two and a half would require a negative observed score.",
      "Đồ thị so với chuẩn gần đường thẳng trên phần lớn phạm vi. Gần hai đầu có ít quan sát hơn và độ lệch khỏi đường thẳng tăng chút ít. Trong đồ thị phần dư, nhóm khớp thấp nhất có điểm gần hai rưỡi nên phần dư dưới âm hai rưỡi sẽ đòi hỏi điểm quan sát âm."),
    p("The two printed groups have similar spreads, even though their means differ slightly. That is a useful starting point for checking the boundary effect, and the groups in between could still behave differently. In the teaching file the score is rounded and clipped at zero, so a perfectly normal distribution of errors at every profile would be an unrealistic expectation.",
      "Hai nhóm in ra có độ phân tán tương tự dù trung bình hơi khác nhau. Đây là điểm xuất phát để kiểm hiệu ứng biên, còn nhóm ở giữa vẫn có thể hoạt động khác. Trong tệp học tập điểm được làm tròn và chặn ở không nên kỳ vọng phân phối sai số chuẩn hoàn hảo tại mọi hồ sơ là thiếu thực tế."),
    p("The reviewer might also ask whether the training effect itself changes with experience. A single attendance coefficient forces the same difference at every experience level and could leave a pattern of positive residuals for one group and negative residuals for another. Comparing the residual means separately for attendees and nonattendees within each semester would help decide what to investigate next.",
      "Người duyệt cũng có thể hỏi hiệu ứng hướng dẫn có đổi theo kinh nghiệm không. Một hệ số tham dự duy nhất ép hiệu bằng nhau ở mọi mức kinh nghiệm và có thể để lại xu hướng phần dư dương cho nhóm này còn âm cho nhóm kia. So trung bình phần dư riêng cho người dự và người vắng trong từng học kỳ sẽ giúp quyết định cần điều tra gì tiếp."),
    p("A plot can suggest a better model, but fitting every pattern you notice can also chase noise. Record the reason for changing the specification and compare the resulting attendance estimate with the original one. This gives a reviewer a way to see whether the substantive conclusion depends on the chosen shape.",
      "Đồ thị có thể gợi ý mô hình tốt hơn nhưng khớp mọi xu hướng nhìn thấy cũng có thể chạy theo nhiễu. Bạn ghi lý do đổi đặc tả rồi so ước lượng tham dự thu được với gốc. Người duyệt nhờ vậy thấy kết luận thực tế có phụ thuộc hình dạng đã chọn không."),
    loi("An analyst deletes every record with a large Cook’s distance because a cleaner plot looks more convincing. That can remove real cases that matter most to safety planning. Investigate the original records and report how the result changes with and without them.",
      "Người phân tích xoá mọi hồ sơ có khoảng cách Cook lớn vì đồ thị sạch trông thuyết phục hơn. Việc ấy có thể loại ca thật quan trọng nhất cho kế hoạch an toàn. Bạn điều tra hồ sơ gốc rồi báo kết quả đổi thế nào khi có và khi bỏ chúng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Fit the training model and compare the ordinary and HC3 standard errors for attendance. Print the coefficient in each case and predict which numbers should agree.",
      "Khớp mô hình hướng dẫn rồi so sai số chuẩn thông thường và HC3 cho tham dự. Bạn in hệ số mỗi trường hợp rồi dự đoán số nào phải khớp."],
    ["Find the row with the largest Cook’s distance and print its identifier, residual and leverage. Refit without that one user and compare the attendance coefficient with the full fit.",
      "Tìm dòng có khoảng cách Cook lớn nhất rồi in mã, phần dư và đòn bẩy. Bạn khớp lại khi bỏ đúng người ấy rồi so hệ số tham dự với mô hình đầy đủ."],
    ["Write a note for the reviewer explaining what the sensitivity check tells you and what it cannot establish about independence or omitted variables.",
      "Viết ghi chú cho người duyệt giải thích phép kiểm độ nhạy cho biết gì và chưa xác lập được gì về tính độc lập hay biến bị bỏ sót."],
  ],
  giai: [
    chay(`import pandas as pd
import statsmodels.formula.api as smf

data = pd.read_csv("training.csv")
formula = "error_score ~ trained + semesters + risky_work"
fit = smf.ols(formula, data).fit()
robust = smf.ols(formula, data).fit(cov_type="HC3")
for model in (fit, robust):
    print(round(model.params["trained"], 4), round(model.bse["trained"], 4))
influence = fit.get_influence()
distance = influence.cooks_distance[0]
i = distance.argmax()
print(int(data.iloc[i].user_id), round(distance[i], 5),
      round(fit.resid.iloc[i], 3), round(influence.hat_matrix_diag[i], 5))
reduced = smf.ols(formula, data.drop(index=data.index[i])).fit()
print(round(reduced.params["trained"], 4))
clustered = smf.ols(formula, data).fit(cov_type="cluster", cov_kwds={"groups": data.user_id})
print("cluster SE", round(clustered.bse["trained"], 4))`,
`-1.0054 0.0592
-1.0054 0.0605
1984 0.00534 -4.868 0.00198
-1.0074
cluster SE 0.0604`, 'python'),
    p("Both fits use the same formula, so the attendance coefficient stays at −1.0054 while HC3 raises its standard error from 0.0592 to 0.0605. Next <code>get_influence</code> calculates Cook’s distance for each row and <code>argmax</code> finds the largest one. Reading that position with <code>iloc</code> reveals user 1984, whose residual of −4.868 means the actual score was almost five points below the fitted one.",
      "Hai lần khớp dùng cùng công thức nên hệ số tham dự đều là −1,0054, còn sai số chuẩn tăng từ 0,0592 lên 0,0605 khi dùng HC3. Tiếp theo, <code>get_influence</code> tính khoảng cách Cook cho từng dòng, rồi <code>argmax</code> tìm vị trí lớn nhất. Ta đọc đúng hồ sơ ấy bằng <code>iloc</code> và thấy người 1984 có phần dư −4,868, tức điểm thực thấp hơn dự đoán gần năm điểm."),
    p("The same line shows leverage of 0.00198. To see how far this record pulls the coefficient, we look up the row label, drop just that record and refit. The coefficient moves to −1.0074, a shift of about 0.002 points, much smaller than the standard error. A mistake shared by a whole group could easily escape this check. The final two lines give a clustered standard error of 0.0604 here, with just one row per user. With repeated bookings the same identifier would bring all of one person’s visits into one cluster.",
      "Dòng in còn cho biết đòn bẩy của hồ sơ ấy là 0,00198. Để xem người này kéo hệ số đi bao xa, ta lấy nhãn dòng tương ứng, bỏ đúng dòng ấy rồi khớp lại. Hệ số chỉ chuyển sang −1,0074, đổi khoảng 0,002 điểm, nhỏ hơn nhiều so với sai số chuẩn. Nếu cả nhóm chung người giám sát đều bị ghi sai thì bỏ một người sẽ khó phát hiện. Hai dòng cuối tính sai số chuẩn theo cụm, được 0,0604 ở đây vì mỗi người chỉ có một dòng. Với nhiều lượt đặt của cùng người, ta vẫn dùng mã người để gom các lượt ấy vào một cụm."),
  ],
  tuKiem: [
    [["What does a positive residual mean?","Phần dư dương nghĩa là gì?"], ["The observed score exceeds the fitted score. The model underestimated that particular observation.","Điểm quan sát vượt điểm khớp. Mô hình đã ước lượng thấp quan sát ấy."]],
    [["Why look for a funnel?","Vì sao tìm hình phễu?"], ["A funnel suggests that the spread changes with the fitted level. The usual common-variance standard error may then be unreliable.","Hình phễu gợi ý độ phân tán đổi theo mức khớp. Sai số chuẩn theo phương sai chung khi ấy có thể thiếu tin cậy."]],
    [["Does HC3 change predictions?","HC3 có đổi dự đoán không?"], ["It changes the estimated uncertainty while retaining the fitted coefficients. Predictions at the same inputs therefore stay fixed.","Nó đổi độ bất định ước lượng nhưng giữ hệ số khớp. Dự đoán ở cùng đầu vào vì thế giữ nguyên."]],
    [["Can a point have high leverage and little influence?","Điểm có đòn bẩy cao nhưng ít ảnh hưởng được không?"], ["An unusual input can fall very close to the fitted line. Removing that record may then change the fit very little.","Đầu vào khác thường có thể nằm sát đường khớp. Bỏ hồ sơ ấy khi đó có thể làm mô hình đổi rất ít."]],
  ],
  phongVan: [
    [["How do you check independence?","Bạn kiểm tính độc lập thế nào?"], ["“I’d ask how records were collected and whether users share a supervisor or appear repeatedly. If they form clusters, I’d consider uncertainty estimates that account for those clusters.”","“Em sẽ hỏi hồ sơ được thu thế nào và liệu người dùng có chung người giám sát hoặc xuất hiện nhiều lần không. Nếu họ tạo cụm, em sẽ cân nhắc ước lượng độ bất định có tính đến cụm.”"]],
    [["What if a diagnostic looks bad?","Nếu chẩn đoán trông xấu thì sao?"], ["“I’d identify which assumption the pattern challenges and check the underlying records. Then I’d compare a defensible alternative with the original fit and report the difference.”","“Em sẽ xác định xu hướng ấy thách thức giả định nào rồi kiểm tra hồ sơ gốc. Sau đó em so cách làm khác có cơ sở với mô hình gốc và báo chênh lệch.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-6-4-bien-phan-loai", "6.4 — Categorical predictors, interactions and multicollinearity", "6.4 — Biến phân loại, tương tác và đa cộng tuyến"),
  lien: [link("machine-learning", "ml-6-1-linear-regression", "Linear regression", "Hồi quy tuyến tính")],
});
