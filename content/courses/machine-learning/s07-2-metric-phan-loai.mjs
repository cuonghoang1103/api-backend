import { bai, h, p, loi, bang, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The shift report says that more than 81% of LabFlow predictions were correct. The attendant says the phone never rang and the call list was empty. Both accounts can be true. We will trace decisions back to four counts and ask whether a good queue necessarily makes a good call list.",
      "Cuối ca, báo cáo LabFlow ghi “đúng hơn 81%”. Người trực lại bảo cả ngày chẳng nhận được tên nào để gọi. Hai lời kể có thể cùng đúng. Ta sẽ lần từ từng cuộc gọi về bốn ô đếm, rồi xem một hàng đợi tốt có nhất thiết cho một danh sách gọi tốt hay không."],
  noiDung: [
    h("Who got a correct prediction?",
      "Đúng với những ai?"),
    p("Spread ten booking slips on the desk. Eight groups show up and two stay away. Stamp “coming” on every slip and eight of ten predictions are correct. This overall fraction correct is <strong>accuracy</strong>, giving a correctly predicted arrival exactly as much credit as a detected absence.",
      "Thử trải mười tấm phiếu ra bàn, tám người tới và hai người vắng. Đóng dấu “tới” lên tất cả thì đúng tám trên mười. Tỷ lệ đoán đúng trên mọi phiếu gọi là <strong>accuracy</strong>. Nó tính mỗi người tới được đoán đúng ngang với mỗi lần phát hiện người vắng."),
    p("In the dataset from the setup lesson linked below, 4,876 of 6,000 reservations turn into visits. That rubber stamp would score 81.27% after rounding. Look at both bars and ask which one generates even a single call if the desk only calls predicted absences.",
      "Trong bộ dữ liệu ở bài cài đặt cuối trang, 4.876 trên 6.000 lượt tới thật, nên con dấu ấy đã đúng 81,27% khi làm tròn. Nhìn hai cột bên dưới và thử tìm xem cột nào sinh ra dù chỉ một cuộc gọi nếu chỉ gọi người bị đoán vắng."),
    hinh({x:[0,3],y:[0,5500],truc:['outcome','kết cục','bookings','lượt'],ve:[{cot:[[1,4876]]},{tai:[1,5146],chu:['present 4876','tới 4876']},{cot:[[2,1124]],mau:'cam'},{tai:[2,1394],chu:['absent 1124','vắng 1124']}]}, 'Every booking receives the same prediction despite two different outcomes.', 'Cả hai cột đều bị đoán là tới dù kết cục khác nhau.'),
    p("The shorter bar holds all 1,124 cases of interest and none triggers a call. This disparity in the sizes of the two groups is called <strong>class imbalance</strong>. To see what happened to the smaller class we need to keep the actual outcome and the prediction together for each reservation.",
      "Cột thấp chứa đủ 1.124 trường hợp cần tìm mà không ai được gọi. Khi một lớp đông hơn lớp kia nhiều như vậy, ta gọi dữ liệu là <strong>mất cân bằng lớp</strong>. Muốn biết chuyện gì xảy ra với lớp ít người, phải giữ cả kết quả thật lẫn lời đoán cho từng phiếu."),
    h("Four piles at the end of a shift",
      "Bốn chồng phiếu sau một ca trực"),
    p("For the rest of the analysis keep just the final 1,200 bookings, leaving the first 4,800 for fitting as before. There are 969 arrivals here, so always predicting arrival earns 80.75%. Take absence as the positive class, meaning the event we want to find, and try calling everyone scoring at least 0.30.",
      "Lần này chỉ xét 1.200 phiếu cuối, chừa 4.800 phiếu trước để học như bài trước. Trong 1.200 phiếu có 969 lượt tới, nên đoán tất cả tới đúng 80,75%. Ta chọn vắng làm lớp dương, nghĩa là điều muốn phát hiện, và thử gọi khi xác suất từ 0,30 trở lên."),
    p("Put arrivals in one tray and absences in another. Within each tray slide the slips marked for calls to the right. This layout is a <strong>confusion matrix</strong>, a cross-tabulation with actual outcomes in rows and predictions in columns in scikit-learn. Read the right column from top to bottom.",
      "Đặt hai hộp lên bàn, một hộp cho người tới và một hộp cho người vắng. Trong mỗi hộp lại tách phiếu được gọi sang phải. Xếp như vậy thành <strong>ma trận nhầm lẫn</strong>, bảng đối chiếu mà scikit-learn để hàng là thật, cột là đoán. Hãy đọc cột bên phải từ trên xuống."),
    bang([['Actual ↓ / predicted →','Thật ↓ / đoán →'],['Present (0)','Tới (0)'],['Absent (1)','Vắng (1)']], [['Present','Tới'],'875 TN','<strong>94 FP</strong>'],[['Absent','Vắng'],'155 FN','<strong>76 TP</strong>']),
    p("Of 170 calls, 94 go to people who actually attend, the false positives (FP), and 76 identify absences, the true positives (TP). On the left are 875 correctly left alone, the true negatives (TN), and 155 missed absences, the false negatives (FN). The last letter tells you the prediction, positive or negative, and the first says whether it was true or false.",
      "Trong 170 cuộc, 94 người thực ra sẽ tới, gọi là báo nhầm (FP), còn 76 người vắng đúng như dự đoán (TP). Cột trái gồm 875 người tới mà ta để yên (TN) và 155 lượt vắng bị bỏ sót (FN). Chữ cuối P hay N ứng với đoán dương hay âm, chữ đầu T hay F cho biết đoán đúng hay sai."),
    h("The same 76 cases with two denominators",
      "Cùng 76 lượt, hai mẫu số"),
    p("The person making the calls cares about effort. If two of five calls reach the intended group, two fifths of the work was on target. That fraction is <strong>precision = TP / (TP + FP)</strong>, correct alerts divided by all alerts, or 76 out of 170 here, about 44.7%.",
      "Người trực quan tâm công gọi bỏ ra. Nếu gọi năm người trúng hai thì cứ năm cuộc có hai cuộc đúng đối tượng. Tỷ lệ ấy là <strong>precision = TP / (TP + FP)</strong>, đọc là số báo đúng chia cho mọi lần báo, ở đây lấy 76 chia 170 được 44,7%."),
    p("The person responsible for empty labs might instead ask how many of four absent groups were flagged. Finding two would cover half. This is <strong>recall = TP / (TP + FN)</strong>, correct alerts divided by all actual absences, giving 76 out of 231 or about 32.9%.",
      "Người lo phòng trống lại hỏi trong bốn lượt vắng tìm được mấy lượt. Tìm được hai thì mới được một nửa. Đó là <strong>recall = TP / (TP + FN)</strong>, số báo đúng chia cho mọi lượt vắng thật, tức 76 trên 231, khoảng 32,9%."),
    p("To combine the views, count each hit twice because it appears in both tallies and count each mistake once. Two hits, one false alarm and one miss give four hit credits out of six. <strong>F1 = 2TP / (2TP + FP + FN)</strong> divides twice the hits by twice the hits plus both kinds of mistakes. This harmonic mean of precision and recall stays low when either one is poor.",
      "Muốn gộp hai góc nhìn, thử cho mỗi lần báo đúng hai điểm vì có mặt trong cả hai phép đếm, mỗi lỗi một điểm. Hai lần đúng, một báo nhầm và một bỏ sót thì phần điểm đúng là bốn trên sáu. <strong>F1 = 2TP / (2TP + FP + FN)</strong> đọc theo đúng cách ấy, hai lần số báo đúng chia cho hai lần số ấy cộng cả hai loại lỗi. Đây là trung bình điều hoà của precision và recall, thấp rõ khi một bên thấp."),
    h("A walk through all possible cutoffs",
      "Một đường đi qua mọi ngưỡng"),
    p("Take four bookings in decreasing score order, absent, present, absent, present. Begin with an empty list. As each booking enters the list, move up by a half for an absence because there are two absences, or right by a half for an arrival because there are two arrivals. Watch the first horizontal step.",
      "Giả sử xếp bốn phiếu theo điểm từ cao xuống, lần lượt vắng, tới, vắng, tới. Ban đầu không gọi ai. Mỗi lần mở rộng danh sách, gặp người vắng thì đi lên nửa ô đơn vị vì có hai người vắng, gặp người tới thì đi sang phải nửa đơn vị vì có hai người tới. Nhìn bước ngang đầu tiên."),
    hinh({x:[0,1],y:[0,1],vuong:true,truc:['false positive rate','tỷ lệ báo nhầm trên lượt tới','recall','recall'],ve:[{doan:[[0,0],[1,1]],net:'dut',mau:'xam'},{gay:[[0,0],[0,0.5],[0.5,0.5],[0.5,1],[1,1]]},{diem:[[0.5,0.5]],mau:'cam'}]}, 'ROC for four slips. Two calls give half of each class.', 'ROC của bốn phiếu. Gọi hai người thì mỗi lớp có một trong hai người được gọi.'),
    p("That horizontal step costs a call and gains no recall. The path is the <strong>ROC curve</strong>, with false alarms divided by actual arrivals on its horizontal axis. The area underneath, ROC-AUC, consists of a left half at half height and a right half at full height, giving 0.75.",
      "Bước ngang tốn thêm cuộc gọi mà chẳng tăng recall. Đường vừa đi là <strong>ROC</strong>, trục ngang lấy số báo nhầm chia cho số người tới thật. Phần dưới đường, gọi là ROC-AUC, gồm nửa trái cao một nửa và nửa phải cao một, tổng diện tích bằng 0,75."),
    p("Pair every absence with every arrival and there are four comparisons. The first absence beats both arrivals and the second beats only one, giving the same three wins in four comparisons. Ties earn half credit. Because only order matters, the area alone cannot tell us how many phones the shift needs.",
      "Ghép từng người vắng với từng người tới có bốn cặp. Người vắng đầu vượt cả hai người tới, người vắng sau chỉ vượt một, đúng ba trên bốn cặp như diện tích vừa tính. Nếu bằng điểm thì chia đôi công. Chính vì chỉ xét thứ tự nên diện tích này không cho biết cần bao nhiêu điện thoại trong ca."),
    p("For a check on the dashed line, turn the four slips face down and draw them in random order. By the time half the pile is gone we expect to have drawn half the arrivals and half the absences on average. Joining those expected positions gives the diagonal with half the square underneath it. Any particular shuffle can travel above or below that line.",
      "Để kiểm đường đứt nét, thử úp cả bốn phiếu rồi bốc ngẫu nhiên. Khi đã lấy nửa chồng, trung bình ta cũng lấy được nửa số người tới và nửa số người vắng. Đường chéo nối những vị trí trung bình như vậy có diện tích bên dưới bằng nửa hình vuông. Một lần bốc riêng lẻ hoàn toàn có thể lên cao hơn hoặc xuống thấp hơn đường ấy."),
    p("Give all four bookings an identical score and no threshold can select exactly the first two slips. The call list jumps from empty to full in one move. Connecting the endpoints with a straight segment gives an area of a half, agreeing with half credit for each of the four tied comparisons.",
      "Nếu thay cả bốn điểm bằng cùng một con số, không có cách hạ ngưỡng nào để chỉ lấy hai phiếu đầu. Ta đi từ không gọi ai tới gọi tất cả trong một bước. Nối thẳng hai đầu cho diện tích một nửa, đúng bằng việc chia đôi công cho cả bốn cặp hoà."),
    h("Rebuild the counts",
      "Đếm lại bằng mã"),
    p("The first block rebuilds the previous scoring model including the two simulated history fields. The reporting function converts scores to decisions, fixes the label order and requests metrics specifically for the positive class using binary averaging.",
      "Đoạn đầu dựng lại thang điểm bài trước, kể cả hai cột lịch sử có sẵn trong mô phỏng. Hàm báo cáo biến điểm thành quyết định, cố định thứ tự nhãn và yêu cầu tính riêng cho lớp dương bằng chế độ binary."),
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
from sklearn.metrics import confusion_matrix, precision_recall_fscore_support
print((y == 0).sum(), (t == 0).sum())
def report(cut):
    pred = s >= cut
    print(confusion_matrix(t, pred, labels=[0, 1]))
    scores = precision_recall_fscore_support(t, pred, average="binary")
    print([round(float(v), 3) for v in scores[:3]])
report(0.30)
print(round(roc_auc_score(t, s), 4))`,
`4876 969
[[875  94]
 [155  76]]
[0.447, 0.329, 0.379]
0.6809`, 'python'),
    p("The three numbers after the matrix are precision, recall and F1 in that order. We omit the fourth return value because we only need these three measures. The last line uses the original probabilities for ranking, much as one might evaluate a mail filter before setting the cutoff for moving messages to spam.",
      "Ba số sau ma trận lần lượt là precision, recall và F1. Ta bỏ giá trị thứ tư của hàm vì chỉ cần ba chỉ số ấy. Dòng cuối dùng xác suất gốc để so thứ tự, giống như khi đánh giá một bộ lọc thư trước khi chọn mức chuyển thư vào mục rác."),
    loi("It is tempting to put 94 out of 170 on the horizontal axis because those calls were unnecessary. That denominator includes only people called and gives the wrong curve. Here the divisor must be all 969 arrivals.",
      "Thấy 94 trên 170 cuộc gọi nhầm, ta đặt con số ấy lên trục ngang ROC. Mẫu số đó chỉ gồm người được gọi nên vẽ sai đường. Tại đây phải chia 94 cho cả 969 người tới."),
    p("Before sending the report, reconcile the totals in both directions. Row sums must survive every threshold change because attendance has already happened. The right column total must agree with the list handed to the desk. Even two lists of 170 rows can disagree on booking IDs. If that happens, check whether sorting scores detached the outcomes from their original slips.",
      "Một cách kiểm nhanh trước khi gửi báo cáo là cộng theo cả hai chiều. Tổng mỗi hàng phải giữ nguyên dù có đổi ngưỡng, vì hôm ấy ai tới đã là chuyện xảy ra rồi. Tổng cột phải lại phải khớp số phiếu chuyển cho quầy. Nếu hai danh sách cùng có 170 dòng mà mã phiếu khác nhau, hãy kiểm xem lúc sắp điểm có làm lệch nhãn khỏi phiếu gốc không."),
  ],
  may: true, phut: 30,
  viec: [
    ["Build the always-present matrix on the later sample. Calculate recall and explain why there is no observed hit rate among calls.",
      "Dựng ma trận của con dấu luôn đoán tới trên tập cuối. Tính recall và giải thích tại sao không có tỷ lệ gọi trúng để báo."],
    ["Continue at 0.50. Count the calls saved and extra absences missed, then predict what happens to AUC when every probability is squared.",
      "Chạy tiếp ở ngưỡng 0,50. Tính số cuộc tiết kiệm, số lượt vắng mất thêm và dự đoán điều xảy ra với AUC nếu bình phương mọi xác suất."],
  ],
  giai: [
    chay(`report(0.50)
print(round(roc_auc_score(t, s**2), 4))`,
`[[956  13]
 [209  22]]
[0.629, 0.095, 0.165]
0.6809`, 'python'),
    p("The stamp gives 969 and zero above 231 and zero. Recall is zero and precision has a zero denominator because nobody was called. Raising the cutoff saves 135 calls but loses 54 detections. Squaring preserves the ordering of nonnegative scores so AUC remains unchanged.",
      "Con dấu cho hàng trên 969 và 0, hàng dưới 231 và 0. Recall bằng không, còn precision chia cho không vì không hề gọi. Nâng ngưỡng tiết kiệm 135 cuộc nhưng mất 54 lượt phát hiện. Bình phương giữ thứ tự các số không âm nên AUC giữ nguyên."),
  ],
  tuKiem: [
    [["Who are the 155?",
      "155 là ai?"],
      ["They occupy the absent row and the present column. They are the cases the system missed.",
      "Họ nằm ở hàng vắng nhưng cột tới. Hệ thống bỏ sót họ."]],
    [["What is accuracy at 0.30?",
      "Accuracy ở 0,30 là bao nhiêu?"],
      ["The diagonal adds to 951. Dividing by 1,200 gives 79.25%, below the stamp despite finding actual absences.",
      "Cộng đường chéo được 951. Chia cho 1.200 được 79,25%, thấp hơn con dấu dù đã tìm được người vắng."]],
    [["Does F1 reward true negatives?",
      "F1 có tính TN không?"],
      ["True negatives never enter its calculation. Adding correctly predicted arrivals leaves F1 unchanged.",
      "Không có TN trong phép tính. Thêm người tới được đoán đúng không làm F1 tăng."]],
    [["Does perfect AUC guarantee perfect calls?",
      "AUC bằng một đảm bảo gọi đúng hết không?"],
      ["Every absence outranks every arrival. An excessively high cutoff could still exclude the entire list.",
      "Mọi người vắng đứng trước người tới. Ngưỡng quá cao vẫn có thể loại cả danh sách."]],
  ],
  phongVan: [
    [["What would you report to a shift lead?",
      "Báo gì cho trưởng ca?"],
      ["“I would show the calls required and cases found over the same period. I would include missed cases so the lead can judge staffing needs.”",
      "“Tôi báo số cuộc cần gọi và số lượt dự kiến tìm được trên cùng kỳ. Tôi đưa cả số bỏ sót để họ cân đối nhân lực.”"]],
    [["Why keep both AUC and counts?",
      "Vì sao giữ cả AUC và bảng đếm?"],
      ["“AUC tells me whether the queue puts the right people first. The counts tell me what happens when we stop at a particular point.”",
      "“AUC giúp tôi xem hàng đợi có ưu tiên đúng người không. Bảng đếm cho biết hậu quả của việc dừng ở một chỗ cụ thể.”"]],
  ],
  tiep: link("machine-learning", "ml-7-3-mat-can-bang", "7.3 — Handling imbalanced classes", "7.3 — Xử lý dữ liệu mất cân bằng lớp"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
  ],
});
