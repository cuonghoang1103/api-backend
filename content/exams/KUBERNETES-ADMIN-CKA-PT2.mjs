/**
 * Kubernetes Administration (CKA): đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 5 tới 8), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/KUBERNETES-ADMIN-CKA-PT2.mjs --apply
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
 "thuTu": 2,
 "ma": "PT2",
 "tu": 5,
 "den": 8,
 "tenEn": "Cluster Security, Networking, Scheduling, and Multi-Tenant Quotas",
 "tenVi": "Bảo mật cụm, Mạng, Lập lịch và Hạn mức đa đội",
 "moTaEn": "Assesses CKA operational skills across cluster PKI, certificate renewal, RBAC, audit logging, Secret encryption, CNI, CoreDNS, Services, Gateway API, scheduling, and multi-tenant resource controls. Includes 24 scenario-based questions and 2 Bash/POSIX awk operational tasks.",
 "moTaVi": "Đánh giá kỹ năng vận hành CKA qua PKI cụm, gia hạn chứng chỉ, RBAC, audit log, mã hoá Secret, CNI, CoreDNS, Service, Gateway API, lập lịch và kiểm soát tài nguyên đa đội. Gồm 24 câu trắc nghiệm tình huống và 2 bài lập trình Bash/awk chuẩn POSIX.",
 "cau": [
  {
   "ch": 5,
   "nguon": "cka-5-1-pki",
   "en": "After restoring <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> on a kubeadm control plane, <code>kubectl get nodes</code> works, but <code>metrics-server</code> (an aggregated API) fails TLS verification on forwarded requests. You inspect the flags:<pre><code>--client-ca-file=/etc/kubernetes/pki/ca.crt\n--tls-cert-file=/etc/kubernetes/pki/apiserver.crt\n--etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt\n--etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt\n--requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt\n--proxy-client-cert-file=/etc/kubernetes/pki/apiserver.crt\n--proxy-client-key-file=/etc/kubernetes/pki/apiserver.key</code></pre>What is wrong, and how do you fix it?",
   "vi": "Sau khi khôi phục <code>/etc/kubernetes/manifests/kube-apiserver.yaml</code> trên control plane kubeadm, <code>kubectl get nodes</code> chạy bình thường nhưng <code>metrics-server</code> (một aggregated API) lỗi xác minh TLS khi nhận yêu cầu chuyển tiếp. Bạn xem các cờ:<pre><code>--client-ca-file=/etc/kubernetes/pki/ca.crt\n--tls-cert-file=/etc/kubernetes/pki/apiserver.crt\n--etcd-cafile=/etc/kubernetes/pki/etcd/ca.crt\n--etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt\n--requestheader-client-ca-file=/etc/kubernetes/pki/front-proxy-ca.crt\n--proxy-client-cert-file=/etc/kubernetes/pki/apiserver.crt\n--proxy-client-key-file=/etc/kubernetes/pki/apiserver.key</code></pre>Cờ nào sai và sửa thế nào?",
   "pa": [
    [
     "<code>--proxy-client-cert-file</code> and <code>--proxy-client-key-file</code> use <code>apiserver.*</code>; switch to <code>front-proxy-client.crt</code> and <code>front-proxy-client.key</code>.",
     "<code>--proxy-client-cert-file</code> và <code>--proxy-client-key-file</code> đang trỏ <code>apiserver.*</code>; đổi sang <code>front-proxy-client.crt</code> và <code>front-proxy-client.key</code>."
    ],
    [
     "<code>--requestheader-client-ca-file</code> uses a separate CA; point it to <code>/etc/kubernetes/pki/ca.crt</code> so aggregated APIs trust <code>apiserver.crt</code>.",
     "<code>--requestheader-client-ca-file</code> đang dùng CA riêng; đổi sang <code>/etc/kubernetes/pki/ca.crt</code> để aggregated API tin <code>apiserver.crt</code>."
    ],
    [
     "<code>--etcd-cafile</code> points to <code>etcd/ca.crt</code> instead of <code>/etc/kubernetes/pki/ca.crt</code>, preventing <code>kube-apiserver</code> from loading the front-proxy CA.",
     "<code>--etcd-cafile</code> đang trỏ <code>etcd/ca.crt</code> thay vì <code>/etc/kubernetes/pki/ca.crt</code>, khiến <code>kube-apiserver</code> không nạp được CA front-proxy."
    ],
    [
     "<code>--client-ca-file</code> must point to <code>/etc/kubernetes/pki/front-proxy-ca.crt</code> so <code>metrics-server</code> accepts client identities forwarded by the API server.",
     "<code>--client-ca-file</code> phải trỏ <code>/etc/kubernetes/pki/front-proxy-ca.crt</code> để <code>metrics-server</code> chấp nhận danh tính client do API server chuyển tiếp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A kubeadm cluster isolates trust across three CAs: the cluster CA, the etcd CA, and the front-proxy CA. When forwarding to an aggregated API, <code>kube-apiserver</code> must present <code>/etc/kubernetes/pki/front-proxy-client.crt</code> (signed by <code>front-proxy-ca.crt</code>) paired with its matching key <code>/etc/kubernetes/pki/front-proxy-client.key</code>, not <code>apiserver.crt</code>/<code>apiserver.key</code> (updating only the cert without the key would fail startup with a keypair mismatch). Pointing <code>--requestheader-client-ca-file</code> to <code>ca.crt</code> is wrong because it breaks CA separation and lets any cluster client certificate impersonate forwarded headers.",
   "gtVi": "Cụm kubeadm tách ba CA riêng biệt: CA cụm, CA etcd và CA front-proxy. Khi chuyển tiếp tới aggregated API, <code>kube-apiserver</code> phải xuất trình <code>/etc/kubernetes/pki/front-proxy-client.crt</code> (do <code>front-proxy-ca.crt</code> ký) cùng khoá khớp cặp <code>/etc/kubernetes/pki/front-proxy-client.key</code>, không phải <code>apiserver.crt</code>/<code>apiserver.key</code> (chỉ đổi tệp cert mà giữ nguyên key sẽ làm lệch cặp khoá khi khởi động). Đổi <code>--requestheader-client-ca-file</code> sang <code>ca.crt</code> là sai vì phá vỡ tách biệt CA, làm mọi chứng chỉ client của cụm có thể giả mạo header chuyển tiếp."
  },
  {
   "ch": 5,
   "nguon": "cka-5-2-gia-han",
   "en": "Twenty days before certificates expire on a single-control-plane kubeadm cluster, an engineer runs <code>sudo kubeadm certs renew all</code> and copies <code>/etc/kubernetes/admin.conf</code> to <code>~/.kube/config</code>. They run <code>openssl s_client -connect 127.0.0.1:6443</code>, see a new 364-day expiry date, and skip restarting the control plane static pods. Three weeks later, <code>kubectl get pods</code> still succeeds, yet new pods stay <code>Pending</code> and <code>kube-controller-manager</code> logs x509 expiry errors. Why?",
   "vi": "Hai mươi ngày trước khi chứng chỉ hết hạn trên cụm kubeadm một control plane, một kỹ sư chạy <code>sudo kubeadm certs renew all</code> và chép <code>/etc/kubernetes/admin.conf</code> sang <code>~/.kube/config</code>. Họ kiểm bằng <code>openssl s_client -connect 127.0.0.1:6443</code>, thấy hạn mới còn 364 ngày nên bỏ qua bước khởi động lại các static pod control plane. Ba tuần sau, <code>kubectl get pods</code> vẫn chạy, nhưng mọi pod mới kẹt <code>Pending</code> và <code>kube-controller-manager</code> báo lỗi x509 hết hạn. Vì sao?",
   "pa": [
    [
     "<code>kube-apiserver</code> reloads its serving cert dynamically, but <code>kube-scheduler</code> and <code>kube-controller-manager</code> keep their old embedded kubeconfig certs until restarted.",
     "<code>kube-apiserver</code> tự nạp lại chứng chỉ phục vụ, còn <code>kube-scheduler</code> và <code>kube-controller-manager</code> giữ chứng chỉ cũ nhúng trong kubeconfig tới khi khởi động lại."
    ],
    [
     "<code>kubeadm certs renew all</code> only renews <code>.crt</code> files in <code>/etc/kubernetes/pki/</code> and does not update certificates embedded inside <code>scheduler.conf</code> or <code>controller-manager.conf</code>.",
     "<code>kubeadm certs renew all</code> chỉ gia hạn tệp <code>.crt</code> trong <code>/etc/kubernetes/pki/</code> chứ không cập nhật chứng chỉ nhúng trong <code>scheduler.conf</code> và <code>controller-manager.conf</code>."
    ],
    [
     "<code>openssl s_client</code> reads <code>/etc/kubernetes/pki/apiserver.crt</code> directly from local disk instead of checking the live TLS certificate served by <code>kube-apiserver</code>.",
     "<code>openssl s_client</code> đọc thẳng tệp <code>/etc/kubernetes/pki/apiserver.crt</code> trên đĩa thay vì kiểm chứng chỉ TLS đang được <code>kube-apiserver</code> phục vụ."
    ],
    [
     "Running <code>renew all</code> before the 30-day window disables automatic client rotation for <code>kube-scheduler</code> and <code>kube-controller-manager</code> until the node reboots.",
     "Chạy <code>renew all</code> trước mốc 30 ngày làm tắt chế độ tự xoay chứng chỉ client của <code>kube-scheduler</code> và <code>kube-controller-manager</code> cho tới khi khởi động lại node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kube-apiserver</code> watches and reloads its serving certificate within about a minute, so <code>openssl s_client</code> shows the new date even without a restart. However, <code>kube-scheduler</code> and <code>kube-controller-manager</code> read their embedded client certificates from <code>.conf</code> files only at startup, so they fail once the old cert expires. The second option is wrong because <code>kubeadm certs renew all</code> does update all four embedded kubeconfig files on disk.",
   "gtVi": "<code>kube-apiserver</code> theo dõi và tự nạp lại chứng chỉ phục vụ sau khoảng một phút nên <code>openssl s_client</code> đã thấy hạn mới dù chưa khởi động lại. Ngược lại, <code>kube-scheduler</code> và <code>kube-controller-manager</code> chỉ đọc chứng chỉ client nhúng trong tệp <code>.conf</code> một lần lúc khởi động, nên chúng sẽ lỗi ngay khi bản cũ hết hạn. Phương án hai sai vì <code>kubeadm certs renew all</code> có cập nhật đủ cả bốn tệp kubeconfig trên đĩa."
  },
  {
   "ch": 5,
   "nguon": "cka-5-3-nguoi-dung-csr",
   "en": "Developer <code>minh</code> holds a valid client certificate (<code>CN=minh, O=team-dev</code>, 14 days left) and leaves the company. An admin deletes every <code>RoleBinding</code> in namespace <code>dev</code> for <code>team-dev</code> and assumes access is gone. Yet <code>minh</code> can still run <code>kubectl get nodes</code> and <code>kubectl auth whoami</code> still returns <code>minh</code>. What is happening, and how should the admin handle this?",
   "vi": "Lập trình viên <code>minh</code> có chứng chỉ client hợp lệ (<code>CN=minh, O=team-dev</code>, còn hạn 14 ngày) và vừa nghỉ việc. Quản trị viên xoá mọi <code>RoleBinding</code> của nhóm <code>team-dev</code> trong namespace <code>dev</code> rồi tưởng đã xong. Nhưng <code>minh</code> vẫn chạy được <code>kubectl get nodes</code> và <code>kubectl auth whoami</code> vẫn trả tên <code>minh</code>. Chuyện gì xảy ra và xử lý thế nào?",
   "pa": [
    [
     "Client certs cannot be revoked before expiry, and a <code>ClusterRoleBinding</code> for <code>team-dev</code> still remains; remove cluster bindings too (and rotate teammates to a new group if shared).",
     "Chứng chỉ không thu hồi được trước hạn và vẫn còn <code>ClusterRoleBinding</code> cho <code>team-dev</code>; phải gỡ cả binding cấp cụm và chuyển người ở lại sang nhóm mới."
    ],
    [
     "Deleting the <code>CertificateSigningRequest</code> named <code>minh</code> is required to revoke the signed certificate; once deleted, both <code>get nodes</code> and <code>whoami</code> fail immediately.",
     "Cần chạy <code>kubectl delete csr minh</code> để thu hồi chứng chỉ đã ký; khi xoá đối tượng CSR đó thì cả <code>get nodes</code> lẫn <code>whoami</code> đều bị từ chối ngay lập tức."
    ],
    [
     "Add a <code>ClusterRole</code> with a <code>deny</code> rule targeting user <code>minh</code> on <code>nodes</code> so <code>minh</code> loses access without modifying group bindings.",
     "Tạo một <code>ClusterRole</code> có luật <code>deny</code> nhắm vào user <code>minh</code> trên tài nguyên <code>nodes</code> để cắt quyền của riêng <code>minh</code> mà không ảnh hưởng đồng đội."
    ],
    [
     "<code>kube-apiserver</code> caches <code>RoleBinding</code> grants for 24 hours; restart the API server static pod so the deleted bindings in namespace <code>dev</code> take effect.",
     "<code>kube-apiserver</code> lưu đệm các <code>RoleBinding</code> trong 24 giờ; cần khởi động lại static pod API server để việc xoá binding ở namespace <code>dev</code> có hiệu lực."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Kubernetes has no revocation list for client certificates, so <code>minh</code>'s cert stays authenticated (<code>whoami</code> still works) until <code>notAfter</code>, and <code>get nodes</code> succeeds because a <code>ClusterRoleBinding</code> for <code>team-dev</code> was left behind. Deleting a <code>CSR</code> object never revokes an already-issued certificate, and RBAC is strictly additive with no <code>deny</code> rules.",
   "gtVi": "Kubernetes không có cơ chế thu hồi chứng chỉ client, nên thẻ của <code>minh</code> vẫn xác thực được (<code>whoami</code> vẫn trả tên) tới ngày hết hạn, còn <code>get nodes</code> chạy được vì quên gỡ <code>ClusterRoleBinding</code> của <code>team-dev</code>. Xoá đối tượng <code>CSR</code> không hề làm mất hiệu lực chứng chỉ đã ký, và RBAC chỉ cộng quyền chứ không có luật <code>deny</code>."
  },
  {
   "ch": 5,
   "nguon": "cka-5-4-rbac-quan-tri",
   "en": "On a default kubeadm cluster (v1.37), Pod A relies on the default auto-mounted ServiceAccount token, while Pod B disables auto-mount and mounts a projected <code>serviceAccountToken</code> with <code>expirationSeconds: 3600</code> and <code>audience: https://api.internal</code>. Both JWTs leak into a build log. Two hours later, while both Pods are still running, an attacker tries to use both tokens against <code>kube-apiserver</code>. What happens?",
   "vi": "Trên cụm kubeadm mặc định (v1.37), Pod A dùng token ServiceAccount tự động gắn mặc định, còn Pod B tắt tự gắn và mount projected <code>serviceAccountToken</code> với <code>expirationSeconds: 3600</code> và <code>audience: https://api.internal</code>. Cả hai JWT đều lộ vào log build. Hai giờ sau, khi cả hai Pod vẫn đang chạy, kẻ tấn công dùng cả hai token gọi <code>kube-apiserver</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Pod A's token still works (~1-year extended expiry while the Pod remains running), while Pod B's token fails both expiry and audience checks.",
     "Token Pod A vẫn dùng được (mặc định kéo dài ~1 năm khi Pod còn chạy), còn token Pod B bị từ chối vì quá hạn và sai audience."
    ],
    [
     "Both tokens are rejected after 1 hour because kubelet requests 3607-second bound tokens and apiserver never extends JWT expiration past the requested value.",
     "Cả hai token đều bị từ chối sau 1 giờ vì kubelet xin bound token 3607 giây và apiserver không bao giờ kéo dài hạn JWT vượt mức xin."
    ],
    [
     "Pod A's token has no <code>exp</code> claim because default Pod tokens are still permanent Secrets, while Pod B's token works for 1 year unless the Pod is deleted.",
     "Token của Pod A không có trường <code>exp</code> vì token mặc định vẫn là Secret vĩnh viễn, còn token của Pod B sống 1 năm trừ khi Pod bị xoá."
    ],
    [
     "Neither token works from outside the cluster because <code>kube-apiserver</code> rejects any ServiceAccount Bearer token whose source IP differs from the bound Pod IP.",
     "Cả hai token đều vô dụng khi gọi từ ngoài cụm vì <code>kube-apiserver</code> từ chối mọi Bearer token có IP nguồn khác với IP của Pod ràng buộc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Although kubelet refreshes the default mounted token periodically, kube-apiserver's <code>--service-account-extend-token-expiration</code> (default <code>true</code>) extends auto-mounted token lifetimes to roughly one year, so as long as Pod A still exists (bound tokens become invalid once their bound Pod is deleted), the leaked copy stays valid long after 2 hours. Pod B's explicit projected token honors <code>expirationSeconds: 3600</code> and also restricts <code>aud</code>. The second option is a common trap: kubelet asks for ~3607s, yet apiserver extends the JWT's actual <code>exp</code> unless checked by decoding the token.",
   "gtVi": "Dù kubelet tự làm mới tệp token gắn mặc định trong Pod, cờ <code>--service-account-extend-token-expiration</code> của apiserver (mặc định <code>true</code>) kéo dài hạn của token tự gắn lên khoảng một năm nên miễn Pod A còn tồn tại (bound token mất hiệu lực khi Pod ràng buộc bị xoá), bản bị lộ vẫn dùng được sau hai giờ. Token projected khai rõ ở Pod B giữ đúng hạn 3600 giây và kiểm cả <code>aud</code>. Phương án hai là bẫy hay gặp: kubelet xin khoảng 3607 giây nhưng apiserver kéo dài <code>exp</code> thật, nên phải tự giải mã JWT để kiểm."
  },
  {
   "ch": 5,
   "nguon": "cka-5-4-rbac-quan-tri",
   "en": "During an RBAC review, none of the five bindings below references <code>cluster-admin</code> or uses <code>*</code> wildcards. Which <strong>TWO</strong> grants still allow privilege escalation or reading secrets across the cluster? (Choose TWO.)",
   "vi": "Khi rà soát RBAC, không binding nào trong năm binding dưới đây trỏ <code>cluster-admin</code> hay dùng ký tự <code>*</code>. <strong>HAI</strong> quyền nào vẫn mở đường leo thang đặc quyền hoặc đọc Secret xuyên cụm? (Chọn HAI.)",
   "pa": [
    [
     "A <code>ClusterRoleBinding</code> granting <code>create</code> on <code>serviceaccounts/token</code> across all namespaces.",
     "Một <code>ClusterRoleBinding</code> cấp <code>create</code> trên <code>serviceaccounts/token</code> ở mọi namespace."
    ],
    [
     "A <code>ClusterRoleBinding</code> granting <code>create</code> on <code>pods</code> across all namespaces.",
     "Một <code>ClusterRoleBinding</code> cấp <code>create</code> trên <code>pods</code> ở mọi namespace."
    ],
    [
     "A <code>ClusterRoleBinding</code> granting <code>get</code>, <code>list</code>, and <code>watch</code> on <code>nodes</code> and <code>namespaces</code>.",
     "Một <code>ClusterRoleBinding</code> cấp <code>get</code>, <code>list</code>, <code>watch</code> trên <code>nodes</code> và <code>namespaces</code>."
    ],
    [
     "A <code>RoleBinding</code> in namespace <code>staging</code> granting <code>get</code> and <code>list</code> on <code>configmaps</code> and <code>services</code>.",
     "Một <code>RoleBinding</code> ở namespace <code>staging</code> cấp <code>get</code> và <code>list</code> trên <code>configmaps</code> và <code>services</code>."
    ],
    [
     "A <code>ClusterRoleBinding</code> granting only <code>create</code> on <code>certificatesigningrequests</code> (no <code>approval</code> or <code>signers</code> rules).",
     "Một <code>ClusterRoleBinding</code> chỉ cấp <code>create</code> trên <code>certificatesigningrequests</code> (không có quyền <code>approval</code> hay <code>signers</code>)."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Having <code>create</code> on <code>serviceaccounts/token</code> cluster-wide lets a caller use the TokenRequest API to mint Bearer tokens for any ServiceAccount in any namespace (including high-privilege controllers or admin accounts). Having <code>create</code> on <code>pods</code> cluster-wide lets someone mount any namespace's Secrets or run under any ServiceAccount in that namespace. Creating a CSR alone is not sufficient to escalate because a client CSR stays <code>Pending</code> without <code>certificatesigningrequests/approval</code> and <code>signers/approve</code> rights.",
   "gtVi": "Quyền <code>create</code> trên <code>serviceaccounts/token</code> toàn cụm cho phép gọi TokenRequest API để xin Bearer token cho bất kỳ ServiceAccount nào ở mọi namespace (kể cả tài khoản đặc quyền hoặc quản trị). Quyền <code>create</code> trên <code>pods</code> toàn cụm cho phép tạo Pod gắn mọi Secret hoặc chạy bằng ServiceAccount quyền cao ở bất kỳ namespace nào. Chỉ tạo CSR thì chưa đủ leo thang vì đơn CSR client nằm <code>Pending</code> nếu không có quyền trên <code>certificatesigningrequests/approval</code> và <code>signers/approve</code>."
  },
  {
   "ch": 5,
   "nguon": "cka-5-5-audit-ma-hoa",
   "en": "A 3-control-plane HA cluster encrypts Secrets in etcd using <code>aescbc</code> with <code>key1</code>. To rotate to <code>key2</code> without downtime, a teammate proposes putting <code>key2</code> first in <code>enc-config.yaml</code> on <code>cp1</code>, restarting <code>cp1</code>'s apiserver, then repeating on <code>cp2</code> and <code>cp3</code>. What breaks, and what is the safe order?",
   "vi": "Một cụm HA ba control plane đang mã hoá Secret trong etcd bằng <code>aescbc</code> với <code>key1</code>. Để xoay sang <code>key2</code> không gián đoạn, đồng đội đề nghị đưa <code>key2</code> lên đầu <code>enc-config.yaml</code> trên <code>cp1</code>, khởi động lại apiserver của <code>cp1</code> rồi mới làm sang <code>cp2</code> và <code>cp3</code>. Kế hoạch này hỏng ở đâu và thứ tự an toàn là gì?",
   "pa": [
    [
     "Secrets written on <code>cp1</code> with <code>key2</code> fail on <code>cp2</code>/<code>cp3</code>; add <code>key2</code> second on all nodes first, then move it first, rewrite Secrets, and drop <code>key1</code>.",
     "Secret ghi từ <code>cp1</code> bằng <code>key2</code> sẽ lỗi ở <code>cp2</code>/<code>cp3</code>; thêm <code>key2</code> đứng thứ hai trên cả ba node trước, rồi đưa lên đầu, ghi lại Secret và bỏ <code>key1</code>."
    ],
    [
     "Putting <code>key2</code> first on <code>cp1</code> triggers etcd to re-encrypt every Secret at once and lock writes; instead remove <code>key1</code> on all nodes first, then add <code>key2</code> and run <code>kubectl replace</code>.",
     "Đưa <code>key2</code> lên đầu trên <code>cp1</code> làm etcd tự mã hoá lại toàn bộ Secret gây khoá ghi; cần xoá <code>key1</code> trên cả ba node trước rồi thêm <code>key2</code> và chạy <code>kubectl replace</code>."
    ],
    [
     "Nothing breaks if <code>identity: {}</code> stays last in <code>enc-config.yaml</code>, because <code>cp2</code> and <code>cp3</code> automatically fall back to <code>identity</code> whenever a Secret uses an unknown key.",
     "Không gì hỏng nếu vẫn giữ <code>identity: {}</code> ở cuối <code>enc-config.yaml</code>, vì <code>cp2</code> và <code>cp3</code> sẽ tự lùi về <code>identity</code> mỗi khi gặp Secret dùng khoá chưa biết."
    ],
    [
     "Restarting <code>cp1</code> first breaks etcd quorum because <code>enc-config.yaml</code> is read by <code>etcd</code> peers; you must update and restart all three <code>etcd</code> members simultaneously.",
     "Khởi động lại <code>cp1</code> trước sẽ phá quorum etcd vì <code>enc-config.yaml</code> do các peer <code>etcd</code> đọc; phải sửa và khởi động lại cả ba thành viên <code>etcd</code> cùng lúc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The first provider/key in <code>EncryptionConfiguration</code> is used for writes, while all listed keys are tried for reads. If <code>cp1</code> starts writing with <code>key2</code> before <code>cp2</code> and <code>cp3</code> know <code>key2</code>, read requests hitting <code>cp2</code>/<code>cp3</code> fail with decryption errors. Keeping <code>identity: {}</code> only allows reading unencrypted plaintext Secrets—it cannot decrypt ciphertext encrypted with <code>key2</code>.",
   "gtVi": "Provider/khoá đứng đầu trong <code>EncryptionConfiguration</code> dùng để ghi, còn mọi khoá trong danh sách được thử khi đọc. Nếu <code>cp1</code> ghi bằng <code>key2</code> trước khi <code>cp2</code> và <code>cp3</code> biết <code>key2</code>, các yêu cầu đọc rơi vào <code>cp2</code>/<code>cp3</code> sẽ lỗi giải mã. Để <code>identity: {}</code> ở cuối chỉ giúp đọc Secret chữ trần cũ chứ không giải mã được bản mã của <code>key2</code>."
  },
  {
   "ch": 6,
   "nguon": "cka-6-1-mo-hinh-mang",
   "en": "A kubeadm cluster using direct (non-overlay) CNI routing was initialized with <code>podSubnet: 10.244.0.0/16</code>, but <code>ConfigMap/kube-proxy</code> in <code>kube-system</code> (running in <code>iptables</code> mode) has <code>clusterCIDR: 10.200.0.0/16</code>. When a client pod on <code>w1</code> (<code>10.244.1.5</code>) calls a <code>ClusterIP</code> Service backed by a pod on <code>w2</code> (<code>10.244.2.7</code>), HTTP returns 200, yet the backend logs <code>w1</code>'s node IP as the client and pod-based ingress <code>NetworkPolicy</code> rules stop matching. Why?",
   "vi": "Một cụm kubeadm dùng CNI định tuyến thẳng (không overlay) được khởi tạo với <code>podSubnet: 10.244.0.0/16</code>, nhưng <code>ConfigMap/kube-proxy</code> trong <code>kube-system</code> (chế độ <code>iptables</code>) lại ghi <code>clusterCIDR: 10.200.0.0/16</code>. Khi pod trên <code>w1</code> (<code>10.244.1.5</code>) gọi Service <code>ClusterIP</code> trỏ tới pod trên <code>w2</code> (<code>10.244.2.7</code>), HTTP vẫn trả 200 nhưng log backend thấy IP node <code>w1</code> và <code>NetworkPolicy</code> theo nhãn pod không khớp. Vì sao?",
   "pa": [
    [
     "Because <code>10.244.1.5</code> falls outside <code>clusterCIDR</code>, <code>kube-proxy</code> treats the pod as external traffic and triggers <code>KUBE-MARK-MASQ</code> (SNAT to <code>w1</code>'s IP).",
     "Vì <code>10.244.1.5</code> nằm ngoài <code>clusterCIDR</code>, <code>kube-proxy</code> coi gói từ pod là lưu lượng bên ngoài và bật <code>KUBE-MARK-MASQ</code> (SNAT sang IP node <code>w1</code>)."
    ],
    [
     "In <code>iptables</code> mode, <code>kube-proxy</code> always applies SNAT to every cross-node <code>ClusterIP</code> request; only <code>nftables</code> mode preserves the client pod IP.",
     "Ở chế độ <code>iptables</code>, <code>kube-proxy</code> luôn áp SNAT cho mọi kết nối tới <code>ClusterIP</code> đi khác node; chỉ chế độ <code>nftables</code> mới giữ nguyên IP pod nguồn."
    ],
    [
     "<code>conntrack</code> automatically rewrites source pod IPs to the node IP on outbound packets so the return path routes back through the <code>ClusterIP</code> interface.",
     "<code>conntrack</code> tự viết lại IP pod nguồn thành IP node trên gói đi ra để gói trả về biết đường quay lại giao diện mạng mang <code>ClusterIP</code>."
    ],
    [
     "Mismatched <code>clusterCIDR</code> forces <code>kube-proxy</code> to drop into <code>ipvs</code> fallback mode, which replaces source pod IPs with the node's bridge address.",
     "Lệch <code>clusterCIDR</code> buộc <code>kube-proxy</code> rơi về chế độ dự phòng <code>ipvs</code>, khiến địa chỉ nguồn bị đổi thành địa chỉ bridge của node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kube-proxy</code> uses <code>clusterCIDR</code> to distinguish in-cluster pod traffic from external traffic. When <code>clusterCIDR</code> does not match the real pod subnet, pod packets hitting a <code>ClusterIP</code> are marked for masquerade (SNAT to the outgoing interface IP—<code>w1</code>'s node IP under direct routing, or the tunnel interface IP on an overlay CNI), silently breaking source IP visibility and pod-label NetworkPolicies. The second option is wrong because properly configured <code>iptables</code> mode preserves pod-to-pod source IPs without NAT.",
   "gtVi": "<code>kube-proxy</code> dựa vào <code>clusterCIDR</code> để phân biệt lưu lượng từ pod trong cụm với lưu lượng bên ngoài. Khi <code>clusterCIDR</code> lệch khỏi dải pod thật, gói từ pod tới <code>ClusterIP</code> bị đánh dấu masquerade (SNAT sang IP giao diện đi ra — IP node <code>w1</code> khi định tuyến thẳng, hoặc IP giao diện tunnel nếu dùng CNI overlay), âm thầm làm mất IP pod nguồn và hỏng NetworkPolicy theo nhãn pod. Phương án hai sai vì chế độ <code>iptables</code> cấu hình đúng không NAT giữa pod với pod."
  },
  {
   "ch": 6,
   "nguon": "cka-6-2-calico-cilium",
   "en": "Workers <code>w1</code> (<code>192.168.10.0/24</code>) and <code>w2</code> (<code>192.168.20.0/24</code>) sit across a router that does not know pod CIDRs and communicate over a VXLAN overlay. Small pings between pods on <code>w1</code> and <code>w2</code> succeed, but large HTTP payloads hang and time out. On both nodes, <code>ip link</code> shows MTU <code>1500</code> on the node NIC and MTU <code>1500</code> on the VXLAN/pod interfaces. What is the root cause and fix?",
   "vi": "Hai worker <code>w1</code> (<code>192.168.10.0/24</code>) và <code>w2</code> (<code>192.168.20.0/24</code>) nằm qua một router không biết dải pod và nối nhau bằng lớp phủ VXLAN. Ping gói nhỏ giữa pod trên <code>w1</code> và <code>w2</code> thông, nhưng tải HTTP lớn bị treo rồi hết giờ. Chạy <code>ip link</code> thấy cả card mạng node lẫn giao diện VXLAN/pod đều có MTU <code>1500</code>. Nguyên nhân gốc và cách sửa là gì?",
   "pa": [
    [
     "VXLAN adds 50 bytes of overhead, so 1500-byte packets exceed path MTU and drop; lower pod/CNI MTU (e.g., 1450) or raise underlay MTU.",
     "VXLAN thêm 50 byte đầu gói làm gói 1500 byte vượt MTU đường truyền và bị rơi; hạ MTU của CNI/pod (vd 1450) hoặc tăng MTU mạng nền."
    ],
    [
     "VXLAN cannot cross L3 routers between different subnets; switch the CNI to native routing with <code>autoDirectNodeRoutes: true</code> so packets skip encapsulation.",
     "VXLAN không đi qua được router tầng 3 giữa hai subnet; đổi CNI sang định tuyến thẳng kèm <code>autoDirectNodeRoutes: true</code> để bỏ lớp bọc."
    ],
    [
     "The firewall between <code>w1</code> and <code>w2</code> is blocking the VXLAN UDP port, dropping TCP data while allowing ICMP ping packets to travel outside VXLAN.",
     "Tường lửa giữa <code>w1</code> và <code>w2</code> đang chặn cổng UDP của VXLAN, làm rơi dữ liệu TCP trong khi gói ping ICMP vẫn đi được ngoài lớp phủ."
    ],
    [
     "<code>kube-proxy</code> caps cross-node TCP payloads to 1400 bytes in <code>iptables</code> mode unless <code>externalTrafficPolicy: Local</code> is configured on the Service.",
     "<code>kube-proxy</code> giới hạn kích thước gói TCP khác node ở 1400 byte trong chế độ <code>iptables</code> trừ khi đặt <code>externalTrafficPolicy: Local</code> cho Service."
    ]
   ],
   "so_dung": 1,
   "gtEn": "VXLAN encapsulation adds 50 bytes of outer headers, so when pod/VXLAN MTU matches the 1500-byte underlay NIC, full-sized packets exceed path MTU and stall while small pings pass. Lowering the CNI MTU to 1450 (or raising underlay MTU with jumbo frames) fixes the issue. Switching to native routing with <code>autoDirectNodeRoutes</code> fails across subnets because the router does not know pod CIDRs.",
   "gtVi": "Bọc gói VXLAN tốn thêm 50 byte phần đầu ngoài, nên khi MTU của pod/VXLAN bằng đúng 1500 của card node, gói lớn vượt MTU đường truyền và bị rơi trong khi ping nhỏ vẫn qua. Hạ MTU của CNI xuống 1450 (hoặc bật jumbo frame ở mạng nền) sẽ xử lý dứt điểm. Đổi sang định tuyến thẳng với <code>autoDirectNodeRoutes</code> sẽ hỏng hẳn vì router giữa hai subnet không biết dải pod."
  },
  {
   "ch": 6,
   "nguon": "cka-6-3-coredns",
   "en": "You update <code>ConfigMap/coredns</code> in <code>kube-system</code> to add a stub domain block <code>corp.internal:53</code> forwarding to <code>192.0.2.53</code>, but accidentally omit the closing <code>}</code> on the new block. You apply the ConfigMap and do not restart the CoreDNS Pods yet. After two minutes, what do you see?",
   "vi": "Bạn sửa <code>ConfigMap/coredns</code> trong <code>kube-system</code> để thêm khối stub domain <code>corp.internal:53</code> chuyển tiếp tới <code>192.0.2.53</code>, nhưng quên dấu <code>}</code> đóng khối mới. Bạn áp ConfigMap và chưa khởi động lại Pod CoreDNS. Hai phút sau, điều gì xảy ra?",
   "pa": [
    [
     "The <code>reload</code> plugin logs a parse error and keeps serving the old valid Corefile, so cluster DNS stays up until you fix the syntax.",
     "Plugin <code>reload</code> ghi lỗi cú pháp vào log và giữ cấu hình hợp lệ cũ đang chạy, nên DNS cụm vẫn sống cho tới khi bạn sửa lỗi."
    ],
    [
     "Both CoreDNS Pods immediately enter <code>CrashLoopBackOff</code> as soon as the ConfigMap syncs, because the <code>loop</code> plugin terminates CoreDNS on any Corefile syntax error.",
     "Cả hai Pod CoreDNS lập tức rơi vào <code>CrashLoopBackOff</code> ngay khi ConfigMap đồng bộ, vì plugin <code>loop</code> dừng CoreDNS khi gặp lỗi cú pháp Corefile."
    ],
    [
     "<code>kubectl apply</code> rejects the ConfigMap with HTTP 422 because <code>kube-apiserver</code> validates Corefile braces at admission before saving to etcd.",
     "<code>kubectl apply</code> từ chối ConfigMap với mã HTTP 422 vì <code>kube-apiserver</code> kiểm tra dấu ngoặc của Corefile ở bước admission trước khi ghi vào etcd."
    ],
    [
     "CoreDNS loads the valid <code>.:53</code> block and silently skips only the broken <code>corp.internal:53</code> block without logging any error.",
     "CoreDNS nạp lại khối <code>.:53</code> hợp lệ và lặng lẽ bỏ qua riêng khối <code>corp.internal:53</code> bị thiếu ngoặc mà không ghi dòng lỗi nào."
    ]
   ],
   "so_dung": 1,
   "gtEn": "CoreDNS's <code>reload</code> plugin detects ConfigMap updates, logs a syntax error if the new Corefile is invalid, and keeps serving the last good configuration—which is why checking CoreDNS logs before running <code>rollout restart</code> is essential (restarting Pods with a broken Corefile would prevent them from starting). <code>kube-apiserver</code> treats ConfigMap values as plain strings and does not validate Corefile syntax.",
   "gtVi": "Plugin <code>reload</code> của CoreDNS phát hiện ConfigMap đổi, ghi lỗi cú pháp vào log nếu Corefile hỏng và tiếp tục phục vụ bằng cấu hình hợp lệ cũ — vì thế luôn đọc log CoreDNS trước khi <code>rollout restart</code> (khởi động lại với Corefile lỗi thì Pod mới không lên được). <code>kube-apiserver</code> coi nội dung ConfigMap là chuỗi thường nên không kiểm cú pháp Corefile."
  },
  {
   "ch": 6,
   "nguon": "cka-6-4-service-endpoint",
   "en": "A 3-worker cluster (<code>w1</code>, <code>w2</code>, <code>w3</code>) exposes <code>api</code> via a <code>type: NodePort</code> Service with <code>externalTrafficPolicy: Local</code>. Two Ready pods run on <code>w1</code>, one on <code>w2</code>, and zero on <code>w3</code>. An external proxy sends traffic evenly to all three worker IPs and health-checks <code>http://&lt;node&gt;:10256/healthz</code>. About one-third of requests time out, yet <code>w3</code> passes the health check. Why?",
   "vi": "Một cụm ba worker (<code>w1</code>, <code>w2</code>, <code>w3</code>) mở <code>api</code> qua Service <code>type: NodePort</code> với <code>externalTrafficPolicy: Local</code>. Có hai pod Ready trên <code>w1</code>, một trên <code>w2</code> và không pod nào trên <code>w3</code>. Proxy bên ngoài chia đều lưu lượng tới cả ba worker và kiểm sức khoẻ bằng <code>http://&lt;node&gt;:10256/healthz</code>. Khoảng một phần ba request bị timeout dù <code>w3</code> vẫn báo khoẻ. Vì sao?",
   "pa": [
    [
     "Port <code>10256/healthz</code> only checks <code>kube-proxy</code> liveness (200 on <code>w3</code>), while <code>Local</code> drops traffic without local endpoints and <code>NodePort</code> has no <code>healthCheckNodePort</code>.",
     "Cổng <code>10256/healthz</code> chỉ báo <code>kube-proxy</code> sống (200 trên <code>w3</code>), còn <code>Local</code> bỏ gói khi thiếu pod cục bộ và <code>NodePort</code> không có <code>healthCheckNodePort</code>."
    ],
    [
     "With <code>externalTrafficPolicy: Local</code>, <code>kube-proxy</code> on <code>w3</code> forwards packets to <code>w1</code> with SNAT disabled, causing asymmetric routing timeouts on the return path to the proxy.",
     "Với <code>externalTrafficPolicy: Local</code>, <code>kube-proxy</code> trên <code>w3</code> chuyển tiếp gói sang <code>w1</code> nhưng tắt SNAT nên gói trả về đi lạc đường gây timeout tới proxy ngoài."
    ],
    [
     "<code>kube-proxy</code> keeps serving <code>w3</code>'s NodePort until <code>sessionAffinity: ClientIP</code> expires after 3 hours, dropping one-third of new client connections.",
     "<code>kube-proxy</code> vẫn giữ NodePort trên <code>w3</code> tới khi <code>sessionAffinity: ClientIP</code> hết hạn sau 3 giờ, làm rơi một phần ba kết nối mới."
    ],
    [
     "Switching <code>internalTrafficPolicy: Local</code> on the same <code>NodePort</code> Service enables <code>healthCheckNodePort</code> so <code>w3</code> returns HTTP 503 to the external proxy.",
     "Đặt thêm <code>internalTrafficPolicy: Local</code> trên cùng Service <code>NodePort</code> sẽ bật <code>healthCheckNodePort</code> để <code>w3</code> trả mã 503 cho proxy bên ngoài."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under <code>externalTrafficPolicy: Local</code>, a node with zero local Ready endpoints drops external packets instead of forwarding them across nodes. Port <code>10256/healthz</code> only reports whether <code>kube-proxy</code> itself is healthy, not whether a specific Service has pods on that node—per-Service <code>healthCheckNodePort</code> is only allocated for <code>type: LoadBalancer</code> Services. The second option is wrong because <code>Local</code> never forwards to remote nodes.",
   "gtVi": "Với <code>externalTrafficPolicy: Local</code>, node không có endpoint Ready cục bộ sẽ bỏ gói từ ngoài chứ không chuyển tiếp sang node khác. Cổng <code>10256/healthz</code> chỉ cho biết tiến trình <code>kube-proxy</code> còn sống chứ không xét endpoint của từng Service; cổng <code>healthCheckNodePort</code> chỉ được cấp cho Service <code>type: LoadBalancer</code>. Phương án hai sai vì chế độ <code>Local</code> không hề chuyển tiếp sang node khác."
  },
  {
   "ch": 6,
   "nguon": "cka-6-5-ingress-gateway-van-hanh",
   "en": "Gateway <code>edge/labflow-gw</code> allows routes from namespaces labeled <code>team: labflow</code>. Namespace <code>labflow</code> has that label. An <code>HTTPRoute</code> named <code>reports</code> in <code>labflow</code> attaches to <code>edge/labflow-gw</code> and forwards to Service <code>billing-svc</code> in namespace <code>data</code>. <code>kubectl describe httproute reports -n labflow</code> shows <code>Accepted=True</code> but <code>ResolvedRefs=False</code> with reason <code>RefNotPermitted</code>. How do you fix this?",
   "vi": "Gateway <code>edge/labflow-gw</code> cho phép gắn route từ namespace mang nhãn <code>team: labflow</code>, và namespace <code>labflow</code> có đúng nhãn đó. <code>HTTPRoute</code> tên <code>reports</code> trong <code>labflow</code> gắn vào <code>edge/labflow-gw</code> và trỏ backend tới Service <code>billing-svc</code> ở namespace <code>data</code>. Lệnh <code>kubectl describe httproute reports -n labflow</code> báo <code>Accepted=True</code> nhưng <code>ResolvedRefs=False</code> với lý do <code>RefNotPermitted</code>. Sửa thế nào?",
   "pa": [
    [
     "Create a <code>ReferenceGrant</code> in namespace <code>data</code> allowing <code>HTTPRoute</code> objects from namespace <code>labflow</code> to reference <code>Service</code> objects.",
     "Tạo một <code>ReferenceGrant</code> trong namespace <code>data</code> cho phép các <code>HTTPRoute</code> từ namespace <code>labflow</code> tham chiếu tới <code>Service</code>."
    ],
    [
     "Create a <code>ReferenceGrant</code> in namespace <code>labflow</code> authorizing <code>reports</code> to forward traffic to Service <code>billing-svc</code> in namespace <code>data</code>.",
     "Tạo một <code>ReferenceGrant</code> trong namespace <code>labflow</code> cấp phép cho <code>reports</code> chuyển lưu lượng sang Service <code>billing-svc</code> ở namespace <code>data</code>."
    ],
    [
     "Label namespace <code>data</code> with <code>team: labflow</code> so <code>edge/labflow-gw</code>'s <code>allowedRoutes</code> selector permits cross-namespace backend references.",
     "Gắn nhãn <code>team: labflow</code> cho namespace <code>data</code> để bộ chọn <code>allowedRoutes</code> của <code>edge/labflow-gw</code> cho phép tham chiếu backend khác namespace."
    ],
    [
     "Create a <code>RoleBinding</code> in namespace <code>data</code> granting the <code>HTTPRoute</code> object <code>get</code> permission on <code>services</code>.",
     "Tạo một <code>RoleBinding</code> trong namespace <code>data</code> cấp quyền <code>get</code> trên <code>services</code> cho đối tượng <code>HTTPRoute</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In Gateway API, <code>allowedRoutes</code> only controls which namespaces may attach routes to a Gateway (which already succeeded: <code>Accepted=True</code>). Referencing a backend Service in a different namespace requires explicit opt-in from the target namespace via a <code>ReferenceGrant</code> created in namespace <code>data</code>. Putting the <code>ReferenceGrant</code> in <code>labflow</code> fails because a source namespace cannot grant itself access to another namespace's Services.",
   "gtVi": "Trong Gateway API, <code>allowedRoutes</code> chỉ kiểm soát namespace nào được gắn route vào Gateway (bước này đã qua: <code>Accepted=True</code>). Muốn route trỏ tới Service ở namespace khác thì namespace đích phải đồng ý tường minh bằng một <code>ReferenceGrant</code> đặt trong namespace <code>data</code>. Đặt <code>ReferenceGrant</code> ở <code>labflow</code> không có tác dụng vì namespace nguồn không thể tự cấp phép cho mình đọc Service của namespace khác."
  },
  {
   "ch": 6,
   "nguon": "cka-6-5-ingress-gateway-van-hanh",
   "en": "On worker <code>w2</code>, a legacy standalone <code>nginx</code> systemd service is still listening on TCP port 80. A colleague deploys a new ingress controller pod configured with <code>hostNetwork: true</code> that gets assigned to <code>w2</code>. What happens, and how do you confirm the conflict?",
   "vi": "Trên worker <code>w2</code>, một dịch vụ systemd <code>nginx</code> cài thẳng ngoài Kubernetes vẫn đang nghe cổng TCP 80. Đồng đội triển khai pod ingress controller mới cấu hình <code>hostNetwork: true</code> và pod được xếp vào <code>w2</code>. Chuyện gì xảy ra và xác nhận xung đột bằng cách nào?",
   "pa": [
    [
     "The scheduler ignores unmanaged host processes, so the pod lands on <code>w2</code> and hits <code>CrashLoopBackOff</code> on bind; confirm via <code>sudo ss -ltnp '( sport = :80 )'</code> on <code>w2</code>.",
     "Scheduler không thấy tiến trình ngoài cụm nên pod vẫn vào <code>w2</code> rồi <code>CrashLoopBackOff</code> vì lỗi bind; kiểm bằng <code>sudo ss -ltnp '( sport = :80 )'</code> trên <code>w2</code>."
    ],
    [
     "The scheduler's <code>NodePorts</code> filter detects the standalone <code>nginx</code> on port 80 and keeps the pod <code>Pending</code> with <code>didn't have free ports</code>; confirm via <code>kubectl describe pod</code>.",
     "Bộ lọc <code>NodePorts</code> của scheduler phát hiện <code>nginx</code> ngoài cụm đang giữ cổng 80 nên giữ pod ở <code>Pending</code> với lỗi <code>didn't have free ports</code>; xem bằng <code>kubectl describe pod</code>."
    ],
    [
     "<code>kube-proxy</code> inserts an iptables DNAT rule overriding the standalone <code>nginx</code> process, so the controller pod runs normally and shadows the host service.",
     "<code>kube-proxy</code> tự chèn luật iptables DNAT ghi đè tiến trình <code>nginx</code> ngoài cụm, nên pod controller chạy bình thường và chắn trước dịch vụ cũ."
    ],
    [
     "The pod starts as <code>Running</code> on port 80 while Kubernetes logs a port conflict on <code>kubectl get svc -A</code> because <code>hostNetwork</code> ports are registered as <code>NodePort</code> Services.",
     "Pod vẫn lên <code>Running</code> ở cổng 80 còn Kubernetes ghi cảnh báo trùng cổng trong <code>kubectl get svc -A</code> vì cổng <code>hostNetwork</code> tự đăng ký thành Service <code>NodePort</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The scheduler's <code>NodePorts</code> filter only tracks ports reserved by Kubernetes pods (<code>hostPort</code>/<code>hostNetwork</code> in the API); it cannot see unmanaged host processes like a standalone systemd <code>nginx</code>. Therefore the pod is scheduled to <code>w2</code> and crashes when binding port 80 (\"address already in use\"), which you inspect directly on the node using <code>ss -ltnp</code>.",
   "gtVi": "Bộ lọc <code>NodePorts</code> của scheduler chỉ theo dõi cổng do các pod Kubernetes giữ (<code>hostPort</code>/<code>hostNetwork</code> khai trong API), không thấy tiến trình cài thẳng ngoài cụm như <code>nginx</code> systemd. Do đó pod vẫn được xếp lên <code>w2</code> rồi văng lỗi bind cổng 80 (\"address already in use\"), và phải kiểm trực tiếp trên node bằng <code>ss -ltnp</code>."
  },
  {
   "ch": 7,
   "nguon": "cka-7-1-scheduler-hoat-dong",
   "en": "Worker <code>w1</code> has <code>900m</code> CPU and <code>600Mi</code> memory remaining allocatable (after existing pod requests). Consider this Pod spec:<pre><code>initContainers:\n  - name: migrate\n    resources: { requests: { cpu: 800m, memory: 512Mi } }\n  - name: seed\n    resources: { requests: { cpu: 400m, memory: 256Mi } }\ncontainers:\n  - name: app\n    resources: { requests: { cpu: 300m, memory: 256Mi } }\n  - name: log-shipper\n    resources: { requests: { cpu: 200m, memory: 128Mi } }</code></pre>Does <code>w1</code> pass resource filtering, and what effective CPU request does <code>kube-scheduler</code> count?",
   "vi": "Worker <code>w1</code> còn trống <code>900m</code> CPU và <code>600Mi</code> bộ nhớ trong phần allocatable (sau khi trừ request các pod đang chạy). Xét cấu hình Pod sau:<pre><code>initContainers:\n  - name: migrate\n    resources: { requests: { cpu: 800m, memory: 512Mi } }\n  - name: seed\n    resources: { requests: { cpu: 400m, memory: 256Mi } }\ncontainers:\n  - name: app\n    resources: { requests: { cpu: 300m, memory: 256Mi } }\n  - name: log-shipper\n    resources: { requests: { cpu: 200m, memory: 128Mi } }</code></pre><code>w1</code> có qua bước lọc tài nguyên không, và <code>kube-scheduler</code> tính request CPU hiệu dụng là bao nhiêu?",
   "pa": [
    [
     "Yes; the scheduler counts <code>800m</code> CPU (and <code>512Mi</code> memory), taking the max of the largest init container (<code>800m</code>) and the sum of regular containers (<code>500m</code>).",
     "Có; scheduler tính <code>800m</code> CPU (và <code>512Mi</code> bộ nhớ), lấy giá trị lớn hơn giữa init container lớn nhất (<code>800m</code>) và tổng các container chính (<code>500m</code>)."
    ],
    [
     "No; the scheduler sums all init and regular containers (<code>1700m</code> CPU and <code>1152Mi</code> memory), failing with <code>Insufficient cpu</code> and <code>Insufficient memory</code>.",
     "Không; scheduler cộng tất cả init container lẫn container chính (<code>1700m</code> CPU và <code>1152Mi</code> bộ nhớ), báo lỗi <code>Insufficient cpu</code> và <code>Insufficient memory</code>."
    ],
    [
     "No; the scheduler adds the largest init container to the sum of regular containers (<code>800m + 500m = 1300m</code> CPU), exceeding <code>w1</code>'s <code>900m</code> remaining capacity.",
     "Không; scheduler cộng init container lớn nhất với tổng các container chính (<code>800m + 500m = 1300m</code> CPU), vượt quá <code>900m</code> còn trống trên <code>w1</code>."
    ],
    [
     "Yes; the scheduler counts only <code>500m</code> CPU (sum of regular containers) because init containers exit before startup and are excluded from filtering.",
     "Có; scheduler chỉ tính <code>500m</code> CPU (tổng các container chính) vì init container chạy xong rồi thoát nên không được cộng vào bước lọc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Regular init containers run sequentially and finish before main containers start, so the Pod's effective request for each resource is <code>max(max(initContainers), sum(containers))</code>: <code>max(800m, 300m+200m) = 800m</code> CPU and <code>max(512Mi, 256Mi+128Mi) = 512Mi</code> memory, both fitting on <code>w1</code>. Summing init and regular containers together is a common mistake because they never run concurrently.",
   "gtVi": "Init container thông thường chạy tuần tự và kết thúc trước khi các container chính khởi chạy, nên request hiệu dụng của Pod cho từng tài nguyên là <code>max(max(initContainers), sum(containers))</code>: <code>max(800m, 300m+200m) = 800m</code> CPU và <code>max(512Mi, 256Mi+128Mi) = 512Mi</code> bộ nhớ, đều vừa <code>w1</code>. Cộng dồn init với container chính là lỗi hay gặp vì chúng không chạy đồng thời."
  },
  {
   "ch": 7,
   "nguon": "cka-7-2-taint-toleration",
   "en": "Three pods are running on worker <code>w2</code>: <code>pod-a</code> (placed manually via <code>spec.nodeName: w2</code>, no tolerations), <code>pod-b</code> (toleration <code>key: maint, operator: Exists, effect: NoExecute, tolerationSeconds: 60</code>), and <code>pod-c</code> (toleration <code>operator: Exists</code> with empty key and no <code>tolerationSeconds</code>). You run <code>kubectl taint nodes w2 maint=yes:NoExecute</code>. What happens?",
   "vi": "Ba pod đang chạy trên worker <code>w2</code>: <code>pod-a</code> (đặt tay bằng <code>spec.nodeName: w2</code>, không toleration), <code>pod-b</code> (có toleration <code>key: maint, operator: Exists, effect: NoExecute, tolerationSeconds: 60</code>), và <code>pod-c</code> (có toleration <code>operator: Exists</code> bỏ trống key và không ghi <code>tolerationSeconds</code>). Bạn chạy <code>kubectl taint nodes w2 maint=yes:NoExecute</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>pod-a</code> is evicted right away despite <code>nodeName</code>, <code>pod-b</code> is evicted after 60s, and <code>pod-c</code> stays.",
     "<code>pod-a</code> bị đuổi ngay dù có <code>nodeName</code>, <code>pod-b</code> bị đuổi sau 60 giây, còn <code>pod-c</code> ở lại."
    ],
    [
     "<code>pod-a</code> stays running because <code>spec.nodeName</code> bypasses all taints, <code>pod-b</code> is evicted after 60 seconds, and <code>pod-c</code> stays indefinitely.",
     "<code>pod-a</code> vẫn chạy vì <code>spec.nodeName</code> bỏ qua mọi loại taint, <code>pod-b</code> bị đuổi sau 60 giây, còn <code>pod-c</code> ở lại vô thời hạn."
    ],
    [
     "Both <code>pod-a</code> and <code>pod-c</code> are evicted immediately because <code>pod-c</code> omitted <code>key: maint</code>, while <code>pod-b</code> stays for 60 seconds.",
     "Cả <code>pod-a</code> lẫn <code>pod-c</code> bị đuổi ngay vì <code>pod-c</code> không khai <code>key: maint</code>, còn <code>pod-b</code> ở lại 60 giây."
    ],
    [
     "All three pods continue running on <code>w2</code> because taints only block newly scheduled pods; only <code>kubectl drain</code> evicts existing workloads.",
     "Cả ba pod vẫn tiếp tục chạy trên <code>w2</code> vì taint chỉ chặn pod mới; chỉ có <code>kubectl drain</code> mới đuổi pod đang chạy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>spec.nodeName</code> bypasses <code>kube-scheduler</code> (so it skips <code>NoSchedule</code>), but <code>NoExecute</code> is enforced on running pods by the taint eviction controller, so <code>pod-a</code> is evicted immediately. An empty-key <code>operator: Exists</code> toleration with no <code>tolerationSeconds</code> matches every taint and keeps <code>pod-c</code> indefinitely, while <code>pod-b</code> gets 60 seconds. The second option is the classic trap of thinking <code>nodeName</code> skips <code>NoExecute</code> too.",
   "gtVi": "<code>spec.nodeName</code> chỉ qua mặt <code>kube-scheduler</code> (nên bỏ qua <code>NoSchedule</code>), còn <code>NoExecute</code> do bộ điều khiển đuổi pod áp lên pod đang chạy nên <code>pod-a</code> vẫn bị đuổi ngay. Toleration <code>operator: Exists</code> bỏ trống key và không ghi <code>tolerationSeconds</code> dung thứ mọi taint vô thời hạn nên <code>pod-c</code> ở lại, còn <code>pod-b</code> có 60 giây. Phương án hai là bẫy kinh điển khi tưởng <code>nodeName</code> bỏ qua cả <code>NoExecute</code>."
  },
  {
   "ch": 7,
   "nguon": "cka-7-2-taint-toleration",
   "en": "When a worker suddenly loses power, a stateless API Deployment takes around 6 minutes before its replacement pods start on healthy nodes. You want faster failover (~1–2 minutes) for this specific Deployment without changing cluster-wide controller flags. What should you do, and what is the trade-off?",
   "vi": "Khi một worker đột ngột mất điện, một Deployment API không trạng thái mất khoảng 6 phút mới có pod thay thế chạy ở node khoẻ. Bạn muốn rút thời gian chuyển sang node khác còn khoảng 1–2 phút cho riêng Deployment này mà không đổi cờ toàn cụm. Làm thế nào và đánh đổi điều gì?",
   "pa": [
    [
     "Add explicit <code>not-ready</code> and <code>unreachable</code> <code>NoExecute</code> tolerations with a short <code>tolerationSeconds</code> (e.g., 30); brief network blips can trigger churn.",
     "Khai toleration <code>NoExecute</code> cho <code>not-ready</code> và <code>unreachable</code> với <code>tolerationSeconds</code> ngắn (vd 30); mạng chớp tắt có thể gây chuyển pod thừa."
    ],
    [
     "Set <code>tolerations: []</code> explicitly in the pod template so Kubernetes stops adding the 300-second default tolerations and evicts pods after 0 seconds.",
     "Ghi tường minh <code>tolerations: []</code> trong pod template để Kubernetes thôi tự thêm toleration 300 giây và đuổi pod sau 0 giây."
    ],
    [
     "Set <code>terminationGracePeriodSeconds: 15</code> on the pod template, which shortens the <code>unreachable</code> taint wait time from 300 seconds to 15 seconds.",
     "Đặt <code>terminationGracePeriodSeconds: 15</code> trong pod template để rút thời gian chờ của taint <code>unreachable</code> từ 300 giây xuống 15 giây."
    ],
    [
     "Patch the worker nodes to change <code>node.kubernetes.io/unreachable</code> from <code>NoExecute</code> to <code>NoSchedule</code> so the ReplicaSet creates replacements immediately.",
     "Vá các node worker để đổi taint <code>node.kubernetes.io/unreachable</code> từ <code>NoExecute</code> sang <code>NoSchedule</code> giúp ReplicaSet tạo pod thay thế ngay."
    ]
   ],
   "so_dung": 1,
   "gtEn": "By default, admission adds 300-second <code>NoExecute</code> tolerations for <code>not-ready</code> and <code>unreachable</code> unless the Pod already defines them, so setting shorter explicit <code>tolerationSeconds</code> speeds up failover at the risk of reacting to brief network flaps. Leaving <code>tolerations: []</code> fails because admission still injects the 300-second defaults whenever those two keys are absent.",
   "gtVi": "Mặc định bộ admission tự chèn toleration <code>NoExecute</code> 300 giây cho <code>not-ready</code> và <code>unreachable</code> trừ khi Pod đã tự khai, nên đặt <code>tolerationSeconds</code> ngắn hơn sẽ chuyển pod nhanh hơn nhưng dễ bị dao động khi mạng chập chờn. Ghi <code>tolerations: []</code> không có tác dụng vì admission vẫn tự thêm 300 giây khi thiếu hai khoá đó."
  },
  {
   "ch": 7,
   "nguon": "cka-7-3-affinity",
   "en": "A cluster has 3 worker nodes (<code>w1</code>, <code>w2</code>, <code>w3</code>) plus a tainted control plane (<code>cp1</code>). Deployment <code>web</code> runs 3 replicas with the default rolling update strategy (<code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>) and a <code>requiredDuringSchedulingIgnoredDuringExecution</code> <code>podAntiAffinity</code> on <code>app: web</code> with <code>topologyKey: kubernetes.io/hostname</code>. You update the image tag. What happens?",
   "vi": "Một cụm có ba worker (<code>w1</code>, <code>w2</code>, <code>w3</code>) và một control plane có taint (<code>cp1</code>). Deployment <code>web</code> chạy 3 bản sao với chiến lược cuốn chiếu mặc định (<code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>) và <code>podAntiAffinity</code> kiểu <code>requiredDuringSchedulingIgnoredDuringExecution</code> chọn <code>app: web</code> theo <code>topologyKey: kubernetes.io/hostname</code>. Bạn cập nhật tag ảnh mới. Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>maxSurge</code> rounds to 1 and <code>maxUnavailable</code> to 0, so the 4th pod is created first and stays <code>Pending</code> (all 3 workers host <code>app: web</code>); rollout stalls.",
     "<code>maxSurge</code> làm tròn thành 1, <code>maxUnavailable</code> thành 0, nên bản thứ tư tạo trước bị <code>Pending</code> (cả 3 worker đã có <code>app: web</code>); rollout kẹt."
    ],
    [
     "Kubernetes terminates one old pod first (25% of 3 rounds up to 1 unavailable), schedules the new pod onto the freed worker, and completes the rollout cleanly.",
     "Kubernetes tắt trước một pod cũ (25% của 3 làm tròn lên 1 unavailable), xếp pod mới vào worker vừa trống và hoàn tất rollout bình thường."
    ],
    [
     "Because <code>podAntiAffinity</code> uses <code>IgnoredDuringExecution</code>, the new ReplicaSet ignores old pods with a different <code>pod-template-hash</code> and schedules onto <code>w1</code>.",
     "Vì <code>podAntiAffinity</code> có đuôi <code>IgnoredDuringExecution</code>, ReplicaSet mới bỏ qua các pod cũ khác <code>pod-template-hash</code> và xếp được vào <code>w1</code>."
    ],
    [
     "The surge pod temporarily bypasses <code>cp1</code>'s control-plane taint so all 4 pods run on distinct hosts until the old ReplicaSet scales down.",
     "Pod surge tạm bỏ qua taint của control plane để chạy trên <code>cp1</code> sao cho đủ 4 host khác nhau tới khi ReplicaSet cũ thu gọn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For a Deployment, <code>maxSurge</code> rounds up (<code>ceil(3 * 0.25) = 1</code>) and <code>maxUnavailable</code> rounds down (<code>floor(3 * 0.25) = 0</code>), so the controller must bring up a 4th pod before deleting an old one. Because all 3 workers already host an <code>app: web</code> pod and hard anti-affinity blocks co-location regardless of ReplicaSet hash, the 4th pod stays <code>Pending</code> and stalls the rollout. Softening to <code>preferred</code>, using <code>topologySpreadConstraints</code>, or setting <code>maxUnavailable: 1</code> avoids this deadlock.",
   "gtVi": "Với Deployment, <code>maxSurge</code> làm tròn lên (<code>ceil(3 * 0.25) = 1</code>) còn <code>maxUnavailable</code> làm tròn xuống (<code>floor(3 * 0.25) = 0</code>), nên controller phải dựng pod thứ tư trước khi tắt pod cũ. Vì cả 3 worker đều đã có pod mang nhãn <code>app: web</code> và anti-affinity cứng chặn không phân biệt ReplicaSet, pod thứ tư kẹt <code>Pending</code> làm đứng rollout. Cần nới sang <code>preferred</code>, dùng <code>topologySpreadConstraints</code> hoặc đặt <code>maxUnavailable: 1</code>."
  },
  {
   "ch": 7,
   "nguon": "cka-7-4-priority",
   "en": "Worker <code>w1</code> breaches its <code>evictionHard</code> threshold for <code>memory.available</code>. Four pods are running on <code>w1</code>:<ul><li><code>pod-a</code>: priority <code>1000</code>, request <code>512Mi</code>, usage <code>512Mi</code> (Guaranteed)</li><li><code>pod-b</code>: priority <code>10000</code>, request <code>512Mi</code>, usage <code>900Mi</code> (Burstable, has PDB <code>minAvailable: 1</code>)</li><li><code>pod-c</code>: priority <code>1000</code>, request <code>256Mi</code>, usage <code>800Mi</code> (Burstable)</li><li><code>pod-d</code>: priority <code>10000</code>, request <code>512Mi</code>, usage <code>700Mi</code> (Burstable)</li></ul>According to kubelet's node-pressure eviction ranking, which pod is evicted <strong>first</strong>, and which is evicted <strong>last</strong>?",
   "vi": "Worker <code>w1</code> chạm ngưỡng cứng <code>evictionHard</code> của <code>memory.available</code>. Bốn pod đang chạy trên <code>w1</code>:<ul><li><code>pod-a</code>: priority <code>1000</code>, request <code>512Mi</code>, đang dùng <code>512Mi</code> (Guaranteed)</li><li><code>pod-b</code>: priority <code>10000</code>, request <code>512Mi</code>, đang dùng <code>900Mi</code> (Burstable, có PDB <code>minAvailable: 1</code>)</li><li><code>pod-c</code>: priority <code>1000</code>, request <code>256Mi</code>, đang dùng <code>800Mi</code> (Burstable)</li><li><code>pod-d</code>: priority <code>10000</code>, request <code>512Mi</code>, đang dùng <code>700Mi</code> (Burstable)</li></ul>Theo thứ tự đuổi do áp lực tài nguyên của kubelet, pod nào bị đuổi <strong>đầu tiên</strong> và pod nào đứng <strong>cuối cùng</strong>?",
   "pa": [
    [
     "First <code>pod-c</code>, last <code>pod-a</code>: pods over memory request go first (priority ascending, then excess descending, ignoring PDB), and pods within request go last.",
     "Đầu <code>pod-c</code>, cuối <code>pod-a</code>: pod vượt request đi trước (priority tăng dần rồi mức vượt giảm dần, bỏ qua PDB), pod chưa vượt đứng cuối."
    ],
    [
     "First <code>pod-a</code>, last <code>pod-b</code>: kubelet ranks all pods strictly by priority ascending regardless of memory request, and skips <code>pod-b</code> because of its PDB.",
     "Đầu tiên <code>pod-a</code>, cuối cùng <code>pod-b</code>: kubelet xếp mọi pod thuần theo priority tăng dần bất kể request, và bỏ qua <code>pod-b</code> nhờ có PDB."
    ],
    [
     "First <code>pod-b</code>, last <code>pod-a</code>: kubelet evicts the pod consuming the highest total memory (<code>900Mi</code>) first, regardless of priority or request excess.",
     "Đầu tiên <code>pod-b</code>, cuối cùng <code>pod-a</code>: kubelet đuổi pod đang ngốn tổng bộ nhớ lớn nhất (<code>900Mi</code>) trước, không phân biệt priority hay mức vượt request."
    ],
    [
     "First <code>pod-c</code>, last <code>pod-d</code>: <code>pod-a</code> is evicted before <code>pod-d</code> because its priority (<code>1000</code>) is lower than <code>pod-d</code>'s (<code>10000</code>).",
     "Đầu tiên <code>pod-c</code>, cuối cùng <code>pod-d</code>: <code>pod-a</code> bị đuổi trước <code>pod-d</code> vì priority của <code>pod-a</code> (<code>1000</code>) thấp hơn <code>pod-d</code> (<code>10000</code>)."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For memory pressure eviction, kubelet ranks pods in two groups: first pods whose usage exceeds their memory request (ordered by priority ascending, then excess over request descending), and last pods at or below their request (ordered by priority ascending). Therefore <code>pod-c</code> (over request, lowest priority 1000) goes first, followed by <code>pod-b</code> (excess 388Mi; kubelet ignores PDBs) and <code>pod-d</code> (excess 188Mi), while <code>pod-a</code> (usage == request) goes last despite having priority 1000.",
   "gtVi": "Khi đuổi do thiếu bộ nhớ, kubelet chia hai nhóm: nhóm vượt request đi trước (xếp theo priority tăng dần, bằng nhau thì mức vượt giảm dần), nhóm chưa vượt request đứng cuối (xếp theo priority tăng dần). Do đó <code>pod-c</code> (vượt request, priority thấp nhất 1000) đi đầu, tiếp theo là <code>pod-b</code> (vượt 388Mi; kubelet không tôn trọng PDB) rồi <code>pod-d</code> (vượt 188Mi), còn <code>pod-a</code> (chưa vượt request) đứng cuối dù priority chỉ 1000."
  },
  {
   "ch": 7,
   "nguon": "cka-7-5-static-daemonset",
   "en": "A log-agent DaemonSet runs across 100 workers using <code>updateStrategy.type: RollingUpdate</code>, default <code>maxUnavailable: 1</code>, <code>minReadySeconds: 0</code>, and <strong>no <code>readinessProbe</code></strong>. You push an image whose process stays alive (never exits) but silently drops all log lines due to a broken config. What happens during the rollout?",
   "vi": "Một DaemonSet thu log chạy trên 100 worker dùng <code>updateStrategy.type: RollingUpdate</code>, mặc định <code>maxUnavailable: 1</code>, <code>minReadySeconds: 0</code> và <strong>không có <code>readinessProbe</code></strong>. Bạn đẩy ảnh mới mà tiến trình vẫn sống (không thoát) nhưng âm thầm làm rơi mọi dòng log vì cấu hình hỏng. Chuyện gì xảy ra trong lúc rollout?",
   "pa": [
    [
     "Without a <code>readinessProbe</code>, every started container is marked Ready immediately, so the rollout replaces all 100 nodes without halting.",
     "Thiếu <code>readinessProbe</code>, container mới chạy xong là thành Ready ngay nên rollout thay hết cả 100 node mà không dừng lại."
    ],
    [
     "The DaemonSet controller halts automatically on node 1 because <code>maxUnavailable: 1</code> inspects container stdout logs before moving to node 2.",
     "DaemonSet controller tự dừng ở node đầu tiên vì <code>maxUnavailable: 1</code> kiểm tra log stdout của container trước khi sang node thứ hai."
    ],
    [
     "Kubernetes refuses to run <code>RollingUpdate</code> on a DaemonSet without a <code>readinessProbe</code> and automatically switches the rollout to <code>OnDelete</code>.",
     "Kubernetes từ chối chạy <code>RollingUpdate</code> cho DaemonSet không khai <code>readinessProbe</code> và tự động chuyển chiến lược sang <code>OnDelete</code>."
    ],
    [
     "Changing to <code>maxUnavailable: 0</code> and <code>maxSurge: 1</code> without adding a probe detects the silent config failure and rolls back node 1 automatically.",
     "Đổi sang <code>maxUnavailable: 0</code> và <code>maxSurge: 1</code> mà không thêm probe sẽ tự phát hiện lỗi cấu hình và quay lui node đầu tiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A rolling update only pauses when a new pod fails to become Ready. If no <code>readinessProbe</code> is defined and the container stays running, kubelet marks it Ready immediately, so <code>maxUnavailable: 1</code> moves through all 100 nodes one by one without stopping. Setting <code>maxSurge: 1</code> still relies on the same readiness signal and cannot detect a silent failure without a real probe and <code>minReadySeconds</code>.",
   "gtVi": "Cập nhật cuốn chiếu chỉ phanh lại khi pod mới không đạt Ready. Nếu không có <code>readinessProbe</code> mà container vẫn chạy thì kubelet coi là Ready ngay, nên <code>maxUnavailable: 1</code> vẫn đi lần lượt qua hết cả 100 node mà không dừng. Đổi sang <code>maxSurge: 1</code> cũng dựa vào cùng tín hiệu Ready nên vẫn không bắt được lỗi âm thầm nếu thiếu probe thật và <code>minReadySeconds</code>."
  },
  {
   "ch": 8,
   "nguon": "cka-8-1-resource-quota",
   "en": "Namespace <code>team-web</code> has a <code>ResourceQuota</code> with <code>hard: { pods: \"6\", requests.cpu: \"2\", limits.cpu: \"4\" }</code> and <strong>no <code>LimitRange</code></strong>. Three pods are already running (using <code>1200m</code> requests.cpu and <code>2400m</code> limits.cpu). A developer submits two single-container pods: <code>pod-x</code> sets only <code>limits.cpu: 500m</code> (no requests), and <code>pod-y</code> sets only <code>requests.cpu: 300m</code> (no limits). What happens?",
   "vi": "Namespace <code>team-web</code> có <code>ResourceQuota</code> với <code>hard: { pods: \"6\", requests.cpu: \"2\", limits.cpu: \"4\" }</code> và <strong>chưa có <code>LimitRange</code></strong>. Đang có 3 pod chạy (dùng <code>1200m</code> requests.cpu và <code>2400m</code> limits.cpu). Một dev gửi hai pod một container: <code>pod-x</code> chỉ khai <code>limits.cpu: 500m</code> (không khai request), còn <code>pod-y</code> chỉ khai <code>requests.cpu: 300m</code> (không khai limit). Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>pod-x</code> is accepted (Kubernetes defaults its <code>requests.cpu</code> to <code>500m</code>, staying within quota), while <code>pod-y</code> is rejected with HTTP 403 <code>must specify limits.cpu</code>.",
     "<code>pod-x</code> được nhận (Kubernetes tự điền <code>requests.cpu</code> bằng <code>500m</code>, vẫn dưới trần), còn <code>pod-y</code> bị từ chối 403 với lỗi <code>must specify limits.cpu</code>."
    ],
    [
     "Both <code>pod-x</code> and <code>pod-y</code> are rejected with <code>must specify</code> because a quota containing both <code>requests.cpu</code> and <code>limits.cpu</code> requires every container to declare both explicitly.",
     "Cả <code>pod-x</code> lẫn <code>pod-y</code> đều bị từ chối với lỗi <code>must specify</code> vì quota có cả <code>requests.cpu</code> lẫn <code>limits.cpu</code> đòi mọi container khai tường minh cả hai."
    ],
    [
     "<code>pod-y</code> is accepted (Kubernetes copies <code>requests.cpu</code> into <code>limits.cpu</code>), while <code>pod-x</code> is rejected for omitting <code>requests.cpu</code>.",
     "<code>pod-y</code> được nhận (Kubernetes sao chép <code>requests.cpu</code> sang <code>limits.cpu</code>), còn <code>pod-x</code> bị từ chối vì thiếu <code>requests.cpu</code>."
    ],
    [
     "Both <code>pod-x</code> and <code>pod-y</code> are accepted because any omitted CPU field counts as <code>0</code> toward <code>ResourceQuota</code> once the other CPU field is provided.",
     "Cả <code>pod-x</code> lẫn <code>pod-y</code> đều được nhận vì trường CPU bỏ trống được tính bằng <code>0</code> trong <code>ResourceQuota</code> miễn là đã khai trường CPU kia."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When a container specifies a limit without a request (and no LimitRange overrides it), Kubernetes automatically defaults <code>requests</code> equal to <code>limits</code>, so <code>pod-x</code> gets <code>500m</code>/<code>500m</code> (bringing totals to <code>1700m</code>/<code>2900m</code>) and passes quota. The reverse does not happen: Kubernetes never derives <code>limits</code> from <code>requests</code>, so <code>pod-y</code> fails quota admission with <code>must specify limits.cpu</code>.",
   "gtVi": "Khi container chỉ khai limit mà không khai request (và không có LimitRange can thiệp), Kubernetes tự sao chép limit sang làm request, nên <code>pod-x</code> có <code>500m</code>/<code>500m</code> (tổng thành <code>1700m</code>/<code>2900m</code>) và qua quota. Chiều ngược lại không xảy ra: Kubernetes không tự sinh limit từ request, nên <code>pod-y</code> bị quota từ chối với lỗi <code>must specify limits.cpu</code>."
  },
  {
   "ch": 8,
   "nguon": "cka-8-2-limit-range",
   "en": "Namespace <code>team-web</code> has a Container <code>LimitRange</code> with <code>defaultRequest.cpu: 100m</code>, <code>default.cpu: 250m</code>, and <code>max.cpu: 1</code>. A developer submits a Pod that specifies only <code>requests.cpu: 600m</code> and omits <code>limits.cpu</code>. What happens?",
   "vi": "Namespace <code>team-web</code> có <code>LimitRange</code> loại Container với <code>defaultRequest.cpu: 100m</code>, <code>default.cpu: 250m</code> và <code>max.cpu: 1</code>. Một dev gửi Pod chỉ khai <code>requests.cpu: 600m</code> và bỏ trống <code>limits.cpu</code>. Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>LimitRanger</code> injects default limit <code>250m</code>, making request <code>600m</code> exceed limit <code>250m</code>, so Pod validation rejects it as <code>invalid</code>.",
     "<code>LimitRanger</code> điền limit mặc định <code>250m</code> làm request <code>600m</code> vượt limit <code>250m</code>, nên bước kiểm hợp lệ của Pod báo <code>invalid</code>."
    ],
    [
     "<code>LimitRanger</code> sees <code>requests.cpu: 600m</code> is below <code>max.cpu: 1</code> and raises the injected limit to <code>600m</code> so the Pod is created cleanly.",
     "<code>LimitRanger</code> thấy <code>requests.cpu: 600m</code> vẫn dưới <code>max.cpu: 1</code> nên tự nâng limit điền vào lên <code>600m</code> để Pod được tạo bình thường."
    ],
    [
     "<code>LimitRanger</code> clamps <code>requests.cpu</code> down to <code>250m</code> to match <code>default.cpu</code> and records the change in annotation <code>kubernetes.io/limit-ranger</code>.",
     "<code>LimitRanger</code> tự cắt <code>requests.cpu</code> xuống <code>250m</code> cho khớp <code>default.cpu</code> rồi ghi lại việc sửa trong annotation <code>kubernetes.io/limit-ranger</code>."
    ],
    [
     "The Pod is accepted with <code>requests.cpu: 600m</code> and no <code>limits.cpu</code> because <code>LimitRange</code> skips defaults whenever a container already declares any resource field.",
     "Pod được nhận với <code>requests.cpu: 600m</code> và không có <code>limits.cpu</code> vì <code>LimitRange</code> bỏ qua mặc định khi container đã khai ít nhất một trường tài nguyên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>LimitRanger</code> fills missing <code>limits</code> and <code>requests</code> independently per key without checking consistency with values the user already provided. It injects <code>limits.cpu: 250m</code> alongside the user's <code>requests.cpu: 600m</code>, and Pod validation then rejects the Pod as <code>invalid</code> because request exceeds limit. The second option is tempting but wrong: Kubernetes never auto-adjusts <code>default</code> upward to match a higher request.",
   "gtVi": "<code>LimitRanger</code> điền phần <code>limits</code> và <code>requests</code> còn thiếu độc lập theo từng khoá mà không kiểm tính nhất quán với giá trị người dùng đã khai. Nó điền <code>limits.cpu: 250m</code> bên cạnh <code>requests.cpu: 600m</code>, rồi bước kiểm hợp lệ của Pod từ chối với lỗi <code>invalid</code> vì request lớn hơn limit. Phương án hai nghe hợp lý nhưng sai: Kubernetes không tự nâng <code>default</code> lên bằng request."
  },
  {
   "ch": 8,
   "nguon": "cka-8-2-limit-range",
   "en": "Namespace <code>team-api</code> already runs 3 pods of Deployment <code>billing</code>, each configured with <code>requests.cpu: 100m</code> and <code>limits.cpu: 800m</code>. An admin creates a new Container <code>LimitRange</code> setting <code>maxLimitRequestRatio.cpu: \"4\"</code> and <code>max.cpu: \"1\"</code>. What happens to the 3 running pods and to a later <code>kubectl rollout restart deployment/billing</code>?",
   "vi": "Namespace <code>team-api</code> đang chạy sẵn 3 pod của Deployment <code>billing</code>, mỗi pod khai <code>requests.cpu: 100m</code> và <code>limits.cpu: 800m</code>. Quản trị viên tạo thêm <code>LimitRange</code> loại Container đặt <code>maxLimitRequestRatio.cpu: \"4\"</code> và <code>max.cpu: \"1\"</code>. Chuyện gì xảy ra với 3 pod đang chạy và khi chạy <code>kubectl rollout restart deployment/billing</code> sau đó?",
   "pa": [
    [
     "Existing pods keep running (not retroactive), but <code>rollout restart</code> rejects new pods (ratio 8 &gt; 4), stalling the rollout.",
     "Ba pod cũ vẫn chạy (không hồi tố), còn khi <code>rollout restart</code> thì pod mới bị chặn (tỉ lệ 8 &gt; 4) làm rollout kẹt."
    ],
    [
     "<code>LimitRanger</code> immediately evicts the 3 running pods because their limit-to-request ratio of 8 violates the newly created <code>LimitRange</code>.",
     "<code>LimitRanger</code> lập tức đuổi cả 3 pod đang chạy vì tỉ lệ limit/request bằng 8 vi phạm <code>LimitRange</code> vừa tạo."
    ],
    [
     "During <code>rollout restart</code>, <code>LimitRanger</code> automatically lowers the new pods' <code>limits.cpu</code> from <code>800m</code> to <code>400m</code> so they satisfy ratio 4 and finish rolling out.",
     "Khi <code>rollout restart</code>, <code>LimitRanger</code> tự hạ <code>limits.cpu</code> của pod mới từ <code>800m</code> xuống <code>400m</code> để đạt tỉ lệ 4 và hoàn tất rollout."
    ],
    [
     "Both existing pods and restarted pods succeed because <code>800m</code> is below <code>max.cpu: 1</code>, which takes precedence over <code>maxLimitRequestRatio</code>.",
     "Cả pod cũ lẫn pod tạo mới đều chạy bình thường vì <code>800m</code> vẫn thấp hơn <code>max.cpu: 1</code> và <code>max</code> được ưu tiên hơn <code>maxLimitRequestRatio</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>LimitRange</code> is enforced only at Pod admission time, so existing running pods are never evicted when a new <code>LimitRange</code> is applied. On <code>rollout restart</code>, however, the new pods have a CPU ratio of <code>800m / 100m = 8</code>, exceeding <code>maxLimitRequestRatio: 4</code>, so admission rejects them with HTTP 403 rather than mutating their limits down.",
   "gtVi": "<code>LimitRange</code> chỉ được kiểm ở pha admission lúc tạo Pod nên không hồi tố và không đuổi các pod đang chạy. Khi <code>rollout restart</code>, các pod mới có tỉ lệ CPU <code>800m / 100m = 8</code> vượt trần <code>4</code> nên bị admission từ chối 403 (chứ không tự sửa limit xuống), làm rollout kẹt trong khi pod cũ vẫn chạy."
  },
  {
   "ch": 8,
   "nguon": "cka-8-3-da-nguoi-thue",
   "en": "Both <code>team-web</code> and <code>team-iot</code> enforce <code>default-deny-all</code> (Ingress + Egress) plus <code>allow-dns-egress</code> on a Calico cluster. Pod <code>app: api</code> in <code>team-web</code> must call <code>app: ingest</code> in <code>team-iot</code> on TCP 9000. The <code>team-iot</code> admin applies an <code>Ingress</code> NetworkPolicy allowing TCP 9000 from namespace <code>team-web</code> AND pod <code>app: api</code>. From <code>api</code>, DNS resolves <code>ingest.team-iot</code>, yet TCP 9000 still times out. Why?",
   "vi": "Cả <code>team-web</code> và <code>team-iot</code> đều áp <code>default-deny-all</code> (Ingress + Egress) và <code>allow-dns-egress</code> trên cụm chạy Calico. Pod <code>app: api</code> ở <code>team-web</code> cần gọi <code>app: ingest</code> ở <code>team-iot</code> qua TCP 9000. Quản trị <code>team-iot</code> đã thêm NetworkPolicy <code>Ingress</code> cho phép TCP 9000 từ namespace <code>team-web</code> VÀ pod <code>app: api</code>. Từ pod <code>api</code>, DNS giải ra <code>ingest.team-iot</code> nhưng nối TCP 9000 vẫn timeout. Vì sao?",
   "pa": [
    [
     "Both sides must allow the flow: <code>team-web</code>'s <code>default-deny-all</code> still blocks Egress from <code>api</code>, so add a matching <code>Egress</code> policy in <code>team-web</code>.",
     "Cả hai phía phải cùng cho phép: <code>default-deny-all</code> ở <code>team-web</code> vẫn chặn Egress của <code>api</code>, nên cần mở thêm <code>Egress</code> trong <code>team-web</code>."
    ],
    [
     "<code>team-iot</code> also needs an <code>Egress</code> NetworkPolicy allowing return TCP packets from <code>app: ingest</code> back to <code>team-web</code>'s <code>api</code> pod.",
     "<code>team-iot</code> còn thiếu một NetworkPolicy <code>Egress</code> cho phép gói TCP trả về từ <code>app: ingest</code> quay lại pod <code>api</code> của <code>team-web</code>."
    ],
    [
     "<code>Ingress</code> NetworkPolicies cannot match another namespace using <code>kubernetes.io/metadata.name</code>; you must replace it with an <code>ipBlock</code> covering <code>team-web</code>'s pod CIDR.",
     "NetworkPolicy <code>Ingress</code> không khớp được namespace khác bằng nhãn <code>kubernetes.io/metadata.name</code>; phải thay bằng <code>ipBlock</code> trỏ dải pod của <code>team-web</code>."
    ],
    [
     "Because <code>allow-dns-egress</code> restricts traffic to port 53, it overrides <code>team-iot</code>'s <code>Ingress</code> policy and drops all non-DNS ports.",
     "Vì <code>allow-dns-egress</code> chỉ ghi cổng 53, nó ghi đè chính sách <code>Ingress</code> của <code>team-iot</code> và chặn mọi cổng không phải DNS."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A connection passes NetworkPolicy only when both the source pod's Egress and the destination pod's Ingress permit it. Opening Ingress in <code>team-iot</code> is only half the path because <code>team-web</code>'s <code>default-deny-all</code> isolates Egress on <code>api</code>. The second option is a common misconception: NetworkPolicy is stateful, so reply traffic of an allowed connection is automatically permitted without an extra Egress rule in <code>team-iot</code>.",
   "gtVi": "Một kết nối chỉ qua NetworkPolicy khi cả Egress phía nguồn lẫn Ingress phía đích cùng cho phép. Mở Ingress ở <code>team-iot</code> mới xong một nửa vì <code>default-deny-all</code> của <code>team-web</code> vẫn khoá chiều ra của <code>api</code>. Phương án hai là nhầm lẫn hay gặp: NetworkPolicy có theo dõi trạng thái kết nối nên chiều trả về tự qua, không cần mở thêm Egress ở <code>team-iot</code>."
  },
  {
   "ch": 8,
   "nguon": "cka-8-3-da-nguoi-thue",
   "en": "Two business units ask whether one namespace per unit (with <code>ResourceQuota</code>, <code>LimitRange</code>, <code>RoleBinding</code> to <code>edit</code>, default-deny <code>NetworkPolicy</code>, and Pod Security <code>enforce: baseline</code>) is enough, or if they must split clusters. Which <strong>TWO</strong> requirements CANNOT be isolated by namespaces alone and point toward separate clusters (or dedicated sandboxes/virtual control planes)? (Choose TWO.)",
   "vi": "Hai đơn vị hỏi dùng chung một cụm với mỗi đơn vị một namespace (đủ <code>ResourceQuota</code>, <code>LimitRange</code>, <code>RoleBinding</code> gắn <code>edit</code>, <code>NetworkPolicy</code> chặn mặc định và Pod Security <code>enforce: baseline</code>) đã đủ chưa hay phải tách cụm. <strong>HAI</strong> yêu cầu nào KHÔNG thể cô lập chỉ bằng namespace mà cần tách cụm (hoặc sandbox/control plane ảo riêng)? (Chọn HAI.)",
   "pa": [
    [
     "Unit A and Unit B require incompatible versions of the same cluster-scoped <code>CustomResourceDefinition</code> (CRD) and different Kubernetes minor versions.",
     "Đơn vị A và đơn vị B cần hai phiên bản xung đột của cùng một <code>CustomResourceDefinition</code> (CRD) cấp cụm và hai bản minor Kubernetes khác nhau."
    ],
    [
     "One unit executes untrusted third-party code where sharing the same worker Linux kernel violates security requirements.",
     "Một đơn vị chạy mã bên thứ ba không tin cậy mà quy định bảo mật cấm dùng chung nhân Linux trên worker."
    ],
    [
     "Both units want to deploy a Service named <code>api</code> and a Deployment named <code>worker</code> without naming conflicts.",
     "Cả hai đơn vị đều muốn tạo Service tên <code>api</code> và Deployment tên <code>worker</code> mà không bị trùng tên."
    ],
    [
     "Unit A must be blocked from creating privileged containers or mounting worker <code>hostPath</code> directories.",
     "Cần chặn đơn vị A tạo container chạy đặc quyền hoặc gắn thư mục <code>hostPath</code> của node worker."
    ],
    [
     "Unit A must be prevented from using <code>kubectl</code> to read <code>Secrets</code> stored inside Unit B's namespace.",
     "Cần ngăn đơn vị A dùng <code>kubectl</code> để đọc các <code>Secret</code> nằm trong namespace của đơn vị B."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Namespaces are soft isolation boundaries: they isolate names, RBAC, quotas, and Pod Security (handling naming, privileged/<code>hostPath</code> blocks, and cross-namespace Secret reads), but they cannot isolate cluster-scoped resources like CRDs, Kubernetes versions, or the shared Linux kernel on worker nodes. Those two requirements call for separate clusters (or virtual control planes / VM sandboxes).",
   "gtVi": "Namespace chỉ là hàng rào mềm: nó cô lập được tên đối tượng, RBAC, quota và Pod Security (giải quyết trùng tên, chặn privileged/<code>hostPath</code> và chặn đọc Secret chéo namespace), nhưng không cô lập được tài nguyên cấp cụm như CRD, phiên bản Kubernetes hay nhân Linux dùng chung trên worker. Hai yêu cầu đó đòi hỏi tách cụm (hoặc control plane ảo / sandbox VM riêng)."
  },
  {
   "ch": 8,
   "nguon": "cka-8-4-co-gian-cum",
   "en": "Deployment <code>web</code> (6 replicas, <code>requests.cpu: 200m</code>, steady total load <code>720m</code>) uses an HPA targeting 60% CPU <code>Utilization</code> (<code>minReplicas: 2, maxReplicas: 10</code>). An engineer also adds a VPA targeting <code>web</code> with <code>updateMode: \"Recreate\"</code> on <code>cpu</code>. Why does VPA documentation warn against this, and what is the safe fix?",
   "vi": "Deployment <code>web</code> (6 bản sao, <code>requests.cpu: 200m</code>, tổng tải ổn định <code>720m</code>) đang dùng HPA mục tiêu 60% CPU <code>Utilization</code> (<code>minReplicas: 2, maxReplicas: 10</code>). Một kỹ sư cài thêm VPA cho <code>web</code> với <code>updateMode: \"Recreate\"</code> trên <code>cpu</code>. Vì sao tài liệu VPA cảnh báo cấu hình này, và sửa an toàn thế nào?",
   "pa": [
    [
     "HPA divides usage by <code>requests.cpu</code>, so VPA changing requests clashes with HPA; set VPA to <code>\"Off\"</code> or use a non-CPU HPA metric.",
     "HPA chia mức dùng cho <code>requests.cpu</code> nên VPA đổi request sẽ xung đột với HPA; để VPA là <code>\"Off\"</code> hoặc dùng metric ngoài CPU."
    ],
    [
     "HPA scales using <code>limits.cpu</code> while VPA only updates <code>requests.cpu</code>, causing containers to hit <code>OOMKilled</code> whenever HPA scales replicas up.",
     "HPA co giãn theo <code>limits.cpu</code> còn VPA chỉ sửa <code>requests.cpu</code>, khiến container bị <code>OOMKilled</code> mỗi khi HPA tăng số bản sao."
    ],
    [
     "<code>metrics-server</code> cannot serve Metrics API requests to both HPA and VPA simultaneously, leaving HPA <code>TARGETS</code> stuck at <code>&lt;unknown&gt;</code>.",
     "<code>metrics-server</code> không phục vụ đồng thời Metrics API cho cả HPA lẫn VPA, làm cột <code>TARGETS</code> của HPA kẹt ở <code>&lt;unknown&gt;</code>."
    ],
    [
     "VPA in <code>Recreate</code> mode automatically disables the HPA controller for that Deployment until <code>stabilizationWindowSeconds</code> is lowered to <code>0</code>.",
     "VPA ở chế độ <code>Recreate</code> tự động vô hiệu hoá bộ điều khiển HPA của Deployment đó cho tới khi hạ <code>stabilizationWindowSeconds</code> về <code>0</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "For CPU <code>Utilization</code>, HPA divides actual usage by <code>requests.cpu</code> (at a steady 720m load across 6 pods, 200m request gives 60% -> stays at 6 pods, but if VPA shifts request to 120m util jumps to 100% -> 10 pods, or to 400m -> 30% -> 3 pods). Running VPA in <code>Recreate</code> mode on CPU shifts that denominator while restarting pods, causing oscillation; keeping VPA in <code>\"Off\"</code> mode (recommendation-only) avoids the conflict. The second option is wrong because HPA uses <code>requests.cpu</code>, not <code>limits.cpu</code>.",
   "gtVi": "Với CPU kiểu <code>Utilization</code>, HPA lấy mức dùng thật chia cho <code>requests.cpu</code> (cùng tải ổn định 720m trên 6 pod: request 200m cho 60% → giữ 6 pod, nhưng nếu VPA hạ xuống 120m thì thành 100% → 10 pod, hoặc nâng lên 400m thì thành 30% → 3 pod). Bật VPA chế độ <code>Recreate</code> trên CPU làm đổi mẫu số đó và khởi động lại pod khiến hai bộ dao động ngược nhau; để VPA ở <code>\"Off\"</code> (chỉ đề xuất) sẽ tránh xung đột. Phương án hai sai vì HPA tính theo <code>requests.cpu</code> chứ không phải <code>limits.cpu</code>."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Write a Bash function <code>audit_rbac</code> (compatible with Bash 3.2 and Bash 5, using only standard builtins and POSIX tools like <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>) that reads an exported RBAC table from <b>stdin</b> and flags risky bindings across the four privilege layers.</p><p><b>Input format (stdin):</b> Pipe-delimited (<code>|</code>) lines. Ignore blank lines and comment lines starting with <code>#</code> (after optional leading whitespace). Trim leading/trailing spaces on every field. Lines of two types may appear in any order (ignore other record types; every <code>ROLE</code> line is guaranteed to have 5 fields and every <code>BIND</code> line is guaranteed to have 7 fields):</p><ul><li><code>ROLE|role_name|api_group|resource|verb</code> — one RBAC rule of <code>role_name</code> (the input always represents the core API group <code>\"\"</code> as the literal string <code>core</code>, never empty).</li><li><code>BIND|bind_kind|namespace|bind_name|role_name|subj_kind|subj_name</code> — a binding, where <code>bind_kind</code> is strictly <code>ClusterRoleBinding</code> (with <code>namespace</code> = <code>-</code>) or <code>RoleBinding</code> (with a namespace name).</li></ul><p><b>Risk rules for each <code>BIND</code> record (evaluate, count, and output each <code>BIND</code> line independently; do not deduplicate):</b></p><ul><li><code>L1_DIRECT</code>: <code>role_name</code> is <code>cluster-admin</code>.</li><li><code>L2_EQUIV</code>: <code>role_name</code> is not <code>cluster-admin</code>, and at least one rule of <code>role_name</code> has <code>api_group == \"*\"</code> AND <code>resource == \"*\"</code> AND <code>verb == \"*\"</code>.</li><li><code>L3_ESCALATE</code>: at least one rule of <code>role_name</code> has <code>verb</code> in <code>{escalate, bind, impersonate}</code>, OR (<code>api_group</code> in <code>{certificates.k8s.io, *}</code> AND <code>resource == \"signers\"</code> AND <code>verb == \"approve\"</code>), OR (<code>api_group</code> in <code>{rbac.authorization.k8s.io, *}</code> AND <code>resource == \"clusterroles\"</code> AND <code>verb</code> in <code>{update, patch, *}</code>).</li><li><code>L4_BACKDOOR</code>: at least one rule of <code>role_name</code> with <code>api_group</code> in <code>{core, *}</code> has (<code>resource</code> in <code>{secrets, *}</code> AND <code>verb</code> in <code>{get, list, watch, *}</code>), OR (<code>resource</code> in <code>{pods, pods/exec}</code> AND <code>verb</code> in <code>{create, *}</code>).</li></ul><p><b>Precedence &amp; Output (ASCII only):</b></p><ul><li>If <code>L1_DIRECT</code> applies, flags = <code>L1_DIRECT</code>. Else if <code>L2_EQUIV</code> applies, flags = <code>L2_EQUIV</code>. Else combine triggered flags among <code>L3_ESCALATE</code> and <code>L4_BACKDOOR</code> in that order separated by <code>,</code>. Clean bindings (no flags) are not printed.</li><li>For each risky binding, let <code>SCOPE</code> be <code>CLUSTER</code> (for <code>ClusterRoleBinding</code>) or <code>NS:&lt;namespace&gt;</code> (for <code>RoleBinding</code>). Print all risky findings sorted with <code>LC_ALL=C sort</code>:<br><code>&lt;SCOPE&gt; &lt;subj_kind&gt;:&lt;subj_name&gt; &lt;bind_name&gt; &lt;FLAGS&gt;</code></li><li>Always end with one summary line (even if 0 bindings):<br><code>SUMMARY total=&lt;N&gt; risky=&lt;R&gt; clean=&lt;C&gt;</code></li></ul>",
   "vi": "<p>Viết hàm Bash <code>audit_rbac</code> (chạy được trên cả Bash 3.2 lẫn Bash 5, chỉ dùng lệnh chuẩn và công cụ POSIX như <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>) đọc bảng xuất RBAC từ <b>stdin</b> và gắn cờ các binding rủi ro theo bốn lớp quyền.</p><p><b>Định dạng đầu vào (stdin):</b> Các dòng ngăn cách bằng <code>|</code>. Bỏ qua dòng trống và dòng chú thích bắt đầu bằng <code>#</code> (sau khoảng trắng đầu dòng nếu có). Cắt khoảng trắng đầu/cuối ở mọi trường. Hai loại bản ghi có thể đứng theo thứ tự bất kỳ (bỏ qua loại khác; mọi dòng <code>ROLE</code> bảo đảm có đủ 5 trường và mọi dòng <code>BIND</code> bảo đảm có đủ 7 trường):</p><ul><li><code>ROLE|role_name|api_group|resource|verb</code> — một luật RBAC của <code>role_name</code> (đầu vào luôn biểu diễn nhóm API lõi <code>\"\"</code> bằng chuỗi <code>core</code>, không để rỗng).</li><li><code>BIND|bind_kind|namespace|bind_name|role_name|subj_kind|subj_name</code> — một binding, với <code>bind_kind</code> chỉ là <code>ClusterRoleBinding</code> (<code>namespace</code> = <code>-</code>) hoặc <code>RoleBinding</code> (tên namespace).</li></ul><p><b>Quy tắc phân loại rủi ro cho mỗi dòng <code>BIND</code> (đánh giá, đếm và in độc lập từng dòng <code>BIND</code>; không khử trùng lặp):</b></p><ul><li><code>L1_DIRECT</code>: <code>role_name</code> là <code>cluster-admin</code>.</li><li><code>L2_EQUIV</code>: <code>role_name</code> khác <code>cluster-admin</code> và có ít nhất một luật thoả đồng thời <code>api_group == \"*\"</code>, <code>resource == \"*\"</code> và <code>verb == \"*\"</code>.</li><li><code>L3_ESCALATE</code>: có ít nhất một luật có <code>verb</code> thuộc <code>{escalate, bind, impersonate}</code>, HOẶC (<code>api_group</code> thuộc <code>{certificates.k8s.io, *}</code> và <code>resource == \"signers\"</code> và <code>verb == \"approve\"</code>), HOẶC (<code>api_group</code> thuộc <code>{rbac.authorization.k8s.io, *}</code> và <code>resource == \"clusterroles\"</code> và <code>verb</code> thuộc <code>{update, patch, *}</code>).</li><li><code>L4_BACKDOOR</code>: có ít nhất một luật có <code>api_group</code> thuộc <code>{core, *}</code> thoả (<code>resource</code> thuộc <code>{secrets, *}</code> và <code>verb</code> thuộc <code>{get, list, watch, *}</code>), HOẶC (<code>resource</code> thuộc <code>{pods, pods/exec}</code> và <code>verb</code> thuộc <code>{create, *}</code>).</li></ul><p><b>Thứ tự ưu tiên và đầu ra (chỉ dùng ASCII):</b></p><ul><li>Nếu dính <code>L1_DIRECT</code> thì cờ là <code>L1_DIRECT</code>. Không thì nếu dính <code>L2_EQUIV</code> thì cờ là <code>L2_EQUIV</code>. Không nữa thì ghép các cờ dính trong <code>L3_ESCALATE</code>, <code>L4_BACKDOOR</code> theo đúng thứ tự đó, cách nhau bằng dấu <code>,</code>. Binding sạch không in.</li><li>Với mỗi binding rủi ro, <code>SCOPE</code> là <code>CLUSTER</code> (nếu <code>ClusterRoleBinding</code>) hoặc <code>NS:&lt;namespace&gt;</code> (nếu <code>RoleBinding</code>). In các phát hiện đã sắp xếp bằng <code>LC_ALL=C sort</code>:<br><code>&lt;SCOPE&gt; &lt;subj_kind&gt;:&lt;subj_name&gt; &lt;bind_name&gt; &lt;FLAGS&gt;</code></li><li>Luôn kết thúc bằng một dòng tổng kết (kể cả khi có 0 binding):<br><code>SUMMARY total=&lt;N&gt; risky=&lt;R&gt; clean=&lt;C&gt;</code></li></ul>",
   "cho": "CASE_1=$(cat << 'EOF'\n# Main cluster RBAC export\nROLE|legacy-all|*|*|*\nROLE|role-mgr|rbac.authorization.k8s.io|clusterroles|patch\nROLE|csr-approver|certificates.k8s.io|signers|approve\nROLE|pod-ops|core|pods|create\nROLE|pod-ops|core|pods/exec|create\nROLE|combo-ops|rbac.authorization.k8s.io|clusterroles|update\nROLE|combo-ops|core|secrets|get\nROLE|cm-wild|core|configmaps|*\nROLE|crd-sec|custom.example|secrets|get\nROLE|viewer|core|pods|get\nROLE|viewer|core|pods|list\n\nBIND|ClusterRoleBinding|-|kubeadm:cluster-admins|cluster-admin|Group|kubeadm:cluster-admins\nBIND|RoleBinding|staging|tiller-old|cluster-admin|ServiceAccount|staging/tiller\nBIND|ClusterRoleBinding|-|tester-legacy|legacy-all|User|tester\nBIND|ClusterRoleBinding|-|plat-cr|role-mgr|Group|platform\nBIND|ClusterRoleBinding|-|sec-csr|csr-approver|Group|security\nBIND|RoleBinding|dev|dev-pods|pod-ops|Group|team-dev\nBIND|ClusterRoleBinding|-|ops-combo|combo-ops|User|bot-ops\nBIND|RoleBinding|dev|dev-cm|cm-wild|Group|team-dev\nBIND|RoleBinding|dev|dev-crd|crd-sec|Group|team-dev\nBIND|RoleBinding|dev|dev-view|viewer|Group|team-view\nEOF\n)\n\nCASE_2=$(cat << 'EOF'\n  # Dirty whitespace, BIND before ROLE, unknown role, escalate verb\n  BIND | ClusterRoleBinding | - | late-bind | late-role | User | ops-a\n  BIND | RoleBinding | prod | ghost-bind | missing-role | ServiceAccount | prod/app\n  ROLE | late-role | core | * | get\n  ROLE | late-role | rbac.authorization.k8s.io | roles | escalate\nEOF\n)\n\nCASE_3=$(cat << 'EOF'\n# Comments and blank lines only\n   \n# end\nEOF\n)",
   "viet": "audit_rbac() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1 ===\"\nprintf '%s\\n' \"$CASE_1\" | audit_rbac\necho \"=== CASE 2 ===\"\nprintf '%s\\n' \"$CASE_2\" | audit_rbac\necho \"=== CASE 3 ===\"\nprintf '%s\\n' \"$CASE_3\" | audit_rbac",
   "giai": "audit_rbac() {\n  # Classify RBAC bindings across four risk layers\n  local out\n  out=$(awk -F'|' '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    {\n      line = $0\n      sub(/^[ \\t\\r]+/, \"\", line)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      kind = trim($1)\n      if (kind == \"ROLE\") {\n        r = trim($2); g = trim($3); res = trim($4); v = trim($5)\n        if (g == \"*\" && res == \"*\" && v == \"*\") l2[r] = 1\n        if (v == \"escalate\" || v == \"bind\" || v == \"impersonate\") l3[r] = 1\n        if ((g == \"certificates.k8s.io\" || g == \"*\") && res == \"signers\" && v == \"approve\") l3[r] = 1\n        if ((g == \"rbac.authorization.k8s.io\" || g == \"*\") && res == \"clusterroles\" && (v == \"update\" || v == \"patch\" || v == \"*\")) l3[r] = 1\n        if (g == \"core\" || g == \"*\") {\n          if ((res == \"secrets\" || res == \"*\") && (v == \"get\" || v == \"list\" || v == \"watch\" || v == \"*\")) l4[r] = 1\n          if ((res == \"pods\" || res == \"pods/exec\") && (v == \"create\" || v == \"*\")) l4[r] = 1\n        }\n      } else if (kind == \"BIND\") {\n        n++\n        bk[n] = trim($2); bns[n] = trim($3); bn[n] = trim($4)\n        br[n] = trim($5); sk[n] = trim($6); sn[n] = trim($7)\n      }\n    }\n    END {\n      risky = 0\n      for (i = 1; i <= n; i++) {\n        r = br[i]\n        flags = \"\"\n        if (r == \"cluster-admin\") {\n          flags = \"L1_DIRECT\"\n        } else if (l2[r]) {\n          flags = \"L2_EQUIV\"\n        } else {\n          if (l3[r]) flags = \"L3_ESCALATE\"\n          if (l4[r]) flags = (flags == \"\" ? \"L4_BACKDOOR\" : flags \",L4_BACKDOOR\")\n        }\n        if (flags != \"\") {\n          risky++\n          scope = (bk[i] == \"ClusterRoleBinding\" ? \"CLUSTER\" : \"NS:\" bns[i])\n          printf \"F|%s %s:%s %s %s\\n\", scope, sk[i], sn[i], bn[i], flags\n        }\n      }\n      printf \"S|SUMMARY total=%d risky=%d clean=%d\\n\", n + 0, risky, (n + 0) - risky\n    }\n  ')\n  printf '%s\\n' \"$out\" | grep '^F|' | sed 's/^F|//' | LC_ALL=C sort\n  printf '%s\\n' \"$out\" | grep '^S|' | sed 's/^S|//'\n}",
   "rubric": [
    [
     "parse",
     "Ignores comments/blank lines, trims whitespace, and handles ROLE/BIND in any order",
     "Bỏ qua chú thích/dòng trống, cắt khoảng trắng và xử lý ROLE/BIND bất kể thứ tự",
     1
    ],
    [
     "l1_l2",
     "Accurately classifies L1_DIRECT (cluster-admin) and L2_EQUIV (full *|*|* wildcard only)",
     "Phân loại đúng L1_DIRECT (cluster-admin) và L2_EQUIV (chỉ khi cả ba trường là *)",
     1
    ],
    [
     "l3_l4",
     "Detects L3_ESCALATE (verbs, signers/approve, clusterroles patch/update) and L4_BACKDOOR (core secrets/pods/exec) and combines them",
     "Phát hiện đúng L3_ESCALATE (động từ, signers/approve, sửa clusterroles) và L4_BACKDOOR (secrets/pods/exec nhóm core), ghép đúng khi trùng",
     1
    ],
    [
     "format",
     "Formats CLUSTER vs NS:<ns> scopes, sorts with LC_ALL=C sort, and prints exact SUMMARY including empty input",
     "Định dạng đúng phạm vi CLUSTER và NS:<ns>, sắp xếp bằng LC_ALL=C sort và in đúng SUMMARY kể cả đầu vào rỗng",
     1
    ]
   ],
   "sai": [
    [
     "Skip RoleBinding (only audit ClusterRoleBinding)",
     "else if (kind == \"BIND\") {",
     "else if (kind == \"BIND\" && trim($2) == \"ClusterRoleBinding\") {"
    ],
    [
     "Flag any wildcard verb as L2_EQUIV",
     "if (g == \"*\" && res == \"*\" && v == \"*\") l2[r] = 1",
     "if (v == \"*\") l2[r] = 1"
    ],
    [
     "Forget CSR approval and clusterroles label-patch escalation",
     "if ((g == \"certificates.k8s.io\" || g == \"*\") && res == \"signers\" && v == \"approve\") l3[r] = 1\n        if ((g == \"rbac.authorization.k8s.io\" || g == \"*\") && res == \"clusterroles\" && (v == \"update\" || v == \"patch\" || v == \"*\")) l3[r] = 1",
     ""
    ],
    [
     "Ignore core API group check for secrets/pods backdoors",
     "if (g == \"core\" || g == \"*\") {",
     "if (1) {"
    ],
    [
     "Drop L4_BACKDOOR when L3_ESCALATE also matches",
     "if (l4[r]) flags = (flags == \"\" ? \"L4_BACKDOOR\" : flags \",L4_BACKDOOR\")",
     "else if (l4[r]) flags = \"L4_BACKDOOR\""
    ],
    [
     "Forget to trim whitespace on fields",
     "sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)",
     ""
    ]
   ],
   "dung": [
    [
     "Use POSIX regex match for verb list",
     "(v == \"get\" || v == \"list\" || v == \"watch\" || v == \"*\")",
     "(v ~ /^(get|list|watch|\\*)$/)"
    ],
    [
     "Use cut instead of sed to strip prefix tags",
     "printf '%s\\n' \"$out\" | grep '^F|' | sed 's/^F|//' | LC_ALL=C sort\n  printf '%s\\n' \"$out\" | grep '^S|' | sed 's/^S|//'",
     "printf '%s\\n' \"$out\" | grep '^F|' | cut -d'|' -f2- | LC_ALL=C sort\n  printf '%s\\n' \"$out\" | grep '^S|' | cut -d'|' -f2-"
    ]
   ],
   "ket_qua": "=== CASE 1 ===\nCLUSTER Group:kubeadm:cluster-admins kubeadm:cluster-admins L1_DIRECT\nCLUSTER Group:platform plat-cr L3_ESCALATE\nCLUSTER Group:security sec-csr L3_ESCALATE\nCLUSTER User:bot-ops ops-combo L3_ESCALATE,L4_BACKDOOR\nCLUSTER User:tester tester-legacy L2_EQUIV\nNS:dev Group:team-dev dev-pods L4_BACKDOOR\nNS:staging ServiceAccount:staging/tiller tiller-old L1_DIRECT\nSUMMARY total=10 risky=7 clean=3\n=== CASE 2 ===\nCLUSTER User:ops-a late-bind L3_ESCALATE,L4_BACKDOOR\nSUMMARY total=2 risky=1 clean=1\n=== CASE 3 ===\nSUMMARY total=0 risky=0 clean=0"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Write a Bash function <code>schedule_pods</code> (compatible with Bash 3.2 and Bash 5, using only standard builtins and POSIX tools like <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>) that simulates <code>kube-scheduler</code>'s Filter and LeastAllocated Score pipeline with taints, tolerations, node selectors, and manual <code>nodeName</code>.</p><p><b>Input format (stdin):</b> Pipe-delimited (<code>|</code>) lines. Ignore blank lines, <code>#</code> comments (after optional spaces), and any other record types; trim spaces on every field. Every <code>NODE</code> line has 9 fields with unique node names, and every <code>POD</code> line has 7 fields.</p><ul><li><code>NODE|name|alloc_cpu|alloc_mem|used_cpu|used_mem|unsched|labels|taints</code> — positive integer millicores/MiB for <code>alloc_cpu</code>/<code>alloc_mem</code> (&gt; 0) and non-negative integers for <code>used_cpu</code>/<code>used_mem</code>; <code>unsched</code> is <code>true</code>/<code>false</code>; <code>labels</code> is comma-separated <code>k=v</code> or <code>-</code>; <code>taints</code> is comma-separated <code>k=v:Effect</code> or <code>k:Effect</code> (empty value) or <code>-</code>, where <code>Effect</code> is <code>NoSchedule</code>, <code>PreferNoSchedule</code>, or <code>NoExecute</code>.</li><li><code>POD|name|req_cpu|req_mem|selector|tolerations|node_name</code> — non-negative integer requests; <code>selector</code> is comma-separated <code>k=v</code> (all must match) or <code>-</code>; <code>tolerations</code> is comma-separated entries (only in these four forms) or <code>-</code>: <code>k=v:Eff</code> (Equal, concrete Effect), <code>k:Eff</code> (Exists on concrete key+Effect), <code>k:*</code> (Exists on key, any effect), <code>*:*</code> (matches all taints) — forms such as <code>k=v:*</code> or <code>*:Eff</code> do not appear; <code>node_name</code> is manual <code>spec.nodeName</code> or <code>-</code>.</li></ul><p><b>Scheduling rules (evaluate all <code>POD</code> lines in input order against all loaded <code>NODE</code> lines):</b></p><ol><li><b>Manual <code>node_name != \"-\"</code>:</b> Bypasses scheduler filters/scoring. If the node does not exist, print <code>PENDING &lt;pod&gt; NodeNotFound</code>. Else if the node has any untolerated <code>NoExecute</code> taint, print <code>EVICTED &lt;pod&gt; &lt;node&gt; TaintNoExecute</code> (do not add resources). Else add requests to that node, increment its <code>placed</code> count, and print <code>BOUND &lt;pod&gt; &lt;node&gt;</code>.</li><li><b>Normal scheduling (<code>node_name == \"-\"</code>):</b> If the cluster has 0 nodes, print <code>PENDING &lt;pod&gt; NoNodes</code>. Otherwise filter every node in exact order (stop at first failing filter, except Resources which checks both CPU and memory): (a) <code>Unschedulable</code> (<code>unsched == \"true\"</code>); (b) <code>Taint</code> (any untolerated <code>NoSchedule</code> or <code>NoExecute</code> taint; <code>PreferNoSchedule</code> does NOT reject); (c) <code>Selector</code> (any required <code>k=v</code> missing); (d) <code>InsufficientCPU</code> (<code>used_cpu + req_cpu &gt; alloc_cpu</code>) and/or <code>InsufficientMem</code> (<code>used_mem + req_mem &gt; alloc_mem</code>) — if a node fails both, count both.</li><li><b>Scoring feasible nodes:</b> Compute integer <code>free_cpu = int(((alloc_cpu - (used_cpu + req_cpu)) * 100) / alloc_cpu)</code>, <code>free_mem = int(((alloc_mem - (used_mem + req_mem)) * 100) / alloc_mem)</code>, and <code>score = int((free_cpu + free_mem) / 2) - 50 * untol_prefer</code>, where <code>untol_prefer</code> is the count of untolerated <code>PreferNoSchedule</code> taints on that node. Pick the highest <code>score</code> (tie-break by lexicographically smallest node name). Update the node's <code>used_cpu</code>, <code>used_mem</code>, and <code>placed</code>, then print <code>SCHEDULED &lt;pod&gt; &lt;node&gt; score=&lt;score&gt;</code>.</li><li><b>If 0 feasible nodes:</b> Print <code>PENDING &lt;pod&gt; &lt;reasons&gt;</code> where <code>&lt;reasons&gt;</code> joins non-zero <code>Reason=Count</code> entries with <code>,</code> in fixed order: <code>Unschedulable</code>, <code>Taint</code>, <code>Selector</code>, <code>InsufficientCPU</code>, <code>InsufficientMem</code>.</li><li><b>Summary:</b> After all pods, print one line per node sorted by node name (<code>LC_ALL=C sort</code>):<br><code>NODE &lt;name&gt; cpu=&lt;used&gt;/&lt;alloc&gt; mem=&lt;used&gt;/&lt;alloc&gt; placed=&lt;count&gt;</code></li></ol>",
   "vi": "<p>Viết hàm Bash <code>schedule_pods</code> (chạy được trên cả Bash 3.2 lẫn Bash 5, chỉ dùng lệnh chuẩn và công cụ POSIX như <code>awk</code>, <code>sed</code>, <code>grep</code>, <code>sort</code>, <code>cut</code>, <code>tr</code>) mô phỏng quy trình lọc và chấm điểm LeastAllocated của <code>kube-scheduler</code> với taint, toleration, nodeSelector và <code>nodeName</code> đặt tay.</p><p><b>Định dạng đầu vào (stdin):</b> Các dòng ngăn cách bằng <code>|</code>. Bỏ qua dòng trống, dòng chú thích <code>#</code> (sau khoảng trắng đầu dòng nếu có) và mọi loại bản ghi khác; cắt khoảng trắng ở mọi trường. Mọi dòng <code>NODE</code> có đủ 9 trường với tên node duy nhất, và mọi dòng <code>POD</code> có đủ 7 trường.</p><ul><li><code>NODE|name|alloc_cpu|alloc_mem|used_cpu|used_mem|unsched|labels|taints</code> — <code>alloc_cpu</code>/<code>alloc_mem</code> là số nguyên dương (&gt; 0) millicore/MiB, <code>used_cpu</code>/<code>used_mem</code> là số nguyên không âm; <code>unsched</code> là <code>true</code>/<code>false</code>; <code>labels</code> là danh sách <code>k=v</code> cách nhau bằng dấu phẩy hoặc <code>-</code>; <code>taints</code> gồm <code>k=v:Effect</code> hoặc <code>k:Effect</code> (giá trị rỗng) cách nhau bằng dấu phẩy hoặc <code>-</code>, với <code>Effect</code> là <code>NoSchedule</code>, <code>PreferNoSchedule</code> hoặc <code>NoExecute</code>.</li><li><code>POD|name|req_cpu|req_mem|selector|tolerations|node_name</code> — request là số nguyên không âm; <code>selector</code> là danh sách <code>k=v</code> (phải khớp hết) hoặc <code>-</code>; <code>tolerations</code> là danh sách mục (chỉ thuộc đúng bốn dạng sau) hoặc <code>-</code>: <code>k=v:Eff</code> (Equal, Effect cụ thể), <code>k:Eff</code> (Exists theo key và Effect cụ thể), <code>k:*</code> (Exists theo key, mọi effect), <code>*:*</code> (khớp mọi taint) — không có các dạng như <code>k=v:*</code> hay <code>*:Eff</code>; <code>node_name</code> là <code>spec.nodeName</code> đặt tay hoặc <code>-</code>.</li></ul><p><b>Quy tắc lập lịch (xử lý các dòng <code>POD</code> theo thứ tự đầu vào trên tập <code>NODE</code> đã nạp):</b></p><ol><li><b>Đặt tay <code>node_name != \"-\"</code>:</b> Bỏ qua lọc/chấm của scheduler. Nếu node không tồn tại, in <code>PENDING &lt;pod&gt; NodeNotFound</code>. Nếu node có taint <code>NoExecute</code> chưa được dung thứ, in <code>EVICTED &lt;pod&gt; &lt;node&gt; TaintNoExecute</code> (không cộng tài nguyên). Ngược lại cộng request vào node, tăng <code>placed</code> và in <code>BOUND &lt;pod&gt; &lt;node&gt;</code>.</li><li><b>Lập lịch thường (<code>node_name == \"-\"</code>):</b> Nếu cụm có 0 node, in <code>PENDING &lt;pod&gt; NoNodes</code>. Ngược lại lọc từng node theo đúng thứ tự (dừng ở bộ lọc hỏng đầu tiên, trừ Tài nguyên kiểm cả CPU lẫn bộ nhớ): (a) <code>Unschedulable</code> (<code>unsched == \"true\"</code>); (b) <code>Taint</code> (có taint <code>NoSchedule</code> hoặc <code>NoExecute</code> chưa dung thứ; <code>PreferNoSchedule</code> KHÔNG loại ở bước lọc); (c) <code>Selector</code> (thiếu cặp <code>k=v</code> bất kỳ); (d) <code>InsufficientCPU</code> (<code>used_cpu + req_cpu &gt; alloc_cpu</code>) và/hoặc <code>InsufficientMem</code> (<code>used_mem + req_mem &gt; alloc_mem</code>) — thiếu cả hai thì đếm cả hai.</li><li><b>Chấm điểm node khả thi:</b> Tính số nguyên <code>free_cpu = int(((alloc_cpu - (used_cpu + req_cpu)) * 100) / alloc_cpu)</code>, <code>free_mem = int(((alloc_mem - (used_mem + req_mem)) * 100) / alloc_mem)</code>, và <code>score = int((free_cpu + free_mem) / 2) - 50 * untol_prefer</code>, với <code>untol_prefer</code> là số taint <code>PreferNoSchedule</code> chưa dung thứ trên node đó. Chọn <code>score</code> cao nhất (hoà thì lấy tên node nhỏ nhất theo thứ tự từ điển). Cập nhật <code>used_cpu</code>, <code>used_mem</code>, <code>placed</code> rồi in <code>SCHEDULED &lt;pod&gt; &lt;node&gt; score=&lt;score&gt;</code>.</li><li><b>Nếu 0 node khả thi:</b> In <code>PENDING &lt;pod&gt; &lt;reasons&gt;</code> trong đó <code>&lt;reasons&gt;</code> ghép các mục <code>Reason=Count</code> khác 0 bằng dấu <code>,</code> theo đúng thứ tự: <code>Unschedulable</code>, <code>Taint</code>, <code>Selector</code>, <code>InsufficientCPU</code>, <code>InsufficientMem</code>.</li><li><b>Tổng kết:</b> Sau mọi pod, in mỗi node một dòng đã sắp xếp theo tên node (<code>LC_ALL=C sort</code>):<br><code>NODE &lt;name&gt; cpu=&lt;used&gt;/&lt;alloc&gt; mem=&lt;used&gt;/&lt;alloc&gt; placed=&lt;count&gt;</code></li></ol>",
   "cho": "CASE_1=$(cat << 'EOF'\n# Main cluster: cp1, g1 (gpu), s1 (spot PreferNoSchedule), w1, w2, w3 (cordoned)\nNODE|cp1|2000|4096|0|0|false|node-role.kubernetes.io/control-plane=true|node-role.kubernetes.io/control-plane:NoSchedule\nNODE|g1|4000|8192|1000|2048|false|hardware=gpu,disk=ssd|dedicated=gpu:NoSchedule\nNODE|s1|2000|4096|0|0|false|cost=spot,disk=hdd|cost=spot:PreferNoSchedule\nNODE|w1|2000|4096|1500|1024|false|disk=ssd,zone=a|-\nNODE|w2|4000|8192|3000|2048|false|disk=hdd,zone=b|-\nNODE|w3|2000|4096|0|0|true|disk=ssd,zone=c|-\n\nPOD|web-1|500|256|-|-|-\nPOD|trainer-1|1000|1024|hardware=gpu|dedicated=gpu:NoSchedule|-\nPOD|spot-job|500|512|-|cost:PreferNoSchedule|-\nPOD|fallback-web|1000|512|-|-|-\nPOD|ssd-wait|1000|512|disk=ssd|-|-\nPOD|huge-pod|5000|9000|-|-|-\nPOD|pin-cordon|200|128|-|-|w3\nPOD|pin-missing|100|64|-|-|w9\nEOF\n)\n\nCASE_2=$(cat << 'EOF'\n  # Dirty spacing, tie-break (n1 vs n2), NoExecute on manual nodeName, wildcard toleration\n  NODE | n2 | 2000 | 4096 | 0 | 0 | false | role=app | -\n  NODE | n1 | 2000 | 4096 | 0 | 0 | false | role=app | -\n  NODE | n3 | 2000 | 4096 | 0 | 0 | false | role=app | maint=yes:NoExecute\n\n  POD | tie-pod | 500 | 1024 | role=app | - | -\n  POD | pin-noexec | 200 | 256 | - | - | n3\n  POD | pin-tol | 200 | 256 | - | *:* | n3\nEOF\n)\n\nCASE_3=$(cat << 'EOF'\n# Cluster with zero nodes\nPOD|orphan|100|64|-|-|-\nEOF\n)",
   "viet": "schedule_pods() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1 ===\"\nprintf '%s\\n' \"$CASE_1\" | schedule_pods\necho \"=== CASE 2 ===\"\nprintf '%s\\n' \"$CASE_2\" | schedule_pods\necho \"=== CASE 3 ===\"\nprintf '%s\\n' \"$CASE_3\" | schedule_pods",
   "giai": "schedule_pods() {\n  # Simulate kube-scheduler filtering, taint tolerations, and LeastAllocated scoring\n  local out\n  out=$(awk -F'|' '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function taint_tolerated(taint, tol_str,    nt, i, tol, tk, tv, te, cpos, eqpos, ok, ov, oe, tc, teq) {\n      if (tol_str == \"-\" || tol_str == \"\") return 0\n      cpos = index(taint, \":\")\n      te = substr(taint, cpos + 1)\n      tk = substr(taint, 1, cpos - 1)\n      eqpos = index(tk, \"=\")\n      if (eqpos > 0) {\n        tv = substr(tk, eqpos + 1)\n        tk = substr(tk, 1, eqpos - 1)\n      } else {\n        tv = \"\"\n      }\n      nt = split(tol_str, tols, \",\")\n      for (i = 1; i <= nt; i++) {\n        tol = trim(tols[i])\n        if (tol == \"*:*\") return 1\n        tc = index(tol, \":\")\n        oe = substr(tol, tc + 1)\n        ok = substr(tol, 1, tc - 1)\n        teq = index(ok, \"=\")\n        if (teq > 0) {\n          ov = substr(ok, teq + 1)\n          ok = substr(ok, 1, teq - 1)\n          if (ok == tk && ov == tv && (oe == \"*\" || oe == te)) return 1\n        } else {\n          if (ok == tk && (oe == \"*\" || oe == te)) return 1\n        }\n      }\n      return 0\n    }\n    function check_taints(taint_str, tol_str, eff_mode,    nt, i, t, cpos, te, cnt) {\n      cnt = 0\n      if (taint_str == \"-\" || taint_str == \"\") return 0\n      nt = split(taint_str, ts, \",\")\n      for (i = 1; i <= nt; i++) {\n        t = trim(ts[i])\n        cpos = index(t, \":\")\n        te = substr(t, cpos + 1)\n        if (eff_mode == \"HARD\" && (te == \"NoSchedule\" || te == \"NoExecute\")) {\n          if (!taint_tolerated(t, tol_str)) cnt++\n        } else if (eff_mode == \"NOEXEC\" && te == \"NoExecute\") {\n          if (!taint_tolerated(t, tol_str)) cnt++\n        } else if (eff_mode == \"PREFER\" && te == \"PreferNoSchedule\") {\n          if (!taint_tolerated(t, tol_str)) cnt++\n        }\n      }\n      return cnt\n    }\n    function match_selector(lbl_str, sel_str,    ns, nl, i, j, s, found) {\n      if (sel_str == \"-\" || sel_str == \"\") return 1\n      if (lbl_str == \"-\" || lbl_str == \"\") return 0\n      nl = split(lbl_str, la, \",\")\n      for (j = 1; j <= nl; j++) la[j] = trim(la[j])\n      ns = split(sel_str, sa, \",\")\n      for (i = 1; i <= ns; i++) {\n        s = trim(sa[i])\n        found = 0\n        for (j = 1; j <= nl; j++) {\n          if (la[j] == s) { found = 1; break }\n        }\n        if (!found) return 0\n      }\n      return 1\n    }\n    {\n      line = $0\n      sub(/^[ \\t\\r]+/, \"\", line)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      kind = trim($1)\n      if (kind == \"NODE\") {\n        nn++\n        nm = trim($2)\n        nname[nn] = nm; nidx[nm] = nn\n        acpu[nn] = trim($3) + 0; amem[nn] = trim($4) + 0\n        ucpu[nn] = trim($5) + 0; umem[nn] = trim($6) + 0\n        unsched[nn] = trim($7); nlbl[nn] = trim($8); ntaint[nn] = trim($9)\n        placed[nn] = 0\n      } else if (kind == \"POD\") {\n        np++\n        pname[np] = trim($2)\n        rcpu[np] = trim($3) + 0; rmem[np] = trim($4) + 0\n        psel[np] = trim($5); ptol[np] = trim($6); pnode[np] = trim($7)\n      }\n    }\n    END {\n      for (p = 1; p <= np; p++) {\n        if (pnode[p] != \"-\") {\n          idx = nidx[pnode[p]] + 0\n          if (idx == 0) {\n            printf \"P|PENDING %s NodeNotFound\\n\", pname[p]\n          } else if (check_taints(ntaint[idx], ptol[p], \"NOEXEC\") > 0) {\n            printf \"P|EVICTED %s %s TaintNoExecute\\n\", pname[p], pnode[p]\n          } else {\n            ucpu[idx] += rcpu[p]; umem[idx] += rmem[p]; placed[idx]++\n            printf \"P|BOUND %s %s\\n\", pname[p], pnode[p]\n          }\n          continue\n        }\n        if (nn + 0 == 0) {\n          printf \"P|PENDING %s NoNodes\\n\", pname[p]\n          continue\n        }\n        c_unsched = 0; c_taint = 0; c_sel = 0; c_cpu = 0; c_mem = 0\n        best_idx = 0; best_score = -999999\n        for (i = 1; i <= nn; i++) {\n          if (unsched[i] == \"true\") { c_unsched++; continue }\n          if (check_taints(ntaint[i], ptol[p], \"HARD\") > 0) { c_taint++; continue }\n          if (!match_selector(nlbl[i], psel[p])) { c_sel++; continue }\n          bad_res = 0\n          if (ucpu[i] + rcpu[p] > acpu[i]) { c_cpu++; bad_res = 1 }\n          if (umem[i] + rmem[p] > amem[i]) { c_mem++; bad_res = 1 }\n          if (bad_res) continue\n          fcpu = int(((acpu[i] - (ucpu[i] + rcpu[p])) * 100) / acpu[i])\n          fmem = int(((amem[i] - (umem[i] + rmem[p])) * 100) / amem[i])\n          sc = int((fcpu + fmem) / 2) - 50 * check_taints(ntaint[i], ptol[p], \"PREFER\")\n          if (best_idx == 0 || sc > best_score || (sc == best_score && nname[i] < nname[best_idx])) {\n            best_idx = i; best_score = sc\n          }\n        }\n        if (best_idx > 0) {\n          ucpu[best_idx] += rcpu[p]; umem[best_idx] += rmem[p]; placed[best_idx]++\n          printf \"P|SCHEDULED %s %s score=%d\\n\", pname[p], nname[best_idx], best_score\n        } else {\n          msg = \"\"\n          if (c_unsched > 0) msg = (msg == \"\" ? \"\" : msg \",\") \"Unschedulable=\" c_unsched\n          if (c_taint > 0) msg = (msg == \"\" ? \"\" : msg \",\") \"Taint=\" c_taint\n          if (c_sel > 0) msg = (msg == \"\" ? \"\" : msg \",\") \"Selector=\" c_sel\n          if (c_cpu > 0) msg = (msg == \"\" ? \"\" : msg \",\") \"InsufficientCPU=\" c_cpu\n          if (c_mem > 0) msg = (msg == \"\" ? \"\" : msg \",\") \"InsufficientMem=\" c_mem\n          printf \"P|PENDING %s %s\\n\", pname[p], msg\n        }\n      }\n      for (i = 1; i <= nn; i++) {\n        printf \"N|NODE %s cpu=%d/%d mem=%d/%d placed=%d\\n\", nname[i], ucpu[i], acpu[i], umem[i], amem[i], placed[i]\n      }\n    }\n  ')\n  printf '%s\\n' \"$out\" | grep '^P|' | sed 's/^P|//'\n  printf '%s\\n' \"$out\" | grep '^N|' | sed 's/^N|//' | LC_ALL=C sort\n}",
   "rubric": [
    [
     "manual_bind",
     "Handles manual nodeName (NodeNotFound, NoExecute eviction, and bypassing cordon/NoSchedule)",
     "Xử lý đúng nodeName đặt tay (NodeNotFound, đuổi vì NoExecute và bỏ qua cordon/NoSchedule)",
     1
    ],
    [
     "filter_order",
     "Applies Unschedulable, Taint, Selector, and CPU/Mem filters in order and reports both InsufficientCPU and InsufficientMem",
     "Lọc đúng thứ tự Unschedulable, Taint, Selector, tài nguyên và đếm cả InsufficientCPU lẫn InsufficientMem",
     1
    ],
    [
     "taint_score",
     "Matches Equal/Exists/wildcard tolerations, applies PreferNoSchedule penalty without hard-filtering, and breaks score ties by node name",
     "Khớp đúng toleration Equal/Exists/wildcard, trừ điểm PreferNoSchedule mà không lọc cứng, và hoà điểm chọn tên nhỏ hơn",
     1
    ],
    [
     "accounting",
     "Updates used CPU/memory after each placement and prints sorted NODE summaries and empty-cluster edge cases",
     "Cập nhật CPU/bộ nhớ đã dùng sau mỗi lần xếp, in bảng NODE đã sắp xếp và xử lý ca cụm rỗng",
     1
    ]
   ],
   "sai": [
    [
     "Treat PreferNoSchedule as a hard filter",
     "if (eff_mode == \"HARD\" && (te == \"NoSchedule\" || te == \"NoExecute\")) {",
     "if (eff_mode == \"HARD\" && (te == \"NoSchedule\" || te == \"NoExecute\" || te == \"PreferNoSchedule\")) {"
    ],
    [
     "Forget PreferNoSchedule score penalty",
     "sc = int((fcpu + fmem) / 2) - 50 * check_taints(ntaint[i], ptol[p], \"PREFER\")",
     "sc = int((fcpu + fmem) / 2)"
    ],
    [
     "Skip NoExecute check on manual nodeName",
     "} else if (check_taints(ntaint[idx], ptol[p], \"NOEXEC\") > 0) {",
     "} else if (0) {"
    ],
    [
     "Count only InsufficientCPU and skip InsufficientMem on same node",
     "if (umem[i] + rmem[p] > amem[i]) { c_mem++; bad_res = 1 }",
     "else if (umem[i] + rmem[p] > amem[i]) { c_mem++; bad_res = 1 }"
    ],
    [
     "Forget lexicographical tie-break on equal score",
     "if (best_idx == 0 || sc > best_score || (sc == best_score && nname[i] < nname[best_idx])) {",
     "if (best_idx == 0 || sc > best_score) {"
    ],
    [
     "Check Selector before Taint (wrong filter order)",
     "if (check_taints(ntaint[i], ptol[p], \"HARD\") > 0) { c_taint++; continue }\n          if (!match_selector(nlbl[i], psel[p])) { c_sel++; continue }",
     "if (!match_selector(nlbl[i], psel[p])) { c_sel++; continue }\n          if (check_taints(ntaint[i], ptol[p], \"HARD\") > 0) { c_taint++; continue }"
    ]
   ],
   "dung": [
    [
     "Use awk associative map inside match_selector",
     "nl = split(lbl_str, la, \",\")\n      for (j = 1; j <= nl; j++) la[j] = trim(la[j])\n      ns = split(sel_str, sa, \",\")\n      for (i = 1; i <= ns; i++) {\n        s = trim(sa[i])\n        found = 0\n        for (j = 1; j <= nl; j++) {\n          if (la[j] == s) { found = 1; break }\n        }\n        if (!found) return 0\n      }",
     "delete lmap\n      nl = split(lbl_str, la, \",\")\n      for (j = 1; j <= nl; j++) lmap[trim(la[j])] = 1\n      ns = split(sel_str, sa, \",\")\n      for (i = 1; i <= ns; i++) {\n        if (!(trim(sa[i]) in lmap)) return 0\n      }"
    ],
    [
     "Use cut instead of sed to strip output prefixes",
     "printf '%s\\n' \"$out\" | grep '^P|' | sed 's/^P|//'\n  printf '%s\\n' \"$out\" | grep '^N|' | sed 's/^N|//' | LC_ALL=C sort",
     "printf '%s\\n' \"$out\" | grep '^P|' | cut -d'|' -f2-\n  printf '%s\\n' \"$out\" | grep '^N|' | cut -d'|' -f2- | LC_ALL=C sort"
    ]
   ],
   "ket_qua": "=== CASE 1 ===\nSCHEDULED web-1 w2 score=41\nSCHEDULED trainer-1 g1 score=56\nSCHEDULED spot-job s1 score=81\nSCHEDULED fallback-web s1 score=0\nPENDING ssd-wait Unschedulable=1,Taint=2,Selector=2,InsufficientCPU=1\nPENDING huge-pod Unschedulable=1,Taint=2,InsufficientCPU=3,InsufficientMem=3\nBOUND pin-cordon w3\nPENDING pin-missing NodeNotFound\nNODE cp1 cpu=0/2000 mem=0/4096 placed=0\nNODE g1 cpu=2000/4000 mem=3072/8192 placed=1\nNODE s1 cpu=1500/2000 mem=1024/4096 placed=2\nNODE w1 cpu=1500/2000 mem=1024/4096 placed=0\nNODE w2 cpu=3500/4000 mem=2304/8192 placed=1\nNODE w3 cpu=200/2000 mem=128/4096 placed=1\n=== CASE 2 ===\nSCHEDULED tie-pod n1 score=75\nEVICTED pin-noexec n3 TaintNoExecute\nBOUND pin-tol n3\nNODE n1 cpu=500/2000 mem=1024/4096 placed=1\nNODE n2 cpu=0/2000 mem=0/4096 placed=0\nNODE n3 cpu=200/2000 mem=256/4096 placed=1\n=== CASE 3 ===\nPENDING orphan NoNodes"
  }
 ]
});
