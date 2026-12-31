import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At 1:45 on a weekend morning, the LabFlow payment service starts returning server errors on 12 percent of requests after an evening patch. An email might sit unread until Monday. A blind restart could interrupt transactions. You’ll design a response plan that reaches a real person, gives the team a safe first step and records what happened for the review.","Một giờ bốn mươi lăm sáng cuối tuần, dịch vụ thanh toán LabFlow trả lỗi máy chủ cho 12% yêu cầu sau đợt vá buổi tối. Thư điện tử có thể nằm đó tới thứ Hai. Khởi động lại mù quáng có thể làm gián đoạn giao dịch. Bạn sẽ thiết kế kế hoạch gọi đúng người, cho đội bước đầu an toàn và ghi lại chuyện xảy ra để hậu kiểm."],
  noiDung: [
    h("Who takes responsibility?",
      "Ai nhận trách nhiệm?"),
    p("At 1:45 the alarm tells you that the error rate has crossed LabFlow’s five percent threshold. Should you declare an incident? Look at how many customers are affected and whether a payment can fail on screen but still be recorded. That second question matters because asking the customer to try again could create a second charge.",
      "Lúc 1 giờ 45, cảnh báo cho biết tỷ lệ lỗi đã vượt ngưỡng 5% của LabFlow. Bạn có nên tuyên bố sự cố ngay không? Trước hết xem bao nhiêu khách bị ảnh hưởng và liệu có giao dịch nào báo lỗi trên màn hình nhưng vẫn được ghi nhận không. Câu hỏi thứ hai quan trọng vì nếu bảo khách thử lại, bạn có thể khiến họ bị tính tiền hai lần."),
    p("Once the team declares an incident, someone needs to decide what to do while the engineers investigate. The <strong>incident commander</strong> assigns the work and coordinates the decision to roll back. A technical responder checks the patch, while a <strong>scribe</strong> records what the team knew at each decision. On a small shift you might play two roles, but everyone should know who can approve the rollback.",
      "Khi đội tuyên bố sự cố, cần có người điều phối quyết định trong lúc kỹ sư điều tra. <strong>Người chỉ huy sự cố</strong> (incident commander) giao việc và điều phối quyết định quay lui. Kỹ sư ứng cứu kiểm tra bản vá, còn <strong>thư ký</strong> (scribe) ghi lại những gì đội biết tại mỗi thời điểm ra quyết định. Ca ít người có thể kiêm hai vai trò, nhưng ai cũng cần biết người có quyền duyệt quay lui."),
    h("Planning for existing and new installations",
      "Lập kế hoạch cho hệ thống hiện có và mới"),
    p("The video uses AWS Systems Manager Incident Manager as the team’s emergency coordination centre. AWS stopped accepting new customers for Incident Manager on 7 November 2025. If LabFlow already uses it, the next sections will help you read its configuration. For a new account, start with the same questions about who gets called and who takes over if nobody answers.",
      "Video dùng AWS Systems Manager Incident Manager làm trung tâm điều phối khẩn cấp của đội. AWS đã ngừng nhận khách mới cho Incident Manager từ 07/11/2025. Nếu LabFlow đang dùng dịch vụ này thì các phần sau sẽ giúp bạn đọc cấu hình sẵn có. Với tài khoản mới, bạn vẫn bắt đầu từ hai câu hỏi ai được gọi và ai tiếp quản nếu chẳng ai trả lời."),
    p("For a new account, you can create an <strong>OpsItem</strong> in Systems Manager OpsCenter to track the payment problem and the work that follows. Who will wake the engineer? Pair the record with an on-call service that supports schedules, acknowledgement and escalation. Test the two together by opening a drill incident and checking who actually accepts it.",
      "Với tài khoản mới, bạn có thể tạo một <strong>OpsItem</strong> trong Systems Manager OpsCenter để theo dõi lỗi thanh toán và những việc cần làm sau đó. Vậy ai sẽ đánh thức kỹ sư? Bạn nối hồ sơ ấy với dịch vụ trực có lịch, có bước xác nhận và biết chuyển sang người tiếp theo khi người đầu im lặng. Thử cả hai bằng một sự cố diễn tập rồi xem ai thực sự nhận việc."),
    p("What happens if the Region hosting the payment service is also the one you normally use to read incident records? In Incident Manager, you first set up a <strong>replication set</strong> to choose where those records are copied. Using more than one Region gives the team another place to look. During a drill, try opening the record there with the duty role, since a missing key permission can make the copy useless when you need it.",
      "Nếu vùng đang chạy dịch vụ thanh toán cũng là nơi bạn thường đọc hồ sơ sự cố thì sao? Trong Incident Manager, trước hết bạn tạo <strong>bộ nhân bản</strong> (replication set) để chọn nơi sao chép hồ sơ. Dùng nhiều vùng cho đội thêm một nơi để tra cứu. Khi diễn tập, bạn thử mở hồ sơ ở vùng dự phòng bằng vai trò trực, vì thiếu quyền dùng khoá có thể khiến bản sao trở nên vô dụng đúng lúc cần."),
    h("Reading a response plan",
      "Đọc kế hoạch phản ứng"),
    p("A response plan is the emergency procedure the team prepares before the phone rings. Its incident template gives the incident a title, summary and impact level. In the lecture’s payment example, impact is set to two, with one representing the highest impact. Reassess the level once you know whether customers can still complete transactions.",
      "Kế hoạch phản ứng (response plan) là quy trình khẩn đội chuẩn bị trước khi điện thoại reo. Mẫu sự cố (incident template) cấp tiêu đề, tóm tắt và mức tác động. Trong ví dụ thanh toán của lời giảng, impact đặt bằng hai, còn một biểu thị tác động cao nhất. Đánh giá lại mức ấy khi biết khách còn hoàn tất giao dịch được không."),
    p("The dedupeString field supplies a key for grouping related reports. If a database outage triggers twenty alarms in a minute, the team needs one coordinated response with supporting evidence. Choose a key specific to the affected service and environment. A single key for every production problem risks merging two independent incidents.",
      "Trường dedupeString cấp khoá gom báo cáo liên quan. Nếu cơ sở dữ liệu hỏng làm hai mươi cảnh báo reo trong một phút, đội cần một đợt ứng cứu chung có bằng chứng kèm theo. Chọn khoá riêng cho dịch vụ và môi trường bị ảnh hưởng. Một khoá chung cho mọi lỗi sản xuất có thể gộp nhầm hai sự cố độc lập."),
    p("Suppose you are reading the plan for LabFlow payments. After the template you reach the engagement targets, which tell the service whom to contact, followed by the channel where responders meet. The runbook action can gather deployment details and payment metrics while the team assembles. Its role must trust the service that runs it, and a diagnostic runbook needs only the permissions to collect those particular records.",
      "Giả sử bạn đang đọc kế hoạch thanh toán LabFlow. Sau phần mẫu là danh sách người cần gọi (engagement targets), tiếp đó là kênh để đội ứng cứu gặp nhau. Hành động runbook có thể thu thông tin triển khai và chỉ số thanh toán trong lúc đội tập hợp. Vai trò của runbook phải cho phép dịch vụ thực thi mượn quyền, còn runbook chẩn đoán chỉ cần quyền thu đúng những bản ghi ấy."),
    p("How does the alarm find that plan? In the alarm’s action list, look for the plan’s resource identifier, its ARN. When the payment alarm enters ALARM, the action can open the incident and start the response. If the chart turns red but no record appears, check whether actions are enabled and whether the service can invoke the target. This AWS configuration is for reading only and has not been run.",
      "Cảnh báo tìm kế hoạch ấy ở đâu? Trong danh sách hành động của cảnh báo, bạn tìm mã định danh ARN của kế hoạch. Khi cảnh báo thanh toán chuyển sang ALARM, hành động có thể mở hồ sơ và bắt đầu ứng cứu. Nếu biểu đồ đỏ mà không thấy hồ sơ, bạn xem hành động đã bật chưa và dịch vụ có quyền gọi đích không. Cấu hình AWS này để đọc hiểu, chưa chạy."),
    soDo("A[Payment alarm] --> B[Response plan]\n  B --> C[Diagnostic runbook]\n  B --> D[Primary contact]\n  D --> E[Backup if silent]",
      "A[Cảnh báo thanh toán] --> B[Kế hoạch phản ứng]\n  B --> C[Runbook chẩn đoán]\n  B --> D[Người trực chính]\n  D --> E[Dự phòng nếu im lặng]"),
    h("Reaching the right person",
      "Gọi đúng người"),
    p("A contact holds verified communication channels. An engagement plan can send a text first and try a voice call three minutes later if the person has not responded. An on-call schedule rotates responsibility and an override temporarily replaces someone who is away. Verify the effective roster for the exact time of the incident, including the time zone.",
      "Hồ sơ liên hệ (contact) chứa kênh liên lạc đã xác minh. Kế hoạch liên hệ (engagement plan) có thể nhắn tin trước rồi gọi thoại sau ba phút nếu người nhận chưa phản hồi. Lịch trực (on-call schedule) xoay trách nhiệm và thiết lập thay ca (override) tạm thay người vắng. Xác minh danh sách trực có hiệu lực đúng lúc xảy ra sự cố, kể cả múi giờ."),
    p("An escalation plan moves to another responder when acknowledgement is overdue. In the example, the team lead is next at minute ten if nobody has acknowledged. Keep the backup independent of the first person’s phone and network where possible. Acknowledgement means someone has taken responsibility. It gives the team a named owner while the fault may still be affecting customers.",
      "Kế hoạch leo thang (escalation plan) chuyển sang người khác khi quá hạn xác nhận. Trong ví dụ, trưởng nhóm là người tiếp theo ở phút mười nếu chưa ai xác nhận. Nếu có thể, giữ đường dự phòng độc lập với điện thoại và mạng của người đầu. Xác nhận nghĩa là có người đã nhận trách nhiệm. Đội biết ai phụ trách trong lúc lỗi có thể vẫn ảnh hưởng khách."),
    loi("A team treats a delivered message as acceptance because the notification system reports success. The phone may be silent and nobody joins the incident. Require explicit acknowledgement and test the backup path during a drill.",
      "Đội coi tin đã giao là đã nhận việc vì hệ thống gửi báo thành công. Điện thoại có thể im và chẳng ai tham gia ứng cứu. Yêu cầu xác nhận rõ ràng và thử đường dự phòng khi diễn tập."),
    h("From the incident room to the review",
      "Từ phòng ứng cứu tới hậu kiểm"),
    p("While checkout is failing, the engineer who checked the patch needs a place to tell everyone what changed. In a shared chat room, the scribe can link that observation to the alarm and record who approved the next step. The AWS integration once called AWS Chatbot is now Amazon Q Developer in chat applications. If someone in the room asks for emergency access, verify their identity through the team’s established channel before approving anything.",
      "Trong lúc thanh toán lỗi, kỹ sư vừa kiểm tra bản vá cần chỗ báo cho mọi người biết điều gì đã thay đổi. Trong phòng chat chung, thư ký có thể nối nhận xét ấy với cảnh báo rồi ghi ai duyệt bước tiếp theo. Tích hợp AWS từng gọi là AWS Chatbot nay mang tên Amazon Q Developer in chat applications. Nếu có người trong phòng xin quyền khẩn, bạn xác minh danh tính qua kênh đội đã thống nhất trước khi duyệt."),
    p("Before closing the incident, compare the error rate with its earlier baseline and check a safe payment test. Look for transactions whose outcome is still uncertain and hand those to the responsible team. A green dashboard can arrive before the customer’s outstanding problem has been resolved.",
      "Trước khi đóng sự cố, so tỷ lệ lỗi với mức trước đó rồi kiểm tra một lượt thanh toán thử an toàn. Tìm giao dịch chưa rõ kết quả và bàn giao cho đội phụ trách. Bảng theo dõi có thể xanh trước khi vấn đề còn tồn đọng của khách được giải quyết."),
    p("A blameless postmortem asks what made the failure possible and what delayed recovery. Mean time to acknowledge (MTTA) averages the delay until someone accepts responsibility. Define mean time to recovery (MTTR) consistently for your team, including the start and end events. Assign each improvement an owner and a due date in the work tracker.",
      "Hậu kiểm không đổ lỗi (blameless postmortem) hỏi điều gì khiến lỗi xảy ra và điều gì làm chậm hồi phục. Thời gian xác nhận trung bình (MTTA) lấy trung bình độ trễ tới lúc có người nhận trách nhiệm. Định nghĩa nhất quán thời gian hồi phục trung bình (MTTR) cho đội, gồm sự kiện đầu và cuối. Giao từng cải tiến cho người phụ trách kèm hạn trong hệ thống theo dõi việc."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Write a local timeline for the payment incident. Use minute zero for the alarm, minute three for a call and minute five for backup escalation. Simulate acknowledgement at minute seven and recovery at minute twenty.","Viết dòng thời gian cục bộ cho sự cố thanh toán. Dùng phút không cho cảnh báo, phút ba cho cuộc gọi và phút năm cho leo thang dự phòng. Mô phỏng xác nhận phút bảy và hồi phục phút hai mươi."],
    ["Add another incident acknowledged at minute two and resolved at minute ten. Calculate the two averages and decide which contact stages should run in each case.","Thêm sự cố xác nhận phút hai và giải quyết phút mười. Tính hai trung bình rồi quyết định chặng liên hệ nào chạy trong từng ca."],
    ["Draft a handover with the incident key, current impact and a diagnostic step. Add one follow-up task that would improve the next response.","Soạn bàn giao gồm khoá sự cố, tác động hiện tại và bước chẩn đoán. Thêm việc cải tiến phản ứng lần sau."],
  ],
  giai: [
    chay(`const stages = [[0, "text"], [3, "call"], [5, "backup"], [10, "lead"]]
const incidents = [{ ack: 7, recovery: 20 }, { ack: 2, recovery: 10 }]
for (const { ack } of incidents) {
  const sent = stages.filter(([minute]) => minute < ack)
  console.log(sent.map(([, channel]) => channel).join(" -> "))
}
for (const key of ["ack", "recovery"]) {
  const sum = incidents.reduce((total, item) => total + item[key], 0)
  console.log(key, sum / incidents.length, "minutes")
}`, `text -> call -> backup
text
ack 4.5 minutes
recovery 15 minutes`),
    p("The stages array gives the minute and contact method for each attempt. The next line records acknowledgement and recovery for two incidents, measured from their respective alarms. The loop keeps only stages scheduled before acknowledgement, so the first case reaches the backup but the second stops after the text. The last loop averages the two columns separately, giving 4.5 minutes to acknowledge and 15 to recover.",
      "Mảng stages ghi phút và cách liên hệ cho từng lượt. Dòng kế ghi thời gian xác nhận và hồi phục của hai sự cố, tính từ lúc mỗi cảnh báo reo. Vòng lặp chỉ giữ chặng trước lúc xác nhận nên ca đầu gọi tới người dự phòng, còn ca sau dừng ngay sau tin nhắn. Vòng cuối lấy trung bình riêng từng cột, được 4,5 phút để xác nhận và 15 phút để hồi phục."),
    p("For production payments I would report 12 percent server errors and ask the responder to compare failed transactions with the evening patch. The follow-up owner should test the backup roster before the next weekend and record whether the backup acknowledged within the agreed time.",
      "Với thanh toán sản xuất mình sẽ báo 12% lỗi máy chủ rồi đề nghị người ứng cứu so giao dịch lỗi với đợt vá tối. Người nhận việc tiếp theo cần thử danh sách dự phòng trước cuối tuần tới và ghi xem dự phòng có xác nhận đúng hạn đã thống nhất không."),
  ],
  tuKiem: [
    [["Why prepare a response plan early?","Sao chuẩn bị kế hoạch sớm?"],
      ["The team can choose roles and permissions calmly. During the incident it can start diagnosis immediately.","Đội có thể bình tĩnh chọn vai trò và quyền. Khi có sự cố đội bắt đầu chẩn đoán ngay."]],
    [["Why use an override?","Sao dùng thiết lập thay ca?"],
      ["A temporary absence changes who should receive the alert. An override preserves the regular rotation after the absence ends.","Vắng tạm thời làm đổi người cần nhận cảnh báo. Thay ca giữ lịch xoay thường lệ sau khi người đó trở lại."]],
    [["What does deduplication solve?","Gộp trùng giải quyết gì?"],
      ["Related notices can share a response and timeline. A narrow key keeps unrelated failures separate.","Thông báo liên quan có thể chung đợt ứng cứu và dòng thời gian. Khoá hẹp giữ lỗi độc lập tách riêng."]],
    [["Why measure recovery separately?","Sao đo hồi phục riêng?"],
      ["Acknowledgement can be quick while recovery takes hours. The two measures reveal different delays.","Xác nhận có thể nhanh trong khi hồi phục mất hàng giờ. Hai số đo chỉ ra độ trễ khác nhau."]],
  ],
  phongVan: [
    [["What would you build for a new account?","Em dựng gì cho tài khoản mới?"],
      ["“I’d verify service eligibility first. I’d use a work tracker and an on-call system with tested escalation. I’d run a drill from alarm to acknowledgement before trusting it overnight.”","“Em kiểm tra điều kiện sử dụng dịch vụ trước. Em dùng hệ thống theo dõi việc và nền tảng trực đã thử leo thang. Em diễn tập từ báo động tới xác nhận trước khi tin dùng qua đêm.”"]],
    [["How do you run a blameless review?","Em hậu kiểm không đổ lỗi thế nào?"],
      ["“I’d reconstruct what the team knew at each decision. If a delayed page cost us time, I’d assign a roster test and set a deadline. I’d check the result at the next drill.”","“Em dựng lại những gì đội biết tại mỗi quyết định. Nếu gọi chậm làm mất thời gian, em giao việc thử lịch trực và đặt hạn. Em kiểm tra kết quả ở buổi diễn tập sau.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-6-4-go-loi-trien-khai", "Investigate failed deployments from the first useful symptom.", "Điều tra triển khai hỏng từ triệu chứng đầu tiên có ích."),
  lien: [link("incident-response", "ir-2-3-leo-thang", "Escalation", "Leo thang"),
    link("incident-response", "ir-10-2-mau", "Postmortem template", "Mẫu hậu kiểm")],
});
