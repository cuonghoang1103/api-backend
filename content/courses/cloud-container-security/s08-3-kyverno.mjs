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
    p("If you inherit a ClusterPolicy, migrate it before upgrading. Kyverno deprecated that type in 1.19 and removed the old engine in 1.20, so confirming the Helm upgrade prompt means accepting that those rules will stop working. New objects of that type are blocked, leftover policies show NotReady and removal of the old resource definition is planned for 1.21.",
      "Nếu tiếp quản ClusterPolicy, bạn chuyển đổi trước khi nâng cấp. Kyverno khai tử loại này ở 1.19 và gỡ bộ máy cũ ở 1.20, nên xác nhận cho qua chốt của Helm đồng nghĩa chấp nhận luật cũ ngừng thực thi. Tạo mới loại này bị chặn, chính sách còn sót hiện NotReady và định nghĩa tài nguyên cũ dự kiến bị xoá ở 1.21."),
    p("For LabFlow, the new ValidatingPolicy uses CEL, the Common Expression Language, to inspect the proposed Pod directly. The example below is for reading only and has not been run here. It checks one specific case so that you can see precisely what happens when an API image ends in the latest tag.",
      "Với LabFlow, ValidatingPolicy mới dùng CEL (Common Expression Language) để xét trực tiếp Pod được gửi lên. Mẫu dưới đây dùng để đọc hiểu, chưa chạy. Nó kiểm một trường hợp cụ thể để bạn thấy chính xác chuyện gì xảy ra khi tên ảnh API kết thúc bằng thẻ latest."),
    mau("yaml", `apiVersion: policies.kyverno.io/v1
kind: ValidatingPolicy
metadata: {name: labflow-image-tags}
spec:
  validationActions: [Audit]
  evaluation:
    background: {enabled: true}
  matchConstraints:
    namespaceSelector:
      matchLabels: {kubernetes.io/metadata.name: labflow}
    resourceRules:
      - apiGroups: [""]
        apiVersions: [v1]
        operations: [CREATE, UPDATE]
        resources: [pods]
  validations:
    - message: "Choose a release image instead of the latest tag."
      expression: "object.spec.containers.all(c, !c.image.endsWith(':latest'))"`),
    p("The header names the policy labflow-image-tags. Under spec, validationActions starts with Audit so that the team can see failures without blocking a release, and evaluation enables background checks on existing objects. The namespace selector limits the trial to labflow, then the resource rule selects creation and updates of core v1 Pods.",
      "Phần đầu đặt tên chính sách labflow-image-tags. Dưới spec, validationActions bắt đầu bằng Audit để đội thấy lỗi mà chưa chặn phát hành, còn evaluation bật kiểm tra nền trên đối tượng hiện có. Bộ chọn namespace giới hạn đợt thử ở labflow, rồi luật tài nguyên chọn thao tác tạo và cập nhật Pod thuộc API lõi v1."),
    p("The message tells the developer what to change. The expression reads the ordinary container list and asks whether every image avoids the explicit latest suffix. One offending container is enough to fail the check, so test a Pod with two containers before changing validationActions to <code>[Deny]</code>.",
      "Thông báo chỉ cho lập trình viên biết cần sửa gì. Biểu thức đọc danh sách container thường rồi hỏi có phải mọi ảnh đều tránh phần đuôi latest ghi rõ hay không. Chỉ một container vi phạm là cả phép kiểm trượt, nên bạn thử Pod có hai container trước khi đổi validationActions thành <code>[Deny]</code>."),
    p("What if the developer submits just the image name? The expression above misses that case, and a colon in the registry address may indicate a port. The official Kyverno example linked below checks ordinary, init and ephemeral containers together and requires a tag or digest, so use it as the starting point for a complete rule.",
      "Nếu lập trình viên chỉ gửi tên ảnh thì sao? Biểu thức trên bỏ sót trường hợp ấy, còn dấu hai chấm ở địa chỉ kho ảnh có thể chỉ là cổng. Mẫu chính thức của Kyverno ở liên kết bên dưới xét cả container thường, khởi tạo và gỡ lỗi, đồng thời đòi có thẻ hoặc digest. Bạn dùng mẫu ấy làm điểm xuất phát cho luật đầy đủ."),
    p('<a href="https://github.com/kyverno/policies/blob/main/best-practices-vpol/disallow-latest-tag/disallow-latest-tag.yaml">Official Kyverno example for image tags</a>',
      '<a href="https://github.com/kyverno/policies/blob/main/best-practices-vpol/disallow-latest-tag/disallow-latest-tag.yaml">Mẫu chính thức của Kyverno về thẻ ảnh</a>'),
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
    p("In Kyverno 1.20, use a separate ImageValidatingPolicy for signature verification. Start with matchImageReferences to see which repositories it covers, then read attestors to identify the trusted signers. Under validationConfigurations, check whether mutateDigest pins the resolved digest, verifyDigest checks it and required makes verification mandatory. A rule limited to the API repository still misses a worker from another repository.",
      "Từ Kyverno 1.20, bạn dùng ImageValidatingPolicy riêng để xác minh chữ ký. Bắt đầu với matchImageReferences để biết luật xét kho nào rồi đọc attestors để xác định bên ký được tin cậy. Dưới validationConfigurations, bạn xem mutateDigest có cố định digest đã phân giải, verifyDigest có kiểm digest và required có bắt buộc xác minh hay không. Luật chỉ xét kho API vẫn bỏ sót worker từ kho khác."),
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
    p("Look at the first two lines of output. The first image explicitly uses latest, but the second has only a registry port, so the local script flags both. That makes the script stricter on omitted tags than the short CEL example. Its signer result comes from the fixture, so it never verifies a signature itself.",
      "Bạn nhìn hai dòng kết quả đầu. Ảnh thứ nhất ghi rõ latest, còn ảnh thứ hai chỉ có cổng kho ảnh nên script cục bộ đánh dấu cả hai. Với thẻ bị bỏ trống, script kiểm chặt hơn mẫu CEL ngắn. Kết quả về bên ký lấy từ dữ liệu mẫu nên script không tự xác minh chữ ký."),
    p("For the acceptance test, compare the verified digest with the resolved image identifier of the running container using the platform’s documented format. A matching tag alone cannot demonstrate that both records refer to the same content.",
      "Trong phép thử nghiệm thu, bạn so digest đã xác minh với mã ảnh thực tế của container đang chạy theo định dạng nền tảng công bố. Riêng thẻ trùng nhau chưa chứng minh được hai bản ghi chỉ cùng nội dung."),
  ],
  tuKiem: [
    [["What is the difference between validate and mutate?","Validate khác mutate ở đâu?"],["Validation checks a requirement and can reject a request. Mutation changes the object, so review what the final object contains before relying on it.","Validate kiểm yêu cầu và có thể từ chối. Mutate sửa đối tượng nên bạn cần xem đối tượng cuối chứa gì trước khi dựa vào nó."]],
    [["Does banning latest guarantee a stable artifact?","Cấm latest có bảo đảm sản phẩm ổn định không?"],["Other tags can move as well. Pinning a digest lets the release refer to specific content.","Các thẻ khác cũng có thể đổi đích. Cố định digest giúp bản phát hành trỏ tới nội dung cụ thể."]],
    [["Why start with Audit?","Vì sao bắt đầu bằng Audit?"],["Audit lets the team find violations and repair templates before replacements are blocked. Once the test Pod produces the expected report, change validationActions to Deny and confirm that the same request is rejected.","Audit giúp đội tìm vi phạm và sửa mẫu trước khi bản thay thế bị chặn. Khi Pod thử sinh đúng báo cáo dự kiến, bạn đổi validationActions sang Deny rồi xác nhận cùng yêu cầu ấy bị từ chối."]],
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
