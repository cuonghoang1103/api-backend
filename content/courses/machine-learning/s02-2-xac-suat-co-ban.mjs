import { bai, h, p, loi, link, chay, hinh } from './_chung.mjs';

const duLieu = link("machine-learning", "ml-0-1-cai-dat", "0.1 — Setting up: uv, numpy, pandas, scikit-learn", "0.1 — Cài đặt: uv, numpy, pandas, scikit-learn");

export default bai({
  lead: ["The desk hears that most people who miss a session booked far in advance. A colleague wants to call everyone who booked early, assuming most of them will be absent. This lesson shows where the denominator changed and how to decide when to act on a probability estimate.", "Người trực nghe rằng phần lớn người vắng đặt phòng từ rất sớm. Anh định gọi tất cả những ai đặt sớm, vì tưởng phần lớn nhóm này sẽ vắng. Bài này giúp bạn phát hiện chỗ đổi mẫu số trong suy luận ấy và chọn lúc nên hành động khi mô hình chỉ đưa ra xác suất."],
  noiDung: [
    h("The same six people, two questions", "Cùng sáu người, hai câu hỏi"),
    p("In the data from lesson 0.3, lead_days counts days of advance notice and no_show flags an absence. Imagine a shift with 100 bookings, of which 40 were made at least a week ahead. For the original column names see " + duLieu[0], "Trong bộ dữ liệu ở bài 0.3, lead_days cho biết đặt trước bao nhiêu ngày và no_show đánh dấu lượt vắng. Hãy tưởng tượng một ca có 100 lượt, trong đó 40 lượt đặt sớm ít nhất một tuần. Nếu cần xem lại tên cột, mở " + duLieu[1]),
    p("Ten bookings are missed and six of those were early. Look at the intersection of the shaded regions and compare the area of the blue strip with the orange one. Each grid square represents a booking.", "Có mười lượt vắng, sáu trong số đó đặt sớm. Hãy nhìn ô giao nhau của hai vùng tô, rồi so diện tích vùng xanh với vùng cam. Mỗi ô vuông trên lưới biểu diễn một lượt đặt, với mười lượt trên mỗi hàng."),
    hinh({"x": [0, 10], "y": [0, 10], "truc": ["Position", "Lượt trong hàng", "Row", "Hàng"], "ve": [{"vung": [[0, 0], [10, 0], [10, 4], [0, 4]], "mau": "xanh"}, {"vung": [[0, 3], [6, 3], [6, 4], [4, 4], [4, 5], [0, 5]], "mau": "cam"}]}, "The blue strip contains 40 early bookings and the orange region covers 10 absences, six of them in the overlap.", "Vùng xanh có 40 lượt đặt sớm, vùng cam có 10 lượt vắng, trong đó sáu lượt nằm ở phần giao."),
    p("Among absences, six out of ten were early bookings, or 60 percent. When an early booking arrives, however, we are looking at the group of 40. Six absences out of 40 give only 15 percent.", "Nếu chỉ nhìn những người vắng, ta đếm được sáu trong mười người đặt sớm, tức 60 phần trăm. Nhưng khi vừa nhận một phiếu đặt sớm, ta đang đứng trong nhóm 40 người. Sáu lượt vắng trên 40 lượt chỉ cho tỷ lệ 15 phần trăm."),
    p("A conditional probability describes the chance of an event given some information. Read P(V &#124; S) as the probability P of absence V given early booking S. In the usual notation a vertical bar separates the unknown outcome from the known condition. Swapping V and S changes the denominator.", "Xác suất có điều kiện là khả năng xảy ra một việc khi đã biết thêm thông tin. Viết P(V &#124; S), ta đọc là xác suất P của việc vắng V khi biết đã đặt sớm S, với vạch đứng ngăn điều cần đoán khỏi điều đã biết. Đổi chỗ V và S sẽ đổi nhóm dùng làm mẫu số."),
    p("Bayes’ rule lets us count the same intersection from another direction. Out of 100 people, ten miss the session and 60 percent of those ten give us six. Dividing by the total number of early bookings reverses the question using both the original absence rate and the prevalence of early booking.", "Trực giác của Bayes nằm ở việc đếm lại cùng một nhóm giao nhau. Từ 100 người, ta có mười người vắng và 60 phần trăm của mười người ấy là sáu. Chia sáu cho tổng số đặt sớm sẽ đổi được câu hỏi, nhờ biết cả tỷ lệ vắng ban đầu lẫn độ phổ biến của đặt sớm."),
    h("From a forecast to a call", "Từ dự báo tới cuộc gọi"),
    p("A classifier learns to predict a label such as absence or attendance. If it estimates a 0.3 chance of absence, we would hope to see roughly three absences in ten comparable cases over time. We need new observations to check whether that interpretation holds.", "Mô hình phân loại học cách dự báo một nhãn, chẳng hạn vắng hay tới. Khi mô hình trả xác suất vắng 0,3, ta hy vọng trong nhiều trường hợp tương tự sẽ có khoảng ba lượt vắng trên mười. Muốn biết con số có đáng tin không, cần đối chiếu trên các lượt mới."),
    p("Suppose four bookings receive probabilities of 0.1, 0.3, 0.5 and 0.8. A decision threshold turns a forecast into an action. Here we call when the probability meets or exceeds the cutoff. Watch the middle bars as the line moves down from 0.5 to 0.3.", "Giả sử bốn lượt có xác suất lần lượt 0,1, 0,3, 0,5 và 0,8. Ngưỡng quyết định là mốc để biến dự báo thành hành động, ở đây gọi khi xác suất bằng hoặc vượt mốc. Hãy nhìn hai cột giữa khi hạ đường ngang từ 0,5 xuống 0,3."),
    hinh({"x": [0, 5], "y": [0, 1], "truc": ["Booking", "Lượt", "Probability", "Xác suất"], "ve": [{"cot": [[1, 0.1], [2, 0.3], [3, 0.5], [4, 0.8]], "be": 0.7, "mau": "xanh"}, {"doan": [[0, 0.5], [5, 0.5]], "mau": "cam"}, {"doan": [[0, 0.3], [5, 0.3]], "mau": "la", "net": "dut"}]}, "The solid line selects two bookings and the dashed line selects three.", "Đường liền chọn hai lượt, đường đứt chọn ba lượt."),
    p("The second booking joins the call list, yet its prediction stays at 0.3. If the team can make only two calls, lowering the threshold creates work beyond its capacity.", "Lượt thứ hai mới được thêm vào, còn dự báo của nó vẫn là 0,3. Nếu chỉ đủ thời gian gọi hai người, hạ ngưỡng sẽ tạo thêm việc mà đội trực chưa chắc làm được."),
    chay(`import numpy as np
risk = np.array([0.1, 0.3, 0.5, 0.8])
actual = np.array([0, 1, 0, 1])
for threshold in [0.5, 0.3]:
    call = risk >= threshold
    print(threshold, call.sum(), actual[call].sum())`, `0.5 2 1
0.3 3 2`, "python"),
    p("After the import, the arrays hold predictions and outcomes in matching order. For each threshold the comparison marks bookings to call. The print statement counts calls and sums the selected labels to show how many missed sessions were on the list.", "Sau dòng nhập thư viện, hai mảng giữ dự báo và kết quả thật theo cùng thứ tự. Với từng ngưỡng, phép so sánh đánh dấu các lượt được gọi. Dòng in đếm số cuộc gọi rồi cộng nhãn của những lượt được chọn để biết trong đó có bao nhiêu lượt vắng."),
    loi("Choosing the cutoff after seeing the very shift you must report on invites a lucky choice. Set it on earlier data and check it on a fresh shift.", "Chọn ngưỡng bằng cách nhìn kết quả thật của chính ca cần báo cáo khiến ta dễ chọn được mốc hợp tình cờ. Hãy chọn trên dữ liệu cũ rồi kiểm ở ca mới."),
    p("A language model application might rank questions by the likelihood that human support is needed. The probability of generating the next word concerns the text itself. Routing a case requires a forecast evaluated specifically for that decision.", "Trong ứng dụng dùng mô hình ngôn ngữ, ta cũng có thể xếp câu hỏi theo khả năng cần người hỗ trợ. Xác suất sinh một từ tiếp theo chỉ nói về chữ sắp xuất hiện, nên muốn quyết định chuyển ca cần một dự báo được kiểm riêng cho việc ấy."),
  ],
  phut: 25,
  may: true,
  viec: [
    ["Keep 100 bookings and ten absences, but increase early bookings from 40 to 60 while keeping six early absences. Recalculate the two conditional rates.", "Giữ 100 lượt và mười lượt vắng, nhưng đổi số đặt sớm từ 40 lên 60, trong đó vẫn có sáu lượt vắng. Tính lại hai tỷ lệ có điều kiện."],
    ["Try thresholds of 0.8 and 0.9 on the four predictions. Explain why the highest cutoff can miss both absences.", "Thử ngưỡng 0,8 và 0,9 trên bốn dự báo. Giải thích vì sao ngưỡng cao nhất có thể bỏ sót cả hai lượt vắng."],
  ],
  giai: [
    p("Six out of ten remains 60 percent, while six out of 60 falls to ten percent. The last line counts missed sessions below the cutoff. With no calls, both slip through.", "Sáu trên mười vẫn là 60 phần trăm, nhưng sáu trên 60 chỉ còn mười phần trăm. Dòng cuối đếm những lượt vắng nằm dưới ngưỡng, nên khi không gọi ai thì cả hai đều bị bỏ sót."),
    chay(`print(6 / 10, 6 / 60)
risk = [0.1, 0.3, 0.5, 0.8]
for t in [0.8, 0.9]:
    print(t, sum(p >= t for p in risk), sum(p < t for p in [risk[1], risk[3]]))`, `0.6 0.1
0.8 1 1
0.9 0 2`, "python"),
  ],
  tuKiem: [
    [["What is the denominator for absence among early bookings?", "Mẫu số khi hỏi khả năng vắng của người đặt sớm là gì?"], ["It is the total number of early bookings. We already know that condition before asking about the outcome.", "Đó là toàn bộ lượt đặt sớm. Ta đã biết điều kiện này trước khi hỏi về kết quả."]],
    [["Does a prediction of 0.8 guarantee absence?", "Dự báo 0,8 có đảm bảo người ấy vắng không?"], ["The person could still arrive. Forecast quality needs checking across many comparable cases.", "Vẫn có khả năng người ấy tới. Chất lượng dự báo cần được kiểm trên nhiều trường hợp tương tự."]],
    [["Does lowering the threshold change the model probabilities?", "Hạ ngưỡng có đổi xác suất mô hình trả về không?"], ["The model has not been refitted, so predictions stay fixed. Only the action list changes.", "Dự báo giữ nguyên vì mô hình chưa được học lại. Chỉ danh sách hành động thay đổi."]],
    [["Does booking three get a call at 0.5?", "Nếu ngưỡng bằng 0,5 thì lượt thứ ba có được gọi không?"], ["Yes, because our rule includes equality. A strict greater-than comparison would omit it.", "Có vì quy tắc tính cả trường hợp bằng ngưỡng. Dùng dấu lớn hơn nghiêm ngặt sẽ bỏ lượt này."]],
  ],
  phongVan: [
    [["How would you choose a cutoff for the desk?", "Bạn chọn ngưỡng cho đội trực thế nào?"], ["“I’d ask about call capacity and the consequences of misses. Then I’d compare cutoffs on separate validation data for workload and missed bookings identified.”", "“Tôi hỏi sức gọi mỗi ca và hậu quả khi bỏ sót. Sau đó tôi thử các mốc trên dữ liệu kiểm riêng để đo khối lượng công việc và số lượt tìm được.”"]],
    [["How would you explain the reversed condition trap?", "Bạn giải thích bẫy đổi điều kiện thế nào?"], ["“I’d put both questions side by side and count the same six people. One denominator is ten absences and the other is 40 early bookings, so the answers differ.”", "“Tôi sẽ đặt hai câu hỏi cạnh nhau và đếm cùng sáu người. Một lần chia cho mười người vắng, lần kia chia cho 40 người đặt sớm, nên hai kết quả khác nhau.”"]],
  ],
  tiep: link("machine-learning", "ml-2-3-tuong-quan", "2.3 — Quick review: correlation vs causation", "2.3 — Ôn nhanh: tương quan khác nhân quả"),
  lien: [
    link("math-for-ml", "math-ml-8-3-bayes", "8.3 — Bayes' theorem and the base-rate trap", "8.3 — Định lý Bayes và cái bẫy tỉ lệ nền"),
    link("math-for-ml", "math-ml-9-1-mle", "9.1 — Maximum likelihood estimation (MLE)", "9.1 — Ước lượng hợp lý cực đại (MLE)"),
  ],
});
