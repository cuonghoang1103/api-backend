import { bai, p, h, soDo, loi, link, mau } from './_chung.mjs';

export default bai({
  lead: ["A team designing a financial service for users in Vietnam proposes Singapore for its network performance and service selection. At the review, compliance asks whether personal records and transactions leave Vietnam and whether a foreign authority could obtain readable data from the provider. You’ll prepare a data flow map, a sample region restriction and a key access test that the legal and security teams can review together.",
    "Đội thiết kế dịch vụ tài chính cho người dùng Việt Nam định chọn Singapore vì đường truyền và dịch vụ phù hợp. Đến buổi duyệt, chuyên viên tuân thủ hỏi dữ liệu cá nhân và giao dịch có rời Việt Nam không, cơ quan nước ngoài có thể yêu cầu hãng giao dữ liệu đọc được không. Bạn sẽ chuẩn bị sơ đồ luồng, mẫu giới hạn vùng và phép thử quyền dùng khoá để pháp chế cùng đội bảo mật xem xét."],
  noiDung: [
    h("Three questions about a safe",
      "Ba câu hỏi về chiếc két sắt"),
    p("Imagine putting valuables in a bank safe. Data residency tells you where the safe is physically located. Data localization describes a requirement to keep specified data or a copy within a territory. Data sovereignty concerns which laws govern the data and who can require access. A provider headquartered abroad may face legal obligations even when the disks are local.",
      "Hãy hình dung tài sản cất trong két sắt ngân hàng. Nơi lưu dữ liệu (data residency) cho biết két đặt ở đâu. Yêu cầu lưu trong nước (data localization) quy định dữ liệu cụ thể hay một bản sao phải ở trong lãnh thổ. Chủ quyền dữ liệu (data sovereignty) liên quan luật nào chi phối và ai có thẩm quyền yêu cầu truy cập. Hãng có trụ sở ở nước ngoài vẫn có thể chịu nghĩa vụ pháp lý dù ổ đĩa nằm trong nước."),
    p("The US CLOUD Act is one reason to ask counsel about the provider’s legal obligations and control over data. Ask which entity signed the contract, who operates the service and which parties can obtain plaintext. A region name alone cannot settle those questions. A useful design review records the legal team’s conclusion alongside the technical evidence.",
      "Đạo luật CLOUD Act của Mỹ là một lý do để hỏi pháp chế về nghĩa vụ và quyền kiểm soát dữ liệu của nhà cung cấp. Bạn cần biết pháp nhân nào ký hợp đồng, ai vận hành dịch vụ và bên nào lấy được bản rõ. Tên vùng không đủ để trả lời. Hồ sơ duyệt kiến trúc nên ghi kết luận của pháp chế cùng bằng chứng kỹ thuật."),
    h("Four paths out of the approved region",
      "Bốn đường dữ liệu đi khỏi vùng đã duyệt"),
    p("A cross-region backup can copy the entire customer table. An error tracker can receive a phone number from an exception message. A CDN can retain a personalized response at a distant edge. A third-party analytics or AI service can receive raw records in an uploaded file. For each path, follow the data from collection through storage, processing, access and deletion.",
      "Bản sao lưu khác vùng có thể chép toàn bộ bảng khách hàng. Công cụ theo dõi lỗi có thể nhận số điện thoại trong thông báo ngoại lệ. CDN có thể giữ phản hồi cá nhân ở điểm biên xa. Dịch vụ phân tích hay AI bên thứ ba có thể nhận hồ sơ gốc trong tệp tải lên. Với từng đường, đội cần lần theo dữ liệu từ lúc thu thập tới lưu, xử lý, truy cập và xoá."),
    soDo("A[LabFlow records] --> B[Backups]\n  A --> C[Logs]\n  A --> D[Edge cache]\n  A --> E[External services]",
      "A[Hồ sơ LabFlow] --> B[Bản sao lưu]\n  A --> C[Nhật ký]\n  A --> D[Đệm biên]\n  A --> E[Dịch vụ ngoài]"),
    p("For Vietnam, start with the Personal Data Protection Law 91/2025/QH15 and Decree 356/2025/NĐ-CP, as amended by Chapter VII of Decree 392/2026/NĐ-CP. Decree 13/2023 expired on 1 January 2026. This guide was reviewed on 31 December 2026 and is no substitute for legal advice. Ask counsel to confirm the rules for your entity, service and data.",
      "Với Việt Nam, đội bắt đầu từ Luật Bảo vệ dữ liệu cá nhân 91/2025/QH15 và Nghị định 356/2025/NĐ-CP, đã được sửa đổi, bổ sung tại Chương VII Nghị định 392/2026/NĐ-CP. Nghị định 13/2023 hết hiệu lực từ 01/01/2026. Phần hướng dẫn này được đối chiếu ngày 31/12/2026 và không thay ý kiến pháp lý. Đội nhờ pháp chế xác nhận quy định áp dụng cho pháp nhân, dịch vụ và loại dữ liệu của mình."),
    p("Take a student record collected in Vietnam and stored in Singapore. Article 17 of Decree 356 covers storage on foreign servers and on cloud services of foreign providers. Under Article 20(2) of Law 91, the transferring party must prepare the impact assessment file and submit it within 60 days of the first transfer unless an exemption applies. The exception for an organization storing its own employees’ data in the cloud does not extend to students merely because they use the same platform.",
      "Ví dụ LabFlow thu hồ sơ học viên tại Việt Nam rồi lưu ở Singapore. Điều 17 Nghị định 356 đề cập cả việc lưu trên máy chủ ở nước ngoài và dùng dịch vụ đám mây của nhà cung cấp ở nước ngoài. Theo khoản 2 Điều 20 Luật 91, bên chuyển phải lập và nộp hồ sơ đánh giá tác động trong 60 ngày kể từ ngày chuyển lần đầu, trừ trường hợp được miễn. Ngoại lệ cho cơ quan, tổ chức lưu dữ liệu người lao động của mình trên cloud không tự áp dụng cho học viên dùng cùng nền tảng."),
    p("For domestic storage, consult Cybersecurity Law 116/2025/QH15 and Articles 19 and 20 of Decree 333/2026/NĐ-CP, which now address the storage rules discussed under Decree 53 in the lecture. Article 19 covers personal information and specified user-generated data for domestic businesses. For foreign businesses, check the listed sectors, conditions and decision by the Minister of Public Security. Revisit the design before Data Security Law 39/2026/QH16 takes effect on 1 July 2027.",
      "Về lưu trong nước, đội tra Luật An ninh mạng 116/2025/QH15 và Điều 19, 20 Nghị định 333/2026/NĐ-CP. Đây là nơi tra phần lưu trữ mà lời giảng dẫn từ Nghị định 53. Điều 19 quy định doanh nghiệp trong nước lưu tại Việt Nam thông tin cá nhân và một số dữ liệu do người dùng dịch vụ tại Việt Nam tạo ra. Với doanh nghiệp nước ngoài, đội cần xét lĩnh vực, điều kiện và quyết định của Bộ trưởng Bộ Công an. Bạn nên rà lại trước khi Luật An ninh dữ liệu 39/2026/QH16 có hiệu lực ngày 01/07/2027."),
    p("For a hypothetical LabFlow contract, assume identifiable student data must stay in an approved domestic environment. Keep core records there and consider sending only approved anonymous aggregates to regional compute. A student ID replaced by a reversible code can still identify someone through a lookup table. Ask the privacy team to assess reidentification risk before approving the export.",
      "Giả sử hợp đồng LabFlow yêu cầu dữ liệu nhận diện học viên ở trong môi trường nội địa đã duyệt. Đội giữ hồ sơ gốc tại đó và chỉ cân nhắc gửi thống kê đã ẩn danh được duyệt tới nơi tính toán khác. Thay mã học viên bằng mã có thể tra ngược vẫn cho phép nhận diện qua bảng đối chiếu. Pháp chế cần đánh giá nguy cơ nhận diện lại trước khi cho xuất."),
    h("What a region policy actually blocks",
      "Chính sách vùng thực sự chặn gì?"),
    p("An AWS service control policy (SCP) can deny covered requests by principals in member accounts. The example in the exercise tests aws:RequestedRegion, which identifies the endpoint region. A request to an approved endpoint can still have effects somewhere else. For example, an approved bucket can be configured to replicate to another destination. Review each service’s data paths separately.",
      "Chính sách kiểm soát dịch vụ AWS (SCP) có thể từ chối yêu cầu thuộc phạm vi của danh tính trong tài khoản thành viên. Mẫu trong bài tập xét aws:RequestedRegion, tức vùng của điểm cuối nhận yêu cầu. Lượt gọi đúng vùng vẫn có thể gây tác động nơi khác. Chẳng hạn kho được duyệt có thể được cấu hình chép sang đích khác. Đội cần rà đường dữ liệu riêng cho từng dịch vụ."),
    p("The organization’s management account and service-linked roles fall outside SCP restrictions. A Deny with NotAction can exempt global services, but each exception deserves review. The policy grants no permissions. Test with a sandbox role before attaching it widely, since a broad denial can also interrupt monitoring and recovery.",
      "Tài khoản quản lý tổ chức và vai trò liên kết dịch vụ nằm ngoài phạm vi SCP. Deny kết hợp NotAction có thể miễn trừ dịch vụ toàn cầu nhưng từng ngoại lệ cần được rà soát. Chính sách không cấp quyền. Đội nên thử với vai trò trong sandbox trước khi áp rộng vì lệnh từ chối lớn có thể làm gián đoạn cả giám sát lẫn khôi phục."),
    h("Who holds the key?",
      "Ai giữ chìa khoá?"),
    p("Protect traffic in transit with TLS and stored data with encryption at rest. Confidential computing can add protection for data being processed in supported environments. For large files, envelope encryption uses a data encryption key (DEK) to encrypt the content. A key encryption key (KEK) protects the DEK. The wrapped DEK travels with the ciphertext, while the master key remains under separate control.",
      "Đội dùng TLS bảo vệ đường truyền và mã hoá dữ liệu lúc lưu. Tính toán bí mật (confidential computing) có thể bảo vệ thêm dữ liệu đang xử lý trong môi trường hỗ trợ. Với tệp lớn, mã hoá phong bì (envelope encryption) dùng khoá dữ liệu (DEK) để mã hoá nội dung. Khoá bọc khoá (KEK) bảo vệ DEK. DEK đã bọc đi cùng bản mã, còn khoá chủ được kiểm soát riêng."),
    p("Suppose one million files each have a wrapped data key. A supported rewrapping process can move protection to another master key by processing the small keys instead of encrypting the entire collection again. Automatic rotation does not necessarily rewrap old data. Keep track of which key versions are still needed for recovery.",
      "Giả sử một triệu tệp đều có khoá dữ liệu đã bọc. Nếu dịch vụ hỗ trợ bọc lại, đội có thể chuyển sang khoá chủ mới bằng cách xử lý các khoá nhỏ thay vì mã hoá lại cả kho. Xoay khoá tự động chưa chắc bọc lại dữ liệu cũ. Bạn cần biết phiên bản khoá nào vẫn cần để khôi phục."),
    p("Before choosing a key service, estimate requests, hardware, network and standby costs. With SSE-S3, the provider manages the keys. A customer managed KMS key gives the team control over access policy and auditing. With bring your own key (BYOK), the customer imports key material. With hold your own key (HYOK), the key stays in an external system. Check the provider’s actual implementation and recovery options.",
      "Trước khi chọn dịch vụ khoá, đội tính phí yêu cầu, phần cứng, mạng và dự phòng. Với SSE-S3, hãng quản lý khoá. Khoá KMS do khách hàng quản lý cho phép đội kiểm soát chính sách truy cập và kiểm toán. BYOK là tự mang vật liệu khoá lên, HYOK là giữ khoá ở hệ thống ngoài. Bạn cần kiểm tra cách thực hiện và khả năng phục hồi của từng hãng."),
    p("An external key store adds a dependency. If it is unavailable, an application may be unable to decrypt the next file. Losing the only usable key can make data unrecoverable. Test backup and recovery for the key separately from the data, and document who can approve emergency access.",
      "Kho khoá bên ngoài tạo thêm một phụ thuộc. Nếu kho hỏng, ứng dụng có thể không giải mã được tệp kế tiếp. Mất chìa duy nhất còn dùng được có thể khiến dữ liệu mất vĩnh viễn. Đội thử sao lưu và khôi phục khoá riêng với dữ liệu, ghi rõ ai duyệt truy cập khẩn cấp."),
    h("Evidence for the review",
      "Bằng chứng cho buổi duyệt"),
    p("Check the bucket location, replication rules and default encryption. Inspect an actual sample object because changing the default may leave earlier objects under different keys. With SSE-KMS, test a role that can read the object but lacks effective decrypt permission. A denied read is the expected result. Verify the reason in the audit record so a missing object does not masquerade as successful enforcement.",
      "Đội kiểm tra vị trí kho, luật sao chép và mã hoá mặc định. Cần xem một đối tượng mẫu vì đổi mặc định có thể để tệp cũ dùng khoá khác. Với SSE-KMS, thử vai trò được đọc đối tượng nhưng thiếu quyền giải mã thực tế. Kết quả mong đợi là bị từ chối. Bạn đối chiếu nhật ký để tránh nhầm tệp không tồn tại với việc chặn thành công."),
    loi("The team assumes encryption at rest makes any download safe. A compromised role with both read and decrypt rights can receive plaintext through normal service operations. Even if the application can decrypt a file, the team still needs to check whether the intended transfer is permitted.",
      "Đội nghĩ đã mã hoá trên đĩa thì tải xuống kiểu nào cũng an toàn. Vai trò bị chiếm có cả quyền đọc lẫn giải mã có thể nhận bản rõ qua thao tác bình thường. Ngay cả khi ứng dụng giải mã được tệp, đội vẫn cần kiểm tra luồng chuyển dự kiến có được phép hay không."),
  ],
  phut: 30,
  viec: [
    ["Classify three LabFlow data groups and identify two places where logs could leak personal details. Trace all four paths and include overseas support access.","Phân loại ba nhóm dữ liệu LabFlow, tìm hai chỗ nhật ký dễ lộ thông tin cá nhân. Lần cả bốn đường và xét cả truy cập từ xa của đội hỗ trợ ở nước ngoài."],
    ["Write an illustrative SCP for two approved regions in a separate, hypothetical AWS workload. For 40,000 error reports with personal data in five percent, calculate how many records need attention. Choose a key model for transactions.","Viết SCP minh hoạ cho hai vùng đã duyệt trong một hệ thống AWS giả định riêng. Trong 40.000 báo cáo lỗi có 5% chứa thông tin cá nhân, tính số bản ghi cần xử lý. Chọn cách giữ khoá cho giao dịch."],
  ],
  giai: [
    p("Flag contact details for personal data review, financial records for heightened review and anonymous attendance totals for verification of anonymity. A login error can contain an email and a payment trace can contain an account identifier. That gives 40,000 × 0.05 = 2,000 affected reports. Remove sensitive fields before export and use synthetic test data.",
      "Đội đánh dấu thông tin liên hệ để rà dữ liệu cá nhân, hồ sơ tài chính để rà kỹ hơn và tổng lượt tham dự để kiểm tra đã ẩn danh chưa. Lỗi đăng nhập có thể chứa email, dấu vết thanh toán có thể chứa mã tài khoản. Có 40.000 × 0,05 = 2.000 báo cáo bị ảnh hưởng. Đội bỏ trường nhạy cảm trước khi xuất và dùng dữ liệu giả khi thử."),
    p("This JSON is for reading only and has not been deployed. Once attached, the SCP denies covered requests outside the two example regions except for the listed services. Global endpoints such as those for Route 53 and CloudFront can use us-east-1, so omitting exceptions could block DNS changes, CDN administration and support requests. Review other services such as AWS Budgets and test on a pilot account first. It does not inspect payloads or stop every transfer. The regions illustrate syntax and carry no approval for Vietnamese personal data.",
      "JSON này chỉ để đọc hiểu, chưa áp dụng. Khi gắn SCP, yêu cầu thuộc phạm vi ngoài hai vùng ví dụ sẽ bị từ chối, trừ các dịch vụ đã liệt kê. Điểm cuối toàn cầu như Route 53 và CloudFront có thể dùng us-east-1 nên thiếu ngoại lệ có thể khiến đội không sửa được DNS, quản trị CDN hay gửi yêu cầu hỗ trợ. Đội rà thêm dịch vụ đang dùng như AWS Budgets rồi thử trên tài khoản thí điểm trước. Nó không xét nội dung và không chặn mọi đường chuyển. Hai vùng chỉ minh hoạ cú pháp, không thể hiện phê duyệt cho dữ liệu cá nhân Việt Nam."),
    mau("json", `{
  "Version": "2012-10-17",
  "Statement": [
    {
      "Effect": "Deny",
      "NotAction": ["cloudfront:*", "iam:*", "organizations:*", "route53:*", "support:*"],
      "Resource": "*",
      "Condition": {
        "StringNotEquals": {
          "aws:RequestedRegion": [
            "ap-southeast-1",
            "ap-northeast-1"
          ]
        }
      }
    }
  ]
}`),
    p("Choose a customer managed KMS key if the contract permits provider custody. Separate read and decrypt rights. For a deletion request, check old backups and prevent restoration from reintroducing deleted records. Destroying a key helps only when every relevant copy depends on that key and retention rules permit destruction.",
      "Nếu hợp đồng cho phép hãng giữ khoá, đội chọn khoá KMS do khách hàng quản lý và tách quyền đọc với giải mã. Khi có yêu cầu xoá, cần rà bản sao cũ và ngăn phục hồi đưa hồ sơ đã xoá trở lại. Huỷ khoá chỉ có tác dụng nếu mọi bản liên quan đều phụ thuộc khoá đó và quy định lưu cho phép huỷ."),
  ],
  tuKiem: [
    [["Can local storage settle sovereignty?","Lưu trong nước đã giải quyết chủ quyền chưa?"],
      ["Storage location answers only where the data sits. Provider obligations and remote access may still involve another jurisdiction.","Nơi lưu chỉ trả lời dữ liệu ở đâu. Nghĩa vụ của hãng và truy cập từ xa vẫn có thể liên quan thẩm quyền nước khác."]],
    [["Does the SCP block every copy?","SCP có chặn mọi bản sao không?"],
      ["It checks the requested endpoint region for covered principals. Replication and service roles require separate review.","Nó xét vùng điểm cuối cho danh tính thuộc phạm vi. Đội phải rà riêng nhân bản và vai trò dịch vụ."]],
    [["Can support staff view data from abroad?","Nhân viên hỗ trợ ở nước ngoài có thể xem dữ liệu không?"],
      ["Ask counsel to assess remote access as a possible transfer. Mask identifiers by default and require approved, temporary access with audit records.","Đội nhờ pháp chế xét truy cập từ xa như khả năng chuyển dữ liệu. Mặc định che thông tin nhận diện, chỉ cấp quyền tạm thời đã duyệt và ghi nhật ký."]],
    [["Why test old objects?","Vì sao thử cả tệp cũ?"],
      ["Default encryption changes usually affect new writes. An older object may still depend on a different key and access policy.","Đổi mã hoá mặc định thường tác động lượt ghi mới. Tệp cũ có thể vẫn dùng khoá và chính sách quyền khác."]],
  ],
  phongVan: [
    [["How would you defend the region choice?","Bạn bảo vệ lựa chọn vùng thế nào?"],
      ["I’d show the approved data map and the actual backup, logging, cache and vendor destinations. I’d ask legal to confirm the current obligations and demonstrate the access tests to security.","Em sẽ trình sơ đồ đã duyệt cùng đích thực tế của bản sao, nhật ký, đệm và dịch vụ ngoài. Em nhờ pháp chế xác nhận nghĩa vụ hiện hành rồi trình phép thử quyền cho đội bảo mật."]],
    [["Would you keep a bank’s keys outside the cloud?","Bạn có giữ khoá ngân hàng ngoài cloud không?"],
      ["I’d first check the custody requirement. If external custody is mandatory, I’d measure the added delay and rehearse a key store outage because a lost connection can stop legitimate reads.","Em sẽ hỏi trước yêu cầu giữ khoá. Nếu bắt buộc giữ ngoài, em đo độ trễ tăng thêm và diễn tập mất kết nối kho khoá vì sự cố ấy có thể chặn cả lượt đọc hợp lệ."]],
  ],
  tiep: link('cloud-architecture', 'cloudarch-6-1-mien-loi', "Find the failure domains behind each dependency.", "Tìm miền lỗi phía sau từng phụ thuộc."),
  lien: [
    link("privacy-data-law", "pdl-3-5-cap-nhat", "Privacy and Data Law · Updates", "Luật dữ liệu và quyền riêng tư · Cập nhật"),
    link("cloud-architecture", "cloudarch-2-2-organizations-scp", "Cloud Architecture · SCP", "Kiến trúc Cloud · SCP"),
    link("applied-cryptography", "crypto-9-4-xoay-khoa", "Applied Cryptography · Key rotation", "Mật mã học ứng dụng · Xoay khoá"),
  ],
});
