import { bai, p, h, loi, link, soDo, mau } from './_chung.mjs';

export default bai({
  lead: ["LabFlow’s production role can read an encrypted file in S3, yet the download fails when the service tries to decrypt it. The key belongs to another account. You’ll decide where the keys should live, trace the two permission checks and write a response plan for an unexpected deletion notice.", "Vai trò sản xuất của LabFlow có quyền đọc tệp mã hoá trong S3 nhưng tải thất bại khi dịch vụ cần giải mã. Khoá thuộc tài khoản khác. Bạn sẽ quyết định nên đặt khoá ở đâu, lần theo hai lượt kiểm quyền và viết phương án xử lý khi nhận thông báo đặt lịch xoá bất ngờ."],
  noiDung: [
    h("A key for each warehouse",
      "Mỗi nhà kho một chìa"),
    p("Imagine a company with a development warehouse, a test warehouse and a safe holding customer records. If one master key opens every door, losing it in development puts real customers at risk. In AWS, Key Management Service (KMS) lets the team control how applications use encryption keys. The team can give one application permission to use a key without handing it the key material.",
      "Bạn hình dung công ty có kho phát triển, kho kiểm thử và két hồ sơ khách hàng. Nếu một chìa tổng mở được mọi cửa, làm rơi chìa ở kho phát triển cũng gây nguy hiểm cho khách thật. Trên AWS, Key Management Service (KMS) giúp đội kiểm soát cách ứng dụng dùng khoá mã hoá. Đội có thể cho ứng dụng dùng khoá mà không giao vật liệu khoá cho nó."),
    p("With envelope encryption, a data encryption key (DEK) protects the file. A second key wraps the data key, much like a sealed envelope. The encrypted data key can travel with the file. To read it, the service needs permission to unwrap that key. In the standard KMS design, hardware security modules (HSMs) protect the wrapping key material.",
      "Với mã hoá phong bì (envelope encryption), khoá dữ liệu (DEK) bảo vệ tệp. Khoá thứ hai bọc khoá dữ liệu như phong bì niêm kín. Bản đã mã hoá của khoá dữ liệu có thể đi cùng tệp. Muốn đọc, dịch vụ cần quyền mở lớp bọc ấy. Trong thiết kế KMS thông thường, thiết bị bảo mật phần cứng (HSM) bảo vệ vật liệu của khoá bọc."),
    p("AWS owned keys are controlled by the service. AWS managed keys live in the customer account under service-managed policies. Customer managed keys let the team define access and manage the lifecycle. Use the latter when a supported cross-account workflow requires your own key policy. Check key and request charges before creating keys or enabling large-scale encryption.",
      "Khoá do AWS sở hữu nằm dưới quyền dịch vụ. Khoá do AWS quản lý nằm trong tài khoản khách hàng với chính sách do dịch vụ quản lý. Khoá do khách hàng quản lý cho phép đội định nghĩa quyền và quản lý vòng đời. Đội chọn loại cuối khi luồng chéo tài khoản được hỗ trợ cần chính sách khoá riêng. Trước khi tạo khoá hay bật mã hoá quy mô lớn, bạn kiểm phí khoá và yêu cầu."),
    h("How many keys should LabFlow have?",
      "LabFlow cần bao nhiêu khoá?"),
    p("Start with one boundary per environment. A development role should have no way to decrypt a production backup copied there by mistake. Within production, separate personally identifiable information (PII), payment records, operational logs and long-term backups where their readers or retention rules differ. Logs may also contain personal information, so inspect their contents before assigning wider access.",
      "Trước hết, mỗi môi trường có ranh giới riêng. Vai trò phát triển không được giải mã bản sao sản xuất bị chép nhầm sang đó. Trong sản xuất, đội tách thông tin định danh cá nhân (PII), giao dịch thanh toán, nhật ký vận hành và bản sao lưu dài hạn khi người đọc hay hạn giữ khác nhau. Nhật ký cũng có thể chứa thông tin cá nhân nên cần xem nội dung trước khi mở rộng quyền."),
    p("Suppose six application accounts each have twenty tables, but only three distinct access groups. One key per table gives 6 × 20 = 120 keys. Grouping by access needs gives 6 × 3 = 18. That removes 102 separate policies to maintain. If two tables have different recovery owners or deletion schedules, splitting them may still be worthwhile.",
      "Giả sử sáu tài khoản ứng dụng có hai mươi bảng mỗi nơi nhưng chỉ ba nhóm quyền khác nhau. Mỗi bảng một khoá thì cần 6 × 20 = 120 khoá. Gom theo nhu cầu truy cập thì cần 6 × 3 = 18. Đội bớt phải quản lý 102 chính sách riêng. Nếu hai bảng có người phụ trách khôi phục hay lịch xoá khác nhau, tách riêng vẫn có thể đáng công."),
    p("Distributed ownership keeps application keys near their users and simplifies many integrations. A central security account makes common standards and audits easier but creates cross-account dependencies. LabFlow chooses a hybrid model. Each application owns local keys while the security team manages keys for shared data, archived logs and protected backups in the appropriate accounts.",
      "Quản lý phân tán giữ khoá ứng dụng gần nơi dùng và đơn giản hoá nhiều tích hợp. Tài khoản bảo mật tập trung giúp áp chuẩn và kiểm toán dễ hơn nhưng tạo phụ thuộc chéo tài khoản. LabFlow chọn mô hình lai. Mỗi ứng dụng giữ khoá nội bộ, còn đội bảo mật quản lý khoá cho dữ liệu chung, nhật ký lưu trữ và bản sao được bảo vệ ở tài khoản phù hợp."),
    soDo("A[Production role] --> B[IAM permission]\n  B --> C[S3 request]\n  C --> D[Key policy]\n  D --> E[Service and context]\n  E --> F[Decrypt]",
      "A[Vai trò sản xuất] --> B[Quyền IAM]\n  B --> C[Yêu cầu S3]\n  C --> D[Chính sách khoá]\n  D --> E[Dịch vụ và ngữ cảnh]\n  E --> F[Giải mã]"),
    h("Two doors for one request",
      "Hai cánh cửa cho một yêu cầu"),
    p("Think of an employee visiting the parent company’s safe. The subsidiary issues a badge and the parent company puts the visitor on its list. In the policy-based cross-account design, the caller’s IAM policy must allow the operation on the specific key ARN. The key policy in the owning account must also authorise the caller. A same-account key policy may delegate permission management to IAM.",
      "Bạn hình dung nhân viên công ty con tới két của tập đoàn. Công ty con cấp thẻ, còn tập đoàn đưa khách vào danh sách. Với cách cấp quyền chéo tài khoản bằng chính sách, IAM bên gọi phải cho phép thao tác trên đúng mã ARN của khoá. Chính sách khoá (key policy) ở tài khoản sở hữu cũng phải cho phép bên gọi. Trong cùng tài khoản, chính sách khoá có thể giao việc quản lý quyền cho IAM."),
    p("The first attempt fails because only IAM allows decryption. On the second attempt, both policies allow the role but the application calls KMS directly. A kms:ViaService condition requiring S3 excludes this call. On the third attempt, S3 calls on behalf of the role in the approved region and the conditions match. The team still needs access to the object itself.",
      "Lần đầu thất bại vì chỉ IAM cho giải mã. Lần thứ hai cả hai chính sách đều cho vai trò dùng khoá nhưng ứng dụng gọi thẳng KMS. Điều kiện kms:ViaService yêu cầu đi qua S3 loại lượt gọi này. Lần thứ ba, S3 gọi thay vai trò tại vùng đã duyệt và các điều kiện đều khớp. Đội vẫn cần quyền truy cập chính đối tượng."),
    p("An encryption context is a set of labels bound to the encrypted data. For a matching decryption request, the original context matters. S3 can use an object ARN or, with S3 Bucket Keys, a bucket ARN. A policy written for one form may reject the other. Keep personal data out of context labels because they can appear in audit logs.",
      "Ngữ cảnh mã hoá (encryption context) là bộ nhãn gắn với dữ liệu mã hoá. Khi giải mã, ngữ cảnh phải khớp lúc đầu. S3 có thể dùng ARN đối tượng hoặc ARN kho khi dùng S3 Bucket Keys. Chính sách viết cho dạng này có thể từ chối dạng kia. Đội tránh đưa dữ liệu cá nhân vào nhãn vì chúng có thể xuất hiện trong nhật ký kiểm toán."),
    h("Who can change the rules?",
      "Ai được đổi luật?"),
    p("Separation of duties gives administrators key management tasks and applications data operations. A key administrator who can rewrite the policy may be able to grant themselves decryption later. Require review of policy changes, retain a tested recovery path and alert on changes to access and deletion schedules.",
      "Phân tách nhiệm vụ (separation of duties) giao việc quản lý khoá cho quản trị viên và thao tác dữ liệu cho ứng dụng. Người được sửa chính sách có thể tự thêm quyền giải mã về sau. Đội cần duyệt thay đổi, giữ đường phục hồi đã thử và cảnh báo khi đổi quyền hay đặt lịch xoá."),
    p("Rotation introduces new key material for future operations while retaining the ability to read older data. A KMS grant delegates specific operations and can support service workflows such as encrypted volumes. Review grants alongside policies. For a very busy S3 bucket, investigate Bucket Keys to reduce KMS requests and retest the encryption context restrictions.",
      "Luân chuyển khoá (rotation) đưa vật liệu mới vào dùng cho thao tác sau này mà vẫn đọc được dữ liệu cũ. Giấy uỷ quyền KMS (grant) cho phép thao tác cụ thể và có thể hỗ trợ dịch vụ như ổ đĩa mã hoá. Đội rà grant cùng chính sách. Với kho S3 rất bận, bạn tìm hiểu Bucket Keys để giảm lượt gọi KMS rồi thử lại giới hạn ngữ cảnh."),
    p("Most KMS keys work in one region. LabFlow needs a key and policy in Tokyo for its encrypted recovery copy. For files encrypted by the application, related multi-Region keys can decrypt the same ciphertext in both regions. An existing single-Region key cannot be converted. Most AWS services still treat each regional key separately and may re-encrypt a copy at the destination. Suppose an archive keeps data for five years while the application changes keys every year. A restore in year five could still need the key used in year one. Link each recovery point to its key identifier and check the key state as part of the drill.",
      "Phần lớn khoá KMS chỉ dùng trong một vùng. Bản phục hồi mã hoá của LabFlow cần khoá và chính sách ở Tokyo. Với tệp do ứng dụng tự mã hoá, các khoá đa vùng (multi-Region key) liên quan có thể giải mã cùng bản mã ở hai vùng. Khoá đơn vùng có sẵn không đổi sang đa vùng được. Phần lớn dịch vụ AWS vẫn xử lý từng khoá theo vùng và có thể mã hoá lại bản sao ở đích. Giả sử kho lưu trữ giữ dữ liệu năm năm trong khi ứng dụng đổi khoá mỗi năm. Lần khôi phục năm thứ năm vẫn có thể cần khoá dùng từ năm đầu. Đội gắn từng điểm khôi phục với mã khoá và kiểm trạng thái khoá khi diễn tập."),
    p("A key policy that names every principal with a wildcard deserves special scrutiny. Review exactly which actions it grants, under what conditions and to whom. Keep the policy administrator distinct from the role that reads a customer record.",
      "Chính sách khoá dùng dấu sao cho mọi chủ thể cần được rà kỹ. Bạn kiểm chính xác hành động được cấp, điều kiện và người nhận quyền. Giữ vai trò quản trị chính sách tách khỏi vai trò đọc hồ sơ khách hàng."),
    loi("A team schedules deletion because the application has switched to a new key. An older backup still depends on the original one. A key pending deletion becomes unavailable for ordinary use, and permanent deletion can make the backup unreadable. Inventory dependencies and test restoration before retiring a key.",
      "Đội đặt lịch xoá vì ứng dụng đã chuyển sang khoá mới. Bản sao cũ vẫn phụ thuộc khoá ban đầu. Khoá chờ xoá không dùng được cho thao tác thông thường, còn xoá vĩnh viễn có thể khiến bản sao không đọc được. Bạn cần thống kê phụ thuộc và thử khôi phục trước khi cho khoá nghỉ."),
  ],
  phut: 35,
  viec: [
    ["Draw Development, Production and Security. Assign keys for identity data and logs. Draft a policy fragment separating administration from application use through S3.", "Vẽ Phát triển, Sản xuất và Bảo mật. Phân khoá cho dữ liệu định danh và nhật ký. Viết đoạn chính sách tách quản trị khỏi quyền ứng dụng dùng qua S3."],
    ["Trace a direct call and an S3 call. Write three steps for responding to a production key deletion alert.", "Lần theo lượt gọi trực tiếp và lượt qua S3. Viết ba bước xử lý cảnh báo xoá khoá sản xuất."],
  ],
  giai: [
    p("Use separate development keys and synthetic data. Place the shared production identity key and a separate archive key under Security. This fragment grants limited actions when included in a complete key policy. It omits administrative recovery and the caller’s IAM grant. It cannot prevent another statement or grant from authorising a direct call.",
      "Dùng khoá riêng và dữ liệu giả ở môi trường phát triển. Đặt khoá định danh chung của sản xuất và khoá lưu trữ riêng ở Bảo mật. Đoạn mẫu cấp quyền giới hạn khi nằm trong chính sách khoá đầy đủ. Mẫu chưa có đường phục hồi quản trị và quyền IAM bên gọi. Điều khoản hay grant khác vẫn có thể cho phép gọi trực tiếp."),
    mau("json",
      `{
  "Statement": [
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::111122223333:role/KeyAdmin"
      },
      "Action": ["kms:DescribeKey", "kms:EnableKeyRotation"],
      "Resource": "*"
    },
    {
      "Effect": "Allow",
      "Principal": {
        "AWS": "arn:aws:iam::444455556666:role/Reader"
      },
      "Action": "kms:Decrypt",
      "Resource": "*",
      "Condition": {
        "StringEquals": {
          "kms:ViaService": "s3.ap-southeast-1.amazonaws.com",
          "aws:PrincipalOrgID": "o-1234567890"
        }
      }
    }
  ]
}`),
    p("The direct call lacks the service condition. The S3 request can pass with the matching IAM grant. For an alert, first verify the key, caller and status in the audit trail. Next have the authorised responder cancel an unintended deletion and restore the key to usable status. Finally test a known file and investigate how the schedule was created.",
      "Lượt trực tiếp thiếu điều kiện dịch vụ. Lượt qua S3 có thể qua nếu quyền IAM khớp. Khi có cảnh báo, đầu tiên kiểm khoá, người gọi và trạng thái qua nhật ký. Tiếp đó người ứng cứu đủ quyền huỷ lịch xoá ngoài ý muốn và đưa khoá về trạng thái dùng được. Cuối cùng thử tệp đã biết rồi điều tra ai đặt lịch."),
  ],
  tuKiem: [
    [["Is IAM alone enough across accounts?", "Chỉ IAM có đủ khi dùng chéo tài khoản không?"],
      ["In this design the key owner must also authorise access. Inspect both policies and any applicable restrictions.", "Trong thiết kế này, chủ khoá cũng phải cho phép. Bạn kiểm cả hai chính sách và các giới hạn liên quan."]],
    [["Does rotation rewrite old files?", "Luân chuyển có ghi lại tệp cũ không?"],
      ["Rotation changes the material used for new operations. Older ciphertext can still depend on earlier material retained by the service.", "Luân chuyển đổi vật liệu dùng cho thao tác mới. Dữ liệu cũ vẫn có thể phụ thuộc vật liệu trước đó được dịch vụ giữ lại."]],
    [["Does encryption prevent deletion?", "Mã hoá có ngăn xoá không?"],
      ["It protects confidentiality. Use storage permissions and retention controls to protect the backup against deletion.", "Mã hoá bảo vệ tính bí mật. Đội dùng quyền lưu trữ và kiểm soát thời hạn để bảo vệ bản sao khỏi bị xoá."]],
    [["Why can a visible snapshot fail to restore?", "Sao thấy bản chụp mà vẫn không khôi phục được?"],
      ["Listing it and decrypting it require different permissions. Check the recovery role and key used by the snapshot.", "Liệt kê và giải mã cần quyền khác nhau. Bạn kiểm vai trò khôi phục và khoá của bản chụp."]],
  ],
  phongVan: [
    [["How do you troubleshoot a denied download?", "Bạn xử lý lượt tải bị từ chối thế nào?"],
      ["I’d check the caller’s IAM policy, the key policy and the service conditions, then match the request to the audit record. That tells me which permission needs attention before I change anything.", "Em kiểm IAM bên gọi, chính sách khoá và điều kiện dịch vụ rồi đối chiếu nhật ký. Nhờ vậy em biết cần xem quyền nào trước khi sửa."]],
    [["Why separate production keys?", "Sao tách khoá sản xuất?"],
      ["I want a leaked development role to be useless against production records. I’d test that with an attempted read of a protected fixture and verify that no shared grant opens the path.", "Em muốn vai trò phát triển bị lộ cũng không đọc được hồ sơ thật. Em sẽ thử đọc dữ liệu mẫu được bảo vệ và kiểm không có grant chung mở đường."]],
  ],
  tiep: link("cloud-architecture", "cloudarch-8-5-tuan-thu", "Connect security controls to evidence an auditor can examine.", "Nối kiểm soát bảo mật với bằng chứng kiểm toán viên có thể xem."),
  lien: [
    link("applied-cryptography", "crypto-9-3-envelope", "Applied cryptography · Envelope encryption", "Mật mã ứng dụng · Mã hoá phong bì"),
    link("applied-cryptography", "crypto-9-4-xoay-khoa", "Key rotation", "Luân chuyển khoá"),
  ],
});
