import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At three in the morning the LabFlow duty phone receives 47 alerts. A reporting job raised CPU usage for three minutes and customers could still book rooms. You need to stop the flood without missing a genuine checkout outage. You’ll build an alarm rule, calculate an error rate and decide what should happen when the rule fires.","Ba giờ sáng, điện thoại trực LabFlow nhận 47 cảnh báo. Tác vụ tổng hợp báo cáo làm CPU tăng ba phút, khách vẫn đặt phòng được. Bạn cần chặn cơn bão thông báo mà vẫn bắt được lúc thanh toán thật sự hỏng. Bạn sẽ dựng luật cảnh báo, tính tỷ lệ lỗi và chọn hành động khi luật kích hoạt."],
  noiDung: [
    h("What does an alarm know?",
      "Cảnh báo biết được gì?"),
    p("A metric alarm evaluates a time series over successive periods. OK means the condition for alarm is clear, ALARM means it has been met and INSUFFICIENT_DATA means the available evidence is inadequate for a decision. The distinction matters when the process that sends measurements is itself failing. A silent process may be the first sign of an outage.",
      "Cảnh báo chỉ số (metric alarm) đánh giá chuỗi số đo qua các khoảng liên tiếp. OK nghĩa là điều kiện báo động không thoả, ALARM nghĩa là đã thoả, còn INSUFFICIENT_DATA nghĩa là chưa đủ bằng chứng để quyết định. Phân biệt ba trạng thái rất quan trọng khi chính tiến trình gửi số đo gặp lỗi. Tiến trình im lặng có thể là dấu hiệu đầu tiên của sự cố."),
    p("With an M out of N rule, three out of five means that at least three of the last five periods must breach the threshold. The three can be separated by healthy periods. If each period lasts a minute, a three-minute spike could still trigger this rule. Choose the window with the time customers can tolerate an interruption in mind.",
      "Với luật M trên N, ba trên năm nghĩa là ít nhất ba trong năm khoảng gần nhất phải vượt ngưỡng. Giữa ba khoảng ấy có thể xen những khoảng bình thường. Nếu mỗi khoảng dài một phút thì đỉnh ba phút vẫn có thể kích hoạt luật. Chọn cửa sổ theo thời gian khách có thể chịu được gián đoạn."),
    p("TreatMissingData specifies how to handle gaps when evaluation needs more points. Breaching treats them as violations, while notBreaching treats them as healthy. Ignore retains the current state and missing can lead to insufficient data. CloudWatch can use available real points from a wider evaluation range, so a missing sample need not immediately change the state.",
      "TreatMissingData chỉ cách xử lý khoảng trống khi đánh giá cần thêm điểm. Breaching coi chúng là vi phạm, còn notBreaching coi là bình thường. Ignore giữ trạng thái hiện tại và missing có thể dẫn đến thiếu dữ liệu. CloudWatch có thể dùng điểm thật trong phạm vi đánh giá rộng hơn nên hụt một mẫu chưa chắc đổi trạng thái ngay."),
    p("A counter published only on errors might reasonably be quiet overnight. A heartbeat, a periodic sign that a component is alive, should arrive even when nobody books. Design the two alarms separately so the absence of errors and the loss of the collector have different consequences.",
      "Bộ đếm chỉ gửi khi có lỗi có thể im suốt đêm. Tín hiệu sống (heartbeat) gửi định kỳ để báo thành phần còn hoạt động phải đến cả khi chẳng ai đặt chỗ. Thiết kế hai cảnh báo riêng để việc không có lỗi và mất bộ thu dẫn tới hai cách xử lý khác nhau."),
    h("One call for a service failure",
      "Một cuộc gọi khi dịch vụ lỗi"),
    p("A composite alarm evaluates the states of other alarms. For LabFlow, use ALARM(HighErrorRate) AND ALARM(SlowCheckout) to call the person on duty when both symptoms appear. OR would let either symptom trigger the call, and NOT can exclude a condition. Keep the child alarms visible for diagnosis and remove their duplicate paging actions.",
      "Cảnh báo tổng hợp (composite alarm) xét trạng thái các cảnh báo khác. Với LabFlow, dùng ALARM(HighErrorRate) AND ALARM(SlowCheckout) để gọi người trực khi cả hai triệu chứng cùng xuất hiện. OR cho phép một trong hai kích hoạt cuộc gọi, còn NOT có thể loại một điều kiện. Giữ cảnh báo con để chẩn đoán và bỏ hành động gọi trùng ở đó."),
    soDo("A[Error rate] --> C[Composite]\n  B[Latency] --> C\n  C --> D[On call]\n  E[Deployment] --> F[Action suppressor] --> D",
      "A[Tỷ lệ lỗi] --> C[Tổng hợp]\n  B[Độ trễ] --> C\n  C --> D[Người trực]\n  E[Triển khai] --> F[Chặn hành động] --> D"),
    p("During a ten-minute maintenance window, a separate deployment alarm can act as an actions suppressor. The composite still evaluates its rule, but the suppressor can hold back actions. A wait period gives the suppressor time to enter ALARM and an extension period allows recovery after it clears. Test both ends of the window and keep an independent route for severe customer impact.",
      "Trong mười phút bảo trì, cảnh báo triển khai riêng có thể làm bộ chặn hành động (actions suppressor). Cảnh báo tổng hợp vẫn xét luật nhưng bộ chặn có thể giữ lại hành động. Khoảng chờ cho bộ chặn thời gian chuyển sang ALARM, còn khoảng kéo dài cho hệ thống hồi phục sau khi bộ chặn hết báo động. Thử cả hai đầu cửa sổ và giữ đường báo riêng cho lỗi nặng ảnh hưởng khách."),
    loi("An engineer requires high CPU and high latency because two symptoms seem more convincing. A database timeout can leave CPU low and bookings broken, so nobody gets called. Replay previous incidents against the rule and give a complete outage its own trigger.",
      "Kỹ sư đòi cả CPU cao lẫn độ trễ cao vì nghĩ hai triệu chứng thuyết phục hơn. Cơ sở dữ liệu hết thời gian chờ có thể khiến CPU thấp mà đặt chỗ vẫn hỏng, thành ra chẳng ai được gọi. Thử lại luật với sự cố cũ và dành điều kiện riêng cho lúc dịch vụ tê liệt."),
    h("Traffic has a rhythm",
      "Lưu lượng có nhịp riêng"),
    p("A busy road at eight in the morning looks ordinary. The same queue at three in the morning deserves a closer look. CloudWatch anomaly detection learns an expected band from historical behaviour, including recurring patterns. You can look for values above the band, below it or outside either edge.",
      "Đường đông lúc tám giờ sáng là chuyện thường. Cùng hàng xe ấy lúc ba giờ sáng thì đáng xem kỹ. Phát hiện bất thường (anomaly detection) của CloudWatch học dải dự kiến từ hành vi trong quá khứ, kể cả những nhịp lặp lại. Bạn có thể tìm giá trị trên dải, dưới dải hoặc lệch khỏi một trong hai mép."),
    p("A wider band generally makes the detector less sensitive. Consider excluding a special promotion from training if its traffic should never become the baseline. Check the band against known incidents and allow for model warm-up. For a disk with a hard capacity limit, a fixed threshold such as 85 percent can be easier to justify.",
      "Dải rộng hơn thường làm bộ phát hiện bớt nhạy. Cân nhắc loại đợt khuyến mãi đặc biệt khỏi dữ liệu học nếu lưu lượng ấy không nên thành mức chuẩn. Đối chiếu dải với sự cố đã biết và dành thời gian cho mô hình học. Với ổ đĩa có giới hạn cứng, ngưỡng cố định như 85% dễ giải thích hơn."),
    h("Fifty errors at noon and at night",
      "Năm mươi lỗi buổi trưa và ban đêm"),
    p("At noon fifty server errors among 100,000 requests represent 0.05 percent. At night the same fifty among 100 requests represent fifty percent. Metric math lets you calculate the percentage using the sums of errors and requests for the same service and period. A threshold of two percent would distinguish these examples.",
      "Buổi trưa năm mươi lỗi máy chủ trong 100.000 yêu cầu chiếm 0,05%. Ban đêm cùng năm mươi lỗi trong 100 yêu cầu chiếm 50%. Phép tính chỉ số (metric math) cho phép tính phần trăm bằng tổng lỗi và tổng yêu cầu cùng dịch vụ, cùng khoảng. Ngưỡng 2% sẽ phân biệt hai ví dụ này."),
    p("In an alarm definition let m1 represent errors and m2 requests. The expression IF(m2 &gt; 0, 100 * FILL(m1, 0) / m2) guards the division and treats absent error points as zero. Use that substitution only when silence really means no errors. Set ReturnData true for the final expression and false for the inputs in this single-result example.",
      "Trong định nghĩa cảnh báo, cho m1 là lỗi và m2 là yêu cầu. Biểu thức IF(m2 &gt; 0, 100 * FILL(m1, 0) / m2) bảo vệ phép chia và coi điểm lỗi vắng mặt là số không. Chỉ thay như vậy khi im lặng thật sự nghĩa là không lỗi. Đặt ReturnData true cho biểu thức cuối và false cho đầu vào trong ví dụ một kết quả này."),
    p("Before using that percentage, check what counts as a request. If the load balancer counts retries but the application counts only final failures, the two totals describe different populations. A retry storm can then make the error rate look better while the customer experience gets worse. Compare both counters for one known test and record the definition beside the chart.",
      "Trước khi dùng tỷ lệ ấy, kiểm tra thế nào là một yêu cầu. Nếu bộ cân bằng tải đếm cả lượt thử lại còn ứng dụng chỉ đếm lỗi cuối cùng thì hai tổng nói về hai tập khác nhau. Khi thử lại dồn dập, tỷ lệ lỗi có thể trông tốt hơn dù trải nghiệm khách hàng xấu đi. So hai bộ đếm với một lượt thử đã biết rồi ghi định nghĩa cạnh biểu đồ."),
    p("There is also a difference between averaging five percentages and dividing the total errors by the total traffic. A minute with one failed request out of one can dominate the first calculation. The second answers what fraction of all attempts failed across the whole window. Pick the calculation that matches the promise you made to customers.",
      "Lấy trung bình năm tỷ lệ khác với chia tổng lỗi cho tổng lưu lượng. Một phút chỉ có một yêu cầu và nó thất bại có thể chi phối phép tính đầu. Phép tính sau trả lời bao nhiêu phần trong toàn bộ lượt gọi đã thất bại suốt cửa sổ. Chọn phép tính phù hợp cam kết với khách."),
    p("Amazon SNS can notify the team and Lambda can run a handler. Eligible metric alarms can also drive Auto Scaling or EC2 actions such as recovery for a supported system failure. Systems Manager integrations can open an operational record where available. Check action support for the alarm type before adopting a design.",
      "Amazon SNS có thể báo cho đội và Lambda có thể chạy hàm xử lý. Cảnh báo chỉ số phù hợp còn có thể điều khiển Auto Scaling hay hành động EC2 như khôi phục khi có lỗi hệ thống được hỗ trợ. Tích hợp Systems Manager có thể mở hồ sơ vận hành ở nơi có hỗ trợ. Kiểm tra loại cảnh báo có hỗ trợ hành động trước khi chọn thiết kế."),
    p("Test notification delivery in an isolated environment. The set-alarm-state operation can temporarily change a state and trigger real actions, so verify the targets first. Watch for changes that disable actions and review permissions. This AWS example is for reading only and has not been run.",
      "Thử gửi thông báo trong môi trường cô lập. Thao tác set-alarm-state có thể đổi trạng thái tạm thời và kích hoạt hành động thật nên cần kiểm tra đích trước. Theo dõi thay đổi tắt hành động và rà quyền. Ví dụ AWS này để đọc hiểu, chưa chạy."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Write a local simulation for noon, night, maintenance and an empty period. Use a two percent error threshold and a latency limit of 800 milliseconds.","Viết mô phỏng cục bộ cho buổi trưa, ban đêm, lúc bảo trì và khoảng trống. Dùng ngưỡng lỗi 2% và giới hạn độ trễ 800 mili giây."],
    ["Print the rate, the composite state and the decision to page. Try a slow request period with no errors, then change AND to OR and compare the results.","In tỷ lệ, trạng thái tổng hợp và quyết định gọi. Thử khoảng chậm không lỗi rồi đổi AND thành OR và so kết quả."],
    ["Explain which failures the rule misses and write a separate check for lost telemetry. Keep this simulation independent of any notification service.","Giải thích lỗi nào luật bỏ sót rồi viết kiểm tra riêng cho mất dữ liệu đo. Giữ mô phỏng độc lập với dịch vụ gửi thông báo."],
  ],
  giai: [
    chay(`const rows = [
  ["noon", 50, 100000, 900, false],
  ["night", 50, 100, 900, false],
  ["deploy", 50, 500, 900, true],
  ["idle", 0, 0, 0, false]
]
for (const [name, errors, total, ms, deploy] of rows) {
  const rate = total ? 100 * errors / total : null
  const alarm = rate > 2 && ms > 800
  console.log(name, rate, alarm ? "ALARM" : "clear", alarm && !deploy ? "page" : "quiet")
}`, `noon 0.05 clear quiet
night 50 ALARM page
deploy 10 ALARM quiet
idle null clear quiet`),
    p("Each row supplies counts, latency and maintenance status. The loop skips division at zero traffic and combines two conditions. The last line suppresses paging during maintenance while still displaying the alarm. This simplified model evaluates one period at a time without the CloudWatch evaluation window.",
      "Mỗi hàng cấp số đếm, độ trễ và trạng thái bảo trì. Vòng lặp bỏ phép chia khi không có lưu lượng rồi kết hợp hai điều kiện. Dòng cuối chặn cuộc gọi khi bảo trì mà vẫn hiện báo động. Mô hình đơn giản xét từng khoảng riêng, không mô phỏng cửa sổ đánh giá CloudWatch."),
    p("The night row pages the team. Maintenance has the same symptoms, but the action is held back. With OR the noon row would also page because of latency. For telemetry loss I would check whether the expected heartbeat arrived in each period.",
      "Hàng ban đêm gọi đội trực. Lúc bảo trì có cùng triệu chứng nhưng hành động bị giữ lại. Với OR, hàng buổi trưa cũng gọi vì độ trễ. Để phát hiện mất dữ liệu đo, mình sẽ kiểm tra tín hiệu sống có đến trong từng khoảng không."),
  ],
  tuKiem: [
    [["Must three breaches be consecutive?","Ba lần vượt ngưỡng phải liên tiếp không?"],
      ["Three out of five counts breaches within the window. The order does not matter as long as all three are inside it.","Ba trên năm đếm lượt vượt trong cửa sổ. Thứ tự không quan trọng miễn cả ba nằm trong đó."]],
    [["Why guard the denominator?","Vì sao cần kiểm tra mẫu số?"],
      ["Zero requests leave the percentage undefined. Check traffic separately to distinguish an idle service from a broken route.","Không có yêu cầu thì tỷ lệ không xác định. Kiểm tra lưu lượng riêng để phân biệt dịch vụ rảnh với đường gọi hỏng."]],
    [["Does suppression clear the alarm?","Chặn hành động có xoá báo động không?"],
      ["The composite can remain in ALARM. Suppression controls actions while preserving evidence for diagnosis.","Cảnh báo tổng hợp vẫn có thể ở ALARM. Bộ chặn điều khiển hành động và giữ bằng chứng chẩn đoán."]],
    [["Why exclude a promotion?","Sao loại đợt khuyến mãi?"],
      ["A rare event can distort the expected range. Exclude it when the usual workload should define normal behaviour.","Sự kiện hiếm có thể làm lệch dải dự kiến. Loại nó khi cần lấy tải thông thường làm chuẩn."]],
  ],
  phongVan: [
    [["How would you reduce noisy pages?","Em giảm cuộc gọi nhiễu thế nào?"],
      ["“I’d replay those 47 alerts against customer impact. I’d keep machine alarms for diagnosis and route pages through a tested composite. I’d separately test a total outage so the new rule cannot hide it.”","“Em đối chiếu 47 cảnh báo với ảnh hưởng khách hàng. Em giữ cảnh báo máy để chẩn đoán và gọi qua luật tổng hợp đã thử. Em thử riêng tình huống sập toàn bộ để luật mới khỏi che mất.”"]],
    [["When would you choose a fixed threshold?","Khi nào em chọn ngưỡng cố định?"],
      ["“For disk capacity I know the physical limit. I’d set a warning with enough time to react. For traffic that varies by hour I’d compare the learned range with past incidents.”","“Với dung lượng đĩa em biết giới hạn vật lý. Em đặt cảnh báo đủ sớm để xử lý. Với lưu lượng đổi theo giờ em so dải học được với sự cố cũ.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-5-4-tracing-synthetics", "Follow a slow request and test the public journey.", "Lần theo yêu cầu chậm và thử hành trình công khai."),
  lien: [link("cloud-aws", "aws-10-3-alarms", "Cloud AWS · Alarms", "Cloud AWS · Cảnh báo"),
    link("observability-monitoring", "obs-9-4-met-moi-va-truc-ca", "On-call fatigue", "Mệt mỏi khi trực")],
});
