import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow desk wants to know why two groups of the same size land in different absence risk bands. A receptionist can follow a series of yes-or-no questions if we can explain where those questions came from. We’ll train a decision tree, trace the routes of two bookings and check whether giving the tree more questions actually helps.", "Quầy LabFlow muốn biết tại sao hai nhóm cùng đặt phòng cho hai người lại được xếp vào 2 mức rủi ro vắng khác nhau. Người trực ca có thể đọc được một chuỗi câu hỏi có hoặc không, miễn là ta chỉ ra máy đã học từng câu hỏi ở đâu. Trong bài này, ta sẽ dựng một cây quyết định, lần theo đường đi của hai phiếu và kiểm tra xem cho cây hỏi thêm có giúp ích không."],
  noiDung: [
    h("How does the tree choose its first question?",
      "Máy chọn câu hỏi đầu tiên thế nào?"),
    p("There are eight slips on the desk, four missed visits and four arrivals. The bookings made one, two, three and four days ahead all resulted in arrivals. Those made five, six, seven and eight days ahead were all missed. Asking whether a booking was made more than four days ahead gives us two piles, each containing just one outcome.",
      "Trên bàn có 8 phiếu, 4 lượt vắng và 4 lượt tới. 4 phiếu đặt trước 1, 2, 3 và 4 ngày đều có người tới, còn 4 phiếu đặt trước 5, 6, 7 và 8 ngày đều vắng. Nếu hỏi khách có đặt trước quá 4 ngày không, ta chia được hai chồng mà trong mỗi chồng mọi phiếu đều có cùng đáp án."),
    p("In the picture, the lower row represents arrivals and the upper row represents absences. The dashed line sits halfway between adjacent values. Every integer on the left answers yes to the question of whether the reservation was made at most four days ahead.",
      "Nhìn dãy chấm dưới đây, hàng dưới là khách tới, hàng trên là khách vắng. Vạch đứt nằm giữa hai giá trị kề nhau, nên bất kỳ số nguyên nào ở bên trái cũng trả lời có cho câu hỏi đặt trước nhiều nhất 4 ngày."),
    hinh({x:[0,9],y:[-.5,1.6],truc:["lead days","ngày đặt trước","absence","vắng"],ve:[{diem:[[1,0],[2,0],[3,0],[4,0]],chu:["present","đến"]},{diem:[[5,1],[6,1],[7,1],[8,1]],mau:"cam",chu:["absent","vắng"]},{doan:[[4.5,-.5],[4.5,1.6]],net:"dut",chu:"4.5"}]},"The cut at 4.5 separates the two outcomes perfectly.","Mốc 4,5 tách riêng hai kết quả."),
    p("Change the question to whether the booking was made at most two days ahead. The first pile still contains only arrivals, but the second mixes two arrivals with four absences. We need a numerical measure of this mixture so the tree can compare questions even when the resulting piles differ in size.",
      "Nếu đổi câu hỏi thành đặt trước nhiều nhất 2 ngày, chồng đầu vẫn toàn khách tới, nhưng chồng sau lẫn 2 lượt tới với 4 lượt vắng. Ta muốn chấm mức độ lẫn ấy bằng một con số để máy tự so các câu hỏi, kể cả khi mỗi chồng có số phiếu khác nhau."),
    p("Draw two random slips from a pile, replacing the first before drawing again. In the original pile the chance of drawing an arrival followed by an absence is one quarter. The reverse order is equally likely. Adding the two gives one half. This is called Gini impurity. A pile containing just one outcome has zero impurity.",
      "Hãy rút ngẫu nhiên hai phiếu từ cùng một chồng, mỗi lần rút xong lại trả phiếu vào. Với chồng ban đầu, khả năng rút được 1 lượt tới rồi 1 lượt vắng là 1/4, và thứ tự ngược lại cũng vậy. Cộng 2 khả năng ta được 1/2. Con số ấy gọi là độ lẫn Gini, còn với chồng chỉ có một loại thì độ lẫn bằng 0."),
    p("Try drawing from the second pile after cutting at 2.5. Of its six slips, two are arrivals and four are absences. Drawing an arrival followed by an absence has probability 2/6 × 4/6 = 2/9. The reverse order adds another 2/9, giving impurity of 4/9. The first pile contains only arrivals and contributes 0. The second holds 6/8 of the slips, so the weighted impurity is 6/8 × 4/9 = 1/3. A cut at 4.5 leaves both piles pure, reducing the original impurity from 1/2 to 0.",
      "Thử rút ở chồng sau khi chia tại mốc 2,5. Trong 6 phiếu có 2 lượt tới và 4 lượt vắng, nên cơ hội rút được khách tới rồi khách vắng là 2/6 × 4/6 = 2/9. Rút theo thứ tự ngược lại cũng được 2/9, vậy độ lẫn của chồng này là 4/9. Chồng đầu chỉ có khách tới nên đóng góp 0, còn chồng sau chiếm 6/8 số phiếu, thành ra cả bàn còn 6/8 × 4/9 = 1/3. Với mốc 4,5 thì cả hai chồng đều sạch, nên máy chọn mốc ấy để giảm độ lẫn từ 1/2 xuống 0."),
    h("Reading a fitted tree",
      "Đọc một cây đã học"),
    p("In a real ledger, one question rarely separates the outcomes so neatly. The tree keeps choosing the best question for each pile. Branches lead from the first question, called the root, to final groups, called leaves. Depth counts the splits along the longest route, so a tree of depth two needs at most two questions per booking.",
      "Trong sổ thật, một câu hỏi thường chưa tách được hai nhóm rõ như vậy. Cây tiếp tục chọn câu hỏi tốt nhất cho từng chồng, tạo thành các nhánh nối từ câu hỏi đầu gọi là gốc tới các nhóm cuối gọi là lá. Độ sâu là số lần chia trên đường dài nhất, nên cây sâu hai tầng cần nhiều nhất hai câu hỏi cho một phiếu."),
    p("For the dataset from lesson 0.1, use four fields available at booking time and the absence label. We measure AUC, the fraction of correctly ranked pairs consisting of one absence and one arrival, with half credit for ties. This lets us distinguish leaves that both predict attendance but assign different risks.",
      "Với bộ dữ liệu ở bài 0.1, ta dùng 4 cột có sẵn khi đặt và nhãn vắng. Ta đo AUC, tức tỷ lệ xếp đúng khi so điểm của 1 lượt vắng với 1 lượt tới, tính nửa điểm nếu bằng nhau. Cách chấm ấy giúp ta nhận ra khác biệt giữa hai lá dù chúng cùng chọn nhãn đến."),
    chay(`import pandas as pd
from sklearn.tree import DecisionTreeClassifier, export_text
from sklearn.metrics import roc_auc_score

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "reminder", "past_no_shows", "group_size"]]
y = d.no_show
a, b = X.iloc[:4800], X.iloc[4800:]
u, v = y.iloc[:4800], y.iloc[4800:]
for depth in (2, None):
    m = DecisionTreeClassifier(max_depth=depth, random_state=42).fit(a, u)
    print(m.get_depth(), m.get_n_leaves())
    for part, truth in [(a, u), (b, v)]:
        print(round(roc_auc_score(truth, m.predict_proba(part)[:, 1]), 3))
    if depth == 2:
        print(export_text(m, feature_names=list(X.columns), show_weights=True).strip())`, `2 4
0.62
0.607
|--- lead_days <= 11.50
|   |--- reminder <= 0.50
|   |   |--- weights: [1650.00, 438.00] class: 0
|   |--- reminder >  0.50
|   |   |--- weights: [1807.00, 242.00] class: 0
|--- lead_days >  11.50
|   |--- reminder <= 0.50
|   |   |--- weights: [214.00, 134.00] class: 0
|   |--- reminder >  0.50
|   |   |--- weights: [236.00, 79.00] class: 0
18 529
0.814
0.547`, "python"),
    p("We put lead time, reminder choice, previous absences and group size in X and keep the absence flag in y. After splitting at booking 4,800, the loop trains a tree with <code>max_depth</code> set to 2 and then removes the limit. The first line of each run shows the actual depth and leaf count. The inner loop scores training and test AUC in that order. We use <code>export_text</code> only for the smaller tree so we can follow every branch.",
      "Khi đọc sổ, ta lấy số ngày đặt trước, lựa chọn nhắc lịch, số lần từng vắng và cỡ nhóm vào X, còn y giữ dấu vắng. Sau khi chia tại lượt 4.800, vòng lặp dạy cây với <code>max_depth</code> bằng 2 rồi thử bỏ giới hạn. Dòng đầu mỗi lần cho biết cây đã hỏi sâu tới đâu và tạo bao nhiêu lá. Vòng trong chấm AUC trên phần học rồi phần kiểm tra, còn <code>export_text</code> chỉ in cây nhỏ để ta đọc được hết các nhánh."),
    p("Read from the top. A reservation made at most eleven days ahead takes the first branch. Without a reminder, it reaches the leaf with 1,650 arrivals and 438 absences. A booking made at least twelve days ahead without a reminder reaches the leaf with 214 arrivals and 134 absences. Compare the two bars showing the absence rates in those leaves.",
      "Đọc từ trên xuống, nếu đặt trước nhiều nhất 11 ngày thì đi theo nhánh đầu. Nếu không chọn nhắc lịch thì đi tiếp tới lá có 1.650 lượt tới và 438 lượt vắng. Đặt trước từ 12 ngày trở lên mà vẫn không chọn nhắc thì tới lá có 214 lượt tới và 134 lượt vắng. Hãy nhìn hai cột biểu diễn tỷ lệ vắng của chính hai lá ấy."),
    hinh({x:[0,4],y:[0,.5],truc:["leaf","lá","absence rate","tỷ lệ vắng"],tenX:[[1,["≤11 days","≤11 ngày"]],[3,["12+ days","từ 12 ngày"]]],ve:[{cot:[[1,438/2088]],chu:["early cut","tới 11"]},{cot:[[3,134/348]],mau:"cam",chu:["12+ days","từ 12"]}]},"The two leaves share a majority class but differ in risk.","Hai lá có cùng nhãn đa số nhưng tỷ lệ vắng khác nhau."),
    p("Both leaves predict attendance because arrivals outnumber absences. Yet the absence rate in the second leaf is nearly twice that of the first. If staff have time for just one reminder call, they have a reason to prioritize the booking made further in advance. The tree explains that choice with concrete counts from the ledger.",
      "Cả hai lá đều đoán khách tới vì số lượt tới nhiều hơn. Tuy vậy, tỷ lệ vắng ở lá thứ 2 gần gấp đôi lá đầu, nên nếu chỉ có một cuộc gọi nhắc, ta có lý do để ưu tiên nhóm đặt sớm hơn. Cây giúp giải thích lựa chọn ấy bằng số phiếu cụ thể trong sổ."),
    h("When a tree starts remembering individual slips",
      "Khi cây bắt đầu nhớ từng phiếu"),
    p("The unrestricted tree reaches depth 18 with 529 leaves. Training AUC rises from 0.620 to 0.814 while test AUC falls from 0.607 to 0.547. In a tiny leaf, even one unusual absence can shift the estimated rate substantially. That makes it easy for the tree to memorize quirks of the old ledger.",
      "Cây không giới hạn độ sâu đi tới 18 tầng và tạo 529 lá. Điểm học tăng từ 0,620 lên 0,814, nhưng điểm kiểm tra giảm từ 0,607 xuống 0,547. Với những lá nhỏ, chỉ một khách vắng bất thường cũng có thể làm tỷ lệ thay đổi mạnh, nên cây dễ học thuộc chi tiết của sổ cũ."),
    p("To see whether unusual visitors are driving the tree, try setting <code>min_samples_leaf</code> to 20. Even if one question isolates two visitors who both missed their bookings, the tree rejects that split because the new leaf would contain just two slips. Compare the restricted tree with the original on a reserved portion of training data. Sometimes that small group is precisely the one the desk needs to find.",
      "Muốn biết cây có đang bám vào vài khách lạ hay không, ta thử đặt <code>min_samples_leaf</code> bằng 20. Khi ấy dù chỉ cần một câu hỏi là tách được hai khách đều vắng, cây vẫn bỏ qua nếu nhánh ấy chỉ có hai phiếu. Ta dành một phần sổ học để so điểm của cây có giới hạn với cây ban đầu, vì đôi khi nhóm nhỏ ấy lại là nhóm quầy thật sự cần tìm."),
    p("A depth-two tree works well when the receptionist needs to explain a decision during a shift. There are only two questions to check. But when staff need to prioritize hundreds of calls, a single large leaf may assign the same score to thousands of bookings. To distinguish those bookings we could ask several trees for their opinions, as we’ll do in lesson 8.2.",
      "Nếu quầy muốn đọc từng quyết định ngay trong ca trực, cây hai tầng có lợi thế vì nhân viên chỉ cần tra hai câu hỏi. Nhưng nếu mục tiêu là xếp thứ tự cho hàng trăm cuộc gọi, cả một lá lớn có thể cho hàng nghìn phiếu cùng điểm. Khi đó ta cần cách phân biệt các phiếu trong lá, chẳng hạn cho nhiều cây cùng góp ý như ở bài 8.2."),
    p("Ask the receptionist whether booking eleven days ahead really differs so sharply from booking twelve days ahead. In the generator, each additional day raises the underlying risk score only slightly. The tree has to choose a boundary to group bookings together, so it creates a jump even when the underlying relationship changes gradually.",
      "Hãy thử hỏi người trực quầy xem đặt trước 11 ngày và 12 ngày có thật sự khác nhau đột ngột đến vậy không. Trong bộ sinh, mỗi ngày đặt thêm chỉ làm điểm rủi ro nhích lên 1 lượng nhỏ. Cây phải chọn một đường cắt để gom nhiều phiếu vào cùng nhóm, nên nó tạo ra bước nhảy ngay cả khi quy luật bên dưới thay đổi từ từ."),
    p("Change a few slips near the boundary and the first question may move to a different cutoff. To investigate, refit the tree on different portions of the training ledger and record whether the lead-time cutoff and the order of questions stay stable. If they shift substantially, I’d avoid turning a single tree’s boundary into a permanent policy for every visitor.",
      "Nếu đổi vài phiếu ở sát mép, câu hỏi đầu tiên có thể chuyển sang một mốc khác. Để kiểm tra, ta có thể dạy lại cây trên những phần sổ học khác nhau rồi ghi xem mốc đặt trước và thứ tự câu hỏi có giữ được hay không. Nếu chúng thay đổi nhiều, tôi sẽ tránh biến một mốc của cây thành quy định cố định cho mọi khách."),
    loi("Hearing the tree ask yes-or-no questions, a teammate assumes it can read the string <code>student</code> directly. Scikit-learn trees can handle missing numeric entries, but ordinary strings need encoding as in lesson 5.3. To retain the category names, convert the column to <code>category</code> and identify it in <code>categorical_features</code> so the tree knows it represents distinct groups.",
      "Nghe cây hỏi có hay không, có bạn tưởng cứ đưa chữ <code>student</code> vào là máy tự hiểu. Với cột số, cây scikit-learn có thể xử lý ô trống, nhưng gặp chuỗi chữ thông thường thì ta phải đổi sang số như bài 5.3. Nếu muốn giữ tên nhóm, ta có thể chuyển cột sang kiểu <code>category</code> rồi khai báo cột ấy trong <code>categorical_features</code> để cây biết đây là các nhóm riêng biệt."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create two bookings for groups of two with no prior absences and no reminder. Make the first four days ahead and the second twenty days ahead.", "Tạo hai phiếu cùng nhóm 2 người, chưa từng vắng, không chọn nhắc lịch. Phiếu đầu đặt trước 4 ngày, phiếu sau đặt trước 20 ngày."], ["Find each leaf ID, probability and predicted class. Check each result by hand against the leaf counts above.", "Tìm mã lá, xác suất và nhãn của từng phiếu. Đối chiếu bằng tay với số lượt ở hai lá vừa đọc."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.tree import DecisionTreeClassifier

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "reminder", "past_no_shows", "group_size"]]
m = DecisionTreeClassifier(max_depth=2, random_state=42)
m.fit(X.iloc[:4800], d.no_show.iloc[:4800])
probe = pd.DataFrame([[4, 0, 0, 2], [20, 0, 0, 2]], columns=X.columns)
print(m.apply(probe))
print(m.predict_proba(probe).round(3))
print(m.predict(probe))`, `[2 5]
[[0.79  0.21 ]
 [0.615 0.385]]
[0 0]`, "python"),
    p("The <code>apply</code> method returns leaf IDs 2 and 5. The probability columns correspond to attendance and absence. Dividing 438 by 2,088 and 134 by 348 gives about 0.210 and 0.385, matching the second column. Both labels are zero because attendance is still more likely.",
      "Hàm <code>apply</code> trả mã lá 2 và 5, còn hai cột xác suất lần lượt ứng với tới và vắng. Lấy 438 chia 2.088 và 134 chia 348 ta được khoảng 0,210 và 0,385, khớp cột thứ hai. Cả hai nhãn đều là 0 vì xác suất tới vẫn lớn hơn."),
  ],
  tuKiem: [
    [["Why use a threshold of 11.5 for whole days?", "Vì sao mốc 11,5 có ý nghĩa với số ngày nguyên?"],
      ["The threshold separates eleven from twelve cleanly. No booking needs to have a lead time of exactly 11.5 days.", "Mốc nằm giữa 11 và 12 nên tách hai nhóm rõ ràng. Không cần có phiếu nào đặt trước đúng 11,5 ngày."]],
    [["What does a leaf with zero impurity mean?", "Lá có độ lẫn bằng 0 nghĩa là gì?"],
      ["All training examples in that leaf share an outcome. New visitors can still differ because the original group is only a sample.", "Mọi phiếu học trong lá đều cùng đáp án. Khách mới vẫn có thể khác vì nhóm cũ chỉ là một mẫu."]],
    [["Why do two leaves with the same label have different scores?", "Vì sao hai lá cùng nhãn lại khác điểm?"],
      ["The label follows the majority while the score reflects class proportions. Both leaves have more arrivals, but their absence rates differ.", "Nhãn theo nhóm đông hơn còn điểm dựa vào tỷ lệ từng nhóm. Hai lá đều có đa số khách tới nhưng tỷ lệ vắng khác nhau."]],
    [["What is the tradeoff in increasing depth?", "Tăng độ sâu có lợi gì và hại gì?"],
      ["The tree can distinguish subtler groups. With tiny leaves, a few unusual visits can dominate predictions.", "Cây có thể tách các nhóm tinh tế hơn. Khi lá quá nhỏ, vài lượt bất thường dễ chi phối dự đoán."]],
  ],
  phongVan: [
    [["How would you explain one tree prediction?", "Anh giải thích một dự đoán của cây thế nào?"],
      ["“I’d trace the booking from the root to its leaf. I’d show the receptionist both the absence rate and the number of examples behind it.”", "“Tôi lần theo câu hỏi từ gốc tới lá của phiếu ấy. Tôi cho người trực quầy xem cả số khách và tỷ lệ vắng trong lá để họ biết dự đoán dựa trên bao nhiêu ví dụ.”"]],
    [["How would you handle a tree that memorizes training data?", "Anh xử lý cây học thuộc ra sao?"],
      ["“I’d limit depth or increase the minimum leaf size. I’d choose on validation data because training scores can rise even as ranking on new bookings deteriorates.”", "“Tôi thử giới hạn độ sâu hoặc tăng số phiếu tối thiểu ở lá. Tôi chọn bằng điểm xác nhận vì điểm học có thể tăng ngay cả khi khả năng xếp hạng khách mới giảm.”"]],
  ],
  tiep: link("machine-learning", "ml-8-2-random-forest", "8.2 — Random forests", "8.2 — Random forest"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-1-overfit-underfit", "10.1 — Overfitting vs underfitting", "10.1 — Overfitting và underfitting"), link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ")],
});
