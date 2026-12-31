import { bai, p, h, loi, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["You temporarily open SSH to the internet on a LabFlow development machine. Within minutes, the security team asks why, and the rule disappears. Nobody was watching your screen. You’ll trace the evidence across accounts, decide which service answers each question and design an automatic response that can stop before it disrupts production.", "Bạn tạm mở SSH ra Internet trên máy phát triển LabFlow. Vài phút sau, đội bảo mật hỏi lý do và luật vừa mở biến mất. Chẳng ai ngồi canh màn hình của bạn. Bạn sẽ lần dấu vết qua các tài khoản, chọn dịch vụ trả lời từng câu hỏi và thiết kế phản ứng tự động biết dừng trước khi gây gián đoạn sản xuất."],
  noiDung: [
    h("Fifty buildings and one security desk",
      "Năm mươi toà nhà và một phòng trực"),
    p("Imagine fifty buildings. CloudTrail is the camera and the register showing who signed out a key. AWS Config is the inspector recording whether a door is open. GuardDuty is the guard who notices unusual activity, such as a badge being used from an unfamiliar location. Security Hub brings reports to a common desk where an operator can decide what to investigate first.",
      "Bạn hình dung năm mươi toà nhà. CloudTrail giống camera và sổ ký nhận chìa khoá. AWS Config giống người kiểm định ghi cửa nào đang mở. GuardDuty là đội bảo vệ nhận ra hành vi lạ, chẳng hạn thẻ nhân viên được dùng từ nơi chưa từng tới. Security Hub gom báo cáo về phòng trực để người vận hành quyết định điều tra việc gì trước."),
    p("Before enabling collection, estimate the cost of log storage, data events, configuration recording, security checks and optional protection plans. Include the cost of automation and long retention. A centrally enabled feature can multiply a small charge across many accounts and regions. The exercise uses a fictional event with no AWS calls.",
      "Trước khi bật thu thập, đội cần dự tính phí lưu nhật ký, sự kiện dữ liệu, ghi cấu hình, kiểm tra bảo mật và các gói bảo vệ bổ sung. Tính cả tự động hoá và giữ dữ liệu lâu dài. Một khoản nhỏ có thể nhân lên qua nhiều tài khoản và vùng khi bật tập trung. Bài tập dùng sự kiện giả, không gọi AWS."),
    p("The management account controls the organisation and billing. Give a Security Tooling account delegated administrator responsibilities for each supported service. Delegation allows the team to manage member accounts for that service. Keep evidence in a separate Log Archive account with a narrow read path and protected retention, so the people handling alerts have limited ability to change the original records.",
      "Tài khoản quản lý điều hành tổ chức và thanh toán. Đội uỷ quyền quản trị (delegated administrator) cho tài khoản Security Tooling theo từng dịch vụ hỗ trợ. Nhờ vậy đội quản lý được các tài khoản thành viên trong phạm vi dịch vụ ấy. Bằng chứng nằm ở Log Archive riêng, có giới hạn quyền đọc và bảo vệ thời hạn lưu để người xử lý cảnh báo khó sửa bản gốc."),
    soDo("A[Management] --> B[Security Tooling CSPM]\n  C[Member accounts] --> D[Log Archive]\n  C --> B\n  B --> E[EventBridge]\n  E --> F[Review or repair]",
      "A[Quản lý] --> B[Tài khoản bảo mật CSPM]\n  C[Thành viên] --> D[Kho nhật ký]\n  C --> B\n  B --> E[EventBridge]\n  E --> F[Duyệt hoặc sửa]"),
    h("Which question are you asking?",
      "Bạn đang cần trả lời câu hỏi nào?"),
    p("An organisation trail in CloudTrail covers existing and new member accounts within its configured scope. Members cannot edit the organisation trail themselves. Send logs to an S3 bucket in Log Archive, protect the encryption key and consider Object Lock for retention. Log file validation lets investigators check integrity. Management events cover actions such as changing a security group. Object reads in S3 need separate data event coverage.",
      "Luồng CloudTrail toàn tổ chức (organization trail) bao phủ tài khoản thành viên hiện có và mới trong phạm vi đã cấu hình. Thành viên không tự sửa được luồng này. Đội gửi nhật ký về S3 ở Log Archive, bảo vệ khoá mã hoá và cân nhắc Object Lock để giữ bản ghi. Xác thực tệp giúp điều tra viên kiểm tính toàn vẹn. Sự kiện quản lý ghi thao tác như sửa nhóm bảo mật. Muốn ghi lượt đọc đối tượng S3 cần cấu hình sự kiện dữ liệu riêng."),
    p("AWS Config records a configuration item, a description of a resource at a particular moment. A rule can evaluate whether a bucket is public or a disk is encrypted. A configuration aggregator brings the results together across accounts and regions. It cannot fill a gap where recording was never enabled. Compare the list of recording regions with the list where workloads actually run.",
      "AWS Config ghi mục cấu hình (configuration item) mô tả tài nguyên tại một thời điểm. Luật có thể đánh giá kho có công khai hay ổ đĩa đã mã hoá chưa. Bộ gom cấu hình (aggregator) tập hợp kết quả qua nhiều tài khoản và vùng. Nó không thể lấp khoảng trống ở nơi chưa bật ghi. Đội cần so danh sách vùng ghi với nơi thực sự chạy ứng dụng."),
    p("GuardDuty looks for threats in service data such as management events, network flow information and DNS activity. Its foundational sources are available through AWS integrations. Optional protection for S3 data activity needs separate attention. Check enrolment for existing and new accounts in each region. A suspicious use of instance credentials deserves investigation even when the associated role had permission to make the call.",
      "GuardDuty tìm dấu hiệu đe doạ qua dữ liệu như sự kiện quản lý, thông tin luồng mạng và hoạt động DNS. Các nguồn cơ bản được AWS tích hợp sẵn. Gói bảo vệ hoạt động dữ liệu S3 cần xem xét riêng. Đội kiểm việc tham gia của tài khoản cũ và mới ở từng vùng. Cách dùng thông tin đăng nhập máy đáng ngờ vẫn cần điều tra dù vai trò có quyền gọi hành động đó."),
    p("In the Security Hub CSPM workflow, findings can arrive from tools such as GuardDuty, Inspector for vulnerabilities and Macie for sensitive data. The AWS Security Finding Format (ASFF) gives them common fields. The separate AWS Security Hub product combines findings in Open Cybersecurity Schema Framework (OCSF) format. Both use the source aws.securityhub, but the newer product emits Findings Imported V2 and CSPM emits Security Hub Findings - Imported. Security standards such as CIS benchmarks can include checks that depend on Config. A home region can aggregate findings from linked regions, provided the team has set up coverage there.",
      "Trong luồng Security Hub CSPM, kết quả phát hiện (finding) có thể đến từ GuardDuty, Inspector quét lỗ hổng và Macie tìm dữ liệu nhạy cảm. Định dạng AWS Security Finding Format (ASFF) cho các phiếu này chung trường thông tin. AWS Security Hub bản mới là sản phẩm riêng, gom phiếu theo Open Cybersecurity Schema Framework (OCSF). Cả hai dùng nguồn aws.securityhub, nhưng bản mới phát sự kiện Findings Imported V2, còn CSPM phát Security Hub Findings - Imported. Tiêu chuẩn như CIS có phép kiểm phụ thuộc Config. Vùng trung tâm (home region) có thể gom kết quả từ vùng liên kết khi đội đã thiết lập phạm vi theo dõi ở đó."),
    p("Suppose fifty accounts each use three regions. That gives 150 account-region pairs. If Config records in 144, coverage is 144 ÷ 150 = 96%. Six gaps remain even if every displayed resource passes. Prioritise a missing production region over a fully monitored sandbox with several low-risk warnings.",
      "Giả sử năm mươi tài khoản dùng ba vùng mỗi tài khoản. Như vậy có 150 cặp tài khoản và vùng. Nếu Config ghi ở 144 cặp thì độ phủ là 144 ÷ 150 = 96%. Vẫn còn sáu khoảng trống dù mọi tài nguyên hiện trên bảng đều đạt. Đội ưu tiên vùng sản xuất chưa được theo dõi hơn sandbox có vài cảnh báo nhẹ nhưng đã được giám sát đầy đủ."),
    h("From a finding to a decision",
      "Từ phiếu phát hiện tới quyết định"),
    p("Read this extract from a fictional finding. The account identifies the owner, the resource identifies the affected group, and the severity helps order the queue. Compliance describes the check result. The workflow status tells you whether someone has started handling the case. These fields describe a problem and have no blocking effect.",
      "Bạn đọc phần trích từ phiếu giả dưới đây. Mã tài khoản giúp tìm chủ quản, mã tài nguyên cho biết nhóm bị ảnh hưởng, mức nghiêm trọng giúp xếp thứ tự. Trạng thái tuân thủ mô tả kết quả kiểm tra. Trạng thái xử lý cho biết đã có người nhận việc chưa. Các trường chỉ mô tả vấn đề và không chặn thao tác."),
    mau("json",
      `{
  "AwsAccountId": "111122223333",
  "Severity": {
    "Label": "HIGH"
  },
  "Resources": [
    {
      "Id": "sg-example"
    }
  ],
  "Compliance": {
    "Status": "FAILED",
    "SecurityControlId": "EC2.13"
  },
  "Workflow": {
    "Status": "NEW"
  }
}`),
    p("EventBridge can match a finding and invoke a Lambda function or a Systems Manager Automation runbook. Start with a notification and a ticket. For a development account, a second level might tag or isolate a resource. Reserve automatic changes for a well-understood failure with verified ownership, current state and a tested recovery path.",
      "EventBridge có thể lọc phiếu rồi gọi hàm Lambda hoặc sổ tay Systems Manager Automation. Mức đầu là báo tin và mở phiếu. Mức hai có thể gắn nhãn hay cách ly tài nguyên ở môi trường phát triển. Đội chỉ tự sửa lỗi đã hiểu rõ khi xác minh được chủ quản, trạng thái hiện tại và đường quay lui đã thử."),
    loi("A team closes every public bucket because public access looks dangerous. A legitimate download site suddenly stops serving files. Check an approved exception before acting, restrict who can grant it and give the cross-account repair role only the necessary permissions. A circuit breaker can pause changes if too many repairs fire together.",
      "Đội đóng mọi kho công khai vì thấy truy cập công khai nguy hiểm. Trang tải tệp hợp lệ đột nhiên ngừng phục vụ. Trước khi sửa, đội kiểm ngoại lệ đã duyệt, giới hạn người được cấp ngoại lệ và chỉ cấp quyền cần thiết cho vai trò sửa chéo tài khoản. Cầu dao ngắt (circuit breaker) có thể tạm dừng khi quá nhiều lượt sửa cùng kích hoạt."),
    p("Consider what happens when the same finding arrives twice. If the first repair already removed the public rule, the next invocation should record that the resource is compliant and finish. If the rule has changed since the finding was created, the operator needs the current configuration before deciding whether the old alert still applies.",
      "Bạn thử xét lúc cùng một phiếu đến hai lần. Nếu lần sửa đầu đã bỏ luật công khai, lần chạy sau chỉ cần ghi nhận tài nguyên đạt chuẩn rồi kết thúc. Nếu luật đã đổi từ lúc tạo phiếu, người trực cần xem cấu hình hiện tại trước khi quyết định cảnh báo cũ còn áp dụng không."),
    p("For the SSH example, save the original rule identifier, the approved replacement and the reason for the change. A rollback should restore only a verified configuration. Reopening access to the entire internet automatically would recreate the original problem. A developer who still needs remote access can request the approved route through the company network.",
      "Với ví dụ SSH, đội lưu mã luật gốc, phương án thay thế được duyệt và lý do sửa. Khi quay lui, đội chỉ khôi phục cấu hình đã xác minh. Tự mở lại cho cả Internet sẽ tái tạo vấn đề ban đầu. Lập trình viên còn cần truy cập từ xa có thể xin dùng đường đã duyệt qua mạng công ty."),
    p("Capital One reported unauthorised access through a configuration vulnerability. For LabFlow, imagine finding unusual role activity after an application change. Trace the events through to any data downloads. A finding helps the operator ask what else happened. The trail and data events can provide evidence for the investigation if they covered the affected activity at the time.",
      "Capital One công bố có truy cập trái phép qua lỗi cấu hình. Với LabFlow, bạn giả sử phát hiện vai trò hoạt động bất thường sau một lần sửa ứng dụng. Đội lần theo sự kiện để xem có lượt tải dữ liệu nào không. Phiếu phát hiện giúp người trực đặt câu hỏi còn chuyện gì đã xảy ra. Luồng nhật ký và sự kiện dữ liệu có thể cung cấp bằng chứng nếu đã bao phủ hoạt động ấy lúc sự cố diễn ra."),
  ],
  phut: 30,
  viec: [
    ["Draw the three central accounts and mark which one receives original logs. Write an EventBridge pattern for new high or critical CSPM findings that can flag public SSH. Explain why a new Security Hub event would miss it.", "Vẽ ba tài khoản trung tâm và đánh dấu nơi nhận nhật ký gốc. Viết mẫu EventBridge cho phiếu CSPM mới mức cao hoặc nghiêm trọng có thể báo SSH công khai. Giải thích vì sao sự kiện Security Hub bản mới không khớp."],
    ["Classify an exposed production key, a public development bucket and an unfamiliar sign-in. Explain when to stop automated repairs.", "Phân loại khoá sản xuất bị lộ, kho phát triển công khai và đăng nhập lạ. Giải thích khi nào dừng tự sửa."],
  ],
  giai: [
    p("Management delegates service administration to Security Tooling. Log Archive receives the original logs. This pattern routes only CSPM events in ASFF. Among the CIS benchmarks, EC2.13 covers SSH in v1.2.0. Versions 3.0.0 and 5.0.0 use EC2.53 for public IPv4 and EC2.54 for public IPv6. Both include other remote administration ports, so inspect the actual port before taking action. A V2 finding fails the detail-type test even with the same source. Recheck the individual finding at the target, especially if the event contains several findings.",
      "Management uỷ quyền quản trị dịch vụ cho Security Tooling. Log Archive nhận nhật ký gốc. Mẫu chỉ chuyển sự kiện ASFF của CSPM. Trong các bản CIS, EC2.13 kiểm SSH ở v1.2.0. Bản 3.0.0 và 5.0.0 dùng EC2.53 cho IPv4 công khai và EC2.54 cho IPv6 công khai. Hai mã này còn bao gồm các cổng quản trị từ xa khác nên bạn cần xem cổng thực sự mở trước khi xử lý. Phiếu V2 trượt phép kiểm detail-type dù cùng nguồn. Đích nhận phải kiểm lại từng phiếu, nhất là khi sự kiện chứa nhiều phiếu."),
    mau("json",
      `{
  "source": ["aws.securityhub"],
  "detail-type": ["Security Hub Findings - Imported"],
  "detail": {
    "findings": {
      "Severity": {
        "Label": ["HIGH", "CRITICAL"]
      },
      "Workflow": {
        "Status": ["NEW"]
      },
      "Compliance": {
        "SecurityControlId": ["EC2.13", "EC2.53", "EC2.54"],
        "Status": ["FAILED"]
      }
    }
  }
}`),
    p("Escalate the exposed key immediately for controlled containment and rotation. For the development bucket, check the exception register before enabling public access blocking. Investigate the unfamiliar sign-in first. Pause the automation if it attempts more than five repairs in a minute in this example.",
      "Báo ngay vụ lộ khoá để cô lập và xoay khoá có kiểm soát. Với kho phát triển, kiểm danh sách ngoại lệ trước khi bật chặn công khai. Đăng nhập lạ cần điều tra trước. Trong ví dụ này, tạm dừng tự động nếu có hơn năm lượt sửa trong một phút."),
  ],
  tuKiem: [
    [["Who deleted a security group at three?", "Ai xoá nhóm bảo mật lúc ba giờ?"],
      ["Look for the API event in CloudTrail. Config can then help reconstruct the group’s earlier state.", "Bạn tìm sự kiện API trong CloudTrail. Config giúp dựng lại trạng thái trước đó của nhóm."]],
    [["Does the aggregator enable recording?", "Bộ gom có tự bật ghi không?"],
      ["Recording needs its own configuration in the source accounts and regions. An empty result may therefore indicate missing coverage.", "Việc ghi cần cấu hình riêng ở tài khoản và vùng nguồn. Kết quả trống có thể do thiếu phạm vi theo dõi."]],
    [["Can a finding prove a file was read?", "Phiếu có chứng minh tệp đã được đọc không?"],
      ["A public access finding describes exposure. Look for object-level evidence to establish actual reads.", "Phiếu công khai mô tả khả năng truy cập. Muốn xác nhận đã đọc, bạn tìm bằng chứng ở cấp đối tượng."]],
    [["Why protect exception tags?", "Sao phải bảo vệ nhãn ngoại lệ?"],
      ["Anyone allowed to add the tag could bypass remediation. Restrict changes and audit approvals separately.", "Ai được thêm nhãn đều có thể né bước sửa. Đội cần giới hạn quyền đổi nhãn và kiểm toán quyết định duyệt riêng."]],
  ],
  phongVan: [
    [["Why delegate security administration?", "Sao uỷ quyền quản trị bảo mật?"],
      ["I’d keep organisation-wide management privileges away from routine investigations. A delegated account gives the team the service access it needs while keeping the log archive separate.", "Em tách quyền quản lý toàn tổ chức khỏi việc điều tra hằng ngày. Tài khoản được uỷ quyền có quyền dịch vụ cần thiết, còn kho nhật ký nằm riêng."]],
    [["How do you avoid an outage during remediation?", "Bạn tránh gây gián đoạn khi tự sửa thế nào?"],
      ["I’d start with alerts, test the repair in development and check current state before every change. A circuit breaker and an approved exception process limit the impact of a bad rule.", "Em bắt đầu bằng cảnh báo, thử sửa ở môi trường phát triển rồi kiểm trạng thái trước mỗi thay đổi. Cầu dao ngắt và quy trình duyệt ngoại lệ giúp giới hạn ảnh hưởng của luật sai."]],
  ],
  tiep: link("cloud-architecture", "cloudarch-8-3-data-perimeter", "Decide which identities, resources and networks can exchange data.", "Xác định danh tính, tài nguyên và mạng được phép trao đổi dữ liệu."),
  lien: [
    link("cloud-aws", "aws-9-3-eventbridge", "Cloud AWS · EventBridge", "Cloud AWS · EventBridge"),
    link("incident-response", "ir-3-1-khac-nhau", "Incident response · Triage", "Ứng phó sự cố · Phân loại"),
  ],
});
