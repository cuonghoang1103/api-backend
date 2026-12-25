/**
 * Azure DevOps: đề PT2. Soạn 25/12/2026 từ bài học của khoá (chương 5 tới 8), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/AZURE-DEVOPS-PT2.mjs --apply
 */
import { khoaExam } from './_lib/khoa-exam-kit.mjs';

export default khoaExam({
 "slug": "azure-devops",
 "ten": [
  "Azure DevOps",
  "Azure DevOps"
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
 "tenEn": "ACR, AKS, Azure Storage, Managed Databases, Key Vault, Monitoring, Backup & Azure DevOps",
 "tenVi": "ACR, AKS, lưu trữ, CSDL managed, Key Vault, giám sát, sao lưu và Azure DevOps",
 "moTaEn": "This exam tests practical operations across container registries and AKS, Azure Storage, PostgreSQL Flexible Server, and Key Vault. It also covers Azure Monitor, Application Insights, alerting, backup/DR, and end-to-end traceability in Azure Boards and Repos.",
 "moTaVi": "Đề thi kiểm tra kỹ năng vận hành thực tế với ACR, AKS, Azure Storage, PostgreSQL Flexible Server và Key Vault. Đề cũng đánh giá cách dùng Azure Monitor, Application Insights, cảnh báo, sao lưu/DR và luồng truy vết trong Azure Boards và Repos.",
 "cau": [
  {
   "ch": 5,
   "nguon": "azd-5-1-acr",
   "en": "An ACR repository (default settings, soft delete policy disabled) has <code>labflow/api:v1.0.1</code> (100 days old, locked with <code>--write-enabled false</code>), <code>v1.1.0</code> (90d), <code>v1.2.0</code> (60d), <code>v1.3.0</code> (45d), and an untagged manifest <code>@sha256:aa11</code> (75d) referenced by a digest-based deployment. You run:<pre><code>az acr run --registry acrlabflow --cmd \"acr purge --filter 'labflow/api:.*' --ago 30d --keep 2 --untagged\" /dev/null</code></pre>What happens?",
   "vi": "Một kho trên ACR (cấu hình mặc định, chưa bật soft delete policy) có <code>labflow/api:v1.0.1</code> (100 ngày, đã khoá <code>--write-enabled false</code>), <code>v1.1.0</code> (90 ngày), <code>v1.2.0</code> (60 ngày), <code>v1.3.0</code> (45 ngày) và một manifest không tag <code>@sha256:aa11</code> (75 ngày) đang được deploy theo digest. Bạn chạy:<pre><code>az acr run --registry acrlabflow --cmd \"acr purge --filter 'labflow/api:.*' --ago 30d --keep 2 --untagged\" /dev/null</code></pre>Chuyện gì xảy ra?",
   "pa": [
    [
     "<code>v1.1.0</code> and <code>@sha256:aa11</code> are permanently deleted, while <code>v1.0.1</code>, <code>v1.2.0</code>, and <code>v1.3.0</code> remain.",
     "<code>v1.1.0</code> và <code>@sha256:aa11</code> bị xoá vĩnh viễn, còn <code>v1.0.1</code>, <code>v1.2.0</code> và <code>v1.3.0</code> được giữ lại."
    ],
    [
     "<code>v1.0.1</code> and <code>v1.1.0</code> are deleted as the oldest tags, while <code>--keep 2</code> protects <code>@sha256:aa11</code>.",
     "<code>v1.0.1</code> và <code>v1.1.0</code> bị xoá vì cũ nhất, còn <code>--keep 2</code> bảo vệ <code>@sha256:aa11</code> khỏi lệnh purge."
    ],
    [
     "Only <code>v1.1.0</code> is deleted; <code>--untagged</code> skips existing untagged manifests not orphaned in this run.",
     "Chỉ <code>v1.1.0</code> bị xoá; <code>--untagged</code> bỏ qua các manifest đã mất tag từ trước lần chạy này."
    ],
    [
     "Both <code>v1.1.0</code> and <code>@sha256:aa11</code> move to ACR soft delete for 30 days, so digest pulls keep working.",
     "Cả <code>v1.1.0</code> và <code>@sha256:aa11</code> tự vào soft delete 30 ngày nên bản deploy theo digest vẫn kéo được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>--keep 2</code> applies to tags and retains the two newest eligible tags (<code>v1.2.0</code> and <code>v1.3.0</code>), while <code>--write-enabled false</code> skips the locked tag <code>v1.0.1</code>. With soft delete disabled (ACR's default), <code>--untagged</code> permanently deletes existing untagged manifests older than <code>--ago</code> such as <code>@sha256:aa11</code> (75d &gt; 30d), breaking digest-based pulls; the third option is wrong because <code>--untagged</code> targets pre-existing untagged manifests too, and the fourth is wrong because soft delete is opt-in (off by default) and soft-deleted artifacts cannot be pulled until recovered.",
   "gtVi": "<code>--keep 2</code> áp cho tag và giữ lại hai tag mới nhất trong nhóm đủ tuổi xoá (<code>v1.2.0</code>, <code>v1.3.0</code>), còn <code>v1.0.1</code> được bỏ qua vì đã khoá <code>--write-enabled false</code>. Khi soft delete đang tắt (mặc định của ACR), cờ <code>--untagged</code> xoá vĩnh viễn mọi manifest không tag đạt tuổi <code>--ago</code> như <code>@sha256:aa11</code> (75 ngày &gt; 30 ngày), làm gãy bản deploy theo digest; phương án ba sai vì <code>--untagged</code> xoá cả manifest đã mất tag từ trước, còn phương án bốn sai vì soft delete phải bật riêng và ảnh trong soft delete cũng không kéo được trước khi khôi phục."
  },
  {
   "ch": 5,
   "nguon": "azd-5-1-acr",
   "en": "Pods on AKS fail to pull an existing image from a Premium ACR even though the kubelet managed identity holds <code>AcrPull</code> on that registry. The error says <code>403</code> and <code>client with IP 20.x.x.x is not allowed access</code>. Running <code>az acr show</code> displays <code>networkRuleSet.defaultAction: Deny</code>. What should you do next?",
   "vi": "Pod trên AKS không kéo được một ảnh có thật từ ACR bậc Premium dù kubelet managed identity đã có <code>AcrPull</code> ở registry đó. Log báo <code>403</code> kèm <code>client with IP 20.x.x.x is not allowed access</code>, và <code>az acr show</code> cho thấy <code>networkRuleSet.defaultAction: Deny</code>. Bước kế tiếp đúng là gì?",
   "pa": [
    [
     "Check <code>az acr network-rule list</code> and fix network access (IP rule or private endpoint) with security approval.",
     "Kiểm <code>az acr network-rule list</code> rồi sửa mạng (luật IP hoặc private endpoint) sau khi xác nhận với phía bảo mật."
    ],
    [
     "Run <code>az aks update --attach-acr</code> again because HTTP 403 indicates the kubelet managed identity lost its <code>AcrPull</code> role assignment.",
     "Chạy lại <code>az aks update --attach-acr</code> vì mã 403 cho thấy kubelet managed identity đã bị mất gán vai trò <code>AcrPull</code> trên registry."
    ],
    [
     "Enable the registry admin user and create an <code>imagePullSecret</code> so cluster pulls bypass the IP network rule set.",
     "Bật admin user của registry và tạo <code>imagePullSecret</code> để cụm kéo ảnh đi vòng qua bộ quy tắc tường lửa theo IP."
    ],
    [
     "Assign <code>AcrPush</code> to the kubelet identity because registries with <code>defaultAction: Deny</code> require write-level RBAC roles for pulling.",
     "Gán <code>AcrPush</code> cho kubelet identity vì registry đặt <code>defaultAction: Deny</code> đòi vai trò dữ liệu có quyền ghi mới cho kéo ảnh."
    ]
   ],
   "so_dung": 1,
   "gtEn": "The error mentions a disallowed client IP rather than unauthorized credentials, meaning authentication passed and the registry firewall blocked the network path. Re-attaching ACR or adding roles will not bypass a <code>Deny</code> network rule set; you must adjust the firewall rule or route traffic over a private endpoint with private DNS after checking whether policy intentionally closed public access.",
   "gtVi": "Thông báo nêu rõ IP bị chặn chứ không phải lỗi xác thực, tức là quyền <code>AcrPull</code> đã qua còn tường lửa mạng của registry đang chặn. Gán lại vai trò bằng <code>--attach-acr</code> hay bật admin user đều không vượt qua được luật <code>defaultAction: Deny</code>; cần kiểm quy tắc mạng hoặc đi qua private endpoint + private DNS sau khi hỏi xem policy có cố ý khoá công khai không."
  },
  {
   "ch": 5,
   "nguon": "azd-5-2-aks",
   "en": "An AKS user node pool has 3 nodes running <code>labflow-api</code> with <code>replicas: 3</code> and a <code>PodDisruptionBudget</code> setting <code>minAvailable: 3</code>. You start a rolling node pool upgrade with default <code>--drain-timeout 30m</code>. What happens, and how do you fix it?",
   "vi": "Một user node pool của AKS có 3 node đang chạy <code>labflow-api</code> với <code>replicas: 3</code> và một <code>PodDisruptionBudget</code> đặt <code>minAvailable: 3</code>. Bạn chạy nâng cấp cuốn chiếu pool với <code>--drain-timeout 30m</code> mặc định. Chuyện gì xảy ra, và sửa thế nào?",
   "pa": [
    [
     "Drain cannot evict any pod so the upgrade stalls and times out; lower <code>minAvailable</code> below <code>replicas</code> (e.g., 2).",
     "Drain không đuổi được Pod nào nên nâng cấp kẹt tới hết giờ; hạ <code>minAvailable</code> xuống dưới <code>replicas</code> (vd 2)."
    ],
    [
     "AKS suspends user <code>PodDisruptionBudget</code> rules during platform upgrades so each node drains cleanly.",
     "AKS tạm bỏ qua luật <code>PodDisruptionBudget</code> khi nâng cấp hệ thống để dọn sạch từng node."
    ],
    [
     "Raising <code>--max-surge</code> to <code>100%</code> lets new nodes join first and bypass the PDB on old nodes.",
     "Tăng <code>--max-surge</code> lên <code>100%</code> để node mới lên trước và bỏ qua PDB trên node cũ."
    ],
    [
     "AKS automatically scales the Deployment up to 4 replicas during drain so 3 pods stay available while each node is replaced.",
     "AKS tự tăng Deployment lên 4 bản sao trong lúc drain để luôn còn 3 Pod sống trong khi thay từng node cũ."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 3 replicas and <code>minAvailable: 3</code>, zero pods can be evicted voluntarily, so node drain blocks until <code>--drain-timeout</code> expires and halts the upgrade. Increasing <code>--max-surge</code> adds extra nodes but does not add Deployment replicas, so evicting any pod still violates the PDB; keeping <code>minAvailable</code> at least 1 below <code>replicas</code> lets rolling drain proceed.",
   "gtVi": "Với 3 bản sao mà <code>minAvailable: 3</code>, số Pod được phép dọn là 0 nên thao tác drain kẹt tới khi quá <code>--drain-timeout</code> và dừng nâng cấp. Tăng <code>--max-surge</code> chỉ thêm node mới chứ không tự tăng số bản sao của Deployment, nên đuổi bất kỳ Pod nào vẫn vi phạm PDB; cần đặt <code>minAvailable</code> nhỏ hơn <code>replicas</code> ít nhất 1."
  },
  {
   "ch": 5,
   "nguon": "azd-5-2-aks",
   "en": "You are provisioning a new AKS cluster inside a <code>/24</code> VNet subnet (~250 usable IPs) that will scale to 10 nodes running up to 30 pods per node. Which network plugin configuration avoids exhausting the subnet and stays supported long term?",
   "vi": "Bạn chuẩn bị tạo một cụm AKS mới trong subnet <code>/24</code> (khoảng 250 IP dùng được), dự kiến mở rộng tới 10 node với tối đa 30 Pod mỗi node. Lựa chọn network plugin nào tránh cạn IP subnet và còn được hỗ trợ lâu dài?",
   "pa": [
    [
     "Use Azure CNI Overlay with a separate <code>--pod-cidr</code> so the subnet only allocates IPs to the 10 nodes.",
     "Chọn Azure CNI Overlay kèm <code>--pod-cidr</code> riêng để subnet chỉ phải cấp IP cho 10 node."
    ],
    [
     "Use legacy Azure CNI (node subnet) because pods NAT through each node and use only 10 IPs.",
     "Chọn Azure CNI (node subnet) vì Pod dùng chung IP của node qua NAT và chỉ tốn 10 địa chỉ."
    ],
    [
     "Use <code>kubenet</code> as Microsoft's long-term default for new AKS clusters saving VNet IPs.",
     "Chọn <code>kubenet</code> vì đây là mặc định dài hạn Microsoft khuyên dùng để tiết kiệm IP."
    ],
    [
     "Start with Azure CNI (node subnet) and later add secondary NICs directly to the VM Scale Set in the <code>MC_</code> resource group.",
     "Dùng Azure CNI (node subnet) trước rồi sau đó gắn thêm card mạng trực tiếp vào VM Scale Set trong nhóm <code>MC_</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Ten nodes running 30 pods each need ~300 pod IPs, which overflows a <code>/24</code> subnet under legacy Azure CNI (node subnet); Azure CNI Overlay assigns pod IPs from a separate private <code>--pod-cidr</code> so the subnet only needs node IPs. Choosing <code>kubenet</code> is a trap because AKS is retiring kubenet on March 31, 2028, and manually editing the <code>MC_</code> node resource group is unsupported.",
   "gtVi": "10 node chạy 30 Pod mỗi node cần khoảng 300 IP, sẽ làm cạn subnet <code>/24</code> nếu dùng Azure CNI (node subnet); Azure CNI Overlay cấp IP cho Pod từ <code>--pod-cidr</code> riêng nên subnet chỉ cần chỗ cho 10 node. Phương án <code>kubenet</code> là bẫy vì AKS ngừng hỗ trợ kubenet từ 31/03/2028, còn chỉnh tay tài nguyên trong nhóm <code>MC_</code> là không được hỗ trợ."
  },
  {
   "ch": 5,
   "nguon": "azd-5-3-aks-deploy",
   "en": "You deploy <code>labflow-api</code> using the Secrets Store CSI driver with <code>secretObjects</code> configured to sync <code>database-url</code> into a Kubernetes Secret named <code>labflow-secrets</code>. Both pods stay in <code>ContainerCreating</code>, <code>kubectl logs</code> is empty, and <code>kubectl get secret labflow-secrets</code> returns <code>NotFound</code>. What is the right first step and reason?",
   "vi": "Bạn deploy <code>labflow-api</code> dùng Secrets Store CSI driver có <code>secretObjects</code> đồng bộ <code>database-url</code> sang Secret <code>labflow-secrets</code>. Cả hai Pod đứng ở <code>ContainerCreating</code>, <code>kubectl logs</code> trống và <code>kubectl get secret labflow-secrets</code> báo <code>NotFound</code>. Bước đầu tiên và lý do đúng là gì?",
   "pa": [
    [
     "Run <code>kubectl describe pod</code> to check <code>Events</code> for <code>FailedMount</code>; the synced Secret appears only after mount succeeds.",
     "Chạy <code>kubectl describe pod</code> xem <code>Events</code> tìm <code>FailedMount</code>; Secret đồng bộ chỉ được tạo khi gắn volume CSI xong."
    ],
    [
     "Pre-create an empty <code>Opaque</code> Secret <code>labflow-secrets</code> because CSI cannot mount before it exists.",
     "Tạo tay trước Secret <code>Opaque</code> rỗng <code>labflow-secrets</code> vì CSI không gắn được khi chưa có Secret đó."
    ],
    [
     "Run <code>kubectl logs --previous</code> because <code>ContainerCreating</code> means the app crashed on an empty Secret.",
     "Chạy <code>kubectl logs --previous</code> vì <code>ContainerCreating</code> báo app vừa lỗi ngay khi đọc Secret rỗng."
    ],
    [
     "Inspect the <code>Ingress</code> manifest first, because AKS holds pods in <code>ContainerCreating</code> until the ingress controller links a backend service.",
     "Kiểm tệp <code>Ingress</code> trước vì AKS giữ Pod ở trạng thái <code>ContainerCreating</code> cho tới khi ingress controller nối xong backend service."
    ]
   ],
   "so_dung": 1,
   "gtEn": "CSI mounts Key Vault secrets before the container starts, so mount failures leave <code>kubectl logs</code> empty and only show up as <code>FailedMount</code> events in <code>kubectl describe pod</code>. Pre-creating the Secret is unnecessary and misses the real cause, because the CSI add-on automatically creates the synced Kubernetes Secret only once at least one pod mounts the volume.",
   "gtVi": "CSI driver gắn bí mật từ Key Vault trước khi container khởi động, nên lỗi gắn làm <code>kubectl logs</code> trống hoàn toàn và chỉ hiện sự kiện <code>FailedMount</code> trong <code>kubectl describe pod</code>. Tạo tay Secret là sai hướng vì add-on CSI chỉ tự tạo Secret đồng bộ sau khi ít nhất một Pod gắn volume thành công."
  },
  {
   "ch": 5,
   "nguon": "azd-5-3-aks-deploy",
   "en": "Your team is designing a late-2026 production AKS setup with multiple services reading Key Vault secrets via Workload Identity and serving external HTTPS traffic. Choose TWO practices that match AKS guidance.",
   "vi": "Đội của bạn đang thiết kế bản triển khai AKS production cuối năm 2026 với nhiều dịch vụ đọc bí mật từ Key Vault qua Workload Identity và mở cửa HTTPS ra ngoài. Chọn HAI thực hành đúng với khuyến nghị của AKS.",
   "pa": [
    [
     "Give each service its own namespace, <code>ServiceAccount</code>, managed identity, and federated credential with <code>Key Vault Secrets User</code> scoped to its vault.",
     "Cấp cho mỗi dịch vụ một namespace, <code>ServiceAccount</code>, managed identity và federated credential riêng với role <code>Key Vault Secrets User</code> ở đúng một vault."
    ],
    [
     "Plan external routing around Gateway API (such as Application Gateway for Containers) rather than relying long term on the NGINX Ingress add-on.",
     "Lên kế hoạch định tuyến ngoài theo hướng Gateway API (như Application Gateway for Containers) thay vì dựa lâu dài vào add-on Ingress NGINX."
    ],
    [
     "Share one <code>ServiceAccount</code> and managed identity across all services in a namespace so each pod stays isolated while reducing RBAC objects.",
     "Dùng chung một <code>ServiceAccount</code> và một managed identity cho mọi dịch vụ trong cùng namespace để giảm số role assignment mà vẫn tách quyền từng Pod."
    ],
    [
     "Mount Key Vault secrets with <code>subPath</code> in <code>volumeMounts</code> so CSI secret rotation refreshes individual files without pod restarts.",
     "Gắn tệp bí mật từ Key Vault bằng <code>subPath</code> trong <code>volumeMounts</code> để CSI rotation tự cập nhật từng tệp mà không cần khởi động lại Pod."
    ],
    [
     "Point <code>livenessProbe</code> to the deep dependency check and <code>readinessProbe</code> to a shallow ping so database blips trigger quick restarts.",
     "Trỏ <code>livenessProbe</code> vào đường dẫn kiểm sâu phụ thuộc và <code>readinessProbe</code> vào đường kiểm nông để lỗi CSDL tự khởi động lại Pod nhanh."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Workload Identity trusts a namespace plus <code>ServiceAccount</code> subject, so sharing one identity lets any pod with that <code>ServiceAccount</code> read the same secrets; isolating per service prevents cross-service access. With Kubernetes Ingress NGINX maintenance ended in 03/2026 and the AKS NGINX patch window ending in 11/2026, Gateway API is the recommended direction; meanwhile <code>subPath</code> mounts explicitly break automatic CSI rotation.",
   "gtVi": "Workload Identity đối chiếu theo cặp namespace và <code>ServiceAccount</code>, nên tách riêng từng dịch vụ tránh việc một dịch vụ đọc trộm bí mật của dịch vụ khác. Do Ingress NGINX đã hết bảo trì từ 03/2026 và mốc vá của add-on AKS kết thúc vào 11/2026, cụm thật nên hướng tới Gateway API; còn phương án <code>subPath</code> sai vì volume gắn qua <code>subPath</code> không nhận cập nhật xoay bí mật tự động."
  },
  {
   "ch": 6,
   "nguon": "azd-6-1-storage",
   "en": "An engineer has <code>Storage Account Contributor</code> on <code>stlabflowprod</code> (<code>allowBlobPublicAccess = false</code>, <code>allowSharedKeyAccess = true</code>) and no <code>Storage Blob Data *</code> roles. Their <code>az storage blob download --auth-mode login</code> fails with 403, so a lead concludes Contributors cannot read blobs. Is that accurate?",
   "vi": "Một kỹ sư có vai trò <code>Storage Account Contributor</code> trên <code>stlabflowprod</code> (<code>allowBlobPublicAccess = false</code>, <code>allowSharedKeyAccess = true</code>) và không có role <code>Storage Blob Data *</code> nào. Lệnh <code>az storage blob download --auth-mode login</code> báo 403 nên trưởng nhóm kết luận Contributor không đọc được blob. Kết luận đó đúng không?",
   "pa": [
    [
     "No; that role still includes <code>listKeys</code> to read blobs via Shared Key, so disable it with <code>--allow-shared-key-access false</code>.",
     "Không; vai trò đó vẫn có <code>listKeys</code> để đọc blob qua Shared Key, nên phải tắt bằng <code>--allow-shared-key-access false</code>."
    ],
    [
     "Yes; <code>allowBlobPublicAccess = false</code> blocks both anonymous and Shared Key reads without data RBAC.",
     "Đúng; <code>allowBlobPublicAccess = false</code> chặn cả đọc ẩn danh lẫn Shared Key nếu thiếu role dữ liệu."
    ],
    [
     "No; <code>Storage Account Contributor</code> allows Entra reads, and 403 happened only because login mode needs <code>Owner</code>.",
     "Không; vai trò này vẫn đọc được qua Entra, lỗi 403 chỉ do <code>--auth-mode login</code> cần <code>Owner</code>."
    ],
    [
     "Yes; control-plane roles cannot access blob data at all, because <code>listKeys</code> only permits viewing container names without downloading bytes.",
     "Đúng; vai trò mặt phẳng điều khiển không chạm được dữ liệu blob vì quyền <code>listKeys</code> chỉ cho liệt kê tên container chứ không tải được tệp."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Control-plane roles like <code>Contributor</code> and <code>Storage Account Contributor</code> do not grant Entra data-plane read access, which is why <code>--auth-mode login</code> returns 403. However, they include <code>listKeys</code>, allowing the holder to fetch the account key and read everything via Shared Key; disabling Shared Key access closes that bypass.",
   "gtVi": "Vai trò quản lý như <code>Storage Account Contributor</code> không cấp quyền đọc dữ liệu qua Entra nên <code>--auth-mode login</code> báo 403. Tuy nhiên vai trò này vẫn có <code>listKeys</code> giúp lấy account key để đọc mọi blob bằng Shared Key; phương án hai sai vì <code>allowBlobPublicAccess</code> chỉ chặn truy cập ẩn danh chứ không chặn Shared Key."
  },
  {
   "ch": 6,
   "nguon": "azd-6-2-du-phong-files",
   "en": "A storage account has both blob soft delete (14 days) and blob versioning enabled. Someone accidentally deletes <code>anh/notes.txt</code>, then runs <code>az storage blob list --include d</code> to undelete it, but the blob does not appear as soft-deleted. Why, and how do you restore it?",
   "vi": "Một storage account bật cả blob soft delete (14 ngày) lẫn blob versioning. Có người xoá nhầm <code>anh/notes.txt</code>, rồi chạy <code>az storage blob list --include d</code> để undelete nhưng không thấy blob đó ở trạng thái đã xoá. Vì sao, và khôi phục thế nào?",
   "pa": [
    [
     "Versioning turns the deleted blob into a previous version; list it with <code>--include v</code> and promote it via Copy Blob.",
     "Versioning biến blob bị xoá thành phiên bản cũ; liệt kê bằng <code>--include v</code> rồi dùng Copy Blob đưa nó lên bản hiện tại."
    ],
    [
     "Soft delete takes up to 24 hours to index deletions, so wait and run <code>az storage blob undelete</code> later.",
     "Soft delete mất tới 24 giờ để lập chỉ mục blob xoá, nên chờ tác vụ nền xong rồi mới chạy <code>undelete</code>."
    ],
    [
     "Enabling versioning disables blob soft delete automatically, so the file is permanently gone unless container soft delete was also turned on.",
     "Bật versioning sẽ tự tắt blob soft delete nên tệp đã mất vĩnh viễn trừ khi tài khoản có bật thêm tính năng container soft delete."
    ],
    [
     "Deleted versioned blobs move to Archive first, so rehydrate it to Hot before <code>undelete</code> lists it.",
     "Blob có versioning khi xoá sẽ xuống Archive trước, nên phải rehydrate về Hot thì <code>undelete</code> mới thấy."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When blob versioning is enabled, deleting the current blob makes it a previous version rather than a soft-deleted current blob, so <code>--include d</code> does not list it. You recover it by finding the previous <code>versionId</code> with <code>--include v</code> and promoting it with Copy Blob (<code>?versionid=...</code>), whereas waiting for <code>undelete</code> will never surface it.",
   "gtVi": "Khi versioning đang bật, xoá blob hiện tại sẽ biến nó thành phiên bản cũ chứ không tạo blob soft-deleted, nên <code>--include d</code> không hiển thị nó. Cách khôi phục đúng là tìm <code>versionId</code> cũ bằng <code>--include v</code> rồi promote bằng Copy Blob (<code>?versionid=...</code>); phương án chờ 24 giờ để chạy <code>undelete</code> sẽ không bao giờ thấy blob đó."
  },
  {
   "ch": 6,
   "nguon": "azd-6-3-database",
   "en": "Your team upgraded a PostgreSQL Flexible Server from Burstable to General Purpose, enabled built-in PgBouncer, and pointed Prisma's only connection string to port <code>6432</code> with <code>pgbouncer=true</code>. Runtime queries work, but <code>prisma migrate deploy</code> fails with prepared-statement errors or hangs. What is the right fix?",
   "vi": "Đội của bạn nâng PostgreSQL Flexible Server từ Burstable lên General Purpose, bật PgBouncer tích hợp và trỏ chuỗi kết nối duy nhất của Prisma sang cổng <code>6432</code> kèm <code>pgbouncer=true</code>. Truy vấn lúc chạy ổn nhưng <code>prisma migrate deploy</code> lỗi prepared statement hoặc treo. Cách sửa đúng là gì?",
   "pa": [
    [
     "Keep runtime on <code>6432</code> (<code>DATABASE_URL</code>) and point migrations to <code>5432</code> (<code>DIRECT_URL</code> via <code>directUrl</code> or <code>prisma.config.ts</code>).",
     "Giữ ứng dụng ở cổng <code>6432</code> (<code>DATABASE_URL</code>) và trỏ migrate thẳng cổng <code>5432</code> (<code>DIRECT_URL</code> qua <code>directUrl</code> hoặc <code>prisma.config.ts</code>)."
    ],
    [
     "Downgrade back to Burstable <code>Standard_B1ms</code> because built-in PgBouncer there runs in session mode and supports Prisma migrations.",
     "Hạ lại bậc Burstable <code>Standard_B1ms</code> vì PgBouncer tích hợp ở bậc đó chạy chế độ session nên hỗ trợ tốt bước migrate của Prisma."
    ],
    [
     "Remove <code>sslmode=require</code> from <code>DATABASE_URL</code> because TLS handshakes conflict with transaction-level pooling on port <code>6432</code>.",
     "Bỏ <code>sslmode=require</code> khỏi <code>DATABASE_URL</code> vì bắt tay TLS xung đột với cơ chế gom kết nối theo transaction trên cổng <code>6432</code>."
    ],
    [
     "Change the server admin username via CLI because PgBouncer on port <code>6432</code> blocks schema DDL statements for the initial admin role.",
     "Đổi tên tài khoản quản trị của server bằng CLI vì PgBouncer ở cổng <code>6432</code> chặn câu lệnh thay đổi lược đồ của tài khoản admin đầu tiên."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Built-in PgBouncer defaults to transaction pooling, which interferes with the advisory locks and prepared statements used by Prisma migrations; separating runtime traffic (<code>6432</code> via <code>DATABASE_URL</code>) from direct migrations (<code>5432</code> via <code>DIRECT_URL</code>—wired with <code>directUrl</code> in <code>schema.prisma</code> on Prisma 5/6, or <code>datasource.url</code> in <code>prisma.config.ts</code> on Prisma 7) resolves it. Downgrading to Burstable is doubly wrong because Burstable does not support built-in PgBouncer at all.",
   "gtVi": "PgBouncer tích hợp mặc định chạy chế độ transaction, dễ làm hỏng khoá advisory và prepared statement của bước migrate; cần tách <code>DATABASE_URL</code> (cổng <code>6432</code>) cho ứng dụng và <code>DIRECT_URL</code> (cổng <code>5432</code>) đi thẳng PostgreSQL cho migrate (khai bằng <code>directUrl</code> trong <code>schema.prisma</code> ở Prisma 5/6, hoặc <code>datasource.url</code> trong <code>prisma.config.ts</code> ở Prisma 7). Phương án hạ về Burstable sai hoàn toàn vì bậc Burstable không hỗ trợ PgBouncer tích hợp."
  },
  {
   "ch": 6,
   "nguon": "azd-6-3-database",
   "en": "After a table is dropped on a public-access PostgreSQL Flexible Server <code>labflow-pg</code>, you run <code>az postgres flexible-server restore</code> to create <code>labflow-pg-restored</code>. From the exact same workstation IP that still connects to <code>labflow-pg</code>, <code>psql</code> to <code>labflow-pg-restored</code> times out. What is the most likely cause?",
   "vi": "Sau khi một bảng bị xoá trên PostgreSQL Flexible Server chế độ public <code>labflow-pg</code>, bạn chạy <code>az postgres flexible-server restore</code> để tạo <code>labflow-pg-restored</code>. Từ đúng IP máy tính vẫn kết nối được tới <code>labflow-pg</code>, lệnh <code>psql</code> vào <code>labflow-pg-restored</code> bị treo hết giờ. Nguyên nhân khả dĩ nhất là gì?",
   "pa": [
    [
     "Firewall rules are not copied to the restored server, so you must add an allow rule for your IP on <code>labflow-pg-restored</code>.",
     "Luật firewall không được sao chép sang server khôi phục, nên bạn phải tạo luật cho phép IP của mình trên <code>labflow-pg-restored</code>."
    ],
    [
     "PITR resets the administrator password on the new server, causing <code>psql</code> to hang until you update <code>--admin-password</code>.",
     "PITR đặt lại mật khẩu quản trị trên server mới nên <code>psql</code> treo cho tới khi bạn đặt lại <code>--admin-password</code>."
    ],
    [
     "Restored Flexible Servers always launch with VNet integration, so you must connect from a VM inside a delegated subnet.",
     "Flexible Server sau khi khôi phục luôn khởi tạo ở chế độ VNet integration nên bắt buộc phải gọi từ một VM nằm trong subnet uỷ quyền."
    ],
    [
     "The new server only accepts connections on port <code>6432</code> while WAL replay finishes in the background after restore completes.",
     "Server mới chỉ nhận kết nối ở cổng <code>6432</code> trong khi nhật ký WAL tiếp tục phát lại ở chế độ nền sau khi lệnh restore kết thúc."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Database for PostgreSQL does not copy source server firewall rules onto a point-in-time restored server, so packets from your workstation are dropped and <code>psql</code> times out until you create a firewall rule on <code>labflow-pg-restored</code>. A password mismatch would return an authentication failure immediately rather than timing out.",
   "gtVi": "PostgreSQL Flexible Server không tự chép luật firewall từ server nguồn sang server mới tạo ra bởi PITR, nên gói tin bị chặn làm <code>psql</code> treo hết giờ cho tới khi bạn mở firewall cho IP của mình trên <code>labflow-pg-restored</code>. Sai mật khẩu sẽ trả lỗi xác thực ngay lập tức chứ không treo kết nối."
  },
  {
   "ch": 6,
   "nguon": "azd-6-4-key-vault",
   "en": "An infrastructure engineer has <code>Contributor</code> on <code>rg-labflow-prod</code>, which holds a Key Vault using the legacy <strong>Access Policy</strong> model, and their name is not in any access policy. Can they read production secrets, and why does Microsoft recommend Azure RBAC instead?",
   "vi": "Một kỹ sư hạ tầng có vai trò <code>Contributor</code> trên <code>rg-labflow-prod</code> chứa một Key Vault dùng mô hình <strong>Access Policy</strong> cũ, và tên họ không có trong policy nào. Họ có đọc được bí mật production không, và vì sao Microsoft khuyên chuyển sang Azure RBAC?",
   "pa": [
    [
     "Yes; <code>Contributor</code> can edit vault access policies to grant themselves read access, while RBAC blocks them from assigning roles.",
     "Có; <code>Contributor</code> sửa được access policy để tự cấp quyền đọc bí mật, còn RBAC chặn <code>Contributor</code> tự gán role."
    ],
    [
     "No; <code>Contributor</code> is a control-plane role and cannot edit vault access policies without <code>Owner</code>.",
     "Không; <code>Contributor</code> là quyền quản lý nên không sửa được access policy nếu thiếu <code>Owner</code>."
    ],
    [
     "Yes, in both models; <code>Contributor</code> can run <code>az keyvault secret show</code> unless a deny assignment blocks it.",
     "Có, ở cả hai mô hình; <code>Contributor</code> luôn gọi được <code>az keyvault secret show</code> nếu không có lệnh cấm."
    ],
    [
     "No; Access Policy vaults enforce two-person approval on policy edits, while Azure RBAC allows any <code>Contributor</code> to add data roles.",
     "Không; vault Access Policy bắt buộc hai người duyệt khi sửa policy, trong khi Azure RBAC lại cho phép <code>Contributor</code> tự thêm role dữ liệu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Under the legacy Access Policy model, data permissions are stored as a vault resource property, so a <code>Contributor</code> who can write to the vault can add an access policy for themselves and read secrets. Azure RBAC prevents this escalation because <code>Contributor</code>'s <code>NotActions</code> exclude creating role assignments (<code>Microsoft.Authorization/*/Write</code>).",
   "gtVi": "Trong mô hình Access Policy cũ, quyền dữ liệu nằm ngay trong thuộc tính của vault nên <code>Contributor</code> (được ghi cấu hình vault) có thể tự thêm mình vào access policy rồi đọc bí mật. Mô hình Azure RBAC chặn leo thang này vì <code>Contributor</code> bị trừ quyền tạo role assignment; phương án hai sai khi nghĩ <code>Contributor</code> không sửa được thuộc tính vault."
  },
  {
   "ch": 6,
   "nguon": "azd-6-4-key-vault",
   "en": "Someone accidentally deletes Key Vault <code>kv-labflow-prod</code> (RBAC mode, soft delete 90 days, purge protection enabled). You run <code>az keyvault recover</code> and verify all secrets are back, yet the production App Service (whose managed identity did not change) still gets <code>403</code> reading <code>db-url</code>. What is the cause and fix?",
   "vi": "Có người xoá nhầm Key Vault <code>kv-labflow-prod</code> (chế độ RBAC, soft delete 90 ngày, có purge protection). Bạn chạy <code>az keyvault recover</code> và thấy mọi bí mật đã trở lại, nhưng App Service production (vẫn nguyên managed identity cũ) vẫn nhận <code>403</code> khi đọc <code>db-url</code>. Nguyên nhân và cách sửa là gì?",
   "pa": [
    [
     "Recovery restores secrets but drops RBAC role assignments; re-assign <code>Key Vault Secrets User</code> to the app's managed identity.",
     "Recover lấy lại bí mật nhưng không khôi phục role assignment; hãy gán lại <code>Key Vault Secrets User</code> cho danh tính của app."
    ],
    [
     "Recovering a deleted vault switches it to Access Policy mode, so re-enable <code>--enable-rbac-authorization true</code>.",
     "Khôi phục vault đã xoá sẽ đưa nó về mô hình Access Policy, nên cần bật lại <code>--enable-rbac-authorization true</code>."
    ],
    [
     "Recovery disables every secret version by default, so you must run <code>az keyvault secret set-attributes --enabled true</code> on <code>db-url</code>.",
     "Thao tác recover mặc định tắt toàn bộ phiên bản bí mật, nên bạn phải chạy <code>az keyvault secret set-attributes --enabled true</code> cho <code>db-url</code>."
    ],
    [
     "Purge protection holds recovered vaults in read-only quarantine for 24 hours before accepting managed identity tokens.",
     "Purge protection giữ vault vừa recover ở chế độ cách ly chỉ-đọc 24 giờ trước khi nhận lại token managed identity."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Deleting a Key Vault removes its Azure RBAC role assignments (and Event Grid subscriptions), and <code>az keyvault recover</code> restores the vault and its secrets without recreating those assignments. Re-assigning <code>Key Vault Secrets User</code> to the app's managed identity fixes the 403; the third option is tempting, but secret versions stay enabled when recovered.",
   "gtVi": "Khi xoá Key Vault, các role assignment (và Event Grid subscription) gắn trên nó bị mất, còn lệnh <code>az keyvault recover</code> chỉ phục hồi vault và bí mật mà không phục hồi quyền RBAC. Gán lại vai trò <code>Key Vault Secrets User</code> cho danh tính của app sẽ hết 403; phương án ba dễ gây nhầm nhưng các phiên bản bí mật không bị tắt khi recover."
  },
  {
   "ch": 7,
   "nguon": "azd-7-1-monitor",
   "en": "To list the 3 <strong>fastest</strong> requests to <code>GET /api/bookings</code>, an engineer runs:<pre><code>AppServiceHTTPLogs\n| where CsMethod == \"get\" and CsUriStem == \"/api/bookings\"\n| sort by TimeTaken\n| take 3</code></pre>It returns 0 rows. After changing <code>\"get\"</code> to <code>\"GET\"</code>, it returns the 3 <strong>slowest</strong> requests instead. Why?",
   "vi": "Để xem 3 request <strong>nhanh nhất</strong> tới <code>GET /api/bookings</code>, một kỹ sư chạy:<pre><code>AppServiceHTTPLogs\n| where CsMethod == \"get\" and CsUriStem == \"/api/bookings\"\n| sort by TimeTaken\n| take 3</code></pre>Truy vấn trả 0 dòng. Sau khi đổi <code>\"get\"</code> thành <code>\"GET\"</code>, nó lại trả 3 request <strong>chậm nhất</strong>. Vì sao?",
   "pa": [
    [
     "<code>==</code> is case-sensitive in KQL (use <code>\"GET\"</code> or <code>=~</code>), and <code>sort by</code> defaults to descending, needing <code>asc</code>.",
     "<code>==</code> phân biệt hoa thường (dùng <code>\"GET\"</code> hay <code>=~</code>), còn <code>sort by</code> mặc định giảm dần nên phải thêm <code>asc</code>."
    ],
    [
     "<code>==</code> only works on numeric fields (use <code>has</code> for text), and <code>take 3</code> always picks 3 random rows before <code>sort by</code> runs.",
     "<code>==</code> chỉ dùng cho cột số (chữ phải dùng <code>has</code>), còn <code>take 3</code> luôn lấy 3 dòng bất kỳ trước khi <code>sort by</code> kịp chạy."
    ],
    [
     "<code>CsMethod</code> requires <code>parse_json</code> first, and <code>TimeTaken</code> sorts alphabetically as a string unless wrapped in <code>toint()</code>.",
     "Cột <code>CsMethod</code> cần qua <code>parse_json</code> trước, còn <code>TimeTaken</code> bị xếp theo bảng chữ cái dạng chuỗi nếu không bọc trong <code>toint()</code>."
    ],
    [
     "<code>AppServiceHTTPLogs</code> stores lowercase methods only on Linux plans, and <code>sort by</code> automatically flips to descending when piped into <code>take</code>.",
     "<code>AppServiceHTTPLogs</code> chỉ lưu chữ thường trên gói Linux, còn <code>sort by</code> tự đảo thành giảm dần mỗi khi nối ống sang toán tử <code>take</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "KQL's <code>==</code> operator is case-sensitive (so <code>\"get\"</code> misses <code>\"GET\"</code>; use <code>=~</code> for case-insensitive matching), and unlike SQL's <code>ORDER BY</code>, KQL's <code>sort by</code> defaults to <code>desc</code>. Explicitly writing <code>sort by TimeTaken asc</code> returns the fastest requests; the second option is wrong because KQL executes pipe operators strictly in order.",
   "gtVi": "Toán tử <code>==</code> trong KQL phân biệt chữ hoa thường (nên <code>\"get\"</code> không khớp <code>\"GET\"</code>; cần <code>=~</code> nếu không phân biệt), và khác với <code>ORDER BY</code> của SQL, <code>sort by</code> trong KQL mặc định giảm dần nên phải ghi rõ <code>asc</code>. Phương án hai sai vì toán tử sau dấu <code>|</code> chạy tuần tự sau <code>sort by</code> chứ không chạy trước."
  },
  {
   "ch": 7,
   "nguon": "azd-7-1-monitor",
   "en": "Your Log Analytics bill tripled this week after a new release. An intern suggests immediately setting the workspace daily cap (<code>--quota</code>) to <code>0.1 GB</code> to stop charges. What is the right diagnosis and action?",
   "vi": "Hoá đơn Log Analytics tuần này tăng gấp ba sau một đợt phát hành. Một bạn intern đề nghị hạ ngay trần nạp ngày (<code>--quota</code>) của workspace xuống <code>0.1 GB</code> để chặn tiền. Cách chẩn đoán và xử lý đúng là gì?",
   "pa": [
    [
     "Query <code>Usage</code> and <code>_BilledSize</code> to trim noisy logs at the source; a tiny daily cap drops all billable logs mid-incident.",
     "Đo bằng <code>Usage</code> và <code>_BilledSize</code> để cắt log ồn ngay tại nguồn; trần quá thấp sẽ bỏ sạch log tính phí lúc có sự cố."
    ],
    [
     "Lower workspace retention from 30 days to 7 days first because storage drives the bill, while a low daily cap simply queues excess logs for the next day.",
     "Giảm retention từ 30 ngày xuống 7 ngày trước vì tiền nằm ở lưu trữ, còn trần nạp thấp chỉ xếp hàng đợi phần log dư sang ngày hôm sau."
    ],
    [
     "Set <code>--quota 0.1</code> right away because Azure keeps <code>error</code> rows and drops only <code>info</code>/<code>debug</code> logs.",
     "Đặt ngay <code>--quota 0.1</code> vì khi chạm trần Azure vẫn giữ dòng <code>error</code> và chỉ cắt bớt <code>info</code>/<code>debug</code>."
    ],
    [
     "Switch every table to <code>Basic</code> right away since <code>Basic</code> keeps full KQL alerts at lower ingestion cost.",
     "Đổi mọi bảng sang gói <code>Basic</code> ngay vì gói này vẫn hỗ trợ đầy đủ cảnh báo KQL với phí nạp rẻ hơn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Log Analytics cost is driven mainly by ingestion volume, so you should measure the offending table and route via <code>Usage</code> and <code>_BilledSize</code> and trim verbose logging at the source. A daily cap does not queue logs or keep error rows—it stops accepting billable data until the reset window, leaving you blind during an outage, and <code>Basic</code> tables restrict queries and alerting.",
   "gtVi": "Chi phí Log Analytics chủ yếu nằm ở lượng nạp (GB), nên bước đúng là đo bằng bảng <code>Usage</code> và cột <code>_BilledSize</code> để tìm nguồn log ồn rồi cắt ngay tại ứng dụng. Trần nạp ngày không xếp hàng đợi và cũng không chừa lại dòng <code>error</code>—chạm trần là ngừng nhận dữ liệu tính phí làm bạn mù đúng lúc sự cố, còn gói <code>Basic</code> hạn chế truy vấn và cảnh báo."
  },
  {
   "ch": 7,
   "nguon": "azd-7-2-app-insights",
   "en": "A Node API sends telemetry to Application Insights with fixed-rate sampling (<code>samplingRatio: 0.1</code>). Running <code>AppRequests | where TimeGenerated &gt; ago(1h) | summarize count()</code> returns 1,200, while the App Service platform metric <code>Requests</code> shows about 12,000. Why, and how do you get the estimated total in KQL?",
   "vi": "Một API Node gửi telemetry về Application Insights với lấy mẫu tỉ lệ cố định (<code>samplingRatio: 0.1</code>). Câu <code>AppRequests | where TimeGenerated &gt; ago(1h) | summarize count()</code> trả 1.200, trong khi metric nền tảng <code>Requests</code> của App Service báo khoảng 12.000. Vì sao, và tính tổng thực trong KQL thế nào?",
   "pa": [
    [
     "<code>count()</code> only counts the 10% sampled rows stored in <code>AppRequests</code> while metrics are unsampled; use <code>sum(ItemCount)</code> in KQL.",
     "<code>count()</code> chỉ đếm 10% số dòng đã lấy mẫu lưu trong <code>AppRequests</code> còn metric không bị lấy mẫu; trong KQL hãy dùng <code>sum(ItemCount)</code>."
    ],
    [
     "OpenTelemetry sampled each span independently instead of by <code>traceId</code>, dropping 90% of server spans while keeping their dependencies.",
     "OpenTelemetry lấy mẫu riêng từng span thay vì theo <code>traceId</code>, làm rơi mất 90% span máy chủ trong khi vẫn giữ nguyên các dependency."
    ],
    [
     "<code>AppRequests</code> skips HTTP 200 responses under 100 ms whenever <code>samplingRatio</code> is below 1, whereas platform metrics count every response.",
     "<code>AppRequests</code> bỏ qua các phản hồi HTTP 200 dưới 100 ms mỗi khi <code>samplingRatio</code> nhỏ hơn 1, còn metric nền tảng đếm mọi phản hồi."
    ],
    [
     "Application Insights flushes telemetry in 60-minute batches, so 90% of the past hour's requests are still buffered inside the Node process.",
     "Application Insights chỉ gửi telemetry theo lô mỗi 60 phút nên 90% request của giờ vừa qua vẫn còn nằm trong bộ đệm của tiến trình Node."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Sampling keeps 10% of traces (decided consistently by <code>traceId</code>) to control ingestion cost, while platform metrics are never sampled. Counting rows with <code>count()</code> therefore underreports traffic by 10x; summing the <code>ItemCount</code> column (<code>sum(ItemCount)</code>) adjusts for the sampling rate to estimate real volume.",
   "gtVi": "Lấy mẫu chỉ giữ 10% số trace (quyết định thống nhất theo <code>traceId</code>) để giảm phí nạp, trong khi metric nền tảng không bị lấy mẫu. Do đó <code>count()</code> chỉ đếm số dòng mẫu và hụt 10 lần; cần dùng <code>sum(ItemCount)</code> để quy đổi về số request thực. Phương án hai sai vì lấy mẫu chuẩn luôn quyết định theo <code>traceId</code> chứ không tung xúc xắc riêng từng span."
  },
  {
   "ch": 7,
   "nguon": "azd-7-3-canh-bao",
   "en": "At 09:26, you roll back a faulty deploy and <code>Http5xx</code> drops to 0. A metric alert (<code>window=5m</code>, <code>frequency=1m</code>, <code>total Http5xx &gt; 5</code>, <code>auto-mitigate=true</code>) stays <code>Fired</code> at 09:28, later switches to <code>Resolved</code>, yet its user response state still reads <code>New</code>. What explains both behaviors?",
   "vi": "Lúc 09:26 bạn hoàn tác một bản deploy lỗi và <code>Http5xx</code> về 0. Một metric alert (<code>window=5m</code>, <code>frequency=1m</code>, <code>total Http5xx &gt; 5</code>, <code>auto-mitigate=true</code>) lúc 09:28 vẫn <code>Fired</code>, vài phút sau mới sang <code>Resolved</code>, nhưng trạng thái xử lý vẫn là <code>New</code>. Điều gì giải thích cả hai hiện tượng?",
   "pa": [
    [
     "The 5-minute window still holds pre-09:26 errors (plus 3 clean checks to resolve), while <code>New</code> is a separate human state.",
     "Cửa sổ 5 phút còn giữ lỗi trước 09:26 (và cần 3 lần chấm đạt để <code>Resolved</code>), còn <code>New</code> là trạng thái do người tự đổi."
    ],
    [
     "Metric alerts are stateless by default, so once triggered they stay <code>Fired</code> and <code>New</code> until an engineer manually switches them to <code>Closed</code>.",
     "Metric alert mặc định là stateless nên một khi đã kêu sẽ đứng mãi ở <code>Fired</code> và <code>New</code> cho tới khi kỹ sư tự tay chuyển sang <code>Closed</code>."
    ],
    [
     "<code>auto-mitigate=true</code> only changes <code>New</code> to <code>Closed</code>, while <code>Fired</code> resets hourly.",
     "<code>auto-mitigate=true</code> chỉ tự đổi <code>New</code> sang <code>Closed</code>, còn <code>Fired</code> đặt lại theo từng giờ."
    ],
    [
     "<code>--mute-actions-duration</code> freezes both condition and user states during cooldown, delaying recovery display.",
     "<code>--mute-actions-duration</code> đóng băng cả hai trạng thái trong thời gian chờ nên portal hiện hồi phục chậm."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A 5-minute rolling window keeps counting errors from before 09:26 until they slide out, and Azure Monitor metric alerts require three consecutive healthy evaluations before transitioning from <code>Fired</code> to <code>Resolved</code>. Separately, Azure decouples monitor condition (<code>Fired/Resolved</code>) from human workflow state (<code>New/Acknowledged/Closed</code>), so resolving never closes the alert for you; the second option is wrong because metric alerts are stateful by default.",
   "gtVi": "Cửa sổ trượt 5 phút vẫn cộng cả các phút lỗi trước 09:26, và metric alert của Azure chỉ chuyển sang <code>Resolved</code> sau ba lần chấm liên tiếp hết vi phạm. Mặt khác, Azure tách trạng thái máy (<code>Fired/Resolved</code>) khỏi trạng thái xử lý của người (<code>New/Acknowledged/Closed</code>), nên máy không tự đổi <code>New</code> sang <code>Closed</code>; phương án hai sai vì metric alert mặc định là stateful."
  },
  {
   "ch": 7,
   "nguon": "azd-7-3-canh-bao",
   "en": "Your webhook receiver for an Azure Monitor Action Group (Common Alert Schema) paged on-call twice on a retried delivery, and later silently lost a Sev1 alert after a bad token rotation made it return HTTP <code>401</code>. Which design change addresses both issues?",
   "vi": "Đầu nhận webhook cho một Action Group (Common Alert Schema) vừa gọi người trực hai lần do Azure gửi lại, rồi sau một lần xoay token sai đã trả HTTP <code>401</code> khiến một cảnh báo Sev1 mất hẳn không gửi lại. Cách thiết kế nào xử lý được cả hai vấn đề?",
   "pa": [
    [
     "Return <code>200</code> fast with persistent dedup (ID + condition + time/TTL), and test after token changes since Azure does not retry <code>401</code>.",
     "Trả <code>200</code> nhanh kèm kho loại trùng bền vững (ID + condition + giờ/TTL), và test sau khi đổi token vì Azure không thử lại <code>401</code>."
    ],
    [
     "Hold the HTTP response until paging finishes and return <code>401</code> on duplicate <code>alertId</code> values so Azure stops retrying immediately.",
     "Giữ phản hồi HTTP tới khi gọi người trực xong và trả mã <code>401</code> cho các <code>alertId</code> trùng lặp để Azure ngừng gửi lại ngay lập tức."
    ],
    [
     "Store seen <code>alertId</code> strings in a local in-memory <code>Set</code> without <code>monitorCondition</code> so duplicates and <code>Resolved</code> events never re-trigger.",
     "Lưu các <code>alertId</code> đã thấy vào <code>Set</code> trong bộ nhớ mà bỏ qua <code>monitorCondition</code> để bản gửi lại lẫn sự kiện <code>Resolved</code> không bao giờ kích hoạt lại."
    ],
    [
     "Remove token authentication from the webhook URL to prevent <code>401</code> errors, because Action Group webhooks are only reachable from private Azure IPs.",
     "Bỏ hẳn xác thực token trên URL webhook để không bao giờ gặp lỗi <code>401</code>, vì webhook của Action Group chỉ truy cập được từ dải IP riêng của Azure."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure Monitor retries transient errors like <code>408</code>, <code>429</code>, <code>503</code>, and <code>504</code>, not <code>400</code>/<code>401</code>, so a misconfigured token drops real alerts unless you verify with <code>test-notifications</code> or switch to Entra-authenticated secure webhooks (<code>useaadauth</code>). Returning <code>200</code> fast with durable deduplication prevents duplicate pages; the third option is risky because an in-memory <code>Set</code> clears on restart and omitting <code>monitorCondition</code> drops <code>Resolved</code> notifications.",
   "gtVi": "Azure Monitor chỉ thử lại các lỗi tạm như <code>408</code>, <code>429</code>, <code>503</code>, <code>504</code> chứ không thử lại <code>401</code>, nên sai token là mất hẳn cảnh báo nếu không chạy <code>test-notifications</code> sau khi đổi hoặc chuyển sang secure webhook dùng Entra. Trả <code>200</code> nhanh kèm kho loại trùng bền vững giúp chống gọi đúp; phương án ba sai vì <code>Set</code> trong RAM mất khi restart và bỏ <code>monitorCondition</code> sẽ nuốt luôn sự kiện <code>Resolved</code>."
  },
  {
   "ch": 7,
   "nguon": "azd-7-4-backup-dr",
   "en": "A team created a Recovery Services vault in <code>rg-labflow-prod</code> (same resource group as their VMs) with <code>LocallyRedundant</code> storage and completed the first nightly VM backup. Two weeks later, the client asks to switch that vault to <code>GeoRedundant</code> and also back up their PostgreSQL Flexible Server into it for 7-year retention. What should you tell them?",
   "vi": "Một đội tạo Recovery Services vault chung nhóm <code>rg-labflow-prod</code> với các VM ở mức <code>LocallyRedundant</code> và đã chạy xong bản sao lưu VM đầu tiên. Hai tuần sau, khách đòi đổi chính vault đó sang <code>GeoRedundant</code> và sao lưu thêm PostgreSQL Flexible Server vào đó để giữ 7 năm. Bạn trả lời sao cho đúng?",
   "pa": [
    [
     "Neither works on it: redundancy locks after backup #1, PostgreSQL needs a Backup vault, and vaults belong in a separate group.",
     "Cả hai đều không được: dự phòng khoá sau bản đầu, PostgreSQL cần Backup vault, và vault nên đặt ở resource group riêng."
    ],
    [
     "Both work: run <code>az backup vault backup-properties set --backup-storage-redundancy GeoRedundant</code> and add PostgreSQL.",
     "Cả hai đều được: chạy <code>az backup vault backup-properties set --backup-storage-redundancy GeoRedundant</code> rồi thêm PostgreSQL."
    ],
    [
     "You can switch redundancy to <code>GeoRedundant</code> anytime, but PostgreSQL requires turning on Cross Region Restore before registering in a Recovery Services vault.",
     "Mức dự phòng đổi sang <code>GeoRedundant</code> lúc nào cũng được, chỉ riêng PostgreSQL cần bật Cross Region Restore trước khi đăng ký vào Recovery Services vault."
    ],
    [
     "PostgreSQL works once you enable an Enhanced policy, and changing redundancy just requires pausing backup for 14 days.",
     "PostgreSQL dùng được sau khi bật chính sách Enhanced, còn đổi dự phòng chỉ cần tạm dừng sao lưu 14 ngày."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A Recovery Services vault's storage redundancy can only be changed before the first protected item is backed up, and long-term backup for Azure Database for PostgreSQL uses a newer <strong>Backup vault</strong> rather than a Recovery Services vault. Keeping vaults in a separate resource group also protects backups if the VM resource group is deleted by mistake; the second option fails because Azure rejects redundancy changes once backup data exists.",
   "gtVi": "Mức dự phòng lưu trữ của Recovery Services vault chỉ đổi được trước khi có bản sao lưu đầu tiên—sau đó khoá cứng—còn sao lưu dài hạn cho PostgreSQL Flexible Server dùng <strong>Backup vault</strong> chứ không phải Recovery Services vault. Ngoài ra, đặt vault ở resource group riêng giúp xoá nhầm nhóm VM không kéo mất sao lưu; phương án hai sai vì lệnh đổi mức dự phòng sẽ bị từ chối khi vault đã có dữ liệu."
  },
  {
   "ch": 8,
   "nguon": "azd-8-1-boards",
   "en": "A new intern is added to your private Azure DevOps project with <strong>Stakeholder</strong> access. They can view and edit work items on Boards, so they are confused when they cannot open Azure Repos or save a Shared Query for the team. What is the cause and right fix?",
   "vi": "Một bạn intern mới được thêm vào project Azure DevOps riêng tư (private) với mức truy cập <strong>Stakeholder</strong>. Bạn vẫn xem và sửa được work item trên Boards, nên bất ngờ khi không vào được Azure Repos và không tạo được Shared Query cho cả đội. Nguyên nhân và cách xử lý đúng là gì?",
   "pa": [
    [
     "Stakeholder blocks Repos and Shared Queries in private projects; request <strong>Basic</strong> (plus Shared Queries <code>Contribute</code> if needed).",
     "Mức Stakeholder bị chặn Repos và Shared Query ở project private; xin cấp <strong>Basic</strong> (kèm quyền <code>Contribute</code> thư mục nếu cần)."
    ],
    [
     "The intern lacks permission on the team's <code>Area Path</code>, which automatically hides both Azure Repos and the Shared Queries folder.",
     "Bạn intern đang thiếu quyền trên <code>Area Path</code> của đội, khiến giao diện tự ẩn cả Azure Repos lẫn thư mục Shared Queries."
    ],
    [
     "The project uses the <code>Agile</code> process template, which restricts Azure Repos and Shared Queries to Project Administrators only.",
     "Project đang dùng quy trình <code>Agile</code>, mà quy trình này giới hạn Azure Repos và Shared Queries chỉ dành cho Project Administrator."
    ],
    [
     "Stakeholder accounts can only clone Azure Repos and run shared WIQL queries through the CLI with a PAT, not from the web portal.",
     "Tài khoản Stakeholder chỉ clone được Azure Repos và chạy truy vấn WIQL chung qua dòng lệnh kèm PAT chứ không thao tác được trên web."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In a private project, free Stakeholder access permits viewing, creating, and editing work items, but blocks Azure Repos and creating/editing Shared Queries. Upgrading the user to a <strong>Basic</strong> access level (up to 5 free users per organization)—and ensuring <code>Contribute</code> permission on the <code>Shared Queries</code> folder if restricted—resolves both; changing <code>Area Path</code> permissions will never expose Repos to a Stakeholder.",
   "gtVi": "Trong project riêng tư (private), mức Stakeholder miễn phí cho xem và sửa work item nhưng chặn Azure Repos và không cho tạo/sửa Shared Query hay biểu đồ truy vấn. Cần xin quản trị tổ chức nâng lên mức <strong>Basic</strong> (miễn phí tới 5 người dùng mỗi tổ chức), đồng thời đảm bảo có quyền <code>Contribute</code> trên thư mục <code>Shared Queries</code> nếu bị hạn chế; cấp thêm quyền <code>Area Path</code> vẫn không mở được Azure Repos cho tài khoản Stakeholder."
  },
  {
   "ch": 8,
   "nguon": "azd-8-2-repos",
   "en": "Your pull request into <code>main</code> has 2 valid approvals, a linked work item, resolved comments, a green <code>labflow-ci</code> build from 09:00, and <strong>Auto-complete</strong> turned on. At 10:00, another PR merges into <code>main</code> and a third reviewer votes <code>Wait for author</code>. Branch policy sets <code>allowDownvotes: false</code> and build expiration to <strong>Immediately when main is updated</strong>. What happens?",
   "vi": "Pull request của bạn vào <code>main</code> đã có 2 phiếu duyệt hợp lệ, gắn work item, đóng hết bình luận, build <code>labflow-ci</code> xanh lúc 09:00 và đang bật <strong>Auto-complete</strong>. Lúc 10:00 một PR khác gộp vào <code>main</code> và người review thứ ba chọn <code>Wait for author</code>. Chính sách đặt <code>allowDownvotes: false</code> và hạn build là <strong>Immediately when main is updated</strong>. Chuyện gì xảy ra?",
   "pa": [
    [
     "Auto-complete waits: the 09:00 build expired when <code>main</code> changed, and <code>Wait for author</code> blocks completion.",
     "Auto-complete phải chờ: build lúc 09:00 hết hạn khi <code>main</code> đổi, đồng thời phiếu <code>Wait for author</code> chặn gộp."
    ],
    [
     "Auto-complete merges immediately because the PR already passed 2 approvals and a green build at 09:00.",
     "Auto-complete gộp ngay vì lúc 09:00 PR đã từng thoả đủ 2 phiếu duyệt và một bản build xanh."
    ],
    [
     "Auto-complete re-runs the build and merges once green, since only <code>Reject</code> blocks and <code>Wait for author</code> is advisory.",
     "Auto-complete chạy lại build rồi gộp ngay khi xanh vì chỉ phiếu <code>Reject</code> mới chặn còn <code>Wait for author</code> chỉ là gợi ý."
    ],
    [
     "Auto-complete merges after re-checking comments, because build expiration only triggers when new commits are pushed to the source branch.",
     "Auto-complete gộp sau khi kiểm lại bình luận, vì hạn build chỉ kích hoạt khi có commit mới đẩy lên chính nhánh nguồn của PR."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Auto-complete never bypasses required policies; it only merges when every required policy is green. Updating <code>main</code> immediately expires the 09:00 build validation result, and with <code>allowDownvotes: false</code>, a <code>Wait for author</code> vote blocks completion just like <code>Reject</code>—making the third option a common misconception.",
   "gtVi": "Auto-complete không bao giờ vượt qua policy bắt buộc mà chỉ đợi tới khi mọi điều kiện đều đạt. Khi <code>main</code> đổi, kết quả build 09:00 lập tức hết hạn theo cài đặt <strong>Immediately</strong>, và khi <code>allowDownvotes: false</code> thì phiếu <code>Wait for author</code> chặn gộp y như <code>Reject</code>—nên phương án ba là hiểu nhầm hay gặp."
  },
  {
   "ch": 8,
   "nguon": "azd-8-2-repos",
   "en": "Your team distributes a local Git <code>commit-msg</code> hook requiring <code>#123</code> and enables PR branch policies on <code>main</code> (2 reviewers, build validation, linked work item). During an audit, you find two commits pushed directly to <code>main</code> with no PR and no work item ID. How did that happen, and how do you close the gap?",
   "vi": "Đội của bạn cài hook Git <code>commit-msg</code> cục bộ bắt ghi <code>#123</code> và bật đủ branch policy cho <code>main</code> (2 người duyệt, build validation, work item). Khi kiểm toán, bạn thấy hai commit được đẩy thẳng vào <code>main</code> không qua PR và không có mã phiếu. Vì sao chuyện này xảy ra, và khoá lại thế nào?",
   "pa": [
    [
     "<code>--no-verify</code> skips local hooks and someone held push-bypass rights; lock down <code>main</code> Branch Security to remove bypass.",
     "<code>--no-verify</code> bỏ qua hook cục bộ và có người giữ quyền push-bypass; hãy siết Branch Security của <code>main</code> để bỏ bypass."
    ],
    [
     "Azure Repos ignores <code>#123</code> hooks unless they enforce <code>AB#123</code>, which leaves direct pushes to <code>main</code> enabled until fixed.",
     "Azure Repos bỏ qua hook kiểu <code>#123</code> nếu không viết theo mẫu <code>AB#123</code>, khiến nhánh <code>main</code> vẫn mở cho thao tác đẩy thẳng."
    ],
    [
     "Branch policies only run when <code>--auto-complete true</code> is configured on the repository, so manual pushes skip server checks.",
     "Branch policy chỉ có hiệu lực khi repo bật <code>--auto-complete true</code>, còn các lệnh đẩy tay không đi qua chốt kiểm của máy chủ."
    ],
    [
     "Local <code>commit-msg</code> hooks sync to the server automatically only after you enable <code>Squash merge</code> on the <code>main</code> branch policy.",
     "Hook <code>commit-msg</code> cục bộ chỉ tự đồng bộ lên máy chủ sau khi bạn bật chế độ chỉ cho <code>Squash merge</code> trong chính sách của <code>main</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Client-side Git hooks live in <code>.git/hooks</code> and are trivial to skip with <code>git commit --no-verify</code>, so they are only an early convenience check. Server-side policies still allow direct pushes if a group holds <code>Bypass policies when pushing</code>; tightening Branch Security on <code>main</code> (removing broad bypass and force-push rights) and testing with a normal account closes the hole.",
   "gtVi": "Hook Git nằm ở máy cá nhân và dễ dàng bị bỏ qua bằng <code>git commit --no-verify</code>, nên không bao giờ thay được chính sách phía máy chủ. Ngoài ra, nếu một nhóm vẫn giữ quyền <code>Bypass policies when pushing</code> trên <code>main</code> thì đẩy thẳng vẫn lọt; cần siết Branch Security của <code>main</code>, hạn chế tối đa quyền bypass và thử lại bằng tài khoản thường."
  },
  {
   "ch": 8,
   "nguon": "azd-8-3-quy-trinh",
   "en": "A client contract requires 1 year of audit evidence showing (1) who changed branch policies or permissions and (2) which YAML pipeline runs deployed to production. Your team uses Azure DevOps defaults. What two retention gaps will hit you after a few months, and how do you fix them up front?",
   "vi": "Hợp đồng khách hàng đòi lưu bằng chứng kiểm toán 1 năm về (1) ai đã sửa chính sách nhánh hoặc quyền và (2) những lần chạy YAML pipeline nào đã deploy lên production. Đội đang để mặc định của Azure DevOps. Hai lỗ hổng lưu giữ nào sẽ xảy ra sau vài tháng, và xử lý từ đầu thế nào?",
   "pa": [
    [
     "Audit Logs are off by default and kept 90 days (export/stream them), and YAML runs purge unless retained indefinitely or leased.",
     "Audit log mặc định tắt và chỉ giữ 90 ngày (phải xuất/stream), còn YAML run bị dọn nếu không giữ vô thời hạn hoặc dùng lease."
    ],
    [
     "Org Audit Logs stay 365 days automatically, so you only need the work item <code>Deployment</code> control for YAML stages.",
     "Audit log mặc định giữ 365 ngày nên bạn chỉ cần bật mục <code>Deployment</code> trên phiếu để nối với các stage YAML."
    ],
    [
     "YAML runs targeting an <code>environment:</code> stay forever by default, so just export Git commits every 90 days.",
     "YAML run nhắm tới <code>environment:</code> mặc định giữ vĩnh viễn nên chỉ cần xuất lịch sử commit mỗi 90 ngày."
    ],
    [
     "Multi-stage YAML pipelines let you set a 365-day retention policy directly on <code>labflow-production</code>, which automatically preserves Audit Logs too.",
     "Pipeline YAML nhiều stage cho đặt retention 365 ngày ngay trên từng environment <code>labflow-production</code> và tự lưu kèm cả Audit log."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Azure DevOps organization Audit Logs (for Entra-backed orgs) are off by default and retain data for only 90 days, requiring scheduled export or SIEM streaming for 1-year retention. Meanwhile, multi-stage YAML run retention is configured at Project settings (not per environment), so release runs must be marked retain indefinitely or given a retention lease.",
   "gtVi": "Audit log của tổ chức Azure DevOps mặc định tắt và chỉ giữ tối đa 90 ngày, nên muốn lưu 1 năm phải bật và xuất hoặc stream ra hệ thống khác ngay từ đầu. Với pipeline YAML nhiều stage, retention đặt ở cấp Project chứ không đặt riêng theo từng environment, nên các lần phát hành cần đánh dấu giữ vô thời hạn hoặc dùng retention lease."
  },
  {
   "ch": 8,
   "nguon": "azd-8-3-quy-trinh",
   "en": "During a traceability audit of a multi-stage YAML pipeline deploying to <code>labflow-production</code>, you review Azure Boards and the production environment. Choose TWO statements that are accurate.",
   "vi": "Khi kiểm toán truy vết cho một YAML pipeline nhiều stage deploy lên <code>labflow-production</code>, bạn đối chiếu giữa Azure Boards và trang environment production. Chọn HAI phát biểu đúng.",
   "pa": [
    [
     "A work item marked <code>Closed</code> in Boards is not proof it is live in production; check the <code>Work items</code> and <code>Changes</code> tabs of <code>labflow-production</code>.",
     "Phiếu có trạng thái <code>Closed</code> trên Boards chưa chứng minh nó đang chạy trên production; phải đối chiếu tab <code>Work items</code> và <code>Changes</code> của <code>labflow-production</code>."
    ],
    [
     "If a commit author also approves the production deploy, four-eyes is broken; assign environment approvals to a separate group and restrict environment <code>User</code>/<code>Administrator</code> roles.",
     "Nếu tác giả commit tự duyệt lệnh deploy production thì nguyên tắc bốn mắt bị thủng; cần giao approval cho nhóm khác và giới hạn quyền <code>User</code>/<code>Administrator</code> trên environment."
    ],
    [
     "Opening a work item's <code>Deployment</code> control on the web automatically tracks every stage deployed by a multi-stage YAML pipeline.",
     "Mở mục <code>Deployment</code> trên form phiếu công việc ở web sẽ tự động hiển thị mọi stage đã triển khai từ một pipeline YAML nhiều stage."
    ],
    [
     "Running <code>##vso[build.addbuildtag]</code> inside a build step automatically pushes an immutable Git tag to Azure Repos on the deployed commit.",
     "Chạy lệnh log <code>##vso[build.addbuildtag]</code> trong bước build sẽ tự động đẩy một Git tag bất biến lên Azure Repos tại đúng commit được deploy."
    ],
    [
     "Turning on Commit mention linking guarantees every commit pushed to <code>main</code> has a valid work item link even when the author omits <code>#ID</code>.",
     "Bật Commit mention linking đảm bảo mọi commit đẩy lên <code>main</code> đều tự gắn được phiếu công việc hợp lệ ngay cả khi tác giả quên ghi <code>#ID</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Work item state reflects task completion rather than release status, so the environment's <code>Changes</code> and <code>Work items</code> tabs are the source of truth for what reached production; enforcing four-eyes also requires separating approvers and limiting who can edit environment checks (<code>Creator</code>, <code>User</code>, <code>Administrator</code>). The third option is a classic trap because the work item <code>Deployment</code> control only supports Classic release pipelines, not YAML stages.",
   "gtVi": "Trạng thái <code>Closed</code> trên Boards không đồng nghĩa đã lên production—tab <code>Changes</code> và <code>Work items</code> của environment mới là bằng chứng phát hành; giữ nguyên tắc bốn mắt cũng đòi hỏi nhóm duyệt riêng và siết ai được sửa check của environment. Phương án ba là bẫy quen thuộc vì mục <code>Deployment</code> trên form phiếu chỉ hỗ trợ Classic release pipeline chứ không hỗ trợ YAML."
  },
  {
   "ch": 8,
   "nguon": "azd-8-4-wiki-dashboard",
   "en": "On a multi-team Azure DevOps Delivery Plan, work item <code>#305</code> (assigned to <code>Iteration S11</code>) does not appear on the timeline at all, while <code>#306</code> (assigned to <code>Iteration S8</code> and also given a later <code>Target Date</code>) stretches past the end of <code>S8</code>. What explains both behaviors?",
   "vi": "Trên Delivery Plan nhiều đội của Azure DevOps, phiếu <code>#305</code> (đã gán <code>Iteration S11</code>) hoàn toàn không hiện trên lịch, còn phiếu <code>#306</code> (gán <code>Iteration S8</code> kèm thêm một <code>Target Date</code> muộn hơn) lại kéo dài quá ngày kết thúc của <code>S8</code>. Điều gì giải thích cả hai?",
   "pa": [
    [
     "<code>Iteration S11</code> is missing start/end dates so <code>#305</code> is hidden, and <code>Target Date</code> always overrides an iteration's end date for <code>#306</code>.",
     "<code>Iteration S11</code> chưa đặt ngày bắt đầu/kết thúc nên <code>#305</code> bị ẩn, còn <code>Target Date</code> luôn đè ngày kết thúc của iteration với <code>#306</code>."
    ],
    [
     "<code>#305</code> is hidden because Delivery Plans only display Epics, and <code>#306</code> stretches because a <code>Successor</code> link extends its end date automatically.",
     "<code>#305</code> bị ẩn vì Delivery Plan chỉ hiển thị Epic, còn <code>#306</code> kéo dài vì liên kết <code>Successor</code> tự động nối dài ngày kết thúc của nó."
    ],
    [
     "<code>#305</code> is hidden because <code>S11</code> belongs to another team's dashboard, and <code>#306</code> stretches because Delivery Plans ignore iterations once <code>Area Path</code> is set.",
     "<code>#305</code> bị ẩn vì <code>S11</code> nằm trên dashboard của đội khác, còn <code>#306</code> kéo dài vì Delivery Plan bỏ qua iteration khi đã có <code>Area Path</code>."
    ],
    [
     "<code>#305</code> is hidden because no <code>Predecessor</code> is linked to it, and <code>#306</code> stretches because <code>Target Date</code> is ignored only after a work item is <code>Closed</code>.",
     "<code>#305</code> bị ẩn vì chưa có liên kết <code>Predecessor</code> nào, còn <code>#306</code> kéo dài vì <code>Target Date</code> chỉ bị bỏ qua sau khi phiếu chuyển sang <code>Closed</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Delivery Plans require each iteration to have start and end dates (or explicit Start/Target dates on the item) before a work item renders on the calendar, explaining why <code>#305</code> disappears. Additionally, <code>Target Date</code> always overrides the iteration end date, so Microsoft advises against setting both on the same item; links like <code>Predecessor/Successor</code> draw dependency lines but never extend dates.",
   "gtVi": "Delivery Plan chỉ vẽ được phiếu khi iteration có ngày bắt đầu và kết thúc (hoặc phiếu có Start/Target Date), nên <code>S11</code> thiếu ngày làm <code>#305</code> biến mất khỏi lịch. Ngoài ra <code>Target Date</code> luôn đè ngày kết thúc của iteration nên tài liệu khuyên không dùng chung cả hai; phương án hai sai vì liên kết <code>Predecessor/Successor</code> chỉ vẽ đường phụ thuộc chứ không tự kéo dài lịch."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT2-A",
   "points": 4,
   "en": "<p>Write a Bash function <code>check_aks_upgrade</code> (compatible with bash 3.2 and bash 5, using only standard shell builtins plus POSIX <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>) that reads AKS node-pool upgrade specs from <code>stdin</code> and flags pools that will fail a rolling upgrade.</p><p><strong>Input format:</strong> Pipe-delimited lines with 9 fields:</p><pre><code>pool | cur_ver | tgt_ver | lts | vm_cnt | vcpu | max_surge | quota_vcpu | pdb</code></pre><ul><li>Trim leading and trailing spaces/tabs around every field.</li><li>Ignore empty/whitespace-only lines, lines starting with <code>#</code> (after trimming), header lines where the first field is <code>pool</code>, and malformed lines (defined strictly as field count != 9, or <code>vm_cnt &lt;= 0</code>, or <code>vcpu &lt;= 0</code>).</li><li>All 9-field non-header lines are guaranteed to have valid field formats: distinct non-empty <code>pool</code> names, <code>MAJOR.MINOR.PATCH</code> non-negative integer versions, <code>lts</code> strictly <code>yes</code> or <code>no</code>, integer <code>vm_cnt</code>/<code>vcpu</code>/<code>quota_vcpu</code>, non-negative integer or <code>N%</code> for <code>max_surge</code>, and <code>none</code> or <code>min_avail/replicas</code> (non-negative integers, <code>replicas &gt; 0</code>) for <code>pdb</code>.</li></ul><p><strong>Checks for each valid pool:</strong></p><ol><li><code>BAD_VER</code>: Versions have format <code>MAJOR.MINOR.PATCH</code>; compare each part numerically (e.g. <code>1.33.10 &gt; 1.33.9</code>). Flag <code>BAD_VER</code> if <code>tgt_major != cur_major</code> or if <code>tgt_ver &lt;= cur_ver</code>.</li><li><code>SKIP_MINOR</code>: Only when <code>BAD_VER</code> is not triggered: if <code>lts</code> is <code>no</code> and <code>tgt_minor - cur_minor &gt; 1</code>, flag <code>SKIP_MINOR</code> (non-LTS clusters cannot skip minor versions; <code>lts=yes</code> allows skipping).</li><li><code>QUOTA</code>: If <code>max_surge</code> ends with <code>%</code> (e.g. <code>33%</code>), compute <code>surge = ceil(vm_cnt * pct / 100)</code>; otherwise <code>surge</code> is the integer value of <code>max_surge</code>. Compute <code>peak = (vm_cnt + surge) * vcpu</code>. Flag <code>QUOTA</code> if <code>peak &gt; quota_vcpu</code>.</li><li><code>PDB_BLOCK</code>: <code>pdb</code> is either <code>none</code> or <code>min_avail/replicas</code>. If not <code>none</code> and <code>min_avail &gt;= replicas</code>, flag <code>PDB_BLOCK</code>.</li></ol><p><strong>Output format (ASCII only):</strong></p><ul><li>Print one line per valid pool, sorted by unique <code>pool</code> name with <code>LC_ALL=C sort</code>:<ul><li>No issues: <code>OK &lt;pool&gt; surge=&lt;surge&gt; peak=&lt;peak&gt;</code></li><li>One or more issues: <code>BLOCK &lt;pool&gt; surge=&lt;surge&gt; peak=&lt;peak&gt; reasons=&lt;r1,r2,...&gt;</code> with reasons in fixed order <code>BAD_VER,SKIP_MINOR,QUOTA,PDB_BLOCK</code>.</li></ul></li><li>Finish with one summary line: <code>SUMMARY ok=&lt;n_ok&gt; block=&lt;n_block&gt;</code>.</li></ul>",
   "vi": "<p>Viết hàm Bash <code>check_aks_upgrade</code> (chạy được trên bash 3.2 và bash 5, chỉ dùng lệnh chuẩn của shell và <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code> chuẩn POSIX) đọc bảng kế hoạch nâng cấp node pool AKS từ <code>stdin</code> và gắn cờ các pool sẽ lỗi khi nâng cấp cuốn chiếu.</p><p><strong>Định dạng đầu vào:</strong> Các dòng ngăn bằng dấu <code>|</code> gồm 9 cột:</p><pre><code>pool | cur_ver | tgt_ver | lts | vm_cnt | vcpu | max_surge | quota_vcpu | pdb</code></pre><ul><li>Cắt khoảng trắng/tab ở hai đầu mỗi cột.</li><li>Bỏ qua dòng trống, dòng bắt đầu bằng <code>#</code> (sau khi cắt khoảng trắng), dòng tiêu đề có cột đầu là <code>pool</code>, và dòng lỗi (chỉ gồm các dòng khác 9 cột, hoặc <code>vm_cnt &lt;= 0</code>, hoặc <code>vcpu &lt;= 0</code>).</li><li>Mọi dòng không phải tiêu đề đủ 9 cột đều đảm bảo đúng định dạng: tên <code>pool</code> khác rỗng và không trùng nhau, phiên bản <code>MAJOR.MINOR.PATCH</code> là các số nguyên không âm, <code>lts</code> chỉ là <code>yes</code> hoặc <code>no</code>, <code>vm_cnt</code>/<code>vcpu</code>/<code>quota_vcpu</code> là số nguyên, <code>max_surge</code> là số nguyên không âm hoặc <code>N%</code>, và <code>pdb</code> là <code>none</code> hoặc <code>min_avail/replicas</code> (số nguyên không âm, <code>replicas &gt; 0</code>).</li></ul><p><strong>Bốn kiểm tra cho mỗi pool hợp lệ:</strong></p><ol><li><code>BAD_VER</code>: Phiên bản dạng <code>MAJOR.MINOR.PATCH</code>; so sánh từng phần theo giá trị số (vd <code>1.33.10 &gt; 1.33.9</code>). Gắn <code>BAD_VER</code> nếu <code>tgt_major != cur_major</code> hoặc <code>tgt_ver &lt;= cur_ver</code>.</li><li><code>SKIP_MINOR</code>: Chỉ kiểm khi không dính <code>BAD_VER</code>: nếu <code>lts</code> là <code>no</code> và <code>tgt_minor - cur_minor &gt; 1</code> thì gắn <code>SKIP_MINOR</code> (cụm không-LTS không được nhảy cóc bản minor; <code>lts=yes</code> được phép).</li><li><code>QUOTA</code>: Nếu <code>max_surge</code> kết thúc bằng <code>%</code> (vd <code>33%</code>), tính <code>surge = ceil(vm_cnt * pct / 100)</code> (làm tròn lên); ngược lại lấy đúng số nguyên của <code>max_surge</code>. Tính <code>peak = (vm_cnt + surge) * vcpu</code>. Gắn <code>QUOTA</code> nếu <code>peak &gt; quota_vcpu</code>.</li><li><code>PDB_BLOCK</code>: <code>pdb</code> là <code>none</code> hoặc <code>min_avail/replicas</code>. Nếu khác <code>none</code> và <code>min_avail &gt;= replicas</code> thì gắn <code>PDB_BLOCK</code>.</li></ol><p><strong>Định dạng đầu ra (chỉ dùng ASCII):</strong></p><ul><li>In một dòng cho mỗi pool hợp lệ, sắp theo tên <code>pool</code> (không trùng) bằng <code>LC_ALL=C sort</code>:<ul><li>Đạt: <code>OK &lt;pool&gt; surge=&lt;surge&gt; peak=&lt;peak&gt;</code></li><li>Chặn: <code>BLOCK &lt;pool&gt; surge=&lt;surge&gt; peak=&lt;peak&gt; reasons=&lt;r1,r2,...&gt;</code> với lý do theo thứ tự cố định <code>BAD_VER,SKIP_MINOR,QUOTA,PDB_BLOCK</code>.</li></ul></li><li>Cuối cùng in một dòng tổng kết: <code>SUMMARY ok=&lt;n_ok&gt; block=&lt;n_block&gt;</code>.</li></ul>",
   "cho": "set -euo pipefail\n\nCLUSTER_PROD='\n# Production AKS cluster upgrade plan\npool       | cur_ver | tgt_ver | lts | vm_cnt | vcpu | max_surge | quota_vcpu | pdb\n\nuser-batch | 1.33.4  | 1.35.0  | no  | 10     | 2    | 33%       | 26         | 3/3\nuser-api   | 1.33.4  | 1.34.0  | no  | 10     | 2    | 33%       | 28         | 2/3\nuser-lts   | 1.32.1  | 1.34.0  | yes | 4      | 4    | 25%       | 20         | 1/2\nsystem     | 1.33.4  | 1.33.6  | no  | 3      | 2    | 1         | 8          | none\nbad-zero   | 1.33.4  | 1.34.0  | no  | 0      | 2    | 1         | 10         | none\nbroken-row | 1.33.4  | 1.34.0\n'\n\nCLUSTER_EDGE='\npool | cur_ver | tgt_ver | lts | vm_cnt | vcpu | max_surge | quota_vcpu | pdb\ndowngrade  | 1.34.2 | 1.33.9 | yes | 2 | 2 | 1   | 6  | 1/3\nsame-ver   | 1.34.2 | 1.34.2 | no  | 3 | 2 | 50% | 10 | 2/2\nsmall-pct  | 1.33.0 | 1.34.0 | no  | 1 | 4 | 10% | 6  | none\nzero-surge | 1.33.0 | 1.34.0 | no  | 4 | 2 | 0   | 8  | 1/4\n'\n\nCLUSTER_EMPTY='\n# Only comments and header\npool | cur_ver | tgt_ver | lts | vm_cnt | vcpu | max_surge | quota_vcpu | pdb\n'",
   "viet": "check_aks_upgrade() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== PROD ===\\n'\nprintf '%s\\n' \"$CLUSTER_PROD\" | check_aks_upgrade\nprintf '=== EDGE ===\\n'\nprintf '%s\\n' \"$CLUSTER_EDGE\" | check_aks_upgrade\nprintf '=== EMPTY ===\\n'\nprintf '%s\\n' \"$CLUSTER_EMPTY\" | check_aks_upgrade",
   "giai": "check_aks_upgrade() {\n  local raw lines summary\n  raw=\"$(awk -F'|' '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    {\n      line = trim($0)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      if (NF != 9) next\n      pool = trim($1)\n      if (pool == \"pool\") next\n      cur = trim($2)\n      tgt = trim($3)\n      lts = trim($4)\n      cnt = trim($5) + 0\n      vcpu = trim($6) + 0\n      ms = trim($7)\n      quota = trim($8) + 0\n      pdb = trim($9)\n      if (cnt <= 0 || vcpu <= 0) next\n\n      split(cur, cv, \".\")\n      split(tgt, tv, \".\")\n      cmaj = cv[1] + 0; cmin = cv[2] + 0; cpat = cv[3] + 0\n      tmaj = tv[1] + 0; tmin = tv[2] + 0; tpat = tv[3] + 0\n\n      reasons = \"\"\n      bad_ver = 0\n      if (tmaj != cmaj || tmin < cmin || (tmin == cmin && tpat <= cpat)) {\n        bad_ver = 1\n        reasons = \"BAD_VER\"\n      } else if (lts == \"no\" && tmin - cmin > 1) {\n        reasons = \"SKIP_MINOR\"\n      }\n\n      if (substr(ms, length(ms), 1) == \"%\") {\n        pct = substr(ms, 1, length(ms) - 1) + 0\n        surge = int((cnt * pct + 99) / 100)\n      } else {\n        surge = ms + 0\n      }\n      peak = (cnt + surge) * vcpu\n      if (peak > quota) {\n        reasons = (reasons == \"\" ? \"QUOTA\" : reasons \",QUOTA\")\n      }\n\n      if (pdb != \"none\") {\n        split(pdb, pp, \"/\")\n        pmin = pp[1] + 0\n        prep = pp[2] + 0\n        if (pmin >= prep) {\n          reasons = (reasons == \"\" ? \"PDB_BLOCK\" : reasons \",PDB_BLOCK\")\n        }\n      }\n\n      if (reasons == \"\") {\n        ok_cnt++\n        printf \"%s|OK %s surge=%d peak=%d\\n\", pool, pool, surge, peak\n      } else {\n        blk_cnt++\n        printf \"%s|BLOCK %s surge=%d peak=%d reasons=%s\\n\", pool, pool, surge, peak, reasons\n      }\n    }\n    END {\n      printf \"SUMMARY ok=%d block=%d\\n\", ok_cnt + 0, blk_cnt + 0\n    }\n  ')\"\n  lines=\"$(printf '%s\\n' \"$raw\" | grep -v '^SUMMARY ' | LC_ALL=C sort -t '|' -k1,1 | cut -d '|' -f2- || true)\"\n  summary=\"$(printf '%s\\n' \"$raw\" | grep '^SUMMARY ')\"\n  if [ -n \"$lines\" ]; then\n    printf '%s\\n' \"$lines\"\n  fi\n  printf '%s\\n' \"$summary\"\n}",
   "rubric": [
    [
     "parse",
     "Trim fields and skip comments, headers, blank, and malformed lines",
     "Cắt khoảng trắng và bỏ qua chú thích, tiêu đề, dòng trống và dòng lỗi",
     1
    ],
    [
     "version",
     "Enforce upward version validation and non-LTS vs LTS minor-skip rule",
     "Kiểm phiên bản tăng dần và luật không nhảy cóc minor cho cụm không-LTS",
     1
    ],
    [
     "surge_quota",
     "Compute ceiling percentage surge and peak vCPU against quota",
     "Tính surge làm tròn lên theo phần trăm và so đỉnh vCPU với hạn mức",
     1
    ],
    [
     "pdb_format",
     "Detect PDB drain deadlock and format sorted output with summary",
     "Phát hiện kẹt drain do PDB và xuất đúng định dạng đã sắp xếp kèm tổng kết",
     1
    ]
   ],
   "sai": [
    [
     "floor_percent_surge",
     "surge = int((cnt * pct + 99) / 100)",
     "surge = int((cnt * pct) / 100)"
    ],
    [
     "ignore_lts_flag",
     "else if (lts == \"no\" && tmin - cmin > 1)",
     "else if (tmin - cmin > 1)"
    ],
    [
     "strict_pdb_gt",
     "if (pmin >= prep)",
     "if (pmin > prep)"
    ],
    [
     "quota_ge_bug",
     "if (peak > quota)",
     "if (peak >= quota)"
    ],
    [
     "omit_surge_in_peak",
     "peak = (cnt + surge) * vcpu",
     "peak = cnt * vcpu"
    ]
   ],
   "dung": [
    [
     "modulo_ceiling_surge",
     "surge = int((cnt * pct + 99) / 100)",
     "surge = ((cnt * pct) % 100 == 0) ? int((cnt * pct) / 100) : int((cnt * pct) / 100) + 1"
    ]
   ],
   "ket_qua": "=== PROD ===\nOK system surge=1 peak=8\nOK user-api surge=4 peak=28\nBLOCK user-batch surge=4 peak=28 reasons=SKIP_MINOR,QUOTA,PDB_BLOCK\nOK user-lts surge=1 peak=20\nSUMMARY ok=3 block=1\n=== EDGE ===\nBLOCK downgrade surge=1 peak=6 reasons=BAD_VER\nBLOCK same-ver surge=2 peak=10 reasons=BAD_VER,PDB_BLOCK\nBLOCK small-pct surge=1 peak=8 reasons=QUOTA\nOK zero-surge surge=0 peak=8\nSUMMARY ok=1 block=3\n=== EMPTY ===\nSUMMARY ok=0 block=0"
  },
  {
   "id": "PT2-B",
   "points": 4,
   "en": "<p>Write a Bash function <code>audit_release</code> (compatible with bash 3.2 and bash 5, using only standard shell builtins plus POSIX <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code>) that audits a production deployment bundle from <code>stdin</code> for Azure Boards/Repos traceability violations.</p><p><strong>Input format:</strong> Pipe-delimited records (trim spaces/tabs around every field; ignore blank lines and lines starting with <code>#</code>):</p><ul><li><code>WI | wi_id | state</code> — work item ID (digits) and state (e.g., <code>Active</code>, <code>Closed</code>).</li><li><code>PR | pr_id | author | approvers_csv | bypass</code> — pull request author, comma-separated approvers (or <code>none</code>), and <code>bypass</code> (<code>yes</code>/<code>no</code>).</li><li><code>COMMIT | sha | pr_id | author | message</code> — commit included in this deployment batch.</li><li><code>DEPLOY | run_id | env | approver</code> — deployment run metadata (exactly one per input).</li></ul><p><strong>Input guarantees:</strong> Every non-blank, non-comment line is one of the four record types above with exact column count; field values (including <code>message</code>) contain no <code>|</code>; IDs (<code>wi_id</code>, <code>pr_id</code>, <code>sha</code>) are unique within their record type; and every <code>COMMIT</code>'s <code>pr_id</code> references an existing <code>PR</code> record.</p><p><strong>Audit checks:</strong></p><ol><li><strong>Commit work items:</strong> A reference is <code>#</code> followed by one or more digits (e.g., <code>#101</code>); compare IDs as exact strings (do not strip leading zeros). If a commit message has no reference, emit <code>FINDING NO_WI commit=&lt;sha&gt;</code>. For each distinct referenced ID within that commit not found in <code>WI</code> records, emit <code>FINDING BAD_WI commit=&lt;sha&gt; wi=&lt;id&gt;</code>. Valid references mark that work item as deployed.</li><li><strong>PR policies:</strong> Inspect only distinct PRs referenced by commits in this batch. If <code>bypass</code> is <code>yes</code>, emit <code>FINDING BYPASS pr=&lt;pr_id&gt;</code>. Split <code>approvers_csv</code> by <code>,</code>, trim names, ignore empty/<code>none</code>, and deduplicate per PR. If the PR <code>author</code> appears among approvers, emit <code>FINDING SELF_APPROVE pr=&lt;pr_id&gt; user=&lt;author&gt;</code> and do not count them as a valid approval. If valid approvals &lt; 2, emit <code>FINDING LOW_APPROVAL pr=&lt;pr_id&gt; have=&lt;n&gt; need=2</code>.</li><li><strong>Four-eyes deploy approval:</strong> If the <code>DEPLOY</code> <code>approver</code> is also the <code>author</code> of any commit in this batch, emit once <code>FINDING SELF_DEPLOY_APPROVE run=&lt;run_id&gt; user=&lt;approver&gt;</code>.</li><li><strong>Closed but undeployed:</strong> For each <code>WI</code> with state <code>Closed</code> that was not referenced by any commit in this batch, emit <code>FINDING CLOSED_UNDEPLOYED wi=&lt;wi_id&gt;</code>.</li></ol><p><strong>Output format (ASCII only):</strong></p><ul><li>Print all <code>FINDING ...</code> lines sorted with <code>LC_ALL=C sort</code> (none if 0 findings).</li><li>End with: <code>RESULT run=&lt;run_id&gt; env=&lt;env&gt; status=&lt;PASS|FAIL&gt; findings=&lt;count&gt;</code> (<code>PASS</code> when count is 0, else <code>FAIL</code>).</li></ul>",
   "vi": "<p>Viết hàm Bash <code>audit_release</code> (chạy được trên bash 3.2 và bash 5, chỉ dùng lệnh chuẩn của shell và <code>awk</code>/<code>sed</code>/<code>grep</code>/<code>sort</code>/<code>cut</code>/<code>tr</code> chuẩn POSIX) để kiểm toán một lô triển khai production đọc từ <code>stdin</code> theo các quy tắc truy vết của Azure Boards và Repos.</p><p><strong>Định dạng đầu vào:</strong> Các dòng ngăn bằng dấu <code>|</code> (cắt khoảng trắng/tab ở hai đầu mỗi cột; bỏ qua dòng trống và dòng bắt đầu bằng <code>#</code>):</p><ul><li><code>WI | wi_id | state</code> — mã phiếu công việc (chữ số) và trạng thái (vd <code>Active</code>, <code>Closed</code>).</li><li><code>PR | pr_id | author | approvers_csv | bypass</code> — tác giả PR, danh sách người duyệt ngăn bởi dấu phẩy (hoặc <code>none</code>), và <code>bypass</code> (<code>yes</code>/<code>no</code>).</li><li><code>COMMIT | sha | pr_id | author | message</code> — commit nằm trong lô triển khai này.</li><li><code>DEPLOY | run_id | env | approver</code> — thông tin lần chạy deploy (đúng một dòng mỗi đầu vào).</li></ul><p><strong>Đảm bảo đầu vào:</strong> Mọi dòng không trống, không chú thích đều thuộc một trong bốn loại bản ghi trên với đúng số cột; giá trị cột (kể cả <code>message</code>) không chứa dấu <code>|</code>; mã (<code>wi_id</code>, <code>pr_id</code>, <code>sha</code>) không trùng trong cùng loại bản ghi; và mọi <code>pr_id</code> của <code>COMMIT</code> đều có dòng <code>PR</code> tương ứng.</p><p><strong>Bốn kiểm tra:</strong></p><ol><li><strong>Phiếu trong commit:</strong> Mã tham chiếu có dạng <code>#</code> theo sau bởi một hay nhiều chữ số (vd <code>#101</code>); so khớp mã theo đúng chuỗi ký tự (không bỏ số 0 đứng đầu). Nếu thông điệp commit không có mã nào, in <code>FINDING NO_WI commit=&lt;sha&gt;</code>. Với mỗi mã phân biệt trong commit đó không tồn tại trong bảng <code>WI</code>, in <code>FINDING BAD_WI commit=&lt;sha&gt; wi=&lt;id&gt;</code>. Mã hợp lệ đánh dấu phiếu đó đã được triển khai.</li><li><strong>Chính sách PR:</strong> Chỉ kiểm các PR phân biệt có commit trong lô này. Nếu <code>bypass</code> là <code>yes</code>, in <code>FINDING BYPASS pr=&lt;pr_id&gt;</code>. Tách <code>approvers_csv</code> theo dấu <code>,</code>, cắt khoảng trắng, bỏ chuỗi rỗng/<code>none</code> và lọc trùng theo PR. Nếu <code>author</code> của PR nằm trong danh sách người duyệt, in <code>FINDING SELF_APPROVE pr=&lt;pr_id&gt; user=&lt;author&gt;</code> và không tính phiếu này. Nếu số phiếu duyệt hợp lệ &lt; 2, in <code>FINDING LOW_APPROVAL pr=&lt;pr_id&gt; have=&lt;n&gt; need=2</code>.</li><li><strong>Nguyên tắc bốn mắt khi duyệt deploy:</strong> Nếu <code>approver</code> của <code>DEPLOY</code> trùng <code>author</code> của bất kỳ commit nào trong lô, in một lần <code>FINDING SELF_DEPLOY_APPROVE run=&lt;run_id&gt; user=&lt;approver&gt;</code>.</li><li><strong>Phiếu Closed nhưng chưa triển khai:</strong> Với mỗi <code>WI</code> có trạng thái <code>Closed</code> không được commit nào trong lô tham chiếu, in <code>FINDING CLOSED_UNDEPLOYED wi=&lt;wi_id&gt;</code>.</li></ol><p><strong>Định dạng đầu ra (chỉ dùng ASCII):</strong></p><ul><li>In mọi dòng <code>FINDING ...</code> đã sắp xếp bằng <code>LC_ALL=C sort</code> (không in nếu có 0 phát hiện).</li><li>Cuối cùng in: <code>RESULT run=&lt;run_id&gt; env=&lt;env&gt; status=&lt;PASS|FAIL&gt; findings=&lt;count&gt;</code> (<code>PASS</code> khi count là 0, ngược lại <code>FAIL</code>).</li></ul>",
   "cho": "set -euo pipefail\n\nRELEASE_CLEAN='\n# Clean production release\nWI | 101 | Closed\nWI | 102 | Closed\nWI | 105 | Active\n\nPR | 11 | linh | minh, ha | no\nPR | 12 | minh | linh, ha | no\nPR | 99 | an   | none     | yes\n\nCOMMIT | a1b2c01 | 11 | linh | Add room booking #101\nCOMMIT | b3c4d02 | 12 | minh | Cancel booking #102\nDEPLOY | 201 | labflow-prod | ha\n'\n\nRELEASE_VIOLATIONS='\n# Release with multiple audit findings\nWI | 103 | Closed\nWI | 104 | Closed\nWI | 106 | Active\n\nPR | 13 | cuong | cuong, minh, minh | no\nPR | 14 | cuong | none              | yes\n\nCOMMIT | c5d6e04 | 13 | cuong | Fix overlap #103 #999\nCOMMIT | d7e8f05 | 14 | cuong | tweak cors config\nDEPLOY | 207 | labflow-prod | cuong\n'\n\nRELEASE_EDGE='\n# Duplicate tags and multi-commit PR\nWI | 201 | Closed\nWI | 202 | Closed\nPR | 20 | an | binh, chi | no\nCOMMIT | e111111 | 20 | an | Part 1 #201 #201\nCOMMIT | e222222 | 20 | an | Part 2 #202 #888 #888\nDEPLOY | 305 | labflow-staging | lan\n'",
   "viet": "audit_release() {\n  # write your solution here\n  :\n}",
   "chay": "printf '=== CLEAN ===\\n'\nprintf '%s\\n' \"$RELEASE_CLEAN\" | audit_release\nprintf '=== VIOLATIONS ===\\n'\nprintf '%s\\n' \"$RELEASE_VIOLATIONS\" | audit_release\nprintf '=== EDGE ===\\n'\nprintf '%s\\n' \"$RELEASE_EDGE\" | audit_release",
   "giai": "audit_release() {\n  local raw findings summary\n  raw=\"$(awk -F'|' '\n    function trim(s) {\n      sub(/^[ \\t\\r]+/, \"\", s)\n      sub(/[ \\t\\r]+$/, \"\", s)\n      return s\n    }\n    function add_finding(msg) {\n      f_cnt++\n      printf \"FINDING %s\\n\", msg\n    }\n    {\n      line = trim($0)\n      if (line == \"\" || substr(line, 1, 1) == \"#\") next\n      kind = trim($1)\n      if (kind == \"WI\") {\n        id = trim($2)\n        wi_exists[id] = 1\n        wi_state[id] = trim($3)\n      } else if (kind == \"PR\") {\n        pid = trim($2)\n        pr_author[pid] = trim($3)\n        pr_approvers[pid] = trim($4)\n        pr_bypass[pid] = trim($5)\n      } else if (kind == \"COMMIT\") {\n        c_cnt++\n        c_sha[c_cnt] = trim($2)\n        c_pr[c_cnt] = trim($3)\n        c_auth[c_cnt] = trim($4)\n        c_msg[c_cnt] = trim($5)\n      } else if (kind == \"DEPLOY\") {\n        run_id = trim($2)\n        env_name = trim($3)\n        dep_approver = trim($4)\n      }\n    }\n    END {\n      f_cnt = 0\n      for (i = 1; i <= c_cnt; i++) {\n        sha = c_sha[i]\n        batch_pr[c_pr[i]] = 1\n        batch_author[c_auth[i]] = 1\n        rest = c_msg[i]\n        found = 0\n        while (match(rest, /#[0-9]+/)) {\n          wid = substr(rest, RSTART + 1, RLENGTH - 1)\n          found = 1\n          if (wid in wi_exists) {\n            wi_deployed[wid] = 1\n          } else if (!((sha SUBSEP wid) in seen_bad)) {\n            seen_bad[sha SUBSEP wid] = 1\n            add_finding(\"BAD_WI commit=\" sha \" wi=\" wid)\n          }\n          rest = substr(rest, RSTART + RLENGTH)\n        }\n        if (!found) {\n          add_finding(\"NO_WI commit=\" sha)\n        }\n      }\n\n      for (pid in batch_pr) {\n        if (pr_bypass[pid] == \"yes\") {\n          add_finding(\"BYPASS pr=\" pid)\n        }\n        auth = pr_author[pid]\n        n = split(pr_approvers[pid], arr, \",\")\n        valid = 0\n        self_hit = 0\n        delete seen_u\n        for (j = 1; j <= n; j++) {\n          u = trim(arr[j])\n          if (u == \"\" || u == \"none\" || (u in seen_u)) continue\n          seen_u[u] = 1\n          if (u == auth) {\n            self_hit = 1\n          } else {\n            valid++\n          }\n        }\n        if (self_hit) {\n          add_finding(\"SELF_APPROVE pr=\" pid \" user=\" auth)\n        }\n        if (valid < 2) {\n          add_finding(\"LOW_APPROVAL pr=\" pid \" have=\" valid \" need=2\")\n        }\n      }\n\n      if (dep_approver in batch_author) {\n        add_finding(\"SELF_DEPLOY_APPROVE run=\" run_id \" user=\" dep_approver)\n      }\n\n      for (wid in wi_exists) {\n        if (wi_state[wid] == \"Closed\" && !(wid in wi_deployed)) {\n          add_finding(\"CLOSED_UNDEPLOYED wi=\" wid)\n        }\n      }\n\n      st = (f_cnt == 0 ? \"PASS\" : \"FAIL\")\n      printf \"RESULT run=%s env=%s status=%s findings=%d\\n\", run_id, env_name, st, f_cnt\n    }\n  ')\"\n  findings=\"$(printf '%s\\n' \"$raw\" | grep '^FINDING ' | LC_ALL=C sort || true)\"\n  summary=\"$(printf '%s\\n' \"$raw\" | grep '^RESULT ')\"\n  if [ -n \"$findings\" ]; then\n    printf '%s\\n' \"$findings\"\n  fi\n  printf '%s\\n' \"$summary\"\n}",
   "rubric": [
    [
     "wi_scan",
     "Extract all #ID commit tags, flag missing or invalid work items without duplicates",
     "Tách mọi mã #ID trong commit, gắn cờ thiếu phiếu hoặc mã không tồn tại không trùng",
     1
    ],
    [
     "pr_policy",
     "Audit only batch PRs for bypass, self-approval, deduplication, and minimum 2 approvals",
     "Kiểm đúng các PR thuộc lô về bypass, tự duyệt, lọc trùng và tối thiểu 2 phiếu duyệt",
     1
    ],
    [
     "four_eyes",
     "Detect four-eyes deploy approval violations and Closed undeployed work items",
     "Phát hiện vi phạm bốn mắt khi duyệt deploy và phiếu Closed chưa lên production",
     1
    ],
    [
     "format",
     "Sort findings with LC_ALL=C and emit accurate RESULT summary line",
     "Sắp xếp phát hiện bằng LC_ALL=C và in đúng dòng tổng kết RESULT",
     1
    ]
   ],
   "sai": [
    [
     "only_first_wi_tag",
     "while (match(rest, /#[0-9]+/)) {",
     "if (match(rest, /#[0-9]+/)) {"
    ],
    [
     "count_self_approval",
     "if (u == auth) {\n            self_hit = 1\n          } else {\n            valid++\n          }",
     "if (u == auth) {\n            self_hit = 1\n          }\n          valid++"
    ],
    [
     "no_dedup_approvers",
     "if (u == \"\" || u == \"none\" || (u in seen_u)) continue",
     "if (u == \"\" || u == \"none\") continue"
    ],
    [
     "audit_all_prs",
     "for (pid in batch_pr) {",
     "for (pid in pr_author) {"
    ],
    [
     "flag_active_undeployed",
     "if (wi_state[wid] == \"Closed\" && !(wid in wi_deployed)) {",
     "if (!(wid in wi_deployed)) {"
    ]
   ],
   "dung": [
    [
     "split_hash_scan",
     "        rest = c_msg[i]\n        found = 0\n        while (match(rest, /#[0-9]+/)) {\n          wid = substr(rest, RSTART + 1, RLENGTH - 1)\n          found = 1\n          if (wid in wi_exists) {\n            wi_deployed[wid] = 1\n          } else if (!((sha SUBSEP wid) in seen_bad)) {\n            seen_bad[sha SUBSEP wid] = 1\n            add_finding(\"BAD_WI commit=\" sha \" wi=\" wid)\n          }\n          rest = substr(rest, RSTART + RLENGTH)\n        }",
     "        found = 0\n        np = split(c_msg[i], parts, \"#\")\n        for (k = 2; k <= np; k++) {\n          if (match(parts[k], /^[0-9]+/)) {\n            wid = substr(parts[k], 1, RLENGTH)\n            found = 1\n            if (wid in wi_exists) {\n              wi_deployed[wid] = 1\n            } else if (!((sha SUBSEP wid) in seen_bad)) {\n              seen_bad[sha SUBSEP wid] = 1\n              add_finding(\"BAD_WI commit=\" sha \" wi=\" wid)\n            }\n          }\n        }"
    ]
   ],
   "ket_qua": "=== CLEAN ===\nRESULT run=201 env=labflow-prod status=PASS findings=0\n=== VIOLATIONS ===\nFINDING BAD_WI commit=c5d6e04 wi=999\nFINDING BYPASS pr=14\nFINDING CLOSED_UNDEPLOYED wi=104\nFINDING LOW_APPROVAL pr=13 have=1 need=2\nFINDING LOW_APPROVAL pr=14 have=0 need=2\nFINDING NO_WI commit=d7e8f05\nFINDING SELF_APPROVE pr=13 user=cuong\nFINDING SELF_DEPLOY_APPROVE run=207 user=cuong\nRESULT run=207 env=labflow-prod status=FAIL findings=8\n=== EDGE ===\nFINDING BAD_WI commit=e222222 wi=888\nRESULT run=305 env=labflow-staging status=FAIL findings=1"
  }
 ]
});
