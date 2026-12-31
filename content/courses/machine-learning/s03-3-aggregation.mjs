import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A desk report claims that the first booking lasted 138 minutes. The original slip says 90 minutes reserved and 48 used. Apparently someone added the two values on the same row, and the program never complained. This lesson helps you choose the right aggregation axis and verify what the result measures before reporting it.", "Một báo cáo gửi tới người trực ghi rằng lượt đặt đầu tiên có 138 phút. Phiếu gốc chỉ đặt 90 phút và dùng 48 phút, nên người viết báo cáo có lẽ đã cộng hai con số trên cùng một hàng. Chương trình không hề báo lỗi. Bài này giúp bạn chọn đúng trục để tổng hợp và kiểm lại đơn vị của kết quả trước khi báo cáo."],
  noiDung: [
    h("Two questions about one table", "Hai câu hỏi trên cùng một bảng"),
    p("The data from lesson 0.1 contains two duration columns per booking. We’ll use the first three bookings because all three were attended. Put reserved minutes on the left and actual use on the right. To check the original records, open " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, mỗi lượt có hai cột thời lượng. Mình lấy 3 lượt đầu vì cả ba đều có người tới, rồi đặt số phút đã đặt ở bên trái và số phút đã dùng ở bên phải. Nếu muốn kiểm trên phiếu gốc, mở " + duLieu[1]),
    p("The three bookings reserve 90, 180 and 180 minutes. Actual use is 48, 116 and 135 minutes. The desk asks for total reserved minutes and total actual use. Follow each column downward along the arrows to the two result cells.", "3 lượt đặt lần lượt là 90, 180 và 180 phút, còn thời gian dùng là 48, 116 và 135 phút. Người trực hỏi tổng số phút đã đặt và tổng số phút thực dùng. Hãy nhìn xuống từng cột trong hình, lần theo hai mũi tên tới hai ô kết quả ở dưới."),
    hinh({"x": [-1, 2], "y": [-1, 4], "truc": ["Column", "Cột", "", ""], "ve": [{"mui": [[0, 0.8], [0, 0.25]]}, {"mui": [[1, 0.8], [1, 0.25]]}, {"chu": "90", "tai": [0, 3]}, {"chu": "48", "tai": [1, 3]}, {"chu": "180", "tai": [0, 2]}, {"chu": "116", "tai": [1, 2]}, {"chu": "180", "tai": [0, 1.2]}, {"chu": "135", "tai": [1, 1.2]}, {"chu": "450", "tai": [0, 0], "mau": "cam"}, {"chu": "299", "tai": [1, 0], "mau": "cam"}]}, "Column zero totals 450 reserved minutes and column one totals 299 used minutes.", "Cột 0 cộng thành 450 phút đặt, cột 1 cộng thành 299 phút dùng."),
    p("Three bookings have become two numbers, one for each column. Reducing many values to a single value is called aggregation. In NumPy, axis names the dimension being reduced. To get one result per column we therefore reduce the row dimension.", "3 lượt đã biến thành hai con số, mỗi con số đại diện cho một cột. Việc rút nhiều giá trị thành một giá trị như vậy gọi là tổng hợp. Trong NumPy, axis là trục bị rút gọn, nên khi muốn kết quả theo từng cột, ta phải rút gọn trục hàng."),
    p("Cover the three rows in the figure with your hand, leaving just the two totals visible. You can still tell how many minutes each column adds up to, but you can no longer recover any individual booking. That’s how I remember axis=0. NumPy works down the three rows and removes the row dimension, turning a table of shape (3, 2) into a vector of shape (2,).", "Hãy lấy ngón tay che ba hàng trên hình, chỉ để lộ hai số ở cuối. Bạn còn biết mỗi cột cộng được bao nhiêu, nhưng không thể tìm lại thời lượng của từng lượt. Đó là cách mình nhớ axis=0. Máy đi dọc ba hàng để cộng, rồi bỏ chiều hàng khỏi kết quả, nên bảng (3, 2) chỉ còn dãy (2,)."),
    p("To ask how many minutes each group left unused, we need to subtract actual use from reserved time on each row. To understand reduction over axis one, first look at the row sums below and consider why the arithmetic is correct but the result fails to answer the original question.", "Nếu hỏi mỗi nhóm để trống bao nhiêu phút, ta cần lấy số đặt trừ số dùng trên từng hàng. Muốn hiểu việc rút gọn trục 1, trước hết hãy nhìn hình của phép cộng theo hàng và xem tại sao kết quả tuy đúng về số học vẫn vô nghĩa với câu hỏi ban đầu."),
    hinh({"x": [-1, 4], "y": [0, 4], "truc": ["Column", "Cột", "Booking", "Lượt"], "ve": [{"chu": "90", "tai": [0, 1]}, {"chu": "48", "tai": [1, 1]}, {"chu": "180", "tai": [0, 2]}, {"chu": "116", "tai": [1, 2]}, {"chu": "180", "tai": [0, 3]}, {"chu": "135", "tai": [1, 3]}, {"mui": [[1.4, 1], [2.5, 1]]}, {"mui": [[1.4, 2], [2.5, 2]]}, {"mui": [[1.4, 3], [2.5, 3]]}, {"chu": "138", "tai": [3, 1], "mau": "cam"}, {"chu": "296", "tai": [3, 2], "mau": "cam"}, {"chu": "315", "tai": [3, 3], "mau": "cam"}]}, "Reducing the column axis leaves one sum per booking.", "Khi rút gọn trục cột, mỗi lượt để lại một tổng riêng."),
    p("There’s the 138 from our opening report. Both columns measure minutes, but they describe overlapping aspects of the same session. Adding them counts the used interval again. A row sum would make sense if the columns measured separate intervals such as setup and cleanup.", "Con số 138 xuất hiện trở lại ở hàng đầu. Cùng đơn vị phút nhưng hai cột mô tả 2 khía cạnh của cùng một buổi, nên cộng chúng sẽ đếm lại phần thời gian đã dùng. Phép cộng theo hàng có ý nghĩa khi hai cột là hai khoảng thời gian riêng, chẳng hạn thời gian chuẩn bị và thời gian dọn phòng."),
    h("Reading sum and mean through their output shapes", "Đọc sum và mean bằng hình dạng đầu ra"),
    p("The three bookings reserve 450 minutes in total, averaging 150. Actual use totals 299 minutes, giving an average of about 99.67. The sum operation adds values, while mean divides that total by the number of entries involved.", "Tổng số phút đặt là 450 cho 3 lượt, nên mỗi lượt đặt trung bình 150 phút. Tổng phút dùng là 299, chia 3 được gần 99,67 phút. Hàm sum cộng các giá trị, còn mean chia tổng cho số phần tử tham gia phép tính."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
t = d[["minutes_booked", "minutes_used"]].to_numpy()[:3]
print(t.shape)
print(t.sum(axis=0), t.mean(axis=0).round(2))
print(t.sum(axis=1), t.mean(axis=1).round(2))
print(t.sum(), round(float(t.mean()), 2))
print((t[:, 0] - t[:, 1]).tolist())`, `(3, 2)
[450. 299.] [150.    99.67]
[138. 296. 315.] [ 69.  148.  157.5]
749.0 124.83
[42.0, 64.0, 45.0]`, "python"),
    p("We import pandas to read the file. The line defining t converts the two selected columns to an array and takes three rows. The shape confirms three rows and two columns. The next two lines try each axis in turn and round the means for comparison.", "Dòng import lấy pandas để đọc tệp, rồi dòng tạo t chuyển đúng hai cột thành mảng và cắt ba hàng. Lệnh in shape xác nhận bảng có ba hàng và hai cột. Hai dòng kế thử lần lượt hai trục, với phần trung bình được làm tròn để dễ đối chiếu."),
    p("Omitting axis tells NumPy to work across all six cells, producing a single total of 749 and one overall mean. The last line subtracts the entire usage column from the reservation column, giving gaps of 42, 64 and 45 minutes. That answers the question about unused time per group.", "Khi bỏ axis, NumPy tính trên cả 6 ô, vì thế ta nhận một tổng 749 và 1 trung bình duy nhất. Dòng cuối lấy toàn bộ cột đặt trừ toàn bộ cột dùng để thu được ba khoảng trống 42, 64 và 45 phút. Đây mới là câu trả lời cho câu hỏi từng nhóm để lại bao nhiêu phút."),
    p("A quick cross-check is to subtract the totals. Taking 299 from 450 leaves 151. Adding the three gaps of 42, 64 and 45 also gives 151. If these numbers disagree, check whether both columns came from the same three rows. Sorting a column independently could still preserve the totals, however, so this check belongs alongside a comparison of individual booking IDs.", "Một phép kiểm nhanh là tính hiệu của hai tổng, 450 trừ 299 được 151. Cộng ba khoảng trống 42, 64 và 45 cũng được 151. Nếu hai kết quả khác nhau, mình sẽ xem lại các dòng được chọn ở từng phép tính. Dù số khớp, ta vẫn cần đối chiếu từng mã lượt vì sắp xếp riêng một cột có thể giữ nguyên tổng mà làm sai từng cặp."),
    p("If we want to subtract the average from each row, keepdims lets us retain the row dimension with length one. The mean then has the shape of a one-row, two-column table. NumPy can reuse that row for every booking using the broadcasting rule from the previous lesson.", "Nếu định lấy trung bình rồi trừ nó khỏi từng hàng, ta có thể giữ chiều hàng với độ dài 1 bằng tuỳ chọn keepdims. Khi đó kết quả trung bình vẫn là bảng 1 hàng 2 cột. NumPy có thể dùng lại hàng này cho mỗi lượt theo quy tắc broadcasting ở bài trước."),
    chay(`import pandas as pd
t = pd.read_csv("bookings.csv")[["minutes_booked", "minutes_used"]].to_numpy()[:3]
avg = t.mean(axis=0, keepdims=True)
centered = t - avg
print(avg.shape, centered.shape)
print(centered.round(2))
print(centered.mean(axis=0).round(8).tolist())`, `(1, 2) (3, 2)
[[-60.   -51.67]
 [ 30.    16.33]
 [ 30.    35.33]]
[0.0, -0.0]`, "python"),
    p("The avg line retains the reduced dimension. The centered array records how far each value lies from its column average. The first prints show that the result retains the original dimensions. The last checks that the deviations average close to zero because the positive and negative contributions balance.", "Dòng avg giữ lại chiều vừa tổng hợp, rồi centered ghi mức lệch của từng ô so với trung bình cột. Hai dòng in đầu cho thấy bảng kết quả giữ nguyên kích thước ban đầu. Dòng cuối kiểm lại trung bình của các mức lệch, vốn phải gần bằng 0 vì phần dương và âm bù nhau."),
    h("Select bookings that were actually attended", "Chọn những lượt thật sự có người dùng"),
    p("In the full table, minutes_used is missing for people who never arrived. We want average use among attended sessions, so we need to know precisely which rows enter the calculation. A sequence of true and false flags marking the rows to keep is called a mask.", "Với cả bảng, một số lượt thiếu minutes_used vì người đặt vắng mặt. Mình muốn tính thời gian dùng trung bình của buổi có người đến, nên phải biết chính xác những dòng nào tham gia phép chia. Một dãy giá trị đúng sai đánh dấu các dòng cần giữ gọi là mặt nạ."),
    p("Among the first six bookings, the fifth was missed. Marking the remaining five as true and using those flags to select entries is boolean indexing. It lets us calculate reserved and used durations for exactly the same set of bookings.", "Trong 6 lượt đầu, lượt thứ 5 vắng. Nếu đặt cờ đúng cho 5 lượt còn lại rồi dùng dãy cờ ấy để lấy dữ liệu, ta đang dùng boolean indexing, tức chọn bằng điều kiện đúng sai. Cách làm này cho phép dùng cùng một nhóm lượt để tính cả thời gian đặt và thời gian dùng."),
    chay(`import numpy as np
import pandas as pd
d = pd.read_csv("bookings.csv")
t = d[["minutes_booked", "minutes_used"]].to_numpy()
arrived = d.no_show.to_numpy() == 0
print(arrived[:6].tolist(), arrived.sum())
print(np.isnan(t.mean(axis=0)).tolist())
print(t[arrived].mean(axis=0).round(2))
print(np.nanmean(t, axis=0).round(2))`, `[True, True, True, True, False, True] 4876
[False, True]
[113.74  80.25]
[114.05  80.25]`, "python"),
    p("The imports provide the libraries and the next two lines build the duration table. The arrived expression compares each label with zero, and the print counts true flags. The isnan check shows that an ordinary mean encounters missing values in the usage column and returns NaN there.", "Hai dòng đầu lấy thư viện, hai dòng sau dựng bảng thời lượng. Dòng arrived so từng nhãn với 0 để đánh dấu người tới, rồi lệnh in đếm số dấu đúng. Dòng kiểm isnan cho thấy phép lấy trung bình thông thường gặp một giá trị thiếu ở cột dùng và trả về NaN cho cột ấy."),
    p("The last two lines answer different questions. Filtering first uses the same 4,876 attended bookings for both columns. nanmean skips missing cells separately in each column, so reserved time uses 6,000 bookings while actual use uses only 4,876.", "Hai dòng cuối trả lời hai câu hỏi khác nhau. Lọc trước rồi tính sẽ dùng 4.876 lượt có người tới cho cả hai cột. Hàm nanmean bỏ ô thiếu trong từng cột riêng, nên thời gian đặt được tính trên 6.000 lượt còn thời gian dùng chỉ tính trên 4.876 lượt."),
    p("Check the reservation column first. Across the full table a booking averages 114.05 minutes. Among arrivals it averages 113.74. Actual use stays at 80.25 because both calculations leave out the same missing durations. If the desk asks how much time went unused in an attended session, I would subtract 80.25 from 113.74. Using the larger reservation average would quietly bring absent customers back into just one side of that comparison.", "Cứ lấy cột đặt để kiểm. Tính trên cả bảng thì mỗi lượt đặt trung bình 114,05 phút, còn chỉ tính người đến thì còn 113,74. Cột dùng vẫn là 80,25 vì các ô bị bỏ qua ở cả hai cách đều thuộc về người vắng. Nếu người trực hỏi buổi có người dùng còn dư bao nhiêu, mình sẽ lấy 113,74 trừ 80,25."),
    p("For a hand check, I’d take a small group of slips and mark which rows contribute to each average. That makes a denominator mismatch visible before we have to trace the entire table.", "Nếu muốn kiểm bằng tay, mình sẽ lấy một nhóm nhỏ rồi đánh dấu ngay trên phiếu xem dòng nào được tính. Cách này giúp phát hiện nhầm mẫu số trước khi phải dò cả bảng."),
    loi("Two averages invite subtraction to report typical unused time. With different denominators, that difference no longer represents the average of individual gaps. Check which rows contributed before subtracting.", "Thấy hai cột đều có số trung bình, ta dễ trừ chúng để báo cáo thời gian dư của một buổi. Nếu mẫu số khác nhau, chênh lệch ấy không còn là trung bình của các khoảng trống từng lượt. Hãy kiểm tập dòng trước khi lấy hiệu."),
    p("In ML, average error can hide a small group receiving poor predictions. When evaluating a language assistant, long answers contain more words, so averaging by word and averaging by response can produce different results. Choosing an axis determines what receives equal weight.", "Trong ML, điểm sai trung bình có thể che một nhóm nhỏ bị đoán rất tệ. Khi chấm trợ lý ngôn ngữ, một câu trả lời dài có nhiều từ hơn nên lấy trung bình theo từ và theo câu cũng có thể cho hai kết quả khác nhau. Chọn trục là chọn đơn vị nào được tính ngang nhau."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Select attended bookings with at least two people. Calculate total reserved time, total actual use and average unused time per booking.", "Lấy các lượt có người tới và nhóm từ hai người trở lên. Tính tổng phút đặt, tổng phút dùng và trung bình số phút dư mỗi lượt."],
    ["Check the average two ways, by subtracting before averaging and by subtracting the two means. If they differ substantially, investigate whether both calculations used the same rows.", "Kiểm kết quả trung bình bằng hai cách, một cách trừ trước khi lấy trung bình và một cách trừ 2 trung bình. Nếu hai số khác nhau nhiều, hãy đối chiếu số dòng tham gia từng phép tính."],
  ],
  giai: [
    p("The ampersand combines conditions position by position, keeping only bookings that satisfy both. Summing over axis zero gives two totals, while subtracting columns gives a sequence of gaps. The last line uses the same table for both calculations to check consistency.", "Dấu & ghép hai điều kiện theo từng vị trí, nên chỉ giữ lượt thoả cả 2. Tổng theo trục 0 cho hai số, còn phép trừ hai cột cho một dãy khoảng trống. Dòng cuối dùng cùng bảng cho hai cách tính để kiểm tính nhất quán."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
keep = (d.no_show.to_numpy() == 0) & (d.group_size.to_numpy() >= 2)
t = d[["minutes_booked", "minutes_used"]].to_numpy()[keep]
print(t.shape, t.sum(axis=0))
print(round(float((t[:, 0] - t[:, 1]).mean()), 2))
print(round(float(t.mean(axis=0)[0] - t.mean(axis=0)[1]), 2))`, `(2563, 2) [293130. 211921.]
31.69
31.69`, "python"),
  ],
  tuKiem: [
    [["Why does summing over axis zero give two values?", "Tại sao tổng theo trục 0 có hai số?"], ["The row axis disappears and each column contributes one total. With two columns the result has length two.", "Trục hàng bị rút gọn nên mỗi cột còn một tổng. Bảng có hai cột nên kết quả dài 2."]],
    [["When is sum without an axis useful?", "Khi nào sum không có axis hữu ích?"], ["It works when every cell contributes to one quantity, such as counts by room and day. Each cell should cover a distinct portion to avoid double counting.", "Khi tất cả ô đều góp vào cùng một đại lượng, chẳng hạn số lượt theo phòng và ngày. Mỗi ô cần đại diện cho phần riêng để tránh đếm hai lần."]],
    [["Why can summing boolean flags count arrivals?", "Vì sao đếm được lượt tới bằng tổng cờ đúng sai?"], ["Each true flag contributes one and each false flag contributes zero. Their sum equals the number of selected positions.", "Mỗi cờ đúng đóng góp một và mỗi cờ sai đóng góp 0. Tổng vì vậy bằng số vị trí được chọn."]],
    [["Does keepdims change the mean itself?", "Giữ chiều bằng keepdims có đổi trung bình không?"], ["The average stays the same. The option preserves the reduced axis with length one.", "Giá trị trung bình giữ nguyên. Tuỳ chọn này chỉ giữ lại trục đã rút gọn với độ dài 1."]],
  ],
  phongVan: [
    [["How do you check the axis in a table with thousands of columns?", "Bạn kiểm trục thế nào khi bảng có hàng nghìn cột?"], ["“I’d decide whether I need one number per booking or per feature. Then I’d verify the output shape and hand-check a small rectangular example with unequal dimensions.”", "“Tôi xác định trước cần một số cho mỗi lượt hay mỗi đặc trưng. Sau đó tôi kiểm shape đầu ra và tính tay một trường hợp trên bảng nhỏ có số hàng khác số cột.”"]],
    [["Why can an overall average mislead?", "Tại sao trung bình toàn bảng có thể đánh lừa?"], ["“I’d ask who each row represents and which group contributes the most rows. A large group can dominate the average even when a smaller one experiences much worse errors.”", "“Tôi sẽ hỏi mỗi dòng đại diện cho ai và nhóm nào có nhiều dòng nhất. Một nhóm đông có thể chi phối kết quả chung dù nhóm nhỏ gặp lỗi nghiêm trọng hơn.”"]],
  ],
  tiep: link("machine-learning", "ml-3-4-random-seed", "3.4 — Random numbers and reproducibility", "3.4 — Số ngẫu nhiên và khả năng tái lập"),
  lien: [
    link("statistics-data-science", "stats-ds-2-1-thong-ke-mo-ta", "2.1 — Descriptive statistics that survive outliers: median, IQR, MAD, trimmed mean", "2.1 — Thống kê mô tả chịu được ngoại lệ: trung vị, IQR, MAD, trung bình cắt"),
  ],
});
