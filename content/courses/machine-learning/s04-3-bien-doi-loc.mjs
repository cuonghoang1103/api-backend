import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The desk wants a list of bookings made at least a week in advance without a reminder. One colleague finds 946 records and another finds only 805, both confident in their filters. This lesson shows how to make every boundary easy to check, select columns for the task and create features without accidentally using future information.", "Đội trực muốn xem những lượt đặt trước ít nhất 1 tuần mà chưa có lời nhắc. Một đồng đội gửi danh sách 946 lượt, người khác chỉ thấy 805 và cả hai đều chắc mình lọc đúng. Bài này giúp bạn viết điều kiện sao cho người đọc kiểm được từng ranh giới, chọn đúng cột người trực cần và tạo đặc trưng mới mà không lỡ dùng thông tin tương lai."],
  noiDung: [
    h("Read the filter as a desk request", "Đọc điều kiện như đọc yêu cầu của người trực"),
    p("In the data from lesson 0.1, lead_days measures advance notice and reminder equals one when a reminder is assigned. Here we interpret “without a reminder” as a zero flag, and “at least a week” includes exactly seven days. Check how those fields are generated in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, lead_days là số ngày đặt trước và reminder bằng một khi có lời nhắc. Ở đây mình hiểu chưa có lời nhắc là cờ bằng 0, còn ít nhất 1 tuần bao gồm cả đúng 7 ngày. Kiểm lại cách sinh hai cột ở " + duLieu[1]),
    p("Test that interpretation with four slips. A booking made six days ahead without a reminder is excluded. One made seven days ahead without a reminder stays. Both reminded bookings are excluded regardless of whether they were made six or seven days ahead.", "Để kiểm cách hiểu, thử xếp 4 phiếu vào bảng. Phiếu đặt trước 6 ngày chưa có nhắc bị loại, còn phiếu đặt trước 7 ngày chưa có nhắc được giữ. Với hai phiếu có nhắc, dù đặt trước 6 hay 7 ngày thì cả hai đều bị loại."),
    p("Look at the point for seven days in the lower row. The boundary passes directly through it, so a single equality sign determines whether the booking qualifies. The shaded area indicates the intended selection.", "Hãy nhìn chấm ở vị trí 7 ngày trên hàng dưới. Ranh giới đi qua đúng chấm này, nên 1 dấu bằng nhỏ trong điều kiện sẽ quyết định phiếu ấy nằm ở bên nào. Màu nền chỉ vùng mình muốn giữ."),
    hinh({"x": [5, 10], "y": [-0.5, 1.5], "truc": ["Days ahead", "Đặt trước", "Reminder", "Nhắc"], "ve": [{"vung": [[7, -0.5], [10, -0.5], [10, 0.5], [7, 0.5]], "mau": "la"}, {"doan": [[7, -0.5], [7, 1.5]], "net": "dut"}, {"diem": [[6, 0], [6, 1], [7, 1]], "mau": "cam"}, {"diem": [[7, 0]], "mau": "la"}]}, "Of the four example slips, only the seven-day booking without a reminder qualifies.", "Trong bốn phiếu minh hoạ, chỉ phiếu bảy ngày chưa có nhắc được giữ."),
    p("If the wording changes to “more than a week,” the point on the boundary drops out. The quickest way to investigate a disagreement is to count exactly seven-day bookings among those without reminders. Then check whether the difference between reports matches that count.", "Nếu yêu cầu đổi thành đặt trước hơn 1 tuần, chấm trên ranh giới sẽ bị loại. Cách nhanh nhất để tìm chỗ hai báo cáo lệch nhau là đếm những lượt đúng 7 ngày trong nhóm chưa có lời nhắc. Sau đó ta kiểm xem chênh lệch có khớp với số đếm này không."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
long_wait = d.lead_days >= 7
no_reminder = d.reminder == 0
keep = long_wait & no_reminder
cols = ["booking_id", "lead_days", "start_hour"]
queue = d.loc[keep, cols]
print(len(queue), len(queue.loc[queue.lead_days > 7]))
print((queue.lead_days == 7).sum())
print(queue.head(3).to_string(index=False))`, `946 805
141
 booking_id  lead_days  start_hour
          5         13          11
         12          7          13
         14         30           9`, "python"),
    p("After loading the table, the two comparisons create boolean series indexed by row. The ampersand combines them and returns true only where both conditions hold. The cols list names the three fields the desk needs, and loc selects qualifying rows and those columns.", "Sau dòng đọc, hai phép so sánh tạo hai dãy đúng sai theo từng hàng. Dấu & ghép chúng, chỉ cho kết quả đúng khi cả hai điều kiện đúng. Dòng cols ghi tên ba cột cần giao cho người trực, còn loc lấy những hàng đạt điều kiện và đúng các cột ấy."),
    p("The first print compares inclusive and exclusive cutoffs. The next counts bookings on the boundary and the last displays three records for comparison with the source. When combining comparisons on one line, parenthesize each one so Python combines the intended results.", "Dòng in đầu so cách tính có và không tính đúng 7 ngày. Dòng sau đếm số lượt nằm trên ranh giới, rồi dòng cuối cho xem 3 lượt cụ thể để đối chiếu với phiếu gốc. Khi viết hai phép so sánh trong một dòng, hãy đặt ngoặc quanh từng phép để Python ghép đúng kết quả."),
    p("We can now explain the disagreement between the two colleagues. The difference between 946 and 805 is exactly 141, the number of bookings made seven days ahead. If both used the original file, I’d check the equality sign before investigating the reminder column.", "Đến đây mình có thể giải thích vì sao 2 đồng đội nhận được hai danh sách khác nhau. Giữa 946 và 805 có đúng 141 lượt, bằng số phiếu đặt trước đúng 7 ngày. Nếu cả hai người cùng dùng bảng gốc, hãy xem lại dấu bằng trước khi đi tìm lỗi ở cột reminder."),
    p("If the desk asks for reminded bookings instead, change the condition on reminder. Changing the comparison on lead_days would lose the seven-day bookings while keeping the same reminder status.", "Nếu đổi yêu cầu sang chỉ lấy lượt có lời nhắc, ta phải đổi điều kiện trên reminder. Đổi dấu ở lead_days sẽ làm mất những phiếu đúng 7 ngày mà vẫn giữ nguyên nhóm chưa được nhắc."),
    h("Select the right people and the right information", "Chọn đúng người và đúng thông tin"),
    p("The desk needs a booking ID to look up the record and a start hour for scheduling. At call time the outcome is still in the future. We keep no_show in a separate analysis table so we can later evaluate the selected list.", "Người trực cần mã lượt để mở hồ sơ và giờ bắt đầu để sắp thứ tự. Họ chưa cần biết người ấy có vắng hay không, vì tại thời điểm gọi câu trả lời còn nằm ở tương lai. Mình giữ nhãn no_show trong bảng phân tích riêng để sau này đánh giá danh sách đã chọn."),
    p("To see how the selected population differs from the full table, divide bookings by advance notice. Compare the absence count within each pair with its own total. The pair with the taller absence bar may have the lower absence rate.", "Để xem nhóm đang chọn khác cả bảng thế nào, ta chia các lượt theo thời gian chờ. Nhìn mỗi cặp cột trong hình và so phần vắng với tổng số lượt của chính nhóm ấy. Cặp có cột vắng cao hơn chưa chắc là cặp có tỷ lệ vắng cao hơn."),
    hinh({"x": [0, 6], "y": [0, 4500], "truc": ["Group", "Nhóm", "Bookings", "Lượt"], "tenX": [[1.5, ["Short", "Gần"]], [4.5, ["Long", "Xa"]]], "ve": [{"cot": [[1, 4143], [4, 1857]], "mau": "xanh", "be": 0.7}, {"cot": [[2, 636], [5, 488]], "mau": "cam", "be": 0.7}]}, "The first pair covers less than seven days, the second at least seven. Orange bars count absences.", "Cặp đầu là dưới bảy ngày, cặp sau là từ bảy ngày. Trong mỗi cặp, cột cam đếm lượt vắng."),
    p("Short waits account for 636 absences in 4,143 bookings. Long waits account for 488 in 1,857. The latter group has fewer absences but a higher rate. Raw counts alone could lead us to prioritize the wrong group if the goal is finding more absences per call.", "Nhóm đặt gần có 636 lượt vắng trong 4.143 lượt, nhóm đặt xa có 488 trong 1.857. Nhóm thứ 2 có ít lượt vắng hơn nhưng tỷ lệ cao hơn. Nếu chỉ nhìn số đếm, mình có thể ưu tiên nhầm nhóm khi mục tiêu là tìm nhiều lượt vắng trên mỗi cuộc gọi."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
for mask in [d.lead_days < 7, d.lead_days >= 7, (d.lead_days >= 7) & (d.reminder == 0)]:
    y = d.loc[mask, "no_show"]
    print(len(y), y.sum(), round(y.mean(), 4))
print(d.loc[d.start_hour.isin([7, 19]), "start_hour"].value_counts().sort_index().to_dict())`, `4143 636 0.1535
1857 488 0.2628
946 306 0.3235
{7: 653, 19: 638}`, "python"),
    p("The loop selects short waits, long waits and long waits without reminders. Each loc operation extracts the labels, and the print gives the count, absences and rate. The final line uses isin to accept either 7 or 19, counts matching hours and sorts them chronologically.", "Vòng lặp lần lượt chọn nhóm đặt gần, đặt xa và nhóm đặt xa chưa có lời nhắc. Trong mỗi lần, loc lấy riêng nhãn, rồi dòng in cho biết số lượt, số vắng và tỷ lệ. Dòng cuối dùng isin để nhận 1 trong 2 khung giờ 7 hoặc 19, sau đó đếm và sắp theo giờ."),
    p("To accept either of several conditions, such as advance booking or a large group, use the vertical bar between boolean series. Python’s and and or normally make a decision about two individual values. A pandas column needs an element-by-element operation instead.", "Khi muốn chọn 1 trong nhiều điều kiện khác nhau, chẳng hạn đặt xa hoặc đi nhóm đông, ta dùng dấu gạch đứng giữa hai dãy đúng sai. Từ and và or của Python thường dùng để quyết định trên hai giá trị đơn. Với cả cột, pandas cần biết nên ghép từng cặp cờ ra sao, nên hãy dùng phép toán theo từng phần tử."),
    h("Build a feature from available information", "Tạo đặc trưng từ thông tin đã có"),
    p("Suppose five people reserve 180 minutes. Dividing the reservation evenly gives 36 minutes per person for comparison with other groups. This describes booking length relative to group size. If everyone shares the room throughout the session, each person could still spend 180 minutes there.", "Giả sử nhóm 5 người đặt 180 phút. Nếu chia đều thời lượng đặt cho từng người để so với nhóm khác, ta thu được 36 phút trên người. Đây là cách mô tả mức đặt phòng theo quy mô nhóm, chứ nếu cả 5 cùng dùng phòng suốt buổi thì mỗi người vẫn có thể ở đó 180 phút."),
    p("We’ll add that measure and another column showing the hour when a booking was made. The second comes from created_at, while start_hour describes the appointment. Keeping those concepts apart matters if the desk wants to send messages when people usually open the service.", "Mình muốn thêm một cột mới mang ý nghĩa ấy và một cột cho biết người dùng đặt lúc mấy giờ. Cột thứ 2 lấy từ created_at, thời điểm lập phiếu, trong khi start_hour là giờ hẹn. Tách hai ý này rất quan trọng nếu người trực định gửi thông báo vào giờ người dùng hay mở hệ thống."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv", parse_dates=["created_at"])
assert d.group_size.gt(0).all()
d["minutes_per_person"] = d.minutes_booked / d.group_size
d["created_hour"] = d.created_at.dt.hour
cols = ["booking_id", "created_hour", "start_hour", "minutes_per_person"]
print(d.loc[:2, cols].to_string(index=False))
print((d.created_hour == d.start_hour).sum())`, ` booking_id  created_hour  start_hour  minutes_per_person
          1             7          13                90.0
          2             8           9                36.0
          3             9          11               180.0
363`, "python"),
    p("The read parses booking timestamps. The assertion verifies every group has at least one person, avoiding division by zero. The next two assignments operate on entire columns, and cols lists the fields we want to inspect.", "Dòng đọc chuyển thời điểm đặt sang kiểu ngày giờ. Dòng assert kiểm mọi nhóm đều có ít nhất một người để tránh chia cho 0. Hai dòng gán sau tính trực tiếp trên cả cột, rồi danh sách cols giữ lại những thông tin cần đối chiếu."),
    p("The loc selection runs through row label two inclusive, giving three bookings. This differs from a positional iloc slice, which excludes the endpoint. The last line counts matching creation and appointment hours to show how often these two fields agree.", "Lệnh loc lấy từ đầu tới nhãn hàng 2, bao gồm cả nhãn cuối, nên hiện 3 lượt. Đây là điểm khác với lát cắt theo vị trí bằng iloc, vốn bỏ điểm cuối. Dòng cuối đếm số lượt có giờ tạo trùng giờ bắt đầu để thấy hai cột có thể khác nhau dù đều đo bằng giờ."),
    h("When does apply make sense?", "Khi nào dùng apply?"),
    p("Suppose the desk adds a special rule. Solo bookings made at least a week ahead without reminders should go into a separate call queue. We can write a function that reads one slip and use apply to invoke it on each row.", "Giả sử quy tắc của đội trực có thêm 1 ngoại lệ. Những lượt đặt trước ít nhất 1 tuần, chưa có lời nhắc và đi một mình sẽ vào hàng gọi riêng. Ta có thể viết một hàm đọc từng phiếu rồi dùng apply để gọi hàm ấy trên từng hàng."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")

def solo_call(row):
    return row.lead_days >= 7 and row.reminder == 0 and row.group_size == 1

a = d.apply(solo_call, axis=1)
b = (d.lead_days >= 7) & (d.reminder == 0) & (d.group_size == 1)
print(a.sum(), b.sum(), a.equals(b))
print(d.loc[b, "booking_id"].head().tolist())`, `459 459 True
[5, 14, 26, 50, 58]`, "python"),
    p("The solo_call function receives one row, so each comparison returns a single boolean and and works naturally. apply with axis=1 passes rows to the function, while b combines three whole-column conditions. The final prints compare totals, individual flags and several IDs.", "Hàm solo_call chỉ nhận một hàng nên mỗi phép so sánh cho một giá trị đúng sai và ta dùng and được. apply với axis=1 truyền từng hàng vào hàm, còn dòng b ghép ba điều kiện trên cả cột. Hai dòng in đối chiếu số lượt, từng cờ và vài mã đầu để kiểm lại."),
    p("For simple conditions I prefer column operations because apply calls Python once per row and can be slower. When the logic involves several steps that resist a column expression, a small readable function may be worth the added cost. Measure before replacing code that is already clear.", "Với quy tắc đơn giản như thế, mình ưu tiên cách viết theo cột vì apply phải gọi hàm Python cho từng hàng và có thể chậm hơn. Khi logic phụ thuộc nhiều bước khó diễn đạt bằng phép toán trên cột, một hàm nhỏ dễ đọc có thể đáng giá. Hãy đo trước khi thay một đoạn mã đã rõ ràng."),
    loi("Actual minutes can look like a useful feature because the historical table already contains them. At booking time the user has yet to arrive, so the model would learn from information unavailable in the live service.", "Dùng số phút thực tế để tính đặc trưng lúc đặt nghe có vẻ hợp lý vì cột đã có sẵn trong bảng lịch sử. Nhưng người dùng chưa tới phòng ở thời điểm ấy, nên mô hình sẽ học từ thông tin mà hệ thống thật không thể cung cấp."),
    p("For a language model application, question length is available as soon as a request arrives. Final answer length becomes known only after generation. Choosing a processing strategy in advance requires the same check on when each feature becomes available.", "Trong ứng dụng dùng mô hình ngôn ngữ, một đặc trưng như độ dài câu hỏi có thể tính ngay khi nhận yêu cầu. Độ dài câu trả lời cuối cùng chỉ biết sau khi sinh xong, nên nếu muốn chọn cách xử lý trước lúc sinh, ta cũng phải đặt cùng câu hỏi về thời điểm biết dữ liệu."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Select bookings without reminders, starting at 7 or 19, with at least two people. Keep booking ID, start hour and minutes reserved per person, sorted by increasing ID.", "Lọc những lượt chưa có lời nhắc, bắt đầu lúc 7 hoặc 19 giờ và có ít nhất hai người. Giữ mã lượt, giờ bắt đầu và số phút đặt trên người, rồi sắp theo mã tăng dần."],
    ["Check counts by hour and calculate minutes per person for the first booking by hand. Compare with the table and explain why actual duration should not determine the queue.", "Kiểm số lượt theo giờ, tính tay số phút trên người của lượt đầu tiên và so với kết quả từ bảng. Giải thích vì sao không dùng số phút thực tế để xếp danh sách."],
  ],
  giai: [
    p("The keep expression combines three row conditions. We retain two original fields for checking the division and display only the three requested fields. The final line shows 180 minutes for three people, or 60 per person. The desk can compute that immediately, while actual duration must wait until the session ends.", "Dòng keep ghép ba điều kiện theo hàng. Mình lấy thêm hai cột gốc để kiểm phép chia rồi chỉ in 3 trường cần giao. Dòng cuối cho thấy lượt đầu đặt 180 phút cho ba người, tức 60 phút trên người. Người trực có thể tính con số đó ngay lúc đặt, còn số phút thực tế phải chờ tới cuối buổi."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
keep = d.reminder.eq(0) & d.start_hour.isin([7, 19]) & d.group_size.ge(2)
q = d.loc[keep].sort_values("booking_id")
q["minutes_per_person"] = (q.minutes_booked / q.group_size).round(2)
print(q.start_hour.value_counts().sort_index().to_dict())
print(q[["booking_id", "start_hour", "minutes_per_person"]].head(3).to_string(index=False))
print(q[["minutes_booked", "group_size"]].iloc[0].tolist())`, `{7: 163, 19: 164}
 booking_id  start_hour  minutes_per_person
         33           7                60.0
         47          19                60.0
        122          19                40.0
[180, 3]`, "python"),
  ],
  tuKiem: [
    [["Does at least seven days include day seven?", "Điều kiện ít nhất 7 ngày có giữ ngày thứ 7 không?"], ["Yes, because the condition includes equality. Removing equality excludes bookings right on the boundary.", "Có, vì điều kiện bao gồm cả dấu bằng. Bỏ dấu bằng sẽ loại những lượt nằm đúng ranh giới."]],
    [["Why use isin for two start hours?", "Tại sao dùng isin cho 2 khung giờ?"], ["We want either of two possible values. isin checks each row against the allowed list.", "Ta cần giờ bắt đầu thuộc một trong hai giá trị. isin kiểm từng hàng với danh sách giá trị được chấp nhận."]],
    [["Why can loc and iloc select different counts?", "Vì sao loc và iloc có thể lấy số dòng khác nhau?"], ["loc slices by labels and normally includes the final label. iloc slices by position and excludes the stop.", "loc cắt theo nhãn và thường bao gồm nhãn cuối. iloc cắt theo vị trí và loại điểm dừng."]],
    [["Can creation hour stand in for appointment hour?", "Giờ tạo phiếu có thay thế được giờ hẹn không?"], ["They describe different events. Someone can book in the morning for an evening appointment.", "Hai cột mô tả hai sự kiện khác nhau. Một người có thể đặt lúc sáng cho buổi tối."]],
  ],
  phongVan: [
    [["How do you validate a complex filter?", "Bạn kiểm một điều kiện lọc phức tạp thế nào?"], ["“I’d separate the conditions, count survivors and inspect boundary cases. I’d also compare a few IDs with the original records to catch ordering or column mistakes.”", "“Tôi tách từng điều kiện để đếm số lượt còn lại rồi kiểm những trường hợp sát ranh giới. Tôi cũng đối chiếu vài mã với bản gốc để phát hiện nhầm thứ tự hay sai cột.”"]],
    [["When would you replace apply with column operations?", "Khi nào bạn thay apply bằng phép toán trên cột?"], ["“I’d try it when many rows repeat the same simple calculation. I’d check that both approaches agree and benchmark them on a representative table.”", "“Tôi thử thay khi công việc lặp lại cùng phép tính đơn giản trên nhiều hàng. Tôi kiểm cả hai cách cho cùng kết quả rồi đo thời gian trên bảng có kích thước thực tế.”"]],
  ],
  tiep: link("machine-learning", "ml-4-4-groupby-merge", "4.4 — GroupBy and merging datasets", "4.4 — GroupBy và ghép nhiều tập dữ liệu"),
  lien: [
    link("statistics-data-science", "stats-ds-2-4-hai-bien", "2.4 — Relationships between two variables, and Simpson’s paradox", "2.4 — Quan hệ giữa hai biến, và nghịch lý Simpson"),
  ],
});
