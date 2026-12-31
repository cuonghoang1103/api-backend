import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The desk wants to know how many minutes each group reserved per member. That sounds straightforward until you divide a two-column table by a list of numbers and get perfectly valid output that makes no sense. By the end of this lesson you’ll be able to predict which entries a calculation will pair just by inspecting the shapes.", "Người trực muốn biết mỗi nhóm đã đặt bao nhiêu phút cho từng thành viên. Cách tính có vẻ đơn giản tới khi bạn chia một bảng 2 cột cho một dãy số, chương trình chạy êm và trả về những con số hoàn toàn vô lý. Bài này giúp bạn nhìn kích thước hai mảng để đoán trước phép tính sẽ ghép những ô nào."],
  noiDung: [
    h("One operation for a whole column", "Một phép tính cho cả dãy"),
    p("In the data from lesson 0.1, the first three bookings reserve 90, 180 and 180 minutes for groups of one, five and one. We’re computing a comparison measure by dividing the minutes evenly among members, even though everyone may use the room together. Revisit the table in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, 3 lượt đầu đặt 90, 180 và 180 phút cho các nhóm 1, 5 và một người. Mình đang tính 1 chỉ số để so lịch đặt, tức số phút chia đều theo đầu người, dù cả nhóm có thể cùng sử dụng phòng. Xem lại bảng ở " + duLieu[1]),
    p("For the first booking, one person gets all 90 minutes. Dividing 180 among five people gives 36 for the second booking, and the third stays at 180. Look at the middle bar, then compare it with the other two to see how group size changes the ranking.", "Với lượt đầu, một người nhận cả 90 phút. Lượt thứ 2 chia 180 cho 5 nên mỗi người có 36 phút, còn lượt thứ 3 vẫn là 180. Hãy nhìn cột giữa trong hình, rồi so với hai cột bên cạnh để thấy số người đã làm thay đổi thứ tự ra sao."),
    hinh({"x": [0, 4], "y": [0, 200], "truc": ["Booking", "Lượt", "Minutes/person", "Phút/người"], "ve": [{"cot": [[1, 90], [2, 36], [3, 180]], "be": 0.7, "mau": "xanh"}]}, "Booking two lasts longer than booking one but has fewer minutes per member.", "Lượt hai đặt lâu hơn lượt 1 nhưng có ít phút trên mỗi người hơn."),
    p("A Python loop would fetch one pair, divide it and append the result to a list. NumPy lets us express the division once for two equally long arrays and performs the repeated work inside the library. Expressing the operation over entire arrays is called vectorization.", "Nếu viết vòng lặp Python, ta sẽ lấy từng cặp, chia rồi đặt kết quả vào danh sách. NumPy cho phép viết phép chia một lần trên hai dãy số cùng chiều dài và thực hiện công việc bên trong thư viện. Cách diễn đạt bằng thao tác trên cả mảng gọi là vector hoá."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
minutes = d.minutes_booked.to_numpy()
people = d.group_size.to_numpy()
assert (people > 0).all()
per_person = minutes / people
print(per_person[:3].tolist())
print(per_person.shape, per_person.dtype)
print((minutes[:3] / 60).tolist())`, `[90.0, 36.0, 180.0]
(6000,) float64
[1.5, 3.0, 3.0]`, "python"),
    p("After reading the file, the two to_numpy calls extract columns in the same order. The assertion stops on a group with nobody in it, since division would be meaningless there. The calculation pairs entries by position. The first two prints show all 6,000 results and confirm that the output uses floating point values.", "Sau dòng đọc, hai lệnh to_numpy lấy riêng từng cột theo cùng thứ tự. Dòng kiểm tra dừng lại nếu gặp nhóm không có người, vì phép chia khi ấy không có ý nghĩa. Dòng tính kết quả ghép từng phần tử cùng vị trí, còn hai dòng in cho thấy kết quả có đủ 6.000 số và dùng kiểu số thực."),
    p("The last line converts the first three durations to hours by dividing by a single number, 60. We don’t have to build an array containing three copies of 60 because NumPy can reuse that number at every position. This implicit expansion is called broadcasting.", "Dòng cuối đổi 3 thời lượng đầu từ phút sang giờ bằng cách chia cho số 60. Ta không cần tạo dãy ba số 60 trước, vì NumPy có thể dùng lại cùng một số ở mọi vị trí. Quy tắc mở rộng ngầm ấy gọi là broadcasting."),
    h("When do two shapes fit together?", "Khi nào 2 kích thước ghép được?"),
    p("Suppose we want both reserved and actual minutes per person. The first three bookings used 48, 116 and 135 minutes respectively. For the second booking we need to divide both 180 and 116 by five, yielding 36 reserved minutes and 23.2 minutes used.", "Giả sử người trực muốn báo cáo cả phút đặt lẫn phút thực dùng theo đầu người. 3 lượt đầu có số phút dùng lần lượt là 48, 116 và 135. Với lượt 2, mình cần lấy cả 180 và 116 chia cho 5, để được 36 phút đặt và 23,2 phút dùng."),
    p("Before dividing, look at the middle row of the diagram. The two cells on the left share the divisor on the right. Each row needs a divisor of its own, which tells us how to arrange the group counts.", "Trước khi chia, hãy nhìn hàng giữa của hình. Hai ô bên trái cùng nhận số chia nằm ở bên phải, nên mỗi hàng cần một số chia riêng. Cách bố trí này giúp ta chọn được hình dạng của mảng số người."),
    hinh({"x": [-0.5, 3.5], "y": [-0.5, 2.5], "truc": ["Position", "Vị trí", "Row", "Hàng"], "ve": [{"vung": [[-0.5, 0.5], [3.5, 0.5], [3.5, 1.5], [-0.5, 1.5]], "mau": "cam"}, {"chu": "90", "tai": [0, 0]}, {"chu": "48", "tai": [1, 0]}, {"chu": "1", "tai": [3, 0]}, {"chu": "180", "tai": [0, 1]}, {"chu": "116", "tai": [1, 1]}, {"chu": "5", "tai": [3, 1]}, {"chu": "180", "tai": [0, 2]}, {"chu": "135", "tai": [1, 2]}, {"chu": "1", "tai": [3, 2]}]}, "Columns zero and one hold durations. Column three gives the group size for that row.", "Cột 0 và 1 là hai loại thời lượng, cột 3 là số người cùng lượt."),
    p("The duration array has shape (3, 2). If the group sizes form a three-row table with just one column, their shape is (3, 1). NumPy can reuse that single column for both duration columns and match the three rows directly.", "Mảng thời lượng có shape (3, 2). Nếu số người cũng là bảng 3 hàng nhưng chỉ có một cột, shape của nó là (3, 1). NumPy có thể dùng cột duy nhất ấy cho cả hai cột thời lượng, còn ba hàng thì ghép trực tiếp với nhau."),
    p("The general rule is to compare dimensions from right to left. Two sizes must agree or one must be one. Missing dimensions on the left count as ones. This lets a single pair of values apply to every row of a two-column table.", "Quy tắc chung là so kích thước từ phải sang trái. Hai số phải bằng nhau hoặc 1 trong 2 bằng 1, và nếu thiếu chiều ở bên trái thì coi như chiều ấy dài 1. Nhờ quy tắc này, cùng dãy gồm hai số có thể dùng cho mọi hàng của bảng 2 cột."),
    p("A plain sequence of three group sizes would match three against two on the right and raise an error. A more interesting failure occurs if we test on just two rows. The two-element vector now fits the column dimension, so an unintended calculation can succeed.", "Nếu số người chỉ là dãy ba phần tử, NumPy sẽ so 3 với 2 ở phía phải và báo lỗi. Chuyện đáng ngại hơn xảy ra khi ta chỉ lấy hai hàng để thử. Lúc ấy dãy hai phần tử vừa khớp chiều cột, khiến phép tính sai mục đích vẫn chạy được."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv").iloc[:3]
times = d[["minutes_booked", "minutes_used"]].to_numpy()
size = d.group_size.to_numpy()
print(times.shape, size.shape, size[:, None].shape)
print((times / size[:, None]).round(1))
print((times[:2] / size[:2]).round(1))`, `(3, 2) (3,) (3, 1)
[[ 90.   48. ]
 [ 36.   23.2]
 [180.  135. ]]
[[ 90.    9.6]
 [180.   23.2]]`, "python"),
    p("The read limits us to three bookings with both durations recorded. The next two lines build a duration table and a group size vector. The first print shows how size[:, None] adds a length-one axis at the end while preserving every element on the first axis.", "Dòng đọc giới hạn ở 3 lượt có đủ số phút. Hai dòng sau tạo bảng thời lượng và dãy số người. Dòng in đầu cho thấy cách viết size[:, None] thêm một trục dài 1 ở cuối, giữ nguyên tất cả phần tử trên trục đầu."),
    p("The next line divides by row as intended. The last uses only two rows and omits the new axis. In that result, 48 is divided by five to give 9.6, while the five-person group’s 180 is divided by one. A check of row counts alone would miss the error.", "Dòng tiếp chia theo hàng như mong muốn, còn dòng cuối chỉ dùng hai hàng và bỏ trục mới. Ở kết quả thứ 2, 48 bị chia cho 5 thành 9,6, còn 180 của nhóm 5 người lại được chia cho 1. Nếu chỉ kiểm số hàng, bạn sẽ bỏ qua lỗi này."),
    p("Look again at the cell containing 116 in the second row. Both calculations divide it by 5, giving 23.2. A test using only that cell would make the two expressions look equivalent. The 48 in the first row reveals the mistake because its row and column have different divisors.", "Để kiểm lại, hãy nhìn ô 116 ở hàng thứ hai. Trong cả hai cách, ô ấy đều được chia cho 5 nên cho cùng kết quả 23,2. Nếu chỉ chọn đúng ô đó để thử, mình sẽ tưởng hai cách viết tương đương. Ô 48 ở hàng đầu mới cho thấy số chia đã đi nhầm hướng."),
    p("The expression size[:, None] makes the intended row alignment visible. For a unit conversion that differs by column, I’d keep the two divisors in a flat sequence, as in the exercise at the end. In that case we deliberately want a different divisor for each column.", "Cách viết size[:, None] giúp người đọc thấy ngay số người được giữ theo hàng. Nếu đang muốn đổi đơn vị của từng cột, mình sẽ giữ dãy hai số chia như trong bài tập cuối, vì lúc ấy chính cột mới là thứ cần phân biệt."),
    loi("A successful division on a square table can suggest that NumPy understands which row each value belongs to. It only sees dimensions. Check an off-diagonal cell where the row divisor differs from the column divisor.", "Thấy phép chia chạy được trên bảng vuông, ta dễ tin rằng NumPy tự hiểu mỗi số thuộc một hàng. Thực ra thư viện chỉ biết kích thước, nên hãy kiểm một ô ngoài đường chéo, nơi số chia theo hàng khác số chia theo cột."),
    h("Measuring speed while checking results", "Đo tốc độ mà vẫn so được kết quả"),
    p("Is the faster calculation worth changing the code? With 6,000 bookings, we want to isolate the arithmetic because reading the CSV could dominate the full program. Prepare the inputs first, verify agreement and only then measure.", "Một phép tính nhanh hơn có đáng công đổi mã không? Với 6.000 lượt, mình muốn đo đúng phần tính toán vì đọc CSV có thể chiếm phần lớn thời gian của cả chương trình. Ta chuẩn bị đầu vào trước, kiểm hai cách cho cùng kết quả rồi mới đo."),
    chay(`from timeit import repeat
import numpy as np
import pandas as pd

d = pd.read_csv("bookings.csv")
a, b = d.minutes_booked.to_numpy(), d.group_size.to_numpy()
left, right = a.tolist(), b.tolist()

def loop():
    return [m / n for m, n in zip(left, right)]

def vector():
    return a / b

print(np.allclose(loop(), vector()))
for f in [loop, vector]:
    samples = repeat(f, repeat=5, number=100)
    print(f.__name__, len(samples), min(samples) > 0)`, `True
loop 5 True
vector 5 True`, "python"),
    p("The three imports provide a timer, NumPy and pandas. After reading the table, we keep both array and list versions so conversion costs stay outside the timed section. The loop function pairs values using zip and divides in Python. The vector function returns the array division directly.", "Ba dòng nhập lấy đồng hồ đo, NumPy và pandas. Sau khi đọc bảng, mình giữ cả phiên bản mảng và danh sách để không đưa thời gian chuyển đổi vào phép đo. Hàm loop ghép từng cặp bằng zip rồi chia trong Python, còn vector trả ngay phép chia hai mảng."),
    p("The first print checks numerical agreement. The loop times each function in five batches of 100 calls. We print only the number of measurements and whether the elapsed time was positive so the output stays reproducible. On your own machine, inspect min(samples) to compare seconds per hundred calls.", "Dòng đầu kiểm kết quả gần bằng nhau, còn vòng lặp đo mỗi hàm 5 đợt, mỗi đợt gọi 100 lần. Dòng in chỉ xác nhận đủ 5 lần đo và thời gian dương để đầu ra chạy lại vẫn khớp. Khi chạy trên máy mình, bạn có thể xem trực tiếp min(samples) để so số giây cho 100 lần gọi."),
    p("On one machine, a run of this benchmark took about 23.5 milliseconds for the loop and 0.69 milliseconds for the array operation per batch of 100 calls. These are measurements from one run and timings vary with the machine and its workload. If your starting data is a list and you only need the calculation once, include the cost of array creation in a second benchmark before deciding whether the change pays off.", "Trên một máy, 1 lượt đo như vậy cho khoảng 23,5 mili giây với vòng lặp và 0,69 mili giây với mảng cho mỗi đợt 100 lần gọi. Đây là số đo của một lần thử, thời gian sẽ khác tuỳ máy và tải lúc chạy. Nếu dữ liệu ban đầu là danh sách và chỉ cần xử lý một lần, hãy đo thêm cả bước tạo mảng để biết có lợi hay không."),
    p("When processing many questions for a language model, we may apply a separate factor to each row of a score table. Broadcasting expresses that operation compactly, but a result for every question and document pair can still be enormous. Estimate the output size before running it.", "Khi xử lý nhiều câu hỏi cho mô hình ngôn ngữ, ta cũng có thể dùng một hệ số riêng cho mỗi hàng trong bảng điểm. Broadcasting giúp biểu diễn thao tác ấy gọn, nhưng nếu tạo kết quả cho mọi cặp câu hỏi và tài liệu thì bảng đầu ra vẫn có thể rất lớn. Trước khi chạy, hãy tính số ô của kết quả."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Take the first four bookings and convert both duration columns to hours at once. Then compute hours per person using a single division over the table.", "Lấy 4 lượt đầu, đổi hai cột thời lượng sang giờ cùng lúc. Sau đó tính số giờ trên mỗi người bằng một phép chia cho cả bảng."],
    ["Check actual use for booking two by hand. Then compare row-wise division with division by a vector containing 60 and 30. Explain why both calculations are valid array operations.", "Kiểm riêng ô phút dùng của lượt 2 bằng cách tính tay, rồi so phép chia theo hàng với phép chia cho dãy gồm hai số 60 và 30. Giải thích vì sao hai phép tính đều hợp lệ."],
  ],
  giai: [
    p("Booking two uses 116 minutes for five people, giving about 0.387 hours each. The first calculation converts to hours and divides by row. The second uses two fixed divisors for the columns. Its second column measures half-hour blocks, so the entire result cannot be described as hours.", "Lượt 2 dùng 116 phút cho 5 người nên mỗi người có khoảng 0,387 giờ. Dòng đầu tính giờ trước rồi chia theo hàng, còn dòng thứ hai dùng hai số chia cố định cho hai cột. Kết quả sau có cột thứ hai đo bằng khối 30 phút, vì vậy không thể gọi cả bảng là giờ."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv").iloc[:4]
t = d[["minutes_booked", "minutes_used"]].to_numpy()
n = d.group_size.to_numpy()
print((t / 60 / n[:, None]).round(3))
print((t / [60, 30]).round(3))`, `[[1.5   0.8  ]
 [0.6   0.387]
 [3.    2.25 ]
 [1.5   1.267]]
[[1.5   1.6  ]
 [3.    3.867]
 [3.    4.5  ]
 [1.5   2.533]]`, "python"),
  ],
  tuKiem: [
    [["How does a two-value vector align with a three-by-two table?", "Dãy hai số ghép với bảng 3 hàng 2 cột theo hướng nào?"], ["It aligns with columns because the trailing dimensions agree. Each row reuses the same pair.", "Nó ghép theo cột vì 2 kích thước cuối bằng nhau. Mỗi hàng dùng lại cùng cặp số."]],
    [["Why does adding a length-one axis allow row-wise division?", "Tại sao thêm trục dài 1 lại giúp chia theo hàng?"], ["The last dimension can expand across both columns. The previous dimension matches the row count.", "Chiều cuối dài 1 có thể mở rộng ra hai cột. Chiều trước đó giữ đúng số hàng của bảng."]],
    [["Does broadcasting always create a large copy of the divisor?", "Broadcasting có luôn tạo bản sao lớn của số chia không?"], ["NumPy can reuse values without duplicating the input array. The result still needs storage of its own.", "NumPy có thể dùng lại giá trị mà không nhân bản cả mảng đầu vào. Mảng kết quả vẫn cần chỗ lưu riêng."]],
    [["Why time the same function repeatedly?", "Tại sao đo nhiều lần cùng một hàm?"], ["One run can be affected by other activity on the machine. Several batches reveal that variability.", "Một lần chạy dễ chịu ảnh hưởng của công việc khác trên máy. Nhiều đợt đo giúp nhìn thấy mức dao động ấy."]],
  ],
  phongVan: [
    [["How do you detect a silent broadcasting mistake?", "Bạn tìm lỗi broadcasting âm thầm thế nào?"], ["“I’d write down both shapes and compare from the trailing dimension. Then I’d calculate a cell where the row and column divisors differ.”", "“Tôi viết shape cạnh từng toán hạng rồi so từ chiều cuối. Tôi chọn một ô có số chia theo hàng và theo cột khác nhau để tính tay.”"]],
    [["When would you keep a Python loop?", "Khi nào bạn vẫn dùng vòng lặp Python?"], ["“I’d keep a loop when cases need different logic or depend on earlier results. For independent divisions across thousands of bookings, I’d try vectorization and benchmark representative data.”", "“Tôi giữ vòng lặp nếu mỗi lượt cần xử lý khác nhau hoặc phụ thuộc kết quả trước. Với phép chia độc lập trên hàng nghìn lượt, tôi sẽ thử vector hoá và đo trên dữ liệu thật.”"]],
  ],
  tiep: link("machine-learning", "ml-3-3-aggregation", "3.3 — Aggregations: mean, sum, axis", "3.3 — Tổng hợp: mean, sum, và trục (axis)"),
  lien: [
    link("math-for-ml", "math-ml-3-1-ma-tran-la-gi", "3.1 — Matrices as data tables and as transformations", "3.1 — Ma trận như bảng dữ liệu và như phép biến đổi"),
  ],
});
