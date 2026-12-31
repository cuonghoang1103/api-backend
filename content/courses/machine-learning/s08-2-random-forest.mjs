import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Yesterday LabFlow’s tree opened with a question about lead time. After a few more bookings it starts by asking about previous absences. The receptionist wonders whether the call list could be less sensitive to each retraining run. We’ll gather predictions from many trees and investigate which inputs the forest actually relies on.", "Hôm qua cây của LabFlow hỏi khách đặt trước bao nhiêu ngày, hôm nay thêm một ít phiếu thì nó lại hỏi khách từng vắng mấy lần. Người trực quầy muốn biết liệu có cách nào làm danh sách gọi nhắc bớt thay đổi theo từng lần học hay không. Ta sẽ cho nhiều cây cùng góp ý rồi xem rừng cây thực sự dựa vào cột nào."],
  noiDung: [
    h("Five readers, one ledger",
      "5 người cùng đọc một cuốn sổ"),
    p("Suppose five people review one booking and estimate absence probabilities of 0.1, 0.2, 0.3, 0.4 and 0.9. If each person votes using a cutoff of one half, only one votes for absence. Averaging probabilities gives a total of 1.9 divided by five, or 0.38.",
      "Giả sử 5 người xem cùng một phiếu và ước lượng xác suất vắng lần lượt là 0,1, 0,2, 0,3, 0,4 và 0,9. Nếu ai cũng bỏ phiếu theo mốc 1/2 thì chỉ có một người chọn vắng. Nếu lấy trung bình xác suất thì ta cộng được 1,9 rồi chia 5, thành 0,38."),
    p("Look at the last bar towering over the others, then find the horizontal line representing the average. The fifth reader influences the result, but cannot push the whole group above one half in this example.",
      "Hãy nhìn cột E cao vượt hẳn các cột còn lại rồi tìm đường ngang biểu diễn trung bình. Người E có ảnh hưởng tới kết quả, nhưng không thể một mình đẩy cả nhóm qua mốc 1/2 trong ví dụ này."),
    hinh({x:[0,6],y:[0,1.1],truc:["reader","người đọc","risk","rủi ro"],tenX:[[1,"A"],[2,"B"],[3,"C"],[4,"D"],[5,"E"]],ve:[{cot:[[1,.1],[2,.2],[3,.3],[4,.4],[5,.9]]},{doan:[[0,.38],[6,.38]],mau:"cam",chu:["mean","trung bình"]}]},"The mean probability is 0.38 even though one estimate reaches 0.9.","Trung bình là 0,38 dù có một người đoán tới 0,9."),
    p("If the last reader changes their mind from 0.9 to 0.4, the collective estimate falls by just a tenth. That’s the appeal of combining models in an ensemble. In scikit-learn’s random forest, each tree contributes probabilities from its leaf. The forest averages each probability column and picks the class with the highest average.",
      "Nếu người cuối đổi ý từ 0,9 xuống 0,4, kết quả chung chỉ giảm 0,1. Đó là lý do ta muốn gộp nhiều mô hình, cách làm gọi là ensemble. Với rừng ngẫu nhiên của scikit-learn, mỗi cây đưa ra xác suất theo lá của nó, rừng lấy trung bình từng cột xác suất rồi chọn nhãn có trung bình cao nhất."),
    p("For room usage, each tree contributes a number of minutes and the forest averages those numbers too. We hope to reduce variance, the extent to which predictions fluctuate when the training sample changes. If every tree makes the same mistake because all lack the same information, averaging preserves that error.",
      "Khi dự đoán số phút dùng phòng, mỗi cây đưa ra một con số và rừng cũng lấy trung bình. Điều ta hy vọng giảm là phương sai, tức mức dao động của dự đoán khi thay sổ học. Nếu tất cả cây đều mắc cùng một lỗi vì cùng thiếu thông tin, lấy trung bình vẫn giữ lại lỗi ấy."),
    h("How do trees develop different opinions?",
      "Làm sao để cây có ý kiến riêng?"),
    p("Number six slips and draw six times, replacing each slip before the next draw. One tree might receive 1, 1, 3, 4, 4, 6 and another 2, 3, 3, 5, 6, 6. Inspect the two sets of bars to find repeated slips and the ones each tree never sees.",
      "Hãy đánh số 6 phiếu rồi rút 6 lần, mỗi lần đều trả lại phiếu vừa rút. Một cây có thể nhận các số 1, 1, 3, 4, 4, 6, cây khác nhận 2, 3, 3, 5, 6, 6. Nhìn 2 màu cột để thấy phiếu nào được nhắc lại và phiếu nào mỗi cây chưa từng gặp."),
    hinh({x:[0,7],y:[0,5],truc:["slip","phiếu","draws","lượt rút"],tenX:[[1,["Slip 1","Phiếu 1"]],[2,["Slip 2","Phiếu 2"]],[3,["Slip 3","Phiếu 3"]],[4,["Slip 4","Phiếu 4"]],[5,["Slip 5","Phiếu 5"]],[6,["Slip 6","Phiếu 6"]]],ve:[{cot:[[.8,2],[2.8,1],[3.8,2],[5.8,1]],be:.35,chu:"A"},{cot:[[2.2,1],[3.2,2],[5.2,1],[6.2,2]],be:.35,mau:"cam",chu:"B"}]},"Each tree sees six draws but only four distinct slips.","Mỗi cây nhận 6 lượt rút nhưng chỉ có 4 phiếu khác nhau."),
    p("Sampling with replacement this way is called a bootstrap. Training separate trees on these samples and combining their results is called bagging. A random forest adds another source of variation. At each node the tree considers a random subset of features, so even trees that receive similar bookings can ask different questions.",
      "Cách lấy mẫu có hoàn lại này gọi là bootstrap. Khi dạy từng cây trên một mẫu như vậy rồi gộp kết quả, ta đang dùng cách gọi là bagging. Rừng còn thêm một bước nữa là khi cần đặt câu hỏi ở mỗi nút, cây chỉ xem xét một nhóm cột được chọn ngẫu nhiên, nên ngay cả hai cây có phiếu giống nhau vẫn có thể hỏi khác nhau."),
    p("For classification, the default <code>max_features</code> uses the square root of the feature count. With nine features, a split normally considers three. For regression the default of 1.0 allows all features. The default forest has 100 trees, controlled by <code>n_estimators</code>. Adding trees increases memory use and the amount of work per prediction.",
      "Với bài phân loại, mặc định <code>max_features</code> là căn bậc 2 của số cột, nên nếu có 9 cột thì mỗi lần chia thường xét ba cột. Với bài hồi quy, mặc định 1,0 cho phép xét toàn bộ cột. Số cây do <code>n_estimators</code> quyết định, mặc định là 100, còn tăng số cây sẽ làm bộ nhớ và số phép tính khi dự đoán tăng theo."),
    h("Which features help the forest rank visitors?",
      "Cột nào giúp rừng xếp khách?"),
    p("Using the dataset from lesson 0.1, <code>edge</code> flags appointments at 7 or 19 and <code>lecturer</code> identifies lecturers. A visitor who missed one of two bookings has an absence rate of 1/2, a strong impression based on very little history. Add 2 to the booking count before dividing and <code>history</code> becomes 1/(2 + 2) = 0.25. A newcomer gets 0, and the extra two matter less for frequent visitors.",
      "Với bộ dữ liệu ở bài 0.1, ta đánh dấu giờ 7 hoặc 19 trong <code>edge</code> và vai trò giảng viên trong <code>lecturer</code>. Với lịch sử, nếu khách mới đặt hai lần mà đã vắng một lần thì tỷ lệ 1/2 nghe khá cao, dù ta biết rất ít về họ. Ta cộng thêm 2 vào số lượt trước khi chia, nên <code>history</code> nhận 1/(2 + 2) = 0,25. Khách chưa có lượt nào nhận 0, còn khi đã đặt nhiều lần thì 2 lượt cộng thêm ít ảnh hưởng hơn."),
    p("We score with AUC, the ability to rank an absence above an arrival, giving half credit for ties. Next we shuffle one feature at a time on held-out data and measure the resulting drop. A large drop after scrambling a column tells us the forest relies on that information for ranking.",
      "Ta chấm bằng AUC, tức khả năng xếp 1 lượt vắng cao hơn 1 lượt tới, tính nửa điểm cho trường hợp bằng nhau. Sau đó ta xáo riêng từng cột trên phần giữ lại rồi đo xem điểm giảm bao nhiêu. Nếu dữ liệu của một cột bị đảo lộn mà điểm giảm mạnh, ta có bằng chứng rằng rừng đang dựa vào thông tin ấy để xếp hạng."),
    chay(`import pandas as pd
from sklearn.ensemble import RandomForestClassifier
from sklearn.inspection import permutation_importance
from sklearn.metrics import roc_auc_score

d = pd.read_csv("bookings.csv")
d["edge"] = d.start_hour.isin([7, 19]).astype(int)
d["lecturer"] = d.role.eq("lecturer").astype(int)
d["history"] = d.past_no_shows / (d.past_bookings + 2)
cols = ["lead_days", "reminder", "group_size", "edge", "lecturer", "history"]
X, y = d[cols], d.no_show
a, b = X.iloc[:4800], X.iloc[4800:]
u, v = y.iloc[:4800], y.iloc[4800:]
m = RandomForestClassifier(n_estimators=100, min_samples_leaf=20, random_state=42)
m.fit(a, u)
print(round(roc_auc_score(v, m.predict_proba(b)[:, 1]), 3))
r = permutation_importance(m, b, v, scoring="roc_auc", n_repeats=5, random_state=42)
for col, gain, loss in zip(cols, m.feature_importances_, r.importances_mean):
    print(col, round(gain, 3), round(loss, 3))`, `0.675
lead_days 0.41 0.06
reminder 0.159 0.033
group_size 0.118 0.015
edge 0.085 0.029
lecturer 0.036 0.009
history 0.191 0.036`, "python"),
    p("After selecting six inputs and splitting at booking 4,800, we train 100 trees with at least 20 slips per leaf. The first line reports forest AUC. Then <code>permutation_importance</code> shuffles each input five times on b and averages the drop. The last loop pairs each name with two numbers. The first, from <code>feature_importances_</code>, tells us how much the feature helped separate arrivals from absences during training. The second tells us how much AUC we lost by swapping information among new visitors.",
      "Sau khi chọn 6 cột và chia sổ ở lượt 4.800, ta dạy 100 cây với ít nhất 20 phiếu ở mỗi lá. Dòng đầu in AUC của cả rừng, rồi <code>permutation_importance</code> xáo từng cột 5 lần trên b để đo mức giảm trung bình. Vòng cuối ghép tên cột với hai con số. Số đầu từ <code>feature_importances_</code> cho biết cột ấy góp bao nhiêu vào việc tách khách tới khỏi khách vắng lúc học, còn số sau là điểm AUC mất đi khi ta tráo thông tin của khách mới."),
    p("By the first measure, group size outranks the early-or-late indicator. Yet scrambling the hour flag costs 0.029 AUC, nearly twice the loss for group size. What if two scores are close? Inspect <code>importances_std</code>, the standard deviation of the drop across shuffles. In a separate run of 30 shuffles, history lost 0.037 ± 0.009 on average, reminders 0.031 ± 0.011 and early or late hours 0.027 ± 0.009. These ranges overlap, so a repeat run can change their order.",
      "Theo cách đầu, cỡ nhóm đứng trên giờ đầu hoặc cuối ngày. Vậy mà khi xáo, cột giờ làm mất 0,029 điểm, gần gấp đôi cỡ nhóm. Nếu hai cột có điểm sát nhau thì sao? Ta có thể xem thêm <code>importances_std</code>, tức độ lệch chuẩn cho biết mức giảm dao động bao nhiêu giữa các lần xáo. Khi thử 30 lần, lịch sử mất trung bình 0,037 ± 0,009, nhắc lịch mất 0,031 ± 0,011 và giờ đầu hoặc cuối ngày mất 0,027 ± 0,009. Các khoảng ấy chồng lên nhau nên thứ tự có thể đổi khi chạy lại."),
    h("When two columns tell the same story",
      "Điều gì xảy ra khi hai cột kể cùng một chuyện?"),
    p("Suppose the team adds a column for lead time in weeks by dividing the number of days by seven. Visitors who booked seven and fourteen days ahead now have an extra value of one and two weeks respectively. Shuffle the days while leaving weeks intact and some trees can still rank the two correctly because their splits use weeks. The drop from disturbing days alone may now be smaller than you expected.",
      "Giả sử đội thêm một cột ghi số tuần đặt trước bằng cách chia số ngày cho 7. Hai khách đặt trước 7 và 14 ngày giờ có thêm hai giá trị là 1 và 2 tuần. Nếu xáo cột ngày mà giữ nguyên cột tuần, vài cây vẫn có thể xếp đúng hai khách vì chúng vốn hỏi về tuần. Lúc này mức giảm khi xáo riêng cột ngày có thể nhỏ hơn ta tưởng."),
    p("To investigate the role of advance booking, shuffle both columns using the same permutation of slips. The day and week values still agree with each other, but the pair now belongs to a different visitor. Comparing that loss with the single-column test shows how one useful piece of information can be distributed across multiple features.",
      "Để kiểm tra vai trò của thông tin đặt sớm, ta có thể xáo cả hai cột bằng cùng một thứ tự phiếu. Khi ấy số ngày và số tuần vẫn khớp nhau, nhưng cặp số đã chuyển sang khách khác. So mức mất điểm với lần xáo riêng giúp ta nhận ra vì sao một thông tin hữu ích có thể bị chia nhỏ giữa hai cột."),
    p("In a model review, I’d bring the shuffle results along with a few actual bookings ranked highly by the forest. If the shift supervisor recognizes a group with unusual scheduling needs, we have a reason to examine that group separately before handing the call list to staff.",
      "Trong một buổi duyệt mô hình, tôi sẽ đưa cả kết quả xáo và vài phiếu cụ thể mà rừng xếp cao. Nếu người trực ca nhận ra một nhóm khách có lịch đặc biệt, ta có thêm lý do để kiểm tra riêng nhóm ấy trước khi giao danh sách cho nhân viên gọi."),
    p("To test the claim about stability, choose ten fixed bookings and refit the forest several times on different samples. For each booking, record the range from the lowest probability to the highest and compare it with the corresponding range for a single tree. If the forest gives a narrower range, you have a concrete example of reduced variation for those particular bookings.",
      "Muốn kiểm tra lời hứa về độ ổn định, ta có thể chọn 10 phiếu cố định rồi học lại rừng vài lần với các mẫu khác nhau. Với mỗi phiếu, ghi khoảng từ xác suất thấp nhất tới cao nhất và so với khoảng tương ứng của một cây đơn. Nếu khoảng của rừng hẹp hơn, ta đã có một minh hoạ cụ thể về mức dao động giảm trên những phiếu ấy."),
    loi("A team changes booking rules based on the forest’s top feature, assuming that importance identifies the cause of absences. Features with many distinct values offer more opportunities for a good split, which can bias built-in importance. Even the shuffle test only reveals model reliance. Establishing the effect of a policy requires a different study.",
      "Có đội lấy cột đứng đầu trong rừng để quyết định thay đổi quy định đặt phòng vì nghĩ cột quan trọng nhất là nguyên nhân gây vắng. Cột có nhiều giá trị thường có nhiều cơ hội tìm được mốc chia tốt, nên điểm tích hợp có thể thiên về nó. Ngay cả phép xáo cũng chỉ cho thấy mô hình dựa vào cột nào, còn muốn kết luận về tác động của quy định thì cần cách nghiên cứu khác."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Train a five-tree forest on three numeric columns and take the first booking after the split. Print individual probabilities and compare their average with the forest’s answer.", "Dạy rừng 5 cây trên ba cột số, rồi lấy phiếu đầu tiên sau mốc chia. In từng xác suất và so trung bình với câu trả lời của rừng."], ["Count distinct bookings in the first tree’s sample to check how sampling with replacement works.", "Đếm số phiếu khác nhau trong mẫu của cây đầu tiên để kiểm tra chuyện rút có hoàn lại."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.ensemble import RandomForestClassifier

d = pd.read_csv("bookings.csv")
X = d[["lead_days", "reminder", "group_size"]]
m = RandomForestClassifier(n_estimators=5, max_depth=3, random_state=42)
m.fit(X.iloc[:4800], d.no_show.iloc[:4800])
probe = X.iloc[4800:4801]
scores = [tree.predict_proba(probe.to_numpy())[0, 1] for tree in m.estimators_]
print([round(float(s), 3) for s in scores])
print(round(sum(scores) / len(scores), 3), round(m.predict_proba(probe)[0, 1], 3))
print(len(set(m.estimators_samples_[0])))`, `[0.11, 0.193, 0.141, 0.12, 0.127]
0.138 0.138
3024`, "python"),
    p("This time we use three features and just five trees so we can read every opinion. For the first booking after the split, we visit each member of <code>estimators_</code> and send it a numeric array with <code>to_numpy</code>. The first line displays five rounded probabilities. The next averages the full-precision values and compares them with the forest, both giving 0.138. Finally we count distinct indices in <code>estimators_samples_</code> and find that the first tree saw only 3,024 different slips in 4,800 draws.",
      "Lần này ta dùng ba cột và chỉ dạy 5 cây để dễ đọc từng ý kiến. Lấy phiếu đầu sau mốc chia, ta đi qua <code>estimators_</code> để hỏi từng cây, dùng <code>to_numpy</code> vì mỗi cây nhận bảng số. Dòng đầu in 5 xác suất đã làm tròn, còn dòng sau lấy trung bình từ số đầy đủ để so với rừng, cả hai đều cho 0,138. Cuối cùng ta đếm mã khác nhau trong <code>estimators_samples_</code> và thấy cây đầu chỉ gặp 3.024 phiếu trong 4.800 lượt rút."),
  ],
  tuKiem: [
    [["Why does each tree see only some distinct bookings?", "Vì sao mỗi cây chỉ gặp một phần số phiếu?"],
      ["Replacing slips allows some to appear repeatedly. Others may never be drawn at all.", "Ta trả phiếu sau mỗi lần rút nên vài phiếu xuất hiện nhiều lần. Những phiếu khác có thể chưa được rút lần nào."]],
    [["Does this forest count each tree’s predicted label as a vote?", "Rừng có đếm phiếu theo nhãn của từng cây không?"],
      ["Scikit-learn averages probabilities for each class and chooses the largest average. This preserves how strongly each tree favors a class.", "Scikit-learn lấy trung bình xác suất của từng lớp rồi chọn lớp cao nhất. Cách này giữ được mức độ nghiêng về mỗi lớp của từng cây."]],
    [["Can adding trees fix a shared error?", "Tăng số cây có sửa được lỗi chung không?"],
      ["Averaging cannot supply information missing from every tree. Adding trees mainly reduces fluctuations due to random sampling.", "Nếu mọi cây đều thiếu cùng 1 thông tin, lấy trung bình không tạo ra thông tin ấy. Tăng số cây chủ yếu giúp kết quả bớt dao động do chọn mẫu."]],
    [["Why can the two importance rankings differ?", "Vì sao hai cách đo tầm quan trọng cho thứ tự khác nhau?"],
      ["One measures reductions in impurity during training. The other measures lost performance after shuffling fresh inputs, so they address different questions.", "Cách đầu đo mức giảm độ lẫn trong lúc học. Cách kia đo mức mất điểm khi xáo dữ liệu mới, nên hai cách đang trả lời hai câu hỏi khác nhau."]],
  ],
  phongVan: [
    [["How would you explain the forest’s stability?", "Anh giải thích rừng bớt dao động thế nào?"],
      ["“I picture many trees reading slightly different copies of the ledger. If a few unusual bookings sway one tree, averaging its prediction with the others reduces that influence.”", "“Tôi hình dung nhiều cây đọc những bản sổ hơi khác nhau. Nếu một cây bị ảnh hưởng mạnh bởi vài phiếu lạ, lấy trung bình với các cây khác sẽ làm ảnh hưởng ấy nhỏ đi.”"]],
    [["How would you investigate the most important feature?", "Anh kiểm tra cột quan trọng nhất ra sao?"],
      ["“I’d shuffle that column on held-out data and measure the loss. I’d also look for a related feature because the forest may compensate using the information that remains.”", "“Tôi xáo riêng cột ấy trên tập giữ lại rồi đo điểm tụt. Tôi cũng xem có cột nào mang thông tin tương tự không vì khi đó rừng có thể dùng cột còn lại để bù.”"]],
  ],
  tiep: link("machine-learning", "ml-8-3-gradient-boosting", "8.3 — Gradient boosting (and a note on XGBoost/LightGBM)", "8.3 — Gradient boosting (và ghi chú về XGBoost/LightGBM)"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-5-giai-thich-mo-hinh", "10.5 — Explaining models: permutation importance, partial dependence and SHAP", "10.5 — Giải thích mô hình: permutation importance, partial dependence và SHAP"), link("machine-learning", "ml-2-3-tuong-quan", "2.3 — Quick review: correlation vs causation", "2.3 — Ôn nhanh: tương quan khác nhân quả")],
});
