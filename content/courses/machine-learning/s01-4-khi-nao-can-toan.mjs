import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A teammate opens a regression paper, sees a page of symbols and puts the project on hold to study calculus. Meanwhile the desk just wants to know how long a two-hour booking typically lasts. This lesson gives you a practical test for deciding whether to continue now or revisit a particular piece of mathematics.", "Một đồng đội mở tài liệu về hồi quy, gặp cả trang ký hiệu rồi gác dự án lại để học giải tích. Trong khi ấy, người trực chỉ cần biết nhóm đặt hai giờ thường dùng bao lâu. Bài này cho bạn một phép tự kiểm để quyết định có thể học tiếp ngay hay cần quay lại một phần toán cụ thể."],
  noiDung: [
    h("Read the result before deriving it", "Đọc được kết quả trước khi tự tìm công thức"),
    p("The data from lesson 0.3 contains requested and actual durations. For a quick diagnostic, imagine three groups of the same size reserving 60, 90 and 120 minutes and using 40, 60 and 80. Once the example makes sense, find the corresponding fields in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, ta có thời lượng đặt và thời lượng dùng. Để thử sức, hãy tưởng tượng ba lượt cùng quy mô nhóm, đặt lần lượt 60, 90 và 120 phút rồi dùng 40, 60 và 80 phút. Khi đã hiểu ví dụ, bạn có thể tìm các cột tương ứng ở " + duLieu[1]),
    p("From the first point to the second, an extra 30 minutes reserved corresponds to 20 more minutes used. If the line keeps going, a 150-minute booking would mean 100 minutes of use. Try extending the line in your head before looking at the figure.", "Nhìn từ chấm thứ nhất tới chấm thứ hai, mỗi lần thêm 30 phút đặt thì số phút dùng tăng 20. Nếu đường giữ nguyên hướng, lượt đặt 150 phút sẽ dùng 100 phút. Hãy thử tự kéo dài đường trong đầu trước khi nhìn hình."),
    hinh({"x": [0, 180], "y": [0, 120], "truc": ["Reserved", "Đặt", "Used", "Dùng"], "ve": [{"doan": [[60, 40], [120, 80]], "mau": "xanh"}, {"doan": [[120, 80], [150, 100]], "net": "dut", "mau": "cam"}, {"diem": [[60, 40], [90, 60], [120, 80]], "mau": "la"}, {"diem": [[150, 100]], "mau": "cam"}]}, "Three observations and a prediction on the dashed extension.", "Ba chấm đã biết và một dự đoán trên đoạn nét đứt."),
    p("Where did you hesitate? If it was the axes, practice matching each pair of values to its point. If it was whether to trust the dashed extension, you’re already asking a good question about predicting outside the observed range.", "Chỗ nào khiến bạn phải dừng lại? Nếu là cách đọc trục, hãy tập ghép từng cặp số với một chấm. Nếu là chuyện vì sao đoạn nét đứt đáng ngờ, bạn đã bắt đầu đặt câu hỏi đúng về dữ liệu nằm ngoài khoảng từng thấy."),
    h("Let the library find the line", "Để thư viện lo phần tìm đường thẳng"),
    p("Linear regression learns a straight line for predicting a number. Each booking here has just one feature, reserved minutes, so the input table has three rows and one column. Our target contains three durations, one per row.", "Hồi quy tuyến tính là cách học một đường thẳng để dự đoán số. Mỗi lượt ở đây chỉ có một đặc trưng là phút đặt, nên bảng đầu vào có ba hàng và một cột. Đầu ra có ba số phút dùng, mỗi số ứng với một hàng."),
    chay(`from sklearn.linear_model import LinearRegression

X = [[60], [90], [120]]
y = [40, 60, 80]
model = LinearRegression()
model.fit(X, y)
print(round(float(model.coef_[0]) * 30, 1))
print(model.predict([[150], [180]]).round(1))`, `20.0
[100. 120.]`, "python"),
    p("The import gives us the model from scikit-learn. We build input table X and target list y, create the model and call fit to learn from those pairs. The first print turns a per-minute coefficient into the increase for 30 minutes. The last asks about two new bookings.", "Dòng đầu lấy mô hình từ scikit-learn. Hai dòng sau tạo bảng X và dãy đáp án y, rồi ta tạo mô hình và dùng fit để nó học từ từng cặp. Dòng print đầu đổi hệ số theo một phút sang mức tăng cho 30 phút, còn dòng sau hỏi mô hình về hai lượt mới."),
    p("The library found the line we worked out mentally. You may still wonder how it found that line. If you can interpret the 20 minutes and recognize that 180 is outside the observed range, you have enough background for the next chapter.", "Thư viện đã tìm được đường thẳng mà mình vừa nhẩm. Nếu chưa hiểu nó tìm ra đường ấy bằng cách nào nhưng đọc được ý nghĩa của 20 phút và biết vì sao 180 nằm ngoài vùng đã học, bạn có đủ nền để sang chương tiếp theo."),
    h("A harder question about trust", "Một câu hỏi khó hơn về độ tin cậy"),
    p("Now two bookings arrive, both for 150 minutes, with actual use of 70 and 90 minutes. Look at the distances from the points to the prediction of 100, then compare with a constant guess of 80. Each vertical segment represents one error.", "Mình có thêm hai lượt, cùng đặt 150 phút nhưng chỉ dùng 70 và 90 phút. Hãy nhìn khoảng cách từ hai chấm tới đường dự đoán 100, rồi so với cách đoán cố định 80 phút cho cả hai. Mỗi đoạn thẳng đứng là một lần đoán sai."),
    hinh({"x": [0, 3], "y": [60, 110], "truc": ["Booking", "Lượt", "Minutes", "Phút"], "ve": [{"doan": [[0, 100], [3, 100]], "mau": "xanh"}, {"doan": [[0, 80], [3, 80]], "mau": "cam"}, {"doan": [[1, 70], [1, 100]], "net": "dut"}, {"doan": [[2, 90], [2, 100]], "net": "dut"}, {"diem": [[1, 70], [2, 90]], "mau": "la"}]}, "Blue predicts 100 and orange predicts 80 for both bookings.", "Đường xanh đoán 100, đường cam đoán 80 cho cả hai lượt."),
    p("The fitted line misses by 30 and ten minutes, averaging 20. The constant guess misses by ten each time. Two observations are too few for a lasting choice, but they give us a reason to investigate whether long bookings follow different habits.", "Đường học được sai 30 và 10 phút, trung bình sai 20 phút. Cách đoán 80 sai mười phút mỗi lượt. Hai ví dụ chưa đủ chọn cách dùng lâu dài, nhưng đã đủ để hỏi liệu nhóm đặt dài có thói quen khác nhóm đặt ngắn hay không."),
    loi("Three perfectly aligned points make it tempting to trust the model everywhere. Scoring on those same three points would give a perfect result and hide the mistakes on new bookings.", "Thấy ba chấm thẳng hàng, ta dễ tưởng mô hình đã hiểu mọi lượt đặt. Nếu lấy lại ba chấm ấy để chấm điểm, kết quả hoàn hảo sẽ che mất sai số trên những lượt mới."),
    p("Writing your own algorithm calls for a deeper understanding of how coefficients are chosen to reduce errors. Reading a language model paper may require tracing the dimensions of several tables to see how words are compared. At that point, study the relevant topic in Math for ML and return to the example that raised the question.", "Khi phải tự viết thuật toán, bạn sẽ muốn biết làm sao chọn hệ số để giảm sai số. Khi đọc bài nghiên cứu về mô hình ngôn ngữ, có lúc phải lần theo kích thước từng bảng số để hiểu cách các từ được so sánh. Lúc ấy hãy học đúng phần tương ứng trong Math for ML rồi quay lại thử trên ví dụ vừa gặp."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Keep the model fixed and add three bookings of 180 minutes with use of 80, 100 and 120. Write down the input shape and predict the errors for each row.", "Giữ nguyên mô hình, thêm ba lượt đặt 180 phút dùng 80, 100 và 120 phút. Tự ghi kích thước bảng đầu vào và đoán sai số từng dòng."],
    ["Compare against a constant guess of 100 using mean absolute error, the average distance from the correct answer. Note which step required a lookup.", "So với cách đoán 100 cho cả ba bằng sai số tuyệt đối trung bình, tức trung bình khoảng cách tới đáp án. Ghi lại bước nào khiến bạn phải tra cứu."],
  ],
  giai: [
    p("The new table has three rows and one column. The model predicts 120 and misses by 40, 20 and zero minutes. The constant misses by 20, zero and 20. The final function averages the three distances for each method.", "Bảng mới có ba hàng một cột. Mô hình đoán 120 nên sai 40, 20 và 0 phút, trong khi cách cố định sai 20, 0 và 20. Hàm cuối tính trung bình ba khoảng cách cho từng cách đoán."),
    chay(`from sklearn.linear_model import LinearRegression
from sklearn.metrics import mean_absolute_error

model = LinearRegression().fit([[60], [90], [120]], [40, 60, 80])
actual = [80, 100, 120]
pred = model.predict([[180], [180], [180]])
for values in [pred, [100] * 3]:
    print(round(mean_absolute_error(actual, values), 2))`, `20.0
13.33`, "python"),
  ],
  tuKiem: [
    [["Why does X have two levels of brackets?", "Vì sao X có hai lớp ngoặc vuông?"], ["The outer list holds bookings. Each inner list holds a booking’s features, even when there is only one.", "Ngoặc ngoài chứa các lượt đặt. Ngoặc trong giữ các đặc trưng của một lượt, dù hiện chỉ có một cột."]],
    [["What unit describes the effect of 30 extra reserved minutes?", "Hệ số cho 30 phút đặt có đơn vị gì?"], ["It measures additional predicted minutes of use. Both columns use minutes but describe different activities.", "Đó là phút sử dụng dự đoán tăng thêm. Hai cột đều đo bằng phút nhưng nói về hai việc khác nhau."]],
    [["Why check the dashed extension separately?", "Vì sao đoạn nét đứt cần kiểm riêng?"], ["Training observations stop at 120 reserved minutes. We have yet to see whether the pattern continues at 150.", "Dữ liệu học chỉ tới 120 phút đặt. Ta chưa biết quy luật có giữ nguyên ở 150 hay không."]],
    [["Must we calculate derivatives by hand before calling fit?", "Có cần tính đạo hàm bằng tay trước khi dùng fit?"], ["The library finds the coefficients. Our immediate responsibility is to check that the inputs and targets line up.", "Thư viện đảm nhiệm việc tìm hệ số. Điều cần làm trước là kiểm cặp đầu vào và đáp án có cùng thứ tự hay không."]],
  ],
  phongVan: [
    [["What math do you need to check a first model?", "Bạn cần toán gì để kiểm một mô hình đầu tiên?"], ["“I need to read the table shape, interpret prediction units and compute a few errors by hand. That lets me check library output before diving into the algorithm.”", "“Tôi cần đọc được kích thước bảng, hiểu đơn vị dự đoán và tính tay vài sai số. Nhờ vậy tôi có thể kiểm kết quả thư viện trả về trước khi đào sâu thuật toán.”"]],
    [["When would you study more linear algebra?", "Khi nào bạn sẽ học sâu hơn về đại số tuyến tính?"], ["“I’d go deeper when implementing a model or investigating why nearly redundant columns make coefficients hard to interpret. A concrete problem tells me which topic to study.”", "“Tôi sẽ học sâu khi cần tự cài mô hình hoặc hiểu vì sao các cột gần trùng nhau làm hệ số khó diễn giải. Một tình huống cụ thể giúp tôi chọn đúng phần cần đọc.”"]],
  ],
  tiep: link("machine-learning", "ml-2-1-phan-phoi", "2.1 — Quick review: distributions and summary statistics", "2.1 — Ôn nhanh: phân phối và thống kê tóm tắt"),
  lien: [
    link("math-for-ml", "math-ml-0-2-neu-da-hoc-ml", "0.2 — If you took Machine Learning Ch1–2: what this course adds", "0.2 — Nếu đã học Machine Learning Chương 1–2: khoá này thêm gì"),
    link("math-for-ml", "math-ml-10-1-hoi-quy-tuyen-tinh", "10.1 — Linear regression three ways: normal equation, gradient descent, SVD", "10.1 — Hồi quy tuyến tính ba cách: phương trình chuẩn, gradient descent, SVD"),
  ],
});
