import { bai, p, h, loi, soDo, mau, chay, link, bang } from './_chung.mjs';

export default bai({
  lead: ["At 02:14 the LabFlow staging account shows unexpected activity on a server. A developer remembers a credential that may have reached a public repository. The team has millions of log entries and a few minutes to decide whether to wake the security engineer. You’ll read a threat report, route it to the right person and plan containment without losing the evidence.", "Lúc 02:14, tài khoản staging của LabFlow có hoạt động bất thường trên một máy chủ. Một lập trình viên nhớ có thông tin đăng nhập có thể đã lọt vào kho công khai. Đội có hàng triệu dòng nhật ký và vài phút để quyết định có cần gọi kỹ sư bảo mật dậy không. Bạn sẽ đọc báo cáo mối đe doạ, chuyển đúng người và lập kế hoạch cô lập để giữ bằng chứng."],
  noiDung: [
    h("The security desk",
      "Bàn trực an ninh"),
    p("Imagine a building manager who can see the entry register, electricity usage and calls from the front desk. A resident leaving with twenty suitcases before dawn deserves a closer look. Amazon GuardDuty looks for patterns in AWS activity using threat intelligence and behavioural analysis. Its report of suspicious activity is called a finding.",
      "Bạn hình dung người quản lý chung cư xem được sổ ra vào, lượng điện dùng và cuộc gọi từ quầy lễ tân. Một cư dân mang hai mươi va li ra trước bình minh đáng để tìm hiểu. Amazon GuardDuty tìm dấu hiệu trong hoạt động AWS bằng thông tin tình báo mối đe doạ và phân tích hành vi. Báo cáo hoạt động đáng ngờ gọi là phát hiện (finding)."),
    p("At 02:14 the team has three clues. CloudTrail management activity can show a change of permissions, network flows can show a new connection and DNS can reveal the name a machine looked up. GuardDuty receives independent feeds, so it doesn’t need your own VPC Flow Logs destination. For DNS, however, the instance must use the AWS resolver. With OpenDNS, Google DNS or a private resolver, GuardDuty misses that lookup and the mining-domain example below won’t trigger on it.",
      "Lúc 02:14, đội có ba đầu mối. Hoạt động quản trị CloudTrail có thể cho thấy quyền vừa đổi, luồng mạng cho thấy kết nối mới, còn DNS tiết lộ tên máy vừa tra cứu. GuardDuty nhận luồng riêng nên không cần đội tự tạo nơi nhận VPC Flow Logs. Riêng DNS đòi máy dùng bộ phân giải AWS. Nếu dùng OpenDNS, Google DNS hoặc bộ phân giải tự dựng, GuardDuty bỏ lỡ lượt tra và ví dụ tên miền đào tiền bên dưới sẽ không báo từ tín hiệu ấy."),
    p("Keep your own audit history for investigation. A finding may tell you that a credential was used unusually, but the incident team still needs the sequence of requests and the changes that followed. The trail and configuration timeline from the previous lessons help answer those questions.",
      "Đội vẫn cần lịch sử kiểm toán riêng để điều tra. Phát hiện có thể báo thông tin đăng nhập được dùng bất thường, nhưng đội xử lý còn cần chuỗi yêu cầu và các thay đổi tiếp theo. Trail và dòng thời gian cấu hình ở hai bài trước giúp trả lời các câu hỏi ấy."),
    h("Choose coverage by workload",
      "Chọn phạm vi theo ứng dụng"),
    p("Before enabling GuardDuty for the first time, check what will start with it. Every protection plan except Runtime Monitoring turns on and the trial lasts 30 days. After that, usage costs money. Turn off unneeded plans during the trial. Existing customers have the opposite problem because a newly released plan won’t switch itself on. Budget for retained snapshots too, and remove temporary test resources afterwards.",
      "Trước khi bật GuardDuty lần đầu, bạn xem những gì sẽ bật theo. Mọi gói bảo vệ trừ Runtime Monitoring đều bật và thời gian dùng thử kéo dài 30 ngày. Hết hạn thì bắt đầu tính tiền. Bạn tắt gói không cần ngay trong thời gian thử. Khách cũ gặp chuyện ngược lại vì gói mới ra không tự bật. Đội cũng tính phí giữ bản chụp và dọn tài nguyên thử khi xong."),
    p("The video was recorded when there were six plans. On 31 December 2026 there were nine, including AI Protection introduced on 13 July 2026. Start with the workload you need to protect. A suspicious download and a malicious file uploaded to the same bucket call for different checks.",
      "Video quay lúc còn sáu gói. Ngày 31/12/2026 có chín gói, trong đó AI Protection ra mắt ngày 13/07/2026. Bạn bắt đầu từ ứng dụng cần bảo vệ. Một lượt tải xuống đáng ngờ và một tệp độc hại tải lên cùng bucket cần hai phép kiểm khác nhau."),
    bang([["Protection plan", "Gói bảo vệ"], ["What to look for", "Theo dõi gì"]],
      ["S3 Protection", ["Unusual object access", "Truy cập đối tượng bất thường"]],
      ["EKS Protection", ["Unusual cluster administration", "Thao tác quản trị cụm bất thường"]],
      ["Runtime Monitoring", ["Processes in running workloads", "Tiến trình trong ứng dụng đang chạy"]],
      ["Malware Protection for EC2", ["Malware on attached storage", "Mã độc trên đĩa gắn vào máy"]],
      ["Malware Protection for S3", ["Malware in uploaded objects", "Mã độc trong đối tượng tải lên"]],
      ["Malware Protection for AWS Backup", ["Malware in backups", "Mã độc trong bản sao lưu"]],
      ["RDS Protection", ["Unusual database logins", "Đăng nhập cơ sở dữ liệu bất thường"]],
      ["Lambda Protection", ["Suspicious function traffic", "Lưu lượng đáng ngờ của hàm"]],
      ["AI Protection", ["Threats to AI workloads", "Mối đe doạ với ứng dụng AI"]]),
    p("Extended Threat Detection is enabled by default at no extra charge. It can connect signs of a wider attack. For LabFlow, that means the team can investigate an unusual login and later data activity together. For process-level observations, check whether the Runtime Monitoring agent actually covers the machine in question.",
      "Extended Threat Detection bật sẵn và không tính thêm tiền. Tính năng này có thể nối các dấu hiệu của một cuộc tấn công rộng hơn. Với LabFlow, đội có thể điều tra cùng lúc lượt đăng nhập lạ và hoạt động dữ liệu sau đó. Muốn quan sát tới mức tiến trình, bạn kiểm tác tử Runtime Monitoring có thực sự theo dõi máy đang xét không."),
    h("Read three fields first",
      "Đọc ba trường trước"),
    p("Start with type, severity and resource. A type can identify the behaviour, the resource family and the signal that exposed it. In a DNS example, a machine looked up a domain associated with cryptocurrency mining. That is a reason to investigate the machine and its recent network activity. The lookup alone doesn’t establish what ran on it.",
      "Bạn bắt đầu với loại (type), mức độ (severity) và tài nguyên (resource). Loại có thể cho biết hành vi, nhóm tài nguyên và tín hiệu phát hiện. Trong ví dụ DNS, máy tra tên miền liên quan đào tiền mã hoá. Đó là lý do để điều tra máy và hoạt động mạng gần đây. Riêng lượt tra cứu chưa chứng minh máy đã chạy gì."),
    p("Read the action and the first and last observation times. A count may represent repeated observations of the same finding. Check the account, Region and resource identifier before contacting the owner. A report about a credential may require a different response from one about a network connection.",
      "Bạn đọc hành động và thời điểm quan sát đầu, cuối. Số đếm có thể biểu thị nhiều lần quan sát cùng phát hiện. Bạn kiểm tài khoản, vùng và mã tài nguyên trước khi liên hệ người phụ trách. Báo cáo về thông tin đăng nhập có thể cần phản ứng khác với báo cáo về kết nối mạng."),
    loi("The team suppresses every report from a familiar address because it once belonged to a test runner. If that runner is compromised, the alert disappears from more than the on-call view. A suppression rule keeps the finding out of EventBridge, S3, Security Hub CSPM and Detective. Even the long-term export will miss it, so narrow the rule and set a review date.",
      "Đội ẩn mọi báo cáo từ địa chỉ quen vì trước đây nó thuộc trình chạy kiểm thử. Nếu trình chạy bị xâm phạm, cảnh báo sẽ biến mất cả ở những nơi khác ngoài màn hình trực. Luật ẩn (suppression rule) ngăn phát hiện đi tới EventBridge, S3, Security Hub CSPM và Detective. Bản xuất lưu dài hạn cũng thiếu phần này, nên đội cần thu hẹp luật và đặt ngày rà lại."),
    h("From an alarm to a decision",
      "Từ báo động tới quyết định"),
    p("The suspected credential leak changes the investigation. Which requests did the machine role make after 02:14, and could it read the document bucket? Compare its usual workload with the audit trail. Limit its permissions to the paths it needs and require IMDSv2 for instance metadata.",
      "Nghi lộ thông tin đăng nhập khiến đội phải hỏi thêm. Sau 02:14, role máy đã gọi những yêu cầu nào và có đọc được bucket tài liệu không? Bạn so công việc thường ngày của role với nhật ký kiểm toán. Đội giới hạn quyền vào đường dẫn cần dùng và yêu cầu IMDSv2 cho siêu dữ liệu máy."),
    p("GuardDuty reports the problem. Amazon EventBridge can match that report and send it to a notification topic or an automation function. The following event pattern is for reading only, untested on AWS. The threshold is a LabFlow routing choice for the exercise.",
      "GuardDuty báo vấn đề. Amazon EventBridge có thể khớp báo cáo rồi chuyển tới chủ đề thông báo hoặc hàm tự động hoá. Mẫu sự kiện dưới đây để đọc hiểu, chưa chạy trên AWS. Ngưỡng là lựa chọn định tuyến của LabFlow trong bài tập."),
    mau("json", `{
  "source": ["aws.guardduty"],
  "detail-type": ["GuardDuty Finding"],
  "detail": {
    "severity": [{"numeric": [">=", 7]}]
  }
}`),
    p("The source field selects GuardDuty and detail-type narrows the event to findings. Inside detail, the numeric test takes scores of seven or more. Low runs from 1.0 to 3.9, Medium from 4.0 to 6.9, High from 7.0 to 8.9 and Critical from 9.0 to 10.0. The rule therefore selects High and Critical. Check the resource before acting because the same score can describe a bucket or a server.",
      "Trường source chọn GuardDuty, còn detail-type giới hạn ở phát hiện. Trong detail, phép so số lấy điểm từ bảy trở lên. Low từ 1,0 đến 3,9, Medium từ 4,0 đến 6,9, High từ 7,0 đến 8,9 và Critical từ 9,0 đến 10,0. Vậy luật lấy cả High lẫn Critical. Bạn xem tài nguyên trước khi xử lý vì cùng điểm có thể nói về bucket hoặc máy chủ."),
    soDo(" A[Finding] --> B[EventBridge]\n  B --> C[Notify on call]\n  B --> D[Verify resource]\n  D --> E[Contain and preserve evidence]",
      "A[Phát hiện] --> B[EventBridge]\n  B --> C[Báo người trực]\n  B --> D[Xác minh tài nguyên]\n  D --> E[Cô lập và giữ bằng chứng]"),
    p("If you take a suspicious EC2 instance out of service, the scaling group may treat it as unhealthy and replace it. Check how to prevent automatic termination before collecting evidence. Preserve disk snapshots and arrange separate memory collection if the investigators need it, since the snapshots won’t contain memory.",
      "Nếu rút máy EC2 đáng ngờ khỏi phục vụ, nhóm co giãn có thể coi máy là hỏng rồi thay nó. Bạn kiểm cách ngăn nhóm tự huỷ máy trước khi thu bằng chứng. Đội giữ bản chụp đĩa và nhờ người xử lý sự cố thu riêng dữ liệu trong bộ nhớ nếu cần, vì bản chụp đĩa không chứa phần ấy."),
    p("An isolation security group can block new connections while tracked sessions survive. To cut an existing connection, the network team can add a one-way deny to the subnet’s stateless network ACL. Check which other machines share the subnet first, because the rule affects them too. Likewise, revoking a shared role’s sessions can interrupt healthy services.",
      "Nhóm bảo mật cô lập (isolation security group) có thể chặn kết nối mới trong khi phiên đang được theo dõi vẫn sống. Muốn cắt kết nối đang mở, đội mạng có thể thêm luật chặn một chiều vào network ACL không giữ trạng thái của subnet. Bạn xem máy nào dùng chung subnet trước vì luật ảnh hưởng cả các máy ấy. Tương tự, thu hồi phiên của role dùng chung có thể làm gián đoạn dịch vụ đang khoẻ."),
    h("Who watches all the accounts?",
      "Ai theo dõi mọi tài khoản?"),
    p("Use a delegated administrator in a security account for routine monitoring. Review coverage for existing and new members in each intended Region. Export findings to a controlled destination for longer investigations and test the notification path with sample findings. Keep the response to a sample separate from actions on live resources.",
      "Đội dùng quản trị viên được uỷ quyền (delegated administrator) trong tài khoản bảo mật để trực thường ngày. Đội rà phạm vi thành viên cũ và mới ở từng vùng dự kiến. Xuất phát hiện tới nơi nhận được kiểm soát để điều tra dài hạn và thử đường thông báo bằng phát hiện mẫu. Đội tách phản ứng với mẫu khỏi hành động trên tài nguyên thật."),
    p("Consider an alert that arrives while the team is rolling out a new image. The instance identifier may already be absent from the active fleet. Verify its identity against the deployment history, preserve the record and look for the same behaviour on its replacement. A clean replacement could still use the same exposed role.",
      "Bạn xét cảnh báo tới trong lúc đội phát hành ảnh mới. Mã máy có thể đã biến mất khỏi dàn đang chạy. Bạn đối chiếu danh tính với lịch sử triển khai, giữ bản ghi và tìm hành vi tương tự trên máy thay thế. Máy thay thế sạch vẫn có thể dùng cùng role đã lộ."),
    p("Suppose the first notification arrived at 02:14 but a repeated observation didn’t wake anyone. New findings reach EventBridge almost immediately, while repeats of the same finding are grouped every six hours by default. Only the administrator account can change that interval. Check the finding ID before troubleshooting the rule or subscription.",
      "Giả sử tin đầu tới lúc 02:14 nhưng lần quan sát lặp lại không gọi ai dậy. Phát hiện mới tới EventBridge gần như ngay, còn các lần lặp của cùng phát hiện mặc định được gộp sáu giờ một lần. Chỉ tài khoản quản trị đổi được khoảng ấy. Bạn kiểm mã phát hiện trước khi tìm lỗi ở luật hay đăng ký nhận tin."),
    p("GuardDuty keeps findings for 90 days. If the auditor needs a longer history, test the export with a sample and compare the finding ID at both ends. Keep the test handler in reporting mode so the rehearsal cannot isolate a live machine.",
      "GuardDuty giữ phát hiện 90 ngày. Nếu kiểm toán viên cần lịch sử dài hơn, đội thử xuất một phát hiện mẫu rồi so mã ở hai đầu. Đội để hàm thử ở chế độ báo cáo để diễn tập không cô lập máy thật."),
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
      ["Termination can destroy volatile evidence and attached storage. Plan containment and preservation before disposal.", "Huỷ máy có thể làm mất nội dung bộ nhớ và cả đĩa gắn kèm. Bạn cô lập máy và giữ bằng chứng trước khi quyết định loại máy."]],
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
