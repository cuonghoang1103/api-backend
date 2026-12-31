import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The desk needs an estimate of actual room use. Two people each reserve an hour, but one comes alone and the other brings two friends. In this lesson you’ll read a row of numbers as a booking, assemble several rows into a table and check that the computer pairs every feature with the right weight.", "Người trực muốn ước lượng thời gian một nhóm sẽ dùng phòng. Hai người cùng đặt 60 phút nhưng một người đi một mình, người kia đi cùng hai bạn. Bài này giúp bạn đọc một hàng số như một lượt đặt, ghép nhiều hàng thành bảng rồi kiểm xem máy có nhân đúng cột với đúng hệ số hay chưa."],
  noiDung: [
    h("Where does a booking live?", "Một lượt đặt nằm ở đâu?"),
    p("Let’s measure duration in half-hour blocks to keep the numbers small. The first booking has two blocks and one person, the second two blocks and three people. An ordered list like this is a vector. Each position has a meaning that must survive the trip from training to prediction.", "Mình đổi thời lượng sang đơn vị nửa giờ để số nhỏ dễ tính. Lượt đầu có hai khối nửa giờ và một người, lượt sau có hai khối và ba người. Danh sách có thứ tự như vậy gọi là vector, trong đó mỗi vị trí mang một ý nghĩa mà ta phải giữ xuyên suốt lúc học và lúc đoán."),
    p("The data from lesson 0.3 calls the original columns minutes_booked and group_size. We’ll use a tiny invented example to isolate the effect of changing group size. For the original units see " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, hai cột gốc là minutes_booked và group_size. Mình dùng ví dụ nhỏ tự đặt để thấy rõ chuyện gì xảy ra khi chỉ đổi quy mô nhóm. Để xem đơn vị gốc, mở " + duLieu[1]),
    p("Trace both dots down to the horizontal axis. They land on the same tick, so keeping only the requested duration would erase the distinction between the two bookings.", "Trên hình, hãy dò từ hai chấm xuống trục ngang. Cả hai đều nằm trên mốc 2, nên nếu chỉ giữ số phút đặt thì ta sẽ mất thông tin phân biệt hai lượt."),
    hinh({"x": [0, 5], "y": [0, 5], "truc": ["Half hours", "Nửa giờ", "People", "Người"], "ve": [{"mui": [[0, 0], [2, 1]]}, {"mui": [[0, 0], [2, 3]], "mau": "cam"}, {"diem": [[2, 1], [2, 3]], "mau": "la"}]}, "The two arrowheads represent the two bookings.", "Đầu hai mũi tên biểu diễn hai lượt đặt."),
    p("Adding a start hour gives us another dimension, even if the picture becomes harder to draw. What matters is knowing what belongs in the third position, much like knowing what goes in the third drawer of a cabinet. Here the number of dimensions equals the number of features.", "Nếu thêm cột giờ bắt đầu, ta có thêm một chiều dù không còn dễ vẽ trên giấy. Việc quan trọng lúc này là đọc được vị trí thứ ba trong danh sách, giống như biết ngăn thứ ba của tủ đựng thứ gì. Số chiều của vector ở đây chính là số đặc trưng."),
    h("Turning two numbers into a prediction", "Từ hai số tới một dự đoán"),
    p("Suppose a reserved half hour contributes 20 minutes of use and each person contributes another five. The first booking gets 40 plus five, or 45 minutes. The second gets 40 plus 15, or 55. Those contributions per unit are the weights in our provisional model.", "Giả sử mỗi nửa giờ đặt đóng góp 20 phút sử dụng, mỗi người đóng góp thêm 5 phút. Lượt đầu được 40 cộng 5 là 45 phút, lượt sau được 40 cộng 15 là 55 phút. Hai con số 20 và 5 là trọng số, tức mức đóng góp của từng đơn vị đầu vào trong cách tính thử này."),
    p("Compare the two horizontal bars, especially their orange ends. Adding one person while holding duration fixed would extend only the final segment by five minutes.", "Nhìn vào hai đoạn nằm ngang, đặc biệt là phần màu cam ở cuối. Nếu thêm một người mà giữ nguyên thời lượng đặt, chỉ đoạn cuối dài thêm năm phút."),
    hinh({"x": [0, 60], "y": [0, 3], "truc": ["Minutes", "Phút", "Booking", "Lượt"], "ve": [{"doan": [[0, 1], [40, 1]], "mau": "xanh", "day": 10}, {"doan": [[0, 2], [40, 2]], "mau": "xanh", "day": 10}, {"doan": [[40, 1], [45, 1]], "mau": "cam", "day": 10}, {"doan": [[40, 2], [55, 2]], "mau": "cam", "day": 10}]}, "Both bookings share 40 minutes, with five or 15 added.", "Phần chung là 40 phút, phần thêm là 5 hoặc 15 phút."),
    p("Multiplying corresponding entries and adding the products gives a dot product. Read x · w as the dot product of input vector x and weight vector w. The dot tells us to pair entries by position, and the result is a single number we can use as a prediction.", "Phép nhân từng cặp rồi cộng lại gọi là tích vô hướng. Viết x · w, ta đọc là vector đầu vào x nhân vô hướng với vector trọng số w, dấu chấm nhắc ghép theo vị trí. Kết quả là một số duy nhất, nên có thể dùng làm dự đoán cho một lượt."),
    p("Stacking vectors into a rectangle gives a matrix. Add a third booking of three blocks for two people and the table has three rows and two columns, a shape of (3, 2). Multiplying the whole table by the weights repeats the calculation for each row. Booking three gives 60 plus ten, or 70.", "Xếp các vector thành bảng chữ nhật, ta được ma trận. Thêm một lượt đặt ba khối cho hai người, bảng có ba hàng và hai cột, gọi là shape (3, 2). Nhân cả bảng với cùng bộ trọng số nghĩa là làm lại phép tính trên cho từng hàng, lượt thứ ba cho 60 cộng 10 là 70."),
    chay(`import numpy as np
X = np.array([[2, 1], [2, 3], [3, 2]])
w = np.array([20, 5])
print(X.shape, w.shape)
print(X[0] @ w)
print(X @ w)`, `(3, 2) (2,)
45
[45 55 70]`, "python"),
    p("The import brings in NumPy, then we build table X and weight vector w. The first print shows that w has one dimension of length two, enough for every row. The next line selects the first row at position zero. The final @ multiplies the whole table by the vector and returns three predictions.", "Dòng import mở NumPy, hai dòng kế tạo bảng X và dãy w. Lệnh print đầu cho biết w có một chiều dài hai, nên mỗi hàng ghép vừa đủ với hai trọng số. Dòng tiếp lấy hàng đầu ở vị trí 0, còn dòng cuối dùng dấu @ để nhân cả bảng, trả đúng ba dự đoán."),
    loi("Reordering columns can look harmless because the table still has two of them. The first row now reads as one block and two people, yielding a perfectly plausible 30 minutes. Keep the ordered feature names with the model.", "Thấy bảng vẫn có hai cột, ta dễ bỏ qua việc chúng vừa đổi chỗ. Lượt đầu lúc ấy thành một khối và hai người, máy vẫn tính được 30 phút dù ta vừa đổi nghĩa của dữ liệu. Hãy giữ danh sách tên cột cùng mô hình."),
    p("Language models also represent pieces of text with vectors. A dot product between two such vectors depends partly on their lengths. A large score alone therefore gives little assurance that two sentences mean the same thing.", "Mô hình ngôn ngữ cũng biểu diễn từng mảnh văn bản bằng một dãy số. Khi so hai dãy bằng tích vô hướng, kết quả phụ thuộc cả chiều dài của chúng, nên điểm lớn tự nó chưa đủ để kết luận hai câu đồng nghĩa."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Add a booking of four blocks for three people and calculate the prediction by hand. Then change the first column to minutes while preserving the model’s meaning.", "Thêm lượt bốn khối cho ba người và tính tay kết quả. Sau đó đổi đơn vị cột đầu về phút, giữ nguyên ý nghĩa của mô hình."],
    ["Compare all four predictions before and after the conversion. Explain why the second weight can stay as it is.", "So sánh kết quả của cả bốn hàng trước và sau khi đổi. Giải thích vì sao trọng số thứ hai không cần sửa."],
  ],
  giai: [
    p("The new booking gives 80 plus 15, or 95 minutes. Divide the first weight by 30 because one block contains 30 minutes. The group count stays unchanged, and the last line checks agreement allowing for floating point rounding.", "Lượt mới có 80 cộng 15 là 95 phút. Mỗi khối gồm 30 phút nên chia trọng số đầu cho 30, còn số người giữ nguyên. Dòng cuối kiểm hai dãy có gần bằng nhau giữa các phép tính số thực."),
    chay(`import numpy as np
X = np.array([[2, 1], [2, 3], [3, 2], [4, 3]])
minutes = X.copy()
minutes[:, 0] *= 30
a = X @ [20, 5]
b = minutes @ [20 / 30, 5]
print(a, np.allclose(a, b))`, `[45 55 70 95] True`, "python"),
  ],
  tuKiem: [
    [["How many weights does a row of three numbers need?", "Một hàng có ba số cần bao nhiêu trọng số?"], ["We need three weights here. Each input needs a partner before we can add the products.", "Cần ba trọng số cho phép tính này. Mỗi số phải có một trọng số tương ứng trước khi cộng."]],
    [["Does shape identify the group size column?", "Shape cho biết cột nào là số người không?"], ["Shape describes the size of each dimension. Column names and their order need separate records.", "Shape chỉ cho biết kích thước từng chiều. Tên và thứ tự cột phải được ghi riêng."]],
    [["Why do two weights produce three predictions?", "Tại sao có ba dự đoán từ hai trọng số?"], ["The same two weights are reused for every row. Each of the three bookings receives its own prediction.", "Ta dùng lại cùng hai trọng số cho mỗi hàng. Ba hàng tương ứng ba lượt đặt độc lập."]],
    [["How much does adding two people change the estimate?", "Nhóm tăng hai người thì dự đoán đổi bao nhiêu?"], ["The estimate rises by ten minutes if the block count stays fixed. Each extra person contributes five minutes in this example.", "Dự đoán tăng 10 phút nếu giữ nguyên số khối. Mỗi người đóng góp thêm năm phút trong ví dụ này."]],
  ],
  phongVan: [
    [["How do you debug a matrix multiplication?", "Bạn kiểm lỗi nhân ma trận bằng cách nào?"], ["“I’d match the column count to the weight count and work out one row manually. If the shapes agree but the numbers differ, I’d check units and feature order.”", "“Tôi kiểm số cột của bảng có bằng số trọng số rồi tính tay một hàng. Nếu kích thước khớp mà số sai, tôi xem lại đơn vị và thứ tự đặc trưng.”"]],
    [["Does a larger weight always identify a more important feature?", "Trọng số lớn có luôn cho biết cột quan trọng hơn không?"], ["“I’d check units and the range of values first. Switching from half hours to minutes makes a weight thirty times smaller without changing any predictions.”", "“Tôi sẽ xem đơn vị và khoảng biến thiên trước. Đổi nửa giờ thành phút làm trọng số nhỏ đi 30 lần mà dự đoán vẫn giữ nguyên.”"]],
  ],
  tiep: link("machine-learning", "ml-1-2-dao-ham-truc-giac", "1.2 — Quick review: derivatives as \"which way is downhill\"", "1.2 — Ôn nhanh: đạo hàm như \"hướng nào là xuống dốc\""),
  lien: [
    link("math-for-ml", "math-ml-2-3-tich-vo-huong", "2.3 — Dot product, length (norms) and angle", "2.3 — Tích vô hướng, độ dài (chuẩn) và góc"),
    link("math-for-ml", "math-ml-3-2-nhan-ma-tran", "3.2 — Matrix multiplication, and why the shapes must match", "3.2 — Nhân ma trận, và vì sao shape phải khớp"),
  ],
});
