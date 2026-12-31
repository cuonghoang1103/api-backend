import { bai, p, h, loi, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["A developer joins LabFlow on Monday. By Friday, the security team has received forty requests to approve routine changes across two hundred accounts. Meanwhile, a former contractor still has a key in a forgotten test account. You’ll design rules that let teams work independently and predict what happens when an account administrator tries to override them.", "Thứ Hai, một lập trình viên vào đội LabFlow. Đến thứ Sáu, đội bảo mật đã nhận bốn mươi yêu cầu duyệt thay đổi thường ngày trên hai trăm tài khoản. Trong khi đó, một cộng tác viên đã nghỉ vẫn còn khoá ở tài khoản thử nghiệm bị bỏ quên. Bạn sẽ thiết kế luật để các đội tự làm việc và dự đoán kết quả khi quản trị viên tài khoản tìm cách vượt luật."],
  noiDung: [
    h("From one house to two hundred branches",
      "Từ một căn nhà tới hai trăm chi nhánh"),
    p("At home you can choose a lock and remind everyone to close the gate. A bank with two hundred branches needs a way to enforce a common standard without sending someone to every door each night. A cloud guardrail works like a barrier on a motorway. Teams choose their own speed and route within limits that the organisation enforces.",
      "Ở nhà, bạn tự chọn ổ khoá rồi nhắc mọi người đóng cổng. Ngân hàng có hai trăm chi nhánh cần cách áp dụng chuẩn chung mà khỏi cử người đi kiểm từng cửa mỗi tối. Rào chắn cloud (guardrail) giống lan can đường cao tốc. Các đội tự chọn đường đi và tốc độ trong giới hạn tổ chức đặt ra."),
    p("Inside one account, Identity and Access Management (IAM) answers who may do what. Least privilege means a LabFlow report reader can read the reports it needs without permission to delete them. A permissions boundary limits the permissions that identity policies can grant to a particular user or role. Short-lived role credentials reduce the time a leaked credential remains useful.",
      "Trong một tài khoản, hệ thống quản lý danh tính và quyền truy cập (IAM) trả lời ai được làm gì. Đặc quyền tối thiểu nghĩa là tiến trình đọc báo cáo LabFlow được đọc đúng báo cáo cần thiết mà không có quyền xoá. Biên quyền (permissions boundary) giới hạn quyền mà chính sách danh tính có thể cấp cho một người dùng hay vai trò. Thông tin đăng nhập tạm thời giúp rút ngắn thời gian kẻ khác dùng được thông tin bị lộ."),
    p("Keep passwords and API keys out of source code and container images. A secrets store such as Secrets Manager or Vault can provide controlled access and support rotation. Encrypt secrets in transit and at rest. In Kubernetes, run workloads as non-root users, restrict API access with role-based access control (RBAC) and use NetworkPolicy with a compatible network implementation to limit traffic between pods.",
      "Mật khẩu và khoá API cần nằm ngoài mã nguồn và ảnh container. Kho bí mật như Secrets Manager hay Vault giúp kiểm soát truy cập và hỗ trợ xoay vòng. Đội mã hoá bí mật khi lưu lẫn khi truyền. Với Kubernetes, chạy ứng dụng bằng người dùng không phải root, giới hạn truy cập API bằng phân quyền theo vai trò (RBAC) và dùng NetworkPolicy với hệ thống mạng có hỗ trợ để giới hạn lưu lượng giữa các pod."),
    h("What changes as the team grows?",
      "Khi đội lớn lên thì thay đổi gì?"),
    p("Suppose each of fifty accounts needs two approvals a day. At six minutes each, the security team spends 50 × 2 × 6 = 600 minutes, or ten hours, reviewing changes. At two hundred accounts that becomes forty hours every day. Even a careful reviewer will struggle to spot a missing audit trail in that queue.",
      "Giả sử mỗi tài khoản trong số năm mươi tài khoản cần hai lượt duyệt mỗi ngày. Mỗi lượt sáu phút thì đội bảo mật mất 50 × 2 × 6 = 600 phút, tức mười giờ. Tăng lên hai trăm tài khoản thì mỗi ngày phải dành bốn mươi giờ. Ngay cả người duyệt cẩn thận cũng khó nhận ra nơi thiếu nhật ký kiểm toán trong hàng chờ ấy."),
    p("Single sign-on (SSO) gives staff one place to sign in. For a deployment pipeline, federation through OpenID Connect (OIDC) can exchange a trusted identity token for temporary credentials. Scope the trust to the intended repository and deployment context. Disabling a departing employee’s login stops new sign-ins, but the team must also deal with active sessions and any old keys.",
      "Đăng nhập một lần (SSO) cho nhân viên một nơi đăng nhập chung. Với đường ống triển khai, liên kết danh tính qua OpenID Connect (OIDC) có thể đổi token tin cậy lấy thông tin đăng nhập tạm. Đội giới hạn quan hệ tin cậy theo đúng kho mã và ngữ cảnh triển khai. Tắt hồ sơ người nghỉ việc chặn đăng nhập mới, nhưng đội còn phải xử lý phiên đang mở và khoá cũ."),
    p("An organisational unit (OU) groups accounts that need the same restrictions. A landing zone is the standard starting environment, with identity, logging, network settings and controls prepared when the account opens. A shared key management standard can coexist with separate keys for production and test data. This limits the blast radius, the set of things a single mistake can affect.",
      "Đơn vị tổ chức (OU) gom tài khoản cần chung giới hạn. Landing zone là môi trường chuẩn đã chuẩn bị danh tính, nhật ký, mạng và kiểm soát khi tài khoản mới mở. Các đội có thể dùng chung chuẩn quản lý khoá nhưng tách khoá dữ liệu thật và dữ liệu thử. Cách này thu nhỏ phạm vi ảnh hưởng (blast radius) của một lỗi."),
    soDo("A[Organisation root] --> B[Security]\n  B --> C[Log Archive]\n  A --> D[Infrastructure]\n  A --> E[Workloads]\n  E --> F[Production]\n  E --> G[Dev and test]\n  A --> H[Sandbox]",
      "A[Gốc tổ chức] --> B[Bảo mật]\n  B --> C[Kho nhật ký]\n  A --> D[Hạ tầng]\n  A --> E[Ứng dụng]\n  E --> F[Sản xuất]\n  E --> G[Dev và kiểm thử]\n  A --> H[Thử nghiệm]"),
    p("A preventive control stops an unsafe request before the change takes effect. A detective control looks for a problem that already exists, such as a security group allowing SSH from the entire internet. The first can stop a team from turning off audit logging. The second can reveal an older rule that predates the guardrail. Give each alert an owner and a deadline.",
      "Rào chắn phòng ngừa (preventive control) chặn yêu cầu nguy hiểm trước khi thay đổi có hiệu lực. Rào chắn phát hiện (detective control) tìm vấn đề đã tồn tại, chẳng hạn nhóm bảo mật cho phép SSH từ cả Internet. Cách đầu có thể ngăn đội tắt nhật ký. Cách sau phát hiện luật cũ có trước rào chắn. Mỗi cảnh báo cần có người xử lý và thời hạn."),
    h("An administrator meets an organisation policy",
      "Quản trị viên gặp chính sách tổ chức"),
    p("For a typical request authorised through an identity policy, the effective permission must fit the IAM grant, any boundary and the service control policies (SCPs) along the account’s path. An explicit deny in an applicable policy wins. Resource policies and session permissions can add further considerations. SCPs restrict member accounts, with exceptions including service-linked roles. The management account is outside their scope.",
      "Với yêu cầu thông thường được cấp quyền qua chính sách danh tính, quyền thực tế phải nằm trong phần giao của quyền IAM, biên quyền nếu có và chính sách kiểm soát dịch vụ (SCP) dọc đường tới tài khoản. Lệnh từ chối tường minh ở chính sách áp dụng luôn thắng. Chính sách tài nguyên và quyền phiên còn có thể ảnh hưởng kết quả. SCP giới hạn tài khoản thành viên, có ngoại lệ như vai trò liên kết dịch vụ. Tài khoản quản lý nằm ngoài phạm vi ấy."),
    p("Before launching any instance, check the hourly cost and storage charges. For this exercise, read the requests on paper. Assume the administrator has an IAM grant and no restrictive boundary. The new employee has no grant. The organisation retains its normal allowance and adds the following two denials.",
      "Trước khi bật máy, đội cần kiểm giá theo giờ và tiền lưu trữ. Trong bài này, bạn đọc yêu cầu trên giấy. Giả sử quản trị viên có quyền IAM và không bị biên quyền hạn chế. Nhân viên mới chưa được cấp quyền. Tổ chức giữ mức cho phép thông thường rồi thêm hai lệnh từ chối sau."),
    mau("json",
      `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Sid": "DenyDisableAuditLogs",
      "Effect": "Deny",
      "Action": ["cloudtrail:StopLogging", "cloudtrail:DeleteTrail"],
      "Resource": "*"
    },
    {
      "Sid": "DenyUnapprovedRegions",
      "Effect": "Deny",
      "NotAction": [
        "budgets:*", "ce:*", "cloudfront:*", "globalaccelerator:*",
        "health:*", "iam:*", "organizations:*", "route53:*",
        "route53domains:*", "sts:*", "support:*", "waf:*", "wafv2:*"
      ],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": ["ap-southeast-1", "ap-northeast-1"]
        }
      }
    }
  ]
}`),
    p("If attached to the relevant OU, this SCP blocks matching requests. It does not grant the exceptions any permissions. Consider an engineer in Singapore updating a Route 53 record. The request goes to a global endpoint in us-east-1, outside the two approved regions. If NotAction listed only IAM and STS, the regional denial would block that change. The same issue can affect CloudFront and Support. The sample also exempts Organizations and other services the team uses. The example leaves other ways to change audit coverage open, and the requested region does not establish where every byte is stored. Inventory other global endpoints, including those outside us-east-1. Keep FullAWSAccess in place and test in a pilot account in a test OU before applying the denial higher up.",
      "Khi gắn vào OU phù hợp, SCP này chặn yêu cầu khớp luật. Ngoại lệ không tự được cấp quyền. Một kỹ sư ở Singapore sửa bản ghi Route 53. Yêu cầu đi tới điểm cuối toàn cầu ở us-east-1, ngoài hai vùng đã duyệt. Nếu NotAction chỉ liệt kê IAM và STS thì luật vùng sẽ chặn cả lần sửa này. CloudFront và Support cũng có thể gặp lỗi tương tự. Mẫu còn miễn Organizations và các dịch vụ khác đội sử dụng. Mẫu còn hở các cách khác để đổi phạm vi ghi nhật ký, còn vùng nhận yêu cầu không chứng minh nơi lưu từng byte. Đội rà các điểm cuối toàn cầu khác, kể cả ngoài us-east-1. Giữ FullAWSAccess và thử trên một tài khoản trong OU thử nghiệm trước khi gắn lệnh cấm lên cấp cao hơn."),
    p("Consider a fourth request from the administrator. A deployment needs a service in a third region, but the team has permission to create machines only in the two approved regions. The regional denial still applies even if the deployment tool retries with the same role. Check the requested action and the region in the audit event before asking for a change.",
      "Bạn xét yêu cầu thứ tư của quản trị viên. Đợt triển khai cần dịch vụ ở vùng thứ ba nhưng đội chỉ được bật máy ở hai vùng đã duyệt. Luật vùng vẫn áp dụng dù công cụ triển khai thử lại bằng cùng vai trò. Bạn kiểm hành động và vùng yêu cầu trong sự kiện kiểm toán trước khi xin thay đổi."),
    loi("A team removes the regional policy at the root because one project needs a new service. Every member account loses the restriction. Instead, design a narrow exception with an expiry date, review it in Git and monitor it. Moving an account into another OU cannot override a denial inherited from the root.",
      "Đội gỡ luật vùng ở gốc vì một dự án cần dịch vụ mới. Mọi tài khoản thành viên đều mất giới hạn đó. Bạn có thể thiết kế ngoại lệ hẹp có hạn dùng, duyệt qua Git và theo dõi riêng. Chuyển tài khoản sang OU khác không vượt được lệnh cấm kế thừa từ gốc."),
    h("The accounts the team forgot",
      "Những tài khoản đội bỏ quên"),
    p("A separate Log Archive account protects existing evidence if the application administrator is compromised. The Capital One case illustrates how application access and broad role permissions can combine. The Uber incident illustrates the risk of long-lived credentials in a code repository. Investigate unexpected downloads, protect instance metadata and keep production data beyond the reach of test roles.",
      "Tài khoản Log Archive riêng giúp bảo vệ bằng chứng đã ghi nếu quản trị viên ứng dụng bị chiếm quyền. Vụ Capital One cho thấy quyền từ ứng dụng có thể kết hợp với vai trò quá rộng. Vụ Uber cho thấy rủi ro của thông tin đăng nhập dài hạn trong kho mã. Đội cần điều tra lượt tải bất thường, bảo vệ siêu dữ liệu máy và giữ dữ liệu thật ngoài tầm của vai trò thử nghiệm."),
    p("An account opened outside the organisation escapes its guardrails. Make approved provisioning quick and reconcile accounts with payment records. If SSO fails, a tested emergency access path known as break-glass needs separate credentials, strong authentication and an alert whenever it is used.",
      "Tài khoản tự mở ngoài tổ chức nằm ngoài rào chắn. Đội nên cấp tài khoản chính thức nhanh và đối chiếu danh sách với hồ sơ thanh toán. Nếu SSO hỏng, đường truy cập khẩn cấp (break-glass) đã thử cần thông tin đăng nhập riêng, xác thực mạnh và cảnh báo mỗi lần sử dụng."),
  ],
  phut: 35,
  viec: [
    ["Draw four OUs for three product teams with development, test and production accounts. Mark the independent log account and explain who can read it.", "Vẽ bốn OU cho ba đội sản phẩm có tài khoản phát triển, kiểm thử và sản xuất. Đánh dấu tài khoản nhật ký riêng và giải thích ai được đọc."],
    ["Evaluate an administrator starting a machine in Singapore, the same person stopping CloudTrail and a new employee launching in Tokyo. Would the administrator still be able to update Route 53 if you removed route53:* from NotAction? Explain which region the policy sees. Classify five controls by when they act.", "Xét quản trị viên bật máy ở Singapore, cùng người đó dừng CloudTrail và nhân viên mới bật máy ở Tokyo. Nếu bỏ route53:* khỏi NotAction, quản trị viên còn sửa được Route 53 không? Giải thích luật nhìn thấy vùng nào. Phân loại năm kiểm soát theo thời điểm tác động."],
  ],
  giai: [
    p("Put nine application accounts under Workloads and keep Log Archive under Security. Grant auditors read access and restrict application teams to delivering logs. Infrastructure and Sandbox complete the four branches.",
      "Đặt chín tài khoản ứng dụng dưới Workloads và giữ Log Archive dưới Security. Cấp quyền đọc cho kiểm toán viên và giới hạn đội ứng dụng ở việc gửi nhật ký. Infrastructure và Sandbox là hai nhánh còn lại."),
    p("The first request can pass. The second meets an explicit denial and the third lacks an IAM grant. With the exception, the administrator’s IAM grant can take effect. Without it, aws:RequestedRegion is us-east-1 and the denial wins even if the record points to Singapore. Blocking trail deletion, stopping logging and unapproved launches are preventive. Reporting public SSH and missing tags is detective.",
      "Yêu cầu đầu có thể qua. Yêu cầu thứ hai gặp lệnh cấm tường minh, yêu cầu thứ ba thiếu quyền IAM. Có ngoại lệ thì quyền IAM của quản trị viên có thể phát huy. Bỏ ngoại lệ, aws:RequestedRegion là us-east-1 nên lệnh cấm thắng dù bản ghi trỏ về Singapore. Chặn xoá trail, dừng ghi và bật máy ngoài vùng là phòng ngừa. Báo SSH công khai và thiếu nhãn là phát hiện."),
  ],
  tuKiem: [
    [["Can AdministratorAccess override the SCP?", "AdministratorAccess vượt SCP được không?"],
      ["An applicable explicit denial wins even for an administrator in a member account. Check the identity and the account before deciding which policies apply.", "Lệnh cấm tường minh áp dụng được sẽ thắng cả quyền quản trị tài khoản thành viên. Bạn cần kiểm danh tính và tài khoản để biết luật nào áp dụng."]],
    [["Does a broad SCP allowance grant access?", "SCP cho phép rộng có cấp quyền không?"],
      ["It leaves room for permissions to be granted. The new employee still needs an applicable grant.", "Luật để ngỏ phạm vi cấp quyền. Nhân viên mới vẫn cần được cấp quyền phù hợp."]],
    [["Why separate the log account?", "Sao tách tài khoản nhật ký?"],
      ["A compromised application role should have no authority to erase evidence there. Test that separation and monitor delivery failures.", "Vai trò ứng dụng bị chiếm quyền không nên có quyền xoá dấu vết ở đó. Đội cần thử ranh giới ấy và theo dõi lỗi chuyển nhật ký."]],
    [["Does SSO cover an account opened independently?", "SSO có bao phủ tài khoản tự mở không?"],
      ["Only if the account is integrated with the identity system. Compare the inventory with billing records to discover gaps.", "Chỉ khi tài khoản được tích hợp với hệ thống danh tính. So danh mục với hồ sơ thanh toán giúp phát hiện chỗ thiếu."]],
  ],
  phongVan: [
    [["How do you keep developers productive?", "Bạn giữ tốc độ làm việc của lập trình viên thế nào?"],
      ["I’d automate the account baseline and let teams deploy within it. Routine changes can then proceed while unusual requests get a documented review.", "Em tự động hoá cấu hình nền và để đội triển khai trong phạm vi ấy. Thay đổi thường ngày đi thẳng, còn yêu cầu đặc biệt được duyệt có ghi nhận."]],
    [["What if central sign-in fails?", "Nếu đăng nhập tập trung hỏng thì sao?"],
      ["I’d use an independent emergency path with strong authentication and an alert. We’d rehearse it beforehand and review every use afterward.", "Em dùng đường khẩn cấp độc lập có xác thực mạnh và cảnh báo. Đội diễn tập trước rồi rà lại từng lần dùng."]],
  ],
  tiep: link("cloud-architecture", "cloudarch-8-2-phat-hien-tap-trung", "Collect security findings across accounts and regions.", "Gom kết quả phát hiện từ nhiều tài khoản và vùng."),
  lien: [
    link("cloud-container-security", "ccs-2-1-neu-da-hoc-aws", "Cloud security · IAM", "Bảo mật Cloud · IAM"),
    link("cloud-architecture", "cloudarch-2-3-control-tower", "Account provisioning", "Cấp tài khoản"),
  ],
});
