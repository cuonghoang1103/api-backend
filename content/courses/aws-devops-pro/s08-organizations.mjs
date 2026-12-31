import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["On Monday, LabFlow’s bill shows a fleet of test machines in Europe. An engineer blocks requests outside Singapore and Tokyo at the root of the organization. Ten minutes later, production deployments fail while asking for credentials. You’ll reconstruct the denial and plan a rollout that catches this failure in a test account.", "Sáng thứ Hai, hoá đơn LabFlow xuất hiện cả dàn máy thử ở châu Âu. Một kỹ sư chặn yêu cầu ngoài Singapore và Tokyo ngay tại gốc tổ chức. Mười phút sau, đường ống production lỗi lúc xin thông tin đăng nhập. Bạn sẽ tìm nguyên nhân và lập kế hoạch để phát hiện lỗi ở tài khoản thử."],
  noiDung: [
    h("Who shares a rule?", "Ai dùng chung luật?"),
    p("Suppose the booking team wants to clear yesterday’s test data. If both databases sit in the same account, a single wrong name can send the cleanup script to production. LabFlow gives the team a dev account and a role that can only work there, shrinking the blast radius of a mistake. A role that can switch into production would reopen that path, so the team checks those trust relationships too.",
      "Đội đặt vé muốn dọn dữ liệu thử hôm qua. Nếu hai cơ sở dữ liệu cùng nằm trong một tài khoản, chỉ cần gõ nhầm tên là đoạn mã dọn dẹp có thể chạy thẳng vào production. LabFlow cấp cho đội tài khoản dev và vai trò chỉ làm việc được ở đó, nhờ thế thu nhỏ phạm vi thiệt hại (blast radius) khi có lỗi. Nếu vai trò này còn chuyển sang production được thì đường cũ lại mở ra, nên đội kiểm cả quan hệ tin cậy giữa hai bên."),
    p("The separation also explains why a load test in dev can use up its own account quota while production keeps serving bookings. The two teams still share a network, so a congested link can slow both down. On Monday, finance can split the consolidated bill by account and ask the dev team why it needed machines in Europe.",
      "Nhờ tách tài khoản, đợt thử tải ở dev có thể dùng hết hạn mức riêng mà production vẫn nhận đặt vé. Tuy vậy hai đội còn dùng chung mạng, nên một đường truyền nghẽn có thể làm cả hai chậm đi. Sáng thứ Hai, đội tài chính tách hoá đơn chung theo tài khoản rồi hỏi ngay được đội dev vì sao cần máy ở châu Âu."),
    p("How do you apply the same restriction to every product team without editing each account? AWS Organizations arranges member accounts in a tree under a root. LabFlow puts teams that need the same rules in a branch called an organizational unit (OU), so a team can change its name without moving accounts. The management account handles administration and billing while applications run in member accounts.",
      "Làm sao áp cùng một giới hạn cho mọi đội sản phẩm mà khỏi sửa từng tài khoản? AWS Organizations xếp các tài khoản thành viên thành cây dưới một nút gốc (root). LabFlow gom những đội cần chung luật vào một nhánh gọi là đơn vị tổ chức (organizational unit, OU), nên đổi tên đội cũng chẳng cần chuyển tài khoản. Tài khoản quản lý (management account) lo quản trị và thanh toán, còn ứng dụng chạy ở các tài khoản thành viên."),
    soDo(`R[Root] --> S[Security]
  R --> I[Infrastructure]
  R --> W[Workloads]
  W --> P[Prod]
  W --> N[NonProd]
  R --> B[Sandbox]
  R --> X[Suspended]`,
      `R[Gốc] --> S[Bảo mật]
  R --> I[Hạ tầng]
  R --> W[Ứng dụng]
  W --> P[Sản xuất]
  W --> N[Dev và thử]
  R --> B[Thử luật]
  R --> X[Chờ đóng]`),
    h("Follow one request down the tree", "Lần theo yêu cầu từ gốc xuống"),
    p("With all features enabled, the organization can use service control policies (SCPs). Think of an IAM grant as a staff badge and an SCP as the building’s opening hours. The badge lets you enter a room during those hours. Opening the building all day still gives a visitor without a badge no access.",
      "Khi bật đầy đủ tính năng (all features), tổ chức có thể dùng chính sách kiểm soát dịch vụ (service control policy, SCP). Ví quyền IAM như thẻ nhân viên, SCP như giờ mở cửa toà nhà. Thẻ cho bạn vào phòng trong giờ đó. Mở cửa cả ngày cũng chẳng giúp khách không có thẻ vào được phòng."),
    p("Follow a deployment from the root through Workloads and Prod to the production account. For an ordinary role using an IAM grant, each level needs an applicable SCP allowance. LabFlow keeps FullAWSAccess at every level so it can add specific denials without rebuilding the list of permitted operations. If a reviewer removes the only allowance on Workloads, both branches can lose access, and even AdministratorAccess cannot override an explicit denial.",
      "Bạn lần theo một lượt triển khai từ gốc qua Workloads, Prod rồi tới tài khoản production. Với vai trò thông thường dùng quyền IAM, mỗi cấp đều cần có SCP cho phép thao tác ấy. LabFlow giữ FullAWSAccess ở từng cấp để thêm lệnh cấm cụ thể mà khỏi liệt kê lại mọi việc được làm. Nếu người duyệt gỡ phần cho phép duy nhất ở Workloads thì cả hai nhánh có thể mất quyền, còn lệnh cấm tường minh thì ngay cả AdministratorAccess cũng không vượt được."),
    p("Suppose the production administrator signs in as the member account’s root user to stop logging. The same denial still applies. The management account and service-linked roles that AWS services use for their own operations fall outside SCP coverage, so LabFlow restricts access to the management account and requires multifactor authentication there.",
      "Giả sử quản trị viên production đăng nhập bằng root của tài khoản thành viên để dừng ghi nhật ký. Lệnh cấm vẫn áp dụng cho lần gọi ấy. Tài khoản quản lý và vai trò liên kết dịch vụ (service-linked role) mà các dịch vụ AWS dùng để tự vận hành nằm ngoài phạm vi SCP, nên LabFlow giới hạn người được vào tài khoản quản lý và yêu cầu xác thực đa yếu tố ở đó."),
    p("LabFlow can go further by enabling centralized root access management. The team removes root passwords, access keys and MFA devices from member accounts, and new member accounts start without root credentials. That leaves far fewer credentials to protect across the organization.",
      "LabFlow còn có thể bật quản lý root tập trung. Đội gỡ mật khẩu, khoá truy cập và thiết bị MFA của root ở các tài khoản thành viên, còn tài khoản thành viên mới tạo sẽ không có thông tin đăng nhập root. Nhờ vậy đội giảm được số thông tin đăng nhập phải bảo vệ trên toàn tổ chức."),
    p("What if the caller belongs to a partner outside LabFlow? An SCP on Workloads cannot limit that partner’s identity directly, but a resource control policy (RCP) can limit access to supported resources such as a member account’s bucket. If the team wants the service itself to enforce an EC2 setting across accounts, it can use a declarative policy for a supported setting.",
      "Nếu người gọi thuộc đối tác bên ngoài LabFlow thì sao? SCP ở Workloads không trực tiếp giới hạn danh tính của đối tác, nhưng chính sách kiểm soát tài nguyên (RCP) có thể giới hạn truy cập vào tài nguyên được hỗ trợ như bucket của tài khoản thành viên. Khi muốn chính dịch vụ duy trì một thiết lập EC2 trên nhiều tài khoản, đội có thể dùng chính sách khai báo (declarative policy) cho thiết lập được hỗ trợ."),
    p("The two videos give different SCP limits. The current limit is ten direct attachments per root, OU or account, with up to 10,240 characters per SCP. Inherited policies don’t count toward the attachment limit. For RCPs the corresponding figures are five and 5,120 characters.",
      "Hai video nêu hai hạn mức SCP khác nhau. Con số đúng hiện nay là mười SCP gắn trực tiếp vào mỗi gốc, OU hoặc tài khoản, mỗi SCP tối đa 10.240 ký tự. Chính sách kế thừa không tính vào số lượt gắn. Với RCP, hai con số tương ứng là năm và 5.120 ký tự."),
    h("Why did the login fail?", "Vì sao đăng nhập hỏng?"),
    p("The team wants to reduce spending in forgotten regions and meet a data residency requirement. An API endpoint’s region tells you where the request was sent. A copy operation can affect another region, so check the destination separately. Disabling optional regions alone leaves other regions available.",
      "Đội muốn giảm chi phí ở vùng ít ai để ý và tuân thủ yêu cầu lưu trú dữ liệu. Vùng của điểm cuối API cho biết yêu cầu được gửi tới đâu. Thao tác sao chép có thể ảnh hưởng vùng khác nên bạn kiểm thêm đích đến. Chỉ tắt các vùng cần đăng ký trước vẫn để mở những vùng khác."),
    mau("json", `{
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "LimitRegions", "Effect": "Deny",
      "NotAction": ["iam:*", "sts:*", "route53:*", "cloudfront:*",
                    "organizations:*", "support:*", "budgets:*", "ce:*"],
      "Resource": "*",
      "Condition": { "StringNotEquals": {
        "aws:RequestedRegion": ["ap-southeast-1", "ap-northeast-1"]
      }} },
    { "Effect": "Deny", "Resource": "*",
      "Action": ["organizations:LeaveOrganization", "cloudtrail:StopLogging",
                 "config:StopConfigurationRecorder", "guardduty:DeleteDetector"] }
  ]
}`),
    p("Version tells AWS which policy syntax to use, and Statement introduces the two rules. The first has the name LimitRegions so the reviewer can find it quickly. Deny covers every resource through Resource, except that NotAction takes the listed calls out of this rule. The condition matches only when aws:RequestedRegion is outside both Singapore and Tokyo.",
      "Version cho AWS biết dùng cú pháp nào, còn Statement mở đầu hai luật. Luật đầu có tên LimitRegions để người duyệt dễ tìm. Deny áp lên mọi tài nguyên qua Resource, riêng NotAction loại những lời gọi đã liệt kê khỏi luật này. Điều kiện chỉ khớp khi aws:RequestedRegion nằm ngoài cả Singapore lẫn Tokyo."),
    p("Why can’t the dev account leave the organization even though Organizations appears in NotAction? That exception only applies to the first denial. The second statement names four calls and applies in every region. It blocks leaving the organization, stopping CloudTrail logging, stopping the Config recorder and deleting the GuardDuty detector. An operator could still change the trail’s event selectors, so check those separately.",
      "Vì sao tài khoản dev không rời tổ chức được dù Organizations nằm trong NotAction? Ngoại lệ đó chỉ áp dụng cho lệnh cấm đầu. Luật thứ hai nêu bốn lời gọi và áp dụng ở mọi vùng. Nó chặn rời tổ chức, dừng ghi CloudTrail, dừng bộ ghi Config và xoá bộ phát hiện GuardDuty. Người trực vẫn có thể sửa bộ chọn sự kiện của trail nên bạn cần kiểm riêng phần đó."),
    loi("The engineer used Action with a wildcard because the application runs in Singapore. In regions enabled by default, a call to sts.amazonaws.com can now be served locally, yet its aws:RequestedRegion is still us-east-1 and its CloudTrail event goes there too. The regional rule therefore blocks the global AWS Security Token Service (STS) call before the pipeline can obtain credentials.",
      "Kỹ sư dùng Action dấu sao vì thấy ứng dụng chạy ở Singapore. Tại các vùng bật mặc định, lời gọi tới sts.amazonaws.com nay có thể được phục vụ ngay trong vùng, nhưng aws:RequestedRegion vẫn là us-east-1 và CloudTrail cũng ghi sự kiện về đó. Vì thế luật vùng chặn lời gọi toàn cầu tới AWS Security Token Service (STS) ngay lúc đường ống xin thông tin đăng nhập."),
    p("The eight services above illustrate the syntax. For production, start with the list in Control Tower’s Region deny control and narrow it using CloudTrail. LabFlow can fix the underlying STS problem by using a regional endpoint in an approved region, then testing the login and deployment before removing the broad exception.",
      "Tám dịch vụ trên chỉ để đọc cú pháp. Khi làm thật, bạn bắt đầu từ danh sách trong control chặn vùng của Control Tower rồi thu hẹp theo CloudTrail. LabFlow có thể xử lý tận gốc bằng cách dùng điểm cuối STS theo vùng ở nơi đã duyệt, sau đó thử đăng nhập và triển khai trước khi bỏ ngoại lệ rộng."),
    h("A rollout with a way back", "Triển khai từng đợt có đường lui"),
    p("Review a month of CloudTrail events for API names, callers and regions. Include infrequent jobs such as quarterly recovery exercises in the test plan. Record the exact policy and target identifiers, and ask someone with organization permissions to rehearse detaching that one policy.",
      "Đội rà một tháng sự kiện CloudTrail để lấy tên API, danh tính gọi và vùng. Kế hoạch thử cần thêm cả việc ít chạy như diễn tập khôi phục mỗi quý. Bạn ghi mã chính sách và mã đích cụ thể, rồi nhờ người có quyền quản trị tổ chức tập gỡ đúng chính sách đó."),
    p("These AWS commands are for reading only and haven’t been run. The first shows the root so you can identify the organization, then create-policy registers limits.json with a name, the required description and the SCP type. Put the returned policy ID in POLICY and the test OU ID in SANDBOX. The third line attaches the policy there, while the last is reserved for rollback if a test breaks.",
      "Các lệnh AWS dưới đây chỉ để đọc hiểu, chưa chạy. Lệnh đầu cho bạn nhận diện gốc tổ chức, rồi create-policy đăng ký tệp limits.json với tên, phần mô tả bắt buộc và loại SCP. Bạn đặt mã chính sách trả về vào POLICY và mã OU thử vào SANDBOX. Dòng ba gắn luật ở đó, còn dòng cuối chỉ dùng để quay lui nếu phép thử hỏng."),
    mau("bash", `aws organizations list-roots
aws organizations create-policy --name LabFlowLimits --description "Region and audit limits" --type SERVICE_CONTROL_POLICY --content file://limits.json
aws organizations attach-policy --policy-id "$POLICY" --target-id "$SANDBOX"
aws organizations detach-policy --policy-id "$POLICY" --target-id "$SANDBOX"`),
    p("Who should investigate a GuardDuty finding on Monday? LabFlow enables trusted access and registers Security Tooling as the delegated administrator for that service. That lets the team investigate across accounts from a member account still covered by SCPs. Delegation is service-specific, so the team follows a separate registration procedure for each supported service.",
      "Sáng thứ Hai, ai nên điều tra phát hiện của GuardDuty? LabFlow bật truy cập tin cậy rồi đăng ký Security Tooling làm quản trị viên được uỷ quyền (delegated administrator) cho dịch vụ ấy. Đội có thể điều tra xuyên tài khoản ngay từ tài khoản thành viên vẫn chịu SCP. Việc uỷ quyền tính riêng từng dịch vụ nên đội làm thủ tục đăng ký riêng cho từng dịch vụ được hỗ trợ."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draw the tree and put Log Archive and Security Tooling in Security. Mark the two branches inheriting Workloads restrictions.", "Vẽ cây tài khoản, đặt Log Archive và Security Tooling trong Security. Đánh dấu hai nhánh kế thừa luật Workloads."],
    ["Predict each outcome and run the script with Node. Change the first rule to Action with a wildcard and run the script again.", "Dự đoán kết quả từng yêu cầu rồi chạy mã bằng Node. Đổi luật đầu sang Action dấu sao và chạy lại mã."],
    ["Write a rollout checklist with a stop condition and emergency rollback. Include the machines already running in Europe.", "Viết danh sách kiểm khi triển khai, có điều kiện dừng và cách quay lui khẩn cấp. Tính cả máy đang chạy ở châu Âu."],
  ],
  giai: [
    chay(`const policy = {
  "Version": "2012-10-17",
  "Statement": [
    { "Sid": "LimitRegions", "Effect": "Deny",
      "NotAction": ["iam:*", "sts:*", "route53:*", "cloudfront:*",
                    "organizations:*", "support:*", "budgets:*", "ce:*"],
      "Resource": "*",
      "Condition": { "StringNotEquals": {
        "aws:RequestedRegion": ["ap-southeast-1", "ap-northeast-1"]
      }} },
    { "Effect": "Deny", "Resource": "*",
      "Action": ["organizations:LeaveOrganization", "cloudtrail:StopLogging",
                 "config:StopConfigurationRecorder", "guardduty:DeleteDetector"] }
  ]
};
const [regionRule, auditRule] = policy.Statement;
const allowed = regionRule.Condition.StringNotEquals["aws:RequestedRegion"];
for (const [action, region, grant] of [
  ["ec2:RunInstances", "eu-west-1", true],
  ["sts:AssumeRole", "us-east-1", true],
  ["cloudtrail:StopLogging", allowed[0], true],
  ["s3:GetObject", allowed[1], false]
]) {
  const outside = !allowed.includes(region) && !regionRule.NotAction?.includes(action.split(":")[0] + ":*");
  const result = auditRule.Action.includes(action) || outside ? "SCP deny" : grant ? "allowed" : "no IAM grant";
  console.log(action, result);
}`, `ec2:RunInstances SCP deny
sts:AssumeRole allowed
cloudtrail:StopLogging SCP deny
s3:GetObject no IAM grant`),
    p("Read the results from the top. The machine request hits the region rule, while the STS call escapes that rule and has an IAM grant. Stopping the trail hits the second denial even in Singapore. The final read passes both rules but lacks an IAM grant, assuming all other SCP levels allow it.",
      "Bạn đọc kết quả từ trên xuống. Yêu cầu bật máy vướng luật vùng, còn lời gọi STS được miễn luật ấy và có quyền IAM. Dừng trail vướng lệnh cấm thứ hai dù ở Singapore. Lượt đọc cuối qua cả hai luật nhưng thiếu quyền IAM, với giả định các cấp SCP khác đều cho phép."),
    p("In Sandbox, confirm that the login succeeds and the prohibited request fails. Then let dev and staging run their usual workloads for several days. If a deployment breaks, detach the new policy from the affected OU and verify access after the change propagates. Once the tests pass, peer review the infrastructure code before applying it to Prod.",
      "Ở Sandbox, đội xác nhận đăng nhập thành công và yêu cầu bị cấm thực sự thất bại. Sau đó đội để dev và staging chạy công việc thường ngày vài hôm. Nếu triển khai hỏng, bạn gỡ luật mới ở OU chịu ảnh hưởng rồi kiểm lại quyền khi thay đổi lan truyền. Khi các phép thử đã qua, đội nhờ đồng nghiệp duyệt mã hạ tầng trước khi áp dụng cho Prod."),
    p("The machines in Europe keep running. Check ownership and arrange cleanup through an approved path before moving a retiring account to Suspended. Otherwise the team may lose the ability to stop the very machines it still pays for.",
      "Máy ở châu Âu vẫn chạy. Đội xác nhận chủ sở hữu và thu xếp dọn qua đường đã duyệt trước khi chuyển tài khoản sắp đóng sang Suspended. Nếu chuyển sớm, đội có thể mất quyền tắt chính những máy đang tính tiền."),
  ],
  tuKiem: [
    [["Can a member’s root user stop the trail?", "Root của tài khoản thành viên dừng trail được không?"],
      ["The example blocks that call even for root. The caller belongs to a member account and the explicit denial applies.", "Mẫu chặn cả root khi gọi lệnh đó. Người gọi thuộc tài khoản thành viên nên chịu lệnh cấm tường minh."]],
    [["Does the STS exception grant AssumeRole?", "Ngoại lệ STS có cấp quyền AssumeRole không?"],
      ["It only removes one obstacle. The caller still needs authorization and the target role must trust the caller.", "Ngoại lệ chỉ bỏ một rào cản. Người gọi vẫn cần quyền và vai trò đích phải tin cậy người gọi."]],
    [["Can moving a member to Sandbox bypass a root denial?", "Chuyển thành viên sang Sandbox có vượt được lệnh cấm ở gốc không?"],
      ["Every branch inherits the root denial. Moving the account changes the OU rules along its path, so check both paths before moving it.", "Mọi nhánh đều kế thừa lệnh cấm ở gốc. Việc chuyển thay đổi luật OU trên đường dẫn nên bạn cần kiểm cả hai đường."]],
    [["Why delegate security work?", "Vì sao uỷ quyền việc bảo mật?"],
      ["Routine access to the management account exposes organization-wide privileges. Delegating a supported service keeps daily work in a member account subject to SCPs.", "Truy cập thường xuyên vào tài khoản quản lý làm tăng rủi ro với quyền toàn tổ chức. Uỷ quyền dịch vụ được hỗ trợ giúp đội làm việc trong tài khoản thành viên chịu SCP."]],
  ],
  phongVan: [
    [["How would you roll this out to fifty accounts?", "Em triển khai cho năm mươi tài khoản thế nào?"],
      ["“I’d start with actual calls in CloudTrail and check the global endpoints. I’d test a login, a deployment and a forbidden call in a pilot account, then expand in batches. I’d keep a tested way to detach the new rule.”", "“Em xem lời gọi thật trong CloudTrail và kiểm các điểm cuối toàn cầu. Em thử đăng nhập, triển khai và gọi lệnh cấm ở tài khoản thí điểm rồi mở rộng từng đợt. Em giữ cách gỡ luật mới đã thử.”"]],
    [["What if a stolen key can still read production data?", "Nếu khoá bị lộ vẫn đọc được dữ liệu production thì sao?"],
      ["“I’d contain the identity and check the access logs first. A regional restriction won’t stop an allowed read in Singapore. I’d review the bucket policy and the role’s permissions, then check whether the key reached any other account.”", "“Em cô lập danh tính và kiểm nhật ký truy cập trước. Luật vùng vẫn cho qua lượt đọc hợp lệ ở Singapore. Em xem chính sách bucket và quyền vai trò rồi kiểm tra khoá đã vào tài khoản nào khác.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-2-control-tower", "Build a repeatable account baseline with Control Tower.", "Dựng cấu hình chuẩn lặp lại được bằng Control Tower."),
  lien: [
    link("cloud-architecture", "cloudarch-2-2-organizations-scp", "Cloud Architecture · Organizations and SCPs", "Cloud Architecture · Organizations và SCP"),
    link("aws-devops-pro", "adp-7-1-cloudtrail", "CloudTrail · Organization trails", "CloudTrail · Trail toàn tổ chức"),
  ],
});
