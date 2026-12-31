import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["A third group has just joined the session. The coordinator wants the probability of needing a second room, and yesterday’s cable forecast can easily return a number above 1. This time we’ll turn a yes-or-no decision into a probability, derive the update for each coefficient and draw the boundary between the two choices.", "Một buổi học vừa có thêm nhóm thứ ba. Người trực muốn biết khả năng phải mở thêm phòng, còn đường dự báo số bộ dây ở bài trước lại có thể trả về số lớn hơn 1. Ta sẽ đổi câu hỏi thành có hay không, tự suy ra hướng sửa từng hệ số rồi vẽ đường chia đôi hai quyết định."],
  noiDung: [
    h("From a bet to a probability",
      "Từ lời cược tới xác suất"),
    p("Imagine four sessions with identical group counts and durations. Three needed an extra room. A bet based on those frequencies would give three chances in favor for every one against. That ratio is called the odds. The probability is 3 out of four because its denominator includes both outcomes.",
      "Giả sử có 4 buổi giống nhau về số nhóm và thời lượng, trong đó ba buổi cần phòng phụ. Nếu cược theo tần suất ấy thì cứ ba lần có lại có một lần không mở. Tỉ số 3 trên 1 gọi là odds, còn xác suất có là 3 trên 4 vì mẫu số đếm cả hai kết quả."),
    p("A line can produce negative scores, so how do we use it for positive odds? The natural logarithm maps even odds to 0 and odds of 3 to ln 3, about 1.099. To reverse the process, exponentiate the score to recover the odds and divide them by their sum with 1.",
      "Đường thẳng có thể cho điểm âm, vậy làm sao dùng nó để biểu diễn tỉ số cược dương? Ta lấy log tự nhiên của odds để mức cược ngang nhau cho điểm 0, còn odds bằng 3 cho điểm ln 3, khoảng 1,099. Khi đã có điểm, lấy mũ sẽ trả lại odds, rồi chia odds cho tổng của nó với 1 sẽ ra xác suất."),
    p("Call the raw score z, also known as the logit, and let p stand for the probability of opening another room. The sigmoid p = 1/(1 + exp(−z)) divides 1 by 1 plus the exponential of the negated score. Start at the central dot and compare the ends, where the same horizontal step changes the probability much less.",
      "Gọi z là điểm thô, hay logit, và p là xác suất cần thêm phòng. Hàm sigmoid p = 1/(1 + exp(−z)) đọc là lấy 1 chia cho 1 cộng hàm mũ của điểm đổi dấu. Nhìn chấm giữa rồi so hai đầu, nơi cùng một bước ngang làm xác suất đổi ít hơn."),
    hinh({x:[-5,5],y:[0,1.1],truc:["Score","Điểm","Probability","Xác suất"],ve:[{ham:z=>1/(1+Math.exp(-z))},{diem:[[-Math.log(3),.25],[0,.5],[Math.log(3),.75]],mau:"cam"}]},
      "Odds of 1/3, 1 and 3.",
      "3 mức cược 1/3, 1 và 3."),
    p("Moving from negative ln 3 to positive ln 3 raises the probability from 1/4 to 3/4. What if we’re that confident and the second room stays empty? To improve the model we need a score that penalizes confident mistakes more heavily than hesitant ones.",
      "Nếu đổi điểm từ âm ln 3 sang ln 3 thì xác suất tăng từ 1/4 lên 3/4. Điều gì xảy ra khi ta tự tin như vậy mà phòng phụ lại để trống? Muốn sửa mô hình, ta cần một thước đo biết phạt lần đoán sai chắc nịch nặng hơn lần đoán còn phân vân."),
    h("The derivative on a single booking slip",
      "Đọc đạo hàm từ một phiếu đặt phòng"),
    p("On a completed LabFlow slip the coordinator enters 1 if an extra room opened and 0 otherwise. A forecast of 0.75 gives the correct outcome probability 0.75 if the room opened, but only 0.25 if it stayed empty. Taking the negative natural log of that probability gives penalties of about 0.288 and 1.386 respectively.",
      "Trên phiếu đã chốt, người trực LabFlow ghi 1 nếu có mở thêm phòng, ghi 0 nếu không mở. Với dự báo 0,75, máy dành 0,75 cho đáp án đúng nếu phòng mở, nhưng chỉ dành 0,25 nếu phòng trống. Lấy log tự nhiên của phần dành cho đáp án đúng rồi đổi dấu, ta được mức phạt khoảng 0,288 và 1,386 tương ứng."),
    p("Let y denote the recorded outcome. Binary cross-entropy, also called log loss, is ℓ = −y ln p − (1−y) ln(1−p). The first term switches on when y is 1. The second switches on when 1 minus y is 1, so a single expression handles both kinds of booking.",
      "Gọi nhãn thật là y, ta viết cross-entropy nhị phân hay log loss ℓ = −y ln p − (1−y) ln(1−p). Khi y = 1, chỉ phần −ln p còn lại. Nếu y = 0, hệ số 1−y bằng 1 nên ta chỉ tính −ln(1−p). Nhờ thế một dòng xử lý được cả hai loại phiếu."),
    p("At 3/4 we’d like to raise the score a little if the room opened and lower it more sharply if it stayed closed. To measure that pull, work back from loss to probability and then from probability to score. The derivative at each stop tells us how quickly its output changes for a small movement in its input.",
      "Ở mức 3/4, nếu phòng mở thì ta muốn đẩy điểm lên một chút, còn nếu phòng đóng thì muốn kéo xuống mạnh hơn. Để đo mức ấy, ta đi từ loss về xác suất rồi từ xác suất về điểm. Đạo hàm ở mỗi chặng cho biết đầu ra đổi nhanh thế nào khi đầu vào nhích nhẹ."),
    p("For a room that opened, the slope with respect to p is −1/p, negative 1 divided by the probability of opening. For a room that stayed shut it’s 1/(1−p), 1 divided by the probability of staying shut. At our chosen probability those slopes are minus 4/3 and 4.",
      "Với phiếu có mở, độ dốc theo p là −1/p, tức −1 chia cho xác suất có. Với phiếu không mở, độ dốc là 1/(1−p), tức 1 chia cho xác suất phòng vẫn đóng. Ở mức 3/4, hai số này là −4/3 và 4."),
    p("What if we adjust the score z instead of changing the probability directly? At 0.75, a tiny change in z moves p at a rate of 0.75 × 0.25 = 3/16. This is the sigmoid derivative dp/dz = p(1−p), the rate of change of p with z, equal to the opening probability times the probability of staying closed. To check it, differentiate the reciprocal at the start of the lesson. The numerator is exp(−z) and the denominator is the square of 1 + exp(−z). Split the result into 2 fractions with the original denominator to get p and 1−p.",
      "Còn nếu ta sửa điểm z thay vì sửa trực tiếp xác suất thì sao? Ở mức 0,75, mỗi bước rất nhỏ của z làm p đổi với tốc độ 0,75 × 0,25 = 3/16. Đó là đạo hàm sigmoid dp/dz = p(1−p), đọc là tốc độ đổi của p theo z bằng xác suất mở phòng nhân xác suất phòng vẫn đóng. Muốn tự kiểm, lấy đạo hàm của phân số ở đầu bài, bạn sẽ thấy tử số là exp(−z) và mẫu là bình phương của 1 + exp(−z). Tách thành 2 phân số cùng mẫu ban đầu thì được p và 1−p."),
    p("Multiply the slopes along the path and an opening gives minus 1/4 while a closure gives 3/4. Both results fit dℓ/dz = p − y, prediction minus label. If a coefficient w multiplies a group count x of 3, a small change in w has triple the effect on z. Thus dℓ/dw = (p−y)x, the signed probability error times the feature, gives minus 0.75 or positive 2.25.",
      "Nhân độ dốc từng chặng, phiếu mở cho −1/4, phiếu đóng cho 3/4. Cả hai đều là dℓ/dz = p − y, dự báo trừ nhãn thật. Nếu x là số nhóm và bằng 3 thì tăng w một chút làm z đổi gấp 3, nên dℓ/dw = (p−y)x, lần lượt là −0,75 và 2,25."),
    h("Two features and a dividing line",
      "Hai đặc trưng, một đường chia"),
    p("We’ll build four kinds of session with four bookings each. One group for 1 hour needs a spare room once. Two groups for 2 hours need one 3 times. The other two combinations split evenly. Give one point each for groups and hours and subtract 3 baseline points. Both middle cases land exactly at even odds.",
      "Ta dựng 4 kiểu buổi học, mỗi kiểu có 4 phiếu. Một nhóm trong 1 giờ cần thêm phòng một lần, hai nhóm trong 2 giờ cần ba lần, còn hai kiểu giữa cứ hai lần mở và hai lần đóng. Thử cho số nhóm và số giờ mỗi bên 1 điểm, trừ 3 điểm nền thì hai kiểu giữa vừa chạm mức 0,5."),
    p("Let g count groups, t count hours and b represent the baseline. The score z = b + ug + vt adds the baseline to the two contributions weighted by u and v. Logistic regression estimates these three numbers from labels. We choose to open the room at probabilities of at least 0.5. Follow the diagonal through the two evenly split cases.",
      "Đặt g là số nhóm, t là số giờ, b là điểm nền, còn u và v là hai hệ số. Điểm z = b + ug + vt cộng mức nền với 2 đóng góp. Hồi quy logistic học ba số ấy từ nhãn, rồi ta chọn quy tắc mở phòng khi p từ 0,5 trở lên. Nhìn đường chéo nối hai kiểu buổi có xác suất bằng 0,5."),
    hinh({x:[0,3],y:[0,3],truc:["Groups","Số nhóm","Hours","Số giờ"],ve:[{vung:[[0,3],[3,3],[3,0]],mau:"la"},{doan:[[0,3],[3,0]],mau:"xanh"},{diem:[[1,1]],mau:"cam",chu:"¼"},{diem:[[2,2]],mau:"la",chu:"¾"},{diem:[[1,2],[2,1]],mau:"tim"}]},
      "The boundary runs through combinations that sum to 3.",
      "Biên quyết định tại tổng bằng 3."),
    p("Both middle cases contain openings and closures, so no line can classify every slip correctly. We can check our implementation against the observed frequencies for each group of bookings before asking whether a library agrees.",
      "Cả hai kiểu giữa có phiếu mở lẫn phiếu đóng, nên một đường không thể phân loại đúng hết. Ta có thể kiểm bản tự viết bằng cách so xác suất với tần suất từng kiểu, rồi mới hỏi thư viện có tìm được cùng kết quả không."),
    chay(`import numpy as np
import matplotlib.pyplot as plt
from sklearn.linear_model import LogisticRegression

pairs = np.array([[1, 1], [1, 2], [2, 1], [2, 2]])
X = np.repeat(np.column_stack([np.ones(4), pairs]), 4, axis=0)
y = np.array([1, 0, 0, 0, 1, 1, 0, 0, 1, 1, 0, 0, 1, 1, 1, 0])
w = np.zeros(3)
for _ in range(12000):
    z = X @ w
    p = np.exp(-np.logaddexp(0, -z))
    w -= 0.3 * (X.T @ (p - y)) / len(y)
ref = LogisticRegression(alpha=0, fit_intercept=False, tol=1e-10).fit(X, y)
print(w.round(5), ref.coef_.round(5))
print((1 / (1 + np.exp(-X[::4] @ w))).round(4))
for hours in range(3, -1, -1):
    scores = w[0] + w[1]*np.arange(4) + w[2]*hours
    print(hours, " ".join("=" if abs(a) < 1e-6 else "+" if a > 0 else "." for a in scores))
print("  0 1 2 3")
g = np.array([0., 3.])
plt.plot(g, -(w[0] + g*w[1])/w[2])
plt.scatter(*pairs.T, c=[1, 2, 2, 3])
plt.xlabel("groups")
plt.ylabel("hours")
plt.savefig("boundary.png")`,
      `[-3.29584  1.09861  1.09861] [[-3.29584  1.09861  1.09861]]
[0.25 0.5  0.5  0.75]
3 = + + +
2 . = + +
1 . . = +
0 . . . =
  0 1 2 3`, "python"),
    p("The pairs table lists group counts and durations. Repeat copies each row 4 times after we add a column of ones for the baseline. The labels in y follow the same order. Starting with three weights set to 0, the loop computes z and uses logaddexp to evaluate the log of 1 plus exp(−z) without overflow. Negating and exponentiating gives p, so the last line collects errors by column, averages them and subtracts 0.3 times each slope.",
      "Bảng pairs liệt kê số nhóm và số giờ, còn repeat chép mỗi hàng 4 lần sau khi thêm cột 1 để tính điểm nền. Dãy y ghi kết quả của từng phiếu theo đúng thứ tự đó. Từ ba hệ số ban đầu bằng 0, vòng lặp tính điểm z rồi dùng logaddexp để lấy log của 1 cộng mũ của −z mà tránh tràn. Đổi dấu và lấy mũ lần nữa cho ta p, nên dòng cuối của vòng lặp chỉ còn việc gom sai số theo từng cột, lấy trung bình và trừ đi 0,3 lần độ dốc."),
    p("Both fits give a baseline near negative 3.296 and slopes near 1.099. The comparison uses <a href=\"https://scikit-learn.org/stable/whats_new/v1.10.html\">sklearn 1.10</a> with alpha set to 0 to remove the L2 penalty on large coefficients. This version uses alpha in place of the deprecated C and has removed penalty, multi_class and n_jobs. The default includes a penalty, and the library may normalize its objective differently from your own implementation. Check both before comparing weights.",
      "Hai bản cùng cho mức nền gần −3,296 và hai hệ số gần 1,099. Dòng đối chiếu dùng <a href=\"https://scikit-learn.org/stable/whats_new/v1.10.html\">sklearn 1.10</a> với alpha bằng 0 để bỏ phạt L2, tức khoản phạt khi hệ số lớn. Bản này dùng alpha thay cho C đang bị loại dần, còn penalty, multi_class và n_jobs đã bỏ. Bản mặc định có phạt và cách chuẩn hoá mục tiêu có thể khác bản tự viết, nên cần kiểm trước khi so hệ số."),
    p("The drawing loop counts hours down from 3 to 0 and scores four group counts per row. Equals signs mark scores close to 0, plus signs indicate openings and dots cover the other side. A diagonal appears from the upper left to the lower right, just as in the picture.",
      "Ở phần vẽ, vòng lặp đi từ 3 giờ xuống 0 giờ, mỗi hàng tính điểm cho 4 mức số nhóm. Dấu bằng đánh dấu điểm gần 0, dấu cộng là phía mở phòng và dấu chấm là phía còn lại. Đường chéo hiện ra từ góc trái trên xuống góc phải dưới, đúng như hình."),
    p("For the matplotlib plot, set the score to 0 and solve for hours at both ends of the group axis. Plot joins the endpoints, scatter colors the four session types by opening count, and the last three calls label the axes and save the figure to boundary.png. A 0 coefficient on hours would require a vertical line instead of division.",
      "Để vẽ cùng đường ấy bằng matplotlib, ta đặt điểm bằng 0 rồi giải theo số giờ ở hai đầu trục số nhóm. Dòng plot nối hai đầu, scatter tô 4 kiểu buổi theo số lần mở phòng, hai dòng kế đặt tên trục và savefig lưu hình vào boundary.png. Nếu hệ số giờ bằng 0, bạn cần vẽ đường đứng thay vì chia cho nó."),
    loi("Rounding probabilities before computing the gradient seems natural if the final decision is binary. But a prediction of 0.51 on a positive example would then produce 0 error despite considerable uncertainty. Keep full probabilities during training and choose a threshold based on the costs of opening a room and making a group wait.",
      "Có người làm tròn xác suất trước khi tính gradient vì muốn học theo quyết định cuối. Khi dự báo 0,51 cho nhãn 1, sai số sau làm tròn bằng 0 dù mô hình còn rất phân vân. Giữ xác suất nguyên trong lúc học rồi mới đặt ngưỡng theo chi phí mở phòng và chi phí để nhóm chờ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Keep the fitted coefficients and raise the opening threshold to 0.75. Locate the new boundary by hand, then count predicted openings and missed actual openings at both thresholds.", "Giữ nguyên hệ số, nâng ngưỡng mở phòng lên 0,75 rồi tính vị trí biên bằng tay. Kiểm số phiếu được báo mở và số phiếu mở thật bị bỏ sót với cả hai ngưỡng."],
    ["Change the final label to 1 and retrain. Check whether the last group still has probability 3/4 and explain why the other groups move too.", "Thử đổi nhãn cuối thành 1 rồi học lại. Ghi xem xác suất nhóm cuối còn bằng 3/4 không và giải thích vì sao các nhóm khác cũng đổi."],
  ],
  giai: [
    p("Both slopes are ln 3 and the baseline is negative 3 times ln 3. Reaching 3/4 takes one more ln 3, so groups plus hours must total 4. Allow a small tolerance when checking equality at the boundary because the numerical fit can drift slightly.",
      "Hai hệ số đều bằng ln 3, còn điểm nền bằng −3 lần ln 3. Để đạt 3/4 cần thêm một lần ln 3, vậy tổng số nhóm và giờ phải đạt 4. So sánh bằng điểm với dung sai nhỏ khi đúng biên vì số máy có thể lệch chút ít."),
    p("At the lower threshold there are 12 predicted openings and 1 miss. At the higher threshold there are 4 predictions and 5 misses. Changing the label affects shared coefficients, so the last probability rises above 3/4 and the two middle cases also rise.",
      "Ở ngưỡng 0,5 có 12 báo mở và một lần bỏ sót, còn ngưỡng mới có 4 báo mở và 5 lần bỏ sót. Khi sửa nhãn, mô hình dùng chung hệ số nên không thể chỉ tăng riêng dự báo cuối. Xác suất cuối tăng lên trên 3/4 và hai kiểu giữa cũng tăng."),
  ],
  tuKiem: [
    [["What probability corresponds to a score of 0?", "Điểm bằng 0 cho xác suất nào?"], ["It’s 0.5 because the exponential of 0 is 1. The two outcomes have equal odds.", "Xác suất là 0,5 vì mũ của 0 bằng 1. Hai kết quả có odds ngang nhau."]],
    [["Why does a negative error increase a positive weight?", "Vì sao sai số âm lại tăng hệ số dương?"], ["A positive feature makes the gradient negative. Subtracting that negative update raises the weight.", "Với đặc trưng dương, gradient mang dấu âm. Bước học trừ số âm nên hệ số tăng."]],
    [["Must we retrain to change the threshold?", "Đổi ngưỡng có cần học lại?"], ["The threshold only changes how we use probabilities. The weights still predict the same probabilities for each booking.", "Không, ngưỡng chỉ đổi cách sử dụng xác suất. Hệ số vẫn cho cùng dự báo trên từng phiếu."]],
    [["Why can identical inputs have different labels?", "Vì sao hai phiếu giống nhau có thể khác nhãn?"], ["The room capacity might differ. Our model only sees two features and must assign both slips the same probability.", "Còn có yếu tố chưa ghi như sức chứa phòng. Mô hình chỉ thấy hai đặc trưng nên phải dùng cùng xác suất."]],
  ],
  phongVan: [
    [["How would you explain the logistic gradient?", "Em giải thích gradient logistic thế nào?"], ["“I subtract the label from the predicted probability and multiply by the feature. The probability factors in the sigmoid derivative cancel the denominators from differentiating log loss.”", "“Em lấy xác suất dự báo trừ nhãn rồi nhân với đặc trưng. Phần mẫu số khi lấy đạo hàm log loss vừa khớp với tích xác suất có và 0 trong đạo hàm sigmoid nên triệt tiêu nhau.”"]],
    [["What if the boundary looks right but the probabilities are wrong?", "Nếu biên đúng mà xác suất sai thì sao?"], ["“I’d compare observed rates within groups of similar predictions. Doubling every coefficient keeps the half-probability boundary fixed but makes the probabilities more extreme.”", "“Em sẽ xem từng nhóm dự báo gần nhau có tần suất thật tương ứng không. Nhân mọi hệ số với 2 vẫn giữ biên ở ngưỡng 0,5 nhưng làm xác suất cực đoan hơn.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-10-3-mang-hai-lop", "10.3 — A two-layer neural network with backprop, from scratch", "10.3 — Mạng nơ-ron hai lớp có backprop, tự viết từ đầu"),
  lien: [
    link("math-for-ml", "math-ml-9-4-cross-entropy-kl", "9.4 — Cross-entropy, KL divergence and why classifiers use log loss", "9.4 — Cross-entropy, KL divergence và vì sao bộ phân loại dùng log loss"),
    link("math-for-ml", "math-ml-9-5-softmax-on-dinh", "9.5 — Softmax, sigmoid and log-sum-exp: computing them without overflow", "9.5 — Softmax, sigmoid và log-sum-exp: tính mà không tràn số"),
    link("machine-learning", "ml-7-1-logistic-regression", "7.1 — Logistic regression", "7.1 — Hồi quy logistic"),
  ],
});
