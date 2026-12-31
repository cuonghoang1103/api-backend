import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A customer calls at the start of your shift. LabFlow has stopped accepting bookings, yet the CPU chart looks fine. The team has already replaced the failing instance, taking the only copy of the application log with it. This lesson will help you identify the missing evidence and plan monitoring for a fleet across several accounts.","Đầu ca trực, khách gọi báo LabFlow ngừng nhận đặt chỗ dù biểu đồ CPU vẫn đẹp. Đội đã thay máy lỗi, mất luôn bản log ứng dụng duy nhất. Bài này giúp bạn tìm bằng chứng còn thiếu và lập kế hoạch giám sát cả đàn máy qua nhiều tài khoản."],
  noiDung: [
    h("What the dashboard missed",
      "Bảng theo dõi bỏ sót gì?"),
    p("In the previous chapter you managed machines through Systems Manager without opening SSH. Inventory can tell you which packages a machine had and State Manager can help keep its configuration consistent. Now you need to reconstruct what happened to one booking just before a machine disappeared. Knowing the installed software gives you little to go on.",
      "Chương trước bạn quản lý máy qua Systems Manager mà khỏi mở SSH. Inventory cho biết máy có những gói nào, còn State Manager giúp giữ cấu hình nhất quán. Giờ bạn cần dựng lại chuyện xảy ra với một lượt đặt chỗ ngay trước khi máy biến mất. Biết phần mềm đã cài chỉ giúp được một phần nhỏ."),
    p("Recall the three CloudWatch features from Cloud AWS. A metric is a series of measurements over time, such as CPU utilisation for one instance. A log records an event, such as a failed booking write. An alarm evaluates measurements against a condition and can send a notification when its state changes.",
      "Nhớ lại ba phần của CloudWatch trong khoá Cloud AWS. Chỉ số (metric) là chuỗi số đo theo thời gian, chẳng hạn mức dùng CPU của một máy. Nhật ký (log) ghi sự kiện như một lần ghi đơn đặt chỗ thất bại. Cảnh báo (alarm) xét số đo theo điều kiện và có thể gửi thông báo khi đổi trạng thái."),
    p("A useful alarm answers a specific question. Should the duty engineer hear about average CPU above 80 percent for three consecutive five-minute periods? These are example settings, and the answer depends on how quickly customers feel the slowdown. A short spike can disappear into the average even while a few requests time out.",
      "Cảnh báo hữu ích trả lời một câu hỏi cụ thể. Có cần gọi người trực khi CPU trung bình vượt 80% trong ba khoảng liên tiếp, mỗi khoảng năm phút? Đây là cấu hình minh hoạ, còn câu trả lời phụ thuộc vào việc khách cảm nhận độ trễ nhanh đến đâu. Một đỉnh ngắn có thể chìm trong số trung bình dù vài yêu cầu đã hết thời gian chờ."),
    p("CloudWatch Logs groups streams of events under a log group. Give the production booking service a group and each instance its own stream so you can follow one process or search across machines. Retention is the period you choose to keep events before they expire. Decide how far back an investigation usually goes and who needs access before setting that period.",
      "CloudWatch Logs tập hợp các luồng sự kiện vào một nhóm nhật ký (log group). Bạn có thể dành một nhóm cho dịch vụ đặt chỗ thật, mỗi máy một luồng (stream), để lần theo một tiến trình hoặc tìm trên cả đàn. Thời hạn giữ (retention) là khoảng bạn chọn để lưu sự kiện trước khi chúng hết hạn. Trước khi chọn, hãy xem đội thường điều tra ngược bao lâu và ai cần đọc."),
    h("From two machines to two hundred",
      "Từ hai máy lên hai trăm máy"),
    p("EC2 measurements include CPU and network activity. Disk operations tell you about reads and writes where those measurements are available. They cannot tell you how much space remains on the filesystem where bookings are logged. For that and for memory usage in the guest operating system, you need a collector inside the machine.",
      "Các số đo EC2 quen thuộc gồm CPU và hoạt động mạng. Khi có số liệu đọc ghi đĩa, bạn biết máy đang đọc ghi bao nhiêu. Từ đó bạn vẫn chưa biết hệ thống tệp chứa log đặt chỗ còn bao nhiêu chỗ trống. Muốn biết điều ấy và mức dùng bộ nhớ trong hệ điều hành khách, bạn cần bộ thu chạy trong máy."),
    p("Suppose the log volume goes from 62 percent full to 91 and then 100. The application fails to write a record while the processor spends much of its time idle. A CPU alarm can stay quiet throughout the incident. Had you tracked free space and its rate of change, you could have asked whether the volume would fill before the next shift.",
      "Giả sử ổ chứa log từ mức đầy 62% lên 91% rồi 100%. Ứng dụng ghi bản ghi thất bại trong khi bộ xử lý phần lớn thời gian vẫn rảnh. Cảnh báo CPU có thể im suốt sự cố. Nếu theo dõi chỗ trống và tốc độ thay đổi, bạn đã có thể hỏi liệu ổ có đầy trước ca tiếp theo không."),
    p("The CloudWatch agent is software that can send selected measurements and files from the operating system to AWS. Include installation, permissions and collection settings in the template that creates new instances. Then check that a newly launched machine actually sends a sample and a log line. A successful installation alone tells you nothing about delivery.",
      "CloudWatch agent là phần mềm có thể gửi các số đo và tệp đã chọn từ hệ điều hành lên AWS. Đưa bước cài, quyền và cấu hình thu thập vào mẫu dựng máy mới. Sau đó kiểm tra xem máy vừa khởi động có thật sự gửi một mẫu đo và một dòng log không. Cài thành công chỉ cho bạn biết phần mềm đã có mặt."),
    soDo("A[Booking] --> B[Log] --> C[Group]\n  D[Disk usage] --> E[Agent] --> F[Metric] --> G[Alarm]",
      "A[Đặt chỗ] --> B[Log] --> C[Nhóm]\n  D[Mức dùng đĩa] --> E[Agent] --> F[Chỉ số] --> G[Cảnh báo]"),
    p("Reading two streams by hand is possible, but searching two hundred for the same request is slow. Give each request an identifier and record it consistently in structured logs, where each field has a name. CloudWatch Logs Insights lets you query records across selected groups and time ranges. Start with the time of the failed booking to keep the search focused.",
      "Bạn có thể đọc tay hai luồng, nhưng tìm cùng một yêu cầu trong hai trăm luồng sẽ rất chậm. Ứng dụng nên gắn mã yêu cầu và ghi mã ấy nhất quán trong log có cấu trúc, nơi mỗi trường có tên riêng. CloudWatch Logs Insights cho phép truy vấn các bản ghi trong những nhóm và khoảng thời gian đã chọn. Bắt đầu từ lúc đặt chỗ thất bại để thu hẹp phạm vi tìm."),
    loi("The team keeps logs on each machine because it expects to sign in later and read them. When Auto Scaling replaces an unhealthy instance, the local evidence can disappear with it. Even a remote collector may miss the last events, so test how quickly records arrive and look for gaps.",
      "Đội giữ log trên từng máy vì nghĩ sau này có thể vào đọc. Khi Auto Scaling thay máy không khoẻ, bằng chứng cục bộ có thể biến mất theo máy. Ngay cả bộ thu từ xa cũng có thể hụt những sự kiện cuối, nên cần đo độ trễ gửi và tìm khoảng trống."),
    h("When the warning light comes on",
      "Khi đèn báo sáng"),
    p("Monitoring resembles the temperature warning light in a car. You decide what to measure and what should trigger a warning. Observability is the ability to infer what is happening inside a system from its outputs, including when the question comes as a surprise. You might know bookings are slow and still need to discover which dependency changed.",
      "Giám sát (monitoring) giống đèn báo nóng máy trên xe. Bạn quyết định đo gì và lúc nào cần báo. Khả năng quan sát (observability) là khả năng suy ra chuyện bên trong hệ thống từ dữ liệu nó phát ra, kể cả khi câu hỏi đến bất ngờ. Bạn có thể biết đặt chỗ đang chậm mà vẫn phải tìm xem thành phần phụ thuộc nào vừa thay đổi."),
    p("A trace follows one request across services. For LabFlow, a metric shows when the slowdown began, a trace locates a long wait in the booking path and a log explains what the service was trying to do. Correlate them by time, service and request context. A rise in disk usage at the same time is a lead worth checking, not proof of cause.",
      "Dấu vết (trace) theo một yêu cầu qua nhiều dịch vụ. Với LabFlow, chỉ số cho biết lúc bắt đầu chậm, dấu vết chỉ ra đoạn chờ lâu trên đường đặt chỗ, còn log giải thích dịch vụ đang làm gì. Nối chúng theo thời gian, dịch vụ và ngữ cảnh yêu cầu. Đĩa tăng cùng lúc là manh mối đáng kiểm tra, chưa đủ để kết luận nguyên nhân."),
    h("Four decisions for the rest of the chapter",
      "Bốn quyết định cho phần còn lại của chương"),
    p("First decide what to collect. A metric filter turns matching log events into measurements, while a subscription filter forwards matching records for further processing. Embedded Metric Format (EMF) lets an application include metric definitions and values in structured logs. You will compare these approaches with direct measurements from the agent.",
      "Trước hết hãy chọn dữ liệu cần thu. Bộ lọc chỉ số (metric filter) biến sự kiện log khớp mẫu thành số đo, còn bộ lọc đăng ký (subscription filter) chuyển bản ghi khớp đi xử lý tiếp. Định dạng chỉ số nhúng (EMF) cho phép ứng dụng ghi định nghĩa và giá trị chỉ số trong log có cấu trúc. Bạn sẽ so sánh các cách ấy với số đo trực tiếp từ agent."),
    p("Next decide when to wake someone. Two hundred individual alarms can send a flood of messages during a brief network interruption. Repeated noise leads to alert fatigue, where people start overlooking real trouble. A composite alarm combines alarm states, metric math calculates quantities such as error rates and anomaly detection compares a series with its expected range.",
      "Tiếp theo là lúc nào cần đánh thức người trực. Hai trăm cảnh báo riêng có thể dội tin liên tục khi mạng gián đoạn ngắn. Tiếng ồn lặp lại gây mệt mỏi vì cảnh báo (alert fatigue), khiến người trực dễ bỏ sót lỗi thật. Cảnh báo tổng hợp (composite alarm) kết hợp trạng thái, phép tính chỉ số (metric math) tính các đại lượng như tỷ lệ lỗi, còn phát hiện bất thường (anomaly detection) so chuỗi số đo với khoảng dự kiến."),
    p("Then test a real user journey with a scheduled synthetic check, often called a canary. A successful internal check can coexist with a broken public booking page. Finally, decide how a central operations team can inspect production across accounts and Regions without mixing up test traffic with customer traffic.",
      "Sau đó thử hành trình người dùng bằng lượt kiểm tra tổng hợp theo lịch, thường gọi là canary. Kiểm tra nội bộ có thể thành công trong lúc trang đặt chỗ công khai đã hỏng. Cuối cùng, hãy tính cách để đội vận hành trung tâm quan sát môi trường thật qua nhiều tài khoản và vùng mà vẫn phân biệt được lưu lượng thử với khách thật."),
    p("Imagine the same service running in development, staging and production. A test that deliberately fills a disk could make the combined chart look alarming. Conversely, averaging across environments might hide a production failure. Label the environment and Region and keep a way to drill down to the affected instance before deciding who should act.",
      "Hình dung cùng dịch vụ chạy ở môi trường phát triển, kiểm thử và sản xuất. Bài thử cố tình làm đầy đĩa có thể khiến biểu đồ chung trông đáng lo. Ngược lại, lấy trung bình qua các môi trường có thể che lỗi thật. Gắn nhãn môi trường và vùng, giữ đường tra xuống từng máy bị ảnh hưởng trước khi quyết định ai xử lý."),
  ],
  may: true,
  phut: 25,
  viec: [
    ["Spend ten minutes drawing the booking path and naming one signal at each step. Mark which evidence would survive replacement and where you would look for it.","Dành mười phút vẽ đường đặt chỗ và ghi một tín hiệu ở mỗi bước. Đánh dấu bằng chứng nào còn sau khi thay máy và nơi bạn sẽ tìm."],
    ["Create a local file named shift.js with three observations of CPU and disk use. Use 80 percent for CPU and 90 percent for disk as illustrative thresholds. Add a fourth observation where the disk reading is missing.","Tạo tệp shift.js trên máy với ba lần đo CPU và mức dùng đĩa. Dùng ngưỡng minh hoạ 80% cho CPU và 90% cho đĩa. Thêm lần đo thứ tư bị thiếu số liệu đĩa."],
    ["Run node shift.js and compare the two columns. Write a short handover explaining when you would investigate and how you would distinguish missing data from a healthy disk.","Chạy node shift.js rồi so hai cột. Viết lời bàn giao ngắn giải thích khi nào bạn điều tra và cách phân biệt thiếu số đo với đĩa khoẻ."],
  ],
  giai: [
    chay(`const readings = [[24, 62], [28, 91], [19, 100], [21, null]]
function check(value, limit) {
  if (value === null) return "MISSING"
  return value > limit ? "ALARM" : "OK"
}
for (const [cpu, disk] of readings) {
  console.log("CPU", check(cpu, 80), "disk", check(disk, 90))
}`, `CPU OK disk OK
CPU OK disk ALARM
CPU OK disk ALARM
CPU OK disk MISSING`),
    p("The first line pairs readings taken at the same time. The function checks for missing data before comparing a number with its threshold. The loop prints one decision per signal and observation. This exercise uses single samples so you can see the blind spot without waiting for an alarm evaluation window.",
      "Dòng đầu ghép các số đo cùng thời điểm. Hàm kiểm tra dữ liệu thiếu trước khi so số với ngưỡng. Vòng lặp in quyết định cho từng tín hiệu ở mỗi lượt đo. Bài tập dùng từng mẫu riêng để bạn thấy điểm mù ngay mà khỏi chờ hết cửa sổ đánh giá cảnh báo."),
    p("My handover would start at the second observation. Check which files are growing, confirm that the log stream still receives events and look for failed writes. At the fourth observation, check the collector and its delivery path before declaring recovery. A successful booking test would add evidence about the customer experience.",
      "Mình sẽ bàn giao từ lần đo thứ hai. Kiểm tra tệp nào đang phình, xác nhận luồng log còn nhận sự kiện và tìm lỗi ghi. Đến lần thứ tư, kiểm tra bộ thu và đường gửi trước khi công bố đã hồi phục. Một lượt đặt chỗ thử thành công sẽ bổ sung bằng chứng về trải nghiệm khách hàng."),
  ],
  tuKiem: [
    [["Can CPU tell you when a filesystem fills up?","CPU có cho biết khi nào hệ thống tệp đầy không?"],
      ["A process can be idle while writes fail. Track filesystem use directly because the measurements describe different resources.","Tiến trình có thể rảnh trong khi thao tác ghi thất bại. Cần đo mức dùng hệ thống tệp trực tiếp vì hai số đo nói về hai tài nguyên khác nhau."]],
    [["Why keep a request identifier in logs?","Vì sao ghi mã yêu cầu trong log?"],
      ["It lets you find related events across streams even when requests overlap. Without it you may combine two customers’ actions into a misleading timeline.","Mã giúp tìm các sự kiện liên quan giữa nhiều luồng dù các yêu cầu chồng nhau. Thiếu mã, bạn có thể ghép hành động của hai khách thành dòng thời gian sai."]],
    [["What would you check after adding a new account?","Thêm tài khoản mới xong cần kiểm tra gì?"],
      ["Look for a known test event from the correct environment and Region in the central view. A dashboard can look complete while an entire account is missing.","Tìm một sự kiện thử đã biết từ đúng môi trường và vùng trên màn hình trung tâm. Bảng theo dõi có thể trông đầy đủ dù thiếu cả một tài khoản."]],
    [["Why investigate a quiet alarm after replacement?","Sao cần chú ý cảnh báo im lặng sau khi thay máy?"],
      ["The replacement may have a different identifier or no collector. Verify the alarm’s target and recent samples before trusting the silence.","Máy thay thế có thể mang mã khác hoặc thiếu bộ thu. Kiểm tra đích của cảnh báo và mẫu đo gần nhất trước khi tin vào sự im lặng."]],
  ],
  phongVan: [
    [["How would you monitor a growing fleet?","Em giám sát đàn máy đang tăng thế nào?"],
      ["“I’d start with failures customers notice and work back to the machines. I’d put the collector in the launch template and test a replacement. Then I’d page on service impact and keep individual machine signals for diagnosis.”","“Em bắt đầu từ lỗi khách cảm nhận rồi lần về máy. Em đưa bộ thu vào mẫu khởi chạy và thử thay một máy. Sau đó em gọi người trực theo ảnh hưởng dịch vụ, còn tín hiệu từng máy dùng để chẩn đoán.”"]],
    [["What does observability add?","Khả năng quan sát bổ sung gì?"],
      ["“My alarm tells me bookings are slow. With a trace and related logs I can ask where one request waited and what happened there. That helps me investigate a fault I never wrote a threshold for.”","“Cảnh báo cho em biết đặt chỗ chậm. Với dấu vết và log liên quan, em hỏi được một yêu cầu đã chờ ở đâu và chuyện gì xảy ra tại đó. Nhờ vậy em điều tra được lỗi chưa từng đặt ngưỡng.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-5-2-agent-log", "Collect the missing measurements and turn logs into signals.", "Thu số đo còn thiếu và biến log thành tín hiệu."),
  lien: [link("cloud-aws", "aws-10-1-logs", "Cloud AWS · Logs", "Cloud AWS · Nhật ký"),
    link("observability-monitoring", "obs-0-2-ba-tru-cot", "Observability · Three pillars", "Observability · Ba trụ cột")],
});
