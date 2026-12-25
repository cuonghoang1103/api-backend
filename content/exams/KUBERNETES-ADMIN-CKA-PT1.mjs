/**
 * Kubernetes Administration (CKA): đề PT1. Soạn 25/12/2026 từ bài học của khoá (chương 0 tới 4), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/KUBERNETES-ADMIN-CKA-PT1.mjs --apply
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
 "loai": "PT",
 "thuTu": 1,
 "ma": "PT1",
 "tu": 0,
 "den": 4,
 "tenEn": "Kubernetes Cluster Architecture, kubeadm Bootstrap, Upgrades & etcd",
 "tenVi": "Kiến trúc cụm Kubernetes, dựng cụm kubeadm, nâng cấp và vận hành etcd",
 "moTaEn": "Covers cluster control-plane internals, kubeadm installation and HA setup, version-skew rules, safe node upgrades and draining, and etcd operations from backup to disaster recovery. Includes 24 scenario-based multiple-choice questions and 2 Bash operational scripting tasks.",
 "moTaVi": "Bao phủ kiến trúc control plane, dựng cụm và cấu hình HA bằng kubeadm, chính sách lệch phiên bản, nâng cấp và bảo trì node an toàn, cùng vận hành, sao lưu và khôi phục etcd. Gồm 24 câu trắc nghiệm tình huống và 2 bài lập trình Bash xử lý tác vụ trực vận hành.",
 "cau": [
  {
   "ch": 0,
   "nguon": "cka-0-8-bat-dau-tai-day",
   "en": "A software team migrates from a self-hosted <code>kubeadm</code> cluster to a managed Kubernetes service. They propose stopping quarterly upgrade testing, RBAC reviews, and workload scheduling audits because \"the cloud provider manages the cluster now.\" Which responsibilities STILL belong to the team? (Choose TWO)",
   "vi": "Một đội phần mềm chuyển từ cụm <code>kubeadm</code> tự host sang dịch vụ Kubernetes managed. Họ đề xuất dừng kiểm thử nâng cấp định kỳ, rà soát RBAC và kiểm tra lập lịch workload vì \"nhà cung cấp đã lo cụm\". Những việc nào VẪN thuộc trách nhiệm của đội? (Chọn HAI)",
   "pa": [
    [
     "Deciding when to upgrade cluster versions and verifying app and add-on compatibility beforehand.",
     "Quyết định thời điểm nâng cấp phiên bản cụm và kiểm tra độ tương thích ứng dụng cùng add-on."
    ],
    [
     "Configuring and auditing RBAC roles, ResourceQuotas, LimitRanges, and NetworkPolicies.",
     "Cấu hình và rà soát các luật RBAC, ResourceQuota, LimitRange và NetworkPolicy trong cụm."
    ],
    [
     "Renewing <code>kube-apiserver</code> serving TLS certificates and restarting control-plane static Pods.",
     "Gia hạn chứng chỉ phục vụ TLS của <code>kube-apiserver</code> và khởi động lại static Pod control plane."
    ],
    [
     "Running <code>etcdctl snapshot save</code> timers on control-plane nodes and rehearsing etcd quorum recovery.",
     "Cài bộ hẹn giờ chạy <code>etcdctl snapshot save</code> trên control plane và diễn tập khôi phục quorum etcd."
    ],
    [
     "Editing <code>kube-scheduler</code> flags inside <code>/etc/kubernetes/manifests</code> on control-plane hosts.",
     "Sửa cờ chạy của <code>kube-scheduler</code> trong thư mục <code>/etc/kubernetes/manifests</code> trên máy control plane."
    ]
   ],
   "so_dung": 2,
   "gtEn": "In managed Kubernetes, the provider operates control-plane components, certificates, and etcd, while the team still owns version upgrade timing, application/add-on compatibility, and cluster policies such as RBAC, quotas, and NetworkPolicies. Renewing control-plane certificates or taking etcd snapshots is tempting to pick because they are critical cluster tasks, but those belong to the provider on managed clusters.",
   "gtVi": "Với Kubernetes managed, nhà cung cấp vận hành control plane, chứng chỉ control plane và etcd, còn đội vẫn chịu trách nhiệm quyết định lịch nâng cấp, kiểm tương thích ứng dụng/add-on và thiết lập chính sách như RBAC, quota, NetworkPolicy. Gia hạn chứng chỉ control plane hay chụp snapshot etcd rất dễ chọn nhầm vì đó là việc sống còn của cụm, nhưng trên cụm managed chúng thuộc phần nhà cung cấp lo."
  },
  {
   "ch": 0,
   "nguon": "cka-0-9-bat-dau-khi-khong-co",
   "en": "A developer argues that backing up etcd is redundant because every Deployment and Service YAML lives in Git, so after a total etcd loss the team can just rebuild the cluster and run <code>kubectl apply -f</code>. Which statement best explains why Git alone cannot replace etcd snapshots?",
   "vi": "Một lập trình viên cho rằng không cần sao lưu etcd vì mọi YAML của Deployment và Service đã có trong Git; nếu mất etcd thì dựng cụm mới rồi chạy <code>kubectl apply -f</code> là xong. Nhận định nào giải thích đúng nhất vì sao Git không thay thế được snapshot etcd?",
   "pa": [
    [
     "Imperative Secrets, ad-hoc RoleBindings, PV-to-PVC bindings, and CRD runtime state live only in etcd.",
     "Các Secret tạo tay, RoleBinding tạo lệnh, mối gắn PV-PVC và trạng thái CRD chỉ nằm trong etcd."
    ],
    [
     "Git manifests fail to apply on a rebuilt cluster once the etcd global revision counter resets back to one.",
     "Manifest từ Git sẽ bị từ chối khi áp lên cụm dựng lại vì bộ đếm revision của etcd quay về một."
    ],
    [
     "Every running container on worker nodes is killed immediately by kubelet the moment etcd becomes unreachable.",
     "Mọi container đang chạy trên worker đều bị kubelet dừng ngay lập tức khi etcd không còn truy cập được."
    ],
    [
     "<code>kubeadm init</code> refuses to bootstrap a new control plane unless an earlier etcd snapshot file is supplied.",
     "<code>kubeadm init</code> từ chối khởi tạo control plane mới nếu bạn không truyền vào một tệp snapshot etcd cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Git holds your declared application blueprints, whereas etcd holds the cluster's live state, including imperatively created Secrets, ad-hoc RoleBindings, dynamic PV-to-PVC bindings, and CRD objects. Assuming running containers die instantly is a common misconception: kubelet keeps existing containers running while the control plane is down.",
   "gtVi": "Git chỉ giữ bản vẽ khai báo, còn etcd lưu toàn bộ hiện trạng cụm gồm Secret và RoleBinding tạo bằng lệnh imperative, liên kết PV-PVC và dữ liệu CRD. Cho rằng container đang chạy trên worker chết ngay là hiểu nhầm phổ biến: kubelet vẫn giữ các container đang chạy khi control plane gặp sự cố."
  },
  {
   "ch": 0,
   "nguon": "cka-0-1-lab",
   "en": "You want to rehearse disabling swap in <code>/etc/fstab</code>, persisting the <code>br_netfilter</code> kernel module across reboots, upgrading <code>kubelet</code> via <code>apt</code>, and recovering from a node reboot. Why is a multi-node <code>kind</code> cluster unsuitable for these drills?",
   "vi": "Bạn muốn luyện tắt swap bền trong <code>/etc/fstab</code>, nạp bền module nhân <code>br_netfilter</code> qua lần khởi động lại, nâng gói <code>kubelet</code> bằng <code>apt</code> và thử reboot node. Vì sao cụm <code>kind</code> nhiều node không phù hợp cho các bài luyện này?",
   "pa": [
    [
     "Each <code>kind</code> node is a container sharing the host kernel, hiding real swap, kernel module, and OS reboot behavior.",
     "Mỗi node <code>kind</code> là container dùng chung nhân với máy chủ, che đi swap, module nhân và việc khởi động lại máy."
    ],
    [
     "A <code>kind</code> cluster supports only a single control-plane container and cannot add worker nodes for scheduling tests.",
     "Cụm <code>kind</code> chỉ chạy được đúng một container control plane và không thể thêm worker để thử lập lịch."
    ],
    [
     "Control-plane components in <code>kind</code> do not run as static Pods under <code>/etc/kubernetes/manifests</code>.",
     "Các thành phần control plane trong <code>kind</code> không chạy dạng static Pod trong thư mục <code>/etc/kubernetes/manifests</code>."
    ],
    [
     "<code>kind</code> replaces <code>kube-apiserver</code> with a lightweight simulator that skips RBAC and ResourceQuota checks.",
     "<code>kind</code> thay <code>kube-apiserver</code> bằng trình giả lập nhẹ nên bỏ qua kiểm tra RBAC và ResourceQuota."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kind</code> runs each node as a Docker container sharing the host Linux kernel, so OS-level tasks like swap, kernel modules, package upgrades, and machine reboots require real VMs. Saying <code>kind</code> lacks static Pods is wrong: <code>kind</code> actually uses <code>kubeadm</code> internally and keeps manifests in <code>/etc/kubernetes/manifests</code>, which makes it great for API and manifest drills.",
   "gtVi": "<code>kind</code> chạy mỗi node như một container Docker dùng chung nhân Linux với máy chủ, nên các thao tác tầng hệ điều hành như swap, module nhân, nâng gói <code>apt</code> và reboot cần máy ảo thật. Nói <code>kind</code> không có static Pod là sai vì bên trong nó vẫn dùng <code>kubeadm</code> và có <code>/etc/kubernetes/manifests</code>, rất hợp cho bài tập tầng API."
  },
  {
   "ch": 0,
   "nguon": "cka-0-1-lab",
   "en": "On three VirtualBox VMs (<code>cp1</code>, <code>w1</code>, <code>w2</code>), each VM has a NAT interface carrying <code>10.0.2.15</code> and a private-network interface in <code>192.168.56.10</code>–<code>12</code>. After running <code>kubeadm init</code> and <code>join</code> with default network detection, <code>kubectl get nodes -o wide</code> shows <code>INTERNAL-IP</code> as <code>10.0.2.15</code> on all three nodes and cross-node Pod traffic fails. What is the right fix?",
   "vi": "Trên ba máy ảo VirtualBox (<code>cp1</code>, <code>w1</code>, <code>w2</code>), mỗi máy có card NAT mang cùng IP <code>10.0.2.15</code> và card mạng riêng <code>192.168.56.10</code>–<code>12</code>. Sau khi chạy <code>kubeadm init</code> và <code>join</code> để tự dò mạng, cột <code>INTERNAL-IP</code> của cả ba node đều là <code>10.0.2.15</code> và Pod khác node không gọi được nhau. Cách sửa đúng là gì?",
   "pa": [
    [
     "Pin <code>--apiserver-advertise-address</code>, set <code>--node-ip</code> per kubelet, and point CNI to <code>NodeInternalIP</code>.",
     "Ghim <code>--apiserver-advertise-address</code>, đặt <code>--node-ip</code> cho từng kubelet và hướng CNI dùng <code>NodeInternalIP</code>."
    ],
    [
     "Remove the private-network adapter from all three VMs so every node communicates strictly through the <code>10.0.2.15</code> NAT card.",
     "Gỡ bỏ card mạng riêng trên cả ba máy ảo để mọi node chỉ giao tiếp với nhau qua card NAT <code>10.0.2.15</code>."
    ],
    [
     "Re-initialize with <code>--pod-network-cidr=10.0.2.0/24</code> so the CNI assigns Pod IPs from the same subnet as VirtualBox NAT.",
     "Chạy lại init với <code>--pod-network-cidr=10.0.2.0/24</code> để CNI cấp IP Pod trong cùng dải mạng NAT của VirtualBox."
    ],
    [
     "Map <code>cp1</code>, <code>w1</code>, and <code>w2</code> to <code>10.0.2.15</code> inside <code>/etc/hosts</code> on all machines so kubelet resolves peers consistently.",
     "Ánh xạ cả <code>cp1</code>, <code>w1</code> và <code>w2</code> về <code>10.0.2.15</code> trong <code>/etc/hosts</code> của ba máy để kubelet phân giải tên đồng nhất."
    ]
   ],
   "so_dung": 1,
   "gtEn": "VirtualBox assigns the same <code>10.0.2.15</code> NAT address to every VM, so auto-detection makes all nodes advertise identical unreachable IPs. Pinning <code>--apiserver-advertise-address</code>, kubelet's <code>--node-ip</code> (via <code>/etc/default/kubelet</code>), and CNI node IP detection to the unique <code>192.168.56.x</code> interface fixes peer routing; putting Pods into <code>10.0.2.0/24</code> would cause a CIDR overlap and still leave node IPs duplicated.",
   "gtVi": "VirtualBox cấp cùng IP NAT <code>10.0.2.15</code> cho mọi máy ảo, nên để tự dò sẽ làm cả ba node quảng bá cùng một địa chỉ không thông nhau. Chỉ định rõ <code>--apiserver-advertise-address</code>, cờ <code>--node-ip</code> cho từng kubelet và hướng CNI dùng IP của card <code>192.168.56.x</code> sẽ giải quyết triệt để; đổi Pod CIDR thành <code>10.0.2.0/24</code> vừa gây đè dải vừa không sửa việc trùng IP node."
  },
  {
   "ch": 1,
   "nguon": "cka-1-2-apiserver",
   "en": "User <code>dev-a</code> has a valid client certificate and a <code>RoleBinding</code> granting <code>create</code> on <code>pods</code> only in namespace <code>payments</code>. Namespace <code>paymnts</code> does not exist. Both <code>dev-a</code> and a <code>cluster-admin</code> run:<pre><code>kubectl run test-api --image=nginx:1.27 -n paymnts</code></pre>What HTTP status codes do they receive, and why?",
   "vi": "Người dùng <code>dev-a</code> có chứng chỉ client hợp lệ và có <code>RoleBinding</code> cho phép <code>create</code> tài nguyên <code>pods</code> chỉ trong namespace <code>payments</code>. Namespace <code>paymnts</code> không tồn tại. Cả <code>dev-a</code> lẫn một <code>cluster-admin</code> cùng chạy:<pre><code>kubectl run test-api --image=nginx:1.27 -n paymnts</code></pre>Họ nhận mã lỗi HTTP nào và vì sao?",
   "pa": [
    [
     "<code>dev-a</code> receives <code>403 Forbidden</code> from RBAC, while <code>cluster-admin</code> receives <code>404 Not Found</code> from <code>NamespaceLifecycle</code>.",
     "<code>dev-a</code> nhận <code>403 Forbidden</code> từ RBAC, còn <code>cluster-admin</code> nhận <code>404 Not Found</code> từ plugin <code>NamespaceLifecycle</code>."
    ],
    [
     "Both receive <code>404 Not Found</code> because <code>kube-apiserver</code> verifies that the target namespace exists before running RBAC.",
     "Cả hai nhận <code>404 Not Found</code> vì <code>kube-apiserver</code> kiểm tra sự tồn tại của namespace trước khi chạy phân quyền RBAC."
    ],
    [
     "Both receive <code>403 Forbidden</code> because <code>NamespaceLifecycle</code> always returns <code>403</code> to avoid leaking missing namespace names.",
     "Cả hai nhận <code>403 Forbidden</code> vì <code>NamespaceLifecycle</code> luôn trả <code>403</code> để không làm lộ danh sách namespace."
    ],
    [
     "<code>dev-a</code> receives <code>401 Unauthorized</code> for an unknown scope, while <code>cluster-admin</code> receives <code>422 Invalid</code> from schema checks.",
     "<code>dev-a</code> nhận <code>401 Unauthorized</code> do sai phạm vi, còn <code>cluster-admin</code> nhận <code>422 Invalid</code> ở bước kiểm schema."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In the <code>kube-apiserver</code> request pipeline, authorization (stage 2) runs before admission controllers such as <code>NamespaceLifecycle</code> (stage 3). Therefore <code>dev-a</code> is rejected with <code>403</code> for lacking rights in <code>paymnts</code>, whereas <code>cluster-admin</code> passes RBAC and then hits <code>404</code> in admission. Answering <code>404</code> for both is a common mistake that reverses authorization and admission order.",
   "gtVi": "Trong dây chuyền của <code>kube-apiserver</code>, phân quyền (chặng 2) chạy trước admission như <code>NamespaceLifecycle</code> (chặng 3). Do đó <code>dev-a</code> bị chặn bằng <code>403</code> vì không có quyền ở <code>paymnts</code>, còn <code>cluster-admin</code> qua được RBAC rồi mới gặp <code>404</code> ở admission. Nghĩ cả hai đều nhận <code>404</code> là lỗi hay gặp do đảo ngược thứ tự hai chặng này."
  },
  {
   "ch": 1,
   "nguon": "cka-1-2-apiserver",
   "en": "An engineer edits <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on <code>cp1</code> as shown below, and confirms <code>/opt/pki/apiserver.key</code> exists on the host:<pre><code>command:\n  - kube-apiserver\n  - --secure-port=6443\n  - --tls-private-key-file=/opt/pki/apiserver.key\n  - --client-ca-file=/etc/kubernetes/pki/ca.crt\nvolumeMounts:\n  - name: k8s-certs\n    mountPath: /etc/kubernetes/pki\n    readOnly: true</code></pre>Seconds later, <code>kubectl get nodes</code> returns <code>connection refused</code>. What is the cause, and how do you inspect the failure?",
   "vi": "Một kỹ sư sửa <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên <code>cp1</code> như dưới và đã kiểm thấy tệp <code>/opt/pki/apiserver.key</code> có thật trên máy chủ:<pre><code>command:\n  - kube-apiserver\n  - --secure-port=6443\n  - --tls-private-key-file=/opt/pki/apiserver.key\n  - --client-ca-file=/etc/kubernetes/pki/ca.crt\nvolumeMounts:\n  - name: k8s-certs\n    mountPath: /etc/kubernetes/pki\n    readOnly: true</code></pre>Vài giây sau, <code>kubectl get nodes</code> báo <code>connection refused</code>. Nguyên nhân là gì và bạn kiểm lỗi bằng lệnh nào?",
   "pa": [
    [
     "<code>/opt/pki</code> is not mounted into the container, so <code>kube-apiserver</code> exits on startup; inspect via <code>crictl ps -a</code> and <code>crictl logs</code>.",
     "Thư mục <code>/opt/pki</code> chưa được mount vào container nên <code>kube-apiserver</code> thoát ngay; kiểm bằng <code>crictl ps -a</code> và <code>crictl logs</code>."
    ],
    [
     "<code>readOnly: true</code> prevents <code>kube-apiserver</code> from reading private keys; set <code>readOnly: false</code> and read <code>kubectl -n kube-system logs</code>.",
     "<code>readOnly: true</code> cản <code>kube-apiserver</code> đọc khoá riêng; đổi thành <code>readOnly: false</code> và xem bằng <code>kubectl -n kube-system logs</code>."
    ],
    [
     "<code>kube-apiserver</code> rejects any private key located outside <code>/etc/kubernetes/pki</code> by policy; verify with <code>kubectl get --raw=/readyz</code>.",
     "<code>kube-apiserver</code> từ chối mọi khoá riêng nằm ngoài <code>/etc/kubernetes/pki</code> theo luật cứng; xác nhận bằng <code>kubectl get --raw=/readyz</code>."
    ],
    [
     "<code>kubelet</code> ignores edits to <code>kube-apiserver.yaml</code> until <code>systemctl restart kubelet</code> is run; inspect with <code>kubectl describe pod</code>.",
     "<code>kubelet</code> không tự áp bản sửa <code>kube-apiserver.yaml</code> cho tới khi chạy <code>systemctl restart kubelet</code>; xem bằng <code>kubectl describe pod</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Even though <code>/opt/pki/apiserver.key</code> exists on the host, the container only mounts <code>/etc/kubernetes/pki</code>, so the path does not exist inside the container and <code>kube-apiserver</code> fails to start. Because the API server is down, any <code>kubectl</code> command fails; you must bypass it on <code>cp1</code> using <code>crictl ps -a</code> and <code>crictl logs</code> (or <code>journalctl -u kubelet</code>).",
   "gtVi": "Dù <code>/opt/pki/apiserver.key</code> tồn tại trên máy chủ, container chỉ mount <code>/etc/kubernetes/pki</code> nên bên trong container không thấy tệp và <code>kube-apiserver</code> thoát ngay. Khi apiserver đã chết thì mọi lệnh <code>kubectl</code> đều vô hiệu; bạn phải đi vòng ngay trên <code>cp1</code> bằng <code>crictl ps -a</code> và <code>crictl logs</code> (hoặc <code>journalctl -u kubelet</code>)."
  },
  {
   "ch": 1,
   "nguon": "cka-1-3-etcd",
   "en": "A production cluster with 3 etcd members shows slow <code>kubectl apply</code> writes and frequent leader elections. A teammate proposes expanding etcd from 3 to 7 members to \"spread write throughput across more nodes.\" Why will this hurt write latency instead, and what should you check first?",
   "vi": "Một cụm production có 3 thành viên etcd đang ghi <code>kubectl apply</code> rất chậm và hay đổi leader. Một đồng đội đề xuất tăng etcd từ 3 lên 7 thành viên để \"chia tải ghi ra nhiều máy hơn\". Vì sao cách này lại làm ghi chậm hơn, và bạn nên kiểm gì trước?",
   "pa": [
    [
     "One Raft leader handles all writes and must await a larger quorum (4 instead of 2); measure disk <code>fsync</code> and peer network RTT first.",
     "Chỉ một leader Raft nhận ghi và phải chờ quorum lớn hơn (4 thay vì 2); cần đo độ trễ <code>fsync</code> đĩa và độ trễ mạng peer trước."
    ],
    [
     "Raft forbids clusters larger than 5 members, so adding a 6th and 7th member crashes etcd; switch to 4 members to balance load safely.",
     "Raft cấm cụm lớn hơn 5 thành viên nên thêm máy thứ 6 và 7 sẽ làm sập etcd; hãy đổi sang 4 thành viên để cân bằng tải an toàn."
    ],
    [
     "Expanding to 7 members improves write speed only if <code>kube-apiserver</code> sends write requests to followers using <code>--consistency=s</code>.",
     "Tăng lên 7 thành viên chỉ giúp tăng tốc ghi nếu <code>kube-apiserver</code> gửi lệnh ghi thẳng sang follower kèm cờ <code>--consistency=s</code>."
    ],
    [
     "Every extra etcd member doubles the size of each Raft WAL entry on disk; increase <code>--snapshot-count</code> before adding nodes.",
     "Mỗi thành viên etcd thêm vào làm kích thước từng mục WAL trên đĩa tăng gấp đôi; cần tăng <code>--snapshot-count</code> trước khi thêm máy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In etcd Raft, a single leader processes all writes and must replicate each write to a majority quorum before committing, so growing from 3 members (quorum 2) to 7 (quorum 4) adds replication wait rather than parallel write capacity. Slow writes and frequent elections typically point to slow disk WAL <code>fsync</code> or high peer network latency. Choosing 4 members is also wrong because 4 has the same fault tolerance as 3 (1 failure) while raising quorum to 3.",
   "gtVi": "Trong Raft của etcd, chỉ duy nhất một leader nhận ghi và phải chờ đa số quorum xác nhận trước khi commit, nên tăng từ 3 thành viên (quorum 2) lên 7 (quorum 4) làm tăng thời gian chờ chứ không chia tải ghi. Ghi chậm kèm đổi leader liên tục thường do đĩa <code>fsync</code> WAL chậm hoặc mạng giữa các peer kém. Chọn 4 thành viên cũng sai vì chịu mất tối đa vẫn là 1 như 3 nhưng quorum tăng lên 3."
  },
  {
   "ch": 1,
   "nguon": "cka-1-4-scheduler-controller",
   "en": "On a 3-control-plane HA cluster, an operator inspects <code>kube-controller-manager</code> logs on <code>cp2</code>, sees repeated messages about attempting to acquire the leader lease, and edits all three manifests to set <code>--leader-elect=false</code>. What happens after kubelet restarts the three static Pods?",
   "vi": "Trên cụm HA 3 control plane, một người trực xem log <code>kube-controller-manager</code> ở <code>cp2</code>, thấy nhiều dòng đang chờ giành leader lease, nên sửa cả ba manifest thành <code>--leader-elect=false</code>. Chuyện gì xảy ra sau khi kubelet khởi động lại ba static Pod này?",
   "pa": [
    [
     "All three instances reconcile concurrently, creating duplicate Pods and conflicting writes to <code>kube-apiserver</code>.",
     "Cả ba bản cùng chạy đối soát một lúc, gây tạo thừa Pod và xung đột cập nhật liên tục lên <code>kube-apiserver</code>."
    ],
    [
     "The three instances fall back to Raft leader election over port <code>10257</code> without using a <code>Lease</code> object.",
     "Cả ba bản tự chuyển sang bầu leader bằng Raft qua cổng <code>10257</code> mà không cần đối tượng <code>Lease</code>."
    ],
    [
     "Only <code>cp1</code> remains active because <code>kube-apiserver</code> drops reconcile writes from standby nodes.",
     "Chỉ <code>cp1</code> còn hoạt động vì <code>kube-apiserver</code> tự chặn lệnh ghi đối soát từ các máy dự phòng."
    ],
    [
     "All three Pods fail to start because <code>--leader-elect=false</code> is rejected on multi-node clusters.",
     "Cả ba Pod không khởi động vì <code>--leader-elect=false</code> bị từ chối trên cụm nhiều node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Unlike <code>kube-apiserver</code> (active-active), <code>kube-controller-manager</code> and <code>kube-scheduler</code> run active-passive using a <code>Lease</code> in <code>kube-system</code>; seeing standby nodes wait for the lease is normal. Disabling <code>--leader-elect</code> makes all three replicas reconcile at once and fight over the same workloads. Thinking <code>kube-apiserver</code> blocks standby controllers is false because the API server accepts valid authenticated writes from any controller instance.",
   "gtVi": "Khác với <code>kube-apiserver</code> (active-active), <code>kube-controller-manager</code> và <code>kube-scheduler</code> chạy active-passive dựa trên <code>Lease</code> ở <code>kube-system</code>; log chờ giành lease ở máy dự phòng là bình thường. Tắt <code>--leader-elect</code> khiến cả ba bản cùng đối soát và tranh nhau tạo/sửa cùng một workload. Nghĩ <code>kube-apiserver</code> tự chặn bản dự phòng là sai vì apiserver vẫn nhận yêu cầu hợp lệ từ mọi bản."
  },
  {
   "ch": 1,
   "nguon": "cka-1-5-kubelet-cri",
   "en": "You place this manifest into <code>/etc/kubernetes/manifests/probe.yaml</code> on worker <code>w1</code> to run a static Pod:<pre><code>apiVersion: v1\nkind: Pod\nmetadata:\n  name: host-probe\n  namespace: default\nspec:\n  serviceAccountName: ops-sa\n  containers:\n    - name: probe\n      image: busybox:1.36\n      envFrom:\n        - configMapRef:\n            name: probe-cfg</code></pre>Why is this static Pod manifest invalid, and how do control-plane static Pods handle configuration files instead?",
   "vi": "Bạn chép manifest sau vào <code>/etc/kubernetes/manifests/probe.yaml</code> trên worker <code>w1</code> để chạy một static Pod:<pre><code>apiVersion: v1\nkind: Pod\nmetadata:\n  name: host-probe\n  namespace: default\nspec:\n  serviceAccountName: ops-sa\n  containers:\n    - name: probe\n      image: busybox:1.36\n      envFrom:\n        - configMapRef:\n            name: probe-cfg</code></pre>Vì sao manifest static Pod này sai quy tắc, và các static Pod của control plane nạp tệp cấu hình bằng cách nào?",
   "pa": [
    [
     "Static Pods cannot reference API objects like <code>ServiceAccount</code> or <code>ConfigMap</code>; control-plane Pods mount files via <code>hostPath</code>.",
     "Static Pod không tham chiếu được <code>ServiceAccount</code> hay <code>ConfigMap</code>; control plane dùng volume <code>hostPath</code> đọc tệp cục bộ."
    ],
    [
     "Static Pods are restricted to the <code>kube-system</code> namespace; changing <code>namespace: kube-system</code> lets kubelet mount the <code>ConfigMap</code>.",
     "Static Pod chỉ được phép nằm trong namespace <code>kube-system</code>; đổi sang <code>namespace: kube-system</code> là kubelet nạp được <code>ConfigMap</code>."
    ],
    [
     "<code>kubelet</code> requires <code>kind: DaemonSet</code> inside <code>/etc/kubernetes/manifests</code> whenever a manifest uses <code>envFrom</code> or <code>serviceAccountName</code>.",
     "<code>kubelet</code> bắt dùng <code>kind: DaemonSet</code> trong <code>/etc/kubernetes/manifests</code> mỗi khi manifest có <code>envFrom</code> hoặc <code>serviceAccountName</code>."
    ],
    [
     "<code>containerd</code> blocks <code>configMapRef</code> on static Pods unless <code>hostNetwork: true</code> is added so the container can reach <code>kube-apiserver</code>.",
     "<code>containerd</code> chặn <code>configMapRef</code> trên static Pod trừ khi thêm <code>hostNetwork: true</code> để container gọi thẳng tới <code>kube-apiserver</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Static Pods are managed directly by <code>kubelet</code> from local files so they can start even before <code>kube-apiserver</code> exists; therefore they cannot depend on API objects such as <code>ConfigMap</code>, <code>Secret</code>, or <code>ServiceAccount</code>. Control-plane manifests use <code>hostPath</code> volumes (for example <code>/etc/kubernetes/pki</code>) instead. Moving the file to <code>kube-system</code> does not lift this limitation, and <code>kubelet</code> only accepts <code>kind: Pod</code> in <code>staticPodPath</code>.",
   "gtVi": "Static Pod do <code>kubelet</code> tự chạy từ tệp trên đĩa để khởi động được ngay cả khi chưa có <code>kube-apiserver</code>, nên không được tham chiếu các đối tượng API như <code>ConfigMap</code>, <code>Secret</code> hay <code>ServiceAccount</code>. Các manifest control plane khắc phục bằng volume <code>hostPath</code> (như <code>/etc/kubernetes/pki</code>). Đổi namespace sang <code>kube-system</code> không gỡ bỏ giới hạn này, và <code>kubelet</code> chỉ nhận <code>kind: Pod</code> trong <code>staticPodPath</code>."
  },
  {
   "ch": 2,
   "nguon": "cka-2-1-chuan-bi-node",
   "en": "On a <code>kubeadm</code> cluster running Kubernetes <code>v1.37</code>, you join an Ubuntu worker using <code>containerd</code> 1.x with <code>systemd</code> as init after generating <code>/etc/containerd/config.toml</code> via <code>containerd config default</code>. Now <code>kubelet</code> logs report a cgroup driver mismatch (<code>kubelet</code> uses <code>systemd</code>) and Pods become unstable under load. What caused this and how do you fix it?",
   "vi": "Trên cụm <code>kubeadm</code> chạy Kubernetes <code>v1.37</code>, bạn join một worker Ubuntu dùng <code>containerd</code> 1.x với init là <code>systemd</code> sau khi tạo <code>/etc/containerd/config.toml</code> bằng <code>containerd config default</code>. Giờ log <code>kubelet</code> báo lệch cgroup driver (<code>kubelet</code> đang dùng <code>systemd</code>) và Pod bất ổn khi có tải. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "<code>containerd</code> defaults to <code>SystemdCgroup = false</code>; set it to <code>true</code> and restart <code>containerd</code> and <code>kubelet</code>.",
     "<code>containerd</code> mặc định <code>SystemdCgroup = false</code>; đổi thành <code>true</code> rồi khởi động lại <code>containerd</code> và <code>kubelet</code>."
    ],
    [
     "<code>kubeadm</code> defaults <code>kubelet</code> to <code>cgroupfs</code>; switch <code>config.yaml</code> to <code>cgroupfs</code> so both match.",
     "<code>kubeadm</code> mặc định <code>kubelet</code> là <code>cgroupfs</code>; đổi <code>config.yaml</code> sang <code>cgroupfs</code> cho khớp."
    ],
    [
     "<code>SystemdCgroup = true</code> only applies at bootstrap; run <code>kubeadm reset</code> before editing <code>config.toml</code>.",
     "<code>SystemdCgroup = true</code> chỉ ăn lúc dựng cụm; phải chạy <code>kubeadm reset</code> trước khi sửa <code>config.toml</code>."
    ],
    [
     "<code>SystemdCgroup = true</code> breaks on cgroup v2; switch the host kernel from <code>cgroup2fs</code> back to cgroup v1.",
     "<code>SystemdCgroup = true</code> không chạy trên cgroup v2; phải hạ nhân máy chủ từ <code>cgroup2fs</code> về cgroup v1."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Since Kubernetes 1.22, <code>kubeadm</code> configures <code>kubelet</code> with <code>cgroupDriver: systemd</code> by default, whereas <code>containerd config default</code> leaves <code>SystemdCgroup = false</code>. On <code>containerd</code> 2.x, <code>kubelet</code> queries the runtime's cgroup driver via CRI <code>RuntimeConfig</code> and matches it automatically, whereas <code>containerd</code> 1.x does not answer that call (new clusters should use <code>containerd</code> 2.x), so the mismatch occurs. Setting <code>SystemdCgroup = true</code> and restarting <code>containerd</code> and <code>kubelet</code> aligns both on <code>systemd</code>; switching to <code>cgroupfs</code> is discouraged when <code>systemd</code> is init.",
   "gtVi": "Từ Kubernetes 1.22, <code>kubeadm</code> tự đặt <code>cgroupDriver: systemd</code> cho <code>kubelet</code>, trong khi <code>containerd config default</code> lại để <code>SystemdCgroup = false</code>. Với <code>containerd</code> 2.x, <code>kubelet</code> hỏi thẳng driver qua lời gọi CRI <code>RuntimeConfig</code> rồi tự khớp, còn <code>containerd</code> 1.x không hỗ trợ lời gọi này (cụm mới nên dùng <code>containerd</code> 2.x) nên vẫn xảy ra lệch. Đổi <code>SystemdCgroup = true</code> rồi khởi động lại <code>containerd</code> và <code>kubelet</code> sẽ đồng bộ về <code>systemd</code>; chuyển về <code>cgroupfs</code> không được khuyến nghị khi init là <code>systemd</code>."
  },
  {
   "ch": 2,
   "nguon": "cka-2-2-kubeadm-init",
   "en": "A <code>kubeadm init</code> run failed partway through, and you later ran <code>sudo kubeadm reset -f</code> on <code>cp1</code> before re-initializing the cluster with a different CNI plugin. Which items does <code>kubeadm reset</code> NOT clean up automatically? (Choose TWO)",
   "vi": "Một lần <code>kubeadm init</code> lỗi giữa chừng và sau đó bạn chạy <code>sudo kubeadm reset -f</code> trên <code>cp1</code> để dựng lại cụm bằng plugin CNI khác. Những thứ nào <code>kubeadm reset</code> KHÔNG tự động dọn? (Chọn HAI)",
   "pa": [
    [
     "CNI configuration files inside <code>/etc/cni/net.d</code> and <code>kube-proxy</code> iptables/IPVS rules.",
     "Các tệp cấu hình CNI trong <code>/etc/cni/net.d</code> và các luật iptables/IPVS do <code>kube-proxy</code> tạo."
    ],
    [
     "The user kubeconfig directory and file copied to <code>$HOME/.kube/config</code>.",
     "Thư mục và tệp kubeconfig mà bạn đã chép sang <code>$HOME/.kube/config</code>."
    ],
    [
     "The control-plane static Pod manifests under <code>/etc/kubernetes/manifests</code>.",
     "Các tệp manifest static Pod của control plane trong <code>/etc/kubernetes/manifests</code>."
    ],
    [
     "The local stacked etcd data directory under <code>/var/lib/etcd</code>.",
     "Thư mục dữ liệu của etcd cục bộ (stacked) nằm tại <code>/var/lib/etcd</code>."
    ],
    [
     "The cluster PKI certificates and private keys under <code>/etc/kubernetes/pki</code>.",
     "Các chứng chỉ và khoá riêng PKI của cụm trong <code>/etc/kubernetes/pki</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "<code>kubeadm reset</code> removes local state created by <code>kubeadm</code> itself (<code>/etc/kubernetes/pki</code>, <code>/etc/kubernetes/manifests</code>, <code>/etc/kubernetes/*.conf</code>, <code>/var/lib/kubelet</code>, and local <code>/var/lib/etcd</code>), but explicitly leaves <code>/etc/cni/net.d</code>, iptables/IPVS rules, and <code>$HOME/.kube/config</code> for you to clean manually. Forgetting <code>$HOME/.kube/config</code> causes <code>x509: unknown authority</code> after re-init because the new cluster has a new CA.",
   "gtVi": "<code>kubeadm reset</code> dọn các tệp cục bộ do chính <code>kubeadm</code> tạo (<code>/etc/kubernetes/pki</code>, <code>/etc/kubernetes/manifests</code>, <code>/etc/kubernetes/*.conf</code>, <code>/var/lib/kubelet</code> và <code>/var/lib/etcd</code> cục bộ), nhưng giữ nguyên <code>/etc/cni/net.d</code>, luật iptables/IPVS và <code>$HOME/.kube/config</code>. Quên dọn <code>$HOME/.kube/config</code> là nguyên nhân hay gặp gây lỗi <code>x509: unknown authority</code> sau khi init lại cụm mới."
  },
  {
   "ch": 2,
   "nguon": "cka-2-3-cni-dau-tien",
   "en": "You reset a lab worker node that previously ran another CNI, then joined it to a new cluster using Calico. Checking <code>/etc/cni/net.d/</code> shows:<pre><code>05-old-cni.conflist\n10-calico.conflist</code></pre>New Pods scheduled on this node get IPs from the old CIDR and cannot reach Pods on other nodes. Why is this happening and how do you fix it?",
   "vi": "Bạn reset một worker lab từng chạy CNI khác rồi join nó vào cụm mới dùng Calico. Kiểm tra <code>/etc/cni/net.d/</code> thấy hai tệp:<pre><code>05-old-cni.conflist\n10-calico.conflist</code></pre>Pod mới xếp lên node này nhận IP thuộc dải cũ và không gọi được Pod ở node khác. Vì sao và sửa thế nào?",
   "pa": [
    [
     "<code>containerd</code> loads the first CNI config in lexical order (<code>05-old-cni.conflist</code>); remove the stale file and restart <code>containerd</code>.",
     "<code>containerd</code> nạp tệp cấu hình CNI đầu tiên theo thứ tự tên (<code>05-old-cni.conflist</code>); xoá tệp cũ rồi restart <code>containerd</code>."
    ],
    [
     "<code>kubelet</code> merges all <code>.conflist</code> files into one pool; rename <code>10-calico.conflist</code> to <code>99-calico.conflist</code> so it overrides earlier entries.",
     "<code>kubelet</code> gộp mọi tệp <code>.conflist</code> thành một pool; đổi tên <code>10-calico.conflist</code> thành <code>99-calico.conflist</code> để ghi đè tệp trước."
    ],
    [
     "<code>kube-proxy</code> caches old subnet routes inside <code>/etc/cni/net.d/</code>; delete the <code>kube-proxy</code> Pod on this node to regenerate the file.",
     "<code>kube-proxy</code> lưu cache tuyến mạng cũ trong <code>/etc/cni/net.d/</code>; xoá Pod <code>kube-proxy</code> trên node này để nó ghi lại tệp."
    ],
    [
     "<code>containerd</code> always prefers the file with the oldest modification timestamp; run <code>touch /etc/cni/net.d/10-calico.conflist</code> to activate Calico.",
     "<code>containerd</code> luôn ưu tiên tệp có thời gian sửa cũ hơn; chạy <code>touch /etc/cni/net.d/10-calico.conflist</code> để kích hoạt Calico."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Since Kubernetes 1.24, the container runtime (<code>containerd</code>) manages CNI and by default loads only the first config file in lexical order from <code>/etc/cni/net.d</code> (<code>max_conf_num = 1</code>). Because <code>kubeadm reset</code> does not clean <code>/etc/cni/net.d</code>, <code>05-old-cni.conflist</code> sorts ahead of <code>10-calico.conflist</code> and wins; renaming Calico to <code>99-</code> would only push it further back.",
   "gtVi": "Từ Kubernetes 1.24, container runtime (<code>containerd</code>) quản lý CNI và mặc định chỉ nạp tệp đầu tiên theo thứ tự tên trong <code>/etc/cni/net.d</code> (<code>max_conf_num = 1</code>). Do <code>kubeadm reset</code> không dọn <code>/etc/cni/net.d</code>, tệp <code>05-old-cni.conflist</code> đứng trước <code>10-calico.conflist</code> nên thắng; đổi tên Calico sang <code>99-</code> càng làm nó xếp sau."
  },
  {
   "ch": 2,
   "nguon": "cka-2-4-kubeadm-config",
   "en": "You take an old <code>v1beta3</code> configuration file, edit <code>apiVersion</code> to <code>v1beta4</code>, and run <code>kubeadm config validate --config cluster.yaml</code> on Kubernetes v1.37:<pre><code>apiVersion: kubeadm.k8s.io/v1beta4\nkind: ClusterConfiguration\nkubernetesVersion: v1.37.4\napiServer:\n  extraArgs:\n    event-ttl: 2h\n    audit-log-maxage: \"30\"</code></pre>Validation fails. What is wrong and what is the right fix?",
   "vi": "Bạn lấy một tệp cấu hình <code>v1beta3</code> cũ, sửa <code>apiVersion</code> sang <code>v1beta4</code> rồi chạy <code>kubeadm config validate --config cluster.yaml</code> trên Kubernetes v1.37:<pre><code>apiVersion: kubeadm.k8s.io/v1beta4\nkind: ClusterConfiguration\nkubernetesVersion: v1.37.4\napiServer:\n  extraArgs:\n    event-ttl: 2h\n    audit-log-maxage: \"30\"</code></pre>Lệnh kiểm báo lỗi. Tệp sai ở đâu và cách sửa đúng là gì?",
   "pa": [
    [
     "In <code>v1beta4</code>, <code>extraArgs</code> is a list of <code>{name, value}</code> string pairs, not a map; convert each entry and re-validate.",
     "Trong <code>v1beta4</code>, <code>extraArgs</code> là danh sách cặp chuỗi <code>{name, value}</code>, không phải bản đồ; đổi từng mục rồi kiểm lại."
    ],
    [
     "<code>apiServer.extraArgs</code> must be placed under <code>InitConfiguration</code> instead of <code>ClusterConfiguration</code>; move the block there.",
     "<code>apiServer.extraArgs</code> phải đặt trong <code>InitConfiguration</code> thay vì <code>ClusterConfiguration</code>; chuyển khối này sang đó."
    ],
    [
     "<code>audit-log-maxage</code> must be an unquoted integer <code>30</code> instead of a string; remove the quotes and re-run validation.",
     "<code>audit-log-maxage</code> phải là số nguyên <code>30</code> không có dấu nháy thay vì chuỗi; bỏ dấu nháy rồi chạy lại lệnh kiểm."
    ],
    [
     "<code>kubeadm config validate</code> rejects files missing a <code>KubeletConfiguration</code> document; append one while keeping the map.",
     "<code>kubeadm config validate</code> từ chối tệp thiếu tài liệu <code>KubeletConfiguration</code>; thêm vào và giữ nguyên dạng bản đồ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Changing only <code>apiVersion</code> to <code>kubeadm.k8s.io/v1beta4</code> is not enough because <code>v1beta4</code> replaced map-style <code>extraArgs</code> from <code>v1beta3</code> with a structured list of <code>name</code>/<code>value</code> string entries. Converting each entry to <code>- name: ...</code> / <code>value: ...</code> (keeping <code>\"30\"</code> quoted as a string) fixes validation; when migrating an older <code>v1beta3</code> file automatically, use <code>kubeadm config migrate</code> with a <code>kubeadm</code> version that still supports <code>v1beta3</code>. Unquoting <code>\"30\"</code> would introduce a type error, and omitting <code>KubeletConfiguration</code> simply uses defaults.",
   "gtVi": "Chỉ đổi <code>apiVersion</code> sang <code>kubeadm.k8s.io/v1beta4</code> là chưa đủ vì <code>v1beta4</code> đã thay <code>extraArgs</code> dạng bản đồ của <code>v1beta3</code> bằng danh sách các cặp chuỗi <code>name</code>/<code>value</code>. Đổi từng mục sang dạng <code>- name: ...</code> / <code>value: ...</code> (vẫn giữ dấu nháy cho <code>\"30\"</code>) sẽ qua bước kiểm; nếu muốn chuyển tự động tệp <code>v1beta3</code> cũ, hãy dùng <code>kubeadm config migrate</code> trên bản <code>kubeadm</code> còn hỗ trợ <code>v1beta3</code>. Bỏ dấu nháy ở <code>\"30\"</code> sẽ gây sai kiểu, còn thiếu <code>KubeletConfiguration</code> thì kubeadm dùng mặc định."
  },
  {
   "ch": 2,
   "nguon": "cka-2-5-ha-control-plane",
   "en": "Three hours after running <code>kubeadm init --config ha-stacked.yaml --upload-certs</code> on <code>cp1</code>, you run the saved <code>kubeadm join ... --control-plane --certificate-key ...</code> command on <code>cp3</code>. It fails at <code>control-plane-prepare/download-certs</code> even though the bootstrap token still has 21 hours left. Why, and what is the fix?",
   "vi": "Ba giờ sau khi chạy <code>kubeadm init --config ha-stacked.yaml --upload-certs</code> trên <code>cp1</code>, bạn chạy dòng <code>kubeadm join ... --control-plane --certificate-key ...</code> đã lưu trên <code>cp3</code>. Lệnh lỗi ở pha <code>control-plane-prepare/download-certs</code> dù bootstrap token vẫn còn hạn 21 giờ. Vì sao và sửa thế nào?",
   "pa": [
    [
     "<code>kubeadm-certs</code> and its key expire after 2 hours; run <code>kubeadm init phase upload-certs --upload-certs</code> on <code>cp1</code>.",
     "Secret <code>kubeadm-certs</code> và khoá hết hạn sau 2 giờ; chạy <code>kubeadm init phase upload-certs --upload-certs</code> trên <code>cp1</code>."
    ],
    [
     "Control-plane join tokens expire after 2 hours; run <code>kubeadm token create --print-join-command</code> and keep using the original certificate key.",
     "Token join cho control plane chỉ sống 2 giờ; chạy <code>kubeadm token create --print-join-command</code> và giữ nguyên certificate key cũ."
    ],
    [
     "The <code>kubeadm-certs</code> Secret is deleted immediately after <code>cp2</code> joins; <code>cp3</code> must copy all of <code>/etc/kubernetes/pki</code> manually via <code>scp</code>.",
     "Secret <code>kubeadm-certs</code> bị xoá ngay sau khi <code>cp2</code> join xong; với <code>cp3</code> bắt buộc chép tay toàn bộ <code>/etc/kubernetes/pki</code> bằng <code>scp</code>."
    ],
    [
     "<code>--upload-certs</code> only works when <code>etcd.external</code> is configured; stacked clusters require re-running <code>kubeadm init</code> on <code>cp1</code>.",
     "<code>--upload-certs</code> chỉ dùng được khi cấu hình <code>etcd.external</code>; cụm etcd chung node phải chạy lại <code>kubeadm init</code> trên <code>cp1</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For security, the encrypted <code>kubeadm-certs</code> Secret uploaded by <code>--upload-certs</code> automatically expires after 2 hours, whereas default bootstrap tokens live 24 hours. Re-uploading with <code>kubeadm init phase upload-certs --upload-certs</code> generates a fresh certificate key without touching the cluster. Creating only a new token will still fail because the Secret holding the shared CA keys is already gone.",
   "gtVi": "Vì lý do bảo mật, Secret mã hoá <code>kubeadm-certs</code> do <code>--upload-certs</code> tải lên tự hết hạn sau 2 giờ, trong khi bootstrap token mặc định sống 24 giờ. Chạy lại <code>kubeadm init phase upload-certs --upload-certs</code> trên <code>cp1</code> sẽ tải lại và in certificate key mới. Chỉ tạo token mới vẫn sẽ lỗi vì Secret chứa khoá CA chung đã bị xoá."
  },
  {
   "ch": 3,
   "nguon": "cka-3-1-lech-phien-ban",
   "en": "During an HA rolling upgrade from <code>1.36.8</code> to <code>1.37.4</code>, <code>cp1</code> is running <code>kube-apiserver</code> <code>1.37.4</code> while <code>cp2</code> and <code>cp3</code> are still on <code>1.36.8</code>. All clients talk through the shared load balancer. Which component version violates the Version Skew Policy right now?",
   "vi": "Trong lúc nâng cấp cuốn chiếu cụm HA từ <code>1.36.8</code> lên <code>1.37.4</code>, <code>kube-apiserver</code> trên <code>cp1</code> đã ở <code>1.37.4</code> còn <code>cp2</code> và <code>cp3</code> vẫn ở <code>1.36.8</code>. Mọi thành phần đều gọi qua load balancer chung. Phiên bản nào sau đây đang VI PHẠM chính sách lệch phiên bản?",
   "pa": [
    [
     "<code>kube-controller-manager</code> at <code>1.37.4</code>, because it can reach a <code>1.36.8</code> <code>kube-apiserver</code> through the shared LB.",
     "<code>kube-controller-manager</code> ở bản <code>1.37.4</code>, vì nó có thể gọi trúng <code>kube-apiserver</code> <code>1.36.8</code> qua LB chung."
    ],
    [
     "<code>kubectl</code> on the operator's workstation at <code>1.37.4</code>, because <code>kubectl</code> must stay equal to the oldest <code>kube-apiserver</code>.",
     "<code>kubectl</code> trên máy người vận hành ở bản <code>1.37.4</code>, vì <code>kubectl</code> phải bằng đúng bản <code>kube-apiserver</code> cũ nhất."
    ],
    [
     "<code>kubelet</code> on worker <code>w2</code> still at <code>1.35.12</code>, because HA upgrades require every worker to be within 1 minor of <code>1.37</code>.",
     "<code>kubelet</code> trên worker <code>w2</code> vẫn ở <code>1.35.12</code>, vì khi nâng HA mọi worker phải nằm trong khoảng 1 minor so với <code>1.37</code>."
    ],
    [
     "<code>kube-apiserver</code> on <code>cp1</code> at <code>1.37.4</code> alongside <code>cp2</code> at <code>1.36.8</code>, because HA API servers cannot differ by 1 minor.",
     "<code>kube-apiserver</code> ở <code>cp1</code> là <code>1.37.4</code> cạnh <code>cp2</code> là <code>1.36.8</code>, vì các API server HA không được lệch nhau 1 minor."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When an HA cluster has mixed <code>kube-apiserver</code> versions (<code>1.36</code> and <code>1.37</code>, which is valid within 1 minor), the allowed range for <code>kube-controller-manager</code> and <code>kube-scheduler</code> narrows to <code>1.36</code> only, since they must never be newer than any API server they may contact through the load balancer. Meanwhile <code>kubectl</code> <code>1.37</code> is within ±1 of both <code>1.36</code> and <code>1.37</code>, and <code>kubelet</code> <code>1.35</code> is well within the 3-minor lower bound.",
   "gtVi": "Khi cụm HA đang ở trạng thái hai bản <code>kube-apiserver</code> (<code>1.36</code> và <code>1.37</code> — hoàn toàn hợp lệ trong giới hạn lệch 1 minor), vùng cho phép của <code>kube-controller-manager</code> và <code>kube-scheduler</code> thu hẹp chỉ còn <code>1.36</code> vì chúng không được mới hơn bất kỳ apiserver nào qua load balancer. Ngược lại, <code>kubectl</code> <code>1.37</code> nằm trong ±1 của cả <code>1.36</code> lẫn <code>1.37</code>, còn <code>kubelet</code> <code>1.35</code> vẫn trong giới hạn cũ hơn tối đa 3 bản."
  },
  {
   "ch": 3,
   "nguon": "cka-3-2-nang-cap",
   "en": "You are upgrading <code>cp1</code> on Ubuntu from Kubernetes <code>1.36.8</code> to <code>1.37.4</code>. You run:<pre><code>sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; apt-cache madison kubeadm | head -5</code></pre>Only <code>1.36.x</code> packages appear; no <code>1.37.x</code> versions are listed. What is the cause and next step?",
   "vi": "Bạn đang nâng cấp <code>cp1</code> chạy Ubuntu từ Kubernetes <code>1.36.8</code> lên <code>1.37.4</code> và gõ:<pre><code>sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get update &amp;&amp; apt-cache madison kubeadm | head -5</code></pre>Danh sách chỉ hiện các gói <code>1.36.x</code>, không có bản <code>1.37.x</code> nào. Nguyên nhân và bước tiếp theo là gì?",
   "pa": [
    [
     "Each minor has its own <code>pkgs.k8s.io</code> repo; update <code>kubernetes.list</code> from <code>v1.36</code> to <code>v1.37</code>, then run <code>apt-get update</code>.",
     "Mỗi bản minor có kho <code>pkgs.k8s.io</code> riêng; sửa <code>kubernetes.list</code> từ <code>v1.36</code> sang <code>v1.37</code> rồi chạy <code>apt-get update</code>."
    ],
    [
     "<code>kubelet</code> and <code>kubectl</code> are still held by <code>apt-mark</code>, hiding newer <code>kubeadm</code> releases; unhold all three packages before updating.",
     "<code>kubelet</code> và <code>kubectl</code> vẫn đang bị <code>apt-mark hold</code> nên ẩn mất bản <code>kubeadm</code> mới; bỏ hold cả ba gói trước khi cập nhật."
    ],
    [
     "The official <code>apt</code> repo only serves patch updates; minor upgrades of <code>kubeadm</code> must be downloaded manually as standalone tarballs.",
     "Kho <code>apt</code> chính thức chỉ chứa bản vá patch; muốn nâng minor của <code>kubeadm</code> phải tải tệp nén nhị phân về cài tay."
    ],
    [
     "You must run <code>sudo kubeadm upgrade plan</code> first so <code>kubeadm</code> rewrites <code>kubernetes.list</code> to point to the <code>v1.37</code> repository.",
     "Bạn phải chạy <code>sudo kubeadm upgrade plan</code> trước để <code>kubeadm</code> tự đổi tệp <code>kubernetes.list</code> sang kho gói <code>v1.37</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "On <code>pkgs.k8s.io</code>, each Kubernetes minor branch has its own package repository URL, so a <code>v1.36</code> list only ever exposes <code>1.36.x</code> patches. Updating the repository file from <code>v1.36</code> to <code>v1.37</code> and refreshing <code>apt</code> makes <code>1.37.x</code> available. Holding <code>kubelet</code> or <code>kubectl</code> only prevents installing/upgrading them — it never hides packages from <code>apt-cache madison</code>.",
   "gtVi": "Trên <code>pkgs.k8s.io</code>, mỗi nhánh minor Kubernetes có một URL kho riêng nên cấu hình trỏ <code>v1.36</code> chỉ thấy các bản vá <code>1.36.x</code>. Sửa tệp kho từ <code>v1.36</code> sang <code>v1.37</code> rồi chạy <code>apt-get update</code> sẽ thấy gói <code>1.37.x</code>. Việc <code>kubelet</code> hay <code>kubectl</code> còn hold chỉ chặn nâng gói chứ không hề ẩn phiên bản khỏi <code>apt-cache madison</code>."
  },
  {
   "ch": 3,
   "nguon": "cka-3-2-nang-cap",
   "en": "Months ago, an engineer manually added <code>--event-ttl=2h</code> directly to <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on <code>cp1</code> without updating ConfigMap <code>kubeadm-config</code> or creating a patch file. Today <code>sudo kubeadm upgrade apply v1.37.4</code> completes with <code>SUCCESS</code>. What happened to <code>--event-ttl=2h</code>, and how should custom flags be preserved?",
   "vi": "Vài tháng trước, một kỹ sư thêm tay cờ <code>--event-ttl=2h</code> thẳng vào <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên <code>cp1</code> mà không sửa ConfigMap <code>kubeadm-config</code> hay tạo tệp patch. Hôm nay lệnh <code>sudo kubeadm upgrade apply v1.37.4</code> báo <code>SUCCESS</code>. Chuyện gì đã xảy ra với <code>--event-ttl=2h</code> và cách giữ cờ bền là gì?",
   "pa": [
    [
     "<code>kubeadm</code> regenerates the manifest from <code>kubeadm-config</code>, dropping the flag; keep it in <code>apiServer.extraArgs</code> or <code>--patches</code>.",
     "<code>kubeadm</code> tái sinh manifest từ <code>kubeadm-config</code> nên mất cờ; cần đưa vào <code>apiServer.extraArgs</code> hoặc dùng <code>--patches</code>."
    ],
    [
     "<code>kubeadm upgrade apply</code> edits only the container <code>image:</code> field and preserves every manual CLI flag already in <code>kube-apiserver.yaml</code>.",
     "<code>kubeadm upgrade apply</code> chỉ thay trường <code>image:</code> của container và giữ nguyên toàn bộ cờ thêm tay trong <code>kube-apiserver.yaml</code>."
    ],
    [
     "<code>kubeadm</code> automatically copied <code>--event-ttl=2h</code> back into <code>kubeadm-config</code> during the <code>upload-config</code> phase before restarting the Pod.",
     "<code>kubeadm</code> tự động chép ngược <code>--event-ttl=2h</code> vào ConfigMap <code>kubeadm-config</code> ở pha <code>upload-config</code> trước khi khởi động lại Pod."
    ],
    [
     "The flag stays active until the next OS reboot because <code>kubelet</code> reads backup manifests inside <code>/etc/kubernetes/tmp</code> after an upgrade.",
     "Cờ vẫn có hiệu lực tới lần reboot máy sau vì <code>kubelet</code> đọc bản sao manifest trong <code>/etc/kubernetes/tmp</code> sau khi nâng cấp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "During an upgrade, <code>kubeadm</code> regenerates static Pod manifests from <code>ClusterConfiguration</code> in ConfigMap <code>kubeadm-config</code> (plus any <code>--patches</code> directory), so flags edited only on disk silently disappear. Checking <code>kubeadm upgrade diff</code> before upgrading helps catch drift, and recording custom args in Git + <code>kubeadm-config</code> or patches keeps them across hops. Assuming <code>kubeadm</code> only swaps the <code>image:</code> tag is a frequent operational trap.",
   "gtVi": "Khi nâng cấp, <code>kubeadm</code> tái sinh manifest static Pod từ <code>ClusterConfiguration</code> trong ConfigMap <code>kubeadm-config</code> (cộng thư mục <code>--patches</code> nếu truyền), nên cờ chỉ sửa tay trên đĩa sẽ âm thầm biến mất. Chạy <code>kubeadm upgrade diff</code> trước lúc nâng giúp phát hiện lệch, và ghi vào Git + <code>kubeadm-config</code> hoặc patch sẽ giữ cờ qua các lần nâng. Nghĩ <code>kubeadm</code> chỉ đổi mỗi tag <code>image:</code> là cái bẫy vận hành rất hay gặp."
  },
  {
   "ch": 3,
   "nguon": "cka-3-3-drain-cordon",
   "en": "Deployment <code>orders-api</code> runs 4 replicas with a <code>PodDisruptionBudget</code> set to <code>maxUnavailable: 1</code>. Currently, one Pod on <code>w2</code> is in <code>CrashLoopBackOff</code> while the other three, including one healthy Pod on <code>w1</code>, are <code>Ready</code> (<code>3/4</code> healthy). You run:<pre><code>kubectl drain w1 --ignore-daemonsets --timeout=60s</code></pre>It retries with HTTP <code>429</code> and exits after 60 seconds. Why did <code>maxUnavailable: 1</code> block the drain, and what is <code>w1</code>'s state now?",
   "vi": "Deployment <code>orders-api</code> chạy 4 bản sao và có <code>PodDisruptionBudget</code> đặt <code>maxUnavailable: 1</code>. Hiện một Pod trên <code>w2</code> đang <code>CrashLoopBackOff</code>, còn ba Pod kia — gồm một Pod khoẻ trên <code>w1</code> — đều <code>Ready</code> (chỉ <code>3/4</code> khoẻ). Bạn chạy:<pre><code>kubectl drain w1 --ignore-daemonsets --timeout=60s</code></pre>Lệnh lặp lại lỗi <code>429</code> rồi thoát sau 60 giây. Vì sao <code>maxUnavailable: 1</code> chặn drain và trạng thái của <code>w1</code> lúc này là gì?",
   "pa": [
    [
     "The failing Pod already consumes the single allowed disruption (<code>disruptionsAllowed: 0</code>), and <code>w1</code> remains cordoned.",
     "Pod lỗi đã dùng hết suất gián đoạn duy nhất (<code>disruptionsAllowed: 0</code>), và node <code>w1</code> vẫn đang bị cordon."
    ],
    [
     "<code>kubectl drain</code> ignores <code>maxUnavailable</code> and only checks <code>minAvailable</code>; after timeout, <code>w1</code> auto-uncordons.",
     "<code>kubectl drain</code> bỏ qua <code>maxUnavailable</code> và chỉ xét <code>minAvailable</code>; hết giờ thì <code>w1</code> tự uncordon."
    ],
    [
     "HTTP <code>429</code> means <code>kube-apiserver</code> throttled your CLI due to <code>--timeout=60s</code>; omit it so eviction passes.",
     "Mã <code>429</code> do <code>kube-apiserver</code> giới hạn tốc độ vì <code>--timeout=60s</code>; bỏ cờ này thì eviction chạy qua."
    ],
    [
     "When <code>--timeout=60s</code> expires, <code>drain</code> falls back to <code>--disable-eviction</code> and deletes the Pod on <code>w1</code>.",
     "Khi hết <code>--timeout=60s</code>, <code>drain</code> tự chuyển sang <code>--disable-eviction</code> và xoá Pod trên <code>w1</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 4 expected Pods and <code>maxUnavailable: 1</code>, <code>desiredHealthy</code> is 3; because one Pod on <code>w2</code> is already unhealthy (<code>currentHealthy: 3</code>), <code>disruptionsAllowed</code> is <code>3 - 3 = 0</code>, so evicting the healthy <code>orders-api</code> Pod on <code>w1</code> returns HTTP <code>429</code>. Since <code>drain</code> always cordons the node first and never auto-uncordons or falls back to <code>--disable-eviction</code> on timeout, <code>w1</code> remains <code>SchedulingDisabled</code>.",
   "gtVi": "Với 4 Pod mong muốn và <code>maxUnavailable: 1</code>, <code>desiredHealthy</code> là 3; vì một Pod trên <code>w2</code> đang hỏng nên <code>currentHealthy</code> chỉ còn 3, dẫn tới <code>disruptionsAllowed = 3 - 3 = 0</code> và việc đuổi Pod <code>orders-api</code> khoẻ trên <code>w1</code> bị eviction API trả <code>429</code>. Do <code>drain</code> luôn cordon node trước và không bao giờ tự uncordon hay tự bật <code>--disable-eviction</code> khi hết giờ, <code>w1</code> vẫn giữ trạng thái <code>SchedulingDisabled</code>."
  },
  {
   "ch": 3,
   "nguon": "cka-3-4-them-bot-node",
   "en": "You are permanently decommissioning worker node <code>w2</code> from a <code>kubeadm</code> cluster. After draining <code>w2</code>, why should you run <code>kubeadm reset</code> on <code>w2</code> (and destroy or wipe its disk) BEFORE running <code>kubectl delete node w2</code>, rather than only deleting the Node object?",
   "vi": "Bạn cần gỡ vĩnh viễn worker <code>w2</code> khỏi cụm <code>kubeadm</code>. Sau khi drain <code>w2</code>, vì sao nên chạy <code>kubeadm reset</code> trên <code>w2</code> (và xoá/huỷ đĩa máy đó) TRƯỚC khi chạy <code>kubectl delete node w2</code>, thay vì chỉ xoá đối tượng Node?",
   "pa": [
    [
     "A running <code>kubelet</code> can re-register, and deleting the <code>Node</code> does not revoke <code>w2</code>'s client certificate.",
     "<code>kubelet</code> còn chạy có thể tự đăng ký lại, và xoá <code>Node</code> không thu hồi chứng chỉ client của <code>w2</code>."
    ],
    [
     "<code>kubectl delete node w2</code> fails with <code>409 Conflict</code> while <code>kubelet</code> still renews its <code>Lease</code>.",
     "<code>kubectl delete node w2</code> báo lỗi <code>409 Conflict</code> chừng nào <code>kubelet</code> còn gia hạn <code>Lease</code>."
    ],
    [
     "<code>kubeadm reset</code> on a worker automatically deletes the <code>Node</code> object and moves local <code>emptyDir</code> data.",
     "<code>kubeadm reset</code> trên worker tự xoá đối tượng <code>Node</code> và di chuyển dữ liệu <code>emptyDir</code> sang máy khác."
    ],
    [
     "Deleting the <code>Node</code> first makes <code>kube-controller-manager</code> revoke the cluster CA for remaining workers.",
     "Xoá <code>Node</code> trước khiến <code>kube-controller-manager</code> thu hồi CA cụm, làm các worker còn lại mất kết nối."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Deleting a <code>Node</code> only removes its record from etcd: if <code>kubelet</code> is still alive on <code>w2</code> it can register itself again, and Kubernetes does not automatically revoke the node's CA-signed client certificate (<code>CN=system:node:w2</code>), which stays valid until expiration. Running <code>kubeadm reset</code> stops kubelet and removes keys locally, followed by <code>kubectl delete node</code> and disk/VM cleanup. Thinking <code>kubeadm reset</code> removes the API <code>Node</code> object is wrong — you still run <code>kubectl delete node</code>.",
   "gtVi": "Xoá đối tượng <code>Node</code> chỉ bỏ bản ghi trong etcd: nếu <code>kubelet</code> trên <code>w2</code> còn chạy thì nó có thể tự đăng ký lại, và Kubernetes không tự thu hồi chứng chỉ client của node (<code>CN=system:node:w2</code>) nên chứng chỉ đó vẫn hợp lệ tới khi hết hạn. Chạy <code>kubeadm reset</code> để dừng kubelet và xoá khoá trên máy, rồi mới <code>kubectl delete node</code> và huỷ máy/đĩa. Nghĩ <code>kubeadm reset</code> tự xoá đối tượng <code>Node</code> trên API là sai."
  },
  {
   "ch": 4,
   "nguon": "cka-4-1-etcdctl",
   "en": "Logged into <code>cp1</code> as a non-root user, you export the four <code>ETCDCTL_*</code> variables pointing to <code>https://127.0.0.1:2379</code> and the three files under <code>/etc/kubernetes/pki/etcd/</code>, then run:<pre><code>sudo etcdctl endpoint health</code></pre>It fails while trying to connect to the default non-TLS endpoint instead of using your certificates. Why did this happen and what is the reliable fix?",
   "vi": "Đăng nhập vào <code>cp1</code> bằng tài khoản thường, bạn <code>export</code> bốn biến <code>ETCDCTL_*</code> trỏ tới <code>https://127.0.0.1:2379</code> và ba tệp trong <code>/etc/kubernetes/pki/etcd/</code>, rồi chạy:<pre><code>sudo etcdctl endpoint health</code></pre>Lệnh lỗi vì kết nối vào địa chỉ mặc định không TLS thay vì dùng chứng chỉ bạn đặt. Vì sao và cách sửa chắc chắn là gì?",
   "pa": [
    [
     "<code>sudo</code> strips environment variables by default; pass the four flags explicitly or export them inside a root shell.",
     "<code>sudo</code> mặc định xoá biến môi trường; hãy truyền thẳng bốn cờ trên dòng lệnh hoặc export trong shell root."
    ],
    [
     "<code>etcdctl</code> ignores <code>ETCDCTL_*</code> variables unless <code>ETCDCTL_API=2</code> is also exported in the shell.",
     "<code>etcdctl</code> bỏ qua các biến <code>ETCDCTL_*</code> trừ khi bạn cũng export thêm <code>ETCDCTL_API=2</code>."
    ],
    [
     "<code>etcdctl</code> rejects <code>etcd/server.crt</code> because server certificates never include <code>clientAuth</code>.",
     "<code>etcdctl</code> từ chối <code>etcd/server.crt</code> vì chứng chỉ server không bao giờ chứa <code>clientAuth</code>."
    ],
    [
     "<code>endpoint health</code> cannot run from the host OS and only works via <code>kubectl -n kube-system exec</code>.",
     "<code>endpoint health</code> không chạy được trên máy chủ mà chỉ chạy qua <code>kubectl -n kube-system exec</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default <code>sudo</code> resets the environment for security, dropping exported <code>ETCDCTL_*</code> variables so <code>etcdctl</code> falls back to its non-TLS default endpoint. Passing explicit <code>--endpoints</code>/<code>--cacert</code>/<code>--cert</code>/<code>--key</code> flags (or a runbook alias / root shell) avoids this pitfall. Note that <code>etcd/server.crt</code> actually includes both <code>serverAuth</code> and <code>clientAuth</code> in <code>kubeadm</code>, which is why it works as a client cert shortcut on the control plane.",
   "gtVi": "Mặc định <code>sudo</code> dọn sạch biến môi trường để bảo mật nên bốn biến <code>ETCDCTL_*</code> biến mất và <code>etcdctl</code> quay về địa chỉ mặc định không TLS. Truyền thẳng bốn cờ <code>--endpoints</code>/<code>--cacert</code>/<code>--cert</code>/<code>--key</code> (hoặc dùng alias / đặt biến trong shell root) sẽ tránh bẫy này. Còn <code>etcd/server.crt</code> của <code>kubeadm</code> thực tế có cả <code>serverAuth</code> lẫn <code>clientAuth</code> nên vẫn dùng được làm đường tắt trên control plane."
  },
  {
   "ch": 4,
   "nguon": "cka-4-2-snapshot",
   "en": "On a 3-control-plane cluster, an engineer writes a backup script that executes:<pre><code>sudo etcdctl --endpoints=https://10.0.0.11:2379,https://10.0.0.12:2379,https://10.0.0.13:2379 \\\n  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\\n  --cert=/etc/kubernetes/pki/etcd/server.crt \\\n  --key=/etc/kubernetes/pki/etcd/server.key \\\n  snapshot save /var/backups/etcd/snap.db</code></pre>The command exits immediately with an error. Why, and what should the script do instead?",
   "vi": "Trên cụm 3 control plane, một kỹ sư viết script sao lưu chạy lệnh:<pre><code>sudo etcdctl --endpoints=https://10.0.0.11:2379,https://10.0.0.12:2379,https://10.0.0.13:2379 \\\n  --cacert=/etc/kubernetes/pki/etcd/ca.crt \\\n  --cert=/etc/kubernetes/pki/etcd/server.crt \\\n  --key=/etc/kubernetes/pki/etcd/server.key \\\n  snapshot save /var/backups/etcd/snap.db</code></pre>Lệnh báo lỗi thoát ngay. Vì sao và script nên sửa thế nào?",
   "pa": [
    [
     "<code>snapshot save</code> requires exactly one endpoint because Raft replicates state; query one healthy member and verify via <code>etcdutl snapshot status</code>.",
     "<code>snapshot save</code> chỉ nhận đúng một endpoint vì Raft đã nhân bản dữ liệu; trỏ một máy khoẻ rồi kiểm bằng <code>etcdutl snapshot status</code>."
    ],
    [
     "<code>snapshot save</code> was moved out of <code>etcdctl</code> in etcd v3.5; replace <code>etcdctl snapshot save</code> with <code>etcdutl snapshot save</code> while keeping all three endpoints.",
     "<code>snapshot save</code> đã bị chuyển khỏi <code>etcdctl</code> từ etcd v3.5; thay <code>etcdctl snapshot save</code> bằng <code>etcdutl snapshot save</code> và giữ cả ba endpoint."
    ],
    [
     "Listing three endpoints requires adding <code>--cluster</code> before <code>snapshot save</code> so <code>etcdctl</code> merges all three member databases into one consistent file.",
     "Truyền ba endpoint bắt buộc thêm cờ <code>--cluster</code> trước <code>snapshot save</code> để <code>etcdctl</code> gộp dữ liệu ba thành viên vào một tệp."
    ],
    [
     "<code>snapshot save</code> must connect only to the Raft leader and rejects followers; add <code>--leader-only</code> alongside the three endpoints.",
     "<code>snapshot save</code> chỉ kết nối được tới Raft leader và từ chối follower; cần thêm cờ <code>--leader-only</code> đi kèm ba endpoint."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>etcdctl snapshot save</code> explicitly refuses multiple endpoints because all healthy Raft members replicate the same state — you snapshot from one healthy member (such as <code>https://127.0.0.1:2379</code>), then verify the file with <code>etcdutl snapshot status</code>. Replacing <code>etcdctl</code> with <code>etcdutl</code> for <code>snapshot save</code> is a common mix-up: <code>etcdctl</code> still performs online <code>snapshot save</code>, while <code>etcdutl</code> handles offline <code>snapshot status</code> and <code>snapshot restore</code>.",
   "gtVi": "<code>etcdctl snapshot save</code> từ chối khi truyền nhiều endpoint vì mọi thành viên Raft khoẻ đều nhân bản cùng dữ liệu — bạn chỉ chụp từ một thành viên khoẻ (như <code>https://127.0.0.1:2379</code>) rồi kiểm tệp bằng <code>etcdutl snapshot status</code>. Đổi sang <code>etcdutl snapshot save</code> là lỗi nhầm hay gặp: <code>etcdctl</code> vẫn làm bước chụp online <code>snapshot save</code>, còn <code>etcdutl</code> làm việc offline là <code>snapshot status</code> và <code>snapshot restore</code>."
  },
  {
   "ch": 4,
   "nguon": "cka-4-3-khoi-phuc",
   "en": "After running <code>etcdutl snapshot restore snap.db --data-dir /var/lib/etcd-restored</code>, an engineer updates <code>/etc/kubernetes/manifests/etcd.yaml</code> as follows:<pre><code>command:\n  - etcd\n  - --data-dir=/var/lib/etcd-restored\nvolumeMounts:\n  - mountPath: /var/lib/etcd\n    name: etcd-data\nvolumes:\n  - name: etcd-data\n    hostPath:\n      path: /var/lib/etcd</code></pre>What happens when <code>kubelet</code> recreates the <code>etcd</code> static Pod?",
   "vi": "Sau khi chạy <code>etcdutl snapshot restore snap.db --data-dir /var/lib/etcd-restored</code>, một kỹ sư sửa <code>/etc/kubernetes/manifests/etcd.yaml</code> như sau:<pre><code>command:\n  - etcd\n  - --data-dir=/var/lib/etcd-restored\nvolumeMounts:\n  - mountPath: /var/lib/etcd\n    name: etcd-data\nvolumes:\n  - name: etcd-data\n    hostPath:\n      path: /var/lib/etcd</code></pre>Chuyện gì xảy ra khi <code>kubelet</code> tạo lại static Pod <code>etcd</code>?",
   "pa": [
    [
     "<code>--data-dir</code> misses <code>mountPath</code>, so etcd boots empty inside the container's ephemeral layer instead of the restored folder.",
     "<code>--data-dir</code> lệch <code>mountPath</code> nên etcd khởi chạy trống trong lớp tạm của container thay vì đọc thư mục khôi phục."
    ],
    [
     "etcd reads <code>/var/lib/etcd-restored</code> directly from the host filesystem because the static Pod runs with <code>hostNetwork: true</code>.",
     "etcd vẫn đọc thẳng <code>/var/lib/etcd-restored</code> từ hệ thống tệp máy chủ vì static Pod chạy với <code>hostNetwork: true</code>."
    ],
    [
     "<code>kubelet</code> automatically rewrites <code>volumes[].hostPath.path</code> to <code>/var/lib/etcd-restored</code> to keep it synchronized with <code>--data-dir</code>.",
     "<code>kubelet</code> tự động sửa <code>volumes[].hostPath.path</code> thành <code>/var/lib/etcd-restored</code> để khớp với cờ <code>--data-dir</code>."
    ],
    [
     "etcd loads the restored data properly, but <code>kube-apiserver</code> rejects it until you also delete the old <code>/var/lib/etcd</code> folder on the host.",
     "etcd nạp dữ liệu khôi phục bình thường, nhưng <code>kube-apiserver</code> từ chối cho tới khi bạn xoá thư mục <code>/var/lib/etcd</code> cũ trên máy chủ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Inside the container, only <code>/var/lib/etcd</code> is backed by the host volume; changing <code>--data-dir</code> without updating <code>mountPath</code> and <code>hostPath.path</code> causes etcd to write to an unmounted container path that vanishes on restart. The safest approach is to keep <code>--data-dir=/var/lib/etcd</code> and <code>mountPath: /var/lib/etcd</code> unchanged and update ONLY <code>volumes[].hostPath.path</code> to <code>/var/lib/etcd-restored</code>. Note that <code>hostNetwork: true</code> shares the network namespace, not the host filesystem.",
   "gtVi": "Bên trong container chỉ có <code>/var/lib/etcd</code> được gắn với ổ đĩa máy chủ; đổi <code>--data-dir</code> mà quên <code>mountPath</code> và <code>hostPath.path</code> khiến etcd ghi vào lớp tạm của container và mất trắng khi Pod tạo lại. Cách an toàn nhất là giữ nguyên <code>--data-dir=/var/lib/etcd</code> và <code>mountPath</code>, chỉ đổi <code>volumes[].hostPath.path</code> sang <code>/var/lib/etcd-restored</code>. Lưu ý <code>hostNetwork: true</code> chỉ dùng chung mạng, không chia sẻ hệ thống tệp máy chủ."
  },
  {
   "ch": 4,
   "nguon": "cka-4-4-bao-tri-etcd",
   "en": "On a healthy 3-member etcd cluster (<code>cp1</code>, <code>cp2</code>, <code>cp3</code>), an engineer runs a shell loop that launches <code>etcdctl --endpoints=\"$EP\" defrag &amp;</code> in parallel against all three members to finish maintenance faster. What is the impact, and what is the safe procedure?",
   "vi": "Trên cụm etcd 3 thành viên đang khoẻ (<code>cp1</code>, <code>cp2</code>, <code>cp3</code>), một kỹ sư chạy vòng lặp phóng <code>etcdctl --endpoints=\"$EP\" defrag &amp;</code> song song lên cả ba thành viên để bảo trì cho nhanh. Tác động là gì và quy trình an toàn ra sao?",
   "pa": [
    [
     "Defrag blocks each member's reads and writes, dropping quorum; defrag one member at a time (followers first, leader last).",
     "Defrag chặn đọc/ghi trên mỗi máy nên chạy cùng lúc sẽ mất quorum; cần defrag lần lượt từng máy (follower trước, leader sau)."
    ],
    [
     "<code>etcdctl defrag</code> runs online without blocking Raft traffic, so parallel defrag only spikes CPU and safely preserves cluster quorum.",
     "<code>etcdctl defrag</code> chạy trực tuyến không chặn lưu lượng Raft nên chạy song song chỉ làm tăng CPU mà vẫn giữ nguyên quorum cụm."
    ],
    [
     "Only the Raft leader supports <code>defrag</code> and automatically replicates the shrunk database to followers; calling <code>defrag</code> on followers returns an error.",
     "Chỉ Raft leader hỗ trợ <code>defrag</code> rồi tự nhân bản tệp đã thu gọn sang follower; gọi <code>defrag</code> lên follower sẽ báo lỗi ngay."
    ],
    [
     "Running <code>defrag</code> in parallel corrupts the BoltDB file across all three members, forcing a full snapshot restore before writes can resume.",
     "Chạy <code>defrag</code> song song làm hỏng tệp BoltDB trên cả ba thành viên, bắt buộc khôi phục lại toàn cụm từ snapshot mới ghi tiếp được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "While a member is defragmenting, it pauses reads and writes to rebuild its database file, so defragging two or three members simultaneously on a 3-member cluster drops below quorum (2) and stalls the cluster. Always take a snapshot first, verify all members are healthy, and defrag one member at a time (waiting for each to report healthy before starting the next, followers before leader). Unlike compaction, defragmentation is local to each member and is not replicated by Raft.",
   "gtVi": "Trong lúc chống phân mảnh, thành viên etcd tạm chặn đọc/ghi để dựng lại tệp cơ sở dữ liệu, nên defrag đồng thời hai hoặc ba máy trên cụm 3 thành viên sẽ tụt dưới quorum (2) làm cụm ngừng ghi. Luôn chụp snapshot trước, kiểm đủ thành viên khoẻ rồi defrag lần lượt từng cái (chờ cái trước healthy mới sang cái tiếp, follower trước leader sau). Khác với compaction, defrag là việc cục bộ của từng thành viên chứ không được Raft nhân bản."
  },
  {
   "ch": 4,
   "nguon": "cka-4-5-dien-tap",
   "en": "After a total disk loss on your single control plane <code>cp1</code>, you rebuild the VM using your off-host etcd snapshot, your backup of <code>/etc/kubernetes/pki</code>, and <code>kubeadm-config.yaml</code> from Git. <code>kube-apiserver</code> comes up and all nodes report <code>Ready</code>, but <code>kubectl get secrets -A</code> fails with decryption errors (<code>unable to transform</code>). Which backup artifact was missing?",
   "vi": "Sau khi control plane duy nhất <code>cp1</code> hỏng sạch đĩa, bạn dựng lại VM từ snapshot etcd cất ngoài máy, bản sao <code>/etc/kubernetes/pki</code> và <code>kubeadm-config.yaml</code> từ Git. <code>kube-apiserver</code> lên bình thường và mọi node đều <code>Ready</code>, nhưng <code>kubectl get secrets -A</code> báo lỗi giải mã (<code>unable to transform</code>). Bản sao lưu nào đã bị thiếu?",
   "pa": [
    [
     "The <code>EncryptionConfiguration</code> file (and key) used by <code>--encryption-provider-config</code>, stored outside <code>pki</code> and not in the snapshot.",
     "Tệp <code>EncryptionConfiguration</code> cùng khoá của cờ <code>--encryption-provider-config</code>, nằm ngoài <code>pki</code> và không có trong snapshot."
    ],
    [
     "The <code>etcd/server.key</code> file, because <code>kube-apiserver</code> uses etcd's TLS server private key to decrypt Secret values under <code>/registry/secrets</code>.",
     "Tệp <code>etcd/server.key</code>, vì <code>kube-apiserver</code> dùng khoá riêng TLS server của etcd để giải mã các Secret trong <code>/registry/secrets</code>."
    ],
    [
     "The <code>sa.key</code> ServiceAccount signing key, because <code>kube-apiserver</code> encrypts and decrypts every Secret at rest using the ServiceAccount key pair.",
     "Khoá ký ServiceAccount <code>sa.key</code>, vì <code>kube-apiserver</code> dùng cặp khoá ServiceAccount để mã hoá và giải mã mọi Secret khi lưu."
    ],
    [
     "The <code>--bump-revision</code> flag on <code>etcdutl snapshot restore</code>, without which <code>kube-apiserver</code> cannot decrypt Secret revisions created before the crash.",
     "Cờ <code>--bump-revision</code> khi chạy <code>etcdutl snapshot restore</code>, vì thiếu cờ này <code>kube-apiserver</code> không giải mã được các revision Secret cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When encryption at rest is enabled, etcd stores encrypted Secret ciphertexts, while the decryption key lives in an external <code>EncryptionConfiguration</code> file (for example under <code>/etc/kubernetes/enc/</code>) outside <code>/etc/kubernetes/pki</code>. Restoring the snapshot and PKI without that file leaves <code>kube-apiserver</code> unable to decrypt existing Secrets. Neither <code>etcd/server.key</code> (used for TLS transport) nor <code>sa.key</code> (used for ServiceAccount tokens) encrypts Secrets at rest.",
   "gtVi": "Khi bật mã hoá Secret khi lưu, etcd chỉ giữ bản mã, còn khoá giải mã nằm ở tệp <code>EncryptionConfiguration</code> riêng (ví dụ dưới <code>/etc/kubernetes/enc/</code>) ngoài thư mục <code>/etc/kubernetes/pki</code>. Khôi phục snapshot và PKI mà thiếu tệp đó khiến <code>kube-apiserver</code> không giải mã được Secret cũ. Cả <code>etcd/server.key</code> (dùng cho TLS đường truyền) lẫn <code>sa.key</code> (ký token ServiceAccount) đều không dùng để mã hoá Secret."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT1-A",
   "points": 4,
   "en": "<p>Before running a minor Kubernetes upgrade hop, an on-call administrator exports a pipe-delimited cluster inventory and runs a preflight audit. Implement the Bash function <code>audit_upgrade_plan</code> that reads inventory lines from <code>stdin</code>, takes a valid target version string as <code>$1</code> (<code>major.minor</code> or <code>major.minor.patch</code> with optional leading <code>v</code>, for example <code>1.37</code>), and prints a deterministic ASCII pre-upgrade report.</p><p><b>Input format:</b> each valid row has 6 pipe-separated fields: <code>NAME|ROLE|STATUS|VERSION|SWAP|CGROUP</code>.</p><ul><li>Trim leading and trailing spaces/tabs around every field and line.</li><li>Ignore blank lines, comment lines starting with <code>#</code>, header lines where field 1 is <code>NAME</code> and field 2 is <code>ROLE</code>, and malformed rows (ONLY: not 6 fields, empty <code>NAME</code>, <code>ROLE</code> other than <code>control-plane</code> or <code>worker</code>, or <code>VERSION</code> not matching optional <code>v</code> followed by <code>major.minor</code> or <code>major.minor.patch</code>). Rows with empty <code>STATUS</code>, <code>SWAP</code>, or <code>CGROUP</code> are NOT malformed and are checked normally below.</li><li>Count every valid row in <code>HOSTS</code>, <code>CP</code>, and <code>WORKERS</code> without deduplicating by <code>NAME</code> (valid rows normally have distinct host names).</li><li>Assume all versions share the same major version (Kubernetes <code>1.x</code>) and compare only each version's integer minor number (for example <code>v1.36.8</code> and <code>1.36.8</code> both have minor <code>36</code>).</li></ul><p><b>Validation rules:</b></p><ul><li>Always print the summary line first, printing <code>$1</code> verbatim as <code>&lt;target&gt;</code>: <code>TARGET=&lt;target&gt; HOSTS=&lt;total&gt; CP=&lt;cp_count&gt; WORKERS=&lt;worker_count&gt;</code>.</li><li>If there are no <code>control-plane</code> hosts, print <code>ISSUE cluster no-control-plane</code> and <code>VERDICT=BLOCKED</code>, then return.</li><li>Let <code>cp_min</code> and <code>cp_max</code> be the minimum and maximum minor versions across all <code>control-plane</code> hosts, and <code>T</code> be the target minor integer.</li><li>Cluster-level checks: if <code>cp_max - cp_min &gt; 1</code> emit <code>ISSUE cluster cp-skew-&lt;cp_min&gt;-&lt;cp_max&gt;</code>. If <code>T &lt; cp_max</code> emit <code>ISSUE cluster downgrade-&lt;cp_max&gt;-to-&lt;T&gt;</code>; else if <code>T - cp_min &gt; 1</code> emit <code>ISSUE cluster skip-minor-&lt;cp_min&gt;-to-&lt;T&gt;</code>.</li><li>Per-host checks (both roles): <code>STATUS</code> is a comma-separated list of tokens with no internal spaces around commas. If <code>STATUS</code> does not start with <code>Ready</code> followed by end-of-field or comma (so <code>Ready,SchedulingDisabled</code> counts as Ready, while <code>NotReady</code> or empty <code>STATUS</code> does not), emit <code>ISSUE &lt;NAME&gt; not-ready</code>. If <code>SchedulingDisabled</code> appears as an exact comma-separated token in <code>STATUS</code>, emit <code>WARN &lt;NAME&gt; cordoned</code>. If <code>SWAP</code> is not <code>off</code> (including empty), emit <code>ISSUE &lt;NAME&gt; swap-on</code>. If <code>CGROUP</code> is not <code>systemd</code> (including empty, which produces <code>cgroup-</code>), emit <code>ISSUE &lt;NAME&gt; cgroup-&lt;CGROUP&gt;</code>.</li><li>Worker version-skew checks (only for <code>ROLE=worker</code>, minor <code>M</code>): if <code>M &gt; cp_min</code> emit <code>ISSUE &lt;NAME&gt; newer-than-cp</code>; else if <code>T - M &gt; 3</code> emit <code>ISSUE &lt;NAME&gt; skew-after-hop</code>.</li></ul><p><b>Output order:</b> summary line, then all unique <code>ISSUE</code> lines sorted with <code>LC_ALL=C sort -u</code>, then all unique <code>WARN</code> lines sorted with <code>LC_ALL=C sort -u</code>, and finally <code>VERDICT=BLOCKED</code> (if any <code>ISSUE</code>), <code>VERDICT=READY_WITH_WARNINGS</code> (if no <code>ISSUE</code> and at least one <code>WARN</code>), or <code>VERDICT=READY</code>. Must work on Bash 3.2 (macOS) and Bash 5 using only standard POSIX tools.</p>",
   "vi": "<p>Trước mỗi đợt nâng cấp bản minor Kubernetes, người trực vận hành xuất bảng kiểm kê các máy trong cụm dạng ngăn cách bằng dấu gạch đứng để chạy kiểm tra tiền nâng cấp. Hãy cài đặt hàm Bash <code>audit_upgrade_plan</code> đọc dữ liệu từ <code>stdin</code>, nhận chuỗi phiên bản đích hợp lệ ở <code>$1</code> (dạng <code>major.minor</code> hoặc <code>major.minor.patch</code>, có thể có <code>v</code> đầu, ví dụ <code>1.37</code>) và in báo cáo ASCII tất định.</p><p><b>Định dạng đầu vào:</b> mỗi dòng hợp lệ gồm 6 trường ngăn bởi <code>|</code>: <code>NAME|ROLE|STATUS|VERSION|SWAP|CGROUP</code>.</p><ul><li>Cắt khoảng trắng/tab ở hai đầu mỗi dòng và mỗi trường.</li><li>Bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code>, dòng tiêu đề có trường 1 là <code>NAME</code> và trường 2 là <code>ROLE</code>, cùng các dòng bẩn (CHỈ gồm: không đủ 6 trường, <code>NAME</code> rỗng, <code>ROLE</code> không phải <code>control-plane</code> hay <code>worker</code>, hoặc <code>VERSION</code> không khớp dạng có thể có chữ <code>v</code> đầu theo sau bởi <code>major.minor</code> hay <code>major.minor.patch</code>). Các dòng có <code>STATUS</code>, <code>SWAP</code> hoặc <code>CGROUP</code> rỗng KHÔNG bị coi là bẩn mà vẫn đi qua các bước kiểm tra từng máy bên dưới.</li><li>Đếm mọi dòng hợp lệ vào <code>HOSTS</code>, <code>CP</code> và <code>WORKERS</code> mà không lọc trùng theo <code>NAME</code> (dữ liệu hợp lệ thông thường có tên máy khác nhau).</li><li>Giả định mọi phiên bản dùng chung số major (Kubernetes <code>1.x</code>) và chỉ so sánh số nguyên minor (ví dụ <code>v1.36.8</code> và <code>1.36.8</code> đều có minor là <code>36</code>).</li></ul><p><b>Quy tắc kiểm tra:</b></p><ul><li>Luôn in dòng tóm tắt đầu tiên, in nguyên văn <code>$1</code> vào <code>&lt;target&gt;</code>: <code>TARGET=&lt;target&gt; HOSTS=&lt;total&gt; CP=&lt;cp_count&gt; WORKERS=&lt;worker_count&gt;</code>.</li><li>Nếu không có máy <code>control-plane</code> nào, in <code>ISSUE cluster no-control-plane</code> rồi <code>VERDICT=BLOCKED</code> và kết thúc.</li><li>Gọi <code>cp_min</code> và <code>cp_max</code> là minor nhỏ nhất và lớn nhất trong các máy <code>control-plane</code>, và <code>T</code> là minor đích.</li><li>Kiểm tra cấp cụm: nếu <code>cp_max - cp_min &gt; 1</code> in <code>ISSUE cluster cp-skew-&lt;cp_min&gt;-&lt;cp_max&gt;</code>. Nếu <code>T &lt; cp_max</code> in <code>ISSUE cluster downgrade-&lt;cp_max&gt;-to-&lt;T&gt;</code>; ngược lại nếu <code>T - cp_min &gt; 1</code> in <code>ISSUE cluster skip-minor-&lt;cp_min&gt;-to-&lt;T&gt;</code>.</li><li>Kiểm tra từng máy (cả hai vai trò): <code>STATUS</code> là danh sách các mã ngăn bằng dấu phẩy và không có khoảng trắng quanh dấu phẩy. Nếu <code>STATUS</code> không bắt đầu bằng <code>Ready</code> theo sau bởi hết trường hoặc dấu phẩy (tức <code>Ready,SchedulingDisabled</code> vẫn là Ready, còn <code>NotReady</code> hoặc rỗng thì không), in <code>ISSUE &lt;NAME&gt; not-ready</code>. Nếu <code>SchedulingDisabled</code> xuất hiện như một mã tách bởi dấu phẩy khớp chính xác trong <code>STATUS</code>, in <code>WARN &lt;NAME&gt; cordoned</code>. Nếu <code>SWAP</code> khác <code>off</code> (kể cả rỗng), in <code>ISSUE &lt;NAME&gt; swap-on</code>. Nếu <code>CGROUP</code> khác <code>systemd</code> (kể cả rỗng, khi đó in <code>cgroup-</code>), in <code>ISSUE &lt;NAME&gt; cgroup-&lt;CGROUP&gt;</code>.</li><li>Kiểm tra lệch phiên bản cho worker (chỉ <code>ROLE=worker</code>, minor <code>M</code>): nếu <code>M &gt; cp_min</code> in <code>ISSUE &lt;NAME&gt; newer-than-cp</code>; ngược lại nếu <code>T - M &gt; 3</code> in <code>ISSUE &lt;NAME&gt; skew-after-hop</code>.</li></ul><p><b>Thứ tự đầu ra:</b> dòng tóm tắt, tiếp theo là mọi dòng <code>ISSUE</code> duy nhất đã sắp xếp bằng <code>LC_ALL=C sort -u</code>, tiếp theo là mọi dòng <code>WARN</code> duy nhất đã sắp xếp bằng <code>LC_ALL=C sort -u</code>, cuối cùng là <code>VERDICT=BLOCKED</code> (nếu có <code>ISSUE</code>), <code>VERDICT=READY_WITH_WARNINGS</code> (không có <code>ISSUE</code> nhưng có ít nhất một <code>WARN</code>) hoặc <code>VERDICT=READY</code>. Mã phải chạy được ở cả Bash 3.2 (macOS) lẫn Bash 5, chỉ dùng công cụ POSIX chuẩn.</p>",
   "cho": "# Sample cluster inventory snapshots for pre-upgrade audit\n# Format: NAME|ROLE|STATUS|VERSION|SWAP|CGROUP\nread -r -d '' SNAP_CLEAN << 'EOF' || true\n# Production cluster ready for 1.36 -> 1.37\nNAME|ROLE|STATUS|VERSION|SWAP|CGROUP\ncp1 | control-plane | Ready | v1.36.8 | off | systemd\ncp2 | control-plane | Ready | v1.36.8 | off | systemd\ncp3 | control-plane | Ready | v1.36.8 | off | systemd\nw1  | worker        | Ready | v1.36.8 | off | systemd\nw2  | worker        | Ready | 1.34.13 | off | systemd\nEOF\n\nread -r -d '' SNAP_HA_MID << 'EOF' || true\n# HA cluster mid-upgrade (cp1 already 1.37, cp2 still 1.36), w1 cordoned\nNAME|ROLE|STATUS|VERSION|SWAP|CGROUP\ncp1|control-plane|Ready|v1.37.4|off|systemd\ncp2|control-plane|Ready|v1.36.8|off|systemd\nw1|worker|Ready,SchedulingDisabled|v1.36.8|off|systemd\nw2|worker|Ready|v1.35.12|off|systemd\nEOF\n\nread -r -d '' SNAP_ISSUES << 'EOF' || true\n# Multiple blockers + dirty rows\nNAME|ROLE|STATUS|VERSION|SWAP|CGROUP\n\ncp1|control-plane|Ready|v1.36.8|off|systemd\ncp2|control-plane|NotReady|v1.36.8|on|systemd\nw1|worker|Ready|v1.33.9|off|cgroupfs\nw2|worker|Ready|v1.37.0|off|systemd\nbad_row_only_two|fields\n|worker|Ready|v1.36.8|off|systemd\nEOF\n\nread -r -d '' SNAP_SKIP_HA << 'EOF' || true\n# Skip minor + HA skew > 1\ncp1|control-plane|Ready|v1.35.12|off|systemd\ncp2|control-plane|Ready|v1.37.4|off|systemd\nw1|worker|Ready|v1.35.12|off|systemd\nEOF\n\nread -r -d '' SNAP_DOWNGRADE << 'EOF' || true\ncp1|control-plane|Ready|v1.37.4|off|systemd\nw1|worker|Ready|v1.37.4|off|systemd\nEOF\n\nread -r -d '' SNAP_NOCP << 'EOF' || true\nw1|worker|Ready|v1.36.8|off|systemd\nEOF",
   "viet": "audit_upgrade_plan() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1: clean ===\"\nprintf '%s\\n' \"$SNAP_CLEAN\" | audit_upgrade_plan \"1.37\"\necho \"=== CASE 2: HA mid-upgrade + cordoned ===\"\nprintf '%s\\n' \"$SNAP_HA_MID\" | audit_upgrade_plan \"1.37\"\necho \"=== CASE 3: multiple issues + dirty ===\"\nprintf '%s\\n' \"$SNAP_ISSUES\" | audit_upgrade_plan \"1.37\"\necho \"=== CASE 4: skip minor + HA skew ===\"\nprintf '%s\\n' \"$SNAP_SKIP_HA\" | audit_upgrade_plan \"1.37\"\necho \"=== CASE 5: downgrade ===\"\nprintf '%s\\n' \"$SNAP_DOWNGRADE\" | audit_upgrade_plan \"1.36\"\necho \"=== CASE 6: no control plane ===\"\nprintf '%s\\n' \"$SNAP_NOCP\" | audit_upgrade_plan \"1.37\"",
   "giai": "audit_upgrade_plan() {\n  local target=\"$1\"\n  local tmp_out issues warns\n  tmp_out=$(awk -F'|' -v target=\"$target\" '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function parse_minor(v,    parts) {\n      sub(/^v/, \"\", v)\n      if (v !~ /^[0-9]+\\.[0-9]+(\\.[0-9]+)?$/) return -1\n      split(v, parts, \".\")\n      return parts[2] + 0\n    }\n    BEGIN {\n      t_minor = parse_minor(target)\n      total = 0; cp_cnt = 0; w_cnt = 0\n      cp_min = 999999; cp_max = -1\n    }\n    {\n      raw = trim($0)\n      if (raw == \"\" || substr(raw, 1, 1) == \"#\") next\n      if (NF != 6) next\n      name = trim($1); role = trim($2); status = trim($3)\n      ver = trim($4); swap = trim($5); cgroup = trim($6)\n      if (name == \"NAME\" && role == \"ROLE\") next\n      if (name == \"\" || (role != \"control-plane\" && role != \"worker\")) next\n      m = parse_minor(ver)\n      if (m < 0) next\n      total++\n      names[total] = name\n      roles[total] = role\n      statuses[total] = status\n      minors[total] = m\n      swaps[total] = swap\n      cgroups[total] = cgroup\n      if (role == \"control-plane\") {\n        cp_cnt++\n        if (m < cp_min) cp_min = m\n        if (m > cp_max) cp_max = m\n      } else {\n        w_cnt++\n      }\n    }\n    END {\n      printf \"HEADER TARGET=%s HOSTS=%d CP=%d WORKERS=%d\\n\", target, total, cp_cnt, w_cnt\n      if (cp_cnt == 0) {\n        print \"ISSUE cluster no-control-plane\"\n        exit\n      }\n      if (cp_max - cp_min > 1) {\n        printf \"ISSUE cluster cp-skew-%d-%d\\n\", cp_min, cp_max\n      }\n      if (t_minor < cp_max) {\n        printf \"ISSUE cluster downgrade-%d-to-%d\\n\", cp_max, t_minor\n      } else if (t_minor - cp_min > 1) {\n        printf \"ISSUE cluster skip-minor-%d-to-%d\\n\", cp_min, t_minor\n      }\n      for (i = 1; i <= total; i++) {\n        nm = names[i]; rl = roles[i]; st = statuses[i]\n        mi = minors[i]; sw = swaps[i]; cg = cgroups[i]\n        if (st !~ /^Ready(,|$)/) {\n          printf \"ISSUE %s not-ready\\n\", nm\n        }\n        if (index(\",\" st \",\", \",SchedulingDisabled,\") > 0) {\n          printf \"WARN %s cordoned\\n\", nm\n        }\n        if (sw != \"off\") {\n          printf \"ISSUE %s swap-on\\n\", nm\n        }\n        if (cg != \"systemd\") {\n          printf \"ISSUE %s cgroup-%s\\n\", nm, cg\n        }\n        if (rl == \"worker\" && mi > cp_min) {\n          printf \"ISSUE %s newer-than-cp\\n\", nm\n        } else if (rl == \"worker\" && (t_minor - mi) > 3) {\n          printf \"ISSUE %s skew-after-hop\\n\", nm\n        }\n      }\n    }\n  ')\n  printf '%s\\n' \"$tmp_out\" | grep '^HEADER ' | sed 's/^HEADER //'\n  issues=$(printf '%s\\n' \"$tmp_out\" | grep '^ISSUE ' | LC_ALL=C sort -u || true)\n  warns=$(printf '%s\\n' \"$tmp_out\" | grep '^WARN ' | LC_ALL=C sort -u || true)\n  if [ -n \"$issues\" ]; then\n    printf '%s\\n' \"$issues\"\n  fi\n  if [ -n \"$warns\" ]; then\n    printf '%s\\n' \"$warns\"\n  fi\n  if [ -n \"$issues\" ]; then\n    printf 'VERDICT=BLOCKED\\n'\n  elif [ -n \"$warns\" ]; then\n    printf 'VERDICT=READY_WITH_WARNINGS\\n'\n  else\n    printf 'VERDICT=READY\\n'\n  fi\n}",
   "rubric": [
    [
     "parse",
     "Parses 6-field pipe rows, trims whitespace, strips optional v prefix, and skips comments/headers/dirty rows",
     "Đọc đúng dòng 6 trường ngăn bởi dấu gạch đứng, cắt khoảng trắng, bỏ tiền tố v và lọc bỏ dòng chú thích/tiêu đề/bẩn",
     1
    ],
    [
     "cluster_rules",
     "Enforces no-control-plane, HA cp-skew (>1), downgrade, and skip-minor (>1) rules accurately",
     "Kiểm đúng các luật cấp cụm: thiếu control-plane, lệch giữa các cp (>1), hạ cấp và nhảy cóc minor (>1)",
     1
    ],
    [
     "host_rules",
     "Checks Ready prefix, SchedulingDisabled warning, swap=off, cgroup=systemd, and worker skew bounds (<=3 behind, not newer than cp_min)",
     "Kiểm đúng trạng thái Ready, cảnh báo SchedulingDisabled, swap=off, cgroup=systemd và biên lệch worker (<=3 bản cũ hơn, không mới hơn cp_min)",
     1
    ],
    [
     "format",
     "Sorts ISSUE and WARN deterministically with LC_ALL=C sort -u and emits exact summary and VERDICT lines",
     "Sắp xếp ISSUE và WARN tất định bằng LC_ALL=C sort -u và in đúng dòng tóm tắt cùng VERDICT",
     1
    ]
   ],
   "sai": [
    [
     "Off-by-one on worker 3-minor skew (>= 3 instead of > 3)",
     "else if (rl == \"worker\" && (t_minor - mi) > 3)",
     "else if (rl == \"worker\" && (t_minor - mi) >= 3)"
    ],
    [
     "Treats Ready,SchedulingDisabled as not-ready",
     "if (st !~ /^Ready(,|$)/)",
     "if (st != \"Ready\")"
    ],
    [
     "Forgets to strip optional leading v from VERSION",
     "sub(/^v/, \"\", v)",
     "# forgot to strip v"
    ],
    [
     "Flags control-plane host as newer-than-cp during HA mid-upgrade",
     "if (rl == \"worker\" && mi > cp_min)",
     "if (mi > cp_min)"
    ],
    [
     "Ignores WARN when computing final VERDICT",
     "elif [ -n \"$warns\" ]; then\n    printf 'VERDICT=READY_WITH_WARNINGS\\n'",
     "elif [ -n \"$warns\" ]; then\n    printf 'VERDICT=READY\\n'"
    ]
   ],
   "dung": [
    [
     "Filter comments and blank lines with grep/sed before awk",
     "tmp_out=$(awk -F'|' -v target=\"$target\" '",
     "tmp_out=$(sed 's/^[ \\t]*//; s/[ \\t]*$//' | grep -v '^$' | grep -v '^#' | awk -F'|' -v target=\"$target\" '"
    ]
   ],
   "ket_qua": "=== CASE 1: clean ===\nTARGET=1.37 HOSTS=5 CP=3 WORKERS=2\nVERDICT=READY\n=== CASE 2: HA mid-upgrade + cordoned ===\nTARGET=1.37 HOSTS=4 CP=2 WORKERS=2\nWARN w1 cordoned\nVERDICT=READY_WITH_WARNINGS\n=== CASE 3: multiple issues + dirty ===\nTARGET=1.37 HOSTS=4 CP=2 WORKERS=2\nISSUE cp2 not-ready\nISSUE cp2 swap-on\nISSUE w1 cgroup-cgroupfs\nISSUE w1 skew-after-hop\nISSUE w2 newer-than-cp\nVERDICT=BLOCKED\n=== CASE 4: skip minor + HA skew ===\nTARGET=1.37 HOSTS=3 CP=2 WORKERS=1\nISSUE cluster cp-skew-35-37\nISSUE cluster skip-minor-35-to-37\nVERDICT=BLOCKED\n=== CASE 5: downgrade ===\nTARGET=1.36 HOSTS=2 CP=1 WORKERS=1\nISSUE cluster downgrade-37-to-36\nVERDICT=BLOCKED\n=== CASE 6: no control plane ===\nTARGET=1.37 HOSTS=1 CP=0 WORKERS=1\nISSUE cluster no-control-plane\nVERDICT=BLOCKED"
  },
  {
   "id": "PT1-B",
   "points": 4,
   "en": "<p>During an on-call shift, you collect a combined snapshot of etcd member registration, endpoint status, and active alarms. Implement the Bash function <code>triage_etcd</code> that reads the snapshot from <code>stdin</code>, takes the backend space quota in MiB as a non-negative integer in <code>$1</code> (for example <code>2048</code>), and prints a deterministic ASCII triage report with the recommended recovery or maintenance action.</p><p><b>Input format:</b> trim whitespace around each line and pipe-delimited field; ignore blank lines, comment lines starting with <code>#</code>, and malformed lines (unrecognized record type, wrong field count, or missing required identifier below). Three valid record types exist (numeric fields <code>db_size_mb</code>, <code>in_use_mb</code>, <code>raft_term</code>, <code>raft_index</code> are non-negative integers and <code>&lt;is_leader&gt;</code> is <code>true</code> or <code>false</code>):</p><ul><li><code>MEMBER|&lt;id&gt;|&lt;name&gt;|&lt;state&gt;</code> (4 fields; non-empty <code>&lt;id&gt;</code> and <code>&lt;name&gt;</code>) — registered etcd members. Keep the first record per <code>&lt;id&gt;</code> (ignore later duplicate <code>&lt;id&gt;</code>s); distinct member IDs have distinct <code>&lt;name&gt;</code> values. Let <code>N</code> be the count of unique registered members and quorum <code>Q = floor(N / 2) + 1</code> (or <code>0</code> if <code>N = 0</code>).</li><li><code>STATUS|&lt;id&gt;|&lt;db_size_mb&gt;|&lt;in_use_mb&gt;|&lt;is_leader&gt;|&lt;raft_term&gt;|&lt;raft_index&gt;</code> (7 fields; non-empty <code>&lt;id&gt;</code>) — responding members only; ignore any <code>STATUS</code> whose <code>&lt;id&gt;</code> is not in the registered <code>MEMBER</code> set. If duplicate <code>STATUS</code> records share the same <code>&lt;id&gt;</code>, the last one overrides earlier ones. Let <code>ALIVE</code> be the count of registered members with a <code>STATUS</code> record.</li><li><code>ALARM|&lt;type&gt;</code> (2 fields; non-empty <code>&lt;type&gt;</code>) — active alarms such as <code>NOSPACE</code>.</li></ul><p><b>Summary line (always first):</b> <code>MEMBERS=&lt;N&gt; QUORUM=&lt;Q&gt; ALIVE=&lt;ALIVE&gt; QUORUM_OK=&lt;yes|no&gt; LEADER=&lt;name|none|multiple&gt;</code>, where <code>QUORUM_OK</code> is <code>yes</code> iff <code>N &gt; 0</code> and <code>ALIVE &gt;= Q</code>. If <code>QUORUM_OK=no</code> or zero responding registered members report <code>is_leader=true</code>, print <code>LEADER=none</code>; if more than one reports <code>true</code>, print <code>LEADER=multiple</code>; otherwise print the leader's <code>&lt;name&gt;</code>.</p><p><b>Findings (all unique lines sorted with <code>LC_ALL=C sort -u</code>):</b></p><ul><li>If <code>N &gt; 0</code> and <code>N</code> is even: <code>FINDING even-cluster-size &lt;N&gt;</code>.</li><li>If <code>QUORUM_OK=yes</code> and leader count is not 1: <code>FINDING leader-anomaly count=&lt;c&gt;</code>.</li><li>For each registered member missing a <code>STATUS</code> record: <code>FINDING unreachable &lt;name&gt;</code>.</li><li>For each responding registered member: if <code>ALIVE &gt;= 2</code> and <code>max_raft_index - raft_index &gt; 1000</code>, emit <code>FINDING lag &lt;name&gt; behind=&lt;diff&gt;</code>. If <code>quota_mb &gt; 0</code> and integer floor <code>pct = floor(db_size_mb * 100 / quota_mb) &gt;= 80</code>, emit <code>FINDING quota-high &lt;name&gt; pct=&lt;pct&gt;</code>. If <code>db_size_mb &gt;= 100</code> and integer floor <code>unused = floor((db_size_mb - in_use_mb) * 100 / db_size_mb) &gt;= 50</code>, emit <code>FINDING fragmented &lt;name&gt; unused_pct=&lt;unused&gt;</code>.</li><li>For each unique alarm type (regardless of <code>N</code>, including when <code>N = 0</code>): <code>FINDING alarm &lt;type&gt;</code>.</li></ul><p><b>Action decision (first matching rule):</b></p><ol><li>If <code>N = 0</code>: <code>ACTION=CHECK_INPUT</code></li><li>Else if <code>QUORUM_OK=no</code>: <code>ACTION=RESTORE_SNAPSHOT</code></li><li>Else if alarm <code>NOSPACE</code> is active and <code>ALIVE &lt; N</code>: <code>ACTION=REPLACE_MEMBER_FIRST</code></li><li>Else if alarm <code>NOSPACE</code> is active and <code>ALIVE = N</code>: <code>ACTION=COMPACT_DEFRAG_DISARM</code></li><li>Else if <code>ALIVE &lt; N</code>: <code>ACTION=REMOVE_AND_ADD_MEMBER</code></li><li>Else if any <code>quota-high</code> or <code>fragmented</code> finding exists: <code>ACTION=DEFRAG_ONE_BY_ONE</code></li><li>Else: <code>ACTION=HEALTHY</code></li></ol><p>If <code>ACTION</code> is <code>DEFRAG_ONE_BY_ONE</code> or <code>COMPACT_DEFRAG_DISARM</code>, print one extra final line <code>DEFRAG_ORDER=&lt;comma-separated names&gt;</code> listing all responding registered followers (<code>is_leader=false</code>) first sorted by <code>LC_ALL=C</code>, followed by all responding registered leaders (<code>is_leader=true</code>) sorted by <code>LC_ALL=C</code> (so 0 leaders emits only sorted followers, and multiple leaders emits all sorted followers followed by all sorted leaders). Must work on Bash 3.2 (macOS) and Bash 5 using only standard POSIX tools.</p>",
   "vi": "<p>Trong ca trực, bạn thu thập bản chụp tổng hợp gồm danh sách thành viên etcd, trạng thái các endpoint và các cảnh báo đang bật. Hãy cài đặt hàm Bash <code>triage_etcd</code> đọc dữ liệu từ <code>stdin</code>, nhận hạn mức dung lượng tính theo MiB là số nguyên không âm ở <code>$1</code> (ví dụ <code>2048</code>) và in báo cáo phân loại ASCII tất định kèm hành động khuyến nghị.</p><p><b>Định dạng đầu vào:</b> cắt khoảng trắng ở hai đầu mỗi dòng và mỗi trường ngăn bởi <code>|</code>; bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code> và dòng sai định dạng (loại bản ghi lạ, sai số trường hoặc thiếu định danh bắt buộc nêu dưới). Có ba loại bản ghi hợp lệ (các trường số <code>db_size_mb</code>, <code>in_use_mb</code>, <code>raft_term</code>, <code>raft_index</code> là số nguyên không âm và <code>&lt;is_leader&gt;</code> là <code>true</code> hoặc <code>false</code>):</p><ul><li><code>MEMBER|&lt;id&gt;|&lt;name&gt;|&lt;state&gt;</code> (4 trường; <code>&lt;id&gt;</code> và <code>&lt;name&gt;</code> khác rỗng) — thành viên đã đăng ký. Giữ bản ghi đầu tiên cho mỗi <code>&lt;id&gt;</code> (bỏ qua các <code>&lt;id&gt;</code> trùng về sau); các <code>&lt;id&gt;</code> khác nhau có <code>&lt;name&gt;</code> khác nhau. Gọi <code>N</code> là số thành viên đăng ký và quorum <code>Q = floor(N / 2) + 1</code> (hoặc <code>0</code> nếu <code>N = 0</code>).</li><li><code>STATUS|&lt;id&gt;|&lt;db_size_mb&gt;|&lt;in_use_mb&gt;|&lt;is_leader&gt;|&lt;raft_term&gt;|&lt;raft_index&gt;</code> (7 trường; <code>&lt;id&gt;</code> khác rỗng) — chỉ có ở thành viên trả lời được; bỏ qua bản ghi <code>STATUS</code> có <code>&lt;id&gt;</code> không thuộc danh sách <code>MEMBER</code>. Nếu có nhiều <code>STATUS</code> trùng <code>&lt;id&gt;</code>, bản ghi sau ghi đè bản ghi trước. Gọi <code>ALIVE</code> là số thành viên đã đăng ký có bản ghi <code>STATUS</code>.</li><li><code>ALARM|&lt;type&gt;</code> (2 trường; <code>&lt;type&gt;</code> khác rỗng) — các cảnh báo đang bật, ví dụ <code>NOSPACE</code>.</li></ul><p><b>Dòng tóm tắt (luôn đứng đầu):</b> <code>MEMBERS=&lt;N&gt; QUORUM=&lt;Q&gt; ALIVE=&lt;ALIVE&gt; QUORUM_OK=&lt;yes|no&gt; LEADER=&lt;name|none|multiple&gt;</code>, trong đó <code>QUORUM_OK</code> là <code>yes</code> khi và chỉ khi <code>N &gt; 0</code> và <code>ALIVE &gt;= Q</code>. Nếu <code>QUORUM_OK=no</code> hoặc không thành viên nào báo <code>is_leader=true</code> thì in <code>LEADER=none</code>; nếu có nhiều hơn một thì in <code>LEADER=multiple</code>; ngược lại in <code>&lt;name&gt;</code> của leader.</p><p><b>Các phát hiện (mọi dòng duy nhất sắp xếp bằng <code>LC_ALL=C sort -u</code>):</b></p><ul><li>Nếu <code>N &gt; 0</code> và <code>N</code> chẵn: <code>FINDING even-cluster-size &lt;N&gt;</code>.</li><li>Nếu <code>QUORUM_OK=yes</code> và số leader khác 1: <code>FINDING leader-anomaly count=&lt;c&gt;</code>.</li><li>Với mỗi thành viên đăng ký không có bản ghi <code>STATUS</code>: <code>FINDING unreachable &lt;name&gt;</code>.</li><li>Với mỗi thành viên đăng ký có trả lời: nếu <code>ALIVE &gt;= 2</code> và <code>max_raft_index - raft_index &gt; 1000</code>, in <code>FINDING lag &lt;name&gt; behind=&lt;diff&gt;</code>. Nếu <code>quota_mb &gt; 0</code> và phần nguyên <code>pct = floor(db_size_mb * 100 / quota_mb) &gt;= 80</code>, in <code>FINDING quota-high &lt;name&gt; pct=&lt;pct&gt;</code>. Nếu <code>db_size_mb &gt;= 100</code> và phần nguyên <code>unused = floor((db_size_mb - in_use_mb) * 100 / db_size_mb) &gt;= 50</code>, in <code>FINDING fragmented &lt;name&gt; unused_pct=&lt;unused&gt;</code>.</li><li>Với mỗi loại cảnh báo duy nhất (bất kể giá trị <code>N</code>, kể cả khi <code>N = 0</code>): <code>FINDING alarm &lt;type&gt;</code>.</li></ul><p><b>Quyết định hành động (chọn luật khớp đầu tiên):</b></p><ol><li>Nếu <code>N = 0</code>: <code>ACTION=CHECK_INPUT</code></li><li>Ngược lại nếu <code>QUORUM_OK=no</code>: <code>ACTION=RESTORE_SNAPSHOT</code></li><li>Ngược lại nếu có cảnh báo <code>NOSPACE</code> và <code>ALIVE &lt; N</code>: <code>ACTION=REPLACE_MEMBER_FIRST</code></li><li>Ngược lại nếu có cảnh báo <code>NOSPACE</code> và <code>ALIVE = N</code>: <code>ACTION=COMPACT_DEFRAG_DISARM</code></li><li>Ngược lại nếu <code>ALIVE &lt; N</code>: <code>ACTION=REMOVE_AND_ADD_MEMBER</code></li><li>Ngược lại nếu có bất kỳ phát hiện <code>quota-high</code> hoặc <code>fragmented</code> nào: <code>ACTION=DEFRAG_ONE_BY_ONE</code></li><li>Ngược lại: <code>ACTION=HEALTHY</code></li></ol><p>Nếu <code>ACTION</code> là <code>DEFRAG_ONE_BY_ONE</code> hoặc <code>COMPACT_DEFRAG_DISARM</code>, in thêm một dòng cuối <code>DEFRAG_ORDER=&lt;tên ngăn bằng dấu phẩy&gt;</code> liệt kê mọi follower đang sống (<code>is_leader=false</code>) sắp theo <code>LC_ALL=C</code> trước, tiếp theo là mọi leader đang sống (<code>is_leader=true</code>) sắp theo <code>LC_ALL=C</code> (nên nếu không có leader thì chỉ in các follower đã sắp xếp, còn có nhiều leader thì in hết follower đã sắp xếp rồi đến hết leader đã sắp xếp). Mã phải chạy được ở cả Bash 3.2 (macOS) lẫn Bash 5, chỉ dùng công cụ POSIX chuẩn.</p>",
   "cho": "# Sample etcd triage snapshots (member list + endpoint status + alarm list)\n# Records:\n#   MEMBER|<id>|<name>|<state>\n#   STATUS|<id>|<db_size_mb>|<in_use_mb>|<is_leader>|<raft_term>|<raft_index>\n#   ALARM|<type>\n\nread -r -d '' ETCD_HEALTHY << 'EOF' || true\n# Healthy 3-member etcd cluster\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nSTATUS|m1|120|90|false|5|50210\nSTATUS|m2|120|92|true|5|50210\nSTATUS|m3|120|91|false|5|50209\nEOF\n\nread -r -d '' ETCD_FRAG_QUOTA << 'EOF' || true\n# All alive, fragmented and >= 80% of 2048 MiB quota, plus stale unregistered status\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nSTATUS|m1|1840|320|false|8|61000\nSTATUS|m2|1840|320|true|8|61000\nSTATUS|m3|1840|320|false|8|60998\nSTATUS|m9|200|100|false|8|61000\nEOF\n\nread -r -d '' ETCD_NOSPACE_ALL_UP << 'EOF' || true\n# NOSPACE alarm with all 3 members responding, cp3 lagging by > 1000 Raft entries\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nSTATUS|m1|2048|410|true|9|90500\nSTATUS|m2|2048|410|false|9|90495\nSTATUS|m3|2048|410|false|9|89000\nALARM|NOSPACE\nEOF\n\nread -r -d '' ETCD_DEGRADED_NOSPACE << 'EOF' || true\n# 2/3 alive (quorum holds) AND NOSPACE alarm -> must replace member before defrag\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nSTATUS|m1|2048|500|true|12|91000\nSTATUS|m2|2048|500|false|12|91000\nALARM|NOSPACE\nEOF\n\nread -r -d '' ETCD_ONE_DOWN << 'EOF' || true\n# 2/3 alive, DB healthy -> do NOT restore snapshot; remove and add member\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nSTATUS|m1|140|110|false|6|70010\nSTATUS|m2|140|110|true|6|70010\nEOF\n\nread -r -d '' ETCD_EVEN_LOST_QUORUM << 'EOF' || true\n# 4-member even cluster, 2 down -> quorum is 3, only 2 alive -> lost quorum\nMEMBER|m1|cp1|started\nMEMBER|m2|cp2|started\nMEMBER|m3|cp3|started\nMEMBER|m4|cp4|started\nSTATUS|m1|150|120|false|15|80000\nSTATUS|m2|150|120|false|15|80000\nEOF",
   "viet": "triage_etcd() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1: healthy ===\"\nprintf '%s\\n' \"$ETCD_HEALTHY\" | triage_etcd 2048\necho \"=== CASE 2: fragmented + high quota + stale status ===\"\nprintf '%s\\n' \"$ETCD_FRAG_QUOTA\" | triage_etcd 2048\necho \"=== CASE 3: NOSPACE all up + lag ===\"\nprintf '%s\\n' \"$ETCD_NOSPACE_ALL_UP\" | triage_etcd 2048\necho \"=== CASE 4: degraded + NOSPACE ===\"\nprintf '%s\\n' \"$ETCD_DEGRADED_NOSPACE\" | triage_etcd 2048\necho \"=== CASE 5: one member down (quorum holds) ===\"\nprintf '%s\\n' \"$ETCD_ONE_DOWN\" | triage_etcd 2048\necho \"=== CASE 6: even cluster lost quorum ===\"\nprintf '%s\\n' \"$ETCD_EVEN_LOST_QUORUM\" | triage_etcd 2048",
   "giai": "triage_etcd() {\n  local quota_mb=\"$1\"\n  local tmp_out findings followers leaders defrag_list action\n  tmp_out=$(awk -F'|' -v quota_mb=\"$quota_mb\" '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    BEGIN {\n      n_mem = 0\n    }\n    {\n      raw = trim($0)\n      if (raw == \"\" || substr(raw, 1, 1) == \"#\") next\n      kind = trim($1)\n      if (kind == \"MEMBER\" && NF == 4) {\n        id = trim($2); nm = trim($3); st = trim($4)\n        if (id != \"\" && nm != \"\" && !(id in mem_name)) {\n          n_mem++\n          mem_ids[n_mem] = id\n          mem_name[id] = nm\n          mem_state[id] = st\n        }\n      } else if (kind == \"STATUS\" && NF == 7) {\n        id = trim($2)\n        if (id != \"\") {\n          seen_st[id] = 1\n          db_mb[id] = trim($3) + 0\n          use_mb[id] = trim($4) + 0\n          is_ldr[id] = trim($5)\n          r_term[id] = trim($6) + 0\n          r_idx[id] = trim($7) + 0\n        }\n      } else if (kind == \"ALARM\" && NF == 2) {\n        atype = trim($2)\n        if (atype != \"\") {\n          alarms[atype] = 1\n        }\n      }\n    }\n    END {\n      quorum = int(n_mem / 2) + 1\n      if (n_mem == 0) quorum = 0\n      alive = 0; ldr_cnt = 0; ldr_name = \"none\"; max_idx = -1\n      for (i = 1; i <= n_mem; i++) {\n        id = mem_ids[i]\n        if (id in seen_st) {\n          alive++\n          if (r_idx[id] > max_idx) max_idx = r_idx[id]\n          if (is_ldr[id] == \"true\") {\n            ldr_cnt++\n            ldr_name = mem_name[id]\n          }\n        }\n      }\n      quorum_ok = (n_mem > 0 && alive >= quorum) ? \"yes\" : \"no\"\n      if (quorum_ok == \"no\") {\n        ldr_disp = \"none\"\n      } else if (ldr_cnt == 0) {\n        ldr_disp = \"none\"\n      } else if (ldr_cnt > 1) {\n        ldr_disp = \"multiple\"\n      } else {\n        ldr_disp = ldr_name\n      }\n      printf \"SUMMARY MEMBERS=%d QUORUM=%d ALIVE=%d QUORUM_OK=%s LEADER=%s\\n\", n_mem, quorum, alive, quorum_ok, ldr_disp\n      if (n_mem > 0 && (n_mem % 2) == 0) {\n        printf \"FINDING even-cluster-size %d\\n\", n_mem\n      }\n      if (quorum_ok == \"yes\" && ldr_cnt != 1) {\n        printf \"FINDING leader-anomaly count=%d\\n\", ldr_cnt\n      }\n      need_defrag = 0\n      for (i = 1; i <= n_mem; i++) {\n        id = mem_ids[i]; nm = mem_name[id]\n        if (!(id in seen_st)) {\n          printf \"FINDING unreachable %s\\n\", nm\n          continue\n        }\n        if (is_ldr[id] == \"true\") {\n          printf \"LDR %s\\n\", nm\n        } else {\n          printf \"FLW %s\\n\", nm\n        }\n        if (alive >= 2 && (max_idx - r_idx[id]) > 1000) {\n          printf \"FINDING lag %s behind=%d\\n\", nm, (max_idx - r_idx[id])\n        }\n        if (quota_mb > 0) {\n          pct = int((db_mb[id] * 100) / quota_mb)\n          if (pct >= 80) {\n            printf \"FINDING quota-high %s pct=%d\\n\", nm, pct\n            need_defrag = 1\n          }\n        }\n        if (db_mb[id] >= 100) {\n          frag = int(((db_mb[id] - use_mb[id]) * 100) / db_mb[id])\n          if (frag >= 50) {\n            printf \"FINDING fragmented %s unused_pct=%d\\n\", nm, frag\n            need_defrag = 1\n          }\n        }\n      }\n      has_nospace = 0\n      for (a in alarms) {\n        printf \"FINDING alarm %s\\n\", a\n        if (a == \"NOSPACE\") has_nospace = 1\n      }\n      if (n_mem == 0) {\n        act = \"CHECK_INPUT\"\n      } else if (quorum_ok == \"no\") {\n        act = \"RESTORE_SNAPSHOT\"\n      } else if (has_nospace == 1) {\n        if (alive < n_mem) act = \"REPLACE_MEMBER_FIRST\"\n        else act = \"COMPACT_DEFRAG_DISARM\"\n      } else if (alive < n_mem) {\n        act = \"REMOVE_AND_ADD_MEMBER\"\n      } else if (need_defrag == 1) {\n        act = \"DEFRAG_ONE_BY_ONE\"\n      } else {\n        act = \"HEALTHY\"\n      }\n      printf \"ACTION_LINE %s\\n\", act\n    }\n  ')\n  printf '%s\\n' \"$tmp_out\" | grep '^SUMMARY ' | sed 's/^SUMMARY //'\n  findings=$(printf '%s\\n' \"$tmp_out\" | grep '^FINDING ' | LC_ALL=C sort -u || true)\n  if [ -n \"$findings\" ]; then\n    printf '%s\\n' \"$findings\"\n  fi\n  action=$(printf '%s\\n' \"$tmp_out\" | grep '^ACTION_LINE ' | sed 's/^ACTION_LINE //')\n  printf 'ACTION=%s\\n' \"$action\"\n  if [ \"$action\" = \"DEFRAG_ONE_BY_ONE\" ] || [ \"$action\" = \"COMPACT_DEFRAG_DISARM\" ]; then\n    followers=$(printf '%s\\n' \"$tmp_out\" | grep '^FLW ' | sed 's/^FLW //' | LC_ALL=C sort || true)\n    leaders=$(printf '%s\\n' \"$tmp_out\" | grep '^LDR ' | sed 's/^LDR //' | LC_ALL=C sort || true)\n    defrag_list=$(printf '%s\\n%s\\n' \"$followers\" \"$leaders\" | grep -v '^$' | tr '\\n' ',' | sed 's/,$//')\n    printf 'DEFRAG_ORDER=%s\\n' \"$defrag_list\"\n  fi\n}",
   "rubric": [
    [
     "quorum",
     "Computes quorum = floor(N/2)+1, counts only registered responding members, and detects even cluster size and quorum loss",
     "Tính đúng quorum = floor(N/2)+1, chỉ đếm STATUS của thành viên đã đăng ký, phát hiện cụm chẵn và mất quorum",
     1
    ],
    [
     "findings",
     "Detects unreachable members, Raft index lag (>1000), quota >= 80%, fragmentation unused >= 50%, and active alarms",
     "Phát hiện đúng thành viên mất kết nối, tụt Raft index (>1000), dung lượng >= 80% quota, phân mảnh >= 50% và cảnh báo alarm",
     1
    ],
    [
     "actions",
     "Applies the exact triage priority tree (quorum loss -> restore; degraded+NOSPACE -> replace first; healthy+NOSPACE -> compact/defrag/disarm; degraded -> remove/add)",
     "Áp đúng thứ tự quyết định xử lý (mất quorum -> restore; thiếu máy+NOSPACE -> thay máy trước; đủ máy+NOSPACE -> compact/defrag/disarm; thiếu máy -> remove/add)",
     1
    ],
    [
     "defrag_order",
     "Emits DEFRAG_ORDER with followers sorted by LC_ALL=C first and leader last whenever defrag is required",
     "In đúng DEFRAG_ORDER gồm follower sắp theo LC_ALL=C trước và leader sau cùng khi hành động cần defrag",
     1
    ]
   ],
   "sai": [
    [
     "Wrong quorum formula for even clusters: (N+1)/2 instead of N/2+1",
     "quorum = int(n_mem / 2) + 1",
     "quorum = int((n_mem + 1) / 2)"
    ],
    [
     "Defrags leader first instead of followers first",
     "defrag_list=$(printf '%s\\n%s\\n' \"$followers\" \"$leaders\" | grep -v '^$' | tr '\\n' ',' | sed 's/,$//')",
     "defrag_list=$(printf '%s\\n%s\\n' \"$leaders\" \"$followers\" | grep -v '^$' | tr '\\n' ',' | sed 's/,$//')"
    ],
    [
     "Suggests COMPACT_DEFRAG_DISARM even when a member is down",
     "if (alive < n_mem) act = \"REPLACE_MEMBER_FIRST\"\n        else act = \"COMPACT_DEFRAG_DISARM\"",
     "act = \"COMPACT_DEFRAG_DISARM\""
    ],
    [
     "Suggests RESTORE_SNAPSHOT whenever any member is down even if quorum holds",
     "else if (alive < n_mem) {\n        act = \"REMOVE_AND_ADD_MEMBER\"",
     "else if (alive < n_mem) {\n        act = \"RESTORE_SNAPSHOT\""
    ],
    [
     "Uses in-use percentage instead of unused percentage for fragmentation",
     "frag = int(((db_mb[id] - use_mb[id]) * 100) / db_mb[id])",
     "frag = int((use_mb[id] * 100) / db_mb[id])"
    ]
   ],
   "dung": [
    [
     "Compute quorum with (n_mem - (n_mem % 2)) / 2 + 1",
     "quorum = int(n_mem / 2) + 1",
     "quorum = ((n_mem - (n_mem % 2)) / 2) + 1"
    ]
   ],
   "ket_qua": "=== CASE 1: healthy ===\nMEMBERS=3 QUORUM=2 ALIVE=3 QUORUM_OK=yes LEADER=cp2\nACTION=HEALTHY\n=== CASE 2: fragmented + high quota + stale status ===\nMEMBERS=3 QUORUM=2 ALIVE=3 QUORUM_OK=yes LEADER=cp2\nFINDING fragmented cp1 unused_pct=82\nFINDING fragmented cp2 unused_pct=82\nFINDING fragmented cp3 unused_pct=82\nFINDING quota-high cp1 pct=89\nFINDING quota-high cp2 pct=89\nFINDING quota-high cp3 pct=89\nACTION=DEFRAG_ONE_BY_ONE\nDEFRAG_ORDER=cp1,cp3,cp2\n=== CASE 3: NOSPACE all up + lag ===\nMEMBERS=3 QUORUM=2 ALIVE=3 QUORUM_OK=yes LEADER=cp1\nFINDING alarm NOSPACE\nFINDING fragmented cp1 unused_pct=79\nFINDING fragmented cp2 unused_pct=79\nFINDING fragmented cp3 unused_pct=79\nFINDING lag cp3 behind=1500\nFINDING quota-high cp1 pct=100\nFINDING quota-high cp2 pct=100\nFINDING quota-high cp3 pct=100\nACTION=COMPACT_DEFRAG_DISARM\nDEFRAG_ORDER=cp2,cp3,cp1\n=== CASE 4: degraded + NOSPACE ===\nMEMBERS=3 QUORUM=2 ALIVE=2 QUORUM_OK=yes LEADER=cp1\nFINDING alarm NOSPACE\nFINDING fragmented cp1 unused_pct=75\nFINDING fragmented cp2 unused_pct=75\nFINDING quota-high cp1 pct=100\nFINDING quota-high cp2 pct=100\nFINDING unreachable cp3\nACTION=REPLACE_MEMBER_FIRST\n=== CASE 5: one member down (quorum holds) ===\nMEMBERS=3 QUORUM=2 ALIVE=2 QUORUM_OK=yes LEADER=cp2\nFINDING unreachable cp3\nACTION=REMOVE_AND_ADD_MEMBER\n=== CASE 6: even cluster lost quorum ===\nMEMBERS=4 QUORUM=3 ALIVE=2 QUORUM_OK=no LEADER=none\nFINDING even-cluster-size 4\nFINDING unreachable cp3\nFINDING unreachable cp4\nACTION=RESTORE_SNAPSHOT"
  }
 ]
});
