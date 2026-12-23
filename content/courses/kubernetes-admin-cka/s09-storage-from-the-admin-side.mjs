/**
 * kubernetes-admin-cka — Chapter 9 — Storage from the admin side / Chương 9 — Lưu trữ nhìn từ phía quản trị
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T15:54. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 9 — Storage from the admin side|||Chương 9 — Lưu trữ nhìn từ phía quản trị",
  description: "Ai cấp ổ đĩa khi dev chỉ viết một PVC.",
  lessons: [
    {
      title: "9.1 — StorageClasses, CSI drivers and dynamic provisioning|||9.1 — StorageClass, driver CSI và cấp phát động",
      slug: "cka-9-1-storageclass-csi",
      type: "LESSON",
      isFreePreview: true,
      description: "Quản trị viên viết StorageClass, hiểu provisioner và driver CSI, đặt class mặc định và chọn volumeBindingMode WaitForFirstConsumer để PVC được cấp ổ đĩa động đúng chỗ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.1 · Storage from the admin side</span>
<h2>The developer writes one order slip for a disk (a PVC); a StorageClass is the warehouse price list, the CSI driver is the storekeeper — and the administrator is the one who builds both the warehouse and the price list</h2>
<p class="lead">On the "bare" kubeadm cluster you built in chapter 2, a PVC with nothing else in it stays <em>Pending</em> forever, because nobody has stepped up to provide a disk. This lesson teaches the admin side: which fields a StorageClass has, what a provisioner and its parameters are, how a CSI driver talks to Kubernetes, how to set the default class, and why <code>volumeBindingMode: WaitForFirstConsumer</code> saves a pod from being stuck between two zones. After it you can write a StorageClass, predict which class a PVC will receive, and read why a PVC is Pending.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-9-1-storageclass-csi/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-9-1-storageclass-csi/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap: PV and PVC — and where the administrator steps in</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume, in depth</a>: a container's data should live outside the container's lifetime, in a volume. On Kubernetes the same idea has three objects: <strong>PV</strong> (PersistentVolume — a real disk that exists), <strong>PVC</strong> (PersistentVolumeClaim — one namespace's request slip for a disk) and <strong>StorageClass</strong> (a kind of disk + who provides it). The developer side (writing a PVC, mounting it in a pod) will be taught in depth in the <a href="/courses/kubernetes">kubernetes</a> course (lesson 5.1, still being written) — below is just enough.</p></div>
<p>Everyday picture: a <strong>PV</strong> is one specific storage cabinet in the building; a <strong>PVC</strong> is the slip "I need a 10 GiB cabinet, one user at a time"; a <strong>StorageClass</strong> is the <em>warehouse price list</em> ("ordinary cabinet", "fireproof cabinet kept after return") with the name of the storekeeper (the provisioner). There are two ways for a slip to meet a cabinet:</p>
<table><thead><tr><th>Way</th><th>Who creates the PV</th><th>When it fits</th></tr></thead><tbody>
<tr><td><strong>Static</strong></td><td>the administrator writes each PV by hand (lesson 9.2)</td><td>ready-made disks, few, special (an existing NFS, local disks)</td></tr>
<tr><td><strong>Dynamic</strong> — this lesson</td><td>the StorageClass provisioner creates the PV when a PVC appears</td><td>most real clusters: the developer asks, the warehouse provides</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Dev creates a PVC</span><span class="lz-d">asks for 10Gi, ReadWriteOnce; may name no class</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Pick a StorageClass</span><span class="lz-d">the named class, or the default class (section 5)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Provisioner makes the disk</span><span class="lz-d">calls the storage backend, creates the PV object (sections 3–4)</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">PV bound to PVC</span><span class="lz-d">PVC goes Pending → Bound (section 6: when it happens)</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Pod mounts the disk</span><span class="lz-d">kubelet + the CSI driver attach it to the node and the container</span></div>
</div>
<p>The key point of the lesson: <strong>the developer never says "an EBS gp3 disk in zone 1b"</strong>. They only write the slip. Every decision "what the disk is, where it sits, whether it is kept or deleted on return" lives in the StorageClass — that is, in your hands.</p>
<h3>2. Anatomy of a StorageClass</h3>
<p>A StorageClass is a <em>cluster-scoped</em> object (in no namespace), group <code>storage.k8s.io/v1</code>. Here are the three classes of the LabFlow cluster in this lesson, file <code>storageclasses.yaml</code>:</p>
<pre><code class="language-yaml"># Ba StorageClass của cụm LabFlow (bản dạy học)
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-retain
provisioner: ebs.csi.aws.com
parameters:
  type: io1
  iopsPerGB: "50"
  encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: zonal-immediate
provisioner: zonal.csi.example.com
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<p>The fields (page <a href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">Storage Classes</a>, read on 10/12/2026):</p>
<table><thead><tr><th>Field</th><th>Meaning</th><th>Default / note</th></tr></thead><tbody>
<tr><td><code>provisioner</code></td><td>which plugin provides the disk; <strong>required</strong></td><td>with CSI it is the <em>driver name</em>, e.g. <code>ebs.csi.aws.com</code></td></tr>
<tr><td><code>parameters</code></td><td>driver-specific parameters (disk type, encryption…)</td><td>Kubernetes does not interpret them, it only passes them to the driver; an omitted one gets the driver's own default</td></tr>
<tr><td><code>reclaimPolicy</code></td><td>what happens to the created PV <em>when its PVC is deleted</em>: <code>Delete</code> or <code>Retain</code></td><td>unset ⇒ <code>Delete</code></td></tr>
<tr><td><code>volumeBindingMode</code></td><td><em>when</em> to provision and bind: <code>Immediate</code> or <code>WaitForFirstConsumer</code> (section 6)</td><td>unset ⇒ <code>Immediate</code></td></tr>
<tr><td><code>allowVolumeExpansion</code></td><td>lets a PVC ask to grow later (lesson 9.3)</td><td>see lesson 9.3</td></tr>
<tr><td><code>mountOptions</code></td><td>mount options for created PVs</td><td><strong>not validated</strong> — a wrong one makes the PV fail to mount</td></tr>
<tr><td><code>allowedTopologies</code></td><td>restrict provisioning to some zones/nodes</td><td>used together with WaitForFirstConsumer</td></tr>
</tbody></table>
<p>Three things to pin down: (1) <code>reclaimPolicy</code> and <code>volumeBindingMode</code> are two decisions that are <em>hard to reverse</em> once data exists — choose them when you write the class; (2) changing a StorageClass does <strong>not</strong> change PVs already created (the PV keeps the policy of its birth; the PV page says a dynamically created PV inherits the class <code>reclaimPolicy</code> at provisioning time); (3) <strong>the apiserver blocks editing</strong> an existing class: <code>provisioner</code>, <code>parameters</code>, <code>reclaimPolicy</code> and <code>volumeBindingMode</code> are <em>immutable</em> — a <code>kubectl edit</code>/<code>apply</code> that changes them is rejected (<code>Forbidden: updates to … are forbidden</code>); only <code>allowVolumeExpansion</code> and <code>mountOptions</code> (plus annotations and labels) can be edited. To change one: <em>delete the class and recreate it</em> under the same name (existing PVs and PVCs <strong>stay as they are</strong>, since a created PV no longer depends on the class object), or create a <em>new</em> class and move the workload over (a new PVC names the new class; the old data must be copied/restored across). The classic beginner mistake: thinking that editing the class (or deleting and recreating it) makes the old disks follow — it does not; to change the policy of <em>one existing PV</em>, patch the PV itself (exercise in section 13).</p>
<p>Run on the authoring machine (macOS arm64, Node 26.8.1): re-reading the lesson's <em>own</em> YAML files with js-yaml and checking a few basic rules. This is a syntax read, not an apiserver — it only proves the files have no indentation errors.</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/01-doc-yaml.mjs</code></pre>
<div class="out">storageclasses.yaml        storage.k8s.io/v1    StorageClass           standard
storageclasses.yaml        storage.k8s.io/v1    StorageClass           ssd-retain
storageclasses.yaml        storage.k8s.io/v1    StorageClass           zonal-immediate
pvc-labflow.yaml           v1                   PersistentVolumeClaim  labflow-pg-data
pvc-labflow.yaml           v1                   PersistentVolumeClaim  labflow-pg-ssd
pod-ghi.yaml               v1                   Pod                    ghi-thu
csidriver.yaml             storage.k8s.io/v1    CSIDriver              zonal.csi.example.com
csidriver-nfs-kieu.yaml    storage.k8s.io/v1    CSIDriver              nfs.csi.example.com
quota-luu-tru.yaml         v1                   ResourceQuota          luu-tru-labflow

Tổng: 9 tài liệu, đọc không lỗi thụt lề.

Soát luật StorageClass (theo trang https://kubernetes.io/docs/concepts/storage/storage-classes/):
  standard         provisioner=rancher.io/local-path    reclaim=Delete             binding=WaitForFirstConsumer   default=true ✓
  ssd-retain       provisioner=ebs.csi.aws.com          reclaim=Retain             binding=WaitForFirstConsumer   default=false ✓
  zonal-immediate  provisioner=zonal.csi.example.com    reclaim=Delete             binding=Immediate              default=false ✓

Số class đánh dấu mặc định: 1 (đúng một — tốt)</div>
<h3>3. Provisioner and parameters: which warehouse, which kind of cabinet</h3>
<p>The <strong>provisioner</strong> is the name that says "who does the job of creating the disk". You will meet three families of names:</p>
<table><thead><tr><th>Family</th><th>Example</th><th>Note</th></tr></thead><tbody>
<tr><td>Cloud vendor CSI driver</td><td><code>ebs.csi.aws.com</code></td><td>EBS is AWS's network disk: the volume lives in its own place and can attach only to machines in the <em>same availability zone</em> — that detail is the reason WaitForFirstConsumer exists (section 6). You run kind, so you have no AWS yet; treat it as an example to read. The Storage Classes page has an example with <code>type</code>, <code>iopsPerGB</code>, <code>encrypted</code>, <code>csi.storage.k8s.io/fstype</code></td></tr>
<tr><td>Provisioner for local/lab storage</td><td><code>rancher.io/local-path</code></td><td>each PV is a directory on the node's disk; fine for labs, <em>not</em> durable if the node dies</td></tr>
<tr><td>No provisioning</td><td><code>kubernetes.io/no-provisioner</code></td><td>for hand-made/local PVs (lesson 9.2); the page says this class "does not support automatic provisioning"</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>"In-tree" plugins are history.</strong> Long ago the code that talks to each storage vendor lived <em>inside</em> the Kubernetes source (names like <code>kubernetes.io/aws-ebs</code>). The Storage Classes page says the in-tree AWS EBS volume type was deprecated in v1.19 and removed in v1.27; other in-tree types have likewise been moved to CSI one by one — check the version numbers of each type on the Volumes page before relying on them. Consequence: an old tutorial with <code>provisioner: kubernetes.io/aws-ebs</code> will <em>not work</em> on a new cluster — use the matching CSI driver.</p></div>
<p><strong>Parameters</strong> (<code>parameters</code>) are the part Kubernetes does <em>not understand</em>: it just packs the key–value table and hands it to the driver. So the same key <code>type</code> in an EBS class and in another vendor's class means different things, and <strong>the driver's documentation is the law</strong>, not Kubernetes'. In the <code>ssd-retain</code> class above: <code>type: io1</code>, <code>iopsPerGB: "50"</code>, <code>encrypted: "true"</code> are exactly the Storage Classes page's EBS example (values are strings — quoted).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — one mistyped parameter leaves the PVC Pending, and Kubernetes does not check it for you.</strong> The apiserver does not check the contents of <code>parameters</code> and <code>mountOptions</code> (the page says mountOptions are "not validated"). The mistake only shows when the provisioner runs: the PVC is Pending, and the reason is in <code>kubectl describe pvc</code> (Events) and in the driver's controller pod log. How to avoid it: create one small test PVC right after the class, do not wait for a developer to report it.</p></div>
<h3>4. CSI: one "standard socket" for every storage vendor to plug into Kubernetes</h3>
<p><strong>CSI</strong> (Container Storage Interface) is a shared specification: a storage vendor writes <em>one</em> driver to the spec, and that driver runs on Kubernetes (and other orchestrators). From chapter 1 you know the kubelet talks to the container runtime through CRI — CSI is CRI's sibling for storage. The kubelet does <em>not</em> reach into the vendor; it calls the driver through a Unix socket on the node, per the CSI docs.</p>
<p>A CSI driver is usually installed as <strong>two halves</strong> running as pods in the cluster:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">The "controller" half</span><span class="lz-v">Runs a few replicas (Deployment/StatefulSet). Together with <em>sidecars</em> (helper containers supplied by the Kubernetes project): <code>external-provisioner</code> watches PVCs and calls the <code>CreateVolume</code> RPC (and <code>DeleteVolume</code> when a PVC is deleted under the Delete policy); <code>external-attacher</code>, <code>external-resizer</code>, <code>external-snapshotter</code></span></div>
  <div class="lz-layer"><span class="lz-k">The "node" half</span><span class="lz-v">Runs <em>one per node</em> (DaemonSet), with the <code>node-driver-registrar</code> sidecar to register with the kubelet. The kubelet calls <code>NodeStageVolume</code> / <code>NodePublishVolume</code> to mount the disk onto the node and then into the pod</span></div>
  <div class="lz-layer"><span class="lz-k">The storage backend</span><span class="lz-v">cloud, SAN, Ceph, an NFS server… — the driver turns RPCs into calls to their API</span></div>
</div>
<p>Besides the two halves there is an API object called <strong>CSIDriver</strong> (group <code>storage.k8s.io/v1</code>) through which a driver "declares its features" to Kubernetes. Two fields to know (CSIDriver reference page): <code>attachRequired</code> — whether the driver needs a separate "attach the disk to the node" step (and it cannot be changed after creation); <code>volumeLifecycleModes</code> — <code>Persistent</code> (the default) or <code>Ephemeral</code>. And <code>storageCapacity</code> tells the scheduler whether the driver reports remaining capacity per location. Here are two teaching CSIDrivers; the driver names are <em>made up</em> (<code>example.com</code> suffix):</p>
<pre><code class="language-yaml"># Một CSIDriver dạy học: đối tượng "khai báo" của driver (tên driver là giả)
apiVersion: storage.k8s.io/v1
kind: CSIDriver
metadata:
  name: zonal.csi.example.com
spec:
  attachRequired: true
  podInfoOnMount: false
  storageCapacity: true
  volumeLifecycleModes:
    - Persistent
---
# Driver kiểu chia sẻ tệp (NFS): không cần gắn ổ vào node
apiVersion: storage.k8s.io/v1
kind: CSIDriver
metadata:
  name: nfs.csi.example.com
spec:
  attachRequired: false
  volumeLifecycleModes:
    - Persistent</code></pre>
<p>The simulation below reads <em>those two files</em> and prints the chain of steps from PVC to container, so you see <code>attachRequired</code> add or remove one step. It keeps the CSI spec RPC names; it skips errors, retries, resize, snapshot and real gRPC. The "stage" parameter is the simulation's assumption (whether a driver can stage is declared by the driver at runtime, not in the CSIDriver).</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/04-luong-csi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luồng theo https://kubernetes-csi.github.io/docs/ và https://kubernetes.io/docs/concepts/storage/volumes/#csi
Bỏ qua: lỗi/thử lại, resize, snapshot, gRPC thật.

--- zonal.csi.example.com  (attachRequired=true, stage=true, binding=Immediate) ---
 1. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 2. [Control plane] PV controller gắn (bind) PV với PVC
 3. [Control plane] Scheduler xếp pod vào một node
 4. [Control plane] tạo VolumeAttachment → external-attacher gọi RPC ControllerPublishVolume (gắn ổ vào node)
 5. [Node         ] kubelet gọi RPC NodeStageVolume (định dạng + mount ổ vào thư mục chung của node)
 6. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 7. [Node         ] container runtime khởi động container, thấy thư mục đã mount

--- zonal.csi.example.com  (attachRequired=true, stage=true, binding=WaitForFirstConsumer) ---
 1. [Control plane] Scheduler xếp pod vào một node
 2. [Control plane] node đã chọn được báo cho provisioner (WaitForFirstConsumer)
 3. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 4. [Control plane] PV controller gắn (bind) PV với PVC
 5. [Control plane] tạo VolumeAttachment → external-attacher gọi RPC ControllerPublishVolume (gắn ổ vào node)
 6. [Node         ] kubelet gọi RPC NodeStageVolume (định dạng + mount ổ vào thư mục chung của node)
 7. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 8. [Node         ] container runtime khởi động container, thấy thư mục đã mount

--- nfs.csi.example.com  (attachRequired=false, stage=false, binding=WaitForFirstConsumer) ---
 1. [Control plane] Scheduler xếp pod vào một node
 2. [Control plane] node đã chọn được báo cho provisioner (WaitForFirstConsumer)
 3. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 4. [Control plane] PV controller gắn (bind) PV với PVC
 5. [Control plane] attachRequired=false → BỎ QUA bước gắn ổ (không có VolumeAttachment)
 6. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 7. [Node         ] container runtime khởi động container, thấy thư mục đã mount
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">CreateVolume</span><span class="lz-d">provisioner sidecar → driver → the disk is born, the PV appears</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">ControllerPublishVolume</span><span class="lz-d">only if attachRequired: attach the disk to the node (VolumeAttachment)</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">NodeStageVolume</span><span class="lz-d">(if the driver supports it) mount into the node-wide directory</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">NodePublishVolume</span><span class="lz-d">mount into the pod's own directory</span></div>
</div>
<div class="callout ok"><p><strong>Why must an administrator know the two halves?</strong> When a PVC is Pending, ask first: <em>is the controller half running?</em> (<code>kubectl -n kube-system get pods</code> — or the namespace the driver was installed in). When a pod is stuck in <code>ContainerCreating</code> with a mount error, ask: <em>is the node half alive on that node?</em> Two questions, two different places to look.</p></div>
<p><strong>Two CSI failures you meet in real life — and how to read them</strong></p>
<table><thead><tr><th>Symptom</th><th>Usual cause</th><th>How to check</th></tr></thead><tbody>
<tr><td>Pod stuck in <code>ContainerCreating</code>, event <code>FailedMount</code> (e.g. <em>MountVolume.SetUp failed</em>, or the driver "not found in the list of registered CSI drivers")</td><td>the driver's <em>node half</em> is not running on that node — most often because the node has a <em>taint</em> the driver DaemonSet has no matching toleration for, or the node plugin is crashing; or the driver lost its connection to the backend (network, expired credentials) so the mount fails</td><td><code>kubectl describe pod &lt;name&gt;</code> (the Events part); <code>kubectl -n kube-system get pods -o wide | grep csi</code> to see whether a node pod exists on exactly that node; <code>kubectl describe node &lt;name&gt;</code> for Taints</td></tr>
<tr><td>A new pod stuck in <code>ContainerCreating</code>, event <code>FailedAttachVolume</code> with <em>Multi-Attach error for volume … Volume is already exclusively attached to one node and can't be attached to another</em></td><td>a <code>ReadWriteOnce</code> disk is still attached to the old node (the old pod is not fully gone, or the old node died and has not released the disk) while the new pod was scheduled to another node. An RWO disk attaches to one node at a time</td><td><code>kubectl get volumeattachment</code> — the NODE and ATTACHED columns say where the disk is attached; <code>kubectl describe pod</code> for the event; once the old pod has fully terminated (or the dead node is dealt with) the disk is detached</td></tr>
</tbody></table>
<p>A rule to remember: <code>FailedAttachVolume</code> is about <em>attaching the disk to a node</em> (controller half and the VolumeAttachment); <code>FailedMount</code> is about <em>mounting into the pod</em> (node half). The two event names point at two different places to look for the fault. This is why section 9 teaches reading <code>describe pod</code> before guessing.</p>
<h3>5. The default StorageClass: three ways to write a PVC, three outcomes</h3>
<p>A class is marked <strong>default</strong> by the annotation <code>storageclass.kubernetes.io/is-default-class: "true"</code> (the <code>standard</code> class in the file of section 2 has it). When a PVC is created <em>without a <code>storageClassName</code> field</em>, the apiserver (admission) fills in the default class name. Tell three ways of writing apart (Storage Classes and PV pages):</p>
<table><thead><tr><th>The PVC says</th><th>It means</th><th>Result</th></tr></thead><tbody>
<tr><td>(no field)</td><td>"I do not care, give me the default"</td><td>gets the default class; if the cluster has none the PVC stays Pending</td></tr>
<tr><td><code>storageClassName: ssd-retain</code></td><td>"I want exactly this one"</td><td>uses that class' provisioner; a name that does not exist ⇒ Pending</td></tr>
<tr><td><code>storageClassName: ""</code></td><td>"I <em>do not want</em> dynamic provisioning"</td><td>matches only hand-made PVs with no class (lesson 9.2)</td></tr>
</tbody></table>
<p>The simulation below applies exactly that table to the lesson's <code>storageclasses.yaml</code> (skipping: several default classes, ready-made hand PVs, quota, topology):</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/02-chon-class.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/storage/storage-classes/ và https://kubernetes.io/docs/concepts/storage/persistent-volumes/
Bỏ qua: nhiều class mặc định, PV tạo tay có sẵn, quota, topology.

Class mặc định của cụm: standard

A. không ghi storageClassName
   → Pending (chờ pod đầu tiên)
   (admission điền class mặc định "standard" vào PVC; provisioner rancher.io/local-path nhận việc, binding=WaitForFirstConsumer)
B. storageClassName: ssd-retain
   → Pending (chờ pod đầu tiên)
   (provisioner ebs.csi.aws.com nhận việc, binding=WaitForFirstConsumer)
C. storageClassName: ""
   → Pending
   (class rỗng: tắt cấp phát động, chỉ khớp PV tạo tay không có class — chưa có PV nào)
D. storageClassName: ssd-retian (gõ sai)
   → Pending
   (không có StorageClass "ssd-retian": không có provisioner nào nhận việc)
E. storageClassName: zonal-immediate
   → Bound ngay
   (provisioner zonal.csi.example.com nhận việc, binding=Immediate)

Làm lại khi cụm KHÔNG có class mặc định (cụm kubeadm trần):
A'. không ghi storageClassName
   → Pending
   (không ghi class và cụm không có class mặc định: không ai cấp phát động)</div>
<p>Change the default class with two <code>kubectl patch</code> commands from the <a href="https://kubernetes.io/docs/tasks/administer-cluster/change-default-storage-class/" target="_blank" rel="noopener">Change the default StorageClass</a> page (teaching commands, <strong>not run in this lesson</strong> — they need a cluster):</p>
<pre><code class="language-bash">kubectl patch storageclass standard -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl patch storageclass ssd-retain -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
kubectl get storageclass</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the two <code>patch</code> lines print <code>storageclass.storage.k8s.io/… patched</code>; <code>get storageclass</code> has the columns NAME, PROVISIONER, RECLAIMPOLICY, VOLUMEBINDINGMODE, ALLOWVOLUMEEXPANSION, AGE, and the default class carries <code>(default)</code> next to its name. <strong>Done when</strong> exactly one class shows <code>(default)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — your kubeadm cluster has NO default class, and no provisioner at all.</strong> Chapter 2 built the cluster with kubeadm: kubeadm installs only the mandatory add-ons (kube-proxy, CoreDNS), no storage provisioner. You must install a provisioner yourself (for a lab: Rancher's <em>local-path-provisioner</em>, or the CSI driver of your infrastructure), then create a StorageClass and — if you want — mark it default. The kind cluster of lesson 0.1 usually ships with a class (section 9 shows how to check with <code>kubectl get sc</code>): do not assume a real cluster does too. Also, if you mark <em>two</em> classes default, the docs say a PVC uses the <em>most recently created</em> one — depending on creation order is a hard-to-predict bug seed, always keep exactly one.</p></div>
<h3>6. volumeBindingMode: make the disk now, or wait to learn where the pod goes</h3>
<table><thead><tr><th>Mode</th><th>When it provisions and binds</th><th>Fits</th></tr></thead><tbody>
<tr><td><code>Immediate</code> (default)</td><td>as soon as the PVC is created — nobody yet knows which node the pod will land on</td><td>storage reachable from every node (NFS, Ceph…)</td></tr>
<tr><td><code>WaitForFirstConsumer</code></td><td>waits until <em>a pod uses the PVC</em>; the scheduler picks the node first, then the disk is created where that node is</td><td>zone/node-bound disks (EBS, local disks…)</td></tr>
</tbody></table>
<p>The Storage Classes page says it plainly: <code>Immediate</code> "may result in unschedulable Pods" with topology-constrained backends. The concrete problem: a cloud disk usually attaches only to machines in the <em>same zone</em>. If the disk is created early in zone A and the pod then only fits in zone B, the pod is stuck forever. The simulation below uses three assumed nodes (<code>nodes.yaml</code>: w1 in zone-a has only 500m CPU free, w2/w3 in zone-b are roomy) and a pod asking 1500m CPU. The lesson's assumption: in Immediate mode the provisioner happens to pick zone-a (real drivers choose in their own way). The simulation keeps: filtering by free CPU and by the PV nodeAffinity; it skips: scoring, taints, CSIStorageCapacity, several PVCs.</p>
<div class="callout warn"><p><strong>This is teaching data, not the default behaviour of your cluster.</strong> Your kind cluster has <em>no zones</em>, and <code>w1/w2/w3</code> plus "the provisioner picks zone-a" are only data the lesson invents in <code>nodes.yaml</code> to make the mechanism visible — do not look for a node called <code>w1</code> on your machine. On a real cloud cluster every node carries the label <code>topology.kubernetes.io/zone</code>; check it yourself with the command below (kind usually prints nothing):</p></div>
<pre><code class="language-bash">kubectl get nodes --show-labels | grep topology</code></pre>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/03-immediate-vs-wffc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/storage/storage-classes/#volume-binding-mode và https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Bỏ qua: chấm điểm node, taint, CSIStorageCapacity, nhiều PVC, preemption.

Pod cần 1500m CPU. Node:
  w1  zone-a  trống 500m
  w2  zone-b  trống 3000m
  w3  zone-b  trống 2500m

=== volumeBindingMode: Immediate ===
1. PVC tạo ra → provisioner tạo PV NGAY, ở zone-a (lúc này chưa ai biết pod sẽ nằm đâu)
2. Scheduler: 0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.
   → Pod kẹt Pending (FailedScheduling). Ổ đĩa ở zone này, CPU lại ở zone kia.

=== volumeBindingMode: WaitForFirstConsumer ===
1. PVC tạo ra → PVC đứng chờ (reason WaitForFirstConsumer), chưa tạo ổ đĩa nào
2. Scheduler lọc: còn w2, w3 → chọn w2 (zone-b)
3. Scheduler ghi node đã chọn vào PVC → provisioner tạo PV ở zone-b, PV gắn nodeAffinity zone-b
   → Pod chạy trên w2</div>
<p>The line <code>0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.</code> has the real shape of the <code>FailedScheduling</code> event the scheduler writes; the phrase <code>volume node affinity conflict</code> is the classic sign of "the disk is in one place, the pod is forced elsewhere". The counts 1 and 2 belong to the simulation; on your cluster they depend on your node count.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">PVC Pending</span><span class="lz-d">no pod yet ⇒ the PVC waits — this is <em>normal</em>, not an error</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">A pod is created</span><span class="lz-d">the scheduler filters nodes by CPU, taints, affinity… <em>and</em> by where the disk can be created</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">A node is chosen</span><span class="lz-d">the chosen node is passed to the provisioner</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">The disk is born in the right zone</span><span class="lz-d">the PV carries a nodeAffinity matching the node; PVC → Bound; the pod runs</span></div>
</div>
<div class="callout warn"><p><strong>Two things that come with WaitForFirstConsumer.</strong> (1) <code>kubectl get pvc</code> shows <code>Pending</code> until a pod exists — do not "fix" what is not broken; a PVC event with reason <code>WaitForFirstConsumer</code> is precisely the right state. (2) The Storage Classes page warns: if you write <code>nodeName</code> straight into the Pod, the scheduler is bypassed and the PVC <em>stays Pending forever</em> — use <code>nodeSelector</code>/affinity instead of <code>nodeName</code> for pods with such a PVC.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing a PVC Pending and going off to edit the StorageClass.</strong> With WaitForFirstConsumer, Pending before any pod exists is <em>correct</em>. Ask the right question: "does any pod use this PVC yet?" Only if a pod exists and it is still Pending, read <code>describe pvc</code> and <code>describe pod</code> (events), then check the driver's controller half (section 4).</p></div>
<h3>7. Reclaim policy and per-class quota: the administrator's two brakes</h3>
<p><strong>reclaimPolicy: Delete</strong> means deleting the PVC ⇒ the provisioner also deletes the PV <em>and the real disk</em> (with a CSI driver, through the <code>DeleteVolume</code> RPC). Deleting a <em>namespace</em> also deletes the PVCs inside it, so one careless <code>kubectl delete namespace</code> loses disks. <strong>reclaimPolicy: Retain</strong> keeps them: the PV moves to the <code>Released</code> state, the data stays intact and waits for the administrator to handle it by hand (lesson 9.2). That is why <code>ssd-retain</code> in this lesson is for databases, while <code>standard</code> (Delete) is for data you can rebuild.</p>
<p>The second brake is the <strong>ResourceQuota per StorageClass</strong> that lesson 8.1 introduced through the key <code>&lt;class-name&gt;.storageclass.storage.k8s.io/requests.storage</code>. The manifest-generating command below is the <em>real</em> client <code>kubectl</code> (v1.34.1), run on the authoring machine with no cluster — an overall 100Gi/4 PVCs, and the expensive <code>ssd-retain</code> class at most 40Gi/2 PVCs:</p>
<pre><code class="language-bash">bash chay/cka-9-1-storageclass-csi/05-kubectl.sh</code></pre>
<div class="out">Client Version: v1.34.1
--- kubectl create namespace
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-data
spec: {}
status: {}
--- kubectl create quota (hạn mức theo StorageClass)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru-labflow
  namespace: labflow-data
spec:
  hard:
    persistentvolumeclaims: "4"
    requests.storage: 100Gi
    ssd-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    ssd-retain.storageclass.storage.k8s.io/requests.storage: 40Gi
status: {}</div>
<p>A quota counts only what is <em>asked</em> (the PVC's <code>requests.storage</code>), it does not measure how full the real disk is — see section 8.</p>
<div class="callout ok"><p>The rest of a disk's life — Retain vs Delete in depth, access modes, hand-made PVs (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>), volume expansion and snapshots (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a>) — belongs to the next two lessons; this lesson stops at "the disk is born the right way".</p></div>
<h3>8. The attacker's corner and incidents: which mechanism stops it, which does not</h3>
<p>The three scenarios below are <em>stated by the official docs or derived directly from them</em>; after the table comes a named company incident taken from the k8s.af catalogue, then a real incident of cuongthai.com:</p>
<table><thead><tr><th>Scenario</th><th>What happens</th><th>Mechanism that stops / limits it</th></tr></thead><tbody>
<tr><td>Someone deletes a namespace by mistake, class is Delete</td><td>PVCs are deleted ⇒ the PV and the real disk are deleted by the provisioner</td><td><strong>Partly stopped</strong>: <code>Retain</code> for critical data + backups (9.3) + RBAC that forbids deleting prod namespaces (5.4). Nothing saves you if all three are missing</td></tr>
<tr><td>A team creates dozens of expensive SSD PVCs</td><td>the bill and the provider capacity pool run dry</td><td><strong>Stopped</strong>: per-class quota (section 7). A quota counts what is <em>asked</em>, not what is <em>used</em></td></tr>
<tr><td>An application fills the node's disk</td><td>the node gets disk pressure; the kubelet may evict pods (chapters 7 and 10)</td><td><strong>A quota does not stop this</strong> — it is a matter of the pod's ephemeral-storage limits, disk alerts and PVC sizes. Whether a driver enforces the PVC size <em>depends on the driver</em>: read the driver docs</td></tr>
</tbody></table>
<p><strong>A named incident (source: k8s.af):</strong> the <a href="https://k8s.af/" target="_blank" rel="noopener">Kubernetes Failure Stories</a> catalogue (I read the catalogue page on 10/12/2026) has the entry <em>"How a couple of characters brought down our site" — Skyscanner, blog post 2021</em>, tagged <code>involved: Gitops, templating, namespace deletion</code> and <code>impact: global outage</code>: a small-looking template change travelling through GitOps led to <em>namespaces being deleted</em> and the whole site going down. <strong>My limit:</strong> the authoring machine could not open the original Medium post, so I state only what the catalogue says — I do <em>not</em> claim data or PVCs were lost in this case, nor retell the root cause in detail. Read the original through the link on k8s.af. What follows is the <em>storage lesson I derived myself</em>, not Skyscanner's words: if automation deletes a namespace and the PVCs inside belong to a <code>Delete</code> class, the provisioner deletes the real disks too (section 7) — so (1) put critical data on a <code>Retain</code> class such as <code>ssd-retain</code> so the PV stays in <code>Released</code>; (2) keep backups/snapshots whose restore you have tested (lesson 9.3) — <code>Retain</code> is not a backup; (3) RBAC must not give the GitOps/CI account the right to delete production namespaces, and a PR that changes namespaces needs a human reviewer; (4) before deleting a namespace, run <code>kubectl get pvc -n &lt;ns&gt;</code> and <code>kubectl get pv</code> to know which disks you are about to remove.</p>
<p>The real cuongthai.com incident (exactly as in the project notes): on 18/08/2026 one deploy died with <code>no space left on device</code> when the VPS disk had only 1.8 GB left while building Next.js; earlier the build cache had once ballooned to 7.6 GB on <em>the very disk that holds PostgreSQL</em>. The lesson carried to a cluster: the data disk and the "tool junk" disk should not be one. On Kubernetes you separate them by giving the database its own PVC from its own class, while builds live elsewhere. The full story of full disks on a VPS is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">deploy-vps 8.4 — ENOSPC, and the two disks that are FULL though not full</a>.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents from many companies; also filter the ones about storage and driver upgrades yourself.</span></span>
</a>
<h3>9. Run it step by step on your cluster</h3>
<div class="callout ok"><p>You need the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>. This part is commands for <strong>you</strong> to type — the authoring machine has no cluster so there is <em>no output</em> attached (see the "not run in this lesson" box after each group).</p></div>
<p><strong>Step 1 — see what the cluster already has:</strong></p>
<pre><code class="language-bash">kubectl get storageclass
kubectl get storageclass -o yaml | head -40
kubectl get csidrivers
kubectl get pods -A | grep -i -E "provision|csi|local-path"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get storageclass</code> lists the classes; on kind there is usually one with <code>(default)</code> next to its name — note its name, <code>PROVISIONER</code>, <code>RECLAIMPOLICY</code>, <code>VOLUMEBINDINGMODE</code>. <code>get csidrivers</code> may be empty (a local-path style provisioner is not a CSI driver). <strong>Done when</strong> you can answer: the default class name, and its binding mode.</p></div>
<p><strong>Step 2 — create your own class using the cluster's own provisioner (do not guess the name):</strong></p>
<pre><code class="language-bash"># đổi "standard" nếu class mặc định của bạn tên khác
PROV=$(kubectl get storageclass standard -o jsonpath='{.provisioner}')
echo "$PROV"
cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: lab-wffc
provisioner: $PROV
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
EOF
kubectl create namespace labflow-data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>echo</code> line prints the provisioner name (non-empty); <code>apply</code> prints <code>storageclass.storage.k8s.io/lab-wffc created</code>; <code>create namespace</code> prints <code>namespace/labflow-data created</code>. <strong>Done when</strong> <code>kubectl get sc lab-wffc</code> shows RECLAIMPOLICY <code>Retain</code> and VOLUMEBINDINGMODE <code>WaitForFirstConsumer</code>.</p></div>
<p><strong>Step 3 — a PVC with no pod: Pending is correct</strong></p>
<pre><code class="language-bash">cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-data
  namespace: labflow-data
spec:
  storageClassName: lab-wffc
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
EOF
kubectl -n labflow-data get pvc
kubectl -n labflow-data describe pvc labflow-pg-data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get pvc</code>: STATUS <code>Pending</code>, STORAGECLASS <code>lab-wffc</code>. In the Events part of <code>describe</code> there is an event with reason <code>WaitForFirstConsumer</code> saying, in essence, "waiting for the first pod to be created before binding". <strong>Done when</strong> you see Pending <em>with no error</em>.</p></div>
<p><strong>Step 4 — create the pod, watch the PVC turn Bound, then delete to see Retain</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/cka-9-1-storageclass-csi/pod-ghi.yaml
kubectl -n labflow-data wait --for=condition=Ready pod/ghi-thu --timeout=90s
kubectl -n labflow-data get pvc,pv
PV=$(kubectl -n labflow-data get pvc labflow-pg-data -o jsonpath='{.spec.volumeName}')
echo "$PV"
kubectl get pv "$PV" -o jsonpath='{.spec.nodeAffinity}'
kubectl describe pv "$PV"
kubectl -n labflow-data exec ghi-thu -- cat /data/ghi.txt
# dọn: xoá pod + PVC rồi xem PV
kubectl -n labflow-data delete pod ghi-thu
kubectl -n labflow-data delete pvc labflow-pg-data
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> once the pod is Ready: the PVC STATUS is <code>Bound</code>; <code>get pvc,pv</code> prints the PVC first, then the PV; the PV has a <em>dynamic name</em> shaped like <code>pvc-&lt;uid&gt;</code> (the uid of the PVC, not a name you chose) with CLAIM <code>labflow-data/labflow-pg-data</code>; <code>echo "$PV"</code> prints that same name. The <code>jsonpath</code> command prints the <code>nodeAffinity</code> the provisioner attached to the PV from the node the scheduler picked (with local-path or a zone/node-bound driver: a <code>required.nodeSelectorTerms</code> matching the <code>kubernetes.io/hostname</code> or zone label of the node running the pod) — this is the proof that the PV is <em>pinned to a node</em>; <code>describe pv</code> shows the same under "Node Affinity". If the driver does not constrain nodes the field may be empty: normal for NFS/Ceph. The PV also has RECLAIM POLICY <code>Retain</code>, STORAGECLASS <code>lab-wffc</code>; <code>exec … cat</code> prints the line <code>labflow-xin-chao</code>. After deleting the pod and PVC the PV <em>is still there</em> with STATUS <code>Released</code> (because of Retain) — not gone as it would be under Delete. <strong>Done when</strong> you see the PV left in Released. Clean up with <code>kubectl delete pv &lt;pv-name&gt;</code> and <code>kubectl delete sc lab-wffc</code>. With a local-path style provisioner the data directory on the node may remain: that is the consequence of Retain.</p></div>
<p><strong>On the 3-VM kubeadm cluster (chapter 2):</strong> run Step 1. You will see the cluster has <em>no</em> class (unless you installed one). Create a PVC with no class + a pod that uses it and watch <code>describe pvc</code>: it is Pending and <em>no provisioner picks the job up</em>. That is exactly the trap of section 5; installing a provisioner (for example Rancher's local-path-provisioner — read its README for the current release) is an optional next step.</p>
<h3>10. How cuongthai.com handles this today — and when a StorageClass becomes worth it</h3>
<p>cuongthai.com runs PostgreSQL in Docker Compose on <em>one</em> VPS: the data sits on that VPS's own disk. In this lesson's language that is "a hand-made disk, hard-wired to one machine" — like a static/local PV (lesson 9.2). No developer "asks" for a disk, there are no zones, no two machines fighting over one disk, so <strong>no StorageClass, no CSI, no WaitForFirstConsumer is needed</strong>. A Compose volume plus the VPS disk is enough and far simpler (revisit <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume</a>).</p>
<table><thead><tr><th>Sign</th><th>Is one VPS + Compose still enough?</th><th>You start needing a StorageClass when…</th></tr></thead><tbody>
<tr><td>Number of machines</td><td>one machine, data next to the app</td><td>a pod may move to another node and the data must follow</td></tr>
<tr><td>Who asks for disks</td><td>one person (you)</td><td>many teams self-serve, nobody should need to log into servers</td></tr>
<tr><td>Kinds of disk</td><td>one kind</td><td>you need "fast/cheap/retained" tiers and quotas per tier</td></tr>
<tr><td>Growing, snapshots</td><td>done by hand on the machine</td><td>you want it by one declarative line (lesson 9.3)</td></tr>
</tbody></table>
<p>Plainly: if your company has only one VPS, do not build a cluster just to get StorageClasses. This lesson is worth learning because on customer projects (FPT Software working for customers who self-host Kubernetes, or use EKS/GKE/AKS) a set of classes <em>always</em> exists and you must read, edit and debug them.</p>
<h3>11. How companies do it</h3>
<ul>
<li><strong>The set of classes is part of the "cluster bootstrap kit"</strong>, in Git next to the kubeadm config and the driver's Helm/Kustomize — nobody <code>kubectl apply</code>s a StorageClass from a personal laptop.</li>
<li><strong>Clear tiers:</strong> typically a cheap default class using <code>WaitForFirstConsumer</code>; a "retained" class (<code>Retain</code>) for real databases; a note of who may use which class, and per-class quota for each namespace (section 7).</li>
<li><strong>A CSI driver is software that needs upgrading</strong> like any add-on: when upgrading the cluster (chapter 3) check the driver version is compatible, because the driver runs as pods in the cluster and a broken driver after an upgrade means new PVCs cannot be created.</li>
<li><strong>Backing up application data is not backing up etcd:</strong> etcd (lesson 4.2) stores the <em>description</em> of PVs/PVCs, not the disk contents. Disk contents need volume snapshots + application-level backups (lesson 9.3).</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but the storage driver, the class list, quotas and the choice of Retain are still your team's job. Depending on the service the driver may be an add-on your team enables — check that service's docs.</li>
<li>The <strong>DevOps intern in week one</strong> is usually asked to <em>read</em>, not <em>delete</em>: <code>kubectl get sc,pvc,pv</code>, reading <code>describe pvc</code> of a Pending PVC, and asking the mentor before deleting any PVC/namespace on a real environment.</li>
</ul>
<h3>12. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "How do PV, PVC and StorageClass differ?"</strong></p>
<ul>
<li><em>Model answer:</em> a PV is a real disk in the cluster; a PVC is one namespace's request for a disk; a StorageClass describes a <em>kind</em> of disk and which provisioner creates it — so a PVC is satisfied automatically (dynamic provisioning).</li>
<li><em>Follow-up:</em> what if the PVC has no <code>storageClassName</code>? — it gets the default class; with no default it stays Pending.</li>
<li><em>Common mistake:</em> saying a PVC "holds the data".</li>
</ul>
<p><strong>Fresher level — "My PVC is Pending. What do you check?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>describe pvc</code> and read Events; ask "does a pod use it yet" if the class is WaitForFirstConsumer; check the class exists and a provisioner is running (<code>get sc</code>, the driver pods).</li>
<li><em>Follow-up:</em> why is Pending before any pod not an error? — the wait-for-consumer mode lets the scheduler pick the node first.</li>
<li><em>Common mistake:</em> editing the StorageClass or recreating the PVC immediately.</li>
</ul>
<p><strong>1–2 years level — "When do you use WaitForFirstConsumer? What can go wrong without it?"</strong></p>
<ul>
<li><em>Model answer:</em> for zone/node-bound disks (cloud disks, local disks). Immediate may create the disk in zone A while the pod can only be placed in zone B ⇒ the pod is Pending with "volume node affinity conflict".</li>
<li><em>Follow-up:</em> what if you write <code>nodeName</code> into a pod with such a PVC? — the scheduler is bypassed and the PVC stays Pending.</li>
<li><em>Common mistake:</em> believing Immediate is "faster so better" for every kind of storage.</li>
</ul>
<p><strong>3+ years level — "Design the StorageClass set for a ten-team cluster running both databases and caches."</strong></p>
<ul>
<li><em>Model answer:</em> a cheap default class + WaitForFirstConsumer + Delete for rebuildable data; a class for databases with Retain, expansion allowed, encryption; per-class quota for each namespace; the class set in Git; snapshots + application-level backups; PVC-full alerts; a driver compatibility check at every cluster upgrade.</li>
<li><em>Follow-up:</em> who may delete prod PVCs/namespaces, and if it happens by mistake, what do you restore from?</li>
<li><em>Common mistake:</em> talking only technique, ignoring cost, delete permissions and backups.</li>
</ul>

<h3>13. A CKA-style task (a practice task written for this lesson, not a leaked exam)</h3>
<div class="callout warn"><p><strong>Task (suggested 8 minutes):</strong> the cluster has only the StorageClass <code>standard</code> (default, provisioner <code>rancher.io/local-path</code>, WaitForFirstConsumer, Delete). (1) Create StorageClass <code>fast-wffc</code> with the same provisioner, <code>WaitForFirstConsumer</code>, <code>reclaimPolicy: Retain</code>. (2) Make <code>fast-wffc</code> the <em>only</em> default class. (3) Create a PVC <code>data</code> 1Gi ReadWriteOnce in namespace <code>default</code>, with <em>no</em> class. (4) Create a Pod <code>app</code> (busybox:1.36) mounting that PVC at <code>/data</code>. (5) Prove the PVC received <code>fast-wffc</code> and became Bound only after the Pod existed. (6) Once the PV exists, change the <code>reclaimPolicy</code> of <em>that PV itself</em> to <code>Delete</code> with <code>kubectl patch pv</code>.</p></div>
<p>The solution is split into <strong>two steps</strong> so requirement (5) can be proven: the file <code>de-luyen-loi-giai.yaml</code> (class + PVC, <em>no</em> Pod yet) and the file <code>de-luyen-pod.yaml</code> (the Pod, applied afterwards) — plus the command that removes the old class's default mark:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-wffc
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: default
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-yaml"># Bước 2 của lời giải: chỉ apply SAU KHI đã thấy PVC Pending
apiVersion: v1
kind: Pod
metadata:
  name: app
  namespace: default
spec:
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "date &gt;&gt; /data/gio.txt; sleep 3600"]
      volumeMounts:
        - name: du-lieu
          mountPath: /data
  volumes:
    - name: du-lieu
      persistentVolumeClaim:
        claimName: data</code></pre>
<p><strong>Step A — class + PVC, no Pod yet:</strong></p>
<pre><code class="language-bash">kubectl patch storageclass standard -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl apply -f de-luyen-loi-giai.yaml
kubectl get pvc data                       # đợi vài giây: vẫn Pending
kubectl get pvc data -o jsonpath='{.spec.storageClassName}'
kubectl describe pvc data | grep -A3 Events</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>get pvc data</code>: STATUS <code>Pending</code> <em>even after waiting a few seconds</em> (no Pod yet); <code>jsonpath</code> prints <code>fast-wffc</code> (the default class was filled into the PVC); <code>describe</code> shows an event with reason <code>WaitForFirstConsumer</code> ("waiting for first consumer to be created before binding"). That is the proof the PVC is <em>not</em> Bound while no Pod exists.</p></div>
<p><strong>Step B — apply the Pod, then watch Bound:</strong></p>
<pre><code class="language-bash">kubectl apply -f de-luyen-pod.yaml
kubectl wait --for=condition=Ready pod/app --timeout=90s
kubectl get pvc data                       # Bound
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> once the Pod is Ready: STATUS <code>Bound</code>, and <code>get pv</code> has one PV named like <code>pvc-&lt;uid&gt;</code> with CLAIM <code>default/data</code>, RECLAIM POLICY <code>Retain</code>. <strong>Done when</strong> Step A shows Pending and Step B shows Bound (in that order) and <code>kubectl get sc</code> shows only <code>fast-wffc</code> with <code>(default)</code>.</p></div>
<p><strong>Requirement (6) — change the reclaimPolicy of the PV already created:</strong> the class is immutable and a PV does not follow its class (section 2), so patch the PV directly. The PV name is dynamic, take it from the PVC:</p>
<pre><code class="language-bash">PV=$(kubectl get pvc data -o jsonpath='{.spec.volumeName}')
kubectl patch pv "$PV" -p '{"spec":{"persistentVolumeReclaimPolicy":"Delete"}}'
kubectl get pv "$PV" -o jsonpath='{.spec.persistentVolumeReclaimPolicy}'; echo</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>patch</code> prints <code>persistentvolume/pvc-… patched</code>; the <code>jsonpath</code> command prints <code>Delete</code> while <code>kubectl get sc fast-wffc -o jsonpath='{.reclaimPolicy}'</code> still prints <code>Retain</code> — the class is unchanged, only this PV changed. <strong>Done when</strong> the two values differ. The opposite direction (Delete → Retain) is how you rescue the data of a PV that is about to be deleted along with its PVC.</p></div>
<p>A grader written for this lesson (not real Kubernetes) reads the solution with js-yaml and checks each requirement, including the Pending → Bound order — run once with the correct solution, once with a solution that <em>forgot</em> the patch:</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/06-de-luyen.mjs</code></pre>
<div class="out">
=== Lời giải ĐÚNG (có lệnh kubectl patch bỏ nhãn mặc định của standard) ===
ĐẠT   có StorageClass fast-wffc
ĐẠT   provisioner rancher.io/local-path
ĐẠT   volumeBindingMode WaitForFirstConsumer
ĐẠT   reclaimPolicy Retain
ĐẠT   fast-wffc là class mặc định DUY NHẤT (đang có: fast-wffc)
ĐẠT   PVC data 1Gi KHÔNG ghi storageClassName
ĐẠT   Pod app mount đúng PVC data
ĐẠT   bước 1 (chưa có Pod): PVC ở trạng thái Pending (event WaitForFirstConsumer)
ĐẠT   bước 2 (apply Pod): PVC chuyển Bound chỉ SAU khi Pod tồn tại
      → PVC nhận class: fast-wffc

=== Lời giải SAI (quên patch standard) ===
ĐẠT   có StorageClass fast-wffc
ĐẠT   provisioner rancher.io/local-path
ĐẠT   volumeBindingMode WaitForFirstConsumer
ĐẠT   reclaimPolicy Retain
TRƯỢT  fast-wffc là class mặc định DUY NHẤT (đang có: standard, fast-wffc)
ĐẠT   PVC data 1Gi KHÔNG ghi storageClassName
ĐẠT   Pod app mount đúng PVC data
TRƯỢT  bước 1 (chưa có Pod): PVC ở trạng thái không xác định (không có đúng một class mặc định)
TRƯỢT  bước 2 (apply Pod): PVC chuyển Bound chỉ SAU khi Pod tồn tại
      → PVC nhận class: (có nhiều class mặc định — tài liệu: dùng class được tạo SAU CÙNG; vẫn nên chỉ để MỘT)</div>
<div class="note-ct"><p><strong>🛠 Project milestone 9 (part 1/2):</strong> in the LabFlow cluster, set up the namespace <code>labflow-data</code> with a default <code>WaitForFirstConsumer</code> class and a <code>Retain</code> class for LabFlow's PostgreSQL, plus a per-class ResourceQuota (section 7). The complete dynamic-PVC deliverable is handed in at the chapter 9 lab.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>On the kind cluster: run <code>kubectl get storageclass</code> and write down the default class name, provisioner, reclaim policy and binding mode (section 9, Step 1).</li>
<li>Do Steps 2–4 of section 9: create <code>lab-wffc</code>, a Pending PVC, a pod, then delete and watch the PV sit in Released.</li>
<li>Re-run <code>node chay/cka-9-1-storageclass-csi/03-immediate-vs-wffc.mjs</code>, raise w1's free CPU in <code>nodes.yaml</code> to 2000 and run again: is Immediate still stuck? Explain in one sentence.</li>
<li>Do the task of section 13 without looking at the solution, then compare with the grader.</li>
</ol><p><strong>Done when:</strong> you can point at the cluster's default class, see a PV in <code>Released</code> after deleting its PVC, and after step 3 you can say why Immediate is no longer stuck (zone-a has enough room for the pod, so disk and CPU are in the same zone).</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">StorageClass</span><span class="v">a cluster-scoped object describing a kind of disk and who creates it</span></div>
  <div class="kv"><span class="k">provisioner</span><span class="v">the plugin/driver that actually creates the disk when a PVC appears</span></div>
  <div class="kv"><span class="k">CSI (Container Storage Interface)</span><span class="v">a common spec letting every storage vendor plug into Kubernetes with one driver</span></div>
  <div class="kv"><span class="k">CSIDriver</span><span class="v">the API object declaring a driver's features (attachRequired, volumeLifecycleModes…)</span></div>
  <div class="kv"><span class="k">sidecar</span><span class="v">a helper container from the Kubernetes project shipped with a driver, e.g. external-provisioner</span></div>
  <div class="kv"><span class="k">volumeBindingMode</span><span class="v">Immediate (bind now) or WaitForFirstConsumer (wait for the first pod)</span></div>
  <div class="kv"><span class="k">reclaimPolicy</span><span class="v">Delete or Retain — what happens to the PV when its PVC is deleted</span></div>
  <div class="kv"><span class="k">default class</span><span class="v">the class carrying the is-default-class: "true" annotation, used by PVCs with no class</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Developers write only a PVC; the StorageClass decides what the disk is, who creates it and whether it is kept or deleted on return — that is the administrator's part.</li>
<li>The <code>provisioner</code> is the driver name (modern CSI); <code>parameters</code> are interpreted by the driver and not validated by the apiserver.</li>
<li>A CSI driver has a controller half (create/delete/attach) and a node half (mount); Pending PVC — look at the controller half, a pod stuck in ContainerCreating — look at the node half.</li>
<li>A PVC with no class gets the default class; <code>""</code> turns dynamic provisioning off; a bare kubeadm cluster has no class; keep exactly one default.</li>
<li><code>WaitForFirstConsumer</code> waits for the scheduler to pick a node before creating the disk, avoiding "volume node affinity conflict"; a Pending PVC with no pod yet is correct.</li>
<li>Retain keeps data after PVC deletion, Delete removes the real disk; a per-class quota stops over-asking but does not measure disk fullness.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Storage Classes — kubernetes.io</span><span class="lc-sub">The official page: every StorageClass field, volumeBindingMode and provisioner examples. Read alongside sections 2–6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-default-storage-class/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Change the default StorageClass</span><span class="lc-sub">The official task with the two patch commands of section 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes-csi.github.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes CSI documentation</span><span class="lc-sub">Driver architecture, sidecars and the spec's RPC list — background for section 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — kubernetes.io</span><span class="lc-sub">PV/PVC lifecycle, reclaim policy, protection finalizers; leads into lesson 9.2.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Next: 9.2 — Static PVs</span><span class="lc-sub">Retain vs Delete in depth, access modes, local volumes and PVCs stuck in Pending.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Already learned: 8.1 — ResourceQuota</span><span class="lc-sub">The per-StorageClass quota key and why a quota counts what is asked, not what is used.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.1 · Lưu trữ nhìn từ phía quản trị</span>
<h2>Dev chỉ viết một tờ phiếu xin ổ đĩa (PVC); StorageClass là bảng giá của kho, driver CSI là người thủ kho — và quản trị viên là người dựng cả kho lẫn bảng giá</h2>
<p class="lead">Trên cụm kubeadm "trần" mà bạn dựng ở chương 2, một PVC không ghi gì thêm sẽ nằm <em>Pending</em> mãi, vì chưa ai đứng ra cấp ổ đĩa. Bài này dạy phía quản trị: StorageClass gồm những trường nào, provisioner và tham số là gì, driver CSI nói chuyện với Kubernetes ra sao, cách đặt class mặc định, và vì sao <code>volumeBindingMode: WaitForFirstConsumer</code> cứu pod khỏi kẹt giữa hai zone. Học xong bạn viết được StorageClass, đoán đúng PVC sẽ nhận class nào, và đọc được vì sao một PVC đang Pending.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-9-1-storageclass-csi/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-9-1-storageclass-csi/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại PV và PVC — và chỗ quản trị viên bước vào</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume, đào sâu</a>: dữ liệu của container nên sống ngoài vòng đời của container, trong một volume. Trên Kubernetes cùng ý đó có ba đối tượng: <strong>PV</strong> (PersistentVolume — ổ đĩa thật đã có), <strong>PVC</strong> (PersistentVolumeClaim — phiếu xin ổ đĩa của một namespace) và <strong>StorageClass</strong> (loại ổ đĩa + người cấp). Phía nhà phát triển (viết PVC, mount vào pod) sẽ được dạy kỹ ở khoá <a href="/courses/kubernetes">kubernetes</a> (bài 5.1, đang soạn) — dưới đây là phần vừa đủ.</p></div>
<p>Liên tưởng: <strong>PV</strong> là một ngăn kho cụ thể trong toà nhà; <strong>PVC</strong> là phiếu "tôi cần một ngăn kho 10 GiB, một người dùng một lúc"; <strong>StorageClass</strong> là <em>bảng giá của kho</em> ("ngăn thường", "ngăn chống cháy giữ lại sau khi trả") kèm tên người thủ kho (provisioner). Có hai cách để phiếu gặp ngăn:</p>
<table><thead><tr><th>Cách</th><th>Ai tạo PV</th><th>Khi nào hợp</th></tr></thead><tbody>
<tr><td><strong>Tĩnh</strong> (static)</td><td>quản trị viên viết từng PV bằng tay (bài 9.2)</td><td>ổ đĩa có sẵn, ít, đặc biệt (NFS có sẵn, đĩa cục bộ)</td></tr>
<tr><td><strong>Động</strong> (dynamic) — bài này</td><td>provisioner của StorageClass tự tạo PV khi có PVC</td><td>hầu hết cụm thật: dev xin bao nhiêu, kho cấp bấy nhiêu</td></tr>
</tbody></table>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Dev tạo PVC</span><span class="lz-d">xin 10Gi, ReadWriteOnce; có thể không ghi class</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chọn StorageClass</span><span class="lz-d">ghi tên class, hoặc nhận class mặc định (mục 5)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Provisioner tạo ổ đĩa</span><span class="lz-d">gọi nhà cung cấp lưu trữ, tạo đối tượng PV (mục 3–4)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Gắn PV với PVC</span><span class="lz-d">PVC chuyển Pending → Bound (mục 6: lúc nào xảy ra)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Pod mount ổ đĩa</span><span class="lz-d">kubelet + driver CSI gắn vào node và vào container</span></div>
</div>
<p>Điểm mấu chốt của bài: <strong>dev không bao giờ nói "ổ đĩa EBS loại gp3 ở zone 1b"</strong>. Họ chỉ viết phiếu. Mọi quyết định "ổ đĩa là gì, nằm đâu, giữ hay xoá khi trả" nằm ở StorageClass — tức nằm trong tay bạn.</p>
<h3>2. Giải phẫu một StorageClass</h3>
<p>StorageClass là đối tượng <em>cấp cụm</em> (không thuộc namespace nào), nhóm <code>storage.k8s.io/v1</code>. Đây là ba class của cụm LabFlow trong bài, tệp <code>storageclasses.yaml</code>:</p>
<pre><code class="language-yaml"># Ba StorageClass của cụm LabFlow (bản dạy học)
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-retain
provisioner: ebs.csi.aws.com
parameters:
  type: io1
  iopsPerGB: "50"
  encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: zonal-immediate
provisioner: zonal.csi.example.com
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<p>Các trường (trang <a href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">Storage Classes</a>, đọc ngày 10/12/2026):</p>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th><th>Mặc định / ghi chú</th></tr></thead><tbody>
<tr><td><code>provisioner</code></td><td>plugin nào cấp ổ đĩa; <strong>bắt buộc</strong></td><td>với CSI là <em>tên driver</em>, vd <code>ebs.csi.aws.com</code></td></tr>
<tr><td><code>parameters</code></td><td>tham số riêng của driver (loại đĩa, mã hoá…)</td><td>Kubernetes không hiểu chúng, chỉ chuyển cho driver; bỏ trường nào thì driver dùng giá trị mặc định của nó</td></tr>
<tr><td><code>reclaimPolicy</code></td><td>PV được tạo ra sẽ <em>xử lý thế nào khi PVC bị xoá</em>: <code>Delete</code> hay <code>Retain</code></td><td>không ghi ⇒ <code>Delete</code></td></tr>
<tr><td><code>volumeBindingMode</code></td><td><em>lúc nào</em> cấp ổ và gắn với PVC: <code>Immediate</code> hay <code>WaitForFirstConsumer</code> (mục 6)</td><td>không ghi ⇒ <code>Immediate</code></td></tr>
<tr><td><code>allowVolumeExpansion</code></td><td>cho phép PVC xin to thêm sau này (bài 9.3)</td><td>xem bài 9.3</td></tr>
<tr><td><code>mountOptions</code></td><td>tuỳ chọn mount cho PV tạo ra</td><td><strong>không được kiểm tra</strong> — sai là PV mount hỏng</td></tr>
<tr><td><code>allowedTopologies</code></td><td>giới hạn cấp ổ ở một số zone/node</td><td>dùng cùng WaitForFirstConsumer</td></tr>
</tbody></table>
<p>Ba điều cần ghim: (1) <code>reclaimPolicy</code> và <code>volumeBindingMode</code> là hai quyết định <em>khó đổi lại</em> khi đã có dữ liệu — chọn lúc viết class; (2) đổi StorageClass <strong>không</strong> đổi các PV đã tạo (PV giữ chính sách của lúc nó ra đời; trang PV nói PV tạo động kế thừa <code>reclaimPolicy</code> của class lúc cấp); (3) <strong>apiserver chặn sửa</strong> một class đã tạo: <code>provisioner</code>, <code>parameters</code>, <code>reclaimPolicy</code> và <code>volumeBindingMode</code> là <em>bất biến</em> — <code>kubectl edit</code>/<code>apply</code> đổi chúng sẽ bị từ chối (<code>Forbidden: updates to … are forbidden</code>); chỉ <code>allowVolumeExpansion</code> và <code>mountOptions</code> (cùng annotation, nhãn) sửa được. Muốn đổi: <em>xoá class rồi tạo lại</em> cùng tên (các PV và PVC cũ <strong>giữ nguyên</strong>, vì PV đã tạo không phụ thuộc đối tượng class nữa), hoặc tạo class <em>mới</em> rồi chuyển workload sang (PVC mới ghi tên class mới; dữ liệu cũ phải được chép/khôi phục sang). Lỗi người mới hay gặp: tưởng sửa class (hoặc xoá-tạo lại class) là ổ đĩa cũ đổi theo — không; muốn đổi chính sách của <em>một PV đã có</em> thì vá thẳng PV (bài tập ở mục 13).</p>
<p>Chạy thật ở máy soạn (macOS arm64, Node 26.8.1): đọc lại <em>chính</em> các tệp YAML của bài bằng js-yaml và soát vài luật cơ bản. Đây là phép đọc cú pháp, không phải apiserver — nó chỉ chứng minh tệp không lỗi thụt lề.</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/01-doc-yaml.mjs</code></pre>
<div class="out">storageclasses.yaml        storage.k8s.io/v1    StorageClass           standard
storageclasses.yaml        storage.k8s.io/v1    StorageClass           ssd-retain
storageclasses.yaml        storage.k8s.io/v1    StorageClass           zonal-immediate
pvc-labflow.yaml           v1                   PersistentVolumeClaim  labflow-pg-data
pvc-labflow.yaml           v1                   PersistentVolumeClaim  labflow-pg-ssd
pod-ghi.yaml               v1                   Pod                    ghi-thu
csidriver.yaml             storage.k8s.io/v1    CSIDriver              zonal.csi.example.com
csidriver-nfs-kieu.yaml    storage.k8s.io/v1    CSIDriver              nfs.csi.example.com
quota-luu-tru.yaml         v1                   ResourceQuota          luu-tru-labflow

Tổng: 9 tài liệu, đọc không lỗi thụt lề.

Soát luật StorageClass (theo trang https://kubernetes.io/docs/concepts/storage/storage-classes/):
  standard         provisioner=rancher.io/local-path    reclaim=Delete             binding=WaitForFirstConsumer   default=true ✓
  ssd-retain       provisioner=ebs.csi.aws.com          reclaim=Retain             binding=WaitForFirstConsumer   default=false ✓
  zonal-immediate  provisioner=zonal.csi.example.com    reclaim=Delete             binding=Immediate              default=false ✓

Số class đánh dấu mặc định: 1 (đúng một — tốt)</div>
<h3>3. Provisioner và tham số: "kho" nào, "ngăn" kiểu gì</h3>
<p><strong>Provisioner</strong> (bên cấp phát) là cái tên nói "ai làm việc tạo ổ đĩa". Có ba họ tên bạn sẽ gặp:</p>
<table><thead><tr><th>Họ</th><th>Ví dụ</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td>Driver CSI của nhà cung cấp đám mây</td><td><code>ebs.csi.aws.com</code></td><td>EBS là đĩa mạng của AWS: ổ đĩa nằm ở một nơi riêng và chỉ gắn được vào máy ảo <em>cùng availability zone</em> (vùng khả dụng) — chi tiết này là lý do có WaitForFirstConsumer ở mục 6. Bạn chạy kind nên chưa có AWS; cứ coi nó là ví dụ để đọc. Trang Storage Classes có ví dụ với tham số <code>type</code>, <code>iopsPerGB</code>, <code>encrypted</code>, <code>csi.storage.k8s.io/fstype</code></td></tr>
<tr><td>Provisioner cho lưu trữ cục bộ/phòng lab</td><td><code>rancher.io/local-path</code></td><td>mỗi PV là một thư mục trên đĩa của node; hợp lab, <em>không</em> bền khi node chết</td></tr>
<tr><td>Không cấp phát</td><td><code>kubernetes.io/no-provisioner</code></td><td>dành cho PV tạo tay/local (bài 9.2); trang ghi rõ class này "does not support automatic provisioning"</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Plugin "in-tree" đã đi vào lịch sử.</strong> Ngày xưa mã nói chuyện với từng nhà cung cấp nằm <em>trong</em> mã nguồn Kubernetes (tên kiểu <code>kubernetes.io/aws-ebs</code>). Trang Storage Classes ghi: loại volume AWS EBS in-tree đã deprecated từ v1.19 và bị gỡ ở v1.27; các loại in-tree khác cũng đã lần lượt được chuyển sang CSI — xem số phiên bản của từng loại trên trang Volumes trước khi dựa vào chúng. Hệ quả: bài hướng dẫn cũ trên mạng ghi <code>provisioner: kubernetes.io/aws-ebs</code> sẽ <em>không chạy</em> trên cụm mới — dùng driver CSI tương ứng.</p></div>
<p><strong>Tham số</strong> (<code>parameters</code>) là phần Kubernetes <em>không hiểu</em>: nó chỉ gói nguyên bảng khoá–giá trị rồi giao cho driver. Vì vậy cùng khoá <code>type</code> ở class EBS và class của hãng khác có nghĩa khác nhau, và <strong>tài liệu của driver mới là luật</strong>, không phải tài liệu Kubernetes. Trong class <code>ssd-retain</code> ở trên: <code>type: io1</code>, <code>iopsPerGB: "50"</code>, <code>encrypted: "true"</code> là đúng ví dụ trang Storage Classes cho EBS (giá trị là chuỗi — bọc nháy kép).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — gõ sai một tham số là PVC Pending, và Kubernetes không kiểm hộ bạn.</strong> <code>parameters</code> và <code>mountOptions</code> không được apiserver kiểm tra nội dung (trang ghi mountOptions "not validated"). Lỗi chỉ lộ khi provisioner chạy: PVC Pending, và lý do nằm trong <code>kubectl describe pvc</code> (Events) và log của pod controller của driver. Cách tránh: tạo thử một PVC nhỏ ngay sau khi tạo class, đừng đợi dev báo.</p></div>
<h3>4. CSI: một "ổ cắm chuẩn" để mọi hãng lưu trữ cắm vào Kubernetes</h3>
<p><strong>CSI</strong> (Container Storage Interface — giao diện lưu trữ cho container) là một đặc tả chung: nhà cung cấp lưu trữ viết <em>một</em> driver theo đặc tả, và driver đó chạy được trên Kubernetes (và cả các hệ điều phối khác). Với chương 1 bạn đã biết kubelet nói chuyện với container runtime qua CRI — CSI là anh em của CRI cho phần lưu trữ. Kubelet <em>không</em> đi chui vào nhà cung cấp; nó gọi driver qua một ổ cắm Unix (Unix socket) trên node, theo trang CSI.</p>
<p>Một driver CSI thường được cài thành <strong>hai nửa</strong> chạy dưới dạng pod trong cụm:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Nửa "controller"</span><span class="lz-v">Chạy một vài bản (Deployment/StatefulSet). Cùng với các <em>sidecar</em> (container phụ do dự án Kubernetes cung cấp): <code>external-provisioner</code> theo dõi PVC rồi gọi RPC <code>CreateVolume</code> (và <code>DeleteVolume</code> khi PVC bị xoá mà chính sách là Delete); <code>external-attacher</code>, <code>external-resizer</code>, <code>external-snapshotter</code></span></div>
  <div class="lz-layer"><span class="lz-k">Nửa "node"</span><span class="lz-v">Chạy <em>mỗi node một bản</em> (DaemonSet), kèm sidecar <code>node-driver-registrar</code> để đăng ký với kubelet. Kubelet gọi <code>NodeStageVolume</code> / <code>NodePublishVolume</code> để mount ổ vào node rồi vào pod</span></div>
  <div class="lz-layer"><span class="lz-k">Nhà cung cấp lưu trữ</span><span class="lz-v">đám mây, SAN, Ceph, NFS server… — driver dịch RPC thành lời gọi API của họ</span></div>
</div>
<p>Ngoài hai nửa trên còn một đối tượng API tên <strong>CSIDriver</strong> (nhóm <code>storage.k8s.io/v1</code>) để driver "khai báo tính năng" cho Kubernetes. Hai trường bạn nên biết (trang tham chiếu CSIDriver): <code>attachRequired</code> — driver có cần bước "gắn ổ vào node" riêng không (và không đổi được sau khi tạo); <code>volumeLifecycleModes</code> — <code>Persistent</code> (mặc định) hoặc <code>Ephemeral</code>. Còn <code>storageCapacity</code> cho scheduler biết driver có báo dung lượng còn lại theo từng nơi hay không. Đây là hai CSIDriver dạy học, tên driver là <em>giả</em> (đuôi <code>example.com</code>):</p>
<pre><code class="language-yaml"># Một CSIDriver dạy học: đối tượng "khai báo" của driver (tên driver là giả)
apiVersion: storage.k8s.io/v1
kind: CSIDriver
metadata:
  name: zonal.csi.example.com
spec:
  attachRequired: true
  podInfoOnMount: false
  storageCapacity: true
  volumeLifecycleModes:
    - Persistent
---
# Driver kiểu chia sẻ tệp (NFS): không cần gắn ổ vào node
apiVersion: storage.k8s.io/v1
kind: CSIDriver
metadata:
  name: nfs.csi.example.com
spec:
  attachRequired: false
  volumeLifecycleModes:
    - Persistent</code></pre>
<p>Mô phỏng dưới đây đọc <em>chính hai tệp đó</em> và in chuỗi bước từ PVC đến container, để bạn thấy <code>attachRequired</code> thêm/bớt một bước. Nó giữ đúng tên RPC của đặc tả CSI; nó bỏ qua lỗi, thử lại, resize, snapshot và gRPC thật. Tham số "stage" là giả định của mô phỏng (driver có khả năng stage hay không do driver tự khai khi chạy, không nằm trong CSIDriver).</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/04-luong-csi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — luồng theo https://kubernetes-csi.github.io/docs/ và https://kubernetes.io/docs/concepts/storage/volumes/#csi
Bỏ qua: lỗi/thử lại, resize, snapshot, gRPC thật.

--- zonal.csi.example.com  (attachRequired=true, stage=true, binding=Immediate) ---
 1. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 2. [Control plane] PV controller gắn (bind) PV với PVC
 3. [Control plane] Scheduler xếp pod vào một node
 4. [Control plane] tạo VolumeAttachment → external-attacher gọi RPC ControllerPublishVolume (gắn ổ vào node)
 5. [Node         ] kubelet gọi RPC NodeStageVolume (định dạng + mount ổ vào thư mục chung của node)
 6. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 7. [Node         ] container runtime khởi động container, thấy thư mục đã mount

--- zonal.csi.example.com  (attachRequired=true, stage=true, binding=WaitForFirstConsumer) ---
 1. [Control plane] Scheduler xếp pod vào một node
 2. [Control plane] node đã chọn được báo cho provisioner (WaitForFirstConsumer)
 3. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 4. [Control plane] PV controller gắn (bind) PV với PVC
 5. [Control plane] tạo VolumeAttachment → external-attacher gọi RPC ControllerPublishVolume (gắn ổ vào node)
 6. [Node         ] kubelet gọi RPC NodeStageVolume (định dạng + mount ổ vào thư mục chung của node)
 7. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 8. [Node         ] container runtime khởi động container, thấy thư mục đã mount

--- nfs.csi.example.com  (attachRequired=false, stage=false, binding=WaitForFirstConsumer) ---
 1. [Control plane] Scheduler xếp pod vào một node
 2. [Control plane] node đã chọn được báo cho provisioner (WaitForFirstConsumer)
 3. [Control plane] external-provisioner (sidecar) thấy PVC có class trỏ tới driver → gọi RPC CreateVolume → tạo PV
 4. [Control plane] PV controller gắn (bind) PV với PVC
 5. [Control plane] attachRequired=false → BỎ QUA bước gắn ổ (không có VolumeAttachment)
 6. [Node         ] kubelet gọi RPC NodePublishVolume (mount vào thư mục riêng của pod)
 7. [Node         ] container runtime khởi động container, thấy thư mục đã mount
</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">CreateVolume</span><span class="lz-d">sidecar provisioner → driver → ổ đĩa ra đời, PV xuất hiện</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">ControllerPublishVolume</span><span class="lz-d">chỉ khi attachRequired: gắn ổ vào node (VolumeAttachment)</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">NodeStageVolume</span><span class="lz-d">(nếu driver hỗ trợ) mount vào thư mục chung của node</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">NodePublishVolume</span><span class="lz-d">mount vào thư mục riêng của pod</span></div>
</div>
<div class="callout ok"><p><strong>Vì sao quản trị viên cần biết hai nửa?</strong> Khi PVC Pending, hỏi trước: <em>nửa controller có đang chạy không?</em> (<code>kubectl -n kube-system get pods</code> — hoặc namespace mà driver được cài). Khi pod kẹt <code>ContainerCreating</code> với lỗi mount, hỏi: <em>nửa node trên node đó có sống không?</em> Hai câu hỏi, hai nơi nhìn khác nhau.</p></div>
<p><strong>Hai lỗi CSI hay gặp ngoài đời — và cách đọc chúng</strong></p>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Cách kiểm</th></tr></thead><tbody>
<tr><td>Pod kẹt <code>ContainerCreating</code>, event <code>FailedMount</code> (vd <em>MountVolume.SetUp failed</em>, hoặc driver "not found in the list of registered CSI drivers")</td><td>pod <em>nửa node</em> của driver không chạy trên node đó — hay gặp nhất khi node có <em>taint</em> mà DaemonSet của driver không có toleration tương ứng, hoặc node plugin đang crash; cũng có thể driver mất kết nối tới backend (mạng, thông tin đăng nhập hết hạn) nên mount thất bại</td><td><code>kubectl describe pod &lt;tên&gt;</code> (phần Events); <code>kubectl -n kube-system get pods -o wide | grep csi</code> xem có một pod node trên đúng node đó không; <code>kubectl describe node &lt;tên&gt;</code> xem Taints</td></tr>
<tr><td>Pod mới kẹt <code>ContainerCreating</code>, event <code>FailedAttachVolume</code> với <em>Multi-Attach error for volume … Volume is already exclusively attached to one node and can't be attached to another</em></td><td>ổ đĩa <code>ReadWriteOnce</code> vẫn đang gắn ở node cũ (pod cũ chưa chết hẳn, hoặc node cũ hỏng và chưa tháo ổ) trong khi pod mới bị xếp sang node khác. Một ổ RWO chỉ gắn một node một lúc</td><td><code>kubectl get volumeattachment</code> — cột NODE và ATTACHED cho biết ổ đang gắn ở đâu; <code>kubectl describe pod</code> đọc event; chờ pod cũ thoát hẳn (hoặc xử lý node hỏng) thì ổ được tháo ra</td></tr>
</tbody></table>
<p>Quy tắc nhớ: <code>FailedAttachVolume</code> là chuyện <em>gắn ổ vào node</em> (nửa controller và VolumeAttachment); <code>FailedMount</code> là chuyện <em>mount vào pod</em> (nửa node). Hai tên event khác nhau chỉ cho bạn hai nơi khác nhau để tìm lỗi. Đây là lý do mục 9 dạy đọc <code>describe pod</code> trước khi đoán.</p>
<h3>5. StorageClass mặc định: ba cách viết PVC, ba kết cục</h3>
<p>Một class được đánh dấu <strong>mặc định</strong> bằng annotation <code>storageclass.kubernetes.io/is-default-class: "true"</code> (class <code>standard</code> trong tệp ở mục 2 có nó). Khi một PVC được tạo mà <em>không có trường <code>storageClassName</code></em>, apiserver (admission) điền tên class mặc định vào PVC. Cần phân biệt ba cách viết (trang Storage Classes và trang PV):</p>
<table><thead><tr><th>PVC ghi</th><th>Nghĩa là</th><th>Kết quả</th></tr></thead><tbody>
<tr><td>(không có trường)</td><td>"tôi không quan tâm, cho loại mặc định"</td><td>nhận class mặc định; nếu cụm không có class mặc định thì PVC Pending</td></tr>
<tr><td><code>storageClassName: ssd-retain</code></td><td>"tôi muốn đúng loại này"</td><td>dùng provisioner của class đó; tên không tồn tại ⇒ Pending</td></tr>
<tr><td><code>storageClassName: ""</code></td><td>"tôi <em>không muốn</em> cấp phát động"</td><td>chỉ khớp PV tạo tay không có class (bài 9.2)</td></tr>
</tbody></table>
<p>Mô phỏng sau áp đúng bảng đó lên tệp <code>storageclasses.yaml</code> của bài (bỏ qua: nhiều class mặc định, PV tạo tay sẵn có, quota, topology):</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/02-chon-class.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/storage/storage-classes/ và https://kubernetes.io/docs/concepts/storage/persistent-volumes/
Bỏ qua: nhiều class mặc định, PV tạo tay có sẵn, quota, topology.

Class mặc định của cụm: standard

A. không ghi storageClassName
   → Pending (chờ pod đầu tiên)
   (admission điền class mặc định "standard" vào PVC; provisioner rancher.io/local-path nhận việc, binding=WaitForFirstConsumer)
B. storageClassName: ssd-retain
   → Pending (chờ pod đầu tiên)
   (provisioner ebs.csi.aws.com nhận việc, binding=WaitForFirstConsumer)
C. storageClassName: ""
   → Pending
   (class rỗng: tắt cấp phát động, chỉ khớp PV tạo tay không có class — chưa có PV nào)
D. storageClassName: ssd-retian (gõ sai)
   → Pending
   (không có StorageClass "ssd-retian": không có provisioner nào nhận việc)
E. storageClassName: zonal-immediate
   → Bound ngay
   (provisioner zonal.csi.example.com nhận việc, binding=Immediate)

Làm lại khi cụm KHÔNG có class mặc định (cụm kubeadm trần):
A'. không ghi storageClassName
   → Pending
   (không ghi class và cụm không có class mặc định: không ai cấp phát động)</div>
<p>Đổi class mặc định bằng hai lệnh <code>kubectl patch</code> trên trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/change-default-storage-class/" target="_blank" rel="noopener">Change the default StorageClass</a> (lệnh dạy học, <strong>chưa chạy trong bài</strong> — cần cụm):</p>
<pre><code class="language-bash">kubectl patch storageclass standard -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl patch storageclass ssd-retain -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"true"}}}'
kubectl get storageclass</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai dòng <code>patch</code> in <code>storageclass.storage.k8s.io/… patched</code>; <code>get storageclass</code> có cột NAME, PROVISIONER, RECLAIMPOLICY, VOLUMEBINDINGMODE, ALLOWVOLUMEEXPANSION, AGE, và class mặc định được ghi chú <code>(default)</code> cạnh tên. <strong>Đạt khi</strong> chỉ đúng một class có <code>(default)</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — cụm kubeadm của bạn KHÔNG có class mặc định, và cũng không có provisioner nào.</strong> Chương 2 dựng cụm bằng kubeadm: kubeadm chỉ cài các add-on bắt buộc (kube-proxy, CoreDNS), không cài provisioner lưu trữ nào. Bạn phải tự cài một provisioner (với lab: <em>local-path-provisioner</em> của Rancher, hoặc driver CSI của hạ tầng bạn dùng) rồi tạo StorageClass và — nếu muốn — đánh dấu mặc định. Cụm kind mà bài 0.1 hướng dẫn thì thường có sẵn một class (xem mục 9 cách kiểm bằng <code>kubectl get sc</code>): đừng vì thế mà tưởng cụm thật cũng vậy. Ngoài ra, nếu bạn đánh dấu <em>hai</em> class mặc định, trang tài liệu nói PVC sẽ dùng class được tạo <em>sau cùng</em> — phụ thuộc thứ tự tạo là mầm lỗi khó đoán, hãy luôn chỉ để một.</p></div>
<h3>6. volumeBindingMode: tạo ổ đĩa ngay, hay đợi biết pod nằm đâu</h3>
<table><thead><tr><th>Chế độ</th><th>Khi nào cấp ổ và bind</th><th>Hợp với</th></tr></thead><tbody>
<tr><td><code>Immediate</code> (mặc định)</td><td>ngay khi PVC được tạo — lúc đó chưa ai biết pod sẽ chạy trên node nào</td><td>lưu trữ dùng được từ mọi node (NFS, Ceph…)</td></tr>
<tr><td><code>WaitForFirstConsumer</code></td><td>đợi tới khi <em>có một pod dùng PVC</em>; scheduler chọn node trước, rồi ổ được tạo đúng chỗ node đó</td><td>đĩa gắn theo zone/node (EBS, đĩa cục bộ…)</td></tr>
</tbody></table>
<p>Trang Storage Classes nói thẳng: chế độ <code>Immediate</code> "may result in unschedulable Pods" với backend bị ràng buộc topology. Vấn đề cụ thể: một ổ đĩa đám mây thường chỉ gắn được vào máy <em>cùng zone</em>. Nếu ổ bị tạo sớm ở zone A mà pod sau đó chỉ vừa chỗ ở zone B, pod kẹt vĩnh viễn. Mô phỏng dưới đây dùng ba node giả định (<code>nodes.yaml</code>: w1 ở zone-a chỉ trống 500m CPU, w2/w3 ở zone-b còn rộng) và một pod xin 1500m CPU. Giả định của bài: ở chế độ Immediate, provisioner tình cờ chọn zone-a (driver thật chọn theo cách riêng của nó). Mô phỏng giữ: lọc theo CPU trống và theo nodeAffinity của PV; bỏ qua: chấm điểm, taint, CSIStorageCapacity, nhiều PVC.</p>
<div class="callout warn"><p><strong>Đây là dữ liệu dạy học, không phải hành vi mặc định của cụm bạn.</strong> Cụm kind của bạn <em>không có zone</em>, và <code>w1/w2/w3</code> cùng việc "provisioner chọn zone-a" chỉ là dữ liệu bài tự đặt trong <code>nodes.yaml</code> để thấy rõ cơ chế — đừng tìm node tên <code>w1</code> trên máy mình. Trên cụm thật ở đám mây, mỗi node được gắn nhãn <code>topology.kubernetes.io/zone</code>; bạn tự kiểm bằng lệnh dưới (kind thường không in dòng nào):</p></div>
<pre><code class="language-bash">kubectl get nodes --show-labels | grep topology</code></pre>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/03-immediate-vs-wffc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/storage/storage-classes/#volume-binding-mode và https://kubernetes.io/docs/concepts/scheduling-eviction/kube-scheduler/
Bỏ qua: chấm điểm node, taint, CSIStorageCapacity, nhiều PVC, preemption.

Pod cần 1500m CPU. Node:
  w1  zone-a  trống 500m
  w2  zone-b  trống 3000m
  w3  zone-b  trống 2500m

=== volumeBindingMode: Immediate ===
1. PVC tạo ra → provisioner tạo PV NGAY, ở zone-a (lúc này chưa ai biết pod sẽ nằm đâu)
2. Scheduler: 0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.
   → Pod kẹt Pending (FailedScheduling). Ổ đĩa ở zone này, CPU lại ở zone kia.

=== volumeBindingMode: WaitForFirstConsumer ===
1. PVC tạo ra → PVC đứng chờ (reason WaitForFirstConsumer), chưa tạo ổ đĩa nào
2. Scheduler lọc: còn w2, w3 → chọn w2 (zone-b)
3. Scheduler ghi node đã chọn vào PVC → provisioner tạo PV ở zone-b, PV gắn nodeAffinity zone-b
   → Pod chạy trên w2</div>
<p>Dòng <code>0/3 nodes are available: 1 Insufficient cpu, 2 node(s) had volume node affinity conflict.</code> có dạng thật của sự kiện <code>FailedScheduling</code> mà scheduler ghi; cụm từ <code>volume node affinity conflict</code> là dấu hiệu kinh điển của "ổ đĩa ở một nơi, pod buộc ở nơi khác". Số 1 và 2 là của mô phỏng; trên cụm của bạn tuỳ số node.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">PVC Pending</span><span class="lz-d">chưa có pod ⇒ PVC đứng chờ — đây là <em>bình thường</em>, không phải lỗi</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Pod được tạo</span><span class="lz-d">scheduler lọc node theo CPU, taint, affinity… <em>và</em> theo chỗ ổ đĩa có thể được tạo</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Node được chọn</span><span class="lz-d">node đã chọn được báo cho provisioner</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Ổ đĩa ra đời đúng zone</span><span class="lz-d">PV mang nodeAffinity khớp node; PVC → Bound; pod chạy</span></div>
</div>
<div class="callout warn"><p><strong>Hai điều đi kèm WaitForFirstConsumer.</strong> (1) <code>kubectl get pvc</code> sẽ cho thấy <code>Pending</code> cho tới khi có pod — đừng "sửa" cái không hỏng; PVC có sự kiện lý do <code>WaitForFirstConsumer</code> chính là trạng thái đúng. (2) Trang Storage Classes cảnh báo: nếu bạn ghi <code>nodeName</code> thẳng vào Pod, scheduler bị bỏ qua và PVC <em>sẽ ở Pending mãi</em> — dùng <code>nodeSelector</code>/affinity thay cho <code>nodeName</code> khi pod có PVC loại này.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy PVC Pending rồi đi sửa StorageClass.</strong> Với WaitForFirstConsumer, Pending lúc chưa có pod là <em>đúng</em>. Hỏi đúng câu: "PVC này có pod nào dùng chưa?" Nếu có pod mà vẫn Pending, mới đọc <code>describe pvc</code> và <code>describe pod</code> (sự kiện), rồi kiểm tra nửa controller của driver (mục 4).</p></div>
<h3>7. Chính sách thu hồi và hạn mức theo class: hai cái phanh của quản trị viên</h3>
<p><strong>reclaimPolicy: Delete</strong> nghĩa là xoá PVC ⇒ provisioner xoá luôn PV <em>và ổ đĩa thật</em> (với driver CSI, qua RPC <code>DeleteVolume</code>). Xoá <em>namespace</em> cũng xoá các PVC trong đó, nên một lệnh <code>kubectl delete namespace</code> bất cẩn là mất ổ. <strong>reclaimPolicy: Retain</strong> giữ lại: PV chuyển sang trạng thái <code>Released</code>, dữ liệu còn nguyên và chờ quản trị viên xử lý bằng tay (bài 9.2). Vì thế <code>ssd-retain</code> trong bài dành cho cơ sở dữ liệu, còn <code>standard</code> (Delete) dành cho dữ liệu dựng lại được.</p>
<p>Phanh thứ hai là <strong>ResourceQuota theo StorageClass</strong> mà bài 8.1 đã giới thiệu qua khoá <code>&lt;tên-class&gt;.storageclass.storage.k8s.io/requests.storage</code>. Lệnh sinh manifest dưới đây là <code>kubectl</code> client <em>thật</em> (v1.34.1), chạy ở máy soạn không cần cụm — giới hạn chung 100Gi/4 PVC, riêng class đắt tiền <code>ssd-retain</code> tối đa 40Gi/2 PVC:</p>
<pre><code class="language-bash">bash chay/cka-9-1-storageclass-csi/05-kubectl.sh</code></pre>
<div class="out">Client Version: v1.34.1
--- kubectl create namespace
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-data
spec: {}
status: {}
--- kubectl create quota (hạn mức theo StorageClass)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru-labflow
  namespace: labflow-data
spec:
  hard:
    persistentvolumeclaims: "4"
    requests.storage: 100Gi
    ssd-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    ssd-retain.storageclass.storage.k8s.io/requests.storage: 40Gi
status: {}</div>
<p>Quota chỉ đếm <em>số xin</em> (<code>requests.storage</code> của PVC), không đo ổ đĩa thật đầy bao nhiêu — xem mục 8.</p>
<div class="callout ok"><p>Phần còn lại của vòng đời ổ đĩa — Retain vs Delete đi sâu, access mode, PV tạo tay (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>), mở rộng volume và snapshot (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a>) — là việc của hai bài tiếp theo; bài này dừng ở chỗ "ổ đĩa ra đời đúng cách".</p></div>
<h3>8. Góc kẻ xấu và sự cố: cơ chế nào chặn được, cơ chế nào không</h3>
<p>Ba kịch bản dưới đây <em>do chính tài liệu chính thức nêu hoặc suy ra trực tiếp từ nó</em>; sau bảng là một sự cố công ty có tên lấy từ danh mục k8s.af, rồi sự cố thật của cuongthai.com:</p>
<table><thead><tr><th>Kịch bản</th><th>Điều gì xảy ra</th><th>Cơ chế chặn / giảm thiểu</th></tr></thead><tbody>
<tr><td>Ai đó <code>kubectl delete namespace</code> nhầm, class là Delete</td><td>PVC bị xoá ⇒ PV và ổ đĩa thật bị provisioner xoá</td><td><strong>Chặn được một phần</strong>: <code>Retain</code> cho dữ liệu sống còn + bản sao lưu (9.3) + RBAC không cho xoá namespace prod (5.4). Không cơ chế nào cứu được nếu cả ba thiếu</td></tr>
<tr><td>Một đội tạo hàng chục PVC loại SSD đắt tiền</td><td>hoá đơn và quỹ dung lượng của nhà cung cấp cạn</td><td><strong>Chặn được</strong>: quota theo class (mục 7). Quota đếm chỗ <em>xin</em>, không đo chỗ <em>dùng</em></td></tr>
<tr><td>Ứng dụng ghi đầy đĩa của node</td><td>node có áp lực đĩa; kubelet có thể đuổi pod (chương 7 và 10)</td><td><strong>Quota không chặn được</strong> việc này — nó là chuyện của giới hạn bộ nhớ tạm của pod, cảnh báo đĩa và kích thước PVC. Việc driver có thi hành kích thước PVC hay không <em>tuỳ driver</em>: đọc tài liệu driver</td></tr>
</tbody></table>
<p><strong>Sự cố có tên (nguồn k8s.af):</strong> danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">Kubernetes Failure Stories</a> (mình đọc trang danh mục ngày 10/12/2026) có mục <em>"How a couple of characters brought down our site" — Skyscanner, blog post 2021</em>, ghi <code>involved: Gitops, templating, namespace deletion</code> và <code>impact: global outage</code>: một thay đổi mẫu (template) tưởng nhỏ đi qua GitOps dẫn tới việc <em>namespace bị xoá</em> và toàn site sập. <strong>Giới hạn của mình:</strong> máy soạn không mở được bài gốc trên Medium, nên mình chỉ khẳng định đúng những gì danh mục ghi — <em>không</em> khẳng định có mất dữ liệu hay mất PVC trong ca này, cũng không kể chi tiết nguyên nhân. Hãy đọc bài gốc qua link ở trang k8s.af. Phần dưới là <em>bài học tự suy ra cho lưu trữ</em>, không phải lời của Skyscanner: nếu một namespace bị xoá bởi tự động hoá mà các PVC trong đó thuộc class <code>Delete</code>, provisioner xoá luôn ổ thật (mục 7) — nên (1) dữ liệu sống còn dùng class <code>Retain</code> như <code>ssd-retain</code> để PV còn lại ở <code>Released</code>; (2) có bản sao lưu/snapshot kiểm tra được việc khôi phục (bài 9.3) — <code>Retain</code> không thay được sao lưu; (3) RBAC không cho tài khoản GitOps/CI quyền xoá namespace production và PR đổi namespace phải có người duyệt; (4) trước khi xoá namespace, chạy <code>kubectl get pvc -n &lt;ns&gt;</code> và <code>kubectl get pv</code> để biết mình sắp xoá ổ nào.</p>
<p>Sự cố thật của cuongthai.com (đúng như ghi trong tư liệu dự án): ngày 18/08/2026 một lần deploy chết vì <code>no space left on device</code> khi đĩa VPS chỉ còn 1,8 GB lúc build Next.js; trước đó cache build từng phình tới 7,6 GB trên <em>chính đĩa chứa PostgreSQL</em>. Bài học chuyển sang cụm: đĩa dữ liệu và đĩa "rác của công cụ" không nên là một. Trên Kubernetes bạn tách chúng bằng cách cho cơ sở dữ liệu một PVC riêng từ một class riêng, còn việc build nằm ở nơi khác. Câu chuyện đĩa đầy trên VPS được kể trọn ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">deploy-vps 8.4 — ENOSPC, và hai cái đĩa ĐẦY mà không đầy</a>.</p>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật từ nhiều công ty; cũng tự lọc những chuyện liên quan tới lưu trữ và nâng cấp driver.</span></span>
</a>
<h3>9. Chạy thử từng bước trên cụm của bạn</h3>
<div class="callout ok"><p>Cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>. Phần này là lệnh cho <strong>bạn</strong> gõ — máy soạn không có cụm nên <em>không có output</em> kèm theo (xem khối "chưa chạy trong bài" sau mỗi nhóm lệnh).</p></div>
<p><strong>Bước 1 — xem cụm có sẵn gì:</strong></p>
<pre><code class="language-bash">kubectl get storageclass
kubectl get storageclass -o yaml | head -40
kubectl get csidrivers
kubectl get pods -A | grep -i -E "provision|csi|local-path"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get storageclass</code> liệt kê các class; trên kind thường có một class kèm chữ <code>(default)</code> cạnh tên — ghi lại tên nó, <code>PROVISIONER</code>, <code>RECLAIMPOLICY</code>, <code>VOLUMEBINDINGMODE</code>. <code>get csidrivers</code> có thể rỗng (provisioner kiểu local-path không phải driver CSI). <strong>Đạt khi</strong> bạn trả lời được: tên class mặc định là gì, binding mode là gì.</p></div>
<p><strong>Bước 2 — tạo class của bạn bằng đúng provisioner của cụm (đừng đoán tên):</strong></p>
<pre><code class="language-bash"># đổi "standard" nếu class mặc định của bạn tên khác
PROV=$(kubectl get storageclass standard -o jsonpath='{.provisioner}')
echo "$PROV"
cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: lab-wffc
provisioner: $PROV
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
EOF
kubectl create namespace labflow-data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> dòng <code>echo</code> in tên provisioner (không rỗng); <code>apply</code> in <code>storageclass.storage.k8s.io/lab-wffc created</code>; <code>create namespace</code> in <code>namespace/labflow-data created</code>. <strong>Đạt khi</strong> <code>kubectl get sc lab-wffc</code> hiện RECLAIMPOLICY <code>Retain</code> và VOLUMEBINDINGMODE <code>WaitForFirstConsumer</code>.</p></div>
<p><strong>Bước 3 — PVC chưa có pod: Pending là đúng</strong></p>
<pre><code class="language-bash">cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-data
  namespace: labflow-data
spec:
  storageClassName: lab-wffc
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
EOF
kubectl -n labflow-data get pvc
kubectl -n labflow-data describe pvc labflow-pg-data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pvc</code>: STATUS <code>Pending</code>, STORAGECLASS <code>lab-wffc</code>. Trong phần Events của <code>describe</code> có một sự kiện lý do <code>WaitForFirstConsumer</code> nói đại ý "đợi pod đầu tiên được tạo rồi mới bind". <strong>Đạt khi</strong> bạn thấy Pending <em>mà không có lỗi</em>.</p></div>
<p><strong>Bước 4 — tạo pod, xem PVC chuyển Bound, rồi thử xoá để thấy Retain</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/cka-9-1-storageclass-csi/pod-ghi.yaml
kubectl -n labflow-data wait --for=condition=Ready pod/ghi-thu --timeout=90s
kubectl -n labflow-data get pvc,pv
PV=$(kubectl -n labflow-data get pvc labflow-pg-data -o jsonpath='{.spec.volumeName}')
echo "$PV"
kubectl get pv "$PV" -o jsonpath='{.spec.nodeAffinity}'
kubectl describe pv "$PV"
kubectl -n labflow-data exec ghi-thu -- cat /data/ghi.txt
# dọn: xoá pod + PVC rồi xem PV
kubectl -n labflow-data delete pod ghi-thu
kubectl -n labflow-data delete pvc labflow-pg-data
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi pod Ready: PVC STATUS <code>Bound</code>; <code>get pvc,pv</code> in PVC trước, PV sau; PV có <em>tên động</em> dạng <code>pvc-&lt;uid&gt;</code> (uid của PVC, không phải tên bạn đặt) với cột CLAIM là <code>labflow-data/labflow-pg-data</code>; <code>echo "$PV"</code> in đúng tên đó. Lệnh <code>jsonpath</code> in phần <code>nodeAffinity</code> mà provisioner gắn vào PV theo node scheduler đã chọn (với local-path hoặc driver ràng buộc zone/node: một <code>required.nodeSelectorTerms</code> khớp nhãn <code>kubernetes.io/hostname</code> hoặc zone của node chạy pod) — đây là bằng chứng PV <em>bị buộc vào node</em>; <code>describe pv</code> hiện cùng thông tin dưới "Node Affinity". Nếu driver không ràng buộc node, trường này có thể rỗng: bình thường với NFS/Ceph. PV cũng có RECLAIM POLICY <code>Retain</code>, STORAGECLASS <code>lab-wffc</code>; <code>exec … cat</code> in dòng <code>labflow-xin-chao</code>. Sau khi xoá pod và PVC, PV <em>vẫn còn</em> với STATUS <code>Released</code> (vì Retain) — chứ không biến mất như khi Delete. <strong>Đạt khi</strong> bạn thấy PV còn lại ở trạng thái Released. Dọn bằng <code>kubectl delete pv &lt;tên-pv&gt;</code> và <code>kubectl delete sc lab-wffc</code>. Với provisioner kiểu local-path, thư mục dữ liệu trên node có thể còn lại: đó là hệ quả của Retain.</p></div>
<p><strong>Trên 3 máy ảo kubeadm (chương 2):</strong> chạy Bước 1. Bạn sẽ thấy cụm <em>không có</em> class nào (trừ khi đã tự cài). Tạo một PVC không ghi class + một pod dùng nó rồi quan sát <code>describe pvc</code>: nó Pending và <em>không có provisioner nào nhận việc</em>. Đó chính là bẫy ở mục 5; cài provisioner (ví dụ local-path-provisioner của Rancher — đọc README của nó để lấy bản hiện hành) là việc tuỳ chọn để làm tiếp.</p>
<h3>10. Với cuongthai.com thì việc này đang làm thế nào — và khi nào mới đáng dùng StorageClass</h3>
<p>cuongthai.com chạy PostgreSQL trong Docker Compose trên <em>một</em> VPS: dữ liệu nằm trên đĩa của chính VPS đó. Nói theo ngôn ngữ của bài này, đó là "ổ đĩa tạo tay, gắn cứng vào một máy" — giống PV tĩnh/local (bài 9.2). Không có dev nào "xin" ổ đĩa, không có zone, không có hai máy tranh nhau một ổ, nên <strong>không cần StorageClass, không cần CSI, không cần WaitForFirstConsumer</strong>. Một volume của Compose + đĩa VPS là đủ và đơn giản hơn nhiều (xem lại <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume</a>).</p>
<table><thead><tr><th>Dấu hiệu</th><th>Một VPS + Compose còn đủ?</th><th>Bắt đầu cần StorageClass khi…</th></tr></thead><tbody>
<tr><td>Số máy</td><td>một máy, dữ liệu cạnh ứng dụng</td><td>pod có thể bị dời sang node khác và dữ liệu phải đi theo</td></tr>
<tr><td>Ai xin ổ đĩa</td><td>một người (bạn)</td><td>nhiều đội tự phục vụ, không muốn ai cũng phải vào máy chủ</td></tr>
<tr><td>Loại đĩa</td><td>một loại</td><td>cần "nhanh/rẻ/giữ lại" phân hạng và hạn mức theo hạng</td></tr>
<tr><td>Mở rộng, chụp ảnh</td><td>tự làm bằng tay trên máy</td><td>muốn làm bằng một dòng khai báo (bài 9.3)</td></tr>
</tbody></table>
<p>Nói thẳng: nếu công ty bạn chỉ có một VPS, đừng dựng cụm chỉ để có StorageClass. Bài này đáng học vì ở dự án khách hàng (FPT Software làm cho khách tự host Kubernetes, hoặc dùng EKS/GKE/AKS) <em>luôn</em> có sẵn một bộ class và bạn phải đọc, sửa, gỡ lỗi chúng.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Bộ class là một phần của "bộ khởi tạo cụm"</strong>, nằm trong Git cùng cấu hình kubeadm và Helm/Kustomize của driver — không ai gõ <code>kubectl apply</code> StorageClass từ máy cá nhân.</li>
<li><strong>Phân hạng rõ ràng:</strong> thường một class mặc định rẻ, dùng <code>WaitForFirstConsumer</code>; một class "giữ lại" (<code>Retain</code>) cho cơ sở dữ liệu thật; có ghi chú ai được dùng class nào, và quota theo class cho từng namespace (mục 7).</li>
<li><strong>Driver CSI là phần mềm cần nâng cấp</strong> như mọi add-on: khi nâng cụm (chương 3) kiểm tra phiên bản driver tương thích, vì driver chạy pod trong cụm và nâng cụm hỏng driver là PVC mới không tạo được.</li>
<li><strong>Sao lưu dữ liệu ứng dụng khác sao lưu etcd:</strong> etcd (bài 4.2) lưu <em>mô tả</em> PV/PVC, không lưu nội dung đĩa. Nội dung đĩa cần snapshot volume + sao lưu mức ứng dụng (bài 9.3).</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> control plane do nhà cung cấp lo, nhưng driver lưu trữ, danh sách class, quota và việc chọn Retain vẫn là việc của đội bạn. Tuỳ dịch vụ, driver có thể là add-on do đội tự bật — kiểm tài liệu của dịch vụ cụ thể.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường được giao <em>đọc</em>, chưa được giao <em>xoá</em>: <code>kubectl get sc,pvc,pv</code>, đọc <code>describe pvc</code> của một PVC Pending, hỏi mentor trước khi xoá bất kỳ PVC/namespace nào trên môi trường thật.</li>
</ul>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "PV, PVC và StorageClass khác nhau thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> PV là ổ đĩa thật trong cụm; PVC là yêu cầu xin ổ của một namespace; StorageClass mô tả <em>loại</em> ổ và provisioner nào tạo nó — nhờ đó PVC được đáp ứng tự động (cấp phát động).</li>
<li><em>Đào sâu:</em> PVC không ghi <code>storageClassName</code> thì sao? — nhận class mặc định; không có class mặc định thì Pending.</li>
<li><em>Lỗi hay gặp:</em> nói PVC "chứa dữ liệu".</li>
</ul>
<p><strong>Cấp fresher — "PVC của em Pending. Em kiểm tra gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>describe pvc</code> đọc Events; hỏi "có pod dùng nó chưa" nếu class là WaitForFirstConsumer; kiểm class có tồn tại và có provisioner chạy không (<code>get sc</code>, pod của driver).</li>
<li><em>Đào sâu:</em> vì sao Pending lúc chưa có pod lại không phải lỗi? — chế độ chờ consumer để scheduler chọn node trước.</li>
<li><em>Lỗi hay gặp:</em> sửa StorageClass hay xoá-tạo lại PVC ngay.</li>
</ul>
<p><strong>Cấp 1–2 năm — "Khi nào dùng WaitForFirstConsumer? Nếu bỏ nó thì chuyện gì có thể sai?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> với ổ đĩa ràng buộc zone/node (đĩa đám mây, đĩa cục bộ). Immediate có thể tạo ổ ở zone A trong khi pod chỉ xếp được ở zone B ⇒ pod Pending với "volume node affinity conflict".</li>
<li><em>Đào sâu:</em> ghi <code>nodeName</code> vào pod có PVC loại này thì sao? — scheduler bị bỏ qua, PVC Pending mãi.</li>
<li><em>Lỗi hay gặp:</em> cho rằng Immediate "nhanh hơn nên tốt hơn" cho mọi loại lưu trữ.</li>
</ul>
<p><strong>Cấp 3+ năm — "Thiết kế bộ StorageClass cho cụm 10 đội dùng cả cơ sở dữ liệu lẫn cache."</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> một class mặc định rẻ + WaitForFirstConsumer + Delete cho dữ liệu dựng lại được; một class cho cơ sở dữ liệu với Retain, cho phép mở rộng, mã hoá; quota theo class cho từng namespace; bộ class nằm trong Git; sao lưu snapshot + mức ứng dụng; cảnh báo PVC đầy; kiểm tra tương thích driver mỗi lần nâng cụm.</li>
<li><em>Đào sâu:</em> ai được xoá PVC/namespace prod, và nếu nhầm thì khôi phục từ đâu?</li>
<li><em>Lỗi hay gặp:</em> chỉ nói về kỹ thuật, bỏ qua chi phí, quyền xoá và sao lưu.</li>
</ul>

<h3>13. Tác vụ kiểu đề thi CKA (bài luyện tự soạn, không phải đề thi thật)</h3>
<div class="callout warn"><p><strong>Đề (gợi ý 8 phút):</strong> cụm chỉ có StorageClass <code>standard</code> (mặc định, provisioner <code>rancher.io/local-path</code>, WaitForFirstConsumer, Delete). (1) Tạo StorageClass <code>fast-wffc</code> cùng provisioner, <code>WaitForFirstConsumer</code>, <code>reclaimPolicy: Retain</code>. (2) Đặt <code>fast-wffc</code> làm class mặc định <em>duy nhất</em>. (3) Tạo PVC <code>data</code> 1Gi ReadWriteOnce ở namespace <code>default</code>, <em>không</em> ghi class. (4) Tạo Pod <code>app</code> (busybox:1.36) mount PVC đó ở <code>/data</code>. (5) Chứng minh PVC nhận <code>fast-wffc</code> và chỉ Bound sau khi có Pod. (6) Sau khi PV đã được tạo, đổi <code>reclaimPolicy</code> của <em>chính PV đó</em> sang <code>Delete</code> bằng <code>kubectl patch pv</code>.</p></div>
<p>Lời giải chia <strong>hai bước</strong> để chứng minh được yêu cầu (5): tệp <code>de-luyen-loi-giai.yaml</code> (class + PVC, <em>chưa</em> có Pod) và tệp <code>de-luyen-pod.yaml</code> (Pod, apply sau) — cùng lệnh bỏ nhãn mặc định của class cũ:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast-wffc
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: default
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-yaml"># Bước 2 của lời giải: chỉ apply SAU KHI đã thấy PVC Pending
apiVersion: v1
kind: Pod
metadata:
  name: app
  namespace: default
spec:
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "date &gt;&gt; /data/gio.txt; sleep 3600"]
      volumeMounts:
        - name: du-lieu
          mountPath: /data
  volumes:
    - name: du-lieu
      persistentVolumeClaim:
        claimName: data</code></pre>
<p><strong>Bước A — class + PVC, chưa Pod:</strong></p>
<pre><code class="language-bash">kubectl patch storageclass standard -p '{"metadata": {"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl apply -f de-luyen-loi-giai.yaml
kubectl get pvc data                       # đợi vài giây: vẫn Pending
kubectl get pvc data -o jsonpath='{.spec.storageClassName}'
kubectl describe pvc data | grep -A3 Events</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pvc data</code>: STATUS <code>Pending</code> <em>dù đã chờ vài giây</em> (vì chưa có Pod); <code>jsonpath</code> in <code>fast-wffc</code> (class mặc định đã được điền vào PVC); <code>describe</code> có event lý do <code>WaitForFirstConsumer</code> ("waiting for first consumer to be created before binding"). Đây là bằng chứng PVC <em>chưa</em> Bound khi chưa có Pod.</p></div>
<p><strong>Bước B — apply Pod rồi xem Bound:</strong></p>
<pre><code class="language-bash">kubectl apply -f de-luyen-pod.yaml
kubectl wait --for=condition=Ready pod/app --timeout=90s
kubectl get pvc data                       # Bound
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi Pod Ready: STATUS <code>Bound</code>, và <code>get pv</code> có một PV tên dạng <code>pvc-&lt;uid&gt;</code> với CLAIM <code>default/data</code>, RECLAIM POLICY <code>Retain</code>. <strong>Đạt khi</strong> Bước A thấy Pending và Bước B thấy Bound (đúng thứ tự đó) và <code>kubectl get sc</code> chỉ có <code>fast-wffc</code> mang <code>(default)</code>.</p></div>
<p><strong>Yêu cầu (6) — đổi reclaimPolicy của PV đã tạo:</strong> class bất biến và PV không đổi theo class (mục 2), nên phải vá thẳng PV. Tên PV là động, lấy từ PVC:</p>
<pre><code class="language-bash">PV=$(kubectl get pvc data -o jsonpath='{.spec.volumeName}')
kubectl patch pv "$PV" -p '{"spec":{"persistentVolumeReclaimPolicy":"Delete"}}'
kubectl get pv "$PV" -o jsonpath='{.spec.persistentVolumeReclaimPolicy}'; echo</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>patch</code> in <code>persistentvolume/pvc-… patched</code>; lệnh <code>jsonpath</code> in <code>Delete</code>, trong khi <code>kubectl get sc fast-wffc -o jsonpath='{.reclaimPolicy}'</code> vẫn in <code>Retain</code> — class không đổi, chỉ PV này đổi. <strong>Đạt khi</strong> hai giá trị đó khác nhau. Dùng chiều ngược lại (Delete → Retain) là cách cứu dữ liệu một PV sắp bị xoá theo PVC.</p></div>
<p>Bộ chấm viết cho bài (không phải Kubernetes thật) đọc lời giải bằng js-yaml và kiểm từng yêu cầu, kể cả thứ tự Pending → Bound — chạy lần một với lời giải đúng, lần hai với lời giải <em>quên</em> lệnh patch:</p>
<pre><code class="language-bash">node chay/cka-9-1-storageclass-csi/06-de-luyen.mjs</code></pre>
<div class="out">
=== Lời giải ĐÚNG (có lệnh kubectl patch bỏ nhãn mặc định của standard) ===
ĐẠT   có StorageClass fast-wffc
ĐẠT   provisioner rancher.io/local-path
ĐẠT   volumeBindingMode WaitForFirstConsumer
ĐẠT   reclaimPolicy Retain
ĐẠT   fast-wffc là class mặc định DUY NHẤT (đang có: fast-wffc)
ĐẠT   PVC data 1Gi KHÔNG ghi storageClassName
ĐẠT   Pod app mount đúng PVC data
ĐẠT   bước 1 (chưa có Pod): PVC ở trạng thái Pending (event WaitForFirstConsumer)
ĐẠT   bước 2 (apply Pod): PVC chuyển Bound chỉ SAU khi Pod tồn tại
      → PVC nhận class: fast-wffc

=== Lời giải SAI (quên patch standard) ===
ĐẠT   có StorageClass fast-wffc
ĐẠT   provisioner rancher.io/local-path
ĐẠT   volumeBindingMode WaitForFirstConsumer
ĐẠT   reclaimPolicy Retain
TRƯỢT  fast-wffc là class mặc định DUY NHẤT (đang có: standard, fast-wffc)
ĐẠT   PVC data 1Gi KHÔNG ghi storageClassName
ĐẠT   Pod app mount đúng PVC data
TRƯỢT  bước 1 (chưa có Pod): PVC ở trạng thái không xác định (không có đúng một class mặc định)
TRƯỢT  bước 2 (apply Pod): PVC chuyển Bound chỉ SAU khi Pod tồn tại
      → PVC nhận class: (có nhiều class mặc định — tài liệu: dùng class được tạo SAU CÙNG; vẫn nên chỉ để MỘT)</div>
<div class="note-ct"><p><strong>🛠 Mốc dự án 9 (phần 1/2):</strong> trong cụm LabFlow, đặt namespace <code>labflow-data</code> với một class mặc định <code>WaitForFirstConsumer</code> và một class <code>Retain</code> cho PostgreSQL của LabFlow, kèm ResourceQuota theo class (mục 7). Phần PVC động hoàn chỉnh sẽ nộp ở lab chương 9.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Trên cụm kind: chạy <code>kubectl get storageclass</code> và ghi ra giấy tên class mặc định, provisioner, reclaim policy, binding mode (mục 9, Bước 1).</li>
<li>Làm Bước 2–4 của mục 9: tạo <code>lab-wffc</code>, PVC Pending, pod, rồi xoá và quan sát PV ở trạng thái Released.</li>
<li>Chạy lại <code>node chay/cka-9-1-storageclass-csi/03-immediate-vs-wffc.mjs</code>, đổi CPU trống của w1 trong <code>nodes.yaml</code> lên 2000 rồi chạy tiếp: chế độ Immediate còn kẹt không? Giải thích bằng một câu.</li>
<li>Làm tác vụ ở mục 13 mà không nhìn lời giải, rồi so với bộ chấm.</li>
</ol><p><strong>Đạt khi:</strong> bạn chỉ ra được class mặc định của cụm, thấy PV ở trạng thái <code>Released</code> sau khi xoá PVC, và sau bước 3 bạn nói được vì sao Immediate hết kẹt (chỗ trống ở zone-a đủ cho pod nên ổ và CPU cùng một zone).</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">StorageClass (loại lưu trữ)</span><span class="v">đối tượng cấp cụm mô tả một loại ổ đĩa và ai tạo nó</span></div>
  <div class="kv"><span class="k">provisioner (bên cấp phát)</span><span class="v">plugin/driver thực sự tạo ổ đĩa khi có PVC</span></div>
  <div class="kv"><span class="k">CSI (giao diện lưu trữ container)</span><span class="v">đặc tả chung để mọi hãng lưu trữ cắm vào Kubernetes bằng một driver</span></div>
  <div class="kv"><span class="k">CSIDriver</span><span class="v">đối tượng API khai báo tính năng của driver (attachRequired, volumeLifecycleModes…)</span></div>
  <div class="kv"><span class="k">sidecar (container phụ)</span><span class="v">container phụ do dự án Kubernetes cung cấp đi cùng driver, vd external-provisioner</span></div>
  <div class="kv"><span class="k">volumeBindingMode (chế độ gắn)</span><span class="v">Immediate (gắn ngay) hoặc WaitForFirstConsumer (đợi pod đầu tiên)</span></div>
  <div class="kv"><span class="k">reclaimPolicy (chính sách thu hồi)</span><span class="v">Delete hoặc Retain — việc làm với PV khi PVC bị xoá</span></div>
  <div class="kv"><span class="k">class mặc định (default class)</span><span class="v">class mang annotation is-default-class: "true", dùng cho PVC không ghi class</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Dev chỉ viết PVC; StorageClass quyết định ổ đĩa là gì, ai tạo, và giữ hay xoá khi trả — đó là phần của quản trị viên.</li>
<li><code>provisioner</code> là tên driver (CSI hiện đại); <code>parameters</code> do driver diễn giải và không được apiserver kiểm tra.</li>
<li>Driver CSI gồm nửa controller (tạo/xoá/gắn ổ) và nửa node (mount); PVC Pending thì xem nửa controller, pod kẹt ContainerCreating thì xem nửa node.</li>
<li>PVC không ghi class nhận class mặc định; <code>""</code> nghĩa là tắt cấp phát động; cụm kubeadm trần không có class nào; chỉ để đúng một class mặc định.</li>
<li><code>WaitForFirstConsumer</code> đợi scheduler chọn node rồi mới tạo ổ, tránh "volume node affinity conflict"; PVC Pending lúc chưa có pod là đúng.</li>
<li>Retain giữ dữ liệu sau khi xoá PVC, Delete xoá ổ thật; quota theo class chặn việc xin quá tay nhưng không đo ổ đĩa đầy.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Storage Classes — kubernetes.io</span><span class="lc-sub">Trang chính thức: mọi trường của StorageClass, volumeBindingMode và ví dụ provisioner. Đọc kèm mục 2–6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-default-storage-class/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Đổi StorageClass mặc định</span><span class="lc-sub">Hướng dẫn chính thức với hai lệnh patch ở mục 5.</span></span>
</a>
<a class="link-card" href="https://kubernetes-csi.github.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu CSI của Kubernetes</span><span class="lc-sub">Kiến trúc driver, các sidecar và danh sách RPC của đặc tả — nền của mục 4.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — kubernetes.io</span><span class="lc-sub">Vòng đời PV/PVC, reclaim policy, finalizer bảo vệ; dẫn sang bài 9.2.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài tiếp: 9.2 — PV tạo tay</span><span class="lc-sub">Retain vs Delete đi sâu, access mode, volume cục bộ và PVC kẹt Pending.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Đã học: 8.1 — ResourceQuota</span><span class="lc-sub">Khoá quota theo StorageClass và vì sao quota đếm chỗ xin, không đếm chỗ dùng.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "9.2 — Static PVs, access modes, reclaim policies and local volumes|||9.2 — PV tạo tay, chế độ truy cập, chính sách thu hồi và volume cục bộ",
      slug: "cka-9-2-pv-thu-cong",
      type: "LESSON",
      isFreePreview: true,
      description: "Quản trị viên viết PV tay, hiểu PVC ghép PV ra sao và vì sao kẹt Pending, chọn Retain hay Delete để không mất dữ liệu, phân biệt RWO/RWX/RWOP và dùng local PV thay vì hostPath.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.2 · Hand-made PVs</span>
<h2>When no storekeeper hands out disks automatically, the administrator places each cabinet by hand — and must choose the right reclaim policy, access mode and location</h2>
<p class="lead">Lesson 9.1 taught how disks appear on their own through a StorageClass. This lesson teaches the remaining part, the one that loses data most often: PersistentVolumes (PVs) that you write by hand — how a PVC finds a PV, why a PVC sticks in Pending, how Retain differs from Delete when a PVC is deleted, the three access modes people misread, and why hostPath is dangerous while a local PV needs nodeAffinity. After it you can write a correct PV, predict whether a PVC will Bind, and rescue data after a mistaken delete.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-9-2-pv-thu-cong/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-9-2-pv-thu-cong/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap, and why hand-written PVs still exist</h3>
<div class="callout ok"><p>↪ Already learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1 — StorageClasses, CSI drivers and dynamic provisioning</a>: a PVC is the request slip, a StorageClass is the price list plus the name of the provider, and the provisioner creates a PV when a PVC appears (<em>dynamic</em> provisioning). A bare kubeadm cluster has no class, so a PVC naming none stays Pending. The developer side (writing a PVC, mounting it in a pod) will be taught in the <a href="/courses/kubernetes">kubernetes</a> course (lesson 5.1, still being written); the base idea "data lives outside the container" is in <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume, in depth</a>.</p></div>
<p>Everyday picture: in 9.1 the storekeeper builds a cabinet for each slip. In this lesson <strong>there is no storekeeper</strong>: you walk into the warehouse, measure, place each cabinet and label which cabinet belongs to which room. That is still needed in four situations:</p>
<ul>
<li><strong>A disk that already exists</strong>: an NFS server (a file store over the network) owned by the infrastructure team or the customer. There is no provisioner for it — you just point a PV at it.</li>
<li><strong>A disk inside a node</strong> (local): an NVMe drive for a database that needs speed.</li>
<li><strong>Your kubeadm cluster from chapter 2</strong>, with no driver installed yet: hand-made PVs are the only way to get a PVC Bound.</li>
<li><strong>Tight control</strong>: you want each PV reserved for exactly one PVC (through <code>claimRef</code>) so nobody else can claim it.</li>
</ul>
<p>A PV moves through four phases — names as in the <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">Persistent Volumes</a> page:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Available</span><span class="lz-t">Free</span><span class="lz-d">not yet bound to any claim — waiting for a slip</span></div>
  <div class="lz-step"><span class="lz-k">Bound</span><span class="lz-t">Bound</span><span class="lz-d">bound one-to-one to exactly one PVC</span></div>
  <div class="lz-step"><span class="lz-k">Released</span><span class="lz-t">Released</span><span class="lz-d">the PVC was deleted but the PV is not yet reclaimed by the cluster (policy Retain stops here)</span></div>
  <div class="lz-step"><span class="lz-k">Failed</span><span class="lz-t">Reclaim failed</span><span class="lz-d">automatic reclamation failed — a human must step in</span></div>
</div>
<p>Two things to remember right away: a PV is a <strong>cluster-scoped</strong> object (in no namespace) while a PVC belongs to a namespace; and the PV–PVC relation is <strong>one-to-one</strong> — once a PV is Bound nobody else can use it.</p>
<h3>2. Anatomy of a hand-written PV</h3>
<p>Here is the PV for LabFlow's PostgreSQL database: a directory on the disk of node <code>w1</code> (the node name follows the three-VM cluster from lesson 0.1 — on kind use your own node name), file <code>pv-db-w1.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-db-w1
  labels:
    labflow/tier: db
spec:
  capacity:
    storage: 20Gi
  volumeMode: Filesystem
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: lab-local
  local:
    path: /mnt/disks/labflow-db
  nodeAffinity:
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: kubernetes.io/hostname
              operator: In
              values:
                - w1</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th><th>Note</th></tr></thead><tbody>
<tr><td><code>capacity.storage</code></td><td>the "size" the PV declares — used to match PVCs</td><td>a PVC gets at least what it asked for, possibly more (section 3)</td></tr>
<tr><td><code>volumeMode</code></td><td><code>Filesystem</code> (default, has a file system) or <code>Block</code> (raw device)</td><td>PV and PVC must have the same mode</td></tr>
<tr><td><code>accessModes</code></td><td>how the PV <em>can</em> be mounted (section 6)</td><td>a list of capabilities, not a prohibition</td></tr>
<tr><td><code>persistentVolumeReclaimPolicy</code></td><td>what to do when the PVC is deleted: <code>Retain</code> or <code>Delete</code> (section 5)</td><td>a hand-written PV that omits it defaults to <code>Retain</code></td></tr>
<tr><td><code>storageClassName</code></td><td>a "kind" label for matching; unset ⇒ belongs to no class</td><td>no StorageClass object of that name is needed (section 3)</td></tr>
<tr><td><code>mountOptions</code></td><td>mount options, e.g. <code>nfsvers=4.1</code> on the NFS PV</td><td>a wrong option ⇒ the mount fails; nothing checks it beforehand</td></tr>
<tr><td><code>nodeAffinity</code></td><td>which nodes can use this PV</td><td><strong>required</strong> for <code>local</code> (section 7)</td></tr>
<tr><td>source: <code>local</code> / <code>hostPath</code> / <code>nfs</code> / <code>csi</code></td><td>where the real disk is</td><td>exactly one source per PV</td></tr>
<tr><td><code>claimRef</code></td><td>reserve the PV for one specific PVC (name + namespace)</td><td>the cluster fills it on Bound; you can fill it beforehand</td></tr>
</tbody></table>
<p>I re-read the lesson's <em>own</em> YAML files with js-yaml (authoring machine macOS arm64, Node 26.8.1). It is only a syntax read, not an apiserver — it proves the files have no indentation errors and every local PV in the lesson has <code>nodeAffinity</code> — including <code>pv-released.yaml</code>, a snapshot of <code>pv-db-w1</code> in the <code>Released</code> state (with <code>claimRef</code> + <code>status</code>) used for <code>patch --local</code> in section 5, so it keeps the full <code>nodeAffinity</code> of the original PV:</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/01-doc-yaml.mjs</code></pre>
<div class="out">de-luyen-loi-giai.yaml     v1                 PersistentVolumeClaim/report-data (ns labflow-data) — xin 15Gi, ReadWriteOnce, class "slow"
de-luyen-truoc.yaml        storage.k8s.io/v1  StorageClass/slow
de-luyen-truoc.yaml        v1                 PersistentVolume/pv-report — 20Gi, ReadWriteOnce, Delete, nguồn hostPath
de-luyen-truoc.yaml        v1                 PersistentVolumeClaim/report-data (ns labflow-data) — xin 15Gi, ReadWriteMany, class "slwo"
pod-postgres.yaml          v1                 Pod/postgres-0 (ns labflow-data)
pod-scratch.yaml           v1                 Pod/scratch-writer (ns labflow)
pods-access.yaml           v1                 PersistentVolume/pv-block-1 — 10Gi, ReadWriteOnce+ReadWriteOncePod, Retain, nguồn csi
pods-access.yaml           v1                 PersistentVolume/pv-block-2 — 10Gi, ReadWriteOnce+ReadWriteOncePod, Retain, nguồn csi
pods-access.yaml           v1                 PersistentVolumeClaim/data-rwo (ns labflow) — xin 5Gi, ReadWriteOnce, class "lab-block"
pods-access.yaml           v1                 PersistentVolumeClaim/data-rwop (ns labflow) — xin 5Gi, ReadWriteOncePod, class "lab-block"
pods-access.yaml           v1                 Pod/app-1 (ns labflow)
pods-access.yaml           v1                 Pod/app-2 (ns labflow)
pods-access.yaml           v1                 Pod/solo-1 (ns labflow)
pods-access.yaml           v1                 Pod/solo-2 (ns labflow)
pv-db-w1.yaml              v1                 PersistentVolume/pv-db-w1 — 20Gi, ReadWriteOnce, Retain, nguồn local
pv-db-w2.yaml              v1                 PersistentVolume/pv-db-w2 — 10Gi, ReadWriteOnce, Retain, nguồn local
pv-released.yaml           v1                 PersistentVolume/pv-db-w1 — 20Gi, ReadWriteOnce, Retain, nguồn local
pv-scratch-hostpath.yaml   v1                 PersistentVolume/pv-scratch-hostpath — 5Gi, ReadWriteOnce, Retain, nguồn hostPath
pv-uploads-nfs.yaml        v1                 PersistentVolume/pv-uploads-nfs — 50Gi, ReadWriteMany, Retain, nguồn nfs
pvc-pgdata.yaml            v1                 PersistentVolumeClaim/pgdata (ns labflow-data) — xin 15Gi, ReadWriteOnce, class "lab-local"
pvc-scratch.yaml           v1                 PersistentVolumeClaim/scratch (ns labflow) — xin 5Gi, ReadWriteOnce, class "manual"
pvc-uploads.yaml           v1                 PersistentVolumeClaim/uploads (ns labflow) — xin 30Gi, ReadWriteMany, class ""
storageclass-local.yaml    storage.k8s.io/v1  StorageClass/lab-local
✓ mọi tài liệu đọc được; mọi local PV có nodeAffinity</div>
<div class="callout warn"><p><strong>The NFS PV (<code>pv-uploads-nfs</code>) has two conditions that live <em>outside</em> Kubernetes, which the YAML cannot check.</strong> (1) <em>Every node</em> that may run a pod using it must have the NFS client package installed (<code>nfs-common</code> on Debian/Ubuntu, <code>nfs-utils</code> on RHEL/Rocky) — without it the kubelet cannot mount. (2) The NFS server must <em>allow the export</em> to the nodes' IPs (the <code>/etc/exports</code> file on the server). If either is missing the PVC is still <code>Bound</code> (Kubernetes only matches slips, it never tries a mount), yet the pod sits in <code>ContainerCreating</code> forever with a mount-error event — how to diagnose it is in section 4. This lesson does not touch a real NFS server (the authoring machine has none; <code>192.0.2.10</code> is an example address), so the NFS part is only YAML reading and <code>patch --local</code>.</p></div>
<h3>3. How a PVC finds a PV: six gates</h3>
<p>When a new PVC appears, the "PV controller" (a loop inside the controller-manager, lesson 1.4) walks the <em>free</em> PVs and keeps those that pass every gate below; if several candidates remain, it picks the smallest one that is enough.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Gate 1 — storageClassName</div><div class="lz-nsub">PV and PVC must have the same class. <code>""</code> (empty string) on a PVC means "no class" — it binds only PVs with no class</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Gate 2 — volumeMode</div><div class="lz-nsub">Filesystem with Filesystem, Block with Block</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Gate 3 — accessModes</div><div class="lz-nsub">the PV must have <em>all</em> the modes the PVC asks for</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Gate 4 — capacity</div><div class="lz-nsub">the PV is not smaller than the request; a PVC may receive a bigger disk than it asked for</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Gate 5 — selector and claimRef</div><div class="lz-nsub">if the PVC has a <code>selector</code> every PV label must match; a PV with <code>claimRef</code> accepts only the PVC named there; a PVC with <code>volumeName</code> accepts only that PV</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Gate 6 — location (scheduler checks the PV's <code>nodeAffinity</code>)</div><div class="lz-nsub">the PV must be placeable on the node the scheduler picks for the pod. This check applies under <em>every</em> <code>volumeBindingMode</code>; what differs is <em>when binding happens</em>: with <code>WaitForFirstConsumer</code> binding waits until the pod is scheduled and then picks a PV that fits that node; with <code>Immediate</code> the PVC binds at once, possibly to a PV on the wrong node, and the pod then sticks in <code>Pending</code> with an error roughly "volume node affinity conflict"</div></div></div>
</div>
<p>The documentation spells out these rules in the <em>Binding</em>, <em>Claims As Volumes</em> and <em>Reserving a PersistentVolume</em> parts of the Persistent Volumes page. Two details cause confusion:</p>
<ul>
<li><strong>Omitting <code>storageClassName</code> is not the same as writing <code>""</code>.</strong> Omitted: if the cluster has the <code>DefaultStorageClass</code> admission plugin and a default class, the PVC gets the default class (9.1); a cluster with no default class treats it like <code>""</code>. Writing <code>""</code>: switches dynamic provisioning off for that PVC, binding only class-less hand-made PVs. The lesson's <code>pvc-uploads.yaml</code> uses <code>""</code> on purpose to attach to the NFS PV.</li>
<li><strong>A class name is just a matching label.</strong> A PV with <code>storageClassName: manual</code> and a PVC with <code>manual</code> bind even if no StorageClass object of that name exists — as in the docs example "Configure a Pod to Use a PersistentVolume". The price: one mistyped letter becomes "a class that does not exist" (section 4).</li>
</ul>
<p>I wrote a <strong>Node simulation</strong> that keeps the six gates above and reads the real <code>pv-*.yaml</code>, <code>pvc-*.yaml</code> and <code>pod-postgres.yaml</code> files. It <em>skips</em> dynamic provisioning, real attach/detach, the kubelet and real capacity; the scheduler in the simulation just picks the first valid node (the real one scores, lesson 7.1). What to notice: the PVC <code>pgdata</code> with class <code>lab-local</code> (WaitForFirstConsumer) sits Pending <em>until a pod exists</em> — that is correct — then Binds to the 20Gi PV, not the 10Gi one, because 10Gi is smaller than the 15Gi requested.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/02-gan-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
BỎ QUA: provisioner động, attach/detach thật, kubelet, dung lượng thật.

— Vòng 1: vừa apply xong, chưa có pod —
PVC labflow-data/pgdata: Pending
    vì: chờ pod đầu tiên dùng PVC (WaitForFirstConsumer) — bình thường, không phải lỗi
PVC labflow/uploads: Bound → pv-uploads-nfs
PV  pv-db-w1: Available
PV  pv-db-w2: Available
PV  pv-uploads-nfs: Bound (claim labflow/uploads)
PV  pv-scratch-hostpath: Available

— Vòng 2: scheduler xếp pod postgres-0 (PVC pgdata chờ consumer) —
pod labflow-data/postgres-0 → w1
PVC labflow-data/pgdata: Bound → pv-db-w1
PVC labflow/uploads: Bound → pv-uploads-nfs
PV  pv-db-w1: Bound (claim labflow-data/pgdata)
PV  pv-db-w2: Available
PV  pv-uploads-nfs: Bound (claim labflow/uploads)
PV  pv-scratch-hostpath: Available</div>
<h3>4. A PVC stuck in Pending: four reasons, one diagnosis tree</h3>
<p>Pending is not an error but a <em>waiting state</em>; your job is to know what it is waiting for. The tree below walks from the slip to the PV:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Does the class exist?</div><div class="lz-nsub"><code>kubectl get pvc X -o jsonpath='{.spec.storageClassName}'</code> then <code>kubectl get sc</code>. A typo (<code>lab-locla</code>) ⇒ no PV carries that class and there is no StorageClass object either</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Is the class WaitForFirstConsumer with no pod yet?</div><div class="lz-nsub">Then Pending is <strong>normal</strong> — the event says roughly "waiting for the first consumer" (9.1 section 6). Do not "fix" anything; create the pod</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Is there a free PV of the same class?</div><div class="lz-nsub"><code>kubectl get pv</code>: a PV that is <code>Bound</code>, <code>Released</code> or <code>Failed</code> cannot match. A PV whose <code>claimRef</code> points at another PVC is out too</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Are access modes and size enough?</div><div class="lz-nsub">the PVC asks for RWX but the PV has only RWO; or asks 60Gi while the largest PV is 50Gi. Compare each PV with <code>kubectl describe pv</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Is the pod there and still Pending?</div><div class="lz-nsub">With a local PV: read <code>kubectl describe pod</code> — roughly "volume node affinity conflict" means the PV sits on a node the pod may not run on (nodeSelector, taint, node NotReady)</div></div></div>
</div>
<p>A real cluster does <em>not</em> list "which PV was rejected and why" like the simulation — it leaves only a generic event on the PVC (roughly: no matching PV / waiting for an administrator to create a PV / StorageClass not found). The wording changes between versions, so read <code>kubectl describe pvc</code> and compare each PV yourself, as the simulation below does. Four stuck PVCs, four reasons:</p>
<div class="out">— Bốn PVC kẹt Pending, bốn lý do khác nhau —
PVC labflow/kep-1-sai-ten-class: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "lab-locla" nào
      pv-db-w1: class 'lab-local' ≠ 'lab-locla'
      pv-db-w2: class 'lab-local' ≠ 'lab-locla'
      pv-uploads-nfs: class '' ≠ 'lab-locla'
      pv-scratch-hostpath: class 'manual' ≠ 'lab-locla'
PVC labflow/kep-2-xin-qua-to: Pending
    vì: chưa PV nào hợp
      pv-db-w1: class 'lab-local' ≠ ''
      pv-db-w2: class 'lab-local' ≠ ''
      pv-uploads-nfs: PV 50Gi &lt; xin 60Gi
      pv-scratch-hostpath: class 'manual' ≠ ''
PVC labflow/kep-3-doi-rwx-tren-pv-rwo: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "manual" nào
      pv-db-w1: class 'lab-local' ≠ 'manual'
      pv-db-w2: class 'lab-local' ≠ 'manual'
      pv-uploads-nfs: class '' ≠ 'manual'
      pv-scratch-hostpath: PV không có chế độ ReadWriteMany (PV có ReadWriteOnce)
PVC labflow/kep-4-quen-class: Pending
    vì: chưa PV nào hợp
      pv-db-w1: class 'lab-local' ≠ ''
      pv-db-w2: class 'lab-local' ≠ ''
      pv-uploads-nfs: PV không có chế độ ReadWriteOnce (PV có ReadWriteMany)
      pv-scratch-hostpath: class 'manual' ≠ ''</div>
<h4>The PVC is Bound but the pod sticks in ContainerCreating</h4>
<p>The tree above stops at a Pending PVC. There is another stall <em>after</em> the PVC is <code>Bound</code>: matching the slip does not mean the mount works. Symptom: <code>kubectl get pvc</code> says <code>Bound</code> but <code>kubectl get pod</code> shows <code>ContainerCreating</code> for a long time. Diagnosis: <code>kubectl describe pod &lt;name&gt;</code> and read the Events at the bottom — there will be a mount error line (roughly <em>MountVolume.SetUp failed</em>, with the message from <code>mount</code>). For an NFS PV the two most common culprits are: the node lacks the NFS client package (<code>nfs-common</code> / <code>nfs-utils</code>), or the NFS server has not exported the directory to that node's IP (run <code>showmount -e &lt;server&gt;</code> from the node; check <code>/etc/exports</code> on the server). For a local PV: the <code>local.path</code> directory does not exist on the node. In short, a Pending PVC asks "can it match yet?", a ContainerCreating pod asks "can it mount yet?" — two different questions, read in two different places (<code>describe pvc</code> vs <code>describe pod</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing a Pending PVC with kubectl edit.</strong> Most <code>spec</code> fields of a PVC (class, accessModes, selector) cannot be edited after creation — the apiserver refuses (the one field designed to change is <code>resources.requests</code>, for expansion, lesson 9.3). The fix: <code>kubectl delete pvc</code> and recreate it from a corrected file. Try it on your cluster to see the error text. On a PV it is the other way round: <code>persistentVolumeReclaimPolicy</code> can be changed with <code>patch</code> (section 5).</p></div>
<p>Commands for your cluster (they need a cluster, lesson 0.1):</p>
<pre><code class="language-bash">kubectl get pv                                   # PV nào Available / Bound / Released
kubectl get sc                                   # class nào có thật
kubectl -n labflow get pvc
kubectl -n labflow describe pvc kep-1-sai-ten-class   # đọc phần Events ở cuối
kubectl describe pv pv-db-w1                     # xem Status, Claim, Node Affinity, Events</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get pv</code> has the columns CAPACITY, ACCESS MODES, RECLAIM POLICY, STATUS, CLAIM and STORAGECLASS; a PV nobody has claimed shows STATUS <code>Available</code> and an empty CLAIM. <code>describe pvc</code> of a stuck PVC shows STATUS <code>Pending</code> and, under Events, a warning whose wording differs by reason (StorageClass not found, or waiting for a hand-made PV). <strong>Done when</strong> you can say, for each stuck PVC, which gate of section 3 it is stuck at.</p></div>
<h3>5. Retain and Delete: the wrong choice loses data</h3>
<p>When a PVC is deleted, the PV's <code>persistentVolumeReclaimPolicy</code> decides the disk's fate. Everyday picture: you hand back the slip for a storage cabinet. <strong>Delete</strong> = the warehouse worker empties the cabinet and takes the cabinet away. <strong>Retain</strong> = the cabinet is locked as it is, the goods still inside, waiting for the manager.</p>
<table><thead><tr><th>Policy</th><th>When the PVC is deleted</th><th>Use for</th></tr></thead><tbody>
<tr><td><code>Retain</code></td><td>the PV goes to <code>Released</code>, data intact, <strong>not yet</strong> reusable by another PVC; the admin handles it</td><td>databases, anything you cannot rebuild</td></tr>
<tr><td><code>Delete</code></td><td>for plugins that support it: removes both the PV object and the real disk outside</td><td>caches, rebuildable data</td></tr>
</tbody></table>
<div class="callout ok"><p>The old <code>Recycle</code> (wiping content with <code>rm -rf</code>) is deprecated; this lesson does not use it. A <em>dynamically</em> created PV inherits the StorageClass <code>reclaimPolicy</code> at provisioning time (9.1), while a hand-written PV carries its policy in its own file.</p></div>
<p>The simulation below builds a common "accident": running <code>kubectl delete namespace labflow-data</code>, which drags two PVCs along. One PV is <code>Retain</code> (the database), one is <code>Delete</code> (a cache). Then we recreate a PVC with the same name and see what happens. The simulation keeps: Retain ⇒ Released, claimRef stays, data stays; Delete ⇒ PV and disk gone. It <em>skips</em> real drivers and finalizers.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/03-thu-hoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: Retain → Released (claimRef còn đó, dữ liệu còn), Delete → PV + ổ biến mất. BỎ QUA: provisioner/driver thật, finalizer pv-protection.

Trước: hai PVC trong namespace labflow-data đang Bound
  PV pv-db    Bound     policy=Retain claim=labflow-data/pgdata dữ liệu trên ổ: CÒN
  PV pv-cache Bound     policy=Delete claim=labflow-data/cache dữ liệu trên ổ: CÒN

Sau khi xoá namespace labflow-data (hai PVC bị xoá theo)
  PV pv-db    Released  policy=Retain claim=labflow-data/pgdata dữ liệu trên ổ: CÒN
  pv-cache không còn trong danh sách: PV và ổ đĩa đều bị thu hồi (Delete)

— Dựng lại PVC mới trùng tên pgdata: có nhận lại pv-db không? —
PVC labflow-data/pgdata: Pending
    vì: chưa PV nào hợp
      pv-db: Released — claimRef vẫn trỏ PVC cũ (labflow-data/pgdata)

— Quản trị viên chủ động: (1) chép/kiểm dữ liệu, (2) bỏ claimRef, (3) PV về Available —
PVC labflow-data/pgdata: Bound → pv-db
dữ liệu cũ trên ổ pv-db: CÒN — PVC mới đọc được toàn bộ dữ liệu của chủ cũ (nhớ xoá sạch nếu PVC mới là của đội khác!)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Do not rush to recreate the PVC</span><span class="lz-d">a Released PV still carries the old PVC's claimRef — a new PVC with the same name stays Pending</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Keep a copy</span><span class="lz-d">copy/check the data on the disk before touching the PV</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Make the PV reusable</span><span class="lz-d">the docs' way: delete the PV and create a new one with the same storage definition; the common shortcut: clear <code>claimRef</code></span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Wipe if the owner changes</span><span class="lz-d">if the PV goes to another team, wipe the old data first, otherwise the new owner can read the old owner's data</span></div>
</div>
<p>The docs describe the official way for Retain: delete the PV, clean the data on the disk yourself, and to reuse the same disk <em>create a new PV</em> with the same source definition. "Clearing <code>claimRef</code>" is a common shortcut in practice; it is quick, but do not forget step 4. Below are the exact patches you would type, run with the <strong>real kubectl client v1.34.1</strong> using <code>--local</code> (patching a file, no cluster needed). Two examples: change one PV's policy, and clear the claimRef of a Released PV (file <code>pv-released.yaml</code>):</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/06-kubectl-local.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl patch --local -f chay/cka-9-2-pv-thu-cong/pv-uploads-nfs.yaml -p {"spec":{"persistentVolumeReclaimPolicy":"Delete"}} -o yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-uploads-nfs
spec:
  accessModes:
  - ReadWriteMany
  capacity:
    storage: 50Gi
  mountOptions:
  - nfsvers=4.1
  nfs:
    path: /exports/labflow-uploads
    server: 192.0.2.10
  persistentVolumeReclaimPolicy: Delete
  volumeMode: Filesystem

$ kubectl patch --local -f chay/cka-9-2-pv-thu-cong/pv-released.yaml -p {"spec":{"claimRef":null}} -o yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-db-w1
spec:
  accessModes:
  - ReadWriteOnce
  capacity:
    storage: 20Gi
  local:
    path: /mnt/disks/labflow-db
  nodeAffinity:
    required:
      nodeSelectorTerms:
      - matchExpressions:
        - key: kubernetes.io/hostname
          operator: In
          values:
          - w1
  persistentVolumeReclaimPolicy: Retain
  storageClassName: lab-local
status:
  phase: Released
</div>
<div class="callout ok"><p><strong>Why is the data still there after deleting a <code>Retain</code> PV?</strong> A PV is only a "slip" stored in etcd that points at a real disk; deleting the PV tears up the slip and does <em>not</em> touch the disk. With <code>Retain</code> and a hand-written PV (no provisioner to clean up), the directory <code>/mnt/disks/labflow-db</code> on node <code>w1</code> stays intact with every file inside. That is why "delete the PV and create a new one" is safe for the data — but the new PV must declare <strong>exactly the same <code>local.path</code> and exactly the same <code>nodeAffinity</code></strong> (here node <code>w1</code>). If you rewrite it without <code>nodeAffinity</code> the apiserver rejects a <code>local</code> PV; if you point it at another node by mistake, the PV is created but the pod runs there and sees an <em>empty</em> (or missing) directory — it looks like "data lost" while the data sits untouched on <code>w1</code>. The "clear <code>claimRef</code>" shortcut avoids this risk because nothing is rewritten.</p></div>
<p>On a real PV you drop <code>--local -f file</code> and give the PV name: <code>kubectl patch pv &lt;name&gt; -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'</code> (the exact command of the page <a href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">Change the Reclaim Policy of a PersistentVolume</a>). <strong>A lifesaving habit:</strong> every PV holding data you cannot rebuild must be <code>Retain</code> <em>before</em> its first day of use — switching <code>Delete</code> to <code>Retain</code> after the PVC is already deleted is too late.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — "it is Retain, so it is safe".</strong> Retain only keeps the disk <em>from being deleted by the cluster</em>. It is not a backup (a failed disk is lost), it does not stop someone from running <code>kubectl delete pv</code> and removing the directory by hand, and it tells nobody that a PV is sitting Released (alert on long-lived Released PVs, chapter 10). Also, a dynamically created PV from a class that omits <code>reclaimPolicy</code> defaults to <code>Delete</code> (9.1) — so "forgot it in the class" is the commonest way to lose data.</p></div>
<p><strong>What if a Delete PV sits on a plugin that cannot delete?</strong> The docs only say Delete applies to "plugins that support Delete", and the phase <code>Failed</code> means automatic reclamation failed. For a self-written <code>local</code> or <code>hostPath</code> PV I do <em>not</em> claim the outcome here (see "Chưa chắc" in the authoring notes): try it yourself in the Practice section, run <code>kubectl describe pv</code> and read the Events.</p>
<p>A small but important safety mechanism: a PVC in use by a pod carries the finalizer <code>kubernetes.io/pvc-protection</code>, a PV carries <code>kubernetes.io/pv-protection</code>. Deleting an in-use PVC leaves it <code>Terminating</code> until the pod is gone — you will see this in section 9.</p>
<h3>6. Access modes: ReadWriteOnce, ReadWriteMany, ReadWriteOncePod</h3>
<p><code>accessModes</code> answers: <em>who may mount this disk at the same time, and for what</em>. Everyday picture: the key to a meeting room — "one person holds it", "everyone in one building", or "every building". Four modes (definitions as in the Persistent Volumes page):</p>
<table><thead><tr><th>Mode</th><th>Short</th><th>Meaning</th><th>A good fit</th></tr></thead><tbody>
<tr><td><code>ReadWriteOnce</code></td><td>RWO</td><td>read-write by <strong>a single node</strong>. Several pods <em>on that node</em> can still share it</td><td>a block disk for one DB</td></tr>
<tr><td><code>ReadOnlyMany</code></td><td>ROX</td><td>read-only by many nodes</td><td>reference data, models</td></tr>
<tr><td><code>ReadWriteMany</code></td><td>RWX</td><td>read-write by many nodes</td><td>NFS for a shared uploads directory</td></tr>
<tr><td><code>ReadWriteOncePod</code></td><td>RWOP</td><td>read-write by <strong>exactly one pod</strong> in the whole cluster; CSI volumes only (introduced in 1.22 as alpha, GA in 1.29; usable on the course's 1.34 cluster — older docs or exam material may say otherwise)</td><td>"single writer", e.g. a sole writer process</td></tr>
</tbody></table>
<p>Two misreadings to kill right away:</p>
<ul>
<li><strong>RWO does not mean "one pod".</strong> It is <em>one node</em>. Two replicas of one Deployment on the same node can write to the same RWO disk. Only RWOP means "one pod".</li>
<li><strong>An access mode is the PV's statement of capability, not a universal fence.</strong> The docs state that access modes do not protect writes once mounted. Who blocks effectively depends on the disk: node-attached disks (cloud-disk style) are stopped at the attach step — a second pod on another node sticks in <code>ContainerCreating</code> with a <em>Multi-Attach</em> error; RWOP is stopped by the scheduler up front; for NFS the file server decides and Kubernetes does not stand in the way. The reason PVC–PV matching still uses modes: a PVC asking RWX must not land on an RWO-only PV.</li>
</ul>
<p>The simulation below uses the file <code>pods-access.yaml</code> (two fake CSI-style PVs, since RWOP exists only for CSI): pods <code>app-1</code>/<code>app-2</code> share an RWO PVC but are pinned to two different nodes; pods <code>solo-1</code>/<code>solo-2</code> share an RWOP PVC. It keeps: RWOP stops the second pod at the scheduler; RWO "one node" is enforced at the attach step. It <em>skips</em> the real attach/detach controller and the kubelet.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/04-che-do-truy-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: RWOP do scheduler chặn pod thứ hai (VolumeRestrictions); RWO là "một NODE", ép ở bước gắn đĩa (Multi-Attach). BỎ QUA: attach/detach controller thật, kubelet.

PVC labflow/data-rwo: Bound → pv-block-1
PVC labflow/data-rwop: Bound → pv-block-2

labflow/app-1: Running trên w1
labflow/app-2: xếp lên w2 nhưng ContainerCreating — Multi-Attach: pv-block-1 đang gắn ở node w1
labflow/solo-1: Running trên w1
labflow/solo-2: Pending (scheduler) — w1: PVC data-rwop (ReadWriteOncePod) đang được pod khác dùng; w2: PVC data-rwop (ReadWriteOncePod) đang được pod khác dùng</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — using RWO for a multi-replica Deployment, then a rolling update.</strong> A rolling update creates the new pod <em>before</em> removing the old one (the Deployment lesson in the kubernetes course). If the new pod is placed on another node while the RWO disk is still attached to the old node, the new pod sticks in <code>ContainerCreating</code> (Multi-Attach) until the old pod dies. For stateful apps use <code>strategy: Recreate</code> or a StatefulSet; a "many replicas write together" need requires RWX or data held in an external service (a database, R2).</p></div>
<p>Which volume type supports which mode has its own table in the Persistent Volumes page — consult it when choosing, do not guess. A rule of thumb: block disks are usually RWO only; network file systems such as NFS are usually RWX.</p>
<h3>7. hostPath and local PV: two ways to use a node's disk, one safer</h3>
<p>Both point at a directory <em>on the node's disk</em>. The difference is whether the cluster <em>knows</em> which node that directory lives on. Everyday picture: <code>hostPath</code> is "your things are in a locker in room 3, but the slip only says <em>locker 5</em>" — change rooms and locker 5 is a different locker. A <code>local</code> PV is "the slip says <em>room 3, locker 5</em>" — the cluster knows to put the pod in room 3.</p>
<table><thead><tr><th></th><th><code>hostPath</code></th><th><code>local</code> PV</th></tr></thead><tbody>
<tr><td>Does the cluster know the node?</td><td>No — the PV has no <code>nodeAffinity</code></td><td>Yes — <code>nodeAffinity</code> is <strong>required</strong></td></tr>
<tr><td>Pod recreated on another node</td><td>runs, sees an <em>empty/different</em> directory ⇒ looks like data loss</td><td>Pending ("volume node affinity conflict") until the old node returns</td></tr>
<tr><td>Intended use</td><td>single-node testing; the docs say use <code>local</code> instead</td><td>local NVMe/SSD for a DB; always with a <code>no-provisioner</code> class + <code>WaitForFirstConsumer</code></td></tr>
<tr><td>Security risk</td><td>docs: "presents many security risks; avoid if you can"</td><td>lower: the admin creates the PV, fixed path</td></tr>
</tbody></table>
<p>Simulation: the node running the pod dies (NotReady) and the pod is recreated. Part A uses <code>pv-scratch-hostpath.yaml</code> (no nodeAffinity), part B uses <code>pv-db-w1.yaml</code> + <code>pv-db-w2.yaml</code> (local). Each node has its own directory; the simulation <em>skips</em> the kubelet and capacity.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/05-local-vs-hostpath.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: scheduler lọc node theo nodeAffinity của PV (lỗi "volume node affinity conflict"). Mỗi node có thư mục riêng — đó là bản chất của hostPath/local. BỎ QUA: kubelet, dung lượng.

=== A. hostPath PV: không nodeAffinity ===
pod scratch-writer chạy trên w1, ghi hello.txt vào /scratch → thư mục thật nằm ở w1
node w1 NotReady, pod bị tạo lại
pod mới chạy trên w2; ls /scratch → (trống)  ← PV vẫn "Bound", dữ liệu thì ở node kia

=== B. local PV: có nodeAffinity ===
postgres-0 chạy trên w1, PVC pgdata → pv-db-w1
node w1 NotReady, pod bị tạo lại
pod mới: Pending
    w1: NotReady
    w2: volume node affinity conflict (pv-db-w1)
→ pod không tự nhảy sang node có thư mục rỗng; đổi lại, DB dừng tới khi w1 về (hoặc bạn khôi phục từ bản sao lưu)</div>
<p>Three rules when using <code>local</code> (Volumes page, section <em>local</em>):</p>
<ol>
<li><strong>A <code>nodeAffinity</code> in the PV is mandatory</strong> — so the scheduler knows to place the pod on the right node (file <code>pv-db-w1.yaml</code> in section 2).</li>
<li><strong>No dynamic provisioning</strong> — you create the directory (or mount a disk/partition) and write the PV. A community sub-project, the <em>local static provisioner</em>, can generate PVs from disk mounts on nodes, but it is not part of core Kubernetes; read the project's page if your company uses it.</li>
<li><strong>A <code>kubernetes.io/no-provisioner</code> class + <code>volumeBindingMode: WaitForFirstConsumer</code></strong> — the docs recommend exactly this setup (file <code>storageclass-local.yaml</code>). Reason: with immediate binding a PVC could be bound to a PV on a node the pod may not run on, leaving the pod stuck forever.</li>
</ol>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: lab-local
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p>Operational consequence: <strong>a local PV depends on the health of one node</strong>. The docs say it plainly: if a node becomes unhealthy the volume is inaccessible and the pod using it cannot run; applications must tolerate that lower availability and possible data loss depending on the disk's durability. So a DB on a local PV needs a replica on another node and backups — or you accept downtime when the node fails (note <code>drain</code>, lesson 3.3: draining a node that holds a local PV leaves the DB pod with nowhere to run).</p>
<div class="callout warn"><p><strong>Capacity of a local PV:</strong> the <code>capacity</code> number is certainly used to match PVCs with PVs. Whether the cluster <em>enforces</em> that a pod never writes beyond it is something the documentation page I read does <em>not say</em>; I do not claim it. Logically, if the directory shares a disk with the OS and node logs, several workloads share one disk — one pod writing too much can fill the node's disk. Dedicate a disk/partition to important local PVs and test it yourself (Practice section).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — trying hostPath on kind, then looking for the file on your Mac.</strong> Every kind node is a <em>Docker container</em>; <code>hostPath</code> points into that node container's file system, not your Mac/Windows machine. To see the file: <code>docker exec &lt;node-name&gt; cat /mnt/labflow-scratch/hello.txt</code>. On the three-VM cluster, <code>ssh</code> into the right node.</p></div>
<h3>8. The attacker's corner and incidents: which mechanism stops it, which does not</h3>
<p>The scenarios below are derived from the documentation itself (hostPath, claimRef, PV lifecycle) — I do not attach them to a specific company. The real catalogue of cluster outages is at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; I do <em>not</em> cite a specific storage incident here because I could not read its source article while writing.</p>
<table><thead><tr><th>Scenario</th><th>What happens</th><th>Can it be stopped?</th></tr></thead><tbody>
<tr><td>A pod mounts <code>hostPath: /</code> or a sensitive node directory</td><td>reads/writes node files: kubelet credentials, other pods' data; from there escalation</td><td><strong>Stoppable:</strong> the Baseline Pod Security Standard forbids hostPath volumes; keep pod/PV creation rights narrow (RBAC 5.4). Plus the hostPath docs warning</td></tr>
<tr><td>A PV "Available" with no <code>claimRef</code>, with enough modes + size</td><td>a PV is cluster-scoped: a PVC in <em>any</em> namespace matching gates 1–4 can claim it (including another team)</td><td><strong>Stoppable:</strong> set <code>claimRef</code> on important PVs; use a dedicated class; per-class quota (8.1, 9.1)</td></tr>
<tr><td>A Released PV handed to another team without wiping</td><td>the new owner mounts it and reads the old data (passwords, customer data)</td><td><strong>Only process stops it:</strong> a runbook with a wipe step + a reviewer. Kubernetes does not do it</td></tr>
<tr><td>Namespace deleted, PV is Delete</td><td>the PVCs go with it ⇒ PV and real disk lost (section 5)</td><td><strong>Partly stopped:</strong> Retain + backups + RBAC denying namespace deletion in prod</td></tr>
<tr><td>An etcd backup mistaken for a backup of disk data</td><td>etcd holds the PV/PVC <em>objects</em> (the slips), not the disk <em>contents</em>. Restoring etcd with the disk gone ⇒ slips remain, goods do not</td><td><strong>Stoppable:</strong> back up the data separately — volume snapshots (9.3) or application-level backups (<code>pg_dump</code>…), plus the etcd backup (4.2)</td></tr>
</tbody></table>
<div class="note-ct"><p><strong>A real cuongthai.com incident (18/08/2026):</strong> a deploy died halfway with <code>no space left on device</code> — the VPS disk dropped to 1.8 GB during the Next.js build; earlier, the build cache had once swollen to 7.6 GB <em>on the very disk holding PostgreSQL</em>. That is exactly the risk of "a directory on a shared disk" that local PVs and hostPath also carry: several jobs share one disk, and whichever writes too much kills the rest. cuongthai.com's prevention (build on the home machine, a weekly disk-cleanup job) matches the cluster-side prevention: dedicate a disk to vital data, do not build or dump junk on it.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking the right to create PVs is harmless because a PV runs no code.</strong> A <code>hostPath</code> PV created by someone lets a later pod mount that node path. The right to create PVs is cluster-level — only a few administrators should hold it (this is inferred from the design; check with <code>kubectl auth can-i create persistentvolumes --as=&lt;user&gt;</code> on your cluster).</p></div>
<h3>9. Run it step by step on your cluster</h3>
<div class="callout ok"><p>You need the cluster built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (three VMs, or a kind cluster for quick drills). The commands below are <strong>for you to type</strong>; the authoring machine has no cluster so there is no output. The YAML files are in <code>chay/cka-9-2-pv-thu-cong/</code>; run <code>kubectl</code> from the directory holding them. The node name in <code>pv-db-w1.yaml</code> is <code>w1</code>: if your <code>kubectl get nodes</code> shows another name (kind: <code>kind-worker</code>…) change the line <code>- w1</code> to it, and likewise <code>w2</code>.</p></div>
<p><strong>Step 1 — create the real directories on the nodes, the namespaces and the Secret</strong></p>
<pre><code class="language-bash"># cụm 3 máy ảo:
ssh w1 'sudo mkdir -p /mnt/disks/labflow-db'
ssh w2 'sudo mkdir -p /mnt/disks/labflow-db'
# hoặc cụm kind (đổi tên container cho đúng với docker ps):
# docker exec kind-worker  mkdir -p /mnt/disks/labflow-db
# docker exec kind-worker2 mkdir -p /mnt/disks/labflow-db

kubectl create namespace labflow-data
kubectl create namespace labflow
kubectl -n labflow-data create secret generic labflow-pg --from-literal=password="$(openssl rand -hex 12)"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the two <code>create namespace</code> commands print <code>namespace/… created</code>, the secret command prints <code>secret/labflow-pg created</code>. <strong>Done when</strong> <code>kubectl get ns labflow labflow-data</code> lists both.</p></div>
<p><strong>Step 2 — create the class, two local PVs and the PVC; the PVC must be Pending</strong></p>
<pre><code class="language-bash">kubectl apply -f storageclass-local.yaml -f pv-db-w1.yaml -f pv-db-w2.yaml -f pvc-pgdata.yaml
kubectl get sc lab-local
kubectl get pv
kubectl -n labflow-data get pvc pgdata
kubectl -n labflow-data describe pvc pgdata | tail -5</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get pv</code> shows two PVs <code>pv-db-w1</code> (20Gi) and <code>pv-db-w2</code> (10Gi), ACCESS MODES <code>RWO</code>, RECLAIM POLICY <code>Retain</code>, STATUS <code>Available</code>, STORAGECLASS <code>lab-local</code>. The PVC <code>pgdata</code>: STATUS <code>Pending</code>, and under Events a line saying roughly that it waits for the first consumer (WaitForFirstConsumer). <strong>Done when</strong> you can explain why Pending is correct here (section 4).</p></div>
<p><strong>Step 3 — run the PostgreSQL pod, write one row</strong></p>
<pre><code class="language-bash">kubectl apply -f pod-postgres.yaml
kubectl -n labflow-data wait --for=condition=Ready pod/postgres-0 --timeout=180s
kubectl -n labflow-data get pod postgres-0 -o wide
kubectl -n labflow-data get pvc pgdata
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "create table ghi_chu(id int, nd text); insert into ghi_chu values (1, 'con song');"
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "select * from ghi_chu;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the pod is <code>Running</code>, the NODE column is the node holding the 20Gi PV (<code>w1</code> or the name you edited); the PVC <code>pgdata</code> turns <code>Bound</code> with VOLUME <code>pv-db-w1</code> — not <code>pv-db-w2</code>, because 10Gi is smaller than the 15Gi requested. The <code>select</code> prints one row <code>1 | con song</code>. <strong>Done when</strong> you see all three. If the pod sticks in <code>ContainerCreating</code> or <code>CrashLoopBackOff</code>, read <code>kubectl -n labflow-data describe pod postgres-0</code> and <code>logs</code> (lesson 10.1).</p></div>
<p><strong>Step 4 — "mistakenly" delete the PVC and watch Released</strong></p>
<pre><code class="language-bash">kubectl -n labflow-data delete pvc pgdata --wait=false
kubectl -n labflow-data get pvc pgdata        # chưa mất ngay vì pod còn dùng
kubectl -n labflow-data delete pod postgres-0
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after the first command <code>get pvc</code> still lists <code>pgdata</code> with STATUS <code>Terminating</code> (the finalizer protecting a PVC in use by a pod, section 5). Once the pod is deleted the PVC disappears and <code>get pv</code> shows <code>pv-db-w1</code> with STATUS <code>Released</code> and CLAIM <code>labflow-data/pgdata</code>. The directory <code>/mnt/disks/labflow-db</code> on the node still holds the data. <strong>Done when</strong> you saw <code>Terminating</code> and then <code>Released</code>.</p></div>
<p><strong>Step 5 — recreate the PVC (Pending), then rescue the data</strong></p>
<pre><code class="language-bash">kubectl apply -f pvc-pgdata.yaml
kubectl apply -f pod-postgres.yaml
kubectl -n labflow-data get pod/postgres-0 pvc/pgdata    # pod sẽ kẹt Pending: không PV nào dùng được
kubectl -n labflow-data describe pod postgres-0 | tail -6

# bỏ claimRef của PV Released (lối tắt phổ biến; cách tài liệu: xoá PV rồi tạo lại cùng định nghĩa)
kubectl patch pv pv-db-w1 -p '{"spec":{"claimRef":null}}'
kubectl get pv pv-db-w1
kubectl -n labflow-data wait --for=condition=Ready pod/postgres-0 --timeout=180s
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "select * from ghi_chu;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> right after apply the PVC is still <code>Pending</code> and the pod <code>postgres-0</code> is <code>Pending</code> (<code>describe pod</code>: the scheduler complains about an unbound PVC or no matching PV). After the <code>patch</code>, <code>pv-db-w1</code> returns to <code>Available</code>; after a few seconds the PVC is <code>Bound</code>, the pod <code>Running</code>, and <code>select</code> still prints <code>1 | con song</code> — the data survived. If the order of commands makes the pod miss a beat, <code>kubectl -n labflow-data delete pod postgres-0</code> and <code>apply</code> again. <strong>Done when</strong> the old row is intact.</p></div>
<p><strong>Step 6 — hostPath: which node holds the data?</strong></p>
<pre><code class="language-bash">kubectl apply -f pv-scratch-hostpath.yaml -f pvc-scratch.yaml -f pod-scratch.yaml
kubectl -n labflow get pvc scratch
kubectl -n labflow get pod scratch-writer -o wide     # ghi lại cột NODE
# cụm 3 máy ảo (thay w1 bằng node ở cột NODE):
ssh w1 cat /mnt/labflow-scratch/hello.txt
# hoặc cụm kind:
# docker exec &lt;tên-node-ở-cột-NODE&gt; cat /mnt/labflow-scratch/hello.txt</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the PVC <code>scratch</code> is <code>Bound</code> to <code>pv-scratch-hostpath</code>; the pod runs on one node; the file <code>hello.txt</code> with one date line sits on <em>exactly that node</em> (not on the other node, not on your Mac). <strong>Done when</strong> you found the file on the node and made sure the other node lacks it.</p></div>
<p><strong>Clean-up</strong></p>
<pre><code class="language-bash">kubectl delete -f pod-scratch.yaml -f pvc-scratch.yaml -f pod-postgres.yaml -f pvc-pgdata.yaml --ignore-not-found
kubectl delete pv pv-db-w1 pv-db-w2 pv-scratch-hostpath
kubectl delete sc lab-local
# thư mục trên node KHÔNG tự mất — xoá tay nếu muốn: ssh w1 'sudo rm -rf /mnt/disks/labflow-db /mnt/labflow-scratch'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> each command prints <code>… deleted</code>. Note: deleting a Retain PV does <em>not</em> delete the data on the node — that is exactly what Retain means. <strong>Done when</strong> <code>kubectl get pv</code> no longer lists the lesson's PVs.</p></div>
<h3>10. How cuongthai.com does this today — and when PVs become worth it</h3>
<p>cuongthai.com runs PostgreSQL in Docker Compose on <em>one</em> VPS: the data sits on that VPS's own disk, literally "a disk hard-wired to one machine" — the closest thing to a local PV. No two machines fight over a disk, no team asks for a disk, so <strong>no PV, no access mode and no reclaim policy is needed</strong>: backing PostgreSQL up with the ways you already learned (see <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">docker 7.5 — Backup, restore, move</a>) is enough and far simpler. The nearest equivalent of "Retain": a Compose volume is not removed by <code>docker compose down</code> (it goes only if you add the remove-volumes flag — beware that flag).</p>
<p>When is it worth it? When there are <em>many machines</em> and a workload must <em>move itself</em> when one fails; when several teams share storage infrastructure and need quotas and isolation; when the customer already has an NFS/SAN store you must plug into. With one machine and one DB, a PV layer only adds places to fail.</p>
<h3>11. How companies do it</h3>
<ul>
<li><strong>Self-hosted clusters (banks, telecoms — said qualitatively):</strong> NFS/SAN storage is usually managed by an infrastructure team or the customer; the cluster team receives a list of exports and writes the PVs <em>in Git</em> (next to the kubeadm config), every change through a change request. Vital data is always <code>Retain</code>.</li>
<li><strong>Local PVs</strong> only for data that survives losing a node (a replica on another node) or that needs local disk speed; a dedicated disk/partition per PV; alerts when a node disk fills. When a node fails there is a runbook: restore from a replica or backup, never "drag the PV to another node".</li>
<li><strong>The Released PV lifecycle:</strong> a process exists — who confirms the data was copied, who wipes it, who returns the PV to Available; an alert for PVs Released for more than a few days. A change of owner always means a wipe.</li>
<li><strong>Data backups</strong> separate from the etcd backup, and periodic <em>restore drills</em> on a test cluster (lessons 9.3 and 4.5).</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, while the team still owns StorageClasses, per-class quotas, reclaim policy and backups. Hand-made PVs are rarer, but a dynamically created PV can still be switched to <code>Retain</code> by <code>patch</code> as in section 5.</li>
<li><strong>An intern DevOps in the first week on a project:</strong> typically asked to read <code>kubectl get pv,pvc -A</code>, find Pending PVCs or Released PVs and report back — nobody hands you PV deletion yet. Telling "normal Pending" from "Pending with a fault" earns a lot of credit.</li>
</ul>
<h3>12. What the interviewer will ask</h3>
<p><strong>Intern/fresher level — "How does Retain differ from Delete?"</strong></p>
<ul>
<li><em>Model answer:</em> when the PVC is deleted, Retain keeps the PV (to Released) and the data, waiting for an admin; Delete removes the PV and the real disk (for plugins that support it). Data you cannot rebuild gets Retain.</li>
<li><em>Follow-up:</em> can a Released PV serve a new PVC immediately? — No; the claimRef still points to the old PVC, and the old data is still on the disk.</li>
<li><em>Common mistake:</em> thinking Retain is a backup.</li>
</ul>
<p><strong>Fresher level — "My PVC is Pending, what do I do?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>describe pvc</code> and read Events; check the class exists, with WaitForFirstConsumer a pod is needed first; <code>get pv</code> to see whether an Available PV of the same class with enough modes and size exists.</li>
<li><em>Follow-up:</em> why is "Pending" with no pod yet not an error?</li>
<li><em>Common mistake:</em> deleting and recreating the PVC without reading Events; or <code>kubectl edit</code> on a PVC.</li>
</ul>
<p><strong>1–2 years level — "How do RWO and RWOP differ? Why can a rolling update get stuck?"</strong></p>
<ul>
<li><em>Model answer:</em> RWO = one node (several pods on the same node can share it); RWOP = exactly one pod in the cluster, CSI only. A rolling update creates the new pod before removing the old; if the new pod is on another node while the RWO disk is still attached to the old node, the new pod sticks (Multi-Attach).</li>
<li><em>Follow-up:</em> who enforces an access mode — Kubernetes or the storage?</li>
<li><em>Common mistake:</em> saying "RWO is one pod".</li>
</ul>
<p><strong>3+ years level — "A self-hosted cluster needs a durable PostgreSQL: local PV, NFS or CSI?"</strong></p>
<ul>
<li><em>Model answer:</em> it depends: a DB needing low latency ⇒ local (with a replica + backups + accepting that a failed node means a restore); NFS is convenient but latency and file locking are risks for databases, fine for shared directories; a CSI driver (SAN/Ceph…) gives dynamic provisioning and snapshots. Whatever you pick: Retain, separate backups and restore drills.</li>
<li><em>Follow-up:</em> what does node maintenance/drain do to a local PV? — the DB pod has nowhere to run until the node returns.</li>
<li><em>Common mistake:</em> choosing by "what is easy to configure" and skipping backups and the dead-node scenario.</li>
</ul>
<h3>13. A CKA-style task (a practice task written for this lesson, not a leaked exam)</h3>
<div class="callout warn"><p><strong>Task (suggested 8 minutes):</strong> apply <code>de-luyen-truoc.yaml</code> (create namespace <code>labflow-data</code> first). The PVC <code>report-data</code> in namespace <code>labflow-data</code> is Pending. (1) Make sure the data on <code>pv-report</code> is <em>not lost</em> even if the PVC is deleted. (2) Make <code>report-data</code> Bound to <code>pv-report</code>, keeping the PV and the StorageClass <code>slow</code> unchanged. (3) Confirm with commands.</p></div>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: slow
provisioner: kubernetes.io/no-provisioner
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-report
spec:
  capacity:
    storage: 20Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Delete
  storageClassName: slow
  hostPath:
    path: /mnt/report
    type: DirectoryOrCreate
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: report-data
  namespace: labflow-data
spec:
  storageClassName: slwo
  accessModes:
    - ReadWriteMany
  resources:
    requests:
      storage: 15Gi</code></pre>
<p>Solution: <strong>patch the policy first</strong> (data safety before anything else), then, since a PVC cannot be edited, delete and recreate it. The file <code>de-luyen-loi-giai.yaml</code> holds the fixed PVC — class <code>slow</code>, mode <code>ReadWriteOnce</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: report-data
  namespace: labflow-data
spec:
  storageClassName: slow
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 15Gi</code></pre>
<pre><code class="language-bash">kubectl create namespace labflow-data
kubectl apply -f de-luyen-truoc.yaml
kubectl -n labflow-data describe pvc report-data | tail -4     # đọc lý do

kubectl patch pv pv-report -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl -n labflow-data delete pvc report-data
kubectl apply -f de-luyen-loi-giai.yaml

kubectl -n labflow-data get pvc report-data
kubectl get pv pv-report -o jsonpath='{.spec.persistentVolumeReclaimPolicy}{" "}{.status.phase}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before the fix, <code>describe pvc</code> shows STATUS <code>Pending</code> and a warning under Events (the class <code>slwo</code> does not exist). After the fix: <code>get pvc</code> shows STATUS <code>Bound</code>, VOLUME <code>pv-report</code>; the <code>jsonpath</code> command prints <code>Retain Bound</code>. <strong>Done when</strong> both values are right and <code>kubectl get pv pv-report</code> is still the original PV (not recreated).</p></div>
<p>The lesson's simulation reads the same two files and runs three states: before, in the middle (only the class fixed, the access mode forgotten) and after the solution. Note: in the "middle" state the simulation says <em>exactly which PV was rejected and why</em>; on a real cluster you must compare by hand as in section 4.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/07-de-luyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

— TRƯỚC (de-luyen-truoc.yaml) —
PVC labflow-data/report-data: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "slwo" nào
      pv-report: class 'slow' ≠ 'slwo'
PV  pv-report: Available

— GIỮA: mới sửa tên class (slwo → slow), quên chế độ truy cập —
PVC labflow-data/report-data: Pending
    vì: chưa PV nào hợp
      pv-report: PV không có chế độ ReadWriteMany (PV có ReadWriteOnce)
PV  pv-report: Available

— SAU lời giải: PVC tạo lại từ de-luyen-loi-giai.yaml, PV patch persistentVolumeReclaimPolicy=Retain —
PVC labflow-data/report-data: Bound → pv-report
PV  pv-report: Bound (claim labflow-data/report-data)
policy của pv-report: Retain</div>
<div class="note-ct"><p><strong>🛠 Project milestone 9 (part 2/2):</strong> in the LabFlow cluster, write two local PVs for PostgreSQL on two nodes (dedicated disks if you have them), a class <code>lab-local</code> with <code>no-provisioner</code> + <code>WaitForFirstConsumer</code>, all <code>Retain</code>, and a short runbook "Released PV: four steps" (section 5) to hand in together with the dynamic PVC in the chapter 9 lab <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab">(lesson 9.4)</a>.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-9-2-pv-thu-cong/02-gan-pvc.mjs</code>, then change <code>storage: 15Gi</code> in <code>pvc-pgdata.yaml</code> to <code>25Gi</code> and run again: does the PVC Bind? What does the pod <code>postgres-0</code> report? Explain with the gate of section 3. Change it back to 15Gi afterwards.</li>
<li>Do Steps 1–5 of section 9 on your cluster.</li>
<li>Extra: patch <code>pv-db-w2</code> to <code>Delete</code>, create a small PVC (≤ 10Gi, class <code>lab-local</code>) plus a pod that uses it — the class is WaitForFirstConsumer, so without a pod the PVC just stays Pending — wait for Bound, then delete the pod and the PVC. Run <code>kubectl describe pv pv-db-w2</code> and write down the STATUS and the Events lines. (This is what I do not claim in section 5 — you observe it yourself.)</li>
<li>Do the task of section 13 without looking at the solution.</li>
</ol><p><strong>Done when:</strong> you saw a <code>Released</code> PV in Step 4, the old row survived Step 5, you have notes of the STATUS/Events from experiment 3, and the section 13 task gives <code>Retain Bound</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PersistentVolume, PV</span><span class="v">a cluster-scoped object describing a real disk that exists</span></div>
  <div class="kv"><span class="k">static provisioning</span><span class="v">the administrator writes the PV by hand, no provisioner</span></div>
  <div class="kv"><span class="k">reclaim policy</span><span class="v">Retain keeps PV and data; Delete removes the PV and the real disk</span></div>
  <div class="kv"><span class="k">Released</span><span class="v">PVC deleted but the PV is not reusable yet because of claimRef and old data</span></div>
  <div class="kv"><span class="k">claimRef</span><span class="v">a PV field naming the PVC that holds or is reserved the PV</span></div>
  <div class="kv"><span class="k">access mode</span><span class="v">RWO one node, ROX, RWX many nodes, RWOP one pod</span></div>
  <div class="kv"><span class="k">hostPath</span><span class="v">a node directory the cluster does not locate — for testing only</span></div>
  <div class="kv"><span class="k">local PV</span><span class="v">a directory/disk on one node, nodeAffinity required</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>Hand-written PVs serve existing disks (NFS), local disks and clusters with no driver yet; a PV is cluster-scoped, a PVC namespaced, bound one-to-one.</li>
<li>A PVC matches a PV through class, volumeMode, accessModes, size, selector/claimRef; Pending may be normal (WaitForFirstConsumer) or a mismatch at one of those gates — read Events then compare each PV.</li>
<li>Retain keeps the disk when the PVC is deleted but is not a backup; a Released PV needs a procedure and a wipe if the owner changes; vital data must be Retain from day one.</li>
<li>RWO is one node, not one pod; RWOP is one pod; who enforces a mode depends on the storage.</li>
<li>hostPath does not tell the cluster the node and carries many security risks; a local PV needs nodeAffinity + no-provisioner + WaitForFirstConsumer and depends on one node.</li>
<li>An etcd backup holds only the PV/PVC objects, not the disk contents — data needs its own backup.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — kubernetes.io</span><span class="lc-sub">The official page: phases, reclaim policy, access modes, PVC–PV matching, claimRef. Read alongside sections 1–6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Change the Reclaim Policy of a PersistentVolume</span><span class="lc-sub">The official task with the patch command used in sections 5 and 13.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/storage/volume-types/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Volume types (hostPath, local, nfs)</span><span class="lc-sub">The hostPath security warning, the type values and the rules of local volumes (section 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Storage Classes — kubernetes.io</span><span class="lc-sub">Companion reading for the no-provisioner class and volumeBindingMode (section 7).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">A catalogue of real incidents at companies; read the original articles, not just the titles.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.3 — Expanding volumes and snapshots</span><span class="lc-sub">The rest of storage: growing PVCs and data copies.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.2 · PV tạo tay</span>
<h2>Khi không có người thủ kho tự cấp ổ đĩa, quản trị viên tự đặt từng ngăn kho — và phải chọn đúng cách thu hồi, chế độ truy cập và nơi đặt ngăn</h2>
<p class="lead">Bài 9.1 dạy cách để ổ đĩa tự ra đời qua StorageClass. Bài này dạy phần còn lại và hay gây mất dữ liệu nhất: PersistentVolume (PV) do bạn viết tay — PVC tìm PV thế nào, vì sao PVC kẹt Pending, Retain khác Delete ra sao khi xoá PVC, ba chế độ truy cập hay bị hiểu sai, và vì sao hostPath dễ hại còn local PV thì cần nodeAffinity. Học xong bạn viết được PV đúng, đoán được PVC có Bound hay không, và cứu được dữ liệu sau một lần xoá nhầm.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-9-2-pv-thu-cong/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-9-2-pv-thu-cong/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại, và vì sao vẫn còn PV viết tay</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1 — StorageClass, driver CSI và cấp phát động</a>: PVC là phiếu xin ổ đĩa, StorageClass là bảng giá + tên người cấp, provisioner tạo PV khi có PVC (cấp phát <em>động</em>). Cụm kubeadm trần chưa có class nào nên PVC không ghi class sẽ Pending. Phía nhà phát triển (viết PVC, mount vào pod) sẽ được dạy ở khoá <a href="/courses/kubernetes">kubernetes</a> (bài 5.1, đang soạn); nền tảng "dữ liệu sống ngoài container" đã có ở <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">docker 7.2 — Volume, đào sâu</a>.</p></div>
<p>Liên tưởng: ở 9.1 người thủ kho tự đóng ngăn kho theo phiếu. Bài này <strong>không có thủ kho</strong>: bạn là người ra kho, đo đạc, đặt từng ngăn, dán nhãn ngăn nào thuộc phòng nào. Việc đó vẫn cần trong bốn tình huống:</p>
<ul>
<li><strong>Ổ có sẵn từ trước</strong>: một máy chủ NFS (kho tệp qua mạng) của đội hạ tầng hoặc của khách hàng. Không có "provisioner" nào cho nó — bạn chỉ trỏ PV vào đó.</li>
<li><strong>Đĩa gắn trong node</strong> (local): ổ NVMe cho cơ sở dữ liệu cần tốc độ.</li>
<li><strong>Cụm kubeadm của bạn ở chương 2</strong>, chưa cài driver nào: PV tay là cách duy nhất cho PVC Bound.</li>
<li><strong>Kiểm soát chặt</strong>: bạn muốn mỗi PV dành riêng cho đúng một PVC (qua <code>claimRef</code>) và không ai khác xin trộm được.</li>
</ul>
<p>Một PV đi qua bốn trạng thái (<em>phase</em>) — tên theo tài liệu <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">Persistent Volumes</a>:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Available</span><span class="lz-t">Còn trống</span><span class="lz-d">"chưa gắn với PVC nào" — đang chờ phiếu</span></div>
  <div class="lz-step"><span class="lz-k">Bound</span><span class="lz-t">Đã gắn</span><span class="lz-d">gắn một-một với đúng một PVC</span></div>
  <div class="lz-step"><span class="lz-k">Released</span><span class="lz-t">Đã trả</span><span class="lz-d">PVC đã bị xoá nhưng PV chưa được cụm thu hồi xong (policy Retain dừng ở đây)</span></div>
  <div class="lz-step"><span class="lz-k">Failed</span><span class="lz-t">Thu hồi hỏng</span><span class="lz-d">thu hồi tự động thất bại — cần người xử lý</span></div>
</div>
<p>Hai điều bạn cần nhớ ngay: PV là đối tượng <strong>cấp cụm</strong> (không thuộc namespace nào) còn PVC thuộc một namespace; và quan hệ PV–PVC là <strong>một-một</strong> — một PV Bound rồi thì không ai khác dùng được nó.</p>
<h3>2. Giải phẫu một PV viết tay</h3>
<p>Dưới đây là PV cho cơ sở dữ liệu PostgreSQL của LabFlow: một thư mục trên đĩa của node <code>w1</code> (tên node theo cụm 3 máy ảo ở bài 0.1 — trên kind thì thay bằng tên node của bạn), tệp <code>pv-db-w1.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-db-w1
  labels:
    labflow/tier: db
spec:
  capacity:
    storage: 20Gi
  volumeMode: Filesystem
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Retain
  storageClassName: lab-local
  local:
    path: /mnt/disks/labflow-db
  nodeAffinity:
    required:
      nodeSelectorTerms:
        - matchExpressions:
            - key: kubernetes.io/hostname
              operator: In
              values:
                - w1</code></pre>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th><th>Ghi chú</th></tr></thead><tbody>
<tr><td><code>capacity.storage</code></td><td>"kích cỡ" PV khai báo — dùng để ghép với PVC</td><td>PVC được ít nhất bằng số nó xin, có thể to hơn (mục 3)</td></tr>
<tr><td><code>volumeMode</code></td><td><code>Filesystem</code> (mặc định, có hệ tệp) hoặc <code>Block</code> (thiết bị thô)</td><td>PV và PVC phải cùng mode</td></tr>
<tr><td><code>accessModes</code></td><td>PV <em>có thể</em> được gắn kiểu nào (mục 6)</td><td>là danh sách khả năng, không phải lệnh cấm</td></tr>
<tr><td><code>persistentVolumeReclaimPolicy</code></td><td>làm gì khi PVC bị xoá: <code>Retain</code> hay <code>Delete</code> (mục 5)</td><td>PV viết tay mà không ghi thì mặc định <code>Retain</code></td></tr>
<tr><td><code>storageClassName</code></td><td>nhãn "loại" để ghép; PV không ghi ⇒ không thuộc class nào</td><td>không cần có đối tượng StorageClass cùng tên (mục 3)</td></tr>
<tr><td><code>mountOptions</code></td><td>tuỳ chọn mount, vd <code>nfsvers=4.1</code> ở PV NFS</td><td>sai tuỳ chọn ⇒ mount hỏng, không ai kiểm trước</td></tr>
<tr><td><code>nodeAffinity</code></td><td>PV này chỉ dùng được từ những node nào</td><td><strong>bắt buộc</strong> với <code>local</code> (mục 7)</td></tr>
<tr><td>nguồn: <code>local</code> / <code>hostPath</code> / <code>nfs</code> / <code>csi</code></td><td>ổ đĩa thật nằm ở đâu</td><td>mỗi PV đúng một nguồn</td></tr>
<tr><td><code>claimRef</code></td><td>dành riêng PV cho một PVC cụ thể (tên + namespace)</td><td>cụm tự điền khi Bound; bạn có thể điền trước</td></tr>
</tbody></table>
<p>Mình đọc lại <em>chính</em> các tệp YAML của bài bằng js-yaml (máy soạn macOS arm64, Node 26.8.1). Đây chỉ là phép đọc cú pháp, không phải apiserver — nó chứng minh tệp không lỗi thụt lề và mọi local PV của bài có <code>nodeAffinity</code> — kể cả <code>pv-released.yaml</code>, bản chụp của <code>pv-db-w1</code> ở trạng thái <code>Released</code> (có <code>claimRef</code> + <code>status</code>) dùng cho <code>patch --local</code> ở mục 5, nên nó giữ đủ <code>nodeAffinity</code> như PV gốc:</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/01-doc-yaml.mjs</code></pre>
<div class="out">de-luyen-loi-giai.yaml     v1                 PersistentVolumeClaim/report-data (ns labflow-data) — xin 15Gi, ReadWriteOnce, class "slow"
de-luyen-truoc.yaml        storage.k8s.io/v1  StorageClass/slow
de-luyen-truoc.yaml        v1                 PersistentVolume/pv-report — 20Gi, ReadWriteOnce, Delete, nguồn hostPath
de-luyen-truoc.yaml        v1                 PersistentVolumeClaim/report-data (ns labflow-data) — xin 15Gi, ReadWriteMany, class "slwo"
pod-postgres.yaml          v1                 Pod/postgres-0 (ns labflow-data)
pod-scratch.yaml           v1                 Pod/scratch-writer (ns labflow)
pods-access.yaml           v1                 PersistentVolume/pv-block-1 — 10Gi, ReadWriteOnce+ReadWriteOncePod, Retain, nguồn csi
pods-access.yaml           v1                 PersistentVolume/pv-block-2 — 10Gi, ReadWriteOnce+ReadWriteOncePod, Retain, nguồn csi
pods-access.yaml           v1                 PersistentVolumeClaim/data-rwo (ns labflow) — xin 5Gi, ReadWriteOnce, class "lab-block"
pods-access.yaml           v1                 PersistentVolumeClaim/data-rwop (ns labflow) — xin 5Gi, ReadWriteOncePod, class "lab-block"
pods-access.yaml           v1                 Pod/app-1 (ns labflow)
pods-access.yaml           v1                 Pod/app-2 (ns labflow)
pods-access.yaml           v1                 Pod/solo-1 (ns labflow)
pods-access.yaml           v1                 Pod/solo-2 (ns labflow)
pv-db-w1.yaml              v1                 PersistentVolume/pv-db-w1 — 20Gi, ReadWriteOnce, Retain, nguồn local
pv-db-w2.yaml              v1                 PersistentVolume/pv-db-w2 — 10Gi, ReadWriteOnce, Retain, nguồn local
pv-released.yaml           v1                 PersistentVolume/pv-db-w1 — 20Gi, ReadWriteOnce, Retain, nguồn local
pv-scratch-hostpath.yaml   v1                 PersistentVolume/pv-scratch-hostpath — 5Gi, ReadWriteOnce, Retain, nguồn hostPath
pv-uploads-nfs.yaml        v1                 PersistentVolume/pv-uploads-nfs — 50Gi, ReadWriteMany, Retain, nguồn nfs
pvc-pgdata.yaml            v1                 PersistentVolumeClaim/pgdata (ns labflow-data) — xin 15Gi, ReadWriteOnce, class "lab-local"
pvc-scratch.yaml           v1                 PersistentVolumeClaim/scratch (ns labflow) — xin 5Gi, ReadWriteOnce, class "manual"
pvc-uploads.yaml           v1                 PersistentVolumeClaim/uploads (ns labflow) — xin 30Gi, ReadWriteMany, class ""
storageclass-local.yaml    storage.k8s.io/v1  StorageClass/lab-local
✓ mọi tài liệu đọc được; mọi local PV có nodeAffinity</div>
<div class="callout warn"><p><strong>PV NFS (<code>pv-uploads-nfs</code>) có hai điều kiện nằm <em>ngoài</em> Kubernetes mà YAML không kiểm được.</strong> (1) <em>Mọi node</em> có thể chạy pod dùng nó phải cài sẵn gói NFS client (<code>nfs-common</code> trên Debian/Ubuntu, <code>nfs-utils</code> trên RHEL/Rocky) — thiếu gói thì kubelet không mount nổi. (2) Máy chủ NFS phải <em>cho phép export</em> thư mục tới IP của các node (tệp <code>/etc/exports</code> trên server). Khi thiếu một trong hai, PVC vẫn <code>Bound</code> (vì Kubernetes chỉ ghép tờ phiếu, không thử mount), nhưng pod nằm <code>ContainerCreating</code> mãi với sự kiện lỗi mount — cách chẩn đoán ở mục 4. Bài này không chạm NFS thật (máy soạn không có máy chủ NFS; địa chỉ <code>192.0.2.10</code> là địa chỉ ví dụ), nên phần NFS chỉ là đọc YAML và <code>patch --local</code>.</p></div>
<h3>3. PVC tìm PV thế nào: sáu cái cổng</h3>
<p>Khi có PVC mới, "bộ điều khiển PV" (một vòng lặp trong controller-manager, bài 1.4) duyệt các PV <em>còn trống</em> và giữ lại những PV qua hết các cổng sau; nếu còn nhiều ứng viên, nó chọn PV nhỏ nhất đủ dùng.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 1 — storageClassName</div><div class="lz-nsub">PV và PVC phải cùng class. <code>""</code> (chuỗi rỗng) ở PVC nghĩa là "không class" — chỉ ghép PV không ghi class</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 2 — volumeMode</div><div class="lz-nsub">Filesystem với Filesystem, Block với Block</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 3 — accessModes</div><div class="lz-nsub">PV phải có <em>đủ</em> các chế độ PVC xin</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 4 — dung lượng</div><div class="lz-nsub">PV không nhỏ hơn số PVC xin; PVC có thể nhận ổ to hơn mình xin</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 5 — selector và claimRef</div><div class="lz-nsub">PVC có <code>selector</code> thì nhãn PV phải khớp hết; PV có <code>claimRef</code> chỉ nhận đúng PVC được ghi; PVC có <code>volumeName</code> chỉ nhận đúng PV đó</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Cổng 6 — nơi đặt (scheduler kiểm <code>nodeAffinity</code> của PV)</div><div class="lz-nsub">PV phải nằm được ở node mà scheduler chọn cho pod. Kiểm này áp dụng ở <em>mọi</em> <code>volumeBindingMode</code>; khác biệt là <em>lúc bind</em>: với <code>WaitForFirstConsumer</code> việc bind chờ pod được xếp lịch rồi mới chọn PV hợp node đó; với <code>Immediate</code> PVC bind ngay, có thể vào PV nằm sai node, và pod sau đó kẹt <code>Pending</code> với lỗi đại ý "volume node affinity conflict"</div></div></div>
</div>
<p>Tài liệu viết rõ các quy tắc này ở các mục về <em>Binding</em>, <em>Claims As Volumes</em> và <em>Reserving a PersistentVolume</em> của trang Persistent Volumes. Hai chi tiết hay gây nhầm:</p>
<ul>
<li><strong>Không ghi <code>storageClassName</code> khác với ghi <code>""</code>.</strong> Không ghi: nếu cụm bật admission <code>DefaultStorageClass</code> và có class mặc định, PVC bị gán class mặc định (9.1); cụm không có class mặc định thì PVC hành xử như <code>""</code>. Ghi <code>""</code>: tự tắt cấp phát động, chỉ ghép PV tay không class. Tệp <code>pvc-uploads.yaml</code> của bài dùng <code>""</code> có chủ ý để gắn vào PV NFS.</li>
<li><strong>Tên class chỉ là nhãn để ghép.</strong> PV dùng <code>storageClassName: manual</code> và PVC cũng <code>manual</code> thì ghép được dù không có đối tượng StorageClass tên đó — đúng như ví dụ trong tài liệu "Configure a Pod to Use a PersistentVolume". Cái giá: gõ sai một chữ cũng thành "một class không tồn tại" (mục 4).</li>
</ul>
<p>Mình viết một <strong>mô phỏng Node</strong> giữ sáu cổng trên, đọc chính các tệp <code>pv-*.yaml</code>, <code>pvc-*.yaml</code>, <code>pod-postgres.yaml</code>. Nó <em>bỏ qua</em> cấp phát động, attach/detach thật, kubelet và dung lượng thật; scheduler trong mô phỏng chỉ chọn node đầu tiên hợp lệ (scheduler thật chấm điểm, bài 7.1). Quan sát: PVC <code>pgdata</code> dùng class <code>lab-local</code> (WaitForFirstConsumer) nằm Pending <em>cho tới khi có pod</em> — đó là đúng, rồi Bound vào PV 20Gi chứ không phải 10Gi vì PV 10Gi nhỏ hơn 15Gi xin.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/02-gan-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
BỎ QUA: provisioner động, attach/detach thật, kubelet, dung lượng thật.

— Vòng 1: vừa apply xong, chưa có pod —
PVC labflow-data/pgdata: Pending
    vì: chờ pod đầu tiên dùng PVC (WaitForFirstConsumer) — bình thường, không phải lỗi
PVC labflow/uploads: Bound → pv-uploads-nfs
PV  pv-db-w1: Available
PV  pv-db-w2: Available
PV  pv-uploads-nfs: Bound (claim labflow/uploads)
PV  pv-scratch-hostpath: Available

— Vòng 2: scheduler xếp pod postgres-0 (PVC pgdata chờ consumer) —
pod labflow-data/postgres-0 → w1
PVC labflow-data/pgdata: Bound → pv-db-w1
PVC labflow/uploads: Bound → pv-uploads-nfs
PV  pv-db-w1: Bound (claim labflow-data/pgdata)
PV  pv-db-w2: Available
PV  pv-uploads-nfs: Bound (claim labflow/uploads)
PV  pv-scratch-hostpath: Available</div>
<h3>4. PVC kẹt Pending: bốn lý do, một cây chẩn đoán</h3>
<p>Pending không phải một lỗi, mà là một <em>trạng thái chờ</em>; việc của bạn là biết nó đang chờ gì. Cây dưới đây đi từ phiếu tới PV:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Class có tồn tại không?</div><div class="lz-nsub"><code>kubectl get pvc X -o jsonpath='{.spec.storageClassName}'</code> rồi <code>kubectl get sc</code>. Gõ sai tên (<code>lab-locla</code>) ⇒ không PV nào mang class đó, cũng không có đối tượng StorageClass</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Class là WaitForFirstConsumer và chưa có pod?</div><div class="lz-nsub">Khi đó Pending là <strong>bình thường</strong> — sự kiện ghi đại ý "đang chờ consumer đầu tiên" (9.1 mục 6). Đừng "sửa" gì cả; hãy tạo pod</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Có PV cùng class mà còn <em>trống</em> không?</div><div class="lz-nsub"><code>kubectl get pv</code>: PV <code>Bound</code>, <code>Released</code> hay <code>Failed</code> thì không ghép được. PV có <code>claimRef</code> trỏ PVC khác cũng bị loại</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chế độ truy cập và dung lượng có đủ không?</div><div class="lz-nsub">PVC xin RWX mà PV chỉ có RWO; hoặc xin 60Gi mà PV lớn nhất 50Gi. So từng PV bằng <code>kubectl describe pv</code></div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Pod đã có mà vẫn Pending?</div><div class="lz-nsub">Với local PV: xem <code>kubectl describe pod</code> — đại ý "volume node affinity conflict" nghĩa là PV nằm ở node mà pod không được phép chạy (nodeSelector, taint, node NotReady)</div></div></div>
</div>
<p>Cụm thật <em>không</em> liệt kê "PV nào bị loại vì sao" như mô phỏng — nó chỉ để lại một sự kiện chung chung ở PVC (đại ý: không có PV phù hợp / đang chờ quản trị viên tạo PV / không thấy StorageClass). Câu chữ đổi theo phiên bản, nên hãy đọc <code>kubectl describe pvc</code> rồi tự so từng PV như mô phỏng dưới đây làm. Bốn PVC kẹt, bốn lý do:</p>
<div class="out">— Bốn PVC kẹt Pending, bốn lý do khác nhau —
PVC labflow/kep-1-sai-ten-class: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "lab-locla" nào
      pv-db-w1: class 'lab-local' ≠ 'lab-locla'
      pv-db-w2: class 'lab-local' ≠ 'lab-locla'
      pv-uploads-nfs: class '' ≠ 'lab-locla'
      pv-scratch-hostpath: class 'manual' ≠ 'lab-locla'
PVC labflow/kep-2-xin-qua-to: Pending
    vì: chưa PV nào hợp
      pv-db-w1: class 'lab-local' ≠ ''
      pv-db-w2: class 'lab-local' ≠ ''
      pv-uploads-nfs: PV 50Gi &lt; xin 60Gi
      pv-scratch-hostpath: class 'manual' ≠ ''
PVC labflow/kep-3-doi-rwx-tren-pv-rwo: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "manual" nào
      pv-db-w1: class 'lab-local' ≠ 'manual'
      pv-db-w2: class 'lab-local' ≠ 'manual'
      pv-uploads-nfs: class '' ≠ 'manual'
      pv-scratch-hostpath: PV không có chế độ ReadWriteMany (PV có ReadWriteOnce)
PVC labflow/kep-4-quen-class: Pending
    vì: chưa PV nào hợp
      pv-db-w1: class 'lab-local' ≠ ''
      pv-db-w2: class 'lab-local' ≠ ''
      pv-uploads-nfs: PV không có chế độ ReadWriteOnce (PV có ReadWriteMany)
      pv-scratch-hostpath: class 'manual' ≠ ''</div>
<h4>PVC đã Bound mà pod vẫn kẹt ContainerCreating</h4>
<p>Cây trên chỉ dừng ở PVC Pending. Còn một kiểu kẹt <em>sau</em> khi PVC đã <code>Bound</code>: ghép phiếu xong không có nghĩa là mount được. Triệu chứng: <code>kubectl get pvc</code> báo <code>Bound</code> nhưng <code>kubectl get pod</code> báo <code>ContainerCreating</code> rất lâu. Chẩn đoán: <code>kubectl describe pod &lt;tên&gt;</code> rồi đọc Events ở cuối — sẽ có dòng lỗi mount (đại ý <em>MountVolume.SetUp failed</em>, kèm thông báo của <code>mount</code>). Với PV NFS, hai thủ phạm hay gặp nhất: node thiếu gói NFS client (<code>nfs-common</code> / <code>nfs-utils</code>), hoặc máy chủ NFS chưa export thư mục tới IP của node đó (<code>showmount -e &lt;server&gt;</code> từ node để xem; kiểm tra <code>/etc/exports</code> trên server). Với local PV: thư mục <code>local.path</code> chưa tồn tại trên node. Tức là PVC Pending hỏi "ghép được chưa?", còn pod ContainerCreating hỏi "mount được chưa?" — hai câu hỏi khác nhau, hai chỗ đọc lỗi khác nhau (<code>describe pvc</code> vs <code>describe pod</code>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa PVC đang Pending bằng kubectl edit.</strong> Hầu hết trường <code>spec</code> của PVC (class, accessModes, selector) không sửa được sau khi tạo — apiserver từ chối (trường duy nhất được thiết kế để sửa là <code>resources.requests</code>, để mở rộng, bài 9.3). Cách chữa: <code>kubectl delete pvc</code> rồi tạo lại bằng tệp đã sửa. Hãy thử trên cụm của bạn để thấy câu báo lỗi. Trên PV thì ngược lại: sửa được <code>persistentVolumeReclaimPolicy</code> bằng <code>patch</code> (mục 5).</p></div>
<p>Lệnh dùng trên cụm của bạn (loại lệnh — cần cụm, bài 0.1):</p>
<pre><code class="language-bash">kubectl get pv                                   # PV nào Available / Bound / Released
kubectl get sc                                   # class nào có thật
kubectl -n labflow get pvc
kubectl -n labflow describe pvc kep-1-sai-ten-class   # đọc phần Events ở cuối
kubectl describe pv pv-db-w1                     # xem Status, Claim, Node Affinity, Events</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pv</code> có các cột CAPACITY, ACCESS MODES, RECLAIM POLICY, STATUS, CLAIM, STORAGECLASS; PV chưa ai xin ghi STATUS <code>Available</code> và CLAIM để trống. <code>describe pvc</code> của PVC kẹt có STATUS <code>Pending</code> và ở Events một dòng cảnh báo mà chữ khác nhau tuỳ lý do (không thấy StorageClass, hoặc đang chờ PV tạo tay). <strong>Đạt khi</strong> bạn nói được với từng PVC kẹt: kẹt ở cổng nào của mục 3.</p></div>
<h3>5. Retain và Delete: chọn sai là mất dữ liệu</h3>
<p>Khi PVC bị xoá, <code>persistentVolumeReclaimPolicy</code> của PV quyết định số phận ổ đĩa. Liên tưởng: bạn trả phiếu thuê ngăn kho. <strong>Delete</strong> = nhân viên kho dọn sạch ngăn và dỡ luôn ngăn đó. <strong>Retain</strong> = ngăn bị khoá lại nguyên trạng, đồ vẫn bên trong, chờ quản lý đến xử lý.</p>
<table><thead><tr><th>Chính sách</th><th>Khi PVC bị xoá</th><th>Dùng cho</th></tr></thead><tbody>
<tr><td><code>Retain</code></td><td>PV sang <code>Released</code>, dữ liệu còn nguyên, <strong>chưa</strong> dùng lại được cho PVC khác; admin tự xử lý</td><td>cơ sở dữ liệu, mọi thứ không dựng lại được</td></tr>
<tr><td><code>Delete</code></td><td>với plugin hỗ trợ: xoá cả đối tượng PV lẫn ổ đĩa thật bên ngoài</td><td>cache, dữ liệu dựng lại được</td></tr>
</tbody></table>
<div class="callout ok"><p>Bản cũ <code>Recycle</code> (xoá nội dung bằng <code>rm -rf</code>) đã bị đánh dấu lỗi thời; bài này không dùng. PV tạo <em>động</em> thừa hưởng <code>reclaimPolicy</code> của StorageClass lúc cấp (9.1), còn PV viết tay thì policy nằm ngay trong tệp của PV.</p></div>
<p>Mô phỏng sau dựng một "tai nạn" hay gặp: chạy <code>kubectl delete namespace labflow-data</code>, kéo theo hai PVC. Một PV là <code>Retain</code> (cơ sở dữ liệu), một là <code>Delete</code> (cache). Rồi ta dựng lại PVC trùng tên và xem điều gì xảy ra. Mô phỏng giữ: Retain ⇒ Released, claimRef còn đó, dữ liệu còn; Delete ⇒ PV và ổ biến mất. Nó <em>bỏ qua</em> driver thật và finalizer.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/03-thu-hoi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: Retain → Released (claimRef còn đó, dữ liệu còn), Delete → PV + ổ biến mất. BỎ QUA: provisioner/driver thật, finalizer pv-protection.

Trước: hai PVC trong namespace labflow-data đang Bound
  PV pv-db    Bound     policy=Retain claim=labflow-data/pgdata dữ liệu trên ổ: CÒN
  PV pv-cache Bound     policy=Delete claim=labflow-data/cache dữ liệu trên ổ: CÒN

Sau khi xoá namespace labflow-data (hai PVC bị xoá theo)
  PV pv-db    Released  policy=Retain claim=labflow-data/pgdata dữ liệu trên ổ: CÒN
  pv-cache không còn trong danh sách: PV và ổ đĩa đều bị thu hồi (Delete)

— Dựng lại PVC mới trùng tên pgdata: có nhận lại pv-db không? —
PVC labflow-data/pgdata: Pending
    vì: chưa PV nào hợp
      pv-db: Released — claimRef vẫn trỏ PVC cũ (labflow-data/pgdata)

— Quản trị viên chủ động: (1) chép/kiểm dữ liệu, (2) bỏ claimRef, (3) PV về Available —
PVC labflow-data/pgdata: Bound → pv-db
dữ liệu cũ trên ổ pv-db: CÒN — PVC mới đọc được toàn bộ dữ liệu của chủ cũ (nhớ xoá sạch nếu PVC mới là của đội khác!)</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đừng vội dựng lại PVC</span><span class="lz-d">PV Released vẫn mang claimRef của PVC cũ — PVC mới trùng tên vẫn Pending</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giữ bản sao</span><span class="lz-d">chép/kiểm dữ liệu trên ổ trước khi đụng vào PV</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cho PV dùng lại</span><span class="lz-d">cách tài liệu nêu: xoá PV rồi tạo PV mới cùng định nghĩa ổ; cách tắt hay dùng: bỏ <code>claimRef</code></span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dọn nếu đổi chủ</span><span class="lz-d">PV sang đội khác thì xoá sạch dữ liệu cũ trước, không thì chủ mới đọc được dữ liệu chủ cũ</span></div>
</div>
<p>Tài liệu mô tả cách chính thống cho Retain: xoá PV, tự dọn dữ liệu trên ổ, rồi muốn dùng lại cùng ổ thì <em>tạo PV mới</em> với cùng định nghĩa nguồn. Cách "bỏ <code>claimRef</code>" là lối tắt phổ biến trong thực tế; nó nhanh nhưng đừng quên bước 4. Phép vá đúng lệnh bạn sẽ gõ, chạy bằng <strong>kubectl client thật v1.34.1</strong> với <code>--local</code> (vá lên tệp, không cần cụm). Hai ví dụ: đổi policy một PV, và bỏ claimRef của một PV Released (tệp <code>pv-released.yaml</code>):</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/06-kubectl-local.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1

$ kubectl patch --local -f chay/cka-9-2-pv-thu-cong/pv-uploads-nfs.yaml -p {"spec":{"persistentVolumeReclaimPolicy":"Delete"}} -o yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-uploads-nfs
spec:
  accessModes:
  - ReadWriteMany
  capacity:
    storage: 50Gi
  mountOptions:
  - nfsvers=4.1
  nfs:
    path: /exports/labflow-uploads
    server: 192.0.2.10
  persistentVolumeReclaimPolicy: Delete
  volumeMode: Filesystem

$ kubectl patch --local -f chay/cka-9-2-pv-thu-cong/pv-released.yaml -p {"spec":{"claimRef":null}} -o yaml
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-db-w1
spec:
  accessModes:
  - ReadWriteOnce
  capacity:
    storage: 20Gi
  local:
    path: /mnt/disks/labflow-db
  nodeAffinity:
    required:
      nodeSelectorTerms:
      - matchExpressions:
        - key: kubernetes.io/hostname
          operator: In
          values:
          - w1
  persistentVolumeReclaimPolicy: Retain
  storageClassName: lab-local
status:
  phase: Released
</div>
<div class="callout ok"><p><strong>Vì sao xoá PV <code>Retain</code> mà dữ liệu vẫn còn?</strong> Một PV chỉ là "tấm phiếu" lưu trong etcd, trỏ tới ổ thật; xoá PV là xé tấm phiếu, <em>không</em> đụng tới ổ. Với <code>Retain</code> và PV viết tay (không có provisioner nào đứng ra dọn), thư mục <code>/mnt/disks/labflow-db</code> trên node <code>w1</code> vẫn nguyên với mọi tệp bên trong. Vì thế "xoá PV rồi tạo PV mới" là an toàn cho dữ liệu — nhưng PV mới phải khai <strong>đúng cùng <code>local.path</code> và đúng cùng <code>nodeAffinity</code></strong> (ở đây node <code>w1</code>). Nếu bạn viết lại thiếu <code>nodeAffinity</code> thì apiserver từ chối PV <code>local</code>; nếu ghi nhầm sang node khác, PV vẫn tạo được nhưng pod sẽ chạy ở node đó và thấy một thư mục <em>trống</em> (hoặc không có) — nhìn như "mất dữ liệu" trong khi dữ liệu vẫn nằm yên ở <code>w1</code>. Cách "bỏ <code>claimRef</code>" tránh được rủi ro này vì không viết lại gì.</p></div>
<p>Trên PV thật bạn bỏ <code>--local -f tệp</code> và ghi tên PV: <code>kubectl patch pv &lt;tên&gt; -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'</code> (đúng lệnh của trang <a href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">Change the Reclaim Policy of a PersistentVolume</a>). <strong>Thói quen sống còn:</strong> mọi PV chứa dữ liệu không dựng lại được phải ở <code>Retain</code> <em>trước</em> ngày đầu dùng — đổi <code>Delete</code> thành <code>Retain</code> sau khi đã lỡ xoá PVC thì muộn.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Retain nên đã an toàn".</strong> Retain chỉ giữ ổ đĩa <em>khỏi bị cụm xoá</em>. Nó không sao lưu (ổ hỏng là mất), không chặn ai đó <code>kubectl delete pv</code> rồi xoá thư mục thủ công, và không báo ai biết PV đang nằm Released (hãy cảnh báo trên số PV Released lâu ngày, chương 10). Ngoài ra, mặc định của PV tạo động từ class không ghi <code>reclaimPolicy</code> là <code>Delete</code> (9.1) — nên "quên ghi" ở class là cách mất dữ liệu phổ biến nhất.</p></div>
<p><strong>PV Delete mà plugin không biết xoá thì sao?</strong> Tài liệu chỉ nói Delete áp dụng cho "plugin hỗ trợ Delete", và phase <code>Failed</code> nghĩa là thu hồi tự động thất bại. Với PV <code>local</code> hay <code>hostPath</code> tự viết, mình <em>không</em> khẳng định kết cục ở đây (xem "Chưa chắc" trong ghi chú soạn): hãy tự thử ở phần Thực hành, chạy <code>kubectl describe pv</code> và đọc Events.</p>
<p>Một cơ chế an toàn nhỏ nhưng quan trọng: PVC đang được pod dùng có finalizer <code>kubernetes.io/pvc-protection</code>, PV có <code>kubernetes.io/pv-protection</code>. Xoá PVC đang dùng sẽ nằm <code>Terminating</code> cho tới khi pod biến mất — bạn sẽ thấy điều này ở mục 9.</p>
<h3>6. Chế độ truy cập: ReadWriteOnce, ReadWriteMany, ReadWriteOncePod</h3>
<p><code>accessModes</code> trả lời: <em>ai được gắn ổ này cùng lúc, và gắn để làm gì</em>. Liên tưởng: một chìa khoá phòng họp — "một người cầm", "mọi người trong cùng một toà", hay "mọi toà". Bốn chế độ (định nghĩa theo trang Persistent Volumes):</p>
<table><thead><tr><th>Chế độ</th><th>Viết tắt</th><th>Nghĩa</th><th>Ví dụ hợp</th></tr></thead><tbody>
<tr><td><code>ReadWriteOnce</code></td><td>RWO</td><td>đọc-ghi bởi <strong>một node</strong>. Nhiều pod <em>cùng node</em> vẫn có thể dùng chung</td><td>đĩa khối cho một DB</td></tr>
<tr><td><code>ReadOnlyMany</code></td><td>ROX</td><td>chỉ đọc bởi nhiều node</td><td>dữ liệu tham chiếu, mô hình</td></tr>
<tr><td><code>ReadWriteMany</code></td><td>RWX</td><td>đọc-ghi bởi nhiều node</td><td>NFS cho thư mục tải lên dùng chung</td></tr>
<tr><td><code>ReadWriteOncePod</code></td><td>RWOP</td><td>đọc-ghi bởi <strong>đúng một pod</strong> trong cả cụm; chỉ với volume CSI (xuất hiện ở 1.22 dạng alpha, GA từ 1.29; cụm 1.34 của khoá dùng được — đề thi hay tài liệu cũ có thể ghi khác)</td><td>"chỉ một người ghi", vd bộ ghi duy nhất</td></tr>
</tbody></table>
<p>Hai hiểu lầm cần dập ngay:</p>
<ul>
<li><strong>RWO không có nghĩa "một pod".</strong> Nó là <em>một node</em>. Hai replica của cùng một Deployment trên cùng một node có thể ghi chung một ổ RWO. Chỉ RWOP mới là "một pod".</li>
<li><strong>Access mode là lời khai khả năng của PV, không phải hàng rào vạn năng.</strong> Tài liệu nói rõ chế độ truy cập không tự bảo vệ ghi sau khi đã mount. Ai chặn hiệu quả tuỳ loại ổ: đĩa gắn theo node (kiểu đĩa đám mây) bị chặn ở bước gắn đĩa — pod thứ hai ở node khác kẹt <code>ContainerCreating</code> với lỗi <em>Multi-Attach</em>; RWOP bị scheduler chặn từ đầu; còn NFS thì kho tệp tự quyết, Kubernetes không đứng giữa chặn. Lý do ghép PVC–PV vẫn dùng mode: để PVC xin RWX thì không dính PV chỉ RWO.</li>
</ul>
<p>Mô phỏng dưới đây dùng tệp <code>pods-access.yaml</code> (hai PV kiểu CSI giả, vì RWOP chỉ có với CSI): hai pod <code>app-1</code>/<code>app-2</code> dùng chung PVC RWO nhưng bị ép ở hai node khác nhau; hai pod <code>solo-1</code>/<code>solo-2</code> dùng chung PVC RWOP. Mô phỏng giữ: RWOP do scheduler chặn pod thứ hai; RWO "một node" ép ở bước gắn đĩa. Nó <em>bỏ qua</em> attach/detach controller và kubelet thật.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/04-che-do-truy-cap.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: RWOP do scheduler chặn pod thứ hai (VolumeRestrictions); RWO là "một NODE", ép ở bước gắn đĩa (Multi-Attach). BỎ QUA: attach/detach controller thật, kubelet.

PVC labflow/data-rwo: Bound → pv-block-1
PVC labflow/data-rwop: Bound → pv-block-2

labflow/app-1: Running trên w1
labflow/app-2: xếp lên w2 nhưng ContainerCreating — Multi-Attach: pv-block-1 đang gắn ở node w1
labflow/solo-1: Running trên w1
labflow/solo-2: Pending (scheduler) — w1: PVC data-rwop (ReadWriteOncePod) đang được pod khác dùng; w2: PVC data-rwop (ReadWriteOncePod) đang được pod khác dùng</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dùng RWO cho Deployment nhiều replica rồi rolling update.</strong> Rolling update tạo pod mới <em>trước</em> khi xoá pod cũ (bài kubernetes về Deployment). Nếu pod mới được xếp sang node khác mà ổ RWO vẫn gắn ở node cũ, pod mới kẹt <code>ContainerCreating</code> (Multi-Attach) cho tới khi pod cũ chết. Với ứng dụng có trạng thái dùng <code>strategy: Recreate</code> hoặc StatefulSet; nhu cầu "nhiều replica cùng ghi" thì cần RWX hoặc dữ liệu ở dịch vụ ngoài (CSDL, R2).</p></div>
<p>Loại ổ nào hỗ trợ chế độ nào có bảng riêng trong trang Persistent Volumes — hãy tra bảng đó khi chọn, đừng đoán. Quy tắc nhớ: đĩa khối thường chỉ RWO; hệ tệp mạng như NFS thường RWX.</p>
<h3>7. hostPath và local PV: hai cách dùng đĩa của node, một cách an toàn hơn</h3>
<p>Cả hai đều trỏ vào một thư mục <em>trên đĩa của node</em>. Khác nhau ở chỗ cụm có <em>biết</em> thư mục đó nằm ở node nào không. Liên tưởng: <code>hostPath</code> là "đồ để ở một ngăn tủ trong phòng 3, nhưng tờ phiếu chỉ ghi <em>tủ số 5</em>" — đổi phòng thì tủ số 5 là tủ khác. <code>local</code> PV là "tờ phiếu ghi rõ <em>phòng 3, tủ số 5</em>" — cụm biết phải xếp pod vào phòng 3.</p>
<table><thead><tr><th></th><th><code>hostPath</code></th><th><code>local</code> PV</th></tr></thead><tbody>
<tr><td>Cụm biết node nào?</td><td>Không — PV không có <code>nodeAffinity</code></td><td>Có — <code>nodeAffinity</code> <strong>bắt buộc</strong></td></tr>
<tr><td>Pod tạo lại ở node khác</td><td>chạy được, thấy thư mục <em>rỗng/khác</em> ⇒ tưởng mất dữ liệu</td><td>Pending ("volume node affinity conflict") tới khi node cũ về</td></tr>
<tr><td>Cách dùng chính thống</td><td>thử nghiệm một node; tài liệu bảo dùng <code>local</code> thay vào</td><td>đĩa NVMe/SSD cục bộ cho DB; luôn kèm class <code>no-provisioner</code> + <code>WaitForFirstConsumer</code></td></tr>
<tr><td>Rủi ro bảo mật</td><td>tài liệu: "nhiều rủi ro bảo mật, nếu tránh được hãy tránh"</td><td>thấp hơn: PV do admin tạo, đường dẫn cố định</td></tr>
</tbody></table>
<p>Mô phỏng: node chạy pod chết (NotReady), pod được tạo lại. Phần A dùng <code>pv-scratch-hostpath.yaml</code> (không nodeAffinity), phần B dùng <code>pv-db-w1.yaml</code> + <code>pv-db-w2.yaml</code> (local). Mỗi node có thư mục riêng; mô phỏng <em>bỏ qua</em> kubelet và dung lượng.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/05-local-vs-hostpath.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/
Giữ: scheduler lọc node theo nodeAffinity của PV (lỗi "volume node affinity conflict"). Mỗi node có thư mục riêng — đó là bản chất của hostPath/local. BỎ QUA: kubelet, dung lượng.

=== A. hostPath PV: không nodeAffinity ===
pod scratch-writer chạy trên w1, ghi hello.txt vào /scratch → thư mục thật nằm ở w1
node w1 NotReady, pod bị tạo lại
pod mới chạy trên w2; ls /scratch → (trống)  ← PV vẫn "Bound", dữ liệu thì ở node kia

=== B. local PV: có nodeAffinity ===
postgres-0 chạy trên w1, PVC pgdata → pv-db-w1
node w1 NotReady, pod bị tạo lại
pod mới: Pending
    w1: NotReady
    w2: volume node affinity conflict (pv-db-w1)
→ pod không tự nhảy sang node có thư mục rỗng; đổi lại, DB dừng tới khi w1 về (hoặc bạn khôi phục từ bản sao lưu)</div>
<p>Ba quy tắc khi dùng <code>local</code> (trang Volumes, mục <em>local</em>):</p>
<ol>
<li><strong>Phải có <code>nodeAffinity</code></strong> trong PV — để scheduler biết xếp pod về đúng node (tệp <code>pv-db-w1.yaml</code> ở mục 2).</li>
<li><strong>Không có cấp phát động</strong> — bạn tạo thư mục (hoặc gắn đĩa/phân vùng) và viết PV. Dự án con <em>local static provisioner</em> của cộng đồng có thể tự sinh PV từ các điểm gắn đĩa trên node, nhưng nó không nằm trong Kubernetes lõi; xem trang của dự án nếu công ty bạn dùng.</li>
<li><strong>Class <code>kubernetes.io/no-provisioner</code> + <code>volumeBindingMode: WaitForFirstConsumer</code></strong> — tài liệu khuyến nghị đúng cấu hình này (tệp <code>storageclass-local.yaml</code>). Lý do: nếu gắn ngay (Immediate), PVC có thể bị gắn vào PV ở node mà pod không được phép chạy, và pod kẹt vĩnh viễn.</li>
</ol>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: lab-local
provisioner: kubernetes.io/no-provisioner
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p>Hệ quả vận hành: <strong>local PV phụ thuộc sức khoẻ của một node</strong>. Tài liệu nói rõ: node hỏng thì volume không truy cập được và pod dùng nó không chạy được; ứng dụng phải chịu được việc kém sẵn sàng đó và cả khả năng mất dữ liệu tuỳ độ bền của đĩa. Vì thế DB trên local PV cần bản sao (replica) ở node khác và sao lưu — hoặc chấp nhận dừng khi node hỏng (liên hệ <code>drain</code>, bài 3.3: <code>kubectl drain</code> một node có local PV sẽ làm pod DB không có chỗ chạy lại).</p>
<div class="callout warn"><p><strong>Dung lượng của local PV:</strong> con số <code>capacity</code> chắc chắn dùng để ghép PVC với PV. Việc cụm có <em>ép</em> pod không ghi quá số đó hay không thì trang tài liệu mình đọc <em>không nói</em>; mình không khẳng định. Về mặt logic, nếu thư mục nằm chung đĩa với hệ điều hành và log của node thì nhiều ứng dụng cùng chia một đĩa — một pod ghi tràn có thể làm đầy đĩa của node. Hãy dành riêng đĩa/phân vùng cho local PV quan trọng và tự thử xem (mục Thực hành).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thử hostPath trên kind rồi tìm tệp trên máy Mac.</strong> Mỗi node của kind là một <em>container Docker</em>; <code>hostPath</code> trỏ vào hệ tệp của container node đó, không phải máy Mac/Windows của bạn. Muốn thấy tệp: <code>docker exec &lt;tên-node&gt; cat /mnt/labflow-scratch/hello.txt</code>. Trên cụm 3 máy ảo thì dùng <code>ssh</code> vào đúng node.</p></div>
<h3>8. Góc kẻ xấu và sự cố: cơ chế nào chặn được, cơ chế nào không</h3>
<p>Các kịch bản dưới đây suy ra từ chính tài liệu (hostPath, claimRef, vòng đời PV) — mình không gắn chúng vào một công ty cụ thể. Danh mục thật của các vụ sập cụm có ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>; mình <em>không</em> trích một vụ lưu trữ cụ thể nào ở đây vì không đọc được bài gốc của nó lúc soạn.</p>
<table><thead><tr><th>Kịch bản</th><th>Điều gì xảy ra</th><th>Chặn được không</th></tr></thead><tbody>
<tr><td>Pod mount <code>hostPath: /</code> hoặc thư mục nhạy cảm của node</td><td>đọc/ghi file của node: thông tin xác thực của kubelet, dữ liệu pod khác; từ đó leo thang</td><td><strong>Chặn được:</strong> Pod Security Standards mức Baseline cấm volume hostPath; quyền tạo pod/PV phải hẹp (RBAC 5.4). Kèm cảnh báo của tài liệu hostPath</td></tr>
<tr><td>PV "Available" không có <code>claimRef</code>, đủ chế độ + dung lượng</td><td>PV là cấp cụm: PVC ở <em>bất kỳ</em> namespace nào khớp cổng 1–4 đều có thể xin và nhận nó (kể cả đội khác)</td><td><strong>Chặn được:</strong> điền <code>claimRef</code> cho PV quan trọng; dùng class riêng; quota theo class (8.1, 9.1)</td></tr>
<tr><td>PV Released chuyển cho đội khác không dọn</td><td>chủ mới mount và đọc dữ liệu cũ (mật khẩu, dữ liệu khách)</td><td><strong>Chỉ quy trình chặn được:</strong> runbook có bước xoá sạch + người duyệt. Kubernetes không tự làm</td></tr>
<tr><td>Xoá namespace, PV là Delete</td><td>PVC bị xoá theo ⇒ PV và ổ thật mất (mục 5)</td><td><strong>Chặn một phần:</strong> Retain + sao lưu + RBAC không cho xoá namespace prod</td></tr>
<tr><td>Sao lưu etcd rồi tưởng đã sao lưu dữ liệu ổ đĩa</td><td>etcd giữ <em>đối tượng</em> PV/PVC (tờ phiếu), không giữ <em>nội dung</em> ổ đĩa. Khôi phục etcd mà ổ đã mất ⇒ phiếu còn, đồ thì không</td><td><strong>Chặn được:</strong> sao lưu dữ liệu riêng — snapshot volume (9.3) hoặc sao lưu mức ứng dụng (<code>pg_dump</code>…), cộng sao lưu etcd (4.2)</td></tr>
</tbody></table>
<div class="note-ct"><p><strong>Sự cố thật của cuongthai.com (18/08/2026):</strong> một lần deploy chết giữa chừng vì <code>no space left on device</code> — đĩa VPS tụt còn 1,8 GB khi build Next.js; trước đó cache build từng phình 7,6 GB <em>trên chính đĩa chứa PostgreSQL</em>. Đó đúng là rủi ro của "thư mục trên đĩa chung" mà local PV và hostPath cũng mang: nhiều việc chia một đĩa, việc nào ghi tràn cũng giết việc còn lại. Cách phòng của cuongthai.com (build ở máy nhà, job dọn đĩa hằng tuần) khớp với cách phòng trên cụm: dành riêng đĩa cho dữ liệu sống còn, đừng build/ghi rác trên đó.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ quyền tạo PV là quyền "vô hại" vì PV không chạy mã.</strong> PV <code>hostPath</code> do ai đó tạo cho phép một pod sau này mount đường dẫn đó của node. Quyền tạo PV là quyền cấp cụm — chỉ vài quản trị viên nên có (đây là suy ra từ thiết kế; hãy kiểm bằng <code>kubectl auth can-i create persistentvolumes --as=&lt;người dùng&gt;</code> trên cụm bạn).</p></div>
<h3>9. Chạy thử từng bước trên cụm của bạn</h3>
<div class="callout ok"><p>Cần cụm dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> (3 máy ảo, hoặc cụm kind cho bài nhanh). Các lệnh dưới là <strong>lệnh cho bạn gõ</strong>, máy soạn không có cụm nên không có output. Tệp YAML nằm trong <code>chay/cka-9-2-pv-thu-cong/</code>; chạy lệnh <code>kubectl</code> đứng ở thư mục chứa các tệp đó. Tên node trong <code>pv-db-w1.yaml</code> là <code>w1</code>: nếu <code>kubectl get nodes</code> của bạn cho tên khác (kind: <code>kind-worker</code>…) thì sửa dòng <code>- w1</code> thành tên đó, và <code>w2</code> tương tự.</p></div>
<p><strong>Bước 1 — tạo thư mục thật trên node, tạo namespace và Secret</strong></p>
<pre><code class="language-bash"># cụm 3 máy ảo:
ssh w1 'sudo mkdir -p /mnt/disks/labflow-db'
ssh w2 'sudo mkdir -p /mnt/disks/labflow-db'
# hoặc cụm kind (đổi tên container cho đúng với docker ps):
# docker exec kind-worker  mkdir -p /mnt/disks/labflow-db
# docker exec kind-worker2 mkdir -p /mnt/disks/labflow-db

kubectl create namespace labflow-data
kubectl create namespace labflow
kubectl -n labflow-data create secret generic labflow-pg --from-literal=password="$(openssl rand -hex 12)"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai lệnh <code>create namespace</code> in <code>namespace/… created</code>, lệnh secret in <code>secret/labflow-pg created</code>. <strong>Đạt khi</strong> <code>kubectl get ns labflow labflow-data</code> liệt kê cả hai.</p></div>
<p><strong>Bước 2 — tạo class, hai PV local và PVC; PVC phải Pending</strong></p>
<pre><code class="language-bash">kubectl apply -f storageclass-local.yaml -f pv-db-w1.yaml -f pv-db-w2.yaml -f pvc-pgdata.yaml
kubectl get sc lab-local
kubectl get pv
kubectl -n labflow-data get pvc pgdata
kubectl -n labflow-data describe pvc pgdata | tail -5</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get pv</code> có hai PV <code>pv-db-w1</code> (20Gi) và <code>pv-db-w2</code> (10Gi), ACCESS MODES <code>RWO</code>, RECLAIM POLICY <code>Retain</code>, STATUS <code>Available</code>, STORAGECLASS <code>lab-local</code>. PVC <code>pgdata</code>: STATUS <code>Pending</code>, và ở Events có một dòng nói đại ý đang chờ consumer đầu tiên (WaitForFirstConsumer). <strong>Đạt khi</strong> bạn giải thích được vì sao Pending ở đây là đúng (mục 4).</p></div>
<p><strong>Bước 3 — chạy pod PostgreSQL, ghi một dòng dữ liệu</strong></p>
<pre><code class="language-bash">kubectl apply -f pod-postgres.yaml
kubectl -n labflow-data wait --for=condition=Ready pod/postgres-0 --timeout=180s
kubectl -n labflow-data get pod postgres-0 -o wide
kubectl -n labflow-data get pvc pgdata
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "create table ghi_chu(id int, nd text); insert into ghi_chu values (1, 'con song');"
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "select * from ghi_chu;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> pod <code>Running</code>, cột NODE là node có PV 20Gi (<code>w1</code> hoặc tên bạn đã sửa); PVC <code>pgdata</code> chuyển <code>Bound</code> với VOLUME <code>pv-db-w1</code> — không phải <code>pv-db-w2</code>, vì 10Gi nhỏ hơn 15Gi xin. Lệnh <code>select</code> in một dòng <code>1 | con song</code>. <strong>Đạt khi</strong> thấy đủ ba điều đó. Nếu pod kẹt <code>ContainerCreating</code> hoặc <code>CrashLoopBackOff</code>, xem <code>kubectl -n labflow-data describe pod postgres-0</code> và <code>logs</code> (bài 10.1).</p></div>
<p><strong>Bước 4 — "xoá nhầm" PVC và quan sát Released</strong></p>
<pre><code class="language-bash">kubectl -n labflow-data delete pvc pgdata --wait=false
kubectl -n labflow-data get pvc pgdata        # chưa mất ngay vì pod còn dùng
kubectl -n labflow-data delete pod postgres-0
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau lệnh đầu, <code>get pvc</code> vẫn còn <code>pgdata</code> với STATUS <code>Terminating</code> (finalizer bảo vệ PVC đang được pod dùng, mục 5). Sau khi pod bị xoá, PVC biến mất và <code>get pv</code> cho <code>pv-db-w1</code> STATUS <code>Released</code>, cột CLAIM ghi <code>labflow-data/pgdata</code>. Thư mục <code>/mnt/disks/labflow-db</code> trên node vẫn còn dữ liệu. <strong>Đạt khi</strong> thấy cả <code>Terminating</code> rồi <code>Released</code>.</p></div>
<p><strong>Bước 5 — dựng lại PVC (Pending), rồi cứu dữ liệu</strong></p>
<pre><code class="language-bash">kubectl apply -f pvc-pgdata.yaml
kubectl apply -f pod-postgres.yaml
kubectl -n labflow-data get pod/postgres-0 pvc/pgdata    # pod sẽ kẹt Pending: không PV nào dùng được
kubectl -n labflow-data describe pod postgres-0 | tail -6

# bỏ claimRef của PV Released (lối tắt phổ biến; cách tài liệu: xoá PV rồi tạo lại cùng định nghĩa)
kubectl patch pv pv-db-w1 -p '{"spec":{"claimRef":null}}'
kubectl get pv pv-db-w1
kubectl -n labflow-data wait --for=condition=Ready pod/postgres-0 --timeout=180s
kubectl -n labflow-data exec postgres-0 -- psql -U postgres -c "select * from ghi_chu;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ngay sau khi apply, PVC vẫn <code>Pending</code> và pod <code>postgres-0</code> <code>Pending</code> (<code>describe pod</code>: scheduler than về PVC chưa gắn hoặc không PV hợp). Sau <code>patch</code>, <code>pv-db-w1</code> về <code>Available</code>; chờ ít giây, PVC thành <code>Bound</code>, pod <code>Running</code>, và <code>select</code> vẫn in <code>1 | con song</code> — dữ liệu sống sót. Nếu thứ tự lệnh làm pod lỡ nhịp, <code>kubectl -n labflow-data delete pod postgres-0</code> rồi <code>apply</code> lại. <strong>Đạt khi</strong> dòng dữ liệu cũ còn nguyên.</p></div>
<p><strong>Bước 6 — hostPath: dữ liệu nằm ở node nào?</strong></p>
<pre><code class="language-bash">kubectl apply -f pv-scratch-hostpath.yaml -f pvc-scratch.yaml -f pod-scratch.yaml
kubectl -n labflow get pvc scratch
kubectl -n labflow get pod scratch-writer -o wide     # ghi lại cột NODE
# cụm 3 máy ảo (thay w1 bằng node ở cột NODE):
ssh w1 cat /mnt/labflow-scratch/hello.txt
# hoặc cụm kind:
# docker exec &lt;tên-node-ở-cột-NODE&gt; cat /mnt/labflow-scratch/hello.txt</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> PVC <code>scratch</code> <code>Bound</code> vào <code>pv-scratch-hostpath</code>; pod chạy ở một node; tệp <code>hello.txt</code> chứa một dòng ngày giờ nằm trên <em>đúng node đó</em> (và không có trên node kia, không có trên máy Mac của bạn). <strong>Đạt khi</strong> bạn tìm được tệp ở node và chắc rằng node khác không có.</p></div>
<p><strong>Dọn dẹp</strong></p>
<pre><code class="language-bash">kubectl delete -f pod-scratch.yaml -f pvc-scratch.yaml -f pod-postgres.yaml -f pvc-pgdata.yaml --ignore-not-found
kubectl delete pv pv-db-w1 pv-db-w2 pv-scratch-hostpath
kubectl delete sc lab-local
# thư mục trên node KHÔNG tự mất — xoá tay nếu muốn: ssh w1 'sudo rm -rf /mnt/disks/labflow-db /mnt/labflow-scratch'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> từng lệnh in <code>… deleted</code>. Lưu ý: xoá PV Retain <em>không</em> xoá dữ liệu trên node — đó chính là ý nghĩa của Retain. <strong>Đạt khi</strong> <code>kubectl get pv</code> không còn PV của bài.</p></div>
<h3>10. Với cuongthai.com thì việc này đang làm thế nào — và khi nào mới đáng dùng PV</h3>
<p>cuongthai.com chạy PostgreSQL trong Docker Compose trên <em>một</em> VPS: dữ liệu nằm trên đĩa của chính VPS đó, đúng nghĩa "ổ đĩa gắn cứng vào một máy" — gần với local PV nhất. Không có hai máy tranh một ổ, không có đội nào xin ổ, nên <strong>không cần PV, không cần access mode, không cần reclaim policy</strong>: sao lưu PostgreSQL bằng các cách đã học (xem <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">docker 7.5 — Sao lưu, khôi phục, di chuyển</a>) là đủ và đơn giản hơn nhiều. Tương đương gần nhất với "Retain": volume của Compose không tự xoá khi bạn <code>docker compose down</code> (chỉ mất khi bạn thêm cờ xoá volume — cẩn thận cờ đó).</p>
<p>Khi nào mới đáng? Khi có <em>nhiều máy</em> và workload phải <em>tự chuyển máy</em> khi một máy hỏng; khi nhiều đội dùng chung hạ tầng lưu trữ và cần quota + cách ly; khi khách hàng đã có sẵn kho NFS/SAN phải nối vào. Còn nếu chỉ một máy và một DB, thêm lớp PV chỉ thêm chỗ hỏng.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host (ngân hàng, viễn thông — nói định tính):</strong> kho NFS/SAN thường do đội hạ tầng hoặc khách hàng quản lý; đội cụm nhận một danh sách export và viết PV <em>trong Git</em> (cùng tệp cấu hình kubeadm), mỗi thay đổi qua change request. Dữ liệu sống còn luôn <code>Retain</code>.</li>
<li><strong>Local PV</strong> chỉ cho dữ liệu chịu được mất một node (có replica ở node khác) hoặc cần tốc độ đĩa cục bộ; đĩa/phân vùng riêng cho mỗi PV; cảnh báo khi đĩa node đầy. Có node hỏng thì có runbook: khôi phục từ replica hoặc sao lưu, không "kéo PV sang node khác".</li>
<li><strong>Vòng đời PV Released:</strong> có quy trình — ai xác nhận dữ liệu đã được chép, ai xoá sạch, ai đưa PV về Available; cảnh báo PV Released quá vài ngày. Đổi chủ là phải xoá sạch.</li>
<li><strong>Sao lưu dữ liệu</strong> tách khỏi sao lưu etcd, và <em>diễn tập khôi phục</em> định kỳ trên cụm thử (bài 9.3 và 4.5).</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, còn đội vẫn lo StorageClass, quota theo class, reclaim policy và sao lưu. PV tay ít gặp hơn, nhưng PV tạo động vẫn có thể được chuyển sang <code>Retain</code> bằng <code>patch</code> như mục 5.</li>
<li><strong>Intern DevOps tuần đầu ở dự án:</strong> thường được giao đọc <code>kubectl get pv,pvc -A</code>, tìm PVC Pending hoặc PV Released và báo lại — chưa ai giao bạn xoá PV. Biết phân biệt "Pending bình thường" với "Pending có lỗi" là điểm cộng lớn.</li>
</ul>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Retain khác Delete thế nào?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> khi PVC bị xoá, Retain giữ PV (sang Released) và dữ liệu, chờ admin xử lý; Delete xoá PV và ổ thật (với plugin hỗ trợ). Dữ liệu không dựng lại được thì Retain.</li>
<li><em>Đào sâu:</em> PV Released có dùng ngay cho PVC mới được không? — Không; claimRef còn trỏ PVC cũ, và dữ liệu cũ còn trên ổ.</li>
<li><em>Lỗi hay gặp:</em> nghĩ Retain là sao lưu.</li>
</ul>
<p><strong>Cấp fresher — "PVC của em Pending, em làm gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>describe pvc</code> đọc Events; kiểm class có tồn tại, class có WaitForFirstConsumer thì cần pod trước; <code>get pv</code> xem có PV Available cùng class, đủ chế độ và dung lượng không.</li>
<li><em>Đào sâu:</em> vì sao "Pending" lúc chưa có pod lại không phải lỗi?</li>
<li><em>Lỗi hay gặp:</em> xoá rồi tạo lại PVC mà không đọc Events; hoặc <code>kubectl edit</code> PVC.</li>
</ul>
<p><strong>Cấp 1–2 năm — "RWO và RWOP khác nhau thế nào? Vì sao rolling update có thể kẹt?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> RWO = một node (nhiều pod cùng node vẫn dùng chung); RWOP = đúng một pod trong cụm, chỉ CSI. Rolling update tạo pod mới trước khi xoá pod cũ; nếu pod mới ở node khác mà đĩa RWO còn gắn ở node cũ thì pod mới kẹt (Multi-Attach).</li>
<li><em>Đào sâu:</em> ai ép access mode — Kubernetes hay ổ đĩa?</li>
<li><em>Lỗi hay gặp:</em> nói "RWO là một pod".</li>
</ul>
<p><strong>Cấp 3+ năm — "Cụm tự host cần một PostgreSQL bền vững: local PV, NFS hay CSI?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> tuỳ yêu cầu: CSDL cần độ trễ thấp ⇒ local (kèm replica + sao lưu + chấp nhận node hỏng là phải khôi phục); NFS tiện nhưng độ trễ và khoá tệp là rủi ro với CSDL, hợp thư mục dùng chung; driver CSI (SAN/Ceph…) cho cấp phát động và snapshot. Dù chọn gì: Retain, sao lưu tách riêng và diễn tập khôi phục.</li>
<li><em>Đào sâu:</em> nâng cấp node/drain ảnh hưởng gì với local PV? — pod DB không có chỗ chạy lại cho tới khi node về.</li>
<li><em>Lỗi hay gặp:</em> chọn theo "cái nào dễ cấu hình" mà bỏ qua sao lưu và kịch bản node chết.</li>
</ul>
<h3>13. Tác vụ kiểu đề thi CKA (bài luyện tự soạn, không phải đề thi thật)</h3>
<div class="callout warn"><p><strong>Đề (gợi ý 8 phút):</strong> áp <code>de-luyen-truoc.yaml</code> (tạo trước namespace <code>labflow-data</code>). PVC <code>report-data</code> ở namespace <code>labflow-data</code> đang Pending. (1) Đảm bảo dữ liệu trên <code>pv-report</code> <em>không mất</em> kể cả khi PVC bị xoá. (2) Làm cho <code>report-data</code> Bound vào <code>pv-report</code>, giữ nguyên PV và StorageClass <code>slow</code>. (3) Xác nhận bằng lệnh.</p></div>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: slow
provisioner: kubernetes.io/no-provisioner
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-report
spec:
  capacity:
    storage: 20Gi
  accessModes:
    - ReadWriteOnce
  persistentVolumeReclaimPolicy: Delete
  storageClassName: slow
  hostPath:
    path: /mnt/report
    type: DirectoryOrCreate
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: report-data
  namespace: labflow-data
spec:
  storageClassName: slwo
  accessModes:
    - ReadWriteMany
  resources:
    requests:
      storage: 15Gi</code></pre>
<p>Lời giải: <strong>vá policy trước</strong> (an toàn dữ liệu đi trước mọi thứ), rồi vì PVC không sửa được nên xoá và tạo lại. Tệp <code>de-luyen-loi-giai.yaml</code> chứa PVC đã sửa — class <code>slow</code>, chế độ <code>ReadWriteOnce</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: report-data
  namespace: labflow-data
spec:
  storageClassName: slow
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 15Gi</code></pre>
<pre><code class="language-bash">kubectl create namespace labflow-data
kubectl apply -f de-luyen-truoc.yaml
kubectl -n labflow-data describe pvc report-data | tail -4     # đọc lý do

kubectl patch pv pv-report -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl -n labflow-data delete pvc report-data
kubectl apply -f de-luyen-loi-giai.yaml

kubectl -n labflow-data get pvc report-data
kubectl get pv pv-report -o jsonpath='{.spec.persistentVolumeReclaimPolicy}{" "}{.status.phase}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trước khi sửa, <code>describe pvc</code> có STATUS <code>Pending</code> và một cảnh báo ở Events (tên class <code>slwo</code> không có). Sau khi sửa: <code>get pvc</code> cho STATUS <code>Bound</code>, VOLUME <code>pv-report</code>; lệnh <code>jsonpath</code> in <code>Retain Bound</code>. <strong>Đạt khi</strong> hai giá trị đó đúng và <code>kubectl get pv pv-report</code> vẫn là PV cũ (không bị tạo lại).</p></div>
<p>Bộ mô phỏng của bài đọc cùng hai tệp và chạy ba trạng thái: trước, giữa (mới sửa class, còn quên chế độ truy cập) và sau lời giải. Lưu ý: ở trạng thái "giữa" mô phỏng nói được <em>đúng PV nào bị loại vì gì</em>; cụm thật thì bạn phải tự so như mục 4.</p>
<pre><code class="language-bash">node chay/cka-9-2-pv-thu-cong/07-de-luyen.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

— TRƯỚC (de-luyen-truoc.yaml) —
PVC labflow-data/report-data: Pending
    vì: chưa PV nào hợp — và không có đối tượng StorageClass "slwo" nào
      pv-report: class 'slow' ≠ 'slwo'
PV  pv-report: Available

— GIỮA: mới sửa tên class (slwo → slow), quên chế độ truy cập —
PVC labflow-data/report-data: Pending
    vì: chưa PV nào hợp
      pv-report: PV không có chế độ ReadWriteMany (PV có ReadWriteOnce)
PV  pv-report: Available

— SAU lời giải: PVC tạo lại từ de-luyen-loi-giai.yaml, PV patch persistentVolumeReclaimPolicy=Retain —
PVC labflow-data/report-data: Bound → pv-report
PV  pv-report: Bound (claim labflow-data/report-data)
policy của pv-report: Retain</div>
<div class="note-ct"><p><strong>🛠 Mốc dự án 9 (phần 2/2):</strong> trong cụm LabFlow, viết hai PV local cho PostgreSQL trên hai node (đĩa riêng nếu có), class <code>lab-local</code> kèm <code>no-provisioner</code> + <code>WaitForFirstConsumer</code>, tất cả <code>Retain</code>, và một runbook ngắn "PV Released: bốn bước" (mục 5) để nộp cùng PVC động ở lab chương 9 <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab">(bài 9.4)</a>.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-9-2-pv-thu-cong/02-gan-pvc.mjs</code>, rồi đổi <code>storage: 15Gi</code> trong <code>pvc-pgdata.yaml</code> thành <code>25Gi</code> và chạy lại: PVC có Bound không? pod <code>postgres-0</code> báo gì? Giải thích bằng cổng nào ở mục 3. Đổi lại 15Gi khi xong.</li>
<li>Làm Bước 1–5 của mục 9 trên cụm của bạn.</li>
<li>Thử thêm: vá <code>pv-db-w2</code> sang <code>Delete</code>, tạo một PVC nhỏ (≤ 10Gi, class <code>lab-local</code>) cùng một pod dùng nó — class này là WaitForFirstConsumer nên không có pod thì PVC cứ Pending — đợi Bound rồi xoá pod và PVC. Chạy <code>kubectl describe pv pv-db-w2</code> và ghi lại STATUS cùng dòng Events. (Đây là điều mình không khẳng định ở mục 5 — bạn tự quan sát.)</li>
<li>Làm tác vụ ở mục 13 mà không nhìn lời giải.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy được PV <code>Released</code> ở Bước 4, dòng dữ liệu cũ còn sau Bước 5, bạn có ghi chép STATUS/Events của thí nghiệm 3, và tác vụ mục 13 cho <code>Retain Bound</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PersistentVolume, PV (ổ đĩa bền)</span><span class="v">đối tượng cấp cụm mô tả một ổ đĩa thật đã có</span></div>
  <div class="kv"><span class="k">static provisioning (cấp phát tĩnh)</span><span class="v">quản trị viên tự viết PV, không có provisioner</span></div>
  <div class="kv"><span class="k">reclaim policy (chính sách thu hồi)</span><span class="v">Retain giữ PV và dữ liệu; Delete xoá PV và ổ thật</span></div>
  <div class="kv"><span class="k">Released (đã trả)</span><span class="v">PVC đã xoá nhưng PV chưa dùng lại được vì claimRef và dữ liệu cũ</span></div>
  <div class="kv"><span class="k">claimRef (tham chiếu phiếu)</span><span class="v">trường trong PV chỉ PVC đang/được giữ chỗ</span></div>
  <div class="kv"><span class="k">access mode (chế độ truy cập)</span><span class="v">RWO một node, ROX, RWX nhiều node, RWOP một pod</span></div>
  <div class="kv"><span class="k">hostPath</span><span class="v">thư mục của node, cụm không biết node nào — chỉ để thử</span></div>
  <div class="kv"><span class="k">local PV (PV cục bộ)</span><span class="v">thư mục/đĩa trên một node, bắt buộc nodeAffinity</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>PV viết tay dùng cho ổ có sẵn (NFS), đĩa cục bộ và cụm chưa có driver; PV là cấp cụm, PVC theo namespace, ghép một-một.</li>
<li>PVC ghép PV qua class, volumeMode, accessModes, dung lượng, selector/claimRef; Pending có thể là bình thường (WaitForFirstConsumer) hoặc do lệch một trong các cổng đó — đọc Events rồi so từng PV.</li>
<li>Retain giữ ổ khi PVC bị xoá nhưng không phải sao lưu; PV Released cần quy trình xử lý và xoá sạch nếu đổi chủ; dữ liệu sống còn phải Retain từ ngày đầu.</li>
<li>RWO là một node, không phải một pod; RWOP mới là một pod; ai ép chế độ tuỳ loại ổ.</li>
<li>hostPath không cho cụm biết node nào và nhiều rủi ro bảo mật; local PV cần nodeAffinity + no-provisioner + WaitForFirstConsumer và phụ thuộc một node.</li>
<li>Sao lưu etcd chỉ giữ đối tượng PV/PVC, không giữ nội dung ổ — dữ liệu cần sao lưu riêng.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — kubernetes.io</span><span class="lc-sub">Trang chính thức: phase, reclaim policy, access mode, ghép PVC–PV, claimRef. Đọc kèm mục 1–6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Đổi reclaim policy của PV</span><span class="lc-sub">Hướng dẫn chính thức với lệnh patch dùng ở mục 5 và 13.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/storage/volume-types/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Các loại volume (hostPath, local, nfs)</span><span class="lc-sub">Cảnh báo bảo mật hostPath, các giá trị type và quy tắc của local volume (mục 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Storage Classes — kubernetes.io</span><span class="lc-sub">Lớp học bổ trợ cho class no-provisioner và volumeBindingMode (mục 7).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">Danh mục sự cố thật của các công ty; đọc bài gốc, đừng chỉ đọc tiêu đề.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài 9.3 — Mở rộng volume và chụp snapshot</span><span class="lc-sub">Phần còn lại của lưu trữ: PVC to dần và bản sao dữ liệu.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "9.3 — Expanding volumes and taking volume snapshots|||9.3 — Mở rộng volume và chụp snapshot volume",
      slug: "cka-9-3-mo-rong-snapshot",
      type: "LESSON",
      isFreePreview: true,
      description: "Cho PVC to ra trên cụm đang chạy bằng allowVolumeExpansion, chụp và khôi phục snapshot volume, và phân biệt snapshot ổ đĩa, sao lưu ứng dụng với sao lưu etcd.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.3 · Expanding and snapshots</span>
<h2>When a disk fills up you grow it on the running cluster, and photograph it before touching it — but a photograph is not yet a backup</h2>
<p class="lead">Lesson 9.1 taught how disks are born through a StorageClass, lesson 9.2 taught hand-made PVs. This lesson covers two things that happen after the disk is alive: <strong>making a PVC bigger</strong> (allowVolumeExpansion, no need to delete the pod) and <strong>taking a snapshot and restoring it</strong> (VolumeSnapshotClass, VolumeSnapshot). The most important part is at the end: a volume snapshot, an application backup and an etcd backup are three different things, and each saves you from a different accident. When you finish you can grow a PVC the right way, predict when a request will be rejected, take and restore a snapshot, and say which copy saves you after you delete a namespace by mistake.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-9-3-mo-rong-snapshot/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-9-3-mo-rong-snapshot/</code>. The program text is in Vietnamese.</p></div>
<h3>1. Recap, and the picture for this lesson</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1 — StorageClasses, CSI drivers and dynamic provisioning</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2 — Static PVs, access modes, reclaim policies</a>: a PVC is a slip asking for a disk, a StorageClass is a price list plus the name of whoever hands out disks (the provisioner), a PV is the real disk; <code>reclaimPolicy</code> decides whether the disk disappears when the PVC is deleted. Lesson 9.1 already mentioned that <code>allowVolumeExpansion</code> is a StorageClass field that can be edited after creation; this lesson says what it is for. The application-author side (declaring a PVC, mounting it in a pod) belongs to the <a href="/courses/kubernetes" target="_blank" rel="noopener">kubernetes</a> course; its volume lesson is still being written, so here we only say "to be studied properly in the kubernetes course".</p></div>
<p>Everyday picture: a disk is a <strong>storage cabinet</strong> belonging to one tenant in a building. <em>Expanding</em> means asking the building office to widen the cabinet on the spot, without moving the belongings anywhere. A <em>snapshot</em> is a photograph of the whole cabinet at that exact moment, so you can rebuild an identical cabinet later. A photograph is very handy, but if it is stored inside the same warehouse that is on fire, it burns too — which is why this lesson has a section on "a snapshot is not a backup".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Full</span><span class="lz-d">the PVC is 92% full, a few days from write errors — sections 2 and 3</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Widen in place</span><span class="lz-d">edit the GiB in the PVC, the pod is not deleted — section 3</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Photograph</span><span class="lz-d">a VolumeSnapshot before a migration/upgrade — sections 4 and 5</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Know what the photo saves</span><span class="lz-d">photo ≠ application backup ≠ etcd backup — sections 6 and 7</span></div>
</div>
<h3>2. allowVolumeExpansion: the switch lives on the StorageClass</h3>
<p>For a PVC to grow, <strong>its StorageClass must set <code>allowVolumeExpansion: true</code></strong>. The <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">Persistent Volumes</a> page says, in essence, that you can only expand a PVC if its class has this field set to true. The field is not on by default. Here are two LabFlow classes (file <code>storageclasses.yaml</code>): <code>ssd-expand</code> for the database, <code>ssd-fixed</code> for scratch data. The driver name <code>ebs.csi.aws.com</code> is just a familiar AWS example; your cluster uses its own driver.</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-expand
provisioner: ebs.csi.aws.com
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-fixed
provisioner: ebs.csi.aws.com
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p>There is a second condition: <strong>the CSI driver must know how to expand disks</strong>. The flag in the class only means "the building office allows it"; whether the cabinet can actually be widened is up to the craftsman (the driver). A driver that cannot do it leaves the request waiting instead of growing the disk — the details depend on the driver, so read that driver's docs. After you set the class to true (with <code>kubectl patch sc …</code> or <code>kubectl edit sc …</code>), PVCs of that class can ask for more — section 13 has the command; whether an old PVC benefits immediately is something to test on your own cluster (listed under "Not sure" in the notes).</p>
<table><thead><tr><th>Thing</th><th>Who decides</th><th>If missing</th></tr></thead><tbody>
<tr><td><code>allowVolumeExpansion: true</code></td><td>administrator (the class)</td><td>a request to grow is rejected the moment you edit the PVC</td></tr>
<tr><td>CSI driver with expansion capability</td><td>driver vendor</td><td>the API accepts the slip but the disk does not really grow — check the PVC events</td></tr>
<tr><td>file system XFS, Ext3 or Ext4</td><td>file system on the disk</td><td>per the docs only these three file systems can be resized</td></tr>
<tr><td>new value larger than current</td><td>whoever requests</td><td>PVCs cannot be shrunk</td></tr>
</tbody></table>
<h3>3. Expanding a PVC in use: edit one number, the pod keeps running</h3>
<p>Situation: the PostgreSQL PVC <code>pgdata</code> in namespace <code>labflow</code> asks for 10Gi and uses 9.2Gi (example numbers for this lesson). The job is to change <code>spec.resources.requests.storage</code> from 10Gi to 20Gi — the file <code>pvc-pgdata-to-20gi.yaml</code> differs from the original by exactly one line:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pgdata
  namespace: labflow
spec:
  storageClassName: ssd-expand
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 20Gi</code></pre>
<p>The imperative way (exam style, one line):</p>
<pre><code class="language-bash">kubectl -n labflow patch pvc pgdata -p '{"spec":{"resources":{"requests":{"storage":"20Gi"}}}}'
kubectl -n labflow get pvc pgdata -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the CAPACITY column starts at 10Gi and later jumps to 20Gi (fast or slow depending on the driver); STATUS stays Bound; <code>kubectl -n labflow describe pvc pgdata</code> shows resize-related events and, while waiting, a condition such as <code>Resizing</code> or <code>FileSystemResizePending</code> (exact name depends on version; if it stays on <code>FileSystemResizePending</code>, check that a pod is mounting the PVC); the postgres pod name does NOT change and RESTARTS does NOT increase. Done when: CAPACITY = 20Gi and the pod was not recreated.</p></div>
<p>Below is a <strong>Node simulation</strong> that keeps the rules from the docs: the class must enable the flag, no shrinking, only three file systems can be resized, a running pod need not be recreated. It <strong>skips</strong> real drivers, timing, mid-way failures and quota. This is not <code>kubectl</code> output.</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/02-mo-rong-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ (Expanding Persistent Volumes Claims)
BỎ QUA: driver thật, thời gian, lỗi giữa chừng, quota, volume Block.

PVC pgdata: xin 10Gi, dùng 9.2Gi (92% đầy), hệ tệp ext4

A. 10Gi → 20Gi (ssd-expand)        CHẤP NHẬN — spec 10Gi → 20Gi; hệ tệp ext4 được mở rộng, pod đang chạy không cần tạo lại
B. 10Gi → 5Gi (thu nhỏ)            TỪ CHỐI — 5Gi nhỏ hơn status.capacity 10Gi (không thu nhỏ PVC)
C. 10Gi → 20Gi (class ssd-fixed)   TỪ CHỐI — class 'ssd-fixed' không có allowVolumeExpansion: true
D. 10Gi → 10Gi                     không làm gì — bằng kích thước hiện tại
E. 10Gi → 20Gi, hệ tệp btrfs       CHẤP NHẬN — spec 10Gi → 20Gi; hệ tệp btrfs KHÔNG nằm trong XFS/Ext3/Ext4 → hệ tệp không được mở rộng</div>
<p>The events behind the scenes, in order (the simulation keeps the order and skips timing):</p>
<div class="out">— Chuỗi sự kiện của case A theo thứ tự (mô phỏng, bỏ qua thời gian) —
1. kubectl patch: spec.resources.requests.storage = 20Gi; admission PersistentVolumeClaimResize kiểm class → qua
2. external-resizer (sidecar của driver CSI) gọi driver mở rộng ổ ở phía backend; status.capacity vẫn 10Gi
3. kubelet trên node đang gắn ổ mở rộng hệ tệp (ext4) ngay khi pod chạy
4. xong: status.capacity = 20Gi; PVC và pod không bị tạo lại</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Edit the PVC</span><span class="lz-d">the API checks the class allows it (admission plugin PersistentVolumeClaimResize)</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Grow the disk</span><span class="lz-d">the driver companion (external-resizer) tells the driver to grow the disk on the storage side</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Grow the file system</span><span class="lz-d">kubelet on the node that has the disk attached grows the file system, normally while it is in use</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Done</span><span class="lz-d">the PVC <code>status.capacity</code> equals the new number; the pod is untouched</span></div>
</div>
<p>Two important details from the docs: (1) <strong>a new PV is never created</strong> — the cluster resizes the existing disk ("a new PersistentVolume is never created to satisfy the claim; instead, an existing volume is resized"); (2) for a PVC in use by a pod, <strong>you do not need to delete and recreate the pod or Deployment</strong>: the volume is available to the pod as soon as the file system is expanded (stable since Kubernetes v1.24). You follow progress with <code>kubectl describe pvc</code> and the <code>.status.allocatedResourceStatuses</code> field the docs mention.</p>
<p><strong>What "waiting" looks like in <code>describe pvc</code>.</strong> While the resize is in flight the PVC carries a <em>condition</em> (the <code>Conditions:</code> block of <code>describe pvc</code>, or <code>.status.conditions</code>). Typical ones: <code>Resizing</code> — the disk is being grown on the storage side; <code>FileSystemResizePending</code> — the disk is already bigger and the cluster is only waiting for kubelet on the node to grow the file system (this one is normal and clears by itself once the volume is mounted by a running pod; a PVC with no pod using it can sit here). On newer versions with the recovery-from-expansion-failure feature, <code>.status.allocatedResourceStatuses</code> shows finer states such as <code>ControllerResizeInProgress</code>, <code>NodeResizePending</code>, <code>NodeResizeInProgress</code> or a <code>...Failed</code> value, and error conditions may appear. <strong>The exact names depend on your Kubernetes and driver version</strong> — this lesson did not verify them on a live cluster, so check on yours:</p>
<pre><code class="language-bash">kubectl -n labflow describe pvc pgdata                      # Conditions + Events
kubectl -n labflow get pvc pgdata -o jsonpath='{.status.conditions}{"&#92;n"}{.status.allocatedResourceStatuses}{"&#92;n"}'</code></pre>
<p>Reading rule: <code>Resizing</code> = disk step not finished; <code>FileSystemResizePending</code> = disk done, file system step waiting (make sure a pod mounts the PVC); condition gone and <code>status.capacity</code> = new number = finished.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking that what can grow can also shrink.</strong> Kubernetes does not support shrinking a PVC: the new value must not be lower than <code>status.capacity</code> (case B in the simulation). Asking for extra "to be safe" and giving it back does not exist. If you asked for far too much (and are billed per GiB), the only way is to build a smaller PVC and copy the data over with the application's own tool (<code>pg_dump</code>/<code>pg_restore</code> for PostgreSQL). Snapshots do not help either: a disk restored from a snapshot may not be smaller than the snapshot size (section 5). So grow in sensible steps (one and a half times, double) and set a disk-full alert beforehand — section 11.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — editing the PV <code>capacity</code> directly "to be quick".</strong> The docs warn that directly editing the size of a PersistentVolume can prevent an automatic resize of that volume. Always edit the number on the <strong>PVC</strong>; treat the PV as read-only.</p></div>
<h4>When expansion fails</h4>
<p>Per the docs, if expansion fails the cluster <strong>keeps retrying</strong> until the user or administrator acts. Two ways out: (a) request again a <em>smaller</em> number than the one asked before (still larger than the current capacity), or (b) the administrator manually: set the PV reclaim policy to Retain, delete the PVC, clear the PV <code>claimRef</code>, recreate the PVC with the smaller size and <code>volumeName</code> pointing at that PV, then restore the reclaim policy. Way (b) is the same trick used to rescue a disk in lesson 9.2 — one more reason to be comfortable with Retain.</p>
<h3>4. VolumeSnapshotClass and VolumeSnapshot: three objects that mirror the PV trio</h3>
<p>A snapshot is a "photograph of a disk at one point in time" taken by the <strong>CSI driver</strong>. Its three objects deliberately mirror the storage trio you already know (the <a href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">Volume Snapshots</a> page makes the same comparison):</p>
<table><thead><tr><th>Storage object you know</th><th>Snapshot counterpart</th><th>Who creates it, scope</th></tr></thead><tbody>
<tr><td>StorageClass</td><td><code>VolumeSnapshotClass</code></td><td>administrator; cluster-wide (no namespace)</td></tr>
<tr><td>PVC</td><td><code>VolumeSnapshot</code></td><td>the user, lives in a namespace; "a slip asking for a photograph"</td></tr>
<tr><td>PV</td><td><code>VolumeSnapshotContent</code></td><td>created by the cluster when the shot is taken; cluster-wide; points to the real photograph on the storage side</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Careful:</strong> these three kinds are <strong>not part of the core Kubernetes API</strong> — they are CRDs (extension objects) in the group <code>snapshot.storage.k8s.io</code>. Per the docs, installing the CRDs and the <em>snapshot-controller</em> is the responsibility of the Kubernetes distribution; the CSI driver must also ship a <code>csi-snapshotter</code> sidecar. Miss one piece and nothing can be photographed (simulation cases 4 and 5 below). Your bare kubeadm cluster from chapter 2 does <em>not</em> have these pieces — you install them yourself.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">You: VolumeSnapshot</span><span class="lz-v">"photograph PVC pgdata before the migration"</span></div>
  <div class="lz-layer"><span class="lz-k">snapshot-controller (the distribution's part)</span><span class="lz-v">watches VolumeSnapshots, creates VolumeSnapshotContents</span></div>
  <div class="lz-layer"><span class="lz-k">csi-snapshotter (the driver sidecar)</span><span class="lz-v">calls the driver to take the real shot</span></div>
  <div class="lz-layer"><span class="lz-k">CSI driver + storage system</span><span class="lz-v">the photograph lives here — remember "here" for section 7</span></div>
  <div class="lz-layer"><span class="lz-k">CRDs snapshot.storage.k8s.io</span><span class="lz-v">teach the API the three kinds above</span></div>
</div>
<p>The LabFlow snapshot classes (file <code>volumesnapshotclass.yaml</code>, two classes to compare deletionPolicy). <code>driver</code> and <code>deletionPolicy</code> are required fields; <code>parameters</code> depend on the driver:</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: ebs-snap-retain
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: ebs-snap-delete
  annotations:
    snapshot.storage.kubernetes.io/is-default-class: "true"
driver: ebs.csi.aws.com
deletionPolicy: Delete</code></pre>
<ul>
<li><code>deletionPolicy: Delete</code>: deleting the VolumeSnapshotContent <strong>also deletes the real snapshot on the storage side</strong>. <code>Retain</code>: both remain. Very similar to the PV reclaimPolicy in lesson 9.2.</li>
<li>The annotation <code>snapshot.storage.kubernetes.io/is-default-class: "true"</code> makes a class the default: a VolumeSnapshot without a class uses it. Per the docs there should be <strong>one default class per driver</strong>; with two, snapshot creation fails.</li>
<li>Per the docs, a class's name and parameters are set at creation and <strong>cannot be updated afterwards</strong> — to change deletionPolicy, create a new class (for example <code>ebs-snap-retain</code>) and use it.</li>
</ul>
<p>Now the slip asking for a photograph (file <code>volumesnapshot.yaml</code>) — in the same namespace as the source PVC:</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: pgdata-truoc-migrate
  namespace: labflow
spec:
  volumeSnapshotClassName: ebs-snap-retain
  source:
    persistentVolumeClaimName: pgdata</code></pre>
<p>The following simulation keeps the rules in the docs (CRDs must exist, the default class by annotation, the class driver must match the PVC driver). It <strong>skips</strong> the real snapshot-controller, sidecar, finalizers and network errors:</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/03-snapshot-restore.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/volume-snapshots/ và volume-snapshot-classes/
BỎ QUA: snapshot-controller thật, sidecar csi-snapshotter, finalizer, lỗi mạng, dung lượng thật.

— Chụp snapshot —
1. snapshot ghi lớp ebs-snap-retain: readyToUse (lớp ebs-snap-retain, deletionPolicy Retain)
2. không ghi lớp, có 1 lớp mặc định: readyToUse (lớp ebs-snap-delete, deletionPolicy Delete)
3. không ghi lớp, hai lớp cùng là mặc định: có nhiều hơn một lớp mặc định cho cùng driver → tạo snapshot thất bại
4. thiếu CRD: không có CRD snapshot.storage.k8s.io → không tạo nổi VolumeSnapshotClass/VolumeSnapshot
5. thiếu snapshot-controller: có CRD nhưng thiếu snapshot-controller → đối tượng được tạo, không ai xử lý (không bao giờ readyToUse)
6. PVC nằm trên driver NFS không hỗ trợ snapshot: driver nfs.csi.example.com không hỗ trợ snapshot</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing the VolumeSnapshot object created and assuming the photo exists.</strong> The object can exist without anyone having taken the shot (case 5: no snapshot-controller). The only proof the photo is usable is <code>status.readyToUse: true</code> on the VolumeSnapshot. Check with <code>kubectl -n labflow get volumesnapshot pgdata-truoc-migrate -o jsonpath='{.status.readyToUse}'</code> before starting the migration.</p></div>
<h4>When <code>readyToUse</code> never becomes true</h4>
<p>This is the first thing you will meet on kind. Read what the cluster says, then walk the chain from the bottom of the stack picture up:</p>
<pre><code class="language-bash">kubectl -n labflow describe volumesnapshot pgdata-truoc-migrate    # read Events and Status / Error
kubectl -n labflow get volumesnapshot pgdata-truoc-migrate -o jsonpath='{.status.error}{"&#92;n"}'
kubectl get volumesnapshotcontent                                  # cluster-wide: was a content object created? READYTOUSE column
kubectl describe volumesnapshotcontent &lt;name-from-the-list&gt;        # the driver's error message usually shows here</code></pre>
<ol>
<li><strong>CRDs present?</strong> <code>kubectl get crd | grep snapshot.storage</code> — you should see <code>volumesnapshots</code>, <code>volumesnapshotcontents</code>, <code>volumesnapshotclasses</code>. Nothing ⇒ the API does not know the kinds (simulation case 4).</li>
<li><strong>snapshot-controller running?</strong> <code>kubectl get pods -A | grep snapshot-controller</code> (usually in <code>kube-system</code>). No pod ⇒ the VolumeSnapshot sits there forever and no VolumeSnapshotContent appears (case 5).</li>
<li><strong>csi-snapshotter sidecar present?</strong> <code>kubectl get pods -A</code>, then <code>kubectl -n &lt;ns&gt; get pod &lt;csi-controller-pod&gt; -o jsonpath='{.spec.containers[*].name}'</code> — look for <code>csi-snapshotter</code>. Without it the content object exists but the driver is never asked to take the shot.</li>
<li><strong>Class and driver match?</strong> <code>kubectl get volumesnapshotclass</code>: the class <code>driver</code> must equal the PVC's driver, and at most one default class per driver (cases 3 and 6). Then read the sidecar log: <code>kubectl -n &lt;ns&gt; logs &lt;csi-controller-pod&gt; -c csi-snapshotter</code>.</li>
</ol>
<h3>5. Restoring: build a new disk from the photo with dataSource</h3>
<p>Restoring does <strong>not</strong> "rewind" the old PVC. You create a <em>new</em> PVC with a <code>dataSource</code> pointing to the VolumeSnapshot; the driver provisions a new disk already holding the photo's content (docs: "provision a new volume, pre-populated with data from a snapshot, by using the dataSource field"). File <code>pvc-restore.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pgdata-khoi-phuc
  namespace: labflow
spec:
  storageClassName: ssd-expand
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 20Gi
  dataSource:
    name: pgdata-truoc-migrate
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io</code></pre>
<ul>
<li>The new PVC usually uses a class with the same driver as at snapshot time. The new disk <strong>may not be smaller</strong> than the photo (<code>status.restoreSize</code> on the VolumeSnapshot); larger depends on the driver (check it). The case <code>pvc-restore-nho.yaml</code> below asks for 5Gi from a 10Gi photo.</li>
<li>By default the VolumeSnapshot and the restored PVC are in the <strong>same namespace</strong> (allowing a different namespace is a separate feature, not covered here).</li>
<li>After a restore you only have a <em>disk</em>. You still have to point the Deployment/StatefulSet at the new PVC and try to open the database — section 6 explains why the "try to open it" step is mandatory.</li>
</ul>
<div class="out">— Khôi phục thành PVC mới (restoreSize giả định 10Gi) —
pgdata-khoi-phuc       xin 20Gi  Bound sau khi cấp phát — ổ mới 20Gi, nội dung từ snapshot
pgdata-khoi-phuc-nho   xin 5Gi   TỪ CHỐI ở bước cấp phát — xin 5Gi &lt; restoreSize 10Gi</div>
<p>One more piece: what happens to the photo when you delete the VolumeSnapshot or the whole namespace.</p>
<div class="out">— Xoá VolumeSnapshot hoặc namespace: bản trên backend còn không? —
deletionPolicy Delete xoá VolumeSnapshot → VolumeSnapshotContent + snapshot trên backend: MẤT
deletionPolicy Retain xoá VolumeSnapshot → VolumeSnapshotContent + snapshot trên backend: CÒN
Retain + xoá namespace: đối tượng VolumeSnapshot mất, nội dung trên backend còn; muốn dùng lại phải tạo VolumeSnapshot kiểu "có sẵn" (source.volumeSnapshotContentName).</div>
<p>Practical consequence: a <code>Delete</code> class plus <code>kubectl delete ns labflow</code> loses <em>both disk and photo</em> if both use a deleting policy. A <code>Retain</code> class keeps the photo on the storage side, but the VolumeSnapshot object is gone, so you must rebuild it in the "pre-provisioned" form (<code>source.volumeSnapshotContentName</code>) — the docs have an example of that form. This is a solid reason to use Retain for both the StorageClass and the VolumeSnapshotClass for vital data.</p>
<h3>6. A photo taken "across" an application mid-write: crash-consistent, not necessarily application-consistent</h3>
<p>A snapshot photographs the disk at block level and <strong>does not know</strong> what the application is doing. If the application is mid-write, the photo is like pulling the power at that very moment: this is called <em>crash-consistent</em> (consistent as after a machine crash). A database with a write-ahead log (WAL — every change is written to a log first) usually recovers by itself when started from such a photo: PostgreSQL replays the log as after a power cut. An application that overwrites a file in place with no log may produce a half-old, half-new photo — corrupt.</p>
<div class="callout warn"><p><strong>The condition that makes "recovers by itself" true:</strong> the photo must capture the <em>whole</em> data directory, WAL included, <strong>at one single instant</strong>. That is safe only when data and WAL live on the <strong>same volume</strong> (or you use a group snapshot, or you pause writes first). If PGDATA and the WAL sit on <strong>two different PVCs</strong>, two separate snapshots are taken at slightly different moments, the log no longer matches the data files, and recovery can fail or leave the database corrupt. Two separately taken volume photos never guarantee consistency.</p></div>
<p>The demo below uses <strong>real files</strong> under <code>tmp/</code>, but the "snapshot" is a <strong>model</strong>: copy the first bytes of the file and stop in the middle. There is no disk, CSI or Kubernetes here.</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/04-crash-consistent.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải ổ đĩa thật): snapshot = bản sao các byte đầu của tệp, cắt giữa lúc ứng dụng đang ghi.

A. kho có nhật ký (WAL): tệp gốc 79 byte, snapshot cắt ở byte 65
   phát lại: 2 bản ghi hợp lệ [dat-phong A101 | dat-phong B202], bỏ 13 byte đuôi dở dang → MỞ ĐƯỢC, mất bản ghi cuối

B. tệp JSON ghi đè tại chỗ (không nhật ký): snapshot giữa lúc ghi
   nội dung snapshot: {"phong":"A101","trangThai":"dang-muon",etBi":["T1","T2"],"phienBan":1}
   JSON.parse HỎNG — SyntaxError

C. tạm dừng ghi rồi chụp: đọc được, phiên bản 2 nguyên vẹn</div>
<ul>
<li><strong>A</strong> — a store with a log: 2 records replay fine, the torn tail is dropped; the last record is lost but the store opens.</li>
<li><strong>B</strong> — in-place JSON file: the photo is a mix of two versions, <code>JSON.parse</code> fails.</li>
<li><strong>C</strong> — quiesce (pause writes) and then photograph: intact. For a database, "pause" is usually a command of its own — PostgreSQL has start/stop-backup functions for file-level backups, see the "File System Level Backup" chapter in the <a href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">PostgreSQL docs</a>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — photographing and trusting it, never trying a restore.</strong> <code>readyToUse: true</code> only says the driver finished the shot, not that the database will open. A copy never restored in a trial is a belief, not a backup. Rehearse: create a PVC from the photo, run a temporary PostgreSQL pod on it, run a row-count query.</p></div>
<h3>7. Three kinds of "copy" save you from three different accidents</h3>
<p>The syllabus names this: <strong>application backup vs etcd backup</strong>, with the volume snapshot in between. Recall <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">lesson 4.2 — taking an etcd snapshot</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 — restoring etcd</a>: etcd is the cluster's master ledger — it stores the <em>definitions</em> of every object (Deployment, Service, PVC, PV, Secret…), and <strong>not the bytes inside the disks</strong>. Restore etcd after the disk is gone and the PVC slip is back, but the contents of the cabinet are not.</p>
<table><thead><tr><th>Kind of copy</th><th>What it holds</th><th>Where it lives</th><th>Saves you from</th></tr></thead><tbody>
<tr><td>etcd backup (lesson 4.2)</td><td>object definitions of the whole cluster</td><td>a file you store outside the cluster</td><td>losing etcd, deleting objects by mistake (restores the whole cluster)</td></tr>
<tr><td>Volume snapshot (this lesson)</td><td>bytes of one disk at one point in time</td><td>usually inside the driver's own storage system</td><td>a broken disk, a failed migration, data deleted on the disk</td></tr>
<tr><td>Application-level backup (<code>pg_dump</code>…)</td><td>logical content: tables and rows</td><td>a store you choose, outside the cluster and outside the storage system</td><td>losing the whole storage system, an accidental <code>DROP TABLE</code>, moving to another version/provider</td></tr>
</tbody></table>
<p>Read the "Where it lives" column carefully: the snapshot docs do not say where the photo lives — that depends on the driver. Many drivers keep the photo inside the very storage system holding the original disk; if that system is lost, the photo goes with it. The model below (it reads <code>coverage.yaml</code>) tries five accidents against the three kinds of copy. This is a <strong>model this lesson defined</strong>, not measured from a real system:</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/05-ma-tran-sao-luu.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải đo đạc từ hệ thật) — đọc chay/cka-9-3-mo-rong-snapshot/coverage.yaml

— VolumeSnapshotClass deletionPolicy = Delete —
xoa-nham-namespace   mất objects+data+logic | etcd-snapshot: cứu objects | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG
etcd-hong-het        mất objects            | etcd-snapshot: cứu objects | volume-snapshot: không phủ | pg-dump-ngoai: không phủ | đủ ba tầng: CÓ
mot-o-hong           mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
drop-table-nham      mất logic              | etcd-snapshot: không phủ | volume-snapshot: cứu logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
mat-ca-backend       mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG
…
— VolumeSnapshotClass deletionPolicy = Retain —
xoa-nham-namespace   mất objects+data+logic | etcd-snapshot: cứu objects | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
etcd-hong-het        mất objects            | etcd-snapshot: cứu objects | volume-snapshot: không phủ | pg-dump-ngoai: không phủ | đủ ba tầng: CÓ
mot-o-hong           mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
drop-table-nham      mất logic              | etcd-snapshot: không phủ | volume-snapshot: cứu logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
mat-ca-backend       mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Layer 1</span><span class="lz-t">Objects (etcd)</span><span class="lz-d">copy: etcd snapshot stored off-cluster</span></div>
  <div class="lz-step"><span class="lz-k">Layer 2</span><span class="lz-t">Bytes on disk</span><span class="lz-d">copy: VolumeSnapshot (Retain for vital data)</span></div>
  <div class="lz-step"><span class="lz-k">Layer 3</span><span class="lz-t">Logical data</span><span class="lz-d">copy: pg_dump to a store outside the storage system + periodic restore drills</span></div>
</div>
<p>The conclusion from the model: <strong>no single kind of copy is enough</strong>. The <code>xoa-nham-namespace</code> row with a Delete class is the scariest: only the etcd snapshot (restores the definitions) and the off-site dump (restores the logical data) remain. The well-known backup rule — several copies, on several kinds of storage, at least one somewhere else (often called 3-2-1) — is exactly the answer to this table.</p>
<h3>8. The attacker's corner and incidents: which mechanism stops it, which does not</h3>
<p><strong>A real, sourced incident — GitLab, 31 January 2017.</strong> In <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">the postmortem GitLab itself published</a>, the company describes a database incident on 31 January 2017 that lost data (projects, comments, accounts…) for a window of the afternoon–evening starting around 17:20 UTC. What matters for this lesson: they had <em>many</em> recovery routes — <code>pg_dump</code> backups, LVM snapshots, Azure disk snapshots, PostgreSQL replication — yet the post has a section titled "Broken recovery procedures" and says the process of finding and using backups "failed completely"; the S3 bucket for backups was empty. Replication is described as meant for failover, not disaster recovery. The lesson fits sections 6 and 7 exactly: having several kinds of copies is not the same as being able to restore; only a <em>restore drill</em> proves it.</p>
<table><thead><tr><th>Scenario</th><th>Mechanism that blocks/limits it</th><th>Mechanism that does NOT block it</th></tr></thead><tbody>
<tr><td>Someone deletes namespace labflow</td><td>class and VolumeSnapshotClass using <code>Retain</code>; RBAC that denies CI/GitOps from deleting production namespaces (lesson 5.4)</td><td>an etcd snapshot alone — it holds no disk bytes</td></tr>
<tr><td>An attacker who can create PVCs in the namespace</td><td>tight RBAC: whoever can create a PVC with a <code>dataSource</code> pointing at a snapshot can read that snapshot's data — treat <code>volumesnapshots</code> permissions as data-read permissions</td><td>pod/node-level controls do not see this because it happens at the storage layer</td></tr>
<tr><td>The cloud account is taken over</td><td>a copy in another account/store with separate delete rights; many services offer delete protection — depends on the service, check its docs</td><td>a snapshot in the same account as the disk: the same credentials delete both</td></tr>
<tr><td>An accidental <code>DROP TABLE</code> at 14:03</td><td>the latest snapshot + restore to a new PVC to recover the table; archived WAL to return to an exact moment (postgresql course)</td><td>expanding the PVC — more space does not bring deleted data back</td></tr>
</tbody></table>
<h3>9. Run it step by step on your cluster</h3>
<p>You need the cluster built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>. A default kind cluster usually has a StorageClass, but it <strong>may not support expansion or snapshots</strong> — steps 1 and 2 are exactly for seeing that, not guessing.</p>
<p><strong>Step 1 — look at the classes and the expansion flag:</strong></p>
<pre><code class="language-bash">kubectl get sc -o custom-columns=NAME:.metadata.name,PROVISIONER:.provisioner,EXPAND:.allowVolumeExpansion</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one line per class; the EXPAND column is <code>true</code> or <code>&lt;none&gt;</code>. Done when: you can say whether your default class allows expansion.</p></div>
<p><strong>Step 2 — create a small PVC + pod, then ask for more:</strong></p>
<pre><code class="language-bash">SC=$(kubectl get sc -o jsonpath='{.items[0].metadata.name}')
kubectl create ns labflow
cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: pgdata, namespace: labflow }
spec:
  storageClassName: $SC
  accessModes: ["ReadWriteOnce"]
  resources: { requests: { storage: 1Gi } }
---
apiVersion: v1
kind: Pod
metadata: { name: dung-ghi, namespace: labflow }
spec:
  containers:
  - name: c
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    volumeMounts: [{ name: d, mountPath: /data }]
  volumes: [{ name: d, persistentVolumeClaim: { claimName: pgdata } }]
EOF
kubectl -n labflow wait --for=condition=Ready pod/dung-ghi --timeout=120s   # PVC phải Bound rồi mới xin to được / the PVC must be Bound first
kubectl -n labflow patch pvc pgdata -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> if your class has an empty EXPAND, the <code>patch</code> is <strong>rejected</strong> by the API with a message saying the class does not allow expansion — that is simulation case C for real. If the class allows expansion, the command is accepted and CAPACITY becomes 2Gi after a while (driver dependent), pod <code>dung-ghi</code> stays Running, RESTARTS stays 0. While you wait, <code>kubectl -n labflow describe pvc pgdata</code> may show a resize condition (<code>Resizing</code> / <code>FileSystemResizePending</code> — name depends on version); note what you actually see. Done when: you see exactly one of the two outcomes and can explain why.</p></div>
<p><strong>Step 3 — try snapshots with the kubernetes-csi sample driver:</strong> kind ships no snapshot CRDs. The <a href="https://github.com/kubernetes-csi/csi-driver-host-path" target="_blank" rel="noopener">csi-driver-host-path</a> project is a <em>sample driver for experiments</em> (its README says plainly it is only a demo used for CI, not for production) and it supports snapshots; it requires the VolumeSnapshot CRDs and the snapshot-controller to be installed first. Follow the repo's own <code>docs/deploy-1.17-and-later.md</code> (the CRD version is written there), then:</p>
<pre><code class="language-bash">git clone https://github.com/kubernetes-csi/csi-driver-host-path.git
cd csi-driver-host-path
deploy/kubernetes-latest/deploy.sh
kubectl apply -f examples/csi-storageclass.yaml
kubectl apply -f examples/csi-pvc.yaml
kubectl get volumesnapshotclass        # sample class: csi-hostpath-snapclass
kubectl apply -f examples/csi-snapshot-v1.yaml
kubectl get volumesnapshot new-snapshot-demo -o jsonpath='{.status.readyToUse}'
kubectl apply -f examples/csi-restore.yaml
kubectl get pvc hpvc-restore</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get volumesnapshotclass</code> lists a class with driver <code>hostpath.csi.k8s.io</code>; the jsonpath command prints <code>true</code> once the photo is ready (wait a few seconds, rerun if empty); <code>hpvc-restore</code> is a new PVC. The example file and object names come from the repo's README/docs at writing time — if the repo changed, follow the repo. With a WaitForFirstConsumer class the restored PVC may stay Pending until a pod uses it — that is normal (lesson 9.1). Done when: <code>readyToUse</code> is true and the restored PVC exists.</p></div>
<div class="callout ok"><p><strong>If <code>readyToUse</code> stays empty or false:</strong> run <code>kubectl describe volumesnapshot new-snapshot-demo</code> (Events, <code>status.error</code>) and <code>kubectl get volumesnapshotcontent</code>; then check <code>kubectl get crd | grep snapshot.storage</code>, <code>kubectl get pods -A | grep snapshot-controller</code> and that the driver's controller pod has a <code>csi-snapshotter</code> container — the full checklist is in section 4.</p></div>
<p>Clean-up: <code>deploy/kubernetes-latest/destroy.sh</code> in the repo (per the repo's docs) and <code>kubectl delete ns labflow</code>.</p>
<h3>10. How cuongthai.com does this today — and when it becomes worth it</h3>
<p>cuongthai.com is Docker Compose on one VPS, with no cluster. But you have lived through both subjects of this lesson: a <strong>full disk</strong> — on 18/08/2026 a deploy died with <code>no space left on device</code> when the VPS disk was down to 1.8 GB, and the build cache once ballooned to 7.6 GB on the very disk holding PostgreSQL; your answer was a weekly disk-cleanup job. On a cluster every team gets one more option: <em>grow the disk with one line</em> (section 3) rather than only cleaning. And <strong>backups</strong>: the operations notes I was given do not say what you back PostgreSQL up with and where it is kept, so I will not guess — fill in this table for cuongthai.com yourself:</p>
<table><thead><tr><th>Question</th><th>Your answer</th></tr></thead><tbody>
<tr><td>Is the PostgreSQL copy on the same VPS or outside it?</td><td>…</td></tr>
<tr><td>Have you ever restored that copy somewhere else and run a query on it?</td><td>…</td></tr>
<tr><td>If the whole VPS were lost today, what is left to rebuild from and how much data could be lost at most?</td><td>…</td></tr>
</tbody></table>
<p><strong>When a VPS + a script is still enough:</strong> one database, one operator, tolerance for a rebuild — a scheduled <code>pg_dump</code> to a store outside the VPS (for example the R2 bucket you already use for images) and one restore trial a month is already serious. This lesson's mechanisms are worth it when there are <em>many</em> stateful workloads, many teams, and a need for non-disruptive disk growth or "snapshot before upgrade" as a process — in other words when the cluster already exists for other reasons.</p>
<h3>11. How companies do it</h3>
<p><strong>An intern DevOps's first week on a project with a self-hosted cluster</strong> is rarely "build snapshots from zero". It is usually a small ticket: "the staging database PVC is 90% full" or "take a snapshot before the migration". You are expected to: read the class to see whether <code>allowVolumeExpansion</code> exists, ask the owner before touching the production namespace, edit the number on the PVC (not the PV), follow it until <code>status.capacity</code> changes, and write it into the ticket.</p>
<ul>
<li><strong>Alert before it fills:</strong> kubelet exports volume usage metrics — for example <code>kubelet_volume_stats_used_bytes</code> divided by <code>kubelet_volume_stats_capacity_bytes</code> — and Prometheus alerts above a threshold the team chooses (for example 80%; the threshold is the team's, not a standard). For the measurement foundations see the <a href="/courses/observability-monitoring" target="_blank" rel="noopener">observability-monitoring</a> course.</li>
<li><strong>Expansion goes through Git:</strong> the GiB in the PVC lives in the config repo; change it with a reviewed pull request, not a hand-run <code>kubectl patch</code> on production (except in an incident, and write it down).</li>
<li><strong>Snapshots on a schedule and before big changes</strong>: usually driven by a tool running on the cluster (for example Velero for objects + volumes, or the database's own tooling), with a retention policy, and an <strong>off-site dump</strong> for vital data.</li>
<li><strong>Periodic restore drills</strong> on a test cluster: create a PVC from a photo, open the database, run a reconciliation query; record the real time to know the true RTO. The etcd backup (lesson 4.2) has its own schedule and is drilled too.</li>
<li><strong>Quota</strong>: PVC capacity is capped by ResourceQuota <code>requests.storage</code> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>); how a request to grow a PVC interacts with quota is something to test and record on your own cluster.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane; the real disks and snapshots live in their storage service, through a CSI driver the team usually has to enable/update (depends on the service). For AWS, read <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">4.3 — EBS volumes, snapshots and instance store</a> to see EBS snapshots on the AWS side.</li>
</ul>
<h3>12. What the interviewer will ask</h3>
<ol>
<li><strong>(Intern/fresher) "The database PVC is 90% full, what do you do?"</strong><br><em>Model answer:</em> check that the class has <code>allowVolumeExpansion: true</code>; if so, edit the PVC's <code>spec.resources.requests.storage</code> to a larger value and watch <code>describe pvc</code> until the capacity changes; the pod need not restart. <em>Follow-up:</em> "Why can't you shrink it?" — Kubernetes does not support shrinking a PVC; you move the data to a smaller PVC with the application's tools. <em>Common mistake:</em> editing the PV <code>capacity</code>, or deleting the PVC "to recreate it".</li>
<li><strong>(Fresher) "How does an etcd snapshot differ from a volume snapshot?"</strong><br><em>Model answer:</em> etcd stores the object definitions of the whole cluster; a volume snapshot stores the bytes of one disk. Restoring etcd does not return the data inside disks. <em>Follow-up:</em> "Accidentally deleting a namespace needs both?" — usually both, plus an off-site dump for vital data. <em>Common mistake:</em> thinking an etcd backup is an application data backup.</li>
<li><strong>(1–2 years) "A VolumeSnapshot says readyToUse: true — is it safe to start the migration?"</strong><br><em>Model answer:</em> it says the driver finished the shot and the photo is crash-consistent; PostgreSQL usually reopens thanks to WAL but you should rehearse a real restore, and an application without a log needs writes paused first. <em>Follow-up:</em> "Where does the photo live?" — depends on the driver, often the same storage system; keep an off-site copy. <em>Common mistake:</em> treating the snapshot as the only backup.</li>
<li><strong>(3+ years) "Design PostgreSQL backups on a bank's self-hosted cluster."</strong><br><em>Model answer:</em> StorageClass and VolumeSnapshotClass with Retain; snapshots on a schedule + before changes; dumps/archived WAL stored outside the cluster and outside the storage system; a separate etcd backup; RBAC separating delete rights; periodic restore drills measuring real RTO/RPO; capacity alerts. <em>Follow-up:</em> "How do you know a backup is usable?" — only a trial restore proves it (mention GitLab 2017). <em>Common mistake:</em> listing tools without saying where copies live, who may delete them, and how they are drilled.</li>
</ol>
<h3>13. A CKA-style task (a practice task written for this lesson, not a leaked exam)</h3>
<p><strong>Task (suggested 10–12 minutes):</strong> In namespace <code>shop</code> there is a PVC <code>media</code> (5Gi, class <code>fast</code>). Do: (1) allow class <code>fast</code> to expand volumes; (2) raise <code>media</code> to 8Gi; (3) create VolumeSnapshotClass <code>fast-snap</code> (driver <code>ebs.csi.aws.com</code>, deletionPolicy <code>Retain</code>); (4) snapshot <code>media</code> as VolumeSnapshot <code>media-snap</code> using that class; (5) restore it as PVC <code>media-restore</code> asking 8Gi, class <code>fast</code>. The starting state is the file <code>de-luyen-truoc.yaml</code>.</p>
<p><strong>Solution, command by command:</strong></p>
<pre><code class="language-bash">kubectl patch sc fast -p '{"allowVolumeExpansion":true}'
kubectl -n shop patch pvc media -p '{"spec":{"resources":{"requests":{"storage":"8Gi"}}}}'
kubectl apply -f de-luyen-loi-giai.yaml     # VolumeSnapshotClass, VolumeSnapshot and restored PVC
kubectl -n shop get volumesnapshot media-snap -o jsonpath='{.status.readyToUse}'</code></pre>
<p>The desired end state (file <code>de-luyen-loi-giai.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: ebs.csi.aws.com
reclaimPolicy: Delete
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: media
  namespace: shop
spec:
  storageClassName: fast
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 8Gi
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: fast-snap
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: media-snap
  namespace: shop
spec:
  volumeSnapshotClassName: fast-snap
  source:
    persistentVolumeClaimName: media
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: media-restore
  namespace: shop
spec:
  storageClassName: fast
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 8Gi
  dataSource:
    name: media-snap
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the class and PVC patches are accepted; <code>readyToUse</code> prints <code>true</code> after a while; <code>media-restore</code> appears (Bound, or Pending until a pod uses it depending on the binding mode). Done when: <code>kubectl -n shop get pvc media media-restore</code> shows both PVCs and <code>media</code> asks 8Gi. Note: these need a driver that supports expansion and snapshots; on a cluster without one you only see the API accept the objects.</p></div>
<p>The homemade grader below reads the two YAML files and checks the five requirements (no real cluster, not a real exam):</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/06-de-luyen.mjs</code></pre>
<div class="out">BỘ CHẤM tự soạn (không phải đề thi thật, không có cụm thật)

de-luyen-truoc.yaml: 0/5
  THIẾU class fast có allowVolumeExpansion: true
  THIẾU PVC media xin 8Gi
  THIẾU VolumeSnapshotClass fast-snap có deletionPolicy: Retain
  THIẾU có VolumeSnapshot trong shop chụp PVC media bằng lớp fast-snap
  THIẾU PVC media-restore trỏ dataSource tới snapshot và xin ≥ 8Gi

de-luyen-loi-giai.yaml: 5/5
  ĐẠT  class fast có allowVolumeExpansion: true
  ĐẠT  PVC media xin 8Gi
  ĐẠT  VolumeSnapshotClass fast-snap có deletionPolicy: Retain
  ĐẠT  có VolumeSnapshot trong shop chụp PVC media bằng lớp fast-snap
  ĐẠT  PVC media-restore trỏ dataSource tới snapshot và xin ≥ 8Gi</div>
<div class="callout ok"><p><strong>Exam tip:</strong> on the exam machine you can usually browse kubernetes.io; the Volume Snapshots and Persistent Volumes pages carry YAML examples to copy. What must be in your head is the <em>order</em>: class permission first, PVC growth second; snapshot class first, snapshot second, restore last.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Rerun the three simulations (<code>02</code>, <code>03</code>, <code>05</code>) and edit <code>coverage.yaml</code>: add an incident "mat-etcd-va-ca-backend". Predict the result row first, then run to check.</li>
<li>On your cluster do steps 1 and 2 of section 9: record whether your default class allows expansion and what the patch command returned.</li>
<li>Do step 3 (the sample driver) and restore the snapshot into a new PVC. Record the <code>readyToUse</code> value.</li>
<li>Run <code>04-crash-consistent.mjs</code>, then write 3 lines: which of your applications (Express + Prisma + PostgreSQL, Redis) would survive a crash-consistent photo and which would need writes paused?</li>
<li>Fill in the three-question table of section 10 for cuongthai.com with your own facts.</li>
</ol><p><strong>Done when:</strong> you can hand in (a) the result row matching your prediction for the new incident, (b) one sentence about your default class and the patch result, (c) the <code>readyToUse</code> value, (d) the filled section-10 table.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">allowVolumeExpansion</span><span class="v">a StorageClass field letting PVCs ask for more capacity</span></div>
  <div class="kv"><span class="k">Volume expansion</span><span class="v">growing the existing disk rather than creating a new one; no shrinking</span></div>
  <div class="kv"><span class="k">VolumeSnapshot</span><span class="v">a namespaced request for a photograph of a PVC</span></div>
  <div class="kv"><span class="k">VolumeSnapshotContent</span><span class="v">a cluster object pointing at the real photo, like PV to PVC</span></div>
  <div class="kv"><span class="k">VolumeSnapshotClass</span><span class="v">cluster-wide; names the driver and deletionPolicy</span></div>
  <div class="kv"><span class="k">deletionPolicy</span><span class="v">Delete removes the real photo too, Retain keeps it</span></div>
  <div class="kv"><span class="k">Crash-consistent</span><span class="v">a photo like a disk whose power was pulled at that moment; the application must recover on its own</span></div>
  <div class="kv"><span class="k">Quiesce</span><span class="v">making the application stop writing before the shot so the photo is application-consistent</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A PVC grows only when its class sets <code>allowVolumeExpansion: true</code> and the driver can expand; it never shrinks.</li>
<li>Edit the number on the PVC, not the PV; no new PV appears and the running pod need not be recreated.</li>
<li>VolumeSnapshotClass / VolumeSnapshot / VolumeSnapshotContent are CRDs; the cluster needs the CRDs, the snapshot-controller and a driver that supports snapshots.</li>
<li>Restore = a new PVC with <code>dataSource</code> pointing at the snapshot; check <code>readyToUse</code> and rehearse opening the database.</li>
<li>A volume snapshot is usually crash-consistent and usually lives in the same storage system — not yet a sufficient backup.</li>
<li>etcd holds definitions, disks hold bytes, applications hold meaning: you need three kinds of copy and a trial restore.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshots — kubernetes.io</span><span class="lc-sub">Official docs: the three objects, dynamic and pre-provisioned, restore.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshot-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshot Classes — kubernetes.io</span><span class="lc-sub">driver, deletionPolicy, the default class.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — Expanding PVCs</span><span class="lc-sub">The section on expanding PVCs, in-use expansion and recovering from failed expansion.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-csi/csi-driver-host-path" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kubernetes-csi/csi-driver-host-path</span><span class="lc-sub">A sample driver with snapshot support to try on your cluster (not for production).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">The original postmortem: many kinds of copies, but recovery failed.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — File System Level Backup</span><span class="lc-sub">Conditions for taking file-system-level copies of PostgreSQL data.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">A community collection of real incidents; read it to see storage and backup accidents.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Lesson 4.2 — etcd snapshots</span><span class="lc-sub">The other half of section 7: the copy of the definitions.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 15.2 — WAL and point-in-time recovery</span><span class="lc-sub">Why a log makes a crash-consistent photo still openable.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 15.1 — Logical backup with pg_dump</span><span class="lc-sub">Layer 3 of section 7.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Lesson 9.4 — Chapter 9 lab</span><span class="lc-sub">Apply this chapter's storage to Project Milestone 9.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.3 · Mở rộng và snapshot</span>
<h2>Ổ đĩa đầy thì cho nó to ra ngay trên cụm đang chạy, và chụp ảnh nó trước khi đụng vào — nhưng ảnh chụp chưa phải là bản sao lưu</h2>
<p class="lead">Bài 9.1 dạy ổ đĩa ra đời qua StorageClass, bài 9.2 dạy PV viết tay. Bài này dạy hai việc xảy ra sau khi ổ đã sống: <strong>cho PVC to ra</strong> (allowVolumeExpansion, không cần xoá pod) và <strong>chụp snapshot rồi khôi phục</strong> (VolumeSnapshotClass, VolumeSnapshot). Điều quan trọng nhất là cuối bài: snapshot ổ đĩa, sao lưu ứng dụng và sao lưu etcd là ba thứ khác nhau, mỗi thứ cứu một loại tai nạn. Học xong bạn xin to được một PVC đúng cách, đoán được khi nào xin bị từ chối, chụp và khôi phục được một ổ, và nói được bản sao nào cứu bạn khi xoá nhầm namespace.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-9-3-mo-rong-snapshot/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-9-3-mo-rong-snapshot/</code> rồi gõ.</p></div>
<h3>1. Nhắc lại, và bức tranh của bài</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1 — StorageClass, driver CSI và cấp phát động</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2 — PV tạo tay, chế độ truy cập, chính sách thu hồi</a>: PVC là phiếu xin ổ, StorageClass là bảng giá kèm tên người cấp (provisioner), PV là ổ thật; <code>reclaimPolicy</code> quyết định ổ có biến mất khi PVC bị xoá hay không. 9.1 đã nhắc rằng <code>allowVolumeExpansion</code> là một trường của StorageClass và có thể sửa sau khi tạo; bài này nói trường đó dùng để làm gì. Phía người viết ứng dụng (khai báo PVC, gắn vào pod) thuộc khoá <a href="/courses/kubernetes" target="_blank" rel="noopener">kubernetes</a>, bài về volume ở đó còn đang soạn nên ở đây chỉ nói "sẽ học kỹ ở khoá kubernetes".</p></div>
<p>Liên tưởng đời thường: ổ đĩa là <strong>ngăn kho</strong> của một hộ trong toà nhà. <em>Mở rộng</em> là xin ban quản lý nới ngăn kho ra ngay tại chỗ, đồ đạc không phải dọn đi đâu. <em>Snapshot</em> là chụp một tấm ảnh cả ngăn kho vào đúng lúc đó, để sau này dựng lại một ngăn y hệt. Ảnh chụp rất tiện, nhưng nếu tấm ảnh được cất ngay trong cái kho đang cháy thì nó cháy theo — đó là lý do bài này dành riêng một mục cho "snapshot không phải bản sao lưu".</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đầy</span><span class="lz-d">PVC 92% đầy, còn vài ngày nữa là ghi lỗi — mục 2 và 3</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nới ngay tại chỗ</span><span class="lz-d">sửa số GiB trong PVC, pod không bị xoá — mục 3</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Chụp ảnh</span><span class="lz-d">VolumeSnapshot trước khi migrate/nâng cấp — mục 4 và 5</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Biết ảnh cứu được gì</span><span class="lz-d">ảnh chụp ≠ sao lưu ứng dụng ≠ sao lưu etcd — mục 6 và 7</span></div>
</div>
<h3>2. allowVolumeExpansion: công tắc nằm ở StorageClass</h3>
<p>Muốn PVC to ra được, <strong>lớp (StorageClass) của nó phải bật <code>allowVolumeExpansion: true</code></strong>. Tài liệu <a href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">Persistent Volumes</a> viết đại ý: bạn chỉ mở rộng được PVC khi trường này của lớp là true. Trường này không bật mặc định. Dưới đây là hai lớp của LabFlow (tệp <code>storageclasses.yaml</code>): <code>ssd-expand</code> cho cơ sở dữ liệu, <code>ssd-fixed</code> cho dữ liệu tạm. Tên driver <code>ebs.csi.aws.com</code> chỉ là ví dụ quen thuộc ở AWS; cụm của bạn dùng driver của nó.</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-expand
provisioner: ebs.csi.aws.com
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: ssd-fixed
provisioner: ebs.csi.aws.com
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p>Còn một điều kiện nữa: <strong>driver CSI phải biết mở rộng ổ</strong>. Cờ trong lớp chỉ là "ban quản lý cho phép"; còn nới ngăn kho được hay không là việc của người thợ (driver). Driver nào không biết thì xin xong PVC đứng chờ chứ không to ra — chi tiết thế nào tuỳ driver, bạn đọc tài liệu của driver đó. Sau khi sửa lớp thành true (bằng <code>kubectl patch sc …</code> hoặc <code>kubectl edit sc …</code>), các PVC thuộc lớp đó xin to được — mục 13 có lệnh; việc PVC cũ có hưởng ngay hay không, hãy tự kiểm trên cụm của bạn (ghi ở mục "Chưa chắc" của bài).</p>
<table><thead><tr><th>Việc</th><th>Ai quyết định</th><th>Nếu thiếu thì</th></tr></thead><tbody>
<tr><td><code>allowVolumeExpansion: true</code></td><td>quản trị viên (lớp)</td><td>PVC xin to bị từ chối ngay khi sửa</td></tr>
<tr><td>driver CSI có khả năng mở rộng</td><td>nhà làm driver</td><td>API nhận phiếu nhưng ổ không to thật — kiểm sự kiện của PVC</td></tr>
<tr><td>hệ tệp XFS, Ext3 hoặc Ext4</td><td>hệ tệp trên ổ</td><td>theo tài liệu chỉ ba hệ tệp này được mở rộng hệ tệp</td></tr>
<tr><td>số mới lớn hơn hiện tại</td><td>người xin</td><td>không có chuyện thu nhỏ PVC</td></tr>
</tbody></table>
<h3>3. Mở rộng PVC đang dùng: sửa một con số, pod vẫn chạy</h3>
<p>Tình huống: PVC <code>pgdata</code> của PostgreSQL trong namespace <code>labflow</code> đang xin 10Gi, dùng 9,2Gi (đây là số ví dụ của bài). Việc cần làm là đổi <code>spec.resources.requests.storage</code> từ 10Gi lên 20Gi — tệp <code>pvc-pgdata-to-20gi.yaml</code> chỉ khác tệp gốc đúng một dòng:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pgdata
  namespace: labflow
spec:
  storageClassName: ssd-expand
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 20Gi</code></pre>
<p>Cách làm bằng lệnh imperative (kiểu phòng thi, một dòng):</p>
<pre><code class="language-bash">kubectl -n labflow patch pvc pgdata -p '{"spec":{"resources":{"requests":{"storage":"20Gi"}}}}'
kubectl -n labflow get pvc pgdata -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cột CAPACITY ban đầu còn 10Gi rồi nhảy lên 20Gi sau một lúc (nhanh hay chậm tuỳ driver); STATUS luôn là Bound; <code>kubectl -n labflow describe pvc pgdata</code> có sự kiện liên quan tới resize và, trong lúc chờ, một condition như <code>Resizing</code> hoặc <code>FileSystemResizePending</code> (tên chính xác tuỳ phiên bản; nếu cứ kẹt ở <code>FileSystemResizePending</code> thì kiểm có pod đang gắn PVC không); tên pod postgres KHÔNG đổi và cột RESTARTS KHÔNG tăng. Đạt khi: CAPACITY = 20Gi mà pod không bị tạo lại.</p></div>
<p>Dưới đây là một <strong>mô phỏng Node</strong> giữ đúng các quy tắc trong tài liệu: lớp phải bật cờ, không thu nhỏ, chỉ ba hệ tệp được mở rộng hệ tệp, pod đang chạy không cần tạo lại. Nó <strong>bỏ qua</strong> driver thật, thời gian, lỗi giữa chừng và quota. Đây không phải kết quả của <code>kubectl</code>.</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/02-mo-rong-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ (Expanding Persistent Volumes Claims)
BỎ QUA: driver thật, thời gian, lỗi giữa chừng, quota, volume Block.

PVC pgdata: xin 10Gi, dùng 9.2Gi (92% đầy), hệ tệp ext4

A. 10Gi → 20Gi (ssd-expand)        CHẤP NHẬN — spec 10Gi → 20Gi; hệ tệp ext4 được mở rộng, pod đang chạy không cần tạo lại
B. 10Gi → 5Gi (thu nhỏ)            TỪ CHỐI — 5Gi nhỏ hơn status.capacity 10Gi (không thu nhỏ PVC)
C. 10Gi → 20Gi (class ssd-fixed)   TỪ CHỐI — class 'ssd-fixed' không có allowVolumeExpansion: true
D. 10Gi → 10Gi                     không làm gì — bằng kích thước hiện tại
E. 10Gi → 20Gi, hệ tệp btrfs       CHẤP NHẬN — spec 10Gi → 20Gi; hệ tệp btrfs KHÔNG nằm trong XFS/Ext3/Ext4 → hệ tệp không được mở rộng</div>
<p>Chuỗi sự kiện phía sau, theo thứ tự (mô phỏng giữ đúng thứ tự, bỏ qua thời gian):</p>
<div class="out">— Chuỗi sự kiện của case A theo thứ tự (mô phỏng, bỏ qua thời gian) —
1. kubectl patch: spec.resources.requests.storage = 20Gi; admission PersistentVolumeClaimResize kiểm class → qua
2. external-resizer (sidecar của driver CSI) gọi driver mở rộng ổ ở phía backend; status.capacity vẫn 10Gi
3. kubelet trên node đang gắn ổ mở rộng hệ tệp (ext4) ngay khi pod chạy
4. xong: status.capacity = 20Gi; PVC và pod không bị tạo lại</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Sửa PVC</span><span class="lz-d">API kiểm lớp có cho phép không (bộ kiểm admission PersistentVolumeClaimResize)</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Mở rộng ổ</span><span class="lz-d">thành phần đi kèm driver (external-resizer) bảo driver nới ổ ở phía lưu trữ</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Mở rộng hệ tệp</span><span class="lz-d">kubelet trên node đang gắn ổ nới hệ tệp, thường khi ổ đang được dùng</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xong</span><span class="lz-d"><code>status.capacity</code> của PVC bằng số mới; pod không bị đụng</span></div>
</div>
<p>Hai chi tiết quan trọng theo tài liệu: (1) <strong>không bao giờ có PV mới</strong> — cụm nới chính ổ cũ ("a new PersistentVolume is never created to satisfy the claim; instead, an existing volume is resized"); (2) với PVC đang được pod dùng, <strong>không cần xoá và tạo lại pod hay Deployment</strong>: ổ có sẵn cho pod ngay khi hệ tệp được mở rộng (tính năng này ổn định từ Kubernetes v1.24). Bạn theo dõi tiến trình bằng <code>kubectl describe pvc</code> và trường <code>.status.allocatedResourceStatuses</code> mà tài liệu nhắc tới.</p>
<p><strong>"Đang chờ" trông ra sao trong <code>describe pvc</code>.</strong> Trong lúc mở rộng, PVC mang một <em>condition</em> (khối <code>Conditions:</code> của <code>describe pvc</code>, hoặc <code>.status.conditions</code>). Hay gặp: <code>Resizing</code> — ổ đang được nới ở phía lưu trữ; <code>FileSystemResizePending</code> — ổ đã to rồi, cụm chỉ còn chờ kubelet trên node nới hệ tệp (trạng thái này bình thường và tự hết khi một pod đang chạy gắn ổ; PVC không có pod dùng có thể nằm yên ở đây). Trên các bản mới có tính năng phục hồi khi mở rộng hỏng, <code>.status.allocatedResourceStatuses</code> cho trạng thái mịn hơn như <code>ControllerResizeInProgress</code>, <code>NodeResizePending</code>, <code>NodeResizeInProgress</code> hoặc một giá trị <code>...Failed</code>, và có thể xuất hiện condition báo lỗi. <strong>Tên chính xác tuỳ phiên bản Kubernetes và driver</strong> — bài chưa kiểm trên cụm thật, bạn hãy kiểm trên cụm của mình:</p>
<pre><code class="language-bash">kubectl -n labflow describe pvc pgdata                      # Conditions + Events
kubectl -n labflow get pvc pgdata -o jsonpath='{.status.conditions}{"&#92;n"}{.status.allocatedResourceStatuses}{"&#92;n"}'</code></pre>
<p>Cách đọc: <code>Resizing</code> = bước nới ổ chưa xong; <code>FileSystemResizePending</code> = ổ xong, bước nới hệ tệp đang chờ (kiểm có pod gắn PVC không); condition biến mất và <code>status.capacity</code> = số mới = xong.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nghĩ rằng to ra được thì cũng nhỏ lại được.</strong> Kubernetes không hỗ trợ thu nhỏ PVC: số mới phải không thấp hơn <code>status.capacity</code> (case B trong mô phỏng). Xin dư "cho chắc" rồi trả lại là không có. Nếu lỡ xin quá to (và bị tính tiền theo GiB), cách duy nhất là dựng một PVC nhỏ hơn rồi chép dữ liệu sang bằng công cụ của ứng dụng (<code>pg_dump</code>/<code>pg_restore</code> với PostgreSQL). Snapshot cũng không giúp: khôi phục từ snapshot thì ổ mới không được nhỏ hơn kích thước ảnh (mục 5). Vì vậy tăng từng bước hợp lý (gấp rưỡi, gấp đôi) và đặt cảnh báo đầy ổ từ trước — mục 11.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa thẳng <code>capacity</code> của PV để "cho nhanh".</strong> Tài liệu cảnh báo rằng sửa trực tiếp kích thước của PersistentVolume có thể làm hỏng quá trình tự động mở rộng. Luôn sửa số ở <strong>PVC</strong>; PV chỉ để đọc.</p></div>
<h4>Khi mở rộng thất bại</h4>
<p>Theo tài liệu, nếu mở rộng hỏng thì cụm <strong>cứ thử lại</strong> cho tới khi người dùng hoặc quản trị viên ra tay. Hai lối ra: (a) xin lại một con số <em>nhỏ hơn</em> số đã xin trước đó (vẫn lớn hơn dung lượng hiện có), hoặc (b) quản trị viên thủ công: đặt reclaim policy của PV sang Retain, xoá PVC, xoá <code>claimRef</code> của PV, tạo lại PVC với kích thước nhỏ hơn và <code>volumeName</code> trỏ vào PV đó, rồi trả reclaim policy về như cũ. Cách (b) giống hệt thủ thuật cứu ổ ở bài 9.2 — một lý do nữa để quen với Retain.</p>
<h3>4. VolumeSnapshotClass và VolumeSnapshot: ba đối tượng giống bộ ba của PV</h3>
<p>Snapshot là "ảnh chụp ổ đĩa tại một thời điểm" do <strong>driver CSI</strong> thực hiện. Bộ ba đối tượng của nó cố ý giống bộ ba lưu trữ bạn đã biết (tài liệu <a href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">Volume Snapshots</a> tự so sánh như vậy):</p>
<table><thead><tr><th>Bộ lưu trữ quen thuộc</th><th>Bộ snapshot</th><th>Ai tạo, phạm vi</th></tr></thead><tbody>
<tr><td>StorageClass</td><td><code>VolumeSnapshotClass</code></td><td>quản trị viên; cấp cụm (không thuộc namespace)</td></tr>
<tr><td>PVC</td><td><code>VolumeSnapshot</code></td><td>người dùng, nằm trong namespace; "phiếu xin một ảnh chụp"</td></tr>
<tr><td>PV</td><td><code>VolumeSnapshotContent</code></td><td>do snapshot-controller tạo cho mỗi phiếu; cấp cụm; khi chụp xong thì trỏ tới ảnh thật ở phía lưu trữ</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Cẩn thận:</strong> ba loại này <strong>không nằm trong API lõi</strong> của Kubernetes — chúng là CRD (đối tượng mở rộng) nhóm <code>snapshot.storage.k8s.io</code>. Theo tài liệu, việc cài CRD và <em>snapshot-controller</em> là trách nhiệm của bản phân phối Kubernetes; driver CSI phải có thêm sidecar <code>csi-snapshotter</code>. Thiếu một mảnh là không chụp được (mô phỏng case 4 và 5 ở dưới). Cụm kubeadm trần của bạn từ chương 2 <em>không có sẵn</em> các mảnh này — bạn tự cài.</p></div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Bạn: VolumeSnapshot</span><span class="lz-v">"chụp PVC pgdata trước khi migrate"</span></div>
  <div class="lz-layer"><span class="lz-k">snapshot-controller (mục của bản phân phối)</span><span class="lz-v">theo dõi VolumeSnapshot, tạo VolumeSnapshotContent</span></div>
  <div class="lz-layer"><span class="lz-k">csi-snapshotter (sidecar của driver)</span><span class="lz-v">gọi driver chụp thật</span></div>
  <div class="lz-layer"><span class="lz-k">Driver CSI + hệ lưu trữ</span><span class="lz-v">ảnh chụp nằm ở đây — hãy nhớ chữ "ở đây" cho mục 7</span></div>
  <div class="lz-layer"><span class="lz-k">CRD snapshot.storage.k8s.io</span><span class="lz-v">làm cho API biết ba loại đối tượng trên</span></div>
</div>
<p>Lớp snapshot của LabFlow (tệp <code>volumesnapshotclass.yaml</code>, hai lớp để so deletionPolicy). <code>driver</code> và <code>deletionPolicy</code> là hai trường bắt buộc; <code>parameters</code> tuỳ driver:</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: ebs-snap-retain
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: ebs-snap-delete
  annotations:
    snapshot.storage.kubernetes.io/is-default-class: "true"
driver: ebs.csi.aws.com
deletionPolicy: Delete</code></pre>
<ul>
<li><code>deletionPolicy: Delete</code>: xoá VolumeSnapshotContent thì <strong>ảnh thật ở phía lưu trữ cũng bị xoá</strong>. <code>Retain</code>: cả hai còn lại. Rất giống reclaimPolicy của PV ở bài 9.2.</li>
<li>Annotation <code>snapshot.storage.kubernetes.io/is-default-class: "true"</code> biến lớp thành mặc định: VolumeSnapshot không ghi lớp sẽ dùng nó. Theo tài liệu chỉ nên có <strong>một lớp mặc định cho mỗi driver</strong>; có hai là tạo snapshot thất bại.</li>
<li>Theo tài liệu, tên và tham số của lớp được đặt lúc tạo và <strong>không sửa được sau đó</strong> — muốn đổi deletionPolicy thì tạo lớp mới (ví dụ <code>ebs-snap-retain</code>) rồi dùng lớp đó.</li>
</ul>
<p>Bây giờ phiếu xin ảnh chụp (tệp <code>volumesnapshot.yaml</code>) — nằm cùng namespace với PVC nguồn:</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: pgdata-truoc-migrate
  namespace: labflow
spec:
  volumeSnapshotClassName: ebs-snap-retain
  source:
    persistentVolumeClaimName: pgdata</code></pre>
<p>Mô phỏng sau đây giữ các quy tắc ghi ở tài liệu (CRD phải có, lớp mặc định theo annotation, driver của lớp phải khớp driver của PVC). Nó <strong>bỏ qua</strong> snapshot-controller thật, sidecar, finalizer và lỗi mạng:</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/03-snapshot-restore.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/volume-snapshots/ và volume-snapshot-classes/
BỎ QUA: snapshot-controller thật, sidecar csi-snapshotter, finalizer, lỗi mạng, dung lượng thật.

— Chụp snapshot —
1. snapshot ghi lớp ebs-snap-retain: readyToUse (lớp ebs-snap-retain, deletionPolicy Retain)
2. không ghi lớp, có 1 lớp mặc định: readyToUse (lớp ebs-snap-delete, deletionPolicy Delete)
3. không ghi lớp, hai lớp cùng là mặc định: có nhiều hơn một lớp mặc định cho cùng driver → tạo snapshot thất bại
4. thiếu CRD: không có CRD snapshot.storage.k8s.io → không tạo nổi VolumeSnapshotClass/VolumeSnapshot
5. thiếu snapshot-controller: có CRD nhưng thiếu snapshot-controller → đối tượng được tạo, không ai xử lý (không bao giờ readyToUse)
6. PVC nằm trên driver NFS không hỗ trợ snapshot: driver nfs.csi.example.com không hỗ trợ snapshot</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy VolumeSnapshot được tạo ra là tưởng đã có ảnh.</strong> Đối tượng có thể tồn tại mà chưa ai chụp (case 5: thiếu snapshot-controller). Điều duy nhất chứng minh ảnh dùng được là <code>status.readyToUse: true</code> trên VolumeSnapshot. Kiểm bằng <code>kubectl -n labflow get volumesnapshot pgdata-truoc-migrate -o jsonpath='{.status.readyToUse}'</code> trước khi bắt đầu migrate.</p></div>
<h4>Khi <code>readyToUse</code> mãi không thành <code>true</code></h4>
<p>Đây là việc đầu tiên bạn sẽ gặp trên kind. Đọc xem cụm nói gì, rồi đi dọc chuỗi từ đáy ngăn xếp lên:</p>
<pre><code class="language-bash">kubectl -n labflow describe volumesnapshot pgdata-truoc-migrate    # read Events and Status / Error
kubectl -n labflow get volumesnapshot pgdata-truoc-migrate -o jsonpath='{.status.error}{"&#92;n"}'
kubectl get volumesnapshotcontent                                  # cluster-wide: was a content object created? READYTOUSE column
kubectl describe volumesnapshotcontent &lt;name-from-the-list&gt;        # the driver's error message usually shows here</code></pre>
<ol>
<li><strong>Có CRD chưa?</strong> <code>kubectl get crd | grep snapshot.storage</code> — phải thấy <code>volumesnapshots</code>, <code>volumesnapshotcontents</code>, <code>volumesnapshotclasses</code>. Không thấy gì ⇒ API không biết các kind này (mô phỏng case 4).</li>
<li><strong>snapshot-controller có chạy không?</strong> <code>kubectl get pods -A | grep snapshot-controller</code> (thường ở <code>kube-system</code>). Không có pod ⇒ VolumeSnapshot nằm đó mãi, không có VolumeSnapshotContent nào xuất hiện (case 5).</li>
<li><strong>Có sidecar csi-snapshotter không?</strong> <code>kubectl get pods -A</code>, rồi <code>kubectl -n &lt;ns&gt; get pod &lt;pod-controller-csi&gt; -o jsonpath='{.spec.containers[*].name}'</code> — tìm <code>csi-snapshotter</code>. Thiếu nó thì đối tượng content có nhưng driver không bao giờ được nhờ chụp.</li>
<li><strong>Lớp và driver khớp chưa?</strong> <code>kubectl get volumesnapshotclass</code>: <code>driver</code> của lớp phải bằng driver của PVC, và mỗi driver chỉ có tối đa một lớp mặc định (case 3 và 6). Sau đó đọc log sidecar: <code>kubectl -n &lt;ns&gt; logs &lt;pod-controller-csi&gt; -c csi-snapshotter</code>.</li>
</ol>
<h3>5. Khôi phục: dựng ổ mới từ ảnh bằng dataSource</h3>
<p>Khôi phục <strong>không</strong> "quay ngược" PVC cũ. Bạn tạo một PVC <em>mới</em> có trường <code>dataSource</code> trỏ vào VolumeSnapshot; driver cấp một ổ mới đã chứa sẵn nội dung của ảnh (tài liệu: "provision a new volume, pre-populated with data from a snapshot, by using the dataSource field"). Tệp <code>pvc-restore.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pgdata-khoi-phuc
  namespace: labflow
spec:
  storageClassName: ssd-expand
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 20Gi
  dataSource:
    name: pgdata-truoc-migrate
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io</code></pre>
<ul>
<li>Lớp lưu trữ của PVC mới thường là lớp có cùng driver với lúc chụp. Ổ mới <strong>không được nhỏ hơn</strong> kích thước ảnh (<code>status.restoreSize</code> của VolumeSnapshot); to hơn thì tuỳ driver cho phép (cần kiểm). Case <code>pvc-restore-nho.yaml</code> ở dưới xin 5Gi từ ảnh 10Gi.</li>
<li>Theo mặc định VolumeSnapshot và PVC khôi phục nằm <strong>cùng namespace</strong> (cho phép khác namespace là tính năng riêng, không bàn ở đây).</li>
<li>Khôi phục xong mới chỉ có <em>ổ</em>. Bạn còn phải trỏ Deployment/StatefulSet sang PVC mới và thử mở cơ sở dữ liệu — mục 6 giải thích vì sao bước "thử mở" là bắt buộc.</li>
</ul>
<div class="out">— Khôi phục thành PVC mới (restoreSize giả định 10Gi) —
pgdata-khoi-phuc       xin 20Gi  Bound sau khi cấp phát — ổ mới 20Gi, nội dung từ snapshot
pgdata-khoi-phuc-nho   xin 5Gi   TỪ CHỐI ở bước cấp phát — xin 5Gi &lt; restoreSize 10Gi</div>
<p>Còn một mảnh: điều gì xảy ra với ảnh khi bạn xoá VolumeSnapshot hoặc cả namespace.</p>
<div class="out">— Xoá VolumeSnapshot hoặc namespace: bản trên backend còn không? —
deletionPolicy Delete xoá VolumeSnapshot → VolumeSnapshotContent + snapshot trên backend: MẤT
deletionPolicy Retain xoá VolumeSnapshot → VolumeSnapshotContent + snapshot trên backend: CÒN
Retain + xoá namespace: đối tượng VolumeSnapshot mất, nội dung trên backend còn; muốn dùng lại phải tạo VolumeSnapshot kiểu "có sẵn" (source.volumeSnapshotContentName).</div>
<p>Hệ quả thực tế: lớp <code>Delete</code> + <code>kubectl delete ns labflow</code> là mất <em>cả ổ lẫn ảnh</em> nếu cả hai đều dùng policy xoá. Lớp <code>Retain</code> giữ lại ảnh ở phía lưu trữ, nhưng đối tượng VolumeSnapshot đã mất nên phải dựng lại bằng dạng "có sẵn" (<code>source.volumeSnapshotContentName</code>) — tài liệu có ví dụ dạng này. Đây là một lý do vững để dữ liệu sống còn dùng Retain cho cả StorageClass lẫn VolumeSnapshotClass.</p>
<h3>6. Ảnh chụp "ngang" lúc ứng dụng đang ghi: nhất quán khi sập, chưa chắc nhất quán với ứng dụng</h3>
<p>Snapshot chụp ổ ở mức khối, <strong>không biết</strong> ứng dụng đang làm gì. Nếu ứng dụng đang ghi dở thì ảnh giống như ổ bị rút điện đúng lúc đó: người ta gọi là <em>crash-consistent</em> (nhất quán như sau một lần sập máy). Với cơ sở dữ liệu có nhật ký ghi trước (WAL — mọi thay đổi được ghi vào nhật ký trước), khởi động lại từ ảnh như vậy thường tự phục hồi: PostgreSQL phát lại nhật ký như sau một lần mất điện. Với ứng dụng tự ghi đè tệp mà không có nhật ký, ảnh có thể là nửa cũ nửa mới — hỏng.</p>
<div class="callout warn"><p><strong>Điều kiện làm cho "tự phục hồi" đúng:</strong> ảnh phải chụp <em>toàn bộ</em> thư mục dữ liệu, gồm cả WAL, <strong>tại đúng một thời điểm</strong>. Chỉ an toàn khi dữ liệu và WAL nằm trên <strong>cùng một volume</strong> (hoặc dùng group snapshot, hoặc tạm dừng ghi trước khi chụp). Nếu PGDATA và WAL nằm trên <strong>hai PVC khác nhau</strong>, hai snapshot được chụp lệch nhau chút ít, nhật ký không còn khớp với tệp dữ liệu, và việc khôi phục có thể thất bại hoặc làm hỏng cơ sở dữ liệu. Ảnh của hai volume chụp riêng lẻ không bao giờ đảm bảo nhất quán.</p></div>
<p>Demo dưới đây dùng <strong>tệp thật</strong> trong <code>tmp/</code>, nhưng "snapshot" là <strong>mô hình</strong>: sao chép các byte đầu của tệp rồi dừng giữa chừng. Không có ổ đĩa, CSI hay Kubernetes ở đây.</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/04-crash-consistent.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải ổ đĩa thật): snapshot = bản sao các byte đầu của tệp, cắt giữa lúc ứng dụng đang ghi.

A. kho có nhật ký (WAL): tệp gốc 79 byte, snapshot cắt ở byte 65
   phát lại: 2 bản ghi hợp lệ [dat-phong A101 | dat-phong B202], bỏ 13 byte đuôi dở dang → MỞ ĐƯỢC, mất bản ghi cuối

B. tệp JSON ghi đè tại chỗ (không nhật ký): snapshot giữa lúc ghi
   nội dung snapshot: {"phong":"A101","trangThai":"dang-muon",etBi":["T1","T2"],"phienBan":1}
   JSON.parse HỎNG — SyntaxError

C. tạm dừng ghi rồi chụp: đọc được, phiên bản 2 nguyên vẹn</div>
<ul>
<li><strong>A</strong> — kho có nhật ký: phát lại được 2 bản ghi, bỏ phần đuôi dở dang; mất bản ghi cuối nhưng mở được.</li>
<li><strong>B</strong> — tệp JSON ghi đè tại chỗ: ảnh là hỗn hợp hai phiên bản, <code>JSON.parse</code> hỏng.</li>
<li><strong>C</strong> — tạm dừng ghi (quiesce) rồi mới chụp: nguyên vẹn. Với cơ sở dữ liệu, "tạm dừng" thường là lệnh riêng của chính nó — PostgreSQL có cặp hàm bắt đầu/kết thúc sao lưu mức tệp, xem mục "File System Level Backup" trong <a href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">tài liệu PostgreSQL</a>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chụp xong là tin, không bao giờ thử khôi phục.</strong> <code>readyToUse: true</code> chỉ nói driver đã chụp xong, không nói cơ sở dữ liệu mở được. Một bản sao chưa từng được khôi phục thử là một niềm tin, không phải bản sao lưu. Hãy diễn tập: tạo PVC từ ảnh, chạy một pod PostgreSQL tạm trên nó, chạy một truy vấn đếm dòng.</p></div>
<h3>7. Ba loại "bản sao" cứu ba loại tai nạn khác nhau</h3>
<p>Đề cương gọi tên điều này: <strong>sao lưu ứng dụng vs sao lưu etcd</strong>, và giữa hai thứ đó là snapshot volume. Nhớ lại bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 — chụp snapshot etcd</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 — khôi phục etcd</a>: etcd là sổ cái gốc của cụm — nó lưu <em>định nghĩa</em> mọi đối tượng (Deployment, Service, PVC, PV, Secret…), <strong>không lưu byte bên trong ổ đĩa</strong>. Khôi phục etcd mà ổ đã mất thì phiếu PVC còn, đồ trong ngăn kho thì không.</p>
<table><thead><tr><th>Loại bản sao</th><th>Chứa gì</th><th>Nằm ở đâu</th><th>Cứu được</th></tr></thead><tbody>
<tr><td>Sao lưu etcd (bài 4.2)</td><td>định nghĩa đối tượng của cả cụm</td><td>tệp bạn cất ra ngoài cụm</td><td>mất etcd, xoá nhầm đối tượng (cần khôi phục cả cụm)</td></tr>
<tr><td>Snapshot volume (bài này)</td><td>byte trên một ổ, tại một thời điểm</td><td>thường ngay trong hệ lưu trữ của driver</td><td>một ổ hỏng, migrate hỏng, xoá nhầm dữ liệu trên ổ</td></tr>
<tr><td>Sao lưu mức ứng dụng (<code>pg_dump</code>…)</td><td>nội dung logic: bảng, dòng</td><td>kho bạn chọn, ngoài cụm và ngoài hệ lưu trữ</td><td>mất cả hệ lưu trữ, <code>DROP TABLE</code> nhầm, chuyển sang phiên bản/nhà cung cấp khác</td></tr>
</tbody></table>
<p>Đọc kỹ cột "Nằm ở đâu": tài liệu snapshot không nói ảnh nằm ở đâu — điều đó tuỳ driver. Nhiều driver cho ảnh nằm trong chính hệ lưu trữ đang chứa ổ gốc; nếu hệ đó mất, ảnh mất theo. Mô hình dưới đây (đọc <code>coverage.yaml</code>) thử năm tai nạn với ba loại bản sao. Đây là <strong>mô hình bài tự đặt</strong>, không đo từ hệ thật:</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/05-ma-tran-sao-luu.mjs</code></pre>
<div class="out">MÔ HÌNH (không phải đo đạc từ hệ thật) — đọc chay/cka-9-3-mo-rong-snapshot/coverage.yaml

— VolumeSnapshotClass deletionPolicy = Delete —
xoa-nham-namespace   mất objects+data+logic | etcd-snapshot: cứu objects | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG
etcd-hong-het        mất objects            | etcd-snapshot: cứu objects | volume-snapshot: không phủ | pg-dump-ngoai: không phủ | đủ ba tầng: CÓ
mot-o-hong           mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
drop-table-nham      mất logic              | etcd-snapshot: không phủ | volume-snapshot: cứu logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
mat-ca-backend       mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG
…
— VolumeSnapshotClass deletionPolicy = Retain —
xoa-nham-namespace   mất objects+data+logic | etcd-snapshot: cứu objects | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
etcd-hong-het        mất objects            | etcd-snapshot: cứu objects | volume-snapshot: không phủ | pg-dump-ngoai: không phủ | đủ ba tầng: CÓ
mot-o-hong           mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: cứu data+logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
drop-table-nham      mất logic              | etcd-snapshot: không phủ | volume-snapshot: cứu logic | pg-dump-ngoai: cứu logic | đủ ba tầng: CÓ
mat-ca-backend       mất data+logic         | etcd-snapshot: không phủ | volume-snapshot: bản sao cũng mất | pg-dump-ngoai: cứu logic | đủ ba tầng: KHÔNG</div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Tầng 1</span><span class="lz-t">Đối tượng (etcd)</span><span class="lz-d">bản sao: snapshot etcd cất ngoài cụm</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 2</span><span class="lz-t">Byte trên ổ</span><span class="lz-d">bản sao: VolumeSnapshot (Retain nếu dữ liệu sống còn)</span></div>
  <div class="lz-step"><span class="lz-k">Tầng 3</span><span class="lz-t">Dữ liệu logic</span><span class="lz-d">bản sao: pg_dump ra kho ngoài hệ lưu trữ + thử khôi phục định kỳ</span></div>
</div>
<p>Kết luận đọc từ mô hình: <strong>không có loại bản sao nào đủ một mình</strong>. Dòng <code>xoa-nham-namespace</code> với lớp Delete là dòng đáng sợ nhất: chỉ còn snapshot etcd (khôi phục được định nghĩa) và bản dump ngoài (khôi phục được dữ liệu logic). Quy tắc quen thuộc của dân sao lưu — nhiều bản sao, trên nhiều loại lưu trữ, ít nhất một bản nằm ở nơi khác (thường gọi là 3-2-1) — chính là câu trả lời cho bảng này.</p>
<h3>8. Góc kẻ xấu và sự cố: cơ chế nào chặn được, cơ chế nào không</h3>
<p><strong>Sự cố thật có nguồn — GitLab, 31/01/2017.</strong> Trong <a href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">bài hậu kiểm (postmortem) do chính GitLab đăng</a>, công ty kể một sự cố cơ sở dữ liệu ngày 31/01/2017 làm mất dữ liệu (dự án, bình luận, tài khoản…) của một khoảng thời gian buổi chiều–tối, tính từ khoảng 17:20 UTC. Điều đáng học cho bài này: họ có <em>nhiều</em> cách phục hồi — bản <code>pg_dump</code>, snapshot LVM, snapshot đĩa Azure, nhân bản PostgreSQL — nhưng bài viết có mục tên "Broken recovery procedures" và nói quá trình tìm và dùng bản sao lưu "failed completely"; kho S3 chứa bản sao lưu thì trống. Nhân bản (replication) được mô tả là dùng cho chuyển đổi dự phòng, không phải khôi phục thảm hoạ. Bài học khớp hoàn toàn với mục 6 và 7: có nhiều loại bản sao chưa phải là có thể khôi phục; chỉ lần <em>khôi phục thử</em> mới chứng minh.</p>
<table><thead><tr><th>Kịch bản</th><th>Cơ chế chặn/giảm được</th><th>Cơ chế KHÔNG chặn được</th></tr></thead><tbody>
<tr><td>Ai đó xoá namespace labflow</td><td>class và VolumeSnapshotClass dùng <code>Retain</code>; RBAC không cho CI/GitOps xoá namespace production (bài 5.4)</td><td>snapshot etcd một mình — nó không có byte của ổ</td></tr>
<tr><td>Kẻ có quyền tạo PVC trong namespace</td><td>RBAC hẹp: ai tạo được PVC có <code>dataSource</code> trỏ vào snapshot là đọc được dữ liệu của snapshot đó — coi quyền <code>volumesnapshots</code> như quyền đọc dữ liệu</td><td>kiểm soát ở tầng pod/node không thấy việc này, vì nó diễn ra ở tầng lưu trữ</td></tr>
<tr><td>Tài khoản đám mây bị chiếm</td><td>bản sao ở tài khoản/kho khác, quyền xoá tách riêng; nhiều dịch vụ có khoá chống xoá — tuỳ dịch vụ, kiểm tài liệu</td><td>snapshot nằm cùng tài khoản với ổ: cùng thông tin đăng nhập xoá được cả hai</td></tr>
<tr><td><code>DROP TABLE</code> nhầm lúc 14:03</td><td>snapshot gần nhất + khôi phục sang PVC mới để lấy lại bảng; WAL lưu trữ để về đúng thời điểm (khoá postgresql)</td><td>mở rộng PVC — to hơn không cứu được dữ liệu đã xoá</td></tr>
</tbody></table>
<h3>9. Chạy thử từng bước trên cụm của bạn</h3>
<p>Cần cụm dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>. Cụm kind mặc định thường có sẵn một StorageClass, nhưng nó <strong>có thể không hỗ trợ mở rộng hay snapshot</strong> — bước 1 và 2 chính là để bạn thấy điều đó, không đoán.</p>
<p><strong>Bước 1 — xem các lớp và cờ mở rộng:</strong></p>
<pre><code class="language-bash">kubectl get sc -o custom-columns=NAME:.metadata.name,PROVISIONER:.provisioner,EXPAND:.allowVolumeExpansion</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> mỗi lớp một dòng; cột EXPAND là <code>true</code> hoặc <code>&lt;none&gt;</code>. Đạt khi: bạn ghi được lớp mặc định của mình có cho mở rộng hay không.</p></div>
<p><strong>Bước 2 — tạo PVC + pod nhỏ rồi xin to hơn:</strong></p>
<pre><code class="language-bash">SC=$(kubectl get sc -o jsonpath='{.items[0].metadata.name}')
kubectl create ns labflow
cat &lt;&lt;EOF | kubectl apply -f -
apiVersion: v1
kind: PersistentVolumeClaim
metadata: { name: pgdata, namespace: labflow }
spec:
  storageClassName: $SC
  accessModes: ["ReadWriteOnce"]
  resources: { requests: { storage: 1Gi } }
---
apiVersion: v1
kind: Pod
metadata: { name: dung-ghi, namespace: labflow }
spec:
  containers:
  - name: c
    image: busybox:1.36
    command: ["sh", "-c", "sleep 3600"]
    volumeMounts: [{ name: d, mountPath: /data }]
  volumes: [{ name: d, persistentVolumeClaim: { claimName: pgdata } }]
EOF
kubectl -n labflow wait --for=condition=Ready pod/dung-ghi --timeout=120s   # PVC phải Bound rồi mới xin to được / the PVC must be Bound first
kubectl -n labflow patch pvc pgdata -p '{"spec":{"resources":{"requests":{"storage":"2Gi"}}}}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nếu lớp của bạn có EXPAND rỗng, lệnh <code>patch</code> bị API <strong>từ chối</strong> với một thông báo nói lớp không cho mở rộng — đó là mô phỏng case C bằng thật. Nếu lớp cho mở rộng, lệnh được chấp nhận và CAPACITY lên 2Gi sau một lúc (tuỳ driver), pod <code>dung-ghi</code> vẫn Running, RESTARTS vẫn 0. Trong lúc chờ, <code>kubectl -n labflow describe pvc pgdata</code> có thể hiện condition resize (<code>Resizing</code> / <code>FileSystemResizePending</code> — tên tuỳ phiên bản); hãy ghi lại điều bạn thực sự thấy. Đạt khi: bạn thấy đúng một trong hai kết quả và giải thích được vì sao.</p></div>
<p><strong>Bước 3 — thử snapshot bằng driver mẫu của dự án kubernetes-csi:</strong> kind không kèm CRD snapshot. Dự án <a href="https://github.com/kubernetes-csi/csi-driver-host-path" target="_blank" rel="noopener">csi-driver-host-path</a> là driver <em>mẫu để thử nghiệm</em> (README ghi rõ đây chỉ là bản demo dùng cho CI, không dùng production) và có hỗ trợ snapshot; nó yêu cầu cài sẵn CRD VolumeSnapshot và snapshot-controller. Làm theo đúng tệp <code>docs/deploy-1.17-and-later.md</code> của repo (phiên bản CRD ghi ở đó), rồi:</p>
<pre><code class="language-bash">git clone https://github.com/kubernetes-csi/csi-driver-host-path.git
cd csi-driver-host-path
deploy/kubernetes-latest/deploy.sh
kubectl apply -f examples/csi-storageclass.yaml
kubectl apply -f examples/csi-pvc.yaml
kubectl get volumesnapshotclass        # sample class: csi-hostpath-snapclass
kubectl apply -f examples/csi-snapshot-v1.yaml
kubectl get volumesnapshot new-snapshot-demo -o jsonpath='{.status.readyToUse}'
kubectl apply -f examples/csi-restore.yaml
kubectl get pvc hpvc-restore</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get volumesnapshotclass</code> liệt kê một lớp có driver <code>hostpath.csi.k8s.io</code>; lệnh jsonpath in <code>true</code> khi ảnh sẵn sàng (đợi vài giây, chạy lại nếu rỗng); <code>hpvc-restore</code> là một PVC mới. Tên tệp ví dụ và tên đối tượng lấy từ README/tài liệu của repo lúc soạn — nếu repo đã đổi, theo repo. Với lớp binding WaitForFirstConsumer, PVC khôi phục có thể ở Pending tới khi có pod dùng nó — đó là bình thường (bài 9.1). Đạt khi: <code>readyToUse</code> là true và PVC khôi phục tồn tại.</p></div>
<div class="callout ok"><p><strong>Nếu <code>readyToUse</code> rỗng hoặc false:</strong> chạy <code>kubectl describe volumesnapshot new-snapshot-demo</code> (Events, <code>status.error</code>) và <code>kubectl get volumesnapshotcontent</code>; rồi kiểm <code>kubectl get crd | grep snapshot.storage</code>, <code>kubectl get pods -A | grep snapshot-controller</code> và xem pod controller của driver có container <code>csi-snapshotter</code> không — danh sách đầy đủ ở mục 4.</p></div>
<p>Dọn dẹp: <code>deploy/kubernetes-latest/destroy.sh</code> trong repo (theo tài liệu của repo) và <code>kubectl delete ns labflow</code>.</p>
<h3>10. Với cuongthai.com thì việc này đang làm thế nào — và khi nào mới đáng dùng</h3>
<p>cuongthai.com là Docker Compose trên một VPS, không có cụm. Nhưng hai chuyện của bài này bạn đã sống qua: <strong>ổ đầy</strong> — ngày 18/08/2026 một lần deploy chết với <code>no space left on device</code> khi đĩa VPS còn 1,8 GB, và cache build từng phình 7,6 GB ngay trên đĩa chứa PostgreSQL; câu trả lời của bạn là một job dọn đĩa hằng tuần. Trên cụm, nhóm nào cũng có thêm một lựa chọn: <em>nới ổ bằng một dòng</em> (mục 3) thay vì chỉ dọn. Và <strong>sao lưu</strong>: trong tài liệu vận hành mình được đọc không có chi tiết bạn sao lưu PostgreSQL bằng gì và cất ở đâu, nên mình không đoán — hãy tự điền bảng này cho cuongthai.com:</p>
<table><thead><tr><th>Câu hỏi</th><th>Câu trả lời của bạn</th></tr></thead><tbody>
<tr><td>Bản sao dữ liệu PostgreSQL nằm trên cùng VPS hay ngoài VPS?</td><td>…</td></tr>
<tr><td>Đã bao giờ khôi phục thử bản đó vào một nơi khác và truy vấn thử chưa?</td><td>…</td></tr>
<tr><td>Nếu mất cả VPS hôm nay, còn gì để dựng lại và mất tối đa bao lâu dữ liệu?</td><td>…</td></tr>
</tbody></table>
<p><strong>Khi nào một VPS + script vẫn đủ:</strong> một cơ sở dữ liệu, một người vận hành, chịu được một lần dựng lại — một <code>pg_dump</code> theo lịch ra kho ngoài VPS (ví dụ bucket R2 mà bạn đã dùng cho ảnh) và một lần thử khôi phục mỗi tháng là đủ nghiêm túc. Cơ chế của bài này đáng dùng khi có <em>nhiều</em> khối lượng có trạng thái, nhiều đội, và yêu cầu nới ổ không gián đoạn hoặc "chụp trước khi nâng cấp" theo quy trình — tức là khi cụm đã tồn tại vì lý do khác.</p>
<h3>11. Ở công ty làm thế nào</h3>
<p><strong>Tuần đầu của một intern DevOps ở dự án có cụm tự host</strong> hiếm khi là "dựng snapshot từ số 0". Thường là một ticket nhỏ: "PVC của cơ sở dữ liệu staging đầy 90%" hoặc "chụp snapshot trước khi migrate". Bạn được kỳ vọng: đọc lớp để biết có <code>allowVolumeExpansion</code> không, hỏi người phụ trách trước khi đụng namespace production, sửa số ở PVC (không ở PV), theo dõi tới khi <code>status.capacity</code> đổi, ghi lại vào ticket.</p>
<ul>
<li><strong>Cảnh báo trước khi đầy:</strong> kubelet xuất số liệu dung lượng volume — ví dụ <code>kubelet_volume_stats_used_bytes</code> chia <code>kubelet_volume_stats_capacity_bytes</code> — và Prometheus báo khi vượt một ngưỡng đội tự chọn (ví dụ 80%; ngưỡng là của đội, không phải chuẩn). Nền tảng đo đạc xem khoá <a href="/courses/observability-monitoring" target="_blank" rel="noopener">observability-monitoring</a>.</li>
<li><strong>Mở rộng đi qua Git:</strong> số GiB trong PVC nằm trong kho cấu hình; đổi nó bằng pull request có người duyệt, không <code>kubectl patch</code> tay trên production (trừ khi sự cố, và ghi lại).</li>
<li><strong>Snapshot theo lịch và trước thay đổi lớn</strong>: thường do một công cụ chạy trên cụm (ví dụ Velero cho đối tượng + volume, hoặc công cụ riêng của cơ sở dữ liệu), kèm chính sách giữ bao lâu, và <strong>bản dump ra ngoài</strong> cho dữ liệu sống còn.</li>
<li><strong>Diễn tập khôi phục định kỳ</strong> trên cụm thử: tạo PVC từ ảnh, mở cơ sở dữ liệu, chạy truy vấn đối chiếu; ghi thời gian thực tế để biết RTO thật. Sao lưu etcd (bài 4.2) có lịch riêng và cũng được diễn tập.</li>
<li><strong>Quota</strong>: dung lượng PVC được chặn bởi <code>requests.storage</code> của ResourceQuota (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>); việc xin to một PVC chạm quota thế nào, hãy tự thử và ghi lại trên cụm của bạn.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane; ổ đĩa và snapshot thật nằm ở dịch vụ lưu trữ của họ, qua một driver CSI mà đội thường phải bật/cập nhật (tuỳ dịch vụ). Ví dụ AWS: đọc <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">4.3 — Ổ EBS, snapshot và instance store</a> để thấy snapshot EBS ở phía AWS.</li>
</ul>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<ol>
<li><strong>(Intern/fresher) "PVC của database đầy 90%, bạn làm gì?"</strong><br><em>Mẫu:</em> xem lớp có <code>allowVolumeExpansion: true</code> không; nếu có thì sửa <code>spec.resources.requests.storage</code> của PVC lên số lớn hơn, theo dõi <code>describe pvc</code> tới khi capacity đổi; pod không cần khởi động lại. <em>Đào sâu:</em> "Sao không thu nhỏ được?" — Kubernetes không hỗ trợ thu nhỏ PVC, phải chuyển dữ liệu sang PVC nhỏ hơn bằng công cụ ứng dụng. <em>Lỗi hay gặp:</em> sửa <code>capacity</code> của PV, hoặc xoá PVC "cho tạo lại".</li>
<li><strong>(Fresher) "Snapshot etcd khác snapshot volume thế nào?"</strong><br><em>Mẫu:</em> etcd lưu định nghĩa đối tượng của cả cụm; snapshot volume lưu byte của một ổ. Khôi phục etcd không trả lại dữ liệu trong ổ. <em>Đào sâu:</em> "Xoá nhầm namespace thì cần cả hai?" — thường là cả hai, cộng bản dump ngoài nếu dữ liệu sống còn. <em>Lỗi hay gặp:</em> nghĩ sao lưu etcd là sao lưu dữ liệu ứng dụng.</li>
<li><strong>(1–2 năm) "VolumeSnapshot báo readyToUse: true — tin được để migrate chưa?"</strong><br><em>Mẫu:</em> nó nói driver đã chụp xong, ảnh là crash-consistent; với PostgreSQL thường mở lại được nhờ WAL nhưng nên diễn tập khôi phục thật, và với ứng dụng không có nhật ký thì phải tạm dừng ghi trước. <em>Đào sâu:</em> "Ảnh nằm ở đâu?" — tuỳ driver, thường cùng hệ lưu trữ; nên có bản ngoài. <em>Lỗi hay gặp:</em> coi snapshot là bản sao lưu duy nhất.</li>
<li><strong>(3+ năm) "Thiết kế sao lưu PostgreSQL trên cụm tự host của ngân hàng."</strong><br><em>Mẫu:</em> StorageClass và VolumeSnapshotClass dùng Retain; snapshot theo lịch + trước thay đổi; bản dump/WAL lưu trữ ra kho ngoài cụm và ngoài hệ lưu trữ; sao lưu etcd riêng; RBAC tách quyền xoá; diễn tập khôi phục định kỳ và đo RTO/RPO thật; cảnh báo dung lượng. <em>Đào sâu:</em> "Làm sao biết bản sao lưu dùng được?" — chỉ lần khôi phục thử mới chứng minh (nhắc GitLab 2017). <em>Lỗi hay gặp:</em> liệt kê công cụ mà không nói nơi lưu, phân quyền và diễn tập.</li>
</ol>
<h3>13. Tác vụ kiểu đề thi CKA (bài luyện tự soạn, không phải đề thi thật)</h3>
<p><strong>Đề (gợi ý 10–12 phút):</strong> Trong namespace <code>shop</code> có PVC <code>media</code> (5Gi, lớp <code>fast</code>). Hãy: (1) cho phép lớp <code>fast</code> mở rộng volume; (2) nâng <code>media</code> lên 8Gi; (3) tạo VolumeSnapshotClass <code>fast-snap</code> (driver <code>ebs.csi.aws.com</code>, deletionPolicy <code>Retain</code>); (4) chụp <code>media</code> thành VolumeSnapshot <code>media-snap</code> bằng lớp đó; (5) khôi phục thành PVC <code>media-restore</code> xin 8Gi, lớp <code>fast</code>. Trạng thái ban đầu là tệp <code>de-luyen-truoc.yaml</code>.</p>
<p><strong>Lời giải từng lệnh:</strong></p>
<pre><code class="language-bash">kubectl patch sc fast -p '{"allowVolumeExpansion":true}'
kubectl -n shop patch pvc media -p '{"spec":{"resources":{"requests":{"storage":"8Gi"}}}}'
kubectl apply -f de-luyen-loi-giai.yaml     # VolumeSnapshotClass, VolumeSnapshot and restored PVC
kubectl -n shop get volumesnapshot media-snap -o jsonpath='{.status.readyToUse}'</code></pre>
<p>Trạng thái cuối mong muốn (tệp <code>de-luyen-loi-giai.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: fast
provisioner: ebs.csi.aws.com
reclaimPolicy: Delete
allowVolumeExpansion: true
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: media
  namespace: shop
spec:
  storageClassName: fast
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 8Gi
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: fast-snap
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: media-snap
  namespace: shop
spec:
  volumeSnapshotClassName: fast-snap
  source:
    persistentVolumeClaimName: media
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: media-restore
  namespace: shop
spec:
  storageClassName: fast
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 8Gi
  dataSource:
    name: media-snap
    kind: VolumeSnapshot
    apiGroup: snapshot.storage.k8s.io</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh patch lớp và PVC được chấp nhận; <code>readyToUse</code> in <code>true</code> sau một lúc; <code>media-restore</code> xuất hiện (Bound hoặc Pending chờ pod tuỳ lớp binding). Đạt khi: <code>kubectl -n shop get pvc media media-restore</code> thấy cả hai PVC và <code>media</code> xin 8Gi. Nhắc: ba lệnh này cần driver có hỗ trợ mở rộng và snapshot; trên cụm không có, bạn chỉ thấy phần API chấp nhận.</p></div>
<p>Bộ chấm tự soạn dưới đây đọc hai tệp YAML và kiểm năm yêu cầu (không có cụm thật, không phải đề thi thật):</p>
<pre><code class="language-bash">node chay/cka-9-3-mo-rong-snapshot/06-de-luyen.mjs</code></pre>
<div class="out">BỘ CHẤM tự soạn (không phải đề thi thật, không có cụm thật)

de-luyen-truoc.yaml: 0/5
  THIẾU class fast có allowVolumeExpansion: true
  THIẾU PVC media xin 8Gi
  THIẾU VolumeSnapshotClass fast-snap có deletionPolicy: Retain
  THIẾU có VolumeSnapshot trong shop chụp PVC media bằng lớp fast-snap
  THIẾU PVC media-restore trỏ dataSource tới snapshot và xin ≥ 8Gi

de-luyen-loi-giai.yaml: 5/5
  ĐẠT  class fast có allowVolumeExpansion: true
  ĐẠT  PVC media xin 8Gi
  ĐẠT  VolumeSnapshotClass fast-snap có deletionPolicy: Retain
  ĐẠT  có VolumeSnapshot trong shop chụp PVC media bằng lớp fast-snap
  ĐẠT  PVC media-restore trỏ dataSource tới snapshot và xin ≥ 8Gi</div>
<div class="callout ok"><p><strong>Mẹo thi:</strong> trên máy thi bạn thường tra được tài liệu kubernetes.io; trang Volume Snapshots và Persistent Volumes có sẵn ví dụ YAML để chép. Điều cần ở trong đầu là <em>thứ tự</em>: lớp cho phép trước, PVC to sau; lớp snapshot trước, snapshot sau, khôi phục cuối.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy lại ba mô phỏng (<code>02</code>, <code>03</code>, <code>05</code>) và sửa <code>coverage.yaml</code>: thêm sự cố "mat-etcd-va-ca-backend". Dự đoán trước dòng kết quả, rồi chạy kiểm.</li>
<li>Trên cụm của bạn làm bước 1 và 2 của mục 9: ghi lớp mặc định của bạn có cho mở rộng không và lệnh patch cho kết quả gì.</li>
<li>Làm bước 3 (driver mẫu) và khôi phục snapshot thành PVC mới. Ghi lại giá trị <code>readyToUse</code>.</li>
<li>Chạy <code>04-crash-consistent.mjs</code>, rồi viết 3 dòng: ứng dụng nào của bạn (Express + Prisma + PostgreSQL, Redis) sẽ sống sót sau ảnh crash-consistent và ứng dụng nào cần tạm dừng ghi?</li>
<li>Điền bảng ba câu của mục 10 cho cuongthai.com bằng sự thật của bạn.</li>
</ol><p><strong>Đạt khi:</strong> bạn nộp được (a) dòng kết quả đúng như dự đoán cho sự cố mới, (b) một câu về lớp mặc định của bạn và kết quả patch, (c) giá trị <code>readyToUse</code>, (d) bảng mục 10 đã điền.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">allowVolumeExpansion (cho phép mở rộng volume)</span><span class="v">trường của StorageClass cho phép PVC xin dung lượng lớn hơn</span></div>
  <div class="kv"><span class="k">Volume expansion (mở rộng volume)</span><span class="v">nới chính ổ đang dùng thay vì tạo ổ mới; không thu nhỏ được</span></div>
  <div class="kv"><span class="k">VolumeSnapshot (ảnh chụp volume)</span><span class="v">phiếu xin một ảnh chụp của PVC, nằm trong namespace</span></div>
  <div class="kv"><span class="k">VolumeSnapshotContent (nội dung ảnh chụp)</span><span class="v">đối tượng cấp cụm trỏ tới ảnh thật, như PV với PVC</span></div>
  <div class="kv"><span class="k">VolumeSnapshotClass (lớp snapshot)</span><span class="v">cấp cụm; ghi driver và deletionPolicy</span></div>
  <div class="kv"><span class="k">deletionPolicy (chính sách xoá ảnh)</span><span class="v">Delete xoá cả ảnh thật, Retain giữ lại</span></div>
  <div class="kv"><span class="k">Crash-consistent (nhất quán như sau sập máy)</span><span class="v">ảnh như ổ bị rút điện đúng lúc đó; ứng dụng phải tự phục hồi được</span></div>
  <div class="kv"><span class="k">Quiesce (tạm dừng ghi)</span><span class="v">cho ứng dụng ngừng ghi trước khi chụp để ảnh nhất quán với ứng dụng</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>PVC chỉ to ra được khi lớp bật <code>allowVolumeExpansion: true</code> và driver biết mở rộng; không bao giờ thu nhỏ.</li>
<li>Sửa số ở PVC, không ở PV; PV không đổi thành PV mới và pod đang chạy không cần tạo lại.</li>
<li>VolumeSnapshotClass / VolumeSnapshot / VolumeSnapshotContent là CRD; cụm phải có CRD, snapshot-controller và driver hỗ trợ snapshot.</li>
<li>Khôi phục = PVC mới có <code>dataSource</code> trỏ vào snapshot; kiểm <code>readyToUse</code> và diễn tập mở cơ sở dữ liệu.</li>
<li>Snapshot volume thường là crash-consistent và thường nằm cùng hệ lưu trữ — chưa phải bản sao lưu đủ.</li>
<li>Etcd giữ định nghĩa, ổ giữ byte, ứng dụng giữ nghĩa: cần ba loại bản sao và lần khôi phục thử.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshots — kubernetes.io</span><span class="lc-sub">Tài liệu chính thức: ba đối tượng, dynamic và pre-provisioned, khôi phục.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshot-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshot Classes — kubernetes.io</span><span class="lc-sub">driver, deletionPolicy, lớp mặc định.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — Expanding PVCs</span><span class="lc-sub">Mục mở rộng PVC, mở rộng khi đang dùng và khôi phục khi mở rộng hỏng.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-csi/csi-driver-host-path" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">kubernetes-csi/csi-driver-host-path</span><span class="lc-sub">Driver mẫu hỗ trợ snapshot để thử trên cụm của bạn (không dùng production).</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">GitLab — Postmortem of database outage of January 31</span><span class="lc-sub">Hậu kiểm gốc: nhiều loại bản sao nhưng khôi phục thất bại.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/backup-file.html" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — File System Level Backup</span><span class="lc-sub">Điều kiện để chụp tệp dữ liệu PostgreSQL ở mức hệ tệp.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories — k8s.af</span><span class="lc-sub">Kho sự cố thật của cộng đồng; đọc để thấy tai nạn lưu trữ và sao lưu.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài 4.2 — Chụp snapshot etcd</span><span class="lc-sub">Nửa còn lại của mục 7: bản sao của định nghĩa.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 15.2 — WAL và khôi phục theo thời điểm</span><span class="lc-sub">Vì sao có nhật ký thì ảnh crash-consistent vẫn mở được.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL 15.1 — Sao lưu logic bằng pg_dump</span><span class="lc-sub">Tầng 3 của mục 7.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Bài 9.4 — Lab chương 9</span><span class="lc-sub">Áp lưu trữ chương này vào Mốc dự án 9.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "9.4 — 🧪 Lab 9: The LabFlow storage dossier + 🛠 Project milestone 9|||9.4 — 🧪 Lab 9: Hồ sơ lưu trữ của cụm LabFlow + 🛠 Mốc dự án 9",
      slug: "cka-9-4-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 9: chạy bộ kiểm chéo 13 phép trên hồ sơ lưu trữ (StorageClass, PVC, quota theo lớp, snapshot), tìm 13 lỗi trong bản hỏng, xem vòng đời PV Retain/Delete trong mô phỏng và làm hai tác vụ kiểu CKA, rồi làm Mốc dự án 9 trên cụm kind của bạn với bốn bằng chứng đo thật.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.4 · Lab + Project milestone 9</span>
<h2>The LabFlow storage dossier: cross-check 13 rules between StorageClass, PVC, quota and snapshot, watch a disk travel from Pending to Released in a simulation, then prove it with four measurements on your own cluster — Project milestone 9</h2>
<p class="lead">The three lessons of chapter 9 taught the pieces: StorageClasses and dynamic provisioning (9.1), hand-made PVs, access modes and reclaiming (9.2), expansion and snapshots (9.3). This lesson joins them into ONE acceptance session: you run a 13-check cross-validator over a "storage dossier" kept in Git, find the 13 mistakes in the broken copy, watch the life of a disk in a simulation, then take four real measurements on your kind cluster. The result is Project milestone 9 of the LabFlow cluster: the <code>labflow-data</code> namespace has storage classes that follow the policy, dynamically provisioned PVCs, per-class quota and a snapshot you can restore from.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-9-4-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-9-4-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already learned in chapter 9: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> (a StorageClass is the warehouse price list; the default class fills in a PVC that names none; <code>WaitForFirstConsumer</code> waits for a pod before provisioning), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a> (<code>Retain</code> leaves the PV <code>Released</code>, and that PV does not rebind to a new PVC by itself; access modes are what the driver can do, not what the PVC wishes), and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a> (<code>allowVolumeExpansion</code> lives on the class and only grows; a snapshot is not yet a backup; restoring means a new PVC with <code>dataSource</code>). This lesson does not teach them again — it makes you use them all at once, on the same set of files. The cluster part needs the kind cluster from <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>.</p></div>

<h3>1. The brief: a ticket for LabFlow's storage namespace</h3>
<p>The scenario is made up by this lesson (not a real incident). You are on call for the LabFlow cluster — three VMs <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> built in chapter 2. The data team is about to move LabFlow's PostgreSQL, upload folder and cache onto the cluster. The platform team writes a ticket:</p>
<blockquote><p><strong>LAB-9 — Storage for the labflow-data namespace.</strong> (1) PostgreSQL needs a 20Gi disk whose data is NOT lost when someone deletes the PVC by mistake; a full disk must be growable without migration; we must be able to take a snapshot before each upgrade and restore from it. (2) The upload folder needs many pods writing at once (ReadWriteMany). (3) The cache only needs a small disk, losing it is fine, and developers should not have to name a class. (4) The namespace must not ask for too much: 6 PVCs, 200Gi; the <code>db-retain</code> class alone allows at most 2 PVCs and 100Gi. (5) Before anything is applied to the cluster, show me the dossier in Git passing the checker.</p></blockquote>
<h3>✅ Required</h3>
<ol><li>Run <code>01-kiem-cheo.mjs</code> on <code>tot/</code> (must be 13/13 ✓) and on <code>hong/</code>; for each of the 13 mistakes in <code>hong/</code> write the <em>symptom if you believed the dossier</em> and the <em>fix</em> (section 4).</li><li>Run <code>02-vong-doi.mjs</code> and answer three questions: (a) why <code>uploads</code> is Bound at once while <code>pg-data</code> is Pending; (b) why the PV of <code>cache</code> disappears while the PV of <code>pg-data</code> stays; (c) why a new PVC named <code>pg-data</code> does not get the old PV back (section 5).</li><li>Run <code>03-kubectl-sinh.sh</code>, then change the command to generate a quota for the namespace <code>labflow-test</code>: 2 PVCs, 10Gi, no per-class ceiling (section 6).</li><li>On your kind cluster take the four proofs C1–C4 (section 7).</li><li>Do the two CKA-style tasks of section 9 and grade them with <code>04-cham-de.mjs</code>.</li><li>Score yourself with the rubric in section 10.</li></ol>

<h3>2. What a storage dossier is, and why cross-check it</h3>
<p>The <strong>storage dossier</strong> is five YAML files kept in Git: <code>storageclasses.yaml</code> (the classes), <code>pvcs.yaml</code> (the disk request slips), <code>quota.yaml</code> (the limits), <code>snapshot.yaml</code> (a snapshot class + one snapshot) and <code>workloads.yaml</code> (pods using the disks). Each file can be valid YAML while the whole set is wrong: a PVC names a mistyped class, a quota counts a class that does not exist, a snapshot is taken with a different driver from the one that provisioned the disk. Like a permit application — every sheet is signed, but one sheet gives one address and another gives a different one. The cross-checker's job is to lay the sheets side by side.</p>
<p>The team policy (invented by this lesson so the checks have a basis). The label <code>labflow/tier: db</code> on a PVC means "a disk whose data must not be lost":</p>
<table><thead><tr><th>Policy</th><th>Why</th><th>Learned in</th></tr></thead><tbody>
<tr><td>A <code>tier=db</code> PVC lives on a <code>Retain</code> class with <code>allowVolumeExpansion: true</code></td><td>deleting the PVC by mistake does not delete the disk; when full, grow instead of migrating</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
<tr><td>A zonal driver needs a <code>WaitForFirstConsumer</code> class</td><td>the disk is created in the zone of the node that runs the pod</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
<tr><td>The access modes a PVC asks for must be within what the driver can do</td><td>ReadWriteMany on a driver that only has ReadWriteOnce can never bind</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a></td></tr>
<tr><td>Quota has a general ceiling AND a per-class ceiling; a per-class key names a real class</td><td>a mistyped key counts nothing</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
<tr><td>A snapshot is restored with the same driver that took it, into a disk that is not smaller</td><td>a disk built from a snapshot must hold the data</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
</tbody></table>
<p>Which gates a PVC passes before it becomes a disk — this is the map for why the checks are ordered as they are:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the PVC</span><span class="lz-d">A PVC that names no class gets the default class filled in; the result is predictable only when exactly one default class exists.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The quota gate</span><span class="lz-d">Counts PVCs and requested size, general and per class. Going over the ceiling of ANY key means rejection at creation time.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The class decides when</span><span class="lz-d">Immediate: provision at once. WaitForFirstConsumer: the PVC stays Pending until the first pod uses it.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pod + scheduler</span><span class="lz-d">The scheduler picks a node; the driver provisions in that node's zone; the PV is created and bound to the PVC (Bound).</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Delete the PVC</span><span class="lz-d">The PV's reclaimPolicy (inherited from the class at creation) decides: Delete removes the PV and the disk, Retain leaves the PV Released.</span></div>
</div>
<p>Beyond those files the checker needs an assumed "world" in <code>cum/world.yaml</code>: two nodes with zone labels, and for each driver — zonal or not, which access modes it supports, whether it can snapshot. This is a <em>teaching assumption</em> (the name <code>nfs.csi.example.com</code> is fake; for real drivers you must read their own documentation). Two files deserve a careful look before running anything:</p>
<pre><code class="language-yaml"># Ba StorageClass của cụm LabFlow (bản dạy học cho Lab 9)
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: db-retain
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: shared-nfs
provisioner: nfs.csi.example.com
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru
  namespace: labflow-data
spec:
  hard:
    persistentvolumeclaims: "6"
    requests.storage: 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    db-retain.storageclass.storage.k8s.io/requests.storage: 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage: 100Gi</code></pre>
<p>Notice two things: <code>db-retain</code> has all three things the policy asks for (<code>Retain</code>, <code>allowVolumeExpansion: true</code>, <code>WaitForFirstConsumer</code>), and the quota has two kinds of keys — general keys (<code>persistentvolumeclaims</code>, <code>requests.storage</code>) and per-class keys shaped <code>&lt;class-name&gt;.storageclass.storage.k8s.io/&lt;resource&gt;</code>. The per-class keys are taught in detail in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>.</p>

<h3>3. Starter code 1 — 01-kiem-cheo.mjs: thirteen checks on the good dossier</h3>
<p>Run it from the root of the lesson repo. The checker reads the five files in the directory you give it, reads <code>cum/world.yaml</code>, then prints each check with ✓ or ✗ and lines starting <code>→</code> saying where it is wrong. It is a <em>static check</em> — no cluster, no apiserver; every rule is a rule from the policy table in section 2 plus what you learned in 9.1–9.3.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/tot</code></pre>
<div class="out">KIỂM TĨNH (không phải Kubernetes thật) — hồ sơ: chay/cka-9-4-lab/tot
đọc: 3 StorageClass, 4 PVC, 1 ResourceQuota, 1 VolumeSnapshotClass, 1 VolumeSnapshot, 2 Pod
K01 ✓ đúng một StorageClass mặc định
K02 ✓ mọi PVC trỏ tới lớp có thật (hoặc có lớp mặc định để nhận)
K03 ✓ PVC tier=db phải ở lớp reclaimPolicy: Retain
K04 ✓ chế độ truy cập của PVC nằm trong khả năng của driver
K05 ✓ lớp của driver theo vùng (zonal) phải WaitForFirstConsumer
K06 ✓ khoá quota theo lớp trỏ tới lớp có thật
K07 ✓ tổng dung lượng xin ≤ requests.storage (chung và theo lớp)
K08 ✓ số PVC ≤ persistentvolumeclaims (chung và theo lớp)
K09 ✓ PVC tier=db phải ở lớp allowVolumeExpansion: true
K10 ✓ VolumeSnapshotClass cùng driver với lớp của PVC nguồn
K11 ✓ PVC khôi phục: snapshot có thật, không nhỏ hơn ổ nguồn, cùng driver
K12 ✓ mọi claimName của Pod có PVC cùng namespace
K13 ✓ namespace có PVC thì có ResourceQuota khai cả hai khoá chung
Tổng: 0 phép ✗ / 13</div>
<p>The thirteen checks fall into four groups of questions:</p>
<table><thead><tr><th>Group</th><th>Checks</th><th>Question</th></tr></thead><tbody>
<tr><td>Choosing the right class</td><td>K01, K02, K04, K05</td><td>Does the PVC get a class that exists? Can the class provide what the PVC asks for (access mode, zone)?</td></tr>
<tr><td>Keeping data</td><td>K03, K09</td><td>Does a disk holding important data survive deleting the PVC, and can it grow when full?</td></tr>
<tr><td>Limits</td><td>K06, K07, K08, K13</td><td>Does the quota count the right class, with enough keys, and is everything requested within the ceiling?</td></tr>
<tr><td>Snapshot and pods</td><td>K10, K11, K12</td><td>Can the snapshot be restored into a new disk? Does the pod point at a PVC that exists?</td></tr>
</tbody></table>
<p>A ✓ only means "the files do not contradict each other under this rule" — it does not mean the cluster will behave; section 11 spells out that gap.</p>

<h3>4. A read-the-errors exercise: the thirteen mistakes of hong/</h3>
<p>The <code>hong/</code> directory is GENERATED from <code>tot/</code> by the program <code>00-sinh-hong.mjs</code>: thirteen text replacements, each changing a single spot. The program prints only the error code and the file name — not the fix; finding that is your part.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/00-sinh-hong.mjs
node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/hong</code></pre>
<div class="out">B01  storageclasses.yaml
B02  pvcs.yaml
B03  storageclasses.yaml
B04  pvcs.yaml
B05  storageclasses.yaml
B06  quota.yaml
B07  quota.yaml
B08  quota.yaml
B09  storageclasses.yaml
B10  snapshot.yaml
B11  pvcs.yaml
B12  workloads.yaml
B13  quota.yaml
đã ghi 5 tệp vào hong/ (13 chỗ sai)</div>
<div class="out">KIỂM TĨNH (không phải Kubernetes thật) — hồ sơ: chay/cka-9-4-lab/hong
đọc: 3 StorageClass, 4 PVC, 1 ResourceQuota, 1 VolumeSnapshotClass, 1 VolumeSnapshot, 2 Pod
K01 ✗ đúng một StorageClass mặc định
      → có 2 lớp mặc định (standard, shared-nfs) — cần đúng 1
K02 ✗ mọi PVC trỏ tới lớp có thật (hoặc có lớp mặc định để nhận)
      → labflow-data/cache không ghi lớp mà cụm không có đúng 1 lớp mặc định
      → labflow-data/pg-data-restore ghi lớp "db-retian" — không có StorageClass nào tên đó
K03 ✗ PVC tier=db phải ở lớp reclaimPolicy: Retain
      → labflow-data/pg-data ở lớp db-retain có reclaimPolicy Delete — xoá PVC là mất ổ
K04 ✗ chế độ truy cập của PVC nằm trong khả năng của driver
      → labflow-data/uploads xin ReadWriteMany nhưng driver rancher.io/local-path (lớp standard) chỉ có ReadWriteOnce
K05 ✗ lớp của driver theo vùng (zonal) phải WaitForFirstConsumer
      → lớp db-retain: Immediate với driver theo vùng — ổ có thể sinh ra ở vùng không có chỗ cho pod
K06 ✗ khoá quota theo lớp trỏ tới lớp có thật
      → ResourceQuota luu-tru: khoá "db-retian.storageclass.storage.k8s.io/persistentvolumeclaims" — không có StorageClass "db-retian" (khoá gõ sai thì quota không chặn gì)
K07 ✗ tổng dung lượng xin ≤ requests.storage (chung và theo lớp)
      → labflow-data: lớp db-retain xin 20Gi &gt; trần 15Gi
K08 ✗ số PVC ≤ persistentvolumeclaims (chung và theo lớp)
      → labflow-data: 4 PVC &gt; trần 3
K09 ✗ PVC tier=db phải ở lớp allowVolumeExpansion: true
      → labflow-data/pg-data ở lớp db-retain không cho mở rộng — ổ đầy là phải di dời dữ liệu
K10 ✗ VolumeSnapshotClass cùng driver với lớp của PVC nguồn
      → labflow-data/pg-data-truoc-nang-cap: lớp snapshot db-snap dùng driver hostpath.csi.k8s.io nhưng PVC nguồn pg-data do ebs.csi.aws.com cấp
K11 ✗ PVC khôi phục: snapshot có thật, không nhỏ hơn ổ nguồn, cùng driver
      → labflow-data/pg-data-restore: xin 10Gi &lt; ổ nguồn 20Gi (restoreSize trong mô hình = dung lượng ổ nguồn)
K12 ✗ mọi claimName của Pod có PVC cùng namespace
      → labflow-data/postgres-0: claimName "pgdata" — không có PVC đó trong labflow-data (pod sẽ Pending)
K13 ✗ namespace có PVC thì có ResourceQuota khai cả hai khoá chung
      → namespace labflow-data: không ResourceQuota nào khai "requests.storage"
Tổng: 13 phép ✗ / 13</div>
<p>For EACH mistake (B01–B13; the order of the B codes is the generation order, not the order of the K checks) write two things in your notebook: the <strong>symptom if you believed this dossier</strong> — what a developer would see on the cluster — and the <strong>fix</strong>. Also ask: is it <em>loud</em> (the developer sees it at once) or <em>silent</em> (it only breaks when something happens)? Silent ones are more dangerous because nobody notices until the day that disk is needed.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing the same typo twice and assuming one mistake.</strong> In <code>hong/</code>, the class name <code>db-retian</code> appears in TWO different files (one in the restore PVC, one in a quota key) and each makes a different check report ✗ (K02 and K06). Fixing one spot while the other check stays red is normal. How to avoid it: fix one B code at a time, rerun 01 after EACH fix, and count the ✗ checks dropping by exactly one.</p></div>

<h3>5. Starter code 2 — 02-vong-doi.mjs: one disk, from Pending to Released</h3>
<p>This simulation reads <code>tot/</code> and runs a five-step scenario: apply the PVCs with no pods; apply the pods; expand; delete the PVCs; restore from a snapshot. It keeps the rules of 9.1–9.3 (and of quota from 8.1) and <em>ignores</em> real drivers, the network, attach/detach, quota during PVC expansion and the snapshot <code>readyToUse</code> state.</p>
<p><em>Simulation run on the authoring machine (macOS arm64, Node 26.8.1): the result is a deterministic computation over the lesson's YAML files, your machine prints the same. This is NOT output from a real Kubernetes.</em></p>
<pre><code class="language-bash">node chay/cka-9-4-lab/02-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: storage-classes, persistent-volumes, volume-snapshots, resource-quotas

BƯỚC 1 — áp các PVC (chưa có pod)
  labflow-data/pg-data: lớp db-retain (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  labflow-data/uploads: lớp shared-nfs (Immediate) → Bound ngay, pv-sim-1
  labflow-data/cache: lớp standard (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  labflow-data/pg-data-restore: lớp db-retain (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  Quota luu-tru — sau bước 1
    persistentvolumeclaims                                         4 / 6
    requests.storage                                               92Gi / 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims   2 / 2
    db-retain.storageclass.storage.k8s.io/requests.storage         40Gi / 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage        50Gi / 100Gi

BƯỚC 2 — áp hai pod: scheduler chọn node, ổ WaitForFirstConsumer mới được cấp
  labflow-data/postgres-0 → w1
    PVC labflow-data/pg-data → Bound, pv-sim-2 nằm ở zone-a
  labflow-data/api-0 → w1
    PVC labflow-data/cache → Bound, pv-sim-3 nằm ở zone-a
  PVC labflow-data/pg-data               Bound    lớp db-retain → pv-sim-2
  PVC labflow-data/uploads               Bound    lớp shared-nfs → pv-sim-1
  PVC labflow-data/cache                 Bound    lớp standard → pv-sim-3
  PVC labflow-data/pg-data-restore       Pending  lớp db-retain
  PV  pv-sim-1   Bound     reclaim=Delete claim=labflow-data/uploads
  PV  pv-sim-2   Bound     reclaim=Retain zone=zone-a claim=labflow-data/pg-data
  PV  pv-sim-3   Bound     reclaim=Delete zone=zone-a claim=labflow-data/cache

BƯỚC 3 — mở rộng PVC (chỉ tăng, chỉ khi lớp allowVolumeExpansion: true)
  ✓ pg-data: 20Gi → 40Gi: nhận (lớp db-retain cho mở rộng)
  ✗ pg-data: 20Gi → 10Gi: từ chối — không thu nhỏ PVC
  ✗ cache: 2Gi → 4Gi: từ chối — lớp standard không có allowVolumeExpansion: true

BƯỚC 4 — xoá pod rồi xoá PVC (PVC đang được pod dùng thì chưa xoá hẳn — Storage Object in Use Protection)
  xoá labflow-data/pg-data → lớp db-retain reclaim=Retain → pv-sim-2 sang Released, dữ liệu còn, claimRef vẫn trỏ labflow-data/pg-data
  xoá labflow-data/cache → lớp standard reclaim=Delete → pv-sim-3 bị xoá CÙNG dữ liệu
  PVC labflow-data/uploads               Bound    lớp shared-nfs → pv-sim-1
  PVC labflow-data/pg-data-restore       Pending  lớp db-retain
  PV  pv-sim-1   Bound     reclaim=Delete claim=labflow-data/uploads
  PV  pv-sim-2   Released  reclaim=Retain zone=zone-a claim=labflow-data/pg-data
  tạo lại PVC tên pg-data: PV Released KHÔNG tự gắn lại cho PVC mới (claimRef còn trỏ PVC cũ).
  quản trị viên gỡ claimRef của pv-sim-2 → Available (kubectl patch pv pv-sim-2 -p '{"spec":{"claimRef":null}}')

BƯỚC 5 — khôi phục từ VolumeSnapshot
  labflow-data/pg-data-restore ← snapshot pg-data-truoc-nang-cap (lớp db-snap, driver ebs.csi.aws.com)
    lớp đích db-retain do ebs.csi.aws.com cấp → driver khớp, khôi phục được; xin 20Gi
  Quota luu-tru — cuối kịch bản
    persistentvolumeclaims                                         2 / 6
    requests.storage                                               70Gi / 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims   1 / 2
    db-retain.storageclass.storage.k8s.io/requests.storage         20Gi / 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage        50Gi / 100Gi</div>
<p>Read the output through five questions: (1) in step 1 <em>only one</em> PVC is Bound at once — why is it <code>uploads</code>, and which field of its class sets it apart from the other three? (2) in step 2 the disk of <code>pg-data</code> is created in <code>zone-a</code> — why exactly that zone? (3) in step 3 why are two expansion requests rejected and one accepted? (4) in step 4 two PVCs are deleted the same way but the PV has two different fates — what decides? (5) what happens next to a <code>Released</code> PV, and who has to do it?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bound</span><span class="lz-t">The PVC uses the PV</span><span class="lz-d">The PV has a claimRef pointing at the PVC; pods can read and write.</span></div>
  <div class="lz-step"><span class="lz-k">Delete the PVC</span><span class="lz-t">reclaimPolicy decides</span><span class="lz-d">Inherited from the class AT THE TIME THE PV WAS CREATED. Changing the class later does not change an old PV.</span></div>
  <div class="lz-step"><span class="lz-k">Delete</span><span class="lz-t">PV and disk removed</span><span class="lz-d">The data goes with the PV. Fine for a cache, dangerous for real data.</span></div>
  <div class="lz-step"><span class="lz-k">Retain</span><span class="lz-t">PV becomes Released</span><span class="lz-d">The data stays, but the claimRef still points at the old PVC so a NEW PVC does NOT get it back.</span></div>
  <div class="lz-step"><span class="lz-k">Admin clears claimRef</span><span class="lz-t">PV becomes Available</span><span class="lz-d">The administrator does it deliberately; only then can a PVC bind again (or copy the data out and delete the PV).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking Released means "usable again".</strong> A developer deletes the PVC <code>pg-data</code>, recreates it under the same name, sees the new PVC stuck Pending, concludes "the disk is broken" and deletes the <code>Released</code> PV "to clean up" — destroying the data that <code>Retain</code> tried to keep. A <code>Released</code> PV is a signal that "someone needs to read the old data before deciding", not garbage. How to avoid it: the runbook says who may delete a <code>Released</code> PV and after how long; before deleting, copy the data out or take a snapshot at the storage layer.</p></div>

<h3>6. Starter code 3 — a real kubectl generating quota, and re-reading every YAML file</h3>
<p>The last two programs of the part that runs on the authoring machine. The first is the real <code>kubectl</code> client (v1.34.1, no cluster needed, <code>KUBECONFIG</code> pointing at an empty file) with <code>--dry-run=client -o yaml</code>: it generates the Namespace and ResourceQuota in the right shape, per-class keys included. Notice that <code>kubectl create</code> has <strong>no</strong> subcommand for StorageClass, PV or PVC (this version's subcommand list has <code>quota</code>, <code>namespace</code>, <code>role</code>…, no <code>storageclass</code>): storage objects must be written as YAML by hand or copied from the docs — which is why cross-checking is worth something.</p>
<pre><code class="language-bash">bash chay/cka-9-4-lab/03-kubectl-sinh.sh</code></pre>
<div class="out">Client Version: v1.34.1
--- kubectl create namespace
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-data
spec: {}
status: {}
--- kubectl create quota (trần chung + trần theo lớp db-retain)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru
  namespace: labflow-data
spec:
  hard:
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    db-retain.storageclass.storage.k8s.io/requests.storage: 100Gi
    persistentvolumeclaims: "6"
    requests.storage: 200Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage: 100Gi
status: {}</div>
<p>The second, <code>06-doc-yaml.mjs</code>, re-reads EVERY YAML file of this lesson with js-yaml and prints each document's <code>kind/name</code> — evidence that no file has an indentation error. It only checks YAML syntax, not the Kubernetes schema.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/06-doc-yaml.mjs</code></pre>
<div class="out">tot/pvcs.yaml: PersistentVolumeClaim/pg-data, PersistentVolumeClaim/uploads, PersistentVolumeClaim/cache, PersistentVolumeClaim/pg-data-restore
tot/quota.yaml: ResourceQuota/luu-tru
tot/snapshot.yaml: VolumeSnapshotClass/db-snap, VolumeSnapshot/pg-data-truoc-nang-cap
tot/storageclasses.yaml: StorageClass/standard, StorageClass/db-retain, StorageClass/shared-nfs
tot/workloads.yaml: Pod/postgres-0, Pod/api-0
kind/ns-quota.yaml: Namespace/labflow-data, ResourceQuota/luu-tru
kind/pod-ghi.yaml: Pod/ghi-sao
kind/pvc-vuot.yaml: PersistentVolumeClaim/pg-data-2
kind/pvcs.yaml: PersistentVolumeClaim/pg-data, PersistentVolumeClaim/cache
kind/sc-db-retain.yaml: StorageClass/db-retain
de-thi/de-truoc-a.yaml: StorageClass/standard
de-thi/nop-a-dung.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-a-quen-bo-mac-dinh.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-a-sai-reclaim.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-b-dung.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
de-thi/nop-b-sai-driver.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
de-thi/nop-b-sai-nho.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
cum/world.yaml: (dữ liệu: nodes,drivers)
Đọc xong, 45 tài liệu YAML, không lỗi.</div>
<div class="callout ok"><p><strong>Your job:</strong> copy <code>03-kubectl-sinh.sh</code> to <code>tmp/03-test.sh</code>, edit it to generate the Namespace and quota for <code>labflow-test</code> with 2 PVCs, 10Gi, no per-class keys; run it and check that <code>"2"</code> and <code>10Gi</code> appear in the output. Then try changing <code>requests.storage=10Gi</code> to <code>requests.storage=10</code> — kubectl still accepts it (10 bytes); that is why a generated quota still needs a human eye.</p></div>

<h3>7. On your cluster: apply the kind dossier, four proofs, clean up (commands for the learner — not run on the authoring machine)</h3>
<p>Every command below runs on the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a>; the authoring machine has no cluster so the lesson has NO output for them — each block is followed by a description in words of what to see and a Done-when criterion. The files in the <code>kind/</code> directory have the same shape as <code>tot/</code> but are shrunk and use kind's built-in provisioner: the class <code>db-retain</code> (Retain, WaitForFirstConsumer), a quota of 3 PVCs / 5Gi / <em>1 PVC per class</em>, two 1Gi PVCs and a pod that writes data into the disk. Open <code>kind/sc-db-retain.yaml</code> first: if the PROVISIONER column of the default class in <code>kubectl get sc</code> is not <code>rancher.io/local-path</code>, edit the <code>provisioner</code> line to match.</p>
<pre><code class="language-bash"># step 0: look at the cluster before touching it
kubectl get nodes
kubectl get sc
# step 1: the class, the namespace + quota, two PVCs (no pod yet)
kubectl apply -f chay/cka-9-4-lab/kind/sc-db-retain.yaml
kubectl apply -f chay/cka-9-4-lab/kind/ns-quota.yaml
kubectl apply -f chay/cka-9-4-lab/kind/pvcs.yaml
kubectl get pvc -n labflow-data
kubectl describe pvc pg-data -n labflow-data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>get sc</code> usually shows one class marked <code>(default)</code> — note its name and PROVISIONER column. After the apply, <code>get pvc</code> shows BOTH PVCs (<code>pg-data</code>, <code>cache</code>) with STATUS <code>Pending</code>; <code>describe pvc</code> has an event saying the PVC waits for the first pod to use it (a "waiting for first consumer" kind of message). No pod yet ⇒ no PV yet. <strong>Done when:</strong> both PVCs are Pending and you can explain why that is not an error (learned in 9.1).</p></div>
<pre><code class="language-bash"># C2: the PVC "cache" names no class — which class does it get?
kubectl get pvc cache -n labflow-data -o jsonpath='{.spec.storageClassName}{"&#92;n"}'
kubectl get sc</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> The jsonpath command prints the cluster's default class name (on kind usually <code>standard</code> — check with <code>get sc</code>): the PVC <code>cache</code> names no class yet has a <code>storageClassName</code> once created. <strong>Done when (C2):</strong> the printed name equals the class marked <code>(default)</code> in <code>get sc</code>.</p></div>
<pre><code class="language-bash"># C1 (second half): apply a pod using both PVCs, wait for ready, then look again
kubectl apply -f chay/cka-9-4-lab/kind/pod-ghi.yaml
kubectl wait --for=condition=Ready pod/ghi-sao -n labflow-data --timeout=120s
kubectl get pvc -n labflow-data
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Once the pod is ready, both PVCs become <code>Bound</code>; <code>get pv</code> lists two PVs named like <code>pvc-…</code> whose CLAIM column is <code>labflow-data/pg-data</code> and <code>labflow-data/cache</code>, and whose RECLAIM POLICY is <code>Retain</code> for the pg-data PV (inherited from the <code>db-retain</code> class) and, for the cache PV, whatever your cluster's default class says (kind: usually <code>Delete</code>). <strong>Done when (C1):</strong> the PVCs are Pending before the pod, Bound after it, and the two PVs have the reclaim policy of their class.</p></div>
<pre><code class="language-bash"># C3: a second PVC on the db-retain class goes over the "1 PVC per class" ceiling
kubectl apply -f chay/cka-9-4-lab/kind/pvc-vuot.yaml
kubectl get pvc -n labflow-data
kubectl describe quota luu-tru -n labflow-data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> The <code>apply</code> is rejected with a Forbidden error containing <code>exceeded quota</code> and naming the key <code>db-retain.storageclass.storage.k8s.io/persistentvolumeclaims</code>; <code>get pvc</code> has no <code>pg-data-2</code>; <code>describe quota</code> lists Used/Hard for every key, the per-class key being 1/1. <strong>Done when (C3):</strong> you can say which key blocked it — not the general key (only 2/3 PVCs used) but the per-class key.</p></div>
<pre><code class="language-bash"># C4: Retain and Delete, two fates
kubectl exec -n labflow-data ghi-sao -- cat /data/ghi.txt
kubectl delete pod ghi-sao -n labflow-data
kubectl delete pvc pg-data cache -n labflow-data
kubectl get pv
PV=$(kubectl get pv -o jsonpath='{.items[?(@.spec.claimRef.name=="pg-data")].metadata.name}')
echo "$PV"
kubectl patch pv "$PV" -p '{"spec":{"claimRef":null}}'
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>cat</code> prints <code>du-lieu-labflow</code> (the pod wrote it). After deleting the pod and the PVCs: the pg-data PV is still there with STATUS <code>Released</code> and CLAIM still <code>labflow-data/pg-data</code>; the cache PV is gone (it may take a few seconds). The patch command turns the PV <code>Available</code> with an empty CLAIM. <strong>Done when (C4):</strong> the three states you observed — Released, gone, Available — match step 4 of the simulation in section 5; write in the README where they match and where they differ.</p></div>
<pre><code class="language-bash"># clean up
kubectl delete namespace labflow-data
kubectl delete pv "$PV"
kubectl delete sc db-retain
kubectl get pv,sc</code></pre>
<div class="callout danger"><p><strong>Clean-up has a trap:</strong> deleting the namespace deletes the PVCs, but the <code>Retain</code> PV stays behind — delete it by hand as above; and deleting the PV object does not delete the data underneath a <code>Retain</code> class (with the local-path provisioner on kind the data sits in a directory on the kind node). The cleanest way on a learning machine is to delete the whole kind cluster when you finish the chapter. Do not make this a habit on a cluster with real data.</p></div>

<h3>8. 💡 Hints — three levels, open one at a time</h3>
<ul><li><strong>Level 1 (a way to think):</strong> group the mistakes by the <em>file that was changed</em>: B01, B03, B05, B09 in <code>storageclasses.yaml</code>; B02, B04, B11 in <code>pvcs.yaml</code>; B06, B07, B08, B13 in <code>quota.yaml</code>; B10 in <code>snapshot.yaml</code>; B12 in <code>workloads.yaml</code>. For each mistake ask: <em>is it loud or silent?</em></li><li><strong>Level 2 (narrowing down):</strong> loud (the developer sees an error at once): B02, B04, B07, B08, B12. Silent (only shows when something happens): B01, B03, B05, B06, B09, B13. Breaks only when a snapshot is used: B10, B11. B02 and B06 are the same kind of typo in a class name, but in two different files.</li><li><strong>Level 3 (close to the answer):</strong> B01 is an extra <code>annotations</code> block on one class; B03 and B05 are each ONE word swapped (Retain↔Delete, WaitForFirstConsumer↔Immediate); B09 is one deleted line; B13 is also one deleted line but in the quota; B07, B08, B11 are a number smaller than the number next to it; B06 and B02 are two letters swapped in a class name; B04 is the name of a different class; B10 is a driver name; B12 lacks one hyphen. The exact fixes are in the solution section. For 02: read the "rule" line of each step before looking at the numbers.</li></ul>

<h3>9. CKA-style tasks (practice made up by this lesson — not real exam questions)</h3>
<p>Two short tasks, each with a suggested time. The real exam differs and is not published; these practise speed with StorageClass and snapshots. The current CKA curriculum (v1.37) has a Storage domain (StorageClass and dynamic provisioning, access modes, reclaim policy, PV/PVC); VolumeSnapshot has no name of its own there, so Task B is extra practice — check the curriculum on the CNCF/Linux Foundation pages; the real exam usually lets you consult the official docs, but read the current rules.</p>
<div class="callout ok"><p><strong>Task A (8 minutes, on your kind cluster).</strong> The namespace <code>de9</code> does not exist yet. Create it. Create a StorageClass <code>retain-wffc</code> with the same provisioner as the <code>standard</code> class, <code>reclaimPolicy: Retain</code>, <code>volumeBindingMode: WaitForFirstConsumer</code>, and make it the ONLY default class of the cluster. In <code>de9</code> create a PVC <code>data</code> (1Gi, ReadWriteOnce) that names NO class, and a Pod <code>writer</code> (busybox:1.36) mounting that PVC at <code>/data</code>. The consequence must be right: deleting the PVC does not delete the PV. Save the final state of the objects to <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Task B (7 minutes, files only).</strong> With the existing <code>tot/</code> dossier (PVC <code>pg-data</code>, 20Gi, class <code>db-retain</code>): write a VolumeSnapshotClass <code>snap-retain</code> (driver equal to the driver that provisions <code>db-retain</code>, <code>deletionPolicy: Retain</code>), a VolumeSnapshot <code>pg-truoc</code> in <code>labflow-data</code> taking <code>pg-data</code>, and a PVC <code>pg-khoi-phuc</code> in <code>labflow-data</code> restoring from that snapshot into the <code>db-retain</code> class with a size NOT smaller than the source disk. Save to <code>de-thi/nop-b-….yaml</code>. Kind usually has no snapshot CRDs/driver out of the box (check with <code>kubectl get crd</code> and look for the word snapshot), so this task is graded from the file alone.</p></div>
<p>The grader <code>04-cham-de.mjs</code> is a SIMULATION written for this lesson: it reads the submitted file, overlays it on a base state (<code>de-truoc-a.yaml</code> for A; <code>tot/</code> for B) and checks each requirement. Run it on three sample submissions per task — one correct, two wrong in common ways (forgot to remove the old default; reclaimPolicy Delete; snapshot driver different from the provisioning driver; restored disk smaller than the source):</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/04-cham-de.mjs A chay/cka-9-4-lab/de-thi/nop-a-dung.yaml A chay/cka-9-4-lab/de-thi/nop-a-quen-bo-mac-dinh.yaml A chay/cka-9-4-lab/de-thi/nop-a-sai-reclaim.yaml B chay/cka-9-4-lab/de-thi/nop-b-dung.yaml B chay/cka-9-4-lab/de-thi/nop-b-sai-driver.yaml B chay/cka-9-4-lab/de-thi/nop-b-sai-nho.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự soạn; quy tắc theo kubernetes.io: storage-classes, persistent-volumes, volume-snapshots
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-quen-bo-mac-dinh.yaml: CHƯA ĐẠT
  ✗ lớp mặc định phải là đúng retain-wffc, hiện có: standard, retain-wffc
Tác vụ A — nop-a-sai-reclaim.yaml: CHƯA ĐẠT
  ✗ reclaimPolicy Delete — đề yêu cầu Retain
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-sai-driver.yaml: CHƯA ĐẠT
  ✗ driver hostpath.csi.k8s.io ≠ provisioner của db-retain (ebs.csi.aws.com)
Tác vụ B — nop-b-sai-nho.yaml: CHƯA ĐẠT
  ✗ xin 10Gi &lt; ổ nguồn 20Gi</div>
<p>The model solution (step-by-step commands and checks) is at the end of the lesson. Do the work first, then open it.</p>

<h3>10. Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Done when</th></tr></thead><tbody>
<tr><td>Run 01 on tot/ and hong/</td><td>1</td><td>tot/ has 0 failed checks; hong/ has 13 failed checks; you can explain why the two results differ</td></tr>
<tr><td>Read errors B01–B13</td><td>3</td><td>11–13 mistakes with both symptom and correct fix = 3; 8–10 = 2; 4–7 = 1; fewer = 0</td></tr>
<tr><td>Answer the three questions of 02 (section 1, requirement 2)</td><td>2</td><td>each correct answer names the concrete FIELD (volumeBindingMode, reclaimPolicy, claimRef) — 2 correct = 1 point, 3 = 2</td></tr>
<tr><td>Tasks A and B through 04</td><td>2</td><td>each task PASSED = 1 point; the file of A can still be applied to kind</td></tr>
<tr><td>The four proofs C1–C4 on the cluster</td><td>2</td><td>all four, each with the command + what you observed = 2; three = 1; fewer = 0</td></tr>
</tbody></table>
<p>Score yourself honestly: the point of the rubric is to know where you stand. Below 7, go back to lessons 9.1–9.3 at exactly the place you fell short (the table in section 2 shows which lesson each check belongs to).</p>

<h3>11. What static checking catches, what it misses — and a real story</h3>
<table><thead><tr><th>The static checker CATCHES</th><th>The static checker MISSES</th></tr></thead><tbody>
<tr><td>two files that disagree: a mistyped class name, a mistyped quota key, a snapshot driver different from the provisioning driver</td><td>whether the real cluster matches the files — someone may have <code>kubectl patch</code>ed a PV by hand or edited the quota</td></tr>
<tr><td>a class missing Retain, missing expansion, or the wrong access mode versus the team policy</td><td>whether the real driver can do what the class claims: <code>allowVolumeExpansion: true</code> on a driver that cannot expand leaves the resize stuck (<code>cum/world.yaml</code> is only a teaching assumption)</td></tr>
<tr><td>total size and PVC count over the quota</td><td>how much real room the physical storage has — quota is a ceiling, not a reservation (8.1)</td></tr>
<tr><td>a snapshot pointing at a class or source disk that does not exist; a restored disk smaller than the source</td><td>whether the snapshot is really ready (CRDs, snapshot-controller, sidecar — 9.3) and whether PostgreSQL can start from the restored disk — only one restore DRILL can tell</td></tr>
</tbody></table>
<p>The three layers of evidence in this lesson, from cheap to expensive — never skip a layer:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — the real cluster</span><span class="lz-v">the four measurements C1–C4 on kind (section 7): only it knows what the real driver and storage do</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — simulation</span><span class="lz-v">02 and 04: run the documented rules over the very same files and see consequences (Released, quota rejection) without a cluster</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — static check</span><span class="lz-v">01: lay the five files side by side and catch contradictions in milliseconds, runnable in a CI pipeline</span></div>
</div>
<p>A real story from cuongthai.com itself shows the gap: on 02/07/2026 production ran an old, half-built image that did not register the route <code>/api/v1/gifs</code> and returned 404 — every file in Git was correct, but what was running was not what was in Git. The consequence was a post-deploy smoke test that blocks on 404. This lab's version: <em>a green dossier does not mean the cluster is running the dossier</em>. That is why Milestone 9 demands both — a dossier that passes the cross-check AND the four measurements C1–C4 on the cluster — and why lesson 9.3 warned that a backup nobody has ever restored is not yet a backup. For real Kubernetes incident stories (stateful ones included), the <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> collection is the place to read; read each story as a "cross-check that was missing".</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — treating 13/13 ✓ as proof the data is safe.</strong> The checker reads files, not disks. A beautiful <code>Retain</code> class and a snapshot with the right driver still cannot save the data if the snapshot lives in the same storage system as the source disk and that system is lost, or if nobody has ever rehearsed a restore. How to avoid it: treat the 13 checks as the gate before applying, treat C1–C4 as the gate after applying, and schedule a real restore drill (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> builds this for the LabFlow cluster).</p></div>

<h3>12. With cuongthai.com: one VPS, one Compose file, one script — and when this mechanism is worth it</h3>
<p>cuongthai.com has no StorageClass and no PVC: PostgreSQL runs in Docker Compose on one VPS, and the data sits on that VPS's own disk. What it does have is a hand-built version of the same ideas. <em>A Retain class for important data</em> ↔ never letting something deletable (the build cache) sit on the same disk as PostgreSQL — the incident of 18/08/2026 (the VPS disk dropped to 1.8 GB during the Next.js build; the build cache had once swollen to 7.6 GB on the disk holding PostgreSQL) taught exactly that, and is why building moved to the home machine. <em>Per-class quota</em> ↔ the weekly scheduled disk-cleanup job (GitHub Actions cron): the ceiling is enforced by a periodic job rather than by admission. <em>RWX for the upload folder</em> ↔ images and video live on Cloudflare R2 (object storage): the need for "many places writing one folder" is solved by removing the shared folder altogether — a very common answer.</p>
<p>When the whole set is worth it: many stateful workloads on many nodes, workloads that must move between nodes with their disks following, several teams requesting disks through PVCs who need per-class ceilings, or the need to snapshot disks at the infrastructure layer. When it is not: a web run by one person on one VPS like cuongthai.com — Docker volumes (<a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">docker 7.5</a>), logical backups with <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">pg_dump</a> or WAL archiving (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">WAL and PITR</a>) and disk alerts (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">full disks</a>) are enough, and far cheaper than running a cluster with storage yourself.</p>

<h3>13. How it is done at a company</h3>
<ul><li><strong>Storage classes are a product of the platform team, with a "menu".</strong> A few classes with understandable names (standard, fast, keep-data), each stating its reclaimPolicy, whether it can expand and its access modes, living in Git together with the CSI driver install. Developers only choose a class name in the PVC; nobody creates a StorageClass or PV by hand on the production cluster.</li><li><strong>Quota per class and per namespace</strong> so one team does not eat the whole warehouse, with alerts near the ceiling — and a change-request process when it must be raised.</li><li><strong>Backups live outside the cluster and are rehearsed.</strong> A disk snapshot is only one layer; a copy outside the storage system (and the etcd backup of chapter 4 — a different kind, saving a different thing) has a schedule and a recorded restore drill.</li><li><strong>Disk-capacity alerts before it fills</strong> (the volume-capacity figures the kubelet reports, fed into Prometheus — lesson 9.3), because expanding is a working-hours job, not a 2 a.m. job.</li><li><strong>Permissions split by scope:</strong> developers create PVCs in their namespace; StorageClass and PV are cluster-scoped so only the platform group can change them; <code>cluster-admin</code> is held by a few people and has a recorded emergency entry.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane, but whether the storage driver is preinstalled or must be enabled, what the default class is, quotas, snapshots and backups are still your team's job — it varies by service, read the provider's documentation.</li></ul>
<p><strong>How an intern DevOps meets this in the first week on a project:</strong> tickets like "my PVC is Pending", "the database disk is nearly full", "restore yesterday's data". Your job: <code>describe pvc</code> and read the events (waiting for the first pod is normal; no class, no matching PV, or a provisioner that is not running is a real fault), look at <code>get sc</code> for exactly one default class, check the quota — and <em>never delete a PV, PVC or namespace "to clean up"</em>. Write what you observed in the ticket and ask the cluster owner before touching an object that holds data.</p>

<h3>14. What the interviewer will ask</h3>
<ul><li><strong>(Intern/fresher) My PVC is Pending. What do you do first?</strong> Model answer: <code>kubectl describe pvc</code> and read the events; tell apart "waiting for the first pod" (a <code>WaitForFirstConsumer</code> class — normal) from real faults: a class name that does not exist, no default class on the cluster, no matching PV, or a provisioner/driver that is not running. Dig deeper: "why is <code>WaitForFirstConsumer</code> useful?" — the disk is provisioned only after the scheduler has chosen a node, so it is created in that node's zone. Common mistake: deleting and recreating the PVC, or setting <code>nodeName</code> on the pod, which bypasses the scheduler so the PVC stays Pending forever.</li><li><strong>(Intern/fresher) If I delete a PVC, is the data lost?</strong> Model answer: it depends on the PV's <code>persistentVolumeReclaimPolicy</code>; a dynamically created PV inherits it from the class at creation time: <code>Delete</code> removes the PV and the disk, <code>Retain</code> keeps the PV <code>Released</code>. Dig deeper: "the class says Delete but I want to keep the data of an existing PV — how?" — a class cannot change its reclaimPolicy (immutable) and an old PV keeps its old policy, so you <code>kubectl patch</code> each PV to <code>Retain</code> (the change-pv-reclaim-policy page) — then plan a move to a new class. Common mistake: believing that editing the StorageClass changes every PV.</li><li><strong>(1–2 years) The PostgreSQL disk is 95% full. How do you handle it?</strong> Model answer: check whether the class has <code>allowVolumeExpansion: true</code>; edit the PVC to raise <code>requests.storage</code> (grow only); watch the PVC's resize conditions; most drivers do not need a pod deletion but check the driver's docs; if the class does not allow it, turn the flag on at the class (that flag can be edited) and then expand; if that is impossible, build a bigger disk from a snapshot. Dig deeper: "does quota block an expansion?" — test it on a cluster (lesson 9.3 left it open) rather than assert. Common mistake: deleting the pod/PVC "to clean up" or trying to shrink.</li><li><strong>(3+ years) We take a VolumeSnapshot every night — do we need another backup?</strong> Model answer: yes. A snapshot usually lives in the same storage system as the source disk, is only "crash-consistent" unless coordinated with the application, and <code>deletionPolicy: Delete</code> means deleting the VolumeSnapshotContent deletes the underlying image; you need a copy outside the system (logical/WAL, or a cluster-level backup tool), the habit of keeping copies elsewhere, and periodic restore drills. Dig deeper: "does an etcd backup save the PostgreSQL data in the disk?" — no: etcd holds the DESCRIPTION of objects (PVC, PV…), not the contents of disks; the two kinds of backup save from two kinds of accident. Common mistake: saying "we have snapshots" without ever having restored one.</li></ul>

<h3>15. 🚀 Extra challenge</h3>
<ul><li>Add check <strong>K14</strong> to <code>01-kiem-cheo.mjs</code> (copy it to <code>tmp/</code> so you do not touch the original): every PVC must carry a <code>labflow/tier</code> label whose value is in an allowed list. Write two test dossiers — one passing, one failing — and print the results.</li><li>Rewrite the policy as ONE file <code>chinh-sach.yaml</code> (label name, required class for each tier) and change 01 to read the policy from that file instead of hard-coding it. Note in the README: if the policy lives in a file, who may edit it, and why that is a question about permissions and not only about code.</li><li>On your cluster: install csi-driver-host-path following its README (it needs the CRDs and the snapshot-controller — exactly the preconditions 9.3 named) and then do Task B for real. Record: which command failed first, and which piece was missing?</li></ul>

<h3>🛠 Project milestone 9 — StorageClass and dynamic PVCs for the labflow-data namespace</h3>
<p>This milestone applies to the topic you registered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (already used in milestones 0–8). Milestone 8 proved you can <em>split a cluster between two teams</em>; milestone 9 proves you can <em>provide disks for real data</em> — right class, right limits, not lost when deleted by mistake, restorable — and proves it with both files and measurements. So the grader is shared, every topic keeps the namespace <code>labflow-data</code> and the class names from <code>tot/</code>; your topic decides the <em>explanation</em> in the README (table at the end of the section).</p>
<h3>✅ Required for the milestone</h3>
<ol><li>A directory <code>labflow-cluster/moc9/</code> in Git containing: <code>hoso/tot/</code> (the storage dossier of YOUR CLUSTER, copied from <code>tot/</code> and edited to fit), <code>kind/</code> (the files you applied to the kind cluster), <code>ho-so-moc9.yaml</code>, <code>docs/kiem-cheo.txt</code> (output of 01 on your dossier, 0 failed checks), <code>docs/vong-doi.txt</code> (output of 02), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc9.txt</code> and <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> prints 0 failed checks BEFORE you apply anything to the cluster (you may add checks of your own, as long as the README explains them). Run the programs from <code>labflow-cluster/moc9</code> after linking the lesson files once: <code>ln -s &lt;path&gt;/chay chay</code> (add <code>chay</code> to <code>.gitignore</code>), then type <code>node chay/cka-9-4-lab/…</code>; without the link they stop with <code>ENOENT</code>.</li><li>The dossier has exactly ONE default class; at least one <code>Retain</code> class for <code>tier=db</code> disks; a quota with all the general keys and at least one per-class key; the README says what you based the quota numbers on.</li><li>Four proofs C1–C4 measured on your cluster, each recording the COMMAND you typed: C1 Pending then Bound and two reclaim policies; C2 a PVC naming no class gets the default class; C3 the per-class quota blocks the second PVC; C4 Released → gone → Available.</li><li>The two CKA-style tasks of section 9 through <code>04-cham-de.mjs</code>.</li><li><code>node 05-cham-moc9.mjs ho-so-moc9.yaml</code> prints <code>Điểm: 10/10</code>. The score is a real measurement — if you cannot do an item, write why in the README instead of filling it in to look good. The README lists the command for each field, a paragraph "what unplanned thing happened" and the <code>deTai</code> field with one line from the table below. The repo has a tag <code>moc-9</code> (freezing exactly what was graded — remember the incident of 23/09/2026: the script pushed <code>HEAD</code> at push time instead of the commit that was deployed, and 26 undeployed commits reached GitHub).</li></ol>
<h3>⭐ Stretch (optional)</h3>
<ul><li>Install a snapshot-capable driver on kind (see the challenge in section 15), take a real snapshot and restore it; note in the README which precondition was missing the first time.</li><li>Add a fourth class <code>scratch</code> for temporary data (Delete, no expansion) with its own quota, then update the dossier so 01 still has 0 failures — and note in the README why a scratch disk should not carry the <code>tier=db</code> label.</li></ul>
<h3>🧭 What this milestone means for each topic</h3>
<table><thead><tr><th>Topic</th><th>What you add to the README</th></tr></thead><tbody>
<tr><td>(a) A cluster for your team's SWP391 project</td><td>Which services of the project need a disk (PostgreSQL = tier db; uploaded files can move to object storage like R2/S3 instead of RWX — write three lines comparing them), and why a team of five should still have a Retain class for the shared database</td></tr>
<tr><td>(b) A "simulated bank" cluster</td><td>Add a check K14 of your own (for example: every tier=db PVC must have a VolumeSnapshot pointing at it as source) and the change-request process for changing the class of a running disk</td></tr>
<tr><td>(c) A two-team cluster with quota and default-deny NetworkPolicy</td><td>One storage namespace per team with its own quota; note which key blocks first when a team asks for a large disk (measure it like C3) and whether the other team is affected</td></tr>
<tr><td>(d) A cluster with a simulated GPU node for AI work</td><td>Add a class for a local disk tied to the GPU node (the local PV of 9.2 has nodeAffinity) and explain why that class must be <code>WaitForFirstConsumer</code> and why a pod loses its disk when the node dies</td></tr>
<tr><td>(e) Self-chosen</td><td>2–3 sentences: what is the most important data of your topic, which class does it belong to, and what do you measure to prove it is not lost when deleted by mistake</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li><code>01-kiem-cheo.mjs</code> on your dossier prints 0 failed checks before you apply anything to the cluster.</li><li>C1–C4 all have a command and a result; the clean-up has been run (or the README states what you kept and why, including any leftover Retain PV).</li><li><code>05-cham-moc9.mjs</code> prints <code>Điểm: 10/10</code>, the README has a command for each field; the repo has the tag <code>moc-9</code>.</li></ul></div>
<h3>📤 Submit</h3>
<ul><li>repository link + tag <code>moc-9</code></li><li>the file <code>docs/kiem-cheo.txt</code> and the last line of <code>docs/cham-moc9.txt</code></li></ul>
<p>A completed-milestone sample: this is a SAMPLE file made up by this lesson (not real measurements) so you can see the shape of the file you must fill in; the paths in the sample are paths of the lesson repo — in your repo change them to <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-9-4-lab/tot     # thư mục hồ sơ lưu trữ của BẠN (ở repo bạn: hoso/tot)
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl get pvc -n labflow-data ; kubectl apply -f kind/pod-ghi.yaml ; kubectl get pvc,pv -n labflow-data", ketQua: true }
  - { ma: C2, lenh: "kubectl get pvc cache -n labflow-data -o jsonpath='{.spec.storageClassName}'", ketQua: true }
  - { ma: C3, lenh: "kubectl apply -f kind/pvc-vuot.yaml", ketQua: true }
  - { ma: C4, lenh: "kubectl delete pod ghi-sao -n labflow-data ; kubectl delete pvc pg-data -n labflow-data ; kubectl get pv", ketQua: true }
deThi:
  A: chay/cka-9-4-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-9-4-lab/de-thi/nop-b-dung.yaml</code></pre>
<p>The grader is a SIMULATION (self-written), run on the sample file and on a deliberately wrong one (it uses <code>hong/</code>, lacks C3, and task A forgets to remove the old default). It only checks that you RECORDED a command and a result — it cannot run commands on your cluster:</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/05-cham-moc9.mjs chay/cka-9-4-lab/ho-so-moc9-mau.yaml
node chay/cka-9-4-lab/05-cham-moc9.mjs chay/cka-9-4-lab/ho-so-moc9-loi.yaml</code></pre>
<div class="out">Chấm ho-so-moc9-mau.yaml — đề tài: c
  ✓ hồ sơ lưu trữ: 0 phép ✗ (+3)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✓ C3 có lệnh và kết quả (+1)
  ✓ C4 có lệnh và kết quả (+1)
  ✓ tác vụ A đạt (+1.5)
  ✓ tác vụ B đạt (+1.5)
Điểm: 10/10</div>
<div class="out">Chấm ho-so-moc9-loi.yaml — đề tài: c
  ✗ hồ sơ lưu trữ: 13 phép ✗ (+0/3)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✗ C3 thiếu hoặc ketQua ≠ true (+0/1)
  ✓ C4 có lệnh và kết quả (+1)
  ✗ tác vụ A chưa đạt (+0/1.5)
  ✓ tác vụ B đạt (+1.5)
Điểm: 4.5/10</div>
<p>Paste the repository link (and the tag completing this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done.</p>

<h3>✅ Model solution (read only after doing the work)</h3>
<p><strong>The thirteen mistakes of hong/</strong> — symptom if you believed the dossier, and the fix (restore to what <code>tot/</code> has):</p>
<table><thead><tr><th>Code</th><th>File</th><th>Symptom if you believed the dossier</th><th>Fix</th></tr></thead><tbody>
<tr><td>B01</td><td>storageclasses.yaml</td><td>Silent: two default classes — a PVC that names no class may land on <code>shared-nfs</code>, the result changes with class creation order (the docs: the most recently created default wins)</td><td>remove the <code>annotations</code> block from <code>shared-nfs</code></td></tr>
<tr><td>B02</td><td>pvcs.yaml</td><td>Loud: <code>pg-data-restore</code> points at a class that does not exist — Pending, can never be provisioned</td><td><code>db-retian</code> → <code>db-retain</code></td></tr>
<tr><td>B03</td><td>storageclasses.yaml</td><td>Silent, the most dangerous: deleting the PVC <code>pg-data</code> (or the namespace) also deletes the PV and the disk</td><td><code>reclaimPolicy: Retain</code></td></tr>
<tr><td>B04</td><td>pvcs.yaml</td><td>Loud: <code>uploads</code> asks for ReadWriteMany on a driver that only has ReadWriteOnce — cannot bind</td><td>class <code>standard</code> → <code>shared-nfs</code></td></tr>
<tr><td>B05</td><td>storageclasses.yaml</td><td>Silent until an unlucky day: the disk is created in a zone other than the pod's node zone, the pod sticks in Pending</td><td><code>volumeBindingMode: WaitForFirstConsumer</code></td></tr>
<tr><td>B06</td><td>quota.yaml</td><td>Silent: the quota key has the class name mistyped, so the "2 PVCs of db-retain" ceiling counts nothing</td><td><code>db-retian…</code> → <code>db-retain…</code></td></tr>
<tr><td>B07</td><td>quota.yaml</td><td>Loud: <code>pg-data</code> 20Gi is rejected because the per-class ceiling is only 15Gi</td><td><code>15Gi</code> → <code>100Gi</code></td></tr>
<tr><td>B08</td><td>quota.yaml</td><td>Loud: the fourth PVC is rejected because the general ceiling is only 3</td><td><code>"3"</code> → <code>"6"</code></td></tr>
<tr><td>B09</td><td>storageclasses.yaml</td><td>Silent until the disk is full: editing the PVC to grow is rejected</td><td>add <code>allowVolumeExpansion: true</code></td></tr>
<tr><td>B10</td><td>snapshot.yaml</td><td>Silent until needed: the snapshot class has a different driver from the one that provisions the disk, so the snapshot is unusable</td><td><code>hostpath.csi.k8s.io</code> → <code>ebs.csi.aws.com</code></td></tr>
<tr><td>B11</td><td>pvcs.yaml</td><td>Silent until a restore: the restored disk of 10Gi is smaller than the 20Gi source — rejected or stuck (depends on the driver)</td><td><code>10Gi</code> → <code>20Gi</code></td></tr>
<tr><td>B12</td><td>workloads.yaml</td><td>Loud: pod <code>postgres-0</code> is Pending because it cannot find the PVC <code>pgdata</code></td><td><code>pgdata</code> → <code>pg-data</code></td></tr>
<tr><td>B13</td><td>quota.yaml</td><td>Silent: there is no general size ceiling — a PVC on a class without a per-class key (like <code>cache</code>) can ask for any size</td><td>add <code>requests.storage: 200Gi</code></td></tr>
</tbody></table>
<p><strong>The three questions of 02.</strong> (a) <code>uploads</code> is on the <code>shared-nfs</code> class which has <code>volumeBindingMode: Immediate</code> so it is provisioned at once; the other three PVCs are on <code>WaitForFirstConsumer</code> classes so they wait for a pod. (b) The cache PV inherited <code>reclaimPolicy: Delete</code> from the <code>standard</code> class; the pg-data PV inherited <code>Retain</code> from <code>db-retain</code>. (c) A <code>Released</code> PV still carries a <code>claimRef</code> pointing at the old PVC; only when the administrator clears the <code>claimRef</code> does it return to <code>Available</code>.</p>
<p><strong>Task A</strong> — step-by-step commands (on your kind cluster; note the provisioner of <code>standard</code> in step 2 and use exactly that one):</p>
<pre><code class="language-bash">kubectl create namespace de9
kubectl get sc
kubectl patch storageclass standard -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl apply -f chay/cka-9-4-lab/de-thi/nop-a-dung.yaml
kubectl get sc
kubectl get pvc,pod -n de9</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: de9
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "false"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: retain-wffc
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: de9
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: writer
  namespace: de9
spec:
  containers:
    - name: writer
      image: busybox:1.36
      command: ["sh", "-c", "date &gt;&gt; /data/gio.txt; sleep 3600"]
      volumeMounts:
        - name: d
          mountPath: /data
  volumes:
    - name: d
      persistentVolumeClaim:
        claimName: data</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the final <code>get sc</code> shows <code>retain-wffc</code> followed by <code>(default)</code> and <code>standard</code> no longer has <code>(default)</code>. The PVC <code>data</code> is first Pending, then Bound once <code>writer</code> runs; after deleting the pod and the PVC, <code>get pv</code> shows the PV <code>Released</code>. <strong>Done when:</strong> exactly one class has <code>(default)</code> and the PV of <code>data</code> still exists after deleting the PVC. Remember to undo: make <code>standard</code> the default again and delete the <code>retain-wffc</code> class if you want the cluster as it was.</p></div>
<p><strong>Task B</strong> — one file, graded by 04 (exactly as <code>nop-b-dung.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: snap-retain
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: pg-truoc
  namespace: labflow-data
spec:
  volumeSnapshotClassName: snap-retain
  source:
    persistentVolumeClaimName: pg-data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-khoi-phuc
  namespace: labflow-data
spec:
  storageClassName: db-retain
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 20Gi
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: pg-truoc</code></pre>

<h3>16. Related knowledge — where to go next</h3>
<ul><li>Next lesson in the course: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-5-quiz">9.5 — chapter 9 quiz (8 scenario questions)</a>.</li><li>Learned in this chapter: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a>; per-class quota in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>; the previous milestone in the <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">chapter 8 lab</a>.</li><li>The etcd backup — a different kind of backup, saving a different thing: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. To be studied in depth in chapter 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (the debugging tree from symptom to component — a Pending PVC is one symptom) and in chapter 13: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (operating: quotas, scheduled backups, drills).</li><li>The <a href="/courses/kubernetes">Kubernetes</a> course (the application foundation — volumes, PV/PVC, StatefulSet; mostly still being written, to be studied in depth there), <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (being written: generating storage classes and quota with a tool), <a href="/courses/incident-response">Incident Response</a> (being written: the runbook for lost data or a full disk) and <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (disk-capacity alerts).</li><li>The <a href="/courses/linux-bash">Linux</a> course: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">lesson 14.3</a> (disks, partitions, LVM — what sits under every "disk" a driver provides).</li><li>Career path: <a href="/roadmap/devops">the DevOps roadmap</a>.</li></ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>From the root of the lesson repo run <code>node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/tot</code> and then with <code>hong</code>; copy the three ✗ lines you find scariest into the README and label each: loud or silent.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code>, change the <code>reclaimPolicy: Retain</code> of <code>db-retain</code> to <code>Delete</code>, run 01 on the copy: which check reports, and for which PVCs (hint: the restore PVC also carries the <code>tier=db</code> label)? Then delete the copy.</li><li>Copy <code>tot/</code> to <code>tmp/tot-thu</code> again, add a fifth PVC named <code>uploads-2</code>, 60Gi, ReadWriteMany, class <code>shared-nfs</code> to <code>pvcs.yaml</code>; run 01 and 02 on the copy: which quota key hits its ceiling first, and which PVC does 02 reject?</li><li>Without looking at the solution, write down on paper the three states of a <code>Retain</code> PV after the PVC is deleted (Bound → Released → Available) and who/what moves it between them.</li></ol><p><strong>Done when:</strong> step 2 produces K03 (and K11 does not change), step 3 produces exactly one ✗ (K07, the per-class shared-nfs key) and 02 rejects <code>uploads-2</code> at that key, and you can say why step 4 needs a person instead of happening by itself.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">StorageClass</span><span class="v">the warehouse price list: disk kind, who provisions (provisioner), reclaimPolicy, volumeBindingMode</span></div>
  <div class="kv"><span class="k">PersistentVolumeClaim — PVC</span><span class="v">a namespace's request for a disk; developers write it without knowing where the disk is</span></div>
  <div class="kv"><span class="k">PersistentVolume — PV</span><span class="v">the cluster-scoped object representing a real disk; Bound / Released / Available</span></div>
  <div class="kv"><span class="k">reclaimPolicy</span><span class="v">Delete removes the PV and disk when the PVC is deleted; Retain keeps the PV Released; a dynamic PV inherits it from the class at creation</span></div>
  <div class="kv"><span class="k">WaitForFirstConsumer</span><span class="v">a provisioning mode: wait for the scheduler to pick a node, then provision, so the disk lands in the right zone</span></div>
  <div class="kv"><span class="k">claimRef</span><span class="v">a PV field pointing at the PVC holding it; it stays in Released so a new PVC does not take it by itself</span></div>
  <div class="kv"><span class="k">Per-class quota</span><span class="v">keys shaped class-name.storageclass.storage.k8s.io/requests.storage in a ResourceQuota</span></div>
  <div class="kv"><span class="k">Cross-check</span><span class="v">laying several files side by side to find where they contradict — something no single file can see</span></div>
</div>

<h3>📌 Summary</h3>
<ul><li>A storage dossier is five files; each being valid YAML is not enough — cross-check class, PVC, quota, snapshot and pod before applying.</li><li>The cross-check catches silent mistakes (wrong reclaimPolicy, missing expansion, a mistyped quota key, a mismatched snapshot driver) that the cluster would only show on an unlucky day.</li><li>A dynamic PV inherits the class's reclaimPolicy at creation; a Released PV keeps its data but does not rebind to a new PVC — a person must clear the claimRef.</li><li>Per-class quota counts per key; hitting the ceiling of ANY key rejects the PVC at creation, so you must read which key blocked it.</li><li>A green dossier is not a correct cluster: Milestone 9 demands both the cross-check before applying and the four measurements C1–C4 after.</li><li>A snapshot is not a backup; a backup never restored is not yet a backup — and for cuongthai.com on one VPS, Docker volumes + pg_dump/WAL are still enough.</li></ul>

<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Storage Classes</span><span class="lc-sub">StorageClass fields: provisioner, reclaimPolicy, volumeBindingMode, allowVolumeExpansion, the default class.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Persistent Volumes</span><span class="lc-sub">PV/PVC lifecycle, Retain/Delete, Released, volume expansion, restoring from a snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Resource Quotas</span><span class="lc-sub">Quota counting PVCs and size, per-StorageClass keys.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Volume Snapshots</span><span class="lc-sub">VolumeSnapshot, VolumeSnapshotClass, deletionPolicy and installation preconditions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Change the Reclaim Policy of a PersistentVolume</span><span class="lc-sub">The patch command that changes the reclaim policy of an existing PV.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A collection of real Kubernetes failure stories; read each as a missing cross-check.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — CKA</span><span class="lc-sub">The official CKA exam page: format, duration, current rules.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.4 · Lab + Mốc dự án 9</span>
<h2>Hồ sơ lưu trữ của cụm LabFlow: kiểm chéo 13 phép giữa StorageClass, PVC, quota và snapshot, xem một ổ đĩa đi từ Pending tới Released trong mô phỏng, rồi chứng minh bằng bốn phép đo trên cụm của bạn — Mốc dự án 9</h2>
<p class="lead">Ba bài của chương 9 dạy từng mảnh: StorageClass và cấp phát động (9.1), PV tạo tay, chế độ truy cập và thu hồi (9.2), mở rộng và snapshot (9.3). Bài này ghép chúng thành MỘT buổi nghiệm thu: bạn chạy bộ kiểm chéo 13 phép trên "hồ sơ lưu trữ" nằm trong Git, tìm 13 chỗ sai trong bản hỏng, xem vòng đời của một ổ đĩa trong mô phỏng, rồi làm thật bốn phép đo trên cụm kind của bạn. Kết quả là Mốc dự án 9 của cụm LabFlow: namespace <code>labflow-data</code> có lớp lưu trữ đúng chính sách, PVC được cấp phát động, quota theo lớp và một snapshot khôi phục được.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-9-4-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-9-4-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở chương 9: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a> (StorageClass là bảng giá của kho; lớp mặc định điền vào PVC không ghi lớp; <code>WaitForFirstConsumer</code> đợi pod rồi mới cấp ổ), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a> (<code>Retain</code> để PV sang <code>Released</code> và PV đó không tự nhận lại PVC; chế độ truy cập là khả năng của driver chứ không phải của PVC) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a> (<code>allowVolumeExpansion</code> nằm ở lớp, chỉ tăng; snapshot chưa phải bản sao lưu; khôi phục là dựng PVC mới bằng <code>dataSource</code>). Bài này không dạy lại những điều đó — nó bắt bạn dùng chúng cùng lúc, trên cùng một bộ tệp. Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>.</p></div>

<h3>1. Đề bài: ticket cho namespace lưu trữ của LabFlow</h3>
<p>Tình huống do bài tự đặt (không phải sự cố thật). Bạn là người trực cụm LabFlow — ba máy ảo <code>cp1</code> (control plane), <code>w1</code>, <code>w2</code> dựng từ chương 2. Đội dữ liệu sắp chuyển PostgreSQL, thư mục tải lên và bộ nhớ đệm của LabFlow lên cụm. Đội nền tảng viết ticket:</p>
<blockquote><p><strong>LAB-9 — Lưu trữ cho namespace labflow-data.</strong> (1) PostgreSQL cần ổ 20Gi mà dữ liệu KHÔNG mất khi ai đó lỡ xoá PVC; ổ đầy phải to ra được mà không di dời; phải chụp được snapshot trước mỗi lần nâng cấp và khôi phục được từ snapshot đó. (2) Thư mục tải lên cần nhiều pod cùng ghi (ReadWriteMany). (3) Bộ nhớ đệm chỉ cần ổ nhỏ, mất cũng được, dev khỏi phải khai lớp. (4) Namespace không được xin quá: 6 PVC, 200Gi; riêng lớp <code>db-retain</code> tối đa 2 PVC và 100Gi. (5) Trước khi áp bất cứ thứ gì lên cụm, cho tôi xem hồ sơ trong Git qua được bộ kiểm.</p></blockquote>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>01-kiem-cheo.mjs</code> trên <code>tot/</code> (phải 13/13 ✓) và trên <code>hong/</code>; với mỗi trong 13 chỗ sai của <code>hong/</code> ghi <em>triệu chứng nếu tin hồ sơ</em> và <em>chỗ sửa</em> (mục 4).</li><li>Chạy <code>02-vong-doi.mjs</code> và trả lời ba câu: (a) vì sao <code>uploads</code> Bound ngay còn <code>pg-data</code> Pending; (b) vì sao PV của <code>cache</code> biến mất còn PV của <code>pg-data</code> ở lại; (c) vì sao PVC mới tên <code>pg-data</code> không nhận lại PV cũ (mục 5).</li><li>Chạy <code>03-kubectl-sinh.sh</code> rồi đổi lệnh để sinh quota cho namespace <code>labflow-test</code>: 2 PVC, 10Gi, không có trần theo lớp (mục 6).</li><li>Trên cụm kind của bạn lấy bốn bằng chứng C1–C4 (mục 7).</li><li>Làm hai tác vụ kiểu CKA của mục 9 và chấm bằng <code>04-cham-de.mjs</code>.</li><li>Tự chấm theo rubric ở mục 10.</li></ol>

<h3>2. Hồ sơ lưu trữ là gì, và vì sao phải kiểm chéo</h3>
<p><strong>Hồ sơ lưu trữ</strong> là năm tệp YAML nằm trong Git: <code>storageclasses.yaml</code> (các lớp), <code>pvcs.yaml</code> (các phiếu xin ổ), <code>quota.yaml</code> (hạn mức), <code>snapshot.yaml</code> (lớp snapshot + một snapshot) và <code>workloads.yaml</code> (pod dùng ổ). Mỗi tệp tự nó có thể đúng cú pháp mà cả bộ vẫn sai: PVC ghi tên lớp gõ nhầm, quota đếm một lớp không tồn tại, snapshot chụp bằng driver khác với driver cấp ổ. Giống một bộ hồ sơ xin giấy phép — từng tờ đủ chữ ký, nhưng tờ này ghi một địa chỉ, tờ kia ghi địa chỉ khác. Việc của bộ kiểm chéo là đặt các tờ cạnh nhau.</p>
<p>Chính sách của đội (do bài tự đặt, để các phép kiểm có căn cứ). Nhãn <code>labflow/tier: db</code> trên PVC nghĩa là "ổ chứa dữ liệu không được mất":</p>
<table><thead><tr><th>Chính sách</th><th>Vì sao</th><th>Học ở</th></tr></thead><tbody>
<tr><td>PVC <code>tier=db</code> ở lớp <code>Retain</code> và <code>allowVolumeExpansion: true</code></td><td>xoá nhầm PVC không xoá ổ; đầy thì mở rộng, không di dời</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
<tr><td>Driver theo vùng (zonal) thì lớp phải <code>WaitForFirstConsumer</code></td><td>ổ sinh ra ở đúng vùng của node chạy pod</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
<tr><td>Chế độ truy cập PVC xin phải nằm trong khả năng driver</td><td>ReadWriteMany trên driver chỉ có ReadWriteOnce thì không bao giờ ghép được</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a></td></tr>
<tr><td>Quota có trần chung VÀ trần theo lớp; khoá theo lớp trỏ lớp có thật</td><td>khoá gõ sai thì không đếm gì cả</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a></td></tr>
<tr><td>Snapshot chụp bằng driver nào thì khôi phục bằng đúng driver đó, vào ổ không nhỏ hơn</td><td>ổ mới dựng từ ảnh chụp phải chứa vừa dữ liệu</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a></td></tr>
</tbody></table>
<p>Một PVC đi qua những cổng nào trước khi thành ổ đĩa — đây là bản đồ để hiểu vì sao các phép kiểm xếp như vậy:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo PVC</span><span class="lz-d">PVC không ghi lớp thì lớp mặc định được điền vào; chỉ có đúng một lớp mặc định thì kết quả mới dự đoán được.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cổng quota</span><span class="lz-d">Đếm số PVC và dung lượng xin, chung và theo lớp. Vượt trần ở BẤT KỲ khoá nào là bị từ chối ngay lúc tạo.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lớp quyết định lúc cấp</span><span class="lz-d">Immediate: cấp liền. WaitForFirstConsumer: PVC Pending, đợi pod đầu tiên dùng nó.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Pod + scheduler</span><span class="lz-d">Scheduler chọn node; driver cấp ổ ở đúng vùng của node đó; PV được tạo và gắn vào PVC (Bound).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Xoá PVC</span><span class="lz-d">reclaimPolicy của PV (kế thừa từ lớp lúc tạo) quyết định: Delete xoá PV cùng ổ, Retain để PV sang Released.</span></div>
</div>
<p>Dữ liệu mà bộ kiểm cần ngoài các tệp trên là "thế giới" giả định ở <code>cum/world.yaml</code>: hai node có nhãn vùng, và với mỗi driver — có theo vùng không, hỗ trợ chế độ truy cập nào, có snapshot không. Đây là <em>giả định dạy học</em> (tên <code>nfs.csi.example.com</code> là giả; khả năng của các driver thật bạn phải đọc ở tài liệu của chúng). Hai tệp đáng nhìn kỹ trước khi chạy gì:</p>
<pre><code class="language-yaml"># Ba StorageClass của cụm LabFlow (bản dạy học cho Lab 9)
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: db-retain
provisioner: ebs.csi.aws.com
parameters:
  type: gp3
  encrypted: "true"
reclaimPolicy: Retain
allowVolumeExpansion: true
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: shared-nfs
provisioner: nfs.csi.example.com
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru
  namespace: labflow-data
spec:
  hard:
    persistentvolumeclaims: "6"
    requests.storage: 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    db-retain.storageclass.storage.k8s.io/requests.storage: 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage: 100Gi</code></pre>
<p>Để ý hai điều: <code>db-retain</code> có đủ ba thứ chính sách đòi (<code>Retain</code>, <code>allowVolumeExpansion: true</code>, <code>WaitForFirstConsumer</code>), và quota có hai kiểu khoá — khoá chung (<code>persistentvolumeclaims</code>, <code>requests.storage</code>) và khoá theo lớp có dạng <code>&lt;tên-lớp&gt;.storageclass.storage.k8s.io/&lt;tài nguyên&gt;</code>. Phần dạy chi tiết của khoá theo lớp ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>.</p>

<h3>3. Mã khởi đầu 1 — 01-kiem-cheo.mjs: mười ba phép trên hồ sơ tốt</h3>
<p>Chạy từ thư mục gốc của kho bài. Bộ kiểm đọc năm tệp trong thư mục bạn chỉ, đọc <code>cum/world.yaml</code>, rồi in từng phép với ✓ hoặc ✗ và các dòng <code>→</code> nói sai ở đâu. Nó là <em>kiểm tĩnh</em> — không có cụm, không có apiserver; mọi quy tắc là quy tắc của bảng chính sách ở mục 2 cộng với các điều đã học ở 9.1–9.3.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/tot</code></pre>
<div class="out">KIỂM TĨNH (không phải Kubernetes thật) — hồ sơ: chay/cka-9-4-lab/tot
đọc: 3 StorageClass, 4 PVC, 1 ResourceQuota, 1 VolumeSnapshotClass, 1 VolumeSnapshot, 2 Pod
K01 ✓ đúng một StorageClass mặc định
K02 ✓ mọi PVC trỏ tới lớp có thật (hoặc có lớp mặc định để nhận)
K03 ✓ PVC tier=db phải ở lớp reclaimPolicy: Retain
K04 ✓ chế độ truy cập của PVC nằm trong khả năng của driver
K05 ✓ lớp của driver theo vùng (zonal) phải WaitForFirstConsumer
K06 ✓ khoá quota theo lớp trỏ tới lớp có thật
K07 ✓ tổng dung lượng xin ≤ requests.storage (chung và theo lớp)
K08 ✓ số PVC ≤ persistentvolumeclaims (chung và theo lớp)
K09 ✓ PVC tier=db phải ở lớp allowVolumeExpansion: true
K10 ✓ VolumeSnapshotClass cùng driver với lớp của PVC nguồn
K11 ✓ PVC khôi phục: snapshot có thật, không nhỏ hơn ổ nguồn, cùng driver
K12 ✓ mọi claimName của Pod có PVC cùng namespace
K13 ✓ namespace có PVC thì có ResourceQuota khai cả hai khoá chung
Tổng: 0 phép ✗ / 13</div>
<p>Mười ba phép chia thành bốn nhóm câu hỏi:</p>
<table><thead><tr><th>Nhóm</th><th>Phép</th><th>Câu hỏi</th></tr></thead><tbody>
<tr><td>Chọn đúng lớp</td><td>K01, K02, K04, K05</td><td>PVC có nhận được một lớp có thật không? Lớp có cấp được thứ PVC xin (chế độ truy cập, vùng) không?</td></tr>
<tr><td>Giữ dữ liệu</td><td>K03, K09</td><td>Ổ chứa dữ liệu quan trọng có sống sót khi xoá PVC, và có mở rộng được khi đầy không?</td></tr>
<tr><td>Hạn mức</td><td>K06, K07, K08, K13</td><td>Quota có đếm đúng lớp, đủ khoá, và tổng những gì đã xin có nằm trong trần không?</td></tr>
<tr><td>Snapshot và pod</td><td>K10, K11, K12</td><td>Ảnh chụp có khôi phục được vào ổ mới không? Pod có trỏ tới PVC tồn tại không?</td></tr>
</tbody></table>
<p>Một phép ✓ chỉ có nghĩa "các tệp không mâu thuẫn nhau theo quy tắc này" — không có nghĩa cụm sẽ làm đúng; mục 11 nói rõ khoảng cách đó.</p>

<h3>4. Bài tập đọc lỗi: mười ba chỗ sai của hong/</h3>
<p>Thư mục <code>hong/</code> được SINH ra từ <code>tot/</code> bằng chương trình <code>00-sinh-hong.mjs</code>: mười ba thay thế chữ, mỗi cái chỉ đổi một chỗ. Chương trình chỉ in mã lỗi và tên tệp — không in chỗ sửa; đó là phần bạn tìm.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/00-sinh-hong.mjs
node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/hong</code></pre>
<div class="out">B01  storageclasses.yaml
B02  pvcs.yaml
B03  storageclasses.yaml
B04  pvcs.yaml
B05  storageclasses.yaml
B06  quota.yaml
B07  quota.yaml
B08  quota.yaml
B09  storageclasses.yaml
B10  snapshot.yaml
B11  pvcs.yaml
B12  workloads.yaml
B13  quota.yaml
đã ghi 5 tệp vào hong/ (13 chỗ sai)</div>
<div class="out">KIỂM TĨNH (không phải Kubernetes thật) — hồ sơ: chay/cka-9-4-lab/hong
đọc: 3 StorageClass, 4 PVC, 1 ResourceQuota, 1 VolumeSnapshotClass, 1 VolumeSnapshot, 2 Pod
K01 ✗ đúng một StorageClass mặc định
      → có 2 lớp mặc định (standard, shared-nfs) — cần đúng 1
K02 ✗ mọi PVC trỏ tới lớp có thật (hoặc có lớp mặc định để nhận)
      → labflow-data/cache không ghi lớp mà cụm không có đúng 1 lớp mặc định
      → labflow-data/pg-data-restore ghi lớp "db-retian" — không có StorageClass nào tên đó
K03 ✗ PVC tier=db phải ở lớp reclaimPolicy: Retain
      → labflow-data/pg-data ở lớp db-retain có reclaimPolicy Delete — xoá PVC là mất ổ
K04 ✗ chế độ truy cập của PVC nằm trong khả năng của driver
      → labflow-data/uploads xin ReadWriteMany nhưng driver rancher.io/local-path (lớp standard) chỉ có ReadWriteOnce
K05 ✗ lớp của driver theo vùng (zonal) phải WaitForFirstConsumer
      → lớp db-retain: Immediate với driver theo vùng — ổ có thể sinh ra ở vùng không có chỗ cho pod
K06 ✗ khoá quota theo lớp trỏ tới lớp có thật
      → ResourceQuota luu-tru: khoá "db-retian.storageclass.storage.k8s.io/persistentvolumeclaims" — không có StorageClass "db-retian" (khoá gõ sai thì quota không chặn gì)
K07 ✗ tổng dung lượng xin ≤ requests.storage (chung và theo lớp)
      → labflow-data: lớp db-retain xin 20Gi &gt; trần 15Gi
K08 ✗ số PVC ≤ persistentvolumeclaims (chung và theo lớp)
      → labflow-data: 4 PVC &gt; trần 3
K09 ✗ PVC tier=db phải ở lớp allowVolumeExpansion: true
      → labflow-data/pg-data ở lớp db-retain không cho mở rộng — ổ đầy là phải di dời dữ liệu
K10 ✗ VolumeSnapshotClass cùng driver với lớp của PVC nguồn
      → labflow-data/pg-data-truoc-nang-cap: lớp snapshot db-snap dùng driver hostpath.csi.k8s.io nhưng PVC nguồn pg-data do ebs.csi.aws.com cấp
K11 ✗ PVC khôi phục: snapshot có thật, không nhỏ hơn ổ nguồn, cùng driver
      → labflow-data/pg-data-restore: xin 10Gi &lt; ổ nguồn 20Gi (restoreSize trong mô hình = dung lượng ổ nguồn)
K12 ✗ mọi claimName của Pod có PVC cùng namespace
      → labflow-data/postgres-0: claimName "pgdata" — không có PVC đó trong labflow-data (pod sẽ Pending)
K13 ✗ namespace có PVC thì có ResourceQuota khai cả hai khoá chung
      → namespace labflow-data: không ResourceQuota nào khai "requests.storage"
Tổng: 13 phép ✗ / 13</div>
<p>Với MỖI chỗ sai (B01–B13; thứ tự mã lỗi ở đây là thứ tự sinh, không trùng thứ tự phép K), ghi hai thứ vào sổ: <strong>triệu chứng nếu bạn tin hồ sơ này</strong> — dev sẽ thấy gì trên cụm — và <strong>chỗ sửa</strong>. Hãy tự hỏi thêm: lỗi này <em>ồn ào</em> (dev thấy ngay) hay <em>im lặng</em> (chỉ hỏng khi có chuyện)? Lỗi im lặng nguy hiểm hơn vì không ai thấy cho tới ngày cần ổ đĩa đó.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy hai chữ gõ sai giống nhau thì tưởng một lỗi.</strong> Trong <code>hong/</code>, tên lớp <code>db-retian</code> xuất hiện ở HAI tệp khác nhau (một trong PVC khôi phục, một trong khoá quota) và mỗi chỗ làm một phép khác nhau báo ✗ (K02 và K06). Sửa một chỗ mà phép kia vẫn đỏ là bình thường. Cách tránh: sửa từng mã lỗi một, chạy lại 01 sau MỖI lần sửa và đếm số phép ✗ giảm đúng một.</p></div>

<h3>5. Mã khởi đầu 2 — 02-vong-doi.mjs: một ổ đĩa đi từ Pending tới Released</h3>
<p>Mô phỏng này đọc <code>tot/</code> và chạy một kịch bản năm bước: áp PVC chưa có pod; áp pod; mở rộng; xoá PVC; khôi phục từ snapshot. Nó giữ các quy tắc của 9.1–9.3 (và của quota ở 8.1) và <em>bỏ qua</em> driver thật, mạng, attach/detach, quota khi mở rộng PVC và trạng thái <code>readyToUse</code> của snapshot.</p>
<p><em>Mô phỏng chạy trên máy soạn (macOS arm64, Node 26.8.1): kết quả là tính toán xác định theo các tệp YAML của bài, máy bạn sẽ in đúng như vậy. Đây KHÔNG phải output của Kubernetes thật.</em></p>
<pre><code class="language-bash">node chay/cka-9-4-lab/02-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: storage-classes, persistent-volumes, volume-snapshots, resource-quotas

BƯỚC 1 — áp các PVC (chưa có pod)
  labflow-data/pg-data: lớp db-retain (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  labflow-data/uploads: lớp shared-nfs (Immediate) → Bound ngay, pv-sim-1
  labflow-data/cache: lớp standard (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  labflow-data/pg-data-restore: lớp db-retain (WaitForFirstConsumer) → Pending, chờ pod đầu tiên dùng nó
  Quota luu-tru — sau bước 1
    persistentvolumeclaims                                         4 / 6
    requests.storage                                               92Gi / 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims   2 / 2
    db-retain.storageclass.storage.k8s.io/requests.storage         40Gi / 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage        50Gi / 100Gi

BƯỚC 2 — áp hai pod: scheduler chọn node, ổ WaitForFirstConsumer mới được cấp
  labflow-data/postgres-0 → w1
    PVC labflow-data/pg-data → Bound, pv-sim-2 nằm ở zone-a
  labflow-data/api-0 → w1
    PVC labflow-data/cache → Bound, pv-sim-3 nằm ở zone-a
  PVC labflow-data/pg-data               Bound    lớp db-retain → pv-sim-2
  PVC labflow-data/uploads               Bound    lớp shared-nfs → pv-sim-1
  PVC labflow-data/cache                 Bound    lớp standard → pv-sim-3
  PVC labflow-data/pg-data-restore       Pending  lớp db-retain
  PV  pv-sim-1   Bound     reclaim=Delete claim=labflow-data/uploads
  PV  pv-sim-2   Bound     reclaim=Retain zone=zone-a claim=labflow-data/pg-data
  PV  pv-sim-3   Bound     reclaim=Delete zone=zone-a claim=labflow-data/cache

BƯỚC 3 — mở rộng PVC (chỉ tăng, chỉ khi lớp allowVolumeExpansion: true)
  ✓ pg-data: 20Gi → 40Gi: nhận (lớp db-retain cho mở rộng)
  ✗ pg-data: 20Gi → 10Gi: từ chối — không thu nhỏ PVC
  ✗ cache: 2Gi → 4Gi: từ chối — lớp standard không có allowVolumeExpansion: true

BƯỚC 4 — xoá pod rồi xoá PVC (PVC đang được pod dùng thì chưa xoá hẳn — Storage Object in Use Protection)
  xoá labflow-data/pg-data → lớp db-retain reclaim=Retain → pv-sim-2 sang Released, dữ liệu còn, claimRef vẫn trỏ labflow-data/pg-data
  xoá labflow-data/cache → lớp standard reclaim=Delete → pv-sim-3 bị xoá CÙNG dữ liệu
  PVC labflow-data/uploads               Bound    lớp shared-nfs → pv-sim-1
  PVC labflow-data/pg-data-restore       Pending  lớp db-retain
  PV  pv-sim-1   Bound     reclaim=Delete claim=labflow-data/uploads
  PV  pv-sim-2   Released  reclaim=Retain zone=zone-a claim=labflow-data/pg-data
  tạo lại PVC tên pg-data: PV Released KHÔNG tự gắn lại cho PVC mới (claimRef còn trỏ PVC cũ).
  quản trị viên gỡ claimRef của pv-sim-2 → Available (kubectl patch pv pv-sim-2 -p '{"spec":{"claimRef":null}}')

BƯỚC 5 — khôi phục từ VolumeSnapshot
  labflow-data/pg-data-restore ← snapshot pg-data-truoc-nang-cap (lớp db-snap, driver ebs.csi.aws.com)
    lớp đích db-retain do ebs.csi.aws.com cấp → driver khớp, khôi phục được; xin 20Gi
  Quota luu-tru — cuối kịch bản
    persistentvolumeclaims                                         2 / 6
    requests.storage                                               70Gi / 200Gi
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims   1 / 2
    db-retain.storageclass.storage.k8s.io/requests.storage         20Gi / 100Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage        50Gi / 100Gi</div>
<p>Đọc output theo năm câu hỏi: (1) ở bước 1, <em>chỉ một</em> PVC Bound ngay — vì sao đó là <code>uploads</code>, và nó khác ba cái kia ở trường nào của lớp? (2) ở bước 2, ổ của <code>pg-data</code> sinh ra ở <code>zone-a</code> — vì sao đúng vùng đó? (3) ở bước 3, vì sao hai yêu cầu mở rộng bị từ chối mà một yêu cầu được nhận? (4) ở bước 4, hai PVC bị xoá cùng một cách nhưng PV có hai kết cục khác nhau — cái gì quyết định? (5) PV <code>Released</code> làm gì tiếp theo, và ai phải làm?</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bound</span><span class="lz-t">PVC đang dùng PV</span><span class="lz-d">PV có claimRef trỏ PVC; pod đọc/ghi được.</span></div>
  <div class="lz-step"><span class="lz-k">Xoá PVC</span><span class="lz-t">reclaimPolicy quyết định</span><span class="lz-d">Kế thừa từ lớp LÚC PV ĐƯỢC TẠO. Lớp đổi sau đó không đổi PV cũ.</span></div>
  <div class="lz-step"><span class="lz-k">Delete</span><span class="lz-t">PV và ổ bị xoá</span><span class="lz-d">Dữ liệu mất cùng PV. Hợp với bộ nhớ đệm, nguy hiểm với dữ liệu thật.</span></div>
  <div class="lz-step"><span class="lz-k">Retain</span><span class="lz-t">PV sang Released</span><span class="lz-d">Dữ liệu còn, nhưng claimRef vẫn trỏ PVC cũ nên PVC mới KHÔNG nhận lại.</span></div>
  <div class="lz-step"><span class="lz-k">Admin gỡ claimRef</span><span class="lz-t">PV về Available</span><span class="lz-d">Người quản trị chủ động gỡ; chỉ khi đó PVC mới có thể ghép lại (hoặc chép dữ liệu ra rồi xoá PV).</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng Released là "lại dùng được".</strong> Dev xoá PVC <code>pg-data</code> rồi tạo lại đúng tên, thấy PVC mới nằm Pending, kết luận "ổ hỏng" và xoá nốt PV <code>Released</code> để "cho sạch" — mất luôn dữ liệu mà <code>Retain</code> đã cố giữ. PV <code>Released</code> là tín hiệu "có người cần đọc dữ liệu cũ trước khi quyết định", không phải rác. Cách tránh: runbook ghi rõ ai được xoá PV <code>Released</code> và sau bao lâu; trước khi xoá, chép dữ liệu ra hoặc chụp snapshot ở tầng lưu trữ.</p></div>

<h3>6. Mã khởi đầu 3 — kubectl thật sinh quota, và đọc lại mọi tệp YAML</h3>
<p>Hai chương trình cuối của phần chạy ở máy soạn. Thứ nhất là <code>kubectl</code> client thật (v1.34.1, không cần cụm, <code>KUBECONFIG</code> trỏ vào một tệp rỗng) với <code>--dry-run=client -o yaml</code>: nó sinh Namespace và ResourceQuota đúng hình dạng, kể cả khoá theo lớp. Để ý <code>kubectl create</code> <strong>không có</strong> lệnh con cho StorageClass, PV hay PVC (danh sách lệnh con của bản này có <code>quota</code>, <code>namespace</code>, <code>role</code>…, không có <code>storageclass</code>): các đối tượng lưu trữ phải viết YAML tay hoặc chép từ tài liệu — và vì vậy kiểm chéo mới có giá trị.</p>
<pre><code class="language-bash">bash chay/cka-9-4-lab/03-kubectl-sinh.sh</code></pre>
<div class="out">Client Version: v1.34.1
--- kubectl create namespace
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-data
spec: {}
status: {}
--- kubectl create quota (trần chung + trần theo lớp db-retain)
apiVersion: v1
kind: ResourceQuota
metadata:
  name: luu-tru
  namespace: labflow-data
spec:
  hard:
    db-retain.storageclass.storage.k8s.io/persistentvolumeclaims: "2"
    db-retain.storageclass.storage.k8s.io/requests.storage: 100Gi
    persistentvolumeclaims: "6"
    requests.storage: 200Gi
    shared-nfs.storageclass.storage.k8s.io/requests.storage: 100Gi
status: {}</div>
<p>Thứ hai, <code>06-doc-yaml.mjs</code> đọc lại MỌI tệp YAML của bài bằng js-yaml và in <code>kind/tên</code> của từng tài liệu — bằng chứng không tệp nào lỗi thụt lề. Nó chỉ kiểm cú pháp YAML, không kiểm schema Kubernetes.</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/06-doc-yaml.mjs</code></pre>
<div class="out">tot/pvcs.yaml: PersistentVolumeClaim/pg-data, PersistentVolumeClaim/uploads, PersistentVolumeClaim/cache, PersistentVolumeClaim/pg-data-restore
tot/quota.yaml: ResourceQuota/luu-tru
tot/snapshot.yaml: VolumeSnapshotClass/db-snap, VolumeSnapshot/pg-data-truoc-nang-cap
tot/storageclasses.yaml: StorageClass/standard, StorageClass/db-retain, StorageClass/shared-nfs
tot/workloads.yaml: Pod/postgres-0, Pod/api-0
kind/ns-quota.yaml: Namespace/labflow-data, ResourceQuota/luu-tru
kind/pod-ghi.yaml: Pod/ghi-sao
kind/pvc-vuot.yaml: PersistentVolumeClaim/pg-data-2
kind/pvcs.yaml: PersistentVolumeClaim/pg-data, PersistentVolumeClaim/cache
kind/sc-db-retain.yaml: StorageClass/db-retain
de-thi/de-truoc-a.yaml: StorageClass/standard
de-thi/nop-a-dung.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-a-quen-bo-mac-dinh.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-a-sai-reclaim.yaml: Namespace/de9, StorageClass/standard, StorageClass/retain-wffc, PersistentVolumeClaim/data, Pod/writer
de-thi/nop-b-dung.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
de-thi/nop-b-sai-driver.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
de-thi/nop-b-sai-nho.yaml: VolumeSnapshotClass/snap-retain, VolumeSnapshot/pg-truoc, PersistentVolumeClaim/pg-khoi-phuc
cum/world.yaml: (dữ liệu: nodes,drivers)
Đọc xong, 45 tài liệu YAML, không lỗi.</div>
<div class="callout ok"><p><strong>Việc của bạn:</strong> chép <code>03-kubectl-sinh.sh</code> ra <code>tmp/03-test.sh</code>, sửa để sinh Namespace và quota cho <code>labflow-test</code> với 2 PVC, 10Gi, không có khoá theo lớp; chạy và kiểm hai chữ <code>"2"</code> và <code>10Gi</code> có trong output. Rồi thử đổi <code>requests.storage=10Gi</code> thành <code>requests.storage=10</code> — kubectl vẫn nhận (10 byte); đây là lý do quota sinh bằng lệnh vẫn cần mắt người đọc.</p></div>

<h3>7. Trên cụm của bạn: áp hồ sơ kind, bốn bằng chứng, dọn dẹp (lệnh cho người học — không chạy ở máy soạn)</h3>
<p>Mọi lệnh dưới đây chạy trên cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a>; máy soạn không có cụm nên bài KHÔNG có output của chúng — mỗi khối kèm mô tả bằng lời điều cần thấy và tiêu chí Đạt. Các tệp ở thư mục <code>kind/</code> có cùng hình dạng với <code>tot/</code> nhưng thu nhỏ và dùng provisioner có sẵn của kind: lớp <code>db-retain</code> (Retain, WaitForFirstConsumer), quota 3 PVC / 5Gi / <em>1 PVC theo lớp</em>, hai PVC 1Gi và một pod ghi dữ liệu vào ổ. Mở <code>kind/sc-db-retain.yaml</code> trước: nếu cột PROVISIONER của lớp mặc định trong <code>kubectl get sc</code> khác <code>rancher.io/local-path</code>, sửa dòng <code>provisioner</code> cho khớp.</p>
<pre><code class="language-bash"># bước 0: xem cụm trước khi đụng vào
kubectl get nodes
kubectl get sc
# bước 1: lớp, namespace + quota, hai PVC (chưa có pod)
kubectl apply -f chay/cka-9-4-lab/kind/sc-db-retain.yaml
kubectl apply -f chay/cka-9-4-lab/kind/ns-quota.yaml
kubectl apply -f chay/cka-9-4-lab/kind/pvcs.yaml
kubectl get pvc -n labflow-data
kubectl describe pvc pg-data -n labflow-data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get sc</code> thường có một lớp đánh dấu <code>(default)</code> — ghi lại tên và cột PROVISIONER của nó. Sau khi áp, <code>get pvc</code> cho HAI PVC (<code>pg-data</code>, <code>cache</code>) cột STATUS là <code>Pending</code>; <code>describe pvc</code> có sự kiện cho biết PVC đang đợi pod đầu tiên dùng nó (kiểu "waiting for first consumer"). Chưa pod nào ⇒ chưa PV nào. <strong>Đạt khi:</strong> cả hai PVC Pending và bạn giải thích được vì sao đó không phải lỗi (đã học ở 9.1).</p></div>
<pre><code class="language-bash"># C2: PVC "cache" không ghi lớp — nó nhận lớp nào?
kubectl get pvc cache -n labflow-data -o jsonpath='{.spec.storageClassName}{"&#92;n"}'
kubectl get sc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Lệnh jsonpath in ra tên lớp mặc định của cụm (trên kind thường là <code>standard</code> — đối chiếu bằng <code>get sc</code>): PVC <code>cache</code> không ghi lớp mà vẫn có <code>storageClassName</code> sau khi tạo. <strong>Đạt khi (C2):</strong> tên in ra đúng bằng lớp có <code>(default)</code> trong <code>get sc</code>.</p></div>
<pre><code class="language-bash"># C1 (nửa sau): áp pod dùng cả hai PVC, đợi sẵn sàng, rồi nhìn lại
kubectl apply -f chay/cka-9-4-lab/kind/pod-ghi.yaml
kubectl wait --for=condition=Ready pod/ghi-sao -n labflow-data --timeout=120s
kubectl get pvc -n labflow-data
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Sau khi pod sẵn sàng, cả hai PVC chuyển <code>Bound</code>; <code>get pv</code> có hai PV tên dạng <code>pvc-…</code> với cột CLAIM là <code>labflow-data/pg-data</code> và <code>labflow-data/cache</code>, cột RECLAIM POLICY là <code>Retain</code> cho PV của pg-data (kế thừa từ lớp <code>db-retain</code>) và theo lớp mặc định của cụm bạn cho PV của cache (kind: thường <code>Delete</code>). <strong>Đạt khi (C1):</strong> PVC Pending trước pod, Bound sau pod, và hai PV có reclaim policy đúng với lớp của chúng.</p></div>
<pre><code class="language-bash"># C3: PVC thứ hai trên lớp db-retain vượt trần "1 PVC theo lớp"
kubectl apply -f chay/cka-9-4-lab/kind/pvc-vuot.yaml
kubectl get pvc -n labflow-data
kubectl describe quota luu-tru -n labflow-data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Lệnh <code>apply</code> bị từ chối với lỗi Forbidden chứa chữ <code>exceeded quota</code> và nêu khoá <code>db-retain.storageclass.storage.k8s.io/persistentvolumeclaims</code>; <code>get pvc</code> không có <code>pg-data-2</code>; <code>describe quota</code> liệt kê cột Used/Hard của từng khoá, trong đó khoá theo lớp là 1/1. <strong>Đạt khi (C3):</strong> bạn chỉ ra được khoá nào chặn — không phải khoá chung (mới dùng 2/3 PVC), mà khoá theo lớp.</p></div>
<pre><code class="language-bash"># C4: Retain và Delete, hai kết cục
kubectl exec -n labflow-data ghi-sao -- cat /data/ghi.txt
kubectl delete pod ghi-sao -n labflow-data
kubectl delete pvc pg-data cache -n labflow-data
kubectl get pv
PV=$(kubectl get pv -o jsonpath='{.items[?(@.spec.claimRef.name=="pg-data")].metadata.name}')
echo "$PV"
kubectl patch pv "$PV" -p '{"spec":{"claimRef":null}}'
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>cat</code> in <code>du-lieu-labflow</code> (pod đã ghi). Sau khi xoá pod và PVC: PV của pg-data còn đó với STATUS <code>Released</code>, CLAIM vẫn là <code>labflow-data/pg-data</code>; PV của cache biến mất (có thể mất vài giây). Lệnh patch đổi PV sang <code>Available</code>, CLAIM trống. <strong>Đạt khi (C4):</strong> ba trạng thái bạn quan sát được — Released, biến mất, Available — khớp với bước 4 của mô phỏng ở mục 5; ghi vào README chỗ nào khớp, chỗ nào khác.</p></div>
<pre><code class="language-bash"># dọn dẹp
kubectl delete namespace labflow-data
kubectl delete pv "$PV"
kubectl delete sc db-retain
kubectl get pv,sc</code></pre>
<div class="callout danger"><p><strong>Dọn dẹp có bẫy:</strong> xoá namespace xoá cả PVC, nhưng PV <code>Retain</code> vẫn ở lại — phải xoá tay như trên; và xoá đối tượng PV không xoá dữ liệu bên dưới của lớp <code>Retain</code> (với provisioner local-path trên kind, dữ liệu nằm trong thư mục của node kind). Cách sạch nhất trên máy học là xoá cả cụm kind khi xong chương. Đừng làm thói quen này trên cụm có dữ liệu thật.</p></div>

<h3>8. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<ul><li><strong>Bậc 1 (hướng nghĩ):</strong> nhóm lỗi theo <em>tệp bị sửa</em>: B01, B03, B05, B09 ở <code>storageclasses.yaml</code>; B02, B04, B11 ở <code>pvcs.yaml</code>; B06, B07, B08, B13 ở <code>quota.yaml</code>; B10 ở <code>snapshot.yaml</code>; B12 ở <code>workloads.yaml</code>. Với mỗi lỗi tự hỏi: <em>hỏng ồn ào hay hỏng im lặng?</em></li><li><strong>Bậc 2 (khoanh vùng):</strong> hỏng ồn ào (dev thấy lỗi ngay): B02, B04, B07, B08, B12. Hỏng im lặng (chỉ lộ khi có chuyện): B01, B03, B05, B06, B09, B13. Hỏng khi dùng đến snapshot: B10, B11. Hai lỗi B02 và B06 cùng một kiểu gõ nhầm tên lớp nhưng ở hai tệp.</li><li><strong>Bậc 3 (gần lời giải):</strong> B01 là một khối <code>annotations</code> thừa ở một lớp; B03 và B05 mỗi cái là MỘT chữ đổi (Retain↔Delete, WaitForFirstConsumer↔Immediate); B09 là một dòng bị xoá; B13 cũng là một dòng bị xoá nhưng ở quota; B07, B08, B11 là một con số nhỏ hơn con số bên cạnh; B06 và B02 là hai chữ cái đổi chỗ trong tên lớp; B04 là tên một lớp khác; B10 là tên driver; B12 thiếu một dấu gạch ngang. Chỗ sửa chính xác ở phần lời giải. Với 02: đọc dòng "quy tắc" của từng bước trước khi nhìn số.</li></ul>

<h3>9. Tác vụ kiểu CKA (bài tập luyện tự soạn — không phải đề thi thật)</h3>
<p>Hai tác vụ ngắn, mỗi cái có thời gian gợi ý. Đề thi thật khác và không được công bố; đây là bài luyện tốc độ làm việc với StorageClass và snapshot. Đề cương CKA hiện hành (v1.37) có mảng Storage (StorageClass và cấp phát động, access mode, reclaim policy, PV/PVC); VolumeSnapshot thì không thấy tên riêng nên Tác vụ B là luyện thêm — kiểm đề cương tại trang CNCF/Linux Foundation, đề thi thật thường cho tra tài liệu chính thức nhưng hãy xem quy định hiện hành.</p>
<div class="callout ok"><p><strong>Tác vụ A (8 phút, trên cụm kind của bạn).</strong> Namespace <code>de9</code> chưa tồn tại. Tạo nó. Tạo StorageClass <code>retain-wffc</code> với cùng provisioner của lớp <code>standard</code>, <code>reclaimPolicy: Retain</code>, <code>volumeBindingMode: WaitForFirstConsumer</code>, và làm nó thành lớp mặc định DUY NHẤT của cụm. Trong <code>de9</code> tạo PVC <code>data</code> (1Gi, ReadWriteOnce) KHÔNG ghi tên lớp, và Pod <code>writer</code> (busybox:1.36) mount PVC đó ở <code>/data</code>. Hệ quả phải đúng: xoá PVC thì PV không bị xoá. Lưu trạng thái cuối của các đối tượng vào <code>de-thi/nop-a-….yaml</code>.</p></div>
<div class="callout ok"><p><strong>Tác vụ B (7 phút, chỉ viết tệp).</strong> Với hồ sơ <code>tot/</code> đang có (PVC <code>pg-data</code> 20Gi ở lớp <code>db-retain</code>): viết VolumeSnapshotClass <code>snap-retain</code> (driver khớp driver cấp ổ của <code>db-retain</code>, <code>deletionPolicy: Retain</code>), VolumeSnapshot <code>pg-truoc</code> trong <code>labflow-data</code> chụp <code>pg-data</code>, và PVC <code>pg-khoi-phuc</code> trong <code>labflow-data</code> khôi phục từ snapshot đó vào lớp <code>db-retain</code> với dung lượng KHÔNG nhỏ hơn ổ nguồn. Lưu vào <code>de-thi/nop-b-….yaml</code>. Kind thường không có sẵn CRD/driver snapshot (kiểm bằng <code>kubectl get crd</code> và tìm chữ snapshot) nên tác vụ này chỉ chấm bằng tệp.</p></div>
<p>Bộ chấm <code>04-cham-de.mjs</code> là MÔ PHỎNG tự soạn: nó đọc tệp nộp, ghép lên trạng thái nền (<code>de-truoc-a.yaml</code> cho A; <code>tot/</code> cho B) rồi kiểm từng yêu cầu. Chạy trên ba bài nộp mẫu cho mỗi tác vụ — một đúng, hai sai kiểu hay gặp (quên bỏ mặc định cũ; reclaimPolicy Delete; driver snapshot khác driver cấp ổ; ổ khôi phục nhỏ hơn ổ nguồn):</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/04-cham-de.mjs A chay/cka-9-4-lab/de-thi/nop-a-dung.yaml A chay/cka-9-4-lab/de-thi/nop-a-quen-bo-mac-dinh.yaml A chay/cka-9-4-lab/de-thi/nop-a-sai-reclaim.yaml B chay/cka-9-4-lab/de-thi/nop-b-dung.yaml B chay/cka-9-4-lab/de-thi/nop-b-sai-driver.yaml B chay/cka-9-4-lab/de-thi/nop-b-sai-nho.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự soạn; quy tắc theo kubernetes.io: storage-classes, persistent-volumes, volume-snapshots
Tác vụ A — nop-a-dung.yaml: ĐẠT
Tác vụ A — nop-a-quen-bo-mac-dinh.yaml: CHƯA ĐẠT
  ✗ lớp mặc định phải là đúng retain-wffc, hiện có: standard, retain-wffc
Tác vụ A — nop-a-sai-reclaim.yaml: CHƯA ĐẠT
  ✗ reclaimPolicy Delete — đề yêu cầu Retain
Tác vụ B — nop-b-dung.yaml: ĐẠT
Tác vụ B — nop-b-sai-driver.yaml: CHƯA ĐẠT
  ✗ driver hostpath.csi.k8s.io ≠ provisioner của db-retain (ebs.csi.aws.com)
Tác vụ B — nop-b-sai-nho.yaml: CHƯA ĐẠT
  ✗ xin 10Gi &lt; ổ nguồn 20Gi</div>
<p>Lời giải mẫu (lệnh từng bước và kiểm tra) ở phần cuối bài. Hãy làm xong rồi mới mở.</p>

<h3>10. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody>
<tr><td>Chạy 01 trên tot/ và hong/</td><td>1</td><td>tot/ 0 phép ✗; hong/ 13 phép ✗; bạn giải thích được vì sao hai kết quả khác nhau</td></tr>
<tr><td>Đọc lỗi B01–B13</td><td>3</td><td>11–13 lỗi có cả triệu chứng lẫn chỗ sửa đúng = 3; 8–10 = 2; 4–7 = 1; ít hơn = 0</td></tr>
<tr><td>Trả lời ba câu của 02 (mục 1, yêu cầu 2)</td><td>2</td><td>mỗi câu đúng nêu được TRƯỜNG cụ thể (volumeBindingMode, reclaimPolicy, claimRef) — 2 câu đúng = 1 điểm, 3 câu = 2</td></tr>
<tr><td>Tác vụ A và B qua 04</td><td>2</td><td>mỗi tác vụ ĐẠT = 1 điểm; tệp của A còn áp được lên kind</td></tr>
<tr><td>Bốn bằng chứng C1–C4 trên cụm</td><td>2</td><td>đủ bốn, mỗi cái có lệnh + điều quan sát = 2; ba cái = 1; ít hơn = 0</td></tr>
</tbody></table>
<p>Tự chấm trung thực: mục đích của rubric là biết mình đứng ở đâu. Điểm dưới 7 thì quay lại bài 9.1–9.3 ở đúng chỗ bạn hụt (bảng ở mục 2 cho biết mỗi phép kiểm thuộc bài nào).</p>

<h3>11. Kiểm tĩnh bắt được gì, không bắt được gì — và một chuyện có thật</h3>
<table><thead><tr><th>Bộ kiểm tĩnh BẮT được</th><th>Bộ kiểm tĩnh BỎ SÓT</th></tr></thead><tbody>
<tr><td>hai tệp nói không khớp: tên lớp gõ sai, khoá quota gõ sai, driver snapshot khác driver cấp ổ</td><td>cụm thật có đúng như tệp không — ai đó có thể đã <code>kubectl patch</code> tay một PV hay sửa quota</td></tr>
<tr><td>lớp thiếu Retain, thiếu mở rộng, sai chế độ gắn so với chính sách của đội</td><td>driver thật có làm được điều lớp khai không: <code>allowVolumeExpansion: true</code> trên driver không hỗ trợ thì mở rộng sẽ kẹt (<code>cum/world.yaml</code> chỉ là giả định dạy học)</td></tr>
<tr><td>tổng dung lượng và số PVC vượt quota</td><td>kho vật lý còn bao nhiêu chỗ thật — quota là trần chứ không phải chỗ đặt trước (8.1)</td></tr>
<tr><td>snapshot trỏ lớp hoặc ổ nguồn không có thật; ổ khôi phục nhỏ hơn nguồn</td><td>snapshot có sẵn sàng thật không (CRD, snapshot-controller, sidecar — 9.3) và PostgreSQL có khởi động được từ ổ khôi phục không — chỉ một lần DIỄN TẬP khôi phục trả lời được</td></tr>
</tbody></table>
<p>Ba tầng bằng chứng của bài, từ rẻ đến đắt — đừng bỏ tầng nào:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 — cụm thật</span><span class="lz-v">bốn phép đo C1–C4 trên kind (mục 7): chỉ nó biết driver và kho thật làm gì</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — mô phỏng</span><span class="lz-v">02 và 04: chạy quy tắc của tài liệu trên chính các tệp, nhìn được hệ quả (Released, từ chối quota) mà chưa cần cụm</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — kiểm tĩnh</span><span class="lz-v">01: đặt năm tệp cạnh nhau, bắt mâu thuẫn trong vài mili giây, chạy được trong pipeline CI</span></div>
</div>
<p>Chuyện có thật của chính cuongthai.com cho thấy khoảng cách đó: ngày 02/07/2026 production chạy một bản build cũ, dựng dở, không gắn route <code>/api/v1/gifs</code> nên trả 404 — mọi tệp trong Git đều đúng, nhưng thứ đang chạy không phải thứ trong Git. Hệ quả là thêm smoke-test sau deploy chặn 404. Phiên bản của lab này: <em>hồ sơ xanh không có nghĩa cụm đang chạy đúng hồ sơ</em>. Vì vậy Mốc 9 đòi cả hai thứ — hồ sơ qua kiểm chéo VÀ bốn phép đo C1–C4 trên cụm — và bài 9.3 đã dặn: bản sao lưu chưa từng diễn tập khôi phục thì chưa phải bản sao lưu. Với những câu chuyện sự cố Kubernetes có thật (trong đó có chuyện stateful), kho <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> là chỗ đọc; hãy đọc từng chuyện như một "phép kiểm chéo còn thiếu".</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — coi 13/13 ✓ là bằng chứng dữ liệu an toàn.</strong> Bộ kiểm đọc tệp, không đọc ổ đĩa. Một lớp <code>Retain</code> đẹp và một snapshot đúng driver vẫn không cứu được dữ liệu nếu snapshot nằm cùng hệ lưu trữ với ổ nguồn và hệ đó mất, hoặc nếu chưa ai diễn tập khôi phục. Cách tránh: coi 13 phép là cửa trước khi áp, coi C1–C4 là cửa sau khi áp, và đặt lịch diễn tập khôi phục thật (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> dựng việc này cho cụm LabFlow).</p></div>

<h3>12. Với cuongthai.com: một VPS, một Compose, một script — và khi nào mới đáng dùng cơ chế này</h3>
<p>cuongthai.com không có StorageClass, không có PVC: PostgreSQL chạy trong Docker Compose trên một VPS, dữ liệu nằm trên đĩa của chính VPS đó. Điều nó có là bản dựng tay của cùng các ý. <em>Lớp Retain cho dữ liệu quan trọng</em> ↔ không bao giờ để thứ có thể xoá được (cache build) ngồi cùng đĩa với PostgreSQL — chính sự cố ngày 18/08/2026 (đĩa VPS tụt còn 1,8 GB khi build Next.js; cache build từng phình 7,6 GB trên đĩa chứa PostgreSQL) đã dạy điều đó, và là lý do build được chuyển sang máy nhà. <em>Quota theo lớp</em> ↔ job dọn đĩa chạy theo lịch hằng tuần (GitHub Actions cron): trần được thực thi bằng một công việc định kỳ chứ không bằng admission. <em>RWX cho thư mục tải lên</em> ↔ ảnh và video nằm trên Cloudflare R2 (lưu trữ đối tượng): nhu cầu "nhiều nơi cùng ghi một thư mục" được giải bằng cách bỏ hẳn thư mục chia sẻ — một đáp án rất phổ biến.</p>
<p>Khi nào mới đáng dùng cả bộ này: có nhiều workload có trạng thái trên nhiều node, cần chuyển workload giữa node mà ổ đi theo, nhiều đội xin ổ qua PVC và cần trần theo lớp, hoặc cần chụp snapshot ổ ở tầng hạ tầng. Khi chưa cần: một web do một người giữ trên một VPS như cuongthai.com — volume của Docker (bài <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">docker 7.5</a>), sao lưu logic bằng <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">pg_dump</a> hoặc lưu trữ WAL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">WAL và PITR</a>), cảnh báo đĩa (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">đĩa đầy</a>) là đủ, rẻ hơn nhiều so với tự vận hành một cụm có lưu trữ.</p>

<h3>13. Ở công ty làm thế nào</h3>
<ul><li><strong>Lớp lưu trữ là sản phẩm của đội nền tảng, có "thực đơn".</strong> Vài lớp có tên dễ hiểu (thường, nhanh, giữ dữ liệu), mỗi lớp ghi rõ reclaimPolicy, có mở rộng không, chế độ gắn, và nằm trong Git cùng bộ cài driver CSI. Dev chỉ chọn tên lớp trong PVC; không ai tạo StorageClass hay PV bằng tay trên cụm production.</li><li><strong>Quota theo lớp và theo namespace</strong> để một đội không ăn hết kho, kèm cảnh báo khi dùng gần trần — và quy trình change request khi cần nâng.</li><li><strong>Sao lưu nằm ngoài cụm và có diễn tập.</strong> Snapshot ổ đĩa chỉ là một lớp; bản sao ra ngoài hệ lưu trữ (và sao lưu etcd ở chương 4 — khác loại, cứu việc khác) có lịch và có buổi diễn tập khôi phục ghi lại kết quả.</li><li><strong>Cảnh báo dung lượng ổ trước khi đầy</strong> (số đo dung lượng volume mà kubelet báo, đưa vào Prometheus — bài 9.3), vì mở rộng là việc trong giờ làm, không phải việc lúc 2 giờ sáng.</li><li><strong>Quyền chia theo phạm vi:</strong> dev tạo PVC trong namespace của mình; StorageClass và PV là đối tượng cấp cụm nên chỉ nhóm nền tảng sửa được; <code>cluster-admin</code> chỉ vài người và có lối vào khẩn cấp được ghi lại.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane, nhưng việc driver lưu trữ có sẵn hay phải tự bật, lớp mặc định là gì, quota, snapshot và sao lưu vẫn là việc của đội bạn — tuỳ dịch vụ, đọc tài liệu của nhà cung cấp.</li></ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào:</strong> ticket kiểu "PVC của em Pending", "ổ database sắp đầy", "khôi phục dữ liệu hôm qua". Việc của bạn: <code>describe pvc</code> và đọc sự kiện (đợi pod đầu tiên là bình thường; không có lớp, không có PV hợp, hay provisioner không chạy là lỗi thật), nhìn <code>get sc</code> xem có đúng một lớp mặc định, kiểm quota — và <em>không xoá PV, PVC hay namespace "cho sạch"</em>. Ghi lại những gì quan sát được vào ticket rồi hỏi người chủ cụm trước khi động tay vào đối tượng có dữ liệu.</p>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<ul><li><strong>(Intern/fresher) PVC của em đang Pending. Bạn làm gì đầu tiên?</strong> Mẫu: <code>kubectl describe pvc</code> đọc sự kiện; phân biệt "đợi pod đầu tiên" (lớp <code>WaitForFirstConsumer</code> — bình thường) với lỗi thật: tên lớp không tồn tại, cụm không có lớp mặc định, không PV nào hợp, hay provisioner/driver không chạy. Đào sâu: "vì sao <code>WaitForFirstConsumer</code> lại có ích?" — ổ chỉ được cấp sau khi scheduler chọn node, nên sinh ra đúng vùng của node. Lỗi hay gặp: xoá PVC tạo lại, hoặc tự gán <code>nodeName</code> cho pod làm scheduler bị bỏ qua nên PVC Pending mãi.</li><li><strong>(Intern/fresher) Xoá PVC thì dữ liệu có mất không?</strong> Mẫu: tuỳ <code>persistentVolumeReclaimPolicy</code> của PV; PV tạo động kế thừa từ lớp lúc được tạo: <code>Delete</code> xoá PV và ổ, <code>Retain</code> giữ PV ở <code>Released</code>. Đào sâu: "lớp đang Delete, tôi muốn giữ dữ liệu của PV đã tạo, làm sao?" — lớp không sửa được reclaimPolicy (bất biến) và PV cũ giữ chính sách cũ, nên phải <code>kubectl patch</code> từng PV sang <code>Retain</code> (trang change-pv-reclaim-policy) — rồi lên kế hoạch chuyển sang lớp mới. Lỗi hay gặp: tưởng sửa StorageClass sẽ đổi mọi PV.</li><li><strong>(1–2 năm) Ổ PostgreSQL đầy 95%. Xử lý thế nào?</strong> Mẫu: kiểm lớp có <code>allowVolumeExpansion: true</code> không; sửa PVC tăng <code>requests.storage</code> (chỉ tăng); theo dõi điều kiện resize của PVC; không cần xoá pod với phần lớn driver nhưng kiểm tài liệu driver; nếu lớp không cho phép, bật cờ ở lớp (cờ này sửa được) rồi mở rộng; nếu không được thì dựng ổ lớn hơn từ snapshot. Đào sâu: "quota có chặn việc mở rộng không?" — nên tự thử trên cụm (bài 9.3 để ngỏ), đừng khẳng định. Lỗi hay gặp: xoá pod/PVC "cho sạch" hoặc cố thu nhỏ.</li><li><strong>(3+ năm) Có VolumeSnapshot mỗi đêm — vậy có cần sao lưu khác không?</strong> Mẫu: có. Snapshot thường nằm cùng hệ lưu trữ với ổ nguồn, chỉ "crash-consistent" nếu không phối hợp với ứng dụng, và <code>deletionPolicy: Delete</code> nghĩa là xoá VolumeSnapshotContent kéo theo xoá ảnh dưới đáy; cần bản sao ra ngoài hệ (logic/WAL, hoặc công cụ sao lưu cấp cụm), quy tắc đặt bản sao ở nơi khác, và diễn tập khôi phục định kỳ. Đào sâu: "bản sao lưu etcd có cứu dữ liệu PostgreSQL trong ổ không?" — không: etcd giữ MÔ TẢ đối tượng (PVC, PV…), không giữ nội dung ổ; hai loại sao lưu cứu hai loại tai nạn. Lỗi hay gặp: nói "đã có snapshot rồi" mà chưa từng khôi phục thử.</li></ul>

<h3>15. 🚀 Thử thách thêm</h3>
<ul><li>Thêm phép <strong>K14</strong> vào <code>01-kiem-cheo.mjs</code> (chép ra <code>tmp/</code> để không đụng bản gốc): mọi PVC phải có nhãn <code>labflow/tier</code> với giá trị thuộc một danh sách cho phép. Viết hai hồ sơ thử — một qua, một trượt — và in kết quả.</li><li>Viết lại chính sách thành MỘT tệp <code>chinh-sach.yaml</code> (tên nhãn, lớp bắt buộc cho mỗi tier) và sửa 01 đọc chính sách từ tệp thay vì viết cứng trong mã. Ghi vào README: chính sách nằm ở tệp thì ai được sửa nó, và vì sao đó là một câu hỏi về quyền chứ không chỉ về mã.</li><li>Trên cụm của bạn: cài csi-driver-host-path theo README của nó (cần CRD và snapshot-controller — đúng điều kiện 9.3 đã nêu) rồi làm Tác vụ B thật. Ghi lại: lệnh nào lần đầu thất bại và thiếu mảnh nào?</li></ul>

<h3>🛠 Mốc dự án 9 — StorageClass và PVC động cho namespace labflow-data</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (đã dùng ở mốc 0–8). Mốc 8 chứng minh bạn <em>chia được cụm cho hai đội</em>; mốc 9 chứng minh bạn <em>cấp được ổ đĩa cho dữ liệu thật</em> — đúng lớp, đúng hạn mức, không mất khi xoá nhầm, khôi phục được — và chứng minh bằng cả tệp lẫn phép đo. Để bộ chấm dùng chung, mọi đề tài giữ namespace <code>labflow-data</code> và tên lớp như trong <code>tot/</code>; đề tài của bạn quyết định <em>phần giải thích</em> trong README (bảng cuối mục).</p>
<h3>✅ Yêu cầu bắt buộc của mốc</h3>
<ol><li>Thư mục <code>labflow-cluster/moc9/</code> trong Git gồm: <code>hoso/tot/</code> (hồ sơ lưu trữ của CỤM CỦA BẠN, chép từ <code>tot/</code> rồi sửa cho khớp), <code>kind/</code> (các tệp bạn đã áp lên cụm kind), <code>ho-so-moc9.yaml</code>, <code>docs/kiem-cheo.txt</code> (output 01 trên hồ sơ của bạn, 0 phép ✗), <code>docs/vong-doi.txt</code> (output 02), <code>docs/c1.txt</code>…<code>docs/c4.txt</code>, <code>docs/cham-moc9.txt</code> và <code>README.md</code>.</li><li><code>node 01-kiem-cheo.mjs hoso/tot</code> in 0 phép ✗ TRƯỚC khi bạn áp lên cụm (bạn có thể thêm phép của riêng mình, miễn README giải thích). Chạy các chương trình từ <code>labflow-cluster/moc9</code> sau khi liên kết tệp của bài một lần: <code>ln -s &lt;đường dẫn&gt;/chay chay</code> (thêm <code>chay</code> vào <code>.gitignore</code>), rồi gõ <code>node chay/cka-9-4-lab/…</code>; không có liên kết thì chúng dừng với lỗi <code>ENOENT</code>.</li><li>Hồ sơ có đúng MỘT lớp mặc định; ít nhất một lớp <code>Retain</code> dành cho ổ <code>tier=db</code>; quota có đủ khoá chung và ít nhất một khoá theo lớp; README ghi bạn chọn các con số quota dựa vào đâu.</li><li>Bốn bằng chứng C1–C4 đo trên cụm của bạn, mỗi cái ghi LỆNH đã gõ: C1 Pending rồi Bound và hai reclaim policy; C2 PVC không ghi lớp nhận lớp mặc định; C3 quota theo lớp chặn PVC thứ hai; C4 Released → biến mất → Available.</li><li>Hai tác vụ kiểu CKA của mục 9 qua <code>04-cham-de.mjs</code>.</li><li><code>node 05-cham-moc9.mjs ho-so-moc9.yaml</code> in <code>Điểm: 10/10</code>. Điểm là đo thật — nếu một mục không làm được, ghi lý do trong README thay vì điền cho đẹp. README liệt kê lệnh cho từng trường, một đoạn "điều gì ngoài kế hoạch đã xảy ra" và trường <code>deTai</code> kèm một dòng theo bảng dưới. Repo có tag <code>moc-9</code> (chốt đúng thứ đã chấm — nhớ sự cố 23/09/2026: script đẩy <code>HEAD</code> lúc đẩy thay vì đúng commit đã deploy, 26 commit chưa deploy lọt lên GitHub).</li></ol>
<h3>⭐ Nâng cao (tuỳ chọn)</h3>
<ul><li>Cài driver có snapshot trên kind (xem thử thách ở mục 15) và chụp một snapshot thật rồi khôi phục; ghi README điều kiện nào thiếu lần đầu.</li><li>Thêm lớp thứ tư <code>scratch</code> cho dữ liệu tạm (Delete, không mở rộng) với quota riêng, rồi cập nhật hồ sơ sao cho 01 vẫn 0 ✗ — và ghi README vì sao ổ tạm không nên có nhãn <code>tier=db</code>.</li></ul>
<h3>🧭 Mốc này nghĩa là gì với từng đề tài</h3>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào README</th></tr></thead><tbody>
<tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Dịch vụ nào của đồ án cần ổ (PostgreSQL = tier db; tệp tải lên có thể chuyển sang lưu trữ đối tượng kiểu R2/S3 thay vì RWX — viết ba dòng so sánh), và vì sao nhóm năm người vẫn nên có lớp Retain cho cơ sở dữ liệu dùng chung</td></tr>
<tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Thêm một phép K14 của riêng bạn (ví dụ: mọi PVC tier=db phải có một VolumeSnapshot nguồn trỏ tới nó) và quy trình change request để đổi lớp của một ổ đang chạy</td></tr>
<tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Mỗi đội một namespace lưu trữ với quota riêng; ghi khoá nào chặn trước khi một đội xin ổ lớn (cách đo như C3) và đội kia có bị ảnh hưởng không</td></tr>
<tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Thêm một lớp cho ổ cục bộ gắn với node GPU (PV cục bộ ở 9.2 có nodeAffinity) và giải thích vì sao lớp đó phải <code>WaitForFirstConsumer</code> và vì sao pod mất ổ khi node chết</td></tr>
<tr><td>(e) Tự chọn</td><td>2–3 câu: dữ liệu quan trọng nhất của đề tài là gì, nó thuộc lớp nào, và bạn đo cái gì để chứng minh nó không mất khi xoá nhầm</td></tr>
</tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li><code>01-kiem-cheo.mjs</code> trên hồ sơ của bạn in 0 phép ✗ trước khi áp lên cụm.</li><li>C1–C4 đều có lệnh và kết quả; phần dọn dẹp đã chạy (hoặc README ghi rõ bạn giữ lại cái gì và vì sao, kể cả PV Retain còn sót).</li><li><code>05-cham-moc9.mjs</code> in <code>Điểm: 10/10</code>, README ghi lệnh cho từng trường; repo có tag <code>moc-9</code>.</li></ul></div>
<h3>📤 Nộp bài</h3>
<ul><li>link repo + tag <code>moc-9</code></li><li>tệp <code>docs/kiem-cheo.txt</code> và dòng cuối của <code>docs/cham-moc9.txt</code></li></ul>
<p>Mẫu hoàn thành mốc: đây là hồ sơ MẪU do bài tự đặt (không phải số đo thật) để bạn thấy dạng tệp phải điền; đường dẫn trong mẫu là đường dẫn của kho bài — ở repo của bạn đổi thành <code>hoso/tot</code>, <code>docs/…</code>:</p>
<pre><code class="language-yaml"># Hồ sơ MẪU do bài tự đặt (KHÔNG phải số đo thật): dạng tệp bạn phải điền bằng số đo từ cụm CỦA BẠN.
deTai: c            # a–e theo bảng "Mốc này nghĩa là gì với từng đề tài"
hoSo:
  thuMuc: chay/cka-9-4-lab/tot     # thư mục hồ sơ lưu trữ của BẠN (ở repo bạn: hoso/tot)
cum:                                # bốn bằng chứng đo trên cụm của bạn: mã, lệnh đã gõ, kết quả
  - { ma: C1, lenh: "kubectl get pvc -n labflow-data ; kubectl apply -f kind/pod-ghi.yaml ; kubectl get pvc,pv -n labflow-data", ketQua: true }
  - { ma: C2, lenh: "kubectl get pvc cache -n labflow-data -o jsonpath='{.spec.storageClassName}'", ketQua: true }
  - { ma: C3, lenh: "kubectl apply -f kind/pvc-vuot.yaml", ketQua: true }
  - { ma: C4, lenh: "kubectl delete pod ghi-sao -n labflow-data ; kubectl delete pvc pg-data -n labflow-data ; kubectl get pv", ketQua: true }
deThi:
  A: chay/cka-9-4-lab/de-thi/nop-a-dung.yaml
  B: chay/cka-9-4-lab/de-thi/nop-b-dung.yaml</code></pre>
<p>Bộ chấm MÔ PHỎNG (tự soạn) chạy trên hồ sơ mẫu và trên một hồ sơ cố ý sai (dùng <code>hong/</code>, thiếu C3, tác vụ A quên bỏ mặc định). Nó chỉ kiểm bạn đã GHI lệnh và kết quả — không chạy được lệnh trên cụm của bạn:</p>
<pre><code class="language-bash">node chay/cka-9-4-lab/05-cham-moc9.mjs chay/cka-9-4-lab/ho-so-moc9-mau.yaml
node chay/cka-9-4-lab/05-cham-moc9.mjs chay/cka-9-4-lab/ho-so-moc9-loi.yaml</code></pre>
<div class="out">Chấm ho-so-moc9-mau.yaml — đề tài: c
  ✓ hồ sơ lưu trữ: 0 phép ✗ (+3)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✓ C3 có lệnh và kết quả (+1)
  ✓ C4 có lệnh và kết quả (+1)
  ✓ tác vụ A đạt (+1.5)
  ✓ tác vụ B đạt (+1.5)
Điểm: 10/10</div>
<div class="out">Chấm ho-so-moc9-loi.yaml — đề tài: c
  ✗ hồ sơ lưu trữ: 13 phép ✗ (+0/3)
  ✓ C1 có lệnh và kết quả (+1)
  ✓ C2 có lệnh và kết quả (+1)
  ✗ C3 thiếu hoặc ketQua ≠ true (+0/1)
  ✓ C4 có lệnh và kết quả (+1)
  ✗ tác vụ A chưa đạt (+0/1.5)
  ✓ tác vụ B đạt (+1.5)
Điểm: 4.5/10</div>
<p>Dán link repo (và tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><strong>Mười ba chỗ sai của hong/</strong> — triệu chứng nếu tin hồ sơ, và chỗ sửa (sửa về đúng như <code>tot/</code>):</p>
<table><thead><tr><th>Mã</th><th>Tệp</th><th>Triệu chứng nếu tin hồ sơ</th><th>Chỗ sửa</th></tr></thead><tbody>
<tr><td>B01</td><td>storageclasses.yaml</td><td>Im lặng: hai lớp mặc định — PVC không ghi lớp có thể rơi vào <code>shared-nfs</code>, kết quả đổi theo thứ tự tạo lớp (tài liệu: lớp tạo sau cùng thắng)</td><td>bỏ khối <code>annotations</code> khỏi <code>shared-nfs</code></td></tr>
<tr><td>B02</td><td>pvcs.yaml</td><td>Ồn ào: <code>pg-data-restore</code> trỏ lớp không có — Pending, không bao giờ cấp được</td><td><code>db-retian</code> → <code>db-retain</code></td></tr>
<tr><td>B03</td><td>storageclasses.yaml</td><td>Im lặng, nguy hiểm nhất: xoá PVC <code>pg-data</code> (hay cả namespace) xoá luôn PV và ổ</td><td><code>reclaimPolicy: Retain</code></td></tr>
<tr><td>B04</td><td>pvcs.yaml</td><td>Ồn ào: <code>uploads</code> xin ReadWriteMany trên driver chỉ có ReadWriteOnce — không ghép được</td><td>lớp <code>standard</code> → <code>shared-nfs</code></td></tr>
<tr><td>B05</td><td>storageclasses.yaml</td><td>Im lặng cho tới ngày xui: ổ sinh ra ở vùng khác vùng node của pod, pod kẹt Pending</td><td><code>volumeBindingMode: WaitForFirstConsumer</code></td></tr>
<tr><td>B06</td><td>quota.yaml</td><td>Im lặng: khoá quota gõ sai tên lớp nên trần "2 PVC của db-retain" không đếm gì</td><td><code>db-retian…</code> → <code>db-retain…</code></td></tr>
<tr><td>B07</td><td>quota.yaml</td><td>Ồn ào: <code>pg-data</code> 20Gi bị từ chối vì trần theo lớp chỉ 15Gi</td><td><code>15Gi</code> → <code>100Gi</code></td></tr>
<tr><td>B08</td><td>quota.yaml</td><td>Ồn ào: PVC thứ tư bị từ chối vì trần chung chỉ 3</td><td><code>"3"</code> → <code>"6"</code></td></tr>
<tr><td>B09</td><td>storageclasses.yaml</td><td>Im lặng cho tới khi ổ đầy: sửa PVC to ra bị từ chối</td><td>thêm <code>allowVolumeExpansion: true</code></td></tr>
<tr><td>B10</td><td>snapshot.yaml</td><td>Im lặng tới lúc cần: lớp snapshot khác driver cấp ổ nên snapshot không dùng được</td><td><code>hostpath.csi.k8s.io</code> → <code>ebs.csi.aws.com</code></td></tr>
<tr><td>B11</td><td>pvcs.yaml</td><td>Im lặng tới lúc khôi phục: ổ khôi phục 10Gi nhỏ hơn ổ nguồn 20Gi — bị từ chối hoặc kẹt (tuỳ driver)</td><td><code>10Gi</code> → <code>20Gi</code></td></tr>
<tr><td>B12</td><td>workloads.yaml</td><td>Ồn ào: pod <code>postgres-0</code> Pending vì không tìm thấy PVC <code>pgdata</code></td><td><code>pgdata</code> → <code>pg-data</code></td></tr>
<tr><td>B13</td><td>quota.yaml</td><td>Im lặng: không có trần dung lượng chung — PVC ở lớp không có khoá theo lớp (như <code>cache</code>) xin bao nhiêu cũng qua</td><td>thêm <code>requests.storage: 200Gi</code></td></tr>
</tbody></table>
<p><strong>Ba câu của 02.</strong> (a) <code>uploads</code> ở lớp <code>shared-nfs</code> có <code>volumeBindingMode: Immediate</code> nên cấp liền; ba PVC kia ở lớp <code>WaitForFirstConsumer</code> nên đợi pod. (b) PV của <code>cache</code> thừa hưởng <code>reclaimPolicy: Delete</code> từ lớp <code>standard</code>; PV của <code>pg-data</code> thừa hưởng <code>Retain</code> từ <code>db-retain</code>. (c) PV <code>Released</code> vẫn mang <code>claimRef</code> trỏ PVC cũ; chỉ khi quản trị viên gỡ <code>claimRef</code> nó mới về <code>Available</code>.</p>
<p><strong>Tác vụ A</strong> — lệnh từng bước (trên cụm kind của bạn; ghi lại provisioner của <code>standard</code> ở bước 2 và dùng đúng nó):</p>
<pre><code class="language-bash">kubectl create namespace de9
kubectl get sc
kubectl patch storageclass standard -p '{"metadata":{"annotations":{"storageclass.kubernetes.io/is-default-class":"false"}}}'
kubectl apply -f chay/cka-9-4-lab/de-thi/nop-a-dung.yaml
kubectl get sc
kubectl get pvc,pod -n de9</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: de9
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: standard
  annotations:
    storageclass.kubernetes.io/is-default-class: "false"
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: retain-wffc
  annotations:
    storageclass.kubernetes.io/is-default-class: "true"
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: data
  namespace: de9
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: writer
  namespace: de9
spec:
  containers:
    - name: writer
      image: busybox:1.36
      command: ["sh", "-c", "date &gt;&gt; /data/gio.txt; sleep 3600"]
      volumeMounts:
        - name: d
          mountPath: /data
  volumes:
    - name: d
      persistentVolumeClaim:
        claimName: data</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>get sc</code> sau cùng có <code>retain-wffc</code> kèm <code>(default)</code> và <code>standard</code> không còn <code>(default)</code>. PVC <code>data</code> ban đầu Pending rồi Bound khi <code>writer</code> chạy; sau khi xoá pod và PVC thì <code>get pv</code> cho PV ở <code>Released</code>. <strong>Đạt khi:</strong> đúng một lớp có <code>(default)</code> và PV của <code>data</code> còn sau khi xoá PVC. Nhớ trả lại: đặt <code>standard</code> về mặc định và xoá lớp <code>retain-wffc</code> nếu muốn cụm như ban đầu.</p></div>
<p><strong>Tác vụ B</strong> — một tệp, chấm bằng 04 (đúng như <code>nop-b-dung.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshotClass
metadata:
  name: snap-retain
driver: ebs.csi.aws.com
deletionPolicy: Retain
---
apiVersion: snapshot.storage.k8s.io/v1
kind: VolumeSnapshot
metadata:
  name: pg-truoc
  namespace: labflow-data
spec:
  volumeSnapshotClassName: snap-retain
  source:
    persistentVolumeClaimName: pg-data
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: pg-khoi-phuc
  namespace: labflow-data
spec:
  storageClassName: db-retain
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 20Gi
  dataSource:
    apiGroup: snapshot.storage.k8s.io
    kind: VolumeSnapshot
    name: pg-truoc</code></pre>

<h3>16. Kiến thức liên quan — đi tiếp ở đâu</h3>
<ul><li>Bài kế tiếp trong khoá: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-5-quiz">9.5 — kiểm tra chương 9 (8 câu tình huống)</a>.</li><li>Đã học trong chương: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-1-storageclass-csi">9.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong">9.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-3-mo-rong-snapshot">9.3</a>; quota theo lớp ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a>; mốc liền trước ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-5-lab">lab chương 8</a>.</li><li>Sao lưu etcd — loại sao lưu khác, cứu việc khác: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. Sẽ học kỹ ở chương 10: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1</a> (cây gỡ lỗi từ triệu chứng tới thành phần — PVC Pending là một triệu chứng) và ở chương 13: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (vận hành: quota, sao lưu theo lịch, diễn tập).</li><li>Khoá <a href="/courses/kubernetes">Kubernetes</a> (nền ứng dụng — volume, PV/PVC, StatefulSet; phần lớn đang soạn, sẽ học kỹ ở đó), <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (đang soạn: sinh lớp lưu trữ và quota bằng công cụ), <a href="/courses/incident-response">Incident Response</a> (đang soạn: runbook khi mất dữ liệu hoặc ổ đầy) và <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (cảnh báo dung lượng ổ).</li><li>Khoá <a href="/courses/linux-bash">Linux</a>: <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">bài 14.3</a> (đĩa, phân vùng, LVM — thứ nằm bên dưới mọi "ổ đĩa" mà driver cấp).</li><li>Lộ trình nghề: <a href="/roadmap/devops">lộ trình DevOps</a>.</li></ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Từ thư mục gốc kho bài, chạy <code>node chay/cka-9-4-lab/01-kiem-cheo.mjs chay/cka-9-4-lab/tot</code> rồi với <code>hong</code>; chép ba dòng ✗ bạn thấy đáng sợ nhất vào README và phân loại mỗi dòng: ồn ào hay im lặng.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code>, đổi <code>reclaimPolicy: Retain</code> của <code>db-retain</code> thành <code>Delete</code>, chạy 01 trên bản sao: phép nào báo và báo cho những PVC nào (gợi ý: PVC khôi phục cũng mang nhãn <code>tier=db</code>)? Rồi xoá bản sao.</li><li>Chép <code>tot/</code> ra <code>tmp/tot-thu</code> lần nữa, thêm một PVC thứ năm tên <code>uploads-2</code>, 60Gi, ReadWriteMany, lớp <code>shared-nfs</code> vào <code>pvcs.yaml</code>; chạy 01 và 02 trên bản sao: khoá nào của quota chạm trần trước, và 02 từ chối PVC nào?</li><li>Không nhìn lời giải, viết ra giấy ba trạng thái của một PV <code>Retain</code> sau khi xoá PVC (Bound → Released → Available) và ai/việc gì làm nó chuyển trạng thái.</li></ol><p><strong>Đạt khi:</strong> bước 2 cho K03 (và K11 không đổi), bước 3 cho đúng một phép ✗ (K07, khoá theo lớp shared-nfs) và 02 từ chối <code>uploads-2</code> ở khoá đó, và bạn nói được vì sao bước 4 cần một người chứ không tự xảy ra.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">StorageClass (lớp lưu trữ)</span><span class="v">bảng giá của kho: loại ổ, ai cấp (provisioner), reclaimPolicy, volumeBindingMode</span></div>
  <div class="kv"><span class="k">PersistentVolumeClaim — PVC (phiếu xin ổ)</span><span class="v">yêu cầu ổ đĩa của một namespace; dev viết, không cần biết ổ ở đâu</span></div>
  <div class="kv"><span class="k">PersistentVolume — PV (ổ đĩa có thật)</span><span class="v">đối tượng cấp cụm đại diện cho một ổ; Bound / Released / Available</span></div>
  <div class="kv"><span class="k">reclaimPolicy (chính sách thu hồi)</span><span class="v">Delete xoá PV và ổ khi xoá PVC; Retain giữ PV ở Released; PV tạo động kế thừa từ lớp lúc tạo</span></div>
  <div class="kv"><span class="k">WaitForFirstConsumer (đợi pod đầu tiên)</span><span class="v">chế độ cấp ổ: đợi scheduler chọn node rồi mới cấp, để ổ nằm đúng vùng</span></div>
  <div class="kv"><span class="k">claimRef (tham chiếu phiếu xin)</span><span class="v">trường của PV trỏ tới PVC đang giữ nó; còn nguyên ở Released nên PVC mới không tự nhận</span></div>
  <div class="kv"><span class="k">Quota theo lớp (hạn mức theo StorageClass)</span><span class="v">khoá dạng tên-lớp.storageclass.storage.k8s.io/requests.storage trong ResourceQuota</span></div>
  <div class="kv"><span class="k">Kiểm chéo (cross-check)</span><span class="v">đặt nhiều tệp cạnh nhau để tìm chỗ chúng mâu thuẫn — việc từng tệp tự nó không thấy</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hồ sơ lưu trữ gồm năm tệp; từng tệp đúng cú pháp chưa đủ — cần kiểm chéo giữa lớp, PVC, quota, snapshot và pod trước khi áp.</li><li>Phép kiểm chéo bắt lỗi im lặng (reclaimPolicy sai, thiếu mở rộng, khoá quota gõ sai, driver snapshot lệch) mà cụm chỉ lộ ra vào ngày xui.</li><li>PV tạo động thừa hưởng reclaimPolicy của lớp lúc được tạo; PV Released giữ dữ liệu nhưng không tự nhận lại PVC — cần người gỡ claimRef.</li><li>Quota theo lớp đếm theo từng khoá; chạm trần ở BẤT KỲ khoá nào là PVC bị từ chối ngay lúc tạo, nên phải đọc khoá nào chặn.</li><li>Hồ sơ xanh chưa phải cụm đúng: Mốc 9 đòi cả kiểm chéo trước khi áp lẫn bốn phép đo C1–C4 sau khi áp.</li><li>Snapshot chưa phải sao lưu; sao lưu chưa diễn tập khôi phục thì chưa phải sao lưu — và cuongthai.com với một VPS thì Docker volume + pg_dump/WAL vẫn là đủ.</li></ul>

<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Storage Classes</span><span class="lc-sub">Trường của StorageClass: provisioner, reclaimPolicy, volumeBindingMode, allowVolumeExpansion, lớp mặc định.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Persistent Volumes</span><span class="lc-sub">Vòng đời PV/PVC, Retain/Delete, Released, mở rộng volume, khôi phục từ snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Resource Quotas</span><span class="lc-sub">Quota đếm PVC và dung lượng, khoá theo StorageClass.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Volume Snapshots</span><span class="lc-sub">VolumeSnapshot, VolumeSnapshotClass, deletionPolicy và điều kiện cài đặt.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/change-pv-reclaim-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes docs — Change the Reclaim Policy of a PersistentVolume</span><span class="lc-sub">Lệnh patch đổi chính sách thu hồi của một PV đang có.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Kho các câu chuyện sự cố Kubernetes có thật; đọc mỗi chuyện như một phép kiểm chéo còn thiếu.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — CKA</span><span class="lc-sub">Trang chính thức của kỳ thi CKA: hình thức, thời lượng, quy định hiện hành.</span></span>
</a>
</div>
`,
    },
    {
      title: "9.5 — Chapter 9 quiz (8 questions)|||9.5 — Kiểm tra Chương 9 (8 câu)",
      slug: "cka-9-5-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 9: PVC đợi pod đầu tiên, chính sách thu hồi bất biến ở lớp, sáu cổng ghép PV, PV Released, ổ RWO và cập nhật dần, mở rộng PVC, snapshot thiếu controller và giới hạn của phép kiểm tĩnh.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 9 · Lesson 9.5 · Quiz</span>
<h2>Check what stuck: eight questions on storage seen from the administrator's side</h2>
<p class="lead">Eight scenario questions that follow chapter 9 in order: a PVC that waits for its first pod and the default class (9.1), a reclaim policy that cannot be edited on the class (9.1 and 9.2), the gates by which a claim finds a hand-made PV (9.2), a Released PV that still remembers its old claim (9.2), a ReadWriteOnce disk and a rolling update (9.2), expanding a claim (9.3), a snapshot nobody took (9.3) and the limit of a static check (9.4). Answer from memory first, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that cost the most in real work: question 2 (a policy you cannot change on the class, and an existing PV that never reads the class again) and question 4 (a Released PV that looks like rubbish and is the only copy of the data). The questions need no cluster; only the practice at the bottom does.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can say why a PVC of a WaitForFirstConsumer class is Pending before any pod exists, and what the scheduler does first.</li>
<li>I can say which fields of a StorageClass cannot be edited, and the one command that changes the policy of a PV that already exists.</li>
<li>I can list the gates a claim passes to find a hand-made PV and say which PV wins among several that pass.</li>
<li>I can say what claimRef holds on a Released PV and the safe order of steps before reusing it.</li>
<li>I can explain why a ReadWriteOnce disk blocks a rolling update, and which event name points at the attach step.</li>
<li>I can say what must be true for a claim to grow, why it never shrinks, and what proves that a snapshot really exists.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the object exists, so the thing it describes exists".</strong> Five of the eight questions share one root: a Pending claim, a VolumeSnapshot, a Retain line in a file, a Released PV and a 13/13 check all describe a wish or a record, and none of them is the disk, the picture or the copy. The proof is always one step further: the pod that makes the claim Bound, the PV you patched (not the class you edited), status.readyToUse: true, a restore that opens the database. Re-read section 6 of lesson 9.1, section 5 of lesson 9.2 and section 6 of lesson 9.3 if this surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">The price list</span><span class="lz-d">StorageClass, CSI driver, default class and WaitForFirstConsumer; fields that cannot be edited.</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">The hand-made disk</span><span class="lz-d">Six gates between claim and PV, Retain and Released, access modes, local volumes.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">Grow and copy</span><span class="lz-d">allowVolumeExpansion, no shrinking, VolumeSnapshot chain, three kinds of copies.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">The lab</span><span class="lz-d">Thirteen static checks, four measurements on the cluster, and the gap between them.</span></div>
</div>
<h3>Check eight questions yourself</h3>
<p>All eight questions can be checked with a small program instead of trusting the explanation. It reads the same YAML files as the questions (classes, claims, six PVs, a Deployment, a snapshot and a list of copies in chay/cka-9-5-quiz/) and applies the rules of the official pages. This is a simulation: it has no etcd, no CSI driver and no disk, and it decides only bind or wait, accept or refuse, survive or lose. Two lines inside it are real: kubectl patch --local, run with the kubectl v1.34.1 client on the authoring machine, which patches a file and needs no cluster. The uid values of question 4 are invented by the lesson (real ones are generated by the apiserver). It was run on the authoring machine (macOS arm64, Node 26.8.1); the verdicts come from the rules, so your machine prints the same.</p>
<pre><code class="language-bash">node chay/cka-9-5-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: storage-classes (volumeBindingMode, reclaimPolicy, trường bất biến), persistent-volumes (ghép PVC–PV, Retain/Released, access modes, mở rộng), volume-snapshots (CRD, snapshot-controller, readyToUse), deployment (maxSurge/maxUnavailable). Không có etcd, không có driver CSI, không có đĩa thật.

[Câu 1] PVC + lớp WaitForFirstConsumer: trước và sau khi có pod
  lớp lab-wffc: volumeBindingMode=WaitForFirstConsumer, reclaimPolicy=Retain
  chưa có pod: PVC labflow-pg-data -&gt; Pending (đợi pod đầu tiên dùng nó — đây là trạng thái ĐÚNG, không phải lỗi)
  có pod pg (request 500m): scheduler chọn node w1 TRƯỚC
  rồi ổ được tạo ở đúng node đó, PV mang nodeAffinity kubernetes.io/hostname=w1 -&gt; PVC Bound

[Câu 2] Lớp không ghi reclaimPolicy; muốn bảo vệ PV đang giữ dữ liệu
  lớp fast: reclaimPolicy ghi trong tệp = (không ghi) =&gt; mặc định Delete
  PV pv-pg-dong (sinh từ lớp đó) đang mang persistentVolumeReclaimPolicy=Delete
  (a) kubectl edit sc fast, thêm reclaimPolicy: Retain -&gt; TỪ CHỐI: reclaimPolicy là trường bất biến của StorageClass
  (b) xoá rồi tạo lại lớp fast với Retain -&gt; PV pv-pg-dong vẫn là Delete (PV giữ chính sách của lúc nó ra đời, không đọc lại lớp)
  (c) vá thẳng PV -&gt; đổi được; lệnh dưới là kubectl client thật (--local, vá lên tệp, không cần cụm):
  pv-pg-dong -&gt; Retain

[Câu 3] PVC db-data xin 15Gi RWO lớp local-ssd; sáu PV tạo tay
  pv-a 10Gi  ✗ cổng 4 (dung lượng): 10Gi &lt; 15Gi
  pv-b 16Gi  ✗ cổng 3 (accessModes): có ReadOnlyMany, thiếu ReadWriteOnce
  pv-c 20Gi  ✓ qua hết các cổng
  pv-d 50Gi  ✓ qua hết các cổng
  pv-e 18Gi  ✗ cổng 1 (class): "local-sdd" khác "local-ssd"
  pv-f 17Gi  ✗ cổng 5 (claimRef): đã dành cho labflow-data/khac
  ứng viên: pv-c(20Gi), pv-d(50Gi) -&gt; chọn PV NHỎ NHẤT đủ dùng: pv-c (20Gi)

[Câu 4] PV Retain đã Released; dev tạo lại PVC cùng tên
  PV pv-pg-retain: claimRef = labflow-data/pg-data (uid uid-cua-pvc-cu), chính sách Retain
  PVC mới labflow-data/pg-data mang uid uid-cua-pvc-moi: tên trùng nhưng uid KHÁC -&gt; PV không nhận; PVC mới Pending
  sau bước an toàn (chép/snapshot dữ liệu trước!), kubectl patch --local thật: pv-pg-retain: claimRef sau khi vá = []
  PV không còn claimRef -&gt; Available, PVC mới ghép được; dữ liệu cũ vẫn nằm trong /mnt/labflow-db (nhớ dọn nếu đổi chủ)

[Câu 5] Deployment 1 bản + PVC RWO: cập nhật dần và cập nhật kiểu Recreate
  strategy=RollingUpdate, request 600m, pod cũ ở w1 (giữ ổ RWO gắn vào w1; w1 còn 400m)
  mặc định maxSurge 25% làm tròn LÊN = 1, maxUnavailable 25% làm tròn XUỐNG = 0 =&gt; pod MỚI được tạo TRƯỚC khi pod cũ bị xoá
  scheduler đặt pod mới ở w2 (w1 không đủ chỗ cho hai pod)
  ổ RWO còn gắn ở w1, pod mới ở w2 -&gt; ContainerCreating, sự kiện FailedAttachVolume (Multi-Attach error) cho tới khi pod cũ chết
  strategy=Recreate, request 600m, pod cũ ở w1 (giữ ổ RWO gắn vào w1; w1 còn 400m)
  Recreate: pod cũ bị xoá HẾT trước, ổ được tháo, rồi pod mới mới được tạo
  pod mới ở w1, ổ gắn vào w1 sau khi đã tháo khỏi w1 -&gt; chạy được (đổi lại: có một khoảng dừng dịch vụ)

[Câu 6] Xin to PVC pgdata (đang 10Gi)
  lớp ssd-fixed, xin 20Gi -&gt; TỪ CHỐI: lớp ssd-fixed không có allowVolumeExpansion: true
  sau khi sửa lớp thành allowVolumeExpansion: true (trường này sửa được) -&gt; NHẬN: nới chính ổ cũ (không có PV mới), rồi kubelet nới hệ tệp; pod không bị tạo lại
  rồi xin 8Gi lại -&gt; TỪ CHỐI: 8Gi nhỏ hơn status.capacity 10Gi — không có chuyện thu nhỏ
  sửa thẳng spec.capacity của PV: tài liệu cảnh báo có thể làm hỏng quá trình tự động mở rộng — luôn sửa số ở PVC

[Câu 7] VolumeSnapshot đã tạo hôm qua, readyToUse chưa true
  ✓ CRD snapshot.storage.k8s.io
  ✗ snapshot-controller (đối tượng pgdata-truoc-migrate -&gt; tạo VolumeSnapshotContent)
    ^ chuỗi dừng ở đây: không ai chụp, VolumeSnapshotContent không xuất hiện, readyToUse không bao giờ true
  ✓ sidecar csi-snapshotter của driver (gọi driver chụp thật)
  ✓ lớp ebs-snap cùng driver với PVC nguồn (ebs.csi.aws.com)
  đối tượng VolumeSnapshot tồn tại ≠ có ảnh; bằng chứng duy nhất là status.readyToUse: true, rồi diễn tập khôi phục

[Câu 8] Hồ sơ qua kiểm chéo; hệ lưu trữ kho-luu-tru-a mất hẳn
  ổ nguồn: ổ pgdata ở kho-luu-tru-a -&gt; mất
  ✗ mất theo  VolumeSnapshot pgdata-truoc-migrate  (ở kho-luu-tru-a)
  ✓ còn  snapshot etcd (định nghĩa đối tượng)  (ở ngoai-cum)
  ✓ còn  pg_dump đêm  (ở kho-doi-tuong-b)
  kiểm tĩnh K01–K13 đọc TỆP, không đọc ổ: không thấy được chỗ nằm này; chỉ bản dump ngoài kho + diễn tập khôi phục mới trả lời được

Đọc lại các tệp .yaml bằng js-yaml:
  nodes.yaml: Node/w1, Node/w2
  q1-pod.yaml: Pod/pg
  q1-sc-pvc.yaml: StorageClass/lab-wffc, PersistentVolumeClaim/labflow-pg-data
  q2-pv-db.yaml: PersistentVolume/pv-pg-dong
  q2-sc-fast.yaml: StorageClass/fast
  q3-pvc.yaml: PersistentVolumeClaim/db-data
  q3-pvs.yaml: PersistentVolume/pv-a, PersistentVolume/pv-b, PersistentVolume/pv-c, PersistentVolume/pv-d, PersistentVolume/pv-e, PersistentVolume/pv-f
  q4-pv-released.yaml: PersistentVolume/pv-pg-retain
  q4-pvc-moi.yaml: PersistentVolumeClaim/pg-data
  q5-uploads-recreate.yaml: Deployment/uploads
  q5-uploads.yaml: PersistentVolumeClaim/uploads, Deployment/uploads
  q6-sc-pvc.yaml: StorageClass/ssd-fixed, StorageClass/ssd-expand, PersistentVolumeClaim/pgdata
  q7-cum.yaml: ghi-chú
  q7-snapshot.yaml: VolumeSnapshotClass/ebs-snap, VolumeSnapshot/pgdata-truoc-migrate
  q8-ban-sao.yaml: ghi-chú</div>
<p>Read it against the questions: the claim is Pending until a pod exists, then node w1 is chosen first and the claim is Bound (question 1); the edit of reclaimPolicy on the class is refused and only the patch of the PV works (question 2); pv-c at 20Gi wins among the two PVs that pass every gate (question 3); the Released PV keeps the old uid and the new claim has another (question 4); the default rolling update puts the new pod on w2 while the disk is attached to w1, and Recreate does not (question 5); growing is accepted only after the class allows it and never downwards (question 6); the chain stops at the missing snapshot-controller (question 7); and the snapshot in the same storage system is lost with the disk (question 8).</p>
<h3>With cuongthai.com: why one VPS needs none of this</h3>
<p>cuongthai.com runs PostgreSQL in Docker Compose on one VPS, and its data lives on the disk of that VPS: there is no claim, no class and no snapshot-controller to forget. The incident that matters here is real: the build cache once grew to 7.6 GB on the same disk as PostgreSQL, and on 18/08/2026 a deploy died with no space left on device while the disk had 1.8 GB left. On a cluster the same lesson is a separate claim from a separate class for the database. The day to change your mind: several teams that each need a disk without asking a person, or a customer who hosts its own cluster. I have no record of how the PostgreSQL of cuongthai.com is backed up, so write it down in your own words: where the copy lives, and when you last opened it.</p>
<h3>What an interviewer will ask</h3>
<ul>
<li>"My PVC is Pending. What do you check first?" (questions 1 and 3, intern level) Whether a pod uses it (a WaitForFirstConsumer class waits on purpose), then describe pvc for the class name and the events, then whether a PV passes the gates. Follow-up: why not just switch to Immediate. Common wrong answer: "reinstall the driver".</li>
<li>"What happens to the data when a developer deletes the PVC?" (questions 2 and 4, fresher) It depends on the policy that the PV carries: Delete removes the PV and the disk, Retain leaves the PV Released with the data. Follow-up: how do you change it for a PV that already exists. Common wrong answer: "edit the StorageClass".</li>
<li>"A rollout is stuck with a Multi-Attach error. Why, and what do you change?" (question 5, one to two years) A ReadWriteOnce disk is attached to one node at a time and the rolling update starts the new pod first; use Recreate or a StatefulSet, or storage that supports RWX. Follow-up: which event name tells you the attach step failed and not the mount. Common wrong answer: "change the access mode on the claim".</li>
<li>"How do you know a backup of a database on Kubernetes works?" (questions 7 and 8, three or more years) A restore rehearsal: a claim from the snapshot, a temporary PostgreSQL on it, a row count; plus a copy outside the storage system and an etcd snapshot for the object definitions. Common wrong answer: "readyToUse is true".</li>
</ul>
<h3>How it is done at work</h3>
<ul>
<li>Every class of the cluster is in Git with Retain written out for data that cannot be rebuilt; a pipeline runs the cross-checks of lab 9.4 before the apply, and a person checks the cluster after it.</li>
<li>An alert fires on Released PVs older than an agreed time and on claims near their size; a restore rehearsal of the database is on the calendar, and the result is written in the runbook.</li>
<li>Deleting a namespace or a PV goes through a change request, and the list of people who may create PVs is short; on a managed cluster (EKS, GKE, AKS) the control plane belongs to the provider, but classes, snapshots and rehearsals stay with the team.</li>
</ul>
<h3>Exam-style task (practice, not a real exam)</h3>
<p>About 6 minutes. Class fast, which the cluster provisioned without a reclaim policy, backs PVC data in namespace exam9; make the existing disk survive deletion of the PVC, then prove it. Solution, one command per step:</p>
<pre><code class="language-bash">kubectl -n exam9 get pvc data -o jsonpath='{.spec.volumeName}{"&#92;n"}'
PV=$(kubectl -n exam9 get pvc data -o jsonpath='{.spec.volumeName}')
kubectl patch pv "$PV" -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl get pv "$PV" -o jsonpath='{.spec.persistentVolumeReclaimPolicy}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first command prints the name of the bound PV (a dynamic name that starts with pvc-), the patch prints persistentvolume/&lt;name&gt; patched, and the last command prints Retain. After deleting the PVC, kubectl get pv should show the same PV with STATUS Released instead of gone. <strong>Done when:</strong> the last command prints Retain and the PV survives the deletion of the claim.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program.</li>
<li>On your cluster (lab 0.1), run kubectl get sc,pv,pvc -A and say, for each PV, which policy it carries and who would delete the disk.</li>
<li>Write the three lines about cuongthai.com described above, including the day you last restored a copy.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can say aloud why each wrong option of questions 2, 4 and 8 is wrong.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">WaitForFirstConsumer</span><span class="v">A binding mode: the disk is created only after a pod uses the claim and a node is chosen.</span></div>
<div class="kv"><span class="k">reclaimPolicy</span><span class="v">What happens to a PV when its claim is deleted; copied from the class when the PV is created.</span></div>
<div class="kv"><span class="k">Released</span><span class="v">The state of a Retain PV after its claim is gone: data kept, claimRef still set, not reusable yet.</span></div>
<div class="kv"><span class="k">claimRef</span><span class="v">The field of a PV that names the one claim it belongs to, including the uid.</span></div>
<div class="kv"><span class="k">Multi-Attach error</span><span class="v">A FailedAttachVolume event: a ReadWriteOnce disk is still attached to another node.</span></div>
<div class="kv"><span class="k">allowVolumeExpansion</span><span class="v">The class switch that lets claims grow; growing never goes down.</span></div>
<div class="kv"><span class="k">readyToUse</span><span class="v">The status field of a VolumeSnapshot that is true only when a picture really exists.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A Pending claim of a WaitForFirstConsumer class is correct until a pod uses it; ask whether a pod exists before touching the class.</li>
<li>The reclaim policy is fixed on the class and copied to the PV; to protect an existing disk, patch the PV.</li>
<li>A claim binds to the smallest PV that passes class, mode, capacity and claimRef, and it may receive more than it asked for.</li>
<li>A Released PV keeps its old claimRef: copy the data first, then clear claimRef or recreate the PV; never treat it as rubbish.</li>
<li>ReadWriteOnce means one node, so a rolling update can block on it; FailedAttachVolume points at the attach step.</li>
<li>Growing needs the class switch and a driver that can expand, never shrinks, and a snapshot is proved by readyToUse and a restore rehearsal.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Storage Classes</span><span class="lc-sub">The official page behind questions 1 and 2: binding modes, reclaim policy, and which fields are immutable.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes</span><span class="lc-sub">The official page behind questions 3 to 6: binding rules, Retain and Released, access modes and expansion.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📸</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshots</span><span class="lc-sub">The official page behind question 7: the CRDs, the snapshot-controller and the readyToUse status.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 9.2 Static PVs, access modes and reclaim policies</span><span class="lc-sub">The six gates and the Released PV behind questions 3 to 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · 9.4 Lab 9 and Milestone 9</span><span class="lc-sub">The thirteen static checks and the four measurements behind question 8.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 9 · Bài 9.5 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về lưu trữ nhìn từ phía quản trị</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 9: một PVC đợi pod đầu tiên và lớp mặc định (9.1), chính sách thu hồi không sửa được trên lớp (9.1 và 9.2), các cổng để một claim tìm được PV viết tay (9.2), một PV Released vẫn nhớ claim cũ (9.2), ổ ReadWriteOnce và cập nhật dần (9.2), mở rộng một claim (9.3), một snapshot chưa ai chụp (9.3) và giới hạn của phép kiểm tĩnh (9.4). Trả lời bằng trí nhớ trước, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu đắt nhất trong việc thật: câu 2 (chính sách không sửa được ở lớp, và một PV đang có không bao giờ đọc lại lớp) và câu 4 (một PV Released trông như rác mà lại là bản duy nhất của dữ liệu). Tám câu hỏi không cần cụm nào; chỉ phần thực hành ở cuối cần.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi nói được vì sao PVC của lớp WaitForFirstConsumer Pending khi chưa có pod, và scheduler làm gì trước tiên.</li>
<li>Tôi nói được trường nào của StorageClass không sửa được, và lệnh duy nhất đổi chính sách của một PV đã tồn tại.</li>
<li>Tôi kể được các cổng một claim đi qua để tìm PV viết tay và nói được PV nào thắng khi có nhiều cái cùng qua.</li>
<li>Tôi nói được claimRef của một PV Released giữ gì và thứ tự các bước an toàn trước khi dùng lại nó.</li>
<li>Tôi giải thích được vì sao ổ ReadWriteOnce chặn cập nhật dần, và tên sự kiện nào chỉ vào bước gắn ổ.</li>
<li>Tôi nói được điều gì phải đúng để claim to ra, vì sao nó không bao giờ nhỏ lại, và điều gì chứng minh snapshot thật sự tồn tại.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "đối tượng đã có nên thứ nó mô tả cũng đã có".</strong> Năm trong tám câu cùng một gốc: một claim Pending, một VolumeSnapshot, một dòng Retain trong tệp, một PV Released và một kết quả 13/13 đều mô tả một mong muốn hay một bản ghi, và không cái nào là ổ đĩa, tấm ảnh hay bản sao. Bằng chứng luôn nằm xa hơn một bước: pod làm claim thành Bound, PV bạn đã vá (chứ không phải lớp bạn đã sửa), status.readyToUse: true, một lần khôi phục mở được cơ sở dữ liệu. Nếu bất ngờ, đọc lại mục 6 của bài 9.1, mục 5 của bài 9.2 và mục 6 của bài 9.3.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">9.1</span><span class="lz-t">Bảng giá của kho</span><span class="lz-d">StorageClass, driver CSI, lớp mặc định và WaitForFirstConsumer; các trường không sửa được.</span></div>
<div class="lz-step"><span class="lz-k">9.2</span><span class="lz-t">Ổ đĩa viết tay</span><span class="lz-d">Sáu cổng giữa claim và PV, Retain và Released, chế độ truy cập, volume cục bộ.</span></div>
<div class="lz-step"><span class="lz-k">9.3</span><span class="lz-t">To ra và sao chép</span><span class="lz-d">allowVolumeExpansion, không thu nhỏ, chuỗi VolumeSnapshot, ba loại bản sao.</span></div>
<div class="lz-step"><span class="lz-k">9.4</span><span class="lz-t">Lab</span><span class="lz-d">Mười ba phép kiểm tĩnh, bốn phép đo trên cụm, và khoảng cách giữa hai bên.</span></div>
</div>
<h3>Tự kiểm tám câu bằng chương trình</h3>
<p>Cả tám câu kiểm được bằng một chương trình nhỏ thay vì tin lời giải thích. Nó đọc chính các tệp YAML của đề (các lớp, các claim, sáu PV, một Deployment, một snapshot và danh sách các bản sao trong chay/cka-9-5-quiz/) rồi áp quy tắc của các trang tài liệu chính thức. Đây là mô phỏng: không có etcd, không có driver CSI và không có ổ đĩa, nó chỉ quyết định ghép hay chờ, nhận hay từ chối, còn hay mất. Có hai dòng bên trong là thật: kubectl patch --local, chạy bằng kubectl client v1.34.1 ở máy soạn, vá lên một tệp và không cần cụm. Giá trị uid ở câu 4 do bài tự đặt (uid thật do apiserver sinh ra). Chạy trên máy soạn (macOS arm64, Node 26.8.1); các kết luận là kết quả của quy tắc nên máy bạn in giống hệt.</p>
<pre><code class="language-bash">node chay/cka-9-5-quiz/01-kiem-de.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: storage-classes (volumeBindingMode, reclaimPolicy, trường bất biến), persistent-volumes (ghép PVC–PV, Retain/Released, access modes, mở rộng), volume-snapshots (CRD, snapshot-controller, readyToUse), deployment (maxSurge/maxUnavailable). Không có etcd, không có driver CSI, không có đĩa thật.

[Câu 1] PVC + lớp WaitForFirstConsumer: trước và sau khi có pod
  lớp lab-wffc: volumeBindingMode=WaitForFirstConsumer, reclaimPolicy=Retain
  chưa có pod: PVC labflow-pg-data -&gt; Pending (đợi pod đầu tiên dùng nó — đây là trạng thái ĐÚNG, không phải lỗi)
  có pod pg (request 500m): scheduler chọn node w1 TRƯỚC
  rồi ổ được tạo ở đúng node đó, PV mang nodeAffinity kubernetes.io/hostname=w1 -&gt; PVC Bound

[Câu 2] Lớp không ghi reclaimPolicy; muốn bảo vệ PV đang giữ dữ liệu
  lớp fast: reclaimPolicy ghi trong tệp = (không ghi) =&gt; mặc định Delete
  PV pv-pg-dong (sinh từ lớp đó) đang mang persistentVolumeReclaimPolicy=Delete
  (a) kubectl edit sc fast, thêm reclaimPolicy: Retain -&gt; TỪ CHỐI: reclaimPolicy là trường bất biến của StorageClass
  (b) xoá rồi tạo lại lớp fast với Retain -&gt; PV pv-pg-dong vẫn là Delete (PV giữ chính sách của lúc nó ra đời, không đọc lại lớp)
  (c) vá thẳng PV -&gt; đổi được; lệnh dưới là kubectl client thật (--local, vá lên tệp, không cần cụm):
  pv-pg-dong -&gt; Retain

[Câu 3] PVC db-data xin 15Gi RWO lớp local-ssd; sáu PV tạo tay
  pv-a 10Gi  ✗ cổng 4 (dung lượng): 10Gi &lt; 15Gi
  pv-b 16Gi  ✗ cổng 3 (accessModes): có ReadOnlyMany, thiếu ReadWriteOnce
  pv-c 20Gi  ✓ qua hết các cổng
  pv-d 50Gi  ✓ qua hết các cổng
  pv-e 18Gi  ✗ cổng 1 (class): "local-sdd" khác "local-ssd"
  pv-f 17Gi  ✗ cổng 5 (claimRef): đã dành cho labflow-data/khac
  ứng viên: pv-c(20Gi), pv-d(50Gi) -&gt; chọn PV NHỎ NHẤT đủ dùng: pv-c (20Gi)

[Câu 4] PV Retain đã Released; dev tạo lại PVC cùng tên
  PV pv-pg-retain: claimRef = labflow-data/pg-data (uid uid-cua-pvc-cu), chính sách Retain
  PVC mới labflow-data/pg-data mang uid uid-cua-pvc-moi: tên trùng nhưng uid KHÁC -&gt; PV không nhận; PVC mới Pending
  sau bước an toàn (chép/snapshot dữ liệu trước!), kubectl patch --local thật: pv-pg-retain: claimRef sau khi vá = []
  PV không còn claimRef -&gt; Available, PVC mới ghép được; dữ liệu cũ vẫn nằm trong /mnt/labflow-db (nhớ dọn nếu đổi chủ)

[Câu 5] Deployment 1 bản + PVC RWO: cập nhật dần và cập nhật kiểu Recreate
  strategy=RollingUpdate, request 600m, pod cũ ở w1 (giữ ổ RWO gắn vào w1; w1 còn 400m)
  mặc định maxSurge 25% làm tròn LÊN = 1, maxUnavailable 25% làm tròn XUỐNG = 0 =&gt; pod MỚI được tạo TRƯỚC khi pod cũ bị xoá
  scheduler đặt pod mới ở w2 (w1 không đủ chỗ cho hai pod)
  ổ RWO còn gắn ở w1, pod mới ở w2 -&gt; ContainerCreating, sự kiện FailedAttachVolume (Multi-Attach error) cho tới khi pod cũ chết
  strategy=Recreate, request 600m, pod cũ ở w1 (giữ ổ RWO gắn vào w1; w1 còn 400m)
  Recreate: pod cũ bị xoá HẾT trước, ổ được tháo, rồi pod mới mới được tạo
  pod mới ở w1, ổ gắn vào w1 sau khi đã tháo khỏi w1 -&gt; chạy được (đổi lại: có một khoảng dừng dịch vụ)

[Câu 6] Xin to PVC pgdata (đang 10Gi)
  lớp ssd-fixed, xin 20Gi -&gt; TỪ CHỐI: lớp ssd-fixed không có allowVolumeExpansion: true
  sau khi sửa lớp thành allowVolumeExpansion: true (trường này sửa được) -&gt; NHẬN: nới chính ổ cũ (không có PV mới), rồi kubelet nới hệ tệp; pod không bị tạo lại
  rồi xin 8Gi lại -&gt; TỪ CHỐI: 8Gi nhỏ hơn status.capacity 10Gi — không có chuyện thu nhỏ
  sửa thẳng spec.capacity của PV: tài liệu cảnh báo có thể làm hỏng quá trình tự động mở rộng — luôn sửa số ở PVC

[Câu 7] VolumeSnapshot đã tạo hôm qua, readyToUse chưa true
  ✓ CRD snapshot.storage.k8s.io
  ✗ snapshot-controller (đối tượng pgdata-truoc-migrate -&gt; tạo VolumeSnapshotContent)
    ^ chuỗi dừng ở đây: không ai chụp, VolumeSnapshotContent không xuất hiện, readyToUse không bao giờ true
  ✓ sidecar csi-snapshotter của driver (gọi driver chụp thật)
  ✓ lớp ebs-snap cùng driver với PVC nguồn (ebs.csi.aws.com)
  đối tượng VolumeSnapshot tồn tại ≠ có ảnh; bằng chứng duy nhất là status.readyToUse: true, rồi diễn tập khôi phục

[Câu 8] Hồ sơ qua kiểm chéo; hệ lưu trữ kho-luu-tru-a mất hẳn
  ổ nguồn: ổ pgdata ở kho-luu-tru-a -&gt; mất
  ✗ mất theo  VolumeSnapshot pgdata-truoc-migrate  (ở kho-luu-tru-a)
  ✓ còn  snapshot etcd (định nghĩa đối tượng)  (ở ngoai-cum)
  ✓ còn  pg_dump đêm  (ở kho-doi-tuong-b)
  kiểm tĩnh K01–K13 đọc TỆP, không đọc ổ: không thấy được chỗ nằm này; chỉ bản dump ngoài kho + diễn tập khôi phục mới trả lời được

Đọc lại các tệp .yaml bằng js-yaml:
  nodes.yaml: Node/w1, Node/w2
  q1-pod.yaml: Pod/pg
  q1-sc-pvc.yaml: StorageClass/lab-wffc, PersistentVolumeClaim/labflow-pg-data
  q2-pv-db.yaml: PersistentVolume/pv-pg-dong
  q2-sc-fast.yaml: StorageClass/fast
  q3-pvc.yaml: PersistentVolumeClaim/db-data
  q3-pvs.yaml: PersistentVolume/pv-a, PersistentVolume/pv-b, PersistentVolume/pv-c, PersistentVolume/pv-d, PersistentVolume/pv-e, PersistentVolume/pv-f
  q4-pv-released.yaml: PersistentVolume/pv-pg-retain
  q4-pvc-moi.yaml: PersistentVolumeClaim/pg-data
  q5-uploads-recreate.yaml: Deployment/uploads
  q5-uploads.yaml: PersistentVolumeClaim/uploads, Deployment/uploads
  q6-sc-pvc.yaml: StorageClass/ssd-fixed, StorageClass/ssd-expand, PersistentVolumeClaim/pgdata
  q7-cum.yaml: ghi-chú
  q7-snapshot.yaml: VolumeSnapshotClass/ebs-snap, VolumeSnapshot/pgdata-truoc-migrate
  q8-ban-sao.yaml: ghi-chú</div>
<p>Đối chiếu với đề: claim Pending cho tới khi có pod, rồi node w1 được chọn trước và claim thành Bound (câu 1); phép sửa reclaimPolicy trên lớp bị từ chối và chỉ vá PV mới được (câu 2); pv-c 20Gi thắng trong hai PV qua hết các cổng (câu 3); PV Released giữ uid cũ còn claim mới có uid khác (câu 4); cập nhật dần mặc định đặt pod mới ở w2 trong khi ổ gắn ở w1, còn Recreate thì không (câu 5); to ra chỉ được nhận sau khi lớp cho phép và không bao giờ đi xuống (câu 6); chuỗi dừng ở snapshot-controller còn thiếu (câu 7); và snapshot nằm cùng hệ lưu trữ mất theo ổ (câu 8).</p>
<h3>Với cuongthai.com: vì sao một VPS không cần những thứ này</h3>
<p>cuongthai.com chạy PostgreSQL trong Docker Compose trên một VPS, và dữ liệu nằm trên đĩa của chính VPS đó: không có claim, không có lớp, không có snapshot-controller nào để quên. Sự cố đáng nhớ ở đây có thật: cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL, và ngày 18/08/2026 một lần deploy chết vì no space left on device khi đĩa chỉ còn 1,8 GB. Trên cụm, cùng bài học đó thành một claim riêng của một lớp riêng cho cơ sở dữ liệu. Ngày bạn đổi ý: nhiều đội cùng cần ổ đĩa mà không muốn xin một người, hoặc một khách hàng tự host cụm. Tôi không có tư liệu về cách PostgreSQL của cuongthai.com được sao lưu, nên hãy tự viết ra bằng lời của bạn: bản sao nằm ở đâu, và lần cuối bạn mở nó là khi nào.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li>"PVC của tôi đang Pending. Bạn kiểm gì trước?" (câu 1 và 3, cấp intern) Có pod nào dùng nó chưa (lớp WaitForFirstConsumer chờ có chủ ý), rồi describe pvc để xem tên lớp và sự kiện, rồi xem có PV nào qua các cổng không. Câu đào sâu: vì sao không đổi luôn sang Immediate. Lỗi hay gặp: "cài lại driver".</li>
<li>"Dev xoá PVC thì dữ liệu ra sao?" (câu 2 và 4, fresher) Tuỳ chính sách mà PV đang mang: Delete xoá PV và ổ, Retain để PV ở Released cùng dữ liệu. Câu đào sâu: đổi thế nào cho một PV đã tồn tại. Lỗi hay gặp: "sửa StorageClass".</li>
<li>"Rollout kẹt với lỗi Multi-Attach. Vì sao, và bạn đổi gì?" (câu 5, một đến hai năm) Ổ ReadWriteOnce gắn một node mỗi lúc và cập nhật dần tạo pod mới trước; dùng Recreate hoặc StatefulSet, hoặc lưu trữ có RWX. Câu đào sâu: tên sự kiện nào cho biết hỏng ở bước gắn chứ không phải bước mount. Lỗi hay gặp: "đổi chế độ truy cập trên claim".</li>
<li>"Làm sao biết bản sao lưu cơ sở dữ liệu trên Kubernetes dùng được?" (câu 7 và 8, từ ba năm) Một lần diễn tập khôi phục: claim dựng từ snapshot, một PostgreSQL tạm trên đó, đếm dòng; cộng một bản sao nằm ngoài hệ lưu trữ và một snapshot etcd cho định nghĩa đối tượng. Lỗi hay gặp: "readyToUse là true".</li>
</ul>
<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Mọi lớp của cụm nằm trong Git, ghi rõ Retain cho dữ liệu không dựng lại được; pipeline chạy các phép kiểm chéo của lab 9.4 trước khi áp, và một người kiểm cụm sau khi áp.</li>
<li>Có cảnh báo cho PV Released quá thời hạn đã thoả thuận và cho claim sắp đầy; buổi diễn tập khôi phục cơ sở dữ liệu nằm trong lịch, và kết quả được ghi vào runbook.</li>
<li>Xoá namespace hay xoá PV đi qua change request, danh sách người được tạo PV ngắn; trên cụm managed (EKS, GKE, AKS) control plane là của nhà cung cấp, nhưng các lớp, snapshot và buổi diễn tập vẫn là việc của đội.</li>
</ul>
<h3>Tác vụ kiểu đề thi (bài luyện, không phải đề thật)</h3>
<p>Khoảng 6 phút. Lớp fast, được cụm cấp phát mà không có chính sách thu hồi, đứng sau PVC data trong namespace exam9; hãy làm cho ổ đang có sống sót khi PVC bị xoá, rồi chứng minh. Lời giải, mỗi bước một lệnh:</p>
<pre><code class="language-bash">kubectl -n exam9 get pvc data -o jsonpath='{.spec.volumeName}{"&#92;n"}'
PV=$(kubectl -n exam9 get pvc data -o jsonpath='{.spec.volumeName}')
kubectl patch pv "$PV" -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl get pv "$PV" -o jsonpath='{.spec.persistentVolumeReclaimPolicy}{"&#92;n"}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh đầu in tên PV đã bind (tên động bắt đầu bằng pvc-), lệnh patch in persistentvolume/&lt;tên&gt; patched, và lệnh cuối in Retain. Sau khi xoá PVC, kubectl get pv phải còn đúng PV đó với STATUS Released thay vì biến mất. <strong>Đạt khi:</strong> lệnh cuối in Retain và PV còn sau khi claim bị xoá.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó.</li>
<li>Trên cụm của bạn (lab 0.1), chạy kubectl get sc,pv,pvc -A và nói, với từng PV, nó mang chính sách nào và ai sẽ xoá ổ đĩa.</li>
<li>Viết ba dòng về cuongthai.com như mô tả ở trên, kể cả lần cuối bạn khôi phục một bản sao.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và nói thành lời được vì sao từng phương án sai của câu 2, 4 và 8 là sai.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">WaitForFirstConsumer (đợi consumer đầu tiên)</span><span class="v">Một chế độ bind: ổ chỉ được tạo sau khi có pod dùng claim và đã chọn được node.</span></div>
<div class="kv"><span class="k">reclaimPolicy (chính sách thu hồi)</span><span class="v">Điều xảy ra với PV khi claim bị xoá; được chép từ lớp lúc PV ra đời.</span></div>
<div class="kv"><span class="k">Released (đã nhả)</span><span class="v">Trạng thái của PV Retain sau khi claim biến mất: dữ liệu còn, claimRef còn, chưa dùng lại được.</span></div>
<div class="kv"><span class="k">claimRef (tham chiếu claim)</span><span class="v">Trường của PV nêu tên claim duy nhất nó thuộc về, kể cả uid.</span></div>
<div class="kv"><span class="k">Multi-Attach error (lỗi gắn nhiều nơi)</span><span class="v">Sự kiện FailedAttachVolume: ổ ReadWriteOnce vẫn đang gắn ở một node khác.</span></div>
<div class="kv"><span class="k">allowVolumeExpansion (cho phép mở rộng)</span><span class="v">Công tắc của lớp cho claim to ra; to ra không bao giờ đi xuống.</span></div>
<div class="kv"><span class="k">readyToUse (sẵn sàng dùng)</span><span class="v">Trường status của VolumeSnapshot, chỉ true khi tấm ảnh thật sự tồn tại.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Claim của lớp WaitForFirstConsumer Pending là đúng cho tới khi có pod dùng nó; hãy hỏi có pod chưa trước khi đụng tới lớp.</li>
<li>Chính sách thu hồi cố định ở lớp và được chép sang PV; muốn bảo vệ ổ đang có thì vá PV.</li>
<li>Claim ghép với PV nhỏ nhất qua được class, chế độ, dung lượng và claimRef, và có thể nhận nhiều hơn mức đã xin.</li>
<li>PV Released giữ claimRef cũ: chép dữ liệu trước, rồi xoá claimRef hoặc tạo lại PV; đừng coi nó là rác.</li>
<li>ReadWriteOnce nghĩa là một node, nên cập nhật dần có thể kẹt vì nó; FailedAttachVolume chỉ vào bước gắn ổ.</li>
<li>To ra cần công tắc của lớp và driver biết mở rộng, không bao giờ nhỏ lại, và snapshot được chứng minh bằng readyToUse cùng một lần diễn tập khôi phục.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Storage Classes</span><span class="lc-sub">Trang chính thức đằng sau câu 1 và 2: chế độ bind, chính sách thu hồi và các trường bất biến.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes</span><span class="lc-sub">Trang chính thức đằng sau câu 3 đến 6: quy tắc ghép, Retain và Released, chế độ truy cập và mở rộng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">
  <span class="lc-ico">📸</span>
  <span class="lc-body"><span class="lc-title">Volume Snapshots</span><span class="lc-sub">Trang chính thức đằng sau câu 7: các CRD, snapshot-controller và trường readyToUse.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-2-pv-thu-cong" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 9.2 PV tạo tay, chế độ truy cập và chính sách thu hồi</span><span class="lc-sub">Sáu cổng và PV Released đứng sau câu 3 đến 5.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-9-4-lab" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · 9.4 Lab 9 và Mốc dự án 9</span><span class="lc-sub">Mười ba phép kiểm tĩnh và bốn phép đo trên cụm, đứng sau câu 8.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "You built a kubeadm cluster, installed local-path-provisioner and created StorageClass lab-wffc with volumeBindingMode: WaitForFirstConsumer. Two minutes after you created PVC labflow-pg-data on it, kubectl get pvc still says Pending, describe pvc shows an event about waiting for the first consumer, and no pod uses the PVC yet. A colleague wants to switch the class to Immediate. What is right?|||Bạn dựng cụm kubeadm, cài local-path-provisioner và tạo StorageClass lab-wffc với volumeBindingMode: WaitForFirstConsumer. Hai phút sau khi tạo PVC labflow-pg-data thuộc lớp đó, kubectl get pvc vẫn báo Pending, describe pvc có sự kiện nói đang đợi consumer đầu tiên, và chưa pod nào dùng PVC. Đồng nghiệp muốn đổi lớp sang Immediate. Điều nào đúng?",
            "options": [
              "Delete the class and create it again with Immediate, because Pending after two minutes means the provisioner is broken|||Xoá lớp rồi tạo lại với Immediate, vì PVC còn Pending sau hai phút nghĩa là provisioner đã hỏng",
              "Install a second CSI driver, because the first one did not answer the request for the disk|||Cài thêm một driver CSI thứ hai, vì driver đầu không đáp lại yêu cầu cấp ổ",
              "Nothing is broken: create the pod that uses the PVC; a node is picked, the disk is made there and the PVC turns Bound|||Không có gì hỏng: hãy tạo pod dùng PVC; node được chọn, ổ được tạo ở đó và PVC chuyển Bound",
              "Edit the PVC and set storageClassName to an empty string, so that it binds at once without a pod|||Sửa PVC và đặt storageClassName thành chuỗi rỗng, để nó bind ngay mà không cần pod"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. With WaitForFirstConsumer the disk is created only after a pod uses the PVC and the scheduler has chosen a node, so Pending with no pod is the correct state, not an error (the program prints Pending first, then node w1 chosen, then Bound). A is the tempting one: Immediate would create the disk before anyone knows where the pod will run, which is exactly the trap this mode avoids for zone-bound disks, and volumeBindingMode of an existing class cannot be edited anyway. B treats a waiting state as a fault. D fails twice: most of a PVC spec cannot be edited after creation, and an empty class means \"no dynamic provisioning\". Ask first \"does any pod use this PVC?\" (lesson 9.1, sections 5 and 6).|||VI: C đúng. Với WaitForFirstConsumer, ổ chỉ được tạo sau khi có pod dùng PVC và scheduler đã chọn node, nên Pending khi chưa có pod là trạng thái ĐÚNG chứ không phải lỗi (chương trình in Pending trước, rồi node w1 được chọn, rồi Bound). A là phương án hấp dẫn nhất: Immediate tạo ổ trước khi ai biết pod chạy ở đâu, đúng cái bẫy mà chế độ này tránh cho ổ gắn theo vùng, và volumeBindingMode của lớp đang có vốn không sửa được. B coi một trạng thái chờ là hỏng. D sai hai lần: phần lớn spec của PVC không sửa được sau khi tạo, và class rỗng nghĩa là \"không cấp phát động\". Hãy hỏi trước: \"có pod nào dùng PVC này chưa?\" (bài 9.1, mục 5 và 6)."
          },
          {
            "question": "StorageClass fast has no reclaimPolicy line, so the PV that holds the PostgreSQL data of the pg-data claim carries Delete. You want that existing disk to survive a deleted PVC. Which action works?|||StorageClass fast không có dòng reclaimPolicy, nên PV chứa dữ liệu PostgreSQL của claim pg-data mang chính sách Delete. Bạn muốn ổ đang có sống sót khi PVC bị xoá. Hành động nào có tác dụng?",
            "options": [
              "Run kubectl patch pv on that PV and set persistentVolumeReclaimPolicy to Retain|||Chạy kubectl patch pv trên đúng PV đó và đặt persistentVolumeReclaimPolicy thành Retain",
              "Run kubectl edit sc fast and add reclaimPolicy: Retain, which updates every PV of the class|||Chạy kubectl edit sc fast và thêm reclaimPolicy: Retain, việc này cập nhật mọi PV của lớp",
              "Run kubectl patch pvc pg-data and set persistentVolumeReclaimPolicy there, because the claim owns the policy|||Chạy kubectl patch pvc pg-data và đặt persistentVolumeReclaimPolicy ở đó, vì claim mới là nơi giữ chính sách",
              "Delete class fast and create it again with Retain; the existing PVs switch to the new policy by themselves|||Xoá lớp fast rồi tạo lại với Retain; các PV đang có tự chuyển sang chính sách mới"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. A dynamically created PV inherits the policy of its class at the moment it is made, and from then on the policy lives on the PV, so the only way to protect an existing disk is to patch that PV (the real kubectl run in the program prints Retain for pv-pg-dong). B is the tempting one: reclaimPolicy is immutable on a StorageClass, so the apiserver refuses the edit, and even an accepted edit would not reach existing PVs. D is wrong for the same reason: a PV does not read its class again. C is wrong because the field belongs to the PV, not to the claim. Do it before the first deletion, not after (lesson 9.1, section 2; lesson 9.2, section 5).|||VI: A đúng. PV tạo động kế thừa chính sách của lớp vào lúc nó ra đời, rồi từ đó chính sách nằm trên PV, nên cách duy nhất để bảo vệ ổ đang có là vá chính PV đó (lệnh kubectl thật trong chương trình in Retain cho pv-pg-dong). B là phương án hấp dẫn nhất: reclaimPolicy là trường bất biến của StorageClass nên apiserver từ chối phép sửa, và dù được nhận thì cũng không chạm tới các PV đang có. D sai cùng lý do: PV không đọc lại lớp của nó. C sai vì trường đó thuộc PV chứ không thuộc claim. Hãy làm trước lần xoá đầu tiên, đừng đợi sau (bài 9.1, mục 2; bài 9.2, mục 5)."
          },
          {
            "question": "PVC db-data asks for 15Gi, ReadWriteOnce, class local-ssd. Six hand-made PVs exist: pv-a 10Gi RWO local-ssd; pv-b 16Gi ReadOnlyMany local-ssd; pv-c 20Gi RWO local-ssd; pv-d 50Gi RWO local-ssd; pv-e 18Gi RWO class local-sdd; pv-f 17Gi RWO local-ssd with a claimRef to another claim. Which PV does the claim bind to?|||PVC db-data xin 15Gi, ReadWriteOnce, lớp local-ssd. Có sáu PV tạo tay: pv-a 10Gi RWO local-ssd; pv-b 16Gi ReadOnlyMany local-ssd; pv-c 20Gi RWO local-ssd; pv-d 50Gi RWO local-ssd; pv-e 18Gi RWO lớp local-sdd; pv-f 17Gi RWO local-ssd có claimRef tới claim khác. PVC ghép với PV nào?",
            "options": [
              "pv-e (18Gi), because its size is the closest one above the requested 15Gi|||pv-e (18Gi), vì kích thước của nó gần nhất phía trên mức 15Gi đã xin",
              "pv-d (50Gi), because the largest PV is always chosen|||pv-d (50Gi), vì PV lớn nhất luôn được chọn",
              "None: it stays Pending because no PV has exactly 15Gi|||Không PV nào: nó Pending vì không PV nào đúng 15Gi",
              "pv-c (20Gi), because it is the smallest PV that passes every gate|||pv-c (20Gi), vì nó là PV nhỏ nhất qua được mọi cổng"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The program removes pv-a (too small), pv-b (it has ReadOnlyMany, not ReadWriteOnce), pv-e (a typo in the class name makes it a different class) and pv-f (reserved by a claimRef for another claim); pv-c and pv-d pass every gate, and the binder picks the smallest sufficient one, so the claim gets 20Gi, not 15Gi. A is the tempting one: pv-e looks closest, but a class that differs by one letter never matches. B and C invent rules: the largest is not preferred, and a claim may receive a larger PV than it asked for (lesson 9.2, sections 3 and 4).|||VI: D đúng. Chương trình loại pv-a (quá nhỏ), pv-b (có ReadOnlyMany chứ không có ReadWriteOnce), pv-e (gõ sai một chữ ở tên lớp nên thành lớp khác) và pv-f (đã dành cho claim khác bằng claimRef); pv-c và pv-d qua hết các cổng, bộ ghép chọn cái nhỏ nhất đủ dùng, nên claim nhận 20Gi chứ không phải 15Gi. pv-e là phương án hấp dẫn nhất: kích thước trông gần nhất, nhưng một lớp khác một chữ thì không bao giờ khớp. B và C bịa quy tắc: không ưu tiên PV lớn nhất, và claim được phép nhận PV lớn hơn mức đã xin (bài 9.2, mục 3 và 4)."
          },
          {
            "question": "PV pv-pg-retain (Retain) shows Released after a developer deleted PVC pg-data. The developer recreated a PVC with the same name and namespace; it stays Pending. A colleague proposes kubectl delete pv \"to clean up\". What is the safe reading and the next step?|||PV pv-pg-retain (Retain) hiện Released sau khi dev xoá PVC pg-data. Dev tạo lại một PVC cùng tên, cùng namespace; nó cứ Pending. Một đồng nghiệp đề nghị kubectl delete pv \"cho sạch\". Cách hiểu an toàn và bước tiếp theo là gì?",
            "options": [
              "The new PVC binds by itself within a minute, because the PV still remembers the name pg-data|||PVC mới tự ghép trong vòng một phút, vì PV vẫn nhớ cái tên pg-data",
              "Not rubbish: claimRef still points at the old claim. Copy or snapshot the data, then clear claimRef to make it Available|||Không phải rác: claimRef vẫn trỏ claim cũ. Chép hoặc snapshot dữ liệu, rồi xoá claimRef để PV về Available",
              "Edit the new PVC and set storageClassName to the class of the PV, since the spec of a claim can be changed at any time|||Sửa PVC mới và đặt storageClassName thành lớp của PV, vì spec của một claim sửa được bất cứ lúc nào",
              "Patch the PV to Delete so that the cluster cleans it up and creates a fresh PV for the new claim|||Vá PV sang Delete để cụm tự dọn và tạo một PV mới cho claim mới"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. A Released PV still carries the claimRef of the old claim, including its uid, and a new claim with the same name has a different uid, so the PV does not take it (the program prints the two uids and the verdict). Released means \"somebody must read the old data before deciding\", not \"rubbish\": copy or snapshot first, then clear claimRef (the real kubectl patch --local in the program prints an empty claimRef) or follow the documented way of deleting the PV and recreating it from the same disk definition. A is the tempting one because the names match, but the binding looks at the claim itself. C is wrong because most of a PVC spec is immutable after creation. D would turn a protected disk into a deleted one (lesson 9.2, section 5, and the pitfall of lab 9.4).|||VI: B đúng. PV Released vẫn mang claimRef của claim cũ, kể cả uid, còn claim mới cùng tên có uid khác, nên PV không nhận nó (chương trình in hai uid và kết luận). Released nghĩa là \"phải có người đọc dữ liệu cũ trước khi quyết định\", không phải \"rác\": chép hoặc snapshot trước, rồi xoá claimRef (kubectl patch --local thật trong chương trình in claimRef rỗng) hoặc đi theo cách tài liệu nêu là xoá PV rồi tạo lại từ cùng định nghĩa ổ. A hấp dẫn vì hai tên trùng nhau, nhưng việc ghép nhìn vào chính claim. C sai vì phần lớn spec của PVC bất biến sau khi tạo. D biến một ổ đang được bảo vệ thành ổ bị xoá (bài 9.2, mục 5, và cái bẫy của lab 9.4)."
          },
          {
            "question": "Deployment uploads (1 replica, default strategy) mounts a ReadWriteOnce PVC on a cloud disk. During a rollout the new pod sits in ContainerCreating on node w2, and its events show FailedAttachVolume with a Multi-Attach error; the old pod still runs on w1. What explains it, and what fixes it?|||Deployment uploads (1 bản, strategy mặc định) mount một PVC ReadWriteOnce trên đĩa đám mây. Trong lúc rollout, pod mới nằm ở ContainerCreating trên node w2 và sự kiện của nó có FailedAttachVolume kèm lỗi Multi-Attach; pod cũ vẫn chạy trên w1. Điều gì giải thích, và sửa thế nào?",
            "options": [
              "The node half of the CSI driver on w2 has crashed, so the disk cannot be attached there; restart that DaemonSet and the mount works again|||Nửa node của driver CSI trên w2 đã chết nên ổ không gắn vào đó được; khởi động lại DaemonSet đó là mount chạy",
              "RWO means one node at a time, but the rolling update starts the new pod while the disk is still attached to w1; use strategy Recreate|||RWO là mỗi lúc một node, mà cập nhật dần tạo pod mới khi ổ còn gắn ở w1; hãy dùng strategy Recreate",
              "Edit the PVC and change accessModes to ReadWriteMany so that both pods may write at once|||Sửa PVC và đổi accessModes thành ReadWriteMany để cả hai pod cùng ghi được",
              "The disk is full; expand the PVC and the attach error goes away|||Ổ đã đầy; mở rộng PVC là lỗi gắn ổ hết"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. maxSurge 25% rounds up to 1 and maxUnavailable 25% rounds down to 0, so the new pod is created first; w1 has no room for a second 600m pod, so it lands on w2 while the RWO disk is still attached to w1, and the attach fails until the old pod is gone (the program shows both strategies). Recreate stops the old pod first, at the price of a short outage. A is the tempting one: a broken node half gives FailedMount (\"not found in the list of registered CSI drivers\"), while FailedAttachVolume is the attach step of the controller half. C fails because the accessModes of a claim cannot be edited and the driver may not offer RWX. D mixes up size and attachment (lesson 9.2, section 6, and lesson 9.1, section 4).|||VI: B đúng. maxSurge 25% làm tròn lên thành 1 và maxUnavailable 25% làm tròn xuống thành 0, nên pod mới được tạo trước; w1 không còn chỗ cho pod 600m thứ hai nên nó rơi vào w2 trong khi ổ RWO còn gắn ở w1, và việc gắn thất bại cho tới khi pod cũ biến mất (chương trình cho thấy cả hai strategy). Recreate dừng pod cũ trước, đổi lại một lúc ngừng dịch vụ ngắn. A hấp dẫn nhất: nửa node hỏng cho FailedMount (\"not found in the list of registered CSI drivers\"), còn FailedAttachVolume là bước gắn của nửa controller. C sai vì accessModes của claim không sửa được và driver có thể không có RWX. D lẫn dung lượng với việc gắn ổ (bài 9.2, mục 6, và bài 9.1, mục 4)."
          },
          {
            "question": "PVC pgdata (10Gi, class ssd-fixed) is almost full. A developer edits the PVC to 20Gi and the apiserver refuses. Class ssd-fixed has no allowVolumeExpansion line. What do you do?|||PVC pgdata (10Gi, lớp ssd-fixed) gần đầy. Dev sửa PVC lên 20Gi và apiserver từ chối. Lớp ssd-fixed không có dòng allowVolumeExpansion. Bạn làm gì?",
            "options": [
              "Edit spec.capacity.storage of the PV to 20Gi, because the claim always follows the size written on its volume|||Sửa spec.capacity.storage của PV thành 20Gi, vì claim luôn đi theo kích thước ghi trên volume của nó",
              "Delete the pod first; once nothing mounts the disk the size can be changed|||Xoá pod trước; khi không ai mount ổ nữa thì đổi được kích thước",
              "Take a VolumeSnapshot first; a snapshot is the permission to grow a claim|||Chụp một VolumeSnapshot trước; snapshot là giấy phép để claim to ra",
              "Set allowVolumeExpansion: true on the class, check that the driver can expand, then raise the PVC to 20Gi|||Đặt allowVolumeExpansion: true trên lớp, kiểm driver có mở rộng được không, rồi nâng PVC lên 20Gi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right. The switch lives on the StorageClass, it is one of the few fields of a class that can be edited, and the driver must also know how to expand; after that the same disk is grown (no new PV) and kubelet grows the file system while the pod keeps running (the program prints refused, accepted, then refused again for 8Gi because a claim never shrinks). A is the tempting one: the documentation warns that editing the PV size directly can break the automatic expansion; always edit the PVC. B is wrong because online expansion does not need the pod to stop, and C invents a permission that does not exist (lesson 9.3, sections 2 and 3).|||VI: D đúng. Công tắc nằm ở StorageClass, là một trong vài trường của lớp sửa được, và driver cũng phải biết mở rộng; sau đó chính ổ cũ được nới (không có PV mới) và kubelet nới hệ tệp trong lúc pod vẫn chạy (chương trình in từ chối, nhận, rồi lại từ chối với 8Gi vì claim không bao giờ thu nhỏ). A là phương án hấp dẫn nhất: tài liệu cảnh báo sửa thẳng kích thước PV có thể làm hỏng việc tự mở rộng; luôn sửa ở PVC. B sai vì mở rộng khi đang chạy không cần dừng pod, còn C bịa ra một thứ giấy phép không tồn tại (bài 9.3, mục 2 và 3)."
          },
          {
            "question": "Yesterday you created VolumeSnapshot pgdata-truoc-migrate. Tonight is the migration. kubectl get volumesnapshotcontent returns nothing, status.readyToUse is not true, and kubectl get pods -A shows no snapshot-controller, although the snapshot CRDs exist and the driver has the csi-snapshotter sidecar. What is the state of your backup?|||Hôm qua bạn tạo VolumeSnapshot pgdata-truoc-migrate. Tối nay là buổi migrate. kubectl get volumesnapshotcontent không trả gì, status.readyToUse không phải true, và kubectl get pods -A không có snapshot-controller, dù các CRD snapshot đã có và driver có sidecar csi-snapshotter. Bản sao lưu của bạn đang ở trạng thái nào?",
            "options": [
              "No picture exists yet: install the snapshot-controller, wait for readyToUse: true, and rehearse a restore|||Chưa có ảnh nào: cài snapshot-controller, đợi readyToUse: true, rồi diễn tập khôi phục",
              "The snapshot is fine, because the CRDs exist and took it; readyToUse turns true when the migration starts|||Snapshot ổn, vì CRD đã có và đã nhận nó; readyToUse tự thành true khi buổi migrate bắt đầu",
              "The bytes are stored in etcd, so an etcd snapshot of the cluster already contains them|||Các byte nằm trong etcd, nên snapshot etcd của cụm đã chứa chúng",
              "Delete and recreate the VolumeSnapshot; the second attempt is always ready|||Xoá rồi tạo lại VolumeSnapshot; lần thử thứ hai luôn sẵn sàng"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. The chain CRD, then snapshot-controller (turns the VolumeSnapshot into a VolumeSnapshotContent), then the csi-snapshotter sidecar (asks the driver), stops at the missing controller (the program marks the failed step); installing it is the duty of whoever builds the cluster. Only status.readyToUse: true proves a picture exists, and even that does not prove the database opens, so rehearse a restore. B is the tempting one: the CRDs only teach the API the kinds, they do not take pictures. C confuses layers: etcd keeps object definitions, never the bytes of a disk. D repeats the same missing step (lesson 9.3, sections 4 and 7).|||VI: A đúng. Chuỗi CRD, rồi snapshot-controller (biến VolumeSnapshot thành VolumeSnapshotContent), rồi sidecar csi-snapshotter (nhờ driver chụp) dừng ở chỗ thiếu controller (chương trình đánh dấu bước hỏng); cài nó là việc của người dựng cụm. Chỉ status.readyToUse: true mới chứng minh có ảnh, và ngay cả khi đó vẫn chưa chứng minh cơ sở dữ liệu mở được, nên hãy diễn tập khôi phục. B hấp dẫn nhất: CRD chỉ dạy API biết các loại đối tượng, không chụp được gì. C lẫn các tầng: etcd giữ định nghĩa đối tượng, không bao giờ giữ byte của ổ đĩa. D lặp lại đúng bước còn thiếu (bài 9.3, mục 4 và 7)."
          },
          {
            "question": "The storage record of LabFlow passes 13 of 13 static cross-checks and has been applied. A colleague writes in the ticket: \"storage verified, data safe\". The only copy of the PostgreSQL volume besides the disk itself is a VolumeSnapshot kept in the same storage system. Which sentence is accurate?|||Hồ sơ lưu trữ của LabFlow qua 13 trên 13 phép kiểm chéo tĩnh và đã được áp. Một đồng nghiệp ghi vào ticket: \"lưu trữ đã kiểm, dữ liệu an toàn\". Bản sao duy nhất của ổ PostgreSQL ngoài chính ổ đó là một VolumeSnapshot nằm trong cùng hệ lưu trữ. Câu nào chính xác?",
            "options": [
              "\"Data safe\": thirteen checks include a restore of the snapshot into a new disk|||\"Dữ liệu an toàn\": mười ba phép kiểm có cả việc khôi phục snapshot vào ổ mới",
              "\"Not safe yet, but only until we add more YAML checks\": a fourteenth check would read the disk and confirm the data|||\"Chưa an toàn, nhưng chỉ tới khi thêm phép kiểm YAML\": phép thứ mười bốn sẽ đọc được ổ và xác nhận dữ liệu",
              "\"The files do not contradict each other\": only a restore rehearsal from a copy outside this storage proves the data|||\"Các tệp không mâu thuẫn nhau\": chỉ diễn tập khôi phục từ bản sao ngoài hệ lưu trữ mới chứng minh được dữ liệu",
              "\"Safe as long as the quota Used column equals Hard\", because that proves the disks are full of data|||\"An toàn miễn là cột Used của quota bằng Hard\", vì như vậy chứng tỏ ổ đã đầy dữ liệu"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The static check reads files, not disks: it proves the record is consistent (class, quota, snapshot driver, claim names), not that the cluster behaves like the record, not that the snapshot exists, and not that PostgreSQL starts from it. The program shows the failure case: when the storage system is lost, the snapshot in the same system is lost with the disk, and only the dump kept in another store and the etcd snapshot survive. A is the tempting one: none of the thirteen checks restores anything. B is wrong because more YAML checks still read files; the missing evidence is a measurement on the cluster and a rehearsal. D confuses a quota (a ceiling on what is requested) with evidence of data (lesson 9.4, section 11, and lesson 9.3, sections 6 and 7).|||VI: C đúng. Phép kiểm tĩnh đọc tệp chứ không đọc ổ: nó chứng minh hồ sơ nhất quán với nhau (lớp, quota, driver snapshot, tên claim), không chứng minh cụm chạy đúng như hồ sơ, không chứng minh snapshot tồn tại, và không chứng minh PostgreSQL khởi động được từ nó. Chương trình cho thấy ca hỏng: khi hệ lưu trữ mất, snapshot nằm cùng hệ mất theo ổ, và chỉ bản dump cất ở kho khác cùng snapshot etcd còn sống. A hấp dẫn nhất: không phép nào trong mười ba phép khôi phục gì cả. B sai vì thêm phép kiểm YAML vẫn là đọc tệp; thứ còn thiếu là một phép đo trên cụm và một lần diễn tập. D lẫn quota (trần của phần đã xin) với bằng chứng về dữ liệu (bài 9.4, mục 11, và bài 9.3, mục 6 và 7)."
          }
        ]
      },
    },
  ],
};
