import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["A contractor leaves LabFlow on Friday. On Monday, the team discovers that the contractor’s production login was never removed. With forty engineers and three environments, separate IAM users could mean 120 identities to maintain. You’ll design a group assignment, trace the lifetime of a session and troubleshoot a deployment that needs to run without a human login.", "Một cộng tác viên rời LabFlow hôm thứ Sáu. Đến thứ Hai, đội phát hiện tài khoản đăng nhập production của bạn ấy vẫn còn. Với bốn mươi kỹ sư và ba môi trường, tạo IAM user riêng có thể khiến đội phải quản lý 120 danh tính. Bạn sẽ thiết kế cách gán nhóm, lần theo vòng đời phiên và xử lý lỗi triển khai tự động khi không có người đăng nhập."],
  noiDung: [
    h("One directory, different doors", "Một thư mục, nhiều cửa"),
    p("IAM Identity Center gives staff single sign-on (SSO) across assigned AWS accounts. Think of a staff badge that opens different doors depending on the holder’s job. The identity source tells the service who the employee is. It can be a built-in directory or a connected identity provider such as Microsoft Entra ID.",
      "IAM Identity Center cho nhân viên đăng nhập một lần (single sign-on, SSO) vào các tài khoản AWS được gán. Bạn hình dung thẻ nhân viên mở được các cửa khác nhau tuỳ công việc. Nguồn danh tính (identity source) cho dịch vụ biết nhân viên là ai. Đó có thể là thư mục tích hợp hoặc nhà cung cấp danh tính kết nối ngoài như Microsoft Entra ID."),
    p("With an external provider, SAML carries the authentication assertion and SCIM can synchronize users and groups. A successful login proves the identity check worked. If the engineer sees no accounts, compare the group membership in the provider with the membership that actually reached Identity Center. A synchronization delay can explain why the portal looks empty.",
      "Với nhà cung cấp bên ngoài, SAML chuyển xác nhận đăng nhập còn SCIM có thể đồng bộ người dùng và nhóm. Đăng nhập thành công cho thấy bước xác thực đã chạy. Nếu kỹ sư không thấy tài khoản, bạn so nhóm ở nhà cung cấp với nhóm thực sự đã tới Identity Center. Đồng bộ chậm có thể khiến cổng truy cập trống."),
    p("A permission set is a reusable definition of a role’s permissions and session duration. It can include managed policies, inline rules and a permissions boundary that caps grants. An account assignment connects a user or group, a permission set and one account. LabFlow assigns groups so a team change can be handled through membership.",
      "Bộ quyền (permission set) là định nghĩa dùng lại được về quyền và thời lượng phiên của vai trò. Nó có thể gồm chính sách quản lý sẵn, luật nội tuyến và biên quyền giới hạn mức cấp. Phép gán tài khoản (account assignment) nối người dùng hoặc nhóm, bộ quyền và một tài khoản. LabFlow gán theo nhóm để xử lý chuyển đội qua thay đổi thành viên."),
    soDo(`G[Developers] --> D[Developer in dev]
  G --> S[ReadOnly in staging]
  O[On call] --> P[Emergency role in prod]`,
      `G[Nhóm lập trình] --> D[Developer ở dev]
  G --> S[ReadOnly ở staging]
  O[Nhóm trực] --> P[Vai trò khẩn cấp ở prod]`),
    p("Identity Center provisions an IAM role with an AWSReservedSSO name in each assigned account. When a policy changes, check the provisioning status for each target. An update through the console may propagate automatically, while an API workflow may need an explicit provisioning step. Compare the role policy in the affected account with the intended definition.",
      "Identity Center cấp vai trò IAM có tên chứa AWSReservedSSO ở từng tài khoản được gán. Khi đổi chính sách, bạn xem trạng thái cấp phát cho từng đích. Cập nhật qua giao diện có thể tự lan truyền, còn luồng API có thể cần bước cấp lại rõ ràng. Bạn so chính sách vai trò ở tài khoản gặp lỗi với định nghĩa mong muốn."),
    h("Which clock expired?", "Đồng hồ nào hết giờ?"),
    p("AWS Security Token Service (STS) issues temporary credentials. They include an access key identifier, a secret and a session token with an expiry time. For LabFlow, a developer starts a four-hour account session at 09:00. Those credentials expire at 13:00, even if the employee can still use the access portal to obtain another session.",
      "AWS Security Token Service (STS) cấp thông tin đăng nhập tạm thời. Bộ này gồm mã nhận diện khoá truy cập, phần bí mật và token phiên có hạn dùng. Ở LabFlow, lập trình viên bắt đầu phiên tài khoản bốn giờ lúc 09:00. Bộ thông tin đó hết hạn lúc 13:00 dù nhân viên còn có thể dùng cổng truy cập để xin phiên mới."),
    p("The portal session has its own duration. LabFlow chooses shorter sessions for production and requires multifactor authentication (MFA) at sign-in. When someone leaves, disable new access, remove assignments and check active sessions. Follow the incident procedure for revoking access and verify what issued credentials can still do until they expire.",
      "Phiên cổng truy cập có thời lượng riêng. LabFlow chọn phiên ngắn hơn cho production và yêu cầu xác thực đa yếu tố (MFA) khi đăng nhập. Khi có người nghỉ, đội khoá đường vào mới, gỡ phép gán và kiểm phiên đang mở. Bạn làm theo quy trình thu hồi quyền khi có sự cố và xác minh bộ thông tin đã cấp còn làm được gì tới lúc hết hạn."),
    p("For a workstation, the following AWS CLI commands are for reading only and haven’t been run. The first configures a profile with an SSO session, account and role. The second signs in through the browser. The third shows the active identity so you can catch a wrong account before a change.",
      "Trên máy làm việc, các lệnh AWS CLI sau chỉ để đọc hiểu, chưa chạy. Lệnh đầu cấu hình hồ sơ với phiên SSO, tài khoản và vai trò. Lệnh thứ hai đăng nhập qua trình duyệt. Lệnh thứ ba cho biết danh tính đang dùng để bạn phát hiện nhầm tài khoản trước khi sửa."),
    mau("bash", `aws configure sso --profile lab-dev
aws sso login --profile lab-dev
aws sts get-caller-identity --profile lab-dev`),
    loi("A developer sees the correct account in the browser and assumes the terminal uses it too. A different profile or credentials in the environment can send the next request to production. Check the identity with the same profile and process environment that the deployment will use.",
      "Lập trình viên thấy đúng tài khoản trên trình duyệt nên nghĩ terminal cũng dùng tài khoản ấy. Hồ sơ khác hoặc thông tin đăng nhập trong môi trường có thể đưa yêu cầu tiếp theo tới production. Bạn kiểm danh tính với đúng hồ sơ và môi trường tiến trình sẽ dùng khi triển khai."),
    p("Suppose an engineer can list the deployment history but cannot read the release package. The session is valid, so renewing it every few minutes wastes time. Ask for the exact denied operation and resource, then compare them with the permission set and any organization policy that applies. If a colleague can read the package, compare the two account assignments before changing the shared definition.",
      "Giả sử kỹ sư xem được lịch sử triển khai nhưng không đọc được gói phát hành. Phiên vẫn hợp lệ nên cứ vài phút lại đăng nhập chỉ tốn thời gian. Bạn hỏi thao tác và tài nguyên bị từ chối rồi đối chiếu với bộ quyền và chính sách tổ chức áp dụng. Nếu đồng nghiệp đọc được gói, bạn so hai phép gán trước khi sửa định nghĩa dùng chung."),
    p("A change to a shared permission set can affect every account where it is provisioned. Imagine adding write access to solve a problem in dev and discovering the same set is assigned to production observers. A separate set for development gives reviewers a clear place to inspect this change. The review should identify the affected groups as well as the target accounts.",
      "Đổi bộ quyền dùng chung có thể ảnh hưởng mọi tài khoản được cấp bộ đó. Ví dụ bạn thêm quyền ghi để xử lý lỗi ở dev rồi phát hiện người quan sát production cũng dùng bộ ấy. Bộ riêng cho dev giúp người duyệt biết chỗ cần xem. Phiếu duyệt cần ghi cả nhóm chịu ảnh hưởng lẫn tài khoản đích."),
    p("In a handover, record the group owner, the business reason for access and the next review date. This gives the next operator enough context to decide whether a forgotten assignment still serves a purpose.",
      "Khi bàn giao, đội ghi người quản lý nhóm, lý do cấp quyền và ngày rà tiếp theo. Người trực sau có đủ thông tin để quyết định phép gán bị bỏ quên còn cần thiết hay không."),
    h("A machine needs a different handshake", "Máy cần cách xác thực khác"),
    p("At two in the morning, the pipeline needs credentials without a browser prompt. A cross-account role lets a caller in Tools request a session in Production. The source role needs permission for sts:AssumeRole on the target. The target role’s trust policy must accept that source. Its permissions then determine what the session can do, within applicable restrictions.",
      "Hai giờ sáng, đường ống cần thông tin đăng nhập mà không có ai xác nhận trên trình duyệt. Vai trò chéo tài khoản (cross-account role) cho bên gọi ở Tools xin phiên ở Production. Vai trò nguồn cần quyền sts:AssumeRole với đích. Chính sách tin cậy (trust policy) của vai trò đích phải nhận nguồn đó. Quyền đích quyết định phiên làm được gì trong giới hạn áp dụng."),
    p("A vendor serving many customers can be tricked into using its authority for the wrong customer. This is the confused deputy problem. For a vendor assuming a role, require an external ID unique to the customer and supplied by the vendor. Check the value in the trust condition alongside the vendor’s identity.",
      "Nhà cung cấp phục vụ nhiều khách có thể bị dụ dùng quyền cho sai khách hàng. Đây là vấn đề bên được uỷ quyền bị lợi dụng (confused deputy). Khi nhà cung cấp nhận vai trò, đội yêu cầu mã ngoại vi (external ID) riêng cho từng khách do nhà cung cấp cấp. Bạn kiểm giá trị trong điều kiện tin cậy cùng danh tính nhà cung cấp."),
    p("GitHub Actions can instead present a signed identity token through OpenID Connect (OIDC). The following trust policy uses a fictional account and a branch-based subject example. Check the actual subject format before using it, since repository identifiers, customized claims or an environment can change the expected value.",
      "GitHub Actions có thể trình token danh tính đã ký qua OpenID Connect (OIDC). Chính sách tin cậy dưới đây dùng tài khoản giả và ví dụ định danh theo nhánh. Bạn kiểm định dạng thực tế trước khi dùng vì mã kho, trường tuỳ biến hoặc môi trường có thể đổi giá trị cần khớp."),
    mau("json", `{"Version":"2012-10-17","Statement":[{
  "Effect":"Allow",
  "Principal":{"Federated":"arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com"},
  "Action":"sts:AssumeRoleWithWebIdentity",
  "Condition":{"StringEquals":{
    "token.actions.githubusercontent.com:aud":"sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub":"repo:labflow/demo:ref:refs/heads/main"
  }}
}]}`),
    p("Version selects the syntax and the statement allows the named federated provider to request a web identity session. StringEquals requires both the intended audience (aud) and the subject (sub). The workflow needs permission to request an identity token through id-token write. A broad subject pattern could admit workloads from an unintended repository.",
      "Version chọn cú pháp, luật cho nhà cung cấp liên kết đã nêu xin phiên bằng danh tính web. StringEquals yêu cầu khớp cả bên nhận (aud) và chủ thể (sub). Workflow cần quyền xin token danh tính qua id-token write. Mẫu chủ thể quá rộng có thể nhận cả tiến trình từ kho ngoài dự kiến."),
    p("For the emergency role, record the reason for activation and the time at which access should end. Ask a second operator to verify that the assignment was removed and that the incident record contains the actions performed during the session.",
      "Với vai trò khẩn cấp, bạn ghi lý do kích hoạt và thời điểm cần kết thúc quyền. Người trực thứ hai xác minh phép gán đã được gỡ và hồ sơ sự cố có đủ thao tác trong phiên."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draft a matrix for ReadOnly, Developer and BreakGlassAdmin across dev, staging and production. Specify who approves emergency access and how long it lasts.", "Lập ma trận ReadOnly, Developer và BreakGlassAdmin cho dev, staging và production. Ghi người duyệt quyền khẩn cấp và thời lượng."],
    ["Compare the policy with the three sample claims. Run the local script and explain why the second and third cases fail. Draw the separate Tools to Production role path and mark four possible failures.", "So chính sách với ba bộ trường mẫu. Chạy mã cục bộ và giải thích vì sao trường hợp hai và ba lỗi. Vẽ riêng đường vai trò từ Tools sang Production và đánh dấu bốn điểm có thể hỏng."],
  ],
  giai: [
    chay(`const subject = "repo:labflow/demo:ref:refs/heads/main";
const audience = "sts.amazonaws.com";
for (const [sub, aud] of [
  [subject, audience],
  [subject.replace("main", "feature"), audience],
  [subject, "other.example"]
]) {
  console.log(sub === subject && aud === audience ? "match" : "reject");
}`, `match
reject
reject`),
    p("Assign Developer in dev for four hours and ReadOnly in staging for two. Production observers get one hour of ReadOnly. For an incident, the duty manager approves a one-hour emergency assignment and the team records and reviews its use. These durations are local choices.",
      "Đội gán Developer ở dev bốn giờ và ReadOnly ở staging hai giờ. Người quan sát production nhận ReadOnly một giờ. Khi có sự cố, trưởng ca duyệt quyền khẩn cấp một giờ, đội ghi và rà lại việc sử dụng. Đây là thời lượng do đội chọn."),
    p("The local comparison checks only two fields. The second claim names a feature branch and the third has the wrong audience. For the separate role path, check the source permission, target trust, organization restrictions and the target action permission in that order.",
      "Phép so cục bộ chỉ kiểm hai trường. Bộ thứ hai ghi nhánh tính năng, bộ thứ ba sai bên nhận. Với đường vai trò riêng, bạn kiểm quyền nguồn, tin cậy đích, giới hạn tổ chức rồi quyền thao tác ở đích theo thứ tự."),
  ],
  tuKiem: [
    [["Can a former employee still have a valid session?", "Người đã nghỉ còn phiên hợp lệ được không?"],
      ["Yes, previously issued credentials can survive a directory change. Check session expiry and take explicit revocation measures where needed.", "Có, thông tin đã cấp có thể còn hiệu lực sau khi đổi thư mục. Đội kiểm hạn phiên và chủ động thu hồi khi cần."]],
    [["Why is a role missing from the portal?", "Vì sao thiếu vai trò trên cổng?"],
      ["The group may lack an assignment to that account. Check membership and provisioning before adding new permissions.", "Nhóm có thể chưa được gán vào tài khoản đó. Bạn kiểm thành viên và cấp phát trước khi thêm quyền."]],
    [["Does a trusted role get automatic deployment rights?", "Vai trò được tin cậy tự có quyền triển khai không?"],
      ["Trust controls who can obtain a session. The role still needs permissions for the deployment operations.", "Tin cậy quyết định ai được xin phiên. Vai trò vẫn cần quyền với thao tác triển khai."]],
    [["What if a server exposes temporary credentials?", "Nếu máy chủ lộ thông tin tạm thì sao?"],
      ["An attacker can use the role while they remain valid. Restrict its permissions, protect instance metadata with IMDSv2 and investigate activity in CloudTrail.", "Kẻ xấu có thể dùng vai trò trong thời gian còn hiệu lực. Đội thu hẹp quyền, bảo vệ siêu dữ liệu máy bằng IMDSv2 và điều tra hoạt động trong CloudTrail."]],
  ],
  phongVan: [
    [["Why avoid long-lived keys for staff?", "Vì sao em tránh khoá dài hạn cho nhân viên?"],
      ["“I want a single place to manage staff access and a clear expiry for credentials. If someone changes teams, I can change group membership and review the sessions they already hold.”", "“Em muốn quản lý truy cập ở một nơi và có hạn dùng rõ ràng. Khi ai đó chuyển đội, em đổi nhóm và rà phiên họ đang giữ.”"]],
    [["The pipeline gets AccessDenied. Where do you start?", "Đường ống báo AccessDenied. Em bắt đầu đâu?"],
      ["“I’d find the failed API call. If it’s AssumeRole, I’d check both sides of the trust relationship. If the session already exists, I’d inspect the target role’s permissions for the actual operation.”", "“Em tìm lời gọi API hỏng. Nếu là AssumeRole, em kiểm hai phía của quan hệ tin cậy. Nếu đã có phiên, em xem quyền vai trò đích với thao tác thực tế.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-4-pipeline-cheo-tai-khoan", "Follow one release from Tools to production.", "Theo một bản phát hành từ Tools tới production."),
  lien: [
    link("cloud-architecture", "cloudarch-2-4-danh-tinh-tap-trung", "Cloud Architecture · Federation", "Cloud Architecture · Liên kết danh tính"),
    link("aws-devops-pro", "adp-0-1-lab", "Lab · CLI profiles", "Lab · Hồ sơ CLI"),
  ],
});
