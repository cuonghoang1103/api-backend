import { bai, h, p, loi, bang, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The shift report says that more than 81% of LabFlow predictions were correct. The attendant says the phone never rang and the call list was empty. Both accounts can be true. We will trace decisions back to four counts and ask whether a good queue necessarily makes a good call list.",
      "Cuối ca, báo cáo LabFlow ghi “đúng hơn 81%”. Người trực lại bảo cả ngày chẳng nhận được tên nào để gọi. Hai lời kể có thể cùng đúng. Ta sẽ lần từ từng cuộc gọi về 4 ô đếm, rồi xem một hàng đợi tốt có nhất thiết cho một danh sách gọi tốt hay không."],
  noiDung: [
    h("Who got a correct prediction?",
      "Đúng với những ai?"),
    p("Spread ten booking slips on the desk. Eight groups show up and two stay away. Stamp “coming” on every slip and eight of 10 predictions are correct. This overall fraction correct is <strong>accuracy</strong>, giving a correctly predicted arrival exactly as much credit as a detected absence.",
      "Thử trải 10 tấm phiếu ra bàn, 8 người tới và hai người vắng. Đóng dấu “tới” lên tất cả thì đúng 8 trên 10. Tỷ lệ đoán đúng trên mọi phiếu gọi là <strong>accuracy</strong>. Nó tính mỗi người tới được đoán đúng ngang với mỗi lần phát hiện người vắng."),
    p("In the dataset from the setup lesson linked below, 4,876 of 6,000 reservations turn into visits. That rubber stamp would score 81.27% after rounding. Look at both bars and ask which one generates even a single call if the desk only calls predicted absences.",
      "Trong bộ dữ liệu ở bài 0.1, 4.876 trên 6.000 lượt tới thật, nên con dấu ấy đã đúng 81,27% khi làm tròn. Nhìn hai cột bên dưới và thử tìm xem cột nào sinh ra dù chỉ một cuộc gọi nếu chỉ gọi người bị đoán vắng."),
    hinh({x:[0,3],y:[0,5500],tenX:[[1,['present','tới']],[2,['absent','vắng']]],truc:['outcome','kết cục','bookings','lượt'],ve:[{cot:[[1,4876]]},{tai:[1,5146],chu:'4876'},{cot:[[2,1124]],mau:'cam'},{tai:[2,1394],chu:'1124'}]}, 'Every booking receives the same prediction despite two different outcomes.', 'Cả hai cột đều bị đoán là tới dù kết cục khác nhau.'),
    p("The shorter bar holds all 1,124 cases of interest and none triggers a call. This disparity in the sizes of the two groups is called <strong>class imbalance</strong>. To see what happened to the smaller class we need to keep the actual outcome and the prediction together for each reservation.",
      "Cột thấp chứa đủ 1.124 trường hợp cần tìm mà không ai được gọi. Khi một lớp đông hơn lớp kia nhiều như vậy, ta gọi dữ liệu là <strong>mất cân bằng lớp</strong>. Muốn biết chuyện gì xảy ra với lớp ít người, phải giữ cả kết quả thật lẫn lời đoán cho từng phiếu."),
    h("Four piles at the end of a shift",
      "4 chồng phiếu sau một ca trực"),
    p("For the rest of the analysis keep just the final 1,200 bookings, leaving the first 4,800 for fitting as before. There are 969 arrivals here, so always predicting arrival earns 80.75%. Take absence as the positive class, meaning the event we want to find, and try calling everyone scoring at least 0.30.",
      "Lần này chỉ xét 1.200 phiếu cuối, chừa 4.800 phiếu trước để học như bài 7.1. Trong 1.200 phiếu có 969 lượt tới, nên đoán tất cả tới đúng 80,75%. Ta chọn vắng làm lớp dương, nghĩa là điều muốn phát hiện, và thử gọi khi xác suất từ 0,30 trở lên."),
    p("Put arrivals in one tray and absences in another. Within each tray slide the slips marked for calls to the right. This layout is a <strong>confusion matrix</strong>, a cross-tabulation with actual outcomes in rows and predictions in columns in scikit-learn. Read the right column from top to bottom.",
      "Đặt hai hộp lên bàn, một hộp cho người tới và một hộp cho người vắng. Trong mỗi hộp lại tách phiếu được gọi sang phải. Xếp như vậy thành <strong>ma trận nhầm lẫn</strong>, bảng đối chiếu mà scikit-learn để hàng là thật, cột là đoán. Hãy đọc cột bên phải từ trên xuống."),
    bang([['Actual ↓ / predicted →','Thật ↓ / đoán →'],['Present (0)','Tới (0)'],['Absent (1)','Vắng (1)']], [['Present','Tới'],'875 TN','<strong>94 FP</strong>'],[['Absent','Vắng'],'155 FN','<strong>76 TP</strong>']),
    p("Of 170 calls, 94 go to people who actually attend, the false positives (FP), and 76 identify absences, the true positives (TP). On the left are 875 correctly left alone, the true negatives (TN), and 155 missed absences, the false negatives (FN). The last letter tells you the prediction, positive or negative, and the first says whether it was true or false.",
      "Trong 170 cuộc, 94 người thực ra sẽ tới, gọi là báo nhầm (FP), còn 76 người vắng đúng như dự đoán (TP). Cột trái gồm 875 người tới mà ta để yên (TN) và 155 lượt vắng bị bỏ sót (FN). Chữ cuối P hay N ứng với đoán dương hay âm, chữ đầu T hay F cho biết đoán đúng hay sai."),
    h("The same 76 cases with two denominators",
      "Cùng 76 lượt, hai mẫu số"),
    p("The person making the calls cares about effort. If 2 of 5 calls reach the intended group, 2/5 of the work was on target. That fraction is <strong>precision = TP / (TP + FP)</strong>, correct alerts divided by all alerts, or 76 out of 170 here, about 44.7%.",
      "Người trực quan tâm công gọi bỏ ra. Nếu gọi 5 người trúng 2 thì cứ 5 cuộc có hai cuộc đúng đối tượng. Tỷ lệ ấy là <strong>precision = TP / (TP + FP)</strong>, đọc là số báo đúng chia cho mọi lần báo, ở đây lấy 76 chia 170 được 44,7%."),
    p("The person responsible for empty labs might instead ask how many of four absent groups were flagged. Finding two would cover half. This is <strong>recall = TP / (TP + FN)</strong>, correct alerts divided by all actual absences, giving 76 out of 231 or about 32.9%.",
      "Người lo phòng trống lại hỏi trong 4 lượt vắng tìm được mấy lượt. Tìm được 2 thì mới được 1/2. Đó là <strong>recall = TP / (TP + FN)</strong>, số báo đúng chia cho mọi lượt vắng thật, tức 76 trên 231, khoảng 32,9%."),
    p("Suppose the attendant finds 2 absences, makes 1 false alarm and misses 1 absence. The call list gives precision of 2/3 and the absence register gives recall of 2/3. Put both lists together and each hit appears twice, giving 4 hits among 6 entries. This is <strong>F1 = 2TP / (2TP + FP + FN)</strong>, twice the true positives TP divided by that same count plus false positives FP and false negatives FN.",
      "Giả sử người trực báo trúng 2 lượt, gọi nhầm 1 lượt và sót 1 lượt. Nhìn danh sách gọi thì trúng 2/3, nhìn sổ vắng cũng tìm được 2/3. Ghép cả hai danh sách lại, mỗi lượt trúng xuất hiện hai lần, nên ta có 4 lần trúng trên 6 lần ghi tên. Đó là <strong>F1 = 2TP / (2TP + FP + FN)</strong>, đọc là hai lần số báo trúng TP chia cho chính số ấy cộng số báo nhầm FP và số bỏ sót FN."),
    p("If the desk makes just one successful call and stops, precision can reach 100% while F1 stays low because the absence register still contains many missed cases. This combination is the harmonic mean of precision and recall. When the lead needs to weigh call effort against missed bookings separately, keep the two original measures visible.",
      "Điều hay ở cách gộp này là nếu quầy chỉ gọi đúng một người rồi nghỉ, precision có thể đạt 100% mà F1 vẫn thấp vì sổ vắng còn đầy tên chưa gọi. Người ta gọi cách tính ấy là trung bình điều hoà của precision và recall. Nếu trưởng ca muốn tính riêng công gọi và thiệt hại do bỏ sót, giữ hai số ban đầu sẽ dễ bàn hơn."),
    h("A walk through all possible cutoffs",
      "Một đường đi qua mọi ngưỡng"),
    p("Rank four bookings by decreasing score. Their outcomes are absent, present, absent, present. With no calls we start at the bottom left. Lower the cutoff just enough to admit the first booking and we find 1 of 2 absences, moving up by 0.5. The second call flags 1 of 2 arrivals, moving right by 0.5. Find the orange dot after those two calls.",
      "Xếp 4 phiếu từ điểm cao xuống thấp, lần lượt là vắng, tới, vắng, tới. Ban đầu quầy chưa gọi ai nên ta đứng ở góc dưới bên trái. Hạ ngưỡng vừa đủ lấy phiếu đầu, ta tìm được 1 trong 2 lượt vắng nên đi lên 0,5. Lấy thêm phiếu thứ hai thì gọi nhầm một trong hai người tới, vậy đi sang phải 0,5. Hãy tìm chấm cam sau hai cuộc gọi ấy."),
    hinh({x:[0,1],y:[0,1],vuong:true,truc:['false positive rate','tỷ lệ báo nhầm trên lượt tới','recall','recall'],ve:[{doan:[[0,0],[1,1]],net:'dut',mau:'xam'},{gay:[[0,0],[0,0.5],[0.5,0.5],[0.5,1],[1,1]]},{diem:[[0.5,0.5]],mau:'cam'}]}, 'ROC for four slips. Two calls give half of each class.', 'ROC của 4 phiếu. Sau hai cuộc gọi, quầy đã gọi một trong hai người của mỗi lớp.'),
    p("That horizontal step costs a call and gains no recall. The path is the <strong>ROC curve</strong>, with false alarms divided by actual arrivals on its horizontal axis. The area underneath, ROC-AUC, consists of a left half at half height and a right half at full height, giving 0.75.",
      "Bước ngang tốn thêm cuộc gọi mà chẳng tăng recall. Đường vừa đi là <strong>ROC</strong>, trục ngang lấy số báo nhầm chia cho số người tới thật. Phần dưới đường, gọi là ROC-AUC, gồm nửa trái cao 1/2 và nửa phải cao 1, tổng diện tích bằng 0,75."),
    p("Pair every absence with every arrival and there are four comparisons. The first absence beats both arrivals and the second beats only one, giving the same 3 wins in 4 comparisons. Ties earn half credit. Because only order matters, the area alone cannot tell us how many phones the shift needs.",
      "Ghép từng người vắng với từng người tới có 4 cặp. Người vắng đầu vượt cả hai người tới, người vắng sau chỉ vượt 1, đúng 3 trên 4 cặp như diện tích vừa tính. Nếu bằng điểm thì chia đôi công. Chính vì chỉ xét thứ tự nên diện tích này không cho biết quầy cần gọi bao nhiêu cuộc trong ca."),
    p("For a check on the dashed line, turn the four slips face down and draw them in random order. By the time half the pile is gone we expect to have drawn half the arrivals and half the absences on average. Joining those expected positions gives the diagonal with half the square underneath it. Any particular shuffle can travel above or below that line.",
      "Để kiểm đường đứt nét, thử úp cả 4 phiếu rồi bốc ngẫu nhiên. Khi đã lấy nửa chồng, trung bình ta cũng lấy được nửa số người tới và nửa số người vắng. Đường chéo nối những vị trí trung bình như vậy có diện tích bên dưới bằng nửa hình vuông. Từng lần bốc riêng lẻ hoàn toàn có thể lên cao hơn hoặc xuống thấp hơn đường ấy."),
    p("Give all four bookings an identical score and no threshold can select exactly the first two slips. The call list jumps from empty to full in one move. Connecting the endpoints with a straight segment gives an area of 0.5, agreeing with half credit for each of the four tied comparisons.",
      "Nếu thay cả 4 điểm bằng cùng một con số, không có cách hạ ngưỡng nào để chỉ lấy hai phiếu đầu. Ta đi từ không gọi ai tới gọi tất cả trong một bước. Nối thẳng hai đầu cho diện tích 1/2, đúng bằng việc chia đôi công cho cả 4 cặp hoà."),
    h("Rebuild the counts",
      "Đếm lại bằng mã"),
    p("To verify the counts, read bookings.csv from lesson 0.1 and rebuild the seven-feature model from lesson 7.1. After adding the slot and lecturer indicators, the pipeline scales the first 4,800 rows and fits logistic regression. We keep the next 1,200 absence scores in s and actual outcomes in t so we can try several cutoffs on the same scores.",
      "Để kiểm lại bảng đếm, ta đọc bookings.csv từ bài 0.1 và dựng lại mô hình 7 cột của bài 7.1. Sau khi thêm dấu hiệu ca đầu hoặc cuối và vai trò giảng viên, chuỗi chuẩn hoá rồi học logistic trên 4.800 phiếu đầu. Ta giữ xác suất vắng của 1.200 phiếu sau trong s và kết quả thật trong t, nhờ vậy có thể thử nhiều ngưỡng trên cùng dãy điểm."),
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
    p("The first two counts cover arrivals in the full table and then the later batch. The reporting function flags bookings reaching the cutoff, fixes label order at 0 then 1 to keep arrivals on top, and requests binary metrics for absences. We take the first three results, precision, recall and F1. The last line uses the original scores to calculate ROC-AUC.",
      "Hai số đầu đếm lượt tới trên cả bảng rồi riêng đợt cuối. Hàm <code>report</code> đánh dấu phiếu đạt ngưỡng, đặt nhãn 0 trước 1 để bảng luôn có hàng tới ở trên, rồi dùng <code>average=\"binary\"</code> để tính riêng cho lớp vắng. Ta lấy ba số đầu là precision, recall và F1, còn dòng cuối dùng s chưa cắt ngưỡng để tính ROC-AUC."),
    p("With just a few calls available, the desk wants to know how concentrated absences are near the top. As we lower the cutoff, plotting precision vertically against recall horizontally shows the hit rate as we cover more absences. <a href=\"https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html\">Average precision</a> summarises the curve by weighting each precision by the gain in recall at that step and adding the results. The model scores 0.400 here, while random rankings typically sit near the absence rate of 231/1,200 = 0.1925.",
      "Nếu chỉ đủ sức gọi vài người, quầy muốn biết danh sách đầu bảng có nhiều người vắng đến đâu. Khi hạ ngưỡng, ta có thể vẽ recall theo chiều ngang và precision theo chiều dọc để đọc ngay tỷ lệ gọi trúng lúc đã tìm được từng phần số người vắng. <a href=\"https://scikit-learn.org/stable/modules/generated/sklearn.metrics.average_precision_score.html\">Average precision</a> tóm tắt đường này bằng cách lấy precision ở mỗi bước nhân với phần recall vừa tăng rồi cộng lại. Trên 1.200 phiếu, mô hình đạt 0,400, còn xếp bừa thường chỉ quanh tỷ lệ vắng 231/1.200 = 0,1925."),
    loi("It is tempting to put 94 out of 170 on the horizontal axis because those calls were unnecessary. That denominator includes only people called and gives the wrong curve. Here the divisor must be all 969 arrivals.",
      "Thấy 94 trên 170 cuộc gọi nhầm, ta đặt con số ấy lên trục ngang ROC. Mẫu số đó chỉ gồm người được gọi nên vẽ sai đường. Tại đây phải chia 94 cho cả 969 người tới."),
    p("Before sending the report, reconcile the totals in both directions. Row sums must survive every threshold change because attendance has already happened. The right column total must agree with the list handed to the desk. Even two lists of 170 rows can disagree on booking IDs. If that happens, check whether sorting scores detached the outcomes from their original slips.",
      "Có một cách kiểm nhanh trước khi gửi báo cáo là cộng theo cả hai chiều. Tổng mỗi hàng phải giữ nguyên dù có đổi ngưỡng, vì hôm ấy ai tới đã là chuyện xảy ra rồi. Tổng cột phải lại phải khớp số phiếu chuyển cho quầy. Nếu hai danh sách cùng có 170 dòng mà mã phiếu khác nhau, hãy kiểm xem lúc sắp điểm có làm lệch nhãn khỏi phiếu gốc không."),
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
    p("The stamp gives 969 and zero above 231 and zero. Recall is 0 and precision has a zero denominator because nobody was called. Calling the reporting function at 0.50 gives 13 false alarms and 22 hits, or 35 calls. Compared with 170 calls at 0.30, the desk saves 135 calls but loses 54 detections. The last line squares the probabilities, preserving their order because they are nonnegative, so AUC stays at 0.6809.",
      "Con dấu cho hàng trên 969 và 0, hàng dưới 231 và 0. Recall bằng 0 vì bỏ sót cả 231 lượt vắng. Precision không xác định vì số cuộc gọi trúng chia cho tổng số cuộc gọi là 0/0. Nâng ngưỡng tiết kiệm 135 cuộc nhưng mất 54 lượt phát hiện. Bình phương giữ thứ tự các số không âm nên AUC giữ nguyên."),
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
      "AUC bằng 1 đảm bảo gọi đúng hết không?"],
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
