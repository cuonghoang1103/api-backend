import { bai, p, h, loi, soDo, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At 1:45 on a weekend morning, the LabFlow payment service starts returning server errors on 12 percent of requests after an evening patch. An email might sit unread until Monday. A blind restart could interrupt transactions. You’ll design a response plan that reaches a real person, gives the team a safe first step and records what happened for the review.","Một giờ bốn mươi lăm sáng cuối tuần, dịch vụ thanh toán LabFlow trả lỗi máy chủ cho 12% yêu cầu sau đợt vá buổi tối. Thư điện tử có thể nằm đó tới thứ Hai. Khởi động lại mù quáng có thể làm gián đoạn giao dịch. Bạn sẽ thiết kế kế hoạch gọi đúng người, cho đội bước đầu an toàn và ghi lại chuyện xảy ra để hậu kiểm."],
  noiDung: [
    h("Who takes responsibility?",
      "Ai nhận trách nhiệm?"),
    p("In the incident-response course you learned to detect and classify a problem, coordinate containment, restore service and review the outcome. Here the first decision is whether to declare an incident. A jump above the team’s five percent threshold is a reason to check how many customers are affected and whether payments are being recorded correctly.",
      "Trong khoá incident-response bạn đã học phát hiện và phân loại vấn đề, điều phối khoanh vùng, khôi phục dịch vụ rồi xem lại kết quả. Ở đây quyết định đầu là có tuyên bố sự cố không. Tỷ lệ vượt ngưỡng 5% của đội là lý do để kiểm tra bao nhiêu khách bị ảnh hưởng và giao dịch có được ghi đúng không."),
    p("An incident commander coordinates decisions and assigns work. A technical responder investigates the failure and prepares a safe change. A scribe records time, observations and decisions so the team can reconstruct the incident afterwards. On a small team one person may hold several roles, but everyone should know who can authorise a rollback.",
      "Người chỉ huy sự cố (incident commander) điều phối quyết định và giao việc. Kỹ sư ứng cứu điều tra lỗi và chuẩn bị thay đổi an toàn. Thư ký (scribe) ghi thời gian, quan sát và quyết định để đội dựng lại sự cố sau đó. Trong đội nhỏ một người có thể giữ nhiều vai trò, nhưng ai cũng cần biết người có quyền duyệt quay lui."),
    h("Planning for existing and new installations",
      "Lập kế hoạch cho hệ thống hiện có và mới"),
    p("The lecture describes AWS Systems Manager Incident Manager as an emergency coordination centre. It also reports that the service stopped accepting new customers. For a new design, plan an alternative and verify current eligibility in the AWS documentation before relying on Incident Manager. The configuration below explains how an existing installation works.",
      "Lời giảng ví AWS Systems Manager Incident Manager với trung tâm điều phối cấp cứu. Video cũng cho biết dịch vụ đã ngừng nhận khách mới. Với thiết kế mới, dự kiến phương án thay thế và kiểm tra điều kiện sử dụng hiện hành trong tài liệu AWS trước khi dựa vào Incident Manager. Phần cấu hình dưới đây giải thích cách hệ thống hiện có hoạt động."),
    p("For a new team, an OpsItem in Systems Manager OpsCenter can track an operational issue and its follow-up work. Pair that record with an on-call platform that supports acknowledgement, schedules and escalation. Check who owns each integration and test the complete path. Creating a work item alone gives you no assurance that somebody has been woken up.",
      "Với đội mới, mục công việc OpsItem trong Systems Manager OpsCenter có thể theo dõi vấn đề vận hành và việc tiếp theo. Kết hợp hồ sơ ấy với nền tảng trực hỗ trợ xác nhận, lịch và leo thang. Xem ai phụ trách từng tích hợp rồi thử toàn đường. Chỉ tạo mục công việc chưa bảo đảm có người đã được đánh thức."),
    p("In the existing Incident Manager design, a replication set defines Regions for incident data replication. Set it up before creating response plans and consider more than one Region for resilience. Check encryption key access and practise finding the record from the alternate Region. The notification channel and the team’s access path also need to survive the outage.",
      "Trong thiết kế Incident Manager hiện có, bộ nhân bản (replication set) xác định các vùng nhân bản dữ liệu sự cố. Thiết lập bộ này trước khi tạo kế hoạch phản ứng và cân nhắc nhiều vùng để tăng khả năng chịu lỗi. Kiểm tra quyền dùng khoá mã hoá rồi tập tìm hồ sơ từ vùng dự phòng. Kênh thông báo và đường truy cập của đội cũng cần sống sót qua sự cố."),
    h("Reading a response plan",
      "Đọc kế hoạch phản ứng"),
    p("A response plan is the emergency procedure the team prepares before the phone rings. Its incident template gives the incident a title, summary and impact level. In the lecture’s payment example, impact is set to two, with one representing the highest impact. Reassess the level once you know whether customers can still complete transactions.",
      "Kế hoạch phản ứng (response plan) là quy trình khẩn đội chuẩn bị trước khi điện thoại reo. Mẫu sự cố (incident template) cấp tiêu đề, tóm tắt và mức tác động. Trong ví dụ thanh toán của lời giảng, impact đặt bằng hai, còn một biểu thị tác động cao nhất. Đánh giá lại mức ấy khi biết khách còn hoàn tất giao dịch được không."),
    p("The dedupeString field supplies a key for grouping related reports. If a database outage triggers twenty alarms in a minute, the team needs one coordinated response with supporting evidence. Choose a key specific to the affected service and environment. A single key for every production problem risks merging two independent incidents.",
      "Trường dedupeString cấp khoá gom báo cáo liên quan. Nếu cơ sở dữ liệu hỏng làm hai mươi cảnh báo reo trong một phút, đội cần một đợt ứng cứu chung có bằng chứng kèm theo. Chọn khoá riêng cho dịch vụ và môi trường bị ảnh hưởng. Một khoá chung cho mọi lỗi sản xuất có thể gộp nhầm hai sự cố độc lập."),
    p("Read the response plan from the template to the engagement targets, chat channel and runbook action. The engagement targets identify whom to contact. The runbook can collect recent deployment details and payment metrics before anyone changes the service. Check the trust relationship for the service assuming the role and restrict the role’s permissions to those diagnostic steps.",
      "Đọc kế hoạch từ mẫu tới đích liên hệ, kênh chat và hành động runbook. Đích liên hệ xác định cần gọi ai. Runbook có thể thu thông tin triển khai gần đây và chỉ số thanh toán trước khi ai đó đổi dịch vụ. Kiểm tra quan hệ tin cậy cho dịch vụ mượn vai trò và giới hạn quyền của vai trò vào các bước chẩn đoán ấy."),
    p("In the alarm configuration, the action points to the response plan. When the error alarm enters ALARM, the integration can open an incident and start the planned response. Check that the alarm has actions enabled and that the target is authorised. This AWS configuration is for reading only and has not been run.",
      "Trong cấu hình cảnh báo, hành động trỏ tới kế hoạch phản ứng. Khi cảnh báo lỗi chuyển sang ALARM, tích hợp có thể mở sự cố và bắt đầu phản ứng đã định. Kiểm tra cảnh báo đã bật hành động và đích có quyền. Cấu hình AWS này để đọc hiểu, chưa chạy."),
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
    p("Use a shared incident channel for decisions and updates. Record the initial alarm, acknowledgements, diagnostic results, changes and recovery checks on a timeline. If someone requests emergency access over chat, verify the identity through an established channel. Urgency is a poor reason to approve an unexpected authentication prompt.",
      "Dùng kênh ứng cứu chung cho quyết định và cập nhật. Ghi cảnh báo đầu, xác nhận, kết quả chẩn đoán, thay đổi và kiểm tra hồi phục lên dòng thời gian. Nếu ai xin quyền khẩn qua chat, xác minh danh tính qua kênh đã thiết lập. Tình huống gấp không đủ lý do để duyệt yêu cầu xác thực bất ngờ."),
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
    p("The first array lists contact stages in minutes. Each incident stores elapsed times from its alarm. The loop prints stages that occur before acknowledgement and the final lines average each column. These are fictional drill timings and the script contacts nobody.",
      "Mảng đầu liệt kê chặng liên hệ theo phút. Mỗi sự cố lưu thời gian trôi qua từ lúc báo động. Vòng lặp in chặng trước lúc xác nhận và các dòng cuối lấy trung bình từng cột. Đây là thời gian diễn tập giả định và mã không liên hệ ai."),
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
