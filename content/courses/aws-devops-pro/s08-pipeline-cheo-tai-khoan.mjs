import { bai, h, p, loi, soDo, mau, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["The staging tests passed, but production crashes on startup. LabFlow rebuilt the same commit in each account and a dependency changed between builds. The team wants one tested package to travel through all three environments. You’ll trace that package, identify the role behind each API call and diagnose a failed release without granting administrator access.", "Kiểm thử staging đã qua nhưng production lỗi lúc khởi động. LabFlow dựng lại cùng commit ở từng tài khoản và một thư viện đổi giữa hai lượt dựng. Đội muốn đưa một gói đã thử qua cả ba môi trường. Bạn sẽ lần theo gói, xác định vai trò gọi từng API và tìm lỗi phát hành mà không cần cấp quyền quản trị."],
  noiDung: [
    h("One build, three destinations", "Một lần dựng, ba nơi nhận"),
    p("LabFlow puts CodePipeline and CodeBuild in Tools. When the build finishes, it leaves an archive of the application and infrastructure template in an encrypted S3 store. That output is the artifact the next action consumes. Dev, staging and production each have their own deployment roles, but they all receive the same archive.",
      "LabFlow đặt CodePipeline và CodeBuild ở Tools. Dựng xong, CodeBuild để lại gói ứng dụng cùng mẫu hạ tầng trong kho S3 có mã hoá. Đầu ra mà hành động tiếp theo nhận được gọi là tạo tác (artifact). Dev, staging và production mỗi nơi có vai trò triển khai riêng nhưng đều nhận đúng gói ấy."),
    p("There is a practical reason to build in Tools. CodePipeline cannot pass an artifact directly from staging to production when neither account owns the pipeline. LabFlow keeps the original build output in Tools so both actions can consume it independently.",
      "Có một lý do kỹ thuật để dựng ở Tools. CodePipeline không chuyển thẳng tạo tác từ staging sang production khi cả hai đều không sở hữu đường ống. LabFlow giữ đầu ra gốc ở Tools để hai hành động đều lấy được gói đó độc lập."),
    p("The CodePipeline console cannot create or edit a pipeline that uses another account’s resources. The team can prepare the initial pipeline there, then add cross-account actions with the CLI update-pipeline operation or an infrastructure template.",
      "Giao diện CodePipeline không tạo hay sửa được đường ống dùng tài nguyên của tài khoản khác. Đội có thể dựng khung ban đầu trên giao diện rồi thêm hành động chéo tài khoản bằng lệnh update-pipeline của CLI hoặc mẫu hạ tầng."),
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
    p("Suppose a reviewer asks which package passed staging yesterday. The branch name main may now point to another commit, so LabFlow records the execution ID, source revision and package digest, a fingerprint of its bytes. If the bucket has versioning, the object version gives the operator another way to locate that exact package.",
      "Giả sử người duyệt hỏi hôm qua gói nào đã qua staging. Tên nhánh main có thể đã trỏ tới commit khác nên LabFlow ghi mã lượt chạy, phiên bản nguồn và digest, tức dấu vân tay của nội dung gói. Nếu bucket có quản lý phiên bản, mã phiên bản đối tượng cho người trực thêm một cách tìm đúng gói đó."),
    p("Why protect Tools as carefully as production? Someone who changes the build recipe can insert code before the package is signed. The signature will still verify, so LabFlow restricts who can edit the build project and pipeline and requires a separate reviewer for the production release.",
      "Vì sao phải bảo vệ Tools kỹ như production? Người sửa được công thức dựng có thể chèn mã trước khi ký gói. Chữ ký vẫn xác minh thành công, nên LabFlow giới hạn người được sửa dự án dựng và đường ống, đồng thời yêu cầu một người khác duyệt bản phát hành production."),
    h("Two roles at the destination", "Hai vai trò ở đích"),
    p("When the pipeline reaches production, its service role in Tools requests a temporary session through sts:AssumeRole. The team grants that permission for the three named action roles, one per destination. Each destination must also trust the caller. Here is the production side of that agreement, using fictional account numbers.",
      "Khi đường ống tới production, vai trò dịch vụ ở Tools xin phiên tạm qua sts:AssumeRole. Đội cấp quyền ấy với ba vai trò hành động, mỗi đích một vai trò. Từng đích còn phải tin cậy người gọi. Đây là phần thoả thuận ở production, dùng số tài khoản giả."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::111122223333:role/LabPipeline"},
 "Action":"sts:AssumeRole"}`),
    p("Effect allows the request, Principal names LabPipeline in Tools, and Action says it may request a session. Why might the same name stop working after a rebuild? IAM stores a unique principal ID when the policy is saved. If the team deletes and recreates LabPipeline, the new role has a different ID, so it must update and save the trust policy again.",
      "Effect cho phép yêu cầu, Principal nêu LabPipeline ở Tools, còn Action cho biết vai trò ấy được xin phiên. Vì sao dựng lại cùng tên vẫn có thể lỗi? Khi lưu chính sách, IAM chuyển ARN của chủ thể thành mã định danh duy nhất. Nếu đội xoá rồi tạo lại LabPipeline, vai trò mới có mã khác nên phải sửa và lưu lại chính sách tin cậy."),
    p("Who actually creates the resources? The outer roleArn tells CodePipeline which action role to assume when calling CloudFormation. Inside Configuration, RoleArn names the execution role that CloudFormation itself uses. The action role needs stack permissions and the right to pass that particular role, while the execution role must trust CloudFormation.",
      "Ai thực sự tạo tài nguyên? Trường roleArn bên ngoài cho CodePipeline biết cần nhận vai trò hành động nào khi gọi CloudFormation. Bên trong Configuration, RoleArn chỉ vai trò thực thi mà CloudFormation dùng. Vai trò hành động cần quyền thao tác stack và quyền chuyển đúng vai trò ấy, còn vai trò thực thi phải tin cậy CloudFormation."),
    mau("json", `{"Effect":"Allow","Action":"iam:PassRole",
 "Resource":"arn:aws:iam::444455556666:role/LabExecution",
 "Condition":{"StringEquals":{"iam:PassedToService":"cloudformation.amazonaws.com"}}}`),
    p("The first line allows iam:PassRole, and Resource limits it to LabExecution in production. The condition makes CloudFormation the only service that can receive it. If LabExecution can alter every database, the caller could still make a dangerous change indirectly, so LabFlow limits that role to the resources the application needs.",
      "Dòng đầu cho phép iam:PassRole, còn Resource giới hạn ở LabExecution trong production. Điều kiện chỉ cho CloudFormation nhận vai trò này. Nếu LabExecution sửa được mọi cơ sở dữ liệu thì người gọi vẫn có thể gián tiếp gây hại, nên LabFlow giới hạn vai trò ấy ở những tài nguyên ứng dụng cần."),
    h("Three policies for one download", "Ba chính sách cho một lượt tải"),
    p("Before deploying, estimate build, storage, encryption and application charges. For temporary environments, plan to remove stacks and retained resources, empty unused artifact versions and retire keys only after checking dependencies. The following examples are for local review.",
      "Trước khi triển khai, đội ước tính phí dựng, lưu trữ, mã hoá và ứng dụng. Với môi trường tạm, đội lên lịch dọn stack và tài nguyên giữ lại, xoá phiên bản gói thừa và chỉ ngừng dùng khoá sau khi kiểm phụ thuộc. Ví dụ sau dùng để rà cục bộ."),
    p("When the production role downloads the archive, S3 must be able to decrypt it. LabFlow uses a customer managed AWS KMS key in the store’s region because the policy of the AWS managed S3 key cannot be edited for this sharing arrangement. The full key ARN identifies it across accounts, and the team keeps a separate administrative path for maintenance.",
      "Khi vai trò production tải gói, S3 phải giải mã được nội dung. LabFlow dùng khoá AWS KMS do khách hàng quản lý ở vùng đặt kho vì không sửa được chính sách khoá S3 do AWS quản lý để chia sẻ kiểu này. ARN đầy đủ giúp tài khoản khác nhận đúng khoá, còn đội giữ đường quản trị riêng để bảo trì."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::444455556666:role/LabAction"},
 "Action":["kms:Decrypt","kms:DescribeKey"],"Resource":"*"}`),
    p("In the key policy in Tools, Allow applies to LabAction in production. The two actions let it decrypt and inspect the key, and the wildcard refers to the key carrying this policy. That is enough for the read-only example. If the CloudFormation action specifies OutputFileName, it must write an encrypted artifact, so grant kms:GenerateDataKey* and s3:PutObject on the intended output path as well.",
      "Trong chính sách khoá ở Tools, Allow áp cho LabAction ở production. Hai hành động cho phép giải mã và xem thông tin khoá, còn dấu sao chỉ chính khoá mang chính sách ấy. Như vậy đủ cho ví dụ chỉ đọc. Nếu hành động CloudFormation khai OutputFileName thì phải ghi tạo tác mã hoá, nên đội cấp thêm kms:GenerateDataKey* cho khoá và s3:PutObject cho đường dẫn đầu ra."),
    mau("json", `{"Effect":"Allow",
 "Principal":{"AWS":"arn:aws:iam::444455556666:role/LabAction"},
 "Action":["s3:GetObject","s3:GetObjectVersion"],
 "Resource":"arn:aws:s3:::labflow-example-artifacts/booking/*"}`),
    p("The bucket policy names the same role but now allows reading objects and their versions under booking/. A new release can use a different object name inside that prefix. If the action also needs GetBucketVersioning, its statement must name the bucket itself, because that operation reads a bucket setting.",
      "Chính sách bucket nêu cùng vai trò nhưng lần này cho đọc đối tượng và phiên bản bên dưới booking/. Bản phát hành mới có thể dùng tên đối tượng khác trong tiền tố ấy. Nếu hành động còn cần GetBucketVersioning, luật cấp quyền phải nêu chính bucket vì thao tác này đọc thiết lập của bucket."),
    loi("The team grants S3 access and assumes the download is fixed. The target role still needs its own IAM permissions for the objects and the KMS key. A missing grant on either side can leave the pipeline with an encrypted package it cannot open.",
      "Đội cấp quyền S3 rồi tưởng đã sửa xong lỗi tải. Vai trò đích vẫn cần quyền IAM riêng với đối tượng và khoá KMS. Thiếu quyền ở một phía có thể khiến đường ống có gói mã hoá mà không mở được."),
    p("Consider a release where the build and the deployment are in different regions. Check the artifact store configured for each action’s region and the key used for that copy. A policy that names only the original bucket can work in dev and fail when staging reads a different object. Compare the actual resource in the error with the intended store before editing any grants.",
      "Xét bản phát hành có bước dựng và triển khai ở hai vùng khác nhau. Bạn kiểm kho tạo tác cấu hình cho vùng của từng hành động và khoá dùng cho bản sao đó. Chính sách chỉ nêu bucket gốc có thể chạy ở dev rồi lỗi khi staging đọc đối tượng khác. Bạn so tài nguyên thực tế trong lỗi với kho dự kiến trước khi sửa quyền."),
    p("The same principle applies to the package path. If the pipeline generates a new object name on every run, granting access to yesterday’s exact object will pass a replay and fail tomorrow. Choose a narrow prefix that covers the intended releases and test it with two distinct executions.",
      "Đường dẫn gói cũng vậy. Nếu đường ống sinh tên đối tượng mới mỗi lần chạy, cấp quyền đúng đối tượng hôm qua có thể chạy lại thành công rồi hỏng ngày mai. Đội chọn tiền tố hẹp bao phủ các bản dự kiến và thử với hai lượt chạy khác nhau."),
    h("Approval and diagnosis", "Duyệt và chẩn đoán"),
    p("Before production, LabFlow asks CloudFormation for a change set, a preview of what the stack update will do. An SNS message takes the reviewer to the execution and its test results. Only the release group can submit the approval result, and the pipeline executes the same change set once approved. Rejection or expiry fails the action. The default wait is seven days and each action can be configured for up to 86,400 minutes, or sixty days.",
      "Trước production, LabFlow yêu cầu CloudFormation tạo change set để xem trước lần cập nhật stack sẽ làm gì. Thông báo SNS dẫn người duyệt tới lượt chạy và kết quả thử. Chỉ nhóm phát hành được gửi kết quả duyệt, rồi đường ống thực thi đúng change set ấy. Từ chối hoặc hết hạn đều khiến hành động thất bại. Thời gian chờ mặc định là bảy ngày, từng hành động có thể đặt tới 86.400 phút, tức sáu mươi ngày."),
    p("Start with the first failed action in execution details. If AssumeRole failed, the pipeline never reached the download, so compare source permission with target trust. If the error names an object or key, look up that exact resource in the three policies. Once CloudFormation accepts the request, the stack events can show whether an execution permission or a regional restriction blocked the update.",
      "Bạn bắt đầu từ hành động lỗi đầu tiên trong chi tiết lượt chạy. Nếu AssumeRole lỗi thì đường ống chưa tới bước tải, nên bạn so quyền nguồn với tin cậy đích. Nếu lỗi nêu đối tượng hay khoá, bạn tìm đúng tài nguyên ấy trong ba chính sách. Khi CloudFormation đã nhận yêu cầu, sự kiện stack giúp xác định quyền thực thi hay giới hạn vùng đã chặn cập nhật."),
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
    p("The first sample reports KMS because the download has to succeed before the team can reach PassRole. The next two cases stop at S3 and PassRole respectively, while the last has no failed check. In the bucket policy, add a denial for aws:SecureTransport equal to false on both the bucket and its objects, and check service integrations before applying it.",
      "Mẫu đầu báo KMS vì phải tải được gói thì đội mới tới bước PassRole. Hai trường hợp tiếp theo dừng ở S3 và PassRole, còn trường hợp cuối không có bước lỗi. Trong chính sách bucket, bạn thêm lệnh cấm khi aws:SecureTransport bằng false cho cả bucket lẫn đối tượng, rồi kiểm các tích hợp dịch vụ trước khi áp dụng."),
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
