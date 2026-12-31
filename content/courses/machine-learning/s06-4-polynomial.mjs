import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export default bai({
  lead: ["LabFlow staff notice that larger groups tend to stay longer, but adding an eighth person seems to make little difference. Adding the same number of minutes for every extra person would make the prediction grow steadily forever. We’ll let the prediction curve bend and see whether it remains credible for groups larger than any the model has encountered.", "Quầy LabFlow nhận thấy nhóm đông thường ở lại lâu hơn, nhưng thêm người thứ tám có vẻ chẳng kéo dài buổi học bao nhiêu. Nếu cứ cộng cùng một số phút cho mỗi người thì dự đoán sẽ tăng đều mãi. Ta sẽ thử cho đường dự đoán uốn cong, rồi kiểm tra xem đường ấy còn đáng tin không khi gặp nhóm đông hơn những nhóm đã học."],
  noiDung: [
    h("From one column to a curve",
      "Từ một cột tới một đường cong"),
    p("Suppose a room needs individual setup for each visitor, but larger groups can share tasks. Across five observations, groups of one through five people take 10, 14, 16, 16 and 14 minutes to get ready. The first additional person adds four minutes, the next adds only two, and eventually an extra pair of hands saves time.",
      "Giả sử một phòng cần thời gian chuẩn bị cho từng người nhưng các thành viên có thể chia việc khi nhóm đông lên. Trong năm lần quan sát, nhóm từ một đến năm người lần lượt cần 10, 14, 16, 16 và 14 phút chuẩn bị. Lần đầu thêm người thì mất thêm bốn phút, lần sau chỉ thêm hai phút, rồi tới lúc thêm người lại tiết kiệm được thời gian."),
    p("We can represent that pattern with two columns. For three people, start at four minutes and add seven per person to get 25. Subtract nine, the product of three with itself, and we get 16. For four people, four plus 28 minus 16 also gives 16. Look at the two highest dots and notice how the curve levels out between them.",
      "Có một cách ghi lại dãy số ấy bằng hai cột. Với nhóm ba người, lấy bốn phút làm mốc, cộng bảy phút cho mỗi người thành 25, rồi trừ chín là số ba nhân chính nó, ta còn 16. Với nhóm bốn người, bốn cộng 28 rồi trừ 16 cũng còn 16. Nhìn hai chấm cao nhất để thấy đường gần như nằm ngang giữa chúng."),
    hinh({x:[0,6],y:[0,20],truc:["people","số người","minutes","phút"],ve:[{ham:x=>4+7*x-x*x,tu:1,den:5,chu:["curve","đường cong"]},{diem:[[1,10],[2,14],[3,16],[4,16],[5,14]],mau:"cam",chu:["data","sổ"]}]},"Five setup times lie on a single quadratic curve.","Năm thời gian chuẩn bị cùng nằm trên một đường bậc hai."),
    p("Call the group size x and predicted minutes ŷ. We write ŷ = 4 + 7x − x², meaning four plus seven times the number of people minus the square of that number. This is a quadratic polynomial because the highest term multiplies two copies of the input together. The estimator still adds columns multiplied by their own coefficients, so we can reuse linear regression.",
      "Gọi số người là x và số phút dự đoán là ŷ, ta viết ŷ = 4 + 7x − x². Đọc là lấy bốn cộng bảy lần số người rồi trừ bình phương số người. Đây là đa thức bậc hai vì số lần nhân một biến với nhau ở hạng cao nhất là hai. Mô hình vẫn cộng các cột sau khi nhân mỗi cột với hệ số riêng, nên ta có thể dùng lại hồi quy tuyến tính."),
    h("Adding booking duration to the table",
      "Thêm thời lượng đặt vào cùng bảng"),
    p("Now measure booking duration in hours for easy arithmetic. For two hours and three people, the original inputs are two and three. Squaring them gives four and nine, and multiplying them together gives six. That last column allows the effect of adding a person to depend on how long the room is reserved.",
      "Giờ hãy đo thời lượng đặt bằng giờ để dễ tính. Với hai giờ và ba người, ta có hai số gốc là hai và ba. Bình phương chúng được bốn và chín, còn nhân hai số với nhau được sáu. Cột sáu cho phép ảnh hưởng của việc thêm một người thay đổi theo thời lượng đặt."),
    p("Watch the highlighted column as the group grows from three to four people. With a two-hour booking the product increases by two. With a three-hour booking it increases by three, even though both groups gained just one member.",
      "Hãy nhìn cột in đậm khi nhóm tăng từ ba lên bốn người. Nếu đặt hai giờ thì tích tăng thêm hai, còn đặt ba giờ thì tích tăng thêm ba, mặc dù cả hai đều chỉ thêm một người."),
    bang([["Hours","Giờ"],["People","Người"],["Hours squared","Giờ bình phương"],["Product","Tích"],["People squared","Người bình phương"]],["2","3","4","<strong>6</strong>","9"],["2","4","4","<strong>8</strong>","16"],["3","3","9","<strong>9</strong>","9"],["3","4","9","<strong>12</strong>","16"]),
    p("The product is an interaction feature because it describes two inputs together. In the occupancy problem, a large group might make better use of extra time when the reservation is long enough. We don’t yet know if that pattern exists in the ledger. Give the model a chance to learn it and check the result on reserved data.",
      "Cột tích gọi là đặc trưng tương tác vì nó mô tả hai đầu vào cùng lúc. Trong bài toán sử dụng phòng, một nhóm đông có thể tận dụng thêm thời gian tốt hơn nếu buổi đặt đủ dài. Ta chưa biết chuyện ấy có thật trong sổ hay không, nên hãy cho mô hình cơ hội học rồi kiểm tra trên phần dữ liệu để riêng."),
    h("Does bending the line improve prediction?",
      "Đường cong có giúp dự đoán tốt hơn?"),
    p("With the dataset from the setup lesson (0.3 in study order, 0.1 in the course menu), we return to predicting usage minutes for those who attend. The generator uses the square root of group size, so each additional person has a diminishing effect. A polynomial can approximate that shape over a limited interval, but farther out it may head in a very different direction.",
      "Với bộ dữ liệu ở bài 0.3 (bài Cài đặt, mục 0.1 trong danh sách khoá học), ta trở lại câu hỏi số phút dùng khi có mặt. Bộ sinh dùng căn bậc hai của cỡ nhóm, nên thêm người có tác dụng giảm dần. Đa thức có thể bắt chước hình dạng ấy trong một khoảng, nhưng nếu kéo ra xa thì chưa chắc còn theo đúng hướng."),
    p("We’ll compare three levels of flexibility on the same ledger. Training uses attendees among the first 3,600 bookings and validation uses attendees among the next 1,200. The final portion stays reserved for evaluation after the choice is made. Our comparison uses MAE, the mean absolute error measured in minutes.",
      "Ta thử ba mức độ linh hoạt trên cùng sổ. Phần học gồm khách tới trong 3.600 lượt đầu, phần xác nhận lấy khách tới trong 1.200 lượt kế, còn phần cuối để dành cho một lần chấm sau khi chọn xong. Điểm dùng để so là MAE, tức độ lệch tuyệt đối trung bình tính bằng phút."),
    chay(`import pandas as pd
from sklearn.preprocessing import PolynomialFeatures, StandardScaler
from sklearn.linear_model import LinearRegression
from sklearn.pipeline import make_pipeline
from sklearn.metrics import mean_absolute_error

d = pd.read_csv("bookings.csv").dropna(subset=["minutes_used"])
a, b = d[d.booking_id <= 3600], d[d.booking_id.between(3601, 4800)]
cols = ["minutes_booked", "group_size"]
for n in (1, 2, 5):
    poly = PolynomialFeatures(n, include_bias=False)
    pipe = make_pipeline(StandardScaler(), poly, LinearRegression())
    pipe.fit(a[cols], a.minutes_used)
    print(n, poly.n_output_features_)
    for part in (a, b):
        print(round(mean_absolute_error(part.minutes_used, pipe.predict(part[cols])), 3))`, `1 2
8.86
9.01
2 5
8.842
8.99
5 20
8.818
8.981`, "python"),
    p("Inside the loop, <code>PolynomialFeatures</code> creates terms up to degree n. The option <code>include_bias=False</code> omits the all-ones column because the estimator already fits an intercept. We standardize the two inputs before taking powers to keep large minute values from growing too rapidly. The <code>fit</code> call trains the sequence on a, then we print the degree and number of output columns.",
      "Trong vòng lặp, <code>PolynomialFeatures</code> tạo cột tới bậc n, còn <code>include_bias=False</code> bỏ cột toàn số một vì mô hình đã có hệ số chặn. Chuỗi xử lý chuẩn hoá hai cột trước khi tạo lũy thừa để số phút lớn không bị nhân lên quá nhanh. Dòng <code>fit</code> học cả chuỗi trên a rồi ta in bậc và số cột đã tạo."),
    p("The next two lines for each degree report training and validation errors. From degree one to two, the feature count rises from two to five as in our table, while validation error falls from 9.010 to 8.990 minutes. Degree five gives us 20 features for a further improvement of just 0.009 minutes, less than one second.",
      "Hai dòng sau mỗi bậc là điểm học rồi điểm xác nhận. Từ bậc một lên hai, số cột tăng từ hai lên năm như bảng trên, còn điểm xác nhận giảm từ 9,010 xuống 8,990 phút. Tới bậc năm đã có 20 cột nhưng chỉ giảm thêm 0,009 phút, chưa tới một giây."),
    p("Follow the three validation points to see how little the move from degree two to five buys us against a typical error of nearly nine minutes. The vertical axis uses a narrow range so the difference is visible.",
      "Nhìn đường nối ba điểm xác nhận, bạn sẽ thấy phần lợi thêm từ bậc hai tới năm nhỏ đến mức nào so với gần chín phút sai mỗi lượt. Trục đứng chỉ lấy một khoảng hẹp để ta nhìn được chênh lệch ấy."),
    hinh({x:[0,6],y:[8.96,9.03],truc:["degree","bậc","minutes","phút"],ve:[{gay:[[1,9.01],[2,8.99],[5,8.981]]},{diem:[[1,9.01],[2,8.99],[5,8.981]],chu:["validation","xác nhận"]}]},"Validation error changes by just 0.029 minutes across all three models.","Sai số xác nhận chỉ đổi 0,029 phút qua cả ba mô hình."),
    p("If the desk schedules work in whole minutes, I’d keep degree one for clarity. All three validation errors decrease, so this run gives us little evidence of memorization at degree five. Extra terms can still let the curve follow noise in sparsely observed regions. To see the risk more clearly, return to the five groups from our opening example.",
      "Nếu quầy chỉ cần xếp lịch theo từng phút, tôi sẽ giữ bậc một cho dễ giải thích. Cả ba điểm đều giảm nên lần thử này chưa cho thấy bậc năm học thuộc, nhưng thêm nhiều cột có thể khiến đường chạy theo nhiễu ở những vùng ít dữ liệu. Muốn thấy chuyện ấy rõ hơn, hãy quay lại năm nhóm lúc đầu."),
    p("Do we need all twenty columns just to express diminishing returns from adding people? If we understand how the room operates, we could try one new input, the square root of group size. Groups of one, four and nine would then be represented by one, two and three. The feature still grows with group size, but every additional unit now takes more people than the previous one.",
      "Một câu hỏi đáng đặt ra là liệu ta có cần tạo cả 20 cột khi chỉ muốn diễn tả chuyện thêm người có tác dụng giảm dần. Nếu hiểu cách vận hành của phòng, ta có thể thử một cột duy nhất là căn bậc hai của số người. Chẳng hạn nhóm một, bốn và chín người sẽ được ghi thành một, hai và ba. Cách ghi ấy vẫn tăng theo cỡ nhóm nhưng mỗi bước tăng thêm một đơn vị mới cần nhiều người hơn trước."),
    p("In a real project there’s rarely a generator to inspect. A conversation with the attendant might suggest a different representation, such as counting tables to clean instead of people. Try each proposal on the same validation sample. A single feature with a clear operational meaning can be far easier to check than an entire table of powers.",
      "Trong dự án thật, ta thường không có sẵn luật sinh để đọc. Một cuộc trò chuyện với người trực phòng có thể gợi ý cách ghi khác, chẳng hạn đếm số bàn cần dọn thay vì số người. Ta sẽ thử từng cách trên cùng phần xác nhận, vì một cột có nghĩa với người làm việc đôi khi dễ kiểm tra hơn cả bảng lũy thừa."),
    loi("A teammate picks the curve that hits every dot, assuming a perfect fit guarantees good predictions. Outside the observed range that curve can turn sharply. Check the region where the desk will actually use predictions, particularly when a new room accommodates larger groups.",
      "Có bạn chọn đường đi qua hết các chấm vì nghĩ khớp hoàn hảo thì chắc chắn dự đoán tốt. Khi gặp nhóm ngoài khoảng đã học, đường ấy có thể quay đầu rất nhanh. Hãy kiểm tra riêng vùng mà quầy định dùng dự đoán, nhất là khi có phòng mới chứa được nhiều người hơn."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Plot the five setup times and overlay fitted lines of degrees one and two. Extend the group-size axis to seven and save the figure to a file.", "Vẽ năm điểm chuẩn bị phòng, rồi đặt lên cùng hình đường bậc một và bậc hai học từ chúng. Kéo trục số người tới bảy và lưu hình ra tệp."], ["Print predictions for groups of six and seven. Explain why the desk needs more observations before scheduling larger groups.", "In dự đoán cho sáu và bảy người. Giải thích vì sao quầy cần thêm dữ liệu trước khi lên lịch cho nhóm lớn."],
  ],
  giai: [
    chay(`import numpy as np
import matplotlib.pyplot as plt
from sklearn.pipeline import make_pipeline
from sklearn.preprocessing import PolynomialFeatures
from sklearn.linear_model import LinearRegression

x = np.array([1, 2, 3, 4, 5])
y = np.array([10, 14, 16, 16, 14])
grid = np.linspace(1, 7, 121)
plt.scatter(x, y)
for n in (1, 2):
    m = make_pipeline(PolynomialFeatures(n, include_bias=False), LinearRegression())
    m.fit(x[:, None], y)
    plt.plot(grid, m.predict(grid[:, None]), label=str(n))
    print(n, m.predict(np.array([[6], [7]])).round(2))
plt.legend()
plt.xlabel("group size")
plt.ylabel("minutes")
plt.savefig("curve.png")`, `1 [17. 18.]
2 [10.  4.]`, "python"),
    p("The <code>linspace</code> call creates 121 positions for smooth plotting and <code>[:, None]</code> turns a sequence into a single-column table. The dots sit on the quadratic curve, but at seven people the predictions are already 18 and four minutes. We have no observation there, so we’d collect more data before choosing a curve.",
      "Dòng <code>linspace</code> tạo 121 vị trí để đường vẽ liền mạch, còn <code>[:, None]</code> biến dãy số thành bảng một cột. Các chấm nằm trên đường bậc hai, nhưng tới nhóm bảy người hai đường đã cho 18 và bốn phút. Ta chưa có đáp án ở đó nên sẽ đo thêm thay vì tự chọn đường đẹp hơn."),
  ],
  tuKiem: [
    [["How can linear regression draw a curve?", "Vì sao hồi quy tuyến tính vẽ được đường cong?"],
      ["We supply a squared input column. The estimator still adds weighted columns, while the relationship with original group size becomes curved.", "Ta cung cấp thêm cột bình phương của đầu vào. Mô hình vẫn cộng các cột theo hệ số, nhưng quan hệ với số người ban đầu đã cong."]],
    [["What does the product feature add?", "Cột tích nói thêm điều gì?"],
      ["It allows one input’s effect to depend on the other. Adding a person can change predictions differently for short and long bookings.", "Nó cho phép tác dụng của một đầu vào thay đổi theo đầu vào kia. Thêm một người có thể làm dự đoán đổi khác giữa buổi ngắn và buổi dài."]],
    [["Why omit the constant column?", "Vì sao bỏ cột toàn số một?"],
      ["The estimator already fits an intercept to learn the baseline. A column of ones would duplicate that role.", "Mô hình đã có hệ số chặn để học mức nền. Thêm một cột toàn số một sẽ lặp lại vai trò ấy."]],
    [["Is lower training error enough to increase degree?", "Điểm học giảm có đủ để tăng bậc không?"],
      ["The model may simply fit more noise in the old ledger. Check validation error and whether the improvement matters to the desk.", "Máy có thể chỉ khớp thêm nhiễu trong sổ cũ. Hãy so điểm xác nhận và mức cải thiện có ý nghĩa với quầy hay không."]],
  ],
  phongVan: [
    [["Which degree would you choose here?", "Anh chọn bậc nào trong lần thử này?"],
      ["“I’d use degree one for a desk scheduling in whole minutes. Degree five adds eighteen features for less than two seconds of improvement on validation data.”", "“Tôi chọn bậc một nếu quầy chỉ cần xếp lịch tới từng phút. Bậc năm thêm 18 cột mà mức cải thiện trên tập xác nhận chưa tới hai giây.”"]],
    [["How would you handle groups larger than those in training?", "Anh xử lý nhóm lớn hơn sổ học thế nào?"],
      ["“I’d check the observed range and flag bookings outside it. I’d collect more examples of large groups because two plausible curves can give very different answers out there.”", "“Tôi kiểm tra phạm vi đã quan sát rồi đánh dấu các phiếu nằm ngoài. Tôi sẽ xin thêm số đo ở nhóm lớn vì hai đường cùng khớp khá tốt có thể cho câu trả lời rất khác ở đó.”"]],
  ],
  tiep: link("machine-learning", "ml-7-1-logistic-regression", "7.1 — Logistic regression", "7.1 — Hồi quy logistic"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-1-overfit-underfit", "10.1 — Overfitting vs underfitting", "10.1 — Overfitting và underfitting"), link("machine-learning", "ml-11-1-feature-engineering", "11.1 — Feature engineering techniques", "11.1 — Kỹ thuật feature engineering")],
});
