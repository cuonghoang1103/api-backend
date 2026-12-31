import { bai, h, p, loi, soDo, chay, link } from './_chung.mjs';

const data = link("mlops-llmops", "mlops-0-1-cai-dat", "0.1 — The lab: Docker Compose with MLflow, S3-compatible object storage, PostgreSQL, Prometheus/Grafana — and a GPU if you have one", "0.1 — Phòng lab: Docker Compose gồm MLflow, kho đối tượng tương thích S3, PostgreSQL, Prometheus/Grafana — và GPU nếu có");

export default bai({
  lead: ["A new feature pushes LabFlow's September AUC close to 0.8. The feature is just a user's historical absence rate, and the training split still ends in August. You will reconstruct what the service actually knew at each booking and separate the effect of future bookings from the effect of seeing the answer itself.","Đặc trưng mới đẩy AUC tháng 9 của LabFlow lên gần 0,8. Đặc trưng chỉ là tỷ lệ vắng trong lịch sử người dùng, tập học vẫn kết thúc vào tháng 8. Bạn sẽ dựng lại những gì dịch vụ thật sự biết tại từng lượt đặt rồi tách ảnh hưởng của lượt đặt tương lai khỏi ảnh hưởng của chính đáp án."],
  noiDung: [
    h("The history table has two clocks", "Bảng lịch sử có hai đồng hồ"),
    p("A user books at 09:00 on Monday for a session on Friday. At noon on Tuesday the same person books another room. The Monday booking belongs to the past, but the result of Friday's session is still in the future. Counting that result on Tuesday gives the model information no live caller could have supplied.", "Một người đặt lúc 09:00 thứ Hai cho buổi thứ Sáu. Trưa thứ Ba người ấy lại đặt phòng khác. Lượt đặt thứ Hai thuộc quá khứ nhưng kết quả buổi thứ Sáu vẫn ở tương lai. Tính kết quả ấy vào thứ Ba là cho model thông tin chẳng bên gọi trực tiếp nào cung cấp được."),
    p("A point-in-time correct join attaches only information available at the moment of the decision. Distinguish the time an event happened from the time the service could read it. An attendance result might be recorded at the end of a session and arrive in the feature table a few hours later.", "Phép ghép đúng thời điểm (point-in-time correct join) chỉ gắn thông tin đã có lúc ra quyết định. Bạn phân biệt thời điểm sự kiện xảy ra với lúc dịch vụ đọc được nó. Kết quả điểm danh có thể được ghi cuối buổi rồi vài giờ sau mới tới bảng đặc trưng."),
    soDo("A[Booking time] --> B[Find available results] --> C[Compute history] --> D[Score booking] --> E[Wait for label]", "A[Giờ đặt] --> B[Tìm kết quả đã có] --> C[Tính lịch sử] --> D[Chấm lượt đặt] --> E[Đợi nhãn]"),
    h("What exactly leaks?", "Thứ gì bị rò rỉ?"),
    p("Label leakage occurs when a feature gives the learner information about the outcome that would be unavailable when making the prediction. The Machine Learning lesson linked below covers the general problem. Here the subtlety is that a valid label from another booking can still be unavailable at the relevant time.", "Rò rỉ nhãn (label leakage) xảy ra khi đặc trưng cho thuật toán thông tin về kết quả mà tới lúc dự đoán nó chưa thể có. Bài Machine Learning bên dưới giải thích vấn đề chung. Điểm khó ở đây là nhãn hợp lệ của lượt khác vẫn có thể chưa tới đúng lúc cần dùng."),
    p("The generator in the opening lab updates the user's counters immediately after drawing each label. That means past_no_show_rate excludes the current outcome but can include outcomes from sessions that have not yet happened. We can model a more realistic delay without changing the shared CSV.", "Bộ sinh ở lab đầu cập nhật bộ đếm ngay sau khi rút từng nhãn. Vì thế past_no_show_rate bỏ kết quả hiện tại nhưng có thể tính cả kết quả những buổi chưa diễn ra. Ta có thể mô phỏng độ trễ thực tế hơn mà không sửa CSV chung."),
    h("Give every result an availability time", "Gán thời gian sẵn sàng cho từng kết quả"),
    p("For this experiment suppose every outcome becomes available three hours after the nominal start, computed from booking time plus lead_hours. This is a simulated rule. It covers the longest three-hour session and deliberately ignores the rounding of the start time in the generator. A production feed should supply its own actual availability timestamp.", "Trong thí nghiệm này giả sử mọi kết quả có sau ba giờ tính từ giờ bắt đầu danh nghĩa, tức giờ đặt cộng lead_hours. Đây là quy tắc giả lập. Nó bao trùm buổi dài nhất ba giờ và chủ ý bỏ qua việc làm tròn giờ bắt đầu trong bộ sinh. Nguồn dữ liệu thật cần cung cấp thời điểm sẵn sàng thực tế của mình."),
    p("Sort the outcomes by ready before computing each user's expanding mean. An expanding mean gives the average over everything observed so far. The reset_index call removes the user level from the result so pandas can align the rates with the original event rows.", "Bạn sắp kết quả theo ready trước khi tính trung bình tích luỹ của từng người. Trung bình tích luỹ (expanding mean) lấy trung bình toàn bộ quan sát đến lúc đó. Lời gọi reset_index bỏ tầng người dùng khỏi kết quả để pandas căn tỷ lệ theo dòng sự kiện gốc."),
    p("The as-of join searches backward from each booking time for the last available event belonging to the same user. Both inputs must be sorted by their time keys. With the default comparison, a result ready at the exact booking time is included. A missing match gets a zero rate for this exercise.", "Phép ghép as-of tìm ngược từ giờ đặt tới sự kiện sẵn sàng gần nhất của cùng người. Cả hai đầu vào phải sắp theo khoá thời gian. Với phép so mặc định, kết quả có đúng giờ đặt được tính. Trong bài này, không tìm được kết quả thì gán tỷ lệ bằng không."),
    p("The final loop fits a separate logistic model for each column, keeping the training and September indices fixed. This matters because a model given all five columns at once could rely on several leaks. Testing one column at a time lets you see how much ranking information each calculation supplies on its own.", "Vòng cuối khớp một model logistic riêng cho từng cột, giữ nguyên chỉ mục tập học và tháng 9. Điều này quan trọng vì model nhận cả năm cột cùng lúc có thể dựa vào nhiều chỗ rò rỉ. Thử từng cột giúp bạn thấy mỗi phép tính riêng lẻ cung cấp bao nhiêu thông tin xếp hạng."),
    p("Use the dataset from "+data[0]+". Keep train.py and noshow.csv in the working directory. Save the example as check.py and run python check.py. The output below is standard output, with warnings and library logs on the error stream.", "Dùng bộ dữ liệu ở "+data[1]+". Đặt train.py và noshow.csv trong thư mục làm việc. Lưu ví dụ thành check.py rồi chạy python check.py. Phần kết quả dưới đây là đầu ra chuẩn, cảnh báo và nhật ký thư viện đi qua luồng lỗi."),
    chay(`from train import *

events = data[["user_id", "booked_at", "no_show"]].copy()
events["ready"] = events.booked_at + pd.to_timedelta(data.lead_hours + 3, unit="h")
events = events.sort_values("ready")
events["rate"] = events.groupby("user_id").no_show.expanding().mean().reset_index(level=0, drop=True)
joined = pd.merge_asof(data, events[["user_id", "ready", "rate"]],
                       left_on="booked_at", right_on="ready", by="user_id")
joined["rate"] = joined.rate.fillna(0)
joined["leak"] = data.groupby("user_id").no_show.transform("mean")
joined["past"] = data.past_no_show_rate
groups = data.groupby("user_id").no_show
joined["leak_excl"] = ((groups.transform("sum") - data.no_show) /
                       (groups.transform("size") - 1)).fillna(0)
joined["answer"] = data.groupby("user_id").no_show.cumsum() / (data.past_bookings + 1)
for col in ("rate", "past", "leak", "leak_excl", "answer"):
    x = joined[[col]]
    model = LogisticRegression().fit(x.loc[train.index], train.no_show)
    print(col, end=" ")
    report(model, joined.loc[sep.index], [col])`, `rate 2880 0.725 0.180 0.169
past 2880 0.727 0.175 0.169
leak 2880 0.778 0.177 0.169
leak_excl 2880 0.730 0.178 0.169
answer 2880 0.813 0.159 0.169`, 'python'),
    p("Read the five rows in loop order. Rate uses ready outcomes and past uses the generator’s immediate updates. Leak averages the whole file for each person, including the current answer. To isolate that answer, leak_excl subtracts the current label from the sum and one from the count. Answer takes a running average that includes the current booking.", "Bạn đọc năm dòng theo thứ tự vòng lặp. Rate dùng kết quả đã có còn past dùng cập nhật tức thì của bộ sinh. Leak lấy trung bình toàn tệp cho từng người, kể cả đáp án hiện tại. Để tách đáp án ấy, leak_excl trừ nhãn hiện tại khỏi tổng và bớt một khỏi số đếm. Answer lấy trung bình tích luỹ gồm lượt hiện tại."),
    p("The time-correct rate gives an AUC of 0.725. The full-file average raises it to 0.778 by mixing two leaks, future outcomes from other bookings and the current answer. Removing just that answer leaves 0.730. The running average that includes the answer reaches 0.813, particularly revealing for people with little history.", "Tỷ lệ đúng thời điểm cho AUC 0,725. Trung bình toàn tệp nâng lên 0,778 vì trộn hai kiểu rò rỉ, kết quả tương lai của lượt khác và đáp án lượt hiện tại. Bỏ riêng đáp án ấy thì còn 0,730. Trung bình tích luỹ chứa đáp án đạt 0,813, đặc biệt dễ lộ với người có ít lịch sử."),
    loi("A developer sorts by booking time and shifts the label by one row because yesterday's booking sounds historical. That prevents the current row from seeing its own answer but still exposes future attendance from earlier reservations.", "Lập trình viên sắp theo giờ đặt rồi dịch nhãn một dòng vì lượt hôm qua nghe đã là lịch sử. Việc ấy ngăn dòng hiện tại nhìn đáp án của mình nhưng vẫn lộ điểm danh tương lai từ lượt đặt trước."),
    h("What a production check must cover", "Phép kiểm khi chạy thật cần bao quát gì?"),
    p("A useful test changes an outcome that arrives tomorrow and verifies that today's features stay identical. Test a first-time user, two outcomes with the same timestamp and an event that arrives after a correction. If events can share a timestamp, define a stable tie rule or combine them before computing the rate.", "Phép kiểm hữu ích là đổi một kết quả tới ngày mai rồi xác minh đặc trưng hôm nay vẫn y nguyên. Bạn thử người mới, hai kết quả cùng thời điểm và sự kiện đến sau lần sửa. Nếu sự kiện có thể trùng giờ, định nghĩa quy tắc xử lý hoà ổn định hoặc gộp trước khi tính tỷ lệ."),
    p("The exercise keeps the original July and August labels for comparison. For an actual training run started on September 1, 348 of the 5,951 training bookings would still lack labels at midnight, counting the three results ready exactly at midnight as available. Apply an availability cutoff to the training labels as well, and keep enough time between training and evaluation for the intended comparison.", "Bài tập giữ nhãn tháng 7–8 gốc để so sánh. Với lượt học thật bắt đầu ngày 01/09, 348 trong 5.951 lượt học vẫn chưa có nhãn lúc 00:00 nếu tính ba kết quả tới đúng 00:00 là đã có. Bạn áp mốc sẵn sàng cả cho nhãn huấn luyện và chừa đủ thời gian giữa học và đánh giá cho phép so dự kiến."),
    h("Walk through two bookings by hand", "Tính tay hai lượt đặt"),
    p("Suppose a user has one completed visit and one later booking still awaiting attendance. At 10:00 the person books a third room. The only known outcome is attendance, so the available-history rate is zero out of one. At noon the second result arrives and records an absence. A fourth booking at 13:00 now sees one absence out of two.", "Giả sử một người đã hoàn thành một buổi và còn một lượt sau đó đang đợi điểm danh. Lúc 10:00 người ấy đặt phòng thứ ba. Kết quả duy nhất đã biết là có mặt nên tỷ lệ trên lịch sử sẵn có là không trên một. Đến trưa kết quả thứ hai tới và ghi vắng. Lượt đặt thứ tư lúc 13:00 giờ thấy một lượt vắng trên hai."),
    p("If a daily export replaces both feature values with one half, the afternoon row stays correct and the morning row silently changes. This is why comparing only the final history for each user can miss a leak. A good review samples decisions on both sides of the arrival time.", "Nếu bản xuất hằng ngày thay cả hai giá trị đặc trưng bằng một phần hai, dòng chiều vẫn đúng còn dòng sáng âm thầm đổi. Vì vậy chỉ so lịch sử cuối mỗi người có thể bỏ sót rò rỉ. Lần rà soát tốt lấy mẫu quyết định ở cả hai phía thời điểm kết quả tới."),
    p("Now suppose the desk corrects that absence on Friday. To replay the decisions as they were made, keep the earlier version of the record and the time of the correction. A table that overwrites the old value can answer what the team knows today, but it has lost the evidence needed to reconstruct Tuesday's decision.", "Giờ giả sử quầy sửa lượt vắng ấy vào thứ Sáu. Để phát lại quyết định đúng như lúc đưa ra, bạn giữ bản ghi trước và giờ sửa. Bảng ghi đè giá trị cũ trả lời được hôm nay đội biết gì nhưng đã mất bằng chứng cần để dựng lại quyết định thứ Ba.")
  ],
  phut: 30,
  may: true,
  viec: [
    ["For all bookings before September and then all bookings before October, count missing matches and any result whose availability time exceeds the booking time.","Với mọi lượt trước tháng 9 rồi mọi lượt trước tháng 10, đếm lần ghép thiếu và kết quả có thời gian sẵn sàng muộn hơn giờ đặt."],
    ["Compare the corrected rate with the original history column. Explain why the number of different values can grow even when the count of missing matches stays fixed.","So tỷ lệ đã sửa với cột lịch sử gốc. Giải thích vì sao số giá trị khác có thể tăng dù số lần ghép thiếu giữ nguyên."]
  ],
  giai: [
    chay(`from train import *

events = data[["user_id", "booked_at", "no_show"]].copy()
events["ready"] = events.booked_at + pd.to_timedelta(data.lead_hours + 3, unit="h")
events = events.sort_values("ready")
events["rate"] = events.groupby("user_id").no_show.expanding().mean().reset_index(level=0, drop=True)
joined = pd.merge_asof(data, events[["user_id", "ready", "rate"]],
                       left_on="booked_at", right_on="ready", by="user_id")
joined["rate"] = joined.rate.fillna(0)
for cutoff in ("2026-09-01", "2026-10-01"):
    rows = joined[joined.booked_at < cutoff]
    print(cutoff, rows.ready.isna().sum(), (rows.ready > rows.booked_at).sum())
    print((rows.rate != rows.past_no_show_rate).sum())`, `2026-09-01 703 0
2704
2026-10-01 703 0
4916`, 'python'),
    p("Both checks find zero future matches. The missing count stays at 703, while disagreements grow from 2,704 to 4,916. A user can have some available history and still have other bookings awaiting results. The zero check tests the chosen timestamp rule, so you also need to verify that the source timestamp means what you think it does.", "Cả hai phép kiểm tìm thấy không lượt ghép tương lai nào. Số thiếu giữ ở 703, còn số bất đồng tăng từ 2.704 lên 4.916. Một người có thể đã có lịch sử mà vẫn còn lượt chờ kết quả. Phép kiểm số không xét quy tắc thời gian đã chọn nên bạn còn phải xác minh thời gian nguồn đúng nghĩa mình hiểu.")
  ],
  tuKiem: [
    [["Why does a chronological split fail to prevent this leak?","Vì sao chia theo thời gian vẫn để rò rỉ?"],["The feature can be calculated on the full file before splitting. Earlier rows then carry information from later rows into training.","Đặc trưng có thể được tính trên cả tệp trước khi chia. Dòng sớm khi ấy mang thông tin từ dòng sau vào tập học."]],
    [["What does the as-of join select?","Phép ghép as-of chọn gì?"],["It selects the most recent available result for the same entity at or before the decision. That result carries the cumulative history up to then.","Nó chọn kết quả sẵn sàng gần nhất của cùng đối tượng tại hoặc trước quyết định. Kết quả ấy mang lịch sử tích luỹ tới lúc đó."]],
    [["Why can a zero rate be ambiguous?","Vì sao tỷ lệ bằng không dễ gây nhầm?"],["It can mean no outcomes were available or every known outcome was attendance. A count of available outcomes helps distinguish them.","Nó có thể nghĩa là chưa có kết quả hay tất cả kết quả đã biết đều có mặt. Số kết quả đã có giúp phân biệt."]],
    [["When should an equal timestamp be excluded?","Khi nào cần loại thời điểm bằng nhau?"],["Exclude it if the booking is processed before the result becomes readable at that timestamp. The service's ordering rule determines the boundary.","Loại khi lượt đặt được xử lý trước lúc kết quả đọc được tại dấu thời gian đó. Quy tắc thứ tự của dịch vụ quyết định ranh giới."]]
  ],
  phongVan: [
    [["How did you quantify leakage?","Bạn định lượng rò rỉ thế nào?"],["“I kept the classifier and time split fixed and changed how I computed one rate. The full-file average raised AUC from 0.725 to 0.778, but excluding the current answer brought it back to 0.730.”","“Em giữ bộ phân loại và cách chia thời gian, chỉ đổi cách tính một tỷ lệ. Trung bình toàn tệp nâng AUC từ 0,725 lên 0,778 nhưng bỏ đáp án lượt hiện tại thì còn 0,730.”"]],
    [["What test would you add to the pipeline?","Bạn thêm phép kiểm gì vào pipeline?"],["“I would change a late outcome and replay the earlier bookings. If any earlier feature changes, I have a concrete case to investigate before training.”","“Em đổi một kết quả tới muộn rồi phát lại lượt đặt trước đó. Nếu đặc trưng trước đổi, em có ca cụ thể để điều tra trước lúc học.”"]]
  ],
  tiep: link("mlops-llmops", "mlops-3-3-pipeline", "3.3 — Training pipelines as code: Prefect, ZenML or Kubeflow Pipelines", "3.3 — Pipeline huấn luyện dưới dạng code: Prefect, ZenML hoặc Kubeflow Pipelines"),
  lien: [
    link("machine-learning", "ml-5-4-data-leakage", "5.4 — Data leakage: the mistake that inflates every metric", "5.4 — Rò rỉ dữ liệu: lỗi làm mọi chỉ số bị thổi phồng"),
    link("mlops-llmops", "mlops-3-1-feature-store", "3.1 — Feature stores: why they exist, and how Feast works", "3.1 — Feature store: vì sao tồn tại, và Feast hoạt động thế nào")
  ],
});
