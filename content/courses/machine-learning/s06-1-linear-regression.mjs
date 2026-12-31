import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A group reserves a room for two hours. The receptionist wants to know when the cleaning crew might get in if the group arrives. The calendar gives a scheduled finish, while the usage ledger shows that many groups leave early. We’ll estimate minutes used from booking length and group size, then interpret each fitted coefficient for the desk.", "Một nhóm đặt phòng 2 tiếng, nhưng người trực quầy muốn biết khoảng mấy giờ có thể vào dọn nếu nhóm ấy tới. Nhìn lịch đặt chỉ biết giờ kết thúc dự kiến, còn sổ sử dụng cho thấy nhiều nhóm về sớm. Ta sẽ học cách ước lượng số phút dùng từ thời lượng đặt và cỡ nhóm, rồi đọc từng hệ số để trả lời câu hỏi của quầy."],
  noiDung: [
    h("Which line fits three points?",
      "Đường nào vừa với 3 chấm?"),
    p("Imagine three groups of two people booking 60, 90 and 120 minutes. The first group stays 40 minutes and the last stays 80. A straight line joining those points predicts 20 more minutes of use for every extra 30 minutes booked. The middle group actually stays 66 minutes, six more than the line predicts.",
      "Giả sử ba nhóm cùng có hai người, đặt lần lượt 60, 90 và 120 phút. Nhóm đầu dùng 40 phút, nhóm cuối dùng 80 phút, nên nếu nối 2 chấm ấy bằng đường thẳng thì cứ đặt thêm 30 phút ta sẽ đoán dùng thêm 20 phút. Nhưng nhóm giữa ở lại 66 phút, nhiều hơn 6 phút so với con số 60 trên đường nối."),
    p("Can we improve the middle prediction without moving too far away from the endpoints? Raise the whole line by two minutes and look at the three dashed segments connecting the new line to the observations.",
      "Có cách nào bớt sai ở giữa mà hai đầu vẫn gần đúng không? Hãy thử nâng cả đường lên 2 phút, rồi nhìn ba đoạn đứt nối từ đường mới tới các chấm thật."),
    hinh({x:[45,135],y:[30,90],truc:["booked","phút đặt","used","phút dùng"],ve:[{doan:[[60,42],[120,82]],chu:["fit","khớp"]},{diem:[[60,40],[90,66],[120,80]],mau:"cam",chu:["actual","thực"]},...[[60,40,42],[90,66,62],[120,80,82]].map(([x,y,z])=>({doan:[[x,y],[x,z]],net:"dut"}))]},"The fitted line predicts 42, 62 and 82 minutes.","Đường khớp dự đoán 42, 62 và 82 phút."),
    p("Subtract each prediction from the observed value to get residuals of minus two, four and minus two. Squaring each residual keeps errors on opposite sides from cancelling. Adding the squares gives 4 plus 16 plus 4, or 24. The original line costs 36 by the same measure, so the raised line is better.",
      "Lấy số thật trừ số đoán, ta có ba phần dư là −2, 4 và −2. Bình phương từng phần dư để lỗi hai phía khỏi triệt tiêu nhau rồi cộng lại, ta được 4 + 16 + 4 = 24. Đường cũ có tổng là 36, nên theo cách chấm này đường mới tốt hơn."),
    p("Ordinary linear regression searches for the line with the smallest sum of squared residuals, allowing the slope to change as well. For these three observations the raised line already achieves that minimum. The endpoint residuals match and the middle residual exactly balances them. Tilting the line brings one end closer and moves the other away by the same amount, increasing the sum of squares.",
      "Hồi quy tuyến tính thông thường tìm đường có tổng bình phương phần dư nhỏ nhất, kể cả khi ta cho phép đổi cả độ dốc. Với 3 chấm này, đường vừa vẽ đạt mức nhỏ nhất vì hai đầu lệch bằng nhau và phần dư ở giữa vừa đủ bù hai đầu. Nếu nghiêng thêm, một đầu sẽ gần hơn nhưng đầu kia sẽ xa hơn cùng 1 lượng, làm tổng bình phương tăng."),
    h("What happens when another person joins?",
      "Thêm một người thì đường đi đâu?"),
    p("Now add head count to the booking. Suppose each extra person adds two predicted minutes. For a 90-minute booking, the pair gets a prediction of 62 minutes and a group of three gets 64. The two lines have the same slope. Compare the gaps at both ends to see what stays fixed.",
      "Giờ thêm số người vào phiếu. Giả sử mỗi người tăng thêm làm dự đoán tăng 2 phút, vậy ở lượt đặt 90 phút, nhóm 2 người được đoán dùng 62 phút còn nhóm 3 người dùng 64 phút. Hai đường trong hình cùng dốc, bạn nhìn khoảng cách giữa chúng ở cả đầu và cuối để xem điều gì được giữ cố định."),
    hinh({x:[45,135],y:[30,95],truc:["booked","phút đặt","used","phút dùng"],ve:[{doan:[[60,42],[120,82]],chu:["two","hai"],lech:[-30,14]},{doan:[[60,44],[120,84]],mau:"cam",chu:["three","ba"],lech:[0,-14]}]},"Each additional person shifts the line up by two minutes.","Thêm một người thì cả đường nhích lên 2 phút."),
    p("Imagine printing each line on a separate card and setting the card for three people one step behind the card for two. Each extra person adds another equal step. Join the points for the same booking length, such as 62 and 64 at 90 minutes, and the lines form a tilted plane. You can now read a prediction using both duration and head count.",
      "Hãy tưởng tượng ta in mỗi đường lên một tấm bìa, rồi đặt tấm của nhóm 3 người lùi sau tấm của nhóm 2 người đúng một khoảng bằng nhau cho mỗi người thêm vào. Nếu nối các điểm ứng với cùng số phút đặt, chẳng hạn 62 và 64 ở mốc 90 phút, ta được một mặt phẳng nghiêng như mặt bàn kê cao một góc. Từ đó có thể đọc dự đoán theo cả thời lượng đặt lẫn số người."),
    p("Let x denote booked minutes, g the group size and ŷ the predicted minutes. Then ŷ = −2 + (2/3)x + 2g. Start at −2, add two thirds of the booked minutes and add 2 minutes per person. For two people booking 90 minutes, that gives −2 + 60 + 4 = 62. The standalone number is the intercept, and 2/3 and 2 are regression coefficients. Nobody books 0 minutes for 0 people, but the intercept still positions the line correctly.",
      "Để viết gọn, ta gọi số phút đặt là x, số người là g và số phút dự đoán là ŷ. Khi đó ŷ = −2 + (2/3)x + 2g, đọc là bắt đầu từ −2, cộng 2/3 số phút đặt rồi cộng 2 phút cho mỗi người. Với 90 phút và hai người, ta có −2 + 60 + 4 = 62. Số đứng riêng gọi là hệ số chặn, còn 2/3 và 2 là hệ số hồi quy. Quầy chẳng có ai đặt 0 phút cho 0 người, nhưng ta vẫn cần mốc −2 để đặt đường đúng chỗ."),
    h("Reading the LabFlow coefficients",
      "Đọc hệ số từ sổ LabFlow"),
    p("For the dataset from lesson 0.1, exclude missed appointments because our question concerns groups that arrived. The split still belongs after booking 4,800, so filter by booking ID instead of taking the first 4,800 surviving rows. The latter approach would accidentally train on part of the test ledger.",
      "Với bộ dữ liệu ở bài 0.1, ta bỏ lượt vắng vì câu hỏi chỉ xét nhóm đã tới. Đường chia vẫn nằm sau lượt 4.800, nên ta lọc theo mã lượt chứ không lấy 4.800 dòng còn lại. Nếu làm theo cách sau, ta sẽ vô tình dùng cả một phần sổ kiểm tra để học."),
    chay(`import pandas as pd
from sklearn.linear_model import LinearRegression

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 4800], d[d.booking_id > 4800]
cols = ["minutes_booked", "group_size"]
m = LinearRegression().fit(a[cols], a.minutes_used)
print(round(m.intercept_, 3), m.coef_.round(3))
print(round(m.score(b[cols], b.minutes_used), 3))
print(m.predict(pd.DataFrame([[120, 2], [150, 2], [120, 3]], columns=cols)).round(2))`, `5.406 [0.623 1.861]
0.808
[ 83.92 102.61  85.78]`, "python"),
    p("After splitting the ledger, we list booked minutes first and group size second in <code>cols</code>. That order tells us how to read the first line after <code>fit</code> learns from a. The intercept is 5.406, followed by 0.623 per booked minute and 1.861 per person. The <code>score</code> call evaluates b using R², which compares squared errors with a mean prediction. Lesson 6.2 walks through the arithmetic.",
      "Sau khi chia sổ, ta liệt kê số phút đặt trước rồi đến cỡ nhóm trong <code>cols</code>. Thứ tự ấy giúp ta đọc đúng dòng đầu sau khi <code>fit</code> học từ a. Mốc 5,406 đứng riêng, còn 0,623 ứng với mỗi phút đặt và 1,861 ứng với mỗi người. Dòng <code>score</code> chấm trên b bằng R², chỉ số so lỗi bình phương với cách đoán bằng trung bình. Bài 6.2 sẽ cho bạn tính chỉ số này bằng tay."),
    p("The final three slips let us change one thing at a time. Keeping two people and adding 30 booked minutes raises the prediction from 83.92 to 102.61, a gain of 18.69 minutes. Keeping the booking at 120 minutes and adding a person raises it to 85.78. That’s how to interpret a coefficient with the other inputs fixed. We have yet to show that inviting somebody makes a session last longer.",
      "Ba phiếu cuối cho phép ta đổi từng thông tin riêng. Giữ hai người và thêm 30 phút đặt, dự đoán tăng từ 83,92 lên 102,61, đúng khoảng 18,69 phút. Giữ 120 phút và thêm một người, dự đoán tăng lên 85,78. Đây là cách đọc hệ số khi giữ các cột còn lại cố định, chứ chưa có bằng chứng rằng mời thêm người sẽ làm buổi học dài hơn."),
    h("When a straight line misses something important",
      "Khi đường thẳng bỏ sót chuyện quan trọng"),
    p("In the generator, the contribution of group size to usage time grows with the square root of head count. Going from one to four people raises the root from one to two. It takes five more people to get from two to three. A fixed contribution per person is therefore an approximation, particularly for large groups rarely seen in the ledger.",
      "Trong bộ sinh, phần đóng góp của cỡ nhóm vào số phút dùng tăng theo căn bậc 2 của số người. Từ 1 lên 4 người, căn tăng từ 1 lên 2, còn từ 4 lên 9 người mới tăng được thêm một lần nữa. Vì vậy một hệ số cố định cho mỗi người chỉ gần đúng, nhất là khi gặp nhóm lớn hiếm thấy trong sổ."),
    p("To discuss uncertainty in the coefficients, we also need to investigate whether observations are independent and whether errors have a similar spread across groups. A returning visitor can bring the same habits to many bookings. Treating each visit as a new person can make us overconfident. The linked mathematics lesson explores how the fitting algorithm finds the plane.",
      "Khi muốn diễn giải độ chắc chắn của hệ số, ta còn phải xem các lượt có độc lập hay không và lỗi có phân tán tương tự ở các nhóm hay không. Một khách đặt nhiều lần có thể mang theo cùng 1 thói quen, nên coi từng lượt như một người mới dễ khiến ta quá tự tin. Phần toán về cách tìm mặt phẳng nằm ở bài liên quan cuối trang."),
    p("One way to see the linear assumption clearly is to ask what happens when the booking length changes. For a pair, moving from 60 to 90 minutes gives the same predicted increase as moving from 120 to 150. If the room requires an extra ten minutes of equipment cleanup after sessions longer than two hours, the increase might change sharply when a booking crosses that boundary.",
      "Một cách để nhìn rõ giả định đường thẳng là hỏi điều gì xảy ra khi thay đổi khoảng thời gian đặt. Với nhóm 2 người, tăng từ 60 lên 90 phút hay từ 120 lên 150 phút đều cho cùng mức tăng dự kiến. Nếu ở phòng này còn có quy định dọn máy mất 10 phút cho mỗi buổi dài hơn 2 tiếng, mức tăng có thể khác hẳn khi đi qua mốc ấy."),
    p("Put yourself in the analyst’s shoes and think about how to check this. Group visits by booking duration, compute the average residual for each group and look for a group whose usage is consistently underestimated. Averaging over the whole ledger can hide a positive error in one group behind a negative error in another. That difference is exactly what the desk needs to know.",
      "Thử đặt mình vào chỗ người phân tích muốn kiểm tra chuyện đó. Ta có thể gom các lượt theo thời lượng đặt, tính trung bình phần dư trong từng nhóm và tìm xem có nhóm nào liên tục bị đoán thiếu hay không. Nếu chỉ tính trung bình cho cả sổ thì lỗi âm của nhóm này dễ che mất lỗi dương của nhóm khác, dù chính chỗ lệch ấy là điều quầy cần biết."),
    loi("A team opens the room to the next visitor at the predicted time, assuming a high R² guarantees the first group has left. The prediction is an estimate. If bookings must never overlap, the desk still needs confirmation that the room is empty.",
      "Có đội lấy số phút đoán làm giờ mở phòng cho khách sau vì nghĩ điểm R² cao thì khách trước chắc đã về. Dự đoán chỉ là ước lượng, nên nếu hai lịch không được phép chồng nhau, quầy vẫn cần xác nhận phòng đã trống."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Calculate residuals on the test ledger and group them by role. Count visits and identify the group whose usage the model tends to underestimate most.", "Tính phần dư trên sổ kiểm tra rồi gom theo vai trò. Đếm số lượt và tìm nhóm mà máy thường đoán thiếu thời gian nhất."], ["Count visits that ran past their reservation and explain why clipping every prediction at the scheduled end could distort the results.", "Đếm số lượt dùng quá giờ đặt, rồi giải thích với quầy vì sao cắt mọi dự đoán ở giờ kết thúc có thể gây sai lệch."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.linear_model import LinearRegression

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 4800], d[d.booking_id > 4800].copy()
cols = ["minutes_booked", "group_size"]
m = LinearRegression().fit(a[cols], a.minutes_used)
b["error"] = b.minutes_used - m.predict(b[cols])
print(b.groupby("role").error.agg(["size", "mean"]).round(2))
print((b.minutes_used > b.minutes_booked).sum())`, `          size  mean
role                
lecturer   217 -1.61
staff      185  8.09
student    567 -1.59
34`, "python"),
    p("The <code>error</code> line subtracts predicted minutes from actual minutes. Then <code>groupby</code> gives us the count and mean residual for each role. Staff stayed 8.09 minutes longer than predicted, while the other groups left about 1.6 minutes early. Since the model absorbs some of the staff effect into its common baseline, compare the groups. The gap is 8.09 − (−1.6) ≈ 9.7 minutes on test data and 8.2 on training data, close to the generator’s extra 8 minutes. The last line counts 34 overruns, so clipping predictions at the scheduled end could underestimate usage.",
      "Dòng tính <code>error</code> lấy số phút thật trừ số phút đoán, rồi <code>groupby</code> gom theo vai trò để ta đọc số lượt và phần dư trung bình. Nhân viên ở lâu hơn dự kiến 8,09 phút, còn hai nhóm kia về sớm hơn khoảng 1,6 phút. Vì mô hình đã đưa một phần thời gian của nhân viên vào mức chung, ta cần so cả hai phía. Khoảng cách là 8,09 − (−1,6) ≈ 9,7 phút trên phần kiểm tra và 8,2 phút trên phần học, gần với 8 phút cộng thêm trong luật sinh. Dòng cuối đếm được 34 lượt quá giờ, nên cắt dự đoán ở giờ kết thúc có thể làm ta đoán thiếu."),
  ],
  tuKiem: [
    [["What does a positive residual say about the prediction?", "Phần dư dương nói gì về dự đoán?"],
      ["Actual minutes exceed predicted minutes because we subtract the prediction from the observation. The group stayed longer than expected.", "Số phút thật lớn hơn số phút đoán vì ta lấy thật trừ đoán. Nhóm ấy ở lâu hơn dự kiến."]],
    [["Why square residuals?", "Vì sao bình phương phần dư?"],
      ["Opposite errors can no longer cancel in the sum. Large misses also receive more weight than small ones.", "Lỗi trái dấu sẽ không triệt tiêu nhau khi cộng. Lỗi lớn cũng được tính nặng hơn lỗi nhỏ."]],
    [["Does a negative intercept make the model useless?", "Hệ số chặn âm có làm mô hình vô dụng không?"],
      ["The intercept may describe a point outside the data range. Evaluate predictions for realistic bookings instead.", "Mốc ấy có thể nằm ngoài vùng có dữ liệu. Ta cần kiểm tra dự đoán trong khoảng đặt phòng thực tế."]],
    [["Why exclude missed appointments?", "Vì sao bỏ các lượt vắng?"],
      ["We’re estimating usage conditional on attendance. Predicting occupancy for all reservations requires a different question and target definition.", "Ta đang ước lượng số phút dùng khi có mặt. Nếu muốn đoán mức sử dụng của mọi lượt thì phải đổi câu hỏi và cách ghi đáp án."]],
  ],
  phongVan: [
    [["How would you interpret the coefficient of 0.623?", "Anh đọc hệ số 0,623 thế nào?"],
      ["“Holding head count fixed, one extra booked minute corresponds to about 0.623 additional predicted minutes of use. I’d make clear that this is a relationship learned from past bookings.”", "“Nếu giữ nguyên số người, thêm 1 phút đặt đi kèm khoảng 0,623 phút dùng dự kiến. Tôi sẽ nói rõ đây là quan hệ mô hình học được trên sổ cũ.”"]],
    [["How would you check the linearity assumption?", "Anh kiểm tra giả định tuyến tính bằng cách nào?"],
      ["“I’d plot residuals against group size and duration. If errors follow a curved pattern as group size changes, I’d try a nonlinear feature on validation data.”", "“Tôi vẽ phần dư theo cỡ nhóm và thời lượng đặt. Nếu thấy lỗi đổi hướng đều đặn theo cỡ nhóm, tôi sẽ thử cách biểu diễn cong hơn trên tập xác nhận.”"]],
  ],
  tiep: link("machine-learning", "ml-6-2-metric-hoi-quy", "6.2 — Regression metrics: MAE, MSE, RMSE, R²", "6.2 — Chỉ số cho hồi quy: MAE, MSE, RMSE, R²"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("math-for-ml", "math-ml-10-1-hoi-quy-tuyen-tinh", "10.1 — Linear regression three ways: normal equation, gradient descent, SVD", "10.1 — Hồi quy tuyến tính ba cách: phương trình chuẩn, gradient descent, SVD"), link("machine-learning", "ml-2-3-tuong-quan", "2.3 — Quick review: correlation vs causation", "2.3 — Ôn nhanh: tương quan khác nhân quả")],
});
