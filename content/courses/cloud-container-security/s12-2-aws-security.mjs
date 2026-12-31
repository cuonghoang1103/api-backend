import { bai, h, p, loi, soDo, chay, link } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow’s fictional AWS archive contains encrypted booking records. During a review, someone asks whether a role that can read the objects can also recover their contents and how the team would know anyone tried. You’ll use that question to prepare for AWS Certified Security – Specialty and practise explaining an incident without guessing what happened.",
      "Kho AWS giả định của LabFlow chứa hồ sơ đặt lịch đã mã hoá. Trong buổi review, có người hỏi role đọc được đối tượng thì có lấy được nội dung không và đội làm sao biết ai đó đã thử. Bạn sẽ dùng câu hỏi ấy để luyện AWS Certified Security – Specialty và tập giải thích sự cố mà không đoán chuyện đã xảy ra."],
  noiDung: [
    h("Read the task before choosing a service", "Đọc yêu cầu trước khi chọn dịch vụ"),
    p("Start with the latest official AWS exam guide for the certification you intend to take. The topics below are study areas, and the guide gives you the current domain names and scope. Check the edition again before registering because a course outline can outlive the exam version it describes.",
      "Bạn bắt đầu từ hướng dẫn thi chính thức mới nhất của AWS cho chứng chỉ định lấy. Các chủ đề dưới đây là mảng để học, còn hướng dẫn cho tên miền kiến thức và phạm vi hiện hành. Bạn kiểm lại bản hướng dẫn trước khi đăng ký vì đề cương khoá học có thể còn đó sau khi bản thi đã đổi."),
    p("The practice questions here are original. They link identity and access management, data protection, infrastructure security, detection, incident response and governance through one case. For every question, underline what the team needs to preserve and what the answer must establish.",
      "Các câu luyện ở đây được tự soạn. Chúng nối quản lý danh tính và truy cập, bảo vệ dữ liệu, bảo mật hạ tầng, phát hiện, ứng phó sự cố và quản trị qua một tình huống. Với mỗi câu bạn gạch dưới điều đội cần giữ và điều câu trả lời phải chứng minh."),
    p("The lab uses only a local file. Exam registration and cloud services can cost money, so check the official terms before paying or enabling anything in your own account. If you later build a disposable lab, plan how to remove its test resources, retained copies and log storage before starting.",
      "Lab chỉ dùng tệp cục bộ. Đăng ký thi và dịch vụ cloud có thể tốn tiền, nên bạn xem điều khoản chính thức trước khi trả phí hay bật gì trong tài khoản riêng. Nếu sau này dựng lab bỏ được, bạn tính cách dọn tài nguyên thử, bản sao lưu giữ và kho log trước khi bắt đầu."),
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
    p("CloudTrail records AWS API activity, and the event categories you collect determine what you can investigate. A record of a policy change can tell you who changed access, but investigating a particular object read requires evidence of data activity for that resource. Verify the event selection and retention for the period in question.",
      "CloudTrail ghi hoạt động API AWS, loại sự kiện bạn thu quyết định điều có thể điều tra. Bản ghi đổi chính sách có thể cho biết ai đổi quyền, còn điều tra lượt đọc đối tượng cụ thể cần bằng chứng hoạt động dữ liệu cho tài nguyên ấy. Bạn xác minh lựa chọn sự kiện và thời gian lưu cho khoảng đang xét."),
    p("Suppose a monitoring alert names the archive role during an unusual period. Preserve the available records, identify the session and compare it with expected jobs before claiming that a file was taken. In parallel, consider containment that limits further access while preserving the team’s ability to investigate and restore legitimate service.",
      "Giả sử cảnh báo giám sát nêu role lưu trữ trong khoảng bất thường. Bạn giữ bản ghi sẵn có, xác định phiên và so với job dự kiến trước khi kết luận tệp đã bị lấy. Song song đó bạn cân nhắc khoanh vùng để giảm truy cập tiếp theo mà vẫn giữ khả năng điều tra và khôi phục dịch vụ hợp lệ."),
    p("For governance, ask who owns the role, who can approve changes and how the team would detect the same problem in another account. A consistent log policy and a separate place to keep records make the comparison easier. For infrastructure security, trace the network path into the workload and consider which services it can reach from there.",
      "Về quản trị, bạn hỏi ai quản lý role, ai duyệt thay đổi và đội phát hiện cùng vấn đề ở tài khoản khác thế nào. Chính sách log nhất quán và nơi giữ bản ghi riêng giúp đối chiếu dễ hơn. Về bảo mật hạ tầng, bạn lần đường mạng vào workload và xét dịch vụ nó có thể tới từ đó."),
    h("An original question about evidence", "Câu tự soạn về bằng chứng"),
    p("The archive owner wants to learn whether a job read a single object yesterday. You have a record of the role being assumed, a copy of the bucket policy and a report that data events were enabled this morning. Which item would you use to prove the read?",
      "Người quản lý kho muốn biết job có đọc một đối tượng hôm qua không. Bạn có bản ghi việc nhận role, bản sao chính sách bucket và báo cáo rằng sự kiện dữ liệu được bật sáng nay. Bạn sẽ dùng mục nào để chứng minh lượt đọc?"),
    p("Each item answers a different question about access or collection. The role record shows a session, the policy helps you reason about permission and the collection report starts too late to establish yesterday’s activity. Look for another source that covered the object at the time and be prepared to report that the answer remains unknown.",
      "Mỗi mục trả lời câu hỏi khác về truy cập hay thu thập. Bản ghi role cho thấy một phiên, chính sách giúp suy luận quyền, còn báo cáo thu thập bắt đầu quá muộn để xác nhận hoạt động hôm qua. Bạn tìm nguồn khác đã bao phủ đối tượng lúc đó và chuẩn bị báo rằng câu trả lời vẫn chưa rõ."),
    h("How to discuss Capital One", "Cách trao đổi về Capital One"),
    p("An interviewer asks what went wrong in the Capital One incident. Use the account from the opening chapter to explain the relationship between a web-facing component, temporary cloud credentials and permissions over stored data. Keep the individual facts separate from the controls you would propose for LabFlow.",
      "Người phỏng vấn hỏi vụ Capital One sai ở đâu. Bạn dùng nội dung chương mở đầu để giải thích quan hệ giữa thành phần tiếp nhận web, thông tin xác thực cloud tạm thời và quyền trên dữ liệu lưu trữ. Bạn phân biệt dữ kiện vụ việc với biện pháp mình đề xuất cho LabFlow."),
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
    p("The loop follows the two decisions in the sample and checks the evidence flag only when both allow access. The daily job needs a key review, and the restore job has permission in the model but lacks a read record. An unknown key decision also reaches the key review branch, so inspect the original value before choosing a remedy.",
      "Vòng lặp theo hai quyết định trong mẫu và chỉ xem cờ bằng chứng khi cả hai cho phép. Job daily cần xem quyền khoá, còn restore có quyền trong mô hình nhưng thiếu bản ghi đọc. Quyết định về khoá chưa rõ cũng vào nhánh kiểm khoá nên bạn xem giá trị gốc trước khi chọn cách xử lý."),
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
     ["Look for an object-level data event with the relevant identity, resource and outcome. Check the collection scope before interpreting a missing event.",
      "Bạn tìm sự kiện dữ liệu ở mức đối tượng có danh tính, tài nguyên và kết quả liên quan. Kiểm phạm vi thu trước khi diễn giải sự kiện vắng mặt."]],
    [["How do you preserve access for a legitimate job during containment?",
      "Bạn giữ quyền cho job hợp lệ khi khoanh vùng thế nào?"],
     ["Identify the affected session and the legitimate dependencies before choosing a restriction. Prepare a controlled recovery path and verify it using a harmless test record.",
      "Bạn xác định phiên ảnh hưởng và các phụ thuộc hợp lệ trước khi chọn giới hạn. Chuẩn bị đường phục hồi có kiểm soát rồi xác minh bằng bản ghi thử vô hại."]],
    [["Where should you check the current exam domains?",
      "Bạn xem các mảng thi hiện hành ở đâu?"],
     ["Use the AWS exam guide for the intended certification and edition. Course materials can lag behind changes in the assessment.",
      "Bạn dùng hướng dẫn thi AWS cho đúng chứng chỉ và phiên bản định thi. Tài liệu khoá học có thể chậm hơn thay đổi của kỳ thi."]]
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
