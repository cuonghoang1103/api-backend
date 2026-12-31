import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["On Monday, LabFlow’s bill shows a fleet of test machines in Europe. An engineer blocks requests outside Singapore and Tokyo at the root of the organization. Ten minutes later, production deployments fail while asking for credentials. You’ll reconstruct the denial and plan a rollout that catches this failure in a test account.", "Sáng thứ Hai, hoá đơn LabFlow xuất hiện cả dàn máy thử ở châu Âu. Một kỹ sư chặn yêu cầu ngoài Singapore và Tokyo ngay tại gốc tổ chức. Mười phút sau, đường ống production lỗi lúc xin thông tin đăng nhập. Bạn sẽ tìm nguyên nhân và lập kế hoạch để phát hiện lỗi ở tài khoản thử."],
  noiDung: [
    h("Who shares a rule?", "Ai dùng chung luật?"),
    p("A developer testing a cleanup script in the same account as production can accidentally select the wrong database. Give the team a development account and keep its usual role out of production. Now the script has a much smaller blast radius, the set of resources a mistake can reach. Check any roles that still let it cross the boundary.",
      "Một lập trình viên thử mã dọn dẹp trong tài khoản production có thể chọn nhầm cơ sở dữ liệu. Đội có tài khoản dev riêng, còn vai trò dùng hằng ngày chỉ vào được dev. Phạm vi thiệt hại (blast radius) của lỗi ấy nhỏ đi nhiều. Bạn vẫn cần kiểm các vai trò cho phép đi qua ranh giới tài khoản."),
    p("Separate accounts let teams track spending and audit events independently while paying one consolidated bill. A load test can exhaust an account-level quota without consuming the production account’s share. Check the scope of each quota before promising isolation, especially when two teams depend on a shared network.",
      "Tách tài khoản giúp mỗi đội theo dõi chi phí và sự kiện kiểm toán riêng trong khi công ty vẫn thanh toán chung. Đợt thử tải có thể dùng hết hạn mức cấp tài khoản mà không chiếm phần của production. Bạn xem từng hạn mức áp dụng ở đâu, nhất là khi hai đội dùng chung mạng."),
    p("AWS Organizations groups member accounts under a root. An organizational unit (OU) is a branch for accounts that need similar rules. LabFlow groups by function so a change of team name doesn’t require moving accounts. Its management account handles organization administration and billing, leaving applications in member accounts.",
      "AWS Organizations gom tài khoản thành viên dưới một nút gốc (root). Đơn vị tổ chức (organizational unit, OU) là nhánh dành cho các tài khoản cần chung luật. LabFlow chia theo chức năng để khi đổi tên đội khỏi phải chuyển tài khoản. Tài khoản quản lý (management account) lo quản trị tổ chức và thanh toán, ứng dụng chạy ở tài khoản thành viên."),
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
    p("For an ordinary role using an IAM grant, look for an applicable SCP allowance at every level from root to account. LabFlow keeps FullAWSAccess at each level and adds specific denials. Removing the only allowance on Workloads can leave both branches unable to call APIs. An explicit denial anywhere on the path wins even when the role has AdministratorAccess.",
      "Với vai trò thông thường dùng quyền IAM, bạn tìm phần cho phép tương ứng ở từng cấp từ gốc tới tài khoản. LabFlow giữ FullAWSAccess mỗi cấp rồi thêm lệnh cấm cụ thể. Gỡ phần cho phép duy nhất ở Workloads có thể khiến cả hai nhánh không gọi được API. Lệnh cấm tường minh ở bất kỳ cấp nào cũng thắng dù vai trò có AdministratorAccess."),
    p("Even the member account’s root user is subject to the SCP. The organization’s management account and service-linked roles, which AWS services use for their own operations, are outside its reach. Keep the management account tightly protected with multifactor authentication and limit who can change policies there.",
      "Ngay cả người dùng root của tài khoản thành viên cũng chịu SCP. Tài khoản quản lý tổ chức và vai trò liên kết dịch vụ (service-linked role) mà dịch vụ AWS dùng để tự vận hành nằm ngoài phạm vi đó. Đội bảo vệ tài khoản quản lý bằng xác thực đa yếu tố và giới hạn người được sửa chính sách tại đây."),
    p("If an outside identity reads a bucket, ask whose side the control covers. A resource control policy (RCP) sets a ceiling on access to supported resources in member accounts, including requests from outside. A declarative policy specifies a supported service setting, such as an EC2 configuration, which the service enforces. Identify the actor, resource and setting before choosing a policy type.",
      "Khi danh tính bên ngoài đọc bucket, bạn xem luật áp vào phía nào. Chính sách kiểm soát tài nguyên (RCP) đặt trần truy cập vào tài nguyên được hỗ trợ trong tài khoản thành viên, kể cả yêu cầu từ bên ngoài. Chính sách khai báo (declarative policy) đặt cấu hình dịch vụ được hỗ trợ, chẳng hạn một thiết lập EC2, để dịch vụ thực thi. Bạn xác định người gọi, tài nguyên và cấu hình trước khi chọn loại luật."),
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
    p("The version selects policy syntax. Statement holds two rules, and Sid names the first for reviewers. Deny applies to every resource matched by the request. NotAction takes the listed services out of this denial. The condition matches when the requested region is neither Singapore nor Tokyo.",
      "Version chọn cú pháp chính sách. Statement chứa hai luật, Sid đặt tên cho luật đầu để người duyệt dễ tìm. Deny áp lên mọi tài nguyên khớp yêu cầu. NotAction loại các dịch vụ liệt kê khỏi lệnh cấm này. Điều kiện khớp khi vùng yêu cầu nằm ngoài Singapore và Tokyo."),
    p("The second statement names actions directly and has no region condition. A member cannot leave the organization, stop trail logging, stop the configuration recorder or delete the threat detector through those calls. Even the Organizations exception above leaves this denial intact. Review other ways of changing coverage, including modifying a trail’s selectors.",
      "Luật thứ hai gọi đích danh hành động và không có điều kiện vùng. Thành viên bị chặn khi gọi các lệnh rời tổ chức, dừng ghi trail, dừng bộ ghi cấu hình hay xoá bộ phát hiện đe doạ. Ngoại lệ Organizations ở trên vẫn giữ nguyên lệnh cấm này. Đội rà thêm cách đổi phạm vi giám sát, chẳng hạn sửa bộ chọn sự kiện của trail."),
    loi("The engineer used Action with a wildcard, expecting only regional machines to be affected. A call to IAM or the global AWS Security Token Service (STS) endpoint can use a request region outside the approved pair. That blocks role changes or temporary credentials before a deployment even starts.",
      "Kỹ sư dùng Action với dấu sao vì nghĩ chỉ các máy theo vùng bị ảnh hưởng. Lời gọi IAM hoặc điểm cuối toàn cầu của AWS Security Token Service (STS) có thể dùng vùng yêu cầu ngoài hai vùng đã duyệt. Đường ống bị chặn ngay khi đổi vai trò hoặc xin thông tin đăng nhập tạm."),
    p("The sample exempts all STS calls, including regional ones. Review the actual endpoints in use and trim the list to the organization’s needs. A regional STS endpoint in an approved region may let you narrow the exception. Check global services individually and test the login path as well as the deployment.",
      "Mẫu miễn toàn bộ STS, kể cả lời gọi theo vùng. Bạn rà điểm cuối đang dùng rồi thu gọn danh sách theo nhu cầu thực tế. Nếu dùng STS theo vùng ở nơi đã duyệt, đội có thể thu hẹp ngoại lệ. Bạn kiểm từng dịch vụ toàn cầu và thử cả đường đăng nhập lẫn triển khai."),
    h("A rollout with a way back", "Triển khai từng đợt có đường lui"),
    p("Review a month of CloudTrail events for API names, callers and regions. Include infrequent jobs such as quarterly recovery exercises in the test plan. Record the exact policy and target identifiers, and ask someone with organization permissions to rehearse detaching that one policy.",
      "Đội rà một tháng sự kiện CloudTrail để lấy tên API, danh tính gọi và vùng. Kế hoạch thử cần thêm cả việc ít chạy như diễn tập khôi phục mỗi quý. Bạn ghi mã chính sách và mã đích cụ thể, rồi nhờ người có quyền quản trị tổ chức tập gỡ đúng chính sách đó."),
    p("The AWS commands here are for reading only and haven’t been run. The operator first checks the root and creates a policy from the reviewed file. The attachment targets the sandbox OU. In a rollback, detach the new policy from that same target and verify access again after propagation.",
      "Các lệnh AWS dưới đây chỉ để đọc hiểu, chưa chạy. Người vận hành xem gốc rồi tạo chính sách từ tệp đã duyệt. Lệnh gắn nhắm vào OU thử nghiệm. Khi cần quay lui, đội gỡ chính sách mới ở đúng đích đó rồi kiểm tra lại quyền sau khi thay đổi lan truyền."),
    mau("bash", `aws organizations list-roots
aws organizations create-policy --name LabFlowLimits --type SERVICE_CONTROL_POLICY --content file://limits.json
aws organizations attach-policy --policy-id "$POLICY" --target-id "$SANDBOX"
aws organizations detach-policy --policy-id "$POLICY" --target-id "$SANDBOX"`),
    p("A delegated administrator is a member account authorized to manage a particular service across the organization. Enable trusted access and follow the registration procedure for each supported service. LabFlow delegates security monitoring to Security Tooling, so daily reviews can happen under member account restrictions.",
      "Quản trị viên được uỷ quyền (delegated administrator) là tài khoản thành viên được phép quản lý một dịch vụ cụ thể trên toàn tổ chức. Đội bật truy cập tin cậy và làm thủ tục đăng ký riêng theo từng dịch vụ hỗ trợ. LabFlow giao giám sát bảo mật cho Security Tooling để việc rà soát hằng ngày vẫn chịu giới hạn của tài khoản thành viên."),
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
    p("The script models just the two statements, assuming all other SCP levels allow the calls. The last row passes both filters but lacks an IAM grant. With a wildcard instead of the exception list, the STS row would hit the regional denial too.",
      "Mã chỉ mô phỏng hai luật, giả sử các cấp SCP khác đều cho phép. Dòng cuối qua cả hai bộ lọc nhưng thiếu quyền IAM. Nếu dùng dấu sao thay danh sách ngoại lệ, dòng STS cũng vướng lệnh cấm vùng."),
    p("Test both a successful login and a rejected request in Sandbox. Move to dev, then staging, watching for unexpected denials for several days. Stop on the first broken dependency and detach the new policy. After peer review, apply the change to Prod through infrastructure code.",
      "Đội thử đăng nhập thành công và một yêu cầu bị từ chối ở Sandbox. Sau đó chuyển sang dev rồi staging, theo dõi lỗi bất ngờ vài ngày. Nếu một phụ thuộc hỏng, đội dừng và gỡ luật mới. Sau khi đồng nghiệp duyệt, đội áp dụng cho Prod bằng mã hạ tầng."),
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
