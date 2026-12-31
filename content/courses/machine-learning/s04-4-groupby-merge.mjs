import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The end-of-day report contains 6,000 bookings. After someone attaches user history, the count jumps to 57,234 without a single new reservation. The desk wonders whether the system duplicated records. This lesson shows how to identify what a row represents, aggregate at the right level and join tables while preserving the original booking count.", "Báo cáo cuối ngày có 6.000 lượt đặt. Sau khi ghép thêm lịch sử người dùng, con số nhảy lên 57.234 mà chẳng ai đặt thêm phòng. Người trực hỏi liệu có phải hệ thống đã ghi trùng dữ liệu. Bài này giúp bạn xác định mỗi dòng đang đại diện cho điều gì, gom đúng cấp độ rồi ghép bảng mà vẫn giữ được số lượt ban đầu."],
  noiDung: [
    h("One row per group", "Một dòng cho mỗi nhóm"),
    p("In the data from lesson 0.1, booking_id identifies a booking and user_id identifies the person making it. A person can appear many times. Before joining anything we’ll use the same source to build a report by role and a second table by person. Review the original structure in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.1, booking_id nhận diện 1 lượt đặt, còn user_id nhận diện người đặt. Một người có thể xuất hiện nhiều lần trong bảng. Trước khi ghép, mình sẽ dùng chính bảng này để tạo một báo cáo theo vai trò và một bảng khác theo người. Bạn có thể xem cấu trúc ở " + duLieu[1]),
    p("Suppose the shift lead asks whether students miss more sessions than staff. If “more” refers to volume, we can count slips marked absent. If it refers to the chance of missing any given booking, we also need the total booking count for each group.", "Giả sử trưởng ca hỏi sinh viên có vắng nhiều hơn nhân viên hay không. Nếu hiểu nhiều hơn là số lượt, ta chỉ cần đếm những phiếu có nhãn vắng. Nếu hiểu là khả năng vắng trên 1 lượt đặt, ta cần biết mỗi nhóm đã đặt bao nhiêu lần."),
    p("Consider the three pairs of bars for lecturers, staff and students. Within each pair, blue counts all bookings and orange counts absences. Before choosing the group with the tallest orange bar, look at the blue one beside it.", "Hãy nhìn ba cặp cột, lần lượt là giảng viên, nhân viên và sinh viên. Trong mỗi cặp, cột xanh đếm tất cả lượt đặt còn cột cam đếm lượt vắng. Đừng vội chọn nhóm có cột cam cao nhất trước khi nhìn cột xanh bên cạnh."),
    hinh({"x": [0, 9], "y": [0, 4000], "truc": ["Role", "Vai trò", "Bookings", "Lượt"], "tenX": [[1.5, ["Lecturer", "Giảng viên"]], [4.5, ["Staff", "Nhân viên"]], [7.5, ["Student", "Sinh viên"]]], "ve": [{"cot": [[1, 1236], [4, 1146], [7, 3618]], "mau": "xanh", "be": 0.7}, {"cot": [[2, 171], [5, 221], [8, 732]], "mau": "cam", "be": 0.7}]}, "Lecturers missed 171 bookings, staff 221 and students 732.", "Giảng viên có 171 lượt vắng, nhân viên 221 và sinh viên 732."),
    p("Students account for more than three times as many absences as staff, but they also make more than three times as many bookings. Per hundred bookings the difference is about one absence. The same table can support different decisions depending on whether the desk is allocating staff or assessing risk per booking.", "Nhóm sinh viên có hơn ba lần số lượt vắng của nhân viên nhưng cũng có hơn ba lần số lượt đặt. Nếu tính trên 100 lượt thì hai nhóm chỉ chênh nhau khoảng 1 lượt vắng. Cùng một bảng có thể dẫn tới hai quyết định khác nhau, tuỳ đội trực đang phân bổ nhân sự hay đánh giá nguy cơ từng phiếu."),
    p("Pandas calls grouping rows with shared values groupby. Imagine placing three boxes on the desk and sorting the slips into them by role. Then agg, short for aggregate, performs the requested counts or averages inside each box and assembles the results into a new table.", "Pandas gọi thao tác gom các dòng có cùng giá trị là groupby. Ta có thể hình dung đặt ba hộp trên bàn rồi thả phiếu vào hộp theo vai trò. Sau đó agg, viết tắt của tổng hợp, thực hiện những phép đếm hoặc tính trung bình trong từng hộp và ghép kết quả thành bảng mới."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
report = d.groupby("role", as_index=False).agg(
    bookings=("booking_id", "size"),
    missed=("no_show", "sum"),
    rate=("no_show", "mean"),
    attended=("minutes_used", "count"),
)
print(report.round(4).to_string(index=False))
print(report.bookings.sum(), report.missed.sum())`, `    role  bookings  missed   rate  attended
lecturer      1236     171 0.1383      1065
   staff      1146     221 0.1928       925
 student      3618     732 0.2023      2886
6000 1124`, "python"),
    p("The read loads the source. groupby splits by role and as_index=False retains the role as a regular column for later joins. Inside agg, each name on the left identifies an output column. The pair on the right specifies the source field and operation.", "Dòng đọc lấy bảng gốc. groupby chia theo role, còn as_index=False giữ vai trò thành một cột để tiện ghép về sau. Trong agg, tên bên trái là tên cột kết quả, còn cặp bên phải cho biết cột nguồn và phép tính cần thực hiện."),
    p("size counts rows, sum adds the ones in the label column and mean divides that count by total bookings to obtain a rate. count includes only observed entries, so on minutes_used it gives attended sessions. The last lines print a rounded table and sum the counts to check against the original.", "size đếm cả hàng, sum cộng các nhãn 1 để đếm vắng, còn mean chia số ấy cho tổng lượt để lấy tỷ lệ. count chỉ đếm ô có giá trị, nên ở cột minutes_used nó đếm được số buổi có người tới. Hai dòng cuối in bảng đã làm tròn rồi cộng lại hai cột đếm để kiểm với bản gốc."),
    p("If the grouping key contains blanks, groupby normally excludes that missing group. A device report could therefore lose the 245 bookings we deliberately retained in the previous lesson. Setting dropna=False keeps those bookings in a separate group so totals still reconcile.", "Nếu cột dùng để gom nhóm có ô thiếu, mặc định groupby bỏ nhóm thiếu đó. Với báo cáo thiết bị, điều này có thể làm mất 245 lượt mà bài trước đã giữ lại. Tuỳ chọn dropna=False đưa các lượt thiếu vào một nhóm riêng để tổng vẫn đối chiếu được."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
ordinary = d.groupby("device").size()
complete = d.groupby("device", dropna=False).size()
print(ordinary.sum(), complete.sum())
print(complete.loc[complete.index.isna()].tolist())`, `5755 6000
[245]`, "python"),
    p("The two groupby calls differ only in their handling of missing keys. The first print sums group sizes. The last finds the missing group label in the index, the sequence identifying output rows. That reveals exactly which group accounts for the discrepancy.", "Hai dòng groupby chỉ khác cách xử lý khoá thiếu. Dòng in đầu cộng kích thước các nhóm, còn dòng cuối tìm nhãn nhóm bị thiếu trong chỉ mục, tức dãy nhãn nhận diện các hàng kết quả. Nhờ vậy mình kiểm được nhóm nào giải thích sự chênh lệch."),
    h("Attach person-level information without losing bookings", "Ghép theo người mà vẫn giữ từng lượt"),
    p("The desk now wants to know how often each person booked during the entire export period. We’ll reduce each person’s bookings to one row, then attach that count to every slip. This is a retrospective report, so the count can include bookings created after the one we are examining.", "Bây giờ người trực muốn biết mỗi người đã đặt bao nhiêu lần trong toàn bộ bản xuất. Với mỗi mã người dùng, mình gom tất cả lượt của họ thành một hàng, rồi gắn số đếm ấy vào từng phiếu. Đây là báo cáo sau khi kỳ quan sát kết thúc, nên số đếm có thể bao gồm cả những lượt được tạo sau phiếu đang xem."),
    p("Take three slips, two for person A and one for person B. If every slip on the left matches every slip for that person on the right, each of A’s two slips finds two matches, producing four rows. B contributes one, giving five in total. Look at the first pair of bars to see where the extra rows come from.", "Hãy lấy ví dụ ba phiếu, hai phiếu của người A và một phiếu của người B. Nếu ghép từng phiếu bên trái với mọi phiếu cùng người bên phải, hai phiếu của A mỗi phiếu gặp hai bản, tạo ra 4 dòng. B có một dòng, nên tổng mới là 5. Nhìn vào cặp cột đầu để thấy ai gây ra phần tăng thêm."),
    hinh({"x": [0, 6], "y": [0, 5], "truc": ["Person", "Người", "Rows", "Dòng"], "tenX": [[1.5, ["A", "A"]], [4.5, ["B", "B"]]], "ve": [{"cot": [[1, 2], [4, 1]], "mau": "xanh", "be": 0.7}, {"cot": [[2, 4], [5, 1]], "mau": "cam", "be": 0.7}]}, "The pairs represent A and B. Orange counts rows after joining two detailed tables.", "Cặp đầu là A, cặp sau là B. Màu cam đếm số dòng sau khi ghép hai bảng chi tiết."),
    p("To preserve three slips, the right side needs one row saying A booked twice and another saying B booked once. This is a many-to-one join because several left rows can match the same right row. When keys repeat on both sides, a many-to-many join can expand the row count rapidly.", "Để giữ ba phiếu, bên phải chỉ cần một dòng ghi A có 2 lượt và một dòng ghi B có 1 lượt. Kiểu ghép này gọi là nhiều với một, vì nhiều dòng bên trái có thể cùng tìm tới một dòng bên phải. Khi cả hai bên cùng lặp khoá, ta có quan hệ nhiều với nhiều và số dòng có thể tăng rất nhanh."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
people = d.groupby("user_id", as_index=False).agg(
    total_bookings=("booking_id", "size")
)
joined = d.merge(people, on="user_id", how="left", validate="many_to_one", indicator=True)
print(len(people), people.user_id.is_unique)
print(joined.shape, joined.booking_id.is_unique)
print(joined["_merge"].value_counts().to_dict())
print(joined[["booking_id", "user_id", "total_bookings"]].head(3).to_string(index=False))`, `700 True
(6000, 17) True
{'both': 6000, 'left_only': 0, 'right_only': 0}
 booking_id  user_id  total_bookings
          1      649              10
          2      218              15
          3      206               5`, "python"),
    p("The first lines read and group by user_id to build people. merge uses the key named in on. The left join keeps every booking from the left table even if a person is missing from the lookup. validate requires each right-side key to occur at most once and stops the join if that condition fails.", "Phần đầu đọc và gom theo user_id để tạo bảng people. merge ghép theo tên khoá ghi trong on, còn how=\"left\" giữ mọi lượt ở bảng bên trái kể cả khi người đó không có trong bảng phụ. validate yêu cầu mỗi mã bên phải chỉ xuất hiện một lần, nếu không pandas sẽ dừng phép ghép."),
    p("The indicator option adds a column called _merge describing where each row found a match. The first prints check the number of people, output dimensions and booking ID uniqueness. The next counts match statuses, and the last displays three records for checking the attached totals.", "Tuỳ chọn indicator thêm cột mang tên _merge cho biết mỗi dòng tìm thấy ở phía nào. Hai dòng in đầu kiểm số người, kích thước bảng ghép và tính duy nhất của mã lượt. Dòng tiếp đếm nguồn của các hàng, còn dòng cuối cho xem 3 lượt để kiểm xem số đếm theo người đã được gắn đúng chỗ chưa."),
    p("What if the user ID is missing? In an ordinary SQL join, two null keys do not match. Pandas merge matches them even in an inner join. If both tables have a single row with a missing ID, the booking on the left could inherit someone else’s history. I’d count and set aside rows with missing keys before joining.", "Còn nếu thiếu mã người dùng thì sao? Trong phép nối SQL thông thường, 2 khoá trống không khớp nhau, nhưng merge của pandas lại ghép chúng, kể cả khi dùng inner. Nếu cả hai bảng đều có một dòng thiếu mã, phiếu bên trái có thể nhận nhầm lịch sử của người khác. Mình sẽ đếm rồi tách riêng các dòng thiếu khoá trước khi ghép."),
    p("When the lookup already uses user_id as its index, join can match a left-side user_id column against the right-side row labels. This is convenient for a reusable lookup. Either way, state the key explicitly so readers do not have to infer it from matching column names.", "Nếu bảng phụ đã đặt user_id làm chỉ mục, join cho phép lấy cột user_id bên trái đối chiếu với nhãn hàng bên phải. Cách này tiện khi mình đã có bảng tra cứu dùng lại nhiều lần. Dù chọn cách nào, hãy ghi rõ khoá để người đọc không phải suy đoán từ các tên cột trùng nhau."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
lookup = d.groupby("user_id").size().rename("total_bookings")
result = d.join(lookup, on="user_id", validate="many_to_one")
print(result.total_bookings.head(3).tolist())
print(int((lookup * lookup).sum()))
print(result.booking_id.equals(d.booking_id))`, `[10, 15, 5]
57234
True`, "python"),
    p("The lookup line creates counts indexed by user ID and rename supplies the new column name. join looks up each left-side ID and preserves booking order. The middle print predicts the size of a detailed self-join. Someone with two bookings would contribute two times two rows, someone with three would contribute three times three.", "Dòng lookup tạo dãy số đếm có nhãn là mã người, rồi rename đặt tên cho cột sắp ghép. join tra theo cột bên trái và giữ thứ tự phiếu. Dòng in giữa tính số dòng nếu ghép hai bảng chi tiết với nhau, vì người có 2 lượt sẽ đóng góp 2 nhân hai dòng, người có 3 lượt đóng góp 3 nhân 3."),
    p("The final check compares the entire ID sequence. A row count alone could miss one lost booking balanced by one duplicate. Comparing IDs exposes both problems.", "Dòng cuối kiểm cả thứ tự mã sau khi ghép. Nếu chỉ so tổng số dòng, ta vẫn có thể bỏ sót một phiếu bị mất và một phiếu khác bị nhân đôi. Kiểm từng mã giúp phát hiện cả hai chuyện ấy."),
    loi("Using total_bookings as a habit feature would leak future information. At booking time, count only earlier events and check when their outcomes became available if you also count absences.", "Đưa total_bookings vào mô hình vì thấy nó mô tả thói quen người dùng sẽ làm rò rỉ thông tin tương lai. Khi dự báo tại lúc đặt, ta cần đếm riêng những lượt đã xảy ra trước thời điểm ấy và kiểm thời điểm biết kết quả nếu đếm cả lượt vắng."),
    p("A language model application may store several messages per conversation. Joining multiple ratings for the same conversation can repeat every message once per rating. Aggregate at the required level before computing the overall score.", "Trong hệ thống dùng mô hình ngôn ngữ, bảng hội thoại có thể chứa nhiều tin nhắn cho mỗi mã cuộc trò chuyện. Nếu ghép thêm nhiều đánh giá cho cùng cuộc trò chuyện, mỗi tin nhắn có thể bị lặp theo số đánh giá. Hãy tổng hợp ở cấp độ cần thiết trước khi tính điểm chung."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Build a lookup by role with booking and absence counts. Simulate an incomplete export by removing staff, then left-join the lookup to the original bookings.", "Lập bảng tra cứu theo vai trò chứa số lượt và số lượt vắng. Giả sử bản xuất phụ thiếu nhóm nhân viên, hãy bỏ nhóm ấy rồi ghép lại với bảng gốc bằng phép ghép trái."],
    ["Count unmatched bookings and compare with a join retaining only matching rows. Check distinct booking IDs for duplication.", "Đếm số phiếu không tìm thấy thông tin và so với phép ghép chỉ giữ các dòng khớp. Kiểm số mã duy nhất để biết liệu có phiếu nào bị nhân đôi không."],
  ],
  giai: [
    p("The lookup groups by role and then excludes staff. Both joins use the same key and check right-side uniqueness. The left join preserves staff bookings with missing values, while the inner join excludes them. The difference equals the size of the omitted group.", "Bảng phụ được gom theo vai trò rồi bỏ staff. Hai phép ghép dùng cùng khoá và kiểm tính duy nhất bên phải. Phép ghép trái giữ các phiếu nhân viên với ô trống, còn phép ghép trong loại chúng, nên chênh lệch bằng số lượt của nhóm bị thiếu."),
    p("The loop changes only the join type. The difference between 6,000 and 4,854 is 1,146 staff bookings, exactly the number of unmatched slips in the left join. If the number of distinct IDs fell below the row count, I’d inspect the keys again before using the report.", "Ở lời giải, vòng lặp chỉ đổi kiểu ghép, nên ta có thể đọc ngay chênh lệch giữa 6.000 và 4.854 là 1.146 phiếu nhân viên. Con số này trùng với số phiếu thiếu thông tin bên trái. Nếu số mã riêng biệt nhỏ hơn số dòng, mình sẽ quay lại kiểm khoá trước khi dùng báo cáo."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
r = d.groupby("role", as_index=False).agg(
    bookings=("booking_id", "size"), missed=("no_show", "sum")
)
r = r.loc[r.role != "staff"]
for how in ["left", "inner"]:
    x = d.merge(r, on="role", how=how, validate="many_to_one")
    print(how, len(x), x.booking_id.nunique(), x.bookings.isna().sum())`, `left 6000 6000 1146
inner 4854 4854 0`, "python"),
  ],
  tuKiem: [
    [["How do size and count differ?", "size và count khác nhau ở đâu?"], ["size counts every row in the group. count includes only observed values in the selected column.", "size đếm mọi dòng trong nhóm. count chỉ đếm các giá trị có mặt ở cột đang xét."]],
    [["Why check uniqueness on the lookup side?", "Vì sao cần kiểm tính duy nhất của bảng phụ?"], ["A repeated lookup key can create several copies of one booking. Checking uniqueness catches the problem before the join.", "Một khoá lặp bên phải có thể tạo nhiều bản sao của cùng phiếu. Kiểm tính duy nhất giúp phát hiện lỗi trước khi ghép."]],
    [["Does a left join always preserve row count?", "Ghép trái có luôn giữ nguyên số dòng không?"], ["It retains every left row but can multiply rows when several matches exist. Each right-side key must occur at most once to preserve the count.", "Nó giữ mọi dòng bên trái nhưng có thể nhân dòng khi gặp nhiều kết quả khớp. Cần thêm điều kiện mỗi khoá bên phải có tối đa một bản."]],
    [["Why might absence rates by role differ from rates by person?", "Tại sao tỷ lệ vắng theo vai trò khác tỷ lệ theo người?"], ["Booking-level rates give frequent bookers more weight. Averaging individual rates gives each person equal influence.", "Tỷ lệ theo lượt cho người đặt nhiều lần trọng lượng lớn hơn. Nếu tính trung bình các tỷ lệ từng người, mỗi người đóng góp ngang nhau."]],
  ],
  phongVan: [
    [["How would you investigate a jump in row count after a join?", "Bạn điều tra báo cáo tăng số dòng sau khi ghép ra sao?"], ["“I’d inspect record counts per key on both sides and manually count matches for a repeated key. Then I’d confirm the intended level of detail and aggregate the lookup before joining again.”", "“Tôi kiểm số bản ghi theo từng khoá ở hai bên và chọn một khoá bị lặp để tính tay số cặp. Sau đó tôi xác nhận cấp độ mong muốn rồi gom bảng phụ trước khi ghép lại.”"]],
    [["Would you use total bookings per person to predict absence?", "Bạn có dùng tổng lượt theo người để dự báo vắng không?"], ["“I’d use only counts available at prediction time. A full-period total can include future events, so I’d build chronological histories and manually verify several users.”", "“Tôi chỉ dùng số lượt đã biết tại thời điểm dự báo. Tổng cả kỳ có thể chứa lượt tương lai, nên tôi sẽ dựng lịch sử theo thời gian và kiểm vài người bằng tay.”"]],
  ],
  tiep: link("machine-learning", "ml-5-1-train-test-split", "5.1 — Train/test split and why it matters", "5.1 — Chia train/test và vì sao nó quan trọng"),
  lien: [
    link("statistics-data-science", "stats-ds-2-5-eda-sql", "2.5 — EDA in SQL with PostgreSQL and DuckDB", "2.5 — EDA bằng SQL với PostgreSQL và DuckDB"),
    link("machine-learning", "ml-5-4-data-leakage", "5.4 — Data leakage: the mistake that inflates every metric", "5.4 — Rò rỉ dữ liệu: lỗi làm mọi chỉ số bị thổi phồng"),
  ],
});
