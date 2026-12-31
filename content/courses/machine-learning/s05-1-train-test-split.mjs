import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["On Friday afternoon a teammate reports that LabFlow can predict attendance correctly nearly nine times out of ten. You ask which bookings went into that calculation and discover they came straight from the ledger used to teach the model. By the end of this lesson you’ll be able to split that ledger and explain what the resulting score tells the team about next week.", "Chiều thứ Sáu, một bạn trong đội LabFlow khoe dự đoán khách vắng đúng gần 9 lượt trên 10. Hỏi bạn ấy thử trên những lượt nào thì hoá ra đó chính là sổ đặt phòng vừa dùng để dạy máy. Bài này giúp bạn chia sổ sao cho khi báo điểm, cả đội biết con số ấy nói được gì về tuần tới."],
  noiDung: [
    h("Opening the ledger twice",
      "Hai lần mở sổ"),
    p("Imagine ten booking slips on the counter, each showing how far ahead the room was reserved. Someone stamps each slip with the attendance outcome after the session. You can let a trainee study eight slips and keep the last two face down until the trainee commits to a rule. With only two questions, a single correct guess changes the score by fifty percentage points, so you’ll want a larger exam.",
      "Giả sử ở quầy có 10 phiếu, mỗi phiếu ghi số ngày đặt trước và cuối buổi mới có thêm dấu vắng hay đến. Nếu nhờ người mới học việc nhìn 8 phiếu đầu để tìm cách đoán, bạn sẽ úp hai phiếu cuối xuống cho tới khi người ấy chốt cách làm. Lúc lật lên, mỗi phiếu đoán đúng đáng giá 1/2 số điểm, nên ta cần nhiều phiếu hơn trước khi tin vào kết quả."),
    p("The examples used for learning form the <strong>training set</strong>, often called train. The reserved examples form the <strong>test set</strong>. Each dot below represents a slip in ledger order. Look at the gap between slips eight and nine to see where the trainee has to stop reading.",
      "Phần dùng để học gọi là tập huấn luyện, hay <strong>train</strong>, còn phần cất riêng để chấm gọi là tập kiểm tra, hay <strong>test</strong>. Trên hình, mỗi chấm là một phiếu theo thứ tự ghi sổ, bạn nhìn chỗ ngắt giữa phiếu 8 và 9 để thấy lúc nào người học phải dừng."),
    hinh({x:[0,11],y:[0,3],truc:["booking","phiếu","",""],ve:[{diem:Array.from({length:8},(_,i)=>[i+1,1]),chu:"train"},{diem:[[9,1],[10,1]],mau:"cam",chu:"test"},{doan:[[8.5,0],[8.5,3]],net:"dut"}]},"Eight practice slips and two reserved slips.","8 phiếu học và hai phiếu để riêng."),
    p("Move the divider left and you gain test questions at the expense of training examples. In the dataset from lesson 0.1, reserving one fifth of the 6,000 bookings gives us 1,200 questions. That fraction is a choice for this experiment. If only a handful of people miss their appointments each month, we also need to count how many absences we can actually study in the held-out portion.",
      "Dời đường ngắt sang trái thì có thêm câu để chấm nhưng bớt ví dụ cho máy học. Với bộ dữ liệu ở bài 0.1, dành 1/5 trong 6.000 lượt là có 1.200 câu để chấm. Tỷ lệ ấy chỉ là lựa chọn cho lần thử này, vì nếu mỗi tháng chỉ có vài lượt vắng thì ta còn phải đếm xem phần kiểm tra có đủ lượt vắng để xem xét riêng hay không."),
    h("A random split reveals memorization",
      "Chia ngẫu nhiên để thấy chuyện học thuộc"),
    p("We’ll try a decision tree, a model that learns a sequence of yes-or-no questions and makes a prediction for each resulting group. It might ask whether the booking was made more than a week ahead and then whether anyone in that group had missed a previous session. Given enough questions, it can isolate a tiny group whose members all happened to miss their appointments in the old ledger.",
      "Ta thử một cây quyết định, tức là máy tự tìm các câu hỏi có hoặc không để tách phiếu thành từng nhóm rồi đoán theo nhóm. Chẳng hạn nó hỏi khách đặt trước quá 1 tuần không, rồi trong nhóm đặt sớm lại hỏi khách từng vắng chưa. Càng cho hỏi sâu, cây càng dễ tách riêng một nhóm nhỏ mà trong sổ cũ tình cờ ai cũng vắng."),
    p("Open <code>bookings.csv</code> and put four facts available at the desk in X. Lead time, start hour, group size and previous absences are our features, the clues the tree can use. The answer goes into y, where <code>no_show</code> labels a missed visit 1 and an arrival 0. If we shuffle these tables independently, a customer could end up with somebody else’s outcome.",
      "Khi mở <code>bookings.csv</code>, ta tách 4 cột mà quầy có thể đọc lúc nhận phiếu vào bảng X. Đó là số ngày đặt trước, giờ bắt đầu, cỡ nhóm và số lần từng vắng, gọi chung là đặc trưng vì máy dựa vào chúng để đoán. Cột <code>no_show</code> đứng riêng trong y, mỗi dòng ghi nhãn 1 nếu khách vắng, 0 nếu khách tới. Nếu xáo mỗi bảng riêng, rất có thể ta sẽ dạy máy bằng đáp án của người khác."),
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
    p("That’s why we pass X and y together to <code>train_test_split</code>. The argument <code>test_size=0.2</code> reserves 1,200 bookings for grading. With <code>stratify=y</code>, the absence proportions come out close at 0.187 and 0.188. We set <code>random_state</code> to 42 so a teammate working with the same input and environment can reproduce the shuffle.",
      "Vì thế ta đưa X và y vào cùng lệnh <code>train_test_split</code>. Phần <code>test_size=0.2</code> dành 1.200 phiếu để chấm, còn <code>stratify=y</code> dàn đều tỷ lệ vắng nên khi in ra, phần học có 0,187 và phần kiểm tra có 0,188. Muốn đồng đội nhận đúng các phiếu như mình khi chạy lại trên cùng dữ liệu, ta ghi số 42 vào <code>random_state</code> để lặp lại cách xáo."),
    p("Read the four return values in order. The tables a and b contain the bookings, and u and v contain their respective answers. Inside the loop, <code>fit</code> sees only a and u. The two calls to <code>score</code> measure accuracy, the fraction of correct predictions, on each portion. Compare the training bar on the left of each pair with the test bar on its right as the depth limit changes.",
      "Đọc từ trái sang phải, a và b là hai bảng phiếu, u và v là đáp án đi kèm. Trong vòng lặp, <code>fit</code> chỉ được xem a và u, còn <code>score</code> đếm tỷ lệ đoán đúng, gọi là accuracy, trên từng phần. Nhìn từng cặp cột, bạn sẽ thấy điểm học ở trái và điểm kiểm tra ở phải cách nhau bao xa khi ta đổi giới hạn độ sâu."),
    hinh({x:[0,7],y:[0,100],truc:["tree","cây","%","%"],tenX:[[1,"train"],[2,"test"],[4,"train"],[5,"test"]],ve:[{cot:[[1,87.4],[4,81.4]],chu:"train"},{cot:[[2,77],[5,81.4]],mau:"cam",chu:"test"}]},"Unlimited depth on the left, depth three on the right.","Cây không giới hạn độ sâu ở trái, cây sâu ba tầng ở phải."),
    p("The first tree can keep splitting until its stopping rules apply. It gets 87.4% right on familiar slips and just 77% on new ones. The second tree can ask at most three questions along any one path, and its scores agree to three decimal places. The large gap for the deep tree suggests <strong>overfitting</strong>, where the model learns peculiarities of the training examples that fail to carry over.",
      "Cây đầu được phép hỏi tới khi không chia thêm được theo luật dừng của nó, nên trên sổ cũ đúng 87,4% mà sang sổ mới chỉ còn 77%. Cây thứ 2 chỉ được hỏi tối đa ba lần trên một đường đi, cho 2 điểm bằng nhau sau khi làm tròn. Đó là dấu hiệu cây sâu đã học quá sát những chuyện riêng của tập học, hiện tượng gọi là <strong>overfitting</strong>."),
    p("The last line subtracts the absence rate from 1 to score the always-attend rule. That baseline gets 975 bookings right, about 81.2%, against 977 for the depth-three tree. What did those two extra correct answers buy the desk? The shallow tree flags just 2 of the 225 absences, both correctly. The deep tree flags 117 bookings and catches 33 absences. Despite lower accuracy it finds more people to remind, at the cost of calling 84 visitors who attended anyway.",
      "Dòng cuối lấy 1 trừ tỷ lệ vắng để tính điểm của cách đoán ai cũng tới. Mốc so sánh này gọi là baseline, đúng 975 lượt, tức khoảng 81,2%, trong khi cây sâu ba tầng đúng 977 lượt. Vậy 2 lượt hơn ấy có giúp quầy tìm ra khách cần nhắc không? Trong 225 lượt vắng, cây nông chỉ báo được 2 lượt và đều trúng, còn cây sâu báo 117 lượt, trúng 33. Nếu cần gọi nhắc, cây có điểm thấp hơn lại tìm được nhiều người hơn, đổi lại nhân viên phải gọi cả 84 khách vốn vẫn tới."),
    h("Choose the split for the intended user",
      "Chọn cách chia theo người sẽ dùng kết quả"),
    p("Suppose the desk wants to know how well the model will handle returning visitors next week. Reserve later bookings for testing. A shuffle could teach the model on an October booking and grade it on a March booking, even though October was still in the future for the March receptionist. For a service aimed at first-time visitors, you would also keep all slips belonging to a single person on one side of the split.",
      "Nếu quầy chỉ muốn biết máy xử lý được khách quen vào tuần tới hay không, hãy để lượt đặt muộn hơn ở phần kiểm tra. Khi xáo ngẫu nhiên, máy có thể học trên 1 lượt tháng 10 rồi được chấm bằng 1 lượt tháng 3, dù lúc tháng 3 nhân viên chưa thể biết chuyện tháng 10. Với khách mới hoàn toàn, ta còn phải giữ mọi phiếu của cùng một người về cùng một phía."),
    p("The same issue crops up when evaluating a large language model for customer support. A visitor might send the same question by email and through a chat window. Splitting individual messages at random can put the resolution of a case in training and the original question in testing. Grouping the whole case together lets you measure performance on genuinely new requests.",
      "Chuyện này cũng xảy ra khi chấm một mô hình ngôn ngữ lớn trả lời câu hỏi hỗ trợ. Một khách có thể gửi cùng thắc mắc qua cả email lẫn cửa sổ trò chuyện, nên chia từng tin nhắn ngẫu nhiên dễ để lời giải của cùng 1 vụ việc lọt vào phần học. Giữ cả vụ việc cùng nhau giúp đo được khả năng xử lý một yêu cầu mới."),
    p("Before sending the report, save the booking IDs for each partition and check their intersection. If an ID appears twice, inspect both rows to see whether they are copies or whether they describe two devices reserved under a single booking. Deleting one row in the latter case would throw away useful information. Instead, combine the devices into one booking record before you split the ledger.",
      "Một cách kiểm nhanh trước khi gửi báo cáo là ghi lại mã lượt đặt của hai phần rồi tìm giao giữa chúng. Nếu có 1 mã trùng, hãy mở cả hai dòng xem đó là bản sao hay hai dòng thiết bị đi kèm cùng 1 lượt đặt. Với trường hợp thứ 2, xoá một dòng sẽ làm mất thông tin, nên ta cần gom các thiết bị về cùng một phiếu trước khi chia."),
    p("What if every booking ID is unique? Two slips from the same visitor may still look similar enough for the model to recognize a familiar pattern in their history. That’s reasonable for a desk serving returning visitors, provided the history includes only sessions that had already ended when the booking was made. Record both the unit of splitting and the time at which the information was available.",
      "Còn nếu mã lượt đều khác nhau thì sao? Hai phiếu của cùng một người vẫn có thể giống nhau tới mức máy nhận ra khách quen nhờ lịch sử đặt phòng. Điều đó hợp lý khi quầy phục vụ khách quay lại, miễn là lịch sử chỉ tính những buổi đã kết thúc trước lúc đặt, nên trong báo cáo ta ghi cả đơn vị chia lẫn thời điểm lấy dữ liệu."),
    loi("A teammate tries ten random seeds and reports the best run, believing that more runs make the estimate more trustworthy. The test data have now helped select the result, making the report optimistic. To choose depth, reserve a separate portion of the training data for that decision, called a validation set, and open the test set after the choice is final.",
      "Có người thử 10 số ngẫu nhiên rồi báo lần được điểm cao nhất vì nghĩ đã chạy nhiều thì kết quả đáng tin hơn. Lúc ấy tập kiểm tra đã góp phần chọn kết quả, nên điểm báo cáo dễ lạc quan. Khi cần chọn độ sâu, hãy chừa thêm một phần trong tập học để thử, gọi là tập xác nhận, rồi chỉ mở tập kiểm tra sau khi chốt."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Spend ten minutes checking the ledger order, then train on the first 4,800 bookings and test on the rest. Record the two timestamps at the boundary and count visitors who appear on both sides.", "Dành 10 phút kiểm thứ tự thời gian của sổ, rồi giữ 4.800 lượt đầu để học và phần sau để kiểm tra. Ghi lại hai mốc sát đường chia và đếm số khách xuất hiện ở cả hai bên."], ["Run the depth-three tree and the always-attend rule again. Write two sentences for the manager explaining which decision this evaluation can inform.", "Chạy lại cây sâu ba tầng và luật đoán tất cả đều tới. Viết hai câu cho người quản lý về việc nên dùng kết quả này để quyết định chuyện gì."],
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
    p("This time <code>sort_values</code> puts the ledger in booking order before we cut X and y at row 4,800. The printed timestamps are 80 minutes apart. Intersecting the two sets of visitor IDs reveals 565 people on both sides. On later bookings, the depth-three tree scores 0.776 against a baseline of 0.808. If the desk wants the most correct answers, I’d keep the simple rule. To evaluate first-time visitors, I’d split by person.",
      "Lần này <code>sort_values</code> xếp sổ theo giờ đặt trước khi ta cắt cả X lẫn y ở dòng 4.800. Hai mốc in ra cách nhau 80 phút, còn dấu giao giữa hai tập mã khách cho thấy có 565 người xuất hiện ở cả hai phía. Với những phiếu muộn hơn, cây sâu ba tầng chỉ đạt 0,776 so với mốc 0,808, nên nếu mục tiêu là đoán đúng nhiều lượt nhất, tôi sẽ giữ luật đơn giản. Muốn biết máy làm được gì với khách mới, ta cần chia theo người."),
  ],
  tuKiem: [
    [["Why split X and y in one call?", "Vì sao chia X và y trong cùng một lệnh?"],
      ["Each feature row needs the outcome of that particular booking. Independent shuffles could pair a visitor with somebody else’s result.", "Mỗi dòng đặc trưng cần đi đúng với dấu vắng của lượt ấy. Xáo hai bảng riêng dễ ghép khách này với kết quả của khách khác."]],
    [["Does setting the seed to 42 improve accuracy?", "Đặt 42 có giúp cây đoán đúng hơn không?"],
      ["The seed makes the split repeatable without guaranteeing quality. A different split can produce a different score because the graded examples change.", "Số ấy giúp tái lập phép chia chứ không bảo đảm chất lượng. Một phép chia khác có thể cho điểm khác vì các phiếu được chấm đã đổi."]],
    [["Do matching scores justify choosing the tree?", "2 điểm bằng nhau có đủ để chọn cây không?"],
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
