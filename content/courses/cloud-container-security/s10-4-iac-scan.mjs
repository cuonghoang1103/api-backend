import { bai, h, p, loi, soDo, chay, link, mau } from "./_chung.mjs";
export default bai({
  lead: ["LabFlow’s archive is private again, and a developer is about to merge a change to the reminder service. The same change updates a shared Terraform module, so the next deployment might undo the repair. You’ll trace the proposed change from source to rendered configuration and design a decision that catches the regression before it reaches customers.",
      "Kho lưu trữ LabFlow đã riêng tư trở lại, một lập trình viên sắp gộp thay đổi cho dịch vụ nhắc lịch. Thay đổi ấy cũng cập nhật module Terraform dùng chung nên lần triển khai tới có thể làm mất bản sửa. Bạn sẽ lần từ mã nguồn tới cấu hình đã dựng và thiết kế cách chặn lỗi tái diễn trước khi ảnh hưởng khách hàng."],
  noiDung: [
    h("What changed for the customer?", "Điều gì thay đổi với khách hàng?"),
    p("Infrastructure as code, or IaC, lets you describe infrastructure in files and review the proposed changes alongside application code. The <a href=\"/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat\">Infrastructure as Code course</a> covers the mechanics of scanning Terraform, and <a href=\"/courses/devsecops/learn?lessonSlug=dso-5-3-iac\">DevSecOps</a> shows how to run checks in a pipeline. Both lessons are linked here. Now consider what happens when several environments share the same source.",
      "Hạ tầng dưới dạng mã, gọi là IaC, cho phép mô tả hạ tầng trong tệp và duyệt thay đổi cùng mã ứng dụng. Khoá <a href=\"/courses/infrastructure-as-code/learn?lessonSlug=iac-10-3-bao-mat\">Infrastructure as Code</a> dạy cách quét Terraform, còn <a href=\"/courses/devsecops/learn?lessonSlug=dso-5-3-iac\">DevSecOps</a> chỉ cách chạy kiểm tra trong pipeline. Bạn có thể mở hai bài ở đây. Giờ ta xét chuyện phát sinh khi nhiều môi trường dùng chung nguồn."),
    p("A reviewer sees a single change to a default value in a module. The test environment supplies its own value, so its plan looks unchanged. The live archive inherits the new default and a different plan now proposes a policy change for the very data the team just protected.",
      "Người review thấy đúng một giá trị mặc định trong module bị đổi. Môi trường thử có giá trị riêng nên bản kế hoạch trông vẫn như cũ. Kho đang dùng lại nhận mặc định mới, thế là bản kế hoạch khác đề xuất đổi chính sách cho đúng dữ liệu đội vừa bảo vệ."),
    p("A <strong>plan</strong> describes what Terraform proposes to change with particular inputs and a particular view of the existing infrastructure. Ask for the plan for each affected environment, with the module release and input set identified. Protect the plan as carefully as the state it draws on because both can contain sensitive values.",
      "Bản <strong>plan</strong> mô tả Terraform định đổi gì với bộ đầu vào cụ thể và cách nó nhìn hạ tầng hiện có. Bạn yêu cầu plan cho từng môi trường chịu ảnh hưởng, ghi rõ bản module và bộ đầu vào. Hãy bảo vệ plan kỹ như dữ liệu trạng thái mà nó dựa vào vì cả hai có thể chứa giá trị nhạy cảm."),
    h("Read the object that will reach the cluster", "Đọc đối tượng sắp tới cụm"),
    p("Kubernetes templates have a similar problem. A chart can look safe until the release process combines it with environment values and produces a manifest, the description of the object submitted to the API server. Rendering means doing that combination ahead of time so you can inspect the actual fields the deployment will send.",
      "Mẫu Kubernetes có vấn đề tương tự. Chart có thể trông an toàn cho tới khi quy trình phát hành ghép nó với giá trị riêng của môi trường để tạo manifest, tức bản mô tả đối tượng gửi tới API server. Dựng trước, gọi là rendering, giúp bạn xem chính các trường mà bản triển khai sẽ gửi."),
    mau('yaml', `template:
  spec:
    serviceAccountName: reminders
    automountServiceAccountToken: true
    containers:
      - name: sender
        image: labflow/reminders:demo`),
    p("This fragment is for reading only and has not been applied to a cluster. The first line opens the Deployment’s Pod template, and the second introduces the specification the controller will use for each new Pod. The third selects the reminders service account, and the fourth explicitly asks Kubernetes to mount its token so the process can authenticate to the API.",
      "Đoạn trích này dùng để đọc hiểu, chưa chạy trên cụm. Dòng đầu mở mẫu Pod của Deployment, dòng hai bắt đầu đặc tả mà bộ điều khiển sẽ dùng cho mỗi Pod mới. Dòng ba chọn service account reminders, dòng bốn yêu cầu Kubernetes tự gắn token để tiến trình xác thực với API."),
    p("The containers section then names the sender and identifies its image on the last line. The sender only delivers reminders, so why give it a credential to query Kubernetes? LabFlow expects the token setting to be false, and simply deleting the line could leave the token mounted.",
      "Phần containers tiếp theo đặt tên sender rồi chỉ image ở dòng cuối. Sender chỉ gửi lời nhắc, vậy cấp thông tin xác thực để truy vấn Kubernetes làm gì? LabFlow muốn thiết lập token là false, còn chỉ xoá dòng ấy thì token vẫn có thể được gắn."),
    p("A token alone says little about what the job could do. Check the bindings for the service account and the permissions they grant, including any that extend across namespaces. If the account can read sensitive objects, the misplaced credential matters much more than a cosmetic difference between templates.",
      "Chỉ nhìn token thì khó biết job làm được gì. Bạn kiểm các liên kết cấp quyền cho service account, kể cả quyền vượt qua namespace. Nếu tài khoản đọc được đối tượng nhạy cảm thì việc cấp nhầm thông tin xác thực đáng lo hơn nhiều so với khác biệt hình thức giữa các mẫu."),
    p("The same question comes up when a service changes its network policy. An unchanged policy can select a different set of Pods after the developer edits a label in the template. Compare the labels on the rendered Pods with the selectors in every relevant policy and check which paths the combined rules allow.",
      "Câu hỏi tương tự nảy sinh khi dịch vụ đổi chính sách mạng. Chính sách giữ nguyên vẫn có thể chọn nhóm Pod khác sau khi lập trình viên sửa nhãn trong mẫu. Bạn so nhãn trên Pod đã dựng với bộ chọn trong mọi chính sách liên quan rồi xem các luật kết hợp cho phép đường nào."),
    p("For example, the reminder service may have permission to contact a mail relay while the booking service may reach the database. If both workloads end up with the booking label, the reminder job could gain a route to the database. A review of the policy file alone would miss the change in membership, so include dependent objects in the review even when their source files are untouched.",
      "Ví dụ dịch vụ nhắc lịch được phép liên lạc với nơi chuyển tiếp thư còn dịch vụ đặt phòng được tới cơ sở dữ liệu. Nếu cả hai cùng mang nhãn đặt phòng, job nhắc lịch có thể có thêm đường tới cơ sở dữ liệu. Chỉ xem tệp chính sách sẽ bỏ sót việc đổi thành viên, nên bạn đưa cả đối tượng phụ thuộc vào đợt review dù tệp nguồn của chúng không đổi."),
    h("Which evidence belongs in CI?", "Nên đưa bằng chứng nào vào CI?"),
    p("Checkov can inspect Terraform configuration, while Kubescape focuses on Kubernetes. If you followed an older example using tfsec, its own README explains that the work has moved into Trivy and recommends switching to <code>trivy config</code>. For a new project, start there and test the rules against a safe manifest and one with the unwanted token setting.",
      "Checkov có thể kiểm cấu hình Terraform, còn Kubescape tập trung vào Kubernetes. Nếu bạn làm theo ví dụ cũ dùng tfsec, chính README của công cụ cho biết nó đã nhập vào Trivy và khuyên chuyển sang <code>trivy config</code>. Với dự án mới, bạn bắt đầu từ đó rồi thử luật trên một manifest an toàn và một bản có thiết lập token không mong muốn."),
    p("What if CI turns green for both files? Trivy exits with status 0 by default even when it finds issues, so add <code>--exit-code 1</code> to stop on findings. For Kubescape set <code>--compliance-threshold</code> or <code>--severity-threshold</code> to define the cutoff, while Checkov returns an error for failed checks unless you enable <code>--soft-fail</code>. These options are for reading only and haven’t been run here.",
      "Nếu CI xanh với cả hai tệp thì sao? Trivy mặc định thoát 0 dù có phát hiện, nên bạn thêm <code>--exit-code 1</code> để chặn khi có lỗi. Với Kubescape, bạn đặt ngưỡng bằng <code>--compliance-threshold</code> hoặc <code>--severity-threshold</code>, còn Checkov trả lỗi khi có mục trượt trừ khi bật <code>--soft-fail</code>. Các tuỳ chọn này dùng để đọc hiểu, chưa chạy."),
    soDo("G[Reviewed source] --> P[Plan and rendered objects]\n  P --> S[Check each environment]\n  S --> D[Release decision]\n  D --> A[Admission and live checks]",
      "G[Mã đã duyệt] --> P[Plan và đối tượng đã dựng]\n  P --> S[Kiểm từng môi trường]\n  S --> D[Quyết định phát hành]\n  D --> A[Tiếp nhận và kiểm thực tế]"),
    p("Have continuous integration, or CI, record the revision, input set and policy version for each result. Match the release to the exact artifacts that passed, and repeat the check if the plan or rendered files change. A missing file, an unsupported input or a failed scan should stop the decision until somebody establishes what happened.",
      "Bạn để hệ thống tích hợp liên tục, gọi là CI, ghi bản mã, bộ đầu vào và phiên bản chính sách cho từng kết quả. Bản phát hành phải khớp đúng sản phẩm đã qua kiểm, nếu plan hay tệp dựng thay đổi thì kiểm lại. Thiếu tệp, gặp đầu vào chưa hỗ trợ hoặc quét lỗi thì dừng quyết định cho tới khi biết chuyện gì xảy ra."),
    loi("A team excludes a shared module because one test bucket is intentionally public. The same exclusion then hides an unsafe change to the live archive. Limit exceptions to a named resource, environment and rule, with an owner and a date for review.",
      "Đội bỏ qua cả module dùng chung vì một bucket thử được công khai có chủ ý. Ngoại lệ ấy che luôn thay đổi nguy hiểm của kho đang dùng. Bạn giới hạn ngoại lệ tới đúng tài nguyên, môi trường và luật, có người phụ trách và ngày xem lại."),
    p("The API server may still change or reject the submitted object during admission, the stage that checks requests before storing them. Inspect the accepted workload and repeat the posture check after rollout. This last observation catches changes made outside the pipeline and gives the team evidence that the original archive repair survived.",
      "API server vẫn có thể đổi hoặc từ chối đối tượng ở bước admission, tức khâu kiểm yêu cầu trước khi lưu. Bạn xem workload được chấp nhận rồi kiểm lại tư thế bảo mật sau khi triển khai. Quan sát cuối giúp thấy thay đổi ngoài pipeline và có bằng chứng bản sửa kho ban đầu vẫn còn hiệu lực.")
  ],
  may: true, phut: 30,
  viec: [
    ["Save the script as gate.cjs and run node gate.cjs locally. The JSON represents a small review record extracted from two environments, with a token setting and the intended archive access. It has no credentials and creates no infrastructure.",
      "Bạn lưu script thành gate.cjs rồi chạy node gate.cjs trên máy. JSON là hồ sơ review nhỏ rút từ hai môi trường, gồm thiết lập token và chế độ truy cập dự kiến của kho. Mẫu không có thông tin xác thực và không tạo hạ tầng."],
    ["Predict what the gate will do with an absent token setting. Remove that field from the test record and compare the result with an explicit false value, then try a record containing only the test environment.",
      "Bạn dự đoán bộ chặn xử lý thế nào khi thiếu thiết lập token. Bỏ trường ấy khỏi dòng thử rồi so kết quả với giá trị false ghi rõ, sau đó thử hồ sơ chỉ có môi trường thử."],
    ["Repair the sample so the gate accepts both environments. Write a note for the reviewer explaining which parts of the actual deployment still need verification even after this check succeeds.",
      "Bạn sửa mẫu để bộ chặn chấp nhận cả hai môi trường. Sau đó viết ghi chú cho người review về phần triển khai thật còn cần xác minh sau khi qua phép kiểm."]
  ],
  giai: [
    chay(`const records = JSON.parse(\`{
  "test": {"token": false, "archive": "private"},
  "live": {"token": true, "archive": "public"}
}\`);
for (const env of ["test", "live"]) {
  const row = records[env];
  const issues = [];
  if (row?.token !== false) issues.push("token");
  if (row?.archive !== "private") issues.push("archive");
  console.log(env, issues.length ? "hold " + issues.join(", ") : "accept");
}`,
      `test accept
live hold token, archive`),
    p("The first two records describe test and live. The loop asks for both by name, so deleting live cannot hide the problem. It starts a fresh list of issues for each environment and checks for explicit false on the token and private on the archive, then prints the reasons for holding the release.",
      "Hai bản ghi đầu mô tả test và live. Vòng lặp gọi tên cả hai nên xoá live cũng không che được vấn đề. Nó tạo danh sách lỗi mới cho từng môi trường rồi đòi token ghi rõ false và kho ghi private, sau đó in lý do giữ bản phát hành lại."),
    p("Why require an explicit false? Kubernetes mounts the token by default when neither the Pod nor the ServiceAccount overrides that behavior. The Pod setting wins when both specify a value, so the script treats a missing field as a reason to investigate instead of assuming the credential is absent.",
      "Vì sao phải ghi rõ false? Kubernetes mặc định gắn token khi cả Pod lẫn ServiceAccount đều không đổi hành vi ấy. Nếu cả hai có thiết lập thì giá trị ở Pod thắng, nên script giữ lại dòng thiếu trường để bạn kiểm tra thay vì đoán rằng Pod không có thông tin xác thực."),
    p("Set the live token to false and the archive to private to pass this model. It prints a decision for each row, so a real CI job would also need to enforce the combined result and reject untrusted input. Check the admitted Pod and effective storage permissions before signing off on the rollout.",
      "Bạn đặt token của live thành false và kho thành private để qua mô hình này. Script in quyết định từng dòng nên job CI thật còn phải thực thi kết quả chung và từ chối đầu vào không đáng tin. Bạn kiểm Pod được tiếp nhận và quyền kho có hiệu lực trước khi duyệt triển khai.")
  ],
  tuKiem: [
    [["Why can the test plan miss a live regression?",
      "Vì sao plan thử có thể bỏ sót lỗi ở môi trường thật?"],
     ["Test may override a module default that live inherits. Compare plans built with the inputs for each affected environment.",
      "Môi trường thử có thể ghi đè mặc định mà môi trường thật kế thừa. Bạn so các plan dựng từ đầu vào của từng môi trường chịu ảnh hưởng."]],
    [["What would you do with an unknown value?",
      "Bạn xử lý giá trị chưa biết thế nào?"],
     ["If the token field is missing, inspect both the Pod and its ServiceAccount. The Pod value takes precedence, and if neither supplies one Kubernetes mounts the token by default.",
      "Nếu thiếu trường token, bạn xem cả Pod và ServiceAccount. Giá trị ở Pod được ưu tiên, còn nếu cả hai đều bỏ trống thì Kubernetes mặc định gắn token."]],
    [["Why inspect bindings for reminders?",
      "Vì sao xem liên kết cấp quyền của reminders?"],
     ["The token identifies the workload, and the bindings determine what that identity may do. A broader grant increases the impact of an unnecessary credential.",
      "Token định danh workload, liên kết cấp quyền quyết định danh tính ấy được làm gì. Cấp quyền rộng làm tăng hậu quả của việc có thông tin xác thực thừa."]],
    [["What can change after the scan?",
      "Điều gì có thể đổi sau lúc quét?"],
     ["Admission can modify an object, and later changes can alter the running configuration. Verify the admitted object and monitor the live posture.",
      "Admission có thể sửa đối tượng và thay đổi về sau có thể làm lệch cấu hình đang chạy. Bạn kiểm đối tượng đã được nhận rồi theo dõi tư thế thực tế."]]
  ],
  phongVan: [
    [["How do you know your CI rule works?",
      "Bạn biết luật CI hoạt động bằng cách nào?"],
     ["“I’d send it a known bad change and check that the release actually stops. In the local model I checked the decision text, and the next step for a pipeline would be to test how it handles a scanner failure.”",
      "“Em sẽ đưa thay đổi biết chắc có lỗi vào và kiểm bản phát hành có thật sự dừng không. Trong mô hình cục bộ em kiểm thông báo quyết định, còn với pipeline em sẽ thử thêm trường hợp máy quét bị lỗi.”"]],
    [["How would you handle a public test bucket?",
      "Bạn xử lý bucket thử công khai ra sao?"],
     ["“I’d first check what data it holds and why people need anonymous access. If that’s an agreed requirement I’d limit the exception to that bucket and verify that the archive still fails the rule when made public.”",
      "“Em xem trước bucket giữ dữ liệu gì và vì sao cần truy cập ẩn danh. Nếu đó là yêu cầu đã thống nhất, em giới hạn ngoại lệ vào bucket ấy rồi thử xem kho lưu trữ còn bị luật chặn khi chuyển công khai không.”"]]
  ],
  tiep: link("cloud-container-security", "ccs-11-1-danh-gia", "11.1 — LabFlow inventory and threat model", "11.1 — Kiểm kê và mô hình hoá mối đe doạ LabFlow"),
  lien: [
    link("infrastructure-as-code", "iac-10-3-bao-mat", "Security scanning for IaC", "Quét bảo mật IaC"),
    link("devsecops", "dso-5-3-iac", "IaC scanning in CI", "Quét IaC trong CI"),
    link("cloud-container-security", "ccs-8-3-kyverno", "Admission with Kyverno", "Admission với Kyverno")
  ],
});
