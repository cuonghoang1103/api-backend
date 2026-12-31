import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Friday the LabFlow team starts encrypting release bundles with a key it manages. Five minutes later the staging deployment fails. The role can read S3 and its IAM policy even allows decryption. Why does the same bundle work in the tools account? You’ll trace the request through both accounts, separate three kinds of permission and decide what to rotate after a credential leak.", "Chiều thứ sáu, đội LabFlow bắt đầu mã hoá gói phát hành bằng khoá tự quản. Năm phút sau, triển khai staging thất bại. Role đọc được S3 và chính sách IAM còn cho phép giải mã. Vì sao cùng gói ấy lại dùng được trong tài khoản công cụ? Bạn sẽ lần theo yêu cầu qua hai tài khoản, phân biệt ba loại quyền và quyết định cần xoay gì khi lộ thông tin đăng nhập."],
  noiDung: [
    h("A safe and an envelope",
      "Két sắt và phong bì"),
    p("AWS Secrets Manager stores values such as a database password. AWS Key Management Service (KMS) helps protect the stored data. Imagine putting a document in a locked box and wrapping the box key in a second protective layer. The service stores the wrapped key beside the encrypted document.",
      "AWS Secrets Manager lưu giá trị như mật khẩu cơ sở dữ liệu. AWS Key Management Service (KMS) giúp bảo vệ dữ liệu đã lưu. Bạn hình dung đặt tài liệu trong hộp khoá kín rồi bọc chìa hộp bằng lớp bảo vệ thứ hai. Dịch vụ lưu chìa đã bọc cạnh tài liệu mã hoá."),
    p("This is envelope encryption. The data key encrypts the content and a KMS key protects the data key. The staging role may be able to read the package from S3 yet still need permission to unwrap its data key. That explains why fixing the bucket policy alone can leave the deployment broken.",
      "Đây là mã hoá phong bì (envelope encryption). Khoá dữ liệu mã hoá nội dung, khoá KMS bảo vệ khoá dữ liệu. Role staging có thể lấy gói từ S3 nhưng vẫn cần quyền dùng đúng khoá KMS để mở lớp bọc. Vì thế chỉ sửa quyền bucket thì lượt triển khai vẫn có thể hỏng."),
    p("Before creating a customer managed key, budget for storage and requests. At the prices checked on 31 December 2026, a key costs USD 1 per month. The first and second rotations each add USD 1 per month, and later rotations add nothing further. Include secret storage and API usage too. After a trial, remove the test artifacts and secrets, then check which other files still depend on the key before considering deletion.",
      "Trước khi tạo khoá tự quản, đội tính tiền lưu khoá và yêu cầu. Theo giá kiểm ngày 31/12/2026, mỗi khoá giá 1 USD một tháng. Lần xoay thứ nhất và thứ hai mỗi lần cộng thêm 1 USD một tháng, từ lần thứ ba không cộng nữa. Đội tính cả phí lưu bí mật và dùng API. Khi thử xong, bạn dọn tạo tác và bí mật thử rồi xem còn tệp nào phụ thuộc khoá trước khi cân nhắc xoá."),
    h("Who can open the safe?",
      "Ai mở được két?"),
    p("A key policy is attached to the KMS key. An IAM identity policy is attached to a user or role. Think of the first as the guest list on the safe and the second as a staff badge. Within one account, a key policy can allow a role directly or enable the account to delegate permissions through IAM. An applicable explicit denial still wins.",
      "Chính sách khoá (key policy) gắn vào khoá KMS. Chính sách danh tính IAM gắn vào người dùng hoặc role. Bạn hình dung chính sách đầu là danh sách khách dán trên két, chính sách sau là thẻ nhân viên. Trong cùng tài khoản, chính sách khoá có thể cho phép role trực tiếp hoặc cho tài khoản uỷ quyền qua IAM. Lệnh từ chối tường minh có hiệu lực vẫn thắng."),
    loi("The team removes the account delegation statement because it assumes an administrator’s IAM permissions will always provide a way back. If the policy also omits the administrator, they could lose the ability to edit it. Before applying the change, test which role can still repair the policy if something goes wrong.",
      "Đội xoá phần uỷ quyền cho tài khoản vì nghĩ quyền IAM của quản trị viên luôn mở được đường quay lại. Nếu chính sách khoá cũng không nêu tên quản trị viên, người ấy có thể mất quyền sửa chính sách. Trước khi áp dụng, đội thử xem còn role nào sửa được khoá nếu có lỗi."),
    p("Separate key administration from everyday decryption. A policy administrator may be able to change who can decrypt, so record and review policy changes. A KMS grant is another way to delegate specific operations, often for an integrated service. It can be revoked or retired. Restrict who can create grants and check for unused grants when retiring a workload.",
      "Đội tách quản trị khoá khỏi việc giải mã hằng ngày. Người quản trị chính sách có thể đổi người được giải mã nên đội ghi và rà thay đổi chính sách. Quyền cấp KMS (grant) là cách khác để uỷ quyền thao tác cụ thể, thường cho dịch vụ tích hợp. Quyền này có thể bị thu hồi hoặc kết thúc. Đội giới hạn người tạo grant và kiểm grant dư khi ngừng ứng dụng."),
    h("What changes when a key rotates?",
      "Xoay khoá làm đổi điều gì?"),
    p("Imagine changing the lock mechanism while keeping the room number. For a supported key, rotation changes the cryptographic material while preserving the key identifier. New encryption uses new material and KMS retains the necessary older material for decryption. A file encrypted last year can still be read if the key remains usable and the reader has access.",
      "Bạn hình dung thay ruột ổ khoá mà giữ số phòng. Với khoá được hỗ trợ, xoay khoá (rotation) đổi vật liệu mật mã và giữ mã nhận diện khoá. Mã hoá mới dùng vật liệu mới, KMS giữ vật liệu cũ cần thiết để giải mã. Tệp mã hoá năm ngoái vẫn đọc được nếu khoá còn dùng được và bên đọc có quyền."),
    p("Which keys can LabFlow rotate automatically? Only symmetric keys with material generated by KMS qualify. The interval can be 90 to 2,560 days and defaults to 365. AWS managed keys rotate annually. If the team needs to rotate a symmetric key on demand, it can do so even with imported material, up to 25 times per key.",
      "LabFlow có thể xoay tự động khoá nào? Chỉ khoá đối xứng có vật liệu do KMS sinh mới dùng được. Chu kỳ từ 90 đến 2.560 ngày, mặc định 365 ngày. Khoá do AWS quản lý tự xoay hằng năm. Nếu đội cần xoay theo yêu cầu, khoá đối xứng dùng được cả khi tự nhập vật liệu, tối đa 25 lần mỗi khoá."),
    p("For asymmetric keys, HMAC keys and keys in a custom key store, neither rotation method works. Create a replacement and move the alias, the name applications use to find the key. Keep the old key available for data that still depends on it. Moving an alias changes where the application looks next time, while yesterday’s files still need their original key.",
      "Với khoá bất đối xứng, HMAC và khoá trong kho tuỳ chỉnh (custom key store), cả hai cách xoay đều không dùng được. Đội tạo khoá mới rồi chuyển bí danh (alias) mà ứng dụng dùng để tìm khoá. Bạn giữ khoá cũ cho dữ liệu còn phụ thuộc vào nó. Đổi bí danh chỉ đổi nơi ứng dụng tìm khoá lần tới, còn tệp hôm qua vẫn cần khoá ban đầu."),
    p("Rotation leaves existing S3 objects as they were. A requirement to re-encrypt old data calls for a separate migration with verification. A leaked database password requires a change to the credential itself, coordinated with the database and its clients. Changing the wrapping material won’t invalidate a password someone already knows.",
      "Xoay khoá giữ nguyên các đối tượng S3 hiện có. Yêu cầu mã hoá lại dữ liệu cũ cần đợt di chuyển riêng có xác minh. Mật khẩu cơ sở dữ liệu bị lộ đòi đổi chính thông tin đăng nhập, phối hợp với cơ sở dữ liệu và bên dùng. Đổi vật liệu bọc không vô hiệu mật khẩu người khác đã biết."),
    h("The two-account handshake",
      "Cái bắt tay giữa hai tài khoản"),
    p("LabFlow stores the bucket and the customer managed key in the tools account. Staging needs the owner to share that key. An AWS managed key cannot be shared. Since 16 November 2026 the owner can also share a customer managed key through AWS Resource Access Manager (AWS RAM). That adds a second policy named AWS_RAM alongside default.",
      "LabFlow đặt bucket và khoá do khách hàng quản lý (customer managed key) trong tài khoản công cụ. Staging cần chủ khoá chia sẻ khoá ấy. Khoá do AWS quản lý không chia sẻ được. Từ 16/11/2026, chủ khoá còn có thể chia sẻ khoá tự quản qua AWS Resource Access Manager (AWS RAM). Khi ấy khoá có thêm chính sách AWS_RAM bên cạnh default."),
    p("KMS evaluates the two policies together. An allowance in either can satisfy the key side of the request, subject to applicable denials. The staging role still needs its own permissions. If you remove the RAM share, grants already created can remain effective. Revoke them separately if access must end.",
      "KMS xét chung hai chính sách. Một bên cho phép là đủ ở phía khoá nếu không có lệnh từ chối áp dụng. Role staging vẫn cần quyền riêng. Nếu bỏ chia sẻ RAM, grant đã tạo vẫn có thể còn hiệu lực. Khi cần chấm dứt truy cập, bạn phải thu hồi chúng riêng."),
    soDo(" A[Staging role] --> B[Read artifact in S3]\n  B --> C[Request decryption]\n  C --> D[Key in tools account]\n  D --> E[Return artifact]",
      "A[Role staging] --> B[Đọc tạo tác S3]\n  B --> C[Yêu cầu giải mã]\n  C --> D[Khoá tài khoản công cụ]\n  D --> E[Trả tạo tác]"),
    p("The statement below illustrates direct sharing through the default key policy in the tools account. Replace the placeholder with the full ARN of the staging role. Keep administration and recovery statements in the complete policy. The example is for reading only, untested on AWS.",
      "Đoạn dưới minh hoạ chia sẻ trực tiếp qua chính sách default của khoá trong tài khoản công cụ. Bạn thay chỗ giữ bằng ARN đầy đủ của role staging. Đội giữ các câu lệnh quản trị và khôi phục trong chính sách đầy đủ. Ví dụ để đọc hiểu, chưa chạy trên AWS."),
    mau("json", `{
  "Effect": "Allow",
  "Principal": {"AWS": "<STAGING_ROLE_ARN>"},
  "Action": "kms:Decrypt",
  "Resource": "*",
  "Condition": {
    "StringEquals": {"kms:ViaService": "s3.ap-southeast-1.amazonaws.com"}
  }
}`),
    p("Effect allows the named principal to request Decrypt. Resource uses a star in this key policy because the statement applies to the key carrying it. The ViaService condition limits the path to requests through S3 in the example Region. Check the actual service and Region before using a condition like this.",
      "Effect cho phép chủ thể (principal) được nêu yêu cầu Decrypt. Resource dùng dấu sao trong chính sách khoá vì câu lệnh áp dụng cho chính khoá chứa nó. Điều kiện ViaService giới hạn đường gọi qua S3 ở vùng minh hoạ. Bạn kiểm dịch vụ và vùng thật trước khi dùng điều kiện như vậy."),
    p("The bucket policy must let the role read the release prefix. In staging, grant s3:GetObject on those objects and kms:Decrypt on the exact key ARN. That suffices for the reader in this example. In lesson 8.4, a role assumed by CodePipeline may also write artifacts. The AWS example includes S3 write access and kms:DescribeKey, kms:GenerateDataKey*, kms:Encrypt, kms:ReEncrypt* and kms:Decrypt. Don’t copy the read-only policy into that job.",
      "Chính sách bucket cần cho role đọc tiền tố chứa bản phát hành. Tại staging, đội cấp s3:GetObject trên các đối tượng ấy và kms:Decrypt trên đúng ARN khoá. Như vậy đủ cho bên chỉ đọc trong ví dụ này. Ở bài 8.4, role mà CodePipeline nhận còn có thể ghi tạo tác. Mẫu AWS cấp quyền ghi S3 cùng kms:DescribeKey, kms:GenerateDataKey*, kms:Encrypt, kms:ReEncrypt* và kms:Decrypt. Bạn đừng chép chính sách chỉ đọc sang công việc ấy."),
    h("Find the missing permission",
      "Tìm quyền còn thiếu"),
    p("Start with the failed operation in CloudTrail. Which role called it, which key protected the object and was the key usable? Check default and, if shared through RAM, AWS_RAM. Then compare the role policy, any boundary and organizational restrictions with the request. Finally inspect the bucket policy and service condition. On Friday, neither key policy authorized staging.",
      "Bạn bắt đầu từ thao tác hỏng trong CloudTrail. Role nào gọi, khoá nào bảo vệ đối tượng và khoá còn dùng được không? Bạn kiểm default và cả AWS_RAM nếu chia sẻ qua RAM. Sau đó so chính sách role, biên quyền và giới hạn tổ chức với yêu cầu. Cuối cùng bạn xem chính sách bucket và điều kiện dịch vụ. Trong ca thứ sáu, phía khoá chưa có chính sách nào cho staging dùng."),
    p("After the correction, test with the deployment role rather than an administrator. Read one approved test artifact, then verify that a different prefix remains inaccessible. A successful read for the administrator would say very little about the staging role. Keep the request identifiers and the reviewed policy change with the release record.",
      "Sau khi sửa, đội thử bằng role triển khai thay vì quản trị viên. Bạn đọc một tạo tác thử đã duyệt rồi xác minh vẫn không vào được tiền tố khác. Quản trị viên đọc thành công cho rất ít thông tin về role staging. Đội giữ mã yêu cầu và thay đổi chính sách đã duyệt cùng hồ sơ phát hành."),
    p("Route the CloudTrail event ScheduleKeyDeletion through EventBridge to the security team. The waiting period is 7 to 30 days, with 30 as the default. During that time the key cannot encrypt or decrypt, but an authorized operator can cancel deletion and re-enable the key. After the deadline the loss is permanent. If the team is unsure which files still need it, disable the key instead of scheduling deletion.",
      "Đội chuyển sự kiện CloudTrail ScheduleKeyDeletion qua EventBridge tới đội bảo mật. Thời gian chờ xoá từ 7 đến 30 ngày, mặc định 30. Trong thời gian ấy khoá không mã hoá hay giải mã được, nhưng người có quyền có thể huỷ lịch rồi bật lại khoá. Qua hạn thì mất hẳn. Nếu chưa chắc tệp nào còn cần khoá, đội nên vô hiệu hoá khoá thay vì đặt lịch xoá."),
  ],
  may: true,
  phut: 30,
  viec: [
    ["Sketch all three policies for a read-only staging role. Run the local Node model and identify the missing permission in each case.", "Phác ba chính sách cho role staging chỉ đọc. Chạy mô hình Node tại máy rồi tìm quyền thiếu ở từng trường hợp."],
    ["Add a case where a key is pending deletion. Explain how to protect the release history and what to change if a database password was exposed.", "Thêm trường hợp khoá đang chờ xoá. Giải thích cách bảo vệ lịch sử phát hành và cần đổi gì nếu mật khẩu cơ sở dữ liệu bị lộ."],
  ],
  giai: [
    chay(`const required = ["bucket read", "key decrypt", "IAM read", "IAM decrypt"];
for (const missing of [...required, null]) {
  const allowed = required.filter(permission => permission !== missing);
  const denied = required.find(permission => !allowed.includes(permission));
  console.log(denied ? "denied: " + denied : "read allowed");
}`, `denied: bucket read
denied: key decrypt
denied: IAM read
denied: IAM decrypt
read allowed`),
    p("To model the extra case, add a key state check before testing permissions. If the state is pending deletion, report that the key is unavailable even when all four permissions are present. This model assumes a known object and no alternative grants. Each negative case removes one required permission. For a key pending deletion, investigate the scheduling request and use the authorized recovery process to cancel deletion and restore usability. Rotate the exposed password separately and verify clients can reconnect.",
      "Để mô phỏng trường hợp thêm, bạn kiểm trạng thái khoá trước khi xét quyền. Nếu khoá đang chờ xoá, báo khoá không dùng được dù đủ bốn quyền. Mô hình giả định đã biết đối tượng và không có quyền thay thế. Mỗi trường hợp thất bại bỏ một quyền cần thiết. Với khoá chờ xoá, đội điều tra yêu cầu đặt lịch rồi dùng quy trình khôi phục được phép để huỷ xoá và khôi phục khả năng sử dụng. Đội đổi riêng mật khẩu bị lộ rồi kiểm bên dùng kết nối lại được."),
  ],
  tuKiem: [
    [["Can a broad IAM allowance fix a missing key policy?", "Quyền IAM rộng sửa được chính sách khoá thiếu không?"],
      ["The external role also needs authorization from the key owner. Check default and, for a RAM share, AWS_RAM before concluding that the role is missing.", "Role ngoài còn cần quyền từ chủ khoá. Bạn kiểm default và cả AWS_RAM nếu chia sẻ qua RAM rồi mới kết luận thiếu quyền."]],
    [["Does rotation rewrite old objects?", "Xoay khoá có ghi lại đối tượng cũ không?"],
      ["Existing objects retain their encrypted data. A migration needs separate work and verification.", "Đối tượng cũ giữ dữ liệu đã mã hoá. Di chuyển cần thao tác và xác minh riêng."]],
    [["Why alert on scheduled deletion?", "Sao báo động khi đặt lịch xoá?"],
      ["A key awaiting deletion becomes unavailable for normal use. Early detection gives the team time to investigate and recover.", "Khoá chờ xoá không dùng bình thường được. Phát hiện sớm cho đội thời gian điều tra và khôi phục."]],
    [["Does a grant expire with the deployment?", "Grant hết hạn cùng lượt triển khai không?"],
      ["A grant can outlive the work that needed it. Review and retire unnecessary grants.", "Grant có thể tồn tại sau khi công việc kết thúc. Đội rà và kết thúc grant không còn cần."]],
  ],
  phongVan: [
    [["How would you debug an encrypted artifact failure?", "Em tìm lỗi tạo tác mã hoá thế nào?"],
      ["“I’d identify the caller and the key used by that object. I’d check default and AWS_RAM if present, then compare the bucket policy and staging role for any explicit denials.”", "“Em xác định bên gọi và khoá của đối tượng ấy. Em kiểm default và AWS_RAM nếu có, rồi đối chiếu chính sách bucket và role staging để tìm lệnh từ chối tường minh.”"]],
    [["What would you rotate after a leak?", "Em xoay gì sau khi lộ bí mật?"],
      ["“I’d replace the exposed credential and verify the old value no longer works. I’d assess key access separately because changing KMS material won’t cancel a database login.”", "“Em thay thông tin đăng nhập đã lộ và xác minh giá trị cũ hết dùng được. Em đánh giá quyền khoá riêng vì đổi vật liệu KMS không huỷ đăng nhập cơ sở dữ liệu.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-1-organizations", "Organize accounts and constrain permissions", "Tổ chức tài khoản và giới hạn quyền"),
  lien: [
    link("aws-devops-pro", "adp-8-4-pipeline-cheo-tai-khoan", "Cross-account delivery", "Phát hành chéo tài khoản"),
    link("cloud-aws", "aws-2-1-s3", "Cloud AWS · S3", "Cloud AWS · S3"),
  ],
});
