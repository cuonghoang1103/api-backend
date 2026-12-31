import { bai, h, p, loi, chay, link, hinh, bang } from './_chung.mjs';

export default bai({
  lead: ["LabFlow staff notice that larger groups tend to stay longer, but adding an eighth person seems to make little difference. Adding the same number of minutes for every extra person would make the prediction grow steadily forever. We’ll let the prediction curve bend and see whether it remains credible for groups larger than any the model has encountered.", "Quầy LabFlow nhận thấy nhóm đông thường ở lại lâu hơn, nhưng thêm người thứ 8 có vẻ chẳng kéo dài buổi học bao nhiêu. Nếu cứ cộng cùng số phút cho mỗi người thì dự đoán sẽ tăng đều mãi. Ta sẽ thử cho đường dự đoán uốn cong, rồi kiểm tra xem đường ấy còn đáng tin không khi gặp nhóm đông hơn những nhóm đã học."],
  noiDung: [
    h("From one column to a curve",
      "Từ một cột tới một đường cong"),
    p("Suppose a room needs individual setup for each visitor, but larger groups can share tasks. Across five observations, groups of one through five people take 10, 14, 16, 16 and 14 minutes to get ready. The first additional person adds four minutes, the next adds only two, and eventually an extra pair of hands saves time.",
      "Giả sử một phòng cần thời gian chuẩn bị cho từng người nhưng các thành viên có thể chia việc khi nhóm đông lên. Trong 5 lần quan sát, nhóm từ 1 đến 5 người lần lượt cần 10, 14, 16, 16 và 14 phút chuẩn bị. Lần đầu thêm người thì mất thêm 4 phút, lần sau chỉ thêm 2 phút, rồi tới lúc thêm người lại tiết kiệm được thời gian."),
    p("We can represent that pattern with two columns. For three people, start at four minutes and add seven per person to get 25. Subtract nine, the product of three with itself, and we get 16. For four people, four plus 28 minus 16 also gives 16. Look at the two highest dots and notice how the curve levels out between them.",
      "Có một cách ghi lại dãy số ấy bằng hai cột. Với nhóm 3 người, lấy 4 phút làm mốc, cộng 7 phút cho mỗi người thành 25, rồi trừ 9 là số 3 nhân chính nó, ta còn 16. Với nhóm 4 người, 4 + 28 − 16 cũng còn 16. Nhìn 2 chấm cao nhất để thấy đường gần như nằm ngang giữa chúng."),
    hinh({x:[0,6],y:[0,20],truc:["people","số người","minutes","phút"],ve:[{ham:x=>4+7*x-x*x,tu:1,den:5,chu:["curve","đường cong"]},{diem:[[1,10],[2,14],[3,16],[4,16],[5,14]],mau:"cam",chu:["data","sổ"]}]},"Five setup times lie on a single quadratic curve.","5 thời gian chuẩn bị cùng nằm trên một đường bậc 2."),
    p("Let x be the head count and ŷ the predicted minutes. Write ŷ = 4 + 7x − x². Start with 4, add 7 times the head count and subtract x², the head count multiplied by itself. The highest term has two copies of x, making this a quadratic polynomial. Once we put the squared values beside the original counts, linear regression can learn a weight for each column and add their contributions.",
      "Gọi số người là x và số phút dự đoán là ŷ, ta viết ŷ = 4 + 7x − x². Nghĩa là lấy 4 cộng 7 lần số người rồi trừ x², tức số người nhân với chính nó. Vì ở hạng cao nhất ta nhân hai bản của x với nhau nên đây là đa thức bậc 2. Chỉ cần ghi thêm cột bình phương bên cạnh cột số người, hồi quy tuyến tính vẫn có thể học cách cộng từng cột sau khi nhân với hệ số riêng."),
    h("Adding booking duration to the table",
      "Thêm thời lượng đặt vào cùng bảng"),
    p("Now measure booking duration in hours for easy arithmetic. For two hours and three people, the original inputs are two and three. Squaring them gives four and nine, and multiplying them together gives six. That last column allows the effect of adding a person to depend on how long the room is reserved.",
      "Giờ hãy đo thời lượng đặt bằng giờ để dễ tính. Với 2 giờ và ba người, ta có hai số gốc là 2 và 3. Bình phương chúng được 4 và 9, còn nhân hai số với nhau được 6. Cột 6 cho phép ảnh hưởng của việc thêm một người thay đổi theo thời lượng đặt."),
    p("Watch the highlighted column as the group grows from three to four people. With a two-hour booking the product increases by two. With a three-hour booking it increases by three, even though both groups gained just one member.",
      "Hãy nhìn cột in đậm khi nhóm tăng từ 3 lên 4 người. Nếu đặt 2 giờ thì tích tăng thêm 2, còn đặt 3 giờ thì tích tăng thêm 3, mặc dù cả hai đều chỉ thêm một người."),
    bang([["Hours","Giờ"],["People","Người"],["Hours squared","Giờ bình phương"],["Product","Tích"],["People squared","Người bình phương"]],["2","3","4","<strong>6</strong>","9"],["2","4","4","<strong>8</strong>","16"],["3","3","9","<strong>9</strong>","9"],["3","4","9","<strong>12</strong>","16"]),
    p("The product is an interaction feature because it describes two inputs together. In the occupancy problem, a large group might make better use of extra time when the reservation is long enough. We don’t yet know if that pattern exists in the ledger. Give the model a chance to learn it and check the result on reserved data.",
      "Cột tích gọi là đặc trưng tương tác vì nó mô tả hai đầu vào cùng lúc. Trong bài toán sử dụng phòng, một nhóm đông có thể tận dụng thêm thời gian tốt hơn nếu buổi đặt đủ dài. Ta chưa biết chuyện ấy có thật trong sổ hay không, nên hãy cho mô hình cơ hội học rồi kiểm tra trên phần dữ liệu để riêng."),
    h("Does bending the line improve prediction?",
      "Đường cong có giúp dự đoán tốt hơn?"),
    p("With the dataset from lesson 0.1, we return to predicting usage minutes for those who attend. The generator uses the square root of group size, so each additional person has a diminishing effect. A polynomial can approximate that shape over a limited interval, but farther out it may head in a very different direction.",
      "Với bộ dữ liệu ở bài 0.1, ta trở lại câu hỏi số phút dùng khi có mặt. Bộ sinh dùng căn bậc 2 của cỡ nhóm, nên thêm người có tác dụng giảm dần. Đa thức có thể bắt chước hình dạng ấy trong một khoảng, nhưng nếu kéo ra xa thì chưa chắc còn theo đúng hướng."),
    p("We’ll compare three levels of flexibility on the same ledger. Training uses attendees among the first 3,600 bookings and validation uses attendees among the next 1,200. The final portion stays reserved for evaluation after the choice is made. Our comparison uses MAE, the mean absolute error measured in minutes.",
      "Ta thử 3 mức độ linh hoạt trên cùng sổ. Phần học gồm khách tới trong 3.600 lượt đầu, phần xác nhận lấy khách tới trong 1.200 lượt kế, còn phần cuối để dành cho một lần chấm sau khi chọn xong. Điểm dùng để so là MAE, tức độ lệch tuyệt đối trung bình tính bằng phút."),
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
    p("After removing absences and splitting by ID, we take duration and group size as the original inputs. The loop tries degrees 1, 2 and 5, asking <code>PolynomialFeatures</code> for terms up to degree n. Since the model already has an intercept, <code>include_bias=False</code> skips a column of ones. Scaling comes before multiplication to keep large minute values manageable. The <code>fit</code> call trains the whole chain on a before we print the degree and number of columns.",
      "Sau khi lọc lượt vắng và chia theo mã lượt, ta lấy thời lượng đặt và cỡ nhóm làm hai cột gốc. Vòng lặp thử bậc 1, 2 và 5, mỗi lần nhờ <code>PolynomialFeatures</code> tạo các cột tới bậc n. Vì mô hình đã có hệ số chặn, ta dùng <code>include_bias=False</code> để khỏi thêm cột toàn số 1. Trong chuỗi xử lý, phép chuẩn hoá đi trước phép nhân để số phút lớn không phình ra quá nhanh. Dòng <code>fit</code> học cả chuỗi trên a rồi ta in bậc và số cột đã tạo."),
    p("The next two lines for each degree report training and validation errors. From degree one to two, the feature count rises from two to five as in our table, while validation error falls from 9.010 to 8.990 minutes. Degree five gives us 20 features for a further improvement of just 0.009 minutes, less than one second.",
      "Hai dòng sau mỗi bậc là điểm học rồi điểm xác nhận. Từ bậc 1 lên 2, số cột tăng từ 2 lên 5 như bảng trên, còn điểm xác nhận giảm từ 9,010 xuống 8,990 phút. Tới bậc 5 đã có 20 cột nhưng chỉ giảm thêm 0,009 phút, chưa tới 1 giây."),
    p("Follow the three validation points to see how little the move from degree two to five buys us against a typical error of nearly nine minutes. The vertical axis uses a narrow range so the difference is visible.",
      "Nhìn đường nối 3 điểm xác nhận, bạn sẽ thấy phần lợi thêm từ bậc 2 tới 5 nhỏ đến mức nào so với gần 9 phút sai mỗi lượt. Trục đứng chỉ lấy một khoảng hẹp để ta nhìn được chênh lệch ấy."),
    hinh({x:[0,6],y:[8.96,9.03],truc:["degree","bậc","minutes","phút"],ve:[{gay:[[1,9.01],[2,8.99],[5,8.981]]},{diem:[[1,9.01],[2,8.99],[5,8.981]],chu:["validation","xác nhận"]}]},"Validation error changes by just 0.029 minutes across all three models.","Sai số xác nhận chỉ đổi 0,029 phút qua cả ba mô hình."),
    p("If the desk schedules work in whole minutes, I’d keep degree one for clarity. All three validation errors decrease, so this run gives us little evidence of memorization at degree five. Extra terms can still let the curve follow noise in sparsely observed regions. To see the risk more clearly, return to the five groups from our opening example.",
      "Nếu quầy chỉ cần xếp lịch theo từng phút, tôi sẽ giữ bậc 1 cho dễ giải thích. Cả ba điểm đều giảm nên lần thử này chưa cho thấy bậc 5 học thuộc, nhưng thêm nhiều cột có thể khiến đường chạy theo nhiễu ở những vùng ít dữ liệu. Muốn thấy chuyện ấy rõ hơn, hãy quay lại 5 nhóm lúc đầu."),
    p("Do we need all twenty columns just to express diminishing returns from adding people? If we understand how the room operates, we could try one new input, the square root of group size. Groups of one, four and nine would then be represented by one, two and three. The feature still grows with group size, but every additional unit now takes more people than the previous one.",
      "Một câu hỏi đáng đặt ra là liệu ta có cần tạo cả 20 cột khi chỉ muốn diễn tả chuyện thêm người có tác dụng giảm dần. Nếu hiểu cách vận hành của phòng, ta có thể thử một cột duy nhất là căn bậc 2 của số người. Chẳng hạn nhóm 1, 4 và 9 người sẽ được ghi thành 1, 2 và 3. Cách ghi ấy vẫn tăng theo cỡ nhóm nhưng mỗi bước tăng thêm một đơn vị mới cần nhiều người hơn trước."),
    p("Lesson 6.1 gave us another clue. Staff tend to stay longer, so alongside booked minutes and the square root of group size we add a flag that reads 1 for staff and 0 otherwise. On the very same validation sample, the error falls to 8.546 minutes, a much larger improvement than expanding the two old inputs into 20 polynomial features. With a real ledger and no generator to inspect, ask the attendant which groups need extra time and why.",
      "Còn 1 manh mối ở bài 6.1. Nhân viên thường ở lại lâu hơn những người khác, nên ta thử thêm cột ghi 1 nếu là nhân viên, 0 nếu không, bên cạnh số phút đặt và căn bậc 2 của cỡ nhóm. Trên đúng phần xác nhận ấy, sai số còn 8,546 phút, giảm nhiều hơn hẳn khi tạo 20 cột đa thức từ 2 thông tin cũ. Với sổ thật, khi không có luật sinh để đọc, ta có thể hỏi người trực phòng xem nhóm nào cần thêm thời gian và vì sao."),
    loi("A teammate picks the curve that hits every dot, assuming a perfect fit guarantees good predictions. Outside the observed range that curve can turn sharply. Check the region where the desk will actually use predictions, particularly when a new room accommodates larger groups.",
      "Có bạn chọn đường đi qua hết các chấm vì nghĩ khớp hoàn hảo thì chắc chắn dự đoán tốt. Khi gặp nhóm ngoài khoảng đã học, đường ấy có thể quay đầu rất nhanh. Hãy kiểm tra riêng vùng mà quầy định dùng dự đoán, nhất là khi có phòng mới chứa được nhiều người hơn."),
  ],
  phut: 30,
  may: true,
  viec: [
    ["Plot the five setup times and overlay fitted lines of degrees one and two. Extend the group-size axis to seven and save the figure to a file.", "Vẽ 5 điểm chuẩn bị phòng, rồi đặt lên cùng hình đường bậc 1 và bậc 2 học từ chúng. Kéo trục số người tới 7 và lưu hình ra tệp."], ["Print predictions for groups of six and seven. Explain why the desk needs more observations before scheduling larger groups.", "In dự đoán cho 6 và 7 người. Giải thích vì sao quầy cần thêm dữ liệu trước khi lên lịch cho nhóm lớn."],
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
    p("First put the five group sizes in x and their observed times in y. The <code>linspace</code> call creates 121 positions from 1 to 7 for a smooth curve, while <code>scatter</code> plots the observations. The loop fits both degrees, using <code>[:, None]</code> to turn a sequence into a one-column table. It draws each line and prints predictions for groups of six and seven. After adding a legend and axis labels, we save the figure as <code>curve.png</code>. The quadratic hits all five observations, yet at seven people the two lines predict 18 and 4 minutes. We need a measurement there before trusting either one.",
      "Đầu tiên ta ghi 5 cỡ nhóm vào x và thời gian tương ứng vào y. <code>linspace</code> tạo 121 vị trí từ 1 tới 7 để nối thành đường mượt, còn <code>scatter</code> đặt 5 chấm thật lên hình. Vòng lặp học lần lượt 2 bậc, dùng <code>[:, None]</code> để biến dãy thành bảng 1 cột, rồi vẽ đường và in dự đoán cho nhóm 6 và 7 người. Sau khi ghi chú giải và tên trục, ta lưu hình vào <code>curve.png</code>. Đường bậc 2 đi qua cả 5 chấm, vậy mà tới nhóm 7 người, hai đường đã cho 18 và 4 phút. Ta cần đo thêm ở đó trước khi tin vào đường nào."),
  ],
  tuKiem: [
    [["How can linear regression draw a curve?", "Vì sao hồi quy tuyến tính vẽ được đường cong?"],
      ["We supply a squared input column. The estimator still adds weighted columns, while the relationship with original group size becomes curved.", "Ta cung cấp thêm cột bình phương của đầu vào. Mô hình vẫn cộng các cột theo hệ số, nhưng quan hệ với số người ban đầu đã cong."]],
    [["What does the product feature add?", "Cột tích nói thêm điều gì?"],
      ["It allows one input’s effect to depend on the other. Adding a person can change predictions differently for short and long bookings.", "Nó cho phép tác dụng của một đầu vào thay đổi theo đầu vào kia. Thêm một người có thể làm dự đoán đổi khác giữa buổi ngắn và buổi dài."]],
    [["Why omit the constant column?", "Vì sao bỏ cột toàn số 1?"],
      ["The estimator already fits an intercept to learn the baseline. A column of ones would duplicate that role.", "Mô hình đã có hệ số chặn để học mức nền. Thêm một cột toàn số 1 sẽ lặp lại vai trò ấy."]],
    [["Is lower training error enough to increase degree?", "Điểm học giảm có đủ để tăng bậc không?"],
      ["The model may simply fit more noise in the old ledger. Check validation error and whether the improvement matters to the desk.", "Máy có thể chỉ khớp thêm nhiễu trong sổ cũ. Hãy so điểm xác nhận và mức cải thiện có ý nghĩa với quầy hay không."]],
  ],
  phongVan: [
    [["Which degree would you choose here?", "Anh chọn bậc nào trong lần thử này?"],
      ["“I’d use degree one for a desk scheduling in whole minutes. Degree five adds eighteen features for less than two seconds of improvement on validation data.”", "“Tôi chọn bậc 1 nếu quầy chỉ cần xếp lịch tới từng phút. Bậc 5 thêm 18 cột mà mức cải thiện trên tập xác nhận chưa tới 2 giây.”"]],
    [["How would you handle groups larger than those in training?", "Anh xử lý nhóm lớn hơn sổ học thế nào?"],
      ["“I’d check the observed range and flag bookings outside it. I’d collect more examples of large groups because two plausible curves can give very different answers out there.”", "“Tôi kiểm tra phạm vi đã quan sát rồi đánh dấu các phiếu nằm ngoài. Tôi sẽ xin thêm số đo ở nhóm lớn vì hai đường cùng khớp khá tốt có thể cho câu trả lời rất khác ở đó.”"]],
  ],
  tiep: link("machine-learning", "ml-7-1-logistic-regression", "7.1 — Logistic regression", "7.1 — Hồi quy logistic"),
  lien: [link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn"), link("machine-learning", "ml-10-1-overfit-underfit", "10.1 — Overfitting vs underfitting", "10.1 — Overfitting và underfitting"), link("machine-learning", "ml-11-1-feature-engineering", "11.1 — Feature engineering techniques", "11.1 — Kỹ thuật feature engineering")],
});
