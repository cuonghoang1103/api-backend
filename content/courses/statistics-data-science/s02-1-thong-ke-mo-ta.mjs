import { bai, hinh, p, h, loi, chay, link, soDo } from './_chung.mjs';

export const lesson = bai({
  lead: ["LabFlow needs a staffing plan for an ordinary day. The operations lead wants to use the average number of bookings, but a holiday closure and two very busy days sit in the same file. You’ll compare summaries that answer different staffing questions and see which ones survive a recording error.", "LabFlow cần bố trí nhân sự cho ngày bình thường. Trưởng vận hành muốn dùng lượt đặt trung bình nhưng tệp chứa cả đợt nghỉ và hai ngày rất đông. Bạn sẽ so các cách tóm tắt phục vụ từng câu hỏi nhân sự và xem cách nào chịu được lỗi ghi nhận."],
  noiDung: [
    h("A billionaire walks into the room", "Một tỷ phú bước vào phòng"),
    p("Five diners have twenty dollars apiece when a billionaire joins their table. If they all report the same kind of assets and the newcomer has a billion dollars, the average exceeds 166 million dollars. The other five can still afford exactly the same lunch, so we need another way to describe a typical diner.", "Đang ăn trưa, năm người mỗi người có 20 đô trong ví thì một tỷ phú bước vào. Nếu mỗi người đều khai cùng loại tài sản và riêng vị khách mới có một tỷ đô, chia đều tổng cho sáu sẽ ra hơn 166 triệu đô một người. Vậy mà năm người đầu vẫn chỉ đủ tiền mua bữa trưa như trước, nên muốn biết thực khách điển hình có bao nhiêu tiền ta cần cách tính khác."),
    p("Try the simpler version with five daily counts of twenty and a sixth count of a thousand. The total is 1,100 and the mean is about 183.3 because you divide the total by six. The middle two counts are both twenty, so the median stays at twenty. Find the five stacked days.", "Bạn thử phiên bản đơn giản với năm ngày mỗi ngày hai mươi lượt và ngày thứ sáu một nghìn. Tổng là 1.100, trung bình khoảng 183,3 vì chia tổng cho sáu. Hai số giữa đều là hai mươi nên trung vị vẫn là hai mươi. Tìm năm ngày xếp chồng."),
    hinh({ x: [-40, 1060], y: [0, 6], truc: ["Bookings", "Lượt đặt", "", ""], ve: [
      { diem: [[20, 1], [20, 2], [20, 3], [20, 4], [20, 5]], mau: "xanh" },
      { diem: [[1000, 1]], chu: "1000", mau: "cam" },
      { doan: [[183.333, 0], [183.333, 5]], mau: "xam", net: "dut" },
      { tai: [300, 4], chu: ["Mean", "Trung bình"], mau: "den" }
    ] },
      "Illustration of one busy day pulling the mean right.", "Minh hoạ một ngày đông kéo trung bình sang phải."),
    p("How many days actually reach the mean?", "Mấy ngày đạt tới trung bình?"),
    soDo("A[Sort the counts] --> B[Compare center and spread]\n  B --> C[Choose a staffing rule]", "A[Sắp lượt đặt] --> B[So tâm và độ phân tán]\n  B --> C[Chọn luật bố trí]"),
    h("Where the middle starts and ends", "Phần giữa bắt đầu và kết thúc ở đâu?"),
    p("Line up the days from least busy to busiest. A quantile marks a position in that line, and a percentile expresses the position out of a hundred. The median is the fiftieth percentile, using the average of the two middle observations when there is an even number of days.", "Bạn xếp ngày từ vắng nhất tới đông nhất. Phân vị (quantile) đánh dấu vị trí trong hàng, còn percentile biểu thị vị trí tính trên một trăm. Trung vị là phân vị thứ năm mươi, lấy trung bình hai quan sát giữa khi số ngày chẵn."),
    p("The first and third quartiles mark the quarter and three-quarter positions. Their difference is the interquartile range, or IQR, which measures the width of the middle half. A five-number summary adds the minimum and maximum to those two quartiles and the median, giving you a quick look at both ends.", "Tứ phân vị thứ nhất và thứ ba đánh dấu vị trí một phần tư và ba phần tư. Hiệu là khoảng tứ phân vị (IQR), đo độ rộng nửa giữa. Tóm tắt năm số thêm nhỏ nhất và lớn nhất vào hai tứ phân vị và trung vị để bạn nhìn nhanh cả hai đầu."),
    p("For a short list, different conventions can produce different quartiles. The default linear method used below places the percentile between neighboring observations and interpolates when necessary. Keep that convention in your report if someone will reproduce the calculation in a spreadsheet.", "Với danh sách ngắn, quy ước khác nhau có thể cho tứ phân vị khác. Cách tuyến tính mặc định bên dưới đặt phân vị giữa các quan sát kề nhau rồi nội suy khi cần. Bạn ghi quy ước nếu ai đó sẽ dựng lại phép tính trong bảng tính."),
    h("How far away is a typical day?", "Ngày điển hình cách tâm bao xa?"),
    p("Take three days with 8, 10 and 15 bookings. The middle day gives us a reference, and the distances from it are two, zero and five. Sorting those distances gives zero, two and five, so their median is two bookings. This median absolute deviation, or MAD, describes a typical distance without letting the busiest day dominate.", "Giả sử ba ngày có 8, 10 và 15 lượt đặt. Lấy ngày giữa làm mốc, ta thấy hai ngày còn lại cách mốc 2 và 5 lượt, còn ngày giữa cách 0. Xếp ba khoảng cách 0, 2, 5 rồi lấy số giữa, ta được 2 lượt, gọi là độ lệch tuyệt đối trung vị (MAD). Cách này giúp bạn nói một ngày thường cách mức điển hình bao xa mà không để ngày đông nhất lấn át."),
    p("A trimmed mean takes a different approach. Remove an equal fraction from each end of the sorted list just for the calculation, then average what remains. At ten percent per end, a hundred observations leave eighty, and the original file still contains all one hundred.", "Trung bình cắt (trimmed mean) dùng cách khác. Bạn bỏ phần bằng nhau ở hai đầu danh sách đã sắp chỉ để tính rồi lấy trung bình phần còn lại. Cắt mười phần trăm mỗi đầu thì trăm quan sát còn tám mươi, tệp gốc vẫn đủ trăm."),
    p("These summaries are called robust because a small number of extreme values can have limited influence on them. Robustness depends on how many values change and where they sit. If the whole month is affected by a closure, even a median can move substantially.", "Các tóm tắt này gọi là vững (robust) vì ít giá trị cực đoan có thể chỉ ảnh hưởng hạn chế. Độ vững phụ thuộc số giá trị đổi và vị trí của chúng. Nếu cả tháng chịu ảnh hưởng đóng cửa, ngay cả trung vị cũng có thể đổi đáng kể."),
    h("Put the summaries under pressure", "Thử sức các cách tóm tắt"),
    p("Take three days with ten, twenty and thirty bookings, adding up to sixty. A typo changing thirty to 330 raises the total to 360 and the mean from twenty to 120, while the middle day still has twenty bookings. In LabFlow we deliberately change the busiest day in a copy to see which summaries move.", "Với một ví dụ nhỏ hơn, giả sử ba ngày có 10, 20 và 30 lượt, tổng cộng 60 lượt. Nếu gõ nhầm 30 thành 330, tổng thành 360 và trung bình nhảy từ 20 lên 120, trong khi ngày giữa vẫn có 20 lượt. Ở tệp LabFlow, ta cố tình sửa ngày đông nhất trong bản sao để xem một lỗi kiểu ấy tác động tới từng con số thế nào."),
    p("Use daily.csv from lesson 0.1 and imagine that one day’s bookings were accidentally recorded ten thousand too high. Compare the summaries before and after that change in a copy. You can predict the change in the mean by sharing the extra bookings evenly across all days.", "Trong daily.csv ở bài 0.1, giả sử ai đó gõ thừa mười nghìn lượt vào ngày đông nhất. Mười nghìn lượt ấy chia đều cho 480 ngày sẽ làm trung bình tăng khoảng 20,83 lượt, nhưng các số còn lại có đổi nhiều như thế không? Ta thử sửa riêng bản sao để đối chiếu với bảng gốc."),
    chay(`import pandas as pd
from scipy.stats import trim_mean

x = pd.read_csv("daily.csv").bookings
bad = x.copy()
bad.loc[x.idxmax()] += 10000
for series in [x, bad]:
    q = series.quantile([0, .25, .5, .75, 1])
    print("five", q.tolist())
    print("mean", round(series.mean(), 2), "trimmed", round(trim_mean(series, .1), 2))
    print("IQR", q.loc[.75] - q.loc[.25], "MAD", (series - q.loc[.5]).abs().median())`,
      `five [5.0, 58.75, 79.0, 90.0, 143.0]
mean 74.6 trimmed 76.43
IQR 31.25 MAD 13.0
five [5.0, 58.75, 79.0, 90.0, 10143.0]
mean 95.43 trimmed 76.43
IQR 31.25 MAD 13.0`, "python"),
    p("The copy protects the input and the index lookup selects the busiest day. The loop asks for five positions, then prints the ordinary and trimmed averages. SciPy removes the integer part of ten percent of the count at each end, which here means forty-eight days per side.", "Bản sao bảo vệ đầu vào và phép tìm chỉ số chọn ngày đông nhất. Vòng lặp lấy năm vị trí rồi in trung bình thường và trung bình cắt. SciPy bỏ phần nguyên của mười phần trăm số quan sát mỗi đầu, ở đây là bốn mươi tám ngày mỗi bên."),
    p("The final line subtracts the lower quartile from the upper to get an IQR of 31.25, then finds a MAD of 13 around the median of 79. To compare it with standard deviation, a measure of spread around the mean, we need a common scale. For a normal bell-shaped distribution, multiplying MAD by 1.4826 gives about 19.27 bookings here. The next lesson uses the approximate reciprocal, 0.6745, and this conversion alone says nothing about the shape of the data. Find the shaded middle half.", "Dòng cuối lấy tứ phân vị trên trừ dưới để được IQR 31,25, rồi tính MAD 13 lượt quanh trung vị 79. Nếu muốn so với độ lệch chuẩn, tức thước đo độ phân tán quanh trung bình, ta cần đổi về cùng thang. Với phân phối chuẩn hình chuông, nhân MAD với 1,4826 cho khoảng 19,27 lượt, còn hệ số 0,6745 ở bài sau là nghịch đảo xấp xỉ của số ấy. Việc đổi thang không biến số lượt đặt thành dữ liệu hình chuông. Tìm nửa giữa được tô."),
    hinh({ x: [0, 150], y: [0, 2], truc: ["Bookings", "Lượt đặt", "", ""], ve: [
      { doan: [[5, 1], [143, 1]], mau: "xam" },
      { vung: [[58.75, 0.6], [90, 0.6], [90, 1.4], [58.75, 1.4]], mau: "xanh" },
      { doan: [[79, 0.6], [79, 1.4]], mau: "cam", chu: "79", lech: [0, -47] },
      { diem: [[5, 1]], chu: "5", mau: "xanh" },
      { diem: [[143, 1]], chu: "143", mau: "xanh" },
      { tai: [58.75, 0.36], chu: ["58.75", "58,75"], mau: "den" },
      { tai: [90, 0.36], chu: "90", mau: "den" }
    ] },
      "Five-number summary for the original days.", "Năm mốc của số lượt đặt gốc."),
    p("Which end stretches farther from the box?", "Đầu nào vươn xa hộp hơn?"),
    p("In LabFlow this test raises the mean from 74.60 to 95.43 bookings. Staffing against the latter figure would mean preparing for more than twenty extra bookings every day because of one entry error.", "Trong ví dụ LabFlow, phép thử này đẩy trung bình từ 74,60 lên 95,43 lượt. Nếu dựa vào số thứ hai để xếp ca, đội sẽ chuẩn bị thêm chỗ cho hơn hai mươi lượt mỗi ngày chỉ vì một lỗi nhập liệu."),
    loi("The busiest day jumps from 143 to 10,143 bookings while the median stays at 79. That day was already last in the sorted list, so increasing it cannot displace a middle observation. Turning the quietest day into the busiest would shift the entire queue and could change which days sit in the middle.", "Hai bảng cho thấy ngày đông nhất vọt từ 143 lên 10.143 lượt, còn trung vị vẫn là 79. Vì ngày ấy vốn đã đứng cuối hàng nên dù cộng thêm bao nhiêu, nó cũng không đẩy ngày nào qua vị trí giữa. Trái lại, nếu gõ nhầm ngày vắng nhất thành ngày đông nhất thì cả hàng sẽ dịch một chỗ, và hai ngày ở giữa có thể đổi."),
    p("That example explains why robustness is a matter of degree. With many similar counts near the center, moving one day across the list may change the median very little. With a wide gap between the two middle days, moving the very same number of observations can have a much larger effect.", "Ví dụ ấy giải thích vì sao độ vững có nhiều mức. Khi nhiều số đếm gần tâm tương tự nhau, chuyển một ngày qua danh sách có thể làm trung vị đổi rất ít. Khi hai ngày giữa cách nhau xa, chuyển đúng bằng ấy quan sát có thể tác động lớn hơn nhiều."),
    p("The staffing team also has to decide how much it costs to be wrong in each direction. An extra person on a quiet day may have time to prepare equipment, while a missing person on a crowded day can leave a queue at the door. If the second mistake is more costly, choosing a higher percentile may be worth the additional staffing.", "Đội còn cần quyết định sai mỗi hướng tốn kém ra sao. Thừa một người ngày vắng có thể có thời gian chuẩn bị thiết bị, còn thiếu một người ngày đông có thể khiến khách xếp hàng ngoài cửa. Nếu sai kiểu thứ hai tốn hơn thì chọn phân vị cao có thể đáng công bố trí thêm."),
    p("Before presenting a single percentile, put the number of days beside it. A high percentile based on a handful of days depends heavily on the biggest few observations. The two groups here give you enough dates to see the weekday pattern, but neither tells you how a newly opened room will change demand.", "Trước khi trình bày một phân vị, bạn đặt số ngày cạnh nó. Phân vị cao dựa vào vài ngày phụ thuộc mạnh vào vài quan sát lớn nhất. Hai nhóm ở đây đủ ngày để thấy nhịp theo thứ nhưng chưa cho biết phòng mới mở sẽ đổi nhu cầu ra sao."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Compare weekdays and weekends using the median, IQR and ninetieth percentile. Count days strictly above that percentile.", "So ngày thường và cuối tuần bằng trung vị, IQR và phân vị thứ chín mươi. Đếm ngày vượt hẳn phân vị ấy."],
    ["Write a staffing note that distinguishes a typical day from a busy one. Explain why the historical threshold is no guarantee for next month.", "Viết ghi chú nhân sự phân biệt ngày điển hình và ngày đông. Giải thích vì sao ngưỡng lịch sử không đảm bảo cho tháng sau."],
  ],
  giai: [
    chay(`import pandas as pd

d = pd.read_csv("daily.csv", parse_dates=["day"])
weekend = d.day.dt.day_of_week >= 5
for flag, group in d.groupby(weekend):
    x = group.bookings
    q = x.quantile([.25, .5, .75, .9])
    print("weekend", flag, len(x), q.loc[.5], q.loc[.75] - q.loc[.25],
          round(q.loc[.9], 1), (x > q.loc[.9]).sum())`,
      `weekend False 344 86.0 15.25 99.0 32
weekend True 136 48.0 15.0 60.0 13`, "python"),
    p("The weekday numbering starts at zero for Monday, so five and six select the weekend. Each group gets its own quartiles and threshold. The final count uses the unrounded value so a day exactly at the threshold does not count as an exceedance.", "Thứ trong tuần đánh số từ 0 cho thứ Hai nên năm và sáu chọn cuối tuần. Mỗi nhóm có tứ phân vị và ngưỡng riêng. Số đếm cuối dùng giá trị chưa làm tròn nên ngày đúng ngưỡng không tính là vượt."),
    p("A staffing note could give the median for routine work and the higher threshold for a contingency plan. The data span a rising trend, so a threshold from the entire history may leave too little capacity near the end. Compare recent weeks before setting next month’s shifts.", "Ghi chú nhân sự có thể dùng trung vị cho việc thường lệ và ngưỡng cao hơn cho phương án dự phòng. Dữ liệu có xu hướng tăng nên ngưỡng từ toàn lịch sử có thể thiếu sức chứa về cuối. Bạn so tuần gần đây trước khi xếp ca tháng sau."),
  ],
  tuKiem: [
    [["What does the IQR measure?", "IQR đo gì?"], ["It measures the distance between the two outer quartiles. Extreme values can change without moving either quartile.", "Nó đo khoảng cách giữa hai tứ phân vị ngoài. Giá trị cực đoan có thể đổi mà hai mốc ấy vẫn đứng yên."]],
    [["Why take absolute distances for MAD?", "Vì sao lấy khoảng cách tuyệt đối cho MAD?"], ["A day below the center is still some distance away. Signed differences could cancel each other.", "Ngày dưới tâm vẫn cách tâm một đoạn. Hiệu có dấu có thể triệt tiêu nhau."]],
    [["Does trimming delete records?", "Cắt có xoá bản ghi không?"], ["It excludes extremes from one calculation. Keep the original observations available for other questions.", "Nó loại cực trị khỏi một phép tính. Bạn giữ quan sát gốc cho câu hỏi khác."]],
    [["Can the maximum change while the median stays fixed?", "Giá trị lớn nhất đổi mà trung vị đứng yên được không?"], ["Yes, increasing the largest value preserves the middle positions. The example demonstrates exactly that change.", "Có, tăng số lớn nhất giữ nguyên vị trí giữa. Ví dụ minh hoạ đúng thay đổi ấy."]],
  ],
  phongVan: [
    [["Which average would you present to operations?", "Bạn trình bày trung bình nào cho vận hành?"], ["“I’d ask whether we’re budgeting total effort or describing a typical shift. For effort I’d use the total, and for a typical shift I’d show the median alongside the spread.”", "“Em hỏi đội đang dự toán tổng việc hay mô tả ca điển hình. Với khối lượng em dùng tổng, còn ca điển hình em đưa trung vị cùng độ phân tán.”"]],
    [["Why report a trimmed mean?", "Vì sao báo trung bình cắt?"], ["“It lets me see how sensitive the ordinary mean is to extreme days. I’d state the fraction removed and investigate a large gap before choosing a summary.”", "“Nó cho em thấy trung bình thường nhạy ra sao với ngày cực đoan. Em ghi phần cắt và điều tra nếu lệch lớn trước khi chọn cách tóm tắt.”"]],
  ],
  tiep: link("statistics-data-science", "stats-ds-2-2-phan-phoi-ngoai-le", "2.2 — Distributions, skew and outliers: errors or the most important rows?", "2.2 — Phân phối, độ lệch và ngoại lệ: lỗi hay là những dòng quan trọng nhất?"),
  lien: [
    link("statistics-data-science", "stats-ds-0-1-cai-dat", "0.1 — Your analysis lab: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC and Quarto", "0.1 — Phòng lab phân tích: Jupyter, pandas, Polars, DuckDB, seaborn, statsmodels, SciPy, PyMC và Quarto"),
    link("math-for-ml", "math-ml-8-2-xac-suat-dieu-kien", "8.2 — Events, conditional probability and independence", "8.2 — Biến cố, xác suất có điều kiện và độc lập"),
  ],
});
