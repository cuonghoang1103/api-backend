import { bai, p, h, soDo, loi, link, mau, chay } from './_chung.mjs';

const policies = [
  {
    Effect: 'Deny', NotAction: ['iam:*', 'sts:*', 'cloudfront:*', 'route53:*', 'organizations:*'],
    Resource: '*', Condition: { StringNotEquals: { 'aws:RequestedRegion': 'ap-southeast-1' } },
  },
  { Effect: 'Deny', Action: ['cloudtrail:StopLogging', 'cloudtrail:DeleteTrail', 'cloudtrail:UpdateTrail'], Resource: '*' },
  { Effect: 'Deny', Principal: '*', Action: 's3:*', Resource: '*', Condition: { Bool: { 'aws:SecureTransport': 'false' } } },
].map(statement => mau('json', JSON.stringify({ Version: '2012-10-17', Statement: [statement] }, null, 2)));

export const toChuc = bai({
  lead: ['Ten teams run thirty AWS accounts. Finance wants a single view of spending, security wants an audit trail everywhere, and a developer has just launched a GPU in an unexpected region. Logging in to every account on Monday morning will never keep up. You’ll organize the accounts by policy and work out whether six requests are allowed or blocked.',
    'Mười đội vận hành ba mươi tài khoản AWS. Kế toán muốn xem chi phí chung, bảo mật cần nhật ký ở mọi nơi, còn một bạn vừa bật máy GPU ở vùng ngoài dự kiến. Cứ sáng thứ Hai đăng nhập từng tài khoản thì khó theo kịp. Bạn sẽ tổ chức tài khoản theo chính sách và xác định sáu yêu cầu được phép hay bị chặn.'],
  noiDung: [
    h('A tree for rules', 'Cây để áp luật'),
    p('AWS Organizations brings accounts together for governance and consolidated billing. Think of a group of companies. The management account keeps the consolidated books and sets common rules. Each subsidiary decides who gets a badge. A rule against purchases outside an approved area gives nobody permission to buy anything.',
      'AWS Organizations gom tài khoản để quản trị và thanh toán tập trung. Hãy hình dung một tập đoàn. Tài khoản quản lý giữ sổ chung và ban hành nội quy. Mỗi công ty con quyết định ai được cấp thẻ. Nội quy cấm mua ngoài khu vực đã duyệt không tự cấp quyền mua cho ai cả.'),
    p('This is part of Cloud Foundations, the organizational foundation for workloads. The root of the organization is the top of the policy tree. An organizational unit (OU) groups accounts with common needs. Organize by the controls you want to inherit, since reporting lines can change without changing the risks.',
      'Đây là phần nền tảng tổ chức Cloud Foundations. Gốc (root) của tổ chức đứng trên cùng cây chính sách. Đơn vị tổ chức (OU) gom tài khoản có nhu cầu chung. Hãy chia theo kiểm soát cần kế thừa vì sơ đồ phòng ban có thể đổi dù rủi ro vẫn vậy.'),
    soDo('A[Root] --> B[Security]\n  A --> C[Infrastructure]\n  A --> D[Workloads]\n  A --> E[Sandbox]\n  D --> F[Production]\n  D --> G[Non-production]',
      'A[Gốc] --> B[Bảo mật]\n  A --> C[Hạ tầng]\n  A --> D[Ứng dụng]\n  A --> E[Thử nghiệm]\n  D --> F[Sản xuất]\n  D --> G[Ngoài sản xuất]'),
    p('Put the log archive and security tools under Security. Infrastructure holds networking and shared services. Workloads separates production from development and staging. Sandbox contains isolated experiments with spending alerts. Some organizations also use a suspended branch for accounts awaiting closure. Keep application workloads out of the management account.',
      'Đưa kho nhật ký và công cụ bảo mật vào Security. Infrastructure chứa mạng và dịch vụ chung. Workloads tách sản xuất khỏi phát triển và thử trước phát hành. Sandbox dành cho thử nghiệm cách ly có cảnh báo chi phí. Một số tổ chức thêm nhánh cho tài khoản chờ đóng. Hãy để ứng dụng ngoài tài khoản quản lý.'),
    h('A ceiling on permissions', 'Trần quyền truy cập'),
    p('A service control policy (SCP) limits the permissions available to identities in member accounts. In a simple identity-based example, the action must be allowed along the path from root through each OU to the account. IAM must grant it as well. An explicit denial wins. This makes an SCP a guardrail, a rule that limits the choices a team can make.',
      'Chính sách kiểm soát dịch vụ (SCP) giới hạn quyền của danh tính trong tài khoản thành viên. Với ví dụ cấp quyền theo danh tính, hành động phải được phép dọc đường từ gốc qua từng OU tới tài khoản. IAM cũng phải cấp quyền. Lệnh từ chối rõ ràng thắng. Vì vậy SCP là hàng rào (guardrail) giới hạn lựa chọn của đội.'),
    p('An SCP can restrict the root user of a member account. It does not restrict the management account or service-linked roles. It also does not govern an outside identity simply because that identity calls a resource you own. Distinguish the root user, a login, from the organization root, a place in the tree.',
      'SCP có thể giới hạn người dùng root của tài khoản thành viên. Nó không áp lên tài khoản quản lý hay vai trò liên kết dịch vụ (service-linked role). Danh tính ngoài tổ chức cũng không chịu SCP của bạn chỉ vì gọi tài nguyên của bạn. Hãy phân biệt người dùng root để đăng nhập với gốc của cây tổ chức.'),
    p('For a deny list, retain FullAWSAccess and add explicit restrictions. For an allow list, replace broad permission with specific allowed services at the relevant levels. The second approach takes more maintenance. If a team forgets an action required by a new release, the pipeline can fail even with an administrator role.',
      'Với danh sách cấm (deny list), bạn giữ FullAWSAccess rồi thêm giới hạn rõ ràng. Với danh sách cho phép (allow list), bạn thay quyền rộng bằng dịch vụ đã duyệt ở các cấp liên quan. Cách thứ hai tốn công bảo trì hơn. Quên một hành động cần cho bản mới thì đường ống có thể lỗi dù dùng vai trò quản trị.'),
    loi('An administrator removes FullAWSAccess at the root before preparing a replacement, expecting child policies to fill the gap. Member accounts can lose access to operations across the tree. Test a change on a pilot OU and verify essential workflows before extending it.',
      'Quản trị viên gỡ FullAWSAccess ở gốc trước khi chuẩn bị bản thay thế vì nghĩ chính sách bên dưới sẽ bù vào. Các tài khoản thành viên có thể mất quyền thao tác trên cả cây. Hãy thử ở OU thí điểm và kiểm tra luồng thiết yếu trước khi mở rộng.'),
    h('Two SCPs and one resource policy', 'Hai SCP và một chính sách phía tài nguyên'),
    p('The first SCP denies requests outside Singapore except for the listed actions. Read NotAction with Deny as “deny everything except these actions” when the condition matches. The exception list is illustrative. Check global endpoints, regional dependencies and the difference between the requested region and the location of the affected resource before using it.',
      'SCP đầu từ chối yêu cầu ngoài Singapore, trừ nhóm hành động liệt kê. Khi điều kiện khớp, NotAction đi với Deny nghĩa là “cấm mọi thứ trừ các hành động này”. Danh sách ngoại lệ chỉ để minh hoạ. Hãy kiểm tra điểm cuối toàn cầu, phụ thuộc theo vùng và sự khác nhau giữa vùng nhận yêu cầu với nơi đặt tài nguyên.'),
    policies[0],
    p('The second SCP protects CloudTrail by denying three operations. It has no maintenance exception. A real team would need a reviewed procedure for legitimate changes, with any exception tied to a narrowly controlled role. Otherwise the same protection can block the security team’s own work.',
      'SCP thứ hai bảo vệ CloudTrail bằng cách từ chối ba thao tác. Mẫu này chưa có ngoại lệ bảo trì. Đội thật cần quy trình duyệt thay đổi hợp lệ, gắn ngoại lệ với vai trò được kiểm soát chặt. Nếu không, chính hàng rào đó có thể cản đội bảo mật.'),
    policies[1],
    p('Now imagine an outside account has a grant to read an object. A resource control policy (RCP) limits access on the resource side for supported services in member accounts. The following example denies insecure S3 requests even for an outside caller. It contains a Principal because the policy is concerned with access to the resource.',
      'Giả sử tài khoản ngoài được cấp quyền đọc đối tượng. Chính sách kiểm soát tài nguyên (RCP) giới hạn truy cập ở phía tài nguyên với dịch vụ được hỗ trợ trong tài khoản thành viên. Mẫu dưới từ chối yêu cầu S3 không an toàn kể cả từ bên ngoài. Chính sách có Principal vì xét ai truy cập tài nguyên.'),
    policies[2],
    p('A separate data perimeter rule could restrict access by organization ID. Review service integrations carefully, including whether a request comes directly from an AWS service. A transport rule alone still permits an authorized outside reader over HTTPS. A region restriction alone cannot prevent misuse in an approved region.',
      'Quy tắc vành đai dữ liệu riêng có thể giới hạn truy cập theo mã tổ chức. Hãy rà tích hợp dịch vụ, kể cả trường hợp dịch vụ AWS trực tiếp gửi yêu cầu. Luật đường truyền vẫn cho người ngoài đã có quyền đọc qua HTTPS. Luật vùng cũng không ngăn được lạm dụng trong vùng đã duyệt.'),
    p('If credentials leak, these layers can preserve logs and limit where resources are launched. Check for unexpected spending and revoke the exposed access. The guardrails buy time while the team investigates the identity and the affected resources.',
      'Khi lộ thông tin truy cập, các lớp này có thể giữ nhật ký và giới hạn nơi bật máy. Đội cần kiểm tra chi phí bất thường và thu hồi quyền đã lộ. Hàng rào giúp đội có thêm thời gian điều tra danh tính và tài nguyên bị ảnh hưởng.'),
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
    "route53:*", "organizations:*"], Resource: "*",
  Condition: { StringNotEquals: { "aws:RequestedRegion": "ap-southeast-1" } }
};
const trail = {
  Effect: "Deny", Action: ["cloudtrail:StopLogging",
    "cloudtrail:DeleteTrail", "cloudtrail:UpdateTrail"], Resource: "*"
};
const transport = {
  Effect: "Deny", Principal: "*", Action: "s3:*", Resource: "*",
  Condition: { Bool: { "aws:SecureTransport": "false" } }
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
      String(secure) === s.Condition.Bool["aws:SecureTransport"]) return "RCP";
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
    p('The first request has no grant. The last has one and meets all three rules. The regional SCP catches the VM request but exempts IAM. CloudTrail is protected by the second SCP. The fifth request reaches the resource over an insecure connection, so the RCP denies it.',
      'Lượt đầu chưa được cấp quyền, lượt cuối có quyền và qua cả ba luật. SCP vùng chặn yêu cầu máy ảo nhưng miễn trừ IAM. SCP thứ hai bảo vệ CloudTrail. Lượt thứ năm tới tài nguyên qua kết nối không an toàn nên bị RCP từ chối.'),
  ],
  tuKiem: [
    [['Does FullAWSAccess grant a user access?', 'FullAWSAccess có cấp quyền cho người dùng không?'], ['It leaves room for a grant. The user still needs authorization.', 'Chính sách để ngỏ khả năng cấp quyền. Người dùng vẫn cần được cấp quyền.']],
    [['Can a member root user bypass the SCP?', 'Root tài khoản thành viên có vượt SCP được không?'], ['The SCP applies to that user. The management account is a separate case.', 'SCP áp lên người dùng ấy. Tài khoản quản lý là trường hợp riêng.']],
    [['Can an RCP grant a read?', 'RCP có cấp quyền đọc được không?'], ['It limits access to a resource. A grant must come from another policy.', 'RCP giới hạn truy cập tài nguyên. Quyền phải đến từ chính sách khác.']],
    [['Why start in a pilot OU?', 'Vì sao thử ở OU thí điểm?'], ['A missing exception can stop a shared workflow across every descendant.', 'Thiếu một ngoại lệ có thể làm dừng luồng chung ở mọi nhánh con.']],
  ],
  phongVan: [
    [['When would you use an allow list?', 'Khi nào em dùng danh sách cho phép?'], ['“If every service needs approval, I’d list the approved ones and test the complete deployment path. I’d assign someone to maintain the list.”', '“Nếu dịch vụ nào cũng cần duyệt, em sẽ liệt kê dịch vụ đã duyệt rồi thử cả đường triển khai. Em sẽ giao người bảo trì danh sách.”']],
    [['Why can an outsider still read S3?', 'Vì sao người ngoài vẫn đọc được S3?'], ['“I’d inspect the bucket grant first. Our SCP governs our identities. For an outside reader I’d also check the resource policy and the applicable RCP.”', '“Em sẽ xem quyền trên kho trước. SCP của mình giới hạn danh tính nội bộ. Với người đọc bên ngoài, em còn kiểm tra chính sách tài nguyên và RCP áp dụng.”']],
  ],
  tiep: link('cloud-architecture','cloudarch-2-3-control-tower','Provision accounts with a consistent baseline.','Cấp tài khoản với cấu hình nền thống nhất.'),
  lien: [link('cloud-aws','aws-1-2-doc-policy','Cloud AWS · Policy reading','Cloud AWS · Đọc chính sách')],
});
