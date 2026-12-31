import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["The LabFlow desk sends you a reservation for 120 minutes and three people. How long will the room be occupied if the group turns up? The old ledger has actual usage times, but the new slip gives you just the first two numbers. You’ll learn when the model needs answers, when it simply changes the way a number is represented and when it makes a prediction.", "Quầy LabFlow gửi cho bạn một lượt đặt 120 phút, nhóm ba người, rồi hỏi phòng sẽ bận bao lâu nếu cả nhóm tới. Trong sổ cũ có cả số phút dùng thật, còn phiếu mới chỉ có hai thông tin đầu. Bài này giúp bạn nhận ra lúc nào máy cần đáp án, lúc nào chỉ cần đổi cách ghi số và lúc nào mới thật sự đưa ra dự đoán."],
  noiDung: [
    h("Three jobs in one training session",
      "Ba việc trong cùng một buổi học"),
    p("Take three bookings lasting 60, 90 and 120 minutes. With 90 as our reference, the first is 30 minutes shorter, the second sits right on the reference and the third is 30 minutes longer. When a booking for 150 minutes comes in, the old reference gives us a new value of 60. We still have no idea how long the visitor will actually stay.",
      "Hãy lấy ba lượt đặt dài 60, 90 và 120 phút. Nếu lấy 90 làm mốc thì lượt đầu ngắn hơn 30 phút, lượt giữa vừa đúng mốc và lượt cuối dài hơn 30 phút. Khi đón lượt đặt 150 phút, ta vẫn dùng mốc cũ nên ghi thêm được một số là 60, dù chưa hề biết ai sẽ dùng phòng bao lâu."),
    p("Learning the reference from examples is called <code>fit</code>. Applying that reference to individual bookings is called <code>transform</code>. An object that performs this kind of conversion is a transformer. Follow the three points from their original booking lengths on the horizontal axis to the differences after subtracting 90.",
      "Thao tác tìm mốc từ ví dụ gọi là <code>fit</code>, còn áp mốc đã tìm được lên từng lượt gọi là <code>transform</code>. Một đối tượng biết biến đổi dữ liệu như vậy gọi là transformer. Nhìn ba chấm trên trục ngang rồi dóng xuống xem mỗi số phút đổi thành bao nhiêu khi trừ đi 90."),
    hinh({x:[45,165],y:[-45,75],truc:["booked","phút đặt","difference","chênh lệch"],ve:[{doan:[[60,-30],[150,60]]},{diem:[[60,-30],[90,0],[120,30]],chu:"train"},{diem:[[150,60]],mau:"cam",chu:["new","mới"]}]},"The orange point uses the same reference as the three training points.","Chấm màu cam dùng chung mốc với ba chấm trong tập học."),
    p("The new point extends the old line because the reference stayed fixed. Recompute the average on the lone 150-minute booking and it becomes 150, turning the longest booking into zero. A model that learned to associate zero with a 90-minute booking would start with the wrong interpretation.",
      "Chấm mới nối tiếp đúng đường cũ vì ta chưa thay mốc. Nếu tính lại trung bình trên riêng phiếu 150 phút thì mốc cũng là 150, thành ra lượt dài nhất lại biến thành số không. Một máy đã học rằng số không ứng với lượt 90 phút sẽ hiểu nhầm ngay từ đầu."),
    p("One step is still missing. Knowing that a booking is longer than usual doesn’t tell us how long the group will stay. Suppose those three groups used 40, 60 and 80 minutes respectively. Every extra 30 minutes booked went with an extra 20 minutes used. Following that pattern, we would predict 100 minutes of use for the 150-minute booking.",
      "Đến đây ta còn thiếu một bước, vì biết khách đặt dài hơn mức thường lệ chưa cho biết khách sẽ ở lại bao lâu. Giả sử ba nhóm trên dùng lần lượt 40, 60 và 80 phút, cứ đặt thêm 30 phút thì dùng thêm 20 phút. Với quy luật ấy, lượt đặt 150 phút sẽ được đoán là dùng 100 phút. Lần này ta đã có một <strong>dự đoán</strong> về điều chưa biết."),
    p("Check the vertical axis in the second picture. The same booking now maps to 100 instead of 60. The line passes through the three pairs recorded in the old ledger, and the new point represents the model’s answer.",
      "Nhìn trục đứng ở hình thứ hai, bạn sẽ thấy cùng một lượt 150 phút nay có giá trị 100 thay vì 60. Đường này đi qua cả ba cặp số trong sổ cũ, còn chấm mới là câu trả lời máy đưa ra."),
    hinh({x:[45,165],y:[0,120],truc:["booked","phút đặt","used","phút dùng"],ve:[{doan:[[60,40],[150,100]]},{diem:[[60,40],[90,60],[120,80]],chu:["actual","thực"]},{diem:[[150,100]],mau:"cam",chu:["guess","đoán"]}]},"The same input now gives a prediction in minutes used.","Cùng đầu vào nhưng kết quả là số phút dùng dự kiến."),
    p("Both pictures show straight lines, so how can you tell which operation you’re looking at? Ask whether learning the line required actual usage times. Changing the reference only required booking lengths. Learning the second line required both numbers for every visit.",
      "Hai hình cùng có đường thẳng, vậy làm sao biết mình đang nhìn việc nào? Hãy hỏi xem khi học, máy có cần số phút dùng thật hay không. Muốn đổi mốc thì chỉ cần số phút đặt, còn muốn học đường thứ hai thì phải biết cả hai số của từng lượt."),
    h("One interface across models",
      "Một giao diện cho nhiều mô hình"),
    p("Scikit-learn calls an object that learns something from data an estimator. A supervised model takes a feature table X and a sequence of answers y in <code>fit(X, y)</code>. Its <code>predict(X_new)</code> method returns a result for every new row. Switch from predicting minutes to predicting absences and the kind of answer changes, but those two calls still look familiar.",
      "Trong scikit-learn, đối tượng học được điều gì đó từ dữ liệu gọi là estimator. Với mô hình học có đáp án, <code>fit(X, y)</code> nhận bảng đầu vào X và dãy đáp án y, còn <code>predict(X_new)</code> trả về một kết quả cho mỗi dòng mới. Chuyển từ dự đoán số phút sang dự đoán vắng mặt thì kiểu câu trả lời đổi, nhưng cách gọi hai hàm vẫn quen thuộc."),
    p("For the data from the setup lesson (0.3 in study order, 0.1 in the course menu), we’re interested in time spent in the room conditional on attendance. Missed visits have a blank usage field, so <code>dropna</code> removes them before we select the two portions by booking ID. The IDs preserve the original order, allowing the boundary at 4,800 to stay in place even after filtering.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta chỉ xét nhóm có tới vì câu hỏi là thời gian sử dụng khi có mặt. Lượt vắng có ô trống ở cột phút dùng, nên dòng <code>dropna</code> bỏ chúng trước khi ta chọn hai phần theo mã lượt. Mã lượt giữ nguyên thứ tự ban đầu, thành ra mốc 4.800 vẫn chia đúng sổ dù đã bỏ bớt dòng."),
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a = d[d.booking_id <= 4800]
b = d[d.booking_id > 4800]
X = a[["minutes_booked", "group_size"]]
y = a.minutes_used
scale = StandardScaler()
z = scale.fit_transform(X)
model = LinearRegression().fit(z, y)
new = b[X.columns].head(2)
print(X.shape, y.shape, new.shape)
print(scale.mean_.round(2), z.mean(axis=0).round(6))
print(new.to_numpy())
print(model.predict(scale.transform(new)).round(2))`, `(3907, 2) (3907,) (2, 2)
[113.83   2.1 ] [-0.  0.]
[[120   2]
 [120   1]]
[83.92 82.06]`, "python"),
    p("The double brackets keep X as a two-column table while y is a sequence of 3,907 answers. <code>StandardScaler</code> learns each column’s average, subtracts it and divides by the standard deviation, a measure of how spread out that column is. This operation is called standardization. It puts minutes and head counts on scales that are easier to compare.",
      "Hai dấu ngoặc vuông giữ X là bảng hai cột, còn y là một dãy có 3.907 đáp án. <code>StandardScaler</code> học trung bình của từng cột rồi trừ mốc ấy và chia cho độ lệch chuẩn, tức mức phân tán thường thấy của cột. Cách đổi này gọi là chuẩn hoá, giúp ta nhìn số phút và số người trên hai thang đo dễ so sánh hơn."),
    p("The <code>fit_transform</code> call learns the reference values and converts the training table into z in one step. Each transformed column has a mean close to zero. The minus sign on zero comes from rounding a tiny negative number. The next line fits a linear regression model to relate the converted columns to usage time, and <code>head</code> selects two new slips for a trial.",
      "Dòng <code>fit_transform</code> vừa học mốc vừa đổi cả bảng học thành z, nên trung bình mỗi cột sau khi đổi gần bằng không. Dấu âm trước số không do làm tròn một số âm rất nhỏ. Dòng kế tiếp dạy mô hình hồi quy tuyến tính tìm quan hệ giữa hai cột đã đổi và số phút dùng, rồi <code>head</code> lấy hai phiếu mới để thử."),
    p("Both reservations are for 120 minutes, yet the predicted stay for two people is 83.92 minutes, almost two minutes longer than for one person. The last line uses <code>transform</code> to preserve the original conversion before calling <code>predict</code>. With just two rows, you can check by eye whether the results follow the order of the visitors.",
      "Cả hai phiếu đều đặt 120 phút nhưng nhóm hai người được dự đoán dùng 83,92 phút, hơn nhóm một người gần hai phút. Dòng cuối dùng <code>transform</code> để giữ nguyên cách đổi số, rồi mới gọi <code>predict</code>. Vì chỉ có hai dòng, ta có thể kiểm tra bằng mắt xem thứ tự kết quả có khớp với thứ tự khách hay không."),
    h("When two programs handle the same slip",
      "Khi một phiếu đi qua hai chương trình"),
    p("On a product team, the person training the model often gives the API developer one example input and its expected output. If the receiving program recalculates the reference from incoming bookings, the error may only become obvious when a second booking joins the batch. A useful check is to send one slip alone and then alongside a group that booked a much longer session.",
      "Ở đội làm sản phẩm, người huấn luyện thường gửi cho người viết API một ví dụ đầu vào và kết quả mong đợi. Nếu chương trình nhận một phiếu rồi tự tính lại mốc, lỗi chỉ lộ ra khi ta gửi thêm phiếu khác vào cùng đợt. Bởi vậy một phép thử đáng làm là gửi cùng phiếu ấy riêng lẻ rồi gửi kèm một nhóm đặt rất lâu."),
    p("Could you just write the conversion inside the prediction function? For a change from minutes to hours, both programs can divide by 60 and a small unit test can establish that they agree. Once the conversion depends on the training ledger, though, the recipient needs both the learned values and the calculation itself. The displayed value of 113.83 has already lost some decimal places.",
      "Một câu hỏi hay gặp ở đây là có thể viết luôn phép đổi số vào trong hàm dự đoán hay không. Nếu chỉ đổi phút sang giờ, cả hai chương trình đều có thể chia cho 60 và một bài kiểm tra nhỏ là đủ để biết chúng làm giống nhau. Nhưng một khi phép đổi phụ thuộc vào sổ học, người nhận cần cả số đã học lẫn cách tính, vì số 113,83 in trên màn hình đã mất vài chữ số sau dấu phẩy."),
    p("Try a booking of 114 minutes, very close to the reference. Round the reference to a whole number before subtracting and the booking becomes zero. With the full value, it still sits slightly above average. That tiny difference illustrates why handing the receiving program the entire fitted object is worth the effort.",
      "Có thể thử kiểm tra ngay với số phút đặt là 114, rất gần mốc. Nếu làm tròn mốc tới hàng đơn vị rồi mới trừ, phiếu này thành số không, trong khi dùng mốc đầy đủ thì nó vẫn nằm hơi cao hơn trung bình. Chênh lệch ấy nhỏ nhưng đủ để ta thấy vì sao nên chuyển cả đối tượng đã học sang chương trình nhận phiếu."),
    loi("It’s tempting to call <code>fit_transform</code> on incoming slips because that worked during training. Now the reference depends on the other visitors in the batch, so two requests for the same booking may yield different answers. Once training ends, keep the fitted scaler and call only <code>transform</code>.",
      "Có bạn gọi <code>fit_transform</code> trên phiếu mới vì thấy nó chạy được ở dòng học. Khi ấy mốc đổi theo khách đi cùng, khiến hai lần hỏi về cùng một đặt chỗ có thể nhận hai câu trả lời. Với mô hình đã học xong, hãy giữ đối tượng chuẩn hoá cũ và chỉ gọi <code>transform</code>."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Create a 120-minute booking for three people and add a second booking of 180 minutes for the same group size. Compare the first prediction when sent alone and as part of the pair.", "Tạo một phiếu 120 phút cho ba người, rồi ghép thêm phiếu 180 phút cùng cỡ nhóm. So sánh dự đoán đầu tiên khi gửi riêng và khi gửi cả hai."], ["Fit a fresh scaler on the pair and try the original model again. Explain why the answer changes even though the number of columns is still correct.", "Dùng một bộ chuẩn hoá mới trên hai phiếu rồi thử lại với mô hình cũ. Giải thích vì sao kết quả thay đổi dù số cột vẫn đúng."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.preprocessing import StandardScaler
from sklearn.linear_model import LinearRegression

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a = d[d.booking_id <= 4800]
X = a[["minutes_booked", "group_size"]]
s = StandardScaler().fit(X)
m = LinearRegression().fit(s.transform(X), a.minutes_used)
one = pd.DataFrame([[120, 3]], columns=X.columns)
batch = pd.concat([one, one.assign(minutes_booked=180)])
print(m.predict(s.transform(one)).round(2))
print(m.predict(s.transform(batch)).round(2))
print(m.predict(StandardScaler().fit_transform(batch)).round(2))`, `[85.78]
[ 85.78 123.17]
[ 55.59 104.93]`, "python"),
    p("The first result and the first number on the second line are both 85.78, exactly what we wanted to check. After refitting on the pair, both group sizes become zero because both groups have three people. The original model interprets zero as the average group size in its training ledger. The first prediction falls to 55.59 minutes.",
      "Dòng đầu và số đầu dòng hai đều là 85,78, đúng điều ta muốn kiểm tra. Khi học lại trên hai phiếu, cột số người luôn bằng ba nên sau khi trừ trung bình cả hai đều thành không. Mô hình cũ hiểu số không ấy là nhóm cỡ trung bình của sổ học, nên kết quả đầu tụt xuống 55,59 phút."),
  ],
  tuKiem: [
    [["Why does the scaler’s fit method work without y?", "Vì sao <code>fit</code> của bộ chuẩn hoá không cần y?"],
      ["It learns the reference and spread from each input column. Actual usage times play no part in that conversion.", "Nó chỉ học mốc và độ phân tán từ từng cột đầu vào. Số phút dùng thật không tham gia phép đổi ấy."]],
    [["When should you use fit_transform?", "Khi nào dùng <code>fit_transform</code>?"],
      ["Use it when learning a transformation and preparing training data for the next step. On test data, reuse the learned rule to keep the scale consistent.", "Khi vừa cần học cách đổi vừa cần bảng đã đổi để dạy bước sau. Với dữ liệu kiểm tra, ta dùng quy tắc đã học để giữ chung thang đo."]],
    [["Why must a single booking still be a two-dimensional table?", "Vì sao phiếu đơn vẫn phải là bảng hai chiều?"],
      ["The model needs to distinguish the number of examples from the number of features. One row with two columns describes a single booking with two attributes.", "Máy cần biết đâu là số phiếu và đâu là số đặc trưng. Một hàng hai cột biểu thị một khách với hai thông tin."]],
    [["How does y change when predicting absences?", "Đổi sang mô hình đoán vắng thì y thay đổi ra sao?"],
      ["Use attendance outcomes in place of usage times and keep missed visits in training. Dropping them would leave the model with only one possible answer.", "Ta dùng dấu vắng thay cho số phút dùng, nên cần giữ cả lượt vắng trong sổ học. Nếu bỏ chúng, máy chỉ thấy một loại đáp án."]],
  ],
  phongVan: [
    [["How do you detect a mismatch between training and prediction code?", "Anh kiểm tra lỗi giữa chương trình học và chương trình dự đoán thế nào?"],
      ["“I’d send a reference booking through both programs and compare each transformed column. If those agree but predictions differ, I’d check which model version each program uses.”", "“Tôi gửi một phiếu mẫu qua cả hai chương trình và so từng cột sau biến đổi. Nếu các cột khớp mà kết quả khác, tôi kiểm tiếp phiên bản mô hình đang dùng.”"]],
    [["How would you explain transform and predict to a new teammate?", "Anh giải thích transform và predict với đồng đội mới ra sao?"],
      ["“I’d start with converting minutes to hours. That still describes the known reservation, while predicting the length of the visit answers the question the desk actually cares about.”", "“Tôi hay lấy ví dụ đổi phút sang giờ. Đổi đơn vị vẫn nói về lịch đặt đã biết, còn đoán thời gian ở lại mới trả lời câu hỏi mà quầy đang chờ.”"]],
  ],
  tiep: link("machine-learning", "ml-5-3-pipeline", "5.3 — Pipelines: chaining preprocessing and model", "5.3 — Pipeline: nối bước tiền xử lý và mô hình"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-11-1-feature-engineering", "11.1 — Feature engineering techniques", "11.1 — Kỹ thuật feature engineering"), link("machine-learning", "ml-6-1-linear-regression", "6.1 — Linear regression", "6.1 — Hồi quy tuyến tính")],
});
