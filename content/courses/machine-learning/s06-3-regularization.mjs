import { bai, h, p, loi, chay, link, hinh } from './_chung.mjs';

export default bai({
  lead: ["A teammate adds two columns for booking duration, one in minutes and the other in hours. Another colleague wonders whether the coefficients could pull in opposite directions while the predictions still look reasonable. We’ll explore how to discourage the model from relying on large coefficients and when it can dispense with a column entirely.", "Một đồng đội thêm vào bảng hai cột cùng đo thời lượng đặt, một cột tính bằng phút và một cột tính bằng giờ. Một đồng đội khác hỏi liệu hai hệ số có thể kéo dự đoán theo hai hướng trái ngược mà máy vẫn đoán khá ổn hay không. Ta sẽ thử cách làm cho mô hình bớt phụ thuộc vào những hệ số lớn và xem khi nào nó có thể bỏ hẳn một cột."],
  noiDung: [
    h("Two people pushing a cart",
      "Hai người cùng đẩy một xe"),
    p("Imagine two people moving a cart of equipment down a hallway. One pushes forward with ten units of force while the other pulls back with eight, leaving a net push of two. If each person pushes forward with just one unit, the cart receives the same net force with much less effort.",
      "Hình dung hai người cùng đẩy xe thiết bị qua hành lang. Người đầu đẩy tới với lực mười đơn vị, người sau kéo ngược tám đơn vị, nên xe chỉ nhận lực đẩy ròng là hai. Nếu cả hai cùng đẩy nhẹ một đơn vị thì xe vẫn nhận đúng lực ấy mà đỡ tốn sức hơn nhiều."),
    p("Two identical features can divide the prediction between them in much the same way. When both columns contain a one, coefficients of ten and minus eight add up to two. Two coefficients of one also give two. Follow the successive arrows below and notice where each route ends.",
      "Hai cột giống nhau cũng có thể chia nhau phần dự đoán như vậy. Với hai cột cùng mang giá trị một, hệ số mười và âm tám cho tổng hai, còn hai hệ số bằng một cũng cho tổng hai. Nhìn hai mũi tên nối tiếp trong hình, bạn sẽ thấy cả hai cách đều kết thúc ở cùng vị trí."),
    hinh({x:[-1,12],y:[0,5],truc:["net force","lực ròng","",""],ve:[{mui:[[0,4],[10,4]],chu:"+10"},{mui:[[10,3],[2,3]],mau:"cam",chu:"−8"},{mui:[[0,1],[1,1]]},{mui:[[1,1],[2,1]],mau:"cam"},{doan:[[2,0],[2,3]],net:"dut"}]},"The long route and the short route both finish at two.","Đường vòng và đường ngắn đều kết thúc ở hai."),
    p("Now change the second column from one to two while keeping the first fixed. The first combination gives minus six and the second gives three. A small departure from the pattern linking the columns can produce a dramatic change. With several nearly identical features, the model can also latch onto accidental differences in the training data.",
      "Nếu cột sau tăng từ một lên hai trong khi cột đầu giữ nguyên, cách thứ nhất cho kết quả âm sáu, cách thứ hai cho ba. Chỉ cần hai cột từng đi sát nhau bắt đầu lệch nhau thì dự đoán có thể đổi mạnh. Trong sổ có nhiều cột gần giống nhau, máy cũng dễ học theo những chênh lệch nhỏ tình cờ của tập học."),
    p("With an exact conversion between minutes and hours the two columns always move together. The example becomes relevant if the recording convention changes. A new program might round hours before sending them, pairing 90 minutes with two hours. That’s why we inspect feature construction before trying to repair the model.",
      "Với phút và giờ được đổi chính xác, hai cột luôn đi cùng nhau nên ví dụ trên chỉ xảy ra nếu cách ghi thay đổi. Chẳng hạn chương trình mới làm tròn số giờ trước khi gửi, khiến lượt 90 phút có thể đi kèm hai giờ. Đó là lý do ta kiểm tra cách tạo cột trước khi tìm cách sửa mô hình."),
    h("Two ways to charge a penalty",
      "Hai cách tính tiền phạt"),
    p("We add a charge to the error score based on coefficient size. This is called regularization, and it can discourage the model from chasing quirks of the training sample. For coefficients of ten and minus eight, the absolute values add to 18 and the squares add to 164. With two coefficients of one, both calculations give two.",
      "Ta thêm vào điểm sai một khoản phạt theo độ lớn của hệ số. Cách này gọi là regularization, giúp máy bớt chạy theo những chi tiết riêng của tập học. Với hai hệ số mười và âm tám, cộng độ lớn được 18, còn cộng bình phương được 164. Với hai hệ số bằng một, cả hai cách đều cho hai."),
    p("Ridge uses the sum of squares, known as an L2 penalty. Lasso uses the sum of absolute values, known as L1. Inspect both curves near zero and then at a coefficient of three. L1 rises at a steady rate while L2 gets steeper as you move away from zero.",
      "Ridge dùng tổng bình phương, gọi là phạt L2. Lasso dùng tổng giá trị tuyệt đối, gọi là phạt L1. Nhìn hai đường ở gần số không rồi nhìn tiếp ở mức ba, bạn sẽ thấy L1 tăng đều còn L2 càng đi xa càng tăng nhanh."),
    hinh({x:[-3,3],y:[0,10],truc:["coefficient","hệ số","penalty","mức phạt"],ve:[{ham:x=>Math.abs(x),chu:"L1"},{ham:x=>x*x,mau:"cam",chu:"L2"}]},"At three, L1 charges three and L2 charges nine.","Ở mức ba, L1 phạt ba còn L2 phạt chín."),
    p("Why does Lasso often drop a feature entirely? Moving from zero to one tenth already costs a tenth under L1, but just a hundredth under L2. If a small coefficient brings too little improvement to cover the charge, Lasso can leave it exactly at zero. Ridge usually retains a small contribution because the cost of moving slightly away from zero is so low.",
      "Vì sao Lasso hay bỏ hẳn cột? Từ không lên một phần mười, L1 đã tính một phần mười, còn L2 chỉ tính một phần trăm. Nếu lợi ích của một hệ số nhỏ không bù nổi khoản phạt, Lasso có thể giữ nó đúng bằng không. Ridge thường giữ lại một phần nhỏ vì ở sát không, thêm chút hệ số chỉ tốn rất ít."),
    h("Choosing the penalty inside training data",
      "Chọn mức phạt trên sổ học"),
    p("Suppose two visits have errors of one and three minutes, giving ten in squared errors. With two coefficients of one and a penalty multiplier of two, Ridge adds four to ten for a total of 14. Lasso divides ten by twice the number of visits to get 2.5, then adds four for a total of 6.5. These numbers guide two different fitting procedures. Picking the smaller one would tell us nothing about which model predicts better.",
      "Giả sử hai lượt có lỗi một và ba phút, tổng bình phương lỗi là mười. Với hai hệ số bằng một và mức phạt bằng hai, Ridge cộng thêm bốn vào mười thành 14. Lasso chia mười cho hai lần số lượt, được 2,5 rồi cộng bốn thành 6,5. Hai con số này phục vụ hai cách tìm hệ số khác nhau, nên lấy số nhỏ hơn để tuyên bố đội thắng sẽ vô nghĩa."),
    p("Call the sum of squared errors RSS, the number of observations n and the penalty multiplier alpha. In scikit-learn, Ridge minimizes RSS + alpha × L2, the squared errors plus the multiplier times the sum of squared coefficients. Lasso minimizes RSS/(2n) + alpha × L1, dividing the error sum by twice the sample size before adding the absolute-value penalty. Choose alpha separately for each method.",
      "Gọi tổng bình phương lỗi là RSS, số lượt là n và mức phạt là alpha. Trong scikit-learn, Ridge tối thiểu hoá RSS + alpha × L2, tức tổng lỗi cộng mức phạt nhân tổng bình phương hệ số. Lasso tối thiểu hoá RSS/(2n) + alpha × L1, tức chia tổng lỗi cho hai lần số lượt trước khi cộng khoản phạt theo độ lớn. Vì vậy ta chọn alpha riêng cho từng kiểu."),
    p("With the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), leave the last 1,200 bookings untouched. Within the earlier portion we use 3,600 bookings for learning and the next 1,200 for validation, where we compare options before the final evaluation. Both portions include only people who attended.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta giữ 1.200 lượt cuối nguyên vẹn. Trong phần đầu, 3.600 lượt dành cho học và 1.200 lượt tiếp theo dành cho xác nhận, tức so các lựa chọn trước khi chấm cuối. Cả hai phần đều chỉ lấy khách đã tới."),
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
    p("The feature list adds lead time and reminder choice. The loop pairs each model with a scaler so that a coefficient corresponds to a change of one standard deviation in its input. Training uses a. The first line of each pair prints the model name, multiplier and four coefficients. The next reports MAE, the mean absolute error in minutes on b.",
      "Danh sách cột thêm số ngày đặt trước và lựa chọn nhắc lịch. Vòng lặp nối bộ chuẩn hoá với từng mô hình để mỗi hệ số ứng với một độ lệch chuẩn của cột, rồi học trên a. Dòng đầu mỗi cặp in tên, mức phạt và bốn hệ số, còn dòng sau in MAE, tức độ lệch tuyệt đối trung bình tính bằng phút trên b."),
    p("Lasso at two discards both additional features but misses by 9.229 minutes on average, compared with 9.006 under the lighter penalty. Ridge at 1,000 also shrinks the booking coefficient substantially and performs worse. The desk might accept a small increase in error in exchange for collecting fewer fields, provided we make that tradeoff explicit.",
      "Lasso với mức hai bỏ cả hai cột thêm vào nhưng sai trung bình 9,229 phút, cao hơn mức 9,006 khi phạt nhẹ. Ridge với mức 1.000 cũng làm hệ số phút đặt nhỏ đi đáng kể và điểm xấu hơn. Quầy có thể chấp nhận chênh lệch nhỏ để bớt thu thập thông tin, miễn là ta nói rõ cái giá phải trả."),
    p("To decide whether the penalty is worthwhile, include ordinary linear regression with exactly the same four features as a competitor. With stable coefficients and a large enough training sample, the difference may be tiny. In contrast, a team trying hundreds of new columns on a few thousand bookings can find many apparently useful features that happen to match one group of visitors in the ledger.",
      "Nếu muốn biết khoản phạt có đáng dùng hay không, ta cần thêm một đối thủ là mô hình tuyến tính thông thường với đúng bốn cột ấy. Khi các hệ số đã ổn định và sổ học đủ lớn, chênh lệch giữa hai cách có thể rất nhỏ. Trái lại, nếu đội thử hàng trăm cột mới từ vài nghìn lượt, nhiều cột sẽ có vẻ hữu ích chỉ vì tình cờ khớp một nhóm khách trong sổ."),
    p("Here’s an experiment that’s easy to explain in a meeting. Remove part of the training ledger, refit each model and compare coefficients on a common scale alongside predictions for a few fixed bookings. If the coefficients move substantially while predictions stay close, interpret individual features cautiously. That matters especially when a manager wants to use those coefficients to justify a change in procedure.",
      "Có một cách thử khá dễ giải thích trong buổi họp. Ta bỏ bớt một phần sổ học, dạy lại từng mô hình rồi so hệ số trên cùng thang đo và dự đoán cho vài phiếu cố định. Nếu hệ số đổi nhiều nhưng dự đoán vẫn gần nhau, ta nên thận trọng khi giải thích từng cột, nhất là khi người quản lý muốn dùng chúng để quyết định thay đổi quy trình."),
    loi("A team sees a zero coefficient and declares the feature useless everywhere. When two inputs are closely related, Lasso may keep one and discard the other, with the choice changing on a different sample. Check stability across training subsets before retiring a data source.",
      "Có đội thấy hệ số bằng không liền kết luận cột ấy vô ích ở mọi nơi. Khi hai cột gần giống nhau, Lasso có thể giữ một cột rồi bỏ cột kia, và lựa chọn có thể đổi khi thay sổ học. Hãy kiểm tra độ ổn định trên các phần học khác nhau trước khi bỏ hẳn nguồn dữ liệu."),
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
    p("The outer loop changes units and the inner loop tries raw and standardized inputs. Raw predictions shift from 65.256 to 71.742 minutes, while both standardized predictions give 68.995. Hours require a larger coefficient for the same change, so the penalty changes when we skip scaling.",
      "Vòng ngoài đổi đơn vị, vòng trong thử lần lượt bản thô và bản chuẩn hoá. Bản thô đổi từ 65,256 sang 71,742 phút, còn bản chuẩn hoá đều cho 68,995. Khi tính bằng giờ, hệ số cần lớn hơn để biểu diễn cùng mức thay đổi, nên khoản phạt cũng đổi nếu ta bỏ qua chuẩn hoá."),
  ],
  tuKiem: [
    [["Why can large coefficients cause trouble?", "Vì sao hệ số lớn có thể gây rắc rối?"],
      ["A small input change can cause a large prediction shift. This is especially risky when features that once offset each other start to diverge.", "Một thay đổi nhỏ ở đầu vào có thể làm dự đoán đổi mạnh. Rủi ro rõ nhất khi các cột từng bù nhau bắt đầu lệch nhau."]],
    [["How do L1 and L2 differ?", "L1 và L2 khác nhau ở đâu?"],
      ["L1 adds magnitudes and often sets some coefficients to exactly zero. L2 adds squares and usually shrinks coefficients while retaining many features.", "L1 cộng độ lớn nên thường đưa vài hệ số về đúng không. L2 cộng bình phương nên thường co các hệ số lại mà vẫn giữ nhiều cột."]],
    [["Why avoid comparing alpha values directly?", "Vì sao không so trực tiếp hai alpha?"],
      ["The two methods scale the error term differently and use different penalties. Compare them with the same validation metric.", "Hai cách tính chia phần lỗi khác nhau và dùng hai khoản phạt khác nhau. Hãy so bằng cùng chỉ số trên tập xác nhận."]],
    [["Is a stronger penalty always better?", "Phạt mạnh hơn luôn tốt hơn sao?"],
      ["A strong penalty can erase useful information. Ridge at 1,000 made larger errors here than Ridge at one.", "Phạt quá mạnh có thể làm mất cả tín hiệu hữu ích. Ridge mức 1.000 trong bài sai nhiều hơn mức một."]],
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
