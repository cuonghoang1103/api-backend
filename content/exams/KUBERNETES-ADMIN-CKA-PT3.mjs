/**
 * Kubernetes Administration (CKA): đề PT3. Soạn 25/12/2026 từ bài học của khoá (chương 9 tới 13), mọi lời giải mẫu chạy thật, có lượt giải độc lập không thấy đáp án.
 * Đáp án đúng viết ĐẦU TIÊN, khoaExam() xáo theo nội dung. `sai` = bài làm sai mẫu phải ra output khác, `dung` = cách đúng khác phải ra output như lời giải.
 * Seed: node scripts/academy-seed-exam.mjs --file ./content/exams/KUBERNETES-ADMIN-CKA-PT3.mjs --apply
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
 "thuTu": 3,
 "ma": "PT3",
 "tu": 9,
 "den": 13,
 "tenEn": "Storage, Cluster Troubleshooting, Extensions, CKA Prep & Capstone Ops",
 "tenVi": "Lưu trữ, gỡ lỗi cụm, mở rộng cụm, luyện thi CKA và vận hành tổng hợp",
 "moTaEn": "Assesses practical Kubernetes administration across CSI storage, PV/PVC lifecycle, volume expansion, snapshots, layered cluster troubleshooting, Helm/Kustomize add-ons, CRDs, admission control, and exam-ready operations. Includes two Bash automation tasks for auditing storage bindings and cluster extensions before upgrades.",
 "moTaVi": "Đánh giá kỹ năng quản trị Kubernetes thực chiến qua lưu trữ CSI, vòng đời PV/PVC, mở rộng và snapshot volume, gỡ lỗi cụm theo tầng, add-on Helm/Kustomize, CRD, kiểm soát admission, kỹ thuật thi CKA và vận hành bàn giao. Đề có hai bài lập trình Bash kiểm kê gắn lưu trữ và kiểm soát add-on, webhook, CRD trước khi nâng cấp cụm.",
 "cau": [
  {
   "ch": 9,
   "nguon": "cka-9-1-storageclass-csi",
   "en": "<p>A Pod scheduled onto GPU worker <code>w3</code> (which carries taint <code>gpu=true:NoSchedule</code>) stays in <code>ContainerCreating</code>. Its PVC is already <code>Bound</code>, and Pods using the same StorageClass run normally on <code>w1</code> and <code>w2</code>. Running <code>kubectl describe pod</code> shows:</p><pre><code>Warning  FailedMount  MountVolume.SetUp failed for volume \"pvc-8a2f\": driver name block.csi.example.com not found in the list of registered CSI drivers</code></pre><p>What is the most likely cause and fix?</p>",
   "vi": "<p>Một Pod được xếp lên worker GPU <code>w3</code> (có taint <code>gpu=true:NoSchedule</code>) bị kẹt ở <code>ContainerCreating</code>. PVC của nó đã <code>Bound</code>, còn các Pod dùng cùng StorageClass chạy bình thường trên <code>w1</code> và <code>w2</code>. Chạy <code>kubectl describe pod</code> thấy:</p><pre><code>Warning  FailedMount  MountVolume.SetUp failed for volume \"pvc-8a2f\": driver name block.csi.example.com not found in the list of registered CSI drivers</code></pre><p>Nguyên nhân khả dĩ nhất và cách sửa là gì?</p>",
   "pa": [
    [
     "The CSI node plugin DaemonSet lacks a toleration for <code>w3</code>, so no node plugin registered with <code>kubelet</code> there; add the toleration.",
     "DaemonSet nửa node của CSI thiếu toleration cho taint của <code>w3</code> nên chưa đăng ký driver với <code>kubelet</code>; hãy thêm toleration."
    ],
    [
     "The CSI controller Deployment crashed and stopped creating <code>VolumeAttachment</code> objects for <code>w3</code>; restart the controller Pods.",
     "Deployment nửa controller của CSI bị sập và ngừng tạo đối tượng <code>VolumeAttachment</code> cho <code>w3</code>; hãy khởi động lại các Pod controller."
    ],
    [
     "The StorageClass uses <code>Immediate</code> binding and created the volume in the wrong zone; recreate the class with <code>WaitForFirstConsumer</code>.",
     "StorageClass đang dùng <code>Immediate</code> nên tạo ổ đĩa sai zone so với <code>w3</code>; hãy tạo lại StorageClass với chế độ <code>WaitForFirstConsumer</code>."
    ],
    [
     "The <code>CSIDriver</code> object sets <code>attachRequired: false</code>, blocking <code>kubelet</code> on tainted workers; patch <code>attachRequired</code> to <code>true</code>.",
     "Đối tượng <code>CSIDriver</code> đặt <code>attachRequired: false</code> nên chặn <code>kubelet</code> trên node có taint; hãy patch <code>attachRequired</code> sang <code>true</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "A CSI driver has two halves: the controller handles provisioning and attaching (<code>FailedAttachVolume</code>), while the node DaemonSet registers with <code>kubelet</code> and mounts volumes (<code>FailedMount</code>). Because the PVC is already Bound and other workers mount fine, <code>w3</code>'s taint is blocking the CSI node DaemonSet Pod; restarting the controller Deployment will not fix a missing node plugin on <code>w3</code>.",
   "gtVi": "Driver CSI gồm hai nửa: nửa controller lo cấp ổ và gắn vào node (<code>FailedAttachVolume</code>), còn nửa node chạy dạng DaemonSet lo đăng ký với <code>kubelet</code> và mount vào Pod (<code>FailedMount</code>). Vì PVC đã Bound và các worker khác vẫn mount bình thường, taint của <code>w3</code> đang chặn Pod nửa node của CSI; khởi động lại Deployment controller sẽ không giúp <code>kubelet</code> trên <code>w3</code> có driver."
  },
  {
   "ch": 9,
   "nguon": "cka-9-1-storageclass-csi",
   "en": "<p>An admin deploys a maintenance Pod using a PVC whose StorageClass sets <code>volumeBindingMode: WaitForFirstConsumer</code>, and pins the Pod directly with <code>spec.nodeName</code>:</p><pre><code>spec:\n  nodeName: w2\n  volumes:\n    - name: data\n      persistentVolumeClaim:\n        claimName: audit-buf</code></pre><p>Ten minutes later, <code>audit-buf</code> is still <code>Pending</code> even though <code>w2</code> is <code>Ready</code> and the CSI controller is healthy. Why, and how do you fix it?</p>",
   "vi": "<p>Một quản trị viên tạo Pod bảo trì dùng PVC thuộc StorageClass có <code>volumeBindingMode: WaitForFirstConsumer</code> và ghim cứng Pod bằng <code>spec.nodeName</code>:</p><pre><code>spec:\n  nodeName: w2\n  volumes:\n    - name: data\n      persistentVolumeClaim:\n        claimName: audit-buf</code></pre><p>Mười phút sau, <code>audit-buf</code> vẫn <code>Pending</code> dù <code>w2</code> đang <code>Ready</code> và controller CSI khoẻ. Vì sao và sửa thế nào?</p>",
   "pa": [
    [
     "Setting <code>spec.nodeName</code> bypasses <code>kube-scheduler</code>, so no selected node is passed to the provisioner; use <code>nodeSelector</code> or <code>nodeAffinity</code> instead.",
     "Ghi <code>spec.nodeName</code> bỏ qua <code>kube-scheduler</code> nên provisioner không nhận được node đã chọn; hãy dùng <code>nodeSelector</code> hoặc <code>nodeAffinity</code>."
    ],
    [
     "The <code>WaitForFirstConsumer</code> mode waits for at least two Pods to reference the same PVC before provisioning; create a second replica on <code>w2</code>.",
     "Chế độ <code>WaitForFirstConsumer</code> đợi tối thiểu hai Pod cùng tham chiếu tới PVC mới cấp phát ổ; hãy chạy thêm một bản sao nữa trên <code>w2</code>."
    ],
    [
     "A StorageClass with <code>WaitForFirstConsumer</code> cannot serve pinned Pods; run <code>kubectl patch sc</code> to switch <code>volumeBindingMode</code> to <code>Immediate</code>.",
     "StorageClass bật <code>WaitForFirstConsumer</code> không dùng được cho Pod ghim node; hãy chạy <code>kubectl patch sc</code> đổi <code>volumeBindingMode</code> sang <code>Immediate</code>."
    ],
    [
     "Setting <code>spec.nodeName</code> forces static provisioning only; remove <code>storageClassName</code> from the PVC and create a <code>VolumeAttachment</code> manually.",
     "Ghi <code>spec.nodeName</code> ép cụm chuyển sang cấp phát tĩnh hoàn toàn; hãy xoá <code>storageClassName</code> trên PVC và tự tạo <code>VolumeAttachment</code> bằng tay."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>WaitForFirstConsumer</code>, <code>kube-scheduler</code> chooses a node and annotates the PVC so the provisioner creates the volume in the matching topology. Setting <code>spec.nodeName</code> bypasses the scheduler, leaving the PVC permanently <code>Pending</code>; moreover, <code>volumeBindingMode</code> on an existing StorageClass is immutable so patching it fails.",
   "gtVi": "Với <code>WaitForFirstConsumer</code>, <code>kube-scheduler</code> phải chọn node trước rồi báo cho provisioner tạo ổ đĩa đúng vị trí. Ghi thẳng <code>spec.nodeName</code> bỏ qua scheduler nên PVC kẹt <code>Pending</code> mãi; ngoài ra <code>volumeBindingMode</code> của StorageClass là trường bất biến nên không thể dùng <code>kubectl patch sc</code> để đổi."
  },
  {
   "ch": 9,
   "nguon": "cka-9-2-pv-thu-cong",
   "en": "<p>A single-writer batch workload mounts a CSI-backed PVC configured with <code>accessModes: [\"ReadWriteOnce\"]</code>. During a spike, two Pods (<code>writer-a</code> and <code>writer-b</code>) referencing the same PVC get scheduled onto the same worker <code>w1</code> and corrupt the data file. Why did Kubernetes allow both Pods to mount it, and what enforces strictly one Pod cluster-wide?</p>",
   "vi": "<p>Một tác vụ chỉ cho phép một tiến trình ghi dùng PVC chạy trên driver CSI với <code>accessModes: [\"ReadWriteOnce\"]</code>. Lúc cao điểm, hai Pod (<code>writer-a</code> và <code>writer-b</code>) trỏ cùng PVC đó đều được xếp lên worker <code>w1</code> và làm hỏng tệp dữ liệu. Vì sao Kubernetes cho cả hai Pod cùng mount, và đổi thế nào để ép đúng một Pod trên cả cụm?</p>",
   "pa": [
    [
     "<code>ReadWriteOnce</code> limits mounting to a single node, not a single Pod, so co-located Pods on <code>w1</code> share it; recreate the PVC with <code>ReadWriteOncePod</code>.",
     "<code>ReadWriteOnce</code> chỉ giới hạn ở một node chứ không phải một Pod nên các Pod cùng trên <code>w1</code> vẫn dùng chung; hãy tạo lại PVC với <code>ReadWriteOncePod</code>."
    ],
    [
     "<code>ReadWriteOnce</code> only blocks multiple Pods when <code>volumeMode: Block</code> is used; patch the PVC to switch <code>volumeMode</code> from <code>Filesystem</code> to <code>Block</code>.",
     "<code>ReadWriteOnce</code> chỉ chặn nhiều Pod ghi đồng thời khi bật <code>volumeMode: Block</code>; hãy patch PVC để đổi <code>volumeMode</code> từ <code>Filesystem</code> sang <code>Block</code>."
    ],
    [
     "The scheduler ignores <code>ReadWriteOnce</code> whenever the PV has <code>persistentVolumeReclaimPolicy: Retain</code>; patch the PV reclaim policy to <code>Delete</code>.",
     "Bộ lập lịch bỏ qua kiểm tra <code>ReadWriteOnce</code> khi PV đặt <code>persistentVolumeReclaimPolicy: Retain</code>; hãy patch chính sách thu hồi của PV sang <code>Delete</code>."
    ],
    [
     "Both Pods mounted the PVC because the StorageClass uses <code>Immediate</code> binding; recreate the StorageClass using <code>WaitForFirstConsumer</code> instead.",
     "Cả hai Pod cùng mount được PVC vì StorageClass đang dùng chế độ gắn <code>Immediate</code>; hãy tạo lại StorageClass bằng <code>WaitForFirstConsumer</code> để chặn."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>ReadWriteOnce</code> (RWO) means read-write by a single <em>node</em>, so multiple Pods scheduled on the same node can mount the volume simultaneously. To restrict access to strictly one Pod across the entire cluster (enforced by the scheduler on CSI volumes), you must use <code>ReadWriteOncePod</code> (RWOP); changing <code>volumeMode</code> or reclaim policy does not enforce single-Pod exclusivity.",
   "gtVi": "<code>ReadWriteOnce</code> (RWO) nghĩa là đọc-ghi bởi một <em>node</em>, nên nhiều Pod cùng nằm trên một node vẫn mount và ghi chung vào ổ đĩa đó được. Muốn ép chỉ đúng một Pod trên cả cụm (được scheduler chặn từ đầu trên volume CSI), phải dùng <code>ReadWriteOncePod</code> (RWOP); đổi <code>volumeMode</code> hay <code>reclaimPolicy</code> không tạo ra ràng buộc một Pod."
  },
  {
   "ch": 9,
   "nguon": "cka-9-3-mo-rong-snapshot",
   "en": "<p>You patch an unused PVC <code>reports-pvc</code> (on an <code>ext4</code> CSI StorageClass with <code>allowVolumeExpansion: true</code>) from <code>10Gi</code> to <code>20Gi</code>. Five minutes later, <code>kubectl get pvc</code> still shows <code>CAPACITY 10Gi</code>, and <code>kubectl describe pvc reports-pvc</code> reports:</p><pre><code>Conditions:\n  Type                     Status  Message\n  FileSystemResizePending  True    Waiting for user to (re-)start a pod to finish file system resize of volume on node.</code></pre><p>What is happening, and what should you do next?</p>",
   "vi": "<p>Bạn patch một PVC đang chưa có Pod dùng là <code>reports-pvc</code> (hệ tệp <code>ext4</code>, StorageClass CSI đã bật <code>allowVolumeExpansion: true</code>) từ <code>10Gi</code> lên <code>20Gi</code>. Năm phút sau, <code>kubectl get pvc</code> vẫn hiện <code>CAPACITY 10Gi</code>, và <code>kubectl describe pvc reports-pvc</code> báo:</p><pre><code>Conditions:\n  Type                     Status  Message\n  FileSystemResizePending  True    Waiting for user to (re-)start a pod to finish file system resize of volume on node.</code></pre><p>Chuyện gì đang xảy ra và bước tiếp theo đúng là gì?</p>",
   "pa": [
    [
     "The storage backend already expanded the volume, and <code>kubelet</code> needs a Pod to mount the PVC so it can resize the <code>ext4</code> filesystem; start a Pod using it.",
     "Ổ đĩa ở backend đã nới xong và <code>kubelet</code> đang chờ một Pod mount PVC để mở rộng hệ tệp <code>ext4</code> trên node; hãy chạy một Pod gắn PVC này."
    ],
    [
     "The CSI <code>external-resizer</code> failed to update the PV capacity field; manually run <code>kubectl patch pv</code> to raise <code>spec.capacity.storage</code> to <code>20Gi</code>.",
     "Sidecar <code>external-resizer</code> không cập nhật được dung lượng PV; hãy chạy tay <code>kubectl patch pv</code> để tăng <code>spec.capacity.storage</code> lên <code>20Gi</code>."
    ],
    [
     "Expanding a PVC always provisions a new <code>20Gi</code> PV; delete the old <code>10Gi</code> PV so the PV controller can rebind <code>reports-pvc</code> to a larger disk.",
     "Mở rộng PVC luôn tạo một PV <code>20Gi</code> mới tinh; hãy xoá PV <code>10Gi</code> cũ để bộ điều khiển PV gắn <code>reports-pvc</code> sang ổ đĩa mới lớn hơn."
    ],
    [
     "The <code>ext4</code> filesystem does not support expansion on Kubernetes; patch <code>reports-pvc</code> back down to <code>10Gi</code> and migrate data to an <code>XFS</code> volume.",
     "Hệ tệp <code>ext4</code> không hỗ trợ mở rộng trên Kubernetes; hãy patch <code>reports-pvc</code> thu nhỏ lại về <code>10Gi</code> rồi chuyển dữ liệu sang một ổ <code>XFS</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Volume expansion happens in two steps: the CSI controller expands the backend disk, and then <code>kubelet</code> expands the filesystem (<code>ext3</code>, <code>ext4</code>, or <code>xfs</code>) once a Pod mounts the volume on a node. Never manually patch <code>spec.capacity.storage</code> on the PV (it can break automatic resizing), and Kubernetes never creates a new PV or allows shrinking a PVC.",
   "gtVi": "Mở rộng volume gồm hai bước: nửa controller của CSI nới ổ đĩa ở backend, sau đó <code>kubelet</code> mới nới hệ tệp (hỗ trợ <code>ext3</code>, <code>ext4</code>, <code>xfs</code>) khi có Pod mount ổ trên node. Tuyệt đối không sửa tay <code>spec.capacity.storage</code> trên PV vì dễ làm hỏng tiến trình mở rộng tự động, và Kubernetes cũng không tạo PV mới hay cho phép thu nhỏ PVC."
  },
  {
   "ch": 9,
   "nguon": "cka-9-3-mo-rong-snapshot",
   "en": "<p>Before a PostgreSQL migration, you take a <code>VolumeSnapshot</code> named <code>pg-pre-mig</code> (<code>status.readyToUse: true</code>, <code>status.restoreSize: 20Gi</code>) in namespace <code>billing</code> using a <code>VolumeSnapshotClass</code> with <code>deletionPolicy: Delete</code>. Which TWO statements are true? (Choose TWO)</p>",
   "vi": "<p>Trước buổi migrate PostgreSQL, bạn tạo <code>VolumeSnapshot</code> tên <code>pg-pre-mig</code> (<code>status.readyToUse: true</code>, <code>status.restoreSize: 20Gi</code>) trong namespace <code>billing</code> bằng <code>VolumeSnapshotClass</code> có <code>deletionPolicy: Delete</code>. HAI nhận định nào sau đây là đúng? (Chọn HAI)</p>",
   "pa": [
    [
     "Restoring creates a new PVC in <code>billing</code> with <code>spec.dataSource</code> pointing to <code>pg-pre-mig</code> and a request of at least <code>20Gi</code>, rather than rewinding the old PVC.",
     "Khôi phục là tạo một PVC mới trong <code>billing</code> có <code>spec.dataSource</code> trỏ tới <code>pg-pre-mig</code> với dung lượng xin tối thiểu <code>20Gi</code>, không quay ngược PVC cũ."
    ],
    [
     "If PostgreSQL stores <code>PGDATA</code> and WAL on two separate PVCs snapshotted separately, those snapshots are not guaranteed to be consistent with each other.",
     "Nếu PostgreSQL đặt <code>PGDATA</code> và WAL trên hai PVC khác nhau rồi chụp riêng lẻ hai snapshot thì không đảm bảo chúng nhất quán với nhau."
    ],
    [
     "Deleting namespace <code>billing</code> leaves the backend snapshot intact because <code>VolumeSnapshotContent</code> is cluster-scoped and ignores <code>deletionPolicy: Delete</code>.",
     "Xoá namespace <code>billing</code> vẫn giữ nguyên ảnh chụp ở backend vì <code>VolumeSnapshotContent</code> là đối tượng cấp cụm và bỏ qua <code>deletionPolicy: Delete</code>."
    ],
    [
     "Because <code>status.readyToUse</code> is <code>true</code>, the snapshot is guaranteed to be application-consistent and needs no test restore before the migration.",
     "Vì <code>status.readyToUse</code> đã là <code>true</code> nên ảnh chụp chắc chắn nhất quán ở mức ứng dụng và không cần diễn tập khôi phục thử trước khi migrate."
    ],
    [
     "You can restore <code>pg-pre-mig</code> into a smaller <code>12Gi</code> PVC as long as actual database files inside the snapshot only occupy <code>8Gi</code>.",
     "Bạn có thể khôi phục <code>pg-pre-mig</code> sang một PVC nhỏ hơn cỡ <code>12Gi</code> miễn là dữ liệu cơ sở dữ liệu thực tế bên trong chỉ chiếm <code>8Gi</code>."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Restoring a <code>VolumeSnapshot</code> always provisions a new PVC via <code>spec.dataSource</code> with a size at least equal to <code>status.restoreSize</code> (never smaller), and independent block snapshots of separate <code>PGDATA</code> and WAL volumes can be out of sync. With <code>deletionPolicy: Delete</code>, deleting the namespace deletes the <code>VolumeSnapshot</code>, its <code>VolumeSnapshotContent</code>, and the backend snapshot; <code>readyToUse: true</code> only confirms completion, not application consistency.",
   "gtVi": "Khôi phục <code>VolumeSnapshot</code> luôn tạo PVC mới qua <code>spec.dataSource</code> với dung lượng không nhỏ hơn <code>status.restoreSize</code>, còn việc chụp riêng lẻ hai PVC chứa <code>PGDATA</code> và WAL có thể lệch thời điểm nên không đảm bảo nhất quán. Với <code>deletionPolicy: Delete</code>, xoá namespace sẽ xoá luôn <code>VolumeSnapshotContent</code> và ảnh ở backend; <code>readyToUse: true</code> chỉ báo đã chụp xong chứ không chứng minh cơ sở dữ liệu mở lại được."
  },
  {
   "ch": 10,
   "nguon": "cka-10-1-phuong-phap",
   "en": "<p>During an outage, you run <code>kubectl get --raw '/readyz?verbose'</code> and see:</p><pre><code>Error from server (InternalError): an error on the server (\"[+]ping ok\\n[+]log ok\\n[-]etcd failed: reason withheld\\n[+]shutdown ok\\nreadyz check failed\") has prevented the request from succeeding</code></pre><p>What does this output tell you, and what is your best next read-only step?</p>",
   "vi": "<p>Trong lúc có sự cố, bạn chạy <code>kubectl get --raw '/readyz?verbose'</code> và nhận được:</p><pre><code>Error from server (InternalError): an error on the server (\"[+]ping ok\\n[+]log ok\\n[-]etcd failed: reason withheld\\n[+]shutdown ok\\nreadyz check failed\") has prevented the request from succeeding</code></pre><p>Đầu ra này cho biết điều gì và bước chỉ-đọc tiếp theo tốt nhất là gì?</p>",
   "pa": [
    [
     "<code>kube-apiserver</code> is still answering, but its <code>etcd</code> check failed with details hidden; SSH to the control plane and inspect <code>etcd</code> container state and logs.",
     "<code>kube-apiserver</code> vẫn đang trả lời nhưng kiểm tra <code>etcd</code> hỏng và chi tiết bị ẩn; hãy SSH vào control plane xem trạng thái và log của <code>etcd</code>."
    ],
    [
     "<code>kube-apiserver</code> has exited and nothing is listening on port <code>6443</code>; run <code>systemctl restart kubelet</code> on the control plane to recreate all static Pods.",
     "<code>kube-apiserver</code> đã thoát và không có tiến trình nào nghe cổng <code>6443</code>; hãy chạy <code>systemctl restart kubelet</code> trên control plane để dựng lại static Pod."
    ],
    [
     "Your account lacks RBAC permission to inspect <code>/readyz?verbose</code>; bind your user to <code>ClusterRole/system:public-info-viewer</code> and retry the query.",
     "Tài khoản của bạn thiếu quyền RBAC để xem <code>/readyz?verbose</code>; hãy gắn người dùng vào <code>ClusterRole/system:public-info-viewer</code> rồi chạy lại lệnh."
    ],
    [
     "The <code>etcd</code> data store is healthy, and only the API server TLS certificate expired; run <code>kubeadm certs renew apiserver</code> before reading any logs.",
     "Kho <code>etcd</code> vẫn khoẻ và chỉ chứng chỉ TLS của API server đã hết hạn; hãy chạy <code>kubeadm certs renew apiserver</code> ngay trước khi xem các tệp log."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Receiving HTTP 500 with <code>[-]etcd failed: reason withheld</code> proves <code>kube-apiserver</code> is alive and listening on port <code>6443</code>, while hiding internal failure reasons from HTTP callers. The right read-only step is to SSH to the control plane and check <code>crictl ps -a | grep etcd</code> plus <code>etcd</code> and <code>kube-apiserver</code> logs rather than blindly restarting <code>kubelet</code>.",
   "gtVi": "Nhận lỗi 500 kèm <code>[-]etcd failed: reason withheld</code> chứng tỏ <code>kube-apiserver</code> vẫn sống và đang trả lời ở cổng <code>6443</code>, chỉ giấu chi tiết lỗi với client. Bước chỉ-đọc đúng là SSH lên control plane kiểm tra <code>crictl ps -a | grep etcd</code> và đọc log của <code>etcd</code> cùng <code>kube-apiserver</code>, thay vì vội khởi động lại <code>kubelet</code> hay gia hạn chứng chỉ."
  },
  {
   "ch": 10,
   "nguon": "cka-10-2-node-notready",
   "en": "<p><code>kubectl get nodes</code> shows worker <code>w2</code> as <code>NotReady</code>. You run <code>kubectl describe node w2</code> and see:</p><pre><code>Conditions:\n  MemoryPressure  False  04:01:11  KubeletHasSufficientMemory\n  DiskPressure    False  04:01:11  KubeletHasNoDiskPressure\n  Ready           False  04:01:11  KubeletNotReady  container runtime is down</code></pre><p>Why is <code>Ready</code> set to <code>False</code> (while the other conditions stay <code>False</code>) instead of <code>Unknown</code>, and what should you check first on <code>w2</code>?</p>",
   "vi": "<p><code>kubectl get nodes</code> báo worker <code>w2</code> ở trạng thái <code>NotReady</code>. Bạn chạy <code>kubectl describe node w2</code> và thấy:</p><pre><code>Conditions:\n  MemoryPressure  False  04:01:11  KubeletHasSufficientMemory\n  DiskPressure    False  04:01:11  KubeletHasNoDiskPressure\n  Ready           False  04:01:11  KubeletNotReady  container runtime is down</code></pre><p>Vì sao <code>Ready</code> là <code>False</code> (còn các điều kiện khác vẫn <code>False</code>) chứ không phải <code>Unknown</code>, và bạn cần kiểm gì đầu tiên trên <code>w2</code>?</p>",
   "pa": [
    [
     "<code>kubelet</code> is still alive and reporting to the control plane, but cannot reach the runtime; check <code>systemctl status containerd</code>, its socket, and journal.",
     "<code>kubelet</code> vẫn sống và báo về control plane nhưng không gọi được runtime; hãy kiểm <code>systemctl status containerd</code>, socket và log."
    ],
    [
     "The node controller stopped receiving heartbeats after the 50-second grace period; restart <code>kubelet</code> immediately with <code>systemctl restart kubelet</code>.",
     "Node controller không còn nhận được heartbeat sau 50 giây grace period; hãy khởi động lại <code>kubelet</code> ngay bằng lệnh <code>systemctl restart kubelet</code>."
    ],
    [
     "<code>kubelet</code>'s client certificate expired so <code>kube-apiserver</code> rejected its updates; generate a fresh <code>/etc/kubernetes/kubelet.conf</code> from the control plane.",
     "Chứng chỉ client của <code>kubelet</code> đã hết hạn nên <code>kube-apiserver</code> từ chối cập nhật; hãy cấp lại tệp <code>/etc/kubernetes/kubelet.conf</code> từ control plane."
    ],
    [
     "<code>kube-controller-manager</code> crashed on the control plane and froze node conditions; inspect <code>kube-controller-manager</code> logs using <code>crictl logs</code>.",
     "<code>kube-controller-manager</code> bị chết trên control plane làm đóng băng trạng thái node; hãy đọc log của <code>kube-controller-manager</code> bằng <code>crictl logs</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>Ready=False</code> with fresh heartbeats on other conditions means <code>kubelet</code> itself is running and telling the control plane why it is unhealthy (<code>container runtime is down</code>). In contrast, a stopped <code>kubelet</code> or expired client certificate makes the node controller mark all conditions <code>Unknown</code> after the grace period, so restarting <code>kubelet</code> here misses the real culprit (<code>containerd</code>).",
   "gtVi": "<code>Ready=False</code> kèm các condition khác vẫn cập nhật bình thường nghĩa là <code>kubelet</code> vẫn đang sống và tự khai báo lý do không khoẻ (<code>container runtime is down</code>). Ngược lại, khi <code>kubelet</code> dừng hoặc hết hạn chứng chỉ, node controller sẽ chuyển cả bốn condition sang <code>Unknown</code> sau grace period, nên khởi động lại <code>kubelet</code> ở ca này không chữa được <code>containerd</code>."
  },
  {
   "ch": 10,
   "nguon": "cka-10-3-control-plane-hong",
   "en": "<p>On a single-control-plane cluster, <code>kubectl get nodes</code> responds normally, and a standalone Pod created via <code>kubectl run probe --image=nginx:1.27</code> is scheduled and becomes <code>Running</code>. However, a newly created Deployment <code>api</code> stays at <code>READY 0/2</code> with no <code>ReplicaSet</code> created, and deleting a Pod from an existing Deployment does not create a replacement. Which component is most likely broken, and what should you check?</p>",
   "vi": "<p>Trên cụm một control plane, <code>kubectl get nodes</code> trả lời bình thường, và một Pod đơn tạo bằng <code>kubectl run probe --image=nginx:1.27</code> vẫn được xếp node và chạy <code>Running</code>. Nhưng một Deployment <code>api</code> vừa tạo cứ đứng ở <code>READY 0/2</code> mà không có <code>ReplicaSet</code> nào, và khi xoá một Pod của Deployment cũ thì không có Pod thay thế mọc lại. Thành phần nào nhiều khả năng đang hỏng, và bạn kiểm gì?</p>",
   "pa": [
    [
     "<code>kube-controller-manager</code> is down; check its mirror Pod and Lease in <code>kube-system</code>, then inspect its manifest and <code>crictl logs</code> on the control plane.",
     "<code>kube-controller-manager</code> đang chết; kiểm mirror Pod và Lease trong <code>kube-system</code>, rồi xem manifest và <code>crictl logs</code> trên node control plane."
    ],
    [
     "<code>kube-scheduler</code> is down so no Pods can be assigned a <code>nodeName</code>; inspect the <code>kube-scheduler</code> Lease and its container logs in <code>kube-system</code>.",
     "<code>kube-scheduler</code> đang chết nên không Pod nào được gắn <code>nodeName</code>; kiểm Lease của <code>kube-scheduler</code> và đọc log container của nó trong <code>kube-system</code>."
    ],
    [
     "<code>etcd</code> stopped accepting new writes from <code>kube-apiserver</code>; run <code>etcdctl endpoint health</code> and check free disk space under <code>/var/lib/etcd</code>.",
     "<code>etcd</code> đã ngừng nhận ghi mới từ <code>kube-apiserver</code>; chạy <code>etcdctl endpoint health</code> và kiểm dung lượng đĩa trống của thư mục <code>/var/lib/etcd</code>."
    ],
    [
     "<code>kubelet</code> on the worker nodes stopped reconciling <code>Deployment</code> objects; run <code>journalctl -u kubelet</code> on each worker node to find the error.",
     "<code>kubelet</code> trên các node worker đã ngừng đối soát đối tượng <code>Deployment</code>; chạy <code>journalctl -u kubelet</code> trên từng worker để tìm dòng lỗi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Both the Deployment controller (which creates ReplicaSets) and the ReplicaSet controller (which replaces missing Pods) run inside <code>kube-controller-manager</code>. Because the standalone Pod was written to <code>etcd</code>, scheduled by <code>kube-scheduler</code>, and started by <code>kubelet</code>, those three components are healthy; checking <code>kube-scheduler</code> would chase the wrong layer.",
   "gtVi": "Cả Deployment controller (tạo ReplicaSet) lẫn ReplicaSet controller (tạo lại Pod bị mất) đều nằm trong <code>kube-controller-manager</code>. Việc Pod đơn vẫn được lưu vào <code>etcd</code>, được <code>kube-scheduler</code> xếp lên node và được <code>kubelet</code> chạy lên chứng tỏ ba thành phần kia vẫn khoẻ; đi kiểm <code>kube-scheduler</code> sẽ sai hướng."
  },
  {
   "ch": 10,
   "nguon": "cka-10-4-mang-hong",
   "en": "<p>On a kubeadm cluster using <code>kube-proxy</code> in <code>iptables</code> mode, running <code>nslookup orders.payments.svc.cluster.local</code> inside a debug Pod in namespace <code>payments</code> fails in milliseconds with <code>connection refused</code>, and external domain lookups fail the same way. Direct HTTP requests to <code>orders</code>'s Pod IP and ClusterIP both succeed. What is the most likely cause and first check?</p>",
   "vi": "<p>Trên cụm kubeadm dùng <code>kube-proxy</code> ở chế độ <code>iptables</code>, chạy <code>nslookup orders.payments.svc.cluster.local</code> trong một Pod thử ở namespace <code>payments</code> bị lỗi ngay sau vài mili-giây với <code>connection refused</code>, và tên miền ngoài cụm cũng lỗi y hệt. Gọi HTTP thẳng tới IP Pod và ClusterIP của <code>orders</code> đều thông. Nguyên nhân khả dĩ nhất và lệnh kiểm đầu tiên là gì?</p>",
   "pa": [
    [
     "<code>kube-dns</code> has no ready endpoints (CoreDNS down or scaled to 0), so <code>kube-proxy</code> rejects packets; check <code>deploy/coredns</code> and its EndpointSlices.",
     "<code>kube-dns</code> hết endpoint sẵn sàng (CoreDNS tắt hoặc về 0) nên <code>kube-proxy</code> từ chối ngay; kiểm <code>deploy/coredns</code> và EndpointSlice."
    ],
    [
     "A <code>NetworkPolicy</code> in <code>payments</code> is dropping egress port <code>53</code>; run <code>kubectl get netpol -n payments</code> and open DNS egress.",
     "Một <code>NetworkPolicy</code> trong <code>payments</code> đang thả gói cổng <code>53</code>; chạy <code>kubectl get netpol -n payments</code> để mở egress DNS."
    ],
    [
     "CoreDNS is healthy and answering, and the Service name <code>orders</code> does not exist in <code>payments</code>; verify the Service spelling with <code>kubectl get svc -n payments</code>.",
     "CoreDNS vẫn khoẻ và đang trả lời nhưng tên Service <code>orders</code> không tồn tại trong <code>payments</code>; kiểm lại tên Service bằng <code>kubectl get svc -n payments</code>."
    ],
    [
     "CoreDNS is stuck in an upstream forwarding loop with the node's <code>/etc/resolv.conf</code>; edit ConfigMap <code>coredns</code> to replace the <code>forward</code> target immediately.",
     "CoreDNS bị vòng lặp chuyển tiếp với <code>/etc/resolv.conf</code> của node; mở ConfigMap <code>coredns</code> để đổi ngay địa chỉ máy chủ đích trong plugin <code>forward</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In <code>iptables</code> mode, when a Service (here <code>kube-dns</code>) has zero ready endpoints, <code>kube-proxy</code> installs a REJECT rule that returns an immediate <code>connection refused</code> for all queries, both internal and external. By contrast, a <code>NetworkPolicy</code> silently drops packets (causing a timeout, not an instant refusal), and a misspelled Service name returns <code>NXDOMAIN</code>.",
   "gtVi": "Ở chế độ <code>iptables</code>, khi Service <code>kube-dns</code> không còn endpoint nào sẵn sàng, <code>kube-proxy</code> đặt luật REJECT nên mọi truy vấn DNS (cả trong lẫn ngoài cụm) đều bị <code>connection refused</code> ngay lập tức. Ngược lại, <code>NetworkPolicy</code> thả gói sẽ gây hết thời gian chờ (timeout), còn gõ sai tên Service sẽ trả về <code>NXDOMAIN</code>."
  },
  {
   "ch": 10,
   "nguon": "cka-10-5-log-chi-so-cum",
   "en": "<p>Container <code>api</code> inside Pod <code>checkout-0</code> has never restarted (<code>RESTARTS=0</code>) and has emitted about <code>40 MiB</code> of logs over 12 hours under default <code>kubelet</code> rotation settings (<code>containerLogMaxSize: 10Mi</code>, <code>containerLogMaxFiles: 5</code>). Running <code>kubectl logs checkout-0 -c api</code> only shows the latest <code>~10 MiB</code>, missing an error from 4 hours ago. Why, and where might those older lines still be?</p>",
   "vi": "<p>Container <code>api</code> trong Pod <code>checkout-0</code> chưa từng khởi động lại (<code>RESTARTS=0</code>) và đã ghi khoảng <code>40 MiB</code> log trong 12 giờ dưới cấu hình xoay log mặc định của <code>kubelet</code> (<code>containerLogMaxSize: 10Mi</code>, <code>containerLogMaxFiles: 5</code>). Chạy <code>kubectl logs checkout-0 -c api</code> chỉ hiện khoảng <code>10 MiB</code> mới nhất, mất lỗi xảy ra cách đây 4 giờ. Vì sao, và các dòng cũ hơn có thể vẫn nằm ở đâu?</p>",
   "pa": [
    [
     "<code>kubelet</code> rotated logs at <code>10Mi</code> and <code>kubectl logs</code> reads only the active file; check older rotated files on the worker under <code>/var/log/pods/</code>.",
     "<code>kubelet</code> đã xoay log ở mốc <code>10Mi</code> và <code>kubectl logs</code> chỉ đọc tệp hiện tại; tìm các tệp xoay cũ trên worker dưới <code>/var/log/pods/</code>."
    ],
    [
     "<code>kubectl logs</code> caps each call at <code>10Mi</code>; run <code>kubectl logs checkout-0 -c api --previous</code> to read earlier rotated files.",
     "<code>kubectl logs</code> cắt mỗi lần gọi ở mức <code>10Mi</code>; thêm <code>--previous</code> để đọc lại các tệp log đã xoay vòng trước đó."
    ],
    [
     "<code>kube-apiserver</code> stores Pod logs in <code>etcd</code> and drops lines older than the 1-hour <code>--event-ttl</code>; raise <code>--event-ttl</code> on the API server to retain them.",
     "<code>kube-apiserver</code> lưu log của Pod trong <code>etcd</code> và xoá phần cũ hơn <code>--event-ttl</code> mặc định 1 giờ; hãy tăng <code>--event-ttl</code> trên API server để giữ lâu hơn."
    ],
    [
     "Once a container log exceeds <code>10Mi</code>, <code>containerd</code> moves older lines into <code>journald</code>; SSH to the worker and run <code>journalctl -u checkout-0</code> to read them.",
     "Khi log container vượt quá <code>10Mi</code>, <code>containerd</code> chuyển các dòng cũ sang <code>journald</code>; hãy SSH vào worker rồi chạy <code>journalctl -u checkout-0</code> để xem lại."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kubelet</code> rotates container logs every <code>10Mi</code> (keeping up to 5 files by default), and <code>kubectl logs</code> only streams the active latest file, so rotated history remains only on the worker node under <code>/var/log/pods/</code> until pushed out or shipped externally. The <code>--previous</code> flag reads the last <em>terminated</em> container instance, so it fails when <code>RESTARTS=0</code>.",
   "gtVi": "<code>kubelet</code> xoay tệp log container ở mỗi <code>10Mi</code> (mặc định giữ tối đa 5 tệp), còn <code>kubectl logs</code> chỉ trả về tệp đang ghi mới nhất nên các tệp xoay cũ chỉ đọc trực tiếp được trên worker trong <code>/var/log/pods/</code>. Cờ <code>--previous</code> dùng cho lần chạy trước đã kết thúc của container, nên khi <code>RESTARTS=0</code> sẽ không có gì để đọc."
  },
  {
   "ch": 11,
   "nguon": "cka-11-1-addon-helm-kustomize",
   "en": "<p>You plan to run <code>helm uninstall cert-mgr -n cert-manager</code> on a release installed with <code>--set crds.enabled=true --set crds.keep=false</code>, so its CRDs are rendered inside <code>templates/</code> without a <code>helm.sh/resource-policy: keep</code> annotation. Teams have dozens of active <code>Certificate</code> objects across namespaces. What risk do you face, and how should you inspect before uninstalling?</p>",
   "vi": "<p>Bạn định chạy <code>helm uninstall cert-mgr -n cert-manager</code> trên một release từng cài với <code>--set crds.enabled=true --set crds.keep=false</code>, nên các CRD được render trong <code>templates/</code> mà không có annotation <code>helm.sh/resource-policy: keep</code>. Nhiều namespace đang có hàng chục đối tượng <code>Certificate</code> hoạt động. Bạn đối mặt rủi ro gì và nên kiểm gì trước khi gỡ?</p>",
   "pa": [
    [
     "Without a keep policy, CRDs in <code>templates/</code> are deleted with the release, wiping all <code>Certificate</code> CRs; inspect <code>helm get manifest</code> and <code>get values</code>.",
     "Không có chính sách giữ, CRD ở <code>templates/</code> bị xoá cùng release và kéo sạch mọi <code>Certificate</code>; kiểm <code>helm get manifest</code> và <code>get values</code> trước."
    ],
    [
     "Helm never deletes CRDs during <code>helm uninstall</code> regardless of whether they live in <code>crds/</code> or <code>templates/</code>, so existing <code>Certificate</code> objects are always untouched.",
     "Helm không bao giờ xoá CRD khi chạy <code>helm uninstall</code> bất kể CRD nằm ở <code>crds/</code> hay <code>templates/</code>, nên các đối tượng <code>Certificate</code> hiện có luôn an toàn tuyệt đối."
    ],
    [
     "Running <code>helm show crds</code> prints every CRD generated by <code>templates/</code>; if its output is empty, the release owns no CRDs and can be uninstalled safely.",
     "Chạy <code>helm show crds</code> sẽ in toàn bộ CRD sinh ra từ <code>templates/</code>; nếu lệnh in rỗng thì release không quản lý CRD nào và có thể gỡ ngay an toàn."
    ],
    [
     "<code>helm uninstall</code> stops the operator Pods first and automatically aborts with an error whenever any custom resource referencing those CRDs still exists in the cluster.",
     "<code>helm uninstall</code> sẽ dừng các Pod operator trước và tự động huỷ lệnh báo lỗi nếu trong cụm vẫn còn bất kỳ custom resource nào thuộc các CRD đó."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Only CRDs placed in the dedicated <code>crds/</code> directory are skipped by Helm during upgrades and uninstalls; CRDs rendered from <code>templates/</code> are regular release resources and are deleted on <code>helm uninstall</code> (cascading to every CR) unless protected by a keep policy such as <code>helm.sh/resource-policy: keep</code> (which upstream <code>cert-manager</code> enables by default via <code>crds.keep=true</code>, disabled here by <code>crds.keep=false</code>). Using <code>helm show crds</code> is a common trap because it only inspects <code>crds/</code>, not <code>templates/</code>—check <code>helm get manifest</code> and <code>helm get values</code> instead.",
   "gtVi": "Chỉ các CRD nằm trong thư mục <code>crds/</code> mới được Helm bỏ qua khi nâng cấp và gỡ; còn CRD đặt trong <code>templates/</code> bị Helm coi như tài nguyên thường nên <code>helm uninstall</code> sẽ xoá sạch cả CRD lẫn mọi <code>Certificate</code> nếu không có chính sách giữ như <code>helm.sh/resource-policy: keep</code> (chart <code>cert-manager</code> gốc bật sẵn <code>crds.keep=true</code>, nhưng ở đây đã tắt bằng <code>crds.keep=false</code>). Dùng <code>helm show crds</code> là bẫy vì nó chỉ đọc <code>crds/</code>, không thấy CRD trong <code>templates/</code>—cần kiểm bằng <code>helm get manifest</code> và <code>helm get values</code>."
  },
  {
   "ch": 11,
   "nguon": "cka-11-1-addon-helm-kustomize",
   "en": "<p>While reviewing a pull request that manages cluster add-ons in Git (with no <code>Chart.lock</code> committed), you see two snippets:</p><pre><code># Snippet A (Helm Chart.yaml dependency)\ndependencies:\n  - name: cert-manager\n    version: \"~1.16\"\n# Snippet B (Kustomize base kustomization.yaml)\nresources:\n  - https://github.com/org/metrics-server/releases/latest/download/components.yaml</code></pre><p>Why should you request changes to BOTH snippets before approving the PR?</p>",
   "vi": "<p>Khi duyệt một pull request quản lý add-on của cụm trong Git (không kèm tệp <code>Chart.lock</code>), bạn thấy hai đoạn cấu hình:</p><pre><code># Đoạn A (phụ thuộc trong Chart.yaml của Helm)\ndependencies:\n  - name: cert-manager\n    version: \"~1.16\"\n# Đoạn B (kustomization.yaml trong base của Kustomize)\nresources:\n  - https://github.com/org/metrics-server/releases/latest/download/components.yaml</code></pre><p>Vì sao bạn nên yêu cầu sửa CẢ HAI đoạn trước khi duyệt PR?</p>",
   "pa": [
    [
     "Neither is pinned (<code>~1.16</code> is a range and <code>latest</code> drifts), so future runs may apply unreviewed high-privilege manifests.",
     "Cả hai chưa ghim cố định (<code>~1.16</code> là khoảng còn <code>latest</code> tự trôi), khiến lần chạy sau có thể áp manifest quyền cao chưa duyệt."
    ],
    [
     "<code>~1.16</code> is already pinned because Helm freezes minor versions automatically, so only Snippet B needs its <code>latest</code> URL replaced with a version tag.",
     "<code>~1.16</code> thực ra đã được ghim cứng vì Helm tự khoá phiên bản minor, nên chỉ cần sửa đoạn B bằng cách thay chữ <code>latest</code> thành một tag phiên bản cụ thể."
    ],
    [
     "Helm rejects <code>~1.16</code> during <code>helm dependency update</code>, and Kustomize does not allow remote URLs under <code>resources:</code>.",
     "Helm báo lỗi cú pháp với <code>~1.16</code> lúc chạy <code>helm dependency update</code>, còn Kustomize không nhận URL từ xa trong <code>resources:</code>."
    ],
    [
     "Both <code>cert-manager</code> and <code>metrics-server</code> are built-in <code>kubeadm</code> add-ons upgraded by <code>kubeadm upgrade apply</code>, so storing them in Git causes conflicts.",
     "Cả <code>cert-manager</code> lẫn <code>metrics-server</code> đều là add-on sẵn của <code>kubeadm</code> do <code>kubeadm upgrade apply</code> tự nâng cấp, nên đưa chúng vào Git sẽ gây xung đột."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Without a committed <code>Chart.lock</code> (or whenever <code>helm dependency update</code> runs), a SemVer range like <code>~1.16</code> still floats across patch releases, and a <code>releases/latest</code> URL can change without any Git commit—dangerous for privileged cluster add-ons. Pin exact chart versions (plus commit <code>Chart.lock</code>) and vendor or tag-pin Kustomize base manifests; also note <code>kubeadm</code> only manages <code>CoreDNS</code> and <code>kube-proxy</code>, not <code>cert-manager</code> or <code>metrics-server</code>.",
   "gtVi": "Khi không có <code>Chart.lock</code> được commit (hoặc khi chạy <code>helm dependency update</code>), khoảng SemVer như <code>~1.16</code> vẫn trôi theo các bản vá còn URL chứa <code>releases/latest</code> có thể đổi nội dung bất cứ lúc nào mà không qua commit Git—rất rủi ro với add-on chạy quyền cao. Cần ghim phiên bản chart cố định (kèm commit <code>Chart.lock</code>) và ghim tag hoặc vendor manifest gốc vào Git; ngoài ra <code>kubeadm</code> chỉ quản lý <code>CoreDNS</code> và <code>kube-proxy</code> chứ không quản lý hai add-on này."
  },
  {
   "ch": 11,
   "nguon": "cka-11-2-crd-operator",
   "en": "<p>CRD <code>labbookings.example.com</code> serves <code>v1alpha1</code> (<code>storage: false</code>) and <code>v1</code> (<code>storage: true</code>), with <code>status.storedVersions: [\"v1alpha1\", \"v1\"]</code>. Several old CRs in <code>etcd</code> were never rewritten after switching storage to <code>v1</code>. When dropping <code>v1alpha1</code> from <code>spec.versions</code> is rejected, an admin considers patching <code>status.storedVersions</code> directly to <code>[\"v1\"]</code> first. What happens if they take that shortcut, and what is the safe procedure?</p>",
   "vi": "<p>CRD <code>labbookings.example.com</code> đang phục vụ <code>v1alpha1</code> (<code>storage: false</code>) và <code>v1</code> (<code>storage: true</code>), với <code>status.storedVersions: [\"v1alpha1\", \"v1\"]</code>. Nhiều CR cũ trong <code>etcd</code> chưa từng được ghi lại sau khi đổi bản lưu sang <code>v1</code>. Khi bỏ <code>v1alpha1</code> khỏi <code>spec.versions</code> bị từ chối, một quản trị viên định patch thẳng <code>status.storedVersions</code> thành <code>[\"v1\"]</code> trước. Đường tắt đó gây hậu quả gì và quy trình an toàn là gì?</p>",
   "pa": [
    [
     "Patching status does not rescan <code>etcd</code>, so dropping <code>v1alpha1</code> leaves old CRs unreadable; rewrite CRs under <code>v1</code> first, clean <code>storedVersions</code>, then drop <code>v1alpha1</code>.",
     "Patch status không quét lại <code>etcd</code> nên khi bỏ <code>v1alpha1</code> sau đó, CR cũ không đọc được nữa; hãy ghi lại mọi CR sang <code>v1</code> trước, dọn <code>storedVersions</code> rồi mới bỏ <code>v1alpha1</code>."
    ],
    [
     "Patching <code>status.storedVersions</code> to <code>[\"v1\"]</code> triggers <code>kube-apiserver</code> to migrate every remaining <code>v1alpha1</code> object in <code>etcd</code> asynchronously before allowing <code>v1alpha1</code> to be removed.",
     "Patch <code>status.storedVersions</code> về <code>[\"v1\"]</code> sẽ kích hoạt <code>kube-apiserver</code> tự di trú ngầm mọi đối tượng <code>v1alpha1</code> còn lại trong <code>etcd</code> trước khi cho phép xoá <code>v1alpha1</code> khỏi CRD."
    ],
    [
     "Switching <code>storage: true</code> to <code>v1</code> already converted all stored CRs in <code>etcd</code> to <code>v1</code> on the spot, so <code>status.storedVersions</code> is only informational and safe to patch immediately.",
     "Việc chuyển <code>storage: true</code> sang <code>v1</code> đã tự động đổi toàn bộ CR đang lưu trong <code>etcd</code> sang <code>v1</code> ngay lúc đó, nên <code>status.storedVersions</code> chỉ mang tính hiển thị và có thể patch ngay."
    ],
    [
     "Setting <code>conversion.strategy: None</code> translates old <code>v1alpha1</code> fields automatically, so <code>v1alpha1</code> can be removed safely right away.",
     "Để <code>conversion.strategy: None</code> sẽ tự dịch các trường <code>v1alpha1</code> khi đọc qua <code>v1</code>, nên bỏ ngay <code>v1alpha1</code> mà không cần ghi lại CR."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Changing <code>storage: true</code> only affects <em>new</em> writes; existing objects remain stored under <code>v1alpha1</code> in <code>etcd</code> until rewritten. Because <code>kube-apiserver</code> does not rescan <code>etcd</code> when you patch <code>status.storedVersions</code>, bypassing migration leaves those CRs unreadable once <code>v1alpha1</code> is removed from <code>spec.versions</code>.",
   "gtVi": "Đổi <code>storage: true</code> sang <code>v1</code> chỉ áp dụng cho các lần ghi mới; đối tượng cũ vẫn nằm trong <code>etcd</code> dưới <code>v1alpha1</code> cho tới khi được đọc và ghi lại. Vì <code>kube-apiserver</code> không quét lại <code>etcd</code> lúc bạn vá <code>status.storedVersions</code>, đi tắt sẽ khiến các CR cũ không thể đọc được nữa ngay khi bỏ <code>v1alpha1</code> khỏi <code>spec.versions</code>."
  },
  {
   "ch": 11,
   "nguon": "cka-11-3-admission",
   "en": "<p>You create a <code>ValidatingAdmissionPolicy</code> for <code>pods</code> with <code>failurePolicy: Fail</code> and a binding with <code>validationActions: [Deny]</code> containing:</p><pre><code>validations:\n  - expression: \"object.spec.hostNetwork == false\"\n    message: \"hostNetwork is not allowed\"</code></pre><p>A developer submits a valid Pod manifest that does NOT declare <code>spec.hostNetwork</code> at all. What happens and why?</p>",
   "vi": "<p>Bạn tạo một <code>ValidatingAdmissionPolicy</code> cho <code>pods</code> với <code>failurePolicy: Fail</code> cùng một binding đặt <code>validationActions: [Deny]</code> chứa quy tắc:</p><pre><code>validations:\n  - expression: \"object.spec.hostNetwork == false\"\n    message: \"hostNetwork is not allowed\"</code></pre><p>Một lập trình viên nộp manifest Pod hợp lệ KHÔNG hề khai báo trường <code>spec.hostNetwork</code>. Chuyện gì xảy ra và vì sao?</p>",
   "pa": [
    [
     "Reading the absent field throws a CEL error and <code>failurePolicy: Fail</code> triggers <code>Deny</code>, rejecting the Pod; guard with <code>!has(object.spec.hostNetwork) || ...</code>.",
     "Đọc trường vắng mặt gây lỗi CEL và <code>failurePolicy: Fail</code> kích hoạt <code>Deny</code> chặn Pod hợp lệ; cần bọc bằng <code>!has(object.spec.hostNetwork) || ...</code>."
    ],
    [
     "Missing boolean fields in CEL automatically evaluate to <code>false</code>, so the valid Pod is admitted as long as <code>status.typeChecking</code> shows no syntax errors.",
     "Các trường boolean bị bỏ trống trong CEL tự động mang giá trị <code>false</code>, nên Pod hợp lệ vẫn được nhận miễn là trường <code>status.typeChecking</code> không báo lỗi cú pháp."
    ],
    [
     "<code>kube-apiserver</code> rejects creating any <code>ValidatingAdmissionPolicy</code> whose CEL expression reads an optional field without <code>has()</code>.",
     "<code>kube-apiserver</code> từ chối ngay lúc tạo mọi <code>ValidatingAdmissionPolicy</code> có biểu thức CEL đọc trường tuỳ chọn mà chưa bọc <code>has()</code>."
    ],
    [
     "<code>failurePolicy: Fail</code> applies only to external HTTPS webhooks; runtime CEL errors inside an in-process <code>ValidatingAdmissionPolicy</code> are ignored and the Pod is allowed.",
     "<code>failurePolicy: Fail</code> chỉ áp dụng cho webhook HTTPS bên ngoài; lỗi chạy biểu thức CEL ngay trong tiến trình <code>ValidatingAdmissionPolicy</code> luôn bị bỏ qua và Pod được cho qua."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In CEL, accessing an absent optional field raises a runtime error (<code>no such key</code>), and on <code>ValidatingAdmissionPolicy</code>, <code>failurePolicy: Fail</code> applies the binding's <code>validationActions</code> (<code>Deny</code>) when an expression errors. Because <code>spec.hostNetwork</code> is a Go boolean tagged with <code>omitempty</code>, even an explicit <code>hostNetwork: false</code> is omitted during decoding and triggers the same error if unguarded. Always guard optional fields with <code>has()</code> (as in <code>!has(object.spec.hostNetwork) || object.spec.hostNetwork == false</code>), and remember type checking only writes warnings to <code>status.typeChecking</code> without blocking policy creation.",
   "gtVi": "Trong CEL, truy cập một trường tuỳ chọn không có mặt sẽ phát sinh lỗi chạy biểu thức, và trên <code>ValidatingAdmissionPolicy</code> thì <code>failurePolicy: Fail</code> đưa lỗi đó vào <code>validationActions</code> (<code>Deny</code>) của binding nên chặn oan cả Pod hợp lệ. Hơn nữa, vì <code>spec.hostNetwork</code> là kiểu boolean có thẻ <code>omitempty</code> nên ngay cả khi khai báo tường minh <code>hostNetwork: false</code>, trường này vẫn bị lược bỏ khi giải mã và gây lỗi tương tự nếu không bọc kiểm tra. Cần luôn bọc trường tuỳ chọn bằng <code>has()</code>, và lưu ý type checking chỉ ghi cảnh báo vào <code>status.typeChecking</code> chứ không chặn tạo chính sách."
  },
  {
   "ch": 11,
   "nguon": "cka-11-3-admission",
   "en": "<p>A <code>ValidatingWebhookConfiguration</code> named <code>img-check.example.com</code> sets <code>failurePolicy: Ignore</code> and <code>timeoutSeconds: 5</code>. First, while the webhook is healthy, a developer creates a Pod with a banned registry and the webhook returns HTTP 200 with <code>allowed: false</code> in 1 second. Later, all webhook Pods crash and <code>kube-apiserver</code> receives <code>connection refused</code>. What happens to matching Pod requests in these two cases?</p>",
   "vi": "<p>Một <code>ValidatingWebhookConfiguration</code> tên <code>img-check.example.com</code> đặt <code>failurePolicy: Ignore</code> và <code>timeoutSeconds: 5</code>. Lúc đầu khi webhook còn sống, một dev tạo Pod dùng registry bị cấm và webhook trả HTTP 200 kèm <code>allowed: false</code> sau 1 giây. Sau đó toàn bộ Pod của webhook sập khiến <code>kube-apiserver</code> gặp <code>connection refused</code>. Yêu cầu tạo Pod khớp luật bị xử lý thế nào trong hai trường hợp này?</p>",
   "pa": [
    [
     "The explicit <code>allowed: false</code> still rejects the Pod (<code>failurePolicy</code> does not apply), whereas during <code>connection refused</code>, <code>failurePolicy: Ignore</code> lets new Pods through unchecked.",
     "Phản hồi <code>allowed: false</code> rõ ràng vẫn từ chối Pod (<code>failurePolicy</code> không liên quan), còn lúc <code>connection refused</code> thì <code>failurePolicy: Ignore</code> cho Pod mới đi qua mà không kiểm."
    ],
    [
     "Because <code>failurePolicy</code> is <code>Ignore</code>, <code>kube-apiserver</code> ignores both the <code>allowed: false</code> response and the <code>connection refused</code> error, admitting Pods in both cases.",
     "Vì <code>failurePolicy</code> là <code>Ignore</code> nên <code>kube-apiserver</code> bỏ qua cả phản hồi <code>allowed: false</code> lẫn lỗi <code>connection refused</code>, cho phép tạo Pod trong cả hai trường hợp."
    ],
    [
     "In <code>admissionregistration.k8s.io/v1</code>, validating webhooks enforce fail-closed behavior by default, so <code>kube-apiserver</code> still rejects Pods after waiting 5 seconds during <code>connection refused</code>.",
     "Ở nhóm <code>admissionregistration.k8s.io/v1</code>, validating webhook luôn ép chế độ fail-closed nên khi gặp <code>connection refused</code> thì <code>kube-apiserver</code> vẫn chờ đủ 5 giây rồi từ chối Pod."
    ],
    [
     "During <code>connection refused</code>, <code>kube-apiserver</code> queues matching Pod creation requests until a webhook Pod returns to <code>Ready</code>, then evaluates all queued requests in order.",
     "Khi gặp <code>connection refused</code>, <code>kube-apiserver</code> giữ các yêu cầu tạo Pod khớp luật trong hàng đợi tới khi Pod webhook về <code>Ready</code> rồi mới chấm lần lượt từng yêu cầu."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>failurePolicy</code> applies only to call failures (network errors, timeouts, non-2xx HTTP status, or malformed responses), never to a valid <code>AdmissionReview</code> returning <code>allowed: false</code>. So the banned Pod is still denied when the webhook is healthy, while <code>connection refused</code> fails open under <code>Ignore</code>—meaning security checks are bypassed until the webhook recovers.",
   "gtVi": "<code>failurePolicy</code> chỉ áp dụng khi cuộc gọi tới webhook bị lỗi (lỗi mạng, timeout, HTTP khác 2xx, sai định dạng), tuyệt đối không áp cho câu trả lời <code>AdmissionReview</code> hợp lệ ghi <code>allowed: false</code>. Vì vậy Pod vi phạm vẫn bị chặn khi webhook sống, còn khi <code>connection refused</code> thì <code>Ignore</code> mở cổng cho Pod đi qua mà không qua kiểm tra an ninh."
  },
  {
   "ch": 12,
   "nguon": "cka-12-1-de-cuong",
   "en": "<p>You are building a 4-week study plan for the CKA exam (v1.37 curriculum). A teammate sends a 2-year-old blog post claiming: \"Storage is 25% of the exam, and because etcd backup is no longer listed as a standalone item in v1.37, you can skip learning etcd and cluster certificates completely.\" Which response is accurate?</p>",
   "vi": "<p>Bạn đang lập kế hoạch ôn 4 tuần cho kỳ thi CKA (đề cương v1.37). Một đồng đội gửi bài blog viết từ hai năm trước nói: \"Storage chiếm 25% đề thi, và vì sao lưu etcd không còn ghi tên thành mục riêng ở v1.37 nên có thể bỏ qua hoàn toàn phần etcd và chứng chỉ cụm.\" Phản hồi nào sau đây là chính xác?</p>",
   "pa": [
    [
     "Verify with <code>CKA_Curriculum_v1.37.pdf</code> in <code>cncf/curriculum</code>: Troubleshooting is 30%, Storage is 10%, and etcd/cert skills remain vital for troubleshooting.",
     "Đối chiếu <code>CKA_Curriculum_v1.37.pdf</code> ở <code>cncf/curriculum</code>: Troubleshooting là 30%, Storage 10%, và vẫn cần hiểu etcd, chứng chỉ để gỡ lỗi control plane."
    ],
    [
     "Only the Storage weight is outdated (it is 15% in v1.37), whereas skipping etcd and certificates is completely safe because unlisted topics are guaranteed absent from the exam.",
     "Chỉ tỉ trọng Storage là cũ (bản v1.37 là 15%), còn bỏ qua etcd và chứng chỉ là hoàn toàn an toàn vì mọi nội dung không ghi thành mục riêng đều chắc chắn không xuất hiện trong đề."
    ],
    [
     "Workloads &amp; Scheduling has the highest weight (30%) in v1.37 after adding Helm and Gateway API, so focus most study hours there.",
     "Mảng Workloads &amp; Scheduling nặng nhất (30%) ở v1.37 sau khi thêm Helm và Gateway API, nên hãy dồn phần lớn thời gian ôn vào đó."
    ],
    [
     "Domain weights in CKA stay permanently fixed across Kubernetes versions, so an older blog's domain breakdown remains accurate and only the <code>kubectl</code> minor version changes.",
     "Tỉ trọng các mảng của đề cương CKA luôn cố định qua mọi phiên bản Kubernetes, nên bảng chia tỉ trọng trong bài blog cũ vẫn đúng và chỉ có phiên bản minor của <code>kubectl</code> thay đổi."
    ]
   ],
   "so_dung": 1,
   "gtEn": "In <code>CKA_Curriculum_v1.37.pdf</code> from <code>github.com/cncf/curriculum</code>, the five domains are Troubleshooting (30%), Cluster Architecture (25%), Services &amp; Networking (20%), Workloads &amp; Scheduling (15%), and Storage (10%). Although etcd backup and certificate management are no longer listed as separate named bullets in v1.37, that is not a guarantee they cannot appear, and troubleshooting a broken control plane (30%) directly depends on understanding both.",
   "gtVi": "Theo <code>CKA_Curriculum_v1.37.pdf</code> trên <code>github.com/cncf/curriculum</code>, năm mảng gồm Troubleshooting (30%), Cluster Architecture (25%), Services &amp; Networking (20%), Workloads &amp; Scheduling (15%) và Storage (10%). Dù sao lưu etcd và quản lý chứng chỉ không còn ghi thành mục tên riêng ở v1.37, đề cương không cam kết bỏ hẳn chúng, và gỡ lỗi control plane (30%) vẫn phụ thuộc trực tiếp vào cả hai."
  },
  {
   "ch": 12,
   "nguon": "cka-12-2-meo-thi",
   "en": "<p>During a timed CKA task, Deployment <code>web</code> is already running with Pod label <code>app=web</code>. You need a ClusterIP Service named <code>web-svc</code> on port 80 forwarding to those Pods, so you run:</p><pre><code>kubectl create service clusterip web-svc --tcp=80:80</code></pre><p>The command succeeds, yet <code>kubectl get endpoints web-svc</code> shows <code>&lt;none&gt;</code>. Why, and what is the fastest clean fix?</p>",
   "vi": "<p>Trong một bài thi bấm giờ, Deployment <code>web</code> đã chạy với nhãn Pod <code>app=web</code>. Đề yêu cầu tạo Service ClusterIP tên <code>web-svc</code> ở cổng 80 trỏ vào các Pod đó nên bạn gõ:</p><pre><code>kubectl create service clusterip web-svc --tcp=80:80</code></pre><p>Lệnh chạy thành công nhưng <code>kubectl get endpoints web-svc</code> lại hiện <code>&lt;none&gt;</code>. Vì sao và cách sửa nhanh, gọn nhất là gì?</p>",
   "pa": [
    [
     "<code>create service clusterip</code> sets selector <code>app=web-svc</code> instead of <code>app=web</code>; fix the selector, or delete <code>web-svc</code> and run <code>kubectl expose deployment web --name=web-svc --port=80</code>.",
     "<code>create service clusterip</code> đặt selector <code>app=web-svc</code> lệch với <code>app=web</code>; sửa selector, hoặc xoá <code>web-svc</code> rồi chạy <code>kubectl expose deployment web --name=web-svc --port=80</code>."
    ],
    [
     "<code>create service clusterip</code> creates a headless Service (<code>clusterIP: None</code>) that never builds <code>Endpoints</code>; delete it and recreate it with <code>--type=NodePort</code> instead.",
     "<code>create service clusterip</code> mặc định tạo headless Service (<code>clusterIP: None</code>) không bao giờ sinh <code>Endpoints</code>; hãy xoá đi và tạo lại bằng tuỳ chọn <code>--type=NodePort</code>."
    ],
    [
     "Passing <code>--tcp=80:80</code> reverses the Service port and targetPort, preventing <code>kube-proxy</code> from registering endpoints; recreate it using <code>--port=80 --target-port=80</code>.",
     "Truyền <code>--tcp=80:80</code> làm đảo ngược cổng Service và targetPort khiến <code>kube-proxy</code> không ghi nhận endpoint; hãy tạo lại với cờ <code>--port=80 --target-port=80</code>."
    ],
    [
     "Imperative <code>kubectl create service</code> commands cannot bind to Pods that were already running before the Service existed; run <code>kubectl rollout restart deployment/web</code> to attach them.",
     "Lệnh imperative <code>kubectl create service</code> không thể ghép với các Pod đã chạy sẵn trước khi tạo Service; hãy chạy <code>kubectl rollout restart deployment/web</code> để gắn lại endpoint."
    ]
   ],
   "so_dung": 1,
   "gtEn": "<code>kubectl create service clusterip &lt;name&gt;</code> hardcodes the selector <code>app=&lt;name&gt;</code>, which mismatches Pods labeled <code>app=web</code> whenever the Service name differs from the Deployment name. Either patch/edit the selector on <code>web-svc</code> to <code>app=web</code>, or delete the existing <code>web-svc</code> first (otherwise <code>expose</code> fails with <code>AlreadyExists</code>) and run <code>kubectl expose deployment web --name=web-svc --port=80</code> to copy the Deployment's selector automatically; restarting the Deployment never fixes a mismatched selector.",
   "gtVi": "Lệnh <code>kubectl create service clusterip &lt;tên&gt;</code> tự gán selector <code>app=&lt;tên&gt;</code> nên khi tên Service khác tên Deployment thì selector <code>app=web-svc</code> sẽ không khớp nhãn Pod <code>app=web</code>. Bạn có thể sửa trực tiếp selector của <code>web-svc</code> thành <code>app=web</code>, hoặc xoá Service <code>web-svc</code> cũ trước (nếu không <code>expose</code> sẽ báo lỗi <code>AlreadyExists</code>) rồi chạy <code>kubectl expose deployment web --name=web-svc --port=80</code> để tự lấy đúng selector từ Deployment; restart Deployment không bao giờ sửa được lỗi lệch selector."
  },
  {
   "ch": 12,
   "nguon": "cka-12-2-meo-thi",
   "en": "<p>In a CKA exam environment, Task 3 requires <code>ssh cka-host-3</code> followed by <code>sudo -i</code> to repair a control plane. After finishing Task 3, you read Task 4 (which specifies <code>ssh cka-host-4</code>) and stay in the same shell without exiting first, trying either <code>ssh cka-host-4</code> or running <code>kubectl apply</code> right away. What goes wrong, and what habit prevents it?</p>",
   "vi": "<p>Trong phòng thi CKA, câu 3 yêu cầu <code>ssh cka-host-3</code> rồi <code>sudo -i</code> để sửa control plane. Xong câu 3, bạn đọc câu 4 (yêu cầu <code>ssh cka-host-4</code>) nhưng giữ nguyên cửa sổ shell đó không thoát ra, rồi gõ ngay <code>ssh cka-host-4</code> hoặc chạy luôn <code>kubectl apply</code>. Chuyện gì sai và thói quen nào chặn được nó?</p>",
   "pa": [
    [
     "Nested SSH between exam hosts is unsupported and <code>kubectl</code> hits Task 3's cluster instead of Task 4's; always <code>exit</code> root and SSH back to <code>base</code>, then check <code>hostname</code>.",
     "Không hỗ trợ SSH lồng từ host này sang host khác và <code>kubectl</code> sẽ đánh nhầm cụm của câu 3; luôn <code>exit</code> khỏi root rồi thoát SSH về <code>base</code> và kiểm bằng <code>hostname</code>."
    ],
    [
     "Nested SSH works directly, but <code>sudo -i</code> hides your <code>kubeconfig</code>; running <code>exit</code> once to leave root lets you run Task 4's <code>kubectl</code> commands safely from <code>cka-host-3</code>.",
     "SSH lồng chạy bình thường nhưng <code>sudo -i</code> che mất <code>kubeconfig</code>; chỉ cần gõ <code>exit</code> một lần thoát root là có thể chạy an toàn các lệnh <code>kubectl</code> của câu 4 ngay trên <code>cka-host-3</code>."
    ],
    [
     "The <code>base</code> machine holds a combined <code>kubeconfig</code> with contexts for every task, so you should skip SSH altogether and switch clusters using <code>kubectl config use-context</code> on <code>base</code>.",
     "Máy gốc <code>base</code> đã có sẵn một tệp <code>kubeconfig</code> chung chứa context cho mọi câu, nên bỏ qua bước SSH và chỉ cần đổi cụm bằng <code>kubectl config use-context</code> ngay trên <code>base</code>."
    ],
    [
     "Running <code>kubectl apply</code> on <code>cka-host-3</code> routes to <code>cka-host-4</code> automatically when the manifest specifies Task 4's namespace.",
     "Chạy <code>kubectl apply</code> trên <code>cka-host-3</code> sẽ tự định tuyến sang <code>cka-host-4</code> miễn là tệp YAML ghi đúng tên namespace của câu 4."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Per the exam instructions, <code>base</code> has no <code>kubectl</code>, each task's tools live on its assigned host, and SSHing from one task host into another is not supported. Exiting both <code>sudo -i</code> and SSH back to <code>base</code> (and confirming with <code>hostname</code>) prevents accidentally applying Task 4's manifests onto Task 3's cluster.",
   "gtVi": "Theo hướng dẫn phòng thi, máy gốc <code>base</code> không cài <code>kubectl</code>, công cụ nằm trên từng host chỉ định, và không hỗ trợ SSH lồng từ host này sang host kia. Luôn <code>exit</code> hai lần (thoát root và thoát SSH) về <code>base</code> rồi kiểm bằng <code>hostname</code> sẽ tránh chạy nhầm manifest câu 4 lên cụm câu 3."
  },
  {
   "ch": 12,
   "nguon": "cka-12-3-cau-hoi",
   "en": "<p>A rack power outage shuts down 2 of 3 control-plane nodes in a self-hosted Kubernetes cluster, while all disks remain intact. The single surviving control plane cannot commit writes (<code>1/3 &lt; 2</code>), and workload Pods on workers keep serving traffic. A teammate wants to run <code>etcdutl snapshot restore</code> from yesterday's backup on the surviving node right away. What is the right decision?</p>",
   "vi": "<p>Mất điện tủ rack làm tắt đột ngột 2 trên 3 node control plane của một cụm Kubernetes tự host, nhưng ổ đĩa của cả hai máy vẫn còn nguyên. Control plane duy nhất còn lại không ghi được (<code>1/3 &lt; 2</code>), còn các Pod ứng dụng trên worker vẫn phục vụ khách. Một đồng đội muốn chạy ngay <code>etcdutl snapshot restore</code> từ bản sao lưu hôm qua trên máy còn sống. Quyết định nào là đúng?</p>",
   "pa": [
    [
     "Do not restore yesterday's snapshot yet; power the two stopped nodes back on and start <code>etcd</code> so quorum returns naturally without losing changes since yesterday.",
     "Chưa khôi phục bản sao lưu hôm qua; bật lại hai máy bị tắt và khởi động <code>etcd</code> để quorum tự quay lại mà không làm mất các thay đổi từ hôm qua tới giờ."
    ],
    [
     "Restore yesterday's snapshot immediately onto <code>/var/lib/etcd</code> of the surviving node, because losing Raft quorum permanently corrupts the data directory on stopped members.",
     "Khôi phục ngay bản sao lưu hôm qua vào <code>/var/lib/etcd</code> của máy còn sống, vì khi mất quorum Raft thì thư mục dữ liệu trên hai máy bị tắt đã bị hỏng vĩnh viễn."
    ],
    [
     "Run <code>etcdctl member remove</code> for both powered-off members from the surviving node to shrink the cluster to one member and resume writes before the rack comes back.",
     "Chạy <code>etcdctl member remove</code> cho cả hai thành viên bị tắt ngay trên máy còn sống để thu cụm về một thành viên và ghi lại được trước khi tủ rack có điện."
    ],
    [
     "Restart <code>kubelet</code> on all worker nodes first, because existing workload Pods stop serving traffic the moment <code>etcd</code> loses quorum and cannot reconnect automatically.",
     "Khởi động lại <code>kubelet</code> trên mọi worker trước tiên, vì các Pod ứng dụng đang chạy sẽ ngừng phục vụ ngay khi <code>etcd</code> mất quorum và không tự kết nối lại được."
    ]
   ],
   "so_dung": 1,
   "gtEn": "When nodes merely lose power and their disks are intact, bringing the stopped <code>etcd</code> members back online restores quorum with zero data loss—restoring yesterday's snapshot would unnecessarily wipe 24 hours of cluster state. Meanwhile, <code>etcdctl member remove</code> is a cluster write that itself requires quorum, so it cannot succeed with only 1 of 3 members up.",
   "gtVi": "Khi máy chỉ mất điện tạm mà ổ đĩa còn nguyên, bật máy và khởi động lại <code>etcd</code> sẽ đưa quorum trở lại mà không mất dữ liệu nào—khôi phục snapshot hôm qua sẽ xoá oan toàn bộ thay đổi trong 24 giờ qua. Còn <code>etcdctl member remove</code> bản thân nó cũng là thao tác ghi cần quorum nên sẽ thất bại khi chỉ còn 1/3 thành viên sống."
  },
  {
   "ch": 13,
   "nguon": "cka-13-1-dung-cum",
   "en": "<p>You built a 3-node kubeadm cluster with <code>serverTLSBootstrap: true</code> in <code>KubeletConfiguration</code>, installed Calico, and confirmed all three nodes are <code>Ready</code>. However, <code>kubectl run dnstest --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default</code> fails with <code>remote error: tls: internal error</code>, and <code>kubectl top nodes</code> reports <code>Metrics API not available</code>. What is the most likely cause and proper fix?</p>",
   "vi": "<p>Bạn dựng cụm kubeadm 3 node có bật <code>serverTLSBootstrap: true</code> trong <code>KubeletConfiguration</code>, đã cài Calico và cả ba node đều <code>Ready</code>. Nhưng khi chạy <code>kubectl run dnstest --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default</code> thì báo <code>remote error: tls: internal error</code>, còn <code>kubectl top nodes</code> báo <code>Metrics API not available</code>. Nguyên nhân khả dĩ nhất và cách sửa đúng là gì?</p>",
   "pa": [
    [
     "Each node's <code>kubelet-serving</code> CSR is still <code>Pending</code>; verify node names/IPs with <code>kubectl describe csr</code> and approve them via <code>kubectl certificate approve</code>.",
     "CSR <code>kubelet-serving</code> của ba node vẫn <code>Pending</code>; kiểm tên và IP node bằng <code>kubectl describe csr</code> rồi duyệt bằng <code>kubectl certificate approve</code>."
    ],
    [
     "<code>serverTLSBootstrap: true</code> conflicts with <code>metrics-server</code>; add <code>--kubelet-insecure-tls</code> to <code>metrics-server</code> and disable <code>serverTLSBootstrap</code> on every node.",
     "<code>serverTLSBootstrap: true</code> xung đột với <code>metrics-server</code>; thêm cờ <code>--kubelet-insecure-tls</code> vào <code>metrics-server</code> và tắt <code>serverTLSBootstrap</code> trên mọi node."
    ],
    [
     "Calico overwrote <code>apiserver.crt</code> during CNI install; run <code>kubeadm certs renew apiserver</code> and restart <code>kube-apiserver</code>.",
     "Calico đã ghi đè <code>apiserver.crt</code> lúc cài CNI; chạy <code>kubeadm certs renew apiserver</code> rồi khởi động lại <code>kube-apiserver</code>."
    ],
    [
     "The <code>apiserver</code> cannot reach worker port <code>10250</code> because Calico's <code>VXLANCrossSubnet</code> blocks host-network traffic; switch Calico to <code>encapsulation: None</code>.",
     "<code>apiserver</code> không gọi được cổng <code>10250</code> của worker vì chế độ <code>VXLANCrossSubnet</code> của Calico chặn lưu lượng host-network; đổi Calico sang <code>encapsulation: None</code>."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With <code>serverTLSBootstrap: true</code>, <code>kubelet</code> stops using a self-signed serving cert and submits a <code>kubernetes.io/kubelet-serving</code> CSR that Kubernetes does not auto-approve. Until an admin verifies and approves those CSRs, TLS connections from <code>kube-apiserver</code> (<code>logs</code>/<code>exec</code>/<code>run -it</code>) and <code>metrics-server</code> to port <code>10250</code> fail with <code>tls: internal error</code>; disabling bootstrap and using <code>--kubelet-insecure-tls</code> weakens security instead of fixing the root cause.",
   "gtVi": "Khi bật <code>serverTLSBootstrap: true</code>, <code>kubelet</code> không tự ký chứng chỉ phục vụ nữa mà gửi CSR <code>kubernetes.io/kubelet-serving</code> chờ quản trị viên duyệt tay. Chưa duyệt thì mọi kết nối TLS tới cổng <code>10250</code> của <code>kubelet</code> (từ <code>logs</code>/<code>exec</code>/<code>run -it</code> và <code>metrics-server</code>) đều lỗi <code>tls: internal error</code>; tắt cờ này và dùng <code>--kubelet-insecure-tls</code> là mở khe hở bảo mật thay vì sửa gốc."
  },
  {
   "ch": 13,
   "nguon": "cka-13-2-van-hanh",
   "en": "<p>Namespace <code>team-b</code> has a <code>ResourceQuota</code> named <code>team-quota</code> with <code>requests.cpu: 500m</code>. Deployment <code>iot-ingest</code> runs 2 replicas (<code>200m</code> CPU request each) with default rolling update (<code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>). After <code>rollout restart</code>, it stalls with <code>FailedCreate: exceeded quota: team-quota, requested: requests.cpu=200m, used: requests.cpu=400m, limited: requests.cpu=500m</code>. An engineer creates a second <code>ResourceQuota</code> named <code>team-quota-extra</code> with <code>requests.cpu: 700m</code> in <code>team-b</code>. What happens, and what actually fixes it?</p>",
   "vi": "<p>Namespace <code>team-b</code> có <code>ResourceQuota</code> tên <code>team-quota</code> đặt <code>requests.cpu: 500m</code>. Deployment <code>iot-ingest</code> chạy 2 bản sao (mỗi Pod request <code>200m</code> CPU) với cấu hình rolling update mặc định (<code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>). Sau <code>rollout restart</code>, rollout kẹt với lỗi <code>FailedCreate: exceeded quota: team-quota, requested: requests.cpu=200m, used: requests.cpu=400m, limited: requests.cpu=500m</code>. Một kỹ sư tạo thêm <code>ResourceQuota</code> thứ hai tên <code>team-quota-extra</code> đặt <code>requests.cpu: 700m</code> trong <code>team-b</code>. Chuyện gì xảy ra và cách sửa đúng là gì?</p>",
   "pa": [
    [
     "All quotas in a namespace are enforced together (the stricter <code>500m</code> limit still blocks); patch <code>team-quota</code> to at least <code>600m</code> or set <code>maxSurge: 0, maxUnavailable: 1</code>.",
     "Mọi quota trong cùng namespace đều áp dụng đồng thời (trần chặt hơn <code>500m</code> vẫn chặn); cần patch <code>team-quota</code> lên ít nhất <code>600m</code> hoặc đặt <code>maxSurge: 0, maxUnavailable: 1</code>."
    ],
    [
     "The newer <code>team-quota-extra</code> (<code>700m</code>) overrides <code>team-quota</code> (<code>500m</code>) by creation timestamp, so the third surge Pod is created immediately and the rollout completes.",
     "<code>team-quota-extra</code> (<code>700m</code>) tạo sau sẽ ghi đè lên <code>team-quota</code> (<code>500m</code>) theo thời điểm tạo, nên Pod surge thứ ba lập tức được tạo và rollout chạy xong."
    ],
    [
     "Kubernetes sums every <code>ResourceQuota</code> in a namespace (<code>500m + 700m = 1200m</code>), unblocking the rollout while keeping <code>team-quota</code> intact for baseline accounting.",
     "Kubernetes cộng dồn mọi <code>ResourceQuota</code> trong cùng namespace (<code>500m + 700m = 1200m</code>), giúp thông rollout trong khi vẫn giữ nguyên <code>team-quota</code> làm mức nền."
    ],
    [
     "Default <code>maxUnavailable: 25%</code> on 2 replicas rounds up to 1, so deleting one old Pod manually unblocks the surge and permanently prevents quota errors on future rollouts.",
     "Mặc định <code>maxUnavailable: 25%</code> trên 2 bản sao làm tròn lên thành 1, nên chỉ cần xoá tay một Pod cũ là thông surge và chặn vĩnh viễn lỗi quota cho các lần rollout sau."
    ]
   ],
   "so_dung": 1,
   "gtEn": "With 2 replicas, default <code>maxSurge: 25%</code> rounds up to 1 and <code>maxUnavailable: 25%</code> rounds down to 0, so rolling update needs a temporary 3rd Pod (<code>600m</code> total CPU). When multiple <code>ResourceQuota</code> objects exist in one namespace, every quota must be satisfied—creating a looser second quota does not override or add to <code>500m</code>, so you must patch <code>team-quota</code> or change the Deployment strategy.",
   "gtVi": "Với 2 bản sao, mặc định <code>maxSurge: 25%</code> làm tròn lên thành 1 còn <code>maxUnavailable: 25%</code> làm tròn xuống thành 0, nên rollout cần tạm 3 Pod (tổng <code>600m</code> CPU). Khi có nhiều <code>ResourceQuota</code> trong một namespace, Pod phải thoả mãn tất cả nên tạo quota thứ hai rộng hơn không ghi đè hay cộng dồn được—phải patch <code>team-quota</code> hoặc đổi chiến lược rollout."
  },
  {
   "ch": 13,
   "nguon": "cka-13-3-dien-tap-su-co",
   "en": "<p>Someone accidentally runs <code>kubectl delete namespace team-b</code> on a Git-managed cluster. Every manifest for <code>team-b</code> (Namespace, ResourceQuota, LimitRange, NetworkPolicy, RoleBinding, stateless Deployments) is stored in a Kustomize directory with <code>kustomization.yaml</code> in Git, while <code>team-a</code> and other namespaces received several valid production updates since the last <code>etcd</code> snapshot 2 hours ago. A colleague recommends restoring that snapshot \"to be safe.\" Why is that wrong, and what should you do instead?</p>",
   "vi": "<p>Có người lỡ tay chạy <code>kubectl delete namespace team-b</code> trên một cụm quản lý cấu hình bằng Git. Toàn bộ manifest của <code>team-b</code> (Namespace, ResourceQuota, LimitRange, NetworkPolicy, RoleBinding và các Deployment không trạng thái) đều nằm trong một thư mục Kustomize có <code>kustomization.yaml</code> trên Git, còn <code>team-a</code> và các namespace khác vừa có nhiều thay đổi hợp lệ kể từ bản snapshot <code>etcd</code> cách đây 2 giờ. Một đồng nghiệp khuyên khôi phục bản snapshot đó \"cho chắc\". Vì sao cách đó sai và bạn nên làm gì?</p>",
   "pa": [
    [
     "An <code>etcd</code> restore rewinds the whole cluster by 2 hours, wiping valid changes in <code>team-a</code>; since <code>etcd</code> is healthy and <code>team-b</code> is in Git, run <code>kubectl apply -k</code>.",
     "Khôi phục <code>etcd</code> cuốn cả cụm lùi 2 giờ và mất thay đổi hợp lệ ở <code>team-a</code>; vì <code>etcd</code> khoẻ và <code>team-b</code> nằm trong Git, chỉ cần áp lại bằng <code>kubectl apply -k</code>."
    ],
    [
     "An <code>etcd</code> snapshot restore selectively recovers only missing namespaces and merges them with live state, so it is safe here—just slower than running <code>kubectl apply -k</code>.",
     "Khôi phục snapshot <code>etcd</code> chỉ chọn lọc dựng lại các namespace đã bị xoá rồi trộn với trạng thái hiện tại, nên làm vậy vẫn an toàn—chỉ chậm hơn chạy <code>kubectl apply -k</code>."
    ],
    [
     "<code>etcdutl snapshot restore</code> cannot recreate deleted namespaces after <code>NamespaceLifecycle</code> finishes, so run <code>kubeadm reset</code> first.",
     "<code>etcdutl snapshot restore</code> không dựng lại được namespace sau khi <code>NamespaceLifecycle</code> xoá xong, nên phải <code>kubeadm reset</code> trước."
    ],
    [
     "You should run <code>etcdutl snapshot restore</code> directly into the live <code>/var/lib/etcd</code> directory while <code>kube-apiserver</code> stays up so <code>team-a</code> avoids any API interruption.",
     "Bạn nên chạy <code>etcdutl snapshot restore</code> trực tiếp vào thư mục <code>/var/lib/etcd</code> đang chạy trong lúc giữ <code>kube-apiserver</code> mở để <code>team-a</code> không bị gián đoạn gọi API."
    ]
   ],
   "so_dung": 1,
   "gtEn": "Restoring <code>etcd</code> is a cluster-wide rollback: it replaces all cluster state with the snapshot and destroys every valid change made afterward across every namespace. When <code>etcd</code> itself is healthy and the deleted namespace is fully declared in a Kustomize directory in Git, running <code>kubectl apply -k</code> recovers <code>team-b</code> in minutes without touching <code>team-a</code>.",
   "gtVi": "Khôi phục snapshot <code>etcd</code> là đưa toàn bộ cụm về quá khứ, không có chế độ trộn từng namespace, nên sẽ xoá sạch mọi thay đổi hợp lệ ở <code>team-a</code> và các namespace khác sau thời điểm chụp. Khi <code>etcd</code> vẫn khoẻ và mọi tài nguyên của <code>team-b</code> nằm trong thư mục Kustomize trên Git, chạy <code>kubectl apply -k</code> là cách nhanh và không gây thiệt hại phụ."
  },
  {
   "ch": 13,
   "nguon": "cka-13-3-dien-tap-su-co",
   "en": "<p>A <code>default-deny-egress</code> NetworkPolicy (<code>podSelector: {}</code>, <code>policyTypes: [Egress]</code>) is applied to namespace <code>team-a</code>, where <code>labflow-web</code> serves inbound HTTP requests without making outbound calls. <code>kubectl -n team-a get pods</code> still shows <code>labflow-web</code> as <code>1/1 Ready</code> and external HTTP requests still return <code>200 OK</code>, yet a debug Pod in <code>team-a</code> times out on <code>nslookup kubernetes.default</code>. Which explanation and fix are accurate?</p>",
   "vi": "<p>Một NetworkPolicy <code>default-deny-egress</code> (<code>podSelector: {}</code>, <code>policyTypes: [Egress]</code>) vừa được áp vào namespace <code>team-a</code>, nơi <code>labflow-web</code> chỉ phục vụ HTTP đi vào mà không gọi ra ngoài. <code>kubectl -n team-a get pods</code> vẫn thấy <code>labflow-web</code> ở trạng thái <code>1/1 Ready</code> và khách gọi HTTP vẫn nhận <code>200 OK</code>, nhưng một Pod thử trong <code>team-a</code> lại bị hết thời gian chờ khi chạy <code>nslookup kubernetes.default</code>. Cách hiểu và cách sửa nào là đúng?</p>",
   "pa": [
    [
     "Egress rules allow established inbound replies and probes while blocking new outbound traffic like DNS; add an egress policy opening both <code>UDP</code> and <code>TCP</code> port <code>53</code> to CoreDNS.",
     "Luật egress không chặn gói trả lời kết nối vào hay probe nhưng chặn mọi kết nối mới ra ngoài gồm DNS; thêm một chính sách egress mở cả <code>UDP</code> và <code>TCP</code> cổng <code>53</code> tới CoreDNS."
    ],
    [
     "<code>default-deny-egress</code> only affects Pods created after the policy was applied, leaving <code>labflow-web</code> untouched until restarted; add an egress rule allowing <code>UDP</code> port <code>53</code> only, since DNS never uses <code>TCP</code>.",
     "<code>default-deny-egress</code> chỉ áp cho các Pod tạo sau khi áp chính sách nên <code>labflow-web</code> chưa bị ảnh hưởng cho tới khi khởi động lại; chỉ cần mở <code>UDP</code> cổng <code>53</code> vì DNS không bao giờ dùng <code>TCP</code>."
    ],
    [
     "Because NetworkPolicies override each other by name, you must edit or delete <code>default-deny-egress</code> before adding DNS rules, otherwise the deny policy will always take precedence over any allow policy.",
     "Vì các NetworkPolicy ghi đè lẫn nhau theo tên, bạn buộc phải sửa hoặc xoá <code>default-deny-egress</code> trước khi thêm luật DNS, nếu không chính sách chặn mặc định sẽ luôn thắng mọi chính sách mở."
    ],
    [
     "Applying an egress policy in <code>team-a</code> broke CoreDNS endpoints inside <code>kube-system</code>; scale <code>deployment/coredns</code> and restart the CNI DaemonSet across all workers to restore DNS.",
     "Áp chính sách chiều đi ở <code>team-a</code> làm hỏng endpoint của CoreDNS trong <code>kube-system</code>; hãy scale lại <code>deployment/coredns</code> và khởi động lại DaemonSet CNI trên mọi worker để khôi phục DNS."
    ]
   ],
   "so_dung": 1,
   "gtEn": "NetworkPolicies are additive (union of allowed rules), and egress rules do not block return packets of already-established inbound connections—so an app that never calls outbound stays green on probes even while DNS is completely blocked. Adding a separate allow-DNS policy (opening both <code>UDP</code> and <code>TCP</code> port <code>53</code>, since truncated/large DNS replies fall back to TCP) fixes DNS without deleting <code>default-deny-egress</code>.",
   "gtVi": "Các NetworkPolicy cộng dồn với nhau (hợp các quy tắc cho phép), và luật egress không chặn gói phản hồi của kết nối vào đã thiết lập nên app không gọi ra ngoài vẫn xanh probe dù DNS đã bị khoá. Chỉ cần thêm chính sách mở cả <code>UDP</code> lẫn <code>TCP</code> cổng <code>53</code> (vì phản hồi DNS lớn phải chuyển sang TCP) tới CoreDNS mà không cần xoá <code>default-deny-egress</code>."
  },
  {
   "ch": 13,
   "nguon": "cka-13-4-ban-giao",
   "en": "<p>During a hand-over audit on a kubeadm v1.37 cluster, an engineer checks who still holds <code>cluster-admin</code> privileges and verifies the certificate-renewal runbook. Which TWO statements are true? (Choose TWO)</p>",
   "vi": "<p>Trong buổi rà soát bàn giao một cụm kubeadm v1.37, một kỹ sư kiểm tra ai còn giữ quyền <code>cluster-admin</code> và đối chiếu runbook gia hạn chứng chỉ. HAI phát biểu nào sau đây là đúng? (Chọn HAI)</p>",
   "pa": [
    [
     "Deleting a <code>ClusterRoleBinding</code> revokes privileges granted via that binding (such as <code>kubeadm:cluster-admins</code> for <code>admin.conf</code>), but cannot revoke a client certificate with <code>O=system:masters</code> (such as <code>super-admin.conf</code>).",
     "Xoá <code>ClusterRoleBinding</code> thu hồi được quyền cấp qua binding đó (như <code>kubeadm:cluster-admins</code> của <code>admin.conf</code>), nhưng không thu hồi được chứng chỉ client mang <code>O=system:masters</code> (như <code>super-admin.conf</code>)."
    ],
    [
     "On a multi-control-plane (HA) cluster, <code>kubeadm certs renew</code> only updates certificates on the local node, so renewal and static-Pod restarts must be run on each control plane one at a time.",
     "Trên cụm nhiều control plane (HA), <code>kubeadm certs renew</code> chỉ gia hạn chứng chỉ trên máy cục bộ nên phải chạy bước gia hạn và khởi động lại static Pod lần lượt trên từng control plane."
    ],
    [
     "Filtering <code>kubectl get clusterrolebindings</code> for <code>roleRef.name == \"cluster-admin\"</code> guarantees you see every credential with superuser access, including certificates with <code>O=system:masters</code>.",
     "Lọc <code>kubectl get clusterrolebindings</code> theo <code>roleRef.name == \"cluster-admin\"</code> đảm bảo liệt kê đủ mọi thông tin đăng nhập có quyền tối cao, bao gồm cả chứng chỉ mang <code>O=system:masters</code>."
    ],
    [
     "Running <code>kubeadm certs renew all</code> on a control plane automatically reloads the renewed certificates into the running <code>kube-apiserver</code> process and updates every user's <code>~/.kube/config</code> copy.",
     "Chạy <code>kubeadm certs renew all</code> trên control plane sẽ tự động nạp lại chứng chỉ mới vào tiến trình <code>kube-apiserver</code> đang chạy và tự cập nhật bản sao <code>~/.kube/config</code> của mọi người dùng."
    ],
    [
     "Because Kubernetes lets admins revoke individual client certificates with <code>kubectl certificate deny</code>, a leaked <code>super-admin.conf</code> can be invalidated immediately without rotating the cluster CA.",
     "Vì Kubernetes cho phép thu hồi từng chứng chỉ client riêng lẻ bằng <code>kubectl certificate deny</code>, một tệp <code>super-admin.conf</code> bị lộ có thể bị vô hiệu hoá ngay mà không cần xoay CA của cụm."
    ]
   ],
   "so_dung": 2,
   "gtEn": "Since kubeadm 1.29, <code>admin.conf</code> uses group <code>kubeadm:cluster-admins</code> via a <code>ClusterRoleBinding</code> (revocable by deleting the binding), whereas <code>super-admin.conf</code> uses <code>O=system:masters</code>, which bypasses RBAC completely and is invisible to <code>ClusterRoleBinding</code> audits until expiry or CA rotation. Also, <code>kubeadm certs renew</code> acts only on local files, requires restarting static Pods and recopying <code>admin.conf</code>, and must be performed node by node on HA control planes.",
   "gtVi": "Từ kubeadm 1.29, <code>admin.conf</code> thuộc nhóm <code>kubeadm:cluster-admins</code> qua <code>ClusterRoleBinding</code> nên thu hồi được bằng cách xoá binding, còn <code>super-admin.conf</code> mang <code>O=system:masters</code> đi thẳng qua mặt RBAC (không hiện khi rà <code>ClusterRoleBinding</code> và không thu hồi lẻ được nếu chưa hết hạn hay xoay CA). Đồng thời <code>kubeadm certs renew</code> chỉ đổi tệp trên máy chạy lệnh, cần khởi động lại static Pod, chép lại <code>admin.conf</code> và làm từng máy một trên cụm HA."
  }
 ],
 "lap_trinh": [
  {
   "id": "PT3-A",
   "points": 4,
   "en": "<p>Before a storage maintenance window, an on-call admin exports a pipe-delimited (<code>|</code>) snapshot of StorageClasses, PersistentVolumes, and PersistentVolumeClaims to audit static binding, expansion requests, and reclaim-policy risks. Implement the Bash function <code>audit_storage_binding</code> that reads the snapshot from <code>stdin</code> and prints a deterministic ASCII report.</p><p><b>Input rules:</b> Ignore blank lines, comment lines starting with <code>#</code> (after optional whitespace), and header lines whose first field is <code>TYPE</code>. Trim leading and trailing spaces around every <code>|</code>-delimited field. Names/IDs are unique within each record type (<code>SC</code>, <code>PV</code>, <code>PVC</code>), and comma-separated lists (such as <code>access_modes_csv</code>) contain no spaces around commas (trimming each item is also safe). Three record types appear:</p><ul><li><code>SC|&lt;name&gt;|&lt;binding_mode&gt;|&lt;reclaim_policy&gt;|&lt;allow_expand&gt;</code> — <code>binding_mode</code> is <code>Immediate</code> or <code>WaitForFirstConsumer</code>; <code>allow_expand</code> is <code>true</code> or <code>false</code>.</li><li><code>PV|&lt;name&gt;|&lt;cap_gi&gt;|&lt;access_modes_csv&gt;|&lt;reclaim_policy&gt;|&lt;phase&gt;|&lt;class&gt;|&lt;claim_ref&gt;</code> — <code>cap_gi</code> is an integer (GiB); <code>access_modes_csv</code> is a comma-separated list of modes (e.g. <code>RWO,RWOP</code>); <code>phase</code> is <code>Available</code>, <code>Bound</code>, <code>Released</code>, or <code>Failed</code>; <code>class</code> is a StorageClass name or <code>-</code> for empty class (<code>\"\"</code>); <code>claim_ref</code> is <code>ns/pvc</code> or <code>-</code>.</li><li><code>PVC|&lt;ns/name&gt;|&lt;req_gi&gt;|&lt;access_mode&gt;|&lt;class&gt;|&lt;has_pod&gt;|&lt;target_gi&gt;</code> — every <code>PVC</code> record represents an unbound/pending claim to be evaluated against <code>Available</code> PVs (PVs that start in phase <code>Bound</code> belong to already-bound claims not listed as <code>PVC</code> records); <code>has_pod</code> is <code>yes</code> or <code>no</code>; <code>target_gi</code> is the requested expanded size (<code>0</code> or equal to <code>req_gi</code> means no expansion requested).</li></ul><p><b>Evaluation &amp; output format (pure ASCII):</b></p><ol><li>Process all <code>PVC</code> records in <code>LC_ALL=C</code> ascending order of <code>&lt;ns/name&gt;</code> (denoted <code>pvc.id</code> below). For each PVC, print:<br><code>PVC &lt;ns/name&gt; BIND=&lt;bind_status&gt; EXPAND=&lt;expand_status&gt;</code><ul><li><b>Binding (<code>&lt;bind_status&gt;</code>):</b> If <code>class != \"-\"</code>, the SC exists, its <code>binding_mode</code> is <code>WaitForFirstConsumer</code>, and <code>has_pod == \"no\"</code>, output <code>PENDING:WAIT_CONSUMER</code> (do not bind any PV). Otherwise, find all PVs currently in phase <code>Available</code> matching ALL four gates: (a) <code>pv.class == pvc.class</code>; (b) <code>pv.cap_gi &gt;= pvc.req_gi</code>; (c) <code>pvc.access_mode</code> equals an exact comma-separated token in <code>pv.access_modes_csv</code> (so <code>RWO</code> must NOT match <code>RWOP</code>); (d) <code>pv.claim_ref == \"-\"</code> or <code>pv.claim_ref == pvc.id</code>. If any match, pick the one with the smallest <code>cap_gi</code> (break ties by lexicographically smallest PV name under <code>LC_ALL=C</code>), mark that PV as <code>Bound</code> with <code>claim_ref = pvc.id</code> so later PVCs cannot reuse it, and output <code>BOUND:&lt;pv_name&gt;</code>. If none match, output <code>PENDING:NO_CLASS</code> when <code>class != \"-\"</code> and no matching <code>SC</code> record exists, else <code>PENDING:NO_PV</code>.</li><li><b>Expansion (<code>&lt;expand_status&gt;</code>):</b> If <code>target_gi == 0</code> or <code>target_gi == req_gi</code>, output <code>NONE</code>. Else if <code>target_gi &lt; req_gi</code>, output <code>REJECT_SHRINK</code>. Else if <code>class != \"-\"</code>, the SC exists, and <code>allow_expand == \"true\"</code>, output <code>OK</code>. Else output <code>REJECT_CLASS</code>.</li></ul></li><li>Next, in <code>LC_ALL=C</code> ascending order of PV name, print one line for every PV still in phase <code>Released</code>:<br><code>ALERT_RELEASED &lt;pv_name&gt; claim=&lt;claim_ref&gt; policy=&lt;reclaim_policy&gt;</code></li><li>Next, in <code>LC_ALL=C</code> ascending order of PV name, print one line for every PV in phase <code>Bound</code> (including both originally Bound and newly bound PVs) whose <code>reclaim_policy == \"Delete\"</code> and whose claim namespace (the part before <code>/</code> in <code>claim_ref</code>) is <code>prod</code> or starts with <code>prod-</code>:<br><code>ALERT_DELETE_PROD &lt;pv_name&gt; claim=&lt;claim_ref&gt;</code></li><li>Finally, print:<br><code>SUMMARY bound=&lt;n_bound&gt; pending=&lt;n_pending&gt; alerts=&lt;n_alerts&gt;</code><br>where <code>n_bound</code> counts PVCs with <code>BIND=BOUND:...</code>, <code>n_pending</code> counts PVCs with <code>BIND=PENDING:...</code>, and <code>n_alerts</code> counts all <code>ALERT_RELEASED</code> and <code>ALERT_DELETE_PROD</code> lines printed.</li></ol>",
   "vi": "<p>Trước kỳ bảo trì lưu trữ, người trực vận hành xuất một bản chụp ngăn cách bằng dấu gạch đứng (<code>|</code>) gồm các StorageClass, PersistentVolume và PersistentVolumeClaim để kiểm kê việc gắn PV tĩnh, yêu cầu mở rộng dung lượng và rủi ro chính sách thu hồi. Hãy cài đặt hàm Bash <code>audit_storage_binding</code> đọc dữ liệu từ <code>stdin</code> và in báo cáo ASCII tất định.</p><p><b>Quy tắc đầu vào:</b> Bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code> (sau khoảng trắng tuỳ chọn) và dòng tiêu đề có cột đầu là <code>TYPE</code>. Cắt bỏ khoảng trắng đầu/cuối ở mỗi trường ngăn cách bởi <code>|</code>. Tên/ID là duy nhất trong từng loại bản ghi (<code>SC</code>, <code>PV</code>, <code>PVC</code>), và danh sách ngăn cách bằng dấu phẩy (như <code>access_modes_csv</code>) không có khoảng trắng quanh dấu phẩy (cắt khoảng trắng từng phần tử cũng an toàn). Có ba loại bản ghi:</p><ul><li><code>SC|&lt;name&gt;|&lt;binding_mode&gt;|&lt;reclaim_policy&gt;|&lt;allow_expand&gt;</code> — <code>binding_mode</code> là <code>Immediate</code> hoặc <code>WaitForFirstConsumer</code>; <code>allow_expand</code> là <code>true</code> hoặc <code>false</code>.</li><li><code>PV|&lt;name&gt;|&lt;cap_gi&gt;|&lt;access_modes_csv&gt;|&lt;reclaim_policy&gt;|&lt;phase&gt;|&lt;class&gt;|&lt;claim_ref&gt;</code> — <code>cap_gi</code> là số nguyên (GiB); <code>access_modes_csv</code> là danh sách chế độ cách nhau bởi dấu phẩy (vd <code>RWO,RWOP</code>); <code>phase</code> là <code>Available</code>, <code>Bound</code>, <code>Released</code> hoặc <code>Failed</code>; <code>class</code> là tên StorageClass hoặc <code>-</code> cho class rỗng (<code>\"\"</code>); <code>claim_ref</code> là <code>ns/pvc</code> hoặc <code>-</code>.</li><li><code>PVC|&lt;ns/name&gt;|&lt;req_gi&gt;|&lt;access_mode&gt;|&lt;class&gt;|&lt;has_pod&gt;|&lt;target_gi&gt;</code> — mọi bản ghi <code>PVC</code> trong đầu vào đều là claim chưa gắn cần đối khớp với các PV pha <code>Available</code> (các PV đã <code>Bound</code> từ đầu thuộc về claim khác không liệt kê trong danh sách <code>PVC</code>); <code>has_pod</code> là <code>yes</code> hoặc <code>no</code>; <code>target_gi</code> là dung lượng muốn mở rộng (<code>0</code> hoặc bằng <code>req_gi</code> nghĩa là không xin mở rộng).</li></ul><p><b>Quy tắc đánh giá và định dạng đầu ra (chỉ dùng ASCII):</b></p><ol><li>Xử lý các bản ghi <code>PVC</code> theo thứ tự tăng dần <code>LC_ALL=C</code> của <code>&lt;ns/name&gt;</code> (ký hiệu là <code>pvc.id</code> bên dưới). Với mỗi PVC, in:<br><code>PVC &lt;ns/name&gt; BIND=&lt;bind_status&gt; EXPAND=&lt;expand_status&gt;</code><ul><li><b>Gắn PV (<code>&lt;bind_status&gt;</code>):</b> Nếu <code>class != \"-\"</code>, SC tồn tại, <code>binding_mode</code> là <code>WaitForFirstConsumer</code> và <code>has_pod == \"no\"</code> thì in <code>PENDING:WAIT_CONSUMER</code> (chưa gắn PV nào). Ngược lại, tìm mọi PV đang có <code>phase == \"Available\"</code> qua đủ bốn cổng: (a) <code>pv.class == pvc.class</code>; (b) <code>pv.cap_gi &gt;= pvc.req_gi</code>; (c) <code>pvc.access_mode</code> khớp chính xác một phần tử cách nhau bằng dấu phẩy trong <code>pv.access_modes_csv</code> (vì vậy <code>RWO</code> KHÔNG được khớp <code>RWOP</code>); (d) <code>pv.claim_ref == \"-\"</code> hoặc <code>pv.claim_ref == pvc.id</code>. Nếu có ít nhất một PV khớp, chọn PV có <code>cap_gi</code> nhỏ nhất (bằng nhau thì chọn tên PV nhỏ nhất theo <code>LC_ALL=C</code>), đánh dấu PV đó thành <code>Bound</code> với <code>claim_ref = pvc.id</code> để các PVC sau không dùng lại được, và in <code>BOUND:&lt;pv_name&gt;</code>. Nếu không có PV nào khớp, in <code>PENDING:NO_CLASS</code> khi <code>class != \"-\"</code> và không có bản ghi <code>SC</code> tương ứng, ngược lại in <code>PENDING:NO_PV</code>.</li><li><b>Mở rộng (<code>&lt;expand_status&gt;</code>):</b> Nếu <code>target_gi == 0</code> hoặc <code>target_gi == req_gi</code> thì in <code>NONE</code>. Ngược lại nếu <code>target_gi &lt; req_gi</code> thì in <code>REJECT_SHRINK</code>. Ngược lại nếu <code>class != \"-\"</code>, SC tồn tại và <code>allow_expand == \"true\"</code> thì in <code>OK</code>. Ngược lại in <code>REJECT_CLASS</code>.</li></ul></li><li>Tiếp theo, theo thứ tự tăng dần <code>LC_ALL=C</code> của tên PV, in một dòng cho mỗi PV vẫn đang ở pha <code>Released</code>:<br><code>ALERT_RELEASED &lt;pv_name&gt; claim=&lt;claim_ref&gt; policy=&lt;reclaim_policy&gt;</code></li><li>Tiếp theo, theo thứ tự tăng dần <code>LC_ALL=C</code> của tên PV, in một dòng cho mỗi PV đang ở pha <code>Bound</code> (gồm cả PV đã Bound từ đầu lẫn PV mới Bound ở bước 1) có <code>reclaim_policy == \"Delete\"</code> và namespace của claim (phần trước dấu <code>/</code> trong <code>claim_ref</code>) bằng <code>prod</code> hoặc bắt đầu bằng <code>prod-</code>:<br><code>ALERT_DELETE_PROD &lt;pv_name&gt; claim=&lt;claim_ref&gt;</code></li><li>Cuối cùng, in:<br><code>SUMMARY bound=&lt;n_bound&gt; pending=&lt;n_pending&gt; alerts=&lt;n_alerts&gt;</code><br>trong đó <code>n_bound</code> là số PVC có <code>BIND=BOUND:...</code>, <code>n_pending</code> là số PVC có <code>BIND=PENDING:...</code>, còn <code>n_alerts</code> là tổng số dòng <code>ALERT_RELEASED</code> và <code>ALERT_DELETE_PROD</code> đã in.</li></ol>",
   "cho": "STORAGE_CASE_1=$(cat <<'EOF'\n# Storage inventory snapshot with comments and irregular spacing\nTYPE | NAME | F3 | F4 | F5 | F6 | F7 | F8\nSC | local-wffc | WaitForFirstConsumer | Retain | false\nSC | ssd-expand | Immediate | Retain | true\nSC | fast-del | Immediate | Delete | false\n\nPV | pv-big | 50 | RWO | Retain | Available | ssd-expand | -\nPV | pv-fit-b | 20 | RWO | Retain | Available | ssd-expand | -\nPV | pv-fit-a | 20 | RWO | Retain | Available | ssd-expand | -\nPV | pv-rwop | 15 | RWOP | Retain | Available | ssd-expand | -\nPV | pv-del-prod | 30 | RWO | Delete | Available | fast-del | -\nPV | pv-old-rel | 25 | RWO | Retain | Released | local-wffc | prod-db/pg-old\nPV | pv-nfs | 40 | RWX | Retain | Available | - | -\nPV | pv-existing | 10 | RWO | Delete | Bound | fast-del | prod/cache\n\nPVC | prod-db/pg-main | 15 | RWO | ssd-expand | yes | 30\nPVC | prod-db/pg-wait | 10 | RWO | local-wffc | no | 0\nPVC | dev/shrink-me | 10 | RWO | ssd-expand | yes | 5\nPVC | prod-pay/ledger | 20 | RWO | fast-del | yes | 40\nPVC | team-a/bad-cls | 10 | RWO | missing-sc | yes | 0\nPVC | team-b/need-rwo | 10 | RWO | ssd-expand | yes | 10\nPVC | team-c/shared | 30 | RWX | - | yes | 50\nEOF\n)\n\nSTORAGE_CASE_2=$(cat <<'EOF'\n# Edge cases: claimRef reservation, contention for one PV, nonprod namespace\nSC | std | Immediate | Delete | false\nPV | pv-only | 10 | RWO | Delete | Available | std | -\nPV | pv-resv | 15 | RWO,RWOP | Retain | Available | std | team-a/reserved\nPV | pv-nonprod | 10 | RWO | Delete | Bound | std | nonprod/web\nPVC | team-a/c1 | 10 | RWO | std | yes | 10\nPVC | team-b/c2 | 10 | RWO | std | yes | 0\nPVC | team-a/reserved | 12 | RWOP | std | yes | 0\nEOF\n)",
   "viet": "audit_storage_binding() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1 ===\"\nprintf '%s\\n' \"$STORAGE_CASE_1\" | audit_storage_binding\necho \"=== CASE 2 ===\"\nprintf '%s\\n' \"$STORAGE_CASE_2\" | audit_storage_binding",
   "giai": "audit_storage_binding() {\n  LC_ALL=C awk -F'|' '\n  function trim(s) {\n    gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n    return s\n  }\n  function has_token(csv, tok,   a, n, i) {\n    n = split(csv, a, \",\")\n    for (i = 1; i <= n; i++) {\n      if (trim(a[i]) == tok) return 1\n    }\n    return 0\n  }\n  function sort_arr(arr, n,   i, j, tmp) {\n    for (i = 2; i <= n; i++) {\n      tmp = arr[i]\n      j = i - 1\n      while (j >= 1 && arr[j] > tmp) {\n        arr[j + 1] = arr[j]\n        j--\n      }\n      arr[j + 1] = tmp\n    }\n  }\n  {\n    line = trim($0)\n    if (line == \"\" || substr(line, 1, 1) == \"#\") next\n    t = trim($1)\n    if (t == \"TYPE\") next\n    if (t == \"SC\") {\n      name = trim($2)\n      sc_exists[name] = 1\n      sc_bind[name] = trim($3)\n      sc_reclaim[name] = trim($4)\n      sc_expand[name] = trim($5)\n    } else if (t == \"PV\") {\n      name = trim($2)\n      if (!(name in pv_seen)) {\n        pv_seen[name] = 1\n        pv_names[++n_pv] = name\n      }\n      pv_cap[name] = trim($3) + 0\n      pv_modes[name] = trim($4)\n      pv_reclaim[name] = trim($5)\n      pv_phase[name] = trim($6)\n      pv_class[name] = trim($7)\n      pv_claim[name] = trim($8)\n    } else if (t == \"PVC\") {\n      id = trim($2)\n      if (!(id in pvc_seen)) {\n        pvc_seen[id] = 1\n        pvc_ids[++n_pvc] = id\n      }\n      pvc_req[id] = trim($3) + 0\n      pvc_mode[id] = trim($4)\n      pvc_class[id] = trim($5)\n      pvc_pod[id] = trim($6)\n      pvc_target[id] = trim($7) + 0\n    }\n  }\n  END {\n    sort_arr(pvc_ids, n_pvc)\n    sort_arr(pv_names, n_pv)\n    bound_cnt = 0\n    pending_cnt = 0\n    for (i = 1; i <= n_pvc; i++) {\n      id = pvc_ids[i]\n      cls = pvc_class[id]\n      req = pvc_req[id]\n      mode = pvc_mode[id]\n      has_pod = pvc_pod[id]\n      tgt = pvc_target[id]\n\n      bind_res = \"\"\n      if (cls != \"-\" && (cls in sc_exists) && sc_bind[cls] == \"WaitForFirstConsumer\" && has_pod == \"no\") {\n        bind_res = \"PENDING:WAIT_CONSUMER\"\n        pending_cnt++\n      } else {\n        best_pv = \"\"\n        best_cap = -1\n        for (j = 1; j <= n_pv; j++) {\n          pn = pv_names[j]\n          if (pv_phase[pn] != \"Available\") continue\n          if (pv_class[pn] != cls) continue\n          if (pv_cap[pn] < req) continue\n          if (!has_token(pv_modes[pn], mode)) continue\n          if (pv_claim[pn] != \"-\" && pv_claim[pn] != id) continue\n          if (best_pv == \"\" || pv_cap[pn] < best_cap) {\n            best_pv = pn\n            best_cap = pv_cap[pn]\n          }\n        }\n        if (best_pv != \"\") {\n          pv_phase[best_pv] = \"Bound\"\n          pv_claim[best_pv] = id\n          bind_res = \"BOUND:\" best_pv\n          bound_cnt++\n        } else {\n          if (cls != \"-\" && !(cls in sc_exists)) {\n            bind_res = \"PENDING:NO_CLASS\"\n          } else {\n            bind_res = \"PENDING:NO_PV\"\n          }\n          pending_cnt++\n        }\n      }\n\n      if (tgt == 0 || tgt == req) {\n        exp_res = \"NONE\"\n      } else if (tgt < req) {\n        exp_res = \"REJECT_SHRINK\"\n      } else if (cls != \"-\" && (cls in sc_exists) && sc_expand[cls] == \"true\") {\n        exp_res = \"OK\"\n      } else {\n        exp_res = \"REJECT_CLASS\"\n      }\n\n      printf \"PVC %s BIND=%s EXPAND=%s\\n\", id, bind_res, exp_res\n    }\n\n    alerts = 0\n    for (j = 1; j <= n_pv; j++) {\n      pn = pv_names[j]\n      if (pv_phase[pn] == \"Released\") {\n        printf \"ALERT_RELEASED %s claim=%s policy=%s\\n\", pn, pv_claim[pn], pv_reclaim[pn]\n        alerts++\n      }\n    }\n    for (j = 1; j <= n_pv; j++) {\n      pn = pv_names[j]\n      if (pv_phase[pn] == \"Bound\" && pv_reclaim[pn] == \"Delete\") {\n        split(pv_claim[pn], parts, \"/\")\n        ns = parts[1]\n        if (ns == \"prod\" || ns ~ /^prod-/) {\n          printf \"ALERT_DELETE_PROD %s claim=%s\\n\", pn, pv_claim[pn]\n          alerts++\n        }\n      }\n    }\n    printf \"SUMMARY bound=%d pending=%d alerts=%d\\n\", bound_cnt, pending_cnt, alerts\n  }'\n}",
   "rubric": [
    [
     "parse",
     "Parses SC/PV/PVC records cleanly, ignoring comments, blank lines, headers, and extra spaces",
     "Đọc sạch bản ghi SC/PV/PVC, bỏ qua dòng trống, chú thích, tiêu đề và khoảng trắng thừa",
     1
    ],
    [
     "bind",
     "Applies WaitForFirstConsumer, all 4 PV matching gates (exact access mode, claimRef), smallest-fit tie-breaking, and 1-to-1 binding",
     "Áp đúng WaitForFirstConsumer, đủ 4 cổng khớp PV (khớp chính xác access mode, claimRef), chọn PV nhỏ nhất và gắn 1-1",
     1
    ],
    [
     "expand",
     "Evaluates PVC expansion rules correctly (NONE, REJECT_SHRINK, OK, REJECT_CLASS)",
     "Đánh giá đúng các luật mở rộng PVC (NONE, REJECT_SHRINK, OK, REJECT_CLASS)",
     1
    ],
    [
     "alerts",
     "Emits sorted ALERT_RELEASED, ALERT_DELETE_PROD (exact prod/prod-* match), and accurate SUMMARY",
     "In đúng thứ tự ALERT_RELEASED, ALERT_DELETE_PROD (khớp đúng prod/prod-*) và dòng SUMMARY",
     1
    ]
   ],
   "sai": [
    [
     "substring-access-mode",
     "if (!has_token(pv_modes[pn], mode)) continue",
     "if (index(pv_modes[pn], mode) == 0) continue"
    ],
    [
     "ignore-wffc-no-pod",
     "if (cls != \"-\" && (cls in sc_exists) && sc_bind[cls] == \"WaitForFirstConsumer\" && has_pod == \"no\") {",
     "if (0) {"
    ],
    [
     "pick-first-not-smallest",
     "if (best_pv == \"\" || pv_cap[pn] < best_cap) {",
     "if (best_pv == \"\") {"
    ],
    [
     "forget-mark-pv-bound",
     "pv_phase[best_pv] = \"Bound\"\n          pv_claim[best_pv] = id",
     "pv_claim[best_pv] = id"
    ],
    [
     "substring-prod-namespace",
     "if (ns == \"prod\" || ns ~ /^prod-/) {",
     "if (index(ns, \"prod\") > 0) {"
    ]
   ],
   "dung": [
    [
     "padded-index-token-match",
     "function has_token(csv, tok,   a, n, i) {\n    n = split(csv, a, \",\")\n    for (i = 1; i <= n; i++) {\n      if (trim(a[i]) == tok) return 1\n    }\n    return 0\n  }",
     "function has_token(csv, tok,   s) {\n    s = csv\n    gsub(/[ \\t]+/, \"\", s)\n    return index(\",\" s \",\", \",\" tok \",\") > 0\n  }"
    ],
    [
     "selection-sort",
     "function sort_arr(arr, n,   i, j, tmp) {\n    for (i = 2; i <= n; i++) {\n      tmp = arr[i]\n      j = i - 1\n      while (j >= 1 && arr[j] > tmp) {\n        arr[j + 1] = arr[j]\n        j--\n      }\n      arr[j + 1] = tmp\n    }\n  }",
     "function sort_arr(arr, n,   i, j, min_i, tmp) {\n    for (i = 1; i < n; i++) {\n      min_i = i\n      for (j = i + 1; j <= n; j++) {\n        if (arr[j] < arr[min_i]) min_i = j\n      }\n      tmp = arr[i]; arr[i] = arr[min_i]; arr[min_i] = tmp\n    }\n  }"
    ]
   ],
   "ket_qua": "=== CASE 1 ===\nPVC dev/shrink-me BIND=BOUND:pv-fit-a EXPAND=REJECT_SHRINK\nPVC prod-db/pg-main BIND=BOUND:pv-fit-b EXPAND=OK\nPVC prod-db/pg-wait BIND=PENDING:WAIT_CONSUMER EXPAND=NONE\nPVC prod-pay/ledger BIND=BOUND:pv-del-prod EXPAND=REJECT_CLASS\nPVC team-a/bad-cls BIND=PENDING:NO_CLASS EXPAND=NONE\nPVC team-b/need-rwo BIND=BOUND:pv-big EXPAND=NONE\nPVC team-c/shared BIND=BOUND:pv-nfs EXPAND=REJECT_CLASS\nALERT_RELEASED pv-old-rel claim=prod-db/pg-old policy=Retain\nALERT_DELETE_PROD pv-del-prod claim=prod-pay/ledger\nALERT_DELETE_PROD pv-existing claim=prod/cache\nSUMMARY bound=5 pending=2 alerts=3\n=== CASE 2 ===\nPVC team-a/c1 BIND=BOUND:pv-only EXPAND=NONE\nPVC team-a/reserved BIND=BOUND:pv-resv EXPAND=NONE\nPVC team-b/c2 BIND=PENDING:NO_PV EXPAND=NONE\nSUMMARY bound=2 pending=1 alerts=0"
  },
  {
   "id": "PT3-B",
   "points": 4,
   "en": "<p>Before upgrading a cluster from minor version <code>$1</code> (e.g. <code>1.35</code>) to <code>$2</code> (e.g. <code>1.36</code>), the platform team exports a pipe-delimited (<code>|</code>) inventory of add-ons, admission webhooks, and CRDs. Implement the Bash function <code>audit_extensions</code> that takes <code>&lt;current_minor&gt;</code> in <code>$1</code> and <code>&lt;target_minor&gt;</code> in <code>$2</code>, reads the inventory from <code>stdin</code>, and prints a deterministic ASCII gate report.</p><p><b>Input rules:</b> Ignore blank lines, comment lines starting with <code>#</code> (after optional whitespace), and header lines whose first field is <code>TYPE</code>. Trim spaces around every <code>|</code>-delimited field. Names are unique within each record type (<code>ADDON</code>, <code>WEBHOOK</code>, <code>CRD</code>), and comma-separated lists contain no spaces around commas (trimming each item is also safe). Three record types appear:</p><ul><li><code>ADDON|&lt;name&gt;|&lt;owner&gt;|&lt;version&gt;|&lt;min_k8s&gt;|&lt;max_k8s&gt;|&lt;next_ver&gt;|&lt;next_min&gt;|&lt;next_max&gt;</code> — <code>owner</code> is <code>kubeadm</code> or <code>admin</code>; unavailable fields use <code>-</code>.</li><li><code>WEBHOOK|&lt;name&gt;|&lt;ns&gt;|&lt;failure_policy&gt;|&lt;scope_resources_csv&gt;|&lt;excluded_ns_csv&gt;|&lt;ready_pods&gt;|&lt;timeout_sec&gt;</code> — <code>failure_policy</code> is <code>Fail</code> or <code>Ignore</code>; <code>excluded_ns_csv</code> is <code>-</code> if no namespaces are excluded.</li><li><code>CRD|&lt;name&gt;|&lt;served_csv&gt;|&lt;storage_ver&gt;|&lt;stored_csv&gt;|&lt;cr_count&gt;|&lt;terminating_finalizer_crs&gt;</code></li></ul><p><b>Evaluation &amp; output format (pure ASCII, each group sorted by <code>&lt;name&gt;</code> using <code>LC_ALL=C</code>):</b></p><ol><li><b>Add-ons:</b><ul><li>If <code>owner == \"kubeadm\"</code>, print <code>ADDON &lt;name&gt; KUBEADM_MANAGED</code>.</li><li>If <code>owner == \"admin\"</code>, print <code>ADDON &lt;name&gt; PIN=&lt;pin&gt; UPGRADE=&lt;upg&gt;</code>:<ul><li><code>&lt;pin&gt;</code> is <code>OK</code> if <code>version</code> matches <code>^v?[0-9]+\\.[0-9]+\\.[0-9]+$</code>; otherwise <code>UNPINNED</code> (adds 1 blocker).</li><li>Compare <code>&lt;major&gt;.&lt;minor&gt;</code> versions as integer pairs <code>(major, minor)</code> (compare <code>major</code> first, then <code>minor</code>, e.g. <code>1.9 &lt; 1.35 &lt; 1.36 &lt; 2.0</code>); if any required bound (<code>min_k8s</code>, <code>max_k8s</code>, <code>next_min</code>, or <code>next_max</code>) is <code>\"-\"</code>, treat that compatibility check as unsatisfied. If <code>min_k8s &lt;= current</code> and <code>max_k8s &gt;= target</code>, <code>&lt;upg&gt;</code> is <code>OK</code>. Else if <code>next_ver != \"-\"</code> and <code>next_min &lt;= current</code> and <code>next_max &gt;= target</code> (the new add-on version supports both current and target cluster versions), <code>&lt;upg&gt;</code> is <code>UPGRADE_FIRST:&lt;next_ver&gt;</code>. Else <code>&lt;upg&gt;</code> is <code>BLOCKED</code> (adds 1 blocker).</li></ul></li></ul></li><li><b>Webhooks:</b> Print <code>WEBHOOK &lt;name&gt; STATUS=&lt;flags_csv_or_OK&gt;</code>, collecting matching flags in this exact order (using exact comma-separated token matching for resource and namespace lists; let <code>watches_pods</code> be true if <code>scope_resources_csv</code> contains <code>pods</code> or <code>*</code>):<ul><li><code>SELF_LOCK</code> (blocker): <code>failure_policy == \"Fail\"</code> and <code>watches_pods</code> and <code>excluded_ns_csv</code> does NOT contain the webhook's own namespace <code>&lt;ns&gt;</code>.</li><li><code>NO_KUBE_SYSTEM_EXEMPT</code> (warning): <code>failure_policy == \"Fail\"</code> and <code>watches_pods</code> and <code>excluded_ns_csv</code> does NOT contain <code>\"kube-system\"</code>.</li><li><code>DOWN_FAIL_CLOSED</code> (blocker): <code>failure_policy == \"Fail\"</code> and <code>ready_pods == 0</code>.</li><li><code>SINGLE_REPLICA_FAIL</code> (warning): <code>failure_policy == \"Fail\"</code> and <code>ready_pods == 1</code>.</li><li><code>HIGH_TIMEOUT</code> (warning): <code>timeout_sec &gt; 10</code>.</li><li>If no flags match, print <code>OK</code>.</li></ul></li><li><b>CRDs:</b> Print <code>CRD &lt;name&gt; STATUS=&lt;flags_csv_or_OK&gt;</code>, collecting matching flags in this exact order:<ul><li><code>STUCK_FINALIZER</code> (blocker): <code>terminating_finalizer_crs &gt; 0</code>.</li><li><code>MIGRATE_NEEDED</code> (warning): <code>stored_csv</code> contains at least one version other than <code>storage_ver</code>.</li><li><code>UNSERVED_STORED</code> (blocker): at least one version in <code>stored_csv</code> is NOT present in <code>served_csv</code>.</li><li>If no flags match, print <code>OK</code>.</li></ul></li><li><b>Final summary line:</b><br><code>SUMMARY addons=&lt;n_a&gt; webhooks=&lt;n_w&gt; crds=&lt;n_c&gt; blockers=&lt;n_blockers&gt; gate=&lt;PASS|BLOCK&gt;</code><br>where <code>n_blockers</code> is the total count of triggered blocker conditions above, and <code>gate</code> is <code>BLOCK</code> if <code>n_blockers &gt; 0</code> else <code>PASS</code>.</li></ol>",
   "vi": "<p>Trước khi nâng cấp cụm từ bản minor <code>$1</code> (ví dụ <code>1.35</code>) lên <code>$2</code> (ví dụ <code>1.36</code>), đội nền tảng xuất một bản kiểm kê ngăn cách bằng dấu gạch đứng (<code>|</code>) gồm các add-on, admission webhook và CRD. Hãy cài đặt hàm Bash <code>audit_extensions</code> nhận <code>&lt;current_minor&gt;</code> ở <code>$1</code> và <code>&lt;target_minor&gt;</code> ở <code>$2</code>, đọc dữ liệu từ <code>stdin</code> và in báo cáo cổng kiểm duyệt dạng ASCII tất định.</p><p><b>Quy tắc đầu vào:</b> Bỏ qua dòng trống, dòng chú thích bắt đầu bằng <code>#</code> (sau khoảng trắng tuỳ chọn) và dòng tiêu đề có cột đầu là <code>TYPE</code>. Cắt khoảng trắng đầu/cuối ở mỗi trường ngăn cách bởi <code>|</code>. Tên là duy nhất trong từng loại bản ghi (<code>ADDON</code>, <code>WEBHOOK</code>, <code>CRD</code>), và danh sách ngăn cách bằng dấu phẩy không có khoảng trắng quanh dấu phẩy (cắt khoảng trắng từng phần tử cũng an toàn). Có ba loại bản ghi:</p><ul><li><code>ADDON|&lt;name&gt;|&lt;owner&gt;|&lt;version&gt;|&lt;min_k8s&gt;|&lt;max_k8s&gt;|&lt;next_ver&gt;|&lt;next_min&gt;|&lt;next_max&gt;</code> — <code>owner</code> là <code>kubeadm</code> hoặc <code>admin</code>; trường không có ghi <code>-</code>.</li><li><code>WEBHOOK|&lt;name&gt;|&lt;ns&gt;|&lt;failure_policy&gt;|&lt;scope_resources_csv&gt;|&lt;excluded_ns_csv&gt;|&lt;ready_pods&gt;|&lt;timeout_sec&gt;</code> — <code>failure_policy</code> là <code>Fail</code> hoặc <code>Ignore</code>; <code>excluded_ns_csv</code> là <code>-</code> nếu không loại trừ namespace nào.</li><li><code>CRD|&lt;name&gt;|&lt;served_csv&gt;|&lt;storage_ver&gt;|&lt;stored_csv&gt;|&lt;cr_count&gt;|&lt;terminating_finalizer_crs&gt;</code></li></ul><p><b>Quy tắc đánh giá và định dạng đầu ra (chỉ dùng ASCII, mỗi nhóm sắp xếp tăng dần theo <code>&lt;name&gt;</code> bằng <code>LC_ALL=C</code>):</b></p><ol><li><b>Add-on:</b><ul><li>Nếu <code>owner == \"kubeadm\"</code>, in <code>ADDON &lt;name&gt; KUBEADM_MANAGED</code>.</li><li>Nếu <code>owner == \"admin\"</code>, in <code>ADDON &lt;name&gt; PIN=&lt;pin&gt; UPGRADE=&lt;upg&gt;</code>:<ul><li><code>&lt;pin&gt;</code> là <code>OK</code> nếu <code>version</code> khớp <code>^v?[0-9]+\\.[0-9]+\\.[0-9]+$</code>; ngược lại là <code>UNPINNED</code> (cộng 1 blocker).</li><li>So sánh phiên bản dạng <code>&lt;major&gt;.&lt;minor&gt;</code> theo cặp số nguyên <code>(major, minor)</code> (so <code>major</code> trước rồi tới <code>minor</code>, vd <code>1.9 &lt; 1.35 &lt; 1.36 &lt; 2.0</code>); nếu bất kỳ cận nào cần kiểm (<code>min_k8s</code>, <code>max_k8s</code>, <code>next_min</code> hoặc <code>next_max</code>) là <code>\"-\"</code> thì coi điều kiện tương thích đó không thoả. Nếu <code>min_k8s &lt;= current</code> và <code>max_k8s &gt;= target</code> thì <code>&lt;upg&gt;</code> là <code>OK</code>. Ngược lại nếu <code>next_ver != \"-\"</code> và <code>next_min &lt;= current</code> và <code>next_max &gt;= target</code> (bản add-on mới hỗ trợ cả bản cụm hiện tại lẫn bản đích) thì <code>&lt;upg&gt;</code> là <code>UPGRADE_FIRST:&lt;next_ver&gt;</code>. Ngược lại <code>&lt;upg&gt;</code> là <code>BLOCKED</code> (cộng 1 blocker).</li></ul></li></ul></li><li><b>Webhook:</b> In <code>WEBHOOK &lt;name&gt; STATUS=&lt;flags_csv_or_OK&gt;</code>, gom các cờ khớp theo đúng thứ tự sau (so khớp chính xác từng phần tử cách nhau bằng dấu phẩy; đặt <code>watches_pods</code> là đúng nếu <code>scope_resources_csv</code> chứa <code>pods</code> hoặc <code>*</code>):<ul><li><code>SELF_LOCK</code> (blocker): <code>failure_policy == \"Fail\"</code> và <code>watches_pods</code> và <code>excluded_ns_csv</code> KHÔNG chứa namespace <code>&lt;ns&gt;</code> của chính webhook đó.</li><li><code>NO_KUBE_SYSTEM_EXEMPT</code> (cảnh báo): <code>failure_policy == \"Fail\"</code> và <code>watches_pods</code> và <code>excluded_ns_csv</code> KHÔNG chứa <code>\"kube-system\"</code>.</li><li><code>DOWN_FAIL_CLOSED</code> (blocker): <code>failure_policy == \"Fail\"</code> và <code>ready_pods == 0</code>.</li><li><code>SINGLE_REPLICA_FAIL</code> (cảnh báo): <code>failure_policy == \"Fail\"</code> và <code>ready_pods == 1</code>.</li><li><code>HIGH_TIMEOUT</code> (cảnh báo): <code>timeout_sec &gt; 10</code>.</li><li>Nếu không dính cờ nào thì in <code>OK</code>.</li></ul></li><li><b>CRD:</b> In <code>CRD &lt;name&gt; STATUS=&lt;flags_csv_or_OK&gt;</code>, gom các cờ khớp theo đúng thứ tự sau:<ul><li><code>STUCK_FINALIZER</code> (blocker): <code>terminating_finalizer_crs &gt; 0</code>.</li><li><code>MIGRATE_NEEDED</code> (cảnh báo): <code>stored_csv</code> chứa ít nhất một phiên bản khác <code>storage_ver</code>.</li><li><code>UNSERVED_STORED</code> (blocker): có ít nhất một phiên bản trong <code>stored_csv</code> KHÔNG nằm trong <code>served_csv</code>.</li><li>Nếu không dính cờ nào thì in <code>OK</code>.</li></ul></li><li><b>Dòng tổng kết cuối:</b><br><code>SUMMARY addons=&lt;n_a&gt; webhooks=&lt;n_w&gt; crds=&lt;n_c&gt; blockers=&lt;n_blockers&gt; gate=&lt;PASS|BLOCK&gt;</code><br>trong đó <code>n_blockers</code> là tổng số điều kiện blocker bị kích hoạt ở trên, và <code>gate</code> là <code>BLOCK</code> nếu <code>n_blockers &gt; 0</code>, ngược lại là <code>PASS</code>.</li></ol>",
   "cho": "EXT_CASE_1=$(cat <<'EOF'\n# Cluster extensions inventory before upgrading 1.35 -> 1.36\nTYPE | NAME | C3 | C4 | C5 | C6 | C7 | C8 | C9\nADDON | coredns | kubeadm | - | - | - | - | - | -\nADDON | cni-main | admin | 2.0.0 | 1.33 | 1.35 | 2.1.0 | 1.34 | 1.37\nADDON | csi-gap | admin | 1.9.0 | 1.33 | 1.35 | 2.2.0 | 1.36 | 1.38\nADDON | cert-mgr | admin | ~1.16 | 1.30 | 1.37 | - | - | -\nADDON | metrics-srv | admin | v0.7.2 | 1.27 | 1.37 | - | - | -\n\nWEBHOOK | img-scan | policy | Fail | pods | kube-system,policy-dev | 2 | 5\nWEBHOOK | sidecar-inj | logging | Ignore | pods | - | 0 | 5\nWEBHOOK | quota-hook | ops | Fail | * | kube-system,ops | 1 | 15\nWEBHOOK | dead-deploy | sec | Fail | deployments | - | 0 | 10\n\nCRD | labbookings.example.com | v1alpha1,v1 | v1 | v1alpha1,v1 | 12 | 0\nCRD | oldjobs.example.com | v1 | v1 | v1alpha1,v1 | 5 | 2\nCRD | certs.example.io | v1 | v1 | v1 | 40 | 0\nEOF\n)\n\nEXT_CASE_2=$(cat <<'EOF'\n# Clean cluster ready to upgrade 1.36 -> 1.37\nADDON | kube-proxy | kubeadm | - | - | - | - | - | -\nADDON | ingress-gw | admin | 1.4.0 | 1.32 | 1.36 | 1.5.0 | 1.35 | 1.38\nWEBHOOK | cert-val | cert-manager | Fail | certificates | kube-system,cert-manager | 2 | 10\nCRD | routes.example.io | v1 | v1 | v1 | 8 | 0\nEOF\n)",
   "viet": "audit_extensions() {\n  # write your solution here\n  :\n}",
   "chay": "echo \"=== CASE 1 (1.35 -> 1.36) ===\"\nprintf '%s\\n' \"$EXT_CASE_1\" | audit_extensions \"1.35\" \"1.36\"\necho \"=== CASE 2 (1.36 -> 1.37) ===\"\nprintf '%s\\n' \"$EXT_CASE_2\" | audit_extensions \"1.36\" \"1.37\"",
   "giai": "audit_extensions() {\n  local cur_ver=\"$1\"\n  local tgt_ver=\"$2\"\n  LC_ALL=C awk -F'|' -v cur_v=\"$cur_ver\" -v tgt_v=\"$tgt_ver\" '\n  function trim(s) {\n    gsub(/^[ \\t\\r\\n]+|[ \\t\\r\\n]+$/, \"\", s)\n    return s\n  }\n  function ver_num(v,   a) {\n    split(v, a, \".\")\n    return (a[1] + 0) * 1000 + (a[2] + 0)\n  }\n  function has_token(csv, tok,   a, n, i) {\n    if (csv == \"\" || csv == \"-\") return 0\n    n = split(csv, a, \",\")\n    for (i = 1; i <= n; i++) {\n      if (trim(a[i]) == tok) return 1\n    }\n    return 0\n  }\n  function add_flag(cur, flag) {\n    return (cur == \"\" ? flag : cur \",\" flag)\n  }\n  function sort_arr(arr, n,   i, j, tmp) {\n    for (i = 2; i <= n; i++) {\n      tmp = arr[i]\n      j = i - 1\n      while (j >= 1 && arr[j] > tmp) {\n        arr[j + 1] = arr[j]\n        j--\n      }\n      arr[j + 1] = tmp\n    }\n  }\n  BEGIN {\n    cur_n = ver_num(cur_v)\n    tgt_n = ver_num(tgt_v)\n  }\n  {\n    line = trim($0)\n    if (line == \"\" || substr(line, 1, 1) == \"#\") next\n    t = trim($1)\n    if (t == \"TYPE\") next\n    if (t == \"ADDON\") {\n      name = trim($2)\n      if (!(name in a_seen)) { a_seen[name] = 1; a_names[++n_a] = name }\n      a_owner[name] = trim($3)\n      a_ver[name] = trim($4)\n      a_min[name] = trim($5)\n      a_max[name] = trim($6)\n      a_nver[name] = trim($7)\n      a_nmin[name] = trim($8)\n      a_nmax[name] = trim($9)\n    } else if (t == \"WEBHOOK\") {\n      name = trim($2)\n      if (!(name in w_seen)) { w_seen[name] = 1; w_names[++n_w] = name }\n      w_ns[name] = trim($3)\n      w_fp[name] = trim($4)\n      w_res[name] = trim($5)\n      w_excl[name] = trim($6)\n      w_ready[name] = trim($7) + 0\n      w_to[name] = trim($8) + 0\n    } else if (t == \"CRD\") {\n      name = trim($2)\n      if (!(name in c_seen)) { c_seen[name] = 1; c_names[++n_c] = name }\n      c_served[name] = trim($3)\n      c_stor[name] = trim($4)\n      c_stored[name] = trim($5)\n      c_cnt[name] = trim($6) + 0\n      c_term[name] = trim($7) + 0\n    }\n  }\n  END {\n    sort_arr(a_names, n_a)\n    sort_arr(w_names, n_w)\n    sort_arr(c_names, n_c)\n    blockers = 0\n\n    for (i = 1; i <= n_a; i++) {\n      nm = a_names[i]\n      if (a_owner[nm] == \"kubeadm\") {\n        printf \"ADDON %s KUBEADM_MANAGED\\n\", nm\n        continue\n      }\n      if (a_ver[nm] ~ /^v?[0-9]+\\.[0-9]+\\.[0-9]+$/) {\n        pin = \"OK\"\n      } else {\n        pin = \"UNPINNED\"\n        blockers++\n      }\n      if (a_min[nm] != \"-\" && a_max[nm] != \"-\" && ver_num(a_max[nm]) >= tgt_n && ver_num(a_min[nm]) <= cur_n) {\n        upg = \"OK\"\n      } else if (a_nver[nm] != \"-\" && a_nmin[nm] != \"-\" && a_nmax[nm] != \"-\" && ver_num(a_nmin[nm]) <= cur_n && ver_num(a_nmax[nm]) >= tgt_n) {\n        upg = \"UPGRADE_FIRST:\" a_nver[nm]\n      } else {\n        upg = \"BLOCKED\"\n        blockers++\n      }\n      printf \"ADDON %s PIN=%s UPGRADE=%s\\n\", nm, pin, upg\n    }\n\n    for (i = 1; i <= n_w; i++) {\n      nm = w_names[i]\n      flags = \"\"\n      watches_pods = (has_token(w_res[nm], \"pods\") || has_token(w_res[nm], \"*\"))\n      if (w_fp[nm] == \"Fail\" && watches_pods && !has_token(w_excl[nm], w_ns[nm])) {\n        flags = add_flag(flags, \"SELF_LOCK\")\n        blockers++\n      }\n      if (w_fp[nm] == \"Fail\" && watches_pods && !has_token(w_excl[nm], \"kube-system\")) {\n        flags = add_flag(flags, \"NO_KUBE_SYSTEM_EXEMPT\")\n      }\n      if (w_fp[nm] == \"Fail\" && w_ready[nm] == 0) {\n        flags = add_flag(flags, \"DOWN_FAIL_CLOSED\")\n        blockers++\n      } else if (w_fp[nm] == \"Fail\" && w_ready[nm] == 1) {\n        flags = add_flag(flags, \"SINGLE_REPLICA_FAIL\")\n      }\n      if (w_to[nm] > 10) {\n        flags = add_flag(flags, \"HIGH_TIMEOUT\")\n      }\n      if (flags == \"\") flags = \"OK\"\n      printf \"WEBHOOK %s STATUS=%s\\n\", nm, flags\n    }\n\n    for (i = 1; i <= n_c; i++) {\n      nm = c_names[i]\n      flags = \"\"\n      if (c_term[nm] > 0) {\n        flags = add_flag(flags, \"STUCK_FINALIZER\")\n        blockers++\n      }\n      m_need = 0\n      unserved = 0\n      nsv = split(c_stored[nm], sv, \",\")\n      for (k = 1; k <= nsv; k++) {\n        v = trim(sv[k])\n        if (v == \"\" || v == \"-\") continue\n        if (v != c_stor[nm]) m_need = 1\n        if (!has_token(c_served[nm], v)) unserved = 1\n      }\n      if (m_need) flags = add_flag(flags, \"MIGRATE_NEEDED\")\n      if (unserved) {\n        flags = add_flag(flags, \"UNSERVED_STORED\")\n        blockers++\n      }\n      if (flags == \"\") flags = \"OK\"\n      printf \"CRD %s STATUS=%s\\n\", nm, flags\n    }\n\n    gate = (blockers > 0 ? \"BLOCK\" : \"PASS\")\n    printf \"SUMMARY addons=%d webhooks=%d crds=%d blockers=%d gate=%s\\n\", n_a, n_w, n_c, blockers, gate\n  }'\n}",
   "rubric": [
    [
     "addons",
     "Separates kubeadm-managed add-ons, checks strict version pinning, and verifies pre-upgrade compatibility span (next_min <= current and next_max >= target)",
     "Tách đúng add-on do kubeadm quản lý, kiểm ghim phiên bản chặt và kiểm khoảng tương thích khi nâng trước (next_min <= current và next_max >= target)",
     1
    ],
    [
     "webhooks",
     "Detects webhook self-lock, kube-system exemption, fail-closed outage, single replica, and timeout > 10 using exact token matching",
     "Phát hiện đúng tự khoá webhook, thiếu miễn trừ kube-system, chết fail-closed, 1 bản sao và timeout > 10 với khớp phần tử chính xác",
     1
    ],
    [
     "crds",
     "Flags stuck finalizers, pending storage version migration, and unserved stored versions in the required order",
     "Gắn đúng cờ kẹt finalizer, cần di trú phiên bản lưu và phiên bản đã lưu không còn được phục vụ theo đúng thứ tự",
     1
    ],
    [
     "summary",
     "Sorts each section with LC_ALL=C and prints accurate blocker count and PASS/BLOCK gate verdict",
     "Sắp xếp từng nhóm bằng LC_ALL=C và in chính xác số blocker cùng kết luận PASS/BLOCK",
     1
    ]
   ],
   "sai": [
    [
     "skip-next-min-check",
     "else if (a_nver[nm] != \"-\" && a_nmin[nm] != \"-\" && a_nmax[nm] != \"-\" && ver_num(a_nmin[nm]) <= cur_n && ver_num(a_nmax[nm]) >= tgt_n) {",
     "else if (a_nver[nm] != \"-\" && a_nmax[nm] != \"-\" && ver_num(a_nmax[nm]) >= tgt_n) {"
    ],
    [
     "loose-semver-pin",
     "if (a_ver[nm] ~ /^v?[0-9]+\\.[0-9]+\\.[0-9]+$/) {",
     "if (a_ver[nm] ~ /[0-9]+\\.[0-9]+/) {"
    ],
    [
     "substring-ns-exclusion",
     "if (w_fp[nm] == \"Fail\" && watches_pods && !has_token(w_excl[nm], w_ns[nm])) {",
     "if (w_fp[nm] == \"Fail\" && watches_pods && index(w_excl[nm], w_ns[nm]) == 0) {"
    ],
    [
     "flag-ignore-webhook-down",
     "if (w_fp[nm] == \"Fail\" && w_ready[nm] == 0) {",
     "if (w_ready[nm] == 0) {"
    ],
    [
     "off-by-one-timeout",
     "if (w_to[nm] > 10) {",
     "if (w_to[nm] >= 10) {"
    ]
   ],
   "dung": [
    [
     "padded-index-token-match",
     "function has_token(csv, tok,   a, n, i) {\n    if (csv == \"\" || csv == \"-\") return 0\n    n = split(csv, a, \",\")\n    for (i = 1; i <= n; i++) {\n      if (trim(a[i]) == tok) return 1\n    }\n    return 0\n  }",
     "function has_token(csv, tok,   s) {\n    if (csv == \"\" || csv == \"-\") return 0\n    s = csv\n    gsub(/[ \\t]+/, \"\", s)\n    return index(\",\" s \",\", \",\" tok \",\") > 0\n  }"
    ],
    [
     "selection-sort",
     "function sort_arr(arr, n,   i, j, tmp) {\n    for (i = 2; i <= n; i++) {\n      tmp = arr[i]\n      j = i - 1\n      while (j >= 1 && arr[j] > tmp) {\n        arr[j + 1] = arr[j]\n        j--\n      }\n      arr[j + 1] = tmp\n    }\n  }",
     "function sort_arr(arr, n,   i, j, min_i, tmp) {\n    for (i = 1; i < n; i++) {\n      min_i = i\n      for (j = i + 1; j <= n; j++) {\n        if (arr[j] < arr[min_i]) min_i = j\n      }\n      tmp = arr[i]; arr[i] = arr[min_i]; arr[min_i] = tmp\n    }\n  }"
    ]
   ],
   "ket_qua": "=== CASE 1 (1.35 -> 1.36) ===\nADDON cert-mgr PIN=UNPINNED UPGRADE=OK\nADDON cni-main PIN=OK UPGRADE=UPGRADE_FIRST:2.1.0\nADDON coredns KUBEADM_MANAGED\nADDON csi-gap PIN=OK UPGRADE=BLOCKED\nADDON metrics-srv PIN=OK UPGRADE=OK\nWEBHOOK dead-deploy STATUS=DOWN_FAIL_CLOSED\nWEBHOOK img-scan STATUS=SELF_LOCK\nWEBHOOK quota-hook STATUS=SINGLE_REPLICA_FAIL,HIGH_TIMEOUT\nWEBHOOK sidecar-inj STATUS=OK\nCRD certs.example.io STATUS=OK\nCRD labbookings.example.com STATUS=MIGRATE_NEEDED\nCRD oldjobs.example.com STATUS=STUCK_FINALIZER,MIGRATE_NEEDED,UNSERVED_STORED\nSUMMARY addons=5 webhooks=4 crds=3 blockers=6 gate=BLOCK\n=== CASE 2 (1.36 -> 1.37) ===\nADDON ingress-gw PIN=OK UPGRADE=UPGRADE_FIRST:1.5.0\nADDON kube-proxy KUBEADM_MANAGED\nWEBHOOK cert-val STATUS=OK\nCRD routes.example.io STATUS=OK\nSUMMARY addons=2 webhooks=1 crds=1 blockers=0 gate=PASS"
  }
 ]
});
