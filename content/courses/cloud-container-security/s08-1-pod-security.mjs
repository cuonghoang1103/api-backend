import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow API has three healthy replicas. The team switches the namespace to restricted enforcement, and the next rollout stalls with only the old replicas serving traffic. You will trace the rejection to a specific field and plan a migration that also covers the occasional debugging session.","API LabFlow có ba bản sao đang chạy tốt. Đội chuyển namespace sang chế độ bắt buộc mức restricted, rồi đợt triển khai tiếp theo đứng lại với các bản sao cũ vẫn phục vụ khách. Bạn sẽ lần từ thông báo từ chối về đúng trường cấu hình và lên kế hoạch chuyển đổi có tính cả những lần gỡ lỗi."],
  noiDung: [
    h("The controller has two jobs",
      "Bộ điều khiển làm hai việc"),
    p("When you submit a Deployment, the API server can accept its specification and a controller can subsequently request new Pods. Admission is the stage where the server checks whether a proposed change is acceptable after the caller has been authorized. Pod Security Admission, abbreviated PSA, applies a published set of safety checks to the Pod.",
      "Khi bạn gửi Deployment, API server có thể nhận khai báo rồi bộ điều khiển mới xin tạo Pod. Kiểm duyệt (admission) là lúc máy chủ xét thay đổi có chấp nhận được không sau khi đã kiểm quyền bên gửi. Pod Security Admission, viết tắt PSA, áp một bộ phép kiểm an toàn đã công bố cho Pod."),
    soDo("A[Deployment accepted] --> B[Controller requests Pod]; B --> C[PSA evaluates Pod]; C --> D[Start if admitted]; C --> E[Rejection in controller events]",
      "A[Nhận Deployment] --> B[Bộ điều khiển xin tạo Pod]; B --> C[PSA xét Pod]; C --> D[Khởi động nếu đạt]; C --> E[Báo từ chối ở sự kiện bộ điều khiển]"),
    p("The distinction explains why the original release looked healthy. Existing Pods keep running after a label change, and warnings on a workload template can coexist with an accepted Deployment. Check the events for the controller that tried to create the replacement and compare the actual Pod specification with the template in Git.",
      "Điều ấy giải thích vì sao bản phát hành cũ trông vẫn ổn. Pod hiện có tiếp tục chạy sau khi đổi nhãn, còn Deployment có thể được nhận dù mẫu workload sinh cảnh báo. Bạn xem sự kiện của bộ điều khiển đã xin tạo Pod thay thế rồi so khai báo Pod thực tế với mẫu trong Git."),
    h("Choose a standard and a consequence",
      "Chọn chuẩn và cách xử lý"),
    p("The Pod Security Standards define three levels. Privileged places no restrictions of its own, which sometimes suits trusted infrastructure with unusually broad needs. Baseline blocks common dangerous settings such as privileged containers and host directory mounts. Restricted adds checks for a more tightly confined workload, including how Linux processes start and what privileges they retain.",
      "Pod Security Standards định nghĩa ba mức. Privileged tự nó không đặt hạn chế, đôi khi phù hợp với hạ tầng tin cậy cần quyền rộng. Baseline chặn cấu hình nguy hiểm thường gặp như container đặc quyền và gắn thư mục máy chủ. Restricted thêm các phép kiểm chặt hơn, gồm cách tiến trình Linux khởi động và quyền nó giữ lại."),
    p("The namespace can use one level for enforcement and a stricter one for reporting. Enforce blocks violating Pods, warn returns a message to the caller and audit adds information to the audit event. The last mode needs a working audit pipeline if anyone is going to review the results later.",
      "Namespace có thể dùng một mức để chặn và mức chặt hơn để báo cáo. Enforce chặn Pod vi phạm, warn trả thông báo cho bên gọi, còn audit thêm thông tin vào sự kiện kiểm toán. Chế độ cuối cần đường chuyển log hoạt động để sau này có người xem kết quả."),
    mau("yaml", `apiVersion: v1
kind: Namespace
metadata:
  name: labflow
  labels:
    pod-security.kubernetes.io/enforce: baseline
    pod-security.kubernetes.io/warn: restricted
    pod-security.kubernetes.io/audit: restricted`),
    p("The metadata names the workspace and the three labels choose the consequences. A Pod that passes baseline but fails restricted may start while producing a warning and an audit annotation. For a controlled rollout, set the corresponding version labels to a standard supported by your cluster and review them at each upgrade.",
      "Metadata đặt tên vùng làm việc, còn ba nhãn chọn cách xử lý. Pod đạt baseline nhưng trượt restricted có thể khởi động đồng thời sinh cảnh báo và chú thích kiểm toán. Để kiểm soát đợt chuyển đổi, bạn đặt các nhãn phiên bản tương ứng theo chuẩn cụm hỗ trợ rồi rà lại mỗi lần nâng cấp."),
    loi("The team sees no warnings during a quiet week and assumes every workload is ready. The nightly import runs only at month end, so that template never reached admission during the trial. Include scheduled jobs, uncommon maintenance tasks and replacements on fresh nodes in the rehearsal.",
      "Đội không thấy cảnh báo suốt một tuần yên ắng nên tưởng mọi workload đã sẵn sàng. Tác vụ nhập dữ liệu chỉ chạy cuối tháng nên mẫu ấy chưa hề qua kiểm duyệt trong đợt thử. Bạn đưa cả công việc định kỳ, bảo trì ít gặp và việc thay Pod trên node mới vào buổi diễn tập."),
    h("Read the security context from the outside in",
      "Đọc cấu hình bảo mật từ ngoài vào trong"),
    p("The following Pod is a Linux example for the LabFlow API. The image reference is illustrative, and the application is assumed to listen on an unprivileged port and use a writable temporary directory. These assumptions matter because a security setting can pass admission and still break the application at startup.",
      "Pod dưới đây là ví dụ Linux cho API LabFlow. Tên ảnh dùng để minh hoạ, ứng dụng được giả định nghe trên cổng không cần đặc quyền và dùng thư mục tạm có thể ghi. Các giả định ấy quan trọng vì cấu hình bảo mật có thể qua kiểm duyệt mà vẫn làm ứng dụng hỏng lúc khởi động."),
    mau("yaml", `apiVersion: v1
kind: Pod
metadata: {name: api, namespace: labflow}
spec:
  automountServiceAccountToken: false
  securityContext:
    runAsNonRoot: true
    runAsUser: 10001
    seccompProfile: {type: RuntimeDefault}
  containers:
    - name: api
      image: registry.example/labflow/api:stable
      securityContext:
        allowPrivilegeEscalation: false
        capabilities: {drop: ["ALL"]}
        readOnlyRootFilesystem: true
      volumeMounts:
        - {name: scratch, mountPath: /tmp}
  volumes:
    - name: scratch
      emptyDir: {}`),
    p("The header identifies a single Pod, and the first setting under spec disables automatic credentials because this service never calls Kubernetes. The Pod security context supplies a non-root requirement, a numeric user and the runtime’s system call filter. A container can override some inherited settings, so inspect its own context as well.",
      "Phần đầu xác định một Pod, còn thiết lập đầu dưới spec tắt tự gắn thông tin xác thực vì dịch vụ này chẳng gọi Kubernetes. Cấu hình bảo mật cấp Pod yêu cầu người dùng thường, đặt mã người dùng dạng số và chọn bộ lọc lời gọi hệ thống của runtime. Container có thể ghi đè một số thiết lập được thừa hưởng, nên bạn xem cả cấu hình riêng của nó."),
    p("The container block names the image and prevents privilege gain on execution. Dropping all Linux capabilities removes special powers from the process. The read-only root filesystem is an additional team choice, and the mount connects the application’s temporary path to an emptyDir volume that lives with the Pod.",
      "Khối container đặt tên ảnh và ngăn nhận thêm quyền khi thực thi. Việc bỏ toàn bộ Linux capabilities lấy đi các quyền đặc biệt của tiến trình. Hệ thống tệp gốc chỉ đọc là lựa chọn bổ sung của đội, còn điểm gắn nối đường dẫn tạm của ứng dụng với volume emptyDir tồn tại cùng Pod."),
    p("The release failed because an init container that prepares the working directory still assumed it could run as root. Review every init container, which runs as part of startup, and every ordinary container, including ones inserted by other admission tools. The application’s own block may be perfect while another container causes rejection.",
      "Bản phát hành hỏng vì container khởi tạo thư mục làm việc vẫn giả định được chạy root. Bạn rà mọi init container tham gia khởi động và mọi container thường, kể cả phần do công cụ kiểm duyệt khác thêm vào. Khối của ứng dụng có thể đúng hết mà container khác vẫn khiến cả Pod bị từ chối."),
    h("Migration and exceptions",
      "Chuyển đổi và ngoại lệ"),
    p("Older clusters may have used PodSecurityPolicy, a mechanism removed in Kubernetes 1.25. Inventory what those policies used to allow or fill in automatically, then make the required settings explicit in workload templates. PSA checks compliance, so a missing value that used to be supplied automatically can now break a rollout.",
      "Cụm cũ có thể từng dùng PodSecurityPolicy, cơ chế đã bị gỡ ở Kubernetes 1.25. Bạn kiểm kê những gì chính sách cũ từng cho phép hoặc tự điền rồi khai rõ thiết lập cần thiết trong mẫu workload. PSA kiểm mức tuân thủ nên giá trị trước đây được tự điền mà giờ thiếu có thể làm hỏng đợt triển khai."),
    p("An ephemeral container is a temporary debugging container added to an existing Pod. Its security settings need review too, because debugging creates a new opportunity to introduce privileges. Rehearse the approved diagnostic workflow with a suitable image and separate authorization for the debugging operation.",
      "Ephemeral container là container gỡ lỗi tạm thời được thêm vào Pod đang có. Thiết lập bảo mật của nó cũng cần được rà vì gỡ lỗi tạo thêm cơ hội đưa quyền vào Pod. Bạn diễn tập quy trình chẩn đoán đã duyệt bằng ảnh phù hợp và quyền riêng cho thao tác gỡ lỗi."),
    p("If a node agent genuinely needs wider access, isolate it in a dedicated workspace and document who owns the exception, why it exists and when it expires. Restrict who can change namespace labels, since relaxing a label can affect every workload there. Recheck the exception after upgrades and remove it when the agent no longer needs it.",
      "Nếu tác nhân trên node thực sự cần quyền rộng hơn, bạn tách nó sang vùng riêng và ghi ai phụ trách ngoại lệ, lý do cùng hạn dùng. Bạn giới hạn người được sửa nhãn namespace vì nới một nhãn có thể ảnh hưởng mọi workload ở đó. Sau khi nâng cấp, bạn kiểm lại rồi gỡ ngoại lệ khi tác nhân hết cần."),
    p("For the LabFlow import job, the practical fix was to arrange access to the scratch directory before the job started. The team tested the same numeric user in the image and in the Pod, then ran a small import that created and removed a temporary file. That test caught a permission error which the admission report could never have predicted.",
      "Với tác vụ nhập dữ liệu của LabFlow, cách sửa là chuẩn bị quyền trên thư mục tạm trước khi tác vụ chạy. Đội thử cùng mã người dùng trong ảnh và trong Pod rồi chạy một lượt nhập nhỏ có tạo và xoá tệp tạm. Phép thử phát hiện lỗi quyền mà bản báo cáo kiểm duyệt chẳng thể dự báo."),
    p("Keep the resulting template with the release record. When a later rollout fails, compare the accepted and rejected versions field by field, including changes made by tools that inject containers. You can then send the application team a precise correction rather than asking them to relax the entire namespace.",
      "Bạn giữ mẫu đã thử cùng hồ sơ phát hành. Nếu lần triển khai sau hỏng, bạn so từng trường của bản được nhận và bản bị từ chối, kể cả thay đổi do công cụ tự thêm container. Nhờ vậy bạn gửi được chỗ cần sửa cụ thể cho đội ứng dụng mà không phải xin nới cả namespace."),
  ],
  may: true, phut: 30,
  viec: [
    ["Save the script as pod.cjs, run <code>node pod.cjs</code> and explain why the startup container fails even though the API passes. Identify the field that can inherit a Pod value.","Bạn lưu script thành pod.cjs, chạy <code>node pod.cjs</code> rồi giải thích vì sao container khởi tạo trượt dù API đạt. Tìm trường có thể thừa hưởng giá trị cấp Pod."],
    ["Repair the startup settings, then add a debugging container that explicitly requests root. Compare the result with a container that inherits the Pod setting.","Bạn sửa cấu hình khởi tạo rồi thêm container gỡ lỗi yêu cầu root rõ ràng. So kết quả với container thừa hưởng thiết lập của Pod."],
    ["Write a rollout plan that keeps baseline enforced while the team fixes the remaining warnings. Include a test for application writes to temporary storage.","Bạn viết kế hoạch giữ baseline bắt buộc trong khi đội sửa các cảnh báo còn lại. Kèm phép thử ứng dụng ghi vào vùng tạm."],
  ],
  giai: [
    chay(`const spec = JSON.parse(\`{
  "securityContext":{"runAsNonRoot":true,"seccompProfile":{"type":"RuntimeDefault"}},
  "containers":[{"name":"api","securityContext":{"allowPrivilegeEscalation":false,"capabilities":{"drop":["ALL"]}}}],
  "initContainers":[{"name":"prepare","securityContext":{"runAsNonRoot":false,"allowPrivilegeEscalation":false}}]
}\`);
for (const group of ["containers", "initContainers", "ephemeralContainers"]) {
  for (const container of spec[group] ?? []) {
    const settings = {...spec.securityContext, ...container.securityContext};
    const issues = [];
    if (!settings.runAsNonRoot || settings.runAsUser === 0) issues.push("non-root");
    if (settings.allowPrivilegeEscalation !== false) issues.push("escalation");
    if (!settings.capabilities?.drop?.includes("ALL")) issues.push("drop ALL");
    if (!settings.seccompProfile) issues.push("seccomp");
    console.log(container.name, issues.join(", ") || "selected checks passed");
  }
}`,
`api selected checks passed
prepare non-root, drop ALL`),
    p("The startup container overrides the non-root requirement and omits the drop list. Remove the override and add the missing capability setting. The check covers only selected Linux controls, so a clean result still needs a full admission test.",
      "Container khởi tạo ghi đè yêu cầu chạy thường và thiếu danh sách quyền cần bỏ. Bạn bỏ phần ghi đè rồi bổ sung thiết lập capability. Phép kiểm chỉ xét vài biện pháp Linux nên kết quả sạch vẫn cần được kiểm duyệt đầy đủ."),
    p("Try the repaired template in a test namespace, including a new replica and a scheduled job. Verify temporary writes and diagnostic access, then move enforcement to restricted once the team can recreate every required workload.",
      "Bạn thử mẫu đã sửa trong namespace thử nghiệm, gồm bản sao mới và tác vụ định kỳ. Kiểm việc ghi tạm cùng quyền chẩn đoán rồi chuyển sang bắt buộc restricted khi đội tạo lại được mọi workload cần thiết."),
  ],
  tuKiem: [
    [["Why did the old replicas survive?","Vì sao bản sao cũ vẫn sống?"],["A label change does not evict existing Pods. The problem appears when a controller requests a replacement that fails admission.","Đổi nhãn không đuổi Pod hiện có. Vấn đề xuất hiện khi bộ điều khiển xin tạo bản thay thế trượt kiểm duyệt."]],
    [["Does restricted require a read-only root filesystem?","Restricted có bắt buộc hệ thống tệp gốc chỉ đọc không?"],["That is an additional hardening choice. A team can enforce it separately if the application has suitable writable mounts.","Đó là lựa chọn gia cố bổ sung. Đội có thể áp luật riêng khi ứng dụng đã có điểm gắn cho phép ghi phù hợp."]],
    [["What if a container overrides the Pod user?","Nếu container ghi đè người dùng cấp Pod thì sao?"],["Inspect the effective container settings. An explicit root user can violate the standard despite a safe default at Pod level.","Bạn xem thiết lập thực tế của container. Khai rõ người dùng root có thể vi phạm chuẩn dù cấp Pod có mặc định an toàn."]],
    [["Why pin a policy version?","Vì sao cố định phiên bản chính sách?"],["A pinned standard helps the team reproduce its checks across upgrades. Review the newer standard deliberately so that pinning does not become permanent neglect.","Cố định chuẩn giúp đội lặp lại phép kiểm qua các lần nâng cấp. Bạn chủ động rà chuẩn mới để bản cố định không bị bỏ quên mãi."]],
  ],
  phongVan: [
    [["How would you roll out restricted safely?","Bạn áp restricted an toàn thế nào?"],["“I keep baseline enforced and collect restricted warnings and audit records. I recreate each workload in a test namespace, including jobs and debugging sessions, before changing the production label.”","“Em giữ baseline bắt buộc rồi thu cảnh báo và log kiểm toán của restricted. Em tạo lại từng workload trong namespace thử, có cả tác vụ định kỳ và phiên gỡ lỗi, trước khi đổi nhãn môi trường thật.”"]],
    [["What would you do with an incompatible agent?","Bạn xử lý tác nhân không tương thích thế nào?"],["“I would first ask which field it needs and why. If the need is real, I isolate it, limit who can deploy there and give the exception an expiry date.”","“Em hỏi trước tác nhân cần trường nào và vì sao. Nếu nhu cầu có thật, em tách nó ra, giới hạn người được triển khai ở đó và đặt hạn cho ngoại lệ.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-8-2-network-policy", "8.2 — NetworkPolicy that actually isolates: default deny and egress", "8.2 — NetworkPolicy cô lập thật: mặc định chặn và chặn chiều ra"),
  lien: [
    link("kubernetes", "k8s-8-3-pod-security", "Pod Security Standards", "Chuẩn an toàn Pod"),
    link("kubernetes", "k8s-8-4-chuoi-cung-ung", "Image security and admission", "Bảo mật ảnh và kiểm soát nhận"),
  ],
});
