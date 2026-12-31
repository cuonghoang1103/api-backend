import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["The LabFlow API has three healthy replicas. The team switches the namespace to restricted enforcement, and the next rollout stalls with only the old replicas serving traffic. You will trace the rejection to a specific field and plan a migration that also covers the occasional debugging session.","API LabFlow có ba bản sao đang chạy tốt. Đội chuyển namespace sang chế độ bắt buộc mức restricted, rồi đợt triển khai tiếp theo đứng lại với các bản sao cũ vẫn phục vụ khách. Bạn sẽ lần từ thông báo từ chối về đúng trường cấu hình và lên kế hoạch chuyển đổi có tính cả những lần gỡ lỗi."],
  noiDung: [
    h("The controller has two jobs",
      "Bộ điều khiển làm hai việc"),
    p("The release engineer sees a successful response because the API server has accepted the Deployment. A controller then uses its template to request three new Pods, and each request has to pass admission, the check on what an authorized caller is asking the cluster to accept. Pod Security Admission, or PSA, is the part that checks the safety of the proposed Pod.",
      "Kỹ sư phát hành thấy phản hồi thành công vì API server đã nhận Deployment. Sau đó bộ điều khiển dùng mẫu ấy để xin tạo ba Pod mới, mỗi yêu cầu đều phải qua khâu kiểm duyệt (admission) để xem cấu hình người đã được cấp quyền gửi lên có được nhận không. Pod Security Admission (PSA) là phần kiểm độ an toàn của Pod sắp tạo."),
    soDo("A[Deployment accepted] --> B[Controller requests Pod]; B --> C[PSA evaluates Pod]; C --> D[Start if admitted]; C --> E[Rejection in controller events]",
      "A[Nhận Deployment] --> B[Bộ điều khiển xin tạo Pod]; B --> C[PSA xét Pod]; C --> D[Khởi động nếu đạt]; C --> E[Báo từ chối ở sự kiện bộ điều khiển]"),
    p("The distinction explains why the original release looked healthy. Existing Pods keep running after a label change, and warnings on a workload template can coexist with an accepted Deployment. Check the events for the controller that tried to create the replacement and compare the actual Pod specification with the template in Git.",
      "Điều ấy giải thích vì sao bản phát hành cũ trông vẫn ổn. Pod hiện có tiếp tục chạy sau khi đổi nhãn, còn Deployment có thể được nhận dù mẫu workload sinh cảnh báo. Bạn xem sự kiện của bộ điều khiển đã xin tạo Pod thay thế rồi so khai báo Pod thực tế với mẫu trong Git."),
    h("Choose a standard and a consequence",
      "Chọn chuẩn và cách xử lý"),
    p("The platform team needs a way to keep an application from requesting the powers of a node agent. The Pod Security Standards offer three choices. Privileged adds no restrictions of its own, baseline blocks common hazards such as privileged containers and host mounts, and restricted goes further by checking how Linux processes start and which powers they keep.",
      "Đội nền tảng cần cách ngăn ứng dụng xin những quyền vốn dành cho tác nhân trên node. Bộ chuẩn Pod Security Standards cho đội ba lựa chọn. Privileged tự nó không đặt hạn chế, baseline chặn những nguy cơ thường gặp như container đặc quyền và gắn thư mục máy chủ, còn restricted kiểm thêm cách tiến trình Linux khởi động và quyền nó giữ lại."),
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
    p("Read the labels under labflow in order. Enforce keeps baseline as the minimum for admission, while warn and audit report what would fail restricted. A Pod can therefore start and still give its owner a warning, which buys the team time to fix the template before changing the enforcement level.",
      "Bạn đọc lần lượt các nhãn dưới labflow. Enforce giữ baseline làm mức tối thiểu để được nhận, còn warn và audit báo những gì sẽ trượt restricted. Nhờ vậy Pod vẫn khởi động mà người phụ trách vẫn nhận cảnh báo, có thời gian sửa mẫu trước khi đổi mức bắt buộc."),
    p("The version labels default to latest, so the meaning of a level can change when you upgrade the cluster. From v1.34, baseline also checks the host field in probes and lifecycle hooks. A Pod that ran before the upgrade can therefore fail on replacement, which is why the team pins the tested version and reviews that choice before each upgrade.",
      "Nhãn phiên bản mặc định là latest nên ý nghĩa từng mức có thể đổi khi nâng cụm. Từ v1.34, baseline kiểm thêm trường host trong phép dò sức khoẻ (probe) và móc vòng đời (lifecycle hook). Pod chạy được trước khi nâng cấp vì thế có thể bị từ chối khi tạo lại, nên đội cố định phiên bản đã thử rồi rà lại trước mỗi lần nâng cấp."),
    loi("The team sees no warnings during a quiet week and assumes every workload is ready. The nightly import runs only at month end, so that template never reached admission during the trial. Include scheduled jobs, uncommon maintenance tasks and replacements on fresh nodes in the rehearsal.",
      "Đội không thấy cảnh báo suốt một tuần yên ắng nên tưởng mọi workload đã sẵn sàng. Tác vụ nhập dữ liệu chỉ chạy cuối tháng nên mẫu ấy chưa hề qua kiểm duyệt trong đợt thử. Bạn đưa cả công việc định kỳ, bảo trì ít gặp và việc thay Pod trên node mới vào buổi diễn tập."),
    p("For LabFlow, the first check before switching enforcement is the server-side trial below. It is for reading only and was not run here. The label command asks the server to evaluate the change, overwrite allows an existing label to be replaced, and dry-run prevents the change from being saved. The server warns about running Pods that violate restricted without changing the namespace.",
      "Với LabFlow, phép thử đầu tiên trước khi đổi mức bắt buộc là nhờ máy chủ xét thử như dưới đây. Lệnh dùng để đọc hiểu, chưa chạy. Lệnh label đề nghị máy chủ xét thay đổi, overwrite cho phép thay nhãn có sẵn, còn dry-run ngăn việc lưu thay đổi. Máy chủ cảnh báo về những Pod đang chạy vi phạm restricted mà không đổi namespace."),
    mau("bash", `kubectl label --dry-run=server --overwrite ns labflow pod-security.kubernetes.io/enforce=restricted`),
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
    p("What happens when the engineer adds a temporary debugging container to a running Pod? Both baseline and restricted check these containers under <code>ephemeralContainers</code>. The default profile for <code>kubectl debug</code> is general, so in a restricted namespace choose <code>--profile=restricted</code> and test the approved diagnostic image before the next incident.",
      "Chuyện gì xảy ra khi kỹ sư thêm container gỡ lỗi tạm vào Pod đang chạy? Cả baseline lẫn restricted đều kiểm các container ấy trong <code>ephemeralContainers</code>. Hồ sơ mặc định của <code>kubectl debug</code> là general, nên ở namespace restricted bạn chọn <code>--profile=restricted</code> rồi thử ảnh chẩn đoán đã duyệt trước khi gặp sự cố tiếp theo."),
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
    [["Does restricted require a read-only root filesystem?","Restricted có bắt buộc hệ thống tệp gốc chỉ đọc không?"],["Restricted does not require a read-only root filesystem. LabFlow adds that safeguard separately and gives the API a writable volume at /tmp so it can still create temporary files.","Restricted không bắt buộc hệ thống tệp gốc chỉ đọc. LabFlow thêm biện pháp ấy riêng rồi cấp cho API volume ghi được ở /tmp để ứng dụng vẫn tạo được tệp tạm."]],
    [["What if a container overrides the Pod user?","Nếu container ghi đè người dùng cấp Pod thì sao?"],["Inspect the effective container settings. An explicit root user can violate the standard despite a safe default at Pod level.","Bạn xem thiết lập thực tế của container. Khai rõ người dùng root có thể vi phạm chuẩn dù cấp Pod có mặc định an toàn."]],
    [["Why pin a policy version?","Vì sao cố định phiên bản chính sách?"],["Pinning lets the team test new checks before they affect replacements. For example, baseline started checking the host field in probes and lifecycle hooks in v1.34, so leaving the version at latest can change the result after an upgrade.","Cố định phiên bản giúp đội thử luật mới trước khi chúng ảnh hưởng Pod thay thế. Chẳng hạn, từ v1.34 baseline kiểm trường host trong probe và lifecycle hook, nên giữ phiên bản ở latest có thể khiến kết quả đổi sau khi nâng cấp."]],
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
