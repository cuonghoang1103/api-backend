import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["A thumbnail service at LabFlow has a bug that lets someone run a command inside its Pod. The process runs without root privileges, yet it can reach the database and make administrative requests to Kubernetes. You need to tell the team which doors were open and prove that closing one door leaves the other two working as intended.","Dịch vụ tạo ảnh thu nhỏ của LabFlow có lỗi khiến người ngoài chạy được lệnh trong Pod. Tiến trình đã chạy bằng người dùng thường mà vẫn nối tới cơ sở dữ liệu và gửi được yêu cầu quản trị Kubernetes. Bạn cần chỉ ra những cửa nào đang mở và kiểm tra xem khi đóng một cửa, hai cửa kia còn hoạt động đúng ý mình không."],
  noiDung: [
    h("Three locks in one building",
      "Ba lớp khoá trong một toà nhà"),
    p("In Chapter 6 you took privileges away from individual Linux processes, made filesystems read-only and limited resource use. Now a dozen services share a cluster, and the interesting question is what one service can do to another. If you took Chapter 8 of the Kubernetes course, you already know the three tools we need. This time we will follow the same incident through all three.",
      "Chương 6 đã giúp bạn bớt quyền của tiến trình Linux, khoá đĩa chỉ đọc và đặt trần tài nguyên. Giờ hàng chục dịch vụ dùng chung một cụm, bạn cần biết một dịch vụ có thể làm gì với dịch vụ khác. Nếu đã học Chương 8 của khoá Kubernetes, bạn từng gặp cả ba công cụ dưới đây. Lần này ta theo dấu một sự cố qua cả ba lớp."),
    p("Picture an office building where a badge opens the control room and lets its holder press certain buttons. That is role-based access control, or RBAC, at the API server that accepts cluster management requests. Partitions between rooms play the part of NetworkPolicy, which governs traffic between Pods. The rules for what equipment you can bring into each room are Pod Security.",
      "Bạn hình dung một toà nhà văn phòng có thẻ từ để vào phòng điều khiển và bấm một số nút nhất định. Đó là phân quyền theo vai trò, hay RBAC, ở API server nhận yêu cầu quản trị cụm. Vách ngăn giữa các phòng giống NetworkPolicy, bộ luật chi phối lưu lượng giữa các Pod. Còn nội quy về thiết bị được mang vào phòng chính là Pod Security."),
    soDo("A[API request] --> B[RBAC checks permission]; B --> C[Pod Security checks new Pod]; C --> D[NetworkPolicy governs traffic]",
      "A[Yêu cầu API] --> B[RBAC kiểm quyền]; B --> C[Pod Security xét Pod mới]; C --> D[NetworkPolicy kiểm luồng mạng]"),
    p("Suppose the thumbnail process has already been compromised. Its attempt to connect to PostgreSQL never goes through the API server, so taking away its badge alone leaves that route open. The network partition can still stop the connection, which is what people mean by defence in depth.",
      "Giả sử kẻ xấu đã điều khiển được tiến trình tạo ảnh thu nhỏ. Lúc nó nối tới PostgreSQL, gói tin chẳng đi qua API server nên bạn có thu thẻ từ thì đường tới cơ sở dữ liệu vẫn mở. Vách ngăn mạng còn có thể chặn kết nối ấy, đó là ý nghĩa của phòng thủ nhiều lớp (defence in depth)."),
    h("What the badge actually opens",
      "Thẻ từ mở được cửa nào?"),
    p("A subject can be a person, a group or a machine identity called a ServiceAccount. A Role describes allowed actions, and a RoleBinding connects subjects to that list within a namespace, a named workspace in the cluster. Here the web service needs to look up its Pods and ordinary configuration in production, so the team gives it a badge called web-sa.",
      "Chủ thể có thể là người dùng, nhóm hoặc danh tính máy gọi là ServiceAccount. Role mô tả các việc được phép làm, còn RoleBinding nối chủ thể với danh sách đó trong một namespace, tức vùng làm việc có tên trong cụm. Dịch vụ web cần tra Pod và cấu hình thường ở môi trường sản xuất nên đội cấp thẻ web-sa cho nó."),
    mau("yaml", `apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata: {name: web-reader, namespace: prod}
rules:
  - apiGroups: [""]
    resources: [pods, configmaps]
    verbs: [get, list]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata: {name: web-access, namespace: prod}
subjects:
  - {kind: ServiceAccount, name: web-sa, namespace: prod}
roleRef:
  {apiGroup: rbac.authorization.k8s.io, kind: Role, name: web-reader}`),
    p("Start at the top of the file, where the API version and kind tell Kubernetes to create a Role called web-reader in prod. Under rules, the empty string selects the core API group, so the next line can name Pods and ConfigMaps. The verbs let web-sa fetch one object with get or ask for the whole collection with list, and neither verb applies to Secrets here.",
      "Bạn đọc từ đầu tệp, nơi phiên bản API và loại đối tượng cho Kubernetes biết cần tạo Role web-reader trong prod. Dưới rules, chuỗi rỗng chọn nhóm API lõi để dòng tiếp theo nêu được Pod và ConfigMap. Hai động từ cho web-sa lấy một đối tượng bằng get hoặc xin cả danh sách bằng list, nhưng trong luật này cả hai đều không áp dụng cho Secret."),
    p("Below the separator, the RoleBinding called web-access names web-sa under subjects, then uses roleRef to point back to web-reader. If several teams need the same list of permissions, you can define it once in a ClusterRole and use a RoleBinding in each namespace. Reserve a ClusterRoleBinding for a grant that really needs cluster-wide reach, such as listing nodes.",
      "Dưới vạch phân cách, RoleBinding tên web-access ghi web-sa ở mục subjects rồi dùng roleRef trỏ về web-reader. Nếu nhiều đội cần cùng danh sách quyền, bạn có thể định nghĩa một lần trong ClusterRole rồi dùng RoleBinding ở từng namespace. Chỉ khi thật sự cần quyền toàn cụm, chẳng hạn xem danh sách node, bạn mới dùng ClusterRoleBinding."),
    p("RBAC adds grants together. If another binding gives web-sa permission to read Secrets, removing that verb from web-reader changes nothing about the second grant. Ask the server about the precise action you care about rather than judging by a role name. These commands are for reading only and were not run here.",
      "RBAC cộng dồn các quyền được cấp. Nếu bản gắn khác cho web-sa đọc Secret, việc bỏ quyền ấy khỏi web-reader chẳng ảnh hưởng gì tới bản gắn kia. Bạn nên hỏi máy chủ về đúng hành động mình quan tâm thay vì đoán theo tên vai trò. Các lệnh dưới đây dùng để đọc hiểu, chưa chạy."),
    mau("bash", `kubectl auth can-i get pods -n prod --as=system:serviceaccount:prod:web-sa
kubectl auth can-i get secrets -n prod --as=system:serviceaccount:prod:web-sa
kubectl auth can-i --list -n prod --as=system:serviceaccount:prod:web-sa`),
    p("The first two questions should give yes and no if the example is the only relevant grant. The last asks for a summary in that namespace, which can be incomplete with some authorizers. Acting as another identity requires separate permission, so a refusal to impersonate tells you little about web-sa itself.",
      "Hai câu đầu dự kiến cho kết quả có và không nếu chỉ có quyền trong ví dụ. Câu cuối xin bảng tổng hợp trong namespace đó, có thể thiếu khi cụm dùng một số bộ xét quyền. Đóng vai danh tính khác cần quyền riêng, nên việc bị từ chối đóng vai chẳng nói được mấy về web-sa."),
    h("Who can reach the database?",
      "Ai nối được tới cơ sở dữ liệu?"),
    p("By default, ordinary Pods can usually talk across namespaces. LabFlow wants only the API to reach PostgreSQL on TCP port 5432. The policy selects the database by label and isolates incoming traffic, called ingress. A second selector identifies the allowed clients in the same namespace.",
      "Theo mặc định, Pod thông thường có thể gọi nhau qua ranh giới namespace. LabFlow muốn chỉ nhóm API nối được tới PostgreSQL qua TCP cổng 5432. Chính sách chọn cơ sở dữ liệu theo nhãn rồi cô lập chiều vào, gọi là ingress. Bộ chọn thứ hai xác định nhóm khách được phép trong cùng namespace."),
    mau("yaml", `apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata: {name: db-ingress, namespace: prod}
spec:
  podSelector: {matchLabels: {app: db}}
  policyTypes: [Ingress]
  ingress:
    - from:
        - podSelector: {matchLabels: {app: api}}
      ports:
        - {protocol: TCP, port: 5432}`),
    p("Read down to the name db-ingress in prod and ask which Pods the first selector picks. It picks the database, so Ingress controls traffic coming into that database. The next selector allows clients labelled app: api in the same namespace, and the last line limits the allowance to TCP 5432. If the thumbnail worker still connects, look for another policy that also selects the database, since allowances add up.",
      "Bạn đọc tới tên db-ingress trong prod rồi xem bộ chọn đầu tiên chọn Pod nào. Nó chọn cơ sở dữ liệu, vậy Ingress kiểm chiều vào của cơ sở dữ liệu ấy. Bộ chọn tiếp theo cho khách mang nhãn app: api trong cùng namespace đi qua, còn dòng cuối giới hạn ở TCP 5432. Nếu worker ảnh thu nhỏ vẫn nối được, bạn tìm chính sách khác cũng chọn cơ sở dữ liệu vì các đường được mở sẽ cộng lại."),
    loi("The deployment succeeded, so the team assumes the partition is in place. The network plugin using the Container Network Interface (CNI), may have no policy enforcement, or the selector may miss the actual Pods. Try a fresh connection from both an approved client and an unrelated one, since a timeout alone could mean the database is down.",
      "Đội thấy triển khai thành công nên tưởng đã có vách ngăn. Trình bổ trợ mạng theo chuẩn Container Network Interface (CNI), có thể không thực thi chính sách, hoặc bộ chọn lại trượt nhãn Pod thật. Bạn thử kết nối mới từ cả khách được phép lẫn khách ngoài nhóm, vì chỉ thấy hết thời gian chờ thì có khi cơ sở dữ liệu đang hỏng."),
    p("Calico and Cilium can enforce these rules. When you also isolate outbound traffic, called egress, remember the name lookup that comes before a database connection. Without a path to the DNS resolver, normally on port 53, the client can fail before it even knows the database address.",
      "Calico và Cilium có thể thực thi các luật này. Khi cô lập thêm chiều ra (egress), bạn nhớ bước tra tên diễn ra trước khi nối cơ sở dữ liệu. Thiếu đường tới bộ phân giải DNS, thường ở cổng 53, máy khách có thể gặp lỗi ngay khi còn chưa biết địa chỉ đích."),
    h("What gets through admission?",
      "Cấu hình nào qua được khâu kiểm duyệt?"),
    p("Pod Security Admission checks a Pod against a published standard before accepting it. Kubernetes removed the older PodSecurityPolicy in 1.25. The three profiles range from privileged, which imposes no restrictions of its own, through baseline, which blocks common dangerous settings, to restricted, which requires tighter safeguards.",
      "Pod Security Admission kiểm Pod theo một bộ chuẩn trước khi nhận. Kubernetes đã bỏ cơ chế cũ PodSecurityPolicy ở bản 1.25. Mức privileged tự nó không đặt hạn chế, baseline chặn những cấu hình nguy hiểm thường gặp, còn restricted đòi hỏi nhiều biện pháp bảo vệ hơn."),
    p("You choose a profile for each mode with namespace labels. Warn tells the caller about violations and audit records them for review when audit logging is configured. Enforce rejects a violating new Pod, so test the first two modes before switching production over.",
      "Bạn chọn mức cho từng chế độ bằng nhãn namespace. Warn báo vi phạm cho bên gửi, còn audit ghi dấu để xem lại khi có cấu hình nhật ký kiểm toán. Enforce từ chối Pod mới vi phạm, nên bạn thử hai chế độ đầu trước khi chuyển môi trường thật."),
    p("What if the administrator enabled Pod Security Admission but left prod unlabelled? Unless the administrator changed the cluster defaults in the admission configuration, all three modes use privileged. That explains how a root Pod can get through without even a warning.",
      "Nếu quản trị viên đã bật Pod Security Admission mà chưa gắn nhãn cho prod thì sao? Trừ khi quản trị viên đã đổi mặc định toàn cụm trong cấu hình bộ kiểm duyệt, cả ba chế độ đều dùng mức privileged. Vì thế Pod chạy root có thể qua cửa mà chẳng nhận lấy một cảnh báo."),
    mau("yaml", `securityContext:
  runAsNonRoot: true
  allowPrivilegeEscalation: false
  capabilities: {drop: ["ALL"]}
  seccompProfile: {type: RuntimeDefault}`),
    p("The first setting under the Linux container’s securityContext requires a non-root user. The next prevents the process from gaining privileges when it runs another program, and drop removes all Linux capabilities, the individual powers the kernel can grant. The final line selects the runtime’s system call filter, so check the other containers and the rest of the Pod before calling it compliant.",
      "Dòng đầu dưới securityContext của container Linux yêu cầu chạy bằng người dùng thường. Dòng tiếp ngăn tiến trình nhận thêm quyền khi chạy chương trình khác, còn drop bỏ toàn bộ capabilities, tức những quyền riêng lẻ nhân Linux có thể cấp. Dòng cuối chọn bộ lọc lời gọi hệ thống của runtime, nên bạn còn phải xem các container khác và phần còn lại của Pod trước khi kết luận đạt chuẩn."),
    h("Where the three checks leave gaps",
      "Ba lớp còn bỏ sót gì?"),
    p("A developer who cannot read Secrets may still be able to create a Pod that uses one or runs under a more powerful service account. Treat workload creation as sensitive and separate important credentials into a different namespace. Likewise, a compliant Pod can still use an image tagged latest, so company rules about registries and signatures need a policy engine such as Kyverno or Gatekeeper.",
      "Người phát triển không đọc được Secret vẫn có thể được phép tạo Pod dùng Secret ấy hoặc chạy dưới tài khoản máy mạnh hơn. Bạn nên coi quyền tạo workload là quyền nhạy cảm và tách thông tin xác thực quan trọng sang namespace khác. Tương tự, Pod đạt chuẩn vẫn có thể dùng ảnh gắn thẻ latest, nên quy định riêng về kho ảnh và chữ ký cần bộ kiểm chính sách như Kyverno hay Gatekeeper."),
    p("In 2018, RedLock reported that intruders had reached a Tesla Kubernetes dashboard that lacked password protection. Access to a Pod exposed cloud credentials and the intruders used cluster resources to mine cryptocurrency. For LabFlow, that is a reason to keep the dashboard private and remove credentials the thumbnail service never needs.",
      "Năm 2018, RedLock báo cáo kẻ xâm nhập đã vào được bảng điều khiển Kubernetes của Tesla vì nơi này thiếu bảo vệ bằng mật khẩu. Việc vào được Pod làm lộ thông tin xác thực cloud, còn tài nguyên cụm bị dùng để đào tiền ảo. Với LabFlow, đó là lý do để giữ bảng điều khiển trong mạng riêng và bỏ thông tin xác thực mà dịch vụ ảnh thu nhỏ chẳng cần."),
    p("A second incident showed why the team must patch the API server itself. In CVE-2018-1002105, a connection forwarding flaw allowed requests to reach a backend under the server’s authority, bypassing the usual checks. Kubernetes fixed the affected release lines in 1.10.11, 1.11.5 and 1.12.3.",
      "Một sự cố khác cho thấy vì sao đội phải vá chính API server. Với CVE-2018-1002105, lỗi chuyển tiếp kết nối cho phép yêu cầu tới hệ thống phía sau dưới danh nghĩa máy chủ, bỏ qua các phép kiểm thông thường. Kubernetes đã vá các nhánh chịu ảnh hưởng ở bản 1.10.11, 1.11.5 và 1.12.3."),
    p("A small product running on one server with Docker Compose may never need this machinery. When several teams share a cluster, even a developer with read-only access to a test namespace can help by checking their own permissions and spotting a missing DNS rule. The next two chapters follow the paths an intruder could take, the audit trail they leave and the policies that can stop a risky deployment.",
      "Một sản phẩm nhỏ chạy Docker Compose trên một máy có thể chẳng cần tới cả hệ thống này. Khi nhiều đội dùng chung cụm, ngay cả lập trình viên chỉ có quyền đọc ở namespace thử cũng giúp được bằng cách tự kiểm quyền và nhận ra luật DNS bị thiếu. Hai chương tới sẽ theo đường kẻ xâm nhập có thể đi, dấu vết kiểm toán để lại và các chính sách ngăn bản triển khai nguy hiểm."),
  ],
  may: true, phut: 30,
  viec: [
    ["Save the script as check.cjs and predict the result for the web account, two clients and one root Pod. Run it with <code>node check.cjs</code> and explain each decision to a teammate.","Lưu mã thành check.cjs rồi dự đoán kết quả cho tài khoản web, hai máy khách và một Pod chạy root. Bạn chạy <code>node check.cjs</code> rồi giải thích từng quyết định cho đồng đội."],
    ["Change the network support flag and then the target label separately. Record which negative test loses its value and what positive test you still need.","Bạn lần lượt đổi cờ hỗ trợ mạng và nhãn đích. Ghi lại phép thử chặn nào mất giá trị và phép thử cho phép nào vẫn cần làm."],
    ["Switch from warning to enforcement and add a grant for creating Pods. Write down three gaps that remain even after the root Pod is rejected.","Chuyển từ cảnh báo sang chặn rồi thêm quyền tạo Pod. Bạn ghi ba khoảng trống vẫn còn sau khi Pod chạy root bị từ chối."],
  ],
  giai: [
    chay(`const sample = JSON.parse(\`{
  "grants": ["get pods", "list pods", "get configmaps", "list configmaps"],
  "enforces": true, "target": "db", "mode": "warn",
  "clients": ["api", "thumb"], "root": true
}\`);
for (const action of ["get pods", "get secrets", "create pods"]) {
  console.log(action, sample.grants.includes(action) ? "yes" : "no");
}
for (const app of sample.clients) {
  const isolated = sample.enforces && sample.target === "db";
  console.log(app, "TCP/5432", isolated && app !== "api" ? "blocked" : "allowed");
}
const decision = sample.mode === "enforce" ? "reject" : "warn";
console.log("root Pod", sample.root ? decision : "pass");`,
`get pods yes
get secrets no
create pods no
api TCP/5432 allowed
thumb TCP/5432 blocked
root Pod warn`),
    p("The fixture describes only one binding and one incoming rule. The API client passes the label check while the thumbnail service fails it. With enforcement disabled or a mismatched target, both clients pass this particular check, which is why an allowed connection alone tells you so little.",
      "Dữ liệu mẫu chỉ có một bản gắn và một luật chiều vào. Máy khách API qua được phép kiểm nhãn còn dịch vụ ảnh thu nhỏ thì trượt. Khi tắt thực thi hoặc chọn sai đích, cả hai đều qua phép kiểm này, nên chỉ thử đường được phép thì khó biết luật có tác dụng hay không."),
    p("Changing the mode rejects the new root Pod in this model. A grant to create Pods still exposes indirect access, the image source remains unchecked and the model contains no record of who actually called the API. The next lessons tackle those gaps one at a time.",
      "Đổi chế độ sẽ làm mô hình từ chối Pod mới chạy root. Quyền tạo Pod vẫn mở đường truy cập gián tiếp, nguồn ảnh chưa được kiểm và mô hình không ghi ai thật sự gọi API. Các bài sau sẽ lần lượt xử lý những chỗ ấy."),
  ],
  tuKiem: [
    [["Why can traffic still pass after a policy is saved?","Vì sao lưu chính sách rồi mà lưu lượng vẫn qua?"],["The plugin may lack enforcement or the selector may miss the target. Check the actual labels and test from an unrelated client.","Trình mạng có thể thiếu chức năng thực thi hoặc bộ chọn trượt đích. Bạn kiểm nhãn thật và thử từ máy khách ngoài nhóm."]],
    [["Which modes come before enforcement?","Nên bật chế độ nào trước khi chặn?"],["Start with warn and audit. They give developers and operators evidence of violations before replacement Pods depend on passing the check.","Bạn bắt đầu với warn và audit. Hai chế độ giúp đội phát triển và vận hành thấy vi phạm trước khi Pod thay thế phải qua cửa kiểm."]],
    [["Where does the course go next?","Khoá học đi tiếp theo hướng nào?"],["We follow realistic paths through the cluster and investigate effective permissions and audit records. Then we write custom admission rules for risks outside the standard profiles.","Ta theo dấu các đường đi trong cụm rồi kiểm quyền thực tế và nhật ký kiểm toán. Sau đó bạn viết luật kiểm duyệt riêng cho rủi ro nằm ngoài các mức chuẩn."]],
    [["Does changing the namespace label terminate existing Pods?","Đổi nhãn namespace có dừng Pod đang chạy không?"],["Existing Pods continue running. A controller may later fail to create replacements even though the Deployment itself was accepted.","Pod hiện có vẫn chạy. Bộ điều khiển có thể không tạo được Pod thay thế dù Deployment đã được nhận."]],
  ],
  phongVan: [
    [["How would you explain the three layers to a developer?","Bạn giải thích ba lớp cho lập trình viên thế nào?"],["“I would ask three questions about their service. What can its identity ask Kubernetes to do, where can it send traffic, and what privileges can its next Pod start with? I need a separate test for each answer.”","“Em hỏi ba chuyện về dịch vụ của bạn ấy. Danh tính đó nhờ Kubernetes làm được gì, gửi lưu lượng tới đâu và Pod mới được khởi động với quyền nào? Mỗi câu cần một phép thử riêng.”"]],
    [["Would you grant an application cluster-admin to get a deployment working?","Bạn có cấp cluster-admin cho ứng dụng để triển khai cho xong không?"],["“I would first find the action that failed and the resource it was trying to access. If the application only reads a ConfigMap, I can grant that in its namespace and check that reading Secrets still fails.”","“Em tìm hành động bị lỗi và tài nguyên nó cần trước. Nếu ứng dụng chỉ đọc ConfigMap thì em cấp quyền ấy trong namespace của nó rồi kiểm lại xem đọc Secret vẫn bị từ chối không.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-7-2-kien-truc", "7.2 — The attack surface: API server, kubelet, etcd, dashboard", "7.2 — Bề mặt tấn công: API server, kubelet, etcd, dashboard"),
  lien: [
    link("kubernetes", "k8s-8-1-rbac", "Roles and service accounts", "Vai trò và tài khoản máy"),
    link("kubernetes", "k8s-8-2-network-policy", "NetworkPolicy fundamentals", "Nền tảng NetworkPolicy"),
    link("kubernetes", "k8s-8-3-pod-security", "Pod Security Standards", "Chuẩn an toàn Pod"),
  ],
});
