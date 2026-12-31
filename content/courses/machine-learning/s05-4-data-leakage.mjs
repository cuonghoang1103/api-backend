import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A new LabFlow model gets all 1,200 test bookings right. The receptionist is delighted until she tries it on a fresh reservation and the program asks how many minutes the visitor spent in the room. We’ll trace when each field becomes available, run the flawed and corrected experiments side by side and see how even an average can leak information.", "Một mô hình mới của LabFlow đoán đúng cả 1.200 lượt kiểm tra. Người trực quầy mừng tới lúc hỏi xem có thể chạy thử trên phiếu vừa đặt hay không, vì chương trình đòi nhập số phút khách đã dùng phòng. Ta sẽ lần theo thời điểm từng cột xuất hiện, chạy lại cả bản sai lẫn bản đúng rồi xem vì sao ngay cả việc tính trung bình cũng có thể làm lộ dữ liệu."],
  noiDung: [
    h("What does a blank know?",
      "Cột trống biết chuyện gì?"),
    p("At reservation time the desk knows the group size, lead time and whether the visitor selected a reminder. Only after the session does it know who turned up and how long they stayed. Using a field that becomes available later to make an earlier prediction gives the model a glimpse of the future. This is one form of <strong>data leakage</strong>.",
      "Lúc khách bấm đặt, quầy biết nhóm có mấy người, đặt trước bao nhiêu ngày và có chọn nhắc lịch hay không. Tới cuối buổi, quầy mới biết khách có đến và ở lại bao lâu. Nếu một cột chỉ có giá trị ở thời điểm sau mà ta dùng nó để đoán ở thời điểm trước, máy đã được nhìn lén tương lai. Đó là một dạng <strong>rò rỉ dữ liệu</strong>."),
    p("Suppose three people book at 9, 10 and 11 for sessions starting at 14. The first stays 40 minutes, the second misses the appointment and the third stays 60 minutes. Compare the three points on the left of the picture with the 14-hour mark. Could the desk have known any outcomes when it took those bookings?",
      "Giả sử ba khách đặt lúc 9 giờ, 10 giờ và 11 giờ, cả ba đều hẹn tới lúc 14 giờ. Khách đầu tới và dùng phòng 40 phút, khách thứ 2 vắng, khách cuối ở lại 60 phút. Trong hình, hãy nhìn 3 chấm ở bên trái và mốc 14 giờ để xem lúc đặt đã có thể biết kết quả của ai chưa."),
    hinh({x:[8,16],y:[0,4],truc:["hour","giờ","booking","phiếu"],ve:[{diem:[[9,1],[10,2],[11,3]],chu:["booked","đặt"]},{doan:[[14,0],[14,4]],net:"dut",chu:["start","bắt đầu"]},{diem:[[14+40/60,1],[15,2],[15,3]],mau:"cam",chu:["recorded","ghi sổ"]}]},"Here the desk records attendance at departure or at 15 for a missed visit.","Quầy ghi sổ lúc khách về hoặc lúc 15 giờ nếu khách vắng."),
    p("All three usage fields are blank at reservation time. After the ledger closes, only the second one is blank. Treating blanks as absences would get all three cases right. You could delete the usage column entirely and still make the same mistake by retaining a flag that says whether the value was missing.",
      "Cả ba phiếu đều có ô phút dùng trống lúc mới đặt. Sau khi chốt sổ, chỉ phiếu thứ hai còn trống, nên nếu lấy ô trống làm dấu vắng thì ta đoán đúng cả 3. Điều đáng chú ý là ta có thể bỏ hẳn cột phút dùng mà vẫn mắc lỗi nếu giữ lại một cột khác ghi ô ấy có trống hay không."),
    h("Two runs on the same ledger",
      "Hai lần chạy trên cùng sổ"),
    p("For the dataset from lesson 0.1, train on the first 4,800 bookings and grade the remaining 1,200. Both runs use logistic regression, which estimates the probability of an absence from the selected fields. We keep the split and training procedure fixed so that we can see the effect of a single decision, whether to include the missing-value flag.",
      "Với bộ dữ liệu ở bài 0.1, ta dùng 4.800 lượt đầu để học và 1.200 lượt sau để chấm. Cả hai lần đều dùng hồi quy logistic, mô hình trả về xác suất vắng dựa trên các cột được chọn. Ta giữ nguyên cách chia và cách dạy để nhìn rõ tác dụng của đúng một thay đổi, đó là có đưa dấu ô trống vào hay không."),
    p("We’ll read two scores. Accuracy measures the fraction of correct decisions when the model must pick attendance or absence. AUC measures how well risk scores rank absences above arrivals. With two absences and two arrivals there are four pairs to compare. Ranking three correctly gives 0.75, with a tie worth half a point for that pair.",
      "Ta đọc hai con số. Accuracy là tỷ lệ đoán đúng khi máy phải chọn vắng hay đến, còn AUC đo khả năng xếp lượt vắng lên trước lượt đến theo điểm rủi ro. Nếu có hai người vắng và hai người tới, ta có 4 cặp để so, xếp đúng ba cặp thì được 0,75. Trường hợp 2 điểm bằng nhau được tính nửa điểm cho cặp ấy."),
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
    p("After reading the ledger, <code>isna</code> finds blank usage times and <code>astype</code> turns each mark into a 1 or 0 in <code>blank</code>. The list <code>cols</code> holds four facts known at booking time and y holds the answer. The loop runs <code>leak</code> with the flag first, then <code>clean</code> with just the four original fields. Each run gets a fresh scaler and model so nothing learned in the first run carries into the second.",
      "Sau khi đọc sổ, ta dùng <code>isna</code> tìm ô phút dùng bị bỏ trống rồi nhờ <code>astype</code> đổi dấu ấy thành 1 hoặc 0 trong cột <code>blank</code>. Danh sách <code>cols</code> giữ 4 thông tin đã có lúc đặt, còn y giữ đáp án. Vòng lặp thử bản <code>leak</code> có thêm dấu trống trước, rồi tới bản <code>clean</code> chỉ dùng 4 cột ban đầu. Mỗi lượt đều tạo bộ chuẩn hoá và mô hình mới để lần sau khỏi dùng lại những gì máy đã học ở lần trước."),
    p("At <code>fit</code>, both scaler and model see only the first 4,800 bookings. On the remainder, <code>predict</code> picks a label for accuracy, while <code>predict_proba</code> supplies the absence probabilities for AUC. Look at the pair on the right. Removing the flag changes the ranking score much more than the fraction of correct labels.",
      "Ở dòng <code>fit</code>, cả bộ chuẩn hoá lẫn mô hình chỉ thấy 4.800 lượt đầu. Với phần còn lại, <code>predict</code> chọn vắng hay tới để tính accuracy, còn <code>predict_proba</code> cho ta cột xác suất vắng để tính AUC. Nhìn cặp cột bên phải, bạn sẽ thấy khi bỏ dấu trống, khả năng xếp hạng giảm mạnh hơn tỷ lệ đoán đúng."),
    hinh({x:[0,7],y:[0,1.2],tenX:[[1,["leak","lộ"]],[2,["clean","đúng"]],[4,["leak","lộ"]],[5,["clean","đúng"]]],ve:[{cot:[[1,1],[4,1]],chu:["leak","lộ"]},{cot:[[2,.815],[5,.647]],mau:"cam",chu:["clean","đúng"]}]},"Accuracy on the left and AUC on the right, with and without the flag.","Tỷ lệ đúng ở trái, AUC ở phải, khi có và khi bỏ dấu ô trống."),
    p("The flawed run scores 1 on both measures because the flag copies the answer. The corrected scores are 0.815 and 0.647. Is 0.815 enough to justify using the model? On those same 1,200 bookings, always predicting attendance already scores 0.8075. With only a few people available to make calls, we’d want to know how many absences the shortlist catches. We’ll test that in lesson 8.4.",
      "Bản sai đạt 1 ở cả hai chỉ số vì dấu trống trùng hẳn với đáp án. Bản đúng còn 0,815 và 0,647, nhưng liệu 0,815 có đáng để quầy dùng máy không? Trên đúng 1.200 lượt ấy, cứ đoán ai cũng tới đã được 0,8075. Nếu chỉ có vài người trực để gọi nhắc, ta cần biết trong nhóm đầu danh sách có bao nhiêu khách thực sự vắng, chuyện sẽ thử ở bài 8.4."),
    h("Leakage without looking at answers",
      "Rò rỉ ngay cả khi chưa nhìn đáp án"),
    p("Suppose training contains bookings made two and four days ahead, while testing contains one made twelve days ahead. Subtract the training average and the two-day booking becomes minus one. Include all three and the average becomes six, turning the same booking into minus four. A future customer has changed the way the model sees an old one.",
      "Giả sử tập học có 2 lượt đặt trước 2 và 4 ngày, còn tập kiểm tra có 1 lượt đặt trước 12 ngày. Trừ trung bình của tập học thì lượt 2 ngày thành −1, nhưng nếu tính trên cả ba lượt thì trung bình thành 6 và cùng lượt ấy biến thành −4. Thế là một khách tương lai đã thay đổi cách máy nhìn khách cũ."),
    p("A device encoder can make a similar mistake by learning its list of names from the full ledger. It knows a scanner is coming even though the desk buys one only after training closes. The impact may be small and the score may even fall, but the experiment no longer resembles the situation we meant to simulate.",
      "Với bộ mã hoá tên thiết bị, lỗi tương tự xảy ra khi ta học danh sách tên trên cả sổ. Máy đã biết trước sẽ có máy quét dù quầy mới mua nó sau ngày chốt tập học. Mức ảnh hưởng có thể nhỏ, thậm chí điểm có thể giảm, nhưng phép thử đã khác với tình huống ta cần mô phỏng."),
    p("There’s a subtlety in LabFlow’s <code>past_no_shows</code> field. The generator updates the history immediately after each row, so we treat that history as available in this exercise. With a real ledger, yesterday’s booking might be for next week. You can’t count a missed visit from that booking in today’s history.",
      "Ở LabFlow, cột <code>past_no_shows</code> còn có một chi tiết dễ bỏ qua. Bộ sinh cập nhật lịch sử ngay sau mỗi dòng, nên trong bài ta coi lịch sử ấy là thông tin đã có. Khi làm với sổ thật, nếu lượt trước đặt hôm qua nhưng hẹn tuần sau, ta chưa thể đếm khách ấy vào số lần vắng hôm nay."),
    p("Here’s a test you can run without reading every line of the previous developer’s code. Copy the ledger, pick a cutoff in the middle of the day and hide every outcome recorded after that time. Rebuild the features for bookings made before the cutoff. Their prediction inputs should match the original version exactly. If a value changes, you have a column name and a specific booking to trace back to its source.",
      "Có một phép thử giúp tìm lỗi này mà không cần đọc hết mã của người viết trước. Ta lấy một bản sao của sổ, chọn một thời điểm giữa ngày rồi che mọi kết quả được ghi sau thời điểm ấy. Khi dựng lại thông tin cho những lượt đặt trước giờ đó, các cột dùng để đoán phải giống hệt lúc chưa che. Nếu một cột đổi, ta đã có tên cột và một phiếu cụ thể để lần ngược về nguồn."),
    p("Suppose one visitor books at nine and again at ten, with the first session scheduled for two in the afternoon. Hide outcomes recorded after noon. If the prior absence count on the ten o’clock slip drops from one to zero, the join has used information that arrived too late. Sorting the ledger so the nine o’clock row comes first won’t solve the problem. The order in which bookings arrive can differ from the order in which their outcomes become known.",
      "Chẳng hạn khách có 2 lượt đặt lúc 9 giờ và 10 giờ, lượt đầu hẹn tới lúc 14 giờ. Nếu che kết quả sau 12 giờ mà số lần vắng trên phiếu 10 giờ giảm từ 1 xuống 0, ta biết phép ghép đã dùng thông tin đến muộn. Đổi thứ tự dòng để lượt 9 giờ đứng trước lượt 10 giờ vẫn không chữa được lỗi, vì thứ tự đặt và thứ tự có kết quả là hai chuyện khác nhau."),
    p("The same test works for an assistant that reads text. If the task is to predict how a support case should be handled, hide the closing notes. They may appear in the very same conversation as the original question, making them easy to overlook when you collect examples.",
      "Khi chấm một trợ lý đọc văn bản, ta cũng có thể dùng phép thử này. Nếu đề bài yêu cầu dự đoán cách xử lý một yêu cầu hỗ trợ, phần ghi chú đóng vụ việc phải được che đi, kể cả khi nó nằm trong cùng một đoạn hội thoại với câu hỏi ban đầu."),
    loi("A team joins today’s history onto old bookings, assuming that matching visitor IDs guarantees the correct absence count. A booking can end up carrying its own outcome. Record when each outcome became known and count only those already available before the new booking arrived.",
      "Có đội ghép bảng lịch sử hiện tại vào phiếu cũ vì nghĩ mã khách giống nhau thì số lần vắng cũng đúng. Hậu quả là 1 lượt có thể mang cả kết quả của chính nó. Hãy lưu thời điểm kết quả được ghi nhận và chỉ cộng những lần đã biết trước khi phiếu mới xuất hiện."),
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
    p("The loop first fits on the whole ledger and then on a alone. Both runs transform b and print its first entry, so we can see the effect of learning references of 5.458 and 5.4929. The scaler learns spread as well, so check both quantities when investigating a mismatch. The final table shows recorded usage for all 4,876 arrivals and blanks for all 1,124 absences. The two zeros off the diagonal tell us the flag copied the answer.",
      "Ở lượt đầu của vòng lặp, <code>fit</code> tính trung bình trên cả sổ, còn lượt sau chỉ dùng a. Cả hai lần đều đổi cùng bảng b rồi lấy ô đầu tiên, nên ta thấy hai mốc 5,458 và 5,4929 cho hai kết quả khác nhau. Bộ chuẩn hoá còn học cả độ phân tán, vì thế đừng chỉ so trung bình khi tìm lỗi. Đến bảng đếm cuối, 4.876 lượt tới đều có số phút, còn 1.124 lượt vắng đều trống. Hai ô ngoài đường chéo bằng 0 cho thấy dấu trống đã chép nguyên đáp án."),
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
