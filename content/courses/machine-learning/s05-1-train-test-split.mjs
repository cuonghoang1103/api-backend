import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["On Friday afternoon a teammate reports that LabFlow can predict attendance correctly nearly nine times out of ten. You ask which bookings went into that calculation and discover they came straight from the ledger used to teach the model. By the end of this lesson you’ll be able to split that ledger and explain what the resulting score tells the team about next week.", "Chiều thứ Sáu, một bạn trong đội LabFlow khoe dự đoán khách vắng đúng gần chín lượt trên mười. Hỏi bạn ấy thử trên những lượt nào thì hoá ra đó chính là sổ đặt phòng vừa dùng để dạy máy. Bài này giúp bạn chia sổ sao cho khi báo điểm, cả đội biết con số ấy nói được gì về tuần tới."],
  noiDung: [
    h("Opening the ledger twice",
      "Hai lần mở sổ"),
    p("Imagine ten booking slips on the counter, each showing how far ahead the room was reserved. Someone stamps each slip with the attendance outcome after the session. You can let a trainee study eight slips and keep the last two face down until the trainee commits to a rule. With only two questions, a single correct guess changes the score by fifty percentage points, so you’ll want a larger exam.",
      "Giả sử ở quầy có mười phiếu, mỗi phiếu ghi số ngày đặt trước và cuối buổi mới có thêm dấu vắng hay đến. Nếu nhờ người mới học việc nhìn tám phiếu đầu để tìm cách đoán, bạn sẽ úp hai phiếu cuối xuống cho tới khi người ấy chốt cách làm. Lúc lật lên, mỗi phiếu đoán đúng đáng giá một nửa số điểm, nên ta cần nhiều phiếu hơn trước khi tin vào kết quả."),
    p("The examples used for learning form the <strong>training set</strong>, often called train. The reserved examples form the <strong>test set</strong>. Each dot below represents a slip in ledger order. Look at the gap between slips eight and nine to see where the trainee has to stop reading.",
      "Phần dùng để học gọi là tập huấn luyện, hay <strong>train</strong>, còn phần cất riêng để chấm gọi là tập kiểm tra, hay <strong>test</strong>. Trên hình, mỗi chấm là một phiếu theo thứ tự ghi sổ, bạn nhìn chỗ ngắt giữa phiếu tám và chín để thấy lúc nào người học phải dừng."),
    hinh({x:[0,11],y:[0,3],truc:["booking","phiếu","",""],ve:[{diem:Array.from({length:8},(_,i)=>[i+1,1]),chu:"train"},{diem:[[9,1],[10,1]],mau:"cam",chu:"test"},{doan:[[8.5,0],[8.5,3]],net:"dut"}]},"Eight practice slips and two reserved slips.","Tám phiếu học và hai phiếu để riêng."),
    p("Move the divider left and you gain test questions at the expense of training examples. In the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), reserving one fifth of the 6,000 bookings gives us 1,200 questions. That fraction is a choice for this experiment. If only a handful of people miss their appointments each month, we also need to count how many absences we can actually study in the held-out portion.",
      "Dời đường ngắt sang trái thì có thêm câu để chấm nhưng bớt ví dụ cho máy học. Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), dành một phần năm trong 6.000 lượt là có 1.200 câu để chấm. Tỷ lệ ấy chỉ là lựa chọn cho lần thử này, vì nếu mỗi tháng chỉ có vài lượt vắng thì ta còn phải đếm xem phần kiểm tra có đủ lượt vắng để xem xét riêng hay không."),
    h("A random split reveals memorization",
      "Chia ngẫu nhiên để thấy chuyện học thuộc"),
    p("We’ll try a decision tree, a model that learns a sequence of yes-or-no questions and makes a prediction for each resulting group. It might ask whether the booking was made more than a week ahead and then whether anyone in that group had missed a previous session. Given enough questions, it can isolate a tiny group whose members all happened to miss their appointments in the old ledger.",
      "Ta thử một cây quyết định, tức là máy tự tìm các câu hỏi có hoặc không để tách phiếu thành từng nhóm rồi đoán theo nhóm. Chẳng hạn nó hỏi khách đặt trước quá một tuần không, rồi trong nhóm đặt sớm lại hỏi khách từng vắng chưa. Càng cho hỏi sâu, cây càng dễ tách riêng một nhóm nhỏ mà trong sổ cũ tình cờ ai cũng vắng."),
    p("In the code, X holds the features, the information available to make a prediction. The target y contains the answer for each row, with 1 indicating an absence. Passing both objects to the splitting function keeps each slip paired with its outcome. The first two return values are the training and test tables, followed by their respective answers.",
      "Trong mã, X là bảng đặc trưng, tức những thông tin dùng để đoán, còn y là nhãn cần đoán, với 1 nghĩa là vắng. Hàm chia nhận cả hai cùng lúc để mỗi phiếu đi cùng đáp án của nó. Hai giá trị đầu trả về là bảng học và bảng kiểm tra, hai giá trị sau là đáp án tương ứng."),
    chay(`import pandas as pd
from sklearn.model_selection import train_test_split
from sklearn.tree import DecisionTreeClassifier

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "start_hour", "group_size", "past_no_shows"]]
y = d.no_show
a, b, u, v = train_test_split(X, y, test_size=0.2, random_state=42, stratify=y)
print(len(a), len(b), round(u.mean(), 3), round(v.mean(), 3))
for depth in (None, 3):
    tree = DecisionTreeClassifier(max_depth=depth, random_state=42).fit(a, u)
    print(depth, round(tree.score(a, u), 3), round(tree.score(b, v), 3))
print("always present", round(1 - v.mean(), 3))`, `4800 1200 0.187 0.188
None 0.874 0.77
3 0.814 0.814
always present 0.812`, "python"),
    p("The argument <code>stratify=y</code> keeps the absence proportions close, which explains the two values near 0.19 after the row counts. The integer 42 in <code>random_state</code> lets you repeat the shuffle with the same input and environment. Inside the loop, <code>fit</code> teaches the tree using a and u. For this classifier, <code>score</code> reports accuracy, the fraction of correct predictions, first on training rows and then on test rows.",
      "Tham số <code>stratify=y</code> giữ tỷ lệ vắng ở hai phần gần bằng nhau, nên hai số đầu sau kích thước đều xấp xỉ 0,19. Số 42 ở <code>random_state</code> giúp lặp lại cách xáo khi dữ liệu và môi trường giữ nguyên. Trong vòng lặp, <code>fit</code> dạy cây trên a và u, còn <code>score</code> tính tỷ lệ đoán đúng, gọi là accuracy, lần lượt trên hai phần."),
    p("Each pair of bars belongs to one tree, with the training score on the left. Before looking for the tallest bar, compare the gap within each pair.",
      "Mỗi cặp cột dưới đây ứng với một cây, trong đó cột bên trái là điểm học. Hãy nhìn khoảng cách trong từng cặp trước khi nhìn cột nào cao nhất."),
    hinh({x:[0,7],y:[0,100],truc:["tree","cây","%","%"],ve:[{cot:[[1,87.4],[4,81.4]],chu:"train"},{cot:[[2,77],[5,81.4]],mau:"cam",chu:"test"}]},"Unlimited depth on the left, depth three on the right.","Cây không giới hạn độ sâu ở trái, cây sâu ba tầng ở phải."),
    p("The first tree can keep splitting until its stopping rules apply. It gets 87.4% right on familiar slips and just 77% on new ones. The second tree can ask at most three questions along any one path, and its scores agree to three decimal places. The large gap for the deep tree suggests <strong>overfitting</strong>, where the model learns peculiarities of the training examples that fail to carry over.",
      "Cây đầu được phép hỏi tới khi không chia thêm được theo luật dừng của nó, nên trên sổ cũ đúng 87,4% mà sang sổ mới chỉ còn 77%. Cây thứ hai chỉ được hỏi tối đa ba lần trên một đường đi, cho hai điểm bằng nhau sau khi làm tròn. Đó là dấu hiệu cây sâu đã học quá sát những chuyện riêng của tập học, hiện tượng gọi là <strong>overfitting</strong>."),
    p("There’s a catch. Guessing that everyone will attend gets 81.2% right, just two tenths of a percentage point behind the shallow tree. This simple rule is our baseline, a reference that makes the headline score much easier to interpret. To know whether the tree helps staff identify people who need a reminder, we have to count missed appointments separately.",
      "Nhưng nếu cứ đoán ai cũng tới thì đúng 81,2%, chỉ kém cây nông hai phần nghìn. Cách đoán dễ nhất này là mốc so sánh, hay baseline, giúp đội nhận ra rằng một điểm đẹp chưa chắc đã giúp tìm ra người cần nhắc. Muốn biết cây bắt được bao nhiêu người vắng, ta phải đếm riêng những lượt ấy."),
    h("Choose the split for the intended user",
      "Chọn cách chia theo người sẽ dùng kết quả"),
    p("Suppose the desk wants to know how well the model will handle returning visitors next week. Reserve later bookings for testing. A shuffle could teach the model on an October booking and grade it on a March booking, even though October was still in the future for the March receptionist. For a service aimed at first-time visitors, you would also keep all slips belonging to a single person on one side of the split.",
      "Nếu quầy chỉ muốn biết máy xử lý được khách quen vào tuần tới hay không, hãy để lượt đặt muộn hơn ở phần kiểm tra. Khi xáo ngẫu nhiên, máy có thể học trên một lượt tháng mười rồi được chấm bằng một lượt tháng ba, dù lúc tháng ba nhân viên chưa thể biết chuyện tháng mười. Với khách mới hoàn toàn, ta còn phải giữ mọi phiếu của cùng một người về cùng một phía."),
    p("The same issue crops up when evaluating a large language model for customer support. A visitor might send the same question by email and through a chat window. Splitting individual messages at random can put the resolution of a case in training and the original question in testing. Grouping the whole case together lets you measure performance on genuinely new requests.",
      "Chuyện này cũng xảy ra khi chấm một mô hình ngôn ngữ lớn trả lời câu hỏi hỗ trợ. Một khách có thể gửi cùng thắc mắc qua cả email lẫn cửa sổ trò chuyện, nên chia từng tin nhắn ngẫu nhiên dễ để lời giải của cùng một vụ việc lọt vào phần học. Giữ cả vụ việc cùng nhau giúp đo được khả năng xử lý một yêu cầu mới."),
    p("Before sending the report, save the booking IDs for each partition and check their intersection. If an ID appears twice, inspect both rows to see whether they are copies or whether they describe two devices reserved under a single booking. Deleting one row in the latter case would throw away useful information. Instead, combine the devices into one booking record before you split the ledger.",
      "Một cách kiểm nhanh trước khi gửi báo cáo là ghi lại mã lượt đặt của hai phần rồi tìm giao giữa chúng. Nếu có một mã trùng, hãy mở cả hai dòng xem đó là bản sao hay hai dòng thiết bị đi kèm cùng một lượt đặt. Với trường hợp thứ hai, xoá một dòng sẽ làm mất thông tin, nên ta cần gom các thiết bị về cùng một phiếu trước khi chia."),
    p("What if every booking ID is unique? Two slips from the same visitor may still look similar enough for the model to recognize a familiar pattern in their history. That’s reasonable for a desk serving returning visitors, provided the history includes only sessions that had already ended when the booking was made. Record both the unit of splitting and the time at which the information was available.",
      "Còn nếu mã lượt đều khác nhau thì sao? Hai phiếu của cùng một người vẫn có thể giống nhau tới mức máy nhận ra khách quen nhờ lịch sử đặt phòng. Điều đó hợp lý khi quầy phục vụ khách quay lại, miễn là lịch sử chỉ tính những buổi đã kết thúc trước lúc đặt, nên trong báo cáo ta ghi cả đơn vị chia lẫn thời điểm lấy dữ liệu."),
    loi("A teammate tries ten random seeds and reports the best run, believing that more runs make the estimate more trustworthy. The test data have now helped select the result, making the report optimistic. To choose depth, reserve a separate portion of the training data for that decision, called a validation set, and open the test set after the choice is final.",
      "Có người thử mười số ngẫu nhiên rồi báo lần được điểm cao nhất vì nghĩ đã chạy nhiều thì kết quả đáng tin hơn. Lúc ấy tập kiểm tra đã góp phần chọn kết quả, nên điểm báo cáo dễ lạc quan. Khi cần chọn độ sâu, hãy chừa thêm một phần trong tập học để thử, gọi là tập xác nhận, rồi chỉ mở tập kiểm tra sau khi chốt."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Spend ten minutes checking the ledger order, then train on the first 4,800 bookings and test on the rest. Record the two timestamps at the boundary and count visitors who appear on both sides.", "Dành mười phút kiểm thứ tự thời gian của sổ, rồi giữ 4.800 lượt đầu để học và phần sau để kiểm tra. Ghi lại hai mốc sát đường chia và đếm số khách xuất hiện ở cả hai bên."], ["Run the depth-three tree and the always-attend rule again. Write two sentences for the manager explaining which decision this evaluation can inform.", "Chạy lại cây sâu ba tầng và luật đoán tất cả đều tới. Viết hai câu cho người quản lý về việc nên dùng kết quả này để quyết định chuyện gì."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.tree import DecisionTreeClassifier

d = pd.read_csv("bookings.csv").sort_values("created_at")
X = d[["lead_days", "start_hour", "group_size", "past_no_shows"]]
y = d.no_show
a, b = X.iloc[:4800], X.iloc[4800:]
u, v = y.iloc[:4800], y.iloc[4800:]
print(d.created_at.iloc[4799:4801].tolist())
print(len(set(d.user_id.iloc[:4800]) & set(d.user_id.iloc[4800:])))
tree = DecisionTreeClassifier(max_depth=3, random_state=42).fit(a, u)
print(round(tree.score(b, v), 3), round(1 - v.mean(), 3))`, `['2026-09-28 21:40', '2026-09-28 23:00']
565
0.776 0.808`, "python"),
    p("The two boundary bookings are 80 minutes apart. Intersecting the sets of user IDs reveals 565 returning visitors. At 0.776 versus 0.808, I would keep the simple rule if the goal were to maximize correct guesses under this evaluation. For a first-time visitor service I would redesign the split around people.",
      "Hai lượt sát mốc cách nhau 80 phút, còn phép giao hai tập mã khách cho thấy 565 người có mặt ở cả hai phía. Điểm 0,776 thấp hơn mốc 0,808, nên với cách chấm này tôi chưa giao cây nhiệm vụ đoán đúng nhiều lượt hơn luật đơn giản. Nếu cần tìm khách mới, tôi sẽ thiết kế lại phép chia theo người."),
  ],
  tuKiem: [
    [["Why split X and y in one call?", "Vì sao chia X và y trong cùng một lệnh?"],
      ["Each feature row needs the outcome of that particular booking. Independent shuffles could pair a visitor with somebody else’s result.", "Mỗi dòng đặc trưng cần đi đúng với dấu vắng của lượt ấy. Xáo hai bảng riêng dễ ghép khách này với kết quả của khách khác."]],
    [["Does setting the seed to 42 improve accuracy?", "Đặt 42 có giúp cây đoán đúng hơn không?"],
      ["The seed makes the split repeatable without guaranteeing quality. A different split can produce a different score because the graded examples change.", "Số ấy giúp tái lập phép chia chứ không bảo đảm chất lượng. Một phép chia khác có thể cho điểm khác vì các phiếu được chấm đã đổi."]],
    [["Do matching scores justify choosing the tree?", "Hai điểm bằng nhau có đủ để chọn cây không?"],
      ["Both scores could be poor or merely match a trivial rule. Check the baseline and the desk’s objective before choosing.", "Cả hai có thể cùng thấp hoặc chỉ ngang luật đơn giản. Cần xem mốc so sánh và mục tiêu của quầy trước khi chọn."]],
    [["When should you split by visitor ID?", "Khi nào nên chia theo mã khách?"],
      ["To evaluate service for unseen visitors, keep each person’s bookings together. Otherwise the model can benefit from having already encountered that person.", "Khi muốn kiểm tra khả năng phục vụ người chưa từng gặp, mọi lượt của một người phải ở cùng phía. Nếu tách ra, máy có thể tận dụng thông tin về chính người ấy."]],
  ],
  phongVan: [
    [["How would you explain the gap between 87.4% and 77%?", "Anh sẽ giải thích chênh lệch 87,4% và 77% thế nào?"],
      ["“I suspect the tree is memorizing small groups in the old ledger. I’d limit depth using validation data and check whether the gap closes and the score beats a simple rule.”", "“Tôi nghi cây đang học thuộc các nhóm nhỏ trong sổ cũ. Tôi sẽ thử giới hạn độ sâu trên tập xác nhận rồi kiểm tra xem khoảng cách có thu hẹp và điểm có vượt luật đơn giản không.”"]],
    [["Why avoid shuffling for next week’s forecast?", "Vì sao anh không xáo sổ cho bài toán tuần tới?"],
      ["“I want to recreate what the receptionist knew at decision time. If the model has learned from next month, the score for this week answers a different question.”", "“Tôi muốn dựng lại lúc nhân viên phải quyết định. Nếu máy đã học từ tháng sau, con số chấm cho tuần này sẽ trả lời một câu hỏi khác.”"]],
  ],
  tiep: link("machine-learning", "ml-5-2-fit-predict", "5.2 — The fit/predict/transform API", "5.2 — API fit/predict/transform"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-2-cross-validation", "10.2 — Cross-validation", "10.2 — Cross-validation (kiểm chứng chéo)"), link("machine-learning", "ml-10-7-chuoi-thoi-gian", "10.7 — Machine learning on time series: lag features, time-based splits and leakage from the future", "10.7 — Machine learning trên chuỗi thời gian: đặc trưng trễ, chia theo thời gian và rò rỉ từ tương lai")],
});
