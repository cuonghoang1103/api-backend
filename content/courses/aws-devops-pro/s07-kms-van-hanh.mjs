import { bai, p, h, loi, soDo, mau, chay, link } from './_chung.mjs';

export default bai({
  lead: ["On Friday the LabFlow team starts encrypting release bundles with a key it manages. Five minutes later the staging deployment fails. The role can read S3 and its IAM policy even allows decryption. Why does the same bundle work in the tools account? You’ll trace the request through both accounts, separate three kinds of permission and decide what to rotate after a credential leak.", "Chiều thứ sáu, đội LabFlow bắt đầu mã hoá gói phát hành bằng khoá tự quản. Năm phút sau, triển khai staging thất bại. Role đọc được S3 và chính sách IAM còn cho phép giải mã. Vì sao cùng gói ấy lại dùng được trong tài khoản công cụ? Bạn sẽ lần theo yêu cầu qua hai tài khoản, phân biệt ba loại quyền và quyết định cần xoay gì khi lộ thông tin đăng nhập."],
  noiDung: [
    h("A safe and an envelope",
      "Két sắt và phong bì"),
    p("AWS Secrets Manager stores values such as a database password. AWS Key Management Service (KMS) helps protect the stored data. Imagine putting a document in a locked box and wrapping the box key in a second protective layer. The service stores the wrapped key beside the encrypted document.",
      "AWS Secrets Manager lưu giá trị như mật khẩu cơ sở dữ liệu. AWS Key Management Service (KMS) giúp bảo vệ dữ liệu đã lưu. Bạn hình dung đặt tài liệu trong hộp khoá kín rồi bọc chìa hộp bằng lớp bảo vệ thứ hai. Dịch vụ lưu chìa đã bọc cạnh tài liệu mã hoá."),
    p("This is envelope encryption. The data key encrypts the content and a KMS key protects the data key. A reader needs permission to retrieve the encrypted content and use the appropriate key. The same distinction explains why an S3 request can fail even after the team has fixed the bucket permissions.",
      "Đây là mã hoá phong bì (envelope encryption). Khoá dữ liệu mã hoá nội dung, khoá KMS bảo vệ khoá dữ liệu. Bên đọc cần quyền lấy nội dung đã mã hoá và dùng khoá phù hợp. Sự phân biệt ấy giải thích vì sao yêu cầu S3 vẫn có thể hỏng sau khi đội sửa quyền bucket."),
    p("Before creating a key, check the price for key storage, requests and any additional charges associated with rotation. Include secret storage and API usage in the estimate. For a temporary environment, remove test secrets and artifacts after checking dependencies. Treat key deletion as a separate reviewed decision because other data may still depend on that key.",
      "Trước khi tạo khoá, đội kiểm giá lưu khoá, yêu cầu và khoản có thể phát sinh khi xoay. Đội tính thêm lưu bí mật và dùng API. Với môi trường tạm, đội dọn bí mật và tạo tác thử sau khi kiểm phụ thuộc. Xoá khoá cần quyết định riêng có duyệt vì dữ liệu khác có thể còn phụ thuộc khoá ấy."),
    h("Who can open the safe?",
      "Ai mở được két?"),
    p("A key policy is attached to the KMS key. An IAM identity policy is attached to a user or role. Think of the first as the guest list on the safe and the second as a staff badge. Within one account, a key policy can allow a role directly or enable the account to delegate permissions through IAM. An applicable explicit denial still wins.",
      "Chính sách khoá (key policy) gắn vào khoá KMS. Chính sách danh tính IAM gắn vào người dùng hoặc role. Bạn hình dung chính sách đầu là danh sách khách dán trên két, chính sách sau là thẻ nhân viên. Trong cùng tài khoản, chính sách khoá có thể cho phép role trực tiếp hoặc cho tài khoản uỷ quyền qua IAM. Lệnh từ chối tường minh có hiệu lực vẫn thắng."),
    loi("The team removes the account delegation statement because it assumes an administrator’s IAM permissions will always provide a way back. An administrator who lacks another applicable grant can lose access. Preserve a tested administration path and review the proposed policy before applying it.",
      "Đội xoá phần uỷ quyền cho tài khoản vì nghĩ quyền IAM của quản trị viên luôn mở được đường quay lại. Quản trị viên thiếu quyền phù hợp khác có thể mất truy cập. Đội giữ đường quản trị đã thử và duyệt chính sách dự kiến trước khi áp dụng."),
    p("Separate key administration from everyday decryption. A policy administrator may be able to change who can decrypt, so record and review policy changes. A KMS grant is another way to delegate specific operations, often for an integrated service. It can be revoked or retired. Restrict who can create grants and check for unused grants when retiring a workload.",
      "Đội tách quản trị khoá khỏi việc giải mã hằng ngày. Người quản trị chính sách có thể đổi người được giải mã nên đội ghi và rà thay đổi chính sách. Quyền cấp KMS (grant) là cách khác để uỷ quyền thao tác cụ thể, thường cho dịch vụ tích hợp. Quyền này có thể bị thu hồi hoặc kết thúc. Đội giới hạn người tạo grant và kiểm grant dư khi ngừng ứng dụng."),
    h("What changes when a key rotates?",
      "Xoay khoá làm đổi điều gì?"),
    p("Imagine changing the lock mechanism while keeping the room number. For a supported key, rotation changes the cryptographic material while preserving the key identifier. New encryption uses new material and KMS retains the necessary older material for decryption. A file encrypted last year can still be read if the key remains usable and the reader has access.",
      "Bạn hình dung thay ruột ổ khoá mà giữ số phòng. Với khoá được hỗ trợ, xoay khoá (rotation) đổi vật liệu mật mã và giữ mã nhận diện khoá. Mã hoá mới dùng vật liệu mới, KMS giữ vật liệu cũ cần thiết để giải mã. Tệp mã hoá năm ngoái vẫn đọc được nếu khoá còn dùng được và bên đọc có quyền."),
    p("Check eligibility before choosing automatic or on-demand rotation. A symmetric encryption key with AWS-generated material is the usual example for automatic rotation. For other key origins and types, verify support and consider a planned transition to a replacement key. Keep the old key available until all dependencies have been accounted for.",
      "Bạn kiểm điều kiện trước khi chọn xoay tự động hoặc theo yêu cầu. Khoá mã hoá đối xứng với vật liệu do AWS tạo là ví dụ thường dùng cho xoay tự động. Với nguồn vật liệu và loại khoá khác, đội kiểm hỗ trợ và cân nhắc chuyển có kế hoạch sang khoá thay thế. Đội giữ khoá cũ dùng được tới khi đã rà mọi phụ thuộc."),
    p("Rotation leaves existing S3 objects as they were. A requirement to re-encrypt old data calls for a separate migration with verification. A leaked database password requires a change to the credential itself, coordinated with the database and its clients. Changing the wrapping material won’t invalidate a password someone already knows.",
      "Xoay khoá giữ nguyên các đối tượng S3 hiện có. Yêu cầu mã hoá lại dữ liệu cũ cần đợt di chuyển riêng có xác minh. Mật khẩu cơ sở dữ liệu bị lộ đòi đổi chính thông tin đăng nhập, phối hợp với cơ sở dữ liệu và bên dùng. Đổi vật liệu bọc không vô hiệu mật khẩu người khác đã biết."),
    h("The two-account handshake",
      "Cái bắt tay giữa hai tài khoản"),
    p("LabFlow keeps the artifact bucket and customer managed key in the tools account. The deployment role belongs to staging. For this cross-account path, use a shareable customer managed key and specify its full resource identifier. The default AWS managed S3 key cannot simply be shared with the staging role.",
      "LabFlow giữ bucket tạo tác và khoá do khách hàng quản lý (customer managed key) trong tài khoản công cụ. Role triển khai thuộc staging. Với đường chéo tài khoản này, đội dùng khoá tự quản có thể chia sẻ và nêu mã tài nguyên đầy đủ. Khoá S3 mặc định do AWS quản lý không thể chia sẻ trực tiếp cho role staging."),
    soDo(" A[Staging role] --> B[Read artifact in S3]\n  B --> C[Request decryption]\n  C --> D[Key in tools account]\n  D --> E[Return artifact]",
      "A[Role staging] --> B[Đọc tạo tác S3]\n  B --> C[Yêu cầu giải mã]\n  C --> D[Khoá tài khoản công cụ]\n  D --> E[Trả tạo tác]"),
    p("The following statement belongs inside the key policy in the tools account. It is for reading only, untested on AWS. The placeholder stands for the complete role ARN, the resource identifier of the staging role. Keep the administration and recovery statements in the full policy.",
      "Câu lệnh sau nằm trong chính sách khoá ở tài khoản công cụ. Ví dụ để đọc hiểu, chưa chạy trên AWS. Chỗ giữ đại diện cho ARN đầy đủ, tức mã tài nguyên của role staging. Đội giữ các câu lệnh quản trị và khôi phục trong chính sách đầy đủ."),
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
    p("The bucket policy must also allow this role to read the required object prefix. In staging, the role’s IAM policy needs s3:GetObject for those objects and kms:Decrypt for the exact key ARN. A reader of a known object needn’t have permission to delete it or administer the key.",
      "Chính sách bucket cũng cần cho role này đọc tiền tố đối tượng cần thiết. Tại staging, chính sách IAM của role cần s3:GetObject cho các đối tượng ấy và kms:Decrypt cho đúng ARN khoá. Bên đọc đối tượng đã biết không cần quyền xoá đối tượng hay quản trị khoá."),
    h("Find the missing permission",
      "Tìm quyền còn thiếu"),
    p("Start with the failed operation in CloudTrail. Check the identity, the object’s actual key and the key state. Then inspect the key policy, the role policy and any applicable organizational restrictions or permissions boundary. Finally compare the bucket policy and service condition with the actual request. In Friday’s case the key policy omitted the staging role.",
      "Bạn bắt đầu từ thao tác hỏng trong CloudTrail. Bạn kiểm danh tính, khoá thực tế của đối tượng và trạng thái khoá. Sau đó xem chính sách khoá, chính sách role và giới hạn tổ chức hay biên quyền áp dụng. Cuối cùng so chính sách bucket và điều kiện dịch vụ với yêu cầu thật. Trong ca thứ sáu, chính sách khoá thiếu role staging."),
    p("After the correction, test with the deployment role rather than an administrator. Read one approved test artifact, then verify that a different prefix remains inaccessible. A successful read for the administrator would say very little about the staging role. Keep the request identifiers and the reviewed policy change with the release record.",
      "Sau khi sửa, đội thử bằng role triển khai thay vì quản trị viên. Bạn đọc một tạo tác thử đã duyệt rồi xác minh vẫn không vào được tiền tố khác. Quản trị viên đọc thành công cho rất ít thông tin về role staging. Đội giữ mã yêu cầu và thay đổi chính sách đã duyệt cùng hồ sơ phát hành."),
    p("The same audit trail can alert the team to an unexpected attempt to schedule key deletion. Route such events to the security team through EventBridge. A response plan should name the people who can investigate the request and the people authorized to restore the key.",
      "Cùng nhật ký kiểm toán ấy có thể báo đội khi có yêu cầu đặt lịch xoá khoá bất ngờ. Đội chuyển sự kiện tới đội bảo mật qua EventBridge. Kế hoạch phản ứng cần nêu người có thể điều tra yêu cầu và người được phép khôi phục khoá."),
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
      ["The external role needs permission from the key owner too. Check the exact principal in the key policy.", "Role ngoài còn cần quyền từ chủ khoá. Bạn kiểm đúng chủ thể trong chính sách khoá."]],
    [["Does rotation rewrite old objects?", "Xoay khoá có ghi lại đối tượng cũ không?"],
      ["Existing objects retain their encrypted data. A migration needs separate work and verification.", "Đối tượng cũ giữ dữ liệu đã mã hoá. Di chuyển cần thao tác và xác minh riêng."]],
    [["Why alert on scheduled deletion?", "Sao báo động khi đặt lịch xoá?"],
      ["A key awaiting deletion becomes unavailable for normal use. Early detection gives the team time to investigate and recover.", "Khoá chờ xoá không dùng bình thường được. Phát hiện sớm cho đội thời gian điều tra và khôi phục."]],
    [["Does a grant expire with the deployment?", "Grant hết hạn cùng lượt triển khai không?"],
      ["A grant can outlive the work that needed it. Review and retire unnecessary grants.", "Grant có thể tồn tại sau khi công việc kết thúc. Đội rà và kết thúc grant không còn cần."]],
  ],
  phongVan: [
    [["How would you debug an encrypted artifact failure?", "Em tìm lỗi tạo tác mã hoá thế nào?"],
      ["“I’d identify the caller and the key used by that object. Then I’d check the bucket policy, key policy and staging role together, including any explicit denials.”", "“Em xác định bên gọi và khoá của đối tượng ấy. Sau đó em kiểm chung chính sách bucket, chính sách khoá và role staging, kể cả lệnh từ chối tường minh.”"]],
    [["What would you rotate after a leak?", "Em xoay gì sau khi lộ bí mật?"],
      ["“I’d replace the exposed credential and verify the old value no longer works. I’d assess key access separately because changing KMS material won’t cancel a database login.”", "“Em thay thông tin đăng nhập đã lộ và xác minh giá trị cũ hết dùng được. Em đánh giá quyền khoá riêng vì đổi vật liệu KMS không huỷ đăng nhập cơ sở dữ liệu.”"]],
  ],
  tiep: link("aws-devops-pro", "adp-8-1-organizations", "Organize accounts and constrain permissions", "Tổ chức tài khoản và giới hạn quyền"),
  lien: [
    link("aws-devops-pro", "adp-8-4-pipeline-cheo-tai-khoan", "Cross-account delivery", "Phát hành chéo tài khoản"),
    link("cloud-aws", "aws-2-1-s3", "Cloud AWS · S3", "Cloud AWS · S3"),
  ],
});
