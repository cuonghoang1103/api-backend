import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow desk wants to know why two groups of the same size land in different absence risk bands. A receptionist can follow a series of yes-or-no questions if we can explain where those questions came from. We’ll train a decision tree, trace the routes of two bookings and check whether giving the tree more questions actually helps.", "Quầy LabFlow muốn biết tại sao hai nhóm cùng đặt phòng cho hai người lại được xếp vào hai mức rủi ro vắng khác nhau. Người trực ca có thể đọc được một chuỗi câu hỏi có hoặc không, miễn là ta chỉ ra máy đã học từng câu hỏi ở đâu. Trong bài này, ta sẽ dựng một cây quyết định, lần theo đường đi của hai phiếu và kiểm tra xem cho cây hỏi thêm có giúp ích không."],
  noiDung: [
    h("How does the tree choose its first question?",
      "Máy chọn câu hỏi đầu tiên thế nào?"),
    p("There are eight slips on the desk, four missed visits and four arrivals. The bookings made one, two, three and four days ahead all resulted in arrivals. Those made five, six, seven and eight days ahead were all missed. Asking whether a booking was made more than four days ahead gives us two piles, each containing just one outcome.",
      "Trên bàn có tám phiếu, bốn lượt vắng và bốn lượt tới. Bốn phiếu đặt trước một, hai, ba và bốn ngày đều có người tới, còn bốn phiếu đặt trước năm, sáu, bảy và tám ngày đều vắng. Nếu hỏi khách có đặt trước quá bốn ngày không, ta chia được hai chồng mà trong mỗi chồng mọi phiếu đều có cùng đáp án."),
    p("In the picture, the lower row represents arrivals and the upper row represents absences. The dashed line sits halfway between adjacent values. Every integer on the left answers yes to the question of whether the reservation was made at most four days ahead.",
      "Nhìn dãy chấm dưới đây, hàng dưới là khách tới, hàng trên là khách vắng. Vạch đứt nằm giữa hai giá trị kề nhau, nên bất kỳ số nguyên nào ở bên trái cũng trả lời có cho câu hỏi đặt trước nhiều nhất bốn ngày."),
    hinh({x:[0,9],y:[-.5,1.6],truc:["lead days","ngày đặt trước","absence","vắng"],ve:[{diem:[[1,0],[2,0],[3,0],[4,0]],chu:["present","đến"]},{diem:[[5,1],[6,1],[7,1],[8,1]],mau:"cam",chu:["absent","vắng"]},{doan:[[4.5,-.5],[4.5,1.6]],net:"dut",chu:"4.5"}]},"The cut at 4.5 separates the two outcomes perfectly.","Mốc 4,5 tách riêng hai kết quả."),
    p("Change the question to whether the booking was made at most two days ahead. The first pile still contains only arrivals, but the second mixes two arrivals with four absences. We need a numerical measure of this mixture so the tree can compare questions even when the resulting piles differ in size.",
      "Nếu đổi câu hỏi thành đặt trước nhiều nhất hai ngày, chồng đầu vẫn toàn khách tới, nhưng chồng sau lẫn hai lượt tới với bốn lượt vắng. Ta muốn chấm mức độ lẫn ấy bằng một con số để máy tự so các câu hỏi, kể cả khi mỗi chồng có số phiếu khác nhau."),
    p("Draw two random slips from a pile, replacing the first before drawing again. In the original pile the chance of drawing an arrival followed by an absence is one quarter. The reverse order is equally likely. Adding the two gives one half. This is called Gini impurity. A pile containing just one outcome has zero impurity.",
      "Hãy rút ngẫu nhiên hai phiếu từ cùng một chồng, mỗi lần rút xong lại trả phiếu vào. Với chồng ban đầu, khả năng rút được một lượt tới rồi một lượt vắng là một phần tư, và thứ tự ngược lại cũng vậy. Cộng hai khả năng ta được một nửa. Con số ấy gọi là độ lẫn Gini, còn với chồng chỉ có một loại thì độ lẫn bằng không."),
    p("For the two-day question, the second pile contains one third arrivals and two thirds absences. Each mixed order has probability two ninths, giving four ninths together. That pile holds six of the eight slips, so the weighted impurity after splitting is one third. The tree prefers 4.5 because it reduces impurity from one half to zero, a larger drop than the cut at 2.5.",
      "Với câu hỏi hai ngày, chồng sau có một phần ba khách tới và hai phần ba khách vắng. Hai thứ tự khác nhau mỗi thứ có khả năng hai phần chín, cộng lại thành bốn phần chín. Chồng này chiếm sáu trong tám phiếu nên mức lẫn chung sau khi chia là một phần ba. Máy chọn mốc 4,5 vì nó giảm mức lẫn từ một nửa xuống không, nhiều hơn mốc 2,5."),
    h("Reading a fitted tree",
      "Đọc một cây đã học"),
    p("In a real ledger, one question rarely separates the outcomes so neatly. The tree keeps choosing the best question for each pile. Branches lead from the first question, called the root, to final groups, called leaves. Depth counts the splits along the longest route, so a tree of depth two needs at most two questions per booking.",
      "Trong sổ thật, một câu hỏi thường chưa tách được hai nhóm rõ như vậy. Cây tiếp tục chọn câu hỏi tốt nhất cho từng chồng, tạo thành các nhánh nối từ câu hỏi đầu gọi là gốc tới các nhóm cuối gọi là lá. Độ sâu là số lần chia trên đường dài nhất, nên cây sâu hai tầng cần nhiều nhất hai câu hỏi cho một phiếu."),
    p("For the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), use four fields available at booking time and the absence label. We measure AUC, the fraction of correctly ranked pairs consisting of one absence and one arrival, with half credit for ties. This lets us distinguish leaves that both predict attendance but assign different risks.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta dùng bốn cột có sẵn khi đặt và nhãn vắng. Ta đo AUC, tức tỷ lệ xếp đúng khi so điểm của một lượt vắng với một lượt tới, tính nửa điểm nếu bằng nhau. Cách chấm ấy giúp ta nhận ra khác biệt giữa hai lá dù chúng cùng chọn nhãn đến."),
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
    p("The split reserves the first 4,800 bookings for training. The outer loop sets <code>max_depth</code> to two and then removes that limit, printing actual depth and leaf count each time. The inner loop evaluates absence probabilities on training and test data. The <code>export_text</code> call prints the small tree with counts for each leaf.",
      "Dòng chia sổ giữ 4.800 lượt đầu để học. Vòng lặp thử giới hạn <code>max_depth</code> bằng hai rồi bỏ giới hạn này, mỗi lần in độ sâu thực tế và số lá. Vòng trong lấy cột xác suất vắng để chấm trên phần học và phần kiểm tra, còn <code>export_text</code> in cây nhỏ với số phiếu ở từng lá."),
    p("Read from the top. A reservation made at most eleven days ahead takes the first branch. Without a reminder, it reaches the leaf with 1,650 arrivals and 438 absences. A booking made at least twelve days ahead without a reminder reaches the leaf with 214 arrivals and 134 absences. Compare the two bars showing the absence rates in those leaves.",
      "Đọc từ trên xuống, nếu đặt trước nhiều nhất 11 ngày thì đi theo nhánh đầu. Nếu không chọn nhắc lịch thì đi tiếp tới lá có 1.650 lượt tới và 438 lượt vắng. Đặt trước từ 12 ngày trở lên mà vẫn không chọn nhắc thì tới lá có 214 lượt tới và 134 lượt vắng. Hãy nhìn hai cột biểu diễn tỷ lệ vắng của chính hai lá ấy."),
    hinh({x:[0,4],y:[0,.5],truc:["leaf","lá","absence rate","tỷ lệ vắng"],ve:[{cot:[[1,438/2088]],chu:["early cut","tới 11"]},{cot:[[3,134/348]],mau:"cam",chu:["12+ days","từ 12"]}]},"The two leaves share a majority class but differ in risk.","Hai lá có cùng nhãn đa số nhưng tỷ lệ vắng khác nhau."),
    p("Both leaves predict attendance because arrivals outnumber absences. Yet the absence rate in the second leaf is nearly twice that of the first. If staff have time for just one reminder call, they have a reason to prioritize the booking made further in advance. The tree explains that choice with concrete counts from the ledger.",
      "Cả hai lá đều đoán khách tới vì số lượt tới nhiều hơn. Tuy vậy, tỷ lệ vắng ở lá thứ hai gần gấp đôi lá đầu, nên nếu chỉ có một cuộc gọi nhắc, ta có lý do để ưu tiên nhóm đặt sớm hơn. Cây giúp giải thích lựa chọn ấy bằng số phiếu cụ thể trong sổ."),
    h("When a tree starts remembering individual slips",
      "Khi cây bắt đầu nhớ từng phiếu"),
    p("The unrestricted tree reaches depth 18 with 529 leaves. Training AUC rises from 0.620 to 0.814 while test AUC falls from 0.607 to 0.547. In a tiny leaf, even one unusual absence can shift the estimated rate substantially. That makes it easy for the tree to memorize quirks of the old ledger.",
      "Cây không giới hạn độ sâu đi tới 18 tầng và tạo 529 lá. Điểm học tăng từ 0,620 lên 0,814, nhưng điểm kiểm tra giảm từ 0,607 xuống 0,547. Với những lá nhỏ, chỉ một khách vắng bất thường cũng có thể làm tỷ lệ thay đổi mạnh, nên cây dễ học thuộc chi tiết của sổ cũ."),
    p("One way to limit this behavior is to set a minimum leaf size with <code>min_samples_leaf</code>. If every leaf needs at least twenty slips, the tree rejects a split that isolates just two people, however predictable that pair looks. Reserve a portion of training data to compare candidate settings.",
      "Một cách hạn chế là đặt số phiếu tối thiểu cho mỗi lá bằng <code>min_samples_leaf</code>. Nếu lá phải có ít nhất 20 phiếu, máy sẽ bỏ qua câu hỏi tạo ra một nhóm chỉ có hai người, dù nhóm ấy có vẻ rất dễ đoán. Để chọn mức phù hợp, hãy dành một phần sổ học làm nơi so các phương án."),
    p("Ask the receptionist whether booking eleven days ahead really differs so sharply from booking twelve days ahead. In the generator, each additional day raises the underlying risk score only slightly. The tree has to choose a boundary to group bookings together, so it creates a jump even when the underlying relationship changes gradually.",
      "Hãy thử hỏi người trực quầy xem đặt trước 11 ngày và 12 ngày có thật sự khác nhau đột ngột đến vậy không. Trong bộ sinh, mỗi ngày đặt thêm chỉ làm điểm rủi ro nhích lên một lượng nhỏ. Cây phải chọn một đường cắt để gom nhiều phiếu vào cùng nhóm, nên nó tạo ra bước nhảy ngay cả khi quy luật bên dưới thay đổi từ từ."),
    p("Change a few slips near the boundary and the first question may move to a different cutoff. To investigate, refit the tree on different portions of the training ledger and record whether the lead-time cutoff and the order of questions stay stable. If they shift substantially, I’d avoid turning a single tree’s boundary into a permanent policy for every visitor.",
      "Nếu đổi vài phiếu ở sát mép, câu hỏi đầu tiên có thể chuyển sang một mốc khác. Để kiểm tra, ta có thể dạy lại cây trên những phần sổ học khác nhau rồi ghi xem mốc đặt trước và thứ tự câu hỏi có giữ được hay không. Nếu chúng thay đổi nhiều, tôi sẽ tránh biến một mốc của cây thành quy định cố định cho mọi khách."),
    loi("A team feeds role names straight into a tree, assuming that a yes-or-no question implies an ability to read text. Scikit-learn trees can handle missing numeric values, but ordinary strings need encoding or conversion to categorical dtype with an appropriate <code>categorical_features</code> setting. Check both column types and missing-value handling before fitting.",
      "Có đội đưa thẳng tên vai trò vào cây vì nghĩ câu hỏi có hoặc không thì máy cũng đọc được chữ. Cây scikit-learn nhận được giá trị thiếu trong dữ liệu số, nhưng chuỗi thông thường cần được mã hoá hoặc chuyển sang kiểu phân loại và khai báo <code>categorical_features</code> phù hợp. Hãy kiểm tra cả kiểu cột lẫn cách xử lý ô trống trước khi học."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create two bookings for groups of two with no prior absences and no reminder. Make the first four days ahead and the second twenty days ahead.", "Tạo hai phiếu cùng nhóm hai người, chưa từng vắng, không chọn nhắc lịch. Phiếu đầu đặt trước bốn ngày, phiếu sau đặt trước 20 ngày."], ["Find each leaf ID, probability and predicted class. Check each result by hand against the leaf counts above.", "Tìm mã lá, xác suất và nhãn của từng phiếu. Đối chiếu bằng tay với số lượt ở hai lá vừa đọc."],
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
    [["What does a leaf with zero impurity mean?", "Lá có độ lẫn bằng không nghĩa là gì?"],
      ["All training examples in that leaf share an outcome. New visitors can still differ because the original group is only a sample.", "Mọi phiếu học trong lá đều cùng đáp án. Khách mới vẫn có thể khác vì nhóm cũ chỉ là một mẫu."]],
    [["Why do two leaves with the same label have different scores?", "Vì sao hai lá cùng nhãn lại khác điểm?"],
      ["The label follows the majority while the score reflects class proportions. Both leaves have more arrivals, but their absence rates differ.", "Nhãn theo nhóm đông hơn còn điểm dựa vào tỷ lệ từng nhóm. Hai lá đều có đa số khách tới nhưng tỷ lệ vắng khác nhau."]],
    [["What is the tradeoff in increasing depth?", "Tăng độ sâu có lợi gì và hại gì?"],
      ["The tree can distinguish subtler groups. With tiny leaves, a few unusual visits can dominate predictions.", "Cây có thể tách các nhóm tinh tế hơn. Khi lá quá nhỏ, một vài lượt bất thường dễ chi phối dự đoán."]],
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
