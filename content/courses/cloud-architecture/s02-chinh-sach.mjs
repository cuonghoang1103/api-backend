import { bai, p, h, soDo, loi, link, mau, chay } from './_chung.mjs';

const policies = [
  {
    Effect: 'Deny', NotAction: ['iam:*', 'sts:*', 'cloudfront:*', 'route53:*', 'organizations:*', 'support:*', 'budgets:*'],
    Resource: '*', Condition: { StringNotEquals: { 'aws:RequestedRegion': 'ap-southeast-1' } },
  },
  { Effect: 'Deny', Action: ['cloudtrail:StopLogging', 'cloudtrail:DeleteTrail', 'cloudtrail:UpdateTrail', 'cloudtrail:PutEventSelectors'], Resource: '*' },
  { Effect: 'Deny', Principal: '*', Action: 's3:*', Resource: '*', Condition: { BoolIfExists: { 'aws:SecureTransport': 'false' } } },
].map(statement => mau('json', JSON.stringify({ Version: '2012-10-17', Statement: [statement] }, null, 2)));

export const toChuc = bai({
  lead: ['Ten teams run thirty AWS accounts. Finance wants a single view of spending, security wants an audit trail everywhere, and a developer has just launched a GPU in an unexpected region. Logging in to every account on Monday morning will never keep up. You’ll organize the accounts by policy and work out whether six requests are allowed or blocked.',
    'Mười đội vận hành ba mươi tài khoản AWS. Kế toán muốn xem chi phí chung, bảo mật cần nhật ký ở mọi nơi, còn một bạn vừa bật máy GPU ở vùng ngoài dự kiến. Cứ sáng thứ Hai đăng nhập từng tài khoản thì khó theo kịp. Bạn sẽ tổ chức tài khoản theo chính sách và xác định sáu yêu cầu được phép hay bị chặn.'],
  noiDung: [
    h('A tree for rules', 'Cây để áp luật'),
    p('If you are on the AWS Free plan, joining AWS Organizations automatically switches the account to the Paid plan. You can work through this entire example on paper.',
      'Nếu đang dùng gói AWS Free, việc tham gia AWS Organizations sẽ tự chuyển tài khoản sang gói trả phí. Bạn có thể làm trọn ví dụ này trên giấy.'),
    p('LabFlow now has separate accounts for development, production and backups. As more teams join, who makes sure each account follows the same rules? AWS Organizations gives the management account a consolidated bill and a way to apply common policies. Think of a parent company that sets purchasing limits while each subsidiary decides which employees can place orders.',
      'LabFlow đã tách tài khoản phát triển, sản xuất và sao lưu. Khi thêm đội mới, ai đảm bảo các tài khoản đều tuân theo nội quy chung? AWS Organizations cho phép tài khoản quản lý gộp hoá đơn và áp chính sách chung. Bạn có thể hình dung công ty mẹ đặt hạn mức mua sắm, còn từng công ty con quyết định nhân viên nào được đặt hàng.'),
    p('In Cloud Foundations, this is one of the decisions you make before deploying a workload. The root is the top of the organization tree. An organizational unit (OU) groups accounts that need the same policies. If the booking and payment teams share production restrictions, both accounts can sit under Production even when the teams report to different managers.',
      'Việc tổ chức tài khoản thuộc phần Cloud Foundations, nơi bạn quyết định cách quản trị trước khi triển khai ứng dụng. Gốc (root) đứng đầu cây tổ chức, còn đơn vị tổ chức (OU) gom các tài khoản cần chung chính sách. Nếu đặt phòng và thanh toán chịu cùng giới hạn sản xuất, hai tài khoản có thể nằm dưới Production dù hai đội có quản lý khác nhau.'),
    soDo('A[Root] --> B[Security]\n  A --> C[Infrastructure]\n  A --> D[Workloads]\n  A --> E[Sandbox]\n  D --> F[Production]\n  D --> G[Non-production]',
      'A[Gốc] --> B[Bảo mật]\n  A --> C[Hạ tầng]\n  A --> D[Ứng dụng]\n  A --> E[Thử nghiệm]\n  D --> F[Sản xuất]\n  D --> G[Ngoài sản xuất]'),
    p('In the diagram, Security holds the log archive and the security tools. Infrastructure provides networking and other shared services. Workloads contains the applications, with separate branches for production and testing. Sandbox has its own spending alerts, and a suspended branch can hold accounts awaiting closure. The management account stays dedicated to organization duties.',
      'Trong sơ đồ, Security chứa kho nhật ký và công cụ bảo mật, còn Infrastructure lo mạng và dịch vụ chung. Ứng dụng nằm trong Workloads, chia thành nhánh sản xuất và thử nghiệm. Sandbox có cảnh báo chi phí riêng, tài khoản chờ đóng có thể chuyển sang nhánh tạm ngưng. Tài khoản quản lý dành cho công việc điều hành tổ chức.'),
    h('A ceiling on permissions', 'Trần quyền truy cập'),
    p('Suppose a developer can launch a VM in the LabFlow sandbox. If the organization wants to restrict the regions that role may use, it can apply a service control policy (SCP). This guardrail sets a ceiling on permissions. The action needs an allowance at each level from the root through the OUs to the member account, and the role needs an IAM grant. An explicit denial takes precedence.',
      'Giả sử lập trình viên được tạo máy ảo trong sandbox của LabFlow. Nếu muốn giới hạn vùng mà vai trò ấy được dùng, tổ chức có thể áp chính sách kiểm soát dịch vụ (SCP). Hàng rào này (guardrail) đặt trần quyền. Hành động phải được phép ở từng cấp từ gốc qua các OU tới tài khoản thành viên, đồng thời vai trò phải có quyền IAM. Lệnh từ chối rõ ràng luôn được ưu tiên.'),
    p('The word root can cause confusion here. The root user is a login for an individual account, and the SCP can restrict that user in a member account. The organization root is the top of the tree. SCPs do not restrict the management account, service-linked roles or an external caller acting under its own identity.',
      'Chữ root dễ gây nhầm ở đây. Người dùng root là danh tính đăng nhập của một tài khoản và vẫn chịu SCP nếu đó là tài khoản thành viên. Còn root của tổ chức là gốc cây chính sách. SCP không giới hạn tài khoản quản lý, vai trò liên kết dịch vụ (service-linked role) hay bên ngoài đang dùng danh tính của chính họ.'),
    p('FullAWSAccess is the broad SCP allowance that leaves all actions available for IAM to grant. LabFlow can keep it and add a deny list for actions such as stopping audit logs. With an allow list, the team replaces the broad allowance with approved actions at the relevant levels. A new feature may then need a policy change before it can deploy.',
      'FullAWSAccess là SCP cho phép mọi hành động ở tầng tổ chức để IAM có thể cấp quyền bên dưới. LabFlow có thể giữ chính sách này rồi thêm danh sách cấm (deny list), chẳng hạn cấm dừng nhật ký. Với danh sách cho phép (allow list), đội thay quyền rộng bằng các hành động đã duyệt ở từng cấp liên quan. Khi thêm tính năng, có thể phải cập nhật danh sách trước khi triển khai.'),
    loi('Suppose the root has two SCPs, FullAWSAccess and a regional deny. An administrator detaches FullAWSAccess expecting Production to fill the gap. AWS blocks removal of the last SCP, but here the regional policy remains. It only denies actions, so the root no longer allows any of them. The team can avoid blocking member accounts by testing an allow list in a pilot OU and attaching the replacement before removing FullAWSAccess.',
      'Giả sử gốc đang gắn hai SCP là FullAWSAccess và luật chặn vùng. Quản trị viên gỡ FullAWSAccess vì nghĩ quyền ở Production sẽ bù vào. AWS ngăn gỡ SCP cuối cùng, nhưng ở đây vẫn còn luật vùng. Luật ấy chỉ có lệnh từ chối nên ở gốc không còn hành động nào được phép. Để tránh chặn các tài khoản thành viên, đội nên thử danh sách cho phép ở OU thí điểm rồi gắn bản thay thế trước khi gỡ FullAWSAccess.'),
    h('Two SCPs and one resource policy', 'Hai SCP và một chính sách phía tài nguyên'),
    p('The first SCP denies requests outside Singapore except for the actions in NotAction. That is why the IAM lookup in the exercise can pass. The short list also exempts Support and Budgets so the team can request help and manage alerts. It still needs review before deployment. For example, a CloudFront certificate may require an ACM call in us-east-1. The AWS Region-controls example lists 42 exceptions and exempts a privileged role. Use it as a starting point, then keep only what your team needs.',
      'SCP đầu từ chối yêu cầu ngoài Singapore, trừ các hành động trong NotAction. Vì vậy lượt tra IAM trong bài tập có thể qua được. Mẫu ngắn này cũng miễn trừ Support và Budgets để đội còn gửi yêu cầu hỗ trợ và quản lý cảnh báo. Trước khi dùng thật, đội cần rà lại vì chứng chỉ cho CloudFront có thể cần gọi ACM ở us-east-1. Mẫu Region-controls của AWS có 42 ngoại lệ và miễn trừ một vai trò đặc quyền. Bạn có thể lấy mẫu đó làm điểm xuất phát rồi giữ lại những mục đội cần.'),
    policies[0],
    p('The second SCP denies four CloudTrail operations. Stopping logging is easy to notice. Changing the event selectors with PutEventSelectors can leave the trail running while the events you need go unrecorded. This rule would also block a legitimate update to the LabFlow archive, so any maintenance exception needs a controlled role and an approval process.',
      'SCP thứ hai từ chối bốn thao tác trên CloudTrail. Dừng ghi nhật ký thì dễ nhận ra, nhưng sửa bộ chọn sự kiện bằng PutEventSelectors có thể khiến trail vẫn chạy mà bỏ qua sự kiện đội cần. Luật này cũng chặn lần cập nhật hợp lệ cho kho LabFlow, nên ngoại lệ bảo trì cần gắn với vai trò được kiểm soát chặt và có quy trình duyệt.'),
    policies[1],
    p('Suppose the LabFlow bucket grants a partner permission to read a report. The partner’s identity sits outside your SCP. A resource control policy (RCP) puts a limit on access to the resource itself, for supported services in member accounts. Here Principal covers callers from inside and outside, so the rule can deny the partner’s request when it uses an insecure connection.',
      'Giả sử kho LabFlow cấp cho đối tác quyền đọc báo cáo. Danh tính của đối tác nằm ngoài phạm vi SCP của bạn. Chính sách kiểm soát tài nguyên (RCP) đặt giới hạn ngay phía tài nguyên đối với dịch vụ được hỗ trợ trong tài khoản thành viên. Ở đây Principal bao gồm cả người trong và ngoài tổ chức, nên luật có thể chặn đối tác khi họ dùng kết nối không an toàn.'),
    policies[2],
    p('With BoolIfExists, this denial matches when SecureTransport is false or the key is missing. If the partner uses HTTPS and the key is true, this condition no longer matches. A separate rule based on organization ID can restrict who may read the data. That rule needs to account for legitimate service requests such as delivery of audit records.',
      'Với BoolIfExists, lệnh từ chối khớp khi SecureTransport là false hoặc khi thiếu khoá này. Nếu đối tác dùng HTTPS và giá trị là true, điều kiện không còn khớp. Muốn giới hạn ai được đọc dữ liệu, đội cần luật riêng dựa trên mã tổ chức và phải tính cả yêu cầu hợp lệ như việc chuyển nhật ký kiểm toán.'),
    p('When a credential leaks, the region restriction may limit where someone can launch machines and the logging rule may preserve evidence. Neither stops every action in an approved region. The team still needs to revoke the exposed access and check the affected resources and spending.',
      'Khi lộ thông tin truy cập, luật vùng có thể giới hạn nơi người khác bật máy, còn luật nhật ký giúp giữ bằng chứng. Trong vùng đã duyệt vẫn có thao tác được phép. Đội cần thu hồi quyền bị lộ rồi kiểm tra tài nguyên và chi phí phát sinh.'),
  ],
  may: true, phut: 35,
  viec: [
    ['Read the three policies above. Assume all requests have grants except the first. All callers are members except the fifth. All use Singapore except the VM and IAM requests. Only the fifth uses HTTP.',
      'Đọc ba chính sách trên. Mọi yêu cầu đều đã có quyền trừ lượt đầu. Bên gọi đều là thành viên trừ lượt thứ năm. Mọi lượt dùng Singapore trừ yêu cầu máy ảo và IAM. Chỉ lượt thứ năm dùng HTTP.'],
    ['Draw the tree for twelve accounts. Include management, two security accounts, two infrastructure accounts, three production, three non-production and one sandbox.', 'Vẽ cây cho 12 tài khoản. Gồm quản lý, hai bảo mật, hai hạ tầng, ba sản xuất, ba ngoài sản xuất và một sandbox.'],
    ['Predict the decision for six requests in order. Read S3, launch a VM, look up an IAM role, stop logging, read S3 twice. Assume a member-owned target, ordinary callers and no other restrictions.', 'Dự đoán sáu lượt theo thứ tự. Đọc S3, tạo máy ảo, tra vai trò IAM, dừng ghi nhật ký, đọc S3 hai lần. Giả sử đích thuộc tài khoản thành viên, bên gọi thông thường và không có giới hạn khác.'],
    ['Save the solution as policy.js and run node policy.js locally. Compare the first and last rows. Explain why the fifth row fails even though the caller is external.', 'Lưu lời giải thành policy.js rồi chạy node policy.js cục bộ. So dòng đầu và cuối. Giải thích vì sao dòng năm bị chặn dù bên gọi ở ngoài.'],
  ],
  giai: [
    p('The count is 1 + 2 + 2 + 3 + 3 + 1 = 12. Put the management account directly under the root. The script wraps each statement in a JSON document and checks only the three rules shown. It is a teaching model with fixed inputs and no AWS calls.',
      'Tổng là 1 + 2 + 2 + 3 + 3 + 1 = 12. Đặt tài khoản quản lý ngay dưới gốc. Chương trình bọc mỗi điều khoản trong tài liệu JSON và chỉ xét ba luật trên. Đây là mô hình học với đầu vào cố định, chạy cục bộ.'),
    chay(`const region = {
  Effect: "Deny", NotAction: ["iam:*", "sts:*", "cloudfront:*",
    "route53:*", "organizations:*", "support:*", "budgets:*"], Resource: "*",
  Condition: { StringNotEquals: { "aws:RequestedRegion": "ap-southeast-1" } }
};
const trail = {
  Effect: "Deny", Action: ["cloudtrail:StopLogging",
    "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail",
    "cloudtrail:PutEventSelectors"], Resource: "*"
};
const transport = {
  Effect: "Deny", Principal: "*", Action: "s3:*", Resource: "*",
  Condition: { BoolIfExists: { "aws:SecureTransport": "false" } }
};
const policies = [region, trail, transport].map(statement =>
  JSON.parse(JSON.stringify({ Version: "2012-10-17", Statement: [statement] })));

function decide(action, area, granted, secure, member) {
  const [r, t, s] = policies.map(doc => doc.Statement[0]);
  const exempt = r.NotAction.includes(action.split(":")[0] + ":*");
  if (member && !exempt &&
      area !== r.Condition.StringNotEquals["aws:RequestedRegion"]) return "SCP region";
  if (member && t.Action.includes(action)) return "SCP trail";
  if (action.startsWith("s3:") &&
      (secure === undefined ||
       String(secure) === s.Condition.BoolIfExists["aws:SecureTransport"])) return "RCP";
  return granted ? "ALLOW" : "NO GRANT";
}

const sg = "ap-southeast-1";
const cases = [
  ["s3:GetObject", sg, false, true, true],
  ["ec2:RunInstances", "eu-west-1", true, true, true],
  ["iam:GetRole", "us-east-1", true, true, true],
  ["cloudtrail:StopLogging", sg, true, true, true],
  ["s3:GetObject", sg, true, false, false],
  ["s3:GetObject", sg, true, true, true]
];
for (const row of cases) console.log(row[0], decide(...row));`, `s3:GetObject NO GRANT
ec2:RunInstances SCP region
iam:GetRole ALLOW
cloudtrail:StopLogging SCP trail
s3:GetObject RCP
s3:GetObject ALLOW`),
    p('The two S3 reads at the ends differ only in the grant. The first fails and the last passes. The region rule blocks the VM request but exempts IAM, while the second SCP blocks the attempt to stop logging. The outside caller in the fifth row uses HTTP, so the RCP on the bucket side blocks the request.',
      'Hai lượt đọc S3 đầu và cuối chỉ khác nhau ở quyền đã cấp. Lượt đầu bị từ chối, lượt cuối được phép. Luật vùng chặn tạo máy nhưng miễn trừ IAM, còn SCP thứ hai chặn dừng ghi nhật ký. Ở dòng năm, bên ngoài dùng HTTP nên RCP phía kho từ chối yêu cầu.'),
  ],
  tuKiem: [
    [['Does FullAWSAccess grant a user access?', 'FullAWSAccess có cấp quyền cho người dùng không?'], ['FullAWSAccess leaves the organization’s ceiling open. If the LabFlow role has no grant to read a report, it still cannot read it.', 'FullAWSAccess để ngỏ quyền ở tầng tổ chức. Nếu vai trò LabFlow chưa được cấp quyền đọc báo cáo thì vẫn không đọc được.']],
    [['Can a member root user bypass the SCP?', 'Root tài khoản thành viên có vượt SCP được không?'], ['The root user of a member account is subject to the SCP. A denial of StopLogging applies even to that user, whereas the management account falls outside the SCP.', 'Người dùng root của tài khoản thành viên vẫn chịu SCP. Nếu SCP cấm StopLogging thì người này cũng không dừng được nhật ký. Tài khoản quản lý nằm ngoài phạm vi ấy.']],
    [['Can an RCP grant a read?', 'RCP có cấp quyền đọc được không?'], ['An RCP can stop an otherwise authorized request. To read the report, the caller still needs a grant from an applicable access policy.', 'RCP có thể chặn yêu cầu vốn đã có quyền. Muốn đọc báo cáo, bên gọi vẫn cần được cấp quyền qua chính sách truy cập phù hợp.']],
    [['Why start in a pilot OU?', 'Vì sao thử ở OU thí điểm?'], ['A region rule can accidentally block a dependency used by every deployment. A pilot lets the team find that dependency before all the other accounts inherit the restriction.', 'Luật vùng có thể vô tình chặn một dịch vụ mọi đợt triển khai đều cần. Thử ở một nhánh giúp đội phát hiện trước khi các tài khoản khác kế thừa giới hạn.']],
  ],
  phongVan: [
    [['When would you use an allow list?', 'Khi nào em dùng danh sách cho phép?'], ['“I’d use an allow list when every service needs approval. I’d test a complete release with it because a deployment may call services the application never uses directly. Someone has to maintain that list as the system changes.”', '“Em dùng danh sách cho phép khi từng dịch vụ đều cần duyệt. Em sẽ thử cả đợt phát hành vì đường ống có thể gọi dịch vụ mà ứng dụng không dùng trực tiếp. Khi hệ thống đổi, phải có người cập nhật danh sách.”']],
    [['Why can an outsider still read S3?', 'Vì sao người ngoài vẫn đọc được S3?'], ['“I’d check whether the bucket grants the partner access. Our SCP governs our own identities, so I’d look at the resource policy and RCP as well. The HTTPS rule alone won’t distinguish a partner from an employee.”', '“Em sẽ xem kho có cấp quyền cho đối tác không. SCP giới hạn danh tính bên mình nên em còn xem chính sách tài nguyên và RCP. Chỉ kiểm tra HTTPS thì không phân biệt được đối tác với nhân viên.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-2-3-control-tower','Provision accounts with a consistent baseline.','Cấp tài khoản với cấu hình nền thống nhất.'),
  lien: [link('cloud-aws','aws-1-2-doc-policy','Cloud AWS · Policy reading','Cloud AWS · Đọc chính sách')],
});
