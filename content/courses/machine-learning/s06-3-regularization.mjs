import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A teammate adds two columns for booking duration, one in minutes and the other in hours. Another colleague wonders whether the coefficients could pull in opposite directions while the predictions still look reasonable. We’ll explore how to discourage the model from relying on large coefficients and when it can dispense with a column entirely.", "Một đồng đội thêm vào bảng 2 cột cùng đo thời lượng đặt, một cột tính bằng phút và một cột tính bằng giờ. Một đồng đội khác hỏi liệu hai hệ số có thể kéo dự đoán theo hai hướng trái ngược mà máy vẫn đoán khá ổn hay không. Ta sẽ thử cách làm cho mô hình bớt phụ thuộc vào những hệ số lớn và xem khi nào nó có thể bỏ hẳn một cột."],
  noiDung: [
    h("Two people pushing a cart",
      "Hai người cùng đẩy một xe"),
    p("Imagine two people moving a cart of equipment down a hallway. One pushes forward with ten units of force while the other pulls back with eight, leaving a net push of two. If each person pushes forward with just one unit, the cart receives the same net force with much less effort.",
      "Hình dung hai người cùng đẩy xe thiết bị qua hành lang. Người đầu đẩy tới với lực 10 đơn vị, người sau kéo ngược 8 đơn vị, nên xe chỉ nhận lực đẩy ròng là 2. Nếu cả hai cùng đẩy nhẹ một đơn vị thì xe vẫn nhận đúng lực ấy mà đỡ tốn sức hơn nhiều."),
    p("Two identical features can divide the prediction between them in much the same way. When both columns contain a one, coefficients of ten and minus eight add up to two. Two coefficients of one also give two. Follow the successive arrows below and notice where each route ends.",
      "Hai cột giống nhau cũng có thể chia nhau phần dự đoán như vậy. Với hai cột cùng mang giá trị 1, hệ số 10 và −8 cho tổng 2, còn hai hệ số bằng 1 cũng cho tổng 2. Nhìn hai mũi tên nối tiếp trong hình, bạn sẽ thấy cả hai cách đều kết thúc ở cùng vị trí."),
    hinh({x:[-1,12],y:[0,5],truc:["net force","lực ròng","",""],ve:[{mui:[[0,4],[10,4]],chu:"+10"},{mui:[[10,3],[2,3]],mau:"cam",chu:"−8"},{mui:[[0,1],[1,1]]},{mui:[[1,1],[2,1]],mau:"cam"},{doan:[[2,0],[2,3]],net:"dut"}]},"The long route and the short route both finish at two.","Đường vòng và đường ngắn đều kết thúc ở 2."),
    p("Now change the second column from one to two while keeping the first fixed. The first combination gives minus six and the second gives three. A small departure from the pattern linking the columns can produce a dramatic change. With several nearly identical features, the model can also latch onto accidental differences in the training data.",
      "Nếu cột sau tăng từ 1 lên 2 trong khi cột đầu giữ nguyên, cách thứ nhất cho kết quả −6, cách thứ hai cho 3. Chỉ cần hai cột từng đi sát nhau bắt đầu lệch nhau thì dự đoán có thể đổi mạnh. Trong sổ có nhiều cột gần giống nhau, máy cũng dễ học theo những chênh lệch nhỏ tình cờ của tập học."),
    p("With an exact conversion between minutes and hours the two columns always move together. The example becomes relevant if the recording convention changes. A new program might round hours before sending them, pairing 90 minutes with two hours. That’s why we inspect feature construction before trying to repair the model.",
      "Với phút và giờ được đổi chính xác, hai cột luôn đi cùng nhau nên ví dụ trên chỉ xảy ra nếu cách ghi thay đổi. Chẳng hạn chương trình mới làm tròn số giờ trước khi gửi, khiến lượt 90 phút có thể đi kèm 2 giờ. Đó là lý do ta kiểm tra cách tạo cột trước khi tìm cách sửa mô hình."),
    h("Two ways to charge a penalty",
      "Hai cách tính tiền phạt"),
    p("If both choices give the same prediction, how can we encourage smaller coefficients? Add a charge based on coefficient size to the error score. This is regularization. With 10 and −8, the magnitudes add to 18 and the squares add to 164. With two coefficients of 1, either charge comes to just 2, giving the model a reason to avoid large opposing contributions.",
      "Nếu hai cách đều cho cùng dự đoán thì làm sao bảo máy thích cách dùng hệ số nhỏ hơn? Ta cộng vào điểm sai 1 khoản phạt dựa trên độ lớn của hệ số, cách làm gọi là regularization. Với 10 và −8, cộng độ lớn được 18, còn cộng bình phương được 164. Với hai hệ số đều bằng 1, cả hai cách chỉ tính 2, vậy máy có lý do để tránh dùng hai số lớn bù nhau."),
    p("Ridge uses the sum of squares, known as an L2 penalty. Lasso uses the sum of absolute values, known as L1. Inspect both curves near zero and then at a coefficient of three. L1 rises at a steady rate while L2 gets steeper as you move away from zero.",
      "Ridge dùng tổng bình phương, gọi là phạt L2. Lasso dùng tổng giá trị tuyệt đối, gọi là phạt L1. Nhìn hai đường ở gần số 0 rồi nhìn tiếp ở mức 3, bạn sẽ thấy L1 tăng đều còn L2 càng đi xa càng tăng nhanh."),
    hinh({x:[-3,3],y:[0,10],truc:["coefficient","hệ số","penalty","mức phạt"],ve:[{ham:x=>Math.abs(x),chu:"L1"},{ham:x=>x*x,mau:"cam",chu:"L2"}]},"At three, L1 charges three and L2 charges nine.","Ở mức 3, L1 phạt 3 còn L2 phạt 9."),
    p("Look near 0 to see why Lasso can drop a feature entirely. Move a coefficient from 0 to 0.1 and L1 already charges 0.1, while L2 charges just 0.01. A feature that barely improves the fit may fail to cover Lasso’s cost, leaving its coefficient at 0. Ridge charges less for the first small movement and often retains some contribution.",
      "Nhìn sát mốc 0, bạn sẽ thấy vì sao Lasso có thể bỏ hẳn một cột. Vừa nhích hệ số từ 0 lên 0,1 thì L1 đã tính 0,1, trong khi L2 chỉ tính 0,01. Nếu cột ấy chỉ giúp giảm lỗi chút ít, khoản lợi có thể không đủ bù tiền phạt của Lasso, thế là hệ số nằm nguyên ở 0. Với Ridge, chi phí ban đầu nhỏ hơn nên máy thường giữ lại một phần đóng góp của cột."),
    h("Choosing the penalty inside training data",
      "Chọn mức phạt trên sổ học"),
    p("Suppose two visits have errors of one and three minutes, giving ten in squared errors. With two coefficients of one and a penalty multiplier of two, Ridge adds four to ten for a total of 14. Lasso divides ten by twice the number of visits to get 2.5, then adds four for a total of 6.5. These numbers guide two different fitting procedures. Picking the smaller one would tell us nothing about which model predicts better.",
      "Giả sử 2 lượt có lỗi 1 và 3 phút, tổng bình phương lỗi là 10. Với hai hệ số bằng 1 và mức phạt bằng 2, Ridge cộng thêm 4 vào 10 thành 14. Lasso chia 10 cho hai lần số lượt, được 2,5 rồi cộng 4 thành 6,5. Hai con số này phục vụ hai cách tìm hệ số khác nhau, nên lấy số nhỏ hơn để tuyên bố đội thắng sẽ vô nghĩa."),
    p("Call the sum of squared errors RSS, the number of observations n and the penalty multiplier alpha. In scikit-learn, Ridge minimizes RSS + alpha × L2, the squared errors plus the multiplier times the sum of squared coefficients. Lasso minimizes RSS/(2n) + alpha × L1, dividing the error sum by twice the sample size before adding the absolute-value penalty. Choose alpha separately for each method.",
      "Gọi tổng bình phương lỗi là RSS, số lượt là n và mức phạt là alpha. Trong scikit-learn, Ridge tối thiểu hoá RSS + alpha × L2, tức tổng lỗi cộng mức phạt nhân tổng bình phương hệ số. Lasso tối thiểu hoá RSS/(2n) + alpha × L1, tức chia tổng lỗi cho hai lần số lượt trước khi cộng khoản phạt theo độ lớn. Vì vậy ta chọn alpha riêng cho từng kiểu."),
    p("With the dataset from lesson 0.1, leave the last 1,200 bookings untouched. Within the earlier portion we use 3,600 bookings for learning and the next 1,200 for validation, where we compare options before the final evaluation. Both portions include only people who attended.",
      "Với bộ dữ liệu ở bài 0.1, ta giữ 1.200 lượt cuối nguyên vẹn. Trong phần đầu, 3.600 lượt dành cho học và 1.200 lượt tiếp theo dành cho xác nhận, tức so các lựa chọn trước khi chấm cuối. Cả hai phần đều chỉ lấy khách đã tới."),
    chay(`import pandas as pd
from sklearn.linear_model import Ridge, Lasso
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler
from sklearn.metrics import mean_absolute_error

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 3600], d[d.booking_id.between(3601, 4800)]
cols = ["minutes_booked", "group_size", "lead_days", "reminder"]
for model in [Ridge(alpha=1), Ridge(alpha=1000), Lasso(alpha=0.1), Lasso(alpha=2)]:
    pipe = make_pipeline(StandardScaler(), model).fit(a[cols], a.minutes_used)
    print(type(model).__name__, model.alpha, model.coef_.round(2))
    print(round(mean_absolute_error(b.minutes_used, pipe.predict(b[cols])), 3))`, `Ridge 1 [24.61  2.91  0.13  0.14]
9.014
Ridge 1000 [18.35  2.2   0.16  0.06]
10.353
Lasso 0.1 [24.52  2.81  0.03  0.04]
9.006
Lasso 2 [22.64  0.92  0.    0.  ]
9.229`, "python"),
    p("First we remove absences and select a and b by booking ID. Alongside duration and group size, <code>cols</code> includes lead time and reminder choice. We try two penalty strengths per method, always scaling first so each coefficient represents a change of one standard deviation. After fitting on a, we print the name, multiplier and four coefficients before using b to compute MAE, the mean absolute error in minutes.",
      "Đọc từ đầu, ta bỏ lượt vắng rồi chọn a và b theo mã lượt. Ngoài thời lượng đặt và cỡ nhóm, <code>cols</code> còn có số ngày đặt trước và lựa chọn nhắc lịch. Vòng lặp thử 2 mức phạt cho mỗi kiểu, lần nào cũng đặt bộ chuẩn hoá trước mô hình để các hệ số cùng ứng với 1 độ lệch chuẩn của cột. Khi <code>fit</code> đã học trên a, ta in tên, mức phạt và 4 hệ số trước khi dùng b để tính MAE, tức độ lệch tuyệt đối trung bình theo phút."),
    p("Lasso at two discards both additional features but misses by 9.229 minutes on average, compared with 9.006 under the lighter penalty. Ridge at 1,000 also shrinks the booking coefficient substantially and performs worse. The desk might accept a small increase in error in exchange for collecting fewer fields, provided we make that tradeoff explicit.",
      "Lasso với mức 2 bỏ cả hai cột thêm vào nhưng sai trung bình 9,229 phút, cao hơn mức 9,006 khi phạt nhẹ. Ridge với mức 1.000 cũng làm hệ số phút đặt nhỏ đi đáng kể và điểm xấu hơn. Quầy có thể chấp nhận chênh lệch nhỏ để bớt thu thập thông tin, miễn là ta nói rõ cái giá phải trả."),
    p("Is the penalty worth using here? Running ordinary linear regression with the same four inputs gives an MAE of 9.0139 minutes. With an extra decimal place, Ridge at 1 gives 9.0137 and Lasso at 0.1 gives 9.0060. With just four features and thousands of visits, there seems to be little overfitting to correct. If the team tries hundreds of new features, revisit that conclusion because some may fit a few old bookings by chance.",
      "Khoản phạt có đáng dùng trong sổ này không? Khi chạy thêm hồi quy tuyến tính thường với đúng 4 cột ấy, ta được MAE 9,0139 phút. Xem thêm 1 chữ số sau dấu phẩy thì Ridge mức 1 đạt 9,0137 và Lasso mức 0,1 đạt 9,0060. Với 4 cột và hàng nghìn lượt học, khoản phạt chỉ giúp giảm sai số rất ít. Nếu đội thử hàng trăm cột mới, ta sẽ cần kiểm tra lại vì nhiều cột có thể tình cờ khớp với vài khách cũ."),
    p("For example, if booked minutes and hours always agree, we can drop the hours column as soon as we read the ledger. That saves work and avoids having to explain two different coefficients for the same information. A penalty becomes more useful when two inputs are merely similar and each carries some information of its own.",
      "Chẳng hạn, nếu số phút đặt và số giờ đặt luôn khớp nhau, ta có thể bỏ hẳn cột giờ ngay khi đọc sổ. Lúc ấy ta vừa bớt việc cho máy vừa tránh phải giải thích vì sao hai hệ số của cùng 1 thông tin lại khác nhau. Khoản phạt hữu ích hơn khi hai cột chỉ gần giống nhau và mỗi cột vẫn còn giữ một phần thông tin riêng."),
    p("Here’s an experiment that’s easy to explain in a meeting. Remove part of the training ledger, refit each model and compare coefficients on a common scale alongside predictions for a few fixed bookings. If the coefficients move substantially while predictions stay close, interpret individual features cautiously. That matters especially when a manager wants to use those coefficients to justify a change in procedure.",
      "Có một cách thử khá dễ giải thích trong buổi họp. Ta bỏ bớt một phần sổ học, dạy lại từng mô hình rồi so hệ số trên cùng thang đo và dự đoán cho vài phiếu cố định. Nếu hệ số đổi nhiều nhưng dự đoán vẫn gần nhau, ta nên thận trọng khi giải thích từng cột, nhất là khi người quản lý muốn dùng chúng để quyết định thay đổi quy trình."),
    loi("A team sees a zero coefficient and declares the feature useless everywhere. When two inputs are closely related, Lasso may keep one and discard the other, with the choice changing on a different sample. Check stability across training subsets before retiring a data source.",
      "Có đội thấy hệ số bằng 0 liền kết luận cột ấy vô ích ở mọi nơi. Khi hai cột gần giống nhau, Lasso có thể giữ một cột rồi bỏ cột kia, và lựa chọn có thể đổi khi thay sổ học. Hãy kiểm tra độ ổn định trên các phần học khác nhau trước khi bỏ hẳn nguồn dữ liệu."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Train Ridge with a penalty of 1,000 on duration alone, first in minutes and then in hours. Record the prediction for the first booking under each representation.", "Dùng riêng cột phút đặt để học Ridge với mức phạt 1.000, rồi đổi cột ấy sang giờ. Ghi lại dự đoán của phiếu đầu tiên ở mỗi cách ghi."], ["Repeat with a scaler before Ridge. Explain why changing units has different consequences in the two experiments.", "Lặp lại với bộ chuẩn hoá đứng trước Ridge. Giải thích tại sao hai lần đổi đơn vị lại có hậu quả khác nhau."],
  ],
  giai: [
    chay(`import pandas as pd
from sklearn.linear_model import Ridge
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import StandardScaler

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a = d[d.booking_id <= 3600]
for x in (a.minutes_booked, a.minutes_booked / 60):
    X = x.to_frame()
    for m in (Ridge(alpha=1000), make_pipeline(StandardScaler(), Ridge(alpha=1000))):
        m.fit(X, a.minutes_used)
        print(round(m.predict(X.iloc[:1])[0], 3))`, `65.256
68.995
71.742
68.995`, "python"),
    p("The outer loop takes booked minutes and then divides by 60 to try hours. For each unit, <code>to_frame</code> gives us a one-column table to train Ridge directly and then with scaling. Reading alternate lines, raw predictions move from 65.256 to 71.742 minutes, while both scaled predictions give 68.995. Expressing the same change in hours requires a coefficient 60 times larger than in minutes, so skipping scaling changes the penalty too.",
      "Vòng ngoài lấy cột phút đặt rồi chia cho 60 để thử lại bằng giờ. Với mỗi cách ghi, <code>to_frame</code> giữ bảng 1 cột để ta lần lượt dạy Ridge trực tiếp và Ridge có bước chuẩn hoá. Đọc cách dòng, bản thô đổi từ 65,256 sang 71,742 phút, còn bản chuẩn hoá đều cho 68,995. Sở dĩ có chuyện ấy vì để biểu diễn cùng mức thay đổi, hệ số tính theo giờ phải lớn gấp 60 lần hệ số tính theo phút, nên nếu bỏ qua chuẩn hoá thì khoản phạt cũng đổi."),
  ],
  tuKiem: [
    [["Why can large coefficients cause trouble?", "Vì sao hệ số lớn có thể gây rắc rối?"],
      ["A small input change can cause a large prediction shift. This is especially risky when features that once offset each other start to diverge.", "Một thay đổi nhỏ ở đầu vào có thể làm dự đoán đổi mạnh. Rủi ro rõ nhất khi các cột từng bù nhau bắt đầu lệch nhau."]],
    [["How do L1 and L2 differ?", "L1 và L2 khác nhau ở đâu?"],
      ["L1 adds magnitudes and often sets some coefficients to exactly zero. L2 adds squares and usually shrinks coefficients while retaining many features.", "L1 cộng độ lớn nên thường đưa vài hệ số về đúng 0. L2 cộng bình phương nên thường co các hệ số lại mà vẫn giữ nhiều cột."]],
    [["Why avoid comparing alpha values directly?", "Vì sao không so trực tiếp 2 alpha?"],
      ["The two methods scale the error term differently and use different penalties. Compare them with the same validation metric.", "Hai cách tính chia phần lỗi khác nhau và dùng 2 khoản phạt khác nhau. Hãy so bằng cùng chỉ số trên tập xác nhận."]],
    [["Is a stronger penalty always better?", "Phạt mạnh hơn luôn tốt hơn sao?"],
      ["A strong penalty can erase useful information. Ridge at 1,000 made larger errors here than Ridge at one.", "Phạt quá mạnh có thể làm mất cả tín hiệu hữu ích. Ridge mức 1.000 trong bài sai nhiều hơn mức 1."]],
  ],
  phongVan: [
    [["Would you choose Ridge or Lasso for many similar features?", "Anh chọn Ridge hay Lasso khi có nhiều cột tương tự nhau?"],
      ["“I’d start with Ridge if I wanted related features to share the contribution. If collecting fewer inputs mattered, I’d try Lasso and check how stable its selection was.”", "“Tôi thử Ridge trước nếu muốn chia phần đóng góp giữa các cột. Nếu cần giảm số cột phải thu thập, tôi thử Lasso và kiểm tra xem tập cột được giữ có ổn định không.”"]],
    [["How would you choose the penalty strength?", "Anh chọn mức phạt bằng cách nào?"],
      ["“I’d compare several strengths on validation data with identical scaling. Once I chose one, I’d refit on all available training data before opening the test set.”", "“Tôi thử vài mức trên phần xác nhận với cùng cách chuẩn hoá. Khi đã chọn xong tôi học lại trên toàn bộ phần học rồi mới mở tập kiểm tra.”"]],
  ],
  tiep: link("machine-learning", "ml-6-4-polynomial", "6.4 — Polynomial features for non-linear relationships", "6.4 — Đặc trưng đa thức cho quan hệ phi tuyến"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-3-hyperparameter", "10.3 — Hyperparameter tuning", "10.3 — Tinh chỉnh siêu tham số"), link("machine-learning", "ml-11-1-feature-engineering", "11.1 — Feature engineering techniques", "11.1 — Kỹ thuật feature engineering")],
});
