import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["LabFlow’s release job verified the API image, yet a second team can still submit a Pod using a different image. The platform team wants the cluster to enforce the same rule even when a deployment comes from outside that job. You will separate tag checks from signature verification and plan a rollout that shows developers what to fix before it blocks them.","Tác vụ phát hành LabFlow đã kiểm ảnh API, vậy mà đội khác vẫn gửi được Pod dùng ảnh khác. Đội nền tảng muốn cụm áp cùng luật kể cả khi bản triển khai đến từ bên ngoài tác vụ đó. Bạn sẽ tách kiểm thẻ ảnh khỏi xác minh chữ ký và lên kế hoạch cho lập trình viên biết cần sửa gì trước khi bị chặn."],
  noiDung: [
    h("Which decision belongs at admission?",
      "Quyết định nào thuộc khâu kiểm duyệt?"),
    p("Pod Security Admission can tell you whether a container requests dangerous privileges. It has no rule for the registry your company trusts or which release identity may sign an image. Kyverno is a policy engine that can evaluate organization-specific requirements against Kubernetes objects as they arrive.",
      "Pod Security Admission cho biết container có xin quyền nguy hiểm không. Nó không có luật về kho ảnh công ty tin cậy hay danh tính phát hành được phép ký ảnh. Kyverno là bộ máy chính sách có thể xét yêu cầu riêng của tổ chức trên đối tượng Kubernetes khi chúng được gửi tới."),
    soDo("A[Pod submitted] --> B[Match scope]; B --> C[Check image reference]; C --> D[Verify trusted signer]; D --> E[Accept or report violation]",
      "A[Gửi Pod] --> B[Chọn phạm vi]; B --> C[Kiểm tham chiếu ảnh]; C --> D[Xác minh bên ký tin cậy]; D --> E[Nhận hoặc báo vi phạm]"),
    p("An admission webhook is a service the API server calls during a request. The eventual decision depends on the applicable policy, the information available to the service and how failures are handled. A rejected image and an unavailable verifier are different outcomes, so record them separately in your rollout plan.",
      "Webhook kiểm duyệt là dịch vụ API server gọi trong lúc xử lý yêu cầu. Quyết định cuối phụ thuộc chính sách áp dụng, thông tin dịch vụ có được và cách xử lý lỗi. Ảnh bị từ chối và bộ xác minh không hoạt động là hai kết quả khác nhau, nên bạn ghi riêng trong kế hoạch triển khai."),
    h("Validate, mutate or generate?",
      "Kiểm, sửa hay sinh đối tượng?"),
    p("A validation rule checks an object and reports a violation if it fails. For LabFlow, the user should see a message naming the unacceptable image reference. A mutation rule changes the submitted object, which is useful for adding a missing ownership label when its value can be determined reliably.",
      "Luật kiểm (validate) xét đối tượng rồi báo vi phạm nếu trượt. Với LabFlow, người gửi cần thấy thông báo chỉ rõ tham chiếu ảnh không được chấp nhận. Luật sửa (mutate) thay đổi đối tượng gửi lên, hữu ích khi cần thêm nhãn phụ trách còn thiếu mà có thể xác định giá trị đáng tin cậy."),
    p("A generation rule creates or maintains a related resource, such as a default network policy for a new namespace. That operation needs permissions of its own and may complete after the original request. Check that the generated resource exists before relying on it to protect the first workload in the namespace.",
      "Luật sinh (generate) tạo hoặc duy trì tài nguyên liên quan, chẳng hạn chính sách mạng mặc định cho namespace mới. Thao tác ấy cần quyền riêng và có thể hoàn tất sau yêu cầu ban đầu. Bạn kiểm tài nguyên sinh ra đã có mặt trước khi dựa vào nó để bảo vệ workload đầu tiên."),
    loi("A team silently replaces latest with a preferred release tag because it wants fewer rejected deployments. The developer believes one build is running while the cluster starts another, and debugging becomes much harder. Reject the ambiguous reference with a clear explanation and let the release job select the intended artifact.",
      "Đội âm thầm đổi latest thành thẻ phát hành ưa dùng vì muốn giảm số lần triển khai bị từ chối. Lập trình viên tưởng đang chạy một bản dựng trong khi cụm khởi động bản khác, khiến việc gỡ lỗi khó hơn nhiều. Bạn từ chối tham chiếu mơ hồ kèm lý do rõ ràng rồi để tác vụ phát hành chọn đúng sản phẩm."),
    h("Read a policy for the first trial",
      "Đọc chính sách cho đợt thử đầu"),
    p("The example uses the classic Kyverno ClusterPolicy format to illustrate a validation rule. Check the installed policy APIs before using the example, since newer policy types can express conditions in CEL, the Common Expression Language. CEL evaluates expressions against structured data, which makes it useful for checking fields without writing a separate service.",
      "Ví dụ dùng định dạng ClusterPolicy cổ điển của Kyverno để minh hoạ luật kiểm. Bạn đối chiếu API chính sách đã cài trước khi dùng vì loại chính sách mới có thể diễn đạt điều kiện bằng CEL (Common Expression Language). CEL tính biểu thức trên dữ liệu có cấu trúc nên tiện kiểm trường mà không cần viết dịch vụ riêng."),
    mau("yaml", `apiVersion: kyverno.io/v1
kind: ClusterPolicy
metadata: {name: labflow-image-tags}
spec:
  background: true
  rules:
    - name: reject-explicit-latest
      match:
        any:
          - resources:
              kinds: ["Pod"]
              namespaces: ["labflow"]
      validate:
        failureAction: Audit
        message: "Choose a release image instead of the latest tag."
        pattern:
          spec:
            containers:
              - image: "!*:latest"`),
    p("The header names a cluster-level policy, while the match block limits this rule to Pods in labflow. Background scanning asks Kyverno to evaluate applicable existing objects for reporting. The rule name describes the narrow condition, and the message tells the developer what to change.",
      "Phần đầu đặt tên chính sách cấp cụm, còn khối match giới hạn luật ở Pod trong labflow. Quét nền yêu cầu Kyverno xét các đối tượng hiện có phù hợp để báo cáo. Tên luật mô tả điều kiện hẹp, còn thông báo chỉ cho lập trình viên chỗ cần đổi."),
    p("The pattern under spec checks ordinary container image strings against a negated wildcard ending in the explicit latest tag. Audit records violations without blocking the request in this example. Before moving to Enforce, test multiple containers, controller-generated Pods and the exact policy syntax supported by your installation.",
      "Mẫu dưới spec kiểm chuỗi ảnh của container thường bằng điều kiện phủ định mẫu kết thúc với thẻ latest được ghi rõ. Audit ghi vi phạm mà không chặn yêu cầu trong ví dụ này. Trước khi chuyển sang Enforce, bạn thử nhiều container, Pod do bộ điều khiển tạo và cú pháp chính sách mà bản cài hỗ trợ."),
    p("An image reference can omit its tag entirely, which can imply latest. A registry address may also contain a colon for its port, so checking for any colon anywhere in the string would miss that case. Review the final path component and handle digest references separately, then extend coverage to init and debugging containers wherever the installed policy API supports it.",
      "Tham chiếu ảnh có thể bỏ hẳn thẻ, khi đó hệ thống có thể hiểu là latest. Địa chỉ kho ảnh cũng có thể chứa dấu hai chấm cho cổng, nên tìm dấu ấy ở bất kỳ đâu sẽ bỏ sót trường hợp này. Bạn xem thành phần cuối của đường dẫn và xử lý riêng tham chiếu theo digest, rồi mở rộng sang container khởi tạo và gỡ lỗi theo khả năng của API đã cài."),
    h("Which artifact did the signer approve?",
      "Bên ký đã duyệt sản phẩm nào?"),
    p("A digest identifies image content, while a tag can point to different content tomorrow. A signature gives the verifier evidence that a trusted signer approved a particular artifact. The team must define the trusted key or signing identity, its issuer where applicable and the repositories covered by the policy.",
      "Digest nhận diện nội dung ảnh, còn thẻ có thể trỏ tới nội dung khác vào ngày mai. Chữ ký cho bộ xác minh bằng chứng bên ký được tin cậy đã duyệt sản phẩm cụ thể. Đội cần xác định khoá hoặc danh tính ký được tin cậy, nơi cấp danh tính nếu có và các kho ảnh thuộc phạm vi."),
    p("For LabFlow, the release job signs the exact artifact after its checks. Admission should verify the artifact that will actually run, so prefer a digest reference or a supported mechanism that resolves and pins the verified digest. Otherwise a later change to a tag can separate the running image from the one the team reviewed.",
      "Với LabFlow, tác vụ phát hành ký đúng sản phẩm sau các phép kiểm. Khâu kiểm duyệt cần xác minh sản phẩm sẽ chạy, nên bạn ưu tiên tham chiếu theo digest hoặc cơ chế được hỗ trợ để phân giải và cố định digest đã xác minh. Nếu không, thay thẻ sau đó có thể khiến ảnh chạy khác ảnh đội đã duyệt."),
    p("A report that says a signature exists still leaves the question of who made it. Test an approved artifact, an unsigned one and one signed by an identity outside the release team. Include an unavailable registry in the rehearsal because a timeout can affect every rollout even when every artifact is legitimate.",
      "Báo cáo cho biết có chữ ký vẫn để ngỏ câu hỏi ai đã ký. Bạn thử sản phẩm được duyệt, sản phẩm chưa ký và sản phẩm do danh tính ngoài đội phát hành ký. Buổi diễn tập còn cần trường hợp kho ảnh không phản hồi vì hết thời gian chờ có thể ảnh hưởng mọi đợt triển khai dù sản phẩm đều hợp lệ."),
    h("From reports to a blocking decision",
      "Từ báo cáo tới quyết định chặn"),
    p("Give each violation to the team that owns the template, then repeat the test with a replacement Pod. Decide how to handle service failure separately from policy violations. Blocking on verification failure protects the release boundary but requires a recovery plan for an outage, including a narrowly scoped and reviewed emergency procedure.",
      "Bạn chuyển từng vi phạm cho đội sở hữu mẫu rồi thử lại với Pod thay thế. Cách xử lý lỗi dịch vụ cần được quyết định riêng với vi phạm chính sách. Chặn khi xác minh lỗi giúp bảo vệ ranh giới phát hành nhưng đòi kế hoạch phục hồi khi gián đoạn, gồm thủ tục khẩn cấp có phạm vi hẹp và được duyệt."),
    p("The LabFlow release team also needs a way to tell an admission refusal from a failed image pull during a rollout. In the first case the controller may have no new Pod to inspect, so start with its events and the policy report. In the second case a Pod exists and the node has trouble retrieving the image. Giving developers both examples prevents a registry outage from being misreported as a policy violation.",
      "Đội phát hành còn cần phân biệt việc bị từ chối ở khâu kiểm duyệt với lỗi kéo ảnh. Trường hợp đầu có thể chưa có Pod mới để xem, nên bạn bắt đầu từ sự kiện của bộ điều khiển và báo cáo chính sách. Trường hợp sau đã có Pod nhưng node gặp khó khi lấy ảnh. Hai ví dụ giúp lập trình viên tránh báo nhầm sự cố kho ảnh thành vi phạm chính sách."),
    p("In the classic policy format, look for a verifyImages rule alongside the tag check. Read its image matching scope first, then the trusted signer requirements and the settings for digest verification. A rule that only matches the API repository leaves a worker from another repository outside its scope.",
      "Trong định dạng chính sách cổ điển, bạn tìm luật verifyImages bên cạnh phép kiểm thẻ. Đọc phạm vi ảnh được chọn trước rồi xem yêu cầu về bên ký tin cậy và thiết lập kiểm digest. Luật chỉ khớp kho API sẽ bỏ qua worker từ kho khác."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the script on the fictional release records and identify the difference between an ambiguous tag and an untrusted signer. The verification results are supplied by the fixture.","Bạn chạy script trên hồ sơ phát hành giả lập rồi phân biệt thẻ mơ hồ với bên ký thiếu tin cậy. Kết quả xác minh do dữ liệu mẫu cung cấp."],
    ["Add an image with a registry port and no tag, then add a release with a valid tag but missing evidence. Explain why both need review.","Thêm ảnh có cổng kho ảnh mà thiếu thẻ, rồi thêm bản phát hành có thẻ hợp lệ nhưng thiếu bằng chứng. Bạn giải thích vì sao cả hai cần được xem xét."],
    ["Write an acceptance test for a signed image whose tag changes after verification. Name the evidence that binds the resulting Pod to the artifact.","Bạn viết phép thử nghiệm thu cho ảnh đã ký nhưng thẻ đổi sau khi xác minh. Nêu bằng chứng nối Pod sau cùng với sản phẩm."],
  ],
  giai: [
    chay(`const releases = JSON.parse(\`[
  {"image":"registry.example/api:latest","verification":"trusted"},
  {"image":"registry.example:5000/api","verification":"trusted"},
  {"image":"registry.example/api:release","verification":"untrusted"},
  {"image":"registry.example/api:stable","verification":"trusted"}
]\`);
for (const release of releases) {
  const leaf = release.image.split("/").at(-1);
  const issues = [];
  if (!leaf.includes("@") && (!leaf.includes(":") || leaf.endsWith(":latest"))) {
    issues.push("ambiguous tag");
  }
  if (release.verification !== "trusted") issues.push(release.verification ?? "missing evidence");
  console.log(release.image, issues.join(", ") || "sample checks passed");
}`,
`registry.example/api:latest ambiguous tag
registry.example:5000/api ambiguous tag
registry.example/api:release untrusted
registry.example/api:stable sample checks passed`),
    p("The script isolates the last path component before checking tags. A registry port therefore cannot satisfy the tag check, and a missing verification result gets its own warning. The script reads supplied decisions and performs no cryptographic verification.",
      "Script tách phần cuối đường dẫn trước khi kiểm thẻ. Cổng kho ảnh vì vậy không thể làm phép kiểm thẻ đạt, còn kết quả xác minh bị thiếu có cảnh báo riêng. Script đọc quyết định có sẵn và không thực hiện xác minh mật mã."),
    p("For the acceptance test, compare the verified digest with the resolved image identifier of the running container using the platform’s documented format. A matching tag alone cannot demonstrate that both records refer to the same content.",
      "Trong phép thử nghiệm thu, bạn so digest đã xác minh với mã ảnh thực tế của container đang chạy theo định dạng nền tảng công bố. Riêng thẻ trùng nhau chưa chứng minh được hai bản ghi chỉ cùng nội dung."),
  ],
  tuKiem: [
    [["What is the difference between validate and mutate?","Validate khác mutate ở đâu?"],["Validation checks a requirement and can reject a request. Mutation changes the object, so review what the final object contains before relying on it.","Validate kiểm yêu cầu và có thể từ chối. Mutate sửa đối tượng nên bạn cần xem đối tượng cuối chứa gì trước khi dựa vào nó."]],
    [["Does banning latest guarantee a stable artifact?","Cấm latest có bảo đảm sản phẩm ổn định không?"],["Other tags can move as well. Pinning a digest lets the release refer to specific content.","Các thẻ khác cũng có thể đổi đích. Cố định digest giúp bản phát hành trỏ tới nội dung cụ thể."]],
    [["Why start with Audit?","Vì sao bắt đầu bằng Audit?"],["The team can find existing violations and repair release templates before blocking replacements. A quiet report still needs a deliberate negative test.","Đội có thể tìm vi phạm hiện có và sửa mẫu trước khi chặn bản thay thế. Báo cáo yên ắng vẫn cần phép thử chủ động tạo trường hợp trượt."]],
    [["What happens if a generated policy arrives late?","Nếu chính sách sinh ra đến muộn thì sao?"],["The first workload may start before its protection exists. Confirm the resource is ready before allowing the namespace to receive workloads.","Workload đầu có thể chạy trước khi được bảo vệ. Bạn xác nhận tài nguyên đã sẵn sàng trước khi cho namespace nhận workload."]],
  ],
  phongVan: [
    [["Why verify again after CI?","Vì sao xác minh lại sau CI?"],["“CI checks what it produced. At admission I can also cover deployments from other paths and verify that the artifact matches the identity we trust.”","“CI kiểm sản phẩm nó tạo ra. Ở khâu kiểm duyệt, em còn bao phủ được triển khai từ đường khác và xác minh sản phẩm đúng với danh tính đội tin cậy.”"]],
    [["What would you do during a verifier outage?","Bạn làm gì khi bộ xác minh ngừng hoạt động?"],["“I would check the failure policy and restore the verifier first. If a critical release cannot wait, I would use the approved emergency process for that specific artifact and record the decision for follow-up.”","“Em kiểm chính sách xử lý lỗi rồi khôi phục bộ xác minh trước. Nếu bản phát hành khẩn không thể chờ, em dùng thủ tục khẩn đã duyệt cho đúng sản phẩm ấy và ghi quyết định để rà lại.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-8-4-opa", "8.4 — OPA Gatekeeper and Rego at a glance", "8.4 — Lướt qua OPA Gatekeeper và Rego"),
  lien: [
    link("kubernetes", "k8s-8-4-chuoi-cung-ung", "Image security and admission", "Bảo mật ảnh và kiểm soát nhận"),
    link("cloud-container-security", "ccs-5-5-ky-anh", "Signing and verifying images", "Ký và kiểm chữ ký ảnh"),
  ],
});
