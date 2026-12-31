import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["A customer calls at the start of your shift. LabFlow has stopped accepting bookings, yet the CPU chart looks fine. The team has already replaced the failing instance, taking the only copy of the application log with it. This lesson will help you identify the missing evidence and plan monitoring for a fleet across several accounts.","Đầu ca trực, khách gọi báo LabFlow ngừng nhận đặt chỗ dù biểu đồ CPU vẫn đẹp. Đội đã thay máy lỗi, mất luôn bản log ứng dụng duy nhất. Bài này giúp bạn tìm bằng chứng còn thiếu và lập kế hoạch giám sát cả đàn máy qua nhiều tài khoản."],
  noiDung: [
    h("What the dashboard missed",
      "Bảng theo dõi bỏ sót gì?"),
    p("In the previous chapter you managed machines through Systems Manager without opening SSH. Inventory can tell you which packages a machine had and State Manager can help keep its configuration consistent. Now you need to reconstruct what happened to one booking just before a machine disappeared. Knowing the installed software gives you little to go on.",
      "Chương trước bạn quản lý máy qua Systems Manager mà khỏi mở SSH. Inventory cho biết máy có những gói nào, còn State Manager giúp giữ cấu hình nhất quán. Giờ bạn cần dựng lại chuyện xảy ra với một lượt đặt chỗ ngay trước khi máy biến mất. Biết phần mềm đã cài chỉ giúp được một phần nhỏ."),
    p("Suppose you want to know how many bookings failed between nine and ten. The application can write a <strong>log</strong> entry for each failed attempt, including the reason. If you count those entries every minute, the resulting series of numbers is a <strong>metric</strong>. A CloudWatch <strong>alarm</strong> can watch that series for you and send a message when the count crosses the limit you chose.",
      "Giả sử bạn muốn biết từ chín đến mười giờ có bao nhiêu lượt đặt chỗ thất bại. Ứng dụng có thể ghi một dòng <strong>log</strong> cho mỗi lượt lỗi, kèm lý do. Nếu cứ mỗi phút bạn đếm số dòng ấy một lần, chuỗi số thu được là một <strong>chỉ số</strong> (metric). <strong>Cảnh báo</strong> (alarm) của CloudWatch có thể theo dõi chuỗi này thay bạn và gửi tin khi số lỗi vượt ngưỡng bạn đặt."),
    p("A useful alarm answers a specific question. Should the duty engineer hear about average CPU above 80 percent for three consecutive five-minute periods? These are example settings, and the answer depends on how quickly customers feel the slowdown. A short spike can disappear into the average even while a few requests time out.",
      "Cảnh báo hữu ích trả lời một câu hỏi cụ thể. Có cần gọi người trực khi CPU trung bình vượt 80% trong ba khoảng liên tiếp, mỗi khoảng năm phút? Đây là cấu hình minh hoạ, còn câu trả lời phụ thuộc vào việc khách cảm nhận độ trễ nhanh đến đâu. Một đỉnh ngắn có thể chìm trong số trung bình dù vài yêu cầu đã hết thời gian chờ."),
    p("What if the complaint comes a week later? In CloudWatch Logs you can put the booking service’s records in one <strong>log group</strong> and give each machine a separate stream. That way you can search the whole group for the booking or read just the stream from the machine that handled it. The group’s retention setting decides how long those records remain available, so a seven-day investigation needs enough history to cover the delay in reporting too.",
      "Nếu khách đợi một tuần mới báo thì sao? Trong CloudWatch Logs, bạn có thể gom nhật ký dịch vụ đặt chỗ vào một <strong>nhóm log</strong> (log group), mỗi máy ghi vào một luồng riêng. Nhờ vậy bạn tìm được lượt đặt chỗ trên cả nhóm hoặc chỉ đọc luồng của máy đã xử lý yêu cầu ấy. Thời hạn giữ (retention) của nhóm quyết định bạn còn tra được bao lâu, nên nếu thường điều tra ngược bảy ngày thì cần tính cả thời gian khách chậm báo."),
    h("From two machines to two hundred",
      "Từ hai máy lên hai trăm máy"),
    p("EC2 measurements include CPU and network activity. Disk operations tell you about reads and writes where those measurements are available. They cannot tell you how much space remains on the filesystem where bookings are logged. For that and for memory usage in the guest operating system, you need a collector inside the machine.",
      "Các số đo EC2 quen thuộc gồm CPU và hoạt động mạng. Khi có số liệu đọc ghi đĩa, bạn biết máy đang đọc ghi bao nhiêu. Từ đó bạn vẫn chưa biết hệ thống tệp chứa log đặt chỗ còn bao nhiêu chỗ trống. Muốn biết điều ấy và mức dùng bộ nhớ trong hệ điều hành khách, bạn cần bộ thu chạy trong máy."),
    p("Suppose the log volume goes from 62 percent full to 91 and then 100. The application fails to write a record while the processor spends much of its time idle. A CPU alarm can stay quiet throughout the incident. Had you tracked free space and its rate of change, you could have asked whether the volume would fill before the next shift.",
      "Giả sử ổ chứa log từ mức đầy 62% lên 91% rồi 100%. Ứng dụng ghi bản ghi thất bại trong khi bộ xử lý phần lớn thời gian vẫn rảnh. Cảnh báo CPU có thể im suốt sự cố. Nếu theo dõi chỗ trống và tốc độ thay đổi, bạn đã có thể hỏi liệu ổ có đầy trước ca tiếp theo không."),
    p("Who can read the disk gauge before the machine fills up? Install the <strong>CloudWatch agent</strong> inside each LabFlow instance and tell it which filesystem to measure and which log file to follow. Put those instructions and the publishing permissions in the launch template. If you install it by hand on today’s machines, the next replacement can arrive without it and the chart will quietly lose a line.",
      "Ai đọc được đồng hồ dung lượng trước khi ổ đầy? Bạn cài <strong>CloudWatch agent</strong> trong từng máy LabFlow rồi chỉ cho nó biết cần đo hệ thống tệp nào và theo dõi tệp log nào. Đưa cả bước cài, cấu hình và quyền gửi dữ liệu vào mẫu khởi chạy. Nếu chỉ cài tay trên các máy hôm nay, máy thay thế ngày mai có thể thiếu agent và biểu đồ lặng lẽ mất một đường."),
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
    p("Say the booking service already records how long each request took. In the next lesson you’ll use a <strong>metric filter</strong> to count slow requests as they arrive. If the search team needs to see the actual messages, a <strong>subscription filter</strong> can forward those records instead. When you control the application code, you can also put the measurements and instructions for extracting them in the log itself, using Embedded Metric Format (EMF).",
      "Giả sử dịch vụ đặt chỗ đã ghi thời gian xử lý từng yêu cầu. Bài sau bạn sẽ dùng <strong>bộ lọc chỉ số</strong> (metric filter) để đếm lượt chậm ngay khi log đến. Nếu đội tìm kiếm cần đọc nguyên văn thông báo thì dùng <strong>bộ lọc đăng ký</strong> (subscription filter) để chuyển bản ghi cho họ. Khi sửa được mã ứng dụng, bạn còn có thể ghi cả số đo lẫn cách trích số ấy ngay trong log theo định dạng chỉ số nhúng (EMF)."),
    p("Now imagine every machine calls the same engineer when a network link flickers. After two hundred messages, the engineer may miss the one that matters, a problem known as <strong>alert fatigue</strong>. In lesson 5.3 you’ll use metric math to calculate the fraction of failed bookings and a composite alarm to combine that signal with slow checkout. For traffic that rises every lunchtime, anomaly detection can learn a range that varies with the hour.",
      "Giờ hình dung cứ mạng chập chờn là máy nào cũng gọi cùng một kỹ sư. Sau hai trăm tin, người ấy dễ bỏ sót tin quan trọng nhất, tình trạng gọi là <strong>mệt mỏi vì cảnh báo</strong> (alert fatigue). Trong bài 5.3 bạn sẽ dùng phép tính trên chỉ số (metric math) để tính tỷ lệ đặt chỗ thất bại rồi dùng cảnh báo tổng hợp (composite alarm) kết hợp tín hiệu ấy với độ trễ thanh toán. Với lưu lượng cứ trưa lại tăng, tính năng phát hiện bất thường (anomaly detection) có thể học khoảng dao động theo giờ."),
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
    p("Read the first pair as 24 percent CPU and 62 percent disk use at the same instant. The function checks for a missing value before it compares the reading with the limit, because JavaScript would otherwise treat null like zero in this comparison. The loop passes 80 for CPU and 90 for disk, so the second row shows exactly the warning that the original dashboard missed.",
      "Đọc cặp đầu tiên là CPU 24% và đĩa đã dùng 62% tại cùng một thời điểm. Hàm xét giá trị thiếu trước khi so với ngưỡng vì nếu bỏ bước ấy, JavaScript sẽ coi null như số không trong phép so sánh này. Vòng lặp truyền ngưỡng 80 cho CPU và 90 cho đĩa, nên hàng thứ hai hiện đúng cảnh báo mà bảng theo dõi ban đầu bỏ sót."),
    p("At 91 percent I’d ask which file grew since the previous reading and whether the application can still write to it. By the third row the disk is full, so I’d check for failed writes and try a safe booking. The final row tells me only that the disk reading disappeared. Until the agent sends a fresh value, I have no evidence that anyone freed space.",
      "Khi đĩa đầy 91%, mình sẽ hỏi tệp nào tăng từ lần đo trước và ứng dụng còn ghi được vào đó không. Đến hàng thứ ba thì ổ đã đầy, lúc ấy mình tìm lỗi ghi và thử một lượt đặt chỗ an toàn. Hàng cuối chỉ cho biết số đo đĩa đã biến mất. Phải đợi agent gửi giá trị mới thì mình mới biết có ai giải phóng được chỗ hay chưa."),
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
