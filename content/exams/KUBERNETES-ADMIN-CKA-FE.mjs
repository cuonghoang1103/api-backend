/**
 * Kubernetes Administration (CKA): đề FE. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 13), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/KUBERNETES-ADMIN-CKA-FE.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "kubernetes-admin-cka",
 "ten": [
  "Kubernetes Administration (CKA)",
  "Kubernetes Administration (CKA)"
 ],
 "ngon": "bash",
 "may": [
  "Bash with awk, sed, grep, sort, cut and tr; no cluster and no cloud account needed",
  "Bash cùng awk, sed, grep, sort, cut, tr; không cần cụm máy hay tài khoản đám mây"
 ],
 "duoi": ".sh",
 "lenh": "bash Q1.sh",
 "loai": "FE",
 "thuTu": 4,
 "ma": "FE",
 "tu": 0,
 "den": 13,
 "tenEn": "Final Exam: the whole Kubernetes Administration (CKA) course (50 questions)",
 "tenVi": "Thi cuối khoá: toàn bộ khoá Kubernetes Administration (CKA) (50 câu)",
 "moTaEn": "This exam tests practical cluster administration across control-plane internals, kubeadm installation and HA setup, version skew and upgrades, etcd operations, cluster PKI/RBAC/audit/encryption, and cluster networking. Expect troubleshooting scenarios involving manifests, logs, kubectl/crictl/etcdctl commands, and Gateway API or CoreDNS configurations on Kubernetes v1.37. This exam tests practical Kubernetes administration across scheduling, multi-tenant quotas, storage, cluster troubleshooting, extensions, CKA workflows, and end-to-end operations. You will diagnose manifests, command outputs, and production incidents to pick the safest next action.",
 "moTaVi": "Đề thi kiểm tra kỹ năng quản trị cụm thực tế từ kiến trúc control plane, dựng cụm kubeadm và HA, lệch phiên bản và nâng cấp, vận hành etcd, PKI/RBAC/audit/mã hoá cho tới mạng cụm. Phần lớn câu hỏi là tình huống xử lý sự cố với manifest, nhật ký lỗi, lệnh kubectl/crictl/etcdctl cùng cấu hình CoreDNS và Gateway API trên Kubernetes v1.37. Đề thi kiểm tra kỹ năng quản trị Kubernetes thực chiến từ lập lịch, quota đa đội, lưu trữ, gỡ lỗi cụm, mở rộng API tới quy trình thi CKA và vận hành bàn giao. Bạn sẽ đọc manifest, lệnh và dấu vết sự cố để chọn cách xử lý đúng và an toàn nhất.",
 "cau": [
  {
   "ch": 0,
   "nguon": "cka-0-8-bat-dau-tai-day",
   "en": "A developer's client certificate expired yesterday, while the cluster's <code>apiserver.crt</code> serving certificate is still valid for 200 days. Running <code>kubectl get pods</code> returns <code>You must be logged in to the server (Unauthorized)</code>. A teammate proposes editing the developer's <code>RoleBinding</code> to grant more verbs. What is actually happening and what should you do?",
   "vi": "Chứng chỉ client của một lập trình viên vừa hết hạn hôm qua, trong khi chứng chỉ phục vụ <code>apiserver.crt</code> của cụm vẫn còn hạn 200 ngày. Khi chạy <code>kubectl get pods</code>, máy trả lỗi <code>You must be logged in to the server (Unauthorized)</code>. Một đồng đội đề nghị sửa <code>RoleBinding</code> để cấp thêm quyền. Chuyện gì đang xảy ra và bước sửa đúng là gì?",
   "pa": [
    [
     "Authentication rejects the expired client cert with HTTP 401 before RBAC runs; issue a new client certificate and update their kubeconfig.",
     "Bước xác thực từ chối chứng chỉ client hết hạn bằng mã 401 trước khi tới RBAC; cần cấp chứng chỉ mới và cập nhật kubeconfig."
    ],
    [
     "RBAC denies the expired identity with HTTP 403; add a <code>ClusterRoleBinding</code> so the old cert keeps working.",
     "RBAC chặn danh tính hết hạn bằng mã 403; gắn thêm <code>ClusterRoleBinding</code> để chứng chỉ cũ tiếp tục dùng được."
    ],
    [
     "<code>kubectl</code> rejects the API server's serving cert during TLS handshake; run <code>kubeadm certs renew apiserver</code>.",
     "<code>kubectl</code> từ chối chứng chỉ phục vụ của API server lúc bắt tay TLS; chạy <code>kubeadm certs renew apiserver</code>."
    ],
    [
     "Validating admission blocks the read request because the credential exceeded one year; disable admission plugins temporarily so the developer can list Pods.",
     "Admission validating chặn lệnh đọc vì thẻ đăng nhập đã quá một năm; cần tạm tắt các plugin admission để lập trình viên chạy lại lệnh liệt kê Pod."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>apiserver.crt</code> is still valid, the TLS handshake succeeds and <code>kube-apiserver</code> rejects the expired client certificate at step 1 (authentication) with 401 Unauthorized, so RBAC is never evaluated. Editing a <code>RoleBinding</code> only helps with 403 Forbidden authorization failures, and renewing <code>apiserver.crt</code> would not fix an expired user credential.",
   "gtVi": "Vì <code>apiserver.crt</code> vẫn còn hạn nên bắt tay TLS thành công, rồi <code>kube-apiserver</code> từ chối chứng chỉ client hết hạn ngay ở bước 1 (xác thực) với mã 401 Unauthorized và chưa hề chạm tới RBAC. Sửa <code>RoleBinding</code> chỉ chữa lỗi 403 Forbidden ở bước phân quyền, còn gia hạn <code>apiserver.crt</code> không sửa được chứng chỉ client đã hết hạn."
  },
  {
   "ch": 0,
   "nguon": "cka-0-9-bat-dau-khi-khong-co",
   "en": "A single-control-plane cluster takes automated off-node etcd snapshots every 6 hours (00:00, 06:00, 12:00, 18:00). Today, engineers created a Secret at 09:30, added a RoleBinding at 10:15, changed a ResourceQuota at 13:20, and created a PVC at 14:05. At 14:30 the control-plane disk fails permanently. After restoring the latest snapshot, which changes are lost and how do you reduce this loss in the future?",
   "vi": "Một cụm một control plane chụp snapshot etcd tự động ra máy khác mỗi 6 giờ (00:00, 06:00, 12:00, 18:00). Hôm nay, đội đã tạo một Secret lúc 09:30, thêm RoleBinding lúc 10:15, đổi ResourceQuota lúc 13:20 và tạo PVC lúc 14:05. Lúc 14:30 đĩa control plane hỏng vĩnh viễn. Sau khi khôi phục snapshot mới nhất, thay đổi nào bị mất và cách nào giảm mất mát về sau?",
   "pa": [
    [
     "The 13:20 ResourceQuota edit and 14:05 PVC creation are lost because the latest snapshot is from 12:00; shorten the backup interval (for example, hourly) to lower RPO.",
     "Thay đổi ResourceQuota lúc 13:20 và PVC lúc 14:05 bị mất vì bản chụp gần nhất là 12:00; hãy rút ngắn chu kỳ sao lưu (ví dụ mỗi giờ) để giảm RPO."
    ],
    [
     "All four changes from today are lost because etcd only commits daily snapshots at 00:00; shorten the backup interval to lower RTO while keeping the same snapshot retention.",
     "Cả bốn thay đổi trong ngày đều bị mất vì etcd chỉ chốt snapshot theo ngày lúc 00:00; hãy rút ngắn chu kỳ sao lưu để giảm RTO nhưng giữ nguyên số bản lưu."
    ],
    [
     "Only the 09:30 Secret is lost because Secrets are excluded from etcd snapshots for security; store snapshots on the control-plane disk so restore runs faster.",
     "Chỉ Secret lúc 09:30 bị mất vì Secret không được đưa vào snapshot etcd để bảo mật; hãy lưu snapshot ngay trên đĩa control plane để khôi phục nhanh hơn."
    ],
    [
     "No changes are lost because worker kubelets push all missing ResourceQuotas and PVCs back into etcd after restart; increase the snapshot interval to save disk I/O.",
     "Không mất thay đổi nào vì kubelet trên worker tự đẩy lại ResourceQuota và PVC vào etcd sau khi khởi động lại; nên giãn chu kỳ chụp để giảm tải đĩa."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The 12:00 off-node snapshot already contains the 09:30 Secret and 10:15 RoleBinding, so only the two changes made after 12:00 (13:20 and 14:05) are lost. Backup frequency directly controls RPO (Recovery Point Objective — how much data you can afford to lose), whereas RTO measures how long recovery takes.",
   "gtVi": "Bản chụp ngoài máy lúc 12:00 đã chứa Secret (09:30) và RoleBinding (10:15), nên chỉ hai thay đổi sau 12:00 (13:20 và 14:05) bị mất. Tần suất sao lưu quyết định trực tiếp RPO (lượng dữ liệu chấp nhận mất theo thời gian), còn RTO đo thời gian dựng lại cụm."
  },
  {
   "ch": 0,
   "nguon": "cka-0-1-lab",
   "en": "To build a three-node kubeadm lab on macOS with UTM, you install Ubuntu Server once (<code>cp1</code>) and clone it twice for <code>w1</code> and <code>w2</code>. After changing the hostnames on <code>w1</code> and <code>w2</code>, both clones still receive the exact same DHCP IP address as <code>cp1</code>. What caused the duplicate IP and what should you fix before running <code>kubeadm</code>?",
   "vi": "Để dựng lab kubeadm ba node trên macOS bằng UTM, bạn cài một máy Ubuntu Server (<code>cp1</code>) rồi nhân bản hai lần thành <code>w1</code> và <code>w2</code>. Dù đã đổi hostname trên <code>w1</code> và <code>w2</code>, hai máy nhân bản vẫn nhận trùng đúng địa chỉ IP DHCP của <code>cp1</code>. Nguyên nhân là gì và bạn cần sửa gì trước khi chạy <code>kubeadm</code>?",
   "pa": [
    [
     "Cloning copied <code>/etc/machine-id</code>; run <code>sudo truncate -s 0 /etc/machine-id &amp;&amp; sudo reboot</code> on clones and check MAC and <code>product_uuid</code>.",
     "Nhân bản đã chép <code>/etc/machine-id</code>; chạy <code>sudo truncate -s 0 /etc/machine-id &amp;&amp; sudo reboot</code> trên bản sao rồi kiểm lại MAC, <code>product_uuid</code>."
    ],
    [
     "Ubuntu reuses the same DHCP lease whenever swap is enabled; run <code>sudo swapoff -a</code> on <code>w1</code> and <code>w2</code> so the DHCP server hands out distinct IP addresses.",
     "Ubuntu tái dùng cùng một bản cấp DHCP khi swap còn bật; chạy <code>sudo swapoff -a</code> trên <code>w1</code> và <code>w2</code> để máy chủ DHCP cấp địa chỉ IP khác nhau."
    ],
    [
     "The Pod CIDR <code>10.244.0.0/16</code> conflicts with the VM network; pass a different <code>--service-cidr</code> to <code>kubeadm init</code> on <code>cp1</code> to separate the node IPs.",
     "Dải Pod <code>10.244.0.0/16</code> đè lên mạng máy ảo; cần truyền cờ <code>--service-cidr</code> khác cho <code>kubeadm init</code> trên <code>cp1</code> để tách riêng địa chỉ IP của ba node."
    ],
    [
     "<code>kubeadm</code> automatically assigns unique node IPs during join; proceed directly with <code>kubeadm init</code> and <code>join</code> using <code>--ignore-preflight-errors=all</code>.",
     "<code>kubeadm</code> sẽ tự cấp IP khác nhau cho từng node khi join; cứ chạy thẳng <code>kubeadm init</code> và <code>join</code> kèm cờ <code>--ignore-preflight-errors=all</code> là xong."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Cloned Ubuntu VMs share the same <code>/etc/machine-id</code>, which DHCP clients use as a client identifier, causing identical IP assignments. Truncating <code>/etc/machine-id</code> and rebooting regenerates it, and checking unique hostnames, MAC addresses, and <code>product_uuid</code> meets kubeadm's node uniqueness prerequisites; ignoring preflight errors would only hide broken networking.",
   "gtVi": "Các máy ảo Ubuntu nhân bản dùng chung <code>/etc/machine-id</code> mà DHCP client dùng để định danh, nên nhận trùng IP. Xoá rỗng <code>/etc/machine-id</code> rồi khởi động lại sẽ sinh mã mới, đồng thời cần xác nhận hostname, MAC và <code>product_uuid</code> khác nhau theo yêu cầu của kubeadm; bỏ qua preflight chỉ che lỗi mạng."
  },
  {
   "ch": 1,
   "nguon": "cka-1-2-apiserver",
   "en": "Namespace <code>payments</code> has a <code>LimitRange</code> setting default <code>requests.cpu: 100m</code>, a <code>ResourceQuota</code> capping <code>requests.cpu: 500m</code>, and a <code>ValidatingWebhookConfiguration</code> rejecting images tagged <code>:latest</code>. An authorized developer submits a Pod manifest that omits <code>resources</code> and accidentally omits the required <code>spec.containers[0].image</code> field. Where does <code>kube-apiserver</code> reject it?",
   "vi": "Namespace <code>payments</code> có <code>LimitRange</code> điền mặc định <code>requests.cpu: 100m</code>, <code>ResourceQuota</code> đặt trần <code>requests.cpu: 500m</code> và một <code>ValidatingWebhookConfiguration</code> chặn ảnh gắn tag <code>:latest</code>. Một lập trình viên đủ quyền RBAC nộp manifest Pod bỏ trống cả <code>resources</code> lẫn trường bắt buộc <code>spec.containers[0].image</code>. <code>kube-apiserver</code> chặn yêu cầu ở chặng nào?",
   "pa": [
    [
     "At API schema validation with HTTP 422 (<code>is invalid</code>), after mutating admission (<code>LimitRanger</code>) and before validating admission.",
     "Ở chặng kiểm schema với mã 422 (<code>is invalid</code>), sau khi admission mutating (<code>LimitRanger</code>) chạy và trước bước validating."
    ],
    [
     "At the validating webhook with HTTP 403 (<code>admission denied</code>), because validating webhooks run before schema validation to inspect raw user manifests.",
     "Ở validating webhook với mã 403 (<code>admission denied</code>), vì validating webhook chạy trước bước kiểm schema để kiểm tra manifest gốc người dùng vừa gửi lên."
    ],
    [
     "At authorization with HTTP 403 (<code>Forbidden</code>), because RBAC checks container fields before admission runs.",
     "Ở bước phân quyền với mã 403 (<code>Forbidden</code>), vì RBAC kiểm tra các trường container trước khi vào admission."
    ],
    [
     "At etcd persistence with HTTP 500, because <code>kube-apiserver</code> stores the Pod first and lets <code>kubelet</code> catch missing images.",
     "Ở bước ghi etcd với mã 500, vì <code>kube-apiserver</code> lưu Pod trước rồi để <code>kubelet</code> báo lỗi ảnh thiếu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The API server request pipeline runs in strict order: authentication, authorization, mutating admission (which injects defaults such as <code>LimitRanger</code>), schema validation (returning 422 on missing required fields like <code>image</code>), validating admission (webhooks and <code>ResourceQuota</code>), and finally etcd write. RBAC never inspects object fields, and validating admission only sees objects that passed schema validation.",
   "gtVi": "Đường đi request của apiserver theo thứ tự chặt: xác thực, phân quyền, admission mutating (điền mặc định như <code>LimitRanger</code>), kiểm schema (trả 422 khi thiếu trường bắt buộc như <code>image</code>), admission validating (webhook và <code>ResourceQuota</code>), rồi mới ghi etcd. RBAC không nhìn nội dung trường đối tượng, còn validating chỉ chạy sau khi schema hợp lệ."
  },
  {
   "ch": 1,
   "nguon": "cka-1-3-etcd",
   "en": "Two CI jobs concurrently fetch <code>Deployment/billing-api</code> and both read <code>metadata.resourceVersion: \"41720\"</code>. Job A updates the container image first and succeeds, advancing the object's version to <code>\"41725\"</code>. One second later, Job B sends a PUT update still carrying <code>resourceVersion: \"41720\"</code>. What does <code>kube-apiserver</code> do?",
   "vi": "Hai job CI cùng đọc <code>Deployment/billing-api</code> và cả hai đều nhận <code>metadata.resourceVersion: \"41720\"</code>. Job A cập nhật ảnh container trước và thành công, nâng phiên bản đối tượng lên <code>\"41725\"</code>. Một giây sau, Job B gửi lệnh PUT vẫn mang <code>resourceVersion: \"41720\"</code>. <code>kube-apiserver</code> xử lý thế nào?",
   "pa": [
    [
     "It rejects Job B with HTTP 409 Conflict via optimistic concurrency (tied to etcd <code>mod_revision</code>), so Job B must re-read before retrying.",
     "Nó trả mã 409 Conflict theo khoá lạc quan (gắn với <code>mod_revision</code> của etcd), buộc Job B đọc lại bản mới nhất rồi mới ghi lại."
    ],
    [
     "It accepts Job B and overwrites Job A's image change silently because etcd MVCC always lets the latest timestamp win on concurrent PUT requests.",
     "Nó chấp nhận Job B và âm thầm ghi đè thay đổi ảnh của Job A vì MVCC của etcd luôn để yêu cầu PUT đến sau cùng thắng khi có ghi đồng thời."
    ],
    [
     "It rejects Job B with HTTP 410 Gone because any <code>resourceVersion</code> lower than the current global revision is immediately compacted by etcd.",
     "Nó từ chối Job B bằng mã 410 Gone vì mọi <code>resourceVersion</code> nhỏ hơn revision toàn cục hiện tại đều bị etcd nén bỏ ngay lập tức."
    ],
    [
     "It merges both image tags automatically inside etcd and stores two simultaneous versions of the same key until the Deployment controller picks one.",
     "Nó tự gộp hai tag ảnh ngay trong etcd và lưu hai bản hoạt động song song cho cùng một khoá tới khi Deployment controller chọn một bản."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Kubernetes maps <code>metadata.resourceVersion</code> to etcd's <code>mod_revision</code> and enforces optimistic concurrency: <code>kube-apiserver</code> detects the stale version against the current object at its storage layer, backed by etcd's <code>mod_revision</code> compare-and-swap transaction underneath to prevent concurrent races. Because Job A already changed it, Job B gets <code>409 Conflict</code> rather than silently clobbering Job A; <code>410 Gone</code> is for watch streams whose starting revision was compacted.",
   "gtVi": "Kubernetes gắn <code>metadata.resourceVersion</code> với <code>mod_revision</code> của etcd và áp dụng khoá lạc quan: <code>kube-apiserver</code> phát hiện lệch phiên bản so với đối tượng hiện tại ở tầng storage của nó, còn giao dịch etcd so sánh <code>mod_revision</code> là lớp bảo đảm nguyên tử bên dưới để chống tranh chấp đồng thời. Do Job A vừa sửa xong, Job B nhận <code>409 Conflict</code> chứ không âm thầm đè lên Job A; còn <code>410 Gone</code> là lỗi khi nối lại watch bằng revision đã bị nén."
  },
  {
   "ch": 1,
   "nguon": "cka-1-4-scheduler-controller",
   "en": "Worker <code>w2</code> loses power completely. Fifteen minutes later, <code>kubectl get nodes</code> still shows <code>w2</code> as <code>Ready</code>, no <code>unreachable</code> taint appears, and Pods on <code>w2</code> are never recreated on <code>w1</code>, even though scaling a Deployment on <code>w1</code> works normally. Checking <code>/etc/kubernetes/manifests/kube-controller-manager.yaml</code> reveals:<pre><code>- --controllers=*,-nodelifecycle</code></pre>What explains these symptoms and how do you fix them?",
   "vi": "Worker <code>w2</code> mất điện hoàn toàn. Mười lăm phút sau, <code>kubectl get nodes</code> vẫn báo <code>w2</code> ở trạng thái <code>Ready</code>, không có taint <code>unreachable</code> nào và Pod trên <code>w2</code> không được tạo lại trên <code>w1</code>, dù scale Deployment trên <code>w1</code> vẫn chạy bình thường. Xem <code>/etc/kubernetes/manifests/kube-controller-manager.yaml</code> thấy:<pre><code>- --controllers=*,-nodelifecycle</code></pre>Điều gì giải thích triệu chứng này và sửa thế nào?",
   "pa": [
    [
     "<code>-nodelifecycle</code> disabled node Lease monitoring and tainting; restore <code>--controllers=*,bootstrapsigner,tokencleaner</code> so kubelet restarts it.",
     "<code>-nodelifecycle</code> tắt theo dõi Lease và gắn taint cho node; sửa về <code>--controllers=*,bootstrapsigner,tokencleaner</code> để kubelet dựng lại pod."
    ],
    [
     "<code>kube-scheduler</code> stopped checking node Leases when <code>w2</code> powered off; add <code>--controllers=*,nodelifecycle</code> into <code>kube-scheduler.yaml</code> and restart the scheduler.",
     "<code>kube-scheduler</code> đã ngừng kiểm tra Lease của node khi <code>w2</code> tắt nguồn; thêm cờ <code>--controllers=*,nodelifecycle</code> vào <code>kube-scheduler.yaml</code> rồi khởi động lại scheduler."
    ],
    [
     "The ReplicaSet controller is also disabled by <code>*</code>; delete the <code>w2</code> Lease in <code>kube-node-lease</code> so Pods get recreated.",
     "ReplicaSet controller cũng bị tắt bởi dấu <code>*</code>; xoá tay Lease của <code>w2</code> trong <code>kube-node-lease</code> để Pod tạo lại."
    ],
    [
     "Default Pod tolerations keep Pods on a dead node for 30 minutes; wait 15 more minutes before editing flags.",
     "Toleration mặc định giữ Pod trên node chết suốt 30 phút; chờ thêm 15 phút nữa mà không cần sửa cờ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In <code>kube-controller-manager</code>, prefixing a controller name with <code>-</code> disables it; disabling <code>nodelifecycle</code> prevents the control plane from marking silent nodes <code>Unknown</code> after <code>node-monitor-grace-period</code> (default 50s) and applying <code>node.kubernetes.io/unreachable:NoExecute</code>, while other controllers like ReplicaSet keep running. Default eviction takes roughly 5–6 minutes (50s + 300s toleration), not 30 minutes.",
   "gtVi": "Trong <code>kube-controller-manager</code>, dấu <code>-</code> trước tên sẽ tắt controller đó; tắt <code>nodelifecycle</code> khiến cụm không chuyển node im lặng sang <code>Unknown</code> sau <code>node-monitor-grace-period</code> (mặc định 50 giây) và không gắn taint <code>node.kubernetes.io/unreachable:NoExecute</code>, trong khi các controller khác như ReplicaSet vẫn chạy. Thời gian đuổi mặc định chỉ khoảng 5–6 phút (50 giây + 300 giây), không phải 30 phút."
  },
  {
   "ch": 1,
   "nguon": "cka-1-5-kubelet-cri",
   "en": "Pod <code>checkout-api</code> has one init container (<code>wait-db</code>, already exited 0) and two main containers (<code>api</code> and <code>sidecar</code>). Due to a bug, <code>api</code> crashes and restarts four times inside <code>CrashLoopBackOff</code>. What happens at the kubelet and CRI level during those restarts?",
   "vi": "Pod <code>checkout-api</code> có một init container (<code>wait-db</code>, đã thoát với mã 0) và hai container chính (<code>api</code> và <code>sidecar</code>). Do lỗi ứng dụng, <code>api</code> bị sập và khởi động lại bốn lần trong trạng thái <code>CrashLoopBackOff</code>. Ở tầng kubelet và CRI chuyện gì xảy ra trong các lần khởi động lại đó?",
   "pa": [
    [
     "<code>kubelet</code> recreates only <code>api</code> inside the existing sandbox (backoff up to 5 min); the Pod keeps its IP and <code>sidecar</code> stays up.",
     "<code>kubelet</code> chỉ tạo lại <code>api</code> trong sandbox cũ (chờ tối đa 5 phút); Pod giữ nguyên IP và <code>sidecar</code> vẫn chạy bình thường."
    ],
    [
     "<code>kubelet</code> destroys the Pod sandbox on every crash, requests a new IP from CNI, and re-runs <code>wait-db</code>.",
     "<code>kubelet</code> huỷ Pod sandbox sau mỗi lần sập, xin IP mới từ CNI rồi chạy lại init container <code>wait-db</code>."
    ],
    [
     "<code>containerd</code> automatically terminates <code>sidecar</code> whenever a sibling container exits non-zero so both processes restart cleanly in a fresh network namespace.",
     "<code>containerd</code> tự động tắt luôn <code>sidecar</code> mỗi khi một container cùng Pod thoát mã lỗi để cả hai tiến trình khởi động lại sạch trong network namespace mới."
    ],
    [
     "<code>kube-scheduler</code> detects the crashes after three restarts and rebinds <code>spec.nodeName</code> to another node.",
     "<code>kube-scheduler</code> phát hiện lỗi sau lần thứ ba và gán lại <code>spec.nodeName</code> sang một node khác."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under CRI, <code>RunPodSandbox</code> creates the <code>pause</code> container that holds the Pod's shared network and IPC namespaces. When a single app container crashes, <code>kubelet</code> recreates only that container inside the same sandbox with backoff (10s, 20s, 40s, up to 300s), preserving the Pod IP and leaving healthy sibling containers untouched; <code>kube-scheduler</code> never reschedules an already-bound Pod.",
   "gtVi": "Ở tầng CRI, <code>RunPodSandbox</code> tạo container <code>pause</code> giữ namespace mạng và IPC chung cho cả Pod. Khi một container ứng dụng sập, <code>kubelet</code> chỉ dựng lại đúng container đó trong cùng sandbox với thời gian chờ lùi dần (10s, 20s, 40s… trần 300s), giữ nguyên IP Pod và không đụng container anh em đang khoẻ; <code>kube-scheduler</code> không lập lịch lại Pod đã có node."
  },
  {
   "ch": 2,
   "nguon": "cka-2-1-chuan-bi-node",
   "en": "A Linux worker running cgroup v2 has swap enabled and <code>KubeletConfiguration</code> set to <code>failSwapOn: false</code> with <code>memorySwap.swapBehavior: LimitedSwap</code>. Four non-critical application Pods run on it:<pre><code>pod-a: no requests or limits (BestEffort)\npod-b: memory req=512Mi lim=512Mi, cpu req=500m lim=500m (Guaranteed)\npod-c: memory req=256Mi lim=512Mi, cpu req=200m (Burstable)\npod-d: memory req=512Mi lim=512Mi, cpu req=200m lim=500m (Burstable)</code></pre>Which Pod is allowed to use swap?",
   "vi": "Một worker Linux dùng cgroup v2 bật swap với <code>KubeletConfiguration</code> đặt <code>failSwapOn: false</code> và <code>memorySwap.swapBehavior: LimitedSwap</code>. Bốn Pod ứng dụng không thuộc mức ưu tiên node-critical chạy trên đó:<pre><code>pod-a: không khai request hay limit (BestEffort)\npod-b: memory req=512Mi lim=512Mi, cpu req=500m lim=500m (Guaranteed)\npod-c: memory req=256Mi lim=512Mi, cpu req=200m (Burstable)\npod-d: memory req=512Mi lim=512Mi, cpu req=200m lim=500m (Burstable)</code></pre>Pod nào được phép dùng swap?",
   "pa": [
    [
     "Only <code>pod-c</code>, because <code>LimitedSwap</code> permits swap only for non-critical Burstable Pods where memory request is less than limit.",
     "Chỉ <code>pod-c</code>, vì <code>LimitedSwap</code> chỉ cấp swap cho Pod Burstable không node-critical và có memory request nhỏ hơn limit."
    ],
    [
     "Both <code>pod-c</code> and <code>pod-d</code>, because every Burstable Pod on a cgroup v2 node receives swap automatically regardless of how its memory request compares to its limit.",
     "Cả <code>pod-c</code> và <code>pod-d</code>, vì mọi Pod lớp Burstable trên node cgroup v2 đều tự động được dùng swap bất kể memory request có bằng limit hay không."
    ],
    [
     "Only <code>pod-a</code>, because <code>LimitedSwap</code> restricts swap to BestEffort Pods so requesting Pods stay in RAM.",
     "Chỉ <code>pod-a</code>, vì <code>LimitedSwap</code> chỉ cấp swap cho BestEffort để các Pod khai request ở gọn trong RAM."
    ],
    [
     "All four Pods, because <code>failSwapOn: false</code> lets the Linux kernel swap out any container equally under pressure.",
     "Cả bốn Pod, vì <code>failSwapOn: false</code> cho phép nhân Linux đẩy bộ nhớ của mọi container ra swap như nhau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "According to Kubernetes swap memory management, <code>LimitedSwap</code> permits swap only when three conditions hold on cgroup v2: the Pod is in the <code>Burstable</code> QoS class (excluding <code>BestEffort</code> and <code>Guaranteed</code>), it does not have high/node-critical priority, and the container does not opt out by setting <code>memory request == limit</code>. Thus <code>pod-d</code> opts out even though its overall QoS is Burstable.",
   "gtVi": "Theo tài liệu quản lý swap của Kubernetes, <code>LimitedSwap</code> trên cgroup v2 chỉ cho dùng swap khi thoả đủ ba điều kiện: Pod thuộc lớp <code>Burstable</code> (loại <code>BestEffort</code> và <code>Guaranteed</code>), không có priority cao/node-critical, và container không tự từ chối bằng cách đặt <code>memory request == limit</code>. Vì vậy <code>pod-d</code> bị loại dù thuộc lớp Burstable."
  },
  {
   "ch": 2,
   "nguon": "cka-2-2-kubeadm-init",
   "en": "Forty-eight hours after <code>kubeadm init</code>, <code>sudo kubeadm token list</code> returns nothing because the initial 24-hour bootstrap token expired. Workers <code>w1</code> and <code>w2</code> joined right after <code>init</code> and are currently <code>Ready</code>. A teammate worries <code>w1</code> and <code>w2</code> will drop offline soon and suggests running <code>sudo kubeadm token create --ttl 0</code> immediately. What is accurate?",
   "vi": "Bốn mươi tám giờ sau <code>kubeadm init</code>, lệnh <code>sudo kubeadm token list</code> không in gì vì bootstrap token mặc định 24 giờ đã hết hạn. Hai worker <code>w1</code> và <code>w2</code> đã join ngay sau <code>init</code> và hiện đều <code>Ready</code>. Một đồng đội lo <code>w1</code> và <code>w2</code> sắp bị đá khỏi cụm nên muốn chạy ngay <code>sudo kubeadm token create --ttl 0</code>. Nhận định nào đúng?",
   "pa": [
    [
     "<code>w1</code> and <code>w2</code> are unaffected because they already use their own auto-rotating kubelet client certificates; create a short-lived token only when joining a new node and avoid <code>--ttl 0</code>.",
     "<code>w1</code> và <code>w2</code> không bị ảnh hưởng vì chúng đã dùng chứng chỉ client riêng và tự xoay; chỉ tạo token ngắn hạn khi cần join node mới và tránh dùng <code>--ttl 0</code>."
    ],
    [
     "<code>w1</code> and <code>w2</code> will turn <code>NotReady</code> at the next Lease renewal unless a token exists; run <code>kubeadm token create --ttl 0</code> so existing workers never disconnect.",
     "<code>w1</code> và <code>w2</code> sẽ chuyển <code>NotReady</code> ở lần gia hạn Lease tới nếu thiếu token; cần chạy <code>kubeadm token create --ttl 0</code> để worker đang chạy không mất kết nối."
    ],
    [
     "Expired tokens only break worker certificate rotation; create a 24-hour token once a week so kubelet on <code>w1</code> and <code>w2</code> can renew <code>/var/lib/kubelet/pki</code>.",
     "Token hết hạn chỉ làm hỏng việc xoay chứng chỉ của worker; nên tạo token hạn 24 giờ mỗi tuần để kubelet trên <code>w1</code> và <code>w2</code> gia hạn được <code>/var/lib/kubelet/pki</code>."
    ],
    [
     "Once the initial token expires, no further nodes can join until you re-run <code>kubeadm init phase bootstrap-token</code> and restart <code>kube-apiserver</code> on <code>cp1</code>.",
     "Khi token ban đầu hết hạn thì không thể thêm node mới nữa cho tới khi chạy lại <code>kubeadm init phase bootstrap-token</code> và khởi động lại <code>kube-apiserver</code> trên <code>cp1</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Bootstrap tokens are used only during discovery and initial TLS bootstrap when a new node joins; afterward each worker's kubelet uses its own client certificate in <code>/var/lib/kubelet/pki</code> and rotates it automatically. Creating a non-expiring token with <code>--ttl 0</code> leaves a permanent cluster-entry credential in <code>kube-system</code> and should not be used outside disposable labs.",
   "gtVi": "Bootstrap token chỉ dùng cho bước khám phá và TLS bootstrap lúc một node mới join; sau đó kubelet trên mỗi worker dùng chứng chỉ client riêng trong <code>/var/lib/kubelet/pki</code> và tự xoay vòng. Tạo token không hết hạn bằng <code>--ttl 0</code> để lại chìa khoá vào cụm vĩnh viễn trong <code>kube-system</code> nên không được dùng ngoài lab."
  },
  {
   "ch": 2,
   "nguon": "cka-2-3-cni-dau-tien",
   "en": "A cluster runs Calico with <code>encapsulation: VXLANCrossSubnet</code>. Workers <code>w1</code> (<code>192.168.56.11/24</code>) and <code>w2</code> (<code>192.168.56.12/24</code>) share a subnet, while <code>w3</code> (<code>192.168.99.13/24</code>) sits in another subnet behind a firewall that permits required TCP control ports (6443, 10250, 5473, 179) and ICMP between nodes, but drops UDP 4789; all <code>calico-node</code> Pods are <code>Ready</code>. Pods on <code>w1</code> can ping Pods on <code>w2</code>, while Pods on <code>w1</code> time out reaching Pods on <code>w3</code>. Why?",
   "vi": "Một cụm chạy Calico với <code>encapsulation: VXLANCrossSubnet</code>. Worker <code>w1</code> (<code>192.168.56.11/24</code>) và <code>w2</code> (<code>192.168.56.12/24</code>) nằm cùng subnet, còn <code>w3</code> (<code>192.168.99.13/24</code>) nằm khác subnet sau tường lửa mở các cổng TCP điều khiển cần thiết (6443, 10250, 5473, 179) và ICMP giữa các node, nhưng chặn UDP 4789; mọi Pod <code>calico-node</code> đều <code>Ready</code>. Pod trên <code>w1</code> ping được Pod trên <code>w2</code>, nhưng gọi tới Pod trên <code>w3</code> bị timeout. Vì sao?",
   "pa": [
    [
     "<code>VXLANCrossSubnet</code> routes same-subnet traffic (<code>w1</code> to <code>w2</code>) directly without encapsulation, but wraps cross-subnet traffic (<code>w1</code> to <code>w3</code>) in VXLAN over UDP 4789, which the firewall drops.",
     "<code>VXLANCrossSubnet</code> định tuyến thẳng trong cùng subnet (<code>w1</code> tới <code>w2</code>) không bọc gói, còn qua khác subnet (<code>w1</code> tới <code>w3</code>) thì bọc VXLAN qua UDP 4789 nên bị tường lửa chặn."
    ],
    [
     "<code>VXLANCrossSubnet</code> encapsulates all inter-node Pod traffic on UDP 8472; <code>w1</code> and <code>w2</code> only succeed because ICMP packets bypass VXLAN entirely.",
     "<code>VXLANCrossSubnet</code> bọc mọi gói Pod giữa các node qua UDP 8472; <code>w1</code> và <code>w2</code> chỉ ping được vì gói ICMP bỏ qua lớp bọc VXLAN hoàn toàn."
    ],
    [
     "Calico cannot route across different node subnets when <code>natOutgoing: Enabled</code> is set; you must disable <code>natOutgoing</code> on the IP pool so <code>w3</code> accepts cross-subnet traffic.",
     "Calico không định tuyến được qua hai subnet node khác nhau khi bật <code>natOutgoing: Enabled</code>; cần tắt <code>natOutgoing</code> trên IP pool để <code>w3</code> nhận lưu lượng khác subnet."
    ],
    [
     "CoreDNS on <code>w3</code> is blocking raw Pod IP traffic across subnets; restarting the CoreDNS Deployment will flush stale routes between <code>192.168.56.0/24</code> and <code>192.168.99.0/24</code>.",
     "CoreDNS trên <code>w3</code> đang chặn lưu lượng gọi thẳng IP Pod qua subnet khác; khởi động lại Deployment CoreDNS sẽ xoá các route cũ giữa <code>192.168.56.0/24</code> và <code>192.168.99.0/24</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under Calico's <code>VXLANCrossSubnet</code> mode, traffic between nodes in the same subnet travels unencapsulated, whereas cross-subnet traffic is encapsulated in VXLAN using UDP port 4789 (note that Flannel/Cilium VXLAN defaults to UDP 8472, not Calico). Opening UDP 4789 between node subnets restores <code>w1</code>–<code>w3</code> Pod connectivity.",
   "gtVi": "Ở chế độ <code>VXLANCrossSubnet</code> của Calico, lưu lượng giữa hai node cùng subnet đi thẳng không bọc, còn qua ranh giới subnet được bọc VXLAN trên cổng UDP 4789 (chú ý UDP 8472 là mặc định của Flannel/Cilium, không phải Calico). Mở UDP 4789 giữa các subnet node sẽ khôi phục kết nối Pod giữa <code>w1</code> và <code>w3</code>."
  },
  {
   "ch": 2,
   "nguon": "cka-2-5-ha-control-plane",
   "en": "Your team wants to launch a cluster with a single control-plane node <code>cp1</code> (<code>10.0.0.11</code>) today to keep costs low, and expand it to a three-node HA control plane behind a load balancer next quarter without rebuilding the cluster. What must you configure during the initial <code>kubeadm init</code> on <code>cp1</code>?",
   "vi": "Đội của bạn muốn dựng cụm trước với một control plane <code>cp1</code> (<code>10.0.0.11</code>) cho tiết kiệm chi phí, rồi quý sau mở rộng lên ba control plane HA sau bộ cân bằng tải mà không phải dựng lại cụm. Bạn bắt buộc phải cấu hình gì ngay lúc chạy <code>kubeadm init</code> lần đầu trên <code>cp1</code>?",
   "pa": [
    [
     "Set <code>controlPlaneEndpoint</code> to a stable DNS name (such as <code>cp.labflow.lab:6443</code>) pointing to <code>10.0.0.11</code> now and the load balancer later, and include it in <code>certSANs</code>.",
     "Đặt <code>controlPlaneEndpoint</code> là một tên DNS ổn định (ví dụ <code>cp.labflow.lab:6443</code>) nay trỏ về <code>10.0.0.11</code>, sau đổi sang load balancer, và đưa tên đó vào <code>certSANs</code>."
    ],
    [
     "Omit <code>controlPlaneEndpoint</code> for now and pass <code>--apiserver-advertise-address=10.0.0.11</code>; when adding <code>cp2</code> later, <code>kubeadm join --control-plane</code> automatically migrates existing kubeconfigs to a load balancer.",
     "Bỏ trống <code>controlPlaneEndpoint</code> lúc này và chỉ đặt <code>--apiserver-advertise-address=10.0.0.11</code>; khi thêm <code>cp2</code> sau này, <code>kubeadm join --control-plane</code> sẽ tự đổi các kubeconfig cũ sang load balancer."
    ],
    [
     "Set <code>controlPlaneEndpoint</code> directly to <code>10.0.0.11:6443</code> and put a static <code>certificateKey</code> into the Git YAML file so <code>cp2</code> and <code>cp3</code> can reuse it next quarter.",
     "Đặt <code>controlPlaneEndpoint</code> thẳng bằng <code>10.0.0.11:6443</code> và lưu cố định một <code>certificateKey</code> vào tệp YAML trong Git để quý sau <code>cp2</code> và <code>cp3</code> dùng lại."
    ],
    [
     "Initialize <code>cp1</code> with <code>etcd.external</code> pointing to one endpoint and add two more endpoints later, because stacked etcd cannot expand from one node to three.",
     "Dựng <code>cp1</code> với <code>etcd.external</code> trỏ tới một endpoint rồi thêm hai endpoint nữa sau, vì mô hình stacked etcd không thể mở rộng từ một node lên ba node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The kubeadm documentation states that converting a single-control-plane cluster created without <code>--control-plane-endpoint</code> into HA is not supported, because kubeconfigs and kubelets embed the endpoint learned at init time. Setting a DNS name in <code>controlPlaneEndpoint</code> (and <code>certSANs</code>) lets you repoint DNS to a load balancer later, whereas committing a <code>certificateKey</code> to Git is a security hazard and it expires after 2 hours anyway.",
   "gtVi": "Tài liệu kubeadm nêu rõ không hỗ trợ nâng cụm một control plane dựng không có <code>--control-plane-endpoint</code> lên HA vì các kubeconfig và kubelet đã ghi cứng địa chỉ lúc init. Đặt tên DNS ổn định ở <code>controlPlaneEndpoint</code> (và <code>certSANs</code>) cho phép đổi DNS sang load balancer về sau; còn đưa <code>certificateKey</code> vào Git vừa lộ khoá vừa vô ích vì nó hết hạn sau 2 giờ."
  },
  {
   "ch": 3,
   "nguon": "cka-3-1-lech-phien-ban",
   "en": "You are upgrading a cluster from <code>v1.35.12</code> to <code>v1.36.8</code>. Your CI runner still has <code>kubectl v1.34.1</code> installed, while worker <code>w2</code> runs <code>kubelet v1.34.13</code>. Immediately after the control plane finishes upgrading to <code>v1.36.8</code>, which component is outside Kubernetes' supported version skew policy?",
   "vi": "Bạn đang nâng cấp một cụm từ <code>v1.35.12</code> lên <code>v1.36.8</code>. Máy chạy CI vẫn cài <code>kubectl v1.34.1</code>, còn worker <code>w2</code> đang chạy <code>kubelet v1.34.13</code>. Ngay sau khi control plane lên xong <code>v1.36.8</code>, thành phần nào đã rơi ra ngoài chính sách lệch phiên bản được hỗ trợ của Kubernetes?",
   "pa": [
    [
     "Only <code>kubectl v1.34.1</code> on the CI runner, because <code>kubectl</code> must stay within ±1 minor of <code>kube-apiserver</code>, whereas <code>kubelet</code> may lag up to 3 minors.",
     "Chỉ <code>kubectl v1.34.1</code> trên máy CI, vì <code>kubectl</code> chỉ được lệch tối đa ±1 bản minor so với <code>kube-apiserver</code>, còn <code>kubelet</code> được cũ hơn tới 3 bản minor."
    ],
    [
     "Only <code>kubelet v1.34.13</code> on <code>w2</code>, because <code>kubelet</code> must stay within 1 minor of <code>kube-apiserver</code> while <code>kubectl</code> is allowed to lag up to 3 minors.",
     "Chỉ <code>kubelet v1.34.13</code> trên <code>w2</code>, vì <code>kubelet</code> chỉ được cũ hơn tối đa 1 bản minor so với <code>kube-apiserver</code> trong khi <code>kubectl</code> được cũ hơn tới 3 bản."
    ],
    [
     "Both <code>kubectl v1.34.1</code> and <code>kubelet v1.34.13</code>, because any component running an end-of-life minor version automatically violates the version skew policy.",
     "Cả <code>kubectl v1.34.1</code> lẫn <code>kubelet v1.34.13</code>, vì bất kỳ thành phần nào chạy bản minor đã hết vòng đời (EOL) đều tự động vi phạm chính sách lệch phiên bản."
    ],
    [
     "Neither component, because version skew only forbids components from being newer than <code>kube-apiserver</code> and places no lower bound on older minor versions.",
     "Không thành phần nào, vì chính sách lệch phiên bản chỉ cấm thành phần mới hơn <code>kube-apiserver</code> chứ không đặt giới hạn dưới cho các bản minor cũ hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under Kubernetes Version Skew Policy, <code>kubectl</code> is supported within ±1 minor version of <code>kube-apiserver</code> (so 1.35–1.37 for a 1.36 server, making 1.34 unsupported), while <code>kubelet</code> may be up to 3 minors older (1.33–1.36). Note that EOL support status and version skew compatibility are separate rules—1.34 can be EOL yet still within kubelet's 3-minor skew window.",
   "gtVi": "Theo Version Skew Policy, <code>kubectl</code> chỉ được hỗ trợ trong khoảng ±1 minor so với <code>kube-apiserver</code> (với server 1.36 là 1.35–1.37 nên 1.34 bị loại), còn <code>kubelet</code> được cũ hơn tối đa 3 minor (1.33–1.36). Cần nhớ rằng luật hết vòng đời (EOL) và luật lệch phiên bản là hai quy tắc riêng—1.34 có thể đã EOL nhưng kubelet vẫn nằm trong khoảng lệch 3 bản."
  },
  {
   "ch": 3,
   "nguon": "cka-3-2-nang-cap",
   "en": "On a single-control-plane cluster, you run <code>sudo kubeadm upgrade apply v1.37.4</code> on <code>cp1</code> and it exits with <code>SUCCESS!</code>. Which TWO statements are true immediately after that command finishes? (Choose TWO)",
   "vi": "Trên một cụm một control plane, bạn vừa chạy <code>sudo kubeadm upgrade apply v1.37.4</code> trên <code>cp1</code> và lệnh báo <code>SUCCESS!</code>. HAI nhận định nào sau đây là đúng ngay sau khi lệnh kết thúc? (Chọn HAI)",
   "pa": [
    [
     "Certificates managed by <code>kubeadm</code> on <code>cp1</code> were renewed automatically because <code>--certificate-renewal</code> defaults to <code>true</code>.",
     "Các chứng chỉ do <code>kubeadm</code> quản lý trên <code>cp1</code> đã tự động được gia hạn vì cờ <code>--certificate-renewal</code> mặc định là <code>true</code>."
    ],
    [
     "Your CNI plugin was not upgraded by <code>kubeadm</code>, and manual edits to CoreDNS should be checked against Git and reapplied if overwritten.",
     "Plugin CNI chưa được <code>kubeadm</code> nâng cấp, và các chỉnh sửa tay trên CoreDNS cần đối chiếu lại với Git rồi áp lại nếu đã bị ghi đè."
    ],
    [
     "The <code>kubelet</code> package on <code>cp1</code> was upgraded to <code>v1.37.4</code> and restarted automatically, so <code>kubectl get nodes</code> now shows <code>v1.37.4</code>.",
     "Gói <code>kubelet</code> trên <code>cp1</code> đã tự động nâng lên <code>v1.37.4</code> và khởi động lại, nên cột <code>VERSION</code> của <code>kubectl get nodes</code> đã hiện <code>v1.37.4</code>."
    ],
    [
     "Temporary backup directories under <code>/etc/kubernetes/tmp/kubeadm-backup-*</code> were automatically deleted once <code>apply</code> printed <code>SUCCESS!</code>.",
     "Các thư mục sao lưu tạm trong <code>/etc/kubernetes/tmp/kubeadm-backup-*</code> đã tự động bị xoá sạch ngay khi <code>apply</code> in <code>SUCCESS!</code>."
    ],
    [
     "Every worker node's <code>/var/lib/kubelet/config.yaml</code> was updated remotely, so workers can skip <code>kubeadm upgrade node</code>.",
     "Tệp <code>/var/lib/kubelet/config.yaml</code> trên mọi worker đã được cập nhật từ xa, nên worker có thể bỏ qua lệnh <code>kubeadm upgrade node</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>kubeadm upgrade apply</code> renews kubeadm-managed certificates by default and updates control-plane static pods plus CoreDNS/kube-proxy manifests, which can overwrite manual CoreDNS tweaks while leaving CNI upgrades to the administrator. It does not upgrade the systemd <code>kubelet</code> package, does not clean up <code>/etc/kubernetes/tmp</code> backups, and does not update worker nodes remotely.",
   "gtVi": "<code>kubeadm upgrade apply</code> mặc định tự gia hạn chứng chỉ do kubeadm quản lý và áp lại manifest control plane cùng CoreDNS/kube-proxy, nên có thể ghi đè sửa tay trên CoreDNS nhưng không nâng CNI. Lệnh này không nâng gói <code>kubelet</code>, không tự xoá thư mục sao lưu trong <code>/etc/kubernetes/tmp</code> và không cập nhật cấu hình trên các worker từ xa."
  },
  {
   "ch": 3,
   "nguon": "cka-3-3-drain-cordon",
   "en": "Deployment <code>orders</code> has 3 healthy replicas and a <code>PodDisruptionBudget</code> with <code>minAvailable: 2</code>. Two of its Pods run on <code>w1</code> and one on <code>w2</code>. You run <code>kubectl drain w1 --ignore-daemonsets</code>. The first <code>orders</code> Pod evicts right away, but the second Pod repeats HTTP 429 (<code>would violate the pod's disruption budget</code>) for 15 minutes while <code>kubectl get pdb</code> shows <code>ALLOWED DISRUPTIONS: 0</code>. What is the most likely cause and best next step?",
   "vi": "Deployment <code>orders</code> chạy 3 bản sao khoẻ và có <code>PodDisruptionBudget</code> đặt <code>minAvailable: 2</code>, với hai Pod trên <code>w1</code> và một Pod trên <code>w2</code>. Bạn chạy <code>kubectl drain w1 --ignore-daemonsets</code>. Pod <code>orders</code> đầu tiên bị đuổi ngay, nhưng Pod thứ hai cứ lặp lỗi HTTP 429 (<code>would violate the pod's disruption budget</code>) suốt 15 phút và <code>kubectl get pdb</code> báo <code>ALLOWED DISRUPTIONS: 0</code>. Nguyên nhân khả dĩ nhất và bước tiếp theo đúng là gì?",
   "pa": [
    [
     "The replacement Pod is not <code>Ready</code> yet (e.g., <code>Pending</code> or failing readiness); inspect it with <code>kubectl get pods</code> and <code>describe pod</code>.",
     "Pod thay thế chưa đạt <code>Ready</code> (vd kẹt <code>Pending</code> hoặc trượt readiness); hãy kiểm tra bằng <code>kubectl get pods</code> và <code>describe pod</code>."
    ],
    [
     "<code>minAvailable: 2</code> on a 3-replica Deployment always blocks the second Pod permanently; rerun drain with <code>--disable-eviction</code> so the maintenance window stays on schedule.",
     "<code>minAvailable: 2</code> trên Deployment 3 bản luôn chặn vĩnh viễn Pod thứ hai; chạy lại drain kèm cờ <code>--disable-eviction</code> để kịp cửa sổ bảo trì."
    ],
    [
     "The PDB controller pauses while <code>w1</code> is cordoned; run <code>kubectl uncordon w1</code> so the budget updates.",
     "PDB controller tạm dừng khi <code>w1</code> bị cordon; chạy <code>kubectl uncordon w1</code> để ngân sách cập nhật lại."
    ],
    [
     "<code>kubectl drain</code> caches the first 429 locally; press Ctrl+C and rerun with <code>--force</code> to evict the Pod.",
     "<code>kubectl drain</code> giữ đệm lỗi 429 đầu tiên; bấm Ctrl+C rồi chạy lại kèm <code>--force</code> để đuổi ngay Pod đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 3 replicas and <code>minAvailable: 2</code>, evicting the first Pod drops <code>currentHealthy</code> from 3 to 2 (<code>disruptionsAllowed = 0</code>); the budget only replenishes once the replacement Pod becomes <code>Ready</code> on another node. If the replacement is stuck <code>Pending</code> (out of CPU/RAM) or failing its readiness probe, drain waits indefinitely; using <code>--disable-eviction</code> bypasses the PDB and risks downtime without fixing the root cause.",
   "gtVi": "Với 3 bản và <code>minAvailable: 2</code>, đuổi Pod đầu làm <code>currentHealthy</code> hạ từ 3 xuống 2 (<code>disruptionsAllowed = 0</code>); ngân sách chỉ được trả lại khi Pod thay thế lên <code>Ready</code> ở node khác. Nếu Pod thay thế kẹt <code>Pending</code> (hết CPU/RAM) hoặc trượt readiness probe thì drain sẽ chờ mãi; dùng <code>--disable-eviction</code> bỏ qua PDB và gây rủi ro gián đoạn mà không giải quyết gốc rễ."
  },
  {
   "ch": 4,
   "nguon": "cka-4-1-etcdctl",
   "en": "On control-plane node <code>cp1</code>, <code>kube-apiserver</code> has crashed so <code>kubectl</code> returns <code>connection refused</code>, and the <code>etcdctl</code> binary is not installed on the host OS. You need to verify whether the local <code>etcd</code> container is healthy and inspect its leader and revision status right now. Which approach works?",
   "vi": "Trên node control plane <code>cp1</code>, <code>kube-apiserver</code> vừa chết nên <code>kubectl</code> trả <code>connection refused</code>, và máy chủ chưa cài sẵn tệp chạy <code>etcdctl</code> trên hệ điều hành. Bạn cần kiểm ngay xem container <code>etcd</code> cục bộ còn khoẻ không và đọc trạng thái leader, revision. Cách làm nào chạy được lúc này?",
   "pa": [
    [
     "Find the running <code>etcd</code> container via <code>sudo crictl ps --name etcd -q</code>, then run <code>sudo crictl exec</code> to invoke <code>etcdctl</code> with <code>https://127.0.0.1:2379</code> and the three <code>/etc/kubernetes/pki/etcd/</code> TLS flags.",
     "Tìm ID container <code>etcd</code> bằng <code>sudo crictl ps --name etcd -q</code>, rồi dùng <code>sudo crictl exec</code> gọi <code>etcdctl</code> với <code>https://127.0.0.1:2379</code> và ba cờ TLS trong <code>/etc/kubernetes/pki/etcd/</code>."
    ],
    [
     "Run <code>kubectl --kubeconfig /etc/kubernetes/super-admin.conf -n kube-system exec etcd-cp1 -- etcdctl endpoint status</code> so <code>system:masters</code> bypasses the down API server.",
     "Chạy <code>kubectl --kubeconfig /etc/kubernetes/super-admin.conf -n kube-system exec etcd-cp1 -- etcdctl endpoint status</code> để nhóm <code>system:masters</code> đi vòng qua API server đang chết."
    ],
    [
     "Call <code>etcdctl --endpoints=http://127.0.0.1:2381 endpoint status</code> through <code>crictl exec</code> without TLS flags, because the metrics port skips mTLS for local queries.",
     "Gọi <code>etcdctl --endpoints=http://127.0.0.1:2381 endpoint status</code> qua <code>crictl exec</code> mà không cần cờ TLS, vì cổng metrics bỏ qua mTLS cho truy vấn cục bộ."
    ],
    [
     "Use <code>sudo docker exec etcd-cp1 etcdctl endpoint health</code>, because kubeadm runs control-plane static Pods directly under Docker rather than containerd.",
     "Dùng <code>sudo docker exec etcd-cp1 etcdctl endpoint health</code>, vì kubeadm chạy các static Pod control plane trực tiếp dưới Docker chứ không qua containerd."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>kube-apiserver</code> is down, <code>kubectl exec</code> cannot work regardless of kubeconfig (even <code>super-admin.conf</code> still talks to port 6443). Using <code>crictl ps</code> and <code>crictl exec</code> speaks directly to containerd via CRI to run the <code>etcdctl</code> binary bundled inside the etcd image, authenticating with the etcd CA and cert/key mounted under <code>/etc/kubernetes/pki/etcd/</code>; port 2381 only serves HTTP Prometheus metrics, not etcd's gRPC API.",
   "gtVi": "Khi <code>kube-apiserver</code> đã chết thì <code>kubectl exec</code> không chạy được dù dùng kubeconfig nào (kể cả <code>super-admin.conf</code> vẫn phải gọi cổng 6443). Dùng <code>crictl ps</code> và <code>crictl exec</code> nói thẳng với containerd qua CRI để gọi <code>etcdctl</code> có sẵn trong ảnh etcd kèm ba tệp TLS dưới <code>/etc/kubernetes/pki/etcd/</code>; còn cổng 2381 chỉ mở metrics HTTP, không phải gRPC API của etcd."
  },
  {
   "ch": 4,
   "nguon": "cka-4-3-khoi-phuc",
   "en": "An etcd snapshot is saved at 10:00 while <code>Deployment/legacy-web</code> exists and <code>PVC/pg-data</code> holds 100 database rows. At 11:00, an engineer deletes <code>Deployment/legacy-web</code>, creates <code>Secret/new-api-key</code>, joins worker <code>w3</code>, and PostgreSQL writes 500 more rows into <code>PVC/pg-data</code>. At 14:00, etcd is restored from the 10:00 snapshot. What is the cluster state right after restore?",
   "vi": "Một snapshot etcd được chụp lúc 10:00 khi <code>Deployment/legacy-web</code> đang tồn tại và <code>PVC/pg-data</code> đang có 100 dòng dữ liệu. Lúc 11:00, kỹ sư xoá <code>Deployment/legacy-web</code>, tạo <code>Secret/new-api-key</code>, join thêm worker <code>w3</code>, còn PostgreSQL ghi thêm 500 dòng mới vào <code>PVC/pg-data</code>. Lúc 14:00, etcd được khôi phục từ snapshot 10:00. Trạng thái cụm ngay sau khôi phục là gì?",
   "pa": [
    [
     "<code>Deployment/legacy-web</code> returns, <code>Secret/new-api-key</code> and <code>Node/w3</code> vanish from API (restart kubelet on <code>w3</code>), while the 500 PV rows remain.",
     "<code>Deployment/legacy-web</code> hiện lại, <code>Secret/new-api-key</code> và <code>Node/w3</code> mất khỏi API (restart kubelet <code>w3</code>), còn 500 dòng trên ổ PV giữ nguyên."
    ],
    [
     "<code>Deployment/legacy-web</code> stays deleted, <code>Secret/new-api-key</code> vanishes, <code>Node/w3</code> stays registered via its kubelet cert, and <code>PVC/pg-data</code> rolls back to 100 rows.",
     "<code>Deployment/legacy-web</code> vẫn bị xoá, <code>Secret/new-api-key</code> biến mất, <code>Node/w3</code> giữ nguyên nhờ chứng chỉ kubelet, còn ổ <code>PVC/pg-data</code> cũng lùi về đúng 100 dòng."
    ],
    [
     "<code>Deployment/legacy-web</code> reappears and <code>Secret/new-api-key</code> vanishes, while <code>PVC/pg-data</code> rolls back to 100 rows because etcd snapshots include bound PersistentVolume blocks.",
     "<code>Deployment/legacy-web</code> hiện lại và <code>Secret/new-api-key</code> biến mất, đồng thời ổ <code>PVC/pg-data</code> lùi về 100 dòng vì snapshot etcd chụp kèm dữ liệu khối của PersistentVolume."
    ],
    [
     "<code>Deployment/legacy-web</code> reappears and <code>Secret/new-api-key</code> is automatically recovered from worker container caches, while <code>Node/w3</code> must be reset and rejoined with a new bootstrap token.",
     "<code>Deployment/legacy-web</code> hiện lại và <code>Secret/new-api-key</code> tự phục hồi từ bộ đệm container trên worker, còn <code>Node/w3</code> buộc phải <code>kubeadm reset</code> rồi join lại bằng token mới."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Restoring etcd rolls the Kubernetes API state back to 10:00: deleted objects reappear (including anything removed for security), newly created Secrets and the <code>Node/w3</code> object disappear from the API (restarting kubelet on <code>w3</code> re-registers the node as long as its cert is trusted), and PersistentVolume disk data is completely untouched because etcd only stores PV/PVC metadata.",
   "gtVi": "Khôi phục etcd đưa trạng thái API về đúng 10:00: đối tượng xoá sau mốc đó hiện lại (kể cả thứ xoá vì lý do bảo mật), Secret và đối tượng <code>Node/w3</code> tạo sau biến mất khỏi API (chỉ cần khởi động lại kubelet trên <code>w3</code> để nó tự đăng ký lại), còn dữ liệu trong ổ PV không hề quay ngược vì etcd chỉ lưu bản ghi metadata PV/PVC."
  },
  {
   "ch": 4,
   "nguon": "cka-4-4-bao-tri-etcd",
   "en": "Prometheus alerts on a 3-node HA control plane report:<pre><code>etcd_disk_wal_fsync_duration_seconds (p99)        = 32 ms\netcd_disk_backend_commit_duration_seconds (p99)   = 28 ms\nincrease(etcd_server_leader_changes_seen_total[1h]) = 9\netcd_mvcc_db_total_size_in_bytes                  = 0.4 GiB / 2 GiB quota</code></pre>Host metrics show heavy container image pulls and application logs sharing the same disk as <code>/var/lib/etcd</code>. What is the root cause and proper fix?",
   "vi": "Cảnh báo Prometheus trên cụm HA 3 control plane ghi nhận:<pre><code>etcd_disk_wal_fsync_duration_seconds (p99)        = 32 ms\netcd_disk_backend_commit_duration_seconds (p99)   = 28 ms\nincrease(etcd_server_leader_changes_seen_total[1h]) = 9\netcd_mvcc_db_total_size_in_bytes                  = 0.4 GiB / 2 GiB quota</code></pre>Thông số máy chủ cho thấy hoạt động kéo ảnh container và ghi log nặng đang dùng chung đĩa với <code>/var/lib/etcd</code>. Nguyên nhân gốc và cách sửa đúng là gì?",
   "pa": [
    [
     "Shared-disk I/O slows WAL <code>fsync</code> past 10 ms p99, causing leader elections; move <code>/var/lib/etcd</code> to a dedicated SSD and verify with <code>fio</code>.",
     "Tranh chấp đĩa làm <code>fsync</code> WAL vượt 10 ms (p99), gây đổi leader; chuyển <code>/var/lib/etcd</code> sang đĩa SSD riêng và đo bằng <code>fio</code>."
    ],
    [
     "The etcd database is nearing <code>NOSPACE</code>; raise <code>--quota-backend-bytes</code> to 16 GiB and run <code>etcdctl defrag</code>.",
     "Tệp etcd sắp chạm <code>NOSPACE</code>; nâng <code>--quota-backend-bytes</code> lên 16 GiB và chạy <code>etcdctl defrag</code>."
    ],
    [
     "Three etcd members cannot handle the writes; scale to five members on the same disks so Raft splits writes.",
     "Ba thành viên etcd không gánh nổi tải ghi; tăng lên năm thành viên trên cùng đĩa để Raft chia tải ghi."
    ],
    [
     "<code>kube-apiserver</code> auto-compaction is running too often; set <code>--etcd-compaction-interval=0</code> and raise <code>--heartbeat-interval</code> to 500 ms while keeping <code>--election-timeout=1000</code>.",
     "Tự động nén của <code>kube-apiserver</code> chạy quá dày; hãy đặt <code>--etcd-compaction-interval=0</code> và tăng <code>--heartbeat-interval</code> lên 500 ms nhưng giữ nguyên <code>--election-timeout=1000</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Etcd's FAQ sets reference targets of p99 WAL fsync under 10 ms and backend commit under 25 ms; slow fsync on a shared disk stalls Raft heartbeats and triggers leader churn. Here DB size is only 0.4 GiB of a 2 GiB quota (nowhere near <code>NOSPACE</code>), and raising quota to 16 GiB exceeds etcd's 8 GiB recommended maximum without solving disk latency; setting heartbeat 500 ms with election-timeout 1000 ms also violates the <code>election-timeout &gt;= 5 x heartbeat</code> rule.",
   "gtVi": "FAQ của etcd đặt ngưỡng tham chiếu p99 WAL fsync dưới 10 ms và backend commit dưới 25 ms; đĩa dùng chung bị nghẽn làm fsync chậm, khiến nhịp tim Raft trễ và nổ bầu cử liên tục. Ở đây DB mới 0,4 GiB/2 GiB nên không phải lỗi quota, nâng lên 16 GiB còn vượt mức khuyến nghị tối đa 8 GiB; đặt heartbeat 500 ms với election-timeout 1000 ms cũng vi phạm quy tắc <code>election-timeout &gt;= 5 x heartbeat</code>."
  },
  {
   "ch": 5,
   "nguon": "cka-5-1-pki",
   "en": "After installing <code>metrics-server</code> as an aggregated API server, <code>kubectl top nodes</code> fails with authentication/proxy errors (401/403 or an unavailable <code>APIService</code>) and <code>metrics-server</code> logs reject the front-proxy client certificate, while <code>kubectl get pods</code> works normally. Inspecting <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> shows:<pre><code>- --requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt\n- --proxy-client-cert-file=/etc/kubernetes/pki/apiserver.crt\n- --proxy-client-key-file=/etc/kubernetes/pki/apiserver.key</code></pre>What is wrong and how do you fix it?",
   "vi": "Sau khi cài <code>metrics-server</code> làm API mở rộng (aggregated API), lệnh <code>kubectl top nodes</code> gặp lỗi xác thực/chuyển tiếp (401/403 hoặc <code>APIService</code> không sẵn sàng) và log <code>metrics-server</code> từ chối chứng chỉ client của front-proxy, trong khi <code>kubectl get pods</code> vẫn chạy bình thường. Xem <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> thấy:<pre><code>- --requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt\n- --proxy-client-cert-file=/etc/kubernetes/pki/apiserver.crt\n- --proxy-client-key-file=/etc/kubernetes/pki/apiserver.key</code></pre>Cấu hình này sai ở đâu và sửa thế nào?",
   "pa": [
    [
     "<code>--proxy-client-*</code> uses cluster-CA <code>apiserver.crt</code> (serverAuth); point it to <code>front-proxy-client.crt</code>/<code>.key</code> signed by <code>front-proxy-ca.crt</code>.",
     "<code>--proxy-client-*</code> đang dùng <code>apiserver.crt</code> (CA cụm, serverAuth); đổi sang <code>front-proxy-client.crt</code>/<code>.key</code> do <code>front-proxy-ca.crt</code> ký."
    ],
    [
     "<code>--requestheader-client-ca-file</code> must point to <code>/etc/kubernetes/pki/etcd/ca.crt</code> to reuse the etcd CA.",
     "<code>--requestheader-client-ca-file</code> phải trỏ về <code>/etc/kubernetes/pki/etcd/ca.crt</code> để dùng chung CA etcd."
    ],
    [
     "<code>--proxy-client-*</code> must use <code>apiserver-kubelet-client.crt</code> because <code>metrics-server</code> calls port 10250.",
     "<code>--proxy-client-*</code> phải dùng <code>apiserver-kubelet-client.crt</code> vì <code>metrics-server</code> gọi cổng 10250."
    ],
    [
     "The flags are valid, but <code>sa.pub</code> must also be passed to <code>--requestheader-client-ca-file</code> so <code>metrics-server</code> can verify ServiceAccount JWT signatures.",
     "Ba cờ trên đều đúng, chỉ thiếu việc truyền thêm <code>sa.pub</code> vào <code>--requestheader-client-ca-file</code> để <code>metrics-server</code> kiểm được chữ ký JWT của ServiceAccount."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A kubeadm cluster separates three CAs: cluster CA, etcd CA, and front-proxy CA. When forwarding requests to aggregated API servers like <code>metrics-server</code>, <code>kube-apiserver</code> presents <code>front-proxy-client.crt</code> (clientAuth, signed by <code>front-proxy-ca.crt</code>); supplying <code>apiserver.crt</code> causes <code>metrics-server</code> to reject front-proxy client authentication (401/403 or unavailable <code>APIService</code>) because it is signed by the cluster CA and has <code>serverAuth</code> usage.",
   "gtVi": "Cụm kubeadm tách riêng ba CA: CA cụm, CA etcd và CA front-proxy. Khi chuyển tiếp yêu cầu tới API mở rộng như <code>metrics-server</code>, <code>kube-apiserver</code> phải xuất trình <code>front-proxy-client.crt</code> (clientAuth, do <code>front-proxy-ca.crt</code> ký); đưa <code>apiserver.crt</code> vào khiến <code>metrics-server</code> từ chối xác thực client của front-proxy (401/403 hoặc <code>APIService</code> không sẵn sàng) vì nó do CA cụm ký và chỉ có công dụng <code>serverAuth</code>."
  },
  {
   "ch": 5,
   "nguon": "cka-5-3-nguoi-dung-csr",
   "en": "A contractor with a 30-day client certificate (<code>CN=ext-dev, O=labflow-dev</code>) leaves the project 20 days early while five teammates still share the <code>labflow-dev</code> group. A colleague suggests running <code>kubectl delete csr ext-dev</code> to revoke the contractor's certificate immediately. What actually happens and what should you do?",
   "vi": "Một cộng tác viên cầm chứng chỉ client hạn 30 ngày (<code>CN=ext-dev, O=labflow-dev</code>) rời dự án sớm 20 ngày, trong khi năm đồng đội vẫn dùng chung nhóm <code>labflow-dev</code>. Một đồng nghiệp đề nghị chạy <code>kubectl delete csr ext-dev</code> để thu hồi ngay chứng chỉ đó. Thực tế chuyện gì xảy ra và bạn phải làm gì?",
   "pa": [
    [
     "Deleting the CSR does not revoke the cert; move active teammates to a new group with new certs and delete all old group bindings (namespace and cluster).",
     "Xoá CSR không thu hồi chứng chỉ; hãy chuyển người ở lại sang nhóm mới kèm chứng chỉ mới rồi xoá mọi binding nhóm cũ (cả cấp cụm)."
    ],
    [
     "Deleting the CSR immediately invalidates the certificate at <code>kube-apiserver</code>; run <code>kubectl delete csr ext-dev</code> and confirm <code>kubectl auth whoami</code> rejects the kubeconfig with 401.",
     "Xoá CSR sẽ vô hiệu hoá chứng chỉ ngay tại <code>kube-apiserver</code>; chỉ cần chạy <code>kubectl delete csr ext-dev</code> rồi kiểm tra thấy <code>kubectl auth whoami</code> trả lỗi 401 là xong."
    ],
    [
     "RBAC supports explicit deny rules; add a <code>ClusterRoleBinding</code> denying <code>User: ext-dev</code> to override the group.",
     "RBAC hỗ trợ luật cấm; thêm một <code>ClusterRoleBinding</code> cấm đích danh <code>User: ext-dev</code> để ghi đè nhóm."
    ],
    [
     "Deleting the <code>RoleBinding</code> in <code>dev</code> alone blocks <code>ext-dev</code> completely while keeping cluster bindings intact.",
     "Chỉ cần xoá <code>RoleBinding</code> trong <code>dev</code> là chặn hẳn <code>ext-dev</code> mà vẫn giữ nguyên các binding cấp cụm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Kubernetes has no client certificate revocation list, so deleting a <code>CertificateSigningRequest</code> never invalidates an already-signed certificate (it keeps authenticating until <code>notAfter</code>), and RBAC is strictly additive with no deny rules. To revoke one member of a shared group immediately, migrate remaining teammates to a new group with new bindings and remove every binding—both namespace and cluster-scoped—attached to the old group.",
   "gtVi": "Kubernetes không có danh sách thu hồi chứng chỉ client nên xoá đối tượng <code>CertificateSigningRequest</code> không làm chứng chỉ đã ký hết hiệu lực (vẫn đăng nhập được tới ngày <code>notAfter</code>), và RBAC chỉ cộng quyền chứ không có luật cấm. Muốn cắt ngay một người khỏi nhóm dùng chung, phải lập nhóm và binding mới cho người ở lại rồi xoá toàn bộ binding (cả namespace lẫn cấp cụm) của nhóm cũ."
  },
  {
   "ch": 5,
   "nguon": "cka-5-4-rbac-quan-tri",
   "en": "A CI Pod in namespace <code>build</code> currently reads a manually created <code>kubernetes.io/service-account-token</code> Secret to patch Deployments in <code>build</code>. During a security review, the team wants the Pod to use a token that expires after 1 hour, is scoped to the API server audience, and becomes invalid immediately if the Pod is deleted. Which change achieves this?",
   "vi": "Một Pod CI ở namespace <code>build</code> hiện đang đọc một Secret tạo tay loại <code>kubernetes.io/service-account-token</code> để patch Deployment trong <code>build</code>. Khi rà soát bảo mật, đội muốn Pod dùng token tự hết hạn sau 1 giờ, giới hạn đúng audience của API server và mất hiệu lực ngay khi Pod bị xoá. Thay đổi nào đạt yêu cầu này?",
   "pa": [
    [
     "Set <code>automountServiceAccountToken: false</code>, mount a <code>projected</code> <code>serviceAccountToken</code> volume (<code>3600s</code>, explicit <code>audience</code>), and delete the Secret.",
     "Đặt <code>automountServiceAccountToken: false</code>, gắn <code>projected</code> volume <code>serviceAccountToken</code> (<code>3600s</code>, rõ <code>audience</code>) và xoá Secret cũ."
    ],
    [
     "Delete the legacy Secret and keep default <code>automountServiceAccountToken: true</code>, because kubeadm's default auto-mounted token always hard-expires after exactly 3600 seconds.",
     "Xoá Secret cũ và giữ mặc định <code>automountServiceAccountToken: true</code>, vì token tự gắn mặc định trên kubeadm luôn hết hạn cứng sau đúng 3600 giây."
    ],
    [
     "Keep the <code>kubernetes.io/service-account-token</code> Secret and add an <code>expirationSeconds: 3600</code> annotation to it so <code>kube-controller-manager</code> rotates it hourly.",
     "Giữ nguyên Secret loại <code>kubernetes.io/service-account-token</code> và thêm annotation <code>expirationSeconds: 3600</code> để <code>kube-controller-manager</code> tự xoay token mỗi giờ."
    ],
    [
     "Generate a 1-hour token with <code>kubectl create token ci -n build --duration=1h</code> and inject it via a static env var.",
     "Xin token 1 giờ bằng <code>kubectl create token ci -n build --duration=1h</code> rồi gán làm biến môi trường tĩnh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A projected <code>serviceAccountToken</code> volume issues a bound JWT via TokenRequest with the exact <code>expirationSeconds</code> and <code>audience</code> you specify, bound to the Pod's lifecycle and refreshed automatically by kubelet. By contrast, default auto-mounted tokens on kubeadm are extended to roughly one year by <code>--service-account-extend-token-expiration=true</code>, and static Secrets never expire.",
   "gtVi": "Projected volume kiểu <code>serviceAccountToken</code> cấp JWT ràng buộc qua TokenRequest với đúng <code>expirationSeconds</code> và <code>audience</code> đã khai, gắn theo vòng đời Pod và được kubelet tự làm mới. Ngược lại, token tự gắn mặc định trên kubeadm bị cờ <code>--service-account-extend-token-expiration=true</code> kéo dài tới khoảng 1 năm, còn Secret tĩnh thì không bao giờ hết hạn."
  },
  {
   "ch": 5,
   "nguon": "cka-5-5-audit-ma-hoa",
   "en": "To rotate <code>aescbc</code> encryption for Secrets from <code>key1</code> to <code>key2</code>, an engineer replaces <code>key1</code> directly with <code>key2</code> in <code>EncryptionConfiguration</code> (leaving <code>aescbc</code> with only <code>key2</code>, followed by <code>identity: {}</code>) and restarts <code>kube-apiserver</code>. Creating new Secrets succeeds, but reading previously encrypted Secrets fails with HTTP 500 errors. Why did this happen and what is the right rotation sequence?",
   "vi": "Để xoay khoá mã hoá <code>aescbc</code> cho Secret từ <code>key1</code> sang <code>key2</code>, một kỹ sư thay thẳng <code>key1</code> bằng <code>key2</code> trong <code>EncryptionConfiguration</code> (chỉ còn <code>key2</code> dưới <code>aescbc</code>, rồi <code>identity: {}</code>) và khởi động lại <code>kube-apiserver</code>. Tạo Secret mới thành công, nhưng đọc các Secret mã hoá trước đó đều báo lỗi HTTP 500. Vì sao và quy trình xoay khoá đúng là gì?",
   "pa": [
    [
     "Old <code>key1</code> records need <code>key1</code> to decrypt; add <code>key2</code> second, promote <code>key2</code> first, rewrite all Secrets with <code>kubectl replace</code>, then drop <code>key1</code>.",
     "Secret cũ cần <code>key1</code> để giải mã; thêm <code>key2</code> sau, đưa <code>key2</code> lên đầu, ghi lại mọi Secret bằng <code>kubectl replace</code> rồi mới bỏ <code>key1</code>."
    ],
    [
     "<code>identity: {}</code> must be placed above <code>aescbc</code> during rotation so <code>kube-apiserver</code> falls back to reading <code>key1</code>-encrypted records as plaintext while writing new Secrets with <code>key2</code>.",
     "Cần đặt <code>identity: {}</code> lên trên <code>aescbc</code> trong lúc xoay khoá để <code>kube-apiserver</code> đọc dự phòng các bản ghi mã hoá bởi <code>key1</code> dạng chữ trần trong khi ghi Secret mới bằng <code>key2</code>."
    ],
    [
     "<code>kube-apiserver</code> re-encrypts old Secrets in the background; wait 10 minutes for etcd compaction to switch <code>key1</code> to <code>key2</code>.",
     "<code>kube-apiserver</code> tự mã hoá lại ở nền; chờ 10 phút cho etcd compaction đổi xong tiền tố <code>key1</code> sang <code>key2</code>."
    ],
    [
     "<code>aescbc</code> supports only one key per cluster; restore a plaintext etcd snapshot before enabling <code>key2</code>.",
     "<code>aescbc</code> chỉ nhận một khoá mỗi cụm; cần khôi phục snapshot etcd chưa mã hoá trước khi bật <code>key2</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first provider/key encrypts new writes, while all listed keys are tried for decryption based on the stored prefix (such as <code>k8s:enc:aescbc:v1:key1:</code>). Removing <code>key1</code> before rewriting every existing Secret with <code>kubectl get secrets -A -o json | kubectl replace -f -</code> makes old Secrets unreadable; placing <code>identity: {}</code> first would instead write all new Secrets unencrypted.",
   "gtVi": "Provider/khoá đứng đầu dùng để mã hoá khi ghi, còn mọi khoá có mặt trong tệp được dùng để giải mã theo tiền tố đã lưu (như <code>k8s:enc:aescbc:v1:key1:</code>). Xoá <code>key1</code> trước khi ghi lại toàn bộ Secret bằng <code>kubectl get secrets -A -o json | kubectl replace -f -</code> khiến Secret cũ không đọc được; còn đưa <code>identity: {}</code> lên đầu sẽ khiến Secret mới lưu dạng chữ trần."
  },
  {
   "ch": 6,
   "nguon": "cka-6-1-mo-hinh-mang",
   "en": "Your team is building a new Kubernetes v1.37 cluster on Ubuntu 24.04 (Linux kernel 6.8) expected to host thousands of Services. A teammate proposes setting <code>mode: \"ipvs\"</code> in <code>KubeProxyConfiguration</code> as the recommended long-term successor to <code>iptables</code>. What is the accurate guidance for Kubernetes v1.37?",
   "vi": "Đội của bạn đang dựng một cụm Kubernetes v1.37 mới trên Ubuntu 24.04 (nhân Linux 6.8) dự kiến chạy hàng nghìn Service. Một đồng đội đề nghị đặt <code>mode: \"ipvs\"</code> trong <code>KubeProxyConfiguration</code> vì cho rằng đó là chế độ kế nhiệm lâu dài của <code>iptables</code>. Nhận định nào chính xác cho Kubernetes v1.37?",
   "pa": [
    [
     "<code>ipvs</code> is deprecated since 1.35 (off in 1.40, removed in 1.43); stay on <code>iptables</code>, evaluate <code>nftables</code> (kernel &gt;= 5.13) or eBPF, and set <code>mode</code> explicitly.",
     "<code>ipvs</code> đã deprecated từ 1.35 (tắt ở 1.40, gỡ ở 1.43); dùng <code>iptables</code>, xét <code>nftables</code> (nhân &gt;= 5.13) hoặc eBPF, và ghi rõ <code>mode</code>."
    ],
    [
     "Choose <code>ipvs</code> because it became the mandatory default mode in Kubernetes 1.37, while <code>iptables</code> and <code>nftables</code> are scheduled for removal in the next minor release.",
     "Chọn <code>ipvs</code> vì nó đã trở thành chế độ mặc định bắt buộc ở Kubernetes 1.37, trong khi <code>iptables</code> và <code>nftables</code> đều có lịch bị gỡ ở bản minor kế tiếp."
    ],
    [
     "Leave <code>mode: \"\"</code> blank so <code>kube-proxy</code> automatically selects <code>ipvs</code> when the number of Services exceeds 1000 and falls back to <code>iptables</code> on smaller clusters.",
     "Để trống <code>mode: \"\"</code> để <code>kube-proxy</code> tự động chuyển sang <code>ipvs</code> khi số Service vượt quá 1000 và quay về <code>iptables</code> trên cụm nhỏ."
    ],
    [
     "Avoid <code>nftables</code> on Linux kernel 6.8 because <code>kube-proxy</code>'s <code>nftables</code> mode only runs on Windows nodes and requires disabling CNI plugins on Linux.",
     "Tránh <code>nftables</code> trên nhân Linux 6.8 vì chế độ <code>nftables</code> của <code>kube-proxy</code> chỉ chạy trên node Windows và buộc phải tắt plugin CNI trên Linux."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Per Kubernetes' Virtual IPs and Service Proxies documentation for v1.37, <code>ipvs</code> mode was deprecated in 1.35 (planned disabled by default in 1.40 and removed in 1.43), while <code>iptables</code> remains the default when <code>mode</code> is empty and <code>nftables</code> is the Linux successor (requiring kernel &gt;= 5.13). Setting <code>mode</code> explicitly also prevents future upgrades from switching backends unexpectedly.",
   "gtVi": "Theo tài liệu Virtual IPs and Service Proxies cho Kubernetes v1.37, chế độ <code>ipvs</code> đã bị deprecated từ 1.35 (dự kiến tắt mặc định ở 1.40 và gỡ ở 1.43), <code>iptables</code> vẫn là mặc định khi <code>mode</code> rỗng, còn <code>nftables</code> là lựa chọn kế nhiệm trên Linux (cần nhân &gt;= 5.13). Ghi tường minh <code>mode</code> cũng tránh việc nâng cấp đổi backend ngoài ý muốn."
  },
  {
   "ch": 6,
   "nguon": "cka-6-2-calico-cilium",
   "en": "A live production cluster runs Flannel (VXLAN on UDP 8472, Pod CIDR <code>10.244.0.0/16</code>) and must be migrated node by node to Cilium using Cilium's hybrid migration mode without splitting Pods into two isolated islands. Which TWO requirements must your migration plan follow? (Choose TWO)",
   "vi": "Một cụm production đang chạy Flannel (VXLAN cổng UDP 8472, dải Pod <code>10.244.0.0/16</code>) cần chuyển dần từng node sang Cilium bằng chế độ di cư lai để tránh tạo hai hòn đảo Pod mất liên lạc. Kế hoạch chuyển đổi phải tuân thủ HAI yêu cầu nào? (Chọn HAI)",
   "pa": [
    [
     "Assign Cilium a separate, non-overlapping Pod CIDR (with <code>cluster-pool</code> IPAM) and a different overlay port or protocol (such as VXLAN UDP 8473 or Geneve) from Flannel.",
     "Cấp cho Cilium một dải Pod mới không trùng lặp (dùng IPAM <code>cluster-pool</code>) và một cổng hoặc giao thức lớp phủ khác Flannel (như VXLAN UDP 8473 hoặc Geneve)."
    ],
    [
     "Disable Cilium policy enforcement (<code>policyEnforcementMode: never</code>) while nodes are cordoned, drained, migrated, and rebooted one by one.",
     "Tắt thực thi chính sách của Cilium (<code>policyEnforcementMode: never</code>) trong suốt quá trình cordon, drain, chuyển đổi và khởi động lại từng node một."
    ],
    [
     "Reuse Flannel's <code>10.244.0.0/16</code> Pod CIDR and UDP 8472 so Pods on migrated and unmigrated nodes share a single VXLAN overlay.",
     "Dùng lại đúng dải Pod <code>10.244.0.0/16</code> và cổng UDP 8472 của Flannel để Pod trên node đã chuyển và chưa chuyển dùng chung một lớp phủ VXLAN."
    ],
    [
     "Skip draining and restarting existing Pods because updating <code>/etc/cni/net.d/</code> rebinds running Pod sandboxes to Cilium automatically.",
     "Bỏ qua bước drain và tạo lại Pod cũ vì việc đổi tệp trong <code>/etc/cni/net.d/</code> sẽ tự chuyển các Pod sandbox đang chạy sang mạng Cilium."
    ],
    [
     "Delete the Flannel DaemonSet across all nodes before installing Cilium so no two CNI agents coexist during the transition.",
     "Xoá DaemonSet của Flannel trên toàn cụm trước khi cài Cilium để không có hai agent CNI nào tồn tại song song trong lúc chuyển đổi."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Cilium's live hybrid migration runs two overlays side by side so migrated and unmigrated Pods can still communicate: that requires a distinct Pod CIDR (with <code>cluster-pool</code> IPAM), a distinct tunnel port/protocol to avoid collisions, and <code>policyEnforcementMode: never</code> until migration completes so unmigrated Pod traffic is not dropped. Running Pod sandboxes keep their original CNI network until recreated, so nodes must be drained and rebooted rather than deleting Flannel upfront.",
   "gtVi": "Chế độ di cư lai của Cilium chạy hai lớp phủ song song để Pod cũ và mới vẫn thông nhau: bắt buộc phải có dải Pod riêng (IPAM <code>cluster-pool</code>), cổng/giao thức lớp phủ khác để không đụng nhau, và tắt thực thi chính sách (<code>policyEnforcementMode: never</code>) tới khi xong để gói từ Pod chưa chuyển không bị chặn nhầm. Pod đang chạy giữ nguyên mạng CNI cũ tới khi được tạo lại, nên phải drain từng node chứ không xoá Flannel trước."
  },
  {
   "ch": 6,
   "nguon": "cka-6-3-coredns",
   "en": "A node-level monitoring Pod runs with <code>hostNetwork: true</code>. Inside the Pod, querying <code>metrics-ingest.obs.svc.cluster.local</code> returns <code>NXDOMAIN</code>, and <code>cat /etc/resolv.conf</code> shows the host's upstream DNS server instead of <code>kube-dns</code> (<code>10.96.0.10</code>), while normal Pods resolve the name fine. Why did this happen and how do you fix it?",
   "vi": "Một Pod giám sát mức node chạy với <code>hostNetwork: true</code>. Bên trong Pod, lệnh hỏi tên <code>metrics-ingest.obs.svc.cluster.local</code> trả <code>NXDOMAIN</code> và <code>cat /etc/resolv.conf</code> hiện máy chủ DNS thượng nguồn của node thay vì <code>kube-dns</code> (<code>10.96.0.10</code>), còn các Pod thường vẫn phân giải bình thường. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "Pods with <code>hostNetwork: true</code> fall back to <code>dnsPolicy: Default</code> (inheriting the node's DNS); set <code>dnsPolicy: ClusterFirstWithHostNet</code> explicitly in the Pod spec.",
     "Pod bật <code>hostNetwork: true</code> tự rơi về <code>dnsPolicy: Default</code> (dùng DNS của node); hãy khai tường minh <code>dnsPolicy: ClusterFirstWithHostNet</code> trong spec của Pod."
    ],
    [
     "<code>kube-dns</code> blocks queries arriving from node IPs by default; add a stub domain block for <code>obs.svc.cluster.local</code> inside the CoreDNS <code>Corefile</code>.",
     "<code>kube-dns</code> mặc định chặn truy vấn gửi từ IP của node; hãy thêm một khối stub domain cho <code>obs.svc.cluster.local</code> vào <code>Corefile</code> của CoreDNS."
    ],
    [
     "<code>ndots:5</code> prevents four-dot cluster FQDNs from reaching CoreDNS; set <code>dnsPolicy: Default</code> and add <code>ndots: 1</code> under <code>dnsConfig</code>.",
     "<code>ndots:5</code> ngăn tên miền đầy đủ bốn dấu chấm tới được CoreDNS; hãy đặt <code>dnsPolicy: Default</code> và thêm <code>ndots: 1</code> trong <code>dnsConfig</code>."
    ],
    [
     "The Pod is missing a trailing dot in the hostname; change the query to <code>metrics-ingest.obs.svc.cluster.local.</code> without changing <code>dnsPolicy</code> so the host resolver routes it to CoreDNS.",
     "Pod gọi thiếu dấu chấm cuối trong tên miền; chỉ cần đổi sang <code>metrics-ingest.obs.svc.cluster.local.</code> mà không đổi <code>dnsPolicy</code> để DNS của node chuyển về CoreDNS."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For regular Pods, <code>dnsPolicy</code> defaults to <code>ClusterFirst</code>, pointing <code>/etc/resolv.conf</code> at CoreDNS. However, Pods with <code>hostNetwork: true</code> inherit the node's DNS (<code>Default</code>) unless you explicitly set <code>dnsPolicy: ClusterFirstWithHostNet</code>; adding a trailing dot or editing the Corefile cannot help when the Pod is not querying CoreDNS at all.",
   "gtVi": "Với Pod thường, <code>dnsPolicy</code> mặc định là <code>ClusterFirst</code> nên <code>/etc/resolv.conf</code> trỏ vào CoreDNS. Tuy nhiên Pod bật <code>hostNetwork: true</code> sẽ kế thừa DNS của node (<code>Default</code>) trừ khi bạn đặt tường minh <code>dnsPolicy: ClusterFirstWithHostNet</code>; thêm dấu chấm cuối hay sửa Corefile đều vô ích vì Pod thậm chí không hỏi CoreDNS."
  },
  {
   "ch": 6,
   "nguon": "cka-6-5-ingress-gateway-van-hanh",
   "en": "An application team creates an <code>HTTPRoute</code> named <code>metrics</code> in namespace <code>labflow</code> attached to <code>Gateway/edge/labflow-gw</code>, forwarding traffic to Service <code>prom-api</code> in namespace <code>data</code>. Both the Gateway and Service are healthy, yet <code>kubectl -n labflow describe httproute metrics</code> reports:<pre><code>Conditions:\n  Type: Accepted      Status: True   Reason: Accepted\n  Type: ResolvedRefs  Status: False  Reason: RefNotPermitted</code></pre>What is causing <code>RefNotPermitted</code> and how do you fix it?",
   "vi": "Một đội ứng dụng tạo <code>HTTPRoute</code> tên <code>metrics</code> trong namespace <code>labflow</code> gắn vào <code>Gateway/edge/labflow-gw</code>, chuyển lưu lượng tới Service <code>prom-api</code> ở namespace <code>data</code>. Cả Gateway lẫn Service đều khoẻ, nhưng <code>kubectl -n labflow describe httproute metrics</code> báo:<pre><code>Conditions:\n  Type: Accepted      Status: True   Reason: Accepted\n  Type: ResolvedRefs  Status: False  Reason: RefNotPermitted</code></pre>Nguyên nhân của <code>RefNotPermitted</code> là gì và sửa thế nào?",
   "pa": [
    [
     "Cross-namespace <code>backendRefs</code> are blocked by default; create a <code>ReferenceGrant</code> in target namespace <code>data</code> permitting <code>HTTPRoute</code>s from <code>labflow</code>.",
     "<code>backendRefs</code> khác namespace bị chặn mặc định; tạo một <code>ReferenceGrant</code> trong namespace đích <code>data</code> cho phép <code>HTTPRoute</code> từ <code>labflow</code>."
    ],
    [
     "The Gateway listener in <code>edge</code> rejected the route; update <code>allowedRoutes</code> on <code>labflow-gw</code> to allow <code>data</code>.",
     "Listener của Gateway ở <code>edge</code> từ chối route; sửa <code>allowedRoutes</code> trên <code>labflow-gw</code> để mở cho <code>data</code>."
    ],
    [
     "Cross-namespace routing requires a <code>ReferenceGrant</code> placed in the source namespace <code>labflow</code> listing <code>Gateway/edge/labflow-gw</code> as the permitted backend.",
     "Định tuyến khác namespace cần đặt một <code>ReferenceGrant</code> trong namespace nguồn <code>labflow</code> khai báo <code>Gateway/edge/labflow-gw</code> là backend được phép gọi."
    ],
    [
     "The <code>GatewayClass</code> lacks a controller in <code>data</code>; install a second Gateway API controller inside namespace <code>data</code>.",
     "<code>GatewayClass</code> thiếu controller trong <code>data</code>; cài thêm một Gateway API controller thứ hai vào namespace <code>data</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Accepted=True</code> confirms the Gateway listener already accepted the route from <code>labflow</code>, so <code>allowedRoutes</code> is not the issue. <code>ResolvedRefs=False</code> with <code>RefNotPermitted</code> means the cross-namespace backend reference to <code>data/prom-api</code> lacks explicit consent, which in Gateway API must be granted by a <code>ReferenceGrant</code> created inside the target namespace (<code>data</code>), never the source namespace.",
   "gtVi": "<code>Accepted=True</code> cho thấy listener của Gateway đã nhận route từ <code>labflow</code> nên lỗi không nằm ở <code>allowedRoutes</code>. <code>ResolvedRefs=False</code> kèm <code>RefNotPermitted</code> nghĩa là tham chiếu backend khác namespace sang <code>data/prom-api</code> chưa được phép, và trong Gateway API giấy phép <code>ReferenceGrant</code> bắt buộc phải đặt trong namespace đích (<code>data</code>), không phải namespace nguồn."
  },
  {
   "ch": 7,
   "nguon": "cka-7-1-scheduler-hoat-dong",
   "en": "To enable bin-packing, an engineer mounts <code>/etc/kubernetes/scheduler-config.yaml</code> (switching <code>NodeResourcesFit</code> to <code>MostAllocated</code>) into <code>/etc/kubernetes/manifests/kube-scheduler.yaml</code> and adds <code>--config=/etc/kubernetes/scheduler-config.yaml</code> while leaving the existing <code>--kubeconfig=/etc/kubernetes/scheduler.conf</code> flag in <code>command</code>. The config file omits <code>clientConnection</code>. Soon after, every new Pod stays <code>Pending</code> with <code>Events: &lt;none&gt;</code>. What is the root cause and fix?",
   "vi": "Để dồn tải theo kiểu bin-packing, một kỹ sư mount <code>/etc/kubernetes/scheduler-config.yaml</code> (đổi <code>NodeResourcesFit</code> sang <code>MostAllocated</code>) vào <code>/etc/kubernetes/manifests/kube-scheduler.yaml</code> và thêm cờ <code>--config=/etc/kubernetes/scheduler-config.yaml</code>, giữ nguyên cờ <code>--kubeconfig=/etc/kubernetes/scheduler.conf</code> trong <code>command</code>. Tệp cấu hình không khai <code>clientConnection</code>. Ngay sau đó, mọi Pod mới đều kẹt <code>Pending</code> với <code>Events: &lt;none&gt;</code>. Nguyên nhân và cách sửa đúng là gì?",
   "pa": [
    [
     "Passing <code>--config</code> ignores the CLI <code>--kubeconfig</code> flag, leaving the scheduler disconnected; set <code>clientConnection.kubeconfig</code> in the config file.",
     "Cờ <code>--config</code> làm bỏ qua cờ dòng lệnh <code>--kubeconfig</code> khiến scheduler mất kết nối; cần khai <code>clientConnection.kubeconfig</code> trong tệp cấu hình."
    ],
    [
     "<code>MostAllocated</code> requires both CPU requests and limits; add a <code>LimitRange</code> so the scheduler can compute bin-packing scores.",
     "<code>MostAllocated</code> đòi hỏi đủ cả CPU request và limit; cần tạo <code>LimitRange</code> để scheduler tính được điểm dồn tải."
    ],
    [
     "The scheduler cannot mount local files under <code>/etc/kubernetes/</code> due to permissions; move the configuration into a ConfigMap in <code>kube-system</code> and restart kubelet.",
     "Scheduler không đọc được tệp cục bộ trong <code>/etc/kubernetes/</code> do phân quyền; hãy chuyển cấu hình sang ConfigMap trong <code>kube-system</code> rồi khởi động lại kubelet."
    ],
    [
     "Changing the scoring strategy invalidates the existing <code>kube-scheduler</code> Lease in <code>kube-system</code>; delete that Lease object so the updated scheduler profile can start.",
     "Đổi chiến lược chấm điểm làm hỏng đối tượng Lease <code>kube-scheduler</code> cũ trong <code>kube-system</code>; cần xoá Lease đó để hồ sơ scheduler mới nhận quyền và chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>kube-scheduler</code> is started with <code>--config</code>, the deprecated CLI flag <code>--kubeconfig</code> is ignored, so omitting <code>clientConnection.kubeconfig</code> leaves the scheduler unable to talk to the API server and all new Pods stay Pending with empty Events. The <code>MostAllocated</code> distractor is wrong because Pods without requests still pass filtering and receive a non-zero default during scoring; empty Events point to a dead or disconnected scheduler, not scoring rules.",
   "gtVi": "Khi truyền <code>--config</code> cho <code>kube-scheduler</code>, cờ dòng lệnh cũ <code>--kubeconfig</code> bị bỏ qua, nên thiếu <code>clientConnection.kubeconfig</code> khiến scheduler không nối được apiserver và mọi Pod mới Pending với Events trống. Phương án về <code>MostAllocated</code> sai vì Pod không khai request vẫn qua lọc và được gán mức mặc định khác 0 khi chấm điểm; Events trống là dấu hiệu scheduler chết hoặc mất kết nối."
  },
  {
   "ch": 7,
   "nguon": "cka-7-3-affinity",
   "en": "A cluster spans three zones: <code>zone-a</code> (<code>w1</code>, <code>w2</code>) and <code>zone-b</code> (<code>w3</code>, <code>w4</code>) have ample free CPU, while <code>zone-c</code> contains only GPU node <code>g1</code> tainted <code>dedicated=gpu:NoSchedule</code>. A 6-replica web Deployment (no tolerations) uses:<pre><code>topologySpreadConstraints:\n  - maxSkew: 1\n    topologyKey: topology.kubernetes.io/zone\n    whenUnsatisfiable: DoNotSchedule\n    labelSelector:\n      matchLabels: { app: web }</code></pre>After 1 Pod starts in <code>zone-a</code> and 1 in <code>zone-b</code>, the other 4 stay <code>Pending</code> with <code>didn't match pod topology spread constraints</code>. Why, and what fixes it?",
   "vi": "Một cụm trải ba zone: <code>zone-a</code> (<code>w1</code>, <code>w2</code>) và <code>zone-b</code> (<code>w3</code>, <code>w4</code>) còn rất nhiều CPU trống, còn <code>zone-c</code> chỉ có node GPU <code>g1</code> mang taint <code>dedicated=gpu:NoSchedule</code>. Deployment <code>web</code> 6 bản sao (không toleration) khai:<pre><code>topologySpreadConstraints:\n  - maxSkew: 1\n    topologyKey: topology.kubernetes.io/zone\n    whenUnsatisfiable: DoNotSchedule\n    labelSelector:\n      matchLabels: { app: web }</code></pre>Sau khi 1 Pod chạy ở <code>zone-a</code> và 1 ở <code>zone-b</code>, 4 Pod còn lại kẹt <code>Pending</code> với lỗi <code>didn't match pod topology spread constraints</code>. Vì sao và sửa thế nào?",
   "pa": [
    [
     "Default <code>nodeTaintsPolicy: Ignore</code> still counts <code>zone-c</code> as a 0-pod domain, capping other zones at 1 Pod; set <code>nodeTaintsPolicy: Honor</code>.",
     "Mặc định <code>nodeTaintsPolicy: Ignore</code> vẫn tính <code>zone-c</code> là miền 0 Pod, giữ hai zone kia ở 1 Pod; đặt <code>nodeTaintsPolicy: Honor</code>."
    ],
    [
     "Setting <code>maxSkew: 1</code> on 6 replicas needs an even zone count; increase <code>minDomains</code> to <code>3</code> so tainted nodes are skipped.",
     "Đặt <code>maxSkew: 1</code> cho 6 bản sao đòi số zone chẵn; tăng <code>minDomains</code> lên <code>3</code> để scheduler bỏ qua node bị taint."
    ],
    [
     "<code>topologySpreadConstraints</code> treats workers without a matching <code>nodeAffinity</code> block as tainted; add a <code>nodeSelector</code> covering all zones to rebalance.",
     "<code>topologySpreadConstraints</code> coi worker thiếu khối <code>nodeAffinity</code> là node bị taint; thêm <code>nodeSelector</code> phủ đủ ba zone để cân bằng lại."
    ],
    [
     "The Deployment lacks <code>matchLabelKeys: [\"pod-template-hash\"]</code>, so the scheduler double-counts existing Pods in <code>zone-a</code> and <code>zone-b</code>.",
     "Deployment thiếu <code>matchLabelKeys: [\"pod-template-hash\"]</code> nên scheduler đếm gấp đôi các Pod đang chạy ở <code>zone-a</code> và <code>zone-b</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, <code>nodeTaintsPolicy</code> is <code>Ignore</code>, so tainted <code>g1</code> still makes <code>zone-c</code> an eligible domain with 0 matching Pods; adding a second Pod to <code>zone-a</code> or <code>zone-b</code> yields skew <code>2 - 0 = 2 &gt; maxSkew (1)</code>, blocking the remaining 4 Pods. Adding <code>matchLabelKeys: [\"pod-template-hash\"]</code> only prevents old and new ReplicaSets from mixing during a rolling update and does not exclude tainted domains.",
   "gtVi": "Mặc định <code>nodeTaintsPolicy</code> là <code>Ignore</code>, nên <code>g1</code> bị taint vẫn làm <code>zone-c</code> thành miền hợp lệ có 0 Pod; đặt Pod thứ hai vào <code>zone-a</code> hay <code>zone-b</code> tạo skew <code>2 - 0 = 2 &gt; maxSkew (1)</code> khiến 4 Pod còn lại kẹt. Thêm <code>matchLabelKeys: [\"pod-template-hash\"]</code> chỉ tách ReplicaSet cũ và mới lúc rolling update chứ không loại miền bị taint."
  },
  {
   "ch": 7,
   "nguon": "cka-7-4-priority",
   "en": "A cluster is already running <code>web-a</code> and <code>web-b</code> (created with no <code>priorityClassName</code>, so <code>priority: 0</code>) alongside <code>batch-1</code> and <code>batch-2</code> (using <code>PriorityClass</code> <code>team-batch</code>, <code>value: 1000</code>). Today an admin creates <code>team-default</code> with <code>value: 10000</code> and <code>globalDefault: true</code> to protect web workloads. When a new <code>web-c</code> pod (assigned <code>10000</code>) arrives on a full node, the scheduler preempts <code>web-a</code> instead of <code>batch-1</code>. Why, and how do you fix the remaining old web pods?",
   "vi": "Cụm đang chạy sẵn <code>web-a</code>, <code>web-b</code> (tạo lúc chưa có <code>priorityClassName</code> nên <code>priority: 0</code>) và <code>batch-1</code>, <code>batch-2</code> (dùng <code>PriorityClass</code> <code>team-batch</code>, <code>value: 1000</code>). Hôm nay quản trị viên tạo lớp <code>team-default</code> với <code>value: 10000</code> và <code>globalDefault: true</code> để bảo vệ web. Khi <code>web-c</code> mới (nhận <code>10000</code>) vào node đầy, scheduler bất ngờ đuổi <code>web-a</code> thay vì <code>batch-1</code>. Vì sao và xử lý các pod web cũ thế nào?",
   "pa": [
    [
     "<code>globalDefault</code> only applies at Pod creation and is not retroactive; <code>web-a</code> stayed at <code>0</code> (below <code>batch-1</code>'s <code>1000</code>), so rollout-restart the web Deployment.",
     "<code>globalDefault</code> chỉ áp lúc tạo Pod chứ không hồi tố; <code>web-a</code> vẫn giữ <code>0</code> (thấp hơn <code>1000</code> của <code>batch-1</code>), nên cần rollout restart Deployment web."
    ],
    [
     "Preemption always evicts Pods in the same Deployment first to preserve batch jobs; patch <code>web-b</code>'s <code>spec.priority</code> directly to <code>10000</code> with <code>kubectl patch pod</code>.",
     "Cơ chế chiếm chỗ luôn đuổi Pod cùng Deployment trước để giữ các batch job; cần sửa thẳng <code>spec.priority</code> của <code>web-b</code> thành <code>10000</code> bằng <code>kubectl patch pod</code>."
    ],
    [
     "The scheduler ignores <code>globalDefault</code> unless <code>kube-scheduler</code> is restarted after creating the class; restart the scheduler static Pod so existing Pods inherit <code>10000</code>.",
     "Scheduler bỏ qua <code>globalDefault</code> nếu chưa khởi động lại <code>kube-scheduler</code> sau khi tạo lớp; cần dựng lại static Pod scheduler để các Pod cũ tự nhận mức <code>10000</code>."
    ],
    [
     "<code>team-batch</code> has a lower numeric value, which means higher priority in Kubernetes; recreate <code>team-default</code> with a negative value so web Pods outrank batch Pods.",
     "<code>team-batch</code> có số nhỏ hơn nên mang độ ưu tiên cao hơn trong Kubernetes; cần tạo lại <code>team-default</code> với giá trị âm để các Pod web xếp trên các Pod batch."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The Priority admission plugin populates <code>spec.priority</code> only when a Pod is created, so adding a <code>globalDefault</code> class never changes running Pods; <code>web-a</code> remained at <code>0</code>, making it lower priority than <code>batch-1</code> (<code>1000</code>). Patching <code>spec.priority</code> on an existing Pod fails because that field is immutable, so you must recreate the Pods via <code>kubectl rollout restart</code>.",
   "gtVi": "Plugin admission Priority chỉ điền <code>spec.priority</code> lúc tạo Pod nên đặt <code>globalDefault</code> không hồi tố cho Pod đang chạy; <code>web-a</code> giữ nguyên mức <code>0</code>, thấp hơn <code>batch-1</code> (<code>1000</code>). Cách patch thẳng <code>spec.priority</code> trên Pod cũ cũng thất bại vì trường này bất biến, bắt buộc phải tạo lại Pod bằng <code>kubectl rollout restart</code>."
  },
  {
   "ch": 7,
   "nguon": "cka-7-5-static-daemonset",
   "en": "To avoid losing node metrics during an upgrade of a <code>node-exporter</code> DaemonSet whose Pods expose <code>hostPort: 9100</code>, an engineer sets:<pre><code>updateStrategy:\n  type: RollingUpdate\n  rollingUpdate:\n    maxUnavailable: 0\n    maxSurge: 1</code></pre>After updating the image, the first new DaemonSet Pod stays stuck and the rollout never progresses. Why did it stall, and what is the safer update configuration?",
   "vi": "Để không mất metric lúc nâng cấp DaemonSet <code>node-exporter</code> có container mở <code>hostPort: 9100</code>, một kỹ sư đặt:<pre><code>updateStrategy:\n  type: RollingUpdate\n  rollingUpdate:\n    maxUnavailable: 0\n    maxSurge: 1</code></pre>Sau khi đổi ảnh, Pod mới đầu tiên của DaemonSet bị kẹt và rollout đứng yên hoàn toàn. Vì sao bị kẹt và cấu hình nâng cấp nào an toàn hơn?",
   "pa": [
    [
     "<code>maxSurge: 1</code> runs two Pods on one node, colliding on <code>hostPort: 9100</code>; set <code>maxUnavailable: 1</code>, <code>maxSurge: 0</code> with <code>readinessProbe</code> and <code>minReadySeconds</code>.",
     "<code>maxSurge: 1</code> chạy hai Pod cùng node đụng <code>hostPort: 9100</code>; đặt <code>maxUnavailable: 1</code>, <code>maxSurge: 0</code> cùng <code>readinessProbe</code> và <code>minReadySeconds</code>."
    ],
    [
     "DaemonSets reject <code>maxUnavailable: 0</code> on clusters with over three workers; keep <code>maxSurge: 1</code> and add <code>hostNetwork: true</code>.",
     "DaemonSet cấm <code>maxUnavailable: 0</code> trên cụm trên ba worker; giữ <code>maxSurge: 1</code> và bật thêm <code>hostNetwork: true</code>."
    ],
    [
     "The DaemonSet controller writes <code>spec.nodeName</code> directly, bypassing port checks and deadlocking kubelet; switch to a Deployment with pod anti-affinity.",
     "DaemonSet controller ghi thẳng <code>spec.nodeName</code> nên bỏ qua kiểm tra cổng và làm treo kubelet; chuyển sang Deployment kèm pod anti-affinity."
    ],
    [
     "Changing <code>updateStrategy</code> takes effect only after deleting existing DaemonSet Pods manually; run <code>kubectl delete pod -l app=node-exporter</code> on all nodes.",
     "Đổi <code>updateStrategy</code> chỉ có tác dụng sau khi xoá tay toàn bộ Pod cũ; cần chạy <code>kubectl delete pod -l app=node-exporter</code> trên mọi node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>maxUnavailable: 0</code> and <code>maxSurge: 1</code>, the DaemonSet tries to run old and new Pods concurrently on the same node, which cannot succeed when both claim <code>hostPort: 9100</code>; Kubernetes also rejects a DaemonSet when both <code>maxUnavailable</code> and <code>maxSurge</code> are non-zero, so you must set <code>maxUnavailable: 1</code> and <code>maxSurge: 0</code> with a real <code>readinessProbe</code> and <code>minReadySeconds</code> (or <code>OnDelete</code> canary) to avoid port collisions while halting on a bad image. Adding <code>hostNetwork: true</code> does not allow two processes to bind TCP 9100 on the same host, and DaemonSet Pods are actually scheduled through <code>default-scheduler</code> via <code>nodeAffinity</code> <code>matchFields</code>.",
   "gtVi": "Với <code>maxUnavailable: 0</code> và <code>maxSurge: 1</code>, DaemonSet dựng tạm hai Pod cũ và mới cùng lúc trên một node, dẫn tới đụng cổng <code>hostPort: 9100</code>; API DaemonSet cũng từ chối nếu cả <code>maxUnavailable</code> lẫn <code>maxSurge</code> đều khác 0, nên phải đặt đồng thời <code>maxUnavailable: 1</code> và <code>maxSurge: 0</code> kèm <code>readinessProbe</code> và <code>minReadySeconds</code> (hoặc <code>OnDelete</code> canary) để vừa tránh đụng cổng vừa chặn ảnh lỗi lan rộng. Bật <code>hostNetwork: true</code> vẫn không cho hai tiến trình nghe chung cổng 9100 trên cùng máy, còn DaemonSet thực ra vẫn đi qua scheduler nhờ <code>nodeAffinity</code>."
  },
  {
   "ch": 8,
   "nguon": "cka-8-1-resource-quota",
   "en": "Namespace <code>team-batch</code> has a <code>ResourceQuota</code> with <code>hard: { count/pods: \"20\" }</code>. Only 2 Pods are currently <code>Running</code>, while 18 Pods left behind by past <code>CronJob</code> runs are in <code>Completed</code> status. When a developer scales a Deployment from 2 to 4 replicas, <code>kubectl describe rs</code> reports <code>exceeded quota: ... count/pods=20</code>. Why did this happen and what is the right fix?",
   "vi": "Namespace <code>team-batch</code> có <code>ResourceQuota</code> đặt <code>hard: { count/pods: \"20\" }</code>. Hiện chỉ có 2 Pod đang <code>Running</code>, còn 18 Pod từ các lượt <code>CronJob</code> cũ đang ở trạng thái <code>Completed</code>. Khi dev tăng Deployment từ 2 lên 4 bản sao, <code>kubectl describe rs</code> báo <code>exceeded quota: ... count/pods=20</code>. Vì sao xảy ra lỗi này và sửa thế nào?",
   "pa": [
    [
     "<code>count/pods</code> includes <code>Completed</code> and <code>Failed</code> Pods in etcd; switch the quota key to <code>pods</code> and clean up finished Job Pods.",
     "<code>count/pods</code> đếm cả Pod <code>Completed</code> và <code>Failed</code> trong etcd; đổi sang khoá <code>pods</code> và dọn các Pod Job đã chạy xong."
    ],
    [
     "Quota usage caches refresh hourly in <code>kube-controller-manager</code>; delete and recreate the <code>ResourceQuota</code> to reset usage to 2.",
     "Bộ đệm quota trong <code>kube-controller-manager</code> làm mới mỗi giờ; xoá rồi tạo lại <code>ResourceQuota</code> để bộ đếm về 2."
    ],
    [
     "<code>CronJob</code> Pods keep holding quota until the parent <code>CronJob</code> is deleted; recreate it with <code>concurrencyPolicy: Replace</code>.",
     "Pod <code>CronJob</code> giữ quota tới khi xoá <code>CronJob</code> cha; tạo lại với <code>concurrencyPolicy: Replace</code> để giải phóng."
    ],
    [
     "<code>count/pods</code> counts finished Pods only when no <code>LimitRange</code> exists; adding a <code>LimitRange</code> excludes <code>Succeeded</code> Pods.",
     "<code>count/pods</code> chỉ đếm Pod đã xong khi thiếu <code>LimitRange</code>; thêm <code>LimitRange</code> sẽ tự loại Pod <code>Succeeded</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Kubernetes quota evaluation, the shorthand key <code>pods</code> counts only non-terminal Pods (excluding <code>Succeeded</code> and <code>Failed</code>), whereas the generic object-count key <code>count/pods</code> counts every Pod object stored in etcd regardless of phase. Recreating the <code>ResourceQuota</code> does not reset usage to 2 because the quota controller immediately recalculates all 20 Pod objects still present in etcd.",
   "gtVi": "Trong cơ chế tính quota của Kubernetes, khoá <code>pods</code> chỉ đếm Pod chưa kết thúc (không tính <code>Succeeded</code> và <code>Failed</code>), còn khoá đếm đối tượng <code>count/pods</code> đếm mọi đối tượng Pod đang lưu trong etcd bất kể trạng thái. Xoá rồi tạo lại <code>ResourceQuota</code> không giúp bộ đếm về 2 vì controller lập tức đếm lại đủ 20 Pod vẫn còn nằm trong etcd."
  },
  {
   "ch": 8,
   "nguon": "cka-8-2-limit-range",
   "en": "Namespace <code>team-web</code> has a <code>LimitRange</code> of type <code>Container</code> with <code>default: { cpu: 250m, memory: 256Mi }</code> and <code>defaultRequest: { cpu: 100m, memory: 128Mi }</code>. A developer creates two single-container Pods: <code>pod-a</code> omits <code>resources</code> completely, while <code>pod-b</code> sets only <code>limits: { cpu: 200m, memory: 128Mi }</code> (no <code>requests</code>). After admission, what are their effective <code>requests</code> and <code>kubernetes.io/limit-ranger</code> annotations?",
   "vi": "Namespace <code>team-web</code> có <code>LimitRange</code> loại <code>Container</code> với <code>default: { cpu: 250m, memory: 256Mi }</code> và <code>defaultRequest: { cpu: 100m, memory: 128Mi }</code>. Dev tạo hai Pod một container: <code>pod-a</code> bỏ trống hẳn <code>resources</code>, còn <code>pod-b</code> chỉ khai <code>limits: { cpu: 200m, memory: 128Mi }</code> (không khai <code>requests</code>). Sau admission, <code>requests</code> thực tế và annotation <code>kubernetes.io/limit-ranger</code> của hai Pod ra sao?",
   "pa": [
    [
     "<code>pod-a</code> gets <code>100m/128Mi</code> requests with the <code>limit-ranger</code> annotation; <code>pod-b</code> gets <code>200m/128Mi</code> requests with no annotation.",
     "<code>pod-a</code> nhận request <code>100m/128Mi</code> kèm annotation <code>limit-ranger</code>; <code>pod-b</code> nhận request <code>200m/128Mi</code> và không có annotation đó."
    ],
    [
     "Both Pods receive <code>100m/128Mi</code> requests from <code>defaultRequest</code>, and both carry the <code>kubernetes.io/limit-ranger</code> annotation.",
     "Cả hai Pod nhận request <code>100m/128Mi</code> từ <code>defaultRequest</code> và đều mang annotation <code>kubernetes.io/limit-ranger</code>."
    ],
    [
     "<code>pod-a</code> is rejected with <code>403 Forbidden</code> for omitting <code>resources</code>; <code>pod-b</code> gets <code>100m/128Mi</code> with the annotation.",
     "<code>pod-a</code> bị từ chối <code>403 Forbidden</code> vì thiếu <code>resources</code>; <code>pod-b</code> nhận <code>100m/128Mi</code> kèm annotation."
    ],
    [
     "<code>pod-a</code> gets <code>250m/256Mi</code> requests; <code>pod-b</code> fails with <code>Pod is invalid</code> since <code>200m</code> is below <code>default.cpu</code>.",
     "<code>pod-a</code> nhận request <code>250m/256Mi</code>; <code>pod-b</code> lỗi <code>Pod is invalid</code> vì <code>200m</code> thấp hơn <code>default.cpu</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "API server defaulting runs before the <code>LimitRanger</code> plugin: when a container specifies only <code>limits</code>, the API server copies <code>limits</code> into <code>requests</code> (<code>200m/128Mi</code>), so <code>LimitRanger</code> has nothing to inject and writes no <code>kubernetes.io/limit-ranger</code> annotation on <code>pod-b</code>. The second option is tempting but misses that step-0 defaulting takes precedence over <code>defaultRequest</code>.",
   "gtVi": "Bước mặc định hoá của apiserver chạy trước plugin <code>LimitRanger</code>: container chỉ khai <code>limits</code> sẽ được apiserver tự gán <code>requests = limits</code> (<code>200m/128Mi</code>), nên <code>LimitRanger</code> không cần điền gì và không ghi annotation <code>kubernetes.io/limit-ranger</code> lên <code>pod-b</code>. Phương án hai dễ gây nhầm vì bỏ quên bước mặc định hoá chạy trước <code>defaultRequest</code>."
  },
  {
   "ch": 8,
   "nguon": "cka-8-3-da-nguoi-thue",
   "en": "Namespace <code>team-web</code> was onboarded on a Calico cluster with label <code>pod-security.kubernetes.io/enforce: baseline</code>, a <code>default-deny-all</code> NetworkPolicy, and a <code>RoleBinding</code> granting built-in <code>ClusterRole edit</code> to group <code>team-web-devs</code>. A developer in that group applies two manifests in <code>team-web</code>: (1) a <code>NetworkPolicy</code> with <code>podSelector: {}</code> and <code>ingress: [{}]</code>; (2) a <code>Deployment</code> whose pod template mounts a <code>hostPath</code> volume. What happens to each?",
   "vi": "Namespace <code>team-web</code> trên cụm Calico được khởi tạo gồm nhãn <code>pod-security.kubernetes.io/enforce: baseline</code>, NetworkPolicy <code>default-deny-all</code> và <code>RoleBinding</code> gắn <code>ClusterRole edit</code> cho nhóm <code>team-web-devs</code>. Một dev trong nhóm áp hai tệp vào <code>team-web</code>: (1) <code>NetworkPolicy</code> đặt <code>podSelector: {}</code> và <code>ingress: [{}]</code>; (2) <code>Deployment</code> có template gắn volume <code>hostPath</code>. Chuyện gì xảy ra với từng tệp?",
   "pa": [
    [
     "The open <code>NetworkPolicy</code> takes effect immediately for <code>team-web</code>; the <code>Deployment</code> is created, but its ReplicaSet is blocked from creating Pods.",
     "<code>NetworkPolicy</code> mở hết có hiệu lực ngay cho <code>team-web</code>; <code>Deployment</code> vẫn được tạo, nhưng ReplicaSet bị chặn khi tạo Pod con."
    ],
    [
     "Both manifests are rejected at <code>kubectl apply</code> with <code>403 Forbidden</code> because <code>edit</code> cannot create NetworkPolicies and <code>baseline</code> blocks Deployments.",
     "Cả hai bị từ chối ngay lúc <code>kubectl apply</code> với <code>403 Forbidden</code> vì vai <code>edit</code> không tạo được NetworkPolicy và <code>baseline</code> chặn Deployment."
    ],
    [
     "The open <code>NetworkPolicy</code> is stored but ignored because <code>default-deny-all</code> always takes precedence; the <code>Deployment</code> is rejected before etcd writes it.",
     "<code>NetworkPolicy</code> mới được lưu nhưng vô hiệu vì <code>default-deny-all</code> luôn thắng thế; đối tượng <code>Deployment</code> bị chặn trước khi ghi vào etcd."
    ],
    [
     "Both succeed and the <code>hostPath</code> Pods start running because <code>hostPath</code> is only banned under <code>restricted</code>, not <code>baseline</code>.",
     "Cả hai đều qua và Pod <code>hostPath</code> chạy bình thường vì <code>hostPath</code> chỉ bị cấm ở mức <code>restricted</code> chứ không cấm ở <code>baseline</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The built-in <code>edit</code> ClusterRole includes write permissions on <code>networkpolicies</code>, and NetworkPolicies are strictly additive, so an allow-all ingress policy opens every Pod in <code>team-web</code> despite <code>default-deny-all</code>. Meanwhile, Pod Security <code>enforce: baseline</code> bans <code>hostPath</code> on Pods (not on the <code>Deployment</code> controller object itself), so <code>kubectl apply</code> creates the Deployment and the denial appears in ReplicaSet events.",
   "gtVi": "<code>ClusterRole edit</code> có sẵn quyền tạo/sửa <code>networkpolicies</code> và NetworkPolicy mang tính cộng dồn, nên policy mở hết lập tức cho mọi nguồn đi vào <code>team-web</code> bất chấp <code>default-deny-all</code>. Còn <code>enforce: baseline</code> của Pod Security cấm <code>hostPath</code> ở cấp Pod chứ không chặn đối tượng <code>Deployment</code>, nên lệnh apply vẫn xanh rồi ReplicaSet mới bị từ chối khi tạo Pod con."
  },
  {
   "ch": 8,
   "nguon": "cka-8-4-co-gian-cum",
   "en": "On a cloud cluster running Cluster Autoscaler with default settings (<code>--scale-down-utilization-threshold=0.5</code>, <code>--scale-down-unneeded-time=10m</code>), four worker nodes have stayed at <code>0.20</code> request utilization for 30 minutes and sibling nodes have plenty of spare capacity. Which TWO conditions on a worker node prevent Cluster Autoscaler from scaling that node down? (Choose TWO)",
   "vi": "Trên cụm đám mây chạy Cluster Autoscaler với cấu hình mặc định (<code>--scale-down-utilization-threshold=0.5</code>, <code>--scale-down-unneeded-time=10m</code>), bốn worker đều có tỉ lệ request chỉ <code>0.20</code> suốt 30 phút và các node khác còn nhiều chỗ trống. HAI điều kiện nào trên một worker khiến Cluster Autoscaler KHÔNG gỡ node đó xuống? (Chọn HAI)",
   "pa": [
    [
     "A standalone Pod created directly with <code>kubectl run</code> (not owned by any controller) is running on the node.",
     "Một Pod chạy trần tạo trực tiếp bằng <code>kubectl run</code> (không thuộc controller nào) đang chạy trên node."
    ],
    [
     "A Pod on the node carries the annotation <code>cluster-autoscaler.kubernetes.io/safe-to-evict: \"false\"</code>.",
     "Một Pod trên node mang annotation <code>cluster-autoscaler.kubernetes.io/safe-to-evict: \"false\"</code>."
    ],
    [
     "A logging <code>DaemonSet</code> Pod is running on the node alongside the application workload.",
     "Một Pod thu thập log của <code>DaemonSet</code> đang chạy trên node cùng với workload ứng dụng."
    ],
    [
     "<code>kubectl top node</code> reports 60% actual CPU usage even though total Pod CPU requests are only 20% of allocatable.",
     "<code>kubectl top node</code> báo mức dùng CPU thực tế là 60% dù tổng CPU request của các Pod chỉ bằng 20% allocatable."
    ],
    [
     "A 3-replica Deployment has one Pod on the node protected by a <code>PodDisruptionBudget</code> with <code>minAvailable: 1</code>.",
     "Một Deployment 3 bản sao có một Pod nằm trên node và được gắn <code>PodDisruptionBudget</code> đặt <code>minAvailable: 1</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Cluster Autoscaler refuses to remove a node if it hosts a standalone Pod with no controller (deleting it permanently loses the workload) or a Pod annotated <code>cluster-autoscaler.kubernetes.io/safe-to-evict: \"false\"</code>. By contrast, DaemonSet Pods do not block scale-down, a PDB with <code>minAvailable: 1</code> on 3 healthy replicas permits eviction, and CA computes utilization from requests/allocatable rather than <code>kubectl top</code> actual usage.",
   "gtVi": "Cluster Autoscaler giữ lại node nếu trên đó có Pod trần không thuộc controller (đuổi đi là mất hẳn) hoặc Pod gắn annotation <code>cluster-autoscaler.kubernetes.io/safe-to-evict: \"false\"</code>. Ngược lại, Pod của DaemonSet không chặn gỡ node, PDB <code>minAvailable: 1</code> trên 3 bản sao khoẻ vẫn cho phép đuổi, và CA tính mức dùng theo tổng request/allocatable chứ không nhìn số liệu thực tế của <code>kubectl top</code>."
  },
  {
   "ch": 9,
   "nguon": "cka-9-1-storageclass-csi",
   "en": "On a 3-node multi-zone cluster, <code>w1</code> (<code>zone-a</code>) has <code>500m</code> free CPU while <code>w2</code> and <code>w3</code> (<code>zone-b</code>) each have <code>2500m</code> free CPU. A developer creates a PVC using <code>StorageClass</code> <code>zonal-ssd</code> (<code>provisioner: ebs.csi.aws.com</code>, <code>volumeBindingMode: Immediate</code>) and a Pod requesting <code>1500m</code> CPU. The PVC is <code>Bound</code>, yet the Pod stays <code>Pending</code> with:<pre><code>0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.</code></pre>Why did this occur, and how do you fix the <code>StorageClass</code>?",
   "vi": "Trên cụm 3 node hai zone, <code>w1</code> (<code>zone-a</code>) còn trống <code>500m</code> CPU còn <code>w2</code>, <code>w3</code> (<code>zone-b</code>) mỗi máy trống <code>2500m</code> CPU. Dev tạo một PVC dùng <code>StorageClass</code> <code>zonal-ssd</code> (<code>provisioner: ebs.csi.aws.com</code>, <code>volumeBindingMode: Immediate</code>) và một Pod xin <code>1500m</code> CPU. PVC đã <code>Bound</code>, nhưng Pod kẹt <code>Pending</code> với:<pre><code>0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.</code></pre>Vì sao xảy ra lỗi này và sửa <code>StorageClass</code> thế nào?",
   "pa": [
    [
     "<code>Immediate</code> provisioned the disk in <code>zone-a</code>; since <code>volumeBindingMode</code> is immutable, recreate the StorageClass with <code>WaitForFirstConsumer</code> and recreate the PVC.",
     "<code>Immediate</code> cấp đĩa sẵn ở <code>zone-a</code>; vì <code>volumeBindingMode</code> bất biến, phải tạo lại StorageClass với <code>WaitForFirstConsumer</code> rồi tạo lại PVC."
    ],
    [
     "Run <code>kubectl edit storageclass zonal-ssd</code> to switch to <code>WaitForFirstConsumer</code>, and the CSI driver automatically migrates the Bound disk from <code>zone-a</code> to <code>zone-b</code>.",
     "Chạy <code>kubectl edit storageclass zonal-ssd</code> đổi sang <code>WaitForFirstConsumer</code>, driver CSI sẽ tự chuyển ổ đang Bound từ <code>zone-a</code> sang <code>zone-b</code>."
    ],
    [
     "Remove the <code>topology.kubernetes.io/zone</code> label from <code>w2</code> and <code>w3</code> so the Pod can attach the <code>zone-a</code> EBS disk from <code>zone-b</code>.",
     "Gỡ nhãn <code>topology.kubernetes.io/zone</code> trên <code>w2</code>, <code>w3</code> để Pod gắn đĩa EBS ở <code>zone-a</code> từ máy bên <code>zone-b</code>."
    ],
    [
     "Patch the existing PV's <code>spec.nodeAffinity</code> to add <code>zone-b</code>; because <code>ebs.csi.aws.com</code> volumes replicate across zones, the Pod schedules onto <code>w2</code> right away.",
     "Patch <code>spec.nodeAffinity</code> của PV đang có để thêm <code>zone-b</code>; vì ổ <code>ebs.csi.aws.com</code> đồng bộ xuyên zone nên Pod sẽ lập tức xếp lên <code>w2</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>volumeBindingMode: Immediate</code>, the CSI provisioner created the zonal volume in <code>zone-a</code> without knowing the Pod's CPU request, locking the Pod out of <code>zone-b</code> while <code>w1</code> lacked CPU. <code>kubectl edit</code> fails because <code>volumeBindingMode</code> (along with <code>provisioner</code>, <code>parameters</code>, and <code>reclaimPolicy</code>) is immutable on a StorageClass, so you must recreate the class (or add a new one) with <code>WaitForFirstConsumer</code> and create a new PVC.",
   "gtVi": "Với <code>volumeBindingMode: Immediate</code>, provisioner cấp sẵn đĩa ở <code>zone-a</code> mà chưa biết Pod cần <code>1500m</code> CPU, làm Pod không sang được <code>zone-b</code> còn <code>w1</code> lại thiếu CPU. Lệnh <code>kubectl edit</code> sẽ bị từ chối vì <code>volumeBindingMode</code> (cùng <code>provisioner</code>, <code>parameters</code>, <code>reclaimPolicy</code>) là bất biến trên StorageClass, nên phải xoá tạo lại lớp (hoặc tạo lớp mới) với <code>WaitForFirstConsumer</code> rồi tạo lại PVC."
  },
  {
   "ch": 9,
   "nguon": "cka-9-2-pv-thu-cong",
   "en": "An admin creates a static NFS <code>PersistentVolume</code> (<code>50Gi</code>, <code>ReadWriteMany</code>, server <code>192.0.2.10</code>, path <code>/exports/uploads</code>) and a matching PVC (<code>storageClassName: \"\"</code>, <code>30Gi</code>, <code>ReadWriteMany</code>). <code>kubectl get pvc</code> reports <code>Bound</code>, yet a Pod scheduled on worker <code>w2</code> stays stuck in <code>ContainerCreating</code> while a Pod on <code>w1</code> mounted the same PVC without issue. Why can the PVC be <code>Bound</code> while the Pod fails, and what should you check next?",
   "vi": "Quản trị viên tạo tĩnh một <code>PersistentVolume</code> NFS (<code>50Gi</code>, <code>ReadWriteMany</code>, máy chủ <code>192.0.2.10</code>, thư mục <code>/exports/uploads</code>) và một PVC khớp (<code>storageClassName: \"\"</code>, <code>30Gi</code>, <code>ReadWriteMany</code>). <code>kubectl get pvc</code> báo <code>Bound</code>, nhưng Pod xếp lên worker <code>w2</code> kẹt mãi ở <code>ContainerCreating</code> dù một Pod khác trên <code>w1</code> mount cùng PVC đó bình thường. Vì sao PVC đã <code>Bound</code> mà Pod vẫn kẹt, và nên kiểm gì tiếp theo?",
   "pa": [
    [
     "Binding checks metadata only; inspect <code>kubectl describe pod</code> for mount errors, then verify NFS client packages on <code>w2</code> and <code>/etc/exports</code> for <code>w2</code>.",
     "Ghép PV–PVC chỉ so siêu dữ liệu; chạy <code>kubectl describe pod</code> xem lỗi mount, rồi kiểm gói NFS client trên <code>w2</code> và <code>/etc/exports</code> cho <code>w2</code>."
    ],
    [
     "Despite <code>ReadWriteMany</code>, an NFS volume can mount on only one worker node at a time; cordon <code>w2</code> and delete the Pod so it reschedules onto <code>w1</code>.",
     "Dù khai <code>ReadWriteMany</code>, volume NFS chỉ cho một worker mount tại một thời điểm; cordon <code>w2</code> và xoá Pod để bộ lập lịch chuyển sang <code>w1</code>."
    ],
    [
     "Setting <code>storageClassName: \"\"</code> disables kubelet's NFS plugin on newer workers; use <code>kubectl edit pvc</code> to set <code>storageClassName: manual</code> so <code>w2</code> mounts it.",
     "Đặt <code>storageClassName: \"\"</code> tắt plugin NFS trên worker thêm sau; chạy <code>kubectl edit pvc</code> đổi sang <code>storageClassName: manual</code> để <code>w2</code> mount được."
    ],
    [
     "The <code>30Gi</code> PVC mismatches the <code>50Gi</code> PV, failing kubelet's quota check on <code>w2</code>; patch the PVC request up to <code>50Gi</code>.",
     "PVC <code>30Gi</code> lệch với PV <code>50Gi</code> làm kubelet trên <code>w2</code> lỗi khớp dung lượng; patch PVC lên đúng <code>50Gi</code> cho khớp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The PV controller binds PV and PVC purely on spec fields (class, mode, accessModes, capacity) and never tests mountability; actual mounting happens later on the target node, where missing <code>nfs-common</code>/<code>nfs-utils</code> on <code>w2</code> or an <code>/etc/exports</code> rule that only lists <code>w1</code> causes <code>MountVolume.SetUp failed</code>. The 30Gi-vs-50Gi distractor is false because any PV with capacity greater than or equal to the PVC request is valid, and NFS natively supports multi-node <code>ReadWriteMany</code>.",
   "gtVi": "Bộ điều khiển PV chỉ ghép PV với PVC theo các trường đặc tả (class, mode, accessModes, dung lượng) chứ không thử mount; việc mount thật chỉ xảy ra trên node chạy Pod, nên thiếu <code>nfs-common</code>/<code>nfs-utils</code> trên <code>w2</code> hoặc <code>/etc/exports</code> chỉ mở cho <code>w1</code> sẽ gây <code>MountVolume.SetUp failed</code>. Phương án lệch 30Gi/50Gi sai vì PV lớn hơn hoặc bằng mức PVC xin là hoàn toàn hợp lệ, còn NFS hỗ trợ <code>ReadWriteMany</code> nhiều node."
  },
  {
   "ch": 9,
   "nguon": "cka-9-3-mo-rong-snapshot",
   "en": "A PostgreSQL StatefulSet stores <code>PGDATA</code> on <code>pvc-pgdata</code> (<code>500Gi</code>, <code>ext4</code>) and <code>pg_wal</code> on a separate <code>pvc-pgwal</code> (<code>100Gi</code>, <code>ext4</code>). While live writes continue, an engineer creates two separate <code>VolumeSnapshot</code>s (<code>snap-data</code> and <code>snap-wal</code>, both <code>readyToUse: true</code>), and also plans to shrink <code>pvc-pgdata</code> to <code>200Gi</code> afterward by restoring <code>snap-data</code> into a new <code>200Gi</code> PVC. What is wrong with this plan?",
   "vi": "Một StatefulSet PostgreSQL lưu <code>PGDATA</code> trên <code>pvc-pgdata</code> (<code>500Gi</code>, <code>ext4</code>) và <code>pg_wal</code> trên <code>pvc-pgwal</code> riêng (<code>100Gi</code>, <code>ext4</code>). Trong lúc ghi trực tiếp, một kỹ sư tạo hai <code>VolumeSnapshot</code> riêng (<code>snap-data</code> và <code>snap-wal</code>, đều báo <code>readyToUse: true</code>), đồng thời dự định thu nhỏ <code>pvc-pgdata</code> xuống <code>200Gi</code> bằng cách khôi phục <code>snap-data</code> vào một PVC mới cỡ <code>200Gi</code>. Kế hoạch này sai ở đâu?",
   "pa": [
    [
     "Two live snapshots of <code>PGDATA</code> and <code>pg_wal</code> are not crash-consistent, and restoring below <code>status.restoreSize</code> (<code>500Gi</code>) is rejected; use <code>pg_dump</code>/<code>pg_restore</code>.",
     "Hai snapshot chụp rời <code>PGDATA</code> và <code>pg_wal</code> không nhất quán, và khôi phục dưới <code>status.restoreSize</code> (<code>500Gi</code>) bị từ chối; phải dùng <code>pg_dump</code>/<code>pg_restore</code>."
    ],
    [
     "Restoring into <code>200Gi</code> works if used bytes fit, but <code>ext4</code> cannot be snapshotted while mounted; scale the StatefulSet to 0 first.",
     "Khôi phục vào <code>200Gi</code> chạy được nếu dữ liệu thật nhỏ hơn, nhưng <code>ext4</code> không chụp được lúc đang mount; chỉ cần scale về 0 trước."
    ],
    [
     "Both snapshots are crash-consistent once <code>readyToUse: true</code>, and shrinking works after enabling <code>allowVolumeExpansion: true</code> on the StorageClass.",
     "Cả hai snapshot tự nhất quán khi đã <code>readyToUse: true</code>, còn thu nhỏ xuống <code>200Gi</code> chạy được sau khi bật <code>allowVolumeExpansion: true</code>."
    ],
    [
     "Restore fails only because a <code>VolumeSnapshot</code> cannot restore in the same namespace; create the <code>200Gi</code> PVC in another namespace.",
     "Khôi phục chỉ lỗi vì không được phục hồi <code>VolumeSnapshot</code> cùng namespace; tạo PVC <code>200Gi</code> ở namespace khác sẽ qua bước kiểm dung lượng."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Block-level volume snapshots are crash-consistent for PostgreSQL only when <code>PGDATA</code> and <code>pg_wal</code> are captured at the exact same point in time (same volume, quiesced writes, or group snapshots)—two separate live snapshots can leave WAL and data files mismatched. In addition, Kubernetes never allows shrinking a PVC, and restoring via <code>dataSource</code> requires requested storage at least equal to <code>status.restoreSize</code> (<code>500Gi</code>), regardless of actual bytes used.",
   "gtVi": "Snapshot mức khối chỉ đảm bảo crash-consistent cho PostgreSQL khi <code>PGDATA</code> và <code>pg_wal</code> được chụp cùng một thời điểm (chung một ổ, tạm dừng ghi hoặc group snapshot); chụp hai snapshot riêng lúc đang ghi dễ làm lệch dữ liệu và WAL. Ngoài ra Kubernetes không cho thu nhỏ PVC, kể cả khi khôi phục từ snapshot: dung lượng PVC mới phải lớn hơn hoặc bằng <code>status.restoreSize</code> (<code>500Gi</code>), bất kể dữ liệu thật ít hơn."
  },
  {
   "ch": 10,
   "nguon": "cka-10-2-node-notready",
   "en": "To trigger disk eviction earlier on worker <code>w2</code>, an admin appends only these lines to <code>/var/lib/kubelet/config.yaml</code> (without setting <code>mergeDefaultEvictionSettings</code>) and restarts kubelet:<pre><code>evictionHard:\n  nodefs.available: \"15%\"</code></pre>Weeks later, free memory on <code>w2</code> drops to <code>30Mi</code>, yet kubelet never reports <code>MemoryPressure</code> or evicts Burstable Pods. Why, and how should this be fixed?",
   "vi": "Để đuổi Pod sớm hơn khi đĩa sắp đầy trên worker <code>w2</code>, quản trị viên thêm đúng hai dòng sau vào <code>/var/lib/kubelet/config.yaml</code> (không đặt <code>mergeDefaultEvictionSettings</code>) rồi khởi động lại kubelet:<pre><code>evictionHard:\n  nodefs.available: \"15%\"</code></pre>Vài tuần sau, bộ nhớ trống của <code>w2</code> tụt xuống <code>30Mi</code> mà kubelet không hề báo <code>MemoryPressure</code> hay đuổi các Pod Burstable. Vì sao và sửa thế nào?",
   "pa": [
    [
     "Setting any key in <code>evictionHard</code> zeros omitted defaults; list all five Linux defaults or enable <code>mergeDefaultEvictionSettings: true</code>.",
     "Khai một khoá trong <code>evictionHard</code> sẽ đưa mọi ngưỡng bỏ trống về 0; cần ghi đủ năm ngưỡng mặc định hoặc bật <code>mergeDefaultEvictionSettings: true</code>."
    ],
    [
     "<code>evictionHard</code> covers only disk and inode signals on Linux; memory eviction must be set under <code>evictionSoft</code> with <code>evictionSoftGracePeriod</code>.",
     "<code>evictionHard</code> trên Linux chỉ áp cho đĩa và inode; đuổi theo bộ nhớ phải khai riêng dưới <code>evictionSoft</code> kèm <code>evictionSoftGracePeriod</code>."
    ],
    [
     "Kubelet skips memory eviction for Burstable Pods with a <code>PodDisruptionBudget</code>; remove the PDB or set <code>evictionPressureTransitionPeriod: 0s</code>.",
     "Kubelet bỏ qua đuổi bộ nhớ nếu Pod Burstable có <code>PodDisruptionBudget</code>; gỡ PDB hoặc đặt <code>evictionPressureTransitionPeriod: 0s</code>."
    ],
    [
     "Local edits to <code>/var/lib/kubelet/config.yaml</code> are ignored until you run <code>kubeadm upgrade node phase kubelet-config</code> on <code>w2</code>.",
     "Sửa trực tiếp <code>/var/lib/kubelet/config.yaml</code> bị bỏ qua cho tới khi chạy <code>kubeadm upgrade node phase kubelet-config</code> trên <code>w2</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Per the Kubernetes node-pressure eviction specification, specifying even a single key under <code>evictionHard</code> sets every omitted default threshold (<code>memory.available</code>, <code>imagefs.available</code>, <code>nodefs.inodesFree</code>, <code>imagefs.inodesFree</code>) to <code>0</code> unless <code>mergeDefaultEvictionSettings: true</code> is enabled or all five thresholds are explicitly listed. Kubelet node-pressure eviction does not respect <code>PodDisruptionBudget</code>, and <code>kubeadm upgrade node phase kubelet-config</code> would overwrite local edits with the cluster ConfigMap rather than fixing missing defaults.",
   "gtVi": "Theo đặc tả node-pressure eviction của Kubernetes, chỉ cần khai một khoá trong <code>evictionHard</code> thì toàn bộ các ngưỡng mặc định bỏ trống (<code>memory.available</code>, <code>imagefs.available</code>, <code>nodefs.inodesFree</code>, <code>imagefs.inodesFree</code>) bị đưa về <code>0</code>, trừ khi bật <code>mergeDefaultEvictionSettings: true</code> hoặc ghi đủ cả năm ngưỡng. Kubelet eviction không tôn trọng <code>PodDisruptionBudget</code>, còn <code>kubeadm upgrade node phase kubelet-config</code> sẽ ghi đè cấu hình cục bộ theo ConfigMap cụm."
  },
  {
   "ch": 10,
   "nguon": "cka-10-3-control-plane-hong",
   "en": "After a manual edit to <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on <code>cp1</code>, <code>kubectl</code> fails with <code>connection refused</code>. <code>sudo crictl ps -a --name kube-apiserver</code> shows <code>Exited</code> with <code>ATTEMPT</code> climbing, and <code>sudo crictl logs</code> prints <code>open /etc/kubernetes/pki/ca.crt: no such file or directory</code>—yet <code>ls -l /etc/kubernetes/pki/ca.crt</code> on <code>cp1</code> confirms the file exists. Checking the manifest reveals:<pre><code>hostPath:\n  path: /etc/kubernetes/pkii\n  type: DirectoryOrCreate</code></pre>Why did kubelet start the container without a mount error, and what is the right fix?",
   "vi": "Sau khi sửa tay <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên <code>cp1</code>, <code>kubectl</code> báo <code>connection refused</code>. Chạy <code>sudo crictl ps -a --name kube-apiserver</code> thấy <code>Exited</code> với <code>ATTEMPT</code> tăng dần, còn <code>sudo crictl logs</code> báo <code>open /etc/kubernetes/pki/ca.crt: no such file or directory</code>—nhưng <code>ls -l /etc/kubernetes/pki/ca.crt</code> trên <code>cp1</code> thấy tệp vẫn có thật. Soi manifest thấy:<pre><code>hostPath:\n  path: /etc/kubernetes/pkii\n  type: DirectoryOrCreate</code></pre>Vì sao kubelet dựng được container mà không báo lỗi mount, và sửa thế nào?",
   "pa": [
    [
     "<code>DirectoryOrCreate</code> silently created an empty <code>/etc/kubernetes/pkii</code>; restore <code>path: /etc/kubernetes/pki</code>, wait for kubelet to recreate it, and check <code>/readyz</code>.",
     "<code>DirectoryOrCreate</code> tự tạo thư mục rỗng <code>/etc/kubernetes/pkii</code>; sửa <code>path</code> về <code>/etc/kubernetes/pki</code>, chờ kubelet dựng lại rồi kiểm <code>/readyz</code>."
    ],
    [
     "Copy <code>/etc/kubernetes/pki/*</code> into <code>/etc/kubernetes/pkii/</code> and restart <code>containerd</code> so apiserver finds the certs without re-editing the manifest.",
     "Chép <code>/etc/kubernetes/pki/*</code> sang <code>/etc/kubernetes/pkii/</code> rồi khởi động lại <code>containerd</code> để apiserver thấy chứng chỉ."
    ],
    [
     "Kubelet cached the broken mount; back up the file as <code>/etc/kubernetes/manifests/kube-apiserver.yaml.bak</code> and delete mirror Pod <code>kube-apiserver-cp1</code>.",
     "Kubelet lưu đệm bảng mount lỗi; sao lưu tệp thành <code>/etc/kubernetes/manifests/kube-apiserver.yaml.bak</code> rồi xoá mirror Pod <code>kube-apiserver-cp1</code>."
    ],
    [
     "<code>DirectoryOrCreate</code> mounts directories read-only for static Pods without <code>readOnly: false</code>; switch <code>type</code> to <code>FileOrCreate</code>.",
     "<code>DirectoryOrCreate</code> mount chỉ đọc cho static Pod nếu thiếu <code>readOnly: false</code>; đổi <code>type</code> sang <code>FileOrCreate</code> để đọc <code>ca.crt</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because the volume uses <code>type: DirectoryOrCreate</code>, kubelet quietly created an empty <code>/etc/kubernetes/pkii</code> directory on <code>cp1</code>, so the mount succeeded and the container saw an empty <code>/etc/kubernetes/pki</code> without <code>ca.crt</code>. Copying certificates into <code>/etc/kubernetes/pkii</code> leaves a broken, non-standard path that breaks future <code>kubeadm certs renew</code> runs, and putting a <code>.bak</code> file inside <code>/etc/kubernetes/manifests/</code> causes kubelet to try loading it as another static Pod.",
   "gtVi": "Do volume khai <code>type: DirectoryOrCreate</code>, kubelet lặng lẽ tạo thư mục rỗng <code>/etc/kubernetes/pkii</code> trên <code>cp1</code> nên bước mount không hề lỗi, khiến container nhìn thấy <code>/etc/kubernetes/pki</code> trống trơn không có <code>ca.crt</code>. Chép chứng chỉ sang <code>/etc/kubernetes/pkii</code> để lại đường dẫn sai chuẩn sẽ làm hỏng các lần <code>kubeadm certs renew</code> sau này, còn để tệp <code>.bak</code> trong <code>/etc/kubernetes/manifests/</code> sẽ bị kubelet đọc như một static Pod nữa."
  },
  {
   "ch": 10,
   "nguon": "cka-10-4-mang-hong",
   "en": "Worker <code>w6</code> reports <code>STATUS: Ready</code>, and all 61 existing Pods on <code>w6</code> communicate normally across nodes. However, every newly scheduled Pod on <code>w6</code> gets stuck in <code>ContainerCreating</code> with <code>Warning FailedCreatePodSandBox</code> stating no IP addresses remain in the subnet. Inspecting <code>w6</code> shows <code>spec.podCIDR: 10.244.6.0/26</code> (64 addresses) while kubelet's <code>maxPods</code> is <code>110</code>. Why is <code>w6</code> still <code>Ready</code>, and what is the root cause?",
   "vi": "Worker <code>w6</code> vẫn báo <code>STATUS: Ready</code> và cả 61 Pod đang chạy trên <code>w6</code> đều liên lạc bình thường qua các node. Tuy nhiên, mọi Pod mới xếp lên <code>w6</code> đều kẹt <code>ContainerCreating</code> kèm <code>Warning FailedCreatePodSandBox</code> báo hết địa chỉ IP trong dải. Kiểm tra <code>w6</code> thấy <code>spec.podCIDR: 10.244.6.0/26</code> (64 địa chỉ) trong khi <code>maxPods</code> của kubelet là <code>110</code>. Vì sao <code>w6</code> vẫn <code>Ready</code> và nguyên nhân gốc là gì?",
   "pa": [
    [
     "A valid conflist keeps <code>NetworkReady=true</code>; new Pods fail CNI <code>ADD</code>/IPAM because the <code>/26</code> podCIDR exhausted its IPs below <code>maxPods</code>.",
     "Tệp conflist hợp lệ giữ <code>NetworkReady=true</code>; Pod mới lỗi CNI <code>ADD</code>/IPAM vì khối <code>/26</code> hết IP trước khi chạm <code>maxPods</code>."
    ],
    [
     "The CNI binary in <code>/opt/cni/bin</code> was removed; delete the CNI DaemonSet Pod on <code>w6</code> so its init container reinstalls the plugin and widens the subnet.",
     "Plugin trong <code>/opt/cni/bin</code> bị mất; xoá Pod CNI trên <code>w6</code> để init container của DaemonSet cài lại plugin và nới rộng khối mạng."
    ],
    [
     "<code>kube-proxy</code> stopped syncing iptables on <code>w6</code>, blocking new ClusterIPs; restart <code>kube-proxy</code> on <code>w6</code> to return leaked IPs to IPAM.",
     "<code>kube-proxy</code> ngừng đồng bộ iptables trên <code>w6</code>; khởi động lại Pod <code>kube-proxy</code> trên <code>w6</code> để trả các IP bị giữ về IPAM."
    ],
    [
     "<code>w6</code> stays <code>Ready</code> until <code>node-monitor-grace-period</code> expires; after 50 seconds it turns <code>NotReady</code> and moves all 61 Pods.",
     "<code>w6</code> giữ <code>Ready</code> tới khi hết <code>node-monitor-grace-period</code>; sau 50 giây node chuyển <code>NotReady</code> và dời 61 Pod."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A node turns <code>NotReady</code> (<code>cni plugin not initialized</code>) when no valid CNI config exists in <code>/etc/cni/net.d</code>; when the config is valid, runtime still reports <code>NetworkReady=true</code> even if CNI <code>ADD</code> fails due to IPAM exhaustion. Here, a <code>/26</code> podCIDR (set via controller-manager's <code>--node-cidr-mask-size</code>) leaves roughly 61 usable Pod IPs, well short of kubelet's default <code>maxPods: 110</code>, so restarting the CNI Pod or <code>kube-proxy</code> cannot enlarge the CIDR.",
   "gtVi": "Node chỉ chuyển <code>NotReady</code> (<code>cni plugin not initialized</code>) khi không có cấu hình CNI hợp lệ trong <code>/etc/cni/net.d</code>; còn tệp conflist hợp lệ thì runtime vẫn báo <code>NetworkReady=true</code> dù bước CNI <code>ADD</code> lỗi vì cạn IP. Ở đây khối <code>/26</code> (do <code>--node-cidr-mask-size</code> của controller-manager cấp) chỉ đủ khoảng 61 IP dùng được, nhỏ hơn mặc định <code>maxPods: 110</code>, nên khởi động lại Pod CNI hay <code>kube-proxy</code> không nới rộng được dải."
  },
  {
   "ch": 10,
   "nguon": "cka-10-5-log-chi-so-cum",
   "en": "On a default <code>kubeadm</code> cluster, a Prometheus instance running in a monitoring namespace tries to scrape <code>https://&lt;cp1-ip&gt;:10259/metrics</code> (<code>kube-scheduler</code>) and <code>:10257/metrics</code> (<code>kube-controller-manager</code>). At first it gets <code>connection refused</code>; after the bind address is opened, it receives <code>401</code>/<code>403</code>. What explains both errors?",
   "vi": "Trên một cụm <code>kubeadm</code> mặc định, Prometheus chạy trong namespace giám sát thử cạo <code>https://&lt;cp1-ip&gt;:10259/metrics</code> (<code>kube-scheduler</code>) và <code>:10257/metrics</code> (<code>kube-controller-manager</code>). Lúc đầu nhận <code>connection refused</code>; sau khi mở địa chỉ nghe, lại nhận <code>401</code>/<code>403</code>. Điều gì giải thích cả hai lỗi này?",
   "pa": [
    [
     "Default manifests set <code>--bind-address=127.0.0.1</code>, and <code>/metrics</code> requires a ServiceAccount with <code>get</code> on <code>nonResourceURLs: [\"/metrics\"]</code>.",
     "Manifest mặc định đặt <code>--bind-address=127.0.0.1</code>, còn <code>/metrics</code> đòi ServiceAccount có quyền <code>get</code> trên <code>nonResourceURLs: [\"/metrics\"]</code>."
    ],
    [
     "Ports <code>10259</code> and <code>10257</code> are served by <code>metrics-server</code>; install <code>metrics-server</code> with <code>--kubelet-insecure-tls</code> so Prometheus can scrape them anonymously.",
     "Cổng <code>10259</code> và <code>10257</code> do <code>metrics-server</code> phục vụ; cài <code>metrics-server</code> kèm cờ <code>--kubelet-insecure-tls</code> để Prometheus cạo ẩn danh."
    ],
    [
     "Control-plane components write metrics only into <code>/var/log/pods</code>; run Prometheus as a <code>DaemonSet</code> mounting that directory instead.",
     "Control plane chỉ xuất chỉ số vào tệp dưới <code>/var/log/pods</code>; phải chạy Prometheus dạng <code>DaemonSet</code> mount thư mục đó."
    ],
    [
     "The <code>403</code> comes from a missing <code>RoleBinding</code> in <code>kube-system</code> granting <code>list</code> on <code>pods/metrics</code>, while <code>connection refused</code> stems from a missing Service.",
     "Lỗi <code>403</code> do thiếu <code>RoleBinding</code> trong <code>kube-system</code> cấp quyền <code>list</code> trên <code>pods/metrics</code>, còn <code>connection refused</code> do thiếu Service."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, <code>kubeadm</code> configures <code>kube-scheduler</code> and <code>kube-controller-manager</code> with <code>--bind-address=127.0.0.1</code>, so requests to the node's external/internal IP get <code>connection refused</code>; once reachable, scraping <code>/metrics</code> requires authentication plus a <code>ClusterRole</code> allowing <code>verbs: [\"get\"]</code> on <code>nonResourceURLs: [\"/metrics\"]</code>. <code>metrics-server</code> only serves live CPU/memory for <code>kubectl top</code> and HPA, not component Prometheus endpoints, and <code>nonResourceURLs</code> can only be granted via a <code>ClusterRole</code>/<code>ClusterRoleBinding</code>, not a namespaced <code>RoleBinding</code>.",
   "gtVi": "Mặc định <code>kubeadm</code> đặt <code>--bind-address=127.0.0.1</code> cho <code>kube-scheduler</code> và <code>kube-controller-manager</code> nên gọi tới IP máy chủ bị <code>connection refused</code>; khi đã mở đường, cạo <code>/metrics</code> vẫn cần xác thực và <code>ClusterRole</code> cấp <code>verbs: [\"get\"]</code> trên <code>nonResourceURLs: [\"/metrics\"]</code>. <code>metrics-server</code> chỉ phục vụ CPU/RAM tức thời cho <code>kubectl top</code> và HPA, còn <code>nonResourceURLs</code> bắt buộc cấp bằng <code>ClusterRole</code> chứ không dùng <code>RoleBinding</code>."
  },
  {
   "ch": 11,
   "nguon": "cka-11-1-addon-helm-kustomize",
   "en": "An add-on chart upgrades from <code>1.4.0</code> to <code>1.5.0</code> and introduces a new default key in <code>values.yaml</code> required by its templates. An admin runs <code>helm upgrade net-addon repo/net-addon --version 1.5.0 --reuse-values -n ops</code>, and the new Pod crashes with a missing config key. They then run <code>helm rollback net-addon 1 -n ops --wait</code> and see <code>REVISION 3</code> (<code>deployed</code>) in <code>helm history</code>. Why did both happen?",
   "vi": "Một chart add-on nâng từ bản <code>1.4.0</code> lên <code>1.5.0</code> và thêm một khoá mặc định mới trong <code>values.yaml</code> mà template mới cần. Quản trị viên chạy <code>helm upgrade net-addon repo/net-addon --version 1.5.0 --reuse-values -n ops</code> làm Pod mới sập vì thiếu khoá cấu hình. Sau đó họ chạy <code>helm rollback net-addon 1 -n ops --wait</code> và bất ngờ thấy <code>REVISION 3</code> (<code>deployed</code>) trong <code>helm history</code>. Vì sao cả hai chuyện này xảy ra?",
   "pa": [
    [
     "<code>--reuse-values</code> drops new chart defaults (pass <code>-f values.yaml</code> from Git instead); <code>helm rollback</code> always creates a new revision (3) with revision 1's state.",
     "<code>--reuse-values</code> bỏ sót mặc định mới của chart (nên dùng <code>-f values.yaml</code> từ Git); <code>helm rollback</code> luôn tạo revision mới (3) mang nội dung bản 1."
    ],
    [
     "<code>--reuse-values</code> merges new chart defaults only when <code>--atomic</code> is passed; seeing <code>REVISION 3</code> means rollback failed once and retried the broken <code>1.5.0</code> release.",
     "<code>--reuse-values</code> chỉ trộn mặc định mới khi truyền kèm <code>--atomic</code>; hiện <code>REVISION 3</code> nghĩa là rollback lỗi một lần nên Helm tự chạy lại bản <code>1.5.0</code> hỏng."
    ],
    [
     "Helm ignores chart defaults whenever <code>--version</code> is pinned; <code>REVISION 3</code> is an intermediate revision created to uninstall the CRDs first.",
     "Helm bỏ qua mặc định của chart khi ghim <code>--version</code>; <code>REVISION 3</code> là bản trung gian do Helm tạo để gỡ CRD trước."
    ],
    [
     "<code>--reuse-values</code> skips rendering files in <code>crds/</code> during upgrades; run <code>helm rollback net-addon 1 --force</code> so Helm deletes revision 2 and resets history to 1.",
     "<code>--reuse-values</code> bỏ qua dựng tệp trong <code>crds/</code> lúc nâng cấp; chạy <code>helm rollback net-addon 1 --force</code> để xoá hẳn bản 2 và đưa số revision về 1."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Using <code>--reuse-values</code> reuses the prior release's merged values without incorporating newly added defaults from the upgraded chart version, so passing your version-controlled <code>-f values.yaml</code> is safer. Furthermore, <code>helm rollback &lt;release&gt; 1</code> never deletes revision 2—it creates a new revision (3, <code>deployed</code>) with revision 1's manifests and marks revisions 1 and 2 as <code>superseded</code>.",
   "gtVi": "Dùng <code>--reuse-values</code> sẽ lấy lại bộ giá trị cũ của release trước mà không nạp các khoá mặc định mới thêm ở bản chart mới, nên cách chuẩn là truyền tệp <code>-f values.yaml</code> quản lý trong Git. Đồng thời <code>helm rollback &lt;release&gt; 1</code> không bao giờ xoá bản 2 mà tạo thêm bản 3 (<code>deployed</code>) mang nội dung của bản 1, đánh dấu bản 1 và 2 là <code>superseded</code>."
  },
  {
   "ch": 11,
   "nguon": "cka-11-2-crd-operator",
   "en": "A developer runs <code>kubectl delete ns staging-app</code>, and the namespace remains stuck in <code>Terminating</code>. Checking <code>staging-app</code> shows zero Pods, Deployments, Services, or custom resources with finalizers. Running <code>kubectl get ns staging-app -o yaml</code> shows condition <code>NamespaceDeletionDiscoveryFailure</code>, and <code>kubectl get apiservice | grep -v True</code> outputs:<pre><code>v1beta1.metrics.k8s.io   kube-system/metrics-server   False (MissingEndpoints)</code></pre>Why is deletion stuck and what is the safest fix?",
   "vi": "Dev chạy <code>kubectl delete ns staging-app</code> và namespace kẹt mãi ở <code>Terminating</code>. Kiểm tra bên trong <code>staging-app</code> không còn Pod, Deployment, Service hay custom resource nào còn finalizer. Chạy <code>kubectl get ns staging-app -o yaml</code> thấy điều kiện <code>NamespaceDeletionDiscoveryFailure</code>, còn <code>kubectl get apiservice | grep -v True</code> in:<pre><code>v1beta1.metrics.k8s.io   kube-system/metrics-server   False (MissingEndpoints)</code></pre>Vì sao xoá namespace bị kẹt và cách xử lý an toàn nhất là gì?",
   "pa": [
    [
     "An unavailable <code>APIService</code> blocks namespace resource discovery; restore <code>metrics-server</code> or remove the stale <code>APIService</code> instead of calling <code>/finalize</code>.",
     "<code>APIService</code> hỏng chặn bước khám phá tài nguyên của namespace; hãy sửa <code>metrics-server</code> hoặc gỡ <code>APIService</code> thừa thay vì gọi <code>/finalize</code>."
    ],
    [
     "<code>metrics-server</code> injects a finalizer into every namespace; patch <code>staging-app</code>'s <code>/finalize</code> subresource to wipe <code>spec.finalizers</code>.",
     "<code>metrics-server</code> gắn finalizer lên mọi namespace; patch tài nguyên con <code>/finalize</code> của <code>staging-app</code> để xoá sạch <code>spec.finalizers</code>."
    ],
    [
     "The <code>metrics.k8s.io</code> CRD lost its conversion webhook; run <code>kubectl delete crd metrics.k8s.io</code> so deletion skips metrics discovery.",
     "CRD <code>metrics.k8s.io</code> mất conversion webhook; chạy <code>kubectl delete crd metrics.k8s.io</code> để bước xoá bỏ qua phần khám phá metrics."
    ],
    [
     "A hidden Pod still holds <code>pvc-protection</code>; run <code>kubectl delete ns staging-app --force --grace-period=0</code> to bypass the <code>APIService</code> check.",
     "Một Pod ẩn vẫn giữ <code>pvc-protection</code>; chạy <code>kubectl delete ns staging-app --force --grace-period=0</code> để bỏ qua kiểm tra <code>APIService</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When deleting a namespace, the namespace controller queries API discovery across all registered API groups to ensure every resource inside is cleaned up; an unavailable aggregated <code>APIService</code> (<code>v1beta1.metrics.k8s.io</code>) triggers <code>NamespaceDeletionDiscoveryFailure</code> and blocks completion. Force-emptying <code>spec.finalizers</code> via <code>/finalize</code> skips cleanup and risks leaving orphaned objects in etcd, whereas restoring <code>metrics-server</code> (or deleting a truly obsolete <code>APIService</code>) lets deletion finish cleanly.",
   "gtVi": "Khi xoá namespace, namespace controller phải khám phá mọi nhóm API đã đăng ký để chắc chắn không còn tài nguyên nào bên trong; một <code>APIService</code> gộp không sẵn sàng (<code>v1beta1.metrics.k8s.io</code>) gây <code>NamespaceDeletionDiscoveryFailure</code> và làm kẹt tiến trình xoá. Ép xoá <code>spec.finalizers</code> qua <code>/finalize</code> bỏ qua bước dọn dẹp và dễ để lại rác mồ côi trong etcd; cách an toàn là sửa <code>metrics-server</code> (hoặc gỡ <code>APIService</code> không còn dùng)."
  },
  {
   "ch": 11,
   "nguon": "cka-11-3-admission",
   "en": "An admin applies a <code>ValidatingAdmissionPolicy</code> (<code>failurePolicy: Ignore</code>, matching <code>Deployment</code> <code>CREATE</code>) with a binding using <code>validationActions: [Deny]</code> for namespace <code>lab</code>. The CEL validation expression has a typo: <code>object.spec.replica &lt;= 3</code> (missing the trailing <code>s</code>). <code>kubectl apply</code> succeeds, yet a developer creates a 10-replica Deployment in <code>lab</code> without being blocked. After fixing the typo to <code>object.spec.replicas &lt;= 3</code> (keeping <code>failurePolicy: Ignore</code>), another 10-replica Deployment is submitted. Why was the first Deployment allowed, what happens to the second, and where would the typo have been surfaced early?",
   "vi": "Quản trị viên áp một <code>ValidatingAdmissionPolicy</code> (<code>failurePolicy: Ignore</code>, khớp <code>CREATE</code> trên <code>Deployment</code>) cùng binding đặt <code>validationActions: [Deny]</code> cho namespace <code>lab</code>. Biểu thức CEL bị gõ nhầm: <code>object.spec.replica &lt;= 3</code> (thiếu chữ <code>s</code>). Lệnh <code>kubectl apply</code> vẫn thành công, nhưng dev tạo một Deployment 10 bản sao ở <code>lab</code> mà không bị chặn. Sau khi sửa thành <code>object.spec.replicas &lt;= 3</code> (vẫn giữ <code>failurePolicy: Ignore</code>), dev tạo tiếp một Deployment 10 bản sao nữa. Vì sao Deployment đầu lọt qua, Deployment sau ra sao, và kiểm ở đâu để thấy sớm lỗi tên trường?",
   "pa": [
    [
     "<code>failurePolicy: Ignore</code> skipped the CEL runtime error, allowing the first; after the fix it evaluates to <code>false</code> and is denied by <code>validationActions: [Deny]</code>; check <code>status.typeChecking</code>.",
     "<code>failurePolicy: Ignore</code> bỏ qua lỗi chạy CEL nên bản đầu lọt qua; sau khi sửa, biểu thức ra <code>false</code> và bị <code>validationActions: [Deny]</code> chặn; đọc <code>status.typeChecking</code>."
    ],
    [
     "Both Deployments are allowed because <code>failurePolicy: Ignore</code> downgrades <code>validationActions: [Deny]</code> to warnings; switch to <code>failurePolicy: Fail</code> and inspect <code>kubectl describe binding</code>.",
     "Cả hai Deployment đều lọt qua vì <code>failurePolicy: Ignore</code> hạ <code>validationActions: [Deny]</code> xuống cảnh báo; phải đổi sang <code>failurePolicy: Fail</code> và xem <code>kubectl describe binding</code>."
    ],
    [
     "The typo passed because CEL treats missing fields as <code>true</code> by default; the second also passes until <code>kube-apiserver</code> restarts to reload the policy, and field typos appear only in audit logs.",
     "Lỗi gõ nhầm lọt qua vì CEL mặc định coi trường vắng là <code>true</code>; bản sau cũng qua tới khi khởi động lại <code>kube-apiserver</code> để nạp lại chính sách, còn lỗi tên trường chỉ hiện ở audit log."
    ],
    [
     "<code>ValidatingAdmissionPolicy</code> only evaluates Pod creation, so the typo never ran; after the fix, <code>kubectl apply</code> still succeeds and the 10-replica denial appears only in ReplicaSet events.",
     "<code>ValidatingAdmissionPolicy</code> chỉ kiểm lúc tạo Pod nên biểu thức sai chưa hề chạy; sau khi sửa, <code>kubectl apply</code> vẫn xanh và lời từ chối 10 bản sao chỉ hiện trong sự kiện của ReplicaSet."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>failurePolicy</code> governs evaluation and configuration errors, whereas <code>validationActions</code> governs expressions that evaluate to <code>false</code>. With the typo <code>object.spec.replica</code>, CEL raised a runtime error (<code>no such key: replica</code>) that <code>failurePolicy: Ignore</code> silently skipped; after fixing the field to <code>object.spec.replicas</code>, the expression cleanly evaluates to <code>false</code>, which <code>validationActions: [Deny]</code> rejects even when <code>failurePolicy</code> is <code>Ignore</code>. Because type-checking warnings do not block policy creation, inspecting <code>status.typeChecking</code> right after applying the policy catches undefined fields early.",
   "gtVi": "<code>failurePolicy</code> chỉ quyết định xử lý khi chính sách hoặc biểu thức gặp lỗi, còn <code>validationActions</code> thi hành khi biểu thức cho ra <code>false</code>. Với lỗi gõ nhầm <code>object.spec.replica</code>, CEL sinh lỗi chạy (<code>no such key: replica</code>) nên <code>failurePolicy: Ignore</code> bỏ qua lặng lẽ; sau khi sửa đúng <code>object.spec.replicas</code>, biểu thức trả về <code>false</code> rõ ràng và bị <code>validationActions: [Deny]</code> từ chối bất kể <code>failurePolicy: Ignore</code>. Do cảnh báo kiểm kiểu không chặn bước tạo chính sách, cần đọc <code>status.typeChecking</code> ngay sau khi áp để sớm phát hiện tên trường sai."
  },
  {
   "ch": 12,
   "nguon": "cka-12-2-meo-thi",
   "en": "While working with a kubeconfig containing <code>ctx-dev</code> and <code>ctx-prod</code>, an engineer runs these commands in order:<pre><code>kubectl config use-context ctx-dev\nkubectl config set-context --current --namespace=kube-system\nkubectl --context=ctx-prod get nodes\nkubectl apply -f app.yaml</code></pre><code>app.yaml</code> does not specify <code>metadata.namespace</code>. Where is <code>app.yaml</code> applied, and which single command shows both the active context and its default namespace?",
   "vi": "Khi làm việc với kubeconfig có hai context <code>ctx-dev</code> và <code>ctx-prod</code>, một kỹ sư chạy lần lượt:<pre><code>kubectl config use-context ctx-dev\nkubectl config set-context --current --namespace=kube-system\nkubectl --context=ctx-prod get nodes\nkubectl apply -f app.yaml</code></pre>Tệp <code>app.yaml</code> không ghi <code>metadata.namespace</code>. Tài nguyên trong <code>app.yaml</code> được áp vào đâu, và lệnh nào xem gọn cả context lẫn namespace mặc định hiện tại?",
   "pa": [
    [
     "Context <code>ctx-dev</code> in namespace <code>kube-system</code>; inspect both together with <code>kubectl config view --minify</code>.",
     "Context <code>ctx-dev</code>, namespace <code>kube-system</code>; kiểm tra gọn cả hai bằng <code>kubectl config view --minify</code>."
    ],
    [
     "Context <code>ctx-prod</code> in namespace <code>default</code>; inspect both together with <code>kubectl config current-context</code>.",
     "Context <code>ctx-prod</code>, namespace <code>default</code>; kiểm tra gọn cả hai bằng <code>kubectl config current-context</code>."
    ],
    [
     "Context <code>ctx-prod</code> in namespace <code>kube-system</code>; inspect both together with <code>kubectl config get-clusters</code>.",
     "Context <code>ctx-prod</code>, namespace <code>kube-system</code>; kiểm tra gọn cả hai bằng <code>kubectl config get-clusters</code>."
    ],
    [
     "Context <code>ctx-dev</code> in namespace <code>default</code> because <code>--context=ctx-prod</code> resets the previous context's namespace; check with <code>kubectl get ns</code>.",
     "Context <code>ctx-dev</code>, namespace <code>default</code> vì cờ <code>--context=ctx-prod</code> đặt lại namespace của context cũ; kiểm bằng <code>kubectl get ns</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The flag <code>--context=ctx-prod</code> applies only to that single <code>get nodes</code> invocation and never changes <code>current-context</code>, whereas <code>kubectl config set-context --current --namespace=kube-system</code> persistently saved <code>kube-system</code> onto <code>ctx-dev</code>. Running <code>kubectl config view --minify</code> prints only the active context (including its cluster, user, and namespace), while <code>current-context</code> alone does not display the default namespace.",
   "gtVi": "Cờ <code>--context=ctx-prod</code> chỉ có hiệu lực cho duy nhất lệnh <code>get nodes</code> đó chứ không đổi <code>current-context</code>, còn <code>kubectl config set-context --current --namespace=kube-system</code> đã lưu bền <code>kube-system</code> vào <code>ctx-dev</code>. Lệnh <code>kubectl config view --minify</code> in gọn đúng context đang dùng kèm cụm và namespace mặc định, trong khi <code>current-context</code> chỉ in tên context."
  },
  {
   "ch": 12,
   "nguon": "cka-12-3-cau-hoi",
   "en": "You manage two 3-control-plane clusters running <code>etcd v3.6</code>. On Cluster A, two control planes suffer permanent disk failure and no snapshot exists, while <code>cp1</code>'s <code>/var/lib/etcd</code> is intact. On Cluster B, a valid snapshot exists, but a legacy disaster-recovery script calling <code>etcdctl snapshot restore</code> fails with an unknown command error. What is the right action for each cluster?",
   "vi": "Bạn quản trị hai cụm 3 control plane chạy <code>etcd v3.6</code>. Ở Cụm A, hai control plane hỏng sạch đĩa và không có snapshot nào, chỉ còn thư mục <code>/var/lib/etcd</code> trên <code>cp1</code> nguyên vẹn. Ở Cụm B có snapshot hợp lệ, nhưng script khôi phục cũ gọi <code>etcdctl snapshot restore</code> bị báo lệnh không tồn tại. Cách xử lý đúng cho hai cụm là gì?",
   "pa": [
    [
     "On Cluster A, start <code>cp1</code> with <code>--force-new-cluster</code> then add peers; on Cluster B, use <code>etcdutl</code> for restore/status while keeping <code>etcdctl snapshot save</code>.",
     "Ở Cụm A, dựng <code>cp1</code> bằng <code>--force-new-cluster</code> rồi thêm lại thành viên; ở Cụm B, dùng <code>etcdutl</code> cho restore/status và vẫn giữ <code>etcdctl snapshot save</code>."
    ],
    [
     "On Cluster A, run <code>etcdctl member remove</code> for both failed nodes directly on <code>cp1</code>; on Cluster B, export <code>ETCDCTL_API=3</code> before calling <code>etcdctl snapshot restore</code>.",
     "Ở Cụm A, chạy <code>etcdctl member remove</code> hai máy hỏng ngay trên <code>cp1</code> để lập lại quorum; ở Cụm B, đặt <code>ETCDCTL_API=3</code> trước <code>etcdctl snapshot restore</code>."
    ],
    [
     "On Cluster A, copy <code>/var/lib/etcd</code> from <code>cp1</code> to two new nodes to form quorum; on Cluster B, downgrade etcd to v3.5 for snapshot restores.",
     "Ở Cụm A, chép <code>/var/lib/etcd</code> từ <code>cp1</code> sang hai máy mới để lập quorum; ở Cụm B, hạ etcd về v3.5 để khôi phục snapshot."
    ],
    [
     "On Cluster A, run <code>kubeadm init --ignore-preflight-errors=DirAvailable--var-lib-etcd</code> on <code>cp1</code>; on Cluster B, move both <code>snapshot save</code> and <code>restore</code> to <code>etcdutl</code>.",
     "Ở Cụm A, chạy <code>kubeadm init --ignore-preflight-errors=DirAvailable--var-lib-etcd</code> trên <code>cp1</code>; ở Cụm B, đổi cả <code>snapshot save</code> lẫn <code>restore</code> sang <code>etcdutl</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With only 1 of 3 members alive, Cluster A has lost quorum so <code>etcdctl member remove</code> cannot commit; when no snapshot exists, starting the surviving member with <code>--force-new-cluster</code> is the last-resort recovery before re-adding peers. In <code>etcd v3.6</code>, <code>etcdctl snapshot restore</code> and <code>status</code> were removed in favor of <code>etcdutl</code>, while live <code>snapshot save</code> remains in <code>etcdctl</code>.",
   "gtVi": "Khi chỉ còn 1 trên 3 thành viên sống, Cụm A đã mất quorum nên <code>etcdctl member remove</code> không thể ghi thay đổi; lúc không có snapshot, dùng <code>--force-new-cluster</code> trên máy còn dữ liệu là lối thoát cuối trước khi thêm lại thành viên. Ở <code>etcd v3.6</code>, <code>etcdctl snapshot restore</code> và <code>status</code> đã bị gỡ để chuyển sang <code>etcdutl</code>, trong khi lệnh chụp sống <code>snapshot save</code> vẫn ở <code>etcdctl</code>."
  },
  {
   "ch": 12,
   "nguon": "cka-12-4-cka-ckad-cks",
   "en": "During a timed task, you onboard namespace <code>team-c</code> with imperative commands:<pre><code>kubectl create ns team-c\nkubectl create resourcequota team-cap -n team-c --hard=pods=10,requests.cpu=2,requests.memory=2Gi\nkubectl create deployment web -n team-c --image=nginx:1.27 --replicas=2</code></pre>All three commands succeed, yet <code>kubectl get pods -n team-c</code> prints <code>No resources found</code> and quota usage stays at <code>0</code>. What is the fastest imperative fix for <code>web</code>, and what prevents this for future Deployments?",
   "vi": "Trong một tác vụ bấm giờ, bạn khởi tạo namespace <code>team-c</code> bằng các lệnh imperative:<pre><code>kubectl create ns team-c\nkubectl create resourcequota team-cap -n team-c --hard=pods=10,requests.cpu=2,requests.memory=2Gi\nkubectl create deployment web -n team-c --image=nginx:1.27 --replicas=2</code></pre>Cả ba lệnh đều thành công, nhưng <code>kubectl get pods -n team-c</code> báo <code>No resources found</code> và mức dùng quota vẫn bằng <code>0</code>. Lệnh sửa nhanh nhất cho <code>web</code> là gì, và đối tượng nào phòng lỗi này về sau?",
   "pa": [
    [
     "Run <code>kubectl set resources deployment web -n team-c --requests=cpu=100m,memory=64Mi</code>, and add a <code>LimitRange</code> in <code>team-c</code> to inject default requests automatically.",
     "Chạy <code>kubectl set resources deployment web -n team-c --requests=cpu=100m,memory=64Mi</code>, và tạo thêm <code>LimitRange</code> trong <code>team-c</code> để tự điền request mặc định."
    ],
    [
     "Run <code>kubectl rollout restart deployment/web -n team-c</code> so the ReplicaSet retries after quota initialization, and add a <code>PodDisruptionBudget</code> to stabilize future Pod creation.",
     "Chạy <code>kubectl rollout restart deployment/web -n team-c</code> để ReplicaSet thử lại sau khi quota khởi tạo xong, và thêm <code>PodDisruptionBudget</code> để ổn định các lần tạo Pod sau."
    ],
    [
     "Run <code>kubectl scale deployment web -n team-c --replicas=1</code> because two nginx replicas exceed <code>2Gi</code> memory by default, and add an <code>HPA</code> to cap replica counts.",
     "Chạy <code>kubectl scale deployment web -n team-c --replicas=1</code> vì mặc định hai bản nginx vượt quá <code>2Gi</code> bộ nhớ, và thêm <code>HPA</code> để giữ trần số bản sao."
    ],
    [
     "Run <code>kubectl patch resourcequota team-cap -n team-c</code> to add <code>limits.cpu</code> and <code>limits.memory</code> so the quota can measure containers that omit <code>requests</code>.",
     "Chạy <code>kubectl patch resourcequota team-cap -n team-c</code> để bổ sung thêm <code>limits.cpu</code> và <code>limits.memory</code> giúp quota đo được các container bỏ trống <code>requests</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A <code>ResourceQuota</code> tracking <code>requests.cpu</code> and <code>requests.memory</code> requires every Pod's containers to specify those requests, and <code>kubectl create deployment</code> omits <code>resources</code> by default—so the ReplicaSet fails to create Pods until you add requests via <code>kubectl set resources</code> (and add a <code>LimitRange</code> for future Deployments). Adding <code>limits.cpu</code>/<code>limits.memory</code> to the quota would only make rejection stricter by requiring limits too.",
   "gtVi": "<code>ResourceQuota</code> theo dõi <code>requests.cpu</code> và <code>requests.memory</code> bắt buộc mọi container phải khai các request này, mà <code>kubectl create deployment</code> mặc định bỏ trống <code>resources</code> nên ReplicaSet bị chặn cho tới khi bạn chạy <code>kubectl set resources</code> (và gắn <code>LimitRange</code> cho các Deployment sau). Thêm <code>limits.cpu</code>/<code>limits.memory</code> vào quota chỉ làm yêu cầu chặt hơn chứ không gỡ chặn."
  },
  {
   "ch": 13,
   "nguon": "cka-13-1-dung-cum",
   "en": "On a 3-VM on-prem <code>kubeadm</code> cluster (no cloud load balancer), Envoy Gateway <code>v1.10.1</code> is installed with <code>GatewayClass/eg</code>, <code>Gateway/labflow-gw</code> (<code>Accepted=True</code>, Envoy proxy Pod <code>Running</code>), and <code>HTTPRoute/labflow-web</code> matching <code>hostnames: [labflow.lab]</code> to Service <code>labflow-web:80</code> (2/2 Pods Ready). After port-forwarding the Envoy proxy Service in <code>envoy-gateway-system</code> to <code>localhost:8888</code>, running <code>curl -i http://localhost:8888/</code> returns <code>HTTP/1.1 404 Not Found</code>. Why, and how do you verify the route?",
   "vi": "Trên cụm <code>kubeadm</code> 3 máy ảo tự host (không có cloud load balancer), Envoy Gateway <code>v1.10.1</code> đã được cài cùng <code>GatewayClass/eg</code>, <code>Gateway/labflow-gw</code> (<code>Accepted=True</code>, Pod proxy Envoy đang <code>Running</code>) và <code>HTTPRoute/labflow-web</code> khớp <code>hostnames: [labflow.lab]</code> trỏ về Service <code>labflow-web:80</code> (2/2 Pod Ready). Sau khi port-forward Service proxy của Envoy trong <code>envoy-gateway-system</code> ra <code>localhost:8888</code>, lệnh <code>curl -i http://localhost:8888/</code> trả <code>HTTP/1.1 404 Not Found</code>. Vì sao và kiểm tra đúng thế nào?",
   "pa": [
    [
     "<code>curl</code> sent <code>Host: localhost:8888</code>, which does not match <code>hostnames: [labflow.lab]</code> on the <code>HTTPRoute</code>; send <code>curl -i -H 'Host: labflow.lab' http://localhost:8888/</code>.",
     "<code>curl</code> gửi tiêu đề <code>Host: localhost:8888</code> không khớp <code>hostnames: [labflow.lab]</code> của <code>HTTPRoute</code>; hãy chạy <code>curl -i -H 'Host: labflow.lab' http://localhost:8888/</code>."
    ],
    [
     "Without a cloud load balancer, Envoy Gateway drops HTTP traffic until <code>Gateway/labflow-gw</code> receives an external IP; patch the Envoy Service to <code>type: NodePort</code> and curl <code>localhost:8888</code> again.",
     "Khi không có cloud load balancer, Envoy Gateway chặn lưu lượng HTTP cho tới khi <code>Gateway/labflow-gw</code> có IP ngoài; cần patch Service Envoy sang <code>type: NodePort</code> rồi curl lại <code>localhost:8888</code>."
    ],
    [
     "The <code>HTTPRoute</code> needs a <code>ReferenceGrant</code> in <code>default</code> because the Envoy proxy Service lives in <code>envoy-gateway-system</code>; add a <code>ReferenceGrant</code> allowing <code>envoy-gateway-system</code> to reach <code>labflow-web</code>.",
     "<code>HTTPRoute</code> thiếu <code>ReferenceGrant</code> trong <code>default</code> vì Service proxy của Envoy nằm ở <code>envoy-gateway-system</code>; cần thêm <code>ReferenceGrant</code> cho phép <code>envoy-gateway-system</code> gọi <code>labflow-web</code>."
    ],
    [
     "<code>port-forward</code> bypasses CoreDNS, so Envoy cannot resolve <code>labflow-web</code>; test with <code>curl -i http://labflow-web.default.svc.cluster.local:8888/</code> from the host instead.",
     "<code>port-forward</code> bỏ qua CoreDNS nên Envoy không phân giải được tên <code>labflow-web</code>; cần thử bằng <code>curl -i http://labflow-web.default.svc.cluster.local:8888/</code> ngay từ máy trạm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Because <code>HTTPRoute/labflow-web</code> filters requests by <code>hostnames: [labflow.lab]</code>, Envoy returns <code>404</code> when <code>curl</code> sends <code>Host: localhost:8888</code>; passing <code>-H 'Host: labflow.lab'</code> hits the configured route through port-forward. A <code>ReferenceGrant</code> is only needed when an <code>HTTPRoute</code> references a backend Service in a different namespace from the <code>HTTPRoute</code> itself, not because the Envoy data-plane Pods run in <code>envoy-gateway-system</code>.",
   "gtVi": "Vì <code>HTTPRoute/labflow-web</code> chỉ khớp yêu cầu có <code>hostnames: [labflow.lab]</code>, Envoy trả <code>404</code> khi <code>curl</code> gửi <code>Host: localhost:8888</code>; thêm <code>-H 'Host: labflow.lab'</code> qua port-forward sẽ đi đúng tuyến. <code>ReferenceGrant</code> chỉ cần khi <code>HTTPRoute</code> trỏ sang backend Service khác namespace với chính <code>HTTPRoute</code>, không liên quan tới việc Pod Envoy chạy ở <code>envoy-gateway-system</code>."
  },
  {
   "ch": 13,
   "nguon": "cka-13-2-van-hanh",
   "en": "During a worker <code>w1</code> drain on Kubernetes <code>v1.37.4</code>, an external probe targeting <code>w2:30080</code> observes a ~170 ms burst of failed HTTP requests to <code>labflow-web</code> (<code>node:22-alpine</code> image, 2 replicas across <code>w1</code>/<code>w2</code>, <code>/readyz</code> readiness probe, PDB <code>minAvailable: 1</code>). Logs show the Node process calls <code>server.close()</code> immediately upon receiving <code>SIGTERM</code>. Why do requests fail, and what is the cleanest fix without relying on a shell binary in the image?",
   "vi": "Trong lúc <code>drain</code> worker <code>w1</code> trên Kubernetes <code>v1.37.4</code>, bộ đo ngoài cụm gọi vào <code>w2:30080</code> ghi nhận một khoảng ~170 ms lỗi HTTP tới <code>labflow-web</code> (ảnh <code>node:22-alpine</code>, 2 bản sao nằm trên <code>w1</code>/<code>w2</code>, có readiness probe <code>/readyz</code>, PDB <code>minAvailable: 1</code>). Log cho thấy tiến trình Node gọi <code>server.close()</code> ngay lập tức khi nhận <code>SIGTERM</code>. Vì sao vẫn rớt request và cách sửa gọn nhất mà không cần shell trong ảnh là gì?",
   "pa": [
    [
     "<code>SIGTERM</code> races async Service endpoint removal; add kubelet's native <code>preStop: { sleep: { seconds: 5 } }</code> hook and keep serving briefly while <code>/readyz</code> returns <code>503</code>.",
     "<code>SIGTERM</code> chạy đua với việc gỡ endpoint của Service; thêm hook gốc <code>preStop: { sleep: { seconds: 5 } }</code> của kubelet và phục vụ ngắn trong lúc <code>/readyz</code> trả <code>503</code>."
    ],
    [
     "<code>readinessProbe</code> runs too infrequently; change <code>/healthz</code> (liveness probe) to return <code>503</code> on <code>SIGTERM</code> with <code>periodSeconds: 1</code> to drop traffic faster.",
     "<code>readinessProbe</code> chạy quá thưa lúc drain; đổi <code>/healthz</code> (liveness probe) trả <code>503</code> khi nhận <code>SIGTERM</code> kèm <code>periodSeconds: 1</code> để rút lưu lượng nhanh hơn."
    ],
    [
     "PDB <code>minAvailable: 1</code> lets Kubernetes evict both replicas at once during a drain; raise it to <code>minAvailable: 2</code> to prevent drops.",
     "PDB <code>minAvailable: 1</code> cho phép đuổi cả hai bản sao cùng lúc khi drain; nâng lên <code>minAvailable: 2</code> để không rớt lưu lượng."
    ],
    [
     "<code>terminationGracePeriodSeconds</code> defaults to 0 on <code>node:22-alpine</code> images; raise it to <code>60</code> so kubelet delays delivering <code>SIGTERM</code> by 60 seconds after drain starts.",
     "<code>terminationGracePeriodSeconds</code> mặc định bằng 0 trên ảnh <code>node:22-alpine</code>; tăng lên <code>60</code> để kubelet tự chờ 60 giây sau khi bắt đầu drain mới gửi <code>SIGTERM</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Endpoint removal (updating EndpointSlices and kube-proxy rules on every node) runs asynchronously in parallel with <code>SIGTERM</code>, so closing the HTTP listener immediately drops packets still routed to the terminating Pod. Native <code>preStop: { sleep: { seconds: 5 } }</code> (GA since Kubernetes 1.34) is executed by kubelet without needing <code>/bin/sleep</code> or a shell in <code>node:22-alpine</code>, giving propagation time to finish. Raising <code>terminationGracePeriodSeconds</code> alone does not delay <code>SIGTERM</code>—it only delays <code>SIGKILL</code>.",
   "gtVi": "Việc gỡ endpoint (cập nhật EndpointSlice và luật kube-proxy trên các node) chạy bất đồng bộ song song với <code>SIGTERM</code>, nên đóng cổng HTTP ngay lập tức sẽ làm rớt các gói vẫn đang được định tuyến tới Pod sắp tắt. Hook gốc <code>preStop: { sleep: { seconds: 5 } }</code> (GA từ 1.34) do chính kubelet đếm giờ mà không cần <code>/bin/sleep</code> hay shell trong ảnh <code>node:22-alpine</code>, giúp tin gỡ endpoint kịp lan. Chỉ tăng <code>terminationGracePeriodSeconds</code> không làm chậm <code>SIGTERM</code> mà chỉ lùi thời điểm gửi <code>SIGKILL</code>."
  },
  {
   "ch": 13,
   "nguon": "cka-13-3-dien-tap-su-co",
   "en": "On a single-control-plane <code>kubeadm</code> 1.37 cluster (<code>cp1</code>), an engineer stages an empty-etcd game-day drill (intending to preserve <code>/var/lib/etcd.gameday</code> cleanly for emergency rollback): they move <code>/etc/kubernetes/manifests/etcd.yaml</code> out, immediately run <code>mv /var/lib/etcd /var/lib/etcd.gameday</code>, and move <code>etcd.yaml</code> back. Moments later, <code>kubectl --kubeconfig=/etc/kubernetes/super-admin.conf get ns</code> succeeds with zero errors and <code>sudo crictl ps</code> shows both <code>etcd</code> and <code>kube-apiserver</code> <code>Running</code>—yet every team namespace (<code>team-a</code>, <code>team-b</code>) and workload has vanished, leaving only default system namespaces. What explains this \"healthy-but-empty\" cluster, and what step was missed before renaming <code>/var/lib/etcd</code> so <code>/var/lib/etcd.gameday</code> stays clean?",
   "vi": "Trên cụm <code>kubeadm</code> 1.37 một control plane (<code>cp1</code>), một kỹ sư dựng kịch bản diễn tập mất dữ liệu etcd (muốn giữ sạch <code>/var/lib/etcd.gameday</code> để hoàn tác khẩn cấp): họ dời <code>/etc/kubernetes/manifests/etcd.yaml</code> ra ngoài, chạy liền <code>mv /var/lib/etcd /var/lib/etcd.gameday</code> rồi chép lại <code>etcd.yaml</code>. Ngay sau đó, <code>kubectl --kubeconfig=/etc/kubernetes/super-admin.conf get ns</code> chạy xanh không lỗi và <code>sudo crictl ps</code> thấy cả <code>etcd</code> lẫn <code>kube-apiserver</code> đều <code>Running</code>—nhưng mọi namespace đội (<code>team-a</code>, <code>team-b</code>) và ứng dụng đã biến mất, chỉ còn các namespace hệ thống mặc định. Điều gì gây ra cụm \"xanh nhưng trống\" này, và đã bỏ sót bước nào trước khi đổi tên <code>/var/lib/etcd</code> để giữ sạch <code>/var/lib/etcd.gameday</code>?",
   "pa": [
    [
     "An empty <code>/var/lib/etcd</code> with single-member <code>--initial-cluster</code> bootstrapped a new empty cluster; wait until <code>crictl ps --name etcd -q</code> is empty before <code>mv</code>.",
     "<code>/var/lib/etcd</code> trống kèm <code>--initial-cluster</code> một thành viên đã lập cụm mới tinh; phải chờ <code>crictl ps --name etcd -q</code> trống hẳn trước khi <code>mv</code>."
    ],
    [
     "Renaming <code>/var/lib/etcd</code> triggered etcd GC to wipe non-system namespaces; run <code>etcdctl defrag</code> before moving <code>etcd.yaml</code> to preserve the cluster ID.",
     "Đổi tên <code>/var/lib/etcd</code> kích hoạt GC của etcd xoá hết namespace đội; chạy <code>etcdctl defrag</code> trước khi dời <code>etcd.yaml</code> để giữ cluster ID."
    ],
    [
     "<code>kube-apiserver</code> fell back to a read-only cache showing system namespaces; wait for <code>/readyz</code> to fail before restoring <code>etcd.yaml</code>.",
     "<code>kube-apiserver</code> rơi về bộ đệm chỉ đọc chỉ hiện namespace hệ thống; cần chờ <code>/readyz</code> báo lỗi trước khi chép lại <code>etcd.yaml</code>."
    ],
    [
     "Moving <code>etcd.yaml</code> out of <code>/etc/kubernetes/manifests</code> does not stop etcd; run <code>systemctl stop containerd</code> first so etcd releases the directory.",
     "Dời <code>etcd.yaml</code> khỏi <code>/etc/kubernetes/manifests</code> không dừng etcd; phải chạy <code>systemctl stop containerd</code> trước để etcd nhả thư mục."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When <code>etcd</code> starts with an empty <code>/var/lib/etcd</code> and a single-member <code>--initial-cluster</code>, it bootstraps a brand-new empty cluster with a fresh cluster ID, and <code>kube-apiserver</code> bootstraps default system namespaces (using <code>super-admin.conf</code> with <code>system:masters</code> succeeds, whereas <code>admin.conf</code> would get <code>Forbidden</code> on kubeadm 1.29+ once the <code>kubeadm:cluster-admins</code> ClusterRoleBinding is lost). Also, moving <code>etcd.yaml</code> triggers an asynchronous stop by kubelet, so you must wait until <code>sudo crictl ps --name etcd -q</code> is empty before renaming <code>/var/lib/etcd</code> so the exiting etcd process does not keep writing through open file descriptors into <code>/var/lib/etcd.gameday</code>; actual recovery then requires restoring a verified snapshot into a new data directory before starting etcd.",
   "gtVi": "Khi <code>etcd</code> khởi động gặp <code>/var/lib/etcd</code> trống với <code>--initial-cluster</code> một thành viên, nó khởi tạo một cụm mới tinh có cluster ID mới và <code>kube-apiserver</code> tự tạo lại các namespace hệ thống mặc định (dùng <code>super-admin.conf</code> thuộc nhóm <code>system:masters</code> chạy được, còn <code>admin.conf</code> sẽ bị <code>Forbidden</code> từ kubeadm 1.29 vì ClusterRoleBinding <code>kubeadm:cluster-admins</code> cũng mất theo etcd). Ngoài ra, dời <code>etcd.yaml</code> chỉ báo kubelet dừng bất đồng bộ, nên phải chờ <code>sudo crictl ps --name etcd -q</code> trống hẳn trước khi đổi tên <code>/var/lib/etcd</code> để tiến trình etcd cũ không tiếp tục ghi qua file descriptor vào <code>/var/lib/etcd.gameday</code>; còn để khôi phục dữ liệu thật thì phải restore snapshot hợp lệ vào thư mục mới trước khi cho etcd chạy lại."
  },
  {
   "ch": 13,
   "nguon": "cka-13-4-ban-giao",
   "en": "An engineer drafts a certificate-renewal runbook for a 3-control-plane HA <code>kubeadm</code> cluster (<code>cp1</code>, <code>cp2</code>, <code>cp3</code>):<pre><code>1. sudo cp -a /etc/kubernetes/pki /root/k8s-bak/\n2. On cp1 only: sudo kubeadm certs renew all  # assuming etcd syncs to cp2, cp3\n3. Restart control-plane static pods on cp1\n4. Rollback (run as non-root ops): sudo cp -a /root/k8s-bak/*.conf /etc/kubernetes/</code></pre>Which TWO operational flaws in this runbook will break renewal or rollback? (Choose TWO)",
   "vi": "Một kỹ sư soạn runbook gia hạn chứng chỉ cho cụm HA 3 control plane (<code>cp1</code>, <code>cp2</code>, <code>cp3</code>):<pre><code>1. sudo cp -a /etc/kubernetes/pki /root/k8s-bak/\n2. Chỉ trên cp1: sudo kubeadm certs renew all  # tưởng etcd đồng bộ sang cp2, cp3\n3. Khởi động lại các static pod control plane trên cp1\n4. Quay lui (chạy bằng user thường ops): sudo cp -a /root/k8s-bak/*.conf /etc/kubernetes/</code></pre>HAI lỗi vận hành nào trong runbook này sẽ làm hỏng bước gia hạn hoặc quay lui? (Chọn HAI)",
   "pa": [
    [
     "<code>kubeadm certs renew all</code> updates only local host files (etcd does not sync them), so it must run sequentially on <code>cp1</code>, <code>cp2</code>, and <code>cp3</code>.",
     "<code>kubeadm certs renew all</code> chỉ cập nhật tệp cục bộ (etcd không đồng bộ sang máy khác), nên phải chạy tuần tự trên từng máy <code>cp1</code>, <code>cp2</code>, <code>cp3</code>."
    ],
    [
     "Step 1 omits <code>/etc/kubernetes/*.conf</code> (breaking step 4 even as root), and even once backed up, <code>ops</code>'s non-root shell cannot read <code>/root</code> to expand <code>*.conf</code> before <code>sudo</code>.",
     "Bước 1 bỏ sót <code>/etc/kubernetes/*.conf</code> (bước 4 lỗi kể cả bằng root), và dù đã sao lưu thì shell thường của <code>ops</code> vẫn không đọc được <code>/root</code> để mở <code>*.conf</code> trước <code>sudo</code>."
    ],
    [
     "<code>kubeadm certs renew all</code> also regenerates the cluster root CA (<code>ca.crt</code>), which immediately breaks every worker node's kubelet trust unless all workers are re-joined.",
     "<code>kubeadm certs renew all</code> tạo lại luôn chứng chỉ gốc CA (<code>ca.crt</code>), làm mất tin cậy toàn bộ kubelet trên các worker trừ khi join lại hết các worker."
    ],
    [
     "<code>kubeadm certs renew all</code> overwrites <code>kubelet.conf</code> on every control plane and disables automatic kubelet client certificate rotation until <code>kubeadm join</code> is re-run.",
     "<code>kubeadm certs renew all</code> ghi đè <code>kubelet.conf</code> trên các control plane và tắt luôn cơ chế tự xoay chứng chỉ client của kubelet cho tới khi chạy lại <code>kubeadm join</code>."
    ],
    [
     "Restarting control-plane static Pods in step 3 is unnecessary because <code>kube-apiserver</code> hot-reloads renewed leaf certificates and <code>*.conf</code> files from disk automatically within 20 seconds.",
     "Bước 3 khởi động lại các static Pod control plane là thừa vì <code>kube-apiserver</code> tự nạp nóng mọi chứng chỉ lá và tệp <code>*.conf</code> mới từ đĩa sau 20 giây."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Certificates and kubeconfig files live on each control plane's local disk—etcd does not replicate <code>/etc/kubernetes/</code>—so HA renewal must be performed one control plane at a time. In addition, <code>renew all</code> rewrites both <code>pki/</code> and <code>/etc/kubernetes/*.conf</code> (omitting <code>*.conf</code> in step 1 breaks step 4 even as root, so back up all of <code>/etc/kubernetes</code>), and even after backing them up, non-root <code>ops</code> cannot read <code>/root</code> to expand <code>*.conf</code> before <code>sudo</code>, so rollback must wrap the glob in <code>sudo sh -c '...'</code>. <code>renew all</code> never rotates the 10-year CA or <code>kubelet.conf</code>, and control-plane static Pods must be restarted to load renewed certs.",
   "gtVi": "Chứng chỉ và các tệp kubeconfig nằm trên đĩa cục bộ của từng control plane—etcd không đồng bộ <code>/etc/kubernetes/</code>—nên cụm HA phải gia hạn tuần tự từng máy một. Ngoài ra <code>renew all</code> ghi đè cả <code>pki/</code> lẫn <code>/etc/kubernetes/*.conf</code> nên bước 1 bỏ sót <code>*.conf</code> làm bước 4 lỗi kể cả khi chạy bằng root (phải sao lưu trọn <code>/etc/kubernetes</code>); kể cả khi đã sao lưu đủ, user thường <code>ops</code> không đọc được <code>/root</code> nên shell không mở rộng được <code>*.conf</code> trước <code>sudo</code> và phải bọc trong <code>sudo sh -c '...'</code>. Lệnh <code>renew all</code> không đụng CA 10 năm hay <code>kubelet.conf</code>, và các static Pod control plane bắt buộc phải khởi động lại để nạp chứng chỉ mới."
  }
 ],
 "lap_trinh": []
});
