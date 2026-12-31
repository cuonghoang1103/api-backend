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
    p("Suppose the platform team wants to check team labels in ten namespaces without maintaining ten copies of the same rule. Open Policy Agent, or OPA, evaluates a rule against structured input, and Gatekeeper brings that approach to Kubernetes admission and audits. The team writes the logic once in a template, then gives each namespace a constraint that names the label it needs.",
      "Giả sử đội nền tảng muốn kiểm nhãn đội phụ trách ở mười namespace mà không phải sửa mười bản sao của cùng một luật. Open Policy Agent (OPA) xét luật trên dữ liệu có cấu trúc, còn Gatekeeper đưa cách làm ấy vào kiểm duyệt và rà soát Kubernetes. Đội viết logic một lần trong mẫu rồi cấp cho từng namespace một ràng buộc nêu tên nhãn cần có."),
    p("Read the rule below as Rego v0, which remains the default for <code>targets[].rego</code>. If the team writes Rego v1, Gatekeeper 3.19 and later support placing the code under <code>targets[].code[]</code> with <code>engine: Rego</code> and <code>source.version: \"v1\"</code>. This example is for reading only and was not run here.",
      "Bạn đọc luật dưới đây theo Rego v0, vẫn là mặc định cho <code>targets[].rego</code>. Nếu đội viết Rego v1 thì từ Gatekeeper 3.19 có thể đặt mã trong <code>targets[].code[]</code> với <code>engine: Rego</code> và <code>source.version: \"v1\"</code>. Mẫu này dùng để đọc hiểu, chưa chạy."),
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
    p("The first lines name the ConstraintTemplate labflowrequiredlabel. Under crd, the team names the new resource kind LabflowRequiredLabel so it can create individual constraints from the template. The schema says the parameters form an object and key must be a string of at least one character. If the team forgets the required key, Kubernetes can reject the constraint before a Pod ever reaches the rule.",
      "Những dòng đầu đặt tên ConstraintTemplate là labflowrequiredlabel. Dưới crd, đội đặt tên loại tài nguyên mới là LabflowRequiredLabel để tạo từng ràng buộc từ mẫu. Lược đồ quy định tham số tạo thành một đối tượng và key phải là chuỗi dài ít nhất một ký tự. Nếu đội quên khai khoá bắt buộc, Kubernetes có thể từ chối ràng buộc trước khi Pod nào phải qua luật ấy."),
    p("The target identifies the admission integration and the package groups the Rego rule. Read the body as a set of conditions that must hold together. It takes the key from the constraint, looks up labels on the reviewed object and substitutes an empty map when the labels field is missing.",
      "Đích xác định phần tích hợp kiểm duyệt, còn package nhóm luật Rego. Bạn đọc thân luật như một tập điều kiện phải cùng đúng. Nó lấy khoá từ ràng buộc, tìm nhãn trên đối tượng đang xét và dùng tập rỗng khi thiếu trường nhãn."),
    p("The next lookup defaults to an empty string when the requested key is absent. If that value is empty, the final line builds a message containing the key and the rule produces a violation. A value such as ops passes this check because the equality test fails and no violation is produced.",
      "Lần tra tiếp theo dùng chuỗi rỗng khi thiếu khoá cần tìm. Nếu giá trị rỗng, dòng cuối dựng thông báo chứa tên khoá và luật sinh vi phạm. Giá trị như ops qua phép kiểm vì điều kiện bằng chuỗi rỗng không thoả nên chẳng sinh vi phạm."),
    p("Now try reading the rule with a specific Pod in mind. If the LabFlow worker has labels for its application and release but no team label, the first lookup succeeds and the second returns the empty string. That is why the message can name the precise missing key even when several other labels are present.",
      "Giờ bạn thử đọc luật với một Pod cụ thể. Nếu worker LabFlow có nhãn ứng dụng và bản phát hành nhưng thiếu nhãn team, lần tra đầu thành công còn lần thứ hai trả chuỗi rỗng. Vì vậy thông báo vẫn chỉ được đúng khoá thiếu dù Pod có nhiều nhãn khác."),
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
    p("Consider the developer who added team to the Deployment itself. The constraint looks at the Pod, so the developer needs to put that label in the Pod template too. Checking the generated object explains why a perfectly reasonable change to the Deployment metadata left the warning in place.",
      "Bạn hình dung lập trình viên đã thêm team vào chính Deployment. Ràng buộc xét Pod, nên bạn ấy cần đặt nhãn ấy trong mẫu Pod nữa. Nhìn đối tượng được sinh ra sẽ giúp bạn giải thích vì sao sửa metadata của Deployment rồi mà cảnh báo vẫn còn."),
    h("Could the API server do this by itself?",
      "API server tự làm được việc này không?"),
    p("For a single label check, LabFlow can use ValidatingAdmissionPolicy, stable and enabled by default since Kubernetes 1.30. Almost every supported cluster has it, and the API server evaluates the CEL expression itself. That saves the team from running a separate webhook for this particular check.",
      "Để kiểm một nhãn, LabFlow có thể dùng ValidatingAdmissionPolicy, đã ổn định và bật sẵn từ Kubernetes 1.30. Gần như mọi cụm còn được hỗ trợ đều có cơ chế này và chính API server tính biểu thức CEL. Nhờ vậy đội khỏi vận hành webhook riêng chỉ cho phép kiểm ấy."),
    mau("text", `has(object.metadata.labels) &&
  'team' in object.metadata.labels &&
  object.metadata.labels['team'] != ''`),
    p("The first line asks whether the map exists, the second looks for team and the last compares its value with an empty string. If the map is missing, the first condition fails before the expression tries to read the entry. The binding supplies the scope and <code>validationActions</code>, so start with <code>[Warn, Audit]</code> and switch to <code>[Deny]</code> after the owners fix their templates.",
      "Dòng đầu hỏi tập nhãn có tồn tại không, dòng hai tìm khoá team và dòng cuối so giá trị với chuỗi rỗng. Nếu thiếu tập nhãn, điều kiện đầu trượt trước khi biểu thức phải đọc mục ấy. Bản gắn quy định phạm vi và <code>validationActions</code>, nên bạn bắt đầu với <code>[Warn, Audit]</code> rồi đổi sang <code>[Deny]</code> sau khi các đội sửa mẫu."),
    p("A team already maintaining Rego rules and reviewing Gatekeeper findings can reuse that work for LabFlow. If the only extra requirement is to change an object, Kubernetes also has MutatingAdmissionPolicy, stable since 1.36. Kyverno becomes useful when the team wants to generate related resources, verify images, report violations and manage exceptions together.",
      "Đội đang duy trì luật Rego và rà kết quả Gatekeeper có thể tận dụng công việc ấy cho LabFlow. Nếu yêu cầu thêm chỉ là sửa đối tượng, Kubernetes đã có MutatingAdmissionPolicy ổn định từ 1.36. Kyverno có lợi thế khi đội muốn sinh tài nguyên liên quan, xác minh ảnh, báo cáo vi phạm và quản lý ngoại lệ cùng một chỗ."),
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
    [["Does a CEL expression alone enforce anything?","Riêng biểu thức CEL có chặn được gì không?"],["The expression needs a policy and a matching binding before it affects requests. The binding’s validationActions can start with Warn and Audit, then move to Deny when the affected teams are ready.","Biểu thức cần chính sách và bản gắn khớp yêu cầu mới có tác dụng. Bạn có thể đặt validationActions của bản gắn ở Warn và Audit trước rồi chuyển sang Deny khi các đội chịu tác động đã sẵn sàng."]],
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
