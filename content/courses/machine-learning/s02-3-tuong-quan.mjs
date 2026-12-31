import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The desk report shows more absences among people who received reminders. A colleague suggests turning reminders off, but the operator remembers calling only people likely to forget. This lesson helps you reconcile those accounts and write a conclusion that the evidence actually supports.", "Bảng trực cho thấy những người nhận lời nhắc lại vắng nhiều hơn. Một đồng đội đề nghị tắt nhắc lịch, nhưng người trực nhớ rằng mình chỉ gọi những ai có nguy cơ bỏ quên buổi hẹn. Bài này giúp bạn đọc hai lời kể ấy cùng lúc và viết một kết luận vừa đủ cho người ra quyết định."],
  noiDung: [
    h("When two things move together", "Khi hai chuyện đi cùng nhau"),
    p("In the data from lesson 0.3, reminder is assigned randomly and directly affects the outcome generator. For a harder case, imagine a different desk log where the operator chooses whom to remind. The original mechanism appears in " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, reminder được rút ngẫu nhiên và tham gia trực tiếp vào luật sinh nhãn. Để thấy một tình huống khó hơn, mình đổi sang một sổ trực giả định trong đó người trực tự chọn ai cần được nhắc. Luật gốc nằm ở " + duLieu[1]),
    p("Correlation describes a tendency for two quantities to move together or in opposite directions. On hot days people may buy more cold drinks and go swimming more often. A poolside kiosk seeing both rise has reason to ask about the weather before claiming that buying a drink makes someone swim.", "Tương quan nói về việc hai đại lượng có xu hướng thay đổi cùng nhau hay ngược nhau. Chẳng hạn vào những hôm nóng, người ta dễ mua nước lạnh và cũng dễ đi bơi hơn. Nếu ở quầy bể bơi thấy cả hai cùng tăng, ta có lý do để hỏi về nhiệt độ trước khi kết luận mua nước khiến người ta xuống hồ."),
    p("A causal question asks what would change under an intervention. To understand the effect of a reminder, imagine the same booking with and without one. The difficulty is that we observe only one of those outcomes.", "Nhân quả hỏi điều gì sẽ thay đổi nếu ta chủ động can thiệp. Muốn biết lời nhắc có giúp ích, ta cần hình dung cùng một lượt đặt trong hai tình huống có và không nhắc. Khó ở chỗ ta chỉ quan sát được một trong hai kết quả ấy."),
    h("Two readings of the same log", "Đọc sổ trực theo hai cách"),
    p("Imagine 100 bookings with reminders and 100 without. The first group has 33 absences and the second has 17. Read the bars as someone receiving the summary without knowing how the operator chose recipients.", "Giả sử có 100 lượt được nhắc và 100 lượt không nhắc. Trong nhóm đầu có 33 người vắng, nhóm sau có 17. Hãy nhìn hai cột dưới đây như người chỉ nhận được bản tổng kết mà chưa biết người trực chọn ai."),
    hinh({"x": [0, 3], "y": [0, 40], "truc": ["Group", "Nhóm", "Absent (%)", "Vắng (%)"], "ve": [{"cot": [[1, 33], [2, 17]], "be": 0.7, "mau": "xanh"}]}, "Group one received reminders and group two did not.", "Nhóm 1 được nhắc, nhóm 2 không được nhắc."),
    p("The difference is 16 percentage points. That accurately describes the two groups, but leaves out how they were formed. Looking back at the log reveals a preference for bookings made at least a week ahead.", "Chênh lệch là 16 điểm phần trăm. Kết quả ấy mô tả đúng hai nhóm nhưng còn thiếu thông tin về cách chia. Khi mở lại sổ, ta thấy người trực ưu tiên những lượt đặt cách ngày hẹn ít nhất một tuần."),
    p("Of the 100 reminded bookings, 80 were made far in advance and 32 of those were missed. Of the 100 without reminders, only 20 were far ahead and ten were missed. Look at the first pair of bars where the waiting times are comparable.", "Trong 100 lượt được nhắc, 80 lượt đặt xa ngày hẹn và có 32 lượt vắng. Trong 100 lượt không nhắc, chỉ 20 lượt đặt xa và có mười lượt vắng. Hãy nhìn cặp cột đầu, nơi ta so những người có thời gian chờ tương tự."),
    hinh({"x": [0, 6], "y": [0, 60], "truc": ["Group", "Nhóm", "Absent (%)", "Vắng (%)"], "ve": [{"cot": [[1, 40], [4, 5]], "mau": "xanh", "be": 0.7}, {"cot": [[2, 50], [5, 8.75]], "mau": "cam", "be": 0.7}]}, "Bars one and two represent long waits, four and five short waits. Blue indicates reminders.", "Cặp 1 và 2 là đặt xa, cặp 4 và 5 là đặt gần. Màu xanh chỉ nhóm được nhắc."),
    p("Among advance bookings, the absence rate with reminders is 40 percent, below the 50 percent without them. Among short waits, one in 20 is also below seven in 80. Pooling the groups reverses the comparison because the mix of long waits differs so much.", "Trong nhóm đặt xa, tỷ lệ vắng khi được nhắc là 40 phần trăm, thấp hơn mức 50 phần trăm khi không nhắc. Với nhóm đặt gần, một trên 20 cũng thấp hơn bảy trên 80. Cách gộp hai nhóm đã đảo chiều so sánh vì tỷ trọng người đặt xa rất khác nhau."),
    chay(`import pandas as pd
d = pd.DataFrame({
    "wait": ["long", "long", "short", "short"],
    "reminder": [1, 0, 1, 0],
    "total": [80, 20, 20, 80],
    "missed": [32, 10, 1, 7],
})
for row in d.itertuples():
    print(row.wait, row.reminder, 100 * row.missed / row.total)
s = d.groupby("reminder")[["total", "missed"]].sum()
print((100 * s.missed / s.total).to_dict())`, `long 1 40.0
long 0 50.0
short 1 5.0
short 0 8.75
{0: 17.0, 1: 33.0}`, "python"),
    p("After the pandas import, the table records four combinations of waiting time and reminder status. The loop reads each row to calculate an absence rate. The final lines group by reminder status, add counts and only then divide, giving each booking equal weight.", "Sau dòng nhập pandas, bảng có bốn dòng theo thời gian chờ và trạng thái nhắc. Vòng lặp đọc từng dòng để tính tỷ lệ vắng. Hai dòng cuối gom theo trạng thái nhắc, cộng số lượt rồi mới chia, nhờ vậy mỗi lượt đóng góp như nhau."),
    loi("The reversal can tempt us to declare that reminders definitely help. The operator might also know who often cancels, information absent from the table. Comparing within waiting periods still leaves room for other explanations.", "Thấy chiều so sánh đảo lại, ta dễ tuyên bố lời nhắc chắc chắn có ích. Có thể người trực còn biết ai hay huỷ lịch mà bảng chưa ghi, nên so theo thời gian chờ vẫn chưa đủ để kết luận nhân quả."),
    p("In ML a useful feature may simply record how people selected difficult cases. A language assistant may observe that questions routed to staff take longer because those questions were already challenging. For measuring the impact of a policy change, follow the causal inference reading below.", "Trong ML, một cột có thể dự báo tốt vì nó ghi lại cách con người đã chọn trường hợp khó. Trợ lý ngôn ngữ cũng có thể thấy câu hỏi chuyển cho người trực thường mất nhiều thời gian hơn vì đó vốn là câu khó. Khi cần đo tác động của việc thay đổi quy trình, hãy học phương pháp suy luận nhân quả ở liên kết cuối bài."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Suppose each group has exactly 80 long waits and 80 short waits. Keep each cell’s absence rate fixed and calculate the expected absence counts.", "Giả sử mỗi nhóm có đúng 80 lượt đặt xa và 80 lượt đặt gần. Giữ nguyên tỷ lệ vắng của từng ô trong bảng, tính số lượt vắng dự kiến."],
    ["Compare the new rates with the original summary. Write one sentence describing the result and another identifying its limitation.", "So tỷ lệ mới với bản tổng kết ban đầu. Viết một câu mô tả kết quả và một câu nêu giới hạn của phép so sánh."],
  ],
  giai: [
    p("The reminded group has 32 long-wait absences plus four short-wait absences, totaling 36. The other group has 40 plus seven, or 47. The first two lines compute totals, and the last divides by 160 to compare identical mixes.", "Trong nhóm nhắc, 32 lượt vắng khi đặt xa cộng bốn lượt khi đặt gần thành 36. Nhóm còn lại có 40 cộng bảy thành 47. Hai dòng đầu tính tổng, dòng cuối chia cho 160 để so khi cơ cấu giống nhau."),
    chay(`a = 32 + 4
b = 40 + 7
print(a, b, a / 160, b / 160)`, `36 47 0.225 0.29375`, "python"),
  ],
  tuKiem: [
    [["Why is the overall rate higher with reminders?", "Vì sao tỷ lệ chung cao hơn ở nhóm nhắc?"], ["That group contains more long waits. Long waits have higher absence rates in this example.", "Nhóm ấy có nhiều lượt đặt xa hơn. Trong bảng ví dụ, nhóm đặt xa vốn có tỷ lệ vắng cao."]],
    [["Should we average the two rates within each group?", "Có nên lấy trung bình hai tỷ lệ mỗi nhóm không?"], ["Only if the two waiting periods should carry equal weight. The actual log rate depends on their respective counts.", "Chỉ khi muốn hai loại thời gian chờ có trọng lượng bằng nhau. Tỷ lệ của sổ thực tế cần dùng số lượt từng loại."]],
    [["Which question here is causal?", "Đâu là câu hỏi nhân quả trong ví dụ?"], ["We ask whether sending a reminder changes the chance of absence for the same booking. That requires comparing two intervention scenarios.", "Ta hỏi liệu gửi lời nhắc có làm thay đổi khả năng vắng của cùng lượt đặt hay không. Câu hỏi ấy đòi hỏi so hai tình huống can thiệp."]],
    [["Can a model weight reveal the effect of an intervention?", "Có thể suy ra tác động từ trọng số mô hình không?"], ["A weight describes how a model uses information for prediction. The original selection of reminder recipients can influence that weight.", "Trọng số mô tả cách mô hình dùng dữ liệu để dự báo. Việc ai được nhắc từ đầu có thể ảnh hưởng đến trọng số ấy."]],
  ],
  phongVan: [
    [["How would you respond to a proposal to turn off reminders?", "Bạn trả lời đề xuất tắt nhắc lịch ra sao?"], ["“I’d ask how recipients were selected and show rates by waiting time. The pooled difference alone gives too little evidence to justify turning a feature off.”", "“Tôi sẽ hỏi quy tắc chọn người nhận và trình bày tỷ lệ theo thời gian chờ. Chênh lệch gộp chưa đủ để quyết định tắt một tính năng.”"]],
    [["Must a useful predictor be a cause?", "Cột dự báo hữu ích có cần là nguyên nhân không?"], ["“I can use a signal for ranking if it is available at decision time and works on fresh data. Changing that signal to improve outcomes requires separate evidence.”", "“Tôi có thể dùng dấu hiệu để xếp hàng nếu nó có sẵn đúng lúc và hoạt động trên dữ liệu mới. Muốn thay đổi dấu hiệu để cải thiện kết quả thì tôi cần bằng chứng riêng.”"]],
  ],
  tiep: link("machine-learning", "ml-2-4-lay-mau", "2.4 — Quick review: sampling and why training data must be representative", "2.4 — Ôn nhanh: lấy mẫu và vì sao dữ liệu huấn luyện phải đại diện"),
  lien: [
    link("statistics-data-science", "stats-ds-9-1-neu-da-hoc-tuong-quan", "9.1 — Beyond \"correlation is not causation\": potential outcomes and the fundamental problem", "9.1 — Vượt qua câu \"tương quan không phải nhân quả\": kết cục tiềm năng và vấn đề nền tảng"),
    link("statistics-data-science", "stats-ds-9-2-dag", "9.2 — Causal diagrams (DAGs): confounders, colliders and what to control for", "9.2 — Sơ đồ nhân quả (DAG): biến gây nhiễu, biến va chạm và nên kiểm soát gì"),
  ],
});
