import { bai, h, p, loi, soDo, chay, link, bang } from "./_chung.mjs";
export default bai({
  lead: ["LabFlow’s fictional AWS archive contains encrypted booking records. During a review, someone asks whether a role that can read the objects can also recover their contents and how the team would know anyone tried. You’ll use that question to prepare for AWS Certified Security – Specialty and practise explaining an incident without guessing what happened.",
      "Kho AWS giả định của LabFlow chứa hồ sơ đặt lịch đã mã hoá. Trong buổi review, có người hỏi role đọc được đối tượng thì có lấy được nội dung không và đội làm sao biết ai đó đã thử. Bạn sẽ dùng câu hỏi ấy để luyện AWS Certified Security – Specialty và tập giải thích sự cố mà không đoán chuyện đã xảy ra."],
  noiDung: [
    h("Read the task before choosing a service", "Đọc yêu cầu trước khi chọn dịch vụ"),
    p("If you’re using a study guide that says SCS-C02, check the examples against the new outline before building your study schedule. AWS replaced that exam with SCS-C03 on December 2, 2025. The table shows how much weight the new exam gives each area, so you can see why the archive question deserves time on both access and data protection.",
      "Nếu tài liệu ôn của bạn ghi SCS-C02, bạn đối chiếu các ví dụ với đề cương mới trước khi lập lịch học. Từ 2/12/2025, AWS đã thay đề ấy bằng SCS-C03. Nhìn trọng số từng mảng trong bảng, bạn sẽ thấy vì sao câu hỏi về kho lưu trữ cần dành thời gian cho cả quyền truy cập lẫn bảo vệ dữ liệu."),
    p("The practice questions here are original. They link identity and access management, data protection, infrastructure security, detection, incident response and governance through one case. For every question, underline what the team needs to preserve and what the answer must establish.",
      "Các câu luyện ở đây được tự soạn. Chúng nối quản lý danh tính và truy cập, bảo vệ dữ liệu, bảo mật hạ tầng, phát hiện, ứng phó sự cố và quản trị qua một tình huống. Với mỗi câu bạn gạch dưới điều đội cần giữ và điều câu trả lời phải chứng minh."),
    p("The lab uses only a local file. Exam registration and cloud services can cost money, so check the official terms before paying or enabling anything in your own account. If you later build a disposable lab, plan how to remove its test resources, retained copies and log storage before starting.",
      "Lab chỉ dùng tệp cục bộ. Đăng ký thi và dịch vụ cloud có thể tốn tiền, nên bạn xem điều khoản chính thức trước khi trả phí hay bật gì trong tài khoản riêng. Nếu sau này dựng lab bỏ được, bạn tính cách dọn tài nguyên thử, bản sao lưu giữ và kho log trước khi bắt đầu."),
    h("AWS Certified Security – Specialty, checked December 31, 2026", "AWS Certified Security – Specialty, kiểm ngày 31/12/2026"),
    bang([["Item", "Mục"], ["Exam", "Kỳ thi"]],
      [["Exam code","Mã đề"],"SCS-C03"],
      [["Questions","Số câu"],["65, including 50 scored and 15 unscored","65, gồm 50 câu tính điểm và 15 câu không tính điểm"]],
      [["Time","Thời gian"],["170 minutes","170 phút"]],
      [["Fee","Giá"],["USD 300, regional taxes and exchange rates may apply","300 USD, tuỳ khu vực có thuế và tỷ giá"]],
      [["Passing score","Điểm đạt"],["750 on a scale of 100–1,000","750 trên thang 100–1.000"]],
      [["Formats","Dạng câu"],["Single and multiple response, plus ordering and matching in the guide","Chọn một, chọn nhiều, hướng dẫn còn nêu xếp thứ tự và ghép cặp"]],
      [["Validity","Hiệu lực"],["3 years","3 năm"]],
      [["Detection","Phát hiện"],"16%"],
      [["Incident Response","Ứng phó sự cố"],"14%"],
      [["Infrastructure Security","Bảo mật hạ tầng"],"18%"],
      [["Identity and Access Management","Quản lý danh tính và truy cập"],"20%"],
      [["Data Protection","Bảo vệ dữ liệu"],"18%"],
      [["Security Foundations and Governance","Nền tảng bảo mật và quản trị"],"14%"]),
    h("Two decisions behind a download", "Hai quyết định sau một lượt tải"),
    p("The archive job uses an IAM role, an identity that a workload can assume for temporary access. It needs to read a specific set of objects and has no reason to change storage policies. To assess its reach, trace the role’s permissions, the resource policy and any applicable limits or explicit denials.",
      "Job lưu trữ dùng IAM role, danh tính workload có thể nhận để truy cập tạm thời. Job cần đọc nhóm đối tượng cụ thể và không có lý do đổi chính sách lưu trữ. Để đánh giá phạm vi quyền, bạn lần theo quyền của role, chính sách tài nguyên và giới hạn hay lệnh từ chối rõ ràng áp dụng cho nó."),
    p("In this scenario the objects use server-side encryption with a customer managed key in AWS Key Management Service, or KMS. S3 handles the storage request, and the operation also needs authorization to use the key for decryption. The key policy and applicable permissions matter even when the storage policy looks correct.",
      "Trong tình huống này đối tượng được mã hoá phía máy chủ bằng khoá khách hàng quản lý trong AWS Key Management Service, gọi tắt KMS. S3 xử lý yêu cầu lưu trữ và thao tác còn cần quyền dùng khoá để giải mã. Chính sách khoá và quyền áp dụng vẫn quan trọng dù chính sách lưu trữ trông đúng."),
    soDo("J[Archive job] --> R[IAM role]\n  R --> S[Storage authorization]\n  S --> K[Key authorization]\n  K --> D[Authorized read]",
      "J[Job lưu trữ] --> R[IAM role]\n  R --> S[Xét quyền kho]\n  S --> K[Xét quyền khoá]\n  K --> D[Đọc hợp lệ]"),
    p("Imagine the job can list the archive but receives an access error when reading a file. Listing and reading are separate operations, so check the permission for the object itself before drawing conclusions about the key. If the object permission is present, inspect which key protects that file and whether the request can use it.",
      "Giả sử job liệt kê được kho nhưng gặp lỗi quyền khi đọc tệp. Liệt kê và đọc là hai thao tác riêng, nên bạn kiểm quyền trên chính đối tượng trước khi kết luận về khoá. Nếu đã có quyền đối tượng, bạn xem khoá nào bảo vệ tệp ấy và yêu cầu có được dùng khoá không."),
    loi("A team grants the job broad key administration rights because it thinks an access error means the role needs to manage encryption. The job can then change settings that affect other services. Identify the failed operation and limit the proposed permission to the workload’s actual task.",
      "Đội cấp quyền quản trị khoá rộng cho job vì nghĩ lỗi truy cập nghĩa là role cần quản lý mã hoá. Job có thể đổi thiết lập ảnh hưởng dịch vụ khác. Bạn xác định thao tác thất bại rồi giới hạn quyền đề xuất theo công việc thật của workload."),
    h("What the logs can establish", "Nhật ký chứng minh được gì?"),
    p("If LabFlow adds object logging to a real account, CloudTrail data events cost extra. Before enabling them, choose the buckets you need to monitor and plan how to remove the test settings and log copies afterward. A trail omits data events by default, so a record of who changed the bucket policy can coexist with a complete gap in the history of object reads.",
      "Nếu LabFlow bật ghi lượt đọc đối tượng trong tài khoản thật, CloudTrail tính phí riêng cho sự kiện dữ liệu. Trước khi bật, bạn chọn bucket cần theo dõi và tính cách dọn thiết lập thử cùng bản sao log sau buổi học. Mặc định trail không ghi sự kiện dữ liệu, nên dù biết ai đổi chính sách bucket, bạn vẫn có thể thiếu toàn bộ lịch sử đọc đối tượng."),
    p("What if you want a warning when the archive role starts reading files at unusual times? GuardDuty needs S3 Protection enabled to analyse S3 reads. That gives the operator a reason to investigate, while the record of a specific request still depends on the evidence collected for that object.",
      "Nếu muốn được báo khi role lưu trữ bắt đầu đọc tệp vào giờ lạ thì sao? GuardDuty cần bật S3 Protection để phân tích lượt đọc S3. Cảnh báo giúp người trực biết lúc nào nên điều tra, còn muốn xác nhận một yêu cầu cụ thể thì phải xem bằng chứng đã thu cho đối tượng ấy."),
    p("Suppose a monitoring alert names the archive role during an unusual period. Preserve the available records, identify the session and compare it with expected jobs before claiming that a file was taken. In parallel, consider containment that limits further access while preserving the team’s ability to investigate and restore legitimate service.",
      "Giả sử cảnh báo giám sát nêu role lưu trữ trong khoảng bất thường. Bạn giữ bản ghi sẵn có, xác định phiên và so với job dự kiến trước khi kết luận tệp đã bị lấy. Song song đó bạn cân nhắc khoanh vùng để giảm truy cập tiếp theo mà vẫn giữ khả năng điều tra và khôi phục dịch vụ hợp lệ."),
    p("For governance, ask who owns the role, who can approve changes and how the team would detect the same problem in another account. A consistent log policy and a separate place to keep records make the comparison easier. For infrastructure security, trace the network path into the workload and consider which services it can reach from there.",
      "Về quản trị, bạn hỏi ai quản lý role, ai duyệt thay đổi và đội phát hiện cùng vấn đề ở tài khoản khác thế nào. Chính sách log nhất quán và nơi giữ bản ghi riêng giúp đối chiếu dễ hơn. Về bảo mật hạ tầng, bạn lần đường mạng vào workload và xét dịch vụ nó có thể tới từ đó."),
    h("An original question about evidence", "Câu tự soạn về bằng chứng"),
    p("The archive owner wants to learn whether a job read a single object yesterday. You have a record of the role being assumed, a copy of the bucket policy and a report that data events were enabled this morning. Which item would you use to prove the read?",
      "Người quản lý kho muốn biết job có đọc một đối tượng hôm qua không. Bạn có bản ghi việc nhận role, bản sao chính sách bucket và báo cáo rằng sự kiện dữ liệu được bật sáng nay. Bạn sẽ dùng mục nào để chứng minh lượt đọc?"),
    p("The session record shows who assumed the role and the policy shows what it could do. Logging started too late for yesterday’s read, but the object uses SSE-KMS, so check CloudTrail Event history for a KMS <code>Decrypt</code> event. It’s a management event available for 90 days even without data events, and its encryption context may include the object’s ARN, the identifier AWS uses for that resource.",
      "Bản ghi phiên cho biết ai nhận role, còn chính sách cho biết role được làm gì. Log dữ liệu bật quá muộn để thấy lượt đọc hôm qua, nhưng đối tượng dùng SSE-KMS nên bạn tìm sự kiện <code>Decrypt</code> của KMS trong Event history của CloudTrail. Đây là sự kiện quản trị có trong 90 ngày kể cả khi chưa bật sự kiện dữ liệu, phần ngữ cảnh mã hoá có thể chứa ARN, tức mã định danh AWS của đối tượng."),
    p("If LabFlow uses an S3 Bucket Key, S3 can reuse a bucket-level key for multiple requests. You’ll see fewer KMS events than reads, and the context identifies the bucket rather than the file. In that case the record cannot settle the question about yesterday’s booking, so report what you could establish and leave the individual read unresolved.",
      "Nếu LabFlow dùng S3 Bucket Key, S3 có thể dùng lại khoá cấp bucket cho nhiều yêu cầu. Bạn sẽ thấy ít sự kiện KMS hơn số lượt đọc, còn ngữ cảnh chỉ ghi ARN của bucket. Khi ấy bản ghi không đủ để kết luận về tệp đặt phòng hôm qua, nên bạn báo phần xác minh được và để ngỏ lượt đọc cụ thể."),
    h("How to discuss Capital One", "Cách trao đổi về Capital One"),
    p("In 2019, an attacker exploited a configuration weakness in Capital One’s web application firewall and obtained temporary cloud credentials. The associated permissions allowed access to stored customer data, so a problem at the web edge reached far beyond the component that first received the request. For LabFlow, the lesson is to check how much data the web service can reach if its identity is misused.",
      "Năm 2019, kẻ tấn công lợi dụng điểm yếu trong cấu hình tường lửa ứng dụng web của Capital One để lấy thông tin xác thực cloud tạm thời. Quyền đi kèm cho phép truy cập dữ liệu khách hàng lưu trong kho, khiến sự cố ở rìa web lan xa hơn thành phần nhận yêu cầu ban đầu. Với LabFlow, bài học là kiểm xem danh tính dịch vụ web có thể tới bao nhiêu dữ liệu nếu bị dùng sai."),
    p("The engineering question is how far an incident could reach if the web service’s identity were misused. Ask which storage operations that identity needs and whether the service needs access to instance metadata at all. Then explain how you would verify reduced permissions and monitor unexpected activity, without claiming that a single setting would have prevented the historical incident.",
      "Câu hỏi kỹ thuật là sự cố có thể lan tới đâu nếu danh tính dịch vụ web bị dùng sai. Bạn hỏi danh tính ấy cần thao tác lưu trữ nào và dịch vụ có cần truy cập metadata máy ảo không. Sau đó bạn giải thích cách xác minh quyền đã giảm và theo dõi hoạt động bất ngờ, tránh khẳng định chỉ một thiết lập đã có thể ngăn vụ việc.")
  ],
  may: true, phut: 30,
  viec: [
    ["Create archive.cjs from the sample below and read the JSON rows first. They describe a job, the outcome of the storage decision, the outcome of the key decision and whether evidence of a read is available. Predict which job needs a permissions review and which needs a logging review.",
      "Bạn tạo archive.cjs từ mẫu dưới đây rồi đọc các dòng JSON trước. Chúng mô tả job, kết quả xét quyền kho, kết quả xét quyền khoá và việc có bằng chứng đọc hay chưa. Bạn dự đoán job nào cần xem quyền và job nào cần xem log."],
    ["Run node archive.cjs and add a row for a request with an unknown key decision. Compare the result with an explicit denial and explain what you would ask the operator to verify before changing a policy.",
      "Bạn chạy node archive.cjs rồi thêm dòng cho yêu cầu có quyết định về khoá chưa rõ. So kết quả với lệnh từ chối rõ ràng rồi giải thích bạn sẽ nhờ người trực xác minh gì trước khi đổi chính sách."],
    ["Write a three-sentence answer to the fictional product owner who asks whether the archive was read. Use one observation from the sample, one limit on your conclusion and one next investigation step.",
      "Bạn viết ba câu trả lời chủ sản phẩm giả định đang hỏi kho đã bị đọc chưa. Dùng một quan sát từ mẫu, một giới hạn của kết luận và một bước điều tra tiếp theo."]
  ],
  giai: [
    chay(`const jobs = JSON.parse(\`[
  ["daily", "allow", "deny", false],
  ["restore", "allow", "allow", false],
  ["review", "allow", "allow", true]
]\`);
for (const [job, storage, key, recorded] of jobs) {
  if (storage !== "allow") console.log(job, "check storage");
  else if (key !== "allow") console.log(job, "check key");
  else if (!recorded) console.log(job, "check evidence");
  else console.log(job, "read recorded");
}`,
      `daily check key
restore check evidence
review read recorded`),
    p("The first three rows describe daily, restore and review in that order. The loop reads each job’s name, storage decision, key decision and evidence flag, then stops at the first unresolved question. A storage denial would take priority, but all three jobs have storage access, so the next line checks the key.",
      "Ba dòng đầu lần lượt mô tả daily, restore và review. Vòng lặp đọc tên job, quyết định của kho, quyết định về khoá và cờ bằng chứng rồi dừng ở câu hỏi đầu tiên còn bỏ ngỏ. Nếu kho từ chối thì phải xem quyền kho trước, nhưng cả ba job đều được kho cho phép nên dòng tiếp theo xét khoá."),
    p("That’s where daily stops because the key decision is deny. An unknown decision reaches the same branch, so read the original value before changing permissions. For restore and review, both decisions allow access, leaving the last two lines to distinguish an absent record from an observed read.",
      "Daily dừng ở đó vì quyết định về khoá là deny. Giá trị chưa rõ cũng vào nhánh này nên bạn xem lại dòng gốc trước khi đổi quyền. Với restore và review, cả hai quyết định đều cho phép, nên hai dòng cuối mới phân biệt trường hợp thiếu bản ghi với lượt đọc đã quan sát được."),
    p("An answer might be “The sample records a read for the review job. We cannot tell whether the restore job read anything from the permissions alone. I’d check the relevant data events and confirm whether logging covered the restore period.”",
      "Bạn có thể trả lời “Mẫu ghi nhận một lượt đọc của job review. Chỉ từ quyền thì chưa biết job restore có đọc gì không. Em sẽ kiểm sự kiện dữ liệu liên quan và xác nhận việc ghi log có bao phủ thời gian khôi phục không.”")
  ],
  tuKiem: [
    [["A role can list a bucket. What would you check before granting key permissions?",
      "Role liệt kê được bucket. Bạn kiểm gì trước khi cấp quyền khoá?"],
     ["Verify that the role can read the target object and identify the key that protects it. Listing alone gives no evidence about those two decisions.",
      "Bạn xác minh role đọc được đối tượng đích và xác định khoá bảo vệ nó. Chỉ liệt kê được thì chưa có bằng chứng về hai quyết định ấy."]],
    [["Which event would help establish a file read?",
      "Sự kiện nào giúp xác nhận lượt đọc tệp?"],
     ["A successful object-level data event can identify the caller and file. If the trail omitted data events, check KMS Decrypt in the 90-day Event history, remembering that an S3 Bucket Key leaves only bucket-level context.",
      "Sự kiện dữ liệu ghi lượt đọc thành công có thể cho biết người gọi và tệp. Nếu trail bỏ qua sự kiện dữ liệu, bạn tìm KMS Decrypt trong Event history 90 ngày, lưu ý S3 Bucket Key chỉ để lại ngữ cảnh cấp bucket."]],
    [["How do you preserve access for a legitimate job during containment?",
      "Bạn giữ quyền cho job hợp lệ khi khoanh vùng thế nào?"],
     ["Identify the affected session and the legitimate dependencies before choosing a restriction. Prepare a controlled recovery path and verify it using a harmless test record.",
      "Bạn xác định phiên ảnh hưởng và các phụ thuộc hợp lệ trước khi chọn giới hạn. Chuẩn bị đường phục hồi có kiểm soát rồi xác minh bằng bản ghi thử vô hại."]],
    [["Where should you check the current exam domains?",
      "Bạn xem các mảng thi hiện hành ở đâu?"],
     ["Use the AWS guide for SCS-C03, which replaced SCS-C02 on December 2, 2025. The exam table gives you the weights for planning practice across all six areas.",
      "Bạn dùng hướng dẫn AWS cho SCS-C03, bản thay SCS-C02 từ 2/12/2025. Bảng thông tin thi cho biết trọng số để chia thời gian luyện cả sáu mảng."]]
  ],
  phongVan: [
    [["What lesson would you take from Capital One?",
      "Bạn rút ra bài học gì từ Capital One?"],
     ["“I’d look at the connection between the web service and the permissions available to its cloud identity. For LabFlow I’d check how much data that identity can reach and whether the team could detect an unexpected read.”",
      "“Em sẽ xem mối liên hệ giữa dịch vụ web và quyền mà danh tính cloud của nó có. Với LabFlow em sẽ kiểm danh tính đó tới được bao nhiêu dữ liệu và đội có phát hiện được lượt đọc bất thường không.”"]],
    [["What have you actually verified about KMS?",
      "Bạn thực sự đã xác minh gì về KMS?"],
     ["“I used a local model to distinguish a key denial from missing evidence of a read. To verify a real operation I’d need the relevant key policy, the caller’s permissions and records from the account.”",
      "“Em dùng mô hình trên máy để phân biệt trường hợp bị từ chối dùng khoá với trường hợp thiếu bằng chứng đọc. Để xác minh thao tác thật em cần chính sách khoá, quyền bên gọi và bản ghi trong tài khoản.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-12-3-cau-hoi", "12.3 — Security interview questions", "12.3 — Câu hỏi phỏng vấn bảo mật"),
  lien: [
    link("cloud-container-security", "ccs-4-3-kms", "Key management and envelope encryption", "Quản lý khoá và mã hoá phong bì"),
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Cloud audit logs", "Nhật ký kiểm toán cloud"),
    link("cloud-aws", "aws-13-4-bao-mat", "AWS security services", "Dịch vụ bảo mật AWS")
  ],
});
