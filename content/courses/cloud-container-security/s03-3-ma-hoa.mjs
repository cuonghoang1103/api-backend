import { bai, h, p, loi, soDo, mau, chay, link } from './_chung.mjs';

export const baiHoc = bai({
  lead: ["A LabFlow support engineer can open a private invoice using a role intended for public images. The storage console shows encryption enabled and the browser displays a padlock. The team needs to explain how both observations can be true. You’ll trace the data from disk to browser, identify who can decrypt it and choose controls for each stage.", "Một kỹ sư hỗ trợ LabFlow mở được hoá đơn riêng tư bằng vai trò vốn dành cho ảnh công khai. Bảng quản trị kho báo đã bật mã hoá, trình duyệt cũng hiện ổ khoá. Đội cần giải thích vì sao cả hai quan sát đều đúng. Bạn sẽ lần theo dữ liệu từ đĩa tới trình duyệt, xác định ai giải mã được và chọn lớp kiểm soát cho từng chặng."],
  noiDung: [
    h("Where is the data when you need protection?", "Dữ liệu đang ở đâu lúc cần bảo vệ?"),
    p("Encryption at rest protects stored bytes. Someone who obtains a discarded disk without the necessary decryption material should be unable to read the files from it. Encryption in transit protects bytes moving between endpoints, for example across a shared wireless network. Transport Layer Security, or TLS, provides confidentiality and detects changes to the protected traffic.", "Mã hoá lúc lưu (encryption at rest) bảo vệ dữ liệu đã ghi. Người lấy được đĩa thanh lý mà thiếu thông tin giải mã cần thiết sẽ không đọc được tệp từ đĩa. Mã hoá lúc truyền (encryption in transit) bảo vệ dữ liệu đang đi giữa các đầu kết nối, chẳng hạn qua mạng không dây dùng chung. Transport Layer Security (TLS) giữ kín nội dung và phát hiện thay đổi trong lưu lượng được bảo vệ."),
    p("Both protections have endpoints. The application must eventually read the invoice to display it, and the browser must render the result. A compromised machine or an account with legitimate read permissions can still expose plaintext at that point. Start a review by naming the party you want to protect the data from.", "Cả hai lớp bảo vệ đều có điểm kết thúc. Ứng dụng cuối cùng phải đọc hoá đơn để hiển thị, còn trình duyệt phải dựng kết quả. Máy bị chiếm quyền hoặc tài khoản có quyền đọc hợp lệ vẫn có thể làm lộ bản rõ ở đó. Bạn bắt đầu đợt rà bằng cách xác định cần bảo vệ dữ liệu trước ai."),
    h("Three ways to protect stored objects", "Ba cách bảo vệ đối tượng lưu trữ"),
    p("Server-side encryption with S3-managed keys, or SSE-S3, lets the storage service manage encryption and decryption. For ordinary images, this is a practical starting point. A caller with permission to read the object receives the original contents. R2 also provides encryption at rest, with its own service controls.", "Mã hoá phía máy chủ bằng khoá do S3 quản lý (SSE-S3) giao việc mã hoá và giải mã cho dịch vụ lưu trữ. Với ảnh thông thường, đây là điểm xuất phát thực tế. Bên gọi có quyền đọc đối tượng nhận nội dung ban đầu. R2 cũng cung cấp mã hoá lúc lưu với cơ chế kiểm soát riêng."),
    p("Server-side encryption using AWS Key Management Service, or SSE-KMS, adds a separate key service. With a customer-managed key you can define a key policy, review use through audit records and control the key lifecycle. An AWS-managed key offers a different level of administrative control. Check which key the application actually uses before promising independent approval for decryption.", "Mã hoá phía máy chủ dùng AWS Key Management Service (SSE-KMS) bổ sung dịch vụ khoá riêng. Với khoá do khách hàng quản lý, bạn có thể đặt chính sách khoá, rà việc sử dụng qua nhật ký kiểm toán và quản lý vòng đời khoá. Khoá do AWS quản lý có mức kiểm soát quản trị khác. Bạn kiểm ứng dụng thực sự dùng khoá nào trước khi cam kết có phê duyệt riêng cho việc giải mã."),
    p("With client-side encryption, the application encrypts the document before sending it to storage. The storage provider receives ciphertext, while an authorised client needs the decryption material to recover the original. This approach can suit especially sensitive records if the team can protect keys, recover them and support the applications that need to read the data.", "Với mã hoá phía client, ứng dụng mã hoá tài liệu trước khi gửi vào kho. Nhà cung cấp nhận bản mã, còn trình khách được phép cần thông tin giải mã để lấy lại bản gốc. Cách này có thể phù hợp với hồ sơ đặc biệt nhạy cảm nếu đội bảo vệ được khoá, khôi phục được khoá và hỗ trợ các ứng dụng cần đọc dữ liệu."),
    h("Why use two keys?", "Vì sao dùng hai khoá?"),
    p("Sending a large file to a key service for every operation would be impractical. Envelope encryption separates the data key that protects the file from the key that protects the data key. In the basic SSE-KMS flow, S3 uses the plaintext data key to encrypt the object and stores the encrypted data key alongside the ciphertext. The plaintext key is discarded after use.", "Gửi cả tệp lớn tới dịch vụ khoá cho mỗi thao tác sẽ rất bất tiện. Mã hoá phong bì (envelope encryption) tách khoá dữ liệu bảo vệ tệp khỏi khoá bảo vệ chính khoá dữ liệu. Trong luồng SSE-KMS cơ bản, S3 dùng khoá dữ liệu bản rõ để mã hoá đối tượng rồi lưu khoá dữ liệu đã mã hoá cạnh bản mã. Khoá bản rõ được bỏ sau khi dùng."),
    soDo("A[Object bytes] --> B[Encrypt with data key]\n  B --> C[Stored ciphertext]\n  D[KMS key] --> E[Protected data key]\n  E --> C", "A[Dữ liệu đối tượng] --> B[Mã hoá bằng khoá dữ liệu]\n  B --> C[Bản mã trong kho]\n  D[Khoá KMS] --> E[Khoá dữ liệu được bảo vệ]\n  E --> C"),
    p("On a read, the service needs authority to recover the data key. That makes key access part of the recovery plan as well as the security review. A backup encrypted under a disabled key can be perfectly intact and still unusable. Check the recovery identity and the key before relying on a restore test.", "Khi đọc, dịch vụ cần quyền lấy lại khoá dữ liệu. Vì thế quyền dùng khoá nằm trong cả kế hoạch phục hồi lẫn đợt rà bảo mật. Bản sao mã hoá bằng khoá bị vô hiệu hoá có thể còn nguyên mà vẫn không dùng được. Bạn kiểm danh tính phục hồi và khoá trước khi dựa vào kết quả thử khôi phục."),
    p("<strong>KMS requests and managed keys can incur charges.</strong> Before enabling them in a lab, estimate the request volume and plan how to retire test resources without losing access to retained files. An S3 Bucket Key can reduce calls to KMS for supported configurations, which also changes the granularity of key-service evidence. Keep object access records when you need to investigate individual reads.", "<strong>Yêu cầu KMS và khoá quản lý có thể phát sinh phí.</strong> Trước khi bật trong lab, bạn ước lượng số yêu cầu và tính cách dọn tài nguyên thử mà vẫn đọc được tệp cần giữ. S3 Bucket Key có thể giảm số lần gọi KMS với cấu hình được hỗ trợ, đồng thời thay đổi độ chi tiết của bằng chứng bên dịch vụ khoá. Bạn giữ bản ghi truy cập đối tượng khi cần điều tra từng lượt đọc."),
    h("Follow a read request", "Lần theo yêu cầu đọc"),
    p("Imagine three requests for the same invoice under different storage configurations. With SSE-S3, a permitted object read normally returns plaintext. With SSE-KMS and a customer-managed key, the same role may be denied because it lacks effective permission to use the key for decryption. A role with both permissions can receive plaintext again.", "Bạn hình dung ba yêu cầu cho cùng hoá đơn dưới các cấu hình lưu trữ khác nhau. Với SSE-S3, lượt đọc được phép thường trả bản rõ. Với SSE-KMS và khoá do khách hàng quản lý, cùng vai trò có thể bị từ chối vì thiếu quyền dùng khoá để giải mã. Vai trò có cả hai quyền lại có thể nhận bản rõ."),
    p("For the invoice service, write down the two decisions separately. The storage policy should limit reads to the invoice prefix, and the key policy should permit decryption only for the approved reader. If the role for public images passes either check unexpectedly, record the policy statement that granted it. That gives the reviewer a precise change to test instead of a vague instruction to strengthen encryption.", "Với dịch vụ hoá đơn, bạn ghi riêng hai quyết định. Chính sách kho cần giới hạn lượt đọc vào tiền tố hoá đơn, còn chính sách khoá chỉ cho người đọc đã duyệt giải mã. Nếu vai trò đọc ảnh công khai bất ngờ qua được một trong hai phép kiểm, bạn ghi mệnh đề đã cấp quyền ấy. Nhờ vậy người duyệt có thay đổi cụ thể để thử thay vì yêu cầu chung chung là tăng cường mã hoá."),
    p("An application can make the same mistake on behalf of a user. If it accepts an invoice identifier without checking ownership, its own service role may retrieve somebody else’s file. Check the relationship between the signed-in user and the requested record, then restrict the service role and review the bucket’s public access settings.", "Ứng dụng có thể mắc lỗi tương tự thay người dùng. Nếu nhận mã hoá đơn mà không kiểm chủ sở hữu, vai trò dịch vụ của nó có thể lấy tệp của người khác. Bạn kiểm quan hệ giữa người đã đăng nhập và bản ghi được yêu cầu, sau đó giới hạn vai trò dịch vụ và rà cài đặt công khai của bucket."),
    loi("A team gives its backend unrestricted storage and key permissions because every file is encrypted. Anyone controlling that backend can now request the files through the same authorised path. Separate the image reader from the invoice service and test the denied read as well as the successful one.", "Có đội cấp quyền kho và khoá không giới hạn cho backend vì mọi tệp đều đã mã hoá. Người điều khiển được backend giờ có thể yêu cầu tệp qua cùng đường hợp lệ. Bạn tách trình đọc ảnh khỏi dịch vụ hoá đơn rồi thử cả lượt đọc bị chặn lẫn lượt thành công."),
    h("Two connections behind the padlock", "Hai kết nối sau biểu tượng ổ khoá"),
    p("When Cloudflare sits in front of an origin server, the browser connects to the edge and the edge connects to the origin. In Flexible mode, an encrypted browser connection can lead to an unencrypted origin connection. Full encrypts the origin connection without validating the certificate in the same way as Full (strict). For a production service, choose Full (strict) with a trusted certificate matching the intended origin name.", "Khi Cloudflare đứng trước máy chủ gốc, trình duyệt kết nối tới biên rồi biên kết nối tới gốc. Ở chế độ Flexible, kết nối trình duyệt đã mã hoá có thể dẫn tới kết nối gốc chưa mã hoá. Full mã hoá đường về gốc nhưng không xác minh chứng chỉ như Full (strict). Với dịch vụ production, bạn chọn Full (strict) cùng chứng chỉ đáng tin cậy khớp tên máy gốc dự kiến."),
    p("Verify the certificate chain, hostname and supported TLS versions on the origin connection. Restrict direct access to the origin so that traffic follows the intended route. The browser’s padlock describes its own connection, so its presence cannot establish the configuration on the other side of the edge.", "Bạn xác minh chuỗi chứng chỉ, tên máy và phiên bản TLS hỗ trợ trên kết nối gốc. Giới hạn truy cập trực tiếp tới gốc để lưu lượng đi theo đường dự kiến. Ổ khoá trình duyệt mô tả kết nối của chính nó nên sự hiện diện của biểu tượng chưa xác nhận cấu hình phía bên kia mạng biên."),
    h("Reject insecure storage requests", "Từ chối yêu cầu kho thiếu bảo vệ"),
    p("This bucket policy statement is for review. Deny applies to all principals for S3 actions on the bucket and its objects. The condition matches a request with insecure transport. Review service integrations for missing network context before adopting the rule. A rejection cannot retrieve bytes already sent over an unprotected channel, so the client must use HTTPS from the start.", "Mệnh đề chính sách bucket này để đọc hiểu. Deny áp cho mọi principal với thao tác S3 trên bucket và đối tượng. Điều kiện khớp yêu cầu dùng đường truyền không an toàn. Bạn rà tích hợp dịch vụ về trường hợp thiếu ngữ cảnh mạng trước khi áp luật. Từ chối không lấy lại được dữ liệu đã gửi qua kênh thiếu bảo vệ nên trình khách phải dùng HTTPS ngay từ đầu."),
    mau("json", "{\"Effect\":\"Deny\",\"Principal\":\"*\",\"Action\":\"s3:*\",\n \"Resource\":[\"arn:aws:s3:::labflow-private\",\"arn:aws:s3:::labflow-private/*\"],\n \"Condition\":{\"Bool\":{\"aws:SecureTransport\":\"false\"}}}"),
  ],
  may: true, phut: 30,
  viec: [
    ["Run storage.js with Node. The model assumes an otherwise permitted request and uses decrypt for the relevant key permission. Predict which results the reader can interpret.", "Chạy storage.js bằng Node. Mô hình giả định yêu cầu được phép ở các lớp khác và dùng decrypt cho quyền khoá liên quan. Bạn dự đoán kết quả nào người đọc hiểu được."],
    ["Change the invoice reader to have both permissions and set the report’s origin to strict. Describe what changed for the reader and what changed on the network.", "Cho người đọc hoá đơn cả hai quyền rồi đặt kết nối gốc của báo cáo thành strict. Bạn mô tả thay đổi với người đọc và thay đổi trên mạng."],
    ["Write a policy review note for the two resource names in the Deny statement. Explain why neither a transport check nor a disk encryption setting can replace the ownership check.", "Viết ghi chú duyệt chính sách cho hai tên tài nguyên trong Deny. Bạn giải thích vì sao phép kiểm đường truyền và cài đặt mã hoá đĩa đều không thay được bước kiểm chủ sở hữu."],
  ],
  giai: [
    chay(`const records = JSON.parse(
  '[' +
  '  {' +
  '    "name": "cover",' +
  '    "mode": "SSE-S3",' +
  '    "read": true,' +
  '    "origin": "strict"' +
  '  },' +
  '  {' +
  '    "name": "invoice",' +
  '    "mode": "SSE-KMS",' +
  '    "read": true,' +
  '    "decrypt": false,' +
  '    "origin": "strict"' +
  '  },' +
  '  {' +
  '    "name": "report",' +
  '    "mode": "SSE-KMS",' +
  '    "read": true,' +
  '    "decrypt": true,' +
  '    "origin": "flexible"' +
  '  },' +
  '  {' +
  '    "name": "archive",' +
  '    "mode": "client",' +
  '    "read": true,' +
  '    "decrypt": false,' +
  '    "origin": "strict"' +
  '  }' +
  ']'
);
for (const record of records) {
  let result = "denied";
  if (record.read && (record.mode !== "SSE-KMS" || record.decrypt)) {
    result = record.mode === "client" && !record.decrypt ? "ciphertext" : "plaintext";
  }
  console.log(record.name, result, record.origin === "strict" ? "check certificate" : "review origin");
}`, "cover plaintext check certificate\ninvoice denied check certificate\nreport plaintext review origin\narchive ciphertext check certificate"),
    p("The cover and report return plaintext in this model. The invoice fails the key check, while the archive reader receives ciphertext. After the edits the invoice becomes readable, and the report’s origin needs certificate verification. The policy names both the bucket and its contents because actions can target either resource type.", "Ảnh bìa và báo cáo trả bản rõ trong mô hình này. Hoá đơn trượt kiểm quyền khoá, còn người đọc bản lưu nhận bản mã. Sau khi sửa, hoá đơn đọc được và kết nối gốc của báo cáo cần xác minh chứng chỉ. Chính sách ghi cả bucket lẫn nội dung vì thao tác có thể nhắm vào một trong hai loại tài nguyên."),
  ],
  tuKiem: [
    [["What does encryption at rest protect?", "Mã hoá lúc lưu bảo vệ gì?"], ["It protects stored bytes from access without decryption material. The service can still return plaintext to an authorised reader.", "Nó bảo vệ dữ liệu đã lưu trước người thiếu thông tin giải mã. Dịch vụ vẫn có thể trả bản rõ cho người đọc hợp lệ."]],
    [["What stays with the ciphertext?", "Thứ gì nằm cạnh bản mã?"], ["In the basic envelope flow, the encrypted data key stays with the object. The plaintext data key is discarded after use.", "Trong luồng phong bì cơ bản, khoá dữ liệu đã mã hoá nằm cạnh đối tượng. Khoá dữ liệu bản rõ được bỏ sau khi dùng."]],
    [["What does Flexible leave exposed?", "Flexible để lộ chặng nào?"], ["The edge can connect to the origin over plain HTTP. The browser’s HTTPS connection only covers the first leg.", "Biên có thể nối tới gốc bằng HTTP rõ. HTTPS của trình duyệt chỉ bao phủ chặng đầu."]],
    [["Can a denial undo an insecure transmission?", "Từ chối có đảo ngược lần truyền thiếu bảo vệ không?"], ["No. Data may already have crossed the network before the service rejects it.", "Không. Dữ liệu có thể đã đi qua mạng trước khi dịch vụ từ chối."]],
  ],
  phongVan: [
    [["Why choose a customer-managed KMS key?", "Vì sao chọn khoá KMS do khách hàng quản lý?"], ["“I’d use one when we need independent control over decryption permissions and key lifecycle. I’d also test recovery because losing key access can make a good backup useless.”", "“Em dùng khi cần kiểm soát riêng quyền giải mã và vòng đời khoá. Em cũng thử phục hồi vì mất quyền dùng khoá có thể khiến bản sao tốt trở nên vô dụng.”"]],
    [["How would you investigate the invoice exposure?", "Bạn điều tra vụ lộ hoá đơn thế nào?"], ["“I’d check the application’s ownership decision, object permissions and effective key access. Then I’d review the logs to see which identity actually retrieved the invoice.”", "“Em kiểm quyết định về chủ sở hữu ở ứng dụng, quyền đối tượng và quyền dùng khoá thực tế. Sau đó em xem log để biết danh tính nào đã lấy hoá đơn.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-3-4-sao-luu-bat-bien", "3.4 — Immutable backups and ransomware-resistant storage", "3.4 — Sao lưu bất biến và lưu trữ chống mã độc tống tiền"),
  lien: [
    link("applied-cryptography", "crypto-7-1-neu-da-hoc-tls", "TLS in applied cryptography", "TLS trong Mật mã học ứng dụng"),
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Audit records", "Bản ghi kiểm toán"),
  ],
});
