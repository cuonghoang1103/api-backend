import { bai, h, p, loi, hinh, link, chay } from './_chung.mjs';

export const lesson = bai({
  lead: ["The LabFlow desk is willing to make a few unnecessary calls to avoid missing an empty room. How many calls count as a few? We will turn the shift lead’s answer into a way to compare changing the call list after training with changing the training process itself.",
      "Quầy LabFlow sẵn lòng gọi nhầm vài lần nếu tránh được một phòng bỏ trống. Nhưng “vài lần” là mấy lần? Ta sẽ biến câu trả lời của trưởng ca thành cách chấm hai phương án, một cách đổi danh sách sau khi học và một cách đổi ngay việc học."],
  noiDung: [
    h("One slip lost among ninety-nine others",
      "Một phiếu chìm trong 99 phiếu"),
    p("Imagine a special lab with just one absence in a hundred bookings. If all that matters is getting as many labels right as possible, an attendant can score 99% without reading a single slip. This tells us little about whether the forms contain useful clues. Suppose a filter catches the one absence but also flags nine arrivals.",
      "Giả sử trong 100 lượt đặt phòng đặc biệt chỉ có 1 lượt vắng. Nếu mục tiêu duy nhất là đoán đúng nhiều phiếu nhất, người trực có thể đạt 99% mà chẳng đọc phiếu nào. Điều ấy chưa cho biết trong phiếu có dấu hiệu nhận ra trường hợp hiếm hay không. Muốn thử, hãy tưởng tượng 1 bộ lọc bắt được đúng người vắng và báo thêm 9 người tới."),
    p("Only 1 in 10 alerts is on target even though no absence escapes detection. A filter that flags roughly nine out of every hundred arrivals can produce a very long list at a busy desk. Look at the two bars and count how many alerts an attendant has to inspect to find one case.",
      "Trong 10 lần báo chỉ trúng 1, dù không bỏ sót ai. Cùng bộ lọc ấy, nếu cứ 100 người tới có khoảng 9 người bị báo nhầm, quầy đông người tới sẽ phải nghe rất nhiều báo động. Nhìn hai cột trong hình và thử đếm mình phải đọc bao nhiêu phiếu để tìm được một ca."),
    hinh({x:[0,3],y:[0,11],tenX:[[1,['hit','trúng']],[2,['false','nhầm']]],truc:['alerts','cảnh báo','count','số lần'],ve:[{cot:[[1,1]]},{tai:[1,1.8],chu:'1'},{cot:[[2,9]],mau:'cam'},{tai:[2,9.8],chu:'9'}]}, 'Ten alerts for one actual absence.', '10 cảnh báo mới có 1 lượt vắng.'),
    p("If every call inconveniences a visitor, full coverage could still be a poor choice. At a lab with a long waiting list an overlooked slot might justify more calls. The frequency of the rare class tells us how many opportunities there are to find it. The people who bear the consequences must decide which trade is acceptable.",
      "Nếu mỗi cuộc gọi đều làm phiền khách, tìm được hết vẫn có thể là phương án tồi. Ngược lại, ở nơi có danh sách chờ dài, một chỗ trống bị bỏ qua có thể đáng để gọi thêm. Tỷ lệ lớp hiếm chỉ nói có bao nhiêu cơ hội tìm đúng, còn đánh đổi thế nào là chuyện của người chịu hậu quả."),
    h("Give the two mistakes a price",
      "Đặt giá cho hai loại sai"),
    p("For a trial the lead assigns one point of loss to a false alarm and four to a missed absence. Three unnecessary calls and two misses cost 3 + 8 = 11 points. Read <strong>L = FP + 4FN</strong> as total loss L equal to false alarms FP plus 4 times the missed absences FN. Lower totals suit this agreement better.",
      "Trưởng ca thử quy ước một cuộc gọi nhầm mất 1 điểm, bỏ sót 1 lượt vắng mất 4. Ba cuộc nhầm và 2 lượt sót mất 3 + 8 = 11 điểm. Viết <strong>L = FP + 4FN</strong> nghĩa là tổng điểm mất L bằng số báo nhầm FP cộng 4 lần số bỏ sót FN. Ít điểm hơn thì hợp quy ước hơn."),
    p("Take five equally risky bookings with one expected absence. Calling all five costs four points for unnecessary calls. Leaving them alone also costs four points for the single miss. That makes 0.2, or 0.2, a sensible cutoff to try if the probabilities are reliable and both kinds of correct decision are free.",
      "Giả sử 5 người có cùng mức rủi ro và quầy dự kiến một người vắng. Gọi cả 5 thì 4 cuộc nhầm mất 4 điểm, để yên thì một lần bỏ sót cũng mất 4. Vậy mức 1/5, tức 0,2, là nơi đáng thử cắt danh sách nếu xác suất sát thực và hai loại quyết định đúng đều không mất điểm."),
    p("Tomorrow there may be only one attendant, so total calls matter even when they reach the right people. Our loss rule imposes no capacity limit. A detected absence also need not turn into a recovered room because a visitor may answer the phone without releasing the reservation.",
      "Nếu ngày mai chỉ còn một người trực, còn phải đếm tổng số cuộc dù trúng hay trượt. Cách chấm vừa đặt không tự giới hạn được việc đó. Cũng đừng đọc số lượt phát hiện thành số phòng cứu được, vì có người nghe máy rồi mà vẫn không huỷ chỗ."),
    p("A quick conversation can expose a poor cost rule. Show the attendant two missed absences, one for a whole group needing scarce equipment and one for a room with seats always available. If staff would gladly make several extra calls for the first and none for the second, a single price for every miss conceals an important distinction. Break down the results by type of room before combining them and check that the staffing decision still makes sense in each part of the report.",
      "Có một dấu hiệu dễ nhận ra nếu cách chấm chưa sát việc. Hãy đọc cùng người trực hai phiếu bị bỏ sót, một phiếu đặt cho cả nhóm cần thiết bị hiếm, một phiếu đặt chỗ luôn còn trống. Nếu họ sẵn lòng gọi thêm nhiều lần cho phiếu đầu nhưng chẳng muốn gọi cho phiếu sau, 1 giá chung cho mọi lần sót đã che mất khác biệt quan trọng. Khi ấy nên báo riêng kết quả cho từng loại phòng trước khi gộp."),
    h("Give rare examples more influence",
      "Cho phiếu hiếm thêm tiếng nói"),
    p("We can also act before the list exists by increasing the contribution of rare examples to the training loss. This is <strong>class weighting</strong>. In a box of 8 arrivals and two absences, split ten units of influence evenly between the classes. Each arrival receives 5/8 of a unit and each absence receives two and 0.5.",
      "Thay vì chờ học xong mới hạ ngưỡng, ta có thể tăng phần đóng góp của phiếu hiếm khi máy cộng lỗi trong lúc học. Đó là <strong>trọng số lớp</strong>. Trong hộp 8 phiếu tới và hai phiếu vắng, nếu mỗi bên được 5 phần thì mỗi phiếu tới nhận 5/8, còn phiếu vắng nhận 2,5 phần."),
    p("The balanced option in <code>class_weight</code> makes that allocation using the counts in the training data. A mistake on the smaller class carries four times the influence in the ten-slip example, coincidentally matching the lead’s preferences. With ninety-nine arrivals and one absence the ratio jumps to ninety-nine even though the lead has changed nothing.",
      "Chế độ <code>class_weight=\"balanced\"</code> chia như vậy theo số đếm ngay trong tập học. Một lỗi trên phiếu hiếm lúc này có sức nặng gấp 4 trong ví dụ 10 phiếu, tình cờ trùng với quy ước của quầy. Nếu đổi sang hộp 99 và 1, lỗi trên phiếu hiếm nặng gấp 99 lần dù trưởng ca chẳng hề đổi ý."),
    p("What if every slip looks identical? With equal influence from both classes the model has reason to report about 0.5 even when only 2 in 10 bookings go unused. Treat the weighted output as a ranking score until you check whether groups with similar scores really show the corresponding absence rates.",
      "Điều gì xảy ra nếu mọi phiếu giống hệt nhau? Khi mỗi lớp góp phần ngang nhau, máy có lý do để báo gần 1/2 dù tỷ lệ thật chỉ là 2/10. Vì thế sau khi đổi trọng số, hãy coi đầu ra như điểm xếp hàng cho tới khi kiểm được các nhóm cùng điểm có vắng đúng tỷ lệ ấy không."),
    h("Rehearse before committing",
      "Diễn tập trước khi chốt"),
    p("Open bookings.csv from the setup lesson below. Fit on the first 4,000 rows and use the next 800 as a validation set, a rehearsal batch for choosing a plan. Reserve the last 1,200. We are illustrating the procedure on familiar data here, whereas a new project should hide the final outcomes from the beginning.",
      "Mở bookings.csv từ bài 0.1. Để diễn tập, ta học trên 4.000 dòng đầu và dùng 800 dòng kế làm tập chọn phương án, thường gọi là validation. Cất riêng 1.200 dòng cuối. Đây là minh hoạ lại quy trình trên dữ liệu quen thuộc, khi làm dự án cần giữ kín kết quả đợt cuối ngay từ đầu."),
    p("The function takes two row boundaries so the scaler and the logistic model both learn only from earlier bookings. We keep the previous seven inputs and try exactly two cutoffs for each weighting choice. The four numbers after each cutoff are false alarms, misses, hits and total loss in that order.",
      "Hàm dưới nhận hai mốc dòng để cả bộ chuẩn hoá và logistic chỉ học từ quá khứ. Ta giữ 7 đặc trưng của bài 7.1 và thử đúng 2 ngưỡng cho mỗi cách cân. 4 số sau ngưỡng lần lượt là báo nhầm, bỏ sót, báo trúng và tổng điểm mất."),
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
from sklearn.metrics import confusion_matrix
def audit(weight, cut, end=4000, stop=4800):
    m = make_pipeline(StandardScaler(), LogisticRegression(class_weight=weight))
    m.fit(X[:end], y[:end])
    s = m.predict_proba(X[end:stop])[:, 1]
    tn, fp, fn, tp = confusion_matrix(y[end:stop], s >= cut).ravel()
    print(weight, cut, fp, fn, tp, fp + 4*fn)
for w in [None, "balanced"]:
    for c in [0.2, 0.5]:
        audit(w, c)`,
`None 0.2 166 68 85 438
None 0.5 5 149 4 601
balanced 0.2 602 4 149 618
balanced 0.5 199 57 96 427`, 'python'),
    p("The audit function takes a weight setting and cutoff, then uses two row boundaries to separate fitting from rehearsal. It compares absence probabilities with the cutoff and reads the matrix across rows with <code>ravel</code> to get TN, FP, FN and TP. The outer loop tests two cutoffs per weighting scheme. The first line charges for 166 false alarms plus 4 times 68 misses, giving 438. Compare the two shortest bars.",
      "Hàm <code>audit</code> nhận trọng số và ngưỡng, rồi dùng hai mốc dòng để tách phần học khỏi phần diễn tập. Sau khi lấy xác suất vắng, hàm so với ngưỡng và dùng <code>ravel</code> đọc bảng theo từng hàng thành TN, FP, FN, TP. Vòng lặp bên ngoài thử 2 ngưỡng cho mỗi cách cân, nên dòng đầu lấy 166 cuộc nhầm cộng 4 lần 68 lượt sót ra 438 điểm. Hãy so hai cột thấp nhất."),
    hinh({x:[0,5],y:[0,700],tenX:[[1,['Plain 0.2','Thường 0,2']],[2,['Plain 0.5','Thường 0,5']],[3,['Balanced 0.2','Cân 0,2']],[4,['Balanced 0.5','Cân 0,5']]],truc:['plan','cách chọn','loss','điểm mất'],ve:[{cot:[[1,438],[2,601],[3,618]]},{cot:[[4,427]],mau:'cam'},{tai:[4,469],chu:'427'}]}, 'Validation loss in print order. Row four narrowly beats row one.', 'Điểm mất trên tập chọn. Trên 800 phiếu, cách cân lớp ở 0,5 mất 427 điểm, ít hơn 11 điểm so với mô hình không cân lớp ở ngưỡng 0,2.'),
    p("Balancing the classes at 0.5 catches 11 more absences than the plain model at 0.2. The desk saves 44 points on misses but spends another 33 on false alarms, a net gain of 11. That means 295 calls instead of 251, so a desk limited to 260 calls already has grounds to choose the plain model.",
      "Cân lớp rồi đặt ngưỡng 0,5 giúp tìm thêm 11 lượt vắng so với mô hình không cân lớp ở ngưỡng 0,2. Quầy tiết kiệm 44 điểm bỏ sót nhưng tốn thêm 33 điểm gọi nhầm, còn lợi 11 điểm. Đổi lại phải gọi 295 cuộc thay vì 251, nên nếu chỉ gọi được 260 cuộc thì quầy đã có lý do chọn mô hình không cân lớp."),
    p("Is a loss of 601 worth building a system for? With no calls, the desk misses all 153 absences and loses 612 points. Calling everyone means contacting all 647 arrivals unnecessarily, costing 647 points. The options scoring 601 and 618 barely differ from doing nothing. On the final 1,200 bookings those reference losses are 924 and 969.",
      "Liệu mất 601 điểm có đáng để làm cả hệ thống? Nếu không gọi ai, quầy bỏ sót cả 153 lượt vắng và mất 612 điểm. Gọi hết thì 647 người tới đều bị gọi nhầm, mất 647 điểm. Hai phương án mất 601 và 618 điểm chỉ hơn kém chút ít so với ngồi yên. Trên 1.200 phiếu cuối, hai mốc tương ứng là 924 và 969."),
    p("An 11-point gap over 800 bookings falls within the variation between batches. Across nine other windows of 400 rows each, the plain model at 0.2 lost fewer points seven times and tied once. Here class weights mostly shift the logistic intercept, the starting score for every slip, so their effect resembles lowering the cutoff. Validation AUC moves from 0.6900 to 0.6903 and final AUC is 0.6809 versus 0.6806.",
      "Chênh 11 điểm trên 800 lượt cũng nằm trong mức dao động giữa các đợt. Khi thử 9 cửa sổ khác, mỗi cửa sổ 400 lượt, mô hình không cân lớp ở ngưỡng 0,2 mất ít điểm hơn 7 lần và hoà một lần. Với logistic ở đây, cân lớp chủ yếu dời hệ số chặn, tức đổi điểm xuất phát của mọi phiếu, nên tác dụng gần giống hạ ngưỡng. AUC trên tập chọn chỉ nhích từ 0,6900 lên 0,6903, còn trên tập cuối lần lượt là 0,6809 và 0,6806."),
    h("What about changing the contents of the box?",
      "Nếu đổi số phiếu trong hộp thì sao?"),
    p("Drawing rare slips repeatedly so the model encounters them more often is <strong>oversampling</strong>. Keeping only a subset of the larger class is <strong>undersampling</strong>. The first can encourage memorisation of particular cases. The second can discard the arrivals most similar to absences, precisely the cases needed to learn the difference.",
      "Lấy lặp phiếu hiếm để tăng số lần máy gặp chúng gọi là <strong>oversampling</strong>. Lấy bớt phiếu đông gọi là <strong>undersampling</strong>. Cách đầu có thể khiến máy nhớ vài trường hợp, cách sau có thể vứt mất những phiếu tới giống hệt phiếu vắng, vốn rất cần để học phân biệt."),
    loi("Duplicating rows before splitting to balance every batch can put copies on both sides. Resample only within the training portion of each split. Validation and evaluation should preserve the mix the desk will face.",
      "Nhân bản trước khi chia vì nghĩ tập nào cũng cần cân bằng khiến cùng một phiếu có mặt ở cả hai bên. Chỉ lấy mẫu lại trong phần học của từng lượt chia. Phần chọn và phần kiểm phải giữ tỷ lệ mà quầy sẽ gặp."),
    p("In a support inbox a handful of urgent requests may sit among thousands of questions about opening hours. If an attendant can read only twenty messages per round, count urgent requests in the first twenty and those left below them. That brings the desk’s capacity into the evaluation before anyone tries another algorithm.",
      "Trong hộp thư hỗ trợ, vài thư khẩn có thể nằm lẫn giữa hàng nghìn thư hỏi giờ mở cửa. Nếu người trực chỉ đọc được 20 thư mỗi lượt, hãy kiểm xem trong 20 thư đầu có bao nhiêu thư khẩn và còn bao nhiêu thư khẩn nằm bên dưới. Đó là cách đưa giới hạn của quầy vào phép đo trước khi thử thêm thuật toán."),
  ],
  may: true, phut: 30,
  viec: [
    ["Assume unlimited calls. Lock the lowest-loss plan, refit on 4,800 bookings and compute calls and loss per hundred later bookings.",
      "Giả sử không giới hạn cuộc gọi. Chốt phương án ít mất điểm nhất, học lại trên 4.800 dòng rồi tính số cuộc và số điểm mất trên mỗi trăm phiếu cuối."],
    ["Return to the four rehearsal rows. Reprice each miss at 2 points and choose again by hand without reopening the final batch.",
      "Quay lại 4 dòng diễn tập. Nếu một lần sót chỉ mất 2 điểm, hãy tính lại bằng tay và nêu lựa chọn mới mà không mở lại tập cuối."],
  ],
  giai: [
    chay(`audit("balanced", 0.5, 4800, 6000)`,
`balanced 0.5 326 93 138 698`, 'python'),
    p("The audit call replaces the default boundaries with 4,800 and 6,000 to refit and check the last 1,200 slips. Following the decision from the 800-row rehearsal, we use balanced weights at 0.5, making 464 calls and losing 698 points, or 38.67 calls and 58.17 points per 100 bookings. The plain model at 0.2 costs 695 on the same batch, too close to justify a preference on this run alone.",
      "Lệnh gọi <code>audit</code> thay hai mốc mặc định bằng 4.800 và 6.000 để học lại rồi kiểm đúng 1.200 phiếu cuối. Theo quy ước chọn trên 800 phiếu, ta dùng cách cân lớp ở 0,5, gọi 464 cuộc và mất 698 điểm, tức 38,67 cuộc và 58,17 điểm mỗi 100 phiếu. Để đối chiếu, mô hình không cân lớp ở ngưỡng 0,2 mất 695 điểm trên cùng đợt, sát đến mức khó bênh một cách chỉ bằng lần thử này."),
    p("For the revised price, return to the four rehearsal rows as requested. The first now costs 166 + 2·68 = 302, followed by 303, 610 and 313. The plain model at 0.2 leads by just 1 point, so check further historical windows before changing the procedure.",
      "Nếu đổi giá bỏ sót, ta quay lại 4 dòng diễn tập như đề bài yêu cầu. Chẳng hạn dòng đầu mất 166 + 2·68 = 302 điểm, còn ba dòng sau lần lượt mất 303, 610 và 313. Lúc này mô hình không cân lớp ở ngưỡng 0,2 dẫn trước 1 điểm, nên trước khi đổi quy trình hãy xem thêm các đợt quá khứ."),
  ],
  tuKiem: [
    [["Why avoid using 0.2 everywhere?",
      "Tại sao không mặc định chọn 0,2 cho mọi mô hình?"],
      ["That cutoff assumes reliable probabilities and particular costs. Weighting can change what a score means.",
      "Mốc đó xuất phát từ xác suất sát thực và giá lỗi cụ thể. Đổi trọng số có thể đổi nghĩa của điểm."]],
    [["What new information does duplication add?",
      "Lấy lặp tạo thêm thông tin nào?"],
      ["A copy remains the same observation. It simply appears more often during learning.",
      "Bản sao vẫn là cùng quan sát. Nó chỉ làm quan sát ấy xuất hiện thường xuyên hơn."]],
    [["Can we compare 427 directly with 698?",
      "Có so trực tiếp 427 với 698 được không?"],
      ["The batches have different sizes. Compare loss per hundred slips and inspect the absence rates too.",
      "Hai đợt có số phiếu khác nhau. Hãy quy về mỗi trăm phiếu rồi xét cả tỷ lệ vắng."]],
    [["Why avoid choosing on recall alone?",
      "Vì sao không chọn bằng recall một mình?"],
      ["Calling everyone catches every absence. It also makes the desk absorb every possible false alarm.",
      "Gọi tất cả cũng tìm được hết. Khi ấy quầy phải gánh mọi cuộc nhầm."]],
  ],
  phongVan: [
    [["How would you start on a rare event?",
      "Xử lý lớp hiếm từ đâu?"],
      ["“I would check for missing records of rare events first. Then I would ask about both error costs and try cutoffs on a separate batch.”",
      "“Tôi kiểm tra xem có bỏ ghi nhận ca hiếm không. Sau đó tôi hỏi giá của hai lỗi và thử đổi ngưỡng trên một đợt riêng.”"]],
    [["When would you thin the larger class?",
      "Khi nào lấy bớt lớp đông?"],
      ["“I would consider it if repeated similar rows made fitting slow. I would keep the evaluation mix intact and check whether less common subgroups disappear.”",
      "“Tôi cân nhắc khi quá nhiều dòng tương tự làm việc học chậm. Tôi giữ nguyên tập đánh giá và kiểm tra những nhóm ít gặp có bị mất dấu không.”"]],
  ],
  tiep: link("machine-learning", "ml-7-4-knn-svm", "7.4 — k-NN and a first look at SVM", "7.4 — k-NN và cái nhìn đầu tiên về SVM"),
  lien: [
    link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"),
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
  ],
});
