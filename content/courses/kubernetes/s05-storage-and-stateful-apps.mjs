/**
 * kubernetes — Chapter 5 — Storage and stateful apps / Chương 5 — Lưu trữ và ứng dụng có trạng thái
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T17:14. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 5 — Storage and stateful apps|||Chương 5 — Lưu trữ và ứng dụng có trạng thái",
  description: "Volume, PVC, StatefulSet và cơ sở dữ liệu.",
  lessons: [
    {
      title: "5.1 — Volumes, PV and PVC|||5.1 — Volume, PV và PVC",
      slug: "k8s-5-1-volume",
      type: "LESSON",
      isFreePreview: true,
      description: "Dữ liệu sống lâu hơn Pod bằng PV, PVC và StorageClass: cấp phát động, access mode, reclaim policy và vì sao PVC đứng Pending.",
      content: `${SL('k8s-05-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.1 · Volumes, PV, PVC</span>
<h2>A Pod can die at any moment, so data has to live in a different object</h2>
<p class="lead">When you delete a Pod, where do the files it wrote go? This lesson answers with three objects: PV, PVC and StorageClass. By the end you can request storage with a few lines of YAML, explain why a PVC sits in <code>Pending</code>, and know which delete command destroys data for good.</p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volumes in depth</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-1-ba-cach-gan">7.1 — Why containers forget</a>: a container's writable layer disappears with the container, while a volume lives outside that layer and outlasts it. Docker does this on <em>one</em> machine. This lesson covers what Docker does not: many machines, Pods that move, and disks created automatically.</p></div>
<p>The simulations need Node 22 or newer and <code>npm install js-yaml@4</code>. The cluster steps need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>.</p>

<p>To type along, create exactly this tree. The contents of the files are printed in the lesson; run every command from the folder that contains <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-1-volume/
  k8s/      namespace.yaml  scratch-pod.yaml  files.yaml  storageclass-keep.yaml  ledger.yaml  kustomization.yaml
  extra/    lonely-pvc.yaml  rwx.yaml  rebind-pvc.yaml
  static.yaml  zones.yaml  files-rolling.yaml
  01-doc-yaml.mjs … 06-kustomize.mjs</code></pre>
<p>Each program comes after the files it reads. <code>01</code> and <code>06</code> read nearly the whole tree, so they sit in section 10, right before Step 1.</p>

<h3>1. A file can have four lifetimes</h3>
<p>A SWP391 team project: your group puts LabFlow (a lab booking app) on a cluster. Students upload photos of equipment hand-over forms. You roll out a new version, the old Pod is replaced, and every photo is gone. No error appears. The new Pod simply starts from a clean container image.</p>
<p>Before choosing where to write, ask: <strong>what does this file need to outlive?</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Container writable layer</span><span class="lz-v">Lost when the container is restarted.</span></div>
<div class="lz-layer"><span class="lz-k">emptyDir</span><span class="lz-v">Survives a container crash. Lost when the Pod leaves the node.</span></div>
<div class="lz-layer"><span class="lz-k">PersistentVolume</span><span class="lz-v">Independent of the Pod. Lost when the disk is reclaimed or broken.</span></div>
<div class="lz-layer"><span class="lz-k">Backup stored elsewhere</span><span class="lz-v">The only thing left when the disk or the whole cluster is gone. Lesson 5.4.</span></div>
</div>
<p>A <strong>volume</strong> in Kubernetes is a directory declared at Pod level in <code>spec.volumes</code>; each container then mounts it at its own path with <code>volumeMounts</code>. The two levels are separate: <em>which storage exists</em> and <em>who sees it where</em>.</p>
<table><thead><tr><th>Volume type</th><th>Where the data lives</th><th>Use it for</th></tr></thead><tbody>
<tr><td><code>emptyDir</code> (empty directory)</td><td>On the node, created when the Pod is assigned to it</td><td>Temporary files, caches, sharing between two containers</td></tr>
<tr><td><code>configMap</code>, <code>secret</code></td><td>Taken from a cluster object, mounted as files</td><td>Configuration and secrets (chapter 4)</td></tr>
<tr><td><code>hostPath</code> (a path on the node)</td><td>A real directory of the node</td><td>Almost only infrastructure software</td></tr>
<tr><td><code>persistentVolumeClaim</code></td><td>Storage requested through a PVC</td><td>Data that must outlive the Pod</td></tr>
</tbody></table>

<h3>2. emptyDir: the shared table of one kitchen team</h3>
<p><strong>Analogy:</strong> a Pod is a kitchen team. <code>emptyDir</code> is the team's shared table: the cook puts things on it, the helper picks them up. If someone faints and recovers, everything is still on the table. If the whole team is dismissed, the table is cleared.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-scratch
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: writer
      image: busybox:1.36
      command: ["sh", "-c", "while true; do date &gt;&gt; /cache/tick.log; sleep 5; done"]
      volumeMounts:
        - name: cache
          mountPath: /cache
    - name: reader
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: cache
          mountPath: /input
          readOnly: true
  volumes:
    - name: cache
      emptyDir:
        sizeLimit: 50Mi</code></pre>
<p>Container <code>writer</code> writes to <code>/cache</code>. Container <code>reader</code> reads the very same directory at <code>/input</code>, read-only. The official docs state three things:</p>
<ul>
<li>A container crash does <strong>not</strong> remove an <code>emptyDir</code>, because the Pod stays on the node. When the Pod is removed from the node for any reason, the data is deleted permanently.</li>
<li><code>sizeLimit</code> caps its size. A Pod that uses more than allowed can be <strong>evicted</strong> (pushed off the node) by the kubelet (the shift manager on each node).</li>
<li><code>medium: Memory</code> turns it into tmpfs (a directory held in RAM). Fast, but the files you write <em>count against the memory limit</em> of the writing container.</li>
</ul>
<p><strong>hostPath is different:</strong> it opens a real directory of the server to the Pod. The data stays on that node, and a Pod rebuilt on another node sees a different directory.</p>
<div class="callout danger"><p><strong>The attacker's view.</strong> Whoever can create a Pod with a writable <code>hostPath</code> on the node's <code>/</code> has a way to read or change the server's files, outside the container. The Kubernetes docs warn that this volume type presents many security risks and should be avoided. Defence: do not let ordinary applications use it. The <code>baseline</code> level of Pod Security Standards forbids <code>hostPath</code>; see <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">lesson 8.3</a>.</p></div>

<h3>3. PV, PVC, StorageClass: renting a locker</h3>
<p>The application author should not need to know what kind of disk it is or who sells it. So Kubernetes splits the job into three objects.</p>
<div class="kv-grid">
<div class="kv"><span class="k">PersistentVolume — PV</span><span class="v">The actual locker: a piece of storage with a size, owned by the whole cluster, in no namespace.</span></div>
<div class="kv"><span class="k">PersistentVolumeClaim — PVC</span><span class="v">The rental slip: "I need 1Gi, writable by one node". The slip lives in one namespace.</span></div>
<div class="kv"><span class="k">StorageClass</span><span class="v">The locker model: who builds it, whether it is destroyed or kept when the slip is returned, when it is built.</span></div>
<div class="kv"><span class="k">Provisioner</span><span class="v">The program that really creates a disk when a new slip arrives.</span></div>
</div>
<p>A Pod does not point at a PV. It points at the <strong>name of a PVC</strong>. This is LabFlow storing uploaded files:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: bai-5-1
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: bai-5-1
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", 'echo "start $(hostname)" &gt;&gt; /data/history.log; sleep 3600']
          volumeMounts:
            - name: uploads
              mountPath: /data
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads</code></pre>
<p>The PVC has no <code>storageClassName</code>, so the cluster assigns the default class. <code>strategy: Recreate</code> means delete the old Pod first, then create the new one; section 7 explains why. Deployments were taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the PVC</span><span class="lz-d">The app states how much it needs and how it will access it.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Find or provision a PV</span><span class="lz-d">A fitting PV is bound; otherwise the StorageClass asks the provisioner for a new one.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Bound</span><span class="lz-d">One PVC is tied to exactly one PV, both ways.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Kubelet mounts</span><span class="lz-d">The Pod's node mounts the storage into a directory, then starts the container.</span></div>
</div>
<p>Note the scope: PVs and StorageClasses belong to the whole cluster, while a PVC lives in one namespace. This matters in section 8, and program 06 in section 10 lets you see it.</p>

<h3>4. Static provisioning: the rules a PVC uses to find a PV</h3>
<p><strong>Static provisioning</strong> means an administrator creates PVs in advance, like installing a row of lockers. A control loop in the control plane (the cluster's management office) watches for new PVCs and pairs them up. A PV must pass <em>all</em> of these:</p>
<ul>
<li>same <code>storageClassName</code>;</li>
<li>offers every access mode in the claim's <code>accessModes</code>;</li>
<li>capacity <strong>equal to or larger</strong> than requested;</li>
<li>same <code>volumeMode</code> (default <code>Filesystem</code>), and matches <code>selector</code> if the claim has one;</li>
<li>not already bound to another claim.</li>
</ul>
<p>Among several fitting PVs, the controller code picks the <strong>smallest</strong>. The simulation reads <code>static.yaml</code> with three PVs (1Gi, 5Gi, 20Gi) and three PVCs. It skips <code>volumeMode</code>, <code>selector</code> and pre-binding because the file does not use them.</p>
<p>File <code>static.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-small
spec:
  storageClassName: manual
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/small
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-medium
spec:
  storageClassName: manual
  capacity:
    storage: 5Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/medium
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-large
spec:
  storageClassName: manual
  capacity:
    storage: 20Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/large
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-db
spec:
  storageClassName: manual
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 3Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-shared
spec:
  storageClassName: manual
  accessModes: ["ReadWriteMany"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-no-class
spec:
  storageClassName: ""
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/');
const docs = yaml.loadAll(fs.readFileSync(new URL('static.yaml', import.meta.url), 'utf8'));
const pvs = docs.filter((d) =&gt; d.kind === 'PersistentVolume');
const pvcs = docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim');
const gi = (q) =&gt; Number(String(q).replace('Gi', ''));
const taken = new Set();

function whyNot(pv, pvc) {
  if (taken.has(pv.metadata.name)) return 'đã gắn với claim khác (1 đổi 1)';
  if ((pv.spec.storageClassName ?? '') !== pvc.spec.storageClassName) return 'khác storageClassName';
  const missing = pvc.spec.accessModes.filter((m) =&gt; !pv.spec.accessModes.includes(m));
  if (missing.length) return &#96;không có access mode &#36;{missing}&#96;;
  if (gi(pv.spec.capacity.storage) &lt; gi(pvc.spec.resources.requests.storage)) return 'quá nhỏ';
  return null;
}

for (const pvc of pvcs) {
  const want = pvc.spec.resources.requests.storage;
  console.log(&#96;&#92;n&#36;{pvc.metadata.name}: xin &#36;{want}, &#36;{pvc.spec.accessModes}, class="&#36;{pvc.spec.storageClassName}"&#96;);
  const fit = [];
  for (const pv of pvs) {
    const reason = whyNot(pv, pvc);
    console.log(&#96;  &#36;{pv.metadata.name.padEnd(10)} &#36;{reason ? 'loại: ' + reason : 'đạt'}&#96;);
    if (!reason) fit.push(pv);
  }
  fit.sort((a, b) =&gt; gi(a.spec.capacity.storage) - gi(b.spec.capacity.storage));
  if (!fit.length) {
    console.log('  =&gt; PVC ở trạng thái Pending');
    continue;
  }
  taken.add(fit[0].metadata.name);
  console.log(&#96;  =&gt; Bound với &#36;{fit[0].metadata.name} (nhận &#36;{fit[0].spec.capacity.storage}, đã xin &#36;{want})&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/02-bind.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

claim-db: xin 3Gi, ReadWriteOnce, class="manual"
  pv-small   loại: quá nhỏ
  pv-medium  đạt
  pv-large   đạt
  =&gt; Bound với pv-medium (nhận 5Gi, đã xin 3Gi)

claim-shared: xin 1Gi, ReadWriteMany, class="manual"
  pv-small   loại: không có access mode ReadWriteMany
  pv-medium  loại: đã gắn với claim khác (1 đổi 1)
  pv-large   loại: không có access mode ReadWriteMany
  =&gt; PVC ở trạng thái Pending

claim-no-class: xin 1Gi, ReadWriteOnce, class=""
  pv-small   loại: khác storageClassName
  pv-medium  loại: đã gắn với claim khác (1 đổi 1)
  pv-large   loại: khác storageClassName
  =&gt; PVC ở trạng thái Pending</div>
<p>Reading the three results (the output is printed in Vietnamese: "loại" means rejected, "đạt" means it fits):</p>
<ul>
<li><code>claim-db</code> asked for 3Gi and received 5Gi. The surplus cannot be shared with anyone else.</li>
<li><code>claim-shared</code> asks for <code>ReadWriteMany</code> and no PV offers it. It stays <code>Pending</code> with no deadline.</li>
<li><code>claim-no-class</code> writes <code>""</code>, meaning "only a PV with no class". All three PVs are in class <code>manual</code> or already taken.</li>
</ul>

<h3>5. Dynamic provisioning with a StorageClass</h3>
<p>Creating PVs by hand does not scale when dozens of teams ask for storage. <strong>Dynamic provisioning</strong> does the reverse: build the locker after the slip arrives. You write no PV at all.</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<table><thead><tr><th>Field</th><th>Meaning</th><th>If omitted</th></tr></thead><tbody>
<tr><td><code>provisioner</code></td><td>Which program creates the disk</td><td>It is required</td></tr>
<tr><td><code>reclaimPolicy</code></td><td>When the PVC is deleted, <code>Delete</code> the disk or <code>Retain</code> (keep) it</td><td><strong><code>Delete</code></strong></td></tr>
<tr><td><code>volumeBindingMode</code></td><td>Provision immediately or wait for the first Pod</td><td><code>Immediate</code></td></tr>
<tr><td><code>allowVolumeExpansion</code></td><td>Whether the size may be increased</td><td>Not allowed</td></tr>
<tr><td><code>parameters</code></td><td>Provisioner-specific settings (disk type…)</td><td>Provisioner defaults</td></tr>
</tbody></table>
<p>The <strong>default class</strong> is marked with the annotation (a note attached to an object) <code>storageclass.kubernetes.io/is-default-class: "true"</code>. A kind cluster ships with a class named <code>standard</code>: provisioner <code>rancher.io/local-path</code>, <code>reclaimPolicy: Delete</code>, <code>volumeBindingMode: WaitForFirstConsumer</code> (from kind's source code). Cloud clusters have other defaults, so check with <code>kubectl get storageclass</code> before you trust one.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — omitting storageClassName and writing storageClassName: "" are two different things.</strong> Omitted: the cluster fills in the default class and provisions dynamically. Empty string: you <em>turn off</em> dynamic provisioning and accept only hand-made PVs with no class. A "fill in every field" line with an empty Helm value can leave a PVC waiting forever. To avoid it: when you do not need to choose a class, delete the line. If the cluster has no default class yet, a PVC without the field is still created and waits; since Kubernetes 1.28 the control plane fills it in once a default appears.</p></div>
<div class="callout warn"><p><strong>On kind, the size you request is not a cap.</strong> The local-path-provisioner docs say the capacity limit is currently ignored: ask for 1Gi and you can still write more, until the node's disk is full. Do not test "volume full" on kind and conclude production behaves the same. Cloud block disks have a real size; see <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">AWS 4.3 — EBS volumes</a>.</p></div>

<h3>6. WaitForFirstConsumer: build the locker only once you know where the Pod is</h3>
<p>A disk cannot always attach to every node. A cloud block disk usually lives in one <strong>zone</strong> (a data-centre area), and a local disk lives on exactly one node. If the disk is created before anyone knows where the Pod will run, the two can end up apart. It is like renting a locker in one district and then learning your shift is in another.</p>
<p><code>zones.yaml</code> has two nodes in two zones, and the Pod demands <code>zone-b</code>:</p>
<pre><code class="language-yaml">nodes:
  - name: node-a
    zone: zone-a
  - name: node-b
    zone: zone-b
podNodeSelector:
  topology.kubernetes.io/zone: zone-b
volumeBindingMode: Immediate</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/storage-classes/');
console.log('Giả định: đĩa khối chỉ gắn được vào node cùng zone với nó.');
const cfg = yaml.load(fs.readFileSync(new URL('zones.yaml', import.meta.url), 'utf8'));
const key = 'topology.kubernetes.io/zone';

for (const mode of ['Immediate', 'WaitForFirstConsumer']) {
  console.log(&#96;&#92;nvolumeBindingMode: &#36;{mode}&#96;);
  const wanted = cfg.podNodeSelector[key];
  const allowed = cfg.nodes.filter((n) =&gt; n.zone === wanted);
  let diskZone;
  if (mode === 'Immediate') {
    diskZone = cfg.nodes[0].zone;
    console.log(&#96;  PVC vừa tạo -&gt; cấp đĩa NGAY ở &#36;{diskZone} (chưa biết Pod sẽ ở đâu)&#96;);
    console.log(&#96;  Pod đòi &#36;{wanted}&#96;);
  } else {
    console.log('  PVC vừa tạo -&gt; Pending, chưa cấp gì');
    console.log(&#96;  Pod đòi &#36;{wanted} -&gt; scheduler chọn node trước&#96;);
    diskZone = allowed[0]?.zone;
    if (diskZone) console.log(&#96;  cấp đĩa ở &#36;{diskZone}&#96;);
  }
  const ok = allowed.filter((n) =&gt; n.zone === diskZone);
  console.log(ok.length ? &#96;  =&gt; Pod chạy trên &#36;{ok[0].name}&#96; : '  =&gt; Pod Pending: không node nào vừa đúng zone Pod đòi, vừa gắn được đĩa');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/04-wffc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/storage-classes/
Giả định: đĩa khối chỉ gắn được vào node cùng zone với nó.

volumeBindingMode: Immediate
  PVC vừa tạo -&gt; cấp đĩa NGAY ở zone-a (chưa biết Pod sẽ ở đâu)
  Pod đòi zone-b
  =&gt; Pod Pending: không node nào vừa đúng zone Pod đòi, vừa gắn được đĩa

volumeBindingMode: WaitForFirstConsumer
  PVC vừa tạo -&gt; Pending, chưa cấp gì
  Pod đòi zone-b -&gt; scheduler chọn node trước
  cấp đĩa ở zone-b
  =&gt; Pod chạy trên node-b</div>
<p>The output is in Vietnamese. "cấp đĩa" = provision disk; "NGAY" = immediately; "PVC vừa tạo" = PVC just created; "chưa cấp gì" = nothing provisioned yet; "Pod đòi zone-b" = the Pod demands zone-b; "scheduler chọn node trước" = the scheduler picks a node first; "Pod chạy trên node-b" = the Pod runs on node-b. The long "Pod Pending" line says no node is both in the zone the Pod demands and able to attach the disk.</p>
<p>The simulation deliberately makes <code>Immediate</code> pick the first zone in the list, to expose the bad case. A real cluster may get lucky, which is why this fault comes and goes. The simulation ignores CPU, RAM and taints (a mark saying "this node is picky about Pods").</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — seeing a Pending PVC and deleting it to start over.</strong> With <code>WaitForFirstConsumer</code>, a PVC that no Pod uses is <code>Pending</code> <em>by design</em>. Before fixing anything, run <code>kubectl describe pvc</code> and read the Events. Waiting for the first Pod is very different from a provisioner error. Also: do not set <code>nodeName</code> on a Pod that uses this mode, because it bypasses the scheduler and the PVC stays <code>Pending</code>; use <code>nodeSelector</code>.</p></div>

<h3>7. Access modes: "once" means one node, not one Pod</h3>
<table><thead><tr><th>Access mode</th><th>Short</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>ReadWriteOnce</code></td><td>RWO</td><td>Mounted read-write by <strong>one node</strong>. Several Pods on that node can still share it.</td></tr>
<tr><td><code>ReadOnlyMany</code></td><td>ROX</td><td>Many nodes mount it read-only.</td></tr>
<tr><td><code>ReadWriteMany</code></td><td>RWX</td><td>Many nodes read and write. Needs storage that supports it, for example a network filesystem such as NFS.</td></tr>
<tr><td><code>ReadWriteOncePod</code></td><td>RWOP</td><td>Exactly <strong>one Pod</strong> in the whole cluster. Stable since 1.29, CSI volumes only (the storage driver standard).</td></tr>
</tbody></table>
<p>Access modes are used to match claims with volumes and to decide where mounting is possible. They are <strong>not write protection</strong> once mounted (except that RWOP limits the number of Pods). For read-only, set <code>readOnly: true</code> in <code>volumeMounts</code>, as the <code>reader</code> container does in section 2.</p>
<p>Now the real pain. A Deployment updates with <code>RollingUpdate</code> by default: it creates the new Pod first and removes the old one only when the new one is ready (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>). With 1 replica and a networked RWO disk, a new Pod placed on another node cannot attach it, because the old Pod still holds it. Program 05 reads the very <code>files.yaml</code> (in its output, "gắn được" means mounted and "BỊ CHẶN" means blocked):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes');
function mount(mode, pods) {
  const used = [];
  return pods.map(([pod, node]) =&gt; {
    let ok = true;
    if (mode === 'ReadWriteOnce') ok = used.every((n) =&gt; n === node);
    if (mode === 'ReadWriteOncePod') ok = used.length === 0;
    if (ok) used.push(node);
    return &#96;&#36;{pod}@&#36;{node}:&#36;{ok ? 'gắn được' : 'BỊ CHẶN'}&#96;;
  });
}
const pods = [['pod-1', 'node-a'], ['pod-2', 'node-a'], ['pod-3', 'node-b']];
for (const mode of ['ReadWriteOnce', 'ReadWriteOncePod', 'ReadWriteMany']) {
  console.log(&#96;&#36;{mode.padEnd(17)} &#36;{mount(mode, pods).join('  ')}&#96;);
}

const file = process.argv[2] ?? new URL('k8s/files.yaml', import.meta.url);
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const pvc = docs.find((d) =&gt; d.kind === 'PersistentVolumeClaim');
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const mode = pvc.spec.accessModes[0];
const strategy = dep.spec.strategy?.type ?? 'RollingUpdate';
console.log(&#96;&#92;nCập nhật &#36;{dep.metadata.name}: strategy=&#36;{strategy}, PVC=&#36;{mode}&#96;);
console.log('Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).');
if (strategy === 'Recreate') {
  console.log('  1. xoá Pod cũ trên node-a, đĩa được nhả');
  console.log(&#96;  2. tạo Pod mới: &#36;{mount(mode, [['pod-moi', 'node-b']])[0]}&#96;);
  console.log('  =&gt; cập nhật xong, đổi lại có một khoảng không có Pod nào phục vụ');
} else {
  const r = mount(mode, [['pod-cu', 'node-a'], ['pod-moi', 'node-b']]);
  console.log(&#96;  1. tạo Pod mới TRƯỚC khi xoá Pod cũ: &#36;{r[1]}&#96;);
  console.log(r[1].endsWith('BỊ CHẶN') ? '  =&gt; Pod mới không Ready, Pod cũ không bị xoá: rollout kẹt' : '  =&gt; cập nhật xong');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/05-access.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes
ReadWriteOnce     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:BỊ CHẶN
ReadWriteOncePod  pod-1@node-a:gắn được  pod-2@node-a:BỊ CHẶN  pod-3@node-b:BỊ CHẶN
ReadWriteMany     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:gắn được

Cập nhật labflow-files: strategy=Recreate, PVC=ReadWriteOnce
Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).
  1. xoá Pod cũ trên node-a, đĩa được nhả
  2. tạo Pod mới: pod-moi@node-b:gắn được
  =&gt; cập nhật xong, đổi lại có một khoảng không có Pod nào phục vụ</div>
<p>Now copy <code>k8s/files.yaml</code> to <code>files-rolling.yaml</code> (next to the <code>k8s/</code> folder), change only <code>Recreate</code> to <code>RollingUpdate</code>, and run again:</p>
<pre><code class="language-bash">node chay/k8s-5-1-volume/05-access.mjs chay/k8s-5-1-volume/files-rolling.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes
ReadWriteOnce     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:BỊ CHẶN
ReadWriteOncePod  pod-1@node-a:gắn được  pod-2@node-a:BỊ CHẶN  pod-3@node-b:BỊ CHẶN
ReadWriteMany     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:gắn được

Cập nhật labflow-files: strategy=RollingUpdate, PVC=ReadWriteOnce
Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).
  1. tạo Pod mới TRƯỚC khi xoá Pod cũ: pod-moi@node-b:BỊ CHẶN
  =&gt; Pod mới không Ready, Pod cũ không bị xoá: rollout kẹt</div>
<p>On a real cluster the usual symptom is a new Pod stuck in <code>ContainerCreating</code> with a <code>Multi-Attach</code> event (one disk wanted in two places). You will hardly see it on kind: a local-path volume is pinned to one node, so the scheduler puts the new Pod on that node and RWO allows it. <code>Recreate</code> avoids the deadlock at the price of downtime. If you need several replicas with one disk each, that is the job of a <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet in lesson 5.2</a>.</p>

<h3>8. Reclaim policy: which delete really destroys data</h3>
<p>The <strong>reclaim policy</strong> answers: when the slip is cancelled, what happens to the locker? <code>Delete</code> removes the PV <em>and the real disk behind it</em>. <code>Retain</code> keeps it; the PV becomes <code>Released</code> and waits for a person. (<code>Recycle</code> is deprecated; do not use it.)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/');
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const keep = load('k8s/storageclass-keep.yaml')[0];
const standard = { metadata: { name: 'standard' }, reclaimPolicy: 'Delete' };

function run(sc) {
  const policy = sc.reclaimPolicy ?? 'Delete';
  const disk = new Map();
  let pv = null;
  const show = (step, pvc) =&gt; {
    const p = pv ? &#96;&#36;{pv.phase}&#96; : 'không có';
    console.log(&#96;  &#36;{step.padEnd(30)} PVC=&#36;{pvc.padEnd(9)} PV=&#36;{p.padEnd(10)} dữ liệu=&#36;{disk.size ? 'còn' : 'không'}&#96;);
  };
  console.log(&#96;&#92;nStorageClass &#36;{sc.metadata.name} (reclaimPolicy: &#36;{policy})&#96;);
  show('1. tạo PVC, chưa có Pod', 'Pending');
  pv = { phase: 'Bound', claimRef: 'labflow-ledger' };
  show('2. Pod được xếp, cấp phát PV', 'Bound');
  disk.set('ledger.txt', 'dat phong LAB-01');
  show('3. Pod ghi tệp', 'Bound');
  show('4. xoá Pod', 'Bound');
  if (policy === 'Delete') {
    pv = null;
    disk.clear();
    show('5. xoá PVC', 'đã xoá');
    return;
  }
  pv.phase = 'Released';
  show('5. xoá PVC', 'đã xoá');
  show('6. tạo PVC mới đòi PV này', 'Pending');
  delete pv.claimRef;
  pv.phase = 'Available';
  show('7. admin xoá claimRef', 'Pending');
  pv.phase = 'Bound';
  show('8. gắn lại', 'Bound');
}

run(standard);
run(keep);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

StorageClass standard (reclaimPolicy: Delete)
  1. tạo PVC, chưa có Pod        PVC=Pending   PV=không có   dữ liệu=không
  2. Pod được xếp, cấp phát PV   PVC=Bound     PV=Bound      dữ liệu=không
  3. Pod ghi tệp                 PVC=Bound     PV=Bound      dữ liệu=còn
  4. xoá Pod                     PVC=Bound     PV=Bound      dữ liệu=còn
  5. xoá PVC                     PVC=đã xoá    PV=không có   dữ liệu=không

StorageClass labflow-keep (reclaimPolicy: Retain)
  1. tạo PVC, chưa có Pod        PVC=Pending   PV=không có   dữ liệu=không
  2. Pod được xếp, cấp phát PV   PVC=Bound     PV=Bound      dữ liệu=không
  3. Pod ghi tệp                 PVC=Bound     PV=Bound      dữ liệu=còn
  4. xoá Pod                     PVC=Bound     PV=Bound      dữ liệu=còn
  5. xoá PVC                     PVC=đã xoá    PV=Released   dữ liệu=còn
  6. tạo PVC mới đòi PV này      PVC=Pending   PV=Released   dữ liệu=còn
  7. admin xoá claimRef          PVC=Pending   PV=Available  dữ liệu=còn
  8. gắn lại                     PVC=Bound     PV=Bound      dữ liệu=còn</div>
<p>The output is in Vietnamese. "dữ liệu=còn/không" = data kept/none; "đã xoá" = deleted; "không có" = none (no PV). The steps: 1 create PVC, no Pod yet; 2 Pod scheduled, PV provisioned; 3 Pod writes a file; 4 delete Pod; 5 delete PVC; 6 create a new PVC asking for this PV; 7 admin removes claimRef; 8 bind again.</p>
<p>Below are two groups of real commands: changing a PV's reclaim policy, and re-binding a <code>Released</code> PV (lines 7 and 8 of the simulation, which you must do by hand). Both act on resources created in section 10, so read them here and <strong>do not run them yet</strong>. Each group has its own moment:</p>
<table><thead><tr><th>Command group</th><th>When to run it</th><th>State at that moment</th></tr></thead><tbody>
<tr><td>Change the reclaim policy</td><td>After Step 1 of section 10, before the PVC is deleted (Step 6 deletes it)</td><td>PVC and PV are <code>Bound</code></td></tr>
<tr><td>Re-bind the PV</td><td>Only after Step 6 of section 10</td><td>The PVC <code>labflow-ledger</code> is gone, its PV is <code>Released</code></td></tr>
</tbody></table>
<h4>Changing the policy of an existing PV</h4>
<p>A StorageClass's <code>reclaimPolicy</code> is <strong>copied into the PV once, when the disk is provisioned</strong>, as the field <code>spec.persistentVolumeReclaimPolicy</code>. From then on the PV carries its own policy. An old PV provisioned from a <code>Delete</code> class does not change by itself when you later use another class. For example, the disk of <code>labflow-uploads</code> came from <code>standard</code>, so it is still <code>Delete</code> even though the cluster now also has <code>labflow-keep</code>. To keep that disk, edit the PV itself (take the PV name from the VOLUME column of <code>kubectl get pvc</code> and put it in place of <code>TEN-PV</code>):</p>
<pre><code class="language-bash">kubectl -n bai-5-1 get pvc
kubectl patch pv TEN-PV -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl get pv TEN-PV</code></pre>
<div class="callout danger"><p><strong>Run this BEFORE you delete the PVC.</strong> If you delete the PVC while the PV still says <code>Delete</code>, the disk is destroyed, and changing the policy afterwards saves nothing. Check that the RECLAIM POLICY column reads <code>Retain</code>, then delete.</p></div>
<h4>Re-binding a Released PV</h4>
<p><strong>Run these only after Step 6 of section 10.</strong> By then the PVC <code>labflow-ledger</code> has been deleted and its PV is <code>Released</code>; right after Step 1 both are still <code>Bound</code>, so there is nothing to re-bind. Two things are needed. <strong>One</strong>, remove <code>claimRef</code> (the record of the old claim) so the PV returns to <code>Available</code>. <strong>Two</strong>, create a new PVC with <code>volumeName</code>. This field is the name of the exact PV you want: instead of letting the cluster pick any fitting locker, the slip states the locker number.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  storageClassName: labflow-keep
  volumeName: TEN-PV
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi</code></pre>
<p>This PVC must match the PV, otherwise it stays <code>Pending</code>:</p>
<table><thead><tr><th>PVC field</th><th>Condition</th></tr></thead><tbody>
<tr><td><code>volumeName</code></td><td>Exactly the name of the PV you want back</td></tr>
<tr><td><code>storageClassName</code></td><td>Same as the PV's, here <code>labflow-keep</code></td></tr>
<tr><td><code>accessModes</code></td><td>The PV must offer the requested mode</td></tr>
<tr><td><code>resources.requests.storage</code></td><td>Not larger than the PV's capacity</td></tr>
</tbody></table>
<p>Run <code>kubectl get pv</code> and take the name of the PV whose CLAIM column reads <code>bai-5-1/labflow-ledger</code>. Replace <code>TEN-PV</code> with it in both the commands and the file, then run. Step 6 deleted the namespace, so the first line creates it again:</p>
<pre><code class="language-bash">kubectl create namespace bai-5-1
kubectl patch pv TEN-PV --type=json -p '[{"op":"remove","path":"/spec/claimRef"}]'
kubectl apply -f chay/k8s-5-1-volume/extra/rebind-pvc.yaml
kubectl -n bai-5-1 get pvc labflow-ledger
kubectl get pv TEN-PV</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — you should see:</strong> both PVC and PV <code>Bound</code>, with the old PV name in the PVC's VOLUME column. Run the patch and the <code>apply</code> back to back: once the PV is <code>Available</code>, another fitting PVC of the same class can take it. Before removing <code>claimRef</code>, make sure the data on the disk may be handed to the new claim.</p></div>
<p>Two things to remember. One: deleting a <strong>Pod</strong> does not touch the data. Two: a <code>Released</code> PV <strong>does not accept a new claim by itself</strong>, because it still records the old claim in <code>claimRef</code> and the previous owner's data is still there. An administrator must remove it on purpose.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Available</div><div class="lz-nsub">An empty locker, nobody rents it.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bound</div><div class="lz-nsub">Tied to a PVC.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Released</div><div class="lz-nsub">The PVC is deleted, the disk not yet reclaimed.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Failed</div><div class="lz-nsub">Automatic reclamation failed.</div></div></div>
</div>
<p>There is a small safety net: deleting a PVC that a Pod is using only moves it to <code>Terminating</code>, thanks to the finalizer (a delete latch) <code>kubernetes.io/pvc-protection</code>. The latch only <em>postpones</em>. Once the Pod is gone, the PVC is really deleted.</p>
<div class="callout danger"><p><strong>What if someone types <code>kubectl delete namespace</code>?</strong> PVCs live in the namespace, so they go with it, and so do the Pods holding the latch. With a <code>Delete</code> class (the default), the real disk is destroyed. <code>kubectl delete -k</code> on a folder containing a PVC file also deletes the PVC. Defences: use <code>Retain</code> for important data, keep PVCs out of manifest sets you tear down and rebuild, limit who may delete (lesson 8.1), and still keep backups.</p></div>
<p><strong>Growing a volume</strong> works only when the StorageClass has <code>allowVolumeExpansion: true</code> and the driver supports it. You raise <code>resources.requests.storage</code> on the PVC; a provisioned volume cannot be shrunk. kind's <code>standard</code> class does not enable this flag.</p>

<h3>9. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">keeps records</span><span class="lz-d">Stores PVC, PV, StorageClass. These are records only; your data is not in there.</span></div>
<div class="lz-step"><span class="lz-k">Controller manager</span><span class="lz-t">pairs them</span><span class="lz-d">The PV controller binds PVC to PV and tracks the lifecycle.</span></div>
<div class="lz-step"><span class="lz-k">Provisioner</span><span class="lz-t">creates disks</span><span class="lz-d">Usually a separate Pod; on kind it runs in namespace local-path-storage.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler</span><span class="lz-t">picks a node</span><span class="lz-d">Takes into account where the volume can be attached.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet + runtime</span><span class="lz-t">mounts and runs</span><span class="lz-d">Mounts the volume on the node, then exposes the directory to the container.</span></div>
</div>
<p>The "mount" in the last step is the Linux mount you met in <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-6-mount">Operating Systems 9.5 — Mount points and bind mounts</a>.</p>

<h3>10. Try it step by step on your kind cluster</h3>
<p>The three remaining files of <code>k8s/</code>: the namespace, a PVC on the keeping class with its Pod, and the Kustomize index. Then the two files in <code>extra/</code>, used in Step 4.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-1</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  storageClassName: labflow-keep
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: ledger
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: labflow-ledger</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - storageclass-keep.yaml
  - files.yaml
  - ledger.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: lonely
  namespace: bai-5-1
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shared
  namespace: bai-5-1
spec:
  accessModes: ["ReadWriteMany"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: shared-user
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: shared</code></pre>
<p>Check the files before applying them to the cluster. By now you have every file the next two programs need: <code>namespace.yaml</code>, <code>ledger.yaml</code>, <code>kustomization.yaml</code> and the two files in <code>extra/</code> just above; <code>scratch-pod.yaml</code> in section 2; <code>files.yaml</code> in section 3; <code>static.yaml</code> in section 4; <code>storageclass-keep.yaml</code> in section 5; <code>extra/rebind-pvc.yaml</code> in section 8. If one is missing, the program stops with a file-not-found error.</p>
<p>Program 01 reads back the YAML files that describe objects, to make sure none has broken indentation:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = new URL('.', import.meta.url);
const files = ['k8s/namespace.yaml', 'k8s/scratch-pod.yaml', 'k8s/files.yaml', 'k8s/storageclass-keep.yaml', 'k8s/ledger.yaml', 'extra/lonely-pvc.yaml', 'extra/rwx.yaml', 'extra/rebind-pvc.yaml', 'static.yaml'];
for (const f of files) {
  for (const doc of yaml.loadAll(fs.readFileSync(new URL(f, dir), 'utf8'))) {
    console.log(&#96;&#36;{f.padEnd(28)} &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml           Namespace/bai-5-1
k8s/scratch-pod.yaml         Pod/labflow-scratch
k8s/files.yaml               PersistentVolumeClaim/labflow-uploads
k8s/files.yaml               Deployment/labflow-files
k8s/storageclass-keep.yaml   StorageClass/labflow-keep
k8s/ledger.yaml              PersistentVolumeClaim/labflow-ledger
k8s/ledger.yaml              Pod/labflow-ledger
extra/lonely-pvc.yaml        PersistentVolumeClaim/lonely
extra/rwx.yaml               PersistentVolumeClaim/shared
extra/rwx.yaml               Pod/shared-user
extra/rebind-pvc.yaml        PersistentVolumeClaim/labflow-ledger
static.yaml                  PersistentVolume/pv-small
static.yaml                  PersistentVolume/pv-medium
static.yaml                  PersistentVolume/pv-large
static.yaml                  PersistentVolumeClaim/claim-db
static.yaml                  PersistentVolumeClaim/claim-shared
static.yaml                  PersistentVolumeClaim/claim-no-class</div>
<p>Program 06 builds the whole <code>k8s/</code> folder with the real <code>kubectl kustomize</code>, then prints which objects belong to a namespace. It <strong>needs the <code>kubectl</code> command installed</strong> on your machine (you installed it in lesson 0.1), but no running cluster:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const dir = fileURLToPath(new URL('k8s', import.meta.url));
const out = execFileSync('kubectl', ['kustomize', dir], { env, encoding: 'utf8' });
for (const d of yaml.loadAll(out)) {
  const where = d.metadata.namespace ? &#96;namespace=&#36;{d.metadata.namespace}&#96; : 'cấp cụm (không thuộc namespace)';
  console.log(&#96;&#36;{d.kind.padEnd(22)} &#36;{d.metadata.name.padEnd(16)} &#36;{where}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/06-kustomize.mjs</code></pre>
<div class="out">Namespace              bai-5-1          cấp cụm (không thuộc namespace)
StorageClass           labflow-keep     cấp cụm (không thuộc namespace)
PersistentVolumeClaim  labflow-ledger   namespace=bai-5-1
PersistentVolumeClaim  labflow-uploads  namespace=bai-5-1
Deployment             labflow-files    namespace=bai-5-1
Pod                    labflow-ledger   namespace=bai-5-1</div>
<p>In this output, "cấp cụm (không thuộc namespace)" = cluster-scoped (belongs to no namespace).</p>
<p>As sections 3 and 8 said: <code>StorageClass</code> sits outside namespaces while the two PVCs are in <code>bai-5-1</code>. PVs are outside namespaces too, but none is listed because you wrote none.</p>
<p><strong>Step 1 — look at the existing class, then apply the lesson.</strong></p>
<pre><code class="language-bash">kubectl get storageclass
kubectl apply -k chay/k8s-5-1-volume/k8s
kubectl -n bai-5-1 get pvc,pods -o wide
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> class <code>standard</code> marked <code>(default)</code>, with VOLUMEBINDINGMODE <code>WaitForFirstConsumer</code>. After some tens of seconds (the first run also pulls images), both PVCs are <code>Bound</code> and both Pods <code>Running</code>. Two PVs appear although you wrote none: one has RECLAIM POLICY <code>Delete</code>, the other <code>Retain</code>. <strong>Done when:</strong> you can tell which PV belongs to which PVC from the CLAIM column.</p></div>
<p>Optional, and now is the time: to keep the disk of <code>labflow-uploads</code>, run the commands under "Changing the policy of an existing PV" in section 8. It must happen before Step 6. Leave the re-binding commands for after Step 6.</p>
<p><strong>Step 2 — watch data survive a Pod.</strong></p>
<pre><code class="language-bash">kubectl -n bai-5-1 rollout restart deployment/labflow-files
kubectl -n bai-5-1 rollout status deployment/labflow-files
kubectl -n bai-5-1 exec deployment/labflow-files -- cat /data/history.log</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> two <code>start …</code> lines with two different Pod names. The first was written by the Pod that no longer exists. <strong>Done when:</strong> the number of lines equals the number of Pods that have run.</p></div>
<p><strong>Step 3 — find where the files really are.</strong> Each kind node is a Docker container. Take the node name from the Pod's NODE column and put it in place of <code>TEN-NODE</code>:</p>
<pre><code class="language-bash">kubectl -n bai-5-1 get pods -o wide
docker exec TEN-NODE ls /var/local-path-provisioner
kubectl get pv -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> inside the node of the <code>labflow-ledger</code> Pod, a directory whose name starts with the PV name, shaped like <code>pvc-…_bai-5-1_labflow-ledger</code> (PV name, namespace, PVC name, joined by underscores). In the PV's YAML, <code>spec.nodeAffinity</code> pins the volume to that node through the <code>kubernetes.io/hostname</code> label. <strong>Done when:</strong> the node name in the PV matches the Pod's NODE column. Consequence: <code>kind delete cluster</code> removes the node containers, and the data goes with them.</p></div>
<p><strong>Step 4 — two kinds of Pending.</strong> Use <code>extra/lonely-pvc.yaml</code> and <code>extra/rwx.yaml</code>, printed at the start of this section.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-1-volume/extra/lonely-pvc.yaml
kubectl apply -f chay/k8s-5-1-volume/extra/rwx.yaml
kubectl -n bai-5-1 describe pvc lonely
kubectl -n bai-5-1 describe pvc shared</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> both <code>Pending</code>. The Events of <code>lonely</code> say it is waiting for the first consumer. The Events of <code>shared</code> report a provisioning failure, because the local-path-provisioner code accepts only RWO and RWOP on node disks. <strong>Done when:</strong> you can say which one is normal and which is an error.</p></div>
<p><strong>Step 5 — emptyDir dies with the Pod.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-1-volume/k8s/scratch-pod.yaml
kubectl -n bai-5-1 wait --for=condition=Ready pod/labflow-scratch --timeout=120s
kubectl -n bai-5-1 exec labflow-scratch -c reader -- cat /input/tick.log
kubectl -n bai-5-1 exec labflow-scratch -c reader -- touch /input/x
kubectl -n bai-5-1 delete pod labflow-scratch
kubectl apply -f chay/k8s-5-1-volume/k8s/scratch-pod.yaml
kubectl -n bai-5-1 wait --for=condition=Ready pod/labflow-scratch --timeout=120s
kubectl -n bai-5-1 exec labflow-scratch -c reader -- cat /input/tick.log</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the first <code>cat</code> prints some timestamps written by <code>writer</code>. The <code>touch</code> fails because the filesystem is read-only. After deleting and recreating the Pod, the old timestamps are gone. <strong>Done when:</strong> the first line of the file the second time is later than the first line the first time.</p></div>
<p><strong>Step 6 — delete, and see what survives.</strong></p>
<pre><code class="language-bash">kubectl delete namespace bai-5-1
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the PV of <code>labflow-uploads</code> disappears (possibly with a short delay). The PV of <code>labflow-ledger</code> remains, with STATUS <code>Released</code>. <strong>Done when:</strong> exactly one PV is left (two if you switched the PV of <code>labflow-uploads</code> to <code>Retain</code> as in section 8). To practise re-binding ("Re-binding a Released PV", section 8) on the PV of <code>labflow-ledger</code>, do it now, then delete the namespace again. Clean up with <code>kubectl delete pv TEN-PV</code> and <code>kubectl delete storageclass labflow-keep</code>; with <code>Retain</code>, deleting the PV object does not delete the directory on the node.</p></div>

<h3>11. cuongthai.com: does one VPS need a PVC yet?</h3>
<p>Not yet. cuongthai.com runs Docker Compose on one VPS: PostgreSQL writes to that machine's disk, and images and videos are on Cloudflare R2. A Compose named volume is enough, because there is no second node for a Pod to move to. PVCs and StorageClasses pay off when there are several nodes, several teams asking for storage, and networked disks that can attach to another machine.</p>
<div class="note-ct"><p><strong>A true story.</strong> On 18/08/2026 a deploy died halfway with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB free. Earlier, the build cache had grown to 7.6 GB on the very disk that held PostgreSQL. What would Kubernetes help with? A separate block volume for the database keeps it apart from the disk holding container images and temporary files. What would <em>not</em> help? With a local volume on the node's disk (as in kind) it is still one disk, and the number in the PVC blocks nothing. Moving to a cluster does not clean disks for you. Revisit <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a>.</p></div>
<p>Also, do not move user files from object storage (R2, S3) to a PVC just because you are "going Kubernetes". An application that keeps no state is far easier to replicate (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">System Design 3.4</a>).</p>

<h3>How companies do it</h3>
<ul>
<li>A platform team defines a few StorageClasses whose names state their purpose. Application teams only write PVCs, kept in Git and reviewed like code.</li>
<li>Production data uses a <code>Retain</code> class. Dev and preview use <code>Delete</code> so that junk and disk bills do not pile up.</li>
<li>There are alerts for nearly full volumes, and regular sweeps for <code>Released</code> PVs and PVCs no Pod uses, since idle cloud disks are still billed.</li>
<li>A PV is not a backup. Backups live elsewhere and restores are rehearsed (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>, with <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a> as the foundation).</li>
<li>Production databases often use a managed service or an operator (software that automates operations); weighed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>(Intern/fresher) "How do PV, PVC and StorageClass differ?"</strong> Sample: a PV is real storage at cluster level; a PVC is a request for storage in a namespace, and Pods point at the PVC; a StorageClass describes how to provision storage automatically. <em>Follow-up:</em> why does a Pod not point at a PV? So the app manifest does not depend on the disk type and can move to another cluster. <em>Common mistake:</em> saying the PVC "contains the data".</p>
<p><strong>(Fresher) "A PVC is Pending. What do you do?"</strong> Sample: <code>describe pvc</code> and read Events; check that the class exists and whether there is a default; with <code>WaitForFirstConsumer</code>, look at the Pod using it; check which access modes and sizes the provisioner supports; read the provisioner's logs. <em>Follow-up:</em> why is there a mode that waits for the Pod? To create the disk in a zone or node where the Pod can run. <em>Common mistake:</em> deleting and recreating without reading events.</p>
<p><strong>(1–2 years) "Can a 3-replica Deployment share one RWO PVC?"</strong> Sample: only if all three are on the same node; on other nodes the Pods cannot attach a networked disk. Use RWX if they truly share files, a StatefulSet for one disk each, or move files to object storage. <em>Follow-up:</em> why should three PostgreSQL processes not share one data directory? A data directory belongs to one server; copies must be made through the database's replication protocol. <em>Common mistake:</em> reading RWO as "one Pod".</p>
<p><strong>(3+ years) "Someone deleted the production namespace. Is the data still there?"</strong> Sample: it depends on the PV's reclaim policy. With <code>Retain</code> the PV is <code>Released</code>: remove <code>claimRef</code> with <code>kubectl patch pv</code>, then create a new PVC whose <code>volumeName</code> is that PV, with the same <code>storageClassName</code>, a matching access mode and a request no larger than the PV (commands and YAML in section 8). With <code>Delete</code> the disk is destroyed and only backups or snapshots remain. <em>Follow-up:</em> why is <code>Retain</code> not enough? It does not help when the disk breaks or the app writes wrong data. <em>Common mistake:</em> treating a PV as a backup.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/k8s-5-1-volume/02-bind.mjs</code>. In <code>static.yaml</code>, add <code>ReadWriteMany</code> to the <code>accessModes</code> of <code>pv-large</code>, run again and explain why the result for <code>claim-shared</code> changed.</li>
<li>In <code>zones.yaml</code>, change <code>podNodeSelector</code> to <code>zone-a</code> and run <code>04-wffc.mjs</code>. Why does <code>Immediate</code> get "lucky" this time?</li>
<li>In <code>k8s/storageclass-keep.yaml</code>, change <code>Retain</code> to <code>Delete</code>, run <code>03-vong-doi.mjs</code> and compare the two result blocks. Change it back.</li>
<li>If you have a kind cluster: do the 6 steps in section 10 and note the STATUS of each PVC and PV after every step.</li>
</ol><p><strong>Done when:</strong> in step 1, <code>claim-shared</code> moves from <code>Pending</code> to <code>Bound với pv-large</code> (bound to pv-large); in step 3, the <code>labflow-keep</code> block stops at line 5 with data <code>không</code> (none).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Volume</span><span class="v">A directory declared at Pod level, mounted by containers with volumeMounts.</span></div>
<div class="kv"><span class="k">PersistentVolume</span><span class="v">A cluster-level storage resource.</span></div>
<div class="kv"><span class="k">PersistentVolumeClaim</span><span class="v">A request for size and access mode within a namespace.</span></div>
<div class="kv"><span class="k">StorageClass</span><span class="v">The recipe for provisioning: provisioner, reclaim policy, binding time.</span></div>
<div class="kv"><span class="k">Dynamic provisioning</span><span class="v">A PV is created automatically when a PVC appears.</span></div>
<div class="kv"><span class="k">Reclaim policy</span><span class="v">The disk's fate when the PVC is deleted: Delete or Retain.</span></div>
<div class="kv"><span class="k">Access mode</span><span class="v">How many nodes or Pods may mount it, for reading or writing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li><code>emptyDir</code> lives with the Pod; data that must live longer needs a PVC.</li>
<li>A Pod points at a PVC, a PVC binds one-to-one to a PV, and a StorageClass creates PVs.</li>
<li>Omitting <code>storageClassName</code> uses the default class; writing <code>""</code> turns dynamic provisioning off.</li>
<li><code>WaitForFirstConsumer</code> keeps a PVC <code>Pending</code> until a Pod exists, so the disk lands in the right place.</li>
<li>RWO is counted per node; for exactly one Pod use RWOP.</li>
<li>A StorageClass defaults to <code>Delete</code>: deleting the PVC loses the disk, and a PV never replaces a backup.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — official docs</span><span class="lc-sub">Lifecycle, binding rules, access modes, reclaim policy, expansion.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Storage Classes</span><span class="lc-sub">Every StorageClass field, the default class and volumeBindingMode.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/storage/volume-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Volume types — reference</span><span class="lc-sub">emptyDir, hostPath, local and others, with security warnings.</span></span>
</a>
<a class="link-card" href="https://github.com/rancher/local-path-provisioner" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">local-path-provisioner</span><span class="lc-sub">The provisioner kind uses; read its limitations to see why capacity is not enforced.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.1 · Volume, PV, PVC</span>
<h2>Pod có thể chết bất cứ lúc nào, nên dữ liệu phải sống ở một đối tượng khác</h2>
<p class="lead">Xoá một Pod thì tệp nó ghi đi đâu? Bài này trả lời bằng ba đối tượng: PV, PVC và StorageClass. Học xong, bạn xin được ổ lưu trữ bằng vài dòng YAML, biết vì sao PVC đứng ở <code>Pending</code>, và biết lệnh xoá nào làm mất dữ liệu vĩnh viễn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-7-2-volume">Docker 7.2 — Volume, đào sâu</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-1-ba-cach-gan">7.1 — Vì sao container quên</a>: lớp ghi của container mất theo container, còn volume nằm ngoài lớp đó nên sống lâu hơn. Docker làm việc đó trên <em>một</em> máy. Bài này lo phần Docker không có: cụm nhiều máy, Pod đổi chỗ, và ổ đĩa được cấp tự động.</p></div>
<p>Phần mô phỏng cần Node 22 trở lên và <code>npm install js-yaml@4</code>. Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>.</p>

<p>Muốn gõ lại, hãy tạo đúng cây thư mục này. Nội dung từng tệp được in trong bài, chạy mọi lệnh từ thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-1-volume/
  k8s/      namespace.yaml  scratch-pod.yaml  files.yaml  storageclass-keep.yaml  ledger.yaml  kustomization.yaml
  extra/    lonely-pvc.yaml  rwx.yaml  rebind-pvc.yaml
  static.yaml  zones.yaml  files-rolling.yaml
  01-doc-yaml.mjs … 06-kustomize.mjs</code></pre>
<p>Mỗi chương trình đứng sau những tệp nó đọc. Riêng <code>01</code> và <code>06</code> đọc gần như cả cây, nên nằm trong mục 10, ngay trước Bước 1.</p>

<h3>1. Bốn “tuổi thọ” của một tệp</h3>
<p>Tình huống đồ án SWP391: nhóm bạn đưa LabFlow (app đặt phòng lab) lên cụm. Sinh viên tải lên ảnh biên bản mượn thiết bị. Bạn cập nhật phiên bản, Pod cũ bị thay bằng Pod mới, và mọi ảnh biến mất. Không có lỗi nào. Pod mới đơn giản là bắt đầu từ ảnh container sạch.</p>
<p>Trước khi chọn nơi ghi, hãy hỏi: <strong>tệp này cần sống lâu hơn cái gì?</strong></p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp ghi của container</span><span class="lz-v">Mất khi container bị khởi động lại.</span></div>
<div class="lz-layer"><span class="lz-k">emptyDir</span><span class="lz-v">Sống qua lần container sập. Mất khi Pod rời node.</span></div>
<div class="lz-layer"><span class="lz-k">PersistentVolume</span><span class="lz-v">Sống độc lập với Pod. Mất khi ổ bị thu hồi hoặc đĩa hỏng.</span></div>
<div class="lz-layer"><span class="lz-k">Bản sao lưu ở nơi khác</span><span class="lz-v">Thứ duy nhất còn lại khi cả ổ hay cả cụm mất. Học ở bài 5.4.</span></div>
</div>
<p><strong>Volume</strong> (ổ gắn thêm) trong Kubernetes là một thư mục được khai ở cấp Pod trong <code>spec.volumes</code>, rồi từng container gắn vào đường dẫn của mình bằng <code>volumeMounts</code>. Hai tầng này tách nhau: <em>có ổ gì</em> và <em>ai thấy nó ở đâu</em>.</p>
<table><thead><tr><th>Loại volume</th><th>Dữ liệu nằm đâu</th><th>Dùng khi</th></tr></thead><tbody>
<tr><td><code>emptyDir</code> (thư mục rỗng)</td><td>Trên node, tạo ra khi Pod được xếp vào node</td><td>Tệp tạm, cache, trao đổi giữa hai container</td></tr>
<tr><td><code>configMap</code>, <code>secret</code></td><td>Lấy từ đối tượng trong cụm, gắn thành tệp</td><td>Cấu hình và bí mật (chương 4)</td></tr>
<tr><td><code>hostPath</code> (đường dẫn trên node)</td><td>Một thư mục thật của node</td><td>Hầu như chỉ cho phần mềm hạ tầng</td></tr>
<tr><td><code>persistentVolumeClaim</code></td><td>Ổ lưu trữ được xin qua PVC</td><td>Dữ liệu phải sống lâu hơn Pod</td></tr>
</tbody></table>

<h3>2. emptyDir: cái bàn chung của một tổ bếp</h3>
<p><strong>Liên tưởng:</strong> Pod là một tổ bếp. <code>emptyDir</code> là cái bàn chung của tổ: đầu bếp đặt đồ lên, phụ bếp lấy xuống. Một người ngất rồi tỉnh lại thì đồ trên bàn còn nguyên. Cả tổ giải tán thì bàn bị dọn sạch.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-scratch
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: writer
      image: busybox:1.36
      command: ["sh", "-c", "while true; do date &gt;&gt; /cache/tick.log; sleep 5; done"]
      volumeMounts:
        - name: cache
          mountPath: /cache
    - name: reader
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: cache
          mountPath: /input
          readOnly: true
  volumes:
    - name: cache
      emptyDir:
        sizeLimit: 50Mi</code></pre>
<p>Container <code>writer</code> ghi vào <code>/cache</code>. Container <code>reader</code> đọc đúng thư mục ấy ở <code>/input</code>, và chỉ được đọc. Ba điều tài liệu chính thức nói rõ:</p>
<ul>
<li>Container sập <strong>không</strong> làm mất <code>emptyDir</code>, vì Pod vẫn ở trên node. Pod bị gỡ khỏi node vì bất kỳ lý do gì thì dữ liệu bị xoá vĩnh viễn.</li>
<li><code>sizeLimit</code> đặt trần dung lượng. Pod dùng quá mức cho phép có thể bị kubelet (người quản lý ca trên mỗi node) <strong>evict</strong> (đuổi khỏi node).</li>
<li><code>medium: Memory</code> biến ổ thành tmpfs (thư mục nằm trong RAM). Nhanh, nhưng tệp ghi vào bị <em>tính vào giới hạn bộ nhớ</em> của container ghi.</li>
</ul>
<p><strong>hostPath thì khác:</strong> nó mở một thư mục thật của máy chủ cho Pod. Dữ liệu nằm lại trên node đó, và Pod dựng lại ở node khác sẽ thấy thư mục khác.</p>
<div class="callout danger"><p><strong>Góc kẻ xấu.</strong> Ai tạo được Pod có <code>hostPath</code> ghi được vào <code>/</code> của node thì có đường đọc hoặc sửa tệp của máy chủ, vượt ra khỏi container. Tài liệu Kubernetes cảnh báo loại volume này mang nhiều rủi ro bảo mật và nên tránh. Cách phòng: không cho ứng dụng thường dùng nó. Mức <code>baseline</code> của Pod Security Standards cấm <code>hostPath</code>, sẽ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">bài 8.3</a>.</p></div>

<h3>3. PV, PVC, StorageClass: phiếu thuê tủ đồ</h3>
<p>Người viết ứng dụng không nên cần biết đĩa là loại nào, của hãng nào. Vì vậy Kubernetes tách làm ba đối tượng.</p>
<div class="kv-grid">
<div class="kv"><span class="k">PersistentVolume — PV (ổ lưu bền)</span><span class="v">Cái tủ thật: một mẩu lưu trữ có dung lượng, thuộc về cả cụm, không thuộc namespace nào.</span></div>
<div class="kv"><span class="k">PersistentVolumeClaim — PVC (phiếu xin ổ)</span><span class="v">Phiếu thuê tủ: “tôi cần 1Gi, một node ghi được”. Phiếu nằm trong một namespace (khu riêng).</span></div>
<div class="kv"><span class="k">StorageClass (hạng lưu trữ)</span><span class="v">Loại tủ: ai đóng tủ, trả phiếu thì tủ bị huỷ hay giữ, đóng tủ lúc nào.</span></div>
<div class="kv"><span class="k">Provisioner (bộ cấp phát)</span><span class="v">Chương trình thật sự tạo ổ đĩa khi có phiếu mới.</span></div>
</div>
<p>Pod không trỏ vào PV. Pod trỏ vào <strong>tên PVC</strong>. Đây là LabFlow lưu tệp tải lên:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: bai-5-1
spec:
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: bai-5-1
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", 'echo "start $(hostname)" &gt;&gt; /data/history.log; sleep 3600']
          volumeMounts:
            - name: uploads
              mountPath: /data
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads</code></pre>
<p>PVC không ghi <code>storageClassName</code>, nên cụm gán hạng mặc định. <code>strategy: Recreate</code> nghĩa là xoá Pod cũ rồi mới tạo Pod mới, mục 7 giải thích vì sao. Deployment đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo PVC</span><span class="lz-d">Ứng dụng nói cần bao nhiêu và truy cập kiểu gì.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Tìm hoặc cấp PV</span><span class="lz-d">Có PV hợp thì gắn; không thì StorageClass gọi provisioner tạo mới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Bound (đã gắn)</span><span class="lz-d">Một PVC gắn với đúng một PV, hai chiều.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kubelet mount</span><span class="lz-d">Node của Pod gắn ổ vào thư mục rồi mới chạy container.</span></div>
</div>
<p>Để ý phạm vi: PV và StorageClass thuộc cả cụm, còn PVC nằm trong một namespace. Điều này quan trọng ở mục 8, và chương trình 06 ở mục 10 sẽ cho bạn thấy tận mắt.</p>

<h3>4. Cấp tĩnh: PVC tìm PV theo quy tắc nào</h3>
<p><strong>Static provisioning</strong> (cấp tĩnh) là quản trị viên tạo sẵn các PV, như đặt trước một dãy tủ. Một vòng điều khiển trong control plane (ban quản lý cụm) theo dõi PVC mới và ghép cặp. PV phải đạt <em>tất cả</em>:</p>
<ul>
<li>cùng <code>storageClassName</code>;</li>
<li>có đủ <code>accessModes</code> (kiểu truy cập) mà phiếu xin;</li>
<li>dung lượng <strong>bằng hoặc lớn hơn</strong> mức xin;</li>
<li>cùng <code>volumeMode</code> (mặc định <code>Filesystem</code>), và khớp <code>selector</code> nếu phiếu có ghi;</li>
<li>chưa gắn với phiếu nào khác.</li>
</ul>
<p>Trong nhiều PV cùng đạt, mã bộ điều khiển chọn cái <strong>nhỏ nhất</strong>. Mô phỏng đọc tệp <code>static.yaml</code> gồm ba PV (1Gi, 5Gi, 20Gi) và ba PVC. Mô phỏng bỏ qua <code>volumeMode</code>, <code>selector</code> và gắn trước, vì tệp không dùng tới.</p>
<p>Tệp <code>static.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-small
spec:
  storageClassName: manual
  capacity:
    storage: 1Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/small
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-medium
spec:
  storageClassName: manual
  capacity:
    storage: 5Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/medium
---
apiVersion: v1
kind: PersistentVolume
metadata:
  name: pv-large
spec:
  storageClassName: manual
  capacity:
    storage: 20Gi
  accessModes: ["ReadWriteOnce"]
  persistentVolumeReclaimPolicy: Retain
  hostPath:
    path: /var/labflow/large
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-db
spec:
  storageClassName: manual
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 3Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-shared
spec:
  storageClassName: manual
  accessModes: ["ReadWriteMany"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: claim-no-class
spec:
  storageClassName: ""
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/');
const docs = yaml.loadAll(fs.readFileSync(new URL('static.yaml', import.meta.url), 'utf8'));
const pvs = docs.filter((d) =&gt; d.kind === 'PersistentVolume');
const pvcs = docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim');
const gi = (q) =&gt; Number(String(q).replace('Gi', ''));
const taken = new Set();

function whyNot(pv, pvc) {
  if (taken.has(pv.metadata.name)) return 'đã gắn với claim khác (1 đổi 1)';
  if ((pv.spec.storageClassName ?? '') !== pvc.spec.storageClassName) return 'khác storageClassName';
  const missing = pvc.spec.accessModes.filter((m) =&gt; !pv.spec.accessModes.includes(m));
  if (missing.length) return &#96;không có access mode &#36;{missing}&#96;;
  if (gi(pv.spec.capacity.storage) &lt; gi(pvc.spec.resources.requests.storage)) return 'quá nhỏ';
  return null;
}

for (const pvc of pvcs) {
  const want = pvc.spec.resources.requests.storage;
  console.log(&#96;&#92;n&#36;{pvc.metadata.name}: xin &#36;{want}, &#36;{pvc.spec.accessModes}, class="&#36;{pvc.spec.storageClassName}"&#96;);
  const fit = [];
  for (const pv of pvs) {
    const reason = whyNot(pv, pvc);
    console.log(&#96;  &#36;{pv.metadata.name.padEnd(10)} &#36;{reason ? 'loại: ' + reason : 'đạt'}&#96;);
    if (!reason) fit.push(pv);
  }
  fit.sort((a, b) =&gt; gi(a.spec.capacity.storage) - gi(b.spec.capacity.storage));
  if (!fit.length) {
    console.log('  =&gt; PVC ở trạng thái Pending');
    continue;
  }
  taken.add(fit[0].metadata.name);
  console.log(&#96;  =&gt; Bound với &#36;{fit[0].metadata.name} (nhận &#36;{fit[0].spec.capacity.storage}, đã xin &#36;{want})&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/02-bind.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

claim-db: xin 3Gi, ReadWriteOnce, class="manual"
  pv-small   loại: quá nhỏ
  pv-medium  đạt
  pv-large   đạt
  =&gt; Bound với pv-medium (nhận 5Gi, đã xin 3Gi)

claim-shared: xin 1Gi, ReadWriteMany, class="manual"
  pv-small   loại: không có access mode ReadWriteMany
  pv-medium  loại: đã gắn với claim khác (1 đổi 1)
  pv-large   loại: không có access mode ReadWriteMany
  =&gt; PVC ở trạng thái Pending

claim-no-class: xin 1Gi, ReadWriteOnce, class=""
  pv-small   loại: khác storageClassName
  pv-medium  loại: đã gắn với claim khác (1 đổi 1)
  pv-large   loại: khác storageClassName
  =&gt; PVC ở trạng thái Pending</div>
<p>Đọc ba kết quả:</p>
<ul>
<li><code>claim-db</code> xin 3Gi nhưng nhận 5Gi. Phần dư không chia cho ai khác được.</li>
<li><code>claim-shared</code> đòi <code>ReadWriteMany</code>, không PV nào có. Nó chờ mãi ở <code>Pending</code>, không có hạn chót.</li>
<li><code>claim-no-class</code> ghi <code>""</code>, nghĩa là “chỉ nhận PV không thuộc hạng nào”. Cả ba PV đều thuộc hạng <code>manual</code> hoặc đã bị lấy.</li>
</ul>

<h3>5. Cấp phát động với StorageClass</h3>
<p>Tạo sẵn PV bằng tay không chịu được khi có hàng chục nhóm cùng xin. <strong>Dynamic provisioning</strong> (cấp phát động) làm ngược lại: có phiếu rồi mới đóng tủ. Bạn không viết PV nào cả.</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<table><thead><tr><th>Trường</th><th>Ý nghĩa</th><th>Không ghi thì sao</th></tr></thead><tbody>
<tr><td><code>provisioner</code></td><td>Chương trình nào tạo ổ</td><td>Bắt buộc phải có</td></tr>
<tr><td><code>reclaimPolicy</code></td><td>Xoá PVC thì ổ bị <code>Delete</code> hay <code>Retain</code> (giữ)</td><td><strong><code>Delete</code></strong></td></tr>
<tr><td><code>volumeBindingMode</code></td><td>Cấp ổ ngay hay đợi Pod đầu tiên</td><td><code>Immediate</code> (ngay)</td></tr>
<tr><td><code>allowVolumeExpansion</code></td><td>Có cho tăng dung lượng không</td><td>Không cho</td></tr>
<tr><td><code>parameters</code></td><td>Tham số riêng của từng provisioner (loại đĩa…)</td><td>Dùng mặc định của provisioner</td></tr>
</tbody></table>
<p><strong>Hạng mặc định</strong> được đánh dấu bằng annotation (ghi chú gắn vào đối tượng) <code>storageclass.kubernetes.io/is-default-class: "true"</code>. Cụm kind cài sẵn hạng tên <code>standard</code>: provisioner <code>rancher.io/local-path</code>, <code>reclaimPolicy: Delete</code>, <code>volumeBindingMode: WaitForFirstConsumer</code> (theo mã nguồn của kind). Cụm trên cloud có hạng mặc định khác, nên hãy xem bằng <code>kubectl get storageclass</code> trước khi tin.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ trống storageClassName và ghi storageClassName: "" là hai chuyện khác nhau.</strong> Bỏ trống: cụm điền hạng mặc định và cấp phát động. Ghi chuỗi rỗng: bạn <em>tắt</em> cấp phát động, chỉ nhận PV tạo tay không thuộc hạng nào. Một dòng “điền cho đủ trường” trong Helm values rỗng có thể khiến PVC chờ mãi. Cách tránh: không cần chọn hạng thì xoá hẳn dòng đó. Nếu cụm chưa có hạng mặc định, PVC bỏ trống vẫn tạo được và chờ; từ Kubernetes 1.28, khi có hạng mặc định thì control plane điền bổ sung.</p></div>
<div class="callout warn"><p><strong>Trên kind, con số dung lượng không phải là trần.</strong> Tài liệu của local-path-provisioner ghi rõ giới hạn dung lượng hiện bị bỏ qua: xin 1Gi vẫn ghi được nhiều hơn, cho tới khi đĩa của node đầy. Đừng thử bài “đầy ổ” trên kind rồi kết luận production cũng vậy. Ổ khối trên cloud thì có kích thước thật, xem <a href="/courses/cloud-aws/learn?lessonSlug=aws-4-3-ebs">AWS 4.3 — Ổ EBS</a>.</p></div>

<h3>6. WaitForFirstConsumer: đợi biết Pod ở đâu rồi mới đóng tủ</h3>
<p>Đĩa không phải lúc nào cũng gắn được vào mọi node. Đĩa khối của cloud thường nằm trong một <strong>zone</strong> (khu trung tâm dữ liệu), đĩa local thì nằm trên đúng một node. Nếu cấp đĩa trước khi biết Pod sẽ ở đâu, hai bên có thể lệch nhau. Giống như thuê tủ ở chi nhánh quận 1 rồi mới biết mình làm ca ở quận 9.</p>
<p>Tệp <code>zones.yaml</code> có hai node ở hai zone, Pod đòi <code>zone-b</code>:</p>
<pre><code class="language-yaml">nodes:
  - name: node-a
    zone: zone-a
  - name: node-b
    zone: zone-b
podNodeSelector:
  topology.kubernetes.io/zone: zone-b
volumeBindingMode: Immediate</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/storage-classes/');
console.log('Giả định: đĩa khối chỉ gắn được vào node cùng zone với nó.');
const cfg = yaml.load(fs.readFileSync(new URL('zones.yaml', import.meta.url), 'utf8'));
const key = 'topology.kubernetes.io/zone';

for (const mode of ['Immediate', 'WaitForFirstConsumer']) {
  console.log(&#96;&#92;nvolumeBindingMode: &#36;{mode}&#96;);
  const wanted = cfg.podNodeSelector[key];
  const allowed = cfg.nodes.filter((n) =&gt; n.zone === wanted);
  let diskZone;
  if (mode === 'Immediate') {
    diskZone = cfg.nodes[0].zone;
    console.log(&#96;  PVC vừa tạo -&gt; cấp đĩa NGAY ở &#36;{diskZone} (chưa biết Pod sẽ ở đâu)&#96;);
    console.log(&#96;  Pod đòi &#36;{wanted}&#96;);
  } else {
    console.log('  PVC vừa tạo -&gt; Pending, chưa cấp gì');
    console.log(&#96;  Pod đòi &#36;{wanted} -&gt; scheduler chọn node trước&#96;);
    diskZone = allowed[0]?.zone;
    if (diskZone) console.log(&#96;  cấp đĩa ở &#36;{diskZone}&#96;);
  }
  const ok = allowed.filter((n) =&gt; n.zone === diskZone);
  console.log(ok.length ? &#96;  =&gt; Pod chạy trên &#36;{ok[0].name}&#96; : '  =&gt; Pod Pending: không node nào vừa đúng zone Pod đòi, vừa gắn được đĩa');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/04-wffc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/storage-classes/
Giả định: đĩa khối chỉ gắn được vào node cùng zone với nó.

volumeBindingMode: Immediate
  PVC vừa tạo -&gt; cấp đĩa NGAY ở zone-a (chưa biết Pod sẽ ở đâu)
  Pod đòi zone-b
  =&gt; Pod Pending: không node nào vừa đúng zone Pod đòi, vừa gắn được đĩa

volumeBindingMode: WaitForFirstConsumer
  PVC vừa tạo -&gt; Pending, chưa cấp gì
  Pod đòi zone-b -&gt; scheduler chọn node trước
  cấp đĩa ở zone-b
  =&gt; Pod chạy trên node-b</div>
<p>Mô phỏng cố ý cho chế độ <code>Immediate</code> chọn zone đầu danh sách để lộ trường hợp xấu. Cụm thật có thể may mắn chọn đúng, và đó là lý do lỗi này lúc có lúc không. Mô phỏng không tính CPU, RAM hay taint (dấu “node này kén Pod”).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy PVC Pending là vội xoá đi làm lại.</strong> Với <code>WaitForFirstConsumer</code>, PVC chưa có Pod nào dùng thì <code>Pending</code> là <em>đúng thiết kế</em>. Trước khi sửa, chạy <code>kubectl describe pvc</code> và đọc phần Events (sự kiện). Chờ Pod đầu tiên khác hẳn với provisioner báo lỗi. Thêm một điều: đừng đặt <code>nodeName</code> trong Pod dùng chế độ này, vì nó bỏ qua scheduler (bộ xếp chỗ) và PVC sẽ kẹt <code>Pending</code>; hãy dùng <code>nodeSelector</code>.</p></div>

<h3>7. Access mode: “một lần” là một node, không phải một Pod</h3>
<table><thead><tr><th>Access mode (kiểu truy cập)</th><th>Viết tắt</th><th>Ý nghĩa</th></tr></thead><tbody>
<tr><td><code>ReadWriteOnce</code></td><td>RWO</td><td>Gắn đọc-ghi bởi <strong>một node</strong>. Nhiều Pod cùng node vẫn dùng chung được.</td></tr>
<tr><td><code>ReadOnlyMany</code></td><td>ROX</td><td>Nhiều node gắn chỉ đọc.</td></tr>
<tr><td><code>ReadWriteMany</code></td><td>RWX</td><td>Nhiều node cùng đọc-ghi. Cần loại lưu trữ hỗ trợ, ví dụ hệ tệp mạng như NFS.</td></tr>
<tr><td><code>ReadWriteOncePod</code></td><td>RWOP</td><td>Đúng <strong>một Pod</strong> trong cả cụm. Ổn định từ 1.29, chỉ cho volume CSI (chuẩn trình điều khiển lưu trữ).</td></tr>
</tbody></table>
<p>Access mode dùng để ghép phiếu với tủ và quyết định gắn ở đâu. Nó <strong>không phải khoá chống ghi</strong> sau khi đã gắn (trừ RWOP giới hạn số Pod). Muốn chỉ đọc thì đặt <code>readOnly: true</code> ở <code>volumeMounts</code>, như container <code>reader</code> ở mục 2.</p>
<p>Giờ tới chỗ đau thật. Deployment mặc định cập nhật cuốn chiếu (<code>RollingUpdate</code>): tạo Pod mới trước, Pod mới sẵn sàng rồi mới bỏ Pod cũ (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>). Với 1 bản sao và ổ mạng RWO, Pod mới rơi sang node khác thì không gắn được ổ, vì Pod cũ còn giữ. Chương trình 05 đọc chính <code>files.yaml</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes');
function mount(mode, pods) {
  const used = [];
  return pods.map(([pod, node]) =&gt; {
    let ok = true;
    if (mode === 'ReadWriteOnce') ok = used.every((n) =&gt; n === node);
    if (mode === 'ReadWriteOncePod') ok = used.length === 0;
    if (ok) used.push(node);
    return &#96;&#36;{pod}@&#36;{node}:&#36;{ok ? 'gắn được' : 'BỊ CHẶN'}&#96;;
  });
}
const pods = [['pod-1', 'node-a'], ['pod-2', 'node-a'], ['pod-3', 'node-b']];
for (const mode of ['ReadWriteOnce', 'ReadWriteOncePod', 'ReadWriteMany']) {
  console.log(&#96;&#36;{mode.padEnd(17)} &#36;{mount(mode, pods).join('  ')}&#96;);
}

const file = process.argv[2] ?? new URL('k8s/files.yaml', import.meta.url);
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const pvc = docs.find((d) =&gt; d.kind === 'PersistentVolumeClaim');
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const mode = pvc.spec.accessModes[0];
const strategy = dep.spec.strategy?.type ?? 'RollingUpdate';
console.log(&#96;&#92;nCập nhật &#36;{dep.metadata.name}: strategy=&#36;{strategy}, PVC=&#36;{mode}&#96;);
console.log('Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).');
if (strategy === 'Recreate') {
  console.log('  1. xoá Pod cũ trên node-a, đĩa được nhả');
  console.log(&#96;  2. tạo Pod mới: &#36;{mount(mode, [['pod-moi', 'node-b']])[0]}&#96;);
  console.log('  =&gt; cập nhật xong, đổi lại có một khoảng không có Pod nào phục vụ');
} else {
  const r = mount(mode, [['pod-cu', 'node-a'], ['pod-moi', 'node-b']]);
  console.log(&#96;  1. tạo Pod mới TRƯỚC khi xoá Pod cũ: &#36;{r[1]}&#96;);
  console.log(r[1].endsWith('BỊ CHẶN') ? '  =&gt; Pod mới không Ready, Pod cũ không bị xoá: rollout kẹt' : '  =&gt; cập nhật xong');
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/05-access.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes
ReadWriteOnce     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:BỊ CHẶN
ReadWriteOncePod  pod-1@node-a:gắn được  pod-2@node-a:BỊ CHẶN  pod-3@node-b:BỊ CHẶN
ReadWriteMany     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:gắn được

Cập nhật labflow-files: strategy=Recreate, PVC=ReadWriteOnce
Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).
  1. xoá Pod cũ trên node-a, đĩa được nhả
  2. tạo Pod mới: pod-moi@node-b:gắn được
  =&gt; cập nhật xong, đổi lại có một khoảng không có Pod nào phục vụ</div>
<p>Bây giờ chép <code>k8s/files.yaml</code> thành <code>files-rolling.yaml</code> (đặt cạnh thư mục <code>k8s/</code>), chỉ đổi <code>Recreate</code> thành <code>RollingUpdate</code>, rồi chạy lại:</p>
<pre><code class="language-bash">node chay/k8s-5-1-volume/05-access.mjs chay/k8s-5-1-volume/files-rolling.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/#access-modes
ReadWriteOnce     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:BỊ CHẶN
ReadWriteOncePod  pod-1@node-a:gắn được  pod-2@node-a:BỊ CHẶN  pod-3@node-b:BỊ CHẶN
ReadWriteMany     pod-1@node-a:gắn được  pod-2@node-a:gắn được  pod-3@node-b:gắn được

Cập nhật labflow-files: strategy=RollingUpdate, PVC=ReadWriteOnce
Giả định: đĩa mạng, và Pod mới bị xếp sang node-b (Pod cũ ở node-a).
  1. tạo Pod mới TRƯỚC khi xoá Pod cũ: pod-moi@node-b:BỊ CHẶN
  =&gt; Pod mới không Ready, Pod cũ không bị xoá: rollout kẹt</div>
<p>Trên cụm thật, triệu chứng thường là Pod mới kẹt ở <code>ContainerCreating</code> với sự kiện kiểu <code>Multi-Attach</code> (một ổ bị đòi gắn hai nơi). Trên kind bạn khó thấy nó: ổ local-path buộc vào một node, nên scheduler xếp Pod mới vào đúng node đó và RWO cho phép. <code>Recreate</code> tránh kẹt nhưng đổi lại có thời gian chết. Nếu cần nhiều bản sao, mỗi bản một ổ riêng, đó là việc của <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet ở bài 5.2</a>.</p>

<h3>8. Reclaim policy: lệnh xoá nào làm mất dữ liệu thật</h3>
<p><strong>Reclaim policy</strong> (chính sách thu hồi) trả lời: phiếu bị huỷ thì tủ ra sao. <code>Delete</code> xoá PV <em>và cả ổ thật phía sau</em>. <code>Retain</code> giữ lại, PV chuyển sang <code>Released</code> (đã nhả) và chờ người xử lý. (<code>Recycle</code> đã bị đánh dấu lỗi thời, đừng dùng.)</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/');
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const keep = load('k8s/storageclass-keep.yaml')[0];
const standard = { metadata: { name: 'standard' }, reclaimPolicy: 'Delete' };

function run(sc) {
  const policy = sc.reclaimPolicy ?? 'Delete';
  const disk = new Map();
  let pv = null;
  const show = (step, pvc) =&gt; {
    const p = pv ? &#96;&#36;{pv.phase}&#96; : 'không có';
    console.log(&#96;  &#36;{step.padEnd(30)} PVC=&#36;{pvc.padEnd(9)} PV=&#36;{p.padEnd(10)} dữ liệu=&#36;{disk.size ? 'còn' : 'không'}&#96;);
  };
  console.log(&#96;&#92;nStorageClass &#36;{sc.metadata.name} (reclaimPolicy: &#36;{policy})&#96;);
  show('1. tạo PVC, chưa có Pod', 'Pending');
  pv = { phase: 'Bound', claimRef: 'labflow-ledger' };
  show('2. Pod được xếp, cấp phát PV', 'Bound');
  disk.set('ledger.txt', 'dat phong LAB-01');
  show('3. Pod ghi tệp', 'Bound');
  show('4. xoá Pod', 'Bound');
  if (policy === 'Delete') {
    pv = null;
    disk.clear();
    show('5. xoá PVC', 'đã xoá');
    return;
  }
  pv.phase = 'Released';
  show('5. xoá PVC', 'đã xoá');
  show('6. tạo PVC mới đòi PV này', 'Pending');
  delete pv.claimRef;
  pv.phase = 'Available';
  show('7. admin xoá claimRef', 'Pending');
  pv.phase = 'Bound';
  show('8. gắn lại', 'Bound');
}

run(standard);
run(keep);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/03-vong-doi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/

StorageClass standard (reclaimPolicy: Delete)
  1. tạo PVC, chưa có Pod        PVC=Pending   PV=không có   dữ liệu=không
  2. Pod được xếp, cấp phát PV   PVC=Bound     PV=Bound      dữ liệu=không
  3. Pod ghi tệp                 PVC=Bound     PV=Bound      dữ liệu=còn
  4. xoá Pod                     PVC=Bound     PV=Bound      dữ liệu=còn
  5. xoá PVC                     PVC=đã xoá    PV=không có   dữ liệu=không

StorageClass labflow-keep (reclaimPolicy: Retain)
  1. tạo PVC, chưa có Pod        PVC=Pending   PV=không có   dữ liệu=không
  2. Pod được xếp, cấp phát PV   PVC=Bound     PV=Bound      dữ liệu=không
  3. Pod ghi tệp                 PVC=Bound     PV=Bound      dữ liệu=còn
  4. xoá Pod                     PVC=Bound     PV=Bound      dữ liệu=còn
  5. xoá PVC                     PVC=đã xoá    PV=Released   dữ liệu=còn
  6. tạo PVC mới đòi PV này      PVC=Pending   PV=Released   dữ liệu=còn
  7. admin xoá claimRef          PVC=Pending   PV=Available  dữ liệu=còn
  8. gắn lại                     PVC=Bound     PV=Bound      dữ liệu=còn</div>
<p>Dưới đây là hai nhóm lệnh thật: đổi reclaim policy của PV, và gắn lại một PV <code>Released</code> (dòng 7 và 8 của mô phỏng, bạn phải tự làm bằng tay). Cả hai tác động lên tài nguyên tạo ở mục 10, nên hãy đọc ở đây và <strong>chưa chạy vội</strong>. Mỗi nhóm có thời điểm riêng:</p>
<table><thead><tr><th>Nhóm lệnh</th><th>Chạy khi nào</th><th>Trạng thái lúc đó</th></tr></thead><tbody>
<tr><td>Đổi reclaim policy</td><td>Sau Bước 1 của mục 10, trước khi PVC bị xoá (Bước 6 xoá nó)</td><td>PVC và PV đang <code>Bound</code></td></tr>
<tr><td>Gắn lại PV</td><td>Chỉ sau Bước 6 của mục 10</td><td>PVC <code>labflow-ledger</code> không còn, PV của nó đang <code>Released</code></td></tr>
</tbody></table>
<h4>Đổi chính sách của một PV đã tồn tại</h4>
<p><code>reclaimPolicy</code> của StorageClass chỉ được <strong>chép vào PV một lần, lúc cấp ổ</strong>, thành trường <code>spec.persistentVolumeReclaimPolicy</code>. Từ đó PV mang chính sách của riêng nó. PV cũ đã cấp từ hạng <code>Delete</code> không tự đổi khi sau này bạn dùng hạng khác. Ví dụ: ổ của <code>labflow-uploads</code> được cấp từ <code>standard</code> nên vẫn là <code>Delete</code>, dù cụm đã có thêm <code>labflow-keep</code>. Muốn giữ ổ đó, sửa chính PV (lấy tên PV ở cột VOLUME của <code>kubectl get pvc</code>, thay vào <code>TEN-PV</code>):</p>
<pre><code class="language-bash">kubectl -n bai-5-1 get pvc
kubectl patch pv TEN-PV -p '{"spec":{"persistentVolumeReclaimPolicy":"Retain"}}'
kubectl get pv TEN-PV</code></pre>
<div class="callout danger"><p><strong>Chạy lệnh này TRƯỚC khi xoá PVC.</strong> Xoá PVC khi PV còn là <code>Delete</code> thì ổ bị huỷ, đổi chính sách sau đó không cứu được. Kiểm cột RECLAIM POLICY đã là <code>Retain</code> rồi mới xoá.</p></div>
<h4>Gắn lại một PV Released</h4>
<p><strong>Chỉ chạy nhóm này sau Bước 6 của mục 10.</strong> Lúc đó PVC <code>labflow-ledger</code> đã bị xoá, PV của nó đang <code>Released</code>; còn ngay sau Bước 1 thì cả hai vẫn <code>Bound</code>, chưa có gì để gắn lại. Cần hai việc. <strong>Một</strong>, gỡ <code>claimRef</code> (dòng ghi tên phiếu cũ) để PV về <code>Available</code>. <strong>Hai</strong>, tạo PVC mới có <code>volumeName</code>. Trường này là tên của đúng PV bạn muốn nhận: thay vì để cụm tự chọn một tủ vừa ý, phiếu ghi thẳng số tủ.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  storageClassName: labflow-keep
  volumeName: TEN-PV
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi</code></pre>
<p>PVC này phải khớp với PV, nếu không nó đứng ở <code>Pending</code>:</p>
<table><thead><tr><th>Trường của PVC</th><th>Điều kiện</th></tr></thead><tbody>
<tr><td><code>volumeName</code></td><td>Đúng tên PV cần lấy lại</td></tr>
<tr><td><code>storageClassName</code></td><td>Giống của PV, ở đây là <code>labflow-keep</code></td></tr>
<tr><td><code>accessModes</code></td><td>PV phải có kiểu được xin</td></tr>
<tr><td><code>resources.requests.storage</code></td><td>Không lớn hơn dung lượng của PV</td></tr>
</tbody></table>
<p>Chạy <code>kubectl get pv</code>, lấy tên PV có cột CLAIM là <code>bai-5-1/labflow-ledger</code>. Thay tên đó vào <code>TEN-PV</code> ở cả lệnh lẫn tệp rồi chạy. Bước 6 đã xoá namespace nên dòng đầu tạo lại nó:</p>
<pre><code class="language-bash">kubectl create namespace bai-5-1
kubectl patch pv TEN-PV --type=json -p '[{"op":"remove","path":"/spec/claimRef"}]'
kubectl apply -f chay/k8s-5-1-volume/extra/rebind-pvc.yaml
kubectl -n bai-5-1 get pvc labflow-ledger
kubectl get pv TEN-PV</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — cần thấy:</strong> PVC và PV đều <code>Bound</code>, cột VOLUME của PVC đúng là tên PV cũ. Chạy lệnh patch và <code>apply</code> liền nhau: khi PV đã <code>Available</code>, một PVC khác cùng hạng và hợp điều kiện có thể nhận mất nó. Trước khi gỡ <code>claimRef</code>, hãy chắc dữ liệu trên ổ được phép giao cho phiếu mới.</p></div>
<p>Hai điều cần nhớ. Một: xoá <strong>Pod</strong> không đụng tới dữ liệu. Hai: PV <code>Released</code> <strong>không tự nhận phiếu mới</strong>, vì nó còn ghi tên phiếu cũ trong <code>claimRef</code> và dữ liệu của người cũ còn đó. Quản trị viên phải chủ động gỡ.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Available</div><div class="lz-nsub">Tủ trống, chưa ai thuê.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bound</div><div class="lz-nsub">Đã gắn với một PVC.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Released</div><div class="lz-nsub">PVC đã xoá, ổ chưa được thu hồi.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Failed</div><div class="lz-nsub">Việc thu hồi tự động bị lỗi.</div></div></div>
</div>
<p>Có một lưới an toàn nhỏ: xoá PVC đang được Pod dùng thì nó chỉ chuyển sang <code>Terminating</code> và chờ, nhờ finalizer (chốt chặn xoá) <code>kubernetes.io/pvc-protection</code>. Chốt này chỉ <em>hoãn</em>. Pod biến mất thì PVC bị xoá thật.</p>
<div class="callout danger"><p><strong>Nếu ai đó gõ <code>kubectl delete namespace</code> thì sao?</strong> PVC nằm trong namespace nên bị xoá theo, cùng với các Pod giữ chốt. Với hạng <code>Delete</code> (mặc định), ổ thật bị huỷ. Lệnh <code>kubectl delete -k</code> trên thư mục có tệp PVC cũng xoá PVC. Phòng: dữ liệu quan trọng dùng <code>Retain</code>, tách PVC khỏi bộ manifest hay xoá đi dựng lại, giới hạn ai được quyền xoá (bài 8.1), và vẫn phải có bản sao lưu.</p></div>
<p><strong>Tăng dung lượng</strong> chỉ làm được khi StorageClass có <code>allowVolumeExpansion: true</code> và trình điều khiển hỗ trợ. Bạn sửa <code>resources.requests.storage</code> của PVC lên số lớn hơn; không thu nhỏ ổ đã cấp được. Hạng <code>standard</code> của kind không bật cờ này.</p>

<h3>9. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">ghi sổ</span><span class="lz-d">Lưu PVC, PV, StorageClass. Đây chỉ là bản ghi, không chứa dữ liệu của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Controller manager</span><span class="lz-t">ghép cặp</span><span class="lz-d">Bộ điều khiển PV gắn PVC với PV và theo dõi vòng đời.</span></div>
<div class="lz-step"><span class="lz-k">Provisioner</span><span class="lz-t">tạo ổ</span><span class="lz-d">Thường là một Pod riêng; trên kind nó ở namespace local-path-storage.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler</span><span class="lz-t">chọn node</span><span class="lz-d">Tính cả việc ổ gắn được ở đâu.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet + runtime</span><span class="lz-t">gắn và chạy</span><span class="lz-d">Mount ổ trên node, rồi đưa thư mục vào container.</span></div>
</div>
<p>“Gắn” ở bước cuối là mount của Linux, cùng cơ chế đã gặp ở <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-9-6-mount">Hệ điều hành 9.5 — Điểm gắn và bind mount</a>.</p>

<h3>10. Chạy thử từng bước trên cụm kind</h3>
<p>Ba tệp còn lại của thư mục <code>k8s/</code>: namespace, một PVC dùng hạng giữ lại kèm Pod, và mục lục Kustomize. Sau đó là hai tệp trong <code>extra/</code>, sẽ dùng ở Bước 4.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-1</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  storageClassName: labflow-keep
  accessModes:
    - ReadWriteOnce
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-ledger
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: ledger
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: labflow-ledger</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - storageclass-keep.yaml
  - files.yaml
  - ledger.yaml</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: lonely
  namespace: bai-5-1
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shared
  namespace: bai-5-1
spec:
  accessModes: ["ReadWriteMany"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: v1
kind: Pod
metadata:
  name: shared-user
  namespace: bai-5-1
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: app
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]
      volumeMounts:
        - name: data
          mountPath: /data
  volumes:
    - name: data
      persistentVolumeClaim:
        claimName: shared</code></pre>
<p>Trước khi áp lên cụm, kiểm lại tệp. Tới đây bạn đã có đủ mọi tệp mà hai chương trình sau cần: <code>namespace.yaml</code>, <code>ledger.yaml</code>, <code>kustomization.yaml</code> và hai tệp trong <code>extra/</code> ở ngay trên; <code>scratch-pod.yaml</code> ở mục 2; <code>files.yaml</code> ở mục 3; <code>static.yaml</code> ở mục 4; <code>storageclass-keep.yaml</code> ở mục 5; <code>extra/rebind-pvc.yaml</code> ở mục 8. Thiếu tệp nào, chương trình sẽ dừng với lỗi không tìm thấy tệp.</p>
<p>Chương trình 01 đọc lại các tệp YAML mô tả đối tượng, để chắc không tệp nào hỏng thụt lề:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = new URL('.', import.meta.url);
const files = ['k8s/namespace.yaml', 'k8s/scratch-pod.yaml', 'k8s/files.yaml', 'k8s/storageclass-keep.yaml', 'k8s/ledger.yaml', 'extra/lonely-pvc.yaml', 'extra/rwx.yaml', 'extra/rebind-pvc.yaml', 'static.yaml'];
for (const f of files) {
  for (const doc of yaml.loadAll(fs.readFileSync(new URL(f, dir), 'utf8'))) {
    console.log(&#96;&#36;{f.padEnd(28)} &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml           Namespace/bai-5-1
k8s/scratch-pod.yaml         Pod/labflow-scratch
k8s/files.yaml               PersistentVolumeClaim/labflow-uploads
k8s/files.yaml               Deployment/labflow-files
k8s/storageclass-keep.yaml   StorageClass/labflow-keep
k8s/ledger.yaml              PersistentVolumeClaim/labflow-ledger
k8s/ledger.yaml              Pod/labflow-ledger
extra/lonely-pvc.yaml        PersistentVolumeClaim/lonely
extra/rwx.yaml               PersistentVolumeClaim/shared
extra/rwx.yaml               Pod/shared-user
extra/rebind-pvc.yaml        PersistentVolumeClaim/labflow-ledger
static.yaml                  PersistentVolume/pv-small
static.yaml                  PersistentVolume/pv-medium
static.yaml                  PersistentVolume/pv-large
static.yaml                  PersistentVolumeClaim/claim-db
static.yaml                  PersistentVolumeClaim/claim-shared
static.yaml                  PersistentVolumeClaim/claim-no-class</div>
<p>Chương trình 06 dựng cả thư mục <code>k8s/</code> bằng <code>kubectl kustomize</code> thật, rồi in đối tượng nào thuộc namespace. Nó <strong>cần lệnh <code>kubectl</code> đã cài sẵn</strong> trên máy (đã cài ở bài 0.1), nhưng không cần cụm đang chạy:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const dir = fileURLToPath(new URL('k8s', import.meta.url));
const out = execFileSync('kubectl', ['kustomize', dir], { env, encoding: 'utf8' });
for (const d of yaml.loadAll(out)) {
  const where = d.metadata.namespace ? &#96;namespace=&#36;{d.metadata.namespace}&#96; : 'cấp cụm (không thuộc namespace)';
  console.log(&#96;&#36;{d.kind.padEnd(22)} &#36;{d.metadata.name.padEnd(16)} &#36;{where}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-1-volume/06-kustomize.mjs</code></pre>
<div class="out">Namespace              bai-5-1          cấp cụm (không thuộc namespace)
StorageClass           labflow-keep     cấp cụm (không thuộc namespace)
PersistentVolumeClaim  labflow-ledger   namespace=bai-5-1
PersistentVolumeClaim  labflow-uploads  namespace=bai-5-1
Deployment             labflow-files    namespace=bai-5-1
Pod                    labflow-ledger   namespace=bai-5-1</div>
<p>Đúng như mục 3 và mục 8 đã nói: <code>StorageClass</code> đứng ngoài namespace, còn hai PVC nằm trong <code>bai-5-1</code>. PV cũng đứng ngoài namespace, nhưng không có trong danh sách vì bạn không viết PV nào.</p>
<p><strong>Bước 1 — xem hạng sẵn có, rồi áp bài.</strong></p>
<pre><code class="language-bash">kubectl get storageclass
kubectl apply -k chay/k8s-5-1-volume/k8s
kubectl -n bai-5-1 get pvc,pods -o wide
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hạng <code>standard</code> có chữ <code>(default)</code>, cột VOLUMEBINDINGMODE là <code>WaitForFirstConsumer</code>. Sau vài chục giây (lần đầu còn kéo ảnh), hai PVC ở <code>Bound</code>, hai Pod ở <code>Running</code>. Hai PV xuất hiện dù bạn không viết PV nào: một cái RECLAIM POLICY là <code>Delete</code>, một cái là <code>Retain</code>. <strong>Đạt khi:</strong> bạn chỉ ra được PV nào thuộc PVC nào qua cột CLAIM.</p></div>
<p>Tuỳ chọn, và đây là lúc làm: muốn giữ ổ của <code>labflow-uploads</code> thì chạy các lệnh ở phần "Đổi chính sách của một PV đã tồn tại" (mục 8). Phải làm trước Bước 6. Lệnh gắn lại thì để sau Bước 6.</p>
<p><strong>Bước 2 — nhìn thấy dữ liệu sống qua Pod.</strong></p>
<pre><code class="language-bash">kubectl -n bai-5-1 rollout restart deployment/labflow-files
kubectl -n bai-5-1 rollout status deployment/labflow-files
kubectl -n bai-5-1 exec deployment/labflow-files -- cat /data/history.log</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> tệp có hai dòng <code>start …</code> với hai tên Pod khác nhau. Dòng đầu do Pod đã chết ghi. <strong>Đạt khi:</strong> đếm được đúng số dòng bằng số Pod từng chạy.</p></div>
<p><strong>Bước 3 — tìm tệp ở đâu thật.</strong> Mỗi node của kind là một container Docker. Lấy tên node ở cột NODE của Pod, thay vào <code>TEN-NODE</code>:</p>
<pre><code class="language-bash">kubectl -n bai-5-1 get pods -o wide
docker exec TEN-NODE ls /var/local-path-provisioner
kubectl get pv -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bên trong node của Pod <code>labflow-ledger</code> có thư mục với tên bắt đầu bằng tên PV, dạng <code>pvc-…_bai-5-1_labflow-ledger</code> (tên PV, namespace, tên PVC, nối bằng dấu gạch dưới). Trong YAML của PV, <code>spec.nodeAffinity</code> ghim ổ vào đúng node đó qua nhãn <code>kubernetes.io/hostname</code>. <strong>Đạt khi:</strong> tên node trong PV trùng cột NODE của Pod. Hệ quả: <code>kind delete cluster</code> xoá container node, dữ liệu đi theo.</p></div>
<p><strong>Bước 4 — hai kiểu Pending.</strong> Dùng hai tệp <code>extra/lonely-pvc.yaml</code> và <code>extra/rwx.yaml</code> đã in ở đầu mục này.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-1-volume/extra/lonely-pvc.yaml
kubectl apply -f chay/k8s-5-1-volume/extra/rwx.yaml
kubectl -n bai-5-1 describe pvc lonely
kubectl -n bai-5-1 describe pvc shared</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cả hai <code>Pending</code>. Events của <code>lonely</code> nói đang đợi Pod đầu tiên (<code>WaitForFirstConsumer</code>). Events của <code>shared</code> báo cấp phát thất bại, vì mã của local-path-provisioner chỉ nhận RWO và RWOP khi dùng đĩa của node. <strong>Đạt khi:</strong> bạn nói được cái nào là bình thường, cái nào là lỗi.</p></div>
<p><strong>Bước 5 — emptyDir mất cùng Pod.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-1-volume/k8s/scratch-pod.yaml
kubectl -n bai-5-1 wait --for=condition=Ready pod/labflow-scratch --timeout=120s
kubectl -n bai-5-1 exec labflow-scratch -c reader -- cat /input/tick.log
kubectl -n bai-5-1 exec labflow-scratch -c reader -- touch /input/x
kubectl -n bai-5-1 delete pod labflow-scratch
kubectl apply -f chay/k8s-5-1-volume/k8s/scratch-pod.yaml
kubectl -n bai-5-1 wait --for=condition=Ready pod/labflow-scratch --timeout=120s
kubectl -n bai-5-1 exec labflow-scratch -c reader -- cat /input/tick.log</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh <code>cat</code> đầu in vài mốc giờ do <code>writer</code> ghi. Lệnh <code>touch</code> thất bại vì hệ tệp chỉ đọc. Sau khi xoá và tạo lại Pod, các mốc giờ cũ không còn. <strong>Đạt khi:</strong> dòng đầu tiên của tệp lần sau mới hơn dòng đầu tiên lần trước.</p></div>
<p><strong>Bước 6 — xoá và xem ai còn sống.</strong></p>
<pre><code class="language-bash">kubectl delete namespace bai-5-1
kubectl get pv</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> PV của <code>labflow-uploads</code> biến mất (có thể trễ một chút). PV của <code>labflow-ledger</code> còn, STATUS là <code>Released</code>. <strong>Đạt khi:</strong> đúng một PV còn lại (hai, nếu bạn đã đổi PV của <code>labflow-uploads</code> sang <code>Retain</code> theo mục 8). Muốn tập gắn lại PV của <code>labflow-ledger</code> (phần "Gắn lại một PV Released", mục 8) thì làm ngay lúc này, xong xoá namespace lần nữa. Dọn bằng <code>kubectl delete pv TEN-PV</code> và <code>kubectl delete storageclass labflow-keep</code>; với <code>Retain</code>, xoá đối tượng PV chưa xoá thư mục trên node.</p></div>

<h3>11. cuongthai.com: một VPS thì đã cần PVC chưa</h3>
<p>Chưa. cuongthai.com chạy Docker Compose trên một VPS: PostgreSQL ghi vào đĩa của đúng máy đó, ảnh và video nằm trên Cloudflare R2. Named volume của Compose đủ dùng, vì không có node thứ hai để Pod chạy sang. PVC và StorageClass đáng giá khi có nhiều node, nhiều nhóm cùng xin lưu trữ, và có loại đĩa mạng gắn được sang máy khác.</p>
<div class="note-ct"><p><strong>Chuyện thật.</strong> Ngày 18/08/2026, một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB. Trước đó, cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Trên Kubernetes, điều gì giúp? Ổ khối cấp riêng cho CSDL tách nó khỏi đĩa chứa ảnh container và tệp tạm. Điều gì <em>không</em> giúp? Dùng ổ local trên cùng đĩa node (như kind) thì vẫn chung một đĩa, và con số trong PVC không chặn được gì. Chuyển sang cụm không tự dọn đĩa cho bạn. Xem lại <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-4-day-dia">Deploy VPS 8.4 — ENOSPC</a>.</p></div>
<p>Cũng đừng đổi tệp người dùng từ lưu trữ đối tượng (R2, S3) sang PVC chỉ vì “lên Kubernetes”. Giữ ứng dụng không trạng thái thì nhân bản dễ hơn nhiều (<a href="/courses/system-design/learn?lessonSlug=sysd-3-4-luu-tru">Thiết kế hệ thống 3.4</a>).</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Đội nền tảng định nghĩa vài StorageClass có tên nói lên mục đích. Đội ứng dụng chỉ viết PVC, trong Git, được review như mã.</li>
<li>Dữ liệu production dùng hạng <code>Retain</code>. Dev và preview dùng <code>Delete</code> để khỏi tích rác và tiền đĩa.</li>
<li>Có cảnh báo khi ổ gần đầy, và rà định kỳ PV <code>Released</code> hay PVC không Pod nào dùng, vì đĩa cloud vẫn tính tiền khi nằm không.</li>
<li>PV không phải bản sao lưu. Sao lưu để ở chỗ khác và có diễn tập khôi phục (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>, và <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a> cho nền).</li>
<li>CSDL production thường dùng dịch vụ được quản lý hoặc operator (phần mềm tự động hoá việc vận hành); cân ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>(Intern/fresher) “PV, PVC, StorageClass khác nhau thế nào?”</strong> Mẫu: PV là ổ thật ở cấp cụm; PVC là yêu cầu xin ổ trong một namespace, Pod trỏ vào PVC; StorageClass mô tả cách cấp ổ tự động. <em>Hỏi tiếp:</em> vì sao Pod không trỏ thẳng vào PV? Để manifest ứng dụng không phụ thuộc loại đĩa, mang sang cụm khác vẫn dùng được. <em>Lỗi hay gặp:</em> nói PVC “chứa dữ liệu”.</p>
<p><strong>(Fresher) “PVC đứng Pending, bạn làm gì?”</strong> Mẫu: <code>describe pvc</code> đọc Events; kiểm hạng có tồn tại, có hạng mặc định không; chế độ <code>WaitForFirstConsumer</code> thì xem Pod dùng nó; kiểm access mode và dung lượng provisioner hỗ trợ; xem log provisioner. <em>Hỏi tiếp:</em> vì sao có chế độ đợi Pod? Để cấp ổ đúng zone/node mà Pod chạy được. <em>Lỗi hay gặp:</em> xoá đi tạo lại mà không đọc sự kiện.</p>
<p><strong>(1–2 năm) “Deployment 3 bản sao dùng chung một PVC RWO được không?”</strong> Mẫu: chỉ khi cả ba cùng một node; khác node thì Pod không gắn được ổ mạng. Cần RWX nếu thật sự chung tệp, hoặc StatefulSet để mỗi bản một ổ, hoặc đưa tệp sang lưu trữ đối tượng. <em>Hỏi tiếp:</em> vì sao ba tiến trình PostgreSQL không nên chung một thư mục dữ liệu? Vì một thư mục dữ liệu chỉ dành cho một máy chủ; nhiều bản phải nhân bản qua giao thức của CSDL. <em>Lỗi hay gặp:</em> hiểu RWO là “một Pod”.</p>
<p><strong>(3+ năm) “Có người xoá nhầm namespace production, dữ liệu còn không?”</strong> Mẫu: tuỳ reclaim policy của PV. <code>Retain</code> thì PV ở <code>Released</code>: gỡ <code>claimRef</code> bằng <code>kubectl patch pv</code>, rồi tạo PVC mới có <code>volumeName</code> là tên PV đó, cùng <code>storageClassName</code>, access mode khớp và dung lượng xin không lớn hơn PV (lệnh và YAML ở mục 8); <code>Delete</code> thì ổ bị huỷ, chỉ còn bản sao lưu hoặc snapshot (ảnh chụp ổ). <em>Hỏi tiếp:</em> vì sao <code>Retain</code> chưa đủ? Nó không cứu được khi đĩa hỏng hay ứng dụng ghi sai dữ liệu. <em>Lỗi hay gặp:</em> coi PV là bản sao lưu.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/k8s-5-1-volume/02-bind.mjs</code>. Trong <code>static.yaml</code>, thêm <code>ReadWriteMany</code> vào <code>accessModes</code> của <code>pv-large</code>, chạy lại và giải thích vì sao <code>claim-shared</code> đổi kết quả.</li>
<li>Trong <code>zones.yaml</code>, đổi <code>podNodeSelector</code> thành <code>zone-a</code>, chạy <code>04-wffc.mjs</code>. Vì sao lần này <code>Immediate</code> “may” đúng?</li>
<li>Trong <code>k8s/storageclass-keep.yaml</code>, đổi <code>Retain</code> thành <code>Delete</code>, chạy <code>03-vong-doi.mjs</code>, so hai khối kết quả. Đổi lại như cũ.</li>
<li>Nếu có cụm kind: làm 6 bước ở mục 10, ghi lại STATUS của từng PVC và PV sau mỗi bước.</li>
</ol><p><strong>Đạt khi:</strong> ở bước 1, <code>claim-shared</code> chuyển từ <code>Pending</code> sang <code>Bound với pv-large</code>; ở bước 3, khối <code>labflow-keep</code> dừng ở dòng 5 với dữ liệu <code>không</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Volume (ổ gắn thêm)</span><span class="v">Thư mục khai ở cấp Pod, container gắn vào bằng volumeMounts.</span></div>
<div class="kv"><span class="k">PersistentVolume (ổ lưu bền)</span><span class="v">Tài nguyên lưu trữ cấp cụm.</span></div>
<div class="kv"><span class="k">PersistentVolumeClaim (phiếu xin ổ)</span><span class="v">Yêu cầu dung lượng và kiểu truy cập trong một namespace.</span></div>
<div class="kv"><span class="k">StorageClass (hạng lưu trữ)</span><span class="v">Công thức cấp ổ: provisioner, chính sách thu hồi, thời điểm gắn.</span></div>
<div class="kv"><span class="k">Dynamic provisioning (cấp phát động)</span><span class="v">Tự tạo PV khi có PVC.</span></div>
<div class="kv"><span class="k">Reclaim policy (chính sách thu hồi)</span><span class="v">Số phận của ổ khi PVC bị xoá: Delete hoặc Retain.</span></div>
<div class="kv"><span class="k">Access mode (kiểu truy cập)</span><span class="v">Bao nhiêu node hoặc Pod được gắn, đọc hay ghi.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li><code>emptyDir</code> sống cùng Pod; dữ liệu cần sống lâu hơn thì dùng PVC.</li>
<li>Pod trỏ vào PVC, PVC gắn một-một với PV, StorageClass lo việc tạo PV.</li>
<li>Không ghi <code>storageClassName</code> là dùng hạng mặc định; ghi <code>""</code> là tắt cấp phát động.</li>
<li><code>WaitForFirstConsumer</code> làm PVC <code>Pending</code> cho tới khi có Pod, và nhờ vậy ổ được đặt đúng chỗ.</li>
<li>RWO tính theo node; muốn đúng một Pod thì dùng RWOP.</li>
<li>Mặc định của StorageClass là <code>Delete</code>: xoá PVC là mất ổ, và PV không bao giờ thay được bản sao lưu.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes — tài liệu chính thức</span><span class="lc-sub">Vòng đời, quy tắc gắn, access mode, reclaim policy, tăng dung lượng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/storage-classes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Storage Classes</span><span class="lc-sub">Từng trường của StorageClass, hạng mặc định và volumeBindingMode.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/storage/volume-types/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Volume types — tra cứu</span><span class="lc-sub">emptyDir, hostPath, local và các loại khác, kèm cảnh báo bảo mật.</span></span>
</a>
<a class="link-card" href="https://github.com/rancher/local-path-provisioner" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">local-path-provisioner</span><span class="lc-sub">Bộ cấp phát mà kind dùng; đọc mục hạn chế để biết vì sao dung lượng không được áp.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.2 — StatefulSets|||5.2 — StatefulSet",
      slug: "k8s-5-2-statefulset",
      type: "LESSON",
      isFreePreview: true,
      description: "StatefulSet cho mỗi Pod tên cố định, DNS riêng và PVC riêng: thứ tự tạo và cập nhật, partition, giữ hay xoá ổ đĩa, và vì sao không được ép xoá bừa.",
      content: `${SL('k8s-05-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.2 · StatefulSet</span>
<h2>A StatefulSet gives each Pod a lasting name and disk, but it does not copy your data for you</h2>
<p class="lead">Three database copies are not like three API copies: each holds its own data and the others must find that exact one. This lesson answers how Kubernetes keeps “who is who” when a Pod dies and comes back. After it you can write a StatefulSet with a headless Service, predict the order of creation, deletion and updates, and know which command leaves orphaned disks behind.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Redis 11.2 — what replication gives you</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — streaming replication</a>: replication (copying data from a primary to secondaries) is done by the database software itself, through its own configuration. This lesson does not teach it again. It covers the layer underneath: giving each copy a fixed place so that replication can work.</p></div>
<p>The simulations need Node 22 or newer and <code>npm install js-yaml@4</code>. Program 07 also needs <code>kubectl</code>. The cluster steps need the kind cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. PV, PVC and StorageClass are explained in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>. Program output is printed in Vietnamese; the key words are explained next to each block.</p>
<p>The lesson's folder tree. Run every command from the folder that contains <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-2-statefulset/
  k8s/    namespace.yaml  service.yaml  statefulset.yaml  kustomization.yaml
  extra/  client.yaml  parallel.yaml  partition.yaml  retention.yaml
  01-doc-yaml.mjs … 07-kubectl.mjs</code></pre>

<h3>1. Why a Deployment is not enough</h3>
<p><strong>Analogy:</strong> a Deployment is a team of temporary cashiers. Anyone can stand at any counter, and if one leaves you call another. A StatefulSet is a set of <strong>numbered lockers</strong> at a gym with their keepers: keeper number 1 is always number 1 and always opens locker 1. If that person leaves, the replacement <em>wears number 1</em> and gets locker 1 back.</p>
<p>In <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>, a Deployment's Pods have names with a random suffix. A replacement Pod has a different name. All Pods share one template, so if the template names a PVC, they all point at that <em>one</em> PVC.</p>
<p><strong>Stateful</strong> means the application holds data that other copies do not automatically have. The opposite is <strong>stateless</strong>: any copy answers the same way, like an Express API that reads and writes an external PostgreSQL.</p>
<table><thead><tr><th>Question</th><th>Deployment</th><th>StatefulSet</th></tr></thead><tbody>
<tr><td>Pod name</td><td>Random suffix, changes on replacement</td><td><code>name-0</code>, <code>name-1</code>… kept</td></tr>
<tr><td>Disk</td><td>Copies share the PVC named in the template</td><td>One PVC per Pod</td></tr>
<tr><td>Calling one specific copy</td><td>No per-copy name</td><td>A DNS name per Pod</td></tr>
<tr><td>Create and delete order</td><td>No promise based on names</td><td>Sequential by number by default</td></tr>
<tr><td>Fits</td><td>APIs, web, workers</td><td>Databases, queues, clusters that need “who is who”</td></tr>
</tbody></table>
<p>For a SWP391 team project: the LabFlow API uses a Deployment. A Redis or PostgreSQL you run inside the cluster is the candidate for a StatefulSet. This lesson uses a tiny “storage node” made with <code>busybox</code> so the mechanism is visible without database configuration. Real PostgreSQL is <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>.</p>

<h3>2. Two files: a headless Service and a StatefulSet</h3>
<p>A <strong>headless Service</strong> is a Service with <code>clusterIP: None</code>. It has no virtual IP in front to balance load. Asking DNS (the directory that turns names into addresses) returns the Pod IPs directly. You met it in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a>.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-2</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  clusterIP: None
  selector:
    app: labflow-node
  ports:
    - name: http
      port: 8080
      targetPort: http</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  serviceName: labflow-node
  replicas: 3
  selector:
    matchLabels:
      app: labflow-node
  template:
    metadata:
      labels:
        app: labflow-node
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: node
          image: busybox:1.36
          command: ["sh", "-c", 'echo "start $(hostname)" &gt;&gt; /data/history.log; exec httpd -f -p 8080 -h /data']
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /history.log
              port: http
            periodSeconds: 2
          volumeMounts:
            - name: data
              mountPath: /data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>Three differences from a Deployment:</p>
<ul>
<li><code>serviceName</code>: the headless Service responsible for network identity. The StatefulSet does <strong>not create</strong> it; you write it.</li>
<li><code>volumeClaimTemplates</code>: each Pod gets its own PVC from this template. You write no PVC by hand.</li>
<li>No <code>strategy</code> but an <code>updateStrategy</code>, covered in section 6.</li>
</ul>
<div class="callout warn"><p><strong><code>terminationGracePeriodSeconds: 2</code> is set to 2 seconds only to make the lab fast; the default is 30. Do not copy it to a real database.</strong> It is the longest time a Pod is given to shut down cleanly. If the process is still running when time is up, it gets SIGKILL (an immediate kill signal that cannot be caught). A database needs enough time to finish writing and close cleanly, so measure how long its shutdown really takes and allow a margin. Do not set 0: the StatefulSet docs call that unsafe.</p></div>
<p><code>httpd</code> is busybox's tiny web server, serving <code>/data</code>. Every container start appends a line to <code>history.log</code>. That is the “memory” we use to check the disk. The <code>readinessProbe</code> (the “are you ready” question) reads this same file; probes are covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</p>
<p>Before applying, check that the names line up. One wrong letter here and <code>apply</code> may still succeed while the DNS names do not work. In the output, <code>ĐẠT</code> means pass and <code>HỎNG</code> means fail:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const files = ['k8s/namespace.yaml', 'k8s/service.yaml', 'k8s/statefulset.yaml'];
for (const f of files) {
  for (const d of read(f)) console.log(&#96;&#36;{f.padEnd(22)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const [svc] = read('k8s/service.yaml');
const [sts] = read('k8s/statefulset.yaml');
const labels = sts.spec.template.metadata.labels;
const match = (sel) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);
const checks = [
  ['serviceName trùng tên Service', sts.spec.serviceName === svc.metadata.name],
  ['cùng namespace', sts.metadata.namespace === svc.metadata.namespace],
  ['Service là headless (clusterIP: None)', svc.spec.clusterIP === 'None'],
  ['selector của Service khớp nhãn Pod', match(svc.spec.selector)],
  ['selector của StatefulSet khớp nhãn Pod', match(sts.spec.selector.matchLabels)],
];
console.log('');
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'}  &#36;{name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml     Namespace/bai-5-2
k8s/service.yaml       Service/labflow-node
k8s/statefulset.yaml   StatefulSet/labflow-node

ĐẠT   serviceName trùng tên Service
ĐẠT   cùng namespace
ĐẠT   Service là headless (clusterIP: None)
ĐẠT   selector của Service khớp nhãn Pod
ĐẠT   selector của StatefulSet khớp nhãn Pod</div>
<p><code>kubectl</code> has no <code>create statefulset</code> command to generate a skeleton, so you copy an example from the docs and edit it. A headless Service can be generated. Program 07 runs <code>kubectl</code> in client mode, no cluster needed:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (...args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create service clusterip labflow-node --clusterip=None --tcp=8080:8080 --dry-run=client -o yaml');
process.stdout.write(run('create', 'service', 'clusterip', 'labflow-node', '--clusterip=None', '--tcp=8080:8080', '--dry-run=client', '-o', 'yaml'));

console.log('&#92;n$ kubectl kustomize chay/k8s-5-2-statefulset/k8s  (chỉ in kind/tên)');
for (const d of yaml.loadAll(run('kustomize', 'chay/k8s-5-2-statefulset/k8s'))) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - service.yaml
  - statefulset.yaml</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/07-kubectl.mjs</code></pre>
<div class="out">$ kubectl create service clusterip labflow-node --clusterip=None --tcp=8080:8080 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-node
  name: labflow-node
spec:
  clusterIP: None
  ports:
  - name: 8080-8080
    port: 8080
    protocol: TCP
    targetPort: 8080
  selector:
    app: labflow-node
  type: ClusterIP
status:
  loadBalancer: {}

$ kubectl kustomize chay/k8s-5-2-statefulset/k8s  (chỉ in kind/tên)
Namespace/bai-5-2
Service/labflow-node
StatefulSet/labflow-node</div>

<h3>3. Stable names: ordinal, DNS name, PVC name</h3>
<p>The <strong>ordinal</strong> is the number at the end of the Pod name. With <code>replicas: N</code> it runs from 0 to N−1 by default. Everything else follows from it by a fixed formula:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Pod name = StatefulSet name + number</div><div class="lz-nsub">labflow-node-1. It is also the hostname inside the container.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">DNS name = Pod.Service.namespace.svc.cluster.local</div><div class="lz-nsub">cluster.local is the default cluster domain.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">PVC name = template + StatefulSet + number</div><div class="lz-nsub">data-labflow-node-1. If the name matches, the old disk is reused.</div></div></div>
</div>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const { name, namespace } = sts.metadata;
const { replicas, serviceName, volumeClaimTemplates = [] } = sts.spec;
const start = sts.spec.ordinals?.start ?? 0;

for (let i = start; i &lt; start + replicas; i++) {
  const pod = &#96;&#36;{name}-&#36;{i}&#96;;
  console.log(&#96;&#92;nPod &#36;{pod}&#96;);
  console.log(&#96;  tên DNS : &#36;{pod}.&#36;{serviceName}.&#36;{namespace}.svc.cluster.local&#96;);
  for (const t of volumeClaimTemplates) console.log(&#96;  PVC     : &#36;{t.metadata.name}-&#36;{pod}&#96;);
  console.log(&#96;  nhãn    : statefulset.kubernetes.io/pod-name=&#36;{pod}, apps.kubernetes.io/pod-index=&#36;{i}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/02-dinh-danh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/

Pod labflow-node-0
  tên DNS : labflow-node-0.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-0
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-0, apps.kubernetes.io/pod-index=0

Pod labflow-node-1
  tên DNS : labflow-node-1.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-1
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-1, apps.kubernetes.io/pod-index=1

Pod labflow-node-2
  tên DNS : labflow-node-2.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-2
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-2, apps.kubernetes.io/pod-index=2</div>
<p>Edit <code>replicas</code> or <code>name</code> in the YAML and run again to see the names change. The simulation only joins strings; it creates no real Pods or DNS records. In the output, “tên DNS” is the DNS name and “nhãn” means labels.</p>
<p>The controller adds both labels itself. <code>statefulset.kubernetes.io/pod-name</code> lets you write a Service that targets <em>exactly one</em> Pod. <code>apps.kubernetes.io/pod-index</code> holds the ordinal, stable since 1.32. To start numbering somewhere other than 0 there is <code>.spec.ordinals.start</code> (stable since 1.31), rarely needed.</p>
<p><strong>What is stable and what is not:</strong> the name, DNS name and PVC stay. <strong>The Pod IP can change</strong>. So application configuration must use DNS names, never IPs.</p>
<div class="callout warn"><p><strong>DNS also remembers “no such name”.</strong> If you look up a Pod name before it exists, the negative answer is cached (negative caching). The StatefulSet page says CoreDNS currently caches for 30 seconds. A Pod's name is published only when the Pod is Ready, unless the Service sets <code>publishNotReadyAddresses: true</code>. Database clusters whose members must find each other <em>before</em> becoming ready often need that flag. DNS TTL and caching: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Networking 3.3</a>.</p></div>
<p>An application can read the ordinal from its own hostname to know who it is. This is real runnable Node code, not a simulation (<code>LỖI</code> means error):</p>
<pre><code class="language-javascript">import os from 'node:os';

export function identity(hostname = os.hostname()) {
  const m = hostname.match(/^(.+)-(&#92;d+)$/);
  if (!m) throw new Error(&#96;"&#36;{hostname}" không có số thứ tự: có phải Pod của StatefulSet?&#96;);
  const [, set, ordinal] = m;
  const i = Number(ordinal);
  return { set, ordinal: i, role: i === 0 ? 'primary' : 'replica', upstream: i === 0 ? null : &#96;&#36;{set}-0.&#36;{set}&#96; };
}

for (const name of ['labflow-node-0', 'labflow-node-2', 'labflow-api']) {
  try {
    console.log(name, '-&gt;', JSON.stringify(identity(name)));
  } catch (e) {
    console.log(name, '-&gt; LỖI:', e.message);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/06-vai-tro.mjs</code></pre>
<div class="out">labflow-node-0 -&gt; {"set":"labflow-node","ordinal":0,"role":"primary","upstream":null}
labflow-node-2 -&gt; {"set":"labflow-node","ordinal":2,"role":"replica","upstream":"labflow-node-0.labflow-node"}
labflow-api -&gt; LỖI: "labflow-api" không có số thứ tự: có phải Pod của StatefulSet?</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — “with a StatefulSet the database replicates and elects a primary by itself”.</strong> It does not. A StatefulSet handles names, order and disks only. Three Pods are three <em>independent</em> disks: write to disk 0 and disk 1 has nothing. The code above treats “number 0 is primary” purely as a convention; if Pod 0 breaks, <strong>nobody takes over automatically</strong>. Avoid it by configuring the software's own replication, or using an operator (an in-cluster program that knows how to run that database, lesson 5.3), or renting a managed database (run by the provider).</p></div>

<h3>4. One volume per Pod: the Pod dies, the disk stays</h3>
<p>What happens when <code>labflow-node-1</code> is deleted?</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Pod is deleted</span><span class="lz-d">PVC data-labflow-node-1 is not touched.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Controller sees number 1 missing</span><span class="lz-d">Desired is 0, 1, 2; actual is only 0 and 2.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Recreates the same name</span><span class="lz-d">The new Pod is labflow-node-1 and points at the old PVC.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Pick a node that can attach the disk</span><span class="lz-d">Where the disk lives constrains where the Pod runs.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Container reads its data again</span><span class="lz-d">history.log keeps the old line and gains a new one.</span></div>
</div>
<p>Step 4 is easy to forget. On kind, a disk from the <code>standard</code> class sits on one node's disk, so the Pod must always return to that node. If that node is unusable the Pod stays <code>Pending</code>, even when other nodes are free. In the cloud, block disks usually tie the Pod to the same zone (data-centre area) as the disk.</p>
<p>PVCs created from the template carry the labels from the StatefulSet's <code>selector</code>, so you can filter with <code>-l app=labflow-node</code>.</p>

<h3>5. Order: create from 0 up, delete from the top down</h3>
<p><code>podManagementPolicy</code> defaults to <code>OrderedReady</code>. Pod 1 is created only after Pod 0 is Running and Ready. Scale-down deletes from the highest number, and the later Pods must be fully shut down first. Like opening a shift: the next cook walks in only after the previous one is at their station. The simulation reads <code>statefulset.yaml</code>. In its output, “vòng” is a round, “tạo” create, “xoá” delete, “chưa” not ready yet, “xong” done:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const broken = process.argv[3] === undefined ? null : Number(process.argv[3]);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const policy = sts.spec.podManagementPolicy ?? 'OrderedReady';
const pod = (i) =&gt; &#96;&#36;{sts.metadata.name}-&#36;{i}&#96;;
console.log(&#96;podManagementPolicy = &#36;{policy}&#36;{broken === null ? '' : &#96;, giả sử &#36;{pod(broken)} không bao giờ Ready&#96;}&#96;);

const live = new Map(); // ordinal -&gt; ready?
const show = () =&gt; [...live].sort(([a], [b]) =&gt; a - b).map(([i, r]) =&gt; &#96;&#36;{i}:&#36;{r ? 'Ready' : 'chưa'}&#96;).join('  ') || '(không còn Pod)';

function scale(target) {
  console.log(&#96;&#92;n--- đặt replicas = &#36;{target}&#96;);
  for (let round = 1; round &lt;= 8; round++) {
    // kubelet: Pods created last round now report Ready
    for (const i of live.keys()) if (i !== broken) live.set(i, true);
    const missing = [...Array(target).keys()].filter((i) =&gt; !live.has(i));
    const extra = [...live.keys()].filter((i) =&gt; i &gt;= target).sort((a, b) =&gt; b - a);
    const notReady = [...live].filter(([, r]) =&gt; !r).map(([i]) =&gt; i);
    if (!missing.length &amp;&amp; !extra.length &amp;&amp; !notReady.length) return console.log(&#96;vòng &#36;{round}: xong     | &#36;{show()}&#96;);
    let act;
    if (policy === 'Parallel') {
      missing.forEach((i) =&gt; live.set(i, false));
      extra.forEach((i) =&gt; live.delete(i));
      act = [missing.length &amp;&amp; &#96;tạo &#36;{missing.map(pod)}&#96;, extra.length &amp;&amp; &#96;xoá &#36;{extra.map(pod)}&#96;].filter(Boolean).join('; ') || 'chờ';
    } else if (notReady.length) {
      act = &#96;CHỜ &#36;{pod(Math.min(...notReady))} Ready&#96;;
    } else if (missing.length) {
      live.set(missing[0], false);
      act = &#96;tạo &#36;{pod(missing[0])}&#96;;
    } else {
      live.delete(extra[0]);
      act = &#96;xoá &#36;{pod(extra[0])}&#96;;
    }
    console.log(&#96;vòng &#36;{round}: &#36;{act} | &#36;{show()}&#96;);
    if (act.startsWith('CHỜ') &amp;&amp; notReady.includes(broken)) return console.log('=&gt; kẹt: các vòng sau giống hệt');
  }
}

scale(sts.spec.replicas);
if (broken === null) scale(1);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = OrderedReady

--- đặt replicas = 3
vòng 1: tạo labflow-node-0 | 0:chưa
vòng 2: tạo labflow-node-1 | 0:Ready  1:chưa
vòng 3: tạo labflow-node-2 | 0:Ready  1:Ready  2:chưa
vòng 4: xong     | 0:Ready  1:Ready  2:Ready

--- đặt replicas = 1
vòng 1: xoá labflow-node-2 | 0:Ready  1:Ready
vòng 2: xoá labflow-node-1 | 0:Ready
vòng 3: xong     | 0:Ready</div>
<p>The simulation assumes each Pod takes exactly one round to become Ready. It ignores image pulls, disk attach and scheduling. Now assume number 1 is broken (the second argument is the broken ordinal; “CHỜ” means waiting, “kẹt” means stuck):</p>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs chay/k8s-5-2-statefulset/k8s/statefulset.yaml 1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = OrderedReady, giả sử labflow-node-1 không bao giờ Ready

--- đặt replicas = 3
vòng 1: tạo labflow-node-0 | 0:chưa
vòng 2: tạo labflow-node-1 | 0:Ready  1:chưa
vòng 3: CHỜ labflow-node-1 Ready | 0:Ready  1:chưa
=&gt; kẹt: các vòng sau giống hệt</div>
<p><code>labflow-node-2</code> is <strong>never created</strong>. When a StatefulSet is short of Pods, do not look for the fault in the missing one. Find the <em>lowest</em> number that is not Ready. The rule also applies to scale-down: while an earlier Pod is unhealthy, the deletion is held back.</p>
<p>If the copies do not depend on each other at startup, set <code>podManagementPolicy: Parallel</code>. <code>extra/parallel.yaml</code> is a copy of <code>statefulset.yaml</code> with one extra line under <code>replicas</code>:</p>
<pre><code class="language-yaml">  podManagementPolicy: Parallel</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs chay/k8s-5-2-statefulset/extra/parallel.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = Parallel

--- đặt replicas = 3
vòng 1: tạo labflow-node-0,labflow-node-1,labflow-node-2 | 0:chưa  1:chưa  2:chưa
vòng 2: xong     | 0:Ready  1:Ready  2:Ready

--- đặt replicas = 1
vòng 1: xoá labflow-node-2,labflow-node-1 | 0:Ready
vòng 2: xong     | 0:Ready</div>
<p><code>Parallel</code> mainly changes how Pods are created and deleted during scaling. The field <strong>cannot be edited</strong> after creation.</p>

<h3>6. Updates: highest number first, and partition</h3>
<p><code>updateStrategy</code> defaults to <code>RollingUpdate</code>: delete and recreate <strong>one Pod at a time</strong>, from the highest number down to 0. Unlike a Deployment in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>, no “surge” Pod runs ahead, because two Pods cannot both be number 2. The other type is <code>OnDelete</code>: a Pod gets the new version only when you delete it. In the output, “đầu” is the start state, “thay” replace, “hỏng” broken, “dừng” stop:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const bad = process.argv[3] === 'hong';
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const n = sts.spec.replicas;
const partition = sts.spec.updateStrategy?.rollingUpdate?.partition ?? 0;
const pods = Array.from({ length: n }, () =&gt; ({ rev: 'v1', ready: true }));
const show = () =&gt; pods.map((p, i) =&gt; &#96;&#36;{i}:&#36;{p.rev}&#36;{p.ready ? '' : '(hỏng)'}&#96;).join('  ');

console.log(&#96;partition = &#36;{partition}; đổi template v1 -&gt; v2&#36;{bad ? ' (v2 là ảnh hỏng)' : ''}&#96;);
console.log(&#96;đầu      | &#36;{show()}&#96;);

function rollout(template, ok) {
  for (let i = n - 1; i &gt;= partition; i--) {
    if (pods[i].rev === template &amp;&amp; pods[i].ready) continue;
    if (!pods[i].ready &amp;&amp; pods[i].rev !== template) {
      console.log(&#96;CHỜ      | &#36;{sts.metadata.name}-&#36;{i} chưa Ready, bộ điều khiển không thay nó&#96;);
      return;
    }
    pods[i] = { rev: template, ready: ok };
    console.log(&#96;thay &#36;{i}   | &#36;{show()}&#96;);
    if (!ok) return console.log(&#96;dừng     | &#36;{sts.metadata.name}-&#36;{i} không Ready, không đụng Pod còn lại&#96;);
  }
  console.log(&#96;xong     | &#36;{show()}&#96;);
}

rollout('v2', !bad);
if (bad) {
  console.log('&#92;n--- sửa template về v1, không làm gì thêm');
  rollout('v1', true);
  const stuck = pods.findIndex((p) =&gt; !p.ready);
  console.log(&#96;&#92;n--- xoá tay Pod &#36;{sts.metadata.name}-&#36;{stuck}&#96;);
  pods[stuck] = { rev: 'v1', ready: true };
  console.log(&#96;tạo lại  | &#36;{show()}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 0; đổi template v1 -&gt; v2
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2
thay 1   | 0:v1  1:v2  2:v2
thay 0   | 0:v2  1:v2  2:v2
xong     | 0:v2  1:v2  2:v2</div>
<p><strong>Partition</strong>: only Pods whose number is <em>greater than or equal to</em> it are updated. Pods numbered below the partition still get the <strong>OLD</strong> version, even if they are deleted or crash and are recreated: being recreated does not mean picking up the new template. It is a canary (trying the new version on a small part first) made with one number. The file <code>extra/partition.yaml</code> is a copy of <code>statefulset.yaml</code> with this added under <code>replicas</code>:</p>
<pre><code class="language-yaml">  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      partition: 2</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/extra/partition.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 2; đổi template v1 -&gt; v2
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2
xong     | 0:v1  1:v1  2:v2</div>
<p>When the new version looks good, lower the partition to 0. Since 1.37 there is also <code>rollingUpdate.maxUnavailable</code> at beta level (a later trial stage, enabled by default), default 1. Older clusters may not support it.</p>
<h4>What if the new version is broken</h4>
<p>A real cuongthai.com incident on 18 August 2026: the backend image was built from the wrong Dockerfile; build green, swap green, then it restarted forever and the API returned 502 for about seven minutes. With a multi-copy StatefulSet, the rolling update <strong>stops at the first Pod that is not Ready</strong> and the rest keep the old version. It only helps with two or more copies and a readiness probe that tells the truth.</p>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/k8s/statefulset.yaml hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 0; đổi template v1 -&gt; v2 (v2 là ảnh hỏng)
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2(hỏng)
dừng     | labflow-node-2 không Ready, không đụng Pod còn lại

--- sửa template về v1, không làm gì thêm
CHỜ      | labflow-node-2 chưa Ready, bộ điều khiển không thay nó

--- xoá tay Pod labflow-node-2
tạo lại  | 0:v1  1:v1  2:v1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — revert the template and just wait.</strong> With <code>OrderedReady</code>, the docs describe this as a known issue: the controller keeps waiting for the broken Pod to become Ready, which never happens. Avoid it: revert the template to the good version <em>and then delete by hand</em> the Pods that received the bad one. Write this step into the runbook (incident handbook).</p></div>

<h3>7. Scale-down and deletion: disks do not disappear on their own</h3>
<p>By default, scaling down or deleting a StatefulSet <strong>does not delete PVCs</strong>. This is deliberate: losing data hurts more than wasting disk. <code>persistentVolumeClaimRetentionPolicy</code> (stable since 1.32) has two switches, both defaulting to <code>Retain</code>: <code>whenScaled</code> and <code>whenDeleted</code>.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const policy = { whenDeleted: 'Retain', whenScaled: 'Retain', ...sts.spec.persistentVolumeClaimRetentionPolicy };
const claim = (i) =&gt; &#96;&#36;{sts.spec.volumeClaimTemplates[0].metadata.name}-&#36;{sts.metadata.name}-&#36;{i}&#96;;
console.log(&#96;whenScaled=&#36;{policy.whenScaled}, whenDeleted=&#36;{policy.whenDeleted}&#96;);

const pvcs = new Map(); // PVC name -&gt; data generation
let generation = 0;
let replicas = 0;
function scale(to, label) {
  const notes = [];
  for (let i = replicas; i &lt; to; i++) {
    if (pvcs.has(claim(i))) notes.push(&#96;&#36;{claim(i)}: dùng lại (dữ liệu đời &#36;{pvcs.get(claim(i))})&#96;);
    else { pvcs.set(claim(i), ++generation); notes.push(&#96;&#36;{claim(i)}: tạo mới (ổ trống, đời &#36;{generation})&#96;); }
  }
  for (let i = replicas - 1; i &gt;= to; i--) {
    if (policy.whenScaled === 'Delete') { pvcs.delete(claim(i)); notes.push(&#96;&#36;{claim(i)}: XOÁ&#96;); }
    else notes.push(&#96;&#36;{claim(i)}: giữ lại, không Pod nào dùng&#96;);
  }
  replicas = to;
  console.log(&#96;&#92;n&#36;{label}: replicas -&gt; &#36;{to}&#96;);
  notes.forEach((x) =&gt; console.log('  ' + x));
}

scale(sts.spec.replicas, 'tạo StatefulSet');
scale(1, 'thu nhỏ');
scale(sts.spec.replicas, 'tăng lại');
console.log('&#92;nxoá StatefulSet');
if (policy.whenDeleted === 'Delete') { pvcs.clear(); console.log('  mọi PVC bị xoá'); }
else console.log(&#96;  còn lại &#36;{pvcs.size} PVC: &#36;{[...pvcs.keys()].join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/05-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet
whenScaled=Retain, whenDeleted=Retain

tạo StatefulSet: replicas -&gt; 3
  data-labflow-node-0: tạo mới (ổ trống, đời 1)
  data-labflow-node-1: tạo mới (ổ trống, đời 2)
  data-labflow-node-2: tạo mới (ổ trống, đời 3)

thu nhỏ: replicas -&gt; 1
  data-labflow-node-2: giữ lại, không Pod nào dùng
  data-labflow-node-1: giữ lại, không Pod nào dùng

tăng lại: replicas -&gt; 3
  data-labflow-node-1: dùng lại (dữ liệu đời 2)
  data-labflow-node-2: dùng lại (dữ liệu đời 3)

xoá StatefulSet
  còn lại 3 PVC: data-labflow-node-0, data-labflow-node-1, data-labflow-node-2</div>
<p>“đời” (generation) is a number the simulation assigns to tell an old disk from a new one; “giữ lại” means kept, “dùng lại” reused, “tạo mới” newly created. Now set <code>whenScaled: Delete</code>, as in <code>extra/retention.yaml</code> (a copy of <code>statefulset.yaml</code> with this added under <code>replicas</code>):</p>
<pre><code class="language-yaml">  persistentVolumeClaimRetentionPolicy:
    whenDeleted: Retain
    whenScaled: Delete</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/05-pvc.mjs chay/k8s-5-2-statefulset/extra/retention.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet
whenScaled=Delete, whenDeleted=Retain

tạo StatefulSet: replicas -&gt; 3
  data-labflow-node-0: tạo mới (ổ trống, đời 1)
  data-labflow-node-1: tạo mới (ổ trống, đời 2)
  data-labflow-node-2: tạo mới (ổ trống, đời 3)

thu nhỏ: replicas -&gt; 1
  data-labflow-node-2: XOÁ
  data-labflow-node-1: XOÁ

tăng lại: replicas -&gt; 3
  data-labflow-node-1: tạo mới (ổ trống, đời 4)
  data-labflow-node-2: tạo mới (ổ trống, đời 5)

xoá StatefulSet
  còn lại 3 PVC: data-labflow-node-0, data-labflow-node-1, data-labflow-node-2</div>
<p>Disks 1 and 2 are now empty ones. The policy applies only when Pods are removed by scale-down or by deleting the StatefulSet; a Pod that crashes or is evicted and rebuilt keeps its PVC. Whether the real disk survives a deleted PVC depends on the PV's reclaim policy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>).</p>
<ul>
<li><strong>Orphaned disks cost money:</strong> in the cloud, unused disks are usually still billed. Like a VPS disk slowly filled by cache and old images, someone has to look and clean.</li>
<li><strong>Old data comes back:</strong> create a StatefulSet with the same name, namespace and template name and the Pods get the old PVCs again. That is why a “fresh start” can show old data.</li>
<li><strong>Attacker's view:</strong> for the same reason, anyone allowed to create Pods in that namespace can mount a leftover PVC and read it. And anyone inside the cluster who can look up the headless Service sees each member's IP. Defend: delete unused PVCs once you are sure there is a backup, limit permissions (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), restrict network paths to the database (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>), and still require a database password.</li>
</ul>
<p>For an ordered, graceful shutdown before deletion, <code>scale</code> to 0 first. Deleting the StatefulSet directly gives no promise about shutdown order. The headless Service is a separate object and is deleted separately.</p>

<h3>8. What cannot be edited, and how to grow a disk</h3>
<p>The API rejects changes to four fields after creation (per Kubernetes 1.37 validation code): <code>selector</code>, <code>serviceName</code>, <code>volumeClaimTemplates</code>, <code>podManagementPolicy</code>.</p>
<p>The most painful result: you cannot change <code>storage: 1Gi</code> to <code>5Gi</code> in the template. The way around works only when the StorageClass allows expansion (<code>allowVolumeExpansion: true</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Back up</span><span class="lz-d">Have a copy outside the cluster, with a tested restore.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Edit each PVC</span><span class="lz-d">Raise resources.requests.storage on each claim.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Remove the shell, keep the Pods</span><span class="lz-d">kubectl delete statefulset … --cascade=orphan.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Apply the new template</span><span class="lz-d">The new StatefulSet adopts Pods matching its selector; later Pods use the new size.</span></div>
</div>
<p>kind's <code>standard</code> class does not enable expansion, so the lesson does not ask you to run this chain. <code>--cascade=orphan</code> means “delete the parent object, leave the children”.</p>

<h3>9. Unreachable node: why a StatefulSet deliberately does not rush</h3>
<p>What if the machine hosting <code>labflow-node-1</code> loses its network? With a Deployment, after a waiting period (300 seconds by default from when the cluster marks the node as failed), the Pod is evicted and a replacement is created. A StatefulSet does <strong>not create</strong> a same-named replacement until someone confirms the old Pod is dead. The old Pod sits in <code>Terminating</code> or <code>Unknown</code>.</p>
<p>Reason: the control plane (cluster management) cannot tell “the machine is dead” from “the machine runs but cannot be reached”. Creating another number 1 while the old one still writes data gives you <strong>split brain</strong> (two processes both believing they are the same member), which can corrupt data. A StatefulSet keeps the rule of <em>at most one Pod per identity</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Option 1 (preferred)</span><span class="lz-v">Repair the node or network. The returning kubelet completes the deletion.</span></div>
<div class="lz-layer"><span class="lz-k">Option 2 (preferred)</span><span class="lz-v">The machine is confirmed powered off: add the out-of-service taint (explained just below), or delete the Node object.</span></div>
<div class="lz-layer"><span class="lz-k">Last resort</span><span class="lz-v">Force delete the Pod: kubectl delete pod … --grace-period=0 --force. It does not wait for the kubelet to confirm.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a Pod stuck in <code>Terminating</code>, so just <code>--force</code> it.</strong> The command only removes the <em>record</em> in the cluster; the process on that machine may still be running. Avoid it: force delete only when you are sure the old machine is off or cut off from the disk and the network.</p></div>
<h4>The node is really off: non-graceful node shutdown</h4>
<p>A <strong>non-graceful node shutdown</strong> is when a machine goes down without the kubelet getting to clean up its Pods, for example a power cut or a hardware failure. StatefulSet Pods stay stuck in <code>Terminating</code>, and their disks are still recorded as attached to the old machine. The standard way out, stable since Kubernetes 1.28, is to add a <strong>taint</strong> (a mark on a node that pushes Pods away) that tells the cluster: “I confirm this machine has stopped”.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Be sure it is off</span><span class="lz-d">Check the cloud console or the power. A lost network or a reboot in progress does not count.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Add the taint</span><span class="lz-d">Pods without a matching toleration (permission to bear the taint) are force deleted.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Detach volumes</span><span class="lz-d">The cluster immediately detaches those Pods' volumes from the old node.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Rebuild elsewhere</span><span class="lz-d">The StatefulSet recreates the Pod with the same name; it can run on another node if the disk can attach there.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Remove the taint</span><span class="lz-d">Once the Pods have moved and the node has recovered, you remove it yourself. It does not go away on its own.</span></div>
</div>
<p>Three commands in order: add the taint, check whether the Pods have moved, and remove the taint (the trailing <code>-</code>). Replace <code>NODE_NAME</code> with the node's name. Run the third only after the node has recovered; do not paste all three at once:</p>
<pre><code class="language-bash">kubectl taint nodes NODE_NAME node.kubernetes.io/out-of-service=nodeshutdown:NoExecute
kubectl get pods -A -o wide
kubectl taint nodes NODE_NAME node.kubernetes.io/out-of-service=nodeshutdown:NoExecute-</code></pre>
<div class="callout danger"><p><strong>Add this taint only after you are sure the machine is off.</strong> If it is still running, the old process may keep writing to the disk while the new Pod also uses it, leading to split brain and corrupted data. The taint applies to the whole node, so every Pod there without a matching toleration is deleted. These commands were not run for this lesson.</p></div>
<p>Also remember: if the disk lives on the dead node itself (a local disk, as on kind), the taint cannot move that disk either. A new Pod cannot take the data with it and will usually sit in <code>Pending</code>. You then need the old node back, a replica or a backup.</p>

<h3>10. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">record</span><span class="lz-d">Store the StatefulSet, Service, PVCs and ControllerRevisions (a snapshot of each template version).</span></div>
<div class="lz-step"><span class="lz-k">Controller manager</span><span class="lz-t">reconcile</span><span class="lz-d">The StatefulSet controller creates PVCs and Pods with the right numbers in the right order.</span></div>
<div class="lz-step"><span class="lz-k">Provisioner + scheduler</span><span class="lz-t">disk and place</span><span class="lz-d">Provision the PV, pick a node that can attach it.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">run</span><span class="lz-d">Mount the disk, run the container, ask readiness.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS</span><span class="lz-t">answer names</span><span class="lz-d">Returns each Pod's IP. A headless Service has no virtual IP for kube-proxy to balance.</span></div>
</div>

<h3>11. Step by step on your kind cluster</h3>
<p>One more file, a client Pod to call from inside the cluster:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: client
  namespace: bai-5-2
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: shell
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]</code></pre>
<p><strong>Step 1 — create and watch the order.</strong></p>
<pre><code class="language-bash">kubectl apply -k chay/k8s-5-2-statefulset/k8s
kubectl -n bai-5-2 get pods -w          # Ctrl+C once there are 3 Pods
kubectl -n bai-5-2 get statefulset,pods,pvc -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod 0 appears first, reaches READY 1/1, only then Pod 1 appears, then Pod 2. There are three PVCs named <code>data-labflow-node-0</code> to <code>-2</code>, all <code>Bound</code>. <strong>Done when:</strong> the StatefulSet reports READY 3/3.</p></div>
<p><strong>Step 2 — call one specific Pod by name, then kill number 1.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/extra/client.yaml
kubectl -n bai-5-2 wait --for=condition=Ready pod/client
kubectl -n bai-5-2 exec client -- wget -qO- http://labflow-node-1.labflow-node:8080/history.log
kubectl -n bai-5-2 delete pod labflow-node-1
kubectl -n bai-5-2 wait --for=condition=Ready pod/labflow-node-1
kubectl -n bai-5-2 exec client -- wget -qO- http://labflow-node-1.labflow-node:8080/history.log</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one <code>start labflow-node-1</code> line on the first read, two on the second. If <code>wait</code> says the Pod is not found because it is not created yet, run it again. If <code>wget</code> cannot resolve the name immediately, wait about half a minute and retry. <strong>Done when:</strong> after deleting the Pod the file has exactly one more line and the old one is intact.</p></div>
<p><strong>Step 3 — the partition.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/extra/partition.yaml
kubectl -n bai-5-2 rollout restart statefulset/labflow-node
kubectl -n bai-5-2 get pods -w          # Ctrl+C once things settle
kubectl -n bai-5-2 get controllerrevisions</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> only <code>labflow-node-2</code> is replaced (its AGE resets), numbers 0 and 1 stay. The ControllerRevision list holds more than one version. <strong>Done when:</strong> exactly one Pod was recreated.</p></div>
<p><strong>Step 4 — a bad version and the way out.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/k8s/statefulset.yaml
kubectl -n bai-5-2 patch statefulset labflow-node --type=merge -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":0}}}}'
kubectl -n bai-5-2 rollout status statefulset/labflow-node
kubectl -n bai-5-2 set image statefulset/labflow-node node=busybox:khong-co-tag-nay
kubectl -n bai-5-2 get pods
kubectl -n bai-5-2 set image statefulset/labflow-node node=busybox:1.36
kubectl -n bai-5-2 get pods            # wait a while and look again
kubectl -n bai-5-2 delete pod labflow-node-2
kubectl -n bai-5-2 get pods -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> only number 2 goes into an image pull error (<code>ErrImagePull</code> or <code>ImagePullBackOff</code>), numbers 0 and 1 stay Running. After restoring the good image, number 2 should, according to the docs, stay stuck until you delete it. <strong>Done when:</strong> after the delete, all three Pods are READY 1/1.</p></div>
<p><strong>Step 5 — scale down, delete, find the leftover disks.</strong></p>
<pre><code class="language-bash">kubectl -n bai-5-2 scale statefulset labflow-node --replicas=1
kubectl -n bai-5-2 get pods,pvc
kubectl -n bai-5-2 scale statefulset labflow-node --replicas=0
kubectl -n bai-5-2 delete statefulset labflow-node
kubectl -n bai-5-2 get pvc -l app=labflow-node</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one Pod left but still three PVCs; after deleting the StatefulSet the three PVCs are still <code>Bound</code>. <strong>Done when:</strong> the last command lists all three PVCs.</p></div>
<p><strong>Clean up:</strong> the command below deletes the whole namespace, taking the PVCs with it; with the <code>standard</code> class the data is gone too.</p>
<pre><code class="language-bash">kubectl delete -k chay/k8s-5-2-statefulset/k8s --ignore-not-found</code></pre>

<h3>12. How companies do it</h3>
<ul>
<li>Few people write a database StatefulSet from scratch. They usually use a vetted chart (manifest package) or operator, or a managed database. When it breaks, whoever is on call still has to read the StatefulSet underneath.</li>
<li>Manifests live in Git, are reviewed like code and shipped by CI or GitOps (the cluster syncs itself from Git). Changes to <code>volumeClaimTemplates</code> or <code>whenScaled</code> deserve close review.</li>
<li>dev, staging and prod are split by namespace or by cluster. Developers often have read-only access to production; the right to delete Pods and PVCs is kept narrow.</li>
<li>The runbook says: look first at the lowest-numbered Pod that is not Ready; for a stuck rollout revert the template and delete the broken Pod; never force delete before confirming the node's state.</li>
<li>Review PVCs with no Pod regularly, because they still count in the namespace's cost.</li>
<li>Upgrade clusters on a schedule (each minor version is patched for about a year) and check backups first, because upgrading nodes evicts Pods. Disruption budgets are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</li>
</ul>

<h3>13. For cuongthai.com: when you do not need it</h3>
<p>cuongthai.com runs one PostgreSQL and Redis with Docker Compose on one VPS. With <em>one</em> copy, Compose already gives what this lesson is about: stable service names, data kept outside the container, and restart through the restart policy. Do not try <code>docker compose up --scale</code> on a database: the copies share one named volume instead of getting one each.</p>
<div class="note-ct">A StatefulSet is worth it when all of these hold: you already run Kubernetes for other reasons, the software has two or more members with their own data, and the team knows how to back up, replicate and restore it. Without the third, a managed database is usually the safer choice. More in lesson 5.3.</div>

<h3>14. What interviewers ask</h3>
<h4>Intern/fresher — how is a StatefulSet different from a Deployment?</h4>
<p><strong>Sample answer:</strong> “StatefulSet Pods have fixed numbered names, their own DNS names through a headless Service, one PVC each, and are created, deleted and updated in order by default.” <strong>Follow-up:</strong> why does a database need fixed names? Replicas must know the primary's address, and each copy must get its own disk back. <strong>Common mistake:</strong> “a Deployment cannot mount volumes” — it can, it just does not give each copy its own.</p>
<h4>1–2 years — Pod number 2 never appears, what do you do?</h4>
<p><strong>Sample answer:</strong> “Find the lowest-numbered Pod that is not Ready, read its <code>describe</code> and logs, check that its PVC is <code>Bound</code>.” <strong>Follow-up:</strong> why not switch to <code>Parallel</code>? The field cannot be edited, and the software may need the order. <strong>Common mistake:</strong> only looking at the missing Pod.</p>
<h4>1–2 years — scale 3 to 1 and back to 3, what happens to data?</h4>
<p><strong>Sample answer:</strong> “By default the PVCs are kept, so 1 and 2 get their old disks back. With <code>whenScaled: Delete</code> they get new empty ones.” <strong>Follow-up:</strong> why can an old disk be a problem? Its data is behind the primary and the software must know how to catch up. <strong>Common mistake:</strong> “scaling down loses data”.</p>
<h4>3+ years — the node with a database Pod is unreachable, do you force delete?</h4>
<p><strong>Sample answer:</strong> “Not yet. First establish whether the node is really dead or just cut off, and fence it. Force deleting while the old process still writes can cause split brain. If I am sure the machine is powered off, I add the <code>node.kubernetes.io/out-of-service</code> taint so the cluster deletes the Pod and detaches the volume, then remove the taint when the node recovers. With a local disk this cannot move the data.” <strong>Follow-up:</strong> why does the system not do it itself? From a distance, dead and disconnected look the same; the theory comes in the <a href="/courses/distributed-systems">Distributed Systems</a> course. <strong>Common mistake:</strong> treating <code>--force</code> as a normal way to unstick things.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>k8s/statefulset.yaml</code> to a new file, set <code>replicas</code> to 4, run <code>02-dinh-danh.mjs</code> on it (pass the path as an argument).</li>
<li>Guess first, then run <code>03-thu-tu.mjs</code> on that file with argument <code>0</code>: how many Pods get created?</li>
<li>In <code>extra/partition.yaml</code> change <code>partition</code> to 1, guess which Pods are replaced, run <code>node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/extra/partition.yaml</code>, then restore 2. Without the path, the script reads <code>k8s/statefulset.yaml</code> (partition 0).</li>
<li>On kind, do steps 1 and 2 of section 11, then clean up.</li>
</ol><p><strong>Done when:</strong> step 1 prints four Pods with PVCs <code>data-labflow-node-0</code> to <code>-3</code>; step 2 creates only <code>labflow-node-0</code> and gets stuck; step 3 replaces 2 and 1 and keeps 0; step 4 shows two <code>start</code> lines in Pod 1's <code>history.log</code>.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">StatefulSet</span><span class="v">Keeps N Pods with ordinals, their own names and disks.</span></div>
<div class="kv"><span class="k">Ordinal</span><span class="v">The number at the end of a Pod name, from 0 by default.</span></div>
<div class="kv"><span class="k">Headless Service</span><span class="v">DNS returns Pod IPs directly; each Pod gets its own name.</span></div>
<div class="kv"><span class="k">volumeClaimTemplates</span><span class="v">Produces one PVC per Pod.</span></div>
<div class="kv"><span class="k">OrderedReady</span><span class="v">A later Pod is handled only when the earlier ones are healthy.</span></div>
<div class="kv"><span class="k">Partition</span><span class="v">Only Pods numbered from the partition upwards get the new version.</span></div>
<div class="kv"><span class="k">Retention policy</span><span class="v">Keep or delete PVCs on scale-down or StatefulSet deletion.</span></div>
<div class="kv"><span class="k">Split brain</span><span class="v">Two processes both believing they are the same member.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A StatefulSet gives each Pod a lasting identity: ordinal, DNS name through a headless Service and its own PVC; the IP can change.</li>
<li>It neither replicates data nor elects a primary for you.</li>
<li>By default Pods are created from 0 up, and deleted and updated from the highest down; one Pod that is not Ready blocks the chain.</li>
<li>A broken rollout needs a reverted template <em>and</em> deletion of the Pods that got the bad version.</li>
<li>Scaling down or deleting keeps PVCs by default, so cleaning and backing up are your job.</li>
<li>Do not force delete a Pod until you are sure the old process has stopped.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets — official docs</span><span class="lc-sub">Identity, ordering, partition, PVC retention and known limitations.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/stateful-application/basic-stateful-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">StatefulSet Basics — official tutorial</span><span class="lc-sub">Repeat ordering, scaling and updates on your own cluster.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/force-delete-stateful-set-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Force deleting StatefulSet Pods</span><span class="lc-sub">Read this before typing --force on a real cluster.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/node-shutdown/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Node shutdown — official docs</span><span class="lc-sub">Non-graceful node shutdown, the out-of-service taint and what to check before using it.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/delete-stateful-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Delete a StatefulSet</span><span class="lc-sub">Cascade, orphan and PVC cleanup.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.2 · StatefulSet</span>
<h2>StatefulSet cho mỗi Pod một cái tên và một ổ đĩa không đổi, nhưng không sao chép dữ liệu giúp bạn</h2>
<p class="lead">Ba bản cơ sở dữ liệu không giống ba bản API: mỗi bản giữ dữ liệu riêng và các bản khác phải tìm đúng nó. Bài này trả lời: Kubernetes giữ “ai là ai” bằng cách nào khi Pod chết rồi sống lại. Học xong, bạn viết được StatefulSet kèm headless Service, đoán đúng thứ tự tạo, xoá, cập nhật, và biết lệnh nào để lại ổ đĩa mồ côi.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/redis/learn?lessonSlug=rd-11-2-gioi-han-nhan-ban">Redis 11.2 — Nhân bản cho bạn cái gì</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — Nhân bản streaming</a>: replication (nhân bản, chép dữ liệu từ bản chính sang bản phụ) là việc do chính phần mềm cơ sở dữ liệu làm, theo cấu hình của nó. Bài này không dạy lại nhân bản. Bài này lo phần bên dưới: cho mỗi bản một chỗ đứng cố định để nhân bản được.</p></div>
<p>Phần mô phỏng cần Node 22 trở lên và <code>npm install js-yaml@4</code>. Chương trình 07 cần thêm <code>kubectl</code>. Phần chạy trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. PV, PVC và StorageClass đã giải thích ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>.</p>
<p>Cây thư mục của bài. Chạy mọi lệnh từ thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-2-statefulset/
  k8s/    namespace.yaml  service.yaml  statefulset.yaml  kustomization.yaml
  extra/  client.yaml  parallel.yaml  partition.yaml  retention.yaml
  01-doc-yaml.mjs … 07-kubectl.mjs</code></pre>

<h3>1. Vì sao Deployment không đủ</h3>
<p><strong>Liên tưởng:</strong> Deployment như một tổ thu ngân thời vụ. Ai đứng quầy nào cũng được, nghỉ một người thì gọi người khác vào. StatefulSet như các <strong>tủ khoá có số</strong> ở phòng gym kèm người giữ tủ: người số 1 luôn là số 1, luôn mở đúng tủ số 1. Người đó nghỉ, người thay vào <em>mang đúng số 1</em> và nhận lại tủ số 1.</p>
<p>Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>, Pod của Deployment có tên kèm đuôi ngẫu nhiên. Pod thay thế mang tên khác. Mọi Pod dùng chung một mẫu, nên nếu mẫu ghi một PVC thì tất cả cùng trỏ vào <em>một</em> PVC đó.</p>
<p><strong>Stateful</strong> (có trạng thái) nghĩa là ứng dụng giữ dữ liệu mà bản khác không tự có. Ngược lại là <strong>stateless</strong> (không trạng thái): bản nào trả lời cũng như nhau, như API Express đọc ghi vào PostgreSQL bên ngoài.</p>
<table><thead><tr><th>Câu hỏi</th><th>Deployment</th><th>StatefulSet</th></tr></thead><tbody>
<tr><td>Tên Pod</td><td>Đuôi ngẫu nhiên, đổi khi thay</td><td><code>tên-0</code>, <code>tên-1</code>… giữ nguyên</td></tr>
<tr><td>Ổ đĩa</td><td>Các bản dùng chung PVC ghi trong mẫu</td><td>Mỗi Pod một PVC riêng</td></tr>
<tr><td>Gọi đúng một bản</td><td>Không có tên riêng cho từng bản</td><td>Mỗi Pod một tên DNS</td></tr>
<tr><td>Thứ tự tạo, xoá</td><td>Không hứa thứ tự theo tên</td><td>Mặc định tuần tự theo số</td></tr>
<tr><td>Hợp với</td><td>API, web, worker</td><td>CSDL, hàng đợi, cụm cần biết “ai là ai”</td></tr>
</tbody></table>
<p>Đồ án SWP391: API LabFlow dùng Deployment. Redis hay PostgreSQL tự chạy trong cụm mới là ứng viên cho StatefulSet. Bài này dùng một “nút lưu trữ” nhỏ bằng <code>busybox</code> để thấy rõ cơ chế, không vướng cấu hình CSDL. PostgreSQL thật để <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>.</p>

<h3>2. Hai tệp: headless Service và StatefulSet</h3>
<p><strong>Headless Service</strong> (Service “không đầu”) là Service ghi <code>clusterIP: None</code>. Nó không có IP ảo đứng trước để chia tải. Hỏi DNS (danh bạ đổi tên ra địa chỉ) thì nhận thẳng IP của các Pod. Bạn đã gặp nó ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a>.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-2</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  clusterIP: None
  selector:
    app: labflow-node
  ports:
    - name: http
      port: 8080
      targetPort: http</code></pre>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-node
  namespace: bai-5-2
spec:
  serviceName: labflow-node
  replicas: 3
  selector:
    matchLabels:
      app: labflow-node
  template:
    metadata:
      labels:
        app: labflow-node
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: node
          image: busybox:1.36
          command: ["sh", "-c", 'echo "start $(hostname)" &gt;&gt; /data/history.log; exec httpd -f -p 8080 -h /data']
          ports:
            - name: http
              containerPort: 8080
          readinessProbe:
            httpGet:
              path: /history.log
              port: http
            periodSeconds: 2
          volumeMounts:
            - name: data
              mountPath: /data
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>Ba chỗ khác Deployment:</p>
<ul>
<li><code>serviceName</code>: tên headless Service lo phần danh tính mạng. StatefulSet <strong>không tự tạo</strong> Service này, bạn phải viết.</li>
<li><code>volumeClaimTemplates</code> (khuôn phiếu xin ổ): mỗi Pod được tạo một PVC riêng từ khuôn này. Bạn không viết PVC nào bằng tay.</li>
<li>Không có <code>strategy</code> mà có <code>updateStrategy</code>, nói ở mục 6.</li>
</ul>
<div class="callout warn"><p><strong><code>terminationGracePeriodSeconds: 2</code> đặt 2 giây chỉ để lab chạy nhanh; mặc định là 30. Đừng chép sang CSDL thật.</strong> Đây là thời gian tối đa Pod được dành để tắt êm. Hết giờ mà tiến trình còn chạy thì nó bị SIGKILL (tín hiệu giết ngay, không bắt được). CSDL cần đủ thời gian để ghi nốt dữ liệu và đóng sạch, nên hãy đo thời gian tắt thật của nó rồi đặt dư ra. Không đặt 0: tài liệu StatefulSet gọi đó là việc không an toàn.</p></div>
<p><code>httpd</code> là máy chủ web tí hon của busybox, phục vụ thư mục <code>/data</code>. Mỗi lần container khởi động, nó ghi thêm một dòng vào <code>history.log</code>. Đó là “trí nhớ” để ta kiểm ổ đĩa. <code>readinessProbe</code> (câu hỏi “sẵn sàng chưa”) đọc đúng tệp này; probe sẽ học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</p>
<p>Trước khi đưa lên cụm, kiểm các tên có khớp nhau không. Sai một chữ ở đây thì <code>apply</code> vẫn có thể thành công mà tên DNS không dùng được:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const files = ['k8s/namespace.yaml', 'k8s/service.yaml', 'k8s/statefulset.yaml'];
for (const f of files) {
  for (const d of read(f)) console.log(&#96;&#36;{f.padEnd(22)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const [svc] = read('k8s/service.yaml');
const [sts] = read('k8s/statefulset.yaml');
const labels = sts.spec.template.metadata.labels;
const match = (sel) =&gt; Object.entries(sel).every(([k, v]) =&gt; labels[k] === v);
const checks = [
  ['serviceName trùng tên Service', sts.spec.serviceName === svc.metadata.name],
  ['cùng namespace', sts.metadata.namespace === svc.metadata.namespace],
  ['Service là headless (clusterIP: None)', svc.spec.clusterIP === 'None'],
  ['selector của Service khớp nhãn Pod', match(svc.spec.selector)],
  ['selector của StatefulSet khớp nhãn Pod', match(sts.spec.selector.matchLabels)],
];
console.log('');
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'}  &#36;{name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml     Namespace/bai-5-2
k8s/service.yaml       Service/labflow-node
k8s/statefulset.yaml   StatefulSet/labflow-node

ĐẠT   serviceName trùng tên Service
ĐẠT   cùng namespace
ĐẠT   Service là headless (clusterIP: None)
ĐẠT   selector của Service khớp nhãn Pod
ĐẠT   selector của StatefulSet khớp nhãn Pod</div>
<p><code>kubectl</code> không có lệnh <code>create statefulset</code> để sinh khung, nên bạn chép mẫu từ tài liệu rồi sửa. Riêng headless Service thì sinh được. Chương trình 07 chạy <code>kubectl</code> ở chế độ client, không cần cụm:</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (...args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create service clusterip labflow-node --clusterip=None --tcp=8080:8080 --dry-run=client -o yaml');
process.stdout.write(run('create', 'service', 'clusterip', 'labflow-node', '--clusterip=None', '--tcp=8080:8080', '--dry-run=client', '-o', 'yaml'));

console.log('&#92;n$ kubectl kustomize chay/k8s-5-2-statefulset/k8s  (chỉ in kind/tên)');
for (const d of yaml.loadAll(run('kustomize', 'chay/k8s-5-2-statefulset/k8s'))) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - service.yaml
  - statefulset.yaml</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/07-kubectl.mjs</code></pre>
<div class="out">$ kubectl create service clusterip labflow-node --clusterip=None --tcp=8080:8080 --dry-run=client -o yaml
apiVersion: v1
kind: Service
metadata:
  labels:
    app: labflow-node
  name: labflow-node
spec:
  clusterIP: None
  ports:
  - name: 8080-8080
    port: 8080
    protocol: TCP
    targetPort: 8080
  selector:
    app: labflow-node
  type: ClusterIP
status:
  loadBalancer: {}

$ kubectl kustomize chay/k8s-5-2-statefulset/k8s  (chỉ in kind/tên)
Namespace/bai-5-2
Service/labflow-node
StatefulSet/labflow-node</div>

<h3>3. Tên ổn định: số thứ tự, tên DNS, tên PVC</h3>
<p><strong>Ordinal</strong> (số thứ tự) là con số ở cuối tên Pod. Với <code>replicas: N</code>, mặc định chạy từ 0 tới N−1. Từ số đó suy ra mọi thứ còn lại theo công thức cố định:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tên Pod = tên StatefulSet + số</div><div class="lz-nsub">labflow-node-1. Cũng là hostname (tên máy) bên trong container.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tên DNS = Pod.Service.namespace.svc.cluster.local</div><div class="lz-nsub">Đuôi cluster.local là tên miền cụm mặc định.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tên PVC = khuôn + StatefulSet + số</div><div class="lz-nsub">data-labflow-node-1. Tên khớp thì ổ cũ được dùng lại.</div></div></div>
</div>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const { name, namespace } = sts.metadata;
const { replicas, serviceName, volumeClaimTemplates = [] } = sts.spec;
const start = sts.spec.ordinals?.start ?? 0;

for (let i = start; i &lt; start + replicas; i++) {
  const pod = &#96;&#36;{name}-&#36;{i}&#96;;
  console.log(&#96;&#92;nPod &#36;{pod}&#96;);
  console.log(&#96;  tên DNS : &#36;{pod}.&#36;{serviceName}.&#36;{namespace}.svc.cluster.local&#96;);
  for (const t of volumeClaimTemplates) console.log(&#96;  PVC     : &#36;{t.metadata.name}-&#36;{pod}&#96;);
  console.log(&#96;  nhãn    : statefulset.kubernetes.io/pod-name=&#36;{pod}, apps.kubernetes.io/pod-index=&#36;{i}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/02-dinh-danh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/

Pod labflow-node-0
  tên DNS : labflow-node-0.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-0
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-0, apps.kubernetes.io/pod-index=0

Pod labflow-node-1
  tên DNS : labflow-node-1.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-1
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-1, apps.kubernetes.io/pod-index=1

Pod labflow-node-2
  tên DNS : labflow-node-2.labflow-node.bai-5-2.svc.cluster.local
  PVC     : data-labflow-node-2
  nhãn    : statefulset.kubernetes.io/pod-name=labflow-node-2, apps.kubernetes.io/pod-index=2</div>
<p>Sửa <code>replicas</code> hoặc <code>name</code> trong YAML rồi chạy lại để thấy các tên đổi theo. Mô phỏng chỉ ghép chuỗi; nó không tạo Pod hay DNS thật.</p>
<p>Hai nhãn trong kết quả do bộ điều khiển tự gắn. <code>statefulset.kubernetes.io/pod-name</code> cho phép viết một Service trỏ vào <em>đúng một</em> Pod. <code>apps.kubernetes.io/pod-index</code> chứa số thứ tự, ổn định từ 1.32. Muốn đánh số bắt đầu khác 0 thì có <code>.spec.ordinals.start</code> (ổn định từ 1.31), ít khi cần.</p>
<p><strong>Cái gì ổn định, cái gì không:</strong> tên, tên DNS và PVC giữ nguyên. <strong>IP của Pod thì có thể đổi</strong>. Vì vậy cấu hình ứng dụng phải ghi tên DNS, không ghi IP.</p>
<div class="callout warn"><p><strong>DNS nhớ cả câu trả lời “không có”.</strong> Tra tên một Pod trước khi nó tồn tại, câu trả lời “không có” được lưu lại (negative caching, cache phủ định). Tài liệu StatefulSet ghi CoreDNS đang lưu 30 giây. Tên Pod chỉ được phát khi Pod Ready, trừ khi Service đặt <code>publishNotReadyAddresses: true</code>. Cụm CSDL có các thành viên phải tìm nhau <em>trước</em> khi sẵn sàng thường cần cờ này. TTL và cache DNS: <a href="/courses/networking-for-developers/learn?lessonSlug=netdev-3-3-ttl-cache">Mạng 3.3</a>.</p></div>
<p>Ứng dụng đọc số thứ tự từ chính tên máy để biết mình là ai. Đây là mã Node chạy được, không phải mô phỏng:</p>
<pre><code class="language-javascript">import os from 'node:os';

export function identity(hostname = os.hostname()) {
  const m = hostname.match(/^(.+)-(&#92;d+)$/);
  if (!m) throw new Error(&#96;"&#36;{hostname}" không có số thứ tự: có phải Pod của StatefulSet?&#96;);
  const [, set, ordinal] = m;
  const i = Number(ordinal);
  return { set, ordinal: i, role: i === 0 ? 'primary' : 'replica', upstream: i === 0 ? null : &#96;&#36;{set}-0.&#36;{set}&#96; };
}

for (const name of ['labflow-node-0', 'labflow-node-2', 'labflow-api']) {
  try {
    console.log(name, '-&gt;', JSON.stringify(identity(name)));
  } catch (e) {
    console.log(name, '-&gt; LỖI:', e.message);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/06-vai-tro.mjs</code></pre>
<div class="out">labflow-node-0 -&gt; {"set":"labflow-node","ordinal":0,"role":"primary","upstream":null}
labflow-node-2 -&gt; {"set":"labflow-node","ordinal":2,"role":"replica","upstream":"labflow-node-0.labflow-node"}
labflow-api -&gt; LỖI: "labflow-api" không có số thứ tự: có phải Pod của StatefulSet?</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “có StatefulSet là CSDL tự nhân bản và tự bầu bản chính”.</strong> Không. StatefulSet chỉ lo tên, thứ tự và ổ đĩa. Ba Pod là ba ổ <em>độc lập</em>: ghi vào ổ 0 thì ổ 1 không có gì. Đoạn mã trên gán “số 0 là primary (bản chính)” chỉ là quy ước; Pod số 0 hỏng thì <strong>không ai tự lên thay</strong>. Cách tránh: cấu hình nhân bản của chính phần mềm, hoặc dùng operator (chương trình trong cụm biết vận hành CSDL đó, bài 5.3), hoặc thuê CSDL managed (nhà cung cấp vận hành).</p></div>

<h3>4. Volume riêng mỗi Pod: Pod chết, ổ ở lại</h3>
<p>Chuyện gì xảy ra khi <code>labflow-node-1</code> bị xoá?</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Pod bị xoá</span><span class="lz-d">PVC data-labflow-node-1 không bị đụng tới.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Bộ điều khiển thấy thiếu số 1</span><span class="lz-d">Mong muốn là 0, 1, 2; thực tế chỉ có 0 và 2.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Tạo lại đúng tên</span><span class="lz-d">Pod mới tên labflow-node-1, trỏ vào PVC cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chọn node gắn được ổ</span><span class="lz-d">Ổ nằm ở đâu thì ràng buộc Pod ở đó.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Container đọc lại dữ liệu</span><span class="lz-d">history.log còn dòng cũ, thêm một dòng mới.</span></div>
</div>
<p>Bước 4 hay bị quên. Trên kind, ổ thuộc hạng <code>standard</code> nằm trên đĩa của một node, nên Pod luôn phải về đúng node đó. Node đó không dùng được thì Pod đứng <code>Pending</code>, dù node khác còn trống. Trên cloud, đĩa khối thường buộc Pod ở cùng zone (khu trung tâm dữ liệu) với đĩa.</p>
<p>PVC sinh từ khuôn mang theo nhãn trong <code>selector</code> của StatefulSet. Nhờ vậy bạn lọc được bằng <code>-l app=labflow-node</code>.</p>

<h3>5. Thứ tự: tạo từ 0 lên, xoá từ lớn xuống</h3>
<p><code>podManagementPolicy</code> (cách quản lý Pod) mặc định là <code>OrderedReady</code>. Pod số 1 chỉ được tạo khi số 0 đã Running và Ready. Thu nhỏ thì xoá từ số lớn nhất, và các Pod đứng sau phải tắt hẳn trước. Giống mở ca: tổ trưởng vào bếp xong thì tổ viên tiếp theo mới vào. Mô phỏng đọc <code>statefulset.yaml</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const broken = process.argv[3] === undefined ? null : Number(process.argv[3]);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const policy = sts.spec.podManagementPolicy ?? 'OrderedReady';
const pod = (i) =&gt; &#96;&#36;{sts.metadata.name}-&#36;{i}&#96;;
console.log(&#96;podManagementPolicy = &#36;{policy}&#36;{broken === null ? '' : &#96;, giả sử &#36;{pod(broken)} không bao giờ Ready&#96;}&#96;);

const live = new Map(); // ordinal -&gt; ready?
const show = () =&gt; [...live].sort(([a], [b]) =&gt; a - b).map(([i, r]) =&gt; &#96;&#36;{i}:&#36;{r ? 'Ready' : 'chưa'}&#96;).join('  ') || '(không còn Pod)';

function scale(target) {
  console.log(&#96;&#92;n--- đặt replicas = &#36;{target}&#96;);
  for (let round = 1; round &lt;= 8; round++) {
    // kubelet: Pod tạo ở vòng trước giờ báo Ready
    for (const i of live.keys()) if (i !== broken) live.set(i, true);
    const missing = [...Array(target).keys()].filter((i) =&gt; !live.has(i));
    const extra = [...live.keys()].filter((i) =&gt; i &gt;= target).sort((a, b) =&gt; b - a);
    const notReady = [...live].filter(([, r]) =&gt; !r).map(([i]) =&gt; i);
    if (!missing.length &amp;&amp; !extra.length &amp;&amp; !notReady.length) return console.log(&#96;vòng &#36;{round}: xong     | &#36;{show()}&#96;);
    let act;
    if (policy === 'Parallel') {
      missing.forEach((i) =&gt; live.set(i, false));
      extra.forEach((i) =&gt; live.delete(i));
      act = [missing.length &amp;&amp; &#96;tạo &#36;{missing.map(pod)}&#96;, extra.length &amp;&amp; &#96;xoá &#36;{extra.map(pod)}&#96;].filter(Boolean).join('; ') || 'chờ';
    } else if (notReady.length) {
      act = &#96;CHỜ &#36;{pod(Math.min(...notReady))} Ready&#96;;
    } else if (missing.length) {
      live.set(missing[0], false);
      act = &#96;tạo &#36;{pod(missing[0])}&#96;;
    } else {
      live.delete(extra[0]);
      act = &#96;xoá &#36;{pod(extra[0])}&#96;;
    }
    console.log(&#96;vòng &#36;{round}: &#36;{act} | &#36;{show()}&#96;);
    if (act.startsWith('CHỜ') &amp;&amp; notReady.includes(broken)) return console.log('=&gt; kẹt: các vòng sau giống hệt');
  }
}

scale(sts.spec.replicas);
if (broken === null) scale(1);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = OrderedReady

--- đặt replicas = 3
vòng 1: tạo labflow-node-0 | 0:chưa
vòng 2: tạo labflow-node-1 | 0:Ready  1:chưa
vòng 3: tạo labflow-node-2 | 0:Ready  1:Ready  2:chưa
vòng 4: xong     | 0:Ready  1:Ready  2:Ready

--- đặt replicas = 1
vòng 1: xoá labflow-node-2 | 0:Ready  1:Ready
vòng 2: xoá labflow-node-1 | 0:Ready
vòng 3: xong     | 0:Ready</div>
<p>Mô phỏng coi mỗi Pod mất đúng một “vòng” để Ready. Nó không tính thời gian kéo ảnh, gắn ổ hay lịch của scheduler. Giờ giả sử số 1 hỏng (tham số thứ hai là số của Pod hỏng):</p>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs chay/k8s-5-2-statefulset/k8s/statefulset.yaml 1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = OrderedReady, giả sử labflow-node-1 không bao giờ Ready

--- đặt replicas = 3
vòng 1: tạo labflow-node-0 | 0:chưa
vòng 2: tạo labflow-node-1 | 0:Ready  1:chưa
vòng 3: CHỜ labflow-node-1 Ready | 0:Ready  1:chưa
=&gt; kẹt: các vòng sau giống hệt</div>
<p><code>labflow-node-2</code> <strong>không bao giờ được tạo</strong>. Thấy StatefulSet thiếu Pod, đừng tìm lỗi ở Pod còn thiếu. Hãy tìm Pod số <em>nhỏ nhất</em> chưa Ready. Quy tắc này cũng áp cho thu nhỏ: còn Pod đứng trước chưa khoẻ thì việc xoá bị hoãn.</p>
<p>Nếu các bản không phụ thuộc nhau lúc khởi động, đặt <code>podManagementPolicy: Parallel</code> (song song). Tệp <code>extra/parallel.yaml</code> là bản chép của <code>statefulset.yaml</code>, thêm đúng một dòng dưới <code>replicas</code>:</p>
<pre><code class="language-yaml">  podManagementPolicy: Parallel</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/03-thu-tu.mjs chay/k8s-5-2-statefulset/extra/parallel.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
podManagementPolicy = Parallel

--- đặt replicas = 3
vòng 1: tạo labflow-node-0,labflow-node-1,labflow-node-2 | 0:chưa  1:chưa  2:chưa
vòng 2: xong     | 0:Ready  1:Ready  2:Ready

--- đặt replicas = 1
vòng 1: xoá labflow-node-2,labflow-node-1 | 0:Ready
vòng 2: xong     | 0:Ready</div>
<p><code>Parallel</code> chủ yếu đổi cách tạo và xoá khi co giãn. Trường này <strong>không sửa được</strong> sau khi tạo.</p>

<h3>6. Cập nhật: từ số lớn nhất xuống, và partition</h3>
<p><code>updateStrategy</code> mặc định là <code>RollingUpdate</code> (cuốn chiếu): xoá rồi tạo lại <strong>từng Pod</strong>, từ số lớn xuống số 0. Khác Deployment ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>: không có Pod “thừa” chạy trước, vì không thể có hai Pod cùng số 2. Kiểu còn lại là <code>OnDelete</code>: bạn tự xoá Pod nào thì Pod đó mới nhận bản mới.</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const bad = process.argv[3] === 'hong';
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const n = sts.spec.replicas;
const partition = sts.spec.updateStrategy?.rollingUpdate?.partition ?? 0;
const pods = Array.from({ length: n }, () =&gt; ({ rev: 'v1', ready: true }));
const show = () =&gt; pods.map((p, i) =&gt; &#96;&#36;{i}:&#36;{p.rev}&#36;{p.ready ? '' : '(hỏng)'}&#96;).join('  ');

console.log(&#96;partition = &#36;{partition}; đổi template v1 -&gt; v2&#36;{bad ? ' (v2 là ảnh hỏng)' : ''}&#96;);
console.log(&#96;đầu      | &#36;{show()}&#96;);

function rollout(template, ok) {
  for (let i = n - 1; i &gt;= partition; i--) {
    if (pods[i].rev === template &amp;&amp; pods[i].ready) continue;
    if (!pods[i].ready &amp;&amp; pods[i].rev !== template) {
      console.log(&#96;CHỜ      | &#36;{sts.metadata.name}-&#36;{i} chưa Ready, bộ điều khiển không thay nó&#96;);
      return;
    }
    pods[i] = { rev: template, ready: ok };
    console.log(&#96;thay &#36;{i}   | &#36;{show()}&#96;);
    if (!ok) return console.log(&#96;dừng     | &#36;{sts.metadata.name}-&#36;{i} không Ready, không đụng Pod còn lại&#96;);
  }
  console.log(&#96;xong     | &#36;{show()}&#96;);
}

rollout('v2', !bad);
if (bad) {
  console.log('&#92;n--- sửa template về v1, không làm gì thêm');
  rollout('v1', true);
  const stuck = pods.findIndex((p) =&gt; !p.ready);
  console.log(&#96;&#92;n--- xoá tay Pod &#36;{sts.metadata.name}-&#36;{stuck}&#96;);
  pods[stuck] = { rev: 'v1', ready: true };
  console.log(&#96;tạo lại  | &#36;{show()}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 0; đổi template v1 -&gt; v2
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2
thay 1   | 0:v1  1:v2  2:v2
thay 0   | 0:v2  1:v2  2:v2
xong     | 0:v2  1:v2  2:v2</div>
<p><strong>Partition</strong> (vạch chia): chỉ Pod có số <em>lớn hơn hoặc bằng</em> vạch mới được cập nhật. Pod có số nhỏ hơn vạch, dù bị xoá hay sập rồi dựng lại, vẫn nhận bản <strong>CŨ</strong>: được tạo lại không có nghĩa là được lấy template mới. Đây là canary (thử bản mới trên một phần nhỏ trước) làm bằng một con số. Tệp <code>extra/partition.yaml</code> là bản chép của <code>statefulset.yaml</code>, thêm đoạn này dưới <code>replicas</code>:</p>
<pre><code class="language-yaml">  updateStrategy:
    type: RollingUpdate
    rollingUpdate:
      partition: 2</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/extra/partition.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 2; đổi template v1 -&gt; v2
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2
xong     | 0:v1  1:v1  2:v2</div>
<p>Thấy bản mới ổn thì hạ vạch xuống 0. Từ 1.37 còn có <code>rollingUpdate.maxUnavailable</code> ở mức beta (thử nghiệm giai đoạn sau, bật sẵn), mặc định 1. Cụm bản cũ hơn có thể không dùng được trường này.</p>
<h4>Bản mới hỏng thì sao</h4>
<p>Chuyện thật của cuongthai.com ngày 18/08/2026: ảnh backend dựng nhầm Dockerfile, build xanh, tráo xanh, rồi khởi động lại vô tận, API trả 502 khoảng bảy phút. Với một StatefulSet nhiều bản, cập nhật cuốn chiếu sẽ <strong>dừng ở Pod đầu tiên không Ready</strong>, các Pod còn lại vẫn chạy bản cũ. Nó chỉ cứu được khi có từ hai bản trở lên và có readiness probe nói thật.</p>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/k8s/statefulset.yaml hong</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
partition = 0; đổi template v1 -&gt; v2 (v2 là ảnh hỏng)
đầu      | 0:v1  1:v1  2:v1
thay 2   | 0:v1  1:v1  2:v2(hỏng)
dừng     | labflow-node-2 không Ready, không đụng Pod còn lại

--- sửa template về v1, không làm gì thêm
CHỜ      | labflow-node-2 chưa Ready, bộ điều khiển không thay nó

--- xoá tay Pod labflow-node-2
tạo lại  | 0:v1  1:v1  2:v1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa template về bản cũ rồi ngồi chờ.</strong> Với <code>OrderedReady</code>, tài liệu ghi đây là lỗi đã biết: bộ điều khiển vẫn chờ Pod hỏng Ready, mà nó không bao giờ Ready. Cách tránh: quay template về bản tốt <em>rồi xoá tay</em> những Pod đã nhận bản hỏng. Ghi bước này vào runbook (sổ tay xử lý sự cố).</p></div>

<h3>7. Thu nhỏ và xoá: ổ đĩa không tự mất</h3>
<p>Mặc định, thu nhỏ hay xoá StatefulSet <strong>không xoá PVC</strong>. Đây là chủ ý: mất dữ liệu đau hơn tốn đĩa. Trường <code>persistentVolumeClaimRetentionPolicy</code> (chính sách giữ phiếu, ổn định từ 1.32) có hai nút, cả hai mặc định <code>Retain</code> (giữ): <code>whenScaled</code> (khi thu nhỏ) và <code>whenDeleted</code> (khi xoá StatefulSet).</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet');
const file = process.argv[2] ?? new URL('k8s/statefulset.yaml', import.meta.url);
const [sts] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const policy = { whenDeleted: 'Retain', whenScaled: 'Retain', ...sts.spec.persistentVolumeClaimRetentionPolicy };
const claim = (i) =&gt; &#96;&#36;{sts.spec.volumeClaimTemplates[0].metadata.name}-&#36;{sts.metadata.name}-&#36;{i}&#96;;
console.log(&#96;whenScaled=&#36;{policy.whenScaled}, whenDeleted=&#36;{policy.whenDeleted}&#96;);

const pvcs = new Map(); // tên PVC -&gt; dữ liệu đời thứ mấy
let generation = 0;
let replicas = 0;
function scale(to, label) {
  const notes = [];
  for (let i = replicas; i &lt; to; i++) {
    if (pvcs.has(claim(i))) notes.push(&#96;&#36;{claim(i)}: dùng lại (dữ liệu đời &#36;{pvcs.get(claim(i))})&#96;);
    else { pvcs.set(claim(i), ++generation); notes.push(&#96;&#36;{claim(i)}: tạo mới (ổ trống, đời &#36;{generation})&#96;); }
  }
  for (let i = replicas - 1; i &gt;= to; i--) {
    if (policy.whenScaled === 'Delete') { pvcs.delete(claim(i)); notes.push(&#96;&#36;{claim(i)}: XOÁ&#96;); }
    else notes.push(&#96;&#36;{claim(i)}: giữ lại, không Pod nào dùng&#96;);
  }
  replicas = to;
  console.log(&#96;&#92;n&#36;{label}: replicas -&gt; &#36;{to}&#96;);
  notes.forEach((x) =&gt; console.log('  ' + x));
}

scale(sts.spec.replicas, 'tạo StatefulSet');
scale(1, 'thu nhỏ');
scale(sts.spec.replicas, 'tăng lại');
console.log('&#92;nxoá StatefulSet');
if (policy.whenDeleted === 'Delete') { pvcs.clear(); console.log('  mọi PVC bị xoá'); }
else console.log(&#96;  còn lại &#36;{pvcs.size} PVC: &#36;{[...pvcs.keys()].join(', ')}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/05-pvc.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet
whenScaled=Retain, whenDeleted=Retain

tạo StatefulSet: replicas -&gt; 3
  data-labflow-node-0: tạo mới (ổ trống, đời 1)
  data-labflow-node-1: tạo mới (ổ trống, đời 2)
  data-labflow-node-2: tạo mới (ổ trống, đời 3)

thu nhỏ: replicas -&gt; 1
  data-labflow-node-2: giữ lại, không Pod nào dùng
  data-labflow-node-1: giữ lại, không Pod nào dùng

tăng lại: replicas -&gt; 3
  data-labflow-node-1: dùng lại (dữ liệu đời 2)
  data-labflow-node-2: dùng lại (dữ liệu đời 3)

xoá StatefulSet
  còn lại 3 PVC: data-labflow-node-0, data-labflow-node-1, data-labflow-node-2</div>
<p>“Đời” là số do mô phỏng đặt để phân biệt ổ cũ với ổ mới. Giờ đặt <code>whenScaled: Delete</code>, như tệp <code>extra/retention.yaml</code> (bản chép của <code>statefulset.yaml</code>, thêm đoạn này dưới <code>replicas</code>):</p>
<pre><code class="language-yaml">  persistentVolumeClaimRetentionPolicy:
    whenDeleted: Retain
    whenScaled: Delete</code></pre>
<pre><code class="language-bash">node chay/k8s-5-2-statefulset/05-pvc.mjs chay/k8s-5-2-statefulset/extra/retention.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo mục persistentVolumeClaimRetentionPolicy của trang StatefulSet
whenScaled=Delete, whenDeleted=Retain

tạo StatefulSet: replicas -&gt; 3
  data-labflow-node-0: tạo mới (ổ trống, đời 1)
  data-labflow-node-1: tạo mới (ổ trống, đời 2)
  data-labflow-node-2: tạo mới (ổ trống, đời 3)

thu nhỏ: replicas -&gt; 1
  data-labflow-node-2: XOÁ
  data-labflow-node-1: XOÁ

tăng lại: replicas -&gt; 3
  data-labflow-node-1: tạo mới (ổ trống, đời 4)
  data-labflow-node-2: tạo mới (ổ trống, đời 5)

xoá StatefulSet
  còn lại 3 PVC: data-labflow-node-0, data-labflow-node-1, data-labflow-node-2</div>
<p>Ổ số 1 và 2 giờ là ổ trống. Chính sách này chỉ áp khi Pod bị bỏ do thu nhỏ hoặc do xoá StatefulSet; Pod sập hay bị đuổi rồi dựng lại thì PVC vẫn nguyên. PVC bị xoá thì ổ thật còn hay mất tuỳ reclaim policy của PV (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>).</p>
<ul>
<li><strong>Ổ mồ côi tốn tiền:</strong> trên cloud, ổ không ai dùng vẫn thường bị tính phí. Giống đĩa VPS bị cache và ảnh cũ chiếm dần: phải có người nhìn và dọn.</li>
<li><strong>Dữ liệu cũ sống lại:</strong> tạo StatefulSet cùng tên, cùng namespace, cùng tên khuôn thì Pod nhận lại đúng PVC cũ. Muốn “làm lại từ đầu” mà thấy dữ liệu cũ là vì vậy.</li>
<li><strong>Góc kẻ xấu:</strong> cũng vì vậy, ai được tạo Pod trong namespace đó có thể gắn một PVC còn sót và đọc dữ liệu. Và ai ở trong cụm tra được headless Service thì thấy IP từng thành viên. Phòng: dọn PVC đã hết dùng sau khi chắc đã sao lưu, giới hạn quyền (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), chặn đường mạng tới CSDL (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>), và CSDL vẫn phải có mật khẩu.</li>
</ul>
<p>Muốn tắt êm theo thứ tự trước khi xoá, hãy <code>scale</code> về 0 rồi mới xoá. Xoá thẳng StatefulSet thì không có lời hứa nào về thứ tự tắt. Headless Service là đối tượng riêng, phải xoá riêng.</p>

<h3>8. Những gì không sửa được, và cách tăng đĩa</h3>
<p>API từ chối sửa bốn trường sau khi tạo (theo mã kiểm của Kubernetes 1.37): <code>selector</code>, <code>serviceName</code>, <code>volumeClaimTemplates</code>, <code>podManagementPolicy</code>.</p>
<p>Hệ quả đau nhất: bạn không đổi được <code>storage: 1Gi</code> thành <code>5Gi</code> trong khuôn. Cách đi vòng, chỉ làm được khi StorageClass cho tăng dung lượng (<code>allowVolumeExpansion: true</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sao lưu</span><span class="lz-d">Có bản chép ngoài cụm và đã thử khôi phục.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa từng PVC</span><span class="lz-d">Tăng resources.requests.storage của từng phiếu.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Xoá vỏ, giữ Pod</span><span class="lz-d">kubectl delete statefulset … --cascade=orphan.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Apply khuôn mới</span><span class="lz-d">StatefulSet mới nhận lại các Pod khớp selector; Pod tạo sau dùng cỡ mới.</span></div>
</div>
<p>Hạng <code>standard</code> của kind không bật cờ tăng dung lượng, nên bài không bắt bạn chạy chuỗi này. <code>--cascade=orphan</code> nghĩa là “xoá đối tượng cha, để con lại”.</p>

<h3>9. Node mất liên lạc: vì sao StatefulSet cố tình không vội</h3>
<p>Nếu máy chứa <code>labflow-node-1</code> đứt mạng thì sao? Với Deployment, sau khoảng chờ (mặc định 300 giây kể từ khi cụm gắn dấu node hỏng), Pod bị đuổi và Pod thay thế được tạo. StatefulSet thì <strong>không tạo</strong> bản thay mang cùng tên khi chưa có ai xác nhận Pod cũ đã chết. Pod cũ nằm ở <code>Terminating</code> hoặc <code>Unknown</code>.</p>
<p>Lý do: control plane (ban quản lý cụm) không phân biệt được “máy đã chết” với “máy còn chạy nhưng không gọi được”. Nếu tạo thêm một số 1 trong khi số 1 cũ vẫn ghi dữ liệu, bạn có <strong>split brain</strong> (hai “bộ não” cùng tưởng mình là một), có thể hỏng dữ liệu. StatefulSet giữ nguyên tắc <em>nhiều nhất một Pod cho mỗi danh tính</em>.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Cách 1 (nên)</span><span class="lz-v">Cứu node hoặc mạng. Kubelet quay lại sẽ hoàn tất việc xoá.</span></div>
<div class="lz-layer"><span class="lz-k">Cách 2 (nên)</span><span class="lz-v">Máy đã chắc chắn tắt hẳn: gắn taint out-of-service (giải thích ngay dưới), hoặc xoá đối tượng Node.</span></div>
<div class="lz-layer"><span class="lz-k">Cách cuối</span><span class="lz-v">Ép xoá Pod: kubectl delete pod … --grace-period=0 --force. Lệnh này không đợi kubelet xác nhận.</span></div>
</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Pod kẹt <code>Terminating</code> thì cứ <code>--force</code> cho nhanh.</strong> Lệnh chỉ xoá <em>bản ghi</em> trong cụm; tiến trình trên máy kia có thể vẫn chạy. Cách tránh: chỉ ép xoá khi đã chắc máy cũ đã tắt hoặc bị cô lập khỏi ổ đĩa và mạng.</p></div>
<h4>Node đã tắt hẳn: non-graceful node shutdown</h4>
<p><strong>Non-graceful node shutdown</strong> (node tắt không êm) là khi máy tắt mà kubelet không kịp dọn Pod, ví dụ mất điện hoặc hỏng phần cứng. Pod của StatefulSet kẹt ở <code>Terminating</code>, ổ vẫn bị ghi là đang gắn vào máy cũ. Cách chuẩn, ổn định từ Kubernetes 1.28, là gắn một <strong>taint</strong> (dấu đánh trên node để đẩy Pod ra) để nói với cụm: “tôi xác nhận máy này đã ngừng hoạt động”.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chắc chắn máy đã tắt</span><span class="lz-d">Kiểm ở trang quản trị cloud hoặc nguồn điện. Mất mạng hay đang khởi động lại thì chưa được tính.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Gắn taint</span><span class="lz-d">Pod không có toleration (giấy phép chịu taint) khớp sẽ bị ép xoá.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Gỡ volume</span><span class="lz-d">Cụm tháo ngay volume của các Pod đó khỏi node cũ.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Dựng lại nơi khác</span><span class="lz-d">StatefulSet tạo lại Pod cùng tên; nó chạy được ở node khác nếu ổ gắn sang đó được.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Gỡ taint</span><span class="lz-d">Khi Pod đã chuyển đi và node đã hồi phục, bạn tự gỡ. Taint không tự mất.</span></div>
</div>
<p>Ba lệnh theo thứ tự: gắn taint, xem Pod đã chuyển chưa, và gỡ taint (dấu <code>-</code> ở cuối). Thay <code>NODE_NAME</code> bằng tên node. Lệnh thứ ba chỉ chạy sau khi node đã hồi phục, đừng dán cả ba một lượt:</p>
<pre><code class="language-bash">kubectl taint nodes NODE_NAME node.kubernetes.io/out-of-service=nodeshutdown:NoExecute
kubectl get pods -A -o wide
kubectl taint nodes NODE_NAME node.kubernetes.io/out-of-service=nodeshutdown:NoExecute-</code></pre>
<div class="callout danger"><p><strong>Chỉ gắn taint này sau khi chắc máy đã tắt.</strong> Nếu máy còn chạy, tiến trình cũ có thể vẫn ghi vào ổ trong lúc Pod mới cũng dùng ổ đó, dẫn tới split brain và hỏng dữ liệu. Taint áp cho cả node, nên mọi Pod không có toleration khớp trên đó đều bị xoá. Các lệnh này chưa được chạy trong bài.</p></div>
<p>Nhớ thêm: nếu ổ nằm trên đúng node chết (ổ local như trên kind), taint cũng không chuyển được ổ đi. Pod mới không đem được dữ liệu theo, thường đứng <code>Pending</code>. Lúc đó cần node cũ sống lại, một bản nhân bản hoặc bản sao lưu.</p>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">ghi sổ</span><span class="lz-d">Lưu StatefulSet, Service, PVC và các ControllerRevision (ảnh chụp từng đời template).</span></div>
<div class="lz-step"><span class="lz-k">Controller manager</span><span class="lz-t">điều hoà</span><span class="lz-d">Bộ điều khiển StatefulSet tạo PVC và Pod đúng số, đúng thứ tự.</span></div>
<div class="lz-step"><span class="lz-k">Provisioner + scheduler</span><span class="lz-t">ổ và chỗ</span><span class="lz-d">Cấp PV, chọn node gắn được ổ.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">chạy</span><span class="lz-d">Mount ổ, chạy container, hỏi readiness.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS</span><span class="lz-t">trả tên</span><span class="lz-d">Trả IP của từng Pod. Headless Service không có IP ảo cho kube-proxy chia tải.</span></div>
</div>

<h3>11. Chạy thử từng bước trên cụm kind</h3>
<p>Tệp thêm một Pod khách để gọi từ trong cụm:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: client
  namespace: bai-5-2
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: shell
      image: busybox:1.36
      command: ["sh", "-c", "sleep 3600"]</code></pre>
<p><strong>Bước 1 — tạo và nhìn thứ tự.</strong></p>
<pre><code class="language-bash">kubectl apply -k chay/k8s-5-2-statefulset/k8s
kubectl -n bai-5-2 get pods -w          # Ctrl+C khi đủ 3 Pod
kubectl -n bai-5-2 get statefulset,pods,pvc -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod số 0 xuất hiện trước, đạt READY 1/1 rồi số 1 mới xuất hiện, rồi tới số 2. Có ba PVC tên <code>data-labflow-node-0</code> tới <code>-2</code>, đều <code>Bound</code>. <strong>Đạt khi:</strong> StatefulSet báo READY 3/3.</p></div>
<p><strong>Bước 2 — gọi đúng từng Pod bằng tên, rồi giết số 1.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/extra/client.yaml
kubectl -n bai-5-2 wait --for=condition=Ready pod/client
kubectl -n bai-5-2 exec client -- wget -qO- http://labflow-node-1.labflow-node:8080/history.log
kubectl -n bai-5-2 delete pod labflow-node-1
kubectl -n bai-5-2 wait --for=condition=Ready pod/labflow-node-1
kubectl -n bai-5-2 exec client -- wget -qO- http://labflow-node-1.labflow-node:8080/history.log</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần đọc đầu có một dòng <code>start labflow-node-1</code>, lần sau có hai dòng. Nếu lệnh <code>wait</code> báo không tìm thấy Pod vì chưa kịp tạo, chạy lại. Nếu <code>wget</code> chưa phân giải được tên ngay, đợi khoảng nửa phút rồi thử lại. <strong>Đạt khi:</strong> sau khi xoá Pod, tệp có đúng thêm một dòng và dòng cũ còn nguyên.</p></div>
<p><strong>Bước 3 — vạch chia.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/extra/partition.yaml
kubectl -n bai-5-2 rollout restart statefulset/labflow-node
kubectl -n bai-5-2 get pods -w          # Ctrl+C khi yên
kubectl -n bai-5-2 get controllerrevisions</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> chỉ <code>labflow-node-2</code> bị thay (cột AGE trẻ lại), số 0 và 1 giữ nguyên. Danh sách ControllerRevision có hơn một đời. <strong>Đạt khi:</strong> đúng một Pod được tạo mới.</p></div>
<p><strong>Bước 4 — bản hỏng và cách thoát.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-2-statefulset/k8s/statefulset.yaml
kubectl -n bai-5-2 patch statefulset labflow-node --type=merge -p '{"spec":{"updateStrategy":{"rollingUpdate":{"partition":0}}}}'
kubectl -n bai-5-2 rollout status statefulset/labflow-node
kubectl -n bai-5-2 set image statefulset/labflow-node node=busybox:khong-co-tag-nay
kubectl -n bai-5-2 get pods
kubectl -n bai-5-2 set image statefulset/labflow-node node=busybox:1.36
kubectl -n bai-5-2 get pods            # đợi một lúc rồi xem lại
kubectl -n bai-5-2 delete pod labflow-node-2
kubectl -n bai-5-2 get pods -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> chỉ số 2 chuyển sang lỗi kéo ảnh (<code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code>), số 0 và 1 vẫn Running. Sau khi trả lại ảnh tốt, số 2 theo tài liệu vẫn kẹt cho tới khi bạn xoá nó. <strong>Đạt khi:</strong> sau lệnh xoá, ba Pod đều READY 1/1.</p></div>
<p><strong>Bước 5 — thu nhỏ, xoá, tìm ổ còn sót.</strong></p>
<pre><code class="language-bash">kubectl -n bai-5-2 scale statefulset labflow-node --replicas=1
kubectl -n bai-5-2 get pods,pvc
kubectl -n bai-5-2 scale statefulset labflow-node --replicas=0
kubectl -n bai-5-2 delete statefulset labflow-node
kubectl -n bai-5-2 get pvc -l app=labflow-node</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> còn một Pod nhưng vẫn ba PVC; xoá StatefulSet rồi ba PVC vẫn <code>Bound</code>. <strong>Đạt khi:</strong> lệnh cuối liệt kê đủ ba PVC.</p></div>
<p><strong>Dọn dẹp:</strong> lệnh dưới xoá cả namespace, kéo theo PVC; với hạng <code>standard</code> là mất luôn dữ liệu.</p>
<pre><code class="language-bash">kubectl delete -k chay/k8s-5-2-statefulset/k8s --ignore-not-found</code></pre>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li>Ít ai tự viết StatefulSet cho CSDL từ đầu. Thường dùng chart (gói manifest) hoặc operator đã được kiểm, hoặc CSDL managed. Nhưng khi hỏng, người trực vẫn phải đọc được StatefulSet bên dưới.</li>
<li>Manifest nằm trong Git, review như mã, và được đưa lên bằng CI hoặc GitOps (cụm tự đồng bộ theo Git). Thay đổi <code>volumeClaimTemplates</code> hay <code>whenScaled</code> phải được soi kỹ.</li>
<li>dev, staging, prod tách namespace hoặc tách cụm. Dev thường chỉ được đọc ở production; quyền xoá Pod, PVC giữ rất hẹp.</li>
<li>Runbook ghi: Pod số nhỏ nhất chưa Ready là chỗ nhìn đầu tiên; rollout kẹt thì quay template rồi xoá Pod hỏng; cấm ép xoá khi chưa xác nhận node.</li>
<li>Rà định kỳ PVC không còn Pod dùng, vì chúng vẫn tính vào chi phí của namespace.</li>
<li>Nâng cấp cụm theo lịch (mỗi bản minor được vá khoảng một năm), kiểm sao lưu trước, vì nâng node sẽ đuổi Pod. Ngân sách gián đoạn học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</li>
</ul>

<h3>13. Với cuongthai.com: khi nào không cần</h3>
<p>cuongthai.com chạy một PostgreSQL và Redis bằng Docker Compose trên một VPS. Với <em>một</em> bản, Compose đã cho đủ thứ bài này nói: gọi nhau bằng tên service cố định, dữ liệu nằm ngoài container, chết thì khởi động lại theo chính sách restart. Đừng thử <code>docker compose up --scale</code> cho CSDL: các bản sẽ dùng chung một named volume (ổ có tên), không phải mỗi bản một ổ.</p>
<div class="note-ct">StatefulSet đáng dùng khi cùng lúc có: bạn đã chạy Kubernetes vì lý do khác, phần mềm có từ hai thành viên trở lên với dữ liệu riêng, và nhóm biết sao lưu, nhân bản, khôi phục phần mềm đó. Thiếu điều thứ ba thì CSDL managed thường là lựa chọn an toàn hơn. Cân nhắc tiếp ở bài 5.3.</div>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/fresher — StatefulSet khác Deployment ở đâu?</h4>
<p><strong>Trả lời mẫu:</strong> “Pod của StatefulSet có tên theo số cố định, có tên DNS riêng qua headless Service, mỗi Pod một PVC riêng, và mặc định tạo, xoá, cập nhật theo thứ tự.” <strong>Đào sâu:</strong> vì sao CSDL cần tên cố định? Vì bản phụ phải biết địa chỉ bản chính, và mỗi bản phải nhận lại đúng ổ của mình. <strong>Lỗi hay gặp:</strong> “Deployment không gắn được volume” — gắn được, chỉ là không cấp riêng cho từng bản.</p>
<h4>1–2 năm — Pod số 2 không xuất hiện, bạn làm gì?</h4>
<p><strong>Trả lời mẫu:</strong> “Xem Pod số nhỏ nhất chưa Ready, đọc <code>describe</code> và log của nó, kiểm PVC có <code>Bound</code> không.” <strong>Đào sâu:</strong> vì sao không đổi sang <code>Parallel</code>? Trường đó không sửa được, và phần mềm có thể cần thứ tự. <strong>Lỗi hay gặp:</strong> chỉ nhìn Pod đang thiếu.</p>
<h4>1–2 năm — Thu từ 3 xuống 1 rồi tăng lại 3, dữ liệu ra sao?</h4>
<p><strong>Trả lời mẫu:</strong> “Mặc định PVC được giữ, nên số 1 và 2 nhận lại ổ cũ. Nếu <code>whenScaled: Delete</code> thì là ổ mới trống.” <strong>Đào sâu:</strong> vì sao ổ cũ có thể là vấn đề? Dữ liệu đã lạc hậu so với bản chính, phần mềm phải biết đồng bộ lại. <strong>Lỗi hay gặp:</strong> “thu nhỏ là mất dữ liệu”.</p>
<h4>3+ năm — Node chứa Pod CSDL mất liên lạc, có ép xoá không?</h4>
<p><strong>Trả lời mẫu:</strong> “Chưa. Trước hết xác định node đã chết thật hay chỉ đứt mạng, và cô lập nó. Ép xoá khi tiến trình cũ còn ghi thì có thể split brain. Nếu chắc máy đã tắt hẳn, tôi gắn taint <code>node.kubernetes.io/out-of-service</code> để cụm xoá Pod và gỡ volume, rồi gỡ taint khi node hồi phục. Ổ local thì cách này không chuyển được dữ liệu.” <strong>Đào sâu:</strong> vì sao hệ thống không tự làm? Từ xa không phân biệt được chết với đứt mạng; lý thuyết sẽ học ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>. <strong>Lỗi hay gặp:</strong> coi <code>--force</code> là cách gỡ kẹt bình thường.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>k8s/statefulset.yaml</code> thành một tệp mới, đổi <code>replicas</code> thành 4, chạy <code>02-dinh-danh.mjs</code> với tệp đó (truyền đường dẫn làm tham số).</li>
<li>Đoán trước, rồi chạy <code>03-thu-tu.mjs</code> với tệp đó và tham số <code>0</code>: bao nhiêu Pod được tạo?</li>
<li>Trong <code>extra/partition.yaml</code> đổi <code>partition</code> thành 1, đoán Pod nào được thay, chạy <code>node chay/k8s-5-2-statefulset/04-rollout.mjs chay/k8s-5-2-statefulset/extra/partition.yaml</code>, rồi trả lại 2. Không truyền đường dẫn thì script đọc <code>k8s/statefulset.yaml</code> (partition 0).</li>
<li>Trên kind, làm Bước 1 và Bước 2 của mục 11, rồi dọn dẹp.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in đủ bốn Pod có PVC từ <code>data-labflow-node-0</code> tới <code>-3</code>; bước 2 chỉ tạo <code>labflow-node-0</code> rồi kẹt; bước 3 thay số 2 và 1, giữ số 0; bước 4 thấy <code>history.log</code> của Pod số 1 có hai dòng <code>start</code>.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">StatefulSet (bộ Pod có danh tính)</span><span class="v">Giữ N Pod có số thứ tự, tên và ổ riêng.</span></div>
<div class="kv"><span class="k">Ordinal (số thứ tự)</span><span class="v">Số ở cuối tên Pod, mặc định từ 0.</span></div>
<div class="kv"><span class="k">Headless Service (Service không IP ảo)</span><span class="v">DNS trả thẳng IP Pod, mỗi Pod có tên riêng.</span></div>
<div class="kv"><span class="k">volumeClaimTemplates (khuôn phiếu xin ổ)</span><span class="v">Sinh một PVC cho mỗi Pod.</span></div>
<div class="kv"><span class="k">OrderedReady (tuần tự, chờ sẵn sàng)</span><span class="v">Pod sau chỉ được xử lý khi Pod trước đã khoẻ.</span></div>
<div class="kv"><span class="k">Partition (vạch chia cập nhật)</span><span class="v">Chỉ Pod có số từ vạch trở lên nhận bản mới.</span></div>
<div class="kv"><span class="k">Retention policy (chính sách giữ PVC)</span><span class="v">Giữ hay xoá PVC khi thu nhỏ hoặc xoá StatefulSet.</span></div>
<div class="kv"><span class="k">Split brain (hai bộ não)</span><span class="v">Hai tiến trình cùng tưởng mình là một thành viên.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>StatefulSet cho mỗi Pod một danh tính bền: số thứ tự, tên DNS qua headless Service và PVC riêng; IP thì có thể đổi.</li>
<li>Nó không nhân bản dữ liệu và không bầu bản chính thay bạn.</li>
<li>Mặc định tạo từ 0 lên, xoá và cập nhật từ số lớn xuống; một Pod không Ready chặn cả chuỗi.</li>
<li>Rollout hỏng cần quay template <em>và</em> xoá Pod đã nhận bản hỏng.</li>
<li>Thu nhỏ hay xoá StatefulSet mặc định giữ PVC, nên phải chủ động dọn và chủ động sao lưu.</li>
<li>Đừng ép xoá Pod khi chưa chắc tiến trình cũ đã dừng.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets — tài liệu chính thức</span><span class="lc-sub">Danh tính, thứ tự, partition, chính sách giữ PVC và các giới hạn đã biết.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tutorials/stateful-application/basic-stateful-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🧪</span>
  <span class="lc-body"><span class="lc-title">StatefulSet Basics — bài thực hành chính thức</span><span class="lc-sub">Làm lại thứ tự, co giãn và cập nhật trên cụm của bạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/force-delete-stateful-set-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">⚠️</span>
  <span class="lc-body"><span class="lc-title">Ép xoá Pod của StatefulSet</span><span class="lc-sub">Đọc trước khi gõ --force trên cụm thật.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/cluster-administration/node-shutdown/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Node shutdown — tài liệu chính thức</span><span class="lc-sub">Non-graceful node shutdown, taint out-of-service và các điều kiện trước khi dùng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/delete-stateful-set/" target="_blank" rel="noopener">
  <span class="lc-ico">🗑️</span>
  <span class="lc-body"><span class="lc-title">Xoá một StatefulSet</span><span class="lc-sub">Cascade, orphan và việc dọn PVC.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.3 — Running Postgres on Kubernetes (and whether you should)|||5.3 — Chạy Postgres trên Kubernetes (và có nên không)",
      slug: "k8s-5-3-postgres",
      type: "LESSON",
      isFreePreview: true,
      description: "So ba cách đặt PostgreSQL (StatefulSet tự viết, operator CloudNativePG, dịch vụ quản lý), sao lưu bằng CronJob, diễn tập khôi phục và tiêu chí chọn.",
      content: `${SL('k8s-05-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.3 · PostgreSQL on Kubernetes</span>
<h2>Getting Postgres to run on Kubernetes is the easy part; keeping the data is the hard part</h2>
<p class="lead">Where should LabFlow's database live: a hand-written StatefulSet, an operator, or a provider's managed service? After this lesson you can write a correct minimal Postgres manifest, schedule backups and rehearse a restore, read a CloudNativePG operator manifest, and choose an option by criteria rather than by feel.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — streaming replication</a>: a replica keeps replaying the primary's WAL (write-ahead log: a ledger of every change). A replica is not a backup, because an accidental delete is copied too. <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">15.1 — pg_dump</a> and <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2 — WAL and point-in-time recovery</a> taught the tools. This lesson does not repeat them; it answers <em>who</em> does those jobs on Kubernetes.</p></div>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">PV/PVC (5.1)</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet (5.2)</a>. A PVC is a “locker rental slip”: a request for disk. A StatefulSet gives each Pod a fixed name and disk. Program output is printed in Vietnamese; key words are explained next to the blocks.</p>
<p>The lesson's folder tree. Run every command from the folder that contains <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-3-postgres/
  k8s/    namespace.yaml  postgres.yaml  backup.yaml  kustomization.yaml
  cnpg/   cluster.yaml  backup-plugin.yaml  recovery.yaml  managed.yaml
  extra/  hong.yaml  backup-6h.yaml  restore-job.yaml
  01-doc-yaml.mjs … 07-kubectl.mjs</code></pre>

<h3>1. Three places to put a database</h3>
<p><strong>Analogy:</strong> your restaurant has a cash safe. Option one: buy the safe, keep the key, audit the books yourself (hand-written StatefulSet). Option two: hire a professional cashier who works <em>inside your restaurant</em> following their own procedures (operator). Option three: put the money in a bank, pay a fee, and they look after the vault (managed service). In every case the money is yours and you still need to know how much is there.</p>
<p>An <strong>operator</strong> is a program running in the cluster. It reads an object you declare and keeps making reality match it, with knowledge specific to one piece of software. A <strong>managed service</strong> is a database the cloud provider runs for you, for example Amazon RDS.</p>
<table><thead><tr><th>Job someone must do</th><th>Hand-written StatefulSet</th><th>Operator</th><th>Managed service</th></tr></thead><tbody>
<tr><td>Run the process, attach the disk</td><td>Kubernetes</td><td>Kubernetes + operator</td><td>Provider</td></tr>
<tr><td>Build replicas, fail over</td><td><strong>You</strong></td><td>Operator; you enable and check it</td><td>Provider, if you enable and pay for it</td></tr>
<tr><td>Backup schedule, keep WAL</td><td><strong>You</strong></td><td>Operator; you configure where</td><td>Mostly built in; you choose retention</td></tr>
<tr><td>Rehearse restores</td><td><strong>You</strong></td><td><strong>You</strong></td><td><strong>You</strong></td></tr>
<tr><td>Tables, indexes, slow queries</td><td><strong>You</strong></td><td><strong>You</strong></td><td><strong>You</strong></td></tr>
<tr><td>Upgrade Kubernetes without toppling the database</td><td><strong>You</strong></td><td><strong>You</strong></td><td>Database is outside the cluster</td></tr>
</tbody></table>
<p>Two middle rows are the same in every column: nobody tests your restore or fixes your queries for you.</p>

<h3>2. A minimal Postgres on a StatefulSet</h3>
<p>This is a <em>single</em>-member setup, enough for learning and test environments. File <code>k8s/postgres.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - name: pg
      port: 5432
      targetPort: pg
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - name: pg
              containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          resources:
            requests:
              cpu: 250m
              memory: 512Mi
            limits:
              cpu: 250m
              memory: 512Mi
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>The places that are easy to get wrong:</p>
<ul>
<li><code>POSTGRES_PASSWORD_FILE</code>: the official <code>postgres</code> image reads the password from a file, here a mounted Secret (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>). It is used only while the data directory is empty: changing the Secret later does <em>not</em> change the database password.</li>
<li><code>PGDATA</code>: points to a <em>subdirectory</em> of the disk. Some disk types have a <code>lost+found</code> folder at the root, and Postgres refuses to initialise a non-empty directory.</li>
<li>The mount path <code>/var/lib/postgresql/data</code> is right for <code>postgres:17</code>. Images of newer major versions changed the layout, so read the Docker Hub page before changing the tag.</li>
<li><code>readinessProbe</code> (“are you ready for customers”) uses <code>pg_isready -h 127.0.0.1</code>. It asks over TCP because during first initialisation the image runs a temporary server that has not opened TCP.</li>
<li>There is deliberately <strong>no</strong> liveness probe: a Postgres killed while recovering from a crash has to start over. Probes come in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</li>
<li><code>requests</code> equal to <code>limits</code> for both CPU and memory gives the Pod QoS class <code>Guaranteed</code>, among the last to be evicted when a node runs short of memory. Details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>. The 512Mi figure is for learning, not a recommendation.</li>
</ul>
<p>Check the manifest with a program that reads the actual YAML file. The seven checks are this lesson's own list (“ĐẠT” = pass, “HỎNG” = fail; “Soi” = inspecting):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const files = ['k8s/namespace.yaml', 'k8s/postgres.yaml', 'k8s/backup.yaml',
  'extra/restore-job.yaml',
  'cnpg/cluster.yaml', 'cnpg/backup-plugin.yaml', 'cnpg/recovery.yaml', 'cnpg/managed.yaml'];
for (const f of files) {
  for (const d of read(f)) console.log(&#96;&#36;{f.padEnd(24)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const file = process.argv[2] ?? 'k8s/postgres.yaml';
const docs = read(file);
const sts = docs.find((d) =&gt; d.kind === 'StatefulSet');
const c = sts.spec.template.spec.containers[0];
const env = Object.fromEntries((c.env ?? []).map((e) =&gt; [e.name, e]));
const mount = (c.volumeMounts ?? []).find((m) =&gt; m.mountPath === '/var/lib/postgresql/data');
const checks = [
  ['ảnh ghim phiên bản (không latest)', /:&#92;d/.test(c.image)],
  ['dữ liệu nằm trên PVC riêng', (sts.spec.volumeClaimTemplates ?? []).some((t) =&gt; t.metadata.name === mount?.name)],
  ['PGDATA là thư mục con của điểm mount', env.PGDATA?.value.startsWith('/var/lib/postgresql/data/')],
  ['không ghi mật khẩu thẳng trong YAML', !env.POSTGRES_PASSWORD?.value],
  ['có readinessProbe', Boolean(c.readinessProbe)],
  ['memory request = limit', c.resources?.requests?.memory !== undefined &amp;&amp; c.resources.requests.memory === c.resources.limits?.memory],
  ['replicas = 1 (StatefulSet không tự nhân bản)', sts.spec.replicas === 1],
];
console.log(&#96;&#92;nSoi &#36;{file}:&#96;);
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'}  &#36;{name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml       Namespace/bai-5-3
k8s/postgres.yaml        Service/labflow-pg
k8s/postgres.yaml        StatefulSet/labflow-pg
k8s/backup.yaml          PersistentVolumeClaim/labflow-pg-backup
k8s/backup.yaml          CronJob/labflow-pg-dump
extra/restore-job.yaml   Job/labflow-pg-restore-drill
cnpg/cluster.yaml        Cluster/labflow-db
cnpg/backup-plugin.yaml  ObjectStore/labflow-store
cnpg/backup-plugin.yaml  Cluster/labflow-db
cnpg/backup-plugin.yaml  ScheduledBackup/labflow-db-daily
cnpg/recovery.yaml       Cluster/labflow-db-restore
cnpg/managed.yaml        Service/labflow-db-managed

Soi k8s/postgres.yaml:
ĐẠT   ảnh ghim phiên bản (không latest)
ĐẠT   dữ liệu nằm trên PVC riêng
ĐẠT   PGDATA là thư mục con của điểm mount
ĐẠT   không ghi mật khẩu thẳng trong YAML
ĐẠT   có readinessProbe
ĐẠT   memory request = limit
ĐẠT   replicas = 1 (StatefulSet không tự nhân bản)</div>
<p>And here is what often results from a hasty copy off the internet, <code>extra/hong.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  serviceName: labflow-pg
  replicas: 3
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      containers:
        - name: postgres
          image: postgres:latest
          env:
            - name: POSTGRES_PASSWORD
              value: "123456"</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/01-doc-yaml.mjs extra/hong.yaml</code></pre>
<div class="out">k8s/namespace.yaml       Namespace/bai-5-3
k8s/postgres.yaml        Service/labflow-pg
k8s/postgres.yaml        StatefulSet/labflow-pg
k8s/backup.yaml          PersistentVolumeClaim/labflow-pg-backup
k8s/backup.yaml          CronJob/labflow-pg-dump
extra/restore-job.yaml   Job/labflow-pg-restore-drill
cnpg/cluster.yaml        Cluster/labflow-db
cnpg/backup-plugin.yaml  ObjectStore/labflow-store
cnpg/backup-plugin.yaml  Cluster/labflow-db
cnpg/backup-plugin.yaml  ScheduledBackup/labflow-db-daily
cnpg/recovery.yaml       Cluster/labflow-db-restore
cnpg/managed.yaml        Service/labflow-db-managed

Soi extra/hong.yaml:
HỎNG  ảnh ghim phiên bản (không latest)
HỎNG  dữ liệu nằm trên PVC riêng
HỎNG  PGDATA là thư mục con của điểm mount
HỎNG  không ghi mật khẩu thẳng trong YAML
HỎNG  có readinessProbe
HỎNG  memory request = limit
HỎNG  replicas = 1 (StatefulSet không tự nhân bản)</div>
<p>In the good version the password is not in Git; you create the Secret separately. Program 07 generates one with <code>kubectl</code> in client mode (no cluster needed; “chỉ in kind/tên” = prints kind/name only):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (...args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create secret generic labflow-pg -n bai-5-3 --from-literal=password=chi-de-hoc --dry-run=client -o yaml');
process.stdout.write(run('create', 'secret', 'generic', 'labflow-pg', '-n', 'bai-5-3', '--from-literal=password=chi-de-hoc', '--dry-run=client', '-o', 'yaml'));

console.log('&#92;n$ kubectl kustomize chay/k8s-5-3-postgres/k8s  (chỉ in kind/tên)');
for (const d of yaml.loadAll(run('kustomize', 'chay/k8s-5-3-postgres/k8s'))) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/07-kubectl.mjs</code></pre>
<div class="out">$ kubectl create secret generic labflow-pg -n bai-5-3 --from-literal=password=chi-de-hoc --dry-run=client -o yaml
apiVersion: v1
data:
  password: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-pg
  namespace: bai-5-3

$ kubectl kustomize chay/k8s-5-3-postgres/k8s  (chỉ in kind/tên)
Namespace/bai-5-3
Service/labflow-pg
PersistentVolumeClaim/labflow-pg-backup
StatefulSet/labflow-pg
CronJob/labflow-pg-dump</div>
<p><code>Y2hpLWRlLWhvYw==</code> is only base64 (writing text with a code table); anyone can reverse it. <code>chi-de-hoc</code> is a fake learning password.</p>

<h3>3. Setting replicas to 3 does not give you three copies</h3>
<p>This is the most expensive mistake in the lesson. For an API, raising <code>replicas</code> adds workers. For a database, it opens three <em>separate empty ledgers</em>. The program below reads <code>extra/hong.yaml</code> (which has <code>replicas: 3</code>) and assumes a Service spreads connections over the three Pods (“ghi” = write, “đọc từ” = read from, “lượt đặt” = bookings):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('extra/hong.yaml', import.meta.url);
const sts = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'StatefulSet');
const n = sts.spec.replicas;
// Each Pod is its own PostgreSQL with its own disk: no replication was configured
const dbs = Array.from({ length: n }, (_, i) =&gt; ({ pod: &#96;&#36;{sts.metadata.name}-&#36;{i}&#96;, rows: [] }));
console.log(&#96;replicas = &#36;{n}, không cấu hình nhân bản nào&#92;n&#96;);

// A Service in front spreads NEW connections over the Pods (round robin here for readability)
const bookings = ['An đặt phòng 301', 'Bình đặt phòng 302', 'Chi đặt phòng 303', 'Dũng đặt phòng 304', 'Em đặt phòng 305', 'Giang đặt phòng 306'];
bookings.forEach((b, i) =&gt; {
  const db = dbs[i % n];
  db.rows.push(b);
  console.log(&#96;ghi  "&#36;{b}"  -&gt;  &#36;{db.pod}&#96;);
});
console.log('');
for (const db of dbs) console.log(&#96;đọc từ &#36;{db.pod}: &#36;{db.rows.length}/&#36;{bookings.length} lượt đặt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/02-ba-ban.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
replicas = 3, không cấu hình nhân bản nào

ghi  "An đặt phòng 301"  -&gt;  labflow-pg-0
ghi  "Bình đặt phòng 302"  -&gt;  labflow-pg-1
ghi  "Chi đặt phòng 303"  -&gt;  labflow-pg-2
ghi  "Dũng đặt phòng 304"  -&gt;  labflow-pg-0
ghi  "Em đặt phòng 305"  -&gt;  labflow-pg-1
ghi  "Giang đặt phòng 306"  -&gt;  labflow-pg-2

đọc từ labflow-pg-0: 2/6 lượt đặt
đọc từ labflow-pg-1: 2/6 lượt đặt
đọc từ labflow-pg-2: 2/6 lượt đặt</div>
<p>The simulation ignores a lot: real load balancing is not this even, and <code>hong.yaml</code> has no per-Pod disk either. What it gets right: a StatefulSet does not copy data between Pods.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “I have 3 replicas, so my database is fault tolerant”.</strong> Three Pods without replication configured are three independent databases. Symptom: a user books a room, reloads, and sometimes sees it and sometimes does not. Avoid it: keep <code>replicas: 1</code> on a hand-written StatefulSet. If you need fault tolerance, use an operator or a managed service, which really do configure replication.</p></div>

<h3>4. Shutting Postgres down cleanly when a Pod is deleted</h3>
<p>The database Pod will be deleted many times: image upgrades, node upgrades, rescheduling. PostgreSQL has three shutdown modes, chosen by signal (a message the operating system sends to a process):</p>
<table><thead><tr><th>Signal</th><th>Mode</th><th>What it does</th></tr></thead><tbody>
<tr><td><code>SIGTERM</code></td><td>smart (polite)</td><td>Refuses new connections and <em>waits</em> for every open session to disconnect</td></tr>
<tr><td><code>SIGINT</code></td><td>fast</td><td>Aborts open transactions, disconnects sessions, writes a checkpoint and stops cleanly</td></tr>
<tr><td><code>SIGQUIT</code></td><td>immediate</td><td>Stops at once; the next start must recover from WAL</td></tr>
</tbody></table>
<p>A Prisma connection pool keeps sessions open for a long time, so “wait for every session” may never finish. When <code>terminationGracePeriodSeconds</code> (default 30 seconds) runs out, the process gets <code>SIGKILL</code> (immediate kill, exit code 137). The official <code>postgres</code> image declares <code>STOPSIGNAL SIGINT</code>, and the container runtime uses that instead of <code>SIGTERM</code> when stopping the container. If you build your own Postgres image, or use an unfamiliar one, check this.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You delete the Pod</span><span class="lz-d">The API server marks it as terminating.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Kubelet asks the runtime to stop it</span><span class="lz-d">The image's stop signal is sent, here SIGINT.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Fast shutdown</span><span class="lz-d">Sessions are dropped and a checkpoint is written (data held in memory goes to disk).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Overdue means SIGKILL</span><span class="lz-d">This manifest allows 60 seconds. Measure your real shutdown time.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">New Pod, old disk</span><span class="lz-d">Same name labflow-pg-0, data-labflow-pg-0 reattached. The API must reconnect.</span></div>
</div>
<p>With one member, the span from step 2 to step 5 is <strong>downtime</strong>. No setting removes it.</p>

<h3>5. Backups: a CronJob running pg_dump</h3>
<p>A PVC is not a backup. Delete a table by mistake and the disk faithfully records the delete. The simplest approach is a CronJob (a scheduled job, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>) running <code>pg_dump</code> (and <code>pg_dumpall</code>, explained just below). File <code>k8s/backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-backup
  namespace: bai-5-3
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: bai-5-3
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: labflow-pg
                      key: password
                - name: BACKUP_DIR
                  value: /backup
              command: ["sh", "-c"]
              args:
                - |
                  set -eu
                  base="$BACKUP_DIR/labflow-$(date +%Y%m%d-%H%M%S)"
                  f="$base.dump"
                  g="$base.globals.sql"
                  pg_dump -Fc -f "$f.tmp"
                  pg_restore --list "$f.tmp" &gt; /dev/null
                  pg_dumpall --globals-only -f "$g.tmp"
                  mv "$g.tmp" "$g"
                  mv "$f.tmp" "$f"
                  echo "OK $(basename "$f")"
              volumeMounts:
                - name: backup
                  mountPath: /backup
          volumes:
            - name: backup
              persistentVolumeClaim:
                claimName: labflow-pg-backup</code></pre>
<ul>
<li><code>concurrencyPolicy: Forbid</code>: no overlapping run while the previous one is unfinished. cuongthai.com once had two deploys race each other on 03/07/2026; overlapping backups are worth preventing from the start.</li>
<li><code>timeZone</code>: without it the schedule uses the controller manager's time zone, usually not Vietnam time.</li>
<li>Write to a <code>.tmp</code> name and rename only when everything is done. <code>set -e</code> makes the script stop at the first failing command.</li>
<li><code>pg_dumpall --globals-only</code> writes an extra <code>.globals.sql</code> file. The reason is just below.</li>
<li><code>pg_restore --list</code> only reads the dump's <em>table of contents</em>. It catches junk files but does <strong>not</strong> prove the data is intact. The only proof is a real restore.</li>
<li>This lesson does not delete old copies, so the disk will fill. A real setup needs a retention policy.</li>
</ul>
<h4>pg_dump takes only one database</h4>
<p><code>pg_dump</code> copies <strong>one</strong> database: tables, data, indexes, and the privileges granted on the objects inside it. It does <strong>not</strong> include what belongs to the whole Postgres server: roles (accounts) and their passwords, role memberships, tablespaces. It is like copying one department's files but not the building's list of access badges.</p>
<table><thead><tr><th>Needed to rebuild</th><th><code>pg_dump labflow</code></th><th><code>pg_dumpall --globals-only</code></th></tr></thead><tbody>
<tr><td>Tables, data, indexes of <code>labflow</code></td><td>Yes</td><td>No</td></tr>
<tr><td><code>GRANT</code> statements on tables</td><td>Yes (but the role must already exist)</td><td>No</td></tr>
<tr><td>Roles, passwords (hashed), tablespaces</td><td>No</td><td>Yes</td></tr>
</tbody></table>
<p>Example: the application connects as role <code>labflow_app</code>. Restore the dump on a new server and every <code>GRANT … TO labflow_app</code> fails with <code>role "labflow_app" does not exist</code>. So each backup run keeps both files; the tools were introduced in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>. The globals file holds password hashes, so guard it like the data itself. Here <code>labflow</code> is a superuser and can read the passwords; where no superuser is granted (common with managed services) you may need to add <code>--no-role-passwords</code> and set the passwords again after restoring.</p>
<p>The nice part is that this script is plain shell and can be tried right away. The authoring machine could not start a throwaway database, so the program below runs <strong>the exact script from the YAML</strong> with a real <code>sh</code>, while <code>pg_dump</code>, <code>pg_dumpall</code> and <code>pg_restore</code> are fakes (“BẢN GIẢ” = fake; “THÀNH CÔNG” = success; “LỖI” = failure; “tệp còn lại” = files left):</p>
<pre><code class="language-javascript">// REAL shell run of the CronJob script. pg_dump, pg_dumpall and pg_restore are FAKE stand-ins (no database here)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const root = fileURLToPath(new URL('.tam', import.meta.url));
const cron = yaml.loadAll(fs.readFileSync(new URL('k8s/backup.yaml', import.meta.url), 'utf8'))
  .find((d) =&gt; d.kind === 'CronJob');
const fromManifest = cron.spec.jobTemplate.spec.template.spec.containers[0].args[0];
// A careless version: writes straight to the final name and ignores errors
const careless = 'pg_dump -Fc -f "$BACKUP_DIR/labflow.dump"&#92;necho "OK labflow.dump"';

// Fake pg_dump: writes the first half, then fails when FAIL=1 (like a dropped connection)
const fakeDump = &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'HALF1' &gt; "$2"
if [ "&#92;&#36;{FAIL:-0}" = 1 ]; then echo 'pg_dump: error: connection to server was lost' &gt;&amp;2; exit 1; fi
printf 'HALF2' &gt;&gt; "$2"
&#96;;

// Fake pg_dumpall: writes a 5-byte stand-in for the roles file
const fakeDumpAll = &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'ROLES' &gt; "$2"
&#96;;

function job(title, script, fail) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(&#96;&#36;{root}/bin&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{root}/backup&#96;);
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_dump&#96;, fakeDump, { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_dumpall&#96;, fakeDumpAll, { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_restore&#96;, '#!/bin/sh&#92;nexit 0&#92;n', { mode: 0o755 });
  let code = 0;
  try {
    execFileSync('sh', ['-c', script], {
      env: { PATH: &#96;&#36;{root}/bin:/bin:/usr/bin&#96;, BACKUP_DIR: &#96;&#36;{root}/backup&#96;, FAIL: fail ? '1' : '0' },
      stdio: 'pipe', timeout: 5000,
    });
  } catch (e) {
    code = e.status;
  }
  const files = fs.readdirSync(&#96;&#36;{root}/backup&#96;)
    .map((f) =&gt; &#96;&#36;{f.replace(/&#92;d{8}-&#92;d{6}/, '&lt;giờ&gt;')} (&#36;{fs.statSync(&#96;&#36;{root}/backup/&#36;{f}&#96;).size} byte)&#96;);
  console.log(&#96;&#92;n&#36;{title}&#96;);
  console.log(&#96;  exit &#36;{code} -&gt; Job &#36;{code === 0 ? 'báo THÀNH CÔNG' : 'báo LỖI'}&#96;);
  console.log(&#96;  tệp còn lại: &#36;{files.join(', ') || '(không có)'}&#96;);
}

try {
  console.log('Chạy bằng sh thật; pg_dump/pg_dumpall/pg_restore là BẢN GIẢ (dump đủ = 10 byte, globals = 5 byte)');
  job('[A] script trong backup.yaml, dump chạy tốt', fromManifest, false);
  job('[B] script trong backup.yaml, đứt kết nối giữa chừng', fromManifest, true);
  job('[C] script cẩu thả, đứt kết nối giữa chừng', careless, true);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/03-script-sao-luu.mjs</code></pre>
<div class="out">Chạy bằng sh thật; pg_dump/pg_dumpall/pg_restore là BẢN GIẢ (dump đủ = 10 byte, globals = 5 byte)

[A] script trong backup.yaml, dump chạy tốt
  exit 0 -&gt; Job báo THÀNH CÔNG
  tệp còn lại: labflow-&lt;giờ&gt;.dump (10 byte), labflow-&lt;giờ&gt;.globals.sql (5 byte)

[B] script trong backup.yaml, đứt kết nối giữa chừng
  exit 1 -&gt; Job báo LỖI
  tệp còn lại: labflow-&lt;giờ&gt;.dump.tmp (5 byte)

[C] script cẩu thả, đứt kết nối giữa chừng
  exit 0 -&gt; Job báo THÀNH CÔNG
  tệp còn lại: labflow.dump (5 byte)</div>
<p>Case C is the most dangerous: green Job, nicely named file, only half of it there. Broken backups that still report success are dissected in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a>.</p>

<h3>6. How much data you lose: RPO</h3>
<p><strong>RPO</strong> (Recovery Point Objective: how much data you accept losing, measured in time) answers: if it breaks now, how far back do we go? <strong>RTO</strong> (Recovery Time Objective) answers: how long until it runs again. This calculation reads the <code>schedule</code> field (“mất ổ lúc” = disk lost at; “hôm qua” = yesterday; “giờ/phút” = hours/minutes):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob');
const file = process.argv[2] ?? new URL('k8s/backup.yaml', import.meta.url);
const cron = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'CronJob');
const [minute, hourField] = cron.spec.schedule.split(' ');
// Only understands "M H * * *" and "M */N * * *"
const step = hourField.startsWith('*/') ? Number(hourField.slice(2)) : null;
const hours = step
  ? Array.from({ length: 24 }, (_, h) =&gt; h).filter((h) =&gt; h % step === 0)
  : [Number(hourField)];
const runs = hours.map((h) =&gt; h * 60 + Number(minute));
const hm = (m) =&gt; &#96;&#36;{String(Math.floor(m / 60)).padStart(2, '0')}:&#36;{String(m % 60).padStart(2, '0')}&#96;;
console.log(&#96;schedule "&#36;{cron.spec.schedule}" = chạy lúc &#36;{runs.map(hm).join(', ')}&#92;n&#96;);

for (const crash of ['01:59', '09:30', '17:45']) {
  const [h, m] = crash.split(':').map(Number);
  const now = h * 60 + m;
  const last = runs.filter((r) =&gt; r &lt;= now).at(-1) ?? runs.at(-1) - 1440;
  const lost = now - last;
  console.log(&#96;mất ổ lúc &#36;{crash} -&gt; bản dump gần nhất &#36;{hm((last + 1440) % 1440)}&#36;{last &lt; 0 ? ' hôm qua' : ''} -&gt; mất &#36;{Math.floor(lost / 60)} giờ &#36;{lost % 60} phút dữ liệu&#96;);
}
console.log('(giả định bản dump gần nhất chạy xong và còn đọc được)');</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/04-rpo.mjs</code></pre>
<div class="out">MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob
schedule "0 2 * * *" = chạy lúc 02:00

mất ổ lúc 01:59 -&gt; bản dump gần nhất 02:00 hôm qua -&gt; mất 23 giờ 59 phút dữ liệu
mất ổ lúc 09:30 -&gt; bản dump gần nhất 02:00 -&gt; mất 7 giờ 30 phút dữ liệu
mất ổ lúc 17:45 -&gt; bản dump gần nhất 02:00 -&gt; mất 15 giờ 45 phút dữ liệu
(giả định bản dump gần nhất chạy xong và còn đọc được)</div>
<p>Change the schedule to every 6 hours (<code>extra/backup-6h.yaml</code>, which differs only in <code>schedule</code>):</p>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/04-rpo.mjs chay/k8s-5-3-postgres/extra/backup-6h.yaml</code></pre>
<div class="out">MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob
schedule "0 */6 * * *" = chạy lúc 00:00, 06:00, 12:00, 18:00

mất ổ lúc 01:59 -&gt; bản dump gần nhất 00:00 -&gt; mất 1 giờ 59 phút dữ liệu
mất ổ lúc 09:30 -&gt; bản dump gần nhất 06:00 -&gt; mất 3 giờ 30 phút dữ liệu
mất ổ lúc 17:45 -&gt; bản dump gần nhất 12:00 -&gt; mất 5 giờ 45 phút dữ liệu
(giả định bản dump gần nhất chạy xong và còn đọc được)</div>
<p>More frequent dumps lose less, but never close to zero, and each run costs load. A small RPO needs <strong>continuous WAL archiving</strong> (copying the log elsewhere as it is produced) plus a base backup. That is the PITR of lesson 15.2, and it is what operators automate.</p>
<p>A <strong>base backup</strong> is a <em>physical</em> copy of Postgres's whole data directory (what <code>pg_basebackup</code> produces), used as the starting point onto which WAL is replayed. WAL <strong>cannot</strong> be replayed onto a <code>pg_dump</code> file. Do not mix up these three:</p>
<table><thead><tr><th>Name</th><th>What it is</th><th>Can WAL be replayed onto it?</th></tr></thead><tbody>
<tr><td>Base backup</td><td>The data files of the whole Postgres server, copied through Postgres or a tool that understands it</td><td>Yes</td></tr>
<tr><td><code>pg_dump</code> file</td><td>A <em>logical</em> export of one database: statements and data to recreate it</td><td>No</td></tr>
<tr><td>Volume snapshot</td><td>A picture of the disk taken by the storage system</td><td>By itself it is only a disk image; to serve as a starting point it must be taken following Postgres's backup procedure</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">02:00</span><span class="lz-t">Base backup</span><span class="lz-d">The starting point, stored outside the cluster.</span></div>
<div class="lz-step"><span class="lz-k">02:00 → 14:59</span><span class="lz-t">WAL is archived as it comes</span><span class="lz-d">Every change after the starting point is in the log.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">A table is deleted by mistake</span><span class="lz-d">The delete goes into the WAL too.</span></div>
<div class="lz-step"><span class="lz-k">Recovery</span><span class="lz-t">Base + replay up to 14:59</span><span class="lz-d">Start from the base backup, replay WAL and stop before the delete.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Layer 1: PVC</span><span class="lz-v">Survives a dead Pod. No protection from accidental delete, disk failure, lost cluster.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 2: replica</span><span class="lz-v">Protects against losing one machine, only if the copies sit on different machines, each with its own disk. Copies accidental deletes too.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 3: scheduled dump</span><span class="lz-v">Return to an old point. Everything after it is lost.</span></div>
<div class="lz-layer"><span class="lz-k">Layer 4: base backup + WAL outside the cluster</span><span class="lz-v">Return to nearly the moment before the incident. Needs rehearsal.</span></div>
</div>
<div class="callout danger"><p><strong><code>labflow-pg-backup</code> in this lesson is a PVC in the same cluster as the database: for learning only.</strong> Delete the cluster, or the namespace, and you lose both original and backup. Real backups must leave <em>the cluster</em>, for example to object storage (file storage over the network such as S3 or R2), using a key that can only write to that place.</p></div>
<p>Capturing volumes and cluster resources with Velero comes in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>.</p>

<h3>7. Operators: CloudNativePG as an example</h3>
<p>Kubernetes knows how to keep the right number of Pods, but not which Pod is the primary or which replica is most caught up. An operator brings that knowledge into the cluster. It installs a <strong>CRD</strong> (Custom Resource Definition: a new object type for the API server) and a controller that reads objects of that type. CRDs and operators are covered in depth in <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">chapter 12</a>.</p>
<p>CloudNativePG (CNPG) is an open-source PostgreSQL operator. Others exist; the lesson uses CNPG as an example and does not claim it is the best. A whole three-member database cluster is this much, <code>cnpg/cluster.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db
  namespace: bai-5-3
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    initdb:
      database: labflow
      owner: labflow</code></pre>
<p>Note that <code>kind: Cluster</code> here means a <em>PostgreSQL cluster</em>, not a Kubernetes cluster. From this declaration the operator creates:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Three Pods and three PVCs: labflow-db-1, -2, -3</div><div class="lz-nsub">One primary, two streaming replicas. CNPG manages Pods and PVCs itself, without a StatefulSet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Service labflow-db-rw</div><div class="lz-nsub">Always points at the primary. The API writes through this name.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Services labflow-db-ro and labflow-db-r</div><div class="lz-nsub">ro: replicas only. r: any member, for reads.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Secret labflow-db-app</div><div class="lz-nsub">The application account, including username, password, uri.</div></div></div>
</div>
<h4>Where do the three instances live?</h4>
<p>An instance is one Postgres member (one Pod). Three instances protect against losing a machine only when they sit on <strong>three different nodes</strong>, each with its own disk. Better still is three zones (sections of a data centre with their own power and network), so that losing a whole zone leaves other copies. Three copies of a ledger in one drawer are all lost in one fire.</p>
<table><thead><tr><th>Placement</th><th>One node lost</th><th>One zone lost</th></tr></thead><tbody>
<tr><td>All three on one node</td><td>All three lost</td><td>All three lost</td></tr>
<tr><td>Three nodes, same zone</td><td>Two left</td><td>All three lost</td></tr>
<tr><td>Three nodes in three zones</td><td>Two left</td><td>Two left</td></tr>
</tbody></table>
<p>The tool is <strong>pod anti-affinity</strong> (a rule saying “do not put these Pods in the same place”). The “place” is chosen with <code>topologyKey</code>: <code>kubernetes.io/hostname</code> means per node, <code>topology.kubernetes.io/zone</code> per zone. As understood at the time of writing, CNPG enables per-node anti-affinity by default but only as a <em>preference</em> (<code>preferred</code>): with nowhere else to go, the scheduler still puts them together. To make it mandatory, set <code>spec.affinity.podAntiAffinityType: required</code>; then an instance stays <code>Pending</code> when there are not enough nodes. This lesson has not checked that default and field name against the documentation: verify them for the version you install, and look at the real nodes with <code>kubectl get pods -o wide</code>.</p>
<div class="callout warn"><p><strong>3 instances on a one-node kind cluster are for learning only and do not survive losing the node.</strong> When that node stops, the primary and both replicas stop together. The lesson's <code>cnpg/cluster.yaml</code> declares no mandatory rule, precisely so that it runs on one node.</p></div>
<p>When the primary dies, the operator promotes a replica. The simulation reads <code>instances</code> from the file above; the LSN values (position in the WAL) are made up for illustration (“trước sự cố” = before the failure; “chết” = dies; “nâng” = promote; “hỏng” = broken):</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải operator thật) — ý chính theo tài liệu cloudnative-pg.io: nâng bản sao đã nhận nhiều WAL nhất');
const file = process.argv[2] ?? new URL('cnpg/cluster.yaml', import.meta.url);
const [cluster] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const { name } = cluster.metadata;
const n = cluster.spec.instances;
// lsn = how far each copy has received the write log (made-up numbers)
const received = [1000, 940, 990, 970, 960];
const pods = Array.from({ length: n }, (_, i) =&gt; ({ pod: &#96;&#36;{name}-&#36;{i + 1}&#96;, lsn: received[i], role: i === 0 ? 'primary' : 'replica' }));
const show = () =&gt; pods.forEach((p) =&gt; console.log(&#96;  &#36;{p.pod}  &#36;{p.role.padEnd(8)} lsn=&#36;{p.lsn}&#96;));

console.log(&#96;instances = &#36;{n}&#92;ntrước sự cố:&#96;);
show();
console.log(&#96;&#92;n&#36;{pods[0].pod} chết&#96;);
const dead = pods[0];
dead.role = 'hỏng';
const best = pods.slice(1).sort((a, b) =&gt; b.lsn - a.lsn)[0];
if (!best) {
  console.log('không còn bản sao: phải đợi chính Pod/ổ đó sống lại, hoặc khôi phục từ sao lưu');
} else {
  best.role = 'primary';
  console.log(&#96;nâng &#36;{best.pod} lên primary; Service &#36;{name}-rw trỏ sang nó&#96;);
  console.log(&#96;phần WAL bản mới chưa nhận: &#36;{dead.lsn - best.lsn} đơn vị (nhân bản bất đồng bộ)&#92;n&#96;);
  show();
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/05-chon-ban-chinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải operator thật) — ý chính theo tài liệu cloudnative-pg.io: nâng bản sao đã nhận nhiều WAL nhất
instances = 3
trước sự cố:
  labflow-db-1  primary  lsn=1000
  labflow-db-2  replica  lsn=940
  labflow-db-3  replica  lsn=990

labflow-db-1 chết
nâng labflow-db-3 lên primary; Service labflow-db-rw trỏ sang nó
phần WAL bản mới chưa nhận: 10 đơn vị (nhân bản bất đồng bộ)

  labflow-db-1  hỏng     lsn=1000
  labflow-db-2  replica  lsn=940
  labflow-db-3  primary  lsn=990</div>
<p>It ignores how the failure is detected, waiting times, and how the old primary is fenced off and brought back as a replica. Remember the line about WAL not yet received: replication is <strong>asynchronous</strong> by default, so even automatic failover can lose the last few transactions.</p>
<h4>Who does what when the primary dies</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Hand-written StatefulSet</span><span class="lz-t">rebuilds that same Pod</span><span class="lz-d">Must wait until the old disk can be attached. With an unreachable node the Pod waits for a human (lesson 5.2).</span></div>
<div class="lz-step"><span class="lz-k">Operator, 3 members</span><span class="lz-t">promotes a replica</span><span class="lz-d">Service -rw moves to the new primary. The API must reconnect and retry.</span></div>
<div class="lz-step"><span class="lz-k">Managed service</span><span class="lz-t">provider fails over</span><span class="lz-d">Only if you enabled the standby option. The API must still reconnect.</span></div>
</div>
<div class="callout warn"><p><strong>An operator is also software you must run.</strong> It has versions and bugs, must be upgraded and must match your Kubernetes version. It needs broad permissions in the cluster, so install only from the official source and pin the version. And if you do not understand streaming replication, you cannot unstick it when the operator is stuck.</p></div>

<h3>8. Backup and restore with the operator</h3>
<p>CNPG pushes base backups (physical copies of the data directory, defined in section 6) and WAL to object storage. The recommended way in recent releases is the <strong>Barman Cloud Plugin</strong> (an add-on); declaring <code>barmanObjectStore</code> directly in the Cluster is deprecated. The plugin is installed separately and its installation needs cert-manager (seen in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">lesson 3.3</a>). File <code>cnpg/backup-plugin.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: barmancloud.cnpg.io/v1
kind: ObjectStore
metadata:
  name: labflow-store
  namespace: bai-5-3
spec:
  retentionPolicy: "14d"
  configuration:
    destinationPath: s3://labflow-backup/postgres
    endpointURL: https://s3.example.com
    s3Credentials:
      accessKeyId:
        name: labflow-s3
        key: ACCESS_KEY_ID
      secretAccessKey:
        name: labflow-s3
        key: ACCESS_SECRET_KEY
---
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db
  namespace: bai-5-3
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    initdb:
      database: labflow
      owner: labflow
  plugins:
    - name: barman-cloud.cloudnative-pg.io
      isWALArchiver: true
      parameters:
        barmanObjectName: labflow-store
---
apiVersion: postgresql.cnpg.io/v1
kind: ScheduledBackup
metadata:
  name: labflow-db-daily
  namespace: bai-5-3
spec:
  schedule: "0 0 2 * * *"
  cluster:
    name: labflow-db
  method: plugin
  pluginConfiguration:
    name: barman-cloud.cloudnative-pg.io</code></pre>
<ul>
<li><code>ObjectStore</code>: where to store, which Secret holds the keys, how long to keep. <code>s3.example.com</code> is a fake address; use your own storage.</li>
<li><code>isWALArchiver: true</code>: ship WAL to storage continuously.</li>
<li><code>ScheduledBackup</code>: the base backup schedule. It has <strong>six</strong> fields, the first being seconds. A Kubernetes CronJob has five. Copy a five-field schedule across and it runs at the wrong time.</li>
</ul>
<p>A restore does <strong>not overwrite</strong> the running cluster; it builds a new one from storage, <code>cnpg/recovery.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db-restore
  namespace: bai-5-3
spec:
  instances: 1
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    recovery:
      source: labflow-db
      recoveryTarget:
        targetTime: "2026-12-08 09:00:00+07"
  externalClusters:
    - name: labflow-db
      plugin:
        name: barman-cloud.cloudnative-pg.io
        parameters:
          barmanObjectName: labflow-store
          serverName: labflow-db</code></pre>
<p><code>targetTime</code> is the moment just before the accident, written with a time zone. The new cluster runs beside the old one; verify the data before pointing the application at it. Do not let a rehearsal cluster write WAL into the real cluster's location. cuongthai.com once ran tests on a personal machine with real R2 keys (10/10/2026) and test junk landed in the production bucket: rehearsals need their own keys and their own storage.</p>
<div class="callout warn"><p><strong>These two files are not run in the lesson</strong> (they need a cluster, the operator, the plugin and real object storage). Program 01 only parses the YAML. Field names can change between releases: before use, compare with the documentation of the exact version you install.</p></div>

<h3>9. Managed service: the database outside the cluster</h3>
<p>The provider handles machines, disks, operating system patches, automated backups and (if enabled) a standby. You pay by configuration and accept their limits: usually no full superuser, and not every extension can be installed. RDS is covered in <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1</a> and <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2</a>. Kubernetes only has to let Pods find it. One way is a Service of type <code>ExternalName</code> (a DNS alias), <code>cnpg/managed.yaml</code> (kept in the same folder for comparison; it needs no operator):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-db-managed
  namespace: bai-5-3
spec:
  type: ExternalName
  externalName: labflow.db.example.com</code></pre>
<p>The application connects to <code>labflow-db-managed</code>, with the connection string in a Secret. Note that ExternalName only returns an alias; it forwards no traffic. The TLS certificate is issued for the provider's name, so if you verify the host name (<code>sslmode=verify-full</code>), use that name directly rather than the alias.</p>
<div class="callout ok"><p><strong>“Managed” does not mean “no worries”.</strong> You still choose backup retention, enable deletion protection, rehearse restores, watch disk space and connection counts, and know whether the data is allowed to live in that region.</p></div>

<h3>10. So should you?</h3>
<p>The program below writes down <em>this lesson's rule of thumb</em> as code. It is nobody's standard. Edit a project, run again, and argue with the rule if you have reasons. A ban on cloud rules managed out completely, so the on-premise customer gets no price-comparison hint. In order, the output says: school project and the assumed small one-VPS site → keep it simple and sort out backups first; the company with a platform team → an operator is reasonable (still compare the price of managed); the on-premise customer → an operator is reasonable; the small team with no Postgres skill → managed.</p>
<pre><code class="language-javascript">// A rule of thumb for this lesson, NOT a Kubernetes or industry rule
const projects = [
  { ten: 'Đồ án SWP391 (demo)', choPhepNgung: 'vài giờ', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: false, duocDungCloud: true },
  { ten: 'Web nhỏ 1 VPS + Compose (giả định)', choPhepNgung: 'vài giờ', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: false, duocDungCloud: true },
  { ten: 'Công ty đã chạy K8s, có đội nền tảng', choPhepNgung: 'vài phút', coNguoiTruc: true, daDienTapKhoiPhuc: true, coK8s: true, duocDungCloud: true },
  { ten: 'Khách hàng bắt chạy tại chỗ (on-premise)', choPhepNgung: 'vài phút', coNguoiTruc: true, daDienTapKhoiPhuc: true, coK8s: true, duocDungCloud: false },
  { ten: 'Nhóm nhỏ có K8s, không ai rành Postgres', choPhepNgung: 'vài phút', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: true, duocDungCloud: true },
];

function advise(p) {
  const canNhanBan = p.choPhepNgung === 'vài phút';
  const doiDuSuc = p.coNguoiTruc &amp;&amp; p.daDienTapKhoiPhuc;
  if (!p.coK8s &amp;&amp; !canNhanBan) {
    return &#96;Giữ cách đơn giản: một Postgres (Compose/VPS)&#36;{p.duocDungCloud ? ' hoặc managed' : ''}; lo sao lưu trước&#96;;
  }
  if (p.duocDungCloud &amp;&amp; !doiDuSuc) return 'Dịch vụ quản lý (managed)';
  if (p.coK8s &amp;&amp; doiDuSuc) {
    return &#96;Operator trên Kubernetes là lựa chọn hợp lý&#36;{p.duocDungCloud ? ' (managed vẫn nên so giá)' : ''}&#96;;
  }
  if (p.duocDungCloud &amp;&amp; doiDuSuc &amp;&amp; !p.coK8s) return 'Dịch vụ quản lý (managed)';
  if (doiDuSuc) return 'Không dùng cloud, chưa có K8s: tự vận hành Postgres có nhân bản trên máy riêng';
  return 'Chưa đủ người vận hành: bổ sung năng lực trước khi nhận dữ liệu thật';
}

console.log('Quy tắc ngón tay cái của bài này (không phải chuẩn của Kubernetes)&#92;n');
for (const p of projects) console.log(&#96;&#36;{p.ten}&#92;n  -&gt; &#36;{advise(p)}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/06-chon.mjs</code></pre>
<div class="out">Quy tắc ngón tay cái của bài này (không phải chuẩn của Kubernetes)

Đồ án SWP391 (demo)
  -&gt; Giữ cách đơn giản: một Postgres (Compose/VPS) hoặc managed; lo sao lưu trước
Web nhỏ 1 VPS + Compose (giả định)
  -&gt; Giữ cách đơn giản: một Postgres (Compose/VPS) hoặc managed; lo sao lưu trước
Công ty đã chạy K8s, có đội nền tảng
  -&gt; Operator trên Kubernetes là lựa chọn hợp lý (managed vẫn nên so giá)
Khách hàng bắt chạy tại chỗ (on-premise)
  -&gt; Operator trên Kubernetes là lựa chọn hợp lý
Nhóm nhỏ có K8s, không ai rành Postgres
  -&gt; Dịch vụ quản lý (managed)</div>
<p>Before putting a real database in a cluster, be able to answer all five:</p>
<ol>
<li>How many minutes of data may be lost (RPO), and how long may it be down (RTO)?</li>
<li>Where is the backup, and is it outside the cluster?</li>
<li>When was the last test restore, and how long did it take?</li>
<li>Who is on call when the primary dies at 2 a.m., and can that person read <code>pg_stat_replication</code>?</li>
<li>How fast and durable are the cluster's disks, and does the StorageClass allow expansion?</li>
</ol>

<h3>11. The attacker's view and incidents close to home</h3>
<ul>
<li><strong>Exposing the database to the internet.</strong> Turning the Service into <code>NodePort</code> or <code>LoadBalancer</code> “to connect from home” invites password scanners. Defence: keep it <code>ClusterIP</code> or headless and use <code>kubectl port-forward</code> when you need in.</li>
<li><strong>No wall inside the cluster by default.</strong> Any Pod can reach port 5432. NetworkPolicy blocks that, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>.</li>
<li><strong>A backup is a copy of all your data.</strong> A thief who can read the backup storage never needs to touch the database. Defence: private storage, encryption, and a Job key that cannot delete old copies.</li>
<li><strong>Reading the Secret means reading the database.</strong> Limit permissions with RBAC, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>.</li>
</ul>
<table><thead><tr><th>Real cuongthai.com incident</th><th>What Kubernetes helps with</th><th>What it does not</th></tr></thead><tbody>
<tr><td>18/08/2026: a deploy died with <code>no space left on device</code></td><td>A separate PVC keeps database storage apart from build cache (if the StorageClass really enforces size)</td><td>A full PVC still stops Postgres; kind's <code>local-path</code> does not enforce the size you request</td></tr>
<tr><td>03/07/2026: the database schema lagged behind the new image</td><td>Make migration a one-off Job with a defined order</td><td>Two pipelines pushing at once still race</td></tr>
</tbody></table>

<h3>12. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">records</span><span class="lz-d">Holds the StatefulSet, CronJob, Secret, and CNPG's Cluster object. Table data is NOT in etcd.</span></div>
<div class="lz-step"><span class="lz-k">Controllers</span><span class="lz-t">reconcile</span><span class="lz-d">The controller manager handles StatefulSet and CronJob. The operator is one more controller, running as a Pod.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler</span><span class="lz-t">picks a node</span><span class="lz-d">Based on requests and where the disk can attach.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">runs, probes, stops</span><span class="lz-d">Mounts the disk, runs pg_isready, sends the stop signal.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-t">the path</span><span class="lz-d">DNS returns names; the -rw Service has a virtual IP that kube-proxy forwards to the primary.</span></div>
</div>

<h3>13. Step by step on your kind cluster</h3>
<p><strong>Step 1 — one Postgres with data.</strong> Create the namespace and Secret first:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-3-postgres/k8s/namespace.yaml
kubectl -n bai-5-3 create secret generic labflow-pg --from-literal=password=chi-de-hoc
kubectl apply -k chay/k8s-5-3-postgres/k8s
kubectl -n bai-5-3 rollout status statefulset/labflow-pg
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial PRIMARY KEY, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod <code>labflow-pg-0</code> reaches READY 1/1, PVC <code>data-labflow-pg-0</code> is <code>Bound</code>, and the last command reports 100 rows inserted. <strong>Done when:</strong> <code>SELECT count(*) FROM booking</code> returns 100.</p></div>
<p><strong>Step 2 — delete the Pod and read the shutdown log.</strong> Open two terminals; start following the log first:</p>
<pre><code class="language-bash">kubectl -n bai-5-3 logs -f labflow-pg-0                 # terminal 1
kubectl -n bai-5-3 delete pod labflow-pg-0              # terminal 2
kubectl -n bai-5-3 wait --for=condition=Ready pod/labflow-pg-0
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> terminal 1 shows a line containing <code>fast shutdown request</code>, then <code>database system is shut down</code>. If <code>wait</code> says the Pod is not found yet, run it again. <strong>Done when:</strong> the new Pod has the same name and still counts 100.</p></div>
<p><strong>Step 3 — back up now, then rehearse the restore.</strong> Do not wait for 2 a.m.: create a Job from the CronJob. <code>extra/restore-job.yaml</code> restores the newest copy into a <em>new</em> database:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-pg-restore-drill
  namespace: bai-5-3
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: restore
          image: postgres:17
          env:
            - name: PGHOST
              value: labflow-pg
            - name: PGUSER
              value: labflow
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-pg
                  key: password
          command: ["sh", "-c"]
          args:
            - |
              set -eu
              f=$(ls -1 /backup/*.dump | sort | tail -n 1)
              echo "restore $f"
              createdb labflow_restore
              pg_restore --exit-on-error -d labflow_restore "$f"
              psql -d labflow_restore -c "SELECT count(*) FROM booking"
          volumeMounts:
            - name: backup
              mountPath: /backup
              readOnly: true
      volumes:
        - name: backup
          persistentVolumeClaim:
            claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">kubectl -n bai-5-3 create job sao-luu-tay --from=cronjob/labflow-pg-dump
kubectl -n bai-5-3 wait --for=condition=complete job/sao-luu-tay --timeout=120s
kubectl -n bai-5-3 logs job/sao-luu-tay
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "DELETE FROM booking;"
kubectl apply -f chay/k8s-5-3-postgres/extra/restore-job.yaml
kubectl -n bai-5-3 wait --for=condition=complete job/labflow-pg-restore-drill --timeout=120s
kubectl -n bai-5-3 logs job/labflow-pg-restore-drill</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the backup Job log ends with <code>OK labflow-…dump</code>; the drill log shows the restored file name and a count. To rehearse a second time, delete the old Job and the <code>labflow_restore</code> database first. <strong>Done when:</strong> the restored copy counts 100 even though the original table was emptied.</p></div>
<p><strong>This drill proves less than it seems.</strong> It restores into <em>the very same server</em>, where role <code>labflow</code> still exists, so a missing role never shows. A real drill uses a <strong>separate, empty</strong> Postgres server: load the globals first, then create the database, then load the dump. Command outline (not run in this lesson; replace the host and file names, and log in as the new server's superuser):</p>
<pre><code class="language-bash">export PGHOST=may-chu-moi PGUSER=postgres          # an empty server, NOT the old one
psql -v ON_ERROR_STOP=1 -d postgres -f labflow-GIO.globals.sql
createdb -O labflow labflow
pg_restore --exit-on-error -d labflow labflow-GIO.dump
psql -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<p>(<code>may-chu-moi</code> = the new server, <code>GIO</code> = the timestamp in the file name.) If the new server already has a role with the same name, loading the globals stops at an <code>already exists</code> error: read the file and deal with each role; do not wave all the errors through.</p>
<p><strong>Step 4 (optional) — the operator.</strong> Go to cloudnative-pg.io, open the Installation page, copy the exact install command of the latest stable release and run it on your kind cluster (no version number is copied here because it changes often). Then:</p>
<pre><code class="language-bash">kubectl -n cnpg-system rollout status deployment/cnpg-controller-manager
kubectl apply -f chay/k8s-5-3-postgres/cnpg/cluster.yaml
kubectl -n bai-5-3 get cluster labflow-db -w                     # Ctrl+C once 3 instances are ready
kubectl -n bai-5-3 get pods -L cnpg.io/instanceRole
kubectl -n bai-5-3 get services
kubectl -n bai-5-3 delete pod labflow-db-1
kubectl -n bai-5-3 get pods -L cnpg.io/instanceRole -w</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> three Running Pods with exactly one in the <code>primary</code> role, and three Services ending in <code>-rw</code>, <code>-ro</code>, <code>-r</code>. After the delete, note which Pod is primary: the operator handles it and you type nothing more. If the primary at the start was not <code>labflow-db-1</code>, delete the primary Pod instead. <strong>Done when:</strong> the cluster is back to three ready Pods with exactly one primary. On a one-node kind cluster this only tests losing a Pod, not losing a node.</p></div>
<p><strong>Clean up</strong> (all lesson data is lost). Deleting the namespace deletes everything in it, including the <code>Cluster</code> object if you did Step 4. Do this while the operator is still running; to remove the operator itself, do it afterwards, following its documentation:</p>
<pre><code class="language-bash">kubectl delete namespace bai-5-3</code></pre>

<h3>14. How companies do it</h3>
<ul>
<li>The first question is usually “does the company or client already have a managed database?”. If so, applications in the cluster just connect out.</li>
<li>A database inside the cluster is usually run by a platform team with an operator; manifests live in Git and are reviewed. Production changes go through CI or GitOps, not a manual <code>kubectl apply</code>.</li>
<li>dev, staging and prod are split by namespace or cluster. Developers read production only; the right to delete a PVC or Cluster is kept very narrow.</li>
<li>Alerts cover: a failed backup Job, <em>too long since</em> the last successful backup, WAL failing to reach storage, a nearly full disk, a replica far behind.</li>
<li>Restores are rehearsed on a schedule and real durations recorded. The runbook (incident handbook) says who decides on failover and who repoints the application to a restored cluster.</li>
<li>Before upgrading Kubernetes (each minor release is patched for about a year): check that the operator supports the new version, take a fresh backup, try on staging. Draining a node (moving every Pod off a machine) with a database on it is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</li>
<li>Disk, backup storage and bandwidth cost are tracked per namespace.</li>
</ul>

<h3>15. For cuongthai.com: what one VPS does instead</h3>
<p>cuongthai.com runs PostgreSQL and Redis with Docker Compose on a single 6 GB RAM VPS. Moving that database to a one-node cluster would not make it safer: still one machine, one disk, plus one more layer to understand. The worthwhile work needs no Kubernetes: scheduled dumps, copies off the machine, test restores, a disk space alert. That is taught in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a>.</p>
<div class="note-ct">An operator is worth considering when all of these hold: you already run a multi-node Kubernetes for other reasons, you need less downtime than a single machine can give, and someone can operate PostgreSQL. If only the third is missing, a managed service usually fits better. In the running project, LabFlow on kind uses a one-member StatefulSet plus backups; you build that milestone in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">lab 5.5</a>.</div>
<p><strong>What if your SWP391 lecturer asks “why not three database copies?”</strong> Answer honestly: the demo does not need fault tolerance, and the team put backups and a working restore first. That is a reasoned decision, not an omission.</p>

<h3>16. Interview questions</h3>
<h4>Intern/fresher — With a PVC, do you still need backups?</h4>
<p><strong>Model answer:</strong> “Yes. A PVC keeps data when a Pod dies, but it does not save you from a dropped table or a lost disk.” <strong>Follow-up:</strong> why is a replica not enough either? It copies the delete too. <strong>Common mistake:</strong> counting a disk snapshot that was never test-restored as a backup.</p>
<h4>1–2 years — Is a 3-replica StatefulSet a fault-tolerant database?</h4>
<p><strong>Model answer:</strong> “No. It only gives three identities and three disks. Replication and failover come from the database software plus tooling such as an operator.” <strong>Follow-up:</strong> why does Kubernetes not do it? It does not understand the inside of Postgres, for example which copy received the most WAL. <strong>Common mistake:</strong> “the Service will sync the data”.</p>
<h4>1–2 years — The backup Job is green every night. Are you satisfied?</h4>
<p><strong>Model answer:</strong> “Not yet. I check that the script stops on errors, that the copy is outside the cluster, and I periodically restore into a new place and compare.” <strong>Follow-up:</strong> how would you notice the Job stopped running for a week? Alert on the age of the last success, not only on failed Jobs. <strong>Common mistake:</strong> only looking at file size.</p>
<h4>3+ years — Operator or managed for a new system?</h4>
<p><strong>Model answer:</strong> “I ask about RPO, RTO, data residency, required extensions, who is on call and cost. If cloud is allowed and the team is small, managed. If it must be on-premise or needs deep customisation and there is a platform team, operator.” <strong>Follow-up:</strong> can automatic failover lose data? Yes, with asynchronous replication; synchronous trades it for latency on every commit. <strong>Common mistake:</strong> comparing machine cost and forgetting people cost.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>extra/hong.yaml</code> to a new file <em>inside</em> <code>extra/</code> and fix it until <code>01-doc-yaml.mjs extra/your-file.yaml</code> passes all seven lines (use <code>k8s/postgres.yaml</code> as a model, but do not just copy it).</li>
<li>In <code>extra/backup-6h.yaml</code> change <code>schedule</code> to <code>"0 */4 * * *"</code>, predict the numbers, then run <code>node chay/k8s-5-3-postgres/04-rpo.mjs chay/k8s-5-3-postgres/extra/backup-6h.yaml</code>.</li>
<li>On kind, do Step 1 and Step 3 of section 13.</li>
<li>Write three lines for your project: RPO, RTO, and where the database lives with the reason. Edit one entry in <code>06-chon.mjs</code> to match and run it.</li>
</ol><p><strong>Done when:</strong> step 1 prints seven ĐẠT (pass) lines; step 2 prints the run times 00:00, 04:00, 08:00, 12:00, 16:00, 20:00; in step 3 the restored copy counts 100 after the original table was emptied; in step 4 you can explain the program's advice, or why you disagree.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Operator</span><span class="v">A controller carrying operating knowledge for specific software.</span></div>
<div class="kv"><span class="k">CRD</span><span class="v">Teaches the API server a new object type.</span></div>
<div class="kv"><span class="k">Managed service</span><span class="v">The provider runs and maintains the database for you.</span></div>
<div class="kv"><span class="k">Failover</span><span class="v">Promoting a replica to primary.</span></div>
<div class="kv"><span class="k">RPO</span><span class="v">The window of data you may lose.</span></div>
<div class="kv"><span class="k">RTO</span><span class="v">Time from failure to running again.</span></div>
<div class="kv"><span class="k">WAL archiving</span><span class="v">Copying WAL elsewhere to enable point-in-time recovery.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">Restoring into a new place and comparing.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A one-member StatefulSet can run Postgres, but has no fault tolerance.</li>
<li>Raising <code>replicas</code> creates no replication; it creates more independent empty databases.</li>
<li>PVC, replica and backup protect against three different failures; backups must live outside the cluster.</li>
<li>Only a real restore proves a backup is usable.</li>
<li>An operator automates replication, failover and WAL shipping, but you still have to understand and monitor it.</li>
<li>If cloud is allowed and nobody can operate PostgreSQL, a managed service is usually the safer choice.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets — official docs</span><span class="lc-sub">Identity, per-Pod disks and what a StatefulSet does not do for you.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">schedule, timeZone and concurrencyPolicy for the backup Job.</span></span>
</a>
<a class="link-card" href="https://cloudnative-pg.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">CloudNativePG</span><span class="lc-sub">The operator's home: installation, architecture, backup and recovery.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL documentation</span><span class="lc-sub">Read Server Administration: shutting down, backup and restore.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.3 · PostgreSQL trên Kubernetes</span>
<h2>Chạy được Postgres trên Kubernetes là phần dễ, giữ được dữ liệu mới là phần khó</h2>
<p class="lead">Cơ sở dữ liệu của LabFlow nên nằm ở đâu: một StatefulSet tự viết, một operator, hay dịch vụ quản lý của nhà cung cấp? Học xong bạn viết được manifest một Postgres tối thiểu cho đúng, đặt lịch sao lưu và diễn tập khôi phục, đọc hiểu manifest của operator CloudNativePG, và chọn phương án theo tiêu chí chứ không theo cảm tính.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-3-nhan-ban">PostgreSQL 15.3 — nhân bản streaming</a>: bản sao liên tục phát lại WAL (nhật ký ghi trước: sổ chép mọi thay đổi) của bản chính. Bản sao không phải bản sao lưu, vì lệnh xoá nhầm cũng được chép sang. <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">15.1 — pg_dump</a> và <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">15.2 — WAL và khôi phục theo thời điểm</a> đã dạy công cụ. Bài này không dạy lại, mà trả lời: trên Kubernetes <em>ai</em> làm những việc đó.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">PV/PVC (5.1)</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet (5.2)</a>. PVC là “phiếu thuê tủ đồ”: tờ đơn xin ổ đĩa. StatefulSet cho mỗi Pod một tên và một ổ cố định.</p>
<p>Cây thư mục của bài. Mọi lệnh chạy từ thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-3-postgres/
  k8s/    namespace.yaml  postgres.yaml  backup.yaml  kustomization.yaml
  cnpg/   cluster.yaml  backup-plugin.yaml  recovery.yaml  managed.yaml
  extra/  hong.yaml  backup-6h.yaml  restore-job.yaml
  01-doc-yaml.mjs … 07-kubectl.mjs</code></pre>

<h3>1. Ba chỗ đặt cơ sở dữ liệu</h3>
<p><strong>Liên tưởng:</strong> quán ăn của bạn có một két tiền. Cách một: tự mua két, tự giữ chìa, tự kiểm sổ (StatefulSet tự viết). Cách hai: thuê một thủ quỹ chuyên nghiệp làm việc <em>ngay trong quán</em>, theo quy trình của họ (operator). Cách ba: gửi tiền ở ngân hàng, trả phí, họ lo két (dịch vụ quản lý). Cách nào thì tiền vẫn là của bạn, và bạn vẫn phải biết trong đó còn bao nhiêu.</p>
<p><strong>Operator</strong> (người vận hành tự động) là một chương trình chạy trong cụm. Nó đọc đối tượng bạn khai báo, rồi liên tục làm cho thực tế khớp với khai báo, kèm kiến thức riêng về một phần mềm. <strong>Dịch vụ quản lý</strong> (managed service) là cơ sở dữ liệu do nhà cung cấp cloud chạy hộ, ví dụ Amazon RDS.</p>
<table><thead><tr><th>Việc phải có người làm</th><th>StatefulSet tự viết</th><th>Operator</th><th>Dịch vụ quản lý</th></tr></thead><tbody>
<tr><td>Chạy tiến trình, gắn ổ</td><td>Kubernetes</td><td>Kubernetes + operator</td><td>Nhà cung cấp</td></tr>
<tr><td>Dựng bản sao, chuyển bản chính khi hỏng</td><td><strong>Bạn</strong></td><td>Operator, bạn bật và kiểm</td><td>Nhà cung cấp, nếu bạn bật và trả tiền</td></tr>
<tr><td>Lịch sao lưu, giữ WAL</td><td><strong>Bạn</strong></td><td>Operator, bạn cấu hình nơi cất</td><td>Phần lớn có sẵn, bạn chọn thời gian giữ</td></tr>
<tr><td>Diễn tập khôi phục</td><td><strong>Bạn</strong></td><td><strong>Bạn</strong></td><td><strong>Bạn</strong></td></tr>
<tr><td>Thiết kế bảng, index, truy vấn chậm</td><td><strong>Bạn</strong></td><td><strong>Bạn</strong></td><td><strong>Bạn</strong></td></tr>
<tr><td>Nâng cụm Kubernetes mà không làm đổ CSDL</td><td><strong>Bạn</strong></td><td><strong>Bạn</strong></td><td>CSDL nằm ngoài cụm</td></tr>
</tbody></table>
<p>Hai dòng giữa bảng không đổi ở cột nào: không ai khôi phục thử hay sửa truy vấn thay bạn.</p>

<h3>2. Một Postgres tối thiểu trên StatefulSet</h3>
<p>Đây là bản <em>một</em> thành viên, đủ cho học và cho môi trường thử. Tệp <code>k8s/postgres.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - name: pg
      port: 5432
      targetPort: pg
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - name: pg
              containerPort: 5432
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          resources:
            requests:
              cpu: 250m
              memory: 512Mi
            limits:
              cpu: 250m
              memory: 512Mi
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>Đọc từng chỗ dễ sai:</p>
<ul>
<li><code>POSTGRES_PASSWORD_FILE</code>: ảnh chính thức <code>postgres</code> đọc mật khẩu từ tệp. Tệp đó là Secret được mount (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>). Mật khẩu chỉ được dùng khi thư mục dữ liệu còn trống: đổi Secret sau đó <em>không</em> đổi mật khẩu trong CSDL.</li>
<li><code>PGDATA</code>: trỏ vào <em>thư mục con</em> của ổ. Một số loại ổ có sẵn thư mục <code>lost+found</code> ở gốc, và Postgres từ chối khởi tạo vào thư mục không trống.</li>
<li>Đường mount <code>/var/lib/postgresql/data</code> đúng cho ảnh <code>postgres:17</code>. Ảnh các bản lớn mới hơn đổi bố cục thư mục, nên đọc trang ảnh trên Docker Hub trước khi đổi tag.</li>
<li><code>readinessProbe</code> (câu hỏi “đã sẵn sàng nhận khách chưa”) dùng <code>pg_isready -h 127.0.0.1</code>. Hỏi qua TCP vì lúc khởi tạo lần đầu, ảnh chạy một máy chủ tạm chưa mở TCP.</li>
<li>Cố ý <strong>không</strong> đặt liveness probe: Postgres đang tự phục hồi sau sự cố mà bị giết giữa chừng thì phải làm lại từ đầu. Học probe ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</li>
<li><code>requests</code> bằng <code>limits</code> (suất đăng ký bằng mức tối đa) cho cả CPU và bộ nhớ: Pod được xếp hạng QoS <code>Guaranteed</code>, thuộc nhóm bị đuổi sau cùng khi node thiếu bộ nhớ. Chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>. Con số 512Mi chỉ để học, không phải khuyến nghị.</li>
</ul>
<p>Soi manifest bằng một chương trình đọc chính tệp YAML. Bảy điều kiểm là danh sách của bài này:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.loadAll(fs.readFileSync(new URL(f, import.meta.url), 'utf8'));
const files = ['k8s/namespace.yaml', 'k8s/postgres.yaml', 'k8s/backup.yaml',
  'extra/restore-job.yaml',
  'cnpg/cluster.yaml', 'cnpg/backup-plugin.yaml', 'cnpg/recovery.yaml', 'cnpg/managed.yaml'];
for (const f of files) {
  for (const d of read(f)) console.log(&#96;&#36;{f.padEnd(24)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const file = process.argv[2] ?? 'k8s/postgres.yaml';
const docs = read(file);
const sts = docs.find((d) =&gt; d.kind === 'StatefulSet');
const c = sts.spec.template.spec.containers[0];
const env = Object.fromEntries((c.env ?? []).map((e) =&gt; [e.name, e]));
const mount = (c.volumeMounts ?? []).find((m) =&gt; m.mountPath === '/var/lib/postgresql/data');
const checks = [
  ['ảnh ghim phiên bản (không latest)', /:&#92;d/.test(c.image)],
  ['dữ liệu nằm trên PVC riêng', (sts.spec.volumeClaimTemplates ?? []).some((t) =&gt; t.metadata.name === mount?.name)],
  ['PGDATA là thư mục con của điểm mount', env.PGDATA?.value.startsWith('/var/lib/postgresql/data/')],
  ['không ghi mật khẩu thẳng trong YAML', !env.POSTGRES_PASSWORD?.value],
  ['có readinessProbe', Boolean(c.readinessProbe)],
  ['memory request = limit', c.resources?.requests?.memory !== undefined &amp;&amp; c.resources.requests.memory === c.resources.limits?.memory],
  ['replicas = 1 (StatefulSet không tự nhân bản)', sts.spec.replicas === 1],
];
console.log(&#96;&#92;nSoi &#36;{file}:&#96;);
for (const [name, ok] of checks) console.log(&#96;&#36;{ok ? 'ĐẠT ' : 'HỎNG'}  &#36;{name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml       Namespace/bai-5-3
k8s/postgres.yaml        Service/labflow-pg
k8s/postgres.yaml        StatefulSet/labflow-pg
k8s/backup.yaml          PersistentVolumeClaim/labflow-pg-backup
k8s/backup.yaml          CronJob/labflow-pg-dump
extra/restore-job.yaml   Job/labflow-pg-restore-drill
cnpg/cluster.yaml        Cluster/labflow-db
cnpg/backup-plugin.yaml  ObjectStore/labflow-store
cnpg/backup-plugin.yaml  Cluster/labflow-db
cnpg/backup-plugin.yaml  ScheduledBackup/labflow-db-daily
cnpg/recovery.yaml       Cluster/labflow-db-restore
cnpg/managed.yaml        Service/labflow-db-managed

Soi k8s/postgres.yaml:
ĐẠT   ảnh ghim phiên bản (không latest)
ĐẠT   dữ liệu nằm trên PVC riêng
ĐẠT   PGDATA là thư mục con của điểm mount
ĐẠT   không ghi mật khẩu thẳng trong YAML
ĐẠT   có readinessProbe
ĐẠT   memory request = limit
ĐẠT   replicas = 1 (StatefulSet không tự nhân bản)</div>
<p>Còn đây là bản hay gặp khi chép vội từ mạng, <code>extra/hong.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-3
spec:
  serviceName: labflow-pg
  replicas: 3
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      containers:
        - name: postgres
          image: postgres:latest
          env:
            - name: POSTGRES_PASSWORD
              value: "123456"</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/01-doc-yaml.mjs extra/hong.yaml</code></pre>
<div class="out">k8s/namespace.yaml       Namespace/bai-5-3
k8s/postgres.yaml        Service/labflow-pg
k8s/postgres.yaml        StatefulSet/labflow-pg
k8s/backup.yaml          PersistentVolumeClaim/labflow-pg-backup
k8s/backup.yaml          CronJob/labflow-pg-dump
extra/restore-job.yaml   Job/labflow-pg-restore-drill
cnpg/cluster.yaml        Cluster/labflow-db
cnpg/backup-plugin.yaml  ObjectStore/labflow-store
cnpg/backup-plugin.yaml  Cluster/labflow-db
cnpg/backup-plugin.yaml  ScheduledBackup/labflow-db-daily
cnpg/recovery.yaml       Cluster/labflow-db-restore
cnpg/managed.yaml        Service/labflow-db-managed

Soi extra/hong.yaml:
HỎNG  ảnh ghim phiên bản (không latest)
HỎNG  dữ liệu nằm trên PVC riêng
HỎNG  PGDATA là thư mục con của điểm mount
HỎNG  không ghi mật khẩu thẳng trong YAML
HỎNG  có readinessProbe
HỎNG  memory request = limit
HỎNG  replicas = 1 (StatefulSet không tự nhân bản)</div>
<p>Mật khẩu của bản đúng không nằm trong Git. Bạn tạo Secret riêng. Chương trình 07 sinh thử bằng <code>kubectl</code> chế độ client (không cần cụm):</p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (...args) =&gt; execFileSync('kubectl', args, { env, encoding: 'utf8' });

console.log('$ kubectl create secret generic labflow-pg -n bai-5-3 --from-literal=password=chi-de-hoc --dry-run=client -o yaml');
process.stdout.write(run('create', 'secret', 'generic', 'labflow-pg', '-n', 'bai-5-3', '--from-literal=password=chi-de-hoc', '--dry-run=client', '-o', 'yaml'));

console.log('&#92;n$ kubectl kustomize chay/k8s-5-3-postgres/k8s  (chỉ in kind/tên)');
for (const d of yaml.loadAll(run('kustomize', 'chay/k8s-5-3-postgres/k8s'))) console.log(&#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/07-kubectl.mjs</code></pre>
<div class="out">$ kubectl create secret generic labflow-pg -n bai-5-3 --from-literal=password=chi-de-hoc --dry-run=client -o yaml
apiVersion: v1
data:
  password: Y2hpLWRlLWhvYw==
kind: Secret
metadata:
  name: labflow-pg
  namespace: bai-5-3

$ kubectl kustomize chay/k8s-5-3-postgres/k8s  (chỉ in kind/tên)
Namespace/bai-5-3
Service/labflow-pg
PersistentVolumeClaim/labflow-pg-backup
StatefulSet/labflow-pg
CronJob/labflow-pg-dump</div>
<p><code>Y2hpLWRlLWhvYw==</code> chỉ là base64 (viết chữ theo bảng mã), ai cũng đổi ngược được. <code>chi-de-hoc</code> là mật khẩu giả để học.</p>

<h3>3. Đổi replicas thành 3 không cho bạn ba bản sao</h3>
<p>Đây là sai lầm đắt nhất của bài. Với API, tăng <code>replicas</code> là thêm người làm. Với cơ sở dữ liệu, nó là mở thêm ba <em>cuốn sổ trống riêng</em>. Chương trình sau đọc <code>extra/hong.yaml</code> (có <code>replicas: 3</code>) và giả sử một Service chia kết nối đều cho ba Pod:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/');
const file = process.argv[2] ?? new URL('extra/hong.yaml', import.meta.url);
const sts = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'StatefulSet');
const n = sts.spec.replicas;
// Each Pod is its own PostgreSQL with its own disk: no replication was configured
const dbs = Array.from({ length: n }, (_, i) =&gt; ({ pod: &#96;&#36;{sts.metadata.name}-&#36;{i}&#96;, rows: [] }));
console.log(&#96;replicas = &#36;{n}, không cấu hình nhân bản nào&#92;n&#96;);

// A Service in front spreads NEW connections over the Pods (round robin here for readability)
const bookings = ['An đặt phòng 301', 'Bình đặt phòng 302', 'Chi đặt phòng 303', 'Dũng đặt phòng 304', 'Em đặt phòng 305', 'Giang đặt phòng 306'];
bookings.forEach((b, i) =&gt; {
  const db = dbs[i % n];
  db.rows.push(b);
  console.log(&#96;ghi  "&#36;{b}"  -&gt;  &#36;{db.pod}&#96;);
});
console.log('');
for (const db of dbs) console.log(&#96;đọc từ &#36;{db.pod}: &#36;{db.rows.length}/&#36;{bookings.length} lượt đặt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/02-ba-ban.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/statefulset/
replicas = 3, không cấu hình nhân bản nào

ghi  "An đặt phòng 301"  -&gt;  labflow-pg-0
ghi  "Bình đặt phòng 302"  -&gt;  labflow-pg-1
ghi  "Chi đặt phòng 303"  -&gt;  labflow-pg-2
ghi  "Dũng đặt phòng 304"  -&gt;  labflow-pg-0
ghi  "Em đặt phòng 305"  -&gt;  labflow-pg-1
ghi  "Giang đặt phòng 306"  -&gt;  labflow-pg-2

đọc từ labflow-pg-0: 2/6 lượt đặt
đọc từ labflow-pg-1: 2/6 lượt đặt
đọc từ labflow-pg-2: 2/6 lượt đặt</div>
<p>Mô phỏng bỏ qua nhiều thứ: cân bằng tải thật không đều tăm tắp, và <code>hong.yaml</code> còn không có ổ riêng. Điều nó giữ đúng: StatefulSet không chép dữ liệu giữa các Pod.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “tôi có 3 replicas nên CSDL của tôi chịu lỗi được”.</strong> Ba Pod không cấu hình nhân bản là ba CSDL độc lập. Triệu chứng: người dùng đặt phòng xong, tải lại trang thì lúc thấy lúc không. Tránh: giữ <code>replicas: 1</code> cho StatefulSet tự viết. Cần chịu lỗi thì dùng operator hoặc dịch vụ quản lý, là những thứ thật sự cấu hình nhân bản.</p></div>

<h3>4. Tắt Postgres cho êm khi Pod bị xoá</h3>
<p>Pod CSDL sẽ bị xoá nhiều lần: nâng ảnh, nâng node, dồn Pod. PostgreSQL có ba kiểu tắt, chọn bằng tín hiệu (signal: lời nhắn hệ điều hành gửi cho tiến trình):</p>
<table><thead><tr><th>Tín hiệu</th><th>Kiểu tắt</th><th>Làm gì</th></tr></thead><tbody>
<tr><td><code>SIGTERM</code></td><td>smart (lịch sự)</td><td>Không nhận kết nối mới, <em>đợi</em> mọi phiên đang nối tự ngắt</td></tr>
<tr><td><code>SIGINT</code></td><td>fast (nhanh)</td><td>Huỷ giao dịch dở, ngắt các phiên, ghi checkpoint rồi tắt sạch</td></tr>
<tr><td><code>SIGQUIT</code></td><td>immediate (tức thì)</td><td>Dừng ngay, lần khởi động sau phải phục hồi từ WAL</td></tr>
</tbody></table>
<p>Pool kết nối của Prisma giữ phiên mở rất lâu, nên “đợi mọi phiên tự ngắt” có thể không bao giờ xong. Hết <code>terminationGracePeriodSeconds</code> (mặc định 30 giây) thì tiến trình nhận <code>SIGKILL</code> (giết ngay, mã thoát 137). Ảnh chính thức <code>postgres</code> khai <code>STOPSIGNAL SIGINT</code>, và container runtime dùng tín hiệu đó thay cho <code>SIGTERM</code> khi dừng container. Nếu bạn tự build ảnh Postgres, hoặc dùng ảnh lạ, hãy kiểm điều này.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn xoá Pod</span><span class="lz-d">API server đánh dấu Pod đang kết thúc.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kubelet bảo runtime dừng</span><span class="lz-d">Gửi tín hiệu dừng của ảnh, ở đây là SIGINT.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Postgres tắt nhanh</span><span class="lz-d">Ngắt phiên, ghi checkpoint (đổ dữ liệu đang giữ trong bộ nhớ xuống ổ).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Quá hạn thì SIGKILL</span><span class="lz-d">Manifest của bài cho 60 giây. Hãy đo thời gian tắt thật của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Pod mới, ổ cũ</span><span class="lz-d">Cùng tên labflow-pg-0, gắn lại data-labflow-pg-0. API phải tự nối lại.</span></div>
</div>
<p>Với một thành viên, giữa bước 2 và bước 5 là <strong>thời gian ngừng dịch vụ</strong>. Không có cấu hình nào xoá được khoảng đó.</p>

<h3>5. Sao lưu: CronJob chạy pg_dump</h3>
<p>PVC không phải bản sao lưu. Xoá nhầm bảng thì ổ ghi lại đúng việc xoá. Cách đơn giản nhất là một CronJob (việc hẹn giờ, đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>) chạy <code>pg_dump</code> (và <code>pg_dumpall</code>, giải thích ngay dưới). Tệp <code>k8s/backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-backup
  namespace: bai-5-3
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: bai-5-3
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: labflow-pg
                      key: password
                - name: BACKUP_DIR
                  value: /backup
              command: ["sh", "-c"]
              args:
                - |
                  set -eu
                  base="$BACKUP_DIR/labflow-$(date +%Y%m%d-%H%M%S)"
                  f="$base.dump"
                  g="$base.globals.sql"
                  pg_dump -Fc -f "$f.tmp"
                  pg_restore --list "$f.tmp" &gt; /dev/null
                  pg_dumpall --globals-only -f "$g.tmp"
                  mv "$g.tmp" "$g"
                  mv "$f.tmp" "$f"
                  echo "OK $(basename "$f")"
              volumeMounts:
                - name: backup
                  mountPath: /backup
          volumes:
            - name: backup
              persistentVolumeClaim:
                claimName: labflow-pg-backup</code></pre>
<ul>
<li><code>concurrencyPolicy: Forbid</code>: lượt trước chưa xong thì không chạy chồng. cuongthai.com từng có hai lượt deploy đua nhau ngày 03/07/2026; hai lượt sao lưu chồng nhau cũng là loại việc nên chặn từ đầu.</li>
<li><code>timeZone</code>: không ghi thì lịch tính theo múi giờ của controller manager, thường không phải giờ Việt Nam.</li>
<li>Ghi ra tên <code>.tmp</code>, xong hết mới đổi tên. <code>set -e</code> làm script dừng ngay ở lệnh lỗi.</li>
<li><code>pg_dumpall --globals-only</code> ghi thêm tệp <code>.globals.sql</code>. Lý do ở ngay dưới.</li>
<li><code>pg_restore --list</code> chỉ đọc được <em>mục lục</em> của tệp dump. Nó bắt được tệp rác, <strong>không</strong> chứng minh dữ liệu nguyên vẹn. Bằng chứng duy nhất là khôi phục thật.</li>
<li>Bài này chưa xoá bản cũ, nên ổ sẽ đầy dần. Bài tập thật phải có chính sách giữ.</li>
</ul>
<h4>pg_dump chỉ lấy một database</h4>
<p><code>pg_dump</code> sao chép <strong>một</strong> database: bảng, dữ liệu, index, quyền cấp trên các đối tượng trong đó. Nó <strong>không</strong> gồm những thứ thuộc cả máy chủ Postgres: role (tài khoản) và mật khẩu của chúng, quan hệ thành viên giữa các role, tablespace. Giống như chép hồ sơ của một phòng ban nhưng không chép danh sách thẻ ra vào của toà nhà.</p>
<table><thead><tr><th>Thứ cần có khi dựng lại</th><th><code>pg_dump labflow</code></th><th><code>pg_dumpall --globals-only</code></th></tr></thead><tbody>
<tr><td>Bảng, dữ liệu, index của <code>labflow</code></td><td>Có</td><td>Không</td></tr>
<tr><td>Câu <code>GRANT</code> trên bảng</td><td>Có (nhưng role phải tồn tại sẵn)</td><td>Không</td></tr>
<tr><td>Role, mật khẩu (dạng băm), tablespace</td><td>Không</td><td>Có</td></tr>
</tbody></table>
<p>Ví dụ: ứng dụng nối bằng role <code>labflow_app</code>. Khôi phục tệp dump lên một máy chủ mới thì các câu <code>GRANT … TO labflow_app</code> báo lỗi <code>role "labflow_app" does not exist</code>. Vì vậy mỗi lượt sao lưu giữ cả hai tệp; công cụ đã giới thiệu ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1</a>. Tệp globals chứa mật khẩu băm, phải giữ kín như chính dữ liệu. Ở bài này <code>labflow</code> là superuser nên đọc được mật khẩu; nơi không cấp superuser (thường gặp ở dịch vụ quản lý) có thể phải thêm <code>--no-role-passwords</code> rồi đặt lại mật khẩu sau khi khôi phục.</p>
<p>Cái hay là script này chỉ là shell, chạy thử được ngay. Máy soạn không dựng được CSDL thử, nên chương trình dưới chạy <strong>đúng script trong YAML</strong> bằng <code>sh</code> thật, còn <code>pg_dump</code>, <code>pg_dumpall</code> và <code>pg_restore</code> là bản giả:</p>
<pre><code class="language-javascript">// REAL shell run of the CronJob script. pg_dump, pg_dumpall and pg_restore are FAKE stand-ins (no database here)
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const root = fileURLToPath(new URL('.tam', import.meta.url));
const cron = yaml.loadAll(fs.readFileSync(new URL('k8s/backup.yaml', import.meta.url), 'utf8'))
  .find((d) =&gt; d.kind === 'CronJob');
const fromManifest = cron.spec.jobTemplate.spec.template.spec.containers[0].args[0];
// A careless version: writes straight to the final name and ignores errors
const careless = 'pg_dump -Fc -f "$BACKUP_DIR/labflow.dump"&#92;necho "OK labflow.dump"';

// Fake pg_dump: writes the first half, then fails when FAIL=1 (like a dropped connection)
const fakeDump = &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'HALF1' &gt; "$2"
if [ "&#92;&#36;{FAIL:-0}" = 1 ]; then echo 'pg_dump: error: connection to server was lost' &gt;&amp;2; exit 1; fi
printf 'HALF2' &gt;&gt; "$2"
&#96;;

// Fake pg_dumpall: writes a 5-byte stand-in for the roles file
const fakeDumpAll = &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'ROLES' &gt; "$2"
&#96;;

function job(title, script, fail) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(&#96;&#36;{root}/bin&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{root}/backup&#96;);
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_dump&#96;, fakeDump, { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_dumpall&#96;, fakeDumpAll, { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{root}/bin/pg_restore&#96;, '#!/bin/sh&#92;nexit 0&#92;n', { mode: 0o755 });
  let code = 0;
  try {
    execFileSync('sh', ['-c', script], {
      env: { PATH: &#96;&#36;{root}/bin:/bin:/usr/bin&#96;, BACKUP_DIR: &#96;&#36;{root}/backup&#96;, FAIL: fail ? '1' : '0' },
      stdio: 'pipe', timeout: 5000,
    });
  } catch (e) {
    code = e.status;
  }
  const files = fs.readdirSync(&#96;&#36;{root}/backup&#96;)
    .map((f) =&gt; &#96;&#36;{f.replace(/&#92;d{8}-&#92;d{6}/, '&lt;giờ&gt;')} (&#36;{fs.statSync(&#96;&#36;{root}/backup/&#36;{f}&#96;).size} byte)&#96;);
  console.log(&#96;&#92;n&#36;{title}&#96;);
  console.log(&#96;  exit &#36;{code} -&gt; Job &#36;{code === 0 ? 'báo THÀNH CÔNG' : 'báo LỖI'}&#96;);
  console.log(&#96;  tệp còn lại: &#36;{files.join(', ') || '(không có)'}&#96;);
}

try {
  console.log('Chạy bằng sh thật; pg_dump/pg_dumpall/pg_restore là BẢN GIẢ (dump đủ = 10 byte, globals = 5 byte)');
  job('[A] script trong backup.yaml, dump chạy tốt', fromManifest, false);
  job('[B] script trong backup.yaml, đứt kết nối giữa chừng', fromManifest, true);
  job('[C] script cẩu thả, đứt kết nối giữa chừng', careless, true);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/03-script-sao-luu.mjs</code></pre>
<div class="out">Chạy bằng sh thật; pg_dump/pg_dumpall/pg_restore là BẢN GIẢ (dump đủ = 10 byte, globals = 5 byte)

[A] script trong backup.yaml, dump chạy tốt
  exit 0 -&gt; Job báo THÀNH CÔNG
  tệp còn lại: labflow-&lt;giờ&gt;.dump (10 byte), labflow-&lt;giờ&gt;.globals.sql (5 byte)

[B] script trong backup.yaml, đứt kết nối giữa chừng
  exit 1 -&gt; Job báo LỖI
  tệp còn lại: labflow-&lt;giờ&gt;.dump.tmp (5 byte)

[C] script cẩu thả, đứt kết nối giữa chừng
  exit 0 -&gt; Job báo THÀNH CÔNG
  tệp còn lại: labflow.dump (5 byte)</div>
<p>Trường hợp C là loại nguy hiểm nhất: Job xanh, tệp mang tên đẹp, nhưng chỉ có một nửa. Chuyện bản sao lưu hỏng mà vẫn báo thành công được mổ kỹ ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-3-noi-doi">Deploy VPS 10.3</a>.</p>

<h3>6. Mất bao nhiêu dữ liệu: RPO</h3>
<p><strong>RPO</strong> (Recovery Point Objective: lượng dữ liệu chấp nhận mất, tính bằng thời gian) trả lời: hỏng bây giờ thì lùi về lúc nào? <strong>RTO</strong> (Recovery Time Objective) trả lời: bao lâu thì chạy lại. Phép tính sau đọc trường <code>schedule</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob');
const file = process.argv[2] ?? new URL('k8s/backup.yaml', import.meta.url);
const cron = yaml.loadAll(fs.readFileSync(file, 'utf8')).find((d) =&gt; d.kind === 'CronJob');
const [minute, hourField] = cron.spec.schedule.split(' ');
// Only understands "M H * * *" and "M */N * * *"
const step = hourField.startsWith('*/') ? Number(hourField.slice(2)) : null;
const hours = step
  ? Array.from({ length: 24 }, (_, h) =&gt; h).filter((h) =&gt; h % step === 0)
  : [Number(hourField)];
const runs = hours.map((h) =&gt; h * 60 + Number(minute));
const hm = (m) =&gt; &#96;&#36;{String(Math.floor(m / 60)).padStart(2, '0')}:&#36;{String(m % 60).padStart(2, '0')}&#96;;
console.log(&#96;schedule "&#36;{cron.spec.schedule}" = chạy lúc &#36;{runs.map(hm).join(', ')}&#92;n&#96;);

for (const crash of ['01:59', '09:30', '17:45']) {
  const [h, m] = crash.split(':').map(Number);
  const now = h * 60 + m;
  const last = runs.filter((r) =&gt; r &lt;= now).at(-1) ?? runs.at(-1) - 1440;
  const lost = now - last;
  console.log(&#96;mất ổ lúc &#36;{crash} -&gt; bản dump gần nhất &#36;{hm((last + 1440) % 1440)}&#36;{last &lt; 0 ? ' hôm qua' : ''} -&gt; mất &#36;{Math.floor(lost / 60)} giờ &#36;{lost % 60} phút dữ liệu&#96;);
}
console.log('(giả định bản dump gần nhất chạy xong và còn đọc được)');</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/04-rpo.mjs</code></pre>
<div class="out">MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob
schedule "0 2 * * *" = chạy lúc 02:00

mất ổ lúc 01:59 -&gt; bản dump gần nhất 02:00 hôm qua -&gt; mất 23 giờ 59 phút dữ liệu
mất ổ lúc 09:30 -&gt; bản dump gần nhất 02:00 -&gt; mất 7 giờ 30 phút dữ liệu
mất ổ lúc 17:45 -&gt; bản dump gần nhất 02:00 -&gt; mất 15 giờ 45 phút dữ liệu
(giả định bản dump gần nhất chạy xong và còn đọc được)</div>
<p>Đổi lịch thành 6 giờ một lần (<code>extra/backup-6h.yaml</code>, chỉ khác dòng <code>schedule</code>):</p>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/04-rpo.mjs chay/k8s-5-3-postgres/extra/backup-6h.yaml</code></pre>
<div class="out">MÔ PHỎNG (phép tính, không phải Kubernetes thật) — lịch đọc từ trường schedule của CronJob
schedule "0 */6 * * *" = chạy lúc 00:00, 06:00, 12:00, 18:00

mất ổ lúc 01:59 -&gt; bản dump gần nhất 00:00 -&gt; mất 1 giờ 59 phút dữ liệu
mất ổ lúc 09:30 -&gt; bản dump gần nhất 06:00 -&gt; mất 3 giờ 30 phút dữ liệu
mất ổ lúc 17:45 -&gt; bản dump gần nhất 12:00 -&gt; mất 5 giờ 45 phút dữ liệu
(giả định bản dump gần nhất chạy xong và còn đọc được)</div>
<p>Dump dày hơn thì mất ít hơn, nhưng không bao giờ gần bằng không và mỗi lượt đều tốn tải. Muốn RPO nhỏ phải <strong>lưu trữ WAL liên tục</strong> (chép nhật ký ra nơi khác ngay khi sinh ra) cộng một bản chụp nền. Đó là PITR (khôi phục tới một thời điểm) ở bài 15.2, và là thứ operator tự động hoá.</p>
<p><strong>Bản chụp nền</strong> (base backup) là bản sao <em>vật lý</em> toàn bộ thư mục dữ liệu của Postgres (thứ <code>pg_basebackup</code> tạo ra), dùng làm mốc để phát lại WAL lên trên. WAL <strong>không</strong> phát lại được lên một tệp <code>pg_dump</code>. Đừng nhầm ba thứ sau:</p>
<table><thead><tr><th>Tên</th><th>Là gì</th><th>Phát lại WAL lên được?</th></tr></thead><tbody>
<tr><td>Bản chụp nền (base backup)</td><td>Tệp dữ liệu của cả máy chủ Postgres, chép qua Postgres hoặc công cụ hiểu Postgres</td><td>Được</td></tr>
<tr><td>Tệp <code>pg_dump</code></td><td>Bản xuất <em>logic</em> một database: lệnh và dữ liệu để tạo lại</td><td>Không</td></tr>
<tr><td>Ảnh chụp ổ (volume snapshot)</td><td>Ảnh của ổ đĩa do hệ thống lưu trữ chụp</td><td>Tự nó chỉ là ảnh ổ; muốn làm mốc thì phải chụp đúng quy trình sao lưu của Postgres</td></tr>
</tbody></table>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">02:00</span><span class="lz-t">Chụp nền</span><span class="lz-d">Mốc xuất phát, cất ở ngoài cụm.</span></div>
<div class="lz-step"><span class="lz-k">02:00 → 14:59</span><span class="lz-t">WAL được cất dần</span><span class="lz-d">Mọi thay đổi sau mốc nằm trong nhật ký.</span></div>
<div class="lz-step"><span class="lz-k">15:00</span><span class="lz-t">Xoá nhầm bảng</span><span class="lz-d">Lệnh xoá cũng vào WAL.</span></div>
<div class="lz-step"><span class="lz-k">Khôi phục</span><span class="lz-t">Mốc + phát lại tới 14:59</span><span class="lz-d">Dựng từ bản chụp nền, phát WAL và dừng trước lệnh xoá.</span></div>
</div>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Lớp 1: PVC</span><span class="lz-v">Sống qua việc Pod chết. Không chống xoá nhầm, hỏng ổ, mất cụm.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 2: bản sao (replica)</span><span class="lz-v">Chống mất một máy, chỉ khi các bản nằm trên máy khác nhau, mỗi bản một ổ. Chép cả lệnh xoá nhầm.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 3: dump theo lịch</span><span class="lz-v">Quay về một mốc cũ. Mất mọi thứ sau mốc đó.</span></div>
<div class="lz-layer"><span class="lz-k">Lớp 4: bản chụp nền + WAL ở ngoài cụm</span><span class="lz-v">Quay về gần đúng thời điểm trước sự cố. Cần diễn tập.</span></div>
</div>
<div class="callout danger"><p><strong><code>labflow-pg-backup</code> trong bài là một PVC cùng cụm với CSDL: chỉ để học.</strong> Xoá cụm, hoặc xoá namespace, là mất cả bản gốc lẫn bản sao lưu. Bản thật phải ra <em>ngoài cụm</em>, ví dụ kho object (kho tệp qua mạng như S3, R2), bằng khoá chỉ được ghi vào đúng chỗ đó.</p></div>
<p>Còn chụp cả ổ và tài nguyên cụm bằng Velero thì học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>.</p>

<h3>7. Operator: ví dụ CloudNativePG</h3>
<p>Kubernetes biết giữ đủ số Pod, nhưng không biết Pod nào là bản chính, bản sao nào đuổi kịp nhất. Operator mang kiến thức đó vào cụm. Nó cài thêm <strong>CRD</strong> (Custom Resource Definition: định nghĩa một loại đối tượng mới cho API server) và một controller đọc đối tượng loại đó. Học sâu về CRD và operator ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">chương 12</a>.</p>
<p>CloudNativePG (viết tắt CNPG) là một operator mã nguồn mở cho PostgreSQL. Có những operator khác; bài chọn CNPG làm ví dụ, không khẳng định nó tốt nhất. Cả cụm CSDL ba thành viên là chừng này, <code>cnpg/cluster.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db
  namespace: bai-5-3
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    initdb:
      database: labflow
      owner: labflow</code></pre>
<p>Chú ý: <code>kind: Cluster</code> ở đây là <em>cụm PostgreSQL</em>, không phải cụm Kubernetes. Từ khai báo này operator tạo:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Ba Pod và ba PVC: labflow-db-1, -2, -3</div><div class="lz-nsub">Một primary, hai replica nhân bản streaming. CNPG tự quản Pod và PVC, không dùng StatefulSet.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Service labflow-db-rw</div><div class="lz-nsub">Luôn trỏ vào primary. API ghi qua tên này.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Service labflow-db-ro và labflow-db-r</div><div class="lz-nsub">ro: chỉ các replica. r: bất kỳ thành viên nào, dùng để đọc.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Secret labflow-db-app</div><div class="lz-nsub">Tài khoản cho ứng dụng, có sẵn username, password, uri.</div></div></div>
</div>
<h4>Ba instance ở đâu?</h4>
<p>Instance là một thành viên Postgres (một Pod). Ba instance chỉ chống mất máy khi chúng nằm trên <strong>ba node khác nhau</strong>, mỗi instance một ổ riêng. Tốt hơn nữa là ba zone (khu của trung tâm dữ liệu, có nguồn điện và mạng riêng), để mất cả một khu vẫn còn bản khác. Ba bản sổ cất chung một ngăn kéo thì cháy một lần là mất cả ba.</p>
<table><thead><tr><th>Cách đặt</th><th>Mất một node</th><th>Mất một zone</th></tr></thead><tbody>
<tr><td>Cả ba trên một node</td><td>Mất cả ba</td><td>Mất cả ba</td></tr>
<tr><td>Ba node, cùng một zone</td><td>Còn hai</td><td>Mất cả ba</td></tr>
<tr><td>Ba node ở ba zone</td><td>Còn hai</td><td>Còn hai</td></tr>
</tbody></table>
<p>Công cụ là <strong>pod anti-affinity</strong> (luật “đừng xếp các Pod này chung chỗ”). “Chỗ” được chọn bằng <code>topologyKey</code>: <code>kubernetes.io/hostname</code> là theo node, <code>topology.kubernetes.io/zone</code> là theo zone. Theo hiểu biết lúc soạn, CNPG mặc định bật anti-affinity theo node nhưng chỉ ở mức <em>ưu tiên</em> (<code>preferred</code>): hết chỗ thì scheduler vẫn xếp chung. Muốn bắt buộc, đặt <code>spec.affinity.podAntiAffinityType: required</code>; khi đó thiếu node thì instance nằm <code>Pending</code>. Bài chưa đối chiếu mặc định và tên trường này với tài liệu: hãy kiểm ở tài liệu đúng phiên bản bạn cài, và xem node thật bằng <code>kubectl get pods -o wide</code>.</p>
<div class="callout warn"><p><strong>3 instance trên kind một node chỉ để học, không chịu được mất node.</strong> Node đó dừng thì cả primary lẫn hai replica dừng cùng lúc. <code>cnpg/cluster.yaml</code> của bài không khai luật bắt buộc nào, chính là để chạy được trên một node.</p></div>
<p>Khi primary chết, operator nâng một replica lên. Mô phỏng sau đọc <code>instances</code> từ tệp trên; các số LSN (vị trí trong nhật ký WAL) là số bịa để minh hoạ:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải operator thật) — ý chính theo tài liệu cloudnative-pg.io: nâng bản sao đã nhận nhiều WAL nhất');
const file = process.argv[2] ?? new URL('cnpg/cluster.yaml', import.meta.url);
const [cluster] = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const { name } = cluster.metadata;
const n = cluster.spec.instances;
// lsn = how far each copy has received the write log (made-up numbers)
const received = [1000, 940, 990, 970, 960];
const pods = Array.from({ length: n }, (_, i) =&gt; ({ pod: &#96;&#36;{name}-&#36;{i + 1}&#96;, lsn: received[i], role: i === 0 ? 'primary' : 'replica' }));
const show = () =&gt; pods.forEach((p) =&gt; console.log(&#96;  &#36;{p.pod}  &#36;{p.role.padEnd(8)} lsn=&#36;{p.lsn}&#96;));

console.log(&#96;instances = &#36;{n}&#92;ntrước sự cố:&#96;);
show();
console.log(&#96;&#92;n&#36;{pods[0].pod} chết&#96;);
const dead = pods[0];
dead.role = 'hỏng';
const best = pods.slice(1).sort((a, b) =&gt; b.lsn - a.lsn)[0];
if (!best) {
  console.log('không còn bản sao: phải đợi chính Pod/ổ đó sống lại, hoặc khôi phục từ sao lưu');
} else {
  best.role = 'primary';
  console.log(&#96;nâng &#36;{best.pod} lên primary; Service &#36;{name}-rw trỏ sang nó&#96;);
  console.log(&#96;phần WAL bản mới chưa nhận: &#36;{dead.lsn - best.lsn} đơn vị (nhân bản bất đồng bộ)&#92;n&#96;);
  show();
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/05-chon-ban-chinh.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải operator thật) — ý chính theo tài liệu cloudnative-pg.io: nâng bản sao đã nhận nhiều WAL nhất
instances = 3
trước sự cố:
  labflow-db-1  primary  lsn=1000
  labflow-db-2  replica  lsn=940
  labflow-db-3  replica  lsn=990

labflow-db-1 chết
nâng labflow-db-3 lên primary; Service labflow-db-rw trỏ sang nó
phần WAL bản mới chưa nhận: 10 đơn vị (nhân bản bất đồng bộ)

  labflow-db-1  hỏng     lsn=1000
  labflow-db-2  replica  lsn=940
  labflow-db-3  primary  lsn=990</div>
<p>Mô phỏng bỏ qua: cách phát hiện sự cố, thời gian chờ, việc cô lập bản chính cũ và đưa nó trở lại làm replica. Dòng “phần WAL chưa nhận” là điều phải nhớ: nhân bản mặc định <strong>bất đồng bộ</strong>, nên chuyển bản chính tự động vẫn có thể mất vài giao dịch cuối.</p>
<h4>Ai làm gì khi primary chết</h4>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">StatefulSet tự viết</span><span class="lz-t">dựng lại đúng Pod đó</span><span class="lz-d">Phải đợi gắn lại được ổ cũ. Node mất liên lạc thì Pod kẹt chờ người (bài 5.2).</span></div>
<div class="lz-step"><span class="lz-k">Operator 3 thành viên</span><span class="lz-t">nâng replica</span><span class="lz-d">Service -rw trỏ sang primary mới. API phải biết nối lại và thử lại.</span></div>
<div class="lz-step"><span class="lz-k">Dịch vụ quản lý</span><span class="lz-t">nhà cung cấp chuyển</span><span class="lz-d">Chỉ khi bạn đã bật cấu hình dự phòng. API vẫn phải nối lại.</span></div>
</div>
<div class="callout warn"><p><strong>Operator cũng là phần mềm phải vận hành.</strong> Nó có phiên bản, có lỗi, phải nâng cấp, phải hợp với bản Kubernetes của cụm. Nó cần quyền rộng trong cụm, nên chỉ cài từ nguồn chính thức, ghim phiên bản. Và nếu bạn không hiểu streaming replication, lúc operator kẹt bạn không gỡ được.</p></div>

<h3>8. Sao lưu và khôi phục với operator</h3>
<p>CNPG đẩy bản chụp nền (bản sao vật lý thư mục dữ liệu, đã giải nghĩa ở mục 6) và WAL ra kho object. Cách được khuyến nghị ở các bản gần đây là <strong>Barman Cloud Plugin</strong> (một phần cắm thêm); cách khai <code>barmanObjectStore</code> thẳng trong Cluster đã bị đánh dấu sắp bỏ. Plugin phải cài riêng, và việc cài cần cert-manager (đã gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">bài 3.3</a>). Tệp <code>cnpg/backup-plugin.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: barmancloud.cnpg.io/v1
kind: ObjectStore
metadata:
  name: labflow-store
  namespace: bai-5-3
spec:
  retentionPolicy: "14d"
  configuration:
    destinationPath: s3://labflow-backup/postgres
    endpointURL: https://s3.example.com
    s3Credentials:
      accessKeyId:
        name: labflow-s3
        key: ACCESS_KEY_ID
      secretAccessKey:
        name: labflow-s3
        key: ACCESS_SECRET_KEY
---
apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db
  namespace: bai-5-3
spec:
  instances: 3
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    initdb:
      database: labflow
      owner: labflow
  plugins:
    - name: barman-cloud.cloudnative-pg.io
      isWALArchiver: true
      parameters:
        barmanObjectName: labflow-store
---
apiVersion: postgresql.cnpg.io/v1
kind: ScheduledBackup
metadata:
  name: labflow-db-daily
  namespace: bai-5-3
spec:
  schedule: "0 0 2 * * *"
  cluster:
    name: labflow-db
  method: plugin
  pluginConfiguration:
    name: barman-cloud.cloudnative-pg.io</code></pre>
<ul>
<li><code>ObjectStore</code>: cất ở đâu, khoá lấy từ Secret nào, giữ bao lâu. <code>s3.example.com</code> là địa chỉ giả, bạn thay bằng kho của mình.</li>
<li><code>isWALArchiver: true</code>: chép WAL ra kho liên tục.</li>
<li><code>ScheduledBackup</code>: lịch chụp nền. Lịch này có <strong>sáu</strong> trường, trường đầu là giây. CronJob của Kubernetes chỉ có năm. Chép nhầm lịch năm trường sang là chạy sai giờ.</li>
</ul>
<p>Khôi phục <strong>không đè</strong> lên cụm đang chạy mà dựng một cụm mới từ kho, <code>cnpg/recovery.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: postgresql.cnpg.io/v1
kind: Cluster
metadata:
  name: labflow-db-restore
  namespace: bai-5-3
spec:
  instances: 1
  imageName: ghcr.io/cloudnative-pg/postgresql:17
  storage:
    size: 1Gi
  bootstrap:
    recovery:
      source: labflow-db
      recoveryTarget:
        targetTime: "2026-12-08 09:00:00+07"
  externalClusters:
    - name: labflow-db
      plugin:
        name: barman-cloud.cloudnative-pg.io
        parameters:
          barmanObjectName: labflow-store
          serverName: labflow-db</code></pre>
<p><code>targetTime</code> là thời điểm ngay trước tai nạn, ghi kèm múi giờ. Cụm mới chạy cạnh cụm cũ, bạn kiểm dữ liệu rồi mới trỏ ứng dụng sang. Đừng cho cụm khôi phục thử ghi WAL vào đúng chỗ của cụm thật. cuongthai.com từng dùng khoá R2 thật khi chạy test ở máy cá nhân (10/10/2026) và rác test nằm trên bucket production: môi trường diễn tập cần khoá và chỗ cất riêng.</p>
<div class="callout warn"><p><strong>Hai tệp này không chạy trong bài</strong> (cần cụm, operator, plugin và kho object thật). Chương trình 01 chỉ đọc kiểm cú pháp YAML. Tên trường có thể đổi giữa các phiên bản: trước khi dùng, đối chiếu với tài liệu của đúng phiên bản bạn cài.</p></div>

<h3>9. Dịch vụ quản lý: CSDL ở ngoài cụm</h3>
<p>Nhà cung cấp lo máy, ổ, vá lỗi hệ điều hành, sao lưu tự động và (nếu bật) dự phòng. Bạn trả tiền theo cấu hình, và chịu giới hạn của họ: thường không có quyền superuser đầy đủ, không phải extension nào cũng cài được. RDS đã học kỹ ở <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-1-rds">Cloud AWS 6.1</a> và <a href="/courses/cloud-aws/learn?lessonSlug=aws-6-2-van-hanh-rds">6.2</a>. Việc của Kubernetes chỉ còn là cho Pod tìm tới nó. Một cách là Service kiểu <code>ExternalName</code> (một bí danh DNS), <code>cnpg/managed.yaml</code> (đặt chung thư mục để so sánh, không cần operator):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-db-managed
  namespace: bai-5-3
spec:
  type: ExternalName
  externalName: labflow.db.example.com</code></pre>
<p>Ứng dụng nối tới <code>labflow-db-managed</code>, chuỗi kết nối để trong Secret. Lưu ý: ExternalName chỉ trả về bí danh, không chuyển tiếp lưu lượng. Chứng chỉ TLS được cấp cho tên của nhà cung cấp, nên nếu bạn bật kiểm tên máy chủ (<code>sslmode=verify-full</code>) thì hãy dùng thẳng tên đó thay vì bí danh.</p>
<div class="callout ok"><p><strong>“Quản lý” không có nghĩa là “khỏi lo”.</strong> Bạn vẫn phải: chọn thời gian giữ sao lưu, bật chống xoá, diễn tập khôi phục, theo dõi dung lượng và số kết nối, và biết dữ liệu có được phép đặt ở vùng đó không.</p></div>

<h3>10. Vậy có nên không</h3>
<p>Chương trình sau ghi lại <em>quy tắc ngón tay cái của bài này</em> thành mã. Nó không phải chuẩn của ai cả. Hãy sửa một dự án rồi chạy lại, và cãi lại quy tắc nếu bạn có lý do. Ràng buộc không được dùng cloud loại hẳn managed, nên khách hàng on-premise không nhận gợi ý so giá:</p>
<pre><code class="language-javascript">// A rule of thumb for this lesson, NOT a Kubernetes or industry rule
const projects = [
  { ten: 'Đồ án SWP391 (demo)', choPhepNgung: 'vài giờ', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: false, duocDungCloud: true },
  { ten: 'Web nhỏ 1 VPS + Compose (giả định)', choPhepNgung: 'vài giờ', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: false, duocDungCloud: true },
  { ten: 'Công ty đã chạy K8s, có đội nền tảng', choPhepNgung: 'vài phút', coNguoiTruc: true, daDienTapKhoiPhuc: true, coK8s: true, duocDungCloud: true },
  { ten: 'Khách hàng bắt chạy tại chỗ (on-premise)', choPhepNgung: 'vài phút', coNguoiTruc: true, daDienTapKhoiPhuc: true, coK8s: true, duocDungCloud: false },
  { ten: 'Nhóm nhỏ có K8s, không ai rành Postgres', choPhepNgung: 'vài phút', coNguoiTruc: false, daDienTapKhoiPhuc: false, coK8s: true, duocDungCloud: true },
];

function advise(p) {
  const canNhanBan = p.choPhepNgung === 'vài phút';
  const doiDuSuc = p.coNguoiTruc &amp;&amp; p.daDienTapKhoiPhuc;
  if (!p.coK8s &amp;&amp; !canNhanBan) {
    return &#96;Giữ cách đơn giản: một Postgres (Compose/VPS)&#36;{p.duocDungCloud ? ' hoặc managed' : ''}; lo sao lưu trước&#96;;
  }
  if (p.duocDungCloud &amp;&amp; !doiDuSuc) return 'Dịch vụ quản lý (managed)';
  if (p.coK8s &amp;&amp; doiDuSuc) {
    return &#96;Operator trên Kubernetes là lựa chọn hợp lý&#36;{p.duocDungCloud ? ' (managed vẫn nên so giá)' : ''}&#96;;
  }
  if (p.duocDungCloud &amp;&amp; doiDuSuc &amp;&amp; !p.coK8s) return 'Dịch vụ quản lý (managed)';
  if (doiDuSuc) return 'Không dùng cloud, chưa có K8s: tự vận hành Postgres có nhân bản trên máy riêng';
  return 'Chưa đủ người vận hành: bổ sung năng lực trước khi nhận dữ liệu thật';
}

console.log('Quy tắc ngón tay cái của bài này (không phải chuẩn của Kubernetes)&#92;n');
for (const p of projects) console.log(&#96;&#36;{p.ten}&#92;n  -&gt; &#36;{advise(p)}&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-3-postgres/06-chon.mjs</code></pre>
<div class="out">Quy tắc ngón tay cái của bài này (không phải chuẩn của Kubernetes)

Đồ án SWP391 (demo)
  -&gt; Giữ cách đơn giản: một Postgres (Compose/VPS) hoặc managed; lo sao lưu trước
Web nhỏ 1 VPS + Compose (giả định)
  -&gt; Giữ cách đơn giản: một Postgres (Compose/VPS) hoặc managed; lo sao lưu trước
Công ty đã chạy K8s, có đội nền tảng
  -&gt; Operator trên Kubernetes là lựa chọn hợp lý (managed vẫn nên so giá)
Khách hàng bắt chạy tại chỗ (on-premise)
  -&gt; Operator trên Kubernetes là lựa chọn hợp lý
Nhóm nhỏ có K8s, không ai rành Postgres
  -&gt; Dịch vụ quản lý (managed)</div>
<p>Trước khi đặt CSDL thật vào cụm, trả lời được cả năm câu này:</p>
<ol>
<li>Mất bao nhiêu phút dữ liệu thì chấp nhận được (RPO), ngừng bao lâu thì chấp nhận được (RTO)?</li>
<li>Bản sao lưu nằm ở đâu, có ở ngoài cụm không?</li>
<li>Lần cuối khôi phục thử là ngày nào, mất bao lâu?</li>
<li>Ai trực khi 2 giờ sáng primary chết, và người đó đọc được <code>pg_stat_replication</code> không?</li>
<li>Ổ của cụm nhanh và bền tới đâu, StorageClass có cho nới dung lượng không?</li>
</ol>

<h3>11. Góc kẻ xấu và những sự cố gần nhà</h3>
<ul>
<li><strong>Mở CSDL ra Internet.</strong> Đổi Service thành <code>NodePort</code> hay <code>LoadBalancer</code> “cho tiện nối từ máy nhà” là mời máy quét mật khẩu. Phòng: giữ <code>ClusterIP</code> hoặc headless, cần vào thì <code>kubectl port-forward</code>.</li>
<li><strong>Trong cụm không có tường sẵn.</strong> Mặc định mọi Pod nối được tới cổng 5432. Chặn bằng NetworkPolicy ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>.</li>
<li><strong>Bản sao lưu là bản sao của toàn bộ dữ liệu.</strong> Kẻ trộm không cần đụng CSDL nếu đọc được kho sao lưu. Phòng: kho riêng tư, mã hoá, khoá của Job không được xoá bản cũ.</li>
<li><strong>Đọc được Secret là đọc được CSDL.</strong> Giới hạn quyền bằng RBAC, <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>.</li>
</ul>
<table><thead><tr><th>Sự cố thật của cuongthai.com</th><th>Kubernetes giúp gì</th><th>Không giúp gì</th></tr></thead><tbody>
<tr><td>18/08/2026: deploy chết vì <code>no space left on device</code></td><td>PVC riêng tách chỗ chứa CSDL khỏi cache build (nếu StorageClass thật sự giới hạn dung lượng)</td><td>PVC đầy thì Postgres vẫn dừng; <code>local-path</code> của kind không chặn theo con số bạn xin</td></tr>
<tr><td>03/07/2026: schema CSDL đi sau ảnh mới</td><td>Migration thành một Job chạy một lần, có thứ tự</td><td>Hai pipeline cùng đẩy vẫn đua nhau</td></tr>
</tbody></table>

<h3>12. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">ghi sổ</span><span class="lz-d">Giữ StatefulSet, CronJob, Secret, và cả đối tượng Cluster của CNPG. Dữ liệu bảng KHÔNG nằm trong etcd.</span></div>
<div class="lz-step"><span class="lz-k">Controller</span><span class="lz-t">điều hoà</span><span class="lz-d">Controller manager lo StatefulSet và CronJob. Operator là một controller nữa, chạy như một Pod.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler</span><span class="lz-t">chọn node</span><span class="lz-d">Dựa vào requests và chỗ gắn được ổ.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">chạy, hỏi, dừng</span><span class="lz-d">Mount ổ, chạy pg_isready, gửi tín hiệu tắt.</span></div>
<div class="lz-step"><span class="lz-k">CoreDNS + kube-proxy</span><span class="lz-t">đường đi</span><span class="lz-d">DNS trả tên; Service -rw có IP ảo được kube-proxy chuyển tới primary.</span></div>
</div>

<h3>13. Chạy thử từng bước trên cụm kind</h3>
<p><strong>Bước 1 — một Postgres và dữ liệu.</strong> Tạo namespace và Secret trước:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-3-postgres/k8s/namespace.yaml
kubectl -n bai-5-3 create secret generic labflow-pg --from-literal=password=chi-de-hoc
kubectl apply -k chay/k8s-5-3-postgres/k8s
kubectl -n bai-5-3 rollout status statefulset/labflow-pg
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial PRIMARY KEY, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>labflow-pg-0</code> đạt READY 1/1, PVC <code>data-labflow-pg-0</code> ở trạng thái <code>Bound</code>, lệnh cuối báo chèn 100 dòng. <strong>Đạt khi:</strong> <code>SELECT count(*) FROM booking</code> trả 100.</p></div>
<p><strong>Bước 2 — xoá Pod, đọc log tắt.</strong> Mở hai cửa sổ terminal; chạy lệnh theo dõi log trước:</p>
<pre><code class="language-bash">kubectl -n bai-5-3 logs -f labflow-pg-0                 # cửa sổ 1
kubectl -n bai-5-3 delete pod labflow-pg-0              # cửa sổ 2
kubectl -n bai-5-3 wait --for=condition=Ready pod/labflow-pg-0
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cửa sổ 1 có dòng chứa <code>fast shutdown request</code>, rồi <code>database system is shut down</code>. Nếu lệnh <code>wait</code> báo chưa tìm thấy Pod, chạy lại. <strong>Đạt khi:</strong> Pod mới cùng tên và vẫn đếm ra 100.</p></div>
<p><strong>Bước 3 — sao lưu ngay, rồi diễn tập khôi phục.</strong> Không đợi tới 2 giờ sáng: tạo một Job từ CronJob. Tệp <code>extra/restore-job.yaml</code> khôi phục bản mới nhất vào một database <em>mới</em>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-pg-restore-drill
  namespace: bai-5-3
spec:
  backoffLimit: 0
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: restore
          image: postgres:17
          env:
            - name: PGHOST
              value: labflow-pg
            - name: PGUSER
              value: labflow
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-pg
                  key: password
          command: ["sh", "-c"]
          args:
            - |
              set -eu
              f=$(ls -1 /backup/*.dump | sort | tail -n 1)
              echo "restore $f"
              createdb labflow_restore
              pg_restore --exit-on-error -d labflow_restore "$f"
              psql -d labflow_restore -c "SELECT count(*) FROM booking"
          volumeMounts:
            - name: backup
              mountPath: /backup
              readOnly: true
      volumes:
        - name: backup
          persistentVolumeClaim:
            claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">kubectl -n bai-5-3 create job sao-luu-tay --from=cronjob/labflow-pg-dump
kubectl -n bai-5-3 wait --for=condition=complete job/sao-luu-tay --timeout=120s
kubectl -n bai-5-3 logs job/sao-luu-tay
kubectl -n bai-5-3 exec labflow-pg-0 -- psql -U labflow -d labflow -c "DELETE FROM booking;"
kubectl apply -f chay/k8s-5-3-postgres/extra/restore-job.yaml
kubectl -n bai-5-3 wait --for=condition=complete job/labflow-pg-restore-drill --timeout=120s
kubectl -n bai-5-3 logs job/labflow-pg-restore-drill</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> log Job sao lưu kết thúc bằng dòng <code>OK labflow-…dump</code>; log diễn tập có tên tệp được khôi phục và số đếm. Chạy diễn tập lần hai thì phải xoá Job cũ và database <code>labflow_restore</code> trước. <strong>Đạt khi:</strong> bản khôi phục đếm ra 100 dù bảng gốc đã bị xoá sạch.</p></div>
<p><strong>Diễn tập này chứng minh ít hơn bạn tưởng.</strong> Nó khôi phục vào <em>chính máy chủ cũ</em>, nơi role <code>labflow</code> vẫn còn, nên không lộ ra việc thiếu role. Diễn tập thật phải dùng một máy chủ Postgres <strong>riêng, trống</strong>: nạp globals trước, rồi tạo database, rồi nạp dump. Khung lệnh (chưa chạy trong bài; thay tên máy và tên tệp, đăng nhập bằng superuser của máy chủ mới):</p>
<pre><code class="language-bash">export PGHOST=may-chu-moi PGUSER=postgres          # máy chủ trống, KHÔNG phải máy chủ cũ
psql -v ON_ERROR_STOP=1 -d postgres -f labflow-GIO.globals.sql
createdb -O labflow labflow
pg_restore --exit-on-error -d labflow labflow-GIO.dump
psql -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<p>Nếu máy chủ mới đã có sẵn một role trùng tên, lệnh nạp globals sẽ dừng ở lỗi <code>already exists</code>: đọc tệp và xử lý từng role, đừng bỏ qua cả loạt lỗi.</p>
<p><strong>Bước 4 (tuỳ chọn) — operator.</strong> Vào cloudnative-pg.io, mở trang Installation, chép đúng lệnh cài của phiên bản ổn định mới nhất và chạy trên cụm kind của bạn (bài không chép số phiên bản vì nó đổi thường xuyên). Sau đó:</p>
<pre><code class="language-bash">kubectl -n cnpg-system rollout status deployment/cnpg-controller-manager
kubectl apply -f chay/k8s-5-3-postgres/cnpg/cluster.yaml
kubectl -n bai-5-3 get cluster labflow-db -w                     # Ctrl+C khi đủ 3 instance
kubectl -n bai-5-3 get pods -L cnpg.io/instanceRole
kubectl -n bai-5-3 get services
kubectl -n bai-5-3 delete pod labflow-db-1
kubectl -n bai-5-3 get pods -L cnpg.io/instanceRole -w</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ba Pod Running, đúng một Pod mang vai trò <code>primary</code>; có ba Service đuôi <code>-rw</code>, <code>-ro</code>, <code>-r</code>. Sau khi xoá, ghi lại Pod nào là primary: operator tự xử lý, bạn không gõ thêm gì. Nếu primary lúc đầu không phải <code>labflow-db-1</code> thì xoá đúng Pod primary. <strong>Đạt khi:</strong> cụm trở lại ba Pod sẵn sàng với đúng một primary. Trên kind một node, đây chỉ là thử mất một Pod, không phải mất node.</p></div>
<p><strong>Dọn dẹp</strong> (mất sạch dữ liệu của bài). Xoá namespace là xoá luôn mọi thứ trong đó, kể cả đối tượng <code>Cluster</code> nếu bạn đã làm Bước 4. Làm việc này khi operator còn đang chạy; muốn gỡ cả operator thì gỡ sau, theo tài liệu của nó:</p>
<pre><code class="language-bash">kubectl delete namespace bai-5-3</code></pre>

<h3>14. Ở công ty làm thế nào</h3>
<ul>
<li>Câu đầu tiên thường là “công ty hoặc khách hàng đã có CSDL quản lý chưa?”. Có thì ứng dụng trong cụm chỉ nối ra.</li>
<li>CSDL trong cụm thường do đội nền tảng quản, bằng operator, manifest nằm trong Git và được review. Thay đổi vào production đi qua CI hoặc GitOps, không <code>kubectl apply</code> tay.</li>
<li>dev, staging, prod tách namespace hoặc tách cụm. Dev chỉ đọc production; quyền xoá PVC và Cluster giữ rất hẹp.</li>
<li>Có cảnh báo cho: Job sao lưu lỗi, <em>lâu quá chưa có</em> bản sao lưu thành công, WAL không đẩy được ra kho, ổ sắp đầy, replica tụt xa.</li>
<li>Diễn tập khôi phục theo lịch, ghi lại thời gian thật. Runbook (sổ tay xử lý sự cố) ghi ai quyết định chuyển bản chính và ai trỏ ứng dụng sang cụm khôi phục.</li>
<li>Trước khi nâng cụm Kubernetes (mỗi bản minor được vá khoảng một năm): kiểm operator hỗ trợ bản mới, có sao lưu mới, và thử trên staging. Drain node (rút hết Pod khỏi một máy) có CSDL học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</li>
<li>Tiền ổ, kho sao lưu và băng thông được theo dõi theo namespace.</li>
</ul>

<h3>15. Với cuongthai.com: một VPS thì làm thế nào</h3>
<p>cuongthai.com chạy PostgreSQL và Redis bằng Docker Compose trên một VPS 6 GB RAM. Chuyển CSDL đó lên một cụm một node không làm nó an toàn hơn: vẫn một máy, một ổ, và thêm một lớp phải hiểu. Việc đáng làm không cần Kubernetes: dump theo lịch, chép ra khỏi máy, khôi phục thử, cảnh báo khi ổ sắp đầy. Cách làm đã dạy ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">Deploy VPS 10.7</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a>.</p>
<div class="note-ct">Đáng nghĩ tới operator khi đồng thời đúng: bạn đã chạy Kubernetes nhiều node vì lý do khác, yêu cầu ngừng ít hơn mức một máy cho được, và có người vận hành được PostgreSQL. Nếu chỉ thiếu điều thứ ba, dịch vụ quản lý thường hợp hơn. Trong dự án xuyên suốt, LabFlow trên kind dùng StatefulSet một thành viên cộng sao lưu; bạn làm mốc đó ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">lab 5.5</a>.</div>
<p><strong>Nếu thầy hỏi ở đồ án SWP391 “sao không chạy CSDL ba bản”?</strong> Trả lời thật: demo không cần chịu lỗi, nhóm ưu tiên có sao lưu và khôi phục được. Đó là một quyết định có lý do, không phải thiếu sót.</p>

<h3>16. Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/fresher — Có PVC rồi, còn cần sao lưu không?</h4>
<p><strong>Trả lời mẫu:</strong> “Cần. PVC giữ dữ liệu khi Pod chết, nhưng xoá nhầm bảng hay mất ổ thì PVC không cứu.” <strong>Đào sâu:</strong> vì sao replica cũng không đủ? Vì nó chép cả lệnh xoá. <strong>Lỗi hay gặp:</strong> coi ảnh chụp ổ chưa từng khôi phục thử là sao lưu.</p>
<h4>1–2 năm — StatefulSet 3 replicas có phải CSDL chịu lỗi không?</h4>
<p><strong>Trả lời mẫu:</strong> “Không. Nó chỉ cho ba danh tính và ba ổ. Nhân bản và chuyển bản chính do phần mềm CSDL cộng công cụ như operator lo.” <strong>Đào sâu:</strong> vì sao Kubernetes không tự làm? Nó không hiểu bên trong Postgres, ví dụ bản nào nhận nhiều WAL nhất. <strong>Lỗi hay gặp:</strong> “Service sẽ đồng bộ dữ liệu”.</p>
<h4>1–2 năm — Job sao lưu xanh mỗi đêm, bạn yên tâm chưa?</h4>
<p><strong>Trả lời mẫu:</strong> “Chưa. Tôi kiểm script có dừng khi lỗi không, bản nằm ngoài cụm không, và định kỳ khôi phục vào chỗ mới rồi đối chiếu.” <strong>Đào sâu:</strong> làm sao biết Job đã ngừng chạy cả tuần? Cảnh báo theo tuổi của bản thành công gần nhất, không chỉ theo Job lỗi. <strong>Lỗi hay gặp:</strong> chỉ nhìn dung lượng tệp.</p>
<h4>3+ năm — Bạn chọn operator hay managed cho một hệ thống mới?</h4>
<p><strong>Trả lời mẫu:</strong> “Hỏi RPO, RTO, yêu cầu nơi đặt dữ liệu, extension cần dùng, người trực và chi phí. Được dùng cloud và đội ít người thì managed. Bắt buộc tại chỗ hoặc cần tuỳ biến sâu, có đội nền tảng thì operator.” <strong>Đào sâu:</strong> chuyển bản chính tự động có mất dữ liệu không? Có thể, nếu nhân bản bất đồng bộ; đồng bộ thì đổi lấy độ trễ mỗi lần commit. <strong>Lỗi hay gặp:</strong> so tiền máy mà quên tiền người vận hành.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chép <code>extra/hong.yaml</code> thành tệp mới <em>trong</em> thư mục <code>extra/</code>, sửa dần cho tới khi <code>01-doc-yaml.mjs extra/ten-tep-cua-ban.yaml</code> báo ĐẠT cả bảy dòng (lấy <code>k8s/postgres.yaml</code> làm mẫu, nhưng đừng chép nguyên).</li>
<li>Trong <code>extra/backup-6h.yaml</code> đổi <code>schedule</code> thành <code>"0 */4 * * *"</code>, đoán số liệu rồi chạy <code>node chay/k8s-5-3-postgres/04-rpo.mjs chay/k8s-5-3-postgres/extra/backup-6h.yaml</code>.</li>
<li>Trên kind, làm Bước 1 và Bước 3 của mục 13.</li>
<li>Viết ba dòng cho đề tài của bạn: RPO, RTO, và nơi đặt CSDL kèm lý do. Sửa một mục trong <code>06-chon.mjs</code> theo đề tài đó và chạy.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in bảy dòng ĐẠT; bước 2 in “chạy lúc 00:00, 04:00, 08:00, 12:00, 16:00, 20:00”; bước 3 bản khôi phục đếm ra 100 sau khi đã xoá bảng gốc; bước 4 giải thích được vì sao chương trình đưa ra lời khuyên đó, hoặc vì sao bạn không đồng ý.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Operator (người vận hành tự động)</span><span class="v">Controller mang kiến thức vận hành một phần mềm cụ thể.</span></div>
<div class="kv"><span class="k">CRD (định nghĩa tài nguyên tự tạo)</span><span class="v">Dạy API server một loại đối tượng mới.</span></div>
<div class="kv"><span class="k">Managed service (dịch vụ quản lý)</span><span class="v">Nhà cung cấp chạy và bảo trì CSDL hộ bạn.</span></div>
<div class="kv"><span class="k">Failover (chuyển bản chính khi hỏng)</span><span class="v">Nâng một replica thành primary.</span></div>
<div class="kv"><span class="k">RPO (mức dữ liệu chấp nhận mất)</span><span class="v">Khoảng thời gian dữ liệu có thể mất.</span></div>
<div class="kv"><span class="k">RTO (thời gian chấp nhận ngừng)</span><span class="v">Từ lúc hỏng tới lúc chạy lại.</span></div>
<div class="kv"><span class="k">WAL archiving (lưu trữ nhật ký)</span><span class="v">Chép WAL ra nơi khác để khôi phục tới thời điểm.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thử vào chỗ mới rồi đối chiếu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Một StatefulSet một thành viên chạy được Postgres, nhưng không có chịu lỗi.</li>
<li>Tăng <code>replicas</code> không tạo nhân bản; nó tạo thêm những CSDL rỗng độc lập.</li>
<li>PVC, replica và sao lưu chống ba loại hỏng khác nhau; bản sao lưu phải nằm ngoài cụm.</li>
<li>Chỉ cú khôi phục thật mới chứng minh bản sao lưu dùng được.</li>
<li>Operator tự động hoá nhân bản, chuyển bản chính và đẩy WAL, nhưng bạn vẫn phải hiểu và giám sát nó.</li>
<li>Được dùng cloud mà không có người vận hành PostgreSQL thì dịch vụ quản lý thường là lựa chọn an toàn hơn.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets — tài liệu chính thức</span><span class="lc-sub">Danh tính, ổ riêng và những gì StatefulSet không làm hộ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">schedule, timeZone, concurrencyPolicy cho Job sao lưu.</span></span>
</a>
<a class="link-card" href="https://cloudnative-pg.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">CloudNativePG</span><span class="lc-sub">Trang gốc của operator: cài đặt, kiến trúc, sao lưu, khôi phục.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu PostgreSQL</span><span class="lc-sub">Đọc phần Server Administration: tắt máy chủ, sao lưu và khôi phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.4 — Backups with Velero|||5.4 — Sao lưu bằng Velero",
      slug: "k8s-5-4-sao-luu",
      type: "LESSON",
      isFreePreview: true,
      description: "Sao lưu tài nguyên và volume bằng Velero trên kind, diễn tập khôi phục, và những chỗ bản sao báo xanh mà không cứu được dữ liệu.",
      content: `${SL('k8s-05-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.4 · Backups with Velero</span>
<h2>A green backup that restores an empty disk is still data loss</h2>
<p class="lead">Someone deletes a whole namespace: how do you get it back? After this lesson you can install Velero on a kind cluster, back up both resources and the data inside volumes (disks attached to Pods), restore into a drill namespace, and name the places where Velero will <em>not</em> save you.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — the only proof is a restore</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7 — off the machine, 3-2-1</a>: a backup only counts once you have restored it, and it must live outside the machine holding the original. <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a> backed up single volumes. We do not reteach that; we do it for a <em>whole namespace</em> on Kubernetes.</p></div>
<p>You need Node 22 or newer, <code>npm install js-yaml@4</code>, <code>kubectl</code>, and the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Background: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">PV/PVC (5.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">Postgres, RPO/RTO (5.3)</a>. The lesson follows the Velero v1.19 documentation.</p>
<p>The lesson's file tree. Run every command from the folder that contains <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-4-sao-luu/
  k8s/     namespace.yaml  files.yaml  postgres.yaml  kustomization.yaml
  velero/  location.yaml  backup.yaml  schedule.yaml  restore.yaml
  extra/   hong.yaml
  lib.mjs  01-doc-yaml.mjs … 07-trong-ban-sao.mjs</code></pre>

<h3>1. What you can lose, and what Velero brings back</h3>
<p><strong>Analogy:</strong> one branch of your restaurant chain burns down. To reopen you need two different things. First the <em>paperwork</em>: kitchen layout, staff contracts, the menu. Second <em>what was in the cupboard</em>: the tab book, cash, ingredients. With paperwork but an empty cupboard you can reopen, but you have forgotten every regular.</p>
<p>On Kubernetes the paperwork is the <strong>resources</strong> (Deployment, Service, ConfigMap, Secret, PVC…) held by the API server. The cupboard is the <strong>data inside volumes</strong>. <strong>Velero</strong> is an open-source tool that runs in the cluster, backs up both and stores them in <strong>object storage</strong> (a file store over the network, S3 style).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Manifests in Git</span><span class="lz-v">What you wrote. Nothing created by hand, no data.</span></div>
<div class="lz-layer"><span class="lz-k">etcd snapshot</span><span class="lz-v">Every object of the whole cluster (etcd is the cluster's state store). No volume data. Usually not possible on managed services because you cannot reach etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Velero</span><span class="lz-v">Objects read through the API server, filtered by namespace or label, plus volume data if you configure it correctly.</span></div>
<div class="lz-layer"><span class="lz-k">The database's own tools</span><span class="lz-v">pg_dump, WAL, an operator (lesson 5.3): they understand the inside of the database. Velero cannot replace them.</span></div>
</div>
<p>The four layers complement each other. An etcd snapshot uses <code>etcdctl snapshot save</code> and is restored with <code>etcdutl snapshot restore</code>; that is the cluster administrator's job.</p>

<h3>2. Where Velero lives and how it works</h3>
<p>Velero has four pieces. The <code>velero</code> <strong>CLI</strong> on your machine only creates objects. <strong>CRDs</strong> (custom object types) such as <code>Backup</code>, <code>Restore</code>, <code>Schedule</code>, <code>BackupStorageLocation</code>. The <strong>Velero server</strong>, a Pod running the controllers that process those objects. The <strong>node-agent</strong>, a DaemonSet (one Pod per node) that reads files in volumes; it exists only if you enable it.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create a Backup object</span><span class="lz-d">CLI or kubectl sends it to the API server; the object lives in etcd.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">The controller reads and asks</span><span class="lz-d">The Velero server lists matching resources through the API server.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Run hooks, copy volumes</span><span class="lz-d">Preparation commands run in Pods; node-agent copies files (or a snapshot is taken).</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Upload</span><span class="lz-d">A compressed file of resources plus the volume data land in object storage.</span></div>
<div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Record the result</span><span class="lz-d">Phase Completed, PartiallyFailed or Failed.</span></div>
</div>
<p>One important point from the docs: <strong>object storage is the source of truth</strong>. Velero syncs periodically: if the bucket holds a backup that the cluster has no object for, it creates the object. So a <em>brand-new</em> cluster pointed at the old bucket can still see and restore the backups.</p>
<p>The destination is declared by a <code>BackupStorageLocation</code> (BSL). <code>velero install</code> creates it; read this file to understand it:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: BackupStorageLocation
metadata:
  name: default
  namespace: velero
spec:
  provider: aws
  objectStorage:
    bucket: velero
  config:
    region: minio
    s3ForcePathStyle: "true"
    s3Url: http://minio.velero.svc:9000
  accessMode: ReadWrite</code></pre>
<p><code>accessMode</code> has two values: <code>ReadWrite</code> (default) and <code>ReadOnly</code>. <code>minio.velero.svc</code> is an in-cluster DNS name (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a>). MinIO is a storage server that speaks the S3 protocol, used here for learning.</p>

<h3>3. The test application: a tiny LabFlow</h3>
<p>Two parts hold data. A service that keeps equipment borrowing slips (<code>k8s/files.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  namespace: bai-5-4
data:
  MAX_BORROW_DAYS: "7"
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: bai-5-4
  labels:
    app: labflow-files
  annotations:
    volumeType: local
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: bai-5-4
  labels:
    app: labflow-files
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: uploads
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<p>And a single-member Postgres (<code>k8s/postgres.yaml</code>). Unlike lesson 5.3 it has an extra <code>dump</code> disk and some annotations (notes attached to an object for other tools to read):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: bai-5-4
  labels:
    app: labflow-pg
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - name: pg
      port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-4
  labels:
    app: labflow-pg
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
      annotations:
        backup.velero.io/backup-volumes: dump
        pre.hook.backup.velero.io/container: postgres
        pre.hook.backup.velero.io/command: '["/bin/sh", "-c", "pg_dump -U labflow -d labflow -Fc -f /dump/labflow.dump.tmp &amp;&amp; mv /dump/labflow.dump.tmp /dump/labflow.dump"]'
        pre.hook.backup.velero.io/on-error: Fail
        pre.hook.backup.velero.io/timeout: 120s
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: dump
              mountPath: /dump
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
        annotations:
          volumeType: local
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi
    - metadata:
        name: dump
        annotations:
          volumeType: local
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>The rest is <code>k8s/namespace.yaml</code>, <code>k8s/kustomization.yaml</code> and four Velero objects. The four Velero files are printed along the way in sections 2, 4, 7 and 8; once you have them all, the end of section 8 has a program that lists every object. Here is the shared file loader (<code>lib.mjs</code>):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-4</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - files.yaml
  - postgres.yaml</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const here = (f) =&gt; new URL(f, import.meta.url);
export const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here(f), 'utf8')).filter(Boolean);
export const APP_FILES = ['k8s/namespace.yaml', 'k8s/files.yaml', 'k8s/postgres.yaml'];

// Pod templates plus the claims they use. Claim names of a StatefulSet: &lt;template&gt;-&lt;sts&gt;-&lt;ordinal&gt;
export function workloads(docs) {
  const claims = new Map(docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim').map((d) =&gt; [d.metadata.name, d]));
  return docs.filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)).map((w) =&gt; {
    const volumes = (w.spec.template.spec.volumes ?? []).map((v) =&gt; {
      const claim = v.persistentVolumeClaim ? claims.get(v.persistentVolumeClaim.claimName) : null;
      return { ...v, claim, claimName: v.persistentVolumeClaim?.claimName };
    });
    for (const t of w.spec.volumeClaimTemplates ?? []) {
      volumes.push({ name: t.metadata.name, claim: t, claimName: &#96;&#36;{t.metadata.name}-&#36;{w.metadata.name}-0&#96; });
    }
    return { w, volumes, annotations: w.spec.template.metadata.annotations ?? {} };
  });
}</code></pre>

<h3>4. Backing up resources: what goes in, what stays out</h3>
<p>A minimal <code>Backup</code> object (<code>velero/backup.yaml</code>). <code>ttl</code> (time to live: how long it is kept) defaults to 30 days; here it is 72 hours:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Backup
metadata:
  name: labflow-tay
  namespace: velero
spec:
  includedNamespaces:
    - bai-5-4
  snapshotVolumes: false
  ttl: 72h0m0s</code></pre>
<p>You filter with <code>--include-namespaces</code> (default <code>*</code>, all) and <code>--selector</code> (by label, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>). <strong>Cluster-scoped</strong> objects (in no namespace) follow <code>--include-cluster-resources</code>. Left unset: backing up all namespaces takes them, filtering namespaces does not. Exception: a PV bound to a selected PVC still comes along. To exclude one object for good, label it <code>velero.io/exclude-from-backup=true</code>.</p>
<pre><code class="language-javascript">import { load, APP_FILES, workloads } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/');
const args = process.argv.slice(2);
const opt = (name) =&gt; args.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.slice(name.length + 3);
const [backup] = load('velero/backup.yaml');
const selector = opt('selector')?.split('=');                    // only key=value here
const clusterFlag = opt('include-cluster-resources');            // 'true' | 'false' | undefined (auto)

// A small cluster: objects from the lesson's YAML, their children, and a few bystanders
const docs = APP_FILES.flatMap(load);
const ns = 'bai-5-4';
const objects = docs.map((d) =&gt; ({ kind: d.kind, name: d.metadata.name, ns: d.metadata.namespace, labels: d.metadata.labels ?? {} }));
for (const { w, volumes } of workloads(docs)) {
  const labels = w.spec.template.metadata.labels;
  objects.push({ kind: 'Pod', name: &#96;&#36;{w.metadata.name}-…&#96;, ns, labels });
  for (const v of volumes.filter((x) =&gt; x.claim)) {
    if (w.kind === 'StatefulSet') objects.push({ kind: 'PersistentVolumeClaim', name: v.claimName, ns, labels });
    objects.push({ kind: 'PersistentVolume', name: &#96;pv của &#36;{v.claimName}&#96;, labels: {}, boundTo: v.claimName });
  }
}
objects.push({ kind: 'Secret', name: 'labflow-pg', ns, labels: {} });          // created by hand, no labels
objects.push({ kind: 'Deployment', name: 'web-khac', ns: 'nhom-khac', labels: {} });
objects.push({ kind: 'ClusterRole', name: 'xem-tat-ca', labels: {} });

const matches = (o) =&gt; !selector || o.labels[selector[0]] === selector[1];
const included = [];
for (const o of objects.filter((x) =&gt; x.ns)) {
  if (backup.spec.includedNamespaces.includes(o.ns) &amp;&amp; matches(o) &amp;&amp; o.labels['velero.io/exclude-from-backup'] !== 'true') included.push(o);
}
for (const o of objects.filter((x) =&gt; !x.ns)) {
  if (o.kind === 'Namespace') { if (backup.spec.includedNamespaces.includes(o.name)) included.push(o); continue; }
  const linked = o.boundTo &amp;&amp; included.some((p) =&gt; p.kind === 'PersistentVolumeClaim' &amp;&amp; p.name === o.boundTo);
  if (clusterFlag === 'true' &amp;&amp; matches(o)) included.push(o);
  else if (clusterFlag !== 'false' &amp;&amp; linked) included.push(o);
}

console.log(&#96;namespace chọn: &#36;{backup.spec.includedNamespaces}; selector: &#36;{selector?.join('=') ?? '(không)'}; include-cluster-resources: &#36;{clusterFlag ?? '(để trống = tự quyết)'}&#92;n&#96;);
for (const o of objects) console.log(&#96;&#36;{included.includes(o) ? 'SAO ' : ' -- '} &#36;{o.kind.padEnd(22)} &#36;{o.ns ? &#96;&#36;{o.ns}/&#96; : '(cấp cụm) '}&#36;{o.name}&#96;);
console.log(&#96;&#92;n&#36;{included.length}/&#36;{objects.length} đối tượng vào bản sao lưu&#96;);</code></pre>
<p>The program prints in Vietnamese: <code>SAO</code> means "backed up", <code>--</code> means left out.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/02-chon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/
namespace chọn: bai-5-4; selector: (không); include-cluster-resources: (để trống = tự quyết)

SAO  Namespace              (cấp cụm) bai-5-4
SAO  ConfigMap              bai-5-4/labflow-config
SAO  PersistentVolumeClaim  bai-5-4/labflow-uploads
SAO  Deployment             bai-5-4/labflow-files
SAO  Service                bai-5-4/labflow-pg
SAO  StatefulSet            bai-5-4/labflow-pg
SAO  Pod                    bai-5-4/labflow-files-…
SAO  PersistentVolume       (cấp cụm) pv của labflow-uploads
SAO  Pod                    bai-5-4/labflow-pg-…
SAO  PersistentVolumeClaim  bai-5-4/data-labflow-pg-0
SAO  PersistentVolume       (cấp cụm) pv của data-labflow-pg-0
SAO  PersistentVolumeClaim  bai-5-4/dump-labflow-pg-0
SAO  PersistentVolume       (cấp cụm) pv của dump-labflow-pg-0
SAO  Secret                 bai-5-4/labflow-pg
 --  Deployment             nhom-khac/web-khac
 --  ClusterRole            (cấp cụm) xem-tat-ca

14/16 đối tượng vào bản sao lưu</div>
<p>Now suppose someone backs up "just the file service, to keep it small" with a selector:</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/02-chon.mjs --selector=app=labflow-files</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/
namespace chọn: bai-5-4; selector: app=labflow-files; include-cluster-resources: (để trống = tự quyết)

SAO  Namespace              (cấp cụm) bai-5-4
 --  ConfigMap              bai-5-4/labflow-config
SAO  PersistentVolumeClaim  bai-5-4/labflow-uploads
SAO  Deployment             bai-5-4/labflow-files
 --  Service                bai-5-4/labflow-pg
 --  StatefulSet            bai-5-4/labflow-pg
SAO  Pod                    bai-5-4/labflow-files-…
SAO  PersistentVolume       (cấp cụm) pv của labflow-uploads
 --  Pod                    bai-5-4/labflow-pg-…
 --  PersistentVolumeClaim  bai-5-4/data-labflow-pg-0
 --  PersistentVolume       (cấp cụm) pv của data-labflow-pg-0
 --  PersistentVolumeClaim  bai-5-4/dump-labflow-pg-0
 --  PersistentVolume       (cấp cụm) pv của dump-labflow-pg-0
 --  Secret                 bai-5-4/labflow-pg
 --  Deployment             nhom-khac/web-khac
 --  ClusterRole            (cấp cụm) xem-tat-ca

5/16 đối tượng vào bản sao lưu</div>
<p>The ConfigMap and Secret do not carry that label, so they fall out although the application needs them. The simulation ignores ReplicaSets, ServiceAccounts, Events and the extra rules of plugins.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — filtering by label and believing you took "the whole app".</strong> A selector only sees objects that <em>carry</em> the label. Hand-made Secrets usually carry none. Avoid it: back up by namespace; use a selector only after checking the list with <code>velero backup describe &lt;name&gt; --details</code>.</p></div>

<h3>5. Backing up volumes: two routes</h3>
<table><thead><tr><th></th><th>Volume snapshot</th><th>File System Backup</th></tr></thead><tbody>
<tr><td>Who does it</td><td>The storage system, through a provider plugin or CSI</td><td>node-agent reads files, using the Kopia tool</td></tr>
<tr><td>Requires</td><td>A driver that supports snapshots</td><td><code>velero install --use-node-agent</code>, a running Pod that mounts the disk</td></tr>
<tr><td>Where the copy lives</td><td>Usually inside the same storage system</td><td>In object storage</td></tr>
<tr><td>On kind (local-path)</td><td>Not usable</td><td>Works for <code>local</code> volumes, not for <code>hostPath</code></td></tr>
</tbody></table>
<p><strong>CSI</strong> (Container Storage Interface: the plug-in standard for storage systems) has a <a href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">VolumeSnapshot</a> object. For Velero v1.19 the docs require <code>--features=EnableCSI</code> and one VolumeSnapshotClass labelled <code>velero.io/csi-volumesnapshot-class: "true"</code>. Add <code>--snapshot-move-data</code> and the snapshot's data is moved to object storage, no longer depending on the original storage system. A sample command for a cloud cluster (not run in this lesson — it needs a CSI driver with snapshots):</p>
<pre><code class="language-bash">velero backup create labflow-csi --include-namespaces bai-5-4 --snapshot-move-data</code></pre>
<p>With <strong>File System Backup</strong> (FSB; the v1.19 docs rate it beta, meaning not yet considered fully stable), the default is <em>opt-in</em> (only named volumes are copied): the Pod annotation <code>backup.velero.io/backup-volumes</code>, whose value is the volume names in the Pod. <em>Opt-out</em> (take everything except exclusions) is enabled with <code>--default-volumes-to-fs-backup</code>, exclusions via <code>backup.velero.io/backup-volumes-excludes</code>.</p>

<h4>The trap that is specific to kind</h4>
<p>FSB <strong>does not support hostPath</strong> (a volume pointing straight at a folder on the node). The 1.19 source code also checks the PV behind a PVC: a hostPath PV is skipped with only a warning line. kind's <code>standard</code> StorageClass uses local-path, and local-path creates exactly <code>hostPath</code> PVs by default. That is why every PVC here has the annotation <code>volumeType: local</code>. This program walks every volume:</p>
<pre><code class="language-javascript">import { load, APP_FILES, workloads } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/');
const args = process.argv.slice(2);
const optOut = args.includes('--default-volumes-to-fs-backup');
const file = args.find((a) =&gt; a.endsWith('.yaml'));
const docs = file ? load(file) : APP_FILES.flatMap(load);
const list = (s) =&gt; (s ?? '').split(',').filter(Boolean);
console.log(&#96;manifest: &#36;{file ?? 'k8s/'}; cách chọn ổ: &#36;{optOut ? 'opt-out (mặc định lấy hết)' : 'opt-in (chỉ ổ được ghi tên)'}; StorageClass standard của kind: reclaimPolicy Delete&#96;);

for (const { w, volumes, annotations } of workloads(docs)) {
  console.log(&#96;&#92;n&#36;{w.kind}/&#36;{w.metadata.name}&#96;);
  for (const v of volumes) {
    if (v.secret || v.configMap) { console.log(&#96;  &#36;{v.name.padEnd(9)} Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ&#96;); continue; }
    // local-path-provisioner: PVC annotation volumeType, otherwise hostPath
    const type = v.emptyDir ? 'emptyDir' : (v.claim?.metadata.annotations?.volumeType ?? 'hostPath');
    const chosen = optOut
      ? !list(annotations['backup.velero.io/backup-volumes-excludes']).includes(v.name)
      : list(annotations['backup.velero.io/backup-volumes']).includes(v.name);
    const saved = chosen &amp;&amp; type !== 'hostPath';
    const backupText = !chosen ? 'không được chọn' : saved ? 'chép tệp vào kho' : 'BỎ QUA, chỉ cảnh báo (hostPath)';
    const restoreText = saved ? 'ổ mới + chép tệp về' : v.emptyDir ? 'thư mục trống' : 'ổ mới RỖNG';
    console.log(&#96;  &#36;{v.name.padEnd(9)} loại &#36;{type.padEnd(8)} | sao lưu: &#36;{backupText.padEnd(32)} | khôi phục: &#36;{restoreText}&#96;);
  }
}</code></pre>
<p>Reading the Vietnamese output: <code>chép tệp vào kho</code> = files copied to storage, <code>không được chọn</code> = not selected, <code>BỎ QUA</code> = skipped, <code>ổ mới RỖNG</code> = new EMPTY disk, <code>ổ mới + chép tệp về</code> = new disk plus files copied back.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: k8s/; cách chọn ổ: opt-in (chỉ ổ được ghi tên); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  cache     loại emptyDir | sao lưu: không được chọn                  | khôi phục: thư mục trống

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại local    | sao lưu: không được chọn                  | khôi phục: ổ mới RỖNG
  dump      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về</div>
<p>Now create <code>extra/hong.yaml</code> (the broken version): join <code>k8s/files.yaml</code> and <code>k8s/postgres.yaml</code> with a <code>---</code> line, then (1) delete every <code>volumeType: local</code> annotation, (2) change <code>backup-volumes: dump</code> to <code>data</code>, (3) delete the four <code>pre.hook…</code> lines.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs extra/hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: extra/hong.yaml; cách chọn ổ: opt-in (chỉ ổ được ghi tên); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại hostPath | sao lưu: BỎ QUA, chỉ cảnh báo (hostPath)  | khôi phục: ổ mới RỖNG
  cache     loại emptyDir | sao lưu: không được chọn                  | khôi phục: thư mục trống

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại hostPath | sao lưu: BỎ QUA, chỉ cảnh báo (hostPath)  | khôi phục: ổ mới RỖNG
  dump      loại hostPath | sao lưu: không được chọn                  | khôi phục: ổ mới RỖNG</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "backup Completed" but the restored disk is empty.</strong> A hostPath volume is skipped with a <em>warning</em>, not an error. On restore, a PV with no backed-up data and <code>reclaimPolicy: Delete</code> is provisioned <em>new and empty</em>. The Pod runs green, the files are gone. Avoid it: read the Warnings count, check there is a <code>PodVolumeBackup</code> for every volume, and always do a trial restore and open the data.</p></div>
<p>What about opt-out?</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs --default-volumes-to-fs-backup</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: k8s/; cách chọn ổ: opt-out (mặc định lấy hết); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  cache     loại emptyDir | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  dump      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về</div>
<p>Opt-out makes forgetting harder, but it copies a useless cache and the live Postgres data folder too. The next section shows why the last one is dangerous.</p>

<h3>6. Copying while the app writes, and hooks</h3>
<p>FSB reads a <em>live</em> file system. The docs say plainly it is less consistent than snapshots, and Velero also says cluster backups are not atomic (not "one shot at one instant"). Analogy: counting stock while people are still carrying boxes out. This program uses real files on disk with a fixed order of copies and writes:</p>
<pre><code class="language-javascript">// REAL files on disk. The order of "copy one file" and "app writes" is fixed so the result repeats
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../tmp/nhat-quan-5-4', import.meta.url));
const read = (p) =&gt; JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) =&gt; fs.writeFileSync(p, JSON.stringify(v));
const TOTAL = 10;

function run(title, freeze) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(&#96;&#36;{root}/data&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{root}/copy&#96;);
  write(&#96;&#36;{root}/data/kho.json&#96;, { conLai: 10 });
  write(&#96;&#36;{root}/data/muon.json&#96;, []);
  const waiting = [];
  let frozen = false;
  const borrow = (who) =&gt; {
    if (frozen) { waiting.push(who); return; }            // the write has to wait
    const kho = read(&#96;&#36;{root}/data/kho.json&#96;);
    write(&#96;&#36;{root}/data/kho.json&#96;, { conLai: kho.conLai - 1 });
    write(&#96;&#36;{root}/data/muon.json&#96;, [...read(&#96;&#36;{root}/data/muon.json&#96;), who]);
  };

  borrow('An');
  if (freeze) frozen = true;                              // pre hook
  fs.copyFileSync(&#96;&#36;{root}/data/kho.json&#96;, &#96;&#36;{root}/copy/kho.json&#96;);
  borrow('Bình');                                         // a user clicks while the backup runs
  fs.copyFileSync(&#96;&#36;{root}/data/muon.json&#96;, &#96;&#36;{root}/copy/muon.json&#96;);
  if (freeze) { frozen = false; waiting.splice(0).forEach(borrow); }   // post hook

  const left = read(&#96;&#36;{root}/copy/kho.json&#96;).conLai;
  const out = read(&#96;&#36;{root}/copy/muon.json&#96;).length;
  console.log(&#96;&#36;{title}&#92;n  bản chép: còn &#36;{left} máy + đang mượn &#36;{out} = &#36;{left + out} (phải là &#36;{TOTAL}) -&gt; &#36;{left + out === TOTAL ? 'KHỚP' : 'LỆCH'}&#96;);
}

try {
  run('[1] chép từng tệp trong lúc app vẫn ghi', false);
  run('[2] tạm dừng ghi trước khi chép, mở lại sau khi chép', true);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<p>In the output, <code>còn</code> = still in stock, <code>đang mượn</code> = on loan, <code>LỆCH</code> = mismatch, <code>KHỚP</code> = match.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/06-nhat-quan.mjs</code></pre>
<div class="out">[1] chép từng tệp trong lúc app vẫn ghi
  bản chép: còn 9 máy + đang mượn 2 = 11 (phải là 10) -&gt; LỆCH
[2] tạm dừng ghi trước khi chép, mở lại sau khi chép
  bản chép: còn 9 máy + đang mượn 1 = 10 (phải là 10) -&gt; KHỚP</div>
<p>No file is corrupted, yet the two belong to different moments. A database has thousands of related files, so never copy a running data folder directly.</p>
<p>A <strong>hook</strong> (a command Velero runs inside a container before or after backing up a Pod) fixes this. The lesson's manifest uses a pre hook that runs <code>pg_dump</code> into the <code>dump</code> disk, and only that disk is copied:</p>
<p>Following approach [2] of the demo would take a pair of annotations: <code>pre.hook.backup.velero.io/command</code> to pause writes and <code>post.hook.backup.velero.io/command</code> to resume them; this lesson takes a different route, dumping to a file instead of pausing writes, so the manifest needs no post hook.</p>
<ul>
<li>The command does not go through a shell, so to use <code>&amp;&amp;</code> you write a JSON array <code>["/bin/sh", "-c", "…"]</code>.</li>
<li><code>on-error</code> defaults to <code>Fail</code>; <code>timeout</code> defaults to 30 seconds. We set 120 seconds. Measure your real dump time.</li>
<li>Write to <code>.tmp</code> and rename afterwards, so a half-finished dump never overwrites a good one.</li>
<li>Inside the official <code>postgres</code> image, local socket connections ask for no password, so the hook needs none.</li>
<li>The <code>data</code> disk is not backed up. A restore gives an empty disk, Postgres initialises afresh, and you <code>pg_restore</code> from <code>dump</code>.</li>
</ul>
<p>This gives one recovery point per backup run. Recovering to the minute still needs WAL archiving (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>).</p>

<h3>7. Schedules and retention</h3>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-dem
  namespace: velero
spec:
  schedule: "CRON_TZ=Asia/Ho_Chi_Minh 0 2 * * *"
  useOwnerReferencesInBackup: false
  template:
    includedNamespaces:
      - bai-5-4
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<p><code>schedule</code> is a cron expression (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>); the <code>CRON_TZ=</code> prefix picks the time zone. <code>template</code> is the body of the Backup. Generated backups are named <code>&lt;schedule name&gt;-&lt;YYYYMMDDhhmmss&gt;</code>. When <code>ttl</code> passes, garbage collection (hourly by default) deletes the object, the files in storage and the snapshots. The scary part: it deletes by age and <em>does not care</em> whether newer runs succeeded.</p>
<pre><code class="language-javascript">import { load } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/');
const [s] = load('velero/schedule.yaml');
const arg = (name, def) =&gt; Number(process.argv.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.split('=')[1] ?? def);
const failFrom = arg('hong-tu', 6);                                   // first day whose backup fails
const ttlHours = Number(s.spec.template.ttl.split('h')[0]);
const [minute, hour] = s.spec.schedule.replace(/^CRON_TZ=&#92;S+ /, '').split(' ').map(Number);
console.log(&#96;Schedule &#36;{s.metadata.name}: mỗi ngày &#36;{hour}:&#36;{String(minute).padStart(2, '0')}, ttl &#36;{ttlHours} giờ; từ ngày &#36;{failFrom} mọi lượt đều hỏng&#96;);
console.log(&#96;tên bản sao có dạng &#36;{s.metadata.name}-&lt;YYYYMMDDhhmmss&gt;&#92;n&#96;);

// Look at the bucket every day at 09:00. GC runs hourly by default, so expired ones are gone
const at = (day, h) =&gt; (day - 1) * 24 + h;
for (let day = 4; day &lt;= 14; day += 1) {
  const now = at(day, 9);
  const alive = [];
  for (let d = 1; d &lt;= day; d += 1) {
    const born = at(d, hour);
    if (born &lt;= now &amp;&amp; born + ttlHours &gt; now) alive.push({ day: d, ok: d &lt; failFrom });
  }
  const good = alive.filter((b) =&gt; b.ok);
  const newest = good.at(-1);
  const note = newest ? &#96;bản tốt mới nhất: ngày &#36;{newest.day} (cũ &#36;{Math.floor((now - at(newest.day, hour)) / 24)} ngày)&#96; : 'KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC';
  console.log(&#96;ngày &#36;{String(day).padStart(2)}: &#36;{good.length} bản dùng được — &#36;{note}&#96;);
}</code></pre>
<p>In the output, <code>bản dùng được</code> = usable backups, <code>ngày</code> = day.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/05-lich.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/
Schedule labflow-dem: mỗi ngày 2:00, ttl 168 giờ; từ ngày 6 mọi lượt đều hỏng
tên bản sao có dạng labflow-dem-&lt;YYYYMMDDhhmmss&gt;

ngày  4: 4 bản dùng được — bản tốt mới nhất: ngày 4 (cũ 0 ngày)
ngày  5: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 0 ngày)
ngày  6: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 1 ngày)
ngày  7: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 2 ngày)
ngày  8: 4 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 3 ngày)
ngày  9: 3 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 4 ngày)
ngày 10: 2 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 5 ngày)
ngày 11: 1 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 6 ngày)
ngày 12: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC
ngày 13: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC
ngày 14: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC</div>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/05-lich.mjs --hong-tu=99</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/
Schedule labflow-dem: mỗi ngày 2:00, ttl 168 giờ; từ ngày 99 mọi lượt đều hỏng
tên bản sao có dạng labflow-dem-&lt;YYYYMMDDhhmmss&gt;

ngày  4: 4 bản dùng được — bản tốt mới nhất: ngày 4 (cũ 0 ngày)
ngày  5: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 0 ngày)
ngày  6: 6 bản dùng được — bản tốt mới nhất: ngày 6 (cũ 0 ngày)
ngày  7: 7 bản dùng được — bản tốt mới nhất: ngày 7 (cũ 0 ngày)
ngày  8: 7 bản dùng được — bản tốt mới nhất: ngày 8 (cũ 0 ngày)
ngày  9: 7 bản dùng được — bản tốt mới nhất: ngày 9 (cũ 0 ngày)
ngày 10: 7 bản dùng được — bản tốt mới nhất: ngày 10 (cũ 0 ngày)
ngày 11: 7 bản dùng được — bản tốt mới nhất: ngày 11 (cũ 0 ngày)
ngày 12: 7 bản dùng được — bản tốt mới nhất: ngày 12 (cũ 0 ngày)
ngày 13: 7 bản dùng được — bản tốt mới nhất: ngày 13 (cũ 0 ngày)
ngày 14: 7 bản dùng được — bản tốt mới nhất: ngày 14 (cũ 0 ngày)</div>
<p>The simulation assumes a failed run yields nothing usable and there is exactly one run per day. Lesson: alert on the <em>age of the latest successful backup</em>, with a threshold far shorter than <code>ttl</code>. With a daily schedule you can lose almost 24 hours of data (RPO).</p>

<h3>8. A restore is not a time machine</h3>
<p>v1.19 docs: by default a restore is <em>non-destructive</em>. Objects that already exist are skipped. <code>--existing-resource-policy=update</code> tries to patch existing objects to match the backup (ServiceAccounts are the exception: always merged). Things created after the backup are not deleted. The default creation order goes from the foundation up: CRDs, Namespaces, StorageClasses, … PVs, PVCs, … Secrets, ConfigMaps, … Pods, ReplicaSets, … Services.</p>
<pre><code class="language-javascript">import { load, APP_FILES } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/');
const [restore] = load('velero/restore.yaml');
const policy = process.argv[2] ?? restore.spec.existingResourcePolicy ?? 'none';
// Part of the documented default restore order, in the documented sequence
const ORDER = ['Namespace', 'PersistentVolume', 'PersistentVolumeClaim', 'ServiceAccount', 'Secret', 'ConfigMap', 'Pod', 'ReplicaSet', 'Service'];
const rank = (k) =&gt; (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length);

const backup = APP_FILES.flatMap(load).map((d) =&gt; ({ kind: d.kind, name: d.metadata.name, value: JSON.stringify(d.data ?? d.spec ?? {}) }));
backup.push({ kind: 'Secret', name: 'labflow-pg', value: 'x' });
// The cluster NOW, same namespace: someone changed the ConfigMap, deleted a Deployment, added a new object
const live = new Map(backup.map((o) =&gt; [&#96;&#36;{o.kind}/&#36;{o.name}&#96;, o.value]));
live.set('ConfigMap/labflow-config', '{"MAX_BORROW_DAYS":"700"}');
live.delete('Deployment/labflow-files');
live.set('ConfigMap/them-sau-khi-sao-luu', '{}');

console.log(&#96;khôi phục vào chính namespace cũ, existingResourcePolicy=&#36;{policy}&#92;n&#96;);
const todo = [...backup].sort((a, b) =&gt; rank(a.kind) - rank(b.kind) || a.kind.localeCompare(b.kind));
for (const o of todo) {
  const key = &#96;&#36;{o.kind}/&#36;{o.name}&#96;;
  let action;
  if (!live.has(key)) action = 'TẠO LẠI';
  else if (live.get(key) === o.value) action = 'đã có, giống hệt: không đổi gì';
  else if (policy === 'none') action = 'đã có, KHÁC bản sao: bỏ qua, giữ bản đang chạy';
  else action = 'đã có, KHÁC bản sao: thử vá cho giống bản sao';
  console.log(&#96;&#36;{key.padEnd(40)} &#36;{action}&#96;);
}
for (const key of live.keys()) {
  if (!backup.some((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.name}&#96; === key)) console.log(&#96;&#36;{key.padEnd(40)} không có trong bản sao: Velero KHÔNG xoá&#96;);
}</code></pre>
<p>In the output, <code>TẠO LẠI</code> = recreated, <code>bỏ qua</code> = skipped, <code>thử vá</code> = tries to patch, <code>KHÔNG xoá</code> = not deleted.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/04-restore.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/
khôi phục vào chính namespace cũ, existingResourcePolicy=none

Namespace/bai-5-4                        đã có, giống hệt: không đổi gì
PersistentVolumeClaim/labflow-uploads    đã có, giống hệt: không đổi gì
Secret/labflow-pg                        đã có, giống hệt: không đổi gì
ConfigMap/labflow-config                 đã có, KHÁC bản sao: bỏ qua, giữ bản đang chạy
Service/labflow-pg                       đã có, giống hệt: không đổi gì
Deployment/labflow-files                 TẠO LẠI
StatefulSet/labflow-pg                   đã có, giống hệt: không đổi gì
ConfigMap/them-sau-khi-sao-luu           không có trong bản sao: Velero KHÔNG xoá</div>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/04-restore.mjs update</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/
khôi phục vào chính namespace cũ, existingResourcePolicy=update

Namespace/bai-5-4                        đã có, giống hệt: không đổi gì
PersistentVolumeClaim/labflow-uploads    đã có, giống hệt: không đổi gì
Secret/labflow-pg                        đã có, giống hệt: không đổi gì
ConfigMap/labflow-config                 đã có, KHÁC bản sao: thử vá cho giống bản sao
Service/labflow-pg                       đã có, giống hệt: không đổi gì
Deployment/labflow-files                 TẠO LẠI
StatefulSet/labflow-pg                   đã có, giống hệt: không đổi gì
ConfigMap/them-sau-khi-sao-luu           không có trong bản sao: Velero KHÔNG xoá</div>
<p>The simulation only compares declared content; it does not model a failing patch or volume data. If you want things "exactly as they were", restore into an empty place: a new namespace, or delete the broken one first (after you are sure the backup is readable).</p>
<p><strong>Restoring into another namespace</strong> uses <code>namespaceMapping</code>. It is the safest drill within one cluster (<code>velero/restore.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Restore
metadata:
  name: labflow-dien-tap
  namespace: velero
spec:
  backupName: labflow-tay
  namespaceMapping:
    bai-5-4: bai-5-4-thu
  existingResourcePolicy: none</code></pre>
<p>You now have all four files in <code>velero/</code> (<code>location.yaml</code> from section 2, <code>backup.yaml</code> from section 4, <code>schedule.yaml</code> from section 7, <code>restore.yaml</code> just above) and the three files in <code>k8s/</code> that hold objects. Create all of them before running the listing program, because one missing file stops it with an <code>ENOENT</code> (file not found) error:</p>
<pre><code class="language-javascript">import { load, APP_FILES } from './lib.mjs';

const files = [...APP_FILES, 'velero/location.yaml', 'velero/backup.yaml', 'velero/schedule.yaml', 'velero/restore.yaml'];
for (const f of files) {
  console.log(&#96;&#36;{f.padEnd(22)} &#36;{load(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml     Namespace/bai-5-4
k8s/files.yaml         ConfigMap/labflow-config  PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
k8s/postgres.yaml      Service/labflow-pg  StatefulSet/labflow-pg
velero/location.yaml   BackupStorageLocation/default
velero/backup.yaml     Backup/labflow-tay
velero/schedule.yaml   Schedule/labflow-dem
velero/restore.yaml    Restore/labflow-dien-tap</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Recreate Namespace, PVCs, Secrets, ConfigMaps</div><div class="lz-nsub">Namespace names are rewritten using the mapping.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Create Pods, add the restore-wait init container</div><div class="lz-nsub">The init container runs first and waits for node-agent to copy files onto the disk.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Main containers start</div><div class="lz-nsub">FSB disks are full of data; disks that were not backed up are empty.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">You load the database and compare</div><div class="lz-nsub">pg_restore from the dump disk, count rows, open files, only then call it a pass.</div></div></div>
</div>
<p><strong>What if the whole cluster is lost?</strong> Build a new cluster, install Velero pointed at the <em>same bucket</em>, set the BSL to read-only, wait for the sync, then <code>velero restore create --from-backup &lt;name&gt;</code>. The docs advise read-only during a restore so no backup is created or deleted meanwhile. The new cluster must serve the same API versions as the backed-up objects, and you need the right FSB repository password (section 9). Auto-assigned NodePorts get new numbers.</p>
<div class="callout danger"><p><strong>Restoring production into a test area clones the keys too.</strong> Real Secrets come along. CronJobs come along and will fire on time. The test app may send real email or write to the real bucket. On 10/10/2026 cuongthai.com ran tests on a personal machine with real R2 keys: junk landed in the production bucket (98 files removed by hand) and an automated run sent real email. That was not a Velero incident, but it is the same mechanism. Prevent it: drill in an isolated cluster, replace Secrets with fake values before the app runs, or do not restore workloads that call outside.</p></div>

<h3>9. The attacker's view: a backup is the key to the whole cluster</h3>
<p>Velero copies Secrets into the compressed file like any other object. The documented layout is <code>resources/&lt;type&gt;/namespaces/&lt;ns&gt;/&lt;name&gt;.json</code>. The lesson builds one file in that layout so you can see what is readable:</p>
<pre><code class="language-javascript">// REAL kubectl (client only) + REAL tar. The folder layout follows velero.io/docs/v1.19/output-file-format/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (cmd, ...args) =&gt; execFileSync(cmd, args, { env, encoding: 'utf8' });
const root = fileURLToPath(new URL('../../tmp/tar-5-4', import.meta.url));
const dir = 'resources/secrets/namespaces/bai-5-4';

try {
  console.log('$ kubectl kustomize chay/k8s-5-4-sao-luu/k8s  (chỉ in kind/tên)');
  console.log(yaml.loadAll(run('kubectl', 'kustomize', 'chay/k8s-5-4-sao-luu/k8s')).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('&#92;n'));

  fs.mkdirSync(&#96;&#36;{root}/&#36;{dir}&#96;, { recursive: true });
  fs.writeFileSync(&#96;&#36;{root}/&#36;{dir}/labflow-pg.json&#96;, run('kubectl', 'create', 'secret', 'generic', 'labflow-pg', '-n', 'bai-5-4', '--from-literal=password=chi-de-hoc', '--dry-run=client', '-o', 'json'));
  run('tar', '-czf', &#96;&#36;{root}/ban-sao.tar.gz&#96;, '-C', root, &#96;&#36;{dir}/labflow-pg.json&#96;);

  console.log('&#92;n(tệp nén dưới đây do bài tự dựng theo bố cục của Velero, KHÔNG phải do Velero tạo)');
  console.log('$ tar -tzf ban-sao.tar.gz');
  process.stdout.write(run('tar', '-tzf', &#96;&#36;{root}/ban-sao.tar.gz&#96;));
  const secret = JSON.parse(run('tar', '-xzOf', &#96;&#36;{root}/ban-sao.tar.gz&#96;, &#96;&#36;{dir}/labflow-pg.json&#96;));
  console.log(&#96;data.password trong tệp: &#36;{secret.data.password}&#96;);
  console.log(&#96;giải mã base64        : &#36;{Buffer.from(secret.data.password, 'base64').toString()}&#96;);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/07-trong-ban-sao.mjs</code></pre>
<div class="out">$ kubectl kustomize chay/k8s-5-4-sao-luu/k8s  (chỉ in kind/tên)
Namespace/bai-5-4
ConfigMap/labflow-config
Service/labflow-pg
PersistentVolumeClaim/labflow-uploads
Deployment/labflow-files
StatefulSet/labflow-pg

(tệp nén dưới đây do bài tự dựng theo bố cục của Velero, KHÔNG phải do Velero tạo)
$ tar -tzf ban-sao.tar.gz
resources/secrets/namespaces/bai-5-4/labflow-pg.json
data.password trong tệp: Y2hpLWRlLWhvYw==
giải mã base64        : chi-de-hoc</div>
<ul>
<li><strong>Reading the bucket means reading Secrets.</strong> base64 is only an alphabet (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>). Prevent: private bucket, storage-side encryption, a dedicated key for Velero.</li>
<li><strong>The default FSB repository password is shared.</strong> The docs warn that anyone with access to the storage can decrypt. Change the <code>repository-password</code> key in the Secret <code>velero-repo-credentials</code> <em>before</em> the first backup; changing it later makes old backups unreadable. Keep the password outside the cluster. This password only encrypts volume data in the Kopia repository, not the resource archive that holds your Secrets, so you still need storage-side encryption and tight read access to the bucket.</li>
<li><strong>Ransomware deletes backups first.</strong> If a key inside the cluster can delete the bucket, owning the cluster removes your way back. That mindset is in <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Web Security 9.4</a>. Note: Velero's docs say storage immutability (object lock) is not generally supported, so test carefully; a safer option is a secondary copy pulled away by another system.</li>
<li><strong>Velero is very powerful.</strong> <code>velero install</code> by default binds the <code>velero</code> ServiceAccount to the <code>cluster-admin</code> ClusterRole. Whoever can create a <code>Restore</code> in the <code>velero</code> namespace can borrow that power. Lock that namespace with RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</li>
</ul>
<p><strong>A real incident:</strong> on 31 January 2017 a GitLab engineer deleted the PostgreSQL data directory on the primary by mistake (meaning to wipe the secondary). According to GitLab's own postmortem, the daily <code>pg_dump</code> to S3 had been failing because of a version mismatch, the error emails were rejected so nobody saw them, and they recovered from an LVM snapshot about six hours old. It had nothing to do with Kubernetes, but it hits two points of this lesson: silent failure and never-tested restores. You will study it in depth in the <a href="/courses/van-hanh-he-thong-lon">large-scale operations course</a>.</p>

<h3>10. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">the ledger</span><span class="lz-d">Holds Backup, Restore, Schedule; where Velero reads and recreates resources.</span></div>
<div class="lz-step"><span class="lz-k">Velero server</span><span class="lz-t">controller</span><span class="lz-d">A Pod in the velero namespace reconciling those objects.</span></div>
<div class="lz-step"><span class="lz-k">node-agent</span><span class="lz-t">copies files</span><span class="lz-d">A DaemonSet reading volumes through the kubelet's Pod folders.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">runs</span><span class="lz-d">Executes hook commands (sent through the API server), runs restore-wait.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler + CoreDNS</span><span class="lz-t">placement, names</span><span class="lz-d">The scheduler picks nodes for restored Pods; CoreDNS resolves minio.velero.svc.</span></div>
</div>

<h3>11. Step by step on your kind cluster</h3>
<p><strong>Step 1 — CLI and a practice bucket.</strong> macOS: <code>brew install velero</code>; Windows: <code>choco install velero</code>; or download a release from Velero's GitHub. Download the release archive as well, because the <code>examples/</code> folder is inside it. Create the file <code>credentials-velero</code> (the public sample account from the example, for learning only):</p>
<pre><code class="language-text">[default]
aws_access_key_id = minio
aws_secret_access_key = minio123</code></pre>
<p>Run inside the extracted folder (the one with <code>examples/</code> and the file above):</p>
<pre><code class="language-bash">kubectl config current-context        # must be your kind cluster
kubectl apply -f examples/minio/00-minio-deployment.yaml
velero install --provider aws &#92;
  --plugins velero/velero-plugin-for-aws:v1.15.0 &#92;
  --bucket velero --secret-file ./credentials-velero &#92;
  --use-volume-snapshots=false --use-node-agent &#92;
  --backup-location-config region=minio,s3ForcePathStyle="true",s3Url=http://minio.velero.svc:9000 &#92;
  --wait
kubectl -n velero rollout status daemonset/node-agent
velero backup-location get</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the velero, node-agent and minio Pods running; the <code>default</code> BSL in phase <code>Available</code>. Plugin <code>v1.15.x</code> pairs with Velero <code>v1.19.x</code>; if your CLI is another version, check the compatibility table in the plugin's README. The MinIO example uses <code>latest</code>-tagged images and stores into <code>emptyDir</code>: delete the MinIO Pod and every backup is gone. <strong>Done when:</strong> <code>velero backup-location get</code> says Available.</p></div>
<p><strong>Step 2 — deploy the app, write data.</strong> First <code>cd</code> back to the folder that contains <code>chay/</code>: Step 1 ran inside the extracted Velero folder, and the <code>chay/…</code> paths from here on only work once you are back.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/k8s/namespace.yaml
kubectl -n bai-5-4 create secret generic labflow-pg --from-literal=password=chi-de-hoc
kubectl apply -k chay/k8s-5-4-sao-luu/k8s
kubectl -n bai-5-4 rollout status statefulset/labflow-pg
kubectl -n bai-5-4 rollout status deployment/labflow-files
kubectl -n bai-5-4 exec deploy/labflow-files -- sh -c 'echo "An muon may do A01" &gt; /data/phieu-muon.txt'
kubectl -n bai-5-4 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"
kubectl get pv -o custom-columns=CLAIM:.spec.claimRef.name,LOCAL:.spec.local.path,HOSTPATH:.spec.hostPath.path</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> in the last command, the lesson's three PVCs have a path in the LOCAL column and nothing under HOSTPATH. If it is the other way round, your kind's local-path build ignores the annotation: stop, because FSB would skip these disks. <strong>Done when:</strong> all three rows are LOCAL.</p></div>
<p><strong>Step 3 — back up and inspect.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/backup.yaml
velero backup get                      # repeat until no longer InProgress
velero backup describe labflow-tay
kubectl -n velero get podvolumebackups
kubectl -n velero logs deployment/velero | grep -i hostpath</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> phase <code>Completed</code>; two PodVolumeBackup objects (disk <code>uploads</code> and disk <code>dump</code>); the hook counted as attempted and not failed; the grep prints nothing. <strong>Done when:</strong> both PodVolumeBackups finished, Errors is 0, and you have read every Warning.</p></div>
<p>To use <code>velero backup logs</code> or <code>describe --details</code> from your machine, the CLI must download files from storage, but the name <code>minio.velero.svc</code> only exists inside the cluster. Open two terminals:</p>
<pre><code class="language-bash">kubectl -n velero port-forward svc/minio 9000:9000        # terminal 1, keep running
kubectl -n velero patch backupstoragelocation default --type merge &#92;
  -p '{"spec":{"config":{"publicUrl":"http://localhost:9000"}}}'   # terminal 2
velero backup describe labflow-tay --details</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the list of backed-up resources by type, including the Secret <code>bai-5-4/labflow-pg</code>. <strong>Done when:</strong> you can point to the Secret and the two volumes in the description.</p></div>
<p><strong>Step 4 — drill: restore into another namespace.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/restore.yaml
velero restore get                     # wait for Completed
kubectl -n bai-5-4-thu rollout status statefulset/labflow-pg
kubectl -n bai-5-4-thu rollout status deployment/labflow-files
kubectl -n bai-5-4-thu exec deploy/labflow-files -- cat /data/phieu-muon.txt
kubectl -n bai-5-4-thu exec labflow-pg-0 -- pg_restore --exit-on-error -U labflow -d labflow /dump/labflow.dump
kubectl -n bai-5-4-thu exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> restored Pods have an extra <code>restore-wait</code> init container; the borrowing slip has the right content; before <code>pg_restore</code> the table does not exist, afterwards the count is 100. <strong>Done when:</strong> both the file and the number 100 are right, and you note how many minutes it took (your measured RTO).</p></div>
<p><strong>Step 5 — the "real" incident.</strong> Only after Step 4 passed. The first command wipes the lesson's namespace, disks included:</p>
<pre><code class="language-bash">kubectl delete namespace bai-5-4
kubectl -n velero patch backupstoragelocation default --type merge -p '{"spec":{"accessMode":"ReadOnly"}}'
velero restore create cuu-ho --from-backup labflow-tay --wait
kubectl -n velero patch backupstoragelocation default --type merge -p '{"spec":{"accessMode":"ReadWrite"}}'
kubectl -n bai-5-4 rollout status deployment/labflow-files
kubectl -n bai-5-4 exec deploy/labflow-files -- cat /data/phieu-muon.txt
kubectl -n bai-5-4 rollout status statefulset/labflow-pg
kubectl -n bai-5-4 exec labflow-pg-0 -- pg_restore --exit-on-error -U labflow -d labflow /dump/labflow.dump
kubectl -n bai-5-4 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the namespace is back and the borrowing slip is intact; the database is empty until the <code>pg_restore</code> command finishes. Note that the namespace this time is <code>bai-5-4</code>, not <code>bai-5-4-thu</code> as in Step 4. <strong>Done when:</strong> you can read the file and the final count shows all 100 rows.</p></div>
<p><strong>Step 6 — turn the schedule on and try it now.</strong> Apply <code>velero/schedule.yaml</code> (section 7), then create a backup from the schedule's template so you do not have to wait until 02:00:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/schedule.yaml
velero schedule get
velero backup create --from-schedule labflow-dem
velero backup get                      # look for labflow-dem-…, repeat until no longer InProgress</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>velero schedule get</code> lists <code>labflow-dem</code> as <code>Enabled</code>; there is a new backup named <code>labflow-dem-&lt;timestamp&gt;</code>. <code>--from-schedule</code> only proves that the <code>template</code> works, not that the cron fires by itself: after the next 02:00 (Vietnam time), with the cluster and MinIO still up, run <code>velero backup get</code> again and look for a new backup you did not create yourself. <strong>Done when:</strong> the backup created from the schedule reports <code>Completed</code>.</p></div>
<p><strong>Clean up:</strong> <code>kubectl delete namespace bai-5-4 bai-5-4-thu</code>, then <code>velero uninstall</code>. The example MinIO also lives in the <code>velero</code> namespace: check with <code>kubectl get ns</code> and, if it is still there, <code>kubectl delete namespace velero</code>.</p>

<h3>12. How companies do it</h3>
<ul>
<li>Velero, BSLs and Schedules live in Git and are reviewed like code; installed through Helm or GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), not typed by hand on production.</li>
<li>Backup storage sits in a <em>different account or region</em> from the cluster, with very narrow delete rights.</li>
<li>Each namespace has an RPO/RTO and an owner. dev may skip backups; production backs up often and keeps long.</li>
<li>Alerts on: PartiallyFailed or Failed runs, rising Warnings, and too long without a Completed backup (<a href="/courses/observability-monitoring">Observability course</a>).</li>
<li>Scheduled drills into an isolated cluster, timed, written into the runbook (incident handbook).</li>
<li>Before a cluster upgrade (each minor release is patched for about a year): take a fresh backup and check that your Velero version supports the target Kubernetes version.</li>
<li>Developers usually get read-only on production; creating a Restore is the on-call person's right.</li>
<li>Storage use is tracked per namespace, because long retention costs money.</li>
</ul>

<h3>13. For cuongthai.com: when you do NOT need Velero</h3>
<p>cuongthai.com runs Docker Compose on one VPS, so there are no Kubernetes resources to back up. The equivalent checklist such a system <em>should have</em> (verify each line yourself): the Compose file and nginx config live in Git; PostgreSQL is dumped on a schedule and copied off the machine; secrets have a separately stored copy; images and videos on R2 are planned for separately, because a store keeps files but deleting by mistake is still deleting. On 18/08/2026 a deploy died with <code>no space left on device</code>: the companion lesson is not to keep your only backup on that same disk. Velero is worth it when you already run a cluster, the cluster holds things that cannot be rebuilt from Git (data disks, objects created by operators or users), and somebody receives the alert when it breaks.</p>
<div class="note-ct">A project kind cluster where everything is rebuilt with <code>kubectl apply -k</code> and the data is fake does not need Velero. Do it to <em>learn restoring</em>. The chapter 5 LabFlow milestone is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">lab 5.5</a>.</div>

<h3>14. What interviewers ask</h3>
<h4>Intern/fresher — Manifests are already in Git, why back up the cluster?</h4>
<p><strong>Sample answer:</strong> "Git keeps what I declared. It does not keep data in volumes, hand-made Secrets or objects created at run time." <strong>Follow-up:</strong> why not just commit the Secrets? Git history is hard to erase; use Sealed Secrets or External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">lesson 4.3</a>). <strong>Common mistake:</strong> "we have replicas, so no backup needed".</p>
<h4>1–2 years — How does Velero differ from an etcd snapshot?</h4>
<p><strong>Sample answer:</strong> "An etcd snapshot is the whole state store, rolls the whole cluster back to a point and holds no volume data. Velero goes through the API, selects by namespace, can move to another cluster and can back up volumes." <strong>Follow-up:</strong> why not etcd snapshots on EKS or GKE? The provider owns the control plane. <strong>Common mistake:</strong> saying an etcd snapshot contains the Postgres data.</p>
<h4>1–2 years — Restore says Completed but the app still runs the broken config. Why?</h4>
<p><strong>Sample answer:</strong> "By default Velero skips objects that already exist. I restore into an empty namespace, or consider <code>--existing-resource-policy=update</code>." <strong>Follow-up:</strong> why not overwrite by default? So a restore cannot damage things that work. <strong>Common mistake:</strong> thinking a restore rewinds the whole namespace.</p>
<h4>3+ years — Design backups for a cluster with a database.</h4>
<p><strong>Sample answer:</strong> "Separate layers: the database is backed up by its own tools (WAL, base backups) to external storage; Velero handles resources and file volumes; GitOps rebuilds the app; drills follow RPO/RTO." <strong>Follow-up:</strong> restore order? Cluster infrastructure, CRDs and operators, data, and only then the apps that write data. Why? So the app does not write into an empty database. <strong>Common mistake:</strong> naming tools without saying how you prove a restore works.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Create <code>extra/hong.yaml</code> as in section 5 and run <code>node chay/k8s-5-4-sao-luu/03-volume.mjs extra/hong.yaml</code>. Add <code>volumeType: local</code> back to just the <code>labflow-uploads</code> PVC in that file and run again.</li>
<li>In <code>velero/schedule.yaml</code> change <code>ttl</code> to <code>336h0m0s</code>, guess when good backups run out, then run <code>node chay/k8s-5-4-sao-luu/05-lich.mjs</code>. Change it back afterwards.</li>
<li>On kind, do Steps 1 to 4 of section 11.</li>
<li>Write three lines for your own project: what can be rebuilt from Git, what must be backed up, and the RPO/RTO.</li>
</ol><p><strong>Done when:</strong> in step 1 the <code>uploads</code> line changes from "BỎ QUA" (skipped) to "chép tệp vào kho" (copied); in step 2 you can explain why with a 14-day <code>ttl</code> no line drops to 0 up to day 14; in step 3 the restored copy has the right borrowing slip and counts 100.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Velero</span><span class="v">Backs up and restores resources and volumes.</span></div>
<div class="kv"><span class="k">BackupStorageLocation</span><span class="v">Declares the bucket and how to reach it.</span></div>
<div class="kv"><span class="k">File System Backup</span><span class="v">node-agent reads files in a mounted volume.</span></div>
<div class="kv"><span class="k">Volume snapshot</span><span class="v">The storage system captures a disk at one instant.</span></div>
<div class="kv"><span class="k">Hook</span><span class="v">A command run in a container before or after backup, or after restore.</span></div>
<div class="kv"><span class="k">TTL</span><span class="v">When it expires, the backup is cleaned up.</span></div>
<div class="kv"><span class="k">Namespace mapping</span><span class="v">Restore under a different namespace name.</span></div>
<div class="kv"><span class="k">Restore drill</span><span class="v">A trial restore followed by a data comparison.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Velero backs up resources through the API server into object storage; volume data needs separate configuration.</li>
<li>On kind the default disks are hostPath, and File System Backup skips them with only a warning.</li>
<li>Copying files of a writing app can be inconsistent; for databases dump through a hook or use the database's tools.</li>
<li>By default a restore neither overwrites nor deletes, so it is not a rewind button.</li>
<li>TTL still removes old backups while new runs are failing, so alert on the age of the latest good one.</li>
<li>Backups contain Secrets; protect the storage like the whole cluster and always do a trial restore.</li>
</ul>

<a class="link-card" href="https://velero.io/docs/v1.19/file-system-backup/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Velero — File System Backup</span><span class="lc-sub">Opt-in/opt-out and the limits (hostPath, consistency, repository password).</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/v1.19/restore-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Velero — Restore Reference</span><span class="lc-sub">Restore order, existing objects, namespace mapping, NodePorts.</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/v1.19/disaster-case/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Velero — Disaster recovery</span><span class="lc-sub">Schedule, switch storage to read-only, restore.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Operating etcd</span><span class="lc-sub">The section on taking and restoring etcd snapshots.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem of 31 January 2017</span><span class="lc-sub">Several backup layers unusable at once, in their own words.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.4 · Sao lưu bằng Velero</span>
<h2>Bản sao lưu báo xanh mà khôi phục ra ổ rỗng vẫn là mất dữ liệu</h2>
<p class="lead">Lỡ tay xoá cả namespace thì lấy lại bằng gì? Học xong bạn cài được Velero trên cụm kind, sao lưu cả tài nguyên lẫn dữ liệu trong volume (ổ gắn cho Pod), khôi phục vào một namespace diễn tập, và đọc được những chỗ Velero <em>không</em> cứu bạn.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — bằng chứng duy nhất là một cú phục hồi</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-7-ra-khoi-may">10.7 — ra khỏi máy, 3-2-1</a>: bản sao lưu chỉ được tính khi đã khôi phục thử, và phải nằm ngoài máy giữ bản gốc. <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5</a> đã sao lưu từng volume. Bài này không dạy lại, mà làm việc đó cho <em>cả một namespace</em> trên Kubernetes.</p></div>
<p>Cần: Node 22 trở lên, <code>npm install js-yaml@4</code>, <code>kubectl</code>, và cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Nền: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">PV/PVC (5.1)</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">Postgres, RPO/RTO (5.3)</a>. Bài viết theo tài liệu Velero v1.19.</p>
<p>Cây thư mục của bài. Mọi lệnh chạy từ thư mục chứa <code>chay/</code>:</p>
<pre><code class="language-text">chay/k8s-5-4-sao-luu/
  k8s/     namespace.yaml  files.yaml  postgres.yaml  kustomization.yaml
  velero/  location.yaml  backup.yaml  schedule.yaml  restore.yaml
  extra/   hong.yaml
  lib.mjs  01-doc-yaml.mjs … 07-trong-ban-sao.mjs</code></pre>

<h3>1. Mất cái gì, và Velero lấy lại cái gì</h3>
<p><strong>Liên tưởng:</strong> chuỗi quán ăn của bạn cháy một chi nhánh. Muốn mở lại, bạn cần hai thứ khác nhau. Một là <em>hồ sơ</em>: sơ đồ bếp, hợp đồng nhân sự, thực đơn. Hai là <em>đồ trong tủ</em>: sổ nợ, tiền, nguyên liệu. Có hồ sơ mà tủ trống thì quán mở lại được nhưng quên hết khách quen.</p>
<p>Trên Kubernetes, “hồ sơ” là các <strong>tài nguyên</strong> (resource: Deployment, Service, ConfigMap, Secret, PVC…) mà API server giữ. “Đồ trong tủ” là <strong>dữ liệu trong volume</strong>. <strong>Velero</strong> là một công cụ mã nguồn mở chạy trong cụm, sao lưu cả hai và cất vào <strong>object storage</strong> (kho đối tượng: kho tệp qua mạng kiểu S3).</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Manifest trong Git</span><span class="lz-v">Thứ bạn đã viết. Không có thứ tạo bằng tay, không có dữ liệu.</span></div>
<div class="lz-layer"><span class="lz-k">Ảnh chụp etcd</span><span class="lz-v">Toàn bộ đối tượng của cả cụm (etcd là kho trạng thái của cụm). Không có dữ liệu trong volume. Thường không làm được trên dịch vụ quản lý vì bạn không chạm tới etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Velero</span><span class="lz-v">Đối tượng đọc qua API server, lọc theo namespace hoặc nhãn, cộng dữ liệu volume nếu bạn cấu hình đúng.</span></div>
<div class="lz-layer"><span class="lz-k">Công cụ của CSDL</span><span class="lz-v">pg_dump, WAL, operator (bài 5.3): hiểu bên trong cơ sở dữ liệu. Velero không thay được.</span></div>
</div>
<p>Bốn lớp này bổ sung nhau. Ảnh chụp etcd dùng lệnh <code>etcdctl snapshot save</code>, khôi phục bằng <code>etcdutl snapshot restore</code>; đó là việc của người quản trị cụm.</p>

<h3>2. Velero nằm ở đâu và làm việc thế nào</h3>
<p>Velero có bốn mảnh. <strong>CLI</strong> <code>velero</code> trên máy bạn chỉ tạo đối tượng. <strong>CRD</strong> (loại đối tượng tự định nghĩa) như <code>Backup</code>, <code>Restore</code>, <code>Schedule</code>, <code>BackupStorageLocation</code>. <strong>Velero server</strong> là một Pod chứa các controller xử lý những đối tượng đó. <strong>node-agent</strong> là một DaemonSet (mỗi node một Pod) đọc tệp trong volume; chỉ có khi bạn bật.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo đối tượng Backup</span><span class="lz-d">CLI hoặc kubectl gửi tới API server; đối tượng nằm trong etcd.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Controller đọc và hỏi</span><span class="lz-d">Velero server liệt kê tài nguyên khớp bộ lọc qua API server.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chạy hook, chép volume</span><span class="lz-d">Chạy lệnh chuẩn bị trong Pod, node-agent chép tệp (hoặc chụp ổ).</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Đẩy lên kho</span><span class="lz-d">Một tệp nén tài nguyên cộng dữ liệu volume nằm trong object storage.</span></div>
<div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Ghi kết quả</span><span class="lz-d">Trạng thái Completed, PartiallyFailed (hỏng một phần) hoặc Failed.</span></div>
</div>
<p>Một điểm quan trọng theo tài liệu: <strong>kho đối tượng là nguồn sự thật</strong>. Velero đồng bộ định kỳ: trong kho có bản sao lưu mà cụm chưa có đối tượng thì nó tạo đối tượng. Nhờ vậy một cụm <em>mới tinh</em>, trỏ vào đúng kho cũ, vẫn thấy và khôi phục được bản sao lưu.</p>
<p>Nơi cất được khai bằng <code>BackupStorageLocation</code> (viết tắt BSL: địa chỉ kho sao lưu). <code>velero install</code> tạo đối tượng này; tệp dưới để bạn đọc hiểu:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: BackupStorageLocation
metadata:
  name: default
  namespace: velero
spec:
  provider: aws
  objectStorage:
    bucket: velero
  config:
    region: minio
    s3ForcePathStyle: "true"
    s3Url: http://minio.velero.svc:9000
  accessMode: ReadWrite</code></pre>
<p><code>accessMode</code> có hai giá trị: <code>ReadWrite</code> (mặc định) và <code>ReadOnly</code> (chỉ đọc). Địa chỉ <code>minio.velero.svc</code> là tên DNS trong cụm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a>). MinIO là một máy chủ lưu trữ nói giao thức S3, ở đây dùng để học.</p>

<h3>3. Ứng dụng đem ra thử: LabFlow thu nhỏ</h3>
<p>Hai phần có dữ liệu. Một dịch vụ giữ tệp phiếu mượn thiết bị (<code>k8s/files.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ConfigMap
metadata:
  name: labflow-config
  namespace: bai-5-4
data:
  MAX_BORROW_DAYS: "7"
---
apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: bai-5-4
  labels:
    app: labflow-files
  annotations:
    volumeType: local
spec:
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: bai-5-4
  labels:
    app: labflow-files
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: uploads
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<p>Và một Postgres một thành viên (<code>k8s/postgres.yaml</code>). Khác bài 5.3 ở chỗ có thêm ổ <code>dump</code> và các dòng annotation (chú thích gắn vào đối tượng để công cụ khác đọc):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: bai-5-4
  labels:
    app: labflow-pg
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - name: pg
      port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: bai-5-4
  labels:
    app: labflow-pg
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
      annotations:
        backup.velero.io/backup-volumes: dump
        pre.hook.backup.velero.io/container: postgres
        pre.hook.backup.velero.io/command: '["/bin/sh", "-c", "pg_dump -U labflow -d labflow -Fc -f /dump/labflow.dump.tmp &amp;&amp; mv /dump/labflow.dump.tmp /dump/labflow.dump"]'
        pre.hook.backup.velero.io/on-error: Fail
        pre.hook.backup.velero.io/timeout: 120s
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: dump
              mountPath: /dump
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
        annotations:
          volumeType: local
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi
    - metadata:
        name: dump
        annotations:
          volumeType: local
      spec:
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p>Còn lại là <code>k8s/namespace.yaml</code>, <code>k8s/kustomization.yaml</code> và bốn đối tượng Velero. Bốn tệp Velero được in dần ở mục 2, 4, 7 và 8; khi đã đủ, cuối mục 8 có chương trình liệt kê mọi đối tượng. Còn đây là đoạn đọc tệp dùng chung (<code>lib.mjs</code>):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-5-4</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - files.yaml
  - postgres.yaml</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

export const here = (f) =&gt; new URL(f, import.meta.url);
export const load = (f) =&gt; yaml.loadAll(fs.readFileSync(here(f), 'utf8')).filter(Boolean);
export const APP_FILES = ['k8s/namespace.yaml', 'k8s/files.yaml', 'k8s/postgres.yaml'];

// Pod templates plus the claims they use. Claim names of a StatefulSet: &lt;template&gt;-&lt;sts&gt;-&lt;ordinal&gt;
export function workloads(docs) {
  const claims = new Map(docs.filter((d) =&gt; d.kind === 'PersistentVolumeClaim').map((d) =&gt; [d.metadata.name, d]));
  return docs.filter((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)).map((w) =&gt; {
    const volumes = (w.spec.template.spec.volumes ?? []).map((v) =&gt; {
      const claim = v.persistentVolumeClaim ? claims.get(v.persistentVolumeClaim.claimName) : null;
      return { ...v, claim, claimName: v.persistentVolumeClaim?.claimName };
    });
    for (const t of w.spec.volumeClaimTemplates ?? []) {
      volumes.push({ name: t.metadata.name, claim: t, claimName: &#96;&#36;{t.metadata.name}-&#36;{w.metadata.name}-0&#96; });
    }
    return { w, volumes, annotations: w.spec.template.metadata.annotations ?? {} };
  });
}</code></pre>

<h3>4. Sao lưu tài nguyên: cái gì vào, cái gì ở ngoài</h3>
<p>Đối tượng <code>Backup</code> tối thiểu (<code>velero/backup.yaml</code>). <code>ttl</code> (time to live: thời gian được giữ) mặc định là 30 ngày; ở đây đặt 72 giờ:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Backup
metadata:
  name: labflow-tay
  namespace: velero
spec:
  includedNamespaces:
    - bai-5-4
  snapshotVolumes: false
  ttl: 72h0m0s</code></pre>
<p>Bạn lọc bằng <code>--include-namespaces</code> (mặc định <code>*</code>, tất cả) và <code>--selector</code> (theo nhãn, <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>). Đối tượng <strong>cấp cụm</strong> (không thuộc namespace nào) theo cờ <code>--include-cluster-resources</code>. Để trống thì: sao tất cả namespace sẽ lấy chúng, đã lọc namespace thì không. Ngoại lệ: PV gắn với một PVC được chọn vẫn đi theo. Muốn loại hẳn một đối tượng, gắn nhãn <code>velero.io/exclude-from-backup=true</code>.</p>
<pre><code class="language-javascript">import { load, APP_FILES, workloads } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/');
const args = process.argv.slice(2);
const opt = (name) =&gt; args.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.slice(name.length + 3);
const [backup] = load('velero/backup.yaml');
const selector = opt('selector')?.split('=');                    // only key=value here
const clusterFlag = opt('include-cluster-resources');            // 'true' | 'false' | undefined (auto)

// A small cluster: objects from the lesson's YAML, their children, and a few bystanders
const docs = APP_FILES.flatMap(load);
const ns = 'bai-5-4';
const objects = docs.map((d) =&gt; ({ kind: d.kind, name: d.metadata.name, ns: d.metadata.namespace, labels: d.metadata.labels ?? {} }));
for (const { w, volumes } of workloads(docs)) {
  const labels = w.spec.template.metadata.labels;
  objects.push({ kind: 'Pod', name: &#96;&#36;{w.metadata.name}-…&#96;, ns, labels });
  for (const v of volumes.filter((x) =&gt; x.claim)) {
    if (w.kind === 'StatefulSet') objects.push({ kind: 'PersistentVolumeClaim', name: v.claimName, ns, labels });
    objects.push({ kind: 'PersistentVolume', name: &#96;pv của &#36;{v.claimName}&#96;, labels: {}, boundTo: v.claimName });
  }
}
objects.push({ kind: 'Secret', name: 'labflow-pg', ns, labels: {} });          // created by hand, no labels
objects.push({ kind: 'Deployment', name: 'web-khac', ns: 'nhom-khac', labels: {} });
objects.push({ kind: 'ClusterRole', name: 'xem-tat-ca', labels: {} });

const matches = (o) =&gt; !selector || o.labels[selector[0]] === selector[1];
const included = [];
for (const o of objects.filter((x) =&gt; x.ns)) {
  if (backup.spec.includedNamespaces.includes(o.ns) &amp;&amp; matches(o) &amp;&amp; o.labels['velero.io/exclude-from-backup'] !== 'true') included.push(o);
}
for (const o of objects.filter((x) =&gt; !x.ns)) {
  if (o.kind === 'Namespace') { if (backup.spec.includedNamespaces.includes(o.name)) included.push(o); continue; }
  const linked = o.boundTo &amp;&amp; included.some((p) =&gt; p.kind === 'PersistentVolumeClaim' &amp;&amp; p.name === o.boundTo);
  if (clusterFlag === 'true' &amp;&amp; matches(o)) included.push(o);
  else if (clusterFlag !== 'false' &amp;&amp; linked) included.push(o);
}

console.log(&#96;namespace chọn: &#36;{backup.spec.includedNamespaces}; selector: &#36;{selector?.join('=') ?? '(không)'}; include-cluster-resources: &#36;{clusterFlag ?? '(để trống = tự quyết)'}&#92;n&#96;);
for (const o of objects) console.log(&#96;&#36;{included.includes(o) ? 'SAO ' : ' -- '} &#36;{o.kind.padEnd(22)} &#36;{o.ns ? &#96;&#36;{o.ns}/&#96; : '(cấp cụm) '}&#36;{o.name}&#96;);
console.log(&#96;&#92;n&#36;{included.length}/&#36;{objects.length} đối tượng vào bản sao lưu&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/02-chon.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/
namespace chọn: bai-5-4; selector: (không); include-cluster-resources: (để trống = tự quyết)

SAO  Namespace              (cấp cụm) bai-5-4
SAO  ConfigMap              bai-5-4/labflow-config
SAO  PersistentVolumeClaim  bai-5-4/labflow-uploads
SAO  Deployment             bai-5-4/labflow-files
SAO  Service                bai-5-4/labflow-pg
SAO  StatefulSet            bai-5-4/labflow-pg
SAO  Pod                    bai-5-4/labflow-files-…
SAO  PersistentVolume       (cấp cụm) pv của labflow-uploads
SAO  Pod                    bai-5-4/labflow-pg-…
SAO  PersistentVolumeClaim  bai-5-4/data-labflow-pg-0
SAO  PersistentVolume       (cấp cụm) pv của data-labflow-pg-0
SAO  PersistentVolumeClaim  bai-5-4/dump-labflow-pg-0
SAO  PersistentVolume       (cấp cụm) pv của dump-labflow-pg-0
SAO  Secret                 bai-5-4/labflow-pg
 --  Deployment             nhom-khac/web-khac
 --  ClusterRole            (cấp cụm) xem-tat-ca

14/16 đối tượng vào bản sao lưu</div>
<p>Giờ giả sử ai đó “chỉ sao dịch vụ tệp cho gọn” bằng selector:</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/02-chon.mjs --selector=app=labflow-files</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/resource-filtering/
namespace chọn: bai-5-4; selector: app=labflow-files; include-cluster-resources: (để trống = tự quyết)

SAO  Namespace              (cấp cụm) bai-5-4
 --  ConfigMap              bai-5-4/labflow-config
SAO  PersistentVolumeClaim  bai-5-4/labflow-uploads
SAO  Deployment             bai-5-4/labflow-files
 --  Service                bai-5-4/labflow-pg
 --  StatefulSet            bai-5-4/labflow-pg
SAO  Pod                    bai-5-4/labflow-files-…
SAO  PersistentVolume       (cấp cụm) pv của labflow-uploads
 --  Pod                    bai-5-4/labflow-pg-…
 --  PersistentVolumeClaim  bai-5-4/data-labflow-pg-0
 --  PersistentVolume       (cấp cụm) pv của data-labflow-pg-0
 --  PersistentVolumeClaim  bai-5-4/dump-labflow-pg-0
 --  PersistentVolume       (cấp cụm) pv của dump-labflow-pg-0
 --  Secret                 bai-5-4/labflow-pg
 --  Deployment             nhom-khac/web-khac
 --  ClusterRole            (cấp cụm) xem-tat-ca

5/16 đối tượng vào bản sao lưu</div>
<p>ConfigMap và Secret không mang nhãn đó nên rơi ra ngoài, dù ứng dụng cần chúng. Mô phỏng này bỏ qua ReplicaSet, ServiceAccount, Event và luật phụ của các plugin.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lọc bằng nhãn rồi tưởng đã lấy “cả ứng dụng”.</strong> Selector chỉ thấy đối tượng <em>mang</em> nhãn. Secret tạo bằng tay thường không có nhãn nào. Tránh: sao theo namespace; chỉ dùng selector khi đã kiểm danh sách bằng <code>velero backup describe &lt;tên&gt; --details</code>.</p></div>

<h3>5. Sao lưu volume: hai con đường</h3>
<table><thead><tr><th></th><th>Chụp ổ (snapshot)</th><th>Chép tệp (File System Backup)</th></tr></thead><tbody>
<tr><td>Ai làm</td><td>Hệ thống lưu trữ, qua plugin của nhà cung cấp hoặc CSI</td><td>node-agent đọc tệp, dùng công cụ Kopia</td></tr>
<tr><td>Cần gì</td><td>Driver hỗ trợ snapshot</td><td><code>velero install --use-node-agent</code>, Pod đang chạy và đã mount ổ</td></tr>
<tr><td>Bản sao nằm đâu</td><td>Thường trong chính hệ lưu trữ đó</td><td>Trong object storage</td></tr>
<tr><td>Trên kind (local-path)</td><td>Không dùng được</td><td>Được với ổ loại <code>local</code>, không được với <code>hostPath</code></td></tr>
</tbody></table>
<p><strong>CSI</strong> (Container Storage Interface: chuẩn cắm thêm hệ lưu trữ) có đối tượng <a href="https://kubernetes.io/docs/concepts/storage/volume-snapshots/" target="_blank" rel="noopener">VolumeSnapshot</a>. Với Velero v1.19, tài liệu yêu cầu bật <code>--features=EnableCSI</code> và đánh dấu một VolumeSnapshotClass bằng nhãn <code>velero.io/csi-volumesnapshot-class: "true"</code>. Thêm <code>--snapshot-move-data</code> thì dữ liệu của snapshot được chuyển sang object storage, không còn phụ thuộc vào hệ lưu trữ gốc. Lệnh mẫu cho cụm cloud (đoạn này không chạy trong bài — cần driver CSI có snapshot):</p>
<pre><code class="language-bash">velero backup create labflow-csi --include-namespaces bai-5-4 --snapshot-move-data</code></pre>
<p>Với <strong>File System Backup</strong> (viết tắt FSB; tài liệu v1.19 ghi tính năng ở mức beta, tức chưa coi là hoàn toàn ổn định), mặc định là <em>opt-in</em> (phải ghi tên mới sao): annotation <code>backup.velero.io/backup-volumes</code> trên Pod, giá trị là tên volume trong Pod. Kiểu <em>opt-out</em> (lấy hết trừ cái bị loại) bật bằng <code>--default-volumes-to-fs-backup</code>, loại trừ bằng <code>backup.velero.io/backup-volumes-excludes</code>.</p>

<h4>Cái bẫy riêng của kind</h4>
<p>FSB <strong>không hỗ trợ hostPath</strong> (volume trỏ thẳng vào một thư mục trên node). Mã nguồn bản 1.19 kiểm cả PV đứng sau PVC: PV kiểu hostPath thì bỏ qua và chỉ ghi một dòng cảnh báo. StorageClass <code>standard</code> của kind dùng local-path, và local-path mặc định tạo đúng PV kiểu <code>hostPath</code>. Vì vậy mỗi PVC của bài có annotation <code>volumeType: local</code>. Chương trình sau đi qua từng volume:</p>
<pre><code class="language-javascript">import { load, APP_FILES, workloads } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/');
const args = process.argv.slice(2);
const optOut = args.includes('--default-volumes-to-fs-backup');
const file = args.find((a) =&gt; a.endsWith('.yaml'));
const docs = file ? load(file) : APP_FILES.flatMap(load);
const list = (s) =&gt; (s ?? '').split(',').filter(Boolean);
console.log(&#96;manifest: &#36;{file ?? 'k8s/'}; cách chọn ổ: &#36;{optOut ? 'opt-out (mặc định lấy hết)' : 'opt-in (chỉ ổ được ghi tên)'}; StorageClass standard của kind: reclaimPolicy Delete&#96;);

for (const { w, volumes, annotations } of workloads(docs)) {
  console.log(&#96;&#92;n&#36;{w.kind}/&#36;{w.metadata.name}&#96;);
  for (const v of volumes) {
    if (v.secret || v.configMap) { console.log(&#96;  &#36;{v.name.padEnd(9)} Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ&#96;); continue; }
    // local-path-provisioner: PVC annotation volumeType, otherwise hostPath
    const type = v.emptyDir ? 'emptyDir' : (v.claim?.metadata.annotations?.volumeType ?? 'hostPath');
    const chosen = optOut
      ? !list(annotations['backup.velero.io/backup-volumes-excludes']).includes(v.name)
      : list(annotations['backup.velero.io/backup-volumes']).includes(v.name);
    const saved = chosen &amp;&amp; type !== 'hostPath';
    const backupText = !chosen ? 'không được chọn' : saved ? 'chép tệp vào kho' : 'BỎ QUA, chỉ cảnh báo (hostPath)';
    const restoreText = saved ? 'ổ mới + chép tệp về' : v.emptyDir ? 'thư mục trống' : 'ổ mới RỖNG';
    console.log(&#96;  &#36;{v.name.padEnd(9)} loại &#36;{type.padEnd(8)} | sao lưu: &#36;{backupText.padEnd(32)} | khôi phục: &#36;{restoreText}&#96;);
  }
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: k8s/; cách chọn ổ: opt-in (chỉ ổ được ghi tên); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  cache     loại emptyDir | sao lưu: không được chọn                  | khôi phục: thư mục trống

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại local    | sao lưu: không được chọn                  | khôi phục: ổ mới RỖNG
  dump      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về</div>
<p>Giờ tạo <code>extra/hong.yaml</code>: nối <code>k8s/files.yaml</code> và <code>k8s/postgres.yaml</code> bằng một dòng <code>---</code>, rồi (1) xoá mọi annotation <code>volumeType: local</code>, (2) đổi <code>backup-volumes: dump</code> thành <code>data</code>, (3) xoá bốn dòng <code>pre.hook…</code>.</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs extra/hong.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: extra/hong.yaml; cách chọn ổ: opt-in (chỉ ổ được ghi tên); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại hostPath | sao lưu: BỎ QUA, chỉ cảnh báo (hostPath)  | khôi phục: ổ mới RỖNG
  cache     loại emptyDir | sao lưu: không được chọn                  | khôi phục: thư mục trống

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại hostPath | sao lưu: BỎ QUA, chỉ cảnh báo (hostPath)  | khôi phục: ổ mới RỖNG
  dump      loại hostPath | sao lưu: không được chọn                  | khôi phục: ổ mới RỖNG</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “backup Completed” mà ổ khôi phục ra rỗng.</strong> Volume hostPath bị bỏ qua bằng <em>cảnh báo</em>, không phải lỗi. Khi khôi phục, PV không có dữ liệu sao lưu và có <code>reclaimPolicy: Delete</code> sẽ được cấp <em>mới và trống</em>. Pod chạy xanh, tệp biến mất. Tránh: đọc số Warnings, kiểm có đủ <code>PodVolumeBackup</code> cho từng volume, và luôn khôi phục thử rồi mở dữ liệu ra xem.</p></div>
<p>Còn opt-out thì sao?</p>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/03-volume.mjs --default-volumes-to-fs-backup</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/file-system-backup/ và .../restore-reference/
manifest: k8s/; cách chọn ổ: opt-out (mặc định lấy hết); StorageClass standard của kind: reclaimPolicy Delete

Deployment/labflow-files
  uploads   loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  cache     loại emptyDir | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về

StatefulSet/labflow-pg
  password  Secret/ConfigMap: sao như đối tượng, không phải dữ liệu ổ
  data      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về
  dump      loại local    | sao lưu: chép tệp vào kho                 | khôi phục: ổ mới + chép tệp về</div>
<p>Opt-out đỡ quên hơn, nhưng chép cả cache vô ích và cả thư mục dữ liệu Postgres đang chạy. Mục sau giải thích vì sao điều cuối nguy hiểm.</p>

<h3>6. Chép lúc app đang ghi, và hook</h3>
<p>FSB đọc hệ thống tệp <em>đang sống</em>. Tài liệu nói thẳng là kém nhất quán hơn snapshot, và Velero cũng nói bản sao lưu cụm không phải nguyên tử (không phải “chụp một phát tại một khoảnh khắc”). Liên tưởng: kiểm kho trong lúc người ta vẫn khuân hàng ra. Chương trình sau dùng tệp thật trên đĩa, sắp sẵn thứ tự chép và ghi:</p>
<pre><code class="language-javascript">// REAL files on disk. The order of "copy one file" and "app writes" is fixed so the result repeats
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';

const root = fileURLToPath(new URL('../../tmp/nhat-quan-5-4', import.meta.url));
const read = (p) =&gt; JSON.parse(fs.readFileSync(p, 'utf8'));
const write = (p, v) =&gt; fs.writeFileSync(p, JSON.stringify(v));
const TOTAL = 10;

function run(title, freeze) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(&#96;&#36;{root}/data&#96;, { recursive: true });
  fs.mkdirSync(&#96;&#36;{root}/copy&#96;);
  write(&#96;&#36;{root}/data/kho.json&#96;, { conLai: 10 });
  write(&#96;&#36;{root}/data/muon.json&#96;, []);
  const waiting = [];
  let frozen = false;
  const borrow = (who) =&gt; {
    if (frozen) { waiting.push(who); return; }            // the write has to wait
    const kho = read(&#96;&#36;{root}/data/kho.json&#96;);
    write(&#96;&#36;{root}/data/kho.json&#96;, { conLai: kho.conLai - 1 });
    write(&#96;&#36;{root}/data/muon.json&#96;, [...read(&#96;&#36;{root}/data/muon.json&#96;), who]);
  };

  borrow('An');
  if (freeze) frozen = true;                              // pre hook
  fs.copyFileSync(&#96;&#36;{root}/data/kho.json&#96;, &#96;&#36;{root}/copy/kho.json&#96;);
  borrow('Bình');                                         // a user clicks while the backup runs
  fs.copyFileSync(&#96;&#36;{root}/data/muon.json&#96;, &#96;&#36;{root}/copy/muon.json&#96;);
  if (freeze) { frozen = false; waiting.splice(0).forEach(borrow); }   // post hook

  const left = read(&#96;&#36;{root}/copy/kho.json&#96;).conLai;
  const out = read(&#96;&#36;{root}/copy/muon.json&#96;).length;
  console.log(&#96;&#36;{title}&#92;n  bản chép: còn &#36;{left} máy + đang mượn &#36;{out} = &#36;{left + out} (phải là &#36;{TOTAL}) -&gt; &#36;{left + out === TOTAL ? 'KHỚP' : 'LỆCH'}&#96;);
}

try {
  run('[1] chép từng tệp trong lúc app vẫn ghi', false);
  run('[2] tạm dừng ghi trước khi chép, mở lại sau khi chép', true);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/06-nhat-quan.mjs</code></pre>
<div class="out">[1] chép từng tệp trong lúc app vẫn ghi
  bản chép: còn 9 máy + đang mượn 2 = 11 (phải là 10) -&gt; LỆCH
[2] tạm dừng ghi trước khi chép, mở lại sau khi chép
  bản chép: còn 9 máy + đang mượn 1 = 10 (phải là 10) -&gt; KHỚP</div>
<p>Không tệp nào bị hỏng, nhưng hai tệp thuộc hai thời điểm khác nhau. Cơ sở dữ liệu có hàng nghìn tệp liên quan nhau, nên đừng sao thẳng thư mục dữ liệu đang chạy.</p>
<p><strong>Hook</strong> (móc: lệnh Velero chạy trong container trước hoặc sau khi sao một Pod) giải quyết chỗ này. Manifest của bài dùng pre hook gọi <code>pg_dump</code> ghi ra ổ <code>dump</code>, rồi chỉ sao ổ đó:</p>
<p>Nếu làm theo cách [2] của demo thì cần một cặp annotation: <code>pre.hook.backup.velero.io/command</code> để dừng ghi và <code>post.hook.backup.velero.io/command</code> để mở lại; bài chọn cách khác là dump ra tệp, không phải dừng ghi, nên manifest không cần post hook.</p>
<ul>
<li>Lệnh không chạy qua shell, nên muốn dùng <code>&amp;&amp;</code> phải viết mảng JSON <code>["/bin/sh", "-c", "…"]</code>.</li>
<li><code>on-error</code> mặc định <code>Fail</code>; <code>timeout</code> mặc định 30 giây. Bài đặt 120 giây. Hãy đo thời gian dump thật của bạn.</li>
<li>Ghi ra <code>.tmp</code> rồi mới đổi tên, để một lượt dump dở không đè lên bản tốt.</li>
<li>Trong container của ảnh <code>postgres</code> chính thức, kết nối nội bộ qua socket không hỏi mật khẩu, nên hook không cần mật khẩu.</li>
<li>Ổ <code>data</code> không được sao. Khôi phục ra ổ trống, Postgres khởi tạo mới, rồi bạn <code>pg_restore</code> từ <code>dump</code>.</li>
</ul>
<p>Cách này cho một mốc mỗi lượt sao lưu. Cần khôi phục tới từng phút thì vẫn phải lưu trữ WAL (<a href="/courses/postgresql/learn?lessonSlug=postgresql-15-2-wal-pitr">PostgreSQL 15.2</a>).</p>

<h3>7. Lịch và thời gian giữ</h3>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-dem
  namespace: velero
spec:
  schedule: "CRON_TZ=Asia/Ho_Chi_Minh 0 2 * * *"
  useOwnerReferencesInBackup: false
  template:
    includedNamespaces:
      - bai-5-4
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<p><code>schedule</code> viết kiểu cron (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>), tiền tố <code>CRON_TZ=</code> chọn múi giờ. <code>template</code> là phần thân của Backup. Bản sao sinh ra có tên <code>&lt;tên schedule&gt;-&lt;YYYYMMDDhhmmss&gt;</code>. Hết <code>ttl</code>, bộ dọn (mặc định chạy mỗi giờ) xoá đối tượng, tệp trong kho và snapshot. Điều đáng sợ: bộ dọn xoá theo tuổi, <em>không cần biết</em> các lượt mới có thành công hay không.</p>
<pre><code class="language-javascript">import { load } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/');
const [s] = load('velero/schedule.yaml');
const arg = (name, def) =&gt; Number(process.argv.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.split('=')[1] ?? def);
const failFrom = arg('hong-tu', 6);                                   // first day whose backup fails
const ttlHours = Number(s.spec.template.ttl.split('h')[0]);
const [minute, hour] = s.spec.schedule.replace(/^CRON_TZ=&#92;S+ /, '').split(' ').map(Number);
console.log(&#96;Schedule &#36;{s.metadata.name}: mỗi ngày &#36;{hour}:&#36;{String(minute).padStart(2, '0')}, ttl &#36;{ttlHours} giờ; từ ngày &#36;{failFrom} mọi lượt đều hỏng&#96;);
console.log(&#96;tên bản sao có dạng &#36;{s.metadata.name}-&lt;YYYYMMDDhhmmss&gt;&#92;n&#96;);

// Look at the bucket every day at 09:00. GC runs hourly by default, so expired ones are gone
const at = (day, h) =&gt; (day - 1) * 24 + h;
for (let day = 4; day &lt;= 14; day += 1) {
  const now = at(day, 9);
  const alive = [];
  for (let d = 1; d &lt;= day; d += 1) {
    const born = at(d, hour);
    if (born &lt;= now &amp;&amp; born + ttlHours &gt; now) alive.push({ day: d, ok: d &lt; failFrom });
  }
  const good = alive.filter((b) =&gt; b.ok);
  const newest = good.at(-1);
  const note = newest ? &#96;bản tốt mới nhất: ngày &#36;{newest.day} (cũ &#36;{Math.floor((now - at(newest.day, hour)) / 24)} ngày)&#96; : 'KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC';
  console.log(&#96;ngày &#36;{String(day).padStart(2)}: &#36;{good.length} bản dùng được — &#36;{note}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/05-lich.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/
Schedule labflow-dem: mỗi ngày 2:00, ttl 168 giờ; từ ngày 6 mọi lượt đều hỏng
tên bản sao có dạng labflow-dem-&lt;YYYYMMDDhhmmss&gt;

ngày  4: 4 bản dùng được — bản tốt mới nhất: ngày 4 (cũ 0 ngày)
ngày  5: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 0 ngày)
ngày  6: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 1 ngày)
ngày  7: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 2 ngày)
ngày  8: 4 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 3 ngày)
ngày  9: 3 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 4 ngày)
ngày 10: 2 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 5 ngày)
ngày 11: 1 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 6 ngày)
ngày 12: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC
ngày 13: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC
ngày 14: 0 bản dùng được — KHÔNG CÒN BẢN NÀO DÙNG ĐƯỢC</div>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/05-lich.mjs --hong-tu=99</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/api-types/schedule/ và .../how-velero-works/
Schedule labflow-dem: mỗi ngày 2:00, ttl 168 giờ; từ ngày 99 mọi lượt đều hỏng
tên bản sao có dạng labflow-dem-&lt;YYYYMMDDhhmmss&gt;

ngày  4: 4 bản dùng được — bản tốt mới nhất: ngày 4 (cũ 0 ngày)
ngày  5: 5 bản dùng được — bản tốt mới nhất: ngày 5 (cũ 0 ngày)
ngày  6: 6 bản dùng được — bản tốt mới nhất: ngày 6 (cũ 0 ngày)
ngày  7: 7 bản dùng được — bản tốt mới nhất: ngày 7 (cũ 0 ngày)
ngày  8: 7 bản dùng được — bản tốt mới nhất: ngày 8 (cũ 0 ngày)
ngày  9: 7 bản dùng được — bản tốt mới nhất: ngày 9 (cũ 0 ngày)
ngày 10: 7 bản dùng được — bản tốt mới nhất: ngày 10 (cũ 0 ngày)
ngày 11: 7 bản dùng được — bản tốt mới nhất: ngày 11 (cũ 0 ngày)
ngày 12: 7 bản dùng được — bản tốt mới nhất: ngày 12 (cũ 0 ngày)
ngày 13: 7 bản dùng được — bản tốt mới nhất: ngày 13 (cũ 0 ngày)
ngày 14: 7 bản dùng được — bản tốt mới nhất: ngày 14 (cũ 0 ngày)</div>
<p>Mô phỏng giả định lượt hỏng không cho bản nào dùng được và mỗi ngày đúng một lượt. Bài học: cảnh báo theo <em>tuổi của bản thành công gần nhất</em>, và đặt ngưỡng ngắn hơn nhiều so với <code>ttl</code>. Với lịch mỗi ngày, mất tối đa gần 24 giờ dữ liệu (RPO).</p>

<h3>8. Khôi phục không phải tua ngược thời gian</h3>
<p>Tài liệu v1.19: mặc định khôi phục <em>không phá huỷ</em>. Đối tượng đã tồn tại thì bị bỏ qua. <code>--existing-resource-policy=update</code> sẽ thử vá đối tượng đã có cho giống bản sao (ServiceAccount là ngoại lệ, luôn được gộp). Thứ tạo sau khi sao lưu không bị xoá. Thứ tự tạo mặc định đi từ nền lên: CRD, Namespace, StorageClass, … PV, PVC, … Secret, ConfigMap, … Pod, ReplicaSet, … Service.</p>
<pre><code class="language-javascript">import { load, APP_FILES } from './lib.mjs';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/');
const [restore] = load('velero/restore.yaml');
const policy = process.argv[2] ?? restore.spec.existingResourcePolicy ?? 'none';
// Part of the documented default restore order, in the documented sequence
const ORDER = ['Namespace', 'PersistentVolume', 'PersistentVolumeClaim', 'ServiceAccount', 'Secret', 'ConfigMap', 'Pod', 'ReplicaSet', 'Service'];
const rank = (k) =&gt; (ORDER.includes(k) ? ORDER.indexOf(k) : ORDER.length);

const backup = APP_FILES.flatMap(load).map((d) =&gt; ({ kind: d.kind, name: d.metadata.name, value: JSON.stringify(d.data ?? d.spec ?? {}) }));
backup.push({ kind: 'Secret', name: 'labflow-pg', value: 'x' });
// The cluster NOW, same namespace: someone changed the ConfigMap, deleted a Deployment, added a new object
const live = new Map(backup.map((o) =&gt; [&#96;&#36;{o.kind}/&#36;{o.name}&#96;, o.value]));
live.set('ConfigMap/labflow-config', '{"MAX_BORROW_DAYS":"700"}');
live.delete('Deployment/labflow-files');
live.set('ConfigMap/them-sau-khi-sao-luu', '{}');

console.log(&#96;khôi phục vào chính namespace cũ, existingResourcePolicy=&#36;{policy}&#92;n&#96;);
const todo = [...backup].sort((a, b) =&gt; rank(a.kind) - rank(b.kind) || a.kind.localeCompare(b.kind));
for (const o of todo) {
  const key = &#96;&#36;{o.kind}/&#36;{o.name}&#96;;
  let action;
  if (!live.has(key)) action = 'TẠO LẠI';
  else if (live.get(key) === o.value) action = 'đã có, giống hệt: không đổi gì';
  else if (policy === 'none') action = 'đã có, KHÁC bản sao: bỏ qua, giữ bản đang chạy';
  else action = 'đã có, KHÁC bản sao: thử vá cho giống bản sao';
  console.log(&#96;&#36;{key.padEnd(40)} &#36;{action}&#96;);
}
for (const key of live.keys()) {
  if (!backup.some((o) =&gt; &#96;&#36;{o.kind}/&#36;{o.name}&#96; === key)) console.log(&#96;&#36;{key.padEnd(40)} không có trong bản sao: Velero KHÔNG xoá&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/04-restore.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/
khôi phục vào chính namespace cũ, existingResourcePolicy=none

Namespace/bai-5-4                        đã có, giống hệt: không đổi gì
PersistentVolumeClaim/labflow-uploads    đã có, giống hệt: không đổi gì
Secret/labflow-pg                        đã có, giống hệt: không đổi gì
ConfigMap/labflow-config                 đã có, KHÁC bản sao: bỏ qua, giữ bản đang chạy
Service/labflow-pg                       đã có, giống hệt: không đổi gì
Deployment/labflow-files                 TẠO LẠI
StatefulSet/labflow-pg                   đã có, giống hệt: không đổi gì
ConfigMap/them-sau-khi-sao-luu           không có trong bản sao: Velero KHÔNG xoá</div>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/04-restore.mjs update</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo velero.io/docs/v1.19/restore-reference/
khôi phục vào chính namespace cũ, existingResourcePolicy=update

Namespace/bai-5-4                        đã có, giống hệt: không đổi gì
PersistentVolumeClaim/labflow-uploads    đã có, giống hệt: không đổi gì
Secret/labflow-pg                        đã có, giống hệt: không đổi gì
ConfigMap/labflow-config                 đã có, KHÁC bản sao: thử vá cho giống bản sao
Service/labflow-pg                       đã có, giống hệt: không đổi gì
Deployment/labflow-files                 TẠO LẠI
StatefulSet/labflow-pg                   đã có, giống hệt: không đổi gì
ConfigMap/them-sau-khi-sao-luu           không có trong bản sao: Velero KHÔNG xoá</div>
<p>Mô phỏng chỉ so nội dung khai báo, không mô phỏng việc vá thất bại hay dữ liệu volume. Nếu muốn “đúng như lúc đó”, hãy khôi phục vào chỗ trống: namespace mới, hoặc xoá namespace hỏng trước (sau khi đã chắc bản sao đọc được).</p>
<p><strong>Khôi phục sang namespace khác</strong> dùng <code>namespaceMapping</code>. Đây là cách diễn tập an toàn nhất trên cùng cụm (<code>velero/restore.yaml</code>):</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Restore
metadata:
  name: labflow-dien-tap
  namespace: velero
spec:
  backupName: labflow-tay
  namespaceMapping:
    bai-5-4: bai-5-4-thu
  existingResourcePolicy: none</code></pre>
<p>Tới đây bạn đã có đủ bốn tệp trong <code>velero/</code> (<code>location.yaml</code> ở mục 2, <code>backup.yaml</code> ở mục 4, <code>schedule.yaml</code> ở mục 7, <code>restore.yaml</code> vừa in) và ba tệp trong <code>k8s/</code> chứa đối tượng. Tạo đủ các tệp này rồi mới chạy chương trình liệt kê, vì thiếu một tệp là nó dừng với lỗi <code>ENOENT</code> (không tìm thấy tệp):</p>
<pre><code class="language-javascript">import { load, APP_FILES } from './lib.mjs';

const files = [...APP_FILES, 'velero/location.yaml', 'velero/backup.yaml', 'velero/schedule.yaml', 'velero/restore.yaml'];
for (const f of files) {
  console.log(&#96;&#36;{f.padEnd(22)} &#36;{load(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/01-doc-yaml.mjs</code></pre>
<div class="out">k8s/namespace.yaml     Namespace/bai-5-4
k8s/files.yaml         ConfigMap/labflow-config  PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
k8s/postgres.yaml      Service/labflow-pg  StatefulSet/labflow-pg
velero/location.yaml   BackupStorageLocation/default
velero/backup.yaml     Backup/labflow-tay
velero/schedule.yaml   Schedule/labflow-dem
velero/restore.yaml    Restore/labflow-dien-tap</div>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Tạo lại Namespace, PVC, Secret, ConfigMap</div><div class="lz-nsub">Tên namespace được đổi theo bảng ánh xạ.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Tạo Pod, thêm init container restore-wait</div><div class="lz-nsub">Init container chạy trước và chờ node-agent chép tệp về ổ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Container chính khởi động</div><div class="lz-nsub">Ổ có FSB đã đầy dữ liệu; ổ không được sao thì trống.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Bạn nạp CSDL và đối chiếu</div><div class="lz-nsub">pg_restore từ ổ dump, đếm dòng, mở tệp, rồi mới gọi là đạt.</div></div></div>
</div>
<p><strong>Nếu mất cả cụm thì sao?</strong> Dựng cụm mới, cài Velero trỏ vào <em>cùng kho</em>, đặt BSL thành chỉ đọc, chờ đồng bộ, rồi <code>velero restore create --from-backup &lt;tên&gt;</code>. Tài liệu khuyên đặt chỉ đọc trong lúc khôi phục để không có bản nào bị tạo hay xoá. Cụm mới cần phục vụ cùng phiên bản API của các đối tượng đã sao, và cần đúng mật khẩu kho FSB (mục 9). NodePort do cụm tự cấp sẽ được cấp lại.</p>
<div class="callout danger"><p><strong>Khôi phục production vào chỗ thử là nhân bản cả chìa khoá.</strong> Secret thật đi theo. CronJob đi theo và sẽ chạy đúng giờ. App thử có thể gửi email thật hoặc ghi vào kho thật. cuongthai.com ngày 10/10/2026 đã chạy test ở máy cá nhân với khoá R2 thật: rác nằm trên bucket production (dọn tay 98 tệp), và một lượt tự động gửi email thật ra ngoài. Đó không phải sự cố Velero, nhưng cùng một cơ chế. Phòng: diễn tập trong cụm cách ly, thay Secret bằng giá trị giả trước khi cho app chạy, hoặc không khôi phục workload gọi ra ngoài.</p></div>

<h3>9. Góc kẻ xấu: bản sao lưu là chìa khoá của cả cụm</h3>
<p>Velero chép Secret vào tệp nén như mọi đối tượng khác. Bố cục tệp theo tài liệu là <code>resources/&lt;loại&gt;/namespaces/&lt;ns&gt;/&lt;tên&gt;.json</code>. Bài tự dựng một tệp theo bố cục đó để bạn thấy cái gì đọc được:</p>
<pre><code class="language-javascript">// REAL kubectl (client only) + REAL tar. The folder layout follows velero.io/docs/v1.19/output-file-format/
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const run = (cmd, ...args) =&gt; execFileSync(cmd, args, { env, encoding: 'utf8' });
const root = fileURLToPath(new URL('../../tmp/tar-5-4', import.meta.url));
const dir = 'resources/secrets/namespaces/bai-5-4';

try {
  console.log('$ kubectl kustomize chay/k8s-5-4-sao-luu/k8s  (chỉ in kind/tên)');
  console.log(yaml.loadAll(run('kubectl', 'kustomize', 'chay/k8s-5-4-sao-luu/k8s')).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('&#92;n'));

  fs.mkdirSync(&#96;&#36;{root}/&#36;{dir}&#96;, { recursive: true });
  fs.writeFileSync(&#96;&#36;{root}/&#36;{dir}/labflow-pg.json&#96;, run('kubectl', 'create', 'secret', 'generic', 'labflow-pg', '-n', 'bai-5-4', '--from-literal=password=chi-de-hoc', '--dry-run=client', '-o', 'json'));
  run('tar', '-czf', &#96;&#36;{root}/ban-sao.tar.gz&#96;, '-C', root, &#96;&#36;{dir}/labflow-pg.json&#96;);

  console.log('&#92;n(tệp nén dưới đây do bài tự dựng theo bố cục của Velero, KHÔNG phải do Velero tạo)');
  console.log('$ tar -tzf ban-sao.tar.gz');
  process.stdout.write(run('tar', '-tzf', &#96;&#36;{root}/ban-sao.tar.gz&#96;));
  const secret = JSON.parse(run('tar', '-xzOf', &#96;&#36;{root}/ban-sao.tar.gz&#96;, &#96;&#36;{dir}/labflow-pg.json&#96;));
  console.log(&#96;data.password trong tệp: &#36;{secret.data.password}&#96;);
  console.log(&#96;giải mã base64        : &#36;{Buffer.from(secret.data.password, 'base64').toString()}&#96;);
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-4-sao-luu/07-trong-ban-sao.mjs</code></pre>
<div class="out">$ kubectl kustomize chay/k8s-5-4-sao-luu/k8s  (chỉ in kind/tên)
Namespace/bai-5-4
ConfigMap/labflow-config
Service/labflow-pg
PersistentVolumeClaim/labflow-uploads
Deployment/labflow-files
StatefulSet/labflow-pg

(tệp nén dưới đây do bài tự dựng theo bố cục của Velero, KHÔNG phải do Velero tạo)
$ tar -tzf ban-sao.tar.gz
resources/secrets/namespaces/bai-5-4/labflow-pg.json
data.password trong tệp: Y2hpLWRlLWhvYw==
giải mã base64        : chi-de-hoc</div>
<ul>
<li><strong>Đọc được bucket là đọc được Secret.</strong> base64 chỉ là bảng mã (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>). Phòng: bucket riêng tư, bật mã hoá phía kho, khoá riêng cho Velero.</li>
<li><strong>Mật khẩu kho FSB mặc định là chung.</strong> Tài liệu cảnh báo: ai vào được kho đều giải mã được. Đổi khoá <code>repository-password</code> trong Secret <code>velero-repo-credentials</code> <em>trước</em> lượt sao lưu đầu tiên; đổi sau thì bản cũ không đọc được. Cất mật khẩu ngoài cụm. Mật khẩu này chỉ mã hoá dữ liệu volume trong kho Kopia, không mã hoá tệp nén tài nguyên có chứa Secret, nên vẫn phải bật mã hoá phía kho và siết quyền đọc bucket.</li>
<li><strong>Kẻ tống tiền xoá bản sao trước.</strong> Nếu khoá trong cụm xoá được kho thì chiếm cụm là xoá được đường lui. Tư duy này đã học ở <a href="/courses/web-security/learn?lessonSlug=sec-9-4-sao-luu">Web Security 9.4</a>. Lưu ý: tài liệu Velero nói tính năng khoá bất biến của kho (object lock) không được hỗ trợ chung, hãy thử kỹ; cách an toàn hơn là một bản chép phụ do hệ khác kéo đi.</li>
<li><strong>Quyền của Velero rất lớn.</strong> <code>velero install</code> mặc định gắn ServiceAccount <code>velero</code> vào ClusterRole <code>cluster-admin</code>. Ai tạo được <code>Restore</code> trong namespace <code>velero</code> là mượn được quyền đó. Khoá namespace này bằng RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</li>
</ul>
<p><strong>Sự cố thật:</strong> ngày 31/01/2017, một kỹ sư GitLab xoá nhầm thư mục dữ liệu PostgreSQL trên máy chính (định xoá máy phụ). Theo bản mổ xẻ của chính GitLab, bản <code>pg_dump</code> hằng ngày lên S3 đã hỏng từ trước do lệch phiên bản, email báo lỗi bị từ chối nên không ai thấy; họ khôi phục từ một ảnh chụp LVM cũ khoảng sáu giờ. Sự cố này không liên quan Kubernetes, nhưng đúng hai chỗ của bài: hỏng im lặng và chưa khôi phục thử. Sẽ học kỹ ở khoá <a href="/courses/van-hanh-he-thong-lon">vận hành hệ thống lớn</a>.</p>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">sổ gốc</span><span class="lz-d">Giữ Backup, Restore, Schedule; là nơi Velero đọc và tạo lại tài nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Velero server</span><span class="lz-t">controller</span><span class="lz-d">Một Pod trong namespace velero, điều hoà các đối tượng trên.</span></div>
<div class="lz-step"><span class="lz-k">node-agent</span><span class="lz-t">chép tệp</span><span class="lz-d">DaemonSet đọc volume qua thư mục Pod của kubelet.</span></div>
<div class="lz-step"><span class="lz-k">Kubelet</span><span class="lz-t">chạy</span><span class="lz-d">Thực thi lệnh hook (được gửi qua API server), chạy restore-wait.</span></div>
<div class="lz-step"><span class="lz-k">Scheduler + CoreDNS</span><span class="lz-t">xếp chỗ, tìm tên</span><span class="lz-d">Scheduler chọn node cho Pod được khôi phục; CoreDNS phân giải minio.velero.svc.</span></div>
</div>

<h3>11. Chạy thử từng bước trên cụm kind</h3>
<p><strong>Bước 1 — cài CLI và kho thử.</strong> macOS dùng <code>brew install velero</code>, Windows <code>choco install velero</code>, hoặc tải bản phát hành trên GitHub của Velero. Tải thêm tệp nén bản phát hành vì thư mục <code>examples/</code> nằm trong đó. Tạo tệp <code>credentials-velero</code> (tài khoản mẫu công khai của ví dụ, chỉ để học):</p>
<pre><code class="language-text">[default]
aws_access_key_id = minio
aws_secret_access_key = minio123</code></pre>
<p>Chạy trong thư mục đã giải nén (nơi có <code>examples/</code> và tệp trên):</p>
<pre><code class="language-bash">kubectl config current-context        # phải là cụm kind của bạn
kubectl apply -f examples/minio/00-minio-deployment.yaml
velero install --provider aws &#92;
  --plugins velero/velero-plugin-for-aws:v1.15.0 &#92;
  --bucket velero --secret-file ./credentials-velero &#92;
  --use-volume-snapshots=false --use-node-agent &#92;
  --backup-location-config region=minio,s3ForcePathStyle="true",s3Url=http://minio.velero.svc:9000 &#92;
  --wait
kubectl -n velero rollout status daemonset/node-agent
velero backup-location get</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod velero, node-agent và minio chạy; BSL <code>default</code> có phase <code>Available</code>. Plugin <code>v1.15.x</code> đi với Velero <code>v1.19.x</code>; CLI của bạn khác bản thì tra bảng tương thích trong README của plugin. Tệp ví dụ MinIO dùng ảnh tag <code>latest</code> và cất vào <code>emptyDir</code>: xoá Pod MinIO là mất sạch bản sao. <strong>Đạt khi:</strong> <code>velero backup-location get</code> báo Available.</p></div>
<p><strong>Bước 2 — dựng ứng dụng, ghi dữ liệu.</strong> Trước hết <code>cd</code> về thư mục chứa <code>chay/</code>: Bước 1 chạy trong thư mục giải nén Velero, còn các đường dẫn <code>chay/…</code> từ đây trở đi chỉ đúng khi bạn đã quay lại.</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/k8s/namespace.yaml
kubectl -n bai-5-4 create secret generic labflow-pg --from-literal=password=chi-de-hoc
kubectl apply -k chay/k8s-5-4-sao-luu/k8s
kubectl -n bai-5-4 rollout status statefulset/labflow-pg
kubectl -n bai-5-4 rollout status deployment/labflow-files
kubectl -n bai-5-4 exec deploy/labflow-files -- sh -c 'echo "An muon may do A01" &gt; /data/phieu-muon.txt'
kubectl -n bai-5-4 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"
kubectl get pv -o custom-columns=CLAIM:.spec.claimRef.name,LOCAL:.spec.local.path,HOSTPATH:.spec.hostPath.path</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> ở lệnh cuối, ba PVC của bài có đường dẫn ở cột LOCAL và cột HOSTPATH trống. Nếu ngược lại, bản local-path của kind bạn dùng không nhận annotation: dừng lại, vì FSB sẽ bỏ qua các ổ này. <strong>Đạt khi:</strong> ba dòng đều là LOCAL.</p></div>
<p><strong>Bước 3 — sao lưu và soi.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/backup.yaml
velero backup get                      # chạy lại tới khi hết InProgress
velero backup describe labflow-tay
kubectl -n velero get podvolumebackups
kubectl -n velero logs deployment/velero | grep -i hostpath</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trạng thái <code>Completed</code>; hai đối tượng PodVolumeBackup (ổ <code>uploads</code> và ổ <code>dump</code>); hook được tính là đã thử và không hỏng; lệnh grep không ra dòng nào. <strong>Đạt khi:</strong> đủ hai PodVolumeBackup hoàn tất, Errors 0, và bạn đã đọc hết các Warnings.</p></div>
<p>Muốn xem <code>velero backup logs</code> hay <code>describe --details</code> từ máy mình thì CLI phải tải tệp từ kho, mà tên <code>minio.velero.svc</code> chỉ có trong cụm. Mở hai cửa sổ:</p>
<pre><code class="language-bash">kubectl -n velero port-forward svc/minio 9000:9000        # cửa sổ 1, để chạy
kubectl -n velero patch backupstoragelocation default --type merge &#92;
  -p '{"spec":{"config":{"publicUrl":"http://localhost:9000"}}}'   # cửa sổ 2
velero backup describe labflow-tay --details</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> danh sách từng loại tài nguyên đã sao, có Secret <code>bai-5-4/labflow-pg</code>. <strong>Đạt khi:</strong> bạn chỉ ra được Secret và hai volume trong bản mô tả.</p></div>
<p><strong>Bước 4 — diễn tập khôi phục sang namespace khác.</strong></p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/restore.yaml
velero restore get                     # chờ Completed
kubectl -n bai-5-4-thu rollout status statefulset/labflow-pg
kubectl -n bai-5-4-thu rollout status deployment/labflow-files
kubectl -n bai-5-4-thu exec deploy/labflow-files -- cat /data/phieu-muon.txt
kubectl -n bai-5-4-thu exec labflow-pg-0 -- pg_restore --exit-on-error -U labflow -d labflow /dump/labflow.dump
kubectl -n bai-5-4-thu exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod được khôi phục có thêm init container <code>restore-wait</code>; tệp phiếu mượn đúng nội dung; trước <code>pg_restore</code> bảng chưa tồn tại, sau đó đếm ra 100. <strong>Đạt khi:</strong> cả tệp lẫn con số 100 đều đúng, và bạn ghi lại mất bao nhiêu phút (đó là RTO đo được).</p></div>
<p><strong>Bước 5 — sự cố “thật”.</strong> Chỉ làm sau khi Bước 4 đạt. Lệnh đầu xoá sạch namespace của bài, kể cả ổ:</p>
<pre><code class="language-bash">kubectl delete namespace bai-5-4
kubectl -n velero patch backupstoragelocation default --type merge -p '{"spec":{"accessMode":"ReadOnly"}}'
velero restore create cuu-ho --from-backup labflow-tay --wait
kubectl -n velero patch backupstoragelocation default --type merge -p '{"spec":{"accessMode":"ReadWrite"}}'
kubectl -n bai-5-4 rollout status deployment/labflow-files
kubectl -n bai-5-4 exec deploy/labflow-files -- cat /data/phieu-muon.txt
kubectl -n bai-5-4 rollout status statefulset/labflow-pg
kubectl -n bai-5-4 exec labflow-pg-0 -- pg_restore --exit-on-error -U labflow -d labflow /dump/labflow.dump
kubectl -n bai-5-4 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> namespace trở lại, tệp phiếu mượn còn nguyên; CSDL trống cho tới khi lệnh <code>pg_restore</code> chạy xong. Chú ý namespace lần này là <code>bai-5-4</code>, không phải <code>bai-5-4-thu</code> như Bước 4. <strong>Đạt khi:</strong> đọc được tệp và lệnh đếm cuối ra đủ 100 dòng.</p></div>
<p><strong>Bước 6 — bật lịch và thử ngay.</strong> Apply <code>velero/schedule.yaml</code> (mục 7), rồi tạo một bản sao từ khuôn của lịch để không phải chờ tới 02:00:</p>
<pre><code class="language-bash">kubectl apply -f chay/k8s-5-4-sao-luu/velero/schedule.yaml
velero schedule get
velero backup create --from-schedule labflow-dem
velero backup get                      # tìm bản tên labflow-dem-…, chạy lại tới khi hết InProgress</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>velero schedule get</code> liệt kê <code>labflow-dem</code> ở trạng thái <code>Enabled</code>; có thêm một bản tên <code>labflow-dem-&lt;thời điểm&gt;</code>. Lệnh <code>--from-schedule</code> chỉ chứng minh phần <code>template</code> chạy được, chưa chứng minh cron tự nổ: sau 02:00 (giờ Việt Nam) kế tiếp, khi cụm và MinIO vẫn đang bật, chạy lại <code>velero backup get</code> và tìm một bản mới bạn không tự tạo. <strong>Đạt khi:</strong> bản tạo từ lịch báo <code>Completed</code>.</p></div>
<p><strong>Dọn dẹp:</strong> <code>kubectl delete namespace bai-5-4 bai-5-4-thu</code> rồi <code>velero uninstall</code>. MinIO của ví dụ cũng nằm trong namespace <code>velero</code>: kiểm bằng <code>kubectl get ns</code>, còn thì <code>kubectl delete namespace velero</code>.</p>

<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li>Velero, BSL và Schedule nằm trong Git và được review như mã; cài bằng Helm hoặc GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>) chứ không gõ tay trên production.</li>
<li>Kho sao lưu ở <em>tài khoản hoặc vùng khác</em> với cụm, quyền xoá rất hẹp.</li>
<li>Mỗi namespace có bảng RPO/RTO và chủ sở hữu. dev có thể không sao, production sao dày và giữ lâu.</li>
<li>Cảnh báo cho: lượt PartiallyFailed hoặc Failed, Warnings tăng, và quá lâu chưa có bản Completed (<a href="/courses/observability-monitoring">khoá Observability</a>).</li>
<li>Diễn tập theo lịch vào cụm cách ly, bấm giờ, ghi vào runbook (sổ tay xử lý sự cố).</li>
<li>Trước khi nâng cụm (mỗi bản minor được vá khoảng một năm): tạo một bản sao lưu mới, và kiểm bản Velero đang dùng hỗ trợ bản Kubernetes đích.</li>
<li>Dev thường chỉ được đọc production; tạo Restore là quyền của người trực.</li>
<li>Dung lượng kho theo namespace được theo dõi, vì giữ lâu là tốn tiền.</li>
</ul>

<h3>13. Với cuongthai.com: khi nào KHÔNG cần Velero</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, nên không có tài nguyên Kubernetes nào để sao. Danh sách tương đương <em>nên có</em> cho kiểu hệ thống này (hãy tự kiểm từng dòng): file Compose và cấu hình nginx nằm trong Git; PostgreSQL được dump theo lịch và chép khỏi máy; bí mật có bản cất riêng; ảnh và video trên R2 được tính riêng, vì kho giữ tệp nhưng xoá nhầm vẫn là xoá. Ngày 18/08/2026 một lần deploy chết vì <code>no space left on device</code>: bài học kèm theo là đừng để bản sao lưu duy nhất nằm trên chính đĩa đó. Velero đáng dùng khi bạn đã có cụm, trong cụm có thứ không dựng lại được từ Git (ổ dữ liệu, đối tượng do operator hoặc người dùng tạo ra), và có người nhận cảnh báo khi nó hỏng.</p>
<div class="note-ct">Cụm kind của đồ án mà mọi thứ dựng lại được bằng <code>kubectl apply -k</code> và dữ liệu là dữ liệu giả thì không cần Velero. Làm nó để <em>học khôi phục</em>. Mốc dự án LabFlow chương 5 nằm ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">lab 5.5</a>.</div>

<h3>14. Phỏng vấn viên sẽ hỏi</h3>
<h4>Intern/fresher — Manifest đã ở Git, còn sao lưu cụm làm gì?</h4>
<p><strong>Trả lời mẫu:</strong> “Git giữ thứ tôi khai báo, không giữ dữ liệu trong volume, cũng không giữ Secret tạo tay hay đối tượng sinh lúc chạy.” <strong>Đào sâu:</strong> vì sao không đưa luôn Secret vào Git? Vì lịch sử Git khó xoá; dùng Sealed Secrets hoặc External Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-3-sealed">bài 4.3</a>). <strong>Lỗi hay gặp:</strong> “có replicas rồi nên khỏi sao lưu”.</p>
<h4>1–2 năm — Velero khác ảnh chụp etcd chỗ nào?</h4>
<p><strong>Trả lời mẫu:</strong> “Ảnh etcd là cả kho trạng thái, khôi phục cả cụm về một mốc, không có dữ liệu volume. Velero đi qua API, chọn được theo namespace, chuyển được sang cụm khác, và sao được volume.” <strong>Đào sâu:</strong> vì sao EKS hay GKE người ta không dùng ảnh etcd? Vì control plane do nhà cung cấp giữ. <strong>Lỗi hay gặp:</strong> nói ảnh etcd có dữ liệu Postgres.</p>
<h4>1–2 năm — Restore báo Completed nhưng app vẫn chạy cấu hình hỏng. Vì sao?</h4>
<p><strong>Trả lời mẫu:</strong> “Mặc định Velero bỏ qua đối tượng đã tồn tại. Tôi khôi phục vào namespace trống, hoặc cân nhắc <code>--existing-resource-policy=update</code>.” <strong>Đào sâu:</strong> vì sao mặc định không ghi đè? Để một lần khôi phục không phá thứ đang chạy tốt. <strong>Lỗi hay gặp:</strong> nghĩ restore là quay ngược cả namespace.</p>
<h4>3+ năm — Thiết kế sao lưu cho một cụm có cơ sở dữ liệu.</h4>
<p><strong>Trả lời mẫu:</strong> “Tách lớp: CSDL sao bằng công cụ của nó (WAL, bản chụp nền) ra kho ngoài; Velero lo tài nguyên và volume tệp; GitOps dựng lại ứng dụng; diễn tập theo RPO/RTO.” <strong>Đào sâu:</strong> thứ tự khôi phục? Hạ tầng cụm, CRD và operator, dữ liệu, rồi mới tới ứng dụng ghi dữ liệu. Vì sao? Để app không ghi vào CSDL rỗng. <strong>Lỗi hay gặp:</strong> chỉ nói công cụ, không nói cách chứng minh khôi phục được.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Tạo <code>extra/hong.yaml</code> như mục 5, chạy <code>node chay/k8s-5-4-sao-luu/03-volume.mjs extra/hong.yaml</code>. Thêm lại <code>volumeType: local</code> cho riêng PVC <code>labflow-uploads</code> trong tệp đó rồi chạy lại.</li>
<li>Trong <code>velero/schedule.yaml</code> đổi <code>ttl</code> thành <code>336h0m0s</code>, đoán ngày hết bản tốt, rồi chạy <code>node chay/k8s-5-4-sao-luu/05-lich.mjs</code>. Đổi lại sau khi xem.</li>
<li>Trên kind, làm Bước 1 tới Bước 4 của mục 11.</li>
<li>Viết ba dòng cho đề tài của bạn: thứ nào dựng lại được từ Git, thứ nào phải sao lưu, RPO/RTO bao nhiêu.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 dòng <code>uploads</code> đổi từ “BỎ QUA” sang “chép tệp vào kho”; bước 2 bạn giải thích được vì sao với <code>ttl</code> 14 ngày thì trong cửa sổ tới ngày 14 không dòng nào xuống 0; bước 3 bản khôi phục có đúng tệp phiếu mượn và đếm ra 100.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Velero (công cụ sao lưu cụm)</span><span class="v">Sao và khôi phục tài nguyên cùng volume.</span></div>
<div class="kv"><span class="k">BackupStorageLocation (nơi cất bản sao)</span><span class="v">Khai báo bucket và cách nối.</span></div>
<div class="kv"><span class="k">File System Backup (sao lưu theo tệp)</span><span class="v">node-agent đọc tệp trong volume đang mount.</span></div>
<div class="kv"><span class="k">Volume snapshot (ảnh chụp ổ)</span><span class="v">Hệ lưu trữ chụp ổ tại một thời điểm.</span></div>
<div class="kv"><span class="k">Hook (móc)</span><span class="v">Lệnh chạy trong container trước hoặc sau khi sao, hoặc sau khi khôi phục.</span></div>
<div class="kv"><span class="k">TTL (thời gian giữ)</span><span class="v">Hết hạn thì bản sao bị dọn.</span></div>
<div class="kv"><span class="k">Namespace mapping (ánh xạ namespace)</span><span class="v">Khôi phục sang tên namespace khác.</span></div>
<div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Khôi phục thử rồi đối chiếu dữ liệu.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Velero sao tài nguyên qua API server và cất vào object storage; dữ liệu volume phải cấu hình riêng.</li>
<li>Trên kind, ổ mặc định là hostPath và bị File System Backup bỏ qua chỉ bằng một cảnh báo.</li>
<li>Chép tệp của app đang ghi có thể lệch; với CSDL hãy dump bằng hook hoặc dùng công cụ của CSDL.</li>
<li>Restore mặc định không ghi đè và không xoá, nên nó không phải nút tua ngược.</li>
<li>TTL vẫn dọn bản cũ khi các lượt mới đang hỏng, nên phải cảnh báo theo tuổi bản tốt gần nhất.</li>
<li>Bản sao lưu chứa Secret; bảo vệ kho như bảo vệ cả cụm và luôn khôi phục thử.</li>
</ul>

<a class="link-card" href="https://velero.io/docs/v1.19/file-system-backup/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Velero — File System Backup</span><span class="lc-sub">Opt-in/opt-out, giới hạn (hostPath, nhất quán, mật khẩu kho).</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/v1.19/restore-reference/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Velero — Restore Reference</span><span class="lc-sub">Thứ tự khôi phục, đối tượng đã tồn tại, đổi namespace, NodePort.</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/v1.19/disaster-case/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Velero — Disaster recovery</span><span class="lc-sub">Lịch, chuyển kho sang chỉ đọc, khôi phục.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — vận hành etcd</span><span class="lc-sub">Phần sao lưu và khôi phục ảnh chụp etcd.</span></span>
</a>
<a class="link-card" href="https://about.gitlab.com/blog/2017/02/10/postmortem-of-database-outage-of-january-31/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">GitLab — postmortem 31/01/2017</span><span class="lc-sub">Nhiều lớp sao lưu cùng không dùng được, kể bằng lời của chính họ.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.5 — 🧪 Lab 5: Data that survives, backups that restore|||5.5 — 🧪 Lab 5: Dữ liệu sống sót và bản sao lưu khôi phục được",
      slug: "k8s-5-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa bộ manifest dữ liệu LabFlow cho đạt 10/10, viết script sao lưu biết giữ bản cũ, diễn tập khôi phục vào máy chủ trống và đưa CSDL của đề tài lên StatefulSet.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.5 · 🧪 Lab 5 + 🛠 Project milestone 5</span>
<h2>Data is safe only after you have broken things and restored it</h2>
<p class="lead">You inherit a set of manifests (YAML files that describe objects) for LabFlow's data: it builds, reports no error, and loses data in every incident. You fix it to 10/10, write a backup script that keeps and prunes old copies correctly, rehearse a restore into an empty PostgreSQL server, then do project milestone 5.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — the only proof is a restore</a> and <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — backup and restore</a>: the dump tool, and the rule "a backup you never restored is not a backup yet". This lab does not teach that again; it makes you do it with Kubernetes objects.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">5.1 Volumes, PV, PVC</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">5.2 StatefulSet</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">5.3 PostgreSQL on Kubernetes</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">5.4 Backups with Velero</a>. If you forget something, open that lesson and come back. The programs print Vietnamese messages: <code>PASS</code>/<code>FAIL</code> are English, "ĐIỂM" means score, "ĐẠT" means passed, "MẤT" means lost, "còn" means still there, "KẾT QUẢ" means result.</p>
<h3>1. Context — "but apply was all green"</h3>
<p>Imagined situation: your SWP391 project team puts LabFlow (a lab-room booking app) on a kind cluster (a Kubernetes cluster running inside Docker on your machine). A teammate wrote the data part: PostgreSQL, a service that stores loan-slip files, and a nightly backup job. The demo is next week. You are the reviewer.</p>
<p>Everyday picture: a restaurant chain and its debt ledger. A PVC (claim for a disk) is a locker rental slip. A StorageClass (kind of storage) is the type of locker, with the rule saying whether the locker is destroyed or kept when the slip is returned. A StatefulSet makes sure cook number 0 always gets locker number 0. A CronJob (scheduled job) is the person who copies the ledger every night. A copy kept in the same locker as the original, or never opened and read, saves nothing yet.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Break it</span><span class="lz-d">See what the starter loses in each incident.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Grade D1–D10</span><span class="lz-d">From 0/10 to 10/10.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Write backup.sh</span><span class="lz-d">Eight cases, run by a real shell.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Rehearse on kind</span><span class="lz-d">Really delete, copy the dump to your machine, restore into an empty server.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Velero (optional)</span><span class="lz-d">Back up resources and the file volume.</span></div><div class="lz-step"><span class="lz-k">Station 6</span><span class="lz-t">Milestone 5</span><span class="lz-d">Your project's database gets a durable disk and backups.</span></div></div>
<h3>2. Where you are in the cluster</h3>
<p>Data does not pass through a single place. When something breaks, ask: which stage owns this job?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server (the front door) and etcd (the state store)</div><div class="lz-nsub">Hold the StatefulSet, PVC, PV, CronJob and Secret records. Table data is NOT here.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (the reconcile loops)</div><div class="lz-nsub">Creates Pods and PVCs for the StatefulSet, binds PVCs to PVs, creates Jobs on schedule.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler and provisioner (disk creator)</div><div class="lz-nsub">A node is chosen first, then the disk is created on that node.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (the node manager)</div><div class="lz-nsub">Mounts the disk, mounts the Secret and the script as files, runs pg_isready, sends the stop signal.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (the cluster's name directory)</div><div class="lz-nsub">Turns labflow-pg (a headless Service, one without a virtual IP) straight into the database Pod's IP.</div></div></div></div>
<h3>3. The task — numbered requirements</h3>
<p>Everything lives in the namespace (a "private room" in the cluster) <code>labflow-lab5</code>. Keep the object names: <code>labflow-pg</code>, <code>labflow-files</code>, <code>labflow-uploads</code>, <code>labflow-pg-dump</code>, <code>labflow-keep</code>. The backup PVC is called <code>labflow-pg-backup</code>. The database password is in the Secret <code>labflow-pg</code>, key <code>password</code>, created by command and stored in no file.</p>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>D1</td><td>The database disk uses a StorageClass with <code>reclaimPolicy: Retain</code> (keep the disk) and <code>volumeBindingMode: WaitForFirstConsumer</code> (create the disk only when a Pod needs it)</td><td>5.1</td></tr>
<tr><td>D2</td><td>The database is a StatefulSet whose <code>serviceName</code> points to a headless Service</td><td>5.2</td></tr>
<tr><td>D3</td><td>Exactly 1 replica, because no replication is configured</td><td>5.3</td></tr>
<tr><td>D4</td><td>The data directory is on a disk created from <code>volumeClaimTemplates</code> (the claim template), and <code>PGDATA</code> is a subfolder of that disk</td><td>5.2, 5.3</td></tr>
<tr><td>D5</td><td>No password written in plain text; every image has a pinned tag</td><td>4.2, 5.3</td></tr>
<tr><td>D6</td><td>The database has a readinessProbe (the "are you ready" question) and at least 30 seconds to shut down cleanly</td><td>5.3</td></tr>
<tr><td>D7</td><td>The CronJob has <code>timeZone</code>, <code>concurrencyPolicy: Forbid</code>, <code>activeDeadlineSeconds</code> (maximum run time)</td><td>5.3</td></tr>
<tr><td>D8</td><td>Dumps are written to a PVC other than the data disk</td><td>5.3</td></tr>
<tr><td>D9</td><td>The uploads PVC can be provisioned dynamically; the 1-replica Deployment using an RWO disk (writable by one node) has <code>strategy: Recreate</code></td><td>5.1</td></tr>
<tr><td>D10</td><td>The Velero schedule covers the right namespace, takes the <code>uploads</code> volume, and does not copy the running Postgres data directory</td><td>5.4</td></tr>
</tbody></table>
<p><strong>Coding part.</strong> Rewrite <code>backup.sh</code>. Inputs: <code>BACKUP_DIR</code> (where to write), <code>KEEP</code> (how many backup pairs to keep), <code>STAMP</code> (timestamp; the current time if unset). Each run creates a pair <code>labflow-STAMP.dump</code> and <code>labflow-STAMP.globals.sql</code> (roles and password hashes). If any step fails: exit non-zero and lose no old copy. Old pairs beyond <code>KEEP</code> may be deleted only after the new pair is complete.</p>
<h3>4. Starter code — copy it and run it</h3>
<p>This part needs no cluster. You need Node 22.18 or newer, kubectl (installed in lesson 0.1, client side only), the js-yaml package and <code>dash</code> (a small shell; macOS and Ubuntu ship it, on Windows type inside WSL). Every output block in this lesson is a real run on the authoring machine (macOS arm64, Node 26.8.1, kubectl 1.34.1; that kubectl release is no longer supported, use a newer one; the hash in the ConfigMap name belongs to that run).</p>
<pre><code class="language-bash">mkdir -p lab-5-5/chay/k8s-5-5-lab lab-5-5/tmp
cd lab-5-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-5-5-lab/starter chay/k8s-5-5-lab/extra</code></pre>
<pre><code class="language-text">chay/k8s-5-5-lab/
  kz.mjs  01-cham.mjs  02-pha-thu.mjs  03-thu-script.mjs
  starter/   kustomization.yaml  namespace.yaml  storageclass.yaml
             postgres.yaml  files.yaml  backup.yaml  backup.sh
             velero-schedule.yaml
  extra/     reader.yaml  drill.yaml  mile-check-pg.yaml</code></pre>
<p><code>starter/kustomization.yaml</code>. <code>configMapGenerator</code> packs <code>backup.sh</code> into a ConfigMap, so the file you test on your machine is the very file that runs in the cluster.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - storageclass.yaml
  - postgres.yaml
  - files.yaml
  - backup.yaml
configMapGenerator:
  - name: labflow-backup-script
    namespace: labflow-lab5
    files:
      - backup.sh</code></pre>
<p><code>starter/namespace.yaml</code> and <code>storageclass.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab5</code></pre>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<p><code>starter/postgres.yaml</code> (a fake password, exposed on purpose):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  selector:
    app: labflow-pg
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: postgres
          image: postgres:latest
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD
              value: "123456"
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          emptyDir: {}</code></pre>
<p><code>starter/files.yaml</code>, <code>backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: labflow-lab5
spec:
  storageClassName: ""
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: labflow-lab5
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: cache
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: labflow-lab5
spec:
  schedule: "0 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  value: "123456"
                - name: BACKUP_DIR
                  value: /backup
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: labflow-backup-script
            - name: backup
              emptyDir: {}</code></pre>
<p><code>starter/backup.sh</code>. Its author wanted to "clean up so the disk does not fill". Never run this file by hand against a real folder: the first line deletes every file in <code>BACKUP_DIR</code>.</p>
<pre><code class="language-bash">rm -f "&#36;{BACKUP_DIR:?}"/*
pg_dump -Fc -f "$BACKUP_DIR/labflow-&#36;{STAMP:-$(date +%Y%m%d-%H%M%S)}.dump"
echo "OK"</code></pre>
<p><code>starter/velero-schedule.yaml</code> stays on its own, outside <code>resources</code>, because a cluster without Velero does not accept that object type:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-lab5-dem
  namespace: velero
spec:
  schedule: "0 2 * * *"
  template:
    includedNamespaces:
      - default
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<h3>The grading tools</h3>
<p>Save these files into <code>chay/k8s-5-5-lab/</code>. Do not edit them. <code>kz.mjs</code> calls the real <code>kubectl kustomize</code> and finds which kind of storage a path inside a container really lives on:</p>
<pre><code class="language-javascript">import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(r.stderr.trim());
  return yaml.loadAll(r.stdout).filter(Boolean);
}
export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(file, 'utf8')).filter(Boolean);
export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));
export const podSpec = (d) =&gt; d?.spec?.jobTemplate?.spec.template.spec ?? d?.spec?.template?.spec;
export const database = (docs) =&gt; docs.find((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)
  &amp;&amp; podSpec(d).containers.some((c) =&gt; c.image.startsWith('postgres')));
export const env = (container, name) =&gt; (container.env ?? []).find((e) =&gt; e.name === name);

// Where does &lt;path&gt; inside the first container really live?
export function storageAt(docs, workload, path) {
  const spec = podSpec(workload);
  const mount = spec.containers[0].volumeMounts?.find((m) =&gt; path === m.mountPath || path.startsWith(&#96;&#36;{m.mountPath}/&#96;));
  if (!mount) return { type: 'container' };
  const template = workload.spec.volumeClaimTemplates?.find((t) =&gt; t.metadata.name === mount.name);
  if (template) return { type: 'pvc', claim: template, fromTemplate: true };
  const volume = spec.volumes.find((v) =&gt; v.name === mount.name);
  if (volume.persistentVolumeClaim) {
    const claim = find(docs, 'PersistentVolumeClaim', volume.persistentVolumeClaim.claimName);
    return claim ? { type: 'pvc', claim } : { type: 'missing' };
  }
  return { type: volume.emptyDir ? 'emptyDir' : 'other' };
}</code></pre>
<p><code>01-cham.mjs</code> grades D1–D10:</p>
<pre><code class="language-javascript">import { build, load, find, podSpec, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const docs = build(dir);
const [velero] = load(&#96;&#36;{dir}/velero-schedule.yaml&#96;);
const db = database(docs);
const dbSpec = podSpec(db);
const pg = dbSpec.containers[0];
const cron = find(docs, 'CronJob');
const job = cron.spec.jobTemplate.spec;
const files = find(docs, 'Deployment', 'labflow-files');
const uploads = find(docs, 'PersistentVolumeClaim', 'labflow-uploads');
// Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
const dataDir = env(pg, 'PGDATA')?.value ?? '/var/lib/postgresql/data';
const data = storageAt(docs, db, dataDir);
const dump = storageAt(docs, cron.spec.jobTemplate, env(job.template.spec.containers[0], 'BACKUP_DIR').value);
const service = find(docs, 'Service', 'labflow-pg');
const containers = docs.flatMap((d) =&gt; podSpec(d)?.containers ?? []);

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
const keep = find(docs, 'StorageClass', data.claim?.spec.storageClassName);
check('D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer', [
  !keep &amp;&amp; 'ổ CSDL chưa dùng StorageClass nào khai trong thư mục',
  keep &amp;&amp; keep.reclaimPolicy !== 'Retain' &amp;&amp; &#96;reclaimPolicy=&#36;{keep.reclaimPolicy}&#96;,
  keep &amp;&amp; keep.volumeBindingMode !== 'WaitForFirstConsumer' &amp;&amp; &#96;volumeBindingMode=&#36;{keep.volumeBindingMode}&#96;,
]);
check('D2 CSDL là StatefulSet đứng sau headless Service', [
  db.kind !== 'StatefulSet' &amp;&amp; &#96;đang là &#36;{db.kind}&#96;,
  db.spec.serviceName !== service.metadata.name &amp;&amp; 'serviceName không trỏ labflow-pg',
  service.spec.clusterIP !== 'None' &amp;&amp; 'Service chưa headless (clusterIP: None)',
]);
check('D3 đúng 1 bản (chưa cấu hình nhân bản)', [db.spec.replicas !== 1 &amp;&amp; &#96;replicas=&#36;{db.spec.replicas}&#96;]);
check('D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates', [
  !data.fromTemplate &amp;&amp; &#96;&#36;{dataDir} đang nằm ở: &#36;{data.type}&#96;,
  !env(pg, 'PGDATA') &amp;&amp; 'chưa đặt PGDATA vào thư mục con của ổ',
]);
check('D5 không mật khẩu viết thẳng, ảnh ghim tag', [
  ...containers.flatMap((c) =&gt; c.env ?? []).filter((e) =&gt; /PASSWORD/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;&#36;{e.name} ghi thẳng giá trị&#96;),
  ...containers.filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;),
]);
check('D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)', [
  !pg.readinessProbe &amp;&amp; 'thiếu readinessProbe',
  (dbSpec.terminationGracePeriodSeconds ?? 30) &lt; 30 &amp;&amp; &#96;terminationGracePeriodSeconds=&#36;{dbSpec.terminationGracePeriodSeconds}&#96;,
]);
check('D7 CronJob có múi giờ, không chạy chồng, có hạn chạy', [
  !cron.spec.timeZone &amp;&amp; 'thiếu timeZone',
  cron.spec.concurrencyPolicy !== 'Forbid' &amp;&amp; &#96;concurrencyPolicy=&#36;{cron.spec.concurrencyPolicy ?? 'Allow (mặc định)'}&#96;,
  !job.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
]);
check('D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu', [
  dump.type !== 'pvc' &amp;&amp; &#96;thư mục sao lưu đang là: &#36;{dump.type}&#96;,
  dump.type === 'pvc' &amp;&amp; dump.claim === data.claim &amp;&amp; 'chung ổ với dữ liệu',
]);
check('D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate', [
  uploads.spec.storageClassName === '' &amp;&amp; 'storageClassName: "" tắt cấp phát động',
  files.spec.strategy?.type !== 'Recreate' &amp;&amp; 'ổ RWO mà strategy không phải Recreate',
]);
const picked = (w) =&gt; (w.spec.template.metadata.annotations?.['backup.velero.io/backup-volumes'] ?? '').split(',');
check('D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL', [
  !velero.spec.template.includedNamespaces.includes(files.metadata.namespace) &amp;&amp; 'Schedule không chứa namespace của lab',
  !picked(files).includes('uploads') &amp;&amp; 'volume uploads không được chọn',
  uploads.metadata.annotations?.volumeType !== 'local' &amp;&amp; 'PVC uploads thiếu volumeType: local (kind)',
  picked(db).includes('data') &amp;&amp; 'đang chép thư mục dữ liệu Postgres',
]);

console.log(&#96;BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of [...new Set(errors)]) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{results.filter(([, e]) =&gt; !e.length).length}/10&#96;);</code></pre>
<p><code>02-pha-thu.mjs</code> is a simulation: it reads the build and answers "what survives this incident". It keeps these rules: data outside a PVC goes with the Pod; deleting a StatefulSet keeps PVCs by default; deleting a namespace deletes PVCs and the disk's fate follows <code>reclaimPolicy</code>. It assumes a kind cluster (disks live inside the node), treats a class not declared in the folder as Delete, and ignores disk failures, timing, networking and etcd.</p>
<pre><code class="language-javascript">import { build, load, find, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const docs = build(dir);
if (process.argv[3]) docs.push(...load(process.argv[3]));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/');
console.log(&#96;manifest: &#36;{dir}&#92;n&#96;);
const db = database(docs);
const cron = find(docs, 'CronJob');
const dumpDir = env(cron.spec.jobTemplate.spec.template.spec.containers[0], 'BACKUP_DIR').value;
// Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
const data = storageAt(docs, db, env(db.spec.template.spec.containers[0], 'PGDATA')?.value ?? '/var/lib/postgresql/data');
const dump = storageAt(docs, cron.spec.jobTemplate, dumpDir);
// A class that is not in the folder is treated like kind's "standard": Delete
const reclaim = (s) =&gt; find(docs, 'StorageClass', s.claim.spec.storageClassName)?.reclaimPolicy ?? 'Delete';
const whenDeleted = db.spec.persistentVolumeClaimRetentionPolicy?.whenDeleted ?? 'Retain';

function fate(store, event) {
  if (event === 'cluster') return 'MẤT';
  if (store.type !== 'pvc') return 'MẤT';
  const released = reclaim(store) === 'Retain' ? 'còn, PV Released (gắn tay)' : 'MẤT';
  if (event === 'namespace') return released;
  if (event === 'workload' &amp;&amp; store.fromTemplate &amp;&amp; whenDeleted === 'Delete') return released;
  if (event === 'sql' &amp;&amp; store === data) return 'MẤT (ổ ghi cả lệnh xoá)';
  return 'còn';
}

const events = [
  ['pod', 'xoá Pod CSDL (nâng ảnh, drain)'],
  ['workload', &#96;xoá &#36;{db.kind} của CSDL&#96;],
  ['sql', 'gõ nhầm DELETE FROM booking'],
  ['namespace', 'kubectl delete namespace'],
  ['cluster', 'mất cả cụm'],
];
const name = (s) =&gt; (s.type === 'pvc' ? &#96;PVC hạng &#36;{s.claim.spec.storageClassName ?? 'mặc định'} (&#36;{reclaim(s)})&#96; : s.type);
console.log(&#96;dữ liệu CSDL nằm ở : &#36;{name(data)}&#96;);
console.log(&#96;bản dump nằm ở     : &#36;{name(dump)}&#92;n&#96;);
console.log(&#96;&#36;{'sự cố'.padEnd(32)}| &#36;{'dữ liệu đang chạy'.padEnd(27)}| bản dump đã có&#96;);
for (const [id, label] of events) console.log(&#96;&#36;{label.padEnd(32)}| &#36;{fate(data, id).padEnd(27)}| &#36;{fate(dump, id)}&#96;);
if (db.spec.replicas &gt; 1) console.log(&#96;&#92;nCẢNH BÁO: &#36;{db.spec.replicas} bản mà không nhân bản = &#36;{db.spec.replicas} CSDL rời nhau&#96;);</code></pre>
<p><code>03-thu-script.mjs</code> runs your <code>backup.sh</code> with a real shell. Only <code>pg_dump</code>, <code>pg_dumpall</code>, <code>pg_restore</code> are fakes, so that each step can be broken on purpose. Every file it creates and deletes is inside <code>tmp/thu-script-5-5</code>.</p>
<pre><code class="language-javascript">// REAL shell run (dash) of &lt;dir&gt;/backup.sh. pg_dump, pg_dumpall and pg_restore are FAKE stand-ins
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const script = path.resolve(dir, 'backup.sh');
if (!fs.existsSync(script)) throw new Error(&#96;không thấy &#36;{script}&#96;);
const root = path.resolve('tmp/thu-script-5-5');
const bin = &#96;&#36;{root}/bin&#96;;
const out = &#96;&#36;{root}/backup&#96;;
const NEW = '20261208-020000';
const OLD = ['20261201-020000', '20261202-020000', '20261203-020000', '20261204-020000', '20261205-020000'];

const writer = (step) =&gt; &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'HALF1' &gt; "$2"
if [ "&#92;&#36;{FAIL:-}" = &#36;{step} ]; then exit 1; fi
printf 'HALF2' &gt;&gt; "$2"
&#96;;

function run({ old = 0, fail = '', keep = '7', extra = [] }) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(bin, { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(&#96;&#36;{bin}/pg_dump&#96;, writer('dump'), { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{bin}/pg_dumpall&#96;, writer('globals'), { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{bin}/pg_restore&#96;, '#!/bin/sh&#92;nif [ "&#36;{FAIL:-}" = list ]; then exit 1; fi&#92;n', { mode: 0o755 });
  const before = [...OLD.slice(0, old).flatMap((s) =&gt; pair(s)), ...extra];
  for (const f of before) fs.writeFileSync(&#96;&#36;{out}/&#36;{f}&#96;, 'OLD');
  const r = spawnSync('dash', [script], {
    env: { PATH: &#96;&#36;{bin}:/bin:/usr/bin&#96;, BACKUP_DIR: out, STAMP: NEW, KEEP: keep, FAIL: fail },
    encoding: 'utf8', timeout: 5000,
  });
  if (r.error) throw r.error;
  return { code: r.status, before, after: fs.readdirSync(out) };
}

const pair = (s) =&gt; [&#96;labflow-&#36;{s}.dump&#96;, &#96;labflow-&#36;{s}.globals.sql&#96;];
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const failed = (r) =&gt; r.code !== 0 &amp;&amp; r.before.every((f) =&gt; r.after.includes(f)) &amp;&amp; !r.after.includes(&#96;labflow-&#36;{NEW}.dump&#96;);
const hand = ['truoc-khi-nang-cap.dump', 'ghi-chu.txt'];

const cases = [
  ['T1 chạy tốt: đủ cặp dump + globals, không còn .tmp', {}, (r) =&gt; r.code === 0 &amp;&amp; same(r.after, pair(NEW))],
  ['T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên', { old: 2, fail: 'dump' }, failed],
  ['T3 tệp dump không đọc được mục lục: báo lỗi', { old: 2, fail: 'list' }, failed],
  ['T4 pg_dumpall hỏng: không công nhận nửa cặp', { old: 2, fail: 'globals' }, failed],
  ['T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất', { old: 4, keep: '3' },
    (r) =&gt; r.code === 0 &amp;&amp; same(r.after, [...pair(NEW), ...pair(OLD[3]), ...pair(OLD[2])])],
  ['T6 KEEP=3 nhưng lượt này hỏng: không xoá gì', { old: 5, keep: '3', fail: 'dump' }, failed],
  ['T7 không đụng tệp người khác để trong thư mục', { old: 2, keep: '1', extra: hand },
    (r) =&gt; r.code === 0 &amp;&amp; same(r.after, [...pair(NEW), ...hand])],
  ['T8 KEEP=0: từ chối, không xoá gì', { old: 2, keep: '0' }, failed],
];

console.log(&#96;THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: &#36;{dir}&#96;);
let ok = 0;
try {
  for (const [title, opts, good] of cases) {
    const r = run(opts);
    const pass = good(r);
    ok += pass ? 1 : 0;
    console.log(&#96;&#36;{pass ? 'PASS' : 'FAIL'} &#36;{title}&#96;);
    if (!pass) console.log(&#96;     - exit &#36;{r.code}, còn &#36;{r.after.length} tệp, mất &#36;{r.before.filter((f) =&gt; !r.after.includes(f)).length} tệp có từ trước&#96;);
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(&#96;ĐẠT &#36;{ok}/&#36;{cases.length}&#96;);</code></pre>
<h3>5. Stations 1 and 2: break it, then grade it</h3>
<pre><code class="language-bash">node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/starter

dữ liệu CSDL nằm ở : container
bản dump nằm ở     : emptyDir

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | MẤT                        | MẤT
xoá Deployment của CSDL         | MẤT                        | MẤT
gõ nhầm DELETE FROM booking     | MẤT                        | MẤT
kubectl delete namespace        | MẤT                        | MẤT
mất cả cụm                      | MẤT                        | MẤT

CẢNH BÁO: 3 bản mà không nhân bản = 3 CSDL rời nhau</div>
<p>Read the middle column: replacing the database Pod is enough to lose the data. Upgrading the image, upgrading a node, or the kubelet evicting the Pod all do that. Right column: the "backup" goes into <code>emptyDir</code> (the Pod's temporary folder), so it leaves with the Job's Pod.</p>
<pre><code class="language-bash">node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/starter
FAIL D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer
     - reclaimPolicy=Delete
     - volumeBindingMode=Immediate
FAIL D2 CSDL là StatefulSet đứng sau headless Service
     - đang là Deployment
     - serviceName không trỏ labflow-pg
     - Service chưa headless (clusterIP: None)
FAIL D3 đúng 1 bản (chưa cấu hình nhân bản)
     - replicas=3
FAIL D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates
     - /var/lib/postgresql/data đang nằm ở: container
     - chưa đặt PGDATA vào thư mục con của ổ
FAIL D5 không mật khẩu viết thẳng, ảnh ghim tag
     - POSTGRES_PASSWORD ghi thẳng giá trị
     - PGPASSWORD ghi thẳng giá trị
     - ảnh postgres:latest
FAIL D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)
     - thiếu readinessProbe
     - terminationGracePeriodSeconds=2
FAIL D7 CronJob có múi giờ, không chạy chồng, có hạn chạy
     - thiếu timeZone
     - concurrencyPolicy=Allow (mặc định)
     - thiếu activeDeadlineSeconds
FAIL D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu
     - thư mục sao lưu đang là: emptyDir
FAIL D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate
     - storageClassName: "" tắt cấp phát động
     - ổ RWO mà strategy không phải Recreate
FAIL D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL
     - Schedule không chứa namespace của lab
     - volume uploads không được chọn
     - PVC uploads thiếu volumeType: local (kind)
ĐIỂM: 0/10</div>
<p>Look at D4: the manifest does mount a volume called <code>data</code>, but at <code>/data</code>. PostgreSQL does not write there. In the official image up to version 17, the default data directory is <code>/var/lib/postgresql/data</code>. From version 18 the default <code>PGDATA</code> depends on the major version: <code>/var/lib/postgresql/18/docker</code>, for 19 <code>/var/lib/postgresql/19/docker</code>, and the image declares <code>VOLUME /var/lib/postgresql</code>. The starter uses <code>postgres:latest</code>, so the real path depends on the day you pull the image. Either way the data is outside the <code>/data</code> volume. The Pod stays green, and this is the kind of bug that shows only on the day you need the data.</p>
<table><thead><tr><th>Image</th><th>Default <code>PGDATA</code></th><th>Does the volume at <code>/data</code> keep the data?</th></tr></thead><tbody><tr><td><code>postgres:17</code> and older</td><td><code>/var/lib/postgresql/data</code></td><td>No</td></tr><tr><td><code>postgres:18</code> and newer</td><td><code>/var/lib/postgresql/&lt;major&gt;/docker</code></td><td>No</td></tr></tbody></table>
<p>That is one more reason to pin the tag (D5): <code>latest</code> can change both the major version and the data path while you change nothing. The solution pins <code>postgres:17</code> and sets <code>PGDATA</code> explicitly. The grader <code>01</code>, the simulation <code>02</code> and the checker <code>05</code> assume the version 17 path when the manifest sets no <code>PGDATA</code>, so the line <code>/var/lib/postgresql/data đang nằm ở: container</code> above (meaning: that path is in the container) follows that assumption. On version 18 or newer, read the image's page before choosing a <code>mountPath</code> instead of copying this lab's settings.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">PVC + Retain</span><span class="lz-v">Protects against: Pod death, deleted StatefulSet, deleted namespace (rebind by hand). Not against: deleted rows.</span></div><div class="lz-layer"><span class="lz-k">Scheduled dump, separate PVC</span><span class="lz-v">Protects against: deleted rows or tables. Not against: losing the cluster or the node's disk.</span></div><div class="lz-layer"><span class="lz-k">Copy outside the cluster</span><span class="lz-v">Protects against: losing the whole cluster. Must be kept as private as the data itself.</span></div><div class="lz-layer"><span class="lz-k">Restore rehearsal</span><span class="lz-v">Proves the three layers above really work.</span></div></div>
<h3>6. Station 3: write backup.sh</h3>
<pre><code class="language-bash">node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: chay/k8s-5-5-lab/starter
FAIL T1 chạy tốt: đủ cặp dump + globals, không còn .tmp
     - exit 0, còn 1 tệp, mất 0 tệp có từ trước
FAIL T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T3 tệp dump không đọc được mục lục: báo lỗi
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T4 pg_dumpall hỏng: không công nhận nửa cặp
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất
     - exit 0, còn 1 tệp, mất 8 tệp có từ trước
FAIL T6 KEEP=3 nhưng lượt này hỏng: không xoá gì
     - exit 0, còn 1 tệp, mất 10 tệp có từ trước
FAIL T7 không đụng tệp người khác để trong thư mục
     - exit 0, còn 1 tệp, mất 6 tệp có từ trước
FAIL T8 KEEP=0: từ chối, không xoá gì
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
ĐẠT 0/8</div>
<p>All eight runs exit with code 0, so the Job reports success even when the dump failed. T2: four old files vanish and what remains is half a dump. That is the worst combination: good copy lost, broken copy kept, status green.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Check inputs</span><span class="lz-d">A nonsense KEEP stops at once.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Write to .tmp</span><span class="lz-d">An unfinished file never gets the real name.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Check, then rename</span><span class="lz-d">Accepted only with both dump and globals.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Prune old copies</span><span class="lz-d">Reached only when steps 1–3 all succeeded.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — deleting old copies first to "make room" for the new one.</strong> If the new run fails (network drop, wrong password, full disk) you are left with zero copies. Pruning by age has the same trap: lesson 5.4 showed that TTL (retention time) still deletes old copies while new runs are failing. Avoid it: create, check and rename before deleting; count good copies; delete only files matching the name pattern the script itself writes; and write <code>"&#36;{VAR:?}"</code> in every <code>rm</code> that uses a variable, so an empty variable stops the script instead of deleting from the root folder.</p></div>
<h3>7. Hints — open one level at a time</h3>
<div class="callout ok"><p><strong>Level 1 (how to think).</strong> Copy <code>starter</code> to <code>myfix</code>. Fix in this order: where the data lives (D4, D2, D1), then backups (D8, D7), then the rest. Re-run <code>01</code> and <code>02</code> after each change.</p></div>
<pre><code class="language-bash">cp -R chay/k8s-5-5-lab/starter chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/myfix</code></pre>
<div class="callout ok"><p><strong>Level 2 (where to look).</strong> D2 and D4: use the Postgres manifest of lesson 5.3 as a skeleton and remember <code>storageClassName</code> inside the claim template. D5: the <code>postgres</code> image reads <code>POSTGRES_PASSWORD_FILE</code>; the CronJob takes <code>PGPASSWORD</code> with <code>secretKeyRef</code>. D10: FSB (File System Backup) copies only volumes named in the annotation, and on kind the PVC needs the annotation <code>volumeType: local</code>. Script: <code>set -eu</code> makes the shell stop at the first failing command.</p></div>
<div class="callout ok"><p><strong>Level 3 (almost the answer).</strong> Script skeleton: check <code>KEEP</code> with <code>case</code>; set <code>base</code> once; <code>pg_dump</code> to <code>.dump.tmp</code>; <code>pg_restore --list</code>; <code>pg_dumpall --globals-only</code> to <code>.globals.sql.tmp</code>; <code>mv</code> both; finally <code>ls</code> the <code>labflow-[0-9]*.dump</code> files, <code>sort -r</code> (newest first), <code>tail -n +$((KEEP + 1))</code> (skip the first KEEP lines) and delete each pair. The names carry year-month-day time, so sorting by name is sorting by time.</p></div>
<h3>8. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody>
<tr><td>D1–D10, 0.5 each</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr>
<tr><td><code>backup.sh</code> passes the 8 cases, 0.25 each</td><td><code>03-thu-script.mjs myfix</code></td><td>2</td></tr>
<tr><td>You can explain every cell of the break table</td><td><code>02-pha-thu.mjs myfix</code> + write 5–7 sentences</td><td>1</td></tr>
<tr><td>Restore into an empty server counts exactly 100 rows</td><td>Section 9 (needs a cluster)</td><td>1</td></tr>
<tr><td>The dump is copied out of the cluster, and you record RPO (how much data you can lose at most) and RTO (how long until it runs again)</td><td>Section 9, your notes file</td><td>1</td></tr>
</tbody></table>
<h3>9. Station 4: rehearse on your kind cluster</h3>
<p>You need the <code>labflow</code> cluster built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Do this after <code>myfix</code> scores 10/10 and 8/8. Stay in the <code>lab-5-5</code> folder. If you ever applied a <code>labflow-keep</code> StorageClass with different settings, delete it first: <code>reclaimPolicy</code> and <code>volumeBindingMode</code> of an existing StorageClass cannot be edited.</p>
<p><strong>Step A — build it, write 100 rows, kill the Pod, delete the StatefulSet.</strong></p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab5
chmod 600 ~/hoc-secret/lab5

k create namespace labflow-lab5
k -n labflow-lab5 create secret generic labflow-pg --from-file=password="$HOME/hoc-secret/lab5"
k apply -k chay/k8s-5-5-lab/myfix
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial PRIMARY KEY, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"
k -n labflow-lab5 get pvc

<span class="tok-comment"># kill the Pod</span>
k -n labflow-lab5 delete pod labflow-pg-0
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"

<span class="tok-comment"># delete the whole StatefulSet, the PVC must stay</span>
k -n labflow-lab5 delete statefulset labflow-pg
k -n labflow-lab5 get pvc
k apply -k chay/k8s-5-5-lab/myfix
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Pod <code>labflow-pg-0</code> READY 1/1; the PVCs <code>data-labflow-pg-0</code>, <code>labflow-pg-backup</code>, <code>labflow-uploads</code> become Bound once a Pod using them is scheduled (<code>labflow-pg-backup</code> stays Pending until the first Job in step B, which is correct for WaitForFirstConsumer). You may see a warning about the namespace's <code>last-applied-configuration</code> annotation because you created it by hand. Every count returns 100. If an <code>exec</code> right after a deletion says the Pod is not found or the container is not ready, wait a few seconds and run it again. <strong>Done when:</strong> after deleting the Pod, then deleting the StatefulSet and applying again, the count is still 100.</p></div>
<p><strong>Step B — back up now and take the dump out of the cluster.</strong> Do not wait for 2 a.m.: create a Job from the CronJob. A helper file:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-backup-reader
  namespace: labflow-lab5
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: reader
      image: postgres:17
      command: ["sleep", "3600"]
      volumeMounts:
        - name: backup
          mountPath: /backup
          readOnly: true
  volumes:
    - name: backup
      persistentVolumeClaim:
        claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">k -n labflow-lab5 create job sao-luu-tay --from=cronjob/labflow-pg-dump
k -n labflow-lab5 wait --for=condition=complete job/sao-luu-tay --timeout=180s
k -n labflow-lab5 logs job/sao-luu-tay

k apply -f chay/k8s-5-5-lab/extra/reader.yaml
k -n labflow-lab5 wait --for=condition=Ready pod/labflow-backup-reader --timeout=120s
mkdir -p ~/hoc-sao-luu &amp;&amp; chmod 700 ~/hoc-sao-luu
k cp labflow-lab5/labflow-backup-reader:/backup "$HOME/hoc-sao-luu/lab5"
ls -l ~/hoc-sao-luu/lab5</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Job log ends with a line starting <code>OK labflow-</code>; the folder <code>~/hoc-sao-luu/lab5</code> holds one <code>.dump</code> and one <code>.globals.sql</code> with the same timestamp. <code>kubectl cp</code> needs <code>tar</code> inside the container. <strong>Done when:</strong> both files are on your machine, outside the cluster and outside any Git folder. They contain data and password hashes; do not commit them.</p></div>
<p><strong>Step C — delete by mistake, then restore into an empty server.</strong> Lesson 5.3 warned that restoring into the same server does not reveal missing roles. <code>extra/drill.yaml</code> starts a brand-new PostgreSQL only for the rehearsal, loads globals first, creates the database, then loads the dump:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg-drill
  namespace: labflow-lab5
spec:
  selector:
    app: labflow-pg-drill
  ports:
    - port: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-pg-drill
  namespace: labflow-lab5
  labels:
    app: labflow-pg-drill
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: labflow-drill
              key: password
      readinessProbe:
        exec:
          command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
        periodSeconds: 2
---
apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-pg-drill-restore
  namespace: labflow-lab5
spec:
  backoffLimit: 0
  activeDeadlineSeconds: 600
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: restore
          image: postgres:17
          env:
            - name: PGHOST
              value: labflow-pg-drill
            - name: PGUSER
              value: postgres
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-drill
                  key: password
          command: ["sh", "-c"]
          args:
            - |
              set -eu
              until pg_isready -h "$PGHOST" -U postgres; do sleep 2; done
              f=$(ls -1 /backup/labflow-[0-9]*.dump | sort | tail -n 1)
              echo "restore $f"
              psql -v ON_ERROR_STOP=1 -d postgres -f "&#36;{f%.dump}.globals.sql"
              createdb -O labflow labflow
              pg_restore --exit-on-error -d labflow "$f"
              psql -d labflow -c "SELECT count(*) FROM booking"
          volumeMounts:
            - name: backup
              mountPath: /backup
              readOnly: true
      volumes:
        - name: backup
          persistentVolumeClaim:
            claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "DELETE FROM booking;"

openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab5-drill
k -n labflow-lab5 create secret generic labflow-drill --from-file=password="$HOME/hoc-secret/lab5-drill"
k apply -f chay/k8s-5-5-lab/extra/drill.yaml
k -n labflow-lab5 wait --for=condition=complete job/labflow-pg-drill-restore --timeout=300s
k -n labflow-lab5 logs job/labflow-pg-drill-restore
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Job completes; its log has a line <code>restore /backup/labflow-…</code> and the count 100; the count on <code>labflow-pg-0</code> returns 0. To rehearse again, delete all three objects of <code>drill.yaml</code> first. <strong>Done when:</strong> the rehearsal server has 100 rows and you have written down the minutes from the mistake to reading the data again (your measured RTO).</p></div>
<p>The real server is still empty: the rehearsal only proves the dump works, it does not repair your data. Bringing data back to the real server is a separate decision (stop the app from writing first, then load). Remove the rehearsal objects:</p>
<pre><code class="language-bash">k delete -f chay/k8s-5-5-lab/extra/drill.yaml
k delete -f chay/k8s-5-5-lab/extra/reader.yaml
k -n labflow-lab5 delete secret labflow-drill</code></pre>
<h3>10. Station 5: Velero (optional)</h3>
<p>Install Velero and the MinIO store exactly as in step 1 of <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">lesson 5.4</a>, then return to the <code>lab-5-5</code> folder:</p>
<pre><code class="language-bash">k -n labflow-lab5 exec deploy/labflow-files -- sh -c 'echo "An muon may do A01" &gt; /data/phieu-muon.txt'
k apply -f chay/k8s-5-5-lab/myfix/velero-schedule.yaml
velero backup create lab5-tay --from-schedule labflow-lab5-dem --wait
velero backup describe lab5-tay
k -n velero get podvolumebackups
velero restore create lab5-thu --from-backup lab5-tay --namespace-mappings labflow-lab5:labflow-lab5-thu --wait
k -n labflow-lab5-thu rollout status deployment/labflow-files
k -n labflow-lab5-thu exec deploy/labflow-files -- cat /data/phieu-muon.txt
k -n labflow-lab5-thu get pods,pvc</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the backup reaches Completed; there is one PodVolumeBackup object for the <code>uploads</code> volume; the namespace <code>labflow-lab5-thu</code> contains the loan-slip file. In <code>labflow-lab5-thu</code>, the two PVCs <code>data-labflow-pg-0</code> and <code>labflow-pg-backup</code> and the Pod <code>labflow-pg-0</code> are expected to stay Pending: that is NOT an empty database, it is a database that never started. Only <code>labflow-files</code> runs and has its file. (The Pending part is inferred from Velero's restore logic, not run on a cluster.) <strong>Done when:</strong> the <code>cat</code> command prints exactly the line you wrote.</p></div>
<p><strong>Why Pending?</strong> The disks of those two PVCs belong to a <code>Retain</code> class, and the backup holds no snapshot (a point-in-time image of a disk) and no PodVolumeBackup (a file-level copy) for them. In that case Velero restores the PV object "as-is" instead of asking for a new disk. But the original PV is still in the cluster, Bound to the claim in <code>labflow-lab5</code>. Renaming the namespace does not create a second disk: the trial PVC still points to that same PV, so it cannot bind. It is like two rental slips with the same locker number while the locker is already taken.</p>
<table><thead><tr><th>Disk in the backup</th><th>What Velero does</th><th>In the trial namespace</th></tr></thead><tbody><tr><td><code>uploads</code>: has a PodVolumeBackup</td><td>Gets a new disk, then copies the files in</td><td>Runs, file present</td></tr><tr><td>Data and dump disks: <code>Retain</code>, no copy</td><td>Keeps the PVC pointing at the old PV</td><td>Expected Pending</td></tr><tr><td>Had they been <code>Delete</code> disks with no copy</td><td>Gets new disks, copies nothing</td><td>Runs on empty disks</td></tr></tbody></table>
<div class="callout danger"><p><strong>Do not remove <code>claimRef</code> from the original PV to "fix" Pending.</strong> That PV holds the real data. Removing it opens the way for the trial PVC to take the disk, and the trial PostgreSQL would then write onto real data. Pending is normal here; to have database data in a trial environment, load a dump as in step C.</p></div>
<p>Note a gap left on purpose: this Velero schedule does NOT carry the dumps in <code>labflow-pg-backup</code> to the store, because no running Pod names that volume in an annotation. In this lab the database leaves the cluster through step B. Lesson 5.4 solves it with a hook (a command run before the backup) that dumps into a volume that is copied. The trial namespace also holds a CronJob and a real Secret; remember <code>kubectl delete namespace labflow-lab5-thu</code>.</p>
<h3>11. "What if…?", the attacker, and cuongthai.com</h3>
<p><strong>What if someone deletes the whole namespace?</strong> The PVCs are gone and PVs of a Retain class turn Released. The data is still on disk but does not come back by itself. You must remove the PV's <code>claimRef</code> and create a PVC with the old name (<code>data-labflow-pg-0</code>) whose <code>volumeName</code> points to it, BEFORE applying the StatefulSet (method in lesson 5.1). The Secret is deleted with the namespace too: recreate it with the OLD password (the file <code>~/hoc-secret/lab5</code>), because the password stored in the data does not follow a new Secret.</p>
<p><strong>What if you start a backup Job by hand just as the CronJob fires?</strong> <code>Forbid</code> only considers runs the CronJob creates on schedule; it does not block a Job you create by hand. Two runs write into one folder, and the later run's <code>.tmp</code> cleanup can delete the earlier run's unfinished file, making the earlier run fail. That failure is visible, but still avoid it. cuongthai.com met a relative of this: on 19–20/08/2026 several sessions pressed release at once, and GitHub Actions <code>concurrency:</code> only queues, it does not block duplicate work.</p>
<p><strong>The attacker's view.</strong> Someone inside the namespace need not touch the database: a Pod like <code>labflow-backup-reader</code> reads every dump, password hashes included. Defend: limit who may create Pods in the data namespace (lesson 8.1), keep the outside store private and encrypted, and give the backup writer's key no permission to delete old copies.</p>
<p><strong>For cuongthai.com</strong> (Docker Compose on one VPS): no StatefulSet or PVC is needed. What is worth doing is the part of this lab that does not depend on Kubernetes: write to a temporary file then rename, prune after success, copy off the machine, test a restore. Kubernetes pays off here when there are several nodes and someone able to run the database.</p>
<table><thead><tr><th>Real incident</th><th>What chapter 5 helps with</th><th>What it does not help with</th></tr></thead><tbody>
<tr><td>18/08/2026: a deploy died with <code>no space left on device</code></td><td>A separate block disk for the database, a keep-N policy for dumps</td><td>kind's local-path disks do not enforce the requested size; a full disk is still full</td></tr>
<tr><td>03/07/2026: two deploy pipelines raced and the schema lagged behind the new image</td><td><code>concurrencyPolicy: Forbid</code> stops two scheduled runs from overlapping</td><td>Two outside pipelines pushing at once still race</td></tr>
<tr><td>10/10/2026: tests run with real R2 keys left junk in the production bucket</td><td>A rehearsal with its own namespace and Secret</td><td>A Velero restore brings the real Secrets along: replace them yourself before the app runs</td></tr>
</tbody></table>
<h3>🛠 Project milestone 5 — your project's data gets a durable home and a way back</h3>
<p>Take the topic you chose in milestone 0 and the repository after milestone 4. Submit:</p>
<ol><li><code>k8s/base/</code>: the database as a 1-replica StatefulSet, a headless Service, <code>volumeClaimTemplates</code>; a backup CronJob using your <code>backup.sh</code>.</li><li><code>k8s/cluster/storageclass.yaml</code>: the keeping StorageClass. It belongs to the whole cluster, so keep it apart instead of repeating it per environment.</li><li><code>docs/mile-5.md</code>: a table "which data — where it lives — what is lost on Pod deletion, namespace deletion, cluster loss", target RPO/RTO, and the date and result of your restore test.</li></ol>
<table><thead><tr><th>Topic</th><th>Data to back up</th><th>Check after restoring</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>room bookings, loan slips, sensor data</td><td>number of bookings and one specific loan slip</td></tr>
<tr><td>Clinic / court booking</td><td>appointments, customers</td><td>number of appointments on one day</td></tr>
<tr><td>ShopFlow</td><td>orders, stock</td><td>order total for one day</td></tr>
<tr><td>LMS mini</td><td>grades, submissions (files)</td><td>one submitted file opens</td></tr>
<tr><td>IoT</td><td>devices, readings</td><td>record count of one device</td></tr>
<tr><td>Your own</td><td>written in the milestone document</td><td>one number or file you can compare before and after</td></tr>
</tbody></table>
<p>A runnable example with the sample topic ShuttleBook (badminton court booking), folder <code>chay/k8s-5-5-lab/moc-5/</code>. Only the data part is printed; web, API and Ingress stay as in milestone 4.</p>
<pre><code class="language-bash">mkdir -p chay/k8s-5-5-lab/moc-5/cluster chay/k8s-5-5-lab/moc-5/base chay/k8s-5-5-lab/moc-5/overlays/dev chay/k8s-5-5-lab/moc-5/overlays/prod
<span class="tok-comment"># once you have solution/backup.sh (or a myfix/backup.sh that passes 8/8)</span>
cp chay/k8s-5-5-lab/myfix/backup.sh chay/k8s-5-5-lab/moc-5/base/backup.sh</code></pre>
<p><code>moc-5/cluster/storageclass.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: shuttle-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p><code>moc-5/base/db.yaml</code> replaces the bare PostgreSQL Pod of milestone 4. The Service keeps the name <code>shuttle-postgres</code>, so the API's <code>DB_HOST</code> setting does not change:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
spec:
  clusterIP: None
  selector:
    app.kubernetes.io/name: shuttle-postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: shuttle-postgres
spec:
  serviceName: shuttle-postgres
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-postgres
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-postgres
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: database
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/shuttle/db-password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: db-secret
              mountPath: /run/secrets/shuttle
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: shuttle-db
            items:
              - key: DB_PASSWORD
                path: db-password
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        storageClassName: shuttle-keep
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p><code>moc-5/base/backup.yaml</code> and <code>kustomization.yaml</code>. <code>backup.sh</code> is a copy of your solved file:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shuttle-pg-backup
spec:
  storageClassName: shuttle-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-pg-dump
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: shuttle-postgres
                - name: PGUSER
                  value: postgres
                - name: PGDATABASE
                  value: postgres
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: shuttle-db
                      key: DB_PASSWORD
                - name: BACKUP_DIR
                  value: /backup
                - name: KEEP
                  value: "7"
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: shuttle-backup-script
            - name: backup
              persistentVolumeClaim:
                claimName: shuttle-pg-backup</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - db.yaml
  - backup.yaml
configMapGenerator:
  - name: shuttle-backup-script
    files:
      - backup.sh</code></pre>
<p>The dev overlay; prod is the same with the name <code>shuttlebook-prod</code> plus two changes: a backup every 6 hours and 28 copies kept. <code>KEEP</code> counts copies, not days: dev runs once a day, so 7 copies are about 7 days; prod left at 7 would hold only 7 × 6 = 42 hours. Backing up more often loses less data (smaller RPO) but shortens how far back you can go: for rows deleted by mistake three days ago, no copy from before the mistake would remain. Seven full days need 4 copies/day × 7 = 28. The price is that the <code>shuttle-pg-backup</code> disk holds about 4 times as much: it needs at least (28 + 1 being written) × the size of one dump pair, for example a 100 MB pair means about 2.9 GB, beyond the 1Gi requested. Measure your real size and raise the PVC request (kind's local-path disks do not enforce that number, cloud disks really do fill up). The <code>test</code> operation in the patch makes the build fail if the variable at that position is no longer <code>KEEP</code>. Each overlay has a <code>namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-dev</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-dev
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-dev
    includeSelectors: true</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-prod</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-prod
    includeSelectors: true
patches:
  - target:
      kind: CronJob
      name: shuttle-pg-dump
    patch: |-
      - op: replace
        path: /spec/schedule
        value: "0 */6 * * *"
      - op: test
        path: /spec/jobTemplate/spec/template/spec/containers/0/env/5/name
        value: KEEP
      - op: replace
        path: /spec/jobTemplate/spec/template/spec/containers/0/env/5/value
        value: "28"</code></pre>
<p>The milestone checker <code>05-moc5.mjs</code> together with <code>02-pha-thu.mjs</code> is the runnable version for people without a cluster. For your topic, the folder you pass must contain <code>cluster/storageclass.yaml</code>, <code>overlays/dev</code> and <code>overlays/prod</code>:</p>
<pre><code class="language-javascript">import { build, load, find, podSpec, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/moc-5';
const classes = load(&#96;&#36;{dir}/cluster/storageclass.yaml&#96;);
const envs = ['dev', 'prod'].map((n) =&gt; ({ n, docs: [...build(&#96;&#36;{dir}/overlays/&#36;{n}&#96;), ...classes] }));
const results = [];
const check = (title, fn) =&gt; results.push([title, envs.flatMap(({ n, docs }) =&gt; fn(docs).filter(Boolean).map((e) =&gt; &#96;&#36;{n}: &#36;{e}&#96;))]);
const parts = (docs) =&gt; {
  const db = database(docs);
  const cron = find(docs, 'CronJob');
  // Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
  const data = storageAt(docs, db, env(podSpec(db).containers[0], 'PGDATA')?.value ?? '/var/lib/postgresql/data');
  const dump = cron ? storageAt(docs, cron.spec.jobTemplate, env(podSpec(cron).containers[0], 'BACKUP_DIR')?.value ?? '/backup') : {};
  return { db, cron, data, dump };
};
const allContainers = (docs) =&gt; docs.flatMap((d) =&gt; podSpec(d)?.containers ?? []);

check('M1 CSDL: StatefulSet 1 bản, headless Service, ổ từ khuôn', (docs) =&gt; {
  const { db, data } = parts(docs);
  const svc = find(docs, 'Service', db.spec.serviceName);
  return [db.kind !== 'StatefulSet' &amp;&amp; &#96;đang là &#36;{db.kind}&#96;, db.spec.replicas !== 1 &amp;&amp; &#96;replicas=&#36;{db.spec.replicas}&#96;,
    svc?.spec.clusterIP !== 'None' &amp;&amp; 'thiếu headless Service', !data.fromTemplate &amp;&amp; 'dữ liệu không ở ổ từ khuôn'];
});
check('M2 ổ dữ liệu và ổ sao lưu thuộc hạng Retain', (docs) =&gt; {
  const { data, dump } = parts(docs);
  return [['dữ liệu', data], ['sao lưu', dump]].map(([label, s]) =&gt;
    find(docs, 'StorageClass', s.claim?.spec.storageClassName)?.reclaimPolicy !== 'Retain' &amp;&amp; &#96;ổ &#36;{label} không Retain&#96;);
});
check('M3 CronJob: Forbid, có hạn chạy, ghi ra PVC riêng', (docs) =&gt; {
  const { cron, data, dump } = parts(docs);
  if (!cron) return ['chưa có CronJob'];
  return [cron.spec.concurrencyPolicy !== 'Forbid' &amp;&amp; 'chưa Forbid',
    !cron.spec.jobTemplate.spec.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
    (dump.type !== 'pvc' || dump.claim === data.claim) &amp;&amp; 'đích sao lưu không phải PVC riêng'];
});
check('M4 không Secret và không mật khẩu viết thẳng', (docs) =&gt; [
  ...docs.filter((d) =&gt; d.kind === 'Secret').map((d) =&gt; &#96;có Secret/&#36;{d.metadata.name}&#96;),
  ...allContainers(docs).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value).map((e) =&gt; &#96;&#36;{e.name} ghi thẳng&#96;),
]);
check('M5 ảnh nào cũng ghim tag', (docs) =&gt; allContainers(docs)
  .filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;));

console.log(&#96;KIỂM MỐC 5 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
for (const { n, docs } of envs) {
  const cron = find(docs, 'CronJob');
  const keep = cron &amp;&amp; env(podSpec(cron).containers[0], 'KEEP')?.value;
  console.log(&#96;lịch sao lưu &#36;{n.padEnd(4)}: &#36;{cron?.spec.schedule} (KEEP=&#36;{keep})&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/05-moc5.mjs chay/k8s-5-5-lab/moc-5
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/moc-5/overlays/dev chay/k8s-5-5-lab/moc-5/cluster/storageclass.yaml</code></pre>
<div class="out">KIỂM MỐC 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/moc-5
PASS M1 CSDL: StatefulSet 1 bản, headless Service, ổ từ khuôn
PASS M2 ổ dữ liệu và ổ sao lưu thuộc hạng Retain
PASS M3 CronJob: Forbid, có hạn chạy, ghi ra PVC riêng
PASS M4 không Secret và không mật khẩu viết thẳng
PASS M5 ảnh nào cũng ghim tag
lịch sao lưu dev : 0 2 * * * (KEEP=7)
lịch sao lưu prod: 0 */6 * * * (KEEP=28)
KẾT QUẢ: ĐẠT</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/moc-5/overlays/dev

dữ liệu CSDL nằm ở : PVC hạng shuttle-keep (Retain)
bản dump nằm ở     : PVC hạng shuttle-keep (Retain)

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | còn                        | còn
xoá StatefulSet của CSDL        | còn                        | còn
gõ nhầm DELETE FROM booking     | MẤT (ổ ghi cả lệnh xoá)    | còn
kubectl delete namespace        | còn, PV Released (gắn tay) | còn, PV Released (gắn tay)
mất cả cụm                      | MẤT                        | MẤT</div>
<p><strong>On the cluster: moving over from milestone 4.</strong> The cluster has the Pod <code>shuttle-postgres</code> and a Service of the same name with a virtual IP. That Pod has no durable disk: it is the ONLY place holding the data, and once deleted it does not come back. So work in three stages, starting each one only when the previous one passed:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Stage 1</span><span class="lz-t">Stop writes, dump</span><span class="lz-d">Exit code 0 and the closing line at the end of the file.</span></div><div class="lz-step"><span class="lz-k">Stage 2</span><span class="lz-t">Trial load, count</span><span class="lz-d">An empty PostgreSQL; row counts per table match the old one.</span></div><div class="lz-step"><span class="lz-k">Stage 3</span><span class="lz-t">Delete and rebuild</span><span class="lz-d">Only now may you delete the Pod.</span></div></div>
<p><strong>Stage 1 — dump.</strong> A non-empty file proves nothing: a <code>pg_dumpall</code> cut off halfway (lost connection, full disk) still leaves a file with content. That is exactly the "half a dump" of station 3. You need both signs: <code>echo &#36;?</code> prints <code>0</code> (type it right after the dump, since it remembers only the last command's exit code), and <code>tail -n 5</code> shows the line <code>PostgreSQL database cluster dump complete</code>. If either is missing, stop, find the error and dump again.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-sao-luu &amp;&amp; chmod 700 ~/hoc-sao-luu
k -n shuttlebook-dev scale deployment/shuttle-api --replicas=0
k -n shuttlebook-dev rollout status deployment/shuttle-api
k -n shuttlebook-dev exec shuttle-postgres -- pg_dumpall -U postgres &gt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql
echo $?
<span class="tok-comment"># must print 0</span>
tail -n 5 ~/hoc-sao-luu/shuttle-truoc-moc5.sql
<span class="tok-comment"># must show: PostgreSQL database cluster dump complete</code></pre></span>
<p><strong>Stage 2 — load into an empty PostgreSQL and compare.</strong> The Pod <code>pg-check</code> below exists only for this check; save it as <code>chay/k8s-5-5-lab/extra/mile-check-pg.yaml</code>. It carries no label the Service selects, so the app cannot connect to it by mistake. While loading, one error saying the role <code>postgres</code> already exists is normal; read any other error. The file <code>dem-dong.sql</code> counts the exact rows of every table in one database (<code>&#92;gexec</code> tells psql to run each statement it just generated):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: pg-check
  namespace: shuttlebook-dev
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: shuttle-db
              key: DB_PASSWORD
      readinessProbe:
        exec:
          command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
        periodSeconds: 5</code></pre>
<pre><code class="language-bash">k apply -f chay/k8s-5-5-lab/extra/mile-check-pg.yaml
k -n shuttlebook-dev wait --for=condition=Ready pod/pg-check --timeout=180s
k -n shuttlebook-dev exec -i pg-check -- psql -U postgres -d postgres &lt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql

cat &gt; tmp/dem-dong.sql &lt;&lt;'SQL'
SELECT format('SELECT %L AS bang, count(*) FROM %I.%I', schemaname || '.' || tablename, schemaname, tablename)
FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY schemaname, tablename &#92;gexec
SQL
<span class="tok-comment"># replace postgres with your database name; repeat for each database if you have several</span>
DB=postgres
k -n shuttlebook-dev exec -i shuttle-postgres -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql &gt; tmp/dem-cu.txt
k -n shuttlebook-dev exec -i pg-check -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql &gt; tmp/dem-thu.txt
cat tmp/dem-cu.txt
diff tmp/dem-cu.txt tmp/dem-thu.txt &amp;&amp; echo MATCH</code></pre>
<p><strong>Stage 3 — only after you have seen <code>MATCH</code></strong> and the list in <code>tmp/dem-cu.txt</code> really is your tables (two empty lists also "match", usually because the wrong database was chosen). Stay in the same terminal so the variable <code>DB</code> and the function <code>k</code> still exist. When you merge this into your own repository, remove the old PostgreSQL Pod from milestone 4's <code>base/db.yaml</code> and the old Service from <code>network.yaml</code>, or the next apply will collide:</p>
<pre><code class="language-bash">k -n shuttlebook-dev delete pod pg-check
k -n shuttlebook-dev delete pod shuttle-postgres
k -n shuttlebook-dev delete service shuttle-postgres
k apply -f chay/k8s-5-5-lab/moc-5/cluster/storageclass.yaml
k apply -k chay/k8s-5-5-lab/moc-5/overlays/dev
k -n shuttlebook-dev rollout status statefulset/shuttle-postgres
k -n shuttlebook-dev exec -i shuttle-postgres-0 -- psql -U postgres -d postgres &lt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql
k -n shuttlebook-dev exec -i shuttle-postgres-0 -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql | diff tmp/dem-cu.txt - &amp;&amp; echo MATCH
k -n shuttlebook-dev create job sao-luu-tay --from=cronjob/shuttle-pg-dump
k -n shuttlebook-dev wait --for=condition=complete job/sao-luu-tay --timeout=180s
k -n shuttlebook-dev scale deployment/shuttle-api --replicas=2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before you delete anything, the dump command exits with code 0, the file ends with the line <code>PostgreSQL database cluster dump complete</code>, and the trial load into <code>pg-check</code> prints <code>MATCH</code>; then Pod <code>shuttle-postgres-0</code> READY 1/1; while loading back, one error saying the role <code>postgres</code> already exists is normal (the new server has that role), any other error must be read. <strong>Done when:</strong> the count on <code>shuttle-postgres-0</code> also prints <code>MATCH</code>, the API still connects by the name <code>shuttle-postgres</code>, and <code>05-moc5.mjs</code> prints ĐẠT on your folder.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — turning a live Service headless with a plain apply.</strong> The field <code>spec.clusterIP</code> cannot be edited after creation, so the API server rejects it. You must delete and recreate the Service, and during that gap the app cannot resolve the database name. In production this is a planned outage, or you add a Service with a new name and move the setting over.</p></div>
<p><code>backup.sh</code> uses the prefix <code>labflow-</code>. To rename it for your topic, change both the name written and the pattern used for deletion, then re-run the tests (the tests currently expect the <code>labflow-</code> prefix).</p>
<h3>🚀 Extra challenges</h3>
<ul><li>On kind: delete the namespace <code>labflow-lab5</code>, rebind the old PV to the PVC <code>data-labflow-pg-0</code> and count the old data.</li><li>Make <code>backup.sh</code> write a <code>.sha256</code> file per dump and make the rehearsal verify it. Remember to prune that file too.</li><li>Add a second CronJob that fails (exits non-zero) when the newest dump is older than 26 hours.</li><li>Replace the hand-written PostgreSQL with the CloudNativePG cluster of lesson 5.3 and rewrite the break table for it.</li></ul>
<h3>How it is done at work</h3>
<p>Manifests live in Git and are reviewed like code; changes to <code>reclaimPolicy</code>, <code>volumeClaimTemplates</code> and backup schedules are examined closely. CI runs checks on the final build of every overlay. Dev, staging and prod are separate namespaces or clusters; developers usually get read-only production access; changes go through CI or GitOps (the cluster syncs itself from Git, lesson 7.2). Production databases are often a managed service or an operator, not a hand-written StatefulSet. There are alerts on the age of the newest good backup, scheduled and timed restore rehearsals, and runbooks (incident handbooks) for "PVC Pending", "PV Released", "disk almost full". A fresh backup is taken before upgrading the cluster (each minor release is patched for about a year). Orphaned disks are reviewed per namespace because they still cost money.</p>
<h3>Interviewers will ask</h3>
<p><strong>Intern/fresher — "If you delete the PostgreSQL Pod, is the data still there?"</strong> Sample: "Yes if the data directory is on a PVC; no if it is in the container's writable layer or an emptyDir." Follow-up: how do you know where it is? Read <code>PGDATA</code> and compare with <code>mountPath</code>. Common mistake: "a volume is declared, so it is fine", while it is mounted at the wrong path.</p>
<p><strong>1–2 years — "The backup Job is green every night but restore fails. What do you check?"</strong> Sample: "Does the script stop on a failing command, does it write a temporary file before renaming, are roles included, where is the copy, and was it ever loaded into an empty server." Follow-up: why is <code>pg_restore --list</code> not enough? It reads only the table of contents. Common mistake: judging by file size.</p>
<p><strong>1–2 years — "Someone deleted the namespace; the PVCs were of a Retain class. What now?"</strong> Sample: "Do not recreate in a hurry. Find the Released PV, confirm it is the right disk, remove claimRef, create a PVC with the same name and volumeName, then create the StatefulSet." Follow-up: why the PVC first? Otherwise the StatefulSet makes a new PVC and you get an empty disk. Common mistake: thinking Retain rebinds by itself.</p>
<p><strong>3+ years — "Move a database from a bare Pod to a StatefulSet without losing data."</strong> Sample: "Try on staging, dump and test the restore, stop writes, take a last dump, build the new one, load, compare, switch the app, keep the old copy until sure." Follow-up: and for a shorter outage? Build the new one as a replica and switch over, at the price of complexity. Common mistake: no way back.</p>
<h3>✅ Reference solution (read it after you finish)</h3>
<p>To run the solution, copy <code>starter</code> to <code>solution</code> and overwrite the files below. <code>solution/kustomization.yaml</code> and <code>namespace.yaml</code> are the same as in the starter. <code>storageclass.yaml</code> and <code>postgres.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          ports:
            - containerPort: 5432
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        storageClassName: labflow-keep
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p><code>files.yaml</code>, <code>backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: labflow-lab5
  annotations:
    volumeType: local
spec:
  storageClassName: labflow-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: labflow-lab5
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: uploads
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-backup
  namespace: labflow-lab5
spec:
  storageClassName: labflow-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: labflow-lab5
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: labflow-pg
                      key: password
                - name: BACKUP_DIR
                  value: /backup
                - name: KEEP
                  value: "7"
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: labflow-backup-script
            - name: backup
              persistentVolumeClaim:
                claimName: labflow-pg-backup</code></pre>
<p><code>backup.sh</code>. The keep-and-prune rule is in the last lines:</p>
<pre><code class="language-bash">set -eu
KEEP="&#36;{KEEP:-7}"
case "$KEEP" in
  ''|*[!0-9]*) echo "KEEP must be a positive integer" &gt;&amp;2; exit 2 ;;
esac
[ "$KEEP" -ge 1 ] || { echo "KEEP must be at least 1" &gt;&amp;2; exit 2; }

base="&#36;{BACKUP_DIR:?}/labflow-&#36;{STAMP:-$(date +%Y%m%d-%H%M%S)}"
rm -f "&#36;{BACKUP_DIR:?}"/labflow-[0-9]*.tmp

pg_dump -Fc -f "$base.dump.tmp"
pg_restore --list "$base.dump.tmp" &gt; /dev/null
pg_dumpall --globals-only -f "$base.globals.sql.tmp"
mv "$base.globals.sql.tmp" "$base.globals.sql"
mv "$base.dump.tmp" "$base.dump"

ls -1 "$BACKUP_DIR"/labflow-[0-9]*.dump | sort -r | tail -n +"$((KEEP + 1))" |
while IFS= read -r old; do
  rm -f -- "&#36;{old:?}" "&#36;{old%.dump}.globals.sql"
done
echo "OK $(basename "$base.dump")"</code></pre>
<p><code>velero-schedule.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-lab5-dem
  namespace: velero
spec:
  schedule: "CRON_TZ=Asia/Ho_Chi_Minh 30 2 * * *"
  useOwnerReferencesInBackup: false
  template:
    includedNamespaces:
      - labflow-lab5
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/solution</code></pre>
<div class="out">BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/solution
PASS D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer
PASS D2 CSDL là StatefulSet đứng sau headless Service
PASS D3 đúng 1 bản (chưa cấu hình nhân bản)
PASS D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates
PASS D5 không mật khẩu viết thẳng, ảnh ghim tag
PASS D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)
PASS D7 CronJob có múi giờ, không chạy chồng, có hạn chạy
PASS D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu
PASS D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate
PASS D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL
ĐIỂM: 10/10</div>
<div class="out">THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: chay/k8s-5-5-lab/solution
PASS T1 chạy tốt: đủ cặp dump + globals, không còn .tmp
PASS T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên
PASS T3 tệp dump không đọc được mục lục: báo lỗi
PASS T4 pg_dumpall hỏng: không công nhận nửa cặp
PASS T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất
PASS T6 KEEP=3 nhưng lượt này hỏng: không xoá gì
PASS T7 không đụng tệp người khác để trong thư mục
PASS T8 KEEP=0: từ chối, không xoá gì
ĐẠT 8/8</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/solution

dữ liệu CSDL nằm ở : PVC hạng labflow-keep (Retain)
bản dump nằm ở     : PVC hạng labflow-keep (Retain)

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | còn                        | còn
xoá StatefulSet của CSDL        | còn                        | còn
gõ nhầm DELETE FROM booking     | MẤT (ổ ghi cả lệnh xoá)    | còn
kubectl delete namespace        | còn, PV Released (gắn tay) | còn, PV Released (gắn tay)
mất cả cụm                      | MẤT                        | MẤT</div>
<p>The two "MẤT" (lost) places left in the table cannot be fixed by this manifest. Deleted rows need a dump or the WAL (write-ahead log). Losing the cluster needs a copy outside it. And a score of 10/10 is not the finish line: the grader only reads declarations.</p>
<p>Two helper programs: <code>04-ban-dung.mjs</code> lists the build, <code>06-doc-yaml.mjs</code> reads every YAML file of the lab to catch indentation errors.</p>
<pre><code class="language-javascript">import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/solution';
console.log(&#96;$ kubectl kustomize &#36;{dir}  (chỉ in kind, tên, namespace)&#96;);
const docs = build(dir);
for (const d of docs) console.log(&#96;&#36;{d.kind.padEnd(22)} &#36;{d.metadata.name.padEnd(34)} &#36;{d.metadata.namespace ?? '(cấp cụm)'}&#96;);
const volumes = find(docs, 'CronJob').spec.jobTemplate.spec.template.spec.volumes;
console.log(&#96;&#92;nCronJob gắn ConfigMap: &#36;{volumes.find((v) =&gt; v.configMap).configMap.name}&#96;);</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import { load } from './kz.mjs';

const root = 'chay/k8s-5-5-lab';
for (const f of fs.readdirSync(root, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml') &amp;&amp; !x.startsWith('myfix')).sort()) {
  console.log(&#96;&#36;{f.padEnd(36)} &#36;{load(&#96;&#36;{root}/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join('  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/04-ban-dung.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/06-doc-yaml.mjs</code></pre>
<div class="out">$ kubectl kustomize chay/k8s-5-5-lab/solution  (chỉ in kind, tên, namespace)
Namespace              labflow-lab5                       (cấp cụm)
StorageClass           labflow-keep                       (cấp cụm)
ConfigMap              labflow-backup-script-m6mtgddh4c   labflow-lab5
Service                labflow-pg                         labflow-lab5
PersistentVolumeClaim  labflow-pg-backup                  labflow-lab5
PersistentVolumeClaim  labflow-uploads                    labflow-lab5
Deployment             labflow-files                      labflow-lab5
StatefulSet            labflow-pg                         labflow-lab5
CronJob                labflow-pg-dump                    labflow-lab5

CronJob gắn ConfigMap: labflow-backup-script-m6mtgddh4c</div>
<div class="out">extra/drill.yaml                     Service/labflow-pg-drill  Pod/labflow-pg-drill  Job/labflow-pg-drill-restore
extra/mile-check-pg.yaml             Pod/pg-check
extra/reader.yaml                    Pod/labflow-backup-reader
moc-5/base/backup.yaml               PersistentVolumeClaim/shuttle-pg-backup  CronJob/shuttle-pg-dump
moc-5/base/db.yaml                   Service/shuttle-postgres  StatefulSet/shuttle-postgres
moc-5/base/kustomization.yaml        Kustomization/-
moc-5/cluster/storageclass.yaml      StorageClass/shuttle-keep
moc-5/overlays/dev/kustomization.yaml Kustomization/-
moc-5/overlays/dev/namespace.yaml    Namespace/shuttlebook-dev
moc-5/overlays/prod/kustomization.yaml Kustomization/-
moc-5/overlays/prod/namespace.yaml   Namespace/shuttlebook-prod
solution/backup.yaml                 PersistentVolumeClaim/labflow-pg-backup  CronJob/labflow-pg-dump
solution/files.yaml                  PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
solution/kustomization.yaml          Kustomization/-
solution/namespace.yaml              Namespace/labflow-lab5
solution/postgres.yaml               Service/labflow-pg  StatefulSet/labflow-pg
solution/storageclass.yaml           StorageClass/labflow-keep
solution/velero-schedule.yaml        Schedule/labflow-lab5-dem
starter/backup.yaml                  CronJob/labflow-pg-dump
starter/files.yaml                   PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
starter/kustomization.yaml           Kustomization/-
starter/namespace.yaml               Namespace/labflow-lab5
starter/postgres.yaml                Service/labflow-pg  Deployment/labflow-pg
starter/storageclass.yaml            StorageClass/labflow-keep
starter/velero-schedule.yaml         Schedule/labflow-lab5-dem</div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Copy <code>starter</code> to <code>myfix</code>. Change only <code>backup.sh</code> until <code>03-thu-script.mjs</code> passes 8/8.</li><li>Predict, then try: in <code>myfix/backup.sh</code> move the pruning block above <code>pg_dump</code>. Which case fails? Put it back.</li><li>Fix the manifests until <code>01-cham.mjs</code> scores 10/10.</li><li>Predict, then try: change <code>reclaimPolicy</code> to <code>Delete</code> and run <code>02-pha-thu.mjs</code>. Which cells change? Put it back.</li></ol><p><strong>Done when:</strong> step 1 prints <code>ĐẠT 8/8</code>; step 2 has at least T6 as FAIL (a failed run after old copies were already deleted); step 3 prints <code>ĐIỂM: 10/10</code>; in step 4 both cells of the <code>kubectl delete namespace</code> row become <code>MẤT</code>.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Reclaim policy</span><span class="v">Whether the disk is destroyed or kept when the claim is removed.</span></div><div class="kv"><span class="k">PV Released</span><span class="v">The PVC is gone, the disk remains and waits to be rebound.</span></div><div class="kv"><span class="k">Retention</span><span class="v">How many backups are kept and which are deleted.</span></div><div class="kv"><span class="k">Atomic rename</span><span class="v">A file gets its real name only once fully written.</span></div><div class="kv"><span class="k">Globals</span><span class="v">Roles, password hashes, tablespaces; pg_dump does not take them.</span></div><div class="kv"><span class="k">Restore drill</span><span class="v">Load the copy into an empty place and compare.</span></div><div class="kv"><span class="k">RPO / RTO</span><span class="v">Maximum data loss / time until it runs again.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>A green Pod does not prove the data is on a durable disk: compare <code>PGDATA</code> with <code>mountPath</code>.</li><li>StatefulSet, Retain and PVC protect against losing a Pod, not against deleting rows.</li><li>A backup script must report failure, and prune only after the new copy is complete.</li><li>A dump inside the cluster goes with the cluster: keep a copy outside.</li><li>Restoring into an empty server and counting is the proof.</li><li>One VPS with Compose needs no StatefulSet, but needs the same backup discipline.</li></ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-6-quiz">5.6 — Chapter 5 quiz</a>. Full path: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes</span><span class="lc-sub">Reclaim policy, the Released phase, pre-binding a PV.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets</span><span class="lc-sub">Identity, claim templates, PVC retention.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">timeZone, concurrencyPolicy and schedule limits.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL documentation</span><span class="lc-sub">Look up pg_dump, pg_dumpall, pg_restore.</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Velero documentation</span><span class="lc-sub">File system backup, schedules, restore.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.5 · 🧪 Lab chương 5 + 🛠 Mốc dự án 5</span>
<h2>Dữ liệu chỉ an toàn khi bạn đã phá thử và khôi phục lại được</h2>
<p class="lead">Bạn nhận một bộ manifest (tệp YAML mô tả đối tượng) cho dữ liệu của LabFlow: dựng được, không báo lỗi, và mất dữ liệu ở sự cố nào cũng vậy. Bạn sửa cho đạt 10/10, viết script sao lưu biết giữ và dọn bản cũ, diễn tập khôi phục vào một máy chủ PostgreSQL trống, rồi làm Mốc dự án 5.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/postgresql/learn?lessonSlug=postgresql-15-1-pg-dump">PostgreSQL 15.1 — pg_dump</a>, <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS 10.4 — bằng chứng duy nhất là một cú phục hồi</a> và <a href="/courses/docker/learn?lessonSlug=dk-7-5-sao-luu">Docker 7.5 — sao lưu, khôi phục</a>: công cụ dump, và luật “chưa khôi phục thử thì chưa có bản sao lưu”. Lab này không giảng lại, mà bắt bạn làm điều đó bằng đối tượng Kubernetes.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">5.1 Volume, PV, PVC</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">5.2 StatefulSet</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">5.3 PostgreSQL trên Kubernetes</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">5.4 Sao lưu bằng Velero</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>
<h3>1. Bối cảnh — “apply xanh hết mà”</h3>
<p>Tình huống giả định: nhóm đồ án SWP391 đưa LabFlow (app đặt phòng lab) lên cụm kind (cụm Kubernetes chạy trong Docker trên máy bạn). Một bạn viết phần dữ liệu: PostgreSQL, dịch vụ lưu tệp phiếu mượn, và một việc sao lưu hằng đêm. Tuần sau demo. Bạn là người rà lại.</p>
<p>Liên tưởng đời thường: chuỗi quán ăn và cuốn sổ nợ. PVC (phiếu xin ổ đĩa) là phiếu thuê tủ đồ. StorageClass (hạng lưu trữ) là loại tủ, kèm quy định trả phiếu thì tủ bị huỷ hay giữ. StatefulSet là người giữ đúng tủ số 0 cho đầu bếp số 0. CronJob (việc hẹn giờ) là người mỗi đêm chép sổ. Bản chép để chung tủ với sổ gốc, hoặc chưa ai mở ra đọc, thì chưa cứu được gì.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Phá thử</span><span class="lz-d">Xem bộ khởi đầu mất gì ở từng sự cố.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Chấm D1–D10</span><span class="lz-d">Từ 0/10 lên 10/10.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Viết backup.sh</span><span class="lz-d">Tám tình huống, chạy bằng shell thật.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Diễn tập trên kind</span><span class="lz-d">Xoá thật, chép bản dump ra máy, khôi phục vào máy chủ trống.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Velero (tuỳ chọn)</span><span class="lz-d">Sao tài nguyên và ổ tệp.</span></div><div class="lz-step"><span class="lz-k">Trạm 6</span><span class="lz-t">Mốc dự án 5</span><span class="lz-d">CSDL của đề tài bạn có ổ bền và sao lưu.</span></div></div>
<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Dữ liệu không đi qua một chỗ duy nhất. Khi hỏng, hãy hỏi: chặng nào đang giữ việc này?</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">API server (cửa nhận lệnh) và etcd (kho trạng thái)</div><div class="lz-nsub">Lưu bản ghi StatefulSet, PVC, PV, CronJob, Secret. Dữ liệu bảng KHÔNG nằm ở đây.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Controller manager (các vòng điều hoà)</div><div class="lz-nsub">Tạo Pod và PVC cho StatefulSet, ghép PVC với PV, sinh Job theo lịch.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Scheduler (bộ xếp chỗ) và provisioner (bộ cấp ổ)</div><div class="lz-nsub">Chọn node trước, rồi ổ mới được tạo ở đúng node đó.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kubelet (người quản lý trên node)</div><div class="lz-nsub">Gắn ổ, gắn Secret và script thành tệp, chạy pg_isready, gửi tín hiệu tắt.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS (danh bạ tên trong cụm)</div><div class="lz-nsub">Đổi tên labflow-pg (headless Service, Service không có IP ảo) thẳng ra IP của Pod CSDL.</div></div></div></div>
<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Mọi thứ nằm trong namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab5</code>. Giữ nguyên tên đối tượng: <code>labflow-pg</code>, <code>labflow-files</code>, <code>labflow-uploads</code>, <code>labflow-pg-dump</code>, <code>labflow-keep</code>. PVC cho bản sao lưu tên <code>labflow-pg-backup</code>. Mật khẩu CSDL nằm trong Secret <code>labflow-pg</code>, khoá <code>password</code>, tạo bằng lệnh, không nằm trong tệp nào.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>D1</td><td>Ổ CSDL thuộc StorageClass có <code>reclaimPolicy: Retain</code> (giữ ổ) và <code>volumeBindingMode: WaitForFirstConsumer</code> (đợi có Pod mới cấp ổ)</td><td>5.1</td></tr>
<tr><td>D2</td><td>CSDL là StatefulSet, <code>serviceName</code> trỏ tới headless Service</td><td>5.2</td></tr>
<tr><td>D3</td><td>Đúng 1 bản sao, vì không cấu hình nhân bản</td><td>5.3</td></tr>
<tr><td>D4</td><td>Thư mục dữ liệu nằm trên ổ sinh từ <code>volumeClaimTemplates</code> (khuôn phiếu xin ổ), <code>PGDATA</code> là thư mục con của ổ</td><td>5.2, 5.3</td></tr>
<tr><td>D5</td><td>Không mật khẩu viết thẳng, mọi ảnh ghim tag</td><td>4.2, 5.3</td></tr>
<tr><td>D6</td><td>CSDL có readinessProbe (câu hỏi “sẵn sàng chưa”) và ít nhất 30 giây để tắt êm</td><td>5.3</td></tr>
<tr><td>D7</td><td>CronJob có <code>timeZone</code>, <code>concurrencyPolicy: Forbid</code>, <code>activeDeadlineSeconds</code> (hạn chạy tối đa)</td><td>5.3</td></tr>
<tr><td>D8</td><td>Bản dump ghi vào một PVC khác ổ dữ liệu</td><td>5.3</td></tr>
<tr><td>D9</td><td>PVC tệp tải lên cấp phát động được; Deployment 1 bản dùng ổ RWO (một node ghi) với <code>strategy: Recreate</code></td><td>5.1</td></tr>
<tr><td>D10</td><td>Lịch Velero chứa đúng namespace, lấy ổ <code>uploads</code>, không chép thư mục dữ liệu Postgres đang chạy</td><td>5.4</td></tr>
</tbody></table>
<p><strong>Phần viết mã.</strong> Viết lại <code>backup.sh</code>. Biến vào: <code>BACKUP_DIR</code> (nơi ghi), <code>KEEP</code> (số cặp bản sao giữ lại), <code>STAMP</code> (dấu thời gian; không đặt thì lấy giờ hiện tại). Mỗi lượt tạo một cặp <code>labflow-STAMP.dump</code> và <code>labflow-STAMP.globals.sql</code> (role và mật khẩu băm). Bất kỳ bước nào hỏng: thoát mã khác 0 và không làm mất bản cũ. Chỉ sau khi cặp mới đã xong mới được xoá cặp cũ vượt quá <code>KEEP</code>.</p>
<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên, kubectl (cài ở bài 0.1, chỉ dùng phía client), gói js-yaml và <code>dash</code> (một shell nhỏ; macOS và Ubuntu có sẵn, Windows gõ trong WSL). Mọi khối kết quả trong bài là lần chạy thật trên máy soạn (macOS arm64, Node 26.8.1, kubectl 1.34.1; bản kubectl này đã hết hỗ trợ, bạn dùng bản mới hơn, mã băm trong tên ConfigMap là của lần chạy đó).</p>
<pre><code class="language-bash">mkdir -p lab-5-5/chay/k8s-5-5-lab lab-5-5/tmp
cd lab-5-5
npm init -y
npm install js-yaml@4
mkdir -p chay/k8s-5-5-lab/starter chay/k8s-5-5-lab/extra</code></pre>
<pre><code class="language-text">chay/k8s-5-5-lab/
  kz.mjs  01-cham.mjs  02-pha-thu.mjs  03-thu-script.mjs
  starter/   kustomization.yaml  namespace.yaml  storageclass.yaml
             postgres.yaml  files.yaml  backup.yaml  backup.sh
             velero-schedule.yaml
  extra/     reader.yaml  drill.yaml  mile-check-pg.yaml</code></pre>
<p><code>starter/kustomization.yaml</code>. <code>configMapGenerator</code> gói <code>backup.sh</code> thành một ConfigMap. Nhờ vậy tệp bạn thử trên máy cũng chính là tệp chạy trên cụm.</p>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - namespace.yaml
  - storageclass.yaml
  - postgres.yaml
  - files.yaml
  - backup.yaml
configMapGenerator:
  - name: labflow-backup-script
    namespace: labflow-lab5
    files:
      - backup.sh</code></pre>
<p><code>starter/namespace.yaml</code> và <code>storageclass.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab5</code></pre>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Delete
volumeBindingMode: Immediate</code></pre>
<p><code>starter/postgres.yaml</code> (mật khẩu giả, cố ý để lộ):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  selector:
    app: labflow-pg
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: postgres
          image: postgres:latest
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD
              value: "123456"
          volumeMounts:
            - name: data
              mountPath: /data
      volumes:
        - name: data
          emptyDir: {}</code></pre>
<p><code>starter/files.yaml</code>, <code>backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: labflow-lab5
spec:
  storageClassName: ""
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: labflow-lab5
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: cache
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: labflow-lab5
spec:
  schedule: "0 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  value: "123456"
                - name: BACKUP_DIR
                  value: /backup
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: labflow-backup-script
            - name: backup
              emptyDir: {}</code></pre>
<p><code>starter/backup.sh</code>. Người viết muốn “dọn cho đỡ đầy đĩa”. Đừng bao giờ chạy tay tệp này vào một thư mục thật: dòng đầu xoá mọi tệp trong <code>BACKUP_DIR</code>.</p>
<pre><code class="language-bash">rm -f "&#36;{BACKUP_DIR:?}"/*
pg_dump -Fc -f "$BACKUP_DIR/labflow-&#36;{STAMP:-$(date +%Y%m%d-%H%M%S)}.dump"
echo "OK"</code></pre>
<p><code>starter/velero-schedule.yaml</code> để riêng, không nằm trong <code>resources</code>, vì cụm chưa cài Velero thì không nhận loại đối tượng này:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-lab5-dem
  namespace: velero
spec:
  schedule: "0 2 * * *"
  template:
    includedNamespaces:
      - default
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<h3>Bộ công cụ chấm</h3>
<p>Lưu các tệp sau vào <code>chay/k8s-5-5-lab/</code>. Đừng sửa chúng. <code>kz.mjs</code> gọi <code>kubectl kustomize</code> thật và tìm xem một đường dẫn trong container thật sự nằm trên loại lưu trữ nào:</p>
<pre><code class="language-javascript">import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

export function build(dir) {
  const r = spawnSync('kubectl', ['kustomize', dir], {
    encoding: 'utf8',
    env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  });
  if (r.error) throw r.error;
  if (r.status !== 0) throw new Error(r.stderr.trim());
  return yaml.loadAll(r.stdout).filter(Boolean);
}
export const load = (file) =&gt; yaml.loadAll(fs.readFileSync(file, 'utf8')).filter(Boolean);
export const find = (docs, kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));
export const podSpec = (d) =&gt; d?.spec?.jobTemplate?.spec.template.spec ?? d?.spec?.template?.spec;
export const database = (docs) =&gt; docs.find((d) =&gt; ['Deployment', 'StatefulSet'].includes(d.kind)
  &amp;&amp; podSpec(d).containers.some((c) =&gt; c.image.startsWith('postgres')));
export const env = (container, name) =&gt; (container.env ?? []).find((e) =&gt; e.name === name);

// Where does &lt;path&gt; inside the first container really live?
export function storageAt(docs, workload, path) {
  const spec = podSpec(workload);
  const mount = spec.containers[0].volumeMounts?.find((m) =&gt; path === m.mountPath || path.startsWith(&#96;&#36;{m.mountPath}/&#96;));
  if (!mount) return { type: 'container' };
  const template = workload.spec.volumeClaimTemplates?.find((t) =&gt; t.metadata.name === mount.name);
  if (template) return { type: 'pvc', claim: template, fromTemplate: true };
  const volume = spec.volumes.find((v) =&gt; v.name === mount.name);
  if (volume.persistentVolumeClaim) {
    const claim = find(docs, 'PersistentVolumeClaim', volume.persistentVolumeClaim.claimName);
    return claim ? { type: 'pvc', claim } : { type: 'missing' };
  }
  return { type: volume.emptyDir ? 'emptyDir' : 'other' };
}</code></pre>
<p><code>01-cham.mjs</code> chấm D1–D10:</p>
<pre><code class="language-javascript">import { build, load, find, podSpec, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const docs = build(dir);
const [velero] = load(&#96;&#36;{dir}/velero-schedule.yaml&#96;);
const db = database(docs);
const dbSpec = podSpec(db);
const pg = dbSpec.containers[0];
const cron = find(docs, 'CronJob');
const job = cron.spec.jobTemplate.spec;
const files = find(docs, 'Deployment', 'labflow-files');
const uploads = find(docs, 'PersistentVolumeClaim', 'labflow-uploads');
// Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
const dataDir = env(pg, 'PGDATA')?.value ?? '/var/lib/postgresql/data';
const data = storageAt(docs, db, dataDir);
const dump = storageAt(docs, cron.spec.jobTemplate, env(job.template.spec.containers[0], 'BACKUP_DIR').value);
const service = find(docs, 'Service', 'labflow-pg');
const containers = docs.flatMap((d) =&gt; podSpec(d)?.containers ?? []);

const results = [];
const check = (title, errors) =&gt; results.push([title, errors.filter(Boolean)]);
const keep = find(docs, 'StorageClass', data.claim?.spec.storageClassName);
check('D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer', [
  !keep &amp;&amp; 'ổ CSDL chưa dùng StorageClass nào khai trong thư mục',
  keep &amp;&amp; keep.reclaimPolicy !== 'Retain' &amp;&amp; &#96;reclaimPolicy=&#36;{keep.reclaimPolicy}&#96;,
  keep &amp;&amp; keep.volumeBindingMode !== 'WaitForFirstConsumer' &amp;&amp; &#96;volumeBindingMode=&#36;{keep.volumeBindingMode}&#96;,
]);
check('D2 CSDL là StatefulSet đứng sau headless Service', [
  db.kind !== 'StatefulSet' &amp;&amp; &#96;đang là &#36;{db.kind}&#96;,
  db.spec.serviceName !== service.metadata.name &amp;&amp; 'serviceName không trỏ labflow-pg',
  service.spec.clusterIP !== 'None' &amp;&amp; 'Service chưa headless (clusterIP: None)',
]);
check('D3 đúng 1 bản (chưa cấu hình nhân bản)', [db.spec.replicas !== 1 &amp;&amp; &#96;replicas=&#36;{db.spec.replicas}&#96;]);
check('D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates', [
  !data.fromTemplate &amp;&amp; &#96;&#36;{dataDir} đang nằm ở: &#36;{data.type}&#96;,
  !env(pg, 'PGDATA') &amp;&amp; 'chưa đặt PGDATA vào thư mục con của ổ',
]);
check('D5 không mật khẩu viết thẳng, ảnh ghim tag', [
  ...containers.flatMap((c) =&gt; c.env ?? []).filter((e) =&gt; /PASSWORD/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value)
    .map((e) =&gt; &#96;&#36;{e.name} ghi thẳng giá trị&#96;),
  ...containers.filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;),
]);
check('D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)', [
  !pg.readinessProbe &amp;&amp; 'thiếu readinessProbe',
  (dbSpec.terminationGracePeriodSeconds ?? 30) &lt; 30 &amp;&amp; &#96;terminationGracePeriodSeconds=&#36;{dbSpec.terminationGracePeriodSeconds}&#96;,
]);
check('D7 CronJob có múi giờ, không chạy chồng, có hạn chạy', [
  !cron.spec.timeZone &amp;&amp; 'thiếu timeZone',
  cron.spec.concurrencyPolicy !== 'Forbid' &amp;&amp; &#96;concurrencyPolicy=&#36;{cron.spec.concurrencyPolicy ?? 'Allow (mặc định)'}&#96;,
  !job.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
]);
check('D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu', [
  dump.type !== 'pvc' &amp;&amp; &#96;thư mục sao lưu đang là: &#36;{dump.type}&#96;,
  dump.type === 'pvc' &amp;&amp; dump.claim === data.claim &amp;&amp; 'chung ổ với dữ liệu',
]);
check('D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate', [
  uploads.spec.storageClassName === '' &amp;&amp; 'storageClassName: "" tắt cấp phát động',
  files.spec.strategy?.type !== 'Recreate' &amp;&amp; 'ổ RWO mà strategy không phải Recreate',
]);
const picked = (w) =&gt; (w.spec.template.metadata.annotations?.['backup.velero.io/backup-volumes'] ?? '').split(',');
check('D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL', [
  !velero.spec.template.includedNamespaces.includes(files.metadata.namespace) &amp;&amp; 'Schedule không chứa namespace của lab',
  !picked(files).includes('uploads') &amp;&amp; 'volume uploads không được chọn',
  uploads.metadata.annotations?.volumeType !== 'local' &amp;&amp; 'PVC uploads thiếu volumeType: local (kind)',
  picked(db).includes('data') &amp;&amp; 'đang chép thư mục dữ liệu Postgres',
]);

console.log(&#96;BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of [...new Set(errors)]) console.log(&#96;     - &#36;{e}&#96;);
}
console.log(&#96;ĐIỂM: &#36;{results.filter(([, e]) =&gt; !e.length).length}/10&#96;);</code></pre>
<p><code>02-pha-thu.mjs</code> là mô phỏng: đọc bản dựng rồi trả lời “sự cố này thì còn gì”. Nó giữ đúng các quy tắc: dữ liệu ngoài PVC đi theo Pod; xoá StatefulSet mặc định giữ PVC; xoá namespace thì PVC bị xoá và số phận ổ theo <code>reclaimPolicy</code>. Nó giả định cụm kind (ổ nằm trong chính node), hạng không khai trong thư mục được coi là Delete, và bỏ qua lỗi đĩa, thời gian, mạng, etcd.</p>
<pre><code class="language-javascript">import { build, load, find, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const docs = build(dir);
if (process.argv[3]) docs.push(...load(process.argv[3]));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/');
console.log(&#96;manifest: &#36;{dir}&#92;n&#96;);
const db = database(docs);
const cron = find(docs, 'CronJob');
const dumpDir = env(cron.spec.jobTemplate.spec.template.spec.containers[0], 'BACKUP_DIR').value;
// Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
const data = storageAt(docs, db, env(db.spec.template.spec.containers[0], 'PGDATA')?.value ?? '/var/lib/postgresql/data');
const dump = storageAt(docs, cron.spec.jobTemplate, dumpDir);
// A class that is not in the folder is treated like kind's "standard": Delete
const reclaim = (s) =&gt; find(docs, 'StorageClass', s.claim.spec.storageClassName)?.reclaimPolicy ?? 'Delete';
const whenDeleted = db.spec.persistentVolumeClaimRetentionPolicy?.whenDeleted ?? 'Retain';

function fate(store, event) {
  if (event === 'cluster') return 'MẤT';
  if (store.type !== 'pvc') return 'MẤT';
  const released = reclaim(store) === 'Retain' ? 'còn, PV Released (gắn tay)' : 'MẤT';
  if (event === 'namespace') return released;
  if (event === 'workload' &amp;&amp; store.fromTemplate &amp;&amp; whenDeleted === 'Delete') return released;
  if (event === 'sql' &amp;&amp; store === data) return 'MẤT (ổ ghi cả lệnh xoá)';
  return 'còn';
}

const events = [
  ['pod', 'xoá Pod CSDL (nâng ảnh, drain)'],
  ['workload', &#96;xoá &#36;{db.kind} của CSDL&#96;],
  ['sql', 'gõ nhầm DELETE FROM booking'],
  ['namespace', 'kubectl delete namespace'],
  ['cluster', 'mất cả cụm'],
];
const name = (s) =&gt; (s.type === 'pvc' ? &#96;PVC hạng &#36;{s.claim.spec.storageClassName ?? 'mặc định'} (&#36;{reclaim(s)})&#96; : s.type);
console.log(&#96;dữ liệu CSDL nằm ở : &#36;{name(data)}&#96;);
console.log(&#96;bản dump nằm ở     : &#36;{name(dump)}&#92;n&#96;);
console.log(&#96;&#36;{'sự cố'.padEnd(32)}| &#36;{'dữ liệu đang chạy'.padEnd(27)}| bản dump đã có&#96;);
for (const [id, label] of events) console.log(&#96;&#36;{label.padEnd(32)}| &#36;{fate(data, id).padEnd(27)}| &#36;{fate(dump, id)}&#96;);
if (db.spec.replicas &gt; 1) console.log(&#96;&#92;nCẢNH BÁO: &#36;{db.spec.replicas} bản mà không nhân bản = &#36;{db.spec.replicas} CSDL rời nhau&#96;);</code></pre>
<p><code>03-thu-script.mjs</code> chạy <code>backup.sh</code> của bạn bằng shell thật. Chỉ <code>pg_dump</code>, <code>pg_dumpall</code>, <code>pg_restore</code> là bản giả, để cố tình làm hỏng từng bước. Mọi tệp nó tạo và xoá đều nằm trong <code>tmp/thu-script-5-5</code>.</p>
<pre><code class="language-javascript">// REAL shell run (dash) of &lt;dir&gt;/backup.sh. pg_dump, pg_dumpall and pg_restore are FAKE stand-ins
import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/starter';
const script = path.resolve(dir, 'backup.sh');
if (!fs.existsSync(script)) throw new Error(&#96;không thấy &#36;{script}&#96;);
const root = path.resolve('tmp/thu-script-5-5');
const bin = &#96;&#36;{root}/bin&#96;;
const out = &#96;&#36;{root}/backup&#96;;
const NEW = '20261208-020000';
const OLD = ['20261201-020000', '20261202-020000', '20261203-020000', '20261204-020000', '20261205-020000'];

const writer = (step) =&gt; &#96;#!/bin/sh
while [ "$1" != "-f" ]; do shift; done
printf 'HALF1' &gt; "$2"
if [ "&#92;&#36;{FAIL:-}" = &#36;{step} ]; then exit 1; fi
printf 'HALF2' &gt;&gt; "$2"
&#96;;

function run({ old = 0, fail = '', keep = '7', extra = [] }) {
  fs.rmSync(root, { recursive: true, force: true });
  fs.mkdirSync(bin, { recursive: true });
  fs.mkdirSync(out);
  fs.writeFileSync(&#96;&#36;{bin}/pg_dump&#96;, writer('dump'), { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{bin}/pg_dumpall&#96;, writer('globals'), { mode: 0o755 });
  fs.writeFileSync(&#96;&#36;{bin}/pg_restore&#96;, '#!/bin/sh&#92;nif [ "&#36;{FAIL:-}" = list ]; then exit 1; fi&#92;n', { mode: 0o755 });
  const before = [...OLD.slice(0, old).flatMap((s) =&gt; pair(s)), ...extra];
  for (const f of before) fs.writeFileSync(&#96;&#36;{out}/&#36;{f}&#96;, 'OLD');
  const r = spawnSync('dash', [script], {
    env: { PATH: &#96;&#36;{bin}:/bin:/usr/bin&#96;, BACKUP_DIR: out, STAMP: NEW, KEEP: keep, FAIL: fail },
    encoding: 'utf8', timeout: 5000,
  });
  if (r.error) throw r.error;
  return { code: r.status, before, after: fs.readdirSync(out) };
}

const pair = (s) =&gt; [&#96;labflow-&#36;{s}.dump&#96;, &#96;labflow-&#36;{s}.globals.sql&#96;];
const same = (a, b) =&gt; JSON.stringify([...a].sort()) === JSON.stringify([...b].sort());
const failed = (r) =&gt; r.code !== 0 &amp;&amp; r.before.every((f) =&gt; r.after.includes(f)) &amp;&amp; !r.after.includes(&#96;labflow-&#36;{NEW}.dump&#96;);
const hand = ['truoc-khi-nang-cap.dump', 'ghi-chu.txt'];

const cases = [
  ['T1 chạy tốt: đủ cặp dump + globals, không còn .tmp', {}, (r) =&gt; r.code === 0 &amp;&amp; same(r.after, pair(NEW))],
  ['T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên', { old: 2, fail: 'dump' }, failed],
  ['T3 tệp dump không đọc được mục lục: báo lỗi', { old: 2, fail: 'list' }, failed],
  ['T4 pg_dumpall hỏng: không công nhận nửa cặp', { old: 2, fail: 'globals' }, failed],
  ['T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất', { old: 4, keep: '3' },
    (r) =&gt; r.code === 0 &amp;&amp; same(r.after, [...pair(NEW), ...pair(OLD[3]), ...pair(OLD[2])])],
  ['T6 KEEP=3 nhưng lượt này hỏng: không xoá gì', { old: 5, keep: '3', fail: 'dump' }, failed],
  ['T7 không đụng tệp người khác để trong thư mục', { old: 2, keep: '1', extra: hand },
    (r) =&gt; r.code === 0 &amp;&amp; same(r.after, [...pair(NEW), ...hand])],
  ['T8 KEEP=0: từ chối, không xoá gì', { old: 2, keep: '0' }, failed],
];

console.log(&#96;THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: &#36;{dir}&#96;);
let ok = 0;
try {
  for (const [title, opts, good] of cases) {
    const r = run(opts);
    const pass = good(r);
    ok += pass ? 1 : 0;
    console.log(&#96;&#36;{pass ? 'PASS' : 'FAIL'} &#36;{title}&#96;);
    if (!pass) console.log(&#96;     - exit &#36;{r.code}, còn &#36;{r.after.length} tệp, mất &#36;{r.before.filter((f) =&gt; !r.after.includes(f)).length} tệp có từ trước&#96;);
  }
} finally {
  fs.rmSync(root, { recursive: true, force: true });
}
console.log(&#96;ĐẠT &#36;{ok}/&#36;{cases.length}&#96;);</code></pre>
<h3>5. Trạm 1 và 2: phá thử rồi chấm</h3>
<pre><code class="language-bash">node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/starter

dữ liệu CSDL nằm ở : container
bản dump nằm ở     : emptyDir

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | MẤT                        | MẤT
xoá Deployment của CSDL         | MẤT                        | MẤT
gõ nhầm DELETE FROM booking     | MẤT                        | MẤT
kubectl delete namespace        | MẤT                        | MẤT
mất cả cụm                      | MẤT                        | MẤT

CẢNH BÁO: 3 bản mà không nhân bản = 3 CSDL rời nhau</div>
<p>Đọc cột giữa: chỉ cần Pod CSDL bị thay là dữ liệu mất. Lệnh nâng ảnh, nâng node, hay kubelet đuổi Pod đều làm việc đó. Cột phải: “sao lưu” ghi vào <code>emptyDir</code> (thư mục tạm của Pod) nên đi theo Pod của Job.</p>
<pre><code class="language-bash">node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/starter
FAIL D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer
     - reclaimPolicy=Delete
     - volumeBindingMode=Immediate
FAIL D2 CSDL là StatefulSet đứng sau headless Service
     - đang là Deployment
     - serviceName không trỏ labflow-pg
     - Service chưa headless (clusterIP: None)
FAIL D3 đúng 1 bản (chưa cấu hình nhân bản)
     - replicas=3
FAIL D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates
     - /var/lib/postgresql/data đang nằm ở: container
     - chưa đặt PGDATA vào thư mục con của ổ
FAIL D5 không mật khẩu viết thẳng, ảnh ghim tag
     - POSTGRES_PASSWORD ghi thẳng giá trị
     - PGPASSWORD ghi thẳng giá trị
     - ảnh postgres:latest
FAIL D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)
     - thiếu readinessProbe
     - terminationGracePeriodSeconds=2
FAIL D7 CronJob có múi giờ, không chạy chồng, có hạn chạy
     - thiếu timeZone
     - concurrencyPolicy=Allow (mặc định)
     - thiếu activeDeadlineSeconds
FAIL D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu
     - thư mục sao lưu đang là: emptyDir
FAIL D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate
     - storageClassName: "" tắt cấp phát động
     - ổ RWO mà strategy không phải Recreate
FAIL D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL
     - Schedule không chứa namespace của lab
     - volume uploads không được chọn
     - PVC uploads thiếu volumeType: local (kind)
ĐIỂM: 0/10</div>
<p>Chú ý D4: manifest có gắn một ổ tên <code>data</code>, nhưng gắn vào <code>/data</code>. PostgreSQL không ghi vào đó. Với ảnh chính thức bản 17 trở xuống, thư mục dữ liệu mặc định là <code>/var/lib/postgresql/data</code>. Từ bản 18, <code>PGDATA</code> mặc định đổi theo bản major (số phiên bản lớn): <code>/var/lib/postgresql/18/docker</code>, bản 19 là <code>/var/lib/postgresql/19/docker</code>, và ảnh khai <code>VOLUME /var/lib/postgresql</code>. Bộ khởi đầu dùng <code>postgres:latest</code>, nên đường dẫn thật tuỳ vào ngày bạn kéo ảnh. Đường nào thì dữ liệu cũng nằm ngoài ổ <code>/data</code>. Pod vẫn xanh, và đây là kiểu lỗi chỉ lộ vào ngày bạn cần dữ liệu.</p>
<table><thead><tr><th>Ảnh</th><th><code>PGDATA</code> mặc định</th><th>Ổ ở <code>/data</code> có giữ dữ liệu không</th></tr></thead><tbody><tr><td><code>postgres:17</code> trở xuống</td><td><code>/var/lib/postgresql/data</code></td><td>Không</td></tr><tr><td><code>postgres:18</code> trở lên</td><td><code>/var/lib/postgresql/&lt;major&gt;/docker</code></td><td>Không</td></tr></tbody></table>
<p>Đó là thêm một lý do phải ghim tag (D5): <code>latest</code> có thể đổi cả bản major lẫn đường dẫn dữ liệu dù bạn không sửa dòng nào. Lời giải ghim <code>postgres:17</code> và đặt <code>PGDATA</code> rõ ràng. Bộ chấm <code>01</code>, mô phỏng <code>02</code> và bộ kiểm <code>05</code> giả định đường dẫn của bản 17 khi manifest không đặt <code>PGDATA</code>, nên dòng <code>/var/lib/postgresql/data đang nằm ở: container</code> ở trên là theo giả định đó. Nếu bạn dùng bản 18 trở lên, đọc trang của ảnh trước khi chọn <code>mountPath</code>, đừng chép nguyên cấu hình của lab.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">PVC + Retain</span><span class="lz-v">Chống: Pod chết, xoá StatefulSet, xoá namespace (gắn lại bằng tay). Không chống: xoá nhầm dòng.</span></div><div class="lz-layer"><span class="lz-k">Dump theo lịch, PVC riêng</span><span class="lz-v">Chống: xoá nhầm dòng, bảng. Không chống: mất cả cụm hay đĩa của node.</span></div><div class="lz-layer"><span class="lz-k">Bản chép ngoài cụm</span><span class="lz-v">Chống: mất cả cụm. Phải giữ kín như chính dữ liệu.</span></div><div class="lz-layer"><span class="lz-k">Diễn tập khôi phục</span><span class="lz-v">Chứng minh ba lớp trên dùng được thật.</span></div></div>
<h3>6. Trạm 3: viết backup.sh</h3>
<pre><code class="language-bash">node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/starter</code></pre>
<div class="out">THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: chay/k8s-5-5-lab/starter
FAIL T1 chạy tốt: đủ cặp dump + globals, không còn .tmp
     - exit 0, còn 1 tệp, mất 0 tệp có từ trước
FAIL T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T3 tệp dump không đọc được mục lục: báo lỗi
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T4 pg_dumpall hỏng: không công nhận nửa cặp
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
FAIL T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất
     - exit 0, còn 1 tệp, mất 8 tệp có từ trước
FAIL T6 KEEP=3 nhưng lượt này hỏng: không xoá gì
     - exit 0, còn 1 tệp, mất 10 tệp có từ trước
FAIL T7 không đụng tệp người khác để trong thư mục
     - exit 0, còn 1 tệp, mất 6 tệp có từ trước
FAIL T8 KEEP=0: từ chối, không xoá gì
     - exit 0, còn 1 tệp, mất 4 tệp có từ trước
ĐẠT 0/8</div>
<p>Cả tám lượt đều thoát mã 0, nghĩa là Job báo thành công, kể cả khi dump hỏng. T2: bốn tệp cũ biến mất và thứ còn lại là một nửa bản dump. Đó là tổ hợp xấu nhất: mất bản tốt, giữ bản hỏng, báo xanh.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Kiểm đầu vào</span><span class="lz-d">KEEP vô lý thì dừng ngay.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ghi ra .tmp</span><span class="lz-d">Dở dang không bao giờ mang tên đẹp.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Kiểm rồi đổi tên</span><span class="lz-d">Đủ cả dump lẫn globals mới công nhận.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Dọn bản cũ</span><span class="lz-d">Chỉ tới được đây khi bước 1–3 đều đạt.</span></div></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — dọn bản cũ trước để “có chỗ” cho bản mới.</strong> Nếu lượt mới hỏng (mạng đứt, sai mật khẩu, đĩa đầy), bạn còn đúng số không bản. Dọn theo tuổi cũng có cùng cái bẫy: bài 5.4 cho thấy TTL (thời gian giữ) vẫn xoá bản cũ khi các lượt mới đang hỏng. Cách tránh: tạo, kiểm, đổi tên xong rồi mới xoá; đếm theo số bản tốt; chỉ xoá tệp đúng mẫu tên do chính script đặt; và viết <code>"&#36;{BIEN:?}"</code> trước mọi lệnh <code>rm</code> dùng biến, để biến rỗng thì script dừng thay vì xoá từ thư mục gốc.</p></div>
<h3>7. Gợi ý — mở từng bậc, đừng đọc hết một lượt</h3>
<div class="callout ok"><p><strong>Bậc 1 (hướng nghĩ).</strong> Chép <code>starter</code> thành <code>myfix</code>. Sửa theo thứ tự: nơi dữ liệu nằm (D4, D2, D1), rồi sao lưu (D8, D7), rồi phần còn lại. Sau mỗi lần sửa chạy lại <code>01</code> và <code>02</code>.</p></div>
<pre><code class="language-bash">cp -R chay/k8s-5-5-lab/starter chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/myfix
node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/myfix</code></pre>
<div class="callout ok"><p><strong>Bậc 2 (chỗ cần xem).</strong> D2 và D4: lấy manifest Postgres của bài 5.3 làm khung, đừng quên <code>storageClassName</code> trong khuôn phiếu. D5: ảnh <code>postgres</code> đọc được <code>POSTGRES_PASSWORD_FILE</code>; CronJob lấy <code>PGPASSWORD</code> bằng <code>secretKeyRef</code>. D10: FSB (File System Backup: sao lưu theo tệp) chỉ chép volume được ghi tên trong annotation, và trên kind cần PVC có annotation <code>volumeType: local</code>. Script: <code>set -eu</code> làm shell dừng ở lệnh lỗi đầu tiên.</p></div>
<div class="callout ok"><p><strong>Bậc 3 (gần lời giải).</strong> Khung script: kiểm <code>KEEP</code> bằng <code>case</code>; đặt <code>base</code> một lần; <code>pg_dump</code> ra <code>.dump.tmp</code>; <code>pg_restore --list</code>; <code>pg_dumpall --globals-only</code> ra <code>.globals.sql.tmp</code>; <code>mv</code> cả hai; cuối cùng <code>ls</code> các tệp <code>labflow-[0-9]*.dump</code>, <code>sort -r</code> (mới nhất lên đầu), <code>tail -n +$((KEEP + 1))</code> (bỏ qua KEEP dòng đầu) rồi xoá từng cặp. Tên tệp mang giờ theo dạng năm-tháng-ngày nên xếp theo tên cũng là xếp theo thời gian.</p></div>
<h3>8. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody>
<tr><td>D1–D10, mỗi mục 0,5</td><td><code>01-cham.mjs myfix</code></td><td>5</td></tr>
<tr><td><code>backup.sh</code> đạt 8 tình huống, mỗi tình huống 0,25</td><td><code>03-thu-script.mjs myfix</code></td><td>2</td></tr>
<tr><td>Giải thích được từng ô của bảng phá thử</td><td><code>02-pha-thu.mjs myfix</code> + viết 5–7 câu</td><td>1</td></tr>
<tr><td>Khôi phục vào máy chủ trống đếm ra đúng 100 dòng</td><td>Mục 9 (cần cụm)</td><td>1</td></tr>
<tr><td>Chép được bản dump ra ngoài cụm và ghi lại RPO (mất tối đa bao nhiêu dữ liệu), RTO (bao lâu chạy lại)</td><td>Mục 9, tệp ghi chép</td><td>1</td></tr>
</tbody></table>
<h3>9. Trạm 4: diễn tập trên cụm kind của bạn</h3>
<p>Cần cụm <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Làm sau khi <code>myfix</code> đạt 10/10 và 8/8. Đứng ở thư mục <code>lab-5-5</code>. Nếu bạn từng áp một StorageClass <code>labflow-keep</code> khác cấu hình thì xoá nó trước: <code>reclaimPolicy</code> và <code>volumeBindingMode</code> của StorageClass đã tạo không sửa được.</p>
<p><strong>Bước A — dựng, ghi 100 dòng, giết Pod, xoá StatefulSet.</strong></p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-secret &amp;&amp; chmod 700 ~/hoc-secret
openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab5
chmod 600 ~/hoc-secret/lab5

k create namespace labflow-lab5
k -n labflow-lab5 create secret generic labflow-pg --from-file=password="$HOME/hoc-secret/lab5"
k apply -k chay/k8s-5-5-lab/myfix
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "CREATE TABLE booking (id serial PRIMARY KEY, room text); INSERT INTO booking (room) SELECT 'P301' FROM generate_series(1, 100);"
k -n labflow-lab5 get pvc

<span class="tok-comment"># giết Pod</span>
k -n labflow-lab5 delete pod labflow-pg-0
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"

<span class="tok-comment"># xoá cả StatefulSet, PVC phải còn</span>
k -n labflow-lab5 delete statefulset labflow-pg
k -n labflow-lab5 get pvc
k apply -k chay/k8s-5-5-lab/myfix
k -n labflow-lab5 rollout status statefulset/labflow-pg
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Pod <code>labflow-pg-0</code> READY 1/1; PVC <code>data-labflow-pg-0</code>, <code>labflow-pg-backup</code>, <code>labflow-uploads</code> ở Bound sau khi Pod dùng chúng được xếp chỗ (<code>labflow-pg-backup</code> còn Pending cho tới khi Job đầu tiên chạy ở Bước B, đó là đúng với WaitForFirstConsumer). Có thể có cảnh báo annotation <code>last-applied-configuration</code> của namespace vì bạn tạo nó bằng tay. Các lần đếm đều ra 100. Nếu lệnh <code>exec</code> ngay sau khi xoá báo chưa tìm thấy Pod hay container chưa sẵn sàng, đợi vài giây rồi chạy lại. <strong>Đạt khi:</strong> sau khi xoá Pod và xoá StatefulSet rồi apply lại, vẫn đếm ra 100.</p></div>
<p><strong>Bước B — sao lưu ngay và đem bản dump ra khỏi cụm.</strong> Không đợi tới 2 giờ sáng: tạo một Job từ CronJob. Hai tệp phụ:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: labflow-backup-reader
  namespace: labflow-lab5
spec:
  terminationGracePeriodSeconds: 2
  containers:
    - name: reader
      image: postgres:17
      command: ["sleep", "3600"]
      volumeMounts:
        - name: backup
          mountPath: /backup
          readOnly: true
  volumes:
    - name: backup
      persistentVolumeClaim:
        claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">k -n labflow-lab5 create job sao-luu-tay --from=cronjob/labflow-pg-dump
k -n labflow-lab5 wait --for=condition=complete job/sao-luu-tay --timeout=180s
k -n labflow-lab5 logs job/sao-luu-tay

k apply -f chay/k8s-5-5-lab/extra/reader.yaml
k -n labflow-lab5 wait --for=condition=Ready pod/labflow-backup-reader --timeout=120s
mkdir -p ~/hoc-sao-luu &amp;&amp; chmod 700 ~/hoc-sao-luu
k cp labflow-lab5/labflow-backup-reader:/backup "$HOME/hoc-sao-luu/lab5"
ls -l ~/hoc-sao-luu/lab5</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> log của Job kết thúc bằng một dòng bắt đầu <code>OK labflow-</code>; thư mục <code>~/hoc-sao-luu/lab5</code> có một tệp <code>.dump</code> và một tệp <code>.globals.sql</code> cùng dấu thời gian. <code>kubectl cp</code> cần có <code>tar</code> trong container. <strong>Đạt khi:</strong> hai tệp nằm trên máy bạn, ngoài cụm và ngoài thư mục Git. Chúng chứa dữ liệu và mật khẩu băm, đừng commit.</p></div>
<p><strong>Bước C — xoá nhầm, rồi khôi phục vào một máy chủ trống.</strong> Bài 5.3 đã nói: khôi phục vào chính máy chủ cũ không lộ ra việc thiếu role. <code>extra/drill.yaml</code> dựng một PostgreSQL mới toanh chỉ để diễn tập, nạp globals trước, tạo database, rồi nạp dump:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg-drill
  namespace: labflow-lab5
spec:
  selector:
    app: labflow-pg-drill
  ports:
    - port: 5432
---
apiVersion: v1
kind: Pod
metadata:
  name: labflow-pg-drill
  namespace: labflow-lab5
  labels:
    app: labflow-pg-drill
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: labflow-drill
              key: password
      readinessProbe:
        exec:
          command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
        periodSeconds: 2
---
apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-pg-drill-restore
  namespace: labflow-lab5
spec:
  backoffLimit: 0
  activeDeadlineSeconds: 600
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: restore
          image: postgres:17
          env:
            - name: PGHOST
              value: labflow-pg-drill
            - name: PGUSER
              value: postgres
            - name: PGPASSWORD
              valueFrom:
                secretKeyRef:
                  name: labflow-drill
                  key: password
          command: ["sh", "-c"]
          args:
            - |
              set -eu
              until pg_isready -h "$PGHOST" -U postgres; do sleep 2; done
              f=$(ls -1 /backup/labflow-[0-9]*.dump | sort | tail -n 1)
              echo "restore $f"
              psql -v ON_ERROR_STOP=1 -d postgres -f "&#36;{f%.dump}.globals.sql"
              createdb -O labflow labflow
              pg_restore --exit-on-error -d labflow "$f"
              psql -d labflow -c "SELECT count(*) FROM booking"
          volumeMounts:
            - name: backup
              mountPath: /backup
              readOnly: true
      volumes:
        - name: backup
          persistentVolumeClaim:
            claimName: labflow-pg-backup</code></pre>
<pre><code class="language-bash">k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "DELETE FROM booking;"

openssl rand -hex 16 | tr -d '&#92;n' &gt; ~/hoc-secret/lab5-drill
k -n labflow-lab5 create secret generic labflow-drill --from-file=password="$HOME/hoc-secret/lab5-drill"
k apply -f chay/k8s-5-5-lab/extra/drill.yaml
k -n labflow-lab5 wait --for=condition=complete job/labflow-pg-drill-restore --timeout=300s
k -n labflow-lab5 logs job/labflow-pg-drill-restore
k -n labflow-lab5 exec labflow-pg-0 -- psql -U labflow -d labflow -c "SELECT count(*) FROM booking;"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job hoàn tất; log có dòng <code>restore /backup/labflow-…</code> và số đếm 100; còn lệnh đếm trên <code>labflow-pg-0</code> ra 0. Muốn diễn tập lại thì xoá cả ba đối tượng của <code>drill.yaml</code> trước. <strong>Đạt khi:</strong> máy chủ diễn tập có 100 dòng, và bạn ghi lại số phút từ lúc xoá nhầm tới lúc đọc lại được (RTO đo được).</p></div>
<p>Máy chủ thật vẫn trống: diễn tập chỉ chứng minh bản dump dùng được, không tự sửa dữ liệu cho bạn. Đưa dữ liệu về máy chủ thật là một quyết định riêng (dừng app ghi trước, rồi mới nạp). Dọn đồ diễn tập:</p>
<pre><code class="language-bash">k delete -f chay/k8s-5-5-lab/extra/drill.yaml
k delete -f chay/k8s-5-5-lab/extra/reader.yaml
k -n labflow-lab5 delete secret labflow-drill</code></pre>
<h3>10. Trạm 5: Velero (tuỳ chọn)</h3>
<p>Cài Velero và kho MinIO đúng như Bước 1 của <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">bài 5.4</a>, rồi quay về thư mục <code>lab-5-5</code>:</p>
<pre><code class="language-bash">k -n labflow-lab5 exec deploy/labflow-files -- sh -c 'echo "An muon may do A01" &gt; /data/phieu-muon.txt'
k apply -f chay/k8s-5-5-lab/myfix/velero-schedule.yaml
velero backup create lab5-tay --from-schedule labflow-lab5-dem --wait
velero backup describe lab5-tay
k -n velero get podvolumebackups
velero restore create lab5-thu --from-backup lab5-tay --namespace-mappings labflow-lab5:labflow-lab5-thu --wait
k -n labflow-lab5-thu rollout status deployment/labflow-files
k -n labflow-lab5-thu exec deploy/labflow-files -- cat /data/phieu-muon.txt
k -n labflow-lab5-thu get pods,pvc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> bản sao lưu đạt Completed; có một đối tượng PodVolumeBackup cho volume <code>uploads</code>; namespace <code>labflow-lab5-thu</code> có tệp phiếu mượn. Hai PVC <code>data-labflow-pg-0</code>, <code>labflow-pg-backup</code> và Pod <code>labflow-pg-0</code> trong <code>labflow-lab5-thu</code> dự kiến ở Pending: đó KHÔNG phải một CSDL trống, mà là CSDL chưa chạy. Chỉ <code>labflow-files</code> chạy và có tệp. (Phần Pending suy từ logic khôi phục của Velero, chưa chạy trên cụm.) <strong>Đạt khi:</strong> lệnh <code>cat</code> in đúng dòng bạn đã ghi.</p></div>
<p><strong>Vì sao Pending?</strong> Ổ của hai PVC đó thuộc hạng <code>Retain</code>, và bản sao lưu không có snapshot (ảnh chụp ổ) hay PodVolumeBackup (bản chép tệp) cho chúng. Gặp trường hợp này, Velero khôi phục đối tượng PV “nguyên trạng” (as-is) chứ không xin ổ mới. Nhưng PV gốc vẫn còn trong cụm và đang Bound với PVC ở <code>labflow-lab5</code>. Đổi tên namespace không tạo ra ổ thứ hai: PVC bản thử vẫn trỏ vào đúng PV đó nên không gắn được. Giống hai phiếu cùng ghi một số tủ, mà tủ đã có người dùng.</p>
<table><thead><tr><th>Ổ trong bản sao lưu</th><th>Velero làm gì</th><th>Trong namespace thử</th></tr></thead><tbody><tr><td><code>uploads</code>: có PodVolumeBackup</td><td>Xin ổ mới rồi chép tệp vào</td><td>Chạy, có tệp</td></tr><tr><td>Ổ dữ liệu và ổ dump: <code>Retain</code>, không có bản chép</td><td>Giữ PVC trỏ vào PV cũ</td><td>Dự kiến Pending</td></tr><tr><td>Giả sử ổ hạng <code>Delete</code>, không có bản chép</td><td>Xin ổ mới, không chép gì vào</td><td>Chạy với ổ trống</td></tr></tbody></table>
<div class="callout danger"><p><strong>Đừng gỡ <code>claimRef</code> của PV gốc để “chữa” Pending.</strong> PV đó đang giữ dữ liệu thật. Gỡ ra là mở đường cho PVC bản thử chiếm ổ, và PostgreSQL bản thử sẽ ghi lên dữ liệu thật. Pending ở đây là bình thường; muốn có dữ liệu CSDL trong môi trường thử thì nạp bản dump như Bước C.</p></div>
<p>Chú ý một lỗ hổng cố ý để lại: lịch Velero này KHÔNG mang bản dump trong <code>labflow-pg-backup</code> ra kho, vì không Pod đang chạy nào khai ổ đó trong annotation. Ở lab này, đường ra ngoài của CSDL là Bước B. Bài 5.4 giải quyết bằng hook (lệnh chạy trước khi sao lưu) dump vào một ổ được chép. Namespace thử cũng chứa CronJob và Secret thật, xong nhớ <code>kubectl delete namespace labflow-lab5-thu</code>.</p>
<h3>11. “Nếu… thì sao?”, kẻ xấu, và cuongthai.com</h3>
<p><strong>Nếu ai đó xoá cả namespace?</strong> PVC mất, PV thuộc hạng Retain chuyển sang Released (đã nhả). Dữ liệu còn trên ổ nhưng không tự quay lại. Phải gỡ <code>claimRef</code> của PV và tạo PVC đúng tên cũ (<code>data-labflow-pg-0</code>) có <code>volumeName</code> trỏ vào nó, TRƯỚC khi apply StatefulSet (cách làm ở bài 5.1). Secret cũng mất theo namespace: tạo lại đúng mật khẩu CŨ (tệp <code>~/hoc-secret/lab5</code>), vì mật khẩu đã ghi trong dữ liệu không đổi theo Secret mới.</p>
<p><strong>Nếu bạn chạy tay một Job sao lưu đúng lúc CronJob nổ?</strong> <code>Forbid</code> chỉ xét các lượt do CronJob tạo theo lịch, không chặn Job bạn tạo tay. Hai lượt cùng ghi một thư mục, và dòng dọn <code>.tmp</code> của lượt sau có thể xoá tệp dở của lượt trước, làm lượt trước báo lỗi. Lỗi đó nhìn thấy được, nhưng vẫn nên tránh. cuongthai.com từng gặp chuyện cùng họ: ngày 19–20/08/2026 nhiều phiên cùng bấm phát hành, và <code>concurrency:</code> của GitHub Actions chỉ xếp hàng chứ không chặn việc trùng.</p>
<p><strong>Góc kẻ xấu.</strong> Kẻ đã vào được namespace không cần đụng CSDL: tạo một Pod giống <code>labflow-backup-reader</code> là đọc được toàn bộ bản dump, kể cả mật khẩu băm. Phòng: giới hạn ai được tạo Pod trong namespace dữ liệu (bài 8.1), kho ngoài cụm riêng tư và có mã hoá, khoá ghi bản sao lưu không có quyền xoá bản cũ.</p>
<p><strong>Với cuongthai.com</strong> (Docker Compose trên một VPS): không cần StatefulSet hay PVC. Việc đáng làm là đúng phần của lab không phụ thuộc Kubernetes: script ghi tạm rồi đổi tên, dọn sau khi thành công, chép khỏi máy, khôi phục thử. Kubernetes đáng giá ở đây khi đã có nhiều node và có người vận hành được CSDL.</p>
<table><thead><tr><th>Sự cố thật</th><th>Cơ chế của chương 5 giúp được</th><th>Không giúp được</th></tr></thead><tbody>
<tr><td>18/08/2026: deploy chết vì <code>no space left on device</code></td><td>Ổ khối riêng cho CSDL, chính sách giữ N bản cho dump</td><td>Ổ local-path của kind không chặn theo dung lượng đã xin; đĩa đầy vẫn đầy</td></tr>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, schema đi sau ảnh mới</td><td><code>concurrencyPolicy: Forbid</code> chặn hai lượt theo lịch chồng nhau</td><td>Hai pipeline bên ngoài cùng đẩy vẫn đua nhau</td></tr>
<tr><td>10/10/2026: chạy test bằng khoá R2 thật, rác nằm trên bucket production</td><td>Diễn tập có namespace và Secret riêng</td><td>Khôi phục bằng Velero mang theo Secret thật: phải tự thay trước khi cho app chạy</td></tr>
</tbody></table>
<h3>🛠 Mốc dự án 5 — dữ liệu của đề tài bạn có chỗ ở bền và có đường về</h3>
<p>Lấy đề tài đã chốt ở Mốc 0 và kho mã sau Mốc 4. Nộp:</p>
<ol><li><code>k8s/base/</code>: CSDL là StatefulSet 1 bản, headless Service, <code>volumeClaimTemplates</code>; CronJob sao lưu dùng <code>backup.sh</code> của bạn.</li><li><code>k8s/cluster/storageclass.yaml</code>: StorageClass hạng giữ. Nó thuộc cả cụm nên để riêng, không lặp trong từng môi trường.</li><li><code>docs/mile-5.md</code>: bảng “dữ liệu nào — nằm ở đâu — mất gì khi xoá Pod, xoá namespace, mất cụm”, RPO/RTO mục tiêu, và ngày giờ + kết quả lần khôi phục thử.</li></ol>
<table><thead><tr><th>Đề tài</th><th>Dữ liệu phải sao lưu</th><th>Câu kiểm sau khi khôi phục</th></tr></thead><tbody>
<tr><td>LabFlow</td><td>lượt đặt phòng, phiếu mượn, dữ liệu cảm biến</td><td>số lượt đặt và một phiếu mượn cụ thể</td></tr>
<tr><td>Đặt lịch phòng khám / sân</td><td>lịch hẹn, khách</td><td>số lịch hẹn của một ngày</td></tr>
<tr><td>ShopFlow</td><td>đơn hàng, tồn kho</td><td>tổng tiền đơn của một ngày</td></tr>
<tr><td>LMS mini</td><td>điểm, bài nộp (tệp)</td><td>mở được một tệp bài nộp</td></tr>
<tr><td>IoT</td><td>thiết bị, số đo</td><td>số bản ghi của một thiết bị</td></tr>
<tr><td>Tự chọn</td><td>ghi trong tài liệu mốc</td><td>một con số hoặc một tệp so được trước và sau</td></tr>
</tbody></table>
<p>Ví dụ chạy được với đề tài mẫu ShuttleBook (đặt sân cầu lông), thư mục <code>chay/k8s-5-5-lab/moc-5/</code>. Chỉ in phần dữ liệu; phần web, API, Ingress giữ như Mốc 4.</p>
<pre><code class="language-bash">mkdir -p chay/k8s-5-5-lab/moc-5/cluster chay/k8s-5-5-lab/moc-5/base chay/k8s-5-5-lab/moc-5/overlays/dev chay/k8s-5-5-lab/moc-5/overlays/prod
<span class="tok-comment"># sau khi bạn đã có solution/backup.sh (hoặc myfix/backup.sh đạt 8/8)</span>
cp chay/k8s-5-5-lab/myfix/backup.sh chay/k8s-5-5-lab/moc-5/base/backup.sh</code></pre>
<p><code>moc-5/cluster/storageclass.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: shuttle-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<p><code>moc-5/base/db.yaml</code> thay cho Pod PostgreSQL trần của Mốc 4. Tên Service giữ nguyên <code>shuttle-postgres</code>, nên cấu hình <code>DB_HOST</code> của API không đổi:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: shuttle-postgres
spec:
  clusterIP: None
  selector:
    app.kubernetes.io/name: shuttle-postgres
  ports:
    - port: 5432
      targetPort: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: shuttle-postgres
spec:
  serviceName: shuttle-postgres
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-postgres
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-postgres
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: database
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          ports:
            - containerPort: 5432
          env:
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/shuttle/db-password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: db-secret
              mountPath: /run/secrets/shuttle
              readOnly: true
      volumes:
        - name: db-secret
          secret:
            secretName: shuttle-db
            items:
              - key: DB_PASSWORD
                path: db-password
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        storageClassName: shuttle-keep
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p><code>moc-5/base/backup.yaml</code> và <code>kustomization.yaml</code>. <code>backup.sh</code> là bản sao tệp lời giải của bạn:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: shuttle-pg-backup
spec:
  storageClassName: shuttle-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-pg-dump
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: shuttle-postgres
                - name: PGUSER
                  value: postgres
                - name: PGDATABASE
                  value: postgres
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: shuttle-db
                      key: DB_PASSWORD
                - name: BACKUP_DIR
                  value: /backup
                - name: KEEP
                  value: "7"
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: shuttle-backup-script
            - name: backup
              persistentVolumeClaim:
                claimName: shuttle-pg-backup</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
resources:
  - db.yaml
  - backup.yaml
configMapGenerator:
  - name: shuttle-backup-script
    files:
      - backup.sh</code></pre>
<p>Overlay (lớp phủ) dev; prod giống vậy với tên <code>shuttlebook-prod</code>, thêm hai thay đổi: sao lưu mỗi 6 giờ và giữ 28 bản. <code>KEEP</code> đếm số bản chứ không đếm ngày: dev chạy mỗi ngày một lần nên 7 bản là khoảng 7 ngày; prod mà vẫn để 7 thì chỉ còn 7 × 6 = 42 giờ. Sao lưu dày hơn giúp mất ít dữ liệu hơn (RPO nhỏ), nhưng làm cửa sổ quay lại ngắn đi: lỗi xoá nhầm từ ba ngày trước sẽ không còn bản nào trước nó. Muốn đủ 7 ngày cần 4 bản/ngày × 7 = 28. Đổi lại, ổ <code>shuttle-pg-backup</code> chứa gấp khoảng 4 lần: cần ít nhất (28 + 1 bản đang ghi) × cỡ một cặp dump, ví dụ cặp 100 MB là khoảng 2,9 GB, vượt mức 1Gi đang xin. Đo cỡ thật rồi tăng dung lượng PVC (ổ local-path của kind không chặn theo con số này, ổ trên cloud thì đầy thật). Phép <code>test</code> trong patch làm bản dựng báo lỗi nếu biến ở vị trí đó không còn là <code>KEEP</code>. Mỗi overlay có <code>namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-dev</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-dev
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-dev
    includeSelectors: true</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: shuttlebook-prod</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: shuttlebook-prod
resources:
  - namespace.yaml
  - ../../base
labels:
  - pairs:
      app.kubernetes.io/instance: shuttlebook-prod
    includeSelectors: true
patches:
  - target:
      kind: CronJob
      name: shuttle-pg-dump
    patch: |-
      - op: replace
        path: /spec/schedule
        value: "0 */6 * * *"
      - op: test
        path: /spec/jobTemplate/spec/template/spec/containers/0/env/5/name
        value: KEEP
      - op: replace
        path: /spec/jobTemplate/spec/template/spec/containers/0/env/5/value
        value: "28"</code></pre>
<p>Bộ kiểm mốc <code>05-moc5.mjs</code> cùng <code>02-pha-thu.mjs</code> là bản chạy được cho người chưa dựng cụm. Với đề tài của bạn, thư mục truyền vào phải có <code>cluster/storageclass.yaml</code>, <code>overlays/dev</code> và <code>overlays/prod</code>:</p>
<pre><code class="language-javascript">import { build, load, find, podSpec, database, env, storageAt } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/moc-5';
const classes = load(&#96;&#36;{dir}/cluster/storageclass.yaml&#96;);
const envs = ['dev', 'prod'].map((n) =&gt; ({ n, docs: [...build(&#96;&#36;{dir}/overlays/&#36;{n}&#96;), ...classes] }));
const results = [];
const check = (title, fn) =&gt; results.push([title, envs.flatMap(({ n, docs }) =&gt; fn(docs).filter(Boolean).map((e) =&gt; &#96;&#36;{n}: &#36;{e}&#96;))]);
const parts = (docs) =&gt; {
  const db = database(docs);
  const cron = find(docs, 'CronJob');
  // Fallback path = official image 17 and older (18+ uses /var/lib/postgresql/&lt;major&gt;/docker)
  const data = storageAt(docs, db, env(podSpec(db).containers[0], 'PGDATA')?.value ?? '/var/lib/postgresql/data');
  const dump = cron ? storageAt(docs, cron.spec.jobTemplate, env(podSpec(cron).containers[0], 'BACKUP_DIR')?.value ?? '/backup') : {};
  return { db, cron, data, dump };
};
const allContainers = (docs) =&gt; docs.flatMap((d) =&gt; podSpec(d)?.containers ?? []);

check('M1 CSDL: StatefulSet 1 bản, headless Service, ổ từ khuôn', (docs) =&gt; {
  const { db, data } = parts(docs);
  const svc = find(docs, 'Service', db.spec.serviceName);
  return [db.kind !== 'StatefulSet' &amp;&amp; &#96;đang là &#36;{db.kind}&#96;, db.spec.replicas !== 1 &amp;&amp; &#96;replicas=&#36;{db.spec.replicas}&#96;,
    svc?.spec.clusterIP !== 'None' &amp;&amp; 'thiếu headless Service', !data.fromTemplate &amp;&amp; 'dữ liệu không ở ổ từ khuôn'];
});
check('M2 ổ dữ liệu và ổ sao lưu thuộc hạng Retain', (docs) =&gt; {
  const { data, dump } = parts(docs);
  return [['dữ liệu', data], ['sao lưu', dump]].map(([label, s]) =&gt;
    find(docs, 'StorageClass', s.claim?.spec.storageClassName)?.reclaimPolicy !== 'Retain' &amp;&amp; &#96;ổ &#36;{label} không Retain&#96;);
});
check('M3 CronJob: Forbid, có hạn chạy, ghi ra PVC riêng', (docs) =&gt; {
  const { cron, data, dump } = parts(docs);
  if (!cron) return ['chưa có CronJob'];
  return [cron.spec.concurrencyPolicy !== 'Forbid' &amp;&amp; 'chưa Forbid',
    !cron.spec.jobTemplate.spec.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
    (dump.type !== 'pvc' || dump.claim === data.claim) &amp;&amp; 'đích sao lưu không phải PVC riêng'];
});
check('M4 không Secret và không mật khẩu viết thẳng', (docs) =&gt; [
  ...docs.filter((d) =&gt; d.kind === 'Secret').map((d) =&gt; &#96;có Secret/&#36;{d.metadata.name}&#96;),
  ...allContainers(docs).flatMap((c) =&gt; c.env ?? [])
    .filter((e) =&gt; /PASSWORD/.test(e.name) &amp;&amp; !e.name.endsWith('_FILE') &amp;&amp; e.value).map((e) =&gt; &#96;&#36;{e.name} ghi thẳng&#96;),
]);
check('M5 ảnh nào cũng ghim tag', (docs) =&gt; allContainers(docs)
  .filter((c) =&gt; !/:(?!latest$)[&#92;w.-]+$/.test(c.image)).map((c) =&gt; &#96;ảnh &#36;{c.image}&#96;));

console.log(&#96;KIỂM MỐC 5 (kubectl kustomize thật + đọc YAML, không có cụm): &#36;{dir}&#96;);
for (const [title, errors] of results) {
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'} &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;     - &#36;{e}&#96;);
}
for (const { n, docs } of envs) {
  const cron = find(docs, 'CronJob');
  const keep = cron &amp;&amp; env(podSpec(cron).containers[0], 'KEEP')?.value;
  console.log(&#96;lịch sao lưu &#36;{n.padEnd(4)}: &#36;{cron?.spec.schedule} (KEEP=&#36;{keep})&#96;);
}
console.log(results.every(([, e]) =&gt; !e.length) ? 'KẾT QUẢ: ĐẠT' : 'KẾT QUẢ: CHƯA ĐẠT');</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/05-moc5.mjs chay/k8s-5-5-lab/moc-5
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/moc-5/overlays/dev chay/k8s-5-5-lab/moc-5/cluster/storageclass.yaml</code></pre>
<div class="out">KIỂM MỐC 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/moc-5
PASS M1 CSDL: StatefulSet 1 bản, headless Service, ổ từ khuôn
PASS M2 ổ dữ liệu và ổ sao lưu thuộc hạng Retain
PASS M3 CronJob: Forbid, có hạn chạy, ghi ra PVC riêng
PASS M4 không Secret và không mật khẩu viết thẳng
PASS M5 ảnh nào cũng ghim tag
lịch sao lưu dev : 0 2 * * * (KEEP=7)
lịch sao lưu prod: 0 */6 * * * (KEEP=28)
KẾT QUẢ: ĐẠT</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/moc-5/overlays/dev

dữ liệu CSDL nằm ở : PVC hạng shuttle-keep (Retain)
bản dump nằm ở     : PVC hạng shuttle-keep (Retain)

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | còn                        | còn
xoá StatefulSet của CSDL        | còn                        | còn
gõ nhầm DELETE FROM booking     | MẤT (ổ ghi cả lệnh xoá)    | còn
kubectl delete namespace        | còn, PV Released (gắn tay) | còn, PV Released (gắn tay)
mất cả cụm                      | MẤT                        | MẤT</div>
<p><strong>Trên cụm: chuyển từ Mốc 4 sang.</strong> Cụm đang có Pod <code>shuttle-postgres</code> và một Service cùng tên có IP ảo. Pod đó không có ổ bền: nó là nơi DUY NHẤT giữ dữ liệu, xoá rồi thì không quay lại được. Vì vậy đi theo ba chặng, chặng sau chỉ bắt đầu khi chặng trước đạt:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Chặng 1</span><span class="lz-t">Dừng ghi, dump</span><span class="lz-d">Mã thoát 0 và có dòng kết thúc ở cuối tệp.</span></div><div class="lz-step"><span class="lz-k">Chặng 2</span><span class="lz-t">Nạp thử, đếm</span><span class="lz-d">PostgreSQL trống, số dòng từng bảng khớp bản cũ.</span></div><div class="lz-step"><span class="lz-k">Chặng 3</span><span class="lz-t">Xoá và dựng mới</span><span class="lz-d">Chỉ lúc này mới được delete pod.</span></div></div>
<p><strong>Chặng 1 — dump.</strong> Tệp không rỗng chưa chứng minh gì: <code>pg_dumpall</code> đứt giữa chừng (mất kết nối, đĩa đầy) vẫn để lại một tệp có nội dung. Đây đúng là “nửa bản dump” của Trạm 3. Cần đủ hai dấu hiệu: <code>echo &#36;?</code> in <code>0</code> (gõ ngay sau lệnh dump, vì nó chỉ nhớ mã thoát của lệnh vừa chạy), và <code>tail -n 5</code> thấy dòng <code>PostgreSQL database cluster dump complete</code>. Thiếu một trong hai thì dừng, tìm lỗi, dump lại.</p>
<pre><code class="language-bash">k() { kubectl --context kind-labflow "$@"; }
mkdir -p ~/hoc-sao-luu &amp;&amp; chmod 700 ~/hoc-sao-luu
k -n shuttlebook-dev scale deployment/shuttle-api --replicas=0
k -n shuttlebook-dev rollout status deployment/shuttle-api
k -n shuttlebook-dev exec shuttle-postgres -- pg_dumpall -U postgres &gt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql
echo $?
<span class="tok-comment"># phải in 0</span>
tail -n 5 ~/hoc-sao-luu/shuttle-truoc-moc5.sql
<span class="tok-comment"># phải thấy: PostgreSQL database cluster dump complete</code></pre></span>
<p><strong>Chặng 2 — nạp thử vào một PostgreSQL trống rồi đối chiếu.</strong> Pod <code>pg-check</code> dưới đây chỉ để kiểm, lưu tại <code>chay/k8s-5-5-lab/extra/mile-check-pg.yaml</code>. Nó không mang nhãn mà Service chọn, nên app không nối nhầm vào. Khi nạp, một lỗi báo role <code>postgres</code> đã tồn tại là bình thường; lỗi khác thì phải đọc. Tệp <code>dem-dong.sql</code> đếm chính xác số dòng của mọi bảng trong một database (<code>&#92;gexec</code> bảo psql chạy từng câu lệnh vừa sinh ra):</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Pod
metadata:
  name: pg-check
  namespace: shuttlebook-dev
spec:
  containers:
    - name: postgres
      image: postgres:17
      env:
        - name: POSTGRES_PASSWORD
          valueFrom:
            secretKeyRef:
              name: shuttle-db
              key: DB_PASSWORD
      readinessProbe:
        exec:
          command: ["pg_isready", "-h", "127.0.0.1", "-U", "postgres"]
        periodSeconds: 5</code></pre>
<pre><code class="language-bash">k apply -f chay/k8s-5-5-lab/extra/mile-check-pg.yaml
k -n shuttlebook-dev wait --for=condition=Ready pod/pg-check --timeout=180s
k -n shuttlebook-dev exec -i pg-check -- psql -U postgres -d postgres &lt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql

cat &gt; tmp/dem-dong.sql &lt;&lt;'SQL'
SELECT format('SELECT %L AS bang, count(*) FROM %I.%I', schemaname || '.' || tablename, schemaname, tablename)
FROM pg_tables WHERE schemaname NOT IN ('pg_catalog', 'information_schema') ORDER BY schemaname, tablename &#92;gexec
SQL
<span class="tok-comment"># đổi postgres thành tên database của bạn; có nhiều database thì lặp cho từng cái</span>
DB=postgres
k -n shuttlebook-dev exec -i shuttle-postgres -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql &gt; tmp/dem-cu.txt
k -n shuttlebook-dev exec -i pg-check -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql &gt; tmp/dem-thu.txt
cat tmp/dem-cu.txt
diff tmp/dem-cu.txt tmp/dem-thu.txt &amp;&amp; echo MATCH</code></pre>
<p><strong>Chặng 3 — chỉ làm khi đã thấy <code>MATCH</code></strong> và danh sách trong <code>tmp/dem-cu.txt</code> đúng là các bảng của bạn (danh sách rỗng ở cả hai bên cũng “khớp”, thường là do chọn sai database). Giữ nguyên cửa sổ terminal để còn biến <code>DB</code> và hàm <code>k</code>. Khi ghép vào kho của mình, nhớ bỏ Pod PostgreSQL cũ trong <code>base/db.yaml</code> và Service cũ trong <code>network.yaml</code> của Mốc 4, nếu không lần apply sau sẽ đụng nhau:</p>
<pre><code class="language-bash">k -n shuttlebook-dev delete pod pg-check
k -n shuttlebook-dev delete pod shuttle-postgres
k -n shuttlebook-dev delete service shuttle-postgres
k apply -f chay/k8s-5-5-lab/moc-5/cluster/storageclass.yaml
k apply -k chay/k8s-5-5-lab/moc-5/overlays/dev
k -n shuttlebook-dev rollout status statefulset/shuttle-postgres
k -n shuttlebook-dev exec -i shuttle-postgres-0 -- psql -U postgres -d postgres &lt; ~/hoc-sao-luu/shuttle-truoc-moc5.sql
k -n shuttlebook-dev exec -i shuttle-postgres-0 -- psql -U postgres -d "$DB" -At &lt; tmp/dem-dong.sql | diff tmp/dem-cu.txt - &amp;&amp; echo MATCH
k -n shuttlebook-dev create job sao-luu-tay --from=cronjob/shuttle-pg-dump
k -n shuttlebook-dev wait --for=condition=complete job/sao-luu-tay --timeout=180s
k -n shuttlebook-dev scale deployment/shuttle-api --replicas=2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trước khi xoá gì, lệnh dump thoát mã 0, cuối tệp có dòng <code>PostgreSQL database cluster dump complete</code>, và lần nạp thử vào <code>pg-check</code> in <code>MATCH</code>; sau đó Pod <code>shuttle-postgres-0</code> READY 1/1; khi nạp lại, một lỗi báo role <code>postgres</code> đã tồn tại là bình thường (máy chủ mới đã có role đó), còn lỗi khác thì phải đọc. <strong>Đạt khi:</strong> lần đếm trên <code>shuttle-postgres-0</code> cũng in <code>MATCH</code>, API vẫn nối được bằng tên <code>shuttle-postgres</code>, và <code>05-moc5.mjs</code> in ĐẠT trên thư mục của bạn.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đổi Service đang chạy sang headless chỉ bằng apply.</strong> Trường <code>spec.clusterIP</code> không sửa được sau khi tạo, nên API server từ chối. Phải xoá Service rồi tạo lại, và trong khoảng đó app không phân giải được tên CSDL. Trên production đây là một lần ngừng có lịch, hoặc đặt tên Service mới và chuyển cấu hình sang.</p></div>
<p><code>backup.sh</code> đặt tiền tố <code>labflow-</code>. Muốn đổi theo đề tài thì đổi cả tên ghi lẫn mẫu tên dùng để xoá, rồi chạy lại bộ thử (bộ thử đang đòi đúng tiền tố <code>labflow-</code>).</p>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Trên kind: xoá namespace <code>labflow-lab5</code>, rồi gắn lại PV cũ vào đúng PVC <code>data-labflow-pg-0</code> và đếm ra dữ liệu cũ.</li><li>Thêm vào <code>backup.sh</code> một tệp <code>.sha256</code> cho mỗi bản dump và bắt bước diễn tập kiểm nó. Nhớ dọn cả tệp đó.</li><li>Thêm một CronJob thứ hai: báo lỗi (thoát khác 0) khi bản dump mới nhất cũ hơn 26 giờ.</li><li>Thay PostgreSQL tự viết bằng cụm CloudNativePG của bài 5.3 và viết lại bảng phá thử cho nó.</li></ul>
<h3>Ở công ty làm thế nào</h3>
<p>Manifest nằm trong Git, review như mã; thay đổi <code>reclaimPolicy</code>, <code>volumeClaimTemplates</code>, lịch sao lưu được soi kỹ. CI chạy cửa kiểm trên bản dựng cuối của mọi overlay. Dev, staging, prod tách namespace hoặc tách cụm; lập trình viên thường chỉ được đọc production; thay đổi đi qua CI hoặc GitOps (cụm tự đồng bộ theo Git, bài 7.2). CSDL production hay là dịch vụ quản lý hoặc operator, không phải StatefulSet tự viết. Có cảnh báo theo tuổi bản sao lưu tốt gần nhất, diễn tập khôi phục theo lịch có bấm giờ, và runbook (sổ tay xử lý sự cố) cho “PVC Pending”, “PV Released”, “ổ sắp đầy”. Trước khi nâng cụm (mỗi bản minor được vá khoảng một năm) có bản sao lưu mới. Ổ mồ côi được rà theo namespace vì vẫn tính tiền.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Xoá Pod PostgreSQL thì dữ liệu còn không?”</strong> Mẫu: “Còn nếu thư mục dữ liệu nằm trên PVC; mất nếu nó nằm trong lớp ghi của container hoặc emptyDir.” Đào sâu: làm sao biết nó nằm đâu? Đọc <code>PGDATA</code> rồi đối chiếu với <code>mountPath</code>. Lỗi hay gặp: “có khai volume là được”, trong khi gắn sai đường dẫn.</p>
<p><strong>1–2 năm — “Job sao lưu xanh mỗi đêm mà không khôi phục được, bạn kiểm gì?”</strong> Mẫu: “Script có dừng khi lệnh lỗi không, ghi tạm rồi mới đổi tên không, dump có role không, bản nằm đâu, và đã bao giờ nạp vào máy chủ trống chưa.” Đào sâu: vì sao <code>pg_restore --list</code> chưa đủ? Nó chỉ đọc mục lục. Lỗi hay gặp: nhìn dung lượng tệp rồi kết luận.</p>
<p><strong>1–2 năm — “Ai đó xoá namespace, PVC hạng Retain. Làm gì?”</strong> Mẫu: “Không tạo lại vội. Tìm PV Released, xác nhận đúng ổ, gỡ claimRef, tạo PVC đúng tên có volumeName, rồi mới dựng StatefulSet.” Đào sâu: vì sao phải tạo PVC trước? Nếu không, StatefulSet sinh PVC mới và bạn nhận một ổ trống. Lỗi hay gặp: nghĩ Retain tự gắn lại.</p>
<p><strong>3+ năm — “Chuyển CSDL từ Pod trần sang StatefulSet mà không mất dữ liệu?”</strong> Mẫu: “Thử trên staging, dump và khôi phục thử, dừng ghi, dump lần cuối, dựng mới, nạp, đối chiếu, chuyển app, giữ bản cũ tới khi chắc.” Đào sâu: muốn ngừng ngắn hơn thì sao? Dựng bản mới nhận nhân bản rồi chuyển, đổi lại phức tạp hơn. Lỗi hay gặp: không có đường quay lui.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Muốn chạy thử lời giải, chép <code>starter</code> thành <code>solution</code> rồi ghi đè các tệp dưới đây. <code>solution/kustomization.yaml</code> và <code>namespace.yaml</code> giữ như bộ khởi đầu. <code>storageclass.yaml</code> và <code>postgres.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: storage.k8s.io/v1
kind: StorageClass
metadata:
  name: labflow-keep
provisioner: rancher.io/local-path
reclaimPolicy: Retain
volumeBindingMode: WaitForFirstConsumer</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  clusterIP: None
  selector:
    app: labflow-pg
  ports:
    - port: 5432
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: labflow-pg
  namespace: labflow-lab5
spec:
  serviceName: labflow-pg
  replicas: 1
  selector:
    matchLabels:
      app: labflow-pg
  template:
    metadata:
      labels:
        app: labflow-pg
    spec:
      terminationGracePeriodSeconds: 60
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_USER
              value: labflow
            - name: POSTGRES_DB
              value: labflow
            - name: POSTGRES_PASSWORD_FILE
              value: /run/secrets/pg/password
            - name: PGDATA
              value: /var/lib/postgresql/data/pgdata
          ports:
            - containerPort: 5432
          readinessProbe:
            exec:
              command: ["pg_isready", "-h", "127.0.0.1", "-U", "labflow", "-d", "labflow"]
            periodSeconds: 5
          volumeMounts:
            - name: data
              mountPath: /var/lib/postgresql/data
            - name: password
              mountPath: /run/secrets/pg
              readOnly: true
      volumes:
        - name: password
          secret:
            secretName: labflow-pg
  volumeClaimTemplates:
    - metadata:
        name: data
      spec:
        storageClassName: labflow-keep
        accessModes: ["ReadWriteOnce"]
        resources:
          requests:
            storage: 1Gi</code></pre>
<p><code>files.yaml</code>, <code>backup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-uploads
  namespace: labflow-lab5
  annotations:
    volumeType: local
spec:
  storageClassName: labflow-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-files
  namespace: labflow-lab5
spec:
  replicas: 1
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-files
  template:
    metadata:
      labels:
        app: labflow-files
      annotations:
        backup.velero.io/backup-volumes: uploads
    spec:
      terminationGracePeriodSeconds: 2
      containers:
        - name: files
          image: busybox:1.36
          command: ["sh", "-c", "sleep 36000"]
          volumeMounts:
            - name: uploads
              mountPath: /data
            - name: cache
              mountPath: /cache
      volumes:
        - name: uploads
          persistentVolumeClaim:
            claimName: labflow-uploads
        - name: cache
          emptyDir: {}</code></pre>
<pre><code class="language-yaml">apiVersion: v1
kind: PersistentVolumeClaim
metadata:
  name: labflow-pg-backup
  namespace: labflow-lab5
spec:
  storageClassName: labflow-keep
  accessModes: ["ReadWriteOnce"]
  resources:
    requests:
      storage: 1Gi
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-pg-dump
  namespace: labflow-lab5
spec:
  schedule: "0 2 * * *"
  timeZone: Asia/Ho_Chi_Minh
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: dump
              image: postgres:17
              command: ["sh", "/scripts/backup.sh"]
              env:
                - name: PGHOST
                  value: labflow-pg
                - name: PGUSER
                  value: labflow
                - name: PGDATABASE
                  value: labflow
                - name: PGPASSWORD
                  valueFrom:
                    secretKeyRef:
                      name: labflow-pg
                      key: password
                - name: BACKUP_DIR
                  value: /backup
                - name: KEEP
                  value: "7"
              volumeMounts:
                - name: script
                  mountPath: /scripts
                - name: backup
                  mountPath: /backup
          volumes:
            - name: script
              configMap:
                name: labflow-backup-script
            - name: backup
              persistentVolumeClaim:
                claimName: labflow-pg-backup</code></pre>
<p><code>backup.sh</code>. Phần giữ và dọn nằm ở những dòng cuối:</p>
<pre><code class="language-bash">set -eu
KEEP="&#36;{KEEP:-7}"
case "$KEEP" in
  ''|*[!0-9]*) echo "KEEP must be a positive integer" &gt;&amp;2; exit 2 ;;
esac
[ "$KEEP" -ge 1 ] || { echo "KEEP must be at least 1" &gt;&amp;2; exit 2; }

base="&#36;{BACKUP_DIR:?}/labflow-&#36;{STAMP:-$(date +%Y%m%d-%H%M%S)}"
rm -f "&#36;{BACKUP_DIR:?}"/labflow-[0-9]*.tmp

pg_dump -Fc -f "$base.dump.tmp"
pg_restore --list "$base.dump.tmp" &gt; /dev/null
pg_dumpall --globals-only -f "$base.globals.sql.tmp"
mv "$base.globals.sql.tmp" "$base.globals.sql"
mv "$base.dump.tmp" "$base.dump"

ls -1 "$BACKUP_DIR"/labflow-[0-9]*.dump | sort -r | tail -n +"$((KEEP + 1))" |
while IFS= read -r old; do
  rm -f -- "&#36;{old:?}" "&#36;{old%.dump}.globals.sql"
done
echo "OK $(basename "$base.dump")"</code></pre>
<p><code>velero-schedule.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: velero.io/v1
kind: Schedule
metadata:
  name: labflow-lab5-dem
  namespace: velero
spec:
  schedule: "CRON_TZ=Asia/Ho_Chi_Minh 30 2 * * *"
  useOwnerReferencesInBackup: false
  template:
    includedNamespaces:
      - labflow-lab5
    snapshotVolumes: false
    ttl: 168h0m0s</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/01-cham.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/03-thu-script.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/02-pha-thu.mjs chay/k8s-5-5-lab/solution</code></pre>
<div class="out">BỘ CHẤM LAB 5 (kubectl kustomize thật + đọc YAML, không có cụm): chay/k8s-5-5-lab/solution
PASS D1 ổ CSDL thuộc hạng Retain + WaitForFirstConsumer
PASS D2 CSDL là StatefulSet đứng sau headless Service
PASS D3 đúng 1 bản (chưa cấu hình nhân bản)
PASS D4 dữ liệu nằm trên ổ riêng sinh từ volumeClaimTemplates
PASS D5 không mật khẩu viết thẳng, ảnh ghim tag
PASS D6 CSDL có readinessProbe và đủ giờ tắt êm (&gt;= 30s)
PASS D7 CronJob có múi giờ, không chạy chồng, có hạn chạy
PASS D8 bản sao lưu nằm trên một PVC khác ổ dữ liệu
PASS D9 dịch vụ tệp: PVC cấp động được, Deployment dùng Recreate
PASS D10 Velero: đúng namespace, lấy ổ tệp, không chép ổ CSDL
ĐIỂM: 10/10</div>
<div class="out">THỬ backup.sh bằng shell thật (dash); công cụ pg_* là BẢN GIẢ: chay/k8s-5-5-lab/solution
PASS T1 chạy tốt: đủ cặp dump + globals, không còn .tmp
PASS T2 pg_dump đứt giữa chừng: báo lỗi, bản cũ nguyên
PASS T3 tệp dump không đọc được mục lục: báo lỗi
PASS T4 pg_dumpall hỏng: không công nhận nửa cặp
PASS T5 KEEP=3, có 4 cặp cũ: còn đúng 3 cặp mới nhất
PASS T6 KEEP=3 nhưng lượt này hỏng: không xoá gì
PASS T7 không đụng tệp người khác để trong thư mục
PASS T8 KEEP=0: từ chối, không xoá gì
ĐẠT 8/8</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/storage/persistent-volumes/ và .../controllers/statefulset/
manifest: chay/k8s-5-5-lab/solution

dữ liệu CSDL nằm ở : PVC hạng labflow-keep (Retain)
bản dump nằm ở     : PVC hạng labflow-keep (Retain)

sự cố                           | dữ liệu đang chạy          | bản dump đã có
xoá Pod CSDL (nâng ảnh, drain)  | còn                        | còn
xoá StatefulSet của CSDL        | còn                        | còn
gõ nhầm DELETE FROM booking     | MẤT (ổ ghi cả lệnh xoá)    | còn
kubectl delete namespace        | còn, PV Released (gắn tay) | còn, PV Released (gắn tay)
mất cả cụm                      | MẤT                        | MẤT</div>
<p>Hai chỗ “MẤT” còn lại trong bảng không sửa được bằng manifest này. Xoá nhầm dòng cần bản dump hoặc WAL (nhật ký ghi trước). Mất cả cụm cần bản chép ngoài cụm. Và đạt 10/10 chưa phải là xong: bộ chấm chỉ đọc khai báo.</p>
<p>Hai chương trình phụ để soát: <code>04-ban-dung.mjs</code> liệt kê bản dựng, <code>06-doc-yaml.mjs</code> đọc mọi tệp YAML của bài để bắt lỗi thụt lề.</p>
<pre><code class="language-javascript">import { build, find } from './kz.mjs';

const dir = process.argv[2] ?? 'chay/k8s-5-5-lab/solution';
console.log(&#96;$ kubectl kustomize &#36;{dir}  (chỉ in kind, tên, namespace)&#96;);
const docs = build(dir);
for (const d of docs) console.log(&#96;&#36;{d.kind.padEnd(22)} &#36;{d.metadata.name.padEnd(34)} &#36;{d.metadata.namespace ?? '(cấp cụm)'}&#96;);
const volumes = find(docs, 'CronJob').spec.jobTemplate.spec.template.spec.volumes;
console.log(&#96;&#92;nCronJob gắn ConfigMap: &#36;{volumes.find((v) =&gt; v.configMap).configMap.name}&#96;);</code></pre>
<pre><code class="language-javascript">import fs from 'node:fs';
import { load } from './kz.mjs';

const root = 'chay/k8s-5-5-lab';
for (const f of fs.readdirSync(root, { recursive: true }).filter((x) =&gt; x.endsWith('.yaml') &amp;&amp; !x.startsWith('myfix')).sort()) {
  console.log(&#96;&#36;{f.padEnd(36)} &#36;{load(&#96;&#36;{root}/&#36;{f}&#96;).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata?.name ?? '-'}&#96;).join('  ')}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-5-5-lab/04-ban-dung.mjs chay/k8s-5-5-lab/solution
node chay/k8s-5-5-lab/06-doc-yaml.mjs</code></pre>
<div class="out">$ kubectl kustomize chay/k8s-5-5-lab/solution  (chỉ in kind, tên, namespace)
Namespace              labflow-lab5                       (cấp cụm)
StorageClass           labflow-keep                       (cấp cụm)
ConfigMap              labflow-backup-script-m6mtgddh4c   labflow-lab5
Service                labflow-pg                         labflow-lab5
PersistentVolumeClaim  labflow-pg-backup                  labflow-lab5
PersistentVolumeClaim  labflow-uploads                    labflow-lab5
Deployment             labflow-files                      labflow-lab5
StatefulSet            labflow-pg                         labflow-lab5
CronJob                labflow-pg-dump                    labflow-lab5

CronJob gắn ConfigMap: labflow-backup-script-m6mtgddh4c</div>
<div class="out">extra/drill.yaml                     Service/labflow-pg-drill  Pod/labflow-pg-drill  Job/labflow-pg-drill-restore
extra/mile-check-pg.yaml             Pod/pg-check
extra/reader.yaml                    Pod/labflow-backup-reader
moc-5/base/backup.yaml               PersistentVolumeClaim/shuttle-pg-backup  CronJob/shuttle-pg-dump
moc-5/base/db.yaml                   Service/shuttle-postgres  StatefulSet/shuttle-postgres
moc-5/base/kustomization.yaml        Kustomization/-
moc-5/cluster/storageclass.yaml      StorageClass/shuttle-keep
moc-5/overlays/dev/kustomization.yaml Kustomization/-
moc-5/overlays/dev/namespace.yaml    Namespace/shuttlebook-dev
moc-5/overlays/prod/kustomization.yaml Kustomization/-
moc-5/overlays/prod/namespace.yaml   Namespace/shuttlebook-prod
solution/backup.yaml                 PersistentVolumeClaim/labflow-pg-backup  CronJob/labflow-pg-dump
solution/files.yaml                  PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
solution/kustomization.yaml          Kustomization/-
solution/namespace.yaml              Namespace/labflow-lab5
solution/postgres.yaml               Service/labflow-pg  StatefulSet/labflow-pg
solution/storageclass.yaml           StorageClass/labflow-keep
solution/velero-schedule.yaml        Schedule/labflow-lab5-dem
starter/backup.yaml                  CronJob/labflow-pg-dump
starter/files.yaml                   PersistentVolumeClaim/labflow-uploads  Deployment/labflow-files
starter/kustomization.yaml           Kustomization/-
starter/namespace.yaml               Namespace/labflow-lab5
starter/postgres.yaml                Service/labflow-pg  Deployment/labflow-pg
starter/storageclass.yaml            StorageClass/labflow-keep
starter/velero-schedule.yaml         Schedule/labflow-lab5-dem</div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chép <code>starter</code> thành <code>myfix</code>. Chỉ sửa <code>backup.sh</code> cho <code>03-thu-script.mjs</code> đạt 8/8.</li><li>Đoán trước rồi thử: trong <code>myfix/backup.sh</code>, chuyển đoạn dọn bản cũ lên trước <code>pg_dump</code>. Tình huống nào FAIL? Trả lại.</li><li>Sửa manifest tới khi <code>01-cham.mjs</code> đạt 10/10.</li><li>Đoán trước rồi thử: đổi <code>reclaimPolicy</code> thành <code>Delete</code>, chạy <code>02-pha-thu.mjs</code>. Ô nào đổi? Trả lại.</li></ol><p><strong>Đạt khi:</strong> bước 1 in <code>ĐẠT 8/8</code>; bước 2 có ít nhất T6 FAIL (lượt hỏng mà bản cũ đã bị xoá); bước 3 in <code>ĐIỂM: 10/10</code>; bước 4 hai ô ở dòng <code>kubectl delete namespace</code> đổi thành <code>MẤT</code>.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Reclaim policy (chính sách thu hồi)</span><span class="v">Phiếu bị huỷ thì ổ bị xoá hay giữ.</span></div><div class="kv"><span class="k">PV Released (ổ đã nhả)</span><span class="v">PVC đã xoá, ổ còn đó, chờ người gắn lại.</span></div><div class="kv"><span class="k">Retention (chính sách giữ bản)</span><span class="v">Giữ bao nhiêu bản sao lưu và xoá bản nào.</span></div><div class="kv"><span class="k">Atomic rename (đổi tên một bước)</span><span class="v">Tệp chỉ mang tên thật khi đã ghi xong.</span></div><div class="kv"><span class="k">Globals (đối tượng cấp máy chủ)</span><span class="v">Role, mật khẩu băm, tablespace; pg_dump không lấy.</span></div><div class="kv"><span class="k">Restore drill (diễn tập khôi phục)</span><span class="v">Nạp bản sao vào chỗ trống rồi đối chiếu.</span></div><div class="kv"><span class="k">RPO / RTO</span><span class="v">Mất tối đa bao nhiêu dữ liệu / bao lâu chạy lại.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Pod xanh không chứng minh dữ liệu nằm trên ổ bền: đối chiếu <code>PGDATA</code> với <code>mountPath</code>.</li><li>StatefulSet, Retain và PVC chống mất Pod, không chống xoá nhầm dòng.</li><li>Script sao lưu phải báo lỗi khi hỏng, và chỉ dọn sau khi bản mới đã xong.</li><li>Bản dump trong cụm đi cùng cụm: phải có bản ở ngoài.</li><li>Khôi phục vào máy chủ trống rồi đếm mới là bằng chứng.</li><li>Một VPS với Compose không cần StatefulSet, nhưng vẫn cần đúng kỷ luật sao lưu này.</li></ul>
<p>Tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-6-quiz">5.6 — Kiểm tra chương 5</a>. Lộ trình đầy đủ: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">💽</span>
  <span class="lc-body"><span class="lc-title">Persistent Volumes</span><span class="lc-sub">Reclaim policy, trạng thái Released, gắn trước một PV.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">StatefulSets</span><span class="lc-sub">Danh tính, khuôn phiếu xin ổ, chính sách giữ PVC.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">timeZone, concurrencyPolicy và giới hạn của lịch.</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL documentation</span><span class="lc-sub">Tra pg_dump, pg_dumpall, pg_restore.</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">♻️</span>
  <span class="lc-body"><span class="lc-title">Velero documentation</span><span class="lc-sub">Sao lưu tệp, lịch, khôi phục.</span></span>
</a>
</div>
`,
    },
    {
      title: "5.6 — Chapter 5 quiz|||5.6 — Kiểm tra Chương 5",
      slug: "k8s-5-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về PV, PVC, StorageClass, StatefulSet, PostgreSQL trên Kubernetes và sao lưu, khôi phục bằng Velero.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 5 · Lesson 5.6 · Chapter 5 Quiz</span>
<h2>Data is only safe when you know where it lives, what deletes it and how it comes back</h2>
<p class="lead">Eight situations on volumes and claims, StatefulSet (a set of Pods with fixed identities), PostgreSQL on Kubernetes and backup with Velero (a cluster backup tool), in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1 — Liveness, readiness and startup probes</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>where are the bytes right now</em>, <em>which object would delete or replace them</em>, and <em>what proves they can come back</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can read a PVC (a request for storage) stuck in Pending and tell normal waiting from a mistake.</li>
<li>I can say what happens to the real disk when a claim or a namespace (a separate area in the cluster) is deleted, and how to re-attach a kept volume.</li>
<li>I can predict the order in which a StatefulSet creates, updates and removes Pods, and get a broken rollout (gradual update) unstuck.</li>
<li>I can explain why more replicas, a persistent volume, a replica of the database and a backup protect against different failures.</li>
<li>I can write a backup script that fails loudly, keeps the old copies when it fails, and includes roles (database accounts) through a separate globals file.</li>
<li>I can check that a Velero backup really contains the volume data, and rehearse a restore without harming what is running.</li>
</ul>

<h3>Chapter 5 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 5.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Volumes, PV and PVC</a></span><span class="lz-d">Storage classes, dynamic provisioning, access modes, reclaim policy. Questions 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet</a></span><span class="lz-d">Stable names, one volume per Pod, ordering, stuck rollouts, lost nodes. Questions 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">PostgreSQL on Kubernetes</a></span><span class="lz-d">One member or an operator or a managed service; dumps, WAL (write-ahead log), restore. Questions 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">Backups with Velero</a></span><span class="lz-d">Resources versus volume data, hooks, retention, restore rules. Questions 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 5.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">Lab 5 and project milestone 5</a></span><span class="lz-d">Break a data setup, repair it, rehearse the restore.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">The API server (front door) stores PVC, PV, StatefulSet and Backup objects in etcd (the state store). Your table rows are not in etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Controller manager and operators</span><span class="lz-v">Controllers (loops that make reality match the declaration) bind claims, create StatefulSet Pods and start scheduled Jobs.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler and provisioner</span><span class="lz-v">They choose a node and create a volume that can be attached there.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">The node agent mounts the volume, runs the containers and stops them.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS and kube-proxy</span><span class="lz-v">Names and traffic: CoreDNS resolves Pod and Service names, kube-proxy forwards Service addresses. Neither copies data.</span></div>
<div class="lz-layer"><span class="lz-k">Outside the cluster</span><span class="lz-v">The backup store. A copy that dies with the cluster does not cover losing the cluster.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — “we have a PVC and three replicas, so the data is safe”.</strong> A PVC keeps files when a Pod dies. It does not undo a wrong delete or survive a destroyed disk. Three StatefulSet replicas copy nothing unless the database itself replicates, and replication copies the wrong delete too. Keep a backup outside the cluster and restore it to prove it works.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server), so it needs neither StatefulSet nor PVC today. The discipline still applies: backups copied off the machine and restored for practice. On 18/08/2026 a deploy died halfway with <code>no space left on device</code>. A claim for a separate real disk could keep a database apart from build leftovers, but a local volume on kind does not enforce the requested size, and no object cleans the disk for you.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Persistent Volumes</span><span class="lc-sub">Review binding, classes, access modes and reclaiming (questions 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — StatefulSets</span><span class="lc-sub">Review identity, ordering and update behaviour (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — current documentation</span><span class="lc-sub">Review replication, dumps and recovery (questions 5–6).</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Velero — documentation</span><span class="lc-sub">Review file system backup and restore behaviour (questions 7–8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 5 · Bài 5.6 · Kiểm tra Chương 5</span>
<h2>Dữ liệu chỉ an toàn khi bạn biết nó nằm đâu, cái gì xoá được nó và lấy lại bằng cách nào</h2>
<p class="lead">Tám tình huống về volume (ổ gắn cho Pod) và phiếu xin ổ, StatefulSet (bộ Pod có danh tính cố định), PostgreSQL trên Kubernetes và sao lưu bằng Velero (công cụ sao lưu cụm), theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1 — Probe liveness, readiness và startup</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>byte dữ liệu lúc này đang nằm đâu</em>, <em>đối tượng nào xoá hay thay được nó</em>, và <em>cái gì chứng minh lấy lại được</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi đọc được một PVC (phiếu xin ổ) đứng ở Pending (đang chờ) và phân biệt chờ bình thường với lỗi.</li>
<li>Tôi nói được ổ thật ra sao khi xoá phiếu hoặc namespace (khu riêng trong cụm), và cách gắn lại một ổ được giữ.</li>
<li>Tôi đoán được thứ tự StatefulSet tạo, cập nhật, xoá Pod, và gỡ được một rollout (đợt cập nhật dần) bị kẹt.</li>
<li>Tôi giải thích được vì sao thêm replicas (bản sao Pod), ổ bền, bản nhân bản CSDL và bản sao lưu chống những kiểu hỏng khác nhau.</li>
<li>Tôi viết được script sao lưu biết báo lỗi, giữ bản cũ khi hỏng, và lấy cả role (tài khoản CSDL) bằng tệp globals riêng.</li>
<li>Tôi kiểm được bản sao lưu Velero có thật dữ liệu volume, và diễn tập khôi phục mà không làm hại thứ đang chạy.</li>
</ul>

<h3>Mạch kiến thức Chương 5</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 5.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">Volume, PV và PVC</a></span><span class="lz-d">Hạng lưu trữ, cấp phát động, kiểu truy cập, chính sách thu hồi. Câu 1–2.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">StatefulSet</a></span><span class="lz-d">Tên ổn định, mỗi Pod một ổ, thứ tự, rollout kẹt, node mất liên lạc. Câu 3–4.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">PostgreSQL trên Kubernetes</a></span><span class="lz-d">Một bản, operator hay dịch vụ quản lý; dump, WAL (nhật ký ghi trước), khôi phục. Câu 5–6.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-4-sao-luu">Sao lưu bằng Velero</a></span><span class="lz-d">Tài nguyên khác dữ liệu volume, hook (lệnh móc vào lúc sao lưu), thời gian giữ, luật khôi phục. Câu 7–8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 5.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-5-lab">Lab 5 và Mốc dự án 5</a></span><span class="lz-d">Phá thử bộ lưu dữ liệu, sửa, diễn tập khôi phục.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">API server (cửa nhận lệnh) lưu đối tượng PVC, PV, StatefulSet, Backup vào etcd (kho trạng thái). Các dòng trong bảng của bạn không nằm ở etcd.</span></div>
<div class="lz-layer"><span class="lz-k">Controller manager và operator</span><span class="lz-v">Controller (vòng làm cho thực tế khớp khai báo) gắn phiếu với ổ, tạo Pod của StatefulSet, sinh Job theo lịch.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler và provisioner</span><span class="lz-v">Scheduler (bộ xếp chỗ) chọn node, provisioner (bộ cấp ổ) tạo ổ gắn được ở đó.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Tác nhân trên node: gắn ổ, chạy container và dừng chúng.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS và kube-proxy</span><span class="lz-v">Tên và đường đi: CoreDNS phân giải tên Pod và Service, kube-proxy chuyển tiếp địa chỉ Service. Không bên nào chép dữ liệu.</span></div>
<div class="lz-layer"><span class="lz-k">Ngoài cụm</span><span class="lz-v">Kho sao lưu. Bản chép chết theo cụm thì không đỡ được việc mất cụm.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — “có PVC và ba replicas rồi nên dữ liệu an toàn”.</strong> PVC giữ tệp khi Pod chết. Nó không hoàn tác được lệnh xoá nhầm và không sống qua đĩa hỏng. Ba bản StatefulSet không chép gì cho nhau nếu CSDL không tự nhân bản, mà nhân bản thì chép luôn cả lệnh xoá nhầm. Phải có bản sao lưu ngoài cụm và khôi phục thử để chứng minh nó dùng được.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web chạy Docker Compose trên một VPS (máy chủ ảo), nên hiện chưa cần StatefulSet hay PVC. Kỷ luật thì vẫn áp dụng: bản sao lưu chép ra khỏi máy và khôi phục thử. Ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> (hết chỗ trên đĩa). Phiếu xin một đĩa thật riêng có thể tách CSDL khỏi rác build, nhưng ổ local trên kind không chặn theo dung lượng đã xin, và không đối tượng nào tự dọn đĩa cho bạn.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/storage/persistent-volumes/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Persistent Volumes</span><span class="lc-sub">Ôn cách gắn phiếu với ổ, hạng, kiểu truy cập và thu hồi (câu 1–2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/statefulset/" target="_blank" rel="noopener">
  <span class="lc-ico">🔢</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — StatefulSets</span><span class="lc-sub">Ôn danh tính, thứ tự và cách cập nhật (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://www.postgresql.org/docs/current/" target="_blank" rel="noopener">
  <span class="lc-ico">🐘</span>
  <span class="lc-body"><span class="lc-title">PostgreSQL — tài liệu bản hiện hành</span><span class="lc-sub">Ôn nhân bản, dump và phục hồi (câu 5–6).</span></span>
</a>
<a class="link-card" href="https://velero.io/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Velero — tài liệu</span><span class="lc-sub">Ôn sao lưu theo tệp và cách khôi phục (câu 7–8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "The cluster has a default StorageClass and no hand-made PV. PVC shop-media was created with storageClassName: \"\" (an empty value left by a chart). It has stayed Pending for an hour, although a Pod is using it. What fixes it?|||Cụm có một StorageClass (hạng lưu trữ) mặc định và không có PV (ổ lưu bền) nào tạo tay. PVC (phiếu xin ổ) shop-media được tạo với storageClassName: \"\" (giá trị rỗng do một chart để lại). Nó đứng Pending (đang chờ) cả giờ, dù đã có Pod dùng. Cách nào sửa được?",
            "options": [
              "Keep waiting, because the default class binds only after the Pod starts|||Đợi thêm, vì hạng mặc định chỉ gắn ổ sau khi Pod đã chạy",
              "Delete the PVC and create it again without the storageClassName line|||Xoá PVC rồi tạo lại, không có dòng storageClassName",
              "Edit the live PVC and ask for a larger size so provisioning is retried|||Sửa PVC đang có, xin dung lượng lớn hơn để cụm thử cấp lại",
              "Change the access mode to ReadWriteMany so that more volumes can match|||Đổi kiểu truy cập sang ReadWriteMany để nhiều ổ khớp hơn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "An empty string is not the same as leaving the field out: \"\" turns dynamic provisioning off, so the claim waits for a hand-made PV with no class. The class of such a claim cannot be edited afterwards; recreate it (it never bound, so it holds no data). Waiting is tempting because WaitForFirstConsumer also shows Pending, but that applies to a claim that actually uses such a class, and here a Pod already exists.|||Chuỗi rỗng khác với không ghi: \"\" tắt cấp phát động (tự tạo ổ khi có phiếu), nên phiếu chờ một PV tạo tay không thuộc hạng nào. Hạng của phiếu này không sửa lại được; hãy tạo lại (nó chưa từng gắn nên chưa có dữ liệu). “Đợi thêm” hấp dẫn vì chế độ WaitForFirstConsumer (đợi Pod đầu tiên) cũng hiện Pending, nhưng đó là phiếu thật sự dùng hạng ấy, còn ở đây đã có Pod rồi."
          },
          {
            "question": "You are about to delete namespace shop and rebuild it. Its PVC shop-db-data is bound to a PV that was provisioned from class standard, whose reclaim policy is Delete. The database files must survive. Besides taking a backup, what do you do before deleting?|||Bạn sắp xoá namespace (khu riêng trong cụm) shop để dựng lại. PVC shop-db-data trong đó đang gắn với một PV được cấp từ hạng standard, có reclaim policy (chính sách thu hồi) là Delete. Các tệp dữ liệu phải còn. Ngoài việc sao lưu, bạn làm gì trước khi xoá?",
            "options": [
              "Create a second StorageClass with Retain and mark it as the cluster default|||Tạo thêm một StorageClass có Retain (giữ) và đặt nó làm mặc định của cụm",
              "Rely on the pvc-protection finalizer, which refuses to delete a PVC holding data|||Dựa vào finalizer (chốt chặn xoá) pvc-protection, nó không cho xoá PVC có dữ liệu",
              "Delete the database Pod first, so the volume is detached before the namespace goes|||Xoá Pod CSDL trước, để ổ được tháo ra rồi mới xoá namespace",
              "Patch that PV to persistentVolumeReclaimPolicy: Retain and check that it took|||Sửa chính PV đó thành persistentVolumeReclaimPolicy: Retain và kiểm là đã đổi"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The policy is copied onto the PV once, when the volume is provisioned; afterwards the PV carries its own value. With Retain the PV becomes Released and the data stays, and you re-attach it by removing claimRef and creating a PVC with volumeName. A new default class is tempting but only affects volumes provisioned later. The finalizer only postpones deletion while a Pod uses the claim.|||Chính sách được chép vào PV đúng một lần, lúc cấp ổ; sau đó PV mang giá trị của riêng nó. Với Retain, PV chuyển sang Released (đã nhả), dữ liệu còn, và bạn gắn lại bằng cách gỡ claimRef (tên phiếu cũ) rồi tạo PVC có volumeName. Hạng mặc định mới nghe hấp dẫn nhưng chỉ tác động ổ cấp về sau. Finalizer chỉ hoãn việc xoá khi còn Pod đang dùng phiếu."
          },
          {
            "question": "StatefulSet shop-queue asks for 3 replicas with the default podManagementPolicy. shop-queue-0 is Ready, shop-queue-1 is Running but never becomes Ready, and shop-queue-2 does not exist. Where do you look first?|||StatefulSet (bộ Pod có danh tính cố định) shop-queue xin 3 bản sao, podManagementPolicy (cách quản lý Pod) để mặc định. shop-queue-0 đã Ready (sẵn sàng), shop-queue-1 đang Running (đang chạy) nhưng mãi không Ready, còn shop-queue-2 không tồn tại. Bạn xem đâu trước?",
            "options": [
              "The describe output, events and logs of shop-queue-1, the lowest Pod not Ready|||Mô tả, sự kiện và log của shop-queue-1, Pod số nhỏ nhất chưa Ready",
              "The scheduler, to learn why it found no node on which to place shop-queue-2|||Scheduler (bộ xếp chỗ), để biết vì sao không tìm được node cho shop-queue-2",
              "The policy field, switching it to Parallel on the live object to unblock Pod 2|||Trường chính sách, đổi sang Parallel (song song) trên đối tượng đang chạy cho Pod 2 lên",
              "The PVC of shop-queue-2, deleting it so that a clean one can be provisioned|||PVC của shop-queue-2, xoá đi để cụm cấp một phiếu sạch"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "With OrderedReady, Pod 2 is only created after Pod 1 is Running and Ready, so the missing Pod is a symptom. Looking at the scheduler is tempting, but it never received a shop-queue-2 to place. podManagementPolicy cannot be changed after creation.|||Với OrderedReady (tuần tự, chờ sẵn sàng), Pod 2 chỉ được tạo sau khi Pod 1 đã Running và Ready, nên Pod bị thiếu chỉ là triệu chứng. Xem scheduler nghe hợp lý, nhưng nó chưa hề nhận shop-queue-2 để xếp chỗ. podManagementPolicy không sửa được sau khi tạo."
          },
          {
            "question": "The node running database Pod shop-db-0 stops responding. The Pod has been shown as Terminating for 20 minutes. Nobody knows whether the machine is powered off or only cut off from the network. A teammate wants to force delete the Pod. What do you do?|||Node (máy trong cụm) đang chạy Pod CSDL shop-db-0 không còn phản hồi. Pod hiện Terminating (đang kết thúc) đã 20 phút. Chưa ai biết máy đã tắt nguồn hay chỉ đứt mạng. Một bạn trong nhóm muốn ép xoá Pod. Bạn làm gì?",
            "options": [
              "Force delete with grace period 0, since the new Pod keeps the same name and claim|||Ép xoá với thời gian chờ 0, vì Pod mới vẫn giữ đúng tên và PVC cũ",
              "Add the out-of-service taint immediately, so the volume moves to a healthy node|||Gắn ngay taint out-of-service (dấu báo node ngừng phục vụ) để ổ chuyển sang node khoẻ",
              "First establish that the old machine is really off or fenced, then release the Pod|||Trước hết xác minh máy cũ đã tắt hẳn hoặc bị cô lập, rồi mới giải phóng Pod",
              "Raise replicas to 2, so that shop-db-1 takes over with a copy of the same data|||Tăng replicas lên 2, để shop-db-1 tiếp quản với bản chép của đúng dữ liệu đó"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "From the control plane a dead machine and an unreachable one look alike. If the old process still writes while a replacement uses the same identity, you risk split brain and corrupted data. The taint is the tempting answer and it is the right tool, but only after the machine is confirmed off. Neither a taint nor force can move a local volume stuck on the dead node.|||Nhìn từ control plane (ban quản lý cụm), máy chết và máy mất liên lạc giống hệt nhau. Tiến trình cũ còn ghi trong lúc bản thay dùng cùng danh tính thì có nguy cơ split brain (hai bản cùng tưởng mình là một) và hỏng dữ liệu. Phương án taint hấp dẫn nhất, và đó đúng là công cụ, nhưng chỉ sau khi xác nhận máy đã tắt. Ổ local nằm trên node chết thì cả taint lẫn ép xoá đều không chuyển đi được."
          },
          {
            "question": "A team runs a self-written PostgreSQL StatefulSet with replicas: 3, one ClusterIP Service over the three Pods and no replication settings. Users see a new order, reload, and it is gone, then it is back. Writes have been arriving for a day. What is the right response?|||Một nhóm chạy StatefulSet PostgreSQL tự viết với replicas: 3, một Service ClusterIP (một địa chỉ chung) đứng trước ba Pod, không cấu hình nhân bản (chép dữ liệu giữa các bản). Người dùng thấy đơn mới, tải lại thì mất, tải lần nữa lại có. Dữ liệu đã được ghi vào cả ngày. Xử lý thế nào là đúng?",
            "options": [
              "Make the Service headless, so the three Pods can find and synchronise each other|||Đổi Service sang headless (không IP ảo), để ba Pod tìm nhau và tự đồng bộ",
              "Add a readiness probe, so that traffic only reaches the Pod with the newest rows|||Thêm readiness probe (hỏi sẵn sàng chưa), để chỉ Pod có dòng mới nhất nhận khách",
              "Mount one shared ReadWriteMany volume into all three Pods as the data directory|||Gắn chung một ổ ReadWriteMany vào cả ba Pod làm thư mục dữ liệu",
              "Stop writes, dump all three and reconcile them, then run one real primary|||Dừng ghi, dump (xuất dữ liệu) cả ba rồi hợp nhất, sau đó chỉ chạy một bản chính thật"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "These are three independent databases, each holding part of the orders; scaling straight down would hide the rows on Pods 1 and 2. Save and merge first, then run one member, or use an operator or a managed service for real replication. The headless Service is tempting because StatefulSets use one, but it only gives names and copies nothing. Several servers must never share one data directory.|||Đây là ba CSDL độc lập, mỗi cái giữ một phần đơn hàng; thu thẳng về 1 sẽ làm các dòng ở Pod 1 và 2 biến khỏi ứng dụng. Phải cứu và hợp nhất trước, rồi chạy một bản, hoặc dùng operator (chương trình tự vận hành CSDL) hay dịch vụ quản lý để có nhân bản thật. Headless Service hấp dẫn vì StatefulSet hay đi cùng nó, nhưng nó chỉ cấp tên, không chép gì. Nhiều máy chủ Postgres không được dùng chung một thư mục dữ liệu."
          },
          {
            "question": "The nightly backup Job runs this script: (1) rm -f \"$DIR\"/shop-*.dump  (2) pg_dump -Fc shop > \"$DIR/shop-$STAMP.dump\"  (3) echo \"backup done\". It has no set -e, and the Job is green every night. Which change removes the danger?|||Job (việc chạy một lần) sao lưu hằng đêm chạy script: (1) rm -f \"$DIR\"/shop-*.dump  (2) pg_dump -Fc shop > \"$DIR/shop-$STAMP.dump\"  (3) echo \"backup done\". Script không có set -e (dừng khi lệnh lỗi), và Job đêm nào cũng xanh. Sửa thế nào mới hết nguy hiểm?",
            "options": [
              "Stop on errors, write to a temporary name, check, rename, and only then prune|||Lỗi là dừng, ghi ra tên tạm, kiểm, đổi tên, xong mới dọn bản cũ",
              "Set concurrencyPolicy to Forbid, so that two backup runs can never overlap|||Đặt concurrencyPolicy: Forbid, để hai lượt sao lưu không bao giờ chạy chồng",
              "Run the same script every hour, so that a failed run is soon replaced by a good one|||Cho chính script đó chạy mỗi giờ, để lượt hỏng sớm được lượt tốt thay",
              "Keep the delete first, and add pg_restore --list after the final echo line|||Giữ lệnh xoá ở đầu, thêm pg_restore --list sau dòng echo cuối"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The script deletes the good copies before it has a new one, and without set -e the final echo makes the exit code 0 even when pg_dump failed. Forbid is a good setting but only prevents overlap; one failed run would still leave nothing usable. Even the corrected script proves little until a restore into an empty server succeeds.|||Script xoá bản tốt trước khi có bản mới, và không có set -e thì lệnh echo cuối làm mã thoát bằng 0 dù pg_dump đã hỏng. Forbid là thiết lập tốt và nghe hấp dẫn, nhưng nó chỉ chặn chạy chồng; một lượt hỏng vẫn để lại tay trắng. Ngay cả script đã sửa cũng chưa chứng minh nhiều cho tới khi khôi phục được vào một máy chủ trống."
          },
          {
            "question": "On kind, PVC shop-media uses the standard class without any annotation, so its PV is of type hostPath. The Pod names the volume in backup.velero.io/backup-volumes. The backup says Completed with warnings; after a restore into another namespace the Pod runs but the folder is empty. What should you do?|||Trên kind, PVC shop-media dùng hạng standard, không có annotation (chú thích) nào, nên PV của nó kiểu hostPath (thư mục thật trên node). Pod có ghi tên volume trong backup.velero.io/backup-volumes. Bản sao lưu báo Completed (hoàn tất) kèm cảnh báo; khôi phục sang namespace khác thì Pod chạy mà thư mục rỗng. Bạn nên làm gì?",
            "options": [
              "Add volumeType: local to the existing PVC, then simply run the backup again|||Thêm volumeType: local vào PVC đang có, rồi chỉ việc sao lưu lại",
              "Increase the backup ttl, because the file data expired before the restore ran|||Tăng ttl (thời gian giữ) của bản sao, vì dữ liệu tệp hết hạn trước khi khôi phục",
              "Move data to a new local-type volume, back up, and prove it with a restore|||Chuyển dữ liệu sang ổ mới kiểu local, sao lưu, rồi khôi phục thử để chứng minh",
              "Restore again with existing-resource-policy update, to fill in the missing files|||Khôi phục lại với existing-resource-policy update, để tệp còn thiếu được điền vào"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "File System Backup does not support hostPath, and skips it with a warning instead of an error, so those files were never in the store. The annotation volumeType: local takes effect when the volume is provisioned: adding it to an existing claim does not convert the PV, which is why the first option is a trap. Read the warnings and check that each volume has its PodVolumeBackup.|||File System Backup (sao lưu theo tệp) không hỗ trợ hostPath và bỏ qua nó bằng cảnh báo chứ không báo lỗi, nên các tệp chưa từng vào kho. Annotation volumeType: local có tác dụng lúc ổ được cấp: gắn thêm vào phiếu đã có không đổi được PV, vì vậy phương án đầu là bẫy. Hãy đọc cảnh báo và kiểm mỗi volume đều có đối tượng PodVolumeBackup (biên bản chép ổ)."
          },
          {
            "question": "Someone broke a value inside ConfigMap shop-config. You restore last night's Velero backup of namespace shop into shop itself, with default settings. The restore completes, yet the ConfigMap still holds the broken value. What do you do?|||Ai đó sửa hỏng một giá trị trong ConfigMap (đối tượng cấu hình) shop-config. Bạn khôi phục bản Velero đêm qua của namespace shop vào chính shop, để mặc định. Lượt khôi phục hoàn tất, nhưng ConfigMap vẫn giữ giá trị hỏng. Bạn làm gì?",
            "options": [
              "Run the same restore a few more times until Velero overwrites the existing object|||Chạy lại đúng lượt khôi phục đó vài lần cho tới khi Velero ghi đè",
              "Save the broken copy, delete that ConfigMap, restore ConfigMaps, restart Pods that need it|||Lưu lại bản hỏng, xoá ConfigMap đó, khôi phục loại ConfigMap, khởi động lại Pod cần đọc lại",
              "Delete the whole namespace shop, including its volumes, and then restore everything|||Xoá cả namespace shop cùng các ổ, rồi khôi phục toàn bộ",
              "Conclude that the backup is corrupt, since a completed restore rewrites every object|||Kết luận bản sao lưu hỏng, vì khôi phục hoàn tất thì mọi đối tượng đã được ghi lại"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "By default a restore is non-destructive: objects that already exist are skipped. Removing just the broken object lets it be recreated, and Pods that read it as environment variables must be restarted (existing-resource-policy update is another route, used with care). Deleting the namespace is tempting as a clean slate, but it risks real data to fix one setting.|||Mặc định khôi phục không phá huỷ: đối tượng đã tồn tại thì bị bỏ qua. Chỉ xoá đúng đối tượng hỏng thì nó được tạo lại, và Pod đọc nó qua biến môi trường phải khởi động lại (existing-resource-policy update là một đường khác, dùng thận trọng). Xoá cả namespace nghe “sạch sẽ”, nhưng đem dữ liệu thật ra đánh cược chỉ để sửa một dòng cấu hình."
          }
        ]
      },
    },
  ],
};
