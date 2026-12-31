import { bai, h, p, loi, soDo, chay, link, mau } from "./_chung.mjs";

export default bai({
  lead: ["In a practice session, a colleague explains why the LabFlow worker needs a restricted service account. When asked to find the binding that grants access, they spend the rest of the session looking in the wrong namespace. You’ll turn that gap between explanation and execution into a practice routine for the Certified Kubernetes Security Specialist exam.",
      "Trong buổi luyện, đồng nghiệp giải thích được vì sao worker LabFlow cần tài khoản dịch vụ hạn chế. Khi được nhờ tìm binding cấp quyền, người ấy lại mất cả buổi tìm nhầm namespace. Bạn sẽ biến khoảng cách giữa giải thích và thao tác thành lịch luyện cho kỳ thi Certified Kubernetes Security Specialist."],
  noiDung: [
    h("Start with the exam you can actually take", "Bắt đầu từ kỳ thi bạn có thể dự"),
    p("CKS is a practical Kubernetes security exam. The prerequisite to check first is the Certified Kubernetes Administrator exam, or CKA, which you need to have passed before taking CKS. Check the current eligibility language with the Linux Foundation before booking, especially if your earlier certificate has expired.",
      "CKS là kỳ thi thực hành về bảo mật Kubernetes. Điều kiện tiên quyết cần xem trước là kỳ thi Certified Kubernetes Administrator, gọi tắt CKA, mà bạn cần đã thi đỗ trước khi dự CKS. Bạn kiểm quy định hiện hành với Linux Foundation trước khi đăng ký, nhất là khi chứng chỉ trước đã hết hạn."),
    p("The relevant skill is working through a terminal under time pressure. A person can remember every resource name in a diagram and still struggle to locate a particular object, make a safe change and verify the result. Practise that sequence in a disposable environment with a clear stopping condition for each task.",
      "Kỹ năng cần luyện là làm việc qua terminal dưới áp lực thời gian. Một người có thể nhớ hết tên tài nguyên trong sơ đồ mà vẫn khó tìm đối tượng cụ thể, thay đổi an toàn và xác minh kết quả. Bạn tập chuỗi ấy trong môi trường thử bỏ được, với điều kiện dừng rõ ràng cho từng việc."),
    p("Check the current curriculum and candidate handbook before you build a study plan. They tell you which topics to prepare for and which references are permitted during the exam. Make your own drills from the objectives and keep them separate from any assessment material that is subject to confidentiality.",
      "Bạn xem đề cương và sổ tay thí sinh hiện hành trước khi lập kế hoạch học. Hai tài liệu cho biết chủ đề cần chuẩn bị và tài liệu nào được phép dùng trong kỳ thi. Bạn tự tạo bài luyện từ mục tiêu rồi giữ riêng với mọi nội dung đánh giá thuộc diện bảo mật."),
    h("Set up a practice session", "Chuẩn bị buổi luyện"),
    p("The local exercise below uses synthetic JSON and a terminal, so it costs nothing to run. A certification booking, a simulator subscription or a rented cluster can involve fees, so check the terms before buying anything. If you use a disposable cluster of your own, remove the practice resources, storage and any rented machines when you finish.",
      "Bài dưới dùng JSON giả và terminal nên chạy không tốn tiền. Đăng ký chứng chỉ, thuê trình mô phỏng hay cụm máy có thể tốn phí, bạn xem điều khoản trước khi mua. Nếu dùng cụm thử riêng thì cuối buổi bạn dọn tài nguyên luyện, ổ lưu trữ và máy thuê nếu có."),
    p("The course outline mentions killer.sh as a simulator bundled with exam registration. Confirm whether your purchase includes access, how long it lasts and what starts the clock before opening a session. When you use a simulator, keep a private list of skills that slowed you down and practise them again with your own examples.",
      "Khung khoá nhắc tới killer.sh như trình mô phỏng đi kèm đăng ký thi. Bạn xác nhận gói mua có kèm quyền dùng không, dùng được bao lâu và thao tác nào bắt đầu tính giờ trước khi mở phiên. Khi dùng mô phỏng, bạn ghi riêng kỹ năng làm mình chậm rồi luyện lại bằng ví dụ tự tạo."),
    soDo("Q[Read the task] --> C[Confirm context]\n  C --> I[Inspect current state]\n  I --> D[Make a focused change]\n  D --> V[Verify and record]",
      "Q[Đọc yêu cầu] --> C[Xác nhận context]\n  C --> I[Xem trạng thái hiện tại]\n  I --> D[Sửa đúng phạm vi]\n  D --> V[Kiểm lại và ghi nhận]"),
    h("Practise the parts in a useful order", "Luyện từng phần theo thứ tự hữu ích"),
    p("Start with cluster setup. In a practice environment, identify the context, the namespace and the node that owns the configuration you need to inspect. Write down which component makes the decision in your task, because changing the worker’s configuration cannot repair a permission granted by the API server.",
      "Bạn bắt đầu từ thiết lập cụm. Trong môi trường luyện, bạn xác định context, namespace và node giữ cấu hình cần xem. Bạn ghi thành phần nào ra quyết định trong bài vì đổi cấu hình node xử lý không sửa được quyền do API server cấp."),
    p("For cluster and system hardening, practise explaining why a control exists before you touch it. A service account binding concerns access to Kubernetes objects, while a host setting affects the system that runs the workloads. Choose a small task in each layer and define a check that would catch an unintended effect on another service.",
      "Khi siết cụm và hệ thống, bạn tập giải thích vì sao cần kiểm soát trước khi sửa. Binding của tài khoản dịch vụ liên quan quyền với đối tượng Kubernetes, còn thiết lập host ảnh hưởng hệ thống chạy workload. Bạn chọn việc nhỏ ở từng lớp rồi đặt phép kiểm để phát hiện ảnh hưởng ngoài ý muốn tới dịch vụ khác."),
    p("Next, reduce the permissions and network paths a workload needs. For the LabFlow worker, write a test that shows it can still read the schedule, and another that checks a request outside its job. If the legitimate request fails, you have a reason to investigate the change before moving on.",
      "Tiếp theo bạn giảm quyền và đường mạng tới mức workload cần. Với worker LabFlow, bạn viết phép thử cho thấy nó còn đọc được lịch và một phép thử cho yêu cầu ngoài công việc. Nếu yêu cầu hợp lệ thất bại, bạn có lý do xem lại thay đổi trước khi đi tiếp."),
    p("Supply chain security follows an image from the build to the workload that runs it. Practise matching the approved image identity with the object submitted to the cluster, then decide what evidence you would seek if verification failed. For monitoring and runtime security, take a simulated alert and identify the workload, time and action you would investigate first.",
      "Bảo mật chuỗi cung ứng theo image từ lúc dựng tới workload chạy nó. Bạn tập đối chiếu danh tính image đã duyệt với đối tượng gửi tới cụm rồi chọn bằng chứng cần tìm nếu xác minh thất bại. Với giám sát và bảo mật runtime, bạn lấy cảnh báo giả rồi xác định workload, thời điểm và thao tác cần điều tra trước."),
    loi("A learner starts editing the first object with a familiar name because the clock is running. The check still fails in the target namespace, and a second workload now has an unintended change. Spend a few seconds confirming the target and keep the original definition for comparison.",
      "Người học sửa ngay đối tượng đầu tiên có tên quen vì đồng hồ đang chạy. Phép kiểm vẫn trượt trong namespace đích, còn workload thứ hai lại bị đổi ngoài ý muốn. Bạn dành vài giây xác nhận đích và giữ định nghĩa gốc để đối chiếu."),
    h("Read a small part of the object", "Đọc một phần đối tượng"),
    mau('yaml', `metadata:
  name: reminders
  namespace: test
spec:
  serviceAccountName: worker`),
    p("This is a fragment of a Pod manifest for the drill. The metadata section gives the object’s name and namespace on the next two lines. The specification begins on the fourth line and names the service account that the Pod uses on the fifth.",
      "Đây là đoạn trích manifest Pod dùng để luyện. Phần metadata cho biết tên và namespace của đối tượng ở hai dòng tiếp theo. Đặc tả bắt đầu từ dòng bốn và nêu tài khoản dịch vụ Pod dùng ở dòng năm."),
    p("The important distinction here is between the name of the Pod and the name of the account. Look for the account in your permissions report and match its namespace before interpreting its grants. That gives you a repeatable way to start the task even when the workload name changes.",
      "Chỗ cần phân biệt ở đây là tên Pod và tên tài khoản. Bạn tìm tài khoản trong báo cáo quyền rồi đối chiếu namespace trước khi diễn giải quyền cấp. Nhờ vậy bạn có cách bắt đầu lặp lại được ngay cả khi tên workload thay đổi."),
    h("An original practice prompt", "Một câu luyện tự soạn"),
    p("A release job can update the reminder worker in the test namespace. A teammate asks you to remove that permission from the runtime account while preserving the release job’s access. Before writing anything, describe the two identities, the grant you need to inspect and one observation that would tell you the change had gone too far.",
      "Job phát hành được cập nhật worker nhắc lịch trong namespace thử. Đồng đội nhờ bạn bỏ quyền ấy khỏi tài khoản runtime nhưng giữ quyền cho job phát hành. Trước khi viết gì, bạn mô tả hai danh tính, quyền cấp cần xem và một quan sát cho biết mình đã siết quá tay."),
    p("Put a time beside each stage of your attempt. If selecting the target took longer than checking the result, make a new drill with two similarly named workloads and repeat it the next day. If verification took most of the time, practise defining the expected result before making the change.",
      "Bạn ghi thời gian cạnh mỗi giai đoạn làm bài. Nếu chọn đích lâu hơn kiểm kết quả, bạn tạo bài mới với hai workload tên gần nhau rồi làm lại hôm sau. Nếu xác minh chiếm phần lớn thời gian, bạn tập định nghĩa kết quả mong đợi trước khi sửa.")
  ],
  may: true, phut: 30,
  viec: [
    ["Save the local exercise as roles.cjs. Set a ten-minute timer and read the JSON records without running the program. Each record gives the namespace, identity and allowed action in a simplified permission report. Predict which record conflicts with the practice prompt.",
      "Bạn lưu bài cục bộ thành roles.cjs. Đặt hẹn giờ mười phút rồi đọc các bản ghi JSON trước khi chạy. Mỗi bản ghi có namespace, danh tính và thao tác được phép trong báo cáo quyền giản lược. Bạn dự đoán bản ghi nào trái với đề luyện."],
    ["Run node roles.cjs, then make the smallest change to the sample that satisfies the stated requirement. Run again and explain why the program still reports a separate observation about the release identity.",
      "Bạn chạy node roles.cjs rồi sửa tối thiểu mẫu để đạt yêu cầu. Chạy lại và giải thích vì sao chương trình vẫn báo riêng một quan sát về danh tính phát hành."],
    ["Spend the rest of the session adding a case in which the release job has lost its access. Write a second check to detect that loss, then record how long it took you to notice the difference between the two namespaces.",
      "Bạn dành phần còn lại thêm tình huống job phát hành mất quyền. Viết phép kiểm thứ hai phát hiện việc mất quyền ấy rồi ghi bạn mất bao lâu để nhận ra hai namespace khác nhau."]
  ],
  giai: [
    chay(`const grants = JSON.parse(\`[
  ["test", "release", "update"],
  ["test", "worker", "update"],
  ["demo", "worker", "read"]
]\`);
for (const [space, identity, action] of grants) {
  if (space !== "test" || action !== "update") continue;
  console.log(identity, identity === "worker" ? "review grant" : "keep grant");
}`,
      `release keep grant
worker review grant`),
    p("The first comparison limits the drill to the target namespace and the second selects the action in question. The release record matches the requirement, while the worker record asks for review. Remove the worker’s update row in the test namespace and the release observation remains.",
      "Phép so đầu giới hạn bài vào namespace đích, phép so thứ hai chọn thao tác đang xét. Dòng release đúng yêu cầu, còn dòng worker cần xem lại. Bạn bỏ dòng update của worker ở namespace thử thì quan sát về release vẫn còn."),
    p("The loop reports only grants that exist. If the release grant disappears, it needs a separate check for the required row, such as a search with the array method some. In a real cluster, inspect all relevant bindings and verify effective access because this model contains only the simplified report.",
      "Vòng lặp chỉ báo quyền đang có. Nếu quyền release biến mất thì cần phép kiểm riêng tìm dòng bắt buộc, chẳng hạn dùng phương thức some của mảng. Với cụm thật, bạn xem mọi binding liên quan rồi kiểm quyền có hiệu lực vì mô hình chỉ có báo cáo giản lược.")
  ],
  tuKiem: [
    [["What should you confirm before booking CKS?",
      "Bạn cần xác nhận gì trước khi đăng ký CKS?"],
     ["Check the current CKA prerequisite and the terms for your registration. The official candidate information is the place to resolve doubts about eligibility or simulator access.",
      "Bạn kiểm điều kiện CKA và điều khoản đăng ký hiện hành. Thông tin thí sinh chính thức là nơi giải đáp thắc mắc về tư cách dự thi hay quyền dùng mô phỏng."]],
    [["Why practise selecting a namespace?",
      "Vì sao tập chọn namespace?"],
     ["Two objects can have the same name in different namespaces. A successful change to the wrong object leaves the task unfinished and introduces another problem.",
      "Hai đối tượng có thể trùng tên ở hai namespace. Sửa thành công nhầm đối tượng vừa bỏ dở việc vừa tạo lỗi khác."]],
    [["What does a silent permission check mean here?",
      "Phép kiểm quyền im lặng có nghĩa gì trong bài này?"],
     ["The loop found no matching grant in the input. It cannot establish that the release job still has its required rights without a separate positive check.",
      "Vòng lặp không thấy quyền khớp trong đầu vào. Nó không chứng minh job phát hành còn quyền cần thiết nếu thiếu phép kiểm dương riêng."]],
    [["How would you practise runtime monitoring?",
      "Bạn luyện giám sát runtime thế nào?"],
     ["Start with an invented alert and connect it to an identity, workload and time. Then choose the records that would help distinguish an expected action from an incident.",
      "Bạn bắt đầu với cảnh báo tự tạo rồi nối với danh tính, workload và thời điểm. Sau đó chọn bản ghi giúp phân biệt hành động dự kiến với sự cố."]]
  ],
  phongVan: [
    [["How do you prepare for practical security work?",
      "Bạn chuẩn bị cho việc bảo mật thực hành thế nào?"],
     ["“I practise finding the target, making a small change and verifying both the intended effect and the service behavior. In the local exercise I used a simplified report to check two identities in the same namespace.”",
      "“Em tập tìm đích, sửa một chỗ nhỏ rồi kiểm cả tác dụng mong đợi và hành vi dịch vụ. Trong bài cục bộ em dùng báo cáo giản lược để kiểm hai danh tính cùng namespace.”"]],
    [["Have you worked with real clusters?",
      "Bạn đã làm với cụm thật chưa?"],
     ["“So far my evidence here is from a local model. I can walk you through the permission check and explain what I’d verify in the cluster before changing a binding.”",
      "“Tới giờ bằng chứng em có ở đây là từ mô hình cục bộ. Em có thể trình bày phép kiểm quyền rồi giải thích sẽ xác minh gì trong cụm trước khi đổi binding.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-12-2-aws-security", "12.2 — AWS security scenarios", "12.2 — Tình huống bảo mật AWS"),
  lien: [
    link("kubernetes", "k8s-8-1-rbac", "RBAC and service accounts", "RBAC và tài khoản dịch vụ"),
    link("cloud-container-security", "ccs-7-3-rbac-sau", "Auditing permissions", "Kiểm quyền truy cập")
  ],
});
