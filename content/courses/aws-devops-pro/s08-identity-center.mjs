import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["A contractor leaves LabFlow on Friday. On Monday, the team discovers that the contractor’s production login was never removed. With forty engineers and three environments, separate IAM users could mean 120 identities to maintain. You’ll design a group assignment, trace the lifetime of a session and troubleshoot a deployment that needs to run without a human login.", "Một cộng tác viên rời LabFlow hôm thứ Sáu. Đến thứ Hai, đội phát hiện tài khoản đăng nhập production của bạn ấy vẫn còn. Với bốn mươi kỹ sư và ba môi trường, tạo IAM user riêng có thể khiến đội phải quản lý 120 danh tính. Bạn sẽ thiết kế cách gán nhóm, lần theo vòng đời phiên và xử lý lỗi triển khai tự động khi không có người đăng nhập."],
  noiDung: [
    h("One directory, different doors", "Một thư mục, nhiều cửa"),
    p("A new developer at LabFlow signs in once and sees only the accounts assigned to their team. This is single sign-on (SSO) through IAM Identity Center. To know who is signing in, Identity Center consults an identity source, either its own directory or a provider such as Microsoft Entra ID.",
      "Bạn mới vào LabFlow đăng nhập một lần rồi thấy đúng những tài khoản đội mình được dùng. Đó là đăng nhập một lần (single sign-on, SSO) qua IAM Identity Center. Để biết ai đang vào, Identity Center tra nguồn danh tính (identity source), có thể là thư mục của chính nó hoặc nhà cung cấp như Microsoft Entra ID."),
    p("What if the login works but the portal is empty? With an external provider, SAML carries the confirmation that the developer signed in, while SCIM can synchronize users and groups. If the new member has yet to appear in the Developers group in Identity Center, fixing the synchronization may solve the problem without granting extra access.",
      "Nếu đăng nhập được mà cổng lại trống thì sao? Khi dùng nhà cung cấp bên ngoài, SAML chuyển xác nhận rằng bạn đã đăng nhập, còn SCIM có thể đồng bộ người dùng và nhóm. Nếu tên bạn chưa tới nhóm Developers trong Identity Center, sửa đường đồng bộ có thể giải quyết lỗi mà khỏi cấp thêm quyền."),
    p("LabFlow wants developers to deploy in dev and only inspect staging. A permission set lets the team define the permitted operations and session length once, using managed or inline policies and an optional boundary to cap permissions. An account assignment connects that set to a group and an account. When someone moves teams, the operator can change group membership instead of editing three separate users.",
      "LabFlow muốn lập trình viên triển khai được ở dev nhưng chỉ xem ở staging. Bộ quyền (permission set) cho đội khai một lần các thao tác được làm và thời lượng phiên, dùng chính sách quản lý sẵn hoặc nội tuyến, có thể thêm biên quyền để đặt mức trần. Phép gán tài khoản (account assignment) nối bộ quyền với một nhóm và một tài khoản. Khi có người chuyển đội, người trực chỉ cần đổi nhóm thay vì sửa ba hồ sơ riêng."),
    soDo(`G[Developers] --> D[Developer in dev]
  G --> S[ReadOnly in staging]
  O[On call] --> P[Emergency role in prod]`,
      `G[Nhóm lập trình] --> D[Developer ở dev]
  G --> S[ReadOnly ở staging]
  O[Nhóm trực] --> P[Vai trò khẩn cấp ở prod]`),
    p("What does that assignment create in dev? Identity Center provisions an IAM role whose name includes AWSReservedSSO. If a policy change appears in staging but dev still denies access, compare the provisioned role in dev with the permission set. Console changes may propagate automatically, while an API workflow may need an explicit provisioning step.",
      "Phép gán ấy tạo ra gì ở dev? Identity Center cấp một vai trò IAM có tên chứa AWSReservedSSO. Nếu chính sách mới đã có ở staging mà dev vẫn từ chối, bạn so vai trò đã cấp ở dev với bộ quyền. Thay đổi qua giao diện có thể tự lan truyền, còn khi dùng API, đội có thể phải gọi riêng bước cấp lại."),
    h("Which clock expired?", "Đồng hồ nào hết giờ?"),
    p("When the developer chooses the dev role at 09:00, AWS Security Token Service (STS) issues temporary credentials for four hours. The access key identifier, secret and session token travel together, and the credentials expire at 13:00. What happens if the developer wants to keep working after lunch?",
      "Khi bạn chọn vai trò dev lúc 09:00, AWS Security Token Service (STS) cấp thông tin đăng nhập tạm dùng trong bốn giờ. Mã nhận diện khoá truy cập, phần bí mật và token phiên đi cùng nhau, cả bộ hết hạn lúc 13:00. Nếu bạn muốn làm tiếp sau giờ trưa thì sao?"),
    p("Why can the developer still open the portal at 13:00? The portal session is configured centrally for Identity Center and defaults to eight hours, with a range of fifteen minutes to ninety days. LabFlow shortens production access through the permission set instead. Its account session defaults to one hour and can last from one to twelve hours. The team also requires multifactor authentication (MFA) at sign-in.",
      "Vì sao lúc 13:00 bạn vẫn mở được cổng? Phiên cổng đặt chung cho Identity Center, mặc định tám giờ, có thể đặt từ mười lăm phút đến chín mươi ngày. Muốn phiên production ngắn hơn, LabFlow chỉnh thời lượng trong bộ quyền. Phiên tài khoản mặc định một giờ, có thể đặt từ một đến mười hai giờ. Đội còn yêu cầu xác thực đa yếu tố (MFA) lúc đăng nhập."),
    p("For the departing contractor, first add the user ID to a denying SCP and remove all assignments and group memberships. Disable the user at the external provider, then delete active sessions before disabling the user in Identity Center. Reversing those last steps prevents session deletion in the console. Keep the denial for at least twelve hours because deleting a portal session does not cancel issued IAM role sessions.",
      "Với cộng tác viên nghỉ việc, đội thêm mã người dùng vào SCP từ chối trước rồi gỡ mọi phép gán và tư cách thành viên nhóm. Đội khoá người dùng ở nhà cung cấp bên ngoài, sau đó xoá phiên đang mở rồi mới khoá trong Identity Center. Đảo hai bước cuối thì không xoá phiên được từ giao diện nữa. Đội giữ lệnh cấm ít nhất mười hai giờ vì xoá phiên cổng không huỷ phiên vai trò IAM đã cấp."),
    p("Since February 2, 2026, Identity Center can replicate to multiple regions. LabFlow can prepare a second region and test whether the duty engineer can still reach the recovery account when the primary Identity Center region is unavailable. That becomes part of the drill in lesson 9.1.",
      "Từ 02/02/2026, Identity Center có thể sao chép sang nhiều vùng. LabFlow chuẩn bị vùng thứ hai rồi thử xem người trực còn vào được tài khoản khôi phục khi vùng chính của Identity Center gặp sự cố không. Đây là một bước trong diễn tập ở bài 9.1."),
    p("The AWS CLI commands below are for reading only and haven’t been run. The first saves the SSO settings, account and role under lab-dev so you can reuse them. The second opens the sign-in flow for that profile. Before touching a resource, use the third to see the account and identity the terminal will actually use.",
      "Các lệnh AWS CLI dưới đây chỉ để đọc hiểu, chưa chạy. Lệnh đầu lưu thiết lập SSO, tài khoản và vai trò dưới tên lab-dev để bạn dùng lại. Lệnh hai mở luồng đăng nhập cho hồ sơ ấy. Trước khi sửa tài nguyên, bạn dùng lệnh ba để xem terminal thực sự sẽ dùng tài khoản và danh tính nào."),
    mau("bash", `aws configure sso --profile lab-dev
aws sso login --profile lab-dev
aws sts get-caller-identity --profile lab-dev`),
    loi("A developer sees the correct account in the browser and assumes the terminal uses it too. A different profile or credentials in the environment can send the next request to production. Check the identity with the same profile and process environment that the deployment will use.",
      "Lập trình viên thấy đúng tài khoản trên trình duyệt nên nghĩ terminal cũng dùng tài khoản ấy. Hồ sơ khác hoặc thông tin đăng nhập trong môi trường có thể đưa yêu cầu tiếp theo tới production. Bạn kiểm danh tính với đúng hồ sơ và môi trường tiến trình sẽ dùng khi triển khai."),
    p("Suppose an engineer can list the deployment history but cannot read the release package. The session is valid, so renewing it every few minutes wastes time. Ask for the exact denied operation and resource, then compare them with the permission set and any organization policy that applies. If a colleague can read the package, compare the two account assignments before changing the shared definition.",
      "Giả sử kỹ sư xem được lịch sử triển khai nhưng không đọc được gói phát hành. Phiên vẫn hợp lệ nên cứ vài phút lại đăng nhập chỉ tốn thời gian. Bạn hỏi thao tác và tài nguyên bị từ chối rồi đối chiếu với bộ quyền và chính sách tổ chức áp dụng. Nếu đồng nghiệp đọc được gói, bạn so hai phép gán trước khi sửa định nghĩa dùng chung."),
    p("A change to a shared permission set can affect every account where it is provisioned. Imagine adding write access to solve a problem in dev and discovering the same set is assigned to production observers. A separate set for development gives reviewers a clear place to inspect this change. The review should identify the affected groups as well as the target accounts.",
      "Đổi bộ quyền dùng chung có thể ảnh hưởng mọi tài khoản được cấp bộ đó. Ví dụ bạn thêm quyền ghi để xử lý lỗi ở dev rồi phát hiện người quan sát production cũng dùng bộ ấy. Bộ riêng cho dev giúp người duyệt biết chỗ cần xem. Phiếu duyệt cần ghi cả nhóm chịu ảnh hưởng lẫn tài khoản đích."),
    p("In the handover note, name the group owner and give the reason for access. When the next review comes around, the operator can ask whether the contractor still works on that project rather than guessing from a role name.",
      "Trong phiếu bàn giao, đội ghi người phụ trách nhóm và lý do cấp quyền. Đến kỳ rà soát tiếp theo, người trực có thể hỏi người phụ trách xem cộng tác viên còn làm dự án ấy không, khỏi phải đoán qua tên vai trò."),
    h("A machine needs a different handshake", "Máy cần cách xác thực khác"),
    p("At two in the morning, nobody is available to approve a browser prompt. Instead, LabFlow lets the pipeline in Tools request a temporary session in Production through a cross-account role. The source role needs sts:AssumeRole on that target, and the target’s trust policy must name an accepted caller. Once the session opens, the target role’s permissions govern what the pipeline can do.",
      "Hai giờ sáng, chẳng có ai ngồi xác nhận trên trình duyệt. LabFlow cho đường ống ở Tools xin phiên tạm trong Production qua vai trò chéo tài khoản (cross-account role). Vai trò nguồn cần quyền sts:AssumeRole với đích ấy, còn chính sách tin cậy (trust policy) ở đích phải nhận người gọi. Khi phiên đã mở, quyền của vai trò đích quyết định đường ống làm được gì."),
    p("Imagine a vendor that manages backups for two customers. If one customer can trick the vendor into assuming the other’s role, the vendor becomes a confused deputy. LabFlow requires a customer-specific external ID supplied by that vendor, so the trust policy checks both who is calling and which customer the call is for.",
      "Hình dung một nhà cung cấp quản lý sao lưu cho hai khách hàng. Nếu khách này dụ được nhà cung cấp nhận vai trò của khách kia, bên được uỷ quyền đã bị lợi dụng (confused deputy). LabFlow yêu cầu mã ngoại vi (external ID) riêng cho từng khách do nhà cung cấp cấp, để chính sách tin cậy kiểm cả ai đang gọi lẫn gọi thay khách nào."),
    p("A GitHub Actions workflow can prove its identity with a signed token through OpenID Connect (OIDC). LabFlow grants the workflow id-token write so it can request that token. The following trust policy uses a fictional account and repository identifiers to show how AWS can accept a build from one branch only.",
      "Workflow GitHub Actions có thể chứng minh danh tính bằng token đã ký qua OpenID Connect (OIDC). LabFlow cấp id-token write để workflow xin token ấy. Chính sách tin cậy dưới đây dùng tài khoản và mã kho giả để minh hoạ cách AWS chỉ nhận bản dựng từ một nhánh."),
    mau("json", `{"Version":"2012-10-17","Statement":[{
  "Effect":"Allow",
  "Principal":{"Federated":"arn:aws:iam::111122223333:oidc-provider/token.actions.githubusercontent.com"},
  "Action":"sts:AssumeRoleWithWebIdentity",
  "Condition":{"StringEquals":{
    "token.actions.githubusercontent.com:aud":"sts.amazonaws.com",
    "token.actions.githubusercontent.com:sub":"repo:labflow@123456/demo@456789:ref:refs/heads/main"
  }}
}]}`),
    p("Version selects the syntax and Effect allows the request from the federated provider named in Principal. The action exchanges the token for a web identity session. StringEquals checks that the audience (aud) is STS and that the subject (sub) identifies LabFlow’s demo repository on main. A feature branch fails that last comparison.",
      "Version chọn cú pháp, còn Effect cho phép yêu cầu từ nhà cung cấp liên kết ghi ở Principal. Hành động bên dưới đổi token lấy phiên danh tính web. StringEquals kiểm bên nhận (aud) là STS và chủ thể (sub) là kho demo của LabFlow trên nhánh main. Nhánh tính năng sẽ trượt phép so cuối."),
    p("Why include the numbers? If someone registers an abandoned organization name, the new owner still has a different ID. GitHub uses this immutable format for repositories created, renamed or transferred after July 15, 2026 and for those that opt in. Older repositories without it still use repo:labflow/demo:ref:refs/heads/main. GitHub Enterprise Server does not yet use the new format.",
      "Vì sao có thêm mã số? Nếu ai đó đăng ký lại tên tổ chức đã bỏ, chủ mới vẫn có mã khác. GitHub dùng định dạng bất biến này cho kho tạo, đổi tên hoặc chuyển chủ sau 15/07/2026 và kho tự bật tính năng. Kho cũ chưa bật vẫn dùng repo:labflow/demo:ref:refs/heads/main. GitHub Enterprise Server chưa dùng dạng mới."),
    p("For the emergency role, record the reason for activation and the time at which access should end. Ask a second operator to verify that the assignment was removed and that the incident record contains the actions performed during the session.",
      "Với vai trò khẩn cấp, bạn ghi lý do kích hoạt và thời điểm cần kết thúc quyền. Người trực thứ hai xác minh phép gán đã được gỡ và hồ sơ sự cố có đủ thao tác trong phiên."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draft a matrix for ReadOnly, Developer and BreakGlassAdmin across dev, staging and production. Specify who approves emergency access and how long it lasts.", "Lập ma trận ReadOnly, Developer và BreakGlassAdmin cho dev, staging và production. Ghi người duyệt quyền khẩn cấp và thời lượng."],
    ["Compare the policy with the three sample claims. Run the local script and explain why the second and third cases fail. Draw the separate Tools to Production role path and mark four possible failures.", "So chính sách với ba bộ trường mẫu. Chạy mã cục bộ và giải thích vì sao trường hợp hai và ba lỗi. Vẽ riêng đường vai trò từ Tools sang Production và đánh dấu bốn điểm có thể hỏng."],
  ],
  giai: [
    chay(`const subject = "repo:labflow@123456/demo@456789:ref:refs/heads/main";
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
    p("The script compares only the subject and audience. The first pair matches both fields, the feature branch fails the subject check and the last pair names the wrong audience. For a pipeline using AssumeRole instead, follow the source permission and target trust first, then check organization restrictions and the permission for the failed action.",
      "Mã chỉ so chủ thể và bên nhận. Cặp đầu khớp cả hai trường, nhánh tính năng sai chủ thể, còn cặp cuối sai bên nhận. Với đường ống dùng AssumeRole, bạn lần theo quyền nguồn và tin cậy đích trước, rồi kiểm giới hạn tổ chức và quyền của thao tác bị từ chối."),
  ],
  tuKiem: [
    [["Can a former employee still have a valid session?", "Người đã nghỉ còn phiên hợp lệ được không?"],
      ["Yes. Deleting the portal session leaves issued IAM role sessions alive, which is why LabFlow keeps the denial in place for at least twelve hours.", "Có. Xoá phiên cổng vẫn để phiên vai trò IAM đã cấp hoạt động, vì vậy LabFlow giữ lệnh cấm ít nhất mười hai giờ."]],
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
