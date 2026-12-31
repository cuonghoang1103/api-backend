import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["LabFlow’s platform team wants every production Pod to carry a team label. One engineer proposes Gatekeeper, another wants to use the Kubernetes API alone, and a third already maintains Kyverno. You will express the same requirement in two ways and decide which option the team can operate reliably.","Đội nền tảng LabFlow muốn mọi Pod ở môi trường thật có nhãn đội phụ trách. Một kỹ sư đề xuất Gatekeeper, người khác muốn dùng ngay API Kubernetes, còn người thứ ba đang duy trì Kyverno. Bạn sẽ diễn đạt cùng yêu cầu theo hai cách rồi chọn phương án đội có thể vận hành ổn định."],
  noiDung: [
    h("Start with the complaint you want to hear",
      "Bắt đầu từ thông báo bạn muốn nhận"),
    p("When a release fails at midnight, the on-call engineer needs to know who owns the workload. A team label helps route the alert, but the mere presence of a key is weak evidence. The value may be empty, misspelled or copied from another namespace, so agree on an approved list with the service owners first.",
      "Khi phát hành hỏng lúc nửa đêm, người trực cần biết đội nào phụ trách workload. Nhãn đội giúp chuyển cảnh báo đúng nơi, nhưng chỉ có tên khoá thì chưa đủ. Giá trị có thể rỗng, viết sai hoặc chép từ namespace khác, nên bạn thống nhất danh sách được duyệt với các đội dịch vụ trước."),
    p("The first trial will check that the label exists and has a nonempty value. Keep the scope to LabFlow Pods until you know what the platform injects into them. Later you can check approved names and determine who is allowed to assign each one.",
      "Đợt thử đầu kiểm nhãn có mặt và giá trị khác rỗng. Bạn giới hạn phạm vi ở Pod LabFlow cho tới khi biết nền tảng tự thêm những gì vào đó. Sau này bạn có thể kiểm tên được duyệt và xác định ai được phép gán từng tên."),
    soDo("A[Template defines rule] --> B[Constraint selects Pods]; B --> C[Rego evaluates labels]; C --> D[Violation explains fix]",
      "A[Mẫu định nghĩa luật] --> B[Ràng buộc chọn Pod]; B --> C[Rego xét nhãn]; C --> D[Vi phạm chỉ cách sửa]"),
    h("A rule that can be reused",
      "Luật có thể dùng lại"),
    p("Open Policy Agent, or OPA, evaluates policy over structured input. Gatekeeper integrates that approach with Kubernetes admission and can also audit existing objects. Its templates let the platform team define a reusable kind of check while a separate constraint specifies where to apply it and what parameters to pass.",
      "Open Policy Agent (OPA) xét chính sách trên dữ liệu có cấu trúc. Gatekeeper đưa cách làm ấy vào khâu kiểm duyệt Kubernetes và còn có thể rà đối tượng hiện có. Mẫu cho phép đội nền tảng định nghĩa kiểu kiểm dùng lại được, còn ràng buộc riêng chỉ nơi áp dụng và tham số cần truyền."),
    p("The following example illustrates the classic Rego syntax in a Gatekeeper template. Verify the installed engine and supported syntax before applying it. The name of the generated kind is intentionally specific so that a reviewer can find the constraints built from it.",
      "Ví dụ sau minh hoạ cú pháp Rego cổ điển trong mẫu Gatekeeper. Bạn kiểm bộ máy đã cài và cú pháp được hỗ trợ trước khi áp dụng. Tên loại đối tượng sinh ra được đặt cụ thể để người duyệt tìm được các ràng buộc xây từ mẫu ấy."),
    mau("yaml", `apiVersion: templates.gatekeeper.sh/v1
kind: ConstraintTemplate
metadata: {name: labflowrequiredlabel}
spec:
  crd:
    spec:
      names: {kind: LabflowRequiredLabel}
      validation:
        openAPIV3Schema:
          type: object
          properties:
            key: {type: string, minLength: 1}
          required: ["key"]
  targets:
    - target: admission.k8s.gatekeeper.sh
      rego: |
        package labflowrequiredlabel
        violation[{"msg": msg}] {
          key := input.parameters.key
          labels := object.get(input.review.object.metadata, "labels", {})
          object.get(labels, key, "") == ""
          msg := sprintf("Missing or empty label: %s", [key])
        }`),
    p("The first lines declare a ConstraintTemplate. The nested resource definition gives the new kind its name, and the schema requires a nonempty string parameter called key. That check catches a configuration mistake when the constraint is submitted, before any application Pod has to face the rule.",
      "Các dòng đầu khai ConstraintTemplate. Định nghĩa tài nguyên bên trong đặt tên loại mới, còn lược đồ yêu cầu tham số key là chuỗi khác rỗng. Phép kiểm ấy bắt lỗi cấu hình ngay khi gửi ràng buộc, trước khi Pod ứng dụng phải chịu luật."),
    p("The target identifies the admission integration and the package groups the Rego rule. Read the body as a set of conditions that must hold together. It takes the key from the constraint, looks up labels on the reviewed object and substitutes an empty map when the labels field is missing.",
      "Đích xác định phần tích hợp kiểm duyệt, còn package nhóm luật Rego. Bạn đọc thân luật như một tập điều kiện phải cùng đúng. Nó lấy khoá từ ràng buộc, tìm nhãn trên đối tượng đang xét và dùng tập rỗng khi thiếu trường nhãn."),
    p("The next lookup defaults to an empty string when the requested key is absent. If that value is empty, the final line builds a message containing the key and the rule produces a violation. A value such as ops passes this check because the equality test fails and no violation is produced.",
      "Lần tra tiếp theo dùng chuỗi rỗng khi thiếu khoá cần tìm. Nếu giá trị rỗng, dòng cuối dựng thông báo chứa tên khoá và luật sinh vi phạm. Giá trị như ops qua phép kiểm vì điều kiện bằng chuỗi rỗng không thoả nên chẳng sinh vi phạm."),
    loi("A developer reads the Rego body as a list of actions executed in order and assumes that a missing field will automatically cause a rejection. An undefined expression can instead leave the rule with no result. Give missing fields an explicit fallback and test an object with no labels at all.",
      "Lập trình viên đọc thân Rego như danh sách thao tác chạy tuần tự rồi tưởng thiếu trường sẽ tự bị từ chối. Biểu thức không xác định có thể khiến luật chẳng sinh kết quả. Bạn đặt giá trị dự phòng rõ ràng cho trường thiếu rồi thử đối tượng không có nhãn nào."),
    h("The constraint decides who is affected",
      "Ràng buộc quyết định ai chịu tác động"),
    mau("yaml", `apiVersion: constraints.gatekeeper.sh/v1beta1
kind: LabflowRequiredLabel
metadata: {name: labflow-team}
spec:
  enforcementAction: dryrun
  match:
    namespaces: ["labflow"]
    kinds:
      - apiGroups: [""]
        kinds: ["Pod"]
  parameters: {key: team}`),
    p("The kind refers to the template’s generated resource. The name identifies this particular constraint and dryrun lets the team inspect violations before enforcing a denial. The match selects core API Pods in labflow, and the parameters supply the label key the Rego body reads.",
      "Loại đối tượng trỏ tới tài nguyên do mẫu sinh ra. Tên xác định ràng buộc cụ thể, còn dryrun cho đội xem vi phạm trước khi áp chế độ từ chối. Khối match chọn Pod thuộc API lõi ở labflow, còn parameters truyền tên nhãn mà thân Rego đọc."),
    p("Wait for the template to be ready before submitting the constraint. Review its status and audit findings, then try a new valid Pod and an invalid one in a controlled namespace. A report about existing objects may lag behind a change, so check the admission result separately.",
      "Bạn chờ mẫu sẵn sàng rồi mới gửi ràng buộc. Xem trạng thái và kết quả rà soát, sau đó thử một Pod hợp lệ và một Pod sai trong namespace kiểm soát được. Báo cáo đối tượng hiện có có thể chậm hơn thay đổi nên bạn kiểm riêng kết quả kiểm duyệt."),
    h("Could the API server do this by itself?",
      "API server tự làm được việc này không?"),
    p("For a small field check, Kubernetes provides ValidatingAdmissionPolicy on supported clusters. It evaluates CEL expressions inside the API server, and a binding determines where the policy applies and how violations are handled. Here is the expression portion for a Pod, with the object supplied by admission.",
      "Với phép kiểm trường đơn giản, Kubernetes có ValidatingAdmissionPolicy trên các cụm hỗ trợ. Cơ chế này tính biểu thức CEL ngay trong API server, còn bản gắn quyết định phạm vi áp dụng và cách xử lý vi phạm. Sau đây là phần biểu thức cho Pod với đối tượng do khâu kiểm duyệt cung cấp."),
    mau("text", `has(object.metadata.labels) &&
  'team' in object.metadata.labels &&
  object.metadata.labels['team'] != ''`),
    p("The first line ensures the map exists, the second tests membership and the last checks the value. The conjunction requires all three conditions, so an absent map should fail the validation without needing to fetch a missing entry. Test the policy and binding together because an unbound policy alone gives the team no enforcement.",
      "Dòng đầu bảo đảm tập nhãn tồn tại, dòng hai kiểm có khoá và dòng cuối xét giá trị. Phép nối đòi cả ba điều kiện nên thiếu tập nhãn sẽ làm phép kiểm trượt mà chẳng cần lấy mục không tồn tại. Bạn thử cả chính sách lẫn bản gắn vì riêng chính sách chưa gắn thì đội chưa có thực thi."),
    p("For LabFlow, a built-in check is a reasonable choice if the cluster supports it and the team needs only this validation. Gatekeeper fits a team already maintaining reusable Rego rules and reviewing audit findings. Kyverno fits a team that also wants Kubernetes-oriented mutation, generation and image verification in the same workflow.",
      "Với LabFlow, phép kiểm sẵn có là lựa chọn hợp lý nếu cụm hỗ trợ và đội chỉ cần luật này. Gatekeeper hợp với đội đang duy trì luật Rego dùng lại được và rà kết quả kiểm toán. Kyverno hợp với đội còn muốn sửa, sinh đối tượng và xác minh ảnh ngay trong cùng quy trình Kubernetes."),
    p("Before adding another engine, compare the operational work. Someone must test upgrades, explain admission errors and monitor the path that makes decisions. If two engines cover the same requirement, decide who owns the user-facing message so a developer can fix the failure on the first attempt.",
      "Trước khi thêm bộ máy mới, bạn so công việc vận hành. Phải có người thử nâng cấp, giải thích lỗi kiểm duyệt và theo dõi đường ra quyết định. Nếu hai bộ máy cùng xét một yêu cầu, bạn xác định ai phụ trách thông báo để lập trình viên sửa được ngay lần đầu."),
    p("One useful rehearsal is to ask a developer to submit a template with the label on the Deployment but missing from its Pod template. The controller may accept the workload and then fail to create the Pods. Trace that failure to the constraint and show where the label belongs so that a later replacement will inherit it as well.",
      "Một cách diễn tập là nhờ lập trình viên gửi mẫu có nhãn trên Deployment nhưng thiếu ở mẫu Pod. Hệ thống có thể nhận workload rồi thất bại khi tạo Pod. Bạn lần lỗi về ràng buộc và chỉ nơi cần đặt nhãn để bản thay thế sau này cũng nhận được."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run the local label review and predict which objects enter the scope of the constraint. Explain why a skipped object should have a different result from a passing one.","Bạn chạy phép rà nhãn cục bộ rồi dự đoán đối tượng nào thuộc phạm vi ràng buộc. Giải thích vì sao đối tượng bị bỏ qua cần kết quả khác đối tượng đạt."],
    ["Add a Pod with a blank string and one with a single space. Decide whether the original rule catches both and propose a stronger business requirement.","Thêm Pod có chuỗi rỗng và Pod có một dấu cách. Bạn xem luật gốc bắt được cả hai không rồi đề xuất yêu cầu nghiệp vụ chặt hơn."],
    ["Change the trial to a list of approved teams and compare the results. Write a message that helps an owner correct an invalid value.","Bạn chuyển đợt thử sang danh sách đội được duyệt rồi so kết quả. Viết thông báo giúp người phụ trách sửa giá trị sai."],
  ],
  giai: [
    chay(`const objects = JSON.parse(\`[
  {"name":"api","namespace":"labflow"},
  {"name":"jobs","namespace":"labflow","labels":{"team":""}},
  {"name":"web","namespace":"labflow","labels":{"team":"api"}},
  {"name":"demo","namespace":"dev"}
]\`);
for (const object of objects) {
  if (object.namespace !== "labflow") {
    console.log(object.name, "outside scope");
    continue;
  }
  const team = object.labels?.team ?? "";
  console.log(object.name, team === "" ? "missing or empty team" : "label present");
}`,
`api missing or empty team
jobs missing or empty team
web label present
demo outside scope`),
    p("The first two Pods fail because a missing map and an empty value both produce an empty string. The final object is outside the namespace, so the check never evaluates its labels. The script models the example and does not run a Rego or CEL interpreter.",
      "Hai Pod đầu trượt vì thiếu tập nhãn hay giá trị rỗng đều cho chuỗi rỗng. Đối tượng cuối ngoài namespace nên phép kiểm chẳng xét nhãn của nó. Script mô phỏng ví dụ và không chạy trình thông dịch Rego hay CEL."),
    p("A space is a nonempty string in this model, though Kubernetes has its own label syntax checks. An approved list such as api and jobs gives a stronger test, and a useful message tells the caller which values are accepted.",
      "Dấu cách là chuỗi khác rỗng trong mô hình này, dù Kubernetes có phép kiểm cú pháp nhãn riêng. Danh sách duyệt như api và jobs cho phép kiểm chặt hơn, còn thông báo hữu ích sẽ cho bên gửi biết giá trị nào được nhận."),
  ],
  tuKiem: [
    [["What does a template define?","Mẫu định nghĩa gì?"],["It defines a reusable kind of constraint and its evaluation logic. The separate constraint supplies the parameter and scope for an actual check.","Mẫu định nghĩa loại ràng buộc dùng lại được cùng cách đánh giá. Ràng buộc riêng cấp tham số và phạm vi cho phép kiểm cụ thể."]],
    [["Why test missing labels?","Vì sao thử trường hợp thiếu nhãn?"],["An undefined lookup can prevent a violation from being produced. A deliberate fallback makes the intended decision clear.","Lần tra không xác định có thể khiến luật không sinh vi phạm. Giá trị dự phòng được chọn rõ ràng giúp quyết định đúng ý."]],
    [["Does a CEL expression alone enforce anything?","Riêng biểu thức CEL có chặn được gì không?"],["The expression needs a policy and a matching binding. The binding also determines which actions follow a failed validation.","Biểu thức cần chính sách và bản gắn phù hợp. Bản gắn còn quyết định hành động khi phép kiểm trượt."]],
    [["Can a valid team label prove ownership?","Nhãn đội hợp lệ có chứng minh quyền sở hữu không?"],["A caller may copy another team’s name. Verify who can set the label and compare it with an authoritative ownership record.","Người gửi có thể chép tên đội khác. Bạn kiểm ai được gán nhãn rồi đối chiếu với hồ sơ phân công chính thức."]],
  ],
  phongVan: [
    [["When would you choose Gatekeeper?","Khi nào bạn chọn Gatekeeper?"],["“I would use it when the team already understands Rego and wants reusable constraints across namespaces. I would test the template with missing data before letting a constraint deny requests.”","“Em dùng khi đội đã hiểu Rego và muốn dùng lại ràng buộc ở nhiều namespace. Em thử mẫu với dữ liệu thiếu trước khi cho ràng buộc từ chối yêu cầu.”"]],
    [["Would you install an engine for one label?","Bạn có cài thêm bộ máy chỉ vì một nhãn không?"],["“I would check whether the cluster supports a built-in validation policy first. If that covers the requirement, I can keep the rule and its binding with our existing cluster configuration.”","“Em kiểm trước xem cụm có hỗ trợ chính sách kiểm sẵn có không. Nếu đủ yêu cầu, em giữ luật và bản gắn cùng cấu hình cụm hiện tại.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-8-5-service-mesh", "8.5 — mTLS between services and the service mesh question", "8.5 — mTLS giữa các dịch vụ và câu hỏi service mesh"),
  lien: [
    link("kubernetes", "k8s-8-4-chuoi-cung-ung", "Image security and admission", "Bảo mật ảnh và kiểm soát nhận"),
    link("kubernetes", "k8s-12-1-crd", "Custom resource definitions", "Định nghĩa tài nguyên riêng"),
  ],
});
