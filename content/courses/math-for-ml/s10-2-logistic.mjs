import { bai, h, p, loi, chay, hinh, link } from './_chung.mjs';

export default bai({
  lead: ["A third group has just joined the session. The coordinator wants the probability of needing a second room, and yesterday’s cable forecast can easily return a number above one. This time we’ll turn a yes-or-no decision into a probability, derive the update for each coefficient and draw the boundary between the two choices.", "Một buổi học vừa có thêm nhóm thứ ba. Người trực muốn biết khả năng phải mở thêm phòng, còn đường dự báo số bộ dây ở bài trước lại có thể trả về số lớn hơn một. Ta sẽ đổi câu hỏi thành có hay không, tự suy ra hướng sửa từng hệ số rồi vẽ đường chia đôi hai quyết định."],
  noiDung: [
    h("From a bet to a probability",
      "Từ lời cược tới xác suất"),
    p("Imagine four sessions with identical group counts and durations. Three needed an extra room. A bet based on those frequencies would give three chances in favor for every one against. That ratio is called the odds. The probability is three out of four because its denominator includes both outcomes.",
      "Giả sử có bốn buổi giống nhau về số nhóm và thời lượng, trong đó ba buổi cần phòng phụ. Nếu cược theo tần suất ấy thì cứ ba lần có lại có một lần không. Tỉ số ba trên một gọi là odds, còn xác suất có là ba trên bốn vì mẫu số đếm cả hai kết quả."),
    p("Odds are positive, so we take their natural logarithm to get a score that can range freely along a line. Even odds give zero, while three to one gives ln 3, approximately 1.099. To travel back, exponentiate the score to recover the odds and divide by the odds plus one.",
      "Một tỉ số luôn dương, nên để dùng đường thẳng ta lấy log tự nhiên của nó. Khi odds bằng một thì điểm bằng không, khi odds bằng ba thì điểm là ln 3, khoảng 1,099. Đi theo chiều ngược lại, ta lấy mũ để tìm odds rồi chia cho tổng của odds và một."),
    p("Call the raw score z, also known as the logit, and let p stand for the probability of opening another room. The sigmoid p = 1/(1 + exp(−z)) divides one by one plus the exponential of the negated score. Start at the central dot and compare the ends, where the same horizontal step changes the probability much less.",
      "Gọi z là điểm thô, hay logit, và p là xác suất cần thêm phòng. Hàm sigmoid p = 1/(1 + exp(−z)) đọc là lấy một chia cho một cộng hàm mũ của điểm đổi dấu. Nhìn chấm giữa rồi so hai đầu, nơi cùng một bước ngang làm xác suất đổi ít hơn."),
    hinh({x:[-5,5],y:[0,1.1],truc:["Score","Điểm","Probability","Xác suất"],ve:[{ham:z=>1/(1+Math.exp(-z))},{diem:[[-Math.log(3),.25],[0,.5],[Math.log(3),.75]],mau:"cam"}]},
      "Odds of one third, one and three.",
      "Ba mức cược một phần ba, một và ba."),
    p("Moving from negative ln 3 to positive ln 3 raises the probability from one quarter to three quarters. What if we’re that confident and the second room stays empty? To improve the model we need a score that penalizes confident mistakes more heavily than hesitant ones.",
      "Nếu đổi điểm từ âm ln 3 sang ln 3 thì xác suất tăng từ một phần tư lên ba phần tư. Điều gì xảy ra khi ta tự tin như vậy mà phòng phụ lại để trống? Muốn sửa mô hình, ta cần một thước đo biết phạt lần đoán sai chắc nịch nặng hơn lần đoán còn phân vân."),
    h("The derivative on a single booking slip",
      "Đọc đạo hàm từ một phiếu đặt phòng"),
    p("The completed booking records a one if an extra room opened and a zero otherwise. A forecast of three quarters assigns the correct outcome three quarters of the probability in the first case and just one quarter in the second. Take the negative natural logarithm and the penalties come to about 0.288 and 1.386 respectively.",
      "Trên phiếu đã chốt, người trực ghi một nếu có mở thêm phòng, ghi không nếu không mở. Với dự báo ba phần tư, xác suất dành cho đáp án đúng là ba phần tư nếu có mở, nhưng chỉ một phần tư nếu phòng trống. Lấy log tự nhiên rồi đổi dấu, hai mức phạt lần lượt khoảng 0,288 và 1,386."),
    p("Let y denote the recorded outcome. Binary cross-entropy, also called log loss, is ℓ = −y ln p − (1−y) ln(1−p). The first term switches on when y is one. The second switches on when one minus y is one, so a single expression handles both kinds of booking.",
      "Gọi nhãn thật là y, ta viết cross-entropy nhị phân hay log loss ℓ = −y ln p − (1−y) ln(1−p). Số y bật hạng phạt cho trường hợp có, còn một trừ y bật hạng phạt cho trường hợp không. Nhờ thế một dòng xử lý được cả hai loại phiếu."),
    p("At three quarters we’d like to raise the score a little if the room opened and lower it more sharply if it stayed closed. To measure that pull, work back from loss to probability and then from probability to score. The derivative at each stop tells us how quickly its output changes for a small movement in its input.",
      "Ở mức ba phần tư, nếu phòng mở thì ta muốn đẩy điểm lên một chút, còn nếu phòng đóng thì muốn kéo xuống mạnh hơn. Để đo mức ấy, ta đi từ loss về xác suất rồi từ xác suất về điểm. Đạo hàm ở mỗi chặng cho biết đầu ra đổi nhanh thế nào khi đầu vào nhích nhẹ."),
    p("For a room that opened, the slope with respect to p is −1/p, negative one divided by the probability of opening. For a room that stayed shut it’s 1/(1−p), one divided by the probability of staying shut. At our chosen probability those slopes are minus four thirds and four.",
      "Với phiếu có mở, độ dốc theo p là −1/p, tức âm một chia cho xác suất có. Với phiếu không mở, độ dốc là 1/(1−p), tức một chia cho xác suất không. Ở mức ba phần tư, hai số này là âm bốn phần ba và bốn."),
    p("The sigmoid gives dp/dz = p(1−p), the rate of change of probability with score. Differentiating the reciprocal gives exp(−z) on top and the square of one plus exp(−z) below. Split that into two fractions with the original denominator and you get p and its complement. Here they multiply to three sixteenths.",
      "Đạo hàm sigmoid là dp/dz = p(1−p), đọc là tốc độ đổi của p theo z bằng xác suất có nhân xác suất không. Từ công thức sigmoid, đạo hàm cho tử số exp(−z) và mẫu số là bình phương của một cộng exp(−z). Tách thành hai phân số cùng mẫu ban đầu thì được đúng p và một trừ p, ở đây nhân lại thành ba phần mười sáu."),
    p("Multiply the slopes along the path and an opening gives minus one quarter while a closure gives three quarters. Both results fit dℓ/dz = p − y, prediction minus label. If a coefficient w multiplies a group count x of three, a small change in w has triple the effect on z. Thus dℓ/dw = (p−y)x, the signed probability error times the feature, gives minus 0.75 or positive 2.25.",
      "Nhân độ dốc từng chặng, phiếu mở cho âm một phần tư, phiếu đóng cho ba phần tư. Cả hai đều là dℓ/dz = p − y, dự báo trừ nhãn thật. Nếu hệ số w nhân với số nhóm x bằng ba thì tăng w một chút làm z đổi gấp ba, nên dℓ/dw = (p−y)x, lần lượt là âm 0,75 và 2,25."),
    h("Two features and a dividing line",
      "Hai đặc trưng, một đường chia"),
    p("We’ll build four kinds of session with four bookings each. One group for one hour needs a spare room once. Two groups for two hours need one three times. The other two combinations split evenly. Give one point each for groups and hours and subtract three baseline points. Both middle cases land exactly at even odds.",
      "Ta dựng bốn kiểu buổi học, mỗi kiểu có bốn phiếu. Một nhóm trong một giờ cần thêm phòng một lần, hai nhóm trong hai giờ cần ba lần, còn hai kiểu giữa cứ hai lần có hai lần không. Thử cho số nhóm và số giờ mỗi bên một điểm, trừ ba điểm nền thì hai kiểu giữa vừa chạm mức nửa."),
    p("Let g count groups, t count hours and b represent the baseline. The score z = b + ug + vt adds the baseline to the two contributions weighted by u and v. Logistic regression estimates these three numbers from labels. We choose to open the room at probabilities of at least 0.5. Follow the diagonal through the two evenly split cases.",
      "Đặt g là số nhóm, t là số giờ, b là điểm nền, còn u và v là hai hệ số. Điểm z = b + ug + vt cộng mức nền với hai đóng góp. Hồi quy logistic học ba số ấy từ nhãn, rồi ta chọn quy tắc mở phòng khi p từ 0,5 trở lên. Nhìn đường chéo nối hai kiểu buổi có xác suất bằng nửa."),
    hinh({x:[0,3],y:[0,3],truc:["Groups","Số nhóm","Hours","Số giờ"],ve:[{vung:[[0,3],[3,3],[3,0]],mau:"la"},{doan:[[0,3],[3,0]],mau:"xanh"},{diem:[[1,1]],mau:"cam",chu:"¼"},{diem:[[2,2]],mau:"la",chu:"¾"},{diem:[[1,2],[2,1]],mau:"tim"}]},
      "The boundary runs through combinations that sum to three.",
      "Biên quyết định tại tổng bằng ba."),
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
    p("The repeat call makes four copies of each row, and y supplies the labels in that order. Inside the loop, logaddexp safely computes the log of one plus the exponential of the negative score. Negating and exponentiating gives the probability. The transposed table collects errors by feature, and dividing by the number of slips gives the mean gradient.",
      "Dòng repeat nhân mỗi hàng bốn lần, còn y xếp nhãn theo đúng thứ tự ấy. Trong vòng lặp, logaddexp tính log của một cộng mũ điểm âm mà tránh tràn, rồi exp lấy lại xác suất sau khi đổi dấu. Phép nhân với bảng chuyển vị gom sai số theo từng cột, chia cho số phiếu để lấy trung bình."),
    p("Both fits give a baseline near negative 3.296 and slopes near 1.099. The comparison uses <a href=\"https://scikit-learn.org/stable/whats_new/v1.10.html\">sklearn 1.10</a> with alpha set to zero to remove the L2 penalty on large coefficients. This version uses alpha in place of the deprecated C and has removed penalty, multi_class and n_jobs. The default includes a penalty, and the library may normalize its objective differently from your own implementation. Check both before comparing weights.",
      "Hai bản cùng cho mức nền gần âm 3,296 và hai hệ số gần 1,099. Dòng đối chiếu dùng <a href=\"https://scikit-learn.org/stable/whats_new/v1.10.html\">sklearn 1.10</a> với alpha bằng không để bỏ phạt L2, tức khoản phạt khi hệ số lớn. Bản này dùng alpha thay cho C đang bị loại dần, còn penalty, multi_class và n_jobs đã bỏ. Bản mặc định có phạt và cách chuẩn hoá mục tiêu có thể khác bản tự viết, nên cần kiểm trước khi so hệ số."),
    p("The drawing loop counts hours down from three to zero and scores four group counts per row. Equals signs mark scores close to zero, plus signs indicate openings and dots cover the other side. A diagonal appears from the upper left to the lower right, just as in the picture.",
      "Ở phần vẽ, vòng lặp đi từ ba giờ xuống không, mỗi hàng tính điểm cho bốn mức số nhóm. Dấu bằng đánh dấu điểm gần không, dấu cộng là phía mở phòng và dấu chấm là phía còn lại. Đường chéo hiện ra từ góc trái trên xuống góc phải dưới, đúng như hình."),
    p("For the matplotlib plot, set the score to zero and solve for hours at both ends of the group axis. Plot joins the endpoints, scatter colors the four session types by opening count, and the last three calls label the axes and save the figure to boundary.png. A zero coefficient on hours would require a vertical line instead of division.",
      "Để vẽ cùng đường ấy bằng matplotlib, ta đặt điểm bằng không rồi giải theo số giờ ở hai đầu trục số nhóm. Dòng plot nối hai đầu, scatter tô bốn kiểu buổi theo số lần mở phòng, hai dòng kế đặt tên trục và savefig lưu hình vào boundary.png. Nếu hệ số giờ bằng không, bạn cần vẽ đường đứng thay vì chia cho nó."),
    loi("Rounding probabilities before computing the gradient seems natural if the final decision is binary. But a prediction of 0.51 on a positive example would then produce zero error despite considerable uncertainty. Keep full probabilities during training and choose a threshold based on the costs of opening a room and making a group wait.",
      "Có người làm tròn xác suất trước khi tính gradient vì muốn học theo quyết định cuối. Khi dự báo 0,51 cho nhãn một, sai số sau làm tròn bằng không dù mô hình còn rất phân vân. Giữ xác suất nguyên trong lúc học rồi mới đặt ngưỡng theo chi phí mở phòng và chi phí để nhóm chờ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Keep the fitted coefficients and raise the opening threshold to 0.75. Locate the new boundary by hand, then count predicted openings and missed actual openings at both thresholds.", "Giữ nguyên hệ số, nâng ngưỡng mở phòng lên 0,75 rồi tính vị trí biên bằng tay. Kiểm số phiếu được báo mở và số phiếu mở thật bị bỏ sót với cả hai ngưỡng."],
    ["Change the final label to one and retrain. Check whether the last group still has probability three quarters and explain why the other groups move too.", "Thử đổi nhãn cuối thành một rồi học lại. Ghi xem xác suất nhóm cuối còn bằng ba phần tư không và giải thích vì sao các nhóm khác cũng đổi."],
  ],
  giai: [
    p("Both slopes are ln 3 and the baseline is negative three times ln 3. Reaching three quarters takes one more ln 3, so groups plus hours must total four. Allow a small tolerance when checking equality at the boundary because the numerical fit can drift slightly.",
      "Hai hệ số đều bằng ln 3, còn điểm nền bằng âm ba lần ln 3. Để đạt ba phần tư cần thêm một lần ln 3, vậy tổng số nhóm và giờ phải đạt bốn. So sánh bằng điểm với dung sai nhỏ khi đúng biên vì số máy có thể lệch chút ít."),
    p("At the lower threshold there are twelve predicted openings and one miss. At the higher threshold there are four predictions and five misses. Changing the label affects shared coefficients, so the last probability rises above three quarters and the two middle cases also rise.",
      "Ở ngưỡng nửa có 12 báo mở và một lần bỏ sót, còn ngưỡng mới có bốn báo mở và năm lần bỏ sót. Khi sửa nhãn, mô hình dùng chung hệ số nên không thể chỉ tăng riêng dự báo cuối. Xác suất cuối tăng lên trên ba phần tư và hai kiểu giữa cũng tăng."),
  ],
  tuKiem: [
    [["What probability corresponds to zero score?", "Điểm bằng không cho xác suất nào?"], ["It’s one half because the exponential of zero is one. The two outcomes have equal odds.", "Xác suất là một nửa vì mũ của không bằng một. Hai kết quả có odds ngang nhau."]],
    [["Why does a negative error increase a positive weight?", "Vì sao sai số âm lại tăng hệ số dương?"], ["A positive feature makes the gradient negative. Subtracting that negative update raises the weight.", "Với đặc trưng dương, gradient mang dấu âm. Bước học trừ số âm nên hệ số tăng."]],
    [["Must we retrain to change the threshold?", "Đổi ngưỡng có cần học lại?"], ["The threshold only changes how we use probabilities. The weights still predict the same probabilities for each booking.", "Không, ngưỡng chỉ đổi cách sử dụng xác suất. Hệ số vẫn cho cùng dự báo trên từng phiếu."]],
    [["Why can identical inputs have different labels?", "Vì sao hai phiếu giống nhau có thể khác nhãn?"], ["The room capacity might differ. Our model only sees two features and must assign both slips the same probability.", "Còn có yếu tố chưa ghi như sức chứa phòng. Mô hình chỉ thấy hai đặc trưng nên phải dùng cùng xác suất."]],
  ],
  phongVan: [
    [["How would you explain the logistic gradient?", "Em giải thích gradient logistic thế nào?"], ["“I subtract the label from the predicted probability and multiply by the feature. The probability factors in the sigmoid derivative cancel the denominators from differentiating log loss.”", "“Em lấy xác suất dự báo trừ nhãn rồi nhân với đặc trưng. Phần mẫu số khi lấy đạo hàm log loss vừa khớp với tích xác suất có và không trong đạo hàm sigmoid nên triệt tiêu nhau.”"]],
    [["What if the boundary looks right but the probabilities are wrong?", "Nếu biên đúng mà xác suất sai thì sao?"], ["“I’d compare observed rates within groups of similar predictions. Doubling every coefficient keeps the half-probability boundary fixed but makes the probabilities more extreme.”", "“Em sẽ xem từng nhóm dự báo gần nhau có tần suất thật tương ứng không. Nhân mọi hệ số với hai vẫn giữ biên ở ngưỡng nửa nhưng làm xác suất cực đoan hơn.”"]],
  ],
  tiep: link("math-for-ml", "math-ml-10-3-mang-hai-lop", "10.3 — A two-layer neural network with backprop, from scratch", "10.3 — Mạng nơ-ron hai lớp có backprop, tự viết từ đầu"),
  lien: [
    link("math-for-ml", "math-ml-9-4-cross-entropy-kl", "9.4 — Cross-entropy, KL divergence and why classifiers use log loss", "9.4 — Cross-entropy, KL divergence và vì sao bộ phân loại dùng log loss"),
    link("math-for-ml", "math-ml-9-5-softmax-on-dinh", "9.5 — Softmax, sigmoid and log-sum-exp: computing them without overflow", "9.5 — Softmax, sigmoid và log-sum-exp: tính mà không tràn số"),
    link("machine-learning", "ml-7-1-logistic-regression", "7.1 — Logistic regression", "7.1 — Hồi quy logistic"),
  ],
});
