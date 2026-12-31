import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["Yesterday LabFlow’s tree opened with a question about lead time. After a few more bookings it starts by asking about previous absences. The receptionist wonders whether the call list could be less sensitive to each retraining run. We’ll gather predictions from many trees and investigate which inputs the forest actually relies on.", "Hôm qua cây của LabFlow hỏi khách đặt trước bao nhiêu ngày, hôm nay thêm một ít phiếu thì nó lại hỏi khách từng vắng mấy lần. Người trực quầy muốn biết liệu có cách nào làm danh sách gọi nhắc bớt thay đổi theo từng lần học hay không. Ta sẽ cho nhiều cây cùng góp ý rồi xem rừng cây thực sự dựa vào cột nào."],
  noiDung: [
    h("Five readers, one ledger",
      "Năm người cùng đọc một cuốn sổ"),
    p("Suppose five people review one booking and estimate absence probabilities of 0.1, 0.2, 0.3, 0.4 and 0.9. If each person votes using a cutoff of one half, only one votes for absence. Averaging probabilities gives a total of 1.9 divided by five, or 0.38.",
      "Giả sử năm người xem cùng một phiếu và ước lượng xác suất vắng lần lượt là 0,1, 0,2, 0,3, 0,4 và 0,9. Nếu ai cũng bỏ phiếu theo mốc một nửa thì chỉ có một người chọn vắng. Nếu lấy trung bình xác suất thì ta cộng được 1,9 rồi chia năm, thành 0,38."),
    p("Look at the last bar towering over the others, then find the horizontal line representing the average. The fifth reader influences the result, but cannot push the whole group above one half in this example.",
      "Hãy nhìn cột cuối cao vượt hẳn các cột còn lại rồi tìm đường ngang biểu diễn trung bình. Người thứ năm có ảnh hưởng tới kết quả, nhưng không thể một mình đẩy cả nhóm qua mốc một nửa trong ví dụ này."),
    hinh({x:[0,6],y:[0,1.1],truc:["reader","người đọc","risk","rủi ro"],ve:[{cot:[[1,.1],[2,.2],[3,.3],[4,.4],[5,.9]]},{doan:[[0,.38],[6,.38]],mau:"cam",chu:["mean","trung bình"]}]},"The mean probability is 0.38 even though one estimate reaches 0.9.","Trung bình là 0,38 dù có một người đoán tới 0,9."),
    p("If the last reader changes their mind from 0.9 to 0.4, the collective estimate falls by just a tenth. That’s the appeal of combining models in an ensemble. In scikit-learn’s random forest, each tree contributes probabilities from its leaf. The forest averages each probability column and picks the class with the highest average.",
      "Nếu người cuối đổi ý từ 0,9 xuống 0,4, kết quả chung chỉ giảm một phần mười. Đó là lý do ta muốn gộp nhiều mô hình, một cách làm gọi là ensemble. Với rừng ngẫu nhiên của scikit-learn, mỗi cây đưa ra xác suất theo lá của nó, rừng lấy trung bình từng cột xác suất rồi chọn nhãn có trung bình cao nhất."),
    p("For room usage, each tree contributes a number of minutes and the forest averages those numbers too. We hope to reduce variance, the extent to which predictions fluctuate when the training sample changes. If every tree makes the same mistake because all lack the same information, averaging preserves that error.",
      "Khi dự đoán số phút dùng phòng, mỗi cây đưa ra một con số và rừng cũng lấy trung bình. Điều ta hy vọng giảm là phương sai, tức mức dao động của dự đoán khi thay sổ học. Nếu tất cả cây đều mắc cùng một lỗi vì cùng thiếu thông tin, lấy trung bình vẫn giữ lại lỗi ấy."),
    h("How do trees develop different opinions?",
      "Làm sao để cây có ý kiến riêng?"),
    p("Number six slips and draw six times, replacing each slip before the next draw. One tree might receive 1, 1, 3, 4, 4, 6 and another 2, 3, 3, 5, 6, 6. Inspect the two sets of bars to find repeated slips and the ones each tree never sees.",
      "Hãy đánh số sáu phiếu rồi rút sáu lần, mỗi lần đều trả lại phiếu vừa rút. Một cây có thể nhận các số 1, 1, 3, 4, 4, 6, cây khác nhận 2, 3, 3, 5, 6, 6. Nhìn hai màu cột để thấy phiếu nào được nhắc lại và phiếu nào mỗi cây chưa từng gặp."),
    hinh({x:[0,7],y:[0,5],truc:["slip","phiếu","draws","lượt rút"],ve:[{cot:[[.8,2],[2.8,1],[3.8,2],[5.8,1]],be:.35,chu:"A"},{cot:[[2.2,1],[3.2,2],[5.2,1],[6.2,2]],be:.35,mau:"cam",chu:"B"}]},"Each tree sees six draws but only four distinct slips.","Mỗi cây nhận sáu lượt rút nhưng chỉ có bốn phiếu khác nhau."),
    p("Sampling with replacement this way is called a bootstrap. Training separate trees on these samples and combining their results is called bagging. A random forest adds another source of variation. At each node the tree considers a random subset of features, so even trees that receive similar bookings can ask different questions.",
      "Cách lấy mẫu có hoàn lại này gọi là bootstrap. Khi dạy từng cây trên một mẫu như vậy rồi gộp kết quả, ta đang dùng cách gọi là bagging. Rừng còn thêm một bước nữa là khi cần đặt câu hỏi ở mỗi nút, cây chỉ xem xét một nhóm cột được chọn ngẫu nhiên, nên ngay cả hai cây có phiếu giống nhau vẫn có thể hỏi khác nhau."),
    p("For classification, the default <code>max_features</code> uses the square root of the feature count. With nine features, a split normally considers three. For regression the default of 1.0 allows all features. The default forest has 100 trees, controlled by <code>n_estimators</code>. Adding trees increases memory use and the amount of work per prediction.",
      "Với bài phân loại, mặc định <code>max_features</code> là căn bậc hai của số cột, nên nếu có chín cột thì mỗi lần chia thường xét ba cột. Với bài hồi quy, mặc định 1,0 cho phép xét toàn bộ cột. Số cây do <code>n_estimators</code> quyết định, mặc định là 100, còn tăng số cây sẽ làm bộ nhớ và số phép tính khi dự đoán tăng theo."),
    h("Which features help the forest rank visitors?",
      "Cột nào giúp rừng xếp khách?"),
    p("Using the data from the setup lesson (0.3 in study order, 0.1 in the course menu), we create indicators for early or late hours and for lecturers. The history feature divides prior absences by prior bookings plus two. A newcomer gets zero, while someone who missed one of two appointments gets one quarter. The extra two in the denominator temper extreme rates for people with little history.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta tạo hai dấu hiệu cho giờ đầu hoặc cuối ngày và cho vai trò giảng viên. Cột lịch sử lấy số lần vắng chia cho số lượt trước cộng hai, nên khách mới có giá trị bằng không, còn khách vắng một lần trong hai lượt có giá trị một phần tư. Hai lượt cộng thêm giúp tỷ lệ của khách ít lịch sử bớt cực đoan."),
    p("We score with AUC, the ability to rank an absence above an arrival, giving half credit for ties. Next we shuffle one feature at a time on held-out data and measure the resulting drop. A large drop after scrambling a column tells us the forest relies on that information for ranking.",
      "Ta chấm bằng AUC, tức khả năng xếp một lượt vắng cao hơn một lượt tới, tính nửa điểm cho trường hợp bằng nhau. Sau đó ta xáo riêng từng cột trên phần giữ lại rồi đo xem điểm giảm bao nhiêu. Nếu dữ liệu của một cột bị đảo lộn mà điểm giảm mạnh, ta có bằng chứng rằng rừng đang dựa vào thông tin ấy để xếp hạng."),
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
    p("After splitting in booking order, we train 100 trees with at least twenty examples per leaf. The first output is the forest’s AUC. The <code>permutation_importance</code> call shuffles each feature five times and averages the decrease. The final loop pairs each feature name with one number from training and another from shuffling fresh examples.",
      "Sau khi chia theo thứ tự đặt, ta dạy 100 cây với ít nhất 20 phiếu ở mỗi lá. Dòng đầu in AUC của cả rừng, tiếp theo <code>permutation_importance</code> xáo mỗi cột năm lần và lấy mức giảm trung bình. Vòng cuối ghép tên cột với hai con số, một từ lúc học và một từ phép xáo trên dữ liệu mới."),
    p("The first number, from <code>feature_importances_</code>, measures the feature’s contribution to reducing the mixture of classes across splits. The second measures lost AUC, so compare rankings within each column. Group size outranks the early-or-late indicator under the first measure. Shuffling the hour indicator, however, costs 0.029 AUC, nearly twice the drop for group size.",
      "Số đầu từ <code>feature_importances_</code> đo phần đóng góp của cột vào việc giảm độ lẫn giữa hai nhãn ở các lần chia. Số sau đo điểm AUC mất đi, nên ta chỉ so thứ tự trong từng cột kết quả. Cỡ nhóm đứng trên giờ đầu hoặc cuối ngày theo cách đầu, nhưng khi xáo thì giờ làm mất 0,029 điểm, gần gấp đôi cỡ nhóm."),
    h("When two columns tell the same story",
      "Điều gì xảy ra khi hai cột kể cùng một chuyện?"),
    p("Suppose the team adds a column for lead time in weeks by dividing the number of days by seven. Visitors who booked seven and fourteen days ahead now have an extra value of one and two weeks respectively. Shuffle the days while leaving weeks intact and some trees can still rank the two correctly because their splits use weeks. The drop from disturbing days alone may now be smaller than you expected.",
      "Giả sử đội thêm một cột ghi số tuần đặt trước bằng cách chia số ngày cho bảy. Hai khách đặt trước 7 và 14 ngày giờ có thêm hai giá trị là một và hai tuần. Nếu xáo cột ngày mà giữ nguyên cột tuần, một số cây vẫn có thể xếp đúng hai khách vì chúng vốn hỏi về tuần. Lúc này mức giảm khi xáo riêng cột ngày có thể nhỏ hơn ta tưởng."),
    p("To investigate the role of advance booking, shuffle both columns using the same permutation of slips. The day and week values still agree with each other, but the pair now belongs to a different visitor. Comparing that loss with the single-column test shows how one useful piece of information can be distributed across multiple features.",
      "Để kiểm tra vai trò của thông tin đặt sớm, ta có thể xáo cả hai cột bằng cùng một thứ tự phiếu. Khi ấy số ngày và số tuần vẫn khớp nhau, nhưng cặp số đã chuyển sang khách khác. So mức mất điểm với lần xáo riêng giúp ta nhận ra vì sao một thông tin hữu ích có thể bị chia nhỏ giữa hai cột."),
    p("In a model review, I’d bring the shuffle results along with a few actual bookings ranked highly by the forest. If the shift supervisor recognizes a group with unusual scheduling needs, we have a reason to examine that group separately before handing the call list to staff.",
      "Trong một buổi duyệt mô hình, tôi sẽ đưa cả kết quả xáo và vài phiếu cụ thể mà rừng xếp cao. Nếu người trực ca nhận ra một nhóm khách có lịch đặc biệt, ta có thêm lý do để kiểm tra riêng nhóm ấy trước khi giao danh sách cho nhân viên gọi."),
    p("To test the claim about stability, choose ten fixed bookings and refit the forest several times on different samples. For each booking, record the range from the lowest probability to the highest and compare it with the corresponding range for a single tree. If the forest gives a narrower range, you have a concrete example of reduced variation for those particular bookings.",
      "Muốn kiểm tra lời hứa về độ ổn định, ta có thể chọn mười phiếu cố định rồi học lại rừng vài lần với các mẫu khác nhau. Với mỗi phiếu, ghi khoảng từ xác suất thấp nhất tới cao nhất và so với khoảng tương ứng của một cây đơn. Nếu khoảng của rừng hẹp hơn, ta đã có một minh hoạ cụ thể về mức dao động giảm trên những phiếu ấy."),
    loi("A team changes booking rules based on the forest’s top feature, assuming that importance identifies the cause of absences. Features with many distinct values offer more opportunities for a good split, which can bias built-in importance. Even the shuffle test only reveals model reliance. Establishing the effect of a policy requires a different study.",
      "Có đội lấy cột đứng đầu trong rừng để quyết định thay đổi quy định đặt phòng vì nghĩ cột quan trọng nhất là nguyên nhân gây vắng. Cột có nhiều giá trị thường có nhiều cơ hội tìm được mốc chia tốt, nên điểm tích hợp có thể thiên về nó. Ngay cả phép xáo cũng chỉ cho thấy mô hình dựa vào cột nào, còn muốn kết luận về tác động của quy định thì cần cách nghiên cứu khác."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Train a five-tree forest on three numeric columns and take the first booking after the split. Print individual probabilities and compare their average with the forest’s answer.", "Dạy rừng năm cây trên ba cột số, rồi lấy phiếu đầu tiên sau mốc chia. In từng xác suất và so trung bình với câu trả lời của rừng."], ["Count distinct bookings in the first tree’s sample to check how sampling with replacement works.", "Đếm số phiếu khác nhau trong mẫu của cây đầu tiên để kiểm tra chuyện rút có hoàn lại."],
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
    p("The <code>estimators_</code> list gives us individual trees and <code>estimators_samples_</code> records the sampled row indices. The first tree sees just 3,024 distinct bookings in 4,800 draws. The average calculated at full precision and the forest prediction both round to 0.138.",
      "Danh sách <code>estimators_</code> cho ta từng cây, còn <code>estimators_samples_</code> ghi chỉ số phiếu được rút. Cây đầu chỉ gặp 3.024 phiếu khác nhau trong 4.800 lượt rút. Trung bình tính từ số đầy đủ và kết quả của rừng cùng làm tròn thành 0,138."),
  ],
  tuKiem: [
    [["Why does each tree see only some distinct bookings?", "Vì sao mỗi cây chỉ gặp một phần số phiếu?"],
      ["Replacing slips allows some to appear repeatedly. Others may never be drawn at all.", "Ta trả phiếu sau mỗi lần rút nên một số phiếu xuất hiện nhiều lần. Những phiếu khác có thể chưa được rút lần nào."]],
    [["Does this forest count each tree’s predicted label as a vote?", "Rừng có đếm phiếu theo nhãn của từng cây không?"],
      ["Scikit-learn averages probabilities for each class and chooses the largest average. This preserves how strongly each tree favors a class.", "Scikit-learn lấy trung bình xác suất của từng lớp rồi chọn lớp cao nhất. Cách này giữ được mức độ nghiêng về mỗi lớp của từng cây."]],
    [["Can adding trees fix a shared error?", "Tăng số cây có sửa được lỗi chung không?"],
      ["Averaging cannot supply information missing from every tree. Adding trees mainly reduces fluctuations due to random sampling.", "Nếu mọi cây đều thiếu cùng một thông tin, lấy trung bình không tạo ra thông tin ấy. Tăng số cây chủ yếu giúp kết quả bớt dao động do chọn mẫu."]],
    [["Why can the two importance rankings differ?", "Vì sao hai cách đo tầm quan trọng cho thứ tự khác nhau?"],
      ["One measures reductions in impurity during training. The other measures lost performance after shuffling fresh inputs, so they address different questions.", "Một cách đo mức giảm độ lẫn trong lúc học. Cách kia đo mức mất điểm khi xáo dữ liệu mới, nên hai cách đang trả lời hai câu hỏi khác nhau."]],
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
