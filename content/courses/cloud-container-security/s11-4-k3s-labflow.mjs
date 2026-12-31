import { bai, h, p, loi, soDo, chay, link, bang } from "./_chung.mjs";

export default bai({
  lead: ["LabFlow is moving its reminder worker to a fictional k3s cluster. The worker must read a schedule and send a notification, and the team wants to know what would happen if someone tried to deploy an unapproved image. Your task is to specify the workload, its permitted connections and the evidence that would reach the operator.",
      "LabFlow đang chuyển worker nhắc lịch sang cụm k3s giả định. Worker cần đọc lịch rồi gửi thông báo, đội muốn biết chuyện gì xảy ra nếu có người định triển khai image chưa duyệt. Bạn sẽ đặc tả workload, các kết nối được phép và bằng chứng mà người trực sẽ nhận."],
  noiDung: [
    h("Plan a local review", "Lập kế hoạch review cục bộ"),
    p("This exercise uses local files and fictional data. A rented server, a cloud service or a retained volume can generate charges even after a test ends, so keep the project offline. At the end, keep your sanitized notes and remove the disposable test files you created in your own workspace.",
      "Bài thực hành dùng tệp cục bộ và dữ liệu giả. Máy thuê, dịch vụ cloud hay ổ đĩa còn giữ có thể phát sinh phí cả sau lượt thử, nên bạn làm dự án ngoại tuyến. Cuối buổi, bạn giữ ghi chú đã lọc thông tin nhạy cảm và xoá các tệp thử tạm do mình tạo trong thư mục riêng."),
    p("Use your own fictional namespace and a local copy of the manifests. If you already have a disposable cluster, record its context and the components you can test before making any changes. Keep your own test resources separate, and remove the namespace and any cluster-wide resources you created for the exercise when you finish.",
      "Bạn dùng namespace giả riêng và bản manifest trên máy. Nếu đã có cụm thử bỏ được, bạn ghi context và các thành phần có thể kiểm trước khi sửa. Bạn tách tài nguyên thử riêng, cuối buổi xoá namespace và tài nguyên toàn cụm do bạn tạo cho bài tập."),
    p("The deliverable is a workload design and a set of review cases. A local JSON exercise can help check the completeness of those cases, and you can use it even if your machine has no Kubernetes installation. Keep proposed observations distinct from the ones you actually collected.",
      "Sản phẩm cần nộp là thiết kế workload và bộ tình huống review. Bài JSON trên máy giúp kiểm độ đầy đủ của tình huống và dùng được cả khi máy chưa cài Kubernetes. Bạn ghi rõ đâu là quan sát dự kiến, đâu là điều đã thu được thật."),
    h("Who can change the worker?", "Ai được đổi worker?"),
    p("The release job updates the reminder workload and the service runs under its own identity. A support engineer needs to read a status report but rarely changes anything. Describe what each identity needs to do, the namespace where it may do it and a request you expect the cluster to refuse.",
      "Job phát hành cập nhật workload nhắc lịch, dịch vụ chạy với danh tính riêng. Kỹ sư hỗ trợ cần đọc báo cáo trạng thái nhưng hiếm khi thay đổi gì. Bạn mô tả mỗi danh tính cần làm gì, được làm trong namespace nào và một yêu cầu dự kiến cụm sẽ từ chối."),
    p("Role-based access control, or RBAC, grants permissions by linking an identity to a role. Prepare the relevant role and binding descriptions and explain how you would verify effective permissions. Include a review of any indirect authority that follows from the ability to change a workload’s specification.",
      "Điều khiển truy cập theo vai trò, gọi là RBAC, cấp quyền bằng cách nối danh tính với vai trò. Bạn chuẩn bị mô tả role và binding liên quan rồi giải thích cách xác minh quyền có hiệu lực. Bạn xem cả quyền gián tiếp nảy sinh từ khả năng đổi đặc tả workload."),
    h("Which connections must survive?", "Kết nối nào phải còn hoạt động?"),
    p("The worker receives a schedule from an internal service and sends a reminder through a separate relay. The team also needs health observations and a way to resolve service names. Extend the diagram to show the direction of each connection and the identities at both ends.",
      "Worker nhận lịch từ dịch vụ nội bộ rồi gửi lời nhắc qua nơi chuyển tiếp riêng. Đội cũng cần quan sát tình trạng và phân giải tên dịch vụ. Bạn mở rộng sơ đồ để thể hiện chiều của mỗi kết nối và danh tính ở hai đầu."),
    soDo("R[Release job] --> K[Cluster API]\n  K --> W[Reminder worker]\n  W --> S[Schedule service]\n  W --> M[Notification relay]",
      "R[Job phát hành] --> K[API cụm]\n  K --> W[Worker nhắc lịch]\n  W --> S[Dịch vụ lịch]\n  W --> M[Nơi chuyển tiếp thông báo]"),
    p("A NetworkPolicy describes which traffic selected Pods can receive or send when the network implementation supports enforcement. Begin with default deny for both directions and document the exceptions your model needs. For every permitted path, name the source, destination and purpose, then choose a nearby path you expect to remain blocked.",
      "NetworkPolicy mô tả lưu lượng các Pod được chọn có thể nhận hay gửi khi lớp mạng hỗ trợ thực thi. Bạn bắt đầu từ mặc định chặn cả hai chiều rồi ghi ngoại lệ mô hình cần. Với từng đường được phép, bạn nêu nguồn, đích và mục đích rồi chọn một đường gần đó dự kiến vẫn bị chặn."),
    loi("A reviewer sees a NetworkPolicy object and assumes the cluster enforces it. A missing enforcement component can leave the application reachable in ways the diagram rules out. Record the network implementation you would verify and design a test that can distinguish isolation from a broken destination.",
      "Người review thấy đối tượng NetworkPolicy rồi tưởng cụm đã thực thi. Thiếu thành phần thực thi có thể khiến ứng dụng vẫn truy cập được qua đường mà sơ đồ loại trừ. Bạn ghi lớp mạng cần xác minh rồi thiết kế phép thử phân biệt cô lập với việc đích bị hỏng."),
    h("Define what may start", "Quy định thứ được phép chạy"),
    p("The application is a Spring Boot service packaged on a distroless Java base, which provides the runtime and a small set of supporting files. Require a non-root process and document the writable locations Java needs in your design. Specify how the team would diagnose a startup problem when the application image contains no interactive shell.",
      "Ứng dụng Spring Boot được đóng gói trên nền distroless Java, nơi cung cấp runtime và một số ít tệp hỗ trợ. Bạn yêu cầu tiến trình chạy bằng tài khoản thường rồi ghi nơi Java cần quyền ghi trong thiết kế. Bạn nêu cách đội chẩn đoán lỗi khởi động khi image ứng dụng không có shell tương tác."),
    p("Use the restricted Pod Security profile as a requirement for the namespace. Review your workload against the profile for the cluster version and include the behavior you expect for a Pod that violates it. Explain how you would examine the result for a deployment that creates Pods on the user’s behalf.",
      "Bạn lấy profile Pod Security restricted làm yêu cầu cho namespace. Bạn so workload với profile của phiên bản cụm rồi ghi hành vi dự kiến khi Pod vi phạm. Bạn giải thích cách xem kết quả với Deployment tạo Pod thay người dùng."),
    p("Design a Kyverno admission rule that rejects unsigned images. Admission is the stage where the cluster evaluates a request before accepting the object. Specify whose signature counts, how you identify the image and what happens if the verification service is unavailable.",
      "Bạn thiết kế luật admission bằng Kyverno để từ chối image chưa ký. Admission là giai đoạn cụm xét yêu cầu trước khi nhận đối tượng. Bạn ghi chữ ký của ai được công nhận, cách nhận diện image và chuyện gì xảy ra nếu dịch vụ xác minh không dùng được."),
    h("What would wake the operator?", "Điều gì khiến người trực phải thức?"),
    p("Falco observes runtime events and can raise an alert when a rule matches. Write a requirement for an alert about a shell starting in a Pod, with a harmless simulated event for review. State what context the operator needs and how you would distinguish a maintenance session from an unexpected event.",
      "Falco quan sát sự kiện lúc chạy và có thể cảnh báo khi khớp luật. Bạn viết yêu cầu cảnh báo khi shell khởi động trong Pod, kèm sự kiện giả lập vô hại để review. Bạn nêu bối cảnh người trực cần và cách phân biệt phiên bảo trì với sự kiện bất ngờ."),
    h("Your worksheet", "Bảng để bạn điền"),
    bang([["Control and scope","Kiểm soát và phạm vi"],["Test case","Tình huống thử"],["Expected event","Sự kiện dự kiến"],["Evidence or gap","Bằng chứng hoặc chỗ thiếu"],["Owner","Người phụ trách"]],
      ["…","…","…","…","…"],
      ["…","…","…","…","…"]),
    p("Use one row for each permitted or denied request and each alert case. Include the source of the observation so a reviewer can tell a decision made before startup from a signal seen while the application was running.",
      "Bạn dùng một dòng cho từng yêu cầu được phép hay bị từ chối và từng tình huống cảnh báo. Ghi nguồn quan sát để người review phân biệt quyết định trước khởi động với tín hiệu lúc ứng dụng chạy.")
  ],
  may: true, phut: 40, duAn: true,
  viec: [
    ["Spend the first half of the session on identity, network paths and the Pod specification. Use the service requirements to justify each exception and keep an unanswered question for anything your model cannot establish.",
      "Bạn dành nửa buổi đầu cho danh tính, đường mạng và đặc tả Pod. Dùng yêu cầu dịch vụ để giải thích từng ngoại lệ và giữ câu hỏi mở cho điều mô hình chưa xác định được."],
    ["Save the sample as coverage.cjs and run node coverage.cjs with your own categories. The two numbers record how many positive and negative test cases you designed. Add a category for runtime alerts and explain what a negative case means for that category.",
      "Bạn lưu mẫu thành coverage.cjs rồi chạy node coverage.cjs với nhóm do mình đặt. Hai số ghi số tình huống thử dương và âm đã thiết kế. Bạn thêm nhóm cảnh báo runtime rồi giải thích tình huống âm có nghĩa gì với nhóm ấy."],
    ["Submit the proposed policies and a short incident note for the operator who receives an alert. Explain which observations would call for more investigation and which evidence you would preserve before making changes to the workload.",
      "Bạn nộp chính sách đề xuất và ghi chú ngắn cho người nhận cảnh báo. Bạn giải thích quan sát nào cần điều tra thêm và bằng chứng nào nên giữ trước khi đổi workload."]
  ],
  giai: [
    h("Check the test coverage", "Kiểm độ bao phủ phép thử"),
    chay(`const cases = JSON.parse('{"A":[1,1],"B":[2,0],"C":[0,1]}');
for (const [name, counts] of Object.entries(cases)) {
  const [positive, negative] = counts;
  if (!positive) console.log(name, "missing positive case");
  if (!negative) console.log(name, "missing negative case");
}`,
      `B missing negative case
C missing positive case`),
    p("The keys stand for categories you choose, and the first and second counters describe different kinds of tests. A zero triggers the corresponding message, so the result points you toward a missing case. Look at the individual test descriptions before deciding whether two tests really exercise different behavior.",
      "Khoá đại diện các nhóm do bạn chọn, bộ đếm thứ nhất và thứ hai mô tả hai loại phép thử. Số không kích hoạt thông báo tương ứng nên kết quả chỉ bạn tới tình huống còn thiếu. Bạn xem từng mô tả trước khi quyết định hai phép thử có thực sự kiểm hai hành vi khác nhau không."),
    h("Score your submission out of 20", "Tự chấm trên thang 20"),
    p("Award one point for each of the four elements in a row that appears in your design with a clear purpose. Give credit for a test plan when it explains what to observe and how the result would affect a decision.",
      "Bạn chấm một điểm cho mỗi yếu tố trong bốn yếu tố của một dòng có mục đích rõ trong thiết kế. Kế hoạch thử được tính điểm khi giải thích cần quan sát gì và kết quả ảnh hưởng quyết định thế nào."),
    bang([["Evidence to look for","Bằng chứng cần tìm"],["Points","Điểm"],["Your score","Bạn chấm"]],
      [["Identities, scoped roles, bindings and effective permission tests","Danh tính, role có phạm vi, binding và thử quyền có hiệu lực"],"4","…"],
      [["Default isolation, required paths, name resolution and enforcement evidence","Cô lập mặc định, đường cần thiết, phân giải tên và bằng chứng thực thi"],"4","…"],
      [["Java runtime, process identity, writable paths and restricted profile review","Runtime Java, danh tính tiến trình, đường ghi và review profile restricted"],"4","…"],
      [["Signer identity, image identity, refusal case and unavailable verifier","Danh tính bên ký, danh tính image, trường hợp từ chối và bộ xác minh gián đoạn"],"4","…"],
      [["Alert requirement, simulated event, context and operator response","Yêu cầu cảnh báo, sự kiện giả lập, bối cảnh và phản ứng người trực"],"4","…"])
  ],
  tuKiem: [
    [["Which identity matters when the worker calls the API?",
      "Danh tính nào quan trọng lúc worker gọi API?"],
     ["Review the identity the worker actually presents to the cluster. The release job can have a different role because it performs different operations.",
      "Bạn xem danh tính worker thực sự trình với cụm. Job phát hành có thể có role khác vì thực hiện thao tác khác."]],
    [["What does a blocked connection establish?",
      "Kết nối bị chặn chứng minh điều gì?"],
     ["It establishes that the request failed under the tested conditions. You need a working comparison path to attribute the failure to isolation.",
      "Nó cho thấy yêu cầu thất bại trong điều kiện đã thử. Bạn cần đường đối chiếu hoạt động để quy nguyên nhân cho việc cô lập."]],
    [["Why identify a signer in the policy?",
      "Vì sao xác định bên ký trong chính sách?"],
     ["The team needs a basis for trusting the release. A signature from an unrelated identity gives no assurance that the team approved the image.",
      "Đội cần căn cứ để tin bản phát hành. Chữ ký của danh tính không liên quan không đảm bảo đội đã duyệt image."]],
    [["What does a runtime alert tell you?",
      "Cảnh báo runtime cho bạn biết gì?"],
     ["It tells you that a monitored event matched a rule. The surrounding context helps you decide whether the event was expected and what to investigate.",
      "Nó cho biết sự kiện được theo dõi khớp luật. Bối cảnh giúp bạn quyết định sự kiện có nằm trong dự kiến và cần điều tra gì."]]
  ],
  phongVan: [
    [["How would you explain your network test plan?",
      "Bạn giải thích kế hoạch thử mạng thế nào?"],
     ["“I’d show the request the worker needs and the request that should fail. I’d also check that the destination was healthy at the time so the team could interpret the failed connection.”",
      "“Em đưa yêu cầu worker cần và yêu cầu phải thất bại. Em cũng kiểm đích có hoạt động lúc đó không để đội diễn giải được kết nối thất bại.”"]],
    [["How would you discuss an alert you simulated?",
      "Bạn nói về cảnh báo giả lập thế nào?"],
     ["“I’d describe it as a simulated event and show what the operator would receive. I’d then explain how I’d verify the rule and alert delivery in a disposable cluster.”",
      "“Em sẽ nói rõ đó là sự kiện giả lập rồi đưa nội dung người trực sẽ nhận. Sau đó em giải thích cách kiểm luật và đường chuyển cảnh báo trong cụm thử bỏ được.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-11-5-bao-cao", "11.5 — The security review", "11.5 — Buổi review bảo mật"),
  lien: [
    link("cloud-container-security", "ccs-8-2-network-policy", "Network isolation", "Cô lập mạng"),
    link("cloud-container-security", "ccs-9-1-falco", "Runtime events with Falco", "Sự kiện runtime với Falco")
  ],
});
