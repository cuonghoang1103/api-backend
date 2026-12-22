/**
 * kubernetes — Section 0 — Why Kubernetes / Mục 0 — Vì sao Kubernetes
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-07T14:09. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Section 0 — Why Kubernetes|||Mục 0 — Vì sao Kubernetes",
  description: "Orchestration giải quyết gì, và khi nào không cần nó.",
  lessons: [
    {
      title: "Start here (1/2) — What Kubernetes is, where it came from, and why companies use it|||Bắt đầu tại đây (1/2) — Kubernetes là gì, ra đời thế nào, vì sao công ty dùng",
      slug: "k8s-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu bản chất Kubernetes qua hình ảnh đời thường, mô hình trạng thái mong muốn và vòng điều hoà, lịch sử từ Borg đến CNCF, quan hệ với Docker/VPS, dự án xuyên suốt LabFlow và câu hỏi phỏng vấn cốt lõi.",
      content: `${SL('k8s-00-8')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Introduction to Kubernetes</span>
<h2>Before your first kubectl command: what Kubernetes actually is, how it was born, and why teams run it</h2>
<p class="lead">You already know how to pack an application with Docker and start a stack on one server with Docker Compose. This lesson explains what happens when one machine is no longer enough: how Kubernetes turns a fleet of servers into one self-healing system driven by desired state, how it evolved from Google's internal Borg system to the CNCF standard, where it fits alongside Docker and VPS hosting, and what you will build and prove by the end of this course.</p>
<p>This is part 1 of the two-lesson front door. Here you get the full big picture: mental model, architecture, history, real-world adopters, career map, and your course-long capstone project. In <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Start here (2/2) — Kubernetes horror stories, and when you do not need it</a>, you will inspect real production outages, see clearly why most student projects should stay on Docker Compose, and get a realistic study pace. Then <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a> sets up your local <code>kind</code> cluster and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2</a> zooms into every cluster component.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Lesson 15.4: From Compose to Kubernetes — and when you do NOT need it</a>: the direct Compose-to-Kubernetes mapping table (Pod, Deployment, Service, ConfigMap, Secret, PVC), trying <code>kompose convert</code>, and why one VPS running Compose is the right default for a small project. This lesson does not repeat that mapping or the Kompose demo; instead it goes deep into the <strong>desired-state &amp; reconciliation mindset</strong>, the history from Borg to CNCF, cluster components, real-world adoption, career &amp; interview expectations, and the LabFlow course project.</p></div>

<h3>1. Kubernetes in everyday language — managing a restaurant chain</h3>
<p>In Docker, your unit of thinking is a single container on a single server: you pack your Node.js API into an image and run it. Now imagine your business grows from one small shop into a <strong>restaurant chain with multiple branches</strong> (multiple servers, called <strong>nodes</strong>). You can no longer walk into every kitchen every five minutes to check whether a chef went home sick, whether a new menu was hung on the wall, or whether branch 2 is overcrowded while branch 3 is empty.</p>
<p><strong>Kubernetes</strong> (pronounced <em>koo-ber-NET-eez</em>, often shortened to <strong>K8s</strong> — "K", eight letters, "s") is the <strong>operations management system for that restaurant chain</strong>. Instead of running around giving one-off orders ("start container A on server 2 right now"), you write down a <strong>desired state</strong> — a YAML contract such as: <em>"Always keep 3 copies of <code>labflow-api</code> running, expose them behind one fixed phone number, and roll out new versions gradually without dropping customers."</em></p>
<p>Once you hand over that contract, Kubernetes runs an endless <strong>reconciliation loop</strong> (watch → compare reality against desired state → take corrective action). If a chef collapses (a container crashes), a branch loses power (a worker node goes down), or you raise the contract from 3 to 5 crews during peak registration hour, the management layer detects the gap and brings reality back in line automatically.</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Pod (smallest runnable unit)</span><span class="v">One <strong>kitchen crew</strong> (a head chef plus an optional helper sharing the exact same stove and pantry). A Pod wraps one or a few tightly coupled containers sharing network and volumes.</span></div>
  <div class="kv"><span class="k">Deployment</span><span class="v">The <strong>staffing contract</strong>: "always keep N crews running, and swap old crews for new ones gradually when the recipe changes."</span></div>
  <div class="kv"><span class="k">Service</span><span class="v">The <strong>fixed hotline number</strong> of the chain. Individual chefs come and go (Pod IPs change constantly), yet callers dial one stable address and get routed to healthy crews.</span></div>
  <div class="kv"><span class="k">Ingress / Gateway</span><span class="v">The <strong>building receptionist</strong> at the front door who reads the visitor's destination (domain name and URL path) and directs them to the right floor (Service).</span></div>
  <div class="kv"><span class="k">ConfigMap &amp; Secret</span><span class="v">A <strong>wall menu</strong> (non-sensitive configuration) vs. an <strong>envelope holding safe keys</strong> (passwords, tokens — note that Kubernetes base64 encoding is just writing letters in another alphabet, not locking the safe!).</span></div>
  <div class="kv"><span class="k">Probe (readiness / liveness)</span><span class="v">The <strong>shift supervisor</strong> asking two separate questions: "Are you ready to take new customers yet?" (readiness) and "Are you still alive or frozen?" (liveness).</span></div>
  <div class="kv"><span class="k">Requests / Limits &amp; HPA</span><span class="v"><strong>Reserved portion vs. hard meal cap</strong> per crew (CPU/RAM), paired with <strong>Horizontal Pod Autoscaler (HPA)</strong> — calling in extra part-time staff automatically when the dining room fills up.</span></div>
  <div class="kv"><span class="k">RBAC &amp; NetworkPolicy</span><span class="v"><strong>Keycards</strong> (who is allowed to enter which room in the API) and <strong>internal doors</strong> (which kitchen crews are allowed to talk to the database room).</span></div>
  <div class="kv"><span class="k">Helm chart &amp; GitOps</span><span class="v">A <strong>branch-opening template kit</strong> where you only fill in branch parameters (Helm), plus keeping the <strong>master rulebook in Git</strong> so every cluster syncs itself and alerts you if anything drifts (GitOps).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Thinking Kubernetes replaces Docker or makes your app faster.</strong> Kubernetes does <em>not</em> replace container images, nor does it speed up slow SQL queries or heavy Express routes. Your code still ships as standard OCI (Open Container Initiative) container images (built with Dockerfiles in your CI pipeline). Under the hood, Kubernetes instructs a container runtime such as <code>containerd</code> or <code>CRI-O</code> on each server to run those images. On a single small server, adding Kubernetes actually adds memory and CPU overhead for the control plane and networking components.</p></div>

<h3>2. Where you are in the cluster — two planes and the reconciliation loop</h3>
<p>Every Kubernetes cluster — whether a tiny local <code>kind</code> setup on your laptop or a multi-region production cluster on AWS EKS or Google GKE — splits into two clean halves. You will study every process inside them in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2 — Cluster architecture in one picture</a>; right now you only need the mental map so nothing feels like magic:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Control Plane (Head Office)</span><span class="lz-v">Makes every global decision: <strong>kube-apiserver</strong> (the single front door for all commands and YAML), <strong>etcd</strong> (the distributed key-value database storing the cluster's desired and observed state), <strong>kube-scheduler</strong> (assigns new Pods to healthy worker nodes), and <strong>kube-controller-manager</strong> (runs the reconciliation loops for Deployments, ReplicaSets, Nodes, Jobs…).</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Nodes (Branches)</span><span class="lz-v">The Linux servers (VMs or bare metal) that actually run your containers: <strong>kubelet</strong> (the branch manager agent on each node that talks to API server and runs Pods), <strong>container runtime</strong> (<code>containerd</code> / <code>CRI-O</code> — starts the actual Linux containers), <strong>kube-proxy</strong> (maintains node network rules for Services), plus cluster add-ons like <strong>CoreDNS</strong> (internal name resolution).</span></div>
</div>

<p>When you submit a YAML file declaring <em>"run 3 copies of <code>labflow-api</code>"</em>, here is the exact handoff inside the cluster:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">kubectl → kube-apiserver</span><span class="lz-d">You send your YAML manifest via <code>kubectl apply</code>. <strong>kube-apiserver</strong> authenticates you, checks RBAC permissions, validates the schema, and writes the desired state into <strong>etcd</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Controllers detect the gap</span><span class="lz-d"><strong>kube-controller-manager</strong> watches API server events. The Deployment &amp; ReplicaSet controllers see <code>desired = 3</code> while <code>actual = 0</code>, so they create 3 unscheduled Pod records in API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">kube-scheduler picks nodes</span><span class="lz-d"><strong>kube-scheduler</strong> spots Pods with no node assigned, filters nodes with enough CPU/RAM and matching rules, scores candidates, and binds each Pod to a worker node.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">kubelet + runtime start containers</span><span class="lz-d"><strong>kubelet</strong> on each selected node sees its assigned Pod, tells <code>containerd</code> to pull the OCI image and start the container, runs readiness/liveness probes, and reports status back to API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">kube-proxy &amp; CoreDNS wire traffic</span><span class="lz-d">Once Pods pass readiness, their IPs are added to the Service's endpoints. <strong>CoreDNS</strong> resolves the Service name inside the cluster, and <strong>kube-proxy</strong> forwards traffic to healthy Pods.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Continuous watch &amp; self-healing</span><span class="lz-d">The loop never stops. If a Pod is deleted, the ReplicaSet controller creates a replacement right away. If an entire worker node dies, Kubernetes waits until the node is marked unreachable and the default <code>tolerationSeconds=300</code> (5 minutes) expires before evicting its Pods and scheduling replacements on healthy nodes.</span></div>
</div>

<p><strong>What if…?</strong> Ask two quick "what if" questions right away so you never fall for marketing myths:</p>
<ul>
  <li><em>What if a single container crashes inside a Pod?</em> On a healthy node, <strong>kubelet</strong> restarts that container locally (with exponential backoff: 10s, 20s, 40s… capped at 300s if it keeps crashing — the famous <code>CrashLoopBackOff</code> covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Lesson 9.1</a>).</li>
  <li><em>What if a whole worker node suddenly loses power?</em> Replacement is <strong>not</strong> instantaneous. First the node controller waits before marking the node condition <code>NotReady</code>; then Pods carry automatic default tolerations for the taints <code>node.kubernetes.io/not-ready</code> and <code>node.kubernetes.io/unreachable</code> (effect <code>NoExecute</code>) with <code>tolerationSeconds=300</code> (5 minutes). Only after that 5-minute window expires does Kubernetes evict those Pods and schedule replacements on surviving nodes — which is why production services run multiple replicas spread across nodes.</li>
</ul>

<h3>3. Where Kubernetes came from — from Google's Borg to CNCF and 2026</h3>
<p>Kubernetes did not appear out of thin air. It is the open-source descendant of over a decade of internal cluster management lessons at Google:</p>
<ul>
  <li><strong>Mid-2000s → 2015 — Google's Borg (and Omega):</strong> Inside Google, a cluster manager called <strong>Borg</strong> scheduled hundreds of thousands of jobs across massive fleets of machines, sharing hardware via Linux cgroups and reconciling desired state automatically. Google published the landmark paper <em>"Large-scale cluster management at Google with Borg"</em> at EuroSys 2015 (link at the bottom of this lesson), documenting the exact design ideas — Pods, labels, declarative configs, self-healing controllers — that shaped Kubernetes.</li>
  <li><strong>6 June 2014 — First commit on GitHub:</strong> Google engineers (including Joe Beda, Brendan Burns, and Craig McLuckie) published the first open-source Kubernetes commit with <strong>250 files</strong>. The name comes from the Greek word for <em>helmsman</em> or <em>pilot</em> — the person steering the ship loaded with shipping containers.</li>
  <li><strong>21 July 2015 — Kubernetes v1.0 &amp; CNCF:</strong> Kubernetes hit v1.0, and Google donated the project to a newly formed neutral home under the Linux Foundation: the <strong>Cloud Native Computing Foundation (CNCF)</strong>. Making Kubernetes vendor-neutral was the turning point: AWS, Microsoft Azure, Google Cloud, Red Hat, and thousands of companies could invest in one shared API without being locked into a single vendor.</li>
  <li><strong>Key modern milestones you need to know in 2026:</strong>
    <ul>
      <li><strong>v1.24 (2022) — <code>dockershim</code> removed:</strong> Kubernetes stopped talking to Docker Engine directly and speaks the standard Container Runtime Interface (CRI) to runtimes like <code>containerd</code> and <code>CRI-O</code>. Your Docker-built images still run unchanged because they follow the open OCI image format.</li>
      <li><strong>v1.25 — PodSecurityPolicy removed:</strong> replaced by built-in <strong>Pod Security Admission</strong> enforcing three clear profiles (<code>privileged</code>, <code>baseline</code>, <code>restricted</code> — covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Lesson 8.3</a>).</li>
      <li><strong>v1.33 — Native sidecar containers became stable:</strong> init containers with <code>restartPolicy: Always</code> (first introduced in v1.28) reached stable status, solving classic sidecar shutdown headaches.</li>
      <li><strong>March 2026 — Ingress NGINX retirement:</strong> on 11 November 2025, Kubernetes SIG Network and the Security Response Committee announced best-effort maintenance of <code>Ingress NGINX</code> would end in <strong>March 2026</strong>, with no further releases or security patches afterward. Existing deployments keep running, but new systems are guided toward <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> (<code>gateway.networking.k8s.io/v1</code>) or other actively maintained controllers.</li>
      <li><strong>Release cadence as of December 2026:</strong> Kubernetes maintains the latest <strong>three minor versions</strong> (<code>1.37</code>, <code>1.36</code>, <code>1.35</code>; latest patch <code>1.37.3</code> released 25/11/2026). Since v1.19, each minor release receives security patches for roughly <strong>one year</strong> (EOL dates: <code>1.35</code> → 28/02/2027, <code>1.36</code> → 28/06/2027, <code>1.37</code> → 28/10/2027). That single fact explains why cluster upgrades are a recurring engineering job in every company.</li>
    </ul>
  </li>
</ul>

<h3>4. Hands-on walkthrough — real manifests and watching the reconciliation loop</h3>
<p>Theory fades fast unless you see real output. Because this authoring machine has <code>kubectl v1.34.1</code> and Node.js <code>v26.8.1</code> (macOS arm64) <strong>without a running cluster</strong>, we separate what runs locally right now from commands you will run on your own <code>kind</code> cluster after <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>.</p>

<h4>Step 1 — Inspect the local kubectl client and generate a real Deployment manifest (runs locally)</h4>
<p>Even without a cluster, <code>kubectl create … --dry-run=client -o yaml</code> produces valid Kubernetes YAML using the exact client schema. Run <code>chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs</code>, which also parses our cleaned manifest <code>labflow-api.yaml</code> with <code>js-yaml</code>:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs</span>
<span class="tok-comment">// Run kubectl client (no cluster needed) to inspect version and generate a real Deployment YAML,</span>
<span class="tok-comment">// then validate our saved labflow-api.yaml with js-yaml.</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const clientVer = execFileSync('kubectl', ['version', '--client'], {
  env,
  encoding: 'utf8',
}).trim();
console.log('=== kubectl version --client ===');
console.log(clientVer);

const generated = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27', '--replicas=3', '--port=3000',
    '--dry-run=client', '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
).trim();

console.log('&#92;n=== Manifest sinh bởi kubectl --dry-run=client ===');
console.log(generated);

const savedRaw = fs.readFileSync(
  'chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml',
  'utf8'
);
const doc = yaml.load(savedRaw);
const c0 = doc.spec.template.spec.containers[0];
console.log('&#92;n=== Kiểm tệp labflow-api.yaml bằng js-yaml ===');
console.log(
  &#96;OK: &#36;{doc.apiVersion} | &#36;{doc.kind}/&#36;{doc.metadata.name} | namespace=&#36;{doc.metadata.namespace} | replicas=&#36;{doc.spec.replicas} | image=&#36;{c0.image}&#96;
);</code></pre>

<div class="out">=== kubectl version --client ===
Client Version: v1.34.1
Kustomize Version: v5.7.1

=== Manifest sinh bởi kubectl --dry-run=client ===
apiVersion: apps/v1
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

=== Kiểm tệp labflow-api.yaml bằng js-yaml ===
OK: apps/v1 | Deployment/labflow-api | namespace=labflow-dev | replicas=3 | image=nginx:1.27</div>

<p><em>Output keywords (the shared script prints Vietnamese headings):</em> <code>Manifest sinh bởi</code> = manifest generated by, <code>Kiểm tệp … bằng js-yaml</code> = check file with js-yaml. Notice a real-world lesson hiding in line 2 of that output: <strong><code>Client Version: v1.34.1</code></strong>. Because the supported Kubernetes versions as of December 2026 are <code>1.35</code>, <code>1.36</code>, and <code>1.37</code>, this local <code>kubectl 1.34.1</code> binary is already past end-of-life! Under the official version-skew policy, <code>kubectl</code> is only supported within <strong>±1 minor version</strong> of <code>kube-apiserver</code> (so <code>1.34</code> only fits up to a <code>1.35</code> cluster, not <code>1.37</code>). Keeping client and cluster versions aligned is an everyday ops habit.</p>

<p>Here is the cleaned manifest file <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> (we pin <code>nginx:1.27</code> as a lightweight placeholder image — never <code>latest</code>; in later chapters you swap in your real LabFlow Node.js API image):</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
spec:
  replicas: 3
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
            - containerPort: 3000</code></pre>

<h4>Step 2 — Watch the reconciliation loop read your real YAML (Node simulation)</h4>
<p>The script <code>chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs</code> reads <strong>the exact <code>labflow-api.yaml</code> file above</strong> with <code>js-yaml</code> and runs four reconciliation rounds following the official Kubernetes controller pattern.</p>
<p><strong>Honest scope of this simulation:</strong> it faithfully demonstrates the core desired-vs-actual control loop (initial creation across two worker nodes, self-healing when one Pod vanishes, scaling out to 5, and scaling back down to 2). It intentionally omits real <code>etcd</code> persistence, real CNI (Container Network Interface) networking, container image pulling, scheduler resource scoring, ReplicaSet scale-down tie-breaking rules, and the 5-minute <code>tolerationSeconds=300</code> wait when an entire node fails.</p>

<pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/

Đọc manifest: chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml (Deployment/labflow-api, replicas=3, image=nginx:1.27)

--- Vòng 1: Áp manifest lần đầu lên cụm trống ---
  [Trước điều hoà] mong muốn=3, thực tế=0 -&gt; (trống)
  Hành động: TẠO labflow-api-pod-1 (nginx:1.27) -&gt; xếp lên kind-worker-1
  Hành động: TẠO labflow-api-pod-2 (nginx:1.27) -&gt; xếp lên kind-worker-2
  Hành động: TẠO labflow-api-pod-3 (nginx:1.27) -&gt; xếp lên kind-worker-1
  [Sau điều hoà  ] mong muốn=3, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-2@kind-worker-2, labflow-api-pod-3@kind-worker-1

[Sự cố] labflow-api-pod-2 trên kind-worker-2 vừa biến mất!

--- Vòng 2: Vòng điều hoà phát hiện thiếu Pod và tự bù ---
  [Trước điều hoà] mong muốn=3, thực tế=2 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1
  Hành động: TẠO labflow-api-pod-4 (nginx:1.27) -&gt; xếp lên kind-worker-2
  [Sau điều hoà  ] mong muốn=3, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2

[Thay đổi khai báo] Sửa spec.replicas -&gt; 5

--- Vòng 3: Mở rộng ngang (scale out) theo khai báo mới ---
  [Trước điều hoà] mong muốn=5, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2
  Hành động: TẠO labflow-api-pod-5 (nginx:1.27) -&gt; xếp lên kind-worker-1
  Hành động: TẠO labflow-api-pod-6 (nginx:1.27) -&gt; xếp lên kind-worker-2
  [Sau điều hoà  ] mong muốn=5, thực tế=5 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2, labflow-api-pod-5@kind-worker-1, labflow-api-pod-6@kind-worker-2

[Thay đổi khai báo] Sửa spec.replicas -&gt; 2

--- Vòng 4: Thu gọn (scale in) để tiết kiệm tài nguyên ---
  [Trước điều hoà] mong muốn=2, thực tế=5 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2, labflow-api-pod-5@kind-worker-1, labflow-api-pod-6@kind-worker-2
  Hành động: XOÁ labflow-api-pod-6 trên kind-worker-2 (dư bản sao)
  Hành động: XOÁ labflow-api-pod-5 trên kind-worker-1 (dư bản sao)
  Hành động: XOÁ labflow-api-pod-4 trên kind-worker-2 (dư bản sao)
  [Sau điều hoà  ] mong muốn=2, thực tế=2 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1</div>

<p><em>Output keywords:</em> <code>MÔ PHỎNG</code> = simulation, <code>Vòng</code> = round, <code>Trước/Sau điều hoà</code> = before/after reconcile, <code>mong muốn</code> = desired, <code>thực tế</code> = actual, <code>TẠO</code> = create, <code>XOÁ</code> = delete, <code>Sự cố</code> = incident.</p>

<h4>Step 3 — Why declarative beats imperative when two deploys fire back-to-back</h4>
<p>Why do teams care so much about declarative YAML instead of bash scripts? Run <code>03-imperative-vs-declarative.mjs</code> to see what happens when the same trigger runs twice in a row:</p>

<pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/03-imperative-vs-declarative.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — so sánh mệnh lệnh (imperative) vs khai báo (declarative) theo kubernetes.io/docs/concepts/overview/working-with-objects/

--- Cách A: Script mệnh lệnh (không kiểm trạng thái hiện tại) ---
[Mệnh lệnh] Lần gọi "push-1": đang chạy 3 container (api-push-1-1, api-push-1-2, api-push-1-3)
[Mệnh lệnh] Lần gọi "push-2": đang chạy 6 container (api-push-1-1, api-push-1-2, api-push-1-3, api-push-2-1, api-push-2-2, api-push-2-3)

--- Cách B: Khai báo YAML + vòng điều hoà (tính luỹ đẳng) ---
[Khai báo]  Lần apply "apply-1" (replicas=3): đang chạy 3 Pod (labflow-api-1, labflow-api-2, labflow-api-3)
[Khai báo]  Lần apply "apply-2" (replicas=3): đang chạy 3 Pod (labflow-api-1, labflow-api-2, labflow-api-3)</div>

<p><em>Output keywords:</em> <code>Mệnh lệnh</code> = imperative, <code>Khai báo</code> = declarative, <code>tính luỹ đẳng</code> = idempotency. Applying the same declarative YAML twice converges to the exact same 3 Pods — whereas a naive imperative script that blindly runs "start 3 containers" spawns duplicate or orphan containers.</p>

<h4>Step 4 — On your real kind cluster (after Lesson 0.1)</h4>
<p>Once you create your local <code>kind</code> cluster in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>, you can run the real cluster commands against the exact same <code>labflow-api.yaml</code> file:</p>

<pre><code class="language-bash">kubectl create namespace labflow-dev
kubectl apply -f chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml
kubectl get pods -n labflow-dev -o wide
<span class="tok-comment"># Delete one Pod without blocking (--wait=false), then immediately watch self-healing</span>
<span class="tok-comment"># (or open "kubectl get pods -n labflow-dev -w" in a second terminal before deleting):</span>
kubectl delete pod -n labflow-dev &lt;actual-pod-name&gt; --wait=false
kubectl get pods -n labflow-dev -w</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get pods -n labflow-dev -o wide</code> lists three Pods whose names start with <code>labflow-api-</code>, each moving to <code>STATUS: Running</code> and <code>READY: 1/1</code>, distributed across your worker nodes with distinct Pod IPs. After you delete one Pod with <code>--wait=false</code> (so <code>kubectl delete</code> returns immediately instead of waiting for full deletion — or while watching in a second terminal), the <code>-w</code> watch shows the deleted Pod entering <code>Terminating</code> while a brand-new Pod (different 5-character suffix) is created immediately through <code>Pending</code> → <code>ContainerCreating</code> → <code>Running</code> (<code>READY 1/1</code>). <strong>Done when:</strong> you always observe 3 healthy Pods in <code>labflow-dev</code> right after deleting one, and the replacement Pod has a new name suffix and new IP.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Editing files directly inside a running Pod like on a VPS.</strong> Beginners from VPS administration often run <code>kubectl exec</code> into a Pod, edit a config file, or install a package by hand. The moment that Pod crashes, scales down, or rolls over to a new node, Kubernetes builds a fresh container from the image and YAML — wiping every manual change. Always treat Pods as disposable cattle: change the Dockerfile or YAML manifest in Git and apply it cleanly.</p></div>

<h3>5. How Kubernetes relates to Docker, VPS, Nginx, CI/CD, and nearby courses</h3>
<p>Kubernetes sits at the intersection of almost every infrastructure skill you learn on this platform. Never treat it as an isolated island — here is how it connects to neighboring tools and courses:</p>

<table>
  <thead>
    <tr><th>Technology / Course</th><th>Relationship with Kubernetes</th><th>Where to study it</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Docker &amp; Compose</strong></td><td><strong>Mandatory foundation.</strong> Docker builds the OCI images and runs containers on one host; Kubernetes schedules and heals those same images across many hosts.</td><td><a href="/courses/docker">Docker</a> (especially <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Lesson 15.4</a>)</td></tr>
    <tr><td><strong>Single VPS deployment</strong></td><td><strong>The pragmatic default for small projects.</strong> One VPS + Compose is cheaper and simpler than a cluster; Kubernetes automates multi-node scaling and failover when you outgrow one machine.</td><td><a href="/courses/deploy-vps">Deploy to VPS</a> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Lesson 14.3</a>)</td></tr>
    <tr><td><strong>Nginx (reverse proxy)</strong></td><td><strong>Same routing and TLS concepts.</strong> Inside Kubernetes, an Ingress controller or Gateway implementation plays the exact role Nginx plays in front of Docker Compose.</td><td><a href="/courses/nginx">Nginx</a></td></tr>
    <tr><td><strong>GitHub Actions (CI/CD)</strong></td><td><strong>Upstream pipeline.</strong> CI tests code, builds and pushes OCI images to a registry, and updates image tags/digests in Git so Kubernetes (or Argo CD) deploys them.</td><td><a href="/courses/github-actions">GitHub Actions</a></td></tr>
    <tr><td><strong>Observability &amp; Logs</strong></td><td><strong>Your eyes inside the cluster.</strong> Prometheus scrapes Pod metrics, <code>metrics-server</code> feeds HPA, and centralized logging collects ephemeral Pod logs before Pods vanish.</td><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> · <a href="/courses/log-tu-a-den-z">Logs A–Z</a> (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Lesson 13.2</a>)</td></tr>
    <tr><td><strong>AWS / Managed Cloud</strong></td><td><strong>Where production clusters live.</strong> Cloud providers run managed control planes (AWS EKS, Google GKE, Azure AKS) alongside load balancers, block storage, and IAM.</td><td><a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a></td></tr>
    <tr><td><strong>Distributed Systems</strong></td><td><strong>The theory underneath.</strong> Explains why <code>etcd</code> uses the Raft consensus algorithm, quorum (3 or 5 nodes), and split-brain failure modes.</td><td>Will be studied in depth in <a href="/courses/distributed-systems">Distributed Systems</a></td></tr>
    <tr><td><strong>Large-Scale Operations</strong></td><td><strong>Operating philosophy.</strong> SLOs, error budgets, canary rollouts, and disaster recovery patterns independent of any single orchestrator.</td><td>Will be studied in depth in <a href="/courses/van-hanh-he-thong-lon">Operating Systems at Millions-of-Users Scale</a></td></tr>
    <tr><td><strong>Cloud &amp; Container Security</strong></td><td><strong>Deep hardening.</strong> Supply-chain signing, runtime detection, and advanced Kubernetes threat defense beyond Chapter 8 basics.</td><td>Will be studied in depth in <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a></td></tr>
    <tr><td><strong>Infrastructure as Code</strong></td><td><strong>Building the cluster itself.</strong> Terraform provisions the VPC, EKS/GKE cluster, and node groups before Kubernetes manifests deploy your apps onto them.</td><td>Will be studied in depth in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a></td></tr>
  </tbody>
</table>

<h3>6. Who actually uses Kubernetes — security angle and comparison with cuongthai.com</h3>
<p>Kubernetes became the shared infrastructure layer of modern cloud engineering because large organizations needed portable, automated operations across thousands of services:</p>
<ul>
  <li><strong>Google:</strong> built Borg internally (EuroSys 2015), co-created Kubernetes in 2014, and runs Google Kubernetes Engine (GKE) as a core cloud platform.</li>
  <li><strong>CNCF ecosystem:</strong> Kubernetes was the first project donated to and graduated from the Cloud Native Computing Foundation (<code>cncf.io/projects/kubernetes/</code>), anchoring an entire standard ecosystem (Prometheus, Helm, Argo CD, Envoy, containerd).</li>
  <li><strong>Datadog:</strong> runs large multi-region Kubernetes clusters with Cilium networking — documented transparently in their official engineering postmortem from 8 March 2023 (link below).</li>
  <li><strong>Reddit:</strong> operates large production Kubernetes infrastructure — publicly documented in their Pi-Day outage analysis (14 March 2023, indexed on <code>k8s.af</code>).</li>
  <li><strong>Cloud providers &amp; enterprise outsourcing teams:</strong> AWS (EKS), Google Cloud (GKE), and Microsoft Azure (AKS) all offer managed Kubernetes, and major software outsourcing firms (including enterprise client teams at companies like FPT Software) routinely deliver microservices and multi-environment systems on managed Kubernetes clusters.</li>
</ul>

<div class="callout danger"><p><strong>Attacker's perspective — CVE-2018-1002105 (Kubernetes API server privilege escalation, December 2018):</strong> Because <code>kube-apiserver</code> is the single control door to the entire cluster, a bug in it affects everything. In CVE-2018-1002105 (tracked in official GitHub issue <code>kubernetes/kubernetes#71411</code>), a flaw in how the API server handled connection upgrade requests allowed unauthorized escalation to high-privilege backend requests — a critical-severity vulnerability. <strong>How teams defend against this class of attack:</strong> (1) never expose <code>kube-apiserver</code> publicly to the open Internet without strict network/VPN restriction; (2) upgrade clusters on schedule inside the ~1-year minor support window so security patches always apply; and (3) enforce least-privilege RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1</a>) and network isolation (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Lesson 8.2</a>). You will examine real cluster outages (Reddit Pi-Day 2023, Datadog 2023) in detail in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>.</p></div>

<div class="note-ct">
  <p><strong>Reality check against <code>cuongthai.com</code> (one 6 GB RAM VPS + Docker Compose):</strong> Right now, <code>cuongthai.com</code> runs Cloudflare → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis) on a single 6 GB VPS, building images on a home machine and pulling them onto the VPS. Looking at its real incidents shows honestly what Kubernetes solves — and what it does <em>not</em> solve:</p>
  <table>
    <thead>
      <tr><th>Real task / incident on cuongthai.com</th><th>Does Kubernetes fix it automatically?</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Manual container swap &amp; restart on crash</strong></td><td><strong>Yes.</strong> Deployment + RollingUpdate + kubelet restart automate swaps and self-healing across multiple nodes.</td></tr>
      <tr><td><strong>18/08/2026 — Wrong Dockerfile (Alpine/musl vs Prisma glibc) caused ~7 minutes of 502 API outage</strong></td><td><strong>Partially caught at rollout time.</strong> With a proper <code>readinessProbe</code>, Kubernetes keeps old healthy Pods receiving traffic while broken new Pods fail readiness — stopping the 502 outage. However, Kubernetes cannot fix your wrong Dockerfile; you still need CI image checks before pushing.</td></tr>
      <tr><td><strong>03/07 &amp; 06/07/2026 — Two deploys on push raced each other (500 schema lag &amp; Exited 137 + orphan containers)</strong></td><td><strong>Partially.</strong> Declarative YAML + GitOps prevents two blind scripts from creating orphan containers, and Deployment tracks one target state. Yet schema migration ordering still requires a disciplined migration step (for example a pre-deploy Job or backward-compatible migrations).</td></tr>
      <tr><td><strong>18/08/2026 — VPS disk dropped to 1.8 GB (<code>no space left on device</code>) &amp; weekly cron cleanup</strong></td><td><strong>No magic cure.</strong> Kubernetes kubelet performs image garbage collection and evicts Pods under disk pressure, which actually kicks your app off the node if you ignore disk monitoring or keep building on production nodes.</td></tr>
    </tbody>
  </table>
  <p><strong>Bottom line for <code>cuongthai.com</code>:</strong> on a single 6 GB VPS, running a full Kubernetes control plane would waste RAM and add etcd, certificate, CNI, and yearly upgrade overhead with zero multi-node benefit. One VPS + Docker Compose + disciplined deploy scripts with smoke-tests is still the right engineering choice until traffic, team size, or high-availability requirements force multiple nodes.</p>
</div>

<h3>7. Prerequisites, what you can do after this course, careers, and the course map</h3>
<p><strong>Prerequisites before you start:</strong></p>
<ul>
  <li><strong>Must have:</strong> solid <a href="/courses/docker">Docker</a> &amp; Docker Compose skills (images, containers, volumes, networks, registries), basic <a href="/courses/linux-bash">Linux &amp; Bash</a> (processes, ports, permissions, YAML/JSON reading), and <a href="/courses/git">Git</a>.</li>
  <li><strong>Helpful background:</strong> <a href="/courses/networking-for-developers">Networking for Developers</a> (TCP, DNS, HTTP, TLS), <a href="/courses/nginx">Nginx</a> (reverse proxy concepts), <a href="/courses/deploy-vps">Deploy to VPS</a>, and building at least one backend service in <a href="/courses/nodejs">Node.js</a> or <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<p><strong>What you will be able to do after finishing this course:</strong> read and author production-ready manifests (Pod, Deployment, Service, Ingress/Gateway, ConfigMap, Secret, PVC, StatefulSet); perform safe rolling updates and rollbacks; configure readiness/liveness/startup probes, CPU/RAM requests/limits, HPA, graceful shutdown (<code>SIGTERM</code> + <code>preStop</code>), and <code>PodDisruptionBudget</code> (PDB — minimum available Pods during node drains/maintenance); package apps with Kustomize and Helm; ship declaratively with Argo CD GitOps; harden namespaces with RBAC, NetworkPolicy, and Pod Security Standards; systematically debug <code>Pending</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code>, and <code>OOMKilled</code>; and estimate real managed Kubernetes costs to know when <em>not</em> to use it.</p>

<p><strong>Roles and certifications:</strong></p>
<ul>
  <li><strong>Backend Developer (Node.js / Java):</strong> in internships (OJT) and junior roles at outsourcing firms (such as FPT Software) and product companies, you frequently deploy your service into a shared dev/staging cluster, read Pod logs, fix broken probes/OOMKilled limits, and submit Helm/Kustomize PRs.</li>
  <li><strong>DevOps / Platform Engineer &amp; SRE:</strong> owns cluster lifecycle, GitOps pipelines, autoscaling, security policies, observability stacks, and incident response.</li>
  <li><strong>Practical certifications:</strong> the Linux Foundation offers hands-on, terminal-based exams — <strong>CKAD</strong> (Certified Kubernetes Application Developer, focused on developers shipping workloads) and <strong>CKA</strong> (Certified Kubernetes Administrator, focused on cluster administration). <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">Lesson 10.4</a> covers whether they are worth taking and how to prepare.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Before this course (Foundation)</div><div class="lz-nsub"><a href="/courses/docker">Docker</a> · <a href="/courses/linux-bash">Linux &amp; Bash</a> · <a href="/courses/networking-for-developers">Networking for Developers</a> · <a href="/courses/deploy-vps">Deploy to VPS</a> · <a href="/courses/nginx">Nginx</a> · Roadmaps: <a href="/roadmap/docker">/roadmap/docker</a>, <a href="/roadmap/backend">/roadmap/backend</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Inside this course (Chapters 0–11)</div><div class="lz-nsub">Section 0 (Why &amp; local kind cluster) → Ch 1–2 (Pods, kubectl, Deployments, Jobs) → Ch 3–4 (Services, DNS, Ingress/Gateway, Config/Secrets, Kustomize) → Ch 5–6 (Storage, Postgres, Probes, Limits, HPA, PDB) → Ch 7–8 (Helm, GitOps, RBAC, NetworkPolicy, Security) → Ch 9–10 (Debugging, Managed EKS/GKE/AKS, Interviews) → Ch 11 (Capstone). Roadmap: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Alongside &amp; After (Production mastery)</div><div class="lz-nsub">Already available: <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Logs A–Z</a>, <a href="/courses/cloud-aws">Cloud AWS</a>. Deep-dive companion courses: <a href="/courses/distributed-systems">Distributed Systems</a>, <a href="/courses/van-hanh-he-thong-lon">Large-Scale Operations</a>, <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a>, <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>, <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/performance-load-testing">Performance &amp; Load Testing</a>. Roadmaps: <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/cloud-architect">/roadmap/cloud-architect</a></div></div></div>
</div>

<h3>8. Course-long project: "LabFlow on Kubernetes" — pick your capstone topic</h3>
<p>Watching lessons without building a real system fades in a week. Every chapter in this course ends with a <strong>Lab + Project Milestone</strong> that migrates one more layer of a realistic multi-service application — <strong>LabFlow mini</strong> (Node/Express API + Web frontend + PostgreSQL + Redis + notification worker) — onto your local <code>kind</code> cluster. Every milestone also includes a runnable Node.js simulation so you can verify manifest rules even before spinning up a cluster:</p>

<table>
  <thead>
    <tr><th>Chapter</th><th>Project Milestone deliverable</th></tr>
  </thead>
  <tbody>
    <tr><td>Ch 0</td><td>Pick your capstone topic, plan services, and set up your multi-node local <code>kind</code> cluster.</td></tr>
    <tr><td>Ch 1–2</td><td>Write Pod &amp; Deployment manifests for API and Web; practice rolling updates, rollbacks, and migration Jobs.</td></tr>
    <tr><td>Ch 3</td><td>Wire internal DNS with Services, expose Web/API through Ingress/Gateway API with TLS.</td></tr>
    <tr><td>Ch 4</td><td>Separate config from secrets (ConfigMap, Secret) and manage <code>dev</code>/<code>prod</code> overlays with Kustomize.</td></tr>
    <tr><td>Ch 5</td><td>Run PostgreSQL on a StatefulSet with PersistentVolumeClaims and design a backup plan.</td></tr>
    <tr><td>Ch 6</td><td>Add readiness/liveness/startup probes, CPU/RAM requests &amp; limits, HPA autoscaling, PodDisruptionBudget (PDB), and graceful shutdown (<code>SIGTERM</code> + <code>preStop</code>).</td></tr>
    <tr><td>Ch 7</td><td>Package the entire app as a Helm chart and deploy it declaratively with Argo CD GitOps.</td></tr>
    <tr><td>Ch 8</td><td>Lock down the namespace with RBAC, default-deny NetworkPolicies, and Pod Security Standards.</td></tr>
    <tr><td>Ch 9–10</td><td>Build an incident debugging runbook and calculate a realistic managed EKS/GKE cost sheet vs. a single VPS.</td></tr>
    <tr><td>Ch 11</td><td>Complete capstone: deploy your full booking/lab app end-to-end, deliberately break it, recover it, and defend your design.</td></tr>
  </tbody>
</table>

<p><strong>Choose one of the 5 suggested capstone topics (or register your own):</strong></p>
<ol>
  <li><strong>LabFlow (default course theme):</strong> university lab room booking, equipment checkout, IoT sensor ingest, and notification worker (Next.js/Web + Express API + PostgreSQL + Redis + Worker).</li>
  <li><strong>Clinic / Sports Court Booking System:</strong> appointment scheduling with strict double-booking protection, reminder CronJob, PostgreSQL, and Redis cache.</li>
  <li><strong>ShopFlow Mini E-Commerce:</strong> product catalog API, cart service, async order-processing worker, PostgreSQL, and Redis.</li>
  <li><strong>Mini Learning Platform (LMS):</strong> course catalog, assignment submission API, background grading worker, PostgreSQL, and object storage integration.</li>
  <li><strong>IoT Telemetry &amp; Alerting Hub:</strong> sensor ingestion API, rule-evaluation worker, alert dashboard, PostgreSQL, and Redis pub/sub.</li>
  <li><strong>Your own custom topic (self-chosen):</strong> bring your own SWP391 team project or personal product (as long as it has at least an API, a web or worker service, a database, and a cache/queue) and register it for review.</li>
</ol>
<div class="callout ok"><p><strong>Action before moving on:</strong> register your capstone project topic right after this lesson so every chapter's milestone builds one portfolio-ready repository you can demo in interviews.</p></div>

<h3>9. How companies do it in production</h3>
<p>Learning commands on a laptop is step one; production Kubernetes teams follow strict operational habits to avoid chaos:</p>
<ul>
  <li><strong>Manifests live in Git and go through code review:</strong> YAML files (Kustomize overlays, Helm charts) are versioned and reviewed in pull requests just like application TypeScript or Java code.</li>
  <li><strong>Strict environment separation:</strong> <code>dev</code>, <code>staging</code>, and <code>prod</code> are isolated by separate namespaces — and for high-risk or regulated systems, by completely separate clusters so a bad experiment in dev can never starve production nodes.</li>
  <li><strong>Deploy via CI or GitOps — never manual <code>kubectl apply</code> to production:</strong> human laptops do not push ad-hoc YAML to prod. CI builds immutable tagged/digested images, updates Git, and a GitOps controller like Argo CD syncs the cluster automatically (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Lesson 7.2</a>).</li>
  <li><strong>Role-based access (RBAC):</strong> developers typically get read-only access (logs, describe, events) in production and write access only in dev namespaces, preventing accidental <code>kubectl delete</code> in prod.</li>
  <li><strong>Written runbooks for common failures:</strong> teams keep short step-by-step runbooks for <code>CrashLoopBackOff</code>, <code>OOMKilled</code> (exit 137), <code>ImagePullBackOff</code>, and <code>Pending</code> Pods so on-call engineers diagnose systematically instead of blindly restarting Pods.</li>
  <li><strong>Scheduled cluster upgrades:</strong> because each Kubernetes minor release is only supported for roughly one year, platform teams budget regular upgrade windows (testing in staging first) rather than letting clusters drift three or four versions behind.</li>
  <li><strong>Cost tracking by namespace and label:</strong> every workload carries owner/team/env labels and requests/limits so engineering managers can see which namespace consumes cluster CPU, RAM, and cloud load balancers.</li>
</ul>

<h3>10. What interviewers will ask</h3>
<p>Here are four high-frequency Kubernetes interview questions ranked from internship/fresher to 3+ years. Practice answering out loud in plain words — <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">Lesson 10.3</a> expands this into a full interview bank.</p>

<ol>
  <li><strong>[Intern / Fresher] What is the difference between a Pod and a Deployment? Why not run a naked Pod?</strong><br>
    <em>Concise answer:</em> A Pod is the smallest runnable unit (one or more containers sharing network/volumes) and is mortal — if it is deleted or its node dies, it never comes back. A Deployment sits above Pods (via ReplicaSets) to maintain a desired replica count, recreate missing Pods automatically, and perform rolling updates and rollbacks.<br>
    <em>Likely follow-up ("Why?"):</em> "If a container inside a Pod crashes, does the Deployment create a new Pod?" → <em>No:</em> <code>kubelet</code> restarts the container inside the <em>same</em> Pod (same IP, <code>RESTARTS</code> increments); the ReplicaSet only creates a new Pod if the Pod object itself is deleted or evicted.<br>
    <em>Common mistake:</em> Saying "a Pod is a container" (a Pod can hold multiple containers like a sidecar) or forgetting the ReplicaSet layer between Deployment and Pod.</li>

  <li><strong>[Intern / Fresher → 1 year] A Pod is stuck in <code>CrashLoopBackOff</code>. What do you check first?</strong><br>
    <em>Concise answer:</em> <code>CrashLoopBackOff</code> is not an error cause — it means the container keeps crashing and <code>kubelet</code> is backing off restarts (10s → 20s → … → 300s). I inspect <code>kubectl describe pod</code> (check <code>Last State</code>, exit code such as <code>137</code> for OOMKilled or <code>1</code> for app error, and Events) and <code>kubectl logs --previous</code> to read the crash output from the failed container run.<br>
    <em>Likely follow-up ("Why?"):</em> "Why use <code>--previous</code> instead of plain <code>kubectl logs</code>?" → Because the current container may have just started milliseconds ago (or be waiting in backoff) with empty logs; the stack trace lives in the previous terminated container instance.<br>
    <em>Common mistake:</em> Immediately deleting the Pod hoping it fixes itself, without reading exit codes or <code>--previous</code> logs.</li>

  <li><strong>[1–2 years] How is a readiness probe different from a liveness probe?</strong><br>
    <em>Concise answer:</em> A <strong>readiness probe</strong> controls whether the Pod receives traffic through a Service — if it fails, Kubernetes removes the Pod IP from endpoints without killing the container. A <strong>liveness probe</strong> checks if the process is stuck/deadlocked — if it fails, <code>kubelet</code> kills and restarts the container.<br>
    <em>Likely follow-up ("Why?"):</em> "Should a liveness probe check whether PostgreSQL is reachable?" → <em>No!</em> If the database has a brief hiccup and liveness checks DB connectivity, Kubernetes restarts every healthy API Pod in a cascading storm. Put dependency checks carefully (or handle transient DB errors gracefully) and keep liveness focused on whether the app process itself is wedged (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a>).<br>
    <em>Common mistake:</em> Pointing both probes to the same heavy endpoint or restarting healthy Pods when a downstream service slows down.</li>

  <li><strong>[3+ years] How does zero-downtime deployment work on Kubernetes — and why can requests still drop during a rollout?</strong><br>
    <em>Concise answer:</em> A Deployment performs a <code>RollingUpdate</code> (default <code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>): it starts new Pods, waits for their <code>readinessProbe</code> to pass, and only then terminates old Pods. Requests still drop if the app ignores <code>SIGTERM</code> (killed immediately instead of draining in-flight HTTP calls) or if a race occurs between endpoint removal (<code>kube-proxy</code> updating rules) and container shutdown.<br>
    <em>Likely follow-up ("Why?"):</em> "How do you close that endpoint-removal race?" → Combine an accurate <code>readinessProbe</code>, a short <code>preStop</code> sleep hook (giving <code>kube-proxy</code>/Ingress a few seconds to stop routing new traffic to the terminating Pod), proper <code>SIGTERM</code> graceful shutdown in Node.js/Spring Boot to drain in-flight connections, and sufficient <code>terminationGracePeriodSeconds</code> (default 30s). Separately, a <code>PodDisruptionBudget</code> (PDB — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Lesson 6.4</a>) solves a different concern: keeping a minimum number of Pods available during voluntary evictions such as node maintenance (<code>kubectl drain</code>); a Deployment <code>RollingUpdate</code> does not go through the Eviction API and is governed by <code>maxUnavailable</code> instead.<br>
    <em>Common mistake:</em> Assuming Kubernetes gives zero-downtime "out of the box" without configuring readiness probes and graceful shutdown in application code, or thinking a PDB controls Deployment rolling updates or endpoint sync lag.</li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Scenario:</strong> You are preparing for your OJT interview and want to verify the reconciliation loop and YAML tooling locally on your laptop before installing <code>kind</code> in Lesson 0.1.</p>
  <ol>
    <li>Open <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> and read every top-level key (<code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code>).</li>
    <li>Run the three local scripts from this lesson and compare their outputs:
      <pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs
node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs
node chay/k8s-0-8-bat-dau-tai-day/03-imperative-vs-declarative.mjs</code></pre>
    </li>
    <li>Copy <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> to a temporary file (for example <code>tmp/my-labflow.yaml</code>), change <code>replicas: 3</code> to <code>replicas: 4</code>, and run <code>node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs tmp/my-labflow.yaml</code> to watch Round 1 create 4 Pods across the two nodes.</li>
    <li>Write down (in 3 short sentences) which capstone project topic from Section 8 you choose and why your current single-VPS side project would — or would not — justify Kubernetes right now.</li>
  </ol>
  <p><strong>Done when:</strong> all three scripts exit cleanly with code <code>0</code>, Round 1 with your modified YAML prints <code>mong muốn=4, thực tế=4</code> (4 Pods across <code>kind-worker-1</code> and <code>kind-worker-2</code>), and you have picked your capstone project topic for the course.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kubernetes (K8s)</span><span class="v">Open-source container orchestration system born at Google (2014) and hosted by CNCF (2015) that automates deploying, scaling, and healing containerized apps across a cluster.</span></div>
  <div class="kv"><span class="k">Desired state &amp; Reconciliation loop</span><span class="v">You declare what should be running in YAML; controllers continuously compare actual cluster state against desired state and act to close any gap.</span></div>
  <div class="kv"><span class="k">Control Plane</span><span class="v">The cluster's brain: <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, and <code>kube-controller-manager</code>.</span></div>
  <div class="kv"><span class="k">Worker Node</span><span class="v">A Linux machine running your workloads via <code>kubelet</code>, a CRI container runtime (<code>containerd</code>/<code>CRI-O</code>), and <code>kube-proxy</code>.</span></div>
  <div class="kv"><span class="k">Pod</span><span class="v">Smallest deployable unit in Kubernetes: one or more containers sharing one IP address, network namespace, and volumes.</span></div>
  <div class="kv"><span class="k">Deployment</span><span class="v">Declarative controller managing ReplicaSets and Pods to maintain replica count, rolling updates, and rollbacks.</span></div>
  <div class="kv"><span class="k">Manifest (YAML)</span><span class="v">A declarative specification file describing Kubernetes API objects (<code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code>) stored in Git.</span></div>
  <div class="kv"><span class="k">CNCF (Cloud Native Computing Foundation)</span><span class="v">Vendor-neutral foundation under the Linux Foundation that hosts Kubernetes, Helm, Prometheus, Envoy, and containerd.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kubernetes is an operations manager for containers across multiple servers: you declare the <strong>desired state</strong> in YAML, and its <strong>reconciliation loops</strong> keep reality matched to that declaration.</li>
  <li>A cluster splits into the <strong>Control Plane</strong> (API server, etcd, scheduler, controllers) and <strong>Worker Nodes</strong> (kubelet, container runtime, kube-proxy) — nothing inside is magic.</li>
  <li>Born from Google's internal Borg system, open-sourced on 6 June 2014, and donated to CNCF with v1.0 on 21 July 2015, Kubernetes maintains 3 minor versions (1.35–1.37 as of 12/2026) with ~1-year support per minor release.</li>
  <li>Kubernetes complements Docker (it runs OCI images) rather than replacing it, and it does not make a single-VPS app faster — for <code>cuongthai.com</code>'s single 6 GB VPS, Docker Compose remains the right tool.</li>
  <li>Every chapter in this course builds one milestone of the <strong>LabFlow on Kubernetes</strong> capstone (or your chosen variant), backed by runnable manifests, simulations, and real <code>kind</code> commands.</li>
  <li>Next up: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Start here (2/2)</a> inspects famous real-world Kubernetes outages and gives you a clear checklist for when <em>not</em> to use Kubernetes.</li>
</ul>

<h3>📚 Full documentation &amp; references</h3>
<p><strong>Recommended books (read alongside the official docs):</strong> <em>"Kubernetes Up &amp; Running"</em> (Brendan Burns, Joe Beda, Kelsey Hightower et al.) for clear conceptual foundations, and <em>"Kubernetes Patterns"</em> (Bilgin Ibryam, Roland Huß) for reusable production design patterns.</p>

<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Official Documentation (Home)</span><span class="lc-sub">Primary reference for Concepts, Tasks, Tutorials, and API Reference.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Overview &amp; What is Kubernetes?</span><span class="lc-sub">Official explanation of what Kubernetes is, what it is not, and how container orchestration evolved.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Architecture</span><span class="lc-sub">Detailed breakdown of Control Plane components, Worker Nodes, and controllers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🎂</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Blog — 10 Years of Kubernetes (06/06/2024)</span><span class="lc-sub">Official milestone timeline from the first commit (06/06/2014) and v1.0/CNCF (21/07/2015) onward.</span></span>
</a>
<a class="link-card" href="https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Google Research — Large-scale cluster management at Google with Borg (EuroSys 2015)</span><span class="lc-sub">The foundational paper behind Kubernetes' cluster management and reconciliation design.</span></span>
</a>
<a class="link-card" href="https://www.cncf.io/projects/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">CNCF — Kubernetes Graduated Project</span><span class="lc-sub">Official Cloud Native Computing Foundation project page and governance overview.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Releases &amp; Support Policy</span><span class="lc-sub">Live table of currently supported minor versions and exact end-of-life dates.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Exact rules for supported version gaps between kubectl, kube-apiserver, and kubelet.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Kubernetes IN Docker</span><span class="lc-sub">Official documentation for the local multi-node cluster tool used throughout this course.</span></span>
</a>
<a class="link-card" href="https://k3d.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">k3d — Lightweight k3s in Docker</span><span class="lc-sub">Alternative lightweight local cluster tool if you prefer k3s over kind.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⛵</span>
  <span class="lc-body"><span class="lc-title">Helm Documentation</span><span class="lc-sub">Official package manager documentation for Kubernetes charts (Chapter 7).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Template-free YAML customization for dev/staging/prod overlays (Chapter 4).</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Argo CD Documentation</span><span class="lc-sub">Declarative GitOps continuous delivery controller for Kubernetes (Chapter 7).</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Gateway API</span><span class="lc-sub">Next-generation routing API succeeding Ingress (Chapter 3).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Curated public directory of real-world Kubernetes production outages and postmortems.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Datadog Engineering Postmortem (08/03/2023)</span><span class="lc-sub">Real multi-region Kubernetes/Cilium connectivity incident caused by a systemd security update.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Official security advisory for the API server privilege escalation vulnerability.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — CKA Certification (and CKAD pathway)</span><span class="lc-sub">Official exam domains, format, and registration details for hands-on Kubernetes certifications.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Nhập môn Kubernetes</span>
<h2>Trước lệnh kubectl đầu tiên: Kubernetes thật ra là gì, ra đời thế nào, và vì sao công ty dùng nó</h2>
<p class="lead">Bạn đã biết đóng gói ứng dụng bằng Docker và dựng cả bộ dịch vụ trên một máy chủ bằng Docker Compose. Bài này trả lời câu hỏi tiếp theo: chuyện gì xảy ra khi một máy không còn đủ — cách Kubernetes biến nhiều máy chủ thành một hệ thống tự lành vận hành theo trạng thái mong muốn, lịch sử từ Borg của Google tới CNCF, vị trí của Kubernetes bên cạnh Docker và VPS, cùng lộ trình dự án xuyên suốt khoá học.</p>
<p>Đây là bài 1/2 ở cửa vào của khoá học. Ở đây bạn nắm trọn bức tranh tổng thể: tư duy cốt lõi, kiến trúc hai tầng, lịch sử, các tổ chức lớn đang dùng, nghề nghiệp, phỏng vấn và dự án cuối khoá. Sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2) — Chuyện kinh dị với Kubernetes, và khi nào không cần nó</a>, bạn sẽ mổ xẻ các sự cố thật ngoài đời, thấy rõ vì sao đa số đồ án sinh viên nên ở lại với Docker Compose, và nhận nhịp học hợp lý. Sau đó <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> dựng cụm <code>kind</code> cục bộ và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2</a> soi chi tiết từng thành phần của cụm.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Bài 15.4: Từ Compose tới Kubernetes — và khi nào bạn KHÔNG cần nó</a>: bảng ánh xạ trực tiếp từ Docker Compose sang Kubernetes (Pod, Deployment, Service, ConfigMap, Secret, PVC), chạy thử <code>kompose convert</code>, và lý do một VPS chạy Compose vẫn là lựa chọn mặc định cho dự án nhỏ. Bài này không lặp lại bảng ánh xạ đó hay ví dụ Kompose; thay vào đó đi sâu vào <strong>tư duy trạng thái mong muốn &amp; vòng điều hoà</strong>, lịch sử từ Borg tới CNCF, các thành phần bên trong cụm, ai đang dùng ngoài đời, câu hỏi phỏng vấn và dự án xuyên suốt LabFlow.</p></div>

<h3>1. Kubernetes bằng hình ảnh đời thường — ban quản lý một chuỗi quán ăn</h3>
<p>Khi học Docker, bạn thường nghĩ ở mức từng container trên một máy chủ: đóng gói API Node.js vào image rồi chạy lên. Giờ hãy tưởng tượng quán ăn nhỏ của bạn mở rộng thành một <strong>chuỗi quán ăn có nhiều chi nhánh</strong> (nhiều máy chủ, gọi là <strong>node</strong> — nút máy chủ). Bạn không thể tự chạy qua từng bếp năm phút một lần để xem đầu bếp nào vừa nghỉ ốm, chi nhánh nào vừa mất điện, thực đơn dán tường đã đổi chưa, hay chi nhánh 2 đang quá tải trong khi chi nhánh 3 đang rảnh.</p>
<p><strong>Kubernetes</strong> (đọc kiểu <em>ku-bơ-nét-tít</em>, hay viết tắt là <strong>K8s</strong> — chữ K, tám chữ cái ở giữa, chữ s) chính là <strong>ban quản lý vận hành cho cả chuỗi quán ăn đó</strong>. Thay vì chạy đi ra lệnh lẻ tẻ kiểu mệnh lệnh (imperative — "hãy mở thêm 1 container A trên máy 2 ngay bây giờ"), bạn ghi ra một bản <strong>trạng thái mong muốn (desired state)</strong> bằng tệp YAML, đại ý: <em>"Mỗi lúc phải luôn có đủ 3 bản chạy của <code>labflow-api</code>, gắn sau một số tổng đài cố định, và khi đổi phiên bản thì thay người dần dần để không rớt khách."</em></p>
<p>Ngay khi bạn nộp bản hợp đồng đó, Kubernetes chạy mãi một <strong>vòng điều hoà (reconciliation loop)</strong>: quan sát thực tế → so với trạng thái mong muốn → tự hành động để kéo thực tế về khớp với mong muốn. Một đầu bếp gục (container chết), một chi nhánh mất điện (node hỏng), hay bạn sửa bản hợp đồng từ 3 lên 5 tổ bếp vào giờ cao điểm đăng ký phòng lab — ban quản lý tự phát hiện độ lệch và xử lý mà bạn không phải SSH vào từng máy làm tay.</p>

<div class="kv-grid">
  <div class="kv"><span class="k">Pod (đơn vị chạy nhỏ nhất)</span><span class="v">Một <strong>tổ bếp</strong> (đầu bếp chính + phụ bếp nếu cần, dùng chung một gian bếp và kho gia vị). Một Pod bọc một hoặc vài container gắn chặt, dùng chung mạng và ổ đĩa (volume).</span></div>
  <div class="kv"><span class="k">Deployment (bản triển khai)</span><span class="v"><strong>Hợp đồng nhân sự</strong>: "luôn giữ đủ N tổ bếp, và thay tổ cũ bằng tổ mới dần dần khi đổi công thức."</span></div>
  <div class="kv"><span class="k">Service (dịch vụ)</span><span class="v"><strong>Số tổng đài cố định</strong> của cả chuỗi. Nhân viên đổi ca liên tục (IP của Pod thay đổi mỗi lần tạo lại), nhưng khách chỉ cần gọi đúng một địa chỉ cố định là được nối tới tổ bếp đang khoẻ.</span></div>
  <div class="kv"><span class="k">Ingress / Gateway (cổng vào HTTP)</span><span class="v"><strong>Lễ tân toà nhà</strong> đứng ngay cửa chính: đọc tên miền và đường dẫn khách hỏi để chỉ khách lên đúng tầng (đúng Service).</span></div>
  <div class="kv"><span class="k">ConfigMap &amp; Secret (cấu hình &amp; bí mật)</span><span class="v"><strong>Thực đơn dán tường</strong> (cấu hình công khai) và <strong>phong bì đựng chìa khoá két</strong> (mật khẩu, token — lưu ý: base64 mặc định của Kubernetes chỉ là viết chữ theo bảng mã khác, ai mở ra cũng đọc được chứ chưa phải khoá két!).</span></div>
  <div class="kv"><span class="k">Probe (lượt thăm dò sức khoẻ)</span><span class="v"><strong>Quản lý ca</strong> đi hỏi hai câu tách biệt: "đã sẵn sàng nhận khách chưa?" (<code>readiness</code>) và "còn tỉnh táo làm việc hay đã treo rồi?" (<code>liveness</code>).</span></div>
  <div class="kv"><span class="k">Requests / Limits &amp; HPA</span><span class="v"><strong>Suất đăng ký trước và mức trần tối đa</strong> tài nguyên CPU/RAM mỗi tổ được ăn, đi kèm <strong>HPA (Horizontal Pod Autoscaler — bộ tự co giãn ngang)</strong> tự gọi thêm nhân viên thời vụ khi đông khách.</span></div>
  <div class="kv"><span class="k">RBAC &amp; NetworkPolicy</span><span class="v"><strong>Thẻ từ</strong> (RBAC — Role-Based Access Control: ai được mở phòng nào trên API cụm) và <strong>cửa nội bộ</strong> (NetworkPolicy — tổ bếp nào mới được phép gọi sang phòng cơ sở dữ liệu).</span></div>
  <div class="kv"><span class="k">Helm chart &amp; GitOps</span><span class="v"><strong>Bộ hồ sơ mở chi nhánh mẫu</strong> chỉ cần điền thông số (Helm), kết hợp giữ <strong>sổ quy định gốc ở trụ sở Git</strong> để cụm tự chép theo và báo ngay khi bị lệch (GitOps).</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng Kubernetes thay thế Docker hoặc làm ứng dụng chạy nhanh hơn.</strong> Kubernetes <em>không</em> thay thế ảnh container, và cũng không giúp câu SQL chậm hay route Express viết nặng chạy nhanh hơn. Mã của bạn vẫn đóng gói thành ảnh container chuẩn OCI (Open Container Initiative — chuẩn ảnh container mở, dựng từ Dockerfile trong CI). Bên dưới, Kubernetes chỉ ra lệnh cho trình chạy container (container runtime) như <code>containerd</code> hoặc <code>CRI-O</code> trên mỗi máy chạy các ảnh đó. Trên một máy chủ nhỏ duy nhất, cài Kubernetes còn làm tốn thêm RAM và CPU cho các thành phần điều khiển và mạng.</p></div>

<h3>2. Bạn đang ở đâu trong cụm — hai tầng kiến trúc và đường đi của một bản khai báo</h3>
<p>Mọi cụm Kubernetes — dù là cụm <code>kind</code> nhỏ gọn trên laptop hay cụm production trải rộng nhiều vùng trên AWS EKS / Google GKE — đều chia thành đúng hai phần rõ rệt. Bạn sẽ mổ xẻ sâu từng tiến trình ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2 — Kiến trúc cụm trong một hình</a>; ngay lúc này hãy nắm bản đồ khung để không thấy Kubernetes là hộp đen:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Control Plane (Trụ sở điều hành)</span><span class="lz-v">Đưa ra mọi quyết định toàn cụm: <strong>kube-apiserver</strong> (cửa chính duy nhất nhận mọi lệnh và YAML), <strong>etcd</strong> (kho dữ liệu khoá–giá trị phân tán lưu trạng thái mong muốn và thực tế của cả cụm), <strong>kube-scheduler</strong> (bộ lập lịch chọn máy cho Pod mới), và <strong>kube-controller-manager</strong> (chạy các vòng điều hoà cho Deployment, ReplicaSet, Node, Job…).</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Node (Các chi nhánh chạy việc)</span><span class="lz-v">Các máy chủ Linux (máy ảo hoặc máy vật lý) thật sự chạy container của bạn: <strong>kubelet</strong> (đại lý quản lý chi nhánh trên từng node, nhận việc từ API server và trông Pod), <strong>container runtime</strong> (<code>containerd</code> / <code>CRI-O</code> — trực tiếp bật container Linux), <strong>kube-proxy</strong> (giữ quy tắc mạng cho Service trên node), cùng tiện ích cụm như <strong>CoreDNS</strong> (phân giải tên miền nội bộ).</span></div>
</div>

<p>Khi bạn gửi một tệp YAML khai báo <em>"chạy 3 bản <code>labflow-api</code>"</em>, đây là đúng 6 chặng bàn giao bên trong cụm:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">kubectl → kube-apiserver</span><span class="lz-d">Bạn nộp tệp YAML qua <code>kubectl apply</code>. <strong>kube-apiserver</strong> xác thực danh tính, kiểm quyền RBAC, kiểm cấu trúc YAML rồi ghi trạng thái mong muốn xuống <strong>etcd</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Controller phát hiện độ lệch</span><span class="lz-d"><strong>kube-controller-manager</strong> lắng nghe sự kiện từ API server. Bộ điều khiển Deployment &amp; ReplicaSet thấy <code>mong muốn = 3</code> còn <code>thực tế = 0</code>, nên tạo ra 3 bản ghi Pod chưa gán máy.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">kube-scheduler chọn node</span><span class="lz-d"><strong>kube-scheduler</strong> thấy Pod chưa có node, lọc các máy còn đủ CPU/RAM và khớp quy tắc, chấm điểm ứng viên rồi gán từng Pod vào một worker node.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">kubelet + runtime bật container</span><span class="lz-d"><strong>kubelet</strong> trên máy được chọn thấy Pod được giao cho mình, gọi <code>containerd</code> kéo ảnh OCI về, bật container, chạy các probe kiểm sức khoẻ và báo trạng thái ngược lên API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">kube-proxy &amp; CoreDNS nối lưu lượng</span><span class="lz-d">Khi Pod qua bài kiểm readiness, IP của nó được đưa vào danh sách endpoint của Service. <strong>CoreDNS</strong> phân giải tên Service trong cụm, còn <strong>kube-proxy</strong> đẩy lưu lượng tới đúng các Pod đang khoẻ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Theo dõi liên tục &amp; tự lành</span><span class="lz-d">Vòng điều hoà không bao giờ ngủ. Nếu một Pod bị xoá, ReplicaSet tạo Pod bù ngay lập tức. Nếu cả một worker node sập, Kubernetes đợi node bị đánh dấu không liên lạc được rồi hết hạn mặc định <code>tolerationSeconds=300</code> (5 phút) mới đuổi Pod khỏi node hỏng và xếp bản thay lên node còn sống.</span></div>
</div>

<p><strong>Nếu… thì sao?</strong> Hãy hỏi ngay hai tình huống để không bị đánh lừa bởi lời quảng cáo "tự lành trong tích tắc":</p>
<ul>
  <li><em>Nếu một container bên trong Pod chết (văng lỗi hay OOM) thì sao?</em> Trên node vẫn khoẻ, <strong>kubelet</strong> khởi động lại container ngay tại chỗ (nếu cứ chết liên tục thì giãn thời gian chờ luỹ thừa 10 giây, 20 giây, 40 giây… trần 300 giây — đó là trạng thái <code>CrashLoopBackOff</code> quen thuộc sẽ gỡ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">Bài 9.1</a>).</li>
  <li><em>Nếu mất điện hẳn cả một worker node thì sao?</em> Pod <strong>KHÔNG</strong> được dựng bù ngay tức khắc. Trước tiên node controller chờ một nhịp trước khi đánh dấu trạng thái node là <code>NotReady</code>; sau đó mọi Pod đều được Kubernetes tự gắn sẵn toleration (dung sai chịu đựng) khớp với taint (dấu cách ly) <code>node.kubernetes.io/not-ready</code> và <code>node.kubernetes.io/unreachable</code> (hiệu lực <code>NoExecute</code>) có <code>tolerationSeconds=300</code> (<strong>5 phút</strong>). Hết 5 phút đó Pod mới bị đuổi để ReplicaSet dựng bù sang node khác — đó là lý do ứng dụng production phải chạy nhiều bản sao rải trên nhiều node.</li>
</ul>

<h3>3. Lịch sử ra đời — từ Borg của Google tới Kubernetes 2014, CNCF và năm 2026</h3>
<p>Kubernetes không tự dưng xuất hiện. Nó là hậu duệ mã nguồn mở đúc kết hơn một thập kỷ kinh nghiệm quản lý cụm máy khổng lồ bên trong Google:</p>
<ul>
  <li><strong>Giữa thập niên 2000 → 2015 — Hệ thống Borg (và Omega) của Google:</strong> Bên trong Google, hệ quản lý cụm <strong>Borg</strong> điều phối hàng trăm nghìn tác vụ trên những dàn máy khổng lồ, chia sẻ tài nguyên qua Linux cgroups và tự động điều hoà trạng thái mong muốn. Google công bố bài báo kinh điển <em>"Large-scale cluster management at Google with Borg"</em> tại hội nghị EuroSys 2015 (có thẻ nguồn ở cuối bài), ghi lại đúng các ý tưởng nền tảng — nhóm tiến trình, nhãn (label), khai báo trạng thái, tự phục hồi — đã định hình Kubernetes.</li>
  <li><strong>Ngày 06/06/2014 — Commit đầu tiên trên GitHub:</strong> Các kỹ sư Google (trong đó có Joe Beda, Brendan Burns, Craig McLuckie) công bố commit mã nguồn mở đầu tiên của Kubernetes gồm <strong>250 tệp</strong>. Tên gọi bắt nguồn từ tiếng Hy Lạp nghĩa là <em>"người lái tàu"</em> (helmsman) — người cầm lái con tàu chở đầy các thùng container.</li>
  <li><strong>Ngày 21/07/2015 — Kubernetes v1.0 &amp; trao tặng CNCF:</strong> Kubernetes chạm mốc v1.0, đồng thời Google tặng dự án cho một tổ chức trung lập mới lập dưới mái nhà Linux Foundation: <strong>CNCF (Cloud Native Computing Foundation — Quỹ Điện toán Đám mây Gốc)</strong>. Quyết định trung lập hoá này là bước ngoặt: AWS, Microsoft Azure, Google Cloud, Red Hat và hàng nghìn doanh nghiệp cùng đầu tư vào một chuẩn API chung thay vì bị trói vào một hãng duy nhất.</li>
  <li><strong>Các mốc hiện đại bạn cần biết tính đến cuối 2026:</strong>
    <ul>
      <li><strong>v1.24 (2022) — Gỡ bỏ <code>dockershim</code>:</strong> Kubernetes ngừng nói chuyện trực tiếp với Docker Engine và gọi qua chuẩn CRI (Container Runtime Interface — giao diện trình chạy container) tới <code>containerd</code> hoặc <code>CRI-O</code>. Ảnh dựng bằng Docker vẫn chạy y hệt vì theo chuẩn mở OCI.</li>
      <li><strong>v1.25 — Gỡ PodSecurityPolicy:</strong> thay bằng <strong>Pod Security Admission</strong> tích hợp sẵn với ba mức rõ ràng (<code>privileged</code>, <code>baseline</code>, <code>restricted</code> — học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">Bài 8.3</a>).</li>
      <li><strong>v1.33 — Sidecar gốc đạt trạng thái ổn định (stable):</strong> init container đặt <code>restartPolicy: Always</code> (xuất hiện từ v1.28) đã ổn định, giải quyết bài toán tắt gọn container phụ chạy song song.</li>
      <li><strong>Tháng 03/2026 — Ingress NGINX ngừng bảo trì:</strong> ngày 11/11/2025, SIG Network và nhóm bảo mật của Kubernetes thông báo <code>Ingress NGINX</code> chỉ còn duy trì tới <strong>03/2026</strong>, sau đó không còn bản phát hành, sửa lỗi hay vá bảo mật mới. Hệ thống đang chạy vẫn hoạt động, nhưng dự án mới được hướng sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> (<code>gateway.networking.k8s.io/v1</code>) hoặc các controller khác còn được bảo trì.</li>
      <li><strong>Nhịp phát hành tính đến tháng 12/2026:</strong> dự án duy trì <strong>3 bản minor mới nhất</strong> là <code>1.37</code>, <code>1.36</code> và <code>1.35</code> (bản vá mới nhất <code>1.37.3</code> ra ngày 25/11/2026). Từ bản 1.19, mỗi bản minor chỉ được vá khoảng <strong>1 năm</strong> (hết hỗ trợ: <code>1.35</code> → 28/02/2027, <code>1.36</code> → 28/06/2027, <code>1.37</code> → 28/10/2027). Chính con số này giải thích vì sao nâng cấp cụm là công việc định kỳ không thể né ở mọi công ty.</li>
    </ul>
  </li>
</ul>

<h3>4. Chạy thử từng bước — nhìn tận mắt manifest thật và vòng điều hoà</h3>
<p>Lý thuyết suông rất mau quên nếu bạn không thấy đầu ra thật. Trên máy soạn (macOS arm64, Node <code>v26.8.1</code>, <code>kubectl v1.34.1</code>) <strong>không có cụm Kubernetes đang chạy</strong>, nên bài tách rạch ròi: phần chạy thật ngay trên máy bạn không cần cụm (sinh manifest bằng kubectl client + mô phỏng Node đọc chính tệp YAML) và phần lệnh bạn sẽ gõ trên cụm <code>kind</code> thật sau <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>.</p>

<h4>Bước 1 — Kiểm tra kubectl client và sinh manifest Deployment thật (chạy thật, không cần cụm)</h4>
<p>Ngay cả khi chưa có cụm, lệnh <code>kubectl create … --dry-run=client -o yaml</code> vẫn sinh ra tệp YAML hợp lệ theo đúng cấu trúc của Kubernetes. Chạy tệp <code>chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs</code> để xem phiên bản client, sinh manifest nháp, và dùng <code>js-yaml</code> kiểm lại tệp <code>labflow-api.yaml</code> đã làm gọn:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs</span>
<span class="tok-comment">// Chạy kubectl client (không cần cụm) để xem phiên bản và sinh manifest Deployment thật,</span>
<span class="tok-comment">// rồi kiểm lại cả manifest sinh ra và tệp labflow-api.yaml bằng js-yaml.</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const clientVer = execFileSync('kubectl', ['version', '--client'], {
  env,
  encoding: 'utf8',
}).trim();
console.log('=== kubectl version --client ===');
console.log(clientVer);

const generated = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27', '--replicas=3', '--port=3000',
    '--dry-run=client', '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
).trim();

console.log('&#92;n=== Manifest sinh bởi kubectl --dry-run=client ===');
console.log(generated);

const savedRaw = fs.readFileSync(
  'chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml',
  'utf8'
);
const doc = yaml.load(savedRaw);
const c0 = doc.spec.template.spec.containers[0];
console.log('&#92;n=== Kiểm tệp labflow-api.yaml bằng js-yaml ===');
console.log(
  &#96;OK: &#36;{doc.apiVersion} | &#36;{doc.kind}/&#36;{doc.metadata.name} | namespace=&#36;{doc.metadata.namespace} | replicas=&#36;{doc.spec.replicas} | image=&#36;{c0.image}&#96;
);</code></pre>

<div class="out">=== kubectl version --client ===
Client Version: v1.34.1
Kustomize Version: v5.7.1

=== Manifest sinh bởi kubectl --dry-run=client ===
apiVersion: apps/v1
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

=== Kiểm tệp labflow-api.yaml bằng js-yaml ===
OK: apps/v1 | Deployment/labflow-api | namespace=labflow-dev | replicas=3 | image=nginx:1.27</div>

<p>Hãy để ý một bài học thực tế nằm ngay dòng 2 của output thật trên: <strong><code>Client Version: v1.34.1</code></strong>. Vì các bản Kubernetes đang được hỗ trợ tính đến tháng 12/2026 là <code>1.35</code>, <code>1.36</code> và <code>1.37</code>, nên bản <code>kubectl 1.34.1</code> trên máy soạn <strong>đã hết hỗ trợ</strong>! Theo chính sách lệch phiên bản chính thức (version skew policy), <code>kubectl</code> chỉ được hỗ trợ trong phạm vi <strong>±1 bản minor</strong> so với <code>kube-apiserver</code> (tức <code>1.34</code> chỉ hợp tối đa tới cụm <code>1.35</code>, không được dùng chính thức với cụm <code>1.37</code>). Đó là minh chứng sống cho việc giữ đồng bộ phiên bản khi đi làm.</p>

<p>Dưới đây là tệp manifest gọn <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> mà chương trình vừa kiểm xong (ta ghim ảnh <code>nginx:1.27</code> làm ảnh mẫu nhẹ — tuyệt đối không dùng <code>latest</code>; sang các chương sau bạn thay bằng ảnh API Node.js thật của LabFlow):</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
  labels:
    app: labflow-api
spec:
  replicas: 3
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
            - containerPort: 3000</code></pre>

<h4>Bước 2 — Xem vòng điều hoà đọc chính tệp YAML của bạn (mô phỏng Node)</h4>
<p>Chương trình <code>chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs</code> đọc <strong>đúng tệp <code>labflow-api.yaml</code> ở trên</strong> bằng <code>js-yaml</code> và chạy 4 vòng điều hoà theo đúng nguyên lý controller trong tài liệu Kubernetes.</p>
<p><strong>Phạm vi trung thực của mô phỏng:</strong> giữ đúng cốt lõi của vòng điều hoà trạng thái mong muốn–thực tế (tạo 3 Pod rải lên 2 worker node, tự tạo Pod bù khi một Pod biến mất, mở rộng lên 5 và thu gọn về 2). Mô phỏng cố ý bỏ qua <code>etcd</code> thật, mạng CNI (Container Network Interface — chuẩn plugin nối mạng giữa các Pod trên nhiều node), bước kéo ảnh container, chấm điểm tài nguyên của scheduler, thứ tự chọn Pod khi thu nhỏ của ReplicaSet, và thời gian chờ 5 phút (<code>tolerationSeconds=300</code>) khi mất hẳn một node.</p>

<pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/controller/

Đọc manifest: chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml (Deployment/labflow-api, replicas=3, image=nginx:1.27)

--- Vòng 1: Áp manifest lần đầu lên cụm trống ---
  [Trước điều hoà] mong muốn=3, thực tế=0 -&gt; (trống)
  Hành động: TẠO labflow-api-pod-1 (nginx:1.27) -&gt; xếp lên kind-worker-1
  Hành động: TẠO labflow-api-pod-2 (nginx:1.27) -&gt; xếp lên kind-worker-2
  Hành động: TẠO labflow-api-pod-3 (nginx:1.27) -&gt; xếp lên kind-worker-1
  [Sau điều hoà  ] mong muốn=3, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-2@kind-worker-2, labflow-api-pod-3@kind-worker-1

[Sự cố] labflow-api-pod-2 trên kind-worker-2 vừa biến mất!

--- Vòng 2: Vòng điều hoà phát hiện thiếu Pod và tự bù ---
  [Trước điều hoà] mong muốn=3, thực tế=2 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1
  Hành động: TẠO labflow-api-pod-4 (nginx:1.27) -&gt; xếp lên kind-worker-2
  [Sau điều hoà  ] mong muốn=3, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2

[Thay đổi khai báo] Sửa spec.replicas -&gt; 5

--- Vòng 3: Mở rộng ngang (scale out) theo khai báo mới ---
  [Trước điều hoà] mong muốn=5, thực tế=3 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2
  Hành động: TẠO labflow-api-pod-5 (nginx:1.27) -&gt; xếp lên kind-worker-1
  Hành động: TẠO labflow-api-pod-6 (nginx:1.27) -&gt; xếp lên kind-worker-2
  [Sau điều hoà  ] mong muốn=5, thực tế=5 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2, labflow-api-pod-5@kind-worker-1, labflow-api-pod-6@kind-worker-2

[Thay đổi khai báo] Sửa spec.replicas -&gt; 2

--- Vòng 4: Thu gọn (scale in) để tiết kiệm tài nguyên ---
  [Trước điều hoà] mong muốn=2, thực tế=5 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1, labflow-api-pod-4@kind-worker-2, labflow-api-pod-5@kind-worker-1, labflow-api-pod-6@kind-worker-2
  Hành động: XOÁ labflow-api-pod-6 trên kind-worker-2 (dư bản sao)
  Hành động: XOÁ labflow-api-pod-5 trên kind-worker-1 (dư bản sao)
  Hành động: XOÁ labflow-api-pod-4 trên kind-worker-2 (dư bản sao)
  [Sau điều hoà  ] mong muốn=2, thực tế=2 -&gt; labflow-api-pod-1@kind-worker-1, labflow-api-pod-3@kind-worker-1</div>

<h4>Bước 3 — Vì sao khai báo (declarative) ăn đứt script mệnh lệnh khi hai lần deploy nổ sát nhau</h4>
<p>Tại sao các đội kỹ thuật sẵn sàng viết YAML khai báo thay vì dùng bash script gọi lệnh từng bước? Chạy <code>03-imperative-vs-declarative.mjs</code> để nhìn thẳng chuyện gì xảy ra khi cùng một thao tác bị kích hoạt hai lần liên tiếp:</p>

<pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/03-imperative-vs-declarative.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — so sánh mệnh lệnh (imperative) vs khai báo (declarative) theo kubernetes.io/docs/concepts/overview/working-with-objects/

--- Cách A: Script mệnh lệnh (không kiểm trạng thái hiện tại) ---
[Mệnh lệnh] Lần gọi "push-1": đang chạy 3 container (api-push-1-1, api-push-1-2, api-push-1-3)
[Mệnh lệnh] Lần gọi "push-2": đang chạy 6 container (api-push-1-1, api-push-1-2, api-push-1-3, api-push-2-1, api-push-2-2, api-push-2-3)

--- Cách B: Khai báo YAML + vòng điều hoà (tính luỹ đẳng) ---
[Khai báo]  Lần apply "apply-1" (replicas=3): đang chạy 3 Pod (labflow-api-1, labflow-api-2, labflow-api-3)
[Khai báo]  Lần apply "apply-2" (replicas=3): đang chạy 3 Pod (labflow-api-1, labflow-api-2, labflow-api-3)</div>

<p>Tính chất đó gọi là <strong>tính luỹ đẳng (idempotency)</strong>: nộp cùng một bản YAML khai báo hai lần (hay mười lần) đều hội tụ về đúng 3 Pod, không sinh container thừa hay mồ côi như một script mệnh lệnh chạy mù.</p>

<h4>Bước 4 — Chạy trên cụm kind thật của bạn (sau khi hoàn thành Bài 0.1)</h4>
<p>Sau khi bạn dựng cụm <code>kind</code> cục bộ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>, bạn có thể áp thẳng đúng tệp <code>labflow-api.yaml</code> này lên cụm thật của mình:</p>

<pre><code class="language-bash">kubectl create namespace labflow-dev
kubectl apply -f chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml
kubectl get pods -n labflow-dev -o wide
<span class="tok-comment"># Xoá thử một Pod với --wait=false (tránh lệnh chặn chờ xoá xong) rồi xem cụm tự bù ngay</span>
<span class="tok-comment"># (hoặc mở sẵn "kubectl get pods -n labflow-dev -w" ở cửa sổ terminal thứ hai trước khi xoá):</span>
kubectl delete pod -n labflow-dev &lt;ten-pod-that&gt; --wait=false
kubectl get pods -n labflow-dev -w</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl get pods -n labflow-dev -o wide</code> liệt kê 3 Pod có tên bắt đầu bằng <code>labflow-api-</code>, lần lượt lên <code>STATUS: Running</code> và <code>READY: 1/1</code>, phân bổ trên các worker node với địa chỉ IP riêng. Sau khi bạn xoá một Pod với <code>--wait=false</code> (để <code>kubectl delete</code> trả dấu nhắc ngay thay vì mặc định chờ Pod cũ xoá hẳn — hoặc theo dõi sẵn bằng <code>-w</code> ở terminal thứ hai), cửa sổ theo dõi <code>-w</code> cho thấy Pod bị xoá chuyển sang <code>Terminating</code> đồng thời một Pod mới tinh (hậu tố 5 ký tự khác hẳn) lập tức được tạo đi qua <code>Pending</code> → <code>ContainerCreating</code> → <code>Running</code> (<code>READY 1/1</code>). <strong>Đạt khi:</strong> ngay sau khi xoá một Pod bạn vẫn thấy đủ 3 Pod khoẻ trong <code>labflow-dev</code>, và Pod mới có hậu tố tên mới cùng IP mới.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa tệp trực tiếp bên trong Pod đang chạy giống thói quen trên VPS.</strong> Người mới chuyển từ VPS hay chạy <code>kubectl exec</code> vào Pod rồi sửa cấu hình hoặc cài thêm gói bằng tay. Ngay khi Pod đó crash, bị thu gọn, hoặc chuyển sang node khác, Kubernetes tạo lại container mới tinh từ ảnh và tệp YAML — mọi chỉnh sửa tay biến mất sạch. Hãy coi Pod là thứ dùng rồi thay: muốn sửa gì thì sửa Dockerfile hoặc tệp YAML trong Git rồi áp lại sạch sẽ.</p></div>

<h3>5. Kubernetes khác gì và nối thế nào với Docker, VPS, Nginx, CI/CD và các khoá lân cận</h3>
<p>Kubernetes nằm ở giao điểm của gần như mọi kỹ năng hạ tầng trên web. Đừng học nó tách rời — đây là bản đồ quan hệ trực tiếp giữa khoá này với các công nghệ và khoá lân cận:</p>

<table>
  <thead>
    <tr><th>Công nghệ / Khoá học</th><th>Quan hệ với Kubernetes</th><th>Học ở đâu trên web</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Docker &amp; Compose</strong></td><td><strong>Nền bắt buộc.</strong> Docker đóng gói ảnh OCI và chạy container trên một máy; Kubernetes điều phối và tự lành chính các ảnh đó trên nhiều máy.</td><td><a href="/courses/docker">Docker</a> (đặc biệt <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Bài 15.4</a>)</td></tr>
    <tr><td><strong>Deploy lên một VPS</strong></td><td><strong>Lựa chọn thực tế cho dự án nhỏ.</strong> Một VPS + Compose rẻ và gọn hơn nhiều; Kubernetes tự động hoá việc chạy nhiều máy khi một VPS không còn gánh nổi.</td><td><a href="/courses/deploy-vps">Deploy lên VPS</a> (<a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Bài 14.3</a>)</td></tr>
    <tr><td><strong>Nginx (reverse proxy)</strong></td><td><strong>Cùng tư duy định tuyến &amp; TLS.</strong> Bên trong Kubernetes, Ingress controller hay Gateway đóng đúng vai trò cửa vào mà Nginx đang làm trước Docker Compose.</td><td><a href="/courses/nginx">Nginx</a></td></tr>
    <tr><td><strong>GitHub Actions (CI/CD)</strong></td><td><strong>Đường ống phía trước.</strong> CI chạy test, build và đẩy ảnh OCI lên registry, rồi cập nhật tag/digest trong Git để cụm (hoặc Argo CD) triển khai.</td><td><a href="/courses/github-actions">GitHub Actions</a></td></tr>
    <tr><td><strong>Giám sát &amp; Log</strong></td><td><strong>Đôi mắt nhìn vào trong cụm.</strong> Prometheus thu chỉ số của Pod, <code>metrics-server</code> cấp dữ liệu cho HPA, và hệ thống gom log giữ lại log trước khi Pod biến mất.</td><td><a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> · <a href="/courses/log-tu-a-den-z">Log từ A–Z</a> (<a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Bài 13.2</a>)</td></tr>
    <tr><td><strong>Cloud AWS / Managed Cloud</strong></td><td><strong>Nơi đặt cụm production thật.</strong> Các hãng đám mây vận hành hộ Control Plane (AWS EKS, Google GKE, Azure AKS) đi kèm Load Balancer, ổ đĩa và IAM.</td><td><a href="/courses/cloud-aws">Cloud Fundamentals (AWS)</a></td></tr>
    <tr><td><strong>Hệ phân tán</strong></td><td><strong>Lý thuyết bên dưới.</strong> Giải thích vì sao <code>etcd</code> dùng thuật toán đồng thuận Raft, số nút lẻ (3 hoặc 5) để giữ đa số (quorum), và lỗi tách cụm (split-brain).</td><td>Sẽ học kỹ ở <a href="/courses/distributed-systems">Distributed Systems</a></td></tr>
    <tr><td><strong>Vận hành hệ thống lớn</strong></td><td><strong>Tư duy vận hành tổng quát.</strong> SLO (mục tiêu độ tin cậy), ngân sách lỗi, phát hành canary và khôi phục thảm hoạ (DR) độc lập với từng công cụ.</td><td>Sẽ học kỹ ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a></td></tr>
    <tr><td><strong>Bảo mật Cloud &amp; Container</strong></td><td><strong>Gia cố bảo mật chuyên sâu.</strong> Ký chuỗi cung ứng, phát hiện xâm nhập lúc chạy và phòng thủ cụm nâng cao vượt ngoài phạm vi Chương 8.</td><td>Sẽ học kỹ ở <a href="/courses/cloud-container-security">Bảo mật Cloud, Container &amp; Kubernetes</a></td></tr>
    <tr><td><strong>Infrastructure as Code</strong></td><td><strong>Dựng chính cái cụm đó.</strong> Terraform tạo VPC, cụm EKS/GKE và nhóm worker node trước khi manifest Kubernetes đưa ứng dụng của bạn lên chạy.</td><td>Sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a></td></tr>
  </tbody>
</table>

<h3>6. Ai đang dùng Kubernetes ngoài đời — góc kẻ xấu và đối chiếu với cuongthai.com</h3>
<p>Kubernetes trở thành lớp hạ tầng chung của ngành phần mềm hiện đại vì các tổ chức lớn cần cách vận hành tự động, đồng nhất trên hàng trăm tới hàng nghìn dịch vụ mà không lệ thuộc một nhà cung cấp duy nhất:</p>
<ul>
  <li><strong>Google:</strong> phát triển hệ thống Borg nội bộ (bài báo EuroSys 2015), đồng sáng lập Kubernetes năm 2014 và cung cấp nền tảng Google Kubernetes Engine (GKE).</li>
  <li><strong>Hệ sinh thái CNCF:</strong> Kubernetes là dự án đầu tiên được tặng cho CNCF và đạt trạng thái tốt nghiệp (graduated — <code>cncf.io/projects/kubernetes/</code>), kéo theo cả hệ sinh thái chuẩn chung (Prometheus, Helm, Argo CD, Envoy, containerd).</li>
  <li><strong>Datadog:</strong> vận hành hạ tầng Kubernetes đa vùng quy mô lớn kết hợp mạng Cilium — được chính đội kỹ thuật Datadog công khai mổ xẻ trong bài postmortem ngày 08/03/2023 (link ở cuối bài).</li>
  <li><strong>Reddit:</strong> chạy hệ thống production quy mô lớn trên Kubernetes — được ghi nhận công khai qua phân tích sự cố "Pi-Day" ngày 14/03/2023 (liệt kê trong danh mục <code>k8s.af</code>).</li>
  <li><strong>Các hãng đám mây &amp; công ty phần mềm / outsourcing:</strong> cả AWS (EKS), Google Cloud (GKE) và Microsoft Azure (AKS) đều cung cấp Kubernetes được quản lý; các công ty gia công phần mềm lớn như FPT Software và nhiều công ty sản phẩm thường xuyên chạy dự án khách hàng doanh nghiệp nhiều môi trường trên cụm managed Kubernetes.</li>
</ul>

<div class="callout danger"><p><strong>Góc kẻ xấu — CVE-2018-1002105 (lỗi leo thang quyền qua API server, tháng 12/2018):</strong> Vì <code>kube-apiserver</code> là cánh cửa điều khiển duy nhất của cả cụm, một lỗ hổng ở đó ảnh hưởng tới toàn bộ hệ thống. Trong CVE-2018-1002105 (ghi nhận tại issue chính thức <code>kubernetes/kubernetes#71411</code>), lỗi xử lý yêu cầu nâng cấp kết nối (connection upgrade) ở API server cho phép leo thang quyền mức nghiêm trọng cao, gửi yêu cầu đặc quyền thẳng tới backend. <strong>Cách phòng thủ bắt buộc:</strong> (1) không bao giờ phơi cổng <code>kube-apiserver</code> ra Internet công cộng không có lớp bảo vệ/VPN; (2) lên lịch nâng cấp cụm định kỳ trong cửa sổ hỗ trợ ~1 năm để luôn có bản vá bảo mật; và (3) áp dụng quyền tối thiểu RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1</a>) cùng cô lập mạng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Bài 8.2</a>). Hai sự cố vận hành kinh điển của Reddit Pi-Day 2023 và Datadog 2023 sẽ được phân tích kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Bài 0.9</a>.</p></div>

<div class="note-ct">
  <p><strong>Đối chiếu thẳng với <code>cuongthai.com</code> (một VPS 6 GB RAM + Docker Compose):</strong> Hiện tại <code>cuongthai.com</code> chạy Cloudflare → nginx → Docker Compose (Next.js + Express + PostgreSQL + Redis) trên một VPS 6 GB, build ảnh ở máy nhà rồi VPS chỉ kéo về tráo. Đặt những việc làm tay và sự cố thật của <code>cuongthai.com</code> lên bàn cân để thấy Kubernetes giải được gì và <em>KHÔNG</em> giải được gì:</p>
  <table>
    <thead>
      <tr><th>Việc làm tay / sự cố thật ở cuongthai.com</th><th>Kubernetes có tự chặn được không?</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>Tráo container bằng tay &amp; khởi động lại khi chết</strong></td><td><strong>Có.</strong> Deployment + cập nhật cuốn chiếu (RollingUpdate) + kubelet tự làm trơn tru trên nhiều node.</td></tr>
      <tr><td><strong>18/08/2026 — Nhầm Dockerfile (Alpine/musl với Prisma glibc) làm API chết 502 khoảng bảy phút</strong></td><td><strong>Chặn được bước rớt 502 khi rollout.</strong> Nếu đặt <code>readinessProbe</code> đúng, Kubernetes giữ nguyên Pod cũ chạy khi Pod mới hỏng readiness — người dùng không ăn 502. Nhưng Kubernetes <em>không</em> sửa hộ Dockerfile sai; bạn vẫn phải có bước kiểm ảnh trong CI trước khi đẩy.</td></tr>
      <tr><td><strong>03/07 &amp; 06/07/2026 — Hai deploy khi push đua nhau (lỗi 500 lệch schema &amp; Exited 137 + container mồ côi)</strong></td><td><strong>Chặn được một phần.</strong> YAML khai báo + GitOps tránh hai script mù đẻ ra container mồ côi. Tuy nhiên thứ tự chạy migration CSDL vẫn đòi hỏi kỷ luật riêng (Job trước deploy hoặc migration tương thích ngược).</td></tr>
      <tr><td><strong>18/08/2026 — Đĩa VPS tụt còn 1,8 GB (<code>no space left on device</code>) &amp; cron dọn đĩa hằng tuần</strong></td><td><strong>Không phải phép màu.</strong> kubelet có cơ chế tự dọn ảnh cũ và đuổi Pod khi áp lực đĩa cao — nghĩa là nếu bỏ quên giám sát đĩa hay build trực tiếp trên node chạy thật, ứng dụng vẫn bị đuổi khỏi máy.</td></tr>
    </tbody>
  </table>
  <p><strong>Kết luận thực tế cho <code>cuongthai.com</code>:</strong> trên một VPS 6 GB duy nhất, dựng cả Control Plane Kubernetes sẽ ngốn RAM vô ích và thêm gánh nặng vận hành etcd, chứng chỉ, mạng CNI, nâng cấp hằng năm mà không thu được lợi ích nhiều máy. Một VPS + Docker Compose + script deploy có chốt và smoke-test vẫn là lựa chọn đúng cho tới khi lưu lượng, quy mô đội ngũ hoặc yêu cầu chịu lỗi nhiều máy đòi hỏi phải bước sang cụm.</p>
</div>

<h3>7. Cần kiến thức nền gì, học xong làm được gì, nghề nghiệp và bản đồ khoá học</h3>
<p><strong>Kiến thức nền cần trước khi học khoá này:</strong></p>
<ul>
  <li><strong>Bắt buộc vững:</strong> <a href="/courses/docker">Docker</a> &amp; Docker Compose (image, container, volume, mạng, registry), <a href="/courses/linux-bash">Linux &amp; Bash</a> cơ bản (tiến trình, cổng, quyền tệp, đọc YAML/JSON), và <a href="/courses/git">Git</a>.</li>
  <li><strong>Nên có sẵn để học nhanh hơn:</strong> <a href="/courses/networking-for-developers">Mạng cho lập trình viên</a> (TCP, DNS, HTTP, TLS), <a href="/courses/nginx">Nginx</a> (tư duy reverse proxy), <a href="/courses/deploy-vps">Deploy lên VPS</a>, và từng viết ít nhất một backend bằng <a href="/courses/nodejs">Node.js</a> hoặc <a href="/courses/spring-boot">Spring Boot</a>.</li>
</ul>

<p><strong>Học xong khoá này bạn làm được gì?</strong> Tự đọc và viết manifest sạch chuẩn sản xuất (Pod, Deployment, Service, Ingress/Gateway, ConfigMap, Secret, PVC, StatefulSet); thực hiện cập nhật cuốn chiếu và quay lui an toàn; cấu hình probe readiness/liveness/startup, request/limit tài nguyên, tự co giãn HPA, tắt êm (<code>SIGTERM</code> + <code>preStop</code>) và <code>PodDisruptionBudget</code> (PDB — ngân sách gián đoạn Pod khi rút cạn/bảo trì node); đóng gói ứng dụng bằng Kustomize và Helm; triển khai theo mô hình GitOps với Argo CD; khoá chặt namespace bằng RBAC, NetworkPolicy và Pod Security Standards; gỡ lỗi có hệ thống các ca <code>Pending</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code>, <code>OOMKilled</code>; và tính được chi phí thật của cụm managed để quyết định lúc nào <em>không</em> nên dùng Kubernetes.</p>

<p><strong>Vị trí việc làm và chứng chỉ:</strong></p>
<ul>
  <li><strong>Backend Developer (Node.js / Java):</strong> khi đi thực tập OJT và đi làm ở các công ty outsourcing (như FPT Software) hay công ty sản phẩm, bạn rất hay phải đưa dịch vụ của mình lên cụm dev/staging của đội, tự đọc log Pod, sửa lỗi probe hoặc giới hạn RAM <code>OOMKilled</code>, và gửi PR sửa tệp Helm/Kustomize.</li>
  <li><strong>DevOps / Platform Engineer &amp; SRE (Site Reliability Engineer — kỹ sư độ tin cậy hệ thống):</strong> phụ trách vòng đời cụm, luồng GitOps, tự co giãn, bảo mật cụm, hệ thống giám sát và trực sự cố.</li>
  <li><strong>Chứng chỉ thực hành uy tín:</strong> Linux Foundation tổ chức kỳ thi làm trực tiếp trên terminal — <strong>CKAD</strong> (Certified Kubernetes Application Developer, hợp cho lập trình viên đưa app lên cụm) và <strong>CKA</strong> (Certified Kubernetes Administrator, hợp cho người quản trị cụm). <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">Bài 10.4</a> phân tích chi tiết xem có đáng thi không và cách ôn hiệu quả.</li>
</ul>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Trước khoá này (Nền tảng)</div><div class="lz-nsub"><a href="/courses/docker">Docker</a> · <a href="/courses/linux-bash">Linux &amp; Bash</a> · <a href="/courses/networking-for-developers">Mạng cho dev</a> · <a href="/courses/deploy-vps">Deploy lên VPS</a> · <a href="/courses/nginx">Nginx</a> · Lộ trình: <a href="/roadmap/docker">/roadmap/docker</a>, <a href="/roadmap/backend">/roadmap/backend</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Trong khoá Kubernetes (Chương 0–11)</div><div class="lz-nsub">Mục 0 (Vì sao &amp; cụm kind) → Ch 1–2 (Pod, kubectl, Deployment, Job) → Ch 3–4 (Service, DNS, Ingress/Gateway, Config/Secret, Kustomize) → Ch 5–6 (Lưu trữ, Postgres, Probe, Limit, HPA, PDB) → Ch 7–8 (Helm, GitOps, RBAC, NetworkPolicy, Bảo mật) → Ch 9–10 (Gỡ lỗi, EKS/GKE/AKS, Phỏng vấn) → Ch 11 (Dự án cuối khoá). Lộ trình: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a></div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Học kèm &amp; Sau khoá này (Làm chủ hệ thống lớn)</div><div class="lz-nsub">Khoá đã có: <a href="/courses/github-actions">GitHub Actions</a>, <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>, <a href="/courses/log-tu-a-den-z">Log từ A–Z</a>, <a href="/courses/cloud-aws">Cloud AWS</a>. Khoá chuyên sâu nối tiếp: <a href="/courses/distributed-systems">Hệ phân tán</a>, <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, <a href="/courses/cloud-container-security">Bảo mật Cloud &amp; Container</a>, <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>, <a href="/courses/incident-response">Ứng phó sự cố &amp; On-call</a>, <a href="/courses/performance-load-testing">Kiểm thử tải &amp; Hiệu năng</a>. Lộ trình: <a href="/roadmap/devops">/roadmap/devops</a>, <a href="/roadmap/cloud-architect">/roadmap/cloud-architect</a></div></div></div>
</div>

<h3>8. Dự án xuyên suốt khoá — "LabFlow lên Kubernetes" và chọn đề tài cuối khoá</h3>
<p>Học Kubernetes mà không tự tay đưa một ứng dụng nhiều dịch vụ lên cụm thì kiến thức sẽ rơi hết sau vài tuần. Cuối mỗi chương trong khoá đều có bài <strong>🧪 Lab + 🛠 Mốc dự án</strong> đưa từng lớp của <strong>LabFlow mini</strong> (API Node/Express + Web + PostgreSQL + Redis + worker gửi thông báo) từ Docker Compose lên cụm <code>kind</code> của chính bạn. Ở mọi mốc đều có sẵn bản mô phỏng Node chạy được ngay cho người chưa dựng cụm:</p>

<table>
  <thead>
    <tr><th>Chương</th><th>Sản phẩm của Mốc dự án</th></tr>
  </thead>
  <tbody>
    <tr><td>Ch 0</td><td>Chốt đề tài cuối khoá, lên danh sách dịch vụ và dựng cụm <code>kind</code> nhiều node trên laptop.</td></tr>
    <tr><td>Ch 1–2</td><td>Viết manifest Pod &amp; Deployment cho API và Web; thực hành cập nhật dần, quay lui và Job chạy migration.</td></tr>
    <tr><td>Ch 3</td><td>Nối DNS nội bộ qua Service, đưa Web/API ra ngoài bằng Ingress / Gateway API kèm TLS.</td></tr>
    <tr><td>Ch 4</td><td>Tách cấu hình khỏi bí mật (ConfigMap, Secret) và quản lý overlay <code>dev</code>/<code>prod</code> bằng Kustomize.</td></tr>
    <tr><td>Ch 5</td><td>Chạy PostgreSQL trên StatefulSet có PersistentVolumeClaim bền dữ liệu và lên phương án sao lưu.</td></tr>
    <tr><td>Ch 6</td><td>Gắn probe readiness/liveness/startup, đặt CPU/RAM requests/limits, co giãn HPA, ngân sách gián đoạn (PDB) và tắt êm (<code>SIGTERM</code> + <code>preStop</code>).</td></tr>
    <tr><td>Ch 7</td><td>Đóng gói cả hệ thống thành Helm chart và triển khai tự động kiểu GitOps qua Argo CD.</td></tr>
    <tr><td>Ch 8</td><td>Khoá chặt namespace bằng RBAC, NetworkPolicy chặn mặc định và Pod Security Standards.</td></tr>
    <tr><td>Ch 9–10</td><td>Viết sổ tay gỡ lỗi sự cố (runbook) và lập bảng chi phí thực tế giữa cụm EKS/GKE với một VPS.</td></tr>
    <tr><td>Ch 11</td><td>Hoàn thiện dự án cuối khoá: chạy trọn bộ app đặt lịch trên cụm, tự phá thử, khôi phục và bảo vệ thiết kế.</td></tr>
  </tbody>
</table>

<p><strong>Chọn 1 trong 5 đề tài gợi ý dưới đây (hoặc tự đăng ký đề tài riêng của bạn):</strong></p>
<ol>
  <li><strong>LabFlow (đề tài mặc định xuyên khoá):</strong> đặt phòng lab, mượn thiết bị, thu dữ liệu cảm biến IoT và worker gửi thông báo (Web + Express API + PostgreSQL + Redis + Worker).</li>
  <li><strong>Hệ thống đặt lịch phòng khám / sân thể thao:</strong> đặt khung giờ chống trùng lịch, CronJob nhắc hẹn, PostgreSQL và Redis cache.</li>
  <li><strong>Sàn thương mại điện tử mini (ShopFlow):</strong> API danh mục sản phẩm, giỏ hàng, worker xử lý đơn bất đồng bộ, PostgreSQL và Redis.</li>
  <li><strong>Nền tảng học trực tuyến mini (LMS):</strong> danh mục khoá học, API nộp bài, worker chấm bài nền, PostgreSQL và lưu tệp.</li>
  <li><strong>Hệ thống thu thập &amp; cảnh báo dữ liệu IoT:</strong> API nhận gói tin cảm biến, worker đánh giá ngưỡng cảnh báo, bảng điều khiển, PostgreSQL và Redis pub/sub.</li>
  <li><strong>Ô tự chọn đề tài riêng của bạn:</strong> dùng chính đồ án nhóm SWP391 hoặc sản phẩm cá nhân của bạn (miễn có tối thiểu API, web hoặc worker nền, cơ sở dữ liệu và cache/hàng đợi) để đưa lên cụm.</li>
</ol>
<div class="callout ok"><p><strong>Việc làm ngay sau bài này:</strong> hãy đăng ký đề tài dự án cuối khoá của bạn để mỗi chương bạn đều ghép thêm một mảnh hoàn chỉnh vào kho mã thật đưa thẳng vào CV đi phỏng vấn.</p></div>

<h3>9. Ở công ty làm thế nào</h3>
<p>Gõ lệnh trên laptop chỉ là bước khởi động; đội kỹ thuật vận hành cụm Kubernetes thật ngoài công ty luôn giữ bảy kỷ luật cốt lõi sau:</p>
<ul>
  <li><strong>Manifest nằm trong Git và được review như mã nguồn:</strong> tệp YAML (Kustomize, Helm chart) được quản lý phiên bản và duyệt qua Pull Request nghiêm ngặt không kém mã TypeScript hay Java.</li>
  <li><strong>Tách rạch ròi môi trường <code>dev</code> / <code>staging</code> / <code>prod</code>:</strong> tách bằng namespace riêng — và với hệ thống quan trọng thì tách hẳn thành cụm riêng để thử nghiệm ở dev không bao giờ kéo sập node production.</li>
  <li><strong>Deploy qua CI hoặc GitOps, cấm <code>kubectl apply</code> tay lên production:</strong> lập trình viên không đẩy YAML trực tiếp từ laptop lên prod; CI build ảnh gắn tag/digest cố định, cập nhật Git, rồi công cụ GitOps như Argo CD tự kéo đồng bộ vào cụm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Bài 7.2</a>).</li>
  <li><strong>Phân quyền chặt theo vai (RBAC):</strong> dev thường chỉ có quyền đọc (xem log, describe, events) trên production và chỉ có quyền sửa ở môi trường dev, chặn hoàn toàn tai nạn gõ nhầm <code>kubectl delete</code> lên prod.</li>
  <li><strong>Có sổ tay xử lý sự cố (runbook) cho các lỗi kinh điển:</strong> chuẩn bị sẵn quy trình từng bước cho <code>CrashLoopBackOff</code>, <code>OOMKilled</code> (mã thoát 137), <code>ImagePullBackOff</code> và <code>Pending</code> để người trực sự cố chẩn đoán có bài bản thay vì khởi động lại bừa bãi.</li>
  <li><strong>Nâng cấp cụm theo lịch định kỳ:</strong> vì mỗi bản minor Kubernetes chỉ được hỗ trợ khoảng một năm, đội hạ tầng luôn lên lịch nâng cấp theo chu kỳ (thử ở staging trước) thay vì để cụm tụt hậu ba bốn phiên bản rồi nâng cấp cực rủi ro.</li>
  <li><strong>Theo dõi chi phí theo từng namespace và nhãn:</strong> mọi dịch vụ đều gắn nhãn chủ sở hữu/đội/môi trường cùng <code>requests/limits</code> để biết chính xác dịch vụ nào đang tiêu bao nhiêu CPU, RAM và phí Load Balancer mỗi tháng.</li>
</ul>

<h3>10. Phỏng vấn viên sẽ hỏi</h3>
<p>Dưới đây là bốn câu hỏi phỏng vấn Kubernetes gặp nhiều nhất từ mức thực tập/fresher tới 3+ năm kinh nghiệm. Hãy tập nói lại thành tiếng bằng lời của bạn — <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">Bài 10.3</a> sẽ mở rộng thành bộ ngân hàng câu hỏi đầy đủ.</p>

<ol>
  <li><strong>[Intern / Fresher] Pod khác Deployment chỗ nào? Vì sao không chạy Pod trần trên production?</strong><br>
    <em>Trả lời mẫu ngắn:</em> Pod là đơn vị chạy nhỏ nhất (một hoặc vài container dùng chung mạng/volume) và có tuổi thọ hữu hạn — bị xoá hay mất node là mất luôn. Deployment đứng trên Pod (thông qua ReplicaSet) để giữ đúng số bản sao mong muốn, tự dựng bù khi thiếu Pod, và thực hiện cập nhật cuốn chiếu hay quay lui.<br>
    <em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu container bên trong Pod bị crash thì Deployment có tạo Pod mới không?" → <em>Không:</em> <code>kubelet</code> khởi động lại container ngay trong <em>chính Pod đó</em> (giữ nguyên IP, số <code>RESTARTS</code> tăng); ReplicaSet chỉ tạo Pod mới khi bản thân đối tượng Pod bị xoá hoặc bị đuổi khỏi node.<br>
    <em>Lỗi hay gặp:</em> Trả lời "Pod là một container" (sai vì Pod chứa được nhiều container như sidecar) hoặc quên tầng ReplicaSet ở giữa Deployment và Pod.</li>

  <li><strong>[Intern / Fresher → 1 năm] Một Pod đang kẹt ở <code>CrashLoopBackOff</code>, bạn kiểm tra gì trước tiên?</strong><br>
    <em>Trả lời mẫu ngắn:</em> <code>CrashLoopBackOff</code> không phải nguyên nhân gốc — nó chỉ báo container chết đi chết lại và <code>kubelet</code> đang giãn nhịp khởi động lại (10s → 20s → … → trần 300s). Em sẽ chạy <code>kubectl describe pod</code> (xem <code>Last State</code>, mã thoát như <code>137</code> là OOMKilled hay <code>1</code> là lỗi ứng dụng, và phần Events) cùng <code>kubectl logs --previous</code> để đọc log của lần chạy vừa chết.<br>
    <em>Câu hỏi đào sâu ("Vì sao?"):</em> "Tại sao phải thêm cờ <code>--previous</code> thay vì chỉ gõ <code>kubectl logs</code>?" → Vì container hiện tại có thể vừa mới bật lên vài mili-giây hoặc đang chờ backoff nên chưa kịp in log; dấu vết lỗi nằm ở phiên chạy vừa chết trước đó.<br>
    <em>Lỗi hay gặp:</em> Bấm <code>kubectl delete pod</code> ngay lập tức mong nó tự khỏi mà không đọc mã thoát và log <code>--previous</code>.</li>

  <li><strong>[1–2 năm] Readiness probe khác Liveness probe như thế nào?</strong><br>
    <em>Trả lời mẫu ngắn:</em> <strong>Readiness probe</strong> quyết định Pod có được nhận lưu lượng từ Service hay không — nếu trượt, cụm rút IP của Pod khỏi danh sách endpoint mà <em>không</em> giết container. <strong>Liveness probe</strong> kiểm tra tiến trình có đang bị treo/chết lâm sàng không — nếu trượt, <code>kubelet</code> giết và khởi động lại container.<br>
    <em>Câu hỏi đào sâu ("Vì sao?"):</em> "Có nên để liveness probe ping kiểm tra kết nối PostgreSQL không?" → <em>Không!</em> Nếu CSDL chỉ khựng vài giây mà liveness đi kiểm CSDL, Kubernetes sẽ giết và khởi động lại hàng loạt Pod API vốn đang khoẻ, gây sập dây chuyền. Hãy để liveness chỉ kiểm sức khoẻ nội tại của tiến trình ứng dụng (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a>).<br>
    <em>Lỗi hay gặp:</em> Trỏ cả hai probe về cùng một route nặng hoặc dùng liveness để kiểm dịch vụ bên ngoài.</li>

  <li><strong>[3+ năm] Deploy không downtime trên Kubernetes hoạt động ra sao — và vì sao đôi khi vẫn rớt vài request lúc rollout?</strong><br>
    <em>Trả lời mẫu ngắn:</em> Deployment dùng chiến lược <code>RollingUpdate</code> (mặc định <code>maxSurge: 25%</code>, <code>maxUnavailable: 25%</code>): bật Pod mới, đợi <code>readinessProbe</code> xanh rồi mới tắt dần Pod cũ. Request vẫn có thể rớt nếu ứng dụng không bắt tín hiệu <code>SIGTERM</code> (bị ngắt ngang khi đang xử lý HTTP) hoặc do độ trễ đồng bộ giữa lúc rút Pod khỏi endpoint (<code>kube-proxy</code> cập nhật luật mạng) với lúc container đóng cổng.<br>
    <em>Câu hỏi đào sâu ("Vì sao?"):</em> "Bạn bịt khe hở đồng bộ endpoint đó bằng cách nào?" → Kết hợp <code>readinessProbe</code> chuẩn, thêm hook <code>preStop</code> nghỉ vài giây (chờ <code>kube-proxy</code>/Ingress kịp ngừng đẩy request mới tới Pod sắp tắt), bắt tín hiệu <code>SIGTERM</code> trong mã Node.js/Spring Boot để đóng êm các kết nối đang chạy, và đặt <code>terminationGracePeriodSeconds</code> đủ rộng (mặc định 30 giây). Lưu ý tách biệt rằng <code>PodDisruptionBudget</code> (PDB — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">Bài 6.4</a>) giải bài toán khác: giữ số Pod tối thiểu khi rút cạn/bảo trì node (<code>kubectl drain</code> qua Eviction API); còn Deployment <code>RollingUpdate</code> không đi qua Eviction API nên do <code>maxUnavailable</code> điều khiển chứ không phải PDB.<br>
    <em>Lỗi hay gặp:</em> Tin rằng Kubernetes tự động không downtime 100% mà quên viết readiness probe và tắt êm (graceful shutdown) trong mã ứng dụng, hoặc nhầm tưởng PDB kiểm soát Deployment rolling update hay độ trễ đồng bộ endpoint.</li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tình huống:</strong> Bạn đang chuẩn bị cho buổi phỏng vấn OJT và muốn tự tay kiểm tra tệp YAML cũng như vòng điều hoà ngay trên máy mình trước khi cài cụm <code>kind</code> ở Bài 0.1.</p>
  <ol>
    <li>Mở tệp <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> và đọc kỹ bốn khoá gốc (<code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code>).</li>
    <li>Chạy cả ba chương trình của bài này và đối chiếu từng dòng kết quả:
      <pre><code class="language-bash">node chay/k8s-0-8-bat-dau-tai-day/01-check-client-and-gen.mjs
node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs
node chay/k8s-0-8-bat-dau-tai-day/03-imperative-vs-declarative.mjs</code></pre>
    </li>
    <li>Chép tệp <code>chay/k8s-0-8-bat-dau-tai-day/labflow-api.yaml</code> sang một tệp tạm (ví dụ <code>tmp/my-labflow.yaml</code>), sửa <code>replicas: 3</code> thành <code>replicas: 4</code>, rồi chạy <code>node chay/k8s-0-8-bat-dau-tai-day/02-desired-state-sim.mjs tmp/my-labflow.yaml</code> để tận mắt thấy Vòng 1 tự dựng 4 Pod rải đều trên hai node.</li>
    <li>Viết ra 3 câu ngắn: bạn chọn đề tài nào ở Mục 8 làm dự án xuyên suốt khoá, và vì sao đồ án một VPS hiện tại của bạn nên (hoặc chưa nên) dùng Kubernetes ngay lúc này.</li>
  </ol>
  <p><strong>Đạt khi:</strong> cả ba chương trình thoát sạch với mã <code>0</code>, Vòng 1 với tệp YAML đã sửa in đúng <code>mong muốn=4, thực tế=4</code> (4 Pod trên <code>kind-worker-1</code> và <code>kind-worker-2</code>), và bạn đã chốt xong đề tài dự án cuối khoá của mình.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Kubernetes / K8s (hệ điều phối container)</span><span class="v">Hệ thống mã nguồn mở xuất phát từ Google (2014), trực thuộc CNCF (2015), tự động triển khai, mở rộng và tự lành ứng dụng container trên cụm nhiều máy.</span></div>
  <div class="kv"><span class="k">Desired state &amp; Reconciliation loop (trạng thái mong muốn &amp; vòng điều hoà)</span><span class="v">Bạn khai báo đích đến bằng YAML; các bộ điều khiển liên tục đối chiếu thực tế với đích đến và tự hành động để kéo hai bên khớp nhau.</span></div>
  <div class="kv"><span class="k">Control Plane (tầng điều khiển)</span><span class="v">Bộ não của cụm: gồm <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code> và <code>kube-controller-manager</code>.</span></div>
  <div class="kv"><span class="k">Worker Node (nút làm việc)</span><span class="v">Máy chủ Linux trực tiếp chạy container của bạn qua <code>kubelet</code>, trình chạy container CRI (<code>containerd</code>/<code>CRI-O</code>) và <code>kube-proxy</code>.</span></div>
  <div class="kv"><span class="k">Pod (tổ container nhỏ nhất)</span><span class="v">Đơn vị triển khai nhỏ nhất của Kubernetes: một hay vài container dùng chung IP, mạng và ổ lưu trữ.</span></div>
  <div class="kv"><span class="k">Deployment (bản triển khai)</span><span class="v">Bộ điều khiển khai báo quản lý ReplicaSet và Pod để giữ đủ số bản sao, cập nhật cuốn chiếu và quay lui.</span></div>
  <div class="kv"><span class="k">Manifest (tệp khai báo YAML)</span><span class="v">Tệp mô tả đối tượng API Kubernetes (<code>apiVersion</code>, <code>kind</code>, <code>metadata</code>, <code>spec</code>) được lưu và review trong Git.</span></div>
  <div class="kv"><span class="k">CNCF (Cloud Native Computing Foundation)</span><span class="v">Tổ chức trung lập thuộc Linux Foundation, mái nhà chung của Kubernetes, Helm, Prometheus, Envoy và containerd.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kubernetes là ban quản lý vận hành container trên nhiều máy chủ: bạn khai báo <strong>trạng thái mong muốn</strong> bằng YAML, còn các <strong>vòng điều hoà</strong> liên tục kéo thực tế về đúng bản khai báo.</li>
  <li>Mọi cụm đều chia hai tầng rõ rệt: <strong>Control Plane</strong> (API server, etcd, scheduler, controller manager) và <strong>Worker Node</strong> (kubelet, container runtime, kube-proxy).</li>
  <li>Bắt nguồn từ Borg của Google, mở mã nguồn ngày 06/06/2014 và tặng cho CNCF cùng v1.0 ngày 21/07/2015; tính đến 12/2026 dự án duy trì 3 bản minor (1.35–1.37) với vòng đời vá khoảng 1 năm mỗi bản.</li>
  <li>Kubernetes bổ sung cho Docker (chạy ảnh chuẩn OCI) chứ không thay thế Docker và không làm app trên một VPS chạy nhanh hơn — với một VPS 6 GB như <code>cuongthai.com</code>, Docker Compose vẫn là lựa chọn đúng.</li>
  <li>Mỗi chương trong khoá đều hoàn thiện một mốc của dự án xuyên suốt <strong>LabFlow lên Kubernetes</strong> (hoặc biến thể bạn chọn) kèm manifest thật, mô phỏng Node và lệnh trên cụm <code>kind</code>.</li>
  <li>Bước tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a> mổ xẻ các sự cố Kubernetes thật ngoài đời và đưa tiêu chí rõ ràng cho lúc <em>không</em> cần dùng Kubernetes.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p><strong>Sách kinh điển nên đọc kèm tài liệu chính thức:</strong> <em>"Kubernetes Up &amp; Running"</em> (Brendan Burns, Joe Beda, Kelsey Hightower và cộng sự) để nắm nền tảng chắc chắn, và <em>"Kubernetes Patterns"</em> (Bilgin Ibryam, Roland Huß) cho các khuôn mẫu thiết kế hệ thống thực chiến.</p>

<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kubernetes (Docs Home)</span><span class="lc-sub">Nguồn gốc chuẩn xác nhất cho Concepts, Tasks, Tutorials và API Reference.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Tổng quan &amp; Kubernetes là gì</span><span class="lc-sub">Giải thích chính thức Kubernetes là gì, không phải là gì và quá trình tiến hoá tới container.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Kiến trúc cụm (Cluster Architecture)</span><span class="lc-sub">Bản đồ chi tiết từng thành phần của Control Plane, Worker Node và các bộ điều khiển.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2024/06/06/10-years-of-kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🎂</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Blog — 10 Years of Kubernetes (06/06/2024)</span><span class="lc-sub">Dòng thời gian chính thức từ commit đầu tiên 06/06/2014 và v1.0 / CNCF ngày 21/07/2015.</span></span>
</a>
<a class="link-card" href="https://research.google/pubs/large-scale-cluster-management-at-google-with-borg/" target="_blank" rel="noopener">
  <span class="lc-ico">📄</span>
  <span class="lc-body"><span class="lc-title">Google Research — Large-scale cluster management at Google with Borg (EuroSys 2015)</span><span class="lc-sub">Bài báo gốc về Borg, tiền thân định hình triết lý điều phối và tự lành của Kubernetes.</span></span>
</a>
<a class="link-card" href="https://www.cncf.io/projects/kubernetes/" target="_blank" rel="noopener">
  <span class="lc-ico">🌐</span>
  <span class="lc-body"><span class="lc-title">CNCF — Dự án tốt nghiệp Kubernetes</span><span class="lc-sub">Trang dự án chính thức tại Cloud Native Computing Foundation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Releases &amp; Chu kỳ hỗ trợ</span><span class="lc-sub">Bảng trực tiếp các phiên bản đang được vá bảo mật và ngày hết hỗ trợ (EOL).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Chính sách lệch phiên bản (Version Skew Policy)</span><span class="lc-sub">Quy tắc lệch phiên bản cho phép giữa kubectl, kube-apiserver và kubelet (±1 minor).</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Kubernetes IN Docker</span><span class="lc-sub">Tài liệu chính thức của công cụ dựng cụm cục bộ nhiều node dùng xuyên suốt khoá học.</span></span>
</a>
<a class="link-card" href="https://k3d.io/" target="_blank" rel="noopener">
  <span class="lc-ico">⚡</span>
  <span class="lc-body"><span class="lc-title">k3d — Cụm k3s nhẹ trong Docker</span><span class="lc-sub">Lựa chọn thay thế nhẹ gọn cho cụm thực hành trên laptop.</span></span>
</a>
<a class="link-card" href="https://helm.sh/docs/" target="_blank" rel="noopener">
  <span class="lc-ico">⛵</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Helm</span><span class="lc-sub">Trình quản lý gói (chart) cho ứng dụng Kubernetes (Chương 7).</span></span>
</a>
<a class="link-card" href="https://kustomize.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🧩</span>
  <span class="lc-body"><span class="lc-title">Kustomize</span><span class="lc-sub">Tách cấu hình dev/staging/prod bằng base và overlay không cần template (Chương 4).</span></span>
</a>
<a class="link-card" href="https://argo-cd.readthedocs.io/en/stable/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Argo CD</span><span class="lc-sub">Công cụ triển khai liên tục theo mô hình GitOps cho Kubernetes (Chương 7).</span></span>
</a>
<a class="link-card" href="https://gateway-api.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Gateway API</span><span class="lc-sub">API định tuyến thế hệ mới kế nhiệm Ingress (Chương 3).</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục tổng hợp các sự cố Kubernetes thực tế có nguồn công khai.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📉</span>
  <span class="lc-body"><span class="lc-title">Datadog Postmortem (08/03/2023)</span><span class="lc-sub">Báo cáo kỹ thuật chính thức về sự cố mất kết nối đa vùng liên quan Kubernetes/Cilium và systemd.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Cảnh báo bảo mật chính thức về lỗ hổng leo thang quyền qua kube-apiserver.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — Chứng chỉ CKA (và lộ trình CKAD)</span><span class="lc-sub">Thông tin chính thức về nội dung thi thực hành và đăng ký chứng chỉ Kubernetes.</span></span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — Kubernetes horror stories, and when you do not need it|||Bắt đầu tại đây (2/2) — Chuyện kinh dị với Kubernetes, và khi nào không cần nó",
      slug: "k8s-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Phân tích sự cố Kubernetes thật có nguồn (Reddit Pi-Day, Datadog 2023, Ingress NGINX ngừng bảo trì 03/2026), tiêu chí biết khi nào đồ án sinh viên hay VPS không cần K8s, và lộ trình học không nản.",
      content: `${SL('k8s-00-9')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · Real outages, limits &amp; study plan</span>
<h2>When Kubernetes bites back: real production horror stories, why student projects do not need it, and how to study this course</h2>
<p class="lead">In <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Start here (1/2)</a>, you saw why companies run Kubernetes: desired state, self-healing, and one shared platform across fleets of servers. Before you spin up your first cluster in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>, you need the other half of the truth: real documented outages where Kubernetes amplified a small mistake into a global failure, concrete engineering criteria for when Kubernetes is overkill (especially for student projects and single-VPS apps), and a realistic study plan so you finish this course without burning out.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Lesson 15.4: From Compose to Kubernetes — and when you do NOT need it</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy to VPS — Lesson 14.3: Choosing a platform (VPS, PaaS, serverless, or Kubernetes) with real prices</a>: the quick Compose-vs-Swarm-vs-Kubernetes choice table, the measured memory footprint of an empty <code>kind</code> cluster, the responsibility matrix across hosting models, and the four-bill cost breakdown for a student project. This lesson does <strong>not</strong> repeat those tables or pricing examples; instead it goes deep into <strong>real documented Kubernetes outages</strong>, the exact operational tax of running a cluster, concrete decision criteria for student and single-VPS projects, and your weekly roadmap through this course.</p></div>

<h3>1. Everyday analogy: do not buy a commercial airliner just to run errands</h3>
<p>In Part 1, Kubernetes was compared to the operations management layer of a restaurant chain. Now look at the <em>cost of owning</em> that machinery through another everyday picture:</p>
<ul>
  <li><strong>One VPS + Docker Compose</strong> is a <strong>reliable motorbike or delivery van</strong>. You check the oil, lock the garage, and drive. If a tire goes flat, you pull over and fix it yourself in ten minutes.</li>
  <li><strong>Kubernetes</strong> is a <strong>commercial airliner with air-traffic control and certified maintenance crews</strong>. It carries hundreds of passengers across continents safely — something a van can never do. In return, you pay a permanent <strong>operational tax</strong>: mandatory yearly inspections (cluster minor upgrades), cockpit checklists (RBAC, probes, resource limits), fuel and hangar fees even when no passengers are flying (control plane + nodes), and a stark rule of failure: <em>a tiny sensor mismatch that would be harmless on a van can ground the entire fleet</em>.</li>
</ul>
<p>Senior engineers love Kubernetes <em>and</em> refuse to put it on small projects for the exact same reason: they respect how many moving parts sit underneath a single <code>kubectl apply</code>. Knowing when <strong>not</strong> to use Kubernetes is one of the fastest ways to sound like an experienced engineer in an internship or backend interview.</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Resume-Driven Development (picking Kubernetes to impress reviewers instead of solving a real problem).</strong> Many students put a four-service semester project onto Kubernetes thinking it will make their CV stand out. Instead, half the team spends weeks stuck on <code>ImagePullBackOff</code>, broken Ingress TLS, or deleted database volumes, and the demo fails in front of the grading panel. Worse, in an interview, a senior engineer will ask <em>"Why did you choose Kubernetes for 4 services on 1 server?"</em> — if your only answer is "because it is popular", that hurts your evaluation. Learn Kubernetes thoroughly on your local <code>kind</code> lab, and deploy your student project on the simplest tool that fits.</p></div>

<h3>2. Real documented horror stories — when production Kubernetes goes down</h3>
<p>Marketing slides highlight self-healing and zero-downtime rollouts. Real engineering postmortems tell a more sobering story: when a subtle assumption breaks, Kubernetes's cluster-wide automation can turn a small mistake into a <strong>cluster-wide</strong> failure instead of an isolated single-server glitch. Study three documented areas (all from official sources listed at the end of this lesson):</p>

<h4>Incident 1 — Reddit "Pi-Day" Outage (14 March 2023): one renamed label broke cluster networking</h4>
<p>On 14 March 2023 (Pi Day), Reddit suffered a global outage lasting <strong>several hours</strong> right after upgrading a production Kubernetes cluster from version <code>1.23</code> to <code>1.24</code> (documented by Reddit Engineering in <em>"You Broke Reddit: The Pi-Day Outage"</em> and indexed on <code>k8s.af</code>).</p>
<ul>
  <li><strong>What changed in Kubernetes 1.24:</strong> the legacy control-plane node label <code>node-role.kubernetes.io/master</code> was removed/replaced by the standard label <code>node-role.kubernetes.io/control-plane</code>.</li>
  <li><strong>What broke:</strong> Reddit used the <strong>Calico CNI</strong> (Container Network Interface — the networking plugin connecting Pods across nodes). Their Calico <em>route reflector</em> configuration (the central BGP — Border Gateway Protocol — routing node that distributes Pod IP routes across hosts) selected control-plane nodes using the old label <code>node-role.kubernetes.io/master</code>. Once the upgrade swapped node labels to <code>control-plane</code>, the selector matched <strong>zero nodes</strong>, cutting off route reflection and crippling cluster connectivity.</li>
  <li><strong>The lesson:</strong> in Kubernetes, <strong>labels are live production contracts</strong>, not harmless documentation tags. Upgrading a cluster is never just "click the upgrade button" — you must audit every add-on (CNI, Ingress, monitoring, operators) against release deprecation notes in a staging cluster first.</li>
</ul>

<h4>Incident 2 — Datadog Multi-Region Outage (8 March 2023): an OS auto-update wiped CNI routes</h4>
<p>Six days earlier, on 8 March 2023 at 06:00 UTC, Datadog experienced a major multi-region connectivity outage across its infrastructure (documented transparently on Datadog's official engineering blog).</p>
<ul>
  <li><strong>What triggered it:</strong> an automatic security update for <code>systemd</code> rolled out simultaneously across many Ubuntu 22.04 virtual machines (<code>systemd v249</code>).</li>
  <li><strong>What broke:</strong> when <code>systemd-networkd</code> restarted as part of applying that OS patch, it flushed network routes managed by the <strong>Cilium CNI</strong> plugin. Pods and nodes across multiple regions abruptly lost network connectivity to each other.</li>
  <li><strong>The lesson:</strong> Kubernetes does <strong>not</strong> replace Linux — it lives on top of Linux, virtual machines, kernels, and networking plugins. A routine OS update that ignores cluster boundaries can knock out healthy Kubernetes nodes across multiple regions at the exact same minute. Production teams disable uncontrolled bulk OS updates on worker nodes and roll node OS changes through staged node pools or canary nodes.</li>
</ul>

<h4>Incident 3 — "Silent rot": Ingress NGINX retirement (March 2026) and short cluster lifecycles</h4>
<p>Not every horror story is a sudden explosion — leaving a cluster or its add-ons unmaintained quietly builds security and upgrade debt.</p>
<p>↪ Covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Lesson 0.8</a>: the API server privilege escalation flaw <code>CVE-2018-1002105</code> (issue <code>#71411</code>) showed the blast radius of exposing an unpatched <code>kube-apiserver</code>. Likewise, Kubernetes <code>Secret</code> uses <code>base64</code> — which is only a text encoding format (anyone can decode it), <strong>NOT security encryption</strong>; <code>Secret</code> objects are also stored unencrypted in <code>etcd</code> by default (hardening is covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Lesson 4.2</a>).</p>
<ul>
  <li><strong>Ecosystem end-of-life — Ingress NGINX retired in March 2026:</strong> on 11 November 2025, Kubernetes SIG Network and the Security Response Committee published the official retirement notice (link at the end of this lesson): best-effort maintenance for <code>Ingress NGINX</code> ended in <strong>March 2026</strong>, with <strong>no further releases, bug fixes, or security patches</strong>. Existing installations keep running silently, which is what makes this "silent rot" so dangerous: teams copying outdated blog tutorials today put an unmaintained, internet-facing traffic entry point into production. New projects should use <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> (<code>gateway.networking.k8s.io/v1</code>) or another actively maintained Ingress controller (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Lesson 3.3</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Lesson 3.4</a>).</li>
  <li><strong>Short cluster support window (~1 year per minor version):</strong> Kubernetes only patches the <strong>three most recent minor releases</strong> (as of 06/12/2026: <code>1.35</code> EOL 28/02/2027, <code>1.36</code> EOL 28/06/2027, <code>1.37</code> EOL 28/10/2027), and <code>kubectl</code> is only supported within <strong>±1 minor version</strong> of <code>kube-apiserver</code>. If a small team spins up a cluster and ignores it for a year, it quietly loses security fixes and faces risky multi-hop upgrades.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trigger</span><span class="lz-t">One small layer mismatch</span><span class="lz-d">A renamed node label during 1.23 → 1.24 upgrade (Reddit Pi-Day) or an OS <code>systemd</code> patch restarting <code>systemd-networkd</code> (Datadog 2023).</span></div>
  <div class="lz-step"><span class="lz-k">Blast zone</span><span class="lz-t">Cluster CNI routing collapses</span><span class="lz-d">Route reflectors match 0 nodes or Cilium routes get flushed — breaking Pod-to-Pod and node-to-node communication simultaneously.</span></div>
  <div class="lz-step"><span class="lz-k">Secondary risk (hypothetical)</span><span class="lz-t">Automation can complicate recovery</span><span class="lz-d"><em>Illustrative scenario — not a timeline from the Reddit or Datadog postmortems:</em> when cluster networking breaks, automated probes and control loops keep acting on failed checks, which can make recovery harder without clear runbooks.</span></div>
  <div class="lz-step"><span class="lz-k">Defense</span><span class="lz-t">Stage, audit, isolate</span><span class="lz-d">Test every minor upgrade and OS image in staging first; audit deprecated labels/APIs; roll node updates gradually across failure domains.</span></div>
</div>

<p>Drawing from real postmortems (such as those indexed on <strong>Kubernetes Failure Stories</strong>, <code>k8s.af</code>), here are <strong>5 common operational failure families (synthesized by the author as a study guide, not an official taxonomy of <code>k8s.af</code>)</strong>:</p>
<table>
  <thead>
    <tr><th>5 common operational failure families (author's synthesis, not a k8s.af taxonomy)</th><th>What typically goes wrong</th><th>Where you learn to prevent it</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Upgrade &amp; deprecation drift</strong></td><td>Removed APIs, renamed node labels (Pi-Day), or <code>kubectl</code>/cluster version skew outside ±1 minor.</td><td>This lesson · <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1</a></td></tr>
    <tr><td><strong>CNI networking &amp; cluster DNS issues</strong></td><td>Flushed CNI routes (Datadog), broken inter-node routing (Pi-Day), or cluster networking and DNS resolution failures.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Lesson 3.2</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">Lesson 9.4</a></td></tr>
    <tr><td><strong>Missing resource limits / OOM terminations</strong></td><td>Containers without memory limits exceed available RAM and are killed by the Linux OOM killer (<code>OOMKilled</code>, exit code 137 = 128 + 9 SIGKILL), putting memory pressure on shared nodes.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Lesson 6.2</a></td></tr>
    <tr><td><strong>Self-inflicted probe loops</strong></td><td>A <code>livenessProbe</code> checks a slow external dependency; when that dependency hiccups, kubelet restarts healthy API Pods (also covered in <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>).</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a></td></tr>
    <tr><td><strong>Stateful / etcd / security missteps</strong></td><td>Running a database without tested restores, exposing <code>kube-apiserver</code>, or wide-open RBAC &amp; flat Pod networking.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">Lesson 5.3</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2</a></td></tr>
  </tbody>
</table>

<h3>3. Where you are in the cluster — which layer each outage strikes</h3>
<p>Every Kubernetes failure makes much more sense once you map it to the exact layer of the cluster stack. The lower the layer that breaks, the wider the blast radius (you will inspect each component in detail in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Workloads &amp; kubelet</span><span class="lz-v">Your Pods, containers, probes, and requests/limits managed by <strong>kubelet</strong>. Failures here (<code>CrashLoopBackOff</code>, <code>OOMKilled</code> exit 137, bad <code>readinessProbe</code>) usually affect <em>one service</em> unless missing limits starve the host node.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Control Plane</span><span class="lz-v"><strong>kube-apiserver</strong>, <strong>etcd</strong>, <strong>kube-scheduler</strong>, and <strong>kube-controller-manager</strong>. Failures here (<code>CVE-2018-1002105</code>, lost <code>etcd</code> <strong>quorum</strong> — more than half of <code>etcd</code> members needed to agree on writes, EOL version skew) block deploys, scaling, and healing — or compromise the whole cluster.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Cluster Networking (CNI / kube-proxy / CoreDNS)</span><span class="lz-v">Wires every Pod IP and Service name across nodes. Failures here (<strong>Reddit Pi-Day 2023</strong> Calico label mismatch, cluster routing or DNS resolution failures) cut traffic across <em>all</em> services at once.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Host OS &amp; Infrastructure (Linux / systemd / VM / Disk)</span><span class="lz-v">The underlying Linux machines, kernel, disks, and cloud network. Failures here (<strong>Datadog 2023</strong> <code>systemd-networkd</code> route flush, full node disk causing Pod eviction) yank the floor out from under Kubernetes itself.</span></div>
</div>

<p><strong>Quick 1-line primer for terms above (taught in full in upcoming lessons):</strong></p>
<ul>
  <li><strong><code>taint</code> / <code>toleration</code> / <code>tolerationSeconds</code>:</strong> a <code>taint</code> is a mark placed on a node to repel Pods that do not tolerate it (<code>NoSchedule</code>: do not schedule new Pods; <code>NoExecute</code>: also evict already-running Pods); a <code>toleration</code> is a declaration on a Pod allowing it to tolerate that taint; and <code>tolerationSeconds</code> (used with <code>NoExecute</code>) sets how long the Pod may remain bound to the node before eviction (e.g., <code>300</code> = 5 minutes).</li>
  <li><strong><code>readinessProbe</code> &amp; Service endpoints:</strong> <code>readinessProbe</code> checks if a Pod is ready for traffic (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a>); only ready Pods enter a Service's list of target IPs (<em>endpoints</em>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>).</li>
  <li><strong><code>ReplicaSet</code>:</strong> the controller behind a Deployment that keeps the exact desired count of Pod replicas alive (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Lesson 2.1</a>).</li>
  <li><strong><code>kube-proxy</code> &amp; <code>CoreDNS</code>:</strong> <code>kube-proxy</code> routes Service traffic on each node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>); <code>CoreDNS</code> translates Service names to cluster IPs (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Lesson 3.2</a>).</li>
  <li><strong><code>BGP</code> &amp; <code>etcd</code> quorum:</strong> <code>BGP</code> is the routing protocol nodes use to exchange Pod IP routes; <code>etcd</code> <strong>quorum</strong> is the strict majority (more than half) of <code>etcd</code> replicas that must stay healthy to commit cluster state (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2</a>).</li>
</ul>

<p><strong>What if…?</strong> Check two realistic failure scenarios before trusting any "Kubernetes makes my app unbreakable" claim:</p>
<ul>
  <li><em>What if a worker node suddenly loses power while running your API?</em> Kubernetes does <strong>not</strong> replace those Pods in one second. After the node stops sending heartbeats and is marked <code>NotReady</code>/<code>unreachable</code> (which takes tens of seconds depending on configuration), Pods still carry default tolerations for the <code>node.kubernetes.io/not-ready</code> and <code>node.kubernetes.io/unreachable</code> taints with <strong><code>tolerationSeconds=300</code> (5 minutes)</strong> — meaning the Pod waits on the unhealthy node for 5 minutes before being evicted and recreated elsewhere by its <code>ReplicaSet</code>. If you ran only <code>replicas: 1</code>, your app is down for over five minutes!</li>
  <li><em>What if you install Kubernetes on a single VPS just to say "our project uses Kubernetes"?</em> If that one VPS dies, runs out of disk, or reboots, the entire cluster — control plane and workloads alike — goes down together. You get <strong>zero</strong> high availability while paying RAM and operational complexity for etcd, API server, scheduler, controller manager, kube-proxy, CoreDNS, and CNI.</li>
</ul>

<h3>4. Hands-on walkthrough — reproducing the outage lessons and auditing versions locally</h3>
<div class="callout warn"><p><strong>Before you run the demos:</strong></p>
<ul>
  <li><strong>Working directory, files &amp; dependency:</strong> create the folder <code>chay/k8s-0-9-bat-dau-khi-khong-co/</code> inside your project root and save every YAML and <code>.mjs</code> file printed in Steps 1–3 below under its exact path (so the relative paths in the scripts match). Run all commands from the <strong>project root directory</strong>, and install <code>js-yaml</code> first with <code>npm install js-yaml@4</code> (Node.js 22+).</li>
  <li><strong>Don't have <code>kubectl</code> installed yet?</strong> You will install <code>kubectl</code> and <code>kind</code> in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>. Step 1 and Step 3 only need Node.js + <code>js-yaml</code> and work right now; for Step 2 (<code>02-skew-and-backoff-sim.mjs</code>), read the sample output below now and come back to run it after Lesson 0.1 (if you run it without <code>kubectl</code>, Part 1 skips cleanly and Part 2 still runs).</li>
  <li><strong>Sample output note:</strong> all verbatim outputs below were captured on <strong>the author's machine</strong> (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code>, with no running Kubernetes cluster). <strong>Your machine's output will differ</strong> — especially your installed <code>kubectl</code> version and which cluster versions pass the ±1 minor rule.</li>
</ul></div>

<h4>Step 1 — Reproduce the Reddit Pi-Day label mismatch from a real YAML manifest (Node simulation)</h4>
<p>First, create and save <code>chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</code> — a valid multi-document Kubernetes manifest declaring three control-plane <code>v1/Node</code> objects (already on Kubernetes 1.24 with the new <code>control-plane</code> label) alongside a <strong>mock <code>v1/ConfigMap</code> created solely to illustrate label matching</strong> that still carries the legacy 1.23 selector <code>node-role.kubernetes.io/master</code> (note: real Calico configures route reflectors using Calico's own custom resources such as <code>BGPPeer</code> with <code>nodeSelector</code>, not this ConfigMap):</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</span>
apiVersion: v1
kind: Node
metadata:
  name: cp-node-1
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: Node
metadata:
  name: cp-node-2
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: Node
metadata:
  name: cp-node-3
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: cni-route-reflector-config
  namespace: kube-system
data:
  <span class="tok-comment"># Mock ConfigMap to illustrate label matching (real Calico uses its own resources like BGPPeer + nodeSelector)</span>
  nodeSelectorKey: "node-role.kubernetes.io/master"</code></pre>

<p>Next, save the simulation script below at <code>chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code>. It parses every document in that YAML file with <code>js-yaml</code> and evaluates the exact label selector against a simulated pre-upgrade 1.23 cluster (hardcoded with the old <code>master</code> label) and the post-upgrade 1.24 nodes from the YAML file.</p>
<p><strong>Honest scope of this simulation:</strong> it accurately models Kubernetes key-based label selection (<code>metadata.labels</code> matching) and the <code>master</code> → <code>control-plane</code> label transition in 1.24. <code>cni-route-reflector-config</code> is a mock ConfigMap for teaching label matching — real Calico uses its own resources (such as <code>BGPPeer</code>), BGP peering, Linux routing tables, and etcd storage.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</span>
<span class="tok-comment">// Simulate node label selection during a Kubernetes 1.23 -&gt; 1.24 upgrade</span>
<span class="tok-comment">// (illustrating the lesson from the Reddit Pi-Day outage, 14/03/2023).</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log(
  'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn nhãn theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/'
);

const manifestPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml';
const raw = fs.readFileSync(manifestPath, 'utf8');
const docs = yaml.loadAll(raw).filter(Boolean);

console.log(&#96;&#92;n=== Đọc và kiểm tra cú pháp &#36;{manifestPath} bằng js-yaml ===&#96;);
for (const d of docs) {
  console.log(&#96;  OK: &#36;{d.apiVersion} | &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const nodes124 = docs.filter((d) =&gt; d.kind === 'Node');
const cfg = docs.find(
  (d) =&gt; d.kind === 'ConfigMap' &amp;&amp; d.metadata.name === 'cni-route-reflector-config'
);
const selectorKey = cfg.data.nodeSelectorKey;

<span class="tok-comment">// Pre-upgrade state (1.23): control-plane nodes still carry the legacy "master" label</span>
const nodes123 = nodes124.map((n) =&gt; ({
  name: n.metadata.name,
  labels: {
    'kubernetes.io/os': 'linux',
    'node-role.kubernetes.io/master': '',
  },
}));

function matchNodes(nodeList, key) {
  return nodeList.filter((n) =&gt; Object.prototype.hasOwnProperty.call(n.labels, key));
}

console.log(&#96;&#92;n=== Cấu hình CNI route reflector đang chọn nhãn: "&#36;{selectorKey}" ===&#96;);

const matched123 = matchNodes(nodes123, selectorKey);
console.log(
  &#96;[Cụm 1.23 — trước nâng cấp] Khớp &#36;{matched123.length}/&#36;{nodes123.length} node: &#96; +
    (matched123.map((n) =&gt; n.name).join(', ') || '(KHÔNG CÓ)')
);

const nodes124Normalized = nodes124.map((n) =&gt; ({
  name: n.metadata.name,
  labels: n.metadata.labels ?? {},
}));
const matched124 = matchNodes(nodes124Normalized, selectorKey);
console.log(
  &#96;[Cụm 1.24 — sau nâng cấp  ] Khớp &#36;{matched124.length}/&#36;{nodes124Normalized.length} node: &#96; +
    (matched124.map((n) =&gt; n.name).join(', ') || '(KHÔNG CÓ)')
);

if (matched124.length === 0) {
  console.log(
    '-&gt; CẢNH BÁO SỰ CỐ: 0 route reflector được chọn! Mạng CNI mất bảng định tuyến liên-node -&gt; lưu lượng giữa các Pod bị đứt.'
  );
  const fixedKey = 'node-role.kubernetes.io/control-plane';
  const matchedFixed = matchNodes(nodes124Normalized, fixedKey);
  console.log(
    &#96;&#92;n=== Thử sửa selector sang nhãn chuẩn 1.24+ ("&#36;{fixedKey}") ===&#96;
  );
  console.log(
    &#96;[Cụm 1.24 — sau sửa nhãn ] Khớp &#36;{matchedFixed.length}/&#36;{nodes124Normalized.length} node: &#96; +
      matchedFixed.map((n) =&gt; n.name).join(', ')
  );
  console.log('-&gt; PHỤC HỒI: 3/3 route reflector hoạt động lại, kết nối giữa các node thông suốt.');
} else {
  console.log(
    '-&gt; AN TOÀN CHO CỤM 1.24+: Cấu hình trong tệp YAML đã dùng đúng nhãn của cụm 1.24+, nâng cấp không làm mất route reflector.'
  );
  if (matched123.length === 0) {
    console.log(
      '   (Ghi chú: dòng [Cụm 1.23] in 0/3 là bình thường vì mô phỏng này cố tình chỉ gắn nhãn cũ "master" cho trạng thái 1.23 giả lập.)'
    );
  }
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn nhãn theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

=== Đọc và kiểm tra cú pháp chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml bằng js-yaml ===
  OK: v1 | Node/cp-node-1
  OK: v1 | Node/cp-node-2
  OK: v1 | Node/cp-node-3
  OK: v1 | ConfigMap/cni-route-reflector-config

=== Cấu hình CNI route reflector đang chọn nhãn: "node-role.kubernetes.io/master" ===
[Cụm 1.23 — trước nâng cấp] Khớp 3/3 node: cp-node-1, cp-node-2, cp-node-3
[Cụm 1.24 — sau nâng cấp  ] Khớp 0/3 node: (KHÔNG CÓ)
-&gt; CẢNH BÁO SỰ CỐ: 0 route reflector được chọn! Mạng CNI mất bảng định tuyến liên-node -&gt; lưu lượng giữa các Pod bị đứt.

=== Thử sửa selector sang nhãn chuẩn 1.24+ ("node-role.kubernetes.io/control-plane") ===
[Cụm 1.24 — sau sửa nhãn ] Khớp 3/3 node: cp-node-1, cp-node-2, cp-node-3
-&gt; PHỤC HỒI: 3/3 route reflector hoạt động lại, kết nối giữa các node thông suốt.</div>

<p><em>Output keywords (the shared script prints Vietnamese messages):</em> <code>Khớp</code> = matched, <code>CẢNH BÁO SỰ CỐ</code> = incident alert, <code>PHỤC HỒI</code> = recovered. Not a single YAML syntax error occurred, and <code>kubectl apply</code> would accept that ConfigMap cleanly — yet matching <code>0/3</code> nodes was enough to break cluster routing.</p>

<h4>Step 2 — Audit real kubectl version skew (live client check) and simulate CrashLoopBackOff</h4>
<p>Next, save <code>chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml</code> — a real <code>apps/v1</code> Deployment manifest with a pinned image tag (<code>node:22-alpine</code>), a <code>readinessProbe</code>, and resource limits:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
spec:
  replicas: 2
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
          image: node:22-alpine
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /readyz
              port: 3000
            periodSeconds: 10
            timeoutSeconds: 1
            failureThreshold: 3
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "500m"
              memory: "256Mi"</code></pre>

<p>Now save <code>chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code> and run it. Part 1 invokes the <strong>real <code>kubectl version --client -o json</code></strong> binary on the author's machine (with an empty <code>KUBECONFIG=tmp/kubeconfig-trong</code>) and audits it against the official support window as of 06/12/2026 (<code>1.35</code>, <code>1.36</code>, <code>1.37</code>) and the official <strong>±1 minor</strong> version-skew rule. Part 2 reads <code>labflow-api-crash.yaml</code> with <code>js-yaml</code> and simulates the official kubelet <code>CrashLoopBackOff</code> delay progression (<code>10s → 20s → 40s → 80s → 160s → 300s</code> cap, resetting after 10 minutes of stable execution) if a bad image crashes 2 seconds after startup.</p>
<p><strong>Honest scope of this simulation:</strong> Part 1 is a real <code>kubectl</code> client execution; Part 2 models the exact exponential backoff cap (300s) and reset window (600s) documented on <code>kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/</code>, while omitting real container startup jitter and image pull latency.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</span>
<span class="tok-comment">// 1) Run the real kubectl client (no cluster needed) to audit the ±1 minor version-skew policy</span>
<span class="tok-comment">//    and the 3-minor support window (as of 06/12/2026: 1.35, 1.36, 1.37).</span>
<span class="tok-comment">// 2) Read labflow-api-crash.yaml with js-yaml and simulate CrashLoopBackOff delays</span>
<span class="tok-comment">//    (10s -&gt; 20s -&gt; 40s -&gt; 80s -&gt; 160s -&gt; 300s cap; resets after 10 minutes stable).</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

console.log('=== Phần 1: Kiểm phiên bản kubectl thật &amp; chính sách lệch phiên bản (±1 minor) ===');
let rawVer = null;
try {
  rawVer = execFileSync('kubectl', ['version', '--client', '-o', 'json'], {
    env,
    encoding: 'utf8',
  });
} catch (err) {
  console.log(
    'Chưa chạy được kubectl trên máy này (có thể bạn chưa cài kubectl — sẽ cài ở Bài 0.1). Đọc output mẫu trong bài rồi quay lại chạy sau Bài 0.1; tiếp tục chạy Phần 2...'
  );
}

if (rawVer) {
  const verObj = JSON.parse(rawVer);
  const clientGit = verObj.clientVersion.gitVersion;
  const clientMajor = Number(verObj.clientVersion.major);
  const clientMinor = Number(verObj.clientVersion.minor);

  const supportedMinors = [
    { version: '1.35', eol: '28/02/2027' },
    { version: '1.36', eol: '28/06/2027' },
    { version: '1.37', eol: '28/10/2027' },
  ];

  console.log(&#96;kubectl trên máy: &#36;{clientGit} (major=&#36;{clientMajor}, minor=&#36;{clientMinor})&#96;);
  const isSupported = supportedMinors.some((m) =&gt; m.version === &#96;&#36;{clientMajor}.&#36;{clientMinor}&#96;);
  console.log(
    &#96;Trạng thái hỗ trợ (tính đến 06/12/2026): &#36;{isSupported ? 'Đang được hỗ trợ' : 'ĐÃ HẾT HỖ TRỢ (EOL) — cần nâng cấp client'}&#96;
  );

  console.log('So với 3 bản minor cụm đang được hỗ trợ (luật version-skew-policy: |client - server| &lt;= 1):');
  for (const s of supportedMinors) {
    const sMinor = Number(s.version.split('.')[1]);
    const diff = Math.abs(clientMinor - sMinor);
    const verdict = diff &lt;= 1 ? 'HỢP LỆ (lệch &lt;= 1)' : &#96;VƯỢT NGƯỠNG (lệch &#36;{diff} minor)&#96;;
    console.log(&#96;  Cụm v&#36;{s.version} (hết hỗ trợ &#36;{s.eol}): &#36;{verdict}&#96;);
  }
}

console.log(
  '&#92;n=== Phần 2: MÔ PHỎNG (không phải Kubernetes thật) — quy tắc CrashLoopBackOff theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ ==='
);

const manifestPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml';
const deploy = yaml.load(fs.readFileSync(manifestPath, 'utf8'));
const container = deploy.spec.template.spec.containers[0];
console.log(
  &#96;Đọc manifest: &#36;{deploy.apiVersion} | &#36;{deploy.kind}/&#36;{deploy.metadata.name} | replicas=&#36;{deploy.spec.replicas} | image=&#36;{container.image} | readinessProbe=&#36;{container.readinessProbe.httpGet.path}&#96;
);

<span class="tok-comment">// Simulate a container that starts and crashes right away (exit 1, e.g. wrong Alpine/musl image for Prisma glibc)</span>
let backoffSec = 10;
const capSec = 300;
let totalElapsedSec = 0;

console.log('Kịch bản: ảnh mới lỗi lúc khởi động (chết sau 2 giây mỗi lần chạy), kubelet khởi động lại với độ trễ lũy thừa:');
for (let crash = 1; crash &lt;= 7; crash += 1) {
  totalElapsedSec += 2; <span class="tok-comment">// container runs for 2s then exits</span>
  const waitSec = backoffSec;
  console.log(
    &#96;  Lần chết #&#36;{crash} (t=&#36;{totalElapsedSec}s): container exit -&gt; kubelet chờ &#36;{waitSec}s (CrashLoopBackOff) trước khi thử lại&#96;
  );
  totalElapsedSec += waitSec;
  backoffSec = Math.min(backoffSec * 2, capSec);
}
console.log(
  &#96;Tổng thời gian trôi qua sau 7 lần chết: &#36;{totalElapsedSec}s (~&#36;{(totalElapsedSec / 60).toFixed(1)} phút) — trần chờ kẹt ở &#36;{capSec}s (5 phút).&#96;
);
console.log(
  'Khi ảnh được sửa và chạy ổn liên tục &gt;= 600s (10 phút), kubelet đặt lại bộ đếm backoff về 10s.'
);</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code></pre>

<div class="out">=== Phần 1: Kiểm phiên bản kubectl thật &amp; chính sách lệch phiên bản (±1 minor) ===
kubectl trên máy: v1.34.1 (major=1, minor=34)
Trạng thái hỗ trợ (tính đến 06/12/2026): ĐÃ HẾT HỖ TRỢ (EOL) — cần nâng cấp client
So với 3 bản minor cụm đang được hỗ trợ (luật version-skew-policy: |client - server| &lt;= 1):
  Cụm v1.35 (hết hỗ trợ 28/02/2027): HỢP LỆ (lệch &lt;= 1)
  Cụm v1.36 (hết hỗ trợ 28/06/2027): VƯỢT NGƯỠNG (lệch 2 minor)
  Cụm v1.37 (hết hỗ trợ 28/10/2027): VƯỢT NGƯỠNG (lệch 3 minor)

=== Phần 2: MÔ PHỎNG (không phải Kubernetes thật) — quy tắc CrashLoopBackOff theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ ===
Đọc manifest: apps/v1 | Deployment/labflow-api | replicas=2 | image=node:22-alpine | readinessProbe=/readyz
Kịch bản: ảnh mới lỗi lúc khởi động (chết sau 2 giây mỗi lần chạy), kubelet khởi động lại với độ trễ lũy thừa:
  Lần chết #1 (t=2s): container exit -&gt; kubelet chờ 10s (CrashLoopBackOff) trước khi thử lại
  Lần chết #2 (t=14s): container exit -&gt; kubelet chờ 20s (CrashLoopBackOff) trước khi thử lại
  Lần chết #3 (t=36s): container exit -&gt; kubelet chờ 40s (CrashLoopBackOff) trước khi thử lại
  Lần chết #4 (t=78s): container exit -&gt; kubelet chờ 80s (CrashLoopBackOff) trước khi thử lại
  Lần chết #5 (t=160s): container exit -&gt; kubelet chờ 160s (CrashLoopBackOff) trước khi thử lại
  Lần chết #6 (t=322s): container exit -&gt; kubelet chờ 300s (CrashLoopBackOff) trước khi thử lại
  Lần chết #7 (t=624s): container exit -&gt; kubelet chờ 300s (CrashLoopBackOff) trước khi thử lại
Tổng thời gian trôi qua sau 7 lần chết: 924s (~15.4 phút) — trần chờ kẹt ở 300s (5 phút).
Khi ảnh được sửa và chạy ổn liên tục &gt;= 600s (10 phút), kubelet đặt lại bộ đếm backoff về 10s.</div>

<p><em>Output keywords:</em> <code>ĐÃ HẾT HỖ TRỢ</code> = end-of-life, <code>HỢP LỆ</code> = valid, <code>VƯỢT NGƯỠNG</code> = exceeds skew limit, <code>Lần chết</code> = crash attempt, <code>kubelet chờ</code> = kubelet waits, <code>trần chờ</code> = backoff cap. Look at two real operational takeaways from this single run: (1) Kubernetes only maintains <strong>three minor versions</strong> (each supported for roughly <strong>one year</strong> since v1.19), so even a tool installed a year ago (<code>1.34.1</code>) quietly falls out of support; and (2) when a broken container crashes on demo day, Kubernetes does not keep retrying every second — by crash #6 you are staring at a <strong>5-minute wait</strong> between attempts unless you know how to read <code>kubectl logs --previous</code> and roll back.</p>

<h4>Step 3 — Run the architecture decision audit on 4 concrete projects</h4>
<p>Instead of arguing by gut feeling, run <code>03-do-you-need-k8s.mjs</code> against <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code> (a valid <code>v1/ConfigMap</code> storing four realistic project profiles as a JSON array inside <code>data['profiles.json']</code>). This is a transparent rule-based scoring helper, not a Kubernetes cluster. <strong>Note: the weights and thresholds below are the author's heuristic for quick self-assessment, NOT an industry standard:</strong></p>

<table>
  <thead>
    <tr><th>Criterion in <code>03-do-you-need-k8s.mjs</code></th><th>Threshold</th><th>Points</th></tr>
  </thead>
  <tbody>
    <tr><td>Independent teams (<code>teams</code>)</td><td><code>&gt;= 3</code> teams (else 0)</td><td>+2</td></tr>
    <tr><td>Number of services (<code>services</code>)</td><td><code>&gt;= 10</code> services → +2 · <code>6–9</code> services → +1 · <code>&lt; 6</code> services → 0</td><td>+2 / +1 / 0</td></tr>
    <tr><td>Survive whole-node failure (<code>needsMultiNodeHA</code>)</td><td><code>true</code></td><td>+2</td></tr>
    <tr><td>Auto-scale horizontally across nodes (<code>needsAutoScaleAcrossNodes</code>)</td><td><code>true</code></td><td>+2</td></tr>
    <tr><td>Dedicated ops / managed cluster budget (<code>hasDedicatedOpsOrManagedBudget</code>)</td><td><code>true</code></td><td>+2</td></tr>
  </tbody>
</table>
<p><strong>Verdict thresholds (max 10 points):</strong> <code>&lt;= 2</code> → <em>Do not use K8s (Docker Compose + 1 VPS or small PaaS)</em>; <code>3–5</code> <strong>or</strong> no ops budget → <em>Not yet needed (PaaS or 2 servers + load balancer)</em>; <code>&gt;= 6</code> <strong>and</strong> ops budget present → <em>Recommended: Managed Kubernetes + GitOps</em>. That is why "Startup nho" below scores <code>3/10</code> (<code>+1</code> for 6 services + <code>+2</code> for multi-node HA, with no ops budget yet).</p>

<p>Save the four sample profiles at <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</span>
<span class="tok-comment"># Standard ConfigMap (JSON string in data) holding 4 project profiles to evaluate whether Kubernetes is needed.</span>
apiVersion: v1
kind: ConfigMap
metadata:
  name: architecture-decision-profiles
data:
  profiles.json: |
    [
      {
        "name": "Do an SWP391 LabFlow (4 sinh vien, 1 hoc ky)",
        "teams": 1,
        "services": 4,
        "ramGbPerNode": 2,
        "needsMultiNodeHA": false,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "cuongthai.com hien tai (1 nguoi van hanh, 1 VPS)",
        "teams": 1,
        "services": 4,
        "ramGbPerNode": 6,
        "needsMultiNodeHA": false,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "Startup nho (2 doi, 6 service, co khach hang tra phi)",
        "teams": 2,
        "services": 6,
        "ramGbPerNode": 8,
        "needsMultiNodeHA": true,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "He thong san pham lon / du an outsourcing nhieu doi",
        "teams": 5,
        "services": 24,
        "ramGbPerNode": 16,
        "needsMultiNodeHA": true,
        "needsAutoScaleAcrossNodes": true,
        "hasDedicatedOpsOrManagedBudget": true
      }
    ]</code></pre>

<p>Save the scoring script at <code>chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</code> and run it:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</span>
<span class="tok-comment">// Architecture decision scorer (not a K8s cluster):</span>
<span class="tok-comment">// evaluates whether a project truly needs Kubernetes or should stay on Docker Compose / PaaS.</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log(
  'CÔNG CỤ ĐÁNH GIÁ QUYẾT ĐỊNH (không phải Kubernetes thật) — so tiêu chí kỹ thuật giữa Docker Compose + 1 VPS và Kubernetes'
);

const profilesPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml';
const doc = yaml.load(fs.readFileSync(profilesPath, 'utf8'));
console.log(&#96;Đọc hồ sơ dự án: &#36;{doc.apiVersion} | &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);

const projects = JSON.parse(doc.data['profiles.json']);

function evaluate(p) {
  let score = 0;
  const reasons = [];

  if (p.teams &gt;= 3) {
    score += 2;
    reasons.push(&#96;nhiều đội độc lập (&#36;{p.teams} đội)&#96;);
  } else {
    reasons.push(&#96;đội nhỏ (&#36;{p.teams} đội)&#96;);
  }

  if (p.services &gt;= 10) {
    score += 2;
    reasons.push(&#96;nhiều dịch vụ (&#36;{p.services} service)&#96;);
  } else if (p.services &gt;= 6) {
    score += 1;
    reasons.push(&#96;số dịch vụ trung bình (&#36;{p.services} service)&#96;);
  } else {
    reasons.push(&#96;ít dịch vụ (&#36;{p.services} service)&#96;);
  }

  if (p.needsMultiNodeHA) {
    score += 2;
    reasons.push('cần chịu chết cả máy chủ (HA nhiều node)');
  }
  if (p.needsAutoScaleAcrossNodes) {
    score += 2;
    reasons.push('cần tự co giãn ngang theo tải đột biến');
  }
  if (p.hasDedicatedOpsOrManagedBudget) {
    score += 2;
    reasons.push('có người/ngân sách vận hành cụm có quản lý + nâng cấp hằng năm');
  } else {
    reasons.push('CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm');
  }

  let verdict;
  if (score &lt;= 2) {
    verdict = 'KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)';
  } else if (score &lt;= 5 || !p.hasDedicatedOpsOrManagedBudget) {
    verdict =
      'CHƯA CẦN K8s -&gt; ưu tiên PaaS hoặc 2 máy + load balancer; chỉ lên Managed K8s khi có người/ngân sách vận hành';
  } else {
    verdict = 'NÊN dùng Managed Kubernetes (EKS/GKE/AKS) + GitOps';
  }

  return { score, verdict, reasons };
}

for (const p of projects) {
  const res = evaluate(p);
  console.log(&#96;&#92;n[&#36;{p.name}]&#96;);
  console.log(
    &#96;  Thông số : &#36;{p.teams} đội | &#36;{p.services} service | &#36;{p.ramGbPerNode} GB RAM/máy | ngân sách ops: &#36;{p.hasDedicatedOpsOrManagedBudget ? 'Có' : 'Không'}&#96;
  );
  console.log(&#96;  Điểm     : &#36;{res.score}/10&#96;);
  console.log(&#96;  Lý do    : &#36;{res.reasons.join('; ')}&#96;);
  console.log(&#96;  Kết luận : &#36;{res.verdict}&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</code></pre>

<div class="out">CÔNG CỤ ĐÁNH GIÁ QUYẾT ĐỊNH (không phải Kubernetes thật) — so tiêu chí kỹ thuật giữa Docker Compose + 1 VPS và Kubernetes
Đọc hồ sơ dự án: v1 | ConfigMap/architecture-decision-profiles

[Do an SWP391 LabFlow (4 sinh vien, 1 hoc ky)]
  Thông số : 1 đội | 4 service | 2 GB RAM/máy | ngân sách ops: Không
  Điểm     : 0/10
  Lý do    : đội nhỏ (1 đội); ít dịch vụ (4 service); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)

[cuongthai.com hien tai (1 nguoi van hanh, 1 VPS)]
  Thông số : 1 đội | 4 service | 6 GB RAM/máy | ngân sách ops: Không
  Điểm     : 0/10
  Lý do    : đội nhỏ (1 đội); ít dịch vụ (4 service); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)

[Startup nho (2 doi, 6 service, co khach hang tra phi)]
  Thông số : 2 đội | 6 service | 8 GB RAM/máy | ngân sách ops: Không
  Điểm     : 3/10
  Lý do    : đội nhỏ (2 đội); số dịch vụ trung bình (6 service); cần chịu chết cả máy chủ (HA nhiều node); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : CHƯA CẦN K8s -&gt; ưu tiên PaaS hoặc 2 máy + load balancer; chỉ lên Managed K8s khi có người/ngân sách vận hành

[He thong san pham lon / du an outsourcing nhieu doi]
  Thông số : 5 đội | 24 service | 16 GB RAM/máy | ngân sách ops: Có
  Điểm     : 10/10
  Lý do    : nhiều đội độc lập (5 đội); nhiều dịch vụ (24 service); cần chịu chết cả máy chủ (HA nhiều node); cần tự co giãn ngang theo tải đột biến; có người/ngân sách vận hành cụm có quản lý + nâng cấp hằng năm
  Kết luận : NÊN dùng Managed Kubernetes (EKS/GKE/AKS) + GitOps</div>

<p><em>Output keywords:</em> <code>Thông số</code> = specs, <code>Điểm</code> = score, <code>Lý do</code> = reasons, <code>Kết luận</code> = verdict, <code>KHÔNG NÊN</code> = do not use, <code>CHƯA CẦN</code> = not yet needed, <code>NÊN dùng</code> = recommended.</p>

<h4>Step 4 — Inspect the real overhead on your own kind cluster (after Lesson 0.1)</h4>
<p>Once you create your local <code>kind</code> cluster in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>, run these three read-only commands before deploying a single line of your own code:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. Compare your kubectl client version vs the cluster's API server version</span>
kubectl version
<span class="tok-comment"># 2. Inspect real node labels — verify "node-role.kubernetes.io/control-plane" (not "master")</span>
kubectl get nodes --show-labels
<span class="tok-comment"># 3. Count all system Pods Kubernetes must run just to keep itself alive</span>
kubectl get pods -n kube-system</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the author's machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl version</code> prints both <code>Client Version</code> and <code>Server Version</code> (and prints a version-skew warning if the minor versions differ by more than 1); <code>kubectl get nodes --show-labels</code> lists your control-plane node carrying the label <code>node-role.kubernetes.io/control-plane=</code> (confirming the post-1.24 label convention from the Pi-Day lesson); and <code>kubectl get pods -n kube-system</code> lists the cluster's own system Pods (<code>etcd</code>, <code>kube-apiserver</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>, <code>coredns</code>, <code>kube-proxy</code>, and the CNI plugin such as <code>kindnet</code>), all in <code>STATUS: Running</code> with <code>READY: 1/1</code>. <strong>Done when:</strong> you can name at least five system Pods running inside <code>kube-system</code> before your own app even exists, and confirm the exact control-plane node label on your cluster.</p></div>

<h3>5. Why Kubernetes is overkill for student projects (like SWP391) — and when you actually need it</h3>
<p>Picture a typical FPTU SWP391 semester team: four students, ten to twelve weeks, building <strong>LabFlow</strong> (Next.js frontend + Express API + PostgreSQL + Redis). Why does adding Kubernetes usually backfire here?</p>
<ul>
  <li><strong>No multi-node budget:</strong> a student team rents one small VPS (or uses a PaaS). Running Kubernetes on one node removes its main benefit (surviving a dead server) while adding memory overhead and extra layers to break.</li>
  <li><strong>Every week spent debugging YAML is a week stolen from product features:</strong> instead of finishing booking rules, authentication, and tests, the team gets stuck diagnosing CNI networking, PersistentVolume permissions, Ingress TLS certificates, and <code>ImagePullBackOff</code>.</li>
  <li><strong>Bus factor of one:</strong> usually only one member understands the cluster. When that member is busy with another exam right before demo day, nobody else knows how to inspect <code>kubectl describe</code> or fix a stuck rollout.</li>
  <li><strong>Ongoing upgrade debt:</strong> Kubernetes releases three minor versions per year and drops support after roughly one year. A student project finishes in one semester; a single VPS + Compose needs only routine OS security patches and container image updates.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">Does 1 VPS + Compose fit?</span><span class="lz-d">1–2 small teams, fewer than 6 services (0 points in the heuristic above), traffic fits on one server, short brief maintenance windows are acceptable → <strong>Stay on Docker Compose + 1 VPS</strong> (with smoke-test &amp; backups).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Want zero server admin?</span><span class="lz-d">Small team with no time to manage nginx, TLS, or SSH deploys → <strong>Use a paid small PaaS plan</strong> (avoid free tiers that sleep or expire before demo day).</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">True multi-node + multi-team?</span><span class="lz-d">Multiple independent teams (e.g., 3+ teams), many services (e.g., 10+ services in the heuristic), hard HA requirement surviving a dead VM, burst autoscaling across nodes, or strict namespace isolation → <strong>Kubernetes becomes justified</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">Do you have ops capacity?</span><span class="lz-d">Yes → <strong>Choose Managed Kubernetes (EKS/GKE/AKS)</strong> + GitOps so the cloud provider operates <code>etcd</code> and the control plane, while your team owns yearly upgrades and observability.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I will self-host my own Kubernetes control plane on one cheap VPS to avoid EKS/GKE fees."</strong> Running <code>kubeadm</code> on a single cheap VPS gives you the worst of both worlds: you still have a single point of failure (one dead server = total outage), yet you now personally own <code>etcd</code> snapshots, TLS certificate rotation, CNI upgrades, and annual minor upgrades. If you only have one VPS, Docker Compose is dramatically more reliable; when you truly need Kubernetes in production, managed control planes (EKS/GKE/AKS, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Lesson 10.2</a>) usually save far more engineering hours than their monthly fee.</p></div>

<div class="note-ct">
  <p><strong>What Kubernetes would NOT have prevented on <code>cuongthai.com</code>:</strong> In Part 1, we checked which manual tasks Kubernetes automates. Now look at the flip side — four real incidents from <code>cuongthai.com</code> where moving to Kubernetes <em>alone</em> would <strong>not</strong> have saved the day:</p>
  <table>
    <thead>
      <tr><th>Real incident on cuongthai.com</th><th>Would Kubernetes automatically stop it?</th><th>What actually prevents it</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>02/07/2026</strong> — Stale/partial build shipped without route <code>/api/v1/gifs</code> → 404 in production</td><td><strong>No.</strong> Kubernetes happily runs whatever valid container image you hand it; an app returning 404 on one route still passes a basic <code>/healthz</code> check.</td><td>Post-deploy smoke-test checking core routes (already implemented on <code>cuongthai.com</code>; see <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3</a>).</td></tr>
      <tr><td><strong>23/09/2026</strong> — Deploy script pushed current <code>HEAD</code> instead of the deployed commit → 26 undeployed commits leaked to GitHub</td><td><strong>No.</strong> Orchestrators deploy containers; they cannot fix an undisciplined Git release script.</td><td>Pin the exact commit SHA at the start of the release script and push/deploy only that immutable SHA.</td></tr>
      <tr><td><strong>10/10/2026</strong> — Local dev/test run used real production R2 keys → 98 test files on prod bucket &amp; real emails sent to fake addresses</td><td><strong>No.</strong> Kubernetes cannot stop a developer's laptop or a misconfigured Secret from holding production credentials.</td><td>Strict dev/prod credential separation and automatic sandbox mode for storage and email outside production.</td></tr>
      <tr><td><strong>18/08/2026</strong> — Wrong Dockerfile (Alpine/musl vs Prisma glibc) caused ~7 minutes of 502 outage</td><td><strong>Only if you wrote a proper <code>readinessProbe</code>.</strong> Without readiness checks, Kubernetes rolls out the broken Pod too and triggers <code>CrashLoopBackOff</code>.</td><td>Pre-push container startup smoke check in CI + strict <code>readinessProbe</code>.</td></tr>
    </tbody>
  </table>
  <p><strong>Conclusion for <code>cuongthai.com</code>:</strong> for one operator running Next.js + Express + PostgreSQL + Redis on a single 6 GB VPS (building images on a home machine, pulling them onto the VPS, guarded by smoke-tests and a weekly disk-cleanup cron), Docker Compose remains the sharper, lower-risk tool. Learn Kubernetes here to operate multi-node enterprise systems at work — not to complicate a healthy single-VPS site.</p>
</div>

<h3>6. Study roadmap for this course — two paces so you actually finish</h3>
<p>Kubernetes has a steep vocabulary curve in the first week and then suddenly clicks once you see that everything follows the same declarative pattern. This course spans 12 sections (Section 0 through Chapter 11): <strong>Chapters 0–10</strong> each have a hands-on Lab + LabFlow Project Milestone and an 8-question Quiz, while <strong>Chapter 11</strong> has no separate Lab/Quiz because its four lessons are the step-by-step capstone project itself:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Stage 1 · Mental model, kind lab &amp; core workloads (Section 0 – Ch 2)</div><div class="lz-nsub">Set up <code>kind</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1</a>), master cluster architecture (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2</a>), Pods, <code>kubectl</code>, YAML, Labels (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">1.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">1.4</a>), Deployments, rolling updates/rollbacks (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>), and Jobs (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Stage 2 · Networking, config &amp; stateful data (Ch 3 – Ch 5)</div><div class="lz-nsub">Services, CoreDNS, Ingress &amp; Gateway API (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">3.4</a>), ConfigMaps &amp; Secrets (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">4.2</a>), Kustomize (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4</a>), Volumes, StatefulSets, and whether to run PostgreSQL in-cluster (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">5.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Stage 3 · Reliability, GitOps &amp; security (Ch 6 – Ch 8)</div><div class="lz-nsub">Probes, requests/limits/OOMKilled, HPA, PDB &amp; graceful shutdown (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">6.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">6.4</a>), Helm charts, GitOps with Argo CD (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>), RBAC, NetworkPolicy, Pod Security Standards (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Stage 4 · Debugging, managed cloud, interviews &amp; Capstone (Ch 9 – Ch 11)</div><div class="lz-nsub">Systematic troubleshooting (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">9.4</a>), EKS/GKE/AKS &amp; real cost (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2</a>), interview drills (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3</a>), and shipping the full LabFlow booking app (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">11.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-4-tong-ket">11.4</a>).</div></div></div>
</div>

<p>Choose the pace that matches your current goal:</p>
<table>
  <thead>
    <tr><th>Track</th><th>Who it fits</th><th>Focus chapters</th><th>Estimated pace</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Track A — OJT / Junior Backend Interview Essentials</strong></td><td>Preparing for internship interviews (such as FPT Software) in a few weeks; need to speak confidently and debug dev/staging Pods.</td><td>Section 0 → Ch 1 → Ch 2 → Ch 3 (3.1–3.3) → Ch 4 (4.1–4.2) → Ch 6 (6.1, 6.2, 6.4) → Ch 9 (9.1) → Ch 10 (10.3).</td><td>2–3 weeks (~45–60 min/day)</td></tr>
    <tr><td><strong>Track B — Full Production &amp; Operations Mastery</strong></td><td>Aiming for DevOps/SRE/backend roles operating large-scale systems; building the complete LabFlow capstone with Helm + Argo CD + security hardening.</td><td>All chapters 0 → 11 in order: complete every Lab + LabFlow Project Milestone + Quiz for Chapters 0–10, plus the 4 capstone steps in Chapter 11.</td><td>6–8 weeks (~1–2 chapters/week)</td></tr>
  </tbody>
</table>

<p><strong>How to study each lesson so it sticks:</strong> (1) read the concept and run the local Node simulation first so you see the exact rule without cluster friction; (2) run the <code>kind</code> commands and <strong>intentionally break one thing</strong> (a wrong image tag, a mismatched label, a deleted Pod) so you recognize the real error output under pressure; (3) write a 5-line personal runbook note after each chapter. You can also track broader platform milestones on <a href="/roadmap/kubernetes">/roadmap/kubernetes</a> and <a href="/roadmap/devops">/roadmap/devops</a>, and later go deeper into operational discipline in <a href="/courses/van-hanh-he-thong-lon">Large-Scale Operations</a>, <a href="/courses/incident-response">Incident Response</a>, <a href="/courses/distributed-systems">Distributed Systems</a> (Raft behind <code>etcd</code>), and <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> (all in-progress companion courses).</p>

<div class="pitfall co-tieu-de"><p><strong>Trap — Reading all 11 chapters passively without breaking a single Pod.</strong> Kubernetes error messages (<code>Pending</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code>, <code>OOMKilled</code>) look intimidating the first time you see them in a real staging cluster during OJT. If you deliberately trigger and fix each of those states in your local <code>kind</code> lab while studying, you will stay calm when a production alert fires later.</p></div>

<h3>🏢 How companies actually do it</h3>
<ul>
  <li><strong>Upgrades are staged, never YOLO'd on production:</strong> platform teams read the Kubernetes release deprecation list, upgrade <code>dev</code> → <code>staging</code> → <code>prod</code> weeks apart, and run automated checks against deprecated API versions and node labels (the direct antidote to Reddit Pi-Day).</li>
  <li><strong>No unattended bulk OS patching on cluster nodes:</strong> instead of letting <code>unattended-upgrades</code> restart <code>systemd-networkd</code> on every VM at once (the Datadog 2023 lesson), teams roll out new immutable node images one node group or availability zone at a time using <code>kubectl cordon</code> + <code>kubectl drain</code>.</li>
  <li><strong>Git is the single source of truth:</strong> manifests live in Git repositories, go through pull request reviews like application code, and are reconciled by CI/CD or GitOps (Argo CD) — developers do not run ad-hoc <code>kubectl apply</code> against production, and production RBAC is read-only for normal dev accounts.</li>
  <li><strong>Managed control planes &amp; namespace cost visibility:</strong> many companies pay AWS EKS, Google GKE, or Azure AKS to run <code>etcd</code> and control-plane nodes rather than staffing a self-hosted control-plane team, and they track CPU/RAM cost per namespace to prevent idle clusters from burning budget.</li>
  <li><strong>Runbooks and blameless postmortems:</strong> after an outage (like Datadog's or Reddit's), strong engineering teams publish clear root-cause timelines and turn every lesson into an automated guardrail — never just "tell engineers to be more careful next time."</li>
</ul>

<h3>🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] "Did your 4-person university project use Kubernetes? Why or why not?"</strong>
    <ul>
      <li><em>Model answer:</em> "No — we ran it with Docker Compose on a single VPS (and practiced Kubernetes separately on a local <code>kind</code> cluster). For four services on one server with one small team, Kubernetes adds control-plane memory overhead, YAML/CNI debugging time, and zero multi-node high availability. We focused on clean Dockerfiles, automated smoke-tests, and backups instead."</li>
      <li><em>Follow-up "Why?" question:</em> "Then what would have to change in that project before you would recommend moving to Kubernetes?" (Point to multiple independent teams/services, true multi-node HA, burst autoscaling, and ops capacity for managed K8s.)</li>
      <li><em>Common mistake:</em> Saying "we did not use it because it was too hard" (sounds unprepared) or claiming you ran K8s on one cheap VPS without being able to explain what problem it solved.</li>
    </ul>
  </li>
  <li><strong>[Intern / Fresher → 1 year] "When is it actually worth migrating from Docker Compose on a VPS to Kubernetes?"</strong>
    <ul>
      <li><em>Model answer:</em> "When you outgrow a single machine and a single team: multiple services deployed independently by several teams, a hard requirement to survive whole-node failures without manual intervention, automatic horizontal scaling across nodes, and budget/people to operate a managed cluster (EKS/GKE/AKS) including yearly minor upgrades."</li>
      <li><em>Follow-up "Why?" question:</em> "Why do you specify <em>managed</em> Kubernetes instead of installing it yourself on three VMs?" (Operating <code>etcd</code> quorum, backups, certificate rotation, and control-plane upgrades is high-risk undifferentiated heavy lifting.)</li>
      <li><em>Common mistake:</em> Saying "whenever you want zero-downtime deploys or auto-restart" as if those two needs alone justify Kubernetes. Docker Compose already handles auto-restart on crash (<code>restart: unless-stopped</code>), while Compose does <em>not</em> include built-in rolling updates (zero-downtime requires building your own blue-green / nginx upstream swap, using a PaaS, or accepting brief maintenance windows as in Gate 1). The real triggers for moving to Kubernetes are <strong>multiple machines, multiple teams, and high availability when a whole node dies</strong> — not those two items in isolation.</li>
    </ul>
  </li>
  <li><strong>[1–2 years] "A Pod keeps entering <code>CrashLoopBackOff</code> after a new deployment. How does Kubernetes's retry timer behave, and what do you inspect first?"</strong>
    <ul>
      <li><em>Model answer:</em> "<code>CrashLoopBackOff</code> means the container starts and exits repeatedly; kubelet delays each restart exponentially — 10s, 20s, 40s… up to a 300-second (5-minute) cap — and only resets the backoff timer after the container runs stably for 10 minutes. First I run <code>kubectl describe pod</code> (check exit code — e.g., 137 for OOMKilled — and Events) and <code>kubectl logs --previous</code> to read the crash log from the previous container run, then roll back the bad Deployment if production is impacted."</li>
      <li><em>Follow-up "Why?" question:</em> "If the broken Pod is crashing, why didn't users immediately get 502 errors if the Deployment was configured well?" (A working <code>readinessProbe</code> keeps the broken new Pod out of Service endpoints while old healthy Pods keep serving traffic.)</li>
      <li><em>Common mistake:</em> Running plain <code>kubectl logs</code> without <code>--previous</code> (often empty if the container just restarted) or deleting the Pod repeatedly expecting it to magically fix a broken image.</li>
    </ul>
  </li>
  <li><strong>[3+ years / SRE] "Give a real-world example of how a Kubernetes upgrade or node OS patch can cause a widespread outage, and how you design your upgrade process to prevent it."</strong>
    <ul>
      <li><em>Model answer:</em> "Two well-documented cases: Reddit's Pi-Day outage (03/2023), where upgrading 1.23→1.24 replaced the <code>node-role.kubernetes.io/master</code> label with <code>control-plane</code> and broke Calico route-reflector selection; and Datadog's outage (03/2023), where a bulk <code>systemd</code> update restarted <code>systemd-networkd</code> and wiped Cilium CNI routes across regions. To prevent both, I audit API/label deprecations against every cluster add-on before upgrading, disable bulk unattended OS patching on nodes, test every upgrade in a staging cluster that mirrors production CNI/add-ons, and roll node pools gradually across failure domains with PDBs and health gates."</li>
      <li><em>Follow-up "Why?" question:</em> "Why does the Kubernetes release policy force you to build this upgrade muscle instead of staying on one stable version for five years?" (Kubernetes only supports the latest three minor versions, roughly one year per minor; staying behind loses security patches and causes unsupported version skew.)</li>
      <li><em>Common mistake:</em> Treating cluster upgrades as a cloud console button click without checking CNI, Ingress/Gateway, and operator compatibility.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <p><strong>Scenario:</strong> You are preparing for an internship technical review and want both a hands-on fix for a simulated upgrade outage and an honest architecture recommendation for your own semester project. (Make sure you have saved all six YAML and <code>.mjs</code> files from Section 4 into <code>chay/k8s-0-9-bat-dau-khi-khong-co/</code> and run <code>npm install js-yaml@4</code> from the project root before starting.)</p>
  <ol>
    <li>Run <code>node chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code> and observe the <code>0/3</code> node match failure on cluster 1.24.</li>
    <li>Open <code>chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</code>, change <code>nodeSelectorKey</code> from <code>"node-role.kubernetes.io/master"</code> to <code>"node-role.kubernetes.io/control-plane"</code>, re-run <code>01-piday-label-sim.mjs</code>, and confirm that the <code>[Cụm 1.24 — sau nâng cấp]</code> line changes to <code>Khớp 3/3 node</code> with the safe-upgrade message (the <code>[Cụm 1.23]</code> line showing <code>0/3</code> is expected because the script hardcodes the old <code>master</code> label for 1.23). Then restore the original file (or keep a backup copy) so you remember the before/after difference.</li>
    <li>Run <code>node chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code> (if <code>kubectl</code> is not installed yet, read the sample output in Step 2 and re-run Part 1 after <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>). Note which supported Kubernetes minor versions your local <code>kubectl</code> is compatible with under the ±1 minor rule, and record the timestamp <code>t</code> of the <strong>first 300-second capped wait</strong> (<code>t=322s</code>, on crash #6 — distinct from the <code>924s</code> total after 7 crashes).</li>
    <li>Copy <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code> to a temporary file (e.g., <code>my-project.yaml</code>), add a new object to the JSON array inside <code>data['profiles.json']</code> describing your own SWP391 / personal project, and run <code>node chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs my-project.yaml</code>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-piday-label-sim.mjs</code> prints <code>Khớp 3/3 node</code> on the <code>[Cụm 1.24 — sau nâng cấp]</code> line and the <code>AN TOÀN CHO CỤM 1.24+</code> message after your YAML edit; you record <code>t=322s</code> for the first 300s backoff wait and explain in two sentences why Reddit Pi-Day and Datadog 2023 both hit the CNI layer; and you have a written score + verdict from <code>03-do-you-need-k8s.mjs</code> for your own project along with your chosen Track (A or B) for this course.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Operational tax</span><span class="v">The recurring engineering effort required just to keep infrastructure healthy — yearly cluster upgrades, CNI/TLS maintenance, monitoring, and security patching.</span></div>
  <div class="kv"><span class="k">CNI (Container Network Interface)</span><span class="v">The networking plugin (such as Calico, Cilium, or kindnet) that assigns Pod IPs and routes traffic between Pods across worker nodes.</span></div>
  <div class="kv"><span class="k">Route reflector</span><span class="v">A central BGP routing node used by plugins like Calico to distribute network routes across large clusters without every node peering with every other node.</span></div>
  <div class="kv"><span class="k">Version skew policy</span><span class="v">Kubernetes's official compatibility rule between components — for example, <code>kubectl</code> is supported within ±1 minor version of <code>kube-apiserver</code>.</span></div>
  <div class="kv"><span class="k">End of Life (EOL)</span><span class="v">The date a Kubernetes minor release (or add-on like Ingress NGINX in March 2026) stops receiving bug fixes and security patches.</span></div>
  <div class="kv"><span class="k">CrashLoopBackOff</span><span class="v">A Pod container waiting state where kubelet delays repeated restarts exponentially (10s, 20s, 40s… capped at 300s) until the container stays healthy for 10 minutes.</span></div>
  <div class="kv"><span class="k">Blameless postmortem</span><span class="v">A structured incident report focused on root causes, timelines, and systemic safeguards rather than blaming an individual engineer.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Kubernetes is a commercial airliner, not a delivery van: it solves multi-node, multi-team scale at the price of a permanent operational tax (yearly minor upgrades, CNI, RBAC, TLS, observability).</li>
  <li>Real documented outages prove small mismatches cascade cluster-wide: Reddit Pi-Day (14/03/2023) broke Calico route reflection via a renamed 1.24 node label, and Datadog (08/03/2023) lost Cilium routes when a bulk <code>systemd</code> patch restarted <code>systemd-networkd</code>.</li>
  <li>Unmaintained clusters are a security risk: Kubernetes supports only 3 minor versions (~1 year each), <code>CVE-2018-1002105</code> showed the blast radius of an unpatched API server, <code>Secret</code> uses <code>base64</code> (encoding anyone can reverse — NOT security encryption, and stored unencrypted in <code>etcd</code> by default), and <code>Ingress NGINX</code> retired in March 2026.</li>
  <li>For student projects (like SWP391) and single-VPS products (like <code>cuongthai.com</code>), Docker Compose + smoke-tests + backups is simpler, cheaper, and often more reliable than a single-node Kubernetes cluster.</li>
  <li>Kubernetes does not automatically fix bad Dockerfiles without probes, missing route smoke-tests, undisciplined Git release scripts, or leaked production credentials.</li>
  <li>Pick Track A (2–3 weeks) for internship interview readiness or Track B (6–8 weeks) for full production &amp; capstone mastery, and next move to <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a> to build your local <code>kind</code> lab.</li>
</ul>

<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">💥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A curated public catalog of real production Kubernetes outages — including Reddit Engineering's "You Broke Reddit: The Pi-Day Outage" postmortem and many CNI, DNS, upgrade, and OOM incidents.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Datadog — Multi-Region Infrastructure Connectivity Issue (08/03/2023)</span><span class="lc-sub">Official engineering postmortem explaining how an automatic systemd security update flushed Cilium CNI routes across regions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Blog — Ingress NGINX Retirement (11/11/2025)</span><span class="lc-sub">Official announcement from SIG Network and the Security Response Committee ending Ingress NGINX maintenance in March 2026 and recommending migration paths such as Gateway API.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Official tracking issue for the high-severity API server privilege escalation vulnerability and why patching &amp; restricting API access matters.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Release History &amp; Support Policy</span><span class="lc-sub">Check the 3 currently supported minor versions, ~1-year patch window, and exact end-of-life dates before planning upgrades.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Official compatibility rules between kube-apiserver, kubelet, kube-proxy, and kubectl (±1 minor version).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Exact rules for container restarts, CrashLoopBackOff (10s → 300s cap, 10-minute reset), and Pod phases.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Sự cố thật, giới hạn &amp; lộ trình học</span>
<h2>Khi Kubernetes "cắn ngược": những sự cố thật ngoài đời, vì sao đồ án sinh viên không cần nó, và lộ trình học không nản</h2>
<p class="lead">Ở bài <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a>, bạn đã thấy mặt sáng của Kubernetes: khai báo trạng thái mong muốn, tự lành và quản lý cả đội máy chủ như một hệ thống thống nhất. Trước khi dựng cụm cục bộ đầu tiên ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>, bạn cần biết nửa còn lại của sự thật: những sự cố thật có nguồn khiến cả hệ thống lớn sập nhiều giờ, tiêu chí kỹ thuật rõ ràng để biết khi nào đồ án sinh viên hay một VPS <strong>không cần</strong> Kubernetes, và lộ trình học vừa sức để đi hết khoá mà không bỏ dở giữa chừng.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Bài 15.4: Từ Compose tới Kubernetes — và khi nào bạn KHÔNG cần nó</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS — Bài 14.3: Chọn nền tảng: VPS, PaaS, serverless hay Kubernetes, với giá thật</a>: bảng đối chiếu nhanh Compose/Swarm/Kubernetes, mức RAM cụm <code>kind</code> rỗng tiêu thụ, bảng tầng trách nhiệm và 4 hoá đơn giá thật cho một đồ án. Bài này <strong>không</strong> giảng lại bảng đó hay bảng giá cũ; thay vào đó đi sâu vào <strong>các sự cố Kubernetes thật ngoài đời có nguồn</strong>, cái giá vận hành thật sự của cụm, bộ tiêu chí quyết định cho đồ án sinh viên / <code>cuongthai.com</code>, và lộ trình học từng chặng của khoá.</p></div>

<h3>1. Hình ảnh đời thường: đừng mua máy bay thương mại chỉ để đi chợ</h3>
<p>Ở phần 1, ta ví Kubernetes như ban quản lý một chuỗi quán ăn. Giờ hãy nhìn sang <em>chi phí sở hữu và vận hành</em> bằng một hình ảnh đời thường khác:</p>
<ul>
  <li><strong>Một VPS + Docker Compose</strong> giống như <strong>chiếc xe máy hoặc xe tải nhỏ tin cậy</strong>. Bạn tự kiểm dầu, tự khoá cửa nhà, cần chở hàng là nổ máy đi ngay. Xịt lốp thì tấp vào lề vá trong mười phút.</li>
  <li><strong>Kubernetes</strong> giống như <strong>một chiếc máy bay thương mại kèm đài kiểm soát không lưu và đội bảo dưỡng định kỳ</strong>. Nó chở hàng trăm hành khách xuyên lục địa an toàn — việc chiếc xe máy không bao giờ làm được. Đổi lại, bạn phải trả một khoản <strong>thuế vận hành</strong> (operational tax — công sức duy trì hệ thống lặp đi lặp lại dù không thêm tính năng mới): lịch kiểm định bắt buộc hằng năm (nâng cấp phiên bản cụm), quy trình kiểm tra dày đặc (RBAC, probe, giới hạn tài nguyên), chi phí bến bãi ngay cả khi vắng khách (control plane + node), và một quy luật nghiệt ngã: <em>chỉ một cảm biến lệch nhau rất nhỏ cũng đủ làm cả đội bay nằm đất</em>.</li>
</ul>
<p>Kỹ sư nhiều năm kinh nghiệm vừa quý Kubernetes, vừa kiên quyết từ chối đưa nó vào dự án nhỏ vì cùng một lý do: họ hiểu rõ bên dưới một lệnh <code>kubectl apply</code> có bao nhiêu bánh răng có thể kẹt. Biết khi nào <strong>không</strong> dùng Kubernetes chính là dấu hiệu nhanh nhất giúp bạn ghi điểm tư duy kỹ thuật trong buổi phỏng vấn thực tập hoặc phỏng vấn backend.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Resume-Driven Development" (chọn Kubernetes để làm đẹp CV thay vì giải bài toán thật).</strong> Rất nhiều nhóm sinh viên ép một đồ án 4 dịch vụ chạy lên Kubernetes vì nghĩ ghi vào CV sẽ "oai" hơn. Kết quả là nửa nhóm mất mấy tuần vật lộn với <code>ImagePullBackOff</code>, chứng chỉ Ingress TLS hỏng hoặc mất dữ liệu volume, tới sát ngày bảo vệ thì không kịp làm tính năng chính. Tệ hơn, khi phỏng vấn, anh kỹ sư chỉ hỏi một câu: <em>"Đồ án 4 dịch vụ chạy trên 1 máy, sao em dùng Kubernetes?"</em> — nếu câu trả lời chỉ là "vì công ty hay dùng", bạn sẽ bị trừ điểm vì thiếu tư duy đánh đổi. Cách khôn ngoan nhất: học Kubernetes thật chắc trên cụm <code>kind</code> cục bộ (đúng như khoá này), còn đồ án sinh viên thì triển khai bằng công cụ gọn nhẹ, ổn định nhất.</p></div>

<h3>2. Sự cố thật có nguồn — khi Kubernetes sập ngoài đời</h3>
<p>Bài giới thiệu công nghệ luôn kể về tự lành (self-healing) và cập nhật không gián đoạn. Nhưng các bản mổ xẻ sự cố thật (postmortem — báo cáo phân tích nguyên nhân gốc sau sự cố) cho thấy một mặt khác: khi một giả định nhỏ bị lệch, cơ chế tự động hoá ở cấp cụm của Kubernetes có thể <strong>làm sự cố lan ra toàn cụm</strong> thay vì chỉ hỏng một máy đơn lẻ. Hãy mổ xẻ ba nhóm tình huống có nguồn chính thống dưới đây:</p>

<h4>Vụ 1 — Reddit "Pi-Day" (14/03/2023): đổi tên đúng một cái nhãn làm sập mạng toàn cụm</h4>
<p>Ngày 14/03/2023 (ngày số Pi), mạng xã hội Reddit sập trên phạm vi toàn cầu kéo dài <strong>nhiều giờ</strong> ngay sau khi nâng cấp một cụm Kubernetes production từ bản <code>1.23</code> lên <code>1.24</code> (được đội kỹ thuật RedditEng thuật lại trong bài <em>"You Broke Reddit: The Pi-Day Outage"</em> và lưu trong danh mục sự cố công khai <code>k8s.af</code>).</p>
<ul>
  <li><strong>Thứ thay đổi ở Kubernetes 1.24:</strong> nhãn (label) cũ gắn trên các máy chủ điều khiển là <code>node-role.kubernetes.io/master</code> không còn dùng nữa, được thay bằng nhãn chuẩn <code>node-role.kubernetes.io/control-plane</code>.</li>
  <li><strong>Thứ bị đứt:</strong> Reddit dùng plugin mạng <strong>Calico CNI</strong> (Container Network Interface — thành phần nối mạng giữa các Pod trên nhiều node). Cấu hình <em>route reflector</em> (nút trung tâm trao đổi bảng định tuyến bằng giao thức <strong>BGP</strong> — Border Gateway Protocol — để các máy chủ biết dải IP Pod nằm ở đâu) trong Calico đang chọn các node điều khiển bằng nhãn cũ <code>node-role.kubernetes.io/master</code>. Khi nâng cấp lên 1.24 đổi nhãn node sang <code>control-plane</code>, bộ lọc này khớp <strong>0 node</strong> — hệ thống mất toàn bộ route reflector, định tuyến liên-node tê liệt.</li>
  <li><strong>Bài học &amp; cách phòng:</strong> trong Kubernetes, <strong>nhãn (label) là hợp đồng vận hành đang chạy thật</strong>, không phải dòng ghi chú cho đẹp. Nâng cấp cụm không bao giờ chỉ là "bấm nút nâng phiên bản" — trước mỗi lần nâng bản minor, đội vận hành phải rà toàn bộ công cụ phụ trợ (CNI, Ingress, giám sát, operator) với danh sách mục bị gỡ bỏ (deprecation) trên cụm staging trước.</li>
</ul>

<h4>Vụ 2 — Datadog sập đa vùng (08/03/2023): bản vá hệ điều hành xoá sạch tuyến mạng của CNI</h4>
<p>Chỉ sáu ngày trước vụ Reddit, vào 06:00 UTC ngày 08/03/2023, nền tảng giám sát Datadog gặp sự cố mất kết nối nghiêm trọng trên nhiều vùng hạ tầng (được công bố minh bạch trên blog kỹ thuật chính thức của Datadog — link cuối bài).</p>
<ul>
  <li><strong>Ngòi nổ:</strong> một bản cập nhật bảo mật tự động cho <code>systemd</code> được áp đồng loạt lên nhiều máy ảo Ubuntu 22.04 (<code>systemd v249</code>).</li>
  <li><strong>Thứ bị đứt:</strong> khi dịch vụ mạng hệ điều hành <code>systemd-networkd</code> khởi động lại trong quá trình cập nhật, nó xoá các tuyến định tuyến (route) mà plugin mạng <strong>Cilium CNI</strong> đang quản lý. Kết quả là các node và Pod giữa nhiều vùng đột ngột mất kết nối với nhau.</li>
  <li><strong>Bài học &amp; cách phòng:</strong> Kubernetes <strong>không</strong> thay thế Linux — nó đứng <em>trên</em> Linux, máy ảo, nhân hệ điều hành và plugin mạng. Một bản vá hệ điều hành tưởng chừng vô hại nếu tự động chạy đồng loạt không phân vùng có thể đánh sập hàng loạt node đang khoẻ mạnh cùng một lúc. Ở công ty, node chạy cụm phải tắt kiểu tự cập nhật ồ ạt, thay bằng cập nhật theo từng nhóm nhỏ (canary / từng vùng) hoặc thay node bằng ảnh mới đã kiểm thử.</li>
</ul>

<h4>Vụ 3 — "Mục ruỗng thầm lặng": Ingress NGINX ngừng bảo trì (03/2026) và vòng đời hỗ trợ ngắn của cụm</h4>
<p>Không phải sự cố nào cũng nổ ra ngay lập tức — dựng cụm lên rồi bỏ quên không chăm sẽ âm thầm tích tụ lỗ hổng bảo mật và nợ nâng cấp.</p>
<p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Bài 0.8</a>: lỗi leo thang quyền <code>CVE-2018-1002105</code> (issue <code>#71411</code>) cho thấy hậu quả khi phơi và không vá <code>kube-apiserver</code>. Bên cạnh đó, <code>Secret</code> dùng <code>base64</code> — mà <code>base64</code> chỉ là cách biểu diễn (encode), ai cũng giải ngược được, <strong>KHÔNG phải mã hoá bảo mật (encrypt)</strong>; <code>Secret</code> mặc định cũng lưu không mã hoá trong <code>etcd</code> (cách bảo vệ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Bài 4.2</a>).</p>
<ul>
  <li><strong>Hệ sinh thái ngừng bảo trì — Ingress NGINX dừng từ 03/2026:</strong> ngày 11/11/2025, nhóm SIG Network và Security Response Committee của Kubernetes công bố thông báo chính thức (link cuối bài): <code>Ingress NGINX</code> chỉ còn được bảo trì cố gắng tới <strong>tháng 03/2026</strong>, sau đó <strong>không còn bản phát hành, sửa lỗi hay vá bảo mật nào nữa</strong>. Điểm nguy hiểm của kiểu "mục ruỗng thầm lặng" này là các bản đã cài vẫn chạy bình thường: nếu một đội mới chép hướng dẫn cũ từ blog mấy năm trước, họ vô tình dựng một cổng đón lưu lượng Internet không còn được vá bảo mật lên production. Hướng đi hiện nay là chuyển sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Gateway API</a> (<code>gateway.networking.k8s.io/v1</code>) hoặc một Ingress controller khác còn được duy trì tích cực (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Bài 3.3</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Bài 3.4</a>).</li>
  <li><strong>Vòng đời hỗ trợ ngắn (~1 năm mỗi bản minor):</strong> Kubernetes chỉ vá <strong>3 bản minor mới nhất</strong> (tính đến 06/12/2026: <code>1.35</code> hết hỗ trợ 28/02/2027, <code>1.36</code> hết 28/06/2027, <code>1.37</code> hết 28/10/2027), và <code>kubectl</code> chỉ được hỗ trợ trong phạm vi lệch <strong>±1 bản minor</strong> so với <code>kube-apiserver</code>. Một nhóm nhỏ dựng cụm rồi quên nâng cấp trong một năm sẽ âm thầm mất vá bảo mật và đối mặt chuỗi nâng cấp nhiều chặng đầy rủi ro.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngòi nổ</span><span class="lz-t">Một lệch pha rất nhỏ</span><span class="lz-d">Đổi tên một nhãn khi nâng 1.23 → 1.24 (Reddit Pi-Day) hoặc bản vá <code>systemd</code> khởi động lại <code>systemd-networkd</code> (Datadog 2023).</span></div>
  <div class="lz-step"><span class="lz-k">Vùng sập</span><span class="lz-t">Tầng mạng CNI gãy định tuyến</span><span class="lz-d">Route reflector khớp 0 node hoặc bảng route của Cilium bị xoá sạch — giao tiếp giữa các Pod và giữa các node đứt đồng loạt.</span></div>
  <div class="lz-step"><span class="lz-k">Rủi ro dây chuyền (kịch bản giả định)</span><span class="lz-t">Tự động hoá có thể làm chậm hồi phục</span><span class="lz-d"><em>Kịch bản giả định minh hoạ cơ chế, không phải diễn biến ghi trong postmortem của Reddit/Datadog:</em> khi mạng cụm đứt, các phép kiểm sức khoẻ và vòng điều hoà tự động vẫn tiếp tục chạy theo cấu hình, dễ khiến việc khôi phục phức tạp hơn nếu thiếu quy trình ứng phó.</span></div>
  <div class="lz-step"><span class="lz-k">Phòng thủ</span><span class="lz-t">Thử staging, rà nhãn, cuộn từng phần</span><span class="lz-d">Kiểm mọi bản nâng minor và bản vá OS trên staging trước; rà deprecation của add-on; cập nhật node theo từng vùng độc lập.</span></div>
</div>

<p>Từ các bản mổ xẻ sự cố thật ngoài đời (như những vụ lưu trên <strong>Kubernetes Failure Stories</strong> — <code>k8s.af</code>), dưới đây là <strong>5 nhóm lỗi vận hành hay gặp (tác giả tổng hợp để dễ học, không phải phân loại chính thức của <code>k8s.af</code>)</strong>:</p>
<table>
  <thead>
    <tr><th>5 nhóm lỗi vận hành hay gặp (tác giả tổng hợp, không phải phân loại của k8s.af)</th><th>Kiểu lỗi thường gặp</th><th>Học cách chặn ở bài nào</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Lệch phiên bản &amp; mục bị gỡ khi nâng cấp</strong></td><td>API cũ bị bỏ, đổi nhãn node (vụ Pi-Day), hoặc lệch phiên bản <code>kubectl</code>/cụm vượt ±1 minor.</td><td>Bài này · <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1</a></td></tr>
    <tr><td><strong>Gãy mạng CNI &amp; lỗi DNS trong cụm</strong></td><td>Mất route CNI (vụ Datadog), gãy định tuyến liên-node (vụ Pi-Day), hoặc lỗi kết nối mạng và phân giải tên DNS trong cụm.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Bài 3.2</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">Bài 9.4</a></td></tr>
    <tr><td><strong>Quên đặt giới hạn tài nguyên / bị OOMKilled</strong></td><td>Container không giới hạn RAM dùng vượt mức cho phép và bị nhân Linux giết (<code>OOMKilled</code>, mã thoát 137 = 128 + 9 theo tín hiệu SIGKILL), tạo áp lực bộ nhớ lên node dùng chung.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Bài 6.2</a></td></tr>
    <tr><td><strong>Probe cấu hình sai tự giết ứng dụng</strong></td><td><code>livenessProbe</code> kiểm tra cả phụ thuộc bên ngoài đang chậm; khi phụ thuộc đó khựng một nhịp, kubelet khởi động lại cả các Pod API đang khoẻ (cũng đã mổ xẻ ở <a href="/courses/observability-monitoring/learn?lessonSlug=obs-8-2-tu-ban-vao-chan">Observability 8.2</a>).</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a></td></tr>
    <tr><td><strong>Dữ liệu / etcd &amp; hở bảo mật</strong></td><td>Chạy CSDL không kiểm phục hồi sao lưu, để hở <code>kube-apiserver</code>, cấp quyền RBAC quá tay hoặc mở trắng mạng nội bộ.</td><td><a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">Bài 5.3</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1</a> · <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">8.2</a></td></tr>
  </tbody>
</table>

<h3>3. Bạn đang ở đâu trong cụm — mỗi sự cố "đánh" vào tầng nào?</h3>
<p>Mọi sự cố Kubernetes sẽ hết mơ hồ khi bạn đặt nó đúng lên chồng 4 tầng kiến trúc của cụm. Tầng càng nằm sâu bên dưới mà gãy, bán kính ảnh hưởng (blast radius) càng rộng (từng thành phần sẽ được giải thích kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2</a>):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Ứng dụng (Workloads) &amp; kubelet</span><span class="lz-v">Các Pod, container, probe và giới hạn CPU/RAM do <strong>kubelet</strong> trực tiếp trông nom. Lỗi ở tầng này (<code>CrashLoopBackOff</code>, <code>OOMKilled</code> mã 137, sai <code>readinessProbe</code>) thường khoanh gọn trong <em>một dịch vụ</em> — trừ khi bạn quên đặt limit làm cạn RAM cả máy.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Tầng điều khiển (Control Plane)</span><span class="lz-v"><strong>kube-apiserver</strong>, <strong>etcd</strong>, <strong>kube-scheduler</strong> và <strong>kube-controller-manager</strong>. Lỗi ở đây (<code>CVE-2018-1002105</code>, mất <strong>quorum</strong> — quá nửa số bản <code>etcd</code> phải sống để đồng thuận ghi dữ liệu, lệch phiên bản hết hỗ trợ) làm tê liệt việc deploy, co giãn, tự lành — hoặc mở cửa cho kẻ xấu chiếm toàn cụm.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Mạng cụm (CNI / kube-proxy / CoreDNS)</span><span class="lz-v">Lo cấp IP Pod, bảng định tuyến liên-node và phân giải tên Service. Lỗi ở đây (<strong>Reddit Pi-Day 2023</strong> lệch nhãn Calico, lỗi định tuyến hay phân giải DNS trong cụm) cắt đứt liên lạc giữa <em>mọi</em> dịch vụ cùng lúc.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Hệ điều hành &amp; Hạ tầng (Linux / systemd / VM / Đĩa)</span><span class="lz-v">Máy chủ Linux, nhân hệ điều hành, ổ đĩa và mạng đám mây bên dưới. Lỗi ở đây (<strong>Datadog 2023</strong> <code>systemd-networkd</code> xoá route, đĩa node đầy khiến kubelet đuổi Pod) rút luôn tấm sàn dưới chân Kubernetes.</span></div>
</div>

<p><strong>Giải nghĩa nhanh 1 dòng cho các thuật ngữ vừa gặp (sẽ học sâu ở các bài sau):</strong></p>
<ul>
  <li><strong><code>taint</code> / <code>toleration</code> / <code>tolerationSeconds</code>:</strong> <code>taint</code> là dấu đặt trên node để đẩy các Pod không chịu được nó (<code>NoSchedule</code>: không xếp mới; <code>NoExecute</code>: đuổi cả Pod đang chạy); <code>toleration</code> là khai báo trên Pod cho phép nó chịu taint đó; <code>tolerationSeconds</code> (dùng với <code>NoExecute</code>) là thời gian Pod còn được ở lại trước khi bị đuổi, vd <code>300</code> = 5 phút.</li>
  <li><strong><code>readinessProbe</code> &amp; endpoint của Service:</strong> <code>readinessProbe</code> là phép kiểm xem Pod đã sẵn sàng nhận khách chưa (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a>); chỉ Pod đạt mới được thêm vào danh sách địa chỉ đích (<em>endpoint</em>) của Service (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>).</li>
  <li><strong><code>ReplicaSet</code>:</strong> bộ điều khiển đứng sau Deployment, luôn giữ đúng số lượng bản sao Pod khai báo và tự tạo bù khi thiếu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Bài 2.1</a>).</li>
  <li><strong><code>kube-proxy</code> &amp; <code>CoreDNS</code>:</strong> <code>kube-proxy</code> duy trì luật chuyển tiếp lưu lượng Service trên mỗi node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>); <code>CoreDNS</code> là máy chủ DNS nội bộ dịch tên Service thành địa chỉ IP trong cụm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Bài 3.2</a>).</li>
  <li><strong><code>BGP</code> &amp; <code>quorum</code> của <code>etcd</code>:</strong> <code>BGP</code> là giao thức định tuyến giúp các node trao đổi dải IP Pod; <strong>quorum</strong> là quá nửa số bản <code>etcd</code> phải sống đồng thời để cụm được phép ghi trạng thái mới (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2</a>).</li>
</ul>

<p><strong>Nếu… thì sao?</strong> Hãy tự hỏi hai tình huống thật sau để không tin vào lời đồn "lên Kubernetes là không bao giờ sập":</p>
<ul>
  <li><em>Nếu một Worker Node đột ngột mất điện khi đang chạy API của bạn thì sao?</em> Kubernetes <strong>không</strong> dựng bù Pod trong một giây. Đầu tiên controller phải đợi node mất nhịp tim để đánh dấu <code>NotReady</code>/<code>unreachable</code> (mất vài chục giây tuỳ cấu hình); sau đó Pod mặc định mang toleration cho taint <code>node.kubernetes.io/not-ready</code> và <code>node.kubernetes.io/unreachable</code> với <strong><code>tolerationSeconds=300</code> (5 phút)</strong> — nghĩa là Pod còn gắn với node hỏng suốt 5 phút rồi mới bị đuổi để <code>ReplicaSet</code> dựng bù ở node khác. Nếu bạn chỉ để <code>replicas: 1</code>, ứng dụng vẫn chết hơn năm phút!</li>
  <li><em>Nếu bạn cài Kubernetes lên đúng MỘT VPS chỉ để nói "đồ án có dùng Kubernetes" thì sao?</em> Khi chiếc VPS duy nhất đó treo, đầy đĩa hoặc khởi động lại, cả control plane lẫn ứng dụng chết sạch cùng lúc. Bạn nhận <strong>0 lợi ích</strong> chịu lỗi đa máy, trong khi mất thêm RAM cho etcd, API server, scheduler, controller manager, kube-proxy, CoreDNS và CNI.</li>
</ul>

<h3>4. Chạy thử từng bước — tái hiện bài học sự cố và kiểm tra phiên bản ngay trên máy</h3>
<div class="callout warn"><p><strong>Chuẩn bị trước khi chạy thử:</strong></p>
<ul>
  <li><strong>Thư mục, tệp chạy &amp; thư viện:</strong> tạo thư mục <code>chay/k8s-0-9-bat-dau-khi-khong-co/</code> bên trong thư mục gốc dự án và lưu đúng từng tệp YAML, <code>.mjs</code> in ở Bước 1–3 bên dưới theo đúng đường dẫn của nó (để các đường dẫn tương đối trong mã khớp nhau). Chạy tất cả lệnh từ <strong>thư mục gốc dự án</strong>, và cài trước gói <code>js-yaml</code> bằng lệnh <code>npm install js-yaml@4</code> (cần Node.js 22+).</li>
  <li><strong>Chưa cài <code>kubectl</code>?</strong> Bạn sẽ cài <code>kubectl</code> và <code>kind</code> ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> ngay sau bài này. Bước 1 và Bước 3 chỉ cần Node.js + <code>js-yaml</code> nên chạy được ngay; với Bước 2 (<code>02-skew-and-backoff-sim.mjs</code>), nếu chưa có <code>kubectl</code> thì đọc output mẫu bên dưới rồi quay lại chạy sau Bài 0.1 (nếu bạn chạy thử khi chưa có <code>kubectl</code>, Phần 1 sẽ tự bỏ qua êm ái và vẫn chạy Phần 2).</li>
  <li><strong>Lưu ý về output mẫu:</strong> toàn bộ output bên dưới được chạy thật trên <strong>máy tác giả</strong> (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code>, không có cụm Kubernetes đang chạy). <strong>Kết quả trên máy bạn sẽ khác</strong> — nhất là phiên bản <code>kubectl</code> và bảng kiểm độ lệch ±1 minor.</li>
</ul></div>

<h4>Bước 1 — Tái hiện vụ lệch nhãn Reddit Pi-Day từ manifest YAML thật (mô phỏng Node)</h4>
<p>Trước tiên, tạo và lưu tệp <code>chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</code> — một tệp manifest nhiều tài liệu (multi-document YAML) khai báo 3 đối tượng <code>v1/Node</code> điều khiển sau khi lên Kubernetes 1.24 (mang nhãn mới <code>control-plane</code>) kèm một <code>v1/ConfigMap</code> <strong>giả để minh hoạ cơ chế khớp nhãn</strong> vẫn giữ bộ chọn nhãn cũ <code>node-role.kubernetes.io/master</code> (lưu ý: Calico thật cấu hình route reflector bằng tài nguyên riêng của Calico như <code>BGPPeer</code> kèm <code>nodeSelector</code>, không dùng ConfigMap này):</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</span>
apiVersion: v1
kind: Node
metadata:
  name: cp-node-1
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: Node
metadata:
  name: cp-node-2
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: Node
metadata:
  name: cp-node-3
  labels:
    kubernetes.io/os: linux
    node-role.kubernetes.io/control-plane: ""
---
apiVersion: v1
kind: ConfigMap
metadata:
  name: cni-route-reflector-config
  namespace: kube-system
data:
  <span class="tok-comment"># ConfigMap giả để minh hoạ cơ chế khớp nhãn (Calico thật dùng tài nguyên riêng như BGPPeer + nodeSelector)</span>
  nodeSelectorKey: "node-role.kubernetes.io/master"</code></pre>

<p>Tiếp theo, lưu chương trình mô phỏng bên dưới vào đúng đường dẫn <code>chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code> rồi chạy. Chương trình đọc toàn bộ các tài liệu trong tệp YAML bằng <code>js-yaml</code> và so kết quả khớp node giữa trạng thái cụm 1.23 giả lập (mã cứng nhãn cũ <code>master</code>) với các node 1.24 trong tệp YAML.</p>
<p><strong>Phạm vi trung thực của mô phỏng:</strong> giữ đúng quy tắc khớp khoá nhãn (<code>metadata.labels</code>) của Kubernetes và bước đổi nhãn <code>master</code> → <code>control-plane</code> ở bản 1.24. <code>cni-route-reflector-config</code> là ConfigMap giả để minh hoạ cơ chế khớp nhãn — Calico thật cấu hình bằng tài nguyên riêng của Calico (như <code>BGPPeer</code>), có kết nối BGP thật, bảng định tuyến nhân Linux và kho lưu trữ <code>etcd</code> thật.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</span>
<span class="tok-comment">// Mô phỏng cơ chế chọn node theo label khi nâng cấp cụm 1.23 -&gt; 1.24</span>
<span class="tok-comment">// (minh hoạ bài học từ sự cố Reddit Pi-Day 14/03/2023).</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log(
  'MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn nhãn theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/'
);

const manifestPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml';
const raw = fs.readFileSync(manifestPath, 'utf8');
const docs = yaml.loadAll(raw).filter(Boolean);

console.log(&#96;&#92;n=== Đọc và kiểm tra cú pháp &#36;{manifestPath} bằng js-yaml ===&#96;);
for (const d of docs) {
  console.log(&#96;  OK: &#36;{d.apiVersion} | &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}

const nodes124 = docs.filter((d) =&gt; d.kind === 'Node');
const cfg = docs.find(
  (d) =&gt; d.kind === 'ConfigMap' &amp;&amp; d.metadata.name === 'cni-route-reflector-config'
);
const selectorKey = cfg.data.nodeSelectorKey;

<span class="tok-comment">// Trạng thái TRƯỚC nâng cấp (1.23): các control-plane node còn mang nhãn cũ "master"</span>
const nodes123 = nodes124.map((n) =&gt; ({
  name: n.metadata.name,
  labels: {
    'kubernetes.io/os': 'linux',
    'node-role.kubernetes.io/master': '',
  },
}));

function matchNodes(nodeList, key) {
  return nodeList.filter((n) =&gt; Object.prototype.hasOwnProperty.call(n.labels, key));
}

console.log(&#96;&#92;n=== Cấu hình CNI route reflector đang chọn nhãn: "&#36;{selectorKey}" ===&#96;);

const matched123 = matchNodes(nodes123, selectorKey);
console.log(
  &#96;[Cụm 1.23 — trước nâng cấp] Khớp &#36;{matched123.length}/&#36;{nodes123.length} node: &#96; +
    (matched123.map((n) =&gt; n.name).join(', ') || '(KHÔNG CÓ)')
);

const nodes124Normalized = nodes124.map((n) =&gt; ({
  name: n.metadata.name,
  labels: n.metadata.labels ?? {},
}));
const matched124 = matchNodes(nodes124Normalized, selectorKey);
console.log(
  &#96;[Cụm 1.24 — sau nâng cấp  ] Khớp &#36;{matched124.length}/&#36;{nodes124Normalized.length} node: &#96; +
    (matched124.map((n) =&gt; n.name).join(', ') || '(KHÔNG CÓ)')
);

if (matched124.length === 0) {
  console.log(
    '-&gt; CẢNH BÁO SỰ CỐ: 0 route reflector được chọn! Mạng CNI mất bảng định tuyến liên-node -&gt; lưu lượng giữa các Pod bị đứt.'
  );
  const fixedKey = 'node-role.kubernetes.io/control-plane';
  const matchedFixed = matchNodes(nodes124Normalized, fixedKey);
  console.log(
    &#96;&#92;n=== Thử sửa selector sang nhãn chuẩn 1.24+ ("&#36;{fixedKey}") ===&#96;
  );
  console.log(
    &#96;[Cụm 1.24 — sau sửa nhãn ] Khớp &#36;{matchedFixed.length}/&#36;{nodes124Normalized.length} node: &#96; +
      matchedFixed.map((n) =&gt; n.name).join(', ')
  );
  console.log('-&gt; PHỤC HỒI: 3/3 route reflector hoạt động lại, kết nối giữa các node thông suốt.');
} else {
  console.log(
    '-&gt; AN TOÀN CHO CỤM 1.24+: Cấu hình trong tệp YAML đã dùng đúng nhãn của cụm 1.24+, nâng cấp không làm mất route reflector.'
  );
  if (matched123.length === 0) {
    console.log(
      '   (Ghi chú: dòng [Cụm 1.23] in 0/3 là bình thường vì mô phỏng này cố tình chỉ gắn nhãn cũ "master" cho trạng thái 1.23 giả lập.)'
    );
  }
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc chọn nhãn theo kubernetes.io/docs/concepts/overview/working-with-objects/labels/

=== Đọc và kiểm tra cú pháp chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml bằng js-yaml ===
  OK: v1 | Node/cp-node-1
  OK: v1 | Node/cp-node-2
  OK: v1 | Node/cp-node-3
  OK: v1 | ConfigMap/cni-route-reflector-config

=== Cấu hình CNI route reflector đang chọn nhãn: "node-role.kubernetes.io/master" ===
[Cụm 1.23 — trước nâng cấp] Khớp 3/3 node: cp-node-1, cp-node-2, cp-node-3
[Cụm 1.24 — sau nâng cấp  ] Khớp 0/3 node: (KHÔNG CÓ)
-&gt; CẢNH BÁO SỰ CỐ: 0 route reflector được chọn! Mạng CNI mất bảng định tuyến liên-node -&gt; lưu lượng giữa các Pod bị đứt.

=== Thử sửa selector sang nhãn chuẩn 1.24+ ("node-role.kubernetes.io/control-plane") ===
[Cụm 1.24 — sau sửa nhãn ] Khớp 3/3 node: cp-node-1, cp-node-2, cp-node-3
-&gt; PHỤC HỒI: 3/3 route reflector hoạt động lại, kết nối giữa các node thông suốt.</div>

<p>Nhìn kỹ kết quả: tệp YAML hoàn toàn <strong>không sai cú pháp</strong>, <code>kubectl apply</code> sẽ nhận trơn tru không báo lỗi — nhưng chỉ một chuỗi ký tự lệch đi khiến số node khớp tụt từ <code>3/3</code> xuống <code>0/3</code>, đủ làm đứt mạch mạng cả cụm.</p>

<h4>Bước 2 — Kiểm phiên bản kubectl thật (chính sách ±1 minor) và mô phỏng vòng lặp CrashLoopBackOff</h4>
<p>Lưu tệp <code>chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml</code> — một manifest <code>apps/v1</code> Deployment ghim tag ảnh rõ ràng (<code>node:22-alpine</code>), có <code>readinessProbe</code> và giới hạn tài nguyên:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml</span>
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: labflow-dev
spec:
  replicas: 2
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
          image: node:22-alpine
          ports:
            - containerPort: 3000
          readinessProbe:
            httpGet:
              path: /readyz
              port: 3000
            periodSeconds: 10
            timeoutSeconds: 1
            failureThreshold: 3
          resources:
            requests:
              cpu: "100m"
              memory: "128Mi"
            limits:
              cpu: "500m"
              memory: "256Mi"</code></pre>

<p>Tiếp theo, lưu <code>chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code> và chạy. Phần 1 gọi <strong>lệnh thật <code>kubectl version --client -o json</code></strong> trên máy tác giả (với <code>KUBECONFIG=tmp/kubeconfig-trong</code>) rồi đối chiếu với 3 bản minor đang được hỗ trợ tính đến 06/12/2026 (<code>1.35</code>, <code>1.36</code>, <code>1.37</code>) và chính sách lệch phiên bản chính thức <strong>±1 minor</strong>. Phần 2 đọc <code>labflow-api-crash.yaml</code> bằng <code>js-yaml</code> và mô phỏng chuỗi thời gian chờ <code>CrashLoopBackOff</code> của kubelet (<code>10s → 20s → 40s → 80s → 160s → trần 300s</code>; đặt lại về 10s sau 10 phút chạy ổn) khi một ảnh bị lỗi lúc khởi động (ví dụ nhầm nền Alpine/musl cho Prisma glibc như sự cố 18/08/2026 của <code>cuongthai.com</code>).</p>
<p><strong>Phạm vi trung thực của mô phỏng:</strong> Phần 1 chạy công cụ <code>kubectl</code> thật trên máy; Phần 2 giữ đúng quy tắc độ trễ lũy thừa, trần 300 giây và mốc đặt lại 600 giây theo trang <code>kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/</code>, bỏ qua dao động thời gian kéo ảnh và khởi tạo tiến trình thật.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</span>
<span class="tok-comment">// 1) Chạy kubectl client thật (không cần cụm) để kiểm chính sách lệch phiên bản ±1 minor</span>
<span class="tok-comment">//    và cửa sổ hỗ trợ 3 bản minor mới nhất (tính đến 06/12/2026: 1.35, 1.36, 1.37).</span>
<span class="tok-comment">// 2) Đọc labflow-api-crash.yaml bằng js-yaml và mô phỏng độ trễ CrashLoopBackOff</span>
<span class="tok-comment">//    (10s -&gt; 20s -&gt; 40s -&gt; 80s -&gt; 160s -&gt; trần 300s; đặt lại sau 10 phút chạy ổn).</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

console.log('=== Phần 1: Kiểm phiên bản kubectl thật &amp; chính sách lệch phiên bản (±1 minor) ===');
let rawVer = null;
try {
  rawVer = execFileSync('kubectl', ['version', '--client', '-o', 'json'], {
    env,
    encoding: 'utf8',
  });
} catch (err) {
  console.log(
    'Chưa chạy được kubectl trên máy này (có thể bạn chưa cài kubectl — sẽ cài ở Bài 0.1). Đọc output mẫu trong bài rồi quay lại chạy sau Bài 0.1; tiếp tục chạy Phần 2...'
  );
}

if (rawVer) {
  const verObj = JSON.parse(rawVer);
  const clientGit = verObj.clientVersion.gitVersion;
  const clientMajor = Number(verObj.clientVersion.major);
  const clientMinor = Number(verObj.clientVersion.minor);

  const supportedMinors = [
    { version: '1.35', eol: '28/02/2027' },
    { version: '1.36', eol: '28/06/2027' },
    { version: '1.37', eol: '28/10/2027' },
  ];

  console.log(&#96;kubectl trên máy: &#36;{clientGit} (major=&#36;{clientMajor}, minor=&#36;{clientMinor})&#96;);
  const isSupported = supportedMinors.some((m) =&gt; m.version === &#96;&#36;{clientMajor}.&#36;{clientMinor}&#96;);
  console.log(
    &#96;Trạng thái hỗ trợ (tính đến 06/12/2026): &#36;{isSupported ? 'Đang được hỗ trợ' : 'ĐÃ HẾT HỖ TRỢ (EOL) — cần nâng cấp client'}&#96;
  );

  console.log('So với 3 bản minor cụm đang được hỗ trợ (luật version-skew-policy: |client - server| &lt;= 1):');
  for (const s of supportedMinors) {
    const sMinor = Number(s.version.split('.')[1]);
    const diff = Math.abs(clientMinor - sMinor);
    const verdict = diff &lt;= 1 ? 'HỢP LỆ (lệch &lt;= 1)' : &#96;VƯỢT NGƯỠNG (lệch &#36;{diff} minor)&#96;;
    console.log(&#96;  Cụm v&#36;{s.version} (hết hỗ trợ &#36;{s.eol}): &#36;{verdict}&#96;);
  }
}

console.log(
  '&#92;n=== Phần 2: MÔ PHỎNG (không phải Kubernetes thật) — quy tắc CrashLoopBackOff theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ ==='
);

const manifestPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/labflow-api-crash.yaml';
const deploy = yaml.load(fs.readFileSync(manifestPath, 'utf8'));
const container = deploy.spec.template.spec.containers[0];
console.log(
  &#96;Đọc manifest: &#36;{deploy.apiVersion} | &#36;{deploy.kind}/&#36;{deploy.metadata.name} | replicas=&#36;{deploy.spec.replicas} | image=&#36;{container.image} | readinessProbe=&#36;{container.readinessProbe.httpGet.path}&#96;
);

<span class="tok-comment">// Mô phỏng container khởi động rồi chết ngay (exit 1, vd nhầm ảnh Alpine/musl cho Prisma glibc)</span>
let backoffSec = 10;
const capSec = 300;
let totalElapsedSec = 0;

console.log('Kịch bản: ảnh mới lỗi lúc khởi động (chết sau 2 giây mỗi lần chạy), kubelet khởi động lại với độ trễ lũy thừa:');
for (let crash = 1; crash &lt;= 7; crash += 1) {
  totalElapsedSec += 2; <span class="tok-comment">// container chạy được 2s rồi exit</span>
  const waitSec = backoffSec;
  console.log(
    &#96;  Lần chết #&#36;{crash} (t=&#36;{totalElapsedSec}s): container exit -&gt; kubelet chờ &#36;{waitSec}s (CrashLoopBackOff) trước khi thử lại&#96;
  );
  totalElapsedSec += waitSec;
  backoffSec = Math.min(backoffSec * 2, capSec);
}
console.log(
  &#96;Tổng thời gian trôi qua sau 7 lần chết: &#36;{totalElapsedSec}s (~&#36;{(totalElapsedSec / 60).toFixed(1)} phút) — trần chờ kẹt ở &#36;{capSec}s (5 phút).&#96;
);
console.log(
  'Khi ảnh được sửa và chạy ổn liên tục &gt;= 600s (10 phút), kubelet đặt lại bộ đếm backoff về 10s.'
);</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code></pre>

<div class="out">=== Phần 1: Kiểm phiên bản kubectl thật &amp; chính sách lệch phiên bản (±1 minor) ===
kubectl trên máy: v1.34.1 (major=1, minor=34)
Trạng thái hỗ trợ (tính đến 06/12/2026): ĐÃ HẾT HỖ TRỢ (EOL) — cần nâng cấp client
So với 3 bản minor cụm đang được hỗ trợ (luật version-skew-policy: |client - server| &lt;= 1):
  Cụm v1.35 (hết hỗ trợ 28/02/2027): HỢP LỆ (lệch &lt;= 1)
  Cụm v1.36 (hết hỗ trợ 28/06/2027): VƯỢT NGƯỠNG (lệch 2 minor)
  Cụm v1.37 (hết hỗ trợ 28/10/2027): VƯỢT NGƯỠNG (lệch 3 minor)

=== Phần 2: MÔ PHỎNG (không phải Kubernetes thật) — quy tắc CrashLoopBackOff theo kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/ ===
Đọc manifest: apps/v1 | Deployment/labflow-api | replicas=2 | image=node:22-alpine | readinessProbe=/readyz
Kịch bản: ảnh mới lỗi lúc khởi động (chết sau 2 giây mỗi lần chạy), kubelet khởi động lại với độ trễ lũy thừa:
  Lần chết #1 (t=2s): container exit -&gt; kubelet chờ 10s (CrashLoopBackOff) trước khi thử lại
  Lần chết #2 (t=14s): container exit -&gt; kubelet chờ 20s (CrashLoopBackOff) trước khi thử lại
  Lần chết #3 (t=36s): container exit -&gt; kubelet chờ 40s (CrashLoopBackOff) trước khi thử lại
  Lần chết #4 (t=78s): container exit -&gt; kubelet chờ 80s (CrashLoopBackOff) trước khi thử lại
  Lần chết #5 (t=160s): container exit -&gt; kubelet chờ 160s (CrashLoopBackOff) trước khi thử lại
  Lần chết #6 (t=322s): container exit -&gt; kubelet chờ 300s (CrashLoopBackOff) trước khi thử lại
  Lần chết #7 (t=624s): container exit -&gt; kubelet chờ 300s (CrashLoopBackOff) trước khi thử lại
Tổng thời gian trôi qua sau 7 lần chết: 924s (~15.4 phút) — trần chờ kẹt ở 300s (5 phút).
Khi ảnh được sửa và chạy ổn liên tục &gt;= 600s (10 phút), kubelet đặt lại bộ đếm backoff về 10s.</div>

<p>Hai bài học rất thực tế đập ngay vào mắt từ một lần chạy: (1) vì Kubernetes chỉ hỗ trợ <strong>3 bản minor mới nhất</strong> (từ bản 1.19 mỗi bản minor chỉ được vá khoảng <strong>1 năm</strong>), ngay chính <code>kubectl v1.34.1</code> trên máy tác giả cũng đã hết hỗ trợ (EOL) và vượt ngưỡng lệch phiên bản với cụm <code>1.36</code>/<code>1.37</code> — nâng cấp định kỳ là chi phí bắt buộc không trốn được; (2) khi ảnh mới bị lỗi ngay ngày demo, kubelet không khởi động lại liên tục mỗi giây mà kéo giãn dần tới trần <strong>5 phút/lần</strong> — nếu không biết đọc <code>kubectl logs --previous</code> và quay lui, bạn chỉ còn biết ngồi nhìn màn hình đếm phút.</p>

<h4>Bước 3 — Chạy công cụ chấm điểm quyết định cho 4 dự án cụ thể</h4>
<p>Thay vì tranh luận cảm tính "có nên dùng Kubernetes không", chạy <code>03-do-you-need-k8s.mjs</code> đọc tệp <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code> (một đối tượng <code>v1/ConfigMap</code> hợp lệ chứa 4 hồ sơ dự án mẫu dưới dạng mảng JSON trong <code>data['profiles.json']</code>). Đây là công cụ tính điểm quyết định theo quy tắc minh bạch, không phải cụm Kubernetes. <strong>Lưu ý: các ngưỡng và trọng số dưới đây là heuristic (quy tắc kinh nghiệm) của tác giả để tự đánh giá nhanh, KHÔNG phải chuẩn ngành cố định:</strong></p>

<table>
  <thead>
    <tr><th>Tiêu chí trong <code>03-do-you-need-k8s.mjs</code></th><th>Ngưỡng cộng điểm</th><th>Điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>Số đội độc lập (<code>teams</code>)</td><td><code>&gt;= 3</code> đội (dưới 3 đội: 0)</td><td>+2</td></tr>
    <tr><td>Số dịch vụ (<code>services</code>)</td><td><code>&gt;= 10</code> dịch vụ → +2 · <code>6–9</code> dịch vụ → +1 · <code>&lt; 6</code> dịch vụ → 0</td><td>+2 / +1 / 0</td></tr>
    <tr><td>Cần chịu chết cả máy chủ (<code>needsMultiNodeHA</code>)</td><td><code>true</code></td><td>+2</td></tr>
    <tr><td>Cần tự co giãn ngang nhiều node (<code>needsAutoScaleAcrossNodes</code>)</td><td><code>true</code></td><td>+2</td></tr>
    <tr><td>Có người/ngân sách vận hành cụm (<code>hasDedicatedOpsOrManagedBudget</code>)</td><td><code>true</code></td><td>+2</td></tr>
  </tbody>
</table>
<p><strong>Ngưỡng kết luận (tối đa 10 điểm):</strong> <code>&lt;= 2</code> → <em>KHÔNG NÊN dùng K8s (Docker Compose + 1 VPS hoặc PaaS gói nhỏ)</em>; <code>3–5</code> <strong>hoặc</strong> chưa có ngân sách ops → <em>CHƯA CẦN K8s (ưu tiên PaaS hoặc 2 máy + load balancer)</em>; <code>&gt;= 6</code> <strong>và</strong> có ngân sách ops → <em>NÊN dùng Managed Kubernetes + GitOps</em>. Đó là lý do "Startup nho" bên dưới đạt <code>3/10</code> (<code>+1</code> vì 6 service + <code>+2</code> vì cần HA nhiều node, và chưa có ngân sách ops nên kết luận <em>CHƯA CẦN K8s</em>).</p>

<p>Lưu 4 hồ sơ mẫu vào đúng đường dẫn <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</span>
<span class="tok-comment"># ConfigMap chuẩn (data là chuỗi JSON) chứa 4 hồ sơ dự án để đánh giá có cần Kubernetes hay không.</span>
apiVersion: v1
kind: ConfigMap
metadata:
  name: architecture-decision-profiles
data:
  profiles.json: |
    [
      {
        "name": "Do an SWP391 LabFlow (4 sinh vien, 1 hoc ky)",
        "teams": 1,
        "services": 4,
        "ramGbPerNode": 2,
        "needsMultiNodeHA": false,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "cuongthai.com hien tai (1 nguoi van hanh, 1 VPS)",
        "teams": 1,
        "services": 4,
        "ramGbPerNode": 6,
        "needsMultiNodeHA": false,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "Startup nho (2 doi, 6 service, co khach hang tra phi)",
        "teams": 2,
        "services": 6,
        "ramGbPerNode": 8,
        "needsMultiNodeHA": true,
        "needsAutoScaleAcrossNodes": false,
        "hasDedicatedOpsOrManagedBudget": false
      },
      {
        "name": "He thong san pham lon / du an outsourcing nhieu doi",
        "teams": 5,
        "services": 24,
        "ramGbPerNode": 16,
        "needsMultiNodeHA": true,
        "needsAutoScaleAcrossNodes": true,
        "hasDedicatedOpsOrManagedBudget": true
      }
    ]</code></pre>

<p>Lưu chương trình chấm điểm vào <code>chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</code> rồi chạy:</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</span>
<span class="tok-comment">// Bộ chấm điểm quyết định kiến trúc (không phải cụm K8s):</span>
<span class="tok-comment">// đánh giá xem một dự án có thật sự cần Kubernetes hay nên ở lại Docker Compose / PaaS.</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log(
  'CÔNG CỤ ĐÁNH GIÁ QUYẾT ĐỊNH (không phải Kubernetes thật) — so tiêu chí kỹ thuật giữa Docker Compose + 1 VPS và Kubernetes'
);

const profilesPath =
  process.argv[2] ?? 'chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml';
const doc = yaml.load(fs.readFileSync(profilesPath, 'utf8'));
console.log(&#96;Đọc hồ sơ dự án: &#36;{doc.apiVersion} | &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);

const projects = JSON.parse(doc.data['profiles.json']);

function evaluate(p) {
  let score = 0;
  const reasons = [];

  if (p.teams &gt;= 3) {
    score += 2;
    reasons.push(&#96;nhiều đội độc lập (&#36;{p.teams} đội)&#96;);
  } else {
    reasons.push(&#96;đội nhỏ (&#36;{p.teams} đội)&#96;);
  }

  if (p.services &gt;= 10) {
    score += 2;
    reasons.push(&#96;nhiều dịch vụ (&#36;{p.services} service)&#96;);
  } else if (p.services &gt;= 6) {
    score += 1;
    reasons.push(&#96;số dịch vụ trung bình (&#36;{p.services} service)&#96;);
  } else {
    reasons.push(&#96;ít dịch vụ (&#36;{p.services} service)&#96;);
  }

  if (p.needsMultiNodeHA) {
    score += 2;
    reasons.push('cần chịu chết cả máy chủ (HA nhiều node)');
  }
  if (p.needsAutoScaleAcrossNodes) {
    score += 2;
    reasons.push('cần tự co giãn ngang theo tải đột biến');
  }
  if (p.hasDedicatedOpsOrManagedBudget) {
    score += 2;
    reasons.push('có người/ngân sách vận hành cụm có quản lý + nâng cấp hằng năm');
  } else {
    reasons.push('CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm');
  }

  let verdict;
  if (score &lt;= 2) {
    verdict = 'KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)';
  } else if (score &lt;= 5 || !p.hasDedicatedOpsOrManagedBudget) {
    verdict =
      'CHƯA CẦN K8s -&gt; ưu tiên PaaS hoặc 2 máy + load balancer; chỉ lên Managed K8s khi có người/ngân sách vận hành';
  } else {
    verdict = 'NÊN dùng Managed Kubernetes (EKS/GKE/AKS) + GitOps';
  }

  return { score, verdict, reasons };
}

for (const p of projects) {
  const res = evaluate(p);
  console.log(&#96;&#92;n[&#36;{p.name}]&#96;);
  console.log(
    &#96;  Thông số : &#36;{p.teams} đội | &#36;{p.services} service | &#36;{p.ramGbPerNode} GB RAM/máy | ngân sách ops: &#36;{p.hasDedicatedOpsOrManagedBudget ? 'Có' : 'Không'}&#96;
  );
  console.log(&#96;  Điểm     : &#36;{res.score}/10&#96;);
  console.log(&#96;  Lý do    : &#36;{res.reasons.join('; ')}&#96;);
  console.log(&#96;  Kết luận : &#36;{res.verdict}&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs</code></pre>

<div class="out">CÔNG CỤ ĐÁNH GIÁ QUYẾT ĐỊNH (không phải Kubernetes thật) — so tiêu chí kỹ thuật giữa Docker Compose + 1 VPS và Kubernetes
Đọc hồ sơ dự án: v1 | ConfigMap/architecture-decision-profiles

[Do an SWP391 LabFlow (4 sinh vien, 1 hoc ky)]
  Thông số : 1 đội | 4 service | 2 GB RAM/máy | ngân sách ops: Không
  Điểm     : 0/10
  Lý do    : đội nhỏ (1 đội); ít dịch vụ (4 service); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)

[cuongthai.com hien tai (1 nguoi van hanh, 1 VPS)]
  Thông số : 1 đội | 4 service | 6 GB RAM/máy | ngân sách ops: Không
  Điểm     : 0/10
  Lý do    : đội nhỏ (1 đội); ít dịch vụ (4 service); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : KHÔNG NÊN dùng K8s -&gt; dùng Docker Compose trên 1 VPS (hoặc PaaS gói nhỏ)

[Startup nho (2 doi, 6 service, co khach hang tra phi)]
  Thông số : 2 đội | 6 service | 8 GB RAM/máy | ngân sách ops: Không
  Điểm     : 3/10
  Lý do    : đội nhỏ (2 đội); số dịch vụ trung bình (6 service); cần chịu chết cả máy chủ (HA nhiều node); CHƯA có người chuyên vận hành/nâng cấp cụm hằng năm
  Kết luận : CHƯA CẦN K8s -&gt; ưu tiên PaaS hoặc 2 máy + load balancer; chỉ lên Managed K8s khi có người/ngân sách vận hành

[He thong san pham lon / du an outsourcing nhieu doi]
  Thông số : 5 đội | 24 service | 16 GB RAM/máy | ngân sách ops: Có
  Điểm     : 10/10
  Lý do    : nhiều đội độc lập (5 đội); nhiều dịch vụ (24 service); cần chịu chết cả máy chủ (HA nhiều node); cần tự co giãn ngang theo tải đột biến; có người/ngân sách vận hành cụm có quản lý + nâng cấp hằng năm
  Kết luận : NÊN dùng Managed Kubernetes (EKS/GKE/AKS) + GitOps</div>

<h4>Bước 4 — Tự nhìn bộ máy hệ thống trên cụm kind của bạn (sau Bài 0.1)</h4>
<p>Sau khi dựng cụm <code>kind</code> cục bộ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>, hãy chạy 3 lệnh chỉ-đọc dưới đây <em>trước khi</em> triển khai bất kỳ dòng mã nào của bạn:</p>

<pre><code class="language-bash"><span class="tok-comment"># 1. So phiên bản kubectl client với kube-apiserver của cụm</span>
kubectl version
<span class="tok-comment"># 2. Xem nhãn thật của các node — xác nhận nhãn "node-role.kubernetes.io/control-plane" (không còn "master")</span>
kubectl get nodes --show-labels
<span class="tok-comment"># 3. Đếm toàn bộ các Pod hệ thống mà Kubernetes phải nuôi chỉ để tự sống</span>
kubectl get pods -n kube-system</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy tác giả không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl version</code> in ra cả hai dòng <code>Client Version</code> và <code>Server Version</code> (và in cảnh báo lệch phiên bản nếu số minor chênh quá 1); <code>kubectl get nodes --show-labels</code> hiện node control-plane mang nhãn <code>node-role.kubernetes.io/control-plane=</code> (xác nhận đúng quy ước sau bản 1.24 của bài học Pi-Day); còn <code>kubectl get pods -n kube-system</code> liệt kê hàng loạt Pod hệ thống của chính Kubernetes (<code>etcd</code>, <code>kube-apiserver</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>, <code>coredns</code>, <code>kube-proxy</code> và plugin CNI như <code>kindnet</code>), tất cả ở <code>STATUS: Running</code> và <code>READY: 1/1</code>. <strong>Đạt khi:</strong> bạn gọi tên được ít nhất 5 Pod hệ thống đang chạy trong <code>kube-system</code> trước cả khi app của mình tồn tại, và thấy tận mắt nhãn <code>control-plane</code> trên node cụm của bạn.</p></div>

<h3>5. Vì sao đồ án sinh viên (như SWP391) dùng Kubernetes là quá tay — và khi nào mới thật sự cần</h3>
<p>Hãy hình dung một nhóm SWP391 quen thuộc ở FPTU: 4 sinh viên, 10–12 tuần, làm <strong>LabFlow</strong> (frontend Next.js + API Express + PostgreSQL + Redis). Đưa Kubernetes vào đồ án như vậy thường phản tác dụng vì 4 lý do rất cụ thể:</p>
<ul>
  <li><strong>Ngân sách chỉ đủ một máy chủ:</strong> đồ án sinh viên thường thuê một VPS nhỏ hoặc dùng PaaS. Chạy Kubernetes trên một máy duy nhất làm mất hoàn toàn lợi thế lớn nhất của nó (chịu lỗi khi chết một máy chủ), nhưng lại gánh đủ phần RAM và độ phức tạp của control plane.</li>
  <li><strong>Thời gian sửa YAML ăn vào thời gian làm tính năng:</strong> thay vì hoàn thiện nghiệp vụ đặt phòng, phân quyền và kiểm thử, nhóm dễ sa lầy vào lỗi mạng CNI, quyền gắn ổ đĩa PersistentVolume, chứng chỉ TLS cho Ingress và <code>ImagePullBackOff</code>.</li>
  <li><strong>Rủi ro phụ thuộc vào đúng một người (bus factor = 1):</strong> cả nhóm thường chỉ có một bạn biết gỡ lỗi cụm. Đúng tuần bảo vệ bạn đó bận thi môn khác là cả nhóm không ai biết xem <code>kubectl describe</code> hay quay lui rollout.</li>
  <li><strong>Thuế nâng cấp không tương xứng với vòng đời đồ án:</strong> Kubernetes ra 3 bản minor mỗi năm và chỉ hỗ trợ mỗi bản khoảng 1 năm. Đồ án kết thúc sau một học kỳ; một VPS chạy Docker Compose gọn nhẹ, dễ bàn giao và dễ bảo vệ hơn rất nhiều.</li>
</ul>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Cửa 1</span><span class="lz-t">1 VPS + Compose có gánh nổi không?</span><span class="lz-d">1–2 nhóm nhỏ, dưới 6 dịch vụ (tương ứng mức 0 điểm ở bảng heuristic trên), tải nằm gọn trong một máy, chấp nhận vài chục giây bảo trì → <strong>Giữ Docker Compose trên 1 VPS</strong> (kèm smoke-test &amp; sao lưu).</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 2</span><span class="lz-t">Không muốn tự quản máy chủ?</span><span class="lz-d">Nhóm nhỏ không có thời gian cấu hình nginx, gia hạn TLS hay viết script SSH → <strong>Chọn gói PaaS trả phí nhỏ</strong> (tránh gói miễn phí hay ngủ hoặc hết hạn trước ngày bảo vệ).</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 3</span><span class="lz-t">Có thật sự đa máy + đa đội?</span><span class="lz-d">Nhiều đội phát triển độc lập (vd từ 3 đội), nhiều dịch vụ (vd từ 10 dịch vụ trong bảng heuristic), bắt buộc chịu chết cả máy chủ không cần SSH tay, tự co giãn theo tải đột biến hoặc cô lập chặt theo namespace → <strong>Lúc này Kubernetes mới đáng giá</strong>.</span></div>
  <div class="lz-step"><span class="lz-k">Cửa 4</span><span class="lz-t">Có người &amp; ngân sách vận hành?</span><span class="lz-d">Có → <strong>Chọn Managed Kubernetes (EKS/GKE/AKS)</strong> + GitOps để hãng cloud nuôi <code>etcd</code> và control plane, còn đội bạn tập trung vào nâng cấp định kỳ và quan sát hệ thống.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tự cài Kubernetes trên một VPS rẻ cho đỡ tốn phí quản lý EKS/GKE."</strong> Tự dựng control plane và <code>etcd</code> trên một chiếc VPS duy nhất cho bạn mặt dở của cả hai thế giới: vẫn còn điểm chết duy nhất (chết 1 VPS là sập hết), nhưng chính bạn phải tự lo sao lưu <code>etcd</code>, gia hạn chứng chỉ, nâng cấp CNI và nâng phiên bản cụm hằng năm. Nếu chỉ có một VPS, Docker Compose bền và dễ cứu hơn gấp nhiều lần; còn khi hệ thống thật sự cần Kubernetes ở production, dịch vụ có quản lý (EKS/GKE/AKS — xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Bài 10.2</a>) thường tiết kiệm nhiều công sức hơn khoản phí hằng tháng của nó.</p></div>

<div class="note-ct">
  <p><strong>Những sự cố thật của <code>cuongthai.com</code> mà Kubernetes KHÔNG tự động chặn được:</strong> Ở Bài 0.8 ta đã xem cơ chế nào Kubernetes làm hộ <code>cuongthai.com</code>. Giờ nhìn mặt ngược lại — 4 sự cố thật từ <code>cuongthai.com</code> mà chỉ chuyển sang Kubernetes <strong>không</strong> giải quyết được:</p>
  <table>
    <thead>
      <tr><th>Sự cố thật của cuongthai.com</th><th>Kubernetes có tự chặn giúp không?</th><th>Thứ thật sự chặn được</th></tr>
    </thead>
    <tbody>
      <tr><td><strong>02/07/2026</strong> — Bản build cũ dựng dở thiếu route <code>/api/v1/gifs</code> → trả 404 trên production</td><td><strong>Không.</strong> Kubernetes chạy đúng ảnh container bạn đưa; app trả 404 ở một route vẫn qua mặt được phép kiểm <code>/healthz</code> cơ bản.</td><td>Cửa kiểm smoke-test gọi các route GET cốt lõi sau deploy (đã áp dụng trên <code>cuongthai.com</code>; xem <a href="/courses/github-actions/learn?lessonSlug=ga-15-3-deploy-an-toan">GitHub Actions 15.3</a>).</td></tr>
      <tr><td><strong>23/09/2026</strong> — Script deploy đẩy <code>HEAD</code> tại thời điểm đẩy thay vì commit đã deploy → 26 commit chưa deploy lọt lên GitHub</td><td><strong>Không.</strong> Bộ điều phối chỉ chạy container, không thể sửa một script phát hành thiếu kỷ luật chốt phiên bản Git.</td><td>Chốt mã commit (SHA) ngay lúc bắt đầu script và chỉ deploy/đẩy đúng SHA bất biến đó.</td></tr>
      <tr><td><strong>10/10/2026</strong> — Chạy test/dev ở máy cá nhân với khoá R2 thật → 98 tệp rác trên bucket production &amp; gửi email thật tới địa chỉ giả</td><td><strong>Không.</strong> Kubernetes không thể cản laptop cá nhân hay một Secret cấu hình nhầm trỏ vào khoá production.</td><td>Tách chặt khoá dev/prod và tự bật "hộp cát" (sandbox) lưu trữ + email khi không phải production.</td></tr>
      <tr><td><strong>18/08/2026</strong> — Dựng ảnh bằng nhầm Dockerfile (Alpine/musl cho engine Prisma glibc) → API chết 502 khoảng bảy phút</td><td><strong>Chỉ chặn được nếu bạn viết <code>readinessProbe</code> đúng.</strong> Không có readiness tốt, Kubernetes vẫn cuộn ảnh lỗi ra rồi kẹt <code>CrashLoopBackOff</code>.</td><td>Chốt kiểm chạy thử ảnh trong CI trước khi đẩy + <code>readinessProbe</code> chặt chẽ.</td></tr>
    </tbody>
  </table>
  <p><strong>Kết luận thực tế cho <code>cuongthai.com</code>:</strong> với một người vận hành Next.js + Express + PostgreSQL + Redis trên một VPS 6 GB RAM (build ảnh ở máy nhà, VPS chỉ kéo về tráo, kèm smoke-test và cron dọn đĩa hằng tuần), Docker Compose vẫn là lựa chọn gọn, rẻ và ít điểm gãy nhất. Bạn học khoá Kubernetes này để làm chủ hệ thống đa máy, đa đội ở công ty và chạm mục tiêu vận hành hệ thống cỡ triệu người dùng — không phải để làm phức tạp hoá một VPS đang chạy ổn.</p>
</div>

<h3>6. Lộ trình học khoá Kubernetes — hai tốc độ để học tới đích không nản</h3>
<p>Kubernetes có độ dốc thuật ngữ cao trong tuần đầu, nhưng sẽ bỗng nhiên "thông mạch" ngay khi bạn nhận ra mọi đối tượng đều lặp lại cùng một tư duy khai báo. Toàn khoá gồm 12 phần (Mục 0 đến Chương 11): <strong>Chương 0–10</strong> mỗi chương có 1 bài Lab + Mốc dự án LabFlow và 1 bài Quiz 8 câu; còn <strong>Chương 11</strong> không có Lab/Quiz riêng mà gồm 4 bài chính là các bước hoàn thiện dự án cuối khoá:</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 1 · Tư duy nền, cụm kind &amp; chạy ứng dụng (Mục 0 – Ch 2)</div><div class="lz-nsub">Dựng cụm <code>kind</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1</a>), kiến trúc cụm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2</a>), Pod, <code>kubectl</code>, YAML, Label (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">1.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-4-label">1.4</a>), Deployment, cập nhật dần/quay lui (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">2.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">2.2</a>) và Job (<a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">2.4</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 2 · Mạng, cấu hình &amp; dữ liệu bền (Ch 3 – Ch 5)</div><div class="lz-nsub">Service, CoreDNS, Ingress &amp; Gateway API (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">3.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">3.4</a>), ConfigMap &amp; Secret (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">4.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">4.2</a>), Kustomize (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-4-kustomize">4.4</a>), Volume, StatefulSet và câu hỏi có nên chạy PostgreSQL trên cụm không (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">5.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 3 · Độ bền, GitOps &amp; bảo mật (Ch 6 – Ch 8)</div><div class="lz-nsub">Probe, request/limit/OOMKilled, HPA, PDB &amp; tắt êm (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">6.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">6.4</a>), Helm chart, GitOps bằng Argo CD (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">7.2</a>), RBAC, NetworkPolicy, Pod Security Standards (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">8.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-3-pod-security">8.3</a>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Chặng 4 · Gỡ lỗi, Cloud Managed, phỏng vấn &amp; Dự án cuối khoá (Ch 9 – Ch 11)</div><div class="lz-nsub">Cây gỡ lỗi (<a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">9.1</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-4-su-co">9.4</a>), EKS/GKE/AKS &amp; chi phí thật (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2</a>), luyện phỏng vấn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3</a>), và hoàn thiện dự án đặt lịch LabFlow trọn vẹn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">11.1</a>–<a href="/courses/kubernetes/learn?lessonSlug=k8s-11-4-tong-ket">11.4</a>).</div></div></div>
</div>

<p>Chọn tốc độ khớp với mục tiêu trước mắt của bạn:</p>
<table>
  <thead>
    <tr><th>Lộ trình</th><th>Hợp với ai</th><th>Các chương/bài ưu tiên</th><th>Nhịp dự kiến</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>Tốc độ A — Cốt lõi đi phỏng vấn OJT / Backend Junior</strong></td><td>Sắp phỏng vấn thực tập (như FPT Software) trong vài tuần tới; cần hiểu chắc bản chất, đọc manifest và gỡ lỗi Pod trên cụm dev/staging.</td><td>Mục 0 → Ch 1 → Ch 2 → Ch 3 (3.1–3.3) → Ch 4 (4.1–4.2) → Ch 6 (6.1, 6.2, 6.4) → Ch 9 (9.1) → Ch 10 (10.3).</td><td>2–3 tuần (~45–60 phút/ngày)</td></tr>
    <tr><td><strong>Tốc độ B — Trọn vẹn tới vận hành &amp; sản phẩm</strong></td><td>Hướng tới vai trò Backend/DevOps/SRE vận hành hệ thống lớn; đưa trọn bộ LabFlow lên cụm với Helm + Argo CD + bảo mật + diễn tập sự cố.</td><td>Học tuần tự đủ Chương 0 → 11: hoàn thành Lab + Mốc dự án LabFlow + Quiz của Chương 0–10 và 4 bước dự án ở Chương 11.</td><td>6–8 tuần (~1–2 chương/tuần)</td></tr>
  </tbody>
</table>

<p><strong>Nhịp học từng bài để nhớ sâu:</strong> (1) đọc khái niệm và chạy mô phỏng Node trước để thấy đúng luật mà chưa bị lỗi môi trường cản đường; (2) gõ chuỗi lệnh trên cụm <code>kind</code> của bạn và <strong>cố tình phá hỏng 1 chi tiết</strong> (gõ sai tag ảnh, đổi lệch nhãn, xoá Pod) để quen mắt với thông báo lỗi thật; (3) ghi lại một tờ runbook 5 dòng sau mỗi chương. Bạn có thể xem thêm bức tranh nghề nghiệp ở lộ trình <a href="/roadmap/kubernetes">/roadmap/kubernetes</a> và <a href="/roadmap/devops">/roadmap/devops</a>, và sau khoá này sẽ học kỹ hơn về cơ chế vận hành lớn ở <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>, <a href="/courses/incident-response">Xử lý sự cố &amp; On-call</a>, <a href="/courses/distributed-systems">Hệ thống phân tán</a> (thuật toán Raft bên dưới <code>etcd</code>) và <a href="/courses/cloud-container-security">Bảo mật Cloud &amp; Container</a>.</p>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đọc lướt hết 11 chương như đọc sách mà không tự tay phá một Pod nào.</strong> Các trạng thái như <code>Pending</code>, <code>ImagePullBackOff</code>, <code>CrashLoopBackOff</code> hay <code>OOMKilled</code> rất dễ làm người mới hoảng khi lần đầu gặp trên cụm staging lúc đi thực tập. Nếu bạn tự tạo ra và tự sửa từng lỗi đó ngay trên cụm <code>kind</code> của mình trong lúc học, tới khi đi làm bạn sẽ xử lý điềm tĩnh hơn rất nhiều.</p></div>

<h3>🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Nâng cấp cụm theo tầng môi trường, không nâng thẳng production:</strong> đội nền tảng (platform team) đọc kỹ danh sách API/nhãn bị gỡ bỏ của bản mới, nâng <code>dev</code> → <code>staging</code> → <code>prod</code> cách nhau từng đợt, và quét tự động mọi manifest/add-on trước khi bấm nâng cấp (bài học trực tiếp từ sự cố Reddit Pi-Day).</li>
  <li><strong>Không để bản vá OS tự chạy đồng loạt trên node cụm:</strong> thay vì để <code>unattended-upgrades</code> khởi động lại <code>systemd-networkd</code> trên hàng loạt máy ảo cùng phút (bài học từ Datadog 08/03/2023), công ty dùng ảnh node bất biến (immutable node image) và cuộn thay từng nhóm nhỏ bằng <code>kubectl cordon</code> + <code>kubectl drain</code>.</li>
  <li><strong>Manifest nằm trong Git, không <code>kubectl apply</code> tay lên production:</strong> mọi thay đổi YAML đi qua Pull Request để review như mã nguồn rồi được CI/CD hoặc GitOps (Argo CD) đồng bộ; tài khoản dev thường chỉ có quyền đọc trên namespace production nhờ RBAC.</li>
  <li><strong>Ưu tiên cụm có quản lý và theo dõi chi phí theo namespace:</strong> nhiều công ty thuê EKS/GKE/AKS để nhà cung cấp gánh <code>etcd</code> và control plane thay vì tự nuôi đội trực control plane, đồng thời gắn nhãn chi phí theo từng namespace để tránh cụm rảnh đốt tiền âm thầm.</li>
  <li><strong>Runbook và postmortem không đổ lỗi (blameless postmortem):</strong> sau mỗi sự cố (như cách Datadog và Reddit công khai phân tích), đội kỹ thuật giỏi biến bài học thành chốt chặn tự động (kiểm tra trong CI, cảnh báo, giới hạn bán kính nâng cấp) thay vì chỉ nhắc "lần sau nhớ cẩn thận hơn".</li>
</ul>

<h3>🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] "Đồ án nhóm 4 người của em có dùng Kubernetes không? Vì sao?"</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> "Dạ không — đồ án 4 dịch vụ của nhóm em chạy Docker Compose trên một VPS để gọn và ổn định cho buổi bảo vệ, còn em luyện Kubernetes riêng trên cụm <code>kind</code> cục bộ. Trên một máy chủ duy nhất với một nhóm nhỏ, Kubernetes thêm gánh nặng RAM cho control plane, thêm thời gian gỡ lỗi YAML/CNI mà không mang lại khả năng chịu chết máy chủ. Nhóm em đầu tư vào Dockerfile sạch, smoke-test sau deploy và sao lưu CSDL."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vậy dự án đó phải thay đổi những điều kiện nào thì em mới đề xuất chuyển sang Kubernetes?" (Trả lời dựa vào nhiều đội/nhiều dịch vụ độc lập, yêu cầu HA đa node, tự co giãn theo tải đột biến và có nguồn lực vận hành cụm managed.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Nói "vì Kubernetes khó quá nên nhóm bỏ qua" (mất điểm chủ động) hoặc khoe chạy K8s trên 1 VPS mà không giải thích được bài toán nó giải quyết.</li>
    </ul>
  </li>
  <li><strong>[Intern / Fresher → 1 năm] "Khi nào một hệ thống nên chuyển từ Docker Compose trên một VPS sang Kubernetes?"</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> "Khi hệ thống vượt khỏi quy mô một máy và một đội: có nhiều dịch vụ triển khai độc lập bởi nhiều đội, cần chịu lỗi ở mức chết cả máy chủ mà không phải SSH xử lý tay, cần tự co giãn ngang theo tải đột biến, và có ngân sách/nhân sự để vận hành cụm có quản lý (EKS/GKE/AKS) kèm lịch nâng cấp hằng năm."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vì sao bạn nhấn mạnh dùng Kubernetes <em>có quản lý</em> thay vì tự cài lên 3 VPS?" (Vì tự vận hành <code>etcd</code> giữ quorum — quá nửa số bản luôn đồng thuận, sao lưu, xoay chứng chỉ và nâng cấp control plane rủi ro rất cao với đội nhỏ.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Trả lời "khi muốn tự khởi động lại khi crash hoặc deploy không downtime" như thể hai điểm đó tự đủ để lên Kubernetes. Thực tế, tự khởi động lại khi crash thì Docker Compose đã làm được sẵn (<code>restart: unless-stopped</code>); còn deploy không downtime thì Compose không có rolling update sẵn (phải tự dựng blue-green / tráo upstream nginx, dùng PaaS, hoặc chấp nhận vài chục giây bảo trì như Cửa 1). Lý do thật sự để chuyển sang Kubernetes là quy mô <strong>nhiều máy, nhiều đội, chịu lỗi (HA) khi chết cả node</strong> — chứ không phải hai nhu cầu đó đứng riêng lẻ.</li>
    </ul>
  </li>
  <li><strong>[1–2 năm] "Sau khi deploy ảnh mới, Pod rơi vào <code>CrashLoopBackOff</code>. Cơ chế chờ thử lại của Kubernetes hoạt động thế nào và bạn kiểm tra gì đầu tiên?"</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> "<code>CrashLoopBackOff</code> xảy ra khi container khởi động rồi thoát liên tục; kubelet kéo giãn thời gian chờ theo cấp số nhân: 10s, 20s, 40s… chạm trần 300 giây (5 phút), và chỉ đặt lại bộ đếm khi container chạy ổn liên tục 10 phút. Đầu tiên em chạy <code>kubectl describe pod</code> để xem mã thoát (ví dụ 137 là <code>OOMKilled</code>) cùng phần Events, và chạy <code>kubectl logs --previous</code> để đọc log của lần chạy vừa chết; nếu ảnh hưởng production thì quay lui Deployment ngay."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Nếu Pod mới đang chết vòng lặp, cơ chế nào giúp người dùng không lập tức gặp lỗi 502 trong lúc rollout?" (Nhờ <code>readinessProbe</code> không đưa Pod mới chưa sẵn sàng vào danh sách endpoint của Service, giữ lưu lượng ở các Pod cũ đang khoẻ.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Chỉ gõ <code>kubectl logs</code> không có cờ <code>--previous</code> (dễ ra log trống khi container vừa khởi động lại) hoặc liên tục xoá Pod với hy vọng nó "tự hết lỗi".</li>
    </ul>
  </li>
  <li><strong>[3+ năm / SRE] "Kể một nguyên nhân thực tế khiến nâng cấp cụm Kubernetes hoặc vá OS trên node gây sập diện rộng, và bạn thiết kế quy trình nâng cấp thế nào để tránh?"</strong>
    <ul>
      <li><em>Trả lời mẫu ngắn:</em> "Hai vụ có nguồn rõ: Reddit Pi-Day (03/2023) khi nâng 1.23 → 1.24 đổi nhãn <code>node-role.kubernetes.io/master</code> thành <code>control-plane</code> làm cấu hình route reflector của Calico khớp 0 node; và vụ Datadog (03/2023) khi bản vá bảo mật <code>systemd</code> áp hàng loạt làm <code>systemd-networkd</code> khởi động lại và xoá sạch route do Cilium quản lý. Để chặn cả hai, em luôn kiểm tra danh sách API/nhãn bị gỡ của mọi add-on trước khi nâng cấp, tắt auto-update OS đồng loạt trên node cụm, nâng thử trên cụm staging giống hệt production (cùng CNI/add-on), và cuộn thay từng nhóm node theo vùng lỗi với PDB và cổng kiểm sức khoẻ."</li>
      <li><em>Câu hỏi đào sâu ("Vì sao?"):</em> "Vì sao không giữ nguyên một bản Kubernetes ổn định suốt 5 năm cho an toàn?" (Vì Kubernetes chỉ hỗ trợ 3 bản minor mới nhất — khoảng 1 năm mỗi bản; ở lại bản hết hỗ trợ sẽ mất vá bảo mật và lệch phiên bản vượt chuẩn.)</li>
      <li><em>Lỗi trả lời hay gặp:</em> Coi nâng cấp cụm managed chỉ là một cú bấm nút trên giao diện cloud mà quên kiểm tra độ tương thích của CNI, Ingress/Gateway và các operator.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <p><strong>Tình huống:</strong> Bạn chuẩn bị cho buổi review kỹ thuật trước kỳ thực tập OJT — vừa muốn tự tay sửa thử một cấu hình gây sự cố nâng cấp, vừa chốt đánh giá khách quan xem đồ án của mình có cần Kubernetes không. (Đảm bảo bạn đã lưu đủ 6 tệp YAML và <code>.mjs</code> ở Mục 4 vào thư mục <code>chay/k8s-0-9-bat-dau-khi-khong-co/</code> và chạy <code>npm install js-yaml@4</code> từ thư mục gốc dự án trước khi bắt đầu.)</p>
  <ol>
    <li>Chạy <code>node chay/k8s-0-9-bat-dau-khi-khong-co/01-piday-label-sim.mjs</code> và quan sát cảnh báo khớp <code>0/3</code> node trên cụm 1.24.</li>
    <li>Mở tệp <code>chay/k8s-0-9-bat-dau-khi-khong-co/cluster-upgrade-demo.yaml</code>, sửa <code>nodeSelectorKey</code> từ <code>"node-role.kubernetes.io/master"</code> thành <code>"node-role.kubernetes.io/control-plane"</code>, chạy lại <code>01-piday-label-sim.mjs</code> và xác nhận dòng <code>[Cụm 1.24 — sau nâng cấp]</code> đổi sang <code>Khớp 3/3 node</code> cùng thông báo an toàn (dòng <code>[Cụm 1.23]</code> in <code>0/3</code> là bình thường vì mã giả lập gắn cố định nhãn cũ <code>master</code> cho trạng thái 1.23). Sau đó khôi phục lại tệp gốc (hoặc lưu bản sao) để nhớ rõ khác biệt trước/sau.</li>
    <li>Chạy <code>node chay/k8s-0-9-bat-dau-khi-khong-co/02-skew-and-backoff-sim.mjs</code> (nếu chưa cài <code>kubectl</code>, đọc output mẫu ở Bước 2 rồi quay lại chạy Phần 1 sau <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>). Ghi ra bản <code>kubectl</code> trên máy bạn đang hợp lệ với bản cụm nào theo luật lệch ±1 minor, và ghi lại mốc thời gian <code>t</code> của <strong>lần chờ chạm trần 300 giây đầu tiên</strong> (<code>t=322s</code> ở lần chết #6 — khác với tổng <code>924s</code> sau đủ 7 lần chết).</li>
    <li>Sao chép <code>chay/k8s-0-9-bat-dau-khi-khong-co/project-profiles.yaml</code> sang tệp nháp (vd <code>du-an-cua-toi.yaml</code>), mở tệp đó và <strong>thêm một object vào mảng JSON trong <code>data['profiles.json']</code></strong> mô tả chính đồ án SWP391 hoặc web cá nhân của bạn, rồi chạy <code>node chay/k8s-0-9-bat-dau-khi-khong-co/03-do-you-need-k8s.mjs du-an-cua-toi.yaml</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-piday-label-sim.mjs</code> in ra <code>Khớp 3/3 node</code> ở dòng <code>[Cụm 1.24 — sau nâng cấp]</code> cùng thông báo <code>AN TOÀN CHO CỤM 1.24+</code> sau khi sửa YAML; bạn ghi đúng mốc <code>t=322s</code> cho lần chờ 300s đầu tiên và giải thích được trong 2 câu vì sao cả vụ Reddit Pi-Day lẫn Datadog 2023 đều làm gãy tầng mạng CNI; và bạn có kết quả chấm điểm từ <code>03-do-you-need-k8s.mjs</code> cho chính dự án của mình kèm quyết định chọn Tốc độ A hay Tốc độ B cho khoá học này.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Operational tax (thuế vận hành)</span><span class="v">Công sức và chi phí kỹ thuật lặp đi lặp lại chỉ để giữ hạ tầng sống khoẻ — nâng cấp cụm hằng năm, bảo trì CNI/TLS, giám sát và vá bảo mật.</span></div>
  <div class="kv"><span class="k">CNI — Container Network Interface (giao diện mạng container)</span><span class="v">Plugin mạng (như Calico, Cilium, kindnet) chịu trách nhiệm cấp IP Pod và định tuyến lưu lượng giữa các Pod trên nhiều node.</span></div>
  <div class="kv"><span class="k">Route reflector (nút phản xạ tuyến)</span><span class="v">Nút định tuyến BGP trung tâm trong các mạng như Calico giúp phân phối bảng tuyến khắp cụm lớn mà không cần mọi node kết nối trực tiếp với nhau.</span></div>
  <div class="kv"><span class="k">Version skew policy (chính sách lệch phiên bản)</span><span class="v">Quy định độ lệch phiên bản tối đa được hỗ trợ giữa các thành phần Kubernetes — ví dụ <code>kubectl</code> được hỗ trợ trong phạm vi ±1 bản minor so với <code>kube-apiserver</code>.</span></div>
  <div class="kv"><span class="k">End of Life — EOL (hết vòng đời hỗ trợ)</span><span class="v">Mốc thời điểm một bản minor Kubernetes (hoặc công cụ như Ingress NGINX từ 03/2026) ngừng nhận bản sửa lỗi và vá bảo mật.</span></div>
  <div class="kv"><span class="k">CrashLoopBackOff (vòng lặp chết có độ trễ)</span><span class="v">Trạng thái kubelet giãn thời gian khởi động lại container chết liên tục theo cấp số nhân (10s, 20s, 40s… trần 300s) cho tới khi chạy ổn đủ 10 phút.</span></div>
  <div class="kv"><span class="k">Blameless postmortem (mổ xẻ sự cố không đổ lỗi)</span><span class="v">Báo cáo sau sự cố tập trung vào dòng thời gian, nguyên nhân gốc và chốt chặn hệ thống thay vì quy trách nhiệm cá nhân.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kubernetes là chiếc máy bay thương mại chứ không phải xe máy đi chợ: nó giải bài toán nhiều máy, nhiều đội với cái giá là khoản thuế vận hành dài hạn (nâng cấp hằng năm, CNI, RBAC, TLS, giám sát).</li>
  <li>Các sự cố thật có nguồn chứng minh một lệch pha nhỏ đủ làm sập toàn cụm: Reddit Pi-Day (14/03/2023) gãy định tuyến Calico vì đổi tên nhãn bản 1.24, còn Datadog (08/03/2023) mất route Cilium khi bản vá <code>systemd</code> khởi động lại <code>systemd-networkd</code> đồng loạt.</li>
  <li>Cụm bỏ quên không chăm là lỗ hổng lớn: Kubernetes chỉ hỗ trợ 3 bản minor (~1 năm mỗi bản), <code>CVE-2018-1002105</code> cho thấy mức nguy hiểm khi hở API server, <code>Secret</code> dùng <code>base64</code> (chỉ là cách biểu diễn chữ, ai cũng giải ngược được — KHÔNG phải mã hoá bảo mật, và mặc định lưu không mã hoá trong <code>etcd</code>), còn <code>Ingress NGINX</code> đã ngừng bảo trì từ 03/2026.</li>
  <li>Với đồ án sinh viên (như SWP391) và web chạy trên một VPS (như <code>cuongthai.com</code>), Docker Compose + smoke-test + sao lưu gọn, rẻ và ít điểm gãy hơn nhiều so với tự dựng cụm Kubernetes một máy.</li>
  <li>Kubernetes không tự sửa hộ Dockerfile sai nếu thiếu probe, không thay smoke-test kiểm route 404, không sửa script phát hành Git ẩu và không chặn được việc dùng nhầm khoá production ở máy cá nhân.</li>
  <li>Chọn Tốc độ A (2–3 tuần) để sẵn sàng phỏng vấn OJT hoặc Tốc độ B (6–8 tuần) để đi trọn tới dự án cuối khoá, rồi chuyển ngay sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> để dựng cụm <code>kind</code> cục bộ đầu tiên.</li>
</ul>

<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">💥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Kho tổng hợp công khai các sự cố Kubernetes thật ngoài production — gồm bài mổ xẻ "You Broke Reddit: The Pi-Day Outage" của RedditEng và nhiều vụ về CNI, DNS, nâng cấp và OOM.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📝</span>
  <span class="lc-body"><span class="lc-title">Datadog — Multi-Region Infrastructure Connectivity Issue (08/03/2023)</span><span class="lc-sub">Bản postmortem chính thức của Datadog giải thích cách bản cập nhật systemd tự động xoá tuyến mạng Cilium CNI trên nhiều vùng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/" target="_blank" rel="noopener">
  <span class="lc-ico">🚦</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Blog — Thông báo ngừng bảo trì Ingress NGINX (11/11/2025)</span><span class="lc-sub">Thông báo chính thức của SIG Network và Security Response Committee về việc dừng bảo trì Ingress NGINX sau 03/2026 và khuyến nghị chuyển sang Gateway API.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Issue chính thức về lỗ hổng leo thang quyền mức nghiêm trọng cao ở kube-apiserver và lý do phải vá cụm định kỳ + khoá quyền truy cập API.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">📅</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Release History &amp; Support Policy</span><span class="lc-sub">Tra 3 phiên bản minor đang được hỗ trợ, chu kỳ vá ~1 năm và ngày hết hỗ trợ (EOL) chính xác trước khi lên lịch nâng cấp cụm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Quy định chính thức về độ lệch phiên bản giữa kube-apiserver, kubelet, kube-proxy và kubectl (±1 bản minor).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔄</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Pod Lifecycle</span><span class="lc-sub">Quy tắc khởi động lại container, độ trễ CrashLoopBackOff (10s → trần 300s, đặt lại sau 10 phút) và các pha vòng đời Pod.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — A local cluster with kind|||0.1 — Một cụm cục bộ bằng kind",
      slug: "k8s-0-1-cum-cuc-bo",
      type: "LESSON",
      isFreePreview: true,
      description: "Cài kind, kubectl và k9s, dựng cụm cục bộ 3 node cho dự án LabFlow, nạp ảnh Docker cục bộ không lỗi ImagePullBackOff và khoá an toàn kubeconfig/context.",
      content: `${SL('k8s-00-1')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Local Lab Setup</span>
<h2>Your free multi-node Kubernetes cluster on a laptop: installing kind, kubectl, and k9s</h2>
<p class="lead">You cannot learn Kubernetes by reading YAML on paper, and you should not pay hourly cloud bills just to practice deleting Pods and breaking manifests. In this lesson you will install <code>kind</code>, <code>kubectl</code>, and <code>k9s</code>, build a reusable <strong>3-node local cluster</strong> (1 control plane + 2 workers) for the entire course and the <strong>LabFlow</strong> project, learn how to load locally built Docker images into <code>kind</code> without hitting <code>ImagePullBackOff</code>, and protect yourself from running commands against the wrong cluster context.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Lesson 15.4: From Compose to Kubernetes — and when you do NOT need it</a>: the Compose-to-Kubernetes concept mapping, a quick single-node <code>kind</code> demo running <code>traefik/whoami</code>, and the baseline RAM measurement of an empty node. This lesson does <strong>not</strong> repeat that quick tour; instead, it sets up a proper <strong>multi-node <code>kind</code> lab</strong> (1 control plane + 2 workers) with clean port mappings, explains how <code>kind</code> works under the hood, introduces <code>k9s</code> and <code>kubeconfig</code> safety guards, and builds the exact local workflow you will use from Chapter 1 through the Capstone.</p></div>

<h3>1. Why a local cluster with kind — a training sandbox on your laptop</h3>
<p>Think of <strong><code>kind</code> (Kubernetes IN Docker)</strong> as a <strong>tabletop flight simulator or a test kitchen built inside three shipping containers</strong>. Instead of renting three real cloud servers, configuring firewalls, and paying every hour while you learn, <code>kind</code> launches each Kubernetes node as an ordinary Docker container on your laptop. You can spin up a 3-node cluster in just a few minutes (the first run takes longer while Docker downloads the <code>kindest/node</code> node image), experiment recklessly, break networking or scheduling, and throw the whole cluster away with a single command — leaving your laptop completely clean.</p>
<p>Before installing anything, compare the four common ways developers run Kubernetes locally so you know <em>why</em> this course standardizes on <code>kind</code>:</p>

<table>
  <thead>
    <tr><th>Local tool</th><th>How nodes run underneath</th><th>Multi-node support</th><th>Best fit</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>kind</code></strong> (Kubernetes IN Docker)</td><td>Each Kubernetes node is a Docker container running <code>systemd</code> + <code>containerd</code> + <code>kubelet</code>.</td><td>Native — declare 1 control plane + 2 workers in one short YAML file.</td><td>Learning real multi-node scheduling, testing manifests, and running ephemeral clusters in CI (GitHub Actions).</td></tr>
    <tr><td><strong><code>k3d</code></strong> (k3s in Docker)</td><td>Wraps lightweight <code>k3s</code> inside Docker containers.</td><td>Native multi-node.</td><td>Tight RAM laptops or teams targeting <code>k3s</code> at the edge; ships with k3s-specific defaults (e.g., Traefik/SQLite) that differ slightly from upstream Kubernetes.</td></tr>
    <tr><td><strong><code>minikube</code></strong></td><td>Runs a VM or Docker container with a single-node focus (multi-node exists as an add-on profile).</td><td>Supported, heavier setup.</td><td>Built-in addon toggles (dashboard, metrics) when you want a pre-bundled sandbox.</td></tr>
    <tr><td><strong>Docker Desktop Kubernetes</strong></td><td>Single-node cluster baked into Docker Desktop.</td><td>Single node only.</td><td>Zero-config smoke testing, but you cannot observe Pods spreading across multiple worker nodes or simulate losing a worker node.</td></tr>
  </tbody>
</table>

<p>Because <code>kind</code> was originally built by Kubernetes's own SIG Testing group to test upstream Kubernetes itself, it runs genuine upstream Kubernetes components with minimal magic. Every YAML manifest you write on <code>kind</code> in this course will behave the same way on managed cloud clusters like EKS, GKE, or AKS (covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1</a>).</p>

<h3>2. Where you are in the cluster — inside a multi-node kind setup</h3>
<p>When you run <code>kubectl</code> against a <code>kind</code> cluster, there are <strong>four stacked layers</strong> between your terminal and a running application container. Understanding this stack right away prevents most beginner confusion (especially around ports and locally built images):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 4 · Your Laptop (CLI &amp; Browser)</span><span class="lz-v">You type <code>kubectl</code> or open <code>k9s</code> in your terminal. Both tools read a <strong><code>kubeconfig</code></strong> file to find the cluster's API address (<code>https://127.0.0.1:&lt;port&gt;</code>) and your client certificate. Your browser talks to <code>127.0.0.1:8080</code> or <code>18080</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Docker Engine &amp; the <code>kind</code> Bridge Network</span><span class="lz-v">Docker runs three Linux containers on a shared Docker bridge network named <code>kind</code>: <code>labflow-control-plane</code>, <code>labflow-worker</code>, and <code>labflow-worker2</code>. Only ports declared in <code>extraPortMappings</code> (plus the Kubernetes API server port) are published to <code>127.0.0.1</code> on your laptop.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Kubernetes Node Containers</span><span class="lz-v">Inside each Docker container lives a full simulated Linux server running <code>systemd</code>, its own inner container runtime (<strong><code>containerd</code></strong>), <code>kubelet</code>, and <code>kube-proxy</code>. The control-plane container also runs the cluster brain (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 · Your Application Pods</span><span class="lz-v">Your <code>labflow-api</code> Pods run inside the worker nodes' inner <code>containerd</code> — literally <em>containers inside a container</em>. Because each worker node has its own isolated <code>containerd</code> image cache, it <strong>cannot</strong> see images you built on your laptop's Docker Engine until you copy them in with <code>kind load docker-image</code>.</span></div>
</div>

<p>Notice two practical details in this architecture:</p>
<ul>
  <li><strong>Why 1 control plane + 2 workers instead of 1 node?</strong> By default, a multi-node control-plane node carries a <strong>taint</strong> (<code>node-role.kubernetes.io/control-plane:NoSchedule</code> — a repel mark that keeps regular application Pods off the management server). With two worker nodes, you will actually see Kubernetes distribute your Pods across <code>labflow-worker</code> and <code>labflow-worker2</code>, and later you will practice draining one worker while the other keeps serving traffic. We will unpack every control-plane and worker process (<code>etcd</code>, <code>kube-scheduler</code>, <code>kubelet</code>) in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2 — Cluster architecture in one picture</a>.</li>
  <li><strong>Why declare <code>extraPortMappings</code> on day one?</strong> Docker does not allow adding published host ports to an already-running container. Mapping host ports <code>8080 → 80</code>, <code>8443 → 443</code>, and <code>18080 → 30080</code> bound strictly to <code>127.0.0.1</code> now means your cluster is ready for NodePort Services (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>) and Ingress/Gateway (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Lesson 3.3</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">3.4</a>) without having to recreate it later. Using <code>8080</code>/<code>8443</code> instead of <code>80</code>/<code>443</code> avoids privilege errors and port conflicts if you already run local web servers on your laptop.</li>
</ul>

<h3>3. Installing kind, kubectl, and k9s (macOS, Windows, Linux)</h3>
<p><strong>Prerequisite:</strong> Docker must already be installed and running on your machine (Docker Desktop on macOS/Windows, or Docker Engine on Linux — if you need a refresher, review <a href="/courses/docker">the Docker course</a>). Verify with <code>docker ps</code> before installing the Kubernetes tools.</p>

<h4>Option A — macOS (Homebrew, recommended for Apple Silicon &amp; Intel)</h4>
<pre><code class="language-bash"><span class="tok-comment"># Install all three CLI tools in one command</span>
brew install kind kubectl k9s

<span class="tok-comment"># Verify each binary is on your PATH</span>
kind version
kubectl version --client
k9s version --short</code></pre>

<h4>Option B — Windows (PowerShell + winget, with Docker Desktop on WSL2)</h4>
<pre><code class="language-bash"><span class="tok-comment"># Run in PowerShell (ensure Docker Desktop is running with the WSL2 backend)</span>
winget install Kubernetes.kind
winget install Kubernetes.kubectl
winget install Derailed.k9s

<span class="tok-comment"># Re-open your terminal, then verify</span>
kind version
kubectl version --client
k9s version --short</code></pre>
<p><strong>Windows + WSL2 note:</strong> install the tools, create the cluster, and run <code>kubectl</code>/<code>k9s</code> in the <strong>same</strong> environment (either all in PowerShell, or all inside Ubuntu on WSL2 using Option C below), because PowerShell (<code>%USERPROFILE%&#92;.kube&#92;config</code>) and WSL2 (<code>~/.kube/config</code>) read two separate <code>kubeconfig</code> files.</p>

<h4>Option C — Linux &amp; Ubuntu on WSL2 (official release binaries)</h4>
<p>Follow the official install pages for <a href="https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/" target="_blank" rel="noopener">kubectl on Linux</a>, <a href="https://kind.sigs.k8s.io/docs/user/quick-start/#installation" target="_blank" rel="noopener">kind Quick Start</a> (<a href="https://github.com/kubernetes-sigs/kind/releases" target="_blank" rel="noopener">kind Releases</a>), and <a href="https://k9scli.io/topics/install/" target="_blank" rel="noopener">k9s Install</a> (<a href="https://github.com/derailed/k9s/releases" target="_blank" rel="noopener">k9s Releases</a>). The commands below fetch the latest stable <code>kubectl</code> via <code>stable.txt</code> (no hardcoded version) and show the standard binary install flow for <code>kind</code> and <code>k9s</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. kubectl — official binary via stable.txt (replace amd64 with arm64 on ARM Linux)</span>
ARCH=amd64
KUBECTL_VER=$(curl -L -s https://dl.k8s.io/release/stable.txt)
curl -LO "https://dl.k8s.io/release/&#36;{KUBECTL_VER}/bin/linux/&#36;{ARCH}/kubectl"
curl -LO "https://dl.k8s.io/release/&#36;{KUBECTL_VER}/bin/linux/&#36;{ARCH}/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl kubectl.sha256

<span class="tok-comment"># 2. kind — check the latest tag at https://kind.sigs.k8s.io/docs/user/quick-start/#installation</span>
<span class="tok-comment">#    (or https://github.com/kubernetes-sigs/kind/releases) and replace vX.Y.Z with the real tag before running</span>
KIND_VER="vX.Y.Z"  <span class="tok-comment"># replace with the real tag before running</span>
[ "$(uname -m)" = x86_64 ] &amp;&amp; curl -fLo ./kind "https://kind.sigs.k8s.io/dl/&#36;{KIND_VER}/kind-linux-amd64"
[ "$(uname -m)" = aarch64 ] &amp;&amp; curl -fLo ./kind "https://kind.sigs.k8s.io/dl/&#36;{KIND_VER}/kind-linux-arm64"
[ -s ./kind ] &amp;&amp; chmod +x ./kind &amp;&amp; sudo mv ./kind /usr/local/bin/kind

<span class="tok-comment"># 3. k9s — install via https://k9scli.io/topics/install/ (e.g. Linuxbrew: brew install derailed/k9s/k9s)</span>
<span class="tok-comment">#    or download the .deb / tarball from https://github.com/derailed/k9s/releases, then extract:</span>
<span class="tok-comment"># tar -xzf k9s_Linux_amd64.tar.gz k9s &amp;&amp; sudo install -m 0755 k9s /usr/local/bin/k9s</span>

<span class="tok-comment"># Verify all three binaries</span>
kind version
kubectl version --client
k9s version --short</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kind version</code> prints your installed <code>kind</code> release and Go/OS architecture; <code>kubectl version --client</code> prints <code>Client Version: v1.XX.Y</code> and <code>Kustomize Version</code> without trying to contact a server; <code>k9s version --short</code> prints the <code>k9s</code> version line. <strong>Done when:</strong> all three commands exit with status 0 and <code>docker ps</code> responds without a permission or daemon-not-running error.</p></div>

<p><strong>Watch the version skew rule:</strong> per Kubernetes's official <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">version skew policy</a>, <code>kubectl</code> is supported within <strong>±1 minor version</strong> of the cluster's <code>kube-apiserver</code>. As of 06/12/2026, Kubernetes actively supports the three latest minor versions — <strong>1.37</strong> (latest <code>1.37.3</code>, EOL 28/10/2027), <strong>1.36</strong> (EOL 28/06/2027), and <strong>1.35</strong> (EOL 28/02/2027) — each maintained for roughly one year. Notice in the real output below that the authoring machine has <code>kubectl v1.34.1</code>, which is already <strong>end-of-life</strong>: it still works for local client YAML generation, but on a real <code>1.37</code> cluster it would exceed the ±1 minor policy and trigger a skew warning. When you install fresh on your laptop, keep <code>kubectl</code> within ±1 minor of your <code>kind</code> node version.</p>

<h3>4. Hands-on walkthrough — validating the cluster config and seeing desired state locally</h3>
<div class="callout warn"><p><strong>Before you run the Node scripts below:</strong> create the folder <code>chay/k8s-0-1-cum-cuc-bo/</code> in your project root and save each YAML and <code>.mjs</code> file under its exact path. Run commands from your <strong>project root</strong> with Node.js 22+ and <code>js-yaml</code> v4 installed (<code>npm install js-yaml@4</code>). All verbatim outputs in this section were captured on the authoring machine (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code>, <code>js-yaml 4.2.0</code>, with no running cluster) — your machine's <code>kubectl</code> version will differ.</p></div>

<h4>Step 1 — Write your reusable 3-node kind config (<code>labflow-kind-cluster.yaml</code>)</h4>
<p>Save this file at <code>chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>. Every line has a concrete job:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</span>
<span class="tok-comment"># Multi-node kind cluster config (1 control-plane + 2 workers) for the Kubernetes course — LabFlow project</span>
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "127.0.0.1"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "127.0.0.1"
        protocol: TCP
  - role: worker
  - role: worker</code></pre>

<h4>Step 2 — Validate the config and generate your first manifest with real <code>kubectl</code> client</h4>
<p>Even before creating a cluster, <code>kubectl create … --dry-run=client -o yaml</code> lets you generate syntactically valid Kubernetes YAML locally (with <code>KUBECONFIG=tmp/kubeconfig-trong</code> so it never reads any cluster credentials). Save and run <code>chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</span>
<span class="tok-comment">// Runs locally: checks labflow-kind-cluster.yaml with js-yaml and generates labflow-first-app.yaml via kubectl client</span>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-1-cum-cuc-bo';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

console.log('=== 1. Kiểm tra kubectl client trên máy ===');
const ver = execFileSync('kubectl', ['version', '--client'], { env, encoding: 'utf8' }).trim();
console.log(ver);

console.log('&#92;n=== 2. Đọc và kiểm tra labflow-kind-cluster.yaml bằng js-yaml ===');
const kindCfg = yaml.load(fs.readFileSync(&#96;&#36;{dir}/labflow-kind-cluster.yaml&#96;, 'utf8'));
const cpNodes = kindCfg.nodes.filter((n) =&gt; n.role === 'control-plane');
const workerNodes = kindCfg.nodes.filter((n) =&gt; n.role === 'worker');
console.log(&#96;apiVersion: &#36;{kindCfg.apiVersion} | kind: &#36;{kindCfg.kind} | cluster name: &#36;{kindCfg.name}&#96;);
console.log(&#96;apiServerAddress: &#36;{kindCfg.networking?.apiServerAddress ?? '(default)'}&#96;);
console.log(&#96;Nodes: &#36;{cpNodes.length} control-plane + &#36;{workerNodes.length} worker = &#36;{kindCfg.nodes.length} container Docker&#96;);
for (const m of cpNodes[0].extraPortMappings ?? []) {
  const safe = m.listenAddress === '127.0.0.1' ? 'CHỈ localhost (an toàn)' : 'CẢNH BÁO: mở ra ngoài localhost';
  console.log(&#96;  Port mapping: &#36;{m.listenAddress}:&#36;{m.hostPort} -&gt; node:&#36;{m.containerPort}/&#36;{m.protocol} [&#36;{safe}]&#96;);
}

console.log('&#92;n=== 3. Sinh manifest thật bằng kubectl --dry-run=client -o yaml ===');
const nsYaml = execFileSync(
  'kubectl',
  ['create', 'namespace', 'labflow', '--dry-run=client', '-o', 'yaml'],
  { env, encoding: 'utf8' }
).trim();

const deployYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--namespace=labflow',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
).trim();

const combined = &#96;# Sinh tự động bởi kubectl client (--dry-run=client -o yaml)&#92;n&#36;{nsYaml}&#92;n---&#92;n&#36;{deployYaml}&#92;n&#96;;
fs.writeFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, combined, 'utf8');
console.log(combined.trim());

console.log('&#92;n=== 4. Đọc lại labflow-first-app.yaml bằng js-yaml để xác nhận cú pháp ===');
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, 'utf8')).filter(Boolean);
for (const doc of docs) {
  const extra = doc.kind === 'Deployment'
    ? &#96; | replicas=&#36;{doc.spec.replicas} | image=&#36;{doc.spec.template.spec.containers[0].image}&#96;
    : '';
  console.log(&#96;OK: &#36;{doc.apiVersion} &#36;{doc.kind}/&#36;{doc.metadata.name}&#36;{extra}&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</code></pre>
<div class="out">=== 1. Kiểm tra kubectl client trên máy ===
Client Version: v1.34.1
Kustomize Version: v5.7.1

=== 2. Đọc và kiểm tra labflow-kind-cluster.yaml bằng js-yaml ===
apiVersion: kind.x-k8s.io/v1alpha4 | kind: Cluster | cluster name: labflow
apiServerAddress: 127.0.0.1
Nodes: 1 control-plane + 2 worker = 3 container Docker
  Port mapping: 127.0.0.1:8080 -&gt; node:80/TCP [CHỈ localhost (an toàn)]
  Port mapping: 127.0.0.1:8443 -&gt; node:443/TCP [CHỈ localhost (an toàn)]
  Port mapping: 127.0.0.1:18080 -&gt; node:30080/TCP [CHỈ localhost (an toàn)]

=== 3. Sinh manifest thật bằng kubectl --dry-run=client -o yaml ===
# Sinh tự động bởi kubectl client (--dry-run=client -o yaml)
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
spec: {}
status: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}

=== 4. Đọc lại labflow-first-app.yaml bằng js-yaml để xác nhận cú pháp ===
OK: v1 Namespace/labflow
OK: apps/v1 Deployment/labflow-api | replicas=2 | image=nginx:1.27</div>

<p>Notice two good habits already baked into <code>labflow-first-app.yaml</code>: we pinned a specific image tag (<code>nginx:1.27</code>, never <code>:latest</code>) and placed the workload inside its own namespace (<code>labflow</code>) instead of polluting <code>default</code>. You will inspect every YAML field in detail in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Lesson 1.3</a>.</p>

<h4>Step 3 — See desired vs. actual state and local image loading in action (Node simulation)</h4>
<p>Before running commands on your real cluster, run <code>chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</code>. It reads the exact two YAML files you just produced (<code>labflow-kind-cluster.yaml</code> and <code>labflow-first-app.yaml</code>) and demonstrates: (1) spreading Pods across the two workers while respecting the control-plane's <code>NoSchedule</code> taint, (2) self-healing when one Pod dies, (3) scaling from 2 to 3 replicas, and (4) why forgetting <code>kind load docker-image</code> or keeping the <code>:latest</code> tag triggers <code>ImagePullBackOff</code>.</p>
<p><strong>Honest scope of this simulation:</strong> this is a Node.js educational model, <strong>not</strong> real Kubernetes. It faithfully follows the desired-vs-actual reconciliation loop, control-plane <code>NoSchedule</code> avoidance, and default <code>imagePullPolicy</code> rules (<code>:latest</code> defaults to <code>Always</code>; pinned tags default to <code>IfNotPresent</code>), while deliberately omitting real CNI networking, <code>containerd</code>, <code>etcd</code>, rolling updates, readiness probes, and registry downloads.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</span>
<span class="tok-comment">// Node simulation reading labflow-kind-cluster.yaml and labflow-first-app.yaml</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-1-cum-cuc-bo';
const kindCfg = yaml.load(fs.readFileSync(&#96;&#36;{dir}/labflow-kind-cluster.yaml&#96;, 'utf8'));
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, 'utf8')).filter(Boolean);
const deploy = docs.find((d) =&gt; d.kind === 'Deployment');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/overview/ và https://kind.sigs.k8s.io/');
console.log('Bỏ qua: mạng CNI thật, containerd, etcd, rolling update, health probe, và thời gian kéo ảnh mạng.&#92;n');

let workerSeq = 0;
const nodes = kindCfg.nodes.map((n) =&gt; {
  if (n.role === 'control-plane') {
    return { name: &#96;&#36;{kindCfg.name}-control-plane&#96;, role: 'control-plane', taint: 'NoSchedule', loadedImages: new Set(['nginx:1.27']) };
  }
  workerSeq += 1;
  const suffix = workerSeq === 1 ? 'worker' : &#96;worker&#36;{workerSeq}&#96;;
  return { name: &#96;&#36;{kindCfg.name}-&#36;{suffix}&#96;, role: 'worker', taint: null, loadedImages: new Set(['nginx:1.27']) };
});

const appName = deploy.metadata.name;
let desiredReplicas = deploy.spec.replicas;
const baseImage = deploy.spec.template.spec.containers[0].image;
let podSeq = 0;
const pods = [];

function pickLeastLoadedWorker() {
  const schedulable = nodes.filter((n) =&gt; n.taint !== 'NoSchedule');
  return schedulable
    .map((n) =&gt; ({ node: n, count: pods.filter((p) =&gt; p.node === n.name &amp;&amp; p.phase !== 'Terminated').length }))
    .sort((a, b) =&gt; a.count - b.count || a.node.name.localeCompare(b.node.name))[0].node;
}

function resolvePullPolicy(image) {
  const tag = image.includes(':') ? image.split(':')[1] : 'latest';
  return tag === 'latest' ? 'Always' : 'IfNotPresent';
}

function schedulePod(namePrefix, image) {
  podSeq += 1;
  const target = pickLeastLoadedWorker();
  const policy = resolvePullPolicy(image);
  const hasLocal = target.loadedImages.has(image);
  const canPullRemote = !image.startsWith('labflow-');
  let phase = 'Running';
  let note = 'chạy bình thường';
  if (policy === 'Always' &amp;&amp; !canPullRemote) {
    phase = 'ImagePullBackOff';
    note = 'tag :latest mặc định imagePullPolicy=Always -&gt; cố kéo từ Internet và thất bại dù đã kind load';
  } else if (!hasLocal &amp;&amp; !canPullRemote) {
    phase = 'ImagePullBackOff';
    note = 'ảnh chưa có trong containerd của node -&gt; cần chạy kind load docker-image';
  }
  const pod = { name: &#96;&#36;{namePrefix}-sim-&#36;{podSeq}&#96;, node: target.name, image, policy, phase };
  pods.push(pod);
  console.log(&#96;  + Tạo &#36;{pod.name} (&#36;{image}) trên &#36;{pod.node} [policy=&#36;{policy}] =&gt; &#36;{pod.phase} (&#36;{note})&#96;);
  return pod;
}

function printClusterState() {
  for (const n of nodes) {
    const onNode = pods.filter((p) =&gt; p.node === n.name &amp;&amp; p.phase !== 'Terminated');
    const roleTag = n.taint ? &#96;&#36;{n.role}, taint=&#36;{n.taint}&#96; : n.role;
    console.log(&#96;  Node &#36;{n.name} (&#36;{roleTag}): &#36;{onNode.length} Pod [&#36;{onNode.map((p) =&gt; &#96;&#36;{p.name}:&#36;{p.phase}&#96;).join(', ') || 'trống'}]&#96;);
  }
  console.log('');
}

function reconcileDeployment(reason) {
  console.log(&#96;--- Vòng điều hoà: &#36;{reason} ---&#96;);
  const active = pods.filter((p) =&gt; p.name.startsWith(appName) &amp;&amp; p.phase !== 'Terminated');
  console.log(&#96;Mong muốn: &#36;{desiredReplicas} Pod (&#36;{baseImage}) | Thực tế hiện có: &#36;{active.length} Pod&#96;);
  while (pods.filter((p) =&gt; p.name.startsWith(appName) &amp;&amp; p.phase !== 'Terminated').length &lt; desiredReplicas) {
    schedulePod(appName, baseImage);
  }
  printClusterState();
}

reconcileDeployment('Áp dụng labflow-first-app.yaml lần đầu');

console.log(&#96;&gt;&gt;&gt; Sự kiện: &#36;{pods[0].name} trên &#36;{pods[0].node} bị xoá/chết&#96;);
pods[0].phase = 'Terminated';
reconcileDeployment('Tự phục hồi sau khi mất 1 Pod');

desiredReplicas = 3;
reconcileDeployment('Tăng replicas từ 2 lên 3');

console.log('--- Kiểm thử nạp ảnh cục bộ trên kind (imagePullPolicy + kind load) ---');
schedulePod('labflow-local', 'labflow-api:0.1.0');
console.log('&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:0.1.0 --name labflow');
for (const n of nodes) n.loadedImages.add('labflow-api:0.1.0');
schedulePod('labflow-local', 'labflow-api:0.1.0');
console.log('&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:latest --name labflow (nhưng vẫn dùng tag :latest)');
for (const n of nodes) n.loadedImages.add('labflow-api:latest');
schedulePod('labflow-local', 'labflow-api:latest');</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/overview/ và https://kind.sigs.k8s.io/
Bỏ qua: mạng CNI thật, containerd, etcd, rolling update, health probe, và thời gian kéo ảnh mạng.

--- Vòng điều hoà: Áp dụng labflow-first-app.yaml lần đầu ---
Mong muốn: 2 Pod (nginx:1.27) | Thực tế hiện có: 0 Pod
  + Tạo labflow-api-sim-1 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  + Tạo labflow-api-sim-2 (nginx:1.27) trên labflow-worker2 [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 1 Pod [labflow-api-sim-1:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

&gt;&gt;&gt; Sự kiện: labflow-api-sim-1 trên labflow-worker bị xoá/chết
--- Vòng điều hoà: Tự phục hồi sau khi mất 1 Pod ---
Mong muốn: 2 Pod (nginx:1.27) | Thực tế hiện có: 1 Pod
  + Tạo labflow-api-sim-3 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 1 Pod [labflow-api-sim-3:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

--- Vòng điều hoà: Tăng replicas từ 2 lên 3 ---
Mong muốn: 3 Pod (nginx:1.27) | Thực tế hiện có: 2 Pod
  + Tạo labflow-api-sim-4 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 2 Pod [labflow-api-sim-3:Running, labflow-api-sim-4:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

--- Kiểm thử nạp ảnh cục bộ trên kind (imagePullPolicy + kind load) ---
  + Tạo labflow-local-sim-5 (labflow-api:0.1.0) trên labflow-worker2 [policy=IfNotPresent] =&gt; ImagePullBackOff (ảnh chưa có trong containerd của node -&gt; cần chạy kind load docker-image)
&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:0.1.0 --name labflow
  + Tạo labflow-local-sim-6 (labflow-api:0.1.0) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:latest --name labflow (nhưng vẫn dùng tag :latest)
  + Tạo labflow-local-sim-7 (labflow-api:latest) trên labflow-worker2 [policy=Always] =&gt; ImagePullBackOff (tag :latest mặc định imagePullPolicy=Always -&gt; cố kéo từ Internet và thất bại dù đã kind load)</div>

<p>Read the last six lines of that output twice — they explain the #1 headache beginners hit with <code>kind</code>. Even <em>after</em> you run <code>kind load docker-image</code>, a Pod referencing <code>:latest</code> still fails with <code>ImagePullBackOff</code> because Kubernetes defaults <code>imagePullPolicy</code> to <code>Always</code> for <code>:latest</code> (or untagged) images and tries to contact an external registry anyway. Always pin a real tag like <code>labflow-api:0.1.0</code>.</p>

<h3>5. Creating, loading images into, and deleting your kind cluster</h3>
<p>Now run the complete lifecycle on your own laptop. Think of a local <code>kind</code> cluster as <strong>disposable</strong>: your manifests live in Git, and your cluster can be created, tested, and destroyed cleanly at any time.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Create cluster</span><span class="lz-d"><code>kind create cluster --config …</code> launches 3 Docker containers and writes the <code>kind-labflow</code> context to kubeconfig.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Verify nodes &amp; system Pods</span><span class="lz-d">Wait until all 3 nodes report <code>Ready</code> and system Pods in <code>kube-system</code> are <code>Running</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply &amp; load local images</span><span class="lz-d">Deploy manifests with <code>kubectl apply</code>; push locally built images into nodes with <code>kind load docker-image</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Delete cleanly</span><span class="lz-d"><code>kind delete cluster --name labflow</code> removes all 3 node containers, volumes, and its kubeconfig entry.</span></div>
</div>

<h4>5.1. Create the 3-node cluster and inspect its nodes</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Create the 3-node cluster from your config file</span>
kind create cluster --config chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml

<span class="tok-comment"># 2. Confirm kind sees the cluster and its 3 underlying Docker containers</span>
kind get clusters
docker ps --filter "label=io.x-k8s.kind.cluster=labflow"

<span class="tok-comment"># 3. Confirm kubectl is pointing to kind-labflow and inspect all 3 nodes</span>
kubectl config current-context
kubectl cluster-info --context kind-labflow
kubectl get nodes -o wide
kubectl get pods -A</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kind create cluster</code> prints progress checkmarks (ensuring the node image, preparing nodes, starting control-plane, installing CNI and StorageClass, joining worker nodes) and ends by setting the <code>kubectl</code> context to <code>kind-labflow</code>. <code>docker ps</code> lists three running containers (<code>labflow-control-plane</code> with ports <code>127.0.0.1:8080-&gt;80</code>, <code>8443-&gt;443</code>, <code>18080-&gt;30080</code> plus an API server port, along with <code>labflow-worker</code> and <code>labflow-worker2</code>). After a brief moment for the CNI plugin to initialize, <code>kubectl get nodes -o wide</code> shows all three nodes with <code>STATUS</code> equal to <code>Ready</code> (one with role <code>control-plane</code> and two workers), and <code>kubectl get pods -A</code> shows control-plane and system Pods (<code>etcd</code>, <code>kube-apiserver</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>, <code>coredns</code>, <code>kindnet</code>, <code>kube-proxy</code>, <code>local-path-provisioner</code>) in <code>Running</code> state. <strong>Done when:</strong> all 3 nodes report <code>Ready</code> and every Pod in <code>kube-system</code> shows <code>READY 1/1</code> and <code>STATUS Running</code>.</p></div>

<h4>5.2. Deploy your first manifest and test it from localhost</h4>
<pre><code class="language-bash"><span class="tok-comment"># Apply the Namespace + Deployment generated in Step 2</span>
kubectl apply -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml

<span class="tok-comment"># Watch the 2 Pods land on your two worker nodes</span>
kubectl -n labflow get pods -o wide

<span class="tok-comment"># Temporarily tunnel unmapped local port 18081 to the Deployment (18080 is reserved by extraPortMappings for NodePort 30080; Ctrl+C to stop)</span>
kubectl -n labflow port-forward deploy/labflow-api 18081:80</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl apply</code> reports <code>namespace/labflow created</code> and <code>deployment.apps/labflow-api created</code>. Once the <code>nginx:1.27</code> image finishes pulling, <code>kubectl -n labflow get pods -o wide</code> lists two Pods with <code>READY 1/1</code>, <code>STATUS Running</code>, and their <code>NODE</code> column showing your worker nodes (<code>labflow-worker</code> / <code>labflow-worker2</code>, not <code>labflow-control-plane</code>). We forward to local port <code>18081</code> instead of <code>18080</code> because Docker already bound <code>127.0.0.1:18080</code> to container NodePort <code>30080</code> via <code>extraPortMappings</code>. While <code>port-forward</code> is running, opening <code>http://127.0.0.1:18081</code> (or running <code>curl -I http://127.0.0.1:18081</code> in a second terminal) returns HTTP <code>200 OK</code> with the Nginx welcome page. <strong>Done when:</strong> both Pods are <code>1/1 Running</code> on worker nodes and <code>curl -I http://127.0.0.1:18081</code> returns <code>200 OK</code>.</p></div>

<h4>5.3. Load a locally built Docker image into kind (zero registry push needed)</h4>
<p>When you build your own Node.js/Express image for <strong>LabFlow</strong> on your laptop, you do <strong>not</strong> need to push every draft commit to Docker Hub or GHCR just to test it on <code>kind</code>. Tag the image with a specific version (never <code>:latest</code>) and copy it directly into your <code>kind</code> nodes' inner <code>containerd</code> store. Make sure you have <strong>already applied</strong> <code>chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code> in Step 5.2 so <code>deployment/labflow-api</code> exists, then create a minimal <code>chay/k8s-0-1-cum-cuc-bo/Dockerfile</code> to test the complete local-image workflow right away:</p>
<pre><code class="language-text"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/Dockerfile</span>
FROM nginx:1.27</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. Build a locally tagged image (never :latest) from the minimal Dockerfile</span>
docker build -t labflow-api:0.1.0 -f chay/k8s-0-1-cum-cuc-bo/Dockerfile chay/k8s-0-1-cum-cuc-bo

<span class="tok-comment"># 2. Copy the image archive directly into kind's inner containerd store</span>
kind load docker-image labflow-api:0.1.0 --name labflow

<span class="tok-comment"># 3. Switch the existing labflow-api Deployment (from Step 5.2) to the locally loaded image</span>
kubectl --context kind-labflow -n labflow set image deployment/labflow-api nginx=labflow-api:0.1.0

<span class="tok-comment"># 4. Wait for the rollout and confirm the new Pods are Running</span>
kubectl --context kind-labflow -n labflow rollout status deployment/labflow-api
kubectl --context kind-labflow -n labflow get pods -o wide</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kind load docker-image</code> prints the image name and lists the cluster nodes (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) as it copies the image archive into each node's <code>containerd</code>. Next, <code>kubectl set image</code> updates container <code>nginx</code> inside <code>deployment/labflow-api</code> to <code>labflow-api:0.1.0</code> (which defaults to <code>imagePullPolicy: IfNotPresent</code>), and <code>kubectl rollout status</code> reports <code>deployment "labflow-api" successfully rolled out</code> without contacting an external registry. <strong>Done when:</strong> <code>kind load docker-image</code> exits with code 0, <code>rollout status</code> reports a successful rollout, and both Pods using <code>labflow-api:0.1.0</code> show <code>1/1 Running</code> rather than <code>ImagePullBackOff</code>.</p></div>

<h4>5.4. Delete the app — and delete the entire cluster cleanly</h4>
<p>When you finish studying for the day (or want a fresh slate in just a few minutes after breaking something), tear down either just the app or the entire cluster:</p>
<pre><code class="language-bash"><span class="tok-comment"># Option 1: keep the cluster, delete only the demo app</span>
kubectl delete -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml

<span class="tok-comment"># Option 2: destroy the entire cluster (removes all 3 Docker containers and frees RAM)</span>
kind delete cluster --name labflow

<span class="tok-comment"># Verify no kind node containers are left behind</span>
kind get clusters
docker ps -a --filter "label=io.x-k8s.kind.cluster=labflow"</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kind delete cluster --name labflow</code> prints that it is deleting the cluster and removes the <code>kind-labflow</code> entry from kubeconfig. <code>kind get clusters</code> no longer lists <code>labflow</code>, and <code>docker ps -a</code> with the filter returns an empty table. <strong>Done when:</strong> no <code>labflow-*</code> containers appear in <code>docker ps -a</code> and your laptop RAM usage drops back down.</p></div>

<h3>6. Meet k9s and kubeconfig — seeing your cluster live and avoiding wrong-cluster disasters</h3>
<p>Typing <code>kubectl -n labflow get pods</code>, then copying a Pod name, then typing <code>kubectl -n labflow describe pod …</code>, then typing <code>kubectl -n labflow logs …</code> over and over gets tiring fast. <strong><code>k9s</code></strong> is a fast terminal UI (TUI — text-based interface inside your terminal) that watches your Kubernetes API server in real time and lets you jump between Pods, Deployments, Nodes, events, YAML, logs, and container shells with single keystrokes.</p>

<pre><code class="language-bash"><span class="tok-comment"># Launch k9s against your local labflow cluster</span>
k9s --context kind-labflow -n labflow

<span class="tok-comment"># Safe habit for staging/production: launch in read-only mode so accidental deletes are blocked</span>
k9s --context kind-labflow --readonly</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> a full-screen terminal dashboard showing the header bar (active context <code>kind-labflow</code>, cluster version, active namespace, CPU/memory summary) on top and a live-updating table of Pods below. <strong>Done when:</strong> you can navigate with arrow keys, press <code>d</code> to inspect a Pod, press <code>Esc</code> to return, and press <code>:q</code> to exit cleanly.</p></div>

<table>
  <thead>
    <tr><th><code>k9s</code> key / command</th><th>What it does</th><th>Equivalent <code>kubectl</code> workflow</th></tr>
  </thead>
  <tbody>
    <tr><td><code>:pod</code> / <code>:deploy</code> / <code>:node</code> / <code>:ns</code> / <code>:svc</code></td><td>Switch resource view immediately (supports tab autocomplete).</td><td><code>kubectl get pods / deploy / nodes / ns / svc</code></td></tr>
    <tr><td><code>:ctx</code></td><td>List and switch between <code>kubeconfig</code> contexts.</td><td><code>kubectl config get-contexts</code> / <code>use-context</code></td></tr>
    <tr><td><code>/</code> then type text</td><td>Filter the current table in real time (e.g., <code>/labflow</code>).</td><td><code>kubectl get … | grep …</code></td></tr>
    <tr><td><code>d</code></td><td>Inspect full details and recent Events of the highlighted object.</td><td><code>kubectl describe &lt;kind&gt; &lt;name&gt;</code></td></tr>
    <tr><td><code>y</code></td><td>View the live YAML manifest of the highlighted object.</td><td><code>kubectl get &lt;kind&gt; &lt;name&gt; -o yaml</code></td></tr>
    <tr><td><code>l</code></td><td>Stream logs of the highlighted Pod/container.</td><td><code>kubectl logs -f &lt;pod&gt;</code></td></tr>
    <tr><td><code>s</code></td><td>Open an interactive shell inside the container (when a shell exists in the image).</td><td><code>kubectl exec -it &lt;pod&gt; -- sh</code></td></tr>
    <tr><td><code>Ctrl-d</code></td><td>Delete the highlighted resource (asks confirmation; disabled under <code>--readonly</code>).</td><td><code>kubectl delete &lt;kind&gt; &lt;name&gt;</code></td></tr>
    <tr><td><code>?</code> / <code>Esc</code> / <code>:q</code></td><td>Show shortcut help / go back one screen / quit <code>k9s</code>.</td><td>—</td></tr>
  </tbody>
</table>

<h4>How <code>kubeconfig</code> works — and why you should guard your active context</h4>
<p>Both <code>kubectl</code> and <code>k9s</code> read the same configuration file (by default <code>~/.kube/config</code>, or whatever path is in the <code>KUBECONFIG</code> environment variable). Inside, a <code>kubeconfig</code> links three lists together:</p>
<ul>
  <li><strong><code>clusters</code>:</strong> where the cluster's API server lives (URL + certificate authority).</li>
  <li><strong><code>users</code>:</strong> who you are (client certificate, bearer token, or cloud auth command).</li>
  <li><strong><code>contexts</code>:</strong> a named tuple binding <code>(cluster + user + default namespace)</code>, plus one top-level pointer called <strong><code>current-context</code></strong> telling every command which cluster to hit.</li>
</ul>
<p>Look at <code>chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml</code> (a mock file with redacted dummy credentials) and run <code>03-kubeconfig-context-guard.mjs</code> to see what happens when you forget to check <code>current-context</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml</span>
<span class="tok-comment"># Sample kubeconfig (dummy redacted credentials) illustrating clusters / users / contexts</span>
apiVersion: v1
kind: Config
current-context: prod-eks-company
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443
  - name: prod-eks-company
    cluster:
      server: https://k8s-api.prod.example.internal
users:
  - name: kind-labflow
    user:
      client-certificate-data: REDACTED_LOCAL_CERT
  - name: cuong-intern-readonly
    user:
      token: REDACTED_SHORT_LIVED_TOKEN
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow
  - name: prod-eks-company
    context:
      cluster: prod-eks-company
      user: cuong-intern-readonly
      namespace: production</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/03-kubeconfig-context-guard.mjs</span>
<span class="tok-comment">// Node simulation reading sample-kubeconfig.yaml to inspect clusters / users / contexts and catch wrong-cluster commands</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync('chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/');
console.log('Bỏ qua: xác thực TLS/token thật với kube-apiserver.&#92;n');

console.log(&#96;Số cluster: &#36;{cfg.clusters.length} | Số user: &#36;{cfg.users.length} | Số context: &#36;{cfg.contexts.length}&#96;);
console.log(&#96;current-context đang trỏ tới: &#36;{cfg['current-context']}&#92;n&#96;);

function inspectCommand(contextName, command) {
  const ctxEntry = cfg.contexts.find((c) =&gt; c.name === contextName);
  if (!ctxEntry) {
    console.log(&#96;[LỖI] Không tìm thấy context "&#36;{contextName}"&#96;);
    return;
  }
  const clusterEntry = cfg.clusters.find((c) =&gt; c.name === ctxEntry.context.cluster);
  const isLocalKind = contextName.startsWith('kind-') &amp;&amp; clusterEntry.cluster.server.startsWith('https://127.0.0.1');
  const isDestructive = /&#92;b(delete|apply|scale)&#92;b/.test(command);

  console.log(&#96;Lệnh: &#36;{command}&#96;);
  console.log(&#96;  Context: &#36;{contextName} -&gt; Cluster: &#36;{clusterEntry.name} (&#36;{clusterEntry.cluster.server}) | User: &#36;{ctxEntry.context.user} | NS: &#36;{ctxEntry.context.namespace}&#96;);
  if (!isLocalKind &amp;&amp; isDestructive) {
    console.log('  =&gt; CHẶN CẢNH BÁO: Bạn đang trỏ vào cụm KHÔNG PHẢI local kind! Hãy đổi context hoặc dùng tệp KUBECONFIG riêng.');
  } else {
    console.log('  =&gt; AN TOÀN CHO LAB: Đang trỏ đúng cụm local kind (127.0.0.1).');
  }
  console.log('');
}

inspectCommand(cfg['current-context'], 'kubectl delete deployment labflow-api');
inspectCommand('kind-labflow', 'kubectl delete deployment labflow-api');</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/03-kubeconfig-context-guard.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/
Bỏ qua: xác thực TLS/token thật với kube-apiserver.

Số cluster: 2 | Số user: 2 | Số context: 2
current-context đang trỏ tới: prod-eks-company

Lệnh: kubectl delete deployment labflow-api
  Context: prod-eks-company -&gt; Cluster: prod-eks-company (https://k8s-api.prod.example.internal) | User: cuong-intern-readonly | NS: production
  =&gt; CHẶN CẢNH BÁO: Bạn đang trỏ vào cụm KHÔNG PHẢI local kind! Hãy đổi context hoặc dùng tệp KUBECONFIG riêng.

Lệnh: kubectl delete deployment labflow-api
  Context: kind-labflow -&gt; Cluster: kind-labflow (https://127.0.0.1:6443) | User: kind-labflow | NS: labflow
  =&gt; AN TOÀN CHO LAB: Đang trỏ đúng cụm local kind (127.0.0.1).</div>

<p>You will master daily <code>kubectl</code> commands and context switching in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Lesson 1.2</a>, and if you already read <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Logs A–Z — Lesson 13.2</a>, remember that <code>k9s</code> gives you a faster visual wrapper around those exact <code>logs</code>, <code>describe</code>, and <code>events</code> commands.</p>

<h3>7. "What if…?", classic traps, the attacker's angle, and comparing with cuongthai.com</h3>

<h4>What if…?</h4>
<ul>
  <li><strong>What if you reboot your laptop or restart Docker Desktop — is your <code>kind</code> cluster lost?</strong> Your <code>kind</code> containers stop when Docker stops, and restarting Docker can start them back up, though node restarts occasionally leave system Pods slow to recover. Never treat a local <code>kind</code> cluster as a pet holding precious data: keep every YAML file in Git so <code>kind delete cluster</code> + <code>kind create cluster</code> + <code>kubectl apply</code> rebuilds your lab cleanly in just a few minutes (faster once the <code>kindest/node</code> image is already cached locally).</li>
  <li><strong>What if your laptop only has 8 GB of RAM and you create a 5-node cluster?</strong> Every container node runs its own <code>systemd</code>, <code>kubelet</code>, <code>kube-proxy</code>, and CNI agent. On an 8–16 GB laptop, <strong>1 control plane + 2 workers</strong> is the sweet spot to experience multi-node scheduling without choking Docker Desktop; if your machine still struggles, you can fall back to 1 control plane + 1 worker while studying and delete the cluster when you are not actively practicing.</li>
  <li><strong>What if you created the cluster with plain <code>kind create cluster</code> (no config file)?</strong> You can still do all of Chapters 1 and 2 using <code>kubectl port-forward</code>, but you will only have a single node and no <code>extraPortMappings</code> for Chapter 3's Ingress/Gateway labs — meaning you will delete and recreate the cluster with <code>labflow-kind-cluster.yaml</code> later.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Trap — "I ran <code>docker build</code> and see my image in <code>docker images</code>, why does Kubernetes say <code>ImagePullBackOff</code>?"</strong> Because each <code>kind</code> node runs its own private <code>containerd</code> inside a Docker container and does <strong>not</strong> share your laptop's Docker image cache. Even worse, if you tag your local image <code>:latest</code>, Kubernetes defaults <code>imagePullPolicy</code> to <code>Always</code> and tries to pull from an external registry even after you run <code>kind load docker-image</code>. Fix both together: always tag local builds with a version (e.g., <code>labflow-api:0.1.0</code>) and run <code>kind load docker-image labflow-api:0.1.0 --name labflow</code> before applying.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Running a "local" delete command while <code>current-context</code> still points to staging or production.</strong> This is the Kubernetes twin of a real incident on <strong>cuongthai.com on 10/10/2026</strong>: running local dev/test code with real production Cloudflare R2 credentials left 98 test junk files on the production bucket and sent real report emails to fake addresses. In Kubernetes, leaving a staging/prod context merged inside <code>~/.kube/config</code> invites the exact same mistake. Habit to build today: check <code>kubectl config current-context</code> before any destructive command, always open remote clusters with <code>k9s --readonly</code>, and if you want strict file isolation, create a dedicated kubeconfig file first — export it with <code>kind export kubeconfig --name labflow --kubeconfig ./labflow.kubeconfig</code> (or pass <code>--kubeconfig ./labflow.kubeconfig</code> right when running <code>kind create cluster</code>) — then pass <code>--kubeconfig ./labflow.kubeconfig</code> on subsequent <code>kubectl</code>/<code>k9s</code> commands. Warning: <code>./labflow.kubeconfig</code> contains full cluster-admin credentials, so never commit it to Git (add <code>*.kubeconfig</code> to <code>.gitignore</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap (Attacker's angle) — Binding <code>extraPortMappings</code> or <code>apiServerAddress</code> to <code>0.0.0.0</code> on campus Wi-Fi, or leaking <code>~/.kube/config</code>.</strong> If you omit <code>listenAddress: "127.0.0.1"</code>, Docker may bind mapped ports on all network interfaces (<code>0.0.0.0</code>), exposing your test services or API port to everyone on a café or university LAN. And remember: <code>~/.kube/config</code> contains client certificates or tokens — for a local <code>kind</code> cluster it holds full <code>cluster-admin</code> power. Separately, keep the API server off untrusted networks and patched: <strong><code>CVE-2018-1002105</code></strong> (Kubernetes issue <code>#71411</code>, 12/2018) was a flaw in the API server's connection-upgrade handling that allowed privilege escalation; an exposed, unpatched <code>kube-apiserver</code> is far easier to exploit. Never commit any <code>kubeconfig</code> file to Git (add <code>*.kubeconfig</code> to <code>.gitignore</code>), keep local binds pinned to <code>127.0.0.1</code>, and lock down cluster permissions with RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1</a>).</p></div>

<div class="note-ct"><p><strong>Comparing with cuongthai.com — and when you do NOT need this in production:</strong> Right now <strong>cuongthai.com</strong> runs Next.js + Express + PostgreSQL + Redis via Docker Compose behind Nginx and Cloudflare on a single 6 GB RAM VPS, while Docker images are built on a 12-core / 31 GB home machine and pushed to a registry. Where does <code>kind</code> fit? It belongs strictly on your <strong>home machine or laptop</strong> as a zero-cost 3-node practice lab — for learning Kubernetes before OJT/interviews or rehearsing manifests before ever touching cloud infrastructure. You should <strong>never</strong> install <code>kind</code> on your 6 GB VPS to "replace Docker Compose in production": running Kubernetes-in-Docker on one VPS gives you zero multi-machine redundancy, burns extra RAM on nested containerd/etcd/control-plane layers, and adds maintenance risk without solving any problem your single VPS actually has. (For full hosting trade-offs, see <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy to VPS — Lesson 14.3</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Lesson 0.9</a>.)</p></div>

<h3>8. 🏢 How companies do this</h3>
<ul>
  <li><strong>Ephemeral <code>kind</code> clusters inside CI pipelines:</strong> engineering teams commonly spin up a fresh <code>kind</code> cluster inside <a href="/courses/github-actions">GitHub Actions</a> on every Pull Request, load the newly built container image with <code>kind load docker-image</code>, deploy the Helm chart or Kustomize overlay, run smoke/integration tests, and destroy the cluster at the end of the job — catching broken manifests before they ever reach staging (covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">Lesson 7.3</a>).</li>
  <li><strong>Pinning the <code>kind</code> node image version to match production:</strong> because Kubernetes minor versions are only supported for about one year and APIs change across releases, platform teams specify an exact <code>kindest/node</code> image version in their repo's <code>kind</code> config so every developer tests against the same Kubernetes minor version running in staging/production.</li>
  <li><strong>Strict separation of local vs. production access:</strong> developers get full admin freedom on their local <code>kind</code> cluster, read-only RBAC (and <code>k9s --readonly</code>) on production, and <strong>zero</strong> manual <code>kubectl apply</code> to production — real deployments go through reviewed Git commits and CI/GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Lesson 7.2</a>). You will also explore cluster hardening deeper in <a href="/courses/cloud-container-security">Cloud, Container &amp; Kubernetes Security</a> and automated cloud provisioning in <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>.</li>
  <li><strong>Cost &amp; cleanup discipline:</strong> running a cloud staging cluster for every intern costs real money every hour (control plane + nodes + load balancers, analyzed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Lesson 10.2</a>); giving developers a standardized <code>kind</code> Makefile/script shifts fast iteration onto laptops at zero cloud cost.</li>
</ul>

<h3>9. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>(Intern / Fresher) How does <code>kind</code> work under the hood, and why does a locally built Docker image often fail with <code>ImagePullBackOff</code> on <code>kind</code>?</strong>
    <p><em>Sample answer:</em> <code>kind</code> runs each Kubernetes node as a Docker container containing its own <code>systemd</code>, <code>containerd</code>, and <code>kubelet</code>. Because that inner <code>containerd</code> does not share the host's Docker image cache, Kubernetes cannot find an image built locally unless you copy it in with <code>kind load docker-image</code> — and you must also avoid the <code>:latest</code> tag because <code>:latest</code> defaults to <code>imagePullPolicy: Always</code>, forcing a remote registry pull.</p>
    <p><em>Follow-up "Why?":</em> "What if I set <code>imagePullPolicy: Never</code> instead of pinning a tag?" — It works for strictly offline local tests, but if you forget to remove <code>Never</code> before committing the manifest to Git, staging and production deployments will break because cloud nodes actually need to pull from a registry. Pinning a real tag + <code>IfNotPresent</code> is cleaner and matches production.</p>
    <p><em>Common mistake:</em> claiming <code>kind</code> uses your host Docker daemon directly to run Pods (since Kubernetes 1.24 removed <code>dockershim</code>, <code>kind</code> nodes use <code>containerd</code> inside each node container).</p>
  </li>
  <li><strong>(Junior · 1 year) What are the three core sections inside a <code>kubeconfig</code> file, and how do you avoid accidentally deleting resources in production when working with multiple clusters?</strong>
    <p><em>Sample answer:</em> <code>clusters</code> (API server endpoints + CA), <code>users</code> (credentials), and <code>contexts</code> (combining one cluster, one user, and a default namespace), plus <code>current-context</code>. To prevent accidents: isolate files via separate <code>KUBECONFIG</code> paths, display the active context in the shell prompt, check <code>kubectl config current-context</code> before destructive commands, run <code>k9s --readonly</code> on remote clusters, and rely on least-privilege RBAC so a dev laptop cannot delete production resources anyway.</p>
    <p><em>Follow-up "Why?":</em> "Why isn't just remembering to run <code>kubectl config use-context</code> enough?" — Human memory fails during an incident at 2 AM; technical guardrails (read-only RBAC, separate kubeconfig files, GitOps-only prod writes) stay reliable when people are tired.</p>
    <p><em>Common mistake:</em> confusing a Kubernetes <code>namespace</code> (a logical partition inside one cluster) with a <code>context</code> (which selects the cluster and user identity).</p>
  </li>
  <li><strong>(Mid · 1–2 years) When would you choose <code>kind</code> over <code>minikube</code> or <code>k3d</code> for a team's local dev environment and CI pipeline?</strong>
    <p><em>Sample answer:</em> Choose <code>kind</code> when you want upstream Kubernetes fidelity, easy multi-node topologies declared in a single YAML file, and fast spin-up/teardown inside CI runners that already have Docker. Choose <code>k3d</code> when RAM is tight or production runs <code>k3s</code>; choose <code>minikube</code> when you specifically want its built-in addon profiles or VM isolation.</p>
    <p><em>Follow-up "Why?":</em> "What cannot be tested faithfully on <code>kind</code>?" — Cloud-provider-specific features like AWS IAM Roles for Service Accounts (IRSA), real cloud LoadBalancer provisioning, multi-AZ persistent disk failover, and real cross-host network latency.</p>
    <p><em>Common mistake:</em> assuming "if it passes on <code>kind</code>, it is guaranteed to work identically on EKS/GKE" without testing cloud storage classes, IAM, and LoadBalancer annotations in a real cloud staging cluster.</p>
  </li>
  <li><strong>(Senior · 3+ years) A developer proposes running a 3-node <code>kind</code> cluster on a single beefy VPS in production to get "Kubernetes high availability" for free. What is wrong with that architecture?</strong>
    <p><em>Sample answer:</em> It gives zero real high availability because all three node containers share one host OS, one kernel, one disk, one power supply, and one network interface (a single point of failure). Worse, it adds container-in-container overhead, non-production certificate/networking management, and fragile host reboot recovery. On one VPS, Docker Compose is simpler and more reliable; when real multi-node HA is needed, run Kubernetes across separate failure domains (or managed EKS/GKE/AKS).</p>
    <p><em>Follow-up "Why?":</em> "What happens if that single VPS fills its disk?" — Docker, <code>etcd</code>, and all three node containers fail simultaneously, taking down both control plane and workloads because the single <code>etcd</code> instance lives on that very disk, with no replica on another machine to take over (the two worker nodes do not participate in an <code>etcd</code> quorum).</p>
    <p><em>Common mistake:</em> focusing only on CPU/RAM overhead and forgetting the core distributed-systems flaw — all "nodes" live in the exact same failure domain.</p>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
<p><strong>Scenario:</strong> You are preparing your laptop for the rest of the Kubernetes course and for building the <strong>LabFlow</strong> capstone. Complete both the local Node validation and your real <code>kind</code> cluster cycle:</p>
<ol>
  <li>Save <code>chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>, <code>sample-kubeconfig.yaml</code>, and the three scripts (<code>01-verify-kind-config-and-gen.mjs</code>, <code>02-desired-vs-actual-sim.mjs</code>, <code>03-kubeconfig-context-guard.mjs</code>). Run <code>01-verify-kind-config-and-gen.mjs</code> to generate <code>labflow-first-app.yaml</code>, then run <code>02-desired-vs-actual-sim.mjs</code> and <code>03-kubeconfig-context-guard.mjs</code>.</li>
  <li>Experiment with the YAML files: temporarily change one <code>listenAddress</code> in <code>labflow-kind-cluster.yaml</code> to <code>"0.0.0.0"</code> and re-run <code>01-verify-kind-config-and-gen.mjs</code> to see the security warning trigger (then revert it back to <code>"127.0.0.1"</code>). Next, change <code>current-context</code> in <code>sample-kubeconfig.yaml</code> to <code>kind-labflow</code> and re-run <code>03-kubeconfig-context-guard.mjs</code> to watch the guard allow the command.</li>
  <li>On your own laptop with Docker running, install <code>kind</code>, <code>kubectl</code>, and <code>k9s</code>, then create the 3-node cluster with <code>kind create cluster --config chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>. Verify all 3 nodes are <code>Ready</code> with <code>kubectl get nodes -o wide</code>.</li>
  <li>Apply <code>chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code>, open <code>k9s --context kind-labflow -n labflow</code>, inspect one Pod with <code>d</code>, view its YAML with <code>y</code>, and test <code>kubectl -n labflow port-forward deploy/labflow-api 18081:80</code> in another terminal.</li>
  <li>Clean up by deleting the app (<code>kubectl delete -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code>). Keep the <code>labflow</code> cluster ready for <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Lesson 0.2</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Lab 0.3</a> — or practice a full teardown and recreate with <code>kind delete cluster --name labflow</code>.</li>
</ol>
<p><strong>Done when:</strong> all three Node scripts run with exit code 0 and reflect your YAML edits; your real <code>kind</code> cluster shows 3 <code>Ready</code> nodes (1 control-plane + 2 workers); both <code>labflow-api</code> Pods reach <code>1/1 Running</code> on worker nodes; <code>http://127.0.0.1:18081</code> returns HTTP <code>200 OK</code> during <code>port-forward</code>; and you have inspected a Pod live inside <code>k9s</code>.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kind (Kubernetes IN Docker)</span><span class="v">A tool that runs multi-node Kubernetes clusters locally by packaging each node inside a Docker container.</span></div>
  <div class="kv"><span class="k">kubectl</span><span class="v">The official command-line client for talking to a Kubernetes cluster's API server and generating/applying YAML manifests.</span></div>
  <div class="kv"><span class="k">k9s</span><span class="v">A keyboard-driven terminal UI for inspecting Pods, Nodes, logs, events, and YAML across Kubernetes clusters in real time.</span></div>
  <div class="kv"><span class="k">kubeconfig</span><span class="v">The YAML configuration file (default <code>~/.kube/config</code>) storing cluster addresses, user credentials, and contexts.</span></div>
  <div class="kv"><span class="k">context</span><span class="v">A named bundle inside <code>kubeconfig</code> pairing one cluster, one user identity, and one default namespace.</span></div>
  <div class="kv"><span class="k">extraPortMappings</span><span class="v">A <code>kind</code> node setting that publishes specific container ports to your laptop (pin <code>listenAddress: "127.0.0.1"</code> for safety).</span></div>
  <div class="kv"><span class="k">kind load docker-image</span><span class="v">Command that copies a locally built Docker image into the inner <code>containerd</code> store of your <code>kind</code> nodes without pushing to a remote registry.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li><code>kind</code> lets you run a genuine 3-node Kubernetes cluster (1 control plane + 2 workers) on your laptop inside Docker containers at zero cloud cost, and delete it cleanly in one command.</li>
  <li>Every <code>kind</code> node runs its own inner <code>containerd</code>: locally built images must be copied in with <code>kind load docker-image</code> and tagged with a real version (never <code>:latest</code>) so <code>imagePullPolicy</code> stays <code>IfNotPresent</code>.</li>
  <li>Declare <code>extraPortMappings</code> with <code>listenAddress: "127.0.0.1"</code> at cluster creation time so your cluster stays safe on public Wi-Fi and is already wired for Chapter 3's NodePort/Ingress labs.</li>
  <li>Keep <code>kubectl</code> within ±1 minor version of your cluster's <code>kube-apiserver</code> (as of 06/12/2026, supported Kubernetes releases are <code>1.35</code>, <code>1.36</code>, and <code>1.37</code>).</li>
  <li><code>k9s</code> speeds up daily inspection (<code>:pod</code>, <code>d</code>, <code>y</code>, <code>l</code>, <code>/</code>), while <code>--readonly</code>, checking <code>current-context</code>, and separate <code>KUBECONFIG</code> files prevent accidental production deletes.</li>
  <li>Use <code>kind</code> for learning, local development, and CI testing — never deploy <code>kind</code> on a single VPS as a fake "high-availability" production cluster.</li>
</ul>

<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Official Documentation (Kubernetes SIGs)</span><span class="lc-sub">Installation steps for macOS/Windows/Linux, cluster configuration schema (<code>v1alpha4</code>), <code>extraPortMappings</code>, and <code>kind load docker-image</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl — Official Kubernetes Reference</span><span class="lc-sub">Install guides, kubeconfig structure, context management, and full CLI command reference.</span></span>
</a>
<a class="link-card" href="https://k9scli.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">k9s — Kubernetes CLI to Manage Your Clusters in Style</span><span class="lc-sub">Installation, keyboard shortcuts, read-only mode, and skin/theme configuration to visually separate local and production clusters.</span></span>
</a>
<a class="link-card" href="https://k3d.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">k3d — Lightweight k3s in Docker</span><span class="lc-sub">Alternative local multi-node tool if you ever need a lighter footprint or want to match a <code>k3s</code> edge deployment.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Official ±1 minor compatibility rules between <code>kubectl</code>, <code>kube-apiserver</code>, <code>kubelet</code>, and other cluster components.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105 — Kubernetes API Server Privilege Escalation</span><span class="lc-sub">Official Kubernetes security issue detailing a connection-upgrade bug in <code>kube-apiserver</code> that enabled privilege escalation — showing why API server endpoints must stay restricted and patched.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng môi trường thực hành cục bộ</span>
<h2>Cụm Kubernetes nhiều node miễn phí ngay trên laptop: cài kind, kubectl và k9s</h2>
<p class="lead">Bạn không thể giỏi Kubernetes nếu chỉ đọc YAML trên giấy, nhưng cũng không nên trả tiền cloud theo giờ chỉ để tập xoá Pod và thử phá manifest. Trong bài này, bạn sẽ cài <code>kind</code>, <code>kubectl</code> và <code>k9s</code>, dựng một <strong>cụm cục bộ 3 node</strong> (1 nút điều khiển + 2 nút chạy việc) dùng xuyên suốt khoá học và dự án <strong>LabFlow</strong>, nắm cách nạp ảnh Docker tự build vào <code>kind</code> mà không dính <code>ImagePullBackOff</code>, và tạo thói quen khoá ngữ cảnh (<code>context</code>) để không bao giờ gõ nhầm lệnh vào cụm thật.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Bài 15.4: Từ Compose tới Kubernetes — và khi nào bạn KHÔNG cần nó</a>: bảng ánh xạ khái niệm Compose → Kubernetes, bản chạy thử nhanh cụm <code>kind</code> 1 nút với <code>traefik/whoami</code>, và số đo RAM nền của cụm rỗng. Bài này <strong>không</strong> lặp lại vòng dạo nhanh đó; thay vào đó, ta dựng một <strong>cụm <code>kind</code> nhiều node chuẩn bài</strong> (1 control-plane + 2 worker) có mở sẵn cổng cho Ingress, giải phẫu cơ chế hoạt động bên dưới của <code>kind</code>, làm quen <code>k9s</code> cùng lá chắn an toàn <code>kubeconfig</code>, và chốt quy trình thực hành bạn sẽ dùng từ Chương 1 tới Dự án cuối khoá.</p></div>

<h3>1. Vì sao dựng cụm cục bộ bằng kind — mô hình sa bàn huấn luyện ngay trên laptop</h3>
<p>Hãy hình dung <strong><code>kind</code> (viết tắt của Kubernetes IN Docker — chạy Kubernetes bên trong Docker)</strong> giống như <strong>một sa bàn huấn luyện bay hoặc một gian bếp thử nghiệm dựng gọn trong ba thùng container</strong>. Thay vì phải thuê ba máy chủ thật trên cloud, cấu hình tường lửa và nhìn hoá đơn chạy từng giờ chỉ để học cách xếp Pod, <code>kind</code> đóng gói mỗi máy chủ (node — nút) của Kubernetes thành một container Docker bình thường ngay trên laptop của bạn. Bạn dựng được cụm 3 nút thường chỉ trong vài phút (lần đầu lâu hơn vì phải tải ảnh nút <code>kindest/node</code>), tha hồ thử nghiệm, cố tình phá mạng hay xoá Pod, rồi xoá sạch toàn bộ cụm chỉ bằng một lệnh — laptop sạch bong như chưa từng cài gì.</p>
<p>Trước khi cài công cụ, hãy đặt bốn cách dựng cụm cục bộ (local cluster) phổ biến cạnh nhau để hiểu <em>vì sao</em> khoá này chuẩn hoá theo <code>kind</code>:</p>

<table>
  <thead>
    <tr><th>Công cụ cục bộ</th><th>Cách chạy các nút bên dưới</th><th>Hỗ trợ nhiều nút (multi-node)</th><th>Hợp với tình huống nào</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>kind</code></strong> (Kubernetes IN Docker)</td><td>Mỗi nút Kubernetes là một container Docker chạy <code>systemd</code> + <code>containerd</code> + <code>kubelet</code>.</td><td>Sẵn có — khai báo 1 nút điều khiển + 2 nút chạy việc trong một tệp YAML ngắn.</td><td>Học lập lịch nhiều nút như thật, kiểm thử manifest, và dựng cụm dùng-rồi-xoá ngay trong CI (GitHub Actions).</td></tr>
    <tr><td><strong><code>k3d</code></strong> (k3s trong Docker)</td><td>Bọc bản phân phối gọn nhẹ <code>k3s</code> trong container Docker.</td><td>Sẵn có nhiều nút.</td><td>Laptop ít RAM hoặc đội đang chạy <code>k3s</code> ở biên (edge); đi kèm một số mặc định riêng của k3s (như Traefik/SQLite) hơi khác bản Kubernetes gốc.</td></tr>
    <tr><td><strong><code>minikube</code></strong></td><td>Chạy trên máy ảo (VM) hoặc container Docker, mặc định thiên về 1 nút (nhiều nút là tuỳ chọn mở rộng).</td><td>Có hỗ trợ, nặng thao tác hơn.</td><td>Khi cần bật nhanh các gói phụ trợ cài sẵn (addon dashboard, metrics) trong hộp cát 1 nút.</td></tr>
    <tr><td><strong>Docker Desktop Kubernetes</strong></td><td>Cụm 1 nút tích hợp sẵn trong ứng dụng Docker Desktop.</td><td>Chỉ 1 nút duy nhất.</td><td>Thử nhanh không cần cấu hình, nhưng không thấy được Pod rải sang nhiều worker node hay tập rút tải khỏi một nút hỏng.</td></tr>
  </tbody>
</table>

<p>Điểm đắt giá nhất của <code>kind</code>: nó vốn được chính nhóm phát triển kiểm thử của Kubernetes (SIG Testing) tạo ra để kiểm thử mã nguồn Kubernetes gốc, nên hành vi của nó sát với bản Kubernetes chuẩn mà ít lớp "ma thuật" che khuất. Mọi bản khai báo (manifest) YAML bạn viết và kiểm trên <code>kind</code> ở khoá này sẽ mang sang chạy mượt trên cụm managed cloud như EKS, GKE hay AKS (sẽ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1</a>).</p>

<h3>2. Bạn đang ở đâu trong cụm — bốn tầng bên trong cụm kind nhiều node</h3>
<p>Khi bạn gõ lệnh <code>kubectl</code> vào cụm <code>kind</code>, yêu cầu đi xuyên qua <strong>bốn tầng xếp chồng</strong> trước khi chạm tới container ứng dụng. Nắm chắc bức tranh bốn tầng này ngay hôm nay sẽ giúp bạn tránh phần lớn rắc rối của người mới (đặc biệt là lỗi mở cổng và lỗi không thấy ảnh tự build):</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Laptop của bạn (Terminal &amp; Trình duyệt)</span><span class="lz-v">Bạn gõ <code>kubectl</code> (công cụ dòng lệnh điều khiển Kubernetes) hoặc mở <code>k9s</code> (giao diện điều khiển cụm trong terminal). Cả hai đều đọc tệp <strong><code>kubeconfig</code></strong> (tệp thông tin kết nối cụm) để biết địa chỉ API server (<code>https://127.0.0.1:&lt;cổng&gt;</code>) và chứng chỉ đăng nhập của bạn. Trình duyệt gọi vào <code>127.0.0.1:8080</code> hoặc <code>18080</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Docker Engine &amp; Mạng cầu nối <code>kind</code></span><span class="lz-v">Docker chạy ba container Linux nối chung vào một mạng cầu nối (bridge network) tên <code>kind</code>: <code>labflow-control-plane</code>, <code>labflow-worker</code> và <code>labflow-worker2</code>. Chỉ các cổng bạn khai báo trong <code>extraPortMappings</code> (ánh xạ cổng bổ sung) cộng thêm cổng API server mới được mở ra <code>127.0.0.1</code> trên laptop.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Ba container đóng vai nút Kubernetes</span><span class="lz-v">Bên trong mỗi container Docker là một máy Linux giả lập hoàn chỉnh chạy <code>systemd</code>, một bộ chạy container riêng (<strong><code>containerd</code></strong>), tiến trình quản lý nút <code>kubelet</code> và bộ định tuyến <code>kube-proxy</code>. Riêng container <code>control-plane</code> (mặt phẳng điều khiển) chạy thêm bộ não cụm (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>).</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Các Pod ứng dụng của bạn</span><span class="lz-v">Các Pod <code>labflow-api</code> chạy bên trong <code>containerd</code> của hai nút worker — đúng nghĩa <em>container nằm trong container</em>. Vì mỗi nút worker giữ một kho cache ảnh <code>containerd</code> độc lập, nó <strong>không hề thấy</strong> ảnh bạn vừa <code>docker build</code> trên máy host cho tới khi bạn chép vào bằng lệnh <code>kind load docker-image</code>.</span></div>
</div>

<p>Chú ý hai quyết định thiết kế rất thực tế trong cụm lab của khoá:</p>
<ul>
  <li><strong>Vì sao dựng 1 control-plane + 2 worker thay vì chỉ 1 nút?</strong> Ở cụm nhiều nút, nút điều khiển mặc định mang một <strong>taint</strong> (dấu đẩy lùi) là <code>node-role.kubernetes.io/control-plane:NoSchedule</code> để không cho Pod ứng dụng bình thường chen lên máy quản lý. Khi có hai nút chạy việc (<code>worker</code>), bạn sẽ tận mắt nhìn thấy bộ lập lịch rải Pod sang <code>labflow-worker</code> và <code>labflow-worker2</code>, và ở các chương sau sẽ tập rút tải khỏi một nút trong khi nút kia vẫn phục vụ khách. Chi tiết từng tiến trình trong bộ não và nút (<code>etcd</code>, <code>kube-scheduler</code>, <code>kubelet</code>) sẽ được mổ xẻ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2 — Kiến trúc cụm trong một hình</a>.</li>
  <li><strong>Vì sao khai báo <code>extraPortMappings</code> ngay từ ngày đầu?</strong> Docker không cho gắn thêm cổng mở ra máy chủ (host port) vào một container đang chạy sẵn. Việc nối sẵn <code>8080 → 80</code>, <code>8443 → 443</code> và <code>18080 → 30080</code> gắn chặt vào <code>127.0.0.1</code> giúp cụm của bạn sẵn sàng ngay cho bài Service kiểu NodePort (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>) lẫn Ingress và Gateway API (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-3-ingress">Bài 3.3</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">Bài 3.4</a>) mà không phải xoá cụm tạo lại. Ta chọn <code>8080</code>/<code>8443</code> thay vì <code>80</code>/<code>443</code> để khỏi vướng quyền quản trị (root) hay đụng cổng nếu laptop đang chạy nginx cục bộ.</li>
</ul>

<h3>3. Cài đặt kind, kubectl và k9s (macOS, Windows, Linux)</h3>
<p><strong>Điều kiện bắt buộc trước khi cài:</strong> máy bạn đã cài và bật sẵn Docker (Docker Desktop trên macOS/Windows, hoặc Docker Engine trên Linux — nếu cần ôn lại, xem <a href="/courses/docker">khoá Docker</a>). Hãy gõ thử <code>docker ps</code> để chắc chắn Docker đang chạy ổn định.</p>

<h4>Cách A — macOS (dùng Homebrew, khuyên dùng cho cả Apple Silicon và Intel)</h4>
<pre><code class="language-bash"><span class="tok-comment"># Cài cả ba công cụ dòng lệnh trong một lệnh duy nhất</span>
brew install kind kubectl k9s

<span class="tok-comment"># Kiểm tra cả ba đã nằm trong PATH và chạy được</span>
kind version
kubectl version --client
k9s version --short</code></pre>

<h4>Cách B — Windows (PowerShell + winget, chạy cùng Docker Desktop chế độ WSL2)</h4>
<pre><code class="language-bash"><span class="tok-comment"># Gõ trong PowerShell (đảm bảo Docker Desktop đang bật nền WSL2)</span>
winget install Kubernetes.kind
winget install Kubernetes.kubectl
winget install Derailed.k9s

<span class="tok-comment"># Mở lại cửa sổ terminal mới, rồi kiểm tra phiên bản</span>
kind version
kubectl version --client
k9s version --short</code></pre>
<p><strong>Lưu ý Windows + WSL2:</strong> hãy cài công cụ, tạo cụm và chạy <code>kubectl</code>/<code>k9s</code> trong <strong>cùng một môi trường</strong> (hoặc toàn bộ trong PowerShell, hoặc toàn bộ trong Ubuntu trên WSL2 theo Cách C bên dưới), vì PowerShell (<code>%USERPROFILE%&#92;.kube&#92;config</code>) và WSL2 (<code>~/.kube/config</code>) dùng hai tệp <code>~/.kube/config</code> khác nhau.</p>

<h4>Cách C — Linux &amp; Ubuntu trên WSL2 (tải tệp thực thi chính thức)</h4>
<p>Làm theo các trang cài đặt chính thức của <a href="https://kubernetes.io/docs/tasks/tools/install-kubectl-linux/" target="_blank" rel="noopener">kubectl cho Linux</a>, <a href="https://kind.sigs.k8s.io/docs/user/quick-start/#installation" target="_blank" rel="noopener">kind Quick Start</a> (<a href="https://github.com/kubernetes-sigs/kind/releases" target="_blank" rel="noopener">trang phát hành kind</a>) và <a href="https://k9scli.io/topics/install/" target="_blank" rel="noopener">hướng dẫn cài k9s</a> (<a href="https://github.com/derailed/k9s/releases" target="_blank" rel="noopener">trang phát hành k9s</a>). Đoạn lệnh dưới đây tự lấy bản <code>kubectl</code> ổn định mới nhất qua <code>stable.txt</code> (không cần ghim cứng phiên bản) và chỉ rõ cách cài binary cho <code>kind</code>, <code>k9s</code>:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. kubectl — tải bản ổn định mới nhất qua stable.txt (đổi amd64 thành arm64 nếu dùng Linux ARM)</span>
ARCH=amd64
KUBECTL_VER=$(curl -L -s https://dl.k8s.io/release/stable.txt)
curl -LO "https://dl.k8s.io/release/&#36;{KUBECTL_VER}/bin/linux/&#36;{ARCH}/kubectl"
curl -LO "https://dl.k8s.io/release/&#36;{KUBECTL_VER}/bin/linux/&#36;{ARCH}/kubectl.sha256"
echo "$(cat kubectl.sha256)  kubectl" | sha256sum --check
sudo install -o root -g root -m 0755 kubectl /usr/local/bin/kubectl
rm -f kubectl kubectl.sha256

<span class="tok-comment"># 2. kind — xem tag phát hành mới nhất tại https://kind.sigs.k8s.io/docs/user/quick-start/#installation</span>
<span class="tok-comment">#    (hoặc https://github.com/kubernetes-sigs/kind/releases) rồi thay vX.Y.Z bằng tag thật trước khi chạy</span>
KIND_VER="vX.Y.Z"  <span class="tok-comment"># thay bằng tag thật trước khi chạy</span>
[ "$(uname -m)" = x86_64 ] &amp;&amp; curl -fLo ./kind "https://kind.sigs.k8s.io/dl/&#36;{KIND_VER}/kind-linux-amd64"
[ "$(uname -m)" = aarch64 ] &amp;&amp; curl -fLo ./kind "https://kind.sigs.k8s.io/dl/&#36;{KIND_VER}/kind-linux-arm64"
[ -s ./kind ] &amp;&amp; chmod +x ./kind &amp;&amp; sudo mv ./kind /usr/local/bin/kind

<span class="tok-comment"># 3. k9s — cài theo https://k9scli.io/topics/install/ (vd Linuxbrew: brew install derailed/k9s/k9s)</span>
<span class="tok-comment">#    hoặc tải gói .deb / tệp nén .tar.gz tại https://github.com/derailed/k9s/releases rồi giải nén:</span>
<span class="tok-comment"># tar -xzf k9s_Linux_amd64.tar.gz k9s &amp;&amp; sudo install -m 0755 k9s /usr/local/bin/k9s</span>

<span class="tok-comment"># Kiểm tra cả ba công cụ</span>
kind version
kubectl version --client
k9s version --short</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kind version</code> in phiên bản <code>kind</code> cùng hệ điều hành/CPU; <code>kubectl version --client</code> in dòng <code>Client Version: v1.XX.Y</code> và <code>Kustomize Version</code> mà không báo lỗi kết nối mạng; <code>k9s version --short</code> in dòng phiên bản <code>k9s</code>. <strong>Đạt khi:</strong> cả ba lệnh thoát với mã 0 và <code>docker ps</code> trả kết quả bình thường (không báo lỗi chưa bật Docker daemon).</p></div>

<p><strong>Để ý quy tắc lệch phiên bản (version skew):</strong> theo <a href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">chính sách lệch phiên bản chính thức</a> của Kubernetes, <code>kubectl</code> chỉ được hỗ trợ trong phạm vi <strong>±1 bản phụ (minor version)</strong> so với <code>kube-apiserver</code> của cụm. Tính tới ngày 06/12/2026, Kubernetes duy trì ba bản minor mới nhất là <strong>1.37</strong> (mới nhất <code>1.37.3</code>, hết hỗ trợ 28/10/2027), <strong>1.36</strong> (hết hỗ trợ 28/06/2027) và <strong>1.35</strong> (hết hỗ trợ 28/02/2027) — mỗi bản minor chỉ được vá bảo mật khoảng một năm. Trong output thật phía dưới, bạn sẽ thấy máy soạn đang có <code>kubectl v1.34.1</code> — đây là bản đã <strong>hết hỗ trợ</strong>: vẫn sinh được YAML cục bộ, nhưng nếu cắm vào cụm thật bản <code>1.37</code> thì đã vượt ngưỡng ±1 minor và sẽ bị cảnh báo. Khi cài mới trên laptop của bạn, hãy giữ phiên bản <code>kubectl</code> lệch không quá 1 bản minor so với phiên bản nút <code>kind</code>.</p>

<h3>4. Chạy thử từng bước — kiểm chứng cấu hình cụm và nhìn tận mắt trạng thái mong muốn trên máy</h3>
<div class="callout warn"><p><strong>Chuẩn bị trước khi chạy các script Node bên dưới:</strong> tạo thư mục <code>chay/k8s-0-1-cum-cuc-bo/</code> trong thư mục gốc dự án của bạn và lưu từng tệp YAML, <code>.mjs</code> đúng tên đường dẫn. Đứng ở <strong>thư mục gốc dự án</strong> để chạy bằng Node.js 22+ và đã cài <code>js-yaml</code> bản 4 (<code>npm install js-yaml@4</code>). Mọi khối output đen phía dưới đều đo chạy thật trên máy soạn (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code>, <code>js-yaml 4.2.0</code>, không có cụm chạy nền) — phiên bản <code>kubectl</code> trên máy bạn sẽ khác.</p></div>

<h4>Bước 1 — Tạo tệp cấu hình cụm 3 node dùng xuyên suốt khoá (<code>labflow-kind-cluster.yaml</code>)</h4>
<p>Lưu tệp này tại <code>chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>. Mỗi dòng đều có lý do rõ ràng:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</span>
<span class="tok-comment"># Cấu hình cụm kind nhiều node (1 control-plane + 2 worker) cho khoá Kubernetes — dự án LabFlow</span>
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "127.0.0.1"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "127.0.0.1"
        protocol: TCP
  - role: worker
  - role: worker</code></pre>

<h4>Bước 2 — Kiểm tra tệp cấu hình bằng <code>js-yaml</code> và sinh manifest đầu tiên bằng <code>kubectl</code> client thật</h4>
<p>Ngay cả khi chưa tạo cụm, cờ <code>--dry-run=client -o yaml</code> của <code>kubectl</code> vẫn giúp bạn sinh ra bản khai báo YAML chuẩn không lỗi thụt lề (ta truyền <code>KUBECONFIG=tmp/kubeconfig-trong</code> để lệnh không chạm tới cấu hình cụm nào). Lưu và chạy tệp <code>chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</span>
<span class="tok-comment">// Chạy thật trên máy soạn: kiểm tệp cấu hình kind bằng js-yaml và sinh manifest đầu tiên bằng kubectl client</span>
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-1-cum-cuc-bo';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

console.log('=== 1. Kiểm tra kubectl client trên máy ===');
const ver = execFileSync('kubectl', ['version', '--client'], { env, encoding: 'utf8' }).trim();
console.log(ver);

console.log('&#92;n=== 2. Đọc và kiểm tra labflow-kind-cluster.yaml bằng js-yaml ===');
const kindCfg = yaml.load(fs.readFileSync(&#96;&#36;{dir}/labflow-kind-cluster.yaml&#96;, 'utf8'));
const cpNodes = kindCfg.nodes.filter((n) =&gt; n.role === 'control-plane');
const workerNodes = kindCfg.nodes.filter((n) =&gt; n.role === 'worker');
console.log(&#96;apiVersion: &#36;{kindCfg.apiVersion} | kind: &#36;{kindCfg.kind} | cluster name: &#36;{kindCfg.name}&#96;);
console.log(&#96;apiServerAddress: &#36;{kindCfg.networking?.apiServerAddress ?? '(default)'}&#96;);
console.log(&#96;Nodes: &#36;{cpNodes.length} control-plane + &#36;{workerNodes.length} worker = &#36;{kindCfg.nodes.length} container Docker&#96;);
for (const m of cpNodes[0].extraPortMappings ?? []) {
  const safe = m.listenAddress === '127.0.0.1' ? 'CHỈ localhost (an toàn)' : 'CẢNH BÁO: mở ra ngoài localhost';
  console.log(&#96;  Port mapping: &#36;{m.listenAddress}:&#36;{m.hostPort} -&gt; node:&#36;{m.containerPort}/&#36;{m.protocol} [&#36;{safe}]&#96;);
}

console.log('&#92;n=== 3. Sinh manifest thật bằng kubectl --dry-run=client -o yaml ===');
const nsYaml = execFileSync(
  'kubectl',
  ['create', 'namespace', 'labflow', '--dry-run=client', '-o', 'yaml'],
  { env, encoding: 'utf8' }
).trim();

const deployYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--namespace=labflow',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { env, encoding: 'utf8' }
).trim();

const combined = &#96;# Sinh tự động bởi kubectl client (--dry-run=client -o yaml)&#92;n&#36;{nsYaml}&#92;n---&#92;n&#36;{deployYaml}&#92;n&#96;;
fs.writeFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, combined, 'utf8');
console.log(combined.trim());

console.log('&#92;n=== 4. Đọc lại labflow-first-app.yaml bằng js-yaml để xác nhận cú pháp ===');
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, 'utf8')).filter(Boolean);
for (const doc of docs) {
  const extra = doc.kind === 'Deployment'
    ? &#96; | replicas=&#36;{doc.spec.replicas} | image=&#36;{doc.spec.template.spec.containers[0].image}&#96;
    : '';
  console.log(&#96;OK: &#36;{doc.apiVersion} &#36;{doc.kind}/&#36;{doc.metadata.name}&#36;{extra}&#96;);
}</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/01-verify-kind-config-and-gen.mjs</code></pre>
<div class="out">=== 1. Kiểm tra kubectl client trên máy ===
Client Version: v1.34.1
Kustomize Version: v5.7.1

=== 2. Đọc và kiểm tra labflow-kind-cluster.yaml bằng js-yaml ===
apiVersion: kind.x-k8s.io/v1alpha4 | kind: Cluster | cluster name: labflow
apiServerAddress: 127.0.0.1
Nodes: 1 control-plane + 2 worker = 3 container Docker
  Port mapping: 127.0.0.1:8080 -&gt; node:80/TCP [CHỈ localhost (an toàn)]
  Port mapping: 127.0.0.1:8443 -&gt; node:443/TCP [CHỈ localhost (an toàn)]
  Port mapping: 127.0.0.1:18080 -&gt; node:30080/TCP [CHỈ localhost (an toàn)]

=== 3. Sinh manifest thật bằng kubectl --dry-run=client -o yaml ===
# Sinh tự động bởi kubectl client (--dry-run=client -o yaml)
apiVersion: v1
kind: Namespace
metadata:
  name: labflow
spec: {}
status: {}
---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
  namespace: labflow
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}

=== 4. Đọc lại labflow-first-app.yaml bằng js-yaml để xác nhận cú pháp ===
OK: v1 Namespace/labflow
OK: apps/v1 Deployment/labflow-api | replicas=2 | image=nginx:1.27</div>

<p>Để ý hai thói quen sạch đã cài sẵn ngay trong tệp <code>labflow-first-app.yaml</code>: ta ghim rõ phiên bản ảnh (<code>nginx:1.27</code>, không bao giờ dùng <code>:latest</code>) và đặt ứng dụng vào không gian tên (<code>namespace</code>) riêng tên <code>labflow</code> thay vì đổ lẫn vào <code>default</code>. Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-3-yaml">Bài 1.3</a> bạn sẽ đọc hiểu từng trường trong khối YAML này.</p>

<h4>Bước 3 — Nhìn tận mắt vòng điều hoà trạng thái mong muốn vs thực tế và bẫy nạp ảnh (mô phỏng Node)</h4>
<p>Trước khi chạy lệnh lên cụm thật, hãy chạy tệp <code>chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</code>. Chương trình đọc chính hai tệp YAML vừa tạo (<code>labflow-kind-cluster.yaml</code> và <code>labflow-first-app.yaml</code>) rồi minh hoạ trực quan bốn tình huống: (1) rải 2 Pod sang 2 nút worker và tránh nút control-plane có taint <code>NoSchedule</code>, (2) tự dựng bù khi 1 Pod chết, (3) tăng <code>replicas</code> từ 2 lên 3, và (4) vì sao quên <code>kind load docker-image</code> hoặc giữ tag <code>:latest</code> gây lỗi <code>ImagePullBackOff</code>.</p>
<p><strong>Phạm vi trung thực của mô phỏng:</strong> đây là chương trình Node.js minh hoạ để học, <strong>không phải</strong> Kubernetes thật. Nó giữ đúng quy tắc vòng điều hoà mong muốn–thực tế, quy tắc tránh taint <code>NoSchedule</code> của nút control-plane, và quy tắc mặc định của <code>imagePullPolicy</code> (tag <code>:latest</code> mặc định là <code>Always</code>; tag ghim cụ thể mặc định là <code>IfNotPresent</code>), đồng thời cố ý bỏ qua mạng CNI thật, <code>containerd</code>, <code>etcd</code>, rolling update, probe và quá trình tải ảnh từ mạng.</p>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</span>
<span class="tok-comment">// Mô phỏng Node đọc chính labflow-kind-cluster.yaml và labflow-first-app.yaml</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-1-cum-cuc-bo';
const kindCfg = yaml.load(fs.readFileSync(&#96;&#36;{dir}/labflow-kind-cluster.yaml&#96;, 'utf8'));
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{dir}/labflow-first-app.yaml&#96;, 'utf8')).filter(Boolean);
const deploy = docs.find((d) =&gt; d.kind === 'Deployment');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/overview/ và https://kind.sigs.k8s.io/');
console.log('Bỏ qua: mạng CNI thật, containerd, etcd, rolling update, health probe, và thời gian kéo ảnh mạng.&#92;n');

let workerSeq = 0;
const nodes = kindCfg.nodes.map((n) =&gt; {
  if (n.role === 'control-plane') {
    return { name: &#96;&#36;{kindCfg.name}-control-plane&#96;, role: 'control-plane', taint: 'NoSchedule', loadedImages: new Set(['nginx:1.27']) };
  }
  workerSeq += 1;
  const suffix = workerSeq === 1 ? 'worker' : &#96;worker&#36;{workerSeq}&#96;;
  return { name: &#96;&#36;{kindCfg.name}-&#36;{suffix}&#96;, role: 'worker', taint: null, loadedImages: new Set(['nginx:1.27']) };
});

const appName = deploy.metadata.name;
let desiredReplicas = deploy.spec.replicas;
const baseImage = deploy.spec.template.spec.containers[0].image;
let podSeq = 0;
const pods = [];

function pickLeastLoadedWorker() {
  const schedulable = nodes.filter((n) =&gt; n.taint !== 'NoSchedule');
  return schedulable
    .map((n) =&gt; ({ node: n, count: pods.filter((p) =&gt; p.node === n.name &amp;&amp; p.phase !== 'Terminated').length }))
    .sort((a, b) =&gt; a.count - b.count || a.node.name.localeCompare(b.node.name))[0].node;
}

function resolvePullPolicy(image) {
  const tag = image.includes(':') ? image.split(':')[1] : 'latest';
  return tag === 'latest' ? 'Always' : 'IfNotPresent';
}

function schedulePod(namePrefix, image) {
  podSeq += 1;
  const target = pickLeastLoadedWorker();
  const policy = resolvePullPolicy(image);
  const hasLocal = target.loadedImages.has(image);
  const canPullRemote = !image.startsWith('labflow-');
  let phase = 'Running';
  let note = 'chạy bình thường';
  if (policy === 'Always' &amp;&amp; !canPullRemote) {
    phase = 'ImagePullBackOff';
    note = 'tag :latest mặc định imagePullPolicy=Always -&gt; cố kéo từ Internet và thất bại dù đã kind load';
  } else if (!hasLocal &amp;&amp; !canPullRemote) {
    phase = 'ImagePullBackOff';
    note = 'ảnh chưa có trong containerd của node -&gt; cần chạy kind load docker-image';
  }
  const pod = { name: &#96;&#36;{namePrefix}-sim-&#36;{podSeq}&#96;, node: target.name, image, policy, phase };
  pods.push(pod);
  console.log(&#96;  + Tạo &#36;{pod.name} (&#36;{image}) trên &#36;{pod.node} [policy=&#36;{policy}] =&gt; &#36;{pod.phase} (&#36;{note})&#96;);
  return pod;
}

function printClusterState() {
  for (const n of nodes) {
    const onNode = pods.filter((p) =&gt; p.node === n.name &amp;&amp; p.phase !== 'Terminated');
    const roleTag = n.taint ? &#96;&#36;{n.role}, taint=&#36;{n.taint}&#96; : n.role;
    console.log(&#96;  Node &#36;{n.name} (&#36;{roleTag}): &#36;{onNode.length} Pod [&#36;{onNode.map((p) =&gt; &#96;&#36;{p.name}:&#36;{p.phase}&#96;).join(', ') || 'trống'}]&#96;);
  }
  console.log('');
}

function reconcileDeployment(reason) {
  console.log(&#96;--- Vòng điều hoà: &#36;{reason} ---&#96;);
  const active = pods.filter((p) =&gt; p.name.startsWith(appName) &amp;&amp; p.phase !== 'Terminated');
  console.log(&#96;Mong muốn: &#36;{desiredReplicas} Pod (&#36;{baseImage}) | Thực tế hiện có: &#36;{active.length} Pod&#96;);
  while (pods.filter((p) =&gt; p.name.startsWith(appName) &amp;&amp; p.phase !== 'Terminated').length &lt; desiredReplicas) {
    schedulePod(appName, baseImage);
  }
  printClusterState();
}

reconcileDeployment('Áp dụng labflow-first-app.yaml lần đầu');

console.log(&#96;&gt;&gt;&gt; Sự kiện: &#36;{pods[0].name} trên &#36;{pods[0].node} bị xoá/chết&#96;);
pods[0].phase = 'Terminated';
reconcileDeployment('Tự phục hồi sau khi mất 1 Pod');

desiredReplicas = 3;
reconcileDeployment('Tăng replicas từ 2 lên 3');

console.log('--- Kiểm thử nạp ảnh cục bộ trên kind (imagePullPolicy + kind load) ---');
schedulePod('labflow-local', 'labflow-api:0.1.0');
console.log('&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:0.1.0 --name labflow');
for (const n of nodes) n.loadedImages.add('labflow-api:0.1.0');
schedulePod('labflow-local', 'labflow-api:0.1.0');
console.log('&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:latest --name labflow (nhưng vẫn dùng tag :latest)');
for (const n of nodes) n.loadedImages.add('labflow-api:latest');
schedulePod('labflow-local', 'labflow-api:latest');</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/02-desired-vs-actual-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/overview/ và https://kind.sigs.k8s.io/
Bỏ qua: mạng CNI thật, containerd, etcd, rolling update, health probe, và thời gian kéo ảnh mạng.

--- Vòng điều hoà: Áp dụng labflow-first-app.yaml lần đầu ---
Mong muốn: 2 Pod (nginx:1.27) | Thực tế hiện có: 0 Pod
  + Tạo labflow-api-sim-1 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  + Tạo labflow-api-sim-2 (nginx:1.27) trên labflow-worker2 [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 1 Pod [labflow-api-sim-1:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

&gt;&gt;&gt; Sự kiện: labflow-api-sim-1 trên labflow-worker bị xoá/chết
--- Vòng điều hoà: Tự phục hồi sau khi mất 1 Pod ---
Mong muốn: 2 Pod (nginx:1.27) | Thực tế hiện có: 1 Pod
  + Tạo labflow-api-sim-3 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 1 Pod [labflow-api-sim-3:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

--- Vòng điều hoà: Tăng replicas từ 2 lên 3 ---
Mong muốn: 3 Pod (nginx:1.27) | Thực tế hiện có: 2 Pod
  + Tạo labflow-api-sim-4 (nginx:1.27) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
  Node labflow-control-plane (control-plane, taint=NoSchedule): 0 Pod [trống]
  Node labflow-worker (worker): 2 Pod [labflow-api-sim-3:Running, labflow-api-sim-4:Running]
  Node labflow-worker2 (worker): 1 Pod [labflow-api-sim-2:Running]

--- Kiểm thử nạp ảnh cục bộ trên kind (imagePullPolicy + kind load) ---
  + Tạo labflow-local-sim-5 (labflow-api:0.1.0) trên labflow-worker2 [policy=IfNotPresent] =&gt; ImagePullBackOff (ảnh chưa có trong containerd của node -&gt; cần chạy kind load docker-image)
&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:0.1.0 --name labflow
  + Tạo labflow-local-sim-6 (labflow-api:0.1.0) trên labflow-worker [policy=IfNotPresent] =&gt; Running (chạy bình thường)
&gt;&gt;&gt; Chạy: kind load docker-image labflow-api:latest --name labflow (nhưng vẫn dùng tag :latest)
  + Tạo labflow-local-sim-7 (labflow-api:latest) trên labflow-worker2 [policy=Always] =&gt; ImagePullBackOff (tag :latest mặc định imagePullPolicy=Always -&gt; cố kéo từ Internet và thất bại dù đã kind load)</div>

<p>Hãy đọc kỹ sáu dòng cuối của output trên — đó chính là lỗi làm người mới mất cả buổi tối khi dùng <code>kind</code>. Ngay cả <em>sau khi</em> bạn chạy <code>kind load docker-image</code>, một Pod dùng tag <code>:latest</code> vẫn báo <code>ImagePullBackOff</code> vì Kubernetes tự đặt mặc định <code>imagePullPolicy</code> thành <code>Always</code> (luôn kéo từ registry) đối với tag <code>:latest</code> hoặc ảnh bỏ trống tag. Luôn ghim phiên bản rõ ràng như <code>labflow-api:0.1.0</code>.</p>

<h3>5. Tạo cụm, nạp ảnh cục bộ và xoá cụm sạch sẽ trên máy của bạn</h3>
<p>Bây giờ hãy gõ trọn vòng đời của cụm <code>kind</code> ngay trên laptop của bạn. Hãy coi cụm <code>kind</code> cục bộ là <strong>đồ dùng một lần (ephemeral — tạm thời)</strong>: mọi bản khai báo YAML nằm an toàn trong Git, còn cụm thì thích là dựng lên, thử xong là xoá sạch.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Tạo cụm 3 nút</span><span class="lz-d"><code>kind create cluster --config …</code> bật 3 container Docker và tự ghi ngữ cảnh <code>kind-labflow</code> vào tệp kubeconfig.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm nút &amp; Pod hệ thống</span><span class="lz-d">Chờ cả 3 nút chuyển sang trạng thái <code>Ready</code> và toàn bộ Pod trong <code>kube-system</code> đều <code>Running</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp dụng &amp; nạp ảnh</span><span class="lz-d">Triển khai YAML bằng <code>kubectl apply</code>; chép ảnh tự build vào các nút bằng <code>kind load docker-image</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Xoá sạch khi xong</span><span class="lz-d"><code>kind delete cluster --name labflow</code> dọn trọn 3 container nút, volume đi kèm và mục tương ứng trong kubeconfig.</span></div>
</div>

<h4>5.1. Tạo cụm 3 node và kiểm tra các nút đã sẵn sàng</h4>
<pre><code class="language-bash"><span class="tok-comment"># 1. Dựng cụm 3 nút từ tệp cấu hình của bạn</span>
kind create cluster --config chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml

<span class="tok-comment"># 2. Kiểm tra kind đã thấy cụm và Docker đang chạy đúng 3 container nút</span>
kind get clusters
docker ps --filter "label=io.x-k8s.kind.cluster=labflow"

<span class="tok-comment"># 3. Kiểm tra kubectl đang trỏ đúng context kind-labflow và xem 3 nút</span>
kubectl config current-context
kubectl cluster-info --context kind-labflow
kubectl get nodes -o wide
kubectl get pods -A</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kind create cluster</code> in từng dấu tích tiến trình (tải ảnh nút <code>kindest/node</code> ở lần đầu, chuẩn bị nút, khởi động <code>control-plane</code>, cài plugin mạng CNI và StorageClass, nối các nút worker) rồi báo đã chuyển <code>kubectl</code> context sang <code>kind-labflow</code>. <code>docker ps</code> liệt kê đúng 3 container đang chạy (<code>labflow-control-plane</code> có ánh xạ cổng <code>127.0.0.1:8080-&gt;80</code>, <code>8443-&gt;443</code>, <code>18080-&gt;30080</code> cùng cổng API server, đi kèm <code>labflow-worker</code> và <code>labflow-worker2</code>). Chờ một lúc cho plugin mạng khởi động xong, <code>kubectl get nodes -o wide</code> hiện đủ 3 nút có cột <code>STATUS</code> là <code>Ready</code> (1 nút mang vai trò <code>control-plane</code>, 2 nút worker), còn <code>kubectl get pods -A</code> hiện các Pod hệ thống (<code>etcd</code>, <code>kube-apiserver</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>, <code>coredns</code>, <code>kindnet</code>, <code>kube-proxy</code>, <code>local-path-provisioner</code>) ở trạng thái <code>Running</code>. <strong>Đạt khi:</strong> cả 3 nút báo <code>Ready</code> và toàn bộ Pod trong <code>kube-system</code> đều <code>READY 1/1</code>, <code>STATUS Running</code>.</p></div>

<h4>5.2. Chạy thử bản khai báo đầu tiên và truy cập từ localhost</h4>
<pre><code class="language-bash"><span class="tok-comment"># Áp dụng Namespace + Deployment vừa sinh ở Bước 2</span>
kubectl apply -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml

<span class="tok-comment"># Xem 2 Pod đáp xuống hai nút worker của bạn</span>
kubectl -n labflow get pods -o wide

<span class="tok-comment"># Mở đường hầm tạm từ cổng 18081 chưa ánh xạ (tránh đụng 18080 đã dành cho NodePort 30080 trong extraPortMappings; nhấn Ctrl+C để dừng)</span>
kubectl -n labflow port-forward deploy/labflow-api 18081:80</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl apply</code> báo <code>namespace/labflow created</code> và <code>deployment.apps/labflow-api created</code>. Sau khi kéo xong ảnh <code>nginx:1.27</code>, <code>kubectl -n labflow get pods -o wide</code> hiện 2 Pod có <code>READY 1/1</code>, <code>STATUS Running</code>, và cột <code>NODE</code> ghi tên các nút worker (<code>labflow-worker</code> / <code>labflow-worker2</code>, không nằm trên <code>labflow-control-plane</code>). Ta chọn cổng cục bộ <code>18081</code> thay vì <code>18080</code> vì Docker đã giữ <code>127.0.0.1:18080</code> để nối vào NodePort <code>30080</code> qua <code>extraPortMappings</code>. Khi lệnh <code>port-forward</code> đang chạy, mở trình duyệt vào <code>http://127.0.0.1:18081</code> (hoặc gõ <code>curl -I http://127.0.0.1:18081</code> ở tab terminal thứ hai) sẽ nhận mã HTTP <code>200 OK</code> kèm trang chào Nginx. <strong>Đạt khi:</strong> cả 2 Pod ở trạng thái <code>1/1 Running</code> trên nút worker và <code>curl -I http://127.0.0.1:18081</code> trả <code>200 OK</code>.</p></div>

<h4>5.3. Nạp ảnh Docker tự build cục bộ vào kind (không cần đẩy lên registry)</h4>
<p>Khi bạn tự viết mã Node.js/Express cho <strong>LabFlow</strong> trên laptop, bạn <strong>không</strong> cần phải đẩy từng bản nháp lên Docker Hub hay GHCR chỉ để thử trên <code>kind</code>. Hãy gắn một tag phiên bản cụ thể (tuyệt đối không dùng <code>:latest</code>) rồi nạp thẳng vào kho <code>containerd</code> bên trong các nút của <code>kind</code>. Hãy đảm bảo bạn <strong>đã áp dụng</strong> <code>chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code> ở mục 5.2 để có sẵn <code>deployment/labflow-api</code>, sau đó tạo tệp <code>chay/k8s-0-1-cum-cuc-bo/Dockerfile</code> tối thiểu để chạy trọn quy trình nạp ảnh cục bộ ngay lập tức:</p>
<pre><code class="language-text"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/Dockerfile</span>
FROM nginx:1.27</code></pre>
<pre><code class="language-bash"><span class="tok-comment"># 1. Build ảnh cục bộ có tag cụ thể (không dùng :latest) từ Dockerfile tối thiểu</span>
docker build -t labflow-api:0.1.0 -f chay/k8s-0-1-cum-cuc-bo/Dockerfile chay/k8s-0-1-cum-cuc-bo

<span class="tok-comment"># 2. Nạp thẳng tệp ảnh vào kho containerd bên trong các nút kind</span>
kind load docker-image labflow-api:0.1.0 --name labflow

<span class="tok-comment"># 3. Đổi ảnh của Deployment labflow-api (đã apply ở mục 5.2) sang ảnh cục bộ vừa nạp</span>
kubectl --context kind-labflow -n labflow set image deployment/labflow-api nginx=labflow-api:0.1.0

<span class="tok-comment"># 4. Chờ cập nhật hoàn tất và kiểm tra các Pod mới đang chạy</span>
kubectl --context kind-labflow -n labflow rollout status deployment/labflow-api
kubectl --context kind-labflow -n labflow get pods -o wide</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kind load docker-image</code> in tên ảnh cùng danh sách các nút của cụm (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) trong lúc chép tệp ảnh vào <code>containerd</code> từng nút. Tiếp theo, <code>kubectl set image</code> đổi container <code>nginx</code> trong <code>deployment/labflow-api</code> sang <code>labflow-api:0.1.0</code> (mặc định <code>imagePullPolicy: IfNotPresent</code>), và <code>kubectl rollout status</code> báo <code>deployment "labflow-api" successfully rolled out</code> mà không cần gọi ra registry bên ngoài. <strong>Đạt khi:</strong> lệnh <code>kind load docker-image</code> thoát mã 0, <code>rollout status</code> báo rollout thành công và cả 2 Pod dùng ảnh <code>labflow-api:0.1.0</code> đạt <code>1/1 Running</code> thay vì <code>ImagePullBackOff</code>.</p></div>

<h4>5.4. Xoá ứng dụng — và xoá sạch toàn bộ cụm khi học xong</h4>
<p>Cuối buổi học (hoặc khi bạn lỡ vọc hỏng cấu hình và muốn làm lại từ đầu chỉ trong vài phút), hãy dọn gọn chỉ phần ứng dụng hoặc xoá trọn cả cụm:</p>
<pre><code class="language-bash"><span class="tok-comment"># Cách 1: giữ nguyên cụm, chỉ xoá ứng dụng thử nghiệm</span>
kubectl delete -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml

<span class="tok-comment"># Cách 2: xoá toàn bộ cụm (gỡ sạch 3 container Docker và trả lại RAM cho laptop)</span>
kind delete cluster --name labflow

<span class="tok-comment"># Xác nhận không còn container nút nào sót lại</span>
kind get clusters
docker ps -a --filter "label=io.x-k8s.kind.cluster=labflow"</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kind delete cluster --name labflow</code> báo đang xoá cụm và gỡ mục <code>kind-labflow</code> khỏi kubeconfig. <code>kind get clusters</code> không còn liệt kê <code>labflow</code>, và lệnh <code>docker ps -a</code> theo bộ lọc trên trả về bảng trống. <strong>Đạt khi:</strong> không còn container nào mang tên <code>labflow-*</code> trong <code>docker ps -a</code> và RAM laptop hạ xuống rõ rệt.</p></div>

<h3>6. Làm quen k9s và kubeconfig — nhìn cụm trực tiếp và tránh thảm hoạ nhầm môi trường</h3>
<p>Gõ đi gõ lại <code>kubectl -n labflow get pods</code>, copy tên Pod, rồi gõ <code>kubectl -n labflow describe pod …</code>, rồi gõ tiếp <code>kubectl -n labflow logs …</code> sẽ nhanh chóng làm bạn mỏi tay. <strong><code>k9s</code></strong> là một giao diện terminal tương tác (TUI — giao diện chữ chạy ngay trong cửa sổ dòng lệnh) theo dõi API server theo thời gian thực, cho phép bạn nhảy qua lại giữa Pod, Deployment, Node, sự kiện, YAML, log và shell bên trong container chỉ bằng một phím bấm.</p>

<pre><code class="language-bash"><span class="tok-comment"># Mở k9s trỏ thẳng vào cụm cục bộ labflow và namespace labflow</span>
k9s --context kind-labflow -n labflow

<span class="tok-comment"># Thói quen an toàn cho staging/production: bật chế độ chỉ đọc để chặn thao tác xoá nhầm</span>
k9s --context kind-labflow --readonly</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một bảng điều khiển chiếm trọn màn hình terminal với thanh thông tin phía trên (hiển thị context <code>kind-labflow</code>, phiên bản cụm, namespace hiện tại, mức CPU/RAM) và danh sách Pod tự cập nhật bên dưới. <strong>Đạt khi:</strong> bạn di chuyển được bằng phím mũi tên, bấm <code>d</code> xem chi tiết một Pod, bấm <code>Esc</code> quay lại và bấm <code>:q</code> để thoát gọn.</p></div>

<table>
  <thead>
    <tr><th>Phím / lệnh trong <code>k9s</code></th><th>Tác dụng</th><th>Lệnh <code>kubectl</code> tương đương</th></tr>
  </thead>
  <tbody>
    <tr><td><code>:pod</code> / <code>:deploy</code> / <code>:node</code> / <code>:ns</code> / <code>:svc</code></td><td>Chuyển ngay sang bảng tài nguyên tương ứng (hỗ trợ bấm Tab gợi ý).</td><td><code>kubectl get pods / deploy / nodes / ns / svc</code></td></tr>
    <tr><td><code>:ctx</code></td><td>Xem danh sách và chuyển nhanh ngữ cảnh (<code>context</code>) trong <code>kubeconfig</code>.</td><td><code>kubectl config get-contexts</code> / <code>use-context</code></td></tr>
    <tr><td><code>/</code> rồi gõ từ khoá</td><td>Lọc danh sách đang xem theo thời gian thực (vd <code>/labflow</code>).</td><td><code>kubectl get … | grep …</code></td></tr>
    <tr><td><code>d</code></td><td>Xem thông tin chi tiết và danh sách sự kiện (Events) của đối tượng đang chọn.</td><td><code>kubectl describe &lt;loại&gt; &lt;tên&gt;</code></td></tr>
    <tr><td><code>y</code></td><td>Xem toàn bộ manifest YAML đang sống trên cụm của đối tượng đó.</td><td><code>kubectl get &lt;loại&gt; &lt;tên&gt; -o yaml</code></td></tr>
    <tr><td><code>l</code></td><td>Xem dòng log đang chảy của Pod/container được chọn.</td><td><code>kubectl logs -f &lt;pod&gt;</code></td></tr>
    <tr><td><code>s</code></td><td>Mở phiên shell bên trong container (nếu ảnh có cài shell).</td><td><code>kubectl exec -it &lt;pod&gt; -- sh</code></td></tr>
    <tr><td><code>Ctrl-d</code></td><td>Xoá tài nguyên đang chọn (có hỏi xác nhận; bị khoá cứng khi bật <code>--readonly</code>).</td><td><code>kubectl delete &lt;loại&gt; &lt;tên&gt;</code></td></tr>
    <tr><td><code>?</code> / <code>Esc</code> / <code>:q</code></td><td>Hiện bảng phím tắt / lùi lại một màn hình / thoát <code>k9s</code>.</td><td>—</td></tr>
  </tbody>
</table>

<h4>Cấu trúc tệp <code>kubeconfig</code> — và lá chắn chống gõ nhầm cụm</h4>
<p>Cả <code>kubectl</code> lẫn <code>k9s</code> đều đọc chung một tệp cấu hình (mặc định là <code>~/.kube/config</code>, hoặc đường dẫn nằm trong biến môi trường <code>KUBECONFIG</code>). Bên trong tệp này nối ba danh sách với nhau:</p>
<ul>
  <li><strong><code>clusters</code> (các cụm):</strong> địa chỉ API server và chứng chỉ CA của từng cụm.</li>
  <li><strong><code>users</code> (người dùng):</strong> thông tin xác thực của bạn (chứng chỉ client, token hoặc lệnh đăng nhập cloud).</li>
  <li><strong><code>contexts</code> (ngữ cảnh):</strong> một bộ ba đặt tên ghép <code>(cụm + người dùng + namespace mặc định)</code>, kèm một con trỏ ở cấp cao nhất là <strong><code>current-context</code></strong> quyết định mọi lệnh bạn gõ sẽ bay về cụm nào.</li>
</ul>
<p>Xem tệp mẫu <code>chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml</code> (dùng thông tin giả đã che) rồi chạy <code>03-kubeconfig-context-guard.mjs</code> để thấy điều gì xảy ra khi bạn quên kiểm tra <code>current-context</code>:</p>

<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml</span>
<span class="tok-comment"># Tệp kubeconfig MẪU (không chứa chứng chỉ thật) để học cấu trúc clusters / users / contexts</span>
apiVersion: v1
kind: Config
current-context: prod-eks-company
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443
  - name: prod-eks-company
    cluster:
      server: https://k8s-api.prod.example.internal
users:
  - name: kind-labflow
    user:
      client-certificate-data: REDACTED_LOCAL_CERT
  - name: cuong-intern-readonly
    user:
      token: REDACTED_SHORT_LIVED_TOKEN
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow
  - name: prod-eks-company
    context:
      cluster: prod-eks-company
      user: cuong-intern-readonly
      namespace: production</code></pre>

<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-1-cum-cuc-bo/03-kubeconfig-context-guard.mjs</span>
<span class="tok-comment">// Mô phỏng Node đọc sample-kubeconfig.yaml để hiểu clusters / users / contexts và bẫy nhầm môi trường</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const cfg = yaml.load(fs.readFileSync('chay/k8s-0-1-cum-cuc-bo/sample-kubeconfig.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/');
console.log('Bỏ qua: xác thực TLS/token thật với kube-apiserver.&#92;n');

console.log(&#96;Số cluster: &#36;{cfg.clusters.length} | Số user: &#36;{cfg.users.length} | Số context: &#36;{cfg.contexts.length}&#96;);
console.log(&#96;current-context đang trỏ tới: &#36;{cfg['current-context']}&#92;n&#96;);

function inspectCommand(contextName, command) {
  const ctxEntry = cfg.contexts.find((c) =&gt; c.name === contextName);
  if (!ctxEntry) {
    console.log(&#96;[LỖI] Không tìm thấy context "&#36;{contextName}"&#96;);
    return;
  }
  const clusterEntry = cfg.clusters.find((c) =&gt; c.name === ctxEntry.context.cluster);
  const isLocalKind = contextName.startsWith('kind-') &amp;&amp; clusterEntry.cluster.server.startsWith('https://127.0.0.1');
  const isDestructive = /&#92;b(delete|apply|scale)&#92;b/.test(command);

  console.log(&#96;Lệnh: &#36;{command}&#96;);
  console.log(&#96;  Context: &#36;{contextName} -&gt; Cluster: &#36;{clusterEntry.name} (&#36;{clusterEntry.cluster.server}) | User: &#36;{ctxEntry.context.user} | NS: &#36;{ctxEntry.context.namespace}&#96;);
  if (!isLocalKind &amp;&amp; isDestructive) {
    console.log('  =&gt; CHẶN CẢNH BÁO: Bạn đang trỏ vào cụm KHÔNG PHẢI local kind! Hãy đổi context hoặc dùng tệp KUBECONFIG riêng.');
  } else {
    console.log('  =&gt; AN TOÀN CHO LAB: Đang trỏ đúng cụm local kind (127.0.0.1).');
  }
  console.log('');
}

inspectCommand(cfg['current-context'], 'kubectl delete deployment labflow-api');
inspectCommand('kind-labflow', 'kubectl delete deployment labflow-api');</code></pre>

<pre><code class="language-bash">node chay/k8s-0-1-cum-cuc-bo/03-kubeconfig-context-guard.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/configuration/organize-cluster-access-kubeconfig/
Bỏ qua: xác thực TLS/token thật với kube-apiserver.

Số cluster: 2 | Số user: 2 | Số context: 2
current-context đang trỏ tới: prod-eks-company

Lệnh: kubectl delete deployment labflow-api
  Context: prod-eks-company -&gt; Cluster: prod-eks-company (https://k8s-api.prod.example.internal) | User: cuong-intern-readonly | NS: production
  =&gt; CHẶN CẢNH BÁO: Bạn đang trỏ vào cụm KHÔNG PHẢI local kind! Hãy đổi context hoặc dùng tệp KUBECONFIG riêng.

Lệnh: kubectl delete deployment labflow-api
  Context: kind-labflow -&gt; Cluster: kind-labflow (https://127.0.0.1:6443) | User: kind-labflow | NS: labflow
  =&gt; AN TOÀN CHO LAB: Đang trỏ đúng cụm local kind (127.0.0.1).</div>

<p>Bạn sẽ luyện nhuần nhuyễn các lệnh <code>kubectl</code> hằng ngày và chuyển đổi context ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">Bài 1.2</a>. Còn nếu bạn đã học <a href="/courses/log-tu-a-den-z/learn?lessonSlug=log-13-2-kubernetes">Log từ A–Z — Bài 13.2</a>, hãy nhớ rằng <code>k9s</code> chính là lớp giao diện nhanh bọc quanh các lệnh <code>logs</code>, <code>describe</code> và <code>events</code> quen thuộc đó.</p>

<h3>7. "Nếu… thì sao?", những cái bẫy kinh điển, góc kẻ xấu và đối chiếu cuongthai.com</h3>

<h4>Nếu… thì sao?</h4>
<ul>
  <li><strong>Nếu bạn tắt máy tính hoặc khởi động lại Docker Desktop thì cụm <code>kind</code> có mất không?</strong> Các container nút sẽ dừng khi Docker tắt và có thể chạy lại khi bật Docker, nhưng đôi khi sau lúc khởi động lại đột ngột các Pod hệ thống hồi phục khá chậm. Đừng bao giờ coi cụm <code>kind</code> là kho chứa dữ liệu quý: hãy lưu mọi tệp YAML trong Git để bất cứ khi nào cần chỉ việc <code>kind delete cluster</code> → <code>kind create cluster</code> → <code>kubectl apply</code> là dựng lại phòng lab sạch tinh thường chỉ trong vài phút (nhanh hơn từ lần thứ hai vì ảnh nút <code>kindest/node</code> đã lưu sẵn trên máy).</li>
  <li><strong>Nếu laptop chỉ có 8 GB RAM mà bạn khai báo cụm 5 nút?</strong> Mỗi container nút đều chạy riêng <code>systemd</code>, <code>kubelet</code>, <code>kube-proxy</code> và plugin mạng CNI. Với laptop 8–16 GB RAM, cấu hình <strong>1 control-plane + 2 worker</strong> là điểm cân bằng đẹp nhất để thấy rõ lập lịch nhiều nút mà không làm treo Docker Desktop; nếu máy vẫn nặng, bạn có thể tạm rút xuống 1 control-plane + 1 worker lúc học và nhớ <code>kind delete cluster</code> khi học xong.</li>
  <li><strong>Nếu bạn tạo cụm bằng lệnh trần <code>kind create cluster</code> không truyền tệp cấu hình?</strong> Bạn vẫn học trọn Chương 1 và Chương 2 bằng <code>kubectl port-forward</code> được, nhưng cụm chỉ có 1 nút duy nhất và thiếu <code>extraPortMappings</code> cho bài Ingress/Gateway ở Chương 3 — tới lúc đó bạn sẽ phải xoá cụm cũ và tạo lại bằng <code>labflow-kind-cluster.yaml</code>.</li>
</ul>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Tôi vừa <code>docker build</code> xong, gõ <code>docker images</code> thấy ảnh rõ ràng, sao Kubernetes báo <code>ImagePullBackOff</code>?"</strong> Vì mỗi nút <code>kind</code> chạy một bộ <code>containerd</code> riêng bên trong container Docker và <strong>không</strong> dùng chung kho cache ảnh với Docker trên laptop. Tệ hơn, nếu bạn gắn tag <code>:latest</code> cho ảnh cục bộ, Kubernetes tự đặt mặc định <code>imagePullPolicy: Always</code> và vẫn cố kéo từ mạng ngoài kể cả sau khi bạn chạy <code>kind load docker-image</code>. Cách tránh dứt điểm: luôn gắn tag phiên bản cụ thể (như <code>labflow-api:0.1.0</code>) và chạy <code>kind load docker-image labflow-api:0.1.0 --name labflow</code> trước khi apply.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gõ lệnh xoá "cục bộ" khi <code>current-context</code> vẫn đang trỏ tới staging hoặc production.</strong> Đây chính là bản sao Kubernetes của sự cố thật trên <strong>cuongthai.com ngày 10/10/2026</strong>: chạy mã dev/test ở máy cá nhân nhưng dùng nhầm khoá Cloudflare R2 thật khiến 98 tệp rác lọt lên bucket production và gửi email báo cáo thật tới các địa chỉ giả. Với Kubernetes, gộp chung context staging/prod vào một tệp <code>~/.kube/config</code> rất dễ dẫn tới tai nạn tương tự. Thói quen cần rèn từ hôm nay: luôn kiểm <code>kubectl config current-context</code> trước mọi lệnh sửa/xoá, luôn mở cụm từ xa bằng <code>k9s --readonly</code>, và nếu muốn tách hẳn tệp cấu hình lab thì tạo tệp riêng trước — xuất từ cụm đã tạo bằng <code>kind export kubeconfig --name labflow --kubeconfig ./labflow.kubeconfig</code> (hoặc truyền thẳng <code>--kubeconfig ./labflow.kubeconfig</code> ngay lúc chạy <code>kind create cluster</code>) — rồi mới truyền <code>--kubeconfig ./labflow.kubeconfig</code> cho các lệnh <code>kubectl</code>/<code>k9s</code> sau đó. Lưu ý quan trọng: tệp <code>./labflow.kubeconfig</code> chứa khoá và chứng chỉ quản trị toàn quyền của cụm nên tuyệt đối không commit lên Git (thêm <code>*.kubeconfig</code> vào <code>.gitignore</code>).</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy (Góc kẻ xấu) — Mở cổng <code>extraPortMappings</code> hoặc <code>apiServerAddress</code> ra <code>0.0.0.0</code> ở Wi-Fi trường/quán cà phê, hoặc làm lộ <code>~/.kube/config</code>.</strong> Nếu bạn bỏ quên dòng <code>listenAddress: "127.0.0.1"</code>, Docker có thể gắn cổng mở ra mọi card mạng (<code>0.0.0.0</code>), để người khác cùng mạng Wi-Fi dò thấy dịch vụ thử nghiệm hoặc cổng API của bạn. Ngoài ra, <code>~/.kube/config</code> chứa chứng chỉ hoặc token xác thực — với cụm <code>kind</code> cục bộ nó mang toàn quyền <code>cluster-admin</code> (quản trị cao nhất). Riêng với cổng API server, luôn giữ trong mạng tin cậy và cập nhật bản vá kịp thời: <strong><code>CVE-2018-1002105</code></strong> (issue Kubernetes <code>#71411</code>, 12/2018) là lỗi trong mã API server (xử lý nâng cấp kết nối) cho phép leo thang quyền; API server phơi ra ngoài và chưa vá thì dễ bị khai thác hơn. Tuyệt đối không commit bất kỳ tệp <code>kubeconfig</code> nào lên Git (thêm <code>*.kubeconfig</code> vào <code>.gitignore</code>), luôn ghim <code>127.0.0.1</code> cho lab cục bộ, và khoá chặt quyền bằng RBAC (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1</a>).</p></div>

<div class="note-ct"><p><strong>Đối chiếu với cuongthai.com — và khi nào KHÔNG dùng cách này lên production:</strong> Hiện tại <strong>cuongthai.com</strong> chạy Next.js + Express + PostgreSQL + Redis bằng Docker Compose sau Nginx và Cloudflare trên một VPS 6 GB RAM, còn ảnh Docker được build trên máy nhà 12 nhân / 31 GB rồi đẩy lên registry. Vậy <code>kind</code> đứng ở đâu? Nó chỉ nên nằm trên <strong>máy nhà hoặc laptop</strong> làm phòng lab 3 nút giá 0 đồng — để bạn luyện Kubernetes cho kỳ OJT/phỏng vấn hoặc tập dượt manifest trước khi đụng tới hạ tầng cloud. Bạn <strong>tuyệt đối không</strong> cài <code>kind</code> lên VPS 6 GB để "thay Docker Compose chạy production": nhét cụm Kubernetes-trong-Docker lên một VPS duy nhất vừa không có dự phòng phần cứng, vừa ngốn thêm RAM cho lớp containerd/etcd/control-plane lồng nhau, vừa tăng gánh nặng bảo trì mà không giải quyết vấn đề nào VPS đơn đang gặp. (Xem thêm phân tích chọn nền tảng ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS — Bài 14.3</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Bài 0.9</a>.)</p></div>

<h3>8. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Dựng cụm <code>kind</code> dùng-rồi-xoá ngay trong pipeline CI:</strong> nhiều đội kỹ thuật chạy một cụm <code>kind</code> mới tinh bên trong <a href="/courses/github-actions">GitHub Actions</a> mỗi khi có Pull Request, nạp ảnh vừa build bằng <code>kind load docker-image</code>, triển khai Helm chart hoặc Kustomize overlay, chạy kiểm thử tích hợp (smoke/integration test), rồi xoá sạch cụm khi job kết thúc — bắt lỗi manifest hỏng trước khi nó chạm tới staging (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-3-cicd">Bài 7.3</a>).</li>
  <li><strong>Ghim phiên bản ảnh nút <code>kind</code> khớp cụm thật:</strong> vì mỗi bản minor Kubernetes chỉ được hỗ trợ khoảng một năm và API thay đổi theo bản phát hành, đội hạ tầng thường chốt sẵn phiên bản ảnh <code>kindest/node</code> trong cấu hình <code>kind</code> của repo để cả nhóm dev kiểm thử trên đúng bản minor đang chạy ở staging/production.</li>
  <li><strong>Tách rạch ròi quyền cục bộ và production:</strong> lập trình viên có toàn quyền thử phá trên <code>kind</code> cục bộ, nhưng với production chỉ được cấp quyền đọc qua RBAC (và mở bằng <code>k9s --readonly</code>), <strong>không</strong> gõ <code>kubectl apply</code> tay lên production — mọi thay đổi đi qua commit Git đã được review và CI/GitOps (<a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Bài 7.2</a>). Phần bảo mật cụm chuyên sâu sẽ học kỹ ở <a href="/courses/cloud-container-security">Bảo mật Cloud, Container &amp; Kubernetes</a> và dựng hạ tầng cloud tự động sẽ học kỹ ở <a href="/courses/infrastructure-as-code">Infrastructure as Code</a>.</li>
  <li><strong>Kỷ luật chi phí:</strong> cấp riêng một cụm cloud staging cho từng thực tập sinh sẽ đốt tiền từng giờ (phí control plane + node + load balancer, phân tích ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Bài 10.2</a>); chuẩn hoá sẵn script dựng <code>kind</code> đưa vòng lặp code–test về laptop với chi phí cloud bằng 0.</li>
</ul>

<h3>9. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>(Thực tập sinh / Fresher) Bên dưới <code>kind</code> chạy theo cơ chế nào, và vì sao ảnh Docker vừa build trên máy lại hay bị lỗi <code>ImagePullBackOff</code> khi đưa vào <code>kind</code>?</strong>
    <p><em>Câu trả lời mẫu:</em> <code>kind</code> chạy mỗi nút Kubernetes như một container Docker chứa riêng <code>systemd</code>, <code>containerd</code> và <code>kubelet</code>. Vì kho ảnh của <code>containerd</code> bên trong container nút tách biệt với Docker cache trên máy host, Kubernetes không thấy ảnh tự build cho tới khi bạn nạp bằng <code>kind load docker-image</code> — đồng thời phải tránh tag <code>:latest</code> vì tag này mặc định bật <code>imagePullPolicy: Always</code> khiến nút vẫn cố kéo từ registry bên ngoài.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Thế sao không đặt <code>imagePullPolicy: Never</code> cho gọn khỏi cần đổi tag?" — Đặt <code>Never</code> chỉ hợp cho thử nghiệm offline cục bộ; nếu lỡ commit nhầm dòng đó lên Git thì deploy lên staging/production sẽ hỏng ngay vì các nút cloud bắt buộc phải kéo ảnh từ registry. Ghim tag phiên bản thật kết hợp mặc định <code>IfNotPresent</code> vừa sạch vừa khớp môi trường thật.</p>
    <p><em>Lỗi trả lời hay gặp:</em> nói nhầm rằng <code>kind</code> mượn thẳng Docker Engine của máy host để chạy Pod (từ Kubernetes 1.24 đã gỡ <code>dockershim</code>, các nút <code>kind</code> chạy <code>containerd</code> riêng bên trong từng container nút).</p>
  </li>
  <li><strong>(Junior · 1 năm) Tệp <code>kubeconfig</code> gồm ba phần cốt lõi nào, và bạn phòng tránh việc gõ nhầm lệnh <code>kubectl delete</code> lên cụm production ra sao?</strong>
    <p><em>Câu trả lời mẫu:</em> Gồm <code>clusters</code> (địa chỉ API server + CA), <code>users</code> (thông tin xác thực) và <code>contexts</code> (ghép 1 cụm + 1 user + 1 namespace mặc định), cùng con trỏ <code>current-context</code>. Cách phòng: tách riêng tệp bằng biến <code>KUBECONFIG</code>, hiện context đang chọn lên dòng nhắc shell, kiểm <code>kubectl config current-context</code> trước lệnh sửa/xoá, mở cụm từ xa bằng <code>k9s --readonly</code>, và quan trọng nhất là đặt RBAC quyền tối thiểu để tài khoản laptop của dev vốn dĩ không có quyền xoá trên production.</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Chỉ cần nhắc nhau nhớ chạy <code>kubectl config use-context</code> là đủ rồi chứ?" — Trí nhớ con người luôn dễ trượt khi xử lý sự cố lúc 2 giờ sáng; hàng rào kỹ thuật (RBAC chỉ đọc, tách tệp kubeconfig, chỉ cho phép GitOps ghi lên production) mới đáng tin khi con người mệt mỏi.</p>
    <p><em>Lỗi trả lời hay gặp:</em> nhầm giữa <code>namespace</code> (phân vùng logic bên trong một cụm) với <code>context</code> (bộ chọn cụm và danh tính đăng nhập).</p>
  </li>
  <li><strong>(Mid · 1–2 năm) Khi chọn công cụ cụm cục bộ cho cả đội dev và pipeline CI, bạn cân nhắc gì giữa <code>kind</code>, <code>k3d</code> và <code>minikube</code>?</strong>
    <p><em>Câu trả lời mẫu:</em> Chọn <code>kind</code> khi cần độ sát với bản Kubernetes gốc, khai báo mô hình nhiều nút gọn trong một tệp YAML, và dựng/xoá nhanh trên runner CI vốn đã có sẵn Docker. Chọn <code>k3d</code> khi máy ít RAM hoặc production chạy <code>k3s</code>; chọn <code>minikube</code> khi cần hệ addon dựng sẵn hoặc muốn cô lập bằng máy ảo (VM).</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Những thứ gì chạy xanh trên <code>kind</code> nhưng vẫn có thể hỏng khi lên EKS/GKE thật?" — Những tính năng đặc thù của nhà cung cấp cloud như phân quyền IAM cho ServiceAccount (IRSA), tạo LoadBalancer thật của cloud, chuyển đổi ổ đĩa bền xuyên nhiều vùng (multi-AZ), và độ trễ mạng thật giữa các máy chủ vật lý.</p>
    <p><em>Lỗi trả lời hay gặp:</em> tin rằng "test qua trên <code>kind</code> là chắc chắn chạy y hệt trên production cloud" mà bỏ qua bước kiểm thử trên cụm staging thật của cloud.</p>
  </li>
  <li><strong>(Senior · 3+ năm) Một lập trình viên đề xuất dựng cụm <code>kind</code> 3 nút trên một con VPS cấu hình mạnh để chạy production có "high availability (tính sẵn sàng cao)" miễn phí. Kiến trúc đó sai ở những điểm nào?</strong>
    <p><em>Câu trả lời mẫu:</em> Nó mang lại đúng 0% tính sẵn sàng cao vì cả ba container nút đều nằm chung một hệ điều hành host, một nhân Linux, một ổ đĩa, một nguồn điện và một card mạng — vẫn là một điểm hỏng duy nhất (single point of failure). Tệ hơn, nó gánh thêm chi phí tài nguyên lồng container-trong-container, cơ chế chứng chỉ/mạng không thiết kế cho production, và dễ trục trặc khi VPS khởi động lại. Trên một VPS, Docker Compose đơn giản và bền hơn nhiều; khi thật sự cần HA nhiều máy, phải chạy Kubernetes trải trên nhiều vùng lỗi độc lập (hoặc dùng EKS/GKE/AKS).</p>
    <p><em>Câu hỏi đào sâu "Vì sao?":</em> "Nếu con VPS đó bị đầy ổ đĩa thì chuyện gì xảy ra?" — Docker, <code>etcd</code> và cả ba container nút cùng tê liệt một lượt, kéo sập đồng thời control plane lẫn ứng dụng vì <code>etcd</code> duy nhất nằm trên chính ổ đó, không có bản sao nào ở máy khác để tiếp quản (hai nút worker không tham gia giữ đa số/quorum).</p>
    <p><em>Lỗi trả lời hay gặp:</em> chỉ nhắc mỗi việc tốn RAM/CPU mà quên chỉ ra lỗ hổng cốt lõi về hệ thống phân tán: mọi "nút" đều nằm chung đúng một miền lỗi (failure domain).</p>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
<p><strong>Tình huống:</strong> Bạn đang chuẩn bị trạm thực hành trên laptop cho toàn bộ phần còn lại của khoá Kubernetes và dự án xuyên suốt <strong>LabFlow</strong>. Hãy hoàn thành cả phần kiểm chứng bằng Node lẫn vòng đời cụm <code>kind</code> thật:</p>
<ol>
  <li>Lưu các tệp <code>chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>, <code>sample-kubeconfig.yaml</code> và ba script (<code>01-verify-kind-config-and-gen.mjs</code>, <code>02-desired-vs-actual-sim.mjs</code>, <code>03-kubeconfig-context-guard.mjs</code>). Chạy <code>01-verify-kind-config-and-gen.mjs</code> để sinh tệp <code>labflow-first-app.yaml</code>, rồi chạy tiếp <code>02-desired-vs-actual-sim.mjs</code> và <code>03-kubeconfig-context-guard.mjs</code>.</li>
  <li>Thử sửa YAML để thấy kiểm chứng đổi kết quả: tạm đổi một dòng <code>listenAddress</code> trong <code>labflow-kind-cluster.yaml</code> thành <code>"0.0.0.0"</code> rồi chạy lại <code>01-verify-kind-config-and-gen.mjs</code> để xem cảnh báo bảo mật bật lên (sau đó trả lại thành <code>"127.0.0.1"</code>). Kế tiếp, đổi <code>current-context</code> trong <code>sample-kubeconfig.yaml</code> sang <code>kind-labflow</code> và chạy lại <code>03-kubeconfig-context-guard.mjs</code> để thấy bộ gác cho phép lệnh đi qua.</li>
  <li>Trên laptop của bạn (đã bật Docker), cài <code>kind</code>, <code>kubectl</code> và <code>k9s</code>, sau đó dựng cụm 3 nút bằng lệnh <code>kind create cluster --config chay/k8s-0-1-cum-cuc-bo/labflow-kind-cluster.yaml</code>. Kiểm tra cả 3 nút đạt <code>Ready</code> với <code>kubectl get nodes -o wide</code>.</li>
  <li>Áp dụng <code>chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code>, mở <code>k9s --context kind-labflow -n labflow</code>, bấm <code>d</code> soi chi tiết một Pod, bấm <code>y</code> đọc YAML, và thử chạy <code>kubectl -n labflow port-forward deploy/labflow-api 18081:80</code> ở một tab terminal khác.</li>
  <li>Dọn ứng dụng mẫu bằng <code>kubectl delete -f chay/k8s-0-1-cum-cuc-bo/labflow-first-app.yaml</code>. Bạn có thể giữ cụm <code>labflow</code> sẵn cho <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Bài 0.2</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Lab 0.3</a> — hoặc tập xoá hẳn cụm bằng <code>kind delete cluster --name labflow</code> rồi dựng lại để thuộc lòng thao tác.</li>
</ol>
<p><strong>Đạt khi:</strong> cả ba script Node chạy ra mã thoát 0 và phản ánh đúng thay đổi khi bạn sửa YAML; cụm <code>kind</code> thật hiện đủ 3 nút <code>Ready</code> (1 control-plane + 2 worker); cả 2 Pod <code>labflow-api</code> đạt <code>1/1 Running</code> trên các nút worker; gọi <code>http://127.0.0.1:18081</code> lúc đang <code>port-forward</code> trả HTTP <code>200 OK</code>; và bạn tự tay soi được Pod trong <code>k9s</code>.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">kind (Kubernetes chạy trong Docker)</span><span class="v">Công cụ dựng cụm Kubernetes nhiều nút ngay trên laptop bằng cách gói mỗi nút vào một container Docker.</span></div>
  <div class="kv"><span class="k">kubectl (trình dòng lệnh Kubernetes)</span><span class="v">Công cụ chính thức dùng để giao tiếp với API server của cụm và sinh hoặc áp dụng các tệp manifest YAML.</span></div>
  <div class="kv"><span class="k">k9s (bảng điều khiển terminal)</span><span class="v">Giao diện điều khiển bằng bàn phím ngay trong terminal giúp xem Pod, Node, log, sự kiện và YAML theo thời gian thực.</span></div>
  <div class="kv"><span class="k">kubeconfig (tệp cấu hình kết nối cụm)</span><span class="v">Tệp YAML (mặc định tại <code>~/.kube/config</code>) lưu danh sách địa chỉ cụm, thông tin xác thực người dùng và các ngữ cảnh.</span></div>
  <div class="kv"><span class="k">context (ngữ cảnh làm việc)</span><span class="v">Bộ ba đặt tên trong <code>kubeconfig</code> nối một cụm, một tài khoản đăng nhập và một namespace mặc định.</span></div>
  <div class="kv"><span class="k">extraPortMappings (ánh xạ cổng bổ sung)</span><span class="v">Mục cấu hình trên nút <code>kind</code> mở cổng từ container nút ra laptop (luôn ghim <code>listenAddress: "127.0.0.1"</code> để an toàn).</span></div>
  <div class="kv"><span class="k">kind load docker-image (nạp ảnh cục bộ)</span><span class="v">Lệnh chép ảnh Docker vừa build trên máy host vào kho <code>containerd</code> bên trong các nút <code>kind</code> mà không cần đẩy lên registry.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li><code>kind</code> giúp bạn dựng một cụm Kubernetes 3 nút thật sự (1 control-plane + 2 worker) bên trong container Docker ngay trên laptop với chi phí 0 đồng, và xoá sạch chỉ bằng một lệnh.</li>
  <li>Mỗi nút <code>kind</code> chạy một bộ <code>containerd</code> độc lập: ảnh tự build cục bộ phải nạp bằng <code>kind load docker-image</code> và luôn ghim tag phiên bản rõ ràng (không dùng <code>:latest</code>) để <code>imagePullPolicy</code> giữ mức <code>IfNotPresent</code>.</li>
  <li>Khai báo sẵn <code>extraPortMappings</code> với <code>listenAddress: "127.0.0.1"</code> ngay khi tạo cụm để vừa an toàn trên Wi-Fi công cộng, vừa sẵn sàng cho các bài NodePort/Ingress ở Chương 3.</li>
  <li>Giữ <code>kubectl</code> lệch tối đa ±1 bản minor so với <code>kube-apiserver</code> của cụm (tính tới 06/12/2026, ba bản đang được hỗ trợ là <code>1.35</code>, <code>1.36</code> và <code>1.37</code>).</li>
  <li><code>k9s</code> tăng tốc thao tác soi cụm hằng ngày (<code>:pod</code>, <code>d</code>, <code>y</code>, <code>l</code>, <code>/</code>), còn cờ <code>--readonly</code>, kiểm <code>current-context</code> và tách tệp <code>KUBECONFIG</code> giúp chặn tai nạn xoá nhầm production.</li>
  <li>Dùng <code>kind</code> để học, phát triển cục bộ và chạy test trên CI — tuyệt đối không mang <code>kind</code> lên một con VPS chạy production để giả lập tính sẵn sàng cao.</li>
</ul>

<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Tài liệu chính thức (Kubernetes SIGs)</span><span class="lc-sub">Hướng dẫn cài đặt cho macOS/Windows/Linux, cấu trúc tệp cấu hình (<code>v1alpha4</code>), <code>extraPortMappings</code> và <code>kind load docker-image</code>.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl — Tài liệu tham chiếu chính thức của Kubernetes</span><span class="lc-sub">Hướng dẫn cài đặt, cấu trúc tệp kubeconfig, quản lý context và danh mục lệnh dòng lệnh đầy đủ.</span></span>
</a>
<a class="link-card" href="https://k9scli.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🖥️</span>
  <span class="lc-body"><span class="lc-title">k9s — Giao diện terminal quản lý cụm Kubernetes</span><span class="lc-sub">Cách cài đặt, danh sách phím tắt, chế độ chỉ đọc (<code>--readonly</code>) và đổi màu giao diện phân biệt cụm cục bộ với production.</span></span>
</a>
<a class="link-card" href="https://k3d.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🪶</span>
  <span class="lc-body"><span class="lc-title">k3d — Chạy k3s gọn nhẹ trong Docker</span><span class="lc-sub">Phương án thay thế gọn nhẹ khi máy ít RAM hoặc đội của bạn đang triển khai <code>k3s</code> ở môi trường biên.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Chính sách lệch phiên bản Kubernetes (Version Skew Policy)</span><span class="lc-sub">Quy tắc tương thích ±1 bản minor chính thức giữa <code>kubectl</code>, <code>kube-apiserver</code>, <code>kubelet</code> và các thành phần cụm.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">CVE-2018-1002105 — Lỗ hổng leo thang quyền ở Kubernetes API Server</span><span class="lc-sub">Issue bảo mật chính thức của Kubernetes về lỗi xử lý nâng cấp kết nối trong <code>kube-apiserver</code> cho phép leo thang quyền — cho thấy vì sao không được phơi cổng API server và phải vá kịp thời.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — Cluster architecture in one picture|||0.2 — Kiến trúc cụm trong một hình",
      slug: "k8s-0-2-kien-truc",
      type: "LESSON",
      isFreePreview: true,
      description: "Hiểu trọn kiến trúc cụm Kubernetes gồm Control Plane (API server, etcd, scheduler, controller manager) và Worker Node (kubelet, container runtime, kube-proxy), lần theo đường đi của kubectl apply và kiểm chứng các kịch bản sự cố.",
      content: `${SL('k8s-00-2')}
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.2 · Cluster Architecture</span>
<h2>Control Plane, Worker Nodes, kubelet, and etcd in one picture</h2>
<p class="lead">In <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a> you spun up a 3-node <code>kind</code> cluster (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) and watched Pods appear as if by magic. This lesson opens the hood so Kubernetes stops being a black box: you will see the exact job of every Control Plane and Worker Node component, trace what happens step by step when you run <code>kubectl apply</code>, test what breaks (and what keeps running!) when the Control Plane or a Worker Node dies, and inspect those real processes on your local <code>kind</code> cluster.</p>

<h3>1. The whole cluster in one picture — headquarters (Control Plane) and branches (Worker Nodes)</h3>
<p>Think of a Kubernetes cluster as a <strong>restaurant chain</strong> (the same mental model from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Lesson 0.8</a>, now zoomed inside the building). The chain splits its people into two clearly separated buildings:</p>
<ul>
  <li><strong>Control Plane (Headquarters):</strong> makes decisions, keeps the official ledger of how many chefs every branch must have, checks continuously whether reality matches the ledger, and assigns new work to branches. Headquarters <strong>does not cook food for customers</strong> (by default, regular application Pods are kept off the control-plane node).</li>
  <li><strong>Worker Nodes (Restaurant Branches):</strong> the Linux machines (virtual machines, bare-metal servers, or Docker containers in <code>kind</code>) that actually run your Node.js/Express APIs, Next.js frontends, workers, and containers. Each branch has a local shift manager (<code>kubelet</code>) who takes orders from headquarters, runs the kitchen equipment (<code>containerd</code>), and reports back what is healthy or broken.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Your Laptop / CI</span><span class="lz-v"><code>kubectl</code>, <code>k9s</code>, or Argo CD sends HTTPS requests (REST/JSON) to one single front door: <strong><code>kube-apiserver</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Control Plane (Brain)</span><span class="lz-v"><strong><code>kube-apiserver</code></strong> (the only front door &amp; the only writer to etcd) · <strong><code>etcd</code></strong> (key-value state store using Raft) · <strong><code>kube-scheduler</code></strong> (picks which node gets each new Pod) · <strong><code>kube-controller-manager</code></strong> (reconciliation loops: Deployment, ReplicaSet, Node, EndpointSlice…) · <strong><code>cloud-controller-manager</code></strong> (optional, only on cloud providers like AWS/GCP/Azure).</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Nodes (Muscle)</span><span class="lz-v">Every node runs <strong><code>kubelet</code></strong> (node agent talking to API server and container runtime) · <strong>Container Runtime</strong> (<code>containerd</code> or <code>CRI-O</code> via CRI) · <strong><code>kube-proxy</code></strong> (maintains Service routing rules on the node).</span></div>
  <div class="lz-layer"><span class="lz-k">Cluster Addons (in <code>kube-system</code>)</span><span class="lz-v"><strong>CNI plugin</strong> (e.g., <code>kindnet</code> in <code>kind</code>, Calico, or Cilium — gives every Pod an IP and connects nodes) · <strong>CoreDNS</strong> (internal cluster DNS so Pods reach Services by name).</span></div>
</div>

<div class="callout ok"><p><strong>The golden rule of Kubernetes architecture:</strong> <strong>nobody talks directly to <code>etcd</code> except <code>kube-apiserver</code></strong>, and <strong>control components do not send direct commands to one another — all cluster state flows through <code>kube-apiserver</code></strong>. The scheduler does not SSH into a worker node to start a container; the controller manager does not message the scheduler. Every control component reads from and writes to <code>kube-apiserver</code> (using HTTP <em>watch</em> streams), and <code>kube-apiserver</code> persists the truth into <code>etcd</code>. There are two deliberate exceptions for runtime operations: <code>kube-apiserver</code> opens direct HTTPS connections to <code>kubelet</code> (port <code>10250</code>) to stream <code>kubectl logs</code>, <code>exec</code>, and <code>port-forward</code> (which is also why port <code>10250</code> must be strictly locked down), and on each node <code>kubelet</code> talks directly to the local container runtime over CRI. This hub-and-spoke design is why Kubernetes stays modular, auditable, and resilient when one controller restarts.</p></div>

<h3>2. Inside the Control Plane — the four brains keeping the cluster aligned</h3>
<p>When you inspect the <code>kube-system</code> namespace on your <code>labflow-control-plane</code> node, you will find four core processes working together. Here is exactly what each one owns — and what it deliberately refuses to do:</p>

<h4><code>kube-apiserver</code> — the single front door and gatekeeper</h4>
<p>Every action in Kubernetes — whether from your <code>kubectl</code> terminal, a CI pipeline, <code>kube-scheduler</code>, or <code>kubelet</code> on a worker node — enters through <code>kube-apiserver</code> over HTTPS (typically port <code>6443</code>). Before storing anything, <code>kube-apiserver</code> runs a strict request pipeline:</p>
<ol>
  <li><strong>Authentication (Who are you?):</strong> verifies your client certificate, bearer token, or OIDC identity from <code>kubeconfig</code>.</li>
  <li><strong>Authorization (Are you allowed?):</strong> checks <strong>RBAC</strong> (Role-Based Access Control, covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Lesson 8.1</a>) to verify whether this user or ServiceAccount may create/read/delete that resource in that namespace.</li>
  <li><strong>Admission Control &amp; Validation (Does this pass cluster rules?):</strong> runs mutating and validating admission plugins (injecting defaults, enforcing Pod Security Standards, checking YAML schema).</li>
  <li><strong>Persistence:</strong> writes the validated object into <code>etcd</code> and broadcasts a change event to every component watching that resource type.</li>
</ol>
<p>Because <code>kube-apiserver</code> holds no durable state of its own (all state lives in <code>etcd</code>), production clusters run multiple <code>kube-apiserver</code> replicas behind a load balancer for high availability.</p>

<h4><code>etcd</code> — the cluster's single source of truth</h4>
<p><strong><code>etcd</code></strong> is a distributed, consistent key-value store that holds the <em>entire</em> state of your Kubernetes cluster: every Node, Pod, Deployment, Service, ConfigMap, Secret, and RBAC rule. Think of <code>etcd</code> as the <strong>official corporate ledger</strong>. If a Pod is deleted from <code>etcd</code>, Kubernetes considers it gone; if <code>etcd</code> is lost without a backup, you lose the memory of the entire cluster (even if worker containers are still running temporarily).</p>
<p>To survive a control-plane machine crashing, production clusters run <code>etcd</code> across multiple nodes using the <strong>Raft consensus algorithm</strong> (you will study Raft leader election and log replication in depth in <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Distributed Systems — Lesson 6.3</a> and <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">Lesson 6.5</a>). A Raft cluster can only accept writes when a strict majority — a <strong>quorum</strong> of <code>floor(N / 2) + 1</code> members — is alive and reachable:</p>
<ul>
  <li><strong>1 member</strong> (like your laptop's <code>kind</code> cluster): quorum = 1, tolerates <strong>0</strong> failures. Fine for learning, never for production HA.</li>
  <li><strong>3 members:</strong> quorum = 2, tolerates <strong>1</strong> failure. The standard production baseline.</li>
  <li><strong>5 members:</strong> quorum = 3, tolerates <strong>2</strong> failures. Used in large critical clusters.</li>
  <li><strong>Why never 2 or 4 members?</strong> With 2 members, quorum is 2 — losing 1 member freezes the cluster (no better than 1 member, yet twice the failure surface!). With 4 members, quorum is 3 — it still only tolerates 1 failure like a 3-member cluster while adding extra replication overhead. Always choose an <strong>odd</strong> number (3 or 5).</li>
</ul>
<p><strong>Security fact you must remember:</strong> by default, <code>etcd</code> stores <code>Secret</code> objects <strong>unencrypted</strong> — anyone who can read the <code>etcd</code> data store or backups can read every database password and API key directly. The <strong>base64</strong> strings you see in YAML or API responses are only text encoding, not encryption either. To protect Secrets on disk, the cluster must enable <strong>Encryption at Rest</strong> (<code>EncryptionConfiguration</code>, detailed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Lesson 4.2</a> and in the upcoming <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-5-etcd-secret">Cloud &amp; Container Security — Lesson 7.5</a>).</p>

<h4><code>kube-scheduler</code> — the seating host who picks a node</h4>
<p>Whenever a new Pod exists in <code>etcd</code> with an empty <code>spec.nodeName</code> (status <code>Pending</code>), <code>kube-scheduler</code> notices it through its watch stream and runs a two-phase algorithm:</p>
<ol>
  <li><strong>Filtering (Predicates):</strong> eliminates every node that <em>cannot</em> host the Pod — for example, nodes whose status is <code>NotReady</code>, nodes that do not have enough unallocated CPU or RAM to satisfy the Pod's <code>requests</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Lesson 6.2</a>), or nodes carrying a <code>NoSchedule</code> <strong>taint</strong> (like <code>labflow-control-plane</code>'s <code>node-role.kubernetes.io/control-plane:NoSchedule</code>) that the Pod does not tolerate.</li>
  <li><strong>Scoring (Priorities):</strong> ranks the remaining feasible nodes (spreading replicas across nodes, balancing free resources, respecting affinity rules) and picks the highest-scoring node.</li>
</ol>
<p>Then <code>kube-scheduler</code> sends a <strong>Binding</strong> update back to <code>kube-apiserver</code> setting <code>spec.nodeName: labflow-worker</code>. Crucially, <strong>the scheduler never starts a container</strong> — it only assigns the seat.</p>

<h4><code>kube-controller-manager</code> — the swarm of reconciliation loops</h4>
<p>A <strong>controller</strong> is a non-stop control loop that watches <em>desired state</em> versus <em>actual state</em> and takes one small step to close the gap. Rather than running dozens of separate binaries, Kubernetes packages its built-in core controllers into one process called <code>kube-controller-manager</code>:</p>
<ul>
  <li><strong>Deployment &amp; ReplicaSet controllers:</strong> when you ask for <code>replicas: 2</code>, they create two Pod objects (and create replacements if one dies — covered deeply in <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Lesson 2.1</a>).</li>
  <li><strong>Node controller:</strong> watches node heartbeats (Leases); if a worker stops reporting, it marks the node <code>NotReady</code> and applies taints so unreachable Pods are eventually evicted.</li>
  <li><strong>EndpointSlice controller:</strong> keeps the list of ready Pod IPs synchronized for every <code>Service</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a>).</li>
  <li><strong>Job / CronJob &amp; ServiceAccount controllers:</strong> run one-off or scheduled tasks and create default identities for namespaces.</li>
</ul>

<h4><code>cloud-controller-manager</code> — the optional cloud bridge</h4>
<p>On managed or cloud-hosted clusters (AWS EKS, GCP GKE, Azure AKS), an additional component — <code>cloud-controller-manager</code> — talks to the cloud provider's API to provision external load balancers, configure network routes between nodes, and verify whether a silent worker VM was actually terminated (attaching cloud block disks is handled separately by CSI drivers together with the attach/detach controller, not by CCM). On your local <code>kind</code> cluster, there is no cloud provider, so <code>cloud-controller-manager</code> does not run.</p>

<table>
  <thead>
    <tr><th>Control Plane component</th><th>Restaurant analogy</th><th>Touches <code>etcd</code> directly?</th><th>Starts containers?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>kube-apiserver</code></strong></td><td>Front desk &amp; security gate</td><td><strong>Yes (the ONLY one)</strong></td><td>No</td></tr>
    <tr><td><strong><code>etcd</code></strong></td><td>Official chain ledger (vault)</td><td>It <em>is</em> the ledger</td><td>No</td></tr>
    <tr><td><strong><code>kube-scheduler</code></strong></td><td>Seating host assigning orders to branches</td><td>No (via API server)</td><td>No</td></tr>
    <tr><td><strong><code>kube-controller-manager</code></strong></td><td>Operations managers checking headcount &amp; branch health</td><td>No (via API server)</td><td>No</td></tr>
    <tr><td><strong><code>cloud-controller-manager</code></strong></td><td>External contractor calling landlord/utilities (cloud only)</td><td>No (via API server)</td><td>No</td></tr>
  </tbody>
</table>

<h3>3. Inside a Worker Node — where your containers actually run</h3>
<p>Once the Control Plane has written "Pod <code>labflow-api-xyz</code> belongs on <code>labflow-worker</code>" into <code>etcd</code>, the Worker Node takes over. Three components live on every Worker Node, supported by cluster-wide network and DNS addons:</p>

<h4><code>kubelet</code> — the branch manager on every node</h4>
<p><strong><code>kubelet</code></strong> is the primary node agent. Notice a crucial architectural detail that catches many beginners off guard: <strong><code>kubelet</code> runs directly as an OS-level service (usually managed by <code>systemd</code>), NOT as a Kubernetes Pod</strong>. Why? Because something has to start the Pods in the first place! Even on a <code>kubeadm</code>/<code>kind</code> control-plane node, <code>kubelet</code> starts first, reads static YAML files from <code>/etc/kubernetes/manifests/</code>, and launches <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, and <code>kube-controller-manager</code> as <strong>Static Pods</strong>.</p>
<p>On every Worker Node, <code>kubelet</code> continuously:</p>
<ul>
  <li>Registers the node with <code>kube-apiserver</code> and sends periodic heartbeats (Node Leases) reporting CPU/RAM capacity and node health.</li>
  <li>Watches <code>kube-apiserver</code> for Pods whose <code>spec.nodeName</code> matches its own node name.</li>
  <li>Translates each Pod spec into calls to the local container runtime via <strong>CRI</strong> (pull image, create Pod sandbox, mount volumes, start containers).</li>
  <li>Executes container health checks (liveness, readiness, startup probes — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Lesson 6.1</a>) and reports the latest <code>Pod.status</code> back to <code>kube-apiserver</code>.</li>
</ul>

<h4>Container Runtime (<code>containerd</code> / <code>CRI-O</code>) — the kitchen stove</h4>
<p><code>kubelet</code> does not unpack container image layers or configure Linux kernel namespaces itself. Instead, it speaks a standard gRPC protocol called <strong>CRI (Container Runtime Interface)</strong> to a container runtime — most commonly <strong><code>containerd</code></strong> (used by <code>kind</code>, EKS, GKE) or <strong><code>CRI-O</code></strong>. Remember the milestone from Kubernetes <strong>1.24 (2022)</strong>: Kubernetes removed <code>dockershim</code>, so Docker Engine is no longer a direct Kubernetes runtime. However, images you build with <code>docker build</code> follow the open OCI image format and run identically on <code>containerd</code> and <code>CRI-O</code>.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker — Lesson 1.5: Who really runs the container</a> and <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Operating Systems for Developers — Lesson 12.2: cgroup v2 by hand</a>: how <code>containerd</code> hands off to <code>runc</code>, and how the Linux kernel isolates each container with namespaces and enforces CPU/RAM ceilings with <code>cgroup v2</code>. We do not re-teach kernel primitives here — in Kubernetes, <code>kubelet</code> simply sits one layer above <code>containerd</code>, translating YAML manifests into CRI calls.</p></div>

<h4><code>kube-proxy</code> — the node's Service traffic directory</h4>
<p>Pods come and go, and every replacement Pod receives a brand-new IP address. A Kubernetes <code>Service</code> provides one stable virtual IP (<code>ClusterIP</code>). On each node, <strong><code>kube-proxy</code></strong> watches <code>Service</code> and <code>EndpointSlice</code> objects from <code>kube-apiserver</code> and programs local Linux networking rules (such as <code>iptables</code>, <code>IPVS</code>, or <code>nftables</code> — or is replaced entirely in eBPF-based CNI plugins like Cilium) so packets addressed to the Service virtual IP are forwarded to one of the healthy backing Pods. We unpack Services and DNS in <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Lesson 3.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Lesson 3.2</a>.</p>

<h4>Two cluster addons you will immediately see in <code>kube-system</code></h4>
<ul>
  <li><strong>CNI plugin (Container Network Interface):</strong> Kubernetes deliberately delegates Pod IP allocation and cross-node routing to a pluggable CNI driver — <code>kindnet</code> in <code>kind</code>, or Calico / Cilium / Flannel in production clusters. Without a healthy CNI plugin, nodes stay <code>NotReady</code> and Pods cannot talk across nodes.</li>
  <li><strong>CoreDNS:</strong> runs as Pods inside <code>kube-system</code> and answers internal DNS queries so your frontend Pod can call <code>http://labflow-api</code> without hardcoding any IP address.</li>
</ul>

<h4>Where you are in the cluster — from systemd to your Express process</h4>
<p>Zooming vertically into a single <strong>Worker Node</strong> (read from top to bottom: who starts and supervises whom) makes the ownership chain unmistakable:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Host OS (<code>systemd</code>)</span><span class="lz-v">On every node, Linux <code>systemd</code> starts and supervises two host daemons: <code>containerd</code> and <code>kubelet</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. <code>kubelet</code> &amp; <code>kube-proxy</code></span><span class="lz-v"><code>kubelet</code> watches Pod assignments from <code>kube-apiserver</code> over HTTPS and calls <code>containerd</code> over a local Unix socket (CRI). <code>kube-proxy</code> programs Service forwarding rules in the kernel.</span></div>
  <div class="lz-layer"><span class="lz-k">3. <code>containerd</code> + <code>runc</code> + CNI</span><span class="lz-v"><code>containerd</code> pulls OCI image layers, asks the CNI plugin for a Pod IP from the node's CIDR, and invokes <code>runc</code> to spawn container processes.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Linux Kernel</span><span class="lz-v">Isolates each container with namespaces (PID, net, mount) and enforces CPU/RAM ceilings with <code>cgroup v2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Your App Process</span><span class="lz-v">Your Node.js/Express or Nginx server runs as an ordinary Linux process inside those kernel boundaries.</span></div>
</div>

<div class="callout ok"><p><strong>Separate branch — only on Control Plane nodes (<code>labflow-control-plane</code>):</strong> regular Worker Nodes do <strong>not</strong> run Control Plane Static Pods. On a <code>kubeadm</code>/<code>kind</code> control-plane node, the same <code>systemd</code> → <code>kubelet</code> → <code>containerd</code>/<code>runc</code> stack has one extra job: <code>kubelet</code> also watches local manifest files in <code>/etc/kubernetes/manifests/*.yaml</code> and keeps <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, and <code>kube-controller-manager</code> running as <strong>Static Pods</strong>.</p></div>

<h3>4. The 6-step journey of a single <code>kubectl apply</code></h3>
<p>Now connect every piece into motion. Suppose you run <code>kubectl apply -f labflow-api.yaml</code> declaring a Deployment with <code>replicas: 2</code> and image <code>nginx:1.27</code>. Watch how work passes like a relay baton — <strong>always through <code>kube-apiserver</code></strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t"><code>kubectl</code> → API server</span><span class="lz-d"><code>kubectl</code> reads your <code>kubeconfig</code>, serializes <code>labflow-api.yaml</code>, and sends an authenticated HTTPS request to <code>kube-apiserver</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Validate &amp; write <code>etcd</code></span><span class="lz-d"><code>kube-apiserver</code> runs AuthN → RBAC AuthZ → Admission → Schema check, stores the Deployment in <code>etcd</code>, and replies <code>201 Created</code>. Zero containers are running yet!</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Controllers reconcile</span><span class="lz-d">Deployment controller sees the new Deployment and creates a ReplicaSet; ReplicaSet controller sees 0/2 Pods and creates two <code>Pending</code> Pod objects (with empty <code>nodeName</code>) via API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Scheduler binds nodes</span><span class="lz-d"><code>kube-scheduler</code> filters out <code>labflow-control-plane</code> (<code>NoSchedule</code> taint), scores <code>labflow-worker</code> and <code>labflow-worker2</code>, and writes each Pod's <code>spec.nodeName</code> back through API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t"><code>kubelet</code> starts containers</span><span class="lz-d">Each worker's <code>kubelet</code> sees its assigned Pod, calls <code>containerd</code> via CRI to pull <code>nginx:1.27</code>, assigns a Pod IP via CNI, starts the container, and reports <code>Running</code> to API server.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t"><code>kube-proxy</code> updates routes</span><span class="lz-d">Only when a matching <code>Service</code> exists (such as <code>labflow-svc.yaml</code>): once Pods become Ready, EndpointSlice controller adds their IPs to the <code>labflow-api</code> Service, and <code>kube-proxy</code> on every node updates forwarding rules.</span></div>
</div>

<p>That relay explains something that puzzles every newcomer: <code>kubectl apply</code> returns in less than a second saying <code>deployment.apps/labflow-api created</code> <strong>even if the container image name has a typo and will never start</strong>. Why? Because <code>kubectl apply</code> only waited for Step 2 (the desired state was accepted and saved to <code>etcd</code>). Steps 3–6 happen asynchronously in the background.</p>

<h3>5. Hands-on walkthrough — tracing API server, etcd quorum, and node failures</h3>
<div class="callout warn"><p><strong>Before you run the Node scripts below:</strong> create the folder <code>chay/k8s-0-2-kien-truc/</code> in your project root and save each YAML and <code>.mjs</code> file under its exact path. Run commands from your <strong>project root</strong> with Node.js 22+ and <code>js-yaml</code> v4 installed (<code>npm install js-yaml@4</code>). All verbatim <code>.out</code> outputs in this section were captured on the authoring machine (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code> client-only, <code>js-yaml 4.2.0</code>) — your machine's versions may differ.</p></div>

<h4>Step 1 — Generate a real Deployment manifest with <code>kubectl</code> client (no cluster needed)</h4>
<p>Even without a live cluster, <code>kubectl</code> can build syntactically valid manifests on the client side using <code>--dry-run=client -o yaml</code>. Notice we pass an empty <code>KUBECONFIG</code> so <code>kubectl</code> never touches any cluster:</p>
<pre><code class="language-bash">KUBECONFIG=tmp/kubeconfig-trong kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 --port=80 --dry-run=client -o yaml</code></pre>
<div class="out">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}</div>
<p>Notice the final line <code>status: {}</code> — you only fill in <code>spec</code> (desired state); the Control Plane and <code>kubelet</code> continuously overwrite <code>status</code> (actual state).</p>

<h4>Step 2 — Define your 3-node cluster topology (<code>cluster-topology.yaml</code>)</h4>
<p>Save this file at <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>. Both simulations below read this exact YAML file using <code>js-yaml</code>, so later you can edit <code>taints</code>, <code>etcdMembers</code>, or node RAM and re-run to watch architecture decisions change live:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-2-kien-truc/cluster-topology.yaml</span>
<span class="tok-comment"># 3-node LabFlow cluster topology used by Lesson 0.2 architecture simulations</span>
clusterName: labflow
etcdMembers: 3
defaultNotReadyTolerationSeconds: 300
nodes:
  - name: labflow-control-plane
    role: control-plane
    status: Ready
    podCidr: 10.244.0.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints:
      - key: node-role.kubernetes.io/control-plane
        effect: NoSchedule
    runningPods:
      - kube-apiserver-labflow-control-plane
      - etcd-labflow-control-plane
      - kube-scheduler-labflow-control-plane
      - kube-controller-manager-labflow-control-plane
  - name: labflow-worker
    role: worker
    status: Ready
    podCidr: 10.244.1.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints: []
    runningPods: []
  - name: labflow-worker2
    role: worker
    status: Ready
    podCidr: 10.244.2.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints: []
    runningPods: []</code></pre>

<h4>Step 3 — Trace the 6-step relay from <code>kubectl</code> to <code>kube-proxy</code></h4>
<p>Save this script at <code>chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code>. It generates real <code>labflow-api.yaml</code> and <code>labflow-svc.yaml</code> manifests via <code>kubectl --dry-run=client</code>, validates them with <code>js-yaml</code>, and traces every <code>etcd</code> revision increment as each component watches <code>kube-apiserver</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</span>
<span class="tok-comment">// Generate real manifests with kubectl client (--dry-run=client), validate with js-yaml,</span>
<span class="tok-comment">// then simulate the 6-step journey of kubectl apply through Control Plane and Worker Nodes.</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-2-kien-truc';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

<span class="tok-comment">// 1. Generate real manifests with kubectl client (no cluster required)</span>
const deployYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { encoding: 'utf8', env }
);
const svcYaml = execFileSync(
  'kubectl',
  [
    'create', 'service', 'clusterip', 'labflow-api',
    '--tcp=80:80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { encoding: 'utf8', env }
);

const deployPath = path.join(dir, 'labflow-api.yaml');
const svcPath = path.join(dir, 'labflow-svc.yaml');
fs.writeFileSync(deployPath, deployYaml);
fs.writeFileSync(svcPath, svcYaml);

const deployObj = yaml.load(fs.readFileSync(deployPath, 'utf8'));
const svcObj = yaml.load(fs.readFileSync(svcPath, 'utf8'));
const topo = yaml.load(fs.readFileSync(path.join(dir, 'cluster-topology.yaml'), 'utf8'));

console.log('=== PHẦN 1: KIỂM CHỨNG MANIFEST SINH BẰNG KUBECTL CLIENT ===');
console.log(
  '1) ' + deployPath + ' -&gt; ' + deployObj.apiVersion + ' | ' + deployObj.kind +
  ' | name=' + deployObj.metadata.name +
  ' | replicas=' + deployObj.spec.replicas +
  ' | image=' + deployObj.spec.template.spec.containers[0].image
);
console.log(
  '2) ' + svcPath + ' -&gt; ' + svcObj.apiVersion + ' | ' + svcObj.kind +
  ' | name=' + svcObj.metadata.name +
  ' | type=' + svcObj.spec.type +
  ' | port=' + svcObj.spec.ports[0].port
);
console.log(
  '3) ' + path.join(dir, 'cluster-topology.yaml') + ' -&gt; cluster=' + topo.clusterName +
  ' | nodes=' + topo.nodes.length
);

<span class="tok-comment">// 2. Simulate the 6-step architecture relay</span>
console.log('');
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/');
console.log('Phạm vi: giữ đúng vai trò từng thành phần &amp; luồng watch qua kube-apiserver; bỏ qua TLS, protobuf, mạng CNI thật.');

let etcdRevision = 100;
const etcdStore = new Map();
function writeEtcd(key, value, writer) {
  etcdRevision += 1;
  etcdStore.set(key, { revision: etcdRevision, value });
  console.log('  [etcd] rev=' + etcdRevision + ' &lt;- ' + writer + ' ghi ' + key);
}

const appName = deployObj.metadata.name;
const desiredReplicas = deployObj.spec.replicas;
const image = deployObj.spec.template.spec.containers[0].image;
const podRequestCpu = 250;
const podRequestMem = 256;

console.log('');
console.log('--- Bước 1 &amp; 2: kubectl -&gt; kube-apiserver -&gt; etcd ---');
console.log('[kubectl] Đọc kubeconfig, gửi HTTP POST Deployment/' + appName + ' (replicas=' + desiredReplicas + ') tới kube-apiserver.');
console.log('[kube-apiserver] AuthN (client cert) OK -&gt; AuthZ (RBAC) OK -&gt; Admission &amp; Schema validation OK.');
writeEtcd('/registry/deployments/default/' + appName, { replicas: desiredReplicas, image }, 'kube-apiserver');
console.log('[kube-apiserver] Trả HTTP 201 Created cho kubectl. (Chú ý: CHƯA có container nào chạy!)');

console.log('');
console.log('--- Bước 3: kube-controller-manager (vòng điều hoà) ---');
console.log('[Deployment controller] Watch thấy Deployment/' + appName + ' -&gt; tạo ReplicaSet/' + appName + '-rs1 (replicas=' + desiredReplicas + ').');
writeEtcd('/registry/replicasets/default/' + appName + '-rs1', { replicas: desiredReplicas }, 'kube-apiserver (cho controller-manager)');
const pods = [];
for (let i = 1; i &lt;= desiredReplicas; i += 1) {
  const podName = appName + '-rs1-sim' + i;
  const pod = { name: podName, phase: 'Pending', nodeName: null, ip: null };
  pods.push(pod);
  console.log('[ReplicaSet controller] Mong muốn ' + desiredReplicas + ', hiện có ' + (i - 1) + ' -&gt; tạo Pod/' + podName + ' (nodeName=trống, phase=Pending).');
  writeEtcd('/registry/pods/default/' + podName, { ...pod }, 'kube-apiserver (cho controller-manager)');
}

console.log('');
console.log('--- Bước 4: kube-scheduler (Lọc -&gt; Chấm điểm -&gt; Binding) ---');
const assignedCount = new Map(topo.nodes.map((n) =&gt; [n.name, n.runningPods.length]));
for (const pod of pods) {
  console.log('[kube-scheduler] Watch thấy Pod/' + pod.name + ' chưa có spec.nodeName.');
  const candidates = [];
  for (const node of topo.nodes) {
    const hasControlTaint = node.taints.some((t) =&gt; t.effect === 'NoSchedule');
    if (node.status !== 'Ready') {
      console.log('  Lọc LOẠI ' + node.name + ': trạng thái ' + node.status);
      continue;
    }
    if (hasControlTaint) {
      console.log('  Lọc LOẠI ' + node.name + ': có taint NoSchedule (Pod không có toleration)');
      continue;
    }
    if (node.allocatableCpuMilli &lt; podRequestCpu || node.allocatableMemMi &lt; podRequestMem) {
      console.log('  Lọc LOẠI ' + node.name + ': không đủ tài nguyên');
      continue;
    }
    candidates.push(node);
  }
  candidates.sort((a, b) =&gt; assignedCount.get(a.name) - assignedCount.get(b.name));
  const chosen = candidates[0];
  pod.nodeName = chosen.name;
  assignedCount.set(chosen.name, assignedCount.get(chosen.name) + 1);
  console.log('  Chấm điểm -&gt; CHỌN ' + chosen.name + ' (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:');
  writeEtcd('/registry/pods/default/' + pod.name, { ...pod }, 'kube-apiserver (cho kube-scheduler)');
}

console.log('');
console.log('--- Bước 5: kubelet + containerd trên từng Worker Node ---');
const nodeByName = new Map(topo.nodes.map((n) =&gt; [n.name, n]));
const ipCounterByNode = new Map();
for (const pod of pods) {
  const node = nodeByName.get(pod.nodeName);
  const cidrPrefix = node.podCidr.split('.').slice(0, 3).join('.') + '.';
  const ipSuffix = ipCounterByNode.get(pod.nodeName) ?? 11;
  ipCounterByNode.set(pod.nodeName, ipSuffix + 1);
  pod.ip = cidrPrefix + ipSuffix;
  pod.phase = 'Running';
  console.log('[kubelet@' + pod.nodeName + '] Watch thấy Pod/' + pod.name + ' được gán cho mình.');
  console.log('  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh ' + image + ', cấp IP ' + pod.ip + ' (dải ' + node.podCidr + ') qua CNI, khởi chạy container.');
  console.log('  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):');
  writeEtcd('/registry/pods/default/' + pod.name, { ...pod }, 'kube-apiserver (cho kubelet@' + pod.nodeName + ')');
}

console.log('');
console.log('--- Bước 6: EndpointSlice controller &amp; kube-proxy (khi đã có Service/' + svcObj.metadata.name + ') ---');
const endpoints = pods.map((p) =&gt; p.ip + ':80');
writeEtcd('/registry/endpointslices/default/' + svcObj.metadata.name, { endpoints }, 'kube-apiserver (cho controller-manager)');
for (const node of topo.nodes.filter((n) =&gt; n.role === 'worker')) {
  console.log('[kube-proxy@' + node.name + '] Cập nhật quy tắc chuyển tiếp Service/' + svcObj.metadata.name + ':80 -&gt; [' + endpoints.join(', ') + '].');
}
console.log('HOÀN TẤT: etcd ở revision ' + etcdRevision + '; mọi trạng thái cụm đều đi qua kube-apiserver.');</code></pre>
<p>Run it from your project root:</p>
<pre><code class="language-bash">node chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code></pre>
<div class="out">=== PHẦN 1: KIỂM CHỨNG MANIFEST SINH BẰNG KUBECTL CLIENT ===
1) chay/k8s-0-2-kien-truc/labflow-api.yaml -&gt; apps/v1 | Deployment | name=labflow-api | replicas=2 | image=nginx:1.27
2) chay/k8s-0-2-kien-truc/labflow-svc.yaml -&gt; v1 | Service | name=labflow-api | type=ClusterIP | port=80
3) chay/k8s-0-2-kien-truc/cluster-topology.yaml -&gt; cluster=labflow | nodes=3

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/
Phạm vi: giữ đúng vai trò từng thành phần &amp; luồng watch qua kube-apiserver; bỏ qua TLS, protobuf, mạng CNI thật.

--- Bước 1 &amp; 2: kubectl -&gt; kube-apiserver -&gt; etcd ---
[kubectl] Đọc kubeconfig, gửi HTTP POST Deployment/labflow-api (replicas=2) tới kube-apiserver.
[kube-apiserver] AuthN (client cert) OK -&gt; AuthZ (RBAC) OK -&gt; Admission &amp; Schema validation OK.
  [etcd] rev=101 &lt;- kube-apiserver ghi /registry/deployments/default/labflow-api
[kube-apiserver] Trả HTTP 201 Created cho kubectl. (Chú ý: CHƯA có container nào chạy!)

--- Bước 3: kube-controller-manager (vòng điều hoà) ---
[Deployment controller] Watch thấy Deployment/labflow-api -&gt; tạo ReplicaSet/labflow-api-rs1 (replicas=2).
  [etcd] rev=102 &lt;- kube-apiserver (cho controller-manager) ghi /registry/replicasets/default/labflow-api-rs1
[ReplicaSet controller] Mong muốn 2, hiện có 0 -&gt; tạo Pod/labflow-api-rs1-sim1 (nodeName=trống, phase=Pending).
  [etcd] rev=103 &lt;- kube-apiserver (cho controller-manager) ghi /registry/pods/default/labflow-api-rs1-sim1
[ReplicaSet controller] Mong muốn 2, hiện có 1 -&gt; tạo Pod/labflow-api-rs1-sim2 (nodeName=trống, phase=Pending).
  [etcd] rev=104 &lt;- kube-apiserver (cho controller-manager) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 4: kube-scheduler (Lọc -&gt; Chấm điểm -&gt; Binding) ---
[kube-scheduler] Watch thấy Pod/labflow-api-rs1-sim1 chưa có spec.nodeName.
  Lọc LOẠI labflow-control-plane: có taint NoSchedule (Pod không có toleration)
  Chấm điểm -&gt; CHỌN labflow-worker (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:
  [etcd] rev=105 &lt;- kube-apiserver (cho kube-scheduler) ghi /registry/pods/default/labflow-api-rs1-sim1
[kube-scheduler] Watch thấy Pod/labflow-api-rs1-sim2 chưa có spec.nodeName.
  Lọc LOẠI labflow-control-plane: có taint NoSchedule (Pod không có toleration)
  Chấm điểm -&gt; CHỌN labflow-worker2 (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:
  [etcd] rev=106 &lt;- kube-apiserver (cho kube-scheduler) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 5: kubelet + containerd trên từng Worker Node ---
[kubelet@labflow-worker] Watch thấy Pod/labflow-api-rs1-sim1 được gán cho mình.
  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh nginx:1.27, cấp IP 10.244.1.11 (dải 10.244.1.0/24) qua CNI, khởi chạy container.
  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):
  [etcd] rev=107 &lt;- kube-apiserver (cho kubelet@labflow-worker) ghi /registry/pods/default/labflow-api-rs1-sim1
[kubelet@labflow-worker2] Watch thấy Pod/labflow-api-rs1-sim2 được gán cho mình.
  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh nginx:1.27, cấp IP 10.244.2.11 (dải 10.244.2.0/24) qua CNI, khởi chạy container.
  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):
  [etcd] rev=108 &lt;- kube-apiserver (cho kubelet@labflow-worker2) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 6: EndpointSlice controller &amp; kube-proxy (khi đã có Service/labflow-api) ---
  [etcd] rev=109 &lt;- kube-apiserver (cho controller-manager) ghi /registry/endpointslices/default/labflow-api
[kube-proxy@labflow-worker] Cập nhật quy tắc chuyển tiếp Service/labflow-api:80 -&gt; [10.244.1.11:80, 10.244.2.11:80].
[kube-proxy@labflow-worker2] Cập nhật quy tắc chuyển tiếp Service/labflow-api:80 -&gt; [10.244.1.11:80, 10.244.2.11:80].
HOÀN TẤT: etcd ở revision 109; mọi trạng thái cụm đều đi qua kube-apiserver.</div>
<p><strong>Look closely at revisions 101 through 109:</strong> every single write to <code>etcd</code> — whether requested by <code>kubectl</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code>, or <code>kubelet</code> — was executed <em>by</em> <code>kube-apiserver</code>. Notice two realistic details in Step 5: each worker allocates Pod IPs from its own per-node CIDR (<code>10.244.1.x</code> on <code>labflow-worker</code>, <code>10.244.2.x</code> on <code>labflow-worker2</code>), and even though <code>kubelet</code> updates status through the API <code>/status</code> subresource, <code>kube-apiserver</code> persists the update into the <strong>same Pod key</strong> (<code>/registry/pods/default/…</code>) in <code>etcd</code>.</p>

<h4>Step 4 — Simulate three architectural failure scenarios (<code>02-etcd-quorum-and-failure-sim.mjs</code>)</h4>
<p>Save this second script at <code>chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code>. It reads both <code>cluster-topology.yaml</code> and the real <code>labflow-api.yaml</code> generated in Step 3 to test <code>etcd</code> quorum math, a temporary Control Plane outage, and a sudden Worker Node power loss:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</span>
<span class="tok-comment">// Simulate 3 core "What if?" architecture questions:</span>
<span class="tok-comment">// (A) etcd quorum (Raft) for 1..5 members</span>
<span class="tok-comment">// (B) Temporary Control Plane outage</span>
<span class="tok-comment">// (C) Sudden Worker Node power loss and the tolerationSeconds window (default 300s = 5 min)</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const topo = yaml.load(fs.readFileSync('chay/k8s-0-2-kien-truc/cluster-topology.yaml', 'utf8'));
const deploy = yaml.load(fs.readFileSync('chay/k8s-0-2-kien-truc/labflow-api.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/ và https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/');
console.log('Phạm vi: mô phỏng quy tắc toán học quorum Raft và cửa sổ tolerationSeconds=' + topo.defaultNotReadyTolerationSeconds + 's; bỏ qua độ trễ mạng/phân vùng thực tế.');

console.log('');
console.log('=== THÍ NGHIỆM A: QUORUM CỦA ETCD (KHO TRẠNG THÁI DÙNG RAFT) ===');
console.log('Số nút etcd | Quorum cần sống | Chịu mất tối đa | Ghi chú kiến trúc');
for (const n of [1, 2, 3, 4, 5]) {
  const quorum = Math.floor(n / 2) + 1;
  const faultTol = n - quorum;
  let note = 'Ổn định cho production';
  if (n === 1) note = 'Chỉ dùng học/dev (mất 1 là sập)';
  else if (n === 2) note = 'KHÔNG chịu lỗi tốt hơn 1 nút (vẫn chịu mất 0)';
  else if (n === 4) note = 'Chịu mất tối đa 1 như 3 nút nhưng chậm ghi hơn';
  console.log(
    String(n).padEnd(11) + ' | ' +
    String(quorum).padEnd(15) + ' | ' +
    String(faultTol).padEnd(15) + ' | ' + note
  );
}
const curQuorum = Math.floor(topo.etcdMembers / 2) + 1;
console.log('-&gt; Theo cluster-topology.yaml (etcdMembers=' + topo.etcdMembers + '): cần tối thiểu ' + curQuorum + ' nút sống; chịu mất tối đa ' + (topo.etcdMembers - curQuorum) + ' nút.');

console.log('');
console.log('=== THÍ NGHIỆM B: NẾU CONTROL PLANE CHẾT TẠM THỜI THÌ SAO? ===');
const runningPods = [
  { name: deploy.metadata.name + '-sim1', node: 'labflow-worker', status: 'Running', servingHttp: true },
  { name: deploy.metadata.name + '-sim2', node: 'labflow-worker2', status: 'Running', servingHttp: true },
];
let controlPlaneUp = false;
console.log('Sự kiện: kube-apiserver ngừng phản hồi (controlPlaneUp=' + controlPlaneUp + ').');
console.log('1) Khách gọi HTTP tới Service/' + deploy.metadata.name + ' -&gt; ' +
  runningPods.filter((p) =&gt; p.servingHttp).map((p) =&gt; p.name + '@' + p.node + ' (200 OK)').join(', '));
console.log('   =&gt; Ứng dụng VẪN CHẠY vì lưu lượng dữ liệu (data plane) đi thẳng tới Pod, không qua kube-apiserver.');
console.log('2) Lập trình viên chạy lệnh kubectl scale deployment/' + deploy.metadata.name + ' --replicas=3:');
console.log('   =&gt; THẤT BẠI (không thể ghi trạng thái mới vào etcd khi kube-apiserver tắt).');
console.log('3) Giả sử Pod ' + runningPods[0].name + ' mất hẳn (ví dụ nút ' + runningPods[0].node + ' hỏng hoặc Pod bị xoá):');
runningPods[0].status = 'Lost';
runningPods[0].servingHttp = false;
console.log('   =&gt; Lưu ý: nếu chỉ tiến trình container crash trên nút còn khoẻ, kubelet VẪN tự khởi động lại container tại chỗ theo restartPolicy.');
console.log('   =&gt; Nhưng khi Pod mất hẳn, KHÔNG có ReplicaSet controller tạo Pod thay, không xếp lại sang nút khác và không cập nhật EndpointSlice; cụm chỉ còn 1/' + deploy.spec.replicas + ' bản sống cho tới khi Control Plane khôi phục.');

console.log('');
console.log('=== THÍ NGHIỆM C: MỘT WORKER NODE MẤT ĐIỆN ĐỘT NGỘT (tolerationSeconds=' + topo.defaultNotReadyTolerationSeconds + 's) ===');
controlPlaneUp = true;
const tolerationSec = topo.defaultNotReadyTolerationSeconds;
const worker1 = topo.nodes.find((n) =&gt; n.name === 'labflow-worker');
const worker2 = topo.nodes.find((n) =&gt; n.name === 'labflow-worker2');
console.log('t = 0s: ' + worker1.name + ' mất điện. kubelet ngừng gửi heartbeat.');
console.log('t = T0 (sau vài chục giây tuỳ cấu hình): Node controller đổi ' + worker1.name + ' -&gt; NotReady và gắn taint node.kubernetes.io/unreachable:NoExecute.');
const checkpoints = [
  Math.floor(tolerationSec / 3),
  Math.floor((tolerationSec * 2) / 3),
].filter((sec, idx, arr) =&gt; sec &gt; 0 &amp;&amp; sec &lt; tolerationSec &amp;&amp; arr.indexOf(sec) === idx);
for (const sec of checkpoints) {
  console.log('t = T0 + ' + sec + 's: Pod ' + deploy.metadata.name + '-sim1 vẫn còn gắn với ' + worker1.name + ' (mới qua ' + sec + 's / ' + tolerationSec + 's). CHƯA tạo Pod thay.');
}
const tolerationMins = tolerationSec % 60 === 0
  ? String(tolerationSec / 60)
  : (tolerationSec / 60).toFixed(1);
const minsLabel = tolerationSec &gt;= 60 ? ' (' + tolerationMins + ' phút)' : '';
console.log('t = T0 + ' + tolerationSec + 's: Hết cửa sổ tolerationSeconds=' + tolerationSec + 's' + minsLabel + '!');
console.log('  -&gt; Node controller đánh dấu đuổi (evict) Pod ' + deploy.metadata.name + '-sim1 khỏi ' + worker1.name + '.');
console.log('  -&gt; ReplicaSet controller thấy số Pod sẵn sàng giảm xuống 1/' + deploy.spec.replicas + ' -&gt; tạo Pod mới ' + deploy.metadata.name + '-sim3.');
console.log('  -&gt; kube-scheduler lọc bỏ ' + worker1.name + ' (NotReady) và labflow-control-plane (taint NoSchedule) -&gt; chọn ' + worker2.name + '.');
console.log('  -&gt; kubelet@' + worker2.name + ' gọi containerd dựng ' + deploy.metadata.name + '-sim3 -&gt; Running (đủ 2/' + deploy.spec.replicas + ' bản).');</code></pre>
<p>Run it:</p>
<pre><code class="language-bash">node chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/ và https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Phạm vi: mô phỏng quy tắc toán học quorum Raft và cửa sổ tolerationSeconds=300s; bỏ qua độ trễ mạng/phân vùng thực tế.

=== THÍ NGHIỆM A: QUORUM CỦA ETCD (KHO TRẠNG THÁI DÙNG RAFT) ===
Số nút etcd | Quorum cần sống | Chịu mất tối đa | Ghi chú kiến trúc
1           | 1               | 0               | Chỉ dùng học/dev (mất 1 là sập)
2           | 2               | 0               | KHÔNG chịu lỗi tốt hơn 1 nút (vẫn chịu mất 0)
3           | 2               | 1               | Ổn định cho production
4           | 3               | 1               | Chịu mất tối đa 1 như 3 nút nhưng chậm ghi hơn
5           | 3               | 2               | Ổn định cho production
-&gt; Theo cluster-topology.yaml (etcdMembers=3): cần tối thiểu 2 nút sống; chịu mất tối đa 1 nút.

=== THÍ NGHIỆM B: NẾU CONTROL PLANE CHẾT TẠM THỜI THÌ SAO? ===
Sự kiện: kube-apiserver ngừng phản hồi (controlPlaneUp=false).
1) Khách gọi HTTP tới Service/labflow-api -&gt; labflow-api-sim1@labflow-worker (200 OK), labflow-api-sim2@labflow-worker2 (200 OK)
   =&gt; Ứng dụng VẪN CHẠY vì lưu lượng dữ liệu (data plane) đi thẳng tới Pod, không qua kube-apiserver.
2) Lập trình viên chạy lệnh kubectl scale deployment/labflow-api --replicas=3:
   =&gt; THẤT BẠI (không thể ghi trạng thái mới vào etcd khi kube-apiserver tắt).
3) Giả sử Pod labflow-api-sim1 mất hẳn (ví dụ nút labflow-worker hỏng hoặc Pod bị xoá):
   =&gt; Lưu ý: nếu chỉ tiến trình container crash trên nút còn khoẻ, kubelet VẪN tự khởi động lại container tại chỗ theo restartPolicy.
   =&gt; Nhưng khi Pod mất hẳn, KHÔNG có ReplicaSet controller tạo Pod thay, không xếp lại sang nút khác và không cập nhật EndpointSlice; cụm chỉ còn 1/2 bản sống cho tới khi Control Plane khôi phục.

=== THÍ NGHIỆM C: MỘT WORKER NODE MẤT ĐIỆN ĐỘT NGỘT (tolerationSeconds=300s) ===
t = 0s: labflow-worker mất điện. kubelet ngừng gửi heartbeat.
t = T0 (sau vài chục giây tuỳ cấu hình): Node controller đổi labflow-worker -&gt; NotReady và gắn taint node.kubernetes.io/unreachable:NoExecute.
t = T0 + 100s: Pod labflow-api-sim1 vẫn còn gắn với labflow-worker (mới qua 100s / 300s). CHƯA tạo Pod thay.
t = T0 + 200s: Pod labflow-api-sim1 vẫn còn gắn với labflow-worker (mới qua 200s / 300s). CHƯA tạo Pod thay.
t = T0 + 300s: Hết cửa sổ tolerationSeconds=300s (5 phút)!
  -&gt; Node controller đánh dấu đuổi (evict) Pod labflow-api-sim1 khỏi labflow-worker.
  -&gt; ReplicaSet controller thấy số Pod sẵn sàng giảm xuống 1/2 -&gt; tạo Pod mới labflow-api-sim3.
  -&gt; kube-scheduler lọc bỏ labflow-worker (NotReady) và labflow-control-plane (taint NoSchedule) -&gt; chọn labflow-worker2.
  -&gt; kubelet@labflow-worker2 gọi containerd dựng labflow-api-sim3 -&gt; Running (đủ 2/2 bản).</div>

<p><strong>Honest scope of both simulations:</strong> these Node scripts reproduce the documented hub-and-spoke watch rules, Raft quorum formula, and the default <code>tolerationSeconds=300</code> eviction delay. They deliberately omit TLS handshakes, protobuf serialization, real network partitions, and container cgroups. Never treat simulation output as real <code>kubectl</code> output — verify the real processes on your <code>kind</code> cluster next.</p>

<h4>Step 5 — Inspect the real components on your local <code>kind</code> cluster</h4>
<p>Requires the 3-node <code>labflow</code> cluster you created in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>. Run these commands to see every component from this lesson running live:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Confirm you are targeting your local kind-labflow context</span>
kubectl config current-context

<span class="tok-comment"># 2. Inspect all 3 nodes and verify the container runtime column shows containerd</span>
kubectl get nodes -o wide

<span class="tok-comment"># 3. List every Control Plane and addon Pod inside kube-system</span>
kubectl get pods -n kube-system -o wide

<span class="tok-comment"># 4. Inspect the NoSchedule taint that protects labflow-control-plane</span>
kubectl describe node labflow-control-plane

<span class="tok-comment"># 5. Peek inside the kind node containers: Static Pod manifests vs systemd kubelet</span>
docker exec labflow-control-plane ls -la /etc/kubernetes/manifests
docker exec labflow-worker systemctl status kubelet --no-pager

<span class="tok-comment"># 6. Apply BOTH the Deployment and Service generated in Step 3, then watch Pods, EndpointSlices, and events</span>
kubectl apply -f chay/k8s-0-2-kien-truc/labflow-api.yaml
kubectl apply -f chay/k8s-0-2-kien-truc/labflow-svc.yaml
kubectl get pods -o wide
kubectl get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl get events --sort-by='.lastTimestamp'

<span class="tok-comment"># 7. Clean up the demo Service and Deployment when finished</span>
kubectl delete -f chay/k8s-0-2-kien-truc/labflow-svc.yaml
kubectl delete -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl get nodes -o wide</code> lists three <code>Ready</code> nodes (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) whose <code>CONTAINER-RUNTIME</code> column begins with <code>containerd://</code>. <code>kubectl get pods -n kube-system -o wide</code> shows <code>kube-apiserver-labflow-control-plane</code>, <code>etcd-labflow-control-plane</code>, <code>kube-scheduler-labflow-control-plane</code>, and <code>kube-controller-manager-labflow-control-plane</code> scheduled on <code>labflow-control-plane</code>, plus <code>kube-proxy-*</code> and <code>kindnet-*</code> on every node and <code>coredns-*</code> Pods. <code>kubectl describe node labflow-control-plane</code> shows <code>Taints: node-role.kubernetes.io/control-plane:NoSchedule</code>. <code>docker exec</code> shows four Static Pod YAML files under <code>/etc/kubernetes/manifests</code> and confirms <code>kubelet</code> is an active <code>systemd</code> service on <code>labflow-worker</code>. Finally, <code>kubectl get events</code> displays the real relay sequence (<code>ScalingReplicaSet</code> → <code>Scheduled</code> → <code>Pulling</code>/<code>Pulled</code> → <code>Created</code> → <code>Started</code>), <code>kubectl get pods -o wide</code> shows two <code>Running</code> (<code>1/1</code>) Pods placed on the worker nodes, and <code>kubectl get endpointslices</code> lists the two worker Pod IPs mapped to port <code>80</code> for Service <code>labflow-api</code>. <strong>Done when:</strong> you can point to each process in <code>kube-system</code>, verify that both <code>labflow-api</code> Pods ran on worker nodes (not <code>labflow-control-plane</code>), and confirm both Pod IPs appear in the <code>labflow-api</code> EndpointSlice.</p></div>

<h3>6. "What if…?", three classic traps, the attacker's angle, and cuongthai.com</h3>
<p>The best test of whether you truly understand cluster architecture is tracing what happens when a piece breaks. Look at the timeline when a Worker Node suddenly loses power:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0s</span><span class="lz-t">Worker loses power</span><span class="lz-d"><code>labflow-worker</code> goes silent; its <code>kubelet</code> stops renewing its Node Lease heartbeat.</span></div>
  <div class="lz-step"><span class="lz-k">t = T0</span><span class="lz-t">Marked <code>NotReady</code></span><span class="lz-d">After tens of seconds (configurable), the Node controller marks the node <code>NotReady</code> and adds the <code>node.kubernetes.io/unreachable:NoExecute</code> taint.</span></div>
  <div class="lz-step"><span class="lz-k">T0 → T0 + 300s</span><span class="lz-t">5-minute wait</span><span class="lz-d">Because Kubernetes automatically attaches default tolerations with <code>tolerationSeconds=300</code>, Pods stay bound to the dead node for 5 minutes (preventing mass eviction during brief network blips).</span></div>
  <div class="lz-step"><span class="lz-k">t = T0 + 300s</span><span class="lz-t">Evict &amp; reschedule</span><span class="lz-d">The Pod is evicted; ReplicaSet controller creates a replacement Pod; <code>kube-scheduler</code> places it on <code>labflow-worker2</code>; <code>kubelet</code> starts the container.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Trap — assuming a dead Worker Node recovers Pods in 2 seconds (or that a readiness probe cuts traffic instantly).</strong> Beginners expect Kubernetes to recreate Pods instantaneously the second a server crashes, or assume a readiness probe immediately stops routing traffic. When a Worker Node loses power, its <code>kubelet</code> dies too and stops running probes — traffic cutover is <em>not</em> instantaneous. Only after tens of seconds does the Node controller mark the node <code>NotReady</code> and its Pods not-ready; at that point the <code>EndpointSlice</code> controller removes those Pods so <code>kube-proxy</code> stops sending new traffic there, and Kubernetes still waits the default <code>tolerationSeconds=300</code> (5 minutes) before evicting and recreating them elsewhere. If you only ran <code>replicas: 1</code> on that node, your service is down for over 5 minutes; and even with multiple replicas, requests hitting the dead node during the detection window can still fail. <strong>How to avoid it:</strong> run at least 2 replicas spread across different Worker Nodes, and configure sensible client timeouts and retries for that brief detection window.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — thinking Control Plane outage kills running user traffic or stops local container restarts (or treating <code>etcd</code> as an app database).</strong> Two opposite misconceptions hurt teams during incidents. First, if <code>kube-apiserver</code> crashes for 3 minutes during an upgrade, your existing Express/Next.js Pods on healthy Worker Nodes keep serving HTTP traffic — and if a container process crashes on a healthy node, its local <code>kubelet</code> still restarts that container in place according to <code>restartPolicy</code> — so do not panic and reboot worker nodes! What you actually lose during a Control Plane outage is cluster changes (<code>kubectl</code>, deploys), creating replacement Pods (if a Pod is deleted or a Worker Node dies), rescheduling onto other nodes, and updating <code>EndpointSlice</code>. Second, never store your application's business data in <code>etcd</code> or spam thousands of objects/events into the API server; <code>etcd</code> is tuned for small cluster metadata, and bloating it slows down the entire Control Plane.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — leaving <code>kube-apiserver</code> (6443), <code>etcd</code> (2379), or <code>kubelet</code> (10250) exposed without strict auth.</strong> This is the primary <strong>attacker's angle</strong> on Kubernetes cluster architecture. Because <code>kube-apiserver</code> is the single gatekeeper, a bug in it can compromise the entire cluster — for example, <strong>CVE-2018-1002105</strong> (December 2018, Kubernetes issue #71411), a high-severity connection-upgrade vulnerability in <code>kube-apiserver</code> that allowed privilege escalation. Even worse, if an attacker reaches an unprotected <code>etcd</code> port (<code>2379</code>) without mutual TLS and encryption at rest, they can read every unencrypted <code>Secret</code> directly (including any manually created Secret-backed ServiceAccount tokens) and risk full cluster compromise; if <code>kubelet</code> port <code>10250</code> allows anonymous access, an attacker can execute arbitrary commands inside containers on that node. And remember the <strong>Datadog 08/03/2023</strong> outage: an automated OS security update restarted <code>systemd-networkd</code> on Ubuntu 22.04 nodes, wiping routes managed by the Cilium CNI — proving that the Linux OS layer beneath every Worker Node is part of your cluster's blast radius. <strong>Defense:</strong> block ports <code>6443</code>, <code>2379</code>/<code>2380</code>, and <code>10250</code> from the public Internet, enforce mTLS between API server and <code>etcd</code>, enable <code>EncryptionConfiguration</code>, disable anonymous <code>kubelet</code> auth, and apply least-privilege RBAC (covered in Chapter 8 and in the upcoming <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-2-kien-truc">Cloud &amp; Container Security — Lesson 7.2</a>).</p></div>

<div class="note-ct"><p><strong>Mapping this to <code>cuongthai.com</code> — and when you do NOT need it:</strong> today <code>cuongthai.com</code> runs Cloudflare → Nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis) on <strong>one single 6 GB RAM VPS</strong>, while images are built on a home machine (12 cores / 31 GB RAM). On a single VPS, you yourself (plus your deploy script and weekly disk-cleanup GitHub Actions cron) act as the "Control Plane", and Docker Engine is the "Worker Node". Splitting Control Plane and Worker Nodes shines when you operate <em>multiple</em> servers so losing one machine does not take down the brain or the whole site. Putting a full Kubernetes Control Plane (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) onto that single 6 GB VPS would burn a big chunk of RAM just for orchestration — and if that one VPS reboots or fills its disk (like the 18/08/2026 <code>no space left on device</code> incident), both Control Plane and apps still go down together. Stay on Docker Compose for a single VPS; move to Kubernetes (ideally a managed service where the cloud runs the Control Plane for you — <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1</a>) only when you genuinely need multi-node resilience, multiple teams, or automated multi-service rollouts.</p></div>

<h3>7. 🏢 How companies do this in production</h3>
<ul>
  <li><strong>Managed Control Planes:</strong> many engineering teams choose <strong>EKS, GKE, or AKS</strong> so AWS/GCP/Azure operates, patches, and backs up the HA <code>etcd</code> and <code>kube-apiserver</code> cluster while engineers focus on Worker Nodes and manifests (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Lesson 10.1</a>).</li>
  <li><strong>Self-managed HA &amp; scheduled <code>etcd</code> backups:</strong> companies that run on-premises Kubernetes always deploy an odd number of Control Plane / <code>etcd</code> nodes (3 or 5) across separate availability zones or racks, encrypt <code>etcd</code> at rest, and take automated <code>etcd</code> snapshots stored off-cluster and tested with real restore drills.</li>
  <li><strong>Everything in Git, no manual production changes:</strong> manifests live in Git, pass peer review, and enter the cluster through CI or GitOps (Argo CD — <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Lesson 7.2</a>) rather than engineers running <code>kubectl apply</code> from laptops.</li>
  <li><strong>Environment isolation &amp; least privilege:</strong> dev, staging, and production are separated by namespaces or completely separate clusters; developers typically get read-only RBAC on production and never get SSH access to Control Plane nodes or raw <code>etcd</code>.</li>
  <li><strong>Planned cluster upgrades &amp; cost visibility:</strong> because each Kubernetes minor version is only supported for roughly one year (currently 1.35, 1.36, 1.37), platform teams schedule rolling upgrades on staging first, maintain runbooks for <code>CrashLoopBackOff</code>/<code>OOMKilled</code>, and track compute costs per namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Lesson 10.2</a>).</li>
</ul>

<h3>8. 🎯 What interviewers will ask</h3>
<ol>
  <li><strong>[Intern / Fresher] Walk me through the Control Plane and Worker Node components in Kubernetes.</strong>
    <ul>
      <li><em>Model answer:</em> Control Plane has <code>kube-apiserver</code> (single entry point and the only component talking to <code>etcd</code>), <code>etcd</code> (Raft key-value state store), <code>kube-scheduler</code> (assigns unscheduled Pods to nodes), and <code>kube-controller-manager</code> (reconciliation loops). Each Worker Node runs <code>kubelet</code> (node agent), a CRI container runtime like <code>containerd</code>, and <code>kube-proxy</code> (Service routing), plus cluster addons like CNI and CoreDNS.</li>
      <li><em>Follow-up "Why?":</em> "Why doesn't <code>kube-scheduler</code> talk directly to <code>etcd</code> for faster performance?" → Routing everything through <code>kube-apiserver</code> centralizes authentication, RBAC, validation, admission hooks, optimistic concurrency, and audit logging in one place.</li>
      <li><em>Common mistake:</em> claiming <code>kube-scheduler</code> starts the container or saying Docker Engine is still the default runtime directly wired to <code>kubelet</code> (<code>dockershim</code> was removed in 1.24).</li>
    </ul>
  </li>
  <li><strong>[Junior · ~1 year] What happens step by step when you run <code>kubectl apply -f deployment.yaml</code>?</strong>
    <ul>
      <li><em>Model answer:</em> <code>kubectl</code> sends the manifest over HTTPS to <code>kube-apiserver</code> → AuthN/AuthZ/Admission/Validation → stored in <code>etcd</code> → API server returns success. Asynchronously, Deployment controller creates a ReplicaSet → ReplicaSet controller creates Pending Pods → <code>kube-scheduler</code> filters/scores nodes and binds <code>spec.nodeName</code> → target node's <code>kubelet</code> calls <code>containerd</code> via CRI + CNI to start containers and reports <code>Running</code> → EndpointSlice controller and <code>kube-proxy</code> update Service routes.</li>
      <li><em>Follow-up "Why?":</em> "Why did <code>kubectl apply</code> succeed even though my container image name does not exist?" → Because <code>kubectl apply</code> only confirms the desired state was stored in <code>etcd</code>; pulling the image happens later on the worker node inside <code>kubelet</code>/<code>containerd</code>.</li>
      <li><em>Common mistake:</em> describing it as a direct synchronous RPC call from <code>kubectl</code> → <code>kube-apiserver</code> → <code>kubelet</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 years] If the Control Plane (<code>kube-apiserver</code>) goes down for 5 minutes, does our website go down? What if a Worker Node dies instead?</strong>
    <ul>
      <li><em>Model answer:</em> If Control Plane goes down temporarily, existing Pods on healthy Worker Nodes <strong>keep serving traffic</strong> because data-plane traffic does not pass through <code>kube-apiserver</code>, and if a container crashes on a healthy node, its local <code>kubelet</code> still restarts it in place per <code>restartPolicy</code>. What you lose until Control Plane recovers is mutations (<code>kubectl</code>, deploys), creating replacement Pods (when a Pod is deleted or a node fails), rescheduling onto other nodes, and <code>EndpointSlice</code> updates. If a Worker Node dies, Pods on it stop immediately, the node turns <code>NotReady</code> after tens of seconds (when <code>EndpointSlice</code> removes them), and Kubernetes waits for the default <code>tolerationSeconds=300</code> (5 minutes) before evicting and recreating those Pods elsewhere.</li>
      <li><em>Follow-up "Why?":</em> "Why does Kubernetes wait 5 minutes instead of evicting immediately?" → To avoid a catastrophic thundering herd of mass rescheduling if the control plane simply had a short network blip talking to healthy worker nodes.</li>
      <li><em>Common mistake:</em> assuming Control Plane outage instantly kills all running Pods, or believing dead worker Pods recreate within 5 seconds by default.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ years] Why do production <code>etcd</code> clusters use 3 or 5 nodes instead of 2 or 4, and why is <code>kubelet</code> not a regular Pod?</strong>
    <ul>
      <li><em>Model answer:</em> <code>etcd</code> uses Raft consensus requiring a strict majority quorum (<code>floor(N/2)+1</code>). Two nodes need 2/2 alive (0 fault tolerance, worse availability than 1 node); four nodes need 3/4 alive (still only 1 fault tolerance like 3 nodes, with extra write latency). Three nodes tolerate 1 loss; five tolerate 2. Meanwhile, <code>kubelet</code> runs as a host <code>systemd</code> daemon because it is the bootstrap agent responsible for calling CRI and launching Pods — including the Control Plane's own Static Pods in <code>/etc/kubernetes/manifests/</code>.</li>
      <li><em>Follow-up "Why?":</em> "If someone gets read access to an <code>etcd</code> snapshot, what is the worst they can do?" → Unless <code>EncryptionConfiguration</code> is enabled, <code>etcd</code> stores <code>Secret</code> objects unencrypted by default, so an attacker can read every <code>Secret</code> directly (including any manually created Secret-backed ServiceAccount tokens) — plus all cluster configs — and potentially escalate to full cluster compromise.</li>
      <li><em>Common mistake:</em> saying "more etcd nodes always increases write throughput" (in fact, more Raft voters increases consensus latency) or thinking <code>etcd</code> automatically encrypts Secrets at rest.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Run both local simulations as-is:</strong> ensure <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, <code>01-manifest-and-apiserver-trace.mjs</code>, and <code>02-etcd-quorum-and-failure-sim.mjs</code> are in place, then run both with <code>node</code> and verify that <code>labflow-api.yaml</code> and <code>labflow-svc.yaml</code> are created.</li>
    <li><strong>Test scheduler filtering by editing YAML:</strong> open <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, change <code>labflow-worker</code>'s <code>allocatableMemMi</code> from <code>2048</code> to <code>128</code> (below the simulated <code>256Mi</code> Pod request), and re-run <code>node chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code>. Observe how <code>kube-scheduler</code> filters out <code>labflow-worker</code> and places both Pods on <code>labflow-worker2</code>. Restore <code>2048</code> afterwards.</li>
    <li><strong>Test quorum and eviction timing:</strong> change <code>etcdMembers</code> to <code>5</code> and <code>defaultNotReadyTolerationSeconds</code> to <code>60</code> in <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, then re-run <code>node chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code> to see how fault tolerance rises to 2 lost nodes, intermediate checkpoints scale below 60s (<code>T0 + 20s</code>, <code>T0 + 40s</code>), and eviction triggers at <code>T0 + 60s</code> (1 min). Restore the defaults (<code>3</code> and <code>300</code>).</li>
    <li><strong>Verify on your live <code>kind</code> cluster (from Lesson 0.1):</strong> run the Step 5 inspection commands (<code>kubectl get pods -n kube-system -o wide</code>, <code>docker exec labflow-control-plane ls -la /etc/kubernetes/manifests</code>, <code>kubectl apply -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code>, <code>kubectl apply -f chay/k8s-0-2-kien-truc/labflow-svc.yaml</code>, <code>kubectl get endpointslices -l kubernetes.io/service-name=labflow-api</code>, <code>kubectl get events --sort-by='.lastTimestamp'</code>) and clean up with <code>kubectl delete -f chay/k8s-0-2-kien-truc/labflow-svc.yaml</code> and <code>kubectl delete -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code>.</li>
  </ol>
  <p><strong>Done when:</strong> you observed <code>kube-scheduler</code> redirect Pods after editing <code>cluster-topology.yaml</code>, confirmed the 5-member quorum output (quorum 3, tolerates 2), and saw the real <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>, and <code>kube-proxy</code> Pods inside <code>kube-system</code> on your <code>kind</code> cluster (ready for <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Lesson 0.3 — Lab 0</a>).</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Control Plane</span><span class="v">The set of management components (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) that make cluster-wide decisions.</span></div>
  <div class="kv"><span class="k">Worker Node</span><span class="v">A Linux machine (VM, bare metal, or container in <code>kind</code>) that runs application Pods via <code>kubelet</code>, a CRI runtime, and <code>kube-proxy</code>.</span></div>
  <div class="kv"><span class="k">kube-apiserver</span><span class="v">The single HTTPS gateway to the cluster; handles AuthN/AuthZ/Admission and is the only component that reads or writes <code>etcd</code>.</span></div>
  <div class="kv"><span class="k">etcd</span><span class="v">Consistent, Raft-backed key-value store that persists all Kubernetes cluster state; production clusters use an odd count (3 or 5) for quorum.</span></div>
  <div class="kv"><span class="k">kube-scheduler</span><span class="v">Watches unscheduled Pods, filters and scores candidate nodes, and binds <code>spec.nodeName</code> through the API server.</span></div>
  <div class="kv"><span class="k">kube-controller-manager</span><span class="v">Process hosting core reconciliation loops (Deployment, ReplicaSet, Node, EndpointSlice…) that continuously drive actual state toward desired state.</span></div>
  <div class="kv"><span class="k">kubelet</span><span class="v">Host-level agent on every node that watches assigned Pods, instructs the CRI runtime to run containers, runs probes, and reports status.</span></div>
  <div class="kv"><span class="k">CRI &amp; CNI</span><span class="v">Container Runtime Interface (how <code>kubelet</code> talks to <code>containerd</code>/<code>CRI-O</code>) and Container Network Interface (plugin giving Pods IPs and cross-node networking).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>A Kubernetes cluster separates <strong>Control Plane</strong> (decision-making brain) from <strong>Worker Nodes</strong> (machines running your containers), connected by one hub-and-spoke rule: <strong>only <code>kube-apiserver</code> touches <code>etcd</code></strong>.</li>
  <li><code>kubectl apply</code> returns as soon as <code>kube-apiserver</code> validates and saves desired state to <code>etcd</code>; controllers, <code>kube-scheduler</code>, <code>kubelet</code>, <code>containerd</code>, and <code>kube-proxy</code> finish the job asynchronously via watch loops.</li>
  <li><code>etcd</code> uses Raft consensus requiring a quorum of <code>floor(N/2)+1</code> live members — always deploy 3 or 5 nodes in production HA, never 2 or 4, and enable Encryption at Rest because <code>etcd</code> stores Secrets unencrypted by default (the base64 you see in YAML is not encryption either).</li>
  <li><code>kubelet</code> runs as a host <code>systemd</code> service (not a Pod), talks to <code>containerd</code>/<code>CRI-O</code> through CRI (after <code>dockershim</code> was removed in 1.24), and even bootstraps Control Plane components as Static Pods.</li>
  <li>A brief Control Plane outage does <strong>not</strong> stop already-running Pods from serving traffic or prevent <code>kubelet</code> from restarting crashed containers locally (you only lose mutations, replacement Pod creation, rescheduling, and <code>EndpointSlice</code> updates), whereas a dead Worker Node leaves its Pods bound for the default <code>tolerationSeconds=300</code> (5 minutes) after turning <code>NotReady</code> before rescheduling.</li>
  <li>On a single 6 GB VPS like <code>cuongthai.com</code>, splitting Control Plane and Worker Node onto the same machine burns RAM without adding multi-node resilience — Docker Compose stays the right tool until you truly need multiple nodes.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Official Docs — Cluster Architecture</span><span class="lc-sub">The authoritative reference on Control Plane components, Node components, addons, and communication paths.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Official Docs — Components &amp; Overview</span><span class="lc-sub">Concise breakdown of every built-in Kubernetes component and how desired-state reconciliation fits together.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Official Docs — Assigning Pods to Nodes</span><span class="lc-sub">Official guide to how kube-scheduler filters and scores nodes using resources, taints, and selectors.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Official Docs — Encrypting Confidential Data at Rest</span><span class="lc-sub">How to configure EncryptionConfiguration so Secrets stored inside etcd are encrypted at rest instead of stored unencrypted by default.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Official advisory for the high-severity kube-apiserver privilege escalation vulnerability illustrating why API server hardening matters.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Datadog Postmortem (08/03/2023) — systemd-networkd &amp; Cilium CNI</span><span class="lc-sub">Real production postmortem showing how the Linux OS layer beneath Worker Nodes can disrupt CNI cluster networking.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.2 · Kiến trúc cụm</span>
<h2>Control Plane, Worker Node, kubelet và etcd trong một hình</h2>
<p class="lead">Ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a> bạn đã dựng xong cụm <code>kind</code> 3 nút (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) và thấy Pod mọc lên như có phép màu. Bài này mở nắp ca-pô để Kubernetes không còn là hộp đen nữa: bạn sẽ thấy rõ từng bộ phận của Control Plane (mặt phẳng điều khiển) và Worker Node (nút làm việc) làm đúng việc gì, lần theo từng bước chuyện gì xảy ra sau khi bạn gõ <code>kubectl apply</code>, thử xem điều gì hỏng (và điều gì VẪN chạy!) khi Control Plane hoặc một Worker Node mất điện, rồi tự tay soi các tiến trình thật đó trên cụm <code>kind</code> của bạn.</p>

<h3>1. Cả cụm trong một hình — trụ sở điều hành (Control Plane) và các chi nhánh (Worker Node)</h3>
<p>Hãy giữ nguyên hình ảnh đời thường <strong>ban quản lý một chuỗi quán ăn</strong> từ <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Bài 0.8</a>, nhưng lần này bước hẳn vào bên trong xem ai ngồi phòng nào. Kubernetes tách công việc thành hai khu vực rạch ròi:</p>
<ul>
  <li><strong>Control Plane (mặt phẳng điều khiển — Trụ sở điều hành):</strong> ra quyết định, giữ cuốn sổ cái ghi rõ mỗi chi nhánh phải có bao nhiêu đầu bếp, liên tục đối chiếu thực tế với sổ cái, và phân bổ việc mới cho từng chi nhánh. Trụ sở <strong>không tự nấu ăn phục vụ khách</strong> (mặc định, các Pod ứng dụng thông thường bị chặn không cho xếp lên nút control-plane).</li>
  <li><strong>Worker Node (nút làm việc — Các chi nhánh quán ăn):</strong> những máy chủ Linux thật (máy ảo, máy vật lý, hoặc container Docker trong <code>kind</code>) trực tiếp chạy ứng dụng Node.js/Express, Next.js, worker của bạn. Mỗi chi nhánh có một người quản lý ca tại chỗ (<code>kubelet</code>) nhận lệnh từ trụ sở, vận hành bếp nấu (<code>containerd</code>) và báo cáo lại tình hình sống/chết.</li>
</ul>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Máy cá nhân / CI</span><span class="lz-v"><code>kubectl</code>, <code>k9s</code> hay Argo CD đều gửi yêu cầu HTTPS (REST/JSON) tới đúng một cửa duy nhất: <strong><code>kube-apiserver</code></strong>.</span></div>
  <div class="lz-layer"><span class="lz-k">Control Plane (Bộ não)</span><span class="lz-v"><strong><code>kube-apiserver</code></strong> (cổng duy nhất &amp; người duy nhất ghi vào etcd) · <strong><code>etcd</code></strong> (kho trạng thái khoá–giá trị dùng Raft) · <strong><code>kube-scheduler</code></strong> (bộ lập lịch chọn nút cho Pod mới) · <strong><code>kube-controller-manager</code></strong> (các vòng điều hoà: Deployment, ReplicaSet, Node, EndpointSlice…) · <strong><code>cloud-controller-manager</code></strong> (tuỳ chọn, chỉ có khi chạy trên cloud như AWS/GCP/Azure).</span></div>
  <div class="lz-layer"><span class="lz-k">Worker Node (Cơ bắp)</span><span class="lz-v">Mỗi nút chạy <strong><code>kubelet</code></strong> (tác nhân nút nói chuyện với API server và runtime) · <strong>Container Runtime</strong> (trình chạy container: <code>containerd</code> hoặc <code>CRI-O</code> qua chuẩn CRI) · <strong><code>kube-proxy</code></strong> (duy trì quy tắc chuyển tiếp mạng cho Service trên nút).</span></div>
  <div class="lz-layer"><span class="lz-k">Addons của cụm (trong <code>kube-system</code>)</span><span class="lz-v"><strong>CNI plugin</strong> (phần mở rộng mạng container: <code>kindnet</code> trên <code>kind</code>, Calico hoặc Cilium — cấp IP cho Pod và nối mạng giữa các nút) · <strong>CoreDNS</strong> (DNS nội bộ giúp Pod gọi Service bằng tên).</span></div>
</div>

<div class="callout ok"><p><strong>Nguyên tắc vàng của kiến trúc Kubernetes:</strong> <strong>KHÔNG thành phần nào được đụng thẳng vào <code>etcd</code> ngoài <code>kube-apiserver</code></strong>, và <strong>các thành phần điều khiển không ra lệnh trực tiếp cho nhau — mọi trạng thái cụm đều đi qua <code>kube-apiserver</code></strong>. Bộ lập lịch (<code>kube-scheduler</code>) không SSH vào Worker Node để bật container; bộ quản lý vòng điều hoà (<code>kube-controller-manager</code>) cũng không nhắn tin thẳng cho bộ lập lịch. Mọi thành phần điều khiển đều đọc/ghi qua <code>kube-apiserver</code> (bằng cơ chế lắng nghe thay đổi — <em>watch</em>), và chỉ có <code>kube-apiserver</code> lưu sự thật xuống <code>etcd</code>. Có hai đường gọi trực tiếp phục vụ thao tác vận hành tại nút: <code>kube-apiserver</code> gọi thẳng sang <code>kubelet</code> (cổng <code>10250</code>) khi bạn chạy <code>kubectl logs</code>, <code>exec</code> hay <code>port-forward</code> (đó cũng là lý do cổng <code>10250</code> bắt buộc phải khoá xác thực chặt), và trên từng nút <code>kubelet</code> gọi trực tiếp xuống container runtime qua CRI. Thiết kế hình sao (hub-and-spoke) này giúp cụm dễ kiểm soát quyền, dễ ghi nhật ký kiểm toán và không sụp dây chuyền khi một bộ điều khiển khởi động lại.</p></div>

<h3>2. Giải phẫu Control Plane — bốn bộ não giữ cả cụm đồng bộ</h3>
<p>Khi bạn soi namespace <code>kube-system</code> trên nút <code>labflow-control-plane</code>, bạn sẽ thấy bốn tiến trình cốt lõi phối hợp nhịp nhàng. Dưới đây là đúng phần việc từng thành phần nắm giữ — và điều nó cố tình KHÔNG làm:</p>

<h4><code>kube-apiserver</code> (Cổng API trung tâm) — cánh cửa duy nhất và người gác cổng</h4>
<p>Mọi thao tác trong Kubernetes — từ lệnh <code>kubectl</code> trên laptop của bạn, đường ống CI, cho tới <code>kube-scheduler</code> hay <code>kubelet</code> trên Worker Node — đều đi qua <code>kube-apiserver</code> bằng giao thức HTTPS (thường ở cổng <code>6443</code>). Trước khi ghi bất cứ thứ gì, <code>kube-apiserver</code> cho yêu cầu đi qua bốn cửa kiểm:</p>
<ol>
  <li><strong>Authentication (Xác thực — bạn là ai?):</strong> kiểm tra chứng chỉ khách (client certificate), token hoặc danh tính OIDC từ tệp <code>kubeconfig</code>.</li>
  <li><strong>Authorization (Phân quyền — bạn có được phép không?):</strong> kiểm tra <strong>RBAC</strong> (kiểm soát truy cập theo vai trò, học kỹ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">Bài 8.1</a>) xem người dùng hay ServiceAccount đó có quyền tạo/đọc/xoá đối tượng này trong namespace này không.</li>
  <li><strong>Admission Control &amp; Validation (Kiểm soát nhận &amp; kiểm lược đồ):</strong> chạy các chốt kiểm để điền giá trị mặc định, ép chuẩn bảo mật (Pod Security Standards) và kiểm tra cú pháp trường YAML hợp lệ.</li>
  <li><strong>Lưu trữ &amp; phát tin:</strong> ghi đối tượng hợp lệ xuống <code>etcd</code> rồi phát sự kiện cho tất cả thành phần đang <em>watch</em> loại tài nguyên đó.</li>
</ol>
<p>Vì <code>kube-apiserver</code> không tự giữ trạng thái lâu dài (mọi thứ nằm ở <code>etcd</code>), ở môi trường production người ta chạy nhiều bản <code>kube-apiserver</code> song song phía sau một bộ cân bằng tải (Load Balancer) để đảm bảo sẵn sàng cao (High Availability — HA).</p>

<h4><code>etcd</code> — cuốn sổ cái trạng thái duy nhất của cả cụm</h4>
<p><strong><code>etcd</code></strong> là kho lưu trữ khoá–giá trị (key-value store) phân tán, nhất quán mạnh, chứa <em>toàn bộ</em> trạng thái của cụm Kubernetes: mọi Node, Pod, Deployment, Service, ConfigMap, Secret và luật RBAC. Hãy coi <code>etcd</code> là <strong>cuốn sổ cái chính thức của trụ sở</strong>. Nếu một Pod bị xoá khỏi <code>etcd</code>, Kubernetes coi như nó không còn tồn tại; nếu mất toàn bộ <code>etcd</code> mà không có bản sao lưu (snapshot), bạn mất sạch trí nhớ của cả cụm (dù các container đang chạy trên worker vẫn chạy tạm thêm một lúc).</p>
<p>Để không sập khi một máy chủ Control Plane hỏng, môi trường production chạy <code>etcd</code> trên nhiều nút bằng <strong>thuật toán đồng thuận Raft</strong> (bạn sẽ học kỹ cơ chế bầu leader và nhân bản log của Raft ở khoá <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-3-raft">Hệ thống phân tán — Bài 6.3</a> và <a href="/courses/distributed-systems/learn?lessonSlug=dist-6-5-etcd-zk">Bài 6.5</a>). Cụm Raft chỉ nhận lệnh ghi khi còn đủ <strong>quorum</strong> (đa số quá bán — <code>floor(N / 2) + 1</code> thành viên) sống và liên lạc được với nhau:</p>
<ul>
  <li><strong>1 nút</strong> (như cụm <code>kind</code> trên laptop): quorum = 1, chịu mất tối đa <strong>0</strong> nút. Chỉ dùng để học và phát triển, không dùng cho production cần HA.</li>
  <li><strong>3 nút:</strong> quorum = 2, chịu mất tối đa <strong>1</strong> nút. Đây là cấu hình chuẩn phổ biến nhất ở production.</li>
  <li><strong>5 nút:</strong> quorum = 3, chịu mất tối đa <strong>2</strong> nút. Dùng cho cụm lớn đòi hỏi độ sẵn sàng rất cao.</li>
  <li><strong>Vì sao KHÔNG BAO GIỜ chọn 2 hay 4 nút?</strong> Với 2 nút, quorum là 2 — mất 1 nút là cả cụm đóng băng (không chịu lỗi tốt hơn 1 nút, nhưng xác suất hỏng phần cứng tăng gấp đôi!). Với 4 nút, quorum là 3 — vẫn chỉ chịu mất tối đa 1 nút y như cụm 3 nút nhưng phải đồng bộ thêm một bản sao nên ghi chậm hơn. Luôn chọn <strong>số lẻ</strong> (3 hoặc 5).</li>
</ul>
<p><strong>Sự thật bảo mật bắt buộc phải nhớ:</strong> <code>etcd</code> lưu <code>Secret</code> <strong>KHÔNG mã hoá</strong> theo mặc định — ai đọc được kho dữ liệu hoặc bản sao lưu của <code>etcd</code> đều đọc thẳng được toàn bộ mật khẩu CSDL và API key; chuỗi <strong>base64</strong> bạn thấy trong YAML cũng chỉ là cách biểu diễn văn bản, không phải mã hoá. Để bảo vệ Secret trên đĩa, cụm bắt buộc phải bật <strong>Encryption at Rest</strong> (mã hoá lúc lưu bằng <code>EncryptionConfiguration</code> — học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">Bài 4.2</a> và sẽ học kỹ hơn ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-5-etcd-secret">Bảo mật Cloud, Container &amp; Kubernetes — Bài 7.5</a>).</p>

<h4><code>kube-scheduler</code> (Bộ lập lịch) — người xếp bàn chọn đúng nút</h4>
<p>Bất cứ khi nào một Pod mới xuất hiện trong <code>etcd</code> mà trường <code>spec.nodeName</code> còn trống (trạng thái <code>Pending</code>), <code>kube-scheduler</code> phát hiện ra qua luồng watch và chạy quy trình 2 pha:</p>
<ol>
  <li><strong>Filtering (Lọc):</strong> gạch bỏ tất cả nút <em>không thể</em> chạy Pod đó — ví dụ nút đang <code>NotReady</code>, nút không đủ CPU/RAM trống so với mức <code>requests</code> của Pod (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">Bài 6.2</a>), hoặc nút có <strong>taint</strong> (nhãn đẩy lùi) kiểu <code>NoSchedule</code> như <code>node-role.kubernetes.io/control-plane:NoSchedule</code> trên <code>labflow-control-plane</code> mà Pod không có giấy phép bỏ qua (<em>toleration</em>).</li>
  <li><strong>Scoring (Chấm điểm):</strong> chấm điểm các nút vượt qua vòng lọc (ưu tiên trải đều các bản sao lên nhiều nút, cân bằng tài nguyên trống, tôn trọng quy tắc affinity) và chọn nút điểm cao nhất.</li>
</ol>
<p>Sau đó <code>kube-scheduler</code> gửi yêu cầu <strong>Binding</strong> (gắn nút) ngược lên <code>kube-apiserver</code> để ghi <code>spec.nodeName: labflow-worker</code>. Điểm cốt lõi: <strong>bộ lập lịch KHÔNG bao giờ tự khởi chạy container</strong> — nó chỉ ghi tên nút vào hồ sơ Pod.</p>

<h4><code>kube-controller-manager</code> (Trình quản lý các bộ điều khiển) — đội ngũ vòng điều hoà</h4>
<p>Một <strong>controller</strong> (bộ điều khiển) là vòng lặp chạy không ngừng, đối chiếu <em>trạng thái mong muốn</em> (desired state) với <em>trạng thái thực tế</em> (actual state) rồi thực hiện từng bước nhỏ để kéo thực tế về khớp mong muốn. Thay vì chạy hàng chục tiến trình riêng lẻ, Kubernetes gom các bộ điều khiển lõi vào một chương trình tên <code>kube-controller-manager</code>:</p>
<ul>
  <li><strong>Deployment &amp; ReplicaSet controller:</strong> khi bạn khai báo <code>replicas: 2</code>, chúng tạo ra 2 đối tượng Pod (và tự tạo bản thay nếu một Pod chết — học sâu ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">Bài 2.1</a>).</li>
  <li><strong>Node controller:</strong> theo dõi nhịp tim (Lease) của từng nút; nếu một Worker Node im lặng quá ngưỡng, nó đánh dấu nút đó <code>NotReady</code> và gắn taint để sau đó đuổi các Pod trên nút hỏng.</li>
  <li><strong>EndpointSlice controller:</strong> giữ danh sách IP của các Pod sẵn sàng luôn khớp với từng <code>Service</code> (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a>).</li>
  <li><strong>Job / CronJob &amp; ServiceAccount controller:</strong> điều phối tác vụ chạy một lần/định kỳ và tạo danh tính mặc định cho từng namespace.</li>
</ul>

<h4><code>cloud-controller-manager</code> — cầu nối đám mây (tuỳ chọn)</h4>
<p>Khi cụm chạy trên cloud (AWS EKS, GCP GKE, Azure AKS), thành phần <code>cloud-controller-manager</code> gọi API của nhà cung cấp đám mây để tạo Load Balancer bên ngoài, cấu hình route mạng giữa các nút và kiểm tra xem một máy ảo Worker im lặng có phải đã bị xoá hẳn rồi không (việc gắn/tháo ổ đĩa cloud do CSI driver cùng attach/detach controller đảm nhiệm, không phải việc của CCM). Trên cụm <code>kind</code> cục bộ của bạn không có nhà cung cấp cloud nào, nên thành phần này không chạy.</p>

<table>
  <thead>
    <tr><th>Thành phần Control Plane</th><th>Liên tưởng chuỗi quán ăn</th><th>Đụng thẳng <code>etcd</code>?</th><th>Tự chạy container?</th></tr>
  </thead>
  <tbody>
    <tr><td><strong><code>kube-apiserver</code></strong></td><td>Cửa lễ tân &amp; bảo vệ duy nhất</td><td><strong>Có (DUY NHẤT)</strong></td><td>Không</td></tr>
    <tr><td><strong><code>etcd</code></strong></td><td>Cuốn sổ cái trung tâm (két hồ sơ)</td><td>Chính là sổ cái</td><td>Không</td></tr>
    <tr><td><strong><code>kube-scheduler</code></strong></td><td>Điều phối viên phân đơn về chi nhánh</td><td>Không (qua API server)</td><td>Không</td></tr>
    <tr><td><strong><code>kube-controller-manager</code></strong></td><td>Quản lý vận hành kiểm quân số &amp; sức khoẻ chi nhánh</td><td>Không (qua API server)</td><td>Không</td></tr>
    <tr><td><strong><code>cloud-controller-manager</code></strong></td><td>Đầu mối làm việc với chủ toà nhà/điện nước (chỉ trên cloud)</td><td>Không (qua API server)</td><td>Không</td></tr>
  </tbody>
</table>

<h3>3. Giải phẫu Worker Node — nơi container của bạn thật sự chạy</h3>
<p>Khi Control Plane đã ghi "Pod <code>labflow-api-xyz</code> thuộc về <code>labflow-worker</code>" vào <code>etcd</code>, phần việc tiếp theo thuộc về Worker Node. Mỗi nút làm việc có ba thành phần cốt lõi, đi cùng hai addon nền tảng của cụm:</p>

<h4><code>kubelet</code> — người quản lý ca tại từng chi nhánh</h4>
<p><strong><code>kubelet</code></strong> là tác nhân (agent) chính chạy trên mỗi nút. Hãy nhớ một chi tiết kiến trúc rất hay bị hiểu nhầm: <strong><code>kubelet</code> chạy trực tiếp như một dịch vụ hệ điều hành (thường do <code>systemd</code> quản lý), KHÔNG phải một Pod Kubernetes</strong>. Vì sao? Vì phải có một chương trình chạy sẵn trước thì mới gọi runtime dựng được các Pod đầu tiên! Thậm chí trên nút <code>labflow-control-plane</code> (dựng bằng <code>kubeadm</code>/<code>kind</code>), chính <code>kubelet</code> khởi động trước, đọc các tệp YAML tĩnh trong <code>/etc/kubernetes/manifests/</code> rồi tự bật <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code> và <code>kube-controller-manager</code> dưới dạng <strong>Static Pod</strong> (Pod tĩnh).</p>
<p>Trên mỗi Worker Node, <code>kubelet</code> liên tục làm bốn việc:</p>
<ul>
  <li>Đăng ký nút với <code>kube-apiserver</code> và gửi nhịp tim định kỳ (Node Lease) báo cáo sức chứa CPU/RAM cùng tình trạng khoẻ mạnh của nút.</li>
  <li>Lắng nghe (watch) <code>kube-apiserver</code> để nhận các Pod có <code>spec.nodeName</code> trùng với tên nút mình.</li>
  <li>Dịch bản khai báo Pod thành lời gọi xuống Container Runtime qua giao thức <strong>CRI</strong> (kéo ảnh, tạo vỏ mạng Pod sandbox, gắn ổ đĩa volume, khởi chạy container).</li>
  <li>Chạy các phép thăm dò sức khoẻ (liveness, readiness, startup probe — <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-1-probe">Bài 6.1</a>) và báo cáo trạng thái <code>Pod.status</code> mới nhất ngược lên <code>kube-apiserver</code>.</li>
</ul>

<h4>Container Runtime (Trình chạy container: <code>containerd</code> / <code>CRI-O</code>) — gian bếp thật</h4>
<p><code>kubelet</code> không tự giải nén tầng ảnh (image layer) hay tự thiết lập Linux namespace. Thay vào đó, nó nói chuyện qua giao thức gRPC chuẩn hoá tên <strong>CRI (Container Runtime Interface — giao diện trình chạy container)</strong> với một runtime chuyên trách — phổ biến nhất là <strong><code>containerd</code></strong> (dùng trong <code>kind</code>, EKS, GKE) hoặc <strong><code>CRI-O</code></strong>. Nhớ mốc lịch sử ở Kubernetes <strong>1.24 (2022)</strong>: dự án gỡ bỏ <code>dockershim</code>, nên Docker Engine không còn làm runtime trực tiếp của Kubernetes nữa. Tuy nhiên, mọi ảnh bạn dựng bằng <code>docker build</code> đều tuân chuẩn mở OCI và chạy hoàn toàn bình thường trên <code>containerd</code> lẫn <code>CRI-O</code>.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-1-5-ngan-xep-runtime">Docker — Bài 1.5: Ai thật sự chạy cái container</a> và <a href="/courses/operating-systems-for-developers/learn?lessonSlug=os-12-2-cgroups">Operating Systems for Developers — Bài 12.2: cgroup v2 bằng tay</a>: cách <code>containerd</code> gọi xuống <code>runc</code>, và cách nhân Linux cô lập container bằng namespace cùng giới hạn CPU/RAM bằng <code>cgroup v2</code>. Bài này không giảng lại tầng nhân hệ điều hành — trên Kubernetes, <code>kubelet</code> chỉ đứng thêm một tầng ngay trên <code>containerd</code> để biến YAML thành lời gọi CRI.</p></div>

<h4><code>kube-proxy</code> — sổ định tuyến mạng cho Service trên từng nút</h4>
<p>Pod sinh ra rồi chết đi, và mỗi Pod thay thế lại mang một địa chỉ IP mới. Đối tượng <code>Service</code> tạo ra một địa chỉ IP ảo cố định (<code>ClusterIP</code>). Trên mỗi nút, <strong><code>kube-proxy</code></strong> theo dõi các <code>Service</code> và <code>EndpointSlice</code> từ <code>kube-apiserver</code> rồi cài đặt quy tắc mạng cục bộ trong Linux (như <code>iptables</code>, <code>IPVS</code> hoặc <code>nftables</code> — hoặc được thay thế hoàn toàn bởi CNI dùng eBPF như Cilium) để gói tin gửi tới IP ảo của Service được chuyển tiếp tới đúng một trong các Pod đang khoẻ mạnh phía sau. Chi tiết Service và DNS học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">Bài 3.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-2-dns">Bài 3.2</a>.</p>

<h4>Hai addon thiết yếu bạn sẽ thấy ngay trong <code>kube-system</code></h4>
<ul>
  <li><strong>CNI plugin (Container Network Interface — phần mở rộng mạng container):</strong> Kubernetes cố tình tách phần cấp IP cho Pod và định tuyến giữa các nút ra thành plugin cắm ngoài — như <code>kindnet</code> trên <code>kind</code>, hay Calico / Cilium / Flannel ở production. Thiếu CNI khoẻ mạnh, nút sẽ kẹt ở trạng thái <code>NotReady</code> và Pod ở hai nút khác nhau không gọi được nhau.</li>
  <li><strong>CoreDNS:</strong> chạy dưới dạng Pod trong <code>kube-system</code>, làm máy chủ DNS nội bộ để Pod frontend gọi <code>http://labflow-api</code> mà không cần gắn cứng địa chỉ IP nào.</li>
</ul>

<h4>Bạn đang ở đâu trong cụm — từ dịch vụ systemd tới tiến trình Express của bạn</h4>
<p>Nhìn theo chiều dọc trên một <strong>Worker Node</strong> (đọc từ trên xuống: tầng trên khởi chạy và giám sát tầng dưới), bạn sẽ không còn lẫn ai điều khiển ai:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">1. Dịch vụ OS (<code>systemd</code>)</span><span class="lz-v">Trên mọi nút, <code>systemd</code> của Linux khởi động và giám sát trực tiếp hai tiến trình nền của máy chủ: <code>containerd</code> và <code>kubelet</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">2. <code>kubelet</code> &amp; <code>kube-proxy</code></span><span class="lz-v"><code>kubelet</code> nhận danh sách Pod được giao từ <code>kube-apiserver</code> qua HTTPS và gọi <code>containerd</code> qua Unix socket nội bộ (CRI). <code>kube-proxy</code> cập nhật luật định tuyến Service trong nhân mạng.</span></div>
  <div class="lz-layer"><span class="lz-k">3. <code>containerd</code> + <code>runc</code> + CNI</span><span class="lz-v"><code>containerd</code> kéo các tầng ảnh OCI, nhờ CNI plugin cấp IP cho Pod trong dải CIDR của nút, rồi gọi <code>runc</code> khởi tạo tiến trình container.</span></div>
  <div class="lz-layer"><span class="lz-k">4. Nhân Linux</span><span class="lz-v">Cô lập từng container bằng các namespace (PID, net, mount) và áp trần tài nguyên CPU/RAM bằng <code>cgroup v2</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">5. Tiến trình App của bạn</span><span class="lz-v">Tiến trình Node.js/Express hay Nginx của bạn chạy như một tiến trình Linux bình thường nằm gọn trong các ranh giới nhân đó.</span></div>
</div>

<div class="callout ok"><p><strong>Nhánh riêng — chỉ có ở nút Control Plane (<code>labflow-control-plane</code>):</strong> các Worker Node thông thường <strong>không</strong> chạy Static Pod của Control Plane. Riêng trên nút control-plane dựng bằng <code>kubeadm</code>/<code>kind</code>, cũng chính chuỗi <code>systemd</code> → <code>kubelet</code> → <code>containerd</code>/<code>runc</code> đó làm thêm một việc: <code>kubelet</code> đọc các tệp tĩnh trong <code>/etc/kubernetes/manifests/*.yaml</code> để tự khởi chạy và giữ sống <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code> dưới dạng <strong>Static Pod</strong>.</p></div>

<h3>4. Hành trình 6 bước của một lệnh <code>kubectl apply</code></h3>
<p>Bây giờ hãy ghép tất cả bộ phận lại cho chuyển động. Giả sử bạn gõ <code>kubectl apply -f labflow-api.yaml</code> khai báo một Deployment với <code>replicas: 2</code> và ảnh <code>nginx:1.27</code>. Quan sát gậy tiếp sức truyền qua tay từng bộ phận — <strong>luôn đi ngang <code>kube-apiserver</code></strong>:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t"><code>kubectl</code> → API server</span><span class="lz-d"><code>kubectl</code> đọc <code>kubeconfig</code>, đóng gói <code>labflow-api.yaml</code> và gửi yêu cầu HTTPS có xác thực lên <code>kube-apiserver</code>.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Kiểm duyệt &amp; ghi <code>etcd</code></span><span class="lz-d"><code>kube-apiserver</code> kiểm AuthN → RBAC AuthZ → Admission → Schema, lưu Deployment vào <code>etcd</code> rồi trả <code>201 Created</code>. Lúc này CHƯA có container nào chạy!</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Controller điều hoà</span><span class="lz-d">Deployment controller thấy Deployment mới liền tạo ReplicaSet; ReplicaSet controller thấy 0/2 Pod liền tạo 2 đối tượng Pod ở trạng thái <code>Pending</code> (<code>nodeName</code> trống) qua API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Scheduler chọn nút</span><span class="lz-d"><code>kube-scheduler</code> lọc bỏ <code>labflow-control-plane</code> (có taint <code>NoSchedule</code>), chấm điểm <code>labflow-worker</code> và <code>labflow-worker2</code>, rồi ghi <code>spec.nodeName</code> cho từng Pod qua API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t"><code>kubelet</code> bật container</span><span class="lz-d"><code>kubelet</code> trên từng worker thấy Pod được giao cho mình, gọi <code>containerd</code> qua CRI kéo <code>nginx:1.27</code>, nhờ CNI cấp IP, bật container và báo <code>Running</code> ngược lên API server.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t"><code>kube-proxy</code> mở đường</span><span class="lz-d">Chỉ diễn ra khi đã có một <code>Service</code> khớp nhãn (như <code>labflow-svc.yaml</code>): khi Pod sẵn sàng (Ready), EndpointSlice controller thêm IP của chúng vào Service <code>labflow-api</code>, và <code>kube-proxy</code> trên mọi nút cập nhật bảng chuyển tiếp.</span></div>
</div>

<p>Đường chuyền 6 bước này giải thích một chuyện khiến người mới nào cũng ngạc nhiên: lệnh <code>kubectl apply</code> trả về chưa tới một giây với dòng chữ <code>deployment.apps/labflow-api created</code> <strong>ngay cả khi tên ảnh container bị gõ sai và sẽ không bao giờ chạy được</strong>. Vì sao? Vì <code>kubectl apply</code> chỉ chờ xong Bước 2 (trạng thái mong muốn đã được duyệt và ghi vào <code>etcd</code>). Toàn bộ Bước 3–6 diễn ra bất đồng bộ ở nền phía sau.</p>

<h3>5. Chạy thử từng bước — nhìn tận mắt đường đi qua API server, etcd quorum và kịch bản mất nút</h3>
<div class="callout warn"><p><strong>Trước khi chạy các script Node bên dưới:</strong> tạo thư mục <code>chay/k8s-0-2-kien-truc/</code> ở thư mục gốc dự án của bạn và lưu từng tệp YAML, <code>.mjs</code> theo đúng đường dẫn. Chạy lệnh từ <strong>thư mục gốc dự án</strong> với Node.js 22+ và gói <code>js-yaml</code> bản 4 (<code>npm install js-yaml@4</code>). Toàn bộ khối output <code>.out</code> nguyên văn dưới đây được đo/chạy thật trên máy soạn (macOS arm64, Node.js <code>v26.8.1</code>, <code>kubectl v1.34.1</code> chỉ client, <code>js-yaml 4.2.0</code>) — phiên bản trên máy bạn có thể khác.</p></div>

<h4>Bước 1 — Sinh manifest Deployment thật bằng <code>kubectl</code> client (chưa cần cụm)</h4>
<p>Ngay cả khi chưa nối vào cụm nào, <code>kubectl</code> vẫn tạo được manifest YAML chuẩn cú pháp ngay phía client nhờ cờ <code>--dry-run=client -o yaml</code>. Ta đặt <code>KUBECONFIG</code> trỏ tới tệp rỗng để bảo đảm lệnh không chạm tới bất kỳ cụm nào:</p>
<pre><code class="language-bash">KUBECONFIG=tmp/kubeconfig-trong kubectl create deployment labflow-api --image=nginx:1.27 --replicas=2 --port=80 --dry-run=client -o yaml</code></pre>
<div class="out">apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}</div>
<p>Hãy để ý dòng cuối cùng <code>status: {}</code> — bạn chỉ điền vào <code>spec</code> (trạng thái mong muốn); còn Control Plane và <code>kubelet</code> sẽ liên tục ghi đè phần <code>status</code> (trạng thái thực tế).</p>

<h4>Bước 2 — Khai báo cấu trúc cụm 3 nút (<code>cluster-topology.yaml</code>)</h4>
<p>Lưu tệp sau tại <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>. Cả hai chương trình mô phỏng bên dưới đều đọc trực tiếp tệp YAML này bằng <code>js-yaml</code>, nên lát nữa bạn có thể sửa <code>taints</code>, <code>etcdMembers</code> hay RAM của nút rồi chạy lại để thấy quyết định kiến trúc đổi ngay trước mắt:</p>
<pre><code class="language-yaml"><span class="tok-comment"># chay/k8s-0-2-kien-truc/cluster-topology.yaml</span>
<span class="tok-comment"># Mô tả cấu trúc cụm LabFlow 3 nút dùng cho các mô phỏng kiến trúc Bài 0.2</span>
clusterName: labflow
etcdMembers: 3
defaultNotReadyTolerationSeconds: 300
nodes:
  - name: labflow-control-plane
    role: control-plane
    status: Ready
    podCidr: 10.244.0.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints:
      - key: node-role.kubernetes.io/control-plane
        effect: NoSchedule
    runningPods:
      - kube-apiserver-labflow-control-plane
      - etcd-labflow-control-plane
      - kube-scheduler-labflow-control-plane
      - kube-controller-manager-labflow-control-plane
  - name: labflow-worker
    role: worker
    status: Ready
    podCidr: 10.244.1.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints: []
    runningPods: []
  - name: labflow-worker2
    role: worker
    status: Ready
    podCidr: 10.244.2.0/24
    allocatableCpuMilli: 2000
    allocatableMemMi: 2048
    taints: []
    runningPods: []</code></pre>

<h4>Bước 3 — Theo dấu hành trình 6 bước từ <code>kubectl</code> tới <code>kube-proxy</code></h4>
<p>Lưu tệp sau tại <code>chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code>. Chương trình sinh thật hai tệp <code>labflow-api.yaml</code> và <code>labflow-svc.yaml</code> bằng <code>kubectl --dry-run=client</code>, đọc kiểm lại bằng <code>js-yaml</code>, rồi mô phỏng từng số phiên bản (revision) của <code>etcd</code> tăng lên khi mỗi thành phần làm việc qua <code>kube-apiserver</code>:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</span>
<span class="tok-comment">// Sinh manifest thật bằng kubectl client (--dry-run=client), kiểm bằng js-yaml,</span>
<span class="tok-comment">// rồi mô phỏng hành trình 6 bước của kubectl apply qua Control Plane và Worker Node.</span>
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const dir = 'chay/k8s-0-2-kien-truc';
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

<span class="tok-comment">// 1. Sinh manifest THẬT bằng kubectl client (không cần cụm)</span>
const deployYaml = execFileSync(
  'kubectl',
  [
    'create', 'deployment', 'labflow-api',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { encoding: 'utf8', env }
);
const svcYaml = execFileSync(
  'kubectl',
  [
    'create', 'service', 'clusterip', 'labflow-api',
    '--tcp=80:80',
    '--dry-run=client',
    '-o', 'yaml',
  ],
  { encoding: 'utf8', env }
);

const deployPath = path.join(dir, 'labflow-api.yaml');
const svcPath = path.join(dir, 'labflow-svc.yaml');
fs.writeFileSync(deployPath, deployYaml);
fs.writeFileSync(svcPath, svcYaml);

const deployObj = yaml.load(fs.readFileSync(deployPath, 'utf8'));
const svcObj = yaml.load(fs.readFileSync(svcPath, 'utf8'));
const topo = yaml.load(fs.readFileSync(path.join(dir, 'cluster-topology.yaml'), 'utf8'));

console.log('=== PHẦN 1: KIỂM CHỨNG MANIFEST SINH BẰNG KUBECTL CLIENT ===');
console.log(
  '1) ' + deployPath + ' -&gt; ' + deployObj.apiVersion + ' | ' + deployObj.kind +
  ' | name=' + deployObj.metadata.name +
  ' | replicas=' + deployObj.spec.replicas +
  ' | image=' + deployObj.spec.template.spec.containers[0].image
);
console.log(
  '2) ' + svcPath + ' -&gt; ' + svcObj.apiVersion + ' | ' + svcObj.kind +
  ' | name=' + svcObj.metadata.name +
  ' | type=' + svcObj.spec.type +
  ' | port=' + svcObj.spec.ports[0].port
);
console.log(
  '3) ' + path.join(dir, 'cluster-topology.yaml') + ' -&gt; cluster=' + topo.clusterName +
  ' | nodes=' + topo.nodes.length
);

<span class="tok-comment">// 2. Mô phỏng hành trình 6 bước qua từng thành phần kiến trúc</span>
console.log('');
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/');
console.log('Phạm vi: giữ đúng vai trò từng thành phần &amp; luồng watch qua kube-apiserver; bỏ qua TLS, protobuf, mạng CNI thật.');

let etcdRevision = 100;
const etcdStore = new Map();
function writeEtcd(key, value, writer) {
  etcdRevision += 1;
  etcdStore.set(key, { revision: etcdRevision, value });
  console.log('  [etcd] rev=' + etcdRevision + ' &lt;- ' + writer + ' ghi ' + key);
}

const appName = deployObj.metadata.name;
const desiredReplicas = deployObj.spec.replicas;
const image = deployObj.spec.template.spec.containers[0].image;
const podRequestCpu = 250;
const podRequestMem = 256;

console.log('');
console.log('--- Bước 1 &amp; 2: kubectl -&gt; kube-apiserver -&gt; etcd ---');
console.log('[kubectl] Đọc kubeconfig, gửi HTTP POST Deployment/' + appName + ' (replicas=' + desiredReplicas + ') tới kube-apiserver.');
console.log('[kube-apiserver] AuthN (client cert) OK -&gt; AuthZ (RBAC) OK -&gt; Admission &amp; Schema validation OK.');
writeEtcd('/registry/deployments/default/' + appName, { replicas: desiredReplicas, image }, 'kube-apiserver');
console.log('[kube-apiserver] Trả HTTP 201 Created cho kubectl. (Chú ý: CHƯA có container nào chạy!)');

console.log('');
console.log('--- Bước 3: kube-controller-manager (vòng điều hoà) ---');
console.log('[Deployment controller] Watch thấy Deployment/' + appName + ' -&gt; tạo ReplicaSet/' + appName + '-rs1 (replicas=' + desiredReplicas + ').');
writeEtcd('/registry/replicasets/default/' + appName + '-rs1', { replicas: desiredReplicas }, 'kube-apiserver (cho controller-manager)');
const pods = [];
for (let i = 1; i &lt;= desiredReplicas; i += 1) {
  const podName = appName + '-rs1-sim' + i;
  const pod = { name: podName, phase: 'Pending', nodeName: null, ip: null };
  pods.push(pod);
  console.log('[ReplicaSet controller] Mong muốn ' + desiredReplicas + ', hiện có ' + (i - 1) + ' -&gt; tạo Pod/' + podName + ' (nodeName=trống, phase=Pending).');
  writeEtcd('/registry/pods/default/' + podName, { ...pod }, 'kube-apiserver (cho controller-manager)');
}

console.log('');
console.log('--- Bước 4: kube-scheduler (Lọc -&gt; Chấm điểm -&gt; Binding) ---');
const assignedCount = new Map(topo.nodes.map((n) =&gt; [n.name, n.runningPods.length]));
for (const pod of pods) {
  console.log('[kube-scheduler] Watch thấy Pod/' + pod.name + ' chưa có spec.nodeName.');
  const candidates = [];
  for (const node of topo.nodes) {
    const hasControlTaint = node.taints.some((t) =&gt; t.effect === 'NoSchedule');
    if (node.status !== 'Ready') {
      console.log('  Lọc LOẠI ' + node.name + ': trạng thái ' + node.status);
      continue;
    }
    if (hasControlTaint) {
      console.log('  Lọc LOẠI ' + node.name + ': có taint NoSchedule (Pod không có toleration)');
      continue;
    }
    if (node.allocatableCpuMilli &lt; podRequestCpu || node.allocatableMemMi &lt; podRequestMem) {
      console.log('  Lọc LOẠI ' + node.name + ': không đủ tài nguyên');
      continue;
    }
    candidates.push(node);
  }
  candidates.sort((a, b) =&gt; assignedCount.get(a.name) - assignedCount.get(b.name));
  const chosen = candidates[0];
  pod.nodeName = chosen.name;
  assignedCount.set(chosen.name, assignedCount.get(chosen.name) + 1);
  console.log('  Chấm điểm -&gt; CHỌN ' + chosen.name + ' (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:');
  writeEtcd('/registry/pods/default/' + pod.name, { ...pod }, 'kube-apiserver (cho kube-scheduler)');
}

console.log('');
console.log('--- Bước 5: kubelet + containerd trên từng Worker Node ---');
const nodeByName = new Map(topo.nodes.map((n) =&gt; [n.name, n]));
const ipCounterByNode = new Map();
for (const pod of pods) {
  const node = nodeByName.get(pod.nodeName);
  const cidrPrefix = node.podCidr.split('.').slice(0, 3).join('.') + '.';
  const ipSuffix = ipCounterByNode.get(pod.nodeName) ?? 11;
  ipCounterByNode.set(pod.nodeName, ipSuffix + 1);
  pod.ip = cidrPrefix + ipSuffix;
  pod.phase = 'Running';
  console.log('[kubelet@' + pod.nodeName + '] Watch thấy Pod/' + pod.name + ' được gán cho mình.');
  console.log('  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh ' + image + ', cấp IP ' + pod.ip + ' (dải ' + node.podCidr + ') qua CNI, khởi chạy container.');
  console.log('  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):');
  writeEtcd('/registry/pods/default/' + pod.name, { ...pod }, 'kube-apiserver (cho kubelet@' + pod.nodeName + ')');
}

console.log('');
console.log('--- Bước 6: EndpointSlice controller &amp; kube-proxy (khi đã có Service/' + svcObj.metadata.name + ') ---');
const endpoints = pods.map((p) =&gt; p.ip + ':80');
writeEtcd('/registry/endpointslices/default/' + svcObj.metadata.name, { endpoints }, 'kube-apiserver (cho controller-manager)');
for (const node of topo.nodes.filter((n) =&gt; n.role === 'worker')) {
  console.log('[kube-proxy@' + node.name + '] Cập nhật quy tắc chuyển tiếp Service/' + svcObj.metadata.name + ':80 -&gt; [' + endpoints.join(', ') + '].');
}
console.log('HOÀN TẤT: etcd ở revision ' + etcdRevision + '; mọi trạng thái cụm đều đi qua kube-apiserver.');</code></pre>
<p>Chạy từ thư mục gốc dự án:</p>
<pre><code class="language-bash">node chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code></pre>
<div class="out">=== PHẦN 1: KIỂM CHỨNG MANIFEST SINH BẰNG KUBECTL CLIENT ===
1) chay/k8s-0-2-kien-truc/labflow-api.yaml -&gt; apps/v1 | Deployment | name=labflow-api | replicas=2 | image=nginx:1.27
2) chay/k8s-0-2-kien-truc/labflow-svc.yaml -&gt; v1 | Service | name=labflow-api | type=ClusterIP | port=80
3) chay/k8s-0-2-kien-truc/cluster-topology.yaml -&gt; cluster=labflow | nodes=3

MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/
Phạm vi: giữ đúng vai trò từng thành phần &amp; luồng watch qua kube-apiserver; bỏ qua TLS, protobuf, mạng CNI thật.

--- Bước 1 &amp; 2: kubectl -&gt; kube-apiserver -&gt; etcd ---
[kubectl] Đọc kubeconfig, gửi HTTP POST Deployment/labflow-api (replicas=2) tới kube-apiserver.
[kube-apiserver] AuthN (client cert) OK -&gt; AuthZ (RBAC) OK -&gt; Admission &amp; Schema validation OK.
  [etcd] rev=101 &lt;- kube-apiserver ghi /registry/deployments/default/labflow-api
[kube-apiserver] Trả HTTP 201 Created cho kubectl. (Chú ý: CHƯA có container nào chạy!)

--- Bước 3: kube-controller-manager (vòng điều hoà) ---
[Deployment controller] Watch thấy Deployment/labflow-api -&gt; tạo ReplicaSet/labflow-api-rs1 (replicas=2).
  [etcd] rev=102 &lt;- kube-apiserver (cho controller-manager) ghi /registry/replicasets/default/labflow-api-rs1
[ReplicaSet controller] Mong muốn 2, hiện có 0 -&gt; tạo Pod/labflow-api-rs1-sim1 (nodeName=trống, phase=Pending).
  [etcd] rev=103 &lt;- kube-apiserver (cho controller-manager) ghi /registry/pods/default/labflow-api-rs1-sim1
[ReplicaSet controller] Mong muốn 2, hiện có 1 -&gt; tạo Pod/labflow-api-rs1-sim2 (nodeName=trống, phase=Pending).
  [etcd] rev=104 &lt;- kube-apiserver (cho controller-manager) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 4: kube-scheduler (Lọc -&gt; Chấm điểm -&gt; Binding) ---
[kube-scheduler] Watch thấy Pod/labflow-api-rs1-sim1 chưa có spec.nodeName.
  Lọc LOẠI labflow-control-plane: có taint NoSchedule (Pod không có toleration)
  Chấm điểm -&gt; CHỌN labflow-worker (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:
  [etcd] rev=105 &lt;- kube-apiserver (cho kube-scheduler) ghi /registry/pods/default/labflow-api-rs1-sim1
[kube-scheduler] Watch thấy Pod/labflow-api-rs1-sim2 chưa có spec.nodeName.
  Lọc LOẠI labflow-control-plane: có taint NoSchedule (Pod không có toleration)
  Chấm điểm -&gt; CHỌN labflow-worker2 (ít Pod hơn để trải đều). Ghi binding qua kube-apiserver:
  [etcd] rev=106 &lt;- kube-apiserver (cho kube-scheduler) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 5: kubelet + containerd trên từng Worker Node ---
[kubelet@labflow-worker] Watch thấy Pod/labflow-api-rs1-sim1 được gán cho mình.
  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh nginx:1.27, cấp IP 10.244.1.11 (dải 10.244.1.0/24) qua CNI, khởi chạy container.
  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):
  [etcd] rev=107 &lt;- kube-apiserver (cho kubelet@labflow-worker) ghi /registry/pods/default/labflow-api-rs1-sim1
[kubelet@labflow-worker2] Watch thấy Pod/labflow-api-rs1-sim2 được gán cho mình.
  -&gt; Gọi CRI (containerd): kéo/kiểm ảnh nginx:1.27, cấp IP 10.244.2.11 (dải 10.244.2.0/24) qua CNI, khởi chạy container.
  -&gt; Gửi cập nhật qua subresource /status tới kube-apiserver (lưu vào chính khoá Pod trong etcd):
  [etcd] rev=108 &lt;- kube-apiserver (cho kubelet@labflow-worker2) ghi /registry/pods/default/labflow-api-rs1-sim2

--- Bước 6: EndpointSlice controller &amp; kube-proxy (khi đã có Service/labflow-api) ---
  [etcd] rev=109 &lt;- kube-apiserver (cho controller-manager) ghi /registry/endpointslices/default/labflow-api
[kube-proxy@labflow-worker] Cập nhật quy tắc chuyển tiếp Service/labflow-api:80 -&gt; [10.244.1.11:80, 10.244.2.11:80].
[kube-proxy@labflow-worker2] Cập nhật quy tắc chuyển tiếp Service/labflow-api:80 -&gt; [10.244.1.11:80, 10.244.2.11:80].
HOÀN TẤT: etcd ở revision 109; mọi trạng thái cụm đều đi qua kube-apiserver.</div>
<p><strong>Nhìn kỹ các dòng revision 101 tới 109:</strong> mọi lần ghi vào <code>etcd</code> — dù do <code>kubectl</code>, <code>kube-controller-manager</code>, <code>kube-scheduler</code> hay <code>kubelet</code> yêu cầu — đều do <strong><code>kube-apiserver</code> đứng ra ghi hộ</strong>. Hãy chú ý hai chi tiết sát thực tế ở Bước 5: mỗi Worker Node cấp IP cho Pod từ dải CIDR riêng của mình (<code>10.244.1.x</code> trên <code>labflow-worker</code>, <code>10.244.2.x</code> trên <code>labflow-worker2</code>), và tuy <code>kubelet</code> gửi cập nhật qua subresource <code>/status</code> của API server nhưng <code>kube-apiserver</code> vẫn ghi vào <strong>chính khoá Pod</strong> (<code>/registry/pods/default/…</code>) trong <code>etcd</code>.</p>

<h4>Bước 4 — Mô phỏng ba kịch bản sự cố kiến trúc (<code>02-etcd-quorum-and-failure-sim.mjs</code>)</h4>
<p>Lưu chương trình thứ hai tại <code>chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code>. Script đọc chính <code>cluster-topology.yaml</code> cùng <code>labflow-api.yaml</code> vừa sinh ở Bước 3 để kiểm chứng toán học quorum của <code>etcd</code>, kịch bản Control Plane chết tạm thời và kịch bản một Worker Node mất điện đột ngột:</p>
<pre><code class="language-javascript"><span class="tok-comment">// chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</span>
<span class="tok-comment">// Mô phỏng 3 câu hỏi "Nếu... thì sao?" cốt lõi của kiến trúc cụm Kubernetes:</span>
<span class="tok-comment">// (A) Quorum của etcd (Raft) với 1..5 thành viên</span>
<span class="tok-comment">// (B) Control plane ngừng hoạt động tạm thời</span>
<span class="tok-comment">// (C) Một Worker Node rút điện đột ngột và cửa sổ tolerationSeconds (mặc định 300s = 5 phút)</span>
import fs from 'node:fs';
import yaml from 'js-yaml';

const topo = yaml.load(fs.readFileSync('chay/k8s-0-2-kien-truc/cluster-topology.yaml', 'utf8'));
const deploy = yaml.load(fs.readFileSync('chay/k8s-0-2-kien-truc/labflow-api.yaml', 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/ và https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/');
console.log('Phạm vi: mô phỏng quy tắc toán học quorum Raft và cửa sổ tolerationSeconds=' + topo.defaultNotReadyTolerationSeconds + 's; bỏ qua độ trễ mạng/phân vùng thực tế.');

console.log('');
console.log('=== THÍ NGHIỆM A: QUORUM CỦA ETCD (KHO TRẠNG THÁI DÙNG RAFT) ===');
console.log('Số nút etcd | Quorum cần sống | Chịu mất tối đa | Ghi chú kiến trúc');
for (const n of [1, 2, 3, 4, 5]) {
  const quorum = Math.floor(n / 2) + 1;
  const faultTol = n - quorum;
  let note = 'Ổn định cho production';
  if (n === 1) note = 'Chỉ dùng học/dev (mất 1 là sập)';
  else if (n === 2) note = 'KHÔNG chịu lỗi tốt hơn 1 nút (vẫn chịu mất 0)';
  else if (n === 4) note = 'Chịu mất tối đa 1 như 3 nút nhưng chậm ghi hơn';
  console.log(
    String(n).padEnd(11) + ' | ' +
    String(quorum).padEnd(15) + ' | ' +
    String(faultTol).padEnd(15) + ' | ' + note
  );
}
const curQuorum = Math.floor(topo.etcdMembers / 2) + 1;
console.log('-&gt; Theo cluster-topology.yaml (etcdMembers=' + topo.etcdMembers + '): cần tối thiểu ' + curQuorum + ' nút sống; chịu mất tối đa ' + (topo.etcdMembers - curQuorum) + ' nút.');

console.log('');
console.log('=== THÍ NGHIỆM B: NẾU CONTROL PLANE CHẾT TẠM THỜI THÌ SAO? ===');
const runningPods = [
  { name: deploy.metadata.name + '-sim1', node: 'labflow-worker', status: 'Running', servingHttp: true },
  { name: deploy.metadata.name + '-sim2', node: 'labflow-worker2', status: 'Running', servingHttp: true },
];
let controlPlaneUp = false;
console.log('Sự kiện: kube-apiserver ngừng phản hồi (controlPlaneUp=' + controlPlaneUp + ').');
console.log('1) Khách gọi HTTP tới Service/' + deploy.metadata.name + ' -&gt; ' +
  runningPods.filter((p) =&gt; p.servingHttp).map((p) =&gt; p.name + '@' + p.node + ' (200 OK)').join(', '));
console.log('   =&gt; Ứng dụng VẪN CHẠY vì lưu lượng dữ liệu (data plane) đi thẳng tới Pod, không qua kube-apiserver.');
console.log('2) Lập trình viên chạy lệnh kubectl scale deployment/' + deploy.metadata.name + ' --replicas=3:');
console.log('   =&gt; THẤT BẠI (không thể ghi trạng thái mới vào etcd khi kube-apiserver tắt).');
console.log('3) Giả sử Pod ' + runningPods[0].name + ' mất hẳn (ví dụ nút ' + runningPods[0].node + ' hỏng hoặc Pod bị xoá):');
runningPods[0].status = 'Lost';
runningPods[0].servingHttp = false;
console.log('   =&gt; Lưu ý: nếu chỉ tiến trình container crash trên nút còn khoẻ, kubelet VẪN tự khởi động lại container tại chỗ theo restartPolicy.');
console.log('   =&gt; Nhưng khi Pod mất hẳn, KHÔNG có ReplicaSet controller tạo Pod thay, không xếp lại sang nút khác và không cập nhật EndpointSlice; cụm chỉ còn 1/' + deploy.spec.replicas + ' bản sống cho tới khi Control Plane khôi phục.');

console.log('');
console.log('=== THÍ NGHIỆM C: MỘT WORKER NODE MẤT ĐIỆN ĐỘT NGỘT (tolerationSeconds=' + topo.defaultNotReadyTolerationSeconds + 's) ===');
controlPlaneUp = true;
const tolerationSec = topo.defaultNotReadyTolerationSeconds;
const worker1 = topo.nodes.find((n) =&gt; n.name === 'labflow-worker');
const worker2 = topo.nodes.find((n) =&gt; n.name === 'labflow-worker2');
console.log('t = 0s: ' + worker1.name + ' mất điện. kubelet ngừng gửi heartbeat.');
console.log('t = T0 (sau vài chục giây tuỳ cấu hình): Node controller đổi ' + worker1.name + ' -&gt; NotReady và gắn taint node.kubernetes.io/unreachable:NoExecute.');
const checkpoints = [
  Math.floor(tolerationSec / 3),
  Math.floor((tolerationSec * 2) / 3),
].filter((sec, idx, arr) =&gt; sec &gt; 0 &amp;&amp; sec &lt; tolerationSec &amp;&amp; arr.indexOf(sec) === idx);
for (const sec of checkpoints) {
  console.log('t = T0 + ' + sec + 's: Pod ' + deploy.metadata.name + '-sim1 vẫn còn gắn với ' + worker1.name + ' (mới qua ' + sec + 's / ' + tolerationSec + 's). CHƯA tạo Pod thay.');
}
const tolerationMins = tolerationSec % 60 === 0
  ? String(tolerationSec / 60)
  : (tolerationSec / 60).toFixed(1);
const minsLabel = tolerationSec &gt;= 60 ? ' (' + tolerationMins + ' phút)' : '';
console.log('t = T0 + ' + tolerationSec + 's: Hết cửa sổ tolerationSeconds=' + tolerationSec + 's' + minsLabel + '!');
console.log('  -&gt; Node controller đánh dấu đuổi (evict) Pod ' + deploy.metadata.name + '-sim1 khỏi ' + worker1.name + '.');
console.log('  -&gt; ReplicaSet controller thấy số Pod sẵn sàng giảm xuống 1/' + deploy.spec.replicas + ' -&gt; tạo Pod mới ' + deploy.metadata.name + '-sim3.');
console.log('  -&gt; kube-scheduler lọc bỏ ' + worker1.name + ' (NotReady) và labflow-control-plane (taint NoSchedule) -&gt; chọn ' + worker2.name + '.');
console.log('  -&gt; kubelet@' + worker2.name + ' gọi containerd dựng ' + deploy.metadata.name + '-sim3 -&gt; Running (đủ 2/' + deploy.spec.replicas + ' bản).');</code></pre>
<p>Chạy chương trình:</p>
<pre><code class="language-bash">node chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/architecture/ và https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/
Phạm vi: mô phỏng quy tắc toán học quorum Raft và cửa sổ tolerationSeconds=300s; bỏ qua độ trễ mạng/phân vùng thực tế.

=== THÍ NGHIỆM A: QUORUM CỦA ETCD (KHO TRẠNG THÁI DÙNG RAFT) ===
Số nút etcd | Quorum cần sống | Chịu mất tối đa | Ghi chú kiến trúc
1           | 1               | 0               | Chỉ dùng học/dev (mất 1 là sập)
2           | 2               | 0               | KHÔNG chịu lỗi tốt hơn 1 nút (vẫn chịu mất 0)
3           | 2               | 1               | Ổn định cho production
4           | 3               | 1               | Chịu mất tối đa 1 như 3 nút nhưng chậm ghi hơn
5           | 3               | 2               | Ổn định cho production
-&gt; Theo cluster-topology.yaml (etcdMembers=3): cần tối thiểu 2 nút sống; chịu mất tối đa 1 nút.

=== THÍ NGHIỆM B: NẾU CONTROL PLANE CHẾT TẠM THỜI THÌ SAO? ===
Sự kiện: kube-apiserver ngừng phản hồi (controlPlaneUp=false).
1) Khách gọi HTTP tới Service/labflow-api -&gt; labflow-api-sim1@labflow-worker (200 OK), labflow-api-sim2@labflow-worker2 (200 OK)
   =&gt; Ứng dụng VẪN CHẠY vì lưu lượng dữ liệu (data plane) đi thẳng tới Pod, không qua kube-apiserver.
2) Lập trình viên chạy lệnh kubectl scale deployment/labflow-api --replicas=3:
   =&gt; THẤT BẠI (không thể ghi trạng thái mới vào etcd khi kube-apiserver tắt).
3) Giả sử Pod labflow-api-sim1 mất hẳn (ví dụ nút labflow-worker hỏng hoặc Pod bị xoá):
   =&gt; Lưu ý: nếu chỉ tiến trình container crash trên nút còn khoẻ, kubelet VẪN tự khởi động lại container tại chỗ theo restartPolicy.
   =&gt; Nhưng khi Pod mất hẳn, KHÔNG có ReplicaSet controller tạo Pod thay, không xếp lại sang nút khác và không cập nhật EndpointSlice; cụm chỉ còn 1/2 bản sống cho tới khi Control Plane khôi phục.

=== THÍ NGHIỆM C: MỘT WORKER NODE MẤT ĐIỆN ĐỘT NGỘT (tolerationSeconds=300s) ===
t = 0s: labflow-worker mất điện. kubelet ngừng gửi heartbeat.
t = T0 (sau vài chục giây tuỳ cấu hình): Node controller đổi labflow-worker -&gt; NotReady và gắn taint node.kubernetes.io/unreachable:NoExecute.
t = T0 + 100s: Pod labflow-api-sim1 vẫn còn gắn với labflow-worker (mới qua 100s / 300s). CHƯA tạo Pod thay.
t = T0 + 200s: Pod labflow-api-sim1 vẫn còn gắn với labflow-worker (mới qua 200s / 300s). CHƯA tạo Pod thay.
t = T0 + 300s: Hết cửa sổ tolerationSeconds=300s (5 phút)!
  -&gt; Node controller đánh dấu đuổi (evict) Pod labflow-api-sim1 khỏi labflow-worker.
  -&gt; ReplicaSet controller thấy số Pod sẵn sàng giảm xuống 1/2 -&gt; tạo Pod mới labflow-api-sim3.
  -&gt; kube-scheduler lọc bỏ labflow-worker (NotReady) và labflow-control-plane (taint NoSchedule) -&gt; chọn labflow-worker2.
  -&gt; kubelet@labflow-worker2 gọi containerd dựng labflow-api-sim3 -&gt; Running (đủ 2/2 bản).</div>

<p><strong>Phạm vi trung thực của hai mô phỏng:</strong> các script Node trên tái hiện đúng quy tắc kiến trúc hình sao qua <code>kube-apiserver</code>, công thức quorum của Raft và cửa sổ chờ đuổi Pod mặc định <code>tolerationSeconds=300</code> trong tài liệu chính thức. Chúng cố tình bỏ qua bắt tay TLS, mã hoá protobuf, phân vùng mạng thật và cgroup Linux. Không bao giờ coi output mô phỏng là output <code>kubectl</code> thật — hãy tự tay soi cụm <code>kind</code> của bạn ở Bước 5 ngay sau đây.</p>

<h4>Bước 5 — Tự tay soi các thành phần thật trên cụm <code>kind</code> của bạn</h4>
<p>Cần cụm <code>kind</code> 3 nút tên <code>labflow</code> bạn đã dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>. Gõ lần lượt các lệnh sau để nhìn tận mắt từng tiến trình ta vừa học:</p>
<pre><code class="language-bash"><span class="tok-comment"># 1. Xác nhận bạn đang trỏ đúng context kind-labflow cục bộ</span>
kubectl config current-context

<span class="tok-comment"># 2. Soi cả 3 nút và kiểm tra cột CONTAINER-RUNTIME đang là containerd</span>
kubectl get nodes -o wide

<span class="tok-comment"># 3. Liệt kê toàn bộ Pod của Control Plane và addon trong namespace kube-system</span>
kubectl get pods -n kube-system -o wide

<span class="tok-comment"># 4. Soi taint NoSchedule đang bảo vệ nút labflow-control-plane</span>
kubectl describe node labflow-control-plane

<span class="tok-comment"># 5. Ngó vào trong container nút kind: Static Pod manifest vs dịch vụ systemd kubelet</span>
docker exec labflow-control-plane ls -la /etc/kubernetes/manifests
docker exec labflow-worker systemctl status kubelet --no-pager

<span class="tok-comment"># 6. Áp CẢ Deployment lẫn Service sinh ở Bước 3, rồi xem Pod, EndpointSlice và chuỗi sự kiện thật</span>
kubectl apply -f chay/k8s-0-2-kien-truc/labflow-api.yaml
kubectl apply -f chay/k8s-0-2-kien-truc/labflow-svc.yaml
kubectl get pods -o wide
kubectl get endpointslices -l kubernetes.io/service-name=labflow-api
kubectl get events --sort-by='.lastTimestamp'

<span class="tok-comment"># 7. Dọn dẹp Service và Deployment thử nghiệm sau khi xem xong</span>
kubectl delete -f chay/k8s-0-2-kien-truc/labflow-svc.yaml
kubectl delete -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl get nodes -o wide</code> liệt kê đủ 3 nút ở trạng thái <code>Ready</code> (<code>labflow-control-plane</code>, <code>labflow-worker</code>, <code>labflow-worker2</code>) với cột <code>CONTAINER-RUNTIME</code> bắt đầu bằng <code>containerd://</code>. Lệnh <code>kubectl get pods -n kube-system -o wide</code> hiện đủ <code>kube-apiserver-labflow-control-plane</code>, <code>etcd-labflow-control-plane</code>, <code>kube-scheduler-labflow-control-plane</code>, <code>kube-controller-manager-labflow-control-plane</code> nằm trên nút <code>labflow-control-plane</code>, cùng <code>kube-proxy-*</code> và <code>kindnet-*</code> trên mọi nút và các Pod <code>coredns-*</code>. Lệnh <code>kubectl describe node labflow-control-plane</code> hiện dòng <code>Taints: node-role.kubernetes.io/control-plane:NoSchedule</code>. Hai lệnh <code>docker exec</code> cho thấy đúng 4 tệp YAML Static Pod trong <code>/etc/kubernetes/manifests</code> và xác nhận <code>kubelet</code> đang chạy ở dạng dịch vụ <code>systemd</code> (active) trên <code>labflow-worker</code>. Cuối cùng, <code>kubectl get events</code> hiện đúng chuỗi sự kiện tiếp sức (<code>ScalingReplicaSet</code> → <code>Scheduled</code> → <code>Pulling</code>/<code>Pulled</code> → <code>Created</code> → <code>Started</code>), <code>kubectl get pods -o wide</code> hiện 2 Pod ở trạng thái <code>Running</code> (<code>1/1</code>) nằm trên các Worker Node, và <code>kubectl get endpointslices</code> liệt kê 2 IP của hai Pod đó gắn với cổng <code>80</code> của Service <code>labflow-api</code>. <strong>Đạt khi:</strong> bạn chỉ đúng vai trò của từng Pod trong <code>kube-system</code>, kiểm chứng được cả 2 Pod <code>labflow-api</code> chạy trên Worker Node (không trên <code>labflow-control-plane</code>) và thấy đủ 2 IP Pod trong EndpointSlice của <code>labflow-api</code>.</p></div>

<h3>6. "Nếu… thì sao?", ba cái bẫy kinh điển, góc kẻ xấu và đối chiếu cuongthai.com</h3>
<p>Cách kiểm tra nhanh nhất xem bạn đã hiểu thật kiến trúc cụm hay chưa là đặt câu hỏi: <em>nếu một mảnh ghép bỗng nhiên tắt điện thì chuyện gì xảy ra?</em> Nhìn lại dòng thời gian khi một Worker Node mất điện đột ngột:</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0s</span><span class="lz-t">Worker mất điện</span><span class="lz-d"><code>labflow-worker</code> im bặt; <code>kubelet</code> trên nút đó ngừng gia hạn nhịp tim Node Lease.</span></div>
  <div class="lz-step"><span class="lz-k">t = T0</span><span class="lz-t">Đánh dấu <code>NotReady</code></span><span class="lz-d">Sau vài chục giây (tuỳ cấu hình), Node controller đổi trạng thái nút sang <code>NotReady</code> và gắn taint <code>node.kubernetes.io/unreachable:NoExecute</code>.</span></div>
  <div class="lz-step"><span class="lz-k">T0 → T0 + 300s</span><span class="lz-t">Chờ đủ 5 phút</span><span class="lz-d">Vì Kubernetes tự gắn toleration mặc định <code>tolerationSeconds=300</code>, Pod vẫn dính trên nút hỏng suốt 5 phút (tránh việc cả cụm hoảng loạn di chuyển Pod chỉ vì mạng chập chờn vài giây).</span></div>
  <div class="lz-step"><span class="lz-k">t = T0 + 300s</span><span class="lz-t">Đuổi &amp; xếp lại</span><span class="lz-d">Pod bị đuổi (evict); ReplicaSet controller tạo Pod thay thế; <code>kube-scheduler</code> chọn <code>labflow-worker2</code>; <code>kubelet</code> bật container mới.</span></div>
</div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng Worker Node chết thì Pod dựng lại sau 2 giây (hoặc tưởng readiness probe ngắt lưu lượng tức thì).</strong> Người mới học hay nghĩ máy sập là Kubernetes dựng ngay Pod thay trong tích tắc, hoặc tin rằng cài readiness probe là lưu lượng lập tức ngừng đẩy vào nút chết. Thực tế khi một Worker Node mất điện, <code>kubelet</code> trên đó cũng tắt nên không còn chạy probe — việc ngắt lưu lượng <em>không</em> tức thì. Phải sau vài chục giây Node controller mới đánh dấu nút <code>NotReady</code> và chuyển các Pod trên đó sang trạng thái not-ready; lúc ấy <code>EndpointSlice</code> mới loại chúng khỏi danh sách phục vụ (và Kubernetes vẫn chờ tiếp cửa sổ mặc định <code>tolerationSeconds=300</code> — 5 phút — mới đuổi và dựng Pod thay sang nút khác). Nếu bạn chỉ chạy <code>replicas: 1</code> trên nút đó, dịch vụ sẽ chết hơn 5 phút; còn trong khoảng thời gian trước khi nút bị đánh dấu <code>NotReady</code>, request vẫn có thể lỗi. <strong>Cách tránh:</strong> luôn chạy ít nhất 2 bản sao trên các Worker Node khác nhau, và cấu hình timeout/retry hợp lý phía client để vượt qua khoảng thời gian phát hiện sự cố đó.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — tưởng Control Plane sập là trang web sập ngay hay container crash không tự khởi động lại (hoặc đem <code>etcd</code> ra làm CSDL của ứng dụng).</strong> Hai hiểu lầm trái ngược này rất hay gây tai nạn lúc trực sự cố. Thứ nhất, nếu <code>kube-apiserver</code> ngừng phản hồi vài phút khi nâng cấp, các Pod Express/Next.js đang chạy trên Worker Node khoẻ mạnh VẪN phục vụ khách bình thường — và nếu một container crash ngay trên nút còn khoẻ, <code>kubelet</code> tại chỗ VẪN tự khởi động lại container đó theo <code>restartPolicy</code> — nên đừng hoảng loạn khởi động lại Worker Node! Điều thật sự bị dừng trong lúc mất Control Plane là thay đổi cụm (<code>kubectl</code>, deploy mới), tạo Pod thay thế (khi Pod bị xoá hẳn hoặc cả nút hỏng), xếp lại sang nút khác và cập nhật <code>EndpointSlice</code>. Thứ hai, tuyệt đối không dùng <code>etcd</code> để lưu dữ liệu nghiệp vụ của app hay xả hàng nghìn đối tượng/sự kiện rác vào API server; <code>etcd</code> chỉ thiết kế cho siêu dữ liệu cụm gọn nhẹ, làm nó phình to sẽ kéo chậm cả Control Plane.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — mở trần cổng <code>kube-apiserver</code> (6443), <code>etcd</code> (2379) hoặc <code>kubelet</code> (10250) thiếu xác thực.</strong> Đây chính là <strong>góc nhìn kẻ xấu</strong> vào bề mặt kiến trúc Kubernetes. Vì <code>kube-apiserver</code> là cổng duy nhất điều khiển toàn cụm, một lỗ hổng tại đây có thể đe doạ cả cụm — điển hình là <strong>CVE-2018-1002105</strong> (12/2018, Kubernetes issue #71411), lỗ hổng xử lý nâng cấp kết nối ở <code>kube-apiserver</code> ở mức nghiêm trọng cao cho phép leo thang quyền. Tệ không kém: nếu kẻ tấn công chạm thẳng được vào cổng <code>etcd</code> (<code>2379</code>) không bật mTLS và không mã hoá lúc lưu, chúng đọc thẳng được mọi <code>Secret</code> chưa mã hoá (gồm cả token ServiceAccount dạng Secret nếu có ai tạo thủ công) và có nguy cơ chiếm quyền kiểm soát cụm; nếu cổng <code>kubelet</code> (<code>10250</code>) cho truy cập ẩn danh, kẻ xấu có thể gọi thẳng API <code>kubelet</code> chạy lệnh trong container trên nút đó. Ngoài ra, hãy nhớ sự cố <strong>Datadog 08/03/2023</strong>: bản vá bảo mật tự động khởi động lại <code>systemd-networkd</code> trên các VM Ubuntu 22.04 làm xoá sạch bảng route do CNI Cilium quản lý — minh chứng rằng lớp Linux dưới mỗi Worker Node cũng nằm trong vùng ảnh hưởng của cụm. <strong>Cách phòng:</strong> chặn hoàn toàn cổng <code>6443</code>, <code>2379</code>/<code>2380</code> và <code>10250</code> khỏi Internet công khai, bật mTLS giữa API server và <code>etcd</code>, bật <code>EncryptionConfiguration</code>, tắt xác thực ẩn danh trên <code>kubelet</code> và áp RBAC quyền tối thiểu (học ở Chương 8 và sẽ học sâu hơn ở <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-7-2-kien-truc">Bảo mật Cloud, Container &amp; Kubernetes — Bài 7.2</a>).</p></div>

<div class="note-ct"><p><strong>Đối chiếu với <code>cuongthai.com</code> — và khi nào KHÔNG cần kiến trúc này:</strong> hiện tại <code>cuongthai.com</code> chạy Cloudflare → Nginx → Docker Compose (Next.js, Express, PostgreSQL, Redis) trên <strong>một VPS duy nhất 6 GB RAM</strong>, ảnh Docker dựng ở máy nhà (12 nhân / 31 GB RAM). Trên một VPS, chính bạn (cùng script deploy tay và cron GitHub Actions dọn đĩa hằng tuần) đang đóng vai "Control Plane", còn Docker Engine là "Worker Node". Tách Control Plane khỏi Worker Node chỉ phát huy giá trị khi bạn vận hành <em>nhiều máy chủ</em> để một máy hỏng không kéo sập cả bộ não lẫn dịch vụ. Nếu cố nhét cả bộ Control Plane (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) lên đúng chiếc VPS 6 GB đó, nó sẽ ngốn một phần lớn RAM chỉ để điều phối — mà khi VPS khởi động lại hoặc đầy đĩa (như sự cố 18/08/2026 lỗi <code>no space left on device</code>), cả Control Plane lẫn ứng dụng vẫn chết cùng nhau. Với một VPS, Docker Compose vẫn là lựa chọn hợp lý nhất; chỉ chuyển sang Kubernetes (ưu tiên dịch vụ managed để cloud gánh Control Plane — <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1</a>) khi bạn thật sự cần chịu lỗi nhiều máy, nhiều đội cùng deploy hoặc cập nhật tự động nhiều dịch vụ.</p></div>

<h3>7. 🏢 Ở công ty làm thế nào</h3>
<ul>
  <li><strong>Ưu tiên Control Plane được quản lý (Managed Kubernetes):</strong> nhiều đội kỹ thuật chọn <strong>EKS, GKE hoặc AKS</strong> để AWS/GCP/Azure vận hành, vá lỗi và sao lưu cụm <code>etcd</code> + <code>kube-apiserver</code> HA, còn đội mình tập trung vào Worker Node và manifest (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">Bài 10.1</a>).</li>
  <li><strong>Tự vận hành HA &amp; sao lưu <code>etcd</code> có lịch:</strong> doanh nghiệp chạy Kubernetes on-premises luôn dựng số lẻ nút Control Plane / <code>etcd</code> (3 hoặc 5 nút) đặt rải trên các vùng sẵn sàng hoặc tủ rack khác nhau, bật mã hoá lúc lưu cho <code>etcd</code>, chụp snapshot tự động đẩy ra ngoài cụm và diễn tập khôi phục thật.</li>
  <li><strong>Mọi manifest nằm trong Git, không sửa tay lên production:</strong> YAML nằm trong Git, được review như mã nguồn, và đưa vào cụm qua CI hoặc GitOps (Argo CD — <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">Bài 7.2</a>) thay vì kỹ sư gõ <code>kubectl apply</code> trực tiếp từ laptop.</li>
  <li><strong>Tách môi trường &amp; phân quyền theo vai:</strong> dev, staging và production tách biệt bằng namespace hoặc hẳn cụm riêng; lập trình viên thường chỉ có quyền đọc trên production và không bao giờ có quyền SSH vào Control Plane hay đụng thẳng vào <code>etcd</code>.</li>
  <li><strong>Nâng cấp cụm theo lịch &amp; đo chi phí theo namespace:</strong> vì mỗi bản minor của Kubernetes chỉ được vá bảo mật khoảng một năm (hiện tại là 1.35, 1.36, 1.37), đội platform lên lịch nâng cấp từ staging trước rồi mới tới production, có runbook sẵn cho <code>CrashLoopBackOff</code>/<code>OOMKilled</code> và theo dõi chi phí tài nguyên theo từng namespace (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Bài 10.2</a>).</li>
</ul>

<h3>8. 🎯 Phỏng vấn viên sẽ hỏi</h3>
<ol>
  <li><strong>[Intern / Fresher] Hãy kể tên và vai trò các thành phần chính trong Control Plane và Worker Node của Kubernetes.</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Control Plane gồm <code>kube-apiserver</code> (cổng duy nhất và là thành phần duy nhất đọc/ghi <code>etcd</code>), <code>etcd</code> (kho trạng thái khoá–giá trị dùng Raft), <code>kube-scheduler</code> (xếp Pod chưa có nút vào nút phù hợp) và <code>kube-controller-manager</code> (chạy các vòng điều hoà). Mỗi Worker Node có <code>kubelet</code> (tác nhân nút), container runtime theo chuẩn CRI như <code>containerd</code> và <code>kube-proxy</code> (định tuyến cho Service), đi kèm CNI và CoreDNS.</li>
      <li><em>Câu đào sâu "Vì sao?":</em> "Tại sao <code>kube-scheduler</code> không đọc/ghi thẳng vào <code>etcd</code> cho nhanh?" → Đưa mọi thứ đi qua <code>kube-apiserver</code> giúp gom xác thực, phân quyền RBAC, kiểm soát nhận, kiểm lược đồ, quản lý đồng thời và audit log về đúng một cửa duy nhất.</li>
      <li><em>Lỗi trả lời hay gặp:</em> nói <code>kube-scheduler</code> là thứ bật container, hoặc vẫn tưởng Docker Engine là runtime mặc định nối thẳng với <code>kubelet</code> (<code>dockershim</code> đã bị gỡ từ bản 1.24).</li>
    </ul>
  </li>
  <li><strong>[Junior · ~1 năm] Điều gì diễn ra từng bước khi bạn chạy <code>kubectl apply -f deployment.yaml</code>?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>kubectl</code> gửi HTTPS tới <code>kube-apiserver</code> → qua AuthN/AuthZ/Admission/Validation → lưu vào <code>etcd</code> → API server trả thành công ngay. Ở nền, Deployment controller tạo ReplicaSet → ReplicaSet controller tạo các Pod <code>Pending</code> → <code>kube-scheduler</code> lọc và chấm điểm nút rồi ghi <code>spec.nodeName</code> → <code>kubelet</code> của nút đích gọi <code>containerd</code> qua CRI + CNI dựng container và báo <code>Running</code> → EndpointSlice controller và <code>kube-proxy</code> cập nhật định tuyến Service.</li>
      <li><em>Câu đào sâu "Vì sao?":</em> "Vì sao <code>kubectl apply</code> báo thành công ngay dù tên ảnh container gõ sai?" → Vì <code>kubectl apply</code> chỉ xác nhận trạng thái mong muốn đã được lưu vào <code>etcd</code>; việc kéo ảnh diễn ra sau đó trên Worker Node do <code>kubelet</code>/<code>containerd</code> làm.</li>
      <li><em>Lỗi trả lời hay gặp:</em> tưởng <code>kubectl</code> gọi đồng bộ một mạch <code>kubectl</code> → <code>kube-apiserver</code> → <code>kubelet</code>.</li>
    </ul>
  </li>
  <li><strong>[Mid · 1–2 năm] Nếu Control Plane (<code>kube-apiserver</code>) sập 5 phút thì web có sập không? Còn nếu một Worker Node mất điện thì sao?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> Nếu Control Plane sập tạm thời, các Pod đang chạy trên Worker Node khoẻ mạnh <strong>vẫn phục vụ khách bình thường</strong> vì lưu lượng dữ liệu không đi qua <code>kube-apiserver</code>, và nếu container crash trên nút còn khoẻ thì <code>kubelet</code> tại chỗ vẫn tự khởi động lại theo <code>restartPolicy</code>. Bạn chỉ mất khả năng thay đổi cụm (<code>kubectl</code>, deploy mới), không tạo được Pod thay (khi Pod bị xoá hoặc nút hỏng), không xếp lại sang nút khác và không cập nhật <code>EndpointSlice</code> cho tới khi Control Plane sống lại. Nếu một Worker Node mất điện, Pod trên nút đó chết ngay, nút chuyển <code>NotReady</code> sau vài chục giây (lúc đó <code>EndpointSlice</code> mới loại chúng), và Kubernetes chờ hết cửa sổ mặc định <code>tolerationSeconds=300</code> (5 phút) rồi mới đuổi và dựng lại Pod sang nút khác.</li>
      <li><em>Câu đào sâu "Vì sao?":</em> "Sao Kubernetes phải chờ tận 5 phút mà không đuổi ngay lập tức?" → Để tránh hiệu ứng dây chuyền di dời ồ ạt toàn bộ Pod chỉ vì mạng giữa Control Plane và Worker chập chờn ngắn hạn.</li>
      <li><em>Lỗi trả lời hay gặp:</em> tưởng Control Plane chết là toàn bộ Pod đang chạy tắt theo ngay, hoặc tin rằng Pod trên Worker chết sẽ tự dựng bù sau 5 giây.</li>
    </ul>
  </li>
  <li><strong>[Senior / SRE · 3+ năm] Vì sao cụm <code>etcd</code> production luôn chạy 3 hoặc 5 nút chứ không chạy 2 hay 4 nút, và vì sao <code>kubelet</code> không phải một Pod thường?</strong>
    <ul>
      <li><em>Câu trả lời mẫu:</em> <code>etcd</code> dùng đồng thuận Raft cần quorum quá bán (<code>floor(N/2)+1</code>). Hai nút cần 2/2 sống (chịu mất 0 nút, độ sẵn sàng kém hơn cả 1 nút); bốn nút cần 3/4 sống (vẫn chỉ chịu mất 1 nút như cụm 3 nút nhưng chậm ghi hơn). Ba nút chịu mất 1; năm nút chịu mất 2. Còn <code>kubelet</code> chạy như dịch vụ <code>systemd</code> trên OS vì nó là tác nhân khởi mồi (bootstrap) chịu trách nhiệm gọi CRI dựng mọi Pod — kể cả các Static Pod của chính Control Plane trong <code>/etc/kubernetes/manifests/</code>.</li>
      <li><em>Câu đào sâu "Vì sao?":</em> "Nếu kẻ xấu lấy được tệp snapshot của <code>etcd</code> thì hậu quả nặng nhất là gì?" → Nếu cụm không bật <code>EncryptionConfiguration</code>, <code>etcd</code> lưu <code>Secret</code> không mã hoá theo mặc định nên kẻ xấu đọc thẳng được mọi <code>Secret</code> (gồm cả token ServiceAccount dạng Secret nếu có ai tạo thủ công) cùng toàn bộ cấu hình cụm, dẫn tới nguy cơ chiếm quyền quản trị.</li>
      <li><em>Lỗi trả lời hay gặp:</em> nói "càng nhiều nút etcd thì ghi càng nhanh" (thực ra tăng nút Raft làm tăng độ trễ đồng thuận) hoặc tưởng <code>etcd</code> tự mã hoá Secret mặc định.</li>
    </ul>
  </li>
</ol>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li><strong>Chạy nguyên bản cả hai mô phỏng cục bộ:</strong> đảm bảo các tệp <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, <code>01-manifest-and-apiserver-trace.mjs</code> và <code>02-etcd-quorum-and-failure-sim.mjs</code> nằm đúng đường dẫn, chạy cả hai bằng <code>node</code> và kiểm tra thấy hai tệp <code>labflow-api.yaml</code>, <code>labflow-svc.yaml</code> được sinh ra.</li>
    <li><strong>Thử pha Lọc của bộ lập lịch bằng cách sửa YAML:</strong> mở <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, đổi <code>allocatableMemMi</code> của <code>labflow-worker</code> từ <code>2048</code> xuống <code>128</code> (nhỏ hơn mức <code>256Mi</code> giả định của Pod), rồi chạy lại <code>node chay/k8s-0-2-kien-truc/01-manifest-and-apiserver-trace.mjs</code>. Quan sát <code>kube-scheduler</code> loại <code>labflow-worker</code> và dồn cả 2 Pod sang <code>labflow-worker2</code>. Sau đó trả lại <code>2048</code>.</li>
    <li><strong>Thử đổi số nút <code>etcd</code> và cửa sổ chờ đuổi Pod:</strong> sửa <code>etcdMembers</code> thành <code>5</code> và <code>defaultNotReadyTolerationSeconds</code> thành <code>60</code> trong <code>chay/k8s-0-2-kien-truc/cluster-topology.yaml</code>, chạy lại <code>node chay/k8s-0-2-kien-truc/02-etcd-quorum-and-failure-sim.mjs</code> để thấy khả năng chịu lỗi tăng lên 2 nút, các mốc trung gian tự co lại dưới 60s (<code>T0 + 20s</code>, <code>T0 + 40s</code>) và Pod bị đuổi ở mốc <code>T0 + 60s</code> (1 phút). Sau đó trả về mặc định (<code>3</code> và <code>300</code>).</li>
    <li><strong>Kiểm chứng trên cụm <code>kind</code> thật (từ Bài 0.1):</strong> chạy bộ lệnh soi cụm ở Bước 5 (<code>kubectl get pods -n kube-system -o wide</code>, <code>docker exec labflow-control-plane ls -la /etc/kubernetes/manifests</code>, <code>kubectl apply -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code>, <code>kubectl apply -f chay/k8s-0-2-kien-truc/labflow-svc.yaml</code>, <code>kubectl get endpointslices -l kubernetes.io/service-name=labflow-api</code>, <code>kubectl get events --sort-by='.lastTimestamp'</code>) rồi dọn bằng <code>kubectl delete -f chay/k8s-0-2-kien-truc/labflow-svc.yaml</code> và <code>kubectl delete -f chay/k8s-0-2-kien-truc/labflow-api.yaml</code>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> bạn thấy <code>kube-scheduler</code> tự đổi nút đích sau khi sửa <code>cluster-topology.yaml</code>, thấy kết quả cụm <code>etcd</code> 5 nút (quorum 3, chịu mất 2), và tự mắt nhìn thấy đủ các Pod <code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>, <code>kube-proxy</code> trong <code>kube-system</code> trên cụm <code>kind</code> của mình (sẵn sàng bước sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Bài 0.3 — Lab chương 0</a>).</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Control Plane (mặt phẳng điều khiển)</span><span class="v">Tập các thành phần quản trị (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) ra quyết định cho toàn cụm.</span></div>
  <div class="kv"><span class="k">Worker Node (nút làm việc)</span><span class="v">Máy Linux (máy ảo, máy vật lý hoặc container trong <code>kind</code>) trực tiếp chạy Pod ứng dụng nhờ <code>kubelet</code>, trình chạy CRI và <code>kube-proxy</code>.</span></div>
  <div class="kv"><span class="k">kube-apiserver (cổng API trung tâm)</span><span class="v">Cửa HTTPS duy nhất vào cụm; xử lý xác thực, phân quyền, kiểm soát nhận và là thành phần duy nhất đọc/ghi <code>etcd</code>.</span></div>
  <div class="kv"><span class="k">etcd (kho trạng thái khoá–giá trị)</span><span class="v">Cơ sở dữ liệu phân tán dùng đồng thuận Raft lưu toàn bộ trạng thái cụm; production luôn dùng số lẻ (3 hoặc 5 nút) để giữ quorum.</span></div>
  <div class="kv"><span class="k">kube-scheduler (bộ lập lịch)</span><span class="v">Theo dõi Pod chưa có nút, lọc và chấm điểm các nút ứng viên rồi ghi <code>spec.nodeName</code> qua API server.</span></div>
  <div class="kv"><span class="k">kube-controller-manager (trình quản lý bộ điều khiển)</span><span class="v">Tiến trình gom các vòng điều hoà lõi (Deployment, ReplicaSet, Node, EndpointSlice…) liên tục kéo thực tế khớp mong muốn.</span></div>
  <div class="kv"><span class="k">kubelet (tác nhân quản lý nút)</span><span class="v">Dịch vụ mức OS trên mọi nút: lắng nghe Pod được gán, gọi runtime qua CRI để chạy container, chạy probe và báo cáo trạng thái.</span></div>
  <div class="kv"><span class="k">CRI &amp; CNI (giao diện runtime &amp; mạng container)</span><span class="v">Chuẩn để <code>kubelet</code> gọi <code>containerd</code>/<code>CRI-O</code> (CRI) và plugin cấp IP, nối mạng Pod giữa các nút (CNI).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Cụm Kubernetes tách rạch ròi <strong>Control Plane</strong> (bộ não ra quyết định) với <strong>Worker Node</strong> (nơi chạy container), gắn kết bằng một quy tắc hình sao: <strong>chỉ <code>kube-apiserver</code> được đọc/ghi <code>etcd</code></strong>.</li>
  <li>Lệnh <code>kubectl apply</code> trả kết quả ngay khi <code>kube-apiserver</code> duyệt và ghi trạng thái mong muốn vào <code>etcd</code>; toàn bộ phần còn lại do controller, <code>kube-scheduler</code>, <code>kubelet</code>, <code>containerd</code> và <code>kube-proxy</code> hoàn tất bất đồng bộ qua cơ chế watch.</li>
  <li><code>etcd</code> dùng đồng thuận Raft đòi hỏi quorum quá bán <code>floor(N/2)+1</code> — luôn dựng 3 hoặc 5 nút cho production HA, tránh 2 hoặc 4 nút, và bật Encryption at Rest vì <code>etcd</code> lưu Secret không mã hoá theo mặc định (chuỗi base64 trong YAML cũng không phải mã hoá).</li>
  <li><code>kubelet</code> chạy như dịch vụ <code>systemd</code> trên OS (không phải Pod), nói chuyện với <code>containerd</code>/<code>CRI-O</code> qua chuẩn CRI (sau khi <code>dockershim</code> bị gỡ ở 1.24) và tự khởi mồi các thành phần Control Plane dưới dạng Static Pod.</li>
  <li>Control Plane chết tạm thời <strong>không</strong> làm các Pod đang chạy ngừng phục vụ khách hay ngăn <code>kubelet</code> khởi động lại container crash tại chỗ (chỉ mất thao tác thay đổi cụm, tạo Pod thay, xếp lại nút và cập nhật <code>EndpointSlice</code>), còn khi một Worker Node chết thì Pod vẫn dính trên nút hỏng đủ <code>tolerationSeconds=300</code> (5 phút) sau lúc chuyển <code>NotReady</code> rồi mới bị đuổi và xếp lại.</li>
  <li>Trên một VPS 6 GB như <code>cuongthai.com</code>, đặt cả Control Plane lẫn Worker Node lên cùng một máy chỉ tốn RAM mà không chống được mất máy — Docker Compose vẫn hợp lý hơn cho tới khi bạn thật sự cần nhiều nút.</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kubernetes — Cluster Architecture</span><span class="lc-sub">Tài liệu chuẩn về mọi thành phần Control Plane, Worker Node, addon và đường giao tiếp trong cụm.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/overview/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kubernetes — Components &amp; Overview</span><span class="lc-sub">Tóm lược mạch lạc từng thành phần tích hợp sẵn của Kubernetes và cơ chế điều hoà trạng thái mong muốn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/assign-pod-node/" target="_blank" rel="noopener">
  <span class="lc-ico">📌</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kubernetes — Assigning Pods to Nodes</span><span class="lc-sub">Giải thích chính thức cách kube-scheduler lọc và chấm điểm nút dựa trên tài nguyên, taint và bộ chọn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/encrypt-data/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức Kubernetes — Encrypting Confidential Data at Rest</span><span class="lc-sub">Hướng dẫn bật EncryptionConfiguration để mã hoá Secret lưu trong etcd thay vì lưu không mã hoá theo mặc định.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes/kubernetes/issues/71411" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Issue #71411 — CVE-2018-1002105</span><span class="lc-sub">Thông báo chính thức về lỗ hổng leo thang quyền mức cao trên kube-apiserver, minh hoạ tầm quan trọng của việc khoá chặt cổng API.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🚨</span>
  <span class="lc-body"><span class="lc-title">Postmortem Datadog (08/03/2023) — systemd-networkd &amp; Cilium CNI</span><span class="lc-sub">Báo cáo sự cố thật cho thấy tầng hệ điều hành Linux bên dưới Worker Node có thể đánh sập mạng CNI của cụm như thế nào.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.3 — 🧪 Lab 0: Cluster readiness audit & Project Milestone 0|||0.3 — 🧪 Lab 0: Kiểm toán cụm cục bộ & Mốc dự án 0",
      slug: "k8s-0-3-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tổng hợp toàn bộ Chương 0 qua bài thực hành kiểm toán 5 lỗi cấu hình cụm (kind, manifest, kubeconfig, etcd quorum, version skew) và hoàn thiện Mốc dự án 0 cho đề tài xuyên suốt.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.3 · 🧪 Chapter 0 Lab + 🛠 Project Milestone 0</span>
<h2>Audit a broken cluster handoff, verify your kind cluster, and lock in Project Milestone 0</h2>
<p class="lead">Before pushing a single Node.js service onto Kubernetes in Chapter 1, you must be able to catch dangerous cluster misconfigurations before they hit the API server. In this lab you repair a realistic five-bug handoff package, verify your multi-node <code>kind</code> cluster, and publish Milestone 0 of your course-long capstone repository.</p>

<div class="callout ok"><p>↪ Covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Lesson 15.4: From Compose to Kubernetes — and when you do NOT need it</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy to VPS — Lesson 14.3: Choosing a platform (VPS, PaaS, serverless, or Kubernetes)</a>: the Compose-to-Kubernetes mapping table, Kompose trial, and real platform cost tradeoffs. This lab does not re-teach those comparisons.</p></div>
<p>This lab synthesizes all four lessons of Section 0 (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">0.8 Desired state &amp; LabFlow project</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">0.9 Real incidents &amp; when NOT to use K8s</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1 Local kind cluster &amp; kubeconfig</a>, and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 Control Plane, Worker Node &amp; etcd quorum</a>) — you now apply them under realistic engineering pressure.</p>

<h3>1. Scenario — Your first OJT week: pre-flight cluster readiness audit</h3>
<p>Imagine your first Monday as a backend/DevOps OJT intern joining the team building <strong>LabFlow</strong> (or the capstone topic you chose in Lesson 0.8). Think of this job like a <strong>pre-opening safety inspection of a new restaurant branch</strong>: before inviting customers into the dining room, the manager checks that the back-door lock does not face the street, the kitchen has more than one chef on duty, the recipe card matches the current menu, and you are not accidentally editing the flagship branch's order book.</p>
<p>A rushed developer left four configuration files in <code>chay/k8s-0-3-lab/starter/</code> so the team could spin up a local Kubernetes training cluster and validate architecture readiness. Nothing has been applied yet, and the team's automated pre-flight audit script currently fails <strong>0 out of 6 checks</strong>. Your task is to diagnose every defect, fix the files cleanly, verify a clean Deployment manifest with <code>kubectl</code> client, test the real multi-node <code>kind</code> cluster on your laptop, and deliver <strong>Project Milestone 0</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Gate 1</span><span class="lz-t">kind network &amp; nodes</span><span class="lz-d">Bind API server &amp; NodePorts to 127.0.0.1 only; provision 1 control-plane + 2 workers.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 2</span><span class="lz-t">Deployment manifest</span><span class="lz-d">Pin an explicit image tag (never :latest) and run at least 2 replicas across workers.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 3</span><span class="lz-t">kubeconfig guard</span><span class="lz-d">Lock current-context to kind-* on 127.0.0.1 so no command ever hits production.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 4</span><span class="lz-t">etcd Raft quorum</span><span class="lz-d">Use an odd member count (&gt;=3) so losing 1 control-plane node keeps quorum alive.</span></div>
  <div class="lz-step"><span class="lz-k">Gate 5</span><span class="lz-t">Version skew &amp; failover</span><span class="lz-d">Keep kubectl within +/-1 minor of a supported API server and survive a 300s worker loss.</span></div>
</div>

<h3>2. Where you are in the cluster — mapping the five defects to cluster layers</h3>
<p>When a pre-flight check fails, never edit YAML blindly. Always locate which layer of the cluster owns that rule so you know what breaks in real life if you skip it:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 1 · Laptop CLI &amp; kubeconfig</span><span class="lz-v"><code>kubectl</code> client version skew (supported within +/-1 minor of <code>kube-apiserver</code>) and <code>current-context</code> selection. A wrong context sends your local command straight to production.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 · Host network boundary (kind)</span><span class="lz-v"><code>apiServerAddress</code> and <code>extraPortMappings.listenAddress</code>. Using <code>0.0.0.0</code> exposes the API server port (a random host port assigned by <code>kind</code> unless <code>networking.apiServerPort</code> is set — check with <code>docker ps</code>; <code>6443</code> is only the port inside the node container) and NodePorts across campus Wi-Fi or office LAN instead of keeping them on <code>127.0.0.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 3 · Control Plane (API server, etcd, scheduler, controllers)</span><span class="lz-v"><code>etcd</code> stores cluster state via Raft consensus (<code>quorum = floor(N/2) + 1</code>). An even 2-node etcd has quorum 2 and zero fault tolerance. Controllers enforce <code>replicas</code> and wait <code>tolerationSeconds=300</code> before evicting Pods off a dead worker.</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 4 · Worker Nodes (kubelet, containerd, kube-proxy)</span><span class="lz-v"><code>kubelet</code> reads the Pod spec and asks <code>containerd</code> for the image. Tag <code>:latest</code> defaults <code>imagePullPolicy</code> to <code>Always</code>, meaning <code>kubelet</code> must query the registry on every container start (cached local layers can still be reused if the remote digest matches). It only triggers <code>ImagePullBackOff</code> when pulling from the registry fails — for example, a custom self-built image loaded only via <code>kind load docker-image</code> (or when offline); for public images like <code>nginx:latest</code>, internet access avoids the error, but the running version is no longer reproducible.</span></div>
</div>

<h3>3. Numbered requirements</h3>
<ol>
  <li><strong>Run the starter audit script</strong> on <code>chay/k8s-0-3-lab/starter/</code> and read every failing check without editing the script first.</li>
  <li><strong>Fix all four starter YAML files</strong> (copy <code>starter/</code> to a working folder such as <code>chay/k8s-0-3-lab/myfix/</code> and edit there) until the audit script reports <strong>6/6 PASS</strong>:
    <ul>
      <li><code>kind-cluster.yaml</code>: restrict <code>apiServerAddress</code> and every <code>listenAddress</code> to <code>127.0.0.1</code>, and configure at least 1 <code>control-plane</code> + 2 <code>worker</code> nodes.</li>
      <li><code>labflow-api.yaml</code>: replace <code>:latest</code> with a pinned tag (<code>nginx:1.27</code>) and set <code>replicas: 2</code> so at least one Pod can stay alive during a 300-second worker outage window (provided the two Pods land on different workers).</li>
      <li><code>kubeconfig.yaml</code>: switch <code>current-context</code> away from <code>prod-cluster-sg</code> to the local <code>kind-labflow</code> context. <em>Note:</em> this file is a <strong>sample exercise file</strong> (and <code>https://127.0.0.1:6443</code> inside it is only a placeholder port) — editing it does <strong>not</strong> change your real <code>~/.kube/config</code>. On your real machine, inspect your active context with <code>kubectl config current-context</code> and switch with <code>kubectl config use-context kind-labflow</code> (note that <code>kind create cluster --name labflow</code> switches your real context to <code>kind-labflow</code> automatically).</li>
      <li><code>cluster-audit.yaml</code>: fix <code>etcdMembers</code> to an odd high-availability count (<code>3</code>) and bring <code>kubectlClientMinor</code> within +/-1 minor of a supported API server release (<code>1.35</code>, <code>1.36</code>, or <code>1.37</code> as of December 2026) — <strong>and <code>kubectl</code> itself must also be on a currently supported release</strong> (this is a stricter hygiene rule enforced by this lab beyond the +/-1 skew rule alone, so e.g. server <code>1.35</code> with end-of-life client <code>1.34</code> still returns <code>FAIL</code>). <em>Note:</em> <code>cluster-audit.yaml</code> is a <strong>hypothetical HA cluster design profile</strong> — the local <code>kind</code> cluster you build in Section 5 has only 1 control-plane node (1 <code>etcd</code> member) and cannot survive losing its control-plane, and editing numbers in this YAML does <strong>not</strong> upgrade the real <code>kubectl</code> binary on your laptop.</li>
    </ul>
  </li>
  <li><strong>Generate a clean Deployment manifest using <code>kubectl</code> client</strong> (<code>--dry-run=client -o yaml</code>) and parse it with <code>js-yaml</code> to confirm zero indentation errors.</li>
  <li><strong>Verify on your real local <code>kind</code> cluster</strong> (built in Lesson 0.1): inspect nodes, control-plane pods, apply your fixed manifest, and confirm with <code>kubectl</code> / <code>k9s</code>.</li>
  <li><strong>Deliver Project Milestone 0</strong>: create your capstone repository skeleton, declare your application's services in a YAML blueprint (validated by <code>03-milestone0-blueprint.mjs</code>), and write an honest one-page note explaining whether your topic would really need Kubernetes or a single VPS + Compose in production.</li>
</ol>

<h3>4. Starter files and real runnable audit harness (Type 1 — runs on your laptop)</h3>
<p>Prepare your workspace in a local folder with Node 22+ and <code>js-yaml</code> (<code>npm install js-yaml@4</code> — the authoring machine measured on macOS arm64, Node v26.8.1, <code>kubectl</code> client v1.34.1, <code>js-yaml</code> 4.2.0). Save the four broken starter files under <code>chay/k8s-0-3-lab/starter/</code>:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/kind-cluster.yaml
# BROKEN STARTER FILE — audit and fix for Lab 0
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "0.0.0.0"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "0.0.0.0"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "0.0.0.0"
        protocol: TCP
  - role: worker</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/labflow-api.yaml
# BROKEN STARTER FILE — check image tag and replicas
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    env: local
spec:
  replicas: 1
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
          image: nginx:latest
          ports:
            - containerPort: 80</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/kubeconfig.yaml
# BROKEN STARTER FILE (sample exercise file; editing this does NOT change ~/.kube/config)
apiVersion: v1
kind: Config
current-context: prod-cluster-sg
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443 # sample port; real kind picks a random host port unless networking.apiServerPort is set
  - name: prod-cluster-sg
    cluster:
      server: https://prod-api.example.internal:6443
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow-dev
  - name: prod-cluster-sg
    context:
      cluster: prod-cluster-sg
      user: prod-admin
      namespace: production
users:
  - name: kind-labflow
    user: {}
  - name: prod-admin
    user: {}</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/cluster-audit.yaml
# BROKEN STARTER FILE — hypothetical HA design profile (editing this does NOT upgrade your real kubectl)
auditProfile: labflow-milestone-0
controlPlane:
  apiServerMinor: 37
  etcdMembers: 2
workstation:
  kubectlClientMinor: 34
clusterDefaults:
  notReadyTolerationSeconds: 300</code></pre>

<p>Now save the audit harness <code>chay/k8s-0-3-lab/01-preflight-audit.mjs</code>. It reads those exact YAML files with <code>js-yaml</code>, checks all five Chapter 0 rules, and runs a transparent simulation of losing one worker node during the default <code>tolerationSeconds=300</code> window:</p>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/01-preflight-audit.mjs
// Run:
//   node chay/k8s-0-3-lab/01-preflight-audit.mjs starter
//   node chay/k8s-0-3-lab/01-preflight-audit.mjs solution
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const SUPPORTED_MINORS = new Set([35, 36, 37]); // kubernetes.io/releases/ (checked 06/12/2026)
const targetName = process.argv[2] || 'starter';
const baseDir = path.resolve('chay/k8s-0-3-lab', targetName);

function loadYaml(fileName) {
  const fullPath = path.join(baseDir, fileName);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return yaml.load(raw);
}

const kindCfg = loadYaml('kind-cluster.yaml');
const deployCfg = loadYaml('labflow-api.yaml');
const kubeCfg = loadYaml('kubeconfig.yaml');
const auditCfg = loadYaml('cluster-audit.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/');
console.log(&#96;Hồ sơ kiểm toán: &#36;{targetName}/&#96;);
console.log('Tệp YAML đã đọc (js-yaml):');
console.log(&#96;  - kind-cluster.yaml   -&gt; &#36;{kindCfg.kind}/&#36;{kindCfg.name}&#96;);
console.log(&#96;  - labflow-api.yaml    -&gt; &#36;{deployCfg.kind}/&#36;{deployCfg.metadata?.name} (&#36;{deployCfg.apiVersion})&#96;);
console.log(&#96;  - kubeconfig.yaml     -&gt; &#36;{kubeCfg.kind}/current-context=&#36;{kubeCfg['current-context']}&#96;);
console.log(&#96;  - cluster-audit.yaml  -&gt; profile/&#36;{auditCfg.auditProfile}&#96;);
console.log('');

const results = [];
function record(id, title, pass, detail) {
  results.push({ id, title, pass, detail });
  console.log(&#96;[&#36;{pass ? 'PASS' : 'FAIL'}] #&#36;{id} &#36;{title}&#96;);
  console.log(&#96;       &#36;{detail}&#96;);
}

// Check 1: kind-cluster.yaml — lock to 127.0.0.1 and require &gt;=1 control-plane + &gt;=2 workers
const apiAddr = kindCfg.networking?.apiServerAddress;
const nodes = kindCfg.nodes || [];
const cpCount = nodes.filter((n) =&gt; n.role === 'control-plane').length;
const workerCount = nodes.filter((n) =&gt; n.role === 'worker').length;
const exposedPorts = nodes
  .flatMap((n) =&gt; n.extraPortMappings || [])
  .filter((p) =&gt; p.listenAddress !== '127.0.0.1');
const passKind = apiAddr === '127.0.0.1' &amp;&amp; exposedPorts.length === 0 &amp;&amp; cpCount &gt;= 1 &amp;&amp; workerCount &gt;= 2;
record(
  1,
  'Cấu hình kind (an toàn mạng + đa nút)',
  passKind,
  &#96;apiServerAddress=&#36;{apiAddr}, cổng mở ngoài 127.0.0.1=&#36;{exposedPorts.length}, control-plane=&#36;{cpCount}, worker=&#36;{workerCount} (cần &gt;=1 CP, &gt;=2 worker)&#96;
);

// Check 2: labflow-api.yaml — pinned image tag, apps/v1 Deployment, replicas &gt;= 2
const container = deployCfg.spec?.template?.spec?.containers?.[0];
const image = container?.image || '';
const hasPinnedTag = image.includes(':') &amp;&amp; !image.endsWith(':latest');
const replicas = deployCfg.spec?.replicas ?? 0;
const passManifest = deployCfg.apiVersion === 'apps/v1' &amp;&amp; deployCfg.kind === 'Deployment' &amp;&amp; hasPinnedTag &amp;&amp; replicas &gt;= 2;
record(
  2,
  'Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)',
  passManifest,
  &#96;image=&#36;{image} (ghim tag=&#36;{hasPinnedTag}), replicas=&#36;{replicas} (cần &gt;=2)&#96;
);

// Check 3: kubeconfig.yaml — current-context must point to local kind-* cluster
const curCtx = kubeCfg['current-context'] || '';
const ctxEntry = (kubeCfg.contexts || []).find((c) =&gt; c.name === curCtx);
const clusterEntry = (kubeCfg.clusters || []).find((c) =&gt; c.name === ctxEntry?.context?.cluster);
const serverUrl = clusterEntry?.cluster?.server || '';
const passCtx = curCtx.startsWith('kind-') &amp;&amp; serverUrl.startsWith('https://127.0.0.1:');
record(
  3,
  'Khoá kubeconfig (chặn gõ nhầm lên production)',
  passCtx,
  &#96;current-context=&#36;{curCtx}, server=&#36;{serverUrl} (cần kind-* trên 127.0.0.1)&#96;
);

// Check 4: etcd quorum — odd member count &gt;= 3, fault tolerance &gt;= 1
const etcdN = auditCfg.controlPlane?.etcdMembers ?? 0;
const quorum = Math.floor(etcdN / 2) + 1;
const faultTolerance = etcdN - quorum;
const passEtcd = etcdN &gt;= 3 &amp;&amp; etcdN % 2 === 1 &amp;&amp; faultTolerance &gt;= 1;
record(
  4,
  'etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)',
  passEtcd,
  &#96;N=&#36;{etcdN}, quorum=floor(&#36;{etcdN}/2)+1=&#36;{quorum}, chịu mất tối đa=&#36;{faultTolerance} nút (số chẵn 2 chỉ chịu 0 nút)&#96;
);

// Check 5: Version skew — |kubectl - apiserver| &lt;= 1 and both on supported minors (stricter lab rule)
const srvMinor = auditCfg.controlPlane?.apiServerMinor;
const cliMinor = auditCfg.workstation?.kubectlClientMinor;
const skew = Math.abs(cliMinor - srvMinor);
const srvSupported = SUPPORTED_MINORS.has(srvMinor);
const cliSupported = SUPPORTED_MINORS.has(cliMinor);
const passSkew = skew &lt;= 1 &amp;&amp; srvSupported &amp;&amp; cliSupported;
record(
  5,
  'Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ',
  passSkew,
  &#96;kubectl=1.&#36;{cliMinor} (hỗ trợ=&#36;{cliSupported}), kube-apiserver=1.&#36;{srvMinor} (hỗ trợ=&#36;{srvSupported}), lệch=&#36;{skew} (giới hạn ±1)&#96;
);

// Check 6: Simplified round-robin Pod placement + losing 1 Worker Node (tolerationSeconds=300)
const workers = Array.from({ length: workerCount }, (_, i) =&gt; ({
  name: &#96;&#36;{kindCfg.name}-worker-&#36;{i + 1}&#96;,
  ready: true,
  pods: []
}));
for (let i = 0; i &lt; replicas; i++) {
  const targetWorker = workers[i % workers.length];
  targetWorker.pods.push(&#96;&#36;{deployCfg.metadata.name}-sim-&#36;{i + 1}&#96;);
}
const lostWorker = workers[0];
lostWorker.ready = false;
const survivingPodsDuringWait = workers
  .filter((w) =&gt; w.ready)
  .reduce((acc, w) =&gt; acc + w.pods.length, 0);
const tolerationSec = auditCfg.clusterDefaults?.notReadyTolerationSeconds ?? 300;
const healthyWorkersAfter = workers.filter((w) =&gt; w.ready);
const passResilience = survivingPodsDuringWait &gt;= 1 &amp;&amp; healthyWorkersAfter.length &gt;= 1;
record(
  6,
  'Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds',
  passResilience,
  &#96;Mất &#36;{lostWorker.name} (đang giữ &#36;{lostWorker.pods.length} Pod): còn &#36;{survivingPodsDuringWait} Pod sống trong &#36;{tolerationSec}s chờ đuổi Pod; còn &#36;{healthyWorkersAfter.length} worker khoẻ để ReplicaSet dựng bù&#96;
);

const passed = results.filter((r) =&gt; r.pass).length;
console.log('');
console.log(&#96;TỔNG KẾT KIỂM TOÁN (&#36;{targetName}): &#36;{passed}/&#36;{results.length} PASS&#96;);
console.log('Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).');</code></pre>

<p>Real output when running <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs starter</code> on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/
Hồ sơ kiểm toán: starter/
Tệp YAML đã đọc (js-yaml):
  - kind-cluster.yaml   -&gt; Cluster/labflow
  - labflow-api.yaml    -&gt; Deployment/labflow-api (apps/v1)
  - kubeconfig.yaml     -&gt; Config/current-context=prod-cluster-sg
  - cluster-audit.yaml  -&gt; profile/labflow-milestone-0

[FAIL] #1 Cấu hình kind (an toàn mạng + đa nút)
       apiServerAddress=0.0.0.0, cổng mở ngoài 127.0.0.1=2, control-plane=1, worker=1 (cần &gt;=1 CP, &gt;=2 worker)
[FAIL] #2 Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)
       image=nginx:latest (ghim tag=false), replicas=1 (cần &gt;=2)
[FAIL] #3 Khoá kubeconfig (chặn gõ nhầm lên production)
       current-context=prod-cluster-sg, server=https://prod-api.example.internal:6443 (cần kind-* trên 127.0.0.1)
[FAIL] #4 etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)
       N=2, quorum=floor(2/2)+1=2, chịu mất tối đa=0 nút (số chẵn 2 chỉ chịu 0 nút)
[FAIL] #5 Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ
       kubectl=1.34 (hỗ trợ=false), kube-apiserver=1.37 (hỗ trợ=true), lệch=3 (giới hạn ±1)
[FAIL] #6 Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds
       Mất labflow-worker-1 (đang giữ 1 Pod): còn 0 Pod sống trong 300s chờ đuổi Pod; còn 0 worker khoẻ để ReplicaSet dựng bù

TỔNG KẾT KIỂM TOÁN (starter): 0/6 PASS
Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).</div>

<p><strong>Simulation honesty note:</strong> this Node.js script checks the official rules for <code>kind</code> bindings, Deployment tag/replica hygiene, <code>kubeconfig</code> context isolation, Raft quorum <code>floor(N/2)+1</code>, <code>kubectl</code> +/-1 minor version skew (plus this lab's stricter requirement that <code>kubectl</code> itself is still supported), and the default <code>tolerationSeconds=300</code> eviction window. <strong>Important simplification in Check #6:</strong> the script places Pods <strong>round-robin</strong> (<code>i % workers.length</code>) across workers — the real <code>kube-scheduler</code> does <strong>not</strong> guarantee 2 replicas will land on 2 different worker nodes unless you declare hard scheduling constraints (such as <code>topologySpreadConstraints</code> with <code>DoNotSchedule</code> or required <code>podAntiAffinity</code>). It also intentionally omits real CNI networking, TLS handshakes, etcd disk fsync latency, and the configurable node-monitor grace period (tens of seconds before a dead node is marked <code>NotReady</code>).</p>

<p>Next, whenever you need a clean baseline Deployment manifest instead of hand-typing indentation from scratch, let <code>kubectl</code> client scaffold it for you without touching any live cluster (<code>KUBECONFIG=tmp/kubeconfig-trong</code>):</p>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/02-gen-manifest-client.mjs
// Generate a clean manifest with kubectl client (no cluster required) and parse it via js-yaml
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const clientVer = execFileSync('kubectl', ['version', '--client', '-o', 'yaml'], {
  encoding: 'utf8',
  env
});
const verDoc = yaml.load(clientVer);
console.log(&#96;kubectl client đo thật: &#36;{verDoc.clientVersion?.gitVersion} (Kustomize &#36;{verDoc.kustomizeVersion})&#96;);
console.log('');

const rawYaml = execFileSync(
  'kubectl',
  [
    'create',
    'deployment',
    'labflow-api',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o',
    'yaml'
  ],
  { encoding: 'utf8', env }
);

console.log('--- YAML sinh thật bởi kubectl create --dry-run=client -o yaml ---');
console.log(rawYaml.trim());
console.log('--- Kiểm tra lại bằng js-yaml ---');
const doc = yaml.load(rawYaml);
const c0 = doc.spec.template.spec.containers[0];
console.log(&#96;kind=&#36;{doc.kind} | apiVersion=&#36;{doc.apiVersion} | name=&#36;{doc.metadata.name} | replicas=&#36;{doc.spec.replicas} | image=&#36;{c0.image}&#96;);</code></pre>

<div class="out">kubectl client đo thật: v1.34.1 (Kustomize v5.7.1)

--- YAML sinh thật bởi kubectl create --dry-run=client -o yaml ---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}
--- Kiểm tra lại bằng js-yaml ---
kind=Deployment | apiVersion=apps/v1 | name=labflow-api | replicas=2 | image=nginx:1.27</div>

<p>Notice a real lesson right in that output: the authoring machine's own <code>kubectl</code> client is <strong>v1.34.1</strong>, which has already reached end-of-life compared with the currently supported branches (<strong>1.35, 1.36, 1.37</strong> as of 06/12/2026) and exceeds the +/-1 minor skew against a 1.37 API server! Check your own laptop's <code>kubectl version --client</code> during this lab.</p>

<h3>5. Verify on your real local kind cluster (Type 2 — run on your laptop)</h3>
<p>Once your own edited YAML files in <code>chay/k8s-0-3-lab/myfix/</code> pass <code>6/6 PASS</code> in the audit script, test <strong>your</strong> fixed files (not <code>solution/</code>) against a real multi-node <code>kind</code> cluster on your laptop (reusing the tools installed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Lesson 0.1</a>). Remember that this local <code>kind</code> lab cluster has only <strong>1 control-plane node (1 <code>etcd</code> member)</strong>, so it tests worker resilience only — unlike the hypothetical 3-node HA design in <code>cluster-audit.yaml</code>, it cannot survive losing its control-plane node. If an old <code>labflow</code> cluster already exists with broken port bindings, delete and recreate it first:</p>

<pre><code class="language-bash"># 1. Recreate the 3-node kind cluster from YOUR fixed config in myfix/
#    (kind create cluster automatically switches your real ~/.kube/config to kind-labflow)
kind delete cluster --name labflow
kind create cluster --name labflow --config chay/k8s-0-3-lab/myfix/kind-cluster.yaml

# 2. Verify active context, compare real kubectl client vs. API server version, and list nodes
kubectl config current-context
# If you ever need to switch back manually: kubectl config use-context kind-labflow
kubectl version
kubectl get nodes -o wide

# 3. Inspect the Control Plane and Worker system Pods
kubectl get pods -n kube-system

# 4. Apply YOUR fixed 2-replica Deployment and check the NODE column
kubectl apply -f chay/k8s-0-3-lab/myfix/labflow-api.yaml
kubectl rollout status deployment/labflow-api
kubectl get pods -l app=labflow-api -o wide

# 5. Open k9s in read-only mode to watch the live cluster without accidental deletes
k9s --readonly</code></pre>

<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> (1) <code>kubectl config current-context</code> prints <code>kind-labflow</code> (switched automatically by <code>kind create cluster</code>); (2) <code>kubectl version</code> prints both <code>Client Version</code> and <code>Server Version</code> so you can verify your real laptop's <code>kubectl</code> against the cluster's real API server (remembering that editing <code>cluster-audit.yaml</code> did not upgrade your real binary); (3) <code>kubectl get nodes -o wide</code> lists three nodes (one <code>control-plane</code> and two <code>worker</code> nodes), all in status <code>Ready</code>; (4) <code>kubectl get pods -n kube-system</code> shows core Control Plane static Pods (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) plus <code>coredns</code>, <code>kube-proxy</code>, and the CNI daemon (<code>kindnet</code>) all <code>Running</code>; (5) <code>kubectl get pods -l app=labflow-api -o wide</code> shows two Pods with <code>READY 1/1</code>, <code>STATUS Running</code> — <strong>check the <code>NODE</code> column carefully</strong>, because <code>replicas: 2</code> alone does not guarantee the scheduler placed them on two different workers (both Pods may land on the same worker without hard spread constraints). <strong>Done when:</strong> all 3 nodes are <code>Ready</code>, both <code>labflow-api</code> Pods are <code>1/1 Running</code> (note which worker each Pod is on), you checked <code>kubectl version</code>, and <code>docker ps</code> confirms the API server's random host port (mapped to <code>6443/tcp</code>) as well as ports <code>8080</code> and <code>18080</code> bind exclusively to <code>127.0.0.1</code>.</p></div>

<h3>6. Classic traps and attacker angle</h3>
<div class="pitfall co-tieu-de"><p><strong>Trap — Editing kind-cluster.yaml without recreating the cluster, or pinning a local tag without kind load.</strong> Changing <code>listenAddress</code> or adding a second worker in <code>kind-cluster.yaml</code> does NOT mutate an already-running <code>kind</code> cluster — you must run <code>kind delete cluster</code> and <code>kind create cluster</code>. Likewise, once you switch your own custom app image from <code>:latest</code> to a pinned tag like <code>labflow-api:0.1.0</code>, the <code>containerd</code> daemon inside the <code>kind</code> worker containers still cannot see your laptop's Docker daemon cache until you run <code>kind load docker-image labflow-api:0.1.0 --name labflow</code>; skipping that step triggers <code>ImagePullBackOff</code> immediately.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Trap — Believing 2 etcd nodes are safer than 1, or binding 0.0.0.0 "just to test from my phone".</strong> Because Raft requires a strict majority (<code>floor(N/2) + 1</code>), a 2-node <code>etcd</code> needs 2 votes — losing either node halts all writes across the cluster, making 2 nodes statistically less available than 1! Always choose odd counts (3 or 5) for HA control planes. On the security side, binding <code>apiServerAddress: "0.0.0.0"</code> exposes the API server port (a random host port assigned by <code>kind</code> unless <code>networking.apiServerPort</code> is set — inspect it with <code>docker ps</code>; <code>6443</code> is only the port inside the node container) to the LAN, allowing every laptop on campus Wi-Fi or a coffee-shop router to reach it. Combined with leaked credentials or historic API server bugs such as <code>CVE-2018-1002105</code> (12/2018 — already patched, so currently supported Kubernetes releases are no longer affected, though it remains a classic lesson in minimizing API server exposure), an attacker on the same LAN gains a direct path toward cluster takeover. Keep local lab ports bound to <code>127.0.0.1</code> and keep production control-plane endpoints behind private networks and strict RBAC.</p></div>

<h3>7. 💡 Three-layer hints — try fixing the starter files first</h3>
<p>Attempt every fix on your own before reading the hints below one layer at a time:</p>

<div class="callout warn">
  <h4>Layer 1 — Direction of thinking</h4>
  <ul>
    <li>Look at the two <code>0.0.0.0</code> lines in <code>kind-cluster.yaml</code>: which IP restricts traffic to your own machine only? And if one worker crashes, how many workers must exist so another node can accept rescheduled Pods?</li>
    <li>In <code>labflow-api.yaml</code>, what default <code>imagePullPolicy</code> does Kubernetes apply to <code>:latest</code>, and what happens to traffic during the 5-minute <code>tolerationSeconds=300</code> wait if only 1 Pod existed on the dead node?</li>
    <li>In <code>kubeconfig.yaml</code> (this lab's sample config file), which single top-level key decides where every <code>kubectl</code> command goes by default? Remember that editing this sample file does not touch your real <code>~/.kube/config</code> — on your real laptop, use <code>kubectl config current-context</code> and <code>kubectl config use-context kind-labflow</code>.</li>
    <li>In <code>cluster-audit.yaml</code>, plug <code>N=2</code> and <code>N=3</code> into <code>quorum = floor(N/2) + 1</code>, and check the difference <code>|clientMinor - serverMinor|</code> against Kubernetes version skew policy (plus this lab's stricter requirement that <code>kubectl</code> itself is on a supported release).</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Layer 2 — Exact fields and target values</h4>
  <ul>
    <li><code>kind-cluster.yaml</code>: set <code>networking.apiServerAddress: "127.0.0.1"</code>, set every <code>extraPortMappings[*].listenAddress: "127.0.0.1"</code>, and add a second <code>- role: worker</code> entry under <code>nodes:</code>.</li>
    <li><code>labflow-api.yaml</code>: change <code>spec.replicas</code> from <code>1</code> to <code>2</code> and change <code>image: nginx:latest</code> to <code>image: nginx:1.27</code>.</li>
    <li><code>kubeconfig.yaml</code>: change <code>current-context: prod-cluster-sg</code> to <code>current-context: kind-labflow</code> (again, this fixes the sample file for the audit script only; for your real <code>~/.kube/config</code>, <code>kind create cluster</code> sets <code>kind-labflow</code> automatically and <code>kubectl config use-context kind-labflow</code> switches it anytime).</li>
    <li><code>cluster-audit.yaml</code>: change <code>etcdMembers: 2</code> to <code>3</code> and change <code>kubectlClientMinor: 34</code> to <code>36</code> (or <code>37</code>), so both client and server are on supported releases (<code>1.35</code>–<code>1.37</code>) and within +/-1 of API server <code>1.37</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Layer 3 — Verify immediately</h4>
  <p>Save your edits (or copy <code>starter/</code> into a new folder like <code>myfix/</code>) and run <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs myfix</code>. Watch how Check #6 automatically flips from <code>0 Pod sống</code> (0 surviving Pods) to <code>1 Pod sống</code> and <code>1 worker khoẻ</code> once both <code>replicas: 2</code> and 2 workers are in place.</p>
</div>

<h3>8. 📊 Grading rubric (10 points total)</h3>
<table>
  <thead>
    <tr><th>Criterion</th><th>Max pts</th><th>Evidence of full marks</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Hardened multi-node <code>kind-cluster.yaml</code></td><td>2.0</td><td><code>apiServerAddress</code> and all <code>listenAddress</code> set to <code>127.0.0.1</code>; at least 1 control-plane + 2 workers; Check #1 PASS.</td></tr>
    <tr><td>2. Clean <code>labflow-api.yaml</code> &amp; <code>kubectl</code> client scaffold</td><td>2.0</td><td>Pinned tag (<code>nginx:1.27</code>, no <code>:latest</code>), <code>replicas &gt;= 2</code>, valid <code>apps/v1</code>; Checks #2 and #6 PASS; ran <code>02-gen-manifest-client.mjs</code>.</td></tr>
    <tr><td>3. Safe <code>kubeconfig.yaml</code> context guard</td><td>1.5</td><td><code>current-context</code> in the sample <code>kubeconfig.yaml</code> points to <code>kind-labflow</code> on <code>127.0.0.1</code>; Check #3 PASS; knows how to check/switch real <code>~/.kube/config</code> via <code>kubectl config current-context</code> / <code>use-context</code> and explain the production-context hazard.</td></tr>
    <tr><td>4. <code>etcd</code> quorum &amp; version skew compliance</td><td>1.5</td><td>In the hypothetical HA profile <code>cluster-audit.yaml</code>, odd <code>etcdMembers &gt;= 3</code> (fault tolerance &gt;= 1), <code>kubectl</code> within +/-1 minor of a supported API server, <strong>and <code>kubectl</code> itself on a supported release (<code>1.35</code>–<code>1.37</code>, this lab's stricter rule)</strong>; Checks #4 and #5 PASS.</td></tr>
    <tr><td>5. Live verification on your local <code>kind</code> cluster</td><td>1.5</td><td>Screenshot or terminal log from your own machine using <code>myfix/</code> showing 3 <code>Ready</code> nodes, <code>kubectl version</code> output, 2 <code>1/1 Running</code> Pods (with <code>NODE</code> column checked), and <code>127.0.0.1</code> port bindings in <code>docker ps</code>.</td></tr>
    <tr><td>6. Project Milestone 0 repo + VPS vs K8s note</td><td>1.5</td><td>Capstone repository initialized with Milestone 0 YAML blueprint passing <code>03-milestone0-blueprint.mjs</code> and an honest 1-page "Do we really need K8s?" decision note.</td></tr>
  </tbody>
</table>

<h3>9. 🛠 Project Milestone 0 — Initialize your course-long capstone repository</h3>
<p>This milestone applies Section 0 directly to the capstone topic you registered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Lesson 0.8</a>. Every future chapter (1 through 11) adds one production layer on top of this same repository so by graduation/OJT interviews you have a real, end-to-end Kubernetes portfolio project.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Web Frontend (Stateless → Deployment)</div><div class="lz-nsub">Next.js or SPA serving users; easily scales to 2+ replicas; exposed via Ingress/Gateway in Ch 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Core API (Stateless → Deployment)</div><div class="lz-nsub">Node.js/Express (or Spring Boot) REST API; gets probes, requests/limits, HPA, and PDB in Ch 6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Background Worker / Scheduled Job (Deployment or CronJob)</div><div class="lz-nsub">Always-on queue worker (Deployment) or scheduled batch job that runs to completion and exits (CronJob, configured with a <code>schedule</code>, not <code>replicas</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">PostgreSQL Database (Stateful → StatefulSet or Managed DB)</div><div class="lz-nsub">Requires durable disk (PVC) and careful backup planning in Ch 5 — never treat a database like a disposable stateless Pod.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Redis Cache / Queue (Ephemeral or Persistent)</div><div class="lz-nsub">Speeds up reads and coordinates jobs; decoupled from app containers via internal Cluster DNS in Ch 3.</div></div></div>
</div>

<h4>What Milestone 0 means for each suggested topic from Lesson 0.8</h4>
<table>
  <thead>
    <tr><th>Chosen topic</th><th>Services to declare in your Milestone 0 blueprint</th><th>Honest production call (today)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (default course theme)</strong></td><td><code>labflow-web</code>, <code>labflow-api</code>, <code>labflow-worker</code> (notifications + IoT ingest), <code>labflow-postgres</code>, <code>labflow-redis</code></td><td>1 VPS + Compose suffices for a university campus; use <code>kind</code> now to learn K8s operations cleanly.</td></tr>
    <tr><td><strong>2. Clinic / Sports Court Booking</strong></td><td><code>booking-web</code>, <code>booking-api</code>, <code>reminder-cron</code>, <code>booking-postgres</code>, <code>booking-redis</code></td><td>1 VPS + Compose until multi-branch growth or zero-downtime team releases justify managed K8s.</td></tr>
    <tr><td><strong>3. ShopFlow Mini E-Commerce</strong></td><td><code>shop-web</code>, <code>shop-api</code>, <code>order-worker</code>, <code>shop-postgres</code>, <code>shop-redis</code></td><td>Start on 1 VPS + Compose; graduate to K8s when flash-sale autoscaling and separate service teams appear.</td></tr>
    <tr><td><strong>4. Mini Learning Platform (LMS)</strong></td><td><code>lms-web</code>, <code>lms-api</code>, <code>grader-worker</code>, <code>lms-postgres</code>, <code>lms-redis</code> (+ object storage)</td><td>1 VPS + Compose + R2/S3 for small classes; K8s shines when isolated grading workers scale independently.</td></tr>
    <tr><td><strong>5. IoT Telemetry &amp; Alerting Hub</strong></td><td><code>iot-dashboard</code>, <code>ingest-api</code>, <code>alert-worker</code>, <code>iot-postgres</code>, <code>iot-redis</code></td><td>1 VPS + Compose for a prototype lab; K8s fits when hundreds of sensors need multi-node ingestion resilience.</td></tr>
    <tr><td><strong>6. Self-chosen topic (e.g., SWP391)</strong></td><td>Map your own app into at least: 1 API, 1 Web or Worker, 1 stateful DB, 1 Cache/Queue</td><td>Write your own honest verdict using the four gates from Lesson 0.9 instead of forcing K8s into SWP391 blindly.</td></tr>
  </tbody>
</table>

<h4>Minimal working example — separate reference topic "ShuttleBook (Badminton Court Booking)"</h4>
<p>Following our rule of never giving away the direct answer to the 5 suggested topics, here is a separate reference topic (<strong>ShuttleBook</strong>) checked by a real Node script <code>chay/k8s-0-3-lab/03-milestone0-blueprint.mjs</code>. Copy its structure into your repo under <code>docs/milestone-0-blueprint.yaml</code> and adapt it to your chosen topic:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml
# Milestone 0 reference example — separate topic: "ShuttleBook (Badminton court booking)"
project:
  name: shuttlebook
  summary: Đặt sân cầu lông theo khung giờ, nhắc lịch trước 1 giờ, không trùng sân
  kindClusterName: shuttlebook
services:
  - name: shuttle-web
    role: frontend
    stack: Next.js
    stateful: false
    plannedK8sKind: Deployment
    initialReplicas: 2
  - name: shuttle-api
    role: api
    stack: Node.js + Express + Prisma
    stateful: false
    plannedK8sKind: Deployment
    initialReplicas: 2
  - name: shuttle-reminder
    role: worker
    stack: Node.js scheduled job (chạy xong rồi thoát)
    stateful: false
    plannedK8sKind: CronJob
    schedule: "*/15 * * * *"
  - name: shuttle-postgres
    role: database
    stack: PostgreSQL 17
    stateful: true
    plannedK8sKind: StatefulSet (chương 5) hoặc Managed PostgreSQL
  - name: shuttle-redis
    role: cache
    stack: Redis 7
    stateful: false
    plannedK8sKind: Deployment (dữ liệu cache tái tạo được)
vpsVsK8sDecision:
  realProductionRecommendation: 1 VPS + Docker Compose (tới khi vượt 1 máy hoặc nhiều đội cùng deploy)
  whyRunOnKindNow: Luyện vòng điều hoà, rollout, Service/Ingress, Probe, Helm, GitOps, RBAC trên laptop không tốn phí cloud</code></pre>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/03-milestone0-blueprint.mjs
// Validate a Milestone 0 YAML blueprint using js-yaml
import fs from 'node:fs';
import yaml from 'js-yaml';

const filePath = process.argv[2] || 'chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml';
const doc = yaml.load(fs.readFileSync(filePath, 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra bản thiết kế Mốc dự án 0 (đọc YAML bằng js-yaml)');
console.log(&#96;Đề tài: &#36;{doc.project?.name} — &#36;{doc.project?.summary}&#96;);
console.log(&#96;Tên cụm kind dự kiến: &#36;{doc.project?.kindClusterName}&#96;);
console.log('');

const services = doc.services || [];
const roles = new Set(services.map((s) =&gt; s.role));
const hasApi = roles.has('api');
const hasWebOrWorker = roles.has('frontend') || roles.has('worker');
const hasDb = roles.has('database');
const hasCacheOrQueue = roles.has('cache') || roles.has('queue');
const hasDecision = Boolean(doc.vpsVsK8sDecision?.realProductionRecommendation);

console.log('Danh sách dịch vụ:');
for (const s of services) {
  console.log(&#96;  - &#36;{s.name.padEnd(18)} | vai trò=&#36;{s.role.padEnd(8)} | stateful=&#36;{String(s.stateful).padEnd(5)} | hướng K8s=&#36;{s.plannedK8sKind}&#96;);
}
console.log('');
console.log(&#96;[&#36;{hasApi ? 'PASS' : 'FAIL'}] Có ít nhất 1 dịch vụ API&#96;);
console.log(&#96;[&#36;{hasWebOrWorker ? 'PASS' : 'FAIL'}] Có giao diện Web hoặc Worker chạy nền&#96;);
console.log(&#96;[&#36;{hasDb ? 'PASS' : 'FAIL'}] Có cơ sở dữ liệu có trạng thái (database)&#96;);
console.log(&#96;[&#36;{hasCacheOrQueue ? 'PASS' : 'FAIL'}] Có cache hoặc hàng đợi (cache/queue)&#96;);
console.log(&#96;[&#36;{hasDecision ? 'PASS' : 'FAIL'}] Có mục đánh giá trung thực VPS + Compose vs Kubernetes&#96;);

const allOk = hasApi &amp;&amp; hasWebOrWorker &amp;&amp; hasDb &amp;&amp; hasCacheOrQueue &amp;&amp; hasDecision;
console.log('');
console.log(&#96;KẾT QUẢ BẢN THIẾT KẾ MỐC 0: &#36;{allOk ? 'ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1' : 'CHƯA ĐỦ THÀNH PHẦN'}&#96;);</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra bản thiết kế Mốc dự án 0 (đọc YAML bằng js-yaml)
Đề tài: shuttlebook — Đặt sân cầu lông theo khung giờ, nhắc lịch trước 1 giờ, không trùng sân
Tên cụm kind dự kiến: shuttlebook

Danh sách dịch vụ:
  - shuttle-web        | vai trò=frontend | stateful=false | hướng K8s=Deployment
  - shuttle-api        | vai trò=api      | stateful=false | hướng K8s=Deployment
  - shuttle-reminder   | vai trò=worker   | stateful=false | hướng K8s=CronJob
  - shuttle-postgres   | vai trò=database | stateful=true  | hướng K8s=StatefulSet (chương 5) hoặc Managed PostgreSQL
  - shuttle-redis      | vai trò=cache    | stateful=false | hướng K8s=Deployment (dữ liệu cache tái tạo được)

[PASS] Có ít nhất 1 dịch vụ API
[PASS] Có giao diện Web hoặc Worker chạy nền
[PASS] Có cơ sở dữ liệu có trạng thái (database)
[PASS] Có cache hoặc hàng đợi (cache/queue)
[PASS] Có mục đánh giá trung thực VPS + Compose vs Kubernetes

KẾT QUẢ BẢN THIẾT KẾ MỐC 0: ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</div>

<div class="note-ct"><p><strong>Comparing with cuongthai.com (1 VPS + Docker Compose):</strong> Today <code>cuongthai.com</code> runs Cloudflare → Nginx → Docker Compose (Next.js, Express/TypeScript, PostgreSQL via Prisma, Redis) on a single 6 GB RAM VPS, building Docker images on a 12-core / 31 GB home PC and storing media on Cloudflare R2. Notice how every one of the 5 boxes in our Milestone 0 map already exists on <code>cuongthai.com</code> — yet migrating a solo-operated 1-VPS site to Kubernetes would add control-plane overhead, yearly minor upgrades, and CNI/etcd operational risk without solving its actual bottlenecks (like the 18/08/2026 wrong-Dockerfile Prisma incident or the 10/10/2026 test-using-prod-R2-key mistake). You build this <code>kind</code> capstone to master the tool companies use at multi-node scale, while keeping the engineering judgment to say "one VPS + Compose is enough here" when it truly is.</p></div>

<h4>Recommended repository skeleton &amp; Milestone 0 submission</h4>
<pre><code class="language-text">my-k8s-capstone/
  README.md                         # Chosen topic, cluster commands, milestone checklist
  infra/kind/cluster.yaml           # Your fixed 3-node kind config (127.0.0.1 locked)
  k8s/base/smoke-deployment.yaml    # Your verified pinned-tag 2-replica Deployment
  docs/milestone-0-blueprint.yaml   # Service list validated by 03-milestone0-blueprint.mjs
  docs/do-we-need-k8s.md            # Honest 1-page comparison vs 1 VPS + Docker Compose</code></pre>

<div class="callout ok"><p><strong>🎯 Milestone 0 Done when:</strong> (1) <code>01-preflight-audit.mjs</code> reports <code>6/6 PASS</code> on your fixed files; (2) <code>03-milestone0-blueprint.mjs</code> reports <code>ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</code> on your own topic's YAML; (3) your 3-node <code>kind</code> cluster runs locally with all nodes <code>Ready</code> and your 2-replica smoke Deployment <code>Running</code> (or, if your laptop temporarily lacks Docker, you recorded all three simulation logs cleanly); (4) you committed and tagged <code>milestone-0</code> in your capstone Git repository.</p></div>

<h3>10. 🚀 Stretch challenges (for fast finishers)</h3>
<ol>
  <li><strong>Add a port-collision guard to <code>01-preflight-audit.mjs</code>:</strong> extend Check #1 so it also fails if two <code>extraPortMappings</code> entries accidentally declare the same <code>hostPort</code> or bind a privileged host port below 1024 on Linux/macOS.</li>
  <li><strong>Simulate the Reddit Pi-Day label break (14/03/2023) inside your audit tool:</strong> add a Check #7 that inspects a mock CNI node selector and fails if any workload or network reflector still selects the deprecated <code>node-role.kubernetes.io/master</code> label on a <code>1.24+</code> cluster instead of <code>node-role.kubernetes.io/control-plane</code>.</li>
  <li><strong>Live 300-second worker-loss drill on your real <code>kind</code> cluster:</strong> first inspect the <code>NODE</code> column of <code>kubectl get pods -l app=labflow-api -o wide</code> (remember that <code>replicas: 2</code> does not guarantee the 2 Pods are split across both workers). Stop a worker that is actually hosting a Pod — e.g. <code>docker stop labflow-worker2</code> (note: if both Pods happened to land on the same worker, you must stop <em>that</em> specific worker to observe service loss, because stopping the empty worker will show no Pod eviction). Watch <code>kubectl get nodes -w</code> and <code>kubectl get pods -o wide -w</code> (or <code>k9s --readonly</code>): after tens of seconds the stopped worker flips to <code>NotReady</code>; after ~5 minutes (<code>tolerationSeconds=300</code>), the <strong>old Pod on the dead node switches to <code>Terminating</code> and stays in the list</strong> until that node comes back (because the stopped <code>kubelet</code> cannot confirm deletion to the API server), while the ReplicaSet creates a <strong>replacement Pod in parallel</strong> on the surviving worker. Finally run <code>docker start labflow-worker2</code> and watch the lingering <code>Terminating</code> Pod disappear once <code>kubelet</code> reconnects.</li>
</ol>

<h3>11. 🏢 How companies do it &amp; 🎯 Interview check</h3>
<p>In real engineering teams, every check you just wrote in <code>01-preflight-audit.mjs</code> runs automatically in CI pull requests before any manifest reaches GitOps or a cluster: linters reject <code>:latest</code> tags, admission policies block dangerous host bindings, platform teams maintain odd-numbered HA control planes (or buy managed EKS/GKE/AKS control planes so the cloud provider operates <code>etcd</code>), and engineers keep separate read-only vs. write <code>kubeconfig</code> profiles so nobody runs a destructive command against production.</p>
<ul>
  <li><strong>Intern / Fresher question:</strong> <em>"Why did our audit script reject <code>image: nginx:latest</code> on a local <code>kind</code> cluster?"</em> — <strong>Answer:</strong> When a tag is <code>:latest</code> or omitted, Kubernetes defaults <code>imagePullPolicy</code> to <code>Always</code>, meaning <code>kubelet</code> must query the remote registry on every container start (it can still reuse locally cached layers if the remote digest matches). Because <code>nginx:latest</code> exists on Docker Hub, it will <strong>not</strong> throw <code>ImagePullBackOff</code> when you have internet — the real problem with <code>nginx:latest</code> is non-reproducibility (different nodes or later restarts can pull different builds). <code>ImagePullBackOff</code> happens when pulling from the registry fails — for example, a custom self-built image loaded only via <code>kind load docker-image</code> (or when offline). <em>Follow-up:</em> What if you pin <code>:1.27</code>? Default policy becomes <code>IfNotPresent</code>. <em>Common mistake:</em> Saying "Docker does not support <code>:latest</code>" or assuming <code>nginx:latest</code> always fails with <code>ImagePullBackOff</code>.</li>
  <li><strong>Junior / Mid question:</strong> <em>"Why is a 2-node <code>etcd</code> cluster worse than a 1-node <code>etcd</code> cluster?"</em> — <strong>Answer:</strong> Raft quorum is <code>floor(N/2) + 1</code>. For <code>N=2</code>, quorum is 2, so fault tolerance is <code>2 - 2 = 0</code>: losing either node stops writes while doubling the probability of a hardware failure. Three nodes give quorum 2 and tolerate 1 failure. <em>Common mistake:</em> Assuming 2 nodes automatically give 1-node failover like active-passive web servers.</li>
  <li><strong>Senior / Platform question:</strong> <em>"A worker node suddenly loses power. Why does traffic stop or degrade if you only ran 1 replica, even though Kubernetes has self-healing?"</em> — <strong>Answer:</strong> Self-healing is not instant. The Node controller first waits tens of seconds to mark the node <code>NotReady</code>, and Kubernetes adds default <code>node.kubernetes.io/not-ready</code> and <code>unreachable</code> tolerations with <code>tolerationSeconds=300</code> (5 minutes) before evicting Pods (marking old Pods <code>Terminating</code> while ReplicaSet creates replacements in parallel). With 1 replica, the app stays down for the entire window; with 2+ replicas spread across separate workers (checked via <code>NODE</code> or enforced with spread constraints in production), surviving Pods keep serving traffic.</li>
</ul>

<h3>✅ Reference solution (read only after trying yourself)</h3>
<p>Compare your fixes against the four repaired files in <code>chay/k8s-0-3-lab/solution/</code> and the verified <code>6/6 PASS</code> run below:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/kind-cluster.yaml
# FIXED: locked to 127.0.0.1 with 1 control-plane + 2 workers
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "127.0.0.1"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "127.0.0.1"
        protocol: TCP
  - role: worker
  - role: worker</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/labflow-api.yaml
# FIXED: pinned tag + 2 replicas (check the NODE column on a live cluster)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    env: local
spec:
  replicas: 2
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
            - containerPort: 80</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/kubeconfig.yaml
# FIXED (sample exercise file; does NOT modify ~/.kube/config) — switched current-context to kind-labflow
apiVersion: v1
kind: Config
current-context: kind-labflow
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443 # sample port; real kind picks a random host port unless networking.apiServerPort is set
  - name: prod-cluster-sg
    cluster:
      server: https://prod-api.example.internal:6443
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow-dev
  - name: prod-cluster-sg
    context:
      cluster: prod-cluster-sg
      user: prod-admin
      namespace: production
users:
  - name: kind-labflow
    user: {}
  - name: prod-admin
    user: {}</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/cluster-audit.yaml
# FIXED (hypothetical HA design profile): 3 etcd members (quorum 2, tolerates 1 failure) + kubectl 1.36 within +/-1 of 1.37
auditProfile: labflow-milestone-0
controlPlane:
  apiServerMinor: 37
  etcdMembers: 3
workstation:
  kubectlClientMinor: 36
clusterDefaults:
  notReadyTolerationSeconds: 300</code></pre>

<p>Real output of running <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs solution</code> on the authoring machine (macOS arm64, Node v26.8.1):</p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/
Hồ sơ kiểm toán: solution/
Tệp YAML đã đọc (js-yaml):
  - kind-cluster.yaml   -&gt; Cluster/labflow
  - labflow-api.yaml    -&gt; Deployment/labflow-api (apps/v1)
  - kubeconfig.yaml     -&gt; Config/current-context=kind-labflow
  - cluster-audit.yaml  -&gt; profile/labflow-milestone-0

[PASS] #1 Cấu hình kind (an toàn mạng + đa nút)
       apiServerAddress=127.0.0.1, cổng mở ngoài 127.0.0.1=0, control-plane=1, worker=2 (cần &gt;=1 CP, &gt;=2 worker)
[PASS] #2 Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)
       image=nginx:1.27 (ghim tag=true), replicas=2 (cần &gt;=2)
[PASS] #3 Khoá kubeconfig (chặn gõ nhầm lên production)
       current-context=kind-labflow, server=https://127.0.0.1:6443 (cần kind-* trên 127.0.0.1)
[PASS] #4 etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)
       N=3, quorum=floor(3/2)+1=2, chịu mất tối đa=1 nút (số chẵn 2 chỉ chịu 0 nút)
[PASS] #5 Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ
       kubectl=1.36 (hỗ trợ=true), kube-apiserver=1.37 (hỗ trợ=true), lệch=1 (giới hạn ±1)
[PASS] #6 Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds
       Mất labflow-worker-1 (đang giữ 1 Pod): còn 1 Pod sống trong 300s chờ đuổi Pod; còn 1 worker khoẻ để ReplicaSet dựng bù

TỔNG KẾT KIỂM TOÁN (solution): 6/6 PASS
Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).</div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok">
  <ol>
    <li>Copy <code>chay/k8s-0-3-lab/starter/</code> into a new folder <code>chay/k8s-0-3-lab/myfix/</code> and run <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs myfix</code> to confirm the initial <code>0/6 PASS</code> baseline.</li>
    <li>Repair all four YAML files inside <code>myfix/</code> one by one, re-running the audit script after each edit until it prints <code>TỔNG KẾT KIỂM TOÁN (myfix): 6/6 PASS</code>.</li>
    <li>Run <code>node chay/k8s-0-3-lab/02-gen-manifest-client.mjs</code> to inspect your own laptop's <code>kubectl</code> client version and generate a clean <code>apps/v1</code> Deployment YAML.</li>
    <li>Copy <code>chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml</code> to <code>chay/k8s-0-3-lab/milestone-0-mine.yaml</code>, fill in your chosen capstone topic's services and VPS-vs-K8s verdict, and run <code>node chay/k8s-0-3-lab/03-milestone0-blueprint.mjs chay/k8s-0-3-lab/milestone-0-mine.yaml</code>.</li>
    <li>Create or recreate your local <code>kind</code> cluster with your fixed config, verify 3 <code>Ready</code> nodes and 2 <code>Running</code> Pods, then commit tag <code>milestone-0</code> and continue to <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-4-quiz">Lesson 0.4 — Chapter 0 Quiz</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Chapter 1 — Pods</a>.</li>
  </ol>
  <p><strong>Done when:</strong> <code>01-preflight-audit.mjs myfix</code> prints <code>6/6 PASS</code>, <code>03-milestone0-blueprint.mjs</code> prints <code>ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</code> for your own topic, and your local 3-node <code>kind</code> cluster (or saved simulation logs) matches the rubric above.</p>
</div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pre-flight audit</span><span class="v">Automated verification of cluster configs, manifests, kubeconfig, and version compatibility before applying changes to a live cluster.</span></div>
  <div class="kv"><span class="k">Version skew policy</span><span class="v">Official compatibility rule allowing kubectl to differ by at most +/-1 minor release from kube-apiserver.</span></div>
  <div class="kv"><span class="k">etcd quorum</span><span class="v">Strict majority floor(N/2) + 1 required by Raft consensus to accept cluster state writes; odd counts (3, 5) maximize fault tolerance.</span></div>
  <div class="kv"><span class="k">tolerationSeconds=300</span><span class="v">Default 5-minute grace window Kubernetes waits after a node becomes NotReady/Unreachable before evicting its Pods.</span></div>
  <div class="kv"><span class="k">current-context</span><span class="v">Active cluster + user + namespace tuple in kubeconfig that receives every kubectl command unless overridden.</span></div>
  <div class="kv"><span class="k">Pinned image tag</span><span class="v">Explicit immutable-style version tag (e.g., nginx:1.27) that avoids the :latest imagePullPolicy: Always trap and improves reproducibility.</span></div>
  <div class="kv"><span class="k">Stateless vs. Stateful</span><span class="v">Classification separating replaceable Web/API Pods (Deployment) from durable databases requiring persistent volumes (StatefulSet / Managed DB).</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
  <li>Auditing configurations before running <code>kubectl apply</code> prevents the costliest Chapter 0 failures: LAN-exposed control planes, unpinned <code>:latest</code> tags, wrong production contexts, zero-tolerance 2-node <code>etcd</code>, and unsupported version skew.</li>
  <li>Always bind local <code>kind</code> API servers and <code>extraPortMappings</code> exclusively to <code>127.0.0.1</code> and run at least 1 control-plane + 2 workers to test multi-node scheduling and failover.</li>
  <li>Even with Kubernetes self-healing, a dead worker node keeps its Pods pinned for the default <code>tolerationSeconds=300</code> (5 minutes) — running at least 2 replicas across 2 workers keeps the app online during that window.</li>
  <li>Using <code>kubectl create ... --dry-run=client -o yaml</code> paired with YAML parsing eliminates hand-typed schema/indentation mistakes before touching a cluster.</li>
  <li>Project Milestone 0 establishes your capstone repository structure, separates stateless services from stateful databases, and records an honest judgment of when a single VPS + Docker Compose (like <code>cuongthai.com</code>) is still the better production choice.</li>
  <li>You are now ready to verify your retention in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-4-quiz">Lesson 0.4 — Chapter 0 Quiz</a> and start building real workloads in <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Lesson 1.1 — Pods</a> (full roadmap: <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>).</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Cluster Architecture (Official Docs)</span><span class="lc-sub">Reference diagram and component responsibilities for Control Plane, etcd, scheduler, controllers, kubelet, and kube-proxy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Exact supported minor-version windows between kube-apiserver, kubelet, controllers, and kubectl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Release History &amp; Support Dates</span><span class="lc-sub">Live table of the 3 actively patched minor releases and end-of-life dates to audit your cluster and CLI.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">kind — Kubernetes IN Docker Documentation</span><span class="lc-sub">Official reference for multi-node cluster YAML, extraPortMappings, and kind load docker-image.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">kubectl Official Reference</span><span class="lc-sub">Authoritative guide for contexts, dry-run manifest generation, and everyday cluster inspection.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Curated public postmortems (including the Reddit Pi-Day upgrade outage) showing what real misconfigurations look like.</span></span>
</a>
</div>

<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.3 · 🧪 Lab chương 0 + 🛠 Mốc dự án 0</span>
<h2>Kiểm toán hồ sơ cụm bị lỗi, xác minh cụm kind và chốt Mốc dự án 0</h2>
<p class="lead">Trước khi đưa bất kỳ dịch vụ Node.js nào lên Kubernetes ở Chương 1, bạn phải bắt được các lỗi cấu hình cụm nguy hiểm ngay trước khi gõ lệnh lên API server. Trong bài lab này, bạn sửa trọn bộ hồ sơ bàn giao có 5 lỗi thực tế, kiểm chứng cụm <code>kind</code> nhiều nút trên máy mình và hoàn thiện Mốc dự án 0 cho kho mã dự án xuyên suốt.</p>

<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker — Bài 15.4: Từ Compose tới Kubernetes — và khi nào bạn KHÔNG cần nó</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS — Bài 14.3: Chọn nền tảng VPS, PaaS, serverless hay Kubernetes</a>: bảng ánh xạ Compose → K8s, thử Kompose và bảng so sánh giá nền tảng. Bài lab này không giảng lại những phần đó.</p></div>
<p>Bài lab này tổng hợp và áp dụng trực tiếp cả 4 bài học của Mục 0 (<a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">0.8 Trạng thái mong muốn &amp; dự án LabFlow</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">0.9 Sự cố thật &amp; khi nào không cần K8s</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1 Cụm cục bộ kind &amp; kubeconfig</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 Kiến trúc Control Plane, Worker Node &amp; etcd quorum</a>) — bạn vào thẳng vai người làm thật để kiểm toán và dựng nền dự án.</p>

<h3>1. Bối cảnh — Tuần đầu OJT: phiếu kiểm toán sẵn sàng cụm (Pre-Flight Audit)</h3>
<p>Hình dung sáng thứ Hai tuần đầu đi thực tập OJT mảng backend/DevOps, bạn gia nhập nhóm dựng nền tảng <strong>LabFlow</strong> (hoặc chính đề tài dự án cuối khoá bạn chọn ở Bài 0.8). Công việc hôm nay giống hệt <strong>buổi kiểm tra an toàn trước ngày khai trương một chi nhánh quán ăn mới</strong>: trước khi mở cửa đón khách, quản lý phải soát xem cửa sau có mở toang ra đường không, bếp có nhiều hơn một đầu bếp phòng lúc có người nghỉ đột xuất không, thực đơn có ghim rõ phiên bản không, và sổ gọi món đang cầm trên tay có đúng là của chi nhánh tập huấn chứ không phải sổ của trụ sở chính.</p>
<p>Một bạn dev làm vội đã bàn giao 4 tệp cấu hình trong <code>chay/k8s-0-3-lab/starter/</code> để cả nhóm dựng cụm huấn luyện cục bộ và chốt kiến trúc. Chưa ai chạy <code>kubectl apply</code> cả, nhưng bộ kiểm toán tự động trước khi triển khai (pre-flight audit — kiểm tra tiền bay) đang báo rớt <strong>0/6 tiêu chí</strong>. Nhiệm vụ của bạn là đọc từng lỗi, sửa sạch cả 4 tệp, dùng <code>kubectl</code> client sinh thử manifest chuẩn không sai thụt lề, kiểm chứng trên cụm <code>kind</code> nhiều nút thật trên laptop, rồi chốt <strong>Mốc dự án 0</strong>.</p>

<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Mạng &amp; số nút kind</span><span class="lz-d">Khoá API server và mọi NodePort về 127.0.0.1; bố trí đủ 1 control-plane + 2 worker.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Manifest Deployment</span><span class="lz-d">Ghim tag ảnh cụ thể (cấm :latest) và chạy tối thiểu 2 bản sao trên 2 worker.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Chốt chặn kubeconfig</span><span class="lz-d">Khoá current-context về kind-* trên 127.0.0.1 để không bao giờ gõ nhầm lên production.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">etcd Raft quorum</span><span class="lz-d">Dùng số nút lẻ (&gt;=3) để chết 1 nút Control Plane cụm vẫn giữ được đa số ghi dữ liệu.</span></div>
  <div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Lệch bản &amp; mất nút</span><span class="lz-d">Giữ kubectl lệch tối đa ±1 minor với API server đang hỗ trợ và sống sót qua 300s mất 1 worker.</span></div>
</div>

<h3>2. Bạn đang ở đâu trong cụm — 5 lỗi nằm ở tầng nào?</h3>
<p>Khi một trạm kiểm toán báo đỏ, đừng sửa YAML theo cảm tính. Hãy xác định chính xác mỗi lỗi thuộc thành phần nào trong cụm để biết ngoài đời thật sẽ sập chỗ nào nếu bỏ qua:</p>

<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Laptop CLI &amp; kubeconfig</span><span class="lz-v">Độ lệch phiên bản <code>kubectl</code> (được hỗ trợ trong phạm vi ±1 bản minor so với <code>kube-apiserver</code>) và giá trị <code>current-context</code>. Sai context là mọi lệnh cục bộ bắn thẳng sang cụm production.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Ranh giới mạng máy chủ (kind)</span><span class="lz-v"><code>apiServerAddress</code> và <code>extraPortMappings.listenAddress</code>. Để <code>0.0.0.0</code> nghĩa là phơi cổng API server (cổng host ngẫu nhiên do <code>kind</code> tự chọn nếu không đặt <code>networking.apiServerPort</code> — xem bằng <code>docker ps</code>; <code>6443</code> chỉ là cổng bên trong container node) và NodePort ra toàn mạng Wi-Fi trường hoặc LAN công ty thay vì giữ kín trong <code>127.0.0.1</code>.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Control Plane (API server, etcd, scheduler, controllers)</span><span class="lz-v"><code>etcd</code> lưu sổ cái trạng thái bằng đồng thuận Raft (<code>quorum = floor(N/2) + 1</code>). Chạy 2 nút chẵn có quorum = 2 nên khả năng chịu lỗi bằng 0. Bộ điều khiển duy trì <code>replicas</code> và đợi <code>tolerationSeconds=300</code> (5 phút) trước khi đuổi Pod khỏi worker chết.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 4 · Worker Node (kubelet, containerd, kube-proxy)</span><span class="lz-v"><code>kubelet</code> đọc đặc tả Pod rồi gọi <code>containerd</code> nạp ảnh. Dùng tag <code>:latest</code> khiến <code>imagePullPolicy</code> mặc định thành <code>Always</code>, nghĩa là <code>kubelet</code> phải hỏi registry mỗi lần khởi động container (vẫn dùng lại được lớp đã cache nếu digest trên registry khớp). Chỉ văng <code>ImagePullBackOff</code> khi không kéo được từ registry — ví dụ ảnh tự build chỉ nạp bằng <code>kind load docker-image</code> (hoặc khi mất mạng); còn với ảnh công khai như <code>nginx:latest</code>, có mạng thì không văng lỗi nhưng bản chạy không tái lập được.</span></div>
</div>

<h3>3. Yêu cầu đánh số</h3>
<ol>
  <li><strong>Chạy bộ kiểm toán khởi đầu</strong> trên thư mục <code>chay/k8s-0-3-lab/starter/</code> và đọc kỹ từng dòng <code>[FAIL]</code> trước khi sửa bất kỳ tệp nào.</li>
  <li><strong>Sửa đủ 4 tệp YAML khởi đầu</strong> (sao chép <code>starter/</code> sang một thư mục làm việc như <code>chay/k8s-0-3-lab/myfix/</code> rồi sửa trên đó) cho tới khi chương trình kiểm toán đạt <strong>6/6 PASS</strong>:
    <ul>
      <li><code>kind-cluster.yaml</code>: khoá <code>apiServerAddress</code> và mọi <code>listenAddress</code> về <code>127.0.0.1</code>, đồng thời khai báo tối thiểu 1 <code>control-plane</code> + 2 <code>worker</code>.</li>
      <li><code>labflow-api.yaml</code>: thay <code>:latest</code> bằng tag ghim rõ ràng (<code>nginx:1.27</code>) và tăng <code>replicas: 2</code> để còn ít nhất 1 Pod phục vụ trong 300 giây chờ xử lý khi mất 1 worker (khi 2 Pod nằm trên 2 worker khác nhau).</li>
      <li><code>kubeconfig.yaml</code>: chuyển <code>current-context</code> từ <code>prod-cluster-sg</code> về cụm cục bộ <code>kind-labflow</code>. <em>Lưu ý:</em> đây chỉ là <strong>tệp mẫu bài tập</strong> (và địa chỉ <code>https://127.0.0.1:6443</code> bên trong chỉ là cổng mẫu), sửa tệp này <strong>không</strong> làm đổi tệp <code>~/.kube/config</code> thật trên máy bạn. Trên máy thật, bạn kiểm tra bằng <code>kubectl config current-context</code> và chuyển bằng <code>kubectl config use-context kind-labflow</code> (lưu ý rằng <code>kind create cluster --name labflow</code> tự động chuyển context sang <code>kind-labflow</code>).</li>
      <li><code>cluster-audit.yaml</code>: sửa <code>etcdMembers</code> lên số lẻ có dự phòng (<code>3</code>) và điều chỉnh <code>kubectlClientMinor</code> nằm trong phạm vi ±1 minor của một bản API server còn được hỗ trợ (<code>1.35</code>, <code>1.36</code> hoặc <code>1.37</code> tính tới tháng 12/2026) — <strong>và bản thân <code>kubectl</code> cũng phải thuộc nhánh còn được hỗ trợ</strong> (đây là luật chặt hơn của bài lab so với riêng quy tắc ±1, ví dụ server <code>1.35</code> đi cùng client <code>1.34</code> đã hết hỗ trợ vẫn báo <code>FAIL</code>). <em>Lưu ý:</em> <code>cluster-audit.yaml</code> chỉ là <strong>hồ sơ thiết kế giả định cho cụm HA</strong> — cụm <code>kind</code> dựng ở Mục 5 chỉ có 1 control-plane (1 thành viên <code>etcd</code>) nên không chịu được mất control-plane, và sửa số trong tệp YAML này <strong>không</strong> nâng cấp chương trình <code>kubectl</code> thật trên máy bạn.</li>
    </ul>
  </li>
  <li><strong>Sinh một manifest Deployment sạch bằng <code>kubectl</code> client</strong> (<code>--dry-run=client -o yaml</code>) rồi đọc lại bằng <code>js-yaml</code> để nắm thói quen dựng khung chuẩn không lỗi thụt lề.</li>
  <li><strong>Kiểm chứng trên cụm <code>kind</code> thật trên laptop</strong> (từ Bài 0.1): kiểm tra đủ 3 nút, xem các Pod hệ thống trong <code>kube-system</code>, áp manifest đã sửa và quan sát bằng <code>kubectl</code> / <code>k9s</code>.</li>
  <li><strong>Hoàn thiện Mốc dự án 0</strong>: dựng khung thư mục kho mã dự án cuối khoá, khai báo danh sách dịch vụ bằng YAML (qua kiểm tra của <code>03-milestone0-blueprint.mjs</code>) và viết 1 trang đánh giá trung thực xem đề tài của bạn nếu chạy thật hiện nay nên dùng 1 VPS + Compose hay Kubernetes.</li>
</ol>

<h3>4. Tệp khởi đầu và bộ kiểm toán chạy thật (Loại 1 — chạy ngay trên máy bạn)</h3>
<p>Chuẩn bị thư mục làm việc với Node 22+ và gói <code>js-yaml</code> (<code>npm install js-yaml@4</code> — kết quả dưới đây đo thật trên máy soạn macOS arm64, Node v26.8.1, <code>kubectl</code> client v1.34.1, <code>js-yaml</code> 4.2.0). Lưu 4 tệp khởi đầu có lỗi vào <code>chay/k8s-0-3-lab/starter/</code>:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/kind-cluster.yaml
# Tệp KHỞI ĐẦU CÓ LỖI — hãy kiểm toán và sửa cho đạt chuẩn Lab 0
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "0.0.0.0"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "0.0.0.0"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "0.0.0.0"
        protocol: TCP
  - role: worker</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/labflow-api.yaml
# Tệp KHỞI ĐẦU CÓ LỖI — kiểm tra tag ảnh và số bản sao (replicas)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    env: local
spec:
  replicas: 1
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
          image: nginx:latest
          ports:
            - containerPort: 80</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/kubeconfig.yaml
# Tệp KHỞI ĐẦU CÓ LỖI (tệp mẫu bài tập, sửa tệp này không đổi ~/.kube/config thật)
apiVersion: v1
kind: Config
current-context: prod-cluster-sg
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443 # cổng mẫu; kind thật chọn cổng host ngẫu nhiên nếu không đặt networking.apiServerPort
  - name: prod-cluster-sg
    cluster:
      server: https://prod-api.example.internal:6443
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow-dev
  - name: prod-cluster-sg
    context:
      cluster: prod-cluster-sg
      user: prod-admin
      namespace: production
users:
  - name: kind-labflow
    user: {}
  - name: prod-admin
    user: {}</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/starter/cluster-audit.yaml
# Tệp KHỞI ĐẦU CÓ LỖI — hồ sơ thiết kế giả định cho cụm HA (sửa tệp này không nâng kubectl thật)
auditProfile: labflow-milestone-0
controlPlane:
  apiServerMinor: 37
  etcdMembers: 2
workstation:
  kubectlClientMinor: 34
clusterDefaults:
  notReadyTolerationSeconds: 300</code></pre>

<p>Tiếp theo, lưu bộ kiểm toán <code>chay/k8s-0-3-lab/01-preflight-audit.mjs</code>. Chương trình đọc chính 4 tệp YAML trên bằng <code>js-yaml</code>, đối chiếu 5 quy tắc cốt lõi của Chương 0 và mô phỏng minh bạch kịch bản mất 1 Worker Node trong cửa sổ <code>tolerationSeconds=300</code>:</p>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/01-preflight-audit.mjs
// Chạy:
//   node chay/k8s-0-3-lab/01-preflight-audit.mjs starter
//   node chay/k8s-0-3-lab/01-preflight-audit.mjs solution
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const SUPPORTED_MINORS = new Set([35, 36, 37]); // kubernetes.io/releases/ (đọc 06/12/2026)
const targetName = process.argv[2] || 'starter';
const baseDir = path.resolve('chay/k8s-0-3-lab', targetName);

function loadYaml(fileName) {
  const fullPath = path.join(baseDir, fileName);
  const raw = fs.readFileSync(fullPath, 'utf8');
  return yaml.load(raw);
}

const kindCfg = loadYaml('kind-cluster.yaml');
const deployCfg = loadYaml('labflow-api.yaml');
const kubeCfg = loadYaml('kubeconfig.yaml');
const auditCfg = loadYaml('cluster-audit.yaml');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/');
console.log(&#96;Hồ sơ kiểm toán: &#36;{targetName}/&#96;);
console.log('Tệp YAML đã đọc (js-yaml):');
console.log(&#96;  - kind-cluster.yaml   -&gt; &#36;{kindCfg.kind}/&#36;{kindCfg.name}&#96;);
console.log(&#96;  - labflow-api.yaml    -&gt; &#36;{deployCfg.kind}/&#36;{deployCfg.metadata?.name} (&#36;{deployCfg.apiVersion})&#96;);
console.log(&#96;  - kubeconfig.yaml     -&gt; &#36;{kubeCfg.kind}/current-context=&#36;{kubeCfg['current-context']}&#96;);
console.log(&#96;  - cluster-audit.yaml  -&gt; profile/&#36;{auditCfg.auditProfile}&#96;);
console.log('');

const results = [];
function record(id, title, pass, detail) {
  results.push({ id, title, pass, detail });
  console.log(&#96;[&#36;{pass ? 'PASS' : 'FAIL'}] #&#36;{id} &#36;{title}&#96;);
  console.log(&#96;       &#36;{detail}&#96;);
}

// Kiểm tra 1: kind-cluster.yaml — khoá 127.0.0.1 và có ít nhất 1 control-plane + 2 worker
const apiAddr = kindCfg.networking?.apiServerAddress;
const nodes = kindCfg.nodes || [];
const cpCount = nodes.filter((n) =&gt; n.role === 'control-plane').length;
const workerCount = nodes.filter((n) =&gt; n.role === 'worker').length;
const exposedPorts = nodes
  .flatMap((n) =&gt; n.extraPortMappings || [])
  .filter((p) =&gt; p.listenAddress !== '127.0.0.1');
const passKind = apiAddr === '127.0.0.1' &amp;&amp; exposedPorts.length === 0 &amp;&amp; cpCount &gt;= 1 &amp;&amp; workerCount &gt;= 2;
record(
  1,
  'Cấu hình kind (an toàn mạng + đa nút)',
  passKind,
  &#96;apiServerAddress=&#36;{apiAddr}, cổng mở ngoài 127.0.0.1=&#36;{exposedPorts.length}, control-plane=&#36;{cpCount}, worker=&#36;{workerCount} (cần &gt;=1 CP, &gt;=2 worker)&#96;
);

// Kiểm tra 2: labflow-api.yaml — không dùng :latest, apiVersion apps/v1, replicas &gt;= 2
const container = deployCfg.spec?.template?.spec?.containers?.[0];
const image = container?.image || '';
const hasPinnedTag = image.includes(':') &amp;&amp; !image.endsWith(':latest');
const replicas = deployCfg.spec?.replicas ?? 0;
const passManifest = deployCfg.apiVersion === 'apps/v1' &amp;&amp; deployCfg.kind === 'Deployment' &amp;&amp; hasPinnedTag &amp;&amp; replicas &gt;= 2;
record(
  2,
  'Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)',
  passManifest,
  &#96;image=&#36;{image} (ghim tag=&#36;{hasPinnedTag}), replicas=&#36;{replicas} (cần &gt;=2)&#96;
);

// Kiểm tra 3: kubeconfig.yaml — current-context phải trỏ cụm kind cục bộ
const curCtx = kubeCfg['current-context'] || '';
const ctxEntry = (kubeCfg.contexts || []).find((c) =&gt; c.name === curCtx);
const clusterEntry = (kubeCfg.clusters || []).find((c) =&gt; c.name === ctxEntry?.context?.cluster);
const serverUrl = clusterEntry?.cluster?.server || '';
const passCtx = curCtx.startsWith('kind-') &amp;&amp; serverUrl.startsWith('https://127.0.0.1:');
record(
  3,
  'Khoá kubeconfig (chặn gõ nhầm lên production)',
  passCtx,
  &#96;current-context=&#36;{curCtx}, server=&#36;{serverUrl} (cần kind-* trên 127.0.0.1)&#96;
);

// Kiểm tra 4: etcd quorum — số nút lẻ &gt;= 3, chịu mất &gt;= 1 nút
const etcdN = auditCfg.controlPlane?.etcdMembers ?? 0;
const quorum = Math.floor(etcdN / 2) + 1;
const faultTolerance = etcdN - quorum;
const passEtcd = etcdN &gt;= 3 &amp;&amp; etcdN % 2 === 1 &amp;&amp; faultTolerance &gt;= 1;
record(
  4,
  'etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)',
  passEtcd,
  &#96;N=&#36;{etcdN}, quorum=floor(&#36;{etcdN}/2)+1=&#36;{quorum}, chịu mất tối đa=&#36;{faultTolerance} nút (số chẵn 2 chỉ chịu 0 nút)&#96;
);

// Kiểm tra 5: Version skew — |kubectl - apiserver| &lt;= 1 và cả hai đều thuộc nhánh đang hỗ trợ (luật chặt hơn của lab)
const srvMinor = auditCfg.controlPlane?.apiServerMinor;
const cliMinor = auditCfg.workstation?.kubectlClientMinor;
const skew = Math.abs(cliMinor - srvMinor);
const srvSupported = SUPPORTED_MINORS.has(srvMinor);
const cliSupported = SUPPORTED_MINORS.has(cliMinor);
const passSkew = skew &lt;= 1 &amp;&amp; srvSupported &amp;&amp; cliSupported;
record(
  5,
  'Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ',
  passSkew,
  &#96;kubectl=1.&#36;{cliMinor} (hỗ trợ=&#36;{cliSupported}), kube-apiserver=1.&#36;{srvMinor} (hỗ trợ=&#36;{srvSupported}), lệch=&#36;{skew} (giới hạn ±1)&#96;
);

// Kiểm tra 6: Mô phỏng đơn giản chia Pod xoay vòng (round-robin) + mất 1 Worker Node (tolerationSeconds=300)
const workers = Array.from({ length: workerCount }, (_, i) =&gt; ({
  name: &#96;&#36;{kindCfg.name}-worker-&#36;{i + 1}&#96;,
  ready: true,
  pods: []
}));
for (let i = 0; i &lt; replicas; i++) {
  const targetWorker = workers[i % workers.length];
  targetWorker.pods.push(&#96;&#36;{deployCfg.metadata.name}-sim-&#36;{i + 1}&#96;);
}
const lostWorker = workers[0];
lostWorker.ready = false;
const survivingPodsDuringWait = workers
  .filter((w) =&gt; w.ready)
  .reduce((acc, w) =&gt; acc + w.pods.length, 0);
const tolerationSec = auditCfg.clusterDefaults?.notReadyTolerationSeconds ?? 300;
const healthyWorkersAfter = workers.filter((w) =&gt; w.ready);
const passResilience = survivingPodsDuringWait &gt;= 1 &amp;&amp; healthyWorkersAfter.length &gt;= 1;
record(
  6,
  'Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds',
  passResilience,
  &#96;Mất &#36;{lostWorker.name} (đang giữ &#36;{lostWorker.pods.length} Pod): còn &#36;{survivingPodsDuringWait} Pod sống trong &#36;{tolerationSec}s chờ đuổi Pod; còn &#36;{healthyWorkersAfter.length} worker khoẻ để ReplicaSet dựng bù&#96;
);

const passed = results.filter((r) =&gt; r.pass).length;
console.log('');
console.log(&#96;TỔNG KẾT KIỂM TOÁN (&#36;{targetName}): &#36;{passed}/&#36;{results.length} PASS&#96;);
console.log('Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).');</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs starter</code> trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/
Hồ sơ kiểm toán: starter/
Tệp YAML đã đọc (js-yaml):
  - kind-cluster.yaml   -&gt; Cluster/labflow
  - labflow-api.yaml    -&gt; Deployment/labflow-api (apps/v1)
  - kubeconfig.yaml     -&gt; Config/current-context=prod-cluster-sg
  - cluster-audit.yaml  -&gt; profile/labflow-milestone-0

[FAIL] #1 Cấu hình kind (an toàn mạng + đa nút)
       apiServerAddress=0.0.0.0, cổng mở ngoài 127.0.0.1=2, control-plane=1, worker=1 (cần &gt;=1 CP, &gt;=2 worker)
[FAIL] #2 Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)
       image=nginx:latest (ghim tag=false), replicas=1 (cần &gt;=2)
[FAIL] #3 Khoá kubeconfig (chặn gõ nhầm lên production)
       current-context=prod-cluster-sg, server=https://prod-api.example.internal:6443 (cần kind-* trên 127.0.0.1)
[FAIL] #4 etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)
       N=2, quorum=floor(2/2)+1=2, chịu mất tối đa=0 nút (số chẵn 2 chỉ chịu 0 nút)
[FAIL] #5 Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ
       kubectl=1.34 (hỗ trợ=false), kube-apiserver=1.37 (hỗ trợ=true), lệch=3 (giới hạn ±1)
[FAIL] #6 Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds
       Mất labflow-worker-1 (đang giữ 1 Pod): còn 0 Pod sống trong 300s chờ đuổi Pod; còn 0 worker khoẻ để ReplicaSet dựng bù

TỔNG KẾT KIỂM TOÁN (starter): 0/6 PASS
Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).</div>

<p><strong>Phạm vi trung thực của mô phỏng:</strong> kịch bản Node.js trên kiểm tra quy tắc ranh giới mạng <code>kind</code>, tag ảnh &amp; số bản sao Deployment, cách ly <code>kubeconfig</code>, công thức quorum Raft <code>floor(N/2)+1</code>, chính sách lệch phiên bản <code>kubectl</code> ±1 minor (cộng thêm luật chặt hơn của bài lab là chính <code>kubectl</code> cũng phải còn được hỗ trợ) và cửa sổ chờ <code>tolerationSeconds=300</code>. <strong>Giả định đơn giản hoá quan trọng ở Kiểm tra #6:</strong> mô phỏng tự chia Pod <strong>xoay vòng (round-robin)</strong> qua các worker (<code>i % workers.length</code>); còn <code>kube-scheduler</code> thật <strong>không</strong> bảo đảm 2 bản sao sẽ nằm ở 2 nút worker khác nhau nếu bạn không khai báo ràng buộc cứng (như <code>topologySpreadConstraints</code> với <code>DoNotSchedule</code> hoặc <code>podAntiAffinity</code> bắt buộc). Nó cũng cố ý bỏ qua mạng CNI thật, bắt tay TLS, độ trễ ghi đĩa của <code>etcd</code> và thời gian phát hiện nút <code>NotReady</code> (vài chục giây tuỳ cấu hình cụm).</p>

<p>Song song đó, thay vì gõ tay YAML dễ lệch dấu cách, hãy luyện thói quen nhờ chính <code>kubectl</code> client dựng khung Deployment sạch mà không cần kết nối cụm (<code>KUBECONFIG=tmp/kubeconfig-trong</code>):</p>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/02-gen-manifest-client.mjs
// Sinh manifest sạch bằng kubectl client (KHÔNG cần cụm) và kiểm chứng cấu trúc bằng js-yaml
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };

const clientVer = execFileSync('kubectl', ['version', '--client', '-o', 'yaml'], {
  encoding: 'utf8',
  env
});
const verDoc = yaml.load(clientVer);
console.log(&#96;kubectl client đo thật: &#36;{verDoc.clientVersion?.gitVersion} (Kustomize &#36;{verDoc.kustomizeVersion})&#96;);
console.log('');

const rawYaml = execFileSync(
  'kubectl',
  [
    'create',
    'deployment',
    'labflow-api',
    '--image=nginx:1.27',
    '--replicas=2',
    '--port=80',
    '--dry-run=client',
    '-o',
    'yaml'
  ],
  { encoding: 'utf8', env }
);

console.log('--- YAML sinh thật bởi kubectl create --dry-run=client -o yaml ---');
console.log(rawYaml.trim());
console.log('--- Kiểm tra lại bằng js-yaml ---');
const doc = yaml.load(rawYaml);
const c0 = doc.spec.template.spec.containers[0];
console.log(&#96;kind=&#36;{doc.kind} | apiVersion=&#36;{doc.apiVersion} | name=&#36;{doc.metadata.name} | replicas=&#36;{doc.spec.replicas} | image=&#36;{c0.image}&#96;);</code></pre>

<div class="out">kubectl client đo thật: v1.34.1 (Kustomize v5.7.1)

--- YAML sinh thật bởi kubectl create --dry-run=client -o yaml ---
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: labflow-api
  name: labflow-api
spec:
  replicas: 2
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
        - containerPort: 80
        resources: {}
status: {}
--- Kiểm tra lại bằng js-yaml ---
kind=Deployment | apiVersion=apps/v1 | name=labflow-api | replicas=2 | image=nginx:1.27</div>

<p>Chú ý một chi tiết cực thực tế ngay trên đầu ra thật vừa rồi: chính <code>kubectl</code> trên máy soạn đang ở bản <strong>v1.34.1</strong> — bản này đã <strong>hết hỗ trợ</strong> so với 3 nhánh minor hiện hành (<strong>1.35, 1.36, 1.37</strong> tính tới 06/12/2026) và vượt mức lệch ±1 so với <code>kube-apiserver</code> 1.37! Khi làm bài lab này, bạn hãy tự chạy <code>kubectl version --client</code> để kiểm tra phiên bản trên laptop của mình.</p>

<h3>5. Kiểm chứng trên cụm kind thật của bạn (Loại 2 — bạn gõ trên laptop)</h3>
<p>Sau khi các tệp YAML bạn tự sửa trong <code>chay/k8s-0-3-lab/myfix/</code> đạt <code>6/6 PASS</code> ở bộ kiểm toán, hãy kiểm chứng bằng chính <strong>bản tự sửa của bạn</strong> (không mở <code>solution/</code>) trên cụm <code>kind</code> nhiều nút thật trên máy của bạn (dùng công cụ đã cài ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Bài 0.1</a>). Lưu ý rằng cụm <code>kind</code> lab này chỉ có <strong>1 nút control-plane (1 thành viên <code>etcd</code>)</strong>, nên chỉ kiểm chứng chịu lỗi ở tầng worker — khác với hồ sơ thiết kế cụm HA 3 nút giả định trong <code>cluster-audit.yaml</code>, cụm lab này không chịu được mất control-plane. Nếu cụm <code>labflow</code> cũ trước đó đang mang cấu hình cổng lỗi, phải xoá đi dựng lại từ đầu:</p>

<pre><code class="language-bash"># 1. Dựng lại cụm kind 3 nút từ tệp cấu hình BẠN tự sửa trong myfix/
#    (lệnh kind create cluster sẽ tự động chuyển ~/.kube/config thật sang context kind-labflow)
kind delete cluster --name labflow
kind create cluster --name labflow --config chay/k8s-0-3-lab/myfix/kind-cluster.yaml

# 2. Kiểm tra context đang trỏ, so phiên bản kubectl client với server thật, và liệt kê nút
kubectl config current-context
# Nếu cần chuyển tay trên máy thật: kubectl config use-context kind-labflow
kubectl version
kubectl get nodes -o wide

# 3. Soi các Pod hệ thống của Control Plane và Worker Node
kubectl get pods -n kube-system

# 4. Áp Deployment 2 bản sao bạn tự sửa và kiểm tra kỹ cột NODE
kubectl apply -f chay/k8s-0-3-lab/myfix/labflow-api.yaml
kubectl rollout status deployment/labflow-api
kubectl get pods -l app=labflow-api -o wide

# 5. Mở k9s ở chế độ chỉ đọc để quan sát trực tiếp mà không sợ xoá nhầm
k9s --readonly</code></pre>

<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> (1) <code>kubectl config current-context</code> in đúng <code>kind-labflow</code> (do <code>kind create cluster</code> tự chuyển); (2) <code>kubectl version</code> in đồng thời <code>Client Version</code> và <code>Server Version</code> để bạn đối chiếu trực tiếp <code>kubectl</code> thật trên laptop với API server thật của cụm (nhớ rằng sửa số trong <code>cluster-audit.yaml</code> không nâng cấp <code>kubectl</code> thật); (3) <code>kubectl get nodes -o wide</code> liệt kê đủ ba nút (một <code>control-plane</code> và hai <code>worker</code>), tất cả ở trạng thái <code>Ready</code>; (4) <code>kubectl get pods -n kube-system</code> hiển thị các Static Pod cốt lõi của Control Plane (<code>kube-apiserver</code>, <code>etcd</code>, <code>kube-scheduler</code>, <code>kube-controller-manager</code>) cùng <code>coredns</code>, <code>kube-proxy</code> và plugin mạng CNI (<code>kindnet</code>) đều <code>Running</code>; (5) <code>kubectl get pods -l app=labflow-api -o wide</code> hiện hai Pod đều có cột <code>READY 1/1</code>, <code>STATUS Running</code> — <strong>kiểm tra kỹ cột <code>NODE</code></strong>, vì đặt <code>replicas: 2</code> chưa chắc đã trải đều lên 2 worker khác nhau (không có ràng buộc cứng, scheduler vẫn có thể xếp cả 2 Pod lên cùng 1 worker). <strong>Đạt khi:</strong> cả 3 nút đều <code>Ready</code>, cả 2 Pod <code>labflow-api</code> đều <code>1/1 Running</code> (đã kiểm cột <code>NODE</code>), bạn đã đối chiếu <code>kubectl version</code>, và lệnh <code>docker ps</code> xác nhận cổng host ngẫu nhiên của API server (ánh xạ vào <code>6443/tcp</code>) cùng cổng <code>8080</code> và <code>18080</code> đều chỉ gắn với <code>127.0.0.1</code>.</p></div>

<h3>6. Những cái bẫy kinh điển và góc kẻ xấu</h3>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Sửa kind-cluster.yaml nhưng quên dựng lại cụm, hoặc ghim tag ảnh tự build mà quên kind load.</strong> Sửa <code>listenAddress</code> hay thêm nút worker thứ hai trong <code>kind-cluster.yaml</code> KHÔNG tự áp vào cụm <code>kind</code> đang chạy — bạn bắt buộc phải <code>kind delete cluster</code> rồi <code>kind create cluster</code> lại. Tương tự, khi đổi ảnh app tự build từ <code>:latest</code> sang tag cố định như <code>labflow-api:0.1.0</code>, tiến trình <code>containerd</code> bên trong các container worker của <code>kind</code> vẫn không thấy bộ nhớ đệm Docker ngoài laptop cho tới khi bạn chạy <code>kind load docker-image labflow-api:0.1.0 --name labflow</code>; quên bước này là dính ngay <code>ImagePullBackOff</code>.</p></div>

<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tưởng 2 nút etcd an toàn hơn 1 nút, hoặc mở 0.0.0.0 "cho tiện thử trên điện thoại".</strong> Vì thuật toán đồng thuận Raft đòi đa số tuyệt đối (<code>floor(N/2) + 1</code>), cụm <code>etcd</code> gồm 2 nút cần đủ 2 phiếu — chết bất kỳ nút nào là cả cụm mất quyền ghi ngay, xác suất sập còn cao hơn chạy 1 nút! Cụm sẵn sàng cao luôn chọn số lẻ (3 hoặc 5). Về bảo mật, đặt <code>apiServerAddress: "0.0.0.0"</code> sẽ phơi cổng API server (cổng host ngẫu nhiên do <code>kind</code> chọn nếu không đặt <code>networking.apiServerPort</code> — xem bằng <code>docker ps</code>; <code>6443</code> chỉ là cổng bên trong container node) ra LAN, khiến mọi máy chung Wi-Fi trường hoặc quán cà phê đều chạm tới được. Nếu kết hợp với lộ chứng chỉ hay lỗi lịch sử ở API server như <code>CVE-2018-1002105</code> (12/2018 — đã được vá từ lâu, các phiên bản đang được hỗ trợ không còn dính, nhưng vẫn là bài học kinh điển về thu hẹp bề mặt tấn công), kẻ xấu chung mạng LAN có đường đi thẳng tới chiếm quyền cụm. Cổng lab cục bộ luôn khoá về <code>127.0.0.1</code>, còn production phải đặt sau mạng riêng và RBAC chặt.</p></div>

<h3>7. 💡 Gợi ý theo 3 bậc — tự làm trước rồi mới đọc dần</h3>
<p>Hãy tự sửa các tệp trong bản sao <code>starter/</code> trước. Kẹt bước nào mới đọc lần lượt từng bậc dưới đây:</p>

<div class="callout warn">
  <h4>Bậc 1 — Hướng nghĩ</h4>
  <ul>
    <li>Nhìn hai chỗ <code>0.0.0.0</code> trong <code>kind-cluster.yaml</code>: địa chỉ IP nào chỉ cho phép chính máy bạn kết nối? Và nếu 1 worker chết đột ngột, cụm cần ít nhất mấy worker để vẫn còn máy nhận Pod dựng bù?</li>
    <li>Trong <code>labflow-api.yaml</code>, Kubernetes gán <code>imagePullPolicy</code> mặc định nào cho tag <code>:latest</code>, và chuyện gì xảy ra với người dùng trong 5 phút chờ <code>tolerationSeconds=300</code> nếu trên nút chết chỉ có duy nhất 1 Pod?</li>
    <li>Trong <code>kubeconfig.yaml</code> (tệp mẫu của bài tập), trường nào ở cấp cao nhất quyết định mọi lệnh <code>kubectl</code> mặc định gửi đi đâu? Nhớ rằng sửa tệp mẫu này không đổi <code>~/.kube/config</code> thật — trên máy thật bạn dùng <code>kubectl config current-context</code> và <code>kubectl config use-context kind-labflow</code>.</li>
    <li>Trong <code>cluster-audit.yaml</code>, thay <code>N=2</code> và <code>N=3</code> vào công thức <code>quorum = floor(N/2) + 1</code>, đồng thời tính hiệu <code>|clientMinor - serverMinor|</code> so với giới hạn ±1 của chính sách lệch phiên bản (cộng thêm luật chặt hơn của lab: bản thân <code>kubectl</code> cũng phải còn được hỗ trợ).</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Bậc 2 — Vị trí cần sửa và giá trị đích</h4>
  <ul>
    <li><code>kind-cluster.yaml</code>: đặt <code>networking.apiServerAddress: "127.0.0.1"</code>, đổi toàn bộ <code>extraPortMappings[*].listenAddress</code> thành <code>"127.0.0.1"</code> và thêm một dòng <code>- role: worker</code> thứ hai dưới <code>nodes:</code>.</li>
    <li><code>labflow-api.yaml</code>: đổi <code>spec.replicas</code> từ <code>1</code> thành <code>2</code> và đổi <code>image: nginx:latest</code> thành <code>image: nginx:1.27</code>.</li>
    <li><code>kubeconfig.yaml</code>: đổi <code>current-context: prod-cluster-sg</code> thành <code>current-context: kind-labflow</code> (nhắc lại: thao tác này chỉ sửa tệp mẫu để chạy bộ kiểm toán; còn với <code>~/.kube/config</code> thật, <code>kind create cluster</code> tự chuyển sang <code>kind-labflow</code> và bạn có thể tự chuyển bằng <code>kubectl config use-context kind-labflow</code>).</li>
    <li><code>cluster-audit.yaml</code>: đổi <code>etcdMembers: 2</code> thành <code>3</code> và đổi <code>kubectlClientMinor: 34</code> thành <code>36</code> (hoặc <code>37</code>) để cả client lẫn server đều nằm trong nhánh được hỗ trợ (<code>1.35</code>–<code>1.37</code>) và lệch tối đa ±1 so với API server <code>1.37</code>.</li>
  </ul>
</div>

<div class="callout warn">
  <h4>Bậc 3 — Kiểm tra ngay sau khi sửa</h4>
  <p>Lưu bản sửa (ví dụ vào thư mục <code>chay/k8s-0-3-lab/myfix/</code>) rồi chạy <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs myfix</code>. Quan sát Kiểm tra #6 tự chuyển từ <code>còn 0 Pod sống</code> sang <code>còn 1 Pod sống</code> và <code>còn 1 worker khoẻ</code> ngay khi bạn có đủ <code>replicas: 2</code> và 2 worker.</p>
</div>

<h3>8. 📊 Rubric chấm bài (tổng 10 điểm)</h3>
<table>
  <thead>
    <tr><th>Tiêu chí</th><th>Điểm tối đa</th><th>Bằng chứng đạt trọn điểm</th></tr>
  </thead>
  <tbody>
    <tr><td>1. Sửa an toàn <code>kind-cluster.yaml</code> đa nút</td><td>2,0</td><td><code>apiServerAddress</code> và toàn bộ <code>listenAddress</code> khoá về <code>127.0.0.1</code>; tối thiểu 1 control-plane + 2 worker; Kiểm tra #1 PASS.</td></tr>
    <tr><td>2. Sửa sạch <code>labflow-api.yaml</code> &amp; dựng khung bằng <code>kubectl</code> client</td><td>2,0</td><td>Ghim tag rõ ràng (<code>nginx:1.27</code>, không <code>:latest</code>), <code>replicas &gt;= 2</code>, chuẩn <code>apps/v1</code>; Kiểm tra #2 và #6 PASS; đã chạy <code>02-gen-manifest-client.mjs</code>.</td></tr>
    <tr><td>3. Khoá an toàn <code>kubeconfig.yaml</code></td><td>1,5</td><td><code>current-context</code> trong tệp mẫu <code>kubeconfig.yaml</code> trỏ đúng <code>kind-labflow</code> trên <code>127.0.0.1</code>; Kiểm tra #3 PASS; biết kiểm/chuyển <code>~/.kube/config</code> thật bằng <code>kubectl config current-context</code> / <code>use-context</code> và giải thích được rủi ro nhầm context production.</td></tr>
    <tr><td>4. Chuẩn hoá <code>etcd</code> quorum &amp; lệch phiên bản</td><td>1,5</td><td>Trong hồ sơ thiết kế giả định <code>cluster-audit.yaml</code>, số nút <code>etcd</code> lẻ &gt;= 3 (chịu mất &gt;= 1 nút), <code>kubectl</code> lệch tối đa ±1 minor so với API server đang hỗ trợ, <strong>và bản thân <code>kubectl</code> cũng phải còn được hỗ trợ (<code>1.35</code>–<code>1.37</code>, luật chặt hơn của lab)</strong>; Kiểm tra #4 và #5 PASS.</td></tr>
    <tr><td>5. Kiểm chứng thực tế trên cụm <code>kind</code> cục bộ</td><td>1,5</td><td>Ảnh chụp hoặc nhật ký terminal trên máy bạn chạy từ <code>myfix/</code> chứng minh đủ 3 nút <code>Ready</code>, đã đối chiếu <code>kubectl version</code>, 2 Pod <code>1/1 Running</code> (đã kiểm cột <code>NODE</code>) và cổng khoá <code>127.0.0.1</code> trong <code>docker ps</code>.</td></tr>
    <tr><td>6. Mốc dự án 0 + bài đánh giá VPS vs Kubernetes</td><td>1,5</td><td>Khởi tạo kho mã dự án cuối khoá với bản thiết kế YAML đạt kiểm tra <code>03-milestone0-blueprint.mjs</code> và 1 trang nhận định trung thực "Dự án này có thật sự cần K8s không?".</td></tr>
  </tbody>
</table>

<h3>9. 🛠 Mốc dự án 0 — Khởi tạo kho mã dự án xuyên suốt khoá</h3>
<p>Mốc này áp dụng toàn bộ Mục 0 vào chính đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Bài 0.8</a>. Từ Chương 1 tới Chương 11, mỗi mốc sẽ ghép thêm một tầng vận hành vào chung kho mã này để cuối khoá bạn có một dự án hoàn chỉnh mang thẳng vào buổi phỏng vấn OJT hoặc đi làm.</p>

<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Web Frontend (Không trạng thái → Deployment)</div><div class="lz-nsub">Giao diện Next.js hoặc SPA phục vụ người dùng; dễ nhân lên 2+ bản sao; mở ra ngoài qua Ingress/Gateway ở Chương 3.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">API cốt lõi (Không trạng thái → Deployment)</div><div class="lz-nsub">REST API Node.js/Express (hoặc Spring Boot); sẽ gắn probe, requests/limits, HPA và PDB ở Chương 6.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Worker nền / Tác vụ định kỳ (Deployment hoặc CronJob)</div><div class="lz-nsub">Worker chạy thường trực nhận hàng đợi (Deployment) hoặc tác vụ hẹn giờ chạy xong rồi thoát (CronJob, khai báo bằng <code>schedule</code> chứ không có <code>replicas</code>).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cơ sở dữ liệu PostgreSQL (Có trạng thái → StatefulSet hoặc Managed DB)</div><div class="lz-nsub">Cần ổ đĩa bền dữ liệu (PVC) và kế hoạch sao lưu kỹ ở Chương 5 — tuyệt đối không coi CSDL như Pod không trạng thái xoá đi dựng lại bừa bãi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Redis Cache / Hàng đợi (Tái tạo được hoặc lưu bền)</div><div class="lz-nsub">Tăng tốc đọc và điều phối tác vụ nền; tách khỏi container app và nối qua DNS nội bộ của cụm ở Chương 3.</div></div></div>
</div>

<h4>Mốc 0 nghĩa là gì với từng đề tài gợi ý ở Bài 0.8</h4>
<table>
  <thead>
    <tr><th>Đề tài bạn chọn</th><th>Các dịch vụ khai báo trong bản thiết kế Mốc 0</th><th>Đánh giá trung thực ngoài đời (hiện tại)</th></tr>
  </thead>
  <tbody>
    <tr><td><strong>1. LabFlow (đề tài mặc định xuyên khoá)</strong></td><td><code>labflow-web</code>, <code>labflow-api</code>, <code>labflow-worker</code> (thông báo + thu IoT), <code>labflow-postgres</code>, <code>labflow-redis</code></td><td>Quy mô một trường đại học thì 1 VPS + Compose vẫn đủ; dùng <code>kind</code> để luyện trọn kỹ năng vận hành K8s không tốn phí.</td></tr>
    <tr><td><strong>2. Đặt lịch phòng khám / sân thể thao</strong></td><td><code>booking-web</code>, <code>booking-api</code>, <code>reminder-cron</code>, <code>booking-postgres</code>, <code>booking-redis</code></td><td>1 VPS + Compose cho tới khi mở chuỗi nhiều chi nhánh và cần nhiều đội phát hành liên tục không gián đoạn.</td></tr>
    <tr><td><strong>3. ShopFlow Mini E-Commerce</strong></td><td><code>shop-web</code>, <code>shop-api</code>, <code>order-worker</code>, <code>shop-postgres</code>, <code>shop-redis</code></td><td>Khởi đầu bằng 1 VPS + Compose; lên K8s khi có đợt flash-sale cần tự co giãn và tách nhiều nhóm dịch vụ.</td></tr>
    <tr><td><strong>4. Nền tảng học trực tuyến mini (LMS)</strong></td><td><code>lms-web</code>, <code>lms-api</code>, <code>grader-worker</code>, <code>lms-postgres</code>, <code>lms-redis</code> (+ lưu tệp)</td><td>1 VPS + Compose + R2/S3 cho quy mô nhỏ; K8s mạnh khi cần tách và co giãn riêng cụm worker chấm bài.</td></tr>
    <tr><td><strong>5. Thu thập &amp; cảnh báo dữ liệu IoT</strong></td><td><code>iot-dashboard</code>, <code>ingest-api</code>, <code>alert-worker</code>, <code>iot-postgres</code>, <code>iot-redis</code></td><td>1 VPS + Compose ở giai đoạn thử nghiệm; K8s hợp khi hàng trăm cảm biến đòi cụm thu dữ liệu chịu lỗi nhiều máy.</td></tr>
    <tr><td><strong>6. Ô tự chọn đề tài riêng (vd SWP391)</strong></td><td>Tách app của bạn thành tối thiểu: 1 API, 1 Web hoặc Worker, 1 CSDL có trạng thái, 1 Cache/Hàng đợi</td><td>Tự đánh giá theo 4 cửa quyết định ở Bài 0.9 thay vì ép đồ án SWP391 lên Kubernetes chỉ cho đẹp báo cáo.</td></tr>
  </tbody>
</table>

<h4>Ví dụ mẫu tối thiểu — đề tài tham chiếu tách riêng “Đặt sân cầu lông (ShuttleBook)”</h4>
<p>Cố ý dùng một đề tài ngoài danh sách 5 gợi ý để bạn thấy cách làm mà không chép lời giải có sẵn: dưới đây là tệp bản thiết kế mẫu <code>chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml</code> và trình kiểm tra chạy thật <code>03-milestone0-blueprint.mjs</code>. Hãy sao chép cấu trúc này vào <code>docs/milestone-0-blueprint.yaml</code> trong kho mã của bạn rồi điền cho đề tài bạn đã chọn:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml
# Ví dụ mẫu cho Mốc dự án 0 — Đề tài tham chiếu tách riêng: "Đặt sân cầu lông (ShuttleBook)"
project:
  name: shuttlebook
  summary: Đặt sân cầu lông theo khung giờ, nhắc lịch trước 1 giờ, không trùng sân
  kindClusterName: shuttlebook
services:
  - name: shuttle-web
    role: frontend
    stack: Next.js
    stateful: false
    plannedK8sKind: Deployment
    initialReplicas: 2
  - name: shuttle-api
    role: api
    stack: Node.js + Express + Prisma
    stateful: false
    plannedK8sKind: Deployment
    initialReplicas: 2
  - name: shuttle-reminder
    role: worker
    stack: Node.js scheduled job (chạy xong rồi thoát)
    stateful: false
    plannedK8sKind: CronJob
    schedule: "*/15 * * * *"
  - name: shuttle-postgres
    role: database
    stack: PostgreSQL 17
    stateful: true
    plannedK8sKind: StatefulSet (chương 5) hoặc Managed PostgreSQL
  - name: shuttle-redis
    role: cache
    stack: Redis 7
    stateful: false
    plannedK8sKind: Deployment (dữ liệu cache tái tạo được)
vpsVsK8sDecision:
  realProductionRecommendation: 1 VPS + Docker Compose (tới khi vượt 1 máy hoặc nhiều đội cùng deploy)
  whyRunOnKindNow: Luyện vòng điều hoà, rollout, Service/Ingress, Probe, Helm, GitOps, RBAC trên laptop không tốn phí cloud</code></pre>

<pre><code class="language-javascript">// chay/k8s-0-3-lab/03-milestone0-blueprint.mjs
// Kiểm tra bản thiết kế dịch vụ Mốc dự án 0 đọc từ tệp YAML
import fs from 'node:fs';
import yaml from 'js-yaml';

const filePath = process.argv[2] || 'chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml';
const doc = yaml.load(fs.readFileSync(filePath, 'utf8'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra bản thiết kế Mốc dự án 0 (đọc YAML bằng js-yaml)');
console.log(&#96;Đề tài: &#36;{doc.project?.name} — &#36;{doc.project?.summary}&#96;);
console.log(&#96;Tên cụm kind dự kiến: &#36;{doc.project?.kindClusterName}&#96;);
console.log('');

const services = doc.services || [];
const roles = new Set(services.map((s) =&gt; s.role));
const hasApi = roles.has('api');
const hasWebOrWorker = roles.has('frontend') || roles.has('worker');
const hasDb = roles.has('database');
const hasCacheOrQueue = roles.has('cache') || roles.has('queue');
const hasDecision = Boolean(doc.vpsVsK8sDecision?.realProductionRecommendation);

console.log('Danh sách dịch vụ:');
for (const s of services) {
  console.log(&#96;  - &#36;{s.name.padEnd(18)} | vai trò=&#36;{s.role.padEnd(8)} | stateful=&#36;{String(s.stateful).padEnd(5)} | hướng K8s=&#36;{s.plannedK8sKind}&#96;);
}
console.log('');
console.log(&#96;[&#36;{hasApi ? 'PASS' : 'FAIL'}] Có ít nhất 1 dịch vụ API&#96;);
console.log(&#96;[&#36;{hasWebOrWorker ? 'PASS' : 'FAIL'}] Có giao diện Web hoặc Worker chạy nền&#96;);
console.log(&#96;[&#36;{hasDb ? 'PASS' : 'FAIL'}] Có cơ sở dữ liệu có trạng thái (database)&#96;);
console.log(&#96;[&#36;{hasCacheOrQueue ? 'PASS' : 'FAIL'}] Có cache hoặc hàng đợi (cache/queue)&#96;);
console.log(&#96;[&#36;{hasDecision ? 'PASS' : 'FAIL'}] Có mục đánh giá trung thực VPS + Compose vs Kubernetes&#96;);

const allOk = hasApi &amp;&amp; hasWebOrWorker &amp;&amp; hasDb &amp;&amp; hasCacheOrQueue &amp;&amp; hasDecision;
console.log('');
console.log(&#96;KẾT QUẢ BẢN THIẾT KẾ MỐC 0: &#36;{allOk ? 'ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1' : 'CHƯA ĐỦ THÀNH PHẦN'}&#96;);</code></pre>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — kiểm tra bản thiết kế Mốc dự án 0 (đọc YAML bằng js-yaml)
Đề tài: shuttlebook — Đặt sân cầu lông theo khung giờ, nhắc lịch trước 1 giờ, không trùng sân
Tên cụm kind dự kiến: shuttlebook

Danh sách dịch vụ:
  - shuttle-web        | vai trò=frontend | stateful=false | hướng K8s=Deployment
  - shuttle-api        | vai trò=api      | stateful=false | hướng K8s=Deployment
  - shuttle-reminder   | vai trò=worker   | stateful=false | hướng K8s=CronJob
  - shuttle-postgres   | vai trò=database | stateful=true  | hướng K8s=StatefulSet (chương 5) hoặc Managed PostgreSQL
  - shuttle-redis      | vai trò=cache    | stateful=false | hướng K8s=Deployment (dữ liệu cache tái tạo được)

[PASS] Có ít nhất 1 dịch vụ API
[PASS] Có giao diện Web hoặc Worker chạy nền
[PASS] Có cơ sở dữ liệu có trạng thái (database)
[PASS] Có cache hoặc hàng đợi (cache/queue)
[PASS] Có mục đánh giá trung thực VPS + Compose vs Kubernetes

KẾT QUẢ BẢN THIẾT KẾ MỐC 0: ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</div>

<div class="note-ct"><p><strong>Đối chiếu với <code>cuongthai.com</code> (1 VPS + Docker Compose):</strong> Hiện nay <code>cuongthai.com</code> chạy Cloudflare → Nginx → Docker Compose (Next.js, Express/TypeScript, PostgreSQL qua Prisma, Redis) trên MỘT VPS 6 GB RAM, build ảnh Docker ở máy nhà 12 nhân / 31 GB và lưu ảnh/video trên Cloudflare R2. Cả 5 mảnh trong sơ đồ Mốc 0 trên đều đã có mặt trên <code>cuongthai.com</code> — nhưng đưa một web do một người vận hành trên 1 VPS sang Kubernetes sẽ gánh thêm chi phí Control Plane, lịch nâng cấp hằng năm và rủi ro mạng CNI/<code>etcd</code> mà không giải được đúng các sự cố thực tế của nó (như nhầm Dockerfile Alpine/Prisma ngày 18/08/2026 hay dev dùng nhầm khoá R2 production ngày 10/10/2026). Bạn làm dự án xuyên suốt này trên cụm <code>kind</code> để làm chủ công cụ vận hành cụm nhiều máy ở công ty, đồng thời giữ đủ bản lĩnh kỹ thuật để kết luận “một VPS + Compose là đủ” khi quy mô chưa cần tới Kubernetes.</p></div>

<h4>Khung thư mục kho mã gợi ý &amp; đầu ra nộp Mốc 0</h4>
<pre><code class="language-text">my-k8s-capstone/
  README.md                         # Đề tài đã chọn, lệnh dựng cụm, bảng tiến độ mốc
  infra/kind/cluster.yaml           # Cấu hình kind 3 nút đã sửa (khoá 127.0.0.1)
  k8s/base/smoke-deployment.yaml    # Deployment 2 bản sao ghim tag đã kiểm chứng
  docs/milestone-0-blueprint.yaml   # Danh sách dịch vụ đạt kiểm tra 03-milestone0-blueprint.mjs
  docs/do-we-need-k8s.md            # 1 trang đánh giá trung thực so với 1 VPS + Docker Compose</code></pre>

<div class="callout ok"><p><strong>🎯 Đạt Mốc 0 khi:</strong> (1) <code>01-preflight-audit.mjs</code> báo <code>6/6 PASS</code> trên các tệp bạn đã sửa; (2) <code>03-milestone0-blueprint.mjs</code> báo <code>ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</code> trên tệp YAML của chính đề tài bạn chọn; (3) cụm <code>kind</code> 3 nút chạy thật trên máy với 3 nút <code>Ready</code> và 2 Pod <code>Running</code> (hoặc nếu tạm chưa có Docker, bạn lưu đầy đủ nhật ký 3 chương trình mô phỏng); (4) đã commit và gắn tag <code>milestone-0</code> trên kho Git dự án cuối khoá.</p></div>

<h3>10. 🚀 Thử thách thêm (cho người làm nhanh)</h3>
<ol>
  <li><strong>Thêm luật chống trùng cổng vào <code>01-preflight-audit.mjs</code>:</strong> mở rộng Kiểm tra #1 để báo lỗi nếu hai mục trong <code>extraPortMappings</code> khai báo trùng cùng một <code>hostPort</code> hoặc dùng cổng đặc quyền dưới 1024.</li>
  <li><strong>Mô phỏng lỗi đổi nhãn Reddit Pi-Day (14/03/2023) ngay trong bộ kiểm toán:</strong> thêm Kiểm tra #7 kiểm tra một bộ chọn nhãn (selector) mẫu của CNI và báo <code>FAIL</code> nếu cấu hình trên cụm <code>1.24+</code> vẫn dùng nhãn cũ <code>node-role.kubernetes.io/master</code> thay vì <code>node-role.kubernetes.io/control-plane</code>.</li>
  <li><strong>Diễn tập thật 300 giây mất Worker Node trên cụm <code>kind</code>:</strong> trước hết kiểm tra cột <code>NODE</code> của lệnh <code>kubectl get pods -l app=labflow-api -o wide</code> (vì <code>replicas: 2</code> chưa chắc đã trải đều lên 2 nút worker). Hãy tắt đúng container worker đang giữ Pod — ví dụ <code>docker stop labflow-worker2</code> (lưu ý: nếu cả 2 Pod cùng nằm trên một worker thì phải tắt đúng worker đó mới thấy mất dịch vụ, còn tắt worker trống sẽ không thấy đuổi Pod). Mở <code>kubectl get nodes -w</code> và <code>kubectl get pods -o wide -w</code> (hoặc <code>k9s --readonly</code>): sau vài chục giây nút chuyển sang <code>NotReady</code>; sau khoảng 5 phút (<code>tolerationSeconds=300</code>), <strong>Pod cũ trên nút chết chuyển sang <code>Terminating</code> và vẫn nằm đó trong danh sách</strong> tới khi nút trở lại (vì <code>kubelet</code> đã tắt không xác nhận xoá được với API server), trong khi ReplicaSet tạo <strong>Pod thay thế xuất hiện song song</strong> trên nút worker còn sống. Cuối cùng chạy <code>docker start labflow-worker2</code> và quan sát Pod <code>Terminating</code> cũ biến mất ngay khi <code>kubelet</code> nối lại.</li>
</ol>

<h3>11. 🏢 Ở công ty làm thế nào &amp; 🎯 Phỏng vấn viên sẽ hỏi</h3>
<p>Trong đội kỹ thuật ngoài công ty, mọi chốt kiểm bạn vừa chạy trong <code>01-preflight-audit.mjs</code> đều được tự động hoá ngay trong đường ống CI của Pull Request trước khi manifest chạm tới GitOps hay cụm: linter chặn tag <code>:latest</code>, chính sách kiểm soát nhận (admission policy) chặn phơi cổng nguy hiểm, đội hạ tầng luôn chạy Control Plane số nút lẻ (hoặc thuê EKS/GKE/AKS để hãng cloud gánh vận hành <code>etcd</code>), và tách riêng quyền chỉ đọc với quyền ghi trên <code>kubeconfig</code> để chặn tai nạn gõ nhầm lên production.</p>
<ul>
  <li><strong>Câu hỏi Intern / Fresher:</strong> <em>“Vì sao bộ kiểm toán chặn <code>image: nginx:latest</code> trên cụm <code>kind</code> cục bộ?”</em> — <strong>Trả lời mẫu:</strong> Khi dùng tag <code>:latest</code> hoặc bỏ trống tag, Kubernetes mặc định đặt <code>imagePullPolicy</code> thành <code>Always</code>, nghĩa là <code>kubelet</code> phải hỏi registry mỗi lần khởi động container (vẫn dùng lại được các lớp đã cache cục bộ nếu digest trên registry khớp). Vì <code>nginx:latest</code> có sẵn trên Docker Hub nên nếu máy có mạng sẽ <strong>không</strong> văng <code>ImagePullBackOff</code> — vấn đề thật sự của <code>nginx:latest</code> là bản chạy không tái lập được (các nút hoặc lần khởi động lại sau có thể kéo bản khác). Lỗi <code>ImagePullBackOff</code> chỉ xảy ra khi không kéo được từ registry, điển hình là ảnh tự build chỉ nạp bằng <code>kind load docker-image</code> (hoặc khi mất mạng). <em>Hỏi đào sâu:</em> Nếu ghim tag <code>:1.27</code> thì sao? Chính sách mặc định thành <code>IfNotPresent</code>. <em>Lỗi hay gặp:</em> Trả lời “Docker không hỗ trợ <code>:latest</code>” hoặc tưởng <code>nginx:latest</code> lúc nào cũng văng <code>ImagePullBackOff</code>.</li>
  <li><strong>Câu hỏi Junior / Mid:</strong> <em>“Vì sao cụm <code>etcd</code> 2 nút lại kém an toàn hơn cụm 1 nút?”</em> — <strong>Trả lời mẫu:</strong> Quorum của Raft là <code>floor(N/2) + 1</code>. Với <code>N=2</code>, quorum vẫn bằng 2 nên khả năng chịu lỗi là <code>2 - 2 = 0</code>: hỏng bất kỳ máy nào trong 2 máy là mất quyền ghi toàn cụm, trong khi xác suất có 1 máy hỏng lại tăng gấp đôi. Dùng 3 nút cho quorum = 2 và chịu mất được 1 nút. <em>Lỗi hay gặp:</em> Tưởng 2 nút tự động dự phòng cho nhau như hai máy chủ web chạy song song.</li>
  <li><strong>Câu hỏi Senior / Platform:</strong> <em>“Một Worker Node mất điện đột ngột. Vì sao dịch vụ chỉ chạy 1 bản sao vẫn gián đoạn dù Kubernetes có khả năng tự phục hồi?”</em> — <strong>Trả lời mẫu:</strong> Tự phục hồi không tức thì. Node controller mất vài chục giây để đánh dấu nút <code>NotReady</code>, sau đó Kubernetes còn giữ mặc định toleration <code>node.kubernetes.io/not-ready</code> và <code>unreachable</code> với <code>tolerationSeconds=300</code> (5 phút) rồi mới đuổi Pod (Pod cũ chuyển <code>Terminating</code> còn ReplicaSet tạo Pod mới song song). Chạy 1 bản sao nghĩa là mất dịch vụ trọn cửa sổ đó; chạy từ 2 bản sao trở lên trải trên nhiều worker (kiểm cột <code>NODE</code> hoặc đặt ràng buộc trải nút trên production) mới giữ được dịch vụ sống liên tục.</li>
</ul>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Đối chiếu phần bạn tự sửa với 4 tệp đã chuẩn hoá trong <code>chay/k8s-0-3-lab/solution/</code> và đầu ra <code>6/6 PASS</code> chạy thật dưới đây:</p>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/kind-cluster.yaml
# Bản ĐÃ SỬA: khoá 127.0.0.1 và đủ 1 control-plane + 2 worker
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
networking:
  apiServerAddress: "127.0.0.1"
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        listenAddress: "127.0.0.1"
        protocol: TCP
      - containerPort: 30080
        hostPort: 18080
        listenAddress: "127.0.0.1"
        protocol: TCP
  - role: worker
  - role: worker</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/labflow-api.yaml
# Bản ĐÃ SỬA: ghim tag ảnh cụ thể và tăng lên 2 bản sao (kiểm cột NODE khi chạy thật)
apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  labels:
    app: labflow-api
    env: local
spec:
  replicas: 2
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
            - containerPort: 80</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/kubeconfig.yaml
# Bản ĐÃ SỬA (tệp mẫu bài tập, không thay đổi ~/.kube/config thật) — trỏ current-context về kind-labflow
apiVersion: v1
kind: Config
current-context: kind-labflow
clusters:
  - name: kind-labflow
    cluster:
      server: https://127.0.0.1:6443 # cổng mẫu; kind thật chọn cổng host ngẫu nhiên nếu không đặt networking.apiServerPort
  - name: prod-cluster-sg
    cluster:
      server: https://prod-api.example.internal:6443
contexts:
  - name: kind-labflow
    context:
      cluster: kind-labflow
      user: kind-labflow
      namespace: labflow-dev
  - name: prod-cluster-sg
    context:
      cluster: prod-cluster-sg
      user: prod-admin
      namespace: production
users:
  - name: kind-labflow
    user: {}
  - name: prod-admin
    user: {}</code></pre>

<pre><code class="language-yaml"># chay/k8s-0-3-lab/solution/cluster-audit.yaml
# Bản ĐÃ SỬA (hồ sơ thiết kế cụm HA): etcd 3 thành viên (quorum 2, chịu mất 1 nút) và kubectl 1.36 lệch ±1 so với 1.37
auditProfile: labflow-milestone-0
controlPlane:
  apiServerMinor: 37
  etcdMembers: 3
workstation:
  kubectlClientMinor: 36
clusterDefaults:
  notReadyTolerationSeconds: 300</code></pre>

<p>Kết quả chạy thật lệnh <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs solution</code> trên máy soạn (macOS arm64, Node v26.8.1):</p>

<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/architecture/ &amp; kubernetes.io/releases/version-skew-policy/
Hồ sơ kiểm toán: solution/
Tệp YAML đã đọc (js-yaml):
  - kind-cluster.yaml   -&gt; Cluster/labflow
  - labflow-api.yaml    -&gt; Deployment/labflow-api (apps/v1)
  - kubeconfig.yaml     -&gt; Config/current-context=kind-labflow
  - cluster-audit.yaml  -&gt; profile/labflow-milestone-0

[PASS] #1 Cấu hình kind (an toàn mạng + đa nút)
       apiServerAddress=127.0.0.1, cổng mở ngoài 127.0.0.1=0, control-plane=1, worker=2 (cần &gt;=1 CP, &gt;=2 worker)
[PASS] #2 Manifest Deployment (ghim tag ảnh + chịu mất 1 nút)
       image=nginx:1.27 (ghim tag=true), replicas=2 (cần &gt;=2)
[PASS] #3 Khoá kubeconfig (chặn gõ nhầm lên production)
       current-context=kind-labflow, server=https://127.0.0.1:6443 (cần kind-* trên 127.0.0.1)
[PASS] #4 etcd Raft quorum (chịu mất ít nhất 1 nút Control Plane)
       N=3, quorum=floor(3/2)+1=2, chịu mất tối đa=1 nút (số chẵn 2 chỉ chịu 0 nút)
[PASS] #5 Chính sách lệch phiên bản kubectl ±1 minor &amp; vòng đời hỗ trợ
       kubectl=1.36 (hỗ trợ=true), kube-apiserver=1.37 (hỗ trợ=true), lệch=1 (giới hạn ±1)
[PASS] #6 Diễn tập mất 1 Worker Node trong cửa sổ tolerationSeconds
       Mất labflow-worker-1 (đang giữ 1 Pod): còn 1 Pod sống trong 300s chờ đuổi Pod; còn 1 worker khoẻ để ReplicaSet dựng bù

TỔNG KẾT KIỂM TOÁN (solution): 6/6 PASS
Phạm vi mô phỏng: giả định chia Pod xoay vòng (scheduler thật không bảo đảm 2 bản sao nằm ở 2 worker nếu không có ràng buộc bắt buộc); bỏ qua mạng CNI thật, TLS, phân vùng mạng và thời gian phát hiện NotReady (vài chục giây tuỳ cấu hình).</div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok">
  <ol>
    <li>Sao chép thư mục <code>chay/k8s-0-3-lab/starter/</code> sang <code>chay/k8s-0-3-lab/myfix/</code> và chạy <code>node chay/k8s-0-3-lab/01-preflight-audit.mjs myfix</code> để xác nhận mốc ban đầu <code>0/6 PASS</code>.</li>
    <li>Tự sửa lần lượt 4 tệp YAML trong <code>myfix/</code>, chạy lại bộ kiểm toán sau mỗi bước cho tới khi in ra <code>TỔNG KẾT KIỂM TOÁN (myfix): 6/6 PASS</code>.</li>
    <li>Chạy <code>node chay/k8s-0-3-lab/02-gen-manifest-client.mjs</code> để kiểm tra phiên bản <code>kubectl</code> client trên chính máy bạn và xem manifest <code>apps/v1</code> chuẩn được sinh tự động.</li>
    <li>Sao chép <code>chay/k8s-0-3-lab/milestone-0-shuttlebook.yaml</code> thành <code>chay/k8s-0-3-lab/milestone-0-mine.yaml</code>, điền danh sách dịch vụ cùng nhận định VPS vs K8s cho đề tài bạn đã chọn, rồi chạy <code>node chay/k8s-0-3-lab/03-milestone0-blueprint.mjs chay/k8s-0-3-lab/milestone-0-mine.yaml</code>.</li>
    <li>Dựng lại cụm <code>kind</code> 3 nút trên máy từ cấu hình đã sửa, xác nhận đủ 3 nút <code>Ready</code> và 2 Pod <code>Running</code>, gắn tag <code>milestone-0</code> trên kho Git rồi chuyển sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-4-quiz">Bài 0.4 — Kiểm tra Chương 0</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Chương 1 — Pod</a>.</li>
  </ol>
  <p><strong>Đạt khi:</strong> <code>01-preflight-audit.mjs myfix</code> in <code>6/6 PASS</code>, <code>03-milestone0-blueprint.mjs</code> in <code>ĐẠT CHUẨN ĐỂ BẮT ĐẦU CHƯƠNG 1</code> cho đúng đề tài của bạn, và cụm <code>kind</code> 3 nút cục bộ (hoặc nhật ký 3 chương trình mô phỏng) khớp đủ tiêu chí rubric ở Mục 8.</p>
</div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Pre-flight audit (kiểm toán tiền bay)</span><span class="v">Bước kiểm tra tự động cấu hình cụm, manifest, kubeconfig và tương thích phiên bản trước khi áp thay đổi lên cụm thật.</span></div>
  <div class="kv"><span class="k">Version skew policy (chính sách lệch phiên bản)</span><span class="v">Quy tắc chính thức cho phép kubectl lệch tối đa ±1 bản minor so với kube-apiserver.</span></div>
  <div class="kv"><span class="k">etcd quorum (túc số đồng thuận etcd)</span><span class="v">Mức đa số tuyệt đối floor(N/2) + 1 mà Raft cần để ghi trạng thái cụm; số nút lẻ (3, 5) cho độ chịu lỗi tối ưu.</span></div>
  <div class="kv"><span class="k">tolerationSeconds=300 (cửa sổ chờ 300 giây)</span><span class="v">Khoảng 5 phút mặc định Kubernetes chờ sau khi nút chuyển NotReady/Unreachable rồi mới đuổi Pod để dựng bù.</span></div>
  <div class="kv"><span class="k">current-context (ngữ cảnh đang chọn)</span><span class="v">Bộ ba cụm + người dùng + namespace mặc định trong kubeconfig nhận mọi lệnh kubectl nếu không truyền cờ ghi đè.</span></div>
  <div class="kv"><span class="k">Pinned image tag (tag ảnh được ghim)</span><span class="v">Tag phiên bản cụ thể (vd nginx:1.27) tránh bẫy imagePullPolicy: Always của :latest và giữ triển khai tái lập được.</span></div>
  <div class="kv"><span class="k">Stateless vs. Stateful (không trạng thái vs có trạng thái)</span><span class="v">Cách phân loại tách Web/API dễ thay thế (Deployment) khỏi cơ sở dữ liệu cần ổ đĩa bền (StatefulSet / dịch vụ quản lý).</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
  <li>Kiểm toán cấu hình trước khi <code>kubectl apply</code> chặn từ sớm những lỗi đắt giá nhất của Chương 0: phơi Control Plane ra LAN, tag <code>:latest</code> không ghim phiên bản, gõ nhầm context production, chạy 2 nút <code>etcd</code> không chịu lỗi và lệch phiên bản vượt ±1 minor.</li>
  <li>Mọi cụm <code>kind</code> cục bộ phải khoá <code>apiServerAddress</code> và <code>extraPortMappings</code> về <code>127.0.0.1</code>, đồng thời có tối thiểu 1 control-plane + 2 worker để diễn tập phân bổ và mất nút.</li>
  <li>Dù Kubernetes có cơ chế tự phục hồi, khi 1 worker chết các Pod trên đó vẫn bị giữ trong cửa sổ mặc định <code>tolerationSeconds=300</code> (5 phút) — phải có từ 2 bản sao trở lên trải trên nhiều worker mới giữ ứng dụng không sập.</li>
  <li>Kết hợp <code>kubectl create ... --dry-run=client -o yaml</code> với kiểm tra cú pháp YAML giúp loại bỏ lỗi thụt lề ngay trên máy trước khi chạm cụm.</li>
  <li>Mốc dự án 0 chốt xong bộ khung kho mã dự án xuyên suốt, tách rạch ròi dịch vụ không trạng thái với CSDL có trạng thái, và giữ lập trường kỹ thuật trung thực về lúc nào 1 VPS + Docker Compose (như <code>cuongthai.com</code>) vẫn hợp lý hơn Kubernetes.</li>
  <li>Bạn đã sẵn sàng chốt kiến thức Chương 0 ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-4-quiz">Bài 0.4 — Kiểm tra Chương 0</a> và bước sang xây Pod thật ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Bài 1.1 — Pod</a> (xem toàn bộ lộ trình tại <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>).</li>
</ul>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Kiến trúc cụm Kubernetes (tài liệu chính thức)</span><span class="lc-sub">Sơ đồ và vai trò chuẩn của Control Plane, etcd, scheduler, controller manager, kubelet và kube-proxy.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Chính sách lệch phiên bản Kubernetes (Version Skew Policy)</span><span class="lc-sub">Quy định chính thức về khoảng chênh phiên bản minor giữa kube-apiserver, kubelet, controller và kubectl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓️</span>
  <span class="lc-body"><span class="lc-title">Lịch phát hành &amp; ngày hết hỗ trợ Kubernetes</span><span class="lc-sub">Bảng trực tiếp 3 nhánh minor đang được vá và ngày EOL để đối chiếu phiên bản cụm và CLI của bạn.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Tài liệu chính thức kind (Kubernetes IN Docker)</span><span class="lc-sub">Hướng dẫn cấu hình cụm nhiều nút, extraPortMappings và nạp ảnh cục bộ bằng kind load docker-image.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/kubectl/" target="_blank" rel="noopener">
  <span class="lc-ico">⌨️</span>
  <span class="lc-body"><span class="lc-title">Tài liệu tra cứu chính thức kubectl</span><span class="lc-sub">Tra cứu quản lý context, sinh manifest bằng --dry-run=client và các lệnh kiểm tra cụm hằng ngày.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục sự cố thực tế có nguồn (bao gồm vụ Reddit Pi-Day khi nâng cấp cụm) giúp rút bài học vận hành.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.4 — Chapter 0 quiz|||0.4 — Kiểm tra Chương 0",
      slug: "k8s-0-4-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu hỏi tình huống tổng hợp Chương 0: vòng điều hoà trạng thái mong muốn, sự cố thật và khi nào không cần Kubernetes, cụm kind cục bộ, kiến trúc Control Plane/Worker Node/etcd và kiểm toán cấu hình.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.4 · Chapter 0 Quiz</span>
<h2>Check what stuck from Chapter 0 before you touch real Pods</h2>
<p class="lead">Eight scenario-based questions covering all of Chapter 0 — from desired state and real production outages to local <code>kind</code> clusters, Control Plane and Worker Node architecture, and pre-flight configuration audits. You have 12 minutes; aim for at least 7/8 before moving on to <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Lesson 1.1 — Pods</a>.</p>

<div class="callout ok">
<p><strong>How to take this quiz:</strong> Answer from memory first without re-reading the notes. The two instincts that matter most in OJT work and backend interviews are knowing <strong>when NOT to use Kubernetes</strong> (for example, why a single 6 GB VPS running Docker Compose like <code>cuongthai.com</code> stays simpler and safer) and tracing <strong>what really happens during a failure</strong> (<code>kubectl apply</code> returning asynchronously, <code>etcd</code> Raft quorum, and the 5-minute <code>tolerationSeconds=300</code> window when a worker dies). To revisit the Compose-vs-Kubernetes decision, see <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy to VPS 14.3</a>.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can explain Kubernetes using the desired-state and reconciliation-loop model, and state clearly why Kubernetes complements Docker (running OCI images) rather than replacing it.</li>
<li>I can recall the real lessons from Reddit Pi-Day (14/03/2023), Datadog (08/03/2023), and Ingress NGINX retirement (03/2026), and argue honestly why a student capstone or single VPS usually does not need Kubernetes.</li>
<li>I can create a 3-node <code>kind</code> cluster bound to <code>127.0.0.1</code>, load a locally built pinned-tag image with <code>kind load docker-image</code>, and inspect clusters safely with <code>k9s --readonly</code> and checked <code>kubeconfig</code> contexts.</li>
<li>I can trace the 6-step path of <code>kubectl apply</code> through <code>kube-apiserver</code> (the sole component touching <code>etcd</code>), controllers, <code>kube-scheduler</code>, and <code>kubelet</code> + <code>containerd</code>.</li>
<li>I can compute Raft quorum <code>floor(N/2)+1</code> for <code>etcd</code> (why 3 or 5 nodes, never 2 or 4), and distinguish a temporary Control Plane outage from a dead Worker Node waiting out <code>tolerationSeconds=300</code>.</li>
<li>I can spot pre-flight audit risks before touching a cluster: <code>:latest</code> tags, <code>0.0.0.0</code> bindings, <code>kubectl</code> version skew beyond ±1 minor release, and unencrypted <code>Secret</code> objects stored in <code>etcd</code> by default.</li>
</ul>

<h3>Chapter 0 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 0.8</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Start here (1/2)</a></span><span class="lz-d">Desired state, reconciliation loop, Borg to Kubernetes (2014) and CNCF (2015), plus the LabFlow capstone track.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 0.9</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Start here (2/2)</a></span><span class="lz-d">Real outages (Reddit Pi-Day, Datadog, Ingress NGINX retirement), operational tax, and when a single VPS + Compose wins.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 0.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Local cluster with kind</a></span><span class="lz-d">1 control-plane + 2 worker nodes on Docker, <code>kind load</code> + pinned tags, <code>k9s</code>, and <code>kubeconfig</code> context safety.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 0.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Cluster architecture</a></span><span class="lz-d">Star rule (<code>kube-apiserver</code> ↔ <code>etcd</code>), async <code>kubectl apply</code>, <code>kubelet</code> over CRI, Raft quorum, and failure timelines.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 0.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Lab 0 &amp; Milestone 0</a></span><span class="lz-d">Pre-flight configuration check catching 5 real config bugs plus Stateless vs Stateful blueprint for your course project.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — the three mistakes learners miss most often in Chapter 0.</strong> First, assuming a dead Worker Node gets replacement Pods in one second: default tolerations keep Pods bound to a <code>NotReady</code>/<code>Unreachable</code> node for <code>tolerationSeconds=300</code> (5 minutes) before eviction and replacement. Running 2 or more replicas across separate workers prevents a total outage, though a fraction of requests can still fail or time out before the node is detected as failed and removed from the <code>EndpointSlice</code>. Second, confusing <code>kubectl apply</code> returning <code>created</code> with "the container is already running", or thinking 2 <code>etcd</code> nodes provide high availability — 2-node Raft needs quorum 2/2 and tolerates zero failures. Third, loading a local <code>:latest</code> image into <code>kind</code> without remembering that Kubernetes defaults <code>imagePullPolicy</code> to <code>Always</code> for <code>:latest</code>, triggering <code>ImagePullBackOff</code>.</p>
</div>

<div class="note-ct">
<p><strong>Checkpoint with <code>cuongthai.com</code>:</strong> Kubernetes solves multi-node scheduling and automated failover across machines, not every operational bug. Kubernetes does not fix a wrong Dockerfile (such as the 18/08/2026 Alpine/musl Prisma incident); a Deployment rolling update with a proper <code>readinessProbe</code> (covered later) can keep old Pods serving during a bad rollout and prevent the 502, but that alone is not enough reason to run Kubernetes on a single VPS because a deploy script with build checks and a smoke-test does the needed job with far less overhead. Nor can Kubernetes stop a developer laptop from touching production object storage keys (10/10/2026). On a single VPS, Docker Compose plus strong guardrails remains the right choice. View the full learning track on <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Cluster Architecture</span><span class="lc-sub">Official reference for Control Plane components (kube-apiserver, etcd, scheduler, controller-manager) and Worker Node agents (kubelet, CRI, kube-proxy).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Version Skew Policy</span><span class="lc-sub">Official rules for the ±1 minor version window between kubectl and kube-apiserver, plus how minor release support works.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Kubernetes IN Docker</span><span class="lc-sub">Official documentation for multi-node local cluster configs, extraPortMappings, and kind load docker-image.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">💥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Curated public catalogue of real production Kubernetes postmortems, including the Reddit Pi-Day Calico outage.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.4 · Kiểm tra Chương 0</span>
<h2>Kiểm tra những gì đọng lại từ Chương 0 trước khi chạm vào Pod thật</h2>
<p class="lead">Tám câu hỏi tình huống phủ trọn Chương 0 — từ trạng thái mong muốn (desired state) và sự cố sản xuất thật tới cụm <code>kind</code> cục bộ, kiến trúc tầng điều phối (Control Plane) / nút chạy ứng dụng (Worker Node) và kiểm toán cấu hình trước khi triển khai. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-1-1-pod">Bài 1.1 — Pod</a>.</p>

<div class="callout ok">
<p><strong>Cách làm bài hiệu quả nhất:</strong> Trả lời bằng trí nhớ trước, đừng vội mở lại bài cũ. Hai phản xạ đắt giá nhất khi đi thực tập OJT và phỏng vấn backend là biết rõ <strong>khi nào KHÔNG cần Kubernetes</strong> (vì sao một VPS 6 GB chạy Docker Compose như <code>cuongthai.com</code> vẫn gọn và an toàn hơn) và đọc đúng <strong>chuyện gì thật sự xảy ra lúc sự cố</strong> (<code>kubectl apply</code> trả về bất đồng bộ, ngưỡng quá bán đồng thuận — quorum — của <code>etcd</code>, và cửa sổ chờ 5 phút <code>tolerationSeconds=300</code> khi nút worker chết). ↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy lên VPS 14.3</a> phần nền tảng so sánh Compose, VPS và Kubernetes nếu bạn muốn xem lại.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi giải thích được Kubernetes qua mô hình trạng thái mong muốn (desired state) và vòng điều hoà (reconciliation loop), và nói rõ vì sao Kubernetes bổ sung cho Docker (chạy ảnh chuẩn OCI) chứ không thay thế Docker.</li>
<li>Tôi nhớ được bài học cốt lõi từ sự cố Reddit Pi-Day (14/03/2023), Datadog (08/03/2023) và việc Ingress NGINX ngừng bảo trì (03/2026), đồng thời phân tích được vì sao đồ án sinh viên hay một VPS đơn lẻ thường chưa cần Kubernetes.</li>
<li>Tôi dựng được cụm <code>kind</code> 3 nút khoá về <code>127.0.0.1</code>, nạp ảnh tự build có ghim tag phiên bản bằng <code>kind load docker-image</code>, và soi cụm an toàn bằng <code>k9s --readonly</code> kèm kiểm tra <code>current-context</code> trong <code>kubeconfig</code>.</li>
<li>Tôi lần được hành trình 6 bước của lệnh <code>kubectl apply</code> qua <code>kube-apiserver</code> (thành phần duy nhất chạm <code>etcd</code>), các bộ điều khiển (controller), bộ lập lịch (<code>kube-scheduler</code>), và tác nhân trên nút (<code>kubelet</code>) cùng <code>containerd</code>.</li>
<li>Tôi tính được ngưỡng đồng thuận (quorum) <code>floor(N/2)+1</code> của <code>etcd</code> (vì sao chọn 3 hoặc 5 nút, không chọn 2 hoặc 4), và phân biệt rạch ròi lúc Control Plane sập tạm thời với lúc một Worker Node mất điện phải chờ đủ <code>tolerationSeconds=300</code>.</li>
<li>Tôi phát hiện được các lỗi cấu hình trước khi áp lên cụm: dùng tag <code>:latest</code>, mở cổng ra <code>0.0.0.0</code>, lệch phiên bản (version skew) của <code>kubectl</code> vượt ±1 bản minor, và <code>Secret</code> mặc định lưu không mã hoá trong <code>etcd</code>.</li>
</ul>

<h3>Mạch kiến thức Chương 0 — ôn nhanh trước khi bấm làm</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 0.8</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Bắt đầu tại đây (1/2)</a></span><span class="lz-d">Trạng thái mong muốn, vòng điều hoà, lịch sử Borg → Kubernetes (2014) → CNCF (2015) và dự án xuyên suốt LabFlow.</span></div>
<div class="lz-step"><span class="lz-k">Bài 0.9</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a></span><span class="lz-d">Sự cố thật (Reddit Pi-Day, Datadog, Ingress NGINX ngừng bảo trì), thuế vận hành và lúc 1 VPS + Compose hợp lý hơn.</span></div>
<div class="lz-step"><span class="lz-k">Bài 0.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Cụm cục bộ bằng kind</a></span><span class="lz-d">1 control-plane + 2 worker trong Docker, <code>kind load</code> + ghim tag, <code>k9s</code> và kỷ luật an toàn <code>kubeconfig</code>.</span></div>
<div class="lz-step"><span class="lz-k">Bài 0.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">Kiến trúc cụm</a></span><span class="lz-d">Quy tắc hình sao (<code>kube-apiserver</code> ↔ <code>etcd</code>), <code>kubectl apply</code> bất đồng bộ, <code>kubelet</code> qua CRI, Raft quorum và dòng thời gian sự cố.</span></div>
<div class="lz-step"><span class="lz-k">Bài 0.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-0-3-lab">Lab 0 &amp; Mốc dự án 0</a></span><span class="lz-d">Kiểm tra cấu hình trước khi triển khai (pre-flight) bắt 5 lỗi cấu hình thật và lập bản thiết kế Stateless vs Stateful cho dự án cuối khoá.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — ba chỗ người học Chương 0 hay chọn sai nhất.</strong> Thứ nhất, nghĩ rằng khi một Worker Node mất điện thì Kubernetes tạo ngay Pod thay trong một giây: thực tế dung sai mặc định (toleration) giữ Pod gắn với nút <code>NotReady</code>/<code>Unreachable</code> đủ <code>tolerationSeconds=300</code> (5 phút) rồi mới đuổi và dựng bù. Từ 2 bản sao ở các worker khác nhau giúp dịch vụ không sập hẳn; vẫn có thể lỗi một phần request trước khi nút bị phát hiện là hỏng và Pod chết bị loại khỏi <code>EndpointSlice</code>. Thứ hai, tưởng <code>kubectl apply</code> báo <code>created</code> là container đã chạy xong, hoặc tưởng 2 nút <code>etcd</code> là có sẵn sàng cao (HA) — cụm 2 nút cần quorum 2/2 nên chịu lỗi bằng 0. Thứ ba, nạp ảnh cục bộ gắn tag <code>:latest</code> vào <code>kind</code> mà quên rằng Kubernetes mặc định đặt <code>imagePullPolicy: Always</code> cho <code>:latest</code>, gây lỗi <code>ImagePullBackOff</code>.</p>
</div>

<div class="note-ct">
<p><strong>Chốt lại với <code>cuongthai.com</code>:</strong> Kubernetes giải quyết bài toán điều phối nhiều máy chủ và tự phục hồi khi mất máy, chứ không tự chữa mọi lỗi vận hành. K8s không sửa Dockerfile sai (như sự cố Alpine/musl cho Prisma ngày 18/08/2026); rolling update + <code>readinessProbe</code> (học sau) có thể giữ bản cũ phục vụ để chặn cú 502 lúc rollout, nhưng chưa đủ lý do để dựng K8s trên 1 VPS, vì script deploy có chốt kiểm và smoke-test làm được việc cần thiết. K8s cũng không chặn nổi laptop dev dùng nhầm khoá lưu trữ production (10/10/2026). Trên một VPS duy nhất, Docker Compose kèm các chốt kiểm chặt vẫn là lựa chọn đúng. Xem toàn bộ lộ trình tại <a href="/roadmap/kubernetes">/roadmap/kubernetes</a>.</p>
</div>

<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏛️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Kiến trúc cụm (Cluster Architecture)</span><span class="lc-sub">Tài liệu chính thức về các thành phần Control Plane (kube-apiserver, etcd, scheduler, controller-manager) và Worker Node (kubelet, CRI, kube-proxy).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Chính sách lệch phiên bản Kubernetes (Version Skew Policy)</span><span class="lc-sub">Quy định chính thức về khoảng lệch ±1 bản minor giữa kubectl và kube-apiserver, cùng chu kỳ hỗ trợ bản phát hành.</span></span>
</a>
<a class="link-card" href="https://kind.sigs.k8s.io/" target="_blank" rel="noopener">
  <span class="lc-ico">🐳</span>
  <span class="lc-body"><span class="lc-title">kind — Tài liệu chính thức (Kubernetes IN Docker)</span><span class="lc-sub">Hướng dẫn chính thức về cấu hình cụm cục bộ nhiều nút, extraPortMappings và lệnh kind load docker-image.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">💥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Kho tổng hợp công khai các bài mổ xẻ sự cố Kubernetes thật ngoài production, bao gồm sự cố Reddit Pi-Day với Calico.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "A Deployment for labflow-api declares replicas: 3 in YAML. At 02:00 AM one Pod crashes, while a teammate hot-edits a file inside another running Pod via kubectl exec instead of updating the manifest. Under Kubernetes's desired-state model, what happens?|||Một Deployment cho labflow-api khai báo replicas: 3 trong YAML. Lúc 2 giờ sáng một Pod chết, trong khi đồng đội lại vào sửa tay một tệp bên trong một Pod khác bằng kubectl exec thay vì sửa manifest. Theo mô hình trạng thái mong muốn của Kubernetes, chuyện gì xảy ra?",
            "options": [
              "Kubernetes only enforces replicas: 3 at the moment you run kubectl apply, so the Deployment stays at 2 Pods until an engineer re-applies the YAML or restarts it manually|||Kubernetes chỉ áp replicas: 3 đúng lúc bạn chạy kubectl apply, nên Deployment giữ nguyên 2 Pod cho tới khi kỹ sư apply lại YAML hoặc tự tay khởi động lại Deployment",
              "The reconciliation loop sees 2 running Pods instead of 3 and creates a replacement; any manual edit inside a Pod vanishes as soon as that Pod is recreated|||Vòng điều hoà thấy thực tế còn 2 Pod thay vì 3 nên tự tạo Pod bù; còn mọi sửa tay bên trong Pod sẽ mất sạch ngay khi Pod đó được tạo lại",
              "The crashed Pod is replaced automatically, and the teammate's manual edit inside the other Pod stays intact across container restarts and Pod recreations because the layer is kept|||Pod chết được tạo bù tự động, còn bản sửa tay của đồng đội trong Pod kia vẫn còn nguyên sau khi container khởi động lại hay Pod bị tạo lại vì lớp tệp container được giữ lại",
              "The replacement Pod clones the live filesystem of a healthy running Pod, so the teammate's kubectl exec edit propagates to the new Pod without touching the YAML manifest|||Pod mới được nhân bản từ hệ tệp đang chạy của một Pod còn sống, nên bản sửa tay qua kubectl exec của đồng đội sẽ tự lan sang Pod mới mà không cần sửa manifest YAML"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kubernetes controllers continuously reconcile actual state toward the declarative desired state stored in the cluster, recreating missing Pods from the immutable image and Pod template (so imperative hot-edits inside a container's writable layer are lost on container restart or Pod recreation). Option C is the most tempting mistake: container filesystem changes outside a mounted volume do NOT survive container restarts or Pod recreations, and Option A wrongly treats kubectl apply as a one-shot script.|||B đúng: các vòng điều hoà của Kubernetes liên tục kéo trạng thái thực tế về đúng bản khai báo trạng thái mong muốn lưu trong cụm, tạo Pod mới từ ảnh bất biến và khuôn mẫu Pod (nên mọi sửa tay kiểu mệnh lệnh trong lớp tệp ghi của container đều mất khi container khởi động lại hay Pod bị tạo lại). Phương án C là bẫy dễ nhầm nhất: sửa tay trên hệ tệp container (không nằm trên volume gắn ngoài) KHÔNG tồn tại qua lần khởi động lại container hay tạo lại Pod, còn phương án A hiểu nhầm kubectl apply là lệnh chạy một lần rồi thôi."
          },
          {
            "question": "Before a weekend release, an operations team proposes upgrading a production cluster from Kubernetes 1.23 to 1.24 AND turning on simultaneous automatic OS systemd security updates across all worker nodes without staging waves. Based on the Reddit Pi-Day (14/03/2023) and Datadog (08/03/2023) outages, what is the biggest risk?|||Trước đợt phát hành cuối tuần, một nhóm vận hành đề xuất nâng cấp cụm production từ Kubernetes 1.23 lên 1.24 ĐỒNG THỜI bật tự cập nhật bảo mật systemd của hệ điều hành trên toàn bộ nút worker cùng lúc mà không qua staging theo từng đợt. Nhìn từ sự cố Reddit Pi-Day (14/03/2023) và Datadog (08/03/2023), rủi ro lớn nhất là gì?",
            "options": [
              "Every Docker-built Node.js image immediately stops running on 1.24 because removing dockershim broke runtime compatibility with standard OCI container images across all nodes|||Mọi ảnh Node.js build bằng Docker lập tức không chạy được ở bản 1.24 vì việc gỡ dockershim làm gãy khả năng chạy ảnh chuẩn OCI trên toàn bộ các nút",
              "Minor Kubernetes upgrades only update Control Plane binaries without changing default node labels, so the sole risk is a brief API pause while simultaneous OS patches on workers stay safe|||Nâng bản minor Kubernetes chỉ cập nhật tiến trình Control Plane chứ không đổi nhãn nút mặc định, nên rủi ro duy nhất là API khựng nhẹ còn vá hệ điều hành đồng loạt trên worker vẫn an toàn",
              "Automatic systemd security updates only take effect after a full VM reboot, so applying them simultaneously across all workers cannot disrupt live CNI networking while nodes stay up|||Bản vá bảo mật systemd tự động chỉ có hiệu lực sau khi khởi động lại toàn bộ máy ảo, nên áp đồng loạt lên mọi nút worker sẽ không thể làm đứt mạng CNI khi các nút vẫn đang bật",
              "Label changes (master to control-plane breaking Calico, as in Reddit) or simultaneous systemd-networkd restarts wiping Cilium routes (as in Datadog) can break cluster networking|||Đổi nhãn nút (master sang control-plane làm gãy Calico như Reddit) hoặc systemd-networkd khởi động lại đồng loạt xoá route Cilium (như Datadog) có thể làm sập mạng toàn cụm"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: Reddit's Pi-Day outage (14/03/2023) broke Calico route-reflector selection when 1.24 replaced node-role.kubernetes.io/master with control-plane, and Datadog (08/03/2023) lost cross-node networking when an automatic systemd update restarted systemd-networkd live (without a full VM reboot, disproving Option C) and flushed Cilium routes. Option A is another classic myth: removing dockershim in 1.24 changed the runtime shim, NOT OCI image compatibility — Docker-built images still run normally on containerd/CRI-O.|||D đúng: sự cố Reddit Pi-Day (14/03/2023) gãy định tuyến Calico vì bản 1.24 đổi nhãn node-role.kubernetes.io/master sang control-plane, còn Datadog (08/03/2023) mất kết nối liên nút khi bản vá systemd tự động khởi động lại systemd-networkd ngay lúc máy đang chạy (không cần reboot toàn máy ảo, bác bỏ phương án C) và xoá các route do Cilium quản lý. Phương án A là hiểu nhầm kinh điển: gỡ dockershim ở 1.24 chỉ bỏ lớp nối với Docker Engine, KHÔNG làm hỏng ảnh chuẩn OCI — ảnh build bằng Docker vẫn chạy bình thường trên containerd/CRI-O."
          },
          {
            "question": "A 4-student SWP391 team running LabFlow on one 6 GB RAM VPS (similar to cuongthai.com) wants to install Kubernetes on that single VPS after hitting two bugs: building a backend image with the wrong Alpine/musl Dockerfile for a glibc Prisma engine (causing 502) and running dev tests with production R2 storage keys. Should they move to single-VPS Kubernetes to solve these?|||Một nhóm 4 sinh viên làm đồ án SWP391 chạy LabFlow trên một VPS 6 GB RAM (tương tự cuongthai.com) muốn cài Kubernetes lên chính con VPS đó sau khi gặp hai lỗi: dựng ảnh backend bằng nhầm Dockerfile Alpine/musl cho Prisma bản glibc (gây 502) và chạy test ở máy dev bằng khoá lưu trữ R2 production. Họ có nên chuyển sang Kubernetes trên 1 VPS để giải quyết không?",
            "options": [
              "No — single-VPS Kubernetes adds RAM overhead and upgrade tax with no host-level HA, and cannot fix bad Dockerfiles or local key leaks; Compose with checks and smoke-tests fits better|||Không — K8s trên 1 VPS tốn thêm RAM và thuế nâng cấp mà không chống được sập máy, không sửa Dockerfile sai hay chặn lộ khoá ở máy dev; Compose kèm chốt kiểm và smoke-test hợp lý hơn",
              "Yes — Kubernetes on a single 6 GB VPS automatically restarts crashed Pods and runs multiple replicas, which gives the system true high availability (HA) even if that VPS fails|||Có — K8s chạy trên 1 VPS 6 GB tự phục hồi khi Pod chết và chạy nhiều bản sao nên đạt sẵn sàng cao (HA) thực sự, kể cả khi chính con VPS đó gặp sự cố phần cứng hay mất mạng",
              "Yes — moving secrets into Kubernetes Secret objects automatically prevents teammates from running local tests with production R2 keys, and only Kubernetes can block a broken image rollout|||Có — chuyển bí mật vào Kubernetes Secret sẽ tự ngăn đồng đội chạy test cục bộ bằng khoá R2 production, và chỉ Kubernetes mới có cơ chế chặn bản dựng ảnh lỗi không tràn ra khách",
              "No — solely because Kubernetes refuses to run on a single Linux VPS and only works on managed cloud clusters (EKS/GKE) with at least three worker nodes and a cloud load balancer|||Không — chỉ vì Kubernetes không thể cài chạy trên một VPS Linux đơn lẻ mà bắt buộc phải dùng cụm cloud quản lý (EKS/GKE) có tối thiểu ba nút worker và bộ cân bằng tải cloud"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: running Kubernetes on a single VPS brings permanent operational tax (control-plane memory, yearly minor upgrades, extra networking layers) with zero protection if that host dies, and cannot stop local dev tests from using production keys (10/10/2026). Kubernetes does not fix a wrong Dockerfile (18/08/2026 Alpine/musl Prisma); a rolling update + readinessProbe (covered later) can keep old Pods serving during a bad rollout, but that alone is not enough reason to set up K8s on 1 VPS because a deploy script with build checks and a smoke-test does the needed job. Option B is a very common trap: 1-node K8s can restart Pods, NOT achieve real HA when the single host fails.|||A đúng: đặt Kubernetes lên một VPS duy nhất chỉ gánh thêm thuế vận hành (RAM cho Control Plane, lịch nâng cấp hằng năm, tầng mạng phức tạp) mà không chống được việc chính VPS đó sập, và cũng không chặn được máy dev chạy test bằng khoá thật (10/10/2026). K8s không sửa Dockerfile sai (sự cố Alpine/musl cho Prisma ngày 18/08/2026); rolling update + readinessProbe (học sau) có thể giữ bản cũ phục vụ, nhưng chưa đủ lý do để dựng K8s trên 1 VPS, vì script deploy có chốt kiểm và smoke-test làm được việc cần thiết. Phương án B là hiểu nhầm rất phổ biến: K8s 1 node chỉ tự khởi động lại Pod chứ KHÔNG đạt HA thật khi máy chủ duy nhất đó chết."
          },
          {
            "question": "You build labflow-api:latest locally with Docker, run kind load docker-image labflow-api:latest --name labflow, and apply a Deployment with image: labflow-api:latest (no imagePullPolicy field). The Pod gets stuck in ImagePullBackOff. What caused this and how do you fix it cleanly?|||Bạn build ảnh labflow-api:latest trên laptop bằng Docker, chạy kind load docker-image labflow-api:latest --name labflow, rồi apply một Deployment có image: labflow-api:latest (không khai báo imagePullPolicy). Pod lập tức kẹt ở trạng thái ImagePullBackOff. Nguyên nhân là gì và cách sửa sạch nhất?",
            "options": [
              "kind nodes read directly from your laptop's Docker image cache, so ImagePullBackOff happens because local images must be tagged with docker.io/library/ rather than loaded with kind load|||Các nút kind đọc trực tiếp từ kho ảnh Docker của laptop, nên ImagePullBackOff xảy ra vì ảnh cục bộ phải gắn tiền tố docker.io/library/ thay vì nạp bằng lệnh kind load",
              "containerd inside kind nodes cannot import local images directly from Docker Desktop; you must push labflow-api:latest to Docker Hub or a local registry before any Deployment can use it|||containerd trong các nút kind không thể nhập ảnh cục bộ trực tiếp từ Docker Desktop; bạn bắt buộc phải push labflow-api:latest lên Docker Hub hoặc registry riêng trước khi Deployment dùng được",
              "Each kind node runs its own containerd and :latest defaults imagePullPolicy to Always, triggering a remote pull; pin a tag like v0.1.0, run kind load, and use IfNotPresent|||Mỗi nút kind chạy containerd riêng và tag :latest mặc định imagePullPolicy là Always nên cố kéo từ mạng; hãy ghim tag như v0.1.0, nạp bằng kind load và dùng IfNotPresent",
              "Kubernetes defaults imagePullPolicy to IfNotPresent for every tag including :latest, so the error is just a race condition; deleting the Pod to trigger a retry fixes it without changing the tag|||Kubernetes mặc định imagePullPolicy là IfNotPresent cho mọi tag kể cả :latest, nên lỗi chỉ do lệch nhịp thời gian; chỉ cần xoá Pod cho chạy lại là xong mà không cần đổi tag"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: inside kind, every node container runs its own isolated containerd store (it does NOT share your host Docker cache, disproving Option A), and omitting imagePullPolicy with the :latest tag makes Kubernetes default to Always — forcing an outbound registry pull that fails for a local-only image (disproving Option D). Pinning a version tag (such as v0.1.0) defaults imagePullPolicy to IfNotPresent so containerd uses the image imported via kind load without needing Docker Hub.|||C đúng: trong kind, mỗi container nút chạy kho containerd độc lập (KHÔNG dùng chung kho ảnh Docker của máy chủ, bác bỏ phương án A), và khi bỏ trống imagePullPolicy với tag :latest thì Kubernetes mặc định chọn Always — ép nút kéo từ registry ngoài nên lỗi với ảnh chỉ có ở máy bạn (bác bỏ phương án D). Ghim tag cụ thể (như v0.1.0) sẽ mặc định IfNotPresent để containerd dùng đúng ảnh đã nạp qua kind load mà không cần đẩy lên Docker Hub."
          },
          {
            "question": "Your laptop kubeconfig has two contexts: kind-labflow (local) and prod-ap-southeast (company production). You want to inspect production Pods with k9s while keeping your local kind cluster safe on campus Wi-Fi. Which pair of practices is safest?|||Tệp kubeconfig trên laptop của bạn có hai context: kind-labflow (cục bộ) và prod-ap-southeast (production công ty). Bạn muốn xem Pod trên production bằng k9s đồng thời giữ cụm kind cục bộ an toàn khi dùng Wi-Fi ở trường. Cặp thói quen nào an toàn nhất?",
            "options": [
              "Keep prod-ap-southeast as the default current-context and pass --context=kind-labflow when testing locally, while binding kind to 0.0.0.0 so you can reach it by laptop IP too|||Giữ prod-ap-southeast làm current-context mặc định rồi truyền --context=kind-labflow khi test cục bộ, đồng thời gắn kind vào 0.0.0.0 để gọi được bằng cả IP của laptop",
              "Switch to a separate namespace like dev-test inside the same kubeconfig context to isolate yourself from production, and leave kind on 0.0.0.0 because kind blocks non-local Wi-Fi traffic|||Chỉ cần đổi sang một namespace riêng như dev-test là đủ tách an toàn khỏi production mà không cần kiểm context, còn kind để 0.0.0.0 cũng được vì kind tự chặn máy ngoài trên Wi-Fi",
              "Open prod with k9s --readonly once to lock the kubeconfig file against writes for kubectl too, and bind kind's extraPortMappings to 0.0.0.0 on a high port so campus Wi-Fi users stay out|||Mở prod bằng k9s --readonly một lần để khoá quyền ghi cho cả tệp kubeconfig khi dùng kubectl, và gắn extraPortMappings của kind vào 0.0.0.0 ở cổng cao để máy cùng Wi-Fi không vào được",
              "Verify current-context (or separate prod into its own KUBECONFIG) and inspect prod with k9s --readonly, while binding kind's API server and extraPortMappings to 127.0.0.1|||Kiểm current-context (hoặc tách prod sang tệp KUBECONFIG riêng) và soi prod bằng k9s --readonly, đồng thời khoá API server và extraPortMappings của kind về 127.0.0.1"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "D is right: separating KUBECONFIG (or verifying current-context before every command) plus inspecting prod with k9s --readonly lowers the risk of accidental edits/deletes, though remember --readonly only protects within this k9s session (kubectl or another k9s session using the same kubeconfig can still delete resources); the real guardrail is a read-only production account enforced by RBAC (role-based access control). Binding kind's API server and extraPortMappings to 127.0.0.1 keeps local lab ports off shared Wi-Fi. Options B and C capture real traps: changing namespace does NOT switch clusters away from production, and --readonly never locks the kubeconfig file.|||D đúng: tách riêng KUBECONFIG (hoặc luôn kiểm current-context trước khi gõ lệnh) kết hợp mở k9s --readonly giúp giảm nguy cơ xoá/sửa nhầm, nhưng cần nhớ --readonly chỉ bảo vệ trong phiên k9s này (kubectl hay một phiên k9s khác dùng cùng kubeconfig vẫn xoá được); chốt thật là tài khoản production chỉ có quyền đọc (RBAC, phân quyền theo vai). Đồng thời khoá API server và extraPortMappings của kind về 127.0.0.1 giữ cổng lab cục bộ không lộ ra Wi-Fi công cộng. Phương án B và C là hai bẫy rất thật: đổi namespace KHÔNG hề tách bạn khỏi cụm production, và --readonly không bao giờ khoá tệp kubeconfig."
          },
          {
            "question": "You run kubectl apply -f labflow-api.yaml and immediately see \"deployment.apps/labflow-api created\". One second later, the Pod is still in ContainerCreating. What accurately describes what happened inside the cluster?|||Bạn chạy kubectl apply -f labflow-api.yaml và lập tức thấy dòng \"deployment.apps/labflow-api created\". Một giây sau, kiểm tra Pod vẫn thấy ở trạng thái ContainerCreating. Câu nào mô tả ĐÚNG chuyện gì đã xảy ra bên trong cụm?",
            "options": [
              "kubectl apply normally blocks until every Pod reaches Running, so seeing ContainerCreating after \"created\" means kube-apiserver timed out and left the Deployment half-applied|||Lệnh kubectl apply bình thường sẽ chờ tới khi mọi Pod vào trạng thái Running, nên thấy ContainerCreating sau chữ \"created\" chứng tỏ kube-apiserver đã quá giờ và mới áp dở Deployment",
              "kube-apiserver validated and saved the desired state into etcd and returned at once; controllers, kube-scheduler, and kubelet (via containerd) then acted asynchronously via watch|||kube-apiserver đã duyệt và ghi trạng thái mong muốn vào etcd rồi trả kết quả ngay; controller, kube-scheduler và kubelet (qua containerd) sau đó chạy bất đồng bộ qua watch",
              "kube-scheduler read the Deployment directly from etcd, started the container on the worker node, and is now waiting for kube-proxy to finish pulling the container image|||kube-scheduler đã đọc Deployment trực tiếp từ etcd, khởi chạy container trên nút worker, và hiện đang chờ kube-proxy tải xong các lớp ảnh container về nút",
              "kube-controller-manager wrote the Pod directly into etcd bypassing kube-apiserver, then pushed the container spec straight to containerd without involving kube-scheduler or kubelet|||kube-controller-manager đã ghi Pod thẳng vào etcd bỏ qua kube-apiserver, rồi đẩy trực tiếp cấu hình container xuống containerd mà không cần qua kube-scheduler hay kubelet"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "B is right: Kubernetes follows a strict star topology where ONLY kube-apiserver reads and writes etcd. Once kube-apiserver validates and stores the Deployment in etcd, kubectl apply succeeds immediately; Deployment/ReplicaSet controllers, kube-scheduler, and kubelet (calling containerd over CRI) finish the actual work asynchronously via watch streams. Option A is the most common misconception (kubectl apply never waits for containers to reach Running), while Options C and D violate the star rule and mix up kube-proxy/kubelet roles.|||B đúng: Kubernetes tuân thủ quy tắc hình sao nghiêm ngặt — CHỈ kube-apiserver được đọc và ghi vào etcd. Ngay khi kube-apiserver duyệt và lưu Deployment vào etcd thì kubectl apply trả về thành công; phần tạo Pod, chọn nút và khởi chạy container do controller, kube-scheduler và kubelet (gọi containerd qua chuẩn CRI) hoàn tất bất đồng bộ qua cơ chế watch. Phương án A là hiểu nhầm hay gặp nhất (kubectl apply không bao giờ chặn đợi container sang Running), còn C và D vi phạm quy tắc hình sao và lẫn vai trò của kube-proxy/kubelet."
          },
          {
            "question": "A production cluster runs 3 etcd nodes and 2 Worker Nodes hosting labflow-api with replicas: 2 (one Pod on worker-1, one on worker-2). Suddenly worker-2 loses power completely. What happens to the Pod on worker-2, and why must etcd use 3 or 5 nodes instead of 2?|||Một cụm production chạy 3 nút etcd và 2 Worker Node đang gánh labflow-api với replicas: 2 (1 Pod ở worker-1, 1 Pod ở worker-2). Đột nhiên worker-2 mất điện hoàn toàn. Chuyện gì xảy ra với Pod trên worker-2, và vì sao etcd phải dùng 3 hoặc 5 nút thay vì 2 nút?",
            "options": [
              "ReplicaSet recreates the lost Pod on worker-1 within 1 second of power loss with zero failed requests; meanwhile a 2-node etcd cluster tolerates 1 failed node because half the cluster stays online|||ReplicaSet tạo lại Pod bị mất trên worker-1 trong 1 giây sau khi mất điện mà không lỗi request nào; còn cụm etcd 2 nút chịu được 1 nút chết vì vẫn còn một nửa số nút đang sống",
              "The dead Pod stays in the Service EndpointSlice for the full 300 seconds (causing 5 minutes of errors on half of traffic), while 2 etcd nodes still reach HA by electing the older node as leader|||Pod chết vẫn nằm trong EndpointSlice nhận traffic suốt đủ 300 giây (làm một nửa lượng request lỗi trọn 5 phút), còn 2 nút etcd vẫn đạt HA nhờ bầu nút khởi động trước làm leader",
              "worker-1 keeps serving (some requests fail/timeout for tens of seconds until NotReady removes it from EndpointSlice) and eviction waits 300s; etcd needs quorum floor(N/2)+1 so 2 nodes tolerate 0|||worker-1 vẫn phục vụ (có thể lỗi/timeout vài chục giây tới khi NotReady loại khỏi EndpointSlice), còn đuổi và tạo bù chờ 300s; etcd cần quorum floor(N/2)+1 nên 2 nút chịu lỗi 0",
              "When worker-2 loses power, Kubernetes pauses the Pod on worker-1 until worker-2 rejoins so replicas stay balanced; and 2 etcd nodes work for HA but are only discouraged due to higher disk I/O|||Khi worker-2 mất điện, Kubernetes tạm ngưng Pod ở worker-1 chờ worker-2 quay lại để giữ cân bằng tải; còn 2 nút etcd vẫn chịu được 1 lỗi nhưng chỉ bị tránh vì tốn I/O đĩa hơn"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "C is right: the Pod on worker-1 keeps serving, though some requests can error or time out for tens of seconds (depending on configuration) until worker-2 is marked NotReady and the dead Pod is removed from the traffic list (EndpointSlice). The 300-second window (default tolerationSeconds=300 on node.kubernetes.io/not-ready and unreachable) only governs evicting the Pod and creating a replacement — not EndpointSlice removal (disproving Option B) and not 1-second recreation (disproving Option A). For etcd (Raft), quorum is floor(N/2)+1: N=2 needs 2/2 (tolerates 0 failures, worse availability than 1 node!), whereas N=3 needs 2/3 (tolerates 1 failure).|||C đúng: Pod ở worker-1 vẫn phục vụ; có thể có một số request lỗi hoặc timeout trong vài chục giây (tuỳ cấu hình), tới khi nút bị đánh dấu NotReady và Pod chết bị loại khỏi danh sách nhận traffic (EndpointSlice). Mốc 300 giây (tolerationSeconds=300 mặc định cho node.kubernetes.io/not-ready và unreachable) chỉ quyết định việc đuổi và tạo bù — không phải giữ Pod chết trong EndpointSlice đủ 5 phút (bác bỏ B) và cũng không tạo lại trong 1 giây (bác bỏ A). Với etcd (Raft), ngưỡng quá bán là floor(N/2)+1: N=2 đòi đủ 2/2 (chịu lỗi 0 nút, dễ sập hơn cả 1 nút!), còn N=3 cần 2/3 (chịu được 1 nút chết)."
          },
          {
            "question": "During a December 2026 cluster audit (supported Kubernetes minor releases: 1.35, 1.36, 1.37), you find kube-apiserver v1.36.2, a CI runner using kubectl v1.34.1, and database passwords stored in a default Kubernetes Secret without EncryptionConfiguration. Which assessment is completely accurate?|||Trong buổi kiểm toán cụm vào tháng 12/2026 (ba bản minor Kubernetes còn được hỗ trợ là 1.35, 1.36, 1.37), bạn thấy kube-apiserver chạy v1.36.2, máy CI dùng kubectl v1.34.1, và mật khẩu CSDL lưu trong Kubernetes Secret mặc định chưa bật EncryptionConfiguration. Nhận định nào ĐÚNG hoàn toàn?",
            "options": [
              "Both are issues: kubectl v1.34.1 is end-of-life and outside the ±1 minor skew window of v1.36.2, and Secrets use base64 and stay unencrypted in etcd until Encryption at Rest is set|||Cả hai đều là lỗi: kubectl v1.34.1 đã hết hỗ trợ và lệch quá ±1 bản minor so với v1.36.2, còn Secret chỉ dùng base64 và lưu không mã hoá trong etcd nếu chưa bật mã hoá lúc lưu",
              "Neither is an issue: kubectl is supported up to 2 minor versions older than kube-apiserver just like kubelet, and HTTPS/TLS on kube-apiserver automatically encrypts Secrets at rest in etcd|||Cả hai đều không phải lỗi: kubectl lệch 2 bản minor thấp hơn kube-apiserver vẫn được hỗ trợ như kubelet, và bật HTTPS/TLS trên kube-apiserver tự động mã hoá Secret lúc lưu trong etcd",
              "Only the Secret is an issue: kubectl being 2 minor versions older than kube-apiserver is still supported like kubelet skew, whereas default Secrets are stored unencrypted (base64) in etcd|||Chỉ Secret là lỗi: kubectl thấp hơn kube-apiserver 2 bản minor vẫn nằm trong ngưỡng hỗ trợ giống kubelet, còn Secret mặc định chỉ mã hoá dạng base64 chưa mã hoá thật trong etcd",
              "Only the kubectl version is an issue because Kubernetes automatically encrypts every Secret at rest inside etcd using a unique per-namespace key right out of the box|||Chỉ phiên bản kubectl là lỗi vì Kubernetes mặc định tự mã hoá mọi Secret lúc lưu trong etcd bằng một khoá riêng biệt cho từng namespace ngay từ lúc mới cài"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A is right: per Kubernetes's Version Skew Policy, kubectl is supported ONLY within ±1 minor version of kube-apiserver (against 1.36, that means 1.35–1.37), so v1.34.1 is both out of skew and end-of-life — Options B and C confuse kubectl's strict ±1 rule with kubelet's wider older-version skew. Meanwhile, base64 is reversible encoding (not encryption), TLS only protects traffic in transit, and etcd stores Secrets unencrypted at rest by default until EncryptionConfiguration is enabled (alongside RBAC restricting get secrets), disproving Options B and D.|||A đúng: theo chính sách lệch phiên bản (Version Skew Policy), kubectl CHỈ được hỗ trợ trong khoảng ±1 bản minor so với kube-apiserver (với 1.36 là 1.35–1.37), nên v1.34.1 vừa lệch 2 bản minor vừa đã hết hỗ trợ — phương án B và C nhầm ngưỡng ±1 chặt của kubectl với biên lệch rộng hơn của kubelet. Song song đó, base64 chỉ là cách mã chuỗi đảo ngược được (không phải mã hoá), TLS chỉ bảo vệ dữ liệu trên đường truyền, và etcd mặc định lưu Secret không mã hoá trên đĩa nếu chưa bật EncryptionConfiguration (kèm RBAC siết quyền get secrets), bác bỏ phương án B và D."
          }
        ]
      },
    },
  ],
};
