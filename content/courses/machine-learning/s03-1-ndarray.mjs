import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A colleague sends you 6,000 predictions, one for each booking. When you compare them with the desk log, the third prediction seems to belong to the fourth person. Following a single row from a pandas table into a NumPy array will help us catch that kind of mismatch before the data reaches a model.", "Một đồng đội gửi cho bạn bảng dự đoán gồm 6.000 số, bảo rằng mỗi số ứng với 1 lượt đặt. Khi đối chiếu với lịch trực, bạn nhận ra số thứ ba có vẻ thuộc về người thứ 4. Lần theo đường đi của một hàng từ bảng pandas sang mảng NumPy sẽ giúp mình tìm được chỗ lệch trước khi đưa dữ liệu vào mô hình."],
  noiDung: [
    h("Choose what the model can see", "Chọn những gì máy cần nhìn thấy"),
    p("Open the data from lesson 0.1 and look at the first three rows of bookings.csv. We want to estimate room usage using two facts available at confirmation, so we’ll start with minutes_booked and group_size. If the file is missing, regenerate it in " + duLieu[0], "Mở bộ dữ liệu ở bài 0.1 và nhìn ba dòng đầu của bookings.csv. Mình muốn ước tính số phút sẽ dùng phòng từ 2 thông tin có ngay lúc đặt, nên chỉ lấy minutes_booked và group_size. Nếu chưa có tệp, bạn có thể tạo lại ở " + duLieu[1]),
    p("The first booking reserves 90 minutes for one person. The second reserves 180 minutes for five people and the third also reserves 180 minutes, this time for one person. Imagine placing those three slips in order in a tray with two spaces on each slip.", "Lượt đầu đặt 90 phút cho một người. Lượt thứ 2 đặt 180 phút cho 5 người, còn lượt thứ 3 cũng đặt 180 phút nhưng chỉ có một người. Hãy tưởng tượng xếp ba phiếu ấy theo thứ tự vào một khay, mỗi phiếu có hai ô để ghi số."),
    p("The horizontal axis measures minutes and the vertical one counts people. Find the two points on the same vertical line, then find the pair sharing a horizontal line. Each alignment answers a different question about which bookings resemble each other.", "Trên hình, trục ngang ghi số phút còn trục đứng ghi số người. Hãy tìm 2 chấm nằm thẳng hàng dọc, rồi tìm 2 chấm nằm ngang hàng. Hai cách nhìn ấy tương ứng với hai câu hỏi khác nhau về sự giống nhau giữa các lượt đặt."),
    hinh({"x": [0, 210], "y": [0, 6], "truc": ["Minutes", "Phút", "People", "Người"], "ve": [{"diem": [[90, 1], [180, 5], [180, 1]], "mau": "xanh"}, {"chu": "1", "tai": [90, 2]}, {"chu": "2", "tai": [180, 5.6]}, {"chu": "3", "tai": [180, 2]}]}, "The labels are booking IDs and the positions show the two predictors.", "Nhãn là mã lượt đặt trong bảng, còn vị trí là hai thông tin dùng để dự đoán."),
    p("Bookings two and three agree on duration. One and three agree on party size. A human reader could still interpret a reordered table by looking at the headings. A model receiving two bare numbers would interpret 180 as a headcount if the columns were reversed. Keep the feature list with the array throughout processing.", "Lượt 2 và 3 giống nhau về thời lượng, còn lượt 1 và 3 giống nhau về số người. Nếu đổi thứ tự cột khi chuyển sang NumPy, người đọc bảng vẫn có thể nhìn tiêu đề để hiểu, nhưng mô hình nhận hai con số sẽ hiểu 180 là số người. Vì thế danh sách cột cần đi cùng mảng suốt quá trình xử lý."),
    h("An array has a shape and a type", "Một khay số có kích thước và kiểu"),
    p("NumPy calls this container an ndarray, short for an n-dimensional array. A one-dimensional array resembles a row of slots. A two-dimensional array has rows and columns. Each dimension is an axis, and shape tells you how many positions each axis holds, in order.", "NumPy gọi khay số này là ndarray, viết tắt cho mảng nhiều chiều. Mảng một chiều giống một dãy ô liên tiếp, còn mảng hai chiều có hàng và cột. Mỗi chiều là một trục, và shape cho biết lần lượt mỗi trục có bao nhiêu vị trí."),
    p("Three slips with two entries each give us three rows, two columns and six numbers in total. The shape is (3, 2) and the number of dimensions, called ndim, is two. Flattening the six values into one sequence would preserve the count but lose the boundary between bookings.", "Với ba phiếu và hai ô mỗi phiếu, ta có ba hàng, hai cột và tất cả 6 số. Shape là (3, 2), còn số chiều, gọi là ndim, bằng 2. Nếu gom cả 6 số vào một dãy, số phần tử vẫn vậy nhưng máy sẽ mất ranh giới giữa các lượt đặt."),
    p("Another property is dtype, the data type shared by entries in the array. For example, int64 stores integers in 64 bits and float64 uses 64 bits for approximate real numbers. For whole minutes and people we’ll explicitly choose int64 so the representation is easy to inspect.", "Một đặc điểm nữa là dtype, kiểu dữ liệu mà mỗi ô của mảng dùng chung. Chẳng hạn int64 giữ số nguyên trong 64 bit, còn float64 dùng 64 bit để biểu diễn số thực gần đúng. Với số phút nguyên và số người, mình chọn int64 để thấy rõ cách máy lưu từng ô."),
    chay(`import numpy as np
import pandas as pd

d = pd.read_csv("bookings.csv")
cols = ["minutes_booked", "group_size"]
X = d[cols].to_numpy(dtype=np.int64)
first = np.array([[90, 1], [180, 5], [180, 1]], dtype=np.int64)
print(X.shape, X.ndim, X.dtype)
print(first.shape, first.size, first.nbytes)
print(np.array_equal(X[:3], first))`, `(6000, 2) 2 int64
(3, 2) 6 48
True`, "python"),
    p("The imports bring in array and table operations. After reading the file we record the column order in cols, select those columns and convert them with to_numpy. The first array recreates our three slips by hand with nested lists, one inner list per row.", "Hai dòng import lấy công cụ làm việc với mảng và bảng. Sau khi đọc tệp, mình ghi thứ tự cột vào cols rồi lấy đúng hai cột ấy, chuyển sang mảng bằng to_numpy. Dòng tạo first dùng danh sách lồng nhau để viết lại ba phiếu bằng tay, mỗi danh sách con là một hàng."),
    p("The first print checks the full array. The next checks element count and the number of bytes occupied by the small array’s values. Six entries at eight bytes each give 48 bytes. The final comparison checks both shape and every value, so even a mistaken column selection can surface here.", "Dòng in đầu kiểm cả bảng, dòng kế kiểm số ô và số byte của phần dữ liệu trong mảng nhỏ. 6 ô, mỗi ô 8 byte, cho 48 byte. Dòng cuối hỏi hai mảng có cùng kích thước và cùng giá trị ở mọi vị trí hay không, giúp mình bắt được cả trường hợp đọc nhầm cột."),
    h("Positions start at zero", "Vị trí bắt đầu từ số 0"),
    p("Booking IDs start at one, while array positions start at zero. The second row therefore lives at position 1. Find the intersection of row position 1 and column position 0 below, then follow the orange band across the row.", "Trong bảng này, mã lượt đặt bắt đầu từ 1, còn vị trí trong mảng bắt đầu từ 0. Khi nói hàng thứ hai, mình cần dùng vị trí 1. Trên hình dưới đây, hãy tìm ô giao giữa hàng ở vị trí 1 và cột ở vị trí 0, rồi nhìn cả hàng ngang màu cam."),
    hinh({"x": [-0.5, 1.5], "y": [-0.5, 2.5], "truc": ["Column", "Cột", "Row", "Hàng"], "ve": [{"vung": [[-0.5, 0.5], [1.5, 0.5], [1.5, 1.5], [-0.5, 1.5]], "mau": "cam"}, {"chu": "90", "tai": [0, 0]}, {"chu": "1", "tai": [1, 0]}, {"chu": "180", "tai": [0, 1]}, {"chu": "5", "tai": [1, 1]}, {"chu": "180", "tai": [0, 2]}, {"chu": "1", "tai": [1, 2]}]}, "Row zero sits at the bottom because the vertical axis increases upward. Each cell shows its value.", "Hàng 0 nằm dưới cùng theo chiều tăng của trục đứng. Mỗi ô ghi giá trị tại vị trí đó."),
    p("That cell contains 180. The full row says 180 minutes for five people. Asking for one position is indexing, while taking a consecutive stretch is slicing. A slice includes its starting position and excludes its stop, so going from 1 up to 3 selects exactly two rows.", "Ô ấy ghi 180, còn cả hàng cho biết 180 phút và 5 người. Cách gọi một vị trí cụ thể là indexing, còn cách lấy một đoạn liên tiếp gọi là slicing. Khi lấy đoạn, vị trí đầu được tính và vị trí cuối bị loại, nên từ 1 tới trước 3 sẽ lấy đúng hai hàng."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
X = d[["minutes_booked", "group_size"]].to_numpy()
print(X[1, 0], X[1].tolist())
print(X[1:3, :].tolist())
print(X[:3, 0].shape, X[:3, 0:1].shape)
print(X[:3, 0].tolist(), X[:3, 0:1].tolist())`, `180 [180, 5]
[[180, 5], [180, 1]]
(3,) (3, 1)
[90, 180, 180] [[90], [180], [180]]`, "python"),
    p("After the import we reconstruct the array from the source table. In the first print the index before the comma selects a row and the one after it selects a column. A single index gives the whole row. The next line uses a bare colon to select every column and tolist to expose the nested structure.", "Hai dòng đầu sau import dựng lại mảng từ bảng gốc. Trong dòng in thứ nhất, chỉ số trước dấu phẩy chọn hàng, chỉ số sau chọn cột, còn khi chỉ ghi 1 chỉ số thì NumPy trả cả hàng. Dòng tiếp dùng dấu hai chấm đứng một mình để lấy mọi cột và tolist để nhìn các ngoặc lồng nhau."),
    p("The last two lines select the same three values in different ways. Choosing column zero as an integer removes that axis. Slicing from zero up to one retains the axis with length one. That is the difference between a list of three numbers and a three-row table with one cell per row.", "Hai dòng cuối cùng lấy ba giá trị giống nhau theo hai cách. Chọn cột bằng số 0 làm trục cột biến mất, còn lát cắt từ 0 tới trước 1 giữ lại trục ấy với độ dài 1. Đây là khác biệt giữa một danh sách ba số và một bảng 3 hàng, mỗi hàng có một ô."),
    p("If I sent those three numbers to a colleague, I’d ask whether they wanted predictions for three people or for one person described by three features. The same sequence could be read either way. A table with three rows makes it clear that we are dealing with separate bookings.", "Nếu gửi ba số ấy cho đồng đội, mình sẽ hỏi họ muốn dự đoán cho ba người hay cho một người có ba đặc trưng. Cùng một dãy số có thể được hiểu theo cả hai cách, nhưng chỉ bảng có ba hàng mới nói rõ rằng ta đang xét 3 lượt đặt riêng."),
    p("A model predicting from one feature usually needs a two-dimensional table so it can identify three separate examples. The observed outcomes often need just one dimension because there is one answer per booking. Both containers hold three values but their roles call for different shapes.", "Khi gọi mô hình dự đoán từ một đặc trưng, mình thường cần bảng 2 chiều để mô hình biết đây là 3 lượt riêng biệt. Ngược lại, dãy kết quả thật thường chỉ cần một chiều vì mỗi lượt có đúng một đáp án. Cùng có ba số nhưng 2 vai trò ấy dẫn tới 2 shape khác nhau."),
    h("When editing a slice changes the table", "Khi sửa một ô lại đổi cả bảng"),
    p("A basic NumPy slice usually gives a view into existing storage. Imagine a sheet of paper with a window cut out over three slips. Writing through the window still changes the slips underneath. To experiment with a different value while preserving the source, make a copy first.", "Lát cắt cơ bản của NumPy thường là một cách nhìn vào vùng dữ liệu cũ, gọi là view. Nếu người trực đưa bạn một tờ giấy có khoét cửa sổ để nhìn ba phiếu, viết qua cửa sổ vẫn làm đổi phiếu bên dưới. Muốn thử thay giá trị mà giữ nguyên dữ liệu gốc, hãy tạo bản sao trước."),
    chay(`import numpy as np
a = np.array([[90, 1], [180, 5], [180, 1]])
window = a[:2]
safe = a[:2].copy()
window[0, 1] = 2
safe[1, 1] = 9
print(a.tolist())
print(safe.tolist())`, `[[90, 2], [180, 5], [180, 1]]
[[90, 1], [180, 9]]`, "python"),
    p("The window line takes the first two rows. The safe line makes an independent copy of them. Two assignments change different group sizes, and the prints show that only the edit through window reached the original. We use a tiny array here to avoid changing data under analysis.", "Dòng tạo window lấy hai hàng đầu, còn safe lấy hai hàng ấy vào vùng riêng. Hai phép gán thay số người ở hai vị trí khác nhau, rồi hai dòng in cho thấy bảng gốc chỉ nhận thay đổi qua window. Ví dụ này dùng bảng nhỏ để tránh sửa nhầm dữ liệu đang phân tích."),
    loi("It’s easy to assume a slice is a copy and use it to test a default group size. If the slice shares memory, the next experiment trains on altered values without the author realizing it.", "Dễ nghĩ rằng cứ cắt ra là đã có bản sao, rồi dùng lát cắt để thử thay số người bằng giá trị mặc định. Nếu lát cắt dùng chung bộ nhớ, lần chạy tiếp theo sẽ học trên dữ liệu đã bị sửa mà người viết không hay biết."),
    p("In a language model application, each row might represent a sentence and each column one component of its numerical representation. The same question arises as in LabFlow. If we reorder rows for faster processing, how do we return each result to the original question?", "Trong ứng dụng dùng mô hình ngôn ngữ, một bảng có thể chứa mỗi hàng là một câu, mỗi cột là một thành phần trong dãy số biểu diễn câu ấy. Câu hỏi vẫn giống như ở LabFlow. Nếu đổi thứ tự hàng để xử lý nhanh hơn, làm sao đưa kết quả về đúng câu hỏi ban đầu?"),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Take the first six bookings and extract the two features into a table. Make a separate target vector from minutes_used and identify the position of the absence without looking at booking IDs first.", "Lấy 6 lượt đầu và tách hai cột đặc trưng thành một bảng. Lấy riêng cột minutes_used làm dãy đáp án, rồi xác định vị trí của lượt vắng mà không nhìn mã lượt trước."],
    ["Use the same condition array to exclude that booking from both arrays. Print the new shapes, last three targets and corresponding IDs to check alignment.", "Loại lượt ấy khỏi cả hai mảng bằng cùng một dãy điều kiện. In kích thước mới, ba đáp án cuối và mã lượt tương ứng để kiểm xem có chỗ nào bị lệch không."],
  ],
  giai: [
    p("The target vector contains a missing value at position four because booking five was missed. isnan marks entries without a numerical value and the tilde reverses those flags to keep the rows with targets. Applying the same condition to IDs, features and targets preserves alignment as the table shrinks.", "Mảng đáp án chứa một ô thiếu ở vị trí 4 vì lượt thứ 5 vắng mặt. Hàm isnan đánh dấu ô không có số, dấu ngã đảo dấu đúng sai để giữ các dòng có đáp án. Dùng cùng điều kiện cho cả mã lượt, đặc trưng và đáp án giúp giữ đúng từng cặp khi bảng ngắn đi."),
    chay(`import numpy as np
import pandas as pd
d = pd.read_csv("bookings.csv").iloc[:6]
X = d[["minutes_booked", "group_size"]].to_numpy()
y = d.minutes_used.to_numpy()
keep = ~np.isnan(y)
print(np.flatnonzero(~keep).tolist())
print(X[keep].shape, y[keep].shape)
print(d.booking_id.to_numpy()[keep][-3:].tolist(), y[keep][-3:].tolist())`, `[4]
(5, 2) (5,)
[3, 4, 6] [135.0, 76.0, 79.0]`, "python"),
  ],
  tuKiem: [
    [["How many values does an array of shape (6, 2) contain?", "Mảng có shape (6, 2) chứa bao nhiêu số?"], ["There are 12 values because each row holds two. The array still has only two dimensions.", "Có 12 số vì mỗi hàng có hai ô. Mảng vẫn chỉ có hai chiều dù số ô nhiều hơn."]],
    [["Does position two always mean booking ID three?", "Vị trí 2 có luôn là mã lượt 3 không?"], ["That holds only in the original order here. Filtering or sorting can change positions while keeping the IDs intact.", "Chỉ đúng khi các lượt đầu còn nguyên thứ tự như bảng gốc. Lọc hoặc sắp xếp có thể đổi vị trí mà mã vẫn giữ nguyên."]],
    [["Why might the target require floating point storage?", "Vì sao cột đáp án có thể cần số thực?"], ["Some bookings lack a duration, so the array can use the special value NaN to represent missing data. Ordinary integer types cannot store NaN.", "Một số lượt thiếu số phút, nên mảng có thể dùng giá trị đặc biệt NaN để biểu diễn ô thiếu. Kiểu số nguyên thông thường không chứa được NaN."]],
    [["Why take a single column with a slice?", "Lấy cột bằng lát cắt một ô có lợi gì?"], ["The slice preserves a column axis of length one. That keeps the input compatible with models expecting two dimensions.", "Lát cắt giữ chiều cột với độ dài 1. Nhờ vậy, mô hình yêu cầu đầu vào hai chiều vẫn nhận được bảng có một cột."]],
  ],
  phongVan: [
    [["What do you check when a colleague hands you an array?", "Bạn kiểm điều gì khi nhận một mảng từ đồng đội?"], ["“I’d ask what each axis means and how the columns are ordered. Then I’d match several rows to their original IDs because a correct shape can hide a column swap.”", "“Tôi hỏi mỗi trục nghĩa là gì và thứ tự cột ra sao. Sau đó tôi đối chiếu một vài hàng với mã gốc, vì shape đúng vẫn có thể che một lần đảo cột.”"]],
    [["Why is filtering missing targets alone insufficient?", "Vì sao chỉ lọc đáp án thiếu là chưa đủ?"], ["“I need to remove the corresponding input rows too. Dropping one target in the middle while keeping all features shifts later outcomes onto the wrong bookings.”", "“Tôi phải lọc cùng các hàng trong bảng đầu vào. Nếu bỏ một đáp án ở giữa mà giữ nguyên đặc trưng, những lượt sau sẽ bị ghép với kết quả của người khác.”"]],
  ],
  tiep: link("machine-learning", "ml-3-2-broadcasting", "3.2 — Broadcasting and vectorized operations", "3.2 — Broadcasting và phép toán vector hoá"),
  lien: [
    link("math-for-ml", "math-ml-3-1-ma-tran-la-gi", "3.1 — Matrices as data tables and as transformations", "3.1 — Ma trận như bảng dữ liệu và như phép biến đổi"),
  ],
});
