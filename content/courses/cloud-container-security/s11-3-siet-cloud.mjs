import { bai, h, p, loi, soDo, chay, link, bang } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow’s revised Compose design keeps the database inside the stack. The operator now wants to know whether a visitor can bypass the web edge and whether a former integration can still read a private attachment. Your assignment is to define the access contract for the origin, the storage service and the people who administer them.",
      "Thiết kế Compose mới của LabFlow giữ cơ sở dữ liệu trong cụm. Giờ người trực muốn biết khách có thể đi vòng qua lớp bảo vệ web không và hệ thống tích hợp cũ còn đọc được tệp riêng tư không. Bạn sẽ đặt yêu cầu truy cập cho máy chủ gốc, kho lưu trữ và người quản trị chúng."],
  noiDung: [
    h("The scope of your review", "Phạm vi rà soát"),
    p("This exercise uses local files and fictional data. A rented server, a cloud service or a retained volume can generate charges even after a test ends, so keep the project offline. At the end, keep your sanitized notes and remove the disposable test files you created in your own workspace.",
      "Bài thực hành dùng tệp cục bộ và dữ liệu giả. Máy thuê, dịch vụ cloud hay ổ đĩa còn giữ có thể phát sinh phí cả sau lượt thử, nên bạn làm dự án ngoại tuyến. Cuối buổi, bạn giữ ghi chú đã lọc thông tin nhạy cảm và xoá các tệp thử tạm do mình tạo trong thư mục riêng."),
    p("Use the inventory you made for LabFlow and a local mock of the cloud settings. Write down intended outcomes for each request and use the small script to check your records. A policy draft and a verification plan are enough for this assignment, so you can complete it without creating a bucket, changing DNS or issuing any credentials.",
      "Bạn dùng bản kiểm kê LabFlow đã lập cùng mô hình giả lập thiết lập cloud trên máy. Bạn ghi kết quả dự kiến cho từng yêu cầu rồi dùng script nhỏ kiểm hồ sơ. Bài này chỉ cần bản nháp chính sách và kế hoạch xác minh nên bạn có thể hoàn thành mà không tạo bucket, đổi DNS hay cấp thông tin xác thực."),
    p("The origin is the web server that receives requests forwarded by the edge service. LabFlow expects Cloudflare to handle web traffic at the edge and the proxy on the VPS to handle the application’s incoming requests. The browser also needs a way to download its own attachments, so include a separate path for storage in your drawing.",
      "Origin là máy chủ web nhận yêu cầu do dịch vụ ở rìa chuyển tiếp. LabFlow muốn Cloudflare xử lý lưu lượng web ở rìa, còn proxy trên VPS tiếp nhận yêu cầu cho ứng dụng. Trình duyệt cũng cần tải tệp đính kèm của chính người dùng nên bạn vẽ thêm đường riêng cho lưu trữ."),
    soDo("B[Browser] --> C[Cloudflare edge]\n  C --> O[Origin proxy]\n  O --> A[Booking API]\n  B --> R[R2 storage]",
      "B[Trình duyệt] --> C[Rìa Cloudflare]\n  C --> O[Proxy gốc]\n  O --> A[API đặt lịch]\n  B --> R[Kho R2]"),
    h("Give every identity a job", "Giao đúng việc cho từng danh tính"),
    p("The team describes three tasks. The application needs to handle current attachments, an operator changes web settings during releases, and a background job prepares an archive. For each task, define the resource and operations it needs and a second operation that should be denied.",
      "Đội mô tả ba công việc. Ứng dụng cần xử lý tệp đính kèm hiện hành, người trực đổi thiết lập web khi phát hành, còn job nền chuẩn bị bản lưu. Với mỗi việc, bạn ghi tài nguyên và thao tác cần thiết cùng một thao tác khác phải bị từ chối."),
    p("An R2 credential authorizes operations on object storage, while a Cloudflare API token can authorize administrative changes within its granted scope. In your design, distinguish access to object data from changes to account or zone configuration. A zone is the set of settings Cloudflare manages for a domain, and a token that can edit a zone deserves an explicit owner.",
      "Thông tin xác thực R2 cho phép thao tác trên kho đối tượng, còn token API Cloudflare có thể cho phép thay đổi quản trị trong phạm vi được cấp. Bạn phân biệt quyền với dữ liệu đối tượng và quyền đổi cấu hình tài khoản hay zone. Zone là tập thiết lập Cloudflare quản lý cho một miền, token sửa được zone cần ghi rõ người phụ trách."),
    p("For every credential in your inventory, state its scope, the system that stores it and the condition that triggers rotation or revocation. Describe how you would confirm that an old integration has lost access and how you would protect the service while switching to a replacement. Keep your review record free of credential values.",
      "Với từng thông tin xác thực trong kiểm kê, bạn ghi phạm vi, hệ thống lưu và điều kiện cần xoay vòng hoặc thu hồi. Bạn mô tả cách xác nhận tích hợp cũ đã mất quyền và cách giữ dịch vụ hoạt động khi chuyển sang thông tin thay thế. Hồ sơ review chỉ dùng tên tham chiếu."),
    h("Specify the boundary around the origin", "Đặt ranh giới quanh máy chủ gốc"),
    p("For the web route, require the origin to accept requests only through the intended Cloudflare path. Consider a network allowlist based on the provider’s published address ranges and Authenticated Origin Pulls, which lets the origin verify a client certificate presented by Cloudflare. Your proposal should state which layer each check protects and what identity it can establish.",
      "Với đường web, bạn yêu cầu origin chỉ nhận lưu lượng theo đường Cloudflare dự kiến. Bạn cân nhắc danh sách cho phép dựa trên dải địa chỉ nhà cung cấp công bố và Authenticated Origin Pulls, cơ chế giúp origin kiểm chứng chỉ phía khách do Cloudflare trình. Đề xuất cần nêu mỗi phép kiểm bảo vệ lớp nào và xác nhận được danh tính nào."),
    p("Write a plan for maintaining the network rules and the certificate trust settings as the provider’s details change. Include a safe recovery route for the operator, a way to check the normal web request and a separate test of the expected rejection. Describe the observations you would collect in a disposable lab without specifying any real endpoint.",
      "Bạn lập kế hoạch duy trì luật mạng và thiết lập tin cậy chứng chỉ khi thông tin nhà cung cấp đổi. Kế hoạch cần đường khôi phục an toàn cho người trực, cách kiểm yêu cầu web bình thường và phép thử riêng cho trường hợp phải từ chối. Bạn mô tả quan sát sẽ thu trong lab bỏ được mà không ghi điểm truy cập thật."),
    loi("The team sees a valid certificate in the browser and assumes the origin accepts traffic only from Cloudflare. The browser checked the identity of the endpoint it contacted, so that observation leaves the next connection unverified. Show how your design establishes trust separately at each end of the forwarded request.",
      "Đội thấy chứng chỉ hợp lệ trên trình duyệt rồi tưởng origin chỉ nhận lưu lượng Cloudflare. Trình duyệt đã kiểm danh tính đầu bên kia của kết nối mình mở, quan sát ấy còn bỏ ngỏ kết nối tiếp theo. Bạn cho biết thiết kế xác lập tin cậy riêng ở từng đầu yêu cầu chuyển tiếp thế nào."),
    h("Decide who can read an attachment", "Quyết định ai đọc được tệp đính kèm"),
    p("Keep the bucket private and define a short-lived signed URL for a permitted download. A signed URL carries permission for a particular request, so a person who receives the link may be able to use it while it remains valid. Your design must explain the checks before issuance, the permitted object and operation, the expiry and what happens when a link is shared.",
      "Bạn giữ bucket riêng tư và thiết kế URL ký ngắn hạn cho lượt tải được phép. URL ký mang quyền cho một yêu cầu cụ thể nên người nhận liên kết có thể dùng nó khi còn hạn. Thiết kế phải giải thích phép kiểm trước khi cấp, đối tượng và thao tác được phép, hạn và chuyện xảy ra khi chia sẻ liên kết."),
    p("List the public access routes you would review and define the expected result for an anonymous read, an authorized download and an expired link. Identify which events an audit log of administrative actions should capture and what evidence you would seek for a data request. Record gaps where your mock provider has no such evidence.",
      "Bạn liệt kê đường công khai cần xem rồi nêu kết quả dự kiến khi đọc ẩn danh, tải hợp lệ và dùng liên kết hết hạn. Bạn xác định nhật ký kiểm toán quản trị cần ghi sự kiện nào và cần bằng chứng gì cho yêu cầu dữ liệu. Ghi chỗ thiếu khi nhà cung cấp giả lập không có bằng chứng ấy."),
    h("Your worksheet", "Bảng để bạn điền"),
    bang([["Identity and task","Danh tính và việc"],["Resource","Tài nguyên"],["Expected decision","Quyết định dự kiến"],["Evidence source","Nguồn bằng chứng"],["Owner and review date","Người phụ trách và ngày xét lại"]],
      ["…","…","…","…","…"],
      ["…","…","…","…","…"]),
    p("Use symbols for identities and objects. The reviewer needs to see the expected decision, the reason behind it and where you would look for evidence if a request produced a different outcome.",
      "Bạn dùng ký hiệu cho danh tính và đối tượng. Người review cần thấy quyết định dự kiến, lý do và nơi bạn tìm bằng chứng nếu yêu cầu cho kết quả khác.")
  ],
  may: true, phut: 35, duAn: true,
  viec: [
    ["Draft your access matrix and trace a web request and an attachment download across the two routes. Mark the point where each decision is made and the component that must record it.",
      "Bạn lập ma trận truy cập rồi lần theo một yêu cầu web và lượt tải tệp qua hai đường. Đánh dấu nơi ra từng quyết định và thành phần cần ghi lại."],
    ["Write your own cases in the format of the local sample and run node decisions.cjs. The last field is an observation from a fictional test, so leave it empty if you have only written the plan. Explain what a discrepancy would mean for the release.",
      "Bạn viết tình huống theo mẫu cục bộ rồi chạy node decisions.cjs. Trường cuối là quan sát từ phép thử giả định, bạn để trống nếu chỉ mới viết kế hoạch. Bạn giải thích chỗ lệch sẽ có ý nghĩa gì với lần phát hành."],
    ["Add a short handover for the next operator covering credential removal, a possible certificate change and an overdue log review. Use references to your matrix so the operator can find the relevant evidence without receiving a secret.",
      "Bạn thêm bàn giao ngắn cho người trực sau về thu hồi thông tin xác thực, khả năng đổi chứng chỉ và đợt xét log quá hạn. Dùng tham chiếu tới ma trận để người trực tìm được bằng chứng mà không phải nhận bí mật."]
  ],
  giai: [
    h("Check the access records", "Kiểm bản ghi truy cập"),
    chay(`const cases = JSON.parse('[["A","allow","allow"],["B","deny","allow"],["C","deny",""]]');
for (const [label, expected, observed] of cases) {
  if (!observed) console.log(label, "pending");
  else if (expected !== observed) console.log(label, "mismatch");
}`,
      `B mismatch
C pending`),
    p("The first row agrees with its prediction, so it produces no output. The second row shows a conflict and the third has no observation, which the script labels as pending. Try exchanging the last two values in the second row and see whether the report still draws your attention to the disagreement.",
      "Dòng đầu đúng dự đoán nên không in gì. Dòng hai có xung đột, dòng ba chưa có quan sát nên script đánh dấu đang chờ. Bạn thử đổi chỗ hai giá trị cuối của dòng hai rồi xem báo cáo còn báo chỗ lệch không."),
    h("Score your submission out of 20", "Tự chấm trên thang 20"),
    p("Award a point for each of the four named elements in a row when your worksheet explains the relevant decision. For a proposed test, include both the expected observation and a source for it before awarding that point.",
      "Bạn chấm một điểm cho mỗi yếu tố trong bốn yếu tố của một dòng khi bảng giải thích được quyết định liên quan. Với phép thử đề xuất, bạn cần có cả quan sát dự kiến và nguồn để lấy quan sát ấy trước khi chấm điểm."),
    bang([["Evidence to look for","Bằng chứng cần tìm"],["Points","Điểm"],["Your score","Bạn chấm"]],
      [["R2 tasks, API tasks, restricted scopes and denied operations","Việc R2, việc API, phạm vi hẹp và thao tác bị từ chối"],"4","…"],
      [["Credential owners, storage, rotation and revocation checks","Người quản lý thông tin xác thực, nơi lưu, xoay vòng và kiểm thu hồi"],"4","…"],
      [["Origin boundary, trust evidence, maintenance and recovery","Ranh giới origin, bằng chứng tin cậy, bảo trì và khôi phục"],"4","…"],
      [["Private storage, issuance checks, expiry and sharing risk","Kho riêng tư, kiểm trước cấp, hạn và rủi ro chia sẻ"],"4","…"],
      [["Administrative records, data evidence, gaps and handover","Bản ghi quản trị, bằng chứng dữ liệu, chỗ thiếu và bàn giao"],"4","…"])
  ],
  tuKiem: [
    [["Why record both kinds of tokens separately?",
      "Vì sao ghi riêng hai loại token?"],
     ["The storage task and the administrative task have different resources and consequences. Separate records let you review access and remove an integration without losing track of the other task.",
      "Việc lưu trữ và quản trị có tài nguyên cùng hậu quả khác nhau. Ghi riêng giúp bạn xét quyền và gỡ tích hợp mà vẫn theo dõi được việc còn lại."]],
    [["Which part of the web route does the browser observe?",
      "Trình duyệt quan sát phần nào của đường web?"],
     ["It sees its own connection to the web endpoint. Evidence for the next connection has to come from the systems involved in that part of the route.",
      "Nó thấy kết nối của mình tới điểm web. Bằng chứng cho kết nối tiếp theo phải đến từ hệ thống tham gia đoạn đường ấy."]],
    [["What does an expiry limit?",
      "Hạn dùng giới hạn điều gì?"],
     ["It limits the period during which the storage service can accept the signed request. Someone may already have saved a copy during that period.",
      "Nó giới hạn khoảng thời gian kho có thể chấp nhận yêu cầu có chữ ký. Ai đó có thể đã lưu bản sao trong thời gian ấy."]],
    [["What can you infer from a missing audit event?",
      "Bạn suy ra gì khi thiếu sự kiện kiểm toán?"],
     ["First establish that the log covers the action and the period you are investigating. Until then the absence leaves the question open.",
      "Bạn xác định trước log bao phủ thao tác và khoảng đang điều tra. Tới lúc đó việc thiếu sự kiện vẫn để câu hỏi bỏ ngỏ."]]
  ],
  phongVan: [
    [["How would you review an integration that no longer has an owner?",
      "Bạn review tích hợp không còn người phụ trách thế nào?"],
     ["“I’d find the tasks that depend on the identity and ask who can confirm they still run. Then I’d agree on a removal window and a way to verify that the old access has ended.”",
      "“Em tìm công việc phụ thuộc danh tính ấy và hỏi ai xác nhận được chúng còn chạy. Sau đó em thống nhất thời gian gỡ và cách xác minh quyền cũ đã hết.”"]],
    [["What would you show to support the origin design?",
      "Bạn đưa gì để bảo vệ đề xuất về origin?"],
     ["“I’d show my test matrix for the two connections and explain what each observation proves. If all I had was a mock decision, I’d label it that way and describe the test still needed on a real origin.”",
      "“Em đưa ma trận thử hai kết nối và giải thích mỗi quan sát chứng minh gì. Nếu chỉ có quyết định giả lập, em ghi rõ như vậy rồi mô tả phép thử còn cần trên origin thật.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-11-4-k3s-labflow", "11.4 — LabFlow on k3s", "11.4 — LabFlow trên k3s"),
  lien: [
    link("cloud-container-security", "ccs-3-2-url-ky", "Presigned URLs", "URL ký trước"),
    link("cloud-container-security", "ccs-1-4-nhat-ky-cloud", "Cloud audit logs", "Nhật ký kiểm toán cloud")
  ],
});
