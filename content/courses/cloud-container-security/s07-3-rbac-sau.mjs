import { bai, h, p, loi, mau, soDo, chay, link } from "./_chung.mjs";

export const lesson = bai({
  lead: ["LabFlow’s release account can read production Secrets even though its new Role only mentions Pods. The engineer who removed the old permission wants to know why the check still says yes. You will trace grants back to their bindings, look for indirect privileges and decide which workloads need a token at all.","Tài khoản triển khai LabFlow vẫn đọc được Secret ở môi trường thật dù Role mới chỉ nhắc tới Pod. Kỹ sư vừa bỏ quyền cũ muốn biết vì sao phép kiểm vẫn trả lời có. Bạn sẽ lần ngược quyền về từng bản gắn, tìm quyền gián tiếp và xem workload nào thực sự cần token."],
  noiDung: [
    h("A badge can open several doors",
      "Một thẻ từ có thể mở nhiều cửa"),
    p("The guard at the entrance checks your identity, which is authentication. Inside, the badge system decides which rooms you may enter, which is authorization. Kubernetes role-based access control, or RBAC, joins a subject to a list of actions through a binding. A subject can be a person, a group or a service account used by a workload.",
      "Bảo vệ ở sảnh kiểm tra bạn là ai, đó là xác thực. Vào trong, hệ thống thẻ từ quyết định bạn được vào phòng nào, đó là xét quyền. Kubernetes dùng RBAC để nối chủ thể với danh sách hành động qua bản gắn (binding). Chủ thể có thể là người, nhóm hoặc tài khoản máy của workload."),
    p("A Role belongs to a namespace, while a ClusterRole is defined once for the cluster. A RoleBinding can reuse that definition for namespaced resources in one workspace. A ClusterRoleBinding grants the referenced permissions cluster-wide, so the same role name can mean a very different exposure depending on the binding.",
      "Role thuộc một namespace, còn ClusterRole được định nghĩa ở cấp cụm. RoleBinding có thể dùng lại định nghĩa đó cho tài nguyên trong một vùng làm việc. ClusterRoleBinding cấp quyền trên toàn cụm, nên cùng một tên vai trò có thể dẫn tới phạm vi ảnh hưởng rất khác tuỳ bản gắn."),
    soDo("A[Release account] --> B[Local binding]; A --> C[Cluster binding]; B --> D[Read Pods]; C --> E[Read Secrets]",
      "A[Tài khoản triển khai] --> B[Bản gắn nội bộ]; A --> C[Bản gắn toàn cụm]; B --> D[Đọc Pod]; C --> E[Đọc Secret]"),
    p("The two paths explain the surprise. RBAC has additive allow rules, so a smaller role never cancels a grant from another binding. Follow both paths before editing anything, including group membership and any roles contributed through aggregation.",
      "Hai đường này giải thích kết quả bất ngờ. RBAC cộng các luật cho phép, nên vai trò ít quyền hơn chẳng xoá được quyền từ bản gắn khác. Trước khi sửa, bạn lần cả hai đường, kể cả tư cách thành viên nhóm và các vai trò được gộp vào."),
    h("Ask the server a precise question",
      "Hỏi máy chủ một câu thật cụ thể"),
    p("These commands are for reading only and were not run here. The first asks about your own ability to create a Deployment in prod. The second requests a broad summary, while the third checks one service account against a specific sensitive operation.",
      "Các lệnh dưới đây dùng để đọc hiểu, chưa chạy. Lệnh đầu hỏi bạn có được tạo Deployment trong prod không. Lệnh thứ hai xin bảng tổng hợp, còn lệnh thứ ba kiểm một tài khoản máy với đúng thao tác nhạy cảm đang xét."),
    mau("bash", `kubectl auth can-i create deployments.apps -n prod
kubectl auth can-i --list -n prod
kubectl auth can-i get secrets -n prod --as=system:serviceaccount:prod:release`),
    p("If the summary shows two wildcards, check which API group and namespace they cover, then ask about the specific action because a summary can be incomplete. The last command uses <code>--as</code> to impersonate release, which requires its own permission. For a service account the server supplies its groups when you use that flag alone, whereas for a human user you need to specify the groups with <code>--as-group</code> to include their grants.",
      "Nếu bảng tổng hợp có hai dấu sao, bạn xem chúng bao phủ nhóm API và namespace nào rồi hỏi riêng thao tác cần kiểm vì bảng có thể thiếu. Lệnh cuối dùng <code>--as</code> để đóng vai release, việc này cần quyền riêng. Với tài khoản máy, chỉ dùng cờ ấy thì máy chủ tự thêm các nhóm của tài khoản, còn với người dùng thường bạn phải khai nhóm bằng <code>--as-group</code> để tính cả quyền được cấp qua nhóm."),
    h("Five grants to review first and two easy to miss",
      "Năm quyền cần xem trước và hai quyền dễ bỏ sót"),
    p("Start with <code>create pods</code>. Without admission safeguards, someone who creates workloads may be able to mount a host directory through a hostPath volume or choose a more powerful service account in the same namespace. The possible jump from an ordinary permission to a stronger one is called privilege escalation.",
      "Bạn bắt đầu với <code>create pods</code>. Thiếu luật kiểm duyệt, người tạo workload có thể gắn thư mục máy chủ bằng volume hostPath hoặc chọn tài khoản máy mạnh hơn trong cùng namespace. Việc từ một quyền thường vươn tới quyền mạnh hơn gọi là leo thang đặc quyền (privilege escalation)."),
    p("Next consider <code>get secrets</code> and its close relative <code>list secrets</code>. A collection response can include the values themselves, so listing may expose database credentials or a token held by a different service. Check name restrictions and namespace boundaries before estimating how many applications might be affected.",
      "Tiếp theo là <code>get secrets</code> và quyền gần gũi với nó là <code>list secrets</code>. Phản hồi dạng danh sách có thể chứa cả giá trị, nên việc liệt kê có thể làm lộ thông tin đăng nhập cơ sở dữ liệu hoặc token của dịch vụ khác. Bạn kiểm giới hạn theo tên và namespace trước khi ước tính số ứng dụng chịu ảnh hưởng."),
    p("Suppose the developer only wants to inspect a failed rollout. The built-in view role keeps Secrets out of reach, while edit allows the developer to read them and run Pods under any service account in that namespace. Giving out edit for a simple inspection can therefore expose the very credentials the team thought it had protected.",
      "Giả sử lập trình viên chỉ muốn xem vì sao triển khai hỏng. Vai trò có sẵn view không cho xem Secret, còn edit cho phép đọc Secret và chạy Pod dưới mọi tài khoản máy trong namespace ấy. Nếu cấp edit chỉ để xem lỗi, đội có thể làm lộ chính thông tin xác thực mình tưởng đã bảo vệ."),
    p("Kubernetes normally checks that you already hold the rights you are putting into a role or granting through a binding. Three special verbs change the review. The following rule fragments illustrate what to flag in a proposed change, and you should read them alongside the subject’s other grants.",
      "Kubernetes thường kiểm xem bạn đã có những quyền mình định đưa vào vai trò hoặc cấp qua bản gắn chưa. Ba động từ đặc biệt làm thay đổi cách rà soát. Các đoạn luật sau minh hoạ chỗ cần đánh dấu trong đề xuất sửa đổi, bạn đọc cùng những quyền khác của chủ thể."),
    mau("yaml", `rules:
  - apiGroups: ["rbac.authorization.k8s.io"]
    resources: ["roles"]
    verbs: ["escalate"]
  - apiGroups: ["rbac.authorization.k8s.io"]
    resources: ["clusterroles"]
    verbs: ["bind"]
  - apiGroups: [""]
    resources: ["serviceaccounts"]
    verbs: ["impersonate"]`),
    p("The first rule names the RBAC group and permits escalation on Roles. Combined with permission to edit a role, it can allow privileges beyond the editor’s own. The second covers binding ClusterRoles, so check who can actually create or change bindings and whether the allowed roles are limited by name.",
      "Luật đầu nêu nhóm RBAC và cho phép vượt giới hạn trên Role. Khi đi cùng quyền sửa vai trò, nó có thể cho phép đưa vào những quyền mà người sửa chưa có. Luật thứ hai liên quan tới việc gắn ClusterRole, nên bạn kiểm ai thực sự tạo hoặc sửa được bản gắn và vai trò được phép có bị giới hạn theo tên không."),
    p("The empty group in the last rule selects the core API. Impersonation lets an authorized caller make requests as another identity, here a service account. Review the allowed targets carefully because a grant for a single account has a different reach from an unrestricted grant covering many identities.",
      "Nhóm rỗng ở luật cuối chọn API lõi. Mạo danh (impersonation) cho người được phép gửi yêu cầu dưới danh tính khác, ở đây là tài khoản máy. Bạn xem kỹ các đích được phép vì quyền với một tài khoản cụ thể có phạm vi khác hẳn quyền mở cho nhiều danh tính."),
    p("Two more permissions often escape a review because their names sound harmless. Even <code>get</code> on <code>nodes/proxy</code> can allow command execution inside containers on a node, so treat it as more than a read. With <code>create</code> on <code>serviceaccounts/token</code>, a caller can request a token for an existing service account, which makes the rights of that account part of your review too.",
      "Hai quyền nữa thường bị bỏ qua vì nghe tên có vẻ vô hại. Chỉ cần <code>get</code> trên <code>nodes/proxy</code> cũng có thể chạy lệnh trong container trên node, nên bạn đừng xếp nó vào nhóm chỉ đọc. Có <code>create</code> trên <code>serviceaccounts/token</code> thì người gọi xin được token cho tài khoản máy có sẵn, vậy bạn phải rà cả quyền của tài khoản đó."),
    h("Turn the question around",
      "Đổi chiều câu hỏi"),
    p("An auditor usually starts with a resource and asks who can read it. With hundreds of subjects, checking them one by one leaves gaps whenever a new group appears. Tools such as kubectl-who-can and rbac-tool can work backwards from an action to matching RBAC grants, and a relationship diagram can reveal an unexpected cluster-wide path. For example, the lecture uses the who-can lookup in rbac-tool to search for Secret readers and its analysis function to flag sensitive verbs.",
      "Người kiểm toán thường bắt đầu từ tài nguyên rồi hỏi ai đọc được nó. Với hàng trăm chủ thể, kiểm từng tài khoản dễ bỏ sót khi có nhóm mới. Công cụ như kubectl-who-can và rbac-tool có thể tra ngược từ hành động về quyền RBAC tương ứng, còn sơ đồ quan hệ giúp phát hiện đường cấp quyền toàn cụm ngoài dự kiến. Chẳng hạn, lời giảng dùng chức năng who-can của rbac-tool để tìm người đọc Secret và chức năng phân tích để đánh dấu động từ nhạy cảm."),
    loi("A reviewer treats the reverse lookup as a complete list of people because every binding has a subject. A group name may stand for many people managed by an external identity provider, and other authorizers can contribute decisions. Resolve group membership and verify high-risk cases against the live authorization service.",
      "Người duyệt coi kết quả tra ngược là danh sách đầy đủ vì bản gắn nào cũng có chủ thể. Một tên nhóm có thể đại diện cho nhiều người do nơi cấp danh tính bên ngoài quản lý, còn bộ xét quyền khác cũng có thể tham gia quyết định. Bạn đối chiếu thành viên nhóm và kiểm trường hợp rủi ro cao với dịch vụ xét quyền thực tế."),
    h("The badge in every pocket",
      "Tấm thẻ nằm sẵn trong túi áo"),
    p("When a Pod omits its account name, Kubernetes normally assigns the namespace’s default account and can mount a token file for API calls. The kubelet refreshes a bound token so the application can keep working, but issuing a replacement does not invalidate the old token. If a copy was stolen, it can remain usable until expiry or until the bound Pod is deleted.",
      "Khi Pod bỏ trống tên tài khoản, Kubernetes thường gán tài khoản default của namespace và có thể gắn tệp token để gọi API. Kubelet cấp lại token gắn với Pod để ứng dụng tiếp tục làm việc, nhưng cấp bản mới không làm bản cũ mất hiệu lực. Nếu ai đó lấy được bản sao, họ vẫn có thể dùng tới khi hết hạn hoặc tới khi Pod gắn với token bị xoá."),
    p("How long could that be for LabFlow? The API server defaults <code>--service-account-extend-token-expiration</code> to true, which can extend the lifetime of an automatically mounted token to as much as a year. For a thumbnail service that never calls the API, the simplest way to avoid that exposure is to omit the mount altogether.",
      "Với LabFlow, khoảng thời gian ấy có thể dài bao lâu? API server mặc định đặt <code>--service-account-extend-token-expiration</code> thành true, nên token tự gắn có thể được kéo dài hạn dùng tới một năm. Với dịch vụ ảnh thu nhỏ chẳng bao giờ gọi API, cách đơn giản để tránh rủi ro ấy là bỏ hẳn việc gắn token."),
    mau("yaml", `apiVersion: v1
kind: ServiceAccount
metadata: {name: thumbnail, namespace: prod}
automountServiceAccountToken: false`),
    p("The first lines create a dedicated identity for the thumbnail service. The last line disables automatic token mounting for Pods using it unless their own specification overrides the setting. Inspect the rendered Pod for explicit token projections too, since this switch governs automatic mounting.",
      "Các dòng đầu tạo danh tính riêng cho dịch vụ ảnh thu nhỏ. Dòng cuối tắt tự gắn token cho Pod dùng tài khoản này trừ khi khai báo Pod ghi đè thiết lập. Bạn cũng kiểm bản Pod hoàn chỉnh xem có phần chủ động gắn token không, vì công tắc này chỉ chi phối việc gắn tự động."),
    p("In 2023 Aqua Nautilus reported that the RBAC Buster campaign used weak cluster access controls to establish lasting privileges through new cluster-wide bindings. The intruders then ran mining workloads, which is why a review after an incident needs to cover new bindings as well as running Pods.",
      "Năm 2023, Aqua Nautilus báo cáo chiến dịch RBAC Buster lợi dụng kiểm soát truy cập lỏng lẻo để giữ quyền lâu dài qua các bản gắn toàn cụm mới. Sau đó kẻ xâm nhập chạy workload đào tiền, nên khi rà sau sự cố bạn cần xem cả bản gắn mới lẫn Pod đang chạy."),
    p("In 2021 Unit 42 described how Hildegard gained access through a kubelet that accepted anonymous requests. The malware searched containers for credentials, including service account tokens, so disabling anonymous access and removing unused token mounts address two different parts of that incident.",
      "Năm 2021, Unit 42 mô tả cách mã độc Hildegard vào được cụm qua kubelet nhận yêu cầu ẩn danh. Mã độc tìm thông tin xác thực trong container, kể cả token tài khoản máy, nên tắt truy cập ẩn danh và bỏ token không dùng tới giúp chặn hai khâu khác nhau của sự cố."),
    p("When the release team asks for more access, ask for the failed operation and the namespace where it happened. A developer who needs to read a Pod log in dev may only need a grant on the log subresource there. Keeping the production account out of that conversation also makes the next review easier, because the request and the resulting binding can be matched directly.",
      "Khi đội triển khai xin thêm quyền, bạn hỏi thao tác nào thất bại và xảy ra trong namespace nào. Lập trình viên cần xem log của Pod ở dev có thể chỉ cần quyền trên tài nguyên con chứa log ở đó. Tách tài khoản sản xuất khỏi yêu cầu ấy giúp lần rà soát sau dễ hơn vì bạn đối chiếu được phiếu xin quyền với bản gắn tương ứng."),
    p("The lecture mentions two milestones worth checking against the cluster you actually operate. Kubernetes 1.22 made bound service account tokens stable, and from 1.24 the automatic creation of long-lived token Secrets stopped by default. Older Secrets can still exist, so inspect the inventory instead of assuming an upgrade removed them.",
      "Lời giảng nhắc hai mốc bạn nên đối chiếu với cụm đang vận hành. Kubernetes 1.22 đưa token tài khoản máy gắn với đối tượng lên mức ổn định, còn từ 1.24 hệ thống mặc định ngừng tự tạo Secret chứa token dài hạn. Secret cũ vẫn có thể tồn tại nên bạn kiểm danh mục thay vì cho rằng nâng cấp đã xoá chúng."),
  ],
  may: true, phut: 30,
  viec: [
    ["Run this local model and trace both grants for release. Write down the binding that explains the unexpected answer and the action that still looks safe.","Bạn chạy mô hình cục bộ và lần theo hai quyền của release. Ghi bản gắn giải thích kết quả bất ngờ và hành động vẫn có vẻ an toàn."],
    ["Remove the broad binding and compare the two directions of the audit. Add a second account with permission to create Pods and explain why the Secret report alone misses it.","Bỏ bản gắn rộng rồi so hai chiều kiểm toán. Bạn thêm tài khoản thứ hai có quyền tạo Pod và giải thích vì sao chỉ xem báo cáo Secret lại bỏ sót nó."],
    ["Change the Pod override to false and then omit it. Predict when the account setting applies and name one extra check before deploying.","Đổi thiết lập riêng ở Pod thành false rồi bỏ hẳn dòng đó. Bạn dự đoán khi nào thiết lập tài khoản có hiệu lực và nêu thêm một phép kiểm trước khi triển khai."],
  ],
  giai: [
    chay(`const data = JSON.parse(\`{
  "bindings": [
    {"name":"local","subject":"release","scope":"prod","actions":["get pods"]},
    {"name":"wide","subject":"release","scope":"cluster","actions":["get secrets"]},
    {"name":"dev","subject":"builder","scope":"dev","actions":["get secrets"]}
  ],
  "accountMount":false, "podMount":true
}\`);
const grants = data.bindings.filter(b => ["prod", "cluster"].includes(b.scope));
for (const action of ["get pods", "get secrets", "create pods"]) {
  const matches = grants.filter(b => b.subject === "release" && b.actions.includes(action));
  console.log(action, matches.map(b => b.name).join(", ") || "no");
}
for (const grant of grants) {
  if (grant.actions.includes("get secrets")) console.log("reader", grant.subject, grant.name);
}
console.log("automatic mount", data.podMount ?? data.accountMount);`,
`get pods local
get secrets wide
create pods no
reader release wide
automatic mount true`),
    p("The model handles direct bindings with exact actions and a simplified namespace scope. The cluster binding explains the Secret grant, while the local one keeps Pod reads working after removal. A real audit must also expand groups, wildcards and aggregated roles.",
      "Mô hình xét bản gắn trực tiếp với hành động cụ thể và phạm vi namespace giản lược. Bản gắn toàn cụm giải thích quyền đọc Secret, còn bản gắn nội bộ giữ quyền đọc Pod sau khi bỏ quyền rộng. Khi kiểm thật, bạn còn phải mở rộng nhóm, dấu sao và vai trò gộp."),
    p("The explicit Pod setting wins, so removing it lets the account’s false value apply. Check the resulting volume list and confirm that the service still works without an API credential.",
      "Thiết lập riêng ở Pod thắng nên khi bỏ nó, giá trị false của tài khoản có hiệu lực. Bạn kiểm danh sách volume cuối cùng và xác nhận dịch vụ vẫn chạy khi thiếu thông tin xác thực API."),
  ],
  tuKiem: [
    [["Where does a ClusterRole granted by a RoleBinding apply?","ClusterRole gắn bằng RoleBinding có hiệu lực ở đâu?"],["The grant applies within the binding’s namespace. A cluster-scoped resource cannot be granted through that namespaced binding.","Quyền áp dụng trong namespace của bản gắn. Bản gắn ấy không cấp được quyền trên tài nguyên cấp cụm."]],
    [["How do you find potential Secret readers?","Bạn tìm các chủ thể có thể đọc Secret thế nào?"],["Use a reverse lookup with kubectl-who-can or rbac-tool. Follow group grants to their members and verify important results with the server.","Bạn tra ngược bằng kubectl-who-can hoặc rbac-tool. Sau đó lần quyền nhóm tới thành viên và kiểm kết quả quan trọng với máy chủ."]],
    [["Why disable automatic mounting?","Vì sao tắt tự gắn token?"],["An application that never calls Kubernetes gains nothing from the file. Removing it reduces what a compromised process can use to authenticate.","Ứng dụng không gọi Kubernetes chẳng cần tệp ấy. Bỏ nó giúp giảm khả năng tiến trình bị chiếm quyền dùng danh tính máy để xác thực."]],
    [["Does bind alone create a binding?","Riêng bind có tạo được bản gắn không?"],["The caller still needs the relevant write permission. Review both grants because together they can allow a stronger role to be assigned.","Người gọi vẫn cần quyền ghi tương ứng. Bạn xem cả hai vì khi đi cùng nhau chúng có thể cho phép gắn vai trò mạnh hơn."]],
  ],
  phongVan: [
    [["Why worry about a developer who can only create Pods?","Vì sao lo khi lập trình viên chỉ tạo được Pod?"],["“I would check which service accounts and volumes the new Pod can use. If it can inherit a stronger identity or consume sensitive data, I need admission controls and a tighter namespace boundary.”","“Em xem Pod mới dùng được tài khoản máy và volume nào. Nếu nó có thể nhận danh tính mạnh hơn hoặc dùng dữ liệu nhạy cảm thì em cần luật kiểm duyệt và ranh giới namespace chặt hơn.”"]],
    [["Would you rely on token rotation?","Bạn có dựa vào việc xoay token không?"],["“A new token leaves the old one valid until it expires. If I suspect a bound token has leaked, I coordinate deletion of the Pod it belongs to so that the token loses its validity. For services that never call Kubernetes, I disable automatic mounting in the first place.”","“Token mới được cấp không làm token cũ mất hiệu lực trước hạn. Khi nghi token gắn với Pod bị lộ, em phối hợp xoá Pod đó để token hết giá trị. Với dịch vụ chẳng bao giờ gọi Kubernetes, ngay từ đầu em tắt tự gắn token.”"]],
  ],
  tiep: link("cloud-container-security", "ccs-7-4-audit-log", "7.4 — API server audit logging", "7.4 — Nhật ký kiểm toán của API server"),
  lien: [
    link("kubernetes-admin-cka", "cka-5-4-rbac-quan-tri", "Cluster-wide RBAC and aggregation", "RBAC toàn cụm và gộp quyền"),
    link("kubernetes", "k8s-8-1-rbac", "Roles and service accounts", "Vai trò và tài khoản máy"),
  ],
});
