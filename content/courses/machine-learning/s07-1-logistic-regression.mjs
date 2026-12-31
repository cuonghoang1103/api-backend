import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["Two groups are waiting for a lab and the desk has time for one confirmation call. Which reservation should the attendant check first? We will turn the details on a booking slip into an estimated chance of absence and see where the attendant still has a decision to make.",
      "Còn một phòng trống và hai nhóm đang chờ. Trước khi gọi người đang giữ chỗ để hỏi lại, nhân viên LabFlow muốn biết nên gọi ai trước. Bài này đi từ một phiếu đặt đến xác suất vắng, rồi chỉ ra chỗ người trực phải tự quyết."],
  noiDung: [
    h("Two questions about the same reservation",
      "Hai câu hỏi trên cùng một phiếu"),
    p("Yesterday we wanted to know how many minutes a group would spend in the lab. Being ten minutes off meant something then. Today the outcome has just two possible labels, 0 for a visit and 1 for a no-show. Choosing between two labels is called <strong>binary classification</strong>.",
      "Hôm qua ta hỏi nhóm này sẽ dùng phòng bao nhiêu phút. Nếu hôm nay câu hỏi là họ có tới không, đoán lệch mười phút chẳng còn nghĩa gì. Mỗi phiếu giờ có hai kết cục, tới ghi 0 và vắng ghi 1. Chọn một trong hai nhãn như thế gọi là <strong>phân loại nhị phân</strong>."),
    p("Suppose three of ten similar reservations went unused. If forced to give the same answer for each slip, you might reasonably say “coming”. That would hide the fact that three places could go unused. <strong>Logistic regression</strong> fits a numerical quantity that lets us report a probability such as 0.3 before choosing a class.",
      "Giả sử trong mười phiếu giống nhau có ba lượt vắng. Nếu phải đoán một chữ cho mỗi phiếu thì “tới” có vẻ hợp lý, nhưng ghi mỗi chữ ấy là mất luôn chuyện ba người có thể vắng. <strong>Hồi quy logistic</strong> giữ lại thông tin ấy bằng một con số giữa 0 và 1, chẳng hạn 0,3. Tên gọi có chữ hồi quy vì ta vẫn khớp một đại lượng bằng số."),
    h("Why should the curve flatten at both ends?",
      "Vì sao đường cong phải bẹt ở hai đầu?"),
    p("Try a little scoring rule on paper. Start four points below zero, add one for each day of advance notice and two for each previous absence. Two days ahead with one absence brings us exactly to zero. These are invented weights for easy arithmetic, so a negative total is perfectly acceptable.",
      "Thử chấm tay một phiếu. Bắt đầu ở âm bốn điểm, cộng mỗi ngày đặt trước một điểm, mỗi lần từng vắng thêm hai điểm. Đặt trước hai ngày và từng vắng một lần thì vừa về không. Đây là thang điểm đặt ra để dễ nhẩm, điểm âm không có nghĩa là xác suất âm."),
    p("Write d for days ahead, m for previous misses and z for the total. Then <strong>z = −4 + d + 2m</strong> says to add d and twice m to minus four. The starting value is the intercept. The weights one and two tell us how far the score moves for an extra unit of either input with the other held fixed.",
      "Gọi số ngày là d, số lần vắng cũ là m, tổng điểm là z. Viết gọn <strong>z = −4 + d + 2m</strong>, đọc là lấy âm bốn cộng d rồi cộng hai lần m. Số khởi đầu gọi là hệ số chặn, còn một và hai là trọng số, cho biết mỗi cột thêm một đơn vị thì điểm nhích bao nhiêu khi giữ nguyên cột kia."),
    p("At a tie we can give each outcome one share and divide one by the two shares to get a half. To favour absence, keep its share at one while shrinking the other share. Follow the steep stretch around zero in the picture, then compare it with the move from four to five.",
      "Muốn hai bên ngang cơ lúc điểm bằng không, ta chia một phần cho tổng hai phần bằng nhau, được một nửa. Khi nghiêng về vắng, cứ giữ phần vắng là một và thu nhỏ phần tới. Hãy nhìn đoạn dốc nhất quanh số không, rồi so với đoạn từ bốn đến năm."),
    hinh({ x: [-5,5], y: [0,1], truc: ['score','điểm','probability','xác suất'], ve: [{ham: x => 1/(1+Math.exp(-x)), tu: -5, den: 5}, {diem:[[0,0.5]], chu:'0.5', mau:'cam'}] }, 'The sigmoid passes through one half at zero.', 'Đường sigmoid đi qua mức một nửa khi điểm bằng không.'),
    p("Out near either tail, another point barely changes the probability. This S-shaped curve is the <strong>sigmoid</strong>. In <strong>p = 1 / (1 + e<sup>−z</sup>)</strong>, p is the chance of absence, one divided by the sum of one and the number e (about 2.718) raised to the negative of the score z. At zero that power equals one, just as the share analogy required.",
      "Ra đến đuôi, cộng thêm một điểm chỉ làm xác suất nhích chút xíu. Đường chữ S này gọi là <strong>sigmoid</strong>. Cách tính là <strong>p = 1 / (1 + e<sup>−z</sup>)</strong>, tức xác suất vắng p bằng một chia cho tổng của một và số e (khoảng 2,718) nâng lên luỹ thừa đối của điểm z. Điểm bằng không thì luỹ thừa ấy bằng một, đúng như lúc chia phần."),
    h("Where to draw the line for a call",
      "Vạch một đường cho người trực"),
    p("Suppose the desk calls whenever the estimated probability reaches at least a half. With no previous absences it takes four days of advance notice to qualify. With two misses even a same-day booking qualifies. Join those two positions and find the booking two days ahead on that line.",
      "Giả sử quầy gọi khi xác suất từ một nửa trở lên. Một phiếu chưa từng vắng phải đặt trước bốn ngày mới chạm mốc, còn đã vắng hai lần thì đặt trong ngày cũng chạm. Nối hai chỗ ấy lại và tìm phiếu ở ngày thứ hai trên đường nối."),
    hinh({ x:[0,6], y:[0,3], truc:['days ahead','số ngày','misses','lần vắng'], ve:[{vung:[[0,2],[4,0],[6,0],[6,3],[0,3]]},{doan:[[0,2],[4,0]]},{diem:[[2,1]],mau:'cam'},{chu:['call','gọi'],tai:[4,2]},{chu:['wait','chờ'],tai:[1,0.4]}]}, 'The shaded side and the line qualify for calls.', 'Gọi các phiếu trên đường biên và trong vùng tô.'),
    p("The middle dot is our worked example. The line separating the two actions is the <strong>decision boundary</strong>. Lower the cutoff, also called the threshold, to 0.3 and the line shifts parallel to itself towards the lower left. The calling order survives because a larger score always yields a larger probability.",
      "Phiếu ở giữa chính là phiếu vừa tính. Đường phân cách hai cách xử lý gọi là <strong>biên quyết định</strong>. Hạ mốc gọi, hay ngưỡng, xuống 0,3 thì đường dịch song song về phía góc dưới bên trái. Thứ tự gọi vẫn thế vì điểm cao hơn bao giờ cũng cho xác suất lớn hơn."),
    p("Consider a small change in the request. Suppose the three highest scores all belong to the same session and the waiting group needs a different time. Calling all three might achieve nothing for that group. First restrict the list to rooms and times the waiting group can use, then rank the remaining bookings by probability. A reservation at the top of the overall ranking need not be the first one worth checking.",
      "Thử đổi câu hỏi của quầy một chút. Nếu ba người có điểm cao nhất đều đặt cho cùng một buổi, gọi cả ba có thể chẳng giúp gì cho người đang chờ buổi khác. Lúc ấy cần lọc danh sách theo phòng và giờ mà người chờ dùng được, rồi mới xếp theo xác suất trong phần còn lại. Một phiếu đứng đầu bảng chung chưa chắc là phiếu nên gọi đầu tiên."),
    h("Let past bookings supply the weights",
      "Để phiếu cũ quyết định trọng số"),
    p("How does a model learn the weights? It tries to predict bookings with known outcomes. For an actual absence a forecast of 0.01 incurs a much larger penalty than 0.4 because the first was confidently wrong. This penalty, called log loss, takes the negative natural logarithm of the probability assigned to the observed outcome, and fitting also allows a penalty on large weights.",
      "Máy tìm trọng số bằng cách thử dự báo trên phiếu đã biết kết quả. Với một người vắng, đoán 0,01 bị phạt nặng hơn đoán 0,4 vì máy đã rất chắc mà lại sai. Điểm phạt này gọi là log loss, lấy âm logarit tự nhiên của xác suất dành cho kết cục thật. Máy tìm cách giảm tổng phạt, có tính thêm phần kiềm chế trọng số quá lớn."),
    p("In scikit-learn 1.10, increasing <code>alpha</code> strengthens that restraint and zero removes it. The default L2 penalty uses the sum of squared weights. If an older example uses C equal to two, the equivalent alpha is one half because the two settings are reciprocals.",
      "Ở scikit-learn 1.10, <code>alpha</code> càng lớn thì sức kiềm chế càng mạnh, bằng không là bỏ phạt trọng số. Mặc định phạt theo tổng bình phương trọng số, gọi là L2. Nếu gặp ví dụ cũ dùng C bằng hai, đổi sang alpha bằng một nửa vì hai số là nghịch đảo của nhau."),
    p("Use bookings.csv from the setup lesson linked below. Assume the reminder assignment and both history counts are available at scoring time as in the simulation. The last line measures ROC-AUC, the fraction of random absent–present pairs ranked correctly with half credit for ties. We will build that measure from scratch next.",
      "Lấy bookings.csv từ bài cài đặt ở cuối trang. Ta giả sử đã biết lịch nhắc và hai cột lịch sử tại lúc chấm, như trong bộ mô phỏng. Dòng cuối đo ROC-AUC, tức mức xếp đúng thứ tự khi ghép ngẫu nhiên một lượt vắng với một lượt tới, hoà tính nửa điểm. Bài sau sẽ dựng lại phép đo này."),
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
    p("The first five columns keep their order. The assignment adds two flags, one for an early or late slot and one for a lecturer, each encoded as one when true. The scaler subtracts each column’s mean and divides by its standard deviation so the penalty depends less on units. Both operations learn from the first 4,800 rows only.",
      "Năm cột đầu giữ nguyên thứ tự, rồi <code>assign</code> thêm dấu hiệu ca đầu hoặc cuối và vai trò giảng viên. Mỗi dấu hiệu đúng ghi một. Bộ chuẩn hoá trừ trung bình rồi chia cho độ lệch chuẩn của từng cột để mức phạt bớt lệ thuộc đơn vị đo. Cả bước này lẫn bước học trọng số chỉ nhìn 4.800 dòng đầu."),
    p("The printed class order explains why we take the second probability column. Among the first five later slips, number five deserves the first call. A score of 0.6809 leaves considerable room for misordered pairs. For example, we cannot see the personal habit the simulator used to generate each outcome.",
      "Thứ tự lớp in ra giải thích vì sao lấy cột thứ hai của bảng xác suất. Trong năm phiếu đầu của đợt sau, phiếu thứ năm đáng gọi trước nhất. Con số 0,6809 cho thấy vẫn còn nhiều cặp xếp sai, chẳng hạn vì ta không quan sát được thói quen riêng mà bộ sinh dùng để tạo kết quả."),
    p("If the desk distinguishes on-time arrivals, late arrivals and absences, each slip has exactly one of three labels. Multinomial logistic regression learns a score per class and converts the scores into probabilities summing to one. A help desk can use the same approach to route a request to one of several mutually exclusive queues.",
      "Nếu quầy ghi riêng tới đúng giờ, tới muộn và vắng, mỗi phiếu chỉ thuộc một trong ba lớp. Logistic đa lớp tự học một điểm cho mỗi lớp rồi đổi chúng thành ba xác suất có tổng bằng một. Hộp thư hỗ trợ cũng có thể dùng cách ấy để chuyển một yêu cầu tới đúng một tổ phụ trách."),
    loi("Adding minutes used looks attractive because extra data seems helpful. A missing value gives away an absence after the event, making the evaluation look excellent while leaving the desk with no usable input when it needs to call.",
      "Thấy cột phút sử dụng đoán rất trúng, ta thêm vào vì nghĩ dữ liệu càng nhiều càng tốt. Nhưng ô trống đã tiết lộ người vắng sau buổi đặt, khiến điểm kiểm tra đẹp mà lúc gọi chẳng có gì để điền."),
  ],
  may: true, phut: 30,
  viec: [
    ["Mark the five printed slips at thresholds of 0.5 and 0.3. Predict the sign of the reminder weight and state what you would hold fixed.",
      "Khoanh năm phiếu vừa in ở hai ngưỡng 0,5 và 0,3. Dự đoán dấu trọng số của lịch nhắc rồi giải thích điều kiện so sánh."],
    ["Continue the script, match all seven weights to column names and count calls across the later batch. Which plan fits a budget of forty calls?",
      "Viết tiếp đoạn mã, ghép bảy trọng số với tên cột và đếm số cuộc gọi trên cả đợt sau. Nếu chỉ gọi được 40 lượt thì kế hoạch nào vừa sức?"],
  ],
  giai: [
    chay(`print(model[-1].coef_.round(3))
print((s >= 0.5).sum(), (s >= 0.3).sum())`,
`[[ 0.352 -0.198 -0.34  -0.17   0.274  0.233 -0.119]]
35 170`, 'python'),
    p("Only the last of the five crosses 0.3 and none crosses 0.5. Across the whole batch, 35 calls fit while 170 would overwhelm the desk. A negative third weight means a reminder goes with a lower score for otherwise identical inputs.",
      "Năm phiếu chỉ có phiếu cuối qua 0,3 và không phiếu nào qua 0,5. Trên cả đợt, 35 cuộc vừa sức còn 170 thì quá nhiều. Trọng số thứ ba âm nên khi các cột khác giống nhau, có lịch nhắc đi cùng điểm thấp hơn."),
    p("The first two entries describe advance notice and group size. After reminders come previous bookings and previous misses, then the slot and lecturer flags. Each weight measures a score change per standard deviation, so subtracting 0.34 directly from a probability would be a mistake.",
      "Theo thứ tự, hai số đầu ứng với ngày đặt trước và cỡ nhóm, hai số sau lịch nhắc ứng với số lần đặt và số lần vắng trước đó. Cuối cùng là ca đầu hoặc cuối và vai trò giảng viên. Các số đo thay đổi điểm theo một độ lệch chuẩn, nên không thể trừ thẳng 0,34 khỏi xác suất."),
  ],
  tuKiem: [
    [["Can a score be negative?",
      "Điểm âm có vô lý không?"],
      ["The score comes before the conversion to probability. A negative score simply puts the result below one half.",
      "Điểm nằm trước bước đổi ra xác suất. Số âm chỉ đưa kết quả xuống dưới một nửa."]],
    [["Does raising the cutoff require another fit?",
      "Tăng ngưỡng có cần học lại không?"],
      ["The saved probabilities are sufficient. Only the set of bookings selected for a call can change.",
      "Không cần vì ta còn giữ xác suất. Chỉ danh sách được gọi thay đổi."]],
    [["Why skip column zero?",
      "Vì sao không lấy cột đầu?"],
      ["That column belongs to arrivals. Sorting it in descending order would prioritise those least likely to miss a visit.",
      "Cột ấy ứng với nhãn tới. Sắp giảm dần theo nó sẽ ưu tiên người ít có nguy cơ vắng."]],
    [["What if a message has several topics?",
      "Một thư có nhiều chủ đề thì sao?"],
      ["Several topics can apply at once, so making them share a single unit of probability creates artificial competition. One binary question per topic would allow overlap.",
      "Các chủ đề có thể cùng đúng nên ép tổng bằng một sẽ gây tranh phần. Có thể hỏi có hay không riêng cho từng chủ đề."]],
  ],
  phongVan: [
    [["Why start with logistic regression?",
      "Vì sao thử logistic trước?"],
      ["“I want to see how far the available fields get me in ranking absences. I can inspect each weight and use the result as a reference for more complex models.”",
      "“Tôi muốn biết vài cột sẵn có xếp lượt vắng lên đầu tốt đến đâu. Tôi kiểm được dấu từng trọng số và có mốc so với mô hình phức tạp hơn.”"]],
    [["Which history would you allow?",
      "Lịch sử nào dùng được?"],
      ["“I would reconstruct what the desk knew at call time. An earlier reservation whose session is still in the future cannot count as a past absence yet.”",
      "“Tôi sẽ dựng lại những gì quầy biết khi gọi. Nếu một lượt đặt trước vẫn chưa diễn ra, tôi chưa thể đếm nó là một lần vắng.”"]],
  ],
  tiep: link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
  ],
});
