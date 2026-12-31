import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["A colleague cleans the LabFlow table by dropping every row with a blank. The resulting model predicts that everyone arrives and earns a perfect score. This lesson traces the missing bookings, shows how to handle different kinds of blanks and helps you decide when two similar records really represent a duplicated booking.", "Một đồng đội làm sạch bảng LabFlow bằng cách bỏ mọi dòng có ô trống. Sau đó mô hình đoán ai cũng tới phòng và được chấm đúng tuyệt đối. Bài này giúp bạn lần lại những lượt đã biến mất, chọn cách xử lý từng loại thiếu và nhận ra lúc nào hai dòng giống nhau thật sự là 1 lượt đặt bị ghi hai lần."],
  noiDung: [
    h("A blank can carry information", "Một ô trống có thể là câu trả lời"),
    p("Open the data from lesson 0.1 and find bookings three and five. Booking three lacks a device name but used the room for 135 minutes. Booking five has a device name but no duration because the person missed the session. Review how both columns are generated in " + duLieu[0], "Mở bộ dữ liệu ở bài 0.1 và tìm 2 lượt có mã 3 và 5. Lượt 3 thiếu tên thiết bị nhưng vẫn dùng phòng 135 phút. Lượt 5 có tên thiết bị nhưng thiếu thời gian dùng vì người đặt vắng. Xem lại cách sinh hai cột ở " + duLieu[1]),
    p("For predicting absences we need both records. To estimate duration among people who attend, we have a reason to exclude booking five from that training set. Before changing a blank, ask whether it belongs to an input or to the outcome we want to learn.", "Nếu đang đoán ai sẽ vắng, ta cần giữ cả hai lượt. Nếu muốn ước lượng thời lượng cho những người đã tới, mình có lý do để bỏ lượt 5 khỏi tập học của bài toán ấy. Vậy trước khi sửa một ô, hãy hỏi nó thiếu ở đầu vào hay ở kết quả cần học."),
    p("Look at the two bars. Each counts blanks in a field, and a booking can contribute to both. Adding the heights to estimate how many rows would be removed could count one booking twice.", "Hãy nhìn hai cột trong hình. Mỗi cột đếm số ô thiếu trong 1 trường, nên 1 lượt có thể góp vào cả hai cột. Nếu cộng hai chiều cao để suy ra số lượt phải bỏ, ta có thể đếm cùng 1 lượt hai lần."),
    hinh({"x": [0, 3], "y": [0, 1250], "truc": ["Column", "Cột", "Missing", "Ô thiếu"], "tenX": [[1, ["Device", "Thiết bị"]], [2, ["Duration", "Phút dùng"]]], "ve": [{"cot": [[1, 245], [2, 1124]], "be": 0.7, "mau": "xanh"}]}, "Device names are missing 245 times and actual durations 1,124 times.", "Thiếu tên thiết bị ở 245 lượt và thiếu phút sử dụng ở 1.124 lượt."),
    p("The second bar matches the total number of absences. We want a stronger check at the row level because matching counts can conceal different positions. For classification this check also reveals that using minutes_used as an input would give away the answer.", "Cột thứ 2 cao đúng bằng số lượt vắng. Mình muốn kiểm mạnh hơn bằng cách so từng dòng, vì hai cột có cùng số ô thiếu chưa chắc thiếu ở cùng vị trí. Với bài phân loại, phát hiện này còn cho thấy dùng minutes_used làm đầu vào sẽ tiết lộ đáp án."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
missing = d[["device", "minutes_used"]].isna()
print(missing.sum().to_dict())
print(missing.all(axis=1).sum(), missing.any(axis=1).sum())
print(missing.minutes_used.equals(d.no_show.eq(1)))
kept = d.dropna()
print(len(kept), kept.no_show.value_counts().to_dict())`, `{'device': 245, 'minutes_used': 1124}
44 1325
True
4675 {0: 4675}`, "python"),
    p("The read loads the whole table and isna produces a two-column table of boolean flags. The first sum counts missing cells in each column. The next line uses all for bookings missing both fields and any for those missing at least one, reducing across each row.", "Dòng đọc lấy cả bảng, rồi isna trả về bảng đúng sai cho hai cột. Lệnh sum đầu đếm số ô thiếu mỗi cột. Dòng tiếp theo dùng all để tìm lượt thiếu cả hai trường và any để tìm lượt thiếu ít nhất 1 trường, mỗi lần đều rút gọn theo hàng."),
    p("The equals call compares the missing-duration flag with the condition that the label is one. Then dropna removes rows missing any field. The final print shows that only label zero survives. The model at the start earned a perfect score because every absence had been removed before evaluation.", "Dòng equals so cờ thiếu phút với điều kiện nhãn bằng 1. Sau đó dropna bỏ các dòng có ô thiếu ở bất kỳ cột nào, rồi dòng in cuối cho thấy chỉ còn nhãn 0. Mô hình ở đầu bài được chấm tuyệt đối vì toàn bộ những người vắng đã bị loại trước khi chấm."),
    p("Here 44 bookings lack both a device and a duration. Adding 245 and 1,124 counts those 44 twice, so subtracting 44 leaves 1,325 bookings with at least one missing field. That explains why dropping every incomplete row leaves only 4,675 bookings.", "Trong bảng này có 44 lượt thiếu cả thiết bị lẫn phút sử dụng. Nếu cộng 245 với 1.124, mình đếm 44 lượt ấy hai lần, nên phải trừ đi 44 để còn 1.325 lượt có ít nhất một ô thiếu. Đó cũng là lý do sau khi bỏ mọi dòng thiếu, bảng chỉ còn 4.675 lượt."),
    h("Preserve what we do not know", "Giữ thông tin về điều mình chưa biết"),
    p("For device we can preserve the row and use a separate value such as unknown. That works for this report because none of the device names is already unknown. With another dataset, check whether that word already has a business meaning.", "Với device, ta có thể giữ dòng và dùng giá trị riêng như unknown để biểu diễn tình trạng chưa biết. Đây là lựa chọn cho bản báo cáo này, vì các tên thiết bị có sẵn đều khác unknown. Với bảng khác, hãy kiểm xem chữ đó đã mang ý nghĩa nghiệp vụ nào chưa."),
    p("For a numeric field missing because of a sensor failure, we might fill in the training median and add a missingness flag. This replacement is called imputation. Learning the median from the full table would let future observations influence earlier inputs, introducing leakage.", "Nếu một cột số bị thiếu do máy đo hỏng, ta có thể cân nhắc điền trung vị từ tập học và thêm cờ báo thiếu. Điền giá trị như vậy gọi là bù dữ liệu thiếu. Nếu học trung vị từ toàn bộ bảng, các lượt tương lai sẽ góp phần quyết định giá trị dùng trong quá khứ, gây rò rỉ."),
    p("Here minutes_used is the target for regression. Filling in its missing cells with a median would manufacture answers. Treating absences as zero can make sense for total usage across all bookings, but give that quantity its own column name so readers understand the denominator.", "Riêng minutes_used là kết quả cần dự báo trong bài hồi quy, nên điền trung vị vào ô thiếu sẽ tự chế ra đáp án. Khi tính tổng thời gian sử dụng trên mọi lượt, coi buổi vắng là 0 phút có thể hợp lý, nhưng hãy đặt tên riêng cho cột ấy để người đọc hiểu mẫu số."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
d["device_missing"] = d.device.isna()
d["device"] = d.device.fillna("unknown")
usage = d.dropna(subset=["minutes_used"])
print(d.device_missing.sum(), d.device.isna().sum())
print(len(usage), usage.no_show.sum())
print(round(usage.minutes_used.mean(), 2))
print(round(d.minutes_used.fillna(0).mean(), 2))`, `245 0
4876 0
80.25
65.21`, "python"),
    p("After loading the data, we record missing positions before filling them. fillna returns the completed series and assignment puts it back into the table. The subset argument requires only a recorded duration, preserving attendees who have no device name in the regression table.", "Sau khi đọc, dòng đầu ghi lại vị trí thiếu trước lúc điền. Dòng fillna tạo dãy đã điền và phép gán đưa dãy ấy về bảng. Dòng subset chỉ yêu cầu có số phút dùng, nhờ thế những người tới mà thiếu thiết bị vẫn được giữ trong bảng hồi quy."),
    p("The first two prints check missing counts and retained bookings. The last two report average duration among attendees and across all reservations. The total minutes stay constant, but the denominator rises from 4,876 to 6,000 and the average falls.", "Hai dòng in đầu kiểm số ô và số lượt còn lại. Hai dòng sau tính thời lượng trung bình trên người tới và trên toàn bộ lượt đặt. Cùng một tổng phút nhưng khi mẫu số tăng từ 4.876 lên 6.000, kết quả giảm xuống."),
    h("Edit the intended table in pandas 3", "Sửa đúng bảng trong pandas 3"),
    p("Selecting a column and then assigning to part of it through a second selection can trigger a ChainedAssignmentError warning in pandas 3 while leaving the table untouched. Copy-on-Write lets objects share data when reading but separates modified values on write. Use one loc operation to identify both the rows and the column in the intended table.", "Nếu lấy một cột rồi sửa một phần của cột ấy qua hai lần chọn liên tiếp, pandas 3 có thể cảnh báo ChainedAssignmentError và bảng gốc không đổi. Cơ chế Copy-on-Write cho phép các đối tượng dùng chung dữ liệu khi đọc nhưng tách phần bị sửa khi ghi. Hãy dùng một lần chọn bằng loc để chỉ rõ hàng và cột trong bảng cần cập nhật."),
    p("Suppose we want to inspect three rows and replace the missing device in a trial table. Watch the third entry before and after the change. The larger table should retain the blank so we can still compare it with the source.", "Chẳng hạn, mình muốn kiểm ba dòng đầu rồi thay ô thiết bị thiếu trong bản thử. Hãy nhìn vị trí thứ 3 trong danh sách trước và sau khi sửa. Bảng lớn vẫn phải giữ ô thiếu để chúng ta còn đối chiếu được với nguồn."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv")
trial = d.iloc[:3].copy()
trial.loc[trial.device.isna(), "device"] = "unknown"
print(trial.device.tolist())
print(d.device.iloc[:3].isna().tolist())
trial["created_at"] = pd.to_datetime(trial.created_at, format="%Y-%m-%d %H:%M")
print(trial.created_at.dt.hour.tolist())`, `['workstation', 'laser', 'unknown']
[False, False, True]
[7, 8, 9]`, "python"),
    p("The copy call explicitly creates a working table. loc uses a condition for rows and the name device for the column. The prints confirm that only the trial was filled. Then to_datetime parses year, month, day, hour and minute, and dt.hour extracts the hour to verify the interpretation.", "Dòng copy tạo bản thử rõ ràng, còn loc dùng điều kiện ở phần hàng và tên device ở phần cột. Hai dòng in xác nhận chỉ bản thử được điền. Sau đó to_datetime đọc thời gian theo mẫu năm, tháng, ngày, giờ và phút, rồi thuộc tính dt.hour lấy giờ để kiểm cách diễn giải."),
    p("For a numeric column arriving as text, I would try to_numeric and inspect unparseable values before deciding how to repair them. For identifiers, preserving text may matter more than arithmetic. Type normalization starts with the meaning of the field and only then moves to conversion.", "Với cột số xuất hiện dưới dạng chữ, mình sẽ thử chuyển bằng to_numeric và xem những giá trị nào không đọc được trước khi quyết định sửa. Với mã định danh, giữ dạng chữ có thể quan trọng hơn phép tính. Việc chuẩn hoá kiểu bắt đầu từ ý nghĩa của cột, sau đó mới tới hàm chuyển đổi."),
    h("Do matching slips represent the same booking?", "Hai phiếu giống nhau có phải 1 lượt?"),
    p("Imagine someone reserving two rooms at the same time for two groups. Both bookings have identical lengths and headcounts. Checking only those fields would make one look like a duplicate. In LabFlow, booking_id is the business key, the information identifying a distinct booking.", "Ví dụ người dùng đặt hai phòng cùng giờ cho hai nhóm, cả hai lượt đều có cùng thời lượng và số người. Nếu chỉ kiểm hai cột đó, ta sẽ tưởng một dòng bị lặp. Với LabFlow, booking_id mới là khoá nghiệp vụ, tức thông tin giúp nhận diện từng lượt riêng biệt."),
    p("Let’s append a copy of booking two to the first three rows. Look at the center bar where one ID occurs twice and compare it with the two neighboring IDs. We can inspect all fields before deciding whether to remove the extra record.", "Mình cố ý chép thêm lượt thứ 2 vào cuối ba dòng đầu. Hãy nhìn cột giữa của hình, nơi 1 mã xuất hiện hai lần, rồi so với 2 mã bên cạnh. Đây là trường hợp có thể kiểm từng trường trước khi quyết định bỏ bản sao."),
    hinh({"x": [0, 4], "y": [0, 3], "truc": ["Booking ID", "Mã lượt", "Rows", "Số dòng"], "ve": [{"cot": [[1, 1], [2, 2], [3, 1]], "be": 0.7, "mau": "xanh"}]}, "Four records represent three distinct booking IDs.", "Bốn dòng nhưng chỉ có ba mã lượt riêng biệt."),
    p("If two records share an ID but disagree on time, we need to know whether one is a valid revision or a join error. Without reliable update order, keeping the last record depends only on file position. For exact copies we can remove redundant rows and check uniqueness again.", "Nếu hai bản cùng mã nhưng khác thời gian, ta cần biết đó là bản sửa hợp lệ hay lỗi ghép dữ liệu. Không có thứ tự cập nhật đáng tin cậy thì việc giữ dòng cuối chỉ dựa vào vị trí trong tệp. Với bản sao giống hệt, ta có thể bỏ dòng lặp và kiểm lại tính duy nhất."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv").iloc[:3]
raw = pd.concat([d, d.iloc[[1]]], ignore_index=True)
repeated = raw.duplicated(subset=["booking_id"], keep=False)
print(raw.loc[repeated, "booking_id"].tolist())
clean = raw.drop_duplicates()
print(len(raw), len(clean), clean.booking_id.is_unique)`, `[2, 2]
4 3 True`, "python"),
    p("concat appends a row and assigns fresh row labels. duplicated with keep=False marks both occurrences of the same ID, so the print shows two copies of 2. drop_duplicates compares all columns by default, and the final check confirms three distinct bookings.", "Dòng concat ghép thêm một hàng và tạo nhãn hàng mới. duplicated với keep=False đánh dấu cả hai bản cùng mã, nên dòng in hiện hai lần số 2. drop_duplicates mặc định so toàn bộ cột, rồi dòng cuối kiểm còn 3 lượt và mỗi mã chỉ xuất hiện một lần."),
    loi("Dropping repeated durations on the assumption that someone clicked twice would remove many legitimate bookings. Check the key and record contents first, then log how many rows were removed so another person can reconstruct the decision.", "Bỏ mọi dòng trùng thời lượng vì nghĩ người dùng bấm hai lần sẽ làm mất nhiều lượt hợp lệ. Hãy kiểm khoá và nội dung trước, rồi ghi lại số dòng bị bỏ để người kiểm sau có thể dựng lại quyết định."),
    p("In ML, copies spanning training and test sets can inflate scores. For a language assistant, identical questions in different contexts may require different answers, so the record key needs to reflect that context too.", "Trong ML, bản sao nằm ở cả tập học và tập kiểm có thể khiến điểm đẹp hơn thực tế. Với trợ lý ngôn ngữ, hai câu hỏi giống chữ nhưng khác ngữ cảnh có thể cần hai câu trả lời khác nhau, nên khoá nhận diện cũng phải phản ánh ngữ cảnh ấy."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Take the first six bookings, copy booking three once and add another version with four people. Count exact duplicates and identify IDs with multiple versions.", "Lấy 6 lượt đầu, chép lượt thứ 3 thêm một lần và tạo thêm một bản khác của lượt thứ 3 với số người đổi thành 4. Đếm dòng trùng hoàn toàn và mã có nhiều bản."],
    ["Remove exact copies and retain conflicting versions for review. Print their group sizes and explain why the correct one is still unknown.", "Bỏ bản sao giống hệt, giữ lại các bản mâu thuẫn để đối chiếu. In số người của từng bản còn lại và giải thích vì sao chưa thể chọn bản đúng."],
  ],
  giai: [
    p("The changed version uses assign to preserve the other fields. After removing the exact copy, ID three still appears twice. The last line exposes two different group sizes without evidence about which edit came later.", "Bản đổi số người được tạo bằng assign để giữ nguyên các trường khác. Sau khi bỏ bản giống hệt, mã 3 vẫn xuất hiện hai lần. Dòng cuối cho thấy hai số người khác nhau mà không có thông tin về lần sửa nào mới hơn."),
    chay(`import pandas as pd
d = pd.read_csv("bookings.csv").iloc[:6]
one = d.iloc[[2]]
raw = pd.concat([d, one, one.assign(group_size=4)], ignore_index=True)
print(raw.duplicated().sum())
clean = raw.drop_duplicates()
conflict = clean.duplicated("booking_id", keep=False)
print(clean.loc[conflict, ["booking_id", "group_size"]].to_string(index=False))`, `1
 booking_id  group_size
          3           1
          3           4`, "python"),
  ],
  tuKiem: [
    [["When should we drop bookings missing minutes_used?", "Khi nào nên bỏ lượt thiếu minutes_used?"], ["For predicting attended-session duration we need observed targets. For predicting absences those missing durations correspond to important labels.", "Khi học thời lượng cho những buổi có người tới, ta cần đáp án thời lượng. Với bài đoán vắng, các lượt thiếu phút lại chứa những nhãn quan trọng."]],
    [["Why retain a missing-device flag after filling?", "Cờ thiếu thiết bị có ích gì sau khi điền?"], ["It identifies replaced values. That lets us inspect model performance separately on bookings with missing equipment data.", "Nó cho biết giá trị nào được thay thế. Nhờ đó ta có thể kiểm riêng chất lượng dự đoán trên các lượt thiếu thiết bị."]],
    [["Why use loc for updates?", "Tại sao dùng loc để sửa bảng?"], ["One selection identifies both rows and columns. This avoids assigning through an intermediate object in pandas 3.", "Một lần chọn xác định cả hàng lẫn cột cần sửa. Cách này tránh phép gán qua đối tượng trung gian trong pandas 3."]],
    [["Does keep=False delete every duplicate?", "keep=False có xoá mọi bản trùng không?"], ["In duplicated it flags every member of a repeated group. We still need to decide how to handle those rows.", "Trong duplicated, nó chỉ đánh dấu tất cả bản thuộc nhóm lặp. Ta vẫn cần quyết định cách xử lý các dòng được đánh dấu."]],
  ],
  phongVan: [
    [["What do you do when one ID has conflicting values?", "Bạn làm gì khi cùng mã có hai giá trị khác nhau?"], ["“I’d retain both while checking the source and update order. If validity remains uncertain, I’d set the case aside from training until it is resolved.”", "“Tôi giữ cả hai để kiểm nguồn và thứ tự cập nhật. Nếu chưa biết bản nào hợp lệ, tôi tách trường hợp đó khỏi tập học cho tới khi có câu trả lời.”"]],
    [["How would you explain a perfect score after cleaning?", "Bạn giải thích điểm tuyệt đối sau khi làm sạch thế nào?"], ["“I’d compare class counts before and after each filter. If dropping blanks removed absences, the perfect score only shows that the model guessed the sole remaining class.”", "“Tôi sẽ so số nhãn trước và sau mỗi bước lọc. Nếu nhãn vắng biến mất khi bỏ ô thiếu, điểm tuyệt đối chỉ nói rằng mô hình đoán đúng lớp duy nhất còn lại.”"]],
  ],
  tiep: link("machine-learning", "ml-4-3-bien-doi-loc", "4.3 — Filtering, selecting and transforming", "4.3 — Lọc, chọn và biến đổi dữ liệu"),
  lien: [
    link("statistics-data-science", "stats-ds-2-3-du-lieu-thieu", "2.3 — Missing data: MCAR, MAR, MNAR and what to do about each", "2.3 — Dữ liệu thiếu: MCAR, MAR, MNAR và xử lý từng loại"),
  ],
});
