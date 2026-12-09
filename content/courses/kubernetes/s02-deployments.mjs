/**
 * kubernetes — Chapter 2 — Deployments / Chương 2 — Deployment
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-08T11:33. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 2 — Deployments|||Chương 2 — Deployment",
  description: "Chạy nhiều bản, cập nhật dần và quay lui.",
  lessons: [
    {
      title: "2.1 — Deployments and ReplicaSets|||2.1 — Deployment và ReplicaSet",
      slug: "k8s-2-1-deployment",
      type: "LESSON",
      isFreePreview: true,
      description: "Cách Kubernetes giữ đúng số bản sao ứng dụng, tự dựng lại Pod khi hỏng hoặc mất node, kiến trúc ba tầng Deployment–ReplicaSet–Pod và bẫy selector trong vận hành thực tế.",
      content: `${SL('k8s-02-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.1 · Deployments and ReplicaSets</span>
<h2>Never run a naked Pod in production — let a Deployment keep your replica count alive</h2>
<p class="lead">In Chapter 1 you learned how to run a single Pod and tag it with labels. A standalone Pod is mortal: if you delete it or its worker node dies, it is gone forever. A <strong>Deployment</strong> wraps a <strong>ReplicaSet</strong> so Kubernetes continuously compares your desired replica count against reality and creates replacement Pods automatically — across nodes, without human intervention.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Lesson 15.4</a> and <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker — Lesson 11.1</a>: how Docker's <code>restart: unless-stopped</code> revives a crashed container on one machine, and how Compose's <code>deploy.replicas</code> maps conceptually to a Kubernetes Deployment. This lesson goes deeper into the three-layer architecture (Deployment → ReplicaSet → Pod), the exact reconciliation loop, <code>pod-template-hash</code> and <code>ownerReferences</code>, label isolation and adoption traps, and when one VPS with Compose is still enough.</p></div>

<h3>1. Why naked Pods fail — and the everyday analogy</h3>
<p>Picture a restaurant chain. A <strong>Pod</strong> is a single kitchen crew (a chef plus a helper sharing one kitchen station — as you saw in <strong>Lesson 1.1</strong>, <code>k8s-1-1-pod</code>). If you only hire one crew without a shift manager, the moment that crew goes home sick — or that branch loses power — nobody cooks and customers walk away.</p>
<p>Kubernetes solves this with two layers of management above Pods:</p>
<ul>
  <li><strong>ReplicaSet</strong> (the shift manager): watches the floor continuously with one job — make sure there are <em>always</em> exactly <code>N</code> kitchen crews matching its badge criteria. One crew quits? Hire a fresh crew immediately. An extra crew shows up by mistake? Send the extra one home.</li>
  <li><strong>Deployment</strong> (the operations contract): owns the ReplicaSet on your behalf. You tell the Deployment "keep 3 copies of <code>labflow-api</code> running". Today it ensures one ReplicaSet holds 3 Pods; in <strong>Lesson 2.2 — Rolling updates and rollbacks</strong> (<code>k8s-2-2-rollout</code>), when you change the container image, the Deployment creates a <em>new</em> ReplicaSet and shifts traffic gradually from the old one to the new one.</li>
</ul>
<p>A critical distinction trips up almost every beginner: <strong>container restart is NOT Pod replacement</strong>.</p>
<ul>
  <li>If the Node.js process inside a Pod crashes (for example, an unhandled exception or OOMKilled), <strong>kubelet</strong> on the <em>same</em> worker node restarts the container according to the Pod's <code>restartPolicy</code> (default <code>Always</code>). The Pod keeps the <strong>same name, the same IP address, and the same node</strong>, and its <code>RESTARTS</code> counter goes up.</li>
  <li>If the Pod object itself is deleted (<code>kubectl delete pod</code>), evicted, or its worker node dies and becomes unreachable, kubelet cannot revive what no longer exists on a healthy node. For a deleted Pod, the <strong>ReplicaSet controller</strong> notices <code>actual &lt; desired</code> right away and creates a <strong>brand-new Pod</strong> — with a new suffix in its name, a new IP address, and potentially scheduled onto a different worker node. When a whole worker node goes down, however, replacement is <strong>not</strong> instantaneous: the node controller first waits before marking the node <code>NotReady</code>, and Pods are only evicted after their default <code>tolerationSeconds</code> for the <code>not-ready</code>/<code>unreachable</code> taints expires (several minutes); only after eviction does the ReplicaSet create replacements.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Container crashes inside a healthy Pod</div><div class="lz-nsub">Handled locally by <strong>kubelet</strong> on the same node (<code>restartPolicy: Always</code>). Same Pod name, same Pod IP, <code>RESTARTS</code> increments. ReplicaSet does nothing because the Pod still exists.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod deleted or worker node lost (after eviction)</div><div class="lz-nsub">Handled by the <strong>ReplicaSet controller</strong> in the control plane: it creates a brand-new Pod (new name suffix, new IP) for the scheduler to place on a healthy node. Deletion triggers replacement right away; a dead worker node takes <strong>several minutes</strong> (until the node is marked <code>NotReady</code> and default taint tolerations expire to evict the Pods).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Process hangs (deadlock) while staying Running</div><div class="lz-nsub">Neither kubelet nor ReplicaSet intervenes by default because the process never exited. You need liveness and readiness probes (covered in <strong>Lesson 6.1 — Liveness, readiness and startup probes</strong>, <code>k8s-6-1-probe</code>).</div></div></div>
</div>

<h3>2. Three-layer architecture: Deployment → ReplicaSet → Pod</h3>
<p>You rarely write a <code>kind: ReplicaSet</code> manifest by hand. Instead, you write a <code>kind: Deployment</code>, and Kubernetes builds and links the three layers together using two mechanisms: <strong>label selectors</strong> (from <strong>Lesson 1.4 — Labels, selectors and namespaces</strong>, <code>k8s-1-4-label</code>) and <strong><code>ownerReferences</code></strong> (metadata pointing each child back to its parent controller).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Deployment</span><span class="lz-v">Declares desired replica count (<code>spec.replicas</code>) and Pod template (<code>spec.template</code>). The Deployment controller creates and manages ReplicaSets, attaches <code>pod-template-hash</code> to each ReplicaSet's selector and Pod template, and remembers up to <code>revisionHistoryLimit</code> (default 10) old ReplicaSets for rollbacks.</span></div>
  <div class="lz-layer"><span class="lz-k">ReplicaSet</span><span class="lz-v">Owned by the Deployment (<code>ownerReferences</code> points to the Deployment). Uses the <code>pod-template-hash</code> label injected by the Deployment controller into its selector and Pod template so it only counts Pods from this exact template revision.</span></div>
  <div class="lz-layer"><span class="lz-k">Pods (×N)</span><span class="lz-v">Owned by the ReplicaSet. Named <code>&lt;deployment&gt;-&lt;pod-template-hash&gt;-&lt;5-char-suffix&gt;</code>, e.g., <code>labflow-api-d621711ac9-ggn6w</code>. Each Pod gets its own ephemeral IP address.</span></div>
</div>

<p>Why does Kubernetes need <code>ownerReferences</code> in addition to labels? Two reasons:</p>
<ol>
  <li><strong>Cascading garbage collection:</strong> when you run <code>kubectl delete deployment labflow-api</code>, Kubernetes follows <code>ownerReferences</code> down the chain and cleans up the ReplicaSet and all its Pods automatically (unless you explicitly opt out with <code>--cascade=orphan</code>, shown in Section 7).</li>
  <li><strong>Clear ownership:</strong> a Pod can have at most one controller owner (<code>ownerReferences[].controller=true</code>) at a time. Once a Pod is owned by a controller, another controller will not steal it even if its selector matches; controllers only adopt <em>unowned</em> (orphan) Pods matching their selector — which is the exact mechanism behind Scenario 5 below.</li>
</ol>
<p>And why do you NOT use <code>kind: ReplicaSet</code> directly in day-to-day work? Because a ReplicaSet only cares about the <em>count</em> of Pods matching its selector. If you edit <code>spec.template.spec.containers[0].image</code> inside a standalone ReplicaSet, <strong>none of the running Pods are updated</strong> until you manually delete them one by one. A Deployment solves this by keeping a separate ReplicaSet per template hash and shifting replicas smoothly — which you will practice step by step in <strong>Lesson 2.2</strong> (<code>k8s-2-2-rollout</code>).</p>

<h3>3. Where you are in the cluster: inside the reconciliation loop</h3>
<p>Tie this directly back to the cluster architecture from <strong>Lesson 0.2 — Cluster architecture in one picture</strong> (<code>k8s-0-2-kien-truc</code>). When you apply a Deployment manifest — or when a Pod vanishes — no single magic process does everything. Five components hand off state strictly through the <strong>kube-apiserver</strong> and <strong>etcd</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">API server + etcd</span><span class="lz-d"><code>kubectl apply</code> validates the Deployment YAML and persists the desired state (<code>replicas: 3</code>) into <strong>etcd</strong> via <strong>kube-apiserver</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Deployment controller</span><span class="lz-d">Inside <strong>kube-controller-manager</strong>, it watches Deployment events, hashes <code>spec.template</code>, and creates a ReplicaSet with <code>replicas: 3</code> and <code>pod-template-hash</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">ReplicaSet controller</span><span class="lz-d">Also inside <strong>kube-controller-manager</strong>, it counts Pods matching its selector (<code>actual = 0</code>), sees <code>desired - actual = +3</code>, and asks API server to create 3 Pod objects (still <code>Pending</code>, no node yet).</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">kube-scheduler</span><span class="lz-d">Watches unscheduled Pods, filters healthy nodes, scores them, and writes <code>spec.nodeName</code> onto each Pod via API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">kubelet + runtime</span><span class="lz-d"><strong>kubelet</strong> on each chosen worker node sees its assigned Pod, tells <code>containerd</code> to pull the image and start the container, and reports <code>Running</code> back to API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Continuous watch</span><span class="lz-d">Whenever a Pod is deleted — or evicted after a failed node has been <code>NotReady</code> for several minutes — API server notifies the ReplicaSet controller and steps 3–5 repeat automatically until <code>actual === desired</code> again.</span></div>
</div>

<p>Notice one subtle detail: because replacement Pods receive a <strong>brand-new IP address</strong> every time they are recreated, no client or frontend can hardcode a Pod IP. That is exactly why <strong>Lesson 3.1 — Service types</strong> (<code>k8s-3-1-service</code>) introduces <strong>Service</strong> — a stable virtual IP and DNS name sitting in front of whichever Pods currently match the label selector.</p>

<h3>4. Dissecting a Deployment manifest (generated live with kubectl client)</h3>
<p>In <strong>Lesson 1.3 — Reading and writing manifests</strong> (<code>k8s-1-3-yaml</code>) you learned never to memorize YAML from scratch. Let us generate a valid <code>apps/v1</code> Deployment skeleton directly with <code>kubectl create deployment … --dry-run=client -o yaml</code> (this runs locally on the authoring machine with <code>kubectl v1.34.1</code> and requires no cluster) and parse it with <code>js-yaml</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-2-1-deployment/01-gen-manifest.mjs</span>
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const rawYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27', '--replicas=3', '--port=3000',
    '--dry-run=client', '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
);

console.log(rawYaml.trim());
const doc = yaml.load(rawYaml);
console.log('---');
console.log(
  &#96;[js-yaml check] &#36;{doc.apiVersion} &#36;{doc.kind}/&#36;{doc.metadata.name} | replicas=&#36;{doc.spec.replicas} | selector=&#36;{JSON.stringify(doc.spec.selector.matchLabels)}&#96;
);</code></pre>

<div class="out">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        ports:
        - containerPort: 3000
        resources: {}
status: {}
---
[js-yaml check] apps/v1 Deployment/labflow-api | replicas=3 | selector={"app":"labflow-api"}</div>

<p>From that generated skeleton, we clean out empty placeholders (<code>strategy: {}</code>, <code>resources: {}</code>, <code>status: {}</code>), add our course project namespace (<code>labflow-dev</code>), pin a specific image tag (<code>nginx:1.27</code> — never <code>latest</code>), and add clear labels. Here is the working manifest saved in <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-1-deployment/labflow-api-deploy.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
spec:
  replicas: 3
  revisionHistoryLimit: 10
  selector:
    matchLabels:
      app: labflow-api
      tier: backend
  template:
    metadata:
      labels:
        app: labflow-api
        tier: backend
        version: "1.0"
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 3000</code></pre>

<p><strong>Note on <code>nginx:1.27</code> and <code>containerPort: 3000</code>:</strong> <code>nginx:1.27</code> is used here strictly as a lightweight placeholder image — real <code>nginx</code> listens on port <code>80</code>, not <code>3000</code>. In Kubernetes, <code>containerPort</code> is purely declarative (it documents the port our Node.js <code>labflow-api</code> service will expose, without changing what port <code>nginx</code> actually binds). When you wire a Service in <strong>Lesson 3.1</strong> (<code>k8s-3-1-service</code>), either swap in your real Node.js API image listening on <code>3000</code> or change both <code>containerPort</code> and the Service <code>targetPort</code> to <code>80</code> if you keep testing with <code>nginx:1.27</code>.</p>

<table>
  <thead>
    <tr><th>Field</th><th>Meaning &amp; rule (official Deployment spec)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>apiVersion: apps/v1</code></td><td>The stable API group for Deployment, ReplicaSet, and StatefulSet.</td></tr>
    <tr><td><code>spec.replicas</code></td><td>Desired number of Pods. Defaults to <code>1</code> if omitted. Setting <code>0</code> scales the app down cleanly without deleting the Deployment.</td></tr>
    <tr><td><code>spec.selector.matchLabels</code></td><td>How the Deployment finds the ReplicaSets/Pods it manages. <strong>Mandatory and immutable</strong> in <code>apps/v1</code> — once created, you cannot change <code>spec.selector</code> in place.</td></tr>
    <tr><td><code>spec.template</code></td><td>The Pod blueprint. <code>template.metadata.labels</code> <strong>must contain every key-value pair</strong> in <code>selector.matchLabels</code> (it may include extra labels like <code>version: "1.0"</code>).</td></tr>
    <tr><td><code>spec.revisionHistoryLimit</code></td><td>How many old ReplicaSets to retain for rollbacks. Defaults to <code>10</code> (see <strong>Lesson 2.2</strong>, <code>k8s-2-2-rollout</code>).</td></tr>
  </tbody>
</table>

<p>Let us verify the two hard <code>selector</code> validation rules locally by parsing both <code>labflow-api-deploy.yaml</code> and an intentionally broken file (<code>bad-selector-mismatch.yaml</code>, which omits <code>tier: backend</code> from <code>template.metadata.labels</code>) with <code>js-yaml</code>:</p>

<pre><code class="language-bash">node chay/k8s-2-1-deployment/03-validate-selector.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm quy tắc selector theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

[Kiểm tệp labflow-api-deploy.yaml] Deployment/labflow-api
  OK: selector khớp template.metadata.labels.

[Kiểm tệp bad-selector-mismatch.yaml] Deployment/labflow-api-broken
  LỖI: selector yêu cầu tier=backend nhưng spec.template.metadata.labels có tier=&lt;thiếu&gt;

[Kiểm cập nhật đổi spec.selector trên Deployment đang chạy]
  TỪ CHỐI (field is immutable): spec.selector đổi từ {"app":"labflow-api","tier":"backend"} sang {"app":"labflow-api","tier":"api-v2"}</div>

<p><em>Output keywords (the shared script logs in Vietnamese):</em> <code>MÔ PHỎNG</code> = simulation, <code>Kiểm tệp</code> = check file, <code>LỖI</code> = error, <code>thiếu</code> = missing, <code>Kiểm cập nhật đổi</code> = test mutating, <code>TỪ CHỐI</code> = rejected.</p>

<p>That second check catches many beginners off guard: if you ever truly must change <code>spec.selector</code> on an existing Deployment, <code>kubectl apply</code> will reject it with <code>field is immutable</code>. You have to recreate the Deployment (or deploy a new one side-by-side and switch traffic via Service).</p>

<h3>5. Watching the reconciliation loop in action (Node simulation reading your real YAML)</h3>
<p>Before running commands on your local kind cluster, let us inspect every single decision the Deployment and ReplicaSet controllers make. The Node script <code>chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code> reads <strong>the exact <code>labflow-api-deploy.yaml</code> file above</strong> with <code>js-yaml</code> and simulates six real-world events according to the Kubernetes Deployment documentation.</p>
<p><strong>Honest scope of this simulation:</strong> it faithfully models the Deployment → ReplicaSet → Pod reconciliation math, per-node <code>/24</code> Pod IP ranges like <code>kind</code> (<code>10.244.1.x</code> on <code>kind-worker-1</code>, <code>10.244.2.x</code> on <code>kind-worker-2</code>), Deployment-injected <code>pod-template-hash</code> on the ReplicaSet selector and Pod labels, <code>ownerReferences</code> release/adoption, self-healing, and scale up/down. It intentionally omits real <code>etcd</code> storage, real CNI networking, container image pulling, and scheduler resource constraints; it also simplifies scale-down victim selection to newest-first (<code>createdAtTick</code>) and fast-forwards past the multi-minute node-eviction wait in Scenario 3.</p>

<pre><code class="language-bash">node chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code></pre>

<p><strong>Part A — Initial creation, Pod deletion, and worker node failure after eviction (Scenarios 1–3):</strong></p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Đọc manifest: apps/v1 Deployment/labflow-api (namespace: labflow-dev, replicas: 3)
Phạm vi mô phỏng: vòng reconcile Deployment/ReplicaSet, label selector (+ pod-template-hash), ownerReferences, tự dựng lại &amp; nhận nuôi; KHÔNG có etcd, mạng CNI hay containerd thật. Lưu ý: thứ tự chọn xoá Pod thừa được đơn giản hoá (chọn Pod mới nhất theo createdAtTick) và Kịch bản 3 tua nhanh qua độ trễ vài phút trước khi đuổi Pod khỏi node hỏng.

=== Kịch bản 1: Apply Deployment lần đầu (replicas: 3) ===
  [Trạng thái] desired=3, actual_matching=0 -&gt; lệch=+3
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-ggn6w (node=kind-worker-1, ip=10.244.1.11) — lý do: thiếu bản sao (0/3)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-qb46w (node=kind-worker-2, ip=10.244.2.11) — lý do: thiếu bản sao (1/3)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-26g7w (node=kind-worker-1, ip=10.244.1.12) — lý do: thiếu bản sao (2/3)
…
[Sự kiện] Xoá Pod labflow-api-d621711ac9-ggn6w (IP cũ 10.244.1.11) khỏi cụm.
=== Kịch bản 2: Tự dựng lại sau khi 1 Pod chết ===
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-c2t7w (node=kind-worker-1, ip=10.244.1.13) — lý do: thiếu bản sao (2/3)
…
[Sự kiện] Node kind-worker-2 mất kết nối (NotReady); sau vài phút hết thời gian chịu lỗi mặc định (tolerationSeconds của taint not-ready/unreachable), 1 Pod trên node đó bị đuổi (evicted): labflow-api-d621711ac9-qb46w.
=== Kịch bản 3: Dựng bù Pod sang node còn sống (sau khi node hỏng bị đuổi Pod) ===
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-mv97w (node=kind-worker-1, ip=10.244.1.14) — lý do: thiếu bản sao (2/3)</div>

<p><em>Output keywords:</em> <code>MÔ PHỎNG</code> = simulation, <code>Kịch bản</code> = scenario, <code>Trạng thái</code> = state, <code>lệch</code> = diff, <code>TẠO</code> = create, <code>thiếu bản sao</code> = missing replica, <code>Sự kiện</code> = event, <code>Xoá</code> = delete, <code>bị đuổi</code> = evicted, <code>Dựng bù Pod</code> = recreate replacement Pod.</p>

<p>Read the Pod names and IPs carefully: every Pod shares the prefix <code>labflow-api-d621711ac9-</code> (Deployment name + template hash), gets a fresh 5-character suffix, and receives a fresh IP from its node's own <code>/24</code> CIDR (<code>10.244.1.11</code> → <code>10.244.1.13</code> → <code>10.244.1.14</code> on <code>kind-worker-1</code>; <code>10.244.2.11</code> on <code>kind-worker-2</code>). In Scenario 3, after <code>kind-worker-2</code> disappears and its Pod is evicted, the replacement Pod lands on the surviving node <code>kind-worker-1</code>. On a single VPS running Docker Compose, losing the host takes down all containers at once; multi-node self-healing is one of the primary reasons clusters exist.</p>

<p><strong>Important real-world timing on node failure (Scenario 3):</strong> unlike <code>kubectl delete pod</code> (which triggers replacement within seconds), losing a worker node does <em>not</em> recreate Pods immediately. First, the node controller waits for missed heartbeats before marking the node <code>NotReady</code>. Next, every Pod automatically receives default tolerations with a <code>tolerationSeconds</code> timeout for the <code>node.kubernetes.io/not-ready</code> and <code>node.kubernetes.io/unreachable</code> taints, so eviction only happens after <strong>several minutes</strong>. During that entire waiting window, the Pod still appears listed on the dead node (as <code>Running</code> or <code>Unknown</code>) and the ReplicaSet still counts it toward <code>desired</code> — so no replacement Pod is scheduled until eviction completes. The simulation above fast-forwards straight to that post-eviction point.</p>

<p><strong>Part B — Isolating a broken Pod by changing its label, the adoption trap, and scaling (Scenarios 4–6):</strong></p>

<div class="out">[Sự kiện] Dev đổi nhãn Pod labflow-api-d621711ac9-26g7w: app=labflow-api -&gt; app=labflow-debug để soi lỗi riêng.
=== Kịch bản 4: Cô lập Pod bằng cách đổi nhãn (isolation) ===
  [ReplicaSet Controller] ! TÁCH CHỦ (release) Pod labflow-api-d621711ac9-26g7w vì nhãn không còn khớp rs.selector
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-wqn8w (node=kind-worker-2, ip=10.244.2.12) — lý do: thiếu bản sao (2/3)
  Danh sách Pod hiện tại trong namespace labflow-dev:
    - labflow-api-d621711ac9-26g7w   | Running | kind-worker-1 | 10.244.1.12 | owner=&lt;none (tự do)&gt; | labels=app=labflow-debug,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-c2t7w   | Running | kind-worker-1 | 10.244.1.13 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-mv97w   | Running | kind-worker-1 | 10.244.1.14 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-wqn8w   | Running | kind-worker-2 | 10.244.2.12 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9

[Sự kiện] Dev xuất YAML từ một Pod đang chạy, xoá ownerReferences nhưng QUÊN xoá pod-template-hash=d621711ac9 rồi apply thành Pod trần labflow-api-debug-copy.
=== Kịch bản 5: Bẫy nhận nuôi (adoption) và xoá Pod thừa ===
  [ReplicaSet Controller] ~ NHẬN NUÔI (adopt) Pod labflow-api-debug-copy vì khớp đủ rs.selector (kể cả pod-template-hash=d621711ac9)
  [Trạng thái] desired=3, actual_matching=4 -&gt; lệch=-1
  [ReplicaSet Controller] - XOÁ Pod labflow-api-debug-copy (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
…
=== Kịch bản 6a: Tăng số bản sao lên 5 (scale up) ===
  [Deployment Controller] Cập nhật ReplicaSet/labflow-api-d621711ac9: desired 3 -&gt; 5
  [Trạng thái] desired=5, actual_matching=3 -&gt; lệch=+2
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-8l48w (node=kind-worker-2, ip=10.244.2.14) — lý do: thiếu bản sao (3/5)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-jhh9w (node=kind-worker-2, ip=10.244.2.15) — lý do: thiếu bản sao (4/5)
…
=== Kịch bản 6b: Giảm số bản sao xuống 2 (scale down) ===
  [Deployment Controller] Cập nhật ReplicaSet/labflow-api-d621711ac9: desired 5 -&gt; 2
  [Trạng thái] desired=2, actual_matching=5 -&gt; lệch=-3
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-jhh9w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-8l48w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-wqn8w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)</div>

<p><em>Output keywords:</em> <code>TẠO</code> = create, <code>XOÁ</code> = delete, <code>NHẬN NUÔI</code> = adopt, <code>TÁCH CHỦ</code> = release, <code>thừa bản sao</code> = surplus replica, <code>thiếu bản sao</code> = missing replica, <code>tự do</code> = unowned/free, <code>Cập nhật</code> = update, <code>mô phỏng đơn giản hoá</code> = simplified simulation.</p>

<p>Look closely at Scenarios 4, 5, and 6b — all three carry critical production lessons:</p>
<ul>
  <li><strong>Scenario 4 (Debug isolation trick):</strong> one of your 3 Pods is behaving strangely (high memory, stuck socket). If you delete it, you lose all live state for forensics. Instead, you change its label (<code>app=labflow-debug</code>). Immediately: (1) any Service selecting <code>app=labflow-api</code> (a Service is a stable virtual address that load-balances traffic to Pods matching a label — covered in <strong>Lesson 3.1</strong>, <code>k8s-3-1-service</code>) stops routing users to it, (2) the ReplicaSet releases it and spins up a healthy 3rd replacement Pod, and (3) the sick Pod stays alive quietly so you can run <code>kubectl logs</code>, <code>kubectl exec</code>, or capture a heap snapshot (a point-in-time dump of Node.js memory objects used to track down memory leaks — just remember to delete that isolated Pod afterward!).</li>
  <li><strong>Scenario 5 (The copy-paste adoption trap):</strong> a developer runs <code>kubectl get pod &lt;name&gt; -o yaml</code> to clone a Pod for debugging, strips <code>ownerReferences</code>, but forgets to remove the label <code>pod-template-hash</code>. Because the new unowned Pod matches the ReplicaSet's full selector, the ReplicaSet <strong>adopts</strong> it, sees <code>4 &gt; 3</code>, and deletes <strong>one of the 4 Pods</strong> (often the newest or unready one — <em>not guaranteed</em> to be the copied Pod itself; it could even terminate one of the healthy production Pods!). In the simulation above, the copied Pod happened to be deleted only because the script simplifies deletion priority to newest-first.</li>
  <li><strong>How Kubernetes picks which Pod to delete on scale-down (Scenarios 5 and 6b):</strong> when a ReplicaSet has excess Pods, it ranks victims in order: (1) unscheduled (<code>Pending</code>) Pods before scheduled ones, (2) <code>PodNotReady</code> before <code>PodReady</code>, (3) lower <code>controller.kubernetes.io/pod-deletion-cost</code> annotation first (an optional integer annotation — default <code>0</code> — you can set to steer which Pods are deleted first), (4) Pods on nodes carrying more replicas from that ReplicaSet, and (5) Pods that have been Ready for less time, have more container restarts, or were created more recently.</li>
</ul>

<h3>6. Try it on your own kind cluster</h3>
<p>You need the local kind cluster created in <strong>Lesson 0.1 — A local cluster with kind</strong> (<code>k8s-0-1-cum-cuc-bo</code>). Run these commands step by step in your terminal against <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code>:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Create the namespace, apply the Deployment, and wait until it is ready</span>
kubectl create namespace labflow-dev
kubectl apply -f chay/k8s-2-1-deployment/labflow-api-deploy.yaml
kubectl -n labflow-dev rollout status deploy/labflow-api

<span class="tok-comment"># 2. Inspect all three layers together (Deployment, ReplicaSet, Pods + labels)</span>
kubectl -n labflow-dev get deploy,rs,pods --show-labels

<span class="tok-comment"># 3. Delete one Pod (replace &lt;pod-name&gt; with an actual Pod name) and watch self-healing</span>
kubectl -n labflow-dev delete pod &lt;pod-name&gt;
kubectl -n labflow-dev get pods -o wide

<span class="tok-comment"># 4. Inspect ReplicaSet events and Pod ownerReferences</span>
kubectl -n labflow-dev describe rs -l app=labflow-api
kubectl -n labflow-dev get pod &lt;new-pod-name&gt; -o jsonpath='{.metadata.ownerReferences[0].kind}/{.metadata.ownerReferences[0].name}'; echo

<span class="tok-comment"># 5. Scale up, then isolate one Pod by changing its label</span>
kubectl -n labflow-dev scale deploy/labflow-api --replicas=5
kubectl -n labflow-dev label pod &lt;new-pod-name&gt; app=labflow-debug --overwrite
kubectl -n labflow-dev get pods --show-labels

<span class="tok-comment"># 6. Clean up (remember to delete the isolated Pod manually too!)</span>
kubectl -n labflow-dev delete pod -l app=labflow-debug
kubectl delete -f chay/k8s-2-1-deployment/labflow-api-deploy.yaml
kubectl delete namespace labflow-dev</code></pre>

<p>Notice <code>kubectl rollout status deploy/labflow-api</code> in step 1: it blocks and watches the Deployment until all replicas are updated and available (far safer in CI/CD scripts than guessing with <code>sleep</code>). When you run step 2, here is how to read the status columns of <code>kubectl get deploy,rs</code>:</p>

<table>
  <thead>
    <tr><th>Resource</th><th>Columns &amp; what each number means</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Deployment</strong> (<code>get deploy</code>)</td><td><code>READY</code> (e.g. <code>3/3</code>) = Pods passing readiness / desired replicas; <code>UP-TO-DATE</code> = Pods already created from the latest <code>spec.template</code> revision; <code>AVAILABLE</code> = Ready Pods that have stayed healthy for at least <code>minReadySeconds</code> and can serve traffic.</td></tr>
    <tr><td><strong>ReplicaSet</strong> (<code>get rs</code>)</td><td><code>DESIRED</code> = target replica count set by the Deployment; <code>CURRENT</code> = total Pods currently managed by this ReplicaSet (including <code>Pending</code> or starting Pods); <code>READY</code> = Pods passing readiness checks and ready to receive requests.</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after step 1, <code>rollout status</code> prints <code>deployment "labflow-api" successfully rolled out</code>. After step 2, <code>deployment.apps/labflow-api</code> shows <code>READY 3/3</code>, <code>UP-TO-DATE 3</code>, <code>AVAILABLE 3</code>; one ReplicaSet named <code>labflow-api-&lt;hash&gt;</code> shows <code>DESIRED 3 / CURRENT 3 / READY 3</code>; and three Pods show <code>READY 1/1</code> and <code>STATUS Running</code>, each carrying the extra label <code>pod-template-hash</code>. After step 3, a replacement Pod appears within seconds with a different 5-character suffix and a different IP, while <code>kubectl describe rs</code> records a <code>SuccessfulCreate</code> event. After step 4, the jsonpath prints <code>ReplicaSet/labflow-api-&lt;hash&gt;</code>. After step 5, there are 6 Pods total (5 matching <code>app=labflow-api</code> plus your 1 isolated Pod with <code>app=labflow-debug</code>). <strong>Done when:</strong> <code>rollout status</code> reports success, you observe all three layers linked via <code>ownerReferences</code>, see a deleted Pod replaced automatically, and successfully isolate one Pod without dropping below the desired replica count.</p></div>

<h3>7. "What if…?" edge cases and classic traps</h3>

<div class="pitfall co-tieu-de"><p><strong>Trap — Overlapping selectors and manual <code>kubectl scale</code> drift.</strong> Two subtle mistakes break production clusters repeatedly. First: if you copy-paste a Deployment YAML for a second service in the same namespace and forget to change <code>spec.selector.matchLabels</code> (for instance, both select <code>app: api</code>), the guaranteed consequence is that any Service pointing to <code>app: api</code> mixes live traffic between two completely different apps. On the controller side, even though each ReplicaSet gets its own <code>pod-template-hash</code> and already-owned Pods are not stolen, the official Kubernetes documentation warns that overlapping selectors lead to <em>unpredictable</em> controller behavior (for example, during upgrades, rollbacks, or when unowned Pods exist). Second: if you scale a Deployment by hand during a traffic spike (<code>kubectl scale deploy/labflow-api --replicas=5</code>) without updating Git, the very next CI deploy or GitOps sync (<strong>Lesson 7.2</strong>, <code>k8s-7-2-gitops</code>) applies <code>replicas: 3</code> from the YAML file and cuts your capacity back to 3 right in the middle of peak load! Always treat Git as the source of truth, or let an autoscaler manage replicas (<strong>Lesson 6.3 — HPA</strong>, <code>k8s-6-3-hpa</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Treating a Deployment as a cure-all for hung processes or databases.</strong> A Deployment only guarantees <em>stateless Pod count</em>. (1) If your Express server hits an infinite loop or a deadlocked database pool without exiting, the Pod stays <code>Running</code> and the ReplicaSet never replaces it — you need probes (<strong>Lesson 6.1</strong>, <code>k8s-6-1-probe</code>). (2) If you delete a ReplicaSet directly (<code>kubectl delete rs …</code>), the parent Deployment controller immediately recreates it — to stop the app you must scale or delete the Deployment. (3) Never run a stateful database like PostgreSQL with <code>replicas: 3</code> in a plain Deployment sharing one volume: Pods in a Deployment are interchangeable cattle without stable identities or per-Pod disks, so multiple instances writing to the same data directory will corrupt it. Stateful workloads belong in a <strong>StatefulSet</strong> (<strong>Lesson 5.2</strong>, <code>k8s-5-2-statefulset</code>).</p></div>

<p><strong>What if you need to delete a Deployment without killing its running Pods?</strong> By default, cascading garbage collection deletes the child ReplicaSet and Pods too. Passing <code>--cascade=orphan</code> removes only the Deployment object and leaves its ReplicaSet and Pods running untouched — a handy escape hatch when you need to recreate a Deployment object (for example, to fix metadata) without dropping live traffic, after which you must re-attach or clean up the orphaned ReplicaSet:</p>

<pre><code class="language-bash"><span class="tok-comment"># Delete the Deployment object while keeping its ReplicaSet and Pods alive</span>
kubectl -n labflow-dev delete deployment labflow-api --cascade=orphan</code></pre>

<h3>8. Real-world comparison: cuongthai.com, and when you do NOT need a Deployment</h3>
<div class="note-ct">
<p>Let us hold Kubernetes Deployment up against the real production incidents of <strong>cuongthai.com</strong> (currently Cloudflare → nginx → Docker Compose on a single 6 GB RAM VPS):</p>
<ul>
  <li><strong>06/07/2026 — two deploys raced and left an <code>Exited (137)</code> + orphan container:</strong> on Kubernetes, desired state lives in one central store (<code>etcd</code>) with optimistic concurrency via <code>resourceVersion</code> (each record in <code>etcd</code> carries a version number, and any write based on a stale version is rejected), and a single Deployment controller reconciles it. Two concurrent <code>kubectl apply</code> runs do not spawn "orphan Docker containers" outside controller tracking — though you still need CI/GitOps locking so two pipelines do not push conflicting image tags (<strong>Lesson 7.2</strong>, <code>k8s-7-2-gitops</code>).</li>
  <li><strong>18/08/2026 — wrong Dockerfile (Alpine/musl with a glibc Prisma engine) caused ~7 minutes of HTTP 502:</strong> does a Deployment alone prevent this? <strong>No.</strong> If the image crashes on boot, the new Pod enters <code>CrashLoopBackOff</code> (covered in <strong>Lesson 9.1</strong>, <code>k8s-9-1-go-loi</code>). What changes on Kubernetes is that <em>when combined</em> with multiple replicas, rolling updates (<strong>Lesson 2.2</strong>, <code>k8s-2-2-rollout</code>), and a proper <code>readinessProbe</code> (<strong>Lesson 6.1</strong>, <code>k8s-6-1-probe</code>), Kubernetes refuses to terminate the old healthy Pods when the new Pod fails readiness — avoiding the 7-minute 502 outage. Still, a pre-push smoke check on the built image remains essential.</li>
  <li><strong>03/07/2026 — database schema lagged behind the new backend image (HTTP 500):</strong> a Deployment has no concept of database migrations. Running schema migrations safely before rollout requires a dedicated step such as a Kubernetes <strong>Job</strong> (<strong>Lesson 2.4</strong>, <code>k8s-2-4-jobs</code>).</li>
</ul>
<p><strong>When you do NOT need Kubernetes Deployment:</strong> on cuongthai.com's single 6 GB VPS, Docker Compose with <code>restart: unless-stopped</code> already revives a crashed backend container automatically. Running 3 replicas on the <em>same</em> VPS will still go down together if that VPS crashes or runs out of disk (as happened on 18/08/2026 when disk dropped to 1.8 GB). A Kubernetes Deployment pays off once you run across <strong>multiple worker nodes</strong> (so losing a machine moves Pods to surviving machines) or operate many services that need standardized rollouts, scaling, and isolation.</p>
</div>

<h3>9. Attacker angle and real-world incidents</h3>
<p><strong>What an attacker does with Deployment write access:</strong> if an attacker steals a kubeconfig or abuses an overly permissive ServiceAccount with <code>update/patch</code> rights on <code>deployments</code>, two attacks happen in seconds:</p>
<ul>
  <li><strong>Instant internal DoS:</strong> patch <code>spec.replicas: 0</code> across critical Deployments — Kubernetes dutifully terminates every single production Pod cleanly.</li>
  <li><strong>Self-healing cryptojacking (persistence):</strong> inject a miner container or inflate <code>replicas</code> inside a Deployment. When an unprepared operator spots a suspicious Pod and runs <code>kubectl delete pod &lt;evil-pod&gt;</code>, the <strong>ReplicaSet controller fights back and respawns the malware Pod within seconds</strong>.</li>
</ul>
<p><strong>How to defend and respond:</strong> always trace a suspicious Pod up its <code>ownerReferences</code> chain (Pod → ReplicaSet → Deployment) to remove the root controller; enforce least-privilege RBAC (<strong>Lesson 8.1</strong>, <code>k8s-8-1-rbac</code>) so developers and CI jobs never share cluster-admin rights; restrict allowed container registries with admission policies (<strong>Lesson 8.4</strong>, <code>k8s-8-4-chuoi-cung-ung</code>); and set namespace <code>ResourceQuota</code> caps (a namespace-level budget limiting total Pod count, CPU, and RAM) so nobody can multiply replicas to exhaust cluster resources.</p>
<p><strong>Real-world incident lesson — labels are load-bearing:</strong> on <strong>14/03/2023</strong>, the <strong>Reddit "Pi-Day" outage</strong> (catalogued on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, originally documented by RedditEng) took Reddit down for hours during a Kubernetes 1.23 → 1.24 upgrade. The root trigger was a label mismatch: Calico's route-reflector configuration selected nodes using the old label <code>node-role.kubernetes.io/master</code>, which was removed in 1.24 in favor of <code>node-role.kubernetes.io/control-plane</code>. Although that incident hit node selectors rather than Deployment selectors, the exact same lesson applies to every controller in Kubernetes — ReplicaSets, Deployments, Services, and network plugins all rely blindly on exact label matches. One renamed label turns a healthy controller blind. You will explore broader large-scale reliability patterns in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a> and consensus under <code>etcd</code> in <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>🏢 How teams do this at work</h3>
<ul>
  <li><strong>Manifests live in Git, never edited live:</strong> every Deployment YAML goes through Pull Requests and code review. Running <code>kubectl edit deploy</code> or <code>kubectl scale</code> on production is reserved for emergency incident response and must be reconciled back to Git immediately.</li>
  <li><strong>Separate environments, sensible replica floors:</strong> teams separate <code>dev</code>, <code>staging</code>, and <code>prod</code> by namespace or cluster. <code>dev</code> often runs <code>replicas: 1</code> to save money; <code>prod</code> runs at least <code>replicas: 2</code> (often 3+) spread across nodes/availability zones, paired with a <code>PodDisruptionBudget</code> (<strong>Lesson 6.4</strong>, <code>k8s-6-4-pdb</code>) so node maintenance never drains all copies at once.</li>
  <li><strong>CI/CD or GitOps deploys, read-only dev access to prod:</strong> production Deployments are applied by a pipeline or GitOps controller like Argo CD (<strong>Lesson 7.2</strong>, <code>k8s-7-2-gitops</code>), while application engineers typically have read-only access (<code>get</code>, <code>describe</code>, <code>logs</code>) in production.</li>
  <li><strong>Omit <code>spec.replicas</code> when combining GitOps + HPA:</strong> if a Horizontal Pod Autoscaler (<strong>Lesson 6.3</strong>, <code>k8s-6-3-hpa</code>) dynamically scales a Deployment between 3 and 20 Pods, keeping a hardcoded <code>replicas: 3</code> in Git causes GitOps to fight the autoscaler on every sync. Production teams omit <code>spec.replicas</code> in the base manifest or configure GitOps to ignore the <code>replicas</code> field.</li>
  <li><strong>Handle <code>SIGTERM</code> in your Node.js / Express app for graceful shutdown:</strong> because Deployments routinely delete, scale down, and replace Pods, every termination matters. When a Pod is deleted, <code>kubelet</code> sends <code>SIGTERM</code> to the container first and waits up to <code>terminationGracePeriodSeconds</code> (default <code>30</code> seconds) before force-killing it with <code>SIGKILL</code> (exit code <code>137</code>). An Express app should listen on <code>process.on('SIGTERM', ...)</code> to stop accepting new connections, finish in-flight HTTP requests, and close database pools cleanly — you will implement this pattern alongside PDBs in <strong>Lesson 6.4 — Disruption budgets and graceful shutdown</strong> (<code>k8s-6-4-pdb</code>).</li>
  <li><strong>Planned cluster upgrades and cost tracking:</strong> each Kubernetes minor release receives security patches for roughly one year (as of 12/2026, only 1.35, 1.36, and 1.37 are supported; older versions like 1.34 are already end-of-life), so platform teams schedule regular upgrades and track replica CPU/RAM costs per namespace.</li>
</ul>

<h3>🎯 Interview questions</h3>
<ol>
  <li><strong>[Intern / Fresher] What is the difference between a Pod, a ReplicaSet, and a Deployment? Why do we create a Deployment instead of a standalone Pod or ReplicaSet?</strong><br>
  <em>Model answer:</em> A Pod runs one or more tightly coupled containers and is ephemeral. A ReplicaSet ensures a specified number of matching Pods stay running (self-healing and scaling). A Deployment manages ReplicaSets declaratively so you can also perform controlled rolling updates and rollbacks by creating a new ReplicaSet per template revision.<br>
  <em>Follow-up "why":</em> "Walk me through what happens inside the control plane when you delete one Pod belonging to a Deployment." (Answer: API server removes the Pod in etcd → ReplicaSet controller inside kube-controller-manager sees <code>actual &lt; desired</code> → creates a new Pod object → kube-scheduler assigns a node → kubelet starts the container.)<br>
  <em>Common mistake:</em> saying "Deployment directly creates Pods" and forgetting the ReplicaSet layer in between.</li>

  <li><strong>[Fresher / 1–2 years] How is restarting a crashed container different from self-healing a dead Pod? When does an app fail while the ReplicaSet does nothing?</strong><br>
  <em>Model answer:</em> When a container crashes inside an existing Pod, kubelet restarts the container locally on the same node — keeping the Pod's name and IP while incrementing <code>RESTARTS</code>. When a Pod is deleted or its node fails, the ReplicaSet creates a brand-new Pod with a new suffix and new IP, possibly on another node. If the process deadlocks without exiting, the Pod stays <code>Running</code> and ReplicaSet does nothing until a liveness probe detects the hang.<br>
  <em>Follow-up "why":</em> "Looking at <code>kubectl get pods</code>, how can you tell immediately whether a service suffered container crashes vs Pod recreations?" (Answer: container crashes show a high <code>RESTARTS</code> count on an older Pod; Pod recreations show a very young <code>AGE</code>, <code>RESTARTS 0</code>, and a new random suffix.)<br>
  <em>Common mistake:</em> assuming ReplicaSet restarts crashed processes inside containers.</li>

  <li><strong>[1–2 years] What happens if you change a label on a running Pod owned by a Deployment? Why would an engineer do that on purpose?</strong><br>
  <em>Model answer:</em> The Pod no longer matches the ReplicaSet's selector, so the ReplicaSet releases it (detaches ownership) and immediately creates a replacement Pod to restore the desired replica count. Meanwhile, any Service using that label stops sending traffic to the relabeled Pod, letting you inspect logs, open a shell, or capture a heap snapshot safely without causing downtime.<br>
  <em>Follow-up "why":</em> "Now flip it: what happens if you export a running Pod's YAML, delete <code>ownerReferences</code>, forget to remove <code>pod-template-hash</code>, and apply it?" (Answer: the ReplicaSet adopts it because it matches the full selector, sees <code>4 &gt; 3</code>, and deletes one of the 4 Pods according to its scale-down ranking — usually the newest or unready one, not guaranteed to be the copied Pod itself.)<br>
  <em>Common mistake:</em> thinking changing a label deletes the Pod, assuming the adopted copy itself is always the one deleted, or forgetting to clean up the isolated Pod afterward.</li>

  <li><strong>[3+ years / SRE] Why do teams remove <code>spec.replicas</code> from Deployment manifests when using HPA with GitOps, and does <code>replicas: 3</code> guarantee high availability?</strong><br>
  <em>Model answer:</em> Keeping <code>spec.replicas</code> in Git conflicts with HPA: every time GitOps reconciles, it resets the HPA-scaled replica count back to the static Git value. Second, <code>replicas: 3</code> does <em>not</em> guarantee high availability if all 3 Pods land on a single worker node or a single availability zone — true HA requires multi-node/multi-AZ scheduling (topology spread constraints — rules instructing the scheduler to distribute Pods evenly across nodes or zones) plus a <code>PodDisruptionBudget</code>.<br>
  <em>Follow-up "why":</em> "What happens if someone accidentally commits <code>replicas: 0</code> or deletes a Deployment in Git under auto-sync?" (Answer: GitOps faithfully mirrors Git and brings the service down — hence PR reviews, branch protection, and progressive delivery safeguards.)<br>
  <em>Common mistake:</em> equating "more replicas" with "zero downtime" without checking node spread, probes, or stateful dependencies.</li>

  <li><strong>[1–2 years / Node.js] When a Deployment scales down or replaces an Express API Pod, what happens to in-flight HTTP requests — and what must your Node.js code do?</strong><br>
  <em>Model answer:</em> When Kubernetes terminates a Pod, <code>kubelet</code> sends <code>SIGTERM</code> to the container and waits up to <code>terminationGracePeriodSeconds</code> (default <code>30</code> seconds) before forcefully killing it with <code>SIGKILL</code> (exit code <code>137</code>). Your Express app must catch <code>SIGTERM</code> (<code>process.on('SIGTERM', ...)</code>), call <code>server.close()</code> so it stops accepting new connections while finishing in-flight requests, close database pools cleanly, and then exit <code>0</code> (covered in depth in <strong>Lesson 6.4 — Disruption budgets and graceful shutdown</strong>, <code>k8s-6-4-pdb</code>).<br>
  <em>Follow-up "why":</em> "Why do users still occasionally see brief 502 errors during shutdown even when your app catches <code>SIGTERM</code>?" (Answer: removing the Pod IP from Service endpoints happens asynchronously across nodes in parallel with sending <code>SIGTERM</code>, so a short pre-shutdown drain window such as a <code>preStop</code> hook is often needed.)<br>
  <em>Common mistake:</em> ignoring <code>SIGTERM</code> (causing requests to abort on <code>SIGKILL</code> after 30 seconds) or running <code>npm start</code> as PID 1 without forwarding signals properly.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Scenario:</strong> You are preparing the backend API deployment manifest for your team's LabFlow project and want to verify selector rules and self-healing behavior before pushing to Git.</p>
  <ol>
    <li>Open <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code> and change <code>spec.replicas</code> from <code>3</code> to <code>4</code>. Run <code>node chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code> and observe how the ReplicaSet distributes 4 Pods across <code>kind-worker-1</code> and <code>kind-worker-2</code>, then recovers when <code>kind-worker-2</code> fails.</li>
    <li>Open <code>chay/k8s-2-1-deployment/bad-selector-mismatch.yaml</code>, fix the missing label under <code>spec.template.metadata.labels</code>, and re-run <code>node chay/k8s-2-1-deployment/03-validate-selector.mjs</code> until both files pass validation.</li>
    <li>Run <code>node chay/k8s-2-1-deployment/01-gen-manifest.mjs</code> and compare its generated YAML with <code>labflow-api-deploy.yaml</code>: list 3 things you cleaned up or added for production readability.</li>
    <li>(On your kind cluster from Lesson 0.1) Apply <code>labflow-api-deploy.yaml</code>, delete one Pod, confirm a new Pod with a new IP replaces it, isolate one Pod with <code>kubectl label</code>, and clean up all resources afterward.</li>
  </ol>
  <p><strong>Done when:</strong> <code>03-validate-selector.mjs</code> prints <code>OK</code> for your fixed manifest, <code>02-reconcile-sim.mjs</code> starts with 4 replicas and reconciles back to 4 after every disruption, and (if using kind) <code>kubectl -n labflow-dev get deploy,rs,pods</code> shows <code>READY 4/4</code> before cleanup.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Deployment</span><span class="v">Declarative workload controller that manages ReplicaSets to maintain desired Pod count and orchestrate updates/rollbacks.</span></div>
  <div class="kv"><span class="k">ReplicaSet</span><span class="v">Controller beneath a Deployment whose sole job is keeping a stable count of identical Pods matching its label selector.</span></div>
  <div class="kv"><span class="k">Reconciliation loop</span><span class="v">Continuous control loop that compares desired state in etcd with actual cluster state and takes action to close the gap.</span></div>
  <div class="kv"><span class="k">Self-healing</span><span class="v">Automatic creation of replacement Pods when existing Pods are deleted, evicted, or lost with a failed worker node.</span></div>
  <div class="kv"><span class="k">Label selector</span><span class="v">Key-value filter (<code>spec.selector.matchLabels</code>) identifying which Pods belong to a ReplicaSet or Deployment; immutable on <code>apps/v1</code>.</span></div>
  <div class="kv"><span class="k">ownerReferences</span><span class="v">Metadata link from a child object (Pod or ReplicaSet) to its controlling parent, enabling cascading deletion and ownership tracking.</span></div>
  <div class="kv"><span class="k">pod-template-hash</span><span class="v">Hash label automatically added by a Deployment to its ReplicaSet selector and Pod template so different revisions never collide.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Never run standalone ("naked") Pods for production services: wrap them in a <strong>Deployment</strong> so a <strong>ReplicaSet</strong> keeps the desired number of copies alive automatically.</li>
  <li>Know the difference between local container restart (<code>kubelet</code> restarts the process inside the <em>same</em> Pod, same IP, <code>RESTARTS</code> climbs) and Pod replacement (ReplicaSet creates a <em>new</em> Pod with a new suffix and new IP, potentially on another node).</li>
  <li>Deployment, ReplicaSet, and Pods connect through <strong>label selectors</strong> (immutable in <code>apps/v1</code>, must match <code>template.metadata.labels</code>), <strong><code>pod-template-hash</code></strong>, and <strong><code>ownerReferences</code></strong>.</li>
  <li>Changing a Pod's label detaches it from its ReplicaSet and Service so you can debug it live without downtime; conversely, an unowned Pod matching a ReplicaSet's full selector gets adopted, causing the ReplicaSet to delete one excess Pod (often the newest or unready one, not guaranteed to be the newly created copy).</li>
  <li>A Deployment alone does not save hung processes (needs probes, Lesson 6.1), bad images (needs rolling updates + readiness + pre-push checks), or stateful databases (needs StatefulSet, Lesson 5.2).</li>
  <li>For a single VPS like cuongthai.com, Docker Compose with <code>restart: unless-stopped</code> already handles single-host restarts; Kubernetes Deployments shine when you span multiple nodes or operate many services via GitOps.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Deployments</span><span class="lc-sub">Official specification for Deployment manifests, selectors, scaling, revisionHistoryLimit, and controller behavior.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Clarifies container restartPolicy, Pod phases, and why kubelet restarts differ from ReplicaSet Pod replacement.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Architecture</span><span class="lc-sub">Reference for how kube-apiserver, etcd, kube-controller-manager, kube-scheduler, and kubelet coordinate reconciliation.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Curated catalogue of real production Kubernetes outages — including label-mismatch and controller incidents.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.1 · Deployment và ReplicaSet</span>
<h2>Đừng bao giờ chạy Pod trần trên production — hãy để Deployment giữ đủ số bản sao</h2>
<p class="lead">Ở Chương 1 bạn đã biết chạy một Pod đơn lẻ và gắn nhãn (label) cho nó. Nhưng một Pod đứng một mình rất mong manh: hễ bị xoá hay máy chủ (worker node) chứa nó gặp sự cố là Pod biến mất vĩnh viễn. <strong>Deployment</strong> (bản triển khai) bọc ngoài <strong>ReplicaSet</strong> (bộ quản lý bản sao) để Kubernetes liên tục đối chiếu số bản sao mong muốn với thực tế và tự dựng lại Pod thay thế — sang cả node khác mà không cần con người thức dậy gõ lệnh.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Bài 15.4</a> và <a href="/courses/docker/learn?lessonSlug=dk-11-1-restart">Docker — Bài 11.1</a>: cách cờ <code>restart: unless-stopped</code> của Docker tự bật lại container chết trên một máy, và bảng đối chiếu sơ bộ giữa <code>deploy.replicas</code> trong Compose với Deployment của Kubernetes. Bài này đi sâu vào kiến trúc ba tầng (Deployment → ReplicaSet → Pod), từng bước trong vòng điều hoà (reconciliation loop), vai trò của <code>pod-template-hash</code> và <code>ownerReferences</code>, kỹ thuật cô lập Pod bằng nhãn cùng bẫy nhận nuôi (adoption), và khi nào một VPS chạy Compose vẫn là lựa chọn đúng.</p></div>

<h3>1. Vì sao không chạy Pod trần — và liên tưởng đời thường</h3>
<p>Hãy hình dung bạn quản lý một chuỗi quán ăn. Một <strong>Pod</strong> giống như một tổ bếp (đầu bếp và phụ bếp dùng chung một gian bếp — như bạn đã học ở <strong>Bài 1.1</strong>, <code>k8s-1-1-pod</code>). Nếu bạn chỉ thuê đúng một tổ bếp mà không có quản lý ca, hôm nào tổ bếp đó xin nghỉ ốm — hoặc chi nhánh mất điện — thì bếp tắt lửa và khách bỏ đi luôn.</p>
<p>Kubernetes giải quyết việc này bằng hai tầng quản lý đặt phía trên Pod:</p>
<ul>
  <li><strong>ReplicaSet (bộ quản lý bản sao — quản lý ca trực):</strong> đi vòng quanh bếp liên tục với duy nhất một nhiệm vụ — bảo đảm <em>lúc nào cũng có</em> đúng <code>N</code> tổ bếp mang đúng thẻ nhãn quy định. Thiếu một tổ? Gọi ngay tổ mới vào thay. Dư một tổ? Cho bớt tổ thừa về.</li>
  <li><strong>Deployment (bản triển khai — hợp đồng vận hành của chuỗi):</strong> đứng trên ReplicaSet. Bạn ký với Deployment một bản khai báo: "luôn giữ 3 bản <code>labflow-api</code> đang chạy". Hôm nay nó sai một ReplicaSet giữ đúng 3 Pod; sang <strong>Bài 2.2 — Cập nhật dần và quay lui</strong> (<code>k8s-2-2-rollout</code>), khi bạn đổi ảnh container (container image), Deployment sẽ tạo một ReplicaSet <em>mới</em> và chuyển dần từng Pod từ cũ sang mới mà không làm sập dịch vụ.</li>
</ul>
<p>Có một ranh giới cực kỳ quan trọng mà hầu như ai mới học cũng hay nhầm: <strong>khởi động lại container KHÔNG phải là dựng lại Pod mới</strong>.</p>
<ul>
  <li>Nếu tiến trình Node.js bên trong Pod bị sập (ví dụ lỗi chưa bắt ngoại lệ hoặc bị hệ điều hành giết hết RAM — OOMKilled), <strong>kubelet</strong> trên <em>chính worker node đó</em> sẽ tự bật lại container theo chính sách <code>restartPolicy</code> của Pod (mặc định là <code>Always</code>). Lúc này Pod giữ nguyên <strong>tên cũ, IP cũ, nằm trên node cũ</strong>, chỉ có cột <code>RESTARTS</code> tăng lên.</li>
  <li>Nếu bản thân đối tượng Pod bị xoá (<code>kubectl delete pod</code>), bị đuổi khỏi node (evicted), hoặc cả worker node chết mất kết nối, thì kubelet không thể bật lại thứ không còn tồn tại trên node khoẻ. Khi một Pod bị xoá, <strong>ReplicaSet controller</strong> (bộ điều khiển ReplicaSet) thấy <code>thực tế &lt; mong muốn</code> gần như tức thì và tạo ra một <strong>Pod MỚI hoàn toàn</strong> — hậu tố tên mới, địa chỉ IP mới, và có thể được xếp sang một worker node khoẻ mạnh khác. Riêng khi cả worker node bị sập, việc dựng bù <strong>không</strong> diễn ra ngay: node controller chờ mất nhịp tim trước khi đánh dấu node <code>NotReady</code>, rồi Pod chỉ bị đuổi sau khi hết thời gian chịu lỗi mặc định (<code>tolerationSeconds</code> của taint <code>not-ready</code>/<code>unreachable</code>), thường mất vài phút; trong lúc đó Pod vẫn hiện trên node chết và ReplicaSet vẫn đếm nó cho tới khi bị đuổi.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Container chết bên trong một Pod còn sống</div><div class="lz-nsub">Do <strong>kubelet</strong> trên cùng node xử lý cục bộ (<code>restartPolicy: Always</code>). Giữ nguyên tên Pod, nguyên IP Pod, cột <code>RESTARTS</code> tăng. ReplicaSet không làm gì vì Pod vẫn còn đó.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod bị xoá hoặc worker node sập (sau khi đuổi Pod)</div><div class="lz-nsub">Do <strong>ReplicaSet controller</strong> ở control plane xử lý: nó tạo Pod mới tinh (hậu tố tên mới, IP mới) để bộ lập lịch (scheduler) đặt sang một node còn sống. Xoá Pod thì dựng bù ngay; còn khi cả worker node sập thì phải chờ <strong>vài phút</strong> (node bị đánh dấu <code>NotReady</code> rồi hết thời gian chịu lỗi mặc định mới đuổi Pod khỏi node hỏng).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Tiến trình treo cứng (deadlock) nhưng vẫn Running</div><div class="lz-nsub">Cả kubelet lẫn ReplicaSet đều KHÔNG can thiệp theo mặc định vì tiến trình chưa thoát. Cần đặt probe kiểm tra sức khoẻ (xem <strong>Bài 6.1 — Probe liveness, readiness và startup</strong>, <code>k8s-6-1-probe</code>).</div></div></div>
</div>

<h3>2. Kiến trúc ba tầng: Deployment → ReplicaSet → Pod</h3>
<p>Đi làm thực tế, bạn gần như không bao giờ tự viết manifest <code>kind: ReplicaSet</code>. Bạn viết <code>kind: Deployment</code>, rồi Kubernetes tự dựng và nối ba tầng với nhau bằng hai cơ chế: <strong>label selector</strong> (bộ chọn theo nhãn, đã học ở <strong>Bài 1.4 — Label, selector và namespace</strong>, <code>k8s-1-4-label</code>) và <strong><code>ownerReferences</code></strong> (tham chiếu chủ sở hữu — siêu dữ liệu ghi trên đối tượng con trỏ ngược lên đối tượng cha quản lý nó).</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Deployment</span><span class="lz-v">Khai báo số bản sao mong muốn (<code>spec.replicas</code>) và khuôn Pod (<code>spec.template</code>). Deployment controller tự tạo/điều chỉnh ReplicaSet, tự gắn <code>pod-template-hash</code> vào selector + template của từng ReplicaSet, và giữ lại tối đa <code>revisionHistoryLimit</code> (mặc định 10) ReplicaSet cũ để phục vụ quay lui.</span></div>
  <div class="lz-layer"><span class="lz-k">ReplicaSet</span><span class="lz-v">Thuộc quyền sở hữu của Deployment (<code>ownerReferences</code> trỏ lên Deployment). Chính Deployment controller gắn nhãn <code>pod-template-hash</code> (mã băm khuôn Pod) vào selector + template của ReplicaSet này để nó chỉ đếm đúng các Pod thuộc phiên bản khuôn đó.</span></div>
  <div class="lz-layer"><span class="lz-k">Các Pod (×N)</span><span class="lz-v">Thuộc quyền sở hữu của ReplicaSet. Tên có dạng <code>&lt;tên-deployment&gt;-&lt;pod-template-hash&gt;-&lt;5-ký-tự-ngẫu-nhiên&gt;</code>, ví dụ <code>labflow-api-d621711ac9-ggn6w</code>. Mỗi Pod có một địa chỉ IP tạm riêng.</span></div>
</div>

<p>Vì sao Kubernetes cần <code>ownerReferences</code> bên cạnh nhãn (label)? Có hai lý do thực tế:</p>
<ol>
  <li><strong>Dọn rác dây chuyền (cascading garbage collection):</strong> khi bạn chạy <code>kubectl delete deployment labflow-api</code>, Kubernetes lần theo <code>ownerReferences</code> từ trên xuống để tự dọn sạch ReplicaSet và toàn bộ Pod con mà không để lại rác (trừ khi bạn chủ động truyền <code>--cascade=orphan</code>, xem Mục 7).</li>
  <li><strong>Phân định chủ sở hữu rõ ràng:</strong> mỗi Pod tại một thời điểm chỉ có tối đa một controller làm chủ (<code>ownerReferences[].controller=true</code>). Pod đã có controller sở hữu sẽ không bị controller khác giành lấy dù selector có khớp; controller chỉ nhận nuôi (adopt) các Pod <em>vô chủ</em> khớp selector của nó — đây chính là cơ chế của Kịch bản 5 bên dưới.</li>
</ol>
<p>Và vì sao hằng ngày ta <strong>KHÔNG</strong> viết <code>kind: ReplicaSet</code> trực tiếp? Bởi vì ReplicaSet chỉ quan tâm đúng một chuyện là <em>số lượng</em> Pod khớp nhãn. Nếu bạn sửa trường ảnh <code>spec.template.spec.containers[0].image</code> trong một ReplicaSet độc lập, <strong>toàn bộ Pod đang chạy KHÔNG hề đổi sang ảnh mới</strong> — bạn phải tự xoá tay từng Pod một để nó dựng lại theo khuôn mới. Deployment ra đời để gánh đúng phần đó: mỗi khi <code>spec.template</code> thay đổi, Deployment tạo một ReplicaSet mới mang mã băm mới và dịch chuyển dần số bản sao sang — cơ chế cập nhật cuốn chiếu này bạn sẽ thực hành kỹ ở <strong>Bài 2.2</strong> (<code>k8s-2-2-rollout</code>).</p>

<h3>3. Bạn đang ở đâu trong cụm: bên trong vòng điều hoà</h3>
<p>Hãy gắn kiến thức này vào đúng sơ đồ kiến trúc cụm đã học ở <strong>Bài 0.2 — Kiến trúc cụm trong một hình</strong> (<code>k8s-0-2-kien-truc</code>). Khi bạn <code>kubectl apply</code> một Deployment — hoặc khi một Pod bất ngờ biến mất — không có một tiến trình toàn năng duy nhất nào làm hết mọi việc. Năm thành phần phối hợp với nhau hoàn toàn qua <strong>kube-apiserver</strong> và kho trạng thái <strong>etcd</strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">API server + etcd</span><span class="lz-d"><code>kubectl apply</code> gửi YAML Deployment lên <strong>kube-apiserver</strong>; API server kiểm hợp lệ rồi lưu trạng thái mong muốn (<code>replicas: 3</code>) vào <strong>etcd</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Deployment controller</span><span class="lz-d">Chạy trong <strong>kube-controller-manager</strong>: thấy Deployment mới, băm <code>spec.template</code> thành <code>pod-template-hash</code> rồi tạo một ReplicaSet đặt <code>replicas: 3</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">ReplicaSet controller</span><span class="lz-d">Cũng nằm trong <strong>kube-controller-manager</strong>: đếm Pod khớp selector (<code>actual = 0</code>), tính <code>desired - actual = +3</code>, gọi API server tạo 3 đối tượng Pod (lúc này trạng thái <code>Pending</code>, chưa có node).</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kube-scheduler</span><span class="lz-d">Theo dõi các Pod chưa có node, lọc các worker node khoẻ, chấm điểm phân bổ rồi ghi tên node vào <code>spec.nodeName</code> qua API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">kubelet + runtime</span><span class="lz-d"><strong>kubelet</strong> trên từng worker node thấy Pod được gán cho mình, gọi container runtime (<code>containerd</code>) kéo ảnh, bật container và báo <code>Running</code> ngược về API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Vòng lặp liên tục</span><span class="lz-d">Khi một Pod bị xoá — hoặc bị đuổi sau khi worker node hỏng ở trạng thái <code>NotReady</code> suốt vài phút — API server báo cho ReplicaSet controller và các bước 3–5 tự chạy lại tới khi <code>thực tế === mong muốn</code>.</span></div>
</div>

<p>Hãy để ý một hệ quả rất tự nhiên: vì mỗi lần Pod được dựng lại là nó mang một <strong>địa chỉ IP hoàn toàn mới</strong>, frontend hay dịch vụ khác không thể gán cứng IP của Pod. Đó chính là lý do Chương 3 (<strong>Bài 3.1 — Các loại Service</strong>, <code>k8s-3-1-service</code>) đưa ra <strong>Service</strong> — một IP ảo và tên DNS cố định đứng chắn trước bất kỳ Pod nào đang khớp nhãn.</p>

<h3>4. Giải phẫu manifest Deployment (sinh thật bằng kubectl client)</h3>
<p>Như đã quen ở <strong>Bài 1.3 — Đọc và viết manifest</strong> (<code>k8s-1-3-yaml</code>), đi làm không ai ngồi gõ thuộc lòng YAML từ trang trắng. Ta dùng chính <code>kubectl create deployment … --dry-run=client -o yaml</code> để sinh khung manifest <code>apps/v1</code> hợp lệ ngay trên máy (chạy thật ở máy soạn bằng <code>kubectl v1.34.1</code>, không cần cụm), rồi đọc lại bằng <code>js-yaml</code> để kiểm tra cấu trúc:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-2-1-deployment/01-gen-manifest.mjs</span>
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const rawYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27', '--replicas=3', '--port=3000',
    '--dry-run=client', '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
);

console.log(rawYaml.trim());
const doc = yaml.load(rawYaml);
console.log('---');
console.log(
  &#96;[js-yaml check] &#36;{doc.apiVersion} &#36;{doc.kind}/&#36;{doc.metadata.name} | replicas=&#36;{doc.spec.replicas} | selector=&#36;{JSON.stringify(doc.spec.selector.matchLabels)}&#96;
);</code></pre>

<div class="out">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
  strategy: {}
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        ports:
        - containerPort: 3000
        resources: {}
status: {}
---
[js-yaml check] apps/v1 Deployment/labflow-api | replicas=3 | selector={"app":"labflow-api"}</div>

<p>Từ khung vừa sinh, ta dọn các trường rỗng thừa (<code>strategy: {}</code>, <code>resources: {}</code>, <code>status: {}</code>), gắn namespace của dự án xuyên suốt <strong>LabFlow</strong> (<code>labflow-dev</code>), ghim thẻ ảnh cụ thể (<code>nginx:1.27</code> — tuyệt đối tránh <code>latest</code>), và thêm nhãn tầng ứng dụng. Đây là tệp manifest hoàn chỉnh lưu tại <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-1-deployment/labflow-api-deploy.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
spec:
  replicas: 3
  revisionHistoryLimit: 10
  selector:
    matchLabels:
      app: labflow-api
      tier: backend
  template:
    metadata:
      labels:
        app: labflow-api
        tier: backend
        version: "1.0"
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 3000</code></pre>

<p><strong>Lưu ý về ảnh <code>nginx:1.27</code> và <code>containerPort: 3000</code>:</strong> <code>nginx:1.27</code> ở đây chỉ là ảnh giữ chỗ gọn nhẹ để thực hành vòng điều hoà — bản thân <code>nginx</code> mặc định lắng nghe ở cổng <code>80</code>, không phải <code>3000</code>. Trong Kubernetes, <code>containerPort</code> chỉ mang tính khai báo/tài liệu hoá cổng dự kiến của ứng dụng Node.js <code>labflow-api</code>, không làm <code>nginx</code> đổi cổng lắng nghe. Sang các bài sau (như <strong>Bài 3.1</strong>, <code>k8s-3-1-service</code>, khi nối Service đặt <code>targetPort</code>), hãy thay bằng ảnh API Node.js thật lắng nghe cổng <code>3000</code> hoặc đổi cả <code>containerPort</code> lẫn <code>targetPort</code> sang <code>80</code> nếu bạn vẫn test bằng <code>nginx:1.27</code>.</p>

<table>
  <thead>
    <tr><th>Trường YAML</th><th>Ý nghĩa và quy tắc bắt buộc (theo tài liệu Deployment chính thức)</th></tr>
  </thead>
  <tbody>
    <tr><td><code>apiVersion: apps/v1</code></td><td>Nhóm API ổn định dành cho Deployment, ReplicaSet và StatefulSet.</td></tr>
    <tr><td><code>spec.replicas</code></td><td>Số Pod mong muốn. Nếu bỏ trống, mặc định là <code>1</code>. Đặt về <code>0</code> để tạm dừng toàn bộ Pod mà không xoá Deployment.</td></tr>
    <tr><td><code>spec.selector.matchLabels</code></td><td>Bộ lọc nhãn để Deployment biết ReplicaSet và Pod nào thuộc quyền mình. <strong>Bắt buộc và bất biến (immutable)</strong> trên <code>apps/v1</code> — đã tạo rồi thì không sửa trực tiếp được.</td></tr>
    <tr><td><code>spec.template</code></td><td>Khuôn đúc Pod. <code>template.metadata.labels</code> <strong>PHẢI chứa đầy đủ mọi cặp khoá–giá trị</strong> nằm trong <code>selector.matchLabels</code> (được phép có thêm nhãn phụ như <code>version: "1.0"</code>).</td></tr>
    <tr><td><code>spec.revisionHistoryLimit</code></td><td>Số ReplicaSet cũ được giữ lại để quay lui. Mặc định là <code>10</code> (sẽ thực hành ở <strong>Bài 2.2</strong>, <code>k8s-2-2-rollout</code>).</td></tr>
  </tbody>
</table>

<p>Ta kiểm chứng ngay hai quy tắc cứng của <code>selector</code> bằng chương trình Node dùng <code>js-yaml</code> đọc tệp đúng <code>labflow-api-deploy.yaml</code> và tệp cố tình viết thiếu nhãn <code>bad-selector-mismatch.yaml</code> (thiếu <code>tier: backend</code> trong khuôn Pod):</p>

<pre><code class="language-bash">node chay/k8s-2-1-deployment/03-validate-selector.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm quy tắc selector theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

[Kiểm tệp labflow-api-deploy.yaml] Deployment/labflow-api
  OK: selector khớp template.metadata.labels.

[Kiểm tệp bad-selector-mismatch.yaml] Deployment/labflow-api-broken
  LỖI: selector yêu cầu tier=backend nhưng spec.template.metadata.labels có tier=&lt;thiếu&gt;

[Kiểm cập nhật đổi spec.selector trên Deployment đang chạy]
  TỪ CHỐI (field is immutable): spec.selector đổi từ {"app":"labflow-api","tier":"backend"} sang {"app":"labflow-api","tier":"api-v2"}</div>

<p>Quy tắc bất biến ở dòng cuối làm rất nhiều người mới bất ngờ lúc đi làm: nếu thật sự cần đổi <code>spec.selector</code> của một Deployment đang chạy, <code>kubectl apply</code> sẽ báo lỗi <code>field is immutable</code> và từ chối. Cách duy nhất là xoá và tạo lại Deployment mới (hoặc dựng song song một Deployment mới rồi chuyển Service sang để tránh downtime).</p>

<h3>5. Nhìn tận mắt vòng điều hoà chạy thật (mô phỏng Node đọc chính YAML của bài)</h3>
<p>Trước khi gõ lệnh lên cụm kind, ta hãy xem chậm từng quyết định của Deployment Controller và ReplicaSet Controller. Chương trình <code>chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code> dùng <code>js-yaml</code> đọc <strong>chính tệp <code>labflow-api-deploy.yaml</code> ở trên</strong> và mô phỏng 6 tình huống vận hành thực tế đúng quy tắc tài liệu Kubernetes.</p>
<p><strong>Phạm vi trung thực của mô phỏng:</strong> giữ đúng toán học của vòng reconcile Deployment → ReplicaSet → Pod, dải IP <code>/24</code> riêng cho từng node giống <code>kind</code> (<code>10.244.1.x</code> cho <code>kind-worker-1</code>, <code>10.244.2.x</code> cho <code>kind-worker-2</code>), cơ chế Deployment controller gắn <code>pod-template-hash</code> vào selector của ReplicaSet và nhãn Pod, tách chủ/nhận nuôi theo <code>ownerReferences</code>, tự dựng lại và scale tăng/giảm. Mô phỏng <strong>bỏ qua</strong> <code>etcd</code> thật, mạng CNI thật, quá trình kéo ảnh containerd và ràng buộc CPU/RAM của scheduler; đồng thời đơn giản hoá thứ tự chọn xoá Pod thừa (chỉ ưu tiên Pod mới nhất theo <code>createdAtTick</code>) và tua nhanh qua độ trễ vài phút trước khi đuổi Pod ở Kịch bản 3.</p>

<pre><code class="language-bash">node chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code></pre>

<p><strong>Phần A — Khởi tạo lần đầu, xoá một Pod và mất cả một worker node sau khi đuổi Pod (Kịch bản 1–3):</strong></p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Đọc manifest: apps/v1 Deployment/labflow-api (namespace: labflow-dev, replicas: 3)
Phạm vi mô phỏng: vòng reconcile Deployment/ReplicaSet, label selector (+ pod-template-hash), ownerReferences, tự dựng lại &amp; nhận nuôi; KHÔNG có etcd, mạng CNI hay containerd thật. Lưu ý: thứ tự chọn xoá Pod thừa được đơn giản hoá (chọn Pod mới nhất theo createdAtTick) và Kịch bản 3 tua nhanh qua độ trễ vài phút trước khi đuổi Pod khỏi node hỏng.

=== Kịch bản 1: Apply Deployment lần đầu (replicas: 3) ===
  [Trạng thái] desired=3, actual_matching=0 -&gt; lệch=+3
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-ggn6w (node=kind-worker-1, ip=10.244.1.11) — lý do: thiếu bản sao (0/3)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-qb46w (node=kind-worker-2, ip=10.244.2.11) — lý do: thiếu bản sao (1/3)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-26g7w (node=kind-worker-1, ip=10.244.1.12) — lý do: thiếu bản sao (2/3)
…
[Sự kiện] Xoá Pod labflow-api-d621711ac9-ggn6w (IP cũ 10.244.1.11) khỏi cụm.
=== Kịch bản 2: Tự dựng lại sau khi 1 Pod chết ===
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-c2t7w (node=kind-worker-1, ip=10.244.1.13) — lý do: thiếu bản sao (2/3)
…
[Sự kiện] Node kind-worker-2 mất kết nối (NotReady); sau vài phút hết thời gian chịu lỗi mặc định (tolerationSeconds của taint not-ready/unreachable), 1 Pod trên node đó bị đuổi (evicted): labflow-api-d621711ac9-qb46w.
=== Kịch bản 3: Dựng bù Pod sang node còn sống (sau khi node hỏng bị đuổi Pod) ===
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-mv97w (node=kind-worker-1, ip=10.244.1.14) — lý do: thiếu bản sao (2/3)</div>

<p>Hãy soi kỹ tên Pod và IP trong kết quả trên: mọi Pod đều mang tiền tố <code>labflow-api-d621711ac9-</code> (tên Deployment + mã băm khuôn), nhận hậu tố 5 ký tự mới và một IP mới trong dải <code>/24</code> riêng của node đặt nó (<code>10.244.1.11</code> → <code>10.244.1.13</code> → <code>10.244.1.14</code> trên <code>kind-worker-1</code>; <code>10.244.2.11</code> trên <code>kind-worker-2</code>). Ở Kịch bản 3, sau khi <code>kind-worker-2</code> sập và Pod trên đó bị đuổi, Pod thay thế được xếp sang <code>kind-worker-1</code>. Trên một VPS chạy Docker Compose, mất máy chủ là mất trọn toàn bộ container; khả năng tự chữa lành xuyên nhiều node này là một trong những lý do lớn nhất để doanh nghiệp dùng cụm.</p>

<p><strong>Lưu ý rất quan trọng về độ trễ khi node sập (Kịch bản 3):</strong> khác với lệnh <code>kubectl delete pod</code> (dựng bù chỉ sau vài giây), ngoài đời thật khi cả một worker node mất nguồn hay đứt mạng, Kubernetes <em>không</em> dựng bù Pod ngay lập tức. Trước tiên node controller phải chờ mất nhịp tim một lúc rồi mới đánh dấu node là <code>NotReady</code>; tiếp theo, mỗi Pod mặc định mang các toleration có thời hạn <code>tolerationSeconds</code> cho taint <code>node.kubernetes.io/not-ready</code> và <code>node.kubernetes.io/unreachable</code>, nên phải sau <strong>vài phút</strong> Pod mới bị đuổi (evicted). Trong suốt khoảng chờ đó, Pod vẫn nằm trên node chết (hiện <code>Running</code> hoặc <code>Unknown</code>) và ReplicaSet vẫn tính nó vào đủ số <code>desired</code> nên chưa tạo Pod mới. Mô phỏng ở trên đã tua nhanh thẳng tới thời điểm sau khi đuổi Pod.</p>

<p><strong>Phần B — Kỹ thuật cô lập Pod bằng đổi nhãn, bẫy nhận nuôi (adoption) và scale (Kịch bản 4–6):</strong></p>

<div class="out">[Sự kiện] Dev đổi nhãn Pod labflow-api-d621711ac9-26g7w: app=labflow-api -&gt; app=labflow-debug để soi lỗi riêng.
=== Kịch bản 4: Cô lập Pod bằng cách đổi nhãn (isolation) ===
  [ReplicaSet Controller] ! TÁCH CHỦ (release) Pod labflow-api-d621711ac9-26g7w vì nhãn không còn khớp rs.selector
  [Trạng thái] desired=3, actual_matching=2 -&gt; lệch=+1
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-wqn8w (node=kind-worker-2, ip=10.244.2.12) — lý do: thiếu bản sao (2/3)
  Danh sách Pod hiện tại trong namespace labflow-dev:
    - labflow-api-d621711ac9-26g7w   | Running | kind-worker-1 | 10.244.1.12 | owner=&lt;none (tự do)&gt; | labels=app=labflow-debug,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-c2t7w   | Running | kind-worker-1 | 10.244.1.13 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-mv97w   | Running | kind-worker-1 | 10.244.1.14 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9
    - labflow-api-d621711ac9-wqn8w   | Running | kind-worker-2 | 10.244.2.12 | owner=ReplicaSet/labflow-api-d621711ac9 | labels=app=labflow-api,tier=backend,version=1.0,pod-template-hash=d621711ac9

[Sự kiện] Dev xuất YAML từ một Pod đang chạy, xoá ownerReferences nhưng QUÊN xoá pod-template-hash=d621711ac9 rồi apply thành Pod trần labflow-api-debug-copy.
=== Kịch bản 5: Bẫy nhận nuôi (adoption) và xoá Pod thừa ===
  [ReplicaSet Controller] ~ NHẬN NUÔI (adopt) Pod labflow-api-debug-copy vì khớp đủ rs.selector (kể cả pod-template-hash=d621711ac9)
  [Trạng thái] desired=3, actual_matching=4 -&gt; lệch=-1
  [ReplicaSet Controller] - XOÁ Pod labflow-api-debug-copy (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
…
=== Kịch bản 6a: Tăng số bản sao lên 5 (scale up) ===
  [Deployment Controller] Cập nhật ReplicaSet/labflow-api-d621711ac9: desired 3 -&gt; 5
  [Trạng thái] desired=5, actual_matching=3 -&gt; lệch=+2
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-8l48w (node=kind-worker-2, ip=10.244.2.14) — lý do: thiếu bản sao (3/5)
  [ReplicaSet Controller] + TẠO Pod labflow-api-d621711ac9-jhh9w (node=kind-worker-2, ip=10.244.2.15) — lý do: thiếu bản sao (4/5)
…
=== Kịch bản 6b: Giảm số bản sao xuống 2 (scale down) ===
  [Deployment Controller] Cập nhật ReplicaSet/labflow-api-d621711ac9: desired 5 -&gt; 2
  [Trạng thái] desired=2, actual_matching=5 -&gt; lệch=-3
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-jhh9w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-8l48w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)
  [ReplicaSet Controller] - XOÁ Pod labflow-api-d621711ac9-wqn8w (node=kind-worker-2) — lý do: thừa bản sao (mô phỏng đơn giản hoá: chọn Pod mới nhất)</div>

<p>Đọc kỹ Kịch bản 4, Kịch bản 5 và Kịch bản 6b — cả ba đều là bài học thực chiến cực đắt giá:</p>
<ul>
  <li><strong>Kịch bản 4 (Mẹo cô lập Pod lỗi khi đi làm):</strong> giả sử 1 trong 3 Pod <code>labflow-api</code> bỗng phình RAM hoặc treo kết nối. Nếu bạn chạy <code>kubectl delete pod</code> ngay, toàn bộ hiện trường để điều tra sẽ bay mất. Thay vào đó, bạn đổi nhãn nó thành <code>app=labflow-debug</code>. Ngay lập tức: (1) Service chọn <code>app=labflow-api</code> (Service là địa chỉ ổn định phân tải lưu lượng tới các Pod theo nhãn, sẽ học ở <strong>Bài 3.1</strong>, <code>k8s-3-1-service</code>) ngừng đổ request khách vào Pod ốm đó, (2) ReplicaSet tách chủ và dựng bù một Pod khoẻ thứ 3 để không sụt tải, còn (3) Pod ốm vẫn sống yên để bạn <code>kubectl logs</code>, <code>kubectl exec</code> hay chụp heap snapshot (bản chụp trạng thái bộ nhớ RAM của tiến trình Node.js tại một thời điểm để tìm chỗ rò rỉ bộ nhớ — nhớ tự tay xoá Pod cô lập đó sau khi điều tra xong!).</li>
  <li><strong>Kịch bản 5 (Bẫy copy YAML Pod rồi apply):</strong> lập trình viên chạy <code>kubectl get pod &lt;tên&gt; -o yaml</code> để nhân bản một Pod ra debug, xoá <code>ownerReferences</code> đi nhưng <em>quên xoá nhãn <code>pod-template-hash</code></em>. Vì Pod mới vô chủ lại khớp trọn vẹn selector của ReplicaSet, ReplicaSet lập tức <strong>nhận nuôi (adopt)</strong> nó, đếm thấy dư <code>4 &gt; 3</code> và xoá <strong>một trong 4 Pod</strong> (thường là Pod mới nhất hoặc chưa Ready — <em>không bảo đảm</em> là chính Pod bạn vừa copy; thậm chí nó có thể xoá nhầm một Pod đang phục vụ bình thường!). Trong mô phỏng trên, Pod vừa copy tình cờ bị chọn xoá chỉ vì kịch bản đã đơn giản hoá thứ tự chọn về "xoá Pod mới nhất".</li>
  <li><strong>Thứ tự ưu tiên chọn Pod bị xoá khi scale down (Kịch bản 5 và 6b):</strong> khi số Pod vượt quá <code>desired</code>, ReplicaSet controller trong Kubernetes thật xếp hạng nạn nhân theo thứ tự: (1) Pod chưa gán node (<code>Pending</code>) bị xoá trước Pod đã gán node, (2) Pod chưa <code>Ready</code> bị xoá trước Pod đã <code>Ready</code>, (3) Pod có annotation <code>controller.kubernetes.io/pod-deletion-cost</code> thấp hơn bị xoá trước (số nguyên tuỳ chọn — mặc định <code>0</code> — giúp bạn định hướng Pod nào nên tắt trước), (4) ưu tiên xoá trên node đang gánh nhiều bản sao hơn, và (5) nếu ngang nhau thì chọn Pod ở trạng thái <code>Ready</code> ngắn hơn, có số lần restart nhiều hơn, hoặc mới tạo gần đây hơn.</li>
</ul>

<h3>6. Chuỗi lệnh tự tay chạy trên cụm kind của bạn</h3>
<p>Phần này cần cụm <code>kind</code> cục bộ bạn đã dựng ở <strong>Bài 0.1 — Một cụm cục bộ bằng kind</strong> (<code>k8s-0-1-cum-cuc-bo</code>). Mở terminal trong thư mục chứa <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code> và gõ lần lượt từng bước:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Tạo namespace, áp manifest Deployment và chờ Deployment sẵn sàng</span>
kubectl create namespace labflow-dev
kubectl apply -f chay/k8s-2-1-deployment/labflow-api-deploy.yaml
kubectl -n labflow-dev rollout status deploy/labflow-api

<span class="tok-comment"># 2. Nhìn cả ba tầng cùng lúc (Deployment, ReplicaSet, Pod + nhãn)</span>
kubectl -n labflow-dev get deploy,rs,pods --show-labels

<span class="tok-comment"># 3. Xoá thử một Pod (thay &lt;pod-name&gt; bằng tên Pod thật) và xem tự dựng lại</span>
kubectl -n labflow-dev delete pod &lt;pod-name&gt;
kubectl -n labflow-dev get pods -o wide

<span class="tok-comment"># 4. Xem sự kiện của ReplicaSet và kiểm tra ownerReferences trên Pod mới</span>
kubectl -n labflow-dev describe rs -l app=labflow-api
kubectl -n labflow-dev get pod &lt;new-pod-name&gt; -o jsonpath='{.metadata.ownerReferences[0].kind}/{.metadata.ownerReferences[0].name}'; echo

<span class="tok-comment"># 5. Tăng số bản sao lên 5, rồi đổi nhãn một Pod để cô lập</span>
kubectl -n labflow-dev scale deploy/labflow-api --replicas=5
kubectl -n labflow-dev label pod &lt;new-pod-name&gt; app=labflow-debug --overwrite
kubectl -n labflow-dev get pods --show-labels

<span class="tok-comment"># 6. Dọn sạch (nhớ xoá riêng Pod đã cô lập vì nó không còn thuộc Deployment!)</span>
kubectl -n labflow-dev delete pod -l app=labflow-debug
kubectl delete -f chay/k8s-2-1-deployment/labflow-api-deploy.yaml
kubectl delete namespace labflow-dev</code></pre>

<p>Để ý lệnh <code>kubectl rollout status deploy/labflow-api</code> ở bước 1: nó chặn và theo dõi cho tới khi toàn bộ bản sao đã cập nhật và sẵn sàng phục vụ (trong script CI/CD an toàn hơn hẳn việc đoán mò bằng <code>sleep</code>). Khi chạy bước 2, đây là cách đọc các cột trạng thái của <code>kubectl get deploy,rs</code>:</p>

<table>
  <thead>
    <tr><th>Tài nguyên</th><th>Ý nghĩa từng cột</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Deployment</strong> (<code>get deploy</code>)</td><td><code>READY</code> (vd <code>3/3</code>) = số Pod đã sẵn sàng nhận tải / tổng số mong muốn; <code>UP-TO-DATE</code> = số Pod đã tạo theo đúng phiên bản <code>spec.template</code> mới nhất; <code>AVAILABLE</code> = số Pod Ready đã sống ổn tối thiểu <code>minReadySeconds</code> và sẵn sàng phục vụ người dùng.</td></tr>
    <tr><td><strong>ReplicaSet</strong> (<code>get rs</code>)</td><td><code>DESIRED</code> = số bản sao mục tiêu mà Deployment yêu cầu; <code>CURRENT</code> = tổng số Pod hiện ReplicaSet này đang giữ (gồm cả Pod còn <code>Pending</code> hoặc đang khởi động); <code>READY</code> = số Pod vượt qua kiểm tra sẵn sàng và nhận được request.</td></tr>
  </tbody>
</table>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau bước 1, <code>rollout status</code> in <code>deployment "labflow-api" successfully rolled out</code>. Sau bước 2, <code>deployment.apps/labflow-api</code> hiện <code>READY 3/3</code>, <code>UP-TO-DATE 3</code>, <code>AVAILABLE 3</code>; một ReplicaSet tên <code>labflow-api-&lt;mã-băm&gt;</code> hiện <code>DESIRED 3 / CURRENT 3 / READY 3</code>; và ba Pod hiện <code>READY 1/1</code>, <code>STATUS Running</code>, mỗi Pod tự có thêm nhãn <code>pod-template-hash</code>. Sau bước 3, một Pod thay thế mọc lên chỉ sau vài giây với hậu tố 5 ký tự mới và IP mới, còn <code>kubectl describe rs</code> ghi sự kiện <code>SuccessfulCreate</code>. Sau bước 4, jsonpath in ra <code>ReplicaSet/labflow-api-&lt;mã-băm&gt;</code>. Sau bước 5, danh sách có tổng cộng 6 Pod (5 Pod mang <code>app=labflow-api</code> cộng 1 Pod cô lập mang <code>app=labflow-debug</code>). <strong>Đạt khi:</strong> <code>rollout status</code> báo thành công, bạn nhìn thấy đủ 3 tầng nối nhau qua <code>ownerReferences</code>, thấy Pod bị xoá tự mọc lại, và cô lập thành công 1 Pod mà số bản sao phục vụ không tụt dưới mức mong muốn.</p></div>

<h3>7. "Nếu… thì sao?" và những cái bẫy kinh điển</h3>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đặt trùng selector giữa hai Deployment và lệch cấu hình do <code>kubectl scale</code> tay.</strong> Hai lỗi này cực hay gặp từ đồ án nhóm SWP391 tới hệ thống công ty. Thứ nhất: khi copy-paste file YAML Deployment của dịch vụ A sang làm dịch vụ B trong cùng namespace mà quên đổi <code>spec.selector.matchLabels</code> (ví dụ cả hai cùng chọn <code>app: api</code>), hậu quả <em>chắc chắn xảy ra</em> là mọi Service chọn <code>app: api</code> sẽ trộn lẫn lưu lượng giữa hai ứng dụng hoàn toàn khác nhau. Về phía controller, dù mỗi ReplicaSet có <code>pod-template-hash</code> riêng và Pod đã có chủ sẽ không bị giành, tài liệu chính thức của Kubernetes vẫn cảnh báo hai Deployment đặt trùng/chồng lấn selector sẽ khiến controller hành xử "không dự đoán được" (unpredictable — chẳng hạn lúc nâng cấp, quay lui hoặc khi gặp Pod vô chủ). Thứ hai: lúc đông khách bạn vội gõ <code>kubectl scale deploy/labflow-api --replicas=5</code> thẳng lên cụm nhưng quên sửa Git — ngay lần CI deploy kế tiếp (hoặc vòng đồng bộ GitOps ở <strong>Bài 7.2</strong>, <code>k8s-7-2-gitops</code>), file YAML vẫn ghi <code>replicas: 3</code> sẽ ghi đè kéo tụt từ 5 xuống 3 ngay giữa giờ cao điểm! Luôn coi Git là nguồn sự thật, hoặc giao quyền co giãn cho bộ tự co giãn HPA (<strong>Bài 6.3</strong>, <code>k8s-6-3-hpa</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Deployment cứu được tiến trình treo cứng hoặc dùng Deployment cho cơ sở dữ liệu.</strong> Deployment chỉ bảo đảm <em>số lượng Pod phi trạng thái (stateless)</em>. (1) Nếu server Express của bạn dính vòng lặp vô tận hoặc treo pool kết nối CSDL mà tiến trình không tự thoát, Pod vẫn hiện <code>Running</code> và ReplicaSet sẽ không bao giờ thay nó — bạn bắt buộc phải gắn liveness/readiness probe (<strong>Bài 6.1</strong>, <code>k8s-6-1-probe</code>). (2) Nếu bạn gõ <code>kubectl delete rs &lt;tên-rs&gt;</code> với ý định tắt app, Deployment controller sẽ dựng lại ngay một ReplicaSet mới sau tích tắc — muốn dừng hẳn thì phải scale Deployment về <code>0</code> hoặc xoá Deployment. (3) Không bao giờ chạy PostgreSQL với <code>replicas: 3</code> trong một Deployment thường gắn chung ổ đĩa: các Pod của Deployment là những bản sao vô danh thay thế lẫn nhau, không có tên mạng cố định hay ổ đĩa riêng từng bản, nên nhiều bản cùng ghi vào một thư mục dữ liệu sẽ phá hỏng CSDL. Ứng dụng có trạng thái phải dùng <strong>StatefulSet</strong> (<strong>Bài 5.2</strong>, <code>k8s-5-2-statefulset</code>).</p></div>

<p><strong>Còn nếu muốn xoá đối tượng Deployment mà GIỮ LẠI các Pod đang chạy thì sao?</strong> Mặc định, cơ chế dọn rác dây chuyền (cascading GC) xoá luôn ReplicaSet và toàn bộ Pod con. Khi cần dựng lại đối tượng Deployment (ví dụ để sửa lại metadata) mà không muốn rớt traffic, bạn truyền thêm <code>--cascade=orphan</code> để chỉ gỡ vỏ Deployment và giữ nguyên ReplicaSet cùng các Pod bên dưới (nhớ gắn lại Deployment mới khớp nhãn hoặc dọn ReplicaSet mồ côi sau đó):</p>

<pre><code class="language-bash"><span class="tok-comment"># Xoá đối tượng Deployment nhưng giữ nguyên ReplicaSet và các Pod đang chạy</span>
kubectl -n labflow-dev delete deployment labflow-api --cascade=orphan</code></pre>

<h3>8. Đối chiếu thực tế với cuongthai.com — và khi nào KHÔNG cần Deployment</h3>
<div class="note-ct">
<p>Hãy đặt Deployment của Kubernetes cạnh chính các sự cố thật đã xảy ra trên <strong>cuongthai.com</strong> (kiến trúc hiện tại: Cloudflare → nginx → Docker Compose trên MỘT VPS 6 GB RAM):</p>
<ul>
  <li><strong>Sự cố 06/07/2026 — hai lượt deploy đua nhau tạo lại backend gây <code>Exited (137)</code> + container mồ côi:</strong> trên Kubernetes, trạng thái mong muốn nằm tập trung trong <code>etcd</code> với kiểm soát đồng thời lạc quan (optimistic concurrency) qua <code>resourceVersion</code> — mỗi bản ghi trong <code>etcd</code> mang một số phiên bản, nên lệnh ghi đè khi số phiên bản đã cũ sẽ bị từ chối — và chỉ một Deployment controller duy nhất điều phối theo tuần tự nên không sinh ra "container mồ côi" ngoài tầm kiểm soát như hai script SSH chạy chồng nhau. Tuy nhiên bạn vẫn cần chốt khoá ở CI/GitOps để hai pipeline không đẩy đè hai thẻ ảnh xung đột lên nhau (<strong>Bài 7.2</strong>, <code>k8s-7-2-gitops</code>).</li>
  <li><strong>Sự cố 18/08/2026 — dựng nhầm Dockerfile (Alpine/musl với engine Prisma bản glibc) làm API chết 502 khoảng bảy phút:</strong> riêng một mình Deployment CÓ chặn được vụ này không? <strong>Không.</strong> Nếu ảnh lỗi không khởi động nổi, Pod mới vẫn rơi vào vòng lặp khởi động lại <code>CrashLoopBackOff</code> (học cách gỡ ở <strong>Bài 9.1</strong>, <code>k8s-9-1-go-loi</code>). Điểm khác biệt của Kubernetes là <em>khi kết hợp</em> nhiều bản sao + cập nhật dần (<strong>Bài 2.2</strong>, <code>k8s-2-2-rollout</code>) + <code>readinessProbe</code> (<strong>Bài 6.1</strong>, <code>k8s-6-1-probe</code>), cụm thấy Pod mới không sẵn sàng thì dừng việc tắt các Pod cũ khoẻ mạnh — giữ web sống thay vì sập 502 suốt bảy phút. Dù vậy, bài học "kiểm ảnh chạy được trước khi đẩy" vẫn không bao giờ thừa.</li>
  <li><strong>Sự cố 03/07/2026 — schema CSDL đi sau ảnh backend mới gây lỗi 500:</strong> Deployment không hiểu gì về migration CSDL. Chạy migration an toàn trước khi bật bản mới cần một bước riêng như Kubernetes <strong>Job</strong> (<strong>Bài 2.4</strong>, <code>k8s-2-4-jobs</code>).</li>
</ul>
<p><strong>Khi nào KHÔNG cần Deployment của Kubernetes:</strong> với một VPS 6 GB RAM như cuongthai.com hiện nay, <code>restart: unless-stopped</code> trong Docker Compose đã đủ tự bật lại container backend khi tiến trình chết bất ngờ. Chạy 3 bản sao trên <em>cùng một VPS</em> thì lúc VPS mất nguồn hay đầy đĩa (như lần 18/08/2026 đĩa tụt còn 1,8 GB), cả 3 bản vẫn chết chung một lượt. Deployment chỉ thật sự đáng công vận hành khi bạn chạy trên <strong>nhiều worker node</strong> (mất một máy, Pod tự dạt sang máy còn sống) hoặc quản lý hàng chục dịch vụ cần chuẩn hoá cách rollout, co giãn và phân quyền.</p>
</div>

<h3>9. Góc kẻ xấu và bài học từ sự cố thật</h3>
<p><strong>Kẻ xấu làm gì nếu chiếm được quyền ghi Deployment?</strong> Nếu lộ kubeconfig hoặc một ServiceAccount bị cấp quá tay quyền <code>update/patch</code> trên tài nguyên <code>deployments</code>, hai kịch bản tấn công xảy ra ngay tức thì:</p>
<ul>
  <li><strong>Đánh sập dịch vụ nội bộ (DoS):</strong> sửa <code>spec.replicas: 0</code> trên các Deployment quan trọng — chính Kubernetes sẽ ngoan ngoãn tắt sạch toàn bộ Pod production của bạn.</li>
  <li><strong>Đào tiền ảo "bất tử" (cryptojacking persistence):</strong> kẻ xấu chèn thêm một container đào coin vào <code>spec.template</code> hoặc nhân <code>replicas</code> lên hàng trăm bản. Nếu người vận hành thiếu kinh nghiệm thấy Pod lạ bèn gõ <code>kubectl delete pod &lt;pod-lạ&gt;</code>, thì chính <strong>ReplicaSet controller sẽ bảo vệ mã độc và tự dựng lại Pod đào coin sau vài giây</strong>!</li>
</ul>
<p><strong>Cách phát hiện và phòng thủ:</strong> khi gặp Pod đáng ngờ, luôn lần ngược chuỗi <code>ownerReferences</code> (Pod → ReplicaSet → Deployment) để xử lý tận gốc; áp quyền tối thiểu bằng RBAC (<strong>Bài 8.1</strong>, <code>k8s-8-1-rbac</code>) để không ai có quyền sửa Deployment production tuỳ tiện; chặn ảnh từ nguồn lạ bằng chính sách kiểm soát nhận (admission — <strong>Bài 8.4</strong>, <code>k8s-8-4-chuoi-cung-ung</code>); và đặt <code>ResourceQuota</code> trên namespace (hạn mức tài nguyên cấp namespace để khoá trần tổng số Pod, CPU và RAM).</p>
<p><strong>Sự cố thật có nguồn — nhãn (label) là sợi dây sinh tử:</strong> ngày <strong>14/03/2023</strong>, sự cố <strong>Reddit "Pi-Day"</strong> (được ghi nhận trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>, bài gốc của đội kỹ thuật RedditEng) khiến Reddit sập nhiều giờ khi nâng cấp cụm Kubernetes từ 1.23 lên 1.24. Nguyên nhân châm ngòi là lệch nhãn: cấu hình route reflector của plugin mạng Calico chọn node bằng nhãn cũ <code>node-role.kubernetes.io/master</code>, trong khi 1.24 đã bỏ nhãn đó và thay bằng <code>node-role.kubernetes.io/control-plane</code>. Dù sự cố này xảy ra ở bộ chọn node thay vì Deployment, bài học rút ra hoàn toàn giống nhau cho mọi controller trong Kubernetes: ReplicaSet, Deployment, Service và plugin mạng đều "nhìn" cụm hoàn toàn qua việc khớp nhãn chính xác. Chỉ cần lệch một tên nhãn là controller lập tức bị mù. Bạn sẽ học kỹ hơn về cơ chế độ tin cậy quy mô lớn ở khoá <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a> và thuật toán đồng thuận bên dưới <code>etcd</code> ở khoá <a href="/courses/distributed-systems">Distributed Systems</a>.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Manifest nằm trong Git, được review như mã nguồn:</strong> mọi tệp Deployment YAML đều đi qua Pull Request. Các lệnh sửa trực tiếp như <code>kubectl edit deploy</code> hay <code>kubectl scale</code> trên production chỉ dùng lúc cứu hoả khẩn cấp và phải đồng bộ ngược về Git ngay sau đó.</li>
  <li><strong>Tách môi trường và đặt sàn số bản sao hợp lý:</strong> tách <code>dev</code>, <code>staging</code>, <code>prod</code> bằng namespace hoặc cụm riêng. Môi trường <code>dev</code> hay đặt <code>replicas: 1</code> cho đỡ tốn tài nguyên; <code>prod</code> tối thiểu <code>replicas: 2</code> (thường 3 trở lên), rải trên nhiều node/vùng sẵn sàng và đi kèm <code>PodDisruptionBudget</code> (<strong>Bài 6.4</strong>, <code>k8s-6-4-pdb</code>) để lúc bảo trì node không tắt sạch mọi bản sao cùng lúc.</li>
  <li><strong>Deploy qua CI/CD hoặc GitOps, phân quyền rõ theo vai:</strong> lập trình viên không <code>kubectl apply</code> tay từ laptop lên production; việc áp manifest do pipeline hoặc Argo CD (<strong>Bài 7.2</strong>, <code>k8s-7-2-gitops</code>) đảm nhận, còn dev thường chỉ có quyền đọc (<code>get</code>, <code>describe</code>, <code>logs</code>) trên production.</li>
  <li><strong>Bỏ hẳn <code>spec.replicas</code> khi dùng chung GitOps với HPA:</strong> nếu cụm chạy Horizontal Pod Autoscaler (<strong>Bài 6.3</strong>, <code>k8s-6-3-hpa</code>) tự co giãn từ 3 lên 20 Pod, mà file YAML trong Git vẫn ghim cứng <code>replicas: 3</code>, thì mỗi lần GitOps đồng bộ nó sẽ kéo tụt số Pod về 3 và "đánh nhau" liên tục với HPA. Các đội production bỏ trống <code>spec.replicas</code> trong manifest gốc hoặc cấu hình GitOps bỏ qua trường này.</li>
  <li><strong>Bắt <code>SIGTERM</code> trong app Node.js / Express để tắt êm (graceful shutdown):</strong> vì Deployment thường xuyên xoá, giảm bản sao và thay Pod, cách app đóng cửa rất quan trọng. Khi Pod bị xoá hoặc thay, <code>kubelet</code> gửi tín hiệu <code>SIGTERM</code> trước rồi chờ hết <code>terminationGracePeriodSeconds</code> (mặc định <code>30</code> giây) mới ép giết bằng <code>SIGKILL</code> (mã thoát <code>137</code>). App Express cần đăng ký <code>process.on('SIGTERM', ...)</code> để ngừng nhận kết nối mới, xử lý nốt các request đang dở và đóng pool CSDL gọn gàng — bạn sẽ cài đặt chi tiết cùng PDB ở <strong>Bài 6.4 — Ngân sách gián đoạn và tắt êm</strong> (<code>k8s-6-4-pdb</code>).</li>
  <li><strong>Lên lịch nâng cấp cụm và theo dõi chi phí theo namespace:</strong> mỗi bản minor Kubernetes chỉ được hỗ trợ vá lỗi khoảng 1 năm (tính tới tháng 12/2026 chỉ còn 1.35, 1.36, 1.37 được hỗ trợ; bản 1.34 như trên máy soạn đã hết hạn hỗ trợ), nên đội hạ tầng luôn có lịch nâng cấp định kỳ và theo dõi chi phí CPU/RAM do tổng số replica tiêu thụ theo từng namespace.</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Pod, ReplicaSet và Deployment khác nhau thế nào? Vì sao ta tạo Deployment chứ không tạo trực tiếp Pod hay ReplicaSet?</strong><br>
  <em>Câu trả lời mẫu:</em> Pod là đơn vị nhỏ nhất chạy một hoặc vài container dùng chung mạng/volume và có vòng đời ngắn (chết là mất). ReplicaSet giữ đúng số lượng Pod khớp nhãn (tự dựng lại và tăng/giảm số bản). Deployment đứng trên ReplicaSet để bổ sung quản lý phiên bản khuôn Pod, cập nhật dần (rolling update) và quay lui (rollback) bằng cách tạo ReplicaSet mới cho mỗi bản cập nhật.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Hãy kể từng bước chuyện gì xảy ra trong control plane khi bạn gõ <code>kubectl delete pod</code> lên một Pod thuộc Deployment?" (Trả lời: API server xoá Pod trong etcd → ReplicaSet controller trong kube-controller-manager thấy <code>actual &lt; desired</code> → tạo đối tượng Pod mới → kube-scheduler chọn node → kubelet trên node đó kéo ảnh và chạy container.)<br>
  <em>Lỗi hay gặp:</em> nói "Deployment trực tiếp tạo và quản lý Pod" mà quên hẳn tầng ReplicaSet ở giữa.</li>

  <li><strong>[Fresher / 1–2 năm] Việc kubelet khởi động lại container chết khác gì với việc ReplicaSet tự dựng lại Pod? Khi nào app hỏng mà ReplicaSet không hề động tay?</strong><br>
  <em>Câu trả lời mẫu:</em> Khi container bên trong Pod còn sống bị crash, kubelet trên chính node đó khởi động lại container tại chỗ — giữ nguyên tên Pod, IP cũ và tăng cột <code>RESTARTS</code>. Khi Pod bị xoá hoặc node chứa nó sập, ReplicaSet tạo Pod mới hoàn toàn (hậu tố tên mới, IP mới, có thể sang node khác). Nếu app bị treo (deadlock) mà tiến trình không thoát, Pod vẫn <code>Running</code> nên ReplicaSet không can thiệp — cần gắn liveness probe.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nhìn bảng <code>kubectl get pods</code>, làm sao bạn phân biệt ngay dịch vụ vừa bị crash container tại chỗ hay vừa bị dựng lại Pod mới?" (Trả lời: crash tại chỗ thì <code>AGE</code> cũ, <code>RESTARTS</code> tăng cao; dựng lại Pod mới thì hậu tố tên khác, <code>AGE</code> mới vài giây và <code>RESTARTS</code> bằng 0.)<br>
  <em>Lỗi hay gặp:</em> tưởng ReplicaSet là thứ khởi động lại tiến trình bị crash bên trong container.</li>

  <li><strong>[1–2 năm] Điều gì xảy ra nếu bạn đổi nhãn (label) của một Pod đang thuộc Deployment? Kỹ thuật này giúp ích gì ngoài đời thật?</strong><br>
  <em>Câu trả lời mẫu:</em> Pod đó không còn khớp selector của ReplicaSet nữa, nên ReplicaSet tách chủ (release) và dựng ngay một Pod thay thế để giữ đủ số bản sao. Đồng thời Service đang chọn nhãn cũ cũng ngừng đẩy khách vào Pod đó, giúp kỹ sư giữ nguyên hiện trường để xem log, <code>exec</code> vào kiểm tra hoặc chụp heap snapshot mà không gây gián đoạn người dùng.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Còn ngược lại: nếu bạn xuất YAML một Pod đang chạy, xoá <code>ownerReferences</code> nhưng quên xoá nhãn <code>pod-template-hash</code> rồi apply thì sao?" (Trả lời: ReplicaSet nhận nuôi Pod đó vì khớp trọn bộ selector, đếm thấy <code>4 &gt; 3</code> và xoá một trong 4 Pod theo thứ tự ưu tiên scale-down — thường là Pod mới nhất hoặc chưa Ready, không bảo đảm là chính Pod vừa copy.)<br>
  <em>Lỗi hay gặp:</em> tưởng đổi nhãn là Pod bị xoá luôn, tưởng Pod vừa copy chắc chắn bị xoá, hoặc quên xoá tay Pod cô lập sau khi debug xong làm rò rỉ tài nguyên.</li>

  <li><strong>[3+ năm / SRE] Vì sao nhiều đội ngũ xoá hẳn trường <code>spec.replicas</code> khỏi file Deployment trên Git khi dùng chung HPA và GitOps? Và đặt <code>replicas: 3</code> đã bảo đảm tính sẵn sàng cao (High Availability) chưa?</strong><br>
  <em>Câu trả lời mẫu:</em> Nếu giữ <code>spec.replicas</code> trong Git khi HPA đang tự co giãn, mỗi lượt đồng bộ của GitOps sẽ ghi đè kéo số bản sao về con số tĩnh trong Git, gây xung đột liên tục. Thứ hai, <code>replicas: 3</code> <em>chưa</em> bảo đảm sẵn sàng cao nếu cả 3 Pod rơi cùng vào một worker node hay một vùng sẵn sàng (AZ) duy nhất — muốn HA thật sự phải rải Pod đa node/đa AZ (topology spread — quy tắc yêu cầu scheduler phân tán đều các Pod sang nhiều node hoặc nhiều vùng sẵn sàng) kết hợp <code>PodDisruptionBudget</code>.<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Nếu ai đó lỡ tay commit <code>replicas: 0</code> lên nhánh production có bật auto-sync GitOps thì sao?" (Trả lời: GitOps đồng bộ trung thực và tắt sạch dịch vụ — nên cần review PR chặt, khoá nhánh và chính sách chặn thay đổi nguy hiểm.)<br>
  <em>Lỗi hay gặp:</em> đánh đồng "nhiều replica" với "không bao giờ sập" mà bỏ qua phân bổ node, probe và điểm nghẽn CSDL phía sau.</li>

  <li><strong>[1–2 năm / Node.js] Khi Deployment giảm số bản sao hoặc thay một Pod chạy Express API, chuyện gì xảy ra với các HTTP request đang xử lý dở — và mã Node.js của bạn cần làm gì?</strong><br>
  <em>Câu trả lời mẫu:</em> Khi Kubernetes xoá một Pod, <code>kubelet</code> gửi tín hiệu <code>SIGTERM</code> vào container trước và chờ tối đa <code>terminationGracePeriodSeconds</code> (mặc định <code>30</code> giây) rồi mới ép giết bằng <code>SIGKILL</code> (mã thoát <code>137</code>). App Express cần bắt <code>SIGTERM</code> (<code>process.on('SIGTERM', ...)</code>), gọi <code>server.close()</code> để ngừng nhận kết nối mới trong khi xử lý nốt request đang dở, đóng pool CSDL rồi mới thoát với mã <code>0</code> (học kỹ ở <strong>Bài 6.4 — Ngân sách gián đoạn và tắt êm</strong>, <code>k8s-6-4-pdb</code>).<br>
  <em>Câu hỏi đào sâu "vì sao":</em> "Vì sao người dùng đôi khi vẫn gặp vài lỗi 502 ngắn khi tắt Pod dù app đã bắt <code>SIGTERM</code>?" (Trả lời: việc gỡ IP của Pod khỏi danh sách endpoint của Service chạy bất đồng bộ song song với việc gửi <code>SIGTERM</code>, nên thực tế thường cần thêm một khoảng chờ ngắn như hook <code>preStop</code>.)<br>
  <em>Lỗi hay gặp:</em> không bắt <code>SIGTERM</code> (khiến request đang dở bị cắt ngang lúc <code>SIGKILL</code> sau 30 giây) hoặc chạy <code>npm start</code> làm PID 1 nên tín hiệu không được truyền đúng tới tiến trình Node.js.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tình huống:</strong> Bạn đang chuẩn bị tệp manifest triển khai backend API cho dự án <strong>LabFlow</strong> của nhóm và muốn kiểm chắc quy tắc selector lẫn hành vi tự dựng lại trước khi tạo Pull Request.</p>
  <ol>
    <li>Mở tệp <code>chay/k8s-2-1-deployment/labflow-api-deploy.yaml</code> và đổi <code>spec.replicas</code> từ <code>3</code> thành <code>4</code>. Chạy lại <code>node chay/k8s-2-1-deployment/02-reconcile-sim.mjs</code> và quan sát cách ReplicaSet rải 4 Pod lên <code>kind-worker-1</code>, <code>kind-worker-2</code> rồi tự bù về đủ 4 khi <code>kind-worker-2</code> sập.</li>
    <li>Mở tệp <code>chay/k8s-2-1-deployment/bad-selector-mismatch.yaml</code>, bổ sung nhãn bị thiếu trong <code>spec.template.metadata.labels</code>, rồi chạy lại <code>node chay/k8s-2-1-deployment/03-validate-selector.mjs</code> cho tới khi cả hai tệp đều báo hợp lệ.</li>
    <li>Chạy <code>node chay/k8s-2-1-deployment/01-gen-manifest.mjs</code> và so sánh YAML do <code>kubectl</code> tự sinh với tệp <code>labflow-api-deploy.yaml</code>: liệt kê 3 điểm bạn đã dọn hoặc thêm để tệp sẵn sàng đưa vào Git.</li>
    <li>(Trên cụm <code>kind</code> dựng ở Bài 0.1) Apply tệp <code>labflow-api-deploy.yaml</code>, xoá thử 1 Pod và xác nhận Pod mới mang IP mới tự mọc lên, thử cô lập 1 Pod bằng <code>kubectl label</code>, rồi dọn sạch toàn bộ tài nguyên sau khi xong.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>03-validate-selector.mjs</code> in <code>OK</code> cho tệp đã sửa, <code>02-reconcile-sim.mjs</code> khởi tạo đủ 4 bản sao và tự hồi về đúng 4 sau mỗi sự cố, và (nếu chạy trên kind) <code>kubectl -n labflow-dev get deploy,rs,pods</code> hiện <code>READY 4/4</code> trước khi dọn cụm.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Deployment (bản triển khai)</span><span class="v">Bộ điều khiển khai báo đứng trên ReplicaSet để giữ đúng số lượng Pod và điều phối cập nhật/quay lui.</span></div>
  <div class="kv"><span class="k">ReplicaSet (bộ quản lý bản sao)</span><span class="v">Đối tượng bên dưới Deployment có nhiệm vụ duy nhất là duy trì đủ số Pod giống nhau khớp bộ chọn nhãn.</span></div>
  <div class="kv"><span class="k">Reconciliation loop (vòng điều hoà)</span><span class="v">Vòng lặp liên tục so sánh trạng thái mong muốn trong etcd với trạng thái thực tế của cụm rồi hành động để xoá độ lệch.</span></div>
  <div class="kv"><span class="k">Self-healing (tự chữa lành / tự dựng lại)</span><span class="v">Khả năng tự động tạo Pod thay thế khi Pod cũ bị xoá, bị đuổi hoặc mất cùng worker node hỏng.</span></div>
  <div class="kv"><span class="k">Label selector (bộ chọn nhãn)</span><span class="v">Điều kiện lọc <code>spec.selector.matchLabels</code> xác định Pod nào thuộc quyền quản lý của ReplicaSet/Deployment; bất biến trên <code>apps/v1</code>.</span></div>
  <div class="kv"><span class="k">ownerReferences (tham chiếu chủ sở hữu)</span><span class="v">Liên kết siêu dữ liệu từ đối tượng con (Pod, ReplicaSet) trỏ về đối tượng cha, giúp dọn rác dây chuyền và định rõ chủ quản.</span></div>
  <div class="kv"><span class="k">pod-template-hash (mã băm khuôn Pod)</span><span class="v">Nhãn mã băm do Deployment tự gắn vào selector của ReplicaSet và khuôn Pod để các phiên bản khác nhau không giẫm chân nhau.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Không bao giờ chạy Pod trần cho dịch vụ production: luôn bọc trong <strong>Deployment</strong> để <strong>ReplicaSet</strong> giữ đúng số bản sao mong muốn một cách tự động.</li>
  <li>Phân biệt rõ khởi động lại container tại chỗ (<code>kubelet</code> bật lại tiến trình trong <em>cùng</em> Pod, nguyên IP, tăng <code>RESTARTS</code>) với tự dựng lại Pod (ReplicaSet tạo Pod <em>mới</em>, hậu tố mới, IP mới, có thể sang node khác).</li>
  <li>Ba tầng Deployment → ReplicaSet → Pod gắn kết với nhau bằng <strong>label selector</strong> (bất biến ở <code>apps/v1</code>, phải khớp <code>template.metadata.labels</code>), <strong><code>pod-template-hash</code></strong> và <strong><code>ownerReferences</code></strong>.</li>
  <li>Đổi nhãn một Pod đang chạy sẽ tách nó khỏi ReplicaSet và Service để bạn debug an toàn không downtime; ngược lại, Pod vô chủ mang đủ bộ nhãn khớp selector của ReplicaSet sẽ bị nhận nuôi, khiến ReplicaSet xoá bớt một trong các Pod đang thừa (thường là Pod mới nhất hoặc chưa Ready, không bảo đảm là chính Pod vừa tạo).</li>
  <li>Riêng Deployment không cứu được tiến trình treo cứng (cần probe — Bài 6.1), không tự chữa ảnh bị lỗi build (cần rolling update + readiness + chốt kiểm ảnh), và không dùng cho CSDL có trạng thái (cần StatefulSet — Bài 5.2).</li>
  <li>Trên một VPS duy nhất như cuongthai.com, Docker Compose với <code>restart: unless-stopped</code> đã đủ xử lý crash trên một máy; Deployment phát huy hết sức mạnh khi cụm có nhiều worker node hoặc nhiều dịch vụ vận hành qua GitOps.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Deployments</span><span class="lc-sub">Đặc tả chính thức về manifest Deployment, selector, scale, revisionHistoryLimit và hành vi controller.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Pod Lifecycle</span><span class="lc-sub">Giải thích rõ restartPolicy của container, các pha của Pod và khác biệt giữa restart tại chỗ với dựng lại Pod mới.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu Kubernetes — Cluster Architecture</span><span class="lc-sub">Tài liệu gốc về cách kube-apiserver, etcd, kube-controller-manager, kube-scheduler và kubelet phối hợp vòng điều hoà.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục các sự cố Kubernetes thực tế tại doanh nghiệp — gồm cả những vụ sập cụm vì lệch nhãn và controller.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.2 — Rolling updates and rollbacks|||2.2 — Cập nhật dần và quay lui",
      slug: "k8s-2-2-rollout",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính maxSurge/maxUnavailable ra số Pod, xem từng bước một lượt rollout, hiểu vì sao bản hỏng làm rollout kẹt, và quay lui đúng cách bằng rollout history/undo.",
      content: `${SL('k8s-02-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.2 · Rolling updates and rollbacks</span>
<h2>Change versions by replacing Pods a few at a time, and keep the way back open</h2>
<p class="lead">Lesson 2.1 kept LabFlow at the right number of replicas. This lesson answers the next question: <strong>how do you move to a new version without users seeing errors, and how do you go back if it is broken?</strong> By the end you can turn <code>maxSurge</code>/<code>maxUnavailable</code> into Pod counts, read a stuck rollout, and roll back correctly.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>: you have seen <code>kubectl rollout undo</code> run once, and you know that rolling back code is fast while rolling back a database schema is not, so migrations must be backward compatible. This lesson does not repeat that. We go inside: how the controller computes each step, when it gets stuck, and how revisions are numbered.</p></div>

<h3>1. You swap by hand; Kubernetes swaps by contract</h3>
<p>Picture a restaurant with <strong>4 kitchen teams</strong> moving to a new recipe. The reckless way: send all 4 home, bring in 4 new ones, and let customers wait. The smart way: call in <strong>1 extra new team</strong>, wait until it can really cook, then send 1 old team home, and repeat. If the new team fails, you stop, and the 4 old teams are still serving.</p>
<p>A <strong>rolling update</strong> is the second way. Two numbers set the pace:</p>
<div class="kv-grid">
<div class="kv"><span class="k">maxSurge</span><span class="v">How many Pods may exist <em>above</em> <code>replicas</code> during the update.</span></div>
<div class="kv"><span class="k">maxUnavailable</span><span class="v">How many Pods may be missing below <code>replicas</code> during the update.</span></div>
<div class="kv"><span class="k">available</span><span class="v">A Pod that has stayed Ready for at least <code>minReadySeconds</code>.</span></div>
<div class="kv"><span class="k">revision</span><span class="v">Each distinct Pod template is one ReplicaSet carrying a revision number.</span></div>
</div>
<p>On cuongthai.com today (Cloudflare → nginx → Docker Compose on one VPS), the swap is a hand-run script: pull the image, recreate the container, then smoke-test (call a few critical routes). A Deployment moves two jobs into the cluster: replacing Pods gradually, and halting when the new version does not come up. The smoke test remains your job.</p>

<h3>2. What actually triggers a rollout?</h3>
<p>The rule from the official docs: a rollout happens <strong>if and only if <code>spec.template</code></strong> (the Pod template) changes, for example the image, an environment variable or a template label. Changing <code>replicas</code> is only scaling: no rollout, no new revision.</p>
<p>We have three versions of <code>labflow-api</code>: v1, v2, and one with a deliberately mistyped image tag. This is the full v2. The other two differ from it in exactly two lines, <code>image</code> and <code>kubernetes.io/change-cause</code>: v1 has <code>image: nginx:1.27</code> and <code>"v1: nginx 1.27"</code>; v3 (<code>labflow-api-v3-hong.yaml</code>) has <code>image: nginx:1.28-khong-ton-tai</code> and <code>"v3: the anh go nham"</code>. To run anything yourself, first set up the files from the section <strong>📦 Lesson files</strong> near the end.</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-2-rollout/labflow-api-v2.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
  annotations:
    kubernetes.io/change-cause: "v2: nginx 1.28"
spec:
  replicas: 4
  revisionHistoryLimit: 10
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
      tier: backend
  template:
    metadata:
      labels:
        app: labflow-api
        tier: backend
    spec:
      containers:
        - name: api
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p>Four things are new compared with lesson 2.1:</p>
<ul>
<li><code>strategy</code>: the replacement pace.</li>
<li><code>minReadySeconds</code> and <code>progressDeadlineSeconds</code>: two clocks, explained in sections 5 and 6.</li>
<li><code>readinessProbe</code>: every 5 seconds the kubelet calls <code>GET /</code>; only a successful answer makes the Pod Ready. Details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">lesson 6.1</a>.</li>
<li><code>containerPort: 80</code>: the placeholder <code>nginx</code> image listens on port 80, so this lesson declares 80 and the probe can reach it.</li>
</ul>
<p>The annotation <code>kubernetes.io/change-cause</code> is the description shown in rollout history. The old <code>--record</code> flag is deprecated.</p>
<p>The program below reads the lesson's own YAML files, then asks the <code>kubectl</code> client to change the image <em>in the local file</em> (<code>--local</code>, no cluster needed). This part really ran on the authoring machine; the program prints Vietnamese messages:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/01-manifest.mjs</code></pre>
<div class="out">labflow-ns.yaml            Namespace/labflow-dev
labflow-api-v1.yaml        Deployment/labflow-api  image=nginx:1.27
labflow-api-v2.yaml        Deployment/labflow-api  image=nginx:1.28
labflow-api-v3-hong.yaml   Deployment/labflow-api  image=nginx:1.28-khong-ton-tai

spec.template v1 -&gt; v2 có đổi? CÓ =&gt; sinh một lượt rollout
chỉ đổi replicas 4 -&gt; 6, spec.template có đổi? KHÔNG =&gt; không rollout, không có revision mới

$ kubectl set image -f labflow-api-v1.yaml api=nginx:1.28 --local -o yaml | (lọc dòng image)
      - image: nginx:1.28</div>

<h3>3. Turning maxSurge and maxUnavailable into Pod counts</h3>
<p>Both accept an <strong>integer</strong> or a <strong>percentage of replicas</strong>. Both default to <strong>25%</strong>. Fractions are rounded in opposite directions:</p>
<ul>
<li><code>maxSurge</code> rounds <strong>up</strong> (generous when adding).</li>
<li><code>maxUnavailable</code> rounds <strong>down</strong> (strict about going missing).</li>
<li>They cannot both be 0: if you may neither add nor remove, nothing can be replaced.</li>
</ul>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

Mặc định maxSurge=25%, maxUnavailable=25%:
replicas | surge | unavailable | tối đa tổng Pod | tối thiểu Pod phục vụ được
       1 |     1 |           0 |               2 | 1
       2 |     1 |           0 |               3 | 2
       3 |     1 |           0 |               4 | 3
       4 |     1 |           1 |               5 | 3
       5 |     2 |           1 |               7 | 4
      10 |     3 |           2 |              13 | 8

labflow-api-v2.yaml: replicas=4 maxSurge=1 maxUnavailable=0
  =&gt; tối đa 5 Pod, ít nhất 4 Pod phục vụ được

Hai ca đặc biệt:
  replicas=3 surge=0 unavailable=25% =&gt; surge=0, unavailable=1  (làm tròn ra 0 và 0, controller nâng unavailable lên 1)
  replicas=4 surge=0 unavailable=0 =&gt; TỪ CHỐI: maxSurge và maxUnavailable không được cùng bằng 0</div>
<p>Look at the <code>replicas = 3</code> row (columns: replicas, surge, unavailable, maximum total Pods, minimum serving Pods): 25% of 3 is 0.75. Surge rounds up to 1, unavailable rounds down to 0. So the default for 3 replicas is "add first, remove after". With <code>surge=0</code> and <code>25%</code> of 3 both resolve to 0: the controller code (<code>ResolveFenceposts</code>) raises unavailable to 1 so it does not freeze.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — "maxUnavailable: 0 guarantees no downtime".</strong> The number only counts Pods Kubernetes <em>believes</em> are ready. Without a readinessProbe a container counts as Ready as soon as it runs, even while the app is still connecting to its database. Avoid it: always pair <code>maxUnavailable: 0</code> with a readinessProbe that checks what the app really needs, and shut down gracefully on SIGTERM (the "please stop" signal, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>).</p></div>

<h3>4. Watching one update step by step</h3>
<p>The controller runs a very simple loop over and over, using these calculations:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scale up the new ReplicaSet</span><span class="lz-d">While there is room under <code>replicas + maxSurge</code>, create new Pods, never more than <code>replicas</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Wait for new Pods</span><span class="lz-d">Ready, then held for <code>minReadySeconds</code>, before counting as available.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Scale down the old ReplicaSet</span><span class="lz-d">Only while available Pods stay at or above <code>replicas − maxUnavailable</code>. Sick old Pods are removed first.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Repeat until complete</span><span class="lz-d">Complete when every Pod is new and available and no old Pod remains.</span></div>
</div>
<p>The simulation <code>03-rollout-sim.mjs</code> copies those calculations (<code>NewRSNewReplicas</code> and <code>reconcileOldReplicaSets</code> from the release-1.35 source) and reads <strong>the lesson's own <code>labflow-api-v2.yaml</code></strong>. It <em>ignores</em> scheduling, image pulls, terminating Pods and networking. Seconds are assumptions, not measurements. Table columns: time, old ReplicaSet (available), new ReplicaSet (Ready / available), Pods able to answer:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/03-rollout-sim.mjs</code></pre>
<p>In the table, <code>sẵn sàng</code> means <strong>available</strong> (Ready for at least <code>minReadySeconds</code>). The column <code>đang trả lời được</code> ("able to answer") counts every Ready Pod, including Pods not yet available. The same applies to the later tables of this kind.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Running</span><span class="lz-v">The container runs, the probe has not passed yet. Not counted in either column.</span></div>
<div class="lz-layer"><span class="lz-k">Ready</span><span class="lz-v">The probe passed, the Pod can answer. Counted in "able to answer", not yet in "available".</span></div>
<div class="lz-layer"><span class="lz-k">available</span><span class="lz-v">Stayed Ready for <code>minReadySeconds</code> (10 s here). Counted in both; only now may the controller rely on it to remove an old Pod.</span></div>
</div>
<p>Example, the line at second 5: the old ReplicaSet is <code>4 (4)</code>, the new one is <code>1 (1 / 0)</code>. So 4 + 1 = <strong>5 Pods can answer</strong>, but only 4 + 0 = <strong>4 are available</strong>.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.
replicas=4 maxSurge=1 maxUnavailable=0 minReadySeconds=10

  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     5 | 4 (4)            | 1 (1 / 0)                 | 5
    15 | 3 (3)            | 2 (1 / 1)                 | 4
    20 | 3 (3)            | 2 (2 / 1)                 | 5
    30 | 2 (2)            | 3 (2 / 2)                 | 4
    35 | 2 (2)            | 3 (3 / 2)                 | 5
    45 | 1 (1)            | 4 (3 / 3)                 | 4
    50 | 1 (1)            | 4 (4 / 3)                 | 5
    60 | 0 (0)            | 4 (4 / 4)                 | 4

Xong ở giây 60. Tổng Pod cao nhất: 5. Số Pod sẵn sàng (available) thấp nhất: 4.

So năm cách cấu hình (cùng replicas, cùng thời gian khởi động):
cấu hình                       | tổng Pod cao nhất | sẵn sàng thấp nhất | xong ở giây
surge=1, unavailable=0         |                 5 |                  4 | 60
surge=0, unavailable=1         |                 4 |                  3 | 60
mặc định 25% / 25%             |                 5 |                  3 | 30
surge=100%, unavailable=0      |                 8 |                  4 | 15
strategy Recreate              |                 4 |                  0 | 15</div>
<p>Read the second-5 line: the new Pod is Ready but not yet available (its 10 seconds are still counting), so no old Pod is touched. Only at second 15 does one old Pod go. The final comparison (configuration, peak total Pods, lowest available, finish time) shows the trade-offs:</p>
<table>
<thead><tr><th>Configuration</th><th>You gain</th><th>You pay</th></tr></thead>
<tbody>
<tr><td>surge=1, unavailable=0</td><td>Serving capacity never drops</td><td>Room for 1 extra Pod, slower</td></tr>
<tr><td>surge=0, unavailable=1</td><td>No extra resources</td><td>1 Pod short for the whole update</td></tr>
<tr><td>surge=100%, unavailable=0</td><td>Fast, capacity never drops</td><td>Double resources; two versions serve at once</td></tr>
<tr><td>Recreate (delete all, then create)</td><td>Two versions never run together</td><td>A dead gap, available drops to 0</td></tr>
</tbody>
</table>
<p>An important consequence: with RollingUpdate, <strong>v1 and v2 both receive requests</strong> during the whole update. Their APIs and schema must coexist. If they cannot (for instance only one instance may write to a volume), use <code>strategy.type: Recreate</code> and accept the interruption. Shifting traffic by percentage, or all at once, is canary and blue-green in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a>.</p>
<p>Change the pace without editing the file:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/03-rollout-sim.mjs --surge=0 --unavailable=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.
replicas=4 maxSurge=0 maxUnavailable=1 minReadySeconds=10

  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 3 (3)            | 1 (0 / 0)                 | 3
     5 | 3 (3)            | 1 (1 / 0)                 | 4
    15 | 2 (2)            | 2 (1 / 1)                 | 3
    20 | 2 (2)            | 2 (2 / 1)                 | 4
    30 | 1 (1)            | 3 (2 / 2)                 | 3
    35 | 1 (1)            | 3 (3 / 2)                 | 4
    45 | 0 (0)            | 4 (3 / 3)                 | 3
    50 | 0 (0)            | 4 (4 / 3)                 | 4
    60 | 0 (0)            | 4 (4 / 4)                 | 4

Xong ở giây 60. Tổng Pod cao nhất: 4. Số Pod sẵn sàng (available) thấp nhất: 3.</div>

<h3>5. Readiness and minReadySeconds: the real brake</h3>
<p>To see why waiting for readiness matters you do not need Kubernetes. The program below starts real HTTP servers on 127.0.0.1, each needing 300 milliseconds to warm up (503 before that), then replaces 4 v1 instances with 4 v2 instances while a client keeps calling. The core of it:</p>
<pre><code class="language-javascript">for (let i = 0; i &lt; 4; i++) {                       <span class="tok-comment">// maxSurge=1, maxUnavailable=0</span>
  const fresh = await startPod(port++, 'v2');
  if (useReadiness) {
    while (!(await fetch(fresh.url + '/readyz')).ok) await sleep(25);
  }
  endpoints.push(fresh);                            <span class="tok-comment">// starts receiving traffic</span>
  const old = endpoints.splice(endpoints.findIndex((p) =&gt; p !== fresh), 1)[0];
  await sleep(40);                                  <span class="tok-comment">// let in-flight requests finish</span>
  await stopPod(old);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/06-http-zero-downtime.mjs</code></pre>
<div class="out">Thử nghiệm HTTP thật trên 127.0.0.1 (một lần chạy; con số đổi theo máy).
KHÔNG chờ readiness    tổng=48  v1=6  v2=17  lỗi=25
CHỜ /readyz trả 200    tổng=152  v1=71  v2=81  lỗi=0</div>
<p>Measured on the authoring machine (macOS arm64, Node 26.8.1), a single run; your numbers will differ. The first line did not wait for readiness, the second waited for <code>/readyz</code>; the last column is the error count. Same replacement order, and only the wait removes the errors. The load balancer here is a few hand-written lines. In a cluster that job belongs to the Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>): only Ready Pods receive traffic.</p>
<p><strong><code>minReadySeconds</code></strong> (default 0) is a probation period: a new Pod must stay Ready that long, with no container crashing, before it counts as available. It catches the "comes up, then dies" failure.</p>

<h3>6. A broken release: the rollout stalls, it does not revert</h3>
<p><strong><code>progressDeadlineSeconds</code></strong> (default 600 seconds) asks: "how long without any progress before we call it failed?". Past it, the Deployment records condition <code>Progressing = False</code> with reason <code>ProgressDeadlineExceeded</code>, and <code>kubectl rollout status</code> exits non-zero. <strong>Kubernetes does not roll back by itself.</strong> It only reports. A pipeline or a human has to act.</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/04-bad-release-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

=== A. Ảnh không tồn tại (nginx:1.28-khong-ton-tai): Pod mới không bao giờ Ready ===
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
   125 | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded
Kết cục: rollout KHÔNG xong, vẫn 4/4 Pod cũ trả lời. Kubernetes KHÔNG tự quay lui.

=== B. Ảnh chạy được rồi chết sau 15 giây, Deployment KHÔNG có readinessProbe ===
(không có probe thì container vừa chạy là Pod được coi Ready; bỏ qua việc kubelet khởi động lại)

-- minReadySeconds=0 --
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     1 | 3 (3)            | 2 (1 / 1)                 | 4
     2 | 2 (2)            | 3 (2 / 2)                 | 4
     3 | 1 (1)            | 4 (3 / 3)                 | 4
     4 | 0 (0)            | 4 (4 / 4)                 | 4
    16 | 0 (0)            | 4 (3 / 3)                 | 3
    17 | 0 (0)            | 4 (2 / 2)                 | 2
    18 | 0 (0)            | 4 (1 / 1)                 | 1
    19 | 0 (0)            | 4 (0 / 0)                 | 0
Rollout báo XONG ở giây 4; cuối cùng còn 0/4 Pod trả lời được.

-- minReadySeconds=30 --
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     1 | 4 (4)            | 1 (1 / 0)                 | 5
    16 | 4 (4)            | 1 (0 / 0)                 | 4
   122 | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded
Rollout bị chặn lại; cuối cùng còn 4/4 Pod trả lời được.</div>
<p>Case A (image tag does not exist) is the lucky one: the new Pod never becomes Ready, so no old Pod is removed. Users notice nothing, but your team must, so the pipeline should wait on <code>rollout status</code>.</p>
<p>Case B (runs, then dies after 15 seconds, no probe) is far scarier. With <code>minReadySeconds=0</code> the rollout <strong>reports success</strong> at second 4, and 15 seconds later all four Pods are dead. With <code>minReadySeconds=30</code> the crash happens during probation and the 4 old Pods stay. The simulation ignores the kubelet restarting containers; on a real cluster a flapping Pod may restart the deadline clock, so the timeout can come later.</p>
<div class="callout warn"><p><strong>Choose the deadline carefully:</strong> <code>progressDeadlineSeconds</code> must be greater than <code>minReadySeconds</code> and wide enough for your slowest image pull. The lesson uses 120 seconds so you do not wait long while practising; do not copy it to production without measuring.</p></div>

<h3>7. History and rollback: revision numbers never go backwards</h3>
<p>Each old ReplicaSet kept at 0 Pods is the "saved copy" of one template. <code>revisionHistoryLimit</code> defaults to 10. Set it to 0 and old ReplicaSets are cleaned up, leaving <strong>nothing to roll back to</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">rollout history</div><div class="lz-nsub">Lists revisions with change-cause; add --revision=N to see that Pod template.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">rollout undo</div><div class="lz-nsub">Copies the previous revision's template (or --to-revision=N) into the Deployment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">A new rollout</div><div class="lz-nsub">Rolling back also follows maxSurge/maxUnavailable and reuses the old ReplicaSet.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Renumbering</div><div class="lz-nsub">The reused ReplicaSet takes the new highest number; its old number leaves the history.</div></div></div>
</div>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/05-history-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

&gt; apply v1
  tạo ReplicaSet mới ef09e65915, revision 1

&gt; apply v2
  tạo ReplicaSet mới bb9aaee55a, revision 2

&gt; apply v3-hong
  tạo ReplicaSet mới 7d4fa32eb9, revision 3

&gt; scale replicas=6
  chỉ đổi số bản sao =&gt; không revision mới
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    2        | v2: nginx 1.28          | nginx:1.28
    3        | v3: the anh go nham     | nginx:1.28-khong-ton-tai   &lt;= đang chạy

&gt; rollout undo
  dùng LẠI ReplicaSet bb9aaee55a: revision 2 đổi thành 4
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    3        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    4        | v2: nginx 1.28          | nginx:1.28   &lt;= đang chạy

&gt; rollout undo (gõ lần nữa)
  dùng LẠI ReplicaSet 7d4fa32eb9: revision 3 đổi thành 5
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai   &lt;= đang chạy

&gt; rollout undo --to-revision=1
  dùng LẠI ReplicaSet ef09e65915: revision 1 đổi thành 6
    revision | change-cause            | ảnh
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    6        | v1: nginx 1.27          | nginx:1.27   &lt;= đang chạy

&gt; rollout undo --to-revision=2 (số này đã biến mất)
  không tìm thấy revision 2 để quay lui

&gt; rollout restart
  tạo ReplicaSet mới 8eae55674d, revision 7
    revision | change-cause            | ảnh
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    6        | v1: nginx 1.27          | nginx:1.27
    7        | v1: nginx 1.27          | nginx:1.27   &lt;= đang chạy

Số ReplicaSet đang giữ: 4; số bản sao hiện tại: 6 (quay lui không đổi con số này).</div>
<p>Three takeaways:</p>
<ul>
<li><strong>Typing <code>undo</code> twice brings the broken version back.</strong> The "previous" one is then the one you just left. When it matters, read history and use <code>--to-revision</code>.</li>
<li><strong>Rollback restores only the Pod template.</strong> <code>replicas</code> stays. ConfigMaps, Secrets, Services and database contents do not move with it.</li>
<li><strong><code>rollout restart</code></strong> replaces Pods although the image is unchanged, by writing a timestamp into a template annotation. The template changed, so it is a new revision.</li>
</ul>
<p>Two more situations. <em>Pushing a new version while the previous rollout is unfinished</em> (rollover): the Deployment creates a ReplicaSet for the newest template and treats the half-done one as "old". <em><code>kubectl rollout pause</code></em>: pause, change several things in the template, then <code>resume</code> to roll out once; a paused Deployment cannot be rolled back until resumed.</p>

<h3>8. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl</span><span class="lz-v">Sends the new template. <code>undo</code> is just sending an old one again.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Validates and stores the Deployment and ReplicaSets with their revision numbers.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment controller</span><span class="lz-v">Inside kube-controller-manager: computes surge/unavailable, scales new up and old down, updates Progressing and Available.</span></div>
<div class="lz-layer"><span class="lz-k">ReplicaSet controller</span><span class="lz-v">Creates and deletes Pods to match the number the Deployment controller set.</span></div>
<div class="lz-layer"><span class="lz-k">kube-scheduler</span><span class="lz-v">Picks a node for new Pods. No room for a surge Pod means Pending and a stalled rollout.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Pulls the image, runs the container, runs the readinessProbe, reports Ready.</span></div>
<div class="lz-layer"><span class="lz-k">Service / kube-proxy</span><span class="lz-v">Sends traffic only to Ready Pods (chapter 3). CoreDNS plays no part in replacing Pods.</span></div>
</div>

<h3>9. Do it on your own kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. Save the YAML files as described in <strong>📦 Lesson files</strong>, then <code>cd chay/k8s-2-2-rollout</code> and run:</p>
<pre><code class="language-bash">kubectl apply -f labflow-ns.yaml
kubectl apply -f labflow-api-v1.yaml
kubectl rollout status deployment/labflow-api -n labflow-dev
<span class="tok-comment"># SECOND terminal window: leave it running and watch</span>
kubectl get rs -n labflow-dev --watch
<span class="tok-comment"># back in the first window</span>
kubectl apply -f labflow-api-v2.yaml
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev
kubectl get deploy labflow-api -n labflow-dev
kubectl get deploy labflow-api -n labflow-dev -o jsonpath='{.spec.template.spec.containers[0].image}'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>--watch</code> window shows the new ReplicaSet growing while the old one shrinks, with no more than 5 desired Pods in total; <code>rollout status</code> ends by saying the Deployment rolled out successfully; <code>history</code> has two revisions with two change-cause lines. <strong>Done when:</strong> <code>get deploy</code> shows READY 4/4 and the jsonpath command prints <code>nginx:1.28</code>.</p></div>
<p>Now ship the broken version and roll back:</p>
<pre><code class="language-bash">kubectl apply -f labflow-api-v3-hong.yaml
kubectl get pods -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-dev
echo $?   <span class="tok-comment"># exit code of the command above</span>
kubectl describe deployment labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev
<span class="tok-comment"># roll back to the previous revision</span>
kubectl rollout undo deployment/labflow-api -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> exactly one new Pod in <code>ErrImagePull</code> or <code>ImagePullBackOff</code> (the pull failed and is waiting to retry), the four old Pods still Running and Ready 1/1; after about the 120-second deadline, <code>rollout status</code> reports the progress deadline was exceeded and <code>echo $?</code> prints a non-zero number; <code>describe</code> shows condition Progressing False with reason <code>ProgressDeadlineExceeded</code>. After <code>undo</code> the failing Pod disappears. <strong>Done when:</strong> the image is back to <code>nginx:1.28</code> and history has a new revision number while number 2 is gone.</p></div>

<h3>10. "What if…?"</h3>
<ul>
<li><strong>You edited a ConfigMap and Pods did not change?</strong> The Pod template is unchanged, so there is no rollout. Use <code>rollout restart</code>, or the hashed-name technique in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">Kustomize lesson 4.4</a>.</li>
<li><strong>You pushed a new image under the same tag?</strong> The <code>image:</code> string is unchanged, so <code>apply</code> does nothing. Give every build its own tag, for example the commit hash.</li>
<li><strong>No room in the cluster for the surge Pod?</strong> It stays Pending. With <code>maxUnavailable: 0</code> the rollout waits until the deadline.</li>
<li><strong>More Pods than replicas + maxSurge?</strong> Possible, briefly: terminating Pods are not counted against these limits. Leave headroom for resources and database connections.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — thinking <code>rollout undo</code> finishes the job.</strong> The cluster went back, but the YAML in Git still names the broken version. The next <code>kubectl apply</code> (yours, a teammate's or CI's) brings it back. Avoid it: treat <code>undo</code> as stopping the bleeding, then <code>git revert</code> the manifest right away. With GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), a real rollback is a revert in Git.</p></div>

<h3>11. Compared with cuongthai.com, and when you do NOT need this</h3>
<div class="note-ct"><p><strong>18/08/2026:</strong> the backend image was built from the wrong Dockerfile; build and swap were green, then the backend restarted forever and the API returned 502 for about seven minutes. With a Deployment that has a readinessProbe and <code>maxUnavailable: 0</code>, such a new Pod never becomes available, so the old version keeps serving. <strong>03/07/2026:</strong> the schema lagged behind the new image and caused 500 errors. A rolling update does <em>not</em> fix that; migration order does. <strong>06/07/2026:</strong> two deploys raced. A cluster rolls over to whichever template arrived last, without knowing whether that code is newer; you still need a single deploy path. <strong>02/07/2026:</strong> a stale build lacked a route. A probe on <code>/</code> would stay green, so the smoke test is still needed.</p></div>
<p>On one VPS with Compose, a swap script plus a smoke test and old image tags you can still pull are enough for an SWP391 project or a personal site that tolerates a few seconds of interruption. This mechanism pays off when you run several replicas, deploy often, cannot afford interruptions, and already have a cluster for other reasons. Building a cluster just to get <code>rollout undo</code> is not worth it.</p>

<h3>12. The attacker's view and the limits of the undo button</h3>
<p>Whoever can edit a Deployment can replace the running code: one command swaps in a strange image and Kubernetes obediently rolls it out. The change-cause line is free text that anyone can write, so it is <strong>not an audit log</strong>. Revision history also keeps old vulnerable images: rolling back can bring a patched hole back. Defences: least privilege (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), allow only trusted images (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">lesson 8.4</a>), review manifests.</p>
<p>Remember too that <code>rollout undo</code> reverts only the <em>application</em>. On 14/03/2023 Reddit was down for hours while upgrading a cluster from 1.23 to 1.24 (the "Pi-Day" outage, listed on <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>): a network configuration selected nodes by a label the new version no longer had. No rollout command reverts a cluster upgrade. Lesson: each kind of change needs its own way back, prepared in advance.</p>

<h3>🏢 How companies do it</h3>
<ul>
<li>Manifests live in Git and image tags change through pull requests; production deploys go through CI or GitOps, not manual <code>apply</code>.</li>
<li>The pipeline runs <code>kubectl rollout status --timeout=…</code> after applying, treats a non-zero exit as a failed deploy, then runs a smoke test.</li>
<li>dev/staging/prod are separate namespaces or clusters; developers usually have read-only access to production.</li>
<li>A runbook states it in advance: check <code>history</code>, <code>undo --to-revision</code>, then revert in Git, and who may press the button.</li>
<li>Migrations are split into backward-compatible steps, often run as a Job (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>).</li>
<li>Clusters are upgraded on a schedule, since each minor release is patched for only about a year.</li>
</ul>

<h3>🎯 What interviewers ask</h3>
<p><strong>1 (intern/fresher): "What are maxSurge and maxUnavailable?"</strong><br>Sample: "Surge is how many extra Pods are allowed, unavailable is how many may be missing during an update; both default to 25%, surge rounds up, unavailable rounds down." Follow-up: <em>why round in opposite directions?</em> So small replica counts can still be updated without losing capacity. Common mistake: saying 25% of 3 allows 1 Pod missing (it is 0).</p>
<p><strong>2 (fresher): "How do you deploy without downtime on Kubernetes?"</strong><br>Sample: "RollingUpdate with maxUnavailable 0, a correct readinessProbe, graceful shutdown on SIGTERM, and two compatible versions." Follow-up: <em>what if there is no readinessProbe?</em> The Pod counts as Ready too early and receives traffic it cannot serve. Common mistake: answering only "use a Deployment".</p>
<p><strong>3 (1–2 years): "A rollout is stuck. What do you do?"</strong><br>Sample: "<code>rollout status</code>, look at the new ReplicaSet and Pods, <code>describe</code> for events, <code>logs</code>; if users are affected undo first, investigate later, then fix Git." Follow-up: <em>does Kubernetes revert on timeout?</em> No, it only sets a condition. Common mistake: believing progressDeadlineSeconds rolls back.</p>
<p><strong>4 (3+ years): "When is a rolling update the wrong choice?"</strong><br>Sample: "When two versions must not run together, when you need to measure on a small share of users, or need instant switch and revert." Follow-up: <em>what instead?</em> Recreate, canary, blue-green, or feature flags. Common mistake: shipping a breaking schema change in the same rollout.</p>

<h3>📦 Lesson files: copy them to your machine first</h3>
<p>There is no download link: every file the lesson runs is printed here (v2 is in section 2). Set up once, <strong>before</strong> running any command in this lesson. You need Node 22 or newer; <code>01-manifest.mjs</code> and section 9 also need <code>kubectl</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create the folder</span><span class="lz-d">Make a project folder containing <code>chay/k8s-2-2-rollout/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Install js-yaml</span><span class="lz-d">The only library needed; the programs use it to read YAML.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Save the files</span><span class="lz-d">Save each block below into that folder, under exactly the name in its heading.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Run</span><span class="lz-d">Run <code>node chay/k8s-2-2-rollout/…</code> from the project folder.</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># run in any place you like</span>
mkdir -p labflow-rollout/chay/k8s-2-2-rollout
cd labflow-rollout
npm init -y
npm install js-yaml@4
<span class="tok-comment"># check: prints the surge table once the files are saved</span>
node chay/k8s-2-2-rollout/02-surge-math.mjs</code></pre>
<p>After step 3 the folder looks like this:</p>
<pre><code class="language-text">labflow-rollout/
  package.json
  node_modules/
  chay/k8s-2-2-rollout/
    labflow-ns.yaml
    labflow-api-v1.yaml  labflow-api-v2.yaml  labflow-api-v3-hong.yaml
    rollout-core.mjs
    01-manifest.mjs      02-surge-math.mjs    03-rollout-sim.mjs
    04-bad-release-sim.mjs  05-history-sim.mjs  06-http-zero-downtime.mjs</code></pre>
<h4>The namespace</h4>
<h4>labflow-ns.yaml</h4>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-2-rollout/labflow-ns.yaml</span>
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<h4>v1 and v3: copy v2 and change two lines</h4>
<p>Copy <code>labflow-api-v2.yaml</code> (section 2) twice, under the names below. In each copy change <strong>only</strong> these two lines and keep their indentation:</p>
<table>
<thead><tr><th>File</th><th>Line <code>kubernetes.io/change-cause</code> (under <code>metadata.annotations</code>)</th><th>Line <code>image</code> (under <code>containers</code>)</th></tr></thead>
<tbody>
<tr><td><code>labflow-api-v2.yaml</code></td><td><code>kubernetes.io/change-cause: "v2: nginx 1.28"</code></td><td><code>image: nginx:1.28</code></td></tr>
<tr><td><code>labflow-api-v1.yaml</code></td><td><code>kubernetes.io/change-cause: "v1: nginx 1.27"</code></td><td><code>image: nginx:1.27</code></td></tr>
<tr><td><code>labflow-api-v3-hong.yaml</code></td><td><code>kubernetes.io/change-cause: "v3: the anh go nham"</code></td><td><code>image: nginx:1.28-khong-ton-tai</code></td></tr>
</tbody>
</table>
<h4>The programs</h4>
<p><code>rollout-core.mjs</code> is not run directly: <code>02</code>, <code>03</code> and <code>04</code> import it. Keep it in the same folder. The programs print Vietnamese messages, so copy the strings unchanged.</p>
<h4>rollout-core.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// rollout-core.mjs — simulation core, copying the Deployment controller's calculations</span>
<span class="tok-comment">// (pkg/controller/deployment: ResolveFenceposts, NewRSNewReplicas, reconcileOldReplicaSets).</span>
const isZero = (v) =&gt; v === 0 || v === '0%';
const scaled = (v, n, up) =&gt;
  typeof v === 'string' &amp;&amp; v.endsWith('%')
    ? (up ? Math.ceil : Math.floor)((parseInt(v, 10) * n) / 100)
    : Number(v);

export function resolve(replicas, maxSurge = '25%', maxUnavailable = '25%') {
  if (isZero(maxSurge) &amp;&amp; isZero(maxUnavailable))
    throw new Error('maxSurge và maxUnavailable không được cùng bằng 0');
  const surge = scaled(maxSurge, replicas, true);
  let unavailable = scaled(maxUnavailable, replicas, false);
  const fencepost = surge === 0 &amp;&amp; unavailable === 0;
  if (fencepost) unavailable = 1;
  return { surge, unavailable: Math.min(unavailable, replicas), fencepost };
}

<span class="tok-comment">// A tiny "world": old and new ReplicaSet, each Pod has a birth time.</span>
<span class="tok-comment">// kind: 'ok' = ready after startup seconds; 'never' = never Ready;</span>
<span class="tok-comment">//       'crash' = Ready after startup seconds, dies liveFor seconds later (restarts ignored).</span>
export function simulate(opt) {
  const { replicas, strategy = 'RollingUpdate', minReady = 0, deadline = 600,
    startup = 5, newKind = 'ok', liveFor = 15, step = 5, horizon = 300 } = opt;
  const { surge, unavailable } = strategy === 'Recreate'
    ? { surge: 0, unavailable: 0 }
    : resolve(replicas, opt.maxSurge, opt.maxUnavailable);
  const old = { kind: 'ok', pods: Array.from({ length: replicas }, () =&gt; ({ born: -1000 })) };
  const neu = { kind: newKind, pods: [] };
  const ready = (rs, p, t) =&gt; {
    const age = t - p.born;
    if (rs.kind === 'never') return false;
    if (rs.kind === 'crash') return age &gt;= startup &amp;&amp; age &lt; startup + liveFor;
    return age &gt;= startup;
  };
  const available = (rs, p, t) =&gt; ready(rs, p, t) &amp;&amp; t - p.born &gt;= startup + minReady;
  const nAvail = (rs, t) =&gt; rs.pods.filter((p) =&gt; available(rs, p, t)).length;
  const nReady = (rs, t) =&gt; rs.pods.filter((p) =&gt; ready(rs, p, t)).length;
  <span class="tok-comment">// shrinking a ReplicaSet: delete not-yet-available Pods first</span>
  const shrink = (rs, k, t) =&gt; {
    rs.pods.sort((a, b) =&gt; available(rs, a, t) - available(rs, b, t) || b.born - a.born);
    rs.pods.splice(0, k);
  };

  function sync(t) {
    if (strategy === 'Recreate') {
      if (old.pods.length) { old.pods = []; return true; }
      if (neu.pods.length &lt; replicas) {
        while (neu.pods.length &lt; replicas) neu.pods.push({ born: t });
        return true;
      }
      return false;
    }
    <span class="tok-comment">// 1) scale up the new ReplicaSet while there is room under replicas + surge</span>
    const total = old.pods.length + neu.pods.length;
    const up = Math.min(replicas + surge - total, replicas - neu.pods.length);
    if (up &gt; 0) {
      for (let i = 0; i &lt; up; i++) neu.pods.push({ born: t });
      return true;
    }
    <span class="tok-comment">// 2) scale down the old ReplicaSet if minimum availability is preserved</span>
    if (!old.pods.length) return false;
    const minAvailable = replicas - unavailable;
    const maxDown = total - minAvailable - (neu.pods.length - nAvail(neu, t));
    if (maxDown &lt;= 0) return false;
    const unhealthy = Math.min(maxDown, old.pods.length - nAvail(old, t));
    if (unhealthy &gt; 0) shrink(old, unhealthy, t);
    const spare = nAvail(old, t) + nAvail(neu, t) - minAvailable;
    const down = Math.min(Math.max(spare, 0), old.pods.length);
    if (down &gt; 0) shrink(old, down, t);
    return unhealthy + down &gt; 0;
  }

  const rows = [];
  let last = '', prev = null, lastProgress = 0, completeAt = null, timedOutAt = null;
  let minReadySeen = replicas, maxTotal = replicas;
  for (let t = 0; t &lt;= horizon; t += step) {
    let guard = 0;
    while (sync(t) &amp;&amp; guard++ &lt; 100) {
      minReadySeen = Math.min(minReadySeen, nAvail(old, t) + nAvail(neu, t));
      maxTotal = Math.max(maxTotal, old.pods.length + neu.pods.length);
    }
    const s = { t, old: old.pods.length, oldAvail: nAvail(old, t), neu: neu.pods.length,
      neuReady: nReady(neu, t), neuAvail: nAvail(neu, t) };
    s.avail = s.oldAvail + s.neuAvail;
    s.serving = nReady(old, t) + s.neuReady;
    minReadySeen = Math.min(minReadySeen, s.avail);
    const key = [s.old, s.oldAvail, s.neu, s.neuReady, s.neuAvail].join();
    if (key !== last) { rows.push(s); last = key; }
    <span class="tok-comment">// "progress": more new Pods, fewer old Pods, more Ready/Available Pods</span>
    const tot = { upd: s.neu, old: s.old, ready: s.serving, avail: s.avail };
    if (!prev || tot.upd &gt; prev.upd || tot.old &lt; prev.old || tot.ready &gt; prev.ready || tot.avail &gt; prev.avail) lastProgress = t;
    prev = tot;
    if (completeAt === null &amp;&amp; s.old === 0 &amp;&amp; s.neu === replicas &amp;&amp; s.neuAvail === replicas) completeAt = t;
    if (completeAt === null &amp;&amp; timedOutAt === null &amp;&amp; t - lastProgress &gt; deadline) { timedOutAt = t; rows.push({ ...s, timeout: true }); }
  }
  const end = rows.at(-1);
  return { rows, surge, unavailable, minAvail: minReadySeen, maxTotal, completeAt, timedOutAt, end };
}

export function printRows(rows, upTo = Infinity) {
  console.log('  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được');
  for (const r of rows.filter((x) =&gt; x.t &lt;= upTo)) {
    if (r.timeout) { console.log(&#96;&#36;{String(r.t).padStart(6)} | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded&#96;); continue; }
    console.log(&#96;&#36;{String(r.t).padStart(6)} | &#36;{&#96;&#36;{r.old} (&#36;{r.oldAvail})&#96;.padEnd(16)} | &#36;{&#96;&#36;{r.neu} (&#36;{r.neuReady} / &#36;{r.neuAvail})&#96;.padEnd(25)} | &#36;{r.serving}&#96;);
  }
}</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 01-manifest.mjs — read the lesson's own YAML files, see "what changes" between v1 and v2,</span>
<span class="tok-comment">// and let the kubectl client (no cluster needed) change the image in a local file.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const load = (f) =&gt; yaml.load(fs.readFileSync(dir + f, 'utf8'));
const files = ['labflow-ns.yaml', 'labflow-api-v1.yaml', 'labflow-api-v2.yaml', 'labflow-api-v3-hong.yaml'];
for (const f of files) {
  const d = load(f);
  const img = d.spec?.template?.spec.containers[0].image;
  console.log(&#96;&#36;{f.padEnd(26)} &#36;{d.kind}/&#36;{d.metadata.name}&#36;{img ? '  image=' + img : ''}&#96;);
}

const v1 = load('labflow-api-v1.yaml');
const v2 = load('labflow-api-v2.yaml');
const changed = JSON.stringify(v1.spec.template) !== JSON.stringify(v2.spec.template);
console.log(&#96;&#92;nspec.template v1 -&gt; v2 có đổi? &#36;{changed ? 'CÓ =&gt; sinh một lượt rollout' : 'KHÔNG =&gt; không rollout'}&#96;);
const scaled = structuredClone(v1);
scaled.spec.replicas = 6;
console.log(&#96;chỉ đổi replicas 4 -&gt; 6, spec.template có đổi? &#36;{JSON.stringify(v1.spec.template) !== JSON.stringify(scaled.spec.template) ? 'CÓ' : 'KHÔNG =&gt; không rollout, không có revision mới'}&#96;);

console.log('&#92;n$ kubectl set image -f labflow-api-v1.yaml api=nginx:1.28 --local -o yaml | (lọc dòng image)');
const out = execFileSync('kubectl', ['set', 'image', '-f', dir + 'labflow-api-v1.yaml', 'api=nginx:1.28', '--local', '-o', 'yaml'], {
  env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  encoding: 'utf8',
});
console.log(out.split('&#92;n').filter((l) =&gt; l.includes('image:')).join('&#92;n'));</code></pre>
<h4>02-surge-math.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 02-surge-math.mjs — turn maxSurge / maxUnavailable into POD COUNTS.</span>
<span class="tok-comment">// Per the docs: maxSurge rounds UP, maxUnavailable rounds DOWN.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { resolve } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v2.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('&#92;nMặc định maxSurge=25%, maxUnavailable=25%:');
console.log('replicas | surge | unavailable | tối đa tổng Pod | tối thiểu Pod phục vụ được');
for (const n of [1, 2, 3, 4, 5, 10]) {
  const r = resolve(n, '25%', '25%');
  console.log(&#96;&#36;{String(n).padStart(8)} | &#36;{String(r.surge).padStart(5)} | &#36;{String(r.unavailable).padStart(11)} | &#36;{String(n + r.surge).padStart(15)} | &#36;{n - r.unavailable}&#96;);
}

const ru = d.spec.strategy.rollingUpdate;
const mine = resolve(d.spec.replicas, ru.maxSurge, ru.maxUnavailable);
console.log(&#96;&#92;nlabflow-api-v2.yaml: replicas=&#36;{d.spec.replicas} maxSurge=&#36;{ru.maxSurge} maxUnavailable=&#36;{ru.maxUnavailable}&#96;);
console.log(&#96;  =&gt; tối đa &#36;{d.spec.replicas + mine.surge} Pod, ít nhất &#36;{d.spec.replicas - mine.unavailable} Pod phục vụ được&#96;);

console.log('&#92;nHai ca đặc biệt:');
for (const [n, s, u] of [[3, 0, '25%'], [4, 0, 0]]) {
  try {
    const r = resolve(n, s, u);
    console.log(&#96;  replicas=&#36;{n} surge=&#36;{s} unavailable=&#36;{u} =&gt; surge=&#36;{r.surge}, unavailable=&#36;{r.unavailable}&#36;{r.fencepost ? '  (làm tròn ra 0 và 0, controller nâng unavailable lên 1)' : ''}&#96;);
  } catch (e) {
    console.log(&#96;  replicas=&#36;{n} surge=&#36;{s} unavailable=&#36;{u} =&gt; TỪ CHỐI: &#36;{e.message}&#96;);
  }
}</code></pre>
<h4>03-rollout-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 03-rollout-sim.mjs — one rolling update step by step, reading labflow-api-v2.yaml itself.</span>
<span class="tok-comment">// Try: node 03-rollout-sim.mjs --surge=0 --unavailable=1   (overrides the YAML values)</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { simulate, printRows } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v2.yaml', 'utf8'));
const arg = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.replace(/^--/, '').split('=')));
const val = (v) =&gt; (v === undefined ? undefined : v.endsWith('%') ? v : Number(v));

const base = {
  replicas: val(arg.replicas) ?? d.spec.replicas,
  maxSurge: val(arg.surge) ?? d.spec.strategy.rollingUpdate.maxSurge,
  maxUnavailable: val(arg.unavailable) ?? d.spec.strategy.rollingUpdate.maxUnavailable,
  minReady: d.spec.minReadySeconds,
  deadline: d.spec.progressDeadlineSeconds,
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.');
console.log(&#96;replicas=&#36;{base.replicas} maxSurge=&#36;{base.maxSurge} maxUnavailable=&#36;{base.maxUnavailable} minReadySeconds=&#36;{base.minReady}&#92;n&#96;);
const r = simulate(base);
printRows(r.rows);
console.log(&#96;&#92;nXong ở giây &#36;{r.completeAt}. Tổng Pod cao nhất: &#36;{r.maxTotal}. Số Pod sẵn sàng (available) thấp nhất: &#36;{r.minAvail}.&#96;);

if (!process.argv[2]) {
  console.log('&#92;nSo năm cách cấu hình (cùng replicas, cùng thời gian khởi động):');
  console.log('cấu hình                       | tổng Pod cao nhất | sẵn sàng thấp nhất | xong ở giây');
  const cases = [
    ['surge=1, unavailable=0', { maxSurge: 1, maxUnavailable: 0 }],
    ['surge=0, unavailable=1', { maxSurge: 0, maxUnavailable: 1 }],
    ['mặc định 25% / 25%', { maxSurge: '25%', maxUnavailable: '25%' }],
    ['surge=100%, unavailable=0', { maxSurge: '100%', maxUnavailable: 0 }],
    ['strategy Recreate', { strategy: 'Recreate' }],
  ];
  for (const [name, o] of cases) {
    const x = simulate({ ...base, ...o });
    console.log(&#96;&#36;{name.padEnd(30)} | &#36;{String(x.maxTotal).padStart(17)} | &#36;{String(x.minAvail).padStart(18)} | &#36;{x.completeAt}&#96;);
  }
}</code></pre>
<h4>04-bad-release-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 04-bad-release-sim.mjs — two kinds of broken release.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { simulate, printRows } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v3-hong.yaml', 'utf8'));
const base = {
  replicas: d.spec.replicas,
  maxSurge: d.spec.strategy.rollingUpdate.maxSurge,
  maxUnavailable: d.spec.strategy.rollingUpdate.maxUnavailable,
  deadline: d.spec.progressDeadlineSeconds,
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log(&#96;&#92;n=== A. Ảnh không tồn tại (&#36;{d.spec.template.spec.containers[0].image}): Pod mới không bao giờ Ready ===&#96;);
const a = simulate({ ...base, minReady: d.spec.minReadySeconds, newKind: 'never', horizon: 150 });
printRows(a.rows);
console.log(&#96;Kết cục: rollout &#36;{a.completeAt === null ? 'KHÔNG xong' : 'xong'}, vẫn &#36;{a.end.serving}/&#36;{base.replicas} Pod cũ trả lời. Kubernetes KHÔNG tự quay lui.&#96;);

console.log('&#92;n=== B. Ảnh chạy được rồi chết sau 15 giây, Deployment KHÔNG có readinessProbe ===');
console.log('(không có probe thì container vừa chạy là Pod được coi Ready; bỏ qua việc kubelet khởi động lại)');
for (const minReady of [0, 30]) {
  const b = simulate({ ...base, minReady, newKind: 'crash', startup: 1, liveFor: 15, step: 1, horizon: 150 });
  console.log(&#96;&#92;n-- minReadySeconds=&#36;{minReady} --&#96;);
  printRows(b.rows, minReady === 0 ? 40 : 150);
  console.log(&#96;Rollout &#36;{b.completeAt === null ? 'bị chặn lại' : &#96;báo XONG ở giây &#36;{b.completeAt}&#96;}; cuối cùng còn &#36;{b.end.serving}/&#36;{base.replicas} Pod trả lời được.&#96;);
}</code></pre>
<h4>05-history-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 05-history-sim.mjs — how revisions, rollout history and undo are computed.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const load = (f) =&gt; yaml.load(fs.readFileSync(dir + f, 'utf8'));
const v1 = load('labflow-api-v1.yaml'), v2 = load('labflow-api-v2.yaml'), v3 = load('labflow-api-v3-hong.yaml');
const hash = (t) =&gt; crypto.createHash('sha256').update(JSON.stringify(t)).digest('hex').slice(0, 10);

const sets = new Map(); <span class="tok-comment">// template hash -&gt; ReplicaSet</span>
let current = null, replicas = 0;
const maxRev = () =&gt; Math.max(0, ...[...sets.values()].map((r) =&gt; r.revision));
const byRev = () =&gt; [...sets.values()].sort((a, b) =&gt; a.revision - b.revision);

function setTemplate(template, cause) {
  const h = hash(template);
  if (current === h) return 'khuôn không đổi =&gt; không rollout, không revision mới';
  const reused = sets.has(h);
  const was = sets.get(h)?.revision;
  sets.set(h, { hash: h, template, cause, revision: maxRev() + 1 });
  current = h;
  return reused
    ? &#96;dùng LẠI ReplicaSet &#36;{h}: revision &#36;{was} đổi thành &#36;{sets.get(h).revision}&#96;
    : &#96;tạo ReplicaSet mới &#36;{h}, revision &#36;{sets.get(h).revision}&#96;;
}
const apply = (m) =&gt; { replicas = m.spec.replicas; return setTemplate(m.spec.template, m.metadata.annotations['kubernetes.io/change-cause']); };
function undo(toRevision = 0) {
  const target = toRevision ? byRev().find((r) =&gt; r.revision === toRevision) : byRev().at(-2);
  if (!target) return &#96;không tìm thấy revision &#36;{toRevision} để quay lui&#96;;
  return setTemplate(target.template, target.cause);
}
function history() {
  console.log('    revision | change-cause            | ảnh');
  for (const r of byRev()) console.log(&#96;    &#36;{String(r.revision).padEnd(8)} | &#36;{r.cause.padEnd(23)} | &#36;{r.template.spec.containers[0].image}&#36;{r.hash === current ? '   &lt;= đang chạy' : ''}&#96;);
}
const step = (cmd, result) =&gt; console.log(&#96;&#92;n&gt; &#36;{cmd}&#92;n  &#36;{result}&#96;);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
step('apply v1', apply(v1));
step('apply v2', apply(v2));
step('apply v3-hong', apply(v3));
step('scale replicas=6', (replicas = 6, 'chỉ đổi số bản sao =&gt; không revision mới'));
history();
step('rollout undo', undo());
history();
step('rollout undo (gõ lần nữa)', undo());
history();
step('rollout undo --to-revision=1', undo(1));
history();
step('rollout undo --to-revision=2 (số này đã biến mất)', undo(2));
const restarted = structuredClone(sets.get(current).template);
restarted.metadata.annotations = { 'kubectl.kubernetes.io/restartedAt': '2026-12-08T09:00:00+07:00' };
step('rollout restart', setTemplate(restarted, sets.get(current).cause));
history();
console.log(&#96;&#92;nSố ReplicaSet đang giữ: &#36;{sets.size}; số bản sao hiện tại: &#36;{replicas} (quay lui không đổi con số này).&#96;);</code></pre>
<h4>06-http-zero-downtime.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 06-http-zero-downtime.mjs — real HTTP on 127.0.0.1: replace 4 API "instances" one by one</span>
<span class="tok-comment">// while a client keeps calling. The load balancer is a few hand-written lines, NOT Kubernetes.</span>
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const WARMUP_MS = 300; <span class="tok-comment">// app "warm-up" time: connect to the DB, load config…</span>
const alive = new Set();

async function startPod(port, version) {
  const bornAt = Date.now();
  const server = http.createServer((req, res) =&gt; {
    const warm = Date.now() - bornAt &gt;= WARMUP_MS;
    res.writeHead(warm ? 200 : 503, { connection: 'close' });
    res.end(warm ? version : 'dang khoi dong');
  });
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));
  alive.add(server);
  return { url: &#96;http://127.0.0.1:&#36;{port}&#96;, server };
}
const stopPod = (pod) =&gt; new Promise((ok) =&gt; { alive.delete(pod.server); pod.server.close(ok); });

async function rollout(useReadiness, firstPort) {
  let port = firstPort;
  const endpoints = [];
  for (let i = 0; i &lt; 4; i++) endpoints.push(await startPod(port++, 'v1'));
  await sleep(WARMUP_MS + 50);

  const count = { v1: 0, v2: 0, loi: 0 };
  let running = true, n = 0;
  const inflight = [];
  const traffic = (async () =&gt; {
    while (running) {
      const target = endpoints[n++ % endpoints.length];
      inflight.push(fetch(target.url + '/api/rooms')
        .then(async (r) =&gt; { const body = await r.text(); if (r.ok) count[body]++; else count.loi++; })
        .catch(() =&gt; { count.loi++; }));
      await sleep(10);
    }
  })();

  for (let i = 0; i &lt; 4; i++) {                       <span class="tok-comment">// maxSurge=1, maxUnavailable=0</span>
    const fresh = await startPod(port++, 'v2');
    if (useReadiness) {
      while (!(await fetch(fresh.url + '/readyz')).ok) await sleep(25);
    }
    endpoints.push(fresh);                            <span class="tok-comment">// starts receiving traffic</span>
    const old = endpoints.splice(endpoints.findIndex((p) =&gt; p !== fresh), 1)[0];
    await sleep(40);                                  <span class="tok-comment">// let in-flight requests finish</span>
    await stopPod(old);
  }
  await sleep(WARMUP_MS + 100);
  running = false;
  await traffic;
  await Promise.all(inflight);
  await Promise.all(endpoints.map(stopPod));
  return count;
}

const guard = setTimeout(() =&gt; { console.error('quá thời gian'); process.exit(1); }, 15000);
try {
  console.log('Thử nghiệm HTTP thật trên 127.0.0.1 (một lần chạy; con số đổi theo máy).');
  for (const [name, flag, port] of [['KHÔNG chờ readiness', false, 19900], ['CHỜ /readyz trả 200', true, 19910]]) {
    const c = await rollout(flag, port);
    const total = c.v1 + c.v2 + c.loi;
    console.log(&#96;&#36;{name.padEnd(22)} tổng=&#36;{total}  v1=&#36;{c.v1}  v2=&#36;{c.v2}  lỗi=&#36;{c.loi}&#96;);
  }
} finally {
  for (const s of alive) s.close();
  clearTimeout(guard);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<p>Set up the folder first (section <strong>📦 Lesson files</strong>) and run the commands from the project folder; file names without a path are in <code>chay/k8s-2-2-rollout/</code>.</p>
<div class="callout ok"><ol>
<li>Run <code>node chay/k8s-2-2-rollout/02-surge-math.mjs</code>, computing the <code>replicas = 10</code> row by hand before looking.</li>
<li>Open <code>chay/k8s-2-2-rollout/labflow-api-v2.yaml</code>, set <code>replicas: 8</code>, <code>maxSurge: 2</code>. Guess the peak total Pods, then run <code>03-rollout-sim.mjs</code>.</li>
<li>In <code>labflow-api-v3-hong.yaml</code> set <code>maxUnavailable: 1</code>, run <code>04-bad-release-sim.mjs</code> and see how many Pods still answer in case A.</li>
<li>In <code>06-http-zero-downtime.mjs</code> raise <code>WARMUP_MS</code> to 600, rerun, compare the two lines.</li>
<li>If you have a kind cluster: do all of section 9.</li>
</ol><p><strong>Done when:</strong> step 2 prints a peak total of 10 Pods; step 3 case A says 3/4 old Pods still answer (the program prints "vẫn 3/4 Pod cũ trả lời"); in step 4 the readiness line still ends with <code>lỗi=0</code> (zero errors). Restore the files afterwards.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Rolling update</span><span class="v">Replacing old Pods with new ones in batches.</span></div>
<div class="kv"><span class="k">Rollout</span><span class="v">One delivery of a new Pod template.</span></div>
<div class="kv"><span class="k">Rollback / undo</span><span class="v">Running an old revision's Pod template again.</span></div>
<div class="kv"><span class="k">Readiness probe</span><span class="v">The question "can you take customers yet?".</span></div>
<div class="kv"><span class="k">minReadySeconds</span><span class="v">How long a Pod must stay Ready to count as available.</span></div>
<div class="kv"><span class="k">progressDeadlineSeconds</span><span class="v">How long without progress before failure is reported.</span></div>
<div class="kv"><span class="k">Recreate</span><span class="v">Delete all old Pods before creating new ones.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Only changes in <code>spec.template</code> create a rollout and a new revision.</li>
<li>Defaults are 25%/25%: surge rounds up, unavailable rounds down, and they cannot both be 0.</li>
<li>Readiness probes and <code>minReadySeconds</code> are the brake; without them a broken release can be reported as successful.</li>
<li>A missed progress deadline is only an alarm: Kubernetes does not roll back.</li>
<li><code>undo</code> reverts only the Pod template, assigns a new revision number, and must be mirrored in Git.</li>
<li>One VPS with Compose is still enough when a few seconds of interruption are acceptable.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Deployments</span><span class="lc-sub">The source of every rule here: rollout, rollback, maxSurge, progress deadline.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Lifecycle</span><span class="lc-sub">What Ready means, how probes run, and the order in which a Pod is terminated.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — kubectl reference</span><span class="lc-sub">Look up the rollout subcommands and their flags.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.2 · Cập nhật dần và quay lui</span>
<h2>Đổi phiên bản bằng cách thay Pod từng chút một, và giữ sẵn đường về</h2>
<p class="lead">Bài 2.1 giữ cho LabFlow luôn đủ số bản sao. Bài này trả lời câu tiếp theo: <strong>đổi sang phiên bản mới thế nào mà khách không thấy lỗi, và nếu bản mới hỏng thì quay về ra sao?</strong> Học xong, bạn tính được <code>maxSurge</code>/<code>maxUnavailable</code> ra số Pod, đọc được một lượt rollout (đợt triển khai) đang kẹt, và quay lui đúng cách.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>: bạn đã thấy <code>kubectl rollout undo</code> chạy một lần, và đã biết quay lui mã thì nhanh còn quay lui schema (cấu trúc cơ sở dữ liệu) thì không, nên migration phải tương thích ngược. Bài này không giảng lại hai ý đó. Ta đi vào bên trong: controller tính từng bước ra sao, khi nào nó kẹt, và lịch sử revision (số phiên bản triển khai) được đánh số thế nào.</p></div>

<h3>1. Bạn đang tráo bằng tay, Kubernetes tráo theo hợp đồng</h3>
<p>Hãy nghĩ về quán ăn có <strong>4 tổ bếp</strong> đang đổi sang công thức mới. Cách liều: cho cả 4 tổ nghỉ, gọi 4 tổ mới vào, khách đứng chờ. Cách khôn: gọi <strong>thêm 1 tổ mới</strong>, đợi tổ đó nấu được thật rồi mới cho 1 tổ cũ về, và lặp lại. Nếu tổ mới nấu hỏng, bạn dừng ngay và 4 tổ cũ vẫn đang bán.</p>
<p><strong>Rolling update</strong> (cập nhật dần, cập nhật cuốn chiếu) chính là cách thứ hai. Hai con số quyết định nhịp thay:</p>
<div class="kv-grid">
<div class="kv"><span class="k">maxSurge (số Pod được dư tối đa)</span><span class="v">Được gọi thêm bao nhiêu Pod <em>vượt</em> số <code>replicas</code> trong lúc thay.</span></div>
<div class="kv"><span class="k">maxUnavailable (số Pod được thiếu tối đa)</span><span class="v">Được phép thiếu bao nhiêu Pod so với <code>replicas</code> trong lúc thay.</span></div>
<div class="kv"><span class="k">available (sẵn sàng thật)</span><span class="v">Pod đã Ready (sẵn sàng nhận khách) liên tục đủ <code>minReadySeconds</code> giây.</span></div>
<div class="kv"><span class="k">revision (số phiên bản triển khai)</span><span class="v">Mỗi khuôn Pod khác nhau là một ReplicaSet mang một số revision.</span></div>
</div>
<p>Với cuongthai.com hôm nay (Cloudflare → nginx → Docker Compose trên một VPS), việc "tráo" là một script chạy tay: kéo ảnh về, tạo lại container, rồi smoke-test (gọi thử vài đường dẫn quan trọng). Deployment đưa vào cụm hai việc: tráo dần từng Pod, và dừng tráo khi bản mới không lên được. Smoke-test thì vẫn là việc của bạn.</p>

<h3>2. Cái gì mới kích hoạt một lượt rollout?</h3>
<p>Quy tắc ngắn gọn từ tài liệu chính thức: rollout xảy ra <strong>khi và chỉ khi <code>spec.template</code></strong> (khuôn đúc Pod) thay đổi, ví dụ đổi ảnh, biến môi trường hay nhãn trong khuôn. Đổi <code>replicas</code> chỉ là co giãn: không rollout, không revision mới.</p>
<p>Ta có ba bản của <code>labflow-api</code>: v1, v2 và một bản cố tình gõ nhầm thẻ ảnh. Đây là bản v2 đầy đủ. Hai bản kia khác nó đúng hai dòng, <code>image</code> và <code>kubernetes.io/change-cause</code>: v1 là <code>image: nginx:1.27</code> và <code>"v1: nginx 1.27"</code>; v3 (<code>labflow-api-v3-hong.yaml</code>) là <code>image: nginx:1.28-khong-ton-tai</code> và <code>"v3: the anh go nham"</code>. Muốn tự chạy, hãy chuẩn bị tệp theo mục <strong>📦 Tệp của bài</strong> ở gần cuối trước.</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-2-rollout/labflow-api-v2.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
    tier: backend
  annotations:
    kubernetes.io/change-cause: "v2: nginx 1.28"
spec:
  replicas: 4
  revisionHistoryLimit: 10
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
      tier: backend
  template:
    metadata:
      labels:
        app: labflow-api
        tier: backend
    spec:
      containers:
        - name: api
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p>So với bài 2.1 có bốn điểm mới:</p>
<ul>
<li><code>strategy</code>: khai nhịp thay Pod.</li>
<li><code>minReadySeconds</code> và <code>progressDeadlineSeconds</code>: hai chiếc đồng hồ, giải thích ở mục 5 và 6.</li>
<li><code>readinessProbe</code> (phép thăm dò sẵn sàng): kubelet cứ 5 giây gọi <code>GET /</code>; chỉ khi trả lời thành công Pod mới được coi là Ready. Chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">bài 6.1</a>.</li>
<li><code>containerPort: 80</code>: ảnh <code>nginx</code> giữ chỗ nghe cổng 80, nên bài này khai đúng cổng 80 để probe gọi được.</li>
</ul>
<p>Annotation (ghi chú gắn vào đối tượng) <code>kubernetes.io/change-cause</code> là dòng mô tả sẽ hiện trong lịch sử rollout. Cờ <code>--record</code> ngày xưa đã bị đánh dấu lỗi thời.</p>
<p>Chương trình dưới đọc đúng các tệp YAML của bài, rồi nhờ <code>kubectl</code> client đổi ảnh <em>ngay trên tệp</em> (cờ <code>--local</code>, không cần cụm). Đây là phần chạy thật ở máy soạn:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/01-manifest.mjs</code></pre>
<div class="out">labflow-ns.yaml            Namespace/labflow-dev
labflow-api-v1.yaml        Deployment/labflow-api  image=nginx:1.27
labflow-api-v2.yaml        Deployment/labflow-api  image=nginx:1.28
labflow-api-v3-hong.yaml   Deployment/labflow-api  image=nginx:1.28-khong-ton-tai

spec.template v1 -&gt; v2 có đổi? CÓ =&gt; sinh một lượt rollout
chỉ đổi replicas 4 -&gt; 6, spec.template có đổi? KHÔNG =&gt; không rollout, không có revision mới

$ kubectl set image -f labflow-api-v1.yaml api=nginx:1.28 --local -o yaml | (lọc dòng image)
      - image: nginx:1.28</div>

<h3>3. Đổi maxSurge và maxUnavailable ra số Pod</h3>
<p>Cả hai nhận <strong>số nguyên</strong> hoặc <strong>phần trăm của replicas</strong>. Mặc định đều là <strong>25%</strong>. Phần lẻ được làm tròn theo hai hướng ngược nhau:</p>
<ul>
<li><code>maxSurge</code> làm tròn <strong>lên</strong> (rộng rãi hơn khi gọi thêm).</li>
<li><code>maxUnavailable</code> làm tròn <strong>xuống</strong> (khắt khe hơn khi cho thiếu).</li>
<li>Không được đặt cả hai bằng 0: không được thêm, cũng không được bớt, thì không thay được gì.</li>
</ul>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

Mặc định maxSurge=25%, maxUnavailable=25%:
replicas | surge | unavailable | tối đa tổng Pod | tối thiểu Pod phục vụ được
       1 |     1 |           0 |               2 | 1
       2 |     1 |           0 |               3 | 2
       3 |     1 |           0 |               4 | 3
       4 |     1 |           1 |               5 | 3
       5 |     2 |           1 |               7 | 4
      10 |     3 |           2 |              13 | 8

labflow-api-v2.yaml: replicas=4 maxSurge=1 maxUnavailable=0
  =&gt; tối đa 5 Pod, ít nhất 4 Pod phục vụ được

Hai ca đặc biệt:
  replicas=3 surge=0 unavailable=25% =&gt; surge=0, unavailable=1  (làm tròn ra 0 và 0, controller nâng unavailable lên 1)
  replicas=4 surge=0 unavailable=0 =&gt; TỪ CHỐI: maxSurge và maxUnavailable không được cùng bằng 0</div>
<p>Để ý hàng <code>replicas = 3</code>: 25% của 3 là 0,75. Surge làm tròn lên thành 1, unavailable làm tròn xuống thành 0. Vậy mặc định với 3 bản sao là "thêm trước, bớt sau". Ca <code>surge=0</code> và <code>25%</code> của 3 ra 0 và 0: mã controller (hàm <code>ResolveFenceposts</code>) tự nâng unavailable lên 1 để không kẹt.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "maxUnavailable: 0 nghĩa là chắc chắn không downtime".</strong> Con số này chỉ đếm Pod mà Kubernetes <em>cho là</em> sẵn sàng. Không có readinessProbe thì container vừa chạy đã được tính Ready, dù app còn đang nối cơ sở dữ liệu. Cách tránh: luôn đi cặp <code>maxUnavailable: 0</code> với một readinessProbe kiểm đúng thứ app cần, và cho app tắt êm khi nhận SIGTERM (tín hiệu "hãy dừng lại", xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>).</p></div>

<h3>4. Xem từng bước một lượt cập nhật</h3>
<p>Controller làm một vòng rất đơn giản, lặp đi lặp lại. Đây là hai phép tính nó dùng:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tăng ReplicaSet mới</span><span class="lz-d">Còn chỗ dưới trần <code>replicas + maxSurge</code> thì tạo thêm Pod mới, không quá <code>replicas</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ Pod mới sẵn sàng</span><span class="lz-d">Ready rồi giữ đủ <code>minReadySeconds</code> thì mới tính là available.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Giảm ReplicaSet cũ</span><span class="lz-d">Chỉ bớt khi số available còn lại không thấp hơn <code>replicas − maxUnavailable</code>. Pod cũ đang ốm bị dọn trước.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Lặp tới khi xong</span><span class="lz-d">Xong khi mọi Pod đều là bản mới, đều available và không còn Pod cũ.</span></div>
</div>
<p>Mô phỏng <code>03-rollout-sim.mjs</code> chép đúng các phép tính đó (hàm <code>NewRSNewReplicas</code> và <code>reconcileOldReplicaSets</code> trong mã nguồn release-1.35) và đọc <strong>chính <code>labflow-api-v2.yaml</code></strong>. Nó <em>bỏ qua</em> lập lịch, kéo ảnh, Pod đang tắt và mạng. Con số giây là giả định, không phải số đo:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/03-rollout-sim.mjs</code></pre>
<p>Trong bảng, "sẵn sàng" = <strong>available</strong> (đã Ready đủ <code>minReadySeconds</code>). Cột "đang trả lời được" đếm mọi Pod Ready, kể cả Pod chưa available. Các bảng cùng dạng ở phía sau cũng đọc như vậy.</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Running</span><span class="lz-v">Container đã chạy, probe chưa đạt. Chưa được đếm ở cột nào.</span></div>
<div class="lz-layer"><span class="lz-k">Ready</span><span class="lz-v">Probe đạt, Pod trả lời được. Được đếm vào "đang trả lời được", chưa được đếm vào "sẵn sàng".</span></div>
<div class="lz-layer"><span class="lz-k">available</span><span class="lz-v">Đã Ready liên tục đủ <code>minReadySeconds</code> (ở đây 10 giây). Được đếm ở cả hai; lúc này controller mới dựa vào nó để bớt một Pod cũ.</span></div>
</div>
<p>Ví dụ dòng giây 5: ReplicaSet cũ là <code>4 (4)</code>, ReplicaSet mới là <code>1 (1 / 0)</code>. Vậy có 4 + 1 = <strong>5 Pod đang trả lời được</strong>, nhưng chỉ 4 + 0 = <strong>4 Pod sẵn sàng (available)</strong>.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.
replicas=4 maxSurge=1 maxUnavailable=0 minReadySeconds=10

  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     5 | 4 (4)            | 1 (1 / 0)                 | 5
    15 | 3 (3)            | 2 (1 / 1)                 | 4
    20 | 3 (3)            | 2 (2 / 1)                 | 5
    30 | 2 (2)            | 3 (2 / 2)                 | 4
    35 | 2 (2)            | 3 (3 / 2)                 | 5
    45 | 1 (1)            | 4 (3 / 3)                 | 4
    50 | 1 (1)            | 4 (4 / 3)                 | 5
    60 | 0 (0)            | 4 (4 / 4)                 | 4

Xong ở giây 60. Tổng Pod cao nhất: 5. Số Pod sẵn sàng (available) thấp nhất: 4.

So năm cách cấu hình (cùng replicas, cùng thời gian khởi động):
cấu hình                       | tổng Pod cao nhất | sẵn sàng thấp nhất | xong ở giây
surge=1, unavailable=0         |                 5 |                  4 | 60
surge=0, unavailable=1         |                 4 |                  3 | 60
mặc định 25% / 25%             |                 5 |                  3 | 30
surge=100%, unavailable=0      |                 8 |                  4 | 15
strategy Recreate              |                 4 |                  0 | 15</div>
<p>Đọc dòng giây 5: Pod mới đã Ready nhưng chưa available (đang đếm đủ 10 giây), nên 4 Pod cũ chưa bị đụng. Giây 15 mới bớt một Pod cũ. Bảng so sánh cuối cho thấy đánh đổi:</p>
<table>
<thead><tr><th>Cấu hình</th><th>Được gì</th><th>Trả giá gì</th></tr></thead>
<tbody>
<tr><td>surge=1, unavailable=0</td><td>Không giảm năng lực phục vụ</td><td>Cần chỗ cho thêm 1 Pod, chạy lâu hơn</td></tr>
<tr><td>surge=0, unavailable=1</td><td>Không cần thêm tài nguyên</td><td>Thiếu 1 Pod suốt lượt thay</td></tr>
<tr><td>surge=100%, unavailable=0</td><td>Nhanh, năng lực không giảm</td><td>Cần gấp đôi tài nguyên; hai phiên bản cùng nhận khách</td></tr>
<tr><td>Recreate (xoá hết rồi tạo)</td><td>Không bao giờ có hai phiên bản cùng chạy</td><td>Có khoảng chết, available xuống 0</td></tr>
</tbody>
</table>
<p>Hệ quả quan trọng: với RollingUpdate, <strong>v1 và v2 cùng nhận request</strong> trong suốt lượt thay. API và schema của hai bản phải sống chung được. Nếu không thể (ví dụ app chỉ cho một bản ghi vào một volume), dùng <code>strategy.type: Recreate</code> và chấp nhận gián đoạn. Muốn chuyển khách theo tỉ lệ hoặc chuyển một phát, đó là canary và blue-green ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a>.</p>
<p>Thử đổi nhịp mà không sửa tệp:</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/03-rollout-sim.mjs --surge=0 --unavailable=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/
Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.
replicas=4 maxSurge=0 maxUnavailable=1 minReadySeconds=10

  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 3 (3)            | 1 (0 / 0)                 | 3
     5 | 3 (3)            | 1 (1 / 0)                 | 4
    15 | 2 (2)            | 2 (1 / 1)                 | 3
    20 | 2 (2)            | 2 (2 / 1)                 | 4
    30 | 1 (1)            | 3 (2 / 2)                 | 3
    35 | 1 (1)            | 3 (3 / 2)                 | 4
    45 | 0 (0)            | 4 (3 / 3)                 | 3
    50 | 0 (0)            | 4 (4 / 3)                 | 4
    60 | 0 (0)            | 4 (4 / 4)                 | 4

Xong ở giây 60. Tổng Pod cao nhất: 4. Số Pod sẵn sàng (available) thấp nhất: 3.</div>

<h3>5. Readiness và minReadySeconds: cái phanh thật sự</h3>
<p>Muốn thấy vì sao "chờ sẵn sàng" quan trọng, ta không cần Kubernetes. Chương trình dưới bật HTTP server thật trên 127.0.0.1, mỗi server cần 300 mili-giây khởi động (trước đó trả 503), rồi thay 4 bản v1 bằng 4 bản v2 trong khi khách gọi liên tục. Đây là phần cốt lõi:</p>
<pre><code class="language-javascript">for (let i = 0; i &lt; 4; i++) {                       <span class="tok-comment">// maxSurge=1, maxUnavailable=0</span>
  const fresh = await startPod(port++, 'v2');
  if (useReadiness) {
    while (!(await fetch(fresh.url + '/readyz')).ok) await sleep(25);
  }
  endpoints.push(fresh);                            <span class="tok-comment">// bắt đầu nhận khách</span>
  const old = endpoints.splice(endpoints.findIndex((p) =&gt; p !== fresh), 1)[0];
  await sleep(40);                                  <span class="tok-comment">// chờ request dở dang</span>
  await stopPod(old);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/06-http-zero-downtime.mjs</code></pre>
<div class="out">Thử nghiệm HTTP thật trên 127.0.0.1 (một lần chạy; con số đổi theo máy).
KHÔNG chờ readiness    tổng=48  v1=6  v2=17  lỗi=25
CHỜ /readyz trả 200    tổng=152  v1=71  v2=81  lỗi=0</div>
<p>Đo trên máy soạn (macOS arm64, Node 26.8.1), một lần chạy; máy bạn sẽ ra số khác. Điều giữ nguyên: <strong>cùng một thứ tự thay</strong>, chỉ thêm bước chờ readiness là hết lỗi. Bộ cân bằng tải ở đây là vài dòng tự viết. Trong cụm, việc đó thuộc về Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>): chỉ Pod Ready mới được nhận lưu lượng.</p>
<p><strong><code>minReadySeconds</code></strong> (mặc định 0) là thời gian thử thách: Pod mới phải Ready liên tục ngần ấy giây, không container nào chết, mới được tính available. Nó bắt được loại lỗi "lên được rồi mới chết".</p>

<h3>6. Khi bản mới hỏng: rollout kẹt chứ không tự lùi</h3>
<p><strong><code>progressDeadlineSeconds</code></strong> (hạn tiến độ, mặc định 600 giây) là câu hỏi: "bao lâu không nhích được bước nào thì coi là hỏng?". Quá hạn, Deployment ghi điều kiện <code>Progressing = False</code>, lý do <code>ProgressDeadlineExceeded</code>, và <code>kubectl rollout status</code> thoát với mã khác 0. <strong>Kubernetes không tự quay lui.</strong> Nó chỉ báo. Pipeline hoặc con người phải ra tay.</p>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/04-bad-release-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

=== A. Ảnh không tồn tại (nginx:1.28-khong-ton-tai): Pod mới không bao giờ Ready ===
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
   125 | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded
Kết cục: rollout KHÔNG xong, vẫn 4/4 Pod cũ trả lời. Kubernetes KHÔNG tự quay lui.

=== B. Ảnh chạy được rồi chết sau 15 giây, Deployment KHÔNG có readinessProbe ===
(không có probe thì container vừa chạy là Pod được coi Ready; bỏ qua việc kubelet khởi động lại)

-- minReadySeconds=0 --
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     1 | 3 (3)            | 2 (1 / 1)                 | 4
     2 | 2 (2)            | 3 (2 / 2)                 | 4
     3 | 1 (1)            | 4 (3 / 3)                 | 4
     4 | 0 (0)            | 4 (4 / 4)                 | 4
    16 | 0 (0)            | 4 (3 / 3)                 | 3
    17 | 0 (0)            | 4 (2 / 2)                 | 2
    18 | 0 (0)            | 4 (1 / 1)                 | 1
    19 | 0 (0)            | 4 (0 / 0)                 | 0
Rollout báo XONG ở giây 4; cuối cùng còn 0/4 Pod trả lời được.

-- minReadySeconds=30 --
  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được
     0 | 4 (4)            | 1 (0 / 0)                 | 4
     1 | 4 (4)            | 1 (1 / 0)                 | 5
    16 | 4 (4)            | 1 (0 / 0)                 | 4
   122 | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded
Rollout bị chặn lại; cuối cùng còn 4/4 Pod trả lời được.</div>
<p>Ca A là kịch bản may mắn: bản mới không bao giờ Ready nên không Pod cũ nào bị bớt. Khách không biết gì, nhưng đội bạn phải biết, nên pipeline cần chờ <code>rollout status</code>.</p>
<p>Ca B đáng sợ hơn nhiều. Không có probe và <code>minReadySeconds=0</code>, rollout <strong>báo XONG</strong> ở giây 4, rồi 15 giây sau cả bốn Pod chết. Thêm <code>minReadySeconds=30</code> thì cú chết xảy ra khi Pod còn trong thời gian thử thách, và 4 Pod cũ được giữ nguyên. Mô phỏng bỏ qua việc kubelet khởi động lại container; trên cụm thật, Pod chập chờn Ready có thể làm đồng hồ hạn tiến độ được tính lại, nên thời điểm quá hạn có thể muộn hơn.</p>
<div class="callout warn"><p><strong>Chọn hạn cho đúng:</strong> <code>progressDeadlineSeconds</code> phải lớn hơn <code>minReadySeconds</code>, và đủ rộng cho lần kéo ảnh chậm nhất. Bài đặt 120 giây để bạn không phải chờ lâu khi thực hành; đừng chép con số này lên production mà chưa đo.</p></div>

<h3>7. Lịch sử và quay lui: số revision không đi lùi</h3>
<p>Mỗi ReplicaSet cũ được giữ lại (ở 0 Pod) chính là "bản lưu" của một khuôn. <code>revisionHistoryLimit</code> mặc định 10. Đặt 0 thì ReplicaSet cũ bị dọn và <strong>không còn gì để quay lui</strong>.</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">rollout history</div><div class="lz-nsub">Liệt kê các revision kèm change-cause; thêm --revision=N để xem khuôn Pod của số đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">rollout undo</div><div class="lz-nsub">Chép khuôn của revision liền trước (hoặc --to-revision=N) vào Deployment.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Một rollout mới</div><div class="lz-nsub">Quay lui cũng đi theo maxSurge/maxUnavailable, dùng lại đúng ReplicaSet cũ.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Đổi số revision</div><div class="lz-nsub">ReplicaSet được dùng lại nhận số lớn nhất mới; số cũ của nó biến mất khỏi lịch sử.</div></div></div>
</div>
<pre><code class="language-bash">node chay/k8s-2-2-rollout/05-history-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/

&gt; apply v1
  tạo ReplicaSet mới ef09e65915, revision 1

&gt; apply v2
  tạo ReplicaSet mới bb9aaee55a, revision 2

&gt; apply v3-hong
  tạo ReplicaSet mới 7d4fa32eb9, revision 3

&gt; scale replicas=6
  chỉ đổi số bản sao =&gt; không revision mới
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    2        | v2: nginx 1.28          | nginx:1.28
    3        | v3: the anh go nham     | nginx:1.28-khong-ton-tai   &lt;= đang chạy

&gt; rollout undo
  dùng LẠI ReplicaSet bb9aaee55a: revision 2 đổi thành 4
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    3        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    4        | v2: nginx 1.28          | nginx:1.28   &lt;= đang chạy

&gt; rollout undo (gõ lần nữa)
  dùng LẠI ReplicaSet 7d4fa32eb9: revision 3 đổi thành 5
    revision | change-cause            | ảnh
    1        | v1: nginx 1.27          | nginx:1.27
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai   &lt;= đang chạy

&gt; rollout undo --to-revision=1
  dùng LẠI ReplicaSet ef09e65915: revision 1 đổi thành 6
    revision | change-cause            | ảnh
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    6        | v1: nginx 1.27          | nginx:1.27   &lt;= đang chạy

&gt; rollout undo --to-revision=2 (số này đã biến mất)
  không tìm thấy revision 2 để quay lui

&gt; rollout restart
  tạo ReplicaSet mới 8eae55674d, revision 7
    revision | change-cause            | ảnh
    4        | v2: nginx 1.28          | nginx:1.28
    5        | v3: the anh go nham     | nginx:1.28-khong-ton-tai
    6        | v1: nginx 1.27          | nginx:1.27
    7        | v1: nginx 1.27          | nginx:1.27   &lt;= đang chạy

Số ReplicaSet đang giữ: 4; số bản sao hiện tại: 6 (quay lui không đổi con số này).</div>
<p>Ba điều rút ra:</p>
<ul>
<li><strong>Gõ <code>undo</code> hai lần là quay lại bản hỏng.</strong> "Liền trước" lúc đó chính là bản vừa bỏ. Khi cần chắc chắn, xem history rồi dùng <code>--to-revision</code>.</li>
<li><strong>Quay lui chỉ khôi phục khuôn Pod.</strong> <code>replicas</code> giữ nguyên. ConfigMap, Secret, Service, dữ liệu trong cơ sở dữ liệu không quay theo.</li>
<li><strong><code>rollout restart</code></strong> thay Pod dù ảnh không đổi, bằng cách ghi thời điểm vào annotation của khuôn. Khuôn đổi nên đó là một revision mới.</li>
</ul>
<p>Còn hai tình huống hay gặp. <em>Đẩy bản mới khi lượt cũ chưa xong</em> (rollover): Deployment tạo ReplicaSet cho bản mới nhất và coi lượt dang dở là "cũ". <em><code>kubectl rollout pause</code></em>: tạm ngưng, đổi vài thứ trong khuôn rồi <code>resume</code> để chỉ rollout một lần; đang pause thì chưa <code>undo</code> được.</p>

<h3>8. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl</span><span class="lz-v">Gửi khuôn mới. <code>undo</code> cũng chỉ là gửi lại một khuôn cũ.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Kiểm hợp lệ, lưu Deployment và các ReplicaSet kèm số revision.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment controller</span><span class="lz-v">Trong kube-controller-manager: tính surge/unavailable, tăng RS mới, giảm RS cũ, cập nhật điều kiện Progressing và Available.</span></div>
<div class="lz-layer"><span class="lz-k">ReplicaSet controller</span><span class="lz-v">Tạo và xoá Pod cho đúng số mà Deployment controller đặt.</span></div>
<div class="lz-layer"><span class="lz-k">kube-scheduler</span><span class="lz-v">Chọn node cho Pod mới. Không đủ chỗ cho Pod surge thì Pod Pending và rollout đứng lại.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Kéo ảnh, chạy container, chạy readinessProbe, báo Ready.</span></div>
<div class="lz-layer"><span class="lz-k">Service / kube-proxy</span><span class="lz-v">Chỉ đưa lưu lượng tới Pod Ready (học ở chương 3). CoreDNS không tham gia bước thay Pod.</span></div>
</div>

<h3>9. Tự tay làm trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Lưu các tệp YAML theo mục <strong>📦 Tệp của bài</strong>, rồi <code>cd chay/k8s-2-2-rollout</code> và chạy:</p>
<pre><code class="language-bash">kubectl apply -f labflow-ns.yaml
kubectl apply -f labflow-api-v1.yaml
kubectl rollout status deployment/labflow-api -n labflow-dev
<span class="tok-comment"># cửa sổ terminal THỨ HAI: để chạy và quan sát</span>
kubectl get rs -n labflow-dev --watch
<span class="tok-comment"># quay lại cửa sổ đầu</span>
kubectl apply -f labflow-api-v2.yaml
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev
kubectl get deploy labflow-api -n labflow-dev
kubectl get deploy labflow-api -n labflow-dev -o jsonpath='{.spec.template.spec.containers[0].image}'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> cửa sổ <code>--watch</code> cho thấy ReplicaSet mới tăng dần và ReplicaSet cũ giảm dần, tổng số Pod mong muốn không quá 5; <code>rollout status</code> kết thúc với thông báo đã triển khai thành công; <code>history</code> có hai revision kèm hai dòng change-cause. <strong>Đạt khi:</strong> <code>get deploy</code> báo READY 4/4 và lệnh jsonpath in <code>nginx:1.28</code>.</p></div>
<p>Giờ thả bản hỏng rồi quay lui:</p>
<pre><code class="language-bash">kubectl apply -f labflow-api-v3-hong.yaml
kubectl get pods -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-dev
echo $?   <span class="tok-comment"># mã thoát của lệnh ngay trên</span>
kubectl describe deployment labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev
<span class="tok-comment"># quay lui về bản liền trước</span>
kubectl rollout undo deployment/labflow-api -n labflow-dev
kubectl rollout status deployment/labflow-api -n labflow-dev
kubectl rollout history deployment/labflow-api -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> đúng một Pod mới ở trạng thái <code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code> (kéo ảnh hỏng, đang chờ thử lại), bốn Pod cũ vẫn Running và Ready 1/1; sau khoảng hạn 120 giây, <code>rollout status</code> báo vượt hạn tiến độ và <code>echo $?</code> in số khác 0; <code>describe</code> có điều kiện Progressing False với lý do <code>ProgressDeadlineExceeded</code>. Sau <code>undo</code>, Pod lỗi biến mất. <strong>Đạt khi:</strong> ảnh trở lại <code>nginx:1.28</code> và history có một số revision mới, còn số 2 không còn.</p></div>

<h3>10. "Nếu… thì sao?"</h3>
<ul>
<li><strong>Sửa ConfigMap (tệp cấu hình) mà Pod không đổi?</strong> Khuôn Pod không đổi nên không có rollout. Dùng <code>rollout restart</code>, hoặc cách gắn mã băm vào tên ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">bài Kustomize 4.4</a>.</li>
<li><strong>Đẩy ảnh mới nhưng giữ nguyên thẻ (tag)?</strong> Chuỗi <code>image:</code> không đổi nên <code>apply</code> không làm gì. Mỗi bản một thẻ riêng, ví dụ theo mã commit.</li>
<li><strong>Cụm hết chỗ cho Pod surge?</strong> Pod mới nằm Pending. Với <code>maxUnavailable: 0</code> rollout đứng yên tới khi quá hạn.</li>
<li><strong>Số Pod nhiều hơn replicas + maxSurge?</strong> Có thể, trong chốc lát: Pod đang tắt không được tính vào hai giới hạn này. Nhớ chừa tài nguyên và số kết nối cơ sở dữ liệu.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>rollout undo</code> xong là hết việc.</strong> Cụm đã lùi nhưng tệp YAML trong Git vẫn ghi bản hỏng. Lần <code>kubectl apply</code> kế tiếp (của bạn, đồng đội hay CI) đưa bản hỏng trở lại. Cách tránh: coi <code>undo</code> là cầm máu, rồi <code>git revert</code> manifest ngay. Với GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>), quay lui đúng nghĩa là revert trong Git.</p></div>

<h3>11. Đối chiếu với cuongthai.com, và khi nào KHÔNG cần</h3>
<div class="note-ct"><p><strong>18/08/2026:</strong> ảnh backend dựng nhầm Dockerfile, build và tráo đều xanh rồi backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Với Deployment có readinessProbe và <code>maxUnavailable: 0</code>, Pod mới kiểu đó không đạt available, nên bản cũ tiếp tục phục vụ. <strong>03/07/2026:</strong> schema đi sau ảnh mới gây lỗi 500. Rolling update <em>không</em> chữa được; đó là việc của thứ tự migration. <strong>06/07/2026:</strong> hai lượt deploy đua nhau. Cụm sẽ rollover sang khuôn được gửi sau cùng, nhưng không biết khuôn đó có mới hơn về mã hay không; vẫn cần một đường deploy duy nhất. <strong>02/07/2026:</strong> bản build cũ thiếu route. Probe gọi <code>/</code> vẫn xanh, nên smoke-test vẫn cần.</p></div>
<p>Với một VPS và Compose, script tráo container cộng smoke-test và thẻ ảnh cũ còn kéo được là đủ cho đồ án SWP391 hay một web cá nhân chấp nhận vài giây gián đoạn. Cơ chế này đáng dùng khi bạn chạy nhiều bản sao, deploy thường xuyên, không được phép gián đoạn, và đã có cụm vì những lý do khác. Dựng cụm chỉ để có <code>rollout undo</code> thì không đáng.</p>

<h3>12. Góc kẻ xấu và giới hạn của nút quay lui</h3>
<p>Ai sửa được Deployment là thay được mã đang chạy: một lệnh đổi ảnh sang ảnh lạ, và Kubernetes ngoan ngoãn rollout nó đúng nhịp. Dòng change-cause là chữ tự do, ai ghi gì cũng được, nên <strong>không phải nhật ký kiểm toán</strong>. Lịch sử revision cũng giữ cả ảnh cũ có lỗ hổng: quay lui có thể mang lỗ hổng đã vá trở lại. Cách phòng: quyền tối thiểu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), chỉ cho phép ảnh tin cậy (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-4-chuoi-cung-ung">bài 8.4</a>), manifest đi qua review.</p>
<p>Cũng nên nhớ <code>rollout undo</code> chỉ lùi <em>ứng dụng</em>. Ngày 14/03/2023, Reddit sập nhiều giờ khi nâng cụm từ 1.23 lên 1.24 (sự cố "Pi-Day", có trong danh mục <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>): một cấu hình mạng chọn node theo nhãn mà bản mới không còn. Không lệnh rollout nào lùi được một lần nâng cấp cụm. Bài học: mỗi loại thay đổi cần đường lùi riêng, chuẩn bị trước.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
<li>Manifest nằm trong Git, đổi thẻ ảnh bằng pull request; production deploy qua CI hoặc GitOps, không <code>apply</code> tay.</li>
<li>Pipeline chạy <code>kubectl rollout status --timeout=…</code> sau khi apply và coi mã thoát khác 0 là deploy hỏng, rồi chạy smoke-test.</li>
<li>Môi trường dev/staging/prod tách namespace hoặc tách cụm; dev thường chỉ được đọc production.</li>
<li>Runbook (sổ tay xử lý sự cố) ghi sẵn: xem <code>history</code>, <code>undo --to-revision</code>, rồi revert trong Git; ai được quyền bấm.</li>
<li>Migration tách bước tương thích ngược, thường chạy bằng Job (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>).</li>
<li>Nâng cấp cụm theo lịch, vì mỗi bản minor chỉ được vá khoảng một năm.</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher): "maxSurge và maxUnavailable là gì?"</strong><br>Mẫu: "Surge là số Pod được dư thêm, unavailable là số Pod được thiếu trong lúc cập nhật; mặc định cùng 25%, surge làm tròn lên, unavailable làm tròn xuống." Hỏi tiếp: <em>vì sao làm tròn ngược nhau?</em> Để với ít bản sao vẫn thay được mà không hạ năng lực. Lỗi hay gặp: nói 25% của 3 là 1 Pod được thiếu (đúng là 0).</p>
<p><strong>2 (fresher): "Deploy không downtime trên Kubernetes ra sao?"</strong><br>Mẫu: "RollingUpdate với maxUnavailable 0, readinessProbe đúng, app tắt êm khi SIGTERM, hai phiên bản tương thích nhau." Hỏi tiếp: <em>thiếu readinessProbe thì sao?</em> Pod được tính Ready quá sớm và nhận khách khi chưa phục vụ được. Lỗi hay gặp: chỉ trả lời "dùng Deployment".</p>
<p><strong>3 (1–2 năm): "Rollout kẹt, bạn làm gì?"</strong><br>Mẫu: "<code>rollout status</code>, xem ReplicaSet và Pod mới, <code>describe</code> đọc events, <code>logs</code>; nếu đang ảnh hưởng thì undo trước, điều tra sau, rồi sửa Git." Hỏi tiếp: <em>Kubernetes có tự lùi khi quá hạn không?</em> Không, chỉ đặt điều kiện. Lỗi hay gặp: tin rằng progressDeadlineSeconds tự rollback.</p>
<p><strong>4 (3+ năm): "Khi nào rolling update là lựa chọn sai?"</strong><br>Mẫu: "Khi hai phiên bản không được cùng chạy, khi cần đo trên một phần nhỏ người dùng, hoặc cần chuyển và lùi tức thì." Hỏi tiếp: <em>thay bằng gì?</em> Recreate, canary, blue-green, hoặc cờ tính năng. Lỗi hay gặp: đổi schema phá vỡ trong cùng một rollout.</p>

<h3>📦 Tệp của bài: chép về máy trước</h3>
<p>Bài không có link tải: mọi tệp mà bài chạy đều được in ở đây (bản v2 nằm ở mục 2). Chuẩn bị một lần, <strong>trước khi</strong> chạy bất cứ lệnh nào trong bài. Cần Node 22 trở lên; riêng <code>01-manifest.mjs</code> và mục 9 cần thêm <code>kubectl</code>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo thư mục</span><span class="lz-d">Tạo một thư mục dự án, bên trong có <code>chay/k8s-2-2-rollout/</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cài js-yaml</span><span class="lz-d">Thư viện duy nhất cần cài; các chương trình dùng nó để đọc YAML.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Lưu các tệp</span><span class="lz-d">Lưu từng khối dưới đây vào thư mục đó, đúng tên ghi ở tiêu đề.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Chạy</span><span class="lz-d">Đứng ở thư mục dự án mà chạy <code>node chay/k8s-2-2-rollout/…</code>.</span></div>
</div>
<pre><code class="language-bash"><span class="tok-comment"># chạy ở nơi bạn muốn đặt bài</span>
mkdir -p labflow-rollout/chay/k8s-2-2-rollout
cd labflow-rollout
npm init -y
npm install js-yaml@4
<span class="tok-comment"># kiểm tra: sau khi lưu đủ tệp, lệnh này in bảng surge</span>
node chay/k8s-2-2-rollout/02-surge-math.mjs</code></pre>
<p>Sau bước 3, thư mục trông như sau:</p>
<pre><code class="language-text">labflow-rollout/
  package.json
  node_modules/
  chay/k8s-2-2-rollout/
    labflow-ns.yaml
    labflow-api-v1.yaml  labflow-api-v2.yaml  labflow-api-v3-hong.yaml
    rollout-core.mjs
    01-manifest.mjs      02-surge-math.mjs    03-rollout-sim.mjs
    04-bad-release-sim.mjs  05-history-sim.mjs  06-http-zero-downtime.mjs</code></pre>
<h4>Namespace</h4>
<h4>labflow-ns.yaml</h4>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-2-2-rollout/labflow-ns.yaml</span>
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<h4>v1 và v3: chép từ v2 rồi đổi hai dòng</h4>
<p>Chép <code>labflow-api-v2.yaml</code> (mục 2) thành hai bản với tên dưới đây. Ở mỗi bản <strong>chỉ</strong> đổi đúng hai dòng này và giữ nguyên thụt lề:</p>
<table>
<thead><tr><th>Tệp</th><th>Dòng <code>kubernetes.io/change-cause</code> (dưới <code>metadata.annotations</code>)</th><th>Dòng <code>image</code> (dưới <code>containers</code>)</th></tr></thead>
<tbody>
<tr><td><code>labflow-api-v2.yaml</code></td><td><code>kubernetes.io/change-cause: "v2: nginx 1.28"</code></td><td><code>image: nginx:1.28</code></td></tr>
<tr><td><code>labflow-api-v1.yaml</code></td><td><code>kubernetes.io/change-cause: "v1: nginx 1.27"</code></td><td><code>image: nginx:1.27</code></td></tr>
<tr><td><code>labflow-api-v3-hong.yaml</code></td><td><code>kubernetes.io/change-cause: "v3: the anh go nham"</code></td><td><code>image: nginx:1.28-khong-ton-tai</code></td></tr>
</tbody>
</table>
<h4>Các chương trình</h4>
<p><code>rollout-core.mjs</code> không chạy trực tiếp: <code>02</code>, <code>03</code> và <code>04</code> nạp nó vào, nên phải để cùng thư mục.</p>
<h4>rollout-core.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// rollout-core.mjs — lõi mô phỏng, chép đúng phép tính của Deployment controller</span>
<span class="tok-comment">// (pkg/controller/deployment: ResolveFenceposts, NewRSNewReplicas, reconcileOldReplicaSets).</span>
const isZero = (v) =&gt; v === 0 || v === '0%';
const scaled = (v, n, up) =&gt;
  typeof v === 'string' &amp;&amp; v.endsWith('%')
    ? (up ? Math.ceil : Math.floor)((parseInt(v, 10) * n) / 100)
    : Number(v);

export function resolve(replicas, maxSurge = '25%', maxUnavailable = '25%') {
  if (isZero(maxSurge) &amp;&amp; isZero(maxUnavailable))
    throw new Error('maxSurge và maxUnavailable không được cùng bằng 0');
  const surge = scaled(maxSurge, replicas, true);
  let unavailable = scaled(maxUnavailable, replicas, false);
  const fencepost = surge === 0 &amp;&amp; unavailable === 0;
  if (fencepost) unavailable = 1;
  return { surge, unavailable: Math.min(unavailable, replicas), fencepost };
}

<span class="tok-comment">// Một "thế giới" nhỏ: ReplicaSet cũ và mới, mỗi Pod có thời điểm sinh ra.</span>
<span class="tok-comment">// kind: 'ok' = sẵn sàng sau startup giây; 'never' = không bao giờ Ready;</span>
<span class="tok-comment">//       'crash' = Ready sau startup giây rồi chết sau liveFor giây (bỏ qua việc khởi động lại).</span>
export function simulate(opt) {
  const { replicas, strategy = 'RollingUpdate', minReady = 0, deadline = 600,
    startup = 5, newKind = 'ok', liveFor = 15, step = 5, horizon = 300 } = opt;
  const { surge, unavailable } = strategy === 'Recreate'
    ? { surge: 0, unavailable: 0 }
    : resolve(replicas, opt.maxSurge, opt.maxUnavailable);
  const old = { kind: 'ok', pods: Array.from({ length: replicas }, () =&gt; ({ born: -1000 })) };
  const neu = { kind: newKind, pods: [] };
  const ready = (rs, p, t) =&gt; {
    const age = t - p.born;
    if (rs.kind === 'never') return false;
    if (rs.kind === 'crash') return age &gt;= startup &amp;&amp; age &lt; startup + liveFor;
    return age &gt;= startup;
  };
  const available = (rs, p, t) =&gt; ready(rs, p, t) &amp;&amp; t - p.born &gt;= startup + minReady;
  const nAvail = (rs, t) =&gt; rs.pods.filter((p) =&gt; available(rs, p, t)).length;
  const nReady = (rs, t) =&gt; rs.pods.filter((p) =&gt; ready(rs, p, t)).length;
  <span class="tok-comment">// ReplicaSet thu nhỏ: xoá Pod chưa sẵn sàng trước</span>
  const shrink = (rs, k, t) =&gt; {
    rs.pods.sort((a, b) =&gt; available(rs, a, t) - available(rs, b, t) || b.born - a.born);
    rs.pods.splice(0, k);
  };

  function sync(t) {
    if (strategy === 'Recreate') {
      if (old.pods.length) { old.pods = []; return true; }
      if (neu.pods.length &lt; replicas) {
        while (neu.pods.length &lt; replicas) neu.pods.push({ born: t });
        return true;
      }
      return false;
    }
    <span class="tok-comment">// 1) tăng ReplicaSet mới nếu còn chỗ dưới trần replicas + surge</span>
    const total = old.pods.length + neu.pods.length;
    const up = Math.min(replicas + surge - total, replicas - neu.pods.length);
    if (up &gt; 0) {
      for (let i = 0; i &lt; up; i++) neu.pods.push({ born: t });
      return true;
    }
    <span class="tok-comment">// 2) giảm ReplicaSet cũ nếu không phá mức sẵn sàng tối thiểu</span>
    if (!old.pods.length) return false;
    const minAvailable = replicas - unavailable;
    const maxDown = total - minAvailable - (neu.pods.length - nAvail(neu, t));
    if (maxDown &lt;= 0) return false;
    const unhealthy = Math.min(maxDown, old.pods.length - nAvail(old, t));
    if (unhealthy &gt; 0) shrink(old, unhealthy, t);
    const spare = nAvail(old, t) + nAvail(neu, t) - minAvailable;
    const down = Math.min(Math.max(spare, 0), old.pods.length);
    if (down &gt; 0) shrink(old, down, t);
    return unhealthy + down &gt; 0;
  }

  const rows = [];
  let last = '', prev = null, lastProgress = 0, completeAt = null, timedOutAt = null;
  let minReadySeen = replicas, maxTotal = replicas;
  for (let t = 0; t &lt;= horizon; t += step) {
    let guard = 0;
    while (sync(t) &amp;&amp; guard++ &lt; 100) {
      minReadySeen = Math.min(minReadySeen, nAvail(old, t) + nAvail(neu, t));
      maxTotal = Math.max(maxTotal, old.pods.length + neu.pods.length);
    }
    const s = { t, old: old.pods.length, oldAvail: nAvail(old, t), neu: neu.pods.length,
      neuReady: nReady(neu, t), neuAvail: nAvail(neu, t) };
    s.avail = s.oldAvail + s.neuAvail;
    s.serving = nReady(old, t) + s.neuReady;
    minReadySeen = Math.min(minReadySeen, s.avail);
    const key = [s.old, s.oldAvail, s.neu, s.neuReady, s.neuAvail].join();
    if (key !== last) { rows.push(s); last = key; }
    <span class="tok-comment">// "có tiến triển": thêm Pod mới, bớt Pod cũ, thêm Pod Ready/Available</span>
    const tot = { upd: s.neu, old: s.old, ready: s.serving, avail: s.avail };
    if (!prev || tot.upd &gt; prev.upd || tot.old &lt; prev.old || tot.ready &gt; prev.ready || tot.avail &gt; prev.avail) lastProgress = t;
    prev = tot;
    if (completeAt === null &amp;&amp; s.old === 0 &amp;&amp; s.neu === replicas &amp;&amp; s.neuAvail === replicas) completeAt = t;
    if (completeAt === null &amp;&amp; timedOutAt === null &amp;&amp; t - lastProgress &gt; deadline) { timedOutAt = t; rows.push({ ...s, timeout: true }); }
  }
  const end = rows.at(-1);
  return { rows, surge, unavailable, minAvail: minReadySeen, maxTotal, completeAt, timedOutAt, end };
}

export function printRows(rows, upTo = Infinity) {
  console.log('  t(s) | RS cũ (sẵn sàng) | RS mới (Ready / sẵn sàng) | đang trả lời được');
  for (const r of rows.filter((x) =&gt; x.t &lt;= upTo)) {
    if (r.timeout) { console.log(&#96;&#36;{String(r.t).padStart(6)} | quá hạn tiến độ: Progressing=False, reason=ProgressDeadlineExceeded&#96;); continue; }
    console.log(&#96;&#36;{String(r.t).padStart(6)} | &#36;{&#96;&#36;{r.old} (&#36;{r.oldAvail})&#96;.padEnd(16)} | &#36;{&#96;&#36;{r.neu} (&#36;{r.neuReady} / &#36;{r.neuAvail})&#96;.padEnd(25)} | &#36;{r.serving}&#96;);
  }
}</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 01-manifest.mjs — đọc đúng các tệp YAML của bài, xem "cái gì đổi" giữa v1 và v2,</span>
<span class="tok-comment">// và để kubectl client (không cần cụm) đổi ảnh trên tệp tại máy.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const load = (f) =&gt; yaml.load(fs.readFileSync(dir + f, 'utf8'));
const files = ['labflow-ns.yaml', 'labflow-api-v1.yaml', 'labflow-api-v2.yaml', 'labflow-api-v3-hong.yaml'];
for (const f of files) {
  const d = load(f);
  const img = d.spec?.template?.spec.containers[0].image;
  console.log(&#96;&#36;{f.padEnd(26)} &#36;{d.kind}/&#36;{d.metadata.name}&#36;{img ? '  image=' + img : ''}&#96;);
}

const v1 = load('labflow-api-v1.yaml');
const v2 = load('labflow-api-v2.yaml');
const changed = JSON.stringify(v1.spec.template) !== JSON.stringify(v2.spec.template);
console.log(&#96;&#92;nspec.template v1 -&gt; v2 có đổi? &#36;{changed ? 'CÓ =&gt; sinh một lượt rollout' : 'KHÔNG =&gt; không rollout'}&#96;);
const scaled = structuredClone(v1);
scaled.spec.replicas = 6;
console.log(&#96;chỉ đổi replicas 4 -&gt; 6, spec.template có đổi? &#36;{JSON.stringify(v1.spec.template) !== JSON.stringify(scaled.spec.template) ? 'CÓ' : 'KHÔNG =&gt; không rollout, không có revision mới'}&#96;);

console.log('&#92;n$ kubectl set image -f labflow-api-v1.yaml api=nginx:1.28 --local -o yaml | (lọc dòng image)');
const out = execFileSync('kubectl', ['set', 'image', '-f', dir + 'labflow-api-v1.yaml', 'api=nginx:1.28', '--local', '-o', 'yaml'], {
  env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' },
  encoding: 'utf8',
});
console.log(out.split('&#92;n').filter((l) =&gt; l.includes('image:')).join('&#92;n'));</code></pre>
<h4>02-surge-math.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 02-surge-math.mjs — đổi maxSurge / maxUnavailable ra SỐ POD.</span>
<span class="tok-comment">// Theo tài liệu: maxSurge làm tròn LÊN, maxUnavailable làm tròn XUỐNG.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { resolve } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v2.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('&#92;nMặc định maxSurge=25%, maxUnavailable=25%:');
console.log('replicas | surge | unavailable | tối đa tổng Pod | tối thiểu Pod phục vụ được');
for (const n of [1, 2, 3, 4, 5, 10]) {
  const r = resolve(n, '25%', '25%');
  console.log(&#96;&#36;{String(n).padStart(8)} | &#36;{String(r.surge).padStart(5)} | &#36;{String(r.unavailable).padStart(11)} | &#36;{String(n + r.surge).padStart(15)} | &#36;{n - r.unavailable}&#96;);
}

const ru = d.spec.strategy.rollingUpdate;
const mine = resolve(d.spec.replicas, ru.maxSurge, ru.maxUnavailable);
console.log(&#96;&#92;nlabflow-api-v2.yaml: replicas=&#36;{d.spec.replicas} maxSurge=&#36;{ru.maxSurge} maxUnavailable=&#36;{ru.maxUnavailable}&#96;);
console.log(&#96;  =&gt; tối đa &#36;{d.spec.replicas + mine.surge} Pod, ít nhất &#36;{d.spec.replicas - mine.unavailable} Pod phục vụ được&#96;);

console.log('&#92;nHai ca đặc biệt:');
for (const [n, s, u] of [[3, 0, '25%'], [4, 0, 0]]) {
  try {
    const r = resolve(n, s, u);
    console.log(&#96;  replicas=&#36;{n} surge=&#36;{s} unavailable=&#36;{u} =&gt; surge=&#36;{r.surge}, unavailable=&#36;{r.unavailable}&#36;{r.fencepost ? '  (làm tròn ra 0 và 0, controller nâng unavailable lên 1)' : ''}&#96;);
  } catch (e) {
    console.log(&#96;  replicas=&#36;{n} surge=&#36;{s} unavailable=&#36;{u} =&gt; TỪ CHỐI: &#36;{e.message}&#96;);
  }
}</code></pre>
<h4>03-rollout-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 03-rollout-sim.mjs — từng bước một lượt cập nhật dần, đọc CHÍNH labflow-api-v2.yaml.</span>
<span class="tok-comment">// Thử: node 03-rollout-sim.mjs --surge=0 --unavailable=1   (đè giá trị trong YAML)</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { simulate, printRows } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v2.yaml', 'utf8'));
const arg = Object.fromEntries(process.argv.slice(2).map((a) =&gt; a.replace(/^--/, '').split('=')));
const val = (v) =&gt; (v === undefined ? undefined : v.endsWith('%') ? v : Number(v));

const base = {
  replicas: val(arg.replicas) ?? d.spec.replicas,
  maxSurge: val(arg.surge) ?? d.spec.strategy.rollingUpdate.maxSurge,
  maxUnavailable: val(arg.unavailable) ?? d.spec.strategy.rollingUpdate.maxUnavailable,
  minReady: d.spec.minReadySeconds,
  deadline: d.spec.progressDeadlineSeconds,
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log('Giả định: Pod mới Ready sau 5 giây; bước thời gian 5 giây; KHÔNG tính Pod đang tắt (Terminating), lập lịch, kéo ảnh.');
console.log(&#96;replicas=&#36;{base.replicas} maxSurge=&#36;{base.maxSurge} maxUnavailable=&#36;{base.maxUnavailable} minReadySeconds=&#36;{base.minReady}&#92;n&#96;);
const r = simulate(base);
printRows(r.rows);
console.log(&#96;&#92;nXong ở giây &#36;{r.completeAt}. Tổng Pod cao nhất: &#36;{r.maxTotal}. Số Pod sẵn sàng (available) thấp nhất: &#36;{r.minAvail}.&#96;);

if (!process.argv[2]) {
  console.log('&#92;nSo năm cách cấu hình (cùng replicas, cùng thời gian khởi động):');
  console.log('cấu hình                       | tổng Pod cao nhất | sẵn sàng thấp nhất | xong ở giây');
  const cases = [
    ['surge=1, unavailable=0', { maxSurge: 1, maxUnavailable: 0 }],
    ['surge=0, unavailable=1', { maxSurge: 0, maxUnavailable: 1 }],
    ['mặc định 25% / 25%', { maxSurge: '25%', maxUnavailable: '25%' }],
    ['surge=100%, unavailable=0', { maxSurge: '100%', maxUnavailable: 0 }],
    ['strategy Recreate', { strategy: 'Recreate' }],
  ];
  for (const [name, o] of cases) {
    const x = simulate({ ...base, ...o });
    console.log(&#96;&#36;{name.padEnd(30)} | &#36;{String(x.maxTotal).padStart(17)} | &#36;{String(x.minAvail).padStart(18)} | &#36;{x.completeAt}&#96;);
  }
}</code></pre>
<h4>04-bad-release-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 04-bad-release-sim.mjs — hai kiểu bản phát hành hỏng.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';
import { simulate, printRows } from './rollout-core.mjs';

const dir = fileURLToPath(new URL('.', import.meta.url));
const d = yaml.load(fs.readFileSync(dir + 'labflow-api-v3-hong.yaml', 'utf8'));
const base = {
  replicas: d.spec.replicas,
  maxSurge: d.spec.strategy.rollingUpdate.maxSurge,
  maxUnavailable: d.spec.strategy.rollingUpdate.maxUnavailable,
  deadline: d.spec.progressDeadlineSeconds,
};

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
console.log(&#96;&#92;n=== A. Ảnh không tồn tại (&#36;{d.spec.template.spec.containers[0].image}): Pod mới không bao giờ Ready ===&#96;);
const a = simulate({ ...base, minReady: d.spec.minReadySeconds, newKind: 'never', horizon: 150 });
printRows(a.rows);
console.log(&#96;Kết cục: rollout &#36;{a.completeAt === null ? 'KHÔNG xong' : 'xong'}, vẫn &#36;{a.end.serving}/&#36;{base.replicas} Pod cũ trả lời. Kubernetes KHÔNG tự quay lui.&#96;);

console.log('&#92;n=== B. Ảnh chạy được rồi chết sau 15 giây, Deployment KHÔNG có readinessProbe ===');
console.log('(không có probe thì container vừa chạy là Pod được coi Ready; bỏ qua việc kubelet khởi động lại)');
for (const minReady of [0, 30]) {
  const b = simulate({ ...base, minReady, newKind: 'crash', startup: 1, liveFor: 15, step: 1, horizon: 150 });
  console.log(&#96;&#92;n-- minReadySeconds=&#36;{minReady} --&#96;);
  printRows(b.rows, minReady === 0 ? 40 : 150);
  console.log(&#96;Rollout &#36;{b.completeAt === null ? 'bị chặn lại' : &#96;báo XONG ở giây &#36;{b.completeAt}&#96;}; cuối cùng còn &#36;{b.end.serving}/&#36;{base.replicas} Pod trả lời được.&#96;);
}</code></pre>
<h4>05-history-sim.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 05-history-sim.mjs — revision, rollout history và undo được tính thế nào.</span>
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import crypto from 'node:crypto';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const load = (f) =&gt; yaml.load(fs.readFileSync(dir + f, 'utf8'));
const v1 = load('labflow-api-v1.yaml'), v2 = load('labflow-api-v2.yaml'), v3 = load('labflow-api-v3-hong.yaml');
const hash = (t) =&gt; crypto.createHash('sha256').update(JSON.stringify(t)).digest('hex').slice(0, 10);

const sets = new Map(); <span class="tok-comment">// mã băm khuôn -&gt; ReplicaSet</span>
let current = null, replicas = 0;
const maxRev = () =&gt; Math.max(0, ...[...sets.values()].map((r) =&gt; r.revision));
const byRev = () =&gt; [...sets.values()].sort((a, b) =&gt; a.revision - b.revision);

function setTemplate(template, cause) {
  const h = hash(template);
  if (current === h) return 'khuôn không đổi =&gt; không rollout, không revision mới';
  const reused = sets.has(h);
  const was = sets.get(h)?.revision;
  sets.set(h, { hash: h, template, cause, revision: maxRev() + 1 });
  current = h;
  return reused
    ? &#96;dùng LẠI ReplicaSet &#36;{h}: revision &#36;{was} đổi thành &#36;{sets.get(h).revision}&#96;
    : &#96;tạo ReplicaSet mới &#36;{h}, revision &#36;{sets.get(h).revision}&#96;;
}
const apply = (m) =&gt; { replicas = m.spec.replicas; return setTemplate(m.spec.template, m.metadata.annotations['kubernetes.io/change-cause']); };
function undo(toRevision = 0) {
  const target = toRevision ? byRev().find((r) =&gt; r.revision === toRevision) : byRev().at(-2);
  if (!target) return &#96;không tìm thấy revision &#36;{toRevision} để quay lui&#96;;
  return setTemplate(target.template, target.cause);
}
function history() {
  console.log('    revision | change-cause            | ảnh');
  for (const r of byRev()) console.log(&#96;    &#36;{String(r.revision).padEnd(8)} | &#36;{r.cause.padEnd(23)} | &#36;{r.template.spec.containers[0].image}&#36;{r.hash === current ? '   &lt;= đang chạy' : ''}&#96;);
}
const step = (cmd, result) =&gt; console.log(&#96;&#92;n&gt; &#36;{cmd}&#92;n  &#36;{result}&#96;);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/deployment/');
step('apply v1', apply(v1));
step('apply v2', apply(v2));
step('apply v3-hong', apply(v3));
step('scale replicas=6', (replicas = 6, 'chỉ đổi số bản sao =&gt; không revision mới'));
history();
step('rollout undo', undo());
history();
step('rollout undo (gõ lần nữa)', undo());
history();
step('rollout undo --to-revision=1', undo(1));
history();
step('rollout undo --to-revision=2 (số này đã biến mất)', undo(2));
const restarted = structuredClone(sets.get(current).template);
restarted.metadata.annotations = { 'kubectl.kubernetes.io/restartedAt': '2026-12-08T09:00:00+07:00' };
step('rollout restart', setTemplate(restarted, sets.get(current).cause));
history();
console.log(&#96;&#92;nSố ReplicaSet đang giữ: &#36;{sets.size}; số bản sao hiện tại: &#36;{replicas} (quay lui không đổi con số này).&#96;);</code></pre>
<h4>06-http-zero-downtime.mjs</h4>
<pre><code class="language-javascript"><span class="tok-comment">// 06-http-zero-downtime.mjs — HTTP thật trên 127.0.0.1: thay 4 "bản" API từng cái một</span>
<span class="tok-comment">// trong lúc khách vẫn gọi liên tục. Bộ cân bằng tải là vài dòng tự viết, KHÔNG phải Kubernetes.</span>
import http from 'node:http';
import { setTimeout as sleep } from 'node:timers/promises';

const WARMUP_MS = 300; <span class="tok-comment">// thời gian app "khởi động": nối CSDL, nạp cấu hình…</span>
const alive = new Set();

async function startPod(port, version) {
  const bornAt = Date.now();
  const server = http.createServer((req, res) =&gt; {
    const warm = Date.now() - bornAt &gt;= WARMUP_MS;
    res.writeHead(warm ? 200 : 503, { connection: 'close' });
    res.end(warm ? version : 'dang khoi dong');
  });
  await new Promise((ok, fail) =&gt; server.once('error', fail).listen(port, '127.0.0.1', ok));
  alive.add(server);
  return { url: &#96;http://127.0.0.1:&#36;{port}&#96;, server };
}
const stopPod = (pod) =&gt; new Promise((ok) =&gt; { alive.delete(pod.server); pod.server.close(ok); });

async function rollout(useReadiness, firstPort) {
  let port = firstPort;
  const endpoints = [];
  for (let i = 0; i &lt; 4; i++) endpoints.push(await startPod(port++, 'v1'));
  await sleep(WARMUP_MS + 50);

  const count = { v1: 0, v2: 0, loi: 0 };
  let running = true, n = 0;
  const inflight = [];
  const traffic = (async () =&gt; {
    while (running) {
      const target = endpoints[n++ % endpoints.length];
      inflight.push(fetch(target.url + '/api/rooms')
        .then(async (r) =&gt; { const body = await r.text(); if (r.ok) count[body]++; else count.loi++; })
        .catch(() =&gt; { count.loi++; }));
      await sleep(10);
    }
  })();

  for (let i = 0; i &lt; 4; i++) {                       <span class="tok-comment">// maxSurge=1, maxUnavailable=0</span>
    const fresh = await startPod(port++, 'v2');
    if (useReadiness) {
      while (!(await fetch(fresh.url + '/readyz')).ok) await sleep(25);
    }
    endpoints.push(fresh);                            <span class="tok-comment">// nhận khách</span>
    const old = endpoints.splice(endpoints.findIndex((p) =&gt; p !== fresh), 1)[0];
    await sleep(40);                                  <span class="tok-comment">// chờ request dở dang</span>
    await stopPod(old);
  }
  await sleep(WARMUP_MS + 100);
  running = false;
  await traffic;
  await Promise.all(inflight);
  await Promise.all(endpoints.map(stopPod));
  return count;
}

const guard = setTimeout(() =&gt; { console.error('quá thời gian'); process.exit(1); }, 15000);
try {
  console.log('Thử nghiệm HTTP thật trên 127.0.0.1 (một lần chạy; con số đổi theo máy).');
  for (const [name, flag, port] of [['KHÔNG chờ readiness', false, 19900], ['CHỜ /readyz trả 200', true, 19910]]) {
    const c = await rollout(flag, port);
    const total = c.v1 + c.v2 + c.loi;
    console.log(&#96;&#36;{name.padEnd(22)} tổng=&#36;{total}  v1=&#36;{c.v1}  v2=&#36;{c.v2}  lỗi=&#36;{c.loi}&#96;);
  }
} finally {
  for (const s of alive) s.close();
  clearTimeout(guard);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Chuẩn bị thư mục trước (mục <strong>📦 Tệp của bài</strong>) và chạy lệnh từ thư mục dự án; tên tệp không kèm đường dẫn đều nằm trong <code>chay/k8s-2-2-rollout/</code>.</p>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/k8s-2-2-rollout/02-surge-math.mjs</code> và tự tính tay hàng <code>replicas = 10</code> trước khi nhìn.</li>
<li>Mở <code>chay/k8s-2-2-rollout/labflow-api-v2.yaml</code>, đổi <code>replicas: 8</code>, <code>maxSurge: 2</code>. Đoán tổng Pod cao nhất rồi chạy <code>03-rollout-sim.mjs</code>.</li>
<li>Trong <code>labflow-api-v3-hong.yaml</code> đổi <code>maxUnavailable: 1</code>, chạy <code>04-bad-release-sim.mjs</code> và xem còn mấy Pod trả lời ở ca A.</li>
<li>Trong <code>06-http-zero-downtime.mjs</code> tăng <code>WARMUP_MS</code> lên 600, chạy lại, so hai dòng.</li>
<li>Nếu có cụm kind: làm trọn mục 9.</li>
</ol><p><strong>Đạt khi:</strong> bước 2 in tổng Pod cao nhất là 10; bước 3 ca A in "vẫn 3/4 Pod cũ trả lời"; bước 4 dòng "CHỜ /readyz" vẫn có <code>lỗi=0</code>. Làm xong nhớ trả các tệp về giá trị cũ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Rolling update (cập nhật dần)</span><span class="v">Thay Pod cũ bằng Pod mới từng đợt.</span></div>
<div class="kv"><span class="k">Rollout (đợt triển khai)</span><span class="v">Một lần đưa khuôn Pod mới ra chạy.</span></div>
<div class="kv"><span class="k">Rollback / undo (quay lui)</span><span class="v">Đưa khuôn Pod của revision cũ ra chạy lại.</span></div>
<div class="kv"><span class="k">Readiness probe (thăm dò sẵn sàng)</span><span class="v">Câu hỏi "đã nhận khách được chưa?".</span></div>
<div class="kv"><span class="k">minReadySeconds (thời gian thử thách)</span><span class="v">Ready liên tục bao lâu mới tính là available.</span></div>
<div class="kv"><span class="k">progressDeadlineSeconds (hạn tiến độ)</span><span class="v">Bao lâu không tiến thêm thì báo hỏng.</span></div>
<div class="kv"><span class="k">Recreate (tạo lại toàn bộ)</span><span class="v">Xoá hết Pod cũ rồi mới tạo Pod mới.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Chỉ thay đổi trong <code>spec.template</code> mới sinh rollout và revision mới.</li>
<li>Mặc định 25%/25%: surge làm tròn lên, unavailable làm tròn xuống, không được cùng bằng 0.</li>
<li>Readiness probe và <code>minReadySeconds</code> là cái phanh; thiếu chúng, bản hỏng có thể được báo là thành công.</li>
<li>Quá hạn tiến độ chỉ là báo động: Kubernetes không tự quay lui.</li>
<li><code>undo</code> chỉ lùi khuôn Pod, đánh số revision mới, và phải được đồng bộ về Git.</li>
<li>Một VPS với Compose vẫn đủ khi vài giây gián đoạn chấp nhận được.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Deployments</span><span class="lc-sub">Nguồn gốc của mọi quy tắc trong bài: rollout, rollback, maxSurge, hạn tiến độ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Pod Lifecycle</span><span class="lc-sub">Ready nghĩa là gì, probe chạy ra sao, Pod bị tắt theo trình tự nào.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — kubectl reference</span><span class="lc-sub">Tra các lệnh con của rollout và cờ của chúng.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.3 — Blue-green and canary|||2.3 — Blue-green và canary",
      slug: "k8s-2-3-chien-luoc",
      type: "LESSON",
      isFreePreview: true,
      description: "Tự làm blue-green bằng đổi selector của Service và canary bằng nhãn, hiểu vì sao tỉ lệ chỉ là xấp xỉ, đo đủ mẫu trước khi kết luận, và biết khi nào cần HTTPRoute hay Argo Rollouts.",
      content: `${SL('k8s-02-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.3 · Blue-green and canary</span>
<h2>Choose who meets the new version, with labels and one selector line</h2>
<p class="lead">The rolling update from <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a> replaces Pods by itself, but you cannot choose <strong>how many users</strong> meet the new version, nor switch or go back in one move. This lesson does both <strong>by hand</strong> with labels: blue-green (two versions side by side, one switch) and canary (a small share tries it first). Then you learn when doing it by hand stops being enough.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Debugging 10.3</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>: a canary sends a small part of the traffic to the new version and measures it <em>per version</em>; a feature flag turns a code path off without a deploy; database schemas change by expanding first and contracting later. We do not repeat that. Here we learn how a <strong>Kubernetes cluster</strong> splits and moves traffic, and where it does not behave as you expect.</p></div>

<h3>1. Three ways to ship, told as a restaurant</h3>
<p>Your restaurant is changing a recipe. There are three ways:</p>
<ul>
<li><strong>Rolling update</strong>: replace one kitchen team at a time. Whether a guest gets the old or new team is luck.</li>
<li><strong>Blue-green</strong>: build a whole second kitchen with the new recipe, taste it carefully, then turn the signpost. If something goes wrong, turn it back.</li>
<li><strong>Canary</strong>: only one table in ten gets the new dish. If that table is fine, increase. Miners once took canaries underground to detect toxic gas early, hence the name.</li>
</ul>
<table>
<thead><tr><th>Question</th><th>Rolling</th><th>Blue-green</th><th>Canary</th></tr></thead>
<tbody>
<tr><td>Who gets the new version?</td><td>Grows with the replaced Pods</td><td>Nobody, then every new connection</td><td>A share you choose</td></tr>
<tr><td>How do you go back?</td><td>A reverse rollout</td><td>Point the selector at the old version</td><td>Scale the canary to 0</td></tr>
<tr><td>Peak Pod count (example)</td><td>3 replicas, defaults: 4</td><td>3 replicas: 6</td><td>9 old + 1 new: 10</td></tr>
<tr><td>Two versions serving at once?</td><td>Yes</td><td>Almost not (see section 4)</td><td>Yes, long and on purpose</td></tr>
</tbody>
</table>
<p>Kubernetes has <strong>no</strong> <code>strategy.type: BlueGreen</code> or <code>Canary</code>. A Deployment only offers <code>RollingUpdate</code> and <code>Recreate</code>. Blue-green and canary are ways you <em>combine</em> existing objects: two Deployments, one or more Services, and labels.</p>

<h3>2. The one building block: a Service selects Pods by label</h3>
<p>A <strong>Service</strong> is a fixed name and address in front of a group of Pods, like a switchboard number that stays the same while the staff change. It picks Pods with a <strong>selector</strong> (a label filter): a Pod must carry <em>every</em> key and value in it. The addresses of the selected Pods are recorded in <strong>EndpointSlice</strong> objects; each one is an <strong>endpoint</strong> (a destination) with its Ready state. A Pod that matches the selector but is <em>not</em> Ready still has its address there, with <code>conditions.ready: false</code>; normally only ready endpoints receive new requests. Services are detailed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>; labels and selectors were taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">lesson 1.4</a>.</p>
<div class="callout warn"><p><strong>An address in the list does not mean the Pod is receiving users.</strong> Say green has 3 Pods but only 1 is Ready: the EndpointSlice can still list all 3 addresses, 2 of them with <code>ready: false</code>. The default table of <code>kubectl get endpointslices</code> does not show this state; add <code>-o yaml</code> and read <code>conditions.ready</code> on each endpoint: <code>kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api -o yaml</code></p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">You change the selector</span><span class="lz-d">One write to the Service object. Its name and address stay the same.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Endpoints are recomputed</span><span class="lz-d">A controller rewrites the EndpointSlice: the Pods that match the new selector, each with its ready state.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Every node updates its rules</span><span class="lz-d">kube-proxy on each node rewrites forwarding rules. It takes a short moment and is not perfectly simultaneous.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">New connections take the new path</span><span class="lz-d">TCP connections already open keep talking to the old Pods.</span></div>
</div>

<h3>3. Blue-green by hand</h3>
<p>All files live in <code>chay/k8s-2-3-chien-luoc/</code>; see the <strong>📦 Lesson files</strong> section for setup. We use a separate namespace, <code>labflow-release</code>, to stay clear of the Deployment from lesson 2.2. <strong>blue</strong> is the version currently serving:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-blue
  namespace: labflow-release
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-api
        slot: blue
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p><code>bg-green.yaml</code> is identical except for the name, the <code>slot</code> label and the image. The <code>nginx</code> image plays the LabFlow API: tags 1.27 and 1.28 let us tell versions apart through the <code>Server</code> header without building anything. Each Pod has a <code>readinessProbe</code>: the kubelet calls it, and only on success is the Pod Ready. The main Service points at blue:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-release
spec:
  selector:
    app: labflow-api
    slot: blue
  ports:
    - port: 80
      targetPort: http</code></pre>
<p>The first program reads the lesson's own YAML files with js-yaml and compares blue with green (really run on the authoring machine):</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/01-manifest.mjs</code></pre>
<div class="out">labflow-release-ns.yaml  Namespace/labflow-release
bg-blue.yaml             Deployment/labflow-api-blue
bg-green.yaml            Deployment/labflow-api-green
bg-service.yaml          Service/labflow-api
bg-preview.yaml          Service/labflow-api-preview
canary-web.yaml          Deployment/labflow-web-stable  Deployment/labflow-web-canary  Service/labflow-web
canary-httproute.yaml    Service/labflow-web-stable  Service/labflow-web-canary  HTTPRoute/labflow-web
rollout-argo.yaml        Rollout/labflow-web-auto

blue và green khác nhau ở:
  metadata.name: labflow-api-blue -&gt; labflow-api-green
  spec.selector.matchLabels.slot: blue -&gt; green
  spec.template.metadata.labels.slot: blue -&gt; green
  spec.template.spec.containers.0.image: nginx:1.27 -&gt; nginx:1.28</div>
<p>The programs print Vietnamese labels. Here <code>khác nhau ở</code> means "differ at".</p>
<p>One blue-green release:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bring green up next to blue</div><div class="lz-nsub">Users stay on blue. Wait for green's rollout status to finish.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Test green through its own door</div><div class="lz-nsub">The labflow-api-preview Service selects only slot=green. Run a smoke test (call the important routes) against it.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Change the main Service selector</div><div class="lz-nsub">slot=blue becomes slot=green.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Watch, with blue untouched</div><div class="lz-nsub">If it is bad, set the selector back to blue.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Clean up blue</div><div class="lz-nsub">Once confident, scale blue to 0. At the next release the two sides swap roles (see just below).</div></div></div>
</div>
<h4>The next release: the two sides swap roles</h4>
<p>After the first release, <strong>green is serving users</strong> and blue is the free slot for the new version. But <code>bg-preview.yaml</code> still selects <code>slot: green</code>. Leave it, and your smoke test checks the version already running and passes, while the untested blue goes on to receive users.</p>
<table>
<thead><tr><th>Release</th><th>Main Service (users)</th><th>Preview Service (testing)</th><th>New version goes into</th></tr></thead>
<tbody>
<tr><td>First</td><td><code>slot=blue</code>, switched to green</td><td><code>slot=green</code></td><td>green</td></tr>
<tr><td>Second</td><td><code>slot=green</code>, switched to blue</td><td><code>slot=blue</code></td><td>blue</td></tr>
</tbody>
</table>
<p>The rule to remember: <strong>preview always points at the side that is not serving users</strong>. Commands for the second release, starting with users on green and blue at 0, where the new version is <code>nginx:1.29</code> (do this before the namespace cleanup in section 11). The section 11 commands end on blue, so if you practise right after them, step 0 is <strong>required</strong>.</p>
<pre><code class="language-bash"># 0. set the starting state: users on green, blue at 0
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl scale deployment/labflow-api-blue --replicas=0 -n labflow-release
# 1. point preview at blue
kubectl patch service labflow-api-preview -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'
# 2. change the blue image, bring it back and wait for Ready
kubectl set image deployment/labflow-api-blue api=nginx:1.29 -n labflow-release
kubectl scale deployment/labflow-api-blue --replicas=3 -n labflow-release
kubectl rollout status deployment/labflow-api-blue -n labflow-release
# 3. test blue through preview, expect nginx 1.29
kubectl run thu-blue --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api-preview 2&gt;&amp;1 | grep Server'
# 4. switch users only if the test passes
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'</code></pre>
<p>Then update <code>bg-blue.yaml</code>, <code>bg-service.yaml</code> and <code>bg-preview.yaml</code> in Git to match, or the next <code>apply</code> puts the old values back. In PowerShell, edit the line in the file and <code>apply</code> instead of using <code>patch</code>.</p>
<h4>Rolling back when blue is at 0</h4>
<p>This applies when green is serving, blue has been cleaned up and its image has <em>not</em> been changed. Patching the selector right away points the Service at a side with no Pods: <strong>0 endpoints</strong>, and every new request fails. Bring blue up, wait for Ready, and only then patch:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Scale blue to 3</span><span class="lz-d">Users stay on green.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Wait for rollout status</span><span class="lz-d">Go on only when blue has all its Pods Ready.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Patch the selector to blue</span><span class="lz-d">The Service has ready endpoints to take users.</span></div>
</div>
<pre><code class="language-bash">kubectl scale deployment/labflow-api-blue --replicas=3 -n labflow-release
kubectl rollout status deployment/labflow-api-blue -n labflow-release
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'</code></pre>

<p>Which command changes the selector? Two commands look alike but are <strong>very different</strong>. The <code>--local</code> flag makes <code>kubectl</code> edit the file, no cluster needed:</p>
<div class="out">selector trong bg-service.yaml:   app=labflow-api,slot=blue
$ kubectl patch --local -f bg-service.yaml -p '{"spec":{"selector":{"slot":"green"}}}'
  selector thành: app=labflow-api,slot=green
$ kubectl set selector -f bg-service.yaml 'slot=green' --local
  selector thành: slot=green</div>
<p>(<code>selector thành</code> = "selector becomes".) <code>patch</code> <strong>merges</strong> your key into the old selector, so <code>app</code> survives. <code>set selector</code> <strong>replaces the whole</strong> selector, so <code>app=labflow-api</code> disappears and the Service would pick every Pod labelled <code>slot=green</code> in the namespace, including other applications'.</p>
<p>Now see how the selector decides who receives requests. The simulation reads <code>bg-blue.yaml</code>, <code>bg-green.yaml</code> and <code>bg-service.yaml</code>; it only filters by labels and readiness (the <code>endpoint</code> number it prints counts <em>ready</em> endpoints), and ignores networking, propagation delay and terminating Pods:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/02-selector-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
A. Đúng như tệp bg-service.yaml
  selector: app=labflow-api,slot=blue
  endpoint: 3 (blue=3, green=0)
B. Đổi sang green, green đã Ready đủ
  selector: app=labflow-api,slot=green
  endpoint: 3 (blue=0, green=3)
C. Đổi sang green khi green mới Ready 1/3
  selector: app=labflow-api,slot=green
  endpoint: 1 (blue=0, green=1)
D. Gõ nhầm giá trị nhãn
  selector: app=labflow-api,slot=gren
  endpoint: 0 (blue=0, green=0)  &lt;= KHÔNG còn ai nhận request
E. Bỏ mất khoá slot
  selector: app=labflow-api
  endpoint: 6 (blue=3, green=3)</div>
<p>Cases: A as in the file; B switched with green fully Ready; C switched with green 1/3 Ready; D a mistyped label value; E the <code>slot</code> key dropped. C and D are the frightening accidents. Switching at 1/3 Ready means <em>one Pod carries all users</em>. One wrong letter leaves <em>no endpoint at all</em>, and Kubernetes reports no error when you type it: a selector matching zero Pods is valid. E mixes both versions.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — you patched to green, then someone applies the old file.</strong> <code>bg-service.yaml</code> in Git still says <code>slot: blue</code>. The next <code>kubectl apply</code> silently sends users back to blue, possibly after blue was scaled to 0. Avoid it: treat a patch as an emergency action, then edit and commit the file at once; better still, switch versions through a pull request that changes the <code>slot</code> line.</p></div>

<h3>4. Changing the selector does not move open connections</h3>
<p>This surprises many people. A Service picks the target Pod <strong>when a connection is opened</strong>, not for each request. A client using <strong>keep-alive</strong> (one connection reused for many requests) keeps talking to blue after you switched. It is like a switchboard changing its routing table: calls already in progress are not transferred.</p>
<p>We reproduce it with real HTTP on the authoring machine. Two servers, <code>blue</code> and <code>green</code>, with a small home-made TCP forwarder in front that chooses the target when a connection opens. It is <em>not</em> kube-proxy; it keeps just that one property:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/04-giu-ket-noi.mjs</code></pre>
<div class="out">Thử nghiệm HTTP thật trên 127.0.0.1 (blue :19900, green :19901, cổng chuyển tiếp :19902)

1. selector = blue                   | giữ kết nối: blue, blue   | kết nối mới: blue, blue
2. vừa đổi selector sang green       | giữ kết nối: blue, blue   | kết nối mới: green, green
3. tắt blue (đóng mọi kết nối của nó) | giữ kết nối: green, green | kết nối mới: green, green</div>
<p>Rows: 1 selector is blue; 2 just switched to green; 3 blue shut down. Left column is the kept connection, right column fresh connections. Row 2 is the point: the selector is already green, yet the kept connection still answers <code>blue</code>. Only when blue closes it does the client open a new one and reach green. Three consequences:</p>
<ul>
<li>After switching, <strong>do not delete blue immediately</strong>: requests are still running on it.</li>
<li>When blue stops, the app must <strong>shut down gracefully</strong> (receive SIGTERM, the "please stop" signal, finish requests and close connections). Details in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</li>
<li>Very long-lived clients (WebSocket, a proxy or database pool) may stay on the old version longer than you think. Both versions must coexist during that time.</li>
</ul>

<h3>5. Canary by replica count</h3>
<p>The way that needs nothing extra: two Deployments share the label <code>app: labflow-web</code> and differ in <code>track</code> (<code>stable</code> or <code>canary</code>). The Service <strong>selects only <code>app</code></strong>, so it gathers both. The Kubernetes documentation describes exactly this.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-stable
  namespace: labflow-release
spec:
  replicas: 9
  selector:
    matchLabels:
      app: labflow-web
      track: stable
  template:
    metadata:
      labels:
        app: labflow-web
        track: stable
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-canary
  namespace: labflow-release
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-web
      track: canary
  template:
    metadata:
      labels:
        app: labflow-web
        track: canary
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<div class="out">Canary theo số bản sao (canary-web.yaml)
  selector: app=labflow-web
  endpoint: 10 (stable=9, canary=1) =&gt; phần của canary khoảng 10% số kết nối mới</div>
<p>(The last line says the canary's share is about 10% of new connections.) Note: each <em>Deployment's</em> <code>selector</code> must include <code>track</code> so they do not compete; the <em>Service</em> selector leaves <code>track</code> out on purpose.</p>
<p>Does "1 Pod in 10" mean "10% of users"? With kube-proxy in iptables or nftables mode, the target is chosen <strong>at random for each new connection</strong>. The simulation below uses that assumption with a fixed seed:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/03-ti-le-canary.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — giả định: mỗi KẾT NỐI mới chọn ngẫu nhiên một endpoint
(quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/, chế độ iptables/nftables)

1. 10 endpoint, phần của canary trên giấy: 10.0%
  số kết nối | vào canary | thực tế
          10 |          1 | 10.0%
         100 |         11 | 11.0%
        1000 |        116 | 11.6%
       10000 |       1027 | 10.3%</div>
<p>Columns: connections, how many hit the canary, actual share. It is only <em>about</em> 10%. And a smaller share needs more Pods:</p>
<div class="out">2. Muốn tỉ lệ nhỏ bằng số bản sao thì phải có bao nhiêu Pod?
  stable + canary | phần canary
  1 + 1           | 50%
  3 + 1           | 25%
  9 + 1           | 10%
  19 + 1          | 5%
  99 + 1          | 1%</div>
<p>A 1% canary needs 100 Pods. Replica counting also cannot do two more things:</p>
<div class="out">3. Một người gửi k request, mỗi request một kết nối mới: khả năng trúng canary ít nhất 1 lần
  k=1   10.0%
  k=5   41.0%
  k=10  65.1%
  k=20  87.8%

4. Chỉ có 3 kết nối giữ lâu (keep-alive): khả năng canary không nhận GÌ = 72.9%</div>
<p>Block 3: the chance that one person sending k requests hits the canary at least once. Block 4: with only 3 long-lived connections, the chance the canary receives nothing.</p>
<ul>
<li><strong>It does not keep a user on one version.</strong> The same person may see the new version, then the old one on the next click. In a web UI, HTML from one version may ask for a JS file only the other one has.</li>
<li><strong>With few connections the ratio is meaningless.</strong> If a proxy in front of the Service keeps a few long connections, the canary may get nothing, or far too much.</li>
</ul>
<p><code>sessionAffinity: ClientIP</code> (sticking by the caller's IP address, 10800 seconds by default) keeps one IP on the same Pod. But if every request arrives through a proxy, the Service only sees the proxy's IP. Many Ingress controllers (which accept outside requests) also balance straight to Pods, so the controller then decides the ratio.</p>

<h3>6. Weighted splitting with HTTPRoute</h3>
<p><strong>Gateway API</strong> is a newer set of objects describing the way into a cluster. Its <strong>HTTPRoute</strong> lets you set a <strong>weight</strong> per target Service. A target's share is its weight divided by the sum of weights; omitted means 1; 0 means nothing. The share is <strong>independent of the Pod count</strong>. Each track needs its own Service:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web-stable
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
    track: stable
  ports:
    - port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web-canary
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
    track: canary
  ports:
    - port: 80
      targetPort: http
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
  namespace: labflow-release
spec:
  parentRefs:
    - name: labflow-gateway
  rules:
    - matches:
        - headers:
            - name: x-labflow-canary
              value: "1"
      backendRefs:
        - name: labflow-web-canary
          port: 80
    - backendRefs:
        - name: labflow-web-stable
          port: 80
          weight: 95
        - name: labflow-web-canary
          port: 80
          weight: 5</code></pre>
<div class="out">5. Trọng số trong canary-httproute.yaml (phần = weight / tổng weight, không phụ thuộc số Pod)
  labflow-web-stable   weight=95  =&gt; 95.0%
  labflow-web-canary   weight=5   =&gt; 5.0%</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Request in</span><span class="lz-t">Gateway</span><span class="lz-d">The entry point, operated by software you install.</span></div>
<div class="lz-step"><span class="lz-k">Rule 1</span><span class="lz-t">Header x-labflow-canary: 1?</span><span class="lz-d">If so, go to labflow-web-canary. For the internal test team.</span></div>
<div class="lz-step"><span class="lz-k">Rule 2</span><span class="lz-t">Everything else: 95 / 5</span><span class="lz-d">Split by weight between the stable and canary Services.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">To a Ready Pod</span><span class="lz-d">Within a track any Pod will do.</span></div>
</div>
<p>Two conditions beginners forget: HTTPRoute is <strong>not built into Kubernetes</strong>; you must install the Gateway API CRDs (definitions of new object kinds) <em>and</em> a controller (software that reads the rules and forwards requests). A fresh kind cluster has neither, so in this lesson the file is for reading only. You set it up in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">lesson 3.4</a>. Weighted splitting still splits <em>requests</em>; by itself it does not keep a person on one version.</p>

<h3>7. The gate: measure enough before concluding</h3>
<p>A canary without a gate is just a slow deploy. A gate states: which metric (error rate, latency), computed <em>per version</em>, which threshold aborts, and <strong>how many samples are needed</strong>. The last is often skipped. The program below is a probability calculation; thresholds and error rates are assumptions made by this lesson:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/05-cong-canary.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — phép tính nhị thức, giả định các request độc lập với nhau
Cổng: huỷ khi tỉ lệ lỗi canary &gt; 2.0%. Bản hỏng lỗi 4.0%, bản tốt lỗi 1.0%.

request canary đã đo | bản hỏng LỌT qua | bản tốt bị huỷ OAN
                  20 |            44.2% |              18.2%
                 200 |             9.5% |               5.2%
                1000 |             0.0% |               0.1%</div>
<p>Columns: canary requests measured, chance a bad release <em>passes</em>, chance a good release is <em>wrongly aborted</em>. With 20 requests the bad release slips through nearly half the time, and the good one is also wrongly aborted noticeably often. With 1000 the gate rarely errs ("0.0%" is rounding, not zero). Collecting samples takes waiting:</p>
<div class="out">Các nấc setWeight trong rollout-argo.yaml, cả hệ thống 2 request/giây (giả định):
nấc | phần canary | phút để canary nhận đủ 200 request
 10 |       10.0% | 16.7
 50 |       50.0% | 3.3</div>
<p>Columns: step, canary share, minutes until the canary has received 200 requests. Mental arithmetic: minutes = 200 / (requests per second × canary share) / 60. A student project with a few testers learns almost nothing from a percentage canary; a smoke test on the preview version is more useful.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Small share</span><span class="lz-d">Wait for enough samples. Compare canary and stable error rate and latency over the same window.</span></div>
<div class="lz-step"><span class="lz-k">Pass</span><span class="lz-t">Next step</span><span class="lz-d">For example up to half, and wait for samples again.</span></div>
<div class="lz-step"><span class="lz-k">Fail</span><span class="lz-t">Canary to 0</span><span class="lz-d">Stop the bleeding first, read logs afterwards.</span></div>
<div class="lz-step"><span class="lz-k">Done</span><span class="lz-t">New version becomes stable</span><span class="lz-d">Update the stable Deployment, then scale the canary to 0. Record it in Git.</span></div>
</div>
<p>Canary mechanics, SLOs (service quality objectives) and automated analysis at scale will be covered in depth in <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Operating at Scale 4.3</a>.</p>

<h3>8. When you need a tool</h3>
<table>
<thead><tr><th>Approach</th><th>Gives you</th><th>Missing</th><th>Fits when</th></tr></thead>
<tbody>
<tr><td>By hand: labels + Service</td><td>Nothing to install, every step visible</td><td>A human must watch, coarse ratios, easy typos</td><td>Learning, small teams, occasional releases</td></tr>
<tr><td>HTTPRoute (or a service mesh, a dedicated network layer between services)</td><td>Fine ratios, header filtering</td><td>You still change weights by hand, no automatic measuring</td><td>You have a Gateway and need 1–5%</td></tr>
<tr><td>Argo Rollouts, Flagger…</td><td>Steps, measures and aborts by itself</td><td>More CRDs and a controller to run and upgrade; needs trustworthy metrics</td><td>Frequent releases, many services, metrics in place</td></tr>
</tbody>
</table>
<p>Signs you should adopt a tool: you have done it by hand several times and someone forgot a step; watching metrics costs effort every time; or you release daily. Without per-version metrics a tool does not help yet: it has nothing to measure.</p>
<p><strong>Argo Rollouts</strong> adds a <code>Rollout</code> object used <em>instead of</em> a Deployment. Here is a stepped canary (read only; it needs the controller installed):</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: labflow-web-auto
  namespace: labflow-release
spec:
  replicas: 10
  selector:
    matchLabels:
      app: labflow-web-auto
  template:
    metadata:
      labels:
        app: labflow-web-auto
    spec:
      containers:
        - name: web
          image: nginx:1.27
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: {duration: 10m}
        - setWeight: 50
        - pause: {}</code></pre>
<ul>
<li><code>setWeight: 10</code>: raise the canary to 10%. Without a traffic router it is approximated by <em>replica counts</em> (10 replicas: 1 new, 9 old), the same limit you saw in section 5.</li>
<li><code>pause: {duration: 10m}</code>: wait 10 minutes, then <em>continue by itself</em>. <code>pause: {}</code>: wait for a human (<code>kubectl argo rollouts promote labflow-web-auto -n labflow-release</code>). To abort: <code>kubectl argo rollouts abort labflow-web-auto -n labflow-release</code>. Both commands need the <code>kubectl-argo-rollouts</code> plugin (a <code>kubectl</code> extension you install separately; installing the controller in the cluster does not give it to you).</li>
<li>For it to measure, add an <code>AnalysisTemplate</code> (where metrics come from and what counts as success).</li>
<li>Blue-green mode: <code>strategy.blueGreen</code> with <code>activeService</code> and <code>previewService</code>; the controller edits both Service selectors. <code>autoPromotionEnabled</code> defaults to <code>true</code>, meaning <strong>it switches by itself</strong>; set <code>false</code> to test the preview first. <code>scaleDownDelaySeconds</code> (keep the old version a while) defaults to 30.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — believing a timed pause is a check.</strong> The file above measures nothing. After 10 minutes the new version moves on even while returning errors. Assuming 2 requests per second, 10 minutes at the 10% step yields only about 120 requests, short of the 200 computed in section 7. Avoid it: attach automated analysis, or use <code>pause: {}</code> and have a person read the metrics before promoting.</p></div>

<h3>9. What labels do not switch: workers, cron and the database</h3>
<p>A Service selector only controls <em>requests that arrive through that Service</em>. Think of LabFlow with a worker (background process) sending booking notifications:</p>
<ul>
<li>The green worker <strong>pulls jobs from the queue by itself</strong> as soon as it starts. "Users not switched yet" does not stop it sending real email.</li>
<li>In-process schedulers run in both blue and green and can fire twice. Jobs and CronJobs are in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4</a>.</li>
<li>Both versions share one database. A breaking migration damages blue <em>before</em> you even switch, and reverting the selector does not revert data.</li>
<li>A smoke test against a preview that is wired to real services writes real data.</li>
</ul>

<h3>10. Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl</span><span class="lz-v">Sends the Service patch or the canary scale command.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Checks permission and stores the new selector.</span></div>
<div class="lz-layer"><span class="lz-k">EndpointSlice controller</span><span class="lz-v">Inside kube-controller-manager: recomputes the endpoint list.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment and ReplicaSet controllers</span><span class="lz-v">Keep the Pod counts of blue, green, stable and canary. They know nothing about "blue-green".</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Runs readiness probes; a Pod that is not Ready is not an endpoint receiving requests.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy</span><span class="lz-v">On each node, rewrites forwarding rules from EndpointSlices. This is where users change path.</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS</span><span class="lz-v">Nothing changes: the name labflow-api still returns the same Service address. So there is no DNS TTL (cache lifetime) to wait for.</span></div>
</div>

<h3>11. Do it on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> and the files from the 📦 section. Blue-green:</p>
<pre><code class="language-bash">cd chay/k8s-2-3-chien-luoc
kubectl apply -f labflow-release-ns.yaml
kubectl apply -f bg-blue.yaml -f bg-service.yaml
kubectl rollout status deployment/labflow-api-blue -n labflow-release
kubectl apply -f bg-green.yaml -f bg-preview.yaml
kubectl rollout status deployment/labflow-api-green -n labflow-release
# test green alone through the preview Service
kubectl run thu-green --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api-preview 2&gt;&amp;1 | grep Server'
kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api
# switch to green
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api
kubectl run thu-chinh --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api 2&gt;&amp;1 | grep Server'
# go back to blue
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'
# call again from inside the cluster to confirm you are back on blue
kubectl run thu-lui --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api 2&gt;&amp;1 | grep Server'</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the preview test prints an nginx 1.28 Server header; the addresses in the EndpointSlice ENDPOINTS column change to a different set after the patch; the <code>thu-chinh</code> Pod prints nginx 1.28. <strong>Done when:</strong> the last command (the <code>thu-lui</code> Pod) prints an nginx 1.27 <code>Server</code> header. If you still see 1.28, give the forwarding rules a few seconds to update and run that command again. In Windows PowerShell the quotes in the JSON easily break: edit the <code>slot</code> line in <code>bg-service.yaml</code> and <code>kubectl apply</code> instead.</p></div>
<p><strong>Why not type <code>wget http://labflow-api</code> on your own machine?</strong> The name <code>labflow-api</code> is resolved by the <em>cluster's</em> DNS; your machine does not know it. So we create a temporary Pod in the same namespace to make the call for us, print the result and delete itself (<code>--rm</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Your machine</span><span class="lz-t">kubectl run thu-lui</span><span class="lz-d">Only gives the order and receives the printed text.</span></div>
<div class="lz-step"><span class="lz-k">In the cluster</span><span class="lz-t">Temporary Pod thu-lui</span><span class="lz-d">Runs wget against http://labflow-api.</span></div>
<div class="lz-step"><span class="lz-k">In the cluster</span><span class="lz-t">Service labflow-api</span><span class="lz-d">Forwards to a ready Pod chosen by the selector.</span></div>
<div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Server: nginx/1.27…</span><span class="lz-d">You are back on blue.</span></div>
</div>
<p>Canary, counting 100 new connections:</p>
<pre><code class="language-bash">kubectl apply -f canary-web.yaml
kubectl rollout status deployment/labflow-web-stable -n labflow-release
kubectl rollout status deployment/labflow-web-canary -n labflow-release
kubectl run dem --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'for i in $(seq 100); do wget -S -O /dev/null http://labflow-web 2&gt;&amp;1 | grep Server; done | sort | uniq -c'
# abort the canary
kubectl scale deployment/labflow-web-canary --replicas=0 -n labflow-release
# wait until the canary Pod is gone before counting
kubectl wait --for=delete pod -l app=labflow-web,track=canary -n labflow-release --timeout=60s
# count again after aborting
kubectl run dem --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'for i in $(seq 100); do wget -S -O /dev/null http://labflow-web 2&gt;&amp;1 | grep Server; done | sort | uniq -c'
# only when done, remove the whole exercise
kubectl delete namespace labflow-release</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> two count lines, one for 1.27 and one for 1.28, the 1.28 one much smaller; the numbers change on every run. <strong>Done when:</strong> the second count (after scaling the canary to 0 and <code>kubectl wait</code> finishing, before deleting the namespace) leaves a single 1.27 line with all 100. The <code>wait</code> is needed because <code>scale</code> returns at once while the canary Pod is still shutting down. If the total is below 100 or 1.28 still appears, a node may not have finished updating its rules: count again after a few seconds (a failed request prints no <code>Server</code> line, so it is not counted).</p></div>

<h3>12. "What if…?"</h3>
<ul>
<li><strong>Green never becomes Ready?</strong> Do not switch. <code>rollout status</code> reports the deadline, users stay on blue, and you read <code>describe</code> and <code>logs</code> of the green Pods.</li>
<li><strong>The cluster cannot fit double capacity?</strong> Green Pods stay Pending. Use a rolling update or a small canary.</li>
<li><strong>The HPA (autoscaler) grows only stable?</strong> A replica-based canary share drops although nobody changed anything. See <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>.</li>
<li><strong>Only staff should see the new version?</strong> Use a header rule as in section 6, or a feature flag in code.</li>
<li><strong>The canary is green but users still complain?</strong> The bug may be on a rarely called route, hidden by the majority. Measure per route, not only the total.</li>
</ul>

<h3>13. For cuongthai.com, and when you do NOT need it</h3>
<div class="note-ct"><p>cuongthai.com runs Docker Compose on one VPS, swaps containers, then smoke-tests. On <strong>18/08/2026</strong> a backend image built from the wrong Dockerfile made the API return 502 for about seven minutes: had the new version been started beside the old one and required to pass readiness and a preview smoke test, it would never have received users. On <strong>02/07/2026</strong> a stale build lacked a route: a smoke test on a preview <em>before</em> switching catches that. On <strong>03/07/2026</strong> the schema lagged behind the new image: neither blue-green nor canary fixes that. On <strong>10/10/2026</strong> tests on a personal machine used real keys, littered the production bucket and sent real email: a preview wired to real storage and email causes the same kind of accident.</p></div>
<p>On one VPS the blue-green idea works without Kubernetes: run two sets of containers, change the target in the nginx configuration and reload. The condition is enough memory for both at once. For a SWP391 project or a personal site, swapping containers, smoke-testing and keeping the old image tag is usually enough. Blue-green pays off when interruption and slow rollback cause real damage; canary pays off when there is enough traffic to measure and someone reads the measurements.</p>

<h3>14. The attacker's view, and one release everywhere at once</h3>
<ul>
<li><strong>Slipping a Pod behind a Service.</strong> Whoever can create a Pod with labels matching the selector in the namespace may get that Pod real requests and read their data. Whoever can edit the Service can steer every user elsewhere. Defence: least privilege (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), separate namespaces, reviewed manifests.</li>
<li><strong>Opting into the canary.</strong> Anyone who knows the header name can send it. Less tested code is exposed. Defence: strip that header at the outermost layer for strangers, and never treat a header as authentication.</li>
<li><strong>A public preview.</strong> Do not expose the preview Service to the Internet without a login.</li>
</ul>
<p><strong>Cloudflare, 2 July 2019</strong> (from <a href="https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/" target="_blank" rel="noopener">their own write-up</a>): one web firewall rule with a poorly written regular expression exhausted CPU, and service was down for 27 minutes. Their software went through gradual stages, but rule changes were allowed to be pushed <em>globally at once</em> to react quickly to attacks. The rule was deployed in a simulate-only mode, yet it still executed and burned CPU. Afterwards they moved rule releases to staged rollouts. Lesson: <strong>configuration is a release too</strong>, and a "non-blocking mode" is still running code.</p>

<h3>🏢 How companies do it</h3>
<ul>
<li>Selectors, replica counts and weights live in Git and change by pull request; production goes through CI or GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>), no hand patching except emergencies.</li>
<li>Every response, log and metric carries a version label, so dashboards can separate stable from canary.</li>
<li>A runbook records who may switch, the abort threshold, the one rollback command and how long the old version is kept.</li>
<li>Developers often have read-only access to production; editing Services or promoting belongs to few people or to the pipeline.</li>
<li>The old version is scaled to 0 after observation, since double capacity costs money; cost is tracked per namespace.</li>
</ul>

<h3>🎯 What interviewers ask</h3>
<p><strong>1 (intern/fresher): "How do blue-green and canary differ?"</strong><br>Sample: "Blue-green brings up the full new version beside the old one and switches once; canary gives a small share the new version and grows it." Follow-up: <em>why not blue-green for everything?</em> It costs double resources, and bugs only show once everyone is exposed. Common mistake: saying a Deployment has a built-in BlueGreen strategy.</p>
<p><strong>2 (fresher): "How do you do blue-green on plain Kubernetes?"</strong><br>Sample: "Two Deployments with different slot labels, a Service selecting one; wait for green to be Ready, test through a preview Service, patch the selector, keep blue for rollback." Follow-up: <em>after the patch, can requests still reach blue?</em> Yes, over open connections. Common mistake: deleting blue right after the patch.</p>
<p><strong>3 (1–2 years): "Is a 10% replica-based canary really 10%?"</strong><br>Sample: "Only roughly: the choice is per connection, not per request or user; keep-alive and proxies skew it; fine control needs HTTPRoute or a mesh." Follow-up: <em>how do you keep a user on one version?</em> Route by user identity or use feature flags; IP-based sessionAffinity is defeated by proxies. Common mistake: saying 1 Pod in 10 equals exactly 10% of users.</p>
<p><strong>4 (3+ years): "Design a safe release for a change with a schema change and a worker."</strong><br>Sample: "Backward-compatible expand migration first; enable the worker later or make it tolerate both versions; canary the API with a per-version gate; contract the schema in a later release." Follow-up: <em>how do you set the abort threshold with little traffic?</em> Require a minimum sample size, measure longer, add synthetic checks. Common mistake: believing that reverting the selector reverts everything.</p>

<h3>📦 Lesson files: copy these first</h3>
<p>There is no download link; every file is printed on this page. You need Node 22 or later; <code>01-manifest.mjs</code> and section 11 also need <code>kubectl</code>.</p>
<pre><code class="language-bash">mkdir -p labflow-release/chay/k8s-2-3-chien-luoc
cd labflow-release
npm init -y
npm install js-yaml@4
# after saving all files, run from this folder
node chay/k8s-2-3-chien-luoc/02-selector-sim.mjs</code></pre>
<p>Five YAML files are printed above: <code>bg-blue.yaml</code>, <code>bg-service.yaml</code> (section 3), <code>canary-web.yaml</code> (section 5), <code>canary-httproute.yaml</code> (section 6), <code>rollout-argo.yaml</code> (section 8). <code>bg-green.yaml</code> is a copy of <code>bg-blue.yaml</code> with exactly these changes (see the output of <code>01</code>):</p>
<table>
<thead><tr><th>Place</th><th>blue</th><th>green</th></tr></thead>
<tbody>
<tr><td><code>metadata.name</code></td><td><code>labflow-api-blue</code></td><td><code>labflow-api-green</code></td></tr>
<tr><td><code>slot</code> in <code>selector.matchLabels</code></td><td><code>blue</code></td><td><code>green</code></td></tr>
<tr><td><code>slot</code> in <code>template.metadata.labels</code></td><td><code>blue</code></td><td><code>green</code></td></tr>
<tr><td><code>image</code></td><td><code>nginx:1.27</code></td><td><code>nginx:1.28</code></td></tr>
</tbody>
</table>
<h4>labflow-release-ns.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-release</code></pre>
<h4>bg-preview.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api-preview
  namespace: labflow-release
spec:
  selector:
    app: labflow-api
    slot: green
  ports:
    - port: 80
      targetPort: http</code></pre>
<h4>chon.mjs (the other programs import it; keep it in the same folder)</h4>
<pre><code class="language-javascript">// chon.mjs — shared code: read the lesson's YAML, build the Pod list, filter by selector.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const dir = fileURLToPath(new URL('.', import.meta.url));
export const docs = (f) =&gt; yaml.loadAll(fs.readFileSync(dir + f, 'utf8')).filter(Boolean);

export function podsOf(deployment, ready = deployment.spec.replicas) {
  return Array.from({ length: deployment.spec.replicas }, (_, i) =&gt; ({
    name: &#96;&#36;{deployment.metadata.name}#&#36;{i + 1}&#96;,
    labels: deployment.spec.template.metadata.labels,
    image: deployment.spec.template.spec.containers[0].image,
    ready: i &lt; ready,
  }));
}

export const matches = (selector, labels) =&gt;
  Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);

export const endpoints = (selector, pods) =&gt;
  pods.filter((p) =&gt; p.ready &amp;&amp; matches(selector, p.labels));

export const show = (selector) =&gt;
  Object.entries(selector).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(',');</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript">// 01-manifest.mjs — read every YAML file, compare blue with green, then let the kubectl client change the selector on the file.
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { dir, docs, show } from './chon.mjs';

const files = ['labflow-release-ns.yaml', 'bg-blue.yaml', 'bg-green.yaml', 'bg-service.yaml',
  'bg-preview.yaml', 'canary-web.yaml', 'canary-httproute.yaml', 'rollout-argo.yaml'];
for (const f of files)
  console.log(&#96;&#36;{f.padEnd(24)} &#36;{docs(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('  ')}&#96;);

const [blue] = docs('bg-blue.yaml');
const [green] = docs('bg-green.yaml');
const flat = (o, p = '') =&gt; (o !== null &amp;&amp; typeof o === 'object'
  ? Object.entries(o).flatMap(([k, v]) =&gt; flat(v, p ? &#96;&#36;{p}.&#36;{k}&#96; : k))
  : [[p, o]]);
const g = new Map(flat(green));
console.log('&#92;nblue và green khác nhau ở:');
for (const [k, v] of flat(blue)) if (g.get(k) !== v) console.log(&#96;  &#36;{k}: &#36;{v} -&gt; &#36;{g.get(k)}&#96;);

const kubectl = (args) =&gt; yaml.load(execFileSync('kubectl', args, {
  env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' }, encoding: 'utf8',
}));
const svc = dir + 'bg-service.yaml';
console.log(&#96;&#92;nselector trong bg-service.yaml:   &#36;{show(docs('bg-service.yaml')[0].spec.selector)}&#96;);
console.log('$ kubectl patch --local -f bg-service.yaml -p &#92;'{"spec":{"selector":{"slot":"green"}}}&#92;'');
const a = kubectl(['patch', '--local', '-f', svc, '-p', '{"spec":{"selector":{"slot":"green"}}}', '-o', 'yaml']);
console.log(&#96;  selector thành: &#36;{show(a.spec.selector)}&#96;);
console.log("$ kubectl set selector -f bg-service.yaml 'slot=green' --local");
const b = kubectl(['set', 'selector', '-f', svc, 'slot=green', '--local', '-o', 'yaml']);
console.log(&#96;  selector thành: &#36;{show(b.spec.selector)}&#96;);</code></pre>
<h4>02-selector-sim.mjs</h4>
<pre><code class="language-javascript">// 02-selector-sim.mjs — which Pods sit behind the Service? Reads the lesson's YAML. Flags: --selector=k=v,k=v  --green-ready=N
import { docs, podsOf, endpoints, show } from './chon.mjs';

const arg = (name) =&gt; process.argv.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.slice(name.length + 3);
const [blue] = docs('bg-blue.yaml');
const [green] = docs('bg-green.yaml');
const [svc] = docs('bg-service.yaml');

function report(title, selector, greenReady = green.spec.replicas) {
  const eps = endpoints(selector, [...podsOf(blue), ...podsOf(green, greenReady)]);
  const nBlue = eps.filter((p) =&gt; p.labels.slot === 'blue').length;
  console.log(&#96;&#36;{title}&#92;n  selector: &#36;{show(selector)}&#96;);
  console.log(&#96;  endpoint: &#36;{eps.length} (blue=&#36;{nBlue}, green=&#36;{eps.length - nBlue})&#36;{eps.length ? '' : '  &lt;= KHÔNG còn ai nhận request'}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
if (arg('selector') || arg('green-ready')) {
  const selector = arg('selector')
    ? Object.fromEntries(arg('selector').split(',').map((s) =&gt; s.split('=')))
    : svc.spec.selector;
  report('Theo cờ bạn đưa:', selector, Number(arg('green-ready') ?? green.spec.replicas));
} else {
  report('A. Đúng như tệp bg-service.yaml', svc.spec.selector);
  report('B. Đổi sang green, green đã Ready đủ', { ...svc.spec.selector, slot: 'green' });
  report('C. Đổi sang green khi green mới Ready 1/3', { ...svc.spec.selector, slot: 'green' }, 1);
  report('D. Gõ nhầm giá trị nhãn', { ...svc.spec.selector, slot: 'gren' });
  report('E. Bỏ mất khoá slot', { app: svc.spec.selector.app });

  const [stable, canary, web] = docs('canary-web.yaml');
  const eps = endpoints(web.spec.selector, [...podsOf(stable), ...podsOf(canary)]);
  const c = eps.filter((p) =&gt; p.labels.track === 'canary').length;
  console.log(&#96;&#92;nCanary theo số bản sao (canary-web.yaml)&#92;n  selector: &#36;{show(web.spec.selector)}&#96;);
  console.log(&#96;  endpoint: &#36;{eps.length} (stable=&#36;{eps.length - c}, canary=&#36;{c}) =&gt; phần của canary khoảng &#36;{(100 * c / eps.length).toFixed(0)}% số kết nối mới&#96;);
}</code></pre>
<h4>03-ti-le-canary.mjs</h4>
<pre><code class="language-javascript">// 03-ti-le-canary.mjs — what a canary ratio really looks like. A seeded random generator gives the same numbers on every run.
import { docs, podsOf, endpoints } from './chon.mjs';

function random(seed) {
  return () =&gt; {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed &gt;&gt;&gt; 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t);
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}
const [stable, canary, web] = docs('canary-web.yaml');
const eps = endpoints(web.spec.selector, [...podsOf(stable), ...podsOf(canary)]);
const share = eps.filter((p) =&gt; p.labels.track === 'canary').length / eps.length;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — giả định: mỗi KẾT NỐI mới chọn ngẫu nhiên một endpoint');
console.log('(quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/, chế độ iptables/nftables)&#92;n');
console.log(&#96;1. &#36;{eps.length} endpoint, phần của canary trên giấy: &#36;{(share * 100).toFixed(1)}%&#96;);
console.log('  số kết nối | vào canary | thực tế');
const r = random(23);
for (const n of [10, 100, 1000, 10000]) {
  let hit = 0;
  for (let i = 0; i &lt; n; i++) if (eps[Math.floor(r() * eps.length)].labels.track === 'canary') hit++;
  console.log(&#96;  &#36;{String(n).padStart(10)} | &#36;{String(hit).padStart(10)} | &#36;{(100 * hit / n).toFixed(1)}%&#96;);
}

console.log('&#92;n2. Muốn tỉ lệ nhỏ bằng số bản sao thì phải có bao nhiêu Pod?');
console.log('  stable + canary | phần canary');
for (const [s, c] of [[1, 1], [3, 1], [9, 1], [19, 1], [99, 1]])
  console.log(&#96;  &#36;{&#96;&#36;{s} + &#36;{c}&#96;.padEnd(15)} | &#36;{(100 * c / (s + c)).toFixed(0)}%&#96;);

console.log(&#96;&#92;n3. Một người gửi k request, mỗi request một kết nối mới: khả năng trúng canary ít nhất 1 lần&#96;);
for (const k of [1, 5, 10, 20])
  console.log(&#96;  k=&#36;{String(k).padEnd(3)} &#36;{(100 * (1 - (1 - share) ** k)).toFixed(1)}%&#96;);

console.log(&#96;&#92;n4. Chỉ có 3 kết nối giữ lâu (keep-alive): khả năng canary không nhận GÌ = &#36;{(100 * (1 - share) ** 3).toFixed(1)}%&#96;);

const route = docs('canary-httproute.yaml').find((d) =&gt; d.kind === 'HTTPRoute');
const refs = route.spec.rules.at(-1).backendRefs;
const total = refs.reduce((s, b) =&gt; s + (b.weight ?? 1), 0);
console.log('&#92;n5. Trọng số trong canary-httproute.yaml (phần = weight / tổng weight, không phụ thuộc số Pod)');
for (const b of refs)
  console.log(&#96;  &#36;{b.name.padEnd(20)} weight=&#36;{String(b.weight ?? 1).padEnd(3)} =&gt; &#36;{(100 * (b.weight ?? 1) / total).toFixed(1)}%&#96;);</code></pre>
<h4>04-giu-ket-noi.mjs</h4>
<pre><code class="language-javascript">// 04-giu-ket-noi.mjs — real HTTP on 127.0.0.1. The forwarder picks the target WHEN A CONNECTION OPENS. This is not kube-proxy.
import http from 'node:http';
import net from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = { blue: 19900, green: 19901, front: 19902 };
const listen = (s, port) =&gt; new Promise((ok, fail) =&gt; s.once('error', fail).listen(port, '127.0.0.1', ok));
const app = (name) =&gt; http.createServer((req, res) =&gt; res.end(name));
const blue = app('blue');
const green = app('green');
let selector = 'blue';
const sockets = new Set();
const front = net.createServer((client) =&gt; {
  const upstream = net.connect(PORT[selector], '127.0.0.1');
  for (const s of [client, upstream]) {
    sockets.add(s);
    s.on('error', () =&gt; { client.destroy(); upstream.destroy(); });
  }
  client.pipe(upstream).pipe(client);
});

const longLived = new http.Agent({ keepAlive: true, maxSockets: 1 });
const call = (agent) =&gt; new Promise((ok) =&gt; {
  http.get({ host: '127.0.0.1', port: PORT.front, agent }, (res) =&gt; {
    let body = '';
    res.on('data', (d) =&gt; { body += d; }).on('end', () =&gt; ok(body));
  }).on('error', (e) =&gt; ok(&#96;lỗi &#36;{e.code}&#96;));
});
const round = async (title) =&gt; {
  const a = [await call(longLived), await call(longLived)];
  const b = [await call(false), await call(false)];
  console.log(&#96;&#36;{title.padEnd(36)} | giữ kết nối: &#36;{a.join(', ').padEnd(12)} | kết nối mới: &#36;{b.join(', ')}&#96;);
};

const guard = setTimeout(() =&gt; { console.error('quá thời gian'); process.exit(1); }, 10000);
try {
  await listen(blue, PORT.blue);
  await listen(green, PORT.green);
  await listen(front, PORT.front);
  console.log('Thử nghiệm HTTP thật trên 127.0.0.1 (blue :19900, green :19901, cổng chuyển tiếp :19902)&#92;n');
  await round('1. selector = blue');
  selector = 'green';
  await round('2. vừa đổi selector sang green');
  blue.close();
  blue.closeAllConnections();
  await sleep(150);
  await round('3. tắt blue (đóng mọi kết nối của nó)');
} finally {
  longLived.destroy();
  for (const s of sockets) s.destroy();
  for (const s of [blue, green, front]) s.close();
  clearTimeout(guard);
}</code></pre>
<h4>05-cong-canary.mjs</h4>
<pre><code class="language-javascript">// 05-cong-canary.mjs — how many requests before you may call a canary good or bad? Binomial arithmetic, nothing random.
import { docs } from './chon.mjs';

// probability of AT MOST k errors in n requests, each failing with probability p
function atMost(k, n, p) {
  let term = (1 - p) ** n, sum = term;
  for (let i = 1; i &lt;= k; i++) { term *= ((n - i + 1) / i) * (p / (1 - p)); sum += term; }
  return Math.min(sum, 1);
}
const pct = (x) =&gt; &#96;&#36;{(100 * x).toFixed(1)}%&#96;;
const LIMIT = 0.02;       // gate: abort if the canary error rate &gt; 2%
const BAD = 0.04;         // bad release: 4% of requests fail
const GOOD = 0.01;        // good release: 1% of requests fail (normal noise)
const RPS = 2;            // assumption: the whole system gets 2 requests per second

console.log('MÔ PHỎNG (không phải Kubernetes thật) — phép tính nhị thức, giả định các request độc lập với nhau');
console.log(&#96;Cổng: huỷ khi tỉ lệ lỗi canary &gt; &#36;{pct(LIMIT)}. Bản hỏng lỗi &#36;{pct(BAD)}, bản tốt lỗi &#36;{pct(GOOD)}.&#92;n&#96;);
console.log('request canary đã đo | bản hỏng LỌT qua | bản tốt bị huỷ OAN');
for (const n of [20, 200, 1000]) {
  const k = Math.floor(n * LIMIT + 1e-9);
  console.log(&#96;&#36;{String(n).padStart(20)} | &#36;{pct(atMost(k, n, BAD)).padStart(16)} | &#36;{pct(1 - atMost(k, n, GOOD)).padStart(18)}&#96;);
}

const [rollout] = docs('rollout-argo.yaml');
console.log(&#96;&#92;nCác nấc setWeight trong rollout-argo.yaml, cả hệ thống &#36;{RPS} request/giây (giả định):&#96;);
console.log('nấc | phần canary | phút để canary nhận đủ 200 request');
for (const step of rollout.spec.strategy.canary.steps.filter((s) =&gt; s.setWeight !== undefined)) {
  const w = step.setWeight / 100;
  console.log(&#96;&#36;{String(step.setWeight).padStart(3)} | &#36;{pct(w).padStart(11)} | &#36;{(200 / (RPS * w) / 60).toFixed(1)}&#96;);
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<p>Run commands from the project folder; file names without a path are in <code>chay/k8s-2-3-chien-luoc/</code>.</p>
<div class="callout ok"><ol>
<li>Run <code>02-selector-sim.mjs</code> with <code>--selector=app=labflow-api,slot=green --green-ready=2</code>. Guess the endpoint count first.</li>
<li>In <code>canary-web.yaml</code> change the stable <code>replicas: 9</code> to <code>19</code>, rerun <code>02-selector-sim.mjs</code> and <code>03-ti-le-canary.mjs</code>.</li>
<li>In <code>canary-httproute.yaml</code> change the weights to <code>3</code> and <code>1</code>. Work out the canary share, then run <code>03</code>.</li>
<li>In <code>05-cong-canary.mjs</code> change <code>RPS</code> to <code>20</code> and see the minutes needed at step 10.</li>
<li>If you have a kind cluster: complete section 11.</li>
</ol><p><strong>Done when:</strong> step 1 prints <code>endpoint: 2 (blue=0, green=2)</code>; step 2 prints a canary share of about 5%; step 3 prints <code>25.0%</code> for the canary; step 4 prints <code>1.7</code> for step 10. Restore the files afterwards.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blue-green</span><span class="v">Bring up the full new version beside the old one, then switch once.</span></div>
<div class="kv"><span class="k">Canary</span><span class="v">A share of traffic uses the new version; measure before growing it.</span></div>
<div class="kv"><span class="k">Selector</span><span class="v">The label condition a Service or Deployment uses to pick Pods.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">The object listing the addresses of the Pods a Service selects, each with its ready state.</span></div>
<div class="kv"><span class="k">Weight</span><span class="v">A target's traffic share = its weight divided by the sum of weights.</span></div>
<div class="kv"><span class="k">Preview</span><span class="v">A separate door to test the new version before users enter.</span></div>
<div class="kv"><span class="k">Promote / abort</span><span class="v">The two decisions at each release step.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A Deployment has no blue-green or canary strategy; you build them from labels, a Service and two Deployments.</li>
<li>Blue-green is a selector change after green is Ready and tested; <code>patch</code> merges keys, <code>set selector</code> replaces the whole filter.</li>
<li>A selector change only steers new connections; open ones stay on the old version.</li>
<li>Replica-based canary gives coarse, approximate ratios; use weights for fine control.</li>
<li>With too few samples a gate both passes bad releases and aborts good ones.</li>
<li>Workers, cron and the database do not follow the selector; one VPS is still enough for most student projects.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/management/" target="_blank" rel="noopener">
  <span class="lc-ico">🐤</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Managing Workloads</span><span class="lc-sub">The canary section: two Deployments, the track label, ratio by replica count.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Virtual IPs and Service Proxies</span><span class="lc-sub">How kube-proxy picks a target Pod, and sessionAffinity.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/guides/traffic-splitting/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Gateway API — Traffic splitting</span><span class="lc-sub">Weights in HTTPRoute and a header-based test example.</span></span>
</a>
<a class="link-card" href="https://argoproj.github.io/argo-rollouts/features/canary/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Argo Rollouts — Canary</span><span class="lc-sub">setWeight and pause steps, and behaviour without a traffic router.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/canarying-releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Canarying Releases</span><span class="lc-sub">Choosing metrics, canary size and duration.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.3 · Blue-green và canary</span>
<h2>Chọn ai được gặp bản mới, bằng nhãn và một dòng selector</h2>
<p class="lead">Rolling update ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a> tự thay Pod, nhưng bạn không chọn được <strong>bao nhiêu khách</strong> gặp bản mới, cũng không chuyển hay lùi trong một nhát. Bài này làm hai việc đó <strong>bằng tay</strong> với nhãn: blue-green (xanh dương và xanh lá: hai bản chạy song song, đổi một lần) và canary (chim hoàng yến: cho một phần nhỏ dùng thử trước). Sau đó bạn biết khi nào làm tay không còn đủ.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-10-3-feature-flag">Gỡ lỗi 10.3</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3</a>: canary là cho một phần nhỏ lưu lượng (traffic, lượng request) chạy bản mới rồi đo <em>riêng theo phiên bản</em>; cờ tính năng (feature flag) tắt được một đoạn mã mà không deploy; schema cơ sở dữ liệu phải đổi theo kiểu mở rộng trước, thu hẹp sau. Bài này không giảng lại. Ta học cách <strong>cụm Kubernetes</strong> chia và chuyển lưu lượng, và những chỗ nó không làm như bạn tưởng.</p></div>

<h3>1. Ba cách đưa bản mới ra, bằng chuyện quán ăn</h3>
<p>Quán của bạn đổi công thức. Có ba cách:</p>
<ul>
<li><strong>Cuốn chiếu</strong> (rolling update): thay từng tổ bếp. Khách vào lúc đó gặp tổ cũ hay tổ mới là tuỳ may.</li>
<li><strong>Blue-green</strong>: dựng sẵn nguyên một bếp thứ hai nấu công thức mới, nếm thử kỹ, rồi đổi tấm biển chỉ đường. Có sự cố thì quay biển lại.</li>
<li><strong>Canary</strong>: chỉ một bàn trong mười được món mới. Bàn đó ổn thì tăng dần. Thợ mỏ ngày xưa mang chim hoàng yến xuống hầm để phát hiện khí độc sớm, tên gọi đến từ đó.</li>
</ul>
<table>
<thead><tr><th>Câu hỏi</th><th>Cuốn chiếu</th><th>Blue-green</th><th>Canary</th></tr></thead>
<tbody>
<tr><td>Ai gặp bản mới?</td><td>Tăng dần theo số Pod đã thay</td><td>Không ai, rồi mọi kết nối mới</td><td>Một phần bạn chọn</td></tr>
<tr><td>Lùi bằng cách nào?</td><td>Một lượt rollout ngược</td><td>Trỏ selector về bản cũ</td><td>Cho canary về 0</td></tr>
<tr><td>Số Pod lúc cao nhất (ví dụ)</td><td>3 bản sao, mặc định: 4</td><td>3 bản sao: 6</td><td>9 cũ + 1 mới: 10</td></tr>
<tr><td>Hai phiên bản cùng nhận khách?</td><td>Có</td><td>Gần như không (xem mục 4)</td><td>Có, lâu và cố ý</td></tr>
</tbody>
</table>
<p>Kubernetes <strong>không có</strong> <code>strategy.type: BlueGreen</code> hay <code>Canary</code>. Deployment chỉ có <code>RollingUpdate</code> và <code>Recreate</code>. Blue-green và canary là cách bạn <em>ghép</em> các đối tượng có sẵn: hai Deployment, một hay vài Service, và nhãn.</p>

<h3>2. Mảnh ghép duy nhất: Service chọn Pod theo nhãn</h3>
<p><strong>Service</strong> (dịch vụ) là một tên và địa chỉ cố định đứng trước một nhóm Pod, như số tổng đài không đổi dù nhân viên trực thay liên tục. Nó chọn Pod bằng <strong>selector</strong> (bộ lọc nhãn): Pod phải có <em>đủ mọi</em> cặp khoá và giá trị trong selector. Địa chỉ của các Pod được chọn được ghi trong đối tượng <strong>EndpointSlice</strong>, mỗi địa chỉ là một <strong>endpoint</strong> (điểm đích) kèm tình trạng Ready (sẵn sàng). Pod khớp selector nhưng <em>chưa</em> Ready vẫn có địa chỉ trong đó, với <code>conditions.ready: false</code>; bình thường chỉ endpoint ready mới nhận request mới. Chi tiết về Service ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>; nhãn và selector đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">bài 1.4</a>.</p>
<div class="callout warn"><p><strong>Thấy địa chỉ chưa có nghĩa là Pod đang nhận khách.</strong> Ví dụ green có 3 Pod nhưng mới 1 Pod Ready: EndpointSlice vẫn có thể liệt kê cả 3 địa chỉ, trong đó 2 địa chỉ mang <code>ready: false</code>. Bảng mặc định của <code>kubectl get endpointslices</code> không cho biết tình trạng này; thêm <code>-o yaml</code> rồi đọc <code>conditions.ready</code> của từng endpoint: <code>kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api -o yaml</code></p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bạn đổi selector</span><span class="lz-d">Một lần ghi vào đối tượng Service. Tên và địa chỉ của Service giữ nguyên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Endpoint được tính lại</span><span class="lz-d">Controller (bộ điều khiển) ghi lại EndpointSlice: các Pod khớp selector mới, kèm tình trạng ready của từng Pod.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Mỗi node cập nhật luật</span><span class="lz-d">kube-proxy trên từng node sửa luật chuyển tiếp. Mất một khoảng ngắn, không đồng thời tuyệt đối.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kết nối mới đi đường mới</span><span class="lz-d">Kết nối TCP đã mở sẵn vẫn nói chuyện với Pod cũ.</span></div>
</div>

<h3>3. Blue-green làm tay</h3>
<p>Mọi tệp nằm trong <code>chay/k8s-2-3-chien-luoc/</code>; cách chuẩn bị ở mục <strong>📦 Tệp của bài</strong>. Bài dùng namespace (không gian tên) riêng <code>labflow-release</code> để không đụng Deployment của bài 2.2. <strong>blue</strong> là bản đang phục vụ:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api-blue
  namespace: labflow-release
spec:
  replicas: 3
  selector:
    matchLabels:
      app: labflow-api
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-api
        slot: blue
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p>Tệp <code>bg-green.yaml</code> giống hệt, chỉ khác tên, nhãn <code>slot</code> (ô, vị trí) và ảnh. Ảnh <code>nginx</code> đóng vai LabFlow API: hai thẻ 1.27 và 1.28 cho ta phân biệt phiên bản qua header <code>Server</code> mà không phải build ảnh nào. Mỗi Pod có <code>readinessProbe</code> (phép thăm dò sẵn sàng): kubelet gọi thử, đạt thì Pod mới Ready. Service chính trỏ vào blue:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: labflow-release
spec:
  selector:
    app: labflow-api
    slot: blue
  ports:
    - port: 80
      targetPort: http</code></pre>
<p>Chương trình đầu đọc đúng các tệp YAML của bài bằng js-yaml và so blue với green (chạy thật ở máy soạn):</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/01-manifest.mjs</code></pre>
<div class="out">labflow-release-ns.yaml  Namespace/labflow-release
bg-blue.yaml             Deployment/labflow-api-blue
bg-green.yaml            Deployment/labflow-api-green
bg-service.yaml          Service/labflow-api
bg-preview.yaml          Service/labflow-api-preview
canary-web.yaml          Deployment/labflow-web-stable  Deployment/labflow-web-canary  Service/labflow-web
canary-httproute.yaml    Service/labflow-web-stable  Service/labflow-web-canary  HTTPRoute/labflow-web
rollout-argo.yaml        Rollout/labflow-web-auto

blue và green khác nhau ở:
  metadata.name: labflow-api-blue -&gt; labflow-api-green
  spec.selector.matchLabels.slot: blue -&gt; green
  spec.template.metadata.labels.slot: blue -&gt; green
  spec.template.spec.containers.0.image: nginx:1.27 -&gt; nginx:1.28</div>
<p>Quy trình một lần phát hành blue-green:</p>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Dựng green cạnh blue</div><div class="lz-nsub">Khách vẫn ở blue. Chờ rollout status của green báo xong.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Thử green qua cửa riêng</div><div class="lz-nsub">Service labflow-api-preview (xem trước) chỉ chọn slot=green. Chạy smoke-test (gọi thử các đường quan trọng) vào đó.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Đổi selector của Service chính</div><div class="lz-nsub">slot=blue thành slot=green.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quan sát, blue còn nguyên</div><div class="lz-nsub">Xấu thì đổi selector về blue.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Dọn blue</div><div class="lz-nsub">Sau khi đủ tin: cho blue về 0 bản sao. Lần phát hành sau, hai bên đổi vai (xem ngay dưới).</div></div></div>
</div>
<h4>Lần phát hành sau: hai bên đổi vai</h4>
<p>Sau lần đầu, <strong>green đang phục vụ khách</strong> và blue là chỗ trống để đặt bản mới. Nhưng <code>bg-preview.yaml</code> vẫn chọn <code>slot: green</code>. Nếu giữ nguyên, smoke-test sẽ thử đúng bản đang chạy và báo đạt, còn blue chưa ai thử đã nhận khách.</p>
<table>
<thead><tr><th>Đợt</th><th>Service chính (khách)</th><th>Service preview (thử)</th><th>Đặt bản mới vào</th></tr></thead>
<tbody>
<tr><td>Lần 1</td><td><code>slot=blue</code>, đổi sang green</td><td><code>slot=green</code></td><td>green</td></tr>
<tr><td>Lần 2</td><td><code>slot=green</code>, đổi sang blue</td><td><code>slot=blue</code></td><td>blue</td></tr>
</tbody>
</table>
<p>Quy tắc nhớ: <strong>preview luôn trỏ vào bên không phục vụ khách</strong>. Các lệnh cho lần 2, bắt đầu từ lúc khách ở green, blue đã về 0, và bản mới là <code>nginx:1.29</code> (làm trước bước dọn namespace ở mục 11). Khối lệnh mục 11 kết thúc ở blue, nên nếu tập ngay sau đó thì <strong>bắt buộc</strong> chạy bước 0.</p>
<pre><code class="language-bash"># 0. đưa về trạng thái xuất phát: khách ở green, blue về 0
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl scale deployment/labflow-api-blue --replicas=0 -n labflow-release
# 1. preview quay sang blue
kubectl patch service labflow-api-preview -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'
# 2. đổi ảnh của blue, bật lại và chờ Ready
kubectl set image deployment/labflow-api-blue api=nginx:1.29 -n labflow-release
kubectl scale deployment/labflow-api-blue --replicas=3 -n labflow-release
kubectl rollout status deployment/labflow-api-blue -n labflow-release
# 3. thử blue qua preview, phải thấy nginx 1.29
kubectl run thu-blue --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api-preview 2&gt;&amp;1 | grep Server'
# 4. chỉ khi đạt mới chuyển khách
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'</code></pre>
<p>Sau đó sửa <code>bg-blue.yaml</code>, <code>bg-service.yaml</code>, <code>bg-preview.yaml</code> trong Git cho khớp, nếu không lần <code>apply</code> sau sẽ đưa chúng về giá trị cũ. Trên PowerShell, sửa dòng trong tệp rồi <code>apply</code> thay cho <code>patch</code>.</p>
<h4>Lùi khi blue đã về 0</h4>
<p>Áp dụng khi green đang phục vụ, blue đã dọn và <em>chưa</em> đổi ảnh. Lúc này patch selector ngay thì Service trỏ vào một bên không có Pod nào: <strong>0 endpoint</strong>, mọi request mới đều lỗi. Phải bật blue, chờ Ready, rồi mới patch:</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Scale blue lên 3</span><span class="lz-d">Khách vẫn ở green.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ rollout status</span><span class="lz-d">Blue đủ Pod Ready mới đi tiếp.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Patch selector về blue</span><span class="lz-d">Service có sẵn endpoint ready để nhận khách.</span></div>
</div>
<pre><code class="language-bash">kubectl scale deployment/labflow-api-blue --replicas=3 -n labflow-release
kubectl rollout status deployment/labflow-api-blue -n labflow-release
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'</code></pre>

<p>Đổi selector bằng lệnh nào? Có hai lệnh trông giống nhau nhưng <strong>khác hẳn nhau</strong>. Cờ <code>--local</code> cho <code>kubectl</code> sửa trên tệp, không cần cụm:</p>
<div class="out">selector trong bg-service.yaml:   app=labflow-api,slot=blue
$ kubectl patch --local -f bg-service.yaml -p '{"spec":{"selector":{"slot":"green"}}}'
  selector thành: app=labflow-api,slot=green
$ kubectl set selector -f bg-service.yaml 'slot=green' --local
  selector thành: slot=green</div>
<p><code>patch</code> <strong>trộn</strong> khoá bạn đưa vào selector cũ, nên <code>app</code> được giữ. <code>set selector</code> <strong>thay cả</strong> selector, nên <code>app=labflow-api</code> biến mất và Service sẽ chọn mọi Pod có <code>slot=green</code> trong namespace, kể cả của ứng dụng khác.</p>
<p>Giờ xem selector quyết định ai nhận request. Mô phỏng đọc <code>bg-blue.yaml</code>, <code>bg-green.yaml</code>, <code>bg-service.yaml</code>; nó chỉ lọc theo nhãn và Ready (số <code>endpoint</code> nó in là số endpoint <em>ready</em>), bỏ qua mạng, độ trễ lan truyền và Pod đang tắt:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/02-selector-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/
A. Đúng như tệp bg-service.yaml
  selector: app=labflow-api,slot=blue
  endpoint: 3 (blue=3, green=0)
B. Đổi sang green, green đã Ready đủ
  selector: app=labflow-api,slot=green
  endpoint: 3 (blue=0, green=3)
C. Đổi sang green khi green mới Ready 1/3
  selector: app=labflow-api,slot=green
  endpoint: 1 (blue=0, green=1)
D. Gõ nhầm giá trị nhãn
  selector: app=labflow-api,slot=gren
  endpoint: 0 (blue=0, green=0)  &lt;= KHÔNG còn ai nhận request
E. Bỏ mất khoá slot
  selector: app=labflow-api
  endpoint: 6 (blue=3, green=3)</div>
<p>Ca C và D là hai tai nạn thật sự đáng sợ. Đổi sang green khi mới Ready 1/3 thì <em>một Pod gánh toàn bộ khách</em>. Gõ nhầm một chữ thì <em>không còn endpoint nào</em>, và Kubernetes không báo lỗi gì lúc bạn gõ: selector khớp 0 Pod là hợp lệ. Ca E trộn hai phiên bản.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đã patch sang green, rồi ai đó apply lại tệp cũ.</strong> <code>bg-service.yaml</code> trong Git vẫn ghi <code>slot: blue</code>. Lần <code>kubectl apply</code> kế tiếp đưa khách về blue trong im lặng, có thể lúc blue đã bị cho về 0. Cách tránh: coi lệnh patch là thao tác khẩn, sửa tệp và commit ngay; tốt hơn là đổi bản bằng chính pull request sửa dòng <code>slot</code>.</p></div>

<h3>4. Đổi selector không kéo kết nối cũ đi theo</h3>
<p>Điều này làm nhiều người bất ngờ. Service chọn Pod đích <strong>lúc một kết nối được mở</strong>, không phải cho từng request. Client dùng <strong>keep-alive</strong> (giữ kết nối để gửi nhiều request) vẫn nói chuyện với blue sau khi bạn đã đổi. Giống tổng đài đổi bảng phân máy: cuộc gọi đang nói không bị chuyển.</p>
<p>Ta tái hiện bằng HTTP thật trên máy soạn. Hai server <code>blue</code> và <code>green</code>, ở giữa là một cổng chuyển tiếp TCP tự viết, chọn đích khi kết nối được mở. Nó <em>không phải</em> kube-proxy, chỉ giữ đúng một tính chất đó:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/04-giu-ket-noi.mjs</code></pre>
<div class="out">Thử nghiệm HTTP thật trên 127.0.0.1 (blue :19900, green :19901, cổng chuyển tiếp :19902)

1. selector = blue                   | giữ kết nối: blue, blue   | kết nối mới: blue, blue
2. vừa đổi selector sang green       | giữ kết nối: blue, blue   | kết nối mới: green, green
3. tắt blue (đóng mọi kết nối của nó) | giữ kết nối: green, green | kết nối mới: green, green</div>
<p>Dòng 2 là mấu chốt: selector đã sang green, kết nối giữ sẵn vẫn trả <code>blue</code>. Chỉ khi blue đóng kết nối, client mới mở kết nối mới và sang green. Ba hệ quả:</p>
<ul>
<li>Đổi selector xong <strong>chưa được xoá blue ngay</strong>: còn request đang chạy trên đó.</li>
<li>Khi blue tắt, app phải <strong>tắt êm</strong> (nhận SIGTERM, tín hiệu "hãy dừng", rồi làm nốt request và đóng kết nối). Chi tiết ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</li>
<li>Client giữ kết nối rất lâu (WebSocket, pool của proxy hay của cơ sở dữ liệu) có thể ở lại bản cũ lâu hơn bạn nghĩ. Hai phiên bản vẫn phải sống chung được trong khoảng đó.</li>
</ul>

<h3>5. Canary bằng số bản sao</h3>
<p>Cách không cần cài thêm gì: hai Deployment cùng mang nhãn <code>app: labflow-web</code>, khác nhãn <code>track</code> (làn: <code>stable</code> là ổn định, <code>canary</code> là thử). Service <strong>chỉ chọn <code>app</code></strong>, nên gom cả hai. Tài liệu Kubernetes cũng mô tả đúng cách này.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-stable
  namespace: labflow-release
spec:
  replicas: 9
  selector:
    matchLabels:
      app: labflow-web
      track: stable
  template:
    metadata:
      labels:
        app: labflow-web
        track: stable
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-canary
  namespace: labflow-release
spec:
  replicas: 1
  selector:
    matchLabels:
      app: labflow-web
      track: canary
  template:
    metadata:
      labels:
        app: labflow-web
        track: canary
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<div class="out">Canary theo số bản sao (canary-web.yaml)
  selector: app=labflow-web
  endpoint: 10 (stable=9, canary=1) =&gt; phần của canary khoảng 10% số kết nối mới</div>
<p>Chú ý: <code>selector</code> của <em>mỗi Deployment</em> phải có <code>track</code> để hai bên không giành nhau; selector của <em>Service</em> thì cố ý bỏ <code>track</code>.</p>
<p>"1 trong 10 Pod" có nghĩa là "10% khách" không? Với kube-proxy chế độ iptables hoặc nftables, đích được chọn <strong>ngẫu nhiên cho mỗi kết nối mới</strong>. Mô phỏng dưới tính theo giả định đó, có hạt giống cố định:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/03-ti-le-canary.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — giả định: mỗi KẾT NỐI mới chọn ngẫu nhiên một endpoint
(quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/, chế độ iptables/nftables)

1. 10 endpoint, phần của canary trên giấy: 10.0%
  số kết nối | vào canary | thực tế
          10 |          1 | 10.0%
         100 |         11 | 11.0%
        1000 |        116 | 11.6%
       10000 |       1027 | 10.3%</div>
<p>Con số chỉ <em>xấp xỉ</em> 10%. Và muốn nhỏ hơn thì phải thêm Pod:</p>
<div class="out">2. Muốn tỉ lệ nhỏ bằng số bản sao thì phải có bao nhiêu Pod?
  stable + canary | phần canary
  1 + 1           | 50%
  3 + 1           | 25%
  9 + 1           | 10%
  19 + 1          | 5%
  99 + 1          | 1%</div>
<p>Muốn canary 1% bạn cần 100 Pod. Còn hai điều nữa mà số bản sao không làm được:</p>
<div class="out">3. Một người gửi k request, mỗi request một kết nối mới: khả năng trúng canary ít nhất 1 lần
  k=1   10.0%
  k=5   41.0%
  k=10  65.1%
  k=20  87.8%

4. Chỉ có 3 kết nối giữ lâu (keep-alive): khả năng canary không nhận GÌ = 72.9%</div>
<ul>
<li><strong>Không giữ người dùng ở một bản.</strong> Cùng một người có thể gặp bản mới rồi bản cũ ở cú bấm sau. Với giao diện web, trang HTML của bản này có thể xin tệp JS chỉ bản kia mới có.</li>
<li><strong>Ít kết nối thì tỉ lệ vô nghĩa.</strong> Nếu trước Service là một proxy giữ vài kết nối lâu dài, canary có thể không nhận gì cả, hoặc nhận quá nhiều.</li>
</ul>
<p><code>sessionAffinity: ClientIP</code> (dính phiên theo địa chỉ IP của bên gọi, mặc định giữ 10800 giây) làm một IP luôn về cùng Pod. Nhưng nếu mọi request đi qua một proxy thì Service chỉ thấy IP của proxy. Nhiều Ingress controller (bộ nhận request từ ngoài vào) còn tự cân bằng thẳng tới Pod, nên tỉ lệ khi đó do controller quyết định.</p>

<h3>6. Chia theo trọng số bằng HTTPRoute</h3>
<p><strong>Gateway API</strong> là bộ đối tượng mới để mô tả đường vào cụm. Trong đó <strong>HTTPRoute</strong> (luật định tuyến HTTP) cho đặt <strong>weight</strong> (trọng số) cho từng Service đích. Phần của một đích = weight của nó chia cho tổng weight; bỏ trống thì là 1; bằng 0 thì không nhận gì. Số phần này <strong>tách rời khỏi số Pod</strong>. Mỗi làn cần một Service riêng:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-web-stable
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
    track: stable
  ports:
    - port: 80
      targetPort: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web-canary
  namespace: labflow-release
spec:
  selector:
    app: labflow-web
    track: canary
  ports:
    - port: 80
      targetPort: http
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
  namespace: labflow-release
spec:
  parentRefs:
    - name: labflow-gateway
  rules:
    - matches:
        - headers:
            - name: x-labflow-canary
              value: "1"
      backendRefs:
        - name: labflow-web-canary
          port: 80
    - backendRefs:
        - name: labflow-web-stable
          port: 80
          weight: 95
        - name: labflow-web-canary
          port: 80
          weight: 5</code></pre>
<div class="out">5. Trọng số trong canary-httproute.yaml (phần = weight / tổng weight, không phụ thuộc số Pod)
  labflow-web-stable   weight=95  =&gt; 95.0%
  labflow-web-canary   weight=5   =&gt; 5.0%</div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Request vào</span><span class="lz-t">Gateway</span><span class="lz-d">Cửa vào do một phần mềm cài thêm vận hành.</span></div>
<div class="lz-step"><span class="lz-k">Luật 1</span><span class="lz-t">Có header x-labflow-canary: 1?</span><span class="lz-d">Có thì sang labflow-web-canary. Dành cho đội thử nội bộ.</span></div>
<div class="lz-step"><span class="lz-k">Luật 2</span><span class="lz-t">Còn lại: 95 / 5</span><span class="lz-d">Chia theo trọng số giữa Service stable và canary.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Tới Pod Ready</span><span class="lz-d">Trong mỗi làn, Pod nào cũng được.</span></div>
</div>
<p>Hai điều kiện mà người mới hay quên: HTTPRoute <strong>không có sẵn trong Kubernetes</strong>, phải cài CRD (định nghĩa loại đối tượng mới) của Gateway API <em>và</em> một controller (phần mềm đọc luật rồi chuyển request). Cụm kind mới dựng chưa có hai thứ đó, nên tệp trên ở bài này chỉ để đọc. Dựng thật ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">bài 3.4</a>. Chia theo trọng số cũng vẫn là chia <em>request</em>, không tự giữ một người ở một bản.</p>

<h3>7. Cổng quyết định: đo đủ rồi mới kết luận</h3>
<p>Canary không có cổng đo chỉ là deploy chậm. Cổng gồm: chỉ số nào (tỉ lệ lỗi, độ trễ), tính <em>riêng theo phiên bản</em>, ngưỡng nào thì huỷ, và <strong>cần bao nhiêu mẫu</strong>. Mục cuối hay bị bỏ qua. Chương trình dưới là phép tính xác suất, với các con số ngưỡng và tỉ lệ lỗi do bài giả định:</p>
<pre><code class="language-bash">node chay/k8s-2-3-chien-luoc/05-cong-canary.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — phép tính nhị thức, giả định các request độc lập với nhau
Cổng: huỷ khi tỉ lệ lỗi canary &gt; 2.0%. Bản hỏng lỗi 4.0%, bản tốt lỗi 1.0%.

request canary đã đo | bản hỏng LỌT qua | bản tốt bị huỷ OAN
                  20 |            44.2% |              18.2%
                 200 |             9.5% |               5.2%
                1000 |             0.0% |               0.1%</div>
<p>Với 20 request, bản hỏng lọt qua gần một nửa số lần, còn bản tốt cũng bị huỷ oan đáng kể. Với 1000 request thì cổng gần như không nhầm ("0.0%" là đã làm tròn, không phải bằng không). Muốn có mẫu thì phải chờ:</p>
<div class="out">Các nấc setWeight trong rollout-argo.yaml, cả hệ thống 2 request/giây (giả định):
nấc | phần canary | phút để canary nhận đủ 200 request
 10 |       10.0% | 16.7
 50 |       50.0% | 3.3</div>
<p>Phép tính nhẩm: phút = 200 / (request mỗi giây × phần của canary) / 60. Đồ án chỉ có vài người dùng thử thì canary theo tỉ lệ gần như không nói lên điều gì; smoke-test trên bản preview có ích hơn.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Nấc 1</span><span class="lz-t">Phần nhỏ</span><span class="lz-d">Chờ đủ mẫu. So tỉ lệ lỗi và độ trễ canary với stable trong cùng khoảng giờ.</span></div>
<div class="lz-step"><span class="lz-k">Đạt</span><span class="lz-t">Tăng nấc</span><span class="lz-d">Ví dụ lên một nửa, lại chờ đủ mẫu.</span></div>
<div class="lz-step"><span class="lz-k">Hỏng</span><span class="lz-t">Canary về 0</span><span class="lz-d">Cầm máu trước, đọc log sau.</span></div>
<div class="lz-step"><span class="lz-k">Xong</span><span class="lz-t">Bản mới thành stable</span><span class="lz-d">Cập nhật Deployment stable, rồi cho canary về 0. Ghi lại vào Git.</span></div>
</div>
<p>Cơ chế canary, SLO (mục tiêu chất lượng dịch vụ) và phân tích tự động ở quy mô lớn sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon/learn?lessonSlug=vhl-4-3-canary">Vận hành hệ thống lớn 4.3</a>.</p>

<h3>8. Khi nào cần công cụ</h3>
<table>
<thead><tr><th>Cách</th><th>Được</th><th>Thiếu</th><th>Hợp khi</th></tr></thead>
<tbody>
<tr><td>Tay: nhãn + Service</td><td>Không cài gì, hiểu rõ từng bước</td><td>Người phải canh, tỉ lệ thô, dễ gõ nhầm</td><td>Học, đội nhỏ, thỉnh thoảng phát hành</td></tr>
<tr><td>HTTPRoute (hoặc service mesh, lớp mạng riêng giữa các service)</td><td>Tỉ lệ mịn, lọc theo header</td><td>Vẫn đổi weight bằng tay, không tự đo</td><td>Đã có Gateway, cần 1–5%</td></tr>
<tr><td>Argo Rollouts, Flagger…</td><td>Tự đi theo nấc, tự đo, tự huỷ</td><td>Thêm CRD, controller phải vận hành và nâng cấp; cần hệ đo tin được</td><td>Phát hành thường xuyên, nhiều service, đã có metrics (chỉ số đo)</td></tr>
</tbody>
</table>
<p>Dấu hiệu nên dùng công cụ: bạn đã làm tay vài lần và có người quên một bước; việc canh chỉ số mất công mỗi lần; hoặc phát hành hằng ngày. Chưa có chỉ số theo phiên bản thì cài công cụ chưa giúp gì: nó không có gì để đo.</p>
<p><strong>Argo Rollouts</strong> thêm loại đối tượng <code>Rollout</code>, dùng <em>thay</em> Deployment. Đây là canary khai bằng nấc (đọc cho biết, cần cài controller):</p>
<pre><code class="language-yaml">apiVersion: argoproj.io/v1alpha1
kind: Rollout
metadata:
  name: labflow-web-auto
  namespace: labflow-release
spec:
  replicas: 10
  selector:
    matchLabels:
      app: labflow-web-auto
  template:
    metadata:
      labels:
        app: labflow-web-auto
    spec:
      containers:
        - name: web
          image: nginx:1.27
  strategy:
    canary:
      steps:
        - setWeight: 10
        - pause: {duration: 10m}
        - setWeight: 50
        - pause: {}</code></pre>
<ul>
<li><code>setWeight: 10</code>: đưa canary lên 10%. Không có bộ định tuyến lưu lượng đi kèm thì nó xấp xỉ bằng <em>số bản sao</em> (10 bản: 1 mới, 9 cũ), đúng giới hạn bạn thấy ở mục 5.</li>
<li><code>pause: {duration: 10m}</code>: chờ 10 phút rồi <em>tự đi tiếp</em>. <code>pause: {}</code>: đứng chờ người bấm tiếp (<code>kubectl argo rollouts promote labflow-web-auto -n labflow-release</code>). Huỷ: <code>kubectl argo rollouts abort labflow-web-auto -n labflow-release</code>. Hai lệnh này cần cài plugin <code>kubectl-argo-rollouts</code> (phần mở rộng của <code>kubectl</code>, cài riêng, không đi kèm controller trong cụm).</li>
<li>Muốn nó tự đo thì khai thêm <code>AnalysisTemplate</code> (khuôn phân tích: lấy chỉ số từ đâu, điều kiện đạt).</li>
<li>Kiểu blue-green: <code>strategy.blueGreen</code> với <code>activeService</code>, <code>previewService</code>; controller tự sửa selector của hai Service. <code>autoPromotionEnabled</code> mặc định <code>true</code>, tức là <strong>tự chuyển</strong>; đặt <code>false</code> nếu muốn thử bản preview rồi mới bấm. <code>scaleDownDelaySeconds</code> (giữ bản cũ thêm một lúc) mặc định 30.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng pause có hẹn giờ là đã kiểm tra.</strong> Trong tệp trên không có phép đo nào. Sau 10 phút bản mới đi tiếp dù đang trả lỗi. Với giả định 2 request mỗi giây, 10 phút ở nấc 10% chỉ cho khoảng 120 request, chưa đủ mức 200 đã tính ở mục 7. Cách tránh: gắn phân tích tự động, hoặc dùng <code>pause: {}</code> và để người đọc chỉ số rồi mới bấm.</p></div>

<h3>9. Thứ mà nhãn không chuyển: worker, cron và cơ sở dữ liệu</h3>
<p>Selector của Service chỉ điều khiển <em>request đi vào qua Service đó</em>. Hãy nghĩ tới LabFlow có worker (tiến trình chạy nền) gửi thông báo đặt phòng:</p>
<ul>
<li>Worker bản green <strong>tự đi lấy việc từ hàng đợi</strong> ngay khi khởi động. "Chưa chuyển khách" không ngăn được nó gửi email thật.</li>
<li>Việc hẹn giờ trong tiến trình chạy ở cả blue lẫn green, dễ chạy đôi. Job và CronJob ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4</a>.</li>
<li>Hai bản dùng chung một cơ sở dữ liệu. Migration phá tương thích làm blue hỏng <em>trước khi</em> bạn kịp chuyển, và lùi selector không lùi được dữ liệu.</li>
<li>Smoke-test vào bản preview mà bản preview nối dịch vụ thật thì nó ghi dữ liệu thật.</li>
</ul>

<h3>10. Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">kubectl</span><span class="lz-v">Gửi lệnh patch Service hoặc scale Deployment canary.</span></div>
<div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Kiểm quyền, lưu selector mới.</span></div>
<div class="lz-layer"><span class="lz-k">EndpointSlice controller</span><span class="lz-v">Trong kube-controller-manager: tính lại danh sách endpoint.</span></div>
<div class="lz-layer"><span class="lz-k">Deployment và ReplicaSet controller</span><span class="lz-v">Giữ đủ số Pod của blue, green, stable, canary. Chúng không biết gì về "blue-green".</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Chạy readinessProbe; Pod chưa Ready thì không thành endpoint nhận request.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy</span><span class="lz-v">Trên mỗi node, sửa luật chuyển tiếp theo EndpointSlice. Đây là chỗ "khách đổi đường".</span></div>
<div class="lz-layer"><span class="lz-k">CoreDNS</span><span class="lz-v">Không đổi gì: tên labflow-api vẫn trả cùng một địa chỉ Service. Vì vậy không phải chờ TTL (thời gian nhớ đệm DNS).</span></div>
</div>

<h3>11. Tự tay làm trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> và các tệp ở mục 📦. Phần blue-green:</p>
<pre><code class="language-bash">cd chay/k8s-2-3-chien-luoc
kubectl apply -f labflow-release-ns.yaml
kubectl apply -f bg-blue.yaml -f bg-service.yaml
kubectl rollout status deployment/labflow-api-blue -n labflow-release
kubectl apply -f bg-green.yaml -f bg-preview.yaml
kubectl rollout status deployment/labflow-api-green -n labflow-release
# thử riêng green qua Service xem trước
kubectl run thu-green --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api-preview 2&gt;&amp;1 | grep Server'
kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api
# chuyển sang green
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl get endpointslices -n labflow-release -l kubernetes.io/service-name=labflow-api
kubectl run thu-chinh --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api 2&gt;&amp;1 | grep Server'
# lùi về blue
kubectl patch service labflow-api -n labflow-release -p '{"spec":{"selector":{"slot":"blue"}}}'
# gọi lại từ trong cụm để xác nhận đã về blue
kubectl run thu-lui --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'wget -S -O /dev/null http://labflow-api 2&gt;&amp;1 | grep Server'</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lệnh thử qua preview in header Server của nginx bản 1.28; địa chỉ trong cột ENDPOINTS của EndpointSlice đổi sang bộ địa chỉ khác sau khi patch; Pod <code>thu-chinh</code> in nginx 1.28. <strong>Đạt khi:</strong> lệnh cuối (Pod <code>thu-lui</code>) in header <code>Server</code> của nginx 1.27. Nếu vẫn thấy 1.28, chờ vài giây cho luật chuyển tiếp cập nhật rồi chạy lại lệnh đó. Trên Windows PowerShell, dấu nháy trong đoạn JSON dễ hỏng: hãy sửa dòng <code>slot</code> trong <code>bg-service.yaml</code> rồi <code>kubectl apply</code>.</p></div>
<p><strong>Vì sao không gõ <code>wget http://labflow-api</code> trên máy mình?</strong> Tên <code>labflow-api</code> do DNS <em>của cụm</em> phân giải, máy bạn không biết tên đó. Nên ta tạo một Pod tạm trong cùng namespace, để nó gọi hộ, in kết quả rồi tự xoá (<code>--rm</code>):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Máy của bạn</span><span class="lz-t">kubectl run thu-lui</span><span class="lz-d">Chỉ ra lệnh và nhận chữ in về.</span></div>
<div class="lz-step"><span class="lz-k">Trong cụm</span><span class="lz-t">Pod tạm thu-lui</span><span class="lz-d">Chạy wget tới http://labflow-api.</span></div>
<div class="lz-step"><span class="lz-k">Trong cụm</span><span class="lz-t">Service labflow-api</span><span class="lz-d">Chuyển request tới một Pod ready theo selector.</span></div>
<div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Server: nginx/1.27…</span><span class="lz-d">Bạn đã lùi về blue.</span></div>
</div>
<p>Phần canary, đếm 100 kết nối mới:</p>
<pre><code class="language-bash">kubectl apply -f canary-web.yaml
kubectl rollout status deployment/labflow-web-stable -n labflow-release
kubectl rollout status deployment/labflow-web-canary -n labflow-release
kubectl run dem --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'for i in $(seq 100); do wget -S -O /dev/null http://labflow-web 2&gt;&amp;1 | grep Server; done | sort | uniq -c'
# huỷ canary
kubectl scale deployment/labflow-web-canary --replicas=0 -n labflow-release
# chờ Pod canary tắt hẳn rồi mới đếm
kubectl wait --for=delete pod -l app=labflow-web,track=canary -n labflow-release --timeout=60s
# đếm lại sau khi huỷ
kubectl run dem --rm -i --restart=Never -n labflow-release --image=busybox:1.36 -- sh -c 'for i in $(seq 100); do wget -S -O /dev/null http://labflow-web 2&gt;&amp;1 | grep Server; done | sort | uniq -c'
# xem xong mới dọn toàn bộ bài thực hành
kubectl delete namespace labflow-release</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> hai dòng đếm, một cho 1.27 và một cho 1.28, dòng 1.28 nhỏ hơn nhiều; mỗi lần chạy lại con số khác đi. <strong>Đạt khi:</strong> lượt đếm thứ hai (sau khi scale canary về 0 và <code>kubectl wait</code> báo xong, trước khi xoá namespace) chỉ còn một dòng 1.27 đủ 100. Lệnh <code>wait</code> cần thiết vì <code>scale</code> trả về ngay, trong khi Pod canary còn đang tắt. Nếu tổng vẫn dưới 100 hoặc còn 1.28, có thể node chưa cập nhật xong luật: đếm lại sau vài giây (request lỗi không in dòng <code>Server</code> nên không được đếm).</p></div>

<h3>12. "Nếu… thì sao?"</h3>
<ul>
<li><strong>Green không bao giờ Ready?</strong> Đừng chuyển. <code>rollout status</code> báo quá hạn, khách vẫn ở blue, bạn đọc <code>describe</code> và <code>logs</code> của Pod green.</li>
<li><strong>Cụm không đủ chỗ chạy gấp đôi?</strong> Pod green nằm Pending (chờ được xếp vào node). Dùng cuốn chiếu, hoặc canary nhỏ.</li>
<li><strong>HPA (tự co giãn) chỉ tăng stable?</strong> Tỉ lệ canary theo số bản sao tụt đi mà không ai đổi gì. Xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>.</li>
<li><strong>Muốn chỉ nhân viên nội bộ thấy bản mới?</strong> Dùng luật theo header như mục 6, hoặc cờ tính năng trong mã.</li>
<li><strong>Canary xanh nhưng người dùng vẫn kêu?</strong> Có thể lỗi chỉ ở một đường ít người gọi, bị số đông che. Đo theo từng route, không chỉ tổng.</li>
</ul>

<h3>13. Với cuongthai.com, và khi nào KHÔNG cần</h3>
<div class="note-ct"><p>cuongthai.com chạy Docker Compose trên một VPS, tráo container rồi smoke-test. <strong>18/08/2026</strong> ảnh backend dựng nhầm Dockerfile làm API trả 502 khoảng bảy phút: nếu bản mới được dựng cạnh bản cũ và phải qua readiness cùng smoke-test trên preview, nó không bao giờ được nhận khách. <strong>02/07/2026</strong> bản build cũ thiếu route: smoke-test vào preview <em>trước khi</em> chuyển bắt được. <strong>03/07/2026</strong> schema đi sau ảnh mới: blue-green và canary không chữa được. <strong>10/10/2026</strong> test ở máy cá nhân dùng khoá thật làm rác bucket production và gửi email thật: bản preview nối kho và email thật cũng gây đúng loại tai nạn đó.</p></div>
<p>Trên một VPS, ý tưởng blue-green vẫn làm được không cần Kubernetes: chạy hai bộ container, đổi đích trong cấu hình nginx rồi reload. Điều kiện là máy đủ bộ nhớ cho hai bản cùng lúc. Với đồ án SWP391 hay web cá nhân, tráo container, smoke-test và giữ thẻ ảnh cũ thường là đủ. Blue-green đáng khi gián đoạn và lùi chậm gây thiệt hại thật; canary đáng khi có đủ lưu lượng để đo và có người đọc số đo.</p>

<h3>14. Góc kẻ xấu, và một lần phát hành cùng lúc khắp nơi</h3>
<ul>
<li><strong>Chen Pod vào sau Service.</strong> Ai tạo được Pod mang nhãn khớp selector trong namespace, Pod đó có thể được nhận request thật và đọc dữ liệu trong request. Ai sửa được Service thì lái toàn bộ khách đi chỗ khác. Phòng: quyền tối thiểu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), tách namespace, review manifest.</li>
<li><strong>Tự chui vào canary.</strong> Luật theo header ai biết tên header cũng gửi được. Bản chưa kiểm kỹ bị phơi ra ngoài. Phòng: xoá header đó ở lớp ngoài cùng với khách lạ, và không coi header là xác thực.</li>
<li><strong>Preview công khai.</strong> Đừng đưa Service preview ra Internet không có đăng nhập.</li>
</ul>
<p><strong>Cloudflare, 02/07/2019</strong> (theo <a href="https://blog.cloudflare.com/details-of-the-cloudflare-outage-on-july-2-2019/" target="_blank" rel="noopener">bài phân tích của chính họ</a>): một luật tường lửa web chứa biểu thức chính quy viết kém làm CPU cạn, dịch vụ ngừng 27 phút. Phần mềm của họ đi qua các chặng thử dần, nhưng thay đổi luật được phép đẩy <em>toàn cầu một lần</em> để phản ứng nhanh với tấn công. Luật được đẩy ở chế độ chỉ mô phỏng, vậy mà vẫn chạy và ngốn CPU. Sau đó họ đổi quy trình sang phát hành luật theo chặng. Bài học: <strong>cấu hình cũng là một bản phát hành</strong>, và "chế độ không chặn" vẫn là mã đang chạy.</p>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
<li>Selector, số bản sao và trọng số nằm trong Git, đổi bằng pull request; production đi qua CI (dây chuyền tự động) hoặc GitOps (cụm tự đồng bộ theo Git) (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>), không patch tay trừ khẩn cấp.</li>
<li>Mỗi response, log và chỉ số mang nhãn phiên bản, để dashboard (bảng theo dõi) tách được stable và canary.</li>
<li>Runbook (sổ tay xử lý) ghi sẵn: ai được chuyển, ngưỡng huỷ, một lệnh lùi, giữ bản cũ bao lâu.</li>
<li>Dev thường chỉ được đọc production; quyền sửa Service hay bấm promote thuộc ít người hoặc thuộc pipeline.</li>
<li>Bản cũ được cho về 0 sau thời gian quan sát, vì chạy gấp đôi là tiền; chi phí theo dõi theo namespace.</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<p><strong>1 (intern/fresher): "Blue-green khác canary thế nào?"</strong><br>Mẫu: "Blue-green dựng đủ bản mới cạnh bản cũ rồi chuyển một lần; canary cho một phần nhỏ dùng bản mới rồi tăng dần." Hỏi tiếp: <em>vì sao không dùng blue-green cho mọi thứ?</em> Tốn gấp đôi tài nguyên, và lỗi chỉ lộ khi đã mở cho tất cả. Lỗi hay gặp: nói Deployment có sẵn strategy BlueGreen.</p>
<p><strong>2 (fresher): "Làm blue-green trên Kubernetes thuần ra sao?"</strong><br>Mẫu: "Hai Deployment khác nhãn slot, Service chọn một; chờ green Ready, thử qua Service preview, patch selector, giữ blue để lùi." Hỏi tiếp: <em>patch xong còn request nào vào blue không?</em> Có, trên kết nối đã mở. Lỗi hay gặp: xoá blue ngay sau khi patch.</p>
<p><strong>3 (1–2 năm): "Canary 10% bằng số bản sao có đúng 10% không?"</strong><br>Mẫu: "Chỉ xấp xỉ: chọn theo kết nối chứ không theo request hay người dùng, keep-alive và proxy làm lệch, muốn mịn thì cần HTTPRoute hoặc mesh." Hỏi tiếp: <em>giữ một người ở một bản bằng cách nào?</em> Định tuyến theo định danh người dùng hoặc cờ tính năng; sessionAffinity theo IP thì bị proxy làm hỏng. Lỗi hay gặp: nói 1/10 Pod là đúng 10% người dùng.</p>
<p><strong>4 (3+ năm): "Thiết kế phát hành an toàn cho một thay đổi có đổi schema và có worker."</strong><br>Mẫu: "Migration mở rộng trước và tương thích ngược; worker bật sau hoặc chịu được hai phiên bản; canary API với cổng đo theo phiên bản; thu hẹp schema ở lần phát hành sau." Hỏi tiếp: <em>ngưỡng huỷ đặt thế nào khi ít lưu lượng?</em> Cần cỡ mẫu tối thiểu, kéo dài thời gian đo, bổ sung kiểm thử tổng hợp. Lỗi hay gặp: tin rằng lùi selector là lùi được mọi thứ.</p>

<h3>📦 Tệp của bài: chép về máy trước</h3>
<p>Bài không có link tải, mọi tệp đều in trong trang. Cần Node 22 trở lên; <code>01-manifest.mjs</code> và mục 11 cần thêm <code>kubectl</code>.</p>
<pre><code class="language-bash">mkdir -p labflow-release/chay/k8s-2-3-chien-luoc
cd labflow-release
npm init -y
npm install js-yaml@4
# lưu đủ tệp rồi chạy từ thư mục này
node chay/k8s-2-3-chien-luoc/02-selector-sim.mjs</code></pre>
<p>Năm tệp YAML đã in ở trên: <code>bg-blue.yaml</code>, <code>bg-service.yaml</code> (mục 3), <code>canary-web.yaml</code> (mục 5), <code>canary-httproute.yaml</code> (mục 6), <code>rollout-argo.yaml</code> (mục 8). <code>bg-green.yaml</code> là bản chép <code>bg-blue.yaml</code> sửa đúng các chỗ sau (xem output của <code>01</code>):</p>
<table>
<thead><tr><th>Chỗ</th><th>blue</th><th>green</th></tr></thead>
<tbody>
<tr><td><code>metadata.name</code></td><td><code>labflow-api-blue</code></td><td><code>labflow-api-green</code></td></tr>
<tr><td><code>slot</code> trong <code>selector.matchLabels</code></td><td><code>blue</code></td><td><code>green</code></td></tr>
<tr><td><code>slot</code> trong <code>template.metadata.labels</code></td><td><code>blue</code></td><td><code>green</code></td></tr>
<tr><td><code>image</code></td><td><code>nginx:1.27</code></td><td><code>nginx:1.28</code></td></tr>
</tbody>
</table>
<h4>labflow-release-ns.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-release</code></pre>
<h4>bg-preview.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Service
metadata:
  name: labflow-api-preview
  namespace: labflow-release
spec:
  selector:
    app: labflow-api
    slot: green
  ports:
    - port: 80
      targetPort: http</code></pre>
<h4>chon.mjs (các chương trình khác nạp tệp này, để cùng thư mục)</h4>
<pre><code class="language-javascript">// chon.mjs — phần dùng chung: đọc YAML của bài, dựng danh sách Pod, lọc theo selector.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

export const dir = fileURLToPath(new URL('.', import.meta.url));
export const docs = (f) =&gt; yaml.loadAll(fs.readFileSync(dir + f, 'utf8')).filter(Boolean);

export function podsOf(deployment, ready = deployment.spec.replicas) {
  return Array.from({ length: deployment.spec.replicas }, (_, i) =&gt; ({
    name: &#96;&#36;{deployment.metadata.name}#&#36;{i + 1}&#96;,
    labels: deployment.spec.template.metadata.labels,
    image: deployment.spec.template.spec.containers[0].image,
    ready: i &lt; ready,
  }));
}

export const matches = (selector, labels) =&gt;
  Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);

export const endpoints = (selector, pods) =&gt;
  pods.filter((p) =&gt; p.ready &amp;&amp; matches(selector, p.labels));

export const show = (selector) =&gt;
  Object.entries(selector).map(([k, v]) =&gt; &#96;&#36;{k}=&#36;{v}&#96;).join(',');</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript">// 01-manifest.mjs — đọc mọi tệp YAML của bài, so blue với green, rồi nhờ kubectl client đổi selector trên tệp.
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
import { dir, docs, show } from './chon.mjs';

const files = ['labflow-release-ns.yaml', 'bg-blue.yaml', 'bg-green.yaml', 'bg-service.yaml',
  'bg-preview.yaml', 'canary-web.yaml', 'canary-httproute.yaml', 'rollout-argo.yaml'];
for (const f of files)
  console.log(&#96;&#36;{f.padEnd(24)} &#36;{docs(f).map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('  ')}&#96;);

const [blue] = docs('bg-blue.yaml');
const [green] = docs('bg-green.yaml');
const flat = (o, p = '') =&gt; (o !== null &amp;&amp; typeof o === 'object'
  ? Object.entries(o).flatMap(([k, v]) =&gt; flat(v, p ? &#96;&#36;{p}.&#36;{k}&#96; : k))
  : [[p, o]]);
const g = new Map(flat(green));
console.log('&#92;nblue và green khác nhau ở:');
for (const [k, v] of flat(blue)) if (g.get(k) !== v) console.log(&#96;  &#36;{k}: &#36;{v} -&gt; &#36;{g.get(k)}&#96;);

const kubectl = (args) =&gt; yaml.load(execFileSync('kubectl', args, {
  env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' }, encoding: 'utf8',
}));
const svc = dir + 'bg-service.yaml';
console.log(&#96;&#92;nselector trong bg-service.yaml:   &#36;{show(docs('bg-service.yaml')[0].spec.selector)}&#96;);
console.log('$ kubectl patch --local -f bg-service.yaml -p &#92;'{"spec":{"selector":{"slot":"green"}}}&#92;'');
const a = kubectl(['patch', '--local', '-f', svc, '-p', '{"spec":{"selector":{"slot":"green"}}}', '-o', 'yaml']);
console.log(&#96;  selector thành: &#36;{show(a.spec.selector)}&#96;);
console.log("$ kubectl set selector -f bg-service.yaml 'slot=green' --local");
const b = kubectl(['set', 'selector', '-f', svc, 'slot=green', '--local', '-o', 'yaml']);
console.log(&#96;  selector thành: &#36;{show(b.spec.selector)}&#96;);</code></pre>
<h4>02-selector-sim.mjs</h4>
<pre><code class="language-javascript">// 02-selector-sim.mjs — Pod nào nằm sau Service? Đọc đúng YAML của bài. Cờ: --selector=k=v,k=v  --green-ready=N
import { docs, podsOf, endpoints, show } from './chon.mjs';

const arg = (name) =&gt; process.argv.find((a) =&gt; a.startsWith(&#96;--&#36;{name}=&#96;))?.slice(name.length + 3);
const [blue] = docs('bg-blue.yaml');
const [green] = docs('bg-green.yaml');
const [svc] = docs('bg-service.yaml');

function report(title, selector, greenReady = green.spec.replicas) {
  const eps = endpoints(selector, [...podsOf(blue), ...podsOf(green, greenReady)]);
  const nBlue = eps.filter((p) =&gt; p.labels.slot === 'blue').length;
  console.log(&#96;&#36;{title}&#92;n  selector: &#36;{show(selector)}&#96;);
  console.log(&#96;  endpoint: &#36;{eps.length} (blue=&#36;{nBlue}, green=&#36;{eps.length - nBlue})&#36;{eps.length ? '' : '  &lt;= KHÔNG còn ai nhận request'}&#96;);
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/service/');
if (arg('selector') || arg('green-ready')) {
  const selector = arg('selector')
    ? Object.fromEntries(arg('selector').split(',').map((s) =&gt; s.split('=')))
    : svc.spec.selector;
  report('Theo cờ bạn đưa:', selector, Number(arg('green-ready') ?? green.spec.replicas));
} else {
  report('A. Đúng như tệp bg-service.yaml', svc.spec.selector);
  report('B. Đổi sang green, green đã Ready đủ', { ...svc.spec.selector, slot: 'green' });
  report('C. Đổi sang green khi green mới Ready 1/3', { ...svc.spec.selector, slot: 'green' }, 1);
  report('D. Gõ nhầm giá trị nhãn', { ...svc.spec.selector, slot: 'gren' });
  report('E. Bỏ mất khoá slot', { app: svc.spec.selector.app });

  const [stable, canary, web] = docs('canary-web.yaml');
  const eps = endpoints(web.spec.selector, [...podsOf(stable), ...podsOf(canary)]);
  const c = eps.filter((p) =&gt; p.labels.track === 'canary').length;
  console.log(&#96;&#92;nCanary theo số bản sao (canary-web.yaml)&#92;n  selector: &#36;{show(web.spec.selector)}&#96;);
  console.log(&#96;  endpoint: &#36;{eps.length} (stable=&#36;{eps.length - c}, canary=&#36;{c}) =&gt; phần của canary khoảng &#36;{(100 * c / eps.length).toFixed(0)}% số kết nối mới&#96;);
}</code></pre>
<h4>03-ti-le-canary.mjs</h4>
<pre><code class="language-javascript">// 03-ti-le-canary.mjs — tỉ lệ canary thật ra trông thế nào. Bộ sinh số ngẫu nhiên có hạt giống nên chạy lại ra cùng số.
import { docs, podsOf, endpoints } from './chon.mjs';

function random(seed) {
  return () =&gt; {
    seed = (seed + 0x6d2b79f5) | 0;
    let t = Math.imul(seed ^ (seed &gt;&gt;&gt; 15), 1 | seed);
    t ^= t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t);
    return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296;
  };
}
const [stable, canary, web] = docs('canary-web.yaml');
const eps = endpoints(web.spec.selector, [...podsOf(stable), ...podsOf(canary)]);
const share = eps.filter((p) =&gt; p.labels.track === 'canary').length / eps.length;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — giả định: mỗi KẾT NỐI mới chọn ngẫu nhiên một endpoint');
console.log('(quy tắc theo kubernetes.io/docs/reference/networking/virtual-ips/, chế độ iptables/nftables)&#92;n');
console.log(&#96;1. &#36;{eps.length} endpoint, phần của canary trên giấy: &#36;{(share * 100).toFixed(1)}%&#96;);
console.log('  số kết nối | vào canary | thực tế');
const r = random(23);
for (const n of [10, 100, 1000, 10000]) {
  let hit = 0;
  for (let i = 0; i &lt; n; i++) if (eps[Math.floor(r() * eps.length)].labels.track === 'canary') hit++;
  console.log(&#96;  &#36;{String(n).padStart(10)} | &#36;{String(hit).padStart(10)} | &#36;{(100 * hit / n).toFixed(1)}%&#96;);
}

console.log('&#92;n2. Muốn tỉ lệ nhỏ bằng số bản sao thì phải có bao nhiêu Pod?');
console.log('  stable + canary | phần canary');
for (const [s, c] of [[1, 1], [3, 1], [9, 1], [19, 1], [99, 1]])
  console.log(&#96;  &#36;{&#96;&#36;{s} + &#36;{c}&#96;.padEnd(15)} | &#36;{(100 * c / (s + c)).toFixed(0)}%&#96;);

console.log(&#96;&#92;n3. Một người gửi k request, mỗi request một kết nối mới: khả năng trúng canary ít nhất 1 lần&#96;);
for (const k of [1, 5, 10, 20])
  console.log(&#96;  k=&#36;{String(k).padEnd(3)} &#36;{(100 * (1 - (1 - share) ** k)).toFixed(1)}%&#96;);

console.log(&#96;&#92;n4. Chỉ có 3 kết nối giữ lâu (keep-alive): khả năng canary không nhận GÌ = &#36;{(100 * (1 - share) ** 3).toFixed(1)}%&#96;);

const route = docs('canary-httproute.yaml').find((d) =&gt; d.kind === 'HTTPRoute');
const refs = route.spec.rules.at(-1).backendRefs;
const total = refs.reduce((s, b) =&gt; s + (b.weight ?? 1), 0);
console.log('&#92;n5. Trọng số trong canary-httproute.yaml (phần = weight / tổng weight, không phụ thuộc số Pod)');
for (const b of refs)
  console.log(&#96;  &#36;{b.name.padEnd(20)} weight=&#36;{String(b.weight ?? 1).padEnd(3)} =&gt; &#36;{(100 * (b.weight ?? 1) / total).toFixed(1)}%&#96;);</code></pre>
<h4>04-giu-ket-noi.mjs</h4>
<pre><code class="language-javascript">// 04-giu-ket-noi.mjs — HTTP thật trên 127.0.0.1. "Cổng chuyển tiếp" chọn đích LÚC MỞ KẾT NỐI. Đây không phải kube-proxy.
import http from 'node:http';
import net from 'node:net';
import { setTimeout as sleep } from 'node:timers/promises';

const PORT = { blue: 19900, green: 19901, front: 19902 };
const listen = (s, port) =&gt; new Promise((ok, fail) =&gt; s.once('error', fail).listen(port, '127.0.0.1', ok));
const app = (name) =&gt; http.createServer((req, res) =&gt; res.end(name));
const blue = app('blue');
const green = app('green');
let selector = 'blue';
const sockets = new Set();
const front = net.createServer((client) =&gt; {
  const upstream = net.connect(PORT[selector], '127.0.0.1');
  for (const s of [client, upstream]) {
    sockets.add(s);
    s.on('error', () =&gt; { client.destroy(); upstream.destroy(); });
  }
  client.pipe(upstream).pipe(client);
});

const longLived = new http.Agent({ keepAlive: true, maxSockets: 1 });
const call = (agent) =&gt; new Promise((ok) =&gt; {
  http.get({ host: '127.0.0.1', port: PORT.front, agent }, (res) =&gt; {
    let body = '';
    res.on('data', (d) =&gt; { body += d; }).on('end', () =&gt; ok(body));
  }).on('error', (e) =&gt; ok(&#96;lỗi &#36;{e.code}&#96;));
});
const round = async (title) =&gt; {
  const a = [await call(longLived), await call(longLived)];
  const b = [await call(false), await call(false)];
  console.log(&#96;&#36;{title.padEnd(36)} | giữ kết nối: &#36;{a.join(', ').padEnd(12)} | kết nối mới: &#36;{b.join(', ')}&#96;);
};

const guard = setTimeout(() =&gt; { console.error('quá thời gian'); process.exit(1); }, 10000);
try {
  await listen(blue, PORT.blue);
  await listen(green, PORT.green);
  await listen(front, PORT.front);
  console.log('Thử nghiệm HTTP thật trên 127.0.0.1 (blue :19900, green :19901, cổng chuyển tiếp :19902)&#92;n');
  await round('1. selector = blue');
  selector = 'green';
  await round('2. vừa đổi selector sang green');
  blue.close();
  blue.closeAllConnections();
  await sleep(150);
  await round('3. tắt blue (đóng mọi kết nối của nó)');
} finally {
  longLived.destroy();
  for (const s of sockets) s.destroy();
  for (const s of [blue, green, front]) s.close();
  clearTimeout(guard);
}</code></pre>
<h4>05-cong-canary.mjs</h4>
<pre><code class="language-javascript">// 05-cong-canary.mjs — cần bao nhiêu request thì mới dám kết luận canary tốt hay hỏng? Tính nhị thức, không ngẫu nhiên.
import { docs } from './chon.mjs';

// xác suất có KHÔNG QUÁ k lỗi trong n request, mỗi request lỗi với xác suất p
function atMost(k, n, p) {
  let term = (1 - p) ** n, sum = term;
  for (let i = 1; i &lt;= k; i++) { term *= ((n - i + 1) / i) * (p / (1 - p)); sum += term; }
  return Math.min(sum, 1);
}
const pct = (x) =&gt; &#96;&#36;{(100 * x).toFixed(1)}%&#96;;
const LIMIT = 0.02;       // cổng: huỷ nếu tỉ lệ lỗi của canary &gt; 2%
const BAD = 0.04;         // bản hỏng: 4% request lỗi
const GOOD = 0.01;        // bản tốt: 1% request lỗi (nhiễu bình thường)
const RPS = 2;            // giả định: cả hệ thống nhận 2 request mỗi giây

console.log('MÔ PHỎNG (không phải Kubernetes thật) — phép tính nhị thức, giả định các request độc lập với nhau');
console.log(&#96;Cổng: huỷ khi tỉ lệ lỗi canary &gt; &#36;{pct(LIMIT)}. Bản hỏng lỗi &#36;{pct(BAD)}, bản tốt lỗi &#36;{pct(GOOD)}.&#92;n&#96;);
console.log('request canary đã đo | bản hỏng LỌT qua | bản tốt bị huỷ OAN');
for (const n of [20, 200, 1000]) {
  const k = Math.floor(n * LIMIT + 1e-9);
  console.log(&#96;&#36;{String(n).padStart(20)} | &#36;{pct(atMost(k, n, BAD)).padStart(16)} | &#36;{pct(1 - atMost(k, n, GOOD)).padStart(18)}&#96;);
}

const [rollout] = docs('rollout-argo.yaml');
console.log(&#96;&#92;nCác nấc setWeight trong rollout-argo.yaml, cả hệ thống &#36;{RPS} request/giây (giả định):&#96;);
console.log('nấc | phần canary | phút để canary nhận đủ 200 request');
for (const step of rollout.spec.strategy.canary.steps.filter((s) =&gt; s.setWeight !== undefined)) {
  const w = step.setWeight / 100;
  console.log(&#96;&#36;{String(step.setWeight).padStart(3)} | &#36;{pct(w).padStart(11)} | &#36;{(200 / (RPS * w) / 60).toFixed(1)}&#96;);
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<p>Chạy lệnh từ thư mục dự án; tên tệp không kèm đường dẫn nằm trong <code>chay/k8s-2-3-chien-luoc/</code>.</p>
<div class="callout ok"><ol>
<li>Chạy <code>02-selector-sim.mjs</code> với <code>--selector=app=labflow-api,slot=green --green-ready=2</code>. Đoán số endpoint trước.</li>
<li>Trong <code>canary-web.yaml</code> đổi <code>replicas: 9</code> của stable thành <code>19</code>, chạy lại <code>02-selector-sim.mjs</code> và <code>03-ti-le-canary.mjs</code>.</li>
<li>Trong <code>canary-httproute.yaml</code> đổi weight thành <code>3</code> và <code>1</code>. Tính nhẩm phần canary rồi chạy <code>03</code>.</li>
<li>Trong <code>05-cong-canary.mjs</code> đổi <code>RPS</code> thành <code>20</code> và xem số phút cần ở nấc 10.</li>
<li>Nếu có cụm kind: làm trọn mục 11.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 in <code>endpoint: 2 (blue=0, green=2)</code>; bước 2 in phần canary khoảng 5%; bước 3 in <code>25.0%</code> cho canary; bước 4 nấc 10 in <code>1.7</code>. Xong thì trả các tệp về giá trị cũ.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Blue-green (hai bản song song)</span><span class="v">Dựng đủ bản mới cạnh bản cũ rồi chuyển một lần.</span></div>
<div class="kv"><span class="k">Canary (thử trên phần nhỏ)</span><span class="v">Một phần lưu lượng dùng bản mới, đo rồi mới tăng.</span></div>
<div class="kv"><span class="k">Selector (bộ lọc nhãn)</span><span class="v">Điều kiện nhãn để Service hay Deployment chọn Pod.</span></div>
<div class="kv"><span class="k">EndpointSlice (danh sách điểm nhận)</span><span class="v">Đối tượng ghi địa chỉ các Pod khớp selector của Service, kèm tình trạng ready.</span></div>
<div class="kv"><span class="k">Weight (trọng số)</span><span class="v">Phần lưu lượng của một đích = weight chia tổng weight.</span></div>
<div class="kv"><span class="k">Preview (bản xem trước)</span><span class="v">Cửa riêng để thử bản mới trước khi khách vào.</span></div>
<div class="kv"><span class="k">Promote / abort (cho đi tiếp / huỷ)</span><span class="v">Hai quyết định ở mỗi nấc phát hành.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Deployment không có chiến lược blue-green hay canary; bạn ghép từ nhãn, Service và hai Deployment.</li>
<li>Blue-green là đổi selector sau khi green Ready và đã thử; <code>patch</code> trộn khoá, <code>set selector</code> thay cả bộ lọc.</li>
<li>Đổi selector chỉ lái kết nối mới; kết nối đang mở ở lại bản cũ.</li>
<li>Canary theo số bản sao cho tỉ lệ thô và xấp xỉ; muốn mịn thì dùng trọng số.</li>
<li>Không đủ mẫu thì cổng đo vừa cho lọt bản hỏng vừa huỷ oan bản tốt.</li>
<li>Worker, cron, cơ sở dữ liệu không đi theo selector; một VPS vẫn đủ cho đa số đồ án.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/management/" target="_blank" rel="noopener">
  <span class="lc-ico">🐤</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Managing Workloads</span><span class="lc-sub">Mục canary: hai Deployment, nhãn track, chỉnh tỉ lệ bằng số bản sao.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/networking/virtual-ips/" target="_blank" rel="noopener">
  <span class="lc-ico">🔀</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Virtual IPs and Service Proxies</span><span class="lc-sub">kube-proxy chọn Pod đích ra sao, và sessionAffinity.</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/guides/traffic-splitting/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Gateway API — Traffic splitting</span><span class="lc-sub">Trọng số trong HTTPRoute và ví dụ thử theo header.</span></span>
</a>
<a class="link-card" href="https://argoproj.github.io/argo-rollouts/features/canary/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Argo Rollouts — Canary</span><span class="lc-sub">Các nấc setWeight, pause và hành vi khi không có bộ định tuyến.</span></span>
</a>
<a class="link-card" href="https://sre.google/workbook/canarying-releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📗</span>
  <span class="lc-body"><span class="lc-title">Google SRE Workbook — Canarying Releases</span><span class="lc-sub">Chọn chỉ số, cỡ nhóm thử và thời gian đo.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.4 — Jobs and CronJobs|||2.4 — Job và CronJob",
      slug: "k8s-2-4-jobs",
      type: "LESSON",
      isFreePreview: true,
      description: "Chạy migration một lần bằng Job và việc định kỳ bằng CronJob: thử lại mấy lần, chạy chồng, lỡ lượt, và khi nào một VPS với crontab vẫn đủ.",
      content: `${SL('k8s-02-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.4 · Jobs and CronJobs</span>
<h2>Some work must finish and stop, and Kubernetes counts "done" very differently from "running"</h2>
<p class="lead">The last three lessons were about apps that must <strong>run forever</strong>. This one is about work that <strong>runs once and ends</strong>: a migration (a change to the database structure), a batch of images, a nightly cleanup. After it you can write a Job and a CronJob, predict how many times a failure is retried, and know what happens to a missed scheduled run.</p>

<div class="callout ok"><p>↪ Already covered in <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux 11.2</a> and <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Queues 4.1</a>: crontab and systemd timers schedule work on one machine; put <code>node-cron</code> inside an app, run several replicas, and every replica fires. We do not repeat that. Here we study the cluster's <code>Job</code> and <code>CronJob</code> objects: their fields, the retry rules, and the rules for overlapping and missed runs.</p></div>

<h3>1. The cook on shift and the worker called for one task</h3>
<p>In a restaurant the cook on shift must <em>always be there</em>: if one leaves, another is called. That is a Deployment. A drain cleaner is called for <em>exactly one task</em>: when finished they go home, and their leaving is <strong>good news</strong>. That is a <strong>Job</strong> (work that runs to completion). The calendar on the wall saying "call them at 02:30 every night" is a <strong>CronJob</strong> (a Job on a schedule).</p>
<p>What if you put a migration in a Deployment? The script finishes and exits with code 0 (success). A Deployment's Pod always has <code>restartPolicy: Always</code> (restart on any exit), so the kubelet runs it again and again and you see <code>CrashLoopBackOff</code> although nothing is wrong.</p>
<table>
<thead><tr><th>Question</th><th>Deployment</th><th>Job</th><th>CronJob</th></tr></thead>
<tbody>
<tr><td>Goal</td><td>Always N Pods</td><td>N successful runs</td><td>Create Jobs on a schedule</td></tr>
<tr><td>Container exits 0</td><td>It is restarted</td><td>Counted as one completion</td><td>(the Job below decides)</td></tr>
<tr><td>LabFlow example</td><td>API, web, worker</td><td>Migration, bulk thumbnails</td><td>Delete expired bookings nightly</td></tr>
</tbody>
</table>
<p>Three nested layers, like Deployment → ReplicaSet → Pod in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CronJob</span><span class="lz-v">Holds the schedule. When it is time, it stamps out a Job.</span></div>
<div class="lz-layer"><span class="lz-k">Job</span><span class="lz-v">Holds the goal "enough successes" and the retry rules. Creates Pods.</span></div>
<div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">One attempt. It ends as Succeeded or Failed.</span></div>
<div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">The real program. Exit code 0 means done, anything else is an error.</span></div>
</div>

<h3>2. Your first Job: a one-off migration</h3>
<p>A migration changes table structure, for example by adding a column. It has to run <em>once per version</em>, before the new app takes traffic. How to write a safe migration is in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy 5.2 (expand, then contract)</a>; here we deal with "who runs it in the cluster". The <code>busybox:1.36</code> image only plays the part of the migration command, so you can try it without a database.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-v2
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  ttlSecondsAfterFinished: 86400
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'ap dung 002_them_cot'; sleep 5; echo xong"]</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">restartPolicy</span><span class="v">A Job accepts only <code>Never</code> or <code>OnFailure</code>. A plain Pod defaults to <code>Always</code>, so you <strong>must</strong> write it.</span></div>
<div class="kv"><span class="k">backoffLimit (failures forgiven)</span><span class="v">Default 6. Here it is 3.</span></div>
<div class="kv"><span class="k">activeDeadlineSeconds (overall deadline)</span><span class="v">The whole Job may live at most this long, all attempts together.</span></div>
<div class="kv"><span class="k">ttlSecondsAfterFinished (self-cleanup)</span><span class="v">A completed or failed Job is deleted with its Pods after this many seconds (86400 = 1 day). Without it, a hand-made Job stays forever.</span></div>
</div>
<p><code>automountServiceAccountToken: false</code> means the Pod gets no badge for calling the cluster API: a migration only needs to talk to the database (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying the API's labels onto the migration Pod.</strong> If the Job's Pod carries <code>app: labflow-api</code>, a Service selecting that label (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">lesson 2.3</a>) may send user requests to the migration Pod, where no server listens. Avoid it: give it its own label such as <code>app: labflow-migrate</code>. Also do not write a <code>selector</code> for a Job: the cluster generates a unique one.</p></div>
<p>The part really run on the authoring machine: read every YAML file of the lesson with js-yaml, then ask <code>kubectl</code> 1.34.1 (client only, no cluster) for Job and CronJob skeletons. A different version on your machine may print slightly different lines.</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/01-manifest.mjs</code></pre>
<div class="out">cleanup-cronjob.yaml     CronJob/labflow-cleanup  restartPolicy=Never
labflow-ns.yaml          Namespace/labflow-dev
migrate-job-hong.yaml    Job/labflow-migrate-hong  restartPolicy=Never
migrate-job-policy.yaml  Job/labflow-migrate-policy  restartPolicy=Never
migrate-job.yaml         Job/labflow-migrate-v2  restartPolicy=Never
thu-cronjob.yaml         CronJob/labflow-thu  restartPolicy=Never
thumb-indexed-job.yaml   Job/labflow-thumbs  restartPolicy=Never

$ kubectl create job thu-job --image=busybox:1.36 --dry-run=client -o yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: thu-job
spec:
  template:
    metadata: {}
    spec:
      containers:
      - image: busybox:1.36
        name: thu-job
        resources: {}
      restartPolicy: Never
status: {}

$ kubectl create cronjob thu-cron --image=busybox:1.36 "--schedule=30 2 * * *" --dry-run=client -o yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: thu-cron
spec:
  jobTemplate:
    metadata:
      name: thu-cron
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - image: busybox:1.36
            name: thu-cron
            resources: {}
          restartPolicy: OnFailure
  schedule: 30 2 * * *
status: {}</div>
<p>Notice: the <code>create job</code> skeleton sets <code>restartPolicy: Never</code>, while <code>create cronjob</code> sets <code>OnFailure</code>. Do not trust a generator's defaults; read them and choose on purpose.</p>

<h3>3. When a run fails: how many retries, how far apart</h3>
<table>
<thead><tr><th></th><th><code>restartPolicy: Never</code></th><th><code>restartPolicy: OnFailure</code></th></tr></thead>
<tbody>
<tr><td>On a container failure</td><td>The Job creates a <strong>new Pod</strong></td><td>The kubelet restarts the container <strong>in the same Pod</strong></td></tr>
<tr><td>backoffLimit counts</td><td>Failed Pods</td><td>Container restarts</td></tr>
<tr><td>Reading logs of a failure</td><td>Each failed attempt keeps its own Pod (except a Pod still running when the Job passes its deadline, see the end of this section)</td><td>At the limit the Pod is terminated, logs are hard to recover</td></tr>
</tbody>
</table>
<p>For a migration choose <code>Never</code>: you need the log of the <em>first</em> failure. Between attempts the Job controller waits longer and longer: 10 seconds, 20, 40… <strong>capped at 10 minutes</strong>. Do not confuse it with the kubelet's CrashLoopBackOff (capped at 5 minutes).</p>
<p><code>02-job-sim.mjs</code> reads your own YAML file and walks through each attempt. It keeps these rules: the Job fails when failures are <em>greater than</em> <code>backoffLimit</code>, the delay doubles, the overall deadline wins. It <em>ignores</em> scheduling, image pulls and node failures. The seconds per run are an assumption. Its output is in Vietnamese.</p>
<p>A migration that always fails, <code>backoffLimit: 3</code>:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-hong.yaml --exit=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-hong: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 1: failed=3, chờ 40s rồi mới tạo Pod mới
t= 130s  tạo Pod lần 4
t= 150s  Pod thoát 1: failed=4 &gt; 3 =&gt; Job Failed, reason=BackoffLimitExceeded</div>
<p><code>backoffLimit: 3</code> means at most <strong>4</strong> Pods: the first try and 3 retries. If the error is passing (the database is still starting), retrying saves you:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job.yaml --exit=1,1,0</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-v2: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 0 =&gt; Job Complete</div>
<p>What with the default of 6? The 300-second overall deadline cuts first:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-hong.yaml --exit=1 --backoff=6</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-hong: backoffLimit=6 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 1: failed=3, chờ 40s rồi mới tạo Pod mới
t= 130s  tạo Pod lần 4
t= 150s  Pod thoát 1: failed=4, chờ 80s rồi mới tạo Pod mới
t= 230s  tạo Pod lần 5
t= 250s  Pod thoát 1: failed=5, chờ 160s rồi mới tạo Pod mới
t= 300s  Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)</div>
<p>And if the migration does not fail but <strong>hangs</strong>, for example waiting for a table lock? No attempt ever "fails", so <code>backoffLimit</code> is useless. Only <code>activeDeadlineSeconds</code> rescues you:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job.yaml --exit=treo</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-v2: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t= 300s  Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)</div>
<div class="callout warn"><p><strong>The exception to "each attempt keeps its own Pod".</strong> When <code>activeDeadlineSeconds</code> is exceeded, the Job controller <strong>deletes the running Pod</strong>. With the Pod gone, the log of the hung attempt is usually gone too, exactly when you need to know where it got stuck. Pods that had already Failed stay; but in a hang on the very first attempt, like the one above, there may be no Pod left at all, and <code>kubectl logs job/…</code> has nothing to read. Avoid it: ship logs out of the cluster (a central log system), or follow them while the Job is still running, from a second terminal once the Pod is Running:</p></div>
<pre><code class="language-bash">kubectl -n labflow-dev logs -f job/labflow-migrate-v2</code></pre>

<h3>4. Which errors deserve a retry: podFailurePolicy</h3>
<p>Broken SQL stays broken after 100 tries. <strong>podFailurePolicy</strong> (rules for failed Pods, stable since 1.31) lets you say "on exit code 2, give up now". It requires <code>restartPolicy: Never</code>. Your migration script must define its own exit codes; here 2 = an error that rerunning cannot fix.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-policy
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  podFailurePolicy:
    rules:
      - action: FailJob
        onExitCodes:
          containerName: migrate
          operator: In
          values: [2]
      - action: Ignore
        onPodConditions:
          - type: DisruptionTarget
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'loi: SQL sai cu phap'; exit 2"]</code></pre>
<p>Rules are checked top to bottom and the first match wins. The second rule says: if the Pod is evicted because the cluster needs it (condition <code>DisruptionTarget</code>, for example when a node is drained for maintenance), <code>Ignore</code> it, do not charge <code>backoffLimit</code>. The simulation only evaluates the exit-code rule:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-policy.yaml --exit=2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-policy: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 2: luật FailJob khớp =&gt; Job Failed ngay, không thử lại</div>

<h3>5. A Job can still run twice: write migrations that survive it</h3>
<p>The Job documentation says it plainly: even with <code>completions: 1</code>, <code>parallelism: 1</code> and <code>restartPolicy: Never</code>, the same program may sometimes be started twice. So a migration must be <strong>idempotent</strong> (running it many times has the same result as once, see <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Queues 3.2</a>). Picture it: every worker checks the logbook "has this been done?" before picking up a hammer, and only one holds the logbook at a time.</p>
<p>This is a real run with <code>node:sqlite</code> (built into recent Node 22; it may print an experimental warning). The core: take a lock, check the <code>_migrations</code> table, apply, record, all in one transaction (everything or nothing):</p>
<pre><code class="language-javascript">db.exec('BEGIN IMMEDIATE');            <span class="tok-comment">// take the write lock</span>
for (const [name, sql] of list) {
  if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
  db.exec(sql);
  db.prepare('INSERT INTO _migrations VALUES (?)').run(name);
}
db.exec('COMMIT');                     <span class="tok-comment">// ROLLBACK if anything failed</span></code></pre>
<div class="callout warn"><p><code>BEGIN IMMEDIATE</code> is <strong>SQLite</strong> syntax; do not carry this over as is to LabFlow's PostgreSQL, where a plain <code>BEGIN</code> does not stop a second migration process. PostgreSQL needs an explicit lock, for example <code>SELECT pg_advisory_xact_lock(&lt;a fixed number&gt;)</code> right after <code>BEGIN</code>, and only then check the <code>_migrations</code> table (the lock is released on <code>COMMIT</code> or <code>ROLLBACK</code>; this relies on the default Read Committed isolation level); or use a migration tool that already locks.</p></div>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/05-migrate.mjs</code></pre>
<div class="out">A. Hai tiến trình cùng chạy một lúc (như hai Pod của cùng một Job)
  không còn gì để áp dụng
  áp dụng 001_tao_bang, 002_them_cot
B. Chạy lại lần nữa
  lần 3: không còn gì để áp dụng -&gt; mã thoát 0
C. Migration hỏng ở câu lệnh thứ hai
  lần 4: lỗi "no such table: bang_khong_co", đã ROLLBACK -&gt; mã thoát 1
  cột của booking: id, room, note</div>
<p>Two processes ran at once: one did the work, the other waited and found nothing left. The failed run left no half-added <code>owner</code> column. Tools such as <code>prisma migrate deploy</code> keep their own logbook table too. But not every statement fits inside a transaction, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-4-migration-nua-chung">Deploy 5.4</a> on half-applied migrations.</p>

<h3>6. Putting the migration Job into the delivery chain</h3>
<p>Kubernetes does <strong>not</strong> know that "this Job must finish before that Deployment". Apply a whole folder and both start together. Ordering is the job of the pipeline (the automated chain):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create a Job named after the version</span><span class="lz-d"><code>labflow-migrate-v2</code>, image of the same version as the API about to ship.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Wait for the result</span><span class="lz-d">Check the Job's <code>Complete</code> or <code>Failed</code> condition.</span></div>
<div class="lz-step"><span class="lz-k">Step 3a</span><span class="lz-t">Complete</span><span class="lz-d">Only then update the Deployment (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>), wait for the rollout, smoke-test.</span></div>
<div class="lz-step"><span class="lz-k">Step 3b</span><span class="lz-t">Failed</span><span class="lz-d">Stop. The old API is still serving. Print logs, a person fixes it.</span></div>
</div>
<p>The script below runs from the folder holding <code>migrate-job.yaml</code>. On the authoring machine it was only syntax-checked with <code>bash -n</code> and tried against a fake <code>kubectl</code>; it has <strong>not run against a real cluster</strong>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run the migration FIRST; the API may be updated only when the Job is Complete.
set -euo pipefail
NS=labflow-dev
JOB=labflow-migrate-v2

kubectl apply -f migrate-job.yaml
cond() { kubectl -n "$NS" get job "$JOB" -o jsonpath="{.status.conditions[?(@.type=='$1')].status}"; }

for _ in $(seq 1 70); do
  if [ "$(cond Complete)" = "True" ]; then
    echo "migration xong, được phép cập nhật API"
    exit 0
  fi
  if [ "$(cond Failed)" = "True" ]; then
    echo "migration HỎNG, dừng deploy" &gt;&amp;2
    # past the deadline the running Pod was deleted, there may be no log left
    kubectl -n "$NS" logs "job/$JOB" &gt;&amp;2 || echo "không đọc được log, xem hệ thống log tập trung" &gt;&amp;2
    exit 1
  fi
  sleep 5
done
echo "quá giờ chờ, dừng deploy" &gt;&amp;2
exit 1</code></pre>
<p>The <code>Failed</code> branch tries to print the log, but do not count on there being one. If the Job failed with <code>DeadlineExceeded</code>, the running Pod has been deleted (section 3): <code>logs</code> may report that it finds no Pod, or only show the log of a different attempt. The part after <code>||</code> lets the script still reach <code>exit 1</code> and say where to look. To be sure you have the log of a hung attempt, ship logs out of the cluster, or run <code>kubectl logs -f</code> while the Job is still running.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — relying only on <code>kubectl wait --for=condition=complete</code>.</strong> If the Job fails, <code>complete</code> never becomes true and the command sits until <code>--timeout</code> without telling you it failed long ago. Avoid it: check both <code>Complete</code> and <code>Failed</code>, as the script does.</p></div>
<p>What about the next version? A Job's <code>spec.template</code> <strong>cannot be changed</strong>. Change the image and apply it onto a Job of the same name and it is rejected with <code>field is immutable</code>. Apply the identical file again and nothing reruns. So: a new Job name per version. Remember too that once the TTL has deleted the Job, the next apply creates it and <strong>runs it again</strong>: one more reason for idempotent migrations. Helm and Argo CD have "hooks" for this ordering, coming in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">lesson 7.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>.</p>
<p>Why not put the migration into the Deployment's <code>initContainers</code>? Because it runs <em>every time a Pod is created</em>: 4 replicas mean 4 runs, a replaced Pod adds another, and a rollback runs the old version's command.</p>
<p><strong>A true story.</strong> On 03/07/2026 two automatic deploy processes of cuongthai.com raced each other and the feed returned 500 because the schema (database structure) lagged behind the new image. A Job plus a waiting step prevents "new app before its migration" <em>inside one chain</em>. It does <strong>not</strong> prevent two chains running side by side: two versions have two Job names and both get created. You still need a single deploy path, or a lock in CI.</p>

<h3>7. Many similar tasks: completions and parallelism</h3>
<p>Six batches of lab-room photos need thumbnails. <code>completions</code> is how many successes you need; <code>parallelism</code> is how many workers may act at once. Both default to 1. <code>completionMode: Indexed</code> hands each Pod a number from 0 through the <code>JOB_COMPLETION_INDEX</code> variable, like giving each worker a batch number.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-thumbs
  namespace: labflow-dev
spec:
  completions: 6
  parallelism: 2
  completionMode: Indexed
  backoffLimit: 4
  template:
    metadata:
      labels:
        app: labflow-thumbs
    spec:
      restartPolicy: Never
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sh", "-c", "echo &#92;"xu ly lo so $JOB_COMPLETION_INDEX&#92;"; sleep 10"]</code></pre>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/03-song-song.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
completions=6 parallelism=2 completionMode=Indexed
t=  0s  tạo Pod JOB_COMPLETION_INDEX=0 (đang chạy: 1)
t=  0s  tạo Pod JOB_COMPLETION_INDEX=1 (đang chạy: 2)
t= 10s  lô 1 xong
t= 10s  tạo Pod JOB_COMPLETION_INDEX=2 (đang chạy: 2)
t= 20s  lô 2 xong
t= 20s  tạo Pod JOB_COMPLETION_INDEX=3 (đang chạy: 2)
t= 30s  lô 0 xong
t= 30s  tạo Pod JOB_COMPLETION_INDEX=4 (đang chạy: 2)
t= 40s  lô 3 xong
t= 40s  lô 4 xong
t= 40s  tạo Pod JOB_COMPLETION_INDEX=5 (đang chạy: 1)
t= 50s  lô 5 xong

Đổi parallelism, giữ nguyên việc:
  parallelism=1 =&gt; xong sau 90s
  parallelism=2 =&gt; xong sau 50s
  parallelism=3 =&gt; xong sau 30s
  parallelism=6 =&gt; xong sau 30s</div>
<p>Going from 3 to 6 workers is no faster, because batch 0 takes 30 seconds (assumed) and nobody can share it. Each parallel Pod also eats CPU and RAM and <em>opens its own database connections</em>: <code>parallelism: 50</code> can exhaust the PostgreSQL connections your API needs.</p>
<p>There is one more shape, the <strong>work queue</strong>: leave <code>completions</code> unset, set <code>parallelism</code>, let Pods pull work from a queue and exit 0 when it is empty. If work arrives all day long, that is a worker in a Deployment, not a Job.</p>

<h3>8. CronJob: a calendar that stamps out Jobs</h3>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-cleanup
  namespace: labflow-dev
spec:
  schedule: "30 2 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 7200
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        metadata:
          labels:
            app: labflow-cleanup
        spec:
          restartPolicy: Never
          automountServiceAccountToken: false
          containers:
            - name: cleanup
              image: busybox:1.36
              command: ["sh", "-c", "date; echo 'xoa dat cho het han'"]</code></pre>
<p>The whole <code>jobTemplate</code> block is a Job like the ones above. <code>schedule</code> has 5 fields: minute, hour, day of month, month, day of week. <code>"30 2 * * *"</code> is 02:30 every day.</p>
<p><code>successfulJobsHistoryLimit</code> and <code>failedJobsHistoryLimit</code> are how many <em>succeeded</em> and how many <em>failed</em> Jobs are kept for you to inspect. The defaults are 3 and 1; this file sets 3 and 3 so you can still compare several bad nights in a row. Older Jobs are deleted <strong>together with their Pods, so their logs are lost</strong>. For example, with 3: once the fourth night succeeds, the successful Job of the first night is deleted. Setting 0 keeps no Job of that kind.</p>
<table>
<thead><tr><th></th><th><code>…JobsHistoryLimit</code></th><th><code>ttlSecondsAfterFinished</code></th></tr></thead>
<tbody>
<tr><td>Deletes by</td><td><strong>Count</strong> of Jobs kept</td><td><strong>Time</strong> since the Job finished</td></tr>
<tr><td>Written in</td><td>The CronJob's <code>spec</code></td><td>The Job's <code>spec</code> (for a CronJob, <code>jobTemplate.spec</code>)</td></tr>
<tr><td>Applies to</td><td>Jobs managed by that CronJob</td><td>Any Job that sets the field</td></tr>
</tbody>
</table>
<p>With both set, whichever comes first deletes: a TTL of 3600 seconds removes a Job after one hour even if the history limit still has room.</p>
<p><code>timeZone</code> (stable since 1.27) is well worth writing. Left empty, the schedule is read in the local time of the <code>kube-controller-manager</code> process, not yours. Do not write <code>TZ=</code> or <code>CRON_TZ=</code> inside <code>schedule</code>: the cluster rejects it. A CronJob name is at most 52 characters, because a suffix is appended for the Job name.</p>
<p><code>04-cron-sim.mjs</code> simulates the controller. Part A shows that 02:30 Vietnam time is 19:30 UTC the day before, and that the Job name suffix is the scheduled moment in minutes since 1970:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/04-cron-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/

A. "30 2 * * *" timeZone=Asia/Ho_Chi_Minh: ba lượt đầu
  giờ VN 12-08 02:30 = UTC 12-07 19:30  tên Job: labflow-cleanup-29944530
  giờ VN 12-09 02:30 = UTC 12-08 19:30  tên Job: labflow-cleanup-29945970
  giờ VN 12-10 02:30 = UTC 12-09 19:30  tên Job: labflow-cleanup-29947410</div>

<h3>9. The previous run is not finished and the next is due: concurrencyPolicy</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allow (default)</span><span class="v">Just create another; Jobs run side by side.</span></div>
<div class="kv"><span class="k">Forbid</span><span class="v">Do not create the new run while the old Job is running.</span></div>
<div class="kv"><span class="k">Replace</span><span class="v">Delete the half-finished Job and create a new one.</span></div>
</div>
<p>One schedule every 5 minutes, work that takes 12 (part B of the same program):</p>
<div class="out">B. Lịch */5, mỗi Job chạy 12 phút (giả định), xem 20 phút đầu
-- Allow
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  tạo Job cho lượt 12-08 10:10 (đang chạy: 2)
  12-08 10:15  tạo Job cho lượt 12-08 10:15 (đang chạy: 3)
  12-08 10:20  tạo Job cho lượt 12-08 10:20 (đang chạy: 3)
-- Forbid
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  Forbid: lượt 12-08 10:10 chưa được chạy vì Job trước còn chạy
  12-08 10:15  Forbid: lượt 12-08 10:15 chưa được chạy vì Job trước còn chạy
  12-08 10:17  tạo Job cho lượt 12-08 10:15 (đang chạy: 1)
  12-08 10:20  Forbid: lượt 12-08 10:20 chưa được chạy vì Job trước còn chạy
-- Replace
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  Replace: xoá Job của lượt 12-08 10:05 đang chạy dở
  12-08 10:10  tạo Job cho lượt 12-08 10:10 (đang chạy: 1)
  12-08 10:15  Replace: xoá Job của lượt 12-08 10:10 đang chạy dở
  12-08 10:15  tạo Job cho lượt 12-08 10:15 (đang chạy: 1)
  12-08 10:20  Replace: xoá Job của lượt 12-08 10:15 đang chạy dở
  12-08 10:20  tạo Job cho lượt 12-08 10:20 (đang chạy: 1)</div>
<p>Three things to read carefully:</p>
<ul>
<li><code>Allow</code>: Jobs pile up. For work that writes data, that is two people editing one ledger.</li>
<li><code>Forbid</code>: it is not simply "skip". At 10:17 the old Job ends and the controller <strong>catches up the most recent run</strong> (10:15) if that run is not past <code>startingDeadlineSeconds</code>. The 10:10 run is lost.</li>
<li><code>Replace</code>: no Job ever finishes. It only suits work where "only the newest matters".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>Forbid</code> without <code>activeDeadlineSeconds</code>.</strong> A hung Job counts as "still running", so <em>every</em> later run is not created, silently, with no red Pod. Avoid it: always set a deadline inside <code>jobTemplate</code>, and alert when the last success is too old (<code>status.lastSuccessfulTime</code>).</p></div>
<p><code>concurrencyPolicy</code> only looks at Jobs <em>created by that same CronJob</em>. It knows nothing about a Job you created by hand or a cron line left on a VPS.</p>

<h3>10. Missed time: startingDeadlineSeconds, 100 runs and suspend</h3>
<p>What if the cluster is being upgraded exactly at 02:30? <strong>startingDeadlineSeconds</strong> (how late a run may start) answers. Unset means no deadline.</p>
<div class="out">C. Controller ngừng từ 02:00 tới 03:00, lỡ lượt 02:30
-- startingDeadlineSeconds=600
  12-08 03:00  bỏ lượt 12-08 02:30: trễ quá 600s (MissSchedule)
-- startingDeadlineSeconds=7200
  12-08 03:00  tạo Job cho lượt 12-08 02:30 (đang chạy: 1)

D. Lịch mỗi phút, controller ngừng 3 giờ, không đặt hạn
  12-08 11:00  cảnh báo TooManyMissedTimes (180 lần lỡ)
  12-08 11:00  tạo Job cho lượt 12-08 11:00 (đang chạy: 1)</div>
<ul>
<li>Deadline 600 seconds: at 03:00 the run is 30 minutes late and dropped. Deadline 7200 seconds: it still runs.</li>
<li>After several missed runs there is <strong>no run-by-run backfill</strong>: only one Job, for the most recent one.</li>
<li>More than 100 missed runs: a <code>TooManyMissedTimes</code> warning. In the 1.35 source and the current documentation the controller <em>still</em> creates a Job for the most recent one. Many older articles say it stops for good; read according to your cluster's version.</li>
<li>Do not set a deadline under 10 seconds: the controller only checks every 10 seconds, so the run may never be created.</li>
</ul>
<p><code>suspend: true</code> pauses the schedule; running Jobs are untouched. Runs falling inside the pause count as missed, so resuming with no deadline starts one catch-up Job <strong>immediately</strong>. Remember that before resuming an email-sending CronJob in working hours. In dev, keep CronJobs with outside effects at <code>suspend: true</code>.</p>
<p>The official documentation only promises that a CronJob creates a Job <em>approximately once</em> per scheduled time: possibly twice, possibly not at all. The work inside must be idempotent. "Delete bookings that expired before time X" is harmless twice; "add a 50,000 dong late fee" is not.</p>

<h3>11. Where you are in the cluster</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">Accept and store the CronJob</span><span class="lz-d">Also where <code>restartPolicy: Always</code> or a Job template edit is rejected.</span></div>
<div class="lz-step"><span class="lz-k">controller-manager</span><span class="lz-t">CronJob controller</span><span class="lz-d">At the scheduled time creates a Job object. It runs no container.</span></div>
<div class="lz-step"><span class="lz-k">controller-manager</span><span class="lz-t">Job controller</span><span class="lz-d">Creates Pods, counts successes and failures, holds the retry delay.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Picks a node</span><span class="lz-d">If the cluster is full the Job's Pod stays Pending, while the overall deadline keeps counting.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Runs the container</span><span class="lz-d">Pulls, runs, reports the exit code. With OnFailure it restarts in place.</span></div>
</div>
<p>CoreDNS only joins when the migration calls the database by name (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">lesson 3.2</a>). kube-proxy handles the path to that Service.</p>
<p>A detail that often makes a Job "never finish": the Pod has an extra container that runs forever (a log shipper, say) declared under <code>containers</code>. The Pod only finishes when <strong>EVERY container declared in <code>containers</code> has stopped, helper containers included</strong>. If the migration has exited 0 but the log shipper is still running, the Pod stays Running and the Job is not done. To stop it holding the Job back, move it to <code>initContainers</code> with <code>restartPolicy: Always</code>. That is a <strong>native sidecar</strong> (stable since 1.33, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">lesson 1.1</a>): once the containers in <code>containers</code> are done, the kubelet stops it. The Pod's <code>spec</code> looks like this (the <code>sleep</code> command only stands in for the log shipper):</p>
<pre><code class="language-yaml">spec:
  restartPolicy: Never
  initContainers:
    - name: log-shipper
      image: busybox:1.36
      restartPolicy: Always      # this line makes it a sidecar
      command: ["sh", "-c", "sleep infinity"]
  containers:
    - name: migrate              # the main work: once it stops, the Pod can finish
      image: busybox:1.36
      command: ["sh", "-c", "echo xong"]</code></pre>

<h3>12. Run it on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> and the YAML files in section 📦. Work from the folder that holds them.</p>
<pre><code class="language-bash">kubectl apply -f labflow-ns.yaml
kubectl apply -f migrate-job.yaml
kubectl -n labflow-dev get jobs --watch
# press Ctrl+C once it is done, then:
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-v2
kubectl -n labflow-dev logs job/labflow-migrate-v2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the Job reaches 1/1 in the COMPLETIONS column; one Pod in Completed state stays around so you can read its log; the log has the migration start line and the line <code>xong</code>. <strong>Done when:</strong> running <code>kubectl apply -f migrate-job.yaml</code> again reports no change and no new Pod appears.</p></div>
<pre><code class="language-bash">kubectl apply -f migrate-job-hong.yaml
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-hong --watch
# wait a few minutes, press Ctrl+C, then:
kubectl -n labflow-dev describe job labflow-migrate-hong
# list Pods by creation time, oldest first:
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-hong --sort-by=.metadata.creationTimestamp
# replace &lt;FIRST_POD_NAME&gt; with the first Pod name in the list:
kubectl -n labflow-dev logs &lt;FIRST_POD_NAME&gt;
# try to edit the template of an existing Job (meant to be rejected):
sed 's/busybox:1.36/busybox:1.37/' migrate-job.yaml | kubectl apply -f -</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one after another up to 4 Pods in Error state, further and further apart; <code>describe</code> shows the Job failed with reason <code>BackoffLimitExceeded</code>; the last command is rejected with a message containing <code>field is immutable</code>. Windows PowerShell has no <code>sed</code>: edit a copy of the file by hand. <strong>Done when:</strong> you can count the failed Pods and read the first one's log (it has the line <code>loi: cot da ton tai</code>).</p></div>
<pre><code class="language-bash">kubectl apply -f thu-cronjob.yaml
kubectl -n labflow-dev get cronjob labflow-thu
kubectl -n labflow-dev get jobs --watch
# press Ctrl+C after about 4 minutes, then:
kubectl -n labflow-dev describe cronjob labflow-thu
kubectl -n labflow-dev create job tay-1 --from=cronjob/labflow-thu
kubectl -n labflow-dev patch cronjob labflow-thu -p '{"spec":{"suspend":true}}'
# clean up
kubectl -n labflow-dev delete cronjob labflow-thu
kubectl -n labflow-dev delete job tay-1 labflow-migrate-v2 labflow-migrate-hong --ignore-not-found</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the schedule is every minute but the work takes 90 seconds, so only one Job of this CronJob runs at a time; <code>describe</code> has a <code>JobAlreadyActive</code> event. <code>create job --from</code> starts a trial run immediately, very handy for checking a new CronJob. The <code>patch</code> command is written for bash/zsh. <strong>Done when:</strong> after <code>suspend</code>, the schedule creates no more Jobs.</p></div>

<h3>13. cuongthai.com: when cron on one VPS is enough</h3>
<p>cuongthai.com runs Docker Compose on one VPS and has a weekly disk cleanup scheduled with GitHub Actions. On one machine a migration is one step in the deploy script (see <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a>) and periodic work is crontab or a timer. <strong>That is enough.</strong></p>
<table>
<thead><tr><th>Work</th><th>One VPS + Compose</th><th>On a cluster</th></tr></thead>
<tbody>
<tr><td>Migration</td><td>One command in the script; the script stops on failure</td><td>Job + waiting step in the pipeline</td></tr>
<tr><td>The app's periodic work</td><td>crontab / timer; machine off means schedule off</td><td>CronJob; if one node fails, later runs can still be placed on a healthy node</td></tr>
<tr><td>Cleaning server disks</td><td>Cron removing old Docker images and cache</td><td><strong>Do not</strong> turn it into a CronJob</td></tr>
</tbody>
</table>
<p>The last row matters. A CronJob runs inside a Pod, not "on the server". To let it wipe a node's disk you would have to open the node's filesystem to the Pod, a dangerous door, and it would only clean whichever node the Pod happened to land on. In a cluster the kubelet removes unused images itself when disks fill (garbage collection). Your app's data and logs are still yours to manage. CronJob pays off when you are <em>already</em> on a cluster for other reasons; do not build a cluster just to schedule things.</p>

<h3>14. The attacker's view</h3>
<p>Someone who gains API access likes CronJobs: delete their crypto-mining Pod and it grows back on schedule. MITRE ATT&amp;CK records this as technique T1053.007 (scheduled tasks in container orchestration). Moreover, whoever can create a Job in a namespace can mount that namespace's Secrets into their Pod and print them.</p>
<p>Defences: only the pipeline may create Jobs and CronJobs in production (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>); every CronJob lives in Git; now and then run <code>kubectl get cronjobs -A</code> and ask "whose is this?".</p>

<h3>How companies do it</h3>
<ul>
<li>Job/CronJob manifests live in Git and are reviewed like code. Reviewers check four lines: <code>restartPolicy</code>, <code>backoffLimit</code>, <code>activeDeadlineSeconds</code>, <code>concurrencyPolicy</code>.</li>
<li>Migrations run in the pipeline with an approval for production; breaking structure changes are split across several releases.</li>
<li>dev, staging, prod are separate namespaces or clusters; CronJobs that send mail or charge money are suspended in dev.</li>
<li>Alert on "how long since the last success", not only on "there was an error": a schedule that never runs raises no error.</li>
<li>A runbook exists: on a Failed Job read <code>describe job</code> and the Pod logs before deleting and recreating.</li>
</ul>

<h3>What interviewers ask</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Intern/fresher: "How is a Job different from a Deployment?"</div><div class="lz-nsub">Answer: a Deployment keeps N Pods running forever; a Job runs until enough successes, then stops. Follow-up: "Why does a migration script in a Deployment end in CrashLoopBackOff?" Common mistake: "a Job is a Deployment with 1 replica".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fresher: "Never versus OnFailure?"</div><div class="lz-nsub">Answer: Never creates a new Pod per attempt and keeps logs; OnFailure restarts the container in the same Pod. Follow-up: "With Never and backoffLimit 3, how many Pods at most?" (4). Common mistake: thinking Always is allowed for a Job.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1–2 years: "Last night's report CronJob did not run. What do you check?"</div><div class="lz-nsub">Answer: suspend, timeZone, CronJob events, an old hung Job under Forbid, startingDeadlineSeconds, a Pending Pod. Follow-up: "Why does one hung Job block all later runs?" Common mistake: reading Pod logs when no Pod exists.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">3+ years: "How do you run migrations on a cluster without downtime?"</div><div class="lz-nsub">Answer: expand first, contract later; a separate Job that is idempotent, locked and time-bounded; the pipeline waits for Complete before the rollout. Follow-up: "Why does rolling back a Deployment not roll back data?" Common mistake: putting the migration in every replica's initContainer.</div></div></div>
</div>

<h3>🛠 The LabFlow project: two new files</h3>
<p>Add to your LabFlow manifest folder a Job <code>labflow-migrate-v2</code> and a CronJob <code>labflow-cleanup</code>, next to the API Deployment. With your own topic, find its "once per version" work and its "on a schedule" work. You will assemble them in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">chapter 2 lab</a>. The real image and database connection string come later, after <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Secrets</a>. With Prisma the command in the container is <code>npx prisma migrate deploy</code> (not run in this lesson, it needs your app image and PostgreSQL; see <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma 11.3</a>).</p>

<h3>📦 Lesson files: copy them first</h3>
<p>There is no download link. You need a recent Node 22 (with <code>node:sqlite</code>); <code>01-manifest.mjs</code> and section 12 also need <code>kubectl</code>.</p>
<pre><code class="language-bash">mkdir -p labflow-jobs/chay/k8s-2-4-jobs
cd labflow-jobs
npm init -y
npm install js-yaml@4
# save every file into chay/k8s-2-4-jobs/ then run from the labflow-jobs folder
node chay/k8s-2-4-jobs/03-song-song.mjs</code></pre>
<p>Four YAML files are printed above: <code>migrate-job.yaml</code>, <code>migrate-job-policy.yaml</code>, <code>thumb-indexed-job.yaml</code>, <code>cleanup-cronjob.yaml</code>, plus the script <code>deploy-migrate.sh</code>. The other three:</p>
<h4>labflow-ns.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<h4>migrate-job-hong.yaml</h4>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-hong
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'loi: cot da ton tai'; exit 1"]</code></pre>
<h4>thu-cronjob.yaml</h4>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-thu
  namespace: labflow-dev
spec:
  schedule: "*/1 * * * *"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      activeDeadlineSeconds: 200
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: cham
              image: busybox:1.36
              command: ["sh", "-c", "date; sleep 90; echo xong"]</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript">// 01-manifest.mjs — read every YAML file of the lesson, then ask the kubectl client for sample Job/CronJob (no cluster).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
for (const f of fs.readdirSync(dir).filter((n) =&gt; n.endsWith('.yaml')).sort()) {
  for (const d of yaml.loadAll(fs.readFileSync(dir + f, 'utf8'))) {
    const pod = d.spec?.jobTemplate?.spec.template.spec ?? d.spec?.template?.spec;
    const policy = pod ? &#96;  restartPolicy=&#36;{pod.restartPolicy}&#96; : '';
    console.log(&#96;&#36;{f.padEnd(24)} &#36;{d.kind}/&#36;{d.metadata.name}&#36;{policy}&#96;);
  }
}

const env = { ...process.env, KUBECONFIG: dir + 'khong-co-kubeconfig' };
const kubectl = (...args) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{args.map((a) =&gt; (a.includes(' ') ? &#96;"&#36;{a}"&#96; : a)).join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));
};
kubectl('create', 'job', 'thu-job', '--image=busybox:1.36', '--dry-run=client', '-o', 'yaml');
kubectl('create', 'cronjob', 'thu-cron', '--image=busybox:1.36', '--schedule=30 2 * * *', '--dry-run=client', '-o', 'yaml');</code></pre>
<h4>02-job-sim.mjs</h4>
<pre><code class="language-javascript">// 02-job-sim.mjs — SIMULATION of a Job's attempts. Usage:
//   node 02-job-sim.mjs &lt;file.yaml&gt; [--exit=1,1,0] [--backoff=6] [--run=20]
// --exit: exit code of each attempt (the last one repeats); "treo" = hangs, never exits.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const [file, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) =&gt; a.replace(/^--/, '').split('=')));
const job = yaml.load(fs.readFileSync(dir + file, 'utf8'));
const spec = job.spec;
const policy = spec.template.spec.restartPolicy;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/');
if (policy !== 'Never') {
  console.log(&#96;restartPolicy=&#36;{policy ?? 'Always (mặc định của Pod)'}: mô phỏng này chỉ chạy "Never".&#96;);
  process.exit(1);
}
const limit = Number(opt.backoff ?? spec.backoffLimit ?? 6);
const deadline = spec.activeDeadlineSeconds ?? Infinity;
const exits = (opt.exit ?? '0').split(',');
const run = Number(opt.run ?? 20);
console.log(&#96;&#36;{job.metadata.name}: backoffLimit=&#36;{limit} activeDeadlineSeconds=&#36;{spec.activeDeadlineSeconds ?? '(không đặt)'}; giả định mỗi lần chạy &#36;{run}s&#96;);

const done = (t, text) =&gt; console.log(&#96;t=&#36;{String(t).padStart(4)}s  &#36;{text}&#96;);
const tooLong = () =&gt; done(deadline, 'Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)');
let t = 0;
let failed = 0;
for (let i = 0; ; i++) {
  const code = exits[Math.min(i, exits.length - 1)];
  done(t, &#96;tạo Pod lần &#36;{i + 1}&#96;);
  if (code === 'treo') {
    if (deadline === Infinity) done(t, 'Pod treo, không có hạn: Job nằm mãi ở trạng thái đang chạy');
    else tooLong();
    break;
  }
  if (t + run &gt;= deadline) { tooLong(); break; }
  t += run;
  if (code === '0') { done(t, 'Pod thoát 0 =&gt; Job Complete'); break; }
  const rule = spec.podFailurePolicy?.rules.find((r) =&gt; {
    const x = r.onExitCodes;
    return x &amp;&amp; (x.operator === 'In') === x.values.includes(Number(code));
  });
  if (rule?.action === 'FailJob') { done(t, &#96;Pod thoát &#36;{code}: luật FailJob khớp =&gt; Job Failed ngay, không thử lại&#96;); break; }
  failed++;
  if (failed &gt; limit) { done(t, &#96;Pod thoát &#36;{code}: failed=&#36;{failed} &gt; &#36;{limit} =&gt; Job Failed, reason=BackoffLimitExceeded&#96;); break; }
  const wait = Math.min(10 * 2 ** (failed - 1), 600);
  done(t, &#96;Pod thoát &#36;{code}: failed=&#36;{failed}, chờ &#36;{wait}s rồi mới tạo Pod mới&#96;);
  if (t + wait &gt;= deadline) { tooLong(); break; }
  t += wait;
}</code></pre>
<h4>03-song-song.mjs</h4>
<pre><code class="language-javascript">// 03-song-song.mjs — SIMULATION of completions/parallelism for an Indexed Job (no failures).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const { spec } = yaml.load(fs.readFileSync(dir + 'thumb-indexed-job.yaml', 'utf8'));
const seconds = [30, 10, 10, 20, 10, 10]; // ASSUMED duration of each batch

function run(parallelism, print) {
  let t = 0;
  let next = 0;
  let running = [];
  while (next &lt; spec.completions || running.length) {
    while (running.length &lt; parallelism &amp;&amp; next &lt; spec.completions) {
      const s = seconds[next % seconds.length];
      running.push({ index: next, end: t + s });
      if (print) console.log(&#96;t=&#36;{String(t).padStart(3)}s  tạo Pod JOB_COMPLETION_INDEX=&#36;{next} (đang chạy: &#36;{running.length})&#96;);
      next++;
    }
    t = Math.min(...running.map((p) =&gt; p.end));
    for (const p of running.filter((p) =&gt; p.end === t)) {
      if (print) console.log(&#96;t=&#36;{String(t).padStart(3)}s  lô &#36;{p.index} xong&#96;);
    }
    running = running.filter((p) =&gt; p.end &gt; t);
  }
  return t;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/');
console.log(&#96;completions=&#36;{spec.completions} parallelism=&#36;{spec.parallelism} completionMode=&#36;{spec.completionMode}&#96;);
run(spec.parallelism, true);
console.log('&#92;nĐổi parallelism, giữ nguyên việc:');
for (const p of [1, 2, 3, 6]) console.log(&#96;  parallelism=&#36;{p} =&gt; xong sau &#36;{run(p, false)}s&#96;);</code></pre>
<h4>04-cron-sim.mjs</h4>
<p>This simulation keeps the check order of the 1.35 controller and steps one minute at a time. It ignores daylight-saving zones, complex schedules, Job creation errors and the few seconds of delay of the real controller.</p>
<pre><code class="language-javascript">// 04-cron-sim.mjs — SIMULATION of the CronJob controller. Understands only two schedule forms: "M H * * *" and "*/N * * * *".
// Check order follows the release-1.35 source: latest scheduled time -&gt; too late? -&gt; done already? -&gt; Forbid/Replace -&gt; create Job.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const cj = yaml.load(fs.readFileSync(dir + 'cleanup-cronjob.yaml', 'utf8'));
const MIN = 60_000;
const OFFSET = { 'Asia/Ho_Chi_Minh': 7 * 60, 'Etc/UTC': 0 }; // minutes; these two zones have no daylight saving

function matcher(schedule, zone) {
  const [m, h] = schedule.split(' ');
  return (t) =&gt; {
    const local = new Date(t + OFFSET[zone] * MIN);
    if (m.startsWith('*/')) return local.getUTCMinutes() % Number(m.slice(2)) === 0;
    return local.getUTCMinutes() === Number(m) &amp;&amp; local.getUTCHours() === Number(h);
  };
}
const fmt = (t, zone = cj.spec.timeZone) =&gt; new Date(t + OFFSET[zone] * MIN).toISOString().slice(5, 16).replace('T', ' ');
const vn = (text) =&gt; Date.parse(text + ':00+07:00');

// downUntil: the controller "sleeps" until then. jobMinutes: how long each Job runs (assumed).
function simulate({ spec, from, to, jobMinutes, downFrom = Infinity, downUntil = 0 }) {
  const match = matcher(spec.schedule, spec.timeZone);
  let last = from; // never run yet: count from when the CronJob was created
  let active = [];
  const log = [];
  let warned;
  for (let now = from + MIN; now &lt;= to; now += MIN) {
    active = active.filter((j) =&gt; j.end &gt; now);
    if (now &gt;= downFrom &amp;&amp; now &lt; downUntil) continue;
    const missed = [];
    for (let t = last + MIN; t &lt;= now; t += MIN) if (match(t)) missed.push(t);
    const due = missed.at(-1);
    if (due === undefined) continue;
    if (missed.length &gt; 100 &amp;&amp; warned !== due) log.push([now, &#96;cảnh báo TooManyMissedTimes (&#36;{missed.length} lần lỡ)&#96;]);
    const note = (text) =&gt; { if (warned !== due) log.push([now, text]); warned = due; };
    if (spec.startingDeadlineSeconds !== undefined &amp;&amp; due + spec.startingDeadlineSeconds * 1000 &lt; now) {
      note(&#96;bỏ lượt &#36;{fmt(due, spec.timeZone)}: trễ quá &#36;{spec.startingDeadlineSeconds}s (MissSchedule)&#96;);
      continue;
    }
    if (spec.concurrencyPolicy === 'Forbid' &amp;&amp; active.length) {
      note(&#96;Forbid: lượt &#36;{fmt(due, spec.timeZone)} chưa được chạy vì Job trước còn chạy&#96;);
      continue;
    }
    if (spec.concurrencyPolicy === 'Replace' &amp;&amp; active.length) {
      log.push([now, &#96;Replace: xoá Job của lượt &#36;{fmt(active[0].due, spec.timeZone)} đang chạy dở&#96;]);
      active = [];
    }
    active.push({ due, end: now + jobMinutes * MIN });
    last = due;
    log.push([now, &#96;tạo Job cho lượt &#36;{fmt(due, spec.timeZone)} (đang chạy: &#36;{active.length})&#96;]);
  }
  return log;
}
const show = (log) =&gt; log.forEach(([t, text]) =&gt; console.log(&#96;  &#36;{fmt(t)}  &#36;{text}&#96;));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/');
const { schedule, timeZone, startingDeadlineSeconds } = cj.spec;
console.log(&#96;&#92;nA. "&#36;{schedule}" timeZone=&#36;{timeZone}: ba lượt đầu&#96;);
const match = matcher(schedule, timeZone);
for (let t = vn('2026-12-08T00:00'), n = 0; n &lt; 3; t += MIN) {
  if (!match(t)) continue;
  console.log(&#96;  giờ VN &#36;{fmt(t)} = UTC &#36;{fmt(t, 'Etc/UTC')}  tên Job: &#36;{cj.metadata.name}-&#36;{t / MIN}&#96;);
  n++;
}

console.log('&#92;nB. Lịch */5, mỗi Job chạy 12 phút (giả định), xem 20 phút đầu');
for (const concurrencyPolicy of ['Allow', 'Forbid', 'Replace']) {
  console.log(&#96;-- &#36;{concurrencyPolicy}&#96;);
  show(simulate({ spec: { schedule: '*/5 * * * *', timeZone, concurrencyPolicy }, from: vn('2026-12-08T10:00'), to: vn('2026-12-08T10:20'), jobMinutes: 12 }));
}

console.log('&#92;nC. Controller ngừng từ 02:00 tới 03:00, lỡ lượt 02:30');
for (const deadline of [600, startingDeadlineSeconds]) {
  console.log(&#96;-- startingDeadlineSeconds=&#36;{deadline}&#96;);
  show(simulate({ spec: { ...cj.spec, startingDeadlineSeconds: deadline }, from: vn('2026-12-08T01:00'), to: vn('2026-12-08T04:00'), jobMinutes: 5, downFrom: vn('2026-12-08T02:00'), downUntil: vn('2026-12-08T03:00') }));
}

console.log('&#92;nD. Lịch mỗi phút, controller ngừng 3 giờ, không đặt hạn');
show(simulate({ spec: { schedule: '*/1 * * * *', timeZone, concurrencyPolicy: 'Allow' }, from: vn('2026-12-08T08:00'), to: vn('2026-12-08T11:00'), jobMinutes: 0.5, downFrom: vn('2026-12-08T08:01'), downUntil: vn('2026-12-08T11:00') }));</code></pre>
<h4>05-migrate.mjs</h4>
<pre><code class="language-javascript">// 05-migrate.mjs — a REAL migration on SQLite: safe to rerun, a mid-way failure leaves nothing half done.
import { DatabaseSync } from 'node:sqlite';
import { execFile } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const self = fileURLToPath(import.meta.url);
const dbFile = fileURLToPath(new URL('demo-migrate.db', import.meta.url));
const good = [
  ['001_tao_bang', 'CREATE TABLE booking (id INTEGER PRIMARY KEY, room TEXT)'],
  ['002_them_cot', 'ALTER TABLE booking ADD COLUMN note TEXT'],
];
const broken = ['003_hong', 'ALTER TABLE booking ADD COLUMN owner TEXT; SELECT * FROM bang_khong_co'];

function migrate(list) {
  const db = new DatabaseSync(dbFile);
  db.exec('PRAGMA busy_timeout = 5000'); // if locked, wait up to 5 seconds
  const applied = [];
  try {
    db.exec('BEGIN IMMEDIATE'); // take the write lock: latecomers must wait
    db.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)');
    for (const [name, sql] of list) {
      if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
      db.exec(sql);
      db.prepare('INSERT INTO _migrations VALUES (?)').run(name);
      applied.push(name);
    }
    db.exec('COMMIT');
    return { code: 0, text: applied.length ? &#96;áp dụng &#36;{applied.join(', ')}&#96; : 'không còn gì để áp dụng' };
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {} // nothing to undo if BEGIN never succeeded
    return { code: 1, text: &#96;lỗi "&#36;{error.message}", đã ROLLBACK&#96; };
  } finally {
    db.close();
  }
}

if (process.argv[2] === 'worker') {
  const r = migrate(good);
  console.log(r.text);
  process.exit(r.code);
}

const report = (label, r) =&gt; console.log(&#96;&#36;{label}: &#36;{r.text} -&gt; mã thoát &#36;{r.code}&#96;);
try {
  rmSync(dbFile, { force: true });
  console.log('A. Hai tiến trình cùng chạy một lúc (như hai Pod của cùng một Job)');
  const one = () =&gt; promisify(execFile)(process.execPath, [self, 'worker']).then((r) =&gt; r.stdout.trim());
  (await Promise.all([one(), one()])).sort().forEach((line) =&gt; console.log('  ' + line));
  console.log('B. Chạy lại lần nữa');
  report('  lần 3', migrate(good));
  console.log('C. Migration hỏng ở câu lệnh thứ hai');
  report('  lần 4', migrate([...good, broken]));
  const db = new DatabaseSync(dbFile);
  console.log('  cột của booking:', db.prepare('PRAGMA table_info(booking)').all().map((c) =&gt; c.name).join(', '));
  db.close();
} finally {
  rmSync(dbFile, { force: true });
}</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>02-job-sim.mjs migrate-job-hong.yaml --exit=1</code>. Guess the number of Pods before reading.</li>
<li>In <code>migrate-job-hong.yaml</code> change <code>activeDeadlineSeconds</code> to <code>100</code> and run again. How does the failure reason change? Set it back to 300.</li>
<li>In <code>thumb-indexed-job.yaml</code> change <code>parallelism</code> to <code>3</code> and run <code>03-song-song.mjs</code>. Then set <code>parallelism</code> back to 2.</li>
<li>In <code>cleanup-cronjob.yaml</code> change <code>startingDeadlineSeconds</code> to <code>600</code>, run <code>04-cron-sim.mjs</code> and read part C. Then set <code>startingDeadlineSeconds</code> back to 7200.</li>
<li>(With a cluster) Do the three command blocks of section 12.</li>
</ol><p><strong>Done when:</strong> step 1 shows 4 Pod creations and the last line at t=150s says BackoffLimitExceeded; step 2 shows only 3 Pod creations and the Job fails at t=100s with DeadlineExceeded; step 3 finishes the last batch at t= 30s; step 4 both blocks of part C say "bỏ lượt" (run dropped).</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Job</span><span class="v">Creates Pods until enough succeed or it gives up.</span></div>
<div class="kv"><span class="k">CronJob</span><span class="v">Creates Jobs at times written in cron syntax.</span></div>
<div class="kv"><span class="k">migration</span><span class="v">A schema change step, run once per version.</span></div>
<div class="kv"><span class="k">backoff</span><span class="v">Waiting longer after each failure before retrying.</span></div>
<div class="kv"><span class="k">idempotent</span><span class="v">Running many times gives the same result as once.</span></div>
<div class="kv"><span class="k">concurrencyPolicy</span><span class="v">Allow, Forbid or Replace when the previous run is unfinished.</span></div>
<div class="kv"><span class="k">pipeline</span><span class="v">The machine-run chain of build, test and deploy steps.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Work that must end belongs in a Job, not a Deployment; restartPolicy is Never or OnFailure.</li>
<li>backoffLimit bounds failures, activeDeadlineSeconds bounds total time and takes precedence.</li>
<li>Run migrations as one Job per version, and let the pipeline wait for Complete or Failed before going on.</li>
<li>completions is how many must succeed, parallelism how many Pods at once, Indexed numbers each Pod.</li>
<li>A CronJob should state timeZone, concurrencyPolicy, startingDeadlineSeconds and a deadline for its Job.</li>
<li>Jobs and CronJobs can run more than once, so the work inside must be idempotent.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Jobs</span><span class="lc-sub">Job patterns, backoffLimit, podFailurePolicy, Indexed mode and advanced fields.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — CronJob</span><span class="lc-sub">Schedule syntax, timeZone, concurrencyPolicy, missed runs and limitations.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/garbage-collection/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Garbage Collection</span><span class="lc-sub">What the cluster cleans up by itself: orphaned objects, unused containers and images.</span></span>
</a>
<a class="link-card" href="https://attack.mitre.org/techniques/T1053/007/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MITRE ATT&amp;CK T1053.007</span><span class="lc-sub">How attackers abuse scheduled tasks of container orchestrators, and how to detect it.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC Good Practices</span><span class="lc-sub">Why permission to create workloads implies access to much else in a namespace.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.4 · Job và CronJob</span>
<h2>Có những việc phải làm xong rồi nghỉ, và Kubernetes đếm "xong" khác hẳn với "đang chạy"</h2>
<p class="lead">Ba bài trước nói về app phải <strong>chạy mãi</strong>. Bài này nói về việc <strong>chạy một lần rồi kết thúc</strong>: migration (thay đổi cấu trúc cơ sở dữ liệu), xử lý một lô ảnh, dọn dữ liệu mỗi đêm. Học xong, bạn viết được Job và CronJob, đoán trước được khi lỗi nó thử lại mấy lần, và biết một lượt hẹn giờ bị lỡ thì chuyện gì xảy ra.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/linux-bash/learn?lessonSlug=lnx-11-2-cron-timer">Linux 11.2</a> và <a href="/courses/background-jobs/learn?lessonSlug=job-4-1-cron">Hàng đợi 4.1</a>: crontab và timer của systemd hẹn giờ trên một máy; đặt <code>node-cron</code> trong app rồi chạy nhiều bản sao thì mỗi bản chạy một lần. Bài này không giảng lại hai ý đó. Ta đi vào đối tượng <code>Job</code> và <code>CronJob</code> của cụm: các trường, luật thử lại, và luật xử lý lượt chồng, lượt lỡ.</p></div>

<h3>1. Đầu bếp đứng ca và thợ được gọi làm một việc</h3>
<p>Trong quán, đầu bếp đứng ca phải <em>luôn có mặt</em>: người này về thì gọi người khác vào. Đó là Deployment. Còn thợ thông cống được gọi tới làm <em>đúng một việc</em>: xong thì ra về, và việc họ về là <strong>tin tốt</strong>. Đó là <strong>Job</strong> (việc chạy tới khi hoàn thành). Còn tờ lịch dán tường ghi "2 giờ 30 sáng mỗi ngày gọi thợ" là <strong>CronJob</strong> (Job theo lịch).</p>
<p>Nếu đem migration nhét vào Deployment thì sao? Script chạy xong, thoát với mã 0 (thành công). Pod của Deployment luôn có <code>restartPolicy: Always</code> (thoát là khởi động lại), nên kubelet chạy lại nó mãi và bạn thấy <code>CrashLoopBackOff</code>, dù không có lỗi nào.</p>
<table>
<thead><tr><th>Câu hỏi</th><th>Deployment</th><th>Job</th><th>CronJob</th></tr></thead>
<tbody>
<tr><td>Mục tiêu</td><td>Luôn đủ N Pod</td><td>Đủ N lần chạy thành công</td><td>Tạo Job theo lịch</td></tr>
<tr><td>Container thoát mã 0</td><td>Bị chạy lại</td><td>Được tính một lần xong</td><td>(do Job bên dưới quyết)</td></tr>
<tr><td>Ví dụ trong LabFlow</td><td>API, web, worker</td><td>Migration, tạo ảnh thu nhỏ hàng loạt</td><td>Xoá đặt chỗ hết hạn mỗi đêm</td></tr>
</tbody>
</table>
<p>Ba tầng lồng nhau, giống Deployment → ReplicaSet → Pod ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>:</p>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">CronJob</span><span class="lz-v">Giữ lịch. Tới giờ thì đúc ra một Job.</span></div>
<div class="lz-layer"><span class="lz-k">Job</span><span class="lz-v">Giữ mục tiêu "đủ số lần thành công" và luật thử lại. Tạo Pod.</span></div>
<div class="lz-layer"><span class="lz-k">Pod</span><span class="lz-v">Một lần thử. Chạy xong ở trạng thái Succeeded hoặc Failed.</span></div>
<div class="lz-layer"><span class="lz-k">Container</span><span class="lz-v">Chương trình thật. Mã thoát 0 là xong, khác 0 là lỗi.</span></div>
</div>

<h3>2. Job đầu tiên: migration một lần</h3>
<p>Migration là bước đổi cấu trúc bảng, ví dụ thêm một cột. Nó cần chạy <em>một lần cho mỗi phiên bản</em>, trước khi app mới nhận khách. Cách viết migration cho an toàn bạn đã có ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-2-mo-rong-thu-hep">Deploy 5.2 (mở rộng rồi thu hẹp)</a>; ở đây ta lo phần "ai chạy nó trong cụm". Ảnh <code>busybox:1.36</code> chỉ đóng vai lệnh migration để bạn thử được mà không cần cơ sở dữ liệu.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-v2
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  ttlSecondsAfterFinished: 86400
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'ap dung 002_them_cot'; sleep 5; echo xong"]</code></pre>
<div class="kv-grid">
<div class="kv"><span class="k">restartPolicy (chính sách chạy lại)</span><span class="v">Job chỉ nhận <code>Never</code> hoặc <code>OnFailure</code>. Pod thường mặc định là <code>Always</code> nên bạn <strong>phải</strong> ghi ra.</span></div>
<div class="kv"><span class="k">backoffLimit (số lần hỏng được tha)</span><span class="v">Mặc định 6. Ở đây là 3.</span></div>
<div class="kv"><span class="k">activeDeadlineSeconds (hạn tổng)</span><span class="v">Cả Job được sống tối đa ngần ấy giây, tính gộp mọi lần thử.</span></div>
<div class="kv"><span class="k">ttlSecondsAfterFinished (tự dọn)</span><span class="v">Job đã xong hoặc đã hỏng bị xoá cùng Pod sau ngần ấy giây (86400 = 1 ngày). Không đặt thì Job tự tạo bằng tay nằm lại mãi.</span></div>
</div>
<p><code>automountServiceAccountToken: false</code> nghĩa là không đưa thẻ từ gọi API của cụm vào Pod: migration chỉ cần nói chuyện với cơ sở dữ liệu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép nguyên nhãn của API sang Pod migration.</strong> Nếu Pod của Job mang <code>app: labflow-api</code>, một Service chọn theo nhãn đó (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">bài 2.3</a>) có thể đưa request của khách vào Pod migration, nơi không có server nào nghe. Cách tránh: đặt nhãn riêng như <code>app: labflow-migrate</code>. Cũng không tự viết <code>selector</code> cho Job: cụm tự sinh selector duy nhất.</p></div>
<p>Phần chạy thật ở máy soạn: đọc mọi tệp YAML của bài bằng js-yaml, rồi nhờ <code>kubectl</code> 1.34.1 (client, không cần cụm) sinh khung Job và CronJob. Máy bạn dùng bản khác thì vài dòng có thể khác.</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/01-manifest.mjs</code></pre>
<div class="out">cleanup-cronjob.yaml     CronJob/labflow-cleanup  restartPolicy=Never
labflow-ns.yaml          Namespace/labflow-dev
migrate-job-hong.yaml    Job/labflow-migrate-hong  restartPolicy=Never
migrate-job-policy.yaml  Job/labflow-migrate-policy  restartPolicy=Never
migrate-job.yaml         Job/labflow-migrate-v2  restartPolicy=Never
thu-cronjob.yaml         CronJob/labflow-thu  restartPolicy=Never
thumb-indexed-job.yaml   Job/labflow-thumbs  restartPolicy=Never

$ kubectl create job thu-job --image=busybox:1.36 --dry-run=client -o yaml
apiVersion: batch/v1
kind: Job
metadata:
  name: thu-job
spec:
  template:
    metadata: {}
    spec:
      containers:
      - image: busybox:1.36
        name: thu-job
        resources: {}
      restartPolicy: Never
status: {}

$ kubectl create cronjob thu-cron --image=busybox:1.36 "--schedule=30 2 * * *" --dry-run=client -o yaml
apiVersion: batch/v1
kind: CronJob
metadata:
  name: thu-cron
spec:
  jobTemplate:
    metadata:
      name: thu-cron
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - image: busybox:1.36
            name: thu-cron
            resources: {}
          restartPolicy: OnFailure
  schedule: 30 2 * * *
status: {}</div>
<p>Để ý: khung <code>create job</code> sinh <code>restartPolicy: Never</code>, còn khung <code>create cronjob</code> sinh <code>OnFailure</code>. Đừng tin mặc định của công cụ sinh mã; đọc lại và chọn có chủ ý.</p>

<h3>3. Khi lần chạy hỏng: thử lại mấy lần, cách nhau bao lâu</h3>
<table>
<thead><tr><th></th><th><code>restartPolicy: Never</code></th><th><code>restartPolicy: OnFailure</code></th></tr></thead>
<tbody>
<tr><td>Container hỏng thì</td><td>Job tạo <strong>Pod mới</strong></td><td>kubelet chạy lại container <strong>trong Pod cũ</strong></td></tr>
<tr><td>backoffLimit đếm</td><td>Số Pod đã Failed</td><td>Số lần khởi động lại container</td></tr>
<tr><td>Đọc log lần hỏng</td><td>Mỗi lần hỏng còn nguyên một Pod (trừ Pod đang chạy lúc Job quá hạn, xem cuối mục)</td><td>Chạm trần thì Pod bị dừng, khó tìm lại log</td></tr>
</tbody>
</table>
<p>Với migration, chọn <code>Never</code>: bạn cần log của <em>lần hỏng đầu tiên</em>. Giữa hai lần thử, Job controller chờ lâu dần: 10 giây, 20, 40… <strong>trần 10 phút</strong>. Đừng nhầm với CrashLoopBackOff của kubelet (trần 5 phút).</p>
<p><code>02-job-sim.mjs</code> đọc chính tệp YAML của bạn và đi từng lần thử. Nó giữ: Job hỏng khi số lần hỏng <em>lớn hơn</em> <code>backoffLimit</code>, độ trễ tăng gấp đôi, hạn tổng được ưu tiên hơn. Nó <em>bỏ qua</em>: lập lịch, kéo ảnh, node chết. Số giây mỗi lần chạy là giả định.</p>
<p>Migration luôn lỗi, <code>backoffLimit: 3</code>:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-hong.yaml --exit=1</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-hong: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 1: failed=3, chờ 40s rồi mới tạo Pod mới
t= 130s  tạo Pod lần 4
t= 150s  Pod thoát 1: failed=4 &gt; 3 =&gt; Job Failed, reason=BackoffLimitExceeded</div>
<p><code>backoffLimit: 3</code> nghĩa là tối đa <strong>4</strong> Pod: 1 lần đầu và 3 lần thử lại. Nếu lỗi chỉ thoáng qua (cơ sở dữ liệu đang khởi động), thử lại cứu được:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job.yaml --exit=1,1,0</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-v2: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 0 =&gt; Job Complete</div>
<p>Nếu để mặc định 6 thì sao? Hạn tổng 300 giây cắt trước:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-hong.yaml --exit=1 --backoff=6</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-hong: backoffLimit=6 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 1: failed=1, chờ 10s rồi mới tạo Pod mới
t=  30s  tạo Pod lần 2
t=  50s  Pod thoát 1: failed=2, chờ 20s rồi mới tạo Pod mới
t=  70s  tạo Pod lần 3
t=  90s  Pod thoát 1: failed=3, chờ 40s rồi mới tạo Pod mới
t= 130s  tạo Pod lần 4
t= 150s  Pod thoát 1: failed=4, chờ 80s rồi mới tạo Pod mới
t= 230s  tạo Pod lần 5
t= 250s  Pod thoát 1: failed=5, chờ 160s rồi mới tạo Pod mới
t= 300s  Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)</div>
<p>Còn nếu migration không lỗi mà <strong>treo</strong>, ví dụ đang chờ một khoá bảng? Không lần nào "hỏng" nên <code>backoffLimit</code> vô dụng. Chỉ <code>activeDeadlineSeconds</code> giải cứu:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job.yaml --exit=treo</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-v2: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t= 300s  Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)</div>
<div class="callout warn"><p><strong>Ngoại lệ của câu "mỗi lần còn nguyên một Pod".</strong> Khi quá <code>activeDeadlineSeconds</code>, Job controller <strong>xoá Pod đang chạy</strong>. Pod mất thì log của lần treo thường mất theo, đúng lúc bạn cần biết nó kẹt ở đâu. Các Pod đã Failed từ trước vẫn còn; riêng ca treo ngay lần đầu như trên thì có thể không còn Pod nào, và <code>kubectl logs job/…</code> không có gì để đọc. Cách tránh: gom log ra ngoài cụm (một hệ thống log tập trung), hoặc theo dõi trong lúc Job còn chạy, từ một terminal thứ hai khi Pod đã Running:</p></div>
<pre><code class="language-bash">kubectl -n labflow-dev logs -f job/labflow-migrate-v2</code></pre>

<h3>4. Lỗi nào đáng thử lại: podFailurePolicy</h3>
<p>Câu SQL sai cú pháp thì thử 100 lần vẫn sai. <strong>podFailurePolicy</strong> (luật xử lý Pod hỏng, ổn định từ 1.31) cho phép nói: "mã thoát 2 thì bỏ cuộc ngay". Điều kiện: Pod phải dùng <code>restartPolicy: Never</code>. Script migration của bạn phải tự quy ước mã thoát, ở đây 2 = lỗi không sửa được bằng cách chạy lại.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-policy
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  podFailurePolicy:
    rules:
      - action: FailJob
        onExitCodes:
          containerName: migrate
          operator: In
          values: [2]
      - action: Ignore
        onPodConditions:
          - type: DisruptionTarget
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'loi: SQL sai cu phap'; exit 2"]</code></pre>
<p>Luật được xét từ trên xuống, luật khớp đầu tiên thắng. Luật thứ hai nói: Pod bị đuổi vì cụm cần (điều kiện <code>DisruptionTarget</code>, ví dụ khi rút node để bảo trì) thì <code>Ignore</code>, không trừ vào <code>backoffLimit</code>. Mô phỏng chỉ xét luật theo mã thoát:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/02-job-sim.mjs migrate-job-policy.yaml --exit=2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
labflow-migrate-policy: backoffLimit=3 activeDeadlineSeconds=300; giả định mỗi lần chạy 20s
t=   0s  tạo Pod lần 1
t=  20s  Pod thoát 2: luật FailJob khớp =&gt; Job Failed ngay, không thử lại</div>

<h3>5. Một Job vẫn có thể chạy hai lần: viết migration chịu được điều đó</h3>
<p>Tài liệu Job nói thẳng: kể cả khi <code>completions: 1</code>, <code>parallelism: 1</code> và <code>restartPolicy: Never</code>, đôi khi cùng một chương trình vẫn bị khởi động hai lần. Vì vậy migration phải <strong>idempotent</strong> (chạy nhiều lần cho kết quả như một lần, xem thêm <a href="/courses/background-jobs/learn?lessonSlug=job-3-2-idempotent">Hàng đợi 3.2</a>). Liên tưởng: thợ nào tới cũng phải xem sổ "việc này làm chưa" trước khi cầm búa, và chỉ một người được cầm sổ tại một thời điểm.</p>
<p>Đây là chạy thật bằng <code>node:sqlite</code> (có sẵn trong Node 22 bản mới; có thể in thêm cảnh báo thử nghiệm). Cốt lõi: giữ khoá, kiểm bảng <code>_migrations</code>, làm, ghi sổ, tất cả trong một giao dịch (transaction: được hết hoặc không gì cả):</p>
<pre><code class="language-javascript">db.exec('BEGIN IMMEDIATE');            <span class="tok-comment">// giữ khoá ghi</span>
for (const [name, sql] of list) {
  if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
  db.exec(sql);
  db.prepare('INSERT INTO _migrations VALUES (?)').run(name);
}
db.exec('COMMIT');                     <span class="tok-comment">// lỗi ở đâu đó thì ROLLBACK</span></code></pre>
<div class="callout warn"><p><code>BEGIN IMMEDIATE</code> là cú pháp của <strong>SQLite</strong>, đừng chép nguyên sang PostgreSQL của LabFlow: ở đó <code>BEGIN</code> thường không chặn tiến trình migration thứ hai. PostgreSQL cần khoá tường minh, ví dụ <code>SELECT pg_advisory_xact_lock(&lt;số cố định&gt;)</code> ngay sau <code>BEGIN</code>, rồi mới kiểm bảng <code>_migrations</code> (khoá tự nhả khi <code>COMMIT</code> hoặc <code>ROLLBACK</code>; cách này dựa vào mức cô lập mặc định Read Committed); hoặc dùng công cụ migration có sẵn khoá.</p></div>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/05-migrate.mjs</code></pre>
<div class="out">A. Hai tiến trình cùng chạy một lúc (như hai Pod của cùng một Job)
  không còn gì để áp dụng
  áp dụng 001_tao_bang, 002_them_cot
B. Chạy lại lần nữa
  lần 3: không còn gì để áp dụng -&gt; mã thoát 0
C. Migration hỏng ở câu lệnh thứ hai
  lần 4: lỗi "no such table: bang_khong_co", đã ROLLBACK -&gt; mã thoát 1
  cột của booking: id, room, note</div>
<p>Hai tiến trình chạy cùng lúc: một tiến trình làm, tiến trình kia chờ rồi thấy hết việc. Lần hỏng không để lại cột <code>owner</code> nửa vời. Công cụ như <code>prisma migrate deploy</code> cũng có bảng sổ riêng. Nhưng không phải câu lệnh nào cũng gói được trong giao dịch, xem <a href="/courses/deploy-vps/learn?lessonSlug=deploy-5-4-migration-nua-chung">Deploy 5.4</a> về migration áp dụng nửa chừng.</p>

<h3>6. Đặt Job migration vào dây chuyền deploy</h3>
<p>Kubernetes <strong>không</strong> tự hiểu "Job này phải xong trước Deployment kia". Bạn <code>apply</code> cả thư mục thì hai thứ chạy cùng lúc. Thứ tự là việc của pipeline (dây chuyền tự động):</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo Job tên theo phiên bản</span><span class="lz-d"><code>labflow-migrate-v2</code>, ảnh cùng phiên bản với API sắp lên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Chờ kết quả</span><span class="lz-d">Xem điều kiện <code>Complete</code> hoặc <code>Failed</code> của Job.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3a</span><span class="lz-t">Complete</span><span class="lz-d">Mới cập nhật Deployment (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>), chờ rollout, rồi smoke-test.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3b</span><span class="lz-t">Failed</span><span class="lz-d">Dừng. API cũ vẫn đang phục vụ. In log, người sửa.</span></div>
</div>
<p>Script dưới đứng trong thư mục chứa <code>migrate-job.yaml</code>. Ở máy soạn nó chỉ được kiểm cú pháp bằng <code>bash -n</code> và chạy thử với một <code>kubectl</code> giả; <strong>chưa chạy trên cụm thật</strong>.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy migration TRƯỚC; chỉ khi Job Complete mới được cập nhật API.
set -euo pipefail
NS=labflow-dev
JOB=labflow-migrate-v2

kubectl apply -f migrate-job.yaml
cond() { kubectl -n "$NS" get job "$JOB" -o jsonpath="{.status.conditions[?(@.type=='$1')].status}"; }

for _ in $(seq 1 70); do
  if [ "$(cond Complete)" = "True" ]; then
    echo "migration xong, được phép cập nhật API"
    exit 0
  fi
  if [ "$(cond Failed)" = "True" ]; then
    echo "migration HỎNG, dừng deploy" &gt;&amp;2
    # quá hạn thì Pod đang chạy đã bị xoá, có thể không còn log
    kubectl -n "$NS" logs "job/$JOB" &gt;&amp;2 || echo "không đọc được log, xem hệ thống log tập trung" &gt;&amp;2
    exit 1
  fi
  sleep 5
done
echo "quá giờ chờ, dừng deploy" &gt;&amp;2
exit 1</code></pre>
<p>Nhánh <code>Failed</code> cố in log, nhưng đừng trông chờ chắc chắn có. Nếu Job hỏng vì <code>DeadlineExceeded</code>, Pod đang chạy đã bị xoá (mục 3): lệnh <code>logs</code> có thể báo không tìm thấy Pod, hoặc chỉ cho log của một lần thử khác. Phần sau <code>||</code> giữ cho script vẫn đi tới <code>exit 1</code> và nói rõ phải tìm log ở đâu. Muốn chắc có log của lần treo thì gom log ra ngoài cụm, hoặc chạy <code>kubectl logs -f</code> trong lúc Job còn chạy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ dùng <code>kubectl wait --for=condition=complete</code>.</strong> Job hỏng thì điều kiện <code>complete</code> không bao giờ đúng, lệnh đứng chờ tới hết <code>--timeout</code> mà không nói là đã hỏng từ lâu. Cách tránh: kiểm cả <code>Complete</code> lẫn <code>Failed</code> như script trên.</p></div>
<p>Phiên bản sau thì sao? <code>spec.template</code> của Job <strong>không sửa được</strong>. Đổi ảnh rồi <code>apply</code> lên Job cùng tên sẽ bị từ chối với lỗi <code>field is immutable</code>. Còn <code>apply</code> lại tệp y nguyên thì không có gì chạy lại. Vì vậy: mỗi phiên bản một tên Job mới. Cũng nhớ rằng khi TTL đã xoá Job, lần <code>apply</code> sau sẽ tạo và <strong>chạy lại</strong>: thêm một lý do để migration idempotent. Helm và Argo CD có cơ chế "hook" cho thứ tự này, sẽ gặp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-1-helm">bài 7.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>.</p>
<p>Vì sao không đặt migration vào <code>initContainers</code> của Deployment cho gọn? Vì nó chạy <em>mỗi khi một Pod được tạo</em>: 4 bản sao là 4 lần, Pod chết dựng lại là thêm một lần, và quay lui sẽ chạy lệnh của bản cũ.</p>
<p><strong>Chuyện thật.</strong> Ngày 03/07/2026, hai quy trình deploy tự chạy của cuongthai.com đua nhau, feed trả lỗi 500 vì schema (cấu trúc cơ sở dữ liệu) đi sau ảnh mới. Job + bước chờ chặn được việc "app mới lên trước migration" <em>trong một dây chuyền</em>. Nó <strong>không</strong> chặn hai dây chuyền chạy song song: hai phiên bản có hai tên Job, cả hai đều được tạo. Vẫn cần một đường deploy duy nhất, hoặc một khoá ở CI.</p>

<h3>7. Nhiều việc giống nhau: completions và parallelism</h3>
<p>Có 6 lô ảnh phòng lab cần tạo ảnh thu nhỏ. <code>completions</code> là cần bao nhiêu lần thành công; <code>parallelism</code> là được bao nhiêu thợ làm cùng lúc. Cả hai mặc định 1. <code>completionMode: Indexed</code> phát cho mỗi Pod một số thứ tự từ 0 qua biến <code>JOB_COMPLETION_INDEX</code>, như phát số lô cho từng thợ.</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-thumbs
  namespace: labflow-dev
spec:
  completions: 6
  parallelism: 2
  completionMode: Indexed
  backoffLimit: 4
  template:
    metadata:
      labels:
        app: labflow-thumbs
    spec:
      restartPolicy: Never
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sh", "-c", "echo &#92;"xu ly lo so $JOB_COMPLETION_INDEX&#92;"; sleep 10"]</code></pre>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/03-song-song.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/
completions=6 parallelism=2 completionMode=Indexed
t=  0s  tạo Pod JOB_COMPLETION_INDEX=0 (đang chạy: 1)
t=  0s  tạo Pod JOB_COMPLETION_INDEX=1 (đang chạy: 2)
t= 10s  lô 1 xong
t= 10s  tạo Pod JOB_COMPLETION_INDEX=2 (đang chạy: 2)
t= 20s  lô 2 xong
t= 20s  tạo Pod JOB_COMPLETION_INDEX=3 (đang chạy: 2)
t= 30s  lô 0 xong
t= 30s  tạo Pod JOB_COMPLETION_INDEX=4 (đang chạy: 2)
t= 40s  lô 3 xong
t= 40s  lô 4 xong
t= 40s  tạo Pod JOB_COMPLETION_INDEX=5 (đang chạy: 1)
t= 50s  lô 5 xong

Đổi parallelism, giữ nguyên việc:
  parallelism=1 =&gt; xong sau 90s
  parallelism=2 =&gt; xong sau 50s
  parallelism=3 =&gt; xong sau 30s
  parallelism=6 =&gt; xong sau 30s</div>
<p>Từ 3 thợ lên 6 thợ không nhanh hơn, vì lô số 0 mất 30 giây (giả định) và không ai làm hộ được. Mỗi Pod song song cũng ăn CPU, RAM và <em>mở kết nối cơ sở dữ liệu</em> riêng: đặt <code>parallelism: 50</code> có thể làm cạn kết nối của PostgreSQL mà API đang dùng.</p>
<p>Còn một kiểu nữa là <strong>hàng đợi việc</strong>: để trống <code>completions</code>, đặt <code>parallelism</code>, các Pod tự lấy việc từ hàng đợi và thoát 0 khi hết việc. Nếu việc đến liên tục suốt ngày thì đó là worker chạy trong Deployment, không phải Job.</p>

<h3>8. CronJob: tờ lịch đúc ra Job</h3>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-cleanup
  namespace: labflow-dev
spec:
  schedule: "30 2 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 7200
  successfulJobsHistoryLimit: 3
  failedJobsHistoryLimit: 3
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 1800
      template:
        metadata:
          labels:
            app: labflow-cleanup
        spec:
          restartPolicy: Never
          automountServiceAccountToken: false
          containers:
            - name: cleanup
              image: busybox:1.36
              command: ["sh", "-c", "date; echo 'xoa dat cho het han'"]</code></pre>
<p>Toàn bộ khối <code>jobTemplate</code> là một Job như trên. <code>schedule</code> có 5 ô: phút, giờ, ngày trong tháng, tháng, thứ. <code>"30 2 * * *"</code> là 02:30 mỗi ngày.</p>
<p><code>successfulJobsHistoryLimit</code> và <code>failedJobsHistoryLimit</code> là số Job <em>đã xong</em> và số Job <em>đã hỏng</em> được giữ lại để bạn xem. Mặc định là 3 và 1; tệp này đặt 3 và 3 để còn so được vài đêm hỏng liên tiếp. Job cũ hơn bị xoá <strong>cùng Pod của nó, nên mất luôn log</strong>. Ví dụ với số 3: đêm thứ tư chạy thành công thì Job thành công của đêm đầu bị xoá. Đặt 0 là không giữ Job nào thuộc loại đó.</p>
<table>
<thead><tr><th></th><th><code>…JobsHistoryLimit</code></th><th><code>ttlSecondsAfterFinished</code></th></tr></thead>
<tbody>
<tr><td>Xoá theo</td><td><strong>Số lượng</strong> Job được giữ</td><td><strong>Thời gian</strong> kể từ lúc Job kết thúc</td></tr>
<tr><td>Ghi ở đâu</td><td><code>spec</code> của CronJob</td><td><code>spec</code> của Job (với CronJob là <code>jobTemplate.spec</code>)</td></tr>
<tr><td>Áp cho</td><td>Job do CronJob đó quản</td><td>Bất kỳ Job nào có ghi trường này</td></tr>
</tbody>
</table>
<p>Đặt cả hai thì điều kiện nào tới trước sẽ xoá trước: TTL 3600 giây làm Job biến mất sau một giờ, dù giới hạn lịch sử còn chỗ.</p>
<p><code>timeZone</code> (múi giờ, ổn định từ 1.27) rất đáng ghi. Bỏ trống thì lịch được hiểu theo giờ địa phương của tiến trình <code>kube-controller-manager</code>, không phải giờ của bạn. Đừng viết <code>TZ=</code> hay <code>CRON_TZ=</code> vào <code>schedule</code>: cụm từ chối. Tên CronJob dài tối đa 52 ký tự, vì tên Job được nối thêm đuôi.</p>
<p><code>04-cron-sim.mjs</code> mô phỏng controller. Phần A cho thấy 02:30 giờ Việt Nam là 19:30 UTC hôm trước, và đuôi tên Job là mốc lịch tính bằng phút kể từ năm 1970:</p>
<pre><code class="language-bash">node chay/k8s-2-4-jobs/04-cron-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/

A. "30 2 * * *" timeZone=Asia/Ho_Chi_Minh: ba lượt đầu
  giờ VN 12-08 02:30 = UTC 12-07 19:30  tên Job: labflow-cleanup-29944530
  giờ VN 12-09 02:30 = UTC 12-08 19:30  tên Job: labflow-cleanup-29945970
  giờ VN 12-10 02:30 = UTC 12-09 19:30  tên Job: labflow-cleanup-29947410</div>

<h3>9. Lượt trước chưa xong mà tới giờ lượt sau: concurrencyPolicy</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Allow (cho chồng, mặc định)</span><span class="v">Cứ tạo thêm, các Job chạy song song.</span></div>
<div class="kv"><span class="k">Forbid (cấm chồng)</span><span class="v">Chưa tạo lượt mới khi Job cũ còn chạy.</span></div>
<div class="kv"><span class="k">Replace (thay thế)</span><span class="v">Xoá Job đang chạy dở, tạo Job mới.</span></div>
</div>
<p>Cùng một tờ lịch 5 phút một lần, việc mất 12 phút (phần B của cùng chương trình):</p>
<div class="out">B. Lịch */5, mỗi Job chạy 12 phút (giả định), xem 20 phút đầu
-- Allow
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  tạo Job cho lượt 12-08 10:10 (đang chạy: 2)
  12-08 10:15  tạo Job cho lượt 12-08 10:15 (đang chạy: 3)
  12-08 10:20  tạo Job cho lượt 12-08 10:20 (đang chạy: 3)
-- Forbid
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  Forbid: lượt 12-08 10:10 chưa được chạy vì Job trước còn chạy
  12-08 10:15  Forbid: lượt 12-08 10:15 chưa được chạy vì Job trước còn chạy
  12-08 10:17  tạo Job cho lượt 12-08 10:15 (đang chạy: 1)
  12-08 10:20  Forbid: lượt 12-08 10:20 chưa được chạy vì Job trước còn chạy
-- Replace
  12-08 10:05  tạo Job cho lượt 12-08 10:05 (đang chạy: 1)
  12-08 10:10  Replace: xoá Job của lượt 12-08 10:05 đang chạy dở
  12-08 10:10  tạo Job cho lượt 12-08 10:10 (đang chạy: 1)
  12-08 10:15  Replace: xoá Job của lượt 12-08 10:10 đang chạy dở
  12-08 10:15  tạo Job cho lượt 12-08 10:15 (đang chạy: 1)
  12-08 10:20  Replace: xoá Job của lượt 12-08 10:15 đang chạy dở
  12-08 10:20  tạo Job cho lượt 12-08 10:20 (đang chạy: 1)</div>
<p>Ba điều đáng đọc kỹ:</p>
<ul>
<li><code>Allow</code>: Job chất lên nhau. Với việc ghi dữ liệu, đó là hai người cùng sửa một sổ.</li>
<li><code>Forbid</code>: không hẳn là "bỏ lượt". Lúc 10:17 Job cũ xong, controller <strong>chạy bù lượt gần nhất</strong> (10:15) nếu lượt đó chưa quá <code>startingDeadlineSeconds</code>. Lượt 10:10 thì mất.</li>
<li><code>Replace</code>: không Job nào kịp xong. Chỉ hợp với việc "bản mới nhất mới có giá trị".</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>Forbid</code> mà không đặt <code>activeDeadlineSeconds</code>.</strong> Một Job bị treo là "vẫn đang chạy", nên <em>mọi</em> lượt sau đều không được tạo, âm thầm, không Pod nào đỏ. Cách tránh: luôn đặt hạn trong <code>jobTemplate</code>, và cảnh báo khi lần thành công gần nhất đã quá cũ (<code>status.lastSuccessfulTime</code>).</p></div>
<p><code>concurrencyPolicy</code> chỉ nhìn các Job <em>do chính CronJob đó</em> tạo. Nó không biết gì về Job bạn tạo tay hay một cron còn sót trên VPS.</p>

<h3>10. Lỡ giờ: startingDeadlineSeconds, 100 lượt và suspend</h3>
<p>Cụm đang nâng cấp đúng 02:30 thì sao? <strong>startingDeadlineSeconds</strong> (được trễ tối đa bao lâu) trả lời. Không đặt nghĩa là không có hạn.</p>
<div class="out">C. Controller ngừng từ 02:00 tới 03:00, lỡ lượt 02:30
-- startingDeadlineSeconds=600
  12-08 03:00  bỏ lượt 12-08 02:30: trễ quá 600s (MissSchedule)
-- startingDeadlineSeconds=7200
  12-08 03:00  tạo Job cho lượt 12-08 02:30 (đang chạy: 1)

D. Lịch mỗi phút, controller ngừng 3 giờ, không đặt hạn
  12-08 11:00  cảnh báo TooManyMissedTimes (180 lần lỡ)
  12-08 11:00  tạo Job cho lượt 12-08 11:00 (đang chạy: 1)</div>
<ul>
<li>Hạn 600 giây: 03:00 đã trễ 30 phút, lượt bị bỏ. Hạn 7200 giây: vẫn chạy bù.</li>
<li>Lỡ nhiều lượt thì <strong>không chạy bù từng lượt</strong>: chỉ một Job cho lượt gần nhất.</li>
<li>Lỡ hơn 100 lượt: có cảnh báo <code>TooManyMissedTimes</code>. Ở mã nguồn 1.35 và tài liệu hiện hành, controller <em>vẫn</em> tạo Job cho lượt gần nhất. Nhiều bài viết cũ nói nó ngừng hẳn; hãy đọc theo đúng phiên bản cụm của bạn.</li>
<li>Đừng đặt hạn dưới 10 giây: controller chỉ kiểm mỗi 10 giây nên lượt có thể không bao giờ được tạo.</li>
</ul>
<p><code>suspend: true</code> là tạm ngưng lịch; Job đang chạy không bị đụng. Lượt rơi vào lúc ngưng được tính là lỡ, nên khi bật lại mà không đặt hạn, một Job chạy bù <strong>ngay lập tức</strong>. Đừng bật lại một CronJob gửi email giữa giờ làm mà quên điều này. Môi trường dev nên để các CronJob có tác dụng ra ngoài ở <code>suspend: true</code>.</p>
<p>Tài liệu chính thức chỉ hứa CronJob tạo Job <em>xấp xỉ một lần</em> cho mỗi mốc lịch: có thể hai lần, có thể không lần nào. Việc bên trong phải idempotent. "Xoá đặt chỗ hết hạn trước thời điểm X" chạy hai lần vô hại; "cộng phí phạt 50 nghìn" thì không.</p>

<h3>11. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">API server + etcd</span><span class="lz-t">Nhận và lưu CronJob</span><span class="lz-d">Cũng là nơi từ chối <code>restartPolicy: Always</code> hay sửa template của Job.</span></div>
<div class="lz-step"><span class="lz-k">controller-manager</span><span class="lz-t">CronJob controller</span><span class="lz-d">Tới giờ thì tạo đối tượng Job. Nó không chạy container.</span></div>
<div class="lz-step"><span class="lz-k">controller-manager</span><span class="lz-t">Job controller</span><span class="lz-d">Tạo Pod, đếm thành công và thất bại, giữ độ trễ thử lại.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Chọn node</span><span class="lz-d">Cụm hết chỗ thì Pod của Job nằm Pending, và hạn tổng vẫn đang đếm.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Chạy container</span><span class="lz-d">Kéo ảnh, chạy, báo mã thoát. Với OnFailure thì chạy lại tại chỗ.</span></div>
</div>
<p>CoreDNS chỉ vào cuộc khi migration gọi cơ sở dữ liệu bằng tên (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">bài 3.2</a>). kube-proxy lo đường đi tới Service đó.</p>
<p>Một chi tiết hay làm Job "không bao giờ xong": Pod có thêm một container phụ chạy mãi (ví dụ bộ chuyển log) khai trong <code>containers</code>. Pod chỉ xong khi <strong>MỌI container khai trong <code>containers</code> đã dừng, kể cả container phụ</strong>. Migration thoát 0 rồi mà bộ chuyển log còn chạy thì Pod vẫn Running và Job vẫn chưa xong. Muốn nó không giữ Job thì chuyển sang <code>initContainers</code> với <code>restartPolicy: Always</code>. Đó là <strong>sidecar gốc</strong> (ổn định từ 1.33, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">bài 1.1</a>): khi các container trong <code>containers</code> đã xong, kubelet tự dừng nó. Phần <code>spec</code> của Pod trông như sau (lệnh <code>sleep</code> chỉ đóng vai bộ chuyển log):</p>
<pre><code class="language-yaml">spec:
  restartPolicy: Never
  initContainers:
    - name: log-shipper
      image: busybox:1.36
      restartPolicy: Always      # dòng này biến nó thành sidecar
      command: ["sh", "-c", "sleep infinity"]
  containers:
    - name: migrate              # việc chính: nó dừng thì Pod được xong
      image: busybox:1.36
      command: ["sh", "-c", "echo xong"]</code></pre>

<h3>12. Chạy trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>, và các tệp YAML ở mục 📦. Đứng trong thư mục chứa chúng.</p>
<pre><code class="language-bash">kubectl apply -f labflow-ns.yaml
kubectl apply -f migrate-job.yaml
kubectl -n labflow-dev get jobs --watch
# Ctrl+C khi thấy xong, rồi:
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-v2
kubectl -n labflow-dev logs job/labflow-migrate-v2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job đạt 1/1 ở cột COMPLETIONS; một Pod trạng thái Completed vẫn còn đó để đọc log; log có dòng bắt đầu migration và dòng <code>xong</code>. <strong>Đạt khi:</strong> chạy lại <code>kubectl apply -f migrate-job.yaml</code> báo không đổi và không có Pod mới.</p></div>
<pre><code class="language-bash">kubectl apply -f migrate-job-hong.yaml
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-hong --watch
# đợi vài phút, Ctrl+C, rồi:
kubectl -n labflow-dev describe job labflow-migrate-hong
# xếp Pod theo giờ tạo, Pod cũ nhất đứng đầu:
kubectl -n labflow-dev get pods -l batch.kubernetes.io/job-name=labflow-migrate-hong --sort-by=.metadata.creationTimestamp
# thay &lt;FIRST_POD_NAME&gt; bằng tên Pod đầu danh sách:
kubectl -n labflow-dev logs &lt;FIRST_POD_NAME&gt;
# thử sửa template của Job đã có (cố ý để bị từ chối):
sed 's/busybox:1.36/busybox:1.37/' migrate-job.yaml | kubectl apply -f -</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lần lượt tối đa 4 Pod trạng thái Error, cách nhau lâu dần; <code>describe</code> cho thấy Job hỏng với lý do <code>BackoffLimitExceeded</code>; lệnh cuối bị từ chối, thông báo có chữ <code>field is immutable</code>. Trên Windows PowerShell không có <code>sed</code>: sửa tay một bản chép của tệp. <strong>Đạt khi:</strong> bạn đếm được số Pod hỏng và đọc được log của Pod đầu tiên (có dòng <code>loi: cot da ton tai</code>).</p></div>
<pre><code class="language-bash">kubectl apply -f thu-cronjob.yaml
kubectl -n labflow-dev get cronjob labflow-thu
kubectl -n labflow-dev get jobs --watch
# Ctrl+C sau khoảng 4 phút, rồi:
kubectl -n labflow-dev describe cronjob labflow-thu
kubectl -n labflow-dev create job tay-1 --from=cronjob/labflow-thu
kubectl -n labflow-dev patch cronjob labflow-thu -p '{"spec":{"suspend":true}}'
# dọn dẹp
kubectl -n labflow-dev delete cronjob labflow-thu
kubectl -n labflow-dev delete job tay-1 labflow-migrate-v2 labflow-migrate-hong --ignore-not-found</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> lịch mỗi phút nhưng việc mất 90 giây, nên cùng lúc chỉ có một Job của CronJob đang chạy; <code>describe</code> có sự kiện <code>JobAlreadyActive</code>. <code>create job --from</code> chạy ngay một lượt thử mà không chờ lịch, rất tiện để kiểm một CronJob mới. Lệnh <code>patch</code> viết cho bash/zsh. <strong>Đạt khi:</strong> sau <code>suspend</code>, không còn Job mới do lịch tạo.</p></div>

<h3>13. cuongthai.com: lúc nào cron trên một VPS vẫn đủ</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS và có một job dọn đĩa hằng tuần bằng lịch của GitHub Actions. Trên một máy, migration là một bước trong script deploy (xem <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3</a>), việc định kỳ là crontab hoặc timer. <strong>Như vậy là đủ.</strong></p>
<table>
<thead><tr><th>Việc</th><th>Một VPS + Compose</th><th>Trên cụm</th></tr></thead>
<tbody>
<tr><td>Migration</td><td>Một lệnh trong script, hỏng thì script dừng</td><td>Job + bước chờ trong pipeline</td></tr>
<tr><td>Việc định kỳ của app</td><td>crontab / timer; máy tắt thì lịch tắt</td><td>CronJob; một node hỏng thì các lượt sau vẫn xếp được sang node khoẻ</td></tr>
<tr><td>Dọn đĩa máy chủ</td><td>Cron dọn ảnh và cache Docker</td><td><strong>Đừng</strong> chuyển thành CronJob</td></tr>
</tbody>
</table>
<p>Hàng cuối quan trọng. CronJob chạy trong một Pod, không phải trên "máy chủ". Muốn nó xoá đĩa của node, bạn phải mở ổ đĩa node cho Pod, một cánh cửa nguy hiểm, mà lại chỉ dọn được node nơi Pod tình cờ rơi vào. Trên cụm, kubelet tự dọn ảnh không dùng khi đĩa đầy (garbage collection). Dữ liệu và log của app vẫn phải do bạn quản. CronJob đáng dùng khi bạn <em>đã</em> ở trên cụm vì lý do khác; đừng dựng cụm chỉ để hẹn giờ.</p>

<h3>14. Góc kẻ xấu</h3>
<p>Kẻ chiếm được quyền gọi API thích CronJob: xoá Pod đào tiền ảo của chúng thì tới giờ nó lại mọc ra. MITRE ATT&amp;CK ghi thành kỹ thuật T1053.007 (tác vụ hẹn giờ trong công cụ điều phối container). Thêm nữa, ai tạo được Job trong một namespace thì cũng có thể gắn Secret của namespace đó vào Pod của mình rồi in ra.</p>
<p>Cách phòng: chỉ pipeline được quyền tạo Job và CronJob ở production (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>); mọi CronJob nằm trong Git; thỉnh thoảng chạy <code>kubectl get cronjobs -A</code> và hỏi "cái này của ai?".</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Manifest Job/CronJob nằm trong Git và được review như mã. Reviewer soát bốn dòng: <code>restartPolicy</code>, <code>backoffLimit</code>, <code>activeDeadlineSeconds</code>, <code>concurrencyPolicy</code>.</li>
<li>Migration chạy trong pipeline, có người duyệt cho production; thay đổi phá vỡ cấu trúc được tách làm nhiều đợt phát hành.</li>
<li>dev, staging, prod tách namespace hoặc tách cụm; CronJob gửi thư, trừ tiền thì ngưng ở dev.</li>
<li>Cảnh báo theo "đã bao lâu chưa có lần thành công", không chỉ theo "có lần lỗi": lịch không chạy thì chẳng có lỗi nào để bắt.</li>
<li>Có runbook (sổ tay xử lý): Job Failed thì xem <code>describe job</code>, log Pod, rồi mới xoá và tạo lại.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Intern/fresher: "Job khác Deployment chỗ nào?"</div><div class="lz-nsub">Trả lời: Deployment giữ N Pod chạy mãi; Job chạy tới khi đủ số lần thành công rồi dừng. Đào sâu: "Vì sao script migration trong Deployment lại CrashLoopBackOff?" Lỗi hay gặp: "Job là Deployment có replicas 1".</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Fresher: "Never và OnFailure khác gì?"</div><div class="lz-nsub">Trả lời: Never tạo Pod mới mỗi lần thử, giữ được log; OnFailure chạy lại container trong cùng Pod. Đào sâu: "backoffLimit 3 thì tối đa mấy Pod với Never?" (4). Lỗi hay gặp: nghĩ Always dùng được cho Job.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">1–2 năm: "CronJob báo cáo đêm qua không chạy, bạn soi gì?"</div><div class="lz-nsub">Trả lời: suspend, timeZone, sự kiện của CronJob, Job cũ còn treo khi dùng Forbid, startingDeadlineSeconds, Pod Pending. Đào sâu: "Vì sao một Job treo chặn mọi lượt sau?" Lỗi hay gặp: chỉ xem log Pod trong khi chưa có Pod nào.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">3+ năm: "Chạy migration trên cụm thế nào cho không downtime?"</div><div class="lz-nsub">Trả lời: mở rộng trước, thu hẹp sau; Job riêng, idempotent, có khoá, có hạn; pipeline chờ Complete rồi mới rollout. Đào sâu: "Vì sao quay lui Deployment không quay lui được dữ liệu?" Lỗi hay gặp: đặt migration vào initContainer của mọi bản sao.</div></div></div>
</div>

<h3>🛠 Dự án LabFlow: hai tệp mới</h3>
<p>Thêm vào thư mục manifest LabFlow của bạn một Job <code>labflow-migrate-v2</code> và một CronJob <code>labflow-cleanup</code>, đặt cạnh Deployment API. Với đề tài tự chọn, tìm "việc chạy một lần mỗi phiên bản" và "việc chạy theo lịch" của chính đề tài đó. Bạn sẽ ghép chúng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">lab chương 2</a>. Ảnh thật và chuỗi kết nối cơ sở dữ liệu đến sau, khi đã học <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Secret</a>. Dùng Prisma thì lệnh trong container là <code>npx prisma migrate deploy</code> (đoạn này không chạy trong bài, cần ảnh app và PostgreSQL; xem <a href="/courses/prisma-orm/learn?lessonSlug=pr-11-3-migration-khi-deploy">Prisma 11.3</a>).</p>

<h3>📦 Tệp của bài: chép về máy trước</h3>
<p>Bài không có link tải. Cần Node 22 bản mới (đủ <code>node:sqlite</code>); <code>01-manifest.mjs</code> và mục 12 cần thêm <code>kubectl</code>.</p>
<pre><code class="language-bash">mkdir -p labflow-jobs/chay/k8s-2-4-jobs
cd labflow-jobs
npm init -y
npm install js-yaml@4
# lưu đủ tệp vào chay/k8s-2-4-jobs/ rồi chạy từ thư mục labflow-jobs
node chay/k8s-2-4-jobs/03-song-song.mjs</code></pre>
<p>Bốn tệp YAML đã in ở trên: <code>migrate-job.yaml</code>, <code>migrate-job-policy.yaml</code>, <code>thumb-indexed-job.yaml</code>, <code>cleanup-cronjob.yaml</code>, cùng script <code>deploy-migrate.sh</code>. Ba tệp còn lại:</p>
<h4>labflow-ns.yaml</h4>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev</code></pre>
<h4>migrate-job-hong.yaml</h4>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-hong
  namespace: labflow-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    metadata:
      labels:
        app: labflow-migrate
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'loi: cot da ton tai'; exit 1"]</code></pre>
<h4>thu-cronjob.yaml</h4>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-thu
  namespace: labflow-dev
spec:
  schedule: "*/1 * * * *"
  concurrencyPolicy: Forbid
  jobTemplate:
    spec:
      activeDeadlineSeconds: 200
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: cham
              image: busybox:1.36
              command: ["sh", "-c", "date; sleep 90; echo xong"]</code></pre>
<h4>01-manifest.mjs</h4>
<pre><code class="language-javascript">// 01-manifest.mjs — đọc mọi tệp YAML của bài, rồi nhờ kubectl client sinh Job/CronJob mẫu (không cần cụm).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
for (const f of fs.readdirSync(dir).filter((n) =&gt; n.endsWith('.yaml')).sort()) {
  for (const d of yaml.loadAll(fs.readFileSync(dir + f, 'utf8'))) {
    const pod = d.spec?.jobTemplate?.spec.template.spec ?? d.spec?.template?.spec;
    const policy = pod ? &#96;  restartPolicy=&#36;{pod.restartPolicy}&#96; : '';
    console.log(&#96;&#36;{f.padEnd(24)} &#36;{d.kind}/&#36;{d.metadata.name}&#36;{policy}&#96;);
  }
}

const env = { ...process.env, KUBECONFIG: dir + 'khong-co-kubeconfig' };
const kubectl = (...args) =&gt; {
  console.log(&#96;&#92;n$ kubectl &#36;{args.map((a) =&gt; (a.includes(' ') ? &#96;"&#36;{a}"&#96; : a)).join(' ')}&#96;);
  process.stdout.write(execFileSync('kubectl', args, { env, encoding: 'utf8' }));
};
kubectl('create', 'job', 'thu-job', '--image=busybox:1.36', '--dry-run=client', '-o', 'yaml');
kubectl('create', 'cronjob', 'thu-cron', '--image=busybox:1.36', '--schedule=30 2 * * *', '--dry-run=client', '-o', 'yaml');</code></pre>
<h4>02-job-sim.mjs</h4>
<pre><code class="language-javascript">// 02-job-sim.mjs — MÔ PHỎNG số lần thử của một Job. Dùng:
//   node 02-job-sim.mjs &lt;tệp.yaml&gt; [--exit=1,1,0] [--backoff=6] [--run=20]
// --exit: mã thoát của từng lần thử (lần cuối lặp lại); "treo" = không bao giờ thoát.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const [file, ...rest] = process.argv.slice(2);
const opt = Object.fromEntries(rest.map((a) =&gt; a.replace(/^--/, '').split('=')));
const job = yaml.load(fs.readFileSync(dir + file, 'utf8'));
const spec = job.spec;
const policy = spec.template.spec.restartPolicy;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/');
if (policy !== 'Never') {
  console.log(&#96;restartPolicy=&#36;{policy ?? 'Always (mặc định của Pod)'}: mô phỏng này chỉ chạy "Never".&#96;);
  process.exit(1);
}
const limit = Number(opt.backoff ?? spec.backoffLimit ?? 6);
const deadline = spec.activeDeadlineSeconds ?? Infinity;
const exits = (opt.exit ?? '0').split(',');
const run = Number(opt.run ?? 20);
console.log(&#96;&#36;{job.metadata.name}: backoffLimit=&#36;{limit} activeDeadlineSeconds=&#36;{spec.activeDeadlineSeconds ?? '(không đặt)'}; giả định mỗi lần chạy &#36;{run}s&#96;);

const done = (t, text) =&gt; console.log(&#96;t=&#36;{String(t).padStart(4)}s  &#36;{text}&#96;);
const tooLong = () =&gt; done(deadline, 'Job Failed, reason=DeadlineExceeded (giết cả Pod đang chạy)');
let t = 0;
let failed = 0;
for (let i = 0; ; i++) {
  const code = exits[Math.min(i, exits.length - 1)];
  done(t, &#96;tạo Pod lần &#36;{i + 1}&#96;);
  if (code === 'treo') {
    if (deadline === Infinity) done(t, 'Pod treo, không có hạn: Job nằm mãi ở trạng thái đang chạy');
    else tooLong();
    break;
  }
  if (t + run &gt;= deadline) { tooLong(); break; }
  t += run;
  if (code === '0') { done(t, 'Pod thoát 0 =&gt; Job Complete'); break; }
  const rule = spec.podFailurePolicy?.rules.find((r) =&gt; {
    const x = r.onExitCodes;
    return x &amp;&amp; (x.operator === 'In') === x.values.includes(Number(code));
  });
  if (rule?.action === 'FailJob') { done(t, &#96;Pod thoát &#36;{code}: luật FailJob khớp =&gt; Job Failed ngay, không thử lại&#96;); break; }
  failed++;
  if (failed &gt; limit) { done(t, &#96;Pod thoát &#36;{code}: failed=&#36;{failed} &gt; &#36;{limit} =&gt; Job Failed, reason=BackoffLimitExceeded&#96;); break; }
  const wait = Math.min(10 * 2 ** (failed - 1), 600);
  done(t, &#96;Pod thoát &#36;{code}: failed=&#36;{failed}, chờ &#36;{wait}s rồi mới tạo Pod mới&#96;);
  if (t + wait &gt;= deadline) { tooLong(); break; }
  t += wait;
}</code></pre>
<h4>03-song-song.mjs</h4>
<pre><code class="language-javascript">// 03-song-song.mjs — MÔ PHỎNG completions/parallelism của Job kiểu Indexed (không có lỗi).
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const { spec } = yaml.load(fs.readFileSync(dir + 'thumb-indexed-job.yaml', 'utf8'));
const seconds = [30, 10, 10, 20, 10, 10]; // GIẢ ĐỊNH thời gian của từng lô

function run(parallelism, print) {
  let t = 0;
  let next = 0;
  let running = [];
  while (next &lt; spec.completions || running.length) {
    while (running.length &lt; parallelism &amp;&amp; next &lt; spec.completions) {
      const s = seconds[next % seconds.length];
      running.push({ index: next, end: t + s });
      if (print) console.log(&#96;t=&#36;{String(t).padStart(3)}s  tạo Pod JOB_COMPLETION_INDEX=&#36;{next} (đang chạy: &#36;{running.length})&#96;);
      next++;
    }
    t = Math.min(...running.map((p) =&gt; p.end));
    for (const p of running.filter((p) =&gt; p.end === t)) {
      if (print) console.log(&#96;t=&#36;{String(t).padStart(3)}s  lô &#36;{p.index} xong&#96;);
    }
    running = running.filter((p) =&gt; p.end &gt; t);
  }
  return t;
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/job/');
console.log(&#96;completions=&#36;{spec.completions} parallelism=&#36;{spec.parallelism} completionMode=&#36;{spec.completionMode}&#96;);
run(spec.parallelism, true);
console.log('&#92;nĐổi parallelism, giữ nguyên việc:');
for (const p of [1, 2, 3, 6]) console.log(&#96;  parallelism=&#36;{p} =&gt; xong sau &#36;{run(p, false)}s&#96;);</code></pre>
<h4>04-cron-sim.mjs</h4>
<p>Mô phỏng này giữ thứ tự kiểm của controller 1.35 và đi từng phút. Nó bỏ qua múi giờ có giờ mùa hè, dạng lịch phức tạp, lỗi tạo Job và độ trễ vài giây của controller thật.</p>
<pre><code class="language-javascript">// 04-cron-sim.mjs — MÔ PHỎNG CronJob controller. Chỉ hiểu hai dạng lịch: "M H * * *" và "*/N * * * *".
// Thứ tự kiểm theo mã nguồn release-1.35: lần lịch gần nhất -&gt; quá hạn? -&gt; đã làm? -&gt; Forbid/Replace -&gt; tạo Job.
import fs from 'node:fs';
import { fileURLToPath } from 'node:url';
import yaml from 'js-yaml';

const dir = fileURLToPath(new URL('.', import.meta.url));
const cj = yaml.load(fs.readFileSync(dir + 'cleanup-cronjob.yaml', 'utf8'));
const MIN = 60_000;
const OFFSET = { 'Asia/Ho_Chi_Minh': 7 * 60, 'Etc/UTC': 0 }; // phút; hai múi này không có giờ mùa hè

function matcher(schedule, zone) {
  const [m, h] = schedule.split(' ');
  return (t) =&gt; {
    const local = new Date(t + OFFSET[zone] * MIN);
    if (m.startsWith('*/')) return local.getUTCMinutes() % Number(m.slice(2)) === 0;
    return local.getUTCMinutes() === Number(m) &amp;&amp; local.getUTCHours() === Number(h);
  };
}
const fmt = (t, zone = cj.spec.timeZone) =&gt; new Date(t + OFFSET[zone] * MIN).toISOString().slice(5, 16).replace('T', ' ');
const vn = (text) =&gt; Date.parse(text + ':00+07:00');

// downUntil: controller "ngủ" tới lúc này. jobMinutes: mỗi Job chạy bao lâu (giả định).
function simulate({ spec, from, to, jobMinutes, downFrom = Infinity, downUntil = 0 }) {
  const match = matcher(spec.schedule, spec.timeZone);
  let last = from; // chưa chạy lần nào thì tính từ lúc tạo CronJob
  let active = [];
  const log = [];
  let warned;
  for (let now = from + MIN; now &lt;= to; now += MIN) {
    active = active.filter((j) =&gt; j.end &gt; now);
    if (now &gt;= downFrom &amp;&amp; now &lt; downUntil) continue;
    const missed = [];
    for (let t = last + MIN; t &lt;= now; t += MIN) if (match(t)) missed.push(t);
    const due = missed.at(-1);
    if (due === undefined) continue;
    if (missed.length &gt; 100 &amp;&amp; warned !== due) log.push([now, &#96;cảnh báo TooManyMissedTimes (&#36;{missed.length} lần lỡ)&#96;]);
    const note = (text) =&gt; { if (warned !== due) log.push([now, text]); warned = due; };
    if (spec.startingDeadlineSeconds !== undefined &amp;&amp; due + spec.startingDeadlineSeconds * 1000 &lt; now) {
      note(&#96;bỏ lượt &#36;{fmt(due, spec.timeZone)}: trễ quá &#36;{spec.startingDeadlineSeconds}s (MissSchedule)&#96;);
      continue;
    }
    if (spec.concurrencyPolicy === 'Forbid' &amp;&amp; active.length) {
      note(&#96;Forbid: lượt &#36;{fmt(due, spec.timeZone)} chưa được chạy vì Job trước còn chạy&#96;);
      continue;
    }
    if (spec.concurrencyPolicy === 'Replace' &amp;&amp; active.length) {
      log.push([now, &#96;Replace: xoá Job của lượt &#36;{fmt(active[0].due, spec.timeZone)} đang chạy dở&#96;]);
      active = [];
    }
    active.push({ due, end: now + jobMinutes * MIN });
    last = due;
    log.push([now, &#96;tạo Job cho lượt &#36;{fmt(due, spec.timeZone)} (đang chạy: &#36;{active.length})&#96;]);
  }
  return log;
}
const show = (log) =&gt; log.forEach(([t, text]) =&gt; console.log(&#96;  &#36;{fmt(t)}  &#36;{text}&#96;));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/');
const { schedule, timeZone, startingDeadlineSeconds } = cj.spec;
console.log(&#96;&#92;nA. "&#36;{schedule}" timeZone=&#36;{timeZone}: ba lượt đầu&#96;);
const match = matcher(schedule, timeZone);
for (let t = vn('2026-12-08T00:00'), n = 0; n &lt; 3; t += MIN) {
  if (!match(t)) continue;
  console.log(&#96;  giờ VN &#36;{fmt(t)} = UTC &#36;{fmt(t, 'Etc/UTC')}  tên Job: &#36;{cj.metadata.name}-&#36;{t / MIN}&#96;);
  n++;
}

console.log('&#92;nB. Lịch */5, mỗi Job chạy 12 phút (giả định), xem 20 phút đầu');
for (const concurrencyPolicy of ['Allow', 'Forbid', 'Replace']) {
  console.log(&#96;-- &#36;{concurrencyPolicy}&#96;);
  show(simulate({ spec: { schedule: '*/5 * * * *', timeZone, concurrencyPolicy }, from: vn('2026-12-08T10:00'), to: vn('2026-12-08T10:20'), jobMinutes: 12 }));
}

console.log('&#92;nC. Controller ngừng từ 02:00 tới 03:00, lỡ lượt 02:30');
for (const deadline of [600, startingDeadlineSeconds]) {
  console.log(&#96;-- startingDeadlineSeconds=&#36;{deadline}&#96;);
  show(simulate({ spec: { ...cj.spec, startingDeadlineSeconds: deadline }, from: vn('2026-12-08T01:00'), to: vn('2026-12-08T04:00'), jobMinutes: 5, downFrom: vn('2026-12-08T02:00'), downUntil: vn('2026-12-08T03:00') }));
}

console.log('&#92;nD. Lịch mỗi phút, controller ngừng 3 giờ, không đặt hạn');
show(simulate({ spec: { schedule: '*/1 * * * *', timeZone, concurrencyPolicy: 'Allow' }, from: vn('2026-12-08T08:00'), to: vn('2026-12-08T11:00'), jobMinutes: 0.5, downFrom: vn('2026-12-08T08:01'), downUntil: vn('2026-12-08T11:00') }));</code></pre>
<h4>05-migrate.mjs</h4>
<pre><code class="language-javascript">// 05-migrate.mjs — migration THẬT trên SQLite: chạy lại được, hỏng giữa chừng không để lại nửa vời.
import { DatabaseSync } from 'node:sqlite';
import { execFile } from 'node:child_process';
import { rmSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { promisify } from 'node:util';

const self = fileURLToPath(import.meta.url);
const dbFile = fileURLToPath(new URL('demo-migrate.db', import.meta.url));
const good = [
  ['001_tao_bang', 'CREATE TABLE booking (id INTEGER PRIMARY KEY, room TEXT)'],
  ['002_them_cot', 'ALTER TABLE booking ADD COLUMN note TEXT'],
];
const broken = ['003_hong', 'ALTER TABLE booking ADD COLUMN owner TEXT; SELECT * FROM bang_khong_co'];

function migrate(list) {
  const db = new DatabaseSync(dbFile);
  db.exec('PRAGMA busy_timeout = 5000'); // bị khoá thì chờ tối đa 5 giây
  const applied = [];
  try {
    db.exec('BEGIN IMMEDIATE'); // giữ khoá ghi: người đến sau phải chờ
    db.exec('CREATE TABLE IF NOT EXISTS _migrations (name TEXT PRIMARY KEY)');
    for (const [name, sql] of list) {
      if (db.prepare('SELECT 1 FROM _migrations WHERE name = ?').get(name)) continue;
      db.exec(sql);
      db.prepare('INSERT INTO _migrations VALUES (?)').run(name);
      applied.push(name);
    }
    db.exec('COMMIT');
    return { code: 0, text: applied.length ? &#96;áp dụng &#36;{applied.join(', ')}&#96; : 'không còn gì để áp dụng' };
  } catch (error) {
    try { db.exec('ROLLBACK'); } catch {} // chưa BEGIN được thì thôi
    return { code: 1, text: &#96;lỗi "&#36;{error.message}", đã ROLLBACK&#96; };
  } finally {
    db.close();
  }
}

if (process.argv[2] === 'worker') {
  const r = migrate(good);
  console.log(r.text);
  process.exit(r.code);
}

const report = (label, r) =&gt; console.log(&#96;&#36;{label}: &#36;{r.text} -&gt; mã thoát &#36;{r.code}&#96;);
try {
  rmSync(dbFile, { force: true });
  console.log('A. Hai tiến trình cùng chạy một lúc (như hai Pod của cùng một Job)');
  const one = () =&gt; promisify(execFile)(process.execPath, [self, 'worker']).then((r) =&gt; r.stdout.trim());
  (await Promise.all([one(), one()])).sort().forEach((line) =&gt; console.log('  ' + line));
  console.log('B. Chạy lại lần nữa');
  report('  lần 3', migrate(good));
  console.log('C. Migration hỏng ở câu lệnh thứ hai');
  report('  lần 4', migrate([...good, broken]));
  const db = new DatabaseSync(dbFile);
  console.log('  cột của booking:', db.prepare('PRAGMA table_info(booking)').all().map((c) =&gt; c.name).join(', '));
  db.close();
} finally {
  rmSync(dbFile, { force: true });
}</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>02-job-sim.mjs migrate-job-hong.yaml --exit=1</code>. Đoán số Pod trước khi đọc kết quả.</li>
<li>Trong <code>migrate-job-hong.yaml</code>, đổi <code>activeDeadlineSeconds</code> thành <code>100</code> rồi chạy lại. Lý do hỏng đổi thế nào? Xong thì trả về 300.</li>
<li>Trong <code>thumb-indexed-job.yaml</code>, đổi <code>parallelism</code> thành <code>3</code>, chạy <code>03-song-song.mjs</code>. Xong thì trả <code>parallelism</code> về 2.</li>
<li>Trong <code>cleanup-cronjob.yaml</code>, đổi <code>startingDeadlineSeconds</code> thành <code>600</code>, chạy <code>04-cron-sim.mjs</code> và đọc phần C. Xong thì trả <code>startingDeadlineSeconds</code> về 7200.</li>
<li>(Có cụm) Làm ba khối lệnh ở mục 12.</li>
</ol><p><strong>Đạt khi:</strong> bước 1 có 4 lần tạo Pod và dòng cuối ở t=150s ghi BackoffLimitExceeded; bước 2 chỉ còn 3 lần tạo Pod và Job hỏng ở t=100s với DeadlineExceeded; bước 3 lô cuối xong ở t= 30s; bước 4 cả hai khối của phần C đều ghi "bỏ lượt".</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Job (việc chạy tới khi xong)</span><span class="v">Tạo Pod cho tới khi đủ số lần thành công hoặc bỏ cuộc.</span></div>
<div class="kv"><span class="k">CronJob (Job theo lịch)</span><span class="v">Tạo Job tại các mốc ghi theo cú pháp cron.</span></div>
<div class="kv"><span class="k">migration (đổi cấu trúc dữ liệu)</span><span class="v">Bước thay đổi schema, mỗi phiên bản chạy một lần.</span></div>
<div class="kv"><span class="k">backoff (lùi dần)</span><span class="v">Chờ lâu hơn sau mỗi lần hỏng trước khi thử lại.</span></div>
<div class="kv"><span class="k">idempotent (chạy lại vô hại)</span><span class="v">Chạy nhiều lần cho cùng kết quả như một lần.</span></div>
<div class="kv"><span class="k">concurrencyPolicy (luật chạy chồng)</span><span class="v">Allow, Forbid hoặc Replace khi lượt trước chưa xong.</span></div>
<div class="kv"><span class="k">pipeline (dây chuyền tự động)</span><span class="v">Chuỗi bước build, kiểm, triển khai do máy chạy.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Việc phải kết thúc thì dùng Job, không dùng Deployment; restartPolicy là Never hoặc OnFailure.</li>
<li>backoffLimit giới hạn số lần hỏng, activeDeadlineSeconds giới hạn tổng thời gian và được ưu tiên.</li>
<li>Migration chạy bằng Job riêng cho mỗi phiên bản, pipeline chờ Complete hoặc Failed rồi mới đi tiếp.</li>
<li>completions là số lần cần xong, parallelism là số Pod cùng lúc, Indexed phát số thứ tự cho từng Pod.</li>
<li>CronJob nên ghi rõ timeZone, concurrencyPolicy, startingDeadlineSeconds và hạn cho Job.</li>
<li>Job và CronJob đều có thể chạy hơn một lần, nên việc bên trong phải idempotent.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Jobs</span><span class="lc-sub">Các kiểu Job, backoffLimit, podFailurePolicy, Indexed và những trường nâng cao.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — CronJob</span><span class="lc-sub">Cú pháp lịch, timeZone, concurrencyPolicy, lượt lỡ và giới hạn của CronJob.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/garbage-collection/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — Garbage Collection</span><span class="lc-sub">Cụm tự dọn gì: đối tượng thừa, container và ảnh không còn dùng.</span></span>
</a>
<a class="link-card" href="https://attack.mitre.org/techniques/T1053/007/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">MITRE ATT&amp;CK T1053.007</span><span class="lc-sub">Kẻ tấn công lợi dụng tác vụ hẹn giờ của công cụ điều phối container, và cách phát hiện.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/security/rbac-good-practices/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes — RBAC Good Practices</span><span class="lc-sub">Vì sao quyền tạo workload kéo theo quyền đọc nhiều thứ khác trong namespace.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.5 — 🧪 Lab 2: A release that knows when to stop & Project Milestone 2|||2.5 — 🧪 Lab chương 2: Lượt phát hành biết dừng đúng lúc & Mốc dự án 2",
      slug: "k8s-2-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Sửa bộ phát hành LabFlow v2 (Deployment, rolling update, blue-green, Job, CronJob), viết cổng quyết định, diễn tập ba tình huống và đưa đề tài của bạn qua Mốc dự án 2.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.5 · 🧪 Chapter 2 lab + 🛠 Project milestone 2</span>
<h2>Build by hand a LabFlow v2 release that knows when to stop</h2>
<p class="lead">You inherit a careless release bundle: it runs the migration (a database structure change) and swaps the API at the same moment, then prints "done" whatever happens. You fix it until the grader says 10/10, write the decision gate, drill three scenarios, then complete Project milestone 2.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 — API, worker and migration</a> and <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: a migration is its own step before the new app; a rollback branch you never exercise is usually the broken one. This lab does not repeat that; it makes you do both with Kubernetes objects and test the failure branch.</p></div>
<p>The lab combines all four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1 Deployments and ReplicaSets</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2 Rolling updates and rollbacks</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">2.3 Blue-green and canary</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">2.4 Jobs and CronJobs</a>. If you forget something, open that lesson and come back.</p>
<h3>1. Context — LabFlow v2 ships tomorrow night</h3>
<p>Hypothetical situation: you are an intern. The team is about to release v2 of LabFlow (the lab booking app). This version adds a note column to the bookings table, so there is a migration. The author of the manifests (declaration files) has moved to other work. You receive the folder with one instruction: "on release night, users must not see errors".</p>
<p>Everyday picture: a restaurant changes its menu. <strong>Rearrange the storeroom first</strong> (migration); only then <strong>bring in new kitchen teams one at a time</strong> (rolling update); if the new team cooks badly, <strong>call the old team back</strong> (rollback). A new decorated counter is built next to the old one and the signpost is switched only after tasting (blue-green: two versions side by side). Clearing expired items goes on a wall calendar (CronJob: a scheduled task).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Grade the starter</span><span class="lz-d">Run the grader, see 0/10 and read every error.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Fix manifests and script</span><span class="lz-d">Fix one error, grade again.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Write the decision gate</span><span class="lz-d">One function answers: wait, continue, stop or roll back?</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Drill three scenarios</span><span class="lz-d">Normal, broken app, broken migration.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Check on your kind cluster</span><span class="lz-d">Release for real, break for real, roll back for real.</span></div><div class="lz-step"><span class="lz-k">Station 6</span><span class="lz-t">Project milestone 2</span><span class="lz-d">Do it again for your own topic.</span></div></div>
<h3>2. Where you are in the cluster</h3>
<p>A release passes through several "workers". When it is stuck, first ask: who is holding this job?</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Release script (your machine or CI)</span><span class="lz-v">Keeps the ORDER: migration, then API, then smoke test (call a few important paths). The cluster does not know this order by itself.</span></div><div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Receives manifests, rejects invalid changes (such as editing a selector), stores state.</span></div><div class="lz-layer"><span class="lz-k">Job controller, CronJob controller</span><span class="lz-v">Creates the migration Pod, retries, concludes Complete or Failed; creates Jobs on schedule.</span></div><div class="lz-layer"><span class="lz-k">Deployment + ReplicaSet controllers</span><span class="lz-v">Replace Pods according to maxSurge/maxUnavailable, record the Progressing condition.</span></div><div class="lz-layer"><span class="lz-k">kube-scheduler</span><span class="lz-v">Picks a node for new Pods. No room means Pending and the rollout stalls.</span></div><div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Pulls images, runs containers, runs the readinessProbe.</span></div><div class="lz-layer"><span class="lz-k">Service + kube-proxy</span><span class="lz-v">Sends requests to Ready Pods that match the selector (label filter). CoreDNS only resolves the Service name.</span></div></div>
<h3>3. The task — numbered requirements</h3>
<p>Every object lives in its own namespace <code>labflow-lab2</code>, so nothing from earlier lessons is touched. The <code>nginx</code> and <code>busybox</code> images only play the app and the migration command. Keep the file names.</p>
<table><thead><tr><th>Id</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody><tr><td>K1</td><td>The v2 API selector stays <strong>exactly as in v1</strong> (the field is immutable) and the Pod template labels contain the whole selector</td><td>2.1</td></tr><tr><td>K2</td><td>Every image pins a specific tag, never <code>latest</code></td><td>2.2</td></tr><tr><td>K3</td><td>The API rolls gradually: <code>maxUnavailable: 0</code>, <code>maxSurge: 1</code> or more</td><td>2.2</td></tr><tr><td>K4</td><td>The API has a <code>readinessProbe</code>, <code>minReadySeconds</code> above 0, and <code>progressDeadlineSeconds</code> above that</td><td>2.2</td></tr><tr><td>K5</td><td>Service <code>labflow-web</code> selects one colour only, starting with <code>blue</code></td><td>2.3</td></tr><tr><td>K6</td><td>Migration Job: <code>restartPolicy: Never</code>, explicit <code>backoffLimit</code>, has <code>activeDeadlineSeconds</code></td><td>2.4</td></tr><tr><td>K7</td><td>The Job name ends with <code>-v2</code> (the text in the API change-cause)</td><td>2.4</td></tr><tr><td>K8</td><td>The CronJob has a <code>timeZone</code>, forbids overlapping runs, has <code>startingDeadlineSeconds</code></td><td>2.4</td></tr><tr><td>K9</td><td>The script drops <code>apply -f .</code>; it runs <code>apply -f 10-api.yaml</code> only after checking both <code>Complete</code> and <code>Failed</code></td><td>2.4</td></tr><tr><td>K10</td><td>The script waits with <code>rollout status --timeout=…</code>, runs <code>rollout undo</code> on failure; every command has <code>--context</code> and <code>-n</code></td><td>2.2</td></tr></tbody></table>
<p><strong>Coding part.</strong> In <code>cong.mjs</code> ("cong" means gate), the function <code>nextAction</code> receives the state of the Job and the Deployment (same field shapes as the real objects, trimmed) and returns exactly one of six words:</p>
<table><thead><tr><th>Return value</th><th>Meaning</th></tr></thead><tbody><tr><td><code>wait-migration</code></td><td>The Job has no conclusion yet, wait</td></tr><tr><td><code>stop</code></td><td>Job Failed, stop, the old API stays</td></tr><tr><td><code>update-api</code></td><td>Job Complete, the API may be changed</td></tr><tr><td><code>wait-rollout</code></td><td>Pods are being replaced, wait</td></tr><tr><td><code>rollback</code></td><td>The rollout passed its progress deadline, roll back</td></tr><tr><td><code>smoke-test</code></td><td>The rollout is really finished, go test calls</td></tr></tbody></table>
<h3>4. Starter code — copy it and run it</h3>
<p>No cluster needed here. You need Node 22.18 or newer and the <code>js-yaml</code> package. On Windows use WSL (Linux inside Windows) or Git Bash; the script tester in section 5 needs macOS, Linux or WSL.</p>
<pre><code class="language-bash">mkdir -p lab-2-5/chay/k8s-2-5-lab/{nen,starter,solution,moc-2} lab-2-5/tmp
cd lab-2-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Two base files are already correct: the namespace and the running v1. Save them in <code>chay/k8s-2-5-lab/nen/</code> ("nen" means base). The program output in this lab is in Vietnamese: <code>FAIL</code>/<code>PASS</code> are graded items, <code>KẾT LUẬN</code> is the verdict, <code>AN TOÀN</code> means safe, <code>NGUY HIỂM</code> means dangerous, <code>cổng</code> means gate.</p>
<p><code>nen/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab2</code></pre>
<p><code>nen/05-api-v1.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v1"
spec:
  replicas: 4
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p>Save the six files below in <code>starter/</code>. They contain errors: do not fix them yet, run the grader first.</p>
<p><code>starter/10-api.yaml</code> (the v2 to be released):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v2"
spec:
  replicas: 4
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-api
      version: v2
  template:
    metadata:
      labels:
        app: labflow-api
        version: v2
    spec:
      containers:
        - name: api
          image: nginx:latest
          ports:
            - name: http
              containerPort: 80</code></pre>
<p><code>starter/20-web.yaml</code> (two web colours and the Service):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-blue
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-web
        slot: blue
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-green
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: green
  template:
    metadata:
      labels:
        app: labflow-web
        slot: green
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab2
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>starter/30-migrate.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  namespace: labflow-lab2
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'them cot booking.note'; sleep 5; echo xong"]</code></pre>
<p><code>starter/40-cleanup.yaml</code> (cancels expired unconfirmed bookings):</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-expire
  namespace: labflow-lab2
spec:
  schedule: "30 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: expire
              image: busybox:1.36
              command: ["sh", "-c", "echo 'huy dat phong qua han chua xac nhan'"]</code></pre>
<p><code>starter/phat-hanh.sh</code> ("phat-hanh" means release) — do not run it against a cluster:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: bash phat-hanh.sh
kubectl apply -f .
echo "deploy xong"</code></pre>
<p><code>starter/cong.mjs</code>:</p>
<pre><code class="language-javascript">// What should the release pipeline do NOW?
export function nextAction({ job, deploy, targetImage }) {
  if (job.status.active &gt; 0) return 'wait-migration';
  if (deploy.spec.template.spec.containers[0].image !== targetImage) return 'update-api';
  if (deploy.status.readyReplicas === deploy.spec.replicas) return 'smoke-test';
  return 'wait-rollout';
}</code></pre>
<p>The grader <code>01-cham.mjs</code> (save it directly in <code>chay/k8s-2-5-lab/</code>). It only reads files and inspects the script text; it is not Kubernetes:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const root = 'chay/k8s-2-5-lab';
const dir = process.argv[2] ?? &#96;&#36;{root}/starter&#96;;
const load = (p) =&gt; yaml.loadAll(fs.readFileSync(p, 'utf8')).filter(Boolean);
const files = ['10-api.yaml', '20-web.yaml', '30-migrate.yaml', '40-cleanup.yaml'];
const docs = files.flatMap((f) =&gt; load(&#96;&#36;{dir}/&#36;{f}&#96;));
const [v1] = load(&#96;&#36;{root}/nen/05-api-v1.yaml&#96;);
const find = (kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));
const api = find('Deployment', 'labflow-api');
const deployments = docs.filter((d) =&gt; d.kind === 'Deployment');
const job = find('Job');
const cron = find('CronJob');
const svc = find('Service', 'labflow-web');
const matches = (selector, labels = {}) =&gt; Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);
const containers = [...deployments.map((d) =&gt; d.spec.template), job.spec.template,
  cron.spec.jobTemplate.spec.template].flatMap((t) =&gt; t.spec.containers);

const checks = [];
const check = (title, errors) =&gt; checks.push([title, errors.filter(Boolean)]);

check('K1 selector của API giữ như v1 và khớp nhãn khuôn Pod', [
  JSON.stringify(api.spec.selector) !== JSON.stringify(v1.spec.selector)
    &amp;&amp; &#96;selector khác v1 &#36;{JSON.stringify(v1.spec.selector.matchLabels)} =&gt; field is immutable&#96;,
  ...deployments.filter((d) =&gt; !matches(d.spec.selector.matchLabels, d.spec.template.metadata.labels))
    .map((d) =&gt; &#96;&#36;{d.metadata.name}: khuôn Pod thiếu nhãn của selector&#96;),
]);
check('K2 mọi ảnh ghim tag', containers
  .filter((c) =&gt; !c.image.includes(':') || c.image.endsWith(':latest'))
  .map((c) =&gt; &#96;&#36;{c.name}: &#36;{c.image}&#96;));
const ru = api.spec.strategy?.rollingUpdate;
check('K3 thay dần, không thiếu Pod nào', [
  (api.spec.strategy?.type === 'Recreate') &amp;&amp; 'strategy Recreate: có khoảng chết',
  !(ru?.maxUnavailable === 0 &amp;&amp; ru?.maxSurge &gt;= 1) &amp;&amp; 'cần maxUnavailable: 0 và maxSurge: 1 trở lên',
]);
const minReady = api.spec.minReadySeconds ?? 0;
check('K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ', [
  !api.spec.template.spec.containers[0].readinessProbe &amp;&amp; 'thiếu readinessProbe',
  minReady &lt;= 0 &amp;&amp; 'minReadySeconds đang là 0',
  !(api.spec.progressDeadlineSeconds &gt; minReady) &amp;&amp; 'chưa đặt progressDeadlineSeconds',
]);
const slots = deployments.filter((d) =&gt; d.metadata.name.startsWith('labflow-web-'));
const selected = slots.filter((d) =&gt; matches(svc.spec.selector, d.spec.template.metadata.labels));
check('K5 Service web chỉ trỏ MỘT màu', [
  selected.length !== 1 &amp;&amp; &#96;đang chọn: &#36;{selected.map((d) =&gt; d.metadata.name).join(' + ') || 'không ai'}&#96;,
]);
check('K6 Job migration có giới hạn thử lại và hạn tổng', [
  job.spec.template.spec.restartPolicy !== 'Never' &amp;&amp; 'restartPolicy nên là Never để giữ log',
  job.spec.backoffLimit === undefined &amp;&amp; 'chưa ghi backoffLimit (mặc định 6)',
  !job.spec.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds: treo là treo mãi',
]);
const version = api.metadata.annotations?.['kubernetes.io/change-cause'];
check('K7 tên Job mang số phiên bản', [
  !job.metadata.name.endsWith(&#96;-&#36;{version}&#96;) &amp;&amp; &#96;&#36;{job.metadata.name} không kết thúc bằng -&#36;{version}&#96;,
]);
check('K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ', [
  !cron.spec.timeZone &amp;&amp; 'thiếu timeZone',
  !['Forbid', 'Replace'].includes(cron.spec.concurrencyPolicy) &amp;&amp; 'concurrencyPolicy đang cho chồng lượt',
  !cron.spec.startingDeadlineSeconds &amp;&amp; 'thiếu startingDeadlineSeconds',
]);

const sh = fs.readFileSync(&#96;&#36;{dir}/phat-hanh.sh&#96;, 'utf8').split('&#92;n').filter((l) =&gt; !l.trim().startsWith('#'));
const at = (re) =&gt; sh.findIndex((l) =&gt; re.test(l));
const applyApi = at(/apply -f 10-api&#92;.yaml/);
const before = sh.slice(0, Math.max(applyApi, 0)).join('&#92;n');
const after = applyApi &lt; 0 ? '' : sh.slice(applyApi).join('&#92;n');
check('K9 script: migration xong (hoặc hỏng) rồi mới tới API', [
  sh.some((l) =&gt; /apply -f &#92;.(&#92;s|$)/.test(l)) &amp;&amp; 'apply -f . : Job và API chạy cùng lúc',
  applyApi &lt; 0 &amp;&amp; 'không có bước apply riêng cho 10-api.yaml',
  !(/Complete/.test(before) &amp;&amp; /Failed/.test(before)) &amp;&amp; 'trước đó chưa kiểm cả Complete lẫn Failed',
]);
check('K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace', [
  !/rollout status .*--timeout=/.test(after) &amp;&amp; 'thiếu rollout status --timeout',
  !/rollout undo/.test(after) &amp;&amp; 'thiếu rollout undo',
  ...sh.filter((l) =&gt; /&#92;bkubectl /.test(l) &amp;&amp; !(l.includes('--context ') &amp;&amp; / -n /.test(l)))
    .map((l) =&gt; &#96;thiếu --context/-n: &#36;{l.trim()}&#96;),
]);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4');
console.log(&#96;Thư mục chấm: &#36;{dir}&#96;);
for (const d of docs) console.log(&#96;  đọc được &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
let pass = 0;
for (const [title, errors] of checks) {
  if (!errors.length) pass++;
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'}  &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;        - &#36;{e}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{checks.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4
Thư mục chấm: chay/k8s-2-5-lab/starter
  đọc được Deployment/labflow-api
  đọc được Deployment/labflow-web-blue
  đọc được Deployment/labflow-web-green
  đọc được Service/labflow-web
  đọc được Job/labflow-migrate
  đọc được CronJob/labflow-expire
FAIL  K1 selector của API giữ như v1 và khớp nhãn khuôn Pod
        - selector khác v1 {"app":"labflow-api"} =&gt; field is immutable
FAIL  K2 mọi ảnh ghim tag
        - api: nginx:latest
FAIL  K3 thay dần, không thiếu Pod nào
        - strategy Recreate: có khoảng chết
        - cần maxUnavailable: 0 và maxSurge: 1 trở lên
FAIL  K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ
        - thiếu readinessProbe
        - minReadySeconds đang là 0
        - chưa đặt progressDeadlineSeconds
FAIL  K5 Service web chỉ trỏ MỘT màu
        - đang chọn: labflow-web-blue + labflow-web-green
FAIL  K6 Job migration có giới hạn thử lại và hạn tổng
        - chưa ghi backoffLimit (mặc định 6)
        - thiếu activeDeadlineSeconds: treo là treo mãi
FAIL  K7 tên Job mang số phiên bản
        - labflow-migrate không kết thúc bằng -v2
FAIL  K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ
        - thiếu timeZone
        - concurrencyPolicy đang cho chồng lượt
        - thiếu startingDeadlineSeconds
FAIL  K9 script: migration xong (hoặc hỏng) rồi mới tới API
        - apply -f . : Job và API chạy cùng lúc
        - không có bước apply riêng cho 10-api.yaml
        - trước đó chưa kiểm cả Complete lẫn Failed
FAIL  K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace
        - thiếu rollout status --timeout
        - thiếu rollout undo
        - thiếu --context/-n: kubectl apply -f .
Kết quả: 0/10 kiểm tra đạt</div>
<p>Then make your own working copy and fix that one:</p>
<pre><code class="language-bash">cp -r chay/k8s-2-5-lab/starter chay/k8s-2-5-lab/myfix
node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Trap — adding a version label to the selector "to be clear".</strong> The starter does exactly that. A Deployment's <code>spec.selector</code> cannot be changed: the API server rejects it with <code>field is immutable</code>. Avoid it: keep only never-changing labels in the selector; a <code>version</code> label on the Pod template is enough.</p></div>
<h3>5. Drill: see the consequences before touching a cluster</h3>
<p>The program <code>02-dien-tap.mjs</code> ("dien-tap" means drill) reads your own YAML files, simulates the Job and the Deployment in 5-second steps, and <strong>calls your <code>nextAction</code></strong> at every step like a pipeline (automated chain of steps).</p>
<p>Rules it keeps: a Job fails when failed Pods exceed <code>backoffLimit</code>, retry delays are 10, 20, 40 seconds; the rounding of <code>maxSurge</code>/<code>maxUnavailable</code>; without a probe a started container counts as Ready; no progress for longer than <code>progressDeadlineSeconds</code> means <code>ProgressDeadlineExceeded</code>. What it ignores: scheduling, image pulls, networking, terminating Pods, and the API server rejecting a bad manifest (it assumes the manifest was accepted). The run durations are assumptions, not measurements.</p>
<p>Save it as <code>02-dien-tap.mjs</code> in <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const root = 'chay/k8s-2-5-lab';
const dir = process.argv[2] ?? &#96;&#36;{root}/starter&#96;;
const scenario = process.argv[3] ?? 'ok'; // ok | bad-app | bad-migration
const gateDir = process.argv[4] ?? dir; // optional: take cong.mjs from another folder
const load = (p) =&gt; yaml.load(fs.readFileSync(p, 'utf8'));
const v1 = load(&#96;&#36;{root}/nen/05-api-v1.yaml&#96;);
const v2 = load(&#96;&#36;{dir}/10-api.yaml&#96;);
const jobSpec = load(&#96;&#36;{dir}/30-migrate.yaml&#96;).spec;
const { nextAction } = await import(pathToFileURL(path.resolve(gateDir, 'cong.mjs')));

const STEP = 5, RUN = 20, STARTUP = 5; // assumed durations, in seconds
const replicas = v2.spec.replicas;
const recreate = v2.spec.strategy?.type === 'Recreate';
const toCount = (value, round) =&gt; (typeof value === 'string'
  ? round((parseInt(value, 10) * replicas) / 100) : value);
const surge = toCount(v2.spec.strategy?.rollingUpdate?.maxSurge ?? '25%', Math.ceil);
const unavailable = toCount(v2.spec.strategy?.rollingUpdate?.maxUnavailable ?? '25%', Math.floor);
const minReady = v2.spec.minReadySeconds ?? 0;
const deadline = v2.spec.progressDeadlineSeconds ?? 600;
const hasProbe = Boolean(v2.spec.template.spec.containers[0].readinessProbe);
const targetImage = v2.spec.template.spec.containers[0].image;

// ---- Job controller (restartPolicy: Never) ----
const job = { status: { active: 1, failed: 0, conditions: [] } };
const limit = jobSpec.backoffLimit ?? 6;
let podEnds = RUN, nextStart = null;
function tickJob(t) {
  const s = job.status;
  if (s.conditions.length) return;
  const finish = (type) =&gt; { s.active = 0; s.conditions = [{ type, status: 'True' }]; };
  if (jobSpec.activeDeadlineSeconds &amp;&amp; t &gt;= jobSpec.activeDeadlineSeconds) return finish('Failed');
  if (s.active &amp;&amp; t &gt;= podEnds) {
    if (scenario !== 'bad-migration') return finish('Complete');
    s.active = 0;
    s.failed++;
    if (s.failed &gt; limit) return finish('Failed');
    nextStart = t + Math.min(10 * 2 ** (s.failed - 1), 600);
  } else if (!s.active &amp;&amp; t &gt;= nextStart) {
    s.active = 1;
    podEnds = t + RUN;
  }
}

// ---- Deployment controller ----
let oldPods = Array.from({ length: replicas }, () =&gt; ({ born: -1000 }));
let newPods = [];
let updatedAt = null, lastProgress = 0, best = '';
const isReady = (p, t, isNew) =&gt; {
  if (!isNew) return true;
  if (!hasProbe) return true; // no probe: a started container counts as Ready
  return scenario !== 'bad-app' &amp;&amp; t - p.born &gt;= STARTUP;
};
const isAvail = (p, t, isNew) =&gt; isReady(p, t, isNew) &amp;&amp; (!isNew || t - p.born &gt;= minReady);
const nAvailOld = () =&gt; oldPods.length;
const nAvailNew = (t) =&gt; newPods.filter((p) =&gt; isAvail(p, t, true)).length;
function sync(t) {
  if (recreate) {
    if (oldPods.length) { oldPods = []; return true; }
    if (newPods.length &lt; replicas) { newPods.push({ born: t }); return true; }
    return false;
  }
  const total = oldPods.length + newPods.length;
  if (Math.min(replicas + surge - total, replicas - newPods.length) &gt; 0) {
    newPods.push({ born: t });
    return true;
  }
  const spare = nAvailOld() + nAvailNew(t) - (replicas - unavailable);
  if (spare &gt; 0 &amp;&amp; oldPods.length) { oldPods.pop(); return true; }
  return false;
}
const deploy = {
  metadata: { generation: 1 },
  spec: { replicas, template: v1.spec.template },
  status: { observedGeneration: 1, replicas, updatedReplicas: replicas,
    readyReplicas: replicas, availableReplicas: replicas, conditions: [] },
};
function tickDeploy(t) {
  if (updatedAt === null || t &lt;= updatedAt) return; // controller sees it one step later
  while (sync(t));
  const ready = oldPods.length + newPods.filter((p) =&gt; isReady(p, t, true)).length;
  const available = nAvailOld() + nAvailNew(t);
  const progress = [newPods.length, -oldPods.length, ready, available].join();
  if (progress !== best) { best = progress; lastProgress = t; }
  const late = nAvailNew(t) &lt; replicas &amp;&amp; t - lastProgress &gt; deadline;
  Object.assign(deploy.status, { observedGeneration: 2, replicas: oldPods.length + newPods.length,
    updatedReplicas: newPods.length, readyReplicas: ready, availableReplicas: available,
    conditions: late ? [{ type: 'Progressing', status: 'False', reason: 'ProgressDeadlineExceeded' }] : [] });
}
const jobState = () =&gt; job.status.conditions[0]?.type ?? 'đang chạy';
const goodPods = (t) =&gt; oldPods.length
  + (scenario === 'bad-app' ? 0 : newPods.filter((p) =&gt; t - p.born &gt;= STARTUP).length);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment');
console.log(&#96;thư mục=&#36;{path.basename(dir)} kịch bản=&#36;{scenario} (mỗi lần migrate &#36;{RUN}s, Pod khởi động &#36;{STARTUP}s: GIẢ ĐỊNH)&#96;);
if (gateDir !== dir) console.log(&#96;cổng quyết định lấy từ &#36;{path.basename(gateDir)}/cong.mjs&#96;);
let last = '', action = '', t = 0, worst = replicas;
for (; t &lt;= 1200; t += STEP) {
  if (t &gt; 0) { tickJob(t); tickDeploy(t); }
  worst = Math.min(worst, goodPods(t));
  action = nextAction({ job, deploy, targetImage });
  if (action !== last) {
    console.log(&#96;t=&#36;{String(t).padStart(4)}s  job: &#36;{jobState().padEnd(9)} | Pod trả lời ĐÚNG: &#36;{goodPods(t)}/&#36;{replicas} | cổng: &#36;{action}&#96;);
    last = action;
  }
  if (action === 'update-api' &amp;&amp; updatedAt === null) {
    if (jobState() !== 'Complete') console.log('          !! cập nhật API khi migration CHƯA Complete');
    updatedAt = t;
    deploy.metadata.generation = 2;
    deploy.spec.template = v2.spec.template;
  }
  if (['stop', 'rollback', 'smoke-test'].includes(action)) break;
}
const done = nAvailNew(t) === replicas;
const correct = {
  ok: action === 'smoke-test' &amp;&amp; done &amp;&amp; jobState() === 'Complete',
  'bad-app': action === 'rollback' &amp;&amp; oldPods.length === replicas,
  'bad-migration': action === 'stop' &amp;&amp; updatedAt === null &amp;&amp; jobState() === 'Failed',
}[scenario];
console.log(&#96;Lúc dừng: Pod bản mới available &#36;{nAvailNew(t)}/&#36;{replicas}, Pod cũ còn &#36;{oldPods.length}, job: &#36;{jobState()}&#96;);
console.log(&#96;Số Pod trả lời đúng thấp nhất trong cả lượt: &#36;{worst}/&#36;{replicas}&#96;);
console.log(correct &amp;&amp; worst === replicas ? 'KẾT LUẬN: AN TOÀN' : 'KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng');</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter ok
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter bad-migration
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter bad-app</code></pre>
<p>Even when everything is "normal":</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Broken migration:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=bad-migration (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
          !! cập nhật API khi migration CHƯA Complete
t=  25s  job: đang chạy | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: đang chạy
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Broken new app:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=bad-app (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Three things to see. One: <code>Recreate</code> drops the number of correctly answering Pods to 0 even without any bug. Two: in the broken-migration case, between two retries no Pod is running (<code>active</code> is 0), and the starter gate reads that as "finished". Three: without a readinessProbe a broken version still counts as available.</p>
<p>What about the script? The program <code>03-thu-script.mjs</code> runs <strong>your bash script</strong> with a fake <code>kubectl</code> placed first on the PATH (the list of folders searched for commands). No cluster is contacted. The fake only understands asking for the Job state with jsonpath, as in lesson 2.4.</p>
<p>Save it as <code>03-thu-script.mjs</code> in <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = process.argv[2] ?? 'chay/k8s-2-5-lab/solution';
const bin = path.resolve('tmp/fake-bin');
fs.mkdirSync(bin, { recursive: true });
// A FAKE kubectl: prints the command it receives, answers by scenario. It never talks to a cluster.
fs.writeFileSync(&#96;&#36;{bin}/kubectl&#96;, &#96;#!/usr/bin/env bash
[ "$1" = --context ] &amp;&amp; shift 4
args="$*"
case "$args" in
  *"'Complete'"*) [ "$SCENARIO" = bad-migration ] || echo True ;;
  *"'Failed'"*) [ "$SCENARIO" = bad-migration ] &amp;&amp; echo True ;;
  *)
    echo "  kubectl $args"
    if [[ "$args" == "rollout status"* &amp;&amp; "$SCENARIO" = bad-app &amp;&amp; ! -f "$FLAG" ]]; then
      touch "$FLAG"; exit 1
    fi ;;
esac
exit 0
&#96;, { mode: 0o755 });

console.log('MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ');
for (const scenario of ['ok', 'bad-migration', 'bad-app']) {
  const flag = path.resolve('tmp/fake-flag');
  fs.rmSync(flag, { force: true });
  const r = spawnSync('bash', ['-c', 'bash phat-hanh.sh kind-labflow 2&gt;&amp;1'], {
    cwd: dir, encoding: 'utf8', timeout: 10000,
    env: { ...process.env, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, SCENARIO: scenario, FLAG: flag, POLL: '0' },
  });
  console.log(&#96;&#92;n== kịch bản &#36;{scenario}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;  mã thoát: &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/03-thu-script.mjs chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ

== kịch bản ok
  kubectl apply -f .
deploy xong
  mã thoát: 0

== kịch bản bad-migration
  kubectl apply -f .
deploy xong
  mã thoát: 0

== kịch bản bad-app
  kubectl apply -f .
deploy xong
  mã thoát: 0</div>
<p>All three scenarios end with "done" and exit code 0. CI (the automation server) only looks at the exit code, so it shows green while the API is dying.</p>
<h3>6. Hints — open one level at a time</h3>
<p><strong>Level 1 — a way to think.</strong></p>
<ul><li>For each K error ask: "who will notice this, and when?" The API server, a controller, the customer, or nobody.</li><li>Decision gate: is "no longer running" the same as "succeeded"? Is "enough Ready Pods" the same as "enough <em>new</em> Pods"?</li><li>Script: which steps may run in parallel and which must wait?</li></ul>
<p><strong>Level 2 — where to look.</strong></p>
<ul><li>A Job concludes through <code>status.conditions</code> (type <code>Complete</code> or <code>Failed</code>, <code>status: "True"</code>), not through <code>status.active</code>.</li><li>A rollout is done when the controller has seen the new spec (<code>observedGeneration</code> not lower than <code>metadata.generation</code>), there are enough new Pods, no old Pods remain, and the new Pods are available.</li><li>The script needs a loop that asks for both conditions with a bounded number of tries, and an <code>if ! … rollout status …; then</code>.</li></ul>
<p><strong>Level 3 — close to the answer.</strong></p>
<ul><li>Order of questions in <code>nextAction</code>: Job Failed? Job not Complete? is the template image already <code>targetImage</code>? <code>observedGeneration</code>? <code>ProgressDeadlineExceeded</code>? enough <code>updatedReplicas</code>? is <code>replicas</code> still above <code>updatedReplicas</code>? enough <code>availableReplicas</code>?</li><li>Script skeleton: <code>set -euo pipefail</code> → array <code>K=(kubectl --context "$CTX" -n labflow-lab2)</code> → apply the Job → loop → exit 1 unless Complete → apply the API → wait for the rollout → on failure undo and exit 1.</li></ul>
<p>Tip for testing the gate alone: the drill's third argument names the folder to take <code>cong.mjs</code> from. Once the YAML in <code>myfix</code> is fixed, run it with the <em>starter</em> gate. The output below is from the authoring machine using its correct manifest folder, so the second line says <code>solution</code>; yours will say <code>myfix</code>:</p>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/myfix ok chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
cổng quyết định lấy từ starter/cong.mjs
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Good YAML cannot save a wrong gate. It says "go smoke test" when <strong>no new Pod</strong> is ready yet. The smoke test would hit the old version, pass, and check nothing.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Job Failed?</div><div class="lz-nsub">Yes → stop. No → next question.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Job Complete?</div><div class="lz-nsub">Not yet → wait-migration. Including the pause between two retries.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Has the API been updated?</div><div class="lz-nsub">Not yet → update-api.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Has the controller seen the new spec?</div><div class="lz-nsub">Not yet → wait-rollout. The status numbers still describe the old version.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Past the progress deadline?</div><div class="lz-nsub">Yes → rollback.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Enough new Pods, no old ones, all available?</div><div class="lz-nsub">Not yet → wait-rollout. Yes → smoke-test.</div></div></div></div>
<h3>7. Grading rubric (10 points)</h3>
<table><thead><tr><th>Criterion</th><th>How to check</th><th>Points</th></tr></thead><tbody><tr><td>Manifests satisfy K1–K8</td><td><code>01-cham.mjs</code> prints PASS, 0.4 points each</td><td>3.2</td></tr><tr><td>Script satisfies K9, K10</td><td><code>01-cham.mjs</code> PASS, 0.4 points each</td><td>0.8</td></tr><tr><td>Script handles three scenarios</td><td><code>03-thu-script.mjs</code>: exit codes 0, 1, 1; the broken-migration case never applies the API</td><td>1</td></tr><tr><td>Decision gate</td><td><code>02-dien-tap.mjs</code> prints <code>KẾT LUẬN: AN TOÀN</code> in all three scenarios</td><td>2</td></tr><tr><td>Evidence from your kind cluster</td><td>You saved the output of a good release, a broken one rolled back, and a colour switch</td><td>2</td></tr><tr><td>Explanation</td><td>File <code>ghi-chu.md</code> (notes): what <code>rollout undo</code> does not restore, and why the v2 migration must stay compatible with v1</td><td>1</td></tr></tbody></table>
<p>Self-grade: 8 or more passes. Below that, redo the parts that lost points.</p>
<h3>8. Check it on your kind cluster</h3>
<p>You need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> (context <code>kind-labflow</code>). Start in <code>lab-2-5</code>. <strong>Part A — a good release.</strong> Put v1 up first, then run your script:</p>
<pre><code class="language-bash">cd chay/k8s-2-5-lab/myfix
kubectl --context kind-labflow apply -f ../nen/00-namespace.yaml
kubectl --context kind-labflow -n labflow-lab2 apply -f ../nen/05-api-v1.yaml
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api
bash phat-hanh.sh kind-labflow
echo $?
kubectl --context kind-labflow -n labflow-lab2 get job,deploy,rs,cronjob
kubectl --context kind-labflow -n labflow-lab2 rollout history deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> Job <code>labflow-migrate-v2</code> completed 1/1; Deployment <code>labflow-api</code> READY 4/4; two ReplicaSets, the old one at 0; CronJob <code>labflow-expire</code> listed; history shows two revisions (v1, v2); the script prints its rollout-finished line. <strong>Done when:</strong> <code>echo $?</code> prints 0 and history has both revisions.</p></div>
<p><strong>Part B — ship a broken version.</strong> Create a v3 whose readinessProbe calls a path that does not exist: the container runs but never becomes Ready.</p>
<p>The <code>sed</code> command below changes two things: the probe path, and <code>change-cause</code> from <code>v2</code> to <code>v3-hong</code> ("hong" means broken). That way <code>rollout history</code> does not record the broken version under the same name as the good one.</p>
<pre><code class="language-bash">sed -e 's#change-cause: "v2"#change-cause: "v3-hong"#' -e 's#path: /$#path: /khong-co#' 10-api.yaml > 10-api-hong.yaml
kubectl --context kind-labflow -n labflow-lab2 apply -f 10-api-hong.yaml
kubectl --context kind-labflow -n labflow-lab2 get pods -l app=labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api --timeout=180s
echo $?
kubectl --context kind-labflow -n labflow-lab2 describe deployment labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout undo deployment/labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> exactly one new Pod with STATUS Running but READY 0/1; the four old Pods still 1/1; the new Pod's events include <code>Unhealthy</code> (the probe gets 404); after about 120 seconds without progress, <code>rollout status</code> reports the exceeded deadline and <code>echo $?</code> is not 0; <code>describe</code> shows Progressing False with reason <code>ProgressDeadlineExceeded</code>. After <code>undo</code> the 0/1 Pod disappears. <strong>Done when:</strong> you saved both the stuck Pod table and the result after rolling back.</p></div>
<p><strong>Part B, step 2 — let the script roll back by itself.</strong> In the commands above you ran <code>apply</code> and <code>undo</code> by hand, so the rollback branch in <code>phat-hanh.sh</code> has still not been tried on a cluster. The script always reads the file named <code>10-api.yaml</code>, so set the good file aside as <code>10-api.tot</code>, put the broken one under that name, then run the script. Stay in <code>myfix</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Swap in</span><span class="lz-t">Set the good file aside, put the broken one in</span><span class="lz-d"><code>10-api.yaml</code> to <code>10-api.tot</code>; <code>10-api-hong.yaml</code> becomes <code>10-api.yaml</code>.</span></div><div class="lz-step"><span class="lz-k">Run</span><span class="lz-t">The script detects and rolls back</span><span class="lz-d">The old Job is already Complete, so the script moves on to the API step, gets stuck, then runs <code>rollout undo</code>.</span></div><div class="lz-step"><span class="lz-k">Swap back</span><span class="lz-t">Restore the good file</span><span class="lz-d"><code>10-api.tot</code> back to <code>10-api.yaml</code>, even if the run did not go as expected.</span></div></div>
<pre><code class="language-bash">cp 10-api.yaml 10-api.tot &amp;&amp; cp 10-api-hong.yaml 10-api.yaml &amp;&amp; bash phat-hanh.sh kind-labflow; echo $?
kubectl --context kind-labflow -n labflow-lab2 get deployment labflow-api
mv 10-api.tot 10-api.yaml</code></pre>
<p>The final <code>mv</code> is mandatory: <code>rollout undo</code> changes only the object in the cluster, not the file on your machine. Forget it and the next script run ships the broken version again.</p>
<div class="callout warn"><p><strong>Not run on a cluster in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> after about 120 seconds <code>rollout status</code> reports the deadline was exceeded; the script prints <code>rollout hong - quay lui</code> ("rollout broken - rolling back"; this is the reference solution's line, your script may word it differently); <code>echo $?</code> prints 1; <code>get deployment</code> shows <code>labflow-api</code> READY 4/4. <strong>Done when:</strong> all three hold: the rollback line, exit code 1, the API back at 4/4.</p></div>
<p><strong>Part C — switch the web colour and trigger the CronJob.</strong> <code>port-forward</code> (tunnel a local port into the cluster) picks one Pod when it starts, so after changing the selector stop it (Ctrl+C) and start it again.</p>
<p>Right after the Job is created its Pod may still be <code>Pending</code> or <code>ContainerCreating</code>; calling <code>logs</code> at that moment returns an error although the CronJob is not broken. That is why a <code>wait</code> command sits in between: wait for the Job to complete, then read the log.</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-lab2 apply -f 20-web.yaml
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-web-green
# terminal 2: kubectl --context kind-labflow -n labflow-lab2 port-forward service/labflow-web 19930:80
curl -sI http://127.0.0.1:19930/
kubectl --context kind-labflow -n labflow-lab2 patch service labflow-web -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl --context kind-labflow -n labflow-lab2 get endpointslices -l kubernetes.io/service-name=labflow-web -o yaml
# terminal 2: Ctrl+C, then port-forward again
curl -sI http://127.0.0.1:19930/
kubectl --context kind-labflow -n labflow-lab2 create job thu-expire --from=cronjob/labflow-expire
kubectl --context kind-labflow -n labflow-lab2 wait --for=condition=complete job/thu-expire --timeout=120s
kubectl --context kind-labflow -n labflow-lab2 logs job/thu-expire</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> the <code>Server</code> line of the first curl starts with <code>nginx/1.27</code>, the second with <code>nginx/1.28</code>; the EndpointSlice holds only green Pod addresses; the log of <code>thu-expire</code> has the cancel-booking line. <strong>Done when:</strong> you switched to green and back to blue with one <code>patch</code> command.</p></div>
<p>Clean up afterwards: <code>kubectl --context kind-labflow delete namespace labflow-lab2</code>. To rerun the script after a Job has Failed, delete that Job or give it a new name: applying the same file again does not rerun it.</p>
<p><strong>Before the next sections, go back to <code>lab-2-5</code></strong> (you are inside <code>chay/k8s-2-5-lab/myfix</code>). Every <code>chay/...</code> path from here on is relative to <code>lab-2-5</code>:</p>
<pre><code class="language-bash">cd ../../..</code></pre>
<h3>9. For cuongthai.com, and when you do NOT need this</h3>
<p>cuongthai.com runs Docker Compose on one VPS and releases through a hand-run script with a fixed order and a smoke test. Compare with incidents that really happened:</p>
<table><thead><tr><th>Real incident</th><th>What this lab's mechanism stops</th><th>What it does NOT stop</th></tr></thead><tbody><tr><td>3 July 2026: two deploy processes raced, the feed returned 500 because the schema lagged behind the new image</td><td>K9: the API changes only after the migration Job completes</td><td>Two pipelines in parallel: you need a single deploy path or a lock in CI</td></tr><tr><td>18 August 2026: a wrongly built backend image restarted endlessly, the API returned 502 for about seven minutes</td><td>K3 + K4: while new Pods are not Ready, old Pods are not removed</td><td>A bug visible only on a route the probe does not call</td></tr><tr><td>2 July 2026: a stale build lacked a route and returned 404</td><td>A smoke test on green before switching the selector</td><td>A readinessProbe on <code>/</code> stays green</td></tr></tbody></table>
<p>You can try the last row with real servers. The program <code>04-smoke.mjs</code> starts two Node servers on 127.0.0.1, each playing a green version:</p>
<p>Save it as <code>04-smoke.mjs</code> in <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';

// Two REAL local servers, each playing a green build: one forgot to mount a route.
const start = (port, routes) =&gt; new Promise((resolve) =&gt; {
  const server = http.createServer((req, res) =&gt; {
    res.statusCode = routes.includes(req.url) ? 200 : 404;
    res.end();
  });
  server.listen(port, '127.0.0.1', () =&gt; resolve(server));
});
const base = ['/', '/healthz', '/api/rooms'];
const servers = [];
const guard = setTimeout(() =&gt; process.exit(1), 10000);
const status = async (port, url) =&gt;
  (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{url}&#96;, { headers: { connection: 'close' } })).status;

async function gate(name, port) {
  console.log(&#96;&#92;n&#36;{name} (cổng &#36;{port})&#96;);
  console.log(&#96;  readiness GET /           -&gt; &#36;{await status(port, '/')}&#96;);
  let failed = 0;
  for (const url of ['/healthz', '/api/rooms', '/api/bookings']) {
    const code = await status(port, url);
    if (code !== 200) failed++;
    console.log(&#96;  smoke     GET &#36;{url.padEnd(13)} -&gt; &#36;{code}&#96;);
  }
  console.log(failed ? &#96;  KHÔNG đổi selector: &#36;{failed} route hỏng, blue tiếp tục phục vụ&#96;
    : '  ĐƯỢC đổi selector sang green');
}

try {
  servers.push(await start(19920, [...base]));
  servers.push(await start(19921, [...base, '/api/bookings']));
  console.log('Thử thật trên 127.0.0.1 (không có cụm): mỗi server đóng vai một bản green');
  await gate('green dựng dở', 19920);
  await gate('green đủ route', 19921);
} finally {
  clearTimeout(guard);
  for (const s of servers) s.close();
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/04-smoke.mjs</code></pre>
<div class="out">Thử thật trên 127.0.0.1 (không có cụm): mỗi server đóng vai một bản green

green dựng dở (cổng 19920)
  readiness GET /           -&gt; 200
  smoke     GET /healthz      -&gt; 200
  smoke     GET /api/rooms    -&gt; 200
  smoke     GET /api/bookings -&gt; 404
  KHÔNG đổi selector: 1 route hỏng, blue tiếp tục phục vụ

green đủ route (cổng 19921)
  readiness GET /           -&gt; 200
  smoke     GET /healthz      -&gt; 200
  smoke     GET /api/rooms    -&gt; 200
  smoke     GET /api/bookings -&gt; 200
  ĐƯỢC đổi selector sang green</div>
<p>With one VPS and Compose, a <code>set -euo pipefail</code> script doing four things (migrate, swap, wait for ready, smoke test) is enough for a SWP391 team project or a personal site. The objects in this lab pay off when you need several replicas across machines, frequent releases and no interruption. The "decision gate" way of thinking is useful anywhere.</p>
<p><strong>The attacker's view.</strong> The account CI uses to run this script can change Deployments and Services and create Jobs. If it leaks, someone can change the image you run, steer requests to their Pods, or plant a CronJob that comes back every night. Defence: give CI only the rights it needs, in the right namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), and review any unfamiliar CronJob.</p>
<h3>🛠 Project milestone 2 — your topic gets replicas, a migration and a scheduled task</h3>
<p>Take the topic fixed in milestone 0 and the Pods of milestone 1. Submit to your repository:</p>
<ul><li><code>app.yaml</code>: a Deployment for every long-running service except the database. Web and API have 2 or more replicas, a <code>readinessProbe</code> and <code>maxUnavailable: 0</code>. Keep the four recommended labels on the Pod template.</li><li><code>jobs.yaml</code>: a migration Job whose name ends with <code>-v1</code> and at least one CronJob for recurring work.</li><li><code>docs/mile-2.md</code>: a release runbook (written procedure): the order of steps, the rollback command, and what a rollback does not restore.</li></ul>
<table><thead><tr><th>Topic</th><th>Suggested recurring task</th><th>First migration</th></tr></thead><tbody><tr><td>LabFlow</td><td>Cancel expired unconfirmed room bookings</td><td>Rooms, bookings, equipment tables</td></tr><tr><td>Clinic or court booking</td><td>Remind about tomorrow's bookings</td><td>Time slots, bookings tables</td></tr><tr><td>ShopFlow</td><td>Cancel unpaid orders</td><td>Products, orders tables</td></tr><tr><td>Mini LMS</td><td>Remind about submission deadlines</td><td>Courses, submissions tables</td></tr><tr><td>IoT</td><td>Aggregate old sensor data by day</td><td>Devices, readings tables</td></tr><tr><td>Your own</td><td>Write it in the runbook</td><td>Write it in the runbook</td></tr></tbody></table>
<p>The database stays as the milestone 1 Pod; it becomes a StatefulSet in chapter 5. The minimal example uses the sample topic ShuttleBook (badminton court booking). The <code>nginx:1.27</code> image of web and API is only a placeholder. <code>moc-2/blueprint.yaml</code> ("moc" means milestone; the same design file as in milestone 1):</p>
<pre><code class="language-yaml">project:
  name: shuttlebook
services:
  - name: shuttle-web
    role: frontend
    plannedK8sKind: Deployment
  - name: shuttle-api
    role: api
    plannedK8sKind: Deployment
  - name: shuttle-reminder
    role: worker
    plannedK8sKind: CronJob
  - name: shuttle-postgres
    role: database
    plannedK8sKind: StatefulSet
  - name: shuttle-redis
    role: cache
    plannedK8sKind: Deployment</code></pre>
<p><code>moc-2/app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-web
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-web
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: frontend
    spec:
      containers:
        - name: frontend
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-api
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-api
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-redis
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-redis
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: cache
    spec:
      containers:
        - name: cache
          image: redis:7
          ports:
            - name: main
              containerPort: 6379</code></pre>
<p><code>moc-2/jobs.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: shuttle-migrate-v1
  namespace: shuttlebook-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'tao bang courts, bookings'"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-reminder
  namespace: shuttlebook-dev
spec:
  schedule: "0 18 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 600
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: reminder
              image: busybox:1.36
              command: ["sh", "-c", "echo 'nhac lich ngay mai'"]</code></pre>
<p>No need to type a CronJob skeleton: let <code>kubectl</code> generate it, then complete it. This was really run on the authoring machine with the kubectl client, no cluster needed (<code>05-sinh-khung.mjs</code> just calls this command). Note that the skeleton has <strong>no</strong> <code>timeZone</code> or <code>concurrencyPolicy</code>, and its <code>restartPolicy</code> is <code>OnFailure</code>:</p>
<pre><code class="language-bash">kubectl create cronjob shuttle-reminder --image=busybox:1.36 --schedule="0 18 * * *" --dry-run=client -o yaml -- date</code></pre>
<div class="out">$ kubectl create cronjob shuttle-reminder --image=busybox:1.36 "--schedule=0 18 * * *" --dry-run=client -o yaml -- date
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-reminder
spec:
  jobTemplate:
    metadata:
      name: shuttle-reminder
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - command:
            - date
            image: busybox:1.36
            name: shuttle-reminder
            resources: {}
          restartPolicy: OnFailure
  schedule: 0 18 * * *
status: {}</div>
<p>The checker <code>06-moc2.mjs</code> is the runnable version for anyone without a cluster. It reads three files from one folder:</p>
<p>Save it as <code>06-moc2.mjs</code> in <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-2-5-lab/moc-2';
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean);
const [blueprint] = load('blueprint.yaml');
const docs = [...load('app.yaml'), ...load('jobs.yaml')];
let errors = 0;
const report = (name, problems) =&gt; {
  const bad = problems.filter(Boolean);
  errors += bad.length;
  console.log(bad.length ? &#96;FAIL  &#36;{name}: &#36;{bad.join('; ')}&#96; : &#96;PASS  &#36;{name}&#96;);
};
const unpinned = (spec) =&gt; spec.containers.some((c) =&gt; !c.image.includes(':') || c.image.endsWith(':latest'));
const jobRules = (job, pod) =&gt; [
  pod.restartPolicy !== 'Never' &amp;&amp; 'restartPolicy chưa là Never',
  job.backoffLimit === undefined &amp;&amp; 'thiếu backoffLimit',
  !job.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
  unpinned(pod) &amp;&amp; 'ảnh chưa ghim tag',
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 2');
for (const s of blueprint.services) {
  if (s.plannedK8sKind === 'StatefulSet') { console.log(&#96;HOÃN  &#36;{s.name}: StatefulSet, làm ở chương 5&#96;); continue; }
  const o = docs.find((d) =&gt; d.metadata.name === s.name &amp;&amp; d.kind === s.plannedK8sKind);
  if (!o) { report(s.name, [&#96;chưa có &#36;{s.plannedK8sKind}&#96;]); continue; }
  if (o.kind === 'CronJob') {
    const job = o.spec.jobTemplate.spec;
    report(&#96;&#36;{s.name} (CronJob)&#96;, [
      !o.spec.timeZone &amp;&amp; 'thiếu timeZone',
      !['Forbid', 'Replace'].includes(o.spec.concurrencyPolicy) &amp;&amp; 'cho chồng lượt',
      ...jobRules(job, job.template.spec),
    ]);
    continue;
  }
  const labels = o.spec.template.metadata.labels ?? {};
  const serves = ['frontend', 'api'].includes(s.role);
  report(&#96;&#36;{s.name} (Deployment, &#36;{o.spec.replicas} bản)&#96;, [
    !Object.entries(o.spec.selector.matchLabels).every(([k, v]) =&gt; labels[k] === v) &amp;&amp; 'selector không khớp nhãn',
    ['name', 'instance', 'part-of', 'component'].some((k) =&gt; !labels[&#96;app.kubernetes.io/&#36;{k}&#96;]) &amp;&amp; 'thiếu nhãn khuyên dùng',
    unpinned(o.spec.template.spec) &amp;&amp; 'ảnh chưa ghim tag',
    serves &amp;&amp; o.spec.replicas &lt; 2 &amp;&amp; 'cần ít nhất 2 bản',
    serves &amp;&amp; !o.spec.template.spec.containers[0].readinessProbe &amp;&amp; 'thiếu readinessProbe',
    serves &amp;&amp; o.spec.strategy?.rollingUpdate?.maxUnavailable !== 0 &amp;&amp; 'maxUnavailable chưa là 0',
  ]);
}
const migrate = docs.find((d) =&gt; d.kind === 'Job');
report(&#96;migration &#36;{migrate?.metadata.name ?? '(chưa có)'}&#96;, migrate ? [
  !/-v&#92;d+$/.test(migrate.metadata.name) &amp;&amp; 'tên Job chưa mang số phiên bản',
  ...jobRules(migrate.spec, migrate.spec.template.spec),
] : ['thiếu Job migration']);
console.log(errors ? &#96;Mốc 2 CHƯA đạt: &#36;{errors} lỗi&#96; : 'Mốc 2 ĐẠT phần kiểm tĩnh');</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/06-moc2.mjs chay/k8s-2-5-lab/moc-2
node chay/k8s-2-5-lab/06-moc2.mjs my-milestone-2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 2
PASS  shuttle-web (Deployment, 2 bản)
PASS  shuttle-api (Deployment, 2 bản)
PASS  shuttle-reminder (CronJob)
HOÃN  shuttle-postgres: StatefulSet, làm ở chương 5
PASS  shuttle-redis (Deployment, 1 bản)
PASS  migration shuttle-migrate-v1
Mốc 2 ĐẠT phần kiểm tĩnh</div>
<p>The second command is for your folder (holding <code>blueprint.yaml</code>, <code>app.yaml</code>, <code>jobs.yaml</code>). On the cluster, with the ShuttleBook example:</p>
<p><strong>Why delete the old Pods:</strong> a Deployment does not replace the bare Pods from milestone 1; the bare Pods keep running alongside it, so delete the bare Pods of the services you moved to Deployments (by the names in your own topic) and keep the database Pod. For ShuttleBook that is the <code>delete pod</code> line below. The last line takes you back to <code>lab-2-5</code>.</p>
<pre><code class="language-bash">cd chay/k8s-2-5-lab/moc-2
kubectl --context kind-labflow create namespace shuttlebook-dev
kubectl --context kind-labflow -n shuttlebook-dev delete pod shuttle-web shuttle-api shuttle-redis --ignore-not-found
kubectl --context kind-labflow -n shuttlebook-dev apply -f jobs.yaml
kubectl --context kind-labflow -n shuttlebook-dev wait --for=condition=complete job/shuttle-migrate-v1 --timeout=120s
kubectl --context kind-labflow -n shuttlebook-dev apply -f app.yaml
kubectl --context kind-labflow -n shuttlebook-dev get deploy,pods,job,cronjob
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> if the namespace remains from milestone 1, the create command says it already exists (safe to ignore); the migration Job completes; <code>shuttle-web</code> and <code>shuttle-api</code> READY 2/2, <code>shuttle-redis</code> 1/1; the CronJob is listed. <strong>Done when:</strong> the checker says passed for your folder, and deleting one API Pod makes a differently named Pod appear. The <code>wait</code> command here is only fine for manual tries; in a release script check <code>Failed</code> too, as in K9.</p></div>
<h3>🚀 Extra challenges</h3>
<ul><li>After <code>rollback</code> the template image differs from <code>targetImage</code>, so the reference function would return <code>update-api</code> if called again: a loop that redeploys the broken version. Design how the pipeline remembers that this version failed.</li><li>The gate compares <em>images</em>. What if the new version only changes an environment variable? Propose another comparison.</li><li>Add a <code>hang-migration</code> scenario to the drill and show how <code>activeDeadlineSeconds</code> saves you.</li><li>Turn the web blue-green into a canary (a small share tries the new version first) using replica counts, and compute the expected share of requests.</li></ul>
<h3>How companies do it</h3>
<p>Manifests and release scripts live in Git and are reviewed like code. Releases run from CI or GitOps (the cluster syncs itself from Git, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>); nobody types <code>apply</code> against production, and developers usually have read-only access there. Only one pipeline per environment runs at a time. Migrations follow "expand first, contract later" so old and new versions coexist. Helm and Argo CD offer hooks (steps run before or after) instead of hand-written loops. A "stuck rollout" runbook says who may roll back.</p>
<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "How do you deploy without downtime on Kubernetes?"</strong> Sample: "A Deployment with RollingUpdate, <code>maxUnavailable: 0</code>, a readinessProbe, and an app that shuts down cleanly on SIGTERM (the polite stop signal)." Follow-up: why the probe? Without it a started container counts as Ready. Common mistake: just saying "Kubernetes handles it".</p>
<p><strong>1–2 years — "If a rollout is stuck, does Kubernetes roll back by itself?"</strong> Sample: "No. After <code>progressDeadlineSeconds</code> it only records ProgressDeadlineExceeded; the pipeline or a person runs <code>rollout undo</code> or reverts in Git." Follow-up: why is the job not over after undo? The file in Git still names the broken version. Common mistake: believing undo also restores ConfigMaps and data.</p>
<p><strong>1–2 years — "Where do you run migrations?"</strong> Sample: "A separate Job per version; the pipeline waits for Complete or Failed before changing the Deployment; the migration is idempotent (safe to run again)." Follow-up: why not an initContainer? It runs every time a Pod is created. Common mistake: trusting that a Job always runs exactly once.</p>
<p><strong>3+ years — "How do you know a rollout is really finished?"</strong> Sample: "The controller has observed the new generation, there are enough new Pods, no old ones, and they are available; then still smoke test and watch the error rate." Follow-up: why <code>observedGeneration</code>? Right after apply, status still holds the old version's numbers. Common mistake: comparing <code>readyReplicas</code> with <code>replicas</code> and calling it done.</p>
<h3>✅ Reference solution (read only after trying)</h3>
<p>There are many correct answers; this is one. <code>solution/10-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v2"
spec:
  replicas: 4
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
        version: v2
    spec:
      containers:
        - name: api
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p><code>solution/20-web.yaml</code> differs from the starter by one line, <code>slot: blue</code> in the Service selector:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-blue
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-web
        slot: blue
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-green
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: green
  template:
    metadata:
      labels:
        app: labflow-web
        slot: green
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab2
spec:
  selector:
    app: labflow-web
    slot: blue
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>solution/30-migrate.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-v2
  namespace: labflow-lab2
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'them cot booking.note'; sleep 5; echo xong"]</code></pre>
<p><code>solution/40-cleanup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-expire
  namespace: labflow-lab2
spec:
  schedule: "30 2 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 900
      template:
        spec:
          restartPolicy: Never
          automountServiceAccountToken: false
          containers:
            - name: expire
              image: busybox:1.36
              command: ["sh", "-c", "echo 'huy dat phong qua han chua xac nhan'"]</code></pre>
<p><code>solution/phat-hanh.sh</code> (the <code>POLL</code> variable only spares the test program from waiting; normally it is 5 seconds). The script deliberately does not apply <code>20-web.yaml</code>, because switching colour is a separate decision after the smoke test:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Usage: bash phat-hanh.sh &lt;context&gt;
set -euo pipefail
CTX=&#36;{1:?thieu ten context, vi du kind-labflow}
K=(kubectl --context "$CTX" -n labflow-lab2)
JOB=labflow-migrate-v2

cond() { "&#36;{K[@]}" get job "$JOB" -o jsonpath="{.status.conditions[?(@.type=='$1')].status}"; }

"&#36;{K[@]}" apply -f 30-migrate.yaml
state=timeout
for _ in $(seq 1 70); do
  if [ "$(cond Complete)" = "True" ]; then state=ok; break; fi
  if [ "$(cond Failed)" = "True" ]; then state=failed; break; fi
  sleep "&#36;{POLL:-5}"
done
if [ "$state" != "ok" ]; then
  echo "migration: $state - DUNG, API cu van chay" &gt;&amp;2
  exit 1
fi

"&#36;{K[@]}" apply -f 10-api.yaml
if ! "&#36;{K[@]}" rollout status deployment/labflow-api --timeout=180s; then
  echo "rollout hong - quay lui" &gt;&amp;2
  "&#36;{K[@]}" rollout undo deployment/labflow-api
  "&#36;{K[@]}" rollout status deployment/labflow-api --timeout=180s
  exit 1
fi
"&#36;{K[@]}" apply -f 40-cleanup.yaml
echo "rollout xong - chay smoke-test"</code></pre>
<p><code>solution/cong.mjs</code>:</p>
<pre><code class="language-javascript">// What should the release pipeline do NOW?
const cond = (obj, type) =&gt; obj.status.conditions?.find((c) =&gt; c.type === type);

export function nextAction({ job, deploy, targetImage }) {
  if (cond(job, 'Failed')?.status === 'True') return 'stop';
  if (cond(job, 'Complete')?.status !== 'True') return 'wait-migration';
  if (deploy.spec.template.spec.containers[0].image !== targetImage) return 'update-api';

  // same order of questions as "kubectl rollout status"
  const s = deploy.status;
  if ((s.observedGeneration ?? 0) &lt; deploy.metadata.generation) return 'wait-rollout';
  if (cond(deploy, 'Progressing')?.reason === 'ProgressDeadlineExceeded') return 'rollback';
  const updated = s.updatedReplicas ?? 0;
  if (updated &lt; deploy.spec.replicas) return 'wait-rollout';
  if ((s.replicas ?? 0) &gt; updated) return 'wait-rollout';
  if ((s.availableReplicas ?? 0) &lt; updated) return 'wait-rollout';
  return 'smoke-test';
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4
Thư mục chấm: chay/k8s-2-5-lab/solution
  đọc được Deployment/labflow-api
  đọc được Deployment/labflow-web-blue
  đọc được Deployment/labflow-web-green
  đọc được Service/labflow-web
  đọc được Job/labflow-migrate-v2
  đọc được CronJob/labflow-expire
PASS  K1 selector của API giữ như v1 và khớp nhãn khuôn Pod
PASS  K2 mọi ảnh ghim tag
PASS  K3 thay dần, không thiếu Pod nào
PASS  K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ
PASS  K5 Service web chỉ trỏ MỘT màu
PASS  K6 Job migration có giới hạn thử lại và hạn tổng
PASS  K7 tên Job mang số phiên bản
PASS  K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ
PASS  K9 script: migration xong (hoặc hỏng) rồi mới tới API
PASS  K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace
Kết quả: 10/10 kiểm tra đạt</div>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution ok
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution bad-app
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution bad-migration</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: wait-rollout
t=  65s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=bad-app (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: wait-rollout
t= 150s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: rollback
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=bad-migration (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t= 150s  job: Failed    | Pod trả lời ĐÚNG: 4/4 | cổng: stop
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Failed
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<p>Compared with the starter: correctly answering Pods never drop below 4. With a broken app the gate waits until the deadline and then rolls back. With a broken migration the Job concludes Failed only after four attempts, and the API is never touched.</p>
<pre><code class="language-bash">node chay/k8s-2-5-lab/03-thu-script.mjs chay/k8s-2-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ

== kịch bản ok
  kubectl apply -f 30-migrate.yaml
  kubectl apply -f 10-api.yaml
  kubectl rollout status deployment/labflow-api --timeout=180s
  kubectl apply -f 40-cleanup.yaml
rollout xong - chay smoke-test
  mã thoát: 0

== kịch bản bad-migration
  kubectl apply -f 30-migrate.yaml
migration: failed - DUNG, API cu van chay
  mã thoát: 1

== kịch bản bad-app
  kubectl apply -f 30-migrate.yaml
  kubectl apply -f 10-api.yaml
  kubectl rollout status deployment/labflow-api --timeout=180s
rollout hong - quay lui
  kubectl rollout undo deployment/labflow-api
  kubectl rollout status deployment/labflow-api --timeout=180s
  mã thoát: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a green grader means a safe release.</strong> The grader only reads text and the drill only simulates. Neither knows whether the image can be pulled, whether the cluster has room for the surge Pod, or whether the migration locks a table too long. Avoid it: run all of section 8 on kind, and at work rehearse on staging (the practice environment) before production.</p></div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Grade <code>myfix</code>, fix K1 to K5, grade again.</li><li>Fix K6 to K10 and <code>cong.mjs</code>.</li><li>Predict first: remove the <code>readinessProbe</code> from <code>myfix/10-api.yaml</code> and drill <code>bad-app</code>; how low do correctly answering Pods go? Run it to compare, then restore the probe.</li><li>Change <code>backoffLimit</code> to 1 and drill <code>bad-migration</code>: how many seconds earlier does the gate say <code>stop</code>?</li><li>Run <code>03-thu-script.mjs</code> against <code>myfix</code>.</li></ol><p><strong>Done when:</strong> <code>01-cham.mjs</code> reports 10/10 checks passed, all three drills print <code>KẾT LUẬN: AN TOÀN</code>, and the script tester shows exit codes 0, 1, 1.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Release gate</span><span class="v">A check that decides whether the next step is allowed.</span></div><div class="kv"><span class="k">Rollout</span><span class="v">Replacing old Pods with Pods from the new template.</span></div><div class="kv"><span class="k">observedGeneration</span><span class="v">The latest spec the controller has processed.</span></div><div class="kv"><span class="k">Smoke test</span><span class="v">Calling a few core paths to catch obvious breakage.</span></div><div class="kv"><span class="k">Idempotent</span><span class="v">Running again does not change the result; required of Job migrations.</span></div><div class="kv"><span class="k">Rollback</span><span class="v">Return the Pod template to an earlier revision; data is not touched.</span></div><div class="kv"><span class="k">Fake kubectl</span><span class="v">A stand-in command to test scripts without a cluster.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Kubernetes does not know that the migration comes before the API; your script or release tool keeps that order.</li><li>A Job is finished only with a Complete or Failed condition; "no running Pod" says nothing.</li><li>A rollout is really done when the controller has seen the new spec, new Pods are all available and old Pods are gone.</li><li><code>maxUnavailable: 0</code> means something only when the readinessProbe checks what the app truly needs.</li><li>Kubernetes does not roll back by itself; the failure branch must be written and rehearsed.</li><li>Milestone 2: your topic now has Deployments, a migration Job and a CronJob. Chapter 3 gives them addresses to call each other.</li></ul>
<p>Next: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-6-quiz">2.6 — Chapter 2 quiz</a>, then <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 — Service types</a>. Full roadmap: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Deployments</span><span class="lc-sub">Rolling updates, rollbacks, immutable selector, progress deadline.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jobs</span><span class="lc-sub">backoffLimit, activeDeadlineSeconds, Complete and Failed conditions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">timeZone, concurrencyPolicy, startingDeadlineSeconds.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl reference</span><span class="lc-sub">Syntax of rollout, wait, patch, create job.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.5 · 🧪 Lab chương 2 + 🛠 Mốc dự án 2</span>
<h2>Tự tay dựng một lượt phát hành LabFlow v2 biết dừng đúng lúc</h2>
<p class="lead">Bạn nhận một bộ phát hành viết ẩu: nó chạy migration (đổi cấu trúc cơ sở dữ liệu) và đổi API cùng một lúc, rồi in "deploy xong" dù chuyện gì xảy ra. Bạn sửa cho bộ chấm đạt 10/10, viết cổng quyết định, diễn tập ba tình huống, rồi làm Mốc dự án 2.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-10-3-api-migration">Docker 10.3 — API, worker, và migration</a> và <a href="/courses/github-actions/learn?lessonSlug=ga-9-3-rollback">GitHub Actions 9.3 — Rollback</a>: migration là một bước riêng, chạy trước app mới; nhánh quay lui mà không bao giờ thử thì thường là nhánh đang hỏng. Lab này không giảng lại, mà bắt bạn làm hai việc đó bằng đối tượng Kubernetes và thử cả nhánh hỏng.</p></div>
<p>Lab ghép đủ bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1 Deployment và ReplicaSet</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2 Cập nhật dần và quay lui</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">2.3 Blue-green và canary</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">2.4 Job và CronJob</a>. Quên chỗ nào thì mở đúng bài đó rồi quay lại.</p>
<h3>1. Bối cảnh — tối mai phát hành LabFlow v2</h3>
<p>Tình huống giả định: bạn đang thực tập (OJT). Nhóm sắp phát hành bản v2 của LabFlow (app đặt phòng lab). Bản này thêm cột ghi chú vào bảng đặt phòng, nên có migration. Người viết bộ manifest (tệp khai báo) đã chuyển sang việc khác. Bạn nhận lại thư mục và được dặn: "đêm phát hành, khách không được thấy lỗi".</p>
<p>Liên tưởng đời thường: quán đổi thực đơn. Phải <strong>sắp lại kho trước</strong> (migration), kho xong mới <strong>cho tổ bếp mới vào từng tổ một</strong> (rolling update — cập nhật dần), tổ mới nấu hỏng thì <strong>gọi tổ cũ về</strong> (rollback — quay lui). Quầy trang trí mới dựng sẵn bên cạnh, nếm thử xong mới đổi biển chỉ đường (blue-green — hai bản song song). Việc dọn đồ quá hạn thì dán lịch lên tường (CronJob — việc theo lịch).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Chấm bộ khởi đầu</span><span class="lz-d">Chạy bộ chấm, thấy 0/10 và đọc từng lỗi.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Sửa manifest và script</span><span class="lz-d">Mỗi lần sửa một lỗi, chấm lại.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Viết cổng quyết định</span><span class="lz-d">Một hàm trả lời: lúc này chờ, đi tiếp, dừng hay quay lui?</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Diễn tập ba tình huống</span><span class="lz-d">Bình thường, app hỏng, migration hỏng.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Kiểm trên cụm kind</span><span class="lz-d">Phát hành thật, phá thật, quay lui thật.</span></div><div class="lz-step"><span class="lz-k">Trạm 6</span><span class="lz-t">Mốc dự án 2</span><span class="lz-d">Làm lại cho đề tài của bạn.</span></div></div>
<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Một lượt phát hành đi qua nhiều "người". Khi nó kẹt, hãy hỏi trước: ai đang giữ việc này?</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Script phát hành (máy bạn hoặc CI)</span><span class="lz-v">Giữ THỨ TỰ: migration, rồi API, rồi smoke-test (gọi thử vài đường dẫn quan trọng). Cụm không tự biết thứ tự này.</span></div><div class="lz-layer"><span class="lz-k">kube-apiserver + etcd</span><span class="lz-v">Nhận manifest, từ chối thay đổi không hợp lệ (như sửa selector), lưu trạng thái.</span></div><div class="lz-layer"><span class="lz-k">Job controller, CronJob controller</span><span class="lz-v">Tạo Pod chạy migration, thử lại, kết luận Complete (xong) hoặc Failed (hỏng); đúc Job theo lịch.</span></div><div class="lz-layer"><span class="lz-k">Deployment + ReplicaSet controller</span><span class="lz-v">Thay Pod theo maxSurge/maxUnavailable, ghi điều kiện Progressing.</span></div><div class="lz-layer"><span class="lz-k">kube-scheduler</span><span class="lz-v">Chọn node cho Pod mới. Hết chỗ thì Pod Pending và rollout đứng lại.</span></div><div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Kéo ảnh, chạy container, chạy readinessProbe (phép thăm dò sẵn sàng).</span></div><div class="lz-layer"><span class="lz-k">Service + kube-proxy</span><span class="lz-v">Đưa request tới Pod Ready khớp selector (bộ lọc nhãn). CoreDNS chỉ phân giải tên Service.</span></div></div>
<h3>3. Đề bài — yêu cầu đánh số</h3>
<p>Mọi đối tượng nằm trong namespace (không gian tên) riêng <code>labflow-lab2</code>, để không đụng thứ bạn đã tạo ở các bài trước. Ảnh <code>nginx</code> và <code>busybox</code> chỉ đóng vai app và lệnh migration. Giữ nguyên tên tệp.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody><tr><td>K1</td><td>Selector của API v2 giữ <strong>y như v1</strong> (trường này bất biến) và nhãn khuôn Pod chứa đủ selector</td><td>2.1</td></tr><tr><td>K2</td><td>Mọi ảnh ghim tag cụ thể, không <code>latest</code></td><td>2.2</td></tr><tr><td>K3</td><td>API thay dần: <code>maxUnavailable: 0</code>, <code>maxSurge: 1</code> trở lên</td><td>2.2</td></tr><tr><td>K4</td><td>API có <code>readinessProbe</code>, <code>minReadySeconds</code> lớn hơn 0, <code>progressDeadlineSeconds</code> lớn hơn nó</td><td>2.2</td></tr><tr><td>K5</td><td>Service <code>labflow-web</code> chỉ chọn một màu, bắt đầu từ <code>blue</code></td><td>2.3</td></tr><tr><td>K6</td><td>Job migration: <code>restartPolicy: Never</code>, ghi rõ <code>backoffLimit</code>, có <code>activeDeadlineSeconds</code></td><td>2.4</td></tr><tr><td>K7</td><td>Tên Job kết thúc bằng <code>-v2</code> (đúng chữ ghi ở change-cause của API)</td><td>2.4</td></tr><tr><td>K8</td><td>CronJob có <code>timeZone</code>, không cho chồng lượt, có <code>startingDeadlineSeconds</code></td><td>2.4</td></tr><tr><td>K9</td><td>Script bỏ <code>apply -f .</code>; chỉ <code>apply -f 10-api.yaml</code> sau khi đã kiểm cả <code>Complete</code> lẫn <code>Failed</code></td><td>2.4</td></tr><tr><td>K10</td><td>Script chờ <code>rollout status --timeout=…</code>, hỏng thì <code>rollout undo</code>; lệnh nào cũng có <code>--context</code> và <code>-n</code></td><td>2.2</td></tr></tbody></table>
<p><strong>Phần viết mã.</strong> Trong <code>cong.mjs</code>, hàm <code>nextAction</code> nhận trạng thái của Job và Deployment (cùng hình dạng trường với đối tượng thật, đã rút gọn) và trả về đúng một trong sáu chữ:</p>
<table><thead><tr><th>Trả về</th><th>Nghĩa</th></tr></thead><tbody><tr><td><code>wait-migration</code></td><td>Job chưa kết luận, chờ</td></tr><tr><td><code>stop</code></td><td>Job Failed, dừng, API cũ giữ nguyên</td></tr><tr><td><code>update-api</code></td><td>Job Complete, được phép đổi API</td></tr><tr><td><code>wait-rollout</code></td><td>Đang thay Pod, chờ</td></tr><tr><td><code>rollback</code></td><td>Rollout quá hạn tiến độ, quay lui</td></tr><tr><td><code>smoke-test</code></td><td>Rollout đã xong thật, đi gọi thử</td></tr></tbody></table>
<h3>4. Mã khởi đầu — chép về máy rồi chạy</h3>
<p>Phần này không cần cụm. Cần Node 22.18 trở lên và gói <code>js-yaml</code>. Trên Windows, gõ trong WSL (Linux chạy trong Windows) hoặc Git Bash; riêng chương trình thử script ở mục 5 cần macOS, Linux hoặc WSL.</p>
<pre><code class="language-bash">mkdir -p lab-2-5/chay/k8s-2-5-lab/{nen,starter,solution,moc-2} lab-2-5/tmp
cd lab-2-5
npm init -y
npm install js-yaml@4</code></pre>
<p>Hai tệp "nền" đã đúng sẵn: namespace và bản v1 đang chạy. Lưu vào <code>chay/k8s-2-5-lab/nen/</code>.</p>
<p><code>nen/00-namespace.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: labflow-lab2</code></pre>
<p><code>nen/05-api-v1.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v1"
spec:
  replicas: 4
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p>Sáu tệp dưới đây lưu vào <code>starter/</code>. Chúng có lỗi: đừng sửa vội, chạy bộ chấm trước.</p>
<p><code>starter/10-api.yaml</code> (bản v2 định phát hành):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v2"
spec:
  replicas: 4
  strategy:
    type: Recreate
  selector:
    matchLabels:
      app: labflow-api
      version: v2
  template:
    metadata:
      labels:
        app: labflow-api
        version: v2
    spec:
      containers:
        - name: api
          image: nginx:latest
          ports:
            - name: http
              containerPort: 80</code></pre>
<p><code>starter/20-web.yaml</code> (web hai màu và Service):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-blue
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-web
        slot: blue
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-green
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: green
  template:
    metadata:
      labels:
        app: labflow-web
        slot: green
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab2
spec:
  selector:
    app: labflow-web
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>starter/30-migrate.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate
  namespace: labflow-lab2
spec:
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'them cot booking.note'; sleep 5; echo xong"]</code></pre>
<p><code>starter/40-cleanup.yaml</code> (huỷ đặt phòng quá hạn chưa xác nhận):</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-expire
  namespace: labflow-lab2
spec:
  schedule: "30 2 * * *"
  jobTemplate:
    spec:
      template:
        spec:
          restartPolicy: OnFailure
          containers:
            - name: expire
              image: busybox:1.36
              command: ["sh", "-c", "echo 'huy dat phong qua han chua xac nhan'"]</code></pre>
<p><code>starter/phat-hanh.sh</code> — đừng chạy nó lên cụm:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cách chạy: bash phat-hanh.sh
kubectl apply -f .
echo "deploy xong"</code></pre>
<p><code>starter/cong.mjs</code>:</p>
<pre><code class="language-javascript">// Pipeline phát hành nên làm gì NGAY LÚC NÀY?
export function nextAction({ job, deploy, targetImage }) {
  if (job.status.active &gt; 0) return 'wait-migration';
  if (deploy.spec.template.spec.containers[0].image !== targetImage) return 'update-api';
  if (deploy.status.readyReplicas === deploy.spec.replicas) return 'smoke-test';
  return 'wait-rollout';
}</code></pre>
<p>Bộ chấm <code>01-cham.mjs</code> (lưu ngay trong <code>chay/k8s-2-5-lab/</code>). Nó chỉ đọc tệp và soi chữ trong script, không phải Kubernetes:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const root = 'chay/k8s-2-5-lab';
const dir = process.argv[2] ?? &#96;&#36;{root}/starter&#96;;
const load = (p) =&gt; yaml.loadAll(fs.readFileSync(p, 'utf8')).filter(Boolean);
const files = ['10-api.yaml', '20-web.yaml', '30-migrate.yaml', '40-cleanup.yaml'];
const docs = files.flatMap((f) =&gt; load(&#96;&#36;{dir}/&#36;{f}&#96;));
const [v1] = load(&#96;&#36;{root}/nen/05-api-v1.yaml&#96;);
const find = (kind, name) =&gt; docs.find((d) =&gt; d.kind === kind &amp;&amp; (!name || d.metadata.name === name));
const api = find('Deployment', 'labflow-api');
const deployments = docs.filter((d) =&gt; d.kind === 'Deployment');
const job = find('Job');
const cron = find('CronJob');
const svc = find('Service', 'labflow-web');
const matches = (selector, labels = {}) =&gt; Object.entries(selector).every(([k, v]) =&gt; labels[k] === v);
const containers = [...deployments.map((d) =&gt; d.spec.template), job.spec.template,
  cron.spec.jobTemplate.spec.template].flatMap((t) =&gt; t.spec.containers);

const checks = [];
const check = (title, errors) =&gt; checks.push([title, errors.filter(Boolean)]);

check('K1 selector của API giữ như v1 và khớp nhãn khuôn Pod', [
  JSON.stringify(api.spec.selector) !== JSON.stringify(v1.spec.selector)
    &amp;&amp; &#96;selector khác v1 &#36;{JSON.stringify(v1.spec.selector.matchLabels)} =&gt; field is immutable&#96;,
  ...deployments.filter((d) =&gt; !matches(d.spec.selector.matchLabels, d.spec.template.metadata.labels))
    .map((d) =&gt; &#96;&#36;{d.metadata.name}: khuôn Pod thiếu nhãn của selector&#96;),
]);
check('K2 mọi ảnh ghim tag', containers
  .filter((c) =&gt; !c.image.includes(':') || c.image.endsWith(':latest'))
  .map((c) =&gt; &#96;&#36;{c.name}: &#36;{c.image}&#96;));
const ru = api.spec.strategy?.rollingUpdate;
check('K3 thay dần, không thiếu Pod nào', [
  (api.spec.strategy?.type === 'Recreate') &amp;&amp; 'strategy Recreate: có khoảng chết',
  !(ru?.maxUnavailable === 0 &amp;&amp; ru?.maxSurge &gt;= 1) &amp;&amp; 'cần maxUnavailable: 0 và maxSurge: 1 trở lên',
]);
const minReady = api.spec.minReadySeconds ?? 0;
check('K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ', [
  !api.spec.template.spec.containers[0].readinessProbe &amp;&amp; 'thiếu readinessProbe',
  minReady &lt;= 0 &amp;&amp; 'minReadySeconds đang là 0',
  !(api.spec.progressDeadlineSeconds &gt; minReady) &amp;&amp; 'chưa đặt progressDeadlineSeconds',
]);
const slots = deployments.filter((d) =&gt; d.metadata.name.startsWith('labflow-web-'));
const selected = slots.filter((d) =&gt; matches(svc.spec.selector, d.spec.template.metadata.labels));
check('K5 Service web chỉ trỏ MỘT màu', [
  selected.length !== 1 &amp;&amp; &#96;đang chọn: &#36;{selected.map((d) =&gt; d.metadata.name).join(' + ') || 'không ai'}&#96;,
]);
check('K6 Job migration có giới hạn thử lại và hạn tổng', [
  job.spec.template.spec.restartPolicy !== 'Never' &amp;&amp; 'restartPolicy nên là Never để giữ log',
  job.spec.backoffLimit === undefined &amp;&amp; 'chưa ghi backoffLimit (mặc định 6)',
  !job.spec.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds: treo là treo mãi',
]);
const version = api.metadata.annotations?.['kubernetes.io/change-cause'];
check('K7 tên Job mang số phiên bản', [
  !job.metadata.name.endsWith(&#96;-&#36;{version}&#96;) &amp;&amp; &#96;&#36;{job.metadata.name} không kết thúc bằng -&#36;{version}&#96;,
]);
check('K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ', [
  !cron.spec.timeZone &amp;&amp; 'thiếu timeZone',
  !['Forbid', 'Replace'].includes(cron.spec.concurrencyPolicy) &amp;&amp; 'concurrencyPolicy đang cho chồng lượt',
  !cron.spec.startingDeadlineSeconds &amp;&amp; 'thiếu startingDeadlineSeconds',
]);

const sh = fs.readFileSync(&#96;&#36;{dir}/phat-hanh.sh&#96;, 'utf8').split('&#92;n').filter((l) =&gt; !l.trim().startsWith('#'));
const at = (re) =&gt; sh.findIndex((l) =&gt; re.test(l));
const applyApi = at(/apply -f 10-api&#92;.yaml/);
const before = sh.slice(0, Math.max(applyApi, 0)).join('&#92;n');
const after = applyApi &lt; 0 ? '' : sh.slice(applyApi).join('&#92;n');
check('K9 script: migration xong (hoặc hỏng) rồi mới tới API', [
  sh.some((l) =&gt; /apply -f &#92;.(&#92;s|$)/.test(l)) &amp;&amp; 'apply -f . : Job và API chạy cùng lúc',
  applyApi &lt; 0 &amp;&amp; 'không có bước apply riêng cho 10-api.yaml',
  !(/Complete/.test(before) &amp;&amp; /Failed/.test(before)) &amp;&amp; 'trước đó chưa kiểm cả Complete lẫn Failed',
]);
check('K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace', [
  !/rollout status .*--timeout=/.test(after) &amp;&amp; 'thiếu rollout status --timeout',
  !/rollout undo/.test(after) &amp;&amp; 'thiếu rollout undo',
  ...sh.filter((l) =&gt; /&#92;bkubectl /.test(l) &amp;&amp; !(l.includes('--context ') &amp;&amp; / -n /.test(l)))
    .map((l) =&gt; &#96;thiếu --context/-n: &#36;{l.trim()}&#96;),
]);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4');
console.log(&#96;Thư mục chấm: &#36;{dir}&#96;);
for (const d of docs) console.log(&#96;  đọc được &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
let pass = 0;
for (const [title, errors] of checks) {
  if (!errors.length) pass++;
  console.log(&#96;&#36;{errors.length ? 'FAIL' : 'PASS'}  &#36;{title}&#96;);
  for (const e of errors) console.log(&#96;        - &#36;{e}&#96;);
}
console.log(&#96;Kết quả: &#36;{pass}/&#36;{checks.length} kiểm tra đạt&#96;);</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4
Thư mục chấm: chay/k8s-2-5-lab/starter
  đọc được Deployment/labflow-api
  đọc được Deployment/labflow-web-blue
  đọc được Deployment/labflow-web-green
  đọc được Service/labflow-web
  đọc được Job/labflow-migrate
  đọc được CronJob/labflow-expire
FAIL  K1 selector của API giữ như v1 và khớp nhãn khuôn Pod
        - selector khác v1 {"app":"labflow-api"} =&gt; field is immutable
FAIL  K2 mọi ảnh ghim tag
        - api: nginx:latest
FAIL  K3 thay dần, không thiếu Pod nào
        - strategy Recreate: có khoảng chết
        - cần maxUnavailable: 0 và maxSurge: 1 trở lên
FAIL  K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ
        - thiếu readinessProbe
        - minReadySeconds đang là 0
        - chưa đặt progressDeadlineSeconds
FAIL  K5 Service web chỉ trỏ MỘT màu
        - đang chọn: labflow-web-blue + labflow-web-green
FAIL  K6 Job migration có giới hạn thử lại và hạn tổng
        - chưa ghi backoffLimit (mặc định 6)
        - thiếu activeDeadlineSeconds: treo là treo mãi
FAIL  K7 tên Job mang số phiên bản
        - labflow-migrate không kết thúc bằng -v2
FAIL  K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ
        - thiếu timeZone
        - concurrencyPolicy đang cho chồng lượt
        - thiếu startingDeadlineSeconds
FAIL  K9 script: migration xong (hoặc hỏng) rồi mới tới API
        - apply -f . : Job và API chạy cùng lúc
        - không có bước apply riêng cho 10-api.yaml
        - trước đó chưa kiểm cả Complete lẫn Failed
FAIL  K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace
        - thiếu rollout status --timeout
        - thiếu rollout undo
        - thiếu --context/-n: kubectl apply -f .
Kết quả: 0/10 kiểm tra đạt</div>
<p>Sau đó tạo bản làm việc riêng và sửa trong đó:</p>
<pre><code class="language-bash">cp -r chay/k8s-2-5-lab/starter chay/k8s-2-5-lab/myfix
node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/myfix</code></pre>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thêm nhãn version vào selector "cho rõ".</strong> Bản khởi đầu làm đúng thế. <code>spec.selector</code> của Deployment không sửa được: API server sẽ từ chối với lỗi <code>field is immutable</code>. Cách tránh: selector chỉ giữ nhãn không bao giờ đổi; nhãn <code>version</code> đặt ở khuôn Pod là đủ.</p></div>
<h3>5. Diễn tập: thấy hậu quả trước khi chạm cụm</h3>
<p>Chương trình <code>02-dien-tap.mjs</code> đọc chính tệp YAML của bạn, mô phỏng Job và Deployment từng bước 5 giây, và <strong>gọi hàm <code>nextAction</code> của bạn</strong> ở mỗi bước như một pipeline (dây chuyền tự động).</p>
<p>Nó giữ đúng các quy tắc: Job hỏng khi số Pod hỏng lớn hơn <code>backoffLimit</code>, độ trễ thử lại 10, 20, 40 giây; trần và sàn của <code>maxSurge</code>/<code>maxUnavailable</code>; không có probe thì container vừa chạy đã được tính Ready; quá <code>progressDeadlineSeconds</code> không tiến triển thì báo <code>ProgressDeadlineExceeded</code>. Nó bỏ qua: lập lịch, kéo ảnh, mạng, Pod đang tắt, việc API server từ chối manifest sai (nó giả định manifest đã được nhận). Số giây mỗi lần chạy là giả định, không phải số đo.</p>
<p>Lưu thành <code>02-dien-tap.mjs</code> trong <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { pathToFileURL } from 'node:url';
import yaml from 'js-yaml';

const root = 'chay/k8s-2-5-lab';
const dir = process.argv[2] ?? &#96;&#36;{root}/starter&#96;;
const scenario = process.argv[3] ?? 'ok'; // ok | bad-app | bad-migration
const gateDir = process.argv[4] ?? dir; // tuỳ chọn: lấy cong.mjs từ thư mục khác
const load = (p) =&gt; yaml.load(fs.readFileSync(p, 'utf8'));
const v1 = load(&#96;&#36;{root}/nen/05-api-v1.yaml&#96;);
const v2 = load(&#96;&#36;{dir}/10-api.yaml&#96;);
const jobSpec = load(&#96;&#36;{dir}/30-migrate.yaml&#96;).spec;
const { nextAction } = await import(pathToFileURL(path.resolve(gateDir, 'cong.mjs')));

const STEP = 5, RUN = 20, STARTUP = 5; // thời lượng GIẢ ĐỊNH, tính bằng giây
const replicas = v2.spec.replicas;
const recreate = v2.spec.strategy?.type === 'Recreate';
const toCount = (value, round) =&gt; (typeof value === 'string'
  ? round((parseInt(value, 10) * replicas) / 100) : value);
const surge = toCount(v2.spec.strategy?.rollingUpdate?.maxSurge ?? '25%', Math.ceil);
const unavailable = toCount(v2.spec.strategy?.rollingUpdate?.maxUnavailable ?? '25%', Math.floor);
const minReady = v2.spec.minReadySeconds ?? 0;
const deadline = v2.spec.progressDeadlineSeconds ?? 600;
const hasProbe = Boolean(v2.spec.template.spec.containers[0].readinessProbe);
const targetImage = v2.spec.template.spec.containers[0].image;

// ---- bộ điều khiển Job (restartPolicy: Never) ----
const job = { status: { active: 1, failed: 0, conditions: [] } };
const limit = jobSpec.backoffLimit ?? 6;
let podEnds = RUN, nextStart = null;
function tickJob(t) {
  const s = job.status;
  if (s.conditions.length) return;
  const finish = (type) =&gt; { s.active = 0; s.conditions = [{ type, status: 'True' }]; };
  if (jobSpec.activeDeadlineSeconds &amp;&amp; t &gt;= jobSpec.activeDeadlineSeconds) return finish('Failed');
  if (s.active &amp;&amp; t &gt;= podEnds) {
    if (scenario !== 'bad-migration') return finish('Complete');
    s.active = 0;
    s.failed++;
    if (s.failed &gt; limit) return finish('Failed');
    nextStart = t + Math.min(10 * 2 ** (s.failed - 1), 600);
  } else if (!s.active &amp;&amp; t &gt;= nextStart) {
    s.active = 1;
    podEnds = t + RUN;
  }
}

// ---- bộ điều khiển Deployment ----
let oldPods = Array.from({ length: replicas }, () =&gt; ({ born: -1000 }));
let newPods = [];
let updatedAt = null, lastProgress = 0, best = '';
const isReady = (p, t, isNew) =&gt; {
  if (!isNew) return true;
  if (!hasProbe) return true; // không probe: container vừa chạy là được tính Ready
  return scenario !== 'bad-app' &amp;&amp; t - p.born &gt;= STARTUP;
};
const isAvail = (p, t, isNew) =&gt; isReady(p, t, isNew) &amp;&amp; (!isNew || t - p.born &gt;= minReady);
const nAvailOld = () =&gt; oldPods.length;
const nAvailNew = (t) =&gt; newPods.filter((p) =&gt; isAvail(p, t, true)).length;
function sync(t) {
  if (recreate) {
    if (oldPods.length) { oldPods = []; return true; }
    if (newPods.length &lt; replicas) { newPods.push({ born: t }); return true; }
    return false;
  }
  const total = oldPods.length + newPods.length;
  if (Math.min(replicas + surge - total, replicas - newPods.length) &gt; 0) {
    newPods.push({ born: t });
    return true;
  }
  const spare = nAvailOld() + nAvailNew(t) - (replicas - unavailable);
  if (spare &gt; 0 &amp;&amp; oldPods.length) { oldPods.pop(); return true; }
  return false;
}
const deploy = {
  metadata: { generation: 1 },
  spec: { replicas, template: v1.spec.template },
  status: { observedGeneration: 1, replicas, updatedReplicas: replicas,
    readyReplicas: replicas, availableReplicas: replicas, conditions: [] },
};
function tickDeploy(t) {
  if (updatedAt === null || t &lt;= updatedAt) return; // controller thấy thay đổi trễ một bước
  while (sync(t));
  const ready = oldPods.length + newPods.filter((p) =&gt; isReady(p, t, true)).length;
  const available = nAvailOld() + nAvailNew(t);
  const progress = [newPods.length, -oldPods.length, ready, available].join();
  if (progress !== best) { best = progress; lastProgress = t; }
  const late = nAvailNew(t) &lt; replicas &amp;&amp; t - lastProgress &gt; deadline;
  Object.assign(deploy.status, { observedGeneration: 2, replicas: oldPods.length + newPods.length,
    updatedReplicas: newPods.length, readyReplicas: ready, availableReplicas: available,
    conditions: late ? [{ type: 'Progressing', status: 'False', reason: 'ProgressDeadlineExceeded' }] : [] });
}
const jobState = () =&gt; job.status.conditions[0]?.type ?? 'đang chạy';
const goodPods = (t) =&gt; oldPods.length
  + (scenario === 'bad-app' ? 0 : newPods.filter((p) =&gt; t - p.born &gt;= STARTUP).length);

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment');
console.log(&#96;thư mục=&#36;{path.basename(dir)} kịch bản=&#36;{scenario} (mỗi lần migrate &#36;{RUN}s, Pod khởi động &#36;{STARTUP}s: GIẢ ĐỊNH)&#96;);
if (gateDir !== dir) console.log(&#96;cổng quyết định lấy từ &#36;{path.basename(gateDir)}/cong.mjs&#96;);
let last = '', action = '', t = 0, worst = replicas;
for (; t &lt;= 1200; t += STEP) {
  if (t &gt; 0) { tickJob(t); tickDeploy(t); }
  worst = Math.min(worst, goodPods(t));
  action = nextAction({ job, deploy, targetImage });
  if (action !== last) {
    console.log(&#96;t=&#36;{String(t).padStart(4)}s  job: &#36;{jobState().padEnd(9)} | Pod trả lời ĐÚNG: &#36;{goodPods(t)}/&#36;{replicas} | cổng: &#36;{action}&#96;);
    last = action;
  }
  if (action === 'update-api' &amp;&amp; updatedAt === null) {
    if (jobState() !== 'Complete') console.log('          !! cập nhật API khi migration CHƯA Complete');
    updatedAt = t;
    deploy.metadata.generation = 2;
    deploy.spec.template = v2.spec.template;
  }
  if (['stop', 'rollback', 'smoke-test'].includes(action)) break;
}
const done = nAvailNew(t) === replicas;
const correct = {
  ok: action === 'smoke-test' &amp;&amp; done &amp;&amp; jobState() === 'Complete',
  'bad-app': action === 'rollback' &amp;&amp; oldPods.length === replicas,
  'bad-migration': action === 'stop' &amp;&amp; updatedAt === null &amp;&amp; jobState() === 'Failed',
}[scenario];
console.log(&#96;Lúc dừng: Pod bản mới available &#36;{nAvailNew(t)}/&#36;{replicas}, Pod cũ còn &#36;{oldPods.length}, job: &#36;{jobState()}&#96;);
console.log(&#96;Số Pod trả lời đúng thấp nhất trong cả lượt: &#36;{worst}/&#36;{replicas}&#96;);
console.log(correct &amp;&amp; worst === replicas ? 'KẾT LUẬN: AN TOÀN' : 'KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng');</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter ok
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter bad-migration
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/starter bad-app</code></pre>
<p>Ngay cả khi mọi thứ "bình thường":</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Migration hỏng:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=bad-migration (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
          !! cập nhật API khi migration CHƯA Complete
t=  25s  job: đang chạy | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: đang chạy
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>App bản mới hỏng:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=starter kịch bản=bad-app (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 0/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 0/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>Ba điều nhìn thấy được. Một: <code>Recreate</code> làm số Pod trả lời đúng rơi xuống 0 dù không có lỗi gì. Hai: ở ca migration hỏng, giữa hai lần thử không có Pod nào đang chạy (<code>active</code> bằng 0), và cổng khởi đầu hiểu nhầm là "xong rồi". Ba: không có readinessProbe thì một bản hỏng vẫn được đếm là available (sẵn sàng).</p>
<p>Còn script thì sao? Chương trình <code>03-thu-script.mjs</code> chạy <strong>script bash của bạn</strong> với một <code>kubectl</code> giả đặt trước trong PATH (danh sách thư mục tìm lệnh). Không có cụm nào được gọi. Kubectl giả chỉ hiểu cách hỏi trạng thái Job bằng jsonpath như ở bài 2.4.</p>
<p>Lưu thành <code>03-thu-script.mjs</code> trong <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import { spawnSync } from 'node:child_process';

const dir = process.argv[2] ?? 'chay/k8s-2-5-lab/solution';
const bin = path.resolve('tmp/fake-bin');
fs.mkdirSync(bin, { recursive: true });
// kubectl GIẢ: in lệnh nhận được, trả lời theo kịch bản. Không bao giờ gọi cụm nào.
fs.writeFileSync(&#96;&#36;{bin}/kubectl&#96;, &#96;#!/usr/bin/env bash
[ "$1" = --context ] &amp;&amp; shift 4
args="$*"
case "$args" in
  *"'Complete'"*) [ "$SCENARIO" = bad-migration ] || echo True ;;
  *"'Failed'"*) [ "$SCENARIO" = bad-migration ] &amp;&amp; echo True ;;
  *)
    echo "  kubectl $args"
    if [[ "$args" == "rollout status"* &amp;&amp; "$SCENARIO" = bad-app &amp;&amp; ! -f "$FLAG" ]]; then
      touch "$FLAG"; exit 1
    fi ;;
esac
exit 0
&#96;, { mode: 0o755 });

console.log('MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ');
for (const scenario of ['ok', 'bad-migration', 'bad-app']) {
  const flag = path.resolve('tmp/fake-flag');
  fs.rmSync(flag, { force: true });
  const r = spawnSync('bash', ['-c', 'bash phat-hanh.sh kind-labflow 2&gt;&amp;1'], {
    cwd: dir, encoding: 'utf8', timeout: 10000,
    env: { ...process.env, PATH: &#96;&#36;{bin}:&#36;{process.env.PATH}&#96;, SCENARIO: scenario, FLAG: flag, POLL: '0' },
  });
  console.log(&#96;&#92;n== kịch bản &#36;{scenario}&#96;);
  process.stdout.write(r.stdout);
  console.log(&#96;  mã thoát: &#36;{r.status}&#96;);
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/03-thu-script.mjs chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ

== kịch bản ok
  kubectl apply -f .
deploy xong
  mã thoát: 0

== kịch bản bad-migration
  kubectl apply -f .
deploy xong
  mã thoát: 0

== kịch bản bad-app
  kubectl apply -f .
deploy xong
  mã thoát: 0</div>
<p>Cả ba tình huống đều kết thúc "deploy xong" với mã thoát 0. CI (máy chạy tự động) chỉ nhìn mã thoát, nên nó sẽ báo xanh trong lúc API đang chết.</p>
<h3>6. Gợi ý — mở từng bậc, đừng đọc hết một lượt</h3>
<p><strong>Bậc 1 — hướng nghĩ.</strong></p>
<ul><li>Với mỗi lỗi K, tự hỏi: "ai sẽ phát hiện lỗi này, và lúc nào?" API server, controller, khách hàng, hay không ai.</li><li>Cổng quyết định: "không còn đang chạy" có giống "đã thành công" không? "Đủ Pod Ready" có giống "đủ Pod <em>mới</em>" không?</li><li>Script: bước nào được phép chạy song song, bước nào phải chờ bước trước?</li></ul>
<p><strong>Bậc 2 — chỉ chỗ.</strong></p>
<ul><li>Job kết luận bằng <code>status.conditions</code> (loại <code>Complete</code> hoặc <code>Failed</code>, <code>status: "True"</code>), không bằng <code>status.active</code>.</li><li>Rollout xong khi: controller đã thấy bản khai mới (<code>observedGeneration</code> không nhỏ hơn <code>metadata.generation</code>), số Pod mới đủ, không còn Pod cũ, và Pod mới đã available.</li><li>Script cần một vòng lặp hỏi hai điều kiện, có giới hạn số lần; và một <code>if ! … rollout status …; then</code>.</li></ul>
<p><strong>Bậc 3 — gần lời giải.</strong></p>
<ul><li>Thứ tự câu hỏi trong <code>nextAction</code>: Job Failed? Job chưa Complete? ảnh của khuôn đã là <code>targetImage</code> chưa? <code>observedGeneration</code>? <code>ProgressDeadlineExceeded</code>? <code>updatedReplicas</code> đủ chưa? <code>replicas</code> còn lớn hơn <code>updatedReplicas</code>? <code>availableReplicas</code> đủ chưa?</li><li>Khung script: <code>set -euo pipefail</code> → mảng <code>K=(kubectl --context "$CTX" -n labflow-lab2)</code> → apply Job → vòng lặp → thoát 1 nếu không Complete → apply API → chờ rollout → hỏng thì undo và thoát 1.</li></ul>
<p>Mẹo thử riêng cổng: tham số thứ ba của bộ diễn tập chỉ thư mục lấy <code>cong.mjs</code>. Khi YAML trong <code>myfix</code> đã sửa xong, hãy chạy nó với cổng <em>khởi đầu</em>. Output dưới là của máy soạn chạy với thư mục manifest đã đúng, nên dòng thứ hai ghi <code>solution</code>; của bạn sẽ ghi <code>myfix</code>:</p>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/myfix ok chay/k8s-2-5-lab/starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
cổng quyết định lấy từ starter/cong.mjs
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: NGUY HIỂM — pipeline quyết định sai hoặc khách đã bị ảnh hưởng</div>
<p>YAML tốt không cứu được cổng sai. Cổng báo "đi smoke-test" khi <strong>chưa có Pod mới nào</strong> sẵn sàng. Smoke-test lúc đó gọi trúng bản cũ, xanh, và không kiểm được gì.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Job Failed?</div><div class="lz-nsub">Có → stop. Không → hỏi tiếp.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Job Complete?</div><div class="lz-nsub">Chưa → wait-migration. Kể cả lúc đang nghỉ giữa hai lần thử.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">API đã được cập nhật?</div><div class="lz-nsub">Chưa → update-api.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Controller đã thấy bản mới?</div><div class="lz-nsub">Chưa → wait-rollout. Số liệu trong status lúc này là của bản cũ.</div></div></div><div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Quá hạn tiến độ?</div><div class="lz-nsub">Có → rollback.</div></div></div><div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Đủ Pod mới, hết Pod cũ, đã available?</div><div class="lz-nsub">Chưa → wait-rollout. Rồi → smoke-test.</div></div></div></div>
<h3>7. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Cách kiểm</th><th>Điểm</th></tr></thead><tbody><tr><td>Manifest đúng K1–K8</td><td><code>01-cham.mjs</code> in PASS, mỗi mục 0,4 điểm</td><td>3,2</td></tr><tr><td>Script đúng K9, K10</td><td><code>01-cham.mjs</code> PASS, mỗi mục 0,4 điểm</td><td>0,8</td></tr><tr><td>Script xử đúng ba tình huống</td><td><code>03-thu-script.mjs</code>: mã thoát 0, 1, 1; ca migration hỏng không apply API</td><td>1</td></tr><tr><td>Cổng quyết định</td><td><code>02-dien-tap.mjs</code> in <code>KẾT LUẬN: AN TOÀN</code> ở cả ba kịch bản</td><td>2</td></tr><tr><td>Bằng chứng trên cụm kind</td><td>Bạn lưu output của một lượt tốt, một lượt hỏng đã quay lui, một lần đổi màu</td><td>2</td></tr><tr><td>Giải thích</td><td>Tệp <code>ghi-chu.md</code>: <code>rollout undo</code> không khôi phục những gì, và vì sao migration v2 phải tương thích với v1</td><td>1</td></tr></tbody></table>
<p>Tự chấm: từ 8 điểm là đạt. Dưới đó, làm lại đúng phần mất điểm.</p>
<h3>8. Kiểm trên cụm kind của bạn</h3>
<p>Cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> (context <code>kind-labflow</code>). Đứng ở <code>lab-2-5</code>. <strong>Phần A — phát hành tốt.</strong> Dựng bản v1 trước, rồi chạy script của bạn:</p>
<pre><code class="language-bash">cd chay/k8s-2-5-lab/myfix
kubectl --context kind-labflow apply -f ../nen/00-namespace.yaml
kubectl --context kind-labflow -n labflow-lab2 apply -f ../nen/05-api-v1.yaml
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api
bash phat-hanh.sh kind-labflow
echo $?
kubectl --context kind-labflow -n labflow-lab2 get job,deploy,rs,cronjob
kubectl --context kind-labflow -n labflow-lab2 rollout history deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> Job <code>labflow-migrate-v2</code> hoàn thành 1/1; Deployment <code>labflow-api</code> READY 4/4; hai ReplicaSet, cái cũ ở 0; CronJob <code>labflow-expire</code> có trong danh sách; history có hai revision (v1, v2); script in dòng rollout xong. <strong>Đạt khi:</strong> <code>echo $?</code> in 0 và history có đủ hai revision.</p></div>
<p><strong>Phần B — thả một bản hỏng.</strong> Tạo bản v3 có readinessProbe gọi vào đường dẫn không tồn tại: container vẫn chạy nhưng không bao giờ Ready.</p>
<p>Lệnh <code>sed</code> dưới đây đổi hai chỗ: đường dẫn probe, và <code>change-cause</code> từ <code>v2</code> thành <code>v3-hong</code>. Nhờ vậy <code>rollout history</code> không ghi bản hỏng trùng tên với bản tốt.</p>
<pre><code class="language-bash">sed -e 's#change-cause: "v2"#change-cause: "v3-hong"#' -e 's#path: /$#path: /khong-co#' 10-api.yaml > 10-api-hong.yaml
kubectl --context kind-labflow -n labflow-lab2 apply -f 10-api-hong.yaml
kubectl --context kind-labflow -n labflow-lab2 get pods -l app=labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api --timeout=180s
echo $?
kubectl --context kind-labflow -n labflow-lab2 describe deployment labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout undo deployment/labflow-api
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-api</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> đúng một Pod mới STATUS Running nhưng READY 0/1; bốn Pod cũ vẫn 1/1; sự kiện của Pod mới có <code>Unhealthy</code> (probe nhận 404); sau khoảng 120 giây không tiến triển, <code>rollout status</code> báo vượt hạn và <code>echo $?</code> khác 0; <code>describe</code> có Progressing False, lý do <code>ProgressDeadlineExceeded</code>. Sau <code>undo</code>, Pod 0/1 biến mất. <strong>Đạt khi:</strong> bạn lưu được cả bảng Pod lúc kẹt và kết quả sau quay lui.</p></div>
<p><strong>Phần B, bước 2 — để chính script quay lui.</strong> Các lệnh trên là bạn <code>apply</code> và <code>undo</code> bằng tay, nên nhánh quay lui trong <code>phat-hanh.sh</code> vẫn chưa được thử trên cụm. Script luôn đọc tệp tên <code>10-api.yaml</code>, vì vậy ta cất bản tốt sang <code>10-api.tot</code>, đặt bản hỏng vào đúng tên đó rồi chạy script. Vẫn đứng trong <code>myfix</code>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Tráo vào</span><span class="lz-t">Cất bản tốt, đặt bản hỏng</span><span class="lz-d"><code>10-api.yaml</code> sang <code>10-api.tot</code>; <code>10-api-hong.yaml</code> thành <code>10-api.yaml</code>.</span></div><div class="lz-step"><span class="lz-k">Chạy</span><span class="lz-t">Script tự phát hiện và quay lui</span><span class="lz-d">Job cũ đã Complete nên script đi tiếp tới bước đổi API, kẹt, rồi <code>rollout undo</code>.</span></div><div class="lz-step"><span class="lz-k">Trả lại</span><span class="lz-t">Khôi phục tệp tốt</span><span class="lz-d"><code>10-api.tot</code> về lại <code>10-api.yaml</code>, kể cả khi bước chạy không như ý.</span></div></div>
<pre><code class="language-bash">cp 10-api.yaml 10-api.tot &amp;&amp; cp 10-api-hong.yaml 10-api.yaml &amp;&amp; bash phat-hanh.sh kind-labflow; echo $?
kubectl --context kind-labflow -n labflow-lab2 get deployment labflow-api
mv 10-api.tot 10-api.yaml</code></pre>
<p>Lệnh <code>mv</code> cuối là bắt buộc: <code>rollout undo</code> chỉ sửa đối tượng trong cụm, không sửa tệp trên máy bạn. Quên nó thì lần chạy script sau lại phát hành bản hỏng.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài trên cụm (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khoảng 120 giây, <code>rollout status</code> báo vượt hạn; script in <code>rollout hong - quay lui</code> (đúng dòng của lời giải; script của bạn có thể in chữ khác); <code>echo $?</code> in 1; <code>get deployment</code> cho thấy <code>labflow-api</code> READY 4/4. <strong>Đạt khi:</strong> đủ ba điều: có dòng quay lui, mã thoát 1, API về 4/4.</p></div>
<p><strong>Phần C — đổi màu web và chạy thử CronJob.</strong> <code>port-forward</code> (chuyển cổng từ máy bạn vào cụm) chọn một Pod lúc bắt đầu, nên sau khi đổi selector phải tắt (Ctrl+C) rồi chạy lại.</p>
<p>Job vừa tạo thì Pod của nó có thể còn <code>Pending</code> hoặc <code>ContainerCreating</code>; gọi <code>logs</code> ngay lúc đó sẽ báo lỗi dù CronJob không hỏng. Vì vậy lệnh <code>wait</code> đứng giữa: chờ Job hoàn thành rồi mới đọc log.</p>
<pre><code class="language-bash">kubectl --context kind-labflow -n labflow-lab2 apply -f 20-web.yaml
kubectl --context kind-labflow -n labflow-lab2 rollout status deployment/labflow-web-green
# terminal 2: kubectl --context kind-labflow -n labflow-lab2 port-forward service/labflow-web 19930:80
curl -sI http://127.0.0.1:19930/
kubectl --context kind-labflow -n labflow-lab2 patch service labflow-web -p '{"spec":{"selector":{"slot":"green"}}}'
kubectl --context kind-labflow -n labflow-lab2 get endpointslices -l kubernetes.io/service-name=labflow-web -o yaml
# terminal 2: Ctrl+C, port-forward lại
curl -sI http://127.0.0.1:19930/
kubectl --context kind-labflow -n labflow-lab2 create job thu-expire --from=cronjob/labflow-expire
kubectl --context kind-labflow -n labflow-lab2 wait --for=condition=complete job/thu-expire --timeout=120s
kubectl --context kind-labflow -n labflow-lab2 logs job/thu-expire</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> dòng <code>Server</code> của lần curl đầu bắt đầu bằng <code>nginx/1.27</code>, lần sau là <code>nginx/1.28</code>; EndpointSlice chỉ còn địa chỉ của Pod green; log của <code>thu-expire</code> có dòng huỷ đặt phòng. <strong>Đạt khi:</strong> đổi được sang green rồi đổi ngược về blue bằng một lệnh <code>patch</code>.</p></div>
<p>Xong lab thì dọn: <code>kubectl --context kind-labflow delete namespace labflow-lab2</code>. Muốn chạy script lại sau khi Job đã Failed, phải xoá Job đó hoặc đặt tên mới: apply lại y nguyên không làm Job chạy lại.</p>
<p><strong>Trước khi sang phần sau, quay về <code>lab-2-5</code></strong> (bạn đang đứng trong <code>chay/k8s-2-5-lab/myfix</code>). Mọi đường dẫn <code>chay/...</code> từ đây tính từ <code>lab-2-5</code>:</p>
<pre><code class="language-bash">cd ../../..</code></pre>
<h3>9. Với cuongthai.com, và khi nào KHÔNG cần</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, phát hành bằng một script chạy tay với trình tự cố định và smoke-test. Đối chiếu các sự cố đã xảy ra:</p>
<table><thead><tr><th>Sự cố thật</th><th>Cơ chế trong lab chặn được</th><th>Cơ chế KHÔNG chặn được</th></tr></thead><tbody><tr><td>03/07/2026: hai quy trình deploy đua nhau, feed lỗi 500 vì schema đi sau ảnh mới</td><td>K9: Job migration xong mới đổi API</td><td>Hai pipeline chạy song song: cần một đường deploy duy nhất hoặc khoá ở CI</td></tr><tr><td>18/08/2026: ảnh backend dựng nhầm, khởi động lại vô tận, API trả 502 khoảng bảy phút</td><td>K3 + K4: Pod mới không Ready thì Pod cũ không bị bớt</td><td>Lỗi chỉ lộ ở một route mà probe không gọi</td></tr><tr><td>02/07/2026: bản build cũ thiếu route, trả 404</td><td>Smoke-test trên bản green trước khi đổi selector</td><td>readinessProbe gọi <code>/</code> vẫn xanh</td></tr></tbody></table>
<p>Dòng cuối thử được ngay bằng server thật. Chương trình <code>04-smoke.mjs</code> bật hai server Node trên 127.0.0.1, mỗi cái đóng vai một bản green:</p>
<p>Lưu thành <code>04-smoke.mjs</code> trong <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import http from 'node:http';

// Hai server THẬT trên máy: mỗi cái là một bản green, một bản quên gắn một route.
const start = (port, routes) =&gt; new Promise((resolve) =&gt; {
  const server = http.createServer((req, res) =&gt; {
    res.statusCode = routes.includes(req.url) ? 200 : 404;
    res.end();
  });
  server.listen(port, '127.0.0.1', () =&gt; resolve(server));
});
const base = ['/', '/healthz', '/api/rooms'];
const servers = [];
const guard = setTimeout(() =&gt; process.exit(1), 10000);
const status = async (port, url) =&gt;
  (await fetch(&#96;http://127.0.0.1:&#36;{port}&#36;{url}&#96;, { headers: { connection: 'close' } })).status;

async function gate(name, port) {
  console.log(&#96;&#92;n&#36;{name} (cổng &#36;{port})&#96;);
  console.log(&#96;  readiness GET /           -&gt; &#36;{await status(port, '/')}&#96;);
  let failed = 0;
  for (const url of ['/healthz', '/api/rooms', '/api/bookings']) {
    const code = await status(port, url);
    if (code !== 200) failed++;
    console.log(&#96;  smoke     GET &#36;{url.padEnd(13)} -&gt; &#36;{code}&#96;);
  }
  console.log(failed ? &#96;  KHÔNG đổi selector: &#36;{failed} route hỏng, blue tiếp tục phục vụ&#96;
    : '  ĐƯỢC đổi selector sang green');
}

try {
  servers.push(await start(19920, [...base]));
  servers.push(await start(19921, [...base, '/api/bookings']));
  console.log('Thử thật trên 127.0.0.1 (không có cụm): mỗi server đóng vai một bản green');
  await gate('green dựng dở', 19920);
  await gate('green đủ route', 19921);
} finally {
  clearTimeout(guard);
  for (const s of servers) s.close();
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/04-smoke.mjs</code></pre>
<div class="out">Thử thật trên 127.0.0.1 (không có cụm): mỗi server đóng vai một bản green

green dựng dở (cổng 19920)
  readiness GET /           -&gt; 200
  smoke     GET /healthz      -&gt; 200
  smoke     GET /api/rooms    -&gt; 200
  smoke     GET /api/bookings -&gt; 404
  KHÔNG đổi selector: 1 route hỏng, blue tiếp tục phục vụ

green đủ route (cổng 19921)
  readiness GET /           -&gt; 200
  smoke     GET /healthz      -&gt; 200
  smoke     GET /api/rooms    -&gt; 200
  smoke     GET /api/bookings -&gt; 200
  ĐƯỢC đổi selector sang green</div>
<p>Với một VPS và Compose, một script <code>set -euo pipefail</code> làm đúng bốn việc (migration, tráo, chờ sẵn sàng, smoke-test) là đủ cho đồ án SWP391 và web cá nhân. Các đối tượng trong lab đáng dùng khi bạn cần nhiều bản sao trên nhiều máy, phát hành thường xuyên và không được gián đoạn. Tư duy "cổng quyết định" thì mang đi đâu cũng dùng được.</p>
<p><strong>Góc kẻ xấu.</strong> Tài khoản mà CI dùng để chạy script này sửa được Deployment, Service và tạo được Job. Lộ nó ra là kẻ khác đổi được ảnh bạn đang chạy, lái request sang Pod của họ, hoặc cài CronJob chạy lại mỗi đêm. Phòng: cấp cho CI đúng quyền cần, trong đúng namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), và review mọi CronJob lạ.</p>
<h3>🛠 Mốc dự án 2 — đề tài của bạn có bản sao, migration và việc định kỳ</h3>
<p>Lấy đề tài đã chốt ở Mốc 0 và các Pod của Mốc 1. Nộp vào kho mã của bạn:</p>
<ul><li><code>app.yaml</code>: Deployment cho mọi dịch vụ chạy thường trực, trừ cơ sở dữ liệu. Web và API từ 2 bản, có <code>readinessProbe</code> và <code>maxUnavailable: 0</code>. Giữ bốn nhãn khuyên dùng ở khuôn Pod.</li><li><code>jobs.yaml</code>: một Job migration tên kết thúc bằng <code>-v1</code> và ít nhất một CronJob cho việc định kỳ.</li><li><code>docs/mile-2.md</code>: runbook (sổ tay xử lý) phát hành: thứ tự các bước, lệnh quay lui, và những thứ quay lui không khôi phục.</li></ul>
<table><thead><tr><th>Đề tài</th><th>Việc định kỳ gợi ý</th><th>Migration đầu tiên</th></tr></thead><tbody><tr><td>LabFlow</td><td>Huỷ đặt phòng quá hạn chưa xác nhận</td><td>Bảng phòng, đặt phòng, thiết bị</td></tr><tr><td>Đặt lịch phòng khám / sân</td><td>Nhắc lịch ngày mai</td><td>Bảng khung giờ, lượt đặt</td></tr><tr><td>ShopFlow</td><td>Huỷ đơn chưa thanh toán</td><td>Bảng sản phẩm, đơn hàng</td></tr><tr><td>LMS mini</td><td>Nhắc hạn nộp bài</td><td>Bảng khoá học, bài nộp</td></tr><tr><td>IoT</td><td>Gom dữ liệu cảm biến cũ theo ngày</td><td>Bảng thiết bị, số đo</td></tr><tr><td>Tự chọn</td><td>Ghi trong runbook</td><td>Ghi trong runbook</td></tr></tbody></table>
<p>Cơ sở dữ liệu giữ nguyên Pod của Mốc 1; nó chuyển thành StatefulSet ở chương 5. Ví dụ tối thiểu dùng đề tài mẫu ShuttleBook (đặt sân cầu lông). Ảnh <code>nginx:1.27</code> của web và API chỉ là chỗ giữ. <code>moc-2/blueprint.yaml</code> (đúng bản thiết kế đã dùng ở Mốc 1):</p>
<pre><code class="language-yaml">project:
  name: shuttlebook
services:
  - name: shuttle-web
    role: frontend
    plannedK8sKind: Deployment
  - name: shuttle-api
    role: api
    plannedK8sKind: Deployment
  - name: shuttle-reminder
    role: worker
    plannedK8sKind: CronJob
  - name: shuttle-postgres
    role: database
    plannedK8sKind: StatefulSet
  - name: shuttle-redis
    role: cache
    plannedK8sKind: Deployment</code></pre>
<p><code>moc-2/app.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-web
  namespace: shuttlebook-dev
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-web
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-web
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: frontend
    spec:
      containers:
        - name: frontend
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-api
  namespace: shuttlebook-dev
spec:
  replicas: 2
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-api
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-api
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - name: main
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: main
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: shuttle-redis
  namespace: shuttlebook-dev
spec:
  replicas: 1
  selector:
    matchLabels:
      app.kubernetes.io/name: shuttle-redis
      app.kubernetes.io/instance: shuttlebook-dev
  template:
    metadata:
      labels:
        app.kubernetes.io/name: shuttle-redis
        app.kubernetes.io/instance: shuttlebook-dev
        app.kubernetes.io/part-of: shuttlebook
        app.kubernetes.io/component: cache
    spec:
      containers:
        - name: cache
          image: redis:7
          ports:
            - name: main
              containerPort: 6379</code></pre>
<p><code>moc-2/jobs.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: shuttle-migrate-v1
  namespace: shuttlebook-dev
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    spec:
      restartPolicy: Never
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'tao bang courts, bookings'"]
---
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-reminder
  namespace: shuttlebook-dev
spec:
  schedule: "0 18 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 600
      template:
        spec:
          restartPolicy: Never
          containers:
            - name: reminder
              image: busybox:1.36
              command: ["sh", "-c", "echo 'nhac lich ngay mai'"]</code></pre>
<p>Khung CronJob không cần gõ tay: để <code>kubectl</code> sinh rồi bổ sung. Đây là chạy thật ở máy soạn bằng kubectl client, không cần cụm (<code>05-sinh-khung.mjs</code> chỉ gọi đúng lệnh này). Để ý khung sinh ra <strong>chưa có</strong> <code>timeZone</code> hay <code>concurrencyPolicy</code>, và <code>restartPolicy</code> là <code>OnFailure</code>:</p>
<pre><code class="language-bash">kubectl create cronjob shuttle-reminder --image=busybox:1.36 --schedule="0 18 * * *" --dry-run=client -o yaml -- date</code></pre>
<div class="out">$ kubectl create cronjob shuttle-reminder --image=busybox:1.36 "--schedule=0 18 * * *" --dry-run=client -o yaml -- date
apiVersion: batch/v1
kind: CronJob
metadata:
  name: shuttle-reminder
spec:
  jobTemplate:
    metadata:
      name: shuttle-reminder
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - command:
            - date
            image: busybox:1.36
            name: shuttle-reminder
            resources: {}
          restartPolicy: OnFailure
  schedule: 0 18 * * *
status: {}</div>
<p>Bộ kiểm <code>06-moc2.mjs</code> là bản chạy được cho người chưa dựng cụm. Nó đọc ba tệp trong cùng một thư mục:</p>
<p>Lưu thành <code>06-moc2.mjs</code> trong <code>chay/k8s-2-5-lab/</code>:</p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = process.argv[2] ?? 'chay/k8s-2-5-lab/moc-2';
const load = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/&#36;{f}&#96;, 'utf8')).filter(Boolean);
const [blueprint] = load('blueprint.yaml');
const docs = [...load('app.yaml'), ...load('jobs.yaml')];
let errors = 0;
const report = (name, problems) =&gt; {
  const bad = problems.filter(Boolean);
  errors += bad.length;
  console.log(bad.length ? &#96;FAIL  &#36;{name}: &#36;{bad.join('; ')}&#96; : &#96;PASS  &#36;{name}&#96;);
};
const unpinned = (spec) =&gt; spec.containers.some((c) =&gt; !c.image.includes(':') || c.image.endsWith(':latest'));
const jobRules = (job, pod) =&gt; [
  pod.restartPolicy !== 'Never' &amp;&amp; 'restartPolicy chưa là Never',
  job.backoffLimit === undefined &amp;&amp; 'thiếu backoffLimit',
  !job.activeDeadlineSeconds &amp;&amp; 'thiếu activeDeadlineSeconds',
  unpinned(pod) &amp;&amp; 'ảnh chưa ghim tag',
];

console.log('MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 2');
for (const s of blueprint.services) {
  if (s.plannedK8sKind === 'StatefulSet') { console.log(&#96;HOÃN  &#36;{s.name}: StatefulSet, làm ở chương 5&#96;); continue; }
  const o = docs.find((d) =&gt; d.metadata.name === s.name &amp;&amp; d.kind === s.plannedK8sKind);
  if (!o) { report(s.name, [&#96;chưa có &#36;{s.plannedK8sKind}&#96;]); continue; }
  if (o.kind === 'CronJob') {
    const job = o.spec.jobTemplate.spec;
    report(&#96;&#36;{s.name} (CronJob)&#96;, [
      !o.spec.timeZone &amp;&amp; 'thiếu timeZone',
      !['Forbid', 'Replace'].includes(o.spec.concurrencyPolicy) &amp;&amp; 'cho chồng lượt',
      ...jobRules(job, job.template.spec),
    ]);
    continue;
  }
  const labels = o.spec.template.metadata.labels ?? {};
  const serves = ['frontend', 'api'].includes(s.role);
  report(&#96;&#36;{s.name} (Deployment, &#36;{o.spec.replicas} bản)&#96;, [
    !Object.entries(o.spec.selector.matchLabels).every(([k, v]) =&gt; labels[k] === v) &amp;&amp; 'selector không khớp nhãn',
    ['name', 'instance', 'part-of', 'component'].some((k) =&gt; !labels[&#96;app.kubernetes.io/&#36;{k}&#96;]) &amp;&amp; 'thiếu nhãn khuyên dùng',
    unpinned(o.spec.template.spec) &amp;&amp; 'ảnh chưa ghim tag',
    serves &amp;&amp; o.spec.replicas &lt; 2 &amp;&amp; 'cần ít nhất 2 bản',
    serves &amp;&amp; !o.spec.template.spec.containers[0].readinessProbe &amp;&amp; 'thiếu readinessProbe',
    serves &amp;&amp; o.spec.strategy?.rollingUpdate?.maxUnavailable !== 0 &amp;&amp; 'maxUnavailable chưa là 0',
  ]);
}
const migrate = docs.find((d) =&gt; d.kind === 'Job');
report(&#96;migration &#36;{migrate?.metadata.name ?? '(chưa có)'}&#96;, migrate ? [
  !/-v&#92;d+$/.test(migrate.metadata.name) &amp;&amp; 'tên Job chưa mang số phiên bản',
  ...jobRules(migrate.spec, migrate.spec.template.spec),
] : ['thiếu Job migration']);
console.log(errors ? &#96;Mốc 2 CHƯA đạt: &#36;{errors} lỗi&#96; : 'Mốc 2 ĐẠT phần kiểm tĩnh');</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/06-moc2.mjs chay/k8s-2-5-lab/moc-2
node chay/k8s-2-5-lab/06-moc2.mjs my-milestone-2</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đối chiếu bản thiết kế Mốc 0 với manifest Mốc 2
PASS  shuttle-web (Deployment, 2 bản)
PASS  shuttle-api (Deployment, 2 bản)
PASS  shuttle-reminder (CronJob)
HOÃN  shuttle-postgres: StatefulSet, làm ở chương 5
PASS  shuttle-redis (Deployment, 1 bản)
PASS  migration shuttle-migrate-v1
Mốc 2 ĐẠT phần kiểm tĩnh</div>
<p>Lệnh thứ hai là cho thư mục của bạn (chứa <code>blueprint.yaml</code>, <code>app.yaml</code>, <code>jobs.yaml</code>). Trên cụm, với ví dụ ShuttleBook:</p>
<p><strong>Vì sao phải xoá Pod cũ:</strong> Deployment không thay thế Pod trần của Mốc 1; Pod trần vẫn chạy song song, nên hãy xoá Pod trần của các dịch vụ đã chuyển sang Deployment (theo tên trong đề tài của bạn), giữ lại Pod cơ sở dữ liệu. Với ShuttleBook, đó là lệnh <code>delete pod</code> dưới đây. Dòng cuối đưa bạn về lại <code>lab-2-5</code>.</p>
<pre><code class="language-bash">cd chay/k8s-2-5-lab/moc-2
kubectl --context kind-labflow create namespace shuttlebook-dev
kubectl --context kind-labflow -n shuttlebook-dev delete pod shuttle-web shuttle-api shuttle-redis --ignore-not-found
kubectl --context kind-labflow -n shuttlebook-dev apply -f jobs.yaml
kubectl --context kind-labflow -n shuttlebook-dev wait --for=condition=complete job/shuttle-migrate-v1 --timeout=120s
kubectl --context kind-labflow -n shuttlebook-dev apply -f app.yaml
kubectl --context kind-labflow -n shuttlebook-dev get deploy,pods,job,cronjob
cd ../../..</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> nếu namespace đã có từ Mốc 1, lệnh tạo báo đã tồn tại (bỏ qua được); Job migration hoàn thành; <code>shuttle-web</code> và <code>shuttle-api</code> READY 2/2, <code>shuttle-redis</code> 1/1; CronJob có trong danh sách. <strong>Đạt khi:</strong> bộ kiểm in ĐẠT với thư mục của bạn, và xoá một Pod API thì một Pod tên khác xuất hiện thay. Lệnh <code>wait</code> ở đây chỉ hợp cho thử tay; trong script phát hành hãy kiểm cả <code>Failed</code> như K9.</p></div>
<h3>🚀 Thử thách thêm</h3>
<ul><li>Sau <code>rollback</code>, ảnh trong khuôn khác <code>targetImage</code>, nên hàm của lời giải sẽ trả <code>update-api</code> nếu bị gọi tiếp: một vòng lặp deploy bản hỏng. Hãy thiết kế cách để pipeline nhớ rằng bản này đã hỏng.</li><li>Cổng so sánh <em>ảnh</em>. Nếu bản mới chỉ đổi biến môi trường thì sao? Đề xuất cách so khác.</li><li>Thêm kịch bản <code>hang-migration</code> vào bộ diễn tập và cho thấy <code>activeDeadlineSeconds</code> cứu ra sao.</li><li>Đổi blue-green của web thành canary (một phần nhỏ dùng bản mới trước) bằng số bản sao, và tính tỉ lệ request mong đợi.</li></ul>
<h3>Ở công ty làm thế nào</h3>
<p>Manifest và script phát hành nằm trong Git, được review như mã. Phát hành chạy từ CI hoặc GitOps (cụm tự đồng bộ theo Git, <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>), không ai gõ <code>apply</code> tay lên production; lập trình viên thường chỉ được đọc ở đó. Mỗi lượt chỉ một pipeline được chạy cho một môi trường. Migration theo kiểu "mở rộng trước, thu hẹp sau" để bản cũ và mới cùng sống. Helm và Argo CD có cơ chế hook (móc chạy việc trước/sau) thay cho vòng lặp viết tay. Có runbook cho "rollout kẹt" ghi rõ ai được quyền quay lui.</p>
<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — "Deploy không downtime trên Kubernetes thế nào?"</strong> Mẫu: "Deployment dùng RollingUpdate, <code>maxUnavailable: 0</code>, có readinessProbe, app tắt êm khi nhận SIGTERM (tín hiệu xin dừng)." Đào sâu: vì sao cần probe? Không có nó, container vừa chạy đã được coi là Ready. Lỗi hay gặp: chỉ nói "Kubernetes tự lo".</p>
<p><strong>1–2 năm — "Rollout kẹt thì Kubernetes có tự quay lui không?"</strong> Mẫu: "Không. Quá <code>progressDeadlineSeconds</code> nó chỉ ghi điều kiện ProgressDeadlineExceeded; pipeline hoặc người phải <code>rollout undo</code> hoặc revert trong Git." Đào sâu: vì sao undo xong vẫn chưa hết việc? Vì tệp trong Git còn ghi bản hỏng. Lỗi hay gặp: nghĩ undo khôi phục cả ConfigMap và dữ liệu.</p>
<p><strong>1–2 năm — "Chạy migration ở đâu?"</strong> Mẫu: "Một Job riêng cho mỗi phiên bản, pipeline chờ Complete hoặc Failed rồi mới đổi Deployment; migration idempotent (chạy lại không hỏng)." Đào sâu: vì sao không dùng initContainer? Nó chạy mỗi lần một Pod được tạo. Lỗi hay gặp: tin Job luôn chạy đúng một lần.</p>
<p><strong>3+ năm — "Làm sao biết một rollout đã xong thật?"</strong> Mẫu: "Controller đã quan sát generation mới, đủ Pod bản mới, không còn Pod cũ, Pod mới available; sau đó vẫn phải smoke-test và nhìn tỉ lệ lỗi." Đào sâu: vì sao cần <code>observedGeneration</code>? Ngay sau khi apply, status vẫn là số liệu của bản cũ. Lỗi hay gặp: so <code>readyReplicas</code> với <code>replicas</code> rồi kết luận.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Có nhiều cách đúng, đây là một cách. <code>solution/10-api.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-lab2
  annotations:
    kubernetes.io/change-cause: "v2"
spec:
  replicas: 4
  minReadySeconds: 10
  progressDeadlineSeconds: 120
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  selector:
    matchLabels:
      app: labflow-api
  template:
    metadata:
      labels:
        app: labflow-api
        version: v2
    spec:
      containers:
        - name: api
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
            periodSeconds: 5</code></pre>
<p><code>solution/20-web.yaml</code> chỉ khác bản khởi đầu một dòng, <code>slot: blue</code> trong selector của Service:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-blue
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: blue
  template:
    metadata:
      labels:
        app: labflow-web
        slot: blue
    spec:
      containers:
        - name: web
          image: nginx:1.27
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-web-green
  namespace: labflow-lab2
spec:
  replicas: 2
  selector:
    matchLabels:
      app: labflow-web
      slot: green
  template:
    metadata:
      labels:
        app: labflow-web
        slot: green
    spec:
      containers:
        - name: web
          image: nginx:1.28
          ports:
            - name: http
              containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: http
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-web
  namespace: labflow-lab2
spec:
  selector:
    app: labflow-web
    slot: blue
  ports:
    - port: 80
      targetPort: http</code></pre>
<p><code>solution/30-migrate.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: Job
metadata:
  name: labflow-migrate-v2
  namespace: labflow-lab2
spec:
  backoffLimit: 3
  activeDeadlineSeconds: 300
  template:
    spec:
      restartPolicy: Never
      automountServiceAccountToken: false
      containers:
        - name: migrate
          image: busybox:1.36
          command: ["sh", "-c", "echo 'them cot booking.note'; sleep 5; echo xong"]</code></pre>
<p><code>solution/40-cleanup.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: batch/v1
kind: CronJob
metadata:
  name: labflow-expire
  namespace: labflow-lab2
spec:
  schedule: "30 2 * * *"
  timeZone: "Asia/Ho_Chi_Minh"
  concurrencyPolicy: Forbid
  startingDeadlineSeconds: 3600
  jobTemplate:
    spec:
      backoffLimit: 2
      activeDeadlineSeconds: 900
      template:
        spec:
          restartPolicy: Never
          automountServiceAccountToken: false
          containers:
            - name: expire
              image: busybox:1.36
              command: ["sh", "-c", "echo 'huy dat phong qua han chua xac nhan'"]</code></pre>
<p><code>solution/phat-hanh.sh</code> (biến <code>POLL</code> chỉ để chương trình thử khỏi phải chờ; bình thường là 5 giây). Script cố ý không apply <code>20-web.yaml</code>, vì đổi màu là một quyết định riêng sau smoke-test:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Cách chạy: bash phat-hanh.sh &lt;context&gt;
set -euo pipefail
CTX=&#36;{1:?thieu ten context, vi du kind-labflow}
K=(kubectl --context "$CTX" -n labflow-lab2)
JOB=labflow-migrate-v2

cond() { "&#36;{K[@]}" get job "$JOB" -o jsonpath="{.status.conditions[?(@.type=='$1')].status}"; }

"&#36;{K[@]}" apply -f 30-migrate.yaml
state=timeout
for _ in $(seq 1 70); do
  if [ "$(cond Complete)" = "True" ]; then state=ok; break; fi
  if [ "$(cond Failed)" = "True" ]; then state=failed; break; fi
  sleep "&#36;{POLL:-5}"
done
if [ "$state" != "ok" ]; then
  echo "migration: $state - DUNG, API cu van chay" &gt;&amp;2
  exit 1
fi

"&#36;{K[@]}" apply -f 10-api.yaml
if ! "&#36;{K[@]}" rollout status deployment/labflow-api --timeout=180s; then
  echo "rollout hong - quay lui" &gt;&amp;2
  "&#36;{K[@]}" rollout undo deployment/labflow-api
  "&#36;{K[@]}" rollout status deployment/labflow-api --timeout=180s
  exit 1
fi
"&#36;{K[@]}" apply -f 40-cleanup.yaml
echo "rollout xong - chay smoke-test"</code></pre>
<p><code>solution/cong.mjs</code>:</p>
<pre><code class="language-javascript">// Pipeline phát hành nên làm gì NGAY LÚC NÀY?
const cond = (obj, type) =&gt; obj.status.conditions?.find((c) =&gt; c.type === type);

export function nextAction({ job, deploy, targetImage }) {
  if (cond(job, 'Failed')?.status === 'True') return 'stop';
  if (cond(job, 'Complete')?.status !== 'True') return 'wait-migration';
  if (deploy.spec.template.spec.containers[0].image !== targetImage) return 'update-api';

  // cùng thứ tự câu hỏi như "kubectl rollout status"
  const s = deploy.status;
  if ((s.observedGeneration ?? 0) &lt; deploy.metadata.generation) return 'wait-rollout';
  if (cond(deploy, 'Progressing')?.reason === 'ProgressDeadlineExceeded') return 'rollback';
  const updated = s.updatedReplicas ?? 0;
  if (updated &lt; deploy.spec.replicas) return 'wait-rollout';
  if ((s.replicas ?? 0) &gt; updated) return 'wait-rollout';
  if ((s.availableReplicas ?? 0) &lt; updated) return 'wait-rollout';
  return 'smoke-test';
}</code></pre>
<pre><code class="language-bash">node chay/k8s-2-5-lab/01-cham.mjs chay/k8s-2-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tĩnh đọc tệp, quy tắc theo bài 2.1–2.4
Thư mục chấm: chay/k8s-2-5-lab/solution
  đọc được Deployment/labflow-api
  đọc được Deployment/labflow-web-blue
  đọc được Deployment/labflow-web-green
  đọc được Service/labflow-web
  đọc được Job/labflow-migrate-v2
  đọc được CronJob/labflow-expire
PASS  K1 selector của API giữ như v1 và khớp nhãn khuôn Pod
PASS  K2 mọi ảnh ghim tag
PASS  K3 thay dần, không thiếu Pod nào
PASS  K4 cổng sẵn sàng: probe, minReadySeconds, hạn tiến độ
PASS  K5 Service web chỉ trỏ MỘT màu
PASS  K6 Job migration có giới hạn thử lại và hạn tổng
PASS  K7 tên Job mang số phiên bản
PASS  K8 CronJob rõ múi giờ, không chồng lượt, có hạn trễ
PASS  K9 script: migration xong (hoặc hỏng) rồi mới tới API
PASS  K10 script: chờ rollout, hỏng thì quay lui, nêu rõ context + namespace
Kết quả: 10/10 kiểm tra đạt</div>
<pre><code class="language-bash">node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution ok
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution bad-app
node chay/k8s-2-5-lab/02-dien-tap.mjs chay/k8s-2-5-lab/solution bad-migration</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=ok (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: wait-rollout
t=  65s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: smoke-test
Lúc dừng: Pod bản mới available 4/4, Pod cũ còn 0, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=bad-app (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t=  20s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: update-api
t=  25s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: wait-rollout
t= 150s  job: Complete  | Pod trả lời ĐÚNG: 4/4 | cổng: rollback
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Complete
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Job, Deployment
thư mục=solution kịch bản=bad-migration (mỗi lần migrate 20s, Pod khởi động 5s: GIẢ ĐỊNH)
t=   0s  job: đang chạy | Pod trả lời ĐÚNG: 4/4 | cổng: wait-migration
t= 150s  job: Failed    | Pod trả lời ĐÚNG: 4/4 | cổng: stop
Lúc dừng: Pod bản mới available 0/4, Pod cũ còn 4, job: Failed
Số Pod trả lời đúng thấp nhất trong cả lượt: 4/4
KẾT LUẬN: AN TOÀN</div>
<p>So với bản khởi đầu: số Pod trả lời đúng không bao giờ xuống dưới 4. App hỏng thì cổng đợi tới hết hạn rồi quay lui. Migration hỏng thì sau bốn lần thử Job mới kết luận Failed, và API không hề bị đụng.</p>
<pre><code class="language-bash">node chay/k8s-2-5-lab/03-thu-script.mjs chay/k8s-2-5-lab/solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chạy script bash của bạn với một kubectl GIẢ

== kịch bản ok
  kubectl apply -f 30-migrate.yaml
  kubectl apply -f 10-api.yaml
  kubectl rollout status deployment/labflow-api --timeout=180s
  kubectl apply -f 40-cleanup.yaml
rollout xong - chay smoke-test
  mã thoát: 0

== kịch bản bad-migration
  kubectl apply -f 30-migrate.yaml
migration: failed - DUNG, API cu van chay
  mã thoát: 1

== kịch bản bad-app
  kubectl apply -f 30-migrate.yaml
  kubectl apply -f 10-api.yaml
  kubectl rollout status deployment/labflow-api --timeout=180s
rollout hong - quay lui
  kubectl rollout undo deployment/labflow-api
  kubectl rollout status deployment/labflow-api --timeout=180s
  mã thoát: 1</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bộ chấm xanh nghĩa là phát hành an toàn.</strong> Bộ chấm chỉ soi chữ, bộ diễn tập chỉ mô phỏng. Chúng không biết ảnh có kéo được không, cụm còn chỗ cho Pod surge không, migration có khoá bảng quá lâu không. Cách tránh: chạy đủ mục 8 trên cụm kind, và ở công ty thì chạy trên staging (môi trường tập dượt) trước production.</p></div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chấm <code>myfix</code>, sửa K1 đến K5, chấm lại.</li><li>Sửa K6 đến K10 và <code>cong.mjs</code>.</li><li>Đoán trước: bỏ <code>readinessProbe</code> khỏi <code>myfix/10-api.yaml</code> rồi diễn tập <code>bad-app</code>, số Pod trả lời đúng xuống bao nhiêu? Chạy để so, rồi đặt probe lại.</li><li>Đổi <code>backoffLimit</code> thành 1, diễn tập <code>bad-migration</code>: cổng nói <code>stop</code> sớm hơn bao nhiêu giây?</li><li>Chạy <code>03-thu-script.mjs</code> với <code>myfix</code>.</li></ol><p><strong>Đạt khi:</strong> <code>01-cham.mjs</code> in 10/10 kiểm tra đạt, ba kịch bản diễn tập đều in <code>KẾT LUẬN: AN TOÀN</code>, và bộ thử script cho mã thoát 0, 1, 1.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Release gate (cổng phát hành)</span><span class="v">Phép kiểm quyết định có được đi bước tiếp theo không.</span></div><div class="kv"><span class="k">Rollout (đợt triển khai)</span><span class="v">Quá trình thay Pod cũ bằng Pod theo khuôn mới.</span></div><div class="kv"><span class="k">observedGeneration (thế hệ đã thấy)</span><span class="v">Bản khai mới nhất mà controller đã xử lý.</span></div><div class="kv"><span class="k">Smoke-test (gọi thử nhanh)</span><span class="v">Gọi vài đường dẫn cốt lõi để biết bản mới không hỏng rõ ràng.</span></div><div class="kv"><span class="k">Idempotent (chạy lại không đổi kết quả)</span><span class="v">Tính chất bắt buộc của migration chạy trong Job.</span></div><div class="kv"><span class="k">Rollback (quay lui)</span><span class="v">Đưa khuôn Pod về revision trước; không đụng dữ liệu.</span></div><div class="kv"><span class="k">Fake kubectl (kubectl giả)</span><span class="v">Lệnh đóng thế để thử script mà không cần cụm.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Kubernetes không biết thứ tự migration rồi mới tới API; script hoặc công cụ phát hành giữ thứ tự đó.</li><li>Job chỉ xong khi có điều kiện Complete hoặc Failed; "không còn Pod đang chạy" chưa nói lên gì.</li><li>Rollout xong thật khi controller đã thấy bản mới, Pod mới đủ và available, Pod cũ đã hết.</li><li><code>maxUnavailable: 0</code> chỉ có nghĩa khi readinessProbe kiểm đúng thứ app cần.</li><li>Kubernetes không tự quay lui; nhánh hỏng phải được viết ra và diễn tập.</li><li>Mốc 2: đề tài của bạn đã có Deployment, Job migration và CronJob. Chương 3 cho chúng địa chỉ để gọi nhau.</li></ul>
<p>Tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-6-quiz">2.6 — Kiểm tra chương 2</a>, rồi <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1 — Các loại Service</a>. Lộ trình đầy đủ: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Deployments</span><span class="lc-sub">Rolling update, quay lui, selector bất biến, hạn tiến độ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">🧱</span>
  <span class="lc-body"><span class="lc-title">Jobs</span><span class="lc-sub">backoffLimit, activeDeadlineSeconds, điều kiện Complete và Failed.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">CronJob</span><span class="lc-sub">timeZone, concurrencyPolicy, startingDeadlineSeconds.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl reference</span><span class="lc-sub">Tra cú pháp rollout, wait, patch, create job.</span></span>
</a>
</div>
`,
    },
    {
      title: "2.6 — Chapter 2 quiz|||2.6 — Kiểm tra Chương 2",
      slug: "k8s-2-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về Deployment và ReplicaSet, cập nhật dần và quay lui, blue-green và canary, Job và CronJob.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 2 · Lesson 2.6 · Chapter 2 Quiz</span>
<h2>Shipping a release means knowing who acts, and who only reports</h2>
<p class="lead">Eight situations on Deployments, rolling updates and rollbacks, blue-green and canary, Jobs and CronJobs, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1 — Services</a>.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, without a cluster and without reopening the lessons. For each question ask three things: <em>which part handles this</em>, <em>what does it count</em> (Pods, connections, failed tries, revisions), and <em>what will it never do on its own</em>. Afterwards read every explanation, including the questions you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can tell a container restarted in place by the kubelet (the agent on each node) from a new Pod created by a ReplicaSet (the keeper of the replica count), and say how labels decide who owns a Pod.</li>
<li>I can turn maxSurge (extra Pods allowed) and maxUnavailable (missing Pods allowed) into numbers of Pods, rounding each in the right direction.</li>
<li>I can read a stuck rollout (a release in progress), use the revision history, and name what a rollback does not restore.</li>
<li>I can switch a blue-green release by changing a Service selector (label filter), and explain the limits of a canary made from replica counts.</li>
<li>I can count how many Pods a failing Job creates, and say which field stops a Job that hangs.</li>
<li>I can predict what a CronJob does when the previous run is still going, or when a scheduled time was missed.</li>
</ul>

<h3>Chapter 2 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 2.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployments and ReplicaSets</a></span><span class="lz-d">Keep N replicas: the reconciliation loop (compare wanted with actual, then fix), selectors, ownership.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 2.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Rolling updates and rollbacks</a></span><span class="lz-d">Surge and unavailable, readiness (is the Pod able to serve?), progress deadline, revisions.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 2.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Blue-green and canary</a></span><span class="lz-d">Labels decide who receives new connections; measure before you widen.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 2.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Jobs and CronJobs</a></span><span class="lz-d">Work that must finish: retries, deadlines, schedules, safe re-runs.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 2.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">Lab 2 &amp; Milestone 2</a></span><span class="lz-d">One release script: migrate, wait, roll out, roll back when needed.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Your pipeline</span><span class="lz-v">Keeps the order: migration, then API, then smoke test (a quick call to key routes). The cluster does not know this order.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">The front door and the state store: validates what you send and records the wanted state.</span></div>
<div class="lz-layer"><span class="lz-k">Controllers</span><span class="lz-v">Deployment, ReplicaSet, Job and CronJob controllers create and remove objects until reality matches.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler → kubelet</span><span class="lz-v">The scheduler picks a node; the kubelet runs containers and probes (health questions).</span></div>
<div class="lz-layer"><span class="lz-k">Service + kube-proxy</span><span class="lz-v">Send new connections to ready Pods that match the selector.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — "the command returned, so the release is done".</strong> <code>apply</code> only records what you want. The Pods may still be old, stuck or not ready, and a migration may still be running. How to avoid it: wait for an explicit result — success <em>and</em> failure — then call the real routes yourself.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS, released by a hand-run script in a fixed order plus a smoke test, and that remains a reasonable choice. The questions behind this chapter still apply there. On 03/07/2026 two automatic deploys raced and the feed returned HTTP 500 errors because the database schema lagged behind the new image: a migration step that must finish first helps inside one pipeline, but does not stop two pipelines running at once.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — ReplicaSet</span><span class="lc-sub">Review how to isolate a Pod by changing its label, and why a replacement is created (question 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Taints and Tolerations</span><span class="lc-sub">Review taint-based eviction and the default 300-second toleration when a node is unreachable (question 2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Deployments</span><span class="lc-sub">Review rolling updates, rollbacks, history and the progress deadline (questions 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Service</span><span class="lc-sub">Review how a Service selects Pods by label (questions 5 and 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Jobs</span><span class="lc-sub">Check backoffLimit, activeDeadlineSeconds and restart policies (question 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — CronJob</span><span class="lc-sub">Check concurrencyPolicy and missed schedules (question 8).</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 2 · Bài 2.6 · Kiểm tra Chương 2</span>
<h2>Muốn phát hành được thì phải biết ai ra tay, còn ai chỉ báo</h2>
<p class="lead">Tám tình huống về Deployment (bản triển khai), cập nhật dần và quay lui, blue-green và canary, Job (việc chạy tới khi xong) và CronJob (Job theo lịch), theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1 — Các loại Service</a>.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, không cần cụm và đừng mở lại bài. Mỗi câu hãy tự hỏi ba điều: <em>ai đang xử lý việc này</em>, <em>nó đếm cái gì</em> (Pod, kết nối, lần thử hỏng, hay số phiên bản), và <em>việc gì nó không bao giờ tự làm</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi phân biệt được việc kubelet (tác nhân trên mỗi node) bật lại container tại chỗ với việc ReplicaSet (bộ giữ số bản sao) tạo Pod mới, và nói được nhãn quyết định chủ của Pod ra sao.</li>
<li>Tôi đổi được maxSurge (số Pod được dư) và maxUnavailable (số Pod được thiếu) ra số Pod, làm tròn đúng chiều từng cái.</li>
<li>Tôi đọc được một lượt rollout (đợt triển khai) đang kẹt, dùng được lịch sử revision (số phiên bản triển khai), và kể được quay lui không khôi phục những gì.</li>
<li>Tôi chuyển được một lượt blue-green (hai bản song song) bằng selector (bộ lọc nhãn) của Service, và nêu được giới hạn của canary (thử trên phần nhỏ) làm bằng số bản sao.</li>
<li>Tôi đếm được một Job luôn hỏng sẽ tạo mấy Pod, và nói được trường nào chặn một Job bị treo.</li>
<li>Tôi đoán được CronJob làm gì khi lượt trước còn chạy, hoặc khi lỡ mất một giờ hẹn.</li>
</ul>

<h3>Mạch kiến thức Chương 2</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 2.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Deployment và ReplicaSet</a></span><span class="lz-d">Giữ đủ N bản: vòng điều hoà (so mong muốn với thực tế rồi sửa), selector, quyền sở hữu.</span></div>
<div class="lz-step"><span class="lz-k">Bài 2.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">Cập nhật dần và quay lui</a></span><span class="lz-d">Dư và thiếu bao nhiêu Pod, readiness (Pod đã nhận khách được chưa), hạn tiến độ, revision.</span></div>
<div class="lz-step"><span class="lz-k">Bài 2.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-3-chien-luoc">Blue-green và canary</a></span><span class="lz-d">Nhãn quyết định ai nhận kết nối mới; đo đủ rồi mới mở rộng.</span></div>
<div class="lz-step"><span class="lz-k">Bài 2.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">Job và CronJob</a></span><span class="lz-d">Việc phải làm xong: thử lại, hạn giờ, lịch hẹn, chạy lại không hại.</span></div>
<div class="lz-step"><span class="lz-k">Bài 2.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-2-5-lab">Lab 2 và Mốc dự án 2</a></span><span class="lz-d">Một script phát hành: migration (đổi cấu trúc dữ liệu), chờ, thay Pod, hỏng thì quay lui.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">Pipeline của bạn</span><span class="lz-v">Giữ thứ tự: migration, rồi API, rồi smoke-test (gọi thử các đường quan trọng). Cụm không tự biết thứ tự này.</span></div>
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Cửa vào và kho trạng thái: kiểm thứ bạn gửi lên rồi ghi lại trạng thái mong muốn.</span></div>
<div class="lz-layer"><span class="lz-k">Các controller (bộ điều khiển)</span><span class="lz-v">Deployment, ReplicaSet, Job, CronJob controller tạo và xoá đối tượng cho tới khi thực tế khớp mong muốn.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler → kubelet</span><span class="lz-v">Scheduler (bộ lập lịch) chọn node; kubelet chạy container và probe (câu hỏi thăm sức khoẻ).</span></div>
<div class="lz-layer"><span class="lz-k">Service + kube-proxy</span><span class="lz-v">Đưa kết nối mới tới Pod sẵn sàng khớp selector.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — "lệnh chạy xong tức là phát hành xong".</strong> <code>apply</code> chỉ ghi lại điều bạn muốn. Pod có thể vẫn là bản cũ, đang kẹt hoặc chưa sẵn sàng, migration có thể còn đang chạy. Cách tránh: chờ một kết luận rõ ràng — cả thành công <em>lẫn</em> thất bại — rồi tự gọi thử các đường dẫn thật.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Web đang chạy Docker Compose trên một VPS, phát hành bằng một script chạy tay theo trình tự cố định kèm smoke-test, và đó vẫn là lựa chọn hợp lý. Câu hỏi của chương này vẫn dùng được ở đó. Ngày 03/07/2026, hai quy trình deploy tự chạy đua nhau, feed trả lỗi 500 vì schema (cấu trúc cơ sở dữ liệu) đi sau ảnh mới: một bước migration bắt buộc xong trước giúp được trong một pipeline, nhưng không chặn được hai pipeline chạy cùng lúc.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/replicaset/" target="_blank" rel="noopener">
  <span class="lc-ico">🧬</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — ReplicaSet</span><span class="lc-sub">Ôn cách cô lập một Pod bằng đổi nhãn, và vì sao có Pod bù được tạo ra (câu 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Taints and Tolerations</span><span class="lc-sub">Ôn việc đuổi Pod theo taint (dấu cấm gắn trên node) và toleration mặc định 300 giây khi node mất liên lạc (câu 2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚀</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Deployments</span><span class="lc-sub">Ôn cập nhật dần, quay lui, lịch sử và hạn tiến độ (câu 3–4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/service/" target="_blank" rel="noopener">
  <span class="lc-ico">🔌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Service</span><span class="lc-sub">Ôn cách Service chọn Pod theo nhãn (câu 5 và 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/job/" target="_blank" rel="noopener">
  <span class="lc-ico">🧰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Jobs</span><span class="lc-sub">Soát backoffLimit, activeDeadlineSeconds và restartPolicy (câu 7).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/cron-jobs/" target="_blank" rel="noopener">
  <span class="lc-ico">⏰</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — CronJob</span><span class="lc-sub">Soát concurrencyPolicy và các lượt bị lỡ (câu 8).</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "One of the 3 labflow-api Pods behaves oddly. The Deployment selector is app=labflow-api. To keep it for inspection, you relabel that Pod to app=labflow-debug. What happens?|||Một trong 3 Pod labflow-api chạy bất thường. Selector (bộ chọn nhãn) của Deployment là app=labflow-api. Để giữ nó lại soi, bạn đổi nhãn Pod đó thành app=labflow-debug. Chuyện gì xảy ra?",
            "options": [
              "The ReplicaSet deletes that Pod at once and creates a fresh one, so there are still exactly 3 Pods|||ReplicaSet xoá ngay Pod đó rồi tạo một Pod mới, nên vẫn chỉ có đúng 3 Pod",
              "The ReplicaSet restores the old label on its next loop, because the Pod still belongs to it|||ReplicaSet tự gắn lại nhãn cũ ở vòng kiểm kế tiếp, vì Pod đó vẫn thuộc về nó",
              "The ReplicaSet releases that Pod and creates a replacement, so 4 Pods now exist|||ReplicaSet nhả Pod đó ra và tạo một Pod bù, nên giờ tồn tại 4 Pod",
              "The Deployment creates a second ReplicaSet for the new label and moves that Pod into it|||Deployment tạo thêm một ReplicaSet cho nhãn mới rồi chuyển Pod đó sang"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "The ReplicaSet only counts Pods that match its selector. The relabelled Pod no longer matches, so it is released and keeps running, and a replacement is created because only 2 match. The tempting answer is deletion, but relabelling deletes nothing — that is why this trick preserves the evidence. Remember to delete the isolated Pod yourself afterwards.|||ReplicaSet chỉ đếm Pod khớp selector. Pod đã đổi nhãn không còn khớp nên bị nhả chủ và vẫn chạy, còn Pod bù được tạo vì chỉ còn 2 Pod khớp. Phương án \"xoá\" nghe hấp dẫn nhưng sai: đổi nhãn không xoá gì cả, nhờ vậy mới giữ được hiện trường. Soi xong nhớ tự tay xoá Pod đã cô lập."
          },
          {
            "question": "A worker node running one labflow-api Pod loses power. The Pod has no custom tolerations. One minute later, what should you expect?|||Một node (máy trong cụm) đang chạy một Pod labflow-api bị mất điện. Pod không khai toleration (mức chịu đựng) riêng. Một phút sau, bạn nên chờ đợi điều gì?",
            "options": [
              "Possibly no replacement yet: by default eviction comes about 5 minutes after the node is flagged unreachable|||Có thể chưa có Pod bù: mặc định phải khoảng 5 phút sau khi node bị đánh dấu mất liên lạc thì Pod mới bị đuổi",
              "A replacement already runs elsewhere, since the ReplicaSet reacts to a dead node as fast as to a deleted Pod|||Pod bù đã chạy ở node khác, vì ReplicaSet phản ứng với node chết nhanh y như với Pod bị xoá",
              "The same Pod has been moved to a healthy node and kept its name and IP address while moving|||Chính Pod đó đã được dời sang một node khoẻ, và khi dời vẫn giữ nguyên tên lẫn địa chỉ IP",
              "Nothing will ever replace it until somebody deletes the dead node object from the cluster by hand|||Sẽ không bao giờ có gì thay thế, cho tới khi có người tự tay xoá đối tượng node chết khỏi cụm"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "The node is first marked NotReady. Pods get default tolerations for the not-ready and unreachable taints with tolerationSeconds=300, so eviction happens only after that, and then the ReplicaSet creates a new Pod. The tempting answer is the instant replacement: that is true for kubectl delete pod, not for a dead node. A Pod is never moved; a new one is created.|||Trước hết node bị đánh dấu NotReady. Pod được tự thêm toleration cho taint (dấu cấm gắn trên node) not-ready và unreachable với tolerationSeconds=300, nên hết thời gian đó mới bị đuổi, rồi ReplicaSet mới tạo Pod mới. Phương án \"bù ngay\" hấp dẫn nhất nhưng sai: điều đó đúng với kubectl delete pod, không đúng khi node chết. Pod không bao giờ được \"dời\"; luôn là một Pod mới."
          },
          {
            "question": "A Deployment has replicas: 3 and no strategy or progressDeadlineSeconds fields. You apply an image tag that does not exist and wait 15 minutes. What is the state?|||Một Deployment có replicas: 3, không khai strategy (chiến lược) hay progressDeadlineSeconds (hạn tiến độ). Bạn apply một thẻ ảnh không tồn tại rồi đợi 15 phút. Trạng thái lúc này?",
            "options": [
              "One old Pod was removed first, so 2 old Pods serve while 1 new Pod keeps failing to pull its image|||Một Pod cũ bị bớt trước, nên còn 2 Pod cũ phục vụ trong khi 1 Pod mới liên tục kéo ảnh hỏng",
              "The deadline passed, so Kubernetes rolled back by itself and 3 old Pods run with no failing Pod left|||Đã quá hạn nên Kubernetes tự quay lui, còn 3 Pod cũ chạy và không còn Pod lỗi nào",
              "All 3 old Pods were replaced by new ones, so the service is down until you fix the image tag|||Cả 3 Pod cũ đã bị thay bằng Pod mới, nên dịch vụ chết cho tới khi bạn sửa thẻ ảnh",
              "3 old Pods still serve, 1 new Pod is stuck, and the Deployment reports ProgressDeadlineExceeded|||3 Pod cũ vẫn phục vụ, 1 Pod mới bị kẹt, và Deployment báo ProgressDeadlineExceeded"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "The defaults are maxSurge 25% (rounded up: 1) and maxUnavailable 25% (rounded down: 0), so one extra Pod is added and no old Pod is removed until it becomes available. The default deadline is 600 seconds; after it the Deployment only reports the condition. The most tempting wrong answer is the automatic rollback: Kubernetes does not do that — your pipeline or you must run rollout undo and then fix Git.|||Mặc định maxSurge 25% (làm tròn lên: 1) và maxUnavailable 25% (làm tròn xuống: 0), nên cụm thêm một Pod và không bớt Pod cũ nào khi Pod mới chưa sẵn sàng. Hạn mặc định là 600 giây; quá hạn Deployment chỉ ghi điều kiện báo hỏng. Phương án sai hấp dẫn nhất là \"tự quay lui\": Kubernetes không làm việc đó — pipeline hoặc bạn phải chạy rollout undo rồi sửa Git."
          },
          {
            "question": "History shows revision 1 = v1, 2 = v2, 3 = v3 (broken, running). You run rollout undo, and a teammate, unaware, runs it once more after yours. What runs now?|||Lịch sử có revision (số phiên bản triển khai) 1 = v1, 2 = v2, 3 = v3 (hỏng, đang chạy). Bạn chạy rollout undo, rồi một đồng đội không biết nên chạy thêm lần nữa. Giờ bản nào đang chạy?",
            "options": [
              "v1, because each undo steps back one more revision: from 3 to 2, and then from 2 down to 1|||v1, vì mỗi lần undo lùi thêm một nấc: từ 3 về 2, rồi từ 2 xuống tiếp 1",
              "v3 again, because the revision just before the current one was by then the broken release|||Lại là v3, vì bản \"liền trước\" bản hiện tại vào lúc đó chính là bản hỏng",
              "v2 still, because the second undo is refused when the previous revision is known to have failed|||Vẫn là v2, vì lần undo thứ hai bị từ chối do bản liền trước đã được biết là hỏng",
              "v2 still, but scaled to 0 replicas, because two rollbacks in a row cancel each other out|||Vẫn là v2 nhưng bị hạ về 0 bản sao, vì hai lần quay lui liên tiếp triệt tiêu nhau"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The first undo reuses the v2 ReplicaSet and renumbers it 4. The previous revision is now 3 (v3), so the second undo brings the broken release back as revision 5. Many people expect v1, but undo is not a step-by-step walk back through time. Check rollout history and use --to-revision. Undo also leaves replicas, ConfigMaps and database data untouched.|||Lần undo đầu dùng lại ReplicaSet của v2 và đánh số nó thành 4. Bản liền trước lúc này là 3 (v3), nên lần hai đưa bản hỏng trở lại với số 5. Nhiều người chờ đợi v1, nhưng undo không phải đi lùi từng nấc theo thời gian. Hãy xem rollout history rồi dùng --to-revision. Undo cũng không đụng replicas, ConfigMap hay dữ liệu."
          },
          {
            "question": "Blue-green: green is Ready and tested, you patch the Service selector to slot=green. New connections reach green, yet blue's log still shows requests from one internal client. Most likely cause?|||Blue-green: green đã Ready và thử xong, bạn patch selector của Service sang slot=green. Kết nối mới đã vào green, nhưng log của blue vẫn có request từ một client nội bộ. Nguyên nhân khả dĩ nhất?",
            "options": [
              "That client holds a keep-alive connection opened earlier, and changing the selector does not move it|||Client đó đang giữ một kết nối keep-alive mở từ trước, và đổi selector không kéo kết nối đó đi",
              "CoreDNS still caches the old Service address, so the client waits for the DNS TTL to expire|||CoreDNS còn nhớ địa chỉ cũ của Service, nên client phải đợi hết TTL của DNS",
              "The patch merged both values, so the Service now selects blue and green Pods at the same time|||Lệnh patch đã gộp cả hai giá trị, nên Service giờ chọn cùng lúc Pod blue và green",
              "The Deployment controller keeps sending a share of traffic to blue until blue is scaled to 0|||Deployment controller vẫn chủ động chia một phần request cho blue tới khi blue về 0 bản"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A Service picks the target Pod when a connection is opened, not per request, so an existing connection stays on blue. Do not delete blue immediately, and make the app shut down gracefully. DNS is the tempting answer, but the Service name and address do not change at all. A patch replaces the value of the slot key, and the Deployment controller does not route traffic.|||Service chọn Pod đích lúc kết nối được mở, không phải theo từng request, nên kết nối có sẵn vẫn ở blue. Đừng xoá blue ngay, và app phải tắt êm. DNS là phương án hấp dẫn nhưng sai: tên và địa chỉ Service không đổi. Patch thay giá trị của khoá slot chứ không gộp hai giá trị, còn Deployment controller không điều phối request."
          },
          {
            "question": "A canary uses 9 stable Pods and 1 canary Pod behind one Service selecting only app=labflow-web. A teammate says \"exactly 10% of our users get the new version\". Best reply?|||Canary (bản thử trên phần nhỏ) gồm 9 Pod stable và 1 Pod canary sau một Service chỉ chọn app=labflow-web. Đồng đội nói \"đúng 10% người dùng của mình gặp bản mới\". Trả lời nào chuẩn nhất?",
            "options": [
              "Correct, because the Service hands out requests strictly in turn, one Pod after another|||Đúng, vì Service phát request lần lượt theo vòng, hết Pod này tới Pod kia",
              "Correct, provided every Pod has a readinessProbe, which pins each user to one version|||Đúng, miễn là Pod nào cũng có readinessProbe, vì probe sẽ giữ mỗi người ở một bản",
              "Only roughly 10% of new connections; one user may see both versions, and long connections skew it|||Chỉ xấp xỉ 10% số kết nối mới; một người có thể gặp cả hai bản, và kết nối giữ lâu làm lệch tỉ lệ",
              "Wrong, the canary gets 50%, because the Service splits equally between the two Deployments|||Sai, canary nhận 50%, vì Service chia đều giữa hai Deployment chứ không theo số Pod"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "With replica-based canaries the share follows the number of ready endpoints, and the choice is made per connection (random in iptables or nftables mode). It is not per user and not exact. Round-robin in strict turn is the tempting belief. A readiness probe only decides whether a Pod receives traffic. For fine or fixed weights use something like HTTPRoute weights; weights alone do not keep a user on one version either.|||Canary theo số bản sao thì tỉ lệ đi theo số endpoint (điểm nhận) sẵn sàng, và việc chọn diễn ra theo từng kết nối (ngẫu nhiên ở chế độ iptables hoặc nftables). Nó không tính theo người và không chính xác tuyệt đối. \"Chia lần lượt theo vòng\" là niềm tin dễ mắc. Readiness probe chỉ quyết định Pod có được nhận request không. Muốn tỉ lệ mịn thì dùng trọng số như HTTPRoute; riêng trọng số cũng không giữ một người ở một bản."
          },
          {
            "question": "A migration Job has restartPolicy: Never, backoffLimit: 3, activeDeadlineSeconds: 300. Each try fails after 20 s. The pipeline only runs kubectl wait --for=condition=complete --timeout=600s. What happens?|||Job migration có restartPolicy: Never, backoffLimit: 3, activeDeadlineSeconds: 300. Lần thử nào cũng lỗi sau 20 giây. Pipeline chỉ chạy kubectl wait --for=condition=complete --timeout=600s. Chuyện gì xảy ra?",
            "options": [
              "The Job retries without limit until the 600 s timeout, and then kubectl deletes the Job|||Job thử lại không giới hạn cho tới mốc 600 giây, rồi kubectl xoá luôn Job đó",
              "The Job is marked Failed after at most 4 Pods, but the wait keeps blocking until its timeout|||Job bị đánh dấu Failed sau tối đa 4 Pod, nhưng lệnh wait vẫn đứng chờ tới hết hạn của nó",
              "The Job is marked Failed after 3 Pods, and the wait returns success because the Job has ended|||Job bị đánh dấu Failed sau 3 Pod, và wait trả về thành công vì Job đã kết thúc",
              "One Pod is restarted in place 3 times, and the wait returns as soon as the first try fails|||Một Pod được khởi động lại tại chỗ 3 lần, và wait trả về ngay khi lần thử đầu lỗi"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "backoffLimit: 3 allows the first try plus 3 retries, with growing delays, so the Job fails with BackoffLimitExceeded before the 300 s deadline. The condition \"complete\" never becomes true, so the wait sits there until 600 s. Check both Complete and Failed. \"3 Pods\" is the common off-by-one, and in-place restarts belong to OnFailure, not Never. kubectl wait never deletes anything.|||backoffLimit: 3 cho phép lần đầu cộng 3 lần thử lại, cách nhau lâu dần, nên Job hỏng với lý do BackoffLimitExceeded trước hạn 300 giây. Điều kiện \"complete\" không bao giờ đúng nên wait đứng tới 600 giây. Hãy kiểm cả Complete lẫn Failed. \"3 Pod\" là lỗi đếm thiếu một hay gặp, còn khởi động lại tại chỗ là của OnFailure chứ không phải Never. kubectl wait không xoá gì cả."
          },
          {
            "question": "A nightly CronJob uses concurrencyPolicy: Forbid and sets no activeDeadlineSeconds. Monday's Job hangs without exiting. By Thursday the cleanup has not run, and no Pod shows an error. Why?|||CronJob chạy hằng đêm đặt concurrencyPolicy: Forbid và không có activeDeadlineSeconds. Job tối thứ Hai bị treo, không thoát. Tới thứ Năm việc dọn dẹp vẫn chưa chạy, và không Pod nào báo lỗi. Vì sao?",
            "options": [
              "The CronJob suspends itself after one slow run and waits for someone to set suspend to false|||CronJob tự tạm ngưng sau một lượt chạy chậm và đợi người đặt lại suspend thành false",
              "backoffLimit is counting the hung Job as repeated failures and has used up all retries|||backoffLimit đang tính Job treo thành nhiều lần hỏng và đã dùng hết lượt thử lại",
              "Forbid deletes each new night's Job right after creating it, so there is nothing left to see|||Forbid xoá Job của mỗi đêm mới ngay sau khi tạo, nên không còn gì để nhìn thấy",
              "The hung Job still counts as running, so Forbid keeps new Jobs from being created|||Job treo vẫn được tính là đang chạy, nên Forbid không cho tạo Job mới"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "With Forbid, no new Job is created while the previous one is active, and a hung process is active forever. Set activeDeadlineSeconds in jobTemplate.spec and alert when status.lastSuccessfulTime is too old. backoffLimit does not help because nothing has failed. Deleting a running Job to start a new one is what Replace does, not Forbid.|||Với Forbid, Job mới không được tạo khi Job trước còn hoạt động, mà tiến trình treo thì \"hoạt động\" mãi. Hãy đặt activeDeadlineSeconds trong jobTemplate.spec và cảnh báo khi status.lastSuccessfulTime đã quá cũ. backoffLimit không giúp vì chưa có lần nào \"hỏng\". Xoá Job đang chạy để tạo Job mới là việc của Replace, không phải Forbid."
          }
        ]
      },
    },
  ],
};
