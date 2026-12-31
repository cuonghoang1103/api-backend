import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Two groups are waiting for a lab and the desk has time for one confirmation call. Which reservation should the attendant check first? We will turn the details on a booking slip into an estimated chance of absence and see where the attendant still has a decision to make.",
      "Hai nhóm đang chờ một phòng, mà quầy chỉ kịp gọi một cuộc để hỏi lại người đã đặt. Nhân viên LabFlow muốn biết nên gọi ai trước. Bài này đi từ một phiếu đặt đến xác suất vắng, rồi chỉ ra chỗ người trực phải tự quyết."],
  noiDung: [
    h("Two questions about the same reservation",
      "Hai câu hỏi trên cùng một phiếu"),
    p("Yesterday we wanted to know how many minutes a group would spend in the lab. Being ten minutes off meant something then. Today the outcome has just two possible labels, 0 for a visit and 1 for a no-show. Choosing between two labels is called <strong>binary classification</strong>.",
      "Hôm qua ta hỏi nhóm này sẽ dùng phòng bao nhiêu phút, nên đoán lệch 10 phút còn có nghĩa. Hôm nay quầy cần biết họ có tới hay không, vậy mỗi phiếu chỉ có 2 kết cục, tới ghi 0 và vắng ghi 1. Chọn một trong hai nhãn như thế gọi là <strong>phân loại nhị phân</strong>."),
    p("Suppose 3 of 10 similar bookings went unused. Predicting attendance for all ten gets 7 answers right but leaves the desk with no way to prioritise calls. <strong>Logistic regression</strong> lets us keep an estimate of 0.3 for comparison with other bookings. The name comes from fitting a numerical score, which we then convert into a probability.",
      "Giả sử trong 10 lượt đặt giống nhau có 3 lượt vắng. Đoán cả 10 nhóm sẽ tới thì đúng được 7 lần, nhưng người trực chẳng biết nên gọi ai trước. <strong>Hồi quy logistic</strong> giúp quầy giữ lại con số 0,3 để so với các phiếu khác. Chữ “hồi quy” trong tên gọi đến từ việc máy học cách tính 1 điểm số rồi đổi điểm ấy ra xác suất."),
    h("Why should the curve flatten at both ends?",
      "Vì sao đường cong phải bẹt ở hai đầu?"),
    p("Try a little scoring rule on paper. Start 4 points below 0, add 1 for each day of advance notice and 2 for each previous absence. Two days ahead with one absence brings us exactly to 0. These are invented weights for easy arithmetic, so a negative total is perfectly acceptable.",
      "Thử chấm tay một phiếu. Bắt đầu ở −4 điểm, cộng mỗi ngày đặt trước 1 điểm, mỗi lần từng vắng thêm 2 điểm. Đặt trước 2 ngày và từng vắng một lần thì vừa về 0. Đây là thang điểm đặt ra để dễ nhẩm, điểm âm không có nghĩa là xác suất âm."),
    p("Write d for days ahead, m for previous misses and z for the total. Then <strong>z = −4 + d + 2m</strong> says to add d and twice m to −4. The starting value is the intercept. The weights 1 and 2 tell us how far the score moves for an extra unit of either input with the other held fixed.",
      "Gọi số ngày là d, số lần vắng cũ là m, tổng điểm là z. Viết gọn <strong>z = −4 + d + 2m</strong>, đọc là lấy −4 cộng d rồi cộng hai lần m. Số khởi đầu gọi là hệ số chặn, còn 1 và 2 là trọng số, cho biết mỗi cột thêm một đơn vị thì điểm nhích bao nhiêu khi giữ nguyên cột kia."),
    p("Our booking scored 0. Reading that as a 0% chance of absence would imply a guaranteed visit. On our scale, 0 means the outcomes are equally likely, so the probability should be 0.5. Start at the orange dot and compare the rise from 0 to 1 with the rise from 4 to 5.",
      "Vừa chấm xong phiếu, ta có điểm 0. Nếu đọc ngay thành xác suất 0% thì chẳng lẽ nhóm này chắc chắn tới? Trên thang điểm ta đặt ra, 0 là lúc 2 khả năng ngang nhau, nên xác suất vắng phải là 0,5. Hãy nhìn chấm cam rồi lần theo đường cong từ điểm 0 đến 1, sau đó từ 4 đến 5."),
    hinh({ x: [-5,5], y: [0,1], truc: ['score','điểm','probability','xác suất'], ve: [{ham: x => 1/(1+Math.exp(-x)), tu: -5, den: 5}, {diem:[[0,0.5]], chu:'0.5', mau:'cam'}] }, 'The sigmoid passes through 0.5 at 0.', 'Đường sigmoid đi qua mức 1/2 khi điểm bằng 0.'),
    p("The first extra point raises the probability from 0.5 to about 0.73. The second example moves it only from 0.982 to 0.993. The S-shaped <strong>sigmoid</strong> flattens at both ends, keeping probabilities between 0 and 1 even for very large scores. In <strong>p = 1 / (1 + e<sup>−z</sup>)</strong>, divide 1 by the sum of 1 and the number e (about 2.718) raised to the negative of score z. At z equal to 0 that power is 1, giving the absence probability p of 1/2.",
      "Cùng thêm 1 điểm mà lần đầu xác suất tăng từ 0,5 lên khoảng 0,73, lần sau chỉ từ 0,982 lên 0,993. Nhờ hai đầu bẹt dần, đường chữ S gọi là <strong>sigmoid</strong> vẫn cho xác suất nằm giữa 0 và 1 dù điểm có lớn đến đâu. Viết <strong>p = 1 / (1 + e<sup>−z</sup>)</strong> nghĩa là lấy 1 chia cho tổng của 1 và số e (khoảng 2,718) nâng lên luỹ thừa −z, tức đổi dấu điểm z. Khi z bằng 0, luỹ thừa ấy bằng 1 nên xác suất vắng p đúng là 1/2."),
    h("Where to draw the line for a call",
      "Vạch một đường cho người trực"),
    p("Suppose the desk calls whenever the estimated probability reaches at least 0.5. With no previous absences it takes four days of advance notice to qualify. With two misses even a same-day booking qualifies. Join those two positions and find the booking two days ahead on that line.",
      "Giả sử quầy gọi khi xác suất từ 1/2 trở lên. Nhóm chưa từng vắng phải đặt trước 4 ngày mới chạm mốc, còn đã vắng hai lần thì đặt trong ngày cũng chạm. Nối hai chỗ ấy lại và tìm phiếu ở ngày thứ hai trên đường nối."),
    hinh({ x:[0,6], y:[0,3], truc:['days ahead','số ngày','misses','lần vắng'], ve:[{vung:[[0,2],[4,0],[6,0],[6,3],[0,3]]},{doan:[[0,2],[4,0]]},{diem:[[2,1]],mau:'cam'},{chu:['call','gọi'],tai:[4,2]},{chu:['wait','chờ'],tai:[1,0.4]}]}, 'The shaded side and the line qualify for calls.', 'Gọi các phiếu trên đường biên và trong vùng tô.'),
    p("The middle dot is our worked example. The line separating the two actions is the <strong>decision boundary</strong>. Lower the cutoff, also called the threshold, to 0.3 and the line shifts parallel to itself towards the lower left. The calling order survives because a larger score always yields a larger probability.",
      "Phiếu ở giữa chính là phiếu vừa tính. Đường phân cách hai cách xử lý gọi là <strong>biên quyết định</strong>. Hạ mốc gọi, hay ngưỡng, xuống 0,3 thì đường dịch song song về phía góc dưới bên trái. Thứ tự gọi vẫn thế vì điểm cao hơn bao giờ cũng cho xác suất lớn hơn."),
    p("Consider a small change in the request. Suppose the three highest scores all belong to the same session and the waiting group needs a different time. Calling all three might achieve nothing for that group. First restrict the list to rooms and times the waiting group can use, then rank the remaining bookings by probability. A reservation at the top of the overall ranking need not be the first one worth checking.",
      "Thử đổi câu hỏi của quầy đôi chút. Nếu ba người có điểm cao nhất đều đặt cho cùng một buổi, gọi cả ba có thể chẳng giúp gì cho người đang chờ buổi khác. Lúc ấy cần lọc danh sách theo phòng và giờ mà người chờ dùng được, rồi mới xếp theo xác suất trong phần còn lại. Phiếu đứng đầu bảng chung chưa chắc là phiếu nên gọi đầu tiên."),
    h("Let past bookings supply the weights",
      "Để phiếu cũ quyết định trọng số"),
    p("Suppose we know a group stayed away. Assigning that outcome a probability of 0.01 deserves a steeper penalty than assigning 0.4, because the first forecast was almost certain of attendance. Taking the negative natural logarithm of the probability assigned to the actual outcome gives us <strong>log loss</strong>. Fitting searches for weights that bring down the total penalty on past bookings.",
      "Giả sử quầy đã biết một nhóm vắng. Nếu máy chỉ dành cho kết cục ấy xác suất 0,01 thì đáng bị phạt nặng hơn khi dành 0,4, vì lần đầu nó gần như quả quyết nhóm sẽ tới. Để đo mức phạt này, ta lấy logarit tự nhiên của xác suất dành cho kết cục thật rồi đổi dấu, gọi là <strong>log loss</strong>. Máy thử các bộ trọng số để giảm tổng phạt trên phiếu cũ."),
    p("If every lecturer in a handful of bookings attended, the model could drive the lecturer weight far below 0 to avoid a penalty. To keep a small group from dominating future forecasts, the default L2 penalty charges for the sum of squared weights. In scikit-learn 1.10, a larger <code>alpha</code> increases this charge and 0 removes it. An older example with C set to 2 corresponds to alpha of 1/2 because the settings are reciprocals.",
      "Nếu chỉ có vài phiếu của giảng viên mà tất cả đều tới, máy có thể đẩy trọng số của vai trò này xuống rất thấp để tránh bị phạt. Để nhóm nhỏ ấy khỏi chi phối mọi dự báo sau này, ta phạt thêm theo tổng bình phương trọng số, cách mặc định gọi là L2. Trong scikit-learn 1.10, <code>alpha</code> càng lớn thì khoản phạt thêm càng nặng, đặt 0 thì bỏ khoản ấy. Ví dụ cũ đặt C bằng 2 tương ứng với alpha bằng 1/2 vì hai tham số này nghịch đảo nhau."),
    p("Use bookings.csv from the setup lesson linked below. Assume the reminder assignment and both history counts are available at scoring time as in the simulation. The last line measures ROC-AUC, the fraction of random absent–present pairs ranked correctly with half credit for ties. We will build that measure from scratch next.",
      "Lấy bookings.csv từ bài 0.1. Ta giả sử đã biết lịch nhắc và hai cột lịch sử tại lúc chấm, như trong bộ mô phỏng. Dòng cuối đo ROC-AUC, tức mức xếp đúng thứ tự khi ghép ngẫu nhiên 1 lượt vắng với 1 lượt tới, hoà tính nửa điểm. Bài 7.2 sẽ dựng lại phép đo này."),
    chay(`import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import roc_auc_score
from sklearn.linear_model import LogisticRegression

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "group_size", "reminder", "past_bookings", "past_no_shows"]].assign(
    edge=d.start_hour.isin([7, 19]).astype(int),
    lecturer=(d.role == "lecturer").astype(int))
y = d.no_show
model = make_pipeline(StandardScaler(), LogisticRegression(alpha=1.0))
model.fit(X[:4800], y[:4800])
s = model.predict_proba(X[4800:])[:, 1]
t = y[4800:]
print(model.classes_)
print(s[:5].round(3))
print(round(roc_auc_score(t, s), 4))`,
`[0 1]
[0.14  0.243 0.118 0.07  0.366]
0.6809`, 'python'),
    p("After reading the file into d, we select five fields from advance notice through previous absences. The assignment adds flags for a 7 or 19 o’clock slot and a lecturer booking, each set to 1 when true and 0 otherwise. Keeping <code>no_show</code> separate in y gives the model answers during training without revealing them at prediction time.",
      "Sau khi đọc tệp vào d, ta lấy 5 cột từ số ngày đặt trước đến số lần từng vắng. Phần <code>assign</code> thêm hai dấu hiệu, ca lúc 7 hoặc 19 giờ và người đặt là giảng viên, mỗi dấu hiệu ghi 1 nếu đúng, 0 nếu sai. Cột <code>no_show</code> được cất riêng vào y để máy có đáp án lúc học mà không nhìn thấy đáp án khi chấm phiếu mới."),
    p("An extra day and an extra absence can differ greatly in how unusual they are for their respective fields. The pipeline puts a scaler before logistic regression, subtracting each column mean and dividing by its standard deviation to express changes in units of typical spread. The fit call learns both the scales and weights from the first 4,800 bookings, leaving later records out of both decisions.",
      "Thêm 1 ngày đặt trước có thể là chuyện thường, nhưng thêm một lần vắng lại là thay đổi lớn với người mới đặt vài lần. Vì thế <code>make_pipeline</code> đặt bộ chuẩn hoá trước logistic, trừ trung bình rồi chia cho độ lệch chuẩn để đo mỗi cột theo độ phân tán riêng. Lệnh <code>fit</code> chỉ cho cả hai bước học từ 4.800 phiếu đầu, nhờ vậy các phiếu sau không góp phần chọn thước đo hay trọng số."),
    p("The probability call returns two values per booking for the last 1,200 rows. The first printout confirms class order 0 then 1, so we keep the second column in s and the actual outcomes in t. Among the first five scores, the final booking leads at 0.366. Across the batch, ROC-AUC of 0.6809 leaves plenty of misordered pairs, partly because the model cannot see the private habits used by the simulator.",
      "Đến <code>predict_proba</code>, mỗi phiếu trong 1.200 phiếu sau nhận hai xác suất. Dòng in đầu cho biết thứ tự lớp là 0 rồi 1, nên ta lấy cột thứ hai vào s và giữ kết quả thật trong t để đối chiếu. Trong 5 điểm in ra, 0,366 của phiếu cuối cao nhất, còn ROC-AUC 0,6809 cho thấy trên cả đợt vẫn còn nhiều cặp xếp sai. Chẳng hạn, máy đâu có biết thói quen riêng mà bộ sinh dùng để quyết định ai vắng."),
    p("If the desk distinguishes on-time arrivals, late arrivals and absences, each slip has exactly one of three labels. Multinomial logistic regression learns a score per class and converts the scores into probabilities summing to one. A help desk can use the same approach to route a request to one of several mutually exclusive queues.",
      "Nếu quầy ghi riêng tới đúng giờ, tới muộn và vắng, mỗi phiếu chỉ thuộc một trong ba lớp. Logistic đa lớp tự học 1 điểm cho mỗi lớp rồi đổi chúng thành ba xác suất có tổng bằng 1. Hộp thư hỗ trợ cũng có thể dùng cách ấy để chuyển một yêu cầu tới đúng 1 tổ phụ trách."),
    loi("Adding minutes used looks attractive because extra data seems helpful. A missing value gives away an absence after the event, making the evaluation look excellent while leaving the desk with no usable input when it needs to call.",
      "Thấy cột phút sử dụng đoán rất trúng, ta thêm vào vì nghĩ dữ liệu càng nhiều càng tốt. Nhưng ô trống đã tiết lộ người vắng sau buổi đặt, khiến điểm kiểm tra đẹp mà lúc gọi chẳng có gì để điền."),
  ],
  may: true, phut: 30,
  viec: [
    ["Mark the five printed slips at thresholds of 0.5 and 0.3. Predict the sign of the reminder weight and state what you would hold fixed.",
      "Khoanh 5 phiếu vừa in ở 2 ngưỡng 0,5 và 0,3. Dự đoán dấu trọng số của lịch nhắc rồi giải thích điều kiện so sánh."],
    ["Continue the script, match all seven weights to column names and count calls across the later batch. Which plan fits a budget of forty calls?",
      "Viết tiếp đoạn mã, ghép 7 trọng số với tên cột và đếm số cuộc gọi trên cả đợt sau. Nếu chỉ gọi được 40 lượt thì kế hoạch nào vừa sức?"],
  ],
  giai: [
    chay(`print(model[-1].coef_.round(3))
print((s >= 0.5).sum(), (s >= 0.3).sum())`,
`[[ 0.352 -0.198 -0.34  -0.17   0.274  0.233 -0.119]]
35 170`, 'python'),
    p("Only the last of the five crosses 0.3 and none crosses 0.5. Across the whole batch, 35 calls fit while 170 would overwhelm the desk. A negative third weight means a reminder goes with a lower score for otherwise identical inputs.",
      "5 phiếu chỉ có phiếu cuối qua 0,3 và không phiếu nào qua 0,5. Trên cả đợt, 35 cuộc vừa sức còn 170 thì quá nhiều. Trọng số thứ ba âm nên khi các cột khác giống nhau, có lịch nhắc đi cùng điểm thấp hơn."),
    p("The first print takes the weights from the last pipeline step in X column order. The third entry, −0.34 for reminders, measures a score change per standard deviation, so subtracting 0.34 directly from the probability would be wrong. The second line counts true comparisons at each threshold.",
      "Dòng in đầu lấy trọng số từ bước cuối của chuỗi, theo đúng thứ tự cột trong X. Số thứ 3 là −0,34 ứng với lịch nhắc, nhưng đó là mức đổi điểm khi cột này tăng 1 độ lệch chuẩn, nên không thể trừ thẳng 0,34 khỏi xác suất. Dòng sau cộng các lần so sánh cho kết quả đúng để đếm phiếu qua từng ngưỡng."),
    p("If the lead wants to use all 40 calls, there is no need to hunt for a cutoff. Sort by descending score and take the first 40, breaking ties by booking ID if necessary. In this batch those calls reach 25 actual absences and the fortieth score is 0.491.",
      "Nếu trưởng ca muốn dùng đủ 40 cuộc, việc thử đi thử lại các ngưỡng chỉ làm mất thời gian. Xếp phiếu theo điểm giảm dần rồi lấy 40 phiếu đầu là vừa đủ, kể cả khi cần dùng mã phiếu để phân thứ tự lúc bằng điểm. Trong đợt này quầy gặp 25 lượt vắng thật và phiếu thứ 40 có điểm 0,491."),
  ],
  tuKiem: [
    [["Can a score be negative?",
      "Điểm âm có vô lý không?"],
      ["The score comes before the conversion to probability. A negative score simply puts the result below 0.5.",
      "Điểm nằm trước bước đổi ra xác suất. Số âm chỉ đưa kết quả xuống dưới 1/2."]],
    [["Does raising the cutoff require another fit?",
      "Tăng ngưỡng có cần học lại không?"],
      ["The saved probabilities are sufficient. Only the set of bookings selected for a call can change.",
      "Không cần vì ta còn giữ xác suất. Chỉ danh sách được gọi thay đổi."]],
    [["Why skip column zero?",
      "Vì sao không lấy cột đầu?"],
      ["That column belongs to arrivals. Sorting it in descending order would prioritise those least likely to miss a visit.",
      "Cột ấy ứng với nhãn tới. Sắp giảm dần theo nó sẽ ưu tiên người ít có nguy cơ vắng."]],
    [["What if a message has several topics?",
      "1 thư có nhiều chủ đề thì sao?"],
      ["Several topics can apply at once, so making them share a single unit of probability creates artificial competition. One binary question per topic would allow overlap.",
      "Các chủ đề có thể cùng đúng nên ép tổng bằng 1 sẽ gây tranh phần. Có thể hỏi có hay không riêng cho từng chủ đề."]],
  ],
  phongVan: [
    [["Why start with logistic regression?",
      "Vì sao thử logistic trước?"],
      ["“I want to see how far the available fields get me in ranking absences. I can inspect each weight and use the result as a reference for more complex models.”",
      "“Tôi muốn biết vài cột sẵn có xếp lượt vắng lên đầu tốt đến đâu. Tôi kiểm được dấu từng trọng số và có mốc so với mô hình phức tạp hơn.”"]],
    [["Which history would you allow?",
      "Lịch sử nào dùng được?"],
      ["“I would reconstruct what the desk knew at call time. An earlier reservation whose session is still in the future cannot count as a past absence yet.”",
      "“Tôi sẽ dựng lại những gì quầy biết khi gọi. Nếu 1 lượt đặt trước vẫn chưa diễn ra, tôi chưa thể đếm nó là một lần vắng.”"]],
  ],
  tiep: link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
  ],
});
