import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["The staging tests passed, but production crashes on startup. LabFlow rebuilt the same commit in each account and a dependency changed between builds. The team wants one tested package to travel through all three environments. You’ll trace that package, identify the role behind each API call and diagnose a failed release without granting administrator access.", "Kiểm thử staging đã qua nhưng production lỗi lúc khởi động. LabFlow dựng lại cùng commit ở từng tài khoản và một thư viện đổi giữa hai lượt dựng. Đội muốn đưa một gói đã thử qua cả ba môi trường. Bạn sẽ lần theo gói, xác định vai trò gọi từng API và tìm lỗi phát hành mà không cần cấp quyền quản trị."],
  noiDung: [
    h("One build, three destinations", "Một lần dựng, ba nơi nhận"),
    p("Tools contains CodePipeline, the CodeBuild project, an S3 artifact store and an encryption key. An artifact is the output passed from one action to the next. In this example, the build produces a deployment archive with the application and its infrastructure template. Each target account runs the application and holds its deployment roles.",
      "Tools chứa CodePipeline, dự án CodeBuild, kho tạo tác S3 và khoá mã hoá. Tạo tác (artifact) là đầu ra chuyển từ hành động này sang hành động sau. Trong ví dụ này, bước dựng tạo gói triển khai gồm ứng dụng và mẫu hạ tầng. Mỗi tài khoản đích chạy ứng dụng và giữ các vai trò triển khai."),
    soDo(`G[Commit] --> B[Build in Tools]
  B --> D[Dev]
  D --> S[Staging]
  S --> C[Production change set]
  C --> A[Approval]
  A --> P[Execute in production]`,
      `G[Commit] --> B[Dựng ở Tools]
  B --> D[Dev]
  D --> S[Staging]
  S --> C[Dự kiến đổi ở prod]
  C --> A[Duyệt]
  A --> P[Thực thi ở prod]`),
    p("Record the pipeline execution ID, source revision and package digest, a fingerprint of the bytes. If the bucket uses versioning, keep the object version as additional evidence. A release record that says only main leaves the next operator guessing which build passed. Check that each action consumes the intended build output.",
      "Đội ghi mã lượt chạy, phiên bản nguồn và digest của gói, tức dấu vân tay của nội dung. Nếu bucket bật quản lý phiên bản, đội lưu thêm phiên bản đối tượng làm bằng chứng. Phiếu phát hành chỉ ghi main khiến người trực sau phải đoán bản nào đã qua kiểm thử. Bạn kiểm từng hành động lấy đúng đầu ra bước dựng."),
    p("Treat Tools as a production security boundary. An attacker who can change the build recipe can insert code before the package is signed. A signature can then verify a compromised build perfectly. Restrict changes to the build project and pipeline, review source changes and keep independent approval for production.",
      "Đội bảo vệ Tools ở mức production. Kẻ sửa được công thức dựng có thể chèn mã trước lúc ký gói. Chữ ký sau đó vẫn xác minh đúng bản dựng đã bị can thiệp. Đội giới hạn quyền sửa dự án dựng và đường ống, duyệt thay đổi nguồn và giữ bước duyệt production độc lập."),
    h("Two roles at the destination", "Hai vai trò ở đích"),
    p("The pipeline service role in Tools requests a temporary session using sts:AssumeRole. Give it permission for the exact action roles in dev, staging and production. Each action role trusts the pipeline role. The following fragment belongs in the production trust policy and uses fictional account numbers.",
      "Vai trò dịch vụ của đường ống ở Tools xin phiên tạm qua sts:AssumeRole. Đội cấp quyền với đúng vai trò hành động ở dev, staging và production. Từng vai trò hành động tin cậy vai trò đường ống. Đoạn dưới thuộc chính sách tin cậy production và dùng số tài khoản giả."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::111122223333:role/LabPipeline"},
 "Action":"sts:AssumeRole"}`),
    p("Effect allows the named principal to perform the action. The principal identifies one role in Tools. The action permits requesting a session, and the role’s separate permissions govern calls made with that session. A rename on either side can break the relationship.",
      "Effect cho phép chủ thể đã nêu thực hiện hành động. Principal xác định một vai trò trong Tools. Action cho xin phiên, còn quyền riêng của vai trò kiểm soát lời gọi trong phiên. Đổi tên ở một phía có thể làm hỏng quan hệ này."),
    p("In a CloudFormation action, the outer roleArn identifies the action role that calls CloudFormation. Inside Configuration, RoleArn identifies the execution role that CloudFormation uses to manage resources. The action role needs the relevant stack operations and permission to pass that specific execution role. The execution role must trust CloudFormation.",
      "Trong hành động CloudFormation, roleArn bên ngoài xác định vai trò hành động gọi CloudFormation. Bên trong Configuration, RoleArn xác định vai trò thực thi mà CloudFormation dùng để quản lý tài nguyên. Vai trò hành động cần quyền thao tác stack tương ứng và quyền chuyển đúng vai trò thực thi. Vai trò thực thi phải tin cậy CloudFormation."),
    mau("json", `{"Effect":"Allow","Action":"iam:PassRole",
 "Resource":"arn:aws:iam::444455556666:role/LabExecution",
 "Condition":{"StringEquals":{"iam:PassedToService":"cloudformation.amazonaws.com"}}}`),
    p("This permission statement allows passing one role in the target account. The condition limits the receiving service. Review what the execution role can create or modify, since the ability to pass a powerful role can indirectly expose powerful operations. Keep stack permissions scoped to the application.",
      "Luật quyền này cho chuyển một vai trò trong tài khoản đích. Điều kiện giới hạn dịch vụ nhận. Bạn rà vai trò thực thi được tạo hay sửa gì vì quyền chuyển vai trò mạnh có thể gián tiếp mở thao tác mạnh. Đội giới hạn quyền stack theo ứng dụng."),
    h("Three policies for one download", "Ba chính sách cho một lượt tải"),
    p("Before deploying, estimate build, storage, encryption and application charges. For temporary environments, plan to remove stacks and retained resources, empty unused artifact versions and retire keys only after checking dependencies. The following examples are for local review.",
      "Trước khi triển khai, đội ước tính phí dựng, lưu trữ, mã hoá và ứng dụng. Với môi trường tạm, đội lên lịch dọn stack và tài nguyên giữ lại, xoá phiên bản gói thừa và chỉ ngừng dùng khoá sau khi kiểm phụ thuộc. Ví dụ sau dùng để rà cục bộ."),
    p("Use a customer managed AWS KMS key in the artifact store’s region. The AWS managed S3 key has a policy you cannot edit for this sharing arrangement. Reference the customer key by full ARN so another account can identify it unambiguously. Preserve an administrative path for key maintenance.",
      "Đội dùng khoá AWS KMS do khách hàng quản lý trong vùng của kho tạo tác. Chính sách khoá S3 do AWS quản lý không cho bạn sửa để chia sẻ kiểu này. Bạn tham chiếu khoá bằng ARN đầy đủ để tài khoản khác nhận diện chính xác. Đội giữ đường quản trị để bảo trì khoá."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::444455556666:role/LabAction"},
 "Action":["kms:Decrypt","kms:DescribeKey"],"Resource":"*"}`),
    p("This fragment belongs in the key policy in Tools. It names the production action role and permits decryption and inspection. The wildcard in a key policy refers to the key carrying that policy. For a writer, evaluate additional operations such as generating a data key. Keep the pipeline and build roles authorized for their own work.",
      "Đoạn này thuộc chính sách khoá ở Tools. Nó nêu vai trò hành động production và cho giải mã, xem thông tin. Dấu sao trong chính sách khoá chỉ khoá mang chính sách đó. Với bên ghi, đội xét thêm thao tác như tạo khoá dữ liệu. Vai trò đường ống và bước dựng vẫn cần quyền cho việc riêng."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::444455556666:role/LabAction"},
 "Action":["s3:GetObject","s3:GetObjectVersion"],
 "Resource":"arn:aws:s3:::labflow-example-artifacts/booking/*"}`),
    p("The bucket policy in Tools must also allow the target to fetch the relevant objects. Scope GetObject and any required GetObjectVersion to the artifact prefix. Bucket operations such as GetBucketVersioning use the bucket ARN itself. If an action writes output, restrict PutObject to its output path and check object ownership settings.",
      "Chính sách bucket ở Tools cũng phải cho đích lấy đúng đối tượng. Bạn giới hạn GetObject và GetObjectVersion khi cần theo tiền tố gói. Thao tác cấp bucket như GetBucketVersioning dùng ARN của chính bucket. Nếu hành động ghi đầu ra, đội giới hạn PutObject theo đường dẫn đầu ra và kiểm thiết lập sở hữu."),
    loi("The team grants S3 access and assumes the download is fixed. The target role still needs its own IAM permissions for the objects and the KMS key. A missing grant on either side can leave the pipeline with an encrypted package it cannot open.",
      "Đội cấp quyền S3 rồi tưởng đã sửa xong lỗi tải. Vai trò đích vẫn cần quyền IAM riêng với đối tượng và khoá KMS. Thiếu quyền ở một phía có thể khiến đường ống có gói mã hoá mà không mở được."),
    p("Consider a release where the build and the deployment are in different regions. Check the artifact store configured for each action’s region and the key used for that copy. A policy that names only the original bucket can work in dev and fail when staging reads a different object. Compare the actual resource in the error with the intended store before editing any grants.",
      "Xét bản phát hành có bước dựng và triển khai ở hai vùng khác nhau. Bạn kiểm kho tạo tác cấu hình cho vùng của từng hành động và khoá dùng cho bản sao đó. Chính sách chỉ nêu bucket gốc có thể chạy ở dev rồi lỗi khi staging đọc đối tượng khác. Bạn so tài nguyên thực tế trong lỗi với kho dự kiến trước khi sửa quyền."),
    p("The same principle applies to the package path. If the pipeline generates a new object name on every run, granting access to yesterday’s exact object will pass a replay and fail tomorrow. Choose a narrow prefix that covers the intended releases and test it with two distinct executions.",
      "Đường dẫn gói cũng vậy. Nếu đường ống sinh tên đối tượng mới mỗi lần chạy, cấp quyền đúng đối tượng hôm qua có thể chạy lại thành công rồi hỏng ngày mai. Đội chọn tiền tố hẹp bao phủ các bản dự kiến và thử với hai lượt chạy khác nhau."),
    h("Approval and diagnosis", "Duyệt và chẩn đoán"),
    p("Create a change set, a preview of proposed stack changes. Send an approval notification through SNS with the execution reference and test evidence. Give the release group permission to submit the approval result. The reviewer checks replacements and deletions before the pipeline executes that same change set. A rejected or expired approval stops the release.",
      "Đội tạo change set, bản xem trước thay đổi stack. Thông báo duyệt qua SNS kèm mã lượt chạy và bằng chứng kiểm thử. Nhóm phát hành được quyền gửi kết quả duyệt. Người duyệt xem tài nguyên bị thay thế hay xoá trước khi đường ống thực thi đúng change set đó. Lượt duyệt bị từ chối hoặc hết hạn sẽ dừng phát hành."),
    p("Start with execution details and the first failed action. For AssumeRole, inspect trust and source permissions. For a download, check the object path, encryption key and permissions. For a stack failure, inspect the execution role, region restrictions and stack events before deciding whether recovery succeeded.",
      "Bạn bắt đầu từ chi tiết lượt chạy và hành động lỗi đầu tiên. Với AssumeRole, bạn xem tin cậy và quyền nguồn. Với tải gói, bạn kiểm đường dẫn, khoá và quyền. Khi stack lỗi, bạn xem vai trò thực thi, giới hạn vùng và sự kiện stack trước khi kết luận đã phục hồi."),
    p("When a reviewer sees a database replacement in a change set, pause the release and ask how the team will preserve data. A stack rollback may restore infrastructure settings while leaving an application migration or an external side effect in place.",
      "Khi người duyệt thấy change set thay cơ sở dữ liệu, đội dừng phát hành và hỏi cách bảo toàn dữ liệu. Hoàn tác stack có thể phục hồi thiết lập hạ tầng trong khi thay đổi dữ liệu ứng dụng hoặc tác động bên ngoài vẫn còn."),
    p("An IAM statement on LabAction can use the same object actions and resource without a Principal field. Add a separate statement for kms:Decrypt on the exact key ARN. To let a reviewer trace the match, record the object path and key ARN from the failed execution beside the policy fragments.",
      "Luật IAM trên LabAction có thể dùng cùng hành động và tài nguyên đối tượng, bỏ trường Principal. Đội thêm luật riêng cho kms:Decrypt trên ARN chính xác của khoá. Để người duyệt lần theo chỗ khớp, bạn ghi đường dẫn đối tượng và ARN khoá từ lượt chạy hỏng cạnh các đoạn chính sách."),
  ],
  may: true, phut: 30,
  viec: [
    ["Draw the roles for four accounts. Draft the missing S3 and IAM statements for read-only access and add a denial for insecure transport.", "Vẽ vai trò của bốn tài khoản. Soạn luật S3 và IAM còn thiếu cho quyền chỉ đọc và thêm lệnh cấm đường truyền thiếu bảo mật."],
    ["Predict the first failing check in each sample. Run the script, then add a new acceptance testing account to the diagram and list every policy that needs review.", "Dự đoán bước lỗi đầu tiên từng mẫu. Chạy mã rồi thêm tài khoản nghiệm thu vào sơ đồ và liệt kê chính sách cần rà."],
  ],
  giai: [
    chay(`const checks = ["AssumeRole", "S3", "KMS", "PassRole", "approval"];
for (const failed of [["KMS", "PassRole"], ["S3"], ["PassRole"], []]) {
  console.log(checks.find(step => failed.includes(step)) ?? "ready");
}`, `KMS
S3
PassRole
ready`),
    p("The sample uses a simplified sequence. For a reader, grant the exact role access to the object prefix in the bucket policy. Mirror that access in its IAM policy and add decryption on the full key ARN. Deny insecure transport with aws:SecureTransport set to false across the bucket and objects, reviewing service integrations before rollout.",
      "Mẫu dùng trình tự rút gọn. Với bên đọc, đội cấp đúng vai trò quyền vào tiền tố đối tượng trong chính sách bucket. Chính sách IAM của vai trò có quyền tương ứng và quyền giải mã trên ARN khoá đầy đủ. Đội cấm đường truyền thiếu bảo mật khi aws:SecureTransport bằng false cho bucket và đối tượng, sau khi rà tích hợp dịch vụ."),
    p("For a new account, repeat the trust and execution setup, update source permissions and both resource policies, then add the stage. Use CloudTrail in Tools for key activity and configured S3 data events. In production, correlate the failed stack request with the caller, since PassRole is a permission check within another API call.",
      "Với tài khoản mới, đội lặp thiết lập tin cậy và thực thi, cập nhật quyền nguồn và hai chính sách tài nguyên rồi thêm chặng. Bạn dùng CloudTrail ở Tools cho hoạt động khoá và sự kiện dữ liệu S3 đã cấu hình. Ở production, bạn ghép yêu cầu stack lỗi với người gọi vì PassRole là bước kiểm quyền trong lời gọi API khác."),
  ],
  tuKiem: [
    [["Why does staging success tell us little about production permissions?", "Vì sao staging chạy được chưa nói nhiều về quyền production?"],
      ["The production action uses a different role. Its trust and resource grants need separate verification.", "Hành động production dùng vai trò khác. Đội phải xác minh riêng tin cậy và quyền tài nguyên."]],
    [["Which role gets PassRole?", "Vai trò nào nhận PassRole?"],
      ["The action role passes the execution role to CloudFormation. The execution role needs permissions for the resources it manages.", "Vai trò hành động chuyển vai trò thực thi cho CloudFormation. Vai trò thực thi cần quyền với tài nguyên nó quản lý."]],
    [["Can approval protect a different build?", "Duyệt có bảo vệ bản dựng khác được không?"],
      ["The reviewer needs evidence tied to one execution. A replacement package requires a fresh review.", "Người duyệt cần bằng chứng gắn với một lượt chạy. Gói thay thế phải được duyệt lại."]],
    [["Why check an SCP last?", "Vì sao kiểm SCP ở cuối?"],
      ["A role can have all expected grants and still hit an organization restriction. Check the target OU and region against the failed request.", "Vai trò có đủ quyền dự kiến vẫn có thể vướng giới hạn tổ chức. Bạn đối chiếu OU đích và vùng với yêu cầu lỗi."]],
  ],
  phongVan: [
    [["How would you explain the three policies?", "Em giải thích ba chính sách thế nào?"],
      ["“The bucket owner has to let the role read the object. The key owner has to let it decrypt. I also check that the role itself has both permissions in its own account.”", "“Chủ bucket phải cho vai trò đọc đối tượng. Chủ khoá phải cho giải mã. Em còn kiểm chính vai trò có đủ hai quyền trong tài khoản của nó.”"]],
    [["What would you do during a release freeze?", "Em làm gì khi đóng băng phát hành?"],
      ["“I’d disable the transition into production and check for executions already inside that stage. I’d record who can reopen it and review pending releases before letting them through.”", "“Em tắt đường chuyển vào production rồi kiểm lượt chạy đã vào chặng đó. Em ghi ai được mở lại và rà các bản đang chờ trước khi cho qua.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-5-chi-phi-tag", "Track the cost of each account and shared resource.", "Theo dõi chi phí từng tài khoản và tài nguyên chung."),
  lien: [
    link("cloud-architecture", "cloudarch-2-1-vi-sao-nhieu-tk", "Cloud Architecture · Account boundaries", "Cloud Architecture · Ranh giới tài khoản"),
    link("aws-devops-pro", "adp-7-5-kms-van-hanh", "KMS · Cross-account access", "KMS · Truy cập chéo tài khoản"),
  ],
});
