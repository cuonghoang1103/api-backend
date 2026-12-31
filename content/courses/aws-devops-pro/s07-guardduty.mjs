import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["At 02:14 the LabFlow staging account shows unexpected activity on a server. A developer remembers a credential that may have reached a public repository. The team has millions of log entries and a few minutes to decide whether to wake the security engineer. You’ll read a threat report, route it to the right person and plan containment without losing the evidence.", "Lúc 02:14, tài khoản staging của LabFlow có hoạt động bất thường trên một máy chủ. Một lập trình viên nhớ có thông tin đăng nhập có thể đã lọt vào kho công khai. Đội có hàng triệu dòng nhật ký và vài phút để quyết định có cần gọi kỹ sư bảo mật dậy không. Bạn sẽ đọc báo cáo mối đe doạ, chuyển đúng người và lập kế hoạch cô lập để giữ bằng chứng."],
  noiDung: [
    h("The security desk",
      "Bàn trực an ninh"),
    p("Imagine a building manager who can see the entry register, electricity usage and calls from the front desk. A resident leaving with twenty suitcases before dawn deserves a closer look. Amazon GuardDuty looks for patterns in AWS activity using threat intelligence and behavioural analysis. Its report of suspicious activity is called a finding.",
      "Bạn hình dung người quản lý chung cư xem được sổ ra vào, lượng điện dùng và cuộc gọi từ quầy lễ tân. Một cư dân mang hai mươi va li ra trước bình minh đáng để tìm hiểu. Amazon GuardDuty tìm dấu hiệu trong hoạt động AWS bằng thông tin tình báo mối đe doạ và phân tích hành vi. Báo cáo hoạt động đáng ngờ gọi là phát hiện (finding)."),
    p("The foundation combines CloudTrail management activity, network flow information and DNS queries. One source shows an administrative request, another shows communication between endpoints and the third can reveal a domain lookup. GuardDuty receives independent feeds for this work. A team can get a finding even when it hasn’t configured its own VPC Flow Logs destination.",
      "Nền tảng kết hợp hoạt động quản trị CloudTrail, thông tin luồng mạng và truy vấn DNS. Một nguồn cho thấy yêu cầu quản trị, nguồn khác cho thấy liên lạc giữa các điểm cuối, nguồn thứ ba có thể cho biết tên miền được tra cứu. GuardDuty nhận luồng dữ liệu độc lập. Đội có thể nhận phát hiện dù chưa cấu hình nơi nhận VPC Flow Logs riêng."),
    p("Keep your own audit history for investigation. A finding may tell you that a credential was used unusually, but the incident team still needs the sequence of requests and the changes that followed. The trail and configuration timeline from the previous lessons help answer those questions.",
      "Đội vẫn cần lịch sử kiểm toán riêng để điều tra. Phát hiện có thể báo thông tin đăng nhập được dùng bất thường, nhưng đội xử lý còn cần chuỗi yêu cầu và các thay đổi tiếp theo. Trail và dòng thời gian cấu hình ở hai bài trước giúp trả lời các câu hỏi ấy."),
    h("Choose coverage by workload",
      "Chọn phạm vi theo ứng dụng"),
    p("Before enabling protection, check the regional coverage, data volumes and pricing for each feature. Scanning and retained snapshots can add costs. In a disposable test account, remove test rules, subscriptions and snapshots when finished, and review which protections should remain enabled. The exercise below needs only local data.",
      "Trước khi bật bảo vệ, đội kiểm phạm vi vùng, lượng dữ liệu và giá từng tính năng. Quét và giữ bản chụp có thể phát sinh phí. Trong tài khoản thử tạm, đội dọn luật, đăng ký nhận tin và bản chụp thử khi xong rồi rà tính năng cần giữ. Bài dưới chỉ cần dữ liệu cục bộ."),
    p("A protection plan extends the observations available for a particular workload. For LabFlow documents, look at S3 data activity and malware scanning for new objects as distinct needs. For a Kubernetes cluster on EKS, audit activity can reveal unusual administrative actions. For a database, examine coverage of unusual login activity on supported engines.",
      "Gói bảo vệ (protection plan) mở rộng khả năng quan sát cho từng loại ứng dụng. Với tài liệu LabFlow, đội xét hoạt động dữ liệu S3 và quét mã độc đối tượng mới như hai nhu cầu riêng. Với cụm Kubernetes trên EKS, hoạt động kiểm toán có thể lộ thao tác quản trị bất thường. Với cơ sở dữ liệu, đội xem phạm vi theo dõi đăng nhập lạ trên các hệ quản trị được hỗ trợ."),
    p("For Lambda, consider network activity. For EC2, distinguish malware scans of storage from runtime monitoring. Runtime monitoring observes activity inside supported workloads, such as processes on a machine. Check the security agent’s coverage there. The availability of these options can vary, so verify the current list for each platform and Region before promising coverage.",
      "Với Lambda, đội xét hoạt động mạng. Với EC2, đội phân biệt quét mã độc trên lưu trữ với giám sát khi chạy (runtime monitoring). Phần sau quan sát hoạt động bên trong ứng dụng được hỗ trợ, chẳng hạn tiến trình trên máy. Đội kiểm phạm vi của tác tử bảo mật tại đó. Các lựa chọn có thể khác nhau nên cần đối chiếu danh sách hiện hành cho từng nền chạy và vùng trước khi cam kết."),
    h("Read three fields first",
      "Đọc ba trường trước"),
    p("Start with type, severity and resource. A type can identify the behaviour, the resource family and the signal that exposed it. In a DNS example, a machine looked up a domain associated with cryptocurrency mining. That is a reason to investigate the machine and its recent network activity. The lookup alone doesn’t establish what ran on it.",
      "Bạn bắt đầu với loại (type), mức độ (severity) và tài nguyên (resource). Loại có thể cho biết hành vi, nhóm tài nguyên và tín hiệu phát hiện. Trong ví dụ DNS, máy tra tên miền liên quan đào tiền mã hoá. Đó là lý do để điều tra máy và hoạt động mạng gần đây. Riêng lượt tra cứu chưa chứng minh máy đã chạy gì."),
    p("Read the action and the first and last observation times. A count may represent repeated observations of the same finding. Check the account, Region and resource identifier before contacting the owner. A report about a credential may require a different response from one about a network connection.",
      "Bạn đọc hành động và thời điểm quan sát đầu, cuối. Số đếm có thể biểu thị nhiều lần quan sát cùng phát hiện. Bạn kiểm tài khoản, vùng và mã tài nguyên trước khi liên hệ người phụ trách. Báo cáo về thông tin đăng nhập có thể cần phản ứng khác với báo cáo về kết nối mạng."),
    loi("The team hides every report from a familiar address because it once belonged to a test runner. A compromised runner can now disappear from the on-call view. Scope a suppression rule narrowly, attach an owner and review date, and retain a way to inspect the suppressed activity.",
      "Đội ẩn mọi báo cáo từ địa chỉ quen vì trước đây nó thuộc trình chạy kiểm thử. Khi trình chạy bị xâm phạm, hoạt động ấy có thể biến mất khỏi màn hình trực. Đội giới hạn luật ẩn (suppression rule), ghi người phụ trách, ngày rà lại và giữ cách xem hoạt động bị ẩn."),
    h("From an alarm to a decision",
      "Từ báo động tới quyết định"),
    p("The Capital One incident illustrates why a machine role should have limited access to documents. If credentials associated with a machine appear in an unexpected context, investigate the role’s activity and protect the underlying data. Require stronger instance metadata protections and keep the role’s permissions specific to its task.",
      "Sự cố Capital One cho thấy vì sao role máy cần giới hạn quyền với tài liệu. Nếu thông tin đăng nhập của máy xuất hiện trong ngữ cảnh bất thường, đội điều tra hoạt động của role và bảo vệ dữ liệu liên quan. Đội yêu cầu bảo vệ siêu dữ liệu máy chặt chẽ và giới hạn quyền role theo công việc."),
    p("GuardDuty reports the problem. Amazon EventBridge can match that report and send it to a notification topic or an automation function. The following event pattern is for reading only, untested on AWS. The threshold is a LabFlow routing choice for the exercise.",
      "GuardDuty báo vấn đề. Amazon EventBridge có thể khớp báo cáo rồi chuyển tới chủ đề thông báo hoặc hàm tự động hoá. Mẫu sự kiện dưới đây để đọc hiểu, chưa chạy trên AWS. Ngưỡng là lựa chọn định tuyến của LabFlow trong bài tập."),
    mau("json", `{
  "source": ["aws.guardduty"],
  "detail-type": ["GuardDuty Finding"],
  "detail": {
    "severity": [{"numeric": [">=", 7]}]
  }
}`),
    p("The source selects GuardDuty and detail-type selects findings. Inside detail, the numeric operator tests severity against the chosen threshold. The score must be a number. Add a separate resource check in the handler before attempting any machine-specific response.",
      "source chọn GuardDuty, detail-type chọn phát hiện. Trong detail, toán tử numeric so mức độ với ngưỡng đã chọn. Điểm phải là số. Đội thêm bước kiểm tài nguyên riêng trong hàm xử lý trước khi định phản ứng trên máy."),
    soDo(" A[Finding] --> B[EventBridge]\n  B --> C[Notify on call]\n  B --> D[Verify resource]\n  D --> E[Contain and preserve evidence]",
      "A[Phát hiện] --> B[EventBridge]\n  B --> C[Báo người trực]\n  B --> D[Xác minh tài nguyên]\n  D --> E[Cô lập và giữ bằng chứng]"),
    p("For a suspicious EC2 instance, coordinate removal from service and prevent automatic replacement from destroying the evidence. Check the scaling group’s behaviour explicitly. Preserve relevant disk snapshots and arrange volatile evidence collection where appropriate. A disk snapshot cannot capture the contents of memory.",
      "Với máy EC2 đáng ngờ, đội phối hợp rút khỏi phục vụ và ngăn việc thay máy tự động huỷ bằng chứng. Bạn kiểm cụ thể hành vi nhóm co giãn. Đội giữ bản chụp đĩa liên quan và bố trí thu bằng chứng dễ mất khi phù hợp. Bản chụp đĩa không chứa nội dung bộ nhớ."),
    p("An isolation security group can restrict new connections. Existing tracked connections may survive the change, so verify containment and coordinate any additional network controls with the network team. Check whether the role is shared before revoking sessions. Otherwise a response to one machine could interrupt healthy services elsewhere.",
      "Nhóm bảo mật cô lập (isolation security group) có thể hạn chế kết nối mới. Kết nối đang được theo dõi có thể vẫn tồn tại, nên đội kiểm hiệu quả cô lập và phối hợp với đội mạng nếu cần kiểm soát thêm. Bạn kiểm role có dùng chung không trước khi thu hồi phiên. Nếu bỏ qua, phản ứng với một máy có thể làm gián đoạn dịch vụ khoẻ ở nơi khác."),
    h("Who watches all the accounts?",
      "Ai theo dõi mọi tài khoản?"),
    p("Use a delegated administrator in a security account for routine monitoring. Review coverage for existing and new members in each intended Region. Export findings to a controlled destination for longer investigations and test the notification path with sample findings. Keep the response to a sample separate from actions on live resources.",
      "Đội dùng quản trị viên được uỷ quyền (delegated administrator) trong tài khoản bảo mật để trực thường ngày. Đội rà phạm vi thành viên cũ và mới ở từng vùng dự kiến. Xuất phát hiện tới nơi nhận được kiểm soát để điều tra dài hạn và thử đường thông báo bằng phát hiện mẫu. Đội tách phản ứng với mẫu khỏi hành động trên tài nguyên thật."),
    p("Consider an alert that arrives while the team is rolling out a new image. The instance identifier may already be absent from the active fleet. Verify its identity against the deployment history, preserve the record and look for the same behaviour on its replacement. A clean replacement could still use the same exposed role.",
      "Bạn xét cảnh báo tới trong lúc đội phát hành ảnh mới. Mã máy có thể đã biến mất khỏi dàn đang chạy. Bạn đối chiếu danh tính với lịch sử triển khai, giữ bản ghi và tìm hành vi tương tự trên máy thay thế. Máy thay thế sạch vẫn có thể dùng cùng role đã lộ."),
    p("For the notification test, record the finding identifier, the matched rule and the time the responder received the message. If the message never arrives, inspect the event pattern and the destination subscription separately. This turns a vague complaint about alerts into two testable questions.",
      "Khi thử thông báo, đội ghi mã phát hiện, luật đã khớp và lúc người trực nhận tin. Nếu tin không tới, bạn kiểm riêng mẫu sự kiện và đăng ký nơi nhận. Cách này biến phản ánh chung chung về cảnh báo thành hai câu hỏi kiểm được."),
    p("Use the incident identifier to connect the first notification with later updates. Otherwise a repeated observation can look like an entirely new incident and trigger a second response.",
      "Đội dùng mã sự cố để nối thông báo đầu với cập nhật sau. Nếu thiếu, lần quan sát lặp có thể trông như sự cố mới và kích hoạt phản ứng lần nữa."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Run the local Node model. Explain why the high score on the bucket report needs a different handler and why the string score is rejected.", "Chạy mô hình Node tại máy. Giải thích vì sao điểm cao trên báo cáo bucket cần hàm xử lý khác và vì sao điểm dạng chuỗi bị loại."],
    ["Write a short response plan for a machine in a scaling group with a shared role. Identify the decisions that require a human.", "Viết kế hoạch phản ứng ngắn cho máy trong nhóm co giãn có role dùng chung. Chỉ ra quyết định cần người xử lý."],
  ],
  giai: [
    chay(`const reports = [["EC2", 8], ["S3", 8], ["EC2", "8"], ["EC2", 3]];
for (const [resource, severity] of reports) {
  const urgent = typeof severity === "number" && severity >= 7;
  const response = resource === "EC2" ? "containment review" : "data review";
  console.log(resource, JSON.stringify(severity), urgent ? response : "no urgent route");
}`, `EC2 8 containment review
S3 8 data review
EC2 "8" no urgent route
EC2 3 no urgent route`),
    p("The bucket needs a data access investigation. The machine case goes to a containment review, where the operator checks the scaling group, disk evidence and shared permissions. The string fails the numeric test. A repeated event should reuse the existing incident record instead of starting a second repair.",
      "Bucket cần điều tra truy cập dữ liệu. Trường hợp máy chuyển sang duyệt cô lập, nơi người trực kiểm nhóm co giãn, bằng chứng trên đĩa và quyền dùng chung. Chuỗi trượt phép kiểm số. Sự kiện lặp nên dùng lại hồ sơ sự cố thay vì bắt đầu lượt sửa thứ hai."),
  ],
  tuKiem: [
    [["Do you need your own flow log destination first?", "Có cần nơi nhận nhật ký luồng riêng trước không?"],
      ["GuardDuty uses its own foundational feeds. Your own logs are still valuable for reconstructing the incident.", "GuardDuty dùng luồng nền riêng. Nhật ký của đội vẫn có giá trị khi dựng lại sự cố."]],
    [["Why avoid immediate termination?", "Vì sao tránh huỷ máy ngay?"],
      ["Termination can destroy volatile evidence and attached storage. Plan containment and preservation before disposal.", "Huỷ máy có thể làm mất bằng chứng dễ mất và lưu trữ gắn kèm. Đội lập kế hoạch cô lập và bảo toàn trước khi loại máy."]],
    [["Does one Region cover the organization?", "Một vùng đủ bao phủ tổ chức không?"],
      ["Coverage is regional. Review each intended Region and the member accounts enrolled there.", "Phạm vi theo vùng. Đội rà từng vùng dự kiến và các tài khoản thành viên đã tham gia tại đó."]],
    [["Why inspect a low score at all?", "Sao vẫn xem điểm thấp?"],
      ["Repeated observations can reveal a broader pattern. Keep them available for investigation even if they don’t wake the on-call engineer.", "Lượt quan sát lặp lại có thể lộ quy luật rộng hơn. Đội giữ để điều tra dù không gọi người trực dậy."]],
  ],
  phongVan: [
    [["How would you test the alert path?", "Em thử đường cảnh báo thế nào?"],
      ["“I’d use a sample finding and trace it to the on-call destination. I’d keep the test handler in reporting mode so a rehearsal cannot isolate a real server.”", "“Em dùng phát hiện mẫu rồi lần tới nơi nhận của người trực. Em giữ hàm thử ở chế độ báo cáo để diễn tập không cô lập máy thật.”"]],
    [["What would you automate first?", "Em tự động hoá gì trước?"],
      ["“I’d automate notification and evidence collection. Before automating containment I’d test the impact on scaling, existing connections and every workload sharing the role.”", "“Em tự động hoá báo tin và thu bằng chứng. Trước khi tự động cô lập, em thử tác động tới co giãn, kết nối đang mở và mọi ứng dụng dùng chung role.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-7-4-security-hub", "Prioritize findings across services", "Ưu tiên phát hiện từ nhiều dịch vụ"),
  lien: [
    link("cloud-aws", "aws-9-3-eventbridge", "Cloud AWS · EventBridge", "Cloud AWS · EventBridge"),
    link("incident-response", "ir-3-3-runbook-web", "Incident response · Runbooks", "Ứng phó sự cố · Sổ tay"),
  ],
});
