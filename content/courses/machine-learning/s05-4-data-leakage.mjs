import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A new LabFlow model gets all 1,200 test bookings right. The receptionist is delighted until she tries it on a fresh reservation and the program asks how many minutes the visitor spent in the room. We’ll trace when each field becomes available, run the flawed and corrected experiments side by side and see how even an average can leak information.", "Một mô hình mới của LabFlow đoán đúng cả 1.200 lượt kiểm tra. Người trực quầy mừng tới lúc hỏi xem có thể chạy thử trên phiếu vừa đặt hay không, vì chương trình đòi nhập số phút khách đã dùng phòng. Ta sẽ lần theo thời điểm từng cột xuất hiện, chạy lại cả bản sai lẫn bản đúng rồi xem vì sao ngay cả việc tính trung bình cũng có thể làm lộ dữ liệu."],
  noiDung: [
    h("What does a blank know?",
      "Cột trống biết chuyện gì?"),
    p("At reservation time the desk knows the group size, lead time and whether the visitor selected a reminder. Only after the session does it know who turned up and how long they stayed. Using a field that becomes available later to make an earlier prediction gives the model a glimpse of the future. This is one form of <strong>data leakage</strong>.",
      "Lúc khách bấm đặt, quầy biết nhóm có mấy người, đặt trước bao nhiêu ngày và có chọn nhắc lịch hay không. Tới cuối buổi, quầy mới biết khách có đến và ở lại bao lâu. Nếu một cột chỉ có giá trị ở thời điểm sau mà ta dùng nó để đoán ở thời điểm trước, máy đã được nhìn lén tương lai. Đó là một dạng <strong>rò rỉ dữ liệu</strong>."),
    p("Suppose three people book at 9, 10 and 11 for sessions starting at 14. The first stays 40 minutes, the second misses the appointment and the third stays 60 minutes. Compare the three points on the left of the picture with the 14-hour mark. Could the desk have known any outcomes when it took those bookings?",
      "Giả sử ba khách đặt lúc 9 giờ, 10 giờ và 11 giờ, cả ba đều hẹn tới lúc 14 giờ. Khách đầu tới và dùng phòng 40 phút, khách thứ hai vắng, khách cuối ở lại 60 phút. Trong hình, hãy nhìn ba chấm ở bên trái và mốc 14 giờ để xem lúc đặt đã có thể biết kết quả của ai chưa."),
    hinh({x:[8,16],y:[0,4],truc:["hour","giờ","booking","phiếu"],ve:[{diem:[[9,1],[10,2],[11,3]],chu:["booked","đặt"]},{doan:[[14,0],[14,4]],net:"dut",chu:["start","bắt đầu"]},{diem:[[14+40/60,1],[15,2],[15,3]],mau:"cam",chu:["recorded","ghi sổ"]}]},"Here the desk records attendance at departure or at 15 for a missed visit.","Quầy ghi sổ lúc khách về hoặc lúc 15 giờ nếu khách vắng."),
    p("All three usage fields are blank at reservation time. After the ledger closes, only the second one is blank. Treating blanks as absences would get all three cases right. You could delete the usage column entirely and still make the same mistake by retaining a flag that says whether the value was missing.",
      "Cả ba phiếu đều có ô phút dùng trống lúc mới đặt. Sau khi chốt sổ, chỉ phiếu thứ hai còn trống, nên nếu lấy ô trống làm dấu vắng thì ta đoán đúng cả ba. Điều đáng chú ý là ta có thể bỏ hẳn cột phút dùng mà vẫn mắc lỗi nếu giữ lại một cột khác ghi ô ấy có trống hay không."),
    h("Two runs on the same ledger",
      "Hai lần chạy trên cùng sổ"),
    p("For the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), train on the first 4,800 bookings and grade the remaining 1,200. Both runs use logistic regression, which estimates the probability of an absence from the selected fields. We keep the split and training procedure fixed so that we can see the effect of a single decision, whether to include the missing-value flag.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta dùng 4.800 lượt đầu để học và 1.200 lượt sau để chấm. Cả hai lần đều dùng hồi quy logistic, mô hình trả về xác suất vắng dựa trên các cột được chọn. Ta giữ nguyên cách chia và cách dạy để nhìn rõ tác dụng của đúng một thay đổi, đó là có đưa dấu ô trống vào hay không."),
    p("We’ll read two scores. Accuracy measures the fraction of correct decisions when the model must pick attendance or absence. AUC measures how well risk scores rank absences above arrivals. With two absences and two arrivals there are four pairs to compare. Ranking three correctly gives 0.75, with a tie worth half a point for that pair.",
      "Ta đọc hai con số. Accuracy là tỷ lệ đoán đúng khi máy phải chọn vắng hay đến, còn AUC đo khả năng xếp lượt vắng lên trước lượt đến theo điểm rủi ro. Nếu có hai người vắng và hai người tới, ta có bốn cặp để so, xếp đúng ba cặp thì được 0,75. Trường hợp hai điểm bằng nhau được tính nửa điểm cho cặp ấy."),
    chay(`import pandas as pd
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LogisticRegression
from sklearn.metrics import accuracy_score, roc_auc_score

d = pd.read_csv("bookings.csv")
d["blank"] = d.minutes_used.isna().astype(int)
cols = ["lead_days", "reminder", "group_size", "past_no_shows"]
y = d.no_show
print("case      accuracy    AUC")
for name, fields in [("leak", cols + ["blank"]), ("clean", cols)]:
    X = d[fields]
    pipe = make_pipeline(StandardScaler(), LogisticRegression())
    pipe.fit(X.iloc[:4800], y.iloc[:4800])
    test = X.iloc[4800:]
    pred = pipe.predict(test)
    score = pipe.predict_proba(test)[:, 1]
    truth = y.iloc[4800:]
    print(f"{name:5}     {accuracy_score(truth, pred):.3f}       {roc_auc_score(truth, score):.3f}")`, `case      accuracy    AUC
leak      1.000       1.000
clean     0.815       0.647`, "python"),
    p("The <code>isna</code> call marks blanks and <code>astype</code> converts the marks to ones and zeros. The loop builds a fresh processing chain for each run. Its scaler learns a reference for each column before the model learns from the labels. The <code>fit</code> call receives only the first portion, while <code>predict</code> and <code>predict_proba</code> return labels and probabilities for the same later bookings.",
      "Dòng <code>isna</code> đánh dấu ô trống, rồi <code>astype</code> đổi dấu ấy thành 1 hoặc 0. Vòng lặp tạo một chuỗi xử lý mới cho từng lần chạy, trong đó bộ chuẩn hoá học mốc của từng cột trước khi mô hình học từ nhãn. Dòng <code>fit</code> chỉ nhận phần đầu, còn <code>predict</code> và <code>predict_proba</code> nhận cùng phần sau để trả về nhãn và xác suất."),
    p("The final functions compare those outputs with the actual outcomes. AUC uses the probability column for absence. Look at the pair of bars on the right to see how much more the ranking score changes when we remove that flag.",
      "Hai hàm cuối so với đáp án thật, trong đó AUC dùng cột xác suất của nhãn vắng. Nhìn cặp cột bên phải, bạn sẽ thấy việc bỏ dấu ô trống ảnh hưởng tới khả năng xếp hạng rõ hơn tới tỷ lệ đoán đúng."),
    hinh({x:[0,7],y:[0,1.2],ve:[{cot:[[1,1],[4,1]],chu:["leak","lộ"]},{cot:[[2,.815],[5,.647]],mau:"cam",chu:["clean","đúng"]}]},"Accuracy on the left and AUC on the right, with and without the flag.","Tỷ lệ đúng ở trái, AUC ở phải, khi có và khi bỏ dấu ô trống."),
    p("The flawed run scores 1 on both measures because the flag exactly matches the answer. The corrected run gets 0.815 and 0.647. Across the full ledger, predicting attendance every time already gets about 81% right. If staff can make only a few reminder calls, the order matters. Our next question would be how many people near the top of the list actually missed their appointments.",
      "Bản sai đạt 1 ở cả hai chỉ số vì dấu ô trống trùng hẳn với đáp án. Bản đúng còn 0,815 và 0,647, trong khi chỉ cần đoán ai cũng đến đã đúng khoảng 81% trên cả sổ. Nếu quầy có ít người để gọi nhắc, thứ tự ưu tiên mới là điều đáng xem, nên ta sẽ hỏi tiếp trong nhóm đầu danh sách có bao nhiêu lượt thực sự vắng."),
    h("Leakage without looking at answers",
      "Rò rỉ ngay cả khi chưa nhìn đáp án"),
    p("Suppose training contains bookings made two and four days ahead, while testing contains one made twelve days ahead. Subtract the training average and the two-day booking becomes minus one. Include all three and the average becomes six, turning the same booking into minus four. A future customer has changed the way the model sees an old one.",
      "Giả sử tập học có hai lượt đặt trước hai và bốn ngày, còn tập kiểm tra có một lượt đặt trước mười hai ngày. Trừ trung bình của tập học thì lượt hai ngày thành âm một, nhưng nếu tính trên cả ba lượt thì trung bình thành sáu và cùng lượt ấy biến thành âm bốn. Thế là một khách tương lai đã thay đổi cách máy nhìn khách cũ."),
    p("A device encoder can make a similar mistake by learning its list of names from the full ledger. It knows a scanner is coming even though the desk buys one only after training closes. The impact may be small and the score may even fall, but the experiment no longer resembles the situation we meant to simulate.",
      "Với bộ mã hoá tên thiết bị, lỗi tương tự xảy ra khi ta học danh sách tên trên cả sổ. Máy đã biết trước sẽ có máy quét dù quầy mới mua nó sau ngày chốt tập học. Mức ảnh hưởng có thể nhỏ, thậm chí điểm có thể giảm, nhưng phép thử đã khác với tình huống ta cần mô phỏng."),
    p("There’s a subtlety in LabFlow’s <code>past_no_shows</code> field. The generator updates the history immediately after each row, so we treat that history as available in this exercise. With a real ledger, yesterday’s booking might be for next week. You can’t count a missed visit from that booking in today’s history.",
      "Ở LabFlow, cột <code>past_no_shows</code> còn có một chi tiết dễ bỏ qua. Bộ sinh cập nhật lịch sử ngay sau mỗi dòng, nên trong bài ta coi lịch sử ấy là thông tin đã có. Khi làm với sổ thật, nếu lượt trước đặt hôm qua nhưng hẹn tuần sau, ta chưa thể đếm khách ấy vào số lần vắng hôm nay."),
    p("Here’s a test you can run without reading every line of the previous developer’s code. Copy the ledger, pick a cutoff in the middle of the day and hide every outcome recorded after that time. Rebuild the features for bookings made before the cutoff. Their prediction inputs should match the original version exactly. If a value changes, you have a column name and a specific booking to trace back to its source.",
      "Có một phép thử giúp tìm lỗi này mà không cần đọc hết mã của người viết trước. Ta lấy một bản sao của sổ, chọn một thời điểm giữa ngày rồi che mọi kết quả được ghi sau thời điểm ấy. Khi dựng lại thông tin cho những lượt đặt trước giờ đó, các cột dùng để đoán phải giống hệt lúc chưa che. Nếu một cột đổi, ta đã có tên cột và một phiếu cụ thể để lần ngược về nguồn."),
    p("Suppose one visitor books at nine and again at ten, with the first session scheduled for two in the afternoon. Hide outcomes recorded after noon. If the prior absence count on the ten o’clock slip drops from one to zero, the join has used information that arrived too late. Sorting the ledger so the nine o’clock row comes first won’t solve the problem. The order in which bookings arrive can differ from the order in which their outcomes become known.",
      "Chẳng hạn khách có hai lượt đặt lúc 9 giờ và 10 giờ, lượt đầu hẹn tới lúc 14 giờ. Nếu che kết quả sau 12 giờ mà số lần vắng trên phiếu 10 giờ giảm từ một xuống không, ta biết phép ghép đã dùng thông tin đến muộn. Đổi thứ tự dòng để lượt 9 giờ đứng trước lượt 10 giờ vẫn không chữa được lỗi, vì thứ tự đặt và thứ tự có kết quả là hai chuyện khác nhau."),
    p("The same test works for an assistant that reads text. If the task is to predict how a support case should be handled, hide the closing notes. They may appear in the very same conversation as the original question, making them easy to overlook when you collect examples.",
      "Khi chấm một trợ lý đọc văn bản, ta cũng có thể dùng phép thử này. Nếu đề bài yêu cầu dự đoán cách xử lý một yêu cầu hỗ trợ, phần ghi chú đóng vụ việc phải được che đi, kể cả khi nó nằm trong cùng một đoạn hội thoại với câu hỏi ban đầu."),
    loi("A team joins today’s history onto old bookings, assuming that matching visitor IDs guarantees the correct absence count. A booking can end up carrying its own outcome. Record when each outcome became known and count only those already available before the new booking arrived.",
      "Có đội ghép bảng lịch sử hiện tại vào phiếu cũ vì nghĩ mã khách giống nhau thì số lần vắng cũng đúng. Hậu quả là một lượt có thể mang cả kết quả của chính nó. Hãy lưu thời điểm kết quả được ghi nhận và chỉ cộng những lần đã biết trước khi phiếu mới xuất hiện."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Compute the lead-time reference on the entire ledger and then on training data alone. Transform the first test booking with each fitted scaler and record both answers.", "Tính mốc số ngày đặt trước trên cả sổ rồi trên tập học. Dùng mỗi mốc để đổi cùng phiếu kiểm tra đầu tiên và ghi lại hai kết quả."], ["Cross-tabulate attendance and missing usage times. Write one sentence explaining why dropping the original column alone is insufficient.", "Lập bảng đếm dấu vắng theo tình trạng trống của cột phút dùng. Viết một câu giải thích vì sao bỏ cột gốc vẫn chưa đủ."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler

d = pd.read_csv("bookings.csv")
X = d[["lead_days"]]
a, b = X.iloc[:4800], X.iloc[4800:]
for data in (X, a):
    s = StandardScaler().fit(data)
    print(len(data), round(s.mean_[0], 4), round(s.transform(b)[0, 0], 4))
print(pd.crosstab(d.no_show, d.minutes_used.isna()).to_numpy())`, `6000 5.458 -0.7671
4800 5.4929 -0.7742
[[4876    0]
 [   0 1124]]`, "python"),
    p("The references of 5.458 and 5.4929 produce different results, and the scaler also learns the spread. All 4,876 arrivals have recorded minutes and all 1,124 absences have blanks. The two zeros off the diagonal show that the flag copies the answer perfectly.",
      "Hai mốc 5,458 và 5,4929 cho hai kết quả khác nhau vì bộ chuẩn hoá còn học cả độ phân tán. Bảng cuối có 4.876 lượt tới đều có số phút và 1.124 lượt vắng đều trống. Hai ô ngoài đường chéo bằng không cho thấy dấu trống đã chép nguyên đáp án."),
  ],
  tuKiem: [
    [["Does a chronological split automatically prevent leakage?", "Chia theo thời gian có tự chặn rò rỉ không?"],
      ["Usage time still reveals a future outcome within each row. We also need to check when every value became available.", "Cột phút dùng vẫn chứa kết quả tương lai ngay trên mỗi dòng. Ta còn phải kiểm tra thời điểm biết từng giá trị."]],
    [["Why fit the scaler on training data alone?", "Vì sao bộ chuẩn hoá chỉ học trên train?"],
      ["The reference and spread should reflect information available during training. Using the whole ledger lets future bookings influence the scale.", "Mốc và độ phân tán phải phản ánh thông tin khi dạy máy. Nếu dùng cả sổ thì khách tương lai đã góp phần đổi thang đo."]],
    [["Does an unusually high score prove leakage?", "Điểm cao bất thường có chứng minh rò rỉ không?"],
      ["It’s a reason to investigate because some tasks really are easy. Trace the strongest feature to its source and rerun without it.", "Đó là lý do để kiểm tra, vì có bài toán vốn dễ. Hãy truy nguồn cột mạnh nhất và thử lại khi bỏ nó."]],
    [["Why evaluate both runs on the same test set?", "Vì sao hai bản phải dùng cùng tập kiểm tra?"],
      ["That keeps the questions and answers fixed. Changing visitors as well would make it hard to tell whether the feature or an easier group caused the difference.", "Như vậy ta giữ nguyên các câu hỏi và đáp án. Nếu đổi cả khách thì khó biết chênh lệch đến từ cột mới hay từ nhóm dễ đoán hơn."]],
  ],
  phongVan: [
    [["Where would you start investigating a perfect score?", "Anh bắt đầu điều tra điểm tuyệt đối ở đâu?"],
      ["“I’d take a brand-new booking and try to fill in each field. For anything that requires waiting until the visitor leaves, I’d trace derived columns too and rerun with the same split.”", "“Tôi xin một phiếu vừa đặt và thử điền từng cột. Cột nào cần đợi khách về thì tôi truy tiếp xem có cột nào được tính từ nó rồi chạy lại trên cùng mốc chia.”"]],
    [["How do you check visitor history?", "Anh kiểm tra lịch sử khách thế nào?"],
      ["“I’d reconstruct the ledger as it stood at booking time and compare it with the training table. I’d include overlapping reservations because premature counts are easiest to spot there.”", "“Tôi dựng lại sổ tại thời điểm đặt và so với bảng dùng để học. Tôi chọn cả trường hợp khách có hai lịch chồng thời gian vì ở đó lỗi đếm sớm dễ lộ nhất.”"]],
  ],
  tiep: link("machine-learning", "ml-5-5-luu-nap-an-toan", "5.5 — Saving and loading models safely: joblib, why pickle can run code, skops and ONNX", "5.5 — Lưu và nạp mô hình an toàn: joblib, vì sao pickle có thể chạy mã, skops và ONNX"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-7-chuoi-thoi-gian", "10.7 — Machine learning on time series: lag features, time-based splits and leakage from the future", "10.7 — Machine learning trên chuỗi thời gian: đặc trưng trễ, chia theo thời gian và rò rỉ từ tương lai"), link("machine-learning", "ml-7-2-metric-phan-loai", "7.2 — Classification metrics: accuracy is not enough", "7.2 — Chỉ số cho phân loại: accuracy chưa đủ")],
});
