import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At three in the morning the LabFlow duty phone receives 47 alerts. A reporting job raised CPU usage for three minutes and customers could still book rooms. You need to stop the flood without missing a genuine checkout outage. You’ll build an alarm rule, calculate an error rate and decide what should happen when the rule fires.","Ba giờ sáng, điện thoại trực LabFlow nhận 47 cảnh báo. Tác vụ tổng hợp báo cáo làm CPU tăng ba phút, khách vẫn đặt phòng được. Bạn cần chặn cơn bão thông báo mà vẫn bắt được lúc thanh toán thật sự hỏng. Bạn sẽ dựng luật cảnh báo, tính tỷ lệ lỗi và chọn hành động khi luật kích hoạt."],
  noiDung: [
    h("What does an alarm know?",
      "Cảnh báo biết được gì?"),
    p("At three in the morning, how does CloudWatch decide whether to ring? A <strong>metric alarm</strong> looks at successive periods of a measurement, such as average CPU for each minute. It reports ALARM when the configured condition holds and OK when it clears. If the machine stops reporting and CloudWatch cannot decide, you may see INSUFFICIENT_DATA, which tells you to investigate the measurement itself.",
      "Ba giờ sáng, CloudWatch dựa vào đâu để quyết định có gọi bạn không? <strong>Cảnh báo chỉ số</strong> (metric alarm) xem số đo qua từng khoảng, chẳng hạn CPU trung bình mỗi phút. Nó báo ALARM khi điều kiện đã đặt được thoả và OK khi điều kiện ấy hết. Nếu máy ngừng gửi số đo khiến CloudWatch chưa quyết định được, bạn có thể thấy INSUFFICIENT_DATA và lúc ấy cần điều tra chính đường đo."),
    p("With an M out of N rule, three out of five means that at least three of the last five periods must breach the threshold. The three can be separated by healthy periods. If each period lasts a minute, a three-minute spike could still trigger this rule. Choose the window with the time customers can tolerate an interruption in mind.",
      "Với luật M trên N, ba trên năm nghĩa là ít nhất ba trong năm khoảng gần nhất phải vượt ngưỡng. Giữa ba khoảng ấy có thể xen những khoảng bình thường. Nếu mỗi khoảng dài một phút thì đỉnh ba phút vẫn có thể kích hoạt luật. Chọn cửa sổ theo thời gian khách có thể chịu được gián đoạn."),
    p("What if the alarm needs five readings and only four arrive? CloudWatch first looks for real points in a wider range. When it still needs data, <code>TreatMissingData</code> tells it whether to count missing points as breaches or healthy readings, using breaching or notBreaching. With ignore it can keep the previous state, while missing can leave it without enough evidence to decide.",
      "Nếu cần năm số đo mà chỉ nhận được bốn thì sao? CloudWatch tìm điểm đo thật trong khoảng rộng hơn trước. Nếu vẫn thiếu, <code>TreatMissingData</code> cho biết nên coi điểm trống là vượt ngưỡng hay bình thường, tương ứng với breaching và notBreaching. Với ignore, cảnh báo có thể giữ trạng thái cũ, còn missing có thể khiến nó không đủ bằng chứng để quyết định."),
    p("A counter published only on errors might reasonably be quiet overnight. A heartbeat, a periodic sign that a component is alive, should arrive even when nobody books. Design the two alarms separately so the absence of errors and the loss of the collector have different consequences.",
      "Bộ đếm chỉ gửi khi có lỗi có thể im suốt đêm. Tín hiệu sống (heartbeat) gửi định kỳ để báo thành phần còn hoạt động phải đến cả khi chẳng ai đặt chỗ. Thiết kế hai cảnh báo riêng để việc không có lỗi và mất bộ thu dẫn tới hai cách xử lý khác nhau."),
    h("One call for a service failure",
      "Một cuộc gọi khi dịch vụ lỗi"),
    p("Suppose LabFlow has one alarm for slow checkout and another for a high error rate. A <strong>composite alarm</strong> reads their states, so <code>ALARM(HighErrorRate) AND ALARM(SlowCheckout)</code> calls the duty engineer when both turn red. With OR, either one would suffice, and NOT lets you exclude a condition. Keep the two child alarms on the dashboard and send the call from the composite so that one failure does not wake the engineer three times.",
      "Giả sử LabFlow có một cảnh báo thanh toán chậm và một cảnh báo tỷ lệ lỗi cao. <strong>Cảnh báo tổng hợp</strong> (composite alarm) đọc trạng thái của cả hai, nên luật <code>ALARM(HighErrorRate) AND ALARM(SlowCheckout)</code> gọi người trực khi cả hai cùng đỏ. Dùng OR thì một cảnh báo đỏ đã đủ, còn NOT cho phép loại một điều kiện. Bạn giữ cả hai cảnh báo con trên bảng để tra lỗi nhưng chỉ gọi từ cảnh báo tổng hợp, khỏi đánh thức người trực ba lần vì một sự cố."),
    p("If three of five services must fail before the call goes out, <code>AT_LEAST</code> lets you express that directly. A composite can reference up to 100 alarms in the same account and Region. For a burst of failures across Regions, decide where to bring the signals together before you write the rule.",
      "Nếu cần ba trong năm dịch vụ cùng lỗi mới gọi, bạn có thể diễn đạt trực tiếp bằng <code>AT_LEAST</code>. Một cảnh báo tổng hợp tham chiếu được tối đa 100 cảnh báo trong cùng tài khoản và vùng. Nếu lỗi trải qua nhiều vùng thì bạn cần tính trước sẽ đưa các tín hiệu về đâu để xét chung."),
    soDo("A[Error rate] --> C[Composite]\n  B[Latency] --> C\n  C --> D[On call]\n  E[Deployment] --> F[Action suppressor] --> D",
      "A[Tỷ lệ lỗi] --> C[Tổng hợp]\n  B[Độ trễ] --> C\n  C --> D[Người trực]\n  E[Triển khai] --> F[Chặn hành động] --> D"),
    p("During a ten-minute deployment, the checkout alarm might go red before the deployment alarm has time to catch up. An <strong>actions suppressor</strong> gives the latter a chance to block the call while the composite keeps evaluating. AWS recommends 60 seconds for <code>WaitPeriod</code> before suppression and another 60 for <code>ExtensionPeriod</code> after it clears, giving checkout time to recover. Keep a separate route for failures that should wake someone even during maintenance.",
      "Trong mười phút triển khai, cảnh báo thanh toán có thể đỏ trước khi cảnh báo triển khai kịp đổi trạng thái. <strong>Bộ chặn hành động</strong> (actions suppressor) cho cảnh báo triển khai thời gian chặn cuộc gọi, trong khi cảnh báo tổng hợp vẫn xét luật. AWS khuyên đặt <code>WaitPeriod</code> là 60 giây để chờ bộ chặn và <code>ExtensionPeriod</code> thêm 60 giây sau khi hết chặn để thanh toán kịp hồi phục. Với lỗi cần gọi người ngay cả lúc bảo trì, bạn giữ một đường báo riêng."),
    p("If the reporting job always runs at the same time, an Alarm Mute Rule can silence actions on a schedule. A new machine needs a different arrangement because its first readings may reflect startup work. For that case you can configure an alarm warm-up of 1 to 2,880 minutes.",
      "Nếu tác vụ báo cáo luôn chạy cùng giờ, bạn có thể đặt Alarm Mute Rule để tắt hành động theo lịch. Máy mới lại cần cách khác vì các số đo đầu tiên có thể phản ánh công việc khởi động. Khi ấy bạn có thể đặt thời gian khởi động ban đầu (warm-up) cho cảnh báo từ 1 đến 2.880 phút."),
    loi("An engineer requires high CPU and high latency because two symptoms seem more convincing. A database timeout can leave CPU low and bookings broken, so nobody gets called. Replay previous incidents against the rule and give a complete outage its own trigger.",
      "Kỹ sư đòi cả CPU cao lẫn độ trễ cao vì nghĩ hai triệu chứng thuyết phục hơn. Cơ sở dữ liệu hết thời gian chờ có thể khiến CPU thấp mà đặt chỗ vẫn hỏng, thành ra chẳng ai được gọi. Thử lại luật với sự cố cũ và dành điều kiện riêng cho lúc dịch vụ tê liệt."),
    h("Traffic has a rhythm",
      "Lưu lượng có nhịp riêng"),
    p("A busy road at eight in the morning looks ordinary. The same queue at three in the morning deserves a closer look. CloudWatch anomaly detection learns an expected band from historical behaviour, including recurring patterns. You can look for values above the band, below it or outside either edge.",
      "Đường đông lúc tám giờ sáng là chuyện thường. Cùng hàng xe ấy lúc ba giờ sáng thì đáng xem kỹ. Phát hiện bất thường (anomaly detection) của CloudWatch học dải dự kiến từ hành vi trong quá khứ, kể cả những nhịp lặp lại. Bạn có thể tìm giá trị trên dải, dưới dải hoặc lệch khỏi một trong hai mép."),
    p("CloudWatch can learn from up to two weeks of data. If LabFlow runs a one-off promotion, consider excluding those hours so the model does not learn that unusual rush as normal traffic. Widening the band makes the detector less sensitive, and each anomaly alarm is billed as three metrics. For a disk that needs attention at 85 percent full regardless of the hour, a fixed threshold is simpler.",
      "CloudWatch có thể học từ tối đa hai tuần dữ liệu. Nếu LabFlow có đợt khuyến mãi chỉ diễn ra một lần, bạn cân nhắc loại mấy giờ ấy để mô hình khỏi coi đợt tăng đột biến là lưu lượng thường ngày. Dải càng rộng thì bộ phát hiện càng ít nhạy, còn mỗi cảnh báo bất thường được tính phí như ba chỉ số. Với ổ đĩa cần xử lý khi đầy 85% bất kể giờ nào, ngưỡng cố định đơn giản hơn."),
    h("Fifty errors at noon and at night",
      "Năm mươi lỗi buổi trưa và ban đêm"),
    p("At noon fifty server errors among 100,000 requests represent 0.05 percent. At night the same fifty among 100 requests represent fifty percent. Metric math lets you calculate the percentage using the sums of errors and requests for the same service and period. A threshold of two percent would distinguish these examples.",
      "Buổi trưa năm mươi lỗi máy chủ trong 100.000 yêu cầu chiếm 0,05%. Ban đêm cùng năm mươi lỗi trong 100 yêu cầu chiếm 50%. Phép tính chỉ số (metric math) cho phép tính phần trăm bằng tổng lỗi và tổng yêu cầu cùng dịch vụ, cùng khoảng. Ngưỡng 2% sẽ phân biệt hai ví dụ này."),
    p("In the alarm, let m1 count errors and m2 count requests. Read <code>IF(m2 &gt; 0, 100 * FILL(m1, 0) / m2)</code> from the outside in. First check that there were requests, then replace absent error points with zero only if silence really means no errors. Divide by the request count and multiply by 100, leaving ReturnData true only for that final percentage.",
      "Trong cảnh báo, cho m1 đếm lỗi và m2 đếm yêu cầu. Bạn đọc <code>IF(m2 &gt; 0, 100 * FILL(m1, 0) / m2)</code> từ ngoài vào trong. Trước hết kiểm tra có yêu cầu hay không, rồi chỉ thay điểm lỗi bị thiếu bằng số không nếu im lặng thực sự nghĩa là không có lỗi. Chia cho số yêu cầu rồi nhân 100 và chỉ đặt ReturnData thành true cho tỷ lệ cuối cùng."),
    p("This calculation needs two input metrics out of the ten allowed in a metric math alarm. If you use <code>SEARCH</code> to draw a graph of every booking server, you cannot alarm directly on that expression. Choose the series you want to evaluate explicitly.",
      "Phép tính này dùng hai trong số tối đa mười chỉ số đầu vào của một cảnh báo metric math. Nếu bạn dùng <code>SEARCH</code> để vẽ biểu đồ cho mọi máy đặt chỗ thì không thể đặt cảnh báo trực tiếp trên biểu thức ấy. Bạn cần chỉ rõ chuỗi nào sẽ được đánh giá."),
    p("Before using that percentage, check what counts as a request. If the load balancer counts retries but the application counts only final failures, the two totals describe different populations. A retry storm can then make the error rate look better while the customer experience gets worse. Compare both counters for one known test and record the definition beside the chart.",
      "Trước khi dùng tỷ lệ ấy, kiểm tra thế nào là một yêu cầu. Nếu bộ cân bằng tải đếm cả lượt thử lại còn ứng dụng chỉ đếm lỗi cuối cùng thì hai tổng nói về hai tập khác nhau. Khi thử lại dồn dập, tỷ lệ lỗi có thể trông tốt hơn dù trải nghiệm khách hàng xấu đi. So hai bộ đếm với một lượt thử đã biết rồi ghi định nghĩa cạnh biểu đồ."),
    p("There is also a difference between averaging five percentages and dividing the total errors by the total traffic. A minute with one failed request out of one can dominate the first calculation. The second answers what fraction of all attempts failed across the whole window. If LabFlow promises that 99 percent of all bookings will succeed, use the second calculation.",
      "Lấy trung bình năm tỷ lệ khác với chia tổng lỗi cho tổng lưu lượng. Một phút chỉ có một yêu cầu và nó thất bại có thể chi phối phép tính đầu. Phép tính sau trả lời bao nhiêu phần trong toàn bộ lượt gọi đã thất bại suốt cửa sổ. Nếu LabFlow cam kết 99% tổng số lượt đặt chỗ sẽ thành công, bạn dùng phép tính thứ hai."),
    p("A composite can notify SNS, invoke Lambda, create an OpsItem or start an incident through Incident Manager for existing customers. If you want to recover an EC2 instance or scale the group, use a metric alarm that supports the action. Alarm actions normally run on state changes, with Auto Scaling as the exception. For messages in a team chat, the service formerly called AWS Chatbot is now Amazon Q Developer in chat applications.",
      "Cảnh báo tổng hợp có thể báo qua SNS, gọi Lambda, tạo OpsItem hoặc mở sự cố qua Incident Manager với khách đã dùng dịch vụ. Nếu muốn khôi phục máy EC2 hay co giãn nhóm, bạn dùng cảnh báo chỉ số có hỗ trợ hành động ấy. Hành động thường chạy khi cảnh báo đổi trạng thái, ngoại lệ là Auto Scaling. Để gửi tin vào phòng chat của đội, dịch vụ từng mang tên AWS Chatbot nay là Amazon Q Developer in chat applications."),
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
    p("Read each row as a time label, error count, request count, latency and deployment flag. The loop divides only when there are requests, so the idle row prints null. The next line requires both a rate above two percent and latency above 800 milliseconds. The last line prints that result separately from the decision to page, which is why the deployment row can show ALARM and quiet together.",
      "Mỗi hàng lần lượt ghi thời điểm, số lỗi, số yêu cầu, độ trễ và cờ triển khai. Vòng lặp chỉ chia khi có yêu cầu nên hàng rảnh in null. Dòng sau đòi cả tỷ lệ lỗi trên 2% lẫn độ trễ trên 800 mili giây. Dòng cuối in kết quả ấy riêng với quyết định gọi người, vì vậy hàng triển khai có thể hiện đồng thời ALARM và quiet."),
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
