/**
 * kubernetes — Chapter 10 — Managed Kubernetes and the interview / Chương 10 — Kubernetes được quản lý và phỏng vấn
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T02:43. GIỮ slug + title chương (seeder neo bằng chúng).
 */
import { SL } from './_slides.mjs';
export default {
  title: "Chapter 10 — Managed Kubernetes and the interview|||Chương 10 — Kubernetes được quản lý và phỏng vấn",
  description: "EKS/GKE/AKS, chi phí và câu hỏi hay gặp.",
  lessons: [
    {
      title: "10.1 — EKS, GKE, AKS: what they manage for you|||10.1 — EKS, GKE, AKS: họ quản lý hộ gì",
      slug: "k8s-10-1-managed",
      type: "LESSON",
      isFreePreview: true,
      description: "Kubernetes được quản lý lo phần nào và để lại phần nào cho bạn: control plane, nhóm node và nâng cấp cordon/drain với PDB, hạn phiên bản và các dòng trên hoá đơn.",
      content: `${SL('k8s-10-1')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.1 · Managed Kubernetes</span>
<h2>A managed cluster means someone looks after the cluster's brain, not your application</h2>
<p class="lead">EKS (AWS), GKE (Google) and AKS (Microsoft Azure) all say they run Kubernetes for you. After this lesson you can say exactly which part they run, which part stays yours, how a node upgrade happens and which lines appear on the bill.</p>
<p>The typed commands need the <code>labflow</code> kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The Node programs run without a cluster (Node 22.18 or newer, plus <code>npm install js-yaml@4</code> in the root folder). Copy the files from the 📦 section into <code>chay/k8s-10-1-managed/</code> first. The programs print Vietnamese; the text around each one explains it. <strong>You do not need a cloud account or any money for this lesson.</strong></p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — choosing a platform</a> (VPS, PaaS, serverless and Kubernetes compared layer by layer) and <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — EC2, ECS, EKS or App Runner</a>: <em>which platform</em> to pick. This lesson assumes you picked managed Kubernetes and opens it up.</p></div>
<p>Inside this course, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">lesson 0.2</a> taught the cluster components and <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a> taught PDBs and graceful shutdown. Today the two meet.</p>

<h3>1. An everyday picture: opening a franchise branch</h3>
<p><strong>Managed Kubernetes</strong> (the cloud provider builds and looks after part of the cluster, and you pay to use it) is like running a franchise restaurant. The parent company runs the <strong>head office</strong>: the rule book, the person taking orders, the person assigning shifts. You still run the <strong>kitchen</strong>: renting it, staffing it, what to cook, where the safe key lives. If your food makes a guest ill, head office does not answer for you.</p>
<div class="kv-grid"><div class="kv"><span class="k">Control plane</span><span class="v">The cluster's brain: API server (receives every command), etcd (stores state), scheduler (picks a node for each Pod), controller manager (runs reconcile loops).</span></div><div class="kv"><span class="k">Node</span><span class="v">A machine that runs your Pods, with a kubelet, a container runtime and usually kube-proxy.</span></div><div class="kv"><span class="k">Node group / node pool</span><span class="v">Nodes with the same configuration, created, scaled and upgraded together. EKS says node group; GKE and AKS say node pool.</span></div><div class="kv"><span class="k">Shared responsibility</span><span class="v">The list of which jobs the provider owns and which the customer owns.</span></div></div>

<h3>2. Control plane: what the provider really runs</h3>
<p>If you build a cluster yourself, you must keep etcd from losing data, run several API server copies, patch and upgrade them. With a managed cluster you <strong>do not SSH into</strong> those machines and they do not show up as your nodes in <code>kubectl get nodes</code>. You get an API address.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Yours</span><span class="lz-v">Manifests, container images, data, RBAC, NetworkPolicy, requests/limits, probes, PDBs, monitoring and backups.</span></div><div class="lz-layer"><span class="lz-k">Shared</span><span class="lz-v">Nodes (operating system, kubelet, patches, version) and add-ons (extra components, explained in section 3). Who acts depends on the provider and the mode you choose.</span></div><div class="lz-layer"><span class="lz-k">Provider</span><span class="lz-v">API server, etcd, scheduler, controller manager: running, patching, replacing broken machines.</span></div><div class="lz-layer"><span class="lz-k">Provider</span><span class="lz-v">Physical machines, power, data centre network.</span></div></div>
<p>Concrete examples from the documentation (read on 9 December 2026):</p>
<ul><li><strong>EKS:</strong> the control plane has at least two API server and three etcd instances across three Availability Zones (separate data centre groups within one region).</li><li><strong>GKE:</strong> a <em>regional</em> cluster replicates the control plane across several zones. A <em>zonal</em> cluster is less available. Autopilot clusters are always regional.</li><li><strong>AKS:</strong> there are Free, Standard and Premium tiers. Free has no financially backed SLA (service level agreement). Standard commits to 99.95% for the API server with availability zones and 99.9% without.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the control plane has an SLA, so my app will not go down".</strong> That SLA is about the <em>API server</em>, the door for commands. It says nothing about your Pods. With <code>replicas: 1</code>, or every node in one zone, your app still goes down when that node or zone fails.</p></div>
<p>Security angle: <a href="https://github.com/kubernetes/kubernetes/issues/71411">CVE-2018-1002105</a> was a privilege escalation inside the API server itself (published December 2018). On a self-built cluster you must hear about it and patch it. On a managed cluster, patching the API server is the provider's job. But a leaked kubeconfig or cloud key still gets an attacker through a fully patched API server, because they hold a valid badge. Defence: keep keys out of Git, grant least privilege (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), and limit who can reach the API address.</p>

<h3>3. Where you are in the cluster</h3>
<p>When you run <code>kubectl apply</code> against a managed cluster, the path is the same as on kind. Only <em>who looks after each hop</em> differs:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Provider + you</span><span class="lz-t">Sign in</span><span class="lz-d">kubectl uses your cloud identity to get a pass to the API server.</span></div><div class="lz-step"><span class="lz-k">Provider</span><span class="lz-t">API server → etcd</span><span class="lz-d">Checks permissions, then stores the desired state.</span></div><div class="lz-step"><span class="lz-k">Provider</span><span class="lz-t">controllers + scheduler</span><span class="lz-d">Create Pods and pick nodes.</span></div><div class="lz-step"><span class="lz-k">Node: depends on mode</span><span class="lz-t">kubelet → runtime</span><span class="lz-d">Pulls the image, runs the container, runs probes.</span></div><div class="lz-step"><span class="lz-k">Add-ons act, you pay</span><span class="lz-t">Load balancer, disks</span><span class="lz-d">The matching controller, if the cluster has it, sees a LoadBalancer Service, an Ingress or a PVC and creates real cloud resources.</span></div></div>
<p>kind does not have that last hop. On a plain kind cluster a <code>LoadBalancer</code> Service stays at <code>&lt;pending&gt;</code> because nothing creates a load balancer.</p>
<p>An <strong>add-on</strong> is software that runs in the cluster to make Kubernetes fully usable, and is not one of the four control plane components in section 1:</p>
<table><thead><tr><th>Add-on</th><th>What it does</th></tr></thead><tbody><tr><td>CNI (network plugin)</td><td>Gives Pods IP addresses and connects them</td></tr><tr><td>CoreDNS</td><td>Resolves Service names inside the cluster</td></tr><tr><td>kube-proxy</td><td>Forwards traffic sent to a Service on to Pods</td></tr><tr><td>CSI driver (storage driver)</td><td>Creates and attaches disks for PVCs</td></tr><tr><td>Ingress or Gateway controller</td><td>Turns HTTP routing rules into a real load balancer or proxy</td></tr></tbody></table>
<p>Do not assume that a "managed" cluster ships every add-on and upgrades it for you. Depending on the provider and mode, you may have to install or upgrade them yourself. For example, on EKS <em>without Auto Mode</em> you must install the Amazon EBS CSI driver before PVCs backed by EBS disks are provisioned; without it the PVC stays Pending. For an Ingress to create an Application Load Balancer you need the AWS Load Balancer Controller. Upgrading add-ons is your job too: EKS does not automatically update an add-on after you upgrade the cluster version (<a href="https://docs.aws.amazon.com/eks/latest/userguide/updating-an-add-on.html">docs</a>). EKS Auto Mode does take care of networking, DNS, EBS disks and load balancing.</p>
<h4>Two permission questions: who are you, and what may a Pod call</h4>
<p><strong>IAM</strong> (Identity and Access Management) is the cloud provider's system of accounts, roles and permissions. On a managed cluster, IAM typically answers <em>"who are you"</em> (authentication). <em>"What may you do in the cluster"</em> (authorization) is answered by Kubernetes RBAC or by the provider's own authorization mechanism:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">AWS IAM, Google Cloud IAM or Microsoft Entra ID confirms who you are.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authorization</span><span class="lz-d">RBAC, or EKS access policies, GKE IAM roles, Azure RBAC on AKS.</span></div><div class="lz-step"><span class="lz-k">Result</span><span class="lz-t">Allow or deny</span><span class="lz-d">For example: may view Pods in staging, may not delete in production.</span></div></div>
<p>So being able to sign in to the cloud does not mean you can do anything in the cluster: a <code>Forbidden</code> error usually means you were recognised but not granted permission.</p>
<p>The other direction is a <strong>Pod calling a cloud service</strong>, for example an API that reads files from object storage. Do not create a long-lived key and put it in a Secret: that key stays valid until someone revokes it, and once leaked it works from anywhere. Instead, link the Pod's ServiceAccount to a cloud identity, so the Pod receives short-lived credentials that rotate automatically:</p>
<ul><li><strong>EKS:</strong> IRSA (IAM Roles for Service Accounts) or EKS Pod Identity (Pod Identity is not available to Pods on Fargate).</li><li><strong>GKE:</strong> Workload Identity Federation for GKE.</li><li><strong>AKS:</strong> Microsoft Entra Workload ID.</li></ul>
<p>Still grant least privilege: a Pod that only reads one bucket gets a role that only reads that bucket. RBAC decides what a ServiceAccount may do <em>inside the cluster</em>; the cloud role decides what it may do <em>outside it</em>.</p>
<p>These three commands write connection details into your kubeconfig (this block is not run in the lesson — it needs a cloud account and a real cluster; replace the capitalised words):</p>
<pre><code class="language-bash"># EKS
aws eks update-kubeconfig --region REGION --name CLUSTER
# GKE
gcloud container clusters get-credentials CLUSTER --location LOCATION
# AKS
az aks get-credentials --resource-group GROUP --name CLUSTER
# whichever you used: check which cluster you point at BEFORE typing more
kubectl config current-context</code></pre>
<div class="callout danger"><p>After fetching credentials, <code>kubectl</code> usually points straight at the new cluster. That may be a customer's production. Make a habit of checking <code>current-context</code> before every write or delete (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">lesson 1.2</a>).</p></div>

<h3>4. Node groups: who patches, who upgrades</h3>
<p>Nodes are virtual machines billed to you. Each provider offers several levels of help:</p>
<table><thead><tr><th>Level</th><th>EKS</th><th>GKE</th><th>AKS</th></tr></thead><tbody><tr><td>You choose and tune node groups</td><td>Managed node group (or self-managed nodes)</td><td>Standard mode + node pools</td><td>AKS Standard (a cluster type, as opposed to AKS Automatic; not the Standard pricing tier in section 2): system pool + user pools</td></tr><tr><td>Provider handles most of the node</td><td>Auto Mode; Fargate (Pods run without you managing machines)</td><td>Autopilot mode</td><td>AKS Automatic</td></tr></tbody></table>
<p>The word "managed" in <em>managed node group</em> is easy to misread. According to the three providers' documentation:</p>
<ul><li><strong>EKS managed node group:</strong> AWS builds the patched machine image, but <em>rolling it out</em> to your node group is your job. Upgrading the control plane does not upgrade the nodes.</li><li><strong>GKE Standard:</strong> node auto-upgrade and auto-repair are on by default for new node pools. A node that is NotReady for about 10 minutes is recreated.</li><li><strong>AKS:</strong> Microsoft publishes node images (weekly) and you apply them by hand or through an auto-upgrade channel; images older than 90 days are no longer supported. Do not modify the VMs in the <code>MC_…</code> resource group that AKS creates: the docs say it is unsupported.</li></ul>
<p>An AKS <strong>system pool</strong> hosts system Pods such as CoreDNS; your app belongs in a <strong>user pool</strong>. It is like a separate prep kitchen for internal work, so one best-selling dish cannot stall the whole restaurant.</p>
<p>The next program prints a condensed division of work. Pass <code>tu</code> (self-built), <code>nhom</code> (node group) or <code>auto</code> (automated) to compare. In the output, "bạn" means you and "hãng" means the provider:</p>
<pre><code class="language-bash">node chay/k8s-10-1-managed/02-ai-lo.mjs nhom</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS
Cách chạy: nhóm node
- API server, etcd chạy và được vá: hãng
- Bấm nâng cấp control plane: tuỳ cấu hình
- Ra bản ảnh node đã vá: hãng
- Đưa bản vá đó lên node đang chạy: tuỳ cấu hình
- Cài, nâng add-on (CNI, CoreDNS, CSI…): tuỳ hãng và add-on
- request/limit, probe, PDB của app: bạn
- Ảnh container và mã của app: bạn
- RBAC: ai được làm gì trong cụm: bạn
- Sao lưu dữ liệu, tập khôi phục: bạn
Số dòng ghi "bạn": 4/9</div>
<pre><code class="language-bash">node chay/k8s-10-1-managed/02-ai-lo.mjs auto</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS
Cách chạy: tự động
- API server, etcd chạy và được vá: hãng
- Bấm nâng cấp control plane: phần lớn tự động
- Ra bản ảnh node đã vá: hãng
- Đưa bản vá đó lên node đang chạy: phần lớn hãng
- Cài, nâng add-on (CNI, CoreDNS, CSI…): phần lớn hãng
- request/limit, probe, PDB của app: bạn
- Ảnh container và mã của app: bạn
- RBAC: ai được làm gì trong cụm: bạn
- Sao lưu dữ liệu, tập khôi phục: bạn
Số dòng ghi "bạn": 4/9</div>
<p>This is a study summary, not a contract: details change with each cluster's configuration. Remember that <strong>no mode does the last four lines for you</strong>: requests, limits, probes and PDBs; images and code; RBAC; backups and restore drills. The add-on line reads "tuỳ hãng và add-on" (depends on the provider and the add-on) for node groups, and "phần lớn hãng" (mostly the provider) for automated mode. The latter covers only add-ons the provider supplies; anything you installed yourself is still yours to upgrade.</p>
<h4>How a node group scales</h4>
<p>An HPA (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>) only adds <em>Pods</em>, not machines. When the nodes are full, new Pods stay <code>Pending</code>. To get more nodes, the cluster needs Cluster Autoscaler, Karpenter or the provider's automated mode. With Cluster Autoscaler, each node group has a minimum and a maximum size (min/max), and at the maximum Pods stay Pending; Karpenter sets limits in its own way. These tools work from Pod <strong>requests</strong>, not from the CPU actually being used: requests set too low leave nodes overcrowded, and set too high you pay for empty room.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Load rises</span><span class="lz-d">The HPA raises replicas.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">No room</span><span class="lz-d">No node can fit the request, so the Pod is Pending.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Add a node</span><span class="lz-d">The node autoscaler creates a machine, if the limit is not reached.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Place the Pod</span><span class="lz-d">The scheduler puts the waiting Pod on the new machine.</span></div></div>
<h4>Which node group a Pod lands in</h4>
<p>Suppose you add a high-memory node group and want it reserved for report processing. There are two directions:</p>
<table><thead><tr><th>Tool</th><th>Where it goes</th><th>Effect</th></tr></thead><tbody><tr><td>Node labels + <code>nodeSelector</code> or node affinity</td><td>Label on the node, condition on the Pod</td><td>The Pod <em>chooses</em> nodes. <code>nodeSelector</code> is a simple label match; affinity allows richer conditions, including "preferred but not required"</td></tr><tr><td>Taint</td><td>On the node</td><td>The node <em>repels</em> Pods. <code>NoSchedule</code> blocks new Pods; <code>NoExecute</code> also evicts running ones</td></tr><tr><td>Toleration</td><td>On the Pod</td><td>Allows the Pod onto, or to stay on, a node with that taint. It does not pull the Pod there</td></tr></tbody></table>
<p>Picture a restricted room: the taint is the "staff only" sign, the toleration is the pass that lets you in, and <code>nodeSelector</code> is the instruction "you must work in that room". With a pass but no instruction, you may still sit somewhere else. The fragment below goes in a Deployment's <code>spec.template.spec</code> (illustration, not run in this lesson):</p>
<pre><code class="language-yaml"># Assume the group's nodes already have:
#   label:  pool=memory
#   taint:  dedicated=memory:NoSchedule
# Added to the Pod: nodeSelector to choose, toleration to be allowed in
nodeSelector:
  pool: memory
tolerations:
  - key: dedicated
    operator: Equal
    value: memory
    effect: NoSchedule</code></pre>
<p>With only <code>tolerations</code>, the Pod may still land on an ordinary node. With only <code>nodeSelector</code>, the taint blocks the Pod and it stays Pending. With both, report Pods go to the right group and other Pods are kept out.</p>

<h3>5. One node upgrade, step by step</h3>
<p>Upgrading a node usually means <em>replacing the machine</em>, not repairing it in place. It is like renovating one kitchen station at a time: hang a "no new orders" sign (<strong>cordon</strong>), ask the cooks to move (<strong>drain</strong>), then tear the old station down.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">cordon</div><div class="lz-nsub">The node is marked as not accepting new Pods.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">drain</div><div class="lz-nsub">Asks to evict each Pod through the Eviction API. A PDB can refuse. DaemonSet Pods (one per node) are skipped.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">replacement Pods</div><div class="lz-nsub">The ReplicaSet sees a missing copy and the scheduler places a new Pod elsewhere.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">replace the node</div><div class="lz-nsub">The old machine is deleted and a new-version machine joins.</div></div></div></div>
<p>Here is this lesson's LabFlow API (the <code>nginx:1.27</code> image stands in for the real API): 4 copies, and a PDB that requires at least 3 ready. It lives in its own namespace, <code>bai-10-1</code>, so it does not touch the project you are building.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  replicas: 4
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 80
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 256Mi
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  minAvailable: 3
  selector:
    matchLabels:
      app: labflow-api
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  type: LoadBalancer
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p>And here are the assumptions about the node group. <strong>Allocatable</strong> is what a node can really give to Pods, which is less than the machine size because the OS and kubelet need some too.</p>
<pre><code class="language-yaml"># Assumptions for the simulation, NOT any provider API
nhomNode:
  ten: app
  soNode: 3
  allocatable:
    cpu: 1000m
    memory: 3Gi
nangCap:
  maxSurge: 0
  maxUnavailable: 1</code></pre>
<pre><code class="language-bash">node chay/k8s-10-1-managed/01-manifest.mjs
node chay/k8s-10-1-managed/03-nang-node.mjs</code></pre>
<div class="out">đọc được: Deployment/labflow-api
đọc được: PodDisruptionBudget/labflow-api
đọc được: Service/labflow-api
--- kubectl (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-10-1
spec: {}
status: {}</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=3 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-1: node-2=2 node-3=2 node-4(mới)=0 | Pending=0
cordon + drain node-2 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-2: node-3=2 node-4(mới)=2 node-5(mới)=0 | Pending=0
cordon + drain node-3 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-3: node-4(mới)=2 node-5(mới)=2 node-6(mới)=0 | Pending=0
KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng 4/4</div>
<p>In the output, "đuổi" is evict, "xếp lại" is reschedule, "sẵn sàng" is ready and "bỏ" is remove. Read three things. One: ready copies never drop below 3. Two: some Pod moves <em>twice</em>, because it first lands on an old node that is next in line. Three: the last new node stays empty, because Kubernetes does not rebalance running Pods by itself.</p>
<p>The simulation ignores time: a new Pod counts as ready at once, and there are no DaemonSets, zones or image pull errors. On a real cluster, drain has to wait for new Pods to pass their readiness probe.</p>

<h3>6. What if the PDB refuses eviction</h3>
<p>Someone wants to be "completely safe" and sets <code>minAvailable: 4</code> for 4 copies. Run it again with environment variables:</p>
<pre><code class="language-bash">MIN_AVAILABLE=4 node chay/k8s-10-1-managed/03-nang-node.mjs
MIN_AVAILABLE=4 SURGE=1 node chay/k8s-10-1-managed/03-nang-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=4 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  TỪ CHỐI đuổi: còn 4 Pod sẵn sàng, đuổi thêm là dưới 4
KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=4 surge=1 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
thêm 1 node bản mới TRƯỚC: node-1=2 node-2=1 node-3=1 node-4(mới)=0
cordon + drain node-1 (đang giữ 2 Pod)
  TỪ CHỐI đuổi: còn 4 Pod sẵn sàng, đuổi thêm là dưới 4
KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý</div>
<p><strong>Surge</strong> (adding a new node before removing an old one) gives you more room for Pods, not more Pods. A PDB demanding 4 of 4 lets no Pod leave, however many nodes you add. Fix it by raising <code>replicas</code> or lowering <code>minAvailable</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the upgrade is stuck, so you press "force".</strong> According to the EKS docs, a managed node group update respects PDBs; if Pods do not leave a node within 15 minutes the upgrade fails with <code>PodEvictionFailure</code>. The force strategy does <em>not</em> respect PDBs: the upgrade goes through, over exactly what the PDB protected. The same documentation says that lowering a group's desired size does not respect PDBs either.</p></div>
<p>Try it on kind. Cordon and drain are ordinary Kubernetes commands, so no cloud is needed:</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace bai-10-1
kubectl apply -f chay/k8s-10-1-managed/k8s/labflow.yaml
kubectl -n bai-10-1 rollout status deployment/labflow-api
kubectl -n bai-10-1 get pods -o wide
kubectl -n bai-10-1 get pdb
kubectl -n bai-10-1 get service
kubectl drain labflow-worker --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl -n bai-10-1 rollout status deployment/labflow-api
kubectl -n bai-10-1 get deployment labflow-api
kubectl -n bai-10-1 get pods -o wide
kubectl get nodes
kubectl uncordon labflow-worker</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> before the drain, 4 Pods Running and READY 1/1; the PDB allows 1 disruption; the Service's EXTERNAL-IP is <code>&lt;pending&gt;</code>. During the drain you may see an eviction refused and retried. Afterwards <code>rollout status</code> returns only once the replacement Pods are ready; <code>get deployment</code> shows READY 4/4; all 4 Pods sit on <code>labflow-worker2</code>; and <code>get nodes</code> shows SchedulingDisabled in the status of <code>labflow-worker</code> (it stays until you uncordon). <strong>Done when:</strong> the drain ends without error and the Deployment is still 4/4. If a new Pod is Pending, read the Events in <code>describe pod</code> (if your machine is short on resources, use <code>replicas</code> 2 and <code>minAvailable</code> 1).</p></div>
<p>Drain evicts <em>every</em> Pod on the node, in every namespace, including your project's. A database using a <em>local</em> disk on that node (such as kind's local-path) stays Pending until you uncordon, because the data does not move to another machine. Cloud network disks (EBS, Persistent Disk, Azure Disk) can usually be detached and reattached to another node, normally one in the same zone; a single-copy database is still interrupted while it moves. A bare Pod (no controller) makes drain refuse to run. Because drain really deletes Pods, practise only on your own kind cluster. <code>--delete-emptydir-data</code> accepts losing what is in temporary <code>emptyDir</code> folders.</p>

<h3>7. Versions: a clock that does not stop</h3>
<p>The Kubernetes project patches each minor release for about a year (<a href="https://kubernetes.io/releases/">releases page</a>). Cloud providers have their own calendars:</p>
<table><thead><tr><th>Provider</th><th>Support (docs read 9 December 2026)</th><th>When it expires</th></tr></thead><tbody><tr><td>EKS</td><td>14 months standard + 12 months extended (extra charge)</td><td>Moves to extended by default; after extended ends the control plane is auto-upgraded, node groups are not</td></tr><tr><td>GKE</td><td>At least 14 months standard; the Extended channel stretches to 24 months (fee)</td><td>Upgrades follow your release channel (Rapid, Regular, Stable, Extended)</td></tr><tr><td>AKS</td><td>The three newest GA minor versions; long-term support (LTS) needs enrolment</td><td>After a grace period it may be auto-upgraded; read the policy page first</td></tr></tbody></table>
<p>A live example: on the EKS calendar, standard support for <strong>1.34 ended on 2 December 2026</strong>, one week before this lesson was written. The <code>kubectl</code> on the authoring machine is 1.34.1 too.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Before</span><span class="lz-t">Read release notes</span><span class="lz-d">Look for removed APIs, renamed labels, add-ons (section 3) to upgrade.</span></div><div class="lz-step"><span class="lz-k">Test</span><span class="lz-t">Upgrade staging first</span><span class="lz-d">Run a smoke test (a quick check of the main paths).</span></div><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Upgrade control plane</span><span class="lz-d">One minor version at a time.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Upgrade add-ons and nodes</span><span class="lz-d">Nodes must not be newer than the control plane. Check which add-ons the provider upgrades and which are yours.</span></div><div class="lz-step"><span class="lz-k">After</span><span class="lz-t">Watch</span><span class="lz-d">Errors, latency, Pod restarts.</span></div></div>
<p>Do not plan on "roll back if it breaks". EKS does allow going back one minor version within 7 days, with conditions; that is a provider feature, not a general Kubernetes undo button.</p>
<p>The two real incidents below are not a criticism of any managed service, but their lessons apply to every cluster:</p>
<ul><li><strong>Reddit, 14 March 2023</strong> (<a href="https://k8s.af/">listed on k8s.af</a>): down for several hours after upgrading from 1.23 to 1.24, because their Calico network configuration selected nodes by the label <code>node-role.kubernetes.io/master</code>, which 1.24 no longer had. A provider upgrading your control plane cannot fix <em>your</em> configuration.</li><li><strong>Datadog, 8 March 2023</strong> (<a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/">official blog</a>): a systemd security update applied automatically to many virtual machines removed routes managed by Cilium and cut connectivity between nodes. Lesson: an automatic update is also a change; know when it runs and roll it out in waves.</li></ul>

<h3>8. Cost: read the bill line by line</h3>
<p>The control plane fee is only one line. You also pay for nodes (even when idle), load balancers, disks, public IP addresses, outbound data, logs and metrics.</p>
<table><thead><tr><th>Provider</th><th>How the Kubernetes part is charged</th></tr></thead><tbody><tr><td>EKS</td><td>USD 0.10 per cluster per hour in standard support; USD 0.60 in extended support (<a href="https://aws.amazon.com/eks/pricing/">pricing page</a>, read 9 December 2026). EC2 machines and disks are separate. Auto Mode adds a fee on top of the machine price; Fargate charges for a Pod's vCPU and memory.</td></tr><tr><td>GKE</td><td>Autopilot bills general-purpose Pods per Pod, and Pods selecting specific hardware per node. For the cluster management fee and any free credit see the <a href="https://cloud.google.com/kubernetes-engine/pricing">pricing page</a> (no figures copied here because the price table could not be read).</td></tr><tr><td>AKS</td><td>The Free tier charges no cluster management fee; Standard and Premium do. Nodes are always billed as virtual machines. Figures are on the <a href="https://azure.microsoft.com/en-us/pricing/details/kubernetes-service/">pricing page</a>.</td></tr></tbody></table>
<p>The next program adds up a month. <strong>Only the control plane line is a real EKS price; every other price is made up for practice.</strong></p>
<pre><code class="language-yaml">gioMoiThang: 730
# Control plane fee (USD per cluster per hour): Amazon EKS pricing page, read 9 Dec 2026
phiControlPlane:
  eksHoTroChuan: 0.10
  eksHoTroMoRong: 0.60
# The lines below are MADE-UP PRICES for practice: replace them with prices you read yourself
giaGiaDinh:
  nodeMoiGio: 0.05
  loadBalancerMoiThang: 20
  diaMoiGiBThang: 0.10
  raMangMoiGiB: 0.09
cum:
  soCum: 1
  soNode: 3
  soLoadBalancer: 1
  diaGiB: 60
  raMangGiB: 100</code></pre>
<pre><code class="language-bash">node chay/k8s-10-1-managed/04-hoa-don.mjs</code></pre>
<div class="out">MÔ PHỎNG phép tính hoá đơn — 1 cụm × 3 node × 730 giờ
== phiên bản còn hỗ trợ chuẩn ==
   73.00  control plane (giá thật EKS)
  109.50  node (giả định)
   20.00  load balancer (giả định)
    6.00  ổ đĩa (giả định)
    9.00  dữ liệu ra mạng (giả định)
  217.50  TỔNG mỗi tháng (USD)
== để quá hạn, sang hỗ trợ mở rộng ==
  438.00  control plane (giá thật EKS)
  109.50  node (giả định)
   20.00  load balancer (giả định)
    6.00  ổ đĩa (giả định)
    9.00  dữ liệu ra mạng (giả định)
  582.50  TỔNG mỗi tháng (USD)</div>
<p>The first block is standard support, the second is the same cluster left on an old version; "TỔNG" is the total. Check it yourself: 730 hours × 0.10 = USD 73; × 0.60 = USD 438. Just by <em>upgrading late</em>, one cluster costs USD 365 more per month. Set <code>soCum: 3</code> (separate dev, staging and production clusters) and run it again to watch the fee multiply.</p>
<div class="callout warn"><p>Deleting a cluster does not necessarily stop the charges. The EKS cluster deletion guide tells you to <a href="https://docs.aws.amazon.com/eks/latest/userguide/delete-cluster.html">delete Services with external addresses first</a> so their load balancers are released; an Ingress you do not delete leaves its load balancer behind (Auto Mode has its own rules). Check disks created from PVCs separately, especially when the StorageClass keeps them (<code>Retain</code>). If you experiment in a cloud, set a budget alert first and check the billing page afterwards. AKS has a stop command (<code>az aks stop</code>) to save compute money, but stopping is not deleting.</p></div>
<p>The full cost, including the people who operate it, is the subject of <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">lesson 10.2</a>.</p>

<h3>9. Does cuongthai.com need this</h3>
<p>Today cuongthai.com runs Docker Compose on one VPS. A managed cluster would replace some manual work: swapping containers (Deployment rolling updates), restarting dead ones, holding back a version that is not ready (readiness probe). It would not write your smoke test, would not back up PostgreSQL for you, and adds one new job: upgrading the cluster on schedule.</p>
<div class="note-ct"><p>A real incident on 18 August 2026: the backend image was built from the wrong Dockerfile, the backend restarted endlessly and the API returned 502 for about seven minutes. On EKS, GKE or AKS the provider would still run that same broken image. What stops it is a readiness probe plus a rolling update that <em>you</em> configure: if new Pods are not ready, the old ones are not all replaced.</p></div>
<p><strong>One VPS is still enough when:</strong> one or two people operate it, a few minutes of downtime on machine failure is acceptable, and the load fits one machine. <strong>A managed cluster is worth considering when:</strong> there are many services and teams, you must survive losing a node, and someone owns the upgrades.</p>

<h3>10. How companies do it</h3>
<ul><li>Clusters and node groups are declared as code (Terraform, taught in the <a href="/courses/infrastructure-as-code">IaC course</a>, still an outline), reviewed in Git, not clicked together in a console.</li><li>Production and staging are separate clusters, or at least separate namespaces; staging upgrades first.</li><li>Deployments go through CI or GitOps; developers often have read-only access to production.</li><li>There is an upgrade calendar with end-of-support dates, and a runbook (incident handbook) for "drain is stuck".</li><li>Resources are labelled by team and cost is tracked per namespace.</li></ul>
<p>Internship scenario: your mentor says "check the customer's cluster before the upgrade". These are read-only commands that also work on kind:</p>
<pre><code class="language-bash">kubectl config current-context
kubectl version
kubectl get nodes -o wide
kubectl get pdb -A
kubectl get deployments -A</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> context name <code>kind-labflow</code>; client and server versions (they should be at most one minor apart); the node list with a VERSION column; ALLOWED DISRUPTIONS for each PDB; READY for each Deployment. <strong>Done when:</strong> you can name any PDB that currently allows 0 disruptions (it will block a drain) and any Deployment with only 1 copy.</p></div>

<h3>11. What interviewers ask</h3>
<p><strong>Intern/fresher — "What does EKS take care of?"</strong> Sample answer: the provider runs and patches the control plane; nodes depend on the mode; apps, permissions and data are ours. Follow-up: "Why can the app still go down?" The SLA is for the API server, while Pods depend on replicas, zones and probes. Common mistake: "with managed you do not worry about anything".</p>
<p><strong>1–2 years — "How do you upgrade nodes without downtime?"</strong> Sample answer: several copies, a correct readiness probe, a PDB that leaves room for at least one disruption, replace nodes in waves, watch. Follow-up: "Why is <code>minAvailable</code> equal to <code>replicas</code> wrong?" No Pod may be evicted, so drain stalls. Common mistake: believing a surge node unblocks it.</p>
<p><strong>1–2 years — "What are node groups for?"</strong> Sample answer: to scale and upgrade identical nodes together, and to separate needs (high memory, GPU, system Pods). Follow-up: "How does a Pod reach the right group?" Node labels with nodeSelector/affinity, plus taints and tolerations (section 4). Common mistake: adding only a toleration and expecting it to <em>pull</em> the Pod there.</p>
<p><strong>3+ years — "Automated mode or self-managed nodes?"</strong> Sample answer: ask for requirements first (OS access, special DaemonSets, GPUs, on-call staff, budget), then state the trade-off: automation removes work and also removes control. Follow-up: "How would you know you chose well?" Cost per team, hours spent operating, failed upgrades. Common mistake: naming a "best" provider without asking about context.</p>

<h3>📦 Lesson files</h3>
<p>The three YAML files are printed in sections 5 and 8: <code>k8s/labflow.yaml</code>, <code>nhom-node.yaml</code>, <code>chi-phi.yaml</code>. Four programs (<code>01-manifest.mjs</code> needs <code>kubectl</code> installed):</p>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
console.log('--- kubectl (chỉ phía máy, không cần cụm) ---');
process.stdout.write(execFileSync('kubectl', ['create', 'namespace', 'bai-10-1', '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } }));</code></pre>
<p><code>02-ai-lo.mjs</code></p>
<pre><code class="language-javascript">// "Who does this job" table, condensed from the three providers' docs (read 9 Dec 2026)
const viec = [
  // [job, self-built, managed + node group, automated mode (Auto Mode / Autopilot / Automatic)]
  ['API server, etcd chạy và được vá',        'bạn', 'hãng', 'hãng'],
  ['Bấm nâng cấp control plane',              'bạn', 'tuỳ cấu hình', 'phần lớn tự động'],
  ['Ra bản ảnh node đã vá',                   'bạn', 'hãng', 'hãng'],
  ['Đưa bản vá đó lên node đang chạy',        'bạn', 'tuỳ cấu hình', 'phần lớn hãng'],
  ['Cài, nâng add-on (CNI, CoreDNS, CSI…)',   'bạn', 'tuỳ hãng và add-on', 'phần lớn hãng'],
  ['request/limit, probe, PDB của app',       'bạn', 'bạn', 'bạn'],
  ['Ảnh container và mã của app',             'bạn', 'bạn', 'bạn'],
  ['RBAC: ai được làm gì trong cụm',          'bạn', 'bạn', 'bạn'],
  ['Sao lưu dữ liệu, tập khôi phục',          'bạn', 'bạn', 'bạn'],
];
const cot = ['tự dựng', 'nhóm node', 'tự động'];
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS');
const chon = process.argv[2] ?? 'nhom';
const i = { tu: 1, nhom: 2, auto: 3 }[chon];
if (!i) { console.log('Dùng: node 02-ai-lo.mjs tu|nhom|auto'); process.exit(1); }
console.log(&#96;Cách chạy: &#36;{cot[i - 1]}&#96;);
for (const v of viec) console.log(&#96;- &#36;{v[0]}: &#36;{v[i]}&#96;);
console.log(&#96;Số dòng ghi "bạn": &#36;{viec.filter((v) =&gt; v[i] === 'bạn').length}/&#36;{viec.length}&#96;);</code></pre>
<p><code>03-nang-node.mjs</code></p>
<pre><code class="language-javascript">// Upgrade a node group: cordon → drain (via the Eviction API, honours the PDB) → replace the node
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
const cfg = yaml.load(fs.readFileSync(&#96;&#36;{D}/nhom-node.yaml&#96;, 'utf8'));
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const pdb = docs.find((d) =&gt; d.kind === 'PodDisruptionBudget');
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseInt(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const req = dep.spec.template.spec.containers[0].resources.requests;
const alloc = cfg.nhomNode.allocatable;
const sucChua = Math.min(Math.floor(mCPU(alloc.cpu) / mCPU(req.cpu)), Math.floor(MiB(alloc.memory) / MiB(req.memory)));
const replicas = Number(process.env.REPLICAS ?? dep.spec.replicas);
const minAvail = Number(process.env.MIN_AVAILABLE ?? pdb.spec.minAvailable);
const surge = Number(process.env.SURGE ?? cfg.nangCap.maxSurge);
const dot = cfg.nangCap.maxUnavailable;

let ten = 0;
const node = (moi) =&gt; ({ ten: &#96;node-&#36;{++ten}&#96;, moi, cordon: false, pod: 0 });
let ds = Array.from({ length: cfg.nhomNode.soNode }, () =&gt; node(false));
let cho = 0; // number of Pending Pods
const xep = () =&gt; {
  while (cho &gt; 0) {
    const ung = ds.filter((n) =&gt; !n.cordon &amp;&amp; n.pod &lt; sucChua).sort((a, b) =&gt; a.pod - b.pod)[0];
    if (!ung) break;
    ung.pod++; cho--;
  }
};
const sanSang = () =&gt; ds.reduce((s, n) =&gt; s + n.pod, 0);
const anh = () =&gt; ds.map((n) =&gt; &#96;&#36;{n.ten}&#36;{n.moi ? '(mới)' : ''}=&#36;{n.pod}&#96;).join(' ');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions');
console.log(&#96;replicas=&#36;{replicas} minAvailable=&#36;{minAvail} surge=&#36;{surge} | mỗi node chứa tối đa &#36;{sucChua} Pod&#96;);
cho = replicas; xep();
console.log(&#96;ban đầu: &#36;{anh()} | Pending=&#36;{cho}&#96;);
for (let k = 0; k &lt; surge; k++) ds.push(node(true));
if (surge) console.log(&#96;thêm &#36;{surge} node bản mới TRƯỚC: &#36;{anh()}&#96;);
const cu = ds.filter((n) =&gt; !n.moi);
let ket = false;
for (let i = 0; i &lt; cu.length &amp;&amp; !ket; i += dot) {
  for (const n of cu.slice(i, i + dot)) {
    n.cordon = true;
    console.log(&#96;cordon + drain &#36;{n.ten} (đang giữ &#36;{n.pod} Pod)&#96;);
    while (n.pod &gt; 0) {
      if (sanSang() - 1 &lt; minAvail) {
        console.log(&#96;  TỪ CHỐI đuổi: còn &#36;{sanSang()} Pod sẵn sàng, đuổi thêm là dưới &#36;{minAvail}&#96;);
        ket = true; break;
      }
      n.pod--; cho++;
      console.log(&#96;  đuổi 1 Pod → sẵn sàng &#36;{sanSang()}&#96;);
      xep();
      console.log(&#96;  xếp lại   → sẵn sàng &#36;{sanSang()}, Pending=&#36;{cho}&#96;);
    }
    if (ket) break;
    ds = ds.filter((x) =&gt; x !== n);
    if (!surge) ds.push(node(true));
    xep();
    console.log(&#96;  bỏ &#36;{n.ten}: &#36;{anh()} | Pending=&#36;{cho}&#96;);
  }
}
console.log(ket ? 'KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý' : &#96;KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng &#36;{sanSang()}/&#36;{replicas}&#96;);</code></pre>
<p><code>04-hoa-don.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/chi-phi.yaml&#96;, 'utf8'));
const g = c.giaGiaDinh, u = c.cum, h = c.gioMoiThang;
const usd = (x) =&gt; x.toFixed(2).padStart(8);
const tinh = (ten, phi) =&gt; {
  const dong = [
    ['control plane (giá thật EKS)', u.soCum * phi * h],
    ['node (giả định)', u.soCum * u.soNode * g.nodeMoiGio * h],
    ['load balancer (giả định)', u.soCum * u.soLoadBalancer * g.loadBalancerMoiThang],
    ['ổ đĩa (giả định)', u.soCum * u.diaGiB * g.diaMoiGiBThang],
    ['dữ liệu ra mạng (giả định)', u.soCum * u.raMangGiB * g.raMangMoiGiB],
  ];
  console.log(&#96;== &#36;{ten} ==&#96;);
  for (const [t, v] of dong) console.log(&#96;&#36;{usd(v)}  &#36;{t}&#96;);
  console.log(&#96;&#36;{usd(dong.reduce((s, d) =&gt; s + d[1], 0))}  TỔNG mỗi tháng (USD)&#96;);
};
console.log(&#96;MÔ PHỎNG phép tính hoá đơn — &#36;{u.soCum} cụm × &#36;{u.soNode} node × &#36;{h} giờ&#96;);
tinh('phiên bản còn hỗ trợ chuẩn', c.phiControlPlane.eksHoTroChuan);
tinh('để quá hạn, sang hỗ trợ mở rộng', c.phiControlPlane.eksHoTroMoRong);</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>03-nang-node.mjs</code>. <code>node-2</code> starts with 1 Pod: explain why it holds 2 when its turn comes, and which Pod therefore moves twice.</li><li>Run it with <code>REPLICAS=5 MIN_AVAILABLE=4</code>. Predict the result, then compare.</li><li>On kind, apply <code>k8s/labflow.yaml</code>, drain <code>labflow-worker</code>, then uncordon.</li><li>In <code>chi-phi.yaml</code>, set <code>soCum</code> to 3, replace a made-up price with one from an official pricing page (note the date), and run <code>04-hoa-don.mjs</code>.</li><li>Write 4 lines: which cuongthai.com chores a managed cluster would do, and which it would not.</li></ol><p><strong>Done when:</strong> step 2 prints the <code>KẾT QUẢ: xong</code> (finished) line with <code>5/5</code>; in step 3 the Deployment returns to full strength; in step 4 any one line matches your hand calculation; step 5 has at least one "not done for you".</p></div>
<h4>✅ Answers for steps 1 and 2 (read after you have tried)</h4>
<p><strong>Step 1.</strong> The start is <code>node-1=2 node-2=1 node-3=1</code>. While <code>node-1</code> drains, the simulation puts each replacement Pod on the node with the fewest Pods: the first goes to <code>node-2</code> (a tie with <code>node-3</code>, so the earlier node wins), the second to <code>node-3</code>. That is why <code>node-2</code> holds 2 when its turn comes. The copy that just moved from <code>node-1</code> to <code>node-2</code> is evicted again when <code>node-2</code> drains: that is the one moved twice. The copy that went to <code>node-3</code> gets the same treatment in the last round. (Strictly, each "move" deletes a Pod and creates a new one with a different name; the simulation only counts Pods, so you infer this from the numbers.)</p>
<p><strong>Step 2.</strong> With 5 copies and <code>minAvailable=4</code>, only 1 Pod can be evicted at a time (5→4, exactly the threshold). The replacement becomes ready, the count returns to 5, and only then is the next one evicted. Nothing is refused and it ends at 5/5:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=5 minAvailable=4 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=2 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-1: node-2=3 node-3=2 node-4(mới)=0 | Pending=0
cordon + drain node-2 (đang giữ 3 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-2: node-3=3 node-4(mới)=2 node-5(mới)=0 | Pending=0
cordon + drain node-3 (đang giữ 3 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-3: node-4(mới)=3 node-5(mới)=2 node-6(mới)=0 | Pending=0
KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng 5/5</div>
<p>Clean up with <code>kubectl delete namespace bai-10-1</code> on kind. You will reuse this cost sheet in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">chapter 10 lab</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Managed Kubernetes</span><span class="v">The provider runs part of the cluster and you pay to use it.</span></div><div class="kv"><span class="k">Control plane</span><span class="v">API server, etcd, scheduler, controller manager.</span></div><div class="kv"><span class="k">Node pool / node group</span><span class="v">Identically configured nodes managed together.</span></div><div class="kv"><span class="k">Cordon</span><span class="v">Mark a node as closed to new Pods.</span></div><div class="kv"><span class="k">Drain</span><span class="v">Evict Pods from a node in a controlled way.</span></div><div class="kv"><span class="k">Surge</span><span class="v">Create a new node before removing an old one.</span></div><div class="kv"><span class="k">Extended support</span><span class="v">Longer patching for an old version, usually at extra cost.</span></div><div class="kv"><span class="k">Allocatable</span><span class="v">What a node can really give to Pods.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>The provider runs the control plane; apps, permissions, data, probes and PDBs stay yours.</li><li>"Managed node group" does not mean nodes patch themselves; check who presses the button.</li><li>A node upgrade is cordon, drain, replace; an over-strict PDB blocks it and surge does not help.</li><li>Versions expire; being late can cost extra or get you auto-upgraded.</li><li>The bill has many lines, and deleting the cluster may not remove them all.</li><li>One VPS is still enough for many small projects.</li></ul>

<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Amazon EKS — Managed node groups</span><span class="lc-sub">What AWS does and what you do with a node group.</span></span></a>
<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" target="_blank" rel="noopener"><span class="lc-ico">📅</span><span class="lc-body"><span class="lc-title">Amazon EKS — Version lifecycle</span><span class="lc-sub">End dates for standard and extended support.</span></span></a>
<a class="link-card" href="https://cloud.google.com/kubernetes-engine/docs/concepts/shared-responsibility" target="_blank" rel="noopener"><span class="lc-ico">🤝</span><span class="lc-body"><span class="lc-title">GKE — Shared responsibility</span><span class="lc-sub">Google's jobs and the customer's jobs.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/support-policies" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">AKS — Support policies</span><span class="lc-sub">What is supported and what makes a cluster unsupported.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">Kubernetes — Safely drain a node</span><span class="lc-sub">Drain, PDB and uncordon in the source documentation.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.1 · Kubernetes được quản lý</span>
<h2>Cụm “được quản lý” là thuê người trông bộ não của cụm, không phải thuê người trông ứng dụng của bạn</h2>
<p class="lead">EKS (của AWS), GKE (của Google) và AKS (của Microsoft Azure) đều quảng cáo là họ lo Kubernetes hộ bạn. Học xong, bạn chỉ ra được họ lo đúng phần nào, phần nào vẫn của bạn, một lần nâng cấp node diễn ra thế nào và hoá đơn gồm những dòng gì.</p>
<p>Phần gõ lệnh cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Các chương trình Node chạy được khi chưa có cụm (Node 22.18 trở lên, thêm <code>npm install js-yaml@4</code> ở thư mục gốc). Chép tệp ở mục 📦 vào <code>chay/k8s-10-1-managed/</code> trước khi chạy. <strong>Bạn không cần tạo tài khoản đám mây hay trả đồng nào để học bài này.</strong></p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — chọn nền tảng</a> (so VPS, PaaS, serverless, Kubernetes theo tầng ai lo) và <a href="/courses/cloud-aws/learn?lessonSlug=aws-7-4-so-sanh">Cloud AWS 7.4 — EC2, ECS, EKS hay App Runner</a>: chọn <em>nền tảng nào</em>. Bài này giả sử đã chọn Kubernetes được quản lý, rồi mở nó ra xem bên trong.</p></div>
<p>Trong khoá này, <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">bài 0.2</a> đã dạy các thành phần của cụm, còn <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a> đã dạy PDB và tắt êm. Hôm nay hai thứ đó gặp nhau.</p>

<h3>1. Liên tưởng: mở chi nhánh theo hợp đồng nhượng quyền</h3>
<p><strong>Managed Kubernetes</strong> (Kubernetes được quản lý: hãng đám mây dựng và trông một phần cụm, bạn trả tiền để dùng) giống mở quán theo nhượng quyền. Công ty mẹ lo <strong>văn phòng điều hành</strong>: sổ quy định, người nhận đơn, người phân ca. Bạn vẫn lo <strong>bếp</strong>: thuê bếp, tuyển người, nấu món gì, khoá két ở đâu. Món ăn làm khách đau bụng thì công ty mẹ không chịu thay bạn.</p>
<div class="kv-grid"><div class="kv"><span class="k">Control plane (mặt điều khiển)</span><span class="v">Bộ não của cụm: API server (cửa nhận mọi lệnh), etcd (kho lưu trạng thái), scheduler (chọn node cho Pod), controller manager (chạy các vòng điều hoà).</span></div><div class="kv"><span class="k">Node (máy làm việc)</span><span class="v">Máy chạy Pod của bạn, có kubelet, container runtime và thường có kube-proxy.</span></div><div class="kv"><span class="k">Node group / node pool (nhóm node)</span><span class="v">Một nhóm node cùng cấu hình, tạo, co giãn và nâng cấp chung. EKS gọi là node group, GKE và AKS gọi là node pool.</span></div><div class="kv"><span class="k">Shared responsibility (trách nhiệm chia đôi)</span><span class="v">Bản kê việc nào hãng chịu, việc nào khách chịu.</span></div></div>

<h3>2. Control plane: phần hãng lo thật</h3>
<p>Khi tự dựng cụm, bạn phải giữ etcd không mất dữ liệu, chạy nhiều bản API server, vá lỗi và nâng phiên bản. Với cụm được quản lý, bạn <strong>không SSH vào</strong> những máy đó và không thấy chúng trong <code>kubectl get nodes</code> như node của mình. Bạn chỉ nhận một địa chỉ API.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">Của bạn</span><span class="lz-v">Manifest, ảnh container, dữ liệu, RBAC, NetworkPolicy, request/limit, probe, PDB, theo dõi và sao lưu.</span></div><div class="lz-layer"><span class="lz-k">Chia đôi</span><span class="lz-v">Node (hệ điều hành, kubelet, bản vá, phiên bản) và add-on (phần cắm thêm, giải nghĩa ở mục 3). Ai làm tuỳ hãng và chế độ bạn chọn.</span></div><div class="lz-layer"><span class="lz-k">Của hãng</span><span class="lz-v">API server, etcd, scheduler, controller manager: chạy, vá, thay máy hỏng.</span></div><div class="lz-layer"><span class="lz-k">Của hãng</span><span class="lz-v">Máy vật lý, điện, mạng trung tâm dữ liệu.</span></div></div>
<p>Ví dụ cụ thể theo tài liệu (đọc ngày 09/12/2026):</p>
<ul><li><strong>EKS:</strong> control plane gồm ít nhất hai API server và ba etcd, trải trên ba Availability Zone (vùng sẵn sàng: các cụm trung tâm dữ liệu tách nhau trong một khu vực).</li><li><strong>GKE:</strong> cụm <em>regional</em> (theo khu vực) nhân bản control plane trên nhiều zone. Cụm <em>zonal</em> (theo một zone) có độ sẵn sàng thấp hơn. Cụm Autopilot luôn là regional.</li><li><strong>AKS:</strong> có các bậc Free, Standard, Premium. Bậc Free không có cam kết SLA (thoả thuận mức dịch vụ) kèm bồi hoàn. Bậc Standard có cam kết 99,95% cho API server khi dùng availability zone, 99,9% khi không.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “control plane có SLA nên app của tôi cũng không sập”.</strong> SLA trên nói về <em>API server</em>, tức cửa nhận lệnh. Nó không nói gì về Pod của bạn. Bạn đặt <code>replicas: 1</code>, hoặc dồn mọi node vào một zone, thì app vẫn sập khi cái node hay zone đó hỏng.</p></div>
<p>Góc bảo mật: <a href="https://github.com/kubernetes/kubernetes/issues/71411">CVE-2018-1002105</a> là lỗ hổng leo thang quyền ngay trong API server (công bố 12/2018). Với cụm tự dựng, bạn phải tự nghe tin và tự vá. Với cụm được quản lý, vá API server là việc của hãng. Nhưng một kubeconfig hay khoá đám mây bị lộ thì API server đã vá vẫn mở cửa cho kẻ xấu, vì họ “đúng thẻ từ”. Phòng: không để khoá trong Git, cấp quyền tối thiểu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), và giới hạn ai chạm được địa chỉ API.</p>

<h3>3. Bạn đang ở đâu trong cụm</h3>
<p>Gõ <code>kubectl apply</code> lên cụm được quản lý thì đường đi vẫn y như trên kind. Chỉ khác <em>ai trông từng chặng</em>:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Hãng đám mây + bạn</span><span class="lz-t">Đăng nhập</span><span class="lz-d">kubectl dùng danh tính đám mây của bạn để lấy thẻ vào API server.</span></div><div class="lz-step"><span class="lz-k">Hãng trông</span><span class="lz-t">API server → etcd</span><span class="lz-d">Kiểm quyền, rồi ghi trạng thái mong muốn.</span></div><div class="lz-step"><span class="lz-k">Hãng trông</span><span class="lz-t">controller + scheduler</span><span class="lz-d">Tạo Pod và chọn node.</span></div><div class="lz-step"><span class="lz-k">Node: tuỳ chế độ</span><span class="lz-t">kubelet → runtime</span><span class="lz-d">Kéo ảnh, chạy container, chạy probe.</span></div><div class="lz-step"><span class="lz-k">Add-on lo, bạn trả tiền</span><span class="lz-t">Load balancer, ổ đĩa</span><span class="lz-d">Controller phù hợp, nếu đã có trong cụm, thấy Service kiểu LoadBalancer, Ingress hay PVC thì tạo tài nguyên đám mây thật.</span></div></div>
<p>Chặng cuối là thứ kind không có. Trên kind chưa cài thêm gì, Service kiểu <code>LoadBalancer</code> đứng ở <code>&lt;pending&gt;</code> vì không ai đi tạo bộ cân bằng tải.</p>
<p><strong>Add-on</strong> (phần cắm thêm) là phần mềm chạy trong cụm để Kubernetes dùng được trọn vẹn, không nằm trong bốn thành phần control plane ở mục 1:</p>
<table><thead><tr><th>Add-on</th><th>Làm gì</th></tr></thead><tbody><tr><td>CNI (plugin mạng)</td><td>Cấp địa chỉ IP và nối mạng cho Pod</td></tr><tr><td>CoreDNS</td><td>Phân giải tên Service trong cụm</td></tr><tr><td>kube-proxy</td><td>Chuyển lưu lượng gửi tới Service sang Pod</td></tr><tr><td>CSI driver (trình điều khiển lưu trữ)</td><td>Tạo và gắn ổ đĩa cho PVC</td></tr><tr><td>Controller cho Ingress hoặc Gateway</td><td>Biến luật định tuyến HTTP thành bộ cân bằng tải hay proxy thật</td></tr></tbody></table>
<p>Đừng cho rằng cụm “được quản lý” thì add-on nào cũng có sẵn và tự nâng. Tuỳ hãng và chế độ, bạn có thể phải tự cài hoặc tự nâng. Ví dụ trên EKS <em>không dùng Auto Mode</em>: bạn phải cài Amazon EBS CSI driver thì PVC dùng ổ EBS mới được cấp, thiếu nó PVC đứng ở Pending. Muốn Ingress tạo ra Application Load Balancer thì cần AWS Load Balancer Controller. Việc nâng add-on cũng là của bạn: EKS không tự nâng add-on sau khi bạn nâng phiên bản cụm (<a href="https://docs.aws.amazon.com/eks/latest/userguide/updating-an-add-on.html">tài liệu</a>). EKS Auto Mode thì lo sẵn phần mạng, DNS, ổ EBS và bộ cân bằng tải.</p>
<h4>Hai câu hỏi quyền: bạn là ai, và Pod được gọi gì</h4>
<p><strong>IAM</strong> (Identity and Access Management, quản lý danh tính và quyền truy cập) là hệ thống tài khoản, vai trò và quyền của hãng đám mây. Với cụm được quản lý, IAM thường trả lời câu <em>“bạn là ai”</em> (xác thực). Câu <em>“bạn được làm gì trong cụm”</em> (phân quyền) trả lời bằng RBAC của Kubernetes hoặc bằng cơ chế phân quyền của hãng:</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">IAM của AWS, IAM của Google Cloud hoặc Microsoft Entra ID xác nhận bạn là ai.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền</span><span class="lz-d">RBAC, hoặc EKS access policy, vai trò IAM của GKE, Azure RBAC của AKS.</span></div><div class="lz-step"><span class="lz-k">Kết quả</span><span class="lz-t">Cho hay từ chối</span><span class="lz-d">Ví dụ: được xem Pod ở staging, không được xoá ở production.</span></div></div>
<p>Vì vậy đăng nhập được vào đám mây chưa chắc làm được gì trong cụm: lỗi <code>Forbidden</code> thường là đã nhận ra bạn nhưng chưa cấp quyền.</p>
<p>Chiều còn lại là <strong>Pod gọi dịch vụ đám mây</strong>, ví dụ API cần đọc tệp trong kho đối tượng. Đừng tạo khoá dài hạn rồi nhét vào Secret: khoá đó sống mãi cho tới khi có người thu hồi, lộ là dùng được từ bất cứ đâu. Thay vào đó, gắn ServiceAccount của Pod với một danh tính đám mây, để Pod nhận thông tin đăng nhập ngắn hạn, tự đổi:</p>
<ul><li><strong>EKS:</strong> IRSA (IAM Roles for Service Accounts, vai trò IAM cho ServiceAccount) hoặc EKS Pod Identity (Pod Identity không dùng được cho Pod chạy trên Fargate).</li><li><strong>GKE:</strong> Workload Identity Federation for GKE.</li><li><strong>AKS:</strong> Microsoft Entra Workload ID.</li></ul>
<p>Vẫn cấp quyền tối thiểu: Pod chỉ cần đọc một bucket thì vai trò của nó chỉ đọc bucket đó. RBAC quyết định ServiceAccount được làm gì <em>trong cụm</em>; vai trò đám mây quyết định nó được làm gì <em>ngoài cụm</em>.</p>
<p>Ba lệnh dưới ghi thông tin kết nối vào kubeconfig của bạn (đoạn này không chạy trong bài — cần tài khoản đám mây và một cụm có thật; thay các chữ in hoa):</p>
<pre><code class="language-bash"># EKS
aws eks update-kubeconfig --region REGION --name CLUSTER
# GKE
gcloud container clusters get-credentials CLUSTER --location LOCATION
# AKS
az aks get-credentials --resource-group GROUP --name CLUSTER
# lệnh nào cũng vậy: xem mình đang trỏ vào cụm nào TRƯỚC khi gõ tiếp
kubectl config current-context</code></pre>
<div class="callout danger"><p>Sau lệnh lấy thông tin đăng nhập, <code>kubectl</code> thường trỏ ngay sang cụm vừa thêm. Đó có thể là production của khách hàng. Tập thói quen xem <code>current-context</code> trước mọi lệnh ghi hay xoá (<a href="/courses/kubernetes/learn?lessonSlug=k8s-1-2-kubectl">bài 1.2</a>).</p></div>

<h3>4. Node group: ai vá, ai nâng cấp</h3>
<p>Node là máy ảo tính tiền cho bạn. Mỗi hãng có nhiều mức “làm hộ”:</p>
<table><thead><tr><th>Mức</th><th>EKS</th><th>GKE</th><th>AKS</th></tr></thead><tbody><tr><td>Bạn chọn và chỉnh nhóm node</td><td>Managed node group (hoặc node tự quản)</td><td>Chế độ Standard + node pool</td><td>AKS Standard (kiểu cụm, đối lại AKS Automatic; khác với bậc giá Standard ở mục 2): system pool + user pool</td></tr><tr><td>Hãng lo gần hết node</td><td>Auto Mode; Fargate (mỗi Pod chạy không cần bạn quản máy)</td><td>Chế độ Autopilot</td><td>AKS Automatic</td></tr></tbody></table>
<p>Chữ “managed” trong <em>managed node group</em> dễ gây hiểu lầm. Theo tài liệu của ba hãng:</p>
<ul><li><strong>EKS managed node group:</strong> AWS dựng bản ảnh máy đã vá, còn <em>đưa</em> nó lên nhóm node là việc của bạn. Nâng control plane không tự nâng node theo.</li><li><strong>GKE Standard:</strong> tự nâng cấp và tự sửa node được bật sẵn cho node pool mới. Node ở trạng thái NotReady khoảng 10 phút thì được dựng lại.</li><li><strong>AKS:</strong> Microsoft phát hành ảnh node (hằng tuần), bạn áp bằng tay hoặc bật kênh tự nâng cấp; ảnh cũ quá 90 ngày không còn được hỗ trợ. Không sửa trực tiếp máy ảo trong nhóm tài nguyên <code>MC_…</code> mà AKS tạo ra: tài liệu ghi là không được hỗ trợ.</li></ul>
<p><strong>System pool</strong> của AKS là nhóm node dành cho Pod hệ thống như CoreDNS; app nên nằm ở <strong>user pool</strong>. Giống bếp phụ riêng cho việc nội bộ, để một món bán chạy không làm tê liệt cả quán.</p>
<p>Chương trình sau in bảng chia việc rút gọn. Đổi tham số <code>tu</code> (tự dựng), <code>nhom</code> (nhóm node), <code>auto</code> (tự động) để so:</p>
<pre><code class="language-bash">node chay/k8s-10-1-managed/02-ai-lo.mjs nhom</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS
Cách chạy: nhóm node
- API server, etcd chạy và được vá: hãng
- Bấm nâng cấp control plane: tuỳ cấu hình
- Ra bản ảnh node đã vá: hãng
- Đưa bản vá đó lên node đang chạy: tuỳ cấu hình
- Cài, nâng add-on (CNI, CoreDNS, CSI…): tuỳ hãng và add-on
- request/limit, probe, PDB của app: bạn
- Ảnh container và mã của app: bạn
- RBAC: ai được làm gì trong cụm: bạn
- Sao lưu dữ liệu, tập khôi phục: bạn
Số dòng ghi "bạn": 4/9</div>
<pre><code class="language-bash">node chay/k8s-10-1-managed/02-ai-lo.mjs auto</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS
Cách chạy: tự động
- API server, etcd chạy và được vá: hãng
- Bấm nâng cấp control plane: phần lớn tự động
- Ra bản ảnh node đã vá: hãng
- Đưa bản vá đó lên node đang chạy: phần lớn hãng
- Cài, nâng add-on (CNI, CoreDNS, CSI…): phần lớn hãng
- request/limit, probe, PDB của app: bạn
- Ảnh container và mã của app: bạn
- RBAC: ai được làm gì trong cụm: bạn
- Sao lưu dữ liệu, tập khôi phục: bạn
Số dòng ghi "bạn": 4/9</div>
<p>Đây là bảng tóm tắt để học, không phải hợp đồng: chi tiết đổi theo cấu hình từng cụm. Điểm cần nhớ là bốn dòng cuối <strong>không chế độ nào làm hộ</strong>. Dòng add-on ghi “phần lớn hãng” ở chế độ tự động chỉ nói về add-on hãng cung cấp; thứ bạn tự cài thêm vẫn do bạn nâng.</p>
<h4>Nhóm node co giãn thế nào</h4>
<p>HPA (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>) chỉ thêm <em>Pod</em>, không thêm máy. Khi các node hết chỗ, Pod mới đứng ở <code>Pending</code>. Muốn có thêm node, cụm cần Cluster Autoscaler, Karpenter hoặc chế độ tự động của hãng. Với Cluster Autoscaler, mỗi nhóm node có số tối thiểu và tối đa (min/max), chạm max thì Pod vẫn Pending; Karpenter đặt giới hạn theo cách riêng. Các bộ này tính theo <strong>request</strong> của Pod, không theo mức CPU đang dùng thật: request khai quá thấp thì node bị nhồi chật, quá cao thì bạn trả tiền cho chỗ trống.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Tải tăng</span><span class="lz-d">HPA nâng số replicas.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Hết chỗ</span><span class="lz-d">Không node nào còn đủ request, Pod Pending.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Thêm node</span><span class="lz-d">Bộ co giãn node tạo máy mới, nếu chưa chạm giới hạn.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Xếp Pod</span><span class="lz-d">Scheduler đặt Pod đang chờ lên máy mới.</span></div></div>
<h4>Pod vào nhóm node nào</h4>
<p>Giả sử có thêm một nhóm node nhiều bộ nhớ, chỉ muốn dành cho việc xử lý báo cáo. Có hai chiều:</p>
<table><thead><tr><th>Công cụ</th><th>Đặt ở đâu</th><th>Tác dụng</th></tr></thead><tbody><tr><td>Nhãn node + <code>nodeSelector</code> hoặc node affinity</td><td>Nhãn trên node, điều kiện trên Pod</td><td>Pod <em>chọn</em> node. <code>nodeSelector</code> là khớp nhãn đơn giản; affinity viết được điều kiện phong phú hơn, kể cả “ưu tiên nhưng không bắt buộc”</td></tr><tr><td>Taint (vết đánh dấu để xua)</td><td>Trên node</td><td>Node <em>đẩy</em> Pod ra. <code>NoSchedule</code> chặn Pod mới; <code>NoExecute</code> đuổi cả Pod đang chạy</td></tr><tr><td>Toleration (sự chịu được)</td><td>Trên Pod</td><td>Cho phép Pod được vào hoặc ở lại node có taint đó. Không kéo Pod về</td></tr></tbody></table>
<p>Hình dung phòng riêng: taint là biển “không phận sự miễn vào”, toleration là thẻ cho phép vào, còn <code>nodeSelector</code> là lời dặn “anh phải làm ở phòng đó”. Có thẻ mà không có lời dặn thì người ta vẫn có thể ngồi phòng khác. Đoạn dưới đặt trong <code>spec.template.spec</code> của Deployment (minh hoạ, không chạy trong bài):</p>
<pre><code class="language-yaml"># Giả sử node của nhóm đã có:
#   label:  pool=memory
#   taint:  dedicated=memory:NoSchedule
# Phần thêm vào Pod: nodeSelector để chọn, toleration để được phép vào
nodeSelector:
  pool: memory
tolerations:
  - key: dedicated
    operator: Equal
    value: memory
    effect: NoSchedule</code></pre>
<p>Chỉ có <code>tolerations</code>: Pod vẫn có thể rơi vào node thường. Chỉ có <code>nodeSelector</code>: Pod bị taint chặn và đứng ở Pending. Cần cả hai thì Pod báo cáo vào đúng nhóm, còn Pod khác bị giữ ở ngoài.</p>

<h3>5. Một lần nâng cấp node, từng bước</h3>
<p>Nâng node thường là <em>thay máy</em>, không phải sửa máy tại chỗ. Giống sửa từng gian bếp: dán biển “không nhận đơn mới” (<strong>cordon</strong>), mời các tổ bếp dời đi (<strong>drain</strong>), rồi phá gian cũ.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">cordon</div><div class="lz-nsub">Node bị đánh dấu không nhận Pod mới.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">drain</div><div class="lz-nsub">Xin đuổi từng Pod qua Eviction API. PDB có thể từ chối. Pod của DaemonSet (mỗi node một bản) được bỏ qua.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Pod thay thế</div><div class="lz-nsub">ReplicaSet thấy thiếu bản, scheduler xếp Pod mới lên node khác.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thay node</div><div class="lz-nsub">Máy cũ bị xoá, máy bản mới vào cụm.</div></div></div></div>
<p>Đây là LabFlow API của bài (ảnh <code>nginx:1.27</code> đóng thế cho API thật): 4 bản, PDB đòi ít nhất 3 bản sẵn sàng. Nó nằm ở namespace riêng <code>bai-10-1</code> để không đụng dự án bạn đang xây.</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  replicas: 4
  selector:
    matchLabels:
      app: labflow-api
  strategy:
    type: RollingUpdate
    rollingUpdate:
      maxSurge: 1
      maxUnavailable: 0
  template:
    metadata:
      labels:
        app: labflow-api
    spec:
      containers:
        - name: api
          image: nginx:1.27
          ports:
            - containerPort: 80
          readinessProbe:
            httpGet:
              path: /
              port: 80
          resources:
            requests:
              cpu: 250m
              memory: 256Mi
            limits:
              memory: 256Mi
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  minAvailable: 3
  selector:
    matchLabels:
      app: labflow-api
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
  namespace: bai-10-1
spec:
  type: LoadBalancer
  selector:
    app: labflow-api
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p>Còn đây là giả định về nhóm node. <strong>Allocatable</strong> là phần tài nguyên node thật sự dành được cho Pod, nhỏ hơn cấu hình máy vì hệ điều hành và kubelet cũng cần ăn.</p>
<pre><code class="language-yaml"># Giả định cho mô phỏng, KHÔNG phải API của hãng nào
nhomNode:
  ten: app
  soNode: 3
  allocatable:
    cpu: 1000m
    memory: 3Gi
nangCap:
  maxSurge: 0
  maxUnavailable: 1</code></pre>
<pre><code class="language-bash">node chay/k8s-10-1-managed/01-manifest.mjs
node chay/k8s-10-1-managed/03-nang-node.mjs</code></pre>
<div class="out">đọc được: Deployment/labflow-api
đọc được: PodDisruptionBudget/labflow-api
đọc được: Service/labflow-api
--- kubectl (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: Namespace
metadata:
  name: bai-10-1
spec: {}
status: {}</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=3 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-1: node-2=2 node-3=2 node-4(mới)=0 | Pending=0
cordon + drain node-2 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-2: node-3=2 node-4(mới)=2 node-5(mới)=0 | Pending=0
cordon + drain node-3 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  đuổi 1 Pod → sẵn sàng 3
  xếp lại   → sẵn sàng 4, Pending=0
  bỏ node-3: node-4(mới)=2 node-5(mới)=2 node-6(mới)=0 | Pending=0
KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng 4/4</div>
<p>Đọc ba điều. Một: số bản sẵn sàng không bao giờ xuống dưới 3. Hai: có Pod bị dời <em>hai lần</em>, vì lần đầu nó đáp xuống một node cũ sắp đến lượt. Ba: node cuối cùng đứng trống, vì Kubernetes không tự chia lại Pod đang chạy.</p>
<p>Mô phỏng bỏ qua thời gian: nó coi Pod mới sẵn sàng ngay, không có DaemonSet, không có zone, không có lỗi kéo ảnh. Trên cụm thật, drain phải chờ Pod mới qua readiness probe.</p>

<h3>6. Nếu PDB không cho đuổi thì sao</h3>
<p>Một bạn muốn “an toàn tuyệt đối” nên đặt <code>minAvailable: 4</code> cho 4 bản. Chạy lại bằng biến môi trường:</p>
<pre><code class="language-bash">MIN_AVAILABLE=4 node chay/k8s-10-1-managed/03-nang-node.mjs
MIN_AVAILABLE=4 SURGE=1 node chay/k8s-10-1-managed/03-nang-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=4 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  TỪ CHỐI đuổi: còn 4 Pod sẵn sàng, đuổi thêm là dưới 4
KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=4 minAvailable=4 surge=1 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=1 node-3=1 | Pending=0
thêm 1 node bản mới TRƯỚC: node-1=2 node-2=1 node-3=1 node-4(mới)=0
cordon + drain node-1 (đang giữ 2 Pod)
  TỪ CHỐI đuổi: còn 4 Pod sẵn sàng, đuổi thêm là dưới 4
KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý</div>
<p><strong>Surge</strong> (thêm node mới trước khi bỏ node cũ) cho bạn thêm chỗ đặt Pod, nhưng không thêm Pod. PDB đòi 4 trên 4 bản thì không Pod nào được phép rời đi, có thêm bao nhiêu node cũng vậy. Sửa bằng cách tăng <code>replicas</code> hoặc hạ <code>minAvailable</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy nâng cấp kẹt liền bấm “force”.</strong> Theo tài liệu EKS, cập nhật managed node group tôn trọng PDB; Pod không rời node trong 15 phút thì lần nâng cấp thất bại với lỗi <code>PodEvictionFailure</code>. Chế độ force thì <em>không</em> tôn trọng PDB: nâng được, nhưng đúng thứ PDB bảo vệ bị đạp qua. Cũng theo trang đó, giảm số node mong muốn của nhóm không tôn trọng PDB.</p></div>
<p>Tự thử trên kind. Cordon và drain là lệnh Kubernetes thường, nên tập được không cần đám mây:</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace bai-10-1
kubectl apply -f chay/k8s-10-1-managed/k8s/labflow.yaml
kubectl -n bai-10-1 rollout status deployment/labflow-api
kubectl -n bai-10-1 get pods -o wide
kubectl -n bai-10-1 get pdb
kubectl -n bai-10-1 get service
kubectl drain labflow-worker --ignore-daemonsets --delete-emptydir-data --timeout=120s
kubectl -n bai-10-1 rollout status deployment/labflow-api
kubectl -n bai-10-1 get deployment labflow-api
kubectl -n bai-10-1 get pods -o wide
kubectl get nodes
kubectl uncordon labflow-worker</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trước drain, 4 Pod Running và READY 1/1; PDB cho phép gián đoạn 1; cột EXTERNAL-IP của Service là <code>&lt;pending&gt;</code>. Trong lúc drain có thể thấy thông báo đuổi bị từ chối rồi thử lại. Sau drain, <code>rollout status</code> chờ Pod thay thế sẵn sàng rồi mới trả về; <code>get deployment</code> ghi READY 4/4; cả 4 Pod nằm ở <code>labflow-worker2</code>; <code>get nodes</code> cho thấy <code>labflow-worker</code> có trạng thái kèm SchedulingDisabled (còn nguyên tới khi uncordon). <strong>Đạt khi:</strong> drain kết thúc không lỗi và Deployment vẫn đủ 4/4. Nếu Pod mới Pending, đọc phần Events của <code>describe pod</code> (máy bạn thiếu tài nguyên thì giảm <code>replicas</code> còn 2 và <code>minAvailable</code> còn 1).</p></div>
<p>Drain đuổi <em>mọi</em> Pod trên node, ở mọi namespace, kể cả Pod của dự án bạn. Cơ sở dữ liệu dùng ổ <em>cục bộ</em> trên node đó (như local-path của kind) sẽ Pending cho tới khi uncordon, vì dữ liệu không đi theo sang máy khác. Ổ mạng trên đám mây (EBS, Persistent Disk, Azure Disk) thường tháo ra và gắn lại được sang node khác, thường phải cùng zone; trong lúc chuyển, cơ sở dữ liệu một bản vẫn gián đoạn. Pod tạo lẻ (không có controller) làm drain từ chối chạy. Vì drain xoá Pod thật, chỉ tập trên cụm kind của bạn. <code>--delete-emptydir-data</code> chấp nhận mất dữ liệu trong thư mục tạm <code>emptyDir</code>.</p>

<h3>7. Phiên bản: cái đồng hồ không dừng</h3>
<p>Dự án Kubernetes vá mỗi bản minor khoảng một năm (<a href="https://kubernetes.io/releases/">trang releases</a>). Hãng đám mây có lịch riêng:</p>
<table><thead><tr><th>Hãng</th><th>Hỗ trợ (theo tài liệu đọc 09/12/2026)</th><th>Hết hạn thì sao</th></tr></thead><tbody><tr><td>EKS</td><td>14 tháng chuẩn + 12 tháng mở rộng (tính thêm tiền)</td><td>Mặc định chuyển sang mở rộng; hết cả mở rộng thì control plane bị tự nâng, node group không tự nâng theo</td></tr><tr><td>GKE</td><td>Ít nhất 14 tháng chuẩn; kênh Extended kéo dài tới 24 tháng (có phí)</td><td>Nâng cấp theo release channel (kênh phát hành: Rapid, Regular, Stable, Extended)</td></tr><tr><td>AKS</td><td>Ba bản minor GA mới nhất; có gói hỗ trợ dài hạn (LTS) phải đăng ký</td><td>Qua thời gian ân hạn có thể bị tự nâng; đọc trang chính sách trước</td></tr></tbody></table>
<p>Ví dụ đang diễn ra: theo lịch của EKS, bản <strong>1.34 hết hỗ trợ chuẩn ngày 02/12/2026</strong>, tức một tuần trước ngày soạn bài. <code>kubectl</code> trên máy soạn cũng là 1.34.1.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trước</span><span class="lz-t">Đọc ghi chú phát hành</span><span class="lz-d">Tìm API bị gỡ, nhãn đổi tên, add-on (mục 3) cần nâng.</span></div><div class="lz-step"><span class="lz-k">Thử</span><span class="lz-t">Nâng staging trước</span><span class="lz-d">Chạy smoke test (bài kiểm nhanh các đường chính).</span></div><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Nâng control plane</span><span class="lz-d">Từng bản minor một.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Nâng add-on và node</span><span class="lz-d">Node không được mới hơn control plane. Xem add-on nào hãng tự nâng, add-on nào bạn phải nâng.</span></div><div class="lz-step"><span class="lz-k">Sau</span><span class="lz-t">Theo dõi</span><span class="lz-d">Lỗi, độ trễ, Pod khởi động lại.</span></div></div>
<p>Đừng tính chuyện “nâng hỏng thì lùi”. EKS có cho lùi một bản minor trong 7 ngày, kèm điều kiện; đó là tính năng riêng, không phải nút hoàn tác chung của Kubernetes.</p>
<p>Hai sự cố thật dưới đây không dùng để chê dịch vụ managed nào, nhưng bài học của chúng áp cho mọi cụm:</p>
<ul><li><strong>Reddit, 14/03/2023</strong> (<a href="https://k8s.af/">liệt kê ở k8s.af</a>): sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24, vì cấu hình mạng Calico chọn node theo nhãn <code>node-role.kubernetes.io/master</code> không còn ở 1.24. Hãng nâng control plane hộ bạn cũng không sửa được cấu hình <em>của bạn</em>.</li><li><strong>Datadog, 08/03/2023</strong> (<a href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/">blog chính thức</a>): bản cập nhật bảo mật systemd tự áp lên nhiều máy ảo, xoá các route do Cilium quản lý, làm mất kết nối giữa các node. Bài học: tự động cập nhật cũng là một lần thay đổi; cần biết nó chạy lúc nào và đi từng đợt.</li></ul>

<h3>8. Chi phí: đọc hoá đơn theo dòng</h3>
<p>Phí control plane chỉ là một dòng. Bạn còn trả node (kể cả lúc rảnh), load balancer, ổ đĩa, địa chỉ IP công khai, dữ liệu đi ra, log và chỉ số.</p>
<table><thead><tr><th>Hãng</th><th>Cách tính phần Kubernetes</th></tr></thead><tbody><tr><td>EKS</td><td>0,10 USD mỗi cụm mỗi giờ khi còn hỗ trợ chuẩn; 0,60 USD khi sang hỗ trợ mở rộng (<a href="https://aws.amazon.com/eks/pricing/">trang giá</a>, đọc 09/12/2026). Máy EC2, ổ đĩa tính riêng. Auto Mode thu thêm phí trên giá máy; Fargate tính theo vCPU và bộ nhớ của Pod.</td></tr><tr><td>GKE</td><td>Autopilot với Pod thông thường tính theo Pod, chọn phần cứng riêng thì tính theo node. Phí quản lý cụm và ưu đãi: xem tại <a href="https://cloud.google.com/kubernetes-engine/pricing">trang giá</a> (bài không chép vì không đọc được bảng giá lúc soạn).</td></tr><tr><td>AKS</td><td>Bậc Free không thu phí quản lý cụm; Standard và Premium có thu. Node luôn tính tiền như máy ảo. Xem số tại <a href="https://azure.microsoft.com/en-us/pricing/details/kubernetes-service/">trang giá</a>.</td></tr></tbody></table>
<p>Chương trình sau cộng thử một tháng. <strong>Chỉ dòng control plane là giá thật của EKS; mọi giá khác là giả định để tập tính.</strong></p>
<pre><code class="language-yaml">gioMoiThang: 730
# Phí control plane (USD/cụm/giờ): đọc trang giá Amazon EKS ngày 09/12/2026
phiControlPlane:
  eksHoTroChuan: 0.10
  eksHoTroMoRong: 0.60
# Các dòng dưới là GIÁ GIẢ ĐỊNH để tập tính: thay bằng giá bạn đọc được
giaGiaDinh:
  nodeMoiGio: 0.05
  loadBalancerMoiThang: 20
  diaMoiGiBThang: 0.10
  raMangMoiGiB: 0.09
cum:
  soCum: 1
  soNode: 3
  soLoadBalancer: 1
  diaGiB: 60
  raMangGiB: 100</code></pre>
<pre><code class="language-bash">node chay/k8s-10-1-managed/04-hoa-don.mjs</code></pre>
<div class="out">MÔ PHỎNG phép tính hoá đơn — 1 cụm × 3 node × 730 giờ
== phiên bản còn hỗ trợ chuẩn ==
   73.00  control plane (giá thật EKS)
  109.50  node (giả định)
   20.00  load balancer (giả định)
    6.00  ổ đĩa (giả định)
    9.00  dữ liệu ra mạng (giả định)
  217.50  TỔNG mỗi tháng (USD)
== để quá hạn, sang hỗ trợ mở rộng ==
  438.00  control plane (giá thật EKS)
  109.50  node (giả định)
   20.00  load balancer (giả định)
    6.00  ổ đĩa (giả định)
    9.00  dữ liệu ra mạng (giả định)
  582.50  TỔNG mỗi tháng (USD)</div>
<p>Phép tính kiểm lại được: 730 giờ × 0,10 = 73 USD; × 0,60 = 438 USD. Chỉ vì <em>để trễ nâng cấp</em>, một cụm tốn thêm 365 USD mỗi tháng. Sửa <code>soCum: 3</code> (dev, staging, production tách cụm) rồi chạy lại để thấy phí nhân lên.</p>
<div class="callout warn"><p>Xoá cụm chưa chắc xoá hết tiền. Tài liệu xoá cụm của EKS dặn <a href="https://docs.aws.amazon.com/eks/latest/userguide/delete-cluster.html">xoá các Service có địa chỉ ngoài trước</a> để load balancer được giải phóng; Ingress không xoá thì load balancer của nó còn lại (Auto Mode có quy định riêng). Ổ đĩa tạo từ PVC cũng nên kiểm riêng, nhất là khi StorageClass để chế độ giữ lại (<code>Retain</code>). Học thử trên đám mây thì đặt cảnh báo ngân sách trước, xong thì mở trang hoá đơn kiểm lại. AKS có lệnh dừng cụm (<code>az aks stop</code>) để tiết kiệm tiền máy, nhưng dừng không phải là xoá.</p></div>
<p>Tổng chi phí thật, kể cả công người vận hành, là chủ đề của <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">bài 10.2</a>.</p>

<h3>9. cuongthai.com có cần không</h3>
<p>Hiện cuongthai.com là Docker Compose trên một VPS. Cụm được quản lý sẽ thay được vài việc làm tay: tráo container (Deployment cập nhật dần), khởi động lại khi chết, chặn bản chưa sẵn sàng (readiness probe). Nhưng nó không tự viết smoke test cho bạn, không sao lưu PostgreSQL hộ, và thêm một việc mới: nâng cấp cụm theo lịch.</p>
<div class="note-ct"><p>Sự cố thật ngày 18/08/2026: dựng ảnh backend bằng nhầm Dockerfile, backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Trên EKS, GKE hay AKS, hãng vẫn sẽ chạy đúng cái ảnh hỏng đó. Thứ chặn được là readiness probe cùng cập nhật dần do <em>bạn</em> cấu hình: Pod mới không sẵn sàng thì Pod cũ chưa bị thay hết.</p></div>
<p><strong>Một VPS vẫn đủ khi:</strong> một hai người vận hành, chịu được vài phút gián đoạn khi máy hỏng, tải vừa một máy. <strong>Đáng cân nhắc cụm được quản lý khi:</strong> nhiều service, nhiều đội, cần sống qua việc mất một node, và có người nhận việc nâng cấp.</p>

<h3>10. Ở công ty làm thế nào</h3>
<ul><li>Cụm và node group được khai bằng mã (Terraform, học ở <a href="/courses/infrastructure-as-code">khoá IaC</a>, hiện còn khung), review qua Git, không bấm tay trên console.</li><li>Production và staging tách cụm hoặc ít nhất tách namespace; staging nâng phiên bản trước.</li><li>Triển khai qua CI hoặc GitOps; lập trình viên thường chỉ có quyền đọc production.</li><li>Có lịch nâng cấp ghi sẵn ngày hết hỗ trợ, và runbook (sổ tay xử lý sự cố) cho “drain bị kẹt”.</li><li>Gắn nhãn tài nguyên theo đội và theo dõi chi phí theo namespace.</li></ul>
<p>Tình huống OJT: người hướng dẫn giao “kiểm cụm của khách trước khi nâng”. Đây là các lệnh chỉ đọc, chạy được cả trên kind:</p>
<pre><code class="language-bash">kubectl config current-context
kubectl version
kubectl get nodes -o wide
kubectl get pdb -A
kubectl get deployments -A</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> tên context <code>kind-labflow</code>; phiên bản client và server (hai số nên cách nhau không quá một bản minor); danh sách node kèm cột VERSION; cột ALLOWED DISRUPTIONS của từng PDB; cột READY của từng Deployment. <strong>Đạt khi:</strong> bạn chỉ ra được PDB nào đang cho phép 0 gián đoạn (sẽ làm drain kẹt) và Deployment nào chỉ có 1 bản.</p></div>

<h3>11. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “EKS lo cho mình cái gì?”</strong> Trả lời mẫu: hãng chạy và vá control plane; node tuỳ chế độ; app, quyền và dữ liệu là của mình. Hỏi tiếp: “Vì sao app vẫn sập được?” Vì SLA là của API server, còn Pod phụ thuộc replicas, zone và probe. Lỗi hay gặp: “dùng managed thì không phải lo gì”.</p>
<p><strong>1–2 năm — “Nâng cấp node mà không gián đoạn thế nào?”</strong> Trả lời mẫu: nhiều bản, readiness probe đúng, PDB còn chỗ cho ít nhất một gián đoạn, thay node từng đợt, theo dõi. Hỏi tiếp: “Vì sao <code>minAvailable</code> bằng <code>replicas</code> là sai?” Vì không Pod nào được đuổi, drain kẹt. Lỗi hay gặp: tưởng thêm node surge là gỡ được.</p>
<p><strong>1–2 năm — “Node group dùng để làm gì?”</strong> Trả lời mẫu: gom node cùng cấu hình để co giãn, nâng cấp chung; tách nhóm cho nhu cầu khác nhau (nhiều bộ nhớ, GPU, Pod hệ thống). Hỏi tiếp: “Pod đi đúng nhóm bằng cách nào?” Nhãn node với nodeSelector/affinity, cộng taint và toleration (mục 4). Lỗi hay gặp: chỉ đặt toleration rồi tưởng Pod sẽ bị <em>kéo</em> về node đó.</p>
<p><strong>3+ năm — “Bạn chọn chế độ tự động hay tự quản node?”</strong> Trả lời mẫu: hỏi yêu cầu trước (cần chạm hệ điều hành không, DaemonSet đặc biệt, GPU, người trực, tiền), rồi đánh đổi: tự động bớt việc nhưng bớt quyền chỉnh. Hỏi tiếp: “Đo thế nào để biết chọn đúng?” Chi phí theo đội, giờ bỏ vào vận hành, số lần nâng cấp thất bại. Lỗi hay gặp: nêu tên một hãng “tốt nhất” mà không hỏi bối cảnh.</p>

<h3>📦 Tệp của bài</h3>
<p>Ba tệp YAML đã in ở mục 5 và 8: <code>k8s/labflow.yaml</code>, <code>nhom-node.yaml</code>, <code>chi-phi.yaml</code>. Bốn chương trình (<code>01-manifest.mjs</code> cần có <code>kubectl</code> trên máy):</p>
<p><code>01-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
console.log('--- kubectl (chỉ phía máy, không cần cụm) ---');
process.stdout.write(execFileSync('kubectl', ['create', 'namespace', 'bai-10-1', '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } }));</code></pre>
<p><code>02-ai-lo.mjs</code></p>
<pre><code class="language-javascript">// Bảng "ai lo việc này" theo tài liệu của ba hãng (đọc 09/12/2026), rút gọn
const viec = [
  // [việc, tự dựng, managed + nhóm node, chế độ tự động (Auto Mode / Autopilot / Automatic)]
  ['API server, etcd chạy và được vá',        'bạn', 'hãng', 'hãng'],
  ['Bấm nâng cấp control plane',              'bạn', 'tuỳ cấu hình', 'phần lớn tự động'],
  ['Ra bản ảnh node đã vá',                   'bạn', 'hãng', 'hãng'],
  ['Đưa bản vá đó lên node đang chạy',        'bạn', 'tuỳ cấu hình', 'phần lớn hãng'],
  ['Cài, nâng add-on (CNI, CoreDNS, CSI…)',   'bạn', 'tuỳ hãng và add-on', 'phần lớn hãng'],
  ['request/limit, probe, PDB của app',       'bạn', 'bạn', 'bạn'],
  ['Ảnh container và mã của app',             'bạn', 'bạn', 'bạn'],
  ['RBAC: ai được làm gì trong cụm',          'bạn', 'bạn', 'bạn'],
  ['Sao lưu dữ liệu, tập khôi phục',          'bạn', 'bạn', 'bạn'],
];
const cot = ['tự dựng', 'nhóm node', 'tự động'];
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang shared responsibility của EKS, GKE, AKS');
const chon = process.argv[2] ?? 'nhom';
const i = { tu: 1, nhom: 2, auto: 3 }[chon];
if (!i) { console.log('Dùng: node 02-ai-lo.mjs tu|nhom|auto'); process.exit(1); }
console.log(&#96;Cách chạy: &#36;{cot[i - 1]}&#96;);
for (const v of viec) console.log(&#96;- &#36;{v[0]}: &#36;{v[i]}&#96;);
console.log(&#96;Số dòng ghi "bạn": &#36;{viec.filter((v) =&gt; v[i] === 'bạn').length}/&#36;{viec.length}&#96;);</code></pre>
<p><code>03-nang-node.mjs</code></p>
<pre><code class="language-javascript">// Nâng cấp một nhóm node: cordon → drain (qua Eviction API, tôn trọng PDB) → thay node
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
const cfg = yaml.load(fs.readFileSync(&#96;&#36;{D}/nhom-node.yaml&#96;, 'utf8'));
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const pdb = docs.find((d) =&gt; d.kind === 'PodDisruptionBudget');
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseInt(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const req = dep.spec.template.spec.containers[0].resources.requests;
const alloc = cfg.nhomNode.allocatable;
const sucChua = Math.min(Math.floor(mCPU(alloc.cpu) / mCPU(req.cpu)), Math.floor(MiB(alloc.memory) / MiB(req.memory)));
const replicas = Number(process.env.REPLICAS ?? dep.spec.replicas);
const minAvail = Number(process.env.MIN_AVAILABLE ?? pdb.spec.minAvailable);
const surge = Number(process.env.SURGE ?? cfg.nangCap.maxSurge);
const dot = cfg.nangCap.maxUnavailable;

let ten = 0;
const node = (moi) =&gt; ({ ten: &#96;node-&#36;{++ten}&#96;, moi, cordon: false, pod: 0 });
let ds = Array.from({ length: cfg.nhomNode.soNode }, () =&gt; node(false));
let cho = 0; // số Pod Pending
const xep = () =&gt; {
  while (cho &gt; 0) {
    const ung = ds.filter((n) =&gt; !n.cordon &amp;&amp; n.pod &lt; sucChua).sort((a, b) =&gt; a.pod - b.pod)[0];
    if (!ung) break;
    ung.pod++; cho--;
  }
};
const sanSang = () =&gt; ds.reduce((s, n) =&gt; s + n.pod, 0);
const anh = () =&gt; ds.map((n) =&gt; &#96;&#36;{n.ten}&#36;{n.moi ? '(mới)' : ''}=&#36;{n.pod}&#96;).join(' ');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions');
console.log(&#96;replicas=&#36;{replicas} minAvailable=&#36;{minAvail} surge=&#36;{surge} | mỗi node chứa tối đa &#36;{sucChua} Pod&#96;);
cho = replicas; xep();
console.log(&#96;ban đầu: &#36;{anh()} | Pending=&#36;{cho}&#96;);
for (let k = 0; k &lt; surge; k++) ds.push(node(true));
if (surge) console.log(&#96;thêm &#36;{surge} node bản mới TRƯỚC: &#36;{anh()}&#96;);
const cu = ds.filter((n) =&gt; !n.moi);
let ket = false;
for (let i = 0; i &lt; cu.length &amp;&amp; !ket; i += dot) {
  for (const n of cu.slice(i, i + dot)) {
    n.cordon = true;
    console.log(&#96;cordon + drain &#36;{n.ten} (đang giữ &#36;{n.pod} Pod)&#96;);
    while (n.pod &gt; 0) {
      if (sanSang() - 1 &lt; minAvail) {
        console.log(&#96;  TỪ CHỐI đuổi: còn &#36;{sanSang()} Pod sẵn sàng, đuổi thêm là dưới &#36;{minAvail}&#96;);
        ket = true; break;
      }
      n.pod--; cho++;
      console.log(&#96;  đuổi 1 Pod → sẵn sàng &#36;{sanSang()}&#96;);
      xep();
      console.log(&#96;  xếp lại   → sẵn sàng &#36;{sanSang()}, Pending=&#36;{cho}&#96;);
    }
    if (ket) break;
    ds = ds.filter((x) =&gt; x !== n);
    if (!surge) ds.push(node(true));
    xep();
    console.log(&#96;  bỏ &#36;{n.ten}: &#36;{anh()} | Pending=&#36;{cho}&#96;);
  }
}
console.log(ket ? 'KẾT QUẢ: nâng cấp KẸT — người vận hành phải xử lý' : &#96;KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng &#36;{sanSang()}/&#36;{replicas}&#96;);</code></pre>
<p><code>04-hoa-don.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/chi-phi.yaml&#96;, 'utf8'));
const g = c.giaGiaDinh, u = c.cum, h = c.gioMoiThang;
const usd = (x) =&gt; x.toFixed(2).padStart(8);
const tinh = (ten, phi) =&gt; {
  const dong = [
    ['control plane (giá thật EKS)', u.soCum * phi * h],
    ['node (giả định)', u.soCum * u.soNode * g.nodeMoiGio * h],
    ['load balancer (giả định)', u.soCum * u.soLoadBalancer * g.loadBalancerMoiThang],
    ['ổ đĩa (giả định)', u.soCum * u.diaGiB * g.diaMoiGiBThang],
    ['dữ liệu ra mạng (giả định)', u.soCum * u.raMangGiB * g.raMangMoiGiB],
  ];
  console.log(&#96;== &#36;{ten} ==&#96;);
  for (const [t, v] of dong) console.log(&#96;&#36;{usd(v)}  &#36;{t}&#96;);
  console.log(&#96;&#36;{usd(dong.reduce((s, d) =&gt; s + d[1], 0))}  TỔNG mỗi tháng (USD)&#96;);
};
console.log(&#96;MÔ PHỎNG phép tính hoá đơn — &#36;{u.soCum} cụm × &#36;{u.soNode} node × &#36;{h} giờ&#96;);
tinh('phiên bản còn hỗ trợ chuẩn', c.phiControlPlane.eksHoTroChuan);
tinh('để quá hạn, sang hỗ trợ mở rộng', c.phiControlPlane.eksHoTroMoRong);</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>03-nang-node.mjs</code>. <code>node-2</code> lúc đầu giữ 1 Pod: giải thích vì sao tới lượt nó thì giữ 2, và Pod nào vì thế bị dời hai lần.</li><li>Chạy với <code>REPLICAS=5 MIN_AVAILABLE=4</code>. Đoán trước kết quả, rồi so.</li><li>Trên kind, apply <code>k8s/labflow.yaml</code>, drain <code>labflow-worker</code>, rồi uncordon.</li><li>Trong <code>chi-phi.yaml</code>, đổi <code>soCum</code> thành 3, thay giá giả định bằng giá bạn đọc trên một trang giá chính thức (ghi ngày đọc), chạy <code>04-hoa-don.mjs</code>.</li><li>Viết 4 dòng: việc nào của cuongthai.com một cụm được quản lý làm hộ, việc nào không.</li></ol><p><strong>Đạt khi:</strong> bước 2 in dòng <code>KẾT QUẢ: xong</code> với <code>5/5</code>; bước 3 Deployment về đủ bản; bước 4 tổng thay đổi đúng như bạn tự tính tay một dòng bất kỳ; bước 5 có ít nhất một việc “không làm hộ”.</p></div>
<h4>✅ Lời giải bước 1 và 2 (tự làm xong mới đọc)</h4>
<p><strong>Bước 1.</strong> Ban đầu <code>node-1=2 node-2=1 node-3=1</code>. Khi drain <code>node-1</code>, mô phỏng xếp mỗi Pod thay thế lên node đang ít Pod nhất: Pod thứ nhất sang <code>node-2</code> (hoà với <code>node-3</code>, lấy node đứng trước), Pod thứ hai sang <code>node-3</code>. Vì thế tới lượt, <code>node-2</code> giữ 2. Bản sao vừa từ <code>node-1</code> sang <code>node-2</code> bị đuổi lần nữa khi drain <code>node-2</code>: đó là bản bị dời hai lần. Bản đã sang <code>node-3</code> cũng chịu y như vậy ở lượt cuối. (Nói chính xác, mỗi lần “dời” là xoá một Pod và tạo Pod mới tên khác; mô phỏng chỉ đếm số Pod nên bạn suy ra từ các con số.)</p>
<p><strong>Bước 2.</strong> Với 5 bản và <code>minAvailable=4</code>, mỗi lượt chỉ đuổi được 1 Pod (5→4, đúng ngưỡng). Pod thay thế sẵn sàng, về lại 5, rồi mới đuổi tiếp. Không lần nào bị từ chối và kết thúc 5/5:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
replicas=5 minAvailable=4 surge=0 | mỗi node chứa tối đa 4 Pod
ban đầu: node-1=2 node-2=2 node-3=1 | Pending=0
cordon + drain node-1 (đang giữ 2 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-1: node-2=3 node-3=2 node-4(mới)=0 | Pending=0
cordon + drain node-2 (đang giữ 3 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-2: node-3=3 node-4(mới)=2 node-5(mới)=0 | Pending=0
cordon + drain node-3 (đang giữ 3 Pod)
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  đuổi 1 Pod → sẵn sàng 4
  xếp lại   → sẵn sàng 5, Pending=0
  bỏ node-3: node-4(mới)=3 node-5(mới)=2 node-6(mới)=0 | Pending=0
KẾT QUẢ: xong, mọi node đã là bản mới, sẵn sàng 5/5</div>
<p>Dọn: <code>kubectl delete namespace bai-10-1</code> trên cụm kind. Bảng chi phí này sẽ dùng tiếp ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">lab chương 10</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Managed Kubernetes (Kubernetes được quản lý)</span><span class="v">Hãng dựng và trông một phần cụm, khách trả tiền để dùng.</span></div><div class="kv"><span class="k">Control plane (mặt điều khiển)</span><span class="v">API server, etcd, scheduler, controller manager.</span></div><div class="kv"><span class="k">Node pool / node group (nhóm node)</span><span class="v">Các node cùng cấu hình, quản chung.</span></div><div class="kv"><span class="k">Cordon (rào node)</span><span class="v">Đánh dấu node không nhận Pod mới.</span></div><div class="kv"><span class="k">Drain (rút cạn node)</span><span class="v">Đuổi Pod khỏi node một cách có kiểm soát.</span></div><div class="kv"><span class="k">Surge (thêm máy tạm)</span><span class="v">Tạo node mới trước khi bỏ node cũ.</span></div><div class="kv"><span class="k">Extended support (hỗ trợ mở rộng)</span><span class="v">Kéo dài thời gian vá cho phiên bản cũ, thường thu thêm tiền.</span></div><div class="kv"><span class="k">Allocatable (phần cấp được)</span><span class="v">Tài nguyên node dành được cho Pod.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Hãng lo control plane; app, quyền, dữ liệu, probe và PDB vẫn là của bạn.</li><li>“Managed node group” không có nghĩa là node tự được vá; đọc kỹ ai bấm nút.</li><li>Nâng node là cordon, drain, thay máy; PDB quá chặt làm kẹt, surge không cứu được.</li><li>Phiên bản có hạn; để trễ có thể bị tính thêm tiền hoặc bị tự nâng.</li><li>Hoá đơn gồm nhiều dòng, và xoá cụm chưa chắc xoá hết chúng.</li><li>Một VPS vẫn đủ cho nhiều dự án nhỏ.</li></ul>

<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Amazon EKS — Managed node groups</span><span class="lc-sub">AWS làm gì và bạn làm gì với node group.</span></span></a>
<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/kubernetes-versions.html" target="_blank" rel="noopener"><span class="lc-ico">📅</span><span class="lc-body"><span class="lc-title">Amazon EKS — Vòng đời phiên bản</span><span class="lc-sub">Lịch hết hỗ trợ chuẩn và mở rộng.</span></span></a>
<a class="link-card" href="https://cloud.google.com/kubernetes-engine/docs/concepts/shared-responsibility" target="_blank" rel="noopener"><span class="lc-ico">🤝</span><span class="lc-body"><span class="lc-title">GKE — Shared responsibility</span><span class="lc-sub">Danh sách việc của Google và việc của khách.</span></span></a>
<a class="link-card" href="https://learn.microsoft.com/en-us/azure/aks/support-policies" target="_blank" rel="noopener"><span class="lc-ico">📘</span><span class="lc-body"><span class="lc-title">AKS — Support policies</span><span class="lc-sub">Cái gì được hỗ trợ, cái gì làm cụm mất hỗ trợ.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener"><span class="lc-ico">🛠</span><span class="lc-body"><span class="lc-title">Kubernetes — Safely drain a node</span><span class="lc-sub">Drain, PDB và uncordon theo tài liệu gốc.</span></span></a>
</div>
`,
    },
    {
      title: "10.2 — The real cost of running Kubernetes|||10.2 — Chi phí thật của việc chạy Kubernetes",
      slug: "k8s-10-2-chi-phi",
      type: "LESSON",
      isFreePreview: true,
      description: "Tính chi phí thật của một cụm: phần node bị giữ lại, hoá đơn, giờ công, lịch nâng cấp, ResourceQuota và khi nào Compose trên một VPS vẫn đủ.",
      content: `${SL('k8s-10-2')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.2 · Running costs</span>
<h2>The real price of Kubernetes is the bill plus people's hours plus risk, not a single cluster fee</h2>
<p class="lead">What does running Kubernetes cost, and where is it more expensive than Docker Compose on one VPS? After this lesson you can work out how many nodes to buy, write a monthly total with its assumptions stated, cap the resources of a namespace and answer “is this project worth moving to Kubernetes”.</p>
<p>The programs run without a cluster: Node 22.18 or newer, plus <code>npm install js-yaml@4</code> in the root folder. Copy the files from the 📦 section into <code>chay/k8s-10-2-chi-phi/</code>. Program <code>05</code> also needs <code>kubectl</code>. The typed cluster commands need the kind cluster from <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. The programs print Vietnamese; the text around each one explains it. <strong>You pay nothing to study this lesson.</strong></p>
<div class="callout ok"><p>↪ Covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — choosing a platform, with real prices</a>: compare platforms with two questions, “which layers do I still own” and “what does a month cost”. <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> said when Kubernetes is not needed yet. This lesson does not repeat their price lists; it dissects the <em>costs specific to a cluster</em>: reserved machine capacity, the control plane fee, people's hours and how to stop the bill growing.</p></div>

<h3>1. An everyday picture: buying a truck and keeping it</h3>
<p>If you buy a delivery truck, the purchase price is only the start. There is fuel, insurance, inspection, parking, the driver's wages and the days it sits in the workshop delivering nothing. That sum is called <strong>TCO</strong> (total cost of ownership).</p>
<p>Kubernetes is like the management office of a restaurant chain. For ten branches the office earns its keep. For a single restaurant that still hires the whole office, office wages may exceed sales.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The bill</div><div class="lz-nsub">Money paid to a provider: machines, cluster fee, load balancer, disks, network, logs.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">People's hours</div><div class="lz-nsub">Learning, building, upgrading, patching, debugging, being on call. Not on the invoice, but real.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Risk</div><div class="lz-nsub">A failed upgrade or a wrong setting stops the service. Hard to price, still write it down.</div></div></div></div>

<h3>2. Buying 4096Mi does not mean you can use 4096Mi</h3>
<p>Every node keeps part of itself back. The <strong>kubelet</strong> (the shift manager on each machine) works out what Pods may use, called <strong>Allocatable</strong>, by taking <strong>Capacity</strong> (everything the machine has) and subtracting three amounts:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">kubeReserved</span><span class="lz-v">Kept for the kubelet and the container runtime.</span></div><div class="lz-layer"><span class="lz-k">systemReserved</span><span class="lz-v">Kept for the operating system: sshd, systemd…</span></div><div class="lz-layer"><span class="lz-k">eviction threshold</span><span class="lz-v">A cushion: when free memory drops below it, the kubelet evicts Pods. The Linux default is memory.available below 100Mi.</span></div><div class="lz-layer"><span class="lz-k">DaemonSets, system Pods</span><span class="lz-v">A DaemonSet runs one copy on every node. INSIDE Allocatable, but every node must run them (networking, log collection…), so your app cannot use that part.</span></div><div class="lz-layer"><span class="lz-k">your app</span><span class="lz-v">What is left.</span></div></div>
<p>Then comes an expensive question: if one node dies, is there room to recreate its Pods? If there must be, you buy at least one spare node. This is called <strong>N+1</strong> (enough, plus one standby machine).</p>
<p>The program reads this lesson's LabFlow manifest (7 Pods) and a file of assumptions about the node. The <code>nginx</code> images in the manifest only stand in for the app images; what is counted is replicas and requests.</p>
<pre><code class="language-yaml"># ASSUMPTIONS for practice, not any provider figure. Replace with what "kubectl describe node" shows
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  kubeReserved: { cpu: 100m, memory: 400Mi }
  systemReserved: { cpu: 100m, memory: 200Mi }
  evictionHard: { memory: 100Mi }
# DaemonSets and system Pods: EVERY node pays this (assumed)
moiNode: { cpu: 200m, memory: 300Mi }
# Number of nodes you may lose while all Pods still fit
chiuMatNode: 1</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/01-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources
đọc được: Deployment/api
đọc được: Deployment/web
đọc được: Deployment/worker
đọc được: StatefulSet/postgres
đọc được: Deployment/redis
mua mỗi node:      2000m CPU, 4096Mi RAM
Allocatable:       1800m CPU, 3396Mi RAM
còn cho app bạn:   1600m CPU, 3096Mi RAM
LabFlow xin:       1600m CPU, 3328Mi RAM (7 Pod, chỉ tính requests)
vừa đủ chỗ:        2 node
chịu mất 1 node:    3 node
RAM app xin / RAM trả tiền: 27%</div>
<p>Line by line: you buy 4096Mi and 3096Mi is left for the app. LabFlow requests 3328Mi, so one node is not enough; you need two. To survive losing one node you need three. In the end the app only <em>requests</em> about a quarter of the memory you pay for. That is not pure waste: much of it is the price of surviving a machine failure.</p>
<p>Change each node to <code>memory: 8192Mi</code> in <code>node.yaml</code> and run again:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources
đọc được: Deployment/api
đọc được: Deployment/web
đọc được: Deployment/worker
đọc được: StatefulSet/postgres
đọc được: Deployment/redis
mua mỗi node:      2000m CPU, 8192Mi RAM
Allocatable:       1800m CPU, 7492Mi RAM
còn cho app bạn:   1600m CPU, 7192Mi RAM
LabFlow xin:       1600m CPU, 3328Mi RAM (7 Pod, chỉ tính requests)
vừa đủ chỗ:        1 node
chịu mất 1 node:    2 node
RAM app xin / RAM trả tiền: 20%</div>
<p>Fewer nodes, but look at CPU: LabFlow requests exactly 1600m, which just fits the 1600m of one node. With one more API replica a single node could no longer hold it all because of <em>CPU</em>, while memory is still spare. This simulation only packs by requests; it ignores affinity, taints, ports and zone-bound disks. PostgreSQL in particular can only move if its disk can be attached on the other node (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">lesson 5.1</a>). An attachable disk is still not enough. PostgreSQL here is a StatefulSet: when its node stops responding, the old Pod stays stuck in <code>Terminating</code> and the controller does <em>not</em> create a replacement until it is certain the node is dead (see the “machine dies” row in section 7). Automatic replacement applies to Deployment Pods; N+1 only keeps room ready and does not rescue the database by itself.</p>
<div class="callout warn"><p>If you build the cluster yourself with <strong>kubeadm</strong> (the official cluster building tool), the docs require at least 2 GB of RAM per machine and at least 2 CPUs on control plane machines. An HA (high availability: one machine fails and it keeps working) control plane needs <strong>three</strong> or more control plane machines. Those are three machines that run none of your app.</p></div>

<h3>3. Where you are in the cluster</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Reports Capacity and Allocatable</span><span class="lz-d">Each node declares them to the API server; they are stored in etcd (the cluster's record book).</span></div><div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Checks ResourceQuota</span><span class="lz-d">When a Pod is created, the admission step compares it with the namespace cap.</span></div><div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Adds up requests</span><span class="lz-d">Places a Pod only on a node with enough unrequested Allocatable. Otherwise the Pod stays Pending.</span></div><div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">Keeps the replica count</span><span class="lz-d">Recreates lost Pods; the HPA runs here too. It changes only the number of Pods; it adds no nodes.</span></div></div>
<p>kube-proxy (forwards Service traffic) and CoreDNS (the in-cluster name directory) consume resources too. They are part of the “system Pods” above.</p>
<h4>Three levers on machine money</h4>
<p><strong>One: the node count follows demand.</strong> This is the job of the <strong>Cluster Autoscaler</strong> (which adds and removes nodes), and only if it is installed or enabled. Example: at peak time the HPA raises the API from 2 to 6 replicas.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">The HPA adds Pods</span><span class="lz-d">It only edits the replica count. The number of machines is unchanged.</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Some Pods are Pending</span><span class="lz-d">No node has enough room by requests. Without an autoscaler the Pods just wait.</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">The Cluster Autoscaler adds a node</span><span class="lz-d">Within the node limits you set. The new machine takes time to boot and starts costing money.</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Peak over, nodes removed</span><span class="lz-d">A surplus node is removed if its Pods can move to other nodes.</span></div></div>
<p><strong>Two: node size.</strong> Every node loses its reserved part and system Pods, so many small nodes waste more. Big nodes waste less, but losing one takes many Pods with it and the spare node is big too. Numbers from section 2: three 4096Mi nodes mean paying for 12288Mi, two 8192Mi nodes for 16384Mi. Fewer machines is not necessarily cheaper; calculate with the real price of each size.</p>
<p><strong>Three: spot/preemptible machines</strong> (a provider's surplus capacity, sold cheaper). In exchange the provider may take them back at any moment. They suit work that can be rerun or has several replicas, such as queue workers. They do not suit a database with a single copy.</p>

<h3>4. The bill plus people's hours</h3>
<p>The lines of a managed bill were taken apart in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>. Remember that the control plane fee is charged per <em>cluster</em> and per <em>hour</em>, even with no visitors. For Amazon EKS, the pricing page read on 9 December 2026 lists 0.10 USD per cluster per hour while the version is in standard support and 0.60 USD in extended support. Splitting dev, staging and production into three clusters triples it.</p>
<p>Now put three ways of running side by side. <strong>Only the control plane fee comes from a provider page; every machine price and every hour count is an assumption</strong> that you must replace with your own:</p>
<pre><code class="language-yaml"># EVERYTHING here is ASSUMED for practice, EXCEPT phiControlPlaneGio
gioMoiThang: 730
# Amazon EKS control plane fee, standard support (USD per cluster-hour), pricing page read 9 Dec 2026
phiControlPlaneGio: 0.10
gia:
  motGioNguoi: 5          # USD per hour of operator work (assumed)
  vps: 30                 # USD/month, one VPS (assumed)
  node: 30                # USD/month, one machine used as a node (assumed)
  loadBalancer: 15        # USD/month (assumed)
  oDiaVaSaoLuu: 8         # USD/month (assumed)
  logVaMetrics: 10        # USD/month (assumed)
  gbRaMoiThang: 100       # GB sent out to the Internet per month (egress, assumed)
  giaMotGbRa: 0.05        # USD per GB sent out (assumed)
# NOT counted: traffic between zones
phuongAn:
  - ten: Compose + 1 VPS
    soVps: 1
    soNode: 0
    soCum: 0
    soLB: 0
    gioCongThang: 4
  - ten: K8s tự dựng (HA)
    soVps: 0
    soNode: 6             # 3 control plane machines + 3 workers
    soCum: 0
    soLB: 1
    gioCongThang: 24
  - ten: K8s managed
    soVps: 0
    soNode: 3
    soCum: 1
    soLB: 1
    gioCongThang: 10</code></pre>
<p>The <strong>egress</strong> line (network traffic going out to the Internet) is assumed to be 100 GB × 0.05 USD = 5 USD, the same for all three options. In reality many VPS plans include a traffic allowance and cloud providers charge in their own ways, so put in your numbers. This table does <strong>NOT count traffic between zones</strong> (separate server locations within one region). See also <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a>.</p>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs
GIO_GIA=0 node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs
GIO_GIA=25 node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs</code></pre>
<p>An hour of work at 5 USD (columns: option, bill, people, TOTAL per month):</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 5 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53           20         73
K8s tự dựng (HA)          218          120        338
K8s managed               201           50        251</div>
<p>An hour at 0 USD (you work in spare time and call it free):</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 0 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53            0         53
K8s tự dựng (HA)          218            0        218
K8s managed               201            0        201</div>
<p>An hour at 25 USD:</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 25 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53          100        153
K8s tự dựng (HA)          218          600        818
K8s managed               201          250        451</div>
<p>The lesson is not the number 73 or 451, because assumptions produced them. It is the shape: the more an hour costs, the worse an option with much manual work looks, and “build it ourselves to avoid the cluster fee” is the dearest once people are counted. In this assumed table the cluster is still dearer than one VPS even when work is priced at zero.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — comparing a VPS price with the control plane fee alone.</strong> “The cluster fee is a few coffees” is incomplete: nodes, load balancer, disks, network traffic, logs and the spare node are the rest. Avoid it: always list every line, record the date you read the price and add a column for hours.</p></div>

<h3>5. Operations: recurring work that never ends</h3>
<table><thead><tr><th>Job</th><th>Rhythm</th><th>Compose + 1 VPS</th><th>Managed cluster</th></tr></thead><tbody><tr><td>Upgrading the orchestrator</td><td>Kubernetes ships about 3 minor releases a year, each patched for about 1 year</td><td>Upgrade Docker, without such a strict forced schedule</td><td>Mandatory, on the provider's calendar</td></tr><tr><td>Patching the operating system</td><td>Continuous</td><td>You</td><td>Provider publishes; who applies depends on the mode</td></tr><tr><td>Cluster certificates</td><td>Client certificates issued by kubeadm expire after 1 year and are renewed during a control plane upgrade</td><td>None</td><td>Provider handles the control plane side</td></tr><tr><td>Add-ons: Ingress controller, cert-manager, metrics-server…</td><td>Per project</td><td>Fewer (nginx, certbot)</td><td>Mostly still yours to follow</td></tr><tr><td>Data backups and restore drills</td><td>Regular</td><td>You</td><td>You</td></tr></tbody></table>
<p>Upgrades cannot skip: the kubeadm docs say skipping a minor version is unsupported. From 1.35 to 1.37 you pass through 1.36. The next program works from the real end-of-support dates of the <em>upstream Kubernetes project</em>. EKS, GKE and AKS have their own support calendars (the “extended support” in section 4 is part of the EKS one): for a managed cluster look up your provider’s calendar and do not use these dates.</p>
<pre><code class="language-yaml"># End-of-support dates: kubernetes.io/releases, read 6 Dec 2026
# These are upstream Kubernetes dates. Managed cluster: use your provider's calendar
homNay: 2026-12-09
cumDangChay: "1.35"
banHoTro:
  - { ban: "1.35", het: 2027-02-28 }
  - { ban: "1.36", het: 2027-06-28 }
  - { ban: "1.37", het: 2027-10-28 }
# ASSUMED: hours for ONE minor upgrade (read notes, try staging, upgrade, watch)
gioMotLanNang: 6</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/04-lich-nang-cap.mjs</code></pre>
<div class="out">PHÉP TÍNH từ ngày trên trang kubernetes.io/releases
hôm nay 2026-12-09, cụm đang chạy 1.35
1.35: hết hỗ trợ 2027-02-28, còn 81 ngày
1.36: hết hỗ trợ 2027-06-28, còn 201 ngày
1.37: hết hỗ trợ 2027-10-28, còn 323 ngày
đường lên bản mới nhất: 1.35 -&gt; 1.36 -&gt; 1.37
số lần nâng: 2, ước tính 12 giờ (giả định 6 giờ/lần)</div>
<p>81 days left does not mean 81 free days. You read release notes, look for APIs about to be removed, try it on staging and only then touch production. The 6 hours are an assumption; a beginner's first time may take far longer.</p>
<p>Besides scheduled work there is <em>surprise work caused by the ecosystem changing</em>. Two real examples:</p>
<ul><li><strong>Ingress NGINX</strong> was retired: the <a href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/">announcement of 11 November 2025</a> says best-effort maintenance until March 2026, then no more security patches. Teams using it have to spend time moving (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">lesson 3.4</a>).</li><li><strong>Helm 3</strong>: according to <a href="https://helm.sh/blog/helm-v3-end-of-life">Helm's announcement</a>, security patches end on 10 February 2027. Pipelines that call Helm 3 need a plan to move to Helm 4.</li></ul>
<div class="note-ct"><p><strong>Upgrade risk.</strong> On 14 March 2023 (“Pi-Day”) Reddit was down for hours after upgrading a cluster from 1.23 to 1.24: the Calico network configuration selected nodes by a label that no longer existed (listed in the <a href="https://k8s.af/">k8s.af</a> catalogue). Lesson: budget hours to rehearse upgrades in a production-like environment and have a way back.</p></div>

<h3>6. When the cluster starts to pay off: compute the break-even yourself</h3>
<p>What Kubernetes gives you is <em>less manual work per service</em>. With few services the saving does not cover the fixed cost. The model below is very rough: hours = a fixed part + deploys times services times hours per deploy.</p>
<pre><code class="language-yaml"># ASSUMED: hours per month = fixed part + deploys x services x hours per deploy
giaMotGio: 5
deployMoiServiceMoiThang: 8
compose: { hoaDon: 53, gioCoDinh: 4, gioMoiLanDeploy: 0.25 }
managed: { hoaDon: 201, gioCoDinh: 10, gioMoiLanDeploy: 0.05 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/03-hoa-von.mjs</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (mọi hệ số là giả định trong hoa-von.yaml)
service   Compose   managed   rẻ hơn
      1        83       253   Compose
      3       103       257   Compose
      5       123       261   Compose
     10       173       271   Compose
     20       273       291   Compose
     30       373       311   managed
Điểm đổi chiều: từ 23 service</div>
<p>With these assumptions the two lines cross at 23 services. <strong>Do not memorise 23.</strong> Change Compose's <code>gioMoiLanDeploy</code> from 0.25 to 0.05 (you already have a good deploy script) and run again: the break-even disappears. A good script on one VPS shrinks the cluster's advantage a lot. The model also ignores risk, the initial learning time and the value of surviving a dead machine.</p>

<h3>7. Against Compose + one VPS: job by job</h3>
<p>cuongthai.com currently runs Docker Compose on one VPS with 6 GB of RAM, with images built on a home machine. This table asks which manual jobs a cluster replaces and which stay as they are.</p>
<table><thead><tr><th>Job done today, or incident met</th><th>Kubernetes mechanism that helps</th><th>What the cluster does NOT do</th></tr></thead><tbody><tr><td>Swapping containers on deploy</td><td>Deployment rolling update</td><td>Shipping the right image and commit</td></tr><tr><td>Smoke-testing routes after a deploy</td><td>A readiness probe keeps an unready Pod away from traffic</td><td>A probe does not know which route is missing</td></tr><tr><td>18 Aug 2026: wrong backend image, endless restarts, API returned 502 for about seven minutes</td><td>Rolling update + readiness probe: if the new version is not ready, the old one is not fully replaced</td><td>It cannot fix a broken image</td></tr><tr><td>3 Jul 2026: two deploy workflows raced, schema lagged behind the image</td><td>A single deploy path, for example GitOps</td><td>Migration order is still your design</td></tr><tr><td>Disk filled during a build; weekly disk cleanup job</td><td>The kubelet removes unused images when the disk gets full</td><td>It does not clean your data, build cache or bucket</td></tr><tr><td>Build on the VPS killed, exit 137</td><td>requests/limits stop one Pod taking the whole machine</td><td>Exceeding its own limit still means OOMKilled (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">lesson 6.2</a>)</td></tr><tr><td>The machine dies</td><td>With several nodes, <strong>Deployment</strong> Pods are recreated elsewhere (not instantly; by default it still waits 300 seconds after detection)</td><td>With one node there is nowhere to go. StatefulSet Pods (postgres) are not replaced automatically</td></tr></tbody></table>
<div class="callout warn"><p><strong>A StatefulSet when its node stops responding.</strong> The cluster cannot tell a powered-off machine from one that has only lost its network. If the old machine is still running and a second postgres with the same name starts, data can be corrupted. So the old Pod stays stuck in <code>Terminating</code> and no replacement appears, even if the disk could be re-attached. An operator (or an automated mechanism) must confirm the node is really off, and only then delete the Node object, or apply the taint (a keep-away mark on a node) <code>node.kubernetes.io/out-of-service</code>, or force delete the Pod. N+1 does not rescue the database by itself.</p></div>
<p>The last row is the key point about money. <strong>Kubernetes on one VPS</strong> still has a single point of failure, and adds the memory and operations cost of a control plane.</p>

<h3>8. Stopping the bill from growing: a cap per namespace</h3>
<p>A <strong>ResourceQuota</strong> is like a department budget: inside this namespace, the total requested may not exceed this much. Beyond it the API server rejects the request with status 403. With a Deployment, <code>kubectl apply</code> does not show this error: the Deployment is still created. Only the request for the fifth Pod, sent by the ReplicaSet controller (which keeps the Pod count), is rejected. The error is in a <code>FailedCreate</code> event on the ReplicaSet, and there is no Pending Pod for you to see. Once a quota caps CPU or memory, new Pods must declare the matching requests or limits. Pods that already exist are not affected when you change a quota.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-10-2
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
    limits.memory: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tham-an
  namespace: bai-10-2
spec:
  replicas: 5
  selector:
    matchLabels: { app: tham-an }
  template:
    metadata:
      labels: { app: tham-an }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/05-quota.mjs</code></pre>
<div class="out">đọc được: Namespace/bai-10-2
đọc được: ResourceQuota/ngan-sach
đọc được: Deployment/tham-an
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas
Pod 1: nhận, requests.memory đã dùng 256/1024Mi
Pod 2: nhận, requests.memory đã dùng 512/1024Mi
Pod 3: nhận, requests.memory đã dùng 768/1024Mi
Pod 4: nhận, requests.memory đã dùng 1024/1024Mi
Pod 5: TỪ CHỐI (403) vì vượt requests.memory, limits.memory
kết quả: 4/5 Pod được tạo
--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    limits.memory: 1Gi
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
status: {}</div>
<p>The first half is a simulation: the fifth Pod would push total memory past 1Gi, so it is refused. The second half is a manifest generated by a real <code>kubectl</code> on the authoring machine from values hard-coded in the <code>--hard</code> flag in <code>05-quota.mjs</code>. It does not read <code>quota.yaml</code>: if you change the file to <code>512Mi</code>, this part still prints <code>1Gi</code>. With <code>REPLICAS=4</code> all four Pods get in:</p>
<div class="out">đọc được: Namespace/bai-10-2
đọc được: ResourceQuota/ngan-sach
đọc được: Deployment/tham-an
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas
Pod 1: nhận, requests.memory đã dùng 256/1024Mi
Pod 2: nhận, requests.memory đã dùng 512/1024Mi
Pod 3: nhận, requests.memory đã dùng 768/1024Mi
Pod 4: nhận, requests.memory đã dùng 1024/1024Mi
kết quả: 4/4 Pod được tạo
--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    limits.memory: 1Gi
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
status: {}</div>
<h4>Who is spending the money?</h4>
<p>A provider bills by machine, not by team. A simple split: each namespace pays for the memory it <em>requests</em>, because what is requested can no longer be requested by others.</p>
<pre><code class="language-yaml"># ASSUMED: monthly node money and cluster-wide allocatable memory (3 nodes x 3396Mi, see 01)
tienNodeThang: 90
ramCumMi: 10188
namespace:
  - { ten: labflow-prod, requestMi: 3072, dungThatMi: 1900 }
  - { ten: labflow-dev, requestMi: 2048, dungThatMi: 500 }
  - { ten: monitoring, requestMi: 1536, dungThatMi: 1300 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/06-chia-tien.mjs</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (số trong chia-tien.yaml là giả định, chỉ chia theo RAM)
namespace      theo request   xin mà không dùng  (USD/tháng)
labflow-prod           27.1                10.4
labflow-dev            18.1                13.7
monitoring             13.6                 2.1
không ai xin           31.2</div>
<p>The middle column is cost by request; the right one is requested but unused. Dev requests a lot and uses little: lower those requests first. The “không ai xin” (nobody requested) line is the Allocatable that nobody in the table has declared (spare room, system Pods not listed). The reserved parts do not appear as a line of their own; they are already spread across every line: <code>ramCumMi: 10188</code> is 3 × 3396Mi of Allocatable, while the money pays for the whole machines. The split is simplified: memory only, usage at one moment. Measure for several days, peak hours included, before lowering requests.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — “saving” by deleting both requests and limits.</strong> With nothing declared the scheduler treats a Pod as needing almost nothing and packs many onto one node. Under load they fight for memory, and BestEffort Pods (nothing declared) are evicted early. Avoid it: measure real usage and set requests close to it; do not leave them empty.</p></div>
<h4>The attacker's angle</h4>
<p>Someone who obtains a kubeconfig or CI token allowed to create Pods can run their own work (often cryptocurrency mining) with your money. If the cluster adds nodes by itself, the bill follows. Others may send fake requests so the HPA scales out. Defences: least privilege (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>), a ResourceQuota per namespace, a deliberate HPA <code>maxReplicas</code> and node cap, budget alerts on the provider account. A quota does not stop someone who may edit the quota itself.</p>

<h3>9. Type these on your kind cluster</h3>
<p>If you have done step 4 of 🧪 Practice, first put <code>requests.memory</code> in <code>quota.yaml</code> back to <code>1Gi</code>. Left at <code>512Mi</code>, the cluster creates only 2 of 5 Pods instead of 4 of 5.</p>
<pre><code class="language-bash">kubectl describe node labflow-worker
kubectl get daemonsets -A
kubectl apply -f chay/k8s-10-2-chi-phi/quota.yaml
kubectl -n bai-10-2 get deployment tham-an
kubectl -n bai-10-2 describe resourcequota ngan-sach
kubectl -n bai-10-2 get events</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> in the node description, the <code>Capacity</code> and <code>Allocatable</code> blocks and a table of requested resources; in the DaemonSet list, the networking component and kube-proxy; the <code>tham-an</code> Deployment stopping at 4 of 5 ready; the quota description showing used memory equal to the cap; a <code>FailedCreate</code> event saying the quota was exceeded. <strong>Done when:</strong> you can name the number that blocked the fifth Pod. Clean up: <code>kubectl delete namespace bai-10-2</code>.</p></div>
<div class="callout ok"><p><strong><code>Capacity</code> and <code>Allocatable</code> look identical? You did nothing wrong.</strong> On kind these CPU and memory figures are usually equal because nothing is reserved: kubeReserved and systemReserved are not set by default, and kind's <code>evictionHard</code> has no <code>memory.available</code>. On a real or managed node, Allocatable is smaller, as in section 2.</p></div>
<div class="callout warn"><p>Do not price anything from kind's node figures. A kind “node” is a container on the same machine, so the nodes report that one machine's resources again rather than each adding hardware.</p></div>

<h3>10. When one VPS is still enough</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Can one machine carry the load?</span><span class="lz-d">Yes, even after tuning and a bigger size: lean towards Compose.</span></div><div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Is tens of minutes of machine failure acceptable?</span><span class="lz-d">Yes, and you have rehearsed restoring from backup: Compose is still reasonable.</span></div><div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Do many teams deploy many services?</span><span class="lz-d">One or two people, a few services: the cluster's fixed cost is hard to recover.</span></div><div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Does someone own upgrades?</span><span class="lz-d">Nobody: do not build a production cluster, not even a managed one.</span></div></div>
<p>For cuongthai.com today: one operator, a few components, a deploy script and a smoke test already in place. Staying with Compose is reasonable, and learning Kubernetes on kind adds nothing to any invoice. Revisit it when the service must survive losing a machine, when one machine is no longer enough, or when a company already has a cluster and a team looking after it. The same goes for an SWP391 team project: writing down why you did not use it, with a calculation, is a good answer in front of the committee.</p>

<h3>How companies do it</h3>
<ul><li>Costs are labelled by team, environment and namespace, and someone reviews them regularly.</li><li>requests, limits and ResourceQuota live in Git and are reviewed like code; changes go through CI or GitOps, not a manual <code>kubectl apply</code> on production.</li><li>Developers usually have read-only access to production and cannot raise their own quota.</li><li>Upgrades are planned a year ahead around end-of-support dates; staging goes first.</li><li>Test environments are stopped or shrunk outside working hours if the customer allows.</li><li>Outsourcing projects: write down who pays the bill and who is on call before accepting a “move it to Kubernetes” task.</li></ul>

<h3>The interviewer will ask</h3>
<p><strong>Intern/fresher — “Should a small project use Kubernetes?”</strong> Sample answer: usually not yet; one VPS with Compose is cheaper and less work, unless you must run across several machines. Follow-up: “Why?” A cluster has fixed costs: a spare machine, reserved resources, upgrades. Common mistake: “Kubernetes is more modern, so use it”.</p>
<p><strong>1–2 years — “Why can't a 4 GB node hold 4 GB of Pods?”</strong> Sample answer: Allocatable is Capacity minus kubeReserved, systemReserved and eviction thresholds; DaemonSets take more. Follow-up: “Does the scheduler look at real usage or requests?” Requests. Common mistake: saying the scheduler checks free memory.</p>
<p><strong>1–2 years — “The cluster bill jumped. What do you check?”</strong> Sample answer: when the node count changed, which namespace raised requests or replicas, whether an HPA hit its cap, forgotten disks or load balancers, whether a version slid into extended support. Follow-up: “How do you stop it recurring?” Quotas, budget alerts, review. Common mistake: deleting resources before knowing whose they are.</p>
<p><strong>3+ years — “Argue for or against your manager's plan to move to Kubernetes.”</strong> Sample answer: name the measurable pain, compute total cost including hours with stated assumptions, compare cheaper options (a better script, a PaaS), propose a one-service trial with a way back. Follow-up: “Which assumption would flip the conclusion?” Hourly cost, number of services, deploy frequency, availability needs. Common mistake: giving a number without its assumptions.</p>

<h3>📦 Files for this lesson: copy them to your machine</h3>
<p><code>k8s/labflow.yaml</code> (read by 01):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          resources:
            requests: { cpu: 250m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests: { cpu: 200m, memory: 512Mi }
            limits: { memory: 512Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: labflow
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          # Learning only. Real passwords belong in a Secret (lesson 4.2)
          env:
            - name: POSTGRES_PASSWORD
              value: chi-de-hoc-tren-kind
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }</code></pre>
<p><code>01-node.mjs</code></p>
<pre><code class="language-javascript">// How many nodes? Allocatable = Capacity - kubeReserved - systemReserved - eviction threshold
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const apps = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/node.yaml&#96;, 'utf8'));
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseFloat(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const n = c.node;
const alloc = {
  cpu: mCPU(n.capacity.cpu) - mCPU(n.kubeReserved.cpu) - mCPU(n.systemReserved.cpu),
  mem: MiB(n.capacity.memory) - MiB(n.kubeReserved.memory) - MiB(n.systemReserved.memory) - MiB(n.evictionHard.memory),
};
const choApp = { cpu: alloc.cpu - mCPU(c.moiNode.cpu), mem: alloc.mem - MiB(c.moiNode.memory) };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources');
for (const d of apps) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
console.log(&#96;mua mỗi node:      &#36;{mCPU(n.capacity.cpu)}m CPU, &#36;{MiB(n.capacity.memory)}Mi RAM&#96;);
console.log(&#96;Allocatable:       &#36;{alloc.cpu}m CPU, &#36;{alloc.mem}Mi RAM&#96;);
console.log(&#96;còn cho app bạn:   &#36;{choApp.cpu}m CPU, &#36;{choApp.mem}Mi RAM&#96;);

const pods = [];
for (const d of apps) {
  const r = d.spec.template.spec.containers[0].resources.requests;
  for (let i = 0; i &lt; d.spec.replicas; i++) pods.push({ ten: d.metadata.name, cpu: mCPU(r.cpu), mem: MiB(r.memory) });
}
const tong = pods.reduce((s, p) =&gt; ({ cpu: s.cpu + p.cpu, mem: s.mem + p.mem }), { cpu: 0, mem: 0 });
console.log(&#96;LabFlow xin:       &#36;{tong.cpu}m CPU, &#36;{tong.mem}Mi RAM (&#36;{pods.length} Pod, chỉ tính requests)&#96;);

// Trial packing: biggest Pod first, first node with room (simplified, no scoring like the real scheduler)
const xepDuoc = (soNode) =&gt; {
  const ds = Array.from({ length: soNode }, () =&gt; ({ ...choApp }));
  return [...pods].sort((a, b) =&gt; b.mem - a.mem).every((p) =&gt; {
    const nd = ds.find((x) =&gt; x.cpu &gt;= p.cpu &amp;&amp; x.mem &gt;= p.mem);
    if (!nd) return false;
    nd.cpu -= p.cpu; nd.mem -= p.mem;
    return true;
  });
};
let vua = 1;
while (!xepDuoc(vua) &amp;&amp; vua &lt; 20) vua++;
if (!xepDuoc(vua)) { console.log('Có Pod to hơn một node: tăng cỡ node'); process.exit(1); }
const mua = vua + c.chiuMatNode;
console.log(&#96;vừa đủ chỗ:        &#36;{vua} node&#96;);
console.log(&#96;chịu mất &#36;{c.chiuMatNode} node:    &#36;{mua} node&#96;);
const pct = (x) =&gt; &#96;&#36;{Math.round(x * 100)}%&#96;;
console.log(&#96;RAM app xin / RAM trả tiền: &#36;{pct(tong.mem / (mua * MiB(n.capacity.memory)))}&#96;);</code></pre>
<p><code>02-tong-chi-phi.mjs</code></p>
<pre><code class="language-javascript">// Monthly total = bill + hours x hourly price
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/bang-gia.yaml&#96;, 'utf8'));
const g = c.gia;
const gioCong = Number(process.env.GIO_GIA ?? g.motGioNguoi);
console.log('PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)');
console.log(&#96;một giờ công = &#36;{gioCong} USD&#96;);
console.log('phương án             hoá đơn   công người       TỔNG  (USD/tháng)');
for (const p of c.phuongAn) {
  const hoaDon = p.soVps * g.vps + p.soNode * g.node + p.soCum * c.phiControlPlaneGio * c.gioMoiThang
    + p.soLB * g.loadBalancer + g.oDiaVaSaoLuu + g.logVaMetrics
    + g.gbRaMoiThang * g.giaMotGbRa;
  const cong = p.gioCongThang * gioCong;
  console.log(&#96;&#36;{p.ten.padEnd(20)} &#36;{hoaDon.toFixed(0).padStart(8)} &#36;{cong.toFixed(0).padStart(12)} &#36;{(hoaDon + cong).toFixed(0).padStart(10)}&#96;);
}</code></pre>
<p><code>03-hoa-von.mjs</code></p>
<pre><code class="language-javascript">// At how many services does a managed cluster become cheaper? (very rough model)
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/hoa-von.yaml&#96;, 'utf8'));
const tinh = (p, sv) =&gt; p.hoaDon + (p.gioCoDinh + c.deployMoiServiceMoiThang * sv * p.gioMoiLanDeploy) * c.giaMotGio;
console.log('PHÉP TÍNH ƯỚC LƯỢNG (mọi hệ số là giả định trong hoa-von.yaml)');
console.log('service   Compose   managed   rẻ hơn');
for (const sv of [1, 3, 5, 10, 20, 30]) {
  const a = tinh(c.compose, sv), b = tinh(c.managed, sv);
  console.log(&#96;&#36;{String(sv).padStart(7)} &#36;{a.toFixed(0).padStart(9)} &#36;{b.toFixed(0).padStart(9)}   &#36;{a &lt;= b ? 'Compose' : 'managed'}&#96;);
}
let hv = 1;
while (hv &lt;= 500 &amp;&amp; tinh(c.compose, hv) &lt;= tinh(c.managed, hv)) hv++;
console.log(hv &gt; 500 ? 'Không hoà vốn trong 500 service đầu' : &#96;Điểm đổi chiều: từ &#36;{hv} service&#96;);</code></pre>
<p><code>04-lich-nang-cap.mjs</code></p>
<pre><code class="language-javascript">// Upgrade plan: never skip a minor (kubeadm), each release has an end-of-support date
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/lich.yaml&#96;, 'utf8'));
const ngay = (d) =&gt; new Date(d).toISOString().slice(0, 10);
const con = (d) =&gt; Math.round((new Date(d) - new Date(c.homNay)) / 86400000);
console.log('PHÉP TÍNH từ ngày trên trang kubernetes.io/releases');
console.log(&#96;hôm nay &#36;{ngay(c.homNay)}, cụm đang chạy &#36;{c.cumDangChay}&#96;);
const i = c.banHoTro.findIndex((b) =&gt; b.ban === c.cumDangChay);
if (i &lt; 0) { console.log('Bản này không còn trong danh sách được hỗ trợ'); process.exit(1); }
for (const b of c.banHoTro.slice(i)) console.log(&#96;&#36;{b.ban}: hết hỗ trợ &#36;{ngay(b.het)}, còn &#36;{con(b.het)} ngày&#96;);
const moi = c.banHoTro.at(-1).ban;
const buoc = c.banHoTro.slice(i).map((b) =&gt; b.ban);
console.log(&#96;đường lên bản mới nhất: &#36;{buoc.join(' -&gt; ')}&#96;);
console.log(&#96;số lần nâng: &#36;{buoc.length - 1}, ước tính &#36;{(buoc.length - 1) * c.gioMotLanNang} giờ (giả định &#36;{c.gioMotLanNang} giờ/lần)&#96;);
if (c.cumDangChay === moi) console.log('đang ở bản mới nhất: vẫn phải vá bản patch');</code></pre>
<p><code>05-quota.mjs</code></p>
<pre><code class="language-javascript">// ResourceQuota: a Pod that would exceed the cap is rejected by the API server (403)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{import.meta.dirname}/quota.yaml&#96;, 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
const q = docs.find((d) =&gt; d.kind === 'ResourceQuota').spec.hard;
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseFloat(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const res = dep.spec.template.spec.containers[0].resources;
const replicas = Number(process.env.REPLICAS ?? dep.spec.replicas);
const moi = { pods: 1, 'requests.cpu': mCPU(res.requests.cpu), 'requests.memory': MiB(res.requests.memory), 'limits.memory': MiB(res.limits.memory) };
const tran = { pods: Number(q.pods), 'requests.cpu': mCPU(q['requests.cpu']), 'requests.memory': MiB(q['requests.memory']), 'limits.memory': MiB(q['limits.memory']) };
const dung = Object.fromEntries(Object.keys(tran).map((k) =&gt; [k, 0]));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas');
let taoDuoc = 0;
for (let i = 1; i &lt;= replicas; i++) {
  const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + moi[k] &gt; tran[k]);
  if (vuot.length) { console.log(&#96;Pod &#36;{i}: TỪ CHỐI (403) vì vượt &#36;{vuot.join(', ')}&#96;); break; }
  for (const k of Object.keys(tran)) dung[k] += moi[k];
  taoDuoc++;
  console.log(&#96;Pod &#36;{i}: nhận, requests.memory đã dùng &#36;{dung['requests.memory']}/&#36;{tran['requests.memory']}Mi&#96;);
}
console.log(&#96;kết quả: &#36;{taoDuoc}/&#36;{replicas} Pod được tạo&#96;);
console.log('--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---');
process.stdout.write(execFileSync('kubectl', ['create', 'quota', 'ngan-sach', '-n', 'bai-10-2',
  '--hard=pods=6,requests.cpu=1,requests.memory=1Gi,limits.memory=1Gi', '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } }));</code></pre>
<p><code>06-chia-tien.mjs</code></p>
<pre><code class="language-javascript">// Split node money by namespace using requests; what nobody requested is "empty"
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/chia-tien.yaml&#96;, 'utf8'));
const tien = (mi) =&gt; (mi / c.ramCumMi * c.tienNodeThang).toFixed(1).padStart(6);
console.log('PHÉP TÍNH ƯỚC LƯỢNG (số trong chia-tien.yaml là giả định, chỉ chia theo RAM)');
console.log('namespace      theo request   xin mà không dùng  (USD/tháng)');
let xin = 0;
for (const n of c.namespace) {
  xin += n.requestMi;
  console.log(&#96;&#36;{n.ten.padEnd(14)} &#36;{tien(n.requestMi).padStart(12)} &#36;{tien(Math.max(0, n.requestMi - n.dungThatMi)).padStart(19)}&#96;);
}
console.log(&#96;&#36;{'không ai xin'.padEnd(14)} &#36;{tien(c.ramCumMi - xin).padStart(12)}&#96;);</code></pre>
<p>The files <code>node.yaml</code>, <code>bang-gia.yaml</code>, <code>hoa-von.yaml</code>, <code>lich.yaml</code>, <code>quota.yaml</code> and <code>chia-tien.yaml</code> are printed above.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>01-node.mjs</code>. Change <code>chiuMatNode: 0</code>, guess how many nodes to buy, then run again.</li><li>Put <code>chiuMatNode</code> back to 1. In <code>k8s/labflow.yaml</code> raise the <code>api</code> <code>replicas</code> to 6, guess, then run.</li><li>Fill <code>bang-gia.yaml</code> with prices you read yourself on an official pricing page (note the date in a comment) and the hours you estimate for your project.</li><li>Run <code>05-quota.mjs</code> with <code>REPLICAS=3</code>. Then change <code>requests.memory</code> in the quota to <code>512Mi</code> and run again without the variable. Only the simulation half changes; the <code>kubectl</code> half still prints <code>1Gi</code> because it is hard-coded in <code>05-quota.mjs</code>. Afterwards put <code>quota.yaml</code> back to <code>1Gi</code>, before typing the commands in section 9.</li><li>Write 5 lines: should your project move to Kubernetes, and which wrong assumption would change the answer.</li></ol><p><strong>Done when:</strong> step 1 prints <code>chịu mất 0 node:    2 node</code>; the second run of step 4 creates only 2 of 5 Pods; the table from step 3 carries the date the prices were read; the text of step 5 names at least one concrete assumption.</p></div>
<p>The full cost table for LabFlow is the project milestone of the <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">chapter 10 lab</a>. Next lesson: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 — interview questions</a>.</p>

<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">TCO (total cost of ownership)</span><span class="v">Everything paid to get and keep a system, people's work included.</span></div><div class="kv"><span class="k">Capacity</span><span class="v">The CPU and memory a node has.</span></div><div class="kv"><span class="k">Allocatable</span><span class="v">What a node can give to Pods after reservations.</span></div><div class="kv"><span class="k">N+1</span><span class="v">One spare machine, so losing one still leaves enough room.</span></div><div class="kv"><span class="k">HA (high availability)</span><span class="v">The system keeps serving when one part fails.</span></div><div class="kv"><span class="k">ResourceQuota</span><span class="v">A cap on total resources and object counts in a namespace.</span></div><div class="kv"><span class="k">Break-even</span><span class="v">The point where two options cost the same.</span></div></div>

<h3>📌 Summary</h3>
<ul><li>The real cost is the bill, people's hours and risk.</li><li>You cannot use all of a node: reservations, system Pods and a spare machine take part of it.</li><li>The control plane fee is per cluster and hour; more environments mean more fees.</li><li>Upgrades are mandatory, one minor version at a time, and need an owner.</li><li>ResourceQuota and honest requests help cap and split the bill.</li><li>One VPS is still enough for many projects; every break-even depends on assumptions.</li></ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Kubernetes — Reserve compute resources</span><span class="lc-sub">How Allocatable is computed.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">🧾</span><span class="lc-body"><span class="lc-title">Kubernetes — Resource Quotas</span><span class="lc-sub">Capping a namespace and what gets rejected.</span></span></a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener"><span class="lc-ico">📅</span><span class="lc-body"><span class="lc-title">Kubernetes — Releases</span><span class="lc-sub">End-of-support date of each release, for planning upgrades.</span></span></a>
<a class="link-card" href="https://aws.amazon.com/eks/pricing/" target="_blank" rel="noopener"><span class="lc-ico">💵</span><span class="lc-body"><span class="lc-title">Amazon EKS — Pricing</span><span class="lc-sub">Control plane fee; re-read it because prices change.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.2 · Chi phí vận hành</span>
<h2>Giá thật của Kubernetes là hoá đơn cộng với giờ công cộng với rủi ro, không phải một dòng phí cụm</h2>
<p class="lead">Chạy Kubernetes tốn bao nhiêu, và đắt hơn Docker Compose trên một VPS ở chỗ nào? Học xong, bạn tính được số node phải mua, lập được bảng tổng chi phí mỗi tháng có ghi rõ giả định, đặt được trần tài nguyên cho một namespace và trả lời được “dự án này có đáng lên Kubernetes không”.</p>
<p>Các chương trình chạy được khi chưa có cụm: Node 22.18 trở lên, thêm <code>npm install js-yaml@4</code> ở thư mục gốc. Chép tệp ở mục 📦 vào <code>chay/k8s-10-2-chi-phi/</code>. Chương trình <code>05</code> cần thêm <code>kubectl</code>. Phần gõ trên cụm cần cụm kind dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. <strong>Bạn không phải trả đồng nào để học bài này.</strong></p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — chọn nền tảng, với giá thật</a>: so nền tảng bằng hai câu hỏi “mình còn phải tự lo tầng nào” và “mỗi tháng tốn bao nhiêu”. Còn <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a> đã nói khi nào chưa cần Kubernetes. Bài này không chép lại bảng giá, mà mổ xẻ <em>chi phí riêng của cụm</em>: phần máy bị giữ lại, phí control plane, giờ công và cách chặn hoá đơn phình to.</p></div>

<h3>1. Liên tưởng: giá mua xe và tiền nuôi xe</h3>
<p>Mua một chiếc xe tải để giao hàng, tiền mua xe chỉ là khởi đầu. Còn xăng, bảo hiểm, đăng kiểm, bãi đỗ, công tài xế, và những ngày xe nằm xưởng không giao được hàng. Người ta gọi tổng đó là <strong>TCO</strong> (total cost of ownership — tổng chi phí sở hữu).</p>
<p>Kubernetes giống ban quản lý một chuỗi quán ăn. Chuỗi mười chi nhánh thì ban quản lý đáng tiền. Một quán duy nhất mà vẫn thuê cả ban quản lý thì lương văn phòng có khi cao hơn tiền bán hàng.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hoá đơn</div><div class="lz-nsub">Tiền trả cho hãng: máy, phí cụm, cân bằng tải, ổ đĩa, mạng, log.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Giờ công</div><div class="lz-nsub">Học, dựng, nâng cấp, vá, gỡ lỗi, trực đêm. Không có trong hoá đơn nhưng có thật.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Rủi ro</div><div class="lz-nsub">Một lần nâng cấp hỏng hoặc cấu hình sai làm dịch vụ ngừng. Khó tính thành tiền, vẫn phải ghi ra.</div></div></div></div>

<h3>2. Mua 4096Mi không có nghĩa là được dùng 4096Mi</h3>
<p>Mỗi node phải giữ lại một phần cho chính nó. <strong>kubelet</strong> (người quản lý ca trên từng máy) tính phần cấp được cho Pod, gọi là <strong>Allocatable</strong>, bằng cách lấy <strong>Capacity</strong> (toàn bộ tài nguyên của máy) trừ đi ba khoản:</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">kubeReserved</span><span class="lz-v">Phần giữ cho kubelet và container runtime (bộ chạy container).</span></div><div class="lz-layer"><span class="lz-k">systemReserved</span><span class="lz-v">Phần giữ cho hệ điều hành: sshd, systemd…</span></div><div class="lz-layer"><span class="lz-k">ngưỡng đuổi Pod</span><span class="lz-v">Vùng đệm: RAM còn dưới ngưỡng thì kubelet đuổi bớt Pod. Mặc định trên Linux là memory.available dưới 100Mi.</span></div><div class="lz-layer"><span class="lz-k">DaemonSet, Pod hệ thống</span><span class="lz-v">DaemonSet là loại chạy một bản trên mỗi node. Nằm TRONG Allocatable nhưng node nào cũng phải chạy (mạng, thu log…), nên app bạn không được dùng.</span></div><div class="lz-layer"><span class="lz-k">app của bạn</span><span class="lz-v">Phần còn lại.</span></div></div>
<p>Tiếp theo là một câu hỏi tốn tiền: nếu một node chết, Pod của nó có chỗ để dựng lại không? Muốn có thì phải mua dư ít nhất một node. Đó gọi là cấu hình <strong>N+1</strong> (đủ dùng cộng một máy dự phòng).</p>
<p>Chương trình đọc đúng manifest LabFlow của bài (7 Pod) và tệp giả định về node. Ảnh <code>nginx</code> trong manifest chỉ đứng thế chỗ cho ảnh app; thứ được tính là số bản và requests.</p>
<pre><code class="language-yaml"># GIẢ ĐỊNH để tập tính, không phải số của hãng nào. Thay bằng số đọc từ "kubectl describe node"
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  kubeReserved: { cpu: 100m, memory: 400Mi }
  systemReserved: { cpu: 100m, memory: 200Mi }
  evictionHard: { memory: 100Mi }
# DaemonSet và Pod hệ thống: MỖI node đều tốn (giả định)
moiNode: { cpu: 200m, memory: 300Mi }
# Số node được phép mất mà Pod vẫn còn chỗ
chiuMatNode: 1</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/01-node.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources
đọc được: Deployment/api
đọc được: Deployment/web
đọc được: Deployment/worker
đọc được: StatefulSet/postgres
đọc được: Deployment/redis
mua mỗi node:      2000m CPU, 4096Mi RAM
Allocatable:       1800m CPU, 3396Mi RAM
còn cho app bạn:   1600m CPU, 3096Mi RAM
LabFlow xin:       1600m CPU, 3328Mi RAM (7 Pod, chỉ tính requests)
vừa đủ chỗ:        2 node
chịu mất 1 node:    3 node
RAM app xin / RAM trả tiền: 27%</div>
<p>Đọc từng dòng. Mua 4096Mi, còn 3096Mi cho app. LabFlow xin 3328Mi nên một node không đủ, phải hai. Chịu được mất một node thì phải ba. Cuối cùng app chỉ <em>xin</em> khoảng một phần tư số RAM bạn trả tiền. Đây không phải lãng phí thuần tuý: phần lớn là giá của khả năng sống sót khi hỏng máy.</p>
<p>Đổi mỗi node thành <code>memory: 8192Mi</code> trong <code>node.yaml</code> rồi chạy lại:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources
đọc được: Deployment/api
đọc được: Deployment/web
đọc được: Deployment/worker
đọc được: StatefulSet/postgres
đọc được: Deployment/redis
mua mỗi node:      2000m CPU, 8192Mi RAM
Allocatable:       1800m CPU, 7492Mi RAM
còn cho app bạn:   1600m CPU, 7192Mi RAM
LabFlow xin:       1600m CPU, 3328Mi RAM (7 Pod, chỉ tính requests)
vừa đủ chỗ:        1 node
chịu mất 1 node:    2 node
RAM app xin / RAM trả tiền: 20%</div>
<p>Số node giảm, nhưng hãy nhìn CPU: LabFlow xin đúng 1600m, vừa khít 1600m của một node. Thêm một bản API nữa là một node không còn chứa nổi vì <em>CPU</em>, dù RAM còn thừa. Mô phỏng này chỉ xếp theo requests, không xét affinity, taint, cổng hay ổ đĩa gắn theo vùng. Riêng PostgreSQL: ổ đĩa của nó phải gắn lại được ở node khác thì Pod mới dời đi được (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-1-volume">bài 5.1</a>). Gắn lại được vẫn chưa đủ. PostgreSQL ở đây là StatefulSet: khi node mất liên lạc, Pod cũ kẹt ở <code>Terminating</code> và controller <em>không</em> tạo Pod thay cho tới khi biết chắc node đã chết (xem hàng “Máy chết” ở mục 7). Việc tự dựng bù áp dụng cho Pod của Deployment; N+1 chỉ chuẩn bị sẵn chỗ, không tự cứu database.</p>
<div class="callout warn"><p>Tự dựng bằng <strong>kubeadm</strong> (công cụ chính thức để dựng cụm) thì tài liệu yêu cầu mỗi máy ít nhất 2 GB RAM, máy control plane ít nhất 2 CPU. Muốn control plane có HA (high availability — sẵn sàng cao, hỏng một máy vẫn chạy) cần từ <strong>ba</strong> máy control plane trở lên. Đó là ba máy chưa chạy một dòng app nào của bạn.</p></div>

<h3>3. Bạn đang ở đâu trong cụm</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Báo Capacity và Allocatable</span><span class="lz-d">Mỗi node tự khai với API server; số này lưu trong etcd (sổ ghi trạng thái của cụm).</span></div><div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Kiểm ResourceQuota</span><span class="lz-d">Khi có yêu cầu tạo Pod, bước admission (kiểm soát nhận vào) so với trần của namespace.</span></div><div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Cộng requests</span><span class="lz-d">Chỉ đặt Pod lên node còn đủ Allocatable chưa ai xin. Không đủ thì Pod Pending.</span></div><div class="lz-step"><span class="lz-k">controller manager</span><span class="lz-t">Giữ đủ số bản</span><span class="lz-d">Pod mất thì tạo lại; HPA (tự tăng giảm số Pod) cũng chạy ở đây. Nó chỉ đổi số Pod, không thêm node.</span></div></div>
<p>kube-proxy (chuyển lưu lượng của Service) và CoreDNS (tổng đài tên trong cụm) cũng ăn tài nguyên. Chúng nằm trong khoản “Pod hệ thống” ở trên.</p>
<h4>Ba đòn bẩy trên tiền máy</h4>
<p><strong>Một: số node co giãn theo nhu cầu.</strong> Việc này do <strong>Cluster Autoscaler</strong> (bộ tự thêm bớt node) làm, và chỉ khi nó được cài hoặc bật. Ví dụ: giờ cao điểm HPA tăng API từ 2 lên 6 bản.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">HPA tăng số Pod</span><span class="lz-d">Chỉ sửa số bản. Số máy vẫn như cũ.</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Có Pod Pending</span><span class="lz-d">Không node nào còn đủ chỗ theo requests. Không có autoscaler thì Pod cứ đứng chờ.</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cluster Autoscaler thêm node</span><span class="lz-d">Trong giới hạn số node bạn đặt. Máy mới cần thời gian khởi động và bắt đầu tính tiền.</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Hết cao điểm, bớt node</span><span class="lz-d">Node thừa được gỡ nếu Pod trên đó dời được sang node khác.</span></div></div>
<p><strong>Hai: chọn cỡ node.</strong> Mỗi node đều mất phần giữ lại và Pod hệ thống, nên nhiều node nhỏ thì hao nhiều hơn. Node to hao ít hơn, nhưng chết một cái là mất nhiều Pod và node dự phòng cũng to. Số ở mục 2: ba node 4096Mi là 12288Mi phải trả, hai node 8192Mi là 16384Mi. Ít máy hơn chưa chắc rẻ hơn; hãy tính bằng giá thật của từng cỡ.</p>
<p><strong>Ba: máy spot/preemptible</strong> (máy dư của hãng, giá rẻ hơn). Đổi lại hãng có thể thu hồi bất cứ lúc nào. Hợp với việc chạy lại được hoặc có nhiều bản, như worker xử lý hàng đợi. Không hợp cho database chỉ có một bản.</p>

<h3>4. Hoá đơn cộng giờ công</h3>
<p>Các dòng của hoá đơn managed đã mổ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>. Điều cần nhớ: phí control plane tính theo <em>cụm</em> và theo <em>giờ</em>, kể cả khi không ai truy cập. Với Amazon EKS, trang giá đọc ngày 09/12/2026 ghi 0,10 USD mỗi cụm mỗi giờ khi phiên bản còn hỗ trợ chuẩn, 0,60 USD khi sang hỗ trợ mở rộng. Tách dev, staging, production thành ba cụm là nhân ba khoản đó.</p>
<p>Giờ đặt ba cách chạy cạnh nhau. <strong>Chỉ phí control plane là giá đọc từ trang hãng; mọi giá máy và mọi giờ công đều là giả định</strong>, bạn phải thay bằng số của mình:</p>
<pre><code class="language-yaml"># TOÀN BỘ là GIẢ ĐỊNH để tập tính, TRỪ phiControlPlaneGio
gioMoiThang: 730
# Phí control plane Amazon EKS, hỗ trợ chuẩn (USD/cụm/giờ), đọc trang giá ngày 09/12/2026
phiControlPlaneGio: 0.10
gia:
  motGioNguoi: 5          # USD cho một giờ công của người vận hành (giả định)
  vps: 30                 # USD/tháng, một VPS (giả định)
  node: 30                # USD/tháng, một máy làm node (giả định)
  loadBalancer: 15        # USD/tháng (giả định)
  oDiaVaSaoLuu: 8         # USD/tháng (giả định)
  logVaMetrics: 10        # USD/tháng (giả định)
  gbRaMoiThang: 100       # GB dữ liệu đi ra Internet mỗi tháng (egress, giả định)
  giaMotGbRa: 0.05        # USD mỗi GB đi ra (giả định)
# CHƯA tính: traffic giữa các zone
phuongAn:
  - ten: Compose + 1 VPS
    soVps: 1
    soNode: 0
    soCum: 0
    soLB: 0
    gioCongThang: 4
  - ten: K8s tự dựng (HA)
    soVps: 0
    soNode: 6             # 3 máy control plane + 3 worker
    soCum: 0
    soLB: 1
    gioCongThang: 24
  - ten: K8s managed
    soVps: 0
    soNode: 3
    soCum: 1
    soLB: 1
    gioCongThang: 10</code></pre>
<p>Dòng <strong>egress</strong> (lưu lượng mạng đi ra Internet) được giả định 100 GB × 0,05 USD = 5 USD, tính như nhau cho cả ba phương án. Thực tế nhiều gói VPS đã kèm sẵn một lượng lưu lượng, còn hãng cloud tính theo cách riêng, nên hãy thay bằng số của bạn. Bảng này <strong>CHƯA tính traffic giữa các zone</strong> (khu máy chủ trong cùng một vùng). Xem thêm <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3</a>.</p>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs
GIO_GIA=0 node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs
GIO_GIA=25 node chay/k8s-10-2-chi-phi/02-tong-chi-phi.mjs</code></pre>
<p>Giờ công 5 USD:</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 5 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53           20         73
K8s tự dựng (HA)          218          120        338
K8s managed               201           50        251</div>
<p>Giờ công 0 USD (bạn tự làm lúc rảnh và coi là không tốn gì):</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 0 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53            0         53
K8s tự dựng (HA)          218            0        218
K8s managed               201            0        201</div>
<p>Giờ công 25 USD:</p>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)
một giờ công = 25 USD
phương án             hoá đơn   công người       TỔNG  (USD/tháng)
Compose + 1 VPS            53          100        153
K8s tự dựng (HA)          218          600        818
K8s managed               201          250        451</div>
<p>Bài học không nằm ở con số 73 hay 451, vì chúng do giả định sinh ra. Nằm ở hình dạng: giờ công càng đắt thì phương án nhiều việc tay càng thua, và “tự dựng để khỏi trả phí cụm” là phương án đắt nhất khi tính cả người. Trong bảng giả định này, ngay cả khi công bằng 0, cụm vẫn đắt hơn một VPS.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — so giá VPS với riêng phí control plane.</strong> “Phí cụm chỉ bằng vài cốc cà phê” là câu thiếu: node, cân bằng tải, ổ đĩa, lưu lượng mạng, log, và cả node dự phòng mới là phần còn lại. Cách tránh: luôn liệt kê đủ dòng, ghi ngày đọc giá, cộng thêm cột giờ công.</p></div>

<h3>5. Công vận hành: việc lặp lại không bao giờ hết</h3>
<table><thead><tr><th>Việc</th><th>Nhịp</th><th>Compose + 1 VPS</th><th>Cụm managed</th></tr></thead><tbody><tr><td>Nâng phiên bản điều phối</td><td>Kubernetes ra khoảng 3 bản minor mỗi năm, mỗi bản được vá khoảng 1 năm</td><td>Nâng Docker, không có lịch ép gắt như vậy</td><td>Bắt buộc, theo lịch của hãng</td></tr><tr><td>Vá hệ điều hành</td><td>Liên tục</td><td>Bạn</td><td>Hãng ra bản; ai bấm tuỳ chế độ</td></tr><tr><td>Chứng chỉ của cụm</td><td>Chứng chỉ client do kubeadm cấp hết hạn sau 1 năm, được gia hạn khi nâng control plane</td><td>Không có</td><td>Hãng lo phần control plane</td></tr><tr><td>Add-on (phần cắm thêm): Ingress controller, cert-manager, metrics-server…</td><td>Theo từng dự án</td><td>Ít hơn (nginx, certbot)</td><td>Phần lớn vẫn bạn theo dõi</td></tr><tr><td>Sao lưu và tập khôi phục dữ liệu</td><td>Định kỳ</td><td>Bạn</td><td>Bạn</td></tr></tbody></table>
<p>Nâng cấp không được nhảy cóc: tài liệu kubeadm ghi bỏ qua bản minor là không được hỗ trợ. Từ 1.35 lên 1.37 phải đi qua 1.36. Chương trình sau tính từ ngày hết hỗ trợ thật của <em>dự án Kubernetes gốc</em>. EKS, GKE, AKS có lịch hỗ trợ riêng (“hỗ trợ mở rộng” ở mục 4 là một phần lịch của EKS): cụm managed phải tra lịch của hãng, không dùng các ngày này.</p>
<pre><code class="language-yaml"># Ngày hết hỗ trợ: trang kubernetes.io/releases, đọc 06/12/2026
# Đây là lịch của dự án Kubernetes gốc. Cụm managed: tra lịch của hãng
homNay: 2026-12-09
cumDangChay: "1.35"
banHoTro:
  - { ban: "1.35", het: 2027-02-28 }
  - { ban: "1.36", het: 2027-06-28 }
  - { ban: "1.37", het: 2027-10-28 }
# GIẢ ĐỊNH: giờ cho MỘT lần nâng một bản minor (đọc ghi chú, thử staging, nâng, theo dõi)
gioMotLanNang: 6</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/04-lich-nang-cap.mjs</code></pre>
<div class="out">PHÉP TÍNH từ ngày trên trang kubernetes.io/releases
hôm nay 2026-12-09, cụm đang chạy 1.35
1.35: hết hỗ trợ 2027-02-28, còn 81 ngày
1.36: hết hỗ trợ 2027-06-28, còn 201 ngày
1.37: hết hỗ trợ 2027-10-28, còn 323 ngày
đường lên bản mới nhất: 1.35 -&gt; 1.36 -&gt; 1.37
số lần nâng: 2, ước tính 12 giờ (giả định 6 giờ/lần)</div>
<p>Còn 81 ngày không có nghĩa là rảnh 81 ngày. Phải đọc ghi chú phát hành, tìm API sắp bị gỡ, thử trên staging, rồi mới đụng production. Con số 6 giờ là giả định; lần đầu của một người mới có thể lâu hơn nhiều.</p>
<p>Ngoài việc có lịch còn có việc <em>bất ngờ do hệ sinh thái đổi</em>. Hai ví dụ thật:</p>
<ul><li><strong>Ingress NGINX</strong> ngừng bảo trì: <a href="https://kubernetes.io/blog/2025/11/11/ingress-nginx-retirement/">thông báo ngày 11/11/2025</a> cho biết chỉ bảo trì cố gắng tới 03/2026, sau đó không còn vá bảo mật. Đội nào đang dùng phải bỏ công chuyển (<a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">bài 3.4</a>).</li><li><strong>Helm 3</strong>: theo <a href="https://helm.sh/blog/helm-v3-end-of-life">thông báo của Helm</a>, bản vá bảo mật hết ngày 10/02/2027. Pipeline đang gọi Helm 3 phải lên kế hoạch sang Helm 4.</li></ul>
<div class="note-ct"><p><strong>Rủi ro của nâng cấp.</strong> Reddit ngày 14/03/2023 (“Pi-Day”) sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24: cấu hình mạng Calico chọn node theo một nhãn không còn ở bản mới (xem danh mục <a href="https://k8s.af/">k8s.af</a>). Bài học: ngân sách phải có giờ cho việc thử nâng cấp ở môi trường giống production và có đường lui.</p></div>

<h3>6. Khi nào cụm bắt đầu lời: tự tính điểm hoà vốn</h3>
<p>Lợi ích của Kubernetes là <em>bớt việc tay trên mỗi service</em>. Ít service thì phần bớt được không bù nổi chi phí cố định. Mô hình dưới đây rất thô: giờ công = phần cố định + số lần deploy nhân số service nhân giờ mỗi lần.</p>
<pre><code class="language-yaml"># GIẢ ĐỊNH: giờ công mỗi tháng = phần cố định + số lần deploy x số service x giờ mỗi lần
giaMotGio: 5
deployMoiServiceMoiThang: 8
compose: { hoaDon: 53, gioCoDinh: 4, gioMoiLanDeploy: 0.25 }
managed: { hoaDon: 201, gioCoDinh: 10, gioMoiLanDeploy: 0.05 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/03-hoa-von.mjs</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (mọi hệ số là giả định trong hoa-von.yaml)
service   Compose   managed   rẻ hơn
      1        83       253   Compose
      3       103       257   Compose
      5       123       261   Compose
     10       173       271   Compose
     20       273       291   Compose
     30       373       311   managed
Điểm đổi chiều: từ 23 service</div>
<p>Với giả định này, đường hai bên cắt nhau ở 23 service. <strong>Đừng nhớ số 23.</strong> Sửa <code>gioMoiLanDeploy</code> của Compose từ 0.25 xuống 0.05 (bạn đã có script deploy tốt) rồi chạy lại: điểm hoà vốn biến mất. Script tốt trên một VPS làm lợi thế của cụm nhỏ đi nhiều. Mô hình cũng bỏ qua rủi ro, thời gian học ban đầu và giá trị của việc sống qua một máy hỏng.</p>

<h3>7. So với Compose + một VPS: từng việc một</h3>
<p>cuongthai.com hiện chạy Docker Compose trên một VPS 6 GB RAM, ảnh được build ở máy nhà. Bảng này hỏi: cụm thay được việc tay nào, và việc nào vẫn y nguyên?</p>
<table><thead><tr><th>Việc đang làm hoặc đã gặp</th><th>Cơ chế Kubernetes giúp</th><th>Phần cụm KHÔNG làm hộ</th></tr></thead><tbody><tr><td>Tráo container khi deploy</td><td>Deployment cập nhật dần</td><td>Đưa đúng ảnh, đúng commit</td></tr><tr><td>Smoke-test các route sau deploy</td><td>Readiness probe giữ Pod chưa sẵn sàng khỏi nhận khách</td><td>Probe không tự biết route nào bị thiếu</td></tr><tr><td>18/08/2026: ảnh backend sai, khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Cập nhật dần + readiness probe: bản mới không sẵn sàng thì bản cũ chưa bị thay hết</td><td>Không sửa được ảnh hỏng</td></tr><tr><td>03/07/2026: hai quy trình deploy đua nhau, schema đi sau ảnh</td><td>Một đường deploy duy nhất, ví dụ GitOps (cụm tự làm theo những gì ghi trong Git)</td><td>Thứ tự migration vẫn do bạn thiết kế</td></tr><tr><td>Đĩa đầy khi build; job dọn đĩa hằng tuần</td><td>kubelet tự dọn ảnh không dùng khi đĩa gần đầy</td><td>Không dọn dữ liệu, cache build hay bucket của bạn</td></tr><tr><td>Build trên VPS bị giết, exit 137</td><td>requests/limits ngăn một Pod ăn hết máy</td><td>Vượt limit của mình vẫn bị OOMKilled (<a href="/courses/kubernetes/learn?lessonSlug=k8s-6-2-tai-nguyen">bài 6.2</a>)</td></tr><tr><td>Máy chết</td><td>Nhiều node: Pod của <strong>Deployment</strong> được dựng ở node khác (không tức thì; mặc định còn chờ 300 giây sau khi phát hiện)</td><td>Một node thì không có chỗ nào để dời. Pod của StatefulSet (postgres) không tự được dựng bù</td></tr></tbody></table>
<div class="callout warn"><p><strong>StatefulSet khi node mất liên lạc.</strong> Cụm không phân biệt được máy đã tắt hay chỉ đứt mạng. Nếu máy cũ còn chạy mà có thêm một postgres thứ hai cùng tên, dữ liệu có thể hỏng. Vì vậy Pod cũ kẹt <code>Terminating</code> và không có Pod thay, dù ổ đĩa gắn lại được. Người vận hành (hoặc một cơ chế tự động) phải xác nhận node đã tắt hẳn, rồi mới xoá object Node, hoặc đánh taint (dấu cấm trên node) <code>node.kubernetes.io/out-of-service</code>, hoặc force delete (xoá cưỡng bức) Pod. N+1 không tự cứu database.</p></div>
<p>Hàng cuối là điểm mấu chốt về tiền. <strong>Kubernetes trên một VPS</strong> vẫn có một điểm chết duy nhất, lại thêm chi phí RAM và công vận hành của control plane.</p>

<h3>8. Chặn hoá đơn phình: trần cho mỗi namespace</h3>
<p><strong>ResourceQuota</strong> (hạn mức tài nguyên) giống ngân sách của một phòng ban: trong namespace này, tổng suất đăng ký không được quá chừng đó. Vượt thì API server từ chối với mã 403. Với Deployment, <code>kubectl apply</code> không báo lỗi này: Deployment vẫn được tạo. Chỉ yêu cầu tạo Pod thứ năm do ReplicaSet controller (bộ giữ đủ số Pod) gửi bị từ chối. Lỗi nằm ở event <code>FailedCreate</code> của ReplicaSet, và không có Pod Pending nào để bạn nhìn thấy. Khi quota đã đặt trần cho CPU hay RAM, Pod mới phải khai requests hoặc limits tương ứng. Pod đã có sẵn không bị ảnh hưởng khi bạn đổi quota.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata:
  name: bai-10-2
---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
    limits.memory: 1Gi
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: tham-an
  namespace: bai-10-2
spec:
  replicas: 5
  selector:
    matchLabels: { app: tham-an }
  template:
    metadata:
      labels: { app: tham-an }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/05-quota.mjs</code></pre>
<div class="out">đọc được: Namespace/bai-10-2
đọc được: ResourceQuota/ngan-sach
đọc được: Deployment/tham-an
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas
Pod 1: nhận, requests.memory đã dùng 256/1024Mi
Pod 2: nhận, requests.memory đã dùng 512/1024Mi
Pod 3: nhận, requests.memory đã dùng 768/1024Mi
Pod 4: nhận, requests.memory đã dùng 1024/1024Mi
Pod 5: TỪ CHỐI (403) vì vượt requests.memory, limits.memory
kết quả: 4/5 Pod được tạo
--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    limits.memory: 1Gi
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
status: {}</div>
<p>Nửa đầu là mô phỏng: Pod thứ năm làm tổng RAM vượt 1Gi nên bị chặn. Nửa sau là manifest do <code>kubectl</code> thật sinh ra ở máy soạn, từ các giá trị viết cứng trong cờ <code>--hard</code> của <code>05-quota.mjs</code>. Nó không đọc <code>quota.yaml</code>: bạn sửa tệp thành <code>512Mi</code> thì phần này vẫn in <code>1Gi</code>. Chạy với <code>REPLICAS=4</code> thì cả bốn Pod đều lọt:</p>
<div class="out">đọc được: Namespace/bai-10-2
đọc được: ResourceQuota/ngan-sach
đọc được: Deployment/tham-an
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas
Pod 1: nhận, requests.memory đã dùng 256/1024Mi
Pod 2: nhận, requests.memory đã dùng 512/1024Mi
Pod 3: nhận, requests.memory đã dùng 768/1024Mi
Pod 4: nhận, requests.memory đã dùng 1024/1024Mi
kết quả: 4/4 Pod được tạo
--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: bai-10-2
spec:
  hard:
    limits.memory: 1Gi
    pods: "6"
    requests.cpu: "1"
    requests.memory: 1Gi
status: {}</div>
<h4>Ai đang tiêu tiền?</h4>
<p>Hoá đơn của hãng tính theo máy, không tính theo đội. Cách chia đơn giản: mỗi namespace chịu phần tiền theo RAM nó <em>xin</em>, vì phần đã xin thì người khác không xin được nữa.</p>
<pre><code class="language-yaml"># GIẢ ĐỊNH: tiền node một tháng và phần cấp được của cả cụm (3 node x 3396Mi, xem 01)
tienNodeThang: 90
ramCumMi: 10188
namespace:
  - { ten: labflow-prod, requestMi: 3072, dungThatMi: 1900 }
  - { ten: labflow-dev, requestMi: 2048, dungThatMi: 500 }
  - { ten: monitoring, requestMi: 1536, dungThatMi: 1300 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-2-chi-phi/06-chia-tien.mjs</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (số trong chia-tien.yaml là giả định, chỉ chia theo RAM)
namespace      theo request   xin mà không dùng  (USD/tháng)
labflow-prod           27.1                10.4
labflow-dev            18.1                13.7
monitoring             13.6                 2.1
không ai xin           31.2</div>
<p>Dev xin nhiều mà dùng ít: đó là chỗ đáng giảm requests trước. Dòng “không ai xin” là phần Allocatable chưa ai khai trong bảng (chỗ dự phòng, Pod hệ thống chưa liệt kê). Phần giữ lại không hiện thành dòng riêng mà đã chia đều vào mọi dòng: <code>ramCumMi: 10188</code> là 3 × 3396Mi Allocatable, còn tiền là của cả máy. Phép chia này đơn giản hoá: chỉ tính RAM, lấy mức dùng tại một thời điểm. Muốn giảm requests phải đo nhiều ngày, gồm cả giờ cao điểm.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — “tiết kiệm” bằng cách xoá cả requests lẫn limits.</strong> Không khai gì thì scheduler coi Pod gần như không cần gì, nhồi nhiều Pod lên một node. Khi tải lên, chúng giành nhau RAM và Pod BestEffort (không khai gì) bị đuổi sớm. Cách tránh: đo mức dùng thật rồi đặt requests sát thực tế, đừng bỏ trống.</p></div>
<h4>Góc kẻ xấu</h4>
<p>Kẻ lấy được kubeconfig hoặc token của CI có quyền tạo Pod có thể chạy việc của họ (thường là đào tiền ảo) bằng tiền của bạn. Nếu cụm tự thêm node, hoá đơn tăng theo. Kẻ khác có thể bơm request giả để HPA nhân bản. Cách phòng: quyền tối thiểu (<a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>), ResourceQuota cho từng namespace, <code>maxReplicas</code> của HPA và trần số node có chủ đích, cảnh báo ngân sách ở tài khoản hãng. Quota không cản được người có quyền sửa chính quota.</p>

<h3>9. Gõ trên cụm kind của bạn</h3>
<p>Nếu bạn đã làm bước 4 ở 🧪 Thực hành, hãy trả <code>requests.memory</code> trong <code>quota.yaml</code> về <code>1Gi</code> trước. Để nguyên <code>512Mi</code> thì cụm chỉ tạo 2/5 Pod thay vì 4/5.</p>
<pre><code class="language-bash">kubectl describe node labflow-worker
kubectl get daemonsets -A
kubectl apply -f chay/k8s-10-2-chi-phi/quota.yaml
kubectl -n bai-10-2 get deployment tham-an
kubectl -n bai-10-2 describe resourcequota ngan-sach
kubectl -n bai-10-2 get events</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> trong phần mô tả node có hai khối <code>Capacity</code>, <code>Allocatable</code> và bảng tài nguyên đã được xin; danh sách DaemonSet có thành phần mạng và kube-proxy; Deployment <code>tham-an</code> dừng ở 4 trên 5 bản sẵn sàng; mô tả quota cho thấy RAM đã dùng bằng đúng trần; sự kiện có dòng <code>FailedCreate</code> kèm lời báo vượt quota. <strong>Đạt khi:</strong> bạn chỉ ra được con số nào làm Pod thứ năm bị chặn. Dọn: <code>kubectl delete namespace bai-10-2</code>.</p></div>
<div class="callout ok"><p><strong><code>Capacity</code> và <code>Allocatable</code> giống hệt nhau? Bạn không làm sai.</strong> Trên kind, hai số CPU và RAM này thường bằng nhau vì không giữ lại gì: mặc định không đặt kubeReserved, systemReserved, và <code>evictionHard</code> của kind không có <code>memory.available</code>. Trên node thật hoặc cụm managed, Allocatable mới nhỏ hơn như ở mục 2.</p></div>
<div class="callout warn"><p>Đừng lấy số node của kind để tính tiền. “Node” của kind là container trên cùng một máy, các node báo trùng tài nguyên của máy đó chứ không phải mỗi node có thêm máy riêng.</p></div>

<h3>10. Một VPS vẫn đủ khi nào</h3>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Một máy chịu nổi tải không?</span><span class="lz-d">Nổi, kể cả sau khi tối ưu và nâng cỡ máy: nghiêng về Compose.</span></div><div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Máy chết vài chục phút có chấp nhận được không?</span><span class="lz-d">Được, và đã tập khôi phục từ bản sao lưu: Compose vẫn hợp lý.</span></div><div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Nhiều đội và nhiều service cùng deploy không?</span><span class="lz-d">Một hai người, vài service: chi phí cố định của cụm khó được bù.</span></div><div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Có người nhận việc nâng cấp không?</span><span class="lz-d">Không ai: đừng dựng cụm production, kể cả managed.</span></div></div>
<p>Với cuongthai.com hôm nay: một người vận hành, vài thành phần, đã có script deploy và smoke-test. Ở lại Compose là lựa chọn hợp lý; học Kubernetes trên kind không tốn tiền hoá đơn. Đáng xem lại khi cần sống qua việc mất một máy, khi một máy không còn đủ, hoặc khi công ty đã có sẵn cụm và đội trông cụm. Với đồ án SWP391 cũng vậy: ghi lý do “không dùng” kèm bảng tính là một câu trả lời tốt trước hội đồng.</p>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Chi phí được gắn nhãn theo đội, môi trường, namespace; có người xem định kỳ.</li><li>requests, limits, ResourceQuota nằm trong Git và được review như mã; thay đổi đi qua CI hoặc GitOps, không <code>kubectl apply</code> tay lên production.</li><li>Lập trình viên (dev) thường chỉ có quyền đọc production, và không tự nới được quota của mình.</li><li>Lịch nâng cấp lên kế hoạch cả năm theo ngày hết hỗ trợ; staging (môi trường thử giống thật) nâng trước.</li><li>Môi trường thử được tắt hoặc thu nhỏ ngoài giờ nếu khách hàng cho phép.</li><li>Dự án outsourcing (làm thuê cho khách): ghi rõ ai trả hoá đơn và ai trực, trước khi nhận việc “đưa lên Kubernetes”.</li></ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Dự án nhỏ có nên dùng Kubernetes không?”</strong> Trả lời mẫu: thường là chưa; một VPS với Compose rẻ và ít việc hơn, trừ khi cần chạy trên nhiều máy. Hỏi tiếp: “Vì sao?” Vì cụm có chi phí cố định: máy dự phòng, tài nguyên giữ lại, nâng cấp. Lỗi hay gặp: “Kubernetes hiện đại hơn nên cứ dùng”.</p>
<p><strong>1–2 năm — “Vì sao node 4 GB không chứa được 4 GB Pod?”</strong> Trả lời mẫu: Allocatable bằng Capacity trừ kubeReserved, systemReserved và ngưỡng đuổi; DaemonSet còn chiếm thêm. Hỏi tiếp: “Scheduler nhìn mức dùng thật hay requests?” Requests. Lỗi hay gặp: nói scheduler xem RAM đang trống.</p>
<p><strong>1–2 năm — “Hoá đơn cụm tăng đột ngột, bạn xem gì?”</strong> Trả lời mẫu: số node thay đổi lúc nào, namespace nào tăng requests hoặc số bản, HPA có chạm trần không, có ổ đĩa hay load balancer bị bỏ quên không, phiên bản có sang hỗ trợ mở rộng không. Hỏi tiếp: “Làm sao để không lặp lại?” Quota, cảnh báo ngân sách, review. Lỗi hay gặp: đi xoá tài nguyên trước khi biết của ai.</p>
<p><strong>3+ năm — “Thuyết phục hoặc can sếp chuyện chuyển sang Kubernetes.”</strong> Trả lời mẫu: nêu vấn đề đang đau và đo được, tính tổng chi phí gồm giờ công với giả định ghi rõ, so với cách rẻ hơn (script tốt hơn, PaaS), đề xuất thử một service có đường lui. Hỏi tiếp: “Giả định nào làm kết luận đảo chiều?” Giờ công, số service, tần suất deploy, yêu cầu sẵn sàng. Lỗi hay gặp: đưa một con số mà không đưa giả định.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p><code>k8s/labflow.yaml</code> (01 đọc tệp này):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: api
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: { app: api }
  template:
    metadata:
      labels: { app: api }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          resources:
            requests: { cpu: 250m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: labflow
spec:
  replicas: 2
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          resources:
            requests: { cpu: 200m, memory: 512Mi }
            limits: { memory: 512Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: worker
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: { app: worker }
  template:
    metadata:
      labels: { app: worker }
    spec:
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: apps/v1
kind: StatefulSet
metadata:
  name: postgres
  namespace: labflow
spec:
  serviceName: postgres
  replicas: 1
  selector:
    matchLabels: { app: postgres }
  template:
    metadata:
      labels: { app: postgres }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          # Chỉ để học. Mật khẩu thật để trong Secret (bài 4.2)
          env:
            - name: POSTGRES_PASSWORD
              value: chi-de-hoc-tren-kind
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
---
apiVersion: apps/v1
kind: Deployment
metadata:
  name: redis
  namespace: labflow
spec:
  replicas: 1
  selector:
    matchLabels: { app: redis }
  template:
    metadata:
      labels: { app: redis }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }</code></pre>
<p><code>01-node.mjs</code></p>
<pre><code class="language-javascript">// Cần bao nhiêu node? Allocatable = Capacity - kubeReserved - systemReserved - ngưỡng đuổi
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = import.meta.dirname;
const apps = yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/k8s/labflow.yaml&#96;, 'utf8'));
const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/node.yaml&#96;, 'utf8'));
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseFloat(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const n = c.node;
const alloc = {
  cpu: mCPU(n.capacity.cpu) - mCPU(n.kubeReserved.cpu) - mCPU(n.systemReserved.cpu),
  mem: MiB(n.capacity.memory) - MiB(n.kubeReserved.memory) - MiB(n.systemReserved.memory) - MiB(n.evictionHard.memory),
};
const choApp = { cpu: alloc.cpu - mCPU(c.moiNode.cpu), mem: alloc.mem - MiB(c.moiNode.memory) };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Reserve Compute Resources');
for (const d of apps) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
console.log(&#96;mua mỗi node:      &#36;{mCPU(n.capacity.cpu)}m CPU, &#36;{MiB(n.capacity.memory)}Mi RAM&#96;);
console.log(&#96;Allocatable:       &#36;{alloc.cpu}m CPU, &#36;{alloc.mem}Mi RAM&#96;);
console.log(&#96;còn cho app bạn:   &#36;{choApp.cpu}m CPU, &#36;{choApp.mem}Mi RAM&#96;);

const pods = [];
for (const d of apps) {
  const r = d.spec.template.spec.containers[0].resources.requests;
  for (let i = 0; i &lt; d.spec.replicas; i++) pods.push({ ten: d.metadata.name, cpu: mCPU(r.cpu), mem: MiB(r.memory) });
}
const tong = pods.reduce((s, p) =&gt; ({ cpu: s.cpu + p.cpu, mem: s.mem + p.mem }), { cpu: 0, mem: 0 });
console.log(&#96;LabFlow xin:       &#36;{tong.cpu}m CPU, &#36;{tong.mem}Mi RAM (&#36;{pods.length} Pod, chỉ tính requests)&#96;);

// Xếp thử: Pod to trước, vào node đầu tiên còn chỗ (đơn giản hoá, không chấm điểm như scheduler thật)
const xepDuoc = (soNode) =&gt; {
  const ds = Array.from({ length: soNode }, () =&gt; ({ ...choApp }));
  return [...pods].sort((a, b) =&gt; b.mem - a.mem).every((p) =&gt; {
    const nd = ds.find((x) =&gt; x.cpu &gt;= p.cpu &amp;&amp; x.mem &gt;= p.mem);
    if (!nd) return false;
    nd.cpu -= p.cpu; nd.mem -= p.mem;
    return true;
  });
};
let vua = 1;
while (!xepDuoc(vua) &amp;&amp; vua &lt; 20) vua++;
if (!xepDuoc(vua)) { console.log('Có Pod to hơn một node: tăng cỡ node'); process.exit(1); }
const mua = vua + c.chiuMatNode;
console.log(&#96;vừa đủ chỗ:        &#36;{vua} node&#96;);
console.log(&#96;chịu mất &#36;{c.chiuMatNode} node:    &#36;{mua} node&#96;);
const pct = (x) =&gt; &#96;&#36;{Math.round(x * 100)}%&#96;;
console.log(&#96;RAM app xin / RAM trả tiền: &#36;{pct(tong.mem / (mua * MiB(n.capacity.memory)))}&#96;);</code></pre>
<p><code>02-tong-chi-phi.mjs</code></p>
<pre><code class="language-javascript">// Tổng chi phí một tháng = hoá đơn + giờ công x đơn giá
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/bang-gia.yaml&#96;, 'utf8'));
const g = c.gia;
const gioCong = Number(process.env.GIO_GIA ?? g.motGioNguoi);
console.log('PHÉP TÍNH ƯỚC LƯỢNG (giá và giờ công là giả định trong bang-gia.yaml)');
console.log(&#96;một giờ công = &#36;{gioCong} USD&#96;);
console.log('phương án             hoá đơn   công người       TỔNG  (USD/tháng)');
for (const p of c.phuongAn) {
  const hoaDon = p.soVps * g.vps + p.soNode * g.node + p.soCum * c.phiControlPlaneGio * c.gioMoiThang
    + p.soLB * g.loadBalancer + g.oDiaVaSaoLuu + g.logVaMetrics
    + g.gbRaMoiThang * g.giaMotGbRa;
  const cong = p.gioCongThang * gioCong;
  console.log(&#96;&#36;{p.ten.padEnd(20)} &#36;{hoaDon.toFixed(0).padStart(8)} &#36;{cong.toFixed(0).padStart(12)} &#36;{(hoaDon + cong).toFixed(0).padStart(10)}&#96;);
}</code></pre>
<p><code>03-hoa-von.mjs</code></p>
<pre><code class="language-javascript">// Bao nhiêu service thì cụm managed bắt đầu rẻ hơn? (mô hình rất thô)
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/hoa-von.yaml&#96;, 'utf8'));
const tinh = (p, sv) =&gt; p.hoaDon + (p.gioCoDinh + c.deployMoiServiceMoiThang * sv * p.gioMoiLanDeploy) * c.giaMotGio;
console.log('PHÉP TÍNH ƯỚC LƯỢNG (mọi hệ số là giả định trong hoa-von.yaml)');
console.log('service   Compose   managed   rẻ hơn');
for (const sv of [1, 3, 5, 10, 20, 30]) {
  const a = tinh(c.compose, sv), b = tinh(c.managed, sv);
  console.log(&#96;&#36;{String(sv).padStart(7)} &#36;{a.toFixed(0).padStart(9)} &#36;{b.toFixed(0).padStart(9)}   &#36;{a &lt;= b ? 'Compose' : 'managed'}&#96;);
}
let hv = 1;
while (hv &lt;= 500 &amp;&amp; tinh(c.compose, hv) &lt;= tinh(c.managed, hv)) hv++;
console.log(hv &gt; 500 ? 'Không hoà vốn trong 500 service đầu' : &#96;Điểm đổi chiều: từ &#36;{hv} service&#96;);</code></pre>
<p><code>04-lich-nang-cap.mjs</code></p>
<pre><code class="language-javascript">// Lịch nâng cấp: không nhảy cóc bản minor (kubeadm), mỗi bản có ngày hết hỗ trợ
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/lich.yaml&#96;, 'utf8'));
const ngay = (d) =&gt; new Date(d).toISOString().slice(0, 10);
const con = (d) =&gt; Math.round((new Date(d) - new Date(c.homNay)) / 86400000);
console.log('PHÉP TÍNH từ ngày trên trang kubernetes.io/releases');
console.log(&#96;hôm nay &#36;{ngay(c.homNay)}, cụm đang chạy &#36;{c.cumDangChay}&#96;);
const i = c.banHoTro.findIndex((b) =&gt; b.ban === c.cumDangChay);
if (i &lt; 0) { console.log('Bản này không còn trong danh sách được hỗ trợ'); process.exit(1); }
for (const b of c.banHoTro.slice(i)) console.log(&#96;&#36;{b.ban}: hết hỗ trợ &#36;{ngay(b.het)}, còn &#36;{con(b.het)} ngày&#96;);
const moi = c.banHoTro.at(-1).ban;
const buoc = c.banHoTro.slice(i).map((b) =&gt; b.ban);
console.log(&#96;đường lên bản mới nhất: &#36;{buoc.join(' -&gt; ')}&#96;);
console.log(&#96;số lần nâng: &#36;{buoc.length - 1}, ước tính &#36;{(buoc.length - 1) * c.gioMotLanNang} giờ (giả định &#36;{c.gioMotLanNang} giờ/lần)&#96;);
if (c.cumDangChay === moi) console.log('đang ở bản mới nhất: vẫn phải vá bản patch');</code></pre>
<p><code>05-quota.mjs</code></p>
<pre><code class="language-javascript">// ResourceQuota: Pod nào làm vượt trần thì API server từ chối (403)
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const docs = yaml.loadAll(fs.readFileSync(&#96;&#36;{import.meta.dirname}/quota.yaml&#96;, 'utf8'));
for (const d of docs) console.log(&#96;đọc được: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
const q = docs.find((d) =&gt; d.kind === 'ResourceQuota').spec.hard;
const dep = docs.find((d) =&gt; d.kind === 'Deployment');
const mCPU = (s) =&gt; (String(s).endsWith('m') ? parseFloat(s) : Number(s) * 1000);
const MiB = (s) =&gt; (String(s).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s));
const res = dep.spec.template.spec.containers[0].resources;
const replicas = Number(process.env.REPLICAS ?? dep.spec.replicas);
const moi = { pods: 1, 'requests.cpu': mCPU(res.requests.cpu), 'requests.memory': MiB(res.requests.memory), 'limits.memory': MiB(res.limits.memory) };
const tran = { pods: Number(q.pods), 'requests.cpu': mCPU(q['requests.cpu']), 'requests.memory': MiB(q['requests.memory']), 'limits.memory': MiB(q['limits.memory']) };
const dung = Object.fromEntries(Object.keys(tran).map((k) =&gt; [k, 0]));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Resource Quotas');
let taoDuoc = 0;
for (let i = 1; i &lt;= replicas; i++) {
  const vuot = Object.keys(tran).filter((k) =&gt; dung[k] + moi[k] &gt; tran[k]);
  if (vuot.length) { console.log(&#96;Pod &#36;{i}: TỪ CHỐI (403) vì vượt &#36;{vuot.join(', ')}&#96;); break; }
  for (const k of Object.keys(tran)) dung[k] += moi[k];
  taoDuoc++;
  console.log(&#96;Pod &#36;{i}: nhận, requests.memory đã dùng &#36;{dung['requests.memory']}/&#36;{tran['requests.memory']}Mi&#96;);
}
console.log(&#96;kết quả: &#36;{taoDuoc}/&#36;{replicas} Pod được tạo&#96;);
console.log('--- kubectl sinh manifest quota (chỉ phía máy, không cần cụm) ---');
process.stdout.write(execFileSync('kubectl', ['create', 'quota', 'ngan-sach', '-n', 'bai-10-2',
  '--hard=pods=6,requests.cpu=1,requests.memory=1Gi,limits.memory=1Gi', '--dry-run=client', '-o', 'yaml'],
  { encoding: 'utf8', env: { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' } }));</code></pre>
<p><code>06-chia-tien.mjs</code></p>
<pre><code class="language-javascript">// Chia tiền node theo namespace dựa trên requests; phần không ai xin là "để trống"
import fs from 'node:fs';
import yaml from 'js-yaml';
const c = yaml.load(fs.readFileSync(&#96;&#36;{import.meta.dirname}/chia-tien.yaml&#96;, 'utf8'));
const tien = (mi) =&gt; (mi / c.ramCumMi * c.tienNodeThang).toFixed(1).padStart(6);
console.log('PHÉP TÍNH ƯỚC LƯỢNG (số trong chia-tien.yaml là giả định, chỉ chia theo RAM)');
console.log('namespace      theo request   xin mà không dùng  (USD/tháng)');
let xin = 0;
for (const n of c.namespace) {
  xin += n.requestMi;
  console.log(&#96;&#36;{n.ten.padEnd(14)} &#36;{tien(n.requestMi).padStart(12)} &#36;{tien(Math.max(0, n.requestMi - n.dungThatMi)).padStart(19)}&#96;);
}
console.log(&#96;&#36;{'không ai xin'.padEnd(14)} &#36;{tien(c.ramCumMi - xin).padStart(12)}&#96;);</code></pre>
<p>Các tệp <code>node.yaml</code>, <code>bang-gia.yaml</code>, <code>hoa-von.yaml</code>, <code>lich.yaml</code>, <code>quota.yaml</code>, <code>chia-tien.yaml</code> đã in ở trên.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>01-node.mjs</code>. Đổi <code>chiuMatNode: 0</code>, đoán số node phải mua rồi chạy lại.</li><li>Trả <code>chiuMatNode</code> về 1. Trong <code>k8s/labflow.yaml</code> tăng <code>replicas</code> của <code>api</code> lên 6, đoán rồi chạy.</li><li>Điền <code>bang-gia.yaml</code> bằng giá bạn tự đọc trên một trang giá chính thức (ghi ngày đọc vào comment) và giờ công bạn ước tính cho đồ án của mình.</li><li>Chạy <code>05-quota.mjs</code> với <code>REPLICAS=3</code>. Rồi sửa <code>requests.memory</code> trong quota thành <code>512Mi</code> và chạy lại không đặt biến. Chỉ nửa mô phỏng đổi theo; nửa <code>kubectl</code> vẫn in <code>1Gi</code> vì viết cứng trong <code>05-quota.mjs</code>. Xong thì trả <code>quota.yaml</code> về <code>1Gi</code>, trước khi gõ lệnh ở mục 9.</li><li>Viết 5 dòng: đồ án của bạn có nên lên Kubernetes không, giả định nào sai thì câu trả lời đổi.</li></ol><p><strong>Đạt khi:</strong> bước 1 in <code>chịu mất 0 node:    2 node</code>; bước 4 lần hai chỉ tạo được 2 trên 5 Pod; bảng ở bước 3 có ngày đọc giá; bài viết bước 5 nêu ít nhất một giả định cụ thể.</p></div>
<p>Bảng chi phí hoàn chỉnh cho LabFlow là mốc dự án ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">lab chương 10</a>. Bài tiếp theo: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 — câu hỏi phỏng vấn</a>.</p>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">TCO (tổng chi phí sở hữu)</span><span class="v">Mọi khoản phải trả để có và giữ một hệ thống, gồm cả công người.</span></div><div class="kv"><span class="k">Capacity (tổng tài nguyên)</span><span class="v">CPU, RAM mà node có.</span></div><div class="kv"><span class="k">Allocatable (phần cấp được)</span><span class="v">Phần node dành được cho Pod sau khi giữ lại.</span></div><div class="kv"><span class="k">N+1 (đủ cộng một)</span><span class="v">Mua dư một máy để mất một máy vẫn đủ chỗ.</span></div><div class="kv"><span class="k">HA — high availability (sẵn sàng cao)</span><span class="v">Một thành phần hỏng mà hệ thống vẫn phục vụ.</span></div><div class="kv"><span class="k">ResourceQuota (hạn mức tài nguyên)</span><span class="v">Trần tổng tài nguyên và số đối tượng của một namespace.</span></div><div class="kv"><span class="k">Break-even (điểm hoà vốn)</span><span class="v">Mức mà hai phương án tốn bằng nhau.</span></div></div>

<h3>📌 Tóm tắt</h3>
<ul><li>Chi phí thật gồm hoá đơn, giờ công và rủi ro.</li><li>Node không cho dùng hết: có phần giữ lại, Pod hệ thống và máy dự phòng.</li><li>Phí control plane tính theo cụm và giờ; nhiều môi trường là nhiều lần phí.</li><li>Nâng cấp là việc bắt buộc, đi từng bản minor, phải có người nhận.</li><li>ResourceQuota và requests đúng giúp chặn và chia hoá đơn.</li><li>Một VPS vẫn đủ cho nhiều dự án; mọi điểm hoà vốn đều phụ thuộc giả định.</li></ul>

<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Kubernetes — Reserve compute resources</span><span class="lc-sub">Allocatable được tính thế nào.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener"><span class="lc-ico">🧾</span><span class="lc-body"><span class="lc-title">Kubernetes — Resource Quotas</span><span class="lc-sub">Đặt trần cho namespace và những gì bị từ chối.</span></span></a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener"><span class="lc-ico">📅</span><span class="lc-body"><span class="lc-title">Kubernetes — Releases</span><span class="lc-sub">Ngày hết hỗ trợ của từng bản, để lập lịch nâng cấp.</span></span></a>
<a class="link-card" href="https://aws.amazon.com/eks/pricing/" target="_blank" rel="noopener"><span class="lc-ico">💵</span><span class="lc-body"><span class="lc-title">Amazon EKS — Bảng giá</span><span class="lc-sub">Phí control plane; đọc lại vì giá đổi theo thời gian.</span></span></a>
</div>
`,
    },
    {
      title: "10.3 — Kubernetes interview questions|||10.3 — Câu hỏi phỏng vấn Kubernetes",
      slug: "k8s-10-3-phong-van",
      type: "LESSON",
      isFreePreview: true,
      description: "Câu phỏng vấn Kubernetes theo nhóm và cấp độ, khung trả lời bốn bước, bài soát manifest, tính nhẩm rollout/HPA/QoS và phỏng vấn thử một mình.",
      content: `${SL('k8s-10-3')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.3 · Kubernetes interviews</span>
<h2>Interviewers do not score how many definitions you memorised, they score whether you can explain a mechanism and check it</h2>
<p class="lead">This lesson collects common Kubernetes questions with answer points, follow-ups and typical mistakes. Afterwards you can draw a practice paper, answer with a four-step frame, work out rollout, HPA, back-off and QoS in your head, and see which group you are weak in.</p>
<p>This is a revision lesson: the knowledge was taught earlier, and each group links back to its lesson. The Node programs run without a cluster (Node 22.18 or newer, plus <code>npm install js-yaml@4</code> in the root folder; <code>05-viet-nhanh.mjs</code> also needs <code>kubectl</code> and the <code>base64</code> command, present on macOS/Linux, use Git Bash on Windows). Copy the files from the 📦 section into <code>chay/k8s-10-3-phong-van/</code> before running. Cluster commands need the kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-5-2-docker">Interview Prep 5.2 — Docker questions</a> and <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">8.4 — When you do not understand the question</a>: revise Docker first (images, layers, exit code 137), and when a question is unclear, ask for it again or say honestly "I do not know yet, but…". This lesson handles only the Kubernetes part.</p></div>

<h3>1. A four-step answer frame</h3>
<p>Imagine the interviewer is a visitor to a restaurant chain asking "what happens when a cook is absent?". Reciting "staff management is…" does not help them. A good answer says who notices, what they do, how you check it, and when that is not enough.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">One-line answer</span><span class="lz-d">Answer the question directly, in your own words.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Mechanism</span><span class="lz-d">Which component does it, in what order.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">How to check</span><span class="lz-d">The command or YAML field you would look at.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Limits</span><span class="lz-d">When it does not help, and the trade-off.</span></div>
</div>
<p>Example, "what is a readiness probe for?": (1) it says whether a Pod can take traffic yet; (2) the kubelet calls it periodically; on failure the Pod is marked not ready and the Service stops sending requests to it, and the container is <em>not</em> restarted; (3) look at the READY column and the events in <code>kubectl describe pod</code>; (4) if every replica fails because of one shared database, the Service has nowhere left to send.</p>
<div class="callout warn"><p><strong>If you have never run production, say exactly that.</strong> An honest sample sentence: "The system I run myself uses Docker Compose on one VPS. I have only used Kubernetes on a kind cluster: deploying, rolling updates, and breaking then debugging things." Claim only what you actually did. Two follow-ups are enough to expose an invented story.</p></div>

<h3>2. The question map and levels</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Architecture</div><div class="lz-nsub">The path of apply, control plane, node. Lesson 0.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Workloads</div><div class="lz-nsub">Pod, Deployment, rollout, StatefulSet. Chapters 1, 2, 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Networking and configuration</div><div class="lz-nsub">Service, DNS, Ingress, ConfigMap, Secret. Chapters 3, 4.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Health and scaling</div><div class="lz-nsub">Probes, requests/limits, HPA, PDB. Chapter 6.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Security and debugging</div><div class="lz-nsub">RBAC, NetworkPolicy, Pending, CrashLoopBackOff. Chapters 8, 9.</div></div></div>
</div>
<table><thead><tr><th>Level</th><th>Usually expected</th><th>Question shape</th></tr></thead><tbody>
<tr><td>Intern/fresher</td><td>Correct concepts, can read a manifest</td><td>"How does A differ from B?"</td></tr>
<tr><td>1–2 years</td><td>Can debug, knows the checking commands</td><td>"You see this symptom, what do you do?"</td></tr>
<tr><td>3+ years</td><td>Trade-offs, safe change plans</td><td>"How would you design it, and why?"</td></tr>
</tbody></table>
<p>This split is for your own revision; it is not any company's standard.</p>

<h3>3. Where you are in the cluster: "what happens after apply?"</h3>
<p>Practise this one the most, because it crosses almost the whole cluster. <code>etcd</code> is the cluster's state store; the <code>kubelet</code> is the shift manager on each node (a machine that runs Pods).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">Send the request</span><span class="lz-d">Reads the YAML and sends it to the API server (the only front door).</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Check and store</span><span class="lz-d">Authentication, authorization, admission control, then write to etcd.</span></div>
<div class="lz-step"><span class="lz-k">controllers</span><span class="lz-t">Create child objects</span><span class="lz-d">The Deployment controller creates a ReplicaSet; the ReplicaSet controller creates Pods.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Pick a node</span><span class="lz-d">Filters then scores nodes and binds the Pod to one.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Run containers</span><span class="lz-d">Asks the container runtime to pull and run; runs the probes.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Receive requests</span><span class="lz-d">Ready Pods enter the EndpointSlice; kube-proxy (or its replacement) updates routing.</span></div>
</div>
<p><strong>Follow-up:</strong> "If the API server goes down, does the website go down?" Running containers keep running, but nothing can be created, changed, scheduled or replaced anywhere in the cluster. <strong>Common mistake:</strong> saying "kubectl tells the node to run the container". kubectl talks only to the API server. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">lesson 0.2</a>.</p>
<pre><code class="language-bash">kubectl create deployment hoi-thi --image=nginx:1.27 --replicas=2
kubectl rollout status deployment/hoi-thi
kubectl get replicaset,pod -l app=hoi-thi -o wide
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> one ReplicaSet whose name starts with <code>hoi-thi</code>, two Pods Running with READY 1/1, and the NODE column showing the chosen node; the events include the reasons <code>Scheduled</code>, <code>Pulling</code> or <code>Pulled</code>, <code>Created</code>, <code>Started</code>. <strong>Done when:</strong> you can point at each event and name the component that produced it. Clean up: <code>kubectl delete deployment hoi-thi</code>.</p></div>

<h3>4. Workloads: Pod, Deployment, rollout</h3>
<p><strong>Intern/fresher — "How do Pod, ReplicaSet and Deployment differ?"</strong> Answer points: a Pod is one kitchen team, one or more containers sharing a network; a ReplicaSet keeps the right number of Pods; a Deployment manages ReplicaSets to roll out and roll back. Follow-up: "What if you delete a Pod?" The ReplicaSet creates a <em>new</em> Pod with a different name and IP. Common mistake: "Kubernetes restarts that Pod". Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">lesson 2.1</a>.</p>
<p><strong>Fresher — "How do you deploy with no downtime?"</strong> Answer points: RollingUpdate, at least two replicas, a correct readiness probe, an app that handles SIGTERM (the please-stop signal), and old and new versions that both work with one schema. Follow-up: "With all that, why are requests still dropped?" Removing the Pod from the request targets happens in parallel with sending SIGTERM, so you need graceful shutdown and sometimes a <code>preStop</code> (a command or pause run in the container before it receives SIGTERM). Common mistake: "a Deployment guarantees zero downtime by itself". Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</p>
<p><strong>1–2 years — "The rollout is stuck, what do you do?"</strong> Answer points: check <code>rollout status</code>, describe the new Pods, read logs; past <code>progressDeadlineSeconds</code> (600 seconds by default) the Deployment is marked as not progressing, but Kubernetes does <em>not</em> roll back by itself. Follow-up: "Does a rollback also roll back data?" No, only the Pod template. Common mistake: believing rollback is automatic. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">lesson 2.2</a>.</p>
<p><strong>Fresher — "Deployment versus StatefulSet?"</strong> Answer points: a StatefulSet gives each Pod a stable name, an order, and its own PVC (a claim for storage). Follow-up: "So does a StatefulSet replicate PostgreSQL data?" No; replication is the job of PostgreSQL or an operator (a program in the cluster that automates the operational work of one piece of software). Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">lesson 5.2</a>.</p>
<p><strong>Fresher — "When do you use a DaemonSet, a Job, a CronJob?"</strong> Answer points: a DaemonSet keeps one copy of a Pod on every node (or every selected node), which suits log collectors, node monitoring, and network or storage components. A Job runs a task until it completes, such as a migration (a change to the database structure). A CronJob creates Jobs on a schedule, such as a nightly cleanup. Follow-up: "Does a CronJob run exactly once per scheduled time?" No: it may create two Jobs or none, so the work inside must be safe to repeat. Common mistake: using a Deployment for a one-off task, so it is run again forever. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">lesson 2.4 (Jobs, CronJobs)</a>; for DaemonSet see the <a href="https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" target="_blank" rel="noopener">official documentation</a>.</p>

<h3>5. Networking and configuration</h3>
<p><strong>Fresher — "Why do we need a Service, and how does a request travel?"</strong> Answer points: Pod IPs change when Pods are replaced; a Service is a fixed switchboard number that picks Pods by label. Ingress is a set of HTTP routing rules and needs an Ingress controller (the program enforcing them) to have any effect.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Browser</span><span class="lz-t">Calls the domain</span><span class="lz-d">Reaches the address in front of the cluster.</span></div>
<div class="lz-step"><span class="lz-k">Ingress controller</span><span class="lz-t">Routes by host/path</span><span class="lz-d">TLS usually ends here.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Target group</span><span class="lz-d">The selector decides which Pods belong.</span></div>
<div class="lz-step"><span class="lz-k">Ready Pod</span><span class="lz-t">Handles it</span><span class="lz-d">Receives on <code>targetPort</code>.</span></div>
</div>
<p>Many Ingress controllers send straight to Pod IPs taken from the EndpointSlice (the Service's list of Pod addresses), so do not claim packets always pass "through" the Service IP. Current news: the Ingress NGINX project stopped being maintained after March 2026; see <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">lesson 3.4 on Gateway API</a>.</p>
<p><strong>Fresher — "How do ClusterIP, NodePort and LoadBalancer differ?"</strong> Answer points: they differ in where you can call from. ClusterIP (the default) is an address usable only inside the cluster. NodePort also opens a port on every node, by default in the range 30000–32767. LoadBalancer additionally asks for an external load balancer, provided by a cloud or an installed component. Normally each type includes the one before it. Follow-up: "On kind, why does EXTERNAL-IP stay <code>&lt;pending&gt;</code>?" Because nothing is providing a load balancer. Common mistake: treating Ingress as a fourth Service type. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">lesson 3.1</a>.</p>
<p><strong>1–2 years — "Pods are Running but calling the Service fails?"</strong> Answer in order: are Pods READY → does the Service have endpoints → does the selector match the labels → is <code>targetPort</code> right → does the app listen on <code>0.0.0.0</code> → DNS and NetworkPolicy. Common mistake: restarting Pods before looking at endpoints.</p>
<pre><code class="language-bash">kubectl create deployment thu-svc --image=nginx:1.27
kubectl expose deployment thu-svc --port=80
kubectl get pods -l app=thu-svc --show-labels
kubectl describe service thu-svc
kubectl get endpointslices -l kubernetes.io/service-name=thu-svc
kubectl set selector service thu-svc app=sai
kubectl get endpointslices -l kubernetes.io/service-name=thu-svc
kubectl set selector service thu-svc app=thu-svc</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> once the Pod is READY, the Service Selector matches the label <code>app=thu-svc</code> and the EndpointSlice lists the Pod address; after changing the selector to <code>app=sai</code> the address list is empty; change it back and the address returns. <strong>Done when:</strong> you can explain why the Pod stays Running while the Service has no target. Clean up: <code>kubectl delete deployment,service thu-svc</code>.</p></div>
<p><strong>Intern/fresher — "Is a Secret encrypted?"</strong> Answer points: the value is only written in base64 (an encoding anyone can reverse). By default it is stored unencrypted in etcd; encryption at rest must be configured; read access must be tightened. Follow-up: "Without <code>get secrets</code>, is it impossible to read?" Not necessarily: whoever can create Pods in the namespace can mount that Secret into their own Pod. Run for real on the authoring machine (kubectl client, no cluster):</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/05-viet-nhanh.mjs</code></pre>
<div class="out">$ kubectl create deployment api --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: api
  name: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  strategy: {}
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}

$ kubectl create secret generic labflow-db --from-literal=password=mat-khau-vi-du --dry-run=client -o yaml
apiVersion: v1
data:
  password: bWF0LWtoYXUtdmktZHU=
kind: Secret
metadata:
  name: labflow-db

$ base64 -d
mat-khau-vi-du</div>
<p>Two lessons: the string after <code>password:</code> decodes immediately; and <code>--dry-run=client -o yaml</code> gives you a manifest skeleton quickly when asked to write one on the spot. The password here is an example value; never type a real one into an exercise.</p>
<p><strong>1–2 years — "You edited a ConfigMap and the app did not change?"</strong> Answer points: environment variables are read only when the container starts; files mounted through a volume are updated after a while (unless mounted with <code>subPath</code>), but the app must reread them. The reliable way: <code>kubectl rollout restart</code>, or a new ConfigMap name via Kustomize. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">lesson 4.1</a>.</p>

<h3>6. Health and scaling</h3>
<table><thead><tr><th>Probe</th><th>The shift manager asks</th><th>On failure</th></tr></thead><tbody>
<tr><td>startup</td><td>"Finished starting?"</td><td>Past the threshold the container is restarted; until it passes, the other two probes do not run</td></tr>
<tr><td>readiness</td><td>"Can you take customers?"</td><td>Removed from request targets, no restart</td></tr>
<tr><td>liveness</td><td>"Can you still work?"</td><td>The kubelet restarts the container</td></tr>
</tbody></table>
<p>Defaults: <code>periodSeconds</code> 10, <code>timeoutSeconds</code> 1, <code>failureThreshold</code> 3. <strong>Common wrong answer:</strong> saying liveness should check the database. When the database is slow, every Pod restarts together and the database gets no better.</p>
<p><strong>Fresher — "requests versus limits?"</strong> requests is the reserved share the scheduler uses to choose a node; limits is the ceiling. Exceeding the memory limit can get the process killed (usually reason OOMKilled, exit code 137); hitting the CPU limit throttles it, it is not killed.</p>
<p><strong>1–2 years — "4 Pods, CPU 90%, target 60%, how many does HPA set?"</strong> HPA (the Pod count autoscaler) takes ceil(current count × current metric / target), where ceil rounds up; a difference within about 10% changes nothing. A CPU percentage of type <code>Utilization</code> is usage relative to <code>requests.cpu</code> (not to the limit or the whole node): with a 200m request, using 180m is 90%. With no request (and no CPU limit for Kubernetes to copy) HPA cannot compute it. HPA also needs metrics-server (the component that collects CPU and memory figures) or another provider of the same API. You are often asked to compute it live, so practise with this program, which reads <code>tinh.yaml</code>:</p>
<pre><code class="language-yaml">rollout: { replicas: 10, maxSurge: "25%", maxUnavailable: "25%" }
hpa: { current: 4, metric: 90, target: 60, min: 2, max: 10 }
crashLoop: { restarts: 8 }
qos:
  - name: chi-co-limits
    resources: { limits: { cpu: 500m, memory: 256Mi } }
  - name: chi-co-requests
    resources: { requests: { cpu: 100m, memory: 128Mi } }
  - name: khong-khai-gi
    resources: {}</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/02-tinh-tai-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — công thức theo trang Deployment, HPA, Pod Lifecycle, Pod QoS

[rollout] 10 bản, surge 25%, unavailable 25%
  được thêm tối đa 3 (làm tròn LÊN) =&gt; nhiều nhất 13 Pod
  được thiếu tối đa 2 (làm tròn XUỐNG) =&gt; ít nhất 8 Pod sẵn sàng

[HPA] 4 Pod, đang 90%, mục tiêu 60%
  tỉ lệ 1.50 =&gt; muốn 6, sau khi kẹp min/max: 6

[CrashLoopBackOff] độ trễ trước mỗi lần chạy lại (giây): 10, 20, 40, 80, 160, 300, 300, 300

[QoS] Pod một container
  chi-co-limits: Guaranteed
  chi-co-requests: Burstable
  khong-khai-gi: BestEffort</div>
<p>Reading it: 25% surge of 10 is 2.5, rounded up to 3; 25% unavailable rounds down to 2. The CrashLoopBackOff delay doubles from 10 seconds to a 300-second cap, and resets after the container has run well for 10 minutes. A Pod with only limits is Guaranteed because requests default to the limits. The program only computes formulas: it does not simulate metrics-server, the scale-down stabilisation window or unready Pods.</p>
<p>Change <code>metric</code> to 63 and run again: the ratio is within tolerance, so the Pod count stays. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">lesson 6.3</a>.</p>

<h3>7. The "please review this manifest" task</h3>
<p>A good practical task: the interviewer hands you a flawed YAML file and says "have a look". Find the problems yourself before running the program. The file <code>de-bai.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: ghcr.io/example/labflow-api
          ports:
            - { name: http, containerPort: 3000 }
          env:
            - { name: DB_PASSWORD, value: "mat-khau-vi-du" }
          resources:
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow }
  ports:
    - { port: 80, targetPort: web }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: labflow-api }
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/01-soat-manifest.mjs de-bai.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/
đọc: Deployment/labflow-api
đọc: Service/labflow-api
đọc: HorizontalPodAutoscaler/labflow-api

Tìm thấy 6 vấn đề
1. Service không chọn được Pod nào (selector lệch nhãn) =&gt; không có endpoint
2. targetPort "web" không trùng tên cổng nào của container (http)
3. ảnh "ghcr.io/example/labflow-api" không ghim tag =&gt; mặc định là latest
4. DB_PASSWORD viết thẳng trong manifest =&gt; ai đọc Git là thấy
5. HPA tính % CPU nhưng container không khai requests.cpu
6. liveness và readiness cùng gọi /readyz =&gt; phụ thuộc hỏng có thể làm container bị khởi động lại</div>
<p>This is a home-made checker that knows exactly those six rules. It does not replace the API server and misses other things: the file also lacks an explicit <code>requests.memory</code> (Kubernetes will take the limit), has no <code>securityContext</code>, and says nothing about a PDB. Naming what the machine cannot catch is where you score.</p>
<p>The fixed version <code>da-sua.yaml</code> (its image is an example name, and the Secret <code>labflow-db</code> must be created separately):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: ghcr.io/example/labflow-api:1.4.0
          ports:
            - { name: http, containerPort: 3000 }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-db, key: password }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          livenessProbe:
            httpGet: { path: /healthz, port: http }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: labflow-api }
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/01-soat-manifest.mjs da-sua.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/
đọc: Deployment/labflow-api
đọc: Service/labflow-api
đọc: HorizontalPodAutoscaler/labflow-api

Tìm thấy 0 vấn đề</div>
<p>"0 problems found" only means it passed six rules, not that it is production ready.</p>

<h3>8. Debugging: answer with an order, not a guess</h3>
<p><strong>Intern/fresher — "A Pod is in CrashLoopBackOff, what do you do?"</strong> Answer points: the container starts and exits repeatedly, and the kubelet spaces out the restarts. Look at the reason and exit code first, then the logs of the <em>previous</em> run.</p>
<pre><code class="language-bash">kubectl describe pod TEN-POD
kubectl logs TEN-POD --previous
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> create a deliberately broken Pod with <code>kubectl run hong --image=busybox:1.36 -- sh -c "echo loi-cau-hinh; exit 1"</code> and replace TEN-POD with <code>hong</code>. The container description shows Exit Code 1 and a growing Restart Count; <code>logs --previous</code> prints the line <code>loi-cau-hinh</code>; the events contain the reason <code>BackOff</code>. <strong>Done when:</strong> you can state the cause from evidence, then delete it with <code>kubectl delete pod hong</code>.</p></div>
<table><thead><tr><th>You see</th><th>First line of thought</th><th>Where to look</th></tr></thead><tbody>
<tr><td>Pending</td><td>Not scheduled yet: not enough resources for requests, taints (marks on a node that repel Pods), affinity (rules for placing a Pod near or away from nodes or Pods), PVC not ready</td><td>Events in describe</td></tr>
<tr><td>ImagePullBackOff</td><td>Wrong name/tag, no pull permission, network to the registry</td><td>Events in describe</td></tr>
<tr><td>CrashLoopBackOff</td><td>The app exits: configuration, start command, OOM, liveness</td><td>Exit code, logs --previous</td></tr>
<tr><td>Running, READY 0/1</td><td>Readiness not passing</td><td>Probe events, app logs</td></tr>
</tbody></table>
<p>A frequent follow-up: "What does exit code 137 mean?" 128 + 9: the process got SIGKILL; it may be out of memory or killed for another reason, so read the reason field. The full decision tree is in <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">lesson 9.1</a>.</p>

<h3>9. Security and operations (1–2 years and up)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC</span><span class="lz-v">The key card: who may do what to which resource through the API. Permissions only add up; there are no deny rules.</span></div>
<div class="lz-layer"><span class="lz-k">Admission</span><span class="lz-v">Checks objects before they are stored; Pod Security Admission is one example.</span></div>
<div class="lz-layer"><span class="lz-k">securityContext</span><span class="lz-v">Which user and operating-system privileges the container runs with.</span></div>
<div class="lz-layer"><span class="lz-k">NetworkPolicy</span><span class="lz-v">Internal doors: which Pods may talk to which, only if the network plugin enforces it.</span></div>
</div>
<p><strong>"By default, can two Pods in different namespaces call each other?"</strong> Yes, if no NetworkPolicy blocks it. A namespace separates names and permissions, not the network. <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Lesson 8.2</a>.</p>
<p><strong>"How do you introduce default deny into a running cluster?"</strong> Answer points: list the flows that must keep working (who calls whom, on which port), write allow rules for them, remembering DNS (port 53, UDP and TCP), and only then turn on default deny; do and test one namespace at a time, with a way to undo ready. Careful: a Pod selected by an allow rule is already blocked from everything not listed in that direction, so a missing flow breaks at the allow step. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">lesson 8.2</a>.</p>
<p><strong>"What does a PDB protect?"</strong> A PDB (disruption budget) limits <em>voluntary</em> disruptions that go through the Eviction API, such as draining a node (evicting its Pods for maintenance). It does not stop a machine dying, running out of memory, or someone deleting Pods directly.</p>
<p><strong>"How do you upgrade nodes without disruption?"</strong> Answer points: one node at a time: cordon (mark it as taking no new Pods), drain, upgrade, check, then uncordon (reopen it). Beforehand you need enough replicas, a correct readiness probe, a PDB, and enough free room on other nodes for the new Pods to run. Follow-up: "The drain hangs?" Check whether a PDB allows no further eviction, or the replacement Pod is Pending. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a>.</p>
<p><strong>"A node dies, are Pods replaced immediately?"</strong> Not immediately. By default Pods tolerate a not-ready or unreachable node for 300 seconds, counted from when the problem is detected, before being evicted. A Deployment's Pods are replaced on another node after they are evicted.</p>
<p><strong>Follow-up: "And a StatefulSet's Pods?"</strong> They are not replaced while the node is still unreachable: the old Pod stays stuck in <code>Terminating</code> until the node comes back, the Node object is deleted, or an operator (the person) confirms the node is shut down and force-deletes the Pod. The reason: the cluster cannot tell a dead machine from one that only lost the network, and two Pods with the same name writing data can corrupt it. Common mistake: saying "every Pod is replaced after 300 seconds". Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">lesson 5.2</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Detection</span><span class="lz-t">Node unreachable</span><span class="lz-d">The cluster marks the node not-ready or unreachable.</span></div>
<div class="lz-step"><span class="lz-k">Default 300 seconds</span><span class="lz-t">Pods evicted</span><span class="lz-d">Deletion is recorded, but the kubelet on that node cannot confirm it.</span></div>
<div class="lz-step"><span class="lz-k">Deployment</span><span class="lz-t">Replacement Pod</span><span class="lz-d">A new Pod with a different name runs on another node if there is room.</span></div>
<div class="lz-step"><span class="lz-k">StatefulSet</span><span class="lz-t">Waits for confirmation</span><span class="lz-d">No Pod with the same name until the old one is really removed.</span></div>
</div>
<p><strong>"How do you roll back on a GitOps system (Git declares the desired state and a tool keeps the cluster in sync with it)?"</strong> Answer points: <code>git revert</code> the bad commit, then let the tool sync and verify. A manual <code>kubectl rollout undo</code> can be overwritten at the next sync, because Git still holds the bad version. Rolling back manifests does not roll back data. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">lesson 7.2</a>.</p>
<p><strong>"Tell me about a Kubernetes incident you have read about."</strong> Pick one and tell it accurately. Reddit, 14 March 2023: an outage of many hours after upgrading a cluster from 1.23 to 1.24, because Calico network configuration selected nodes by the label <code>node-role.kubernetes.io/master</code>, which 1.24 no longer had. Datadog, 8 March 2023: a systemd update applied itself to many virtual machines, and when the network service restarted, routes managed by Cilium were removed and nodes lost contact. Lessons you can state: read upgrade notes and look for dependencies on old labels/APIs; control automatic updates; change in stages.</p>
<p><strong>"What identity does a Pod use to call the API server?"</strong> Answer points: the Pod's ServiceAccount (an account for programs); if none is declared, <code>default</code> in that namespace. A ServiceAccount token (a string proving identity, like an access badge) is mounted into the Pod as a file; what it may do is granted by RBAC. If the Pod does not need the API, set <code>automountServiceAccountToken: false</code>. Check with <code>kubectl auth can-i --list --as=system:serviceaccount:NAMESPACE:SA-NAME -n NAMESPACE</code>. Revise <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">lesson 8.1</a>.</p>
<p><strong>The attacker's view:</strong> you may be asked "what if the app is compromised?". Answer points: the attacker can read environment variables and the ServiceAccount token mounted in the Pod, then try the API server and internal Services. Defences: no token when not needed, least-privilege RBAC, NetworkPolicy, no root, a patched cluster. The API server itself has had a high-severity privilege escalation bug (CVE-2018-1002105), so upgrading is security work.</p>

<h3>10. Trick statements: they sound right and are wrong</h3>
<table><thead><tr><th>Wrong statement</th><th>Say it correctly</th></tr></thead><tbody>
<tr><td>"A failing readiness probe restarts the Pod"</td><td>It is only removed from request targets</td></tr>
<tr><td>"A failed rollout rolls back by itself"</td><td>A Deployment does not roll back automatically</td></tr>
<tr><td>"Secrets are encrypted"</td><td>base64 is not encryption</td></tr>
<tr><td>"Exceeding the CPU limit kills the container"</td><td>CPU is throttled; memory is what leads to an OOM kill</td></tr>
<tr><td>"A PDB prevents every outage"</td><td>Only voluntary disruptions through eviction</td></tr>
<tr><td>"With Kubernetes there is no more downtime"</td><td>It still depends on the app, probes, replicas, data and operators</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — memorising model answers and reciting them.</strong> A follow-up "why?" will freeze you if you only learned the words. For each question, break it once yourself on kind, or change the YAML and rerun the simulation. If stuck, say what you know for sure, what you are guessing (call it a guess), and how you would check.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — answering with commands before asking for context.</strong> "The site returns 503" is not enough to fix anything. Ask back: when it started, what just changed, all paths or one, all users or a group. Only then follow the chain Ingress → Service → Pod.</p></div>

<h3>11. Telling the cuongthai.com story at the right size</h3>
<p>cuongthai.com runs Docker Compose on one VPS and does not use Kubernetes. It is still good interview material if you compare honestly. How to tell an incident was covered in <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>; here we only add "and on Kubernetes?".</p>
<table><thead><tr><th>What really happened</th><th>What a K8s mechanism helps with</th><th>What it does NOT solve</th></tr></thead><tbody>
<tr><td>18 August 2026: backend image built with the wrong Dockerfile, endless restarts, API returned 502 for about seven minutes</td><td>A rolling update with a readiness probe and a suitable maxUnavailable keeps old Pods serving while new ones are not Ready</td><td>The image is still broken; the rollout waits until a person or tool rolls back</td></tr>
<tr><td>3 July 2026: two deploy pipelines raced, the schema lagged behind the new image, the feed returned 500</td><td>No Deployment mechanism handles this ordering by itself</td><td>You still need a single deploy path and migrations in the right order</td></tr>
<tr><td>18 August 2026: a deploy died with a full disk while building Next.js</td><td>The kubelet can evict Pods when a node is short of disk</td><td>Eviction does not fix the cause; you still clean and monitor the disk</td></tr>
</tbody></table>
<p><strong>When you do NOT need it:</strong> with one VPS, Compose, a post-deploy smoke test and a weekly disk cleanup job, "no Kubernetes yet" can be the reasonable answer. Consider it when you must survive losing a machine, many services and teams deploy, and someone owns running the cluster. Saying this in an interview shows you understand trade-offs; see <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">lesson 10.2</a> and <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</p>
<p><strong>What if…?</strong> If the interviewer says "we use EKS", do not guess their setup. Answer the general part, then ask: who manages the nodes, GitOps or CI deploys, what developers may do in production. See <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>.</p>

<h3>12. Step by step: a mock interview on your own</h3>
<p>The bank <code>ngan-hang.yaml</code> holds 20 questions (written in Vietnamese), each with a group, a level (1–3) and a lesson to revise. The program draws a paper from a seed (a number that makes the draw repeatable): the arguments are level, question count, seed. Answer points are in the sections above; B1, B2, V1 and V2 are in section 9.</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/03-boc-de.mjs 2 6 7</code></pre>
<div class="out">Đề thử: cấp &lt;= 2, 6 câu (ngân hàng 20 câu)
1. [H2] requests khác limits?
2. [C2] Sửa ConfigMap mà app không đổi?
3. [H3] HPA tính số Pod thế nào?
4. [W1] Pod, ReplicaSet, Deployment khác gì?
5. [V3] Dự án nhỏ có nên dùng Kubernetes?
6. [N1] Vì sao cần Service?</div>
<p>Answer each question aloud, record yourself, then score into <code>tu-cham.yaml</code>: 0 = do not know; 1 = can define; 2 = can explain the mechanism; 3 = adds the check and the limits. The sample scores in the file are made up to show how it runs; replace them with yours.</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/04-cham.mjs</code></pre>
<div class="out">Nhóm        Điểm   Ôn lại bài
bao-mat     0/6    8.1, 8.2
van-hanh    4/9    6.4, 7.2
kien-truc   3/6    0.2
workload    6/9    2.2
mang        4/6    3.1
luu-tru     2/3    -
suc-khoe    6/9    6.3
go-loi      4/6    -
cau-hinh    5/6    -</div>
<p>The weakest group is on top, and the last column lists lessons to revise (questions under 2 points; <code>-</code> means none). The machine does not judge your answers: the score is yours, or better, a friend's who listens.</p>

<h3>How companies do it</h3>
<p>Strong answers usually connect to these common practices; present them as habits you <em>would</em> follow if you have never done them:</p>
<ul>
<li>Manifests live in Git and are reviewed like code; deploys go through CI or GitOps, not a manual <code>kubectl apply</code> to production.</li>
<li>dev, staging and production are split by namespace or cluster; developers often have read-only access to production.</li>
<li>There are runbooks (handling guides) for CrashLoopBackOff and OOMKilled; on-call people follow and improve them.</li>
<li>Clusters are upgraded on a schedule, because each minor version is patched for only about a year.</li>
<li>Cost and quotas are tracked per namespace.</li>
</ul>
<p>Asking the interviewer back also counts: "How does the team deploy, and what can a newcomer do on the cluster?".</p>

<h3>What interviewers ask</h3>
<p>Four wider questions that do not repeat the short ones above.</p>
<p><strong>Intern/fresher — "What does Kubernetes solve that your Docker Compose does not?"</strong> Sample: keeping a desired state across machines, placing Pods on nodes, replacing broken ones, rolling updates. Follow-up "why is Compose's <code>restart</code> not enough?": it restarts a container on the same machine; if that machine dies there is nowhere else. Common mistake: "Kubernetes replaces Docker".</p>
<p><strong>Fresher → 1 year — "What is desired state? Give an example."</strong> Sample: you declare <code>replicas: 3</code>; a controller keeps comparing with reality and closes the gap. Follow-up "why does deleting a Pod by hand not reduce the count?": the desired value is still 3. Common mistake: treating YAML as a script run once from top to bottom.</p>
<p><strong>1–2 years — "Users report 502 right after a deploy. Your first five minutes?"</strong> Sample: confirm the scope; if it matches the deploy, roll back first following the procedure; keep evidence (events, previous-run logs); only then hunt the cause. Follow-up "why roll back first?": reducing harm does not need full understanding. The exception: the schema was changed in a way the old version cannot read. Common mistake: editing the cluster by hand and forgetting to put it into Git.</p>
<p><strong>3+ years — "How would you move an app from Compose to Kubernetes?"</strong> Sample: ask why first; move stateless parts first; keep the database outside the cluster or use a managed service until backup and restore have been rehearsed; run both, shift traffic gradually, keep a way back. Follow-up "why the database last?": data is the hardest part to undo. Common mistake: listing tools with no rollback plan. The CKAD/CKA certificates are discussed in <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">lesson 10.4</a>.</p>

<h3>📦 Lesson files: copy them to your machine</h3>
<p>The three files <code>de-bai.yaml</code>, <code>da-sua.yaml</code>, <code>tinh.yaml</code> are printed in sections 6 and 7. The rest:</p>
<p><code>01-soat-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = path.join(import.meta.dirname, process.argv[2] ?? 'de-bai.yaml');
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const find = (kind) =&gt; docs.find((d) =&gt; d.kind === kind);
const dep = find('Deployment');
const svc = find('Service');
const hpa = find('HorizontalPodAutoscaler');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/');
for (const d of docs) console.log(&#96;đọc: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);

const labels = dep.spec.template.metadata.labels;
const found = [];
const selected = Object.entries(svc.spec.selector).every(([k, v]) =&gt; labels[k] === v);
if (!selected) found.push('Service không chọn được Pod nào (selector lệch nhãn) =&gt; không có endpoint');
const portNames = dep.spec.template.spec.containers.flatMap((c) =&gt; (c.ports ?? []).map((p) =&gt; p.name));
for (const p of svc.spec.ports)
  if (typeof p.targetPort === 'string' &amp;&amp; !portNames.includes(p.targetPort))
    found.push(&#96;targetPort "&#36;{p.targetPort}" không trùng tên cổng nào của container (&#36;{portNames.join(', ')})&#96;);

const cpuHpa = hpa?.spec.metrics.some((m) =&gt; m.resource?.name === 'cpu' &amp;&amp; m.resource.target.type === 'Utilization');
for (const c of dep.spec.template.spec.containers) {
  const last = c.image.split('/').at(-1);
  if (!last.includes(':') &amp;&amp; !last.includes('@')) found.push(&#96;ảnh "&#36;{c.image}" không ghim tag =&gt; mặc định là latest&#96;);
  for (const e of c.env ?? [])
    if (/PASSWORD|SECRET|TOKEN/.test(e.name) &amp;&amp; e.value !== undefined)
      found.push(&#96;&#36;{e.name} viết thẳng trong manifest =&gt; ai đọc Git là thấy&#96;);
  const cpuReq = c.resources?.requests?.cpu ?? c.resources?.limits?.cpu;
  if (cpuHpa &amp;&amp; cpuReq === undefined) found.push('HPA tính % CPU nhưng container không khai requests.cpu');
  const live = c.livenessProbe?.httpGet?.path;
  if (live &amp;&amp; live === c.readinessProbe?.httpGet?.path)
    found.push(&#96;liveness và readiness cùng gọi &#36;{live} =&gt; phụ thuộc hỏng có thể làm container bị khởi động lại&#96;);
}

console.log(&#96;&#92;nTìm thấy &#36;{found.length} vấn đề&#96;);
found.forEach((t, i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{t}&#96;));</code></pre>
<p><code>02-tinh-tai-cho.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const q = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'tinh.yaml'), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — công thức theo trang Deployment, HPA, Pod Lifecycle, Pod QoS');

const { replicas, maxSurge, maxUnavailable } = q.rollout;
const abs = (v, round) =&gt; (String(v).endsWith('%') ? round((replicas * parseFloat(v)) / 100) : Number(v));
const surge = abs(maxSurge, Math.ceil);
const down = abs(maxUnavailable, Math.floor);
console.log(&#96;&#92;n[rollout] &#36;{replicas} bản, surge &#36;{maxSurge}, unavailable &#36;{maxUnavailable}&#96;);
console.log(&#96;  được thêm tối đa &#36;{surge} (làm tròn LÊN) =&gt; nhiều nhất &#36;{replicas + surge} Pod&#96;);
console.log(&#96;  được thiếu tối đa &#36;{down} (làm tròn XUỐNG) =&gt; ít nhất &#36;{replicas - down} Pod sẵn sàng&#96;);

const h = q.hpa;
const ratio = h.metric / h.target;
const raw = Math.abs(ratio - 1) &lt;= 0.1 ? h.current : Math.ceil(h.current * ratio);
const want = Math.min(h.max, Math.max(h.min, raw));
console.log(&#96;&#92;n[HPA] &#36;{h.current} Pod, đang &#36;{h.metric}%, mục tiêu &#36;{h.target}%&#96;);
console.log(&#96;  tỉ lệ &#36;{ratio.toFixed(2)} =&gt; muốn &#36;{raw}, sau khi kẹp min/max: &#36;{want}&#96;);

let t = [];
for (let i = 0; i &lt; q.crashLoop.restarts; i++) t.push(Math.min(10 * 2 ** i, 300));
console.log(&#96;&#92;n[CrashLoopBackOff] độ trễ trước mỗi lần chạy lại (giây): &#36;{t.join(', ')}&#96;);

console.log('&#92;n[QoS] Pod một container');
for (const p of q.qos) {
  const lim = p.resources.limits ?? {};
  const req = { ...lim, ...(p.resources.requests ?? {}) };
  const none = !Object.keys(lim).length &amp;&amp; !Object.keys(req).length;
  const full = ['cpu', 'memory'].every((r) =&gt; lim[r] &amp;&amp; req[r] === lim[r]);
  console.log(&#96;  &#36;{p.name}: &#36;{none ? 'BestEffort' : full ? 'Guaranteed' : 'Burstable'}&#96;);
}</code></pre>
<p><code>ngan-hang.yaml</code></p>
<pre><code class="language-yaml">- { id: A1, nhom: kien-truc, cap: 1, bai: "0.2", cau: "kubectl apply xong thì chuyện gì xảy ra?" }
- { id: A2, nhom: kien-truc, cap: 2, bai: "0.2", cau: "API server sập thì app có sập không?" }
- { id: W1, nhom: workload, cap: 1, bai: "2.1", cau: "Pod, ReplicaSet, Deployment khác gì?" }
- { id: W2, nhom: workload, cap: 1, bai: "2.2", cau: "Deploy không downtime ra sao?" }
- { id: W3, nhom: workload, cap: 2, bai: "2.2", cau: "Rollout kẹt, bạn làm gì?" }
- { id: N1, nhom: mang, cap: 1, bai: "3.1", cau: "Vì sao cần Service?" }
- { id: N2, nhom: mang, cap: 2, bai: "3.1", cau: "Pod Running mà gọi Service lỗi?" }
- { id: C1, nhom: cau-hinh, cap: 1, bai: "4.2", cau: "Secret có được mã hoá không?" }
- { id: C2, nhom: cau-hinh, cap: 2, bai: "4.1", cau: "Sửa ConfigMap mà app không đổi?" }
- { id: S1, nhom: luu-tru, cap: 1, bai: "5.2", cau: "Deployment khác StatefulSet?" }
- { id: H1, nhom: suc-khoe, cap: 1, bai: "6.1", cau: "Liveness khác readiness?" }
- { id: H2, nhom: suc-khoe, cap: 1, bai: "6.2", cau: "requests khác limits?" }
- { id: H3, nhom: suc-khoe, cap: 2, bai: "6.3", cau: "HPA tính số Pod thế nào?" }
- { id: B1, nhom: bao-mat, cap: 2, bai: "8.1", cau: "Pod gọi API server bằng danh tính nào?" }
- { id: B2, nhom: bao-mat, cap: 3, bai: "8.2", cau: "Đưa default deny vào cụm đang chạy?" }
- { id: D1, nhom: go-loi, cap: 1, bai: "9.1", cau: "CrashLoopBackOff, bạn làm gì?" }
- { id: D2, nhom: go-loi, cap: 2, bai: "9.1", cau: "Pod Pending do đâu?" }
- { id: V1, nhom: van-hanh, cap: 3, bai: "6.4", cau: "Nâng cấp node mà không gián đoạn?" }
- { id: V2, nhom: van-hanh, cap: 3, bai: "7.2", cau: "Quay lui trên hệ GitOps?" }
- { id: V3, nhom: van-hanh, cap: 1, bai: "10.2", cau: "Dự án nhỏ có nên dùng Kubernetes?" }</code></pre>
<p><code>03-boc-de.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const bank = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'ngan-hang.yaml'), 'utf8'));
const level = Number(process.argv[2] ?? 1);
const count = Number(process.argv[3] ?? 6);
let seed = Number(process.argv[4] ?? 7);
const random = () =&gt; (seed = (seed * 48271) % 2147483647) / 2147483647;

const pool = bank.filter((q) =&gt; q.cap &lt;= level);
for (let i = pool.length - 1; i &gt; 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [pool[i], pool[j]] = [pool[j], pool[i]];
}
console.log(&#96;Đề thử: cấp &lt;= &#36;{level}, &#36;{Math.min(count, pool.length)} câu (ngân hàng &#36;{bank.length} câu)&#96;);
pool.slice(0, count).forEach((q, i) =&gt; console.log(&#96;&#36;{i + 1}. [&#36;{q.id}] &#36;{q.cau}&#96;));</code></pre>
<p><code>tu-cham.yaml</code></p>
<pre><code class="language-yaml">A1: 2
A2: 1
W1: 3
W2: 2
W3: 1
N1: 3
N2: 1
C1: 3
C2: 2
S1: 2
H1: 3
H2: 2
H3: 1
B1: 0
B2: 0
D1: 2
D2: 2
V1: 1
V2: 0
V3: 3</code></pre>
<p><code>04-cham.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const bank = read('ngan-hang.yaml');
const score = read('tu-cham.yaml');

const groups = {};
for (const q of bank) {
  const g = (groups[q.nhom] ??= { got: 0, max: 0, weak: new Set() });
  const s = score[q.id] ?? 0;
  g.got += s;
  g.max += 3;
  if (s &lt; 2) g.weak.add(q.bai);
}
console.log('Nhóm        Điểm   Ôn lại bài');
for (const [name, g] of Object.entries(groups).sort((a, b) =&gt; a[1].got / a[1].max - b[1].got / b[1].max))
  console.log(&#96;&#36;{name.padEnd(11)} &#36;{&#96;&#36;{g.got}/&#36;{g.max}&#96;.padEnd(6)} &#36;{[...g.weak].join(', ') || '-'}&#96;);</code></pre>
<p><code>05-viet-nhanh.mjs</code></p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });
const show = (...args) =&gt; {
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  const out = kubectl(...args);
  console.log(out.trimEnd());
  return out;
};

show('create', 'deployment', 'api', '--image=nginx:1.27', '--replicas=3', '--dry-run=client', '-o', 'yaml');
console.log('');
const secret = show('create', 'secret', 'generic', 'labflow-db', '--from-literal=password=mat-khau-vi-du', '--dry-run=client', '-o', 'yaml');
const encoded = secret.match(/password: (&#92;S+)/)[1];
console.log('&#92;n$ base64 -d');
console.log(execFileSync('base64', ['-d'], { input: encoded, encoding: 'utf8' }));</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>From the root folder, run <code>node chay/k8s-10-3-phong-van/01-soat-manifest.mjs de-bai.yaml</code>, but first write down the problems you see yourself.</li>
<li>Make a copy: <code>cp chay/k8s-10-3-phong-van/de-bai.yaml chay/k8s-10-3-phong-van/cua-toi.yaml</code>. Fix the problems one by one in the copy, running <code>node chay/k8s-10-3-phong-van/01-soat-manifest.mjs cua-toi.yaml</code> after each fix (the program looks in the script's own folder, so give only the file name).</li>
<li>In <code>chay/k8s-10-3-phong-van/tinh.yaml</code> change <code>rollout.replicas: 6</code>, <code>hpa.current: 6</code>, <code>hpa.target: 50</code> (keep <code>hpa.metric: 90</code>); compute by head and write it down, then compare with <code>node chay/k8s-10-3-phong-van/02-tinh-tai-cho.mjs</code>.</li>
<li>Draw a paper with <code>node chay/k8s-10-3-phong-van/03-boc-de.mjs 1 5 42</code>, answer aloud and record it.</li>
<li>Edit the scores in <code>tu-cham.yaml</code>, run <code>node chay/k8s-10-3-phong-van/04-cham.mjs</code>, and revise the lesson at the top of the table.</li>
</ol>
<p><strong>Done when:</strong> <code>cua-toi.yaml</code> prints "Tìm thấy 0 vấn đề" (0 problems found); your head calculation in step 3 matches the output; and you have a recording answering all 5 questions with the four-step frame.</p><p><strong>Answer to step 3 (read only after computing):</strong> surge 2 (at most 8 Pods), unavailable 1 (at least 5 ready Pods); HPA ceil(6×90/50) = 11, clamped by max to 10.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Desired state</span><span class="v">What you declare in a manifest for the cluster to keep true.</span></div>
<div class="kv"><span class="k">Rollout</span><span class="v">The process of replacing old Pods with new ones.</span></div>
<div class="kv"><span class="k">EndpointSlice</span><span class="v">The addresses of the Pods behind a Service.</span></div>
<div class="kv"><span class="k">Back-off</span><span class="v">Waiting longer and longer between restarts.</span></div>
<div class="kv"><span class="k">QoS class</span><span class="v">Guaranteed, Burstable, BestEffort, derived from requests/limits.</span></div>
<div class="kv"><span class="k">Follow-up question</span><span class="v">The next "why?" that tests whether you really understand.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Answer in four steps: one-line answer, mechanism, check, limits.</li>
<li>Master the path of <code>kubectl apply</code> and the path of a request, because many questions branch off them.</li>
<li>Debugging is an evidence-based order: status, events, exit code, logs.</li>
<li>Compute on the spot: surge rounds up, unavailable rounds down, HPA uses ceil with tolerance, back-off caps at 300 seconds.</li>
<li>State your experience at its true size; separate done, read and guessed.</li>
<li>Know when to say "no Kubernetes yet" because one VPS is enough.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Cluster Architecture</span><span class="lc-sub">Check your answer to the "what happens after apply" question.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Pod Lifecycle</span><span class="lc-sub">Probes, restart back-off and termination, from the source.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Deployments</span><span class="lc-sub">Rolling update, maxSurge rounding and stalled rollouts.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A list of public incident write-ups; read one before your interview.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datadog, 8 March 2023</span><span class="lc-sub">The company's own account of the incident.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.3 · Phỏng vấn Kubernetes</span>
<h2>Người phỏng vấn không chấm bạn thuộc bao nhiêu định nghĩa, họ chấm bạn có giải thích được cơ chế và kiểm được nó hay không</h2>
<p class="lead">Bài này gom các câu Kubernetes hay được hỏi, kèm ý trả lời, câu đào sâu và lỗi dễ mắc. Học xong, bạn bốc được một đề thử, trả lời theo một khung bốn bước, tính nhẩm được rollout, HPA, back-off, QoS và biết mình yếu nhóm nào.</p>
<p>Đây là bài ôn: kiến thức đã dạy ở các bài trước, mỗi nhóm câu có link về bài gốc. Các chương trình Node chạy được khi chưa có cụm (Node 22.18 trở lên, thêm <code>npm install js-yaml@4</code> ở thư mục gốc; <code>05-viet-nhanh.mjs</code> cần thêm <code>kubectl</code> và lệnh <code>base64</code>, có sẵn trên macOS/Linux, trên Windows dùng Git Bash). Chép tệp ở mục 📦 vào <code>chay/k8s-10-3-phong-van/</code> trước khi chạy. Phần gõ lệnh trên cụm cần cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-5-2-docker">Interview Prep 5.2 — Câu hỏi Docker</a> và <a href="/courses/interview-prep/learn?lessonSlug=pv-8-4-khi-khong-hieu">8.4 — Khi không hiểu câu hỏi</a>: ôn Docker trước (image, tầng, mã thoát 137), và khi chưa rõ câu hỏi thì xin nhắc lại hoặc nói thật “em chưa biết, nhưng…”. Bài này chỉ lo phần Kubernetes.</p></div>

<h3>1. Khung trả lời bốn bước</h3>
<p>Hãy tưởng tượng người hỏi là khách đến chuỗi quán ăn và hỏi “quán xử lý thế nào khi đầu bếp nghỉ?”. Đọc định nghĩa “quản lý nhân sự là…” chẳng giúp họ. Câu tốt là: ai phát hiện, làm gì, kiểm bằng cách nào, và khi nào cách đó không đủ.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Một câu chốt</span><span class="lz-d">Trả lời thẳng câu hỏi, bằng lời của bạn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Cơ chế</span><span class="lz-d">Thành phần nào làm, theo thứ tự nào.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Cách kiểm</span><span class="lz-d">Lệnh hoặc trường YAML bạn sẽ nhìn.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Giới hạn</span><span class="lz-d">Khi nào nó không giúp, đánh đổi gì.</span></div>
</div>
<p>Ví dụ với câu “readiness probe (bài kiểm tra sẵn sàng) để làm gì?”: (1) cho biết Pod đã nhận khách được chưa; (2) kubelet gọi định kỳ, hỏng thì Pod bị đánh dấu chưa sẵn sàng và Service thôi gửi request tới nó, container <em>không</em> bị khởi động lại; (3) nhìn cột READY và sự kiện trong <code>kubectl describe pod</code>; (4) nếu mọi bản cùng hỏng vì một cơ sở dữ liệu chung thì Service hết chỗ gửi.</p>
<div class="callout warn"><p><strong>Chưa từng chạy production thì nói đúng như vậy.</strong> Một câu mẫu trung thực: “Hệ thống em tự vận hành chạy Docker Compose trên một VPS. Kubernetes em mới làm trên cụm kind: triển khai, cập nhật dần, và phá thử rồi gỡ lỗi.” Chỉ nói phần bạn đã thật sự làm. Người hỏi đào hai câu là lộ ngay nếu bịa.</p></div>

<h3>2. Bản đồ câu hỏi và cấp độ</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Kiến trúc</div><div class="lz-nsub">Đường đi của apply, control plane, node. Bài 0.2.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Workload (tải chạy)</div><div class="lz-nsub">Pod, Deployment, rollout, StatefulSet. Chương 1, 2, 5.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Mạng và cấu hình</div><div class="lz-nsub">Service, DNS, Ingress, ConfigMap, Secret. Chương 3, 4.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Sức khoẻ và co giãn</div><div class="lz-nsub">Probe, requests/limits, HPA, PDB. Chương 6.</div></div></div>
<div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Bảo mật và gỡ lỗi</div><div class="lz-nsub">RBAC, NetworkPolicy, Pending, CrashLoopBackOff. Chương 8, 9.</div></div></div>
</div>
<table><thead><tr><th>Cấp</th><th>Thường được kỳ vọng</th><th>Dạng câu</th></tr></thead><tbody>
<tr><td>Intern/fresher</td><td>Khái niệm đúng, đọc được manifest</td><td>“A khác B thế nào?”</td></tr>
<tr><td>1–2 năm</td><td>Gỡ lỗi được, biết lệnh kiểm</td><td>“Gặp triệu chứng này, làm gì?”</td></tr>
<tr><td>3+ năm</td><td>Đánh đổi, kế hoạch thay đổi an toàn</td><td>“Bạn thiết kế ra sao, vì sao?”</td></tr>
</tbody></table>
<p>Bảng này là cách chia để tự ôn, không phải chuẩn của công ty nào.</p>

<h3>3. Bạn đang ở đâu trong cụm: câu “apply xong thì sao?”</h3>
<p>Câu này đáng luyện kỹ nhất vì nó đi qua gần hết cụm. <code>etcd</code> là kho trạng thái của cụm; <code>kubelet</code> là người quản lý ca trên từng node (máy chạy Pod).</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">kubectl</span><span class="lz-t">Gửi yêu cầu</span><span class="lz-d">Đọc YAML, gửi tới API server (cửa vào duy nhất).</span></div>
<div class="lz-step"><span class="lz-k">API server</span><span class="lz-t">Kiểm và lưu</span><span class="lz-d">Xác thực, phân quyền, admission (kiểm soát nhận), rồi ghi vào etcd.</span></div>
<div class="lz-step"><span class="lz-k">controller</span><span class="lz-t">Tạo đối tượng con</span><span class="lz-d">Deployment controller tạo ReplicaSet; ReplicaSet controller tạo Pod.</span></div>
<div class="lz-step"><span class="lz-k">scheduler</span><span class="lz-t">Chọn node</span><span class="lz-d">Lọc rồi chấm điểm node, gán Pod vào một node.</span></div>
<div class="lz-step"><span class="lz-k">kubelet</span><span class="lz-t">Chạy container</span><span class="lz-d">Bảo container runtime kéo ảnh và chạy; chạy probe.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Nhận request</span><span class="lz-d">Pod Ready được đưa vào EndpointSlice; kube-proxy (hoặc thành phần thay thế) cập nhật đường đi.</span></div>
</div>
<p><strong>Đào sâu:</strong> “API server sập thì web có sập không?” Container đang chạy vẫn chạy, nhưng không tạo, sửa, xếp lịch hay thay Pod được trên toàn cụm. <strong>Lỗi hay gặp:</strong> nói “kubectl bảo node chạy container”. kubectl chỉ nói chuyện với API server. Ôn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">bài 0.2</a>.</p>
<pre><code class="language-bash">kubectl create deployment hoi-thi --image=nginx:1.27 --replicas=2
kubectl rollout status deployment/hoi-thi
kubectl get replicaset,pod -l app=hoi-thi -o wide
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> một ReplicaSet có tên bắt đầu bằng <code>hoi-thi</code>, hai Pod ở trạng thái Running và READY 1/1, cột NODE cho biết node được chọn; trong sự kiện có các lý do <code>Scheduled</code>, <code>Pulling</code> hoặc <code>Pulled</code>, <code>Created</code>, <code>Started</code>. <strong>Đạt khi:</strong> bạn chỉ vào từng sự kiện và nói được thành phần nào tạo ra nó. Dọn: <code>kubectl delete deployment hoi-thi</code>.</p></div>

<h3>4. Nhóm workload: Pod, Deployment, rollout</h3>
<p><strong>Intern/fresher — “Pod, ReplicaSet, Deployment khác gì?”</strong> Ý trả lời: Pod là một tổ bếp, một hay nhiều container chung mạng; ReplicaSet giữ đủ số Pod; Deployment quản lý các ReplicaSet để cập nhật dần và quay lui. Hỏi tiếp: “Xoá một Pod thì sao?” ReplicaSet tạo Pod <em>mới</em>, tên và IP khác. Lỗi hay gặp: “Kubernetes khởi động lại Pod đó”. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-1-deployment">bài 2.1</a>.</p>
<p><strong>Fresher — “Deploy không downtime (không gián đoạn) thế nào?”</strong> Ý trả lời: RollingUpdate, từ hai bản trở lên, readiness probe đúng, app xử lý SIGTERM (tín hiệu yêu cầu tắt), phiên bản cũ và mới cùng chạy được với một schema. Hỏi tiếp: “Đủ hết rồi sao vẫn rớt request?” Việc gỡ Pod khỏi danh sách nhận request diễn ra song song với việc gửi SIGTERM, nên cần tắt êm, đôi khi thêm <code>preStop</code> (lệnh hoặc khoảng chờ chạy trong container trước khi nó nhận SIGTERM). Lỗi hay gặp: “Deployment tự đảm bảo zero downtime”. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</p>
<p><strong>1–2 năm — “Rollout kẹt, bạn làm gì?”</strong> Ý trả lời: xem <code>rollout status</code>, mô tả Pod mới, đọc log; quá <code>progressDeadlineSeconds</code> (mặc định 600 giây) thì Deployment được đánh dấu không tiến triển, nhưng Kubernetes <em>không</em> tự quay lui. Hỏi tiếp: “Quay lui rồi dữ liệu có lùi không?” Không, chỉ mẫu Pod lùi. Lỗi hay gặp: tưởng có tự động rollback. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-2-rollout">bài 2.2</a>.</p>
<p><strong>Fresher — “Deployment khác StatefulSet thế nào?”</strong> Ý trả lời: StatefulSet cho mỗi Pod một tên ổn định, thứ tự, và PVC (phiếu xin ổ lưu trữ) riêng. Hỏi tiếp: “Vậy StatefulSet có tự nhân bản dữ liệu PostgreSQL không?” Không; nhân bản là việc của PostgreSQL hoặc operator (chương trình chạy trong cụm, tự làm các việc vận hành của một phần mềm). Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">bài 5.2</a>.</p>
<p><strong>Fresher — “DaemonSet, Job, CronJob dùng khi nào?”</strong> Ý trả lời: DaemonSet giữ một bản Pod trên mỗi node (hoặc mỗi node được chọn), hợp với trình gom log, giám sát node, thành phần mạng hay lưu trữ. Job chạy một việc cho tới khi hoàn thành, như migration (đổi cấu trúc cơ sở dữ liệu). CronJob tạo Job theo lịch, như dọn dữ liệu hằng đêm. Hỏi tiếp: “CronJob có chắc chạy đúng một lần mỗi lịch không?” Không: có lúc tạo hai Job, có lúc không tạo, nên việc bên trong phải chạy lặp mà không gây hại. Lỗi hay gặp: dùng Deployment cho việc chạy một lần, khiến nó bị chạy lại mãi. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-2-4-jobs">bài 2.4 (Job, CronJob)</a>; DaemonSet xem <a href="https://kubernetes.io/docs/concepts/workloads/controllers/daemonset/" target="_blank" rel="noopener">tài liệu chính thức</a>.</p>

<h3>5. Nhóm mạng và cấu hình</h3>
<p><strong>Fresher — “Vì sao cần Service, và request đi thế nào?”</strong> Ý trả lời: IP Pod đổi khi Pod bị thay; Service là số tổng đài cố định, chọn Pod theo label (nhãn). Ingress là luật định tuyến HTTP, cần một Ingress controller (chương trình thực thi luật) mới có tác dụng.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Trình duyệt</span><span class="lz-t">Gọi tên miền</span><span class="lz-d">Tới địa chỉ đứng trước cụm.</span></div>
<div class="lz-step"><span class="lz-k">Ingress controller</span><span class="lz-t">Chọn theo host/path</span><span class="lz-d">Thường kết thúc TLS ở đây.</span></div>
<div class="lz-step"><span class="lz-k">Service</span><span class="lz-t">Nhóm Pod đích</span><span class="lz-d">Selector quyết định Pod nào thuộc nhóm.</span></div>
<div class="lz-step"><span class="lz-k">Pod Ready</span><span class="lz-t">Xử lý</span><span class="lz-d">Nhận ở cổng <code>targetPort</code>.</span></div>
</div>
<p>Nhiều Ingress controller gửi thẳng tới IP Pod lấy từ EndpointSlice (danh sách địa chỉ Pod của Service), nên đừng khẳng định gói tin luôn đi “qua” IP của Service. Lưu ý thời sự: dự án Ingress NGINX đã ngừng bảo trì sau 03/2026; xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-4-gateway">bài 3.4 về Gateway API</a>.</p>
<p><strong>Fresher — “ClusterIP, NodePort, LoadBalancer khác gì?”</strong> Ý trả lời: khác ở chỗ gọi được từ đâu. ClusterIP (mặc định) là địa chỉ chỉ dùng trong cụm. NodePort mở thêm một cổng trên mọi node, mặc định trong dải 30000–32767. LoadBalancer xin thêm một bộ cân bằng tải bên ngoài, do cloud hoặc một thành phần cài thêm cung cấp. Thông thường loại sau gồm cả loại trước. Hỏi tiếp: “Trên kind, vì sao EXTERNAL-IP cứ <code>&lt;pending&gt;</code>?” Vì chưa có thành phần nào cấp bộ cân bằng tải. Lỗi hay gặp: coi Ingress là loại Service thứ tư. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-3-1-service">bài 3.1</a>.</p>
<p><strong>1–2 năm — “Pod Running mà gọi Service bị lỗi?”</strong> Ý trả lời theo thứ tự: Pod có READY không → Service có endpoint không → selector khớp nhãn không → <code>targetPort</code> đúng không → app có nghe ở <code>0.0.0.0</code> không → DNS và NetworkPolicy. Lỗi hay gặp: restart Pod trước khi xem endpoint.</p>
<pre><code class="language-bash">kubectl create deployment thu-svc --image=nginx:1.27
kubectl expose deployment thu-svc --port=80
kubectl get pods -l app=thu-svc --show-labels
kubectl describe service thu-svc
kubectl get endpointslices -l kubernetes.io/service-name=thu-svc
kubectl set selector service thu-svc app=sai
kubectl get endpointslices -l kubernetes.io/service-name=thu-svc
kubectl set selector service thu-svc app=thu-svc</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> sau khi Pod đã READY, phần Selector của Service khớp nhãn <code>app=thu-svc</code> và EndpointSlice liệt kê địa chỉ của Pod; sau khi đổi selector thành <code>app=sai</code>, danh sách địa chỉ trống; đổi lại thì địa chỉ xuất hiện trở lại. <strong>Đạt khi:</strong> bạn giải thích được vì sao Pod vẫn Running mà Service không còn đích. Dọn: <code>kubectl delete deployment,service thu-svc</code>.</p></div>
<p><strong>Intern/fresher — “Secret có mã hoá không?”</strong> Ý trả lời: giá trị chỉ được viết bằng base64 (một bảng mã, ai cũng giải được). Mặc định lưu không mã hoá trong etcd; muốn mã hoá lúc lưu phải cấu hình; phải siết quyền đọc. Hỏi tiếp: “Không có quyền <code>get secrets</code> thì chắc chắn không đọc được?” Không chắc: ai tạo được Pod trong namespace có thể gắn Secret đó vào Pod của mình. Chạy thật trên máy soạn (kubectl client, không cần cụm):</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/05-viet-nhanh.mjs</code></pre>
<div class="out">$ kubectl create deployment api --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: api
  name: api
spec:
  replicas: 3
  selector:
    matchLabels:
      app: api
  strategy: {}
  template:
    metadata:
      labels:
        app: api
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}

$ kubectl create secret generic labflow-db --from-literal=password=mat-khau-vi-du --dry-run=client -o yaml
apiVersion: v1
data:
  password: bWF0LWtoYXUtdmktZHU=
kind: Secret
metadata:
  name: labflow-db

$ base64 -d
mat-khau-vi-du</div>
<p>Hai điều rút ra: chuỗi sau <code>password:</code> giải ngược được ngay; và <code>--dry-run=client -o yaml</code> giúp bạn dựng khung manifest nhanh khi được yêu cầu viết tại chỗ. Mật khẩu ở đây là giá trị ví dụ, đừng bao giờ gõ mật khẩu thật vào bài thử.</p>
<p><strong>1–2 năm — “Sửa ConfigMap mà app không đổi?”</strong> Ý trả lời: biến môi trường chỉ đọc lúc container khởi động; tệp gắn qua volume được cập nhật sau một lúc (trừ khi gắn bằng <code>subPath</code>), nhưng app phải đọc lại. Cách chắc chắn: <code>kubectl rollout restart</code>, hoặc đổi tên ConfigMap bằng Kustomize. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-4-1-configmap">bài 4.1</a>.</p>

<h3>6. Nhóm sức khoẻ và co giãn</h3>
<table><thead><tr><th>Probe</th><th>Câu hỏi của quản lý ca</th><th>Hỏng thì</th></tr></thead><tbody>
<tr><td>startup</td><td>“Khởi động xong chưa?”</td><td>Quá số lần thì container bị khởi động lại; chưa qua thì hai probe kia chưa chạy</td></tr>
<tr><td>readiness</td><td>“Nhận khách được chưa?”</td><td>Rút khỏi danh sách nhận request, không restart</td></tr>
<tr><td>liveness</td><td>“Còn làm được không?”</td><td>kubelet khởi động lại container</td></tr>
</tbody></table>
<p>Mặc định: <code>periodSeconds</code> 10, <code>timeoutSeconds</code> 1, <code>failureThreshold</code> 3. <strong>Lỗi trả lời hay gặp:</strong> bảo liveness nên kiểm cơ sở dữ liệu. Database chậm thì mọi Pod bị khởi động lại cùng lúc mà database không khá hơn.</p>
<p><strong>Fresher — “requests khác limits?”</strong> requests là suất đăng ký, scheduler dựa vào đó để chọn node; limits là mức tối đa. Vượt giới hạn bộ nhớ thì tiến trình có thể bị giết (thường thấy lý do OOMKilled, mã thoát 137); chạm giới hạn CPU thì bị bóp chậm lại, không bị giết.</p>
<p><strong>1–2 năm — “4 Pod, CPU 90%, mục tiêu 60%, HPA đặt mấy?”</strong> HPA (bộ tự co giãn số Pod) lấy ceil(số hiện tại × chỉ số hiện tại / mục tiêu), ceil là làm tròn lên; chênh trong khoảng 10% thì đứng yên. % CPU kiểu <code>Utilization</code> là mức dùng so với <code>requests.cpu</code> (không phải so với limit hay cả node): requests 200m mà đang dùng 180m là 90%. Thiếu requests (và cũng không có limit CPU để Kubernetes lấy thay) thì HPA không tính được. HPA còn cần metrics-server (thành phần thu số đo CPU, bộ nhớ) hoặc một nguồn cung cấp cùng API đó. Người hỏi hay yêu cầu tính ngay, nên hãy luyện bằng chương trình này, nó đọc <code>tinh.yaml</code>:</p>
<pre><code class="language-yaml">rollout: { replicas: 10, maxSurge: "25%", maxUnavailable: "25%" }
hpa: { current: 4, metric: 90, target: 60, min: 2, max: 10 }
crashLoop: { restarts: 8 }
qos:
  - name: chi-co-limits
    resources: { limits: { cpu: 500m, memory: 256Mi } }
  - name: chi-co-requests
    resources: { requests: { cpu: 100m, memory: 128Mi } }
  - name: khong-khai-gi
    resources: {}</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/02-tinh-tai-cho.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — công thức theo trang Deployment, HPA, Pod Lifecycle, Pod QoS

[rollout] 10 bản, surge 25%, unavailable 25%
  được thêm tối đa 3 (làm tròn LÊN) =&gt; nhiều nhất 13 Pod
  được thiếu tối đa 2 (làm tròn XUỐNG) =&gt; ít nhất 8 Pod sẵn sàng

[HPA] 4 Pod, đang 90%, mục tiêu 60%
  tỉ lệ 1.50 =&gt; muốn 6, sau khi kẹp min/max: 6

[CrashLoopBackOff] độ trễ trước mỗi lần chạy lại (giây): 10, 20, 40, 80, 160, 300, 300, 300

[QoS] Pod một container
  chi-co-limits: Guaranteed
  chi-co-requests: Burstable
  khong-khai-gi: BestEffort</div>
<p>Đọc kết quả: surge 25% của 10 là 2,5, làm tròn lên thành 3; unavailable 25% làm tròn xuống thành 2. Back-off của CrashLoopBackOff gấp đôi từ 10 giây tới trần 300 giây, và đặt lại sau khi container chạy ổn 10 phút. Pod chỉ khai limits được xếp Guaranteed vì requests tự lấy bằng limits. Chương trình chỉ tính công thức: nó không mô phỏng metrics-server, cửa sổ ổn định lúc thu nhỏ hay Pod chưa sẵn sàng.</p>
<p>Hãy đổi <code>metric</code> thành 63 và chạy lại: tỉ lệ nằm trong dung sai nên số Pod giữ nguyên. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-3-hpa">bài 6.3</a>.</p>

<h3>7. Bài “soát manifest này giúp tôi”</h3>
<p>Một dạng bài thực hành hay: người hỏi đưa một tệp YAML có lỗi và bảo “nhìn xem”. Hãy tự tìm trước khi chạy chương trình. Tệp <code>de-bai.yaml</code>:</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: ghcr.io/example/labflow-api
          ports:
            - { name: http, containerPort: 3000 }
          env:
            - { name: DB_PASSWORD, value: "mat-khau-vi-du" }
          resources:
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          livenessProbe:
            httpGet: { path: /readyz, port: http }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow }
  ports:
    - { port: 80, targetPort: web }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: labflow-api }
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/01-soat-manifest.mjs de-bai.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/
đọc: Deployment/labflow-api
đọc: Service/labflow-api
đọc: HorizontalPodAutoscaler/labflow-api

Tìm thấy 6 vấn đề
1. Service không chọn được Pod nào (selector lệch nhãn) =&gt; không có endpoint
2. targetPort "web" không trùng tên cổng nào của container (http)
3. ảnh "ghcr.io/example/labflow-api" không ghim tag =&gt; mặc định là latest
4. DB_PASSWORD viết thẳng trong manifest =&gt; ai đọc Git là thấy
5. HPA tính % CPU nhưng container không khai requests.cpu
6. liveness và readiness cùng gọi /readyz =&gt; phụ thuộc hỏng có thể làm container bị khởi động lại</div>
<p>Đây là bộ soát tự viết, chỉ biết đúng sáu quy tắc đó. Nó không thay API server và không thấy những lỗi khác: tệp này còn thiếu <code>requests.memory</code> tường minh (Kubernetes sẽ lấy bằng limits), thiếu <code>securityContext</code>, và chưa nói gì tới PDB. Nói ra những điểm máy không bắt được là chỗ bạn ghi điểm.</p>
<p>Bản đã sửa <code>da-sua.yaml</code> (ảnh trong đó là tên ví dụ, Secret <code>labflow-db</code> phải được tạo riêng):</p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: labflow-api
spec:
  replicas: 3
  selector:
    matchLabels: { app: labflow-api }
  template:
    metadata:
      labels: { app: labflow-api }
    spec:
      containers:
        - name: api
          image: ghcr.io/example/labflow-api:1.4.0
          ports:
            - { name: http, containerPort: 3000 }
          env:
            - name: DB_PASSWORD
              valueFrom:
                secretKeyRef: { name: labflow-db, key: password }
          resources:
            requests: { cpu: 100m, memory: 128Mi }
            limits: { memory: 256Mi }
          readinessProbe:
            httpGet: { path: /readyz, port: http }
          livenessProbe:
            httpGet: { path: /healthz, port: http }
---
apiVersion: v1
kind: Service
metadata:
  name: labflow-api
spec:
  selector: { app: labflow-api }
  ports:
    - { port: 80, targetPort: http }
---
apiVersion: autoscaling/v2
kind: HorizontalPodAutoscaler
metadata:
  name: labflow-api
spec:
  scaleTargetRef: { apiVersion: apps/v1, kind: Deployment, name: labflow-api }
  minReplicas: 3
  maxReplicas: 8
  metrics:
    - type: Resource
      resource:
        name: cpu
        target: { type: Utilization, averageUtilization: 60 }</code></pre>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/01-soat-manifest.mjs da-sua.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/
đọc: Deployment/labflow-api
đọc: Service/labflow-api
đọc: HorizontalPodAutoscaler/labflow-api

Tìm thấy 0 vấn đề</div>
<p>“Tìm thấy 0 vấn đề” chỉ có nghĩa là qua sáu quy tắc, chưa phải “sẵn sàng production”.</p>

<h3>8. Nhóm gỡ lỗi: trả lời bằng thứ tự, không bằng phỏng đoán</h3>
<p><strong>Intern/fresher — “Pod CrashLoopBackOff, bạn làm gì?”</strong> Ý trả lời: container chạy rồi thoát lặp lại, kubelet giãn dần thời gian chạy lại. Xem lý do và mã thoát trước, rồi log của lần chạy <em>trước</em>.</p>
<pre><code class="language-bash">kubectl describe pod TEN-POD
kubectl logs TEN-POD --previous
kubectl get events --sort-by=.metadata.creationTimestamp</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> tạo một Pod cố ý hỏng bằng <code>kubectl run hong --image=busybox:1.36 -- sh -c "echo loi-cau-hinh; exit 1"</code> rồi thay TEN-POD bằng <code>hong</code>. Phần mô tả container có Exit Code 1 và Restart Count tăng dần; <code>logs --previous</code> in dòng <code>loi-cau-hinh</code>; sự kiện có lý do <code>BackOff</code>. <strong>Đạt khi:</strong> bạn nói được nguyên nhân từ bằng chứng, rồi xoá Pod bằng <code>kubectl delete pod hong</code>.</p></div>
<table><thead><tr><th>Thấy</th><th>Hướng nghĩ đầu tiên</th><th>Nhìn ở đâu</th></tr></thead><tbody>
<tr><td>Pending</td><td>Chưa xếp được: thiếu tài nguyên theo requests, taint (dấu trên node để đẩy Pod ra), affinity (luật Pod muốn ở gần hay xa node, Pod nào), PVC chưa sẵn</td><td>Sự kiện trong describe</td></tr>
<tr><td>ImagePullBackOff</td><td>Sai tên/tag, thiếu quyền kéo, mạng tới registry (kho ảnh)</td><td>Sự kiện trong describe</td></tr>
<tr><td>CrashLoopBackOff</td><td>App thoát: cấu hình, lệnh khởi động, OOM, liveness</td><td>Exit code, logs --previous</td></tr>
<tr><td>Running, READY 0/1</td><td>Readiness chưa đạt</td><td>Sự kiện probe, log app</td></tr>
</tbody></table>
<p>Hỏi tiếp hay gặp: “Mã 137 nghĩa là gì?” 128 + 9: tiến trình bị SIGKILL; có thể do hết bộ nhớ, cũng có thể do bị giết vì lý do khác, nên phải đọc trường lý do. Cây quyết định đầy đủ ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-9-1-go-loi">bài 9.1</a>.</p>

<h3>9. Nhóm bảo mật và vận hành (1–2 năm trở lên)</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">RBAC</span><span class="lz-v">Thẻ từ: ai được làm gì với tài nguyên nào qua API. Chỉ cộng quyền, không có luật cấm.</span></div>
<div class="lz-layer"><span class="lz-k">Admission</span><span class="lz-v">Kiểm đối tượng trước khi lưu; Pod Security Admission là một ví dụ.</span></div>
<div class="lz-layer"><span class="lz-k">securityContext</span><span class="lz-v">Container chạy với người dùng nào, quyền hệ điều hành nào.</span></div>
<div class="lz-layer"><span class="lz-k">NetworkPolicy</span><span class="lz-v">Cửa nội bộ: Pod nào nói chuyện được với Pod nào, chỉ khi plugin mạng có thực thi.</span></div>
</div>
<p><strong>“Mặc định hai Pod khác namespace gọi nhau được không?”</strong> Được, nếu chưa có NetworkPolicy nào chặn. Namespace (không gian tên) chia tên và quyền, không tự chia mạng. <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">Bài 8.2</a>.</p>
<p><strong>“Đưa default deny (chặn mặc định) vào cụm đang chạy thế nào?”</strong> Ý trả lời: liệt kê các luồng cần giữ (ai gọi ai, cổng nào), viết luật allow cho chúng, nhớ cả DNS (cổng 53, UDP và TCP), rồi mới bật default deny; làm và thử từng namespace, chuẩn bị sẵn cách gỡ. Cẩn thận: một Pod bị luật allow chọn trúng là đã bị chặn mọi thứ ngoài danh sách theo chiều đó, nên thiếu một luồng là đứt ngay từ bước allow. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-2-network-policy">bài 8.2</a>.</p>
<p><strong>“PDB bảo vệ được gì?”</strong> PDB (ngân sách gián đoạn) giới hạn gián đoạn <em>tự nguyện</em> đi qua Eviction API, như drain node (đuổi Pod khỏi node để bảo trì). Nó không chặn máy chết, hết bộ nhớ, hay người xoá thẳng Pod.</p>
<p><strong>“Nâng cấp node mà không gián đoạn thế nào?”</strong> Ý trả lời: làm từng node: cordon (đánh dấu không nhận Pod mới), drain, nâng cấp, kiểm, rồi uncordon (mở lại). Trước đó cần đủ bản sao, readiness probe đúng, PDB, và đủ chỗ trống ở node khác để Pod mới chạy được. Hỏi tiếp: “Drain đứng mãi?” Xem PDB có đang không cho đuổi thêm Pod nào, hoặc Pod thay thế đang Pending. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a>.</p>
<p><strong>“Node chết thì Pod được dựng bù ngay chứ?”</strong> Không ngay. Mặc định Pod chịu được node not-ready hoặc unreachable 300 giây, tính từ lúc sự cố được phát hiện, rồi mới bị đuổi. Pod của Deployment được tạo bù ở node khác sau khi bị đuổi.</p>
<p><strong>Đào sâu: “Còn Pod của StatefulSet?”</strong> Không được thay khi node còn mất liên lạc: Pod cũ kẹt ở <code>Terminating</code> cho tới khi node quay lại, đối tượng Node bị xoá, hoặc người vận hành xác nhận node đã tắt và buộc xoá Pod. Lý do: cụm không phân biệt được máy đã chết với máy chỉ đứt mạng, và hai Pod cùng tên cùng ghi dữ liệu thì có thể làm hỏng dữ liệu. Lỗi hay gặp: nói “mọi Pod đều được thay sau 300 giây”. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-5-2-statefulset">bài 5.2</a>.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Phát hiện</span><span class="lz-t">Node mất liên lạc</span><span class="lz-d">Cụm đánh dấu node not-ready hoặc unreachable.</span></div>
<div class="lz-step"><span class="lz-k">Mặc định 300 giây</span><span class="lz-t">Pod bị đuổi</span><span class="lz-d">Yêu cầu xoá được ghi, nhưng kubelet ở node đó chưa xác nhận được.</span></div>
<div class="lz-step"><span class="lz-k">Deployment</span><span class="lz-t">Có Pod bù</span><span class="lz-d">Pod mới mang tên khác, chạy ở node khác nếu còn chỗ.</span></div>
<div class="lz-step"><span class="lz-k">StatefulSet</span><span class="lz-t">Chờ xác nhận</span><span class="lz-d">Chưa tạo Pod cùng tên khi Pod cũ chưa được xoá hẳn.</span></div>
</div>
<p><strong>“Quay lui trên hệ GitOps (Git là nơi khai trạng thái mong muốn, một công cụ tự đồng bộ cụm theo Git) thế nào?”</strong> Ý trả lời: <code>git revert</code> commit gây lỗi, rồi để công cụ đồng bộ và kiểm lại. <code>kubectl rollout undo</code> gõ tay có thể bị ghi đè ở lần đồng bộ sau, vì Git vẫn ghi bản lỗi. Quay lui manifest không lùi dữ liệu. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-7-2-gitops">bài 7.2</a>.</p>
<p><strong>“Kể một sự cố Kubernetes bạn đã đọc.”</strong> Chọn một vụ và kể đúng. Reddit ngày 14/03/2023: sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24, vì cấu hình mạng Calico chọn node theo nhãn <code>node-role.kubernetes.io/master</code> mà 1.24 không còn. Datadog ngày 08/03/2023: bản cập nhật systemd tự áp lên nhiều máy ảo, khi dịch vụ mạng khởi động lại thì route do Cilium quản lý bị xoá, các node mất liên lạc. Bài học nói được: đọc ghi chú nâng cấp và tìm chỗ phụ thuộc nhãn/API cũ; kiểm soát bản cập nhật tự động; thay đổi theo từng phần.</p>
<p><strong>“Pod gọi API server bằng danh tính nào?”</strong> Ý trả lời: bằng ServiceAccount (tài khoản dành cho chương trình) của Pod; không khai thì là <code>default</code> trong namespace đó. ServiceAccount token (chuỗi chứng minh danh tính, như thẻ ra vào) được gắn vào Pod thành tệp; quyền làm gì do RBAC cấp. Pod không cần gọi API thì đặt <code>automountServiceAccountToken: false</code>. Kiểm bằng <code>kubectl auth can-i --list --as=system:serviceaccount:NAMESPACE:TEN-SA -n NAMESPACE</code>. Ôn <a href="/courses/kubernetes/learn?lessonSlug=k8s-8-1-rbac">bài 8.1</a>.</p>
<p><strong>Góc kẻ xấu:</strong> người hỏi có thể hỏi “nếu app bị chiếm thì sao?”. Ý trả lời: kẻ chiếm đọc được biến môi trường và token ServiceAccount gắn trong Pod, rồi thử gọi API server và các Service nội bộ. Phòng: không gắn token khi không cần, RBAC tối thiểu, NetworkPolicy, không chạy root, vá cụm. Chính API server cũng từng có lỗi leo thang quyền mức cao (CVE-2018-1002105), nên nâng cấp là việc bảo mật.</p>

<h3>10. Câu bẫy: những câu nghe đúng mà sai</h3>
<table><thead><tr><th>Câu sai</th><th>Nói lại cho đúng</th></tr></thead><tbody>
<tr><td>“Readiness hỏng thì Pod bị restart”</td><td>Chỉ bị rút khỏi danh sách nhận request</td></tr>
<tr><td>“Rollout hỏng thì tự quay lui”</td><td>Deployment không tự quay lui</td></tr>
<tr><td>“Secret được mã hoá”</td><td>base64 không phải mã hoá</td></tr>
<tr><td>“Vượt limit CPU thì bị giết”</td><td>CPU bị bóp; bộ nhớ mới dẫn tới OOM kill</td></tr>
<tr><td>“PDB chống mọi sự cố”</td><td>Chỉ gián đoạn tự nguyện qua eviction</td></tr>
<tr><td>“Dùng Kubernetes là hết downtime”</td><td>Còn tuỳ app, probe, số bản, dữ liệu, người vận hành</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thuộc câu mẫu rồi đọc lại.</strong> Câu đào sâu “vì sao?” sẽ làm bạn đứng hình nếu chỉ thuộc chữ. Với mỗi câu, hãy tự tay làm nó hỏng một lần trên kind hoặc đổi YAML rồi chạy lại mô phỏng. Nếu bí, nói điều bạn biết chắc, điều bạn đoán (gọi rõ là đoán), và cách bạn sẽ kiểm.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — trả lời lệnh trước khi hỏi bối cảnh.</strong> “Web trả 503” chưa đủ để chữa. Hỏi lại: bắt đầu khi nào, vừa đổi gì, mọi đường dẫn hay một đường, mọi người hay một nhóm. Rồi mới đi theo chuỗi Ingress → Service → Pod.</p></div>

<h3>11. Kể chuyện cuongthai.com cho đúng mức</h3>
<p>cuongthai.com chạy Docker Compose trên một VPS, chưa dùng Kubernetes. Đây vẫn là chất liệu phỏng vấn tốt nếu bạn đối chiếu thẳng thắn. Cách kể một sự cố đã học ở <a href="/courses/interview-prep/learn?lessonSlug=pv-2-3-su-co">Interview Prep 2.3</a>; ở đây chỉ thêm câu “trên Kubernetes thì sao?”.</p>
<table><thead><tr><th>Chuyện thật</th><th>Cơ chế K8s giúp được</th><th>KHÔNG giải quyết</th></tr></thead><tbody>
<tr><td>18/08/2026: ảnh backend dựng nhầm Dockerfile, khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Rolling update có readiness probe và maxUnavailable phù hợp giữ bản cũ phục vụ khi Pod mới không Ready</td><td>Ảnh vẫn hỏng; rollout đứng chờ, phải có người hoặc công cụ quay lui</td></tr>
<tr><td>03/07/2026: hai quy trình deploy đua nhau, schema đi sau ảnh mới, feed lỗi 500</td><td>Không có cơ chế Deployment nào tự lo thứ tự này</td><td>Vẫn cần một đường deploy duy nhất và migration đúng thứ tự</td></tr>
<tr><td>18/08/2026: deploy chết vì hết đĩa khi build Next.js</td><td>kubelet có thể đuổi Pod khi node thiếu đĩa</td><td>Đuổi Pod không chữa nguyên nhân; vẫn phải dọn và theo dõi đĩa</td></tr>
</tbody></table>
<p><strong>Khi nào KHÔNG cần:</strong> với một VPS, Compose, smoke-test sau deploy và job dọn đĩa hằng tuần, câu trả lời hợp lý có thể là “chưa cần Kubernetes”. Đáng cân nhắc khi cần chịu được mất một máy, nhiều dịch vụ và nhiều đội cùng deploy, và có người chịu trách nhiệm vận hành cụm. Nói được câu này trong phỏng vấn cho thấy bạn biết đánh đổi; xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">bài 10.2</a> và <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4</a>.</p>
<p><strong>Nếu… thì sao?</strong> Nếu người hỏi nói “công ty tôi dùng EKS”, đừng đoán cấu hình của họ. Trả lời phần chung, rồi hỏi: ai quản node, deploy bằng GitOps hay CI, dev có quyền gì trên production. Xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>.</p>

<h3>12. Chạy thử từng bước: phỏng vấn thử một mình</h3>
<p>Ngân hàng <code>ngan-hang.yaml</code> có 20 câu, mỗi câu ghi nhóm, cấp (1–3) và bài để ôn. Chương trình bốc đề theo hạt giống (con số làm cho lần bốc lặp lại được): tham số là cấp, số câu, hạt giống. Ý trả lời nằm ở các mục trên; riêng B1, B2, V1, V2 ở mục 9.</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/03-boc-de.mjs 2 6 7</code></pre>
<div class="out">Đề thử: cấp &lt;= 2, 6 câu (ngân hàng 20 câu)
1. [H2] requests khác limits?
2. [C2] Sửa ConfigMap mà app không đổi?
3. [H3] HPA tính số Pod thế nào?
4. [W1] Pod, ReplicaSet, Deployment khác gì?
5. [V3] Dự án nhỏ có nên dùng Kubernetes?
6. [N1] Vì sao cần Service?</div>
<p>Trả lời từng câu thành tiếng, ghi âm, rồi tự chấm vào <code>tu-cham.yaml</code>: 0 = không biết; 1 = định nghĩa được; 2 = nói được cơ chế; 3 = thêm cách kiểm và giới hạn. Điểm mẫu trong tệp là số bịa ra để minh hoạ cách chạy, hãy thay bằng điểm của bạn.</p>
<pre><code class="language-bash">node chay/k8s-10-3-phong-van/04-cham.mjs</code></pre>
<div class="out">Nhóm        Điểm   Ôn lại bài
bao-mat     0/6    8.1, 8.2
van-hanh    4/9    6.4, 7.2
kien-truc   3/6    0.2
workload    6/9    2.2
mang        4/6    3.1
luu-tru     2/3    -
suc-khoe    6/9    6.3
go-loi      4/6    -
cau-hinh    5/6    -</div>
<p>Nhóm yếu nhất nằm trên cùng, cột cuối là bài cần ôn (câu dưới 2 điểm; dấu <code>-</code> là không có câu nào). Máy không chấm hộ nội dung câu trả lời: điểm là do bạn, hoặc tốt hơn là do một người bạn nghe và chấm.</p>

<h3>Ở công ty làm thế nào</h3>
<p>Câu trả lời ghi điểm thường gắn với cách làm chung sau, hãy nói như thói quen bạn <em>sẽ</em> theo nếu chưa từng làm:</p>
<ul>
<li>Manifest nằm trong Git và được review như mã; deploy qua CI hoặc GitOps, không <code>kubectl apply</code> tay lên production.</li>
<li>dev, staging, production tách namespace hoặc tách cụm; dev thường chỉ có quyền đọc ở production.</li>
<li>Có runbook (sổ tay xử lý) cho CrashLoopBackOff và OOMKilled; người trực làm theo rồi bổ sung.</li>
<li>Nâng cấp cụm theo lịch, vì mỗi bản minor chỉ được vá khoảng một năm.</li>
<li>Theo dõi chi phí và quota theo namespace.</li>
</ul>
<p>Hỏi ngược lại người phỏng vấn cũng được điểm: “Đội mình deploy bằng cách nào và người mới được quyền gì trên cụm?”.</p>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p>Bốn câu tổng hợp, không trùng với các câu nhỏ ở trên.</p>
<p><strong>Intern/fresher — “Kubernetes giải quyết việc gì mà Docker Compose của em chưa làm?”</strong> Trả lời mẫu: giữ trạng thái mong muốn trên nhiều máy, xếp Pod vào node, thay Pod hỏng, cập nhật dần. Đào sâu “vì sao Compose có <code>restart</code> rồi mà chưa đủ?”: nó khởi động lại container trên cùng một máy, máy đó chết thì không có chỗ khác. Lỗi hay gặp: “Kubernetes thay Docker”.</p>
<p><strong>Fresher → 1 năm — “Trạng thái mong muốn là gì, cho một ví dụ.”</strong> Trả lời mẫu: bạn khai <code>replicas: 3</code>; controller liên tục so với thực tế và bù chênh lệch. Đào sâu “vì sao xoá tay một Pod không giảm được số bản?”: mong muốn vẫn là 3. Lỗi hay gặp: coi YAML là script chạy từ trên xuống một lần.</p>
<p><strong>1–2 năm — “Người dùng báo 502 ngay sau deploy. Năm phút đầu bạn làm gì?”</strong> Trả lời mẫu: xác nhận phạm vi; nếu trùng lúc deploy thì quay lui trước theo quy trình; giữ bằng chứng (events, log lần chạy trước); rồi mới tìm nguyên nhân. Đào sâu “vì sao quay lui trước?”: giảm thiệt hại không cần chờ hiểu hết. Ngoại lệ: khi đã đổi schema theo cách bản cũ không đọc được. Lỗi hay gặp: sửa tay trực tiếp trên cụm rồi quên đưa vào Git.</p>
<p><strong>3+ năm — “Bạn đưa một app đang chạy Compose lên Kubernetes thế nào?”</strong> Trả lời mẫu: hỏi vì sao cần đã; chuyển phần không trạng thái trước; database để ngoài cụm hoặc dùng dịch vụ quản lý cho tới khi sao lưu và khôi phục được diễn tập; chạy song song, chuyển lưu lượng dần, giữ đường lùi. Đào sâu “vì sao database sau cùng?”: dữ liệu là phần khó hoàn tác. Lỗi hay gặp: kể công cụ mà không có kế hoạch quay lui. Chứng chỉ CKAD/CKA bàn ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">bài 10.4</a>.</p>

<h3>📦 Tệp của bài: chép về máy</h3>
<p>Ba tệp <code>de-bai.yaml</code>, <code>da-sua.yaml</code>, <code>tinh.yaml</code> đã in ở mục 6 và 7. Còn lại:</p>
<p><code>01-soat-manifest.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = path.join(import.meta.dirname, process.argv[2] ?? 'de-bai.yaml');
const docs = yaml.loadAll(fs.readFileSync(file, 'utf8'));
const find = (kind) =&gt; docs.find((d) =&gt; d.kind === kind);
const dep = find('Deployment');
const svc = find('Service');
const hpa = find('HorizontalPodAutoscaler');

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/');
for (const d of docs) console.log(&#96;đọc: &#36;{d.kind}/&#36;{d.metadata.name}&#96;);

const labels = dep.spec.template.metadata.labels;
const found = [];
const selected = Object.entries(svc.spec.selector).every(([k, v]) =&gt; labels[k] === v);
if (!selected) found.push('Service không chọn được Pod nào (selector lệch nhãn) =&gt; không có endpoint');
const portNames = dep.spec.template.spec.containers.flatMap((c) =&gt; (c.ports ?? []).map((p) =&gt; p.name));
for (const p of svc.spec.ports)
  if (typeof p.targetPort === 'string' &amp;&amp; !portNames.includes(p.targetPort))
    found.push(&#96;targetPort "&#36;{p.targetPort}" không trùng tên cổng nào của container (&#36;{portNames.join(', ')})&#96;);

const cpuHpa = hpa?.spec.metrics.some((m) =&gt; m.resource?.name === 'cpu' &amp;&amp; m.resource.target.type === 'Utilization');
for (const c of dep.spec.template.spec.containers) {
  const last = c.image.split('/').at(-1);
  if (!last.includes(':') &amp;&amp; !last.includes('@')) found.push(&#96;ảnh "&#36;{c.image}" không ghim tag =&gt; mặc định là latest&#96;);
  for (const e of c.env ?? [])
    if (/PASSWORD|SECRET|TOKEN/.test(e.name) &amp;&amp; e.value !== undefined)
      found.push(&#96;&#36;{e.name} viết thẳng trong manifest =&gt; ai đọc Git là thấy&#96;);
  const cpuReq = c.resources?.requests?.cpu ?? c.resources?.limits?.cpu;
  if (cpuHpa &amp;&amp; cpuReq === undefined) found.push('HPA tính % CPU nhưng container không khai requests.cpu');
  const live = c.livenessProbe?.httpGet?.path;
  if (live &amp;&amp; live === c.readinessProbe?.httpGet?.path)
    found.push(&#96;liveness và readiness cùng gọi &#36;{live} =&gt; phụ thuộc hỏng có thể làm container bị khởi động lại&#96;);
}

console.log(&#96;&#92;nTìm thấy &#36;{found.length} vấn đề&#96;);
found.forEach((t, i) =&gt; console.log(&#96;&#36;{i + 1}. &#36;{t}&#96;));</code></pre>
<p><code>02-tinh-tai-cho.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const q = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'tinh.yaml'), 'utf8'));
console.log('MÔ PHỎNG (không phải Kubernetes thật) — công thức theo trang Deployment, HPA, Pod Lifecycle, Pod QoS');

const { replicas, maxSurge, maxUnavailable } = q.rollout;
const abs = (v, round) =&gt; (String(v).endsWith('%') ? round((replicas * parseFloat(v)) / 100) : Number(v));
const surge = abs(maxSurge, Math.ceil);
const down = abs(maxUnavailable, Math.floor);
console.log(&#96;&#92;n[rollout] &#36;{replicas} bản, surge &#36;{maxSurge}, unavailable &#36;{maxUnavailable}&#96;);
console.log(&#96;  được thêm tối đa &#36;{surge} (làm tròn LÊN) =&gt; nhiều nhất &#36;{replicas + surge} Pod&#96;);
console.log(&#96;  được thiếu tối đa &#36;{down} (làm tròn XUỐNG) =&gt; ít nhất &#36;{replicas - down} Pod sẵn sàng&#96;);

const h = q.hpa;
const ratio = h.metric / h.target;
const raw = Math.abs(ratio - 1) &lt;= 0.1 ? h.current : Math.ceil(h.current * ratio);
const want = Math.min(h.max, Math.max(h.min, raw));
console.log(&#96;&#92;n[HPA] &#36;{h.current} Pod, đang &#36;{h.metric}%, mục tiêu &#36;{h.target}%&#96;);
console.log(&#96;  tỉ lệ &#36;{ratio.toFixed(2)} =&gt; muốn &#36;{raw}, sau khi kẹp min/max: &#36;{want}&#96;);

let t = [];
for (let i = 0; i &lt; q.crashLoop.restarts; i++) t.push(Math.min(10 * 2 ** i, 300));
console.log(&#96;&#92;n[CrashLoopBackOff] độ trễ trước mỗi lần chạy lại (giây): &#36;{t.join(', ')}&#96;);

console.log('&#92;n[QoS] Pod một container');
for (const p of q.qos) {
  const lim = p.resources.limits ?? {};
  const req = { ...lim, ...(p.resources.requests ?? {}) };
  const none = !Object.keys(lim).length &amp;&amp; !Object.keys(req).length;
  const full = ['cpu', 'memory'].every((r) =&gt; lim[r] &amp;&amp; req[r] === lim[r]);
  console.log(&#96;  &#36;{p.name}: &#36;{none ? 'BestEffort' : full ? 'Guaranteed' : 'Burstable'}&#96;);
}</code></pre>
<p><code>ngan-hang.yaml</code></p>
<pre><code class="language-yaml">- { id: A1, nhom: kien-truc, cap: 1, bai: "0.2", cau: "kubectl apply xong thì chuyện gì xảy ra?" }
- { id: A2, nhom: kien-truc, cap: 2, bai: "0.2", cau: "API server sập thì app có sập không?" }
- { id: W1, nhom: workload, cap: 1, bai: "2.1", cau: "Pod, ReplicaSet, Deployment khác gì?" }
- { id: W2, nhom: workload, cap: 1, bai: "2.2", cau: "Deploy không downtime ra sao?" }
- { id: W3, nhom: workload, cap: 2, bai: "2.2", cau: "Rollout kẹt, bạn làm gì?" }
- { id: N1, nhom: mang, cap: 1, bai: "3.1", cau: "Vì sao cần Service?" }
- { id: N2, nhom: mang, cap: 2, bai: "3.1", cau: "Pod Running mà gọi Service lỗi?" }
- { id: C1, nhom: cau-hinh, cap: 1, bai: "4.2", cau: "Secret có được mã hoá không?" }
- { id: C2, nhom: cau-hinh, cap: 2, bai: "4.1", cau: "Sửa ConfigMap mà app không đổi?" }
- { id: S1, nhom: luu-tru, cap: 1, bai: "5.2", cau: "Deployment khác StatefulSet?" }
- { id: H1, nhom: suc-khoe, cap: 1, bai: "6.1", cau: "Liveness khác readiness?" }
- { id: H2, nhom: suc-khoe, cap: 1, bai: "6.2", cau: "requests khác limits?" }
- { id: H3, nhom: suc-khoe, cap: 2, bai: "6.3", cau: "HPA tính số Pod thế nào?" }
- { id: B1, nhom: bao-mat, cap: 2, bai: "8.1", cau: "Pod gọi API server bằng danh tính nào?" }
- { id: B2, nhom: bao-mat, cap: 3, bai: "8.2", cau: "Đưa default deny vào cụm đang chạy?" }
- { id: D1, nhom: go-loi, cap: 1, bai: "9.1", cau: "CrashLoopBackOff, bạn làm gì?" }
- { id: D2, nhom: go-loi, cap: 2, bai: "9.1", cau: "Pod Pending do đâu?" }
- { id: V1, nhom: van-hanh, cap: 3, bai: "6.4", cau: "Nâng cấp node mà không gián đoạn?" }
- { id: V2, nhom: van-hanh, cap: 3, bai: "7.2", cau: "Quay lui trên hệ GitOps?" }
- { id: V3, nhom: van-hanh, cap: 1, bai: "10.2", cau: "Dự án nhỏ có nên dùng Kubernetes?" }</code></pre>
<p><code>03-boc-de.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const bank = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'ngan-hang.yaml'), 'utf8'));
const level = Number(process.argv[2] ?? 1);
const count = Number(process.argv[3] ?? 6);
let seed = Number(process.argv[4] ?? 7);
const random = () =&gt; (seed = (seed * 48271) % 2147483647) / 2147483647;

const pool = bank.filter((q) =&gt; q.cap &lt;= level);
for (let i = pool.length - 1; i &gt; 0; i--) {
  const j = Math.floor(random() * (i + 1));
  [pool[i], pool[j]] = [pool[j], pool[i]];
}
console.log(&#96;Đề thử: cấp &lt;= &#36;{level}, &#36;{Math.min(count, pool.length)} câu (ngân hàng &#36;{bank.length} câu)&#96;);
pool.slice(0, count).forEach((q, i) =&gt; console.log(&#96;&#36;{i + 1}. [&#36;{q.id}] &#36;{q.cau}&#96;));</code></pre>
<p><code>tu-cham.yaml</code></p>
<pre><code class="language-yaml">A1: 2
A2: 1
W1: 3
W2: 2
W3: 1
N1: 3
N2: 1
C1: 3
C2: 2
S1: 2
H1: 3
H2: 2
H3: 1
B1: 0
B2: 0
D1: 2
D2: 2
V1: 1
V2: 0
V3: 3</code></pre>
<p><code>04-cham.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const bank = read('ngan-hang.yaml');
const score = read('tu-cham.yaml');

const groups = {};
for (const q of bank) {
  const g = (groups[q.nhom] ??= { got: 0, max: 0, weak: new Set() });
  const s = score[q.id] ?? 0;
  g.got += s;
  g.max += 3;
  if (s &lt; 2) g.weak.add(q.bai);
}
console.log('Nhóm        Điểm   Ôn lại bài');
for (const [name, g] of Object.entries(groups).sort((a, b) =&gt; a[1].got / a[1].max - b[1].got / b[1].max))
  console.log(&#96;&#36;{name.padEnd(11)} &#36;{&#96;&#36;{g.got}/&#36;{g.max}&#96;.padEnd(6)} &#36;{[...g.weak].join(', ') || '-'}&#96;);</code></pre>
<p><code>05-viet-nhanh.mjs</code></p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });
const show = (...args) =&gt; {
  console.log(&#96;$ kubectl &#36;{args.join(' ')}&#96;);
  const out = kubectl(...args);
  console.log(out.trimEnd());
  return out;
};

show('create', 'deployment', 'api', '--image=nginx:1.27', '--replicas=3', '--dry-run=client', '-o', 'yaml');
console.log('');
const secret = show('create', 'secret', 'generic', 'labflow-db', '--from-literal=password=mat-khau-vi-du', '--dry-run=client', '-o', 'yaml');
const encoded = secret.match(/password: (&#92;S+)/)[1];
console.log('&#92;n$ base64 -d');
console.log(execFileSync('base64', ['-d'], { input: encoded, encoding: 'utf8' }));</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Ở thư mục gốc, chạy <code>node chay/k8s-10-3-phong-van/01-soat-manifest.mjs de-bai.yaml</code>, nhưng trước đó ghi ra giấy các lỗi bạn tự thấy.</li>
<li>Tạo bản sao: <code>cp chay/k8s-10-3-phong-van/de-bai.yaml chay/k8s-10-3-phong-van/cua-toi.yaml</code>. Sửa từng lỗi trong bản sao, sau mỗi lỗi chạy <code>node chay/k8s-10-3-phong-van/01-soat-manifest.mjs cua-toi.yaml</code> (chương trình tìm tệp trong thư mục chứa script, nên chỉ ghi tên tệp).</li>
<li>Trong <code>chay/k8s-10-3-phong-van/tinh.yaml</code> đổi <code>rollout.replicas: 6</code>, <code>hpa.current: 6</code>, <code>hpa.target: 50</code> (giữ <code>hpa.metric: 90</code>); tính nhẩm và ghi ra giấy, rồi chạy <code>node chay/k8s-10-3-phong-van/02-tinh-tai-cho.mjs</code> để so.</li>
<li>Bốc đề bằng <code>node chay/k8s-10-3-phong-van/03-boc-de.mjs 1 5 42</code>, trả lời thành tiếng và ghi âm.</li>
<li>Sửa điểm trong <code>tu-cham.yaml</code>, chạy <code>node chay/k8s-10-3-phong-van/04-cham.mjs</code>, ôn bài đứng đầu bảng.</li>
</ol>
<p><strong>Đạt khi:</strong> <code>cua-toi.yaml</code> in “Tìm thấy 0 vấn đề”; kết quả tính nhẩm ở bước 3 trùng output; và bạn có một đoạn ghi âm trả lời đủ 5 câu theo khung bốn bước.</p><p><strong>Đáp án bước 3 (tự tính xong mới đọc):</strong> surge 2 (tối đa 8 Pod), unavailable 1 (ít nhất 5 Pod sẵn sàng); HPA ceil(6×90/50) = 11, kẹp max còn 10.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Desired state (trạng thái mong muốn)</span><span class="v">Điều bạn khai trong manifest để cụm giữ cho đúng.</span></div>
<div class="kv"><span class="k">Rollout (đợt cập nhật dần)</span><span class="v">Quá trình thay Pod cũ bằng Pod mới.</span></div>
<div class="kv"><span class="k">EndpointSlice (danh sách địa chỉ đích)</span><span class="v">Địa chỉ các Pod đứng sau một Service.</span></div>
<div class="kv"><span class="k">Back-off (giãn cách thử lại)</span><span class="v">Chờ lâu dần giữa các lần khởi động lại.</span></div>
<div class="kv"><span class="k">QoS class (hạng chất lượng dịch vụ)</span><span class="v">Guaranteed, Burstable, BestEffort, suy từ requests/limits.</span></div>
<div class="kv"><span class="k">Follow-up question (câu hỏi đào sâu)</span><span class="v">Câu “vì sao?” nối tiếp để xem bạn hiểu thật không.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Trả lời theo bốn bước: câu chốt, cơ chế, cách kiểm, giới hạn.</li>
<li>Luyện kỹ đường đi của <code>kubectl apply</code> và đường đi request, vì nhiều câu khác tách ra từ đó.</li>
<li>Gỡ lỗi là một thứ tự dựa trên bằng chứng: trạng thái, sự kiện, mã thoát, log.</li>
<li>Tính được tại chỗ: surge làm tròn lên, unavailable làm tròn xuống, HPA ceil có dung sai, back-off trần 300 giây.</li>
<li>Nói đúng mức kinh nghiệm của mình; phân biệt đã làm, đã đọc và đang đoán.</li>
<li>Biết nói “chưa cần Kubernetes” khi một VPS là đủ.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/docs/concepts/architecture/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗</span>
  <span class="lc-body"><span class="lc-title">Kiến trúc cụm</span><span class="lc-sub">Đối chiếu câu trả lời “apply xong thì sao” với tài liệu gốc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/pod-lifecycle/" target="_blank" rel="noopener">
  <span class="lc-ico">🔁</span>
  <span class="lc-body"><span class="lc-title">Vòng đời Pod</span><span class="lc-sub">Probe, back-off khởi động lại và quá trình tắt, theo tài liệu gốc.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/controllers/deployment/" target="_blank" rel="noopener">
  <span class="lc-ico">🚚</span>
  <span class="lc-body"><span class="lc-title">Deployment</span><span class="lc-sub">Cập nhật dần, cách làm tròn maxSurge và rollout bị kẹt.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Danh mục sự cố Kubernetes</span><span class="lc-sub">Danh sách bài kể sự cố công khai; đọc một bài trước buổi phỏng vấn.</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Datadog, 08/03/2023</span><span class="lc-sub">Bài của chính công ty kể về sự cố.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.4 — CKAD/CKA: worth it?|||10.4 — CKAD/CKA: có đáng thi không",
      slug: "k8s-10-4-chung-chi",
      type: "LESSON",
      isFreePreview: true,
      description: "Nội dung và thể lệ CKAD/CKA, cách quyết định có nên thi, bản đồ đề cương so với khoá, kế hoạch ôn bằng tay và bộ tự chấm chạy được khi chưa có cụm.",
      content: `${SL('k8s-10-4')}
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.4 · The CKAD and CKA certificates</span>
<h2>A Kubernetes certificate is worth taking when it serves the job you are aiming for, and only hands-on practice gets you through it</h2>
<p class="lead">This lesson answers three questions: what CKAD (for application developers) and CKA (for cluster administrators) examine, whether you should pay for one now, and how to prepare if you do. Afterwards you have a map of the curriculum against this course, a study-time split of your own and a way to grade your practice.</p>
<p>Every exam figure here (price, duration, passing score, weights) was read from the pages of the Linux Foundation (which runs the exam) and the CNCF (the foundation that hosts Kubernetes) on <strong>9 December 2026</strong>. These change over time, so reopen the links at the end before you pay.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — From Compose to Kubernetes</a>: Kubernetes is not a mandatory step after Compose; if Compose handles your one machine, you do not need a cluster yet. This lesson does not reopen whether to <em>use</em> Kubernetes, only whether to <em>get certified</em> in it.</p></div>

<h3>1. What the certificate is: a driving test, not a theory test</h3>
<p>Think of a driving licence. In the theory part you pick answers. In the practical part you sit in the car and the examiner only watches whether the car goes where it should. CKA and CKAD are the second kind: <em>performance-based</em>, you type commands to solve tasks on a cluster while a proctor watches through your camera. There are no multiple-choice questions.</p>
<div class="kv-grid">
<div class="kv"><span class="k">CKAD (Certified Kubernetes Application Developer)</span><span class="v">For people who <em>put applications on</em> a cluster: Deployments, configuration, probes, Services. Like a tenant who can open a restaurant.</span></div>
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator)</span><span class="v">For people who <em>keep the cluster alive</em>: installation, upgrades, permissions, node troubleshooting. Like the manager of the whole building.</span></div>
<div class="kv"><span class="k">KCNA (Kubernetes and Cloud Native Associate)</span><span class="v">Entry level, a 90-minute <em>multiple-choice</em> exam on concepts.</span></div>
<div class="kv"><span class="k">CKS (Certified Kubernetes Security Specialist)</span><span class="v">Security specialisation. <strong>You must have passed CKA before you may take CKS</strong>; <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-12-1-cks">to be studied in depth in the cloud and container security course</a> (being written).</span></div>
</div>
<table><thead><tr><th>Item (read 9 Dec 2026)</th><th>CKAD and CKA</th></tr></thead><tbody>
<tr><td>Duration</td><td>2 hours</td></tr>
<tr><td>Number of tasks</td><td>15–20</td></tr>
<tr><td>Passing score</td><td>66% or above</td></tr>
<tr><td>Kubernetes version of the exam</td><td>v1.37 (the exam follows a new release after roughly 4–8 weeks)</td></tr>
<tr><td>Price, exam only</td><td>USD 445 per certificate</td></tr>
<tr><td>Retake</td><td>One retake (two attempts in total)</td></tr>
<tr><td>Window to schedule and sit</td><td>12 months from purchase</td></tr>
<tr><td>Practice exam (killer.sh simulator)</td><td>Two attempts, each open for 36 hours from activation. The FAQ says some "SINGLE" registration types do not include it.</td></tr>
<tr><td>Prerequisites</td><td>None (CKS is different: you must have passed CKA)</td></tr>
<tr><td>Results</td><td>Scored automatically, emailed within about 24 hours; no per-task scores</td></tr>
<tr><td>Validity</td><td>2 years; retake the exam to renew</td></tr>
<tr><td>Exam languages</td><td>English, Simplified Chinese, Japanese (no Vietnamese)</td></tr>
</tbody></table>
<p>KCNA: USD 250 exam only, 90 minutes, weighted 44% Kubernetes fundamentals, 28% container orchestration, 16% application delivery, 12% cloud native architecture. The pages read state no student discount; do not budget around a discount code you have not seen.</p>

<h3>2. Is it worth it: answer four questions in order</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does your target job touch clusters?</span><span class="lz-d">Read real job posts for that role. No mention of Kubernetes means stop here.</span></div>
<div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">Have you put an app on a cluster yourself?</span><span class="lz-d">If not, build the project first. A certificate does not replace that experience.</span></div>
<div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Who pays, and when will you use it?</span><span class="lz-d">An employer who sponsors or asks for it is a clearer reason. It expires after 2 years.</span></div>
<div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Do you have hands-on hours?</span><span class="lz-d">Once bought you have 12 months. Buying and shelving it loses the money.</span></div>
</div>
<table><thead><tr><th>You are</th><th>This lesson suggests (an opinion, not a rule)</th></tr></thead><tbody>
<tr><td>A backend student about to intern, like you</td><td>No exam yet. Finish the "LabFlow on Kubernetes" project and be able to explain your debugging.</td></tr>
<tr><td>A fresher on a team that already runs clusters</td><td>CKAD is a sensible target, especially if the company pays.</td></tr>
<tr><td>Heading to DevOps, Platform or SRE (site reliability engineering)</td><td>CKA first, because it tests your daily work.</td></tr>
<tr><td>Only need concepts to talk with the operations team</td><td>This course is enough; KCNA if you need paper.</td></tr>
</tbody></table>
<p>On money: USD 445 for a certificate that lasts 2 years is about USD 222.5 per year, not counting study hours. Convert it with today's exchange rate and put it next to your other expenses.</p>
<p><strong>What if you pass?</strong> You have shown you could do the curriculum's tasks, under time pressure, on that day. You have <em>not</em> shown incident experience, system design or teamwork. <strong>What if you fail?</strong> You have one retake; use the score email and your memory of where you were slow, without copying exam content.</p>
<div class="note-ct"><p><strong>For cuongthai.com:</strong> it runs Docker Compose on one 6 GB VPS. Passing CKA will not make it more stable tomorrow. What helps are habits the exam also tests: check the result after a change, read logs, know how to roll back. On 18/08/2026 a backend image built from the wrong Dockerfile gave a green build, push and swap, yet the API returned 502 for about seven minutes. On Kubernetes, a correct readiness probe with a rolling update can keep old Pods serving when new Pods never become ready; it does not fix a broken image. On one VPS, a gate that test-runs the image before pushing serves the same purpose without a cluster.</p></div>

<h3>3. Exam content: two weight tables</h3>
<p>The <em>curriculum</em> is split into <em>domains</em>, each with a weight.</p>
<table><thead><tr><th>CKA v1.37</th><th>%</th><th>Contains</th></tr></thead><tbody>
<tr><td>Troubleshooting</td><td>30</td><td>Nodes, cluster components, resources, logs, Services and networking</td></tr>
<tr><td>Cluster Architecture, Installation and Configuration</td><td>25</td><td>RBAC, kubeadm (the cluster bootstrap tool), cluster lifecycle, highly available control plane, Helm/Kustomize, CNI/CSI/CRI (plug-in standards for network, storage, runtime), CRDs/operators</td></tr>
<tr><td>Services and Networking</td><td>20</td><td>Services, NetworkPolicy, Gateway API, Ingress, CoreDNS</td></tr>
<tr><td>Workloads and Scheduling</td><td>15</td><td>Rollouts, ConfigMap/Secret, autoscaling, self-healing, limits and affinity (placement rules, required or preferred)</td></tr>
<tr><td>Storage</td><td>10</td><td>StorageClass, PV, PVC</td></tr>
</tbody></table>
<table><thead><tr><th>CKAD v1.37</th><th>%</th><th>Contains</th></tr></thead><tbody>
<tr><td>Application Environment, Configuration and Security</td><td>25</td><td>CRDs, authentication/authorization/admission, requests/limits/quotas, ConfigMap, Secret, ServiceAccount, SecurityContext</td></tr>
<tr><td>Application Design and Build</td><td>20</td><td>Container images, choosing a workload type, sidecar/init, volumes</td></tr>
<tr><td>Application Deployment</td><td>20</td><td>Blue-green/canary, rolling updates, Helm, Kustomize</td></tr>
<tr><td>Services and Networking</td><td>20</td><td>Basic NetworkPolicy, Services, Ingress</td></tr>
<tr><td>Application Observability and Maintenance</td><td>15</td><td>API deprecations, probes, command-line tools, logs, debugging</td></tr>
</tbody></table>
<p>Curriculum file names on GitHub carry the version number (<code>CKA_Curriculum_v1.37.pdf</code>). When read, the CKA sales page still linked to the v1.35 file, so take the newest one from the <code>cncf/curriculum</code> repository.</p>

<h3>4. How far this course reaches: run the curriculum map</h3>
<p>Copy the files from the 📦 section into <code>chay/k8s-10-4-chung-chi/</code> and run from the root folder (Node 22.18 or newer, <code>npm install js-yaml@4</code>). The program reads <code>de-cuong.yaml</code>, where each item is marked <code>co</code> (taught here), <code>mot-phan</code> (partly) or <code>chua</code> (not yet). The marking is this lesson's own judgement, not a CNCF endorsement. The program prints Vietnamese.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/01-ban-do-de-cuong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — tỉ trọng theo đề cương CNCF v1.37
Giả định: các ý trong một miền nặng bằng nhau (đề cương không nói điều này)

== CKA ==
30%  khoá phủ 24.0  Troubleshooting
25%  khoá phủ 12.5  Cluster Architecture, Installation and Configuration
20%  khoá phủ 20.0  Services and Networking
15%  khoá phủ 13.5  Workloads and Scheduling
10%  khoá phủ 10.0  Storage
Tổng tỉ trọng: 100% · khoá này phủ khoảng 80/100
Phải tự học thêm:
  [mot-phan] clusters and nodes
  [mot-phan] cluster components
  [chua] prepare infrastructure
  [chua] kubeadm clusters
  [mot-phan] cluster lifecycle
  [chua] HA control plane
  [mot-phan] CNI, CSI, CRI
  [mot-phan] admission and scheduling (limits, affinity)

== CKAD ==
25%  khoá phủ 25.0  Application Environment, Configuration and Security
20%  khoá phủ 15.0  Application Design and Build
20%  khoá phủ 20.0  Application Deployment
20%  khoá phủ 20.0  Services and Networking
15%  khoá phủ 13.5  Application Observability and Maintenance
Tổng tỉ trọng: 100% · khoá này phủ khoảng 94/100
Phải tự học thêm:
  [mot-phan] container images
  [mot-phan] choose workload (Deployment, DaemonSet, CronJob)
  [mot-phan] API deprecations</div>
<p>Reading it: the road to CKAD is much shorter ("khoá phủ" means covered by the course, "Phải tự học thêm" means study on your own). For CKA the biggest hole is installing and upgrading clusters with kubeadm plus a highly available control plane, because this course uses kind (a ready-made cluster). "Covered" means a lesson teaches it, <em>not</em> that you can already do it fast. CRDs and operators are counted as covered based on the course outline; you will study them in <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">lesson 12.1</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2</a>, studied after the capstone. For building images see <a href="/courses/docker/learn?lessonSlug=dk-4-1-dockerfile-dau-tien">Docker 4.1</a>.</p>

<h3>5. Where you are in the cluster: which component each domain touches</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Every task passes here: your command is authorised (RBAC), admitted, then written to etcd (the state store).</span></div>
<div class="lz-layer"><span class="lz-k">controllers + scheduler</span><span class="lz-v">The Workloads domain: rollouts, self-healing, placing Pods on nodes.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet + runtime</span><span class="lz-v">Probes, logs, requests/limits; in CKA also "this node is broken, fix it".</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy + CoreDNS + CNI</span><span class="lz-v">The Services and Networking domain: calling by name, blocking with NetworkPolicy.</span></div>
</div>
<p>The difference between the two certificates shows here: CKAD mostly works <em>through</em> the API server; CKA makes you open the machines underneath. If the API server or kubelet still feels foreign, revisit <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">lesson 0.2</a>.</p>

<h3>6. The exam room: know it in advance so you lose no easy points</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Read</span><span class="lz-t">The box above each task</span><span class="lz-d">It says which machine to <code>ssh</code> (remote login) into.</span></div>
<div class="lz-step"><span class="lz-k">Connect</span><span class="lz-t">ssh from the <code>base</code> machine</span><span class="lz-d">The tools are on the target host, not on <code>base</code>. Nested ssh is not supported.</span></div>
<div class="lz-step"><span class="lz-k">Do and check</span><span class="lz-t">Look at the real result</span><span class="lz-d">Right name, right namespace, right state.</span></div>
<div class="lz-step"><span class="lz-k">Leave</span><span class="lz-t"><code>exit</code> back to <code>base</code></span><span class="lz-d">Only then start the next task. Never reboot <code>base</code>.</span></div>
</div>
<ul>
<li>Target hosts come with <code>kubectl</code> plus the <code>k</code> alias and Bash completion, <code>yq</code>, <code>curl</code>, <code>wget</code> and <code>man</code> pages; use <code>sudo -i</code> when you need privileges. If ssh is new to you, revise <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>.</li>
<li>Allowed documentation: <code>kubernetes.io/docs</code>, <code>kubernetes.io/blog</code>, <code>helm.sh/docs</code>, links in the task's "Quick Reference" box; CKA also allows <code>gateway-api.sigs.k8s.io</code>. You may use the docs search but not open results that lead outside.</li>
<li>Keys: use <code>Ctrl+Alt+W</code> instead of <code>Ctrl+W</code>; copy and paste in the terminal with <code>Ctrl+Shift+C</code> and <code>Ctrl+Shift+V</code>; the INSERT key is prohibited.</li>
<li>Your ID must be an unexpired, physical, government-issued original. The name on it must match <em>exactly</em> the verified name on your registration; Vietnamese names easily get family and given names swapped, so check early.</li>
<li>A private, tidy, well-lit room; one monitor; no virtual machine; the instructions advise against employer-issued computers (do not borrow your internship laptop).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — right work, wrong place.</strong> Correct YAML applied on the wrong machine or in the wrong namespace (a name compartment inside the cluster) means the result the task asks for does not exist. Avoid it: re-read the host and namespace for every task, write <code>namespace:</code> in the file or add <code>-n</code>, and verify with a read command.</p></div>

<h3>7. How to prepare: four stages, with time split by weakness</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Understand</div><div class="lz-nsub">Finish chapters 1–9 and do the labs on kind.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Redo without the lesson</div><div class="lz-nsub">Turn each curriculum item into a small timed task.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Break and fix</div><div class="lz-nsub">Break a selector, a probe, a kubelet; find it again through events and logs.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Timed mock</div><div class="lz-nsub">Use the two included simulator attempts when nearly ready; note where you were slow.</div></div></div>
</div>
<p>Hours are limited, so put them where a domain is both heavy and weak. Edit <code>tu-danh-gia.yaml</code> with your real scores (0 = unknown, 3 = fast without notes) and run it. The split rule (weight times remaining weakness) is this lesson's own; 40 and 60 hours are examples, not the time needed to pass.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/02-chia-gio.mjs CKAD 40</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt
CKAD: 40 giờ
 14.3 giờ  (tỉ trọng 25%, tự chấm 1/3)  Application Environment, Configuration and Security
  8.6 giờ  (tỉ trọng 15%, tự chấm 1/3)  Application Observability and Maintenance
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Application Design and Build
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Application Deployment
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Services and Networking</div>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/02-chia-gio.mjs CKA 60</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt
CKA: 60 giờ
 25.0 giờ  (tỉ trọng 25%, tự chấm 0/3)  Cluster Architecture, Installation and Configuration
 20.0 giờ  (tỉ trọng 30%, tự chấm 1/3)  Troubleshooting
  6.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Services and Networking
  5.0 giờ  (tỉ trọng 15%, tự chấm 2/3)  Workloads and Scheduling
  3.3 giờ  (tỉ trọng 10%, tự chấm 2/3)  Storage</div>

<h3>8. Two time-eating skills: generating YAML and matching versions</h3>
<p>Writing YAML from a blank page is slow and easy to mis-indent. <code>--dry-run=client -o yaml</code> tells kubectl to only <em>print</em> the object and create nothing. The program below calls the real kubectl on the authoring machine (no cluster needed) and also checks the version.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/04-sinh-yaml.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1
Đề thi dùng v1.37, kubectl máy này lệch 3 bản minor
=&gt; NGOÀI phạm vi ±1: nâng cấp trước khi ôn

$ kubectl create deployment web --image=nginx:1.27 --replicas=3 -n thi --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
  namespace: thi
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  strategy: {}
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}

$ kubectl create cronjob don-rac --image=busybox:1.36 "--schedule=0 2 * * *" --dry-run=client -o yaml -- echo don
apiVersion: batch/v1
kind: CronJob
metadata:
  name: don-rac
spec:
  jobTemplate:
    metadata:
      name: don-rac
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - command:
            - echo
            - don
            image: busybox:1.36
            name: don-rac
            resources: {}
          restartPolicy: OnFailure
  schedule: 0 2 * * *
status: {}

Đọc lại bằng js-yaml: CronJob/don-rac
Gõ một dòng 109 ký tự, nhận 22 dòng YAML đúng thụt lề</div>
<p>Two lessons. First: generate the skeleton by command, then edit only what is needed (add probes, requests). Second: the authoring machine has kubectl 1.34.1, three versions away from the v1.37 exam, while kubectl is only supported within one minor version (the middle number, such as 37 in 1.37) of the API server. 1.34 is also no longer among the three maintained releases (1.37, 1.36, 1.35). Build your practice cluster on the exam's version.</p>

<h4>From YAML on screen to a finished task</h4>
<p>Printing to the screen changes nothing in the cluster. A grader can only see what is in the cluster, so you save the YAML to a file, edit it, then apply that file.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Generate into a file</span><span class="lz-d">The <code>&gt;</code> sign writes the printed text into <code>web.yaml</code>, overwriting a file of that name.</span></div>
<div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Edit the file</span><span class="lz-d">Open it in an editor and add what the task asks for.</span></div>
<div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Apply it</span><span class="lz-d"><code>kubectl apply -f web.yaml</code> is what actually creates the object.</span></div>
<div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check</span><span class="lz-d">Read the status and call the Service.</span></div>
</div>
<p>The sequence below <strong>needs a cluster</strong> (use the practice cluster from section 10), so only the commands are shown, with no output.</p>
<pre><code class="language-bash">kubectl create namespace thi
kubectl config set-context --current --namespace=thi
kubectl create deployment web --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml &gt; web.yaml
<span class="tok-comment"># open web.yaml, add readinessProbe and requests (YAML snippet below), save</span>
kubectl apply -f web.yaml
kubectl rollout status deployment/web
kubectl expose deployment web --port=80 --target-port=80
kubectl run thu --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://web
<span class="tok-comment"># kubectl run can also generate the skeleton of a single Pod</span>
kubectl run tam --image=nginx:1.27 --dry-run=client -o yaml &gt; pod.yaml
<span class="tok-comment"># task done: put the default namespace back, then clean up</span>
kubectl config set-context --current --namespace=default
kubectl delete namespace thi</code></pre>
<p>The addition to <code>web.yaml</code> goes inside the container entry, aligned with <code>image</code> and <code>name</code>. <em>Replace</em> the existing <code>resources: {}</code> line; do not leave two <code>resources</code> keys:</p>
<pre><code class="language-yaml">      containers:
      - image: nginx:1.27
        name: nginx
        readinessProbe:
          httpGet:
            path: /
            port: 80
        resources:
          requests:
            cpu: 100m
            memory: 128Mi</code></pre>
<ul>
<li><code>kubectl run</code> creates <strong>one bare Pod</strong>, not a Deployment. If the task asks for a Deployment, use <code>kubectl create deployment</code>.</li>
<li><code>kubectl expose</code> creates a Service that selects Pods by the Deployment's labels. <code>--port</code> is the Service port, <code>--target-port</code> the container port.</li>
<li><code>set-context --current --namespace=thi</code> saves typing <code>-n thi</code>, but it <em>stays</em> until you change it. Switch back after every task, or the next one may land in the wrong namespace. If your previous namespace was not <code>default</code>, restore that one (check first with <code>kubectl config view --minify</code>).</li>
</ul>

<h3>9. Grade by outcome, then practise the 120-minute pace</h3>
<p>The exam is scored automatically. This lesson does not know what that grader checks, so this is a <em>home-made</em> grader to build the habit "check the result, do not trust the feeling". <code>de-bai.yaml</code> holds three tasks written for this lesson; <code>bai-lam-nhap.yaml</code> is a solution that looks fine.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation
Chấm bai-lam-nhap.yaml: Deployment/web, Service/web
ĐÚNG  Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27
SAI   Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi
        spec.template.spec.containers.0.readinessProbe.httpGet.port: cần 80, đang 8080
        spec.template.spec.containers.0.resources.requests.memory: cần 128Mi, đang (không có)
SAI   Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó
        metadata.namespace: cần thi, đang (không có)
Kết quả: 1/3 câu đạt</div>
<p>Three errors, none of them a syntax error: wrong probe port, missing memory request, forgotten Service namespace ("SAI" = wrong, "cần" = expected, "đang" = found). The API server would usually accept all three. Copy the draft to <code>bai-lam-sua.yaml</code>, fix the three errors yourself, then grade again. The fixed file on the authoring machine gives:</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs bai-lam-sua.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation
Chấm bai-lam-sua.yaml: Deployment/web, Service/web
ĐÚNG  Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27
ĐÚNG  Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi
ĐÚNG  Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó
Kết quả: 3/3 câu đạt</div>
<p>Now pace: 120 minutes over 15–20 tasks is 6–8 minutes each if split evenly, but tasks are not equally long. The simulation compares two orders over 17 hypothetical tasks. The pages read say nothing about partial credit or moving between tasks, so those are assumptions; check them in the simulator.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/03-nhip-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — thời lượng 120 phút theo trang Linux Foundation
Giả định: làm dở thì 0 điểm câu đó; được nhảy qua lại giữa các câu; đỗ từ 66%
Hệ số 1: 17 câu, cần tổng cộng 132 phút
  Làm tuần tự từ câu 1     xong 14 câu,  85 điểm → ĐỖ
  Hoãn câu dài             xong 16 câu,  94 điểm → ĐỖ
Hệ số 1.6: 17 câu, cần tổng cộng 212 phút
  Làm tuần tự từ câu 1     xong  8 câu,  49 điểm → TRƯỢT
  Hoãn câu dài             xong 13 câu,  74 điểm → ĐỖ</div>
<p>The fast candidate passes either way. For the one who is 60% slower, the order decides pass ("ĐỖ") or fail ("TRƯỢT") in this simulation: a long task early on eats the time of several short ones behind it.</p>

<h3>10. Practise on your kind cluster</h3>
<p>The kind cluster <code>labflow</code> built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a> already exists and may run a different Kubernetes version from the exam. Do not delete it (your project lives there): create <strong>a separate practice cluster</strong> called <code>luyen</code>. Every drill command in this section targets that cluster.</p>
<ol>
<li>Open <a href="https://github.com/kubernetes-sigs/kind/releases">kind's release page</a>, update kind, then copy the whole <code>kindest/node:v1.37.x@sha256:…</code> image line listed for the kind release you use. When read on 9 Dec 2026, kind v0.33.0 shipped a v1.37.0 image.</li>
<li>Upgrade kubectl to match (1.37, or at most one minor version away).</li>
<li>Create the cluster with <code>kind-luyen.yaml</code> (in 📦). Do not reuse the <code>labflow</code> config file: it holds ports 8080, 8443 and 18080 on your machine, and a second cluster cannot bind the same ports.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># replace the part in angle brackets with the image line from kind's release page</span>
kind create cluster --name luyen --config chay/k8s-10-4-chung-chi/kind-luyen.yaml --image &lt;node-image&gt;
kubectl config use-context kind-luyen
kubectl version
kubectl get nodes</code></pre>
<p>Two clusters running together use more RAM. When finished, delete only the practice one with <code>kind delete cluster --name luyen</code> (mind the name). A CKAD-style drill (you need the <code>bai-lam-sua.yaml</code> you fixed in section 9):</p>
<pre><code class="language-bash">kubectl config use-context kind-luyen
kubectl version
kubectl create namespace thi
kubectl apply -f chay/k8s-10-4-chung-chi/bai-lam-sua.yaml
kubectl -n thi rollout status deployment/web
kubectl -n thi get endpointslices -l kubernetes.io/service-name=web
kubectl -n thi run thu --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://web
kubectl explain deployment.spec.strategy.rollingUpdate
kubectl -n thi set image deployment/web nginx=nginx:1.27-khong-co
kubectl -n thi rollout status deployment/web --timeout=30s
kubectl -n thi rollout undo deployment/web
kubectl delete namespace thi</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on cluster <code>luyen</code> you should see:</strong> the Deployment finishes rolling out; the EndpointSlice holds the addresses of three Pods; <code>wget</code> prints the nginx welcome page; <code>explain</code> describes <code>maxSurge</code> and <code>maxUnavailable</code>; after switching to a non-existent tag the rollout times out, the new Pod shows <code>ErrImagePull</code> or <code>ImagePullBackOff</code> while old Pods keep running; after <code>undo</code> everything recovers. <strong>Done when:</strong> you can redo the whole sequence without the lesson and explain why the old Pods were not deleted.</p></div>
<h4>Answer to compare with: why the old Pods stayed (answer first, then read)</h4>
<p><code>bai-lam-sua.yaml</code> sets no <code>strategy</code>, so the Deployment uses RollingUpdate with the defaults <code>maxSurge: 25%</code> and <code>maxUnavailable: 25%</code>. With 3 replicas, 25% is 0.75 of a Pod:</p>
<table><thead><tr><th>Setting</th><th>Rounding</th><th>Meaning</th></tr></thead><tbody>
<tr><td><code>maxUnavailable</code></td><td>0.75 rounds <strong>down</strong> to 0</td><td>All 3 Pods must stay available</td></tr>
<tr><td><code>maxSurge</code></td><td>0.75 rounds <strong>up</strong> to 1</td><td>1 extra Pod allowed, 4 at most</td></tr>
</tbody></table>
<p>So Kubernetes creates exactly 1 new Pod. That Pod cannot pull its image, so it never becomes Ready, and therefore no old Pod is removed. You see 3 old Pods running beside 1 failing new one.</p>
<p>A CKA-style drill: break a node and repair it, and empty a node for maintenance (<em>drain</em>). Do this only on a practice cluster, because <code>drain</code> with the flag below deletes <code>emptyDir</code> data (a Pod's temporary disk). If a PDB (disruption budget, lesson 6.4) does not allow an eviction, <code>drain</code> keeps retrying and waits.</p>
<div class="callout warn"><p>If your practice cluster has been through many lessons you may meet two more things. One: if a <strong>bare Pod</strong> (managed by no controller) runs on the node, <code>drain</code> refuses unless you add <code>--force</code>, and that Pod is then <strong>gone for good</strong> because nothing recreates it. Two: a Pod using a <strong>local PV</strong> (storage on this node's own disk, for example Postgres) cannot move to another node, so it stays <code>Pending</code> until you <code>uncordon</code>.</p></div>
<pre><code class="language-bash">kubectl config use-context kind-luyen
docker exec luyen-worker systemctl stop kubelet
kubectl get nodes -w
kubectl describe node luyen-worker
docker exec luyen-worker systemctl status kubelet --no-pager
docker exec luyen-worker journalctl -u kubelet --no-pager -n 50
docker exec luyen-worker systemctl start kubelet
docker exec luyen-control-plane ls /etc/kubernetes/manifests
docker exec luyen-control-plane crictl ps
kubectl drain luyen-worker2 --ignore-daemonsets --delete-emptydir-data
kubectl uncordon luyen-worker2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on cluster <code>luyen</code> you should see:</strong> after a while node <code>luyen-worker</code> turns <code>NotReady</code> (press Ctrl+C to stop watching); <code>describe node</code> shows the kubelet's Conditions (such as <code>Ready</code>) turned <code>Unknown</code> with the message "Kubelet stopped posting node status"; the kubelet status is stopped; <code>journalctl</code> prints the last 50 kubelet log lines, where you look for the service being stopped; once started again the node returns to <code>Ready</code>. The manifests folder holds the files of the control plane's static Pods such as API server, scheduler, controller manager and etcd. During drain the node is marked as not accepting new Pods; <code>uncordon</code> reopens it. <strong>Done when:</strong> you can point to the evidence that the fault was in the kubelet and not in the application.</p></div>
<p>kind does not let you practise the whole job of installing and upgrading with kubeadm from blank machines. Do that part of CKA on a few Linux virtual machines, following the kubeadm section of the official documentation.</p>

<h3>11. The attacker's angle: leaked questions and fake certificates</h3>
<p>Someone will offer to sell you a <em>braindump</em> (real questions recalled and resold). The Linux Foundation's certification agreement treats spreading exam content or using such material as misconduct: scores can be cancelled, you can be banned and certificates you already hold withdrawn. You also pay for a file you cannot verify, and pass without being able to do the job. Defence: practise only with your own tasks, the curriculum and the official simulator; after the exam do not post question content, even to help friends.</p>
<p>From the other side, a screenshot of a certificate can be edited. The Linux Foundation has a verification tool that looks up a last name plus certificate ID. When you hire someone or screen project teammates, check there instead of trusting an image.</p>
<p>A certificate also does not excuse you from reading release notes. Reddit was down for hours on 14/03/2023 after upgrading a cluster from 1.23 to 1.24, because network configuration selected nodes by a label that no longer existed in the new version (the write-up is listed in the k8s.af collection). Lesson: before upgrading, find what the new version removes, and have a rehearsed way back.</p>

<h3>How companies do it</h3>
<ul>
<li>Ask your team lead before buying on your own: is there a training budget, does a client project require a certificate? Do not guess on the company's behalf.</li>
<li>Practised skills must fit the workplace: manifests live in Git and are reviewed, production goes through CI or GitOps. Exam-speed commands are for practice clusters and debugging, not for hand-editing production.</li>
<li>In the exam you have broad rights. At work developers often only read production; asking for more needs a reason.</li>
<li>Note the certificate's expiry date, and refresh knowledge along the cluster upgrade schedule, since each minor version is patched for about a year.</li>
<li>Turn "break and fix" drills into a team runbook (incident handbook): symptom, checking command, fix, when to call someone else.</li>
</ul>

<h3>What interviewers ask</h3>
<p><strong>Intern/fresher — "Do you have a Kubernetes certificate?"</strong> Sample answer: "Not yet. I put an API and a database on a kind cluster, did rolling updates and debugged CrashLoopBackOff (a container dying repeatedly and being restarted with growing delays). Let me describe one fault." Say this only if you really did it. <em>Follow-up:</em> "Why did that Pod die, and how did you know?" <em>Common mistake:</em> saying "I am preparing for CKA" without one thing you have done.</p>
<p><strong>Fresher — "How do CKAD and CKA differ?"</strong> Sample answer: CKAD leans to deploying and configuring applications; CKA adds installation and cluster lifecycle and is heavy on troubleshooting (30%). <em>Follow-up:</em> "Why would you pick that one?" Tie it to the job you want. <em>Common mistake:</em> calling CKA an advanced level that requires CKAD first; CKA has no prerequisite.</p>
<p><strong>1–2 years — "You are certified; tell me about an incident you solved."</strong> Sample frame: symptom, evidence examined (events, logs, exit code), cause, fix, how you prevented a repeat. <em>Follow-up:</em> "Why not restart straight away?" Evidence may be lost and the fault returns. <em>Common mistake:</em> presenting a practice task as a real incident.</p>
<p><strong>3+ years — "Should the whole team be required to take CKA?"</strong> Sample answer: it depends on the role. It fits cluster owners; developers may only need CKAD level or internal training on the team's runbooks. <em>Follow-up:</em> "How would you measure the effect?" See whether the team now handles work it used to wait on others for. <em>Common mistake:</em> treating the certificate count as proof the system is safe.</p>

<h3>📦 Lesson files</h3>
<p>Put them all in <code>chay/k8s-10-4-chung-chi/</code>.</p>
<p><code>de-cuong.yaml</code></p>
<pre><code class="language-yaml"># Curriculum v1.37 (read 9 Dec 2026, github.com/cncf/curriculum). trang_thai is this course's own judgement.
CKA:
  - mien: Troubleshooting
    ti_trong: 30
    y:
      - { ten: "clusters and nodes", bai: "9.4", trang_thai: mot-phan }
      - { ten: "cluster components", bai: "0.2", trang_thai: mot-phan }
      - { ten: "resource usage", bai: "9.2", trang_thai: co }
      - { ten: "container output streams", bai: "9.2", trang_thai: co }
      - { ten: "services and networking", bai: "3.2, 9.1", trang_thai: co }
  - mien: Cluster Architecture, Installation and Configuration
    ti_trong: 25
    y:
      - { ten: "RBAC", bai: "8.1", trang_thai: co }
      - { ten: "prepare infrastructure", bai: "-", trang_thai: chua }
      - { ten: "kubeadm clusters", bai: "-", trang_thai: chua }
      - { ten: "cluster lifecycle", bai: "10.1", trang_thai: mot-phan }
      - { ten: "HA control plane", bai: "-", trang_thai: chua }
      - { ten: "Helm and Kustomize", bai: "7.1, 4.4", trang_thai: co }
      - { ten: "CNI, CSI, CRI", bai: "0.2", trang_thai: mot-phan }
      - { ten: "CRDs and operators", bai: "12.1, 12.2", trang_thai: co }
  - mien: Services and Networking
    ti_trong: 20
    y:
      - { ten: "Pod connectivity", bai: "3.1", trang_thai: co }
      - { ten: "Network Policies", bai: "8.2", trang_thai: co }
      - { ten: "Service types and endpoints", bai: "3.1", trang_thai: co }
      - { ten: "Gateway API", bai: "3.4", trang_thai: co }
      - { ten: "Ingress", bai: "3.3", trang_thai: co }
      - { ten: "CoreDNS", bai: "3.2", trang_thai: co }
  - mien: Workloads and Scheduling
    ti_trong: 15
    y:
      - { ten: "rolling update and rollback", bai: "2.2", trang_thai: co }
      - { ten: "ConfigMaps and Secrets", bai: "4.1, 4.2", trang_thai: co }
      - { ten: "workload autoscaling", bai: "6.3", trang_thai: co }
      - { ten: "self-healing primitives", bai: "2.1, 6.1", trang_thai: co }
      - { ten: "admission and scheduling (limits, affinity)", bai: "6.2", trang_thai: mot-phan }
  - mien: Storage
    ti_trong: 10
    y:
      - { ten: "StorageClass, dynamic provisioning", bai: "5.1", trang_thai: co }
      - { ten: "volume types, access modes, reclaim", bai: "5.1", trang_thai: co }
      - { ten: "PV and PVC", bai: "5.1", trang_thai: co }
CKAD:
  - mien: Application Environment, Configuration and Security
    ti_trong: 25
    y:
      - { ten: "CRDs and operators", bai: "12.1, 12.2", trang_thai: co }
      - { ten: "authentication, authorization, admission", bai: "8.1, 8.4", trang_thai: co }
      - { ten: "requests, limits, quotas", bai: "6.2, 7.4", trang_thai: co }
      - { ten: "resource requirements", bai: "6.2", trang_thai: co }
      - { ten: "ConfigMaps", bai: "4.1", trang_thai: co }
      - { ten: "Secrets", bai: "4.2", trang_thai: co }
      - { ten: "ServiceAccounts", bai: "8.1", trang_thai: co }
      - { ten: "SecurityContext, capabilities", bai: "8.3", trang_thai: co }
  - mien: Application Design and Build
    ti_trong: 20
    y:
      - { ten: "container images", bai: "khoá Docker", trang_thai: mot-phan }
      - { ten: "choose workload (Deployment, DaemonSet, CronJob)", bai: "2.1, 2.4", trang_thai: mot-phan }
      - { ten: "multi-container patterns (sidecar, init)", bai: "1.1", trang_thai: co }
      - { ten: "persistent and ephemeral volumes", bai: "5.1", trang_thai: co }
  - mien: Application Deployment
    ti_trong: 20
    y:
      - { ten: "blue/green, canary", bai: "2.3", trang_thai: co }
      - { ten: "Deployments and rolling updates", bai: "2.2", trang_thai: co }
      - { ten: "Helm existing packages", bai: "7.1", trang_thai: co }
      - { ten: "Kustomize", bai: "4.4", trang_thai: co }
  - mien: Services and Networking
    ti_trong: 20
    y:
      - { ten: "NetworkPolicies (basic)", bai: "8.2", trang_thai: co }
      - { ten: "access via Services, troubleshoot", bai: "3.1", trang_thai: co }
      - { ten: "Ingress rules", bai: "3.3", trang_thai: co }
  - mien: Application Observability and Maintenance
    ti_trong: 15
    y:
      - { ten: "API deprecations", bai: "1.3", trang_thai: mot-phan }
      - { ten: "probes and health checks", bai: "6.1", trang_thai: co }
      - { ten: "CLI monitoring tools", bai: "1.2, 9.2", trang_thai: co }
      - { ten: "container logs", bai: "9.2", trang_thai: co }
      - { ten: "debugging", bai: "9.1, 9.3", trang_thai: co }</code></pre>
<p><code>01-ban-do-de-cuong.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const plan = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'de-cuong.yaml'), 'utf8'));
const point = { co: 1, 'mot-phan': 0.5, chua: 0 };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — tỉ trọng theo đề cương CNCF v1.37');
console.log('Giả định: các ý trong một miền nặng bằng nhau (đề cương không nói điều này)');
for (const [exam, domains] of Object.entries(plan)) {
  let total = 0;
  console.log(&#96;&#92;n== &#36;{exam} ==&#96;);
  for (const d of domains) {
    const share = d.y.reduce((s, y) =&gt; s + point[y.trang_thai], 0) / d.y.length;
    total += d.ti_trong * share;
    console.log(&#96;&#36;{String(d.ti_trong).padStart(2)}%  khoá phủ &#36;{(d.ti_trong * share).toFixed(1).padStart(4)}  &#36;{d.mien}&#96;);
  }
  console.log(&#96;Tổng tỉ trọng: &#36;{domains.reduce((s, d) =&gt; s + d.ti_trong, 0)}% · khoá này phủ khoảng &#36;{total.toFixed(0)}/100&#96;);
  const gaps = domains.flatMap((d) =&gt; d.y.filter((y) =&gt; y.trang_thai !== 'co'));
  console.log('Phải tự học thêm:');
  for (const g of gaps) console.log(&#96;  [&#36;{g.trang_thai}] &#36;{g.ten}&#96;);
}</code></pre>
<p><code>tu-danh-gia.yaml</code></p>
<pre><code class="language-yaml"># 0 = unknown · 1 = can read it · 2 = can do it with docs open · 3 = fast, without the lesson
# The numbers below are EXAMPLES, replace them with yours.
CKA:
  Troubleshooting: 1
  Cluster Architecture, Installation and Configuration: 0
  Services and Networking: 2
  Workloads and Scheduling: 2
  Storage: 2
CKAD:
  Application Environment, Configuration and Security: 1
  Application Design and Build: 2
  Application Deployment: 2
  Services and Networking: 2
  Application Observability and Maintenance: 1</code></pre>
<p><code>02-chia-gio.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const exam = process.argv[2] ?? 'CKAD';
const hours = Number(process.argv[3] ?? 40);
const plan = read('de-cuong.yaml')[exam];
const self = read('tu-danh-gia.yaml')[exam];

// This lesson's OWN rule: priority = weight × remaining weakness; a domain at 3 keeps 10% so it is not forgotten
const rows = plan.map((d) =&gt; ({
  name: d.mien,
  weight: d.ti_trong,
  score: self[d.mien] ?? 0,
  need: d.ti_trong * Math.max((3 - (self[d.mien] ?? 0)) / 3, 0.1),
}));
const sum = rows.reduce((s, r) =&gt; s + r.need, 0);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt');
console.log(&#96;&#36;{exam}: &#36;{hours} giờ&#96;);
for (const r of rows.sort((a, b) =&gt; b.need - a.need))
  console.log(&#96;&#36;{((hours * r.need) / sum).toFixed(1).padStart(5)} giờ  (tỉ trọng &#36;{r.weight}%, tự chấm &#36;{r.score}/3)  &#36;{r.name}&#96;);</code></pre>
<p><code>de-thu.yaml</code></p>
<pre><code class="language-yaml"># 17 HYPOTHETICAL tasks (not a real exam). phut = minutes YOU need; diem = assumed points, 100 in total.
- { phut: 4, diem: 5 }
- { phut: 6, diem: 6 }
- { phut: 18, diem: 7 }
- { phut: 5, diem: 6 }
- { phut: 7, diem: 7 }
- { phut: 3, diem: 4 }
- { phut: 20, diem: 8 }
- { phut: 6, diem: 6 }
- { phut: 8, diem: 7 }
- { phut: 4, diem: 5 }
- { phut: 16, diem: 6 }
- { phut: 5, diem: 6 }
- { phut: 7, diem: 7 }
- { phut: 6, diem: 5 }
- { phut: 9, diem: 6 }
- { phut: 3, diem: 4 }
- { phut: 5, diem: 5 }</code></pre>
<p><code>03-nhip-thi.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const tasks = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'de-thu.yaml'), 'utf8'));
const LIMIT = 120;
const skipAbove = Number(process.argv[2] ?? 10); // a "long task" takes more than this (at factor 1)

function run(order, extra) {
  let used = extra, points = 0, done = 0;
  for (const t of order) {
    if (used + t.phut &gt; LIMIT) { used = LIMIT; break; } // time runs out mid-task
    used += t.phut;
    points += t.diem;
    done += 1;
  }
  return { used, points, done };
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — thời lượng 120 phút theo trang Linux Foundation');
console.log('Giả định: làm dở thì 0 điểm câu đó; được nhảy qua lại giữa các câu; đỗ từ 66%');
const show = (name, r) =&gt;
  console.log(&#96;  &#36;{name.padEnd(24)} xong &#36;{String(r.done).padStart(2)} câu, &#36;{String(r.points).padStart(3)} điểm → &#36;{r.points &gt;= 66 ? 'ĐỖ' : 'TRƯỢT'}&#96;);
// factor 1 = the minutes in de-thu.yaml; 1.6 = you type and search 60% slower
for (const factor of [1, 1.6]) {
  const mine = tasks.map((t) =&gt; ({ ...t, phut: Math.round(t.phut * factor) }));
  console.log(&#96;Hệ số &#36;{factor}: &#36;{mine.length} câu, cần tổng cộng &#36;{mine.reduce((s, t) =&gt; s + t.phut, 0)} phút&#96;);
  show('Làm tuần tự từ câu 1', run(mine, 0));
  const quick = mine.filter((t) =&gt; t.phut &lt;= skipAbove * factor);
  const slow = mine.filter((t) =&gt; t.phut &gt; skipAbove * factor);
  show('Hoãn câu dài', run([...quick, ...slow], slow.length)); // each deferred task costs 1 minute of reading
}</code></pre>
<p><code>04-sinh-yaml.mjs</code></p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });
const show = (...args) =&gt; {
  console.log(&#96;$ kubectl &#36;{args.map((a) =&gt; (a.includes(' ') ? &#96;"&#36;{a}"&#96; : a)).join(' ')}&#96;);
  console.log(kubectl(...args).trimEnd());
};

show('version', '--client');
const minor = Number(kubectl('version', '--client').match(/Client Version: v1&#92;.(&#92;d+)/)[1]);
const EXAM_MINOR = 37;
console.log(&#96;Đề thi dùng v1.&#36;{EXAM_MINOR}, kubectl máy này lệch &#36;{EXAM_MINOR - minor} bản minor&#96;);
console.log(Math.abs(EXAM_MINOR - minor) &lt;= 1 ? '=&gt; trong phạm vi ±1' : '=&gt; NGOÀI phạm vi ±1: nâng cấp trước khi ôn');
console.log('');
show('create', 'deployment', 'web', '--image=nginx:1.27', '--replicas=3', '-n', 'thi', '--dry-run=client', '-o', 'yaml');
console.log('');
const cron = ['create', 'cronjob', 'don-rac', '--image=busybox:1.36', '--schedule=0 2 * * *', '--dry-run=client', '-o', 'yaml', '--', 'echo', 'don'];
show(...cron);
const typed = &#96;kubectl &#36;{cron.join(' ')}&#96;.length;
const doc = yaml.load(kubectl(...cron));
console.log(&#96;&#92;nĐọc lại bằng js-yaml: &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);
console.log(&#96;Gõ một dòng &#36;{typed} ký tự, nhận &#36;{kubectl(...cron).trimEnd().split('&#92;n').length} dòng YAML đúng thụt lề&#96;);</code></pre>
<p><code>de-bai.yaml</code></p>
<pre><code class="language-yaml"># Practice tasks WRITTEN FOR THIS LESSON (not real exam content). Each "kiem" line is a condition the result must meet.
- cau: "Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27"
  kind: Deployment
  name: web
  kiem:
    metadata.namespace: thi
    spec.replicas: 3
    spec.template.spec.containers.0.image: nginx:1.27
- cau: "Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi"
  kind: Deployment
  name: web
  kiem:
    spec.template.spec.containers.0.readinessProbe.httpGet.path: /
    spec.template.spec.containers.0.readinessProbe.httpGet.port: 80
    spec.template.spec.containers.0.resources.requests.cpu: 100m
    spec.template.spec.containers.0.resources.requests.memory: 128Mi
- cau: "Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó"
  kind: Service
  name: web
  kiem:
    metadata.namespace: thi
    spec.selector.app: web
    spec.ports.0.port: 80
    spec.ports.0.targetPort: 80</code></pre>
<p><code>bai-lam-nhap.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: thi
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: nginx
          image: nginx:1.27
          readinessProbe:
            httpGet: { path: /, port: 8080 }
          resources:
            requests: { cpu: 100m }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p><code>05-cham-ket-qua.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = (f) =&gt; fs.readFileSync(path.join(import.meta.dirname, f), 'utf8');
const answerName = process.argv[2] ?? 'bai-lam-nhap.yaml';
const docs = yaml.loadAll(file(answerName)).filter(Boolean);
const tasks = yaml.load(file('de-bai.yaml'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation');
console.log(&#96;Chấm &#36;{answerName}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
let passed = 0;
for (const t of tasks) {
  const doc = docs.find((d) =&gt; d.kind === t.kind &amp;&amp; d.metadata.name === t.name);
  const wrong = Object.entries(t.kiem)
    .map(([key, want]) =&gt; [key, want, key.split('.').reduce((o, k) =&gt; o?.[k], doc)])
    .filter(([, want, got]) =&gt; got !== want);
  if (!wrong.length) passed += 1;
  console.log(&#96;&#36;{wrong.length ? 'SAI ' : 'ĐÚNG'}  &#36;{t.cau}&#96;);
  for (const [key, want, got] of wrong) console.log(&#96;        &#36;{key}: cần &#36;{want}, đang &#36;{got ?? '(không có)'}&#96;);
}
console.log(&#96;Kết quả: &#36;{passed}/&#36;{tasks.length} câu đạt&#96;);</code></pre>

<p><code>kind-luyen.yaml</code></p>
<pre><code class="language-yaml"># A SEPARATE exam-practice cluster: no host ports, so it runs beside labflow without port clashes.
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker</code></pre>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>01-ban-do-de-cuong.mjs</code>. Pick the certificate you care about and copy out the items you must study on your own.</li>
<li>Set the scores in <code>tu-danh-gia.yaml</code> to match you, then run <code>02-chia-gio.mjs</code> with the hours you really have.</li>
<li>Copy <code>bai-lam-nhap.yaml</code> to <code>bai-lam-sua.yaml</code>, start a timer and fix it; after each fix run <code>node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs bai-lam-sua.yaml</code>.</li>
<li>Read a few job posts for your target role, note which mention Kubernetes and which mention certificates. Answer the four questions of section 2 in your own words.</li>
</ol>
<p><strong>Done when:</strong> the grader prints "Kết quả: 3/3 câu đạt" (3 of 3 tasks passed), and you have 4–6 sentences stating whether you will take the exam, why, and when you will revisit the decision.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Performance-based exam</span><span class="v">Graded on what you do, not on chosen answers.</span></div>
<div class="kv"><span class="k">Curriculum</span><span class="v">The list of domains and their weights.</span></div>
<div class="kv"><span class="k">Proctored</span><span class="v">A supervisor watches through camera and screen.</span></div>
<div class="kv"><span class="k">Dry run</span><span class="v">A command prints the object without creating it on the cluster.</span></div>
<div class="kv"><span class="k">Drain</span><span class="v">Move workloads off a node to maintain it.</span></div>
<div class="kv"><span class="k">Braindump</span><span class="v">Recalled and redistributed real questions; forbidden.</span></div>
<div class="kv"><span class="k">Version skew</span><span class="v">The allowed version gap between components.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>CKAD and CKA are 2-hour hands-on command-line exams, passed at 66%, valid for 2 years.</li>
<li>Decide by your target job, who pays and your practice hours, not by fashion.</li>
<li>CKAD leans to applications; CKA is heavy on troubleshooting (30%) and cluster setup (25%).</li>
<li>This course covers most of CKAD; for CKA you must add kubeadm and a highly available control plane yourself.</li>
<li>Prepare with your hands: generate YAML by command, verify results, practise deferring long tasks.</li>
<li>Never buy leaked questions; a certificate does not replace incident experience.</li>
</ul>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation CKA page</span><span class="lc-sub">Price, curriculum, current Kubernetes version. Check again before buying.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" target="_blank" rel="noopener">
  <span class="lc-ico">🧑‍💻</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation CKAD page</span><span class="lc-sub">The five domains and registration terms.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation CKS page</span><span class="lc-sub">Prerequisite: you must have passed CKA.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/kind/releases" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">kind releases</span><span class="lc-sub">Node images per Kubernetes version, for building the practice cluster.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Official CNCF curriculum</span><span class="lc-sub">One PDF per version; use it as your list of drills.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Important instructions for CKA and CKAD</span><span class="lc-sub">Exam environment, per-task ssh, shortcuts.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">CKA, CKAD, CKS FAQ</span><span class="lc-sub">Passing score, ID, results, validity.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Resources allowed during the exam</span><span class="lc-sub">Practise searching exactly these sites.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/lf-cert-agreement/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Certification and confidentiality agreement</span><span class="lc-sub">What counts as misconduct and what follows.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/verify/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Certificate verification</span><span class="lc-sub">Look up by last name and certificate ID.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Kubernetes failure stories</span><span class="lc-sub">Real incidents show what the exam does not teach.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.4 · Chứng chỉ CKAD và CKA</span>
<h2>Chứng chỉ Kubernetes đáng thi khi nó phục vụ công việc bạn nhắm tới, và chỉ luyện bằng tay mới đỗ được</h2>
<p class="lead">Bài này trả lời ba câu: CKAD (người viết ứng dụng) và CKA (người quản trị cụm) thi những gì, bạn có nên bỏ tiền thi lúc này không, và nếu thi thì ôn thế nào. Học xong, bạn có một bản đồ đề cương so với khoá này, một lịch chia giờ ôn của riêng mình và một cách tự chấm bài luyện.</p>
<p>Mọi con số về kỳ thi trong bài (giá, thời lượng, điểm đỗ, tỉ trọng) được đọc từ trang của Linux Foundation (tổ chức ra đề) và CNCF (quỹ giữ dự án Kubernetes) <strong>ngày 09/12/2026</strong>. Chúng thay đổi theo thời gian, nên hãy mở lại các link cuối bài trước khi trả tiền.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — Từ Compose tới Kubernetes</a>: Kubernetes không phải bước bắt buộc sau Compose; một máy mà Compose lo được thì chưa cần cụm. Bài này không bàn lại chuyện có nên <em>dùng</em> Kubernetes, chỉ bàn có nên <em>thi chứng chỉ</em> về nó.</p></div>

<h3>1. Chứng chỉ này là gì: thi lái xe, không phải thi lý thuyết</h3>
<p>Hãy nghĩ tới bằng lái. Phần lý thuyết bạn chọn đáp án. Phần sa hình bạn ngồi vào xe và giám khảo chỉ nhìn xe đi đúng hay không. CKA và CKAD thuộc loại thứ hai: thi <em>performance-based</em> (làm việc thật), bạn gõ lệnh trên dòng lệnh để giải từng việc trên cụm, có người giám sát trực tuyến qua camera. Không có câu trắc nghiệm.</p>
<div class="kv-grid">
<div class="kv"><span class="k">CKAD (Certified Kubernetes Application Developer)</span><span class="v">Cho người <em>đưa ứng dụng lên</em> cụm: Deployment, cấu hình, probe, Service. Giống người thuê mặt bằng biết mở quán.</span></div>
<div class="kv"><span class="k">CKA (Certified Kubernetes Administrator)</span><span class="v">Cho người <em>giữ cho cụm sống</em>: cài đặt, nâng cấp, phân quyền, gỡ lỗi node. Giống ban quản lý cả toà nhà.</span></div>
<div class="kv"><span class="k">KCNA (Kubernetes and Cloud Native Associate)</span><span class="v">Bậc nhập môn, thi <em>trắc nghiệm</em> 90 phút, kiểm khái niệm.</span></div>
<div class="kv"><span class="k">CKS (Certified Kubernetes Security Specialist)</span><span class="v">Chuyên về bảo mật. <strong>Phải từng đỗ CKA mới được thi CKS</strong>; <a href="/courses/cloud-container-security/learn?lessonSlug=ccs-12-1-cks">sẽ học kỹ ở khoá bảo mật cloud và container</a> (đang soạn).</span></div>
</div>
<table><thead><tr><th>Mục (đọc 09/12/2026)</th><th>CKAD và CKA</th></tr></thead><tbody>
<tr><td>Thời lượng</td><td>2 giờ</td></tr>
<tr><td>Số việc phải làm</td><td>15–20</td></tr>
<tr><td>Điểm đỗ</td><td>66% trở lên</td></tr>
<tr><td>Phiên bản Kubernetes của đề</td><td>v1.37 (đề đổi theo bản mới sau khoảng 4–8 tuần)</td></tr>
<tr><td>Giá chỉ riêng lượt thi</td><td>445 USD mỗi chứng chỉ</td></tr>
<tr><td>Thi lại</td><td>Một lần thi lại (tổng hai lượt)</td></tr>
<tr><td>Hạn đặt lịch và thi</td><td>12 tháng từ khi mua</td></tr>
<tr><td>Thi thử (trình mô phỏng killer.sh)</td><td>Hai lượt, mỗi lượt 36 giờ kể từ lúc kích hoạt. Trang hỏi đáp ghi một số loại đăng ký “SINGLE” không kèm phần này.</td></tr>
<tr><td>Điều kiện trước</td><td>Không có (riêng CKS thì có: phải từng đỗ CKA)</td></tr>
<tr><td>Kết quả</td><td>Chấm tự động, gửi email trong khoảng 24 giờ; không báo điểm từng câu</td></tr>
<tr><td>Hiệu lực</td><td>2 năm, muốn giữ thì thi lại</td></tr>
<tr><td>Ngôn ngữ thi</td><td>Tiếng Anh, tiếng Trung giản thể, tiếng Nhật (không có tiếng Việt)</td></tr>
</tbody></table>
<p>KCNA: 250 USD riêng lượt thi, 90 phút, tỉ trọng 44% nền tảng Kubernetes, 28% điều phối container, 16% đưa ứng dụng lên, 12% kiến trúc cloud native. Các trang đã đọc không nêu ưu đãi riêng cho sinh viên; đừng tính tiền dựa trên một mã giảm giá bạn chưa thấy.</p>

<h3>2. Có đáng thi không: trả lời bốn câu theo thứ tự</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">Việc bạn nhắm có đụng cụm không?</span><span class="lz-d">Đọc tin tuyển dụng thật của vị trí đó. Không nhắc Kubernetes thì dừng ở đây.</span></div>
<div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Bạn đã tự đưa được một app lên cụm chưa?</span><span class="lz-d">Chưa thì làm dự án trước. Chứng chỉ không thay được trải nghiệm đó.</span></div>
<div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Ai trả tiền, khi nào dùng?</span><span class="lz-d">Công ty tài trợ hay yêu cầu thì lý do rõ hơn. Chứng chỉ hết hạn sau 2 năm.</span></div>
<div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Có đủ giờ luyện tay không?</span><span class="lz-d">Đã mua thì có 12 tháng. Mua rồi để đó là mất tiền.</span></div>
</div>
<table><thead><tr><th>Bạn đang là</th><th>Gợi ý của bài (ý kiến, không phải luật)</th></tr></thead><tbody>
<tr><td>Sinh viên backend sắp OJT, như bạn</td><td>Chưa cần thi. Làm xong dự án “LabFlow lên Kubernetes” và kể được cách gỡ lỗi.</td></tr>
<tr><td>Fresher ở đội đã chạy cụm</td><td>CKAD là đích hợp lý, nhất là khi công ty trả phí.</td></tr>
<tr><td>Hướng DevOps, Platform, SRE (kỹ sư giữ độ tin cậy)</td><td>CKA trước, vì nó kiểm đúng việc hằng ngày của bạn.</td></tr>
<tr><td>Chỉ muốn biết khái niệm để họp với đội vận hành</td><td>Học khoá này là đủ; KCNA nếu cần giấy.</td></tr>
</tbody></table>
<p>Về tiền: 445 USD cho một chứng chỉ sống 2 năm là khoảng 222,5 USD mỗi năm, chưa tính giờ ôn. Hãy tự đổi sang tiền Việt theo tỉ giá hôm bạn đọc và đặt cạnh các khoản chi khác của bạn.</p>
<p><strong>Nếu đỗ thì sao?</strong> Bạn chứng minh được là làm được các việc trong đề cương, dưới áp lực giờ, tại thời điểm thi. Bạn <em>chưa</em> chứng minh được kinh nghiệm trực sự cố, thiết kế hệ thống hay làm việc trong đội. <strong>Nếu trượt thì sao?</strong> Còn một lượt thi lại; dùng email điểm và trí nhớ về chỗ mình chậm để ôn, không chép lại đề.</p>
<div class="note-ct"><p><strong>Với cuongthai.com:</strong> hệ thống chạy Docker Compose trên một VPS 6 GB. Thi CKA không làm nó ổn định hơn ngày mai. Thứ giúp nó là các thói quen mà đề thi cũng kiểm: kiểm kết quả sau khi đổi, đọc log, biết quay lui. Ngày 18/08/2026, ảnh backend dựng nhầm Dockerfile khiến build, đẩy, tráo đều xanh nhưng API chết 502 khoảng bảy phút. Trên Kubernetes, readiness probe cùng rolling update đặt đúng có thể giữ Pod cũ phục vụ khi Pod mới không bao giờ sẵn sàng; nó không sửa được ảnh hỏng. Trên một VPS, một chốt chạy thử ảnh trước khi đẩy đạt cùng mục đích mà không cần cụm.</p></div>

<h3>3. Nội dung đề: hai bảng tỉ trọng</h3>
<p><em>Curriculum</em> (đề cương thi) chia theo <em>domain</em> (miền kiến thức), mỗi miền có tỉ trọng.</p>
<table><thead><tr><th>CKA v1.37</th><th>%</th><th>Gồm</th></tr></thead><tbody>
<tr><td>Troubleshooting (gỡ lỗi)</td><td>30</td><td>Node, thành phần cụm, tài nguyên, log, Service và mạng</td></tr>
<tr><td>Cluster Architecture, Installation and Configuration (kiến trúc, cài đặt)</td><td>25</td><td>RBAC, kubeadm (công cụ dựng cụm), vòng đời cụm, control plane nhiều bản, Helm/Kustomize, CNI/CSI/CRI (chuẩn cắm mạng, lưu trữ, runtime), CRD/operator</td></tr>
<tr><td>Services and Networking</td><td>20</td><td>Service, NetworkPolicy, Gateway API, Ingress, CoreDNS</td></tr>
<tr><td>Workloads and Scheduling (tải chạy, xếp lịch)</td><td>15</td><td>Rollout, ConfigMap/Secret, tự co giãn, tự lành, giới hạn và affinity (quy tắc chọn node/Pod để đặt cùng hoặc tách ra, có loại bắt buộc và loại ưu tiên)</td></tr>
<tr><td>Storage (lưu trữ)</td><td>10</td><td>StorageClass, PV, PVC</td></tr>
</tbody></table>
<table><thead><tr><th>CKAD v1.37</th><th>%</th><th>Gồm</th></tr></thead><tbody>
<tr><td>Application Environment, Configuration and Security</td><td>25</td><td>CRD, xác thực/phân quyền/admission, requests/limits/quota, ConfigMap, Secret, ServiceAccount, SecurityContext</td></tr>
<tr><td>Application Design and Build</td><td>20</td><td>Ảnh container, chọn loại workload, sidecar/init, volume</td></tr>
<tr><td>Application Deployment</td><td>20</td><td>Blue-green/canary, rolling update, Helm, Kustomize</td></tr>
<tr><td>Services and Networking</td><td>20</td><td>NetworkPolicy cơ bản, Service, Ingress</td></tr>
<tr><td>Application Observability and Maintenance (quan sát, bảo trì)</td><td>15</td><td>API bị khai tử, probe, công cụ dòng lệnh, log, gỡ lỗi</td></tr>
</tbody></table>
<p>Tên tệp đề cương trên GitHub mang số phiên bản (<code>CKA_Curriculum_v1.37.pdf</code>). Lúc đọc, trang bán CKA vẫn trỏ link tới tệp v1.35, nên hãy lấy tệp mới nhất ở kho <code>cncf/curriculum</code>.</p>

<h3>4. Khoá này phủ tới đâu: chạy thử bản đồ đề cương</h3>
<p>Chép các tệp ở mục 📦 vào <code>chay/k8s-10-4-chung-chi/</code>, chạy từ thư mục gốc (Node 22.18 trở lên, <code>npm install js-yaml@4</code>). Chương trình đọc <code>de-cuong.yaml</code>, trong đó mỗi ý được đánh dấu <code>co</code> (khoá có dạy), <code>mot-phan</code> hoặc <code>chua</code>. Việc đánh dấu là tự đánh giá của bài, không phải xác nhận của CNCF.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/01-ban-do-de-cuong.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — tỉ trọng theo đề cương CNCF v1.37
Giả định: các ý trong một miền nặng bằng nhau (đề cương không nói điều này)

== CKA ==
30%  khoá phủ 24.0  Troubleshooting
25%  khoá phủ 12.5  Cluster Architecture, Installation and Configuration
20%  khoá phủ 20.0  Services and Networking
15%  khoá phủ 13.5  Workloads and Scheduling
10%  khoá phủ 10.0  Storage
Tổng tỉ trọng: 100% · khoá này phủ khoảng 80/100
Phải tự học thêm:
  [mot-phan] clusters and nodes
  [mot-phan] cluster components
  [chua] prepare infrastructure
  [chua] kubeadm clusters
  [mot-phan] cluster lifecycle
  [chua] HA control plane
  [mot-phan] CNI, CSI, CRI
  [mot-phan] admission and scheduling (limits, affinity)

== CKAD ==
25%  khoá phủ 25.0  Application Environment, Configuration and Security
20%  khoá phủ 15.0  Application Design and Build
20%  khoá phủ 20.0  Application Deployment
20%  khoá phủ 20.0  Services and Networking
15%  khoá phủ 13.5  Application Observability and Maintenance
Tổng tỉ trọng: 100% · khoá này phủ khoảng 94/100
Phải tự học thêm:
  [mot-phan] container images
  [mot-phan] choose workload (Deployment, DaemonSet, CronJob)
  [mot-phan] API deprecations</div>
<p>Đọc kết quả: đường tới CKAD ngắn hơn nhiều. Với CKA, lỗ lớn nhất là tự cài và nâng cấp cụm bằng kubeadm cùng control plane nhiều bản, vì khoá này dùng kind (cụm đã dựng sẵn). “Phủ” nghĩa là bài có dạy, <em>không</em> nghĩa là bạn đã làm nhanh được. CRD và operator được đếm là có theo đề cương khoá; bạn sẽ học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-1-crd">bài 12.1</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-12-2-operator">12.2</a>, học sau dự án cuối khoá. Phần dựng ảnh xem <a href="/courses/docker/learn?lessonSlug=dk-4-1-dockerfile-dau-tien">Docker 4.1</a>.</p>

<h3>5. Bạn đang ở đâu trong cụm: mỗi miền thi đụng thành phần nào</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server + etcd</span><span class="lz-v">Mọi câu đều đi qua đây: lệnh của bạn được kiểm quyền (RBAC), kiểm nhận (admission) rồi ghi vào etcd (kho trạng thái).</span></div>
<div class="lz-layer"><span class="lz-k">controller + scheduler</span><span class="lz-v">Miền Workloads: rollout, tự lành, xếp Pod vào node.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet + runtime</span><span class="lz-v">Probe, log, requests/limits; ở CKA còn là câu “node hỏng, sửa đi”.</span></div>
<div class="lz-layer"><span class="lz-k">kube-proxy + CoreDNS + CNI</span><span class="lz-v">Miền Services and Networking: gọi nhau bằng tên, chặn bằng NetworkPolicy.</span></div>
</div>
<p>Khác biệt giữa hai chứng chỉ nhìn ra ngay ở đây: CKAD chủ yếu làm việc <em>qua</em> API server; CKA bắt bạn mở cả máy bên dưới. Nếu API server hay kubelet còn lạ, ôn lại <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">bài 0.2</a>.</p>

<h3>6. Phòng thi: biết trước để không mất điểm oan</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Đọc đề</span><span class="lz-t">Hộp đầu mỗi việc</span><span class="lz-d">Cho biết phải <code>ssh</code> (đăng nhập từ xa) vào máy nào.</span></div>
<div class="lz-step"><span class="lz-k">Vào máy</span><span class="lz-t">ssh từ máy <code>base</code></span><span class="lz-d">Công cụ nằm trên máy đích, không nằm trên <code>base</code>. Không hỗ trợ ssh lồng nhau.</span></div>
<div class="lz-step"><span class="lz-k">Làm và kiểm</span><span class="lz-t">Nhìn kết quả thật</span><span class="lz-d">Đối chiếu đúng tên, đúng namespace, đúng trạng thái.</span></div>
<div class="lz-step"><span class="lz-k">Thoát</span><span class="lz-t"><code>exit</code> về <code>base</code></span><span class="lz-d">Rồi mới sang việc tiếp theo. Không khởi động lại <code>base</code>.</span></div>
</div>
<ul>
<li>Trên máy đích có sẵn <code>kubectl</code> với bí danh <code>k</code> và tự điền lệnh Bash, <code>yq</code>, <code>curl</code>, <code>wget</code>, trang <code>man</code>; dùng <code>sudo -i</code> khi cần quyền cao. Chưa quen ssh thì ôn <a href="/courses/linux-bash/learn?lessonSlug=lnx-9-3-ssh">Linux 9.3</a>.</li>
<li>Được mở tài liệu: <code>kubernetes.io/docs</code>, <code>kubernetes.io/blog</code>, <code>helm.sh/docs</code>, các link trong hộp “Quick Reference” của đề; riêng CKA thêm <code>gateway-api.sigs.k8s.io</code>. Được dùng ô tìm kiếm của trang tài liệu nhưng không được mở kết quả dẫn ra ngoài.</li>
<li>Phím: đóng cửa sổ dùng <code>Ctrl+Alt+W</code> thay cho <code>Ctrl+W</code>; chép và dán trong terminal là <code>Ctrl+Shift+C</code> và <code>Ctrl+Shift+V</code>; không dùng phím INSERT.</li>
<li>Giấy tờ tuỳ thân phải là bản gốc, còn hạn, do nhà nước cấp. Họ tên trên đó phải khớp <em>chính xác</em> với tên đã xác minh khi đăng ký; tên tiếng Việt dễ bị đảo họ và tên, hãy soát sớm.</li>
<li>Phòng riêng, bàn trống, đủ sáng; một màn hình; không thi trong máy ảo; trang hướng dẫn khuyên tránh máy công ty cấp (đừng mượn laptop OJT).</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — làm đúng nhưng sai chỗ.</strong> YAML đúng mà áp vào sai máy hoặc sai namespace (ngăn tên trong cụm) thì kết quả đề cần vẫn không tồn tại. Cách tránh: mỗi việc đọc lại tên máy và namespace trước, ghi <code>namespace:</code> ngay trong tệp hoặc thêm <code>-n</code>, làm xong thì kiểm bằng lệnh đọc.</p></div>

<h3>7. Cách ôn: bốn chặng, và chia giờ theo chỗ yếu</h3>
<div class="lz-map">
<div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hiểu</div><div class="lz-nsub">Học xong chương 1–9, làm các lab trên cụm kind.</div></div></div>
<div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Làm lại không nhìn bài</div><div class="lz-nsub">Mỗi ý trong đề cương thành một việc nhỏ, bấm giờ.</div></div></div>
<div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Phá rồi sửa</div><div class="lz-nsub">Tự làm hỏng selector, probe, kubelet; tìm lại bằng sự kiện và log.</div></div></div>
<div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Thi thử có giờ</div><div class="lz-nsub">Dùng hai lượt mô phỏng đi kèm khi đã gần sẵn sàng; ghi lại chỗ chậm.</div></div></div>
</div>
<p>Giờ có hạn, nên dồn vào miền vừa nặng vừa yếu. Sửa <code>tu-danh-gia.yaml</code> bằng điểm thật của bạn rồi chạy. Quy tắc chia (tỉ trọng nhân với phần còn yếu) là quy tắc tự đặt của bài; số giờ 40 và 60 chỉ là ví dụ, không phải thời gian cần để đỗ.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/02-chia-gio.mjs CKAD 40</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt
CKAD: 40 giờ
 14.3 giờ  (tỉ trọng 25%, tự chấm 1/3)  Application Environment, Configuration and Security
  8.6 giờ  (tỉ trọng 15%, tự chấm 1/3)  Application Observability and Maintenance
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Application Design and Build
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Application Deployment
  5.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Services and Networking</div>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/02-chia-gio.mjs CKA 60</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt
CKA: 60 giờ
 25.0 giờ  (tỉ trọng 25%, tự chấm 0/3)  Cluster Architecture, Installation and Configuration
 20.0 giờ  (tỉ trọng 30%, tự chấm 1/3)  Troubleshooting
  6.7 giờ  (tỉ trọng 20%, tự chấm 2/3)  Services and Networking
  5.0 giờ  (tỉ trọng 15%, tự chấm 2/3)  Workloads and Scheduling
  3.3 giờ  (tỉ trọng 10%, tự chấm 2/3)  Storage</div>

<h3>8. Hai kỹ năng ăn thời gian: sinh YAML và khớp phiên bản</h3>
<p>Viết YAML từ trang trắng vừa chậm vừa dễ lệch thụt lề. <code>--dry-run=client -o yaml</code> bảo kubectl chỉ <em>in</em> đối tượng, không tạo gì. Chương trình dưới gọi kubectl thật trên máy soạn (không cần cụm), đồng thời kiểm phiên bản.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/04-sinh-yaml.mjs</code></pre>
<div class="out">$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1
Đề thi dùng v1.37, kubectl máy này lệch 3 bản minor
=&gt; NGOÀI phạm vi ±1: nâng cấp trước khi ôn

$ kubectl create deployment web --image=nginx:1.27 --replicas=3 -n thi --dry-run=client -o yaml
apiVersion: apps/v1
kind: Deployment
metadata:
  labels:
    app: web
  name: web
  namespace: thi
spec:
  replicas: 3
  selector:
    matchLabels:
      app: web
  strategy: {}
  template:
    metadata:
      labels:
        app: web
    spec:
      containers:
      - image: nginx:1.27
        name: nginx
        resources: {}
status: {}

$ kubectl create cronjob don-rac --image=busybox:1.36 "--schedule=0 2 * * *" --dry-run=client -o yaml -- echo don
apiVersion: batch/v1
kind: CronJob
metadata:
  name: don-rac
spec:
  jobTemplate:
    metadata:
      name: don-rac
    spec:
      template:
        metadata: {}
        spec:
          containers:
          - command:
            - echo
            - don
            image: busybox:1.36
            name: don-rac
            resources: {}
          restartPolicy: OnFailure
  schedule: 0 2 * * *
status: {}

Đọc lại bằng js-yaml: CronJob/don-rac
Gõ một dòng 109 ký tự, nhận 22 dòng YAML đúng thụt lề</div>
<p>Hai bài học. Một: sinh khung bằng lệnh, rồi chỉ sửa phần cần (thêm probe, requests). Hai: máy soạn đang có kubectl 1.34.1, lệch ba bản so với đề v1.37, trong khi kubectl chỉ được hỗ trợ trong phạm vi một bản minor (số giữa, ví dụ 37 trong 1.37) so với API server. Bản 1.34 cũng không còn nằm trong ba bản được duy trì (1.37, 1.36, 1.35). Hãy dựng cụm luyện đúng bản đề dùng.</p>

<h4>Từ YAML trên màn hình tới bài nộp</h4>
<p>In ra màn hình thì cụm chưa có gì. Bộ chấm chỉ thấy thứ nằm trên cụm, nên bạn phải ghi YAML vào tệp, sửa, rồi áp tệp đó.</p>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sinh vào tệp</span><span class="lz-d">Dấu <code>&gt;</code> ghi phần in ra vào <code>web.yaml</code>, đè tệp cũ cùng tên.</span></div>
<div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sửa tệp</span><span class="lz-d">Mở bằng trình soạn thảo, thêm phần đề đòi.</span></div>
<div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Áp lên cụm</span><span class="lz-d"><code>kubectl apply -f web.yaml</code> mới thật sự tạo đối tượng.</span></div>
<div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm</span><span class="lz-d">Đọc trạng thái, gọi thử Service.</span></div>
</div>
<p>Chuỗi dưới đây <strong>cần cụm</strong> (dùng cụm luyện ở mục 10), nên bài chỉ in lệnh, không kèm output.</p>
<pre><code class="language-bash">kubectl create namespace thi
kubectl config set-context --current --namespace=thi
kubectl create deployment web --image=nginx:1.27 --replicas=3 --dry-run=client -o yaml &gt; web.yaml
<span class="tok-comment"># mở web.yaml, thêm readinessProbe và requests (đoạn YAML bên dưới), lưu lại</span>
kubectl apply -f web.yaml
kubectl rollout status deployment/web
kubectl expose deployment web --port=80 --target-port=80
kubectl run thu --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://web
<span class="tok-comment"># kubectl run cũng sinh được khung cho một Pod đơn lẻ</span>
kubectl run tam --image=nginx:1.27 --dry-run=client -o yaml &gt; pod.yaml
<span class="tok-comment"># xong việc: trả namespace mặc định về chỗ cũ, rồi dọn</span>
kubectl config set-context --current --namespace=default
kubectl delete namespace thi</code></pre>
<p>Phần thêm vào <code>web.yaml</code> nằm trong mục của container, thẳng hàng với <code>image</code> và <code>name</code>. Dòng <code>resources: {}</code> có sẵn phải được <em>thay</em>, đừng để hai khoá <code>resources</code>:</p>
<pre><code class="language-yaml">      containers:
      - image: nginx:1.27
        name: nginx
        readinessProbe:
          httpGet:
            path: /
            port: 80
        resources:
          requests:
            cpu: 100m
            memory: 128Mi</code></pre>
<ul>
<li><code>kubectl run</code> tạo <strong>một Pod trần</strong>, không phải Deployment. Đề đòi Deployment thì dùng <code>kubectl create deployment</code>.</li>
<li><code>kubectl expose</code> tạo Service chọn Pod theo nhãn của Deployment. <code>--port</code> là cổng của Service, <code>--target-port</code> là cổng container.</li>
<li><code>set-context --current --namespace=thi</code> đỡ phải gõ <code>-n thi</code>, nhưng nó <em>ở lại</em> cho tới khi bạn đổi. Sau mỗi việc hãy đổi lại, nếu không việc sau dễ tạo nhầm namespace. Namespace cũ của bạn không phải <code>default</code> thì trả về đúng tên đó (xem trước bằng <code>kubectl config view --minify</code>).</li>
</ul>

<h3>9. Tự chấm theo kết quả, rồi luyện nhịp 120 phút</h3>
<p>Đề thi được chấm tự động. Bài không biết bộ chấm đó kiểm cụ thể những gì, nên đây là bộ chấm <em>tự viết</em> để tập thói quen “kiểm kết quả, đừng tin cảm giác”. <code>de-bai.yaml</code> là ba việc tự soạn; <code>bai-lam-nhap.yaml</code> là một lời giải trông ổn.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation
Chấm bai-lam-nhap.yaml: Deployment/web, Service/web
ĐÚNG  Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27
SAI   Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi
        spec.template.spec.containers.0.readinessProbe.httpGet.port: cần 80, đang 8080
        spec.template.spec.containers.0.resources.requests.memory: cần 128Mi, đang (không có)
SAI   Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó
        metadata.namespace: cần thi, đang (không có)
Kết quả: 1/3 câu đạt</div>
<p>Ba lỗi, không lỗi nào là sai cú pháp: sai cổng probe, thiếu memory, quên namespace của Service. API server thường vẫn nhận cả ba. Chép bản nháp thành <code>bai-lam-sua.yaml</code>, tự sửa ba lỗi, rồi chấm lại. Bản đã sửa ở máy soạn cho:</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs bai-lam-sua.yaml</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation
Chấm bai-lam-sua.yaml: Deployment/web, Service/web
ĐÚNG  Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27
ĐÚNG  Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi
ĐÚNG  Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó
Kết quả: 3/3 câu đạt</div>
<p>Còn nhịp độ: 120 phút chia cho 15–20 việc là 6–8 phút mỗi việc nếu chia đều, nhưng việc không dài bằng nhau. Mô phỏng sau so hai cách đi trên 17 câu giả định. Các trang đã đọc không nói về điểm từng phần hay việc nhảy qua lại giữa các câu, nên đó là giả định; hãy tự kiểm trên trình thi thử.</p>
<pre><code class="language-bash">node chay/k8s-10-4-chung-chi/03-nhip-thi.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — thời lượng 120 phút theo trang Linux Foundation
Giả định: làm dở thì 0 điểm câu đó; được nhảy qua lại giữa các câu; đỗ từ 66%
Hệ số 1: 17 câu, cần tổng cộng 132 phút
  Làm tuần tự từ câu 1     xong 14 câu,  85 điểm → ĐỖ
  Hoãn câu dài             xong 16 câu,  94 điểm → ĐỖ
Hệ số 1.6: 17 câu, cần tổng cộng 212 phút
  Làm tuần tự từ câu 1     xong  8 câu,  49 điểm → TRƯỢT
  Hoãn câu dài             xong 13 câu,  74 điểm → ĐỖ</div>
<p>Người làm nhanh đỗ theo cả hai cách. Người chậm hơn 60% thì thứ tự làm quyết định đỗ hay trượt trong mô phỏng này: một câu dài ở đầu đề ăn mất thời gian của vài câu ngắn phía sau.</p>

<h3>10. Luyện trên cụm kind của bạn</h3>
<p>Cụm kind <code>labflow</code> dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a> đã có từ trước và có thể chạy bản Kubernetes khác đề. Đừng xoá nó (dự án của bạn đang ở trong đó): hãy tạo <strong>một cụm luyện riêng</strong> tên <code>luyen</code>. Mọi lệnh luyện trong mục này đều nhắm vào cụm đó.</p>
<ol>
<li>Mở <a href="https://github.com/kubernetes-sigs/kind/releases">trang phát hành của kind</a>, cập nhật kind, rồi chép nguyên dòng ảnh <code>kindest/node:v1.37.x@sha256:…</code> của đúng bản kind bạn dùng. Lúc đọc ngày 09/12/2026, kind v0.33.0 có ảnh v1.37.0.</li>
<li>Nâng kubectl cho khớp (1.37, hoặc lệch tối đa một bản minor).</li>
<li>Tạo cụm bằng tệp <code>kind-luyen.yaml</code> (ở mục 📦). Đừng dùng lại tệp cấu hình của <code>labflow</code>: tệp đó giữ cổng 8080, 8443, 18080 trên máy bạn, cụm thứ hai sẽ không mở được cùng cổng.</li>
</ol>
<pre><code class="language-bash"><span class="tok-comment"># thay phần trong ngoặc nhọn bằng dòng ảnh lấy từ trang phát hành kind</span>
kind create cluster --name luyen --config chay/k8s-10-4-chung-chi/kind-luyen.yaml --image &lt;ảnh-node&gt;
kubectl config use-context kind-luyen
kubectl version
kubectl get nodes</code></pre>
<p>Hai cụm cùng chạy sẽ tốn thêm RAM. Luyện xong, xoá riêng cụm luyện bằng <code>kind delete cluster --name luyen</code> (nhớ đúng tên). Bài luyện kiểu CKAD (cần tệp <code>bai-lam-sua.yaml</code> bạn đã sửa ở mục 9):</p>
<pre><code class="language-bash">kubectl config use-context kind-luyen
kubectl version
kubectl create namespace thi
kubectl apply -f chay/k8s-10-4-chung-chi/bai-lam-sua.yaml
kubectl -n thi rollout status deployment/web
kubectl -n thi get endpointslices -l kubernetes.io/service-name=web
kubectl -n thi run thu --image=busybox:1.36 --rm -it --restart=Never -- wget -qO- http://web
kubectl explain deployment.spec.strategy.rollingUpdate
kubectl -n thi set image deployment/web nginx=nginx:1.27-khong-co
kubectl -n thi rollout status deployment/web --timeout=30s
kubectl -n thi rollout undo deployment/web
kubectl delete namespace thi</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm <code>luyen</code>, cần thấy:</strong> Deployment cập nhật xong; EndpointSlice có địa chỉ của ba Pod; lệnh <code>wget</code> in trang chào của nginx; <code>explain</code> mô tả <code>maxSurge</code> và <code>maxUnavailable</code>; sau khi đổi sang tag không tồn tại, rollout hết giờ chờ, Pod mới ở <code>ErrImagePull</code> hoặc <code>ImagePullBackOff</code> còn Pod cũ vẫn chạy; sau <code>undo</code> mọi thứ lành lại. <strong>Đạt khi:</strong> bạn làm lại cả chuỗi mà không nhìn bài, và giải thích được vì sao Pod cũ không bị xoá.</p></div>
<h4>Đáp án đối chiếu: vì sao Pod cũ không bị xoá (tự trả lời trước khi đọc)</h4>
<p><code>bai-lam-sua.yaml</code> không khai báo <code>strategy</code>, nên Deployment dùng RollingUpdate với mặc định <code>maxSurge: 25%</code> và <code>maxUnavailable: 25%</code>. Với 3 bản, 25% là 0,75 Pod:</p>
<table><thead><tr><th>Tham số</th><th>Làm tròn</th><th>Nghĩa là</th></tr></thead><tbody>
<tr><td><code>maxUnavailable</code></td><td>0,75 làm tròn <strong>xuống</strong> 0</td><td>Luôn phải còn đủ 3 Pod sẵn sàng</td></tr>
<tr><td><code>maxSurge</code></td><td>0,75 làm tròn <strong>lên</strong> 1</td><td>Được tạo thêm 1 Pod, tối đa 4 Pod</td></tr>
</tbody></table>
<p>Vậy Kubernetes chỉ tạo thêm đúng 1 Pod mới. Pod đó không kéo được ảnh nên không bao giờ Ready, và vì thế không Pod cũ nào được gỡ. Bạn sẽ thấy 3 Pod cũ chạy cạnh 1 Pod mới bị lỗi.</p>
<p>Bài luyện kiểu CKA: làm hỏng một node rồi sửa, và rút hết Pod khỏi một node để bảo trì (<em>drain</em>). Chỉ làm trên cụm luyện vì <code>drain</code> với cờ dưới đây xoá dữ liệu <code>emptyDir</code> (ổ tạm của Pod). Nếu một PDB (ngân sách gián đoạn, bài 6.4) không cho phép đuổi Pod, <code>drain</code> sẽ thử lại và chờ.</p>
<div class="callout warn"><p>Nếu cụm luyện đã được dùng qua nhiều bài, bạn có thể gặp thêm hai chuyện. Một: có <strong>Pod trần</strong> (không controller nào quản) trên node thì <code>drain</code> từ chối, trừ khi thêm <code>--force</code>, và Pod đó sẽ <strong>mất hẳn</strong> vì không ai tạo lại. Hai: Pod dùng <strong>PV cục bộ</strong> (ổ nằm ngay trên đĩa của node này, ví dụ Postgres) không chuyển sang node khác được, nên sẽ <code>Pending</code> cho tới khi bạn <code>uncordon</code>.</p></div>
<pre><code class="language-bash">kubectl config use-context kind-luyen
docker exec luyen-worker systemctl stop kubelet
kubectl get nodes -w
kubectl describe node luyen-worker
docker exec luyen-worker systemctl status kubelet --no-pager
docker exec luyen-worker journalctl -u kubelet --no-pager -n 50
docker exec luyen-worker systemctl start kubelet
docker exec luyen-control-plane ls /etc/kubernetes/manifests
docker exec luyen-control-plane crictl ps
kubectl drain luyen-worker2 --ignore-daemonsets --delete-emptydir-data
kubectl uncordon luyen-worker2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm <code>luyen</code>, cần thấy:</strong> sau một lúc node <code>luyen-worker</code> chuyển <code>NotReady</code> (bấm Ctrl+C để thôi theo dõi); <code>describe node</code> cho thấy các dòng Conditions của kubelet (như <code>Ready</code>) chuyển <code>Unknown</code> với thông báo “Kubelet stopped posting node status”; trạng thái kubelet là đã dừng; <code>journalctl</code> in 50 dòng log cuối của kubelet, tìm các dòng ghi dịch vụ bị dừng; bật lại thì node về <code>Ready</code>. Thư mục manifests chứa tệp của các Pod tĩnh thuộc control plane như API server, scheduler, controller manager, etcd. Khi drain, node bị đánh dấu không nhận Pod mới; <code>uncordon</code> mở lại. <strong>Đạt khi:</strong> bạn chỉ ra được bằng chứng nào cho biết lỗi nằm ở kubelet chứ không ở ứng dụng.</p></div>
<p>kind không cho bạn luyện trọn việc cài và nâng cấp bằng kubeadm từ máy trắng. Phần đó của CKA nên làm trên vài máy ảo Linux, theo mục kubeadm của tài liệu chính thức.</p>

<h3>11. Góc kẻ xấu: đề lộ và chứng chỉ giả</h3>
<p>Sẽ có người mời bạn mua <em>braindump</em> (đề thật được nhớ lại và đem bán). Thoả thuận chứng chỉ của Linux Foundation coi việc phát tán nội dung đề hay dùng loại tài liệu này là gian lận: có thể huỷ điểm, cấm thi và thu hồi cả chứng chỉ đã có. Bạn còn mất tiền cho một tệp không kiểm được, và đỗ mà không làm được việc. Cách phòng: chỉ luyện bằng đề tự soạn, đề cương và trình thi thử chính thức; thi xong không đăng nội dung câu hỏi, kể cả để giúp bạn bè.</p>
<p>Phía ngược lại, ảnh chụp chứng chỉ có thể bị sửa. Linux Foundation có công cụ xác minh, tra bằng họ và mã chứng chỉ. Khi bạn tuyển người hay nhận hồ sơ nhóm đồ án, tra ở đó thay vì tin ảnh.</p>
<p>Chứng chỉ cũng không miễn bạn khỏi việc đọc ghi chú phát hành. Reddit từng sập nhiều giờ ngày 14/03/2023 sau khi nâng cụm từ 1.23 lên 1.24, vì cấu hình mạng chọn node theo một nhãn không còn ở bản mới (bài kể có trong danh mục k8s.af). Bài học: trước khi nâng cấp, tìm những gì bản mới bỏ đi, và có đường lùi đã diễn tập.</p>

<h3>Ở công ty làm thế nào</h3>
<ul>
<li>Hỏi trưởng nhóm trước khi tự mua: đội có ngân sách đào tạo không, dự án khách hàng có yêu cầu chứng chỉ nào không. Đừng đoán thay công ty.</li>
<li>Kỹ năng được luyện phải về được công việc: manifest nằm trong Git và được review, production đi qua CI hoặc GitOps. Lệnh gõ nhanh kiểu phòng thi dùng cho cụm luyện và gỡ lỗi, không dùng để sửa tay production.</li>
<li>Trong phòng thi bạn có quyền rộng. Ở công ty, dev thường chỉ được đọc production; xin thêm quyền phải có lý do.</li>
<li>Ghi lịch hết hạn chứng chỉ, và nâng kiến thức theo lịch nâng cấp cụm, vì mỗi bản minor chỉ được vá khoảng một năm.</li>
<li>Biến bài luyện “phá rồi sửa” thành runbook (sổ tay xử lý sự cố) cho đội: triệu chứng, lệnh kiểm, cách sửa, khi nào gọi người khác.</li>
</ul>

<h3>Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Intern/fresher — “Bạn có chứng chỉ Kubernetes không?”</strong> Trả lời mẫu: “Em chưa thi. Em đã đưa một API và cơ sở dữ liệu lên cụm kind, làm rolling update và gỡ lỗi CrashLoopBackOff (container chết lặp lại, được khởi động lại với độ trễ tăng dần). Em xin kể một lỗi.” Chỉ nói vậy khi bạn đã làm thật. <em>Đào sâu:</em> “Vì sao Pod đó chết, em biết bằng cách nào?” <em>Lỗi hay gặp:</em> nói “đang ôn CKA” mà không kể được một việc nào đã làm.</p>
<p><strong>Fresher — “CKAD và CKA khác gì?”</strong> Trả lời mẫu: CKAD nghiêng về đưa ứng dụng lên và cấu hình nó; CKA thêm cài đặt, vòng đời cụm và nặng về gỡ lỗi (30%). <em>Đào sâu:</em> “Vì sao em chọn cái đó?” Nối với công việc bạn nhắm. <em>Lỗi hay gặp:</em> bảo CKA là “bản nâng cao bắt buộc phải có CKAD trước”; CKA không yêu cầu điều kiện trước.</p>
<p><strong>1–2 năm — “Có chứng chỉ rồi, kể một sự cố em tự gỡ.”</strong> Trả lời mẫu theo khung: triệu chứng, bằng chứng đã xem (sự kiện, log, mã thoát), nguyên nhân, cách sửa, cách ngăn lặp lại. <em>Đào sâu:</em> “Vì sao không khởi động lại ngay?” Vì có thể mất bằng chứng và lỗi quay lại. <em>Lỗi hay gặp:</em> kể đề luyện như thể sự cố thật.</p>
<p><strong>3+ năm — “Có nên bắt cả đội thi CKA không?”</strong> Trả lời mẫu: tuỳ vai. Người giữ cụm thì hợp; lập trình viên có thể chỉ cần mức CKAD hoặc đào tạo nội bộ theo runbook của đội. <em>Đào sâu:</em> “Đo hiệu quả thế nào?” Xem đội có tự xử lý được việc trước đây phải chờ người khác không. <em>Lỗi hay gặp:</em> coi số chứng chỉ là bằng chứng hệ thống an toàn.</p>

<h3>📦 Các tệp của bài</h3>
<p>Đặt tất cả vào <code>chay/k8s-10-4-chung-chi/</code>.</p>
<p><code>de-cuong.yaml</code></p>
<pre><code class="language-yaml"># Đề cương v1.37 (đọc ngày 09/12/2026, github.com/cncf/curriculum). trang_thai là cách khoá này tự đánh giá.
CKA:
  - mien: Troubleshooting
    ti_trong: 30
    y:
      - { ten: "clusters and nodes", bai: "9.4", trang_thai: mot-phan }
      - { ten: "cluster components", bai: "0.2", trang_thai: mot-phan }
      - { ten: "resource usage", bai: "9.2", trang_thai: co }
      - { ten: "container output streams", bai: "9.2", trang_thai: co }
      - { ten: "services and networking", bai: "3.2, 9.1", trang_thai: co }
  - mien: Cluster Architecture, Installation and Configuration
    ti_trong: 25
    y:
      - { ten: "RBAC", bai: "8.1", trang_thai: co }
      - { ten: "prepare infrastructure", bai: "-", trang_thai: chua }
      - { ten: "kubeadm clusters", bai: "-", trang_thai: chua }
      - { ten: "cluster lifecycle", bai: "10.1", trang_thai: mot-phan }
      - { ten: "HA control plane", bai: "-", trang_thai: chua }
      - { ten: "Helm and Kustomize", bai: "7.1, 4.4", trang_thai: co }
      - { ten: "CNI, CSI, CRI", bai: "0.2", trang_thai: mot-phan }
      - { ten: "CRDs and operators", bai: "12.1, 12.2", trang_thai: co }
  - mien: Services and Networking
    ti_trong: 20
    y:
      - { ten: "Pod connectivity", bai: "3.1", trang_thai: co }
      - { ten: "Network Policies", bai: "8.2", trang_thai: co }
      - { ten: "Service types and endpoints", bai: "3.1", trang_thai: co }
      - { ten: "Gateway API", bai: "3.4", trang_thai: co }
      - { ten: "Ingress", bai: "3.3", trang_thai: co }
      - { ten: "CoreDNS", bai: "3.2", trang_thai: co }
  - mien: Workloads and Scheduling
    ti_trong: 15
    y:
      - { ten: "rolling update and rollback", bai: "2.2", trang_thai: co }
      - { ten: "ConfigMaps and Secrets", bai: "4.1, 4.2", trang_thai: co }
      - { ten: "workload autoscaling", bai: "6.3", trang_thai: co }
      - { ten: "self-healing primitives", bai: "2.1, 6.1", trang_thai: co }
      - { ten: "admission and scheduling (limits, affinity)", bai: "6.2", trang_thai: mot-phan }
  - mien: Storage
    ti_trong: 10
    y:
      - { ten: "StorageClass, dynamic provisioning", bai: "5.1", trang_thai: co }
      - { ten: "volume types, access modes, reclaim", bai: "5.1", trang_thai: co }
      - { ten: "PV and PVC", bai: "5.1", trang_thai: co }
CKAD:
  - mien: Application Environment, Configuration and Security
    ti_trong: 25
    y:
      - { ten: "CRDs and operators", bai: "12.1, 12.2", trang_thai: co }
      - { ten: "authentication, authorization, admission", bai: "8.1, 8.4", trang_thai: co }
      - { ten: "requests, limits, quotas", bai: "6.2, 7.4", trang_thai: co }
      - { ten: "resource requirements", bai: "6.2", trang_thai: co }
      - { ten: "ConfigMaps", bai: "4.1", trang_thai: co }
      - { ten: "Secrets", bai: "4.2", trang_thai: co }
      - { ten: "ServiceAccounts", bai: "8.1", trang_thai: co }
      - { ten: "SecurityContext, capabilities", bai: "8.3", trang_thai: co }
  - mien: Application Design and Build
    ti_trong: 20
    y:
      - { ten: "container images", bai: "khoá Docker", trang_thai: mot-phan }
      - { ten: "choose workload (Deployment, DaemonSet, CronJob)", bai: "2.1, 2.4", trang_thai: mot-phan }
      - { ten: "multi-container patterns (sidecar, init)", bai: "1.1", trang_thai: co }
      - { ten: "persistent and ephemeral volumes", bai: "5.1", trang_thai: co }
  - mien: Application Deployment
    ti_trong: 20
    y:
      - { ten: "blue/green, canary", bai: "2.3", trang_thai: co }
      - { ten: "Deployments and rolling updates", bai: "2.2", trang_thai: co }
      - { ten: "Helm existing packages", bai: "7.1", trang_thai: co }
      - { ten: "Kustomize", bai: "4.4", trang_thai: co }
  - mien: Services and Networking
    ti_trong: 20
    y:
      - { ten: "NetworkPolicies (basic)", bai: "8.2", trang_thai: co }
      - { ten: "access via Services, troubleshoot", bai: "3.1", trang_thai: co }
      - { ten: "Ingress rules", bai: "3.3", trang_thai: co }
  - mien: Application Observability and Maintenance
    ti_trong: 15
    y:
      - { ten: "API deprecations", bai: "1.3", trang_thai: mot-phan }
      - { ten: "probes and health checks", bai: "6.1", trang_thai: co }
      - { ten: "CLI monitoring tools", bai: "1.2, 9.2", trang_thai: co }
      - { ten: "container logs", bai: "9.2", trang_thai: co }
      - { ten: "debugging", bai: "9.1, 9.3", trang_thai: co }</code></pre>
<p><code>01-ban-do-de-cuong.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const plan = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'de-cuong.yaml'), 'utf8'));
const point = { co: 1, 'mot-phan': 0.5, chua: 0 };

console.log('MÔ PHỎNG (không phải Kubernetes thật) — tỉ trọng theo đề cương CNCF v1.37');
console.log('Giả định: các ý trong một miền nặng bằng nhau (đề cương không nói điều này)');
for (const [exam, domains] of Object.entries(plan)) {
  let total = 0;
  console.log(&#96;&#92;n== &#36;{exam} ==&#96;);
  for (const d of domains) {
    const share = d.y.reduce((s, y) =&gt; s + point[y.trang_thai], 0) / d.y.length;
    total += d.ti_trong * share;
    console.log(&#96;&#36;{String(d.ti_trong).padStart(2)}%  khoá phủ &#36;{(d.ti_trong * share).toFixed(1).padStart(4)}  &#36;{d.mien}&#96;);
  }
  console.log(&#96;Tổng tỉ trọng: &#36;{domains.reduce((s, d) =&gt; s + d.ti_trong, 0)}% · khoá này phủ khoảng &#36;{total.toFixed(0)}/100&#96;);
  const gaps = domains.flatMap((d) =&gt; d.y.filter((y) =&gt; y.trang_thai !== 'co'));
  console.log('Phải tự học thêm:');
  for (const g of gaps) console.log(&#96;  [&#36;{g.trang_thai}] &#36;{g.ten}&#96;);
}</code></pre>
<p><code>tu-danh-gia.yaml</code></p>
<pre><code class="language-yaml"># 0 = chưa biết · 1 = đọc hiểu · 2 = làm được khi mở tài liệu · 3 = làm nhanh, không cần nhìn bài
# Số dưới đây là VÍ DỤ, hãy thay bằng của bạn.
CKA:
  Troubleshooting: 1
  Cluster Architecture, Installation and Configuration: 0
  Services and Networking: 2
  Workloads and Scheduling: 2
  Storage: 2
CKAD:
  Application Environment, Configuration and Security: 1
  Application Design and Build: 2
  Application Deployment: 2
  Services and Networking: 2
  Application Observability and Maintenance: 1</code></pre>
<p><code>02-chia-gio.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const read = (f) =&gt; yaml.load(fs.readFileSync(path.join(import.meta.dirname, f), 'utf8'));
const exam = process.argv[2] ?? 'CKAD';
const hours = Number(process.argv[3] ?? 40);
const plan = read('de-cuong.yaml')[exam];
const self = read('tu-danh-gia.yaml')[exam];

// Quy tắc TỰ ĐẶT của bài: ưu tiên = tỉ trọng × phần còn yếu; miền đã đạt 3 vẫn giữ 10% để không quên
const rows = plan.map((d) =&gt; ({
  name: d.mien,
  weight: d.ti_trong,
  score: self[d.mien] ?? 0,
  need: d.ti_trong * Math.max((3 - (self[d.mien] ?? 0)) / 3, 0.1),
}));
const sum = rows.reduce((s, r) =&gt; s + r.need, 0);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — chia giờ ôn theo quy tắc tự đặt');
console.log(&#96;&#36;{exam}: &#36;{hours} giờ&#96;);
for (const r of rows.sort((a, b) =&gt; b.need - a.need))
  console.log(&#96;&#36;{((hours * r.need) / sum).toFixed(1).padStart(5)} giờ  (tỉ trọng &#36;{r.weight}%, tự chấm &#36;{r.score}/3)  &#36;{r.name}&#96;);</code></pre>
<p><code>de-thu.yaml</code></p>
<pre><code class="language-yaml"># 17 câu GIẢ ĐỊNH (không phải đề thật). phut = thời gian BẠN cần; diem = điểm giả định, cộng lại 100.
- { phut: 4, diem: 5 }
- { phut: 6, diem: 6 }
- { phut: 18, diem: 7 }
- { phut: 5, diem: 6 }
- { phut: 7, diem: 7 }
- { phut: 3, diem: 4 }
- { phut: 20, diem: 8 }
- { phut: 6, diem: 6 }
- { phut: 8, diem: 7 }
- { phut: 4, diem: 5 }
- { phut: 16, diem: 6 }
- { phut: 5, diem: 6 }
- { phut: 7, diem: 7 }
- { phut: 6, diem: 5 }
- { phut: 9, diem: 6 }
- { phut: 3, diem: 4 }
- { phut: 5, diem: 5 }</code></pre>
<p><code>03-nhip-thi.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const tasks = yaml.load(fs.readFileSync(path.join(import.meta.dirname, 'de-thu.yaml'), 'utf8'));
const LIMIT = 120;
const skipAbove = Number(process.argv[2] ?? 10); // "câu dài" = dài hơn chừng này (ở hệ số 1)

function run(order, extra) {
  let used = extra, points = 0, done = 0;
  for (const t of order) {
    if (used + t.phut &gt; LIMIT) { used = LIMIT; break; } // đang làm dở thì hết giờ
    used += t.phut;
    points += t.diem;
    done += 1;
  }
  return { used, points, done };
}

console.log('MÔ PHỎNG (không phải Kubernetes thật) — thời lượng 120 phút theo trang Linux Foundation');
console.log('Giả định: làm dở thì 0 điểm câu đó; được nhảy qua lại giữa các câu; đỗ từ 66%');
const show = (name, r) =&gt;
  console.log(&#96;  &#36;{name.padEnd(24)} xong &#36;{String(r.done).padStart(2)} câu, &#36;{String(r.points).padStart(3)} điểm → &#36;{r.points &gt;= 66 ? 'ĐỖ' : 'TRƯỢT'}&#96;);
// he_so 1 = đúng số phút trong de-thu.yaml; 1.6 = bạn gõ và tra chậm hơn 60%
for (const factor of [1, 1.6]) {
  const mine = tasks.map((t) =&gt; ({ ...t, phut: Math.round(t.phut * factor) }));
  console.log(&#96;Hệ số &#36;{factor}: &#36;{mine.length} câu, cần tổng cộng &#36;{mine.reduce((s, t) =&gt; s + t.phut, 0)} phút&#96;);
  show('Làm tuần tự từ câu 1', run(mine, 0));
  const quick = mine.filter((t) =&gt; t.phut &lt;= skipAbove * factor);
  const slow = mine.filter((t) =&gt; t.phut &gt; skipAbove * factor);
  show('Hoãn câu dài', run([...quick, ...slow], slow.length)); // mỗi câu hoãn tốn 1 phút đọc
}</code></pre>
<p><code>04-sinh-yaml.mjs</code></p>
<pre><code class="language-javascript">import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';

const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...args) =&gt; execFileSync('kubectl', args, { encoding: 'utf8', env });
const show = (...args) =&gt; {
  console.log(&#96;$ kubectl &#36;{args.map((a) =&gt; (a.includes(' ') ? &#96;"&#36;{a}"&#96; : a)).join(' ')}&#96;);
  console.log(kubectl(...args).trimEnd());
};

show('version', '--client');
const minor = Number(kubectl('version', '--client').match(/Client Version: v1&#92;.(&#92;d+)/)[1]);
const EXAM_MINOR = 37;
console.log(&#96;Đề thi dùng v1.&#36;{EXAM_MINOR}, kubectl máy này lệch &#36;{EXAM_MINOR - minor} bản minor&#96;);
console.log(Math.abs(EXAM_MINOR - minor) &lt;= 1 ? '=&gt; trong phạm vi ±1' : '=&gt; NGOÀI phạm vi ±1: nâng cấp trước khi ôn');
console.log('');
show('create', 'deployment', 'web', '--image=nginx:1.27', '--replicas=3', '-n', 'thi', '--dry-run=client', '-o', 'yaml');
console.log('');
const cron = ['create', 'cronjob', 'don-rac', '--image=busybox:1.36', '--schedule=0 2 * * *', '--dry-run=client', '-o', 'yaml', '--', 'echo', 'don'];
show(...cron);
const typed = &#96;kubectl &#36;{cron.join(' ')}&#96;.length;
const doc = yaml.load(kubectl(...cron));
console.log(&#96;&#92;nĐọc lại bằng js-yaml: &#36;{doc.kind}/&#36;{doc.metadata.name}&#96;);
console.log(&#96;Gõ một dòng &#36;{typed} ký tự, nhận &#36;{kubectl(...cron).trimEnd().split('&#92;n').length} dòng YAML đúng thụt lề&#96;);</code></pre>
<p><code>de-bai.yaml</code></p>
<pre><code class="language-yaml"># Đề luyện TỰ SOẠN (không phải đề thi thật). Mỗi dòng "kiem" là một điều kết quả phải đúng.
- cau: "Câu 1: Deployment web trong namespace thi, 3 bản, nginx:1.27"
  kind: Deployment
  name: web
  kiem:
    metadata.namespace: thi
    spec.replicas: 3
    spec.template.spec.containers.0.image: nginx:1.27
- cau: "Câu 2: readiness probe HTTP GET / cổng 80, requests cpu 100m, memory 128Mi"
  kind: Deployment
  name: web
  kiem:
    spec.template.spec.containers.0.readinessProbe.httpGet.path: /
    spec.template.spec.containers.0.readinessProbe.httpGet.port: 80
    spec.template.spec.containers.0.resources.requests.cpu: 100m
    spec.template.spec.containers.0.resources.requests.memory: 128Mi
- cau: "Câu 3: Service web (ClusterIP) cổng 80 tới các Pod đó"
  kind: Service
  name: web
  kiem:
    metadata.namespace: thi
    spec.selector.app: web
    spec.ports.0.port: 80
    spec.ports.0.targetPort: 80</code></pre>
<p><code>bai-lam-nhap.yaml</code></p>
<pre><code class="language-yaml">apiVersion: apps/v1
kind: Deployment
metadata:
  name: web
  namespace: thi
spec:
  replicas: 3
  selector:
    matchLabels: { app: web }
  template:
    metadata:
      labels: { app: web }
    spec:
      containers:
        - name: nginx
          image: nginx:1.27
          readinessProbe:
            httpGet: { path: /, port: 8080 }
          resources:
            requests: { cpu: 100m }
---
apiVersion: v1
kind: Service
metadata:
  name: web
spec:
  selector: { app: web }
  ports:
    - port: 80
      targetPort: 80</code></pre>
<p><code>05-cham-ket-qua.mjs</code></p>
<pre><code class="language-javascript">import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

const file = (f) =&gt; fs.readFileSync(path.join(import.meta.dirname, f), 'utf8');
const answerName = process.argv[2] ?? 'bai-lam-nhap.yaml';
const docs = yaml.loadAll(file(answerName)).filter(Boolean);
const tasks = yaml.load(file('de-bai.yaml'));

console.log('MÔ PHỎNG (không phải Kubernetes thật) — bộ chấm tự viết, không phải bộ chấm của Linux Foundation');
console.log(&#96;Chấm &#36;{answerName}: &#36;{docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join(', ')}&#96;);
let passed = 0;
for (const t of tasks) {
  const doc = docs.find((d) =&gt; d.kind === t.kind &amp;&amp; d.metadata.name === t.name);
  const wrong = Object.entries(t.kiem)
    .map(([key, want]) =&gt; [key, want, key.split('.').reduce((o, k) =&gt; o?.[k], doc)])
    .filter(([, want, got]) =&gt; got !== want);
  if (!wrong.length) passed += 1;
  console.log(&#96;&#36;{wrong.length ? 'SAI ' : 'ĐÚNG'}  &#36;{t.cau}&#96;);
  for (const [key, want, got] of wrong) console.log(&#96;        &#36;{key}: cần &#36;{want}, đang &#36;{got ?? '(không có)'}&#96;);
}
console.log(&#96;Kết quả: &#36;{passed}/&#36;{tasks.length} câu đạt&#96;);</code></pre>

<p><code>kind-luyen.yaml</code></p>
<pre><code class="language-yaml"># Cụm luyện thi RIÊNG: không mở cổng ra máy thật, nên chạy cạnh cụm labflow mà không tranh cổng.
kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
nodes:
  - role: control-plane
  - role: worker
  - role: worker</code></pre>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>01-ban-do-de-cuong.mjs</code>. Chọn một chứng chỉ bạn quan tâm và chép ra các ý “phải tự học thêm”.</li>
<li>Sửa điểm trong <code>tu-danh-gia.yaml</code> cho đúng bạn, chạy <code>02-chia-gio.mjs</code> với số giờ bạn thật sự có.</li>
<li>Chép <code>bai-lam-nhap.yaml</code> thành <code>bai-lam-sua.yaml</code>, bấm giờ và sửa; sau mỗi lần sửa chạy <code>node chay/k8s-10-4-chung-chi/05-cham-ket-qua.mjs bai-lam-sua.yaml</code>.</li>
<li>Đọc vài tin tuyển dụng của vị trí bạn nhắm, ghi tin nào nhắc Kubernetes, tin nào nhắc chứng chỉ. Trả lời bốn câu ở mục 2 bằng chữ của bạn.</li>
</ol>
<p><strong>Đạt khi:</strong> chương trình chấm in “Kết quả: 3/3 câu đạt”, và bạn có một đoạn 4–6 câu ghi quyết định thi hay chưa thi, kèm lý do và mốc xem lại.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Performance-based exam (thi làm việc thật)</span><span class="v">Được chấm trên việc bạn làm, không phải đáp án chọn.</span></div>
<div class="kv"><span class="k">Curriculum (đề cương thi)</span><span class="v">Danh sách miền kiến thức và tỉ trọng.</span></div>
<div class="kv"><span class="k">Proctored (có giám thị)</span><span class="v">Người coi thi theo dõi qua camera và màn hình.</span></div>
<div class="kv"><span class="k">Dry run (chạy nháp)</span><span class="v">Lệnh in ra đối tượng mà không tạo trên cụm.</span></div>
<div class="kv"><span class="k">Drain (rút Pod khỏi node)</span><span class="v">Chuyển tải đi để bảo trì một node.</span></div>
<div class="kv"><span class="k">Braindump (đề bị lộ)</span><span class="v">Câu hỏi thật được nhớ lại và phát tán, bị cấm.</span></div>
<div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Khoảng cách phiên bản được phép giữa các thành phần.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>CKAD và CKA là thi làm thật 2 giờ trên dòng lệnh, đỗ từ 66%, hiệu lực 2 năm.</li>
<li>Quyết định thi theo công việc bạn nhắm, người trả tiền và số giờ luyện, không theo phong trào.</li>
<li>CKAD nghiêng về ứng dụng; CKA nặng gỡ lỗi (30%) và cài đặt cụm (25%).</li>
<li>Khoá này đi gần đủ đề CKAD; với CKA bạn phải tự luyện thêm kubeadm và control plane nhiều bản.</li>
<li>Ôn bằng tay: sinh YAML bằng lệnh, kiểm kết quả, tập bỏ qua câu dài.</li>
<li>Không mua đề lộ; chứng chỉ không thay được kinh nghiệm xử lý sự cố.</li>
</ul>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Trang CKA của Linux Foundation</span><span class="lc-sub">Giá, đề cương, phiên bản Kubernetes hiện hành. Xem lại trước khi mua.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" target="_blank" rel="noopener">
  <span class="lc-ico">🧑‍💻</span>
  <span class="lc-body"><span class="lc-title">Trang CKAD của Linux Foundation</span><span class="lc-sub">Năm miền thi và điều kiện đăng ký.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-security-specialist/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Trang CKS của Linux Foundation</span><span class="lc-sub">Điều kiện trước: phải từng đỗ CKA.</span></span>
</a>
<a class="link-card" href="https://github.com/kubernetes-sigs/kind/releases" target="_blank" rel="noopener">
  <span class="lc-ico">📦</span>
  <span class="lc-body"><span class="lc-title">Trang phát hành của kind</span><span class="lc-sub">Ảnh node theo từng bản Kubernetes, dùng khi dựng cụm luyện.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">🗺</span>
  <span class="lc-body"><span class="lc-title">Đề cương chính thức của CNCF</span><span class="lc-sub">Tệp PDF theo từng phiên bản; dùng làm danh sách việc cần luyện.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/tips-cka-and-ckad" target="_blank" rel="noopener">
  <span class="lc-ico">🖥</span>
  <span class="lc-body"><span class="lc-title">Chỉ dẫn quan trọng cho CKA và CKAD</span><span class="lc-sub">Môi trường thi, ssh từng máy, phím tắt.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/faq-cka-ckad-cks" target="_blank" rel="noopener">
  <span class="lc-ico">❓</span>
  <span class="lc-body"><span class="lc-title">Hỏi đáp CKA, CKAD, CKS</span><span class="lc-sub">Điểm đỗ, giấy tờ, kết quả, hiệu lực.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/certification-resources-allowed" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Tài liệu được mở khi thi</span><span class="lc-sub">Tập tra đúng những trang này khi luyện.</span></span>
</a>
<a class="link-card" href="https://docs.linuxfoundation.org/tc-docs/certification/lf-cert-agreement/" target="_blank" rel="noopener">
  <span class="lc-ico">⚖️</span>
  <span class="lc-body"><span class="lc-title">Thoả thuận chứng chỉ và bảo mật đề</span><span class="lc-sub">Thế nào là gian lận và hậu quả.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/verify/" target="_blank" rel="noopener">
  <span class="lc-ico">🔎</span>
  <span class="lc-body"><span class="lc-title">Xác minh chứng chỉ</span><span class="lc-sub">Tra bằng họ và mã chứng chỉ.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🔥</span>
  <span class="lc-body"><span class="lc-title">Danh mục sự cố Kubernetes</span><span class="lc-sub">Đọc sự cố thật để biết thứ đề thi không dạy.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.5 — 🧪 Lab 10: The managed Kubernetes dossier + 🛠 Milestone 10|||10.5 — 🧪 Lab 10: Hồ sơ lên cụm managed + 🛠 Mốc dự án 10",
      slug: "k8s-10-5-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Tính số node và hoá đơn, diễn tập nâng cấp node, đặt quota, rồi quyết định giữ một VPS hay lên cụm managed cho đề tài của bạn.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.5 · 🧪 Chapter 10 lab + 🛠 Project milestone 10</span>
<h2>A proposal to move to managed Kubernetes is only credible with numbers, a rehearsal and an answer to “when not”</h2>
<p class="lead">Your team lead asks: “Do we put LabFlow on EKS or keep one VPS?”. You do not answer by feel. You hand in a dossier: how many machines, what it costs per month, whether a node upgrade gets stuck, and a decision with reasons.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — choosing a platform</a> and <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — from Compose to Kubernetes</a>: choose a platform by who has to look after which layer, and many apps do not need Kubernetes. This lab does not teach that again. It makes you prove your choice with files and numbers.</p></div>
<p>The lab combines the four lessons of the chapter: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1 managed clusters, node groups, upgrades</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2 the real cost</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 interviews</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">10.4 certification</a> (matching versions and grading by results).</p>

<h3>1. Context — count and rehearse before signing</h3>
<p>Hypothetical situation: your SWP391 team builds LabFlow (a lab-room booking app). A teammate wants to move it to managed Kubernetes (the cloud provider looks after the control plane, the brain of the cluster, for you). They already wrote the manifests (YAML files describing objects) and an estimate sheet. Both have mistakes.</p>
<p>Everyday picture: you are about to rent premises for a restaurant chain. Before signing you count how many kitchens you need, add up every monthly fee, rehearse moving a kitchen once to see whether you must close, and only then decide to rent or keep the small shop.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Station 1</span><span class="lz-t">Count machines and money</span><span class="lz-d">From requests (the resources a Pod asks for) to node count, then to the bill.</span></div><div class="lz-step"><span class="lz-k">Station 2</span><span class="lz-t">Rehearse a node upgrade</span><span class="lz-d">Simulate draining each node: where Pods go, who blocks.</span></div><div class="lz-step"><span class="lz-k">Station 3</span><span class="lz-t">Fix and grade</span><span class="lz-d">Edit two YAML files until the grader shows 8/8.</span></div><div class="lz-step"><span class="lz-k">Station 4</span><span class="lz-t">Try on kind</span><span class="lz-d">Drain a real node, hit a real quota ceiling.</span></div><div class="lz-step"><span class="lz-k">Station 5</span><span class="lz-t">Decide, defend, Milestone 10</span><span class="lz-d">Pick VPS or cluster, give reasons and the condition for revisiting.</span></div></div>

<h3>2. Where you are in the cluster</h3>
<p>Each thing you declare is handled by a different component. When an upgrade is stuck, knowing who refused tells you where to fix it.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server (front door)</span><span class="lz-v">Rejects a new Pod that exceeds the ResourceQuota (the namespace resource ceiling). Says “no” to an eviction request when the PDB has none left.</span></div><div class="lz-layer"><span class="lz-k">controller manager (reconcile loops)</span><span class="lz-v">Creates replacement Pods; computes how many Pods the PDB still allows to evict.</span></div><div class="lz-layer"><span class="lz-k">scheduler</span><span class="lz-v">Places replacement Pods by requests. No room means the Pod stays Pending.</span></div><div class="lz-layer"><span class="lz-k">kubelet on the node</span><span class="lz-v">Stops containers of evicted Pods, starts new ones, runs the readiness probe (“ready for customers?”).</span></div><div class="lz-layer"><span class="lz-k">Cloud provider (outside the cluster)</span><span class="lz-v">Bills control plane, nodes, load balancer, disks, traffic; sets the version support deadline.</span></div></div>
<p><strong>PDB</strong> (PodDisruptionBudget) says “when machines are cleared on purpose, always keep at least this many Pods”. <strong>Drain</strong> moves all Pods off a node for maintenance. <strong>Cordon</strong> hangs a “no new Pods” sign on a node. All three were taught in <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">lesson 6.4</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>. When you upgrade versions the order is <strong>control plane first, nodes after</strong>. Upgrading a node on a managed cluster usually means <em>replacing the machine</em>; this lab rehearses only the node part.</p>

<h3>3. The brief — ten requirements</h3>
<p>Keep the names, because the grader reads them exactly: namespace (a “private room” in the cluster) <code>labflow-lab10</code>; four Deployments <code>api</code>, <code>web</code>, <code>worker</code>, <code>redis</code>; one StatefulSet <code>postgres</code>; two files <code>labflow.yaml</code> and <code>ho-so.yaml</code> (the dossier).</p>
<table><thead><tr><th>Code</th><th>Requirement</th><th>Lesson</th></tr></thead><tbody>
<tr><td>C1</td><td>Every container has CPU and memory requests and a memory limit; images pin a specific tag; no password written directly in YAML</td><td>4.2, 6.2</td></tr>
<tr><td>C2</td><td><code>api</code> and <code>web</code> have at least 2 replicas</td><td>2.1</td></tr>
<tr><td>C3</td><td><code>api</code> and <code>web</code> have a PDB that still allows at least 1 eviction</td><td>6.4</td></tr>
<tr><td>C4</td><td>Node count satisfies N+1 (still enough room after losing one machine), at most one machine extra</td><td>10.2</td></tr>
<tr><td>C5</td><td>A ResourceQuota that fits the peak of a rolling update, but is not looser than twice that</td><td>10.2</td></tr>
<tr><td>C6</td><td>The bill has every line, records the date prices were read, and includes human hours</td><td>10.1, 10.2</td></tr>
<tr><td>C7</td><td>The Kubernetes version is still maintained; kubectl is at most one minor version away (the middle number, 36 in 1.36); an upgrade date before end of support (the grader uses the upstream Kubernetes calendar, see Station 1)</td><td>10.1, 10.4</td></tr>
<tr><td>C8</td><td>The drain rehearsal gets through every node</td><td>10.1</td></tr>
<tr><td>C9</td><td>A decision, VPS or managed, with at least 2 reasons backed by numbers and a revisit condition</td><td>10.2</td></tr>
<tr><td>C10</td><td>Answer the 3 questions in section 10 aloud, each under 2 minutes</td><td>10.3</td></tr>
</tbody></table>
<p>Thresholds such as “not looser than twice” are <strong>rules of this lab</strong> so that a machine can grade them, not Kubernetes rules.</p>

<h3>4. Starter code — copy to your machine</h3>
<p>Stations 1 to 3 need no cluster. You need Node 22.18 or newer, the js-yaml package, and kubectl for program 01. On Windows, type the commands in WSL (a Linux environment inside Windows). All <code>node chay/…</code> commands run from the <code>lab-10-5</code> folder.</p>
<pre><code class="language-bash">mkdir -p lab-10-5/chay/k8s-10-5-lab/starter lab-10-5/tmp
cd lab-10-5
npm init -y
npm install js-yaml@4</code></pre>
<p><code>chay/k8s-10-5-lab/starter/labflow.yaml</code> — the manifest you received. The nginx and busybox images only stand in for LabFlow's api, web and worker so the cluster has something to run.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata: { name: labflow-lab10 }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: nginx:latest
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 200m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 150m, memory: 1500Mi }
            limits: { memory: 1500Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  clusterIP: None
  selector: { app: postgres }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  serviceName: postgres
  replicas: 1
  selector: { matchLabels: { app: postgres } }
  template:
    metadata: { labels: { app: postgres } }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          env: [{ name: POSTGRES_PASSWORD, value: mat-khau-123 }]
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 1Gi } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: api } }</code></pre>
<p><code>chay/k8s-10-5-lab/starter/ho-so.yaml</code> — the estimate sheet. Every price is an assumption for practice except the control plane fee.</p>
<pre><code class="language-yaml"># Team dossier. EVERY price and hour is an ASSUMPTION except controlPlaneGio
# (Amazon EKS, standard support, USD/cluster/hour: pricing page read 09/12/2026)
homNay: 2026-12-09
cum: { phienBan: "1.34", kubectl: "1.34.1", nangTruocNgay: null }
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  giuChoHeThong: { cpu: 200m, memory: 900Mi }   # kubeReserved + systemReserved + eviction threshold
  daemonMoiNode: { cpu: 200m, memory: 300Mi }
chiuMatNode: 1
soNode: 2
gia:
  ngayDoc: null
  controlPlaneGio: 0.10
  nodeThang: 30
  vpsThang: 30
  oDiaThang: 8
  motGioNguoi: 5
gioCongThang: { vps: 0, managed: 0 }
quyetDinh:
  chon: managed
  lyDo: ["công ty lớn đều dùng Kubernetes"]
  xemLaiKhi: []</code></pre>
<p><code>chay/k8s-10-5-lab/lib.mjs</code> — shared code. Read <code>place</code> and <code>drill</code> carefully: they are all the “rules” of the simulation.</p>
<pre><code class="language-javascript">// Shared: read manifest + dossier, convert units, size nodes, bill, drain rehearsal
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const here = import.meta.dirname;
export function load(name = 'starter') {
  const dir = path.resolve(here, name);
  const read = (f) =&gt; fs.readFileSync(path.join(dir, f), 'utf8');
  const docs = yaml.loadAll(read('labflow.yaml')).filter(Boolean);
  return { docs, hs: yaml.load(read('ho-so.yaml')) };
}
export const mCPU = (s) =&gt; (String(s ?? 0).endsWith('m') ? parseFloat(s) : Number(s ?? 0) * 1000);
export const MiB = (s) =&gt; (String(s ?? 0).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s ?? 0));
export const workloads = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Deployment' || d.kind === 'StatefulSet');
export const containerOf = (w) =&gt; w.spec.template.spec.containers[0];
export const requestOf = (w) =&gt; {
  const r = containerOf(w).resources?.requests ?? {};
  return { cpu: mCPU(r.cpu), mem: MiB(r.memory) };
};
const podsOf = (docs) =&gt; workloads(docs).flatMap((w) =&gt;
  Array.from({ length: w.spec.replicas }, (_, i) =&gt; ({ app: w.metadata.name, id: &#96;&#36;{w.metadata.name}#&#36;{i + 1}&#96;, ...requestOf(w) })));

// What each node leaves for your app
export const roomOf = (hs) =&gt; {
  const n = hs.node;
  return {
    cpu: mCPU(n.capacity.cpu) - mCPU(n.giuChoHeThong.cpu) - mCPU(n.daemonMoiNode.cpu),
    mem: MiB(n.capacity.memory) - MiB(n.giuChoHeThong.memory) - MiB(n.daemonMoiNode.memory),
  };
};

// Place a Pod: uncordoned node with room; prefer fewer Pods of the same app, then most free memory
function place(pod, nodes, room) {
  const free = (n, k) =&gt; room[k] - n.pods.reduce((s, p) =&gt; s + p[k], 0);
  const same = (n) =&gt; n.pods.filter((p) =&gt; p.app === pod.app).length;
  const fit = nodes.filter((n) =&gt; !n.cordon &amp;&amp; free(n, 'cpu') &gt;= pod.cpu &amp;&amp; free(n, 'mem') &gt;= pod.mem)
    .sort((a, b) =&gt; same(a) - same(b) || free(b, 'mem') - free(a, 'mem'));
  if (fit[0]) fit[0].pods.push(pod);
  return fit[0];
}
const newNodes = (count) =&gt; Array.from({ length: count }, (_, i) =&gt; ({ name: &#96;node-&#36;{i + 1}&#96;, cordon: false, pods: [] }));
const bigFirst = (pods) =&gt; [...pods].sort((a, b) =&gt; b.mem - a.mem || a.id.localeCompare(b.id));

export function nodesNeeded(docs, hs) {
  const room = roomOf(hs);
  for (let count = 1; count &lt;= 20; count++) {
    const nodes = newNodes(count);
    if (bigFirst(podsOf(docs)).every((p) =&gt; place(p, nodes, room))) return count;
  }
  return Infinity;
}
export const total = (docs) =&gt; podsOf(docs).reduce((s, p) =&gt; ({ pods: s.pods + 1, cpu: s.cpu + p.cpu, mem: s.mem + p.mem }), { pods: 0, cpu: 0, mem: 0 });

export const BILL_KEYS = ['loadBalancerThang', 'oDiaThang', 'logThang', 'raGB', 'giaMotGbRa'];
export function bill(hs) {
  const g = hs.gia;
  const v = (k) =&gt; g[k] ?? 0;
  const chung = [['ổ đĩa + sao lưu', v('oDiaThang')], ['log + chỉ số', v('logThang')], ['dữ liệu ra mạng', v('raGB') * v('giaMotGbRa')]];
  const cong = (k) =&gt; ['công người', hs.gioCongThang[k] * v('motGioNguoi')];
  return {
    vps: [['máy', v('vpsThang')], ...chung, cong('vps')],
    managed: [['control plane', v('controlPlaneGio') * 730], ['máy (node)', hs.soNode * v('nodeThang')],
      ['load balancer', v('loadBalancerThang')], ...chung, cong('managed')],
  };
}
export const sum = (rows) =&gt; rows.reduce((s, r) =&gt; s + r[1], 0);

// End of support, upstream Kubernetes (kubernetes.io/releases, read 06/12/2026)
export const SUPPORT = { '1.35': '2027-02-28', '1.36': '2027-06-28', '1.37': '2027-10-28' };
export const day = (d) =&gt; (d ? new Date(d).toISOString().slice(0, 10) : null);
export const minor = (v) =&gt; Number(String(v).split('.')[1]);

// PDB: how many Pods may be evicted right now
function allowed(pdb, healthy, desired) {
  if (pdb.spec.minAvailable !== undefined) return healthy - pdb.spec.minAvailable;
  return pdb.spec.maxUnavailable - (desired - healthy);
}

// In-place upgrade rehearsal: cordon → evict each Pod (ask PDB) → upgrade → uncordon
export function drill(docs, hs, log = () =&gt; {}) {
  const room = roomOf(hs);
  const nodes = newNodes(hs.soNode);
  let pending = bigFirst(podsOf(docs)).filter((p) =&gt; !place(p, nodes, room));
  const outages = new Set();
  const layout = () =&gt; nodes.map((n) =&gt; &#96;&#36;{n.name}[&#36;{n.pods.map((p) =&gt; p.id).join(' ') || 'trống'}]&#96;);
  for (const line of layout()) log('  ' + line);
  if (pending.length) {
    log('  Pending ngay từ đầu: ' + pending.map((p) =&gt; p.id).join(' '));
    return { ok: false, outages };
  }
  const healthy = (app) =&gt; nodes.flatMap((n) =&gt; n.pods).filter((p) =&gt; p.app === app).length;
  const retry = () =&gt; { pending = pending.filter((p) =&gt; { const n = place(p, nodes, room); if (n) log(&#96;    &#36;{p.id} chạy lại trên &#36;{n.name}&#96;); return !n; }); };
  for (const node of nodes) {
    node.cordon = true;
    log(&#96;cordon + drain &#36;{node.name}&#96;);
    for (const pod of [...node.pods]) {
      const w = workloads(docs).find((x) =&gt; x.metadata.name === pod.app);
      const pdb = docs.find((d) =&gt; d.kind === 'PodDisruptionBudget' &amp;&amp; d.spec.selector.matchLabels.app === pod.app);
      if (pdb &amp;&amp; allowed(pdb, healthy(pod.app), w.spec.replicas) &lt; 1) {
        log(&#96;    TỪ CHỐI đuổi &#36;{pod.id}: PDB &#36;{pdb.metadata.name} cho phép 0 gián đoạn&#96;);
        return { ok: false, outages };
      }
      node.pods.splice(node.pods.indexOf(pod), 1);
      const gap = healthy(pod.app) === 0;
      if (gap) outages.add(pod.app);
      const to = place(pod, nodes, room);
      if (!to) pending.push(pod);
      log(&#96;    đuổi &#36;{pod.id} → &#36;{to ? to.name : 'Pending (hết chỗ)'}&#36;{gap ? '   (!) 0 bản sẵn sàng trong lúc dời' : ''}&#96;);
    }
    node.cordon = false;
    log(&#96;    nâng xong &#36;{node.name}, uncordon&#96;);
    retry();
  }
  return { ok: pending.length === 0, outages };
}</code></pre>
<p><code>chay/k8s-10-5-lab/01-doc.mjs</code></p>
<pre><code class="language-javascript">// Read both folders, then let client-side kubectl generate a quota to compare
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

for (const name of ['starter', 'solution']) {
  const { docs } = load(name);
  console.log(&#96;&#36;{name}/labflow.yaml: &#36;{docs.length} đối tượng&#96;);
  console.log('  ' + docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('&#92;n  '));
}
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...a) =&gt; execFileSync('kubectl', a, { env, encoding: 'utf8' }).trim();
console.log('&#92;n$ kubectl create quota ... --dry-run=client -o yaml');
console.log(kubectl('create', 'quota', 'ngan-sach', '-n', 'labflow-lab10',
  '--hard=pods=12,requests.cpu=2200m,requests.memory=5Gi,limits.memory=5Gi', '--dry-run=client', '-o', 'yaml'));
console.log('&#92;n$ kubectl version --client');
console.log(kubectl('version', '--client'));</code></pre>
<p><code>chay/k8s-10-5-lab/02-tinh.mjs</code></p>
<pre><code class="language-javascript">// Cluster size, monthly bill, version calendar — from &lt;folder&gt;/labflow.yaml and ho-so.yaml
import { load, roomOf, workloads, requestOf, containerOf, total, nodesNeeded, bill, sum, SUPPORT, day, BILL_KEYS } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
console.log(&#96;PHÉP TÍNH ƯỚC LƯỢNG (&#36;{name}) — giá và giờ công là giả định trong ho-so.yaml&#96;);
const room = roomOf(hs);
console.log(&#96;mỗi node còn cho app: &#36;{room.cpu}m CPU, &#36;{room.mem}Mi RAM&#96;);
for (const w of workloads(docs)) {
  const r = requestOf(w);
  const note = containerOf(w).resources?.requests ? '' : '   (!) không khai requests: tính thành 0';
  console.log(&#96;  &#36;{w.metadata.name.padEnd(9)}x&#36;{w.spec.replicas}  &#36;{String(r.cpu).padStart(4)}m &#36;{String(r.mem).padStart(5)}Mi&#36;{note}&#96;);
}
const t = total(docs);
const vua = nodesNeeded(docs, hs);
console.log(&#96;cả app xin: &#36;{t.cpu}m CPU, &#36;{t.mem}Mi RAM, &#36;{t.pods} Pod&#96;);
console.log(&#96;vừa đủ chỗ &#36;{vua} node, chịu mất &#36;{hs.chiuMatNode} node cần &#36;{vua + hs.chiuMatNode}; hồ sơ ghi &#36;{hs.soNode}&#96;);

const b = bill(hs);
for (const [k, ten] of [['vps', 'Compose + 1 VPS'], ['managed', 'K8s managed']]) {
  console.log(&#96;&#92;n&#36;{ten} (USD/tháng)&#96;);
  for (const [dong, tien] of b[k]) console.log(&#96;  &#36;{tien.toFixed(2).padStart(7)}  &#36;{dong}&#96;);
  console.log(&#96;  &#36;{sum(b[k]).toFixed(2).padStart(7)}  TỔNG&#96;);
}
console.log(&#96;&#92;nchênh: managed hơn VPS &#36;{(sum(b.managed) - sum(b.vps)).toFixed(2)} USD/tháng&#96;);
const thieu = BILL_KEYS.filter((k) =&gt; hs.gia[k] === undefined);
if (thieu.length) console.log('(!) hồ sơ thiếu giá: ' + thieu.join(', ') + ' — đang tính thành 0');

const het = SUPPORT[hs.cum.phienBan];
const left = het &amp;&amp; Math.round((new Date(het) - new Date(day(hs.homNay))) / 86400000);
console.log(&#96;&#92;ncụm &#36;{hs.cum.phienBan}: &#36;{het ? &#96;hết hỗ trợ &#36;{het}, còn &#36;{left} ngày&#96; : 'KHÔNG còn trong ba bản được duy trì'}&#96;);</code></pre>
<p><code>chay/k8s-10-5-lab/03-drain.mjs</code></p>
<pre><code class="language-javascript">// Rehearse a node upgrade before the real one
import { load, drill } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
if (process.env.SO_NODE) hs.soNode = Number(process.env.SO_NODE);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions');
console.log(&#96;&#36;{name}, &#36;{hs.soNode} node&#96;);
const r = drill(docs, hs, console.log);
console.log(r.ok ? 'KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại' : 'KẾT QUẢ: KẸT — chưa được nâng production');
if (r.outages.size) console.log('từng có lúc 0 bản sẵn sàng: ' + [...r.outages].join(', '));</code></pre>
<p><code>chay/k8s-10-5-lab/04-cham.mjs</code></p>
<pre><code class="language-javascript">// Grades the first 8 rubric points. Rules of THIS LAB, not of Kubernetes
import { load, workloads, containerOf, requestOf, mCPU, MiB, total, nodesNeeded, drill, BILL_KEYS, SUPPORT, day, minor } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
const ws = workloads(docs);
const deps = ws.filter((w) =&gt; w.kind === 'Deployment');
const of = (kind) =&gt; docs.filter((d) =&gt; d.kind === kind);
const checks = [];
const check = (id, ten, errors) =&gt; checks.push({ id, ten, errors });

check('C1', 'manifest gọn gàng', ws.flatMap((w) =&gt; {
  const c = containerOf(w), n = w.metadata.name, e = [];
  if (!c.resources?.requests?.cpu || !c.resources?.requests?.memory || !c.resources?.limits?.memory) e.push(&#96;&#36;{n}: thiếu requests/limits&#96;);
  if (!c.image.includes(':') || c.image.endsWith(':latest')) e.push(&#96;&#36;{n}: ảnh chưa ghim tag&#96;);
  for (const v of c.env ?? []) if (/PASSWORD|SECRET|TOKEN/.test(v.name) &amp;&amp; v.value !== undefined) e.push(&#96;&#36;{n}: &#36;{v.name} viết thẳng&#96;);
  return e;
}));
check('C2', 'api, web có ≥ 2 bản', deps.filter((d) =&gt; ['api', 'web'].includes(d.metadata.name) &amp;&amp; d.spec.replicas &lt; 2)
  .map((d) =&gt; &#96;&#36;{d.metadata.name}: replicas &#36;{d.spec.replicas}&#96;));
check('C3', 'PDB bảo vệ mà không khoá cửa', ['api', 'web'].flatMap((app) =&gt; {
  const pdb = of('PodDisruptionBudget').find((p) =&gt; p.spec.selector.matchLabels.app === app);
  if (!pdb) return [&#96;&#36;{app}: chưa có PDB&#96;];
  const n = deps.find((d) =&gt; d.metadata.name === app).spec.replicas;
  const free = pdb.spec.minAvailable !== undefined ? n - pdb.spec.minAvailable : pdb.spec.maxUnavailable;
  return free &lt; 1 ? [&#96;&#36;{app}: PDB cho phép 0 gián đoạn&#96;] : [];
}));
const need = nodesNeeded(docs, hs) + hs.chiuMatNode;
check('C4', 'số node đúng N+1', hs.soNode &lt; need || hs.soNode &gt; need + 1 ? [&#96;hồ sơ ghi &#36;{hs.soNode}, phép tính ra &#36;{need}&#96;] : []);

// During a rolling update a Deployment adds ceil(25%) Pods; the quota must hold them
const surge = (w) =&gt; (w.kind === 'Deployment' &amp;&amp; w.spec.strategy?.type !== 'Recreate' ? Math.ceil(w.spec.replicas * 0.25) : 0);
const peak = ws.reduce((s, w) =&gt; {
  const n = w.spec.replicas + surge(w), r = requestOf(w);
  s.pods += n; s['requests.cpu'] += n * r.cpu; s['requests.memory'] += n * r.mem;
  s['limits.memory'] += n * MiB(containerOf(w).resources?.limits?.memory);
  return s;
}, { pods: 0, 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 });
const quota = of('ResourceQuota')[0];
check('C5', 'quota chứa được lúc cập nhật', !quota ? ['chưa có ResourceQuota'] : Object.entries(peak).flatMap(([k, v]) =&gt; {
  const raw = quota.spec.hard[k];
  if (raw === undefined) return [&#96;thiếu &#36;{k}&#96;];
  const hard = k === 'pods' ? Number(raw) : k === 'requests.cpu' ? mCPU(raw) : MiB(raw);
  if (hard &lt; v) return [&#96;&#36;{k}: trần &#36;{hard} &lt; đỉnh &#36;{v}&#96;];
  return hard &gt; 2 * v ? [&#96;&#36;{k}: trần &#36;{hard} lỏng hơn 2 lần đỉnh &#36;{v}&#96;] : [];
}));
check('C6', 'hoá đơn đủ dòng', [
  ...BILL_KEYS.filter((k) =&gt; hs.gia[k] === undefined).map((k) =&gt; &#96;thiếu giá &#36;{k}&#96;),
  ...(hs.gia.ngayDoc ? [] : ['chưa ghi ngày đọc giá']),
  ...Object.entries(hs.gioCongThang).filter(([, h]) =&gt; !(h &gt; 0)).map(([k]) =&gt; &#96;giờ công &#36;{k} = 0&#96;),
]);
const { phienBan, kubectl, nangTruocNgay } = hs.cum;
const end = SUPPORT[phienBan], plan = day(nangTruocNgay);
check('C7', 'phiên bản và lịch nâng', [
  ...(end ? [] : [&#96;cụm &#36;{phienBan} không còn được duy trì&#96;]),
  ...(Math.abs(minor(kubectl) - minor(phienBan)) &gt; 1 ? [&#96;kubectl &#36;{kubectl} lệch quá 1 bản minor&#96;] : []),
  ...(!plan ? ['chưa có ngày nâng cấp'] : end &amp;&amp; (plan &gt;= end || plan &lt;= day(hs.homNay)) ? [&#96;ngày nâng &#36;{plan} không nằm trước &#36;{end}&#96;] : []),
]);
check('C8', 'diễn tập drain đi hết', drill(docs, hs).ok ? [] : ['mô phỏng kẹt: chạy 03-drain.mjs để xem']);

console.log(&#96;Chấm &#36;{name}: &#36;{total(docs).pods} Pod, &#36;{hs.soNode} node&#96;);
let score = 0;
for (const c of checks) {
  const ok = c.errors.length === 0;
  score += ok ? 1 : 0;
  console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{c.id} &#36;{c.ten}&#96;);
  for (const e of c.errors) console.log('      ' + e);
}
console.log(&#96;MÁY CHẤM: &#36;{score}/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm&#96;);
process.exitCode = score === 8 ? 0 : 1;</code></pre>
<p>Program 01 re-reads the YAML and calls client-side kubectl (it runs locally, no cluster connection). Run it <strong>after</strong> you have created your own <code>solution/</code> folder in Station 3. This is the result on the authoring machine with the reference solution:</p>
<pre><code class="language-bash">node chay/k8s-10-5-lab/01-doc.mjs</code></pre>
<div class="out">starter/labflow.yaml: 8 đối tượng
  Namespace/labflow-lab10
  Deployment/api
  Deployment/web
  Deployment/worker
  Deployment/redis
  Service/postgres
  StatefulSet/postgres
  PodDisruptionBudget/api
solution/labflow.yaml: 10 đối tượng
  Namespace/labflow-lab10
  ResourceQuota/ngan-sach
  Deployment/api
  Deployment/web
  Deployment/worker
  Deployment/redis
  Service/postgres
  StatefulSet/postgres
  PodDisruptionBudget/api
  PodDisruptionBudget/web

$ kubectl create quota ... --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: labflow-lab10
spec:
  hard:
    limits.memory: 5Gi
    pods: "12"
    requests.cpu: 2200m
    requests.memory: 5Gi
status: {}

$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1</div>
<p>Look at the last lines: kubectl on the authoring machine is 1.34.1, a version no longer maintained. Against a 1.36 cluster it is two minor versions off, outside the supported ±1.</p>

<h3>5. Station 1 — Count machines and add up money</h3>
<pre><code class="language-bash">node chay/k8s-10-5-lab/02-tinh.mjs starter</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (starter) — giá và giờ công là giả định trong ho-so.yaml
mỗi node còn cho app: 1600m CPU, 2896Mi RAM
  api      x1   200m   384Mi
  web      x2   150m  1500Mi
  worker   x1     0m     0Mi   (!) không khai requests: tính thành 0
  redis    x1   100m   256Mi
  postgres x1   500m  1024Mi
cả app xin: 1100m CPU, 4664Mi RAM, 6 Pod
vừa đủ chỗ 2 node, chịu mất 1 node cần 3; hồ sơ ghi 2

Compose + 1 VPS (USD/tháng)
    30.00  máy
     8.00  ổ đĩa + sao lưu
     0.00  log + chỉ số
     0.00  dữ liệu ra mạng
     0.00  công người
    38.00  TỔNG

K8s managed (USD/tháng)
    73.00  control plane
    60.00  máy (node)
     0.00  load balancer
     8.00  ổ đĩa + sao lưu
     0.00  log + chỉ số
     0.00  dữ liệu ra mạng
     0.00  công người
   141.00  TỔNG

chênh: managed hơn VPS 103.00 USD/tháng
(!) hồ sơ thiếu giá: loadBalancerThang, logThang, raGB, giaMotGbRa — đang tính thành 0

cụm 1.34: KHÔNG còn trong ba bản được duy trì</div>
<p><strong>Where does the line “mỗi node còn cho app: 1600m CPU, 2896Mi RAM” (each node leaves for the app) come from?</strong> A machine with 2000m CPU and 4096Mi of memory does not give all of it to your app. The function <code>roomOf</code> takes the machine size (<code>capacity</code>) and subtracts two items declared in <code>ho-so.yaml</code>:</p>
<table><thead><tr><th>Item</th><th>CPU</th><th>Memory</th></tr></thead><tbody><tr><td>Machine size (<code>node.capacity</code>)</td><td>2000m</td><td>4096Mi</td></tr><tr><td>Minus <code>giuChoHeThong</code> (held for the system): kubelet, operating system, and the eviction threshold (when free memory drops below it, the kubelet evicts Pods)</td><td>− 200m</td><td>− 900Mi</td></tr><tr><td>Minus <code>daemonMoiNode</code> (daemons on each node): Pods of a DaemonSet, meaning system Pods that run on every node (a log collector or networking, for example)</td><td>− 200m</td><td>− 300Mi</td></tr><tr><td><strong>Left for the app</strong></td><td><strong>1600m</strong></td><td><strong>2896Mi</strong></td></tr></tbody></table>
<p>That is 2000 − 200 − 200 = 1600m and 4096 − 900 − 300 = 2896Mi. It is like renting a 40 m² kitchen where the walkway and the fuse cabinet already take a share: only the rest holds cooking tables. For example, two web replicas asking 1500Mi each need 3000Mi, more than 2896Mi, so they cannot share one node. The figures 900, 300 and 200 are assumptions of this lab; on a real cluster look at <code>kubectl describe node</code> (Allocatable already excludes the system reservation, but you still have to subtract DaemonSet Pods).</p>
<p>The programs print in Vietnamese. Read three places:</p>
<ul><li><strong>worker asks for 0.</strong> Without requests the scheduler treats it as taking no room, so the node calculation “lies” towards cheap.</li><li><strong>web asks for 1500Mi per replica.</strong> That is more than half of what one node leaves for your app. Ask: where was it measured? In this lab the solution assumes web needs only 384Mi.</li><li><strong>Several bill lines read 0.00.</strong> That is not free. Nobody filled them in.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — being happy about a small total.</strong> The starter total is low because load balancer, logs, outbound traffic and human hours are missing. Avoid it: list every line first, fill numbers later; mark an unknown line “unknown” rather than letting it silently become 0.</p></div>
<div class="callout warn"><p><strong>The end-of-support date in this lab is the upstream Kubernetes project’s.</strong> The last line of program 02 and criterion C7 read the <code>SUPPORT</code> table in <code>lib.mjs</code>; for a 1.36 cluster it is 28/06/2027. EKS, GKE and AKS keep their own calendars, so a managed dossier must look up the calendar of the provider you actually pick (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>) and record that date. Past standard support, depending on provider and settings, you may be charged for extended support or have the cluster upgraded automatically. For example, according to lesson 10.1 (read 9 December 2026), EKS charges USD 0.10 per cluster per hour in standard support and USD 0.60 in extended support.</p></div>

<h3>6. Station 2 — Rehearse a node upgrade</h3>
<p>The order for upgrading a cluster is <strong>control plane first, nodes after</strong>. This station rehearses the node part, in the case with <strong>no surge node</strong> (a temporary extra node): an <em>in-place</em> upgrade, where you empty a machine, upgrade that same machine and let it take Pods again. The simulation does exactly the loop below.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">cordon</span><span class="lz-d">The node takes no new Pods.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Ask to evict each Pod</span><span class="lz-d">Through the Eviction API (the polite removal request). An exhausted PDB refuses.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Replacement finds a home</span><span class="lz-d">Runs if a node has room, otherwise Pending.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Upgrade, uncordon</span><span class="lz-d">The node returns, waiting Pods are placed. Next node.</span></div></div>
<p><strong>Do not conclude that EKS, GKE and AKS upgrade exactly like this.</strong> A managed node group usually <em>replaces</em> nodes instead of fixing them in place, and can add a new node before draining an old one (surge, see <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">lesson 10.1</a>):</p>
<table><thead><tr><th>Question</th><th>This simulation (no surge)</th><th>Managed node group with surge</th></tr></thead><tbody><tr><td>Machine after the upgrade</td><td>The same machine, uncordoned</td><td>A new machine replaces the old one</td></tr><tr><td>While one node of a 2-node cluster is drained</td><td>Only 1 node takes Pods</td><td>1 old node plus the new node (surge 1)</td></tr><tr><td>PDB currently allows 0 evictions</td><td>Stuck</td><td><strong>Still stuck</strong>: surge adds room, not eviction allowance</td></tr></tbody></table>
<pre><code class="language-bash">node chay/k8s-10-5-lab/03-drain.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
starter, 2 node
  node-1[web#1 postgres#1]
  node-2[web#2 api#1 redis#1 worker#1]
cordon + drain node-1
    đuổi web#1 → Pending (hết chỗ)
    đuổi postgres#1 → Pending (hết chỗ)   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-1, uncordon
    web#1 chạy lại trên node-1
    postgres#1 chạy lại trên node-1
cordon + drain node-2
    đuổi web#2 → Pending (hết chỗ)
    TỪ CHỐI đuổi api#1: PDB api cho phép 0 gián đoạn
KẾT QUẢ: KẸT — chưa được nâng production
từng có lúc 0 bản sẵn sàng: postgres</div>
<p>Three lessons in this output. One: with 2 nodes and no surge, web has nowhere to go (surge could solve this part). Two: postgres waits too, so the database is down for the whole upgrade of that node. Three: <code>api</code> has 1 replica while its PDB demands keeping 1, so allowed evictions are 1 − 1 = 0. The upgrade stops there, and a surge node would not unblock it either.</p>
<p>The simulation <strong>keeps</strong>: a PDB refuses eviction when nothing is left, and Pods only land on nodes with enough room for their requests, following <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a>. It <strong>ignores</strong>: shutdown and start-up time, evicting several Pods at once, affinity and taints, disks tied to a zone, the real scheduler scoring. On a real cluster a refused <code>kubectl drain</code> retries until its timeout; the simulation stops at once because in this model waiting changes nothing.</p>
<div class="callout warn"><p>“If it is stuck, why not delete the PDB or force it?” You get the cluster upgraded, but you trample exactly what the PDB protected. Fix the cause: add a second replica and add spare room.</p></div>

<h3>7. Station 3 — Fix, then grade</h3>
<p>Copy <code>starter/</code> to <code>solution/</code> and edit only there. Change one idea at a time and run again.</p>
<pre><code class="language-bash">cp -r chay/k8s-10-5-lab/starter chay/k8s-10-5-lab/solution
node chay/k8s-10-5-lab/04-cham.mjs solution</code></pre>
<p>Before any change the score and errors match the starter. This is the run on <code>starter</code> (your fresh copy differs only in the name on the first line):</p>
<div class="out">Chấm starter: 6 Pod, 2 node
✗ C1 manifest gọn gàng
      api: ảnh chưa ghim tag
      worker: thiếu requests/limits
      postgres: POSTGRES_PASSWORD viết thẳng
✗ C2 api, web có ≥ 2 bản
      api: replicas 1
✗ C3 PDB bảo vệ mà không khoá cửa
      api: PDB cho phép 0 gián đoạn
      web: chưa có PDB
✗ C4 số node đúng N+1
      hồ sơ ghi 2, phép tính ra 3
✗ C5 quota chứa được lúc cập nhật
      chưa có ResourceQuota
✗ C6 hoá đơn đủ dòng
      thiếu giá loadBalancerThang
      thiếu giá logThang
      thiếu giá raGB
      thiếu giá giaMotGbRa
      chưa ghi ngày đọc giá
      giờ công vps = 0
      giờ công managed = 0
✗ C7 phiên bản và lịch nâng
      cụm 1.34 không còn được duy trì
      chưa có ngày nâng cấp
✗ C8 diễn tập drain đi hết
      mô phỏng kẹt: chạy 03-drain.mjs để xem
MÁY CHẤM: 0/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm</div>
<p>Hints in three levels. Try hard before reading the next level.</p>
<p><strong>Level 1 — direction.</strong> Fix in order: correct manifests first (C1–C3), then count machines (C4), set the ceiling (C5), and last the estimate sheet (C6, C7). Changing requests means recomputing node count and quota.</p>
<p><strong>Level 2 — where to look.</strong> C3: allowed evictions = healthy replicas − <code>minAvailable</code>. C5: default <code>maxSurge</code> is 25% rounded up, so a 2-replica Deployment sometimes runs 3 Pods. C7: see the three maintained versions in <code>SUPPORT</code> inside <code>lib.mjs</code>. Password: use <code>secretKeyRef</code> (take the value from a Secret).</p>
<p><strong>Level 3 — nearly the answer.</strong> 2 api replicas; web 384Mi; add resources to worker; add a PDB for web; 3 nodes; compute the quota on “replicas + surge” of every Deployment plus postgres; give redis <code>strategy: Recreate</code> (stop the old one before starting the new one) so there are never two redis instances holding different data.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a quota equal to current usage.</strong> With 2 replicas, 25% <code>maxUnavailable</code> rounds down to 0, so the Deployment must create a new Pod <em>before</em> removing an old one. With no headroom the new Pod is rejected and the rollout stands still. Avoid it: size the ceiling for the peak.</p></div>

<h3>8. Station 4 — Try it on your kind cluster</h3>
<p>You need the <code>labflow</code> kind cluster (1 control-plane, 2 workers) built in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">lesson 0.1</a>. It is for practising operations, not for sizing: kind nodes share your laptop's resources.</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace labflow-lab10
kubectl -n labflow-lab10 create secret generic postgres-matkhau --from-literal=password=chi-de-hoc
kubectl apply -f chay/k8s-10-5-lab/solution/labflow.yaml
kubectl -n labflow-lab10 rollout status deployment/api
kubectl -n labflow-lab10 get pods -o wide
kubectl -n labflow-lab10 get pdb
kubectl -n labflow-lab10 describe resourcequota ngan-sach</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> 7 Pods Running and READY 1/1 (the first image pull may take a few minutes); the NODE column spread over both workers; PDBs <code>api</code> and <code>web</code> with ALLOWED DISRUPTIONS 1; the quota description with Used below Hard. Apply may warn about the namespace annotation because you made it with <code>create</code>. <strong>Done when:</strong> all 7 Pods are ready.</p></div>
<div class="callout danger"><p><strong>Where an attacker looks, and how you block it.</strong></p><ul><li><strong>Git history.</strong> A password once committed in YAML (like <code>mat-khau-123</code> in the starter) can still be read from history even after the new file uses <code>secretKeyRef</code>. If it was a real password, treat it as leaked and <em>change the password</em>, in the database too (with the postgres image, editing the Secret does not change the password of already initialised data).</li><li><strong>Permission to read Secrets.</strong> A Secret value is only base64, a way of rewriting it, not encryption. Anyone allowed to <code>get secrets</code> in the namespace can read it (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">lesson 4.2</a>). Block it: grant that permission only to people and service accounts that really need it.</li><li><strong>Shell history.</strong> <code>--from-literal</code> leaves the password in your command history. Use it only for exercises with a fake password like this one; for real work load it from a file kept out of Git or from a secret manager.</li></ul></div>
<pre><code class="language-bash">kubectl drain labflow-worker --ignore-daemonsets --timeout=120s
kubectl -n labflow-lab10 get pods -o wide
kubectl uncordon labflow-worker
kubectl -n labflow-lab10 get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> node <code>labflow-worker</code> cordoned; Pods of the four Deployments moving to <code>labflow-worker2</code>; possibly a message that an eviction was refused by the PDB and retried. If the postgres data volume lives on the drained node, the postgres Pod stays Pending until you uncordon, because kind's default StorageClass provides disks located on that very node. If drain refuses because of another Pod using <code>emptyDir</code> or a leftover bare Pod from an earlier lab, read the Pod name and decide yourself; do not add force flags blindly. <strong>Done when:</strong> after uncordon all 7 Pods are ready again and you can explain where postgres went.</p></div>
<pre><code class="language-bash">kubectl -n labflow-lab10 scale deployment/web --replicas=8
kubectl -n labflow-lab10 get deployment web
kubectl -n labflow-lab10 get events --sort-by=.lastTimestamp
kubectl -n labflow-lab10 scale deployment/web --replicas=2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> web stopping at 7 of 8 replicas, and a <code>FailedCreate</code> event saying the quota is exceeded. Check by hand: 3072Mi is requested now; 5 more web Pods make 4992Mi, a sixth makes 5376Mi, above the 5120Mi ceiling. <strong>Done when:</strong> you can name which ceiling blocked that Pod (several may be exceeded at once). Clean up: <code>kubectl delete namespace labflow-lab10</code>.</p></div>

<h3>9. Station 5 — Decide, and when one VPS is still enough</h3>
<p>Fill in the <code>quyetDinh</code> (decision) block. There is no “correct” answer between VPS and managed. There is a wrong one: “big companies all use it”.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">If a machine dies, how long can you be down?</div><div class="lz-nsub">If tens of minutes to rebuild is fine, one VPS with rehearsed restores is reasonable.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Who is on call and who upgrades on schedule?</div><div class="lz-nsub">Without a named person, do not take on a cluster yet.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">How many services, how often do you deploy?</div><div class="lz-nsub">The more there are, the more manual work is saved.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Total money and work per month?</div><div class="lz-nsub">Compare under the same assumptions and date the prices.</div></div></div></div>
<p>For cuongthai.com (Docker Compose on one VPS with 6 GB RAM): keeping Compose is reasonable while one machine carries the load and a short outage is acceptable. Compare the manual work with the cluster mechanisms:</p>
<table><thead><tr><th>Real event</th><th>What a cluster stops</th><th>What it does NOT stop</th></tr></thead><tbody><tr><td>18/08/2026: backend image built wrongly, restarting forever, API returned 502 for about seven minutes</td><td>Rolling update + readiness probe keep the old version while the new one is not ready</td><td>It does not turn a broken image into a good one</td></tr><tr><td>03/07/2026: two deploy pipelines raced</td><td>A single deploy path (GitOps)</td><td>Migration (database schema change) order is still yours</td></tr><tr><td>Building on the VPS ran out of memory, exit 137</td><td>Only if the build runs as a Pod with a limit; otherwise a cluster does not solve it (requests/limits of app Pods do not bound the build)</td><td>The real fix is to build on another machine or in CI, so the VPS/cluster only pulls the image</td></tr></tbody></table>
<p>One incident elsewhere to put in your risk section: on 14/03/2023 Reddit was down for hours after upgrading a cluster from 1.23 to 1.24, because network configuration selected nodes by a label that no longer existed in the new version (see <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>). Your drain rehearsal cannot catch this class of fault. You need to try upgrades in an environment like production.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — the grader says 8/8, so the dossier is “right”.</strong> The grader only knows whether the files are consistent. It does not know whether web really runs in 384Mi, whether your prices are still true, or who is awake at 2 a.m. Avoid it: state which numbers were measured and which assumed.</p></div>

<h3>How companies do it</h3>
<ul><li>A dossier like this lives in Git and is reviewed like code. Requests come from measured metrics, not guesses.</li><li>Upgrades run on staging first, on schedule, with someone on call and a stop criterion.</li><li>Each namespace has a quota and a team that pays; costs are reviewed regularly.</li><li>Developers usually have read-only access to production; changes go through CI or GitOps, not manual <code>kubectl apply</code>.</li></ul>

<h3>10. Interviewers will ask — used to grade C10</h3>
<p><strong>Intern / fresher: “How do you upgrade nodes without the web going down?”</strong> Sample: at least 2 replicas, a correct readiness probe, a PDB that still allows eviction, spare room, drain one node at a time. <em>Follow-up:</em> why 2 replicas if there is a PDB? Because a PDB only limits evictions, it creates no extra copies. <em>Common mistake:</em> claiming a PDB protects against a sudden machine failure; it covers only voluntary disruptions.</p>
<p><strong>1–2 years: “A drain is stuck. What do you do?”</strong> Sample: read the message, check <code>kubectl get pdb -A</code>, see which Pods are Pending and why, then change replicas or add a node. <em>Follow-up:</em> why not force? Because we do not yet know what the PDB protects. <em>Common mistake:</em> deleting the PDB without telling the service owner.</p>
<p><strong>3+ years: “Convince me NOT to use Kubernetes for this project.”</strong> Sample: give service count, deploy frequency, downtime requirement, on-call people, total money and work; say what would change your mind. <em>Follow-up:</em> which wrong assumption flips the conclusion? <em>Common mistake:</em> comparing machine prices only and forgetting human work.</p>

<h3>11. Rubric (total 10)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Graded by</th></tr></thead><tbody><tr><td>C1–C3: manifests, replicas, PDB</td><td>3</td><td>Machine</td></tr><tr><td>C4–C5: node count, quota</td><td>2</td><td>Machine</td></tr><tr><td>C6–C7: bill, versions</td><td>2</td><td>Machine</td></tr><tr><td>C8: drain rehearsal</td><td>1</td><td>Machine</td></tr><tr><td>C9: decision with numbers, revisit condition, stated assumptions</td><td>1</td><td>A classmate</td></tr><tr><td>C10: oral defence of 3 questions</td><td>1</td><td>A classmate</td></tr></tbody></table>

<h3>🚀 Extra challenge</h3>
<p>Force the solution down to 2 nodes to see what N+1 buys when upgrading without surge:</p>
<pre><code class="language-bash">SO_NODE=2 node chay/k8s-10-5-lab/03-drain.mjs solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
solution, 2 node
  node-1[postgres#1 api#2 web#2]
  node-2[api#1 web#1 redis#1 worker#1]
cordon + drain node-1
    đuổi postgres#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    đuổi api#2 → node-2
    đuổi web#2 → Pending (hết chỗ)
    nâng xong node-1, uncordon
    web#2 chạy lại trên node-1
cordon + drain node-2
    đuổi api#1 → node-1
    đuổi web#1 → node-1
    đuổi redis#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi worker#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi postgres#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi api#2 → Pending (hết chỗ)
    nâng xong node-2, uncordon
    api#2 chạy lại trên node-2
KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại
từng có lúc 0 bản sẵn sàng: postgres, redis, worker</div>
<p>The simulation still finishes, but some Pods are Pending along the way: <code>web</code> or <code>api</code> runs short during the upgrade. “Not stuck” is not “no impact”. Next: (a) make <code>drill</code> print the lowest ready count of each app; (b) try a PDB with <code>maxUnavailable: 1</code>; (c) add zones to nodes and to the postgres disk, then forbid postgres from moving to another zone.</p>

<h3>✅ Reference solution (read only after you finish)</h3>
<p><code>chay/k8s-10-5-lab/solution/labflow.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata: { name: labflow-lab10 }
---
apiVersion: v1
kind: ResourceQuota
metadata: { name: ngan-sach, namespace: labflow-lab10 }
spec:
  hard:
    pods: "12"
    requests.cpu: 2200m
    requests.memory: 5Gi
    limits.memory: 5Gi
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 200m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 150m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab10 }
spec:
  replicas: 1
  strategy: { type: Recreate }
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  clusterIP: None
  selector: { app: postgres }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  serviceName: postgres
  replicas: 1
  selector: { matchLabels: { app: postgres } }
  template:
    metadata: { labels: { app: postgres } }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_PASSWORD
              valueFrom: { secretKeyRef: { name: postgres-matkhau, key: password } }
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 1Gi } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: api } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: web, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: web } }</code></pre>
<p><code>chay/k8s-10-5-lab/solution/ho-so.yaml</code></p>
<pre><code class="language-yaml"># Team dossier. EVERY price and hour is an ASSUMPTION except controlPlaneGio
# (Amazon EKS, standard support, USD/cluster/hour: pricing page read 09/12/2026)
homNay: 2026-12-09
cum: { phienBan: "1.36", kubectl: "1.36", nangTruocNgay: 2027-04-30 }
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  giuChoHeThong: { cpu: 200m, memory: 900Mi }   # kubeReserved + systemReserved + eviction threshold
  daemonMoiNode: { cpu: 200m, memory: 300Mi }
chiuMatNode: 1
soNode: 3
gia:
  ngayDoc: 2026-12-09
  controlPlaneGio: 0.10
  nodeThang: 30
  vpsThang: 30
  loadBalancerThang: 15
  oDiaThang: 8
  logThang: 10
  raGB: 100
  giaMotGbRa: 0.05
  motGioNguoi: 5
gioCongThang: { vps: 4, managed: 10 }
quyetDinh:
  chon: vps
  lyDo:
    - "managed 251 so với VPS 73 USD/tháng, hơn 178 (bảng 02, giá giả định)"
    - "giờ công giả định 10 so với 4 giờ/tháng, chưa có người trực"
  xemLaiKhi:   # thresholds chosen by the team
    - "yêu cầu ngừng tối đa dưới 15 phút và có ít nhất 2 người trực"
    - "giờ công VPS đo được từ 40 giờ/tháng trở lên (5 USD/giờ, managed vẫn 10 giờ)"</code></pre>
<p>Look at the <code>quyetDinh</code> (decision) block, written in Vietnamese. The reasons (<code>lyDo</code>) say: managed costs USD 251 against 73 for the VPS per month, 178 more; assumed human work is 10 against 4 hours per month and nobody is on call. The revisit conditions (<code>xemLaiKhi</code>) are: the maximum acceptable outage drops below 15 minutes and at least 2 people are on call; or measured VPS work reaches 40 hours per month. Each reason carries a number and each condition has a measurable threshold. The first two thresholds are <strong>chosen by the team</strong>, not Kubernetes standards. The 40 hours come from the table: the VPS costs USD 53 besides human work, so 53 + 40 × 5 = 253, above the 251 of managed (assuming managed stays at 10 hours). If prices change, recompute both reasons and thresholds.</p>
<div class="out">Chấm solution: 7 Pod, 3 node
✓ C1 manifest gọn gàng
✓ C2 api, web có ≥ 2 bản
✓ C3 PDB bảo vệ mà không khoá cửa
✓ C4 số node đúng N+1
✓ C5 quota chứa được lúc cập nhật
✓ C6 hoá đơn đủ dòng
✓ C7 phiên bản và lịch nâng
✓ C8 diễn tập drain đi hết
MÁY CHẤM: 8/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm</div>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (solution) — giá và giờ công là giả định trong ho-so.yaml
mỗi node còn cho app: 1600m CPU, 2896Mi RAM
  api      x2   200m   384Mi
  web      x2   150m   384Mi
  worker   x1   100m   256Mi
  redis    x1   100m   256Mi
  postgres x1   500m  1024Mi
cả app xin: 1400m CPU, 3072Mi RAM, 7 Pod
vừa đủ chỗ 2 node, chịu mất 1 node cần 3; hồ sơ ghi 3

Compose + 1 VPS (USD/tháng)
    30.00  máy
     8.00  ổ đĩa + sao lưu
    10.00  log + chỉ số
     5.00  dữ liệu ra mạng
    20.00  công người
    73.00  TỔNG

K8s managed (USD/tháng)
    73.00  control plane
    90.00  máy (node)
    15.00  load balancer
     8.00  ổ đĩa + sao lưu
    10.00  log + chỉ số
     5.00  dữ liệu ra mạng
    50.00  công người
   251.00  TỔNG

chênh: managed hơn VPS 178.00 USD/tháng

cụm 1.36: hết hỗ trợ 2027-06-28, còn 201 ngày</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
solution, 3 node
  node-1[postgres#1]
  node-2[api#1 web#1 redis#1]
  node-3[api#2 web#2 worker#1]
cordon + drain node-1
    đuổi postgres#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-1, uncordon
cordon + drain node-2
    đuổi api#1 → node-1
    đuổi web#1 → node-1
    đuổi redis#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi postgres#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-2, uncordon
cordon + drain node-3
    đuổi api#2 → node-2
    đuổi web#2 → node-2
    đuổi worker#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-3, uncordon
KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại
từng có lúc 0 bản sẵn sàng: postgres, redis, worker</div>
<p>Note three things. One: managed costs more than the VPS under these assumptions, so the solution picks the VPS. Someone who picks managed still earns C9 with sound reasons and numbers. Two: it is 8/8, yet <code>postgres</code>, <code>redis</code> and <code>worker</code> still drop to 0 replicas at times. They have a single copy, and more nodes do not cure that. A database that must stay up needs a managed database service or a replicated database cluster (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">lesson 5.3</a>). Three: <code>postgres</code> moves twice, because the node that received it is upgraded next.</p>

<h3>🛠 Project milestone 10 — a managed-cluster cost sheet for your topic</h3>
<p>Apply this to the topic you registered in the <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">opening lesson</a> of the “LabFlow on Kubernetes” project.</p>
<table><thead><tr><th>Topic</th><th>Easily forgotten cost</th><th>Question the dossier must answer</th></tr></thead><tbody><tr><td>LabFlow</td><td>Disk for ever-growing sensor data</td><td>How long is data kept before deletion?</td></tr><tr><td>Clinic / court booking</td><td>Spare node for peak hours</td><td>Do you need all machines outside opening hours?</td></tr><tr><td>ShopFlow</td><td>Product images going out to the Internet</td><td>Served from the cluster or from separate file storage?</td></tr><tr><td>Mini LMS</td><td>Grading worker needing much memory briefly</td><td>A Job or an always-on Deployment?</td></tr><tr><td>IoT</td><td>Logs and metrics from very many devices</td><td>Sample or keep everything?</td></tr><tr><td>Your own topic</td><td>Find one cost yourself</td><td>Ask one question and answer it</td></tr></tbody></table>
<p><strong>Deliverables:</strong> <code>ops/labflow.yaml</code> and <code>ops/ho-so.yaml</code> for your topic (reuse the lab's shape; if app names differ, edit the <code>['api', 'web']</code> list in the grader); <code>docs/chi-phi.md</code> with the two-option bill table, the source and reading date of each price, and a one-page decision.</p>
<p><strong>Done when:</strong> the grader prints 8/8 on your files; every price says “where and when it was read” or “assumption”; there is at least one measurable condition for revisiting the decision.</p>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Run <code>02-tinh.mjs starter</code> and write down three suspicious lines before reading section 5.</li><li>Run <code>03-drain.mjs starter</code> and point at the line that stops the upgrade.</li><li>Edit <code>solution/</code> until <code>04-cham.mjs solution</code> reaches 8/8.</li><li>In <code>solution/ho-so.yaml</code> (not <code>starter/</code>, where human hours are 0 so the totals would not move), change <code>motGioNguoi</code> (price of one human hour) from 5 to 25, run <code>node chay/k8s-10-5-lab/02-tinh.mjs solution</code> and write one sentence: does the decision change? Then set it back to 5.</li></ol><p><strong>Done when:</strong> step 3 prints <code>MÁY CHẤM: 8/8</code> and step 4 gives a total of <code>153.00</code> for the VPS and <code>451.00</code> for managed, with a sentence quoting both.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">Drain / cordon</span><span class="v">The two preparation steps before maintaining a node.</span></div><div class="kv"><span class="k">Eviction</span><span class="v">A Pod removal request that asks the PDB first.</span></div><div class="kv"><span class="k">PDB (disruption budget)</span><span class="v">Limits how many Pods may be evicted voluntarily at once.</span></div><div class="kv"><span class="k">N+1</span><span class="v">Enough room for the app even after losing one node.</span></div><div class="kv"><span class="k">ResourceQuota</span><span class="v">The most a namespace may request.</span></div><div class="kv"><span class="k">Version skew</span><span class="v">The allowed gap between components, such as kubectl and the API server.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Node count comes from requests and what a node can really give, plus one spare.</li><li>A bill missing lines or human hours always looks cheaper than it is.</li><li>A PDB demanding as many Pods as there are replicas locks the upgrade door.</li><li>A quota must hold the extra Pods of a rolling update.</li><li>A single-replica workload is interrupted by a drain no matter how many nodes exist.</li><li>A good decision states its assumptions and revisit condition, even when it stays on one VPS.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">The official page on drain, uncordon and how PDBs are respected.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Disruptions</span><span class="lc-sub">Voluntary versus involuntary disruptions, and which one a PDB covers.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">The ceilings you can set for a namespace.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Releases</span><span class="lc-sub">Re-check the three maintained versions and end-of-support dates before trusting the lab's numbers.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/eks/pricing/" target="_blank" rel="noopener">
  <span class="lc-ico">💵</span>
  <span class="lc-body"><span class="lc-title">Amazon EKS pricing</span><span class="lc-sub">Re-read the control plane fee and record the date in your dossier.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.5 · 🧪 Lab chương 10 + 🛠 Mốc dự án 10</span>
<h2>Đề xuất lên cụm managed chỉ đáng tin khi có phép tính, buổi diễn tập và câu trả lời “khi nào không”</h2>
<p class="lead">Trưởng nhóm hỏi: “Đưa LabFlow lên EKS hay giữ một VPS?”. Bạn không trả lời bằng cảm giác. Bạn nộp một hồ sơ gồm: cần mấy máy, tốn bao nhiêu một tháng, nâng cấp node có kẹt không, và quyết định kèm lý do.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — chọn nền tảng</a> và <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — từ Compose tới Kubernetes</a>: chọn nền tảng theo việc ai phải lo tầng nào, và nhiều app không cần Kubernetes. Lab này không giảng lại. Nó bắt bạn chứng minh lựa chọn bằng tệp và con số.</p></div>
<p>Lab ghép bốn bài của chương: <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">10.1 cụm managed, nhóm node, nâng cấp</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">10.2 chi phí thật</a>, <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">10.3 phỏng vấn</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">10.4 chứng chỉ</a> (kỹ năng khớp phiên bản và tự chấm theo kết quả).</p>

<h3>1. Bối cảnh — đếm và thử trước khi ký</h3>
<p>Tình huống giả định: nhóm SWP391 của bạn làm LabFlow (app đặt phòng lab). Một bạn muốn đưa lên managed Kubernetes (cụm được quản lý: hãng đám mây trông control plane, tức bộ não của cụm, hộ bạn). Bạn ấy đã viết sẵn manifest (tệp YAML mô tả đối tượng) và một tờ ước tính. Cả hai đều có lỗi.</p>
<p>Liên tưởng đời thường: bạn sắp thuê mặt bằng mở chuỗi quán. Trước khi ký, bạn đếm cần mấy bếp, cộng đủ mọi khoản phí hằng tháng, thử chuyển bếp một lần xem có phải đóng cửa không, rồi mới quyết thuê hay giữ quán nhỏ.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Trạm 1</span><span class="lz-t">Đếm máy và tiền</span><span class="lz-d">Từ requests (mức tài nguyên Pod xin) ra số node, rồi ra hoá đơn.</span></div><div class="lz-step"><span class="lz-k">Trạm 2</span><span class="lz-t">Diễn tập nâng node</span><span class="lz-d">Mô phỏng rút từng node, xem Pod đi đâu, ai chặn.</span></div><div class="lz-step"><span class="lz-k">Trạm 3</span><span class="lz-t">Sửa và chấm</span><span class="lz-d">Sửa hai tệp YAML tới khi máy chấm đạt 8/8.</span></div><div class="lz-step"><span class="lz-k">Trạm 4</span><span class="lz-t">Thử trên kind</span><span class="lz-d">Rút một node thật, đụng trần quota thật.</span></div><div class="lz-step"><span class="lz-k">Trạm 5</span><span class="lz-t">Quyết định, bảo vệ, Mốc 10</span><span class="lz-d">Chọn VPS hay cụm, nói được lý do và điều kiện xem lại.</span></div></div>

<h3>2. Bạn đang ở đâu trong cụm</h3>
<p>Mỗi thứ bạn khai trong hồ sơ do một thành phần khác nhau xử lý. Khi nâng cấp kẹt, biết ai từ chối thì biết sửa ở đâu.</p>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">API server (cửa nhận lệnh)</span><span class="lz-v">Chặn Pod mới vượt ResourceQuota (trần tài nguyên của namespace). Trả lời “không” cho yêu cầu đuổi Pod khi PDB đã hết lượt.</span></div><div class="lz-layer"><span class="lz-k">controller manager (các vòng điều hoà)</span><span class="lz-v">Tạo Pod thay thế cho Pod bị đuổi; tính PDB còn cho đuổi mấy Pod.</span></div><div class="lz-layer"><span class="lz-k">scheduler (bộ xếp chỗ)</span><span class="lz-v">Xếp Pod thay thế theo requests. Hết chỗ thì Pod đứng Pending.</span></div><div class="lz-layer"><span class="lz-k">kubelet trên node</span><span class="lz-v">Tắt container khi Pod bị đuổi, chạy container mới, gọi readiness probe (câu hỏi “sẵn sàng nhận khách chưa”).</span></div><div class="lz-layer"><span class="lz-k">Hãng đám mây (ngoài cụm)</span><span class="lz-v">Tính tiền control plane, node, load balancer (bộ chia tải), ổ đĩa, lưu lượng; đặt hạn hỗ trợ phiên bản.</span></div></div>
<p><strong>PDB</strong> (PodDisruptionBudget, ngân sách gián đoạn) là lời dặn “khi chủ động dọn máy, luôn giữ lại ít nhất chừng này Pod”. <strong>Drain</strong> là rút hết Pod khỏi một node để bảo trì. <strong>Cordon</strong> là treo biển “không nhận Pod mới” lên node. Cả ba đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-6-4-pdb">bài 6.4</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>. Khi nâng phiên bản, thứ tự là <strong>control plane trước, node sau</strong>. Nâng node trên cụm managed thường là <em>thay máy</em>; lab này chỉ diễn tập phần node.</p>

<h3>3. Đề bài — mười yêu cầu</h3>
<p>Giữ nguyên tên, vì máy chấm đọc đúng tên: namespace (không gian tên, “phòng riêng” trong cụm) <code>labflow-lab10</code>; bốn Deployment <code>api</code>, <code>web</code>, <code>worker</code>, <code>redis</code>; một StatefulSet <code>postgres</code>; hai tệp <code>labflow.yaml</code> và <code>ho-so.yaml</code>.</p>
<table><thead><tr><th>Mã</th><th>Yêu cầu</th><th>Bài</th></tr></thead><tbody>
<tr><td>C1</td><td>Mọi container có requests CPU và RAM, có limit RAM; ảnh ghim tag cụ thể; mật khẩu không viết thẳng trong YAML</td><td>4.2, 6.2</td></tr>
<tr><td>C2</td><td><code>api</code> và <code>web</code> có ít nhất 2 bản</td><td>2.1</td></tr>
<tr><td>C3</td><td><code>api</code> và <code>web</code> có PDB, và PDB vẫn cho đuổi ít nhất 1 Pod</td><td>6.4</td></tr>
<tr><td>C4</td><td>Số node trong hồ sơ đủ N+1 (vẫn đủ chỗ khi mất một máy), không dư quá một máy</td><td>10.2</td></tr>
<tr><td>C5</td><td>Có ResourceQuota chứa được cả lúc đang cập nhật dần, nhưng không lỏng quá hai lần</td><td>10.2</td></tr>
<tr><td>C6</td><td>Hoá đơn đủ dòng, ghi ngày đọc giá, có giờ công của người</td><td>10.1, 10.2</td></tr>
<tr><td>C7</td><td>Bản Kubernetes còn được duy trì; kubectl lệch không quá một bản minor (số ở giữa, như 36 trong 1.36); có ngày nâng cấp trước hạn (máy chấm dùng lịch của dự án Kubernetes gốc, xem Trạm 1)</td><td>10.1, 10.4</td></tr>
<tr><td>C8</td><td>Diễn tập drain đi hết mọi node</td><td>10.1</td></tr>
<tr><td>C9</td><td>Quyết định VPS hay managed, ít nhất 2 lý do có số, điều kiện xem lại</td><td>10.2</td></tr>
<tr><td>C10</td><td>Trả lời miệng 3 câu hỏi ở mục 10, mỗi câu dưới 2 phút</td><td>10.3</td></tr>
</tbody></table>
<p>Các ngưỡng như “không lỏng quá hai lần” là <strong>luật của đề lab</strong> để máy chấm được, không phải quy tắc của Kubernetes.</p>

<h3>4. Mã khởi đầu — chép về máy</h3>
<p>Trạm 1 tới 3 không cần cụm. Bạn cần Node 22.18 trở lên, gói js-yaml, và kubectl cho chương trình 01. Trên Windows, gõ các lệnh trong WSL (môi trường Linux trong Windows). Các lệnh <code>node chay/…</code> đều chạy từ thư mục <code>lab-10-5</code>.</p>
<pre><code class="language-bash">mkdir -p lab-10-5/chay/k8s-10-5-lab/starter lab-10-5/tmp
cd lab-10-5
npm init -y
npm install js-yaml@4</code></pre>
<p><code>chay/k8s-10-5-lab/starter/labflow.yaml</code> — manifest bạn nhận được. Ảnh nginx và busybox chỉ đóng thế cho api, web, worker của LabFlow để cụm có thứ mà chạy.</p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata: { name: labflow-lab10 }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: nginx:latest
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 200m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 150m, memory: 1500Mi }
            limits: { memory: 1500Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  clusterIP: None
  selector: { app: postgres }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  serviceName: postgres
  replicas: 1
  selector: { matchLabels: { app: postgres } }
  template:
    metadata: { labels: { app: postgres } }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          env: [{ name: POSTGRES_PASSWORD, value: mat-khau-123 }]
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 1Gi } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: api } }</code></pre>
<p><code>chay/k8s-10-5-lab/starter/ho-so.yaml</code> — tờ ước tính. Mọi giá là giả định để tập tính, trừ phí control plane.</p>
<pre><code class="language-yaml"># Hồ sơ của nhóm. MỌI giá và giờ công là GIẢ ĐỊNH, trừ controlPlaneGio
# (Amazon EKS, hỗ trợ chuẩn, USD/cụm/giờ: trang giá đọc ngày 09/12/2026)
homNay: 2026-12-09
cum: { phienBan: "1.34", kubectl: "1.34.1", nangTruocNgay: null }
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  giuChoHeThong: { cpu: 200m, memory: 900Mi }   # kubeReserved + systemReserved + ngưỡng đuổi
  daemonMoiNode: { cpu: 200m, memory: 300Mi }
chiuMatNode: 1
soNode: 2
gia:
  ngayDoc: null
  controlPlaneGio: 0.10
  nodeThang: 30
  vpsThang: 30
  oDiaThang: 8
  motGioNguoi: 5
gioCongThang: { vps: 0, managed: 0 }
quyetDinh:
  chon: managed
  lyDo: ["công ty lớn đều dùng Kubernetes"]
  xemLaiKhi: []</code></pre>
<p><code>chay/k8s-10-5-lab/lib.mjs</code> — phần dùng chung. Đọc kỹ hai hàm <code>place</code> và <code>drill</code>: đó là toàn bộ “luật” của mô phỏng.</p>
<pre><code class="language-javascript">// Phần dùng chung: đọc manifest + hồ sơ, đổi đơn vị, tính node, hoá đơn, diễn tập drain
import fs from 'node:fs';
import path from 'node:path';
import yaml from 'js-yaml';

export const here = import.meta.dirname;
export function load(name = 'starter') {
  const dir = path.resolve(here, name);
  const read = (f) =&gt; fs.readFileSync(path.join(dir, f), 'utf8');
  const docs = yaml.loadAll(read('labflow.yaml')).filter(Boolean);
  return { docs, hs: yaml.load(read('ho-so.yaml')) };
}
export const mCPU = (s) =&gt; (String(s ?? 0).endsWith('m') ? parseFloat(s) : Number(s ?? 0) * 1000);
export const MiB = (s) =&gt; (String(s ?? 0).endsWith('Gi') ? parseFloat(s) * 1024 : parseFloat(s ?? 0));
export const workloads = (docs) =&gt; docs.filter((d) =&gt; d.kind === 'Deployment' || d.kind === 'StatefulSet');
export const containerOf = (w) =&gt; w.spec.template.spec.containers[0];
export const requestOf = (w) =&gt; {
  const r = containerOf(w).resources?.requests ?? {};
  return { cpu: mCPU(r.cpu), mem: MiB(r.memory) };
};
const podsOf = (docs) =&gt; workloads(docs).flatMap((w) =&gt;
  Array.from({ length: w.spec.replicas }, (_, i) =&gt; ({ app: w.metadata.name, id: &#96;&#36;{w.metadata.name}#&#36;{i + 1}&#96;, ...requestOf(w) })));

// Phần mỗi node còn lại cho app của bạn
export const roomOf = (hs) =&gt; {
  const n = hs.node;
  return {
    cpu: mCPU(n.capacity.cpu) - mCPU(n.giuChoHeThong.cpu) - mCPU(n.daemonMoiNode.cpu),
    mem: MiB(n.capacity.memory) - MiB(n.giuChoHeThong.memory) - MiB(n.daemonMoiNode.memory),
  };
};

// Đặt một Pod: node chưa bị cordon, còn đủ chỗ; ưu tiên node ít Pod cùng app, rồi node rảnh RAM nhất
function place(pod, nodes, room) {
  const free = (n, k) =&gt; room[k] - n.pods.reduce((s, p) =&gt; s + p[k], 0);
  const same = (n) =&gt; n.pods.filter((p) =&gt; p.app === pod.app).length;
  const fit = nodes.filter((n) =&gt; !n.cordon &amp;&amp; free(n, 'cpu') &gt;= pod.cpu &amp;&amp; free(n, 'mem') &gt;= pod.mem)
    .sort((a, b) =&gt; same(a) - same(b) || free(b, 'mem') - free(a, 'mem'));
  if (fit[0]) fit[0].pods.push(pod);
  return fit[0];
}
const newNodes = (count) =&gt; Array.from({ length: count }, (_, i) =&gt; ({ name: &#96;node-&#36;{i + 1}&#96;, cordon: false, pods: [] }));
const bigFirst = (pods) =&gt; [...pods].sort((a, b) =&gt; b.mem - a.mem || a.id.localeCompare(b.id));

export function nodesNeeded(docs, hs) {
  const room = roomOf(hs);
  for (let count = 1; count &lt;= 20; count++) {
    const nodes = newNodes(count);
    if (bigFirst(podsOf(docs)).every((p) =&gt; place(p, nodes, room))) return count;
  }
  return Infinity;
}
export const total = (docs) =&gt; podsOf(docs).reduce((s, p) =&gt; ({ pods: s.pods + 1, cpu: s.cpu + p.cpu, mem: s.mem + p.mem }), { pods: 0, cpu: 0, mem: 0 });

export const BILL_KEYS = ['loadBalancerThang', 'oDiaThang', 'logThang', 'raGB', 'giaMotGbRa'];
export function bill(hs) {
  const g = hs.gia;
  const v = (k) =&gt; g[k] ?? 0;
  const chung = [['ổ đĩa + sao lưu', v('oDiaThang')], ['log + chỉ số', v('logThang')], ['dữ liệu ra mạng', v('raGB') * v('giaMotGbRa')]];
  const cong = (k) =&gt; ['công người', hs.gioCongThang[k] * v('motGioNguoi')];
  return {
    vps: [['máy', v('vpsThang')], ...chung, cong('vps')],
    managed: [['control plane', v('controlPlaneGio') * 730], ['máy (node)', hs.soNode * v('nodeThang')],
      ['load balancer', v('loadBalancerThang')], ...chung, cong('managed')],
  };
}
export const sum = (rows) =&gt; rows.reduce((s, r) =&gt; s + r[1], 0);

// Ngày hết hỗ trợ của dự án Kubernetes gốc (kubernetes.io/releases, đọc 06/12/2026)
export const SUPPORT = { '1.35': '2027-02-28', '1.36': '2027-06-28', '1.37': '2027-10-28' };
export const day = (d) =&gt; (d ? new Date(d).toISOString().slice(0, 10) : null);
export const minor = (v) =&gt; Number(String(v).split('.')[1]);

// PDB: số Pod còn được phép đuổi lúc này
function allowed(pdb, healthy, desired) {
  if (pdb.spec.minAvailable !== undefined) return healthy - pdb.spec.minAvailable;
  return pdb.spec.maxUnavailable - (desired - healthy);
}

// Diễn tập nâng node tại chỗ: cordon → đuổi từng Pod (hỏi PDB) → nâng → uncordon
export function drill(docs, hs, log = () =&gt; {}) {
  const room = roomOf(hs);
  const nodes = newNodes(hs.soNode);
  let pending = bigFirst(podsOf(docs)).filter((p) =&gt; !place(p, nodes, room));
  const outages = new Set();
  const layout = () =&gt; nodes.map((n) =&gt; &#96;&#36;{n.name}[&#36;{n.pods.map((p) =&gt; p.id).join(' ') || 'trống'}]&#96;);
  for (const line of layout()) log('  ' + line);
  if (pending.length) {
    log('  Pending ngay từ đầu: ' + pending.map((p) =&gt; p.id).join(' '));
    return { ok: false, outages };
  }
  const healthy = (app) =&gt; nodes.flatMap((n) =&gt; n.pods).filter((p) =&gt; p.app === app).length;
  const retry = () =&gt; { pending = pending.filter((p) =&gt; { const n = place(p, nodes, room); if (n) log(&#96;    &#36;{p.id} chạy lại trên &#36;{n.name}&#96;); return !n; }); };
  for (const node of nodes) {
    node.cordon = true;
    log(&#96;cordon + drain &#36;{node.name}&#96;);
    for (const pod of [...node.pods]) {
      const w = workloads(docs).find((x) =&gt; x.metadata.name === pod.app);
      const pdb = docs.find((d) =&gt; d.kind === 'PodDisruptionBudget' &amp;&amp; d.spec.selector.matchLabels.app === pod.app);
      if (pdb &amp;&amp; allowed(pdb, healthy(pod.app), w.spec.replicas) &lt; 1) {
        log(&#96;    TỪ CHỐI đuổi &#36;{pod.id}: PDB &#36;{pdb.metadata.name} cho phép 0 gián đoạn&#96;);
        return { ok: false, outages };
      }
      node.pods.splice(node.pods.indexOf(pod), 1);
      const gap = healthy(pod.app) === 0;
      if (gap) outages.add(pod.app);
      const to = place(pod, nodes, room);
      if (!to) pending.push(pod);
      log(&#96;    đuổi &#36;{pod.id} → &#36;{to ? to.name : 'Pending (hết chỗ)'}&#36;{gap ? '   (!) 0 bản sẵn sàng trong lúc dời' : ''}&#96;);
    }
    node.cordon = false;
    log(&#96;    nâng xong &#36;{node.name}, uncordon&#96;);
    retry();
  }
  return { ok: pending.length === 0, outages };
}</code></pre>
<p><code>chay/k8s-10-5-lab/01-doc.mjs</code></p>
<pre><code class="language-javascript">// Đọc manifest của hai thư mục, rồi cho kubectl (chỉ client) sinh quota để đối chiếu
import { execFileSync } from 'node:child_process';
import { load } from './lib.mjs';

for (const name of ['starter', 'solution']) {
  const { docs } = load(name);
  console.log(&#96;&#36;{name}/labflow.yaml: &#36;{docs.length} đối tượng&#96;);
  console.log('  ' + docs.map((d) =&gt; &#96;&#36;{d.kind}/&#36;{d.metadata.name}&#96;).join('&#92;n  '));
}
const env = { ...process.env, KUBECONFIG: 'tmp/kubeconfig-trong' };
const kubectl = (...a) =&gt; execFileSync('kubectl', a, { env, encoding: 'utf8' }).trim();
console.log('&#92;n$ kubectl create quota ... --dry-run=client -o yaml');
console.log(kubectl('create', 'quota', 'ngan-sach', '-n', 'labflow-lab10',
  '--hard=pods=12,requests.cpu=2200m,requests.memory=5Gi,limits.memory=5Gi', '--dry-run=client', '-o', 'yaml'));
console.log('&#92;n$ kubectl version --client');
console.log(kubectl('version', '--client'));</code></pre>
<p><code>chay/k8s-10-5-lab/02-tinh.mjs</code></p>
<pre><code class="language-javascript">// Cỡ cụm, hoá đơn tháng, lịch phiên bản — đọc từ &lt;thư mục&gt;/labflow.yaml và ho-so.yaml
import { load, roomOf, workloads, requestOf, containerOf, total, nodesNeeded, bill, sum, SUPPORT, day, BILL_KEYS } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
console.log(&#96;PHÉP TÍNH ƯỚC LƯỢNG (&#36;{name}) — giá và giờ công là giả định trong ho-so.yaml&#96;);
const room = roomOf(hs);
console.log(&#96;mỗi node còn cho app: &#36;{room.cpu}m CPU, &#36;{room.mem}Mi RAM&#96;);
for (const w of workloads(docs)) {
  const r = requestOf(w);
  const note = containerOf(w).resources?.requests ? '' : '   (!) không khai requests: tính thành 0';
  console.log(&#96;  &#36;{w.metadata.name.padEnd(9)}x&#36;{w.spec.replicas}  &#36;{String(r.cpu).padStart(4)}m &#36;{String(r.mem).padStart(5)}Mi&#36;{note}&#96;);
}
const t = total(docs);
const vua = nodesNeeded(docs, hs);
console.log(&#96;cả app xin: &#36;{t.cpu}m CPU, &#36;{t.mem}Mi RAM, &#36;{t.pods} Pod&#96;);
console.log(&#96;vừa đủ chỗ &#36;{vua} node, chịu mất &#36;{hs.chiuMatNode} node cần &#36;{vua + hs.chiuMatNode}; hồ sơ ghi &#36;{hs.soNode}&#96;);

const b = bill(hs);
for (const [k, ten] of [['vps', 'Compose + 1 VPS'], ['managed', 'K8s managed']]) {
  console.log(&#96;&#92;n&#36;{ten} (USD/tháng)&#96;);
  for (const [dong, tien] of b[k]) console.log(&#96;  &#36;{tien.toFixed(2).padStart(7)}  &#36;{dong}&#96;);
  console.log(&#96;  &#36;{sum(b[k]).toFixed(2).padStart(7)}  TỔNG&#96;);
}
console.log(&#96;&#92;nchênh: managed hơn VPS &#36;{(sum(b.managed) - sum(b.vps)).toFixed(2)} USD/tháng&#96;);
const thieu = BILL_KEYS.filter((k) =&gt; hs.gia[k] === undefined);
if (thieu.length) console.log('(!) hồ sơ thiếu giá: ' + thieu.join(', ') + ' — đang tính thành 0');

const het = SUPPORT[hs.cum.phienBan];
const left = het &amp;&amp; Math.round((new Date(het) - new Date(day(hs.homNay))) / 86400000);
console.log(&#96;&#92;ncụm &#36;{hs.cum.phienBan}: &#36;{het ? &#96;hết hỗ trợ &#36;{het}, còn &#36;{left} ngày&#96; : 'KHÔNG còn trong ba bản được duy trì'}&#96;);</code></pre>
<p><code>chay/k8s-10-5-lab/03-drain.mjs</code></p>
<pre><code class="language-javascript">// Diễn tập nâng cấp node trước khi nâng thật
import { load, drill } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
if (process.env.SO_NODE) hs.soNode = Number(process.env.SO_NODE);
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions');
console.log(&#96;&#36;{name}, &#36;{hs.soNode} node&#96;);
const r = drill(docs, hs, console.log);
console.log(r.ok ? 'KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại' : 'KẾT QUẢ: KẸT — chưa được nâng production');
if (r.outages.size) console.log('từng có lúc 0 bản sẵn sàng: ' + [...r.outages].join(', '));</code></pre>
<p><code>chay/k8s-10-5-lab/04-cham.mjs</code></p>
<pre><code class="language-javascript">// Máy chấm 8 điểm đầu của rubric. Luật do ĐỀ LAB đặt ra, không phải luật của Kubernetes
import { load, workloads, containerOf, requestOf, mCPU, MiB, total, nodesNeeded, drill, BILL_KEYS, SUPPORT, day, minor } from './lib.mjs';

const name = process.argv[2] ?? 'starter';
const { docs, hs } = load(name);
const ws = workloads(docs);
const deps = ws.filter((w) =&gt; w.kind === 'Deployment');
const of = (kind) =&gt; docs.filter((d) =&gt; d.kind === kind);
const checks = [];
const check = (id, ten, errors) =&gt; checks.push({ id, ten, errors });

check('C1', 'manifest gọn gàng', ws.flatMap((w) =&gt; {
  const c = containerOf(w), n = w.metadata.name, e = [];
  if (!c.resources?.requests?.cpu || !c.resources?.requests?.memory || !c.resources?.limits?.memory) e.push(&#96;&#36;{n}: thiếu requests/limits&#96;);
  if (!c.image.includes(':') || c.image.endsWith(':latest')) e.push(&#96;&#36;{n}: ảnh chưa ghim tag&#96;);
  for (const v of c.env ?? []) if (/PASSWORD|SECRET|TOKEN/.test(v.name) &amp;&amp; v.value !== undefined) e.push(&#96;&#36;{n}: &#36;{v.name} viết thẳng&#96;);
  return e;
}));
check('C2', 'api, web có ≥ 2 bản', deps.filter((d) =&gt; ['api', 'web'].includes(d.metadata.name) &amp;&amp; d.spec.replicas &lt; 2)
  .map((d) =&gt; &#96;&#36;{d.metadata.name}: replicas &#36;{d.spec.replicas}&#96;));
check('C3', 'PDB bảo vệ mà không khoá cửa', ['api', 'web'].flatMap((app) =&gt; {
  const pdb = of('PodDisruptionBudget').find((p) =&gt; p.spec.selector.matchLabels.app === app);
  if (!pdb) return [&#96;&#36;{app}: chưa có PDB&#96;];
  const n = deps.find((d) =&gt; d.metadata.name === app).spec.replicas;
  const free = pdb.spec.minAvailable !== undefined ? n - pdb.spec.minAvailable : pdb.spec.maxUnavailable;
  return free &lt; 1 ? [&#96;&#36;{app}: PDB cho phép 0 gián đoạn&#96;] : [];
}));
const need = nodesNeeded(docs, hs) + hs.chiuMatNode;
check('C4', 'số node đúng N+1', hs.soNode &lt; need || hs.soNode &gt; need + 1 ? [&#96;hồ sơ ghi &#36;{hs.soNode}, phép tính ra &#36;{need}&#96;] : []);

// Lúc rolling update, Deployment được tạo dư ceil(25%) Pod; quota phải chứa nổi
const surge = (w) =&gt; (w.kind === 'Deployment' &amp;&amp; w.spec.strategy?.type !== 'Recreate' ? Math.ceil(w.spec.replicas * 0.25) : 0);
const peak = ws.reduce((s, w) =&gt; {
  const n = w.spec.replicas + surge(w), r = requestOf(w);
  s.pods += n; s['requests.cpu'] += n * r.cpu; s['requests.memory'] += n * r.mem;
  s['limits.memory'] += n * MiB(containerOf(w).resources?.limits?.memory);
  return s;
}, { pods: 0, 'requests.cpu': 0, 'requests.memory': 0, 'limits.memory': 0 });
const quota = of('ResourceQuota')[0];
check('C5', 'quota chứa được lúc cập nhật', !quota ? ['chưa có ResourceQuota'] : Object.entries(peak).flatMap(([k, v]) =&gt; {
  const raw = quota.spec.hard[k];
  if (raw === undefined) return [&#96;thiếu &#36;{k}&#96;];
  const hard = k === 'pods' ? Number(raw) : k === 'requests.cpu' ? mCPU(raw) : MiB(raw);
  if (hard &lt; v) return [&#96;&#36;{k}: trần &#36;{hard} &lt; đỉnh &#36;{v}&#96;];
  return hard &gt; 2 * v ? [&#96;&#36;{k}: trần &#36;{hard} lỏng hơn 2 lần đỉnh &#36;{v}&#96;] : [];
}));
check('C6', 'hoá đơn đủ dòng', [
  ...BILL_KEYS.filter((k) =&gt; hs.gia[k] === undefined).map((k) =&gt; &#96;thiếu giá &#36;{k}&#96;),
  ...(hs.gia.ngayDoc ? [] : ['chưa ghi ngày đọc giá']),
  ...Object.entries(hs.gioCongThang).filter(([, h]) =&gt; !(h &gt; 0)).map(([k]) =&gt; &#96;giờ công &#36;{k} = 0&#96;),
]);
const { phienBan, kubectl, nangTruocNgay } = hs.cum;
const end = SUPPORT[phienBan], plan = day(nangTruocNgay);
check('C7', 'phiên bản và lịch nâng', [
  ...(end ? [] : [&#96;cụm &#36;{phienBan} không còn được duy trì&#96;]),
  ...(Math.abs(minor(kubectl) - minor(phienBan)) &gt; 1 ? [&#96;kubectl &#36;{kubectl} lệch quá 1 bản minor&#96;] : []),
  ...(!plan ? ['chưa có ngày nâng cấp'] : end &amp;&amp; (plan &gt;= end || plan &lt;= day(hs.homNay)) ? [&#96;ngày nâng &#36;{plan} không nằm trước &#36;{end}&#96;] : []),
]);
check('C8', 'diễn tập drain đi hết', drill(docs, hs).ok ? [] : ['mô phỏng kẹt: chạy 03-drain.mjs để xem']);

console.log(&#96;Chấm &#36;{name}: &#36;{total(docs).pods} Pod, &#36;{hs.soNode} node&#96;);
let score = 0;
for (const c of checks) {
  const ok = c.errors.length === 0;
  score += ok ? 1 : 0;
  console.log(&#96;&#36;{ok ? '✓' : '✗'} &#36;{c.id} &#36;{c.ten}&#96;);
  for (const e of c.errors) console.log('      ' + e);
}
console.log(&#96;MÁY CHẤM: &#36;{score}/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm&#96;);
process.exitCode = score === 8 ? 0 : 1;</code></pre>
<p>Chương trình 01 đọc lại YAML và gọi kubectl phía client (chỉ chạy trên máy, không nối cụm). Hãy chạy nó <strong>sau khi</strong> đã tạo thư mục <code>solution/</code> của bạn ở Trạm 3. Đây là kết quả trên máy soạn với bản lời giải:</p>
<pre><code class="language-bash">node chay/k8s-10-5-lab/01-doc.mjs</code></pre>
<div class="out">starter/labflow.yaml: 8 đối tượng
  Namespace/labflow-lab10
  Deployment/api
  Deployment/web
  Deployment/worker
  Deployment/redis
  Service/postgres
  StatefulSet/postgres
  PodDisruptionBudget/api
solution/labflow.yaml: 10 đối tượng
  Namespace/labflow-lab10
  ResourceQuota/ngan-sach
  Deployment/api
  Deployment/web
  Deployment/worker
  Deployment/redis
  Service/postgres
  StatefulSet/postgres
  PodDisruptionBudget/api
  PodDisruptionBudget/web

$ kubectl create quota ... --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: ngan-sach
  namespace: labflow-lab10
spec:
  hard:
    limits.memory: 5Gi
    pods: "12"
    requests.cpu: 2200m
    requests.memory: 5Gi
status: {}

$ kubectl version --client
Client Version: v1.34.1
Kustomize Version: v5.7.1</div>
<p>Để ý dòng cuối: kubectl trên máy soạn là 1.34.1, bản đã hết được duy trì. Với cụm 1.36 thì nó lệch hai bản minor, ngoài phạm vi hỗ trợ ±1.</p>

<h3>5. Trạm 1 — Đếm máy và cộng tiền</h3>
<pre><code class="language-bash">node chay/k8s-10-5-lab/02-tinh.mjs starter</code></pre>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (starter) — giá và giờ công là giả định trong ho-so.yaml
mỗi node còn cho app: 1600m CPU, 2896Mi RAM
  api      x1   200m   384Mi
  web      x2   150m  1500Mi
  worker   x1     0m     0Mi   (!) không khai requests: tính thành 0
  redis    x1   100m   256Mi
  postgres x1   500m  1024Mi
cả app xin: 1100m CPU, 4664Mi RAM, 6 Pod
vừa đủ chỗ 2 node, chịu mất 1 node cần 3; hồ sơ ghi 2

Compose + 1 VPS (USD/tháng)
    30.00  máy
     8.00  ổ đĩa + sao lưu
     0.00  log + chỉ số
     0.00  dữ liệu ra mạng
     0.00  công người
    38.00  TỔNG

K8s managed (USD/tháng)
    73.00  control plane
    60.00  máy (node)
     0.00  load balancer
     8.00  ổ đĩa + sao lưu
     0.00  log + chỉ số
     0.00  dữ liệu ra mạng
     0.00  công người
   141.00  TỔNG

chênh: managed hơn VPS 103.00 USD/tháng
(!) hồ sơ thiếu giá: loadBalancerThang, logThang, raGB, giaMotGbRa — đang tính thành 0

cụm 1.34: KHÔNG còn trong ba bản được duy trì</div>
<p><strong>Dòng “mỗi node còn cho app: 1600m CPU, 2896Mi RAM” từ đâu ra?</strong> Máy 2000m CPU, 4096Mi RAM không dành hết cho app của bạn. Hàm <code>roomOf</code> lấy cỡ máy (<code>capacity</code>) trừ hai khoản khai trong <code>ho-so.yaml</code>:</p>
<table><thead><tr><th>Khoản</th><th>CPU</th><th>RAM</th></tr></thead><tbody><tr><td>Cỡ máy (<code>node.capacity</code>)</td><td>2000m</td><td>4096Mi</td></tr><tr><td>Trừ <code>giuChoHeThong</code>: phần giữ cho kubelet, hệ điều hành, và ngưỡng đuổi (RAM trống xuống dưới mức này thì kubelet đuổi bớt Pod)</td><td>− 200m</td><td>− 900Mi</td></tr><tr><td>Trừ <code>daemonMoiNode</code>: Pod của DaemonSet, tức Pod hệ thống chạy trên mọi node (ví dụ bộ gom log, mạng)</td><td>− 200m</td><td>− 300Mi</td></tr><tr><td><strong>Còn cho app</strong></td><td><strong>1600m</strong></td><td><strong>2896Mi</strong></td></tr></tbody></table>
<p>Tức là 2000 − 200 − 200 = 1600m và 4096 − 900 − 300 = 2896Mi. Giống thuê bếp 40 m² nhưng lối đi và tủ điện đã chiếm một phần: chỉ phần còn lại mới kê được bàn nấu. Ví dụ: hai bản web xin 1500Mi là 3000Mi, lớn hơn 2896Mi, nên chúng không thể cùng nằm trên một node. Các số 900, 300, 200 là giả định của lab; trên cụm thật, xem <code>kubectl describe node</code> (mục Allocatable đã trừ phần giữ cho hệ thống, còn Pod DaemonSet bạn phải trừ tiếp).</p>
<p>Đọc output theo ba chỗ:</p>
<ul><li><strong>worker xin 0.</strong> Không khai requests thì scheduler coi như nó không chiếm chỗ. Phép tính số node vì thế “nói dối” theo hướng rẻ.</li><li><strong>web xin 1500Mi mỗi bản.</strong> Con số này chiếm hơn nửa phần dành cho app trên một node. Hãy hỏi: đo ở đâu ra? Trong lab này, lời giải giả định web chỉ cần 384Mi.</li><li><strong>Hoá đơn có nhiều dòng 0.00.</strong> Đó không phải miễn phí. Đó là chưa ai điền.</li></ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — thấy tổng nhỏ là mừng.</strong> Tổng của bản khởi đầu thấp vì thiếu load balancer, log, lưu lượng ra và giờ công. Cách tránh: liệt kê đủ dòng trước, điền số sau; dòng nào chưa biết thì ghi “chưa biết”, đừng để thành 0 mà quên.</p></div>
<div class="callout warn"><p><strong>Ngày hết hỗ trợ trong lab là của dự án Kubernetes gốc.</strong> Dòng cuối của chương trình 02 và tiêu chí C7 đọc bảng <code>SUPPORT</code> trong <code>lib.mjs</code>; với cụm 1.36 là 28/06/2027. EKS, GKE, AKS có lịch riêng, nên hồ sơ managed phải tra lịch của đúng hãng bạn chọn (<a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>) rồi ghi ngày đó vào hồ sơ. Quá hạn hỗ trợ chuẩn, tuỳ hãng và cấu hình, bạn có thể bị tính phí hỗ trợ mở rộng hoặc cụm bị tự nâng. Ví dụ theo bài 10.1 (đọc 09/12/2026): EKS thu 0,10 USD mỗi cụm mỗi giờ khi còn hỗ trợ chuẩn và 0,60 USD khi sang hỗ trợ mở rộng.</p></div>

<h3>6. Trạm 2 — Diễn tập nâng cấp node</h3>
<p>Thứ tự nâng một cụm: <strong>control plane trước, node sau</strong>. Trạm này diễn tập phần node, trong trường hợp <strong>không có node surge</strong> (node thêm tạm): nâng <em>tại chỗ</em>, tức rút một máy, nâng chính máy đó rồi cho nó nhận Pod lại. Mô phỏng làm đúng vòng lặp dưới đây.</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">1</span><span class="lz-t">cordon</span><span class="lz-d">Node không nhận Pod mới.</span></div><div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xin đuổi từng Pod</span><span class="lz-d">Qua Eviction API (đường xin đuổi lịch sự). PDB hết lượt thì bị từ chối.</span></div><div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Pod thay thế tìm chỗ</span><span class="lz-d">Còn node đủ chỗ thì chạy, không thì Pending.</span></div><div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Nâng node, uncordon</span><span class="lz-d">Node trở lại, Pod đang chờ được xếp vào. Sang node kế.</span></div></div>
<p><strong>Đừng hiểu rằng EKS, GKE, AKS nâng đúng như vậy.</strong> Nhóm node managed thường <em>thay</em> node chứ không sửa tại chỗ, và có thể thêm node mới trước khi rút node cũ (surge, xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">bài 10.1</a>):</p>
<table><thead><tr><th>Câu hỏi</th><th>Mô phỏng này (không surge)</th><th>Nhóm node managed có surge</th></tr></thead><tbody><tr><td>Máy sau khi nâng</td><td>Vẫn máy cũ, uncordon</td><td>Máy mới thay máy cũ</td></tr><tr><td>Lúc rút một node, trong cụm 2 node</td><td>Chỉ còn 1 node nhận Pod</td><td>Còn 1 node cũ và thêm node mới (surge 1)</td></tr><tr><td>PDB đang cho đuổi 0 Pod</td><td>Kẹt</td><td><strong>Vẫn kẹt</strong>: surge thêm chỗ, không thêm lượt đuổi</td></tr></tbody></table>
<pre><code class="language-bash">node chay/k8s-10-5-lab/03-drain.mjs starter</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
starter, 2 node
  node-1[web#1 postgres#1]
  node-2[web#2 api#1 redis#1 worker#1]
cordon + drain node-1
    đuổi web#1 → Pending (hết chỗ)
    đuổi postgres#1 → Pending (hết chỗ)   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-1, uncordon
    web#1 chạy lại trên node-1
    postgres#1 chạy lại trên node-1
cordon + drain node-2
    đuổi web#2 → Pending (hết chỗ)
    TỪ CHỐI đuổi api#1: PDB api cho phép 0 gián đoạn
KẾT QUẢ: KẸT — chưa được nâng production
từng có lúc 0 bản sẵn sàng: postgres</div>
<p>Có ba bài học trong output này. Một: có 2 node và không surge thì web không có chỗ để dời (surge có thể giải được chỗ này). Hai: postgres cũng đứng chờ, tức database tắt trong suốt lúc nâng node đó. Ba: <code>api</code> chỉ có 1 bản mà PDB đòi giữ 1, nên số được đuổi là 1 − 1 = 0. Buổi nâng cấp dừng tại đó, và thêm node surge cũng không gỡ được.</p>
<p>Mô phỏng <strong>giữ đúng</strong>: PDB từ chối đuổi khi hết lượt, và Pod chỉ được xếp lên node còn đủ requests, theo <a href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">Safely Drain a Node</a>. Nó <strong>bỏ qua</strong>: thời gian tắt và khởi động, việc đuổi nhiều Pod cùng lúc, affinity và taint, ổ đĩa gắn với zone (khu máy chủ), cách chấm điểm thật của scheduler. Trên cụm thật, <code>kubectl drain</code> bị từ chối thì thử lại cho tới hết thời gian chờ; mô phỏng dừng luôn vì trong mô hình này chờ thêm không đổi được gì.</p>
<div class="callout warn"><p>“Nếu kẹt thì xoá PDB hay bấm force cho xong?” Bạn nâng được cụm, nhưng đạp lên đúng thứ PDB bảo vệ. Sửa gốc: thêm bản thứ hai và thêm chỗ trống.</p></div>

<h3>7. Trạm 3 — Sửa rồi chấm</h3>
<p>Chép <code>starter/</code> thành <code>solution/</code> và chỉ sửa trong đó. Mỗi lần sửa một ý, rồi chạy lại.</p>
<pre><code class="language-bash">cp -r chay/k8s-10-5-lab/starter chay/k8s-10-5-lab/solution
node chay/k8s-10-5-lab/04-cham.mjs solution</code></pre>
<p>Lúc chưa sửa gì, điểm và lỗi giống bản khởi đầu. Đây là lần chạy với <code>starter</code> (bản vừa chép chỉ khác tên ở dòng đầu):</p>
<div class="out">Chấm starter: 6 Pod, 2 node
✗ C1 manifest gọn gàng
      api: ảnh chưa ghim tag
      worker: thiếu requests/limits
      postgres: POSTGRES_PASSWORD viết thẳng
✗ C2 api, web có ≥ 2 bản
      api: replicas 1
✗ C3 PDB bảo vệ mà không khoá cửa
      api: PDB cho phép 0 gián đoạn
      web: chưa có PDB
✗ C4 số node đúng N+1
      hồ sơ ghi 2, phép tính ra 3
✗ C5 quota chứa được lúc cập nhật
      chưa có ResourceQuota
✗ C6 hoá đơn đủ dòng
      thiếu giá loadBalancerThang
      thiếu giá logThang
      thiếu giá raGB
      thiếu giá giaMotGbRa
      chưa ghi ngày đọc giá
      giờ công vps = 0
      giờ công managed = 0
✗ C7 phiên bản và lịch nâng
      cụm 1.34 không còn được duy trì
      chưa có ngày nâng cấp
✗ C8 diễn tập drain đi hết
      mô phỏng kẹt: chạy 03-drain.mjs để xem
MÁY CHẤM: 0/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm</div>
<p>Gợi ý ba bậc. Làm hết sức rồi mới đọc bậc kế tiếp.</p>
<p><strong>Bậc 1 — hướng nghĩ.</strong> Sửa theo thứ tự: manifest đúng trước (C1–C3), rồi mới đếm máy (C4), đặt trần (C5), sau cùng là tờ ước tính (C6, C7). Đổi requests là số node và trần phải tính lại.</p>
<p><strong>Bậc 2 — chỗ cần nhìn.</strong> C3: số Pod được đuổi = số bản đang khoẻ − <code>minAvailable</code>. C5: mặc định <code>maxSurge</code> là 25%, làm tròn lên, nên Deployment 2 bản có lúc chạy 3 Pod. C7: đọc ba bản còn được duy trì trong <code>SUPPORT</code> ở <code>lib.mjs</code>. Mật khẩu: dùng <code>secretKeyRef</code> (lấy giá trị từ một Secret).</p>
<p><strong>Bậc 3 — gần lời giải.</strong> api 2 bản; web 384Mi; thêm resources cho worker; thêm PDB cho web; 3 node; quota tính trên “số bản + số dư khi cập nhật” của mọi Deployment cộng postgres; redis dùng <code>strategy: Recreate</code> (tắt cũ rồi mới bật mới) để không có lúc hai redis giữ hai bộ dữ liệu khác nhau.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — đặt quota đúng bằng mức đang dùng.</strong> Với 2 bản, <code>maxUnavailable</code> 25% làm tròn xuống thành 0, nên Deployment phải tạo Pod mới <em>trước</em> khi bỏ Pod cũ. Trần không còn chỗ thì Pod mới bị từ chối và đợt cập nhật đứng im. Cách tránh: tính trần theo lúc cao nhất.</p></div>

<h3>8. Trạm 4 — Thử trên cụm kind của bạn</h3>
<p>Cần cụm kind <code>labflow</code> (1 control-plane, 2 worker) dựng ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">bài 0.1</a>. Cụm này để tập thao tác, không dùng để định cỡ: các node kind dùng chung tài nguyên laptop.</p>
<pre><code class="language-bash">kubectl config use-context kind-labflow
kubectl create namespace labflow-lab10
kubectl -n labflow-lab10 create secret generic postgres-matkhau --from-literal=password=chi-de-hoc
kubectl apply -f chay/k8s-10-5-lab/solution/labflow.yaml
kubectl -n labflow-lab10 rollout status deployment/api
kubectl -n labflow-lab10 get pods -o wide
kubectl -n labflow-lab10 get pdb
kubectl -n labflow-lab10 describe resourcequota ngan-sach</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> 7 Pod ở trạng thái Running và READY 1/1 (kéo ảnh lần đầu có thể mất vài phút); cột NODE trải trên hai worker; PDB <code>api</code> và <code>web</code> có ALLOWED DISRUPTIONS bằng 1; phần mô tả quota có cột Used thấp hơn cột Hard. Lúc apply có thể có cảnh báo về annotation của namespace vì bạn đã tạo nó bằng lệnh <code>create</code>. <strong>Đạt khi:</strong> cả 7 Pod sẵn sàng.</p></div>
<div class="callout danger"><p><strong>Kẻ xấu nhìn vào đâu, và bạn chặn thế nào.</strong></p><ul><li><strong>Lịch sử Git.</strong> Mật khẩu từng commit trong YAML (như <code>mat-khau-123</code> ở bản khởi đầu) vẫn đọc được trong lịch sử dù tệp mới đã dùng <code>secretKeyRef</code>. Nếu đó là mật khẩu thật: coi như đã lộ và phải <em>đổi mật khẩu</em>, đổi cả trong database (với ảnh postgres, sửa Secret không tự đổi mật khẩu của dữ liệu đã khởi tạo).</li><li><strong>Quyền đọc Secret.</strong> Giá trị trong Secret chỉ là base64, một cách viết lại, không phải mã hoá. Ai có quyền <code>get secrets</code> trong namespace đều đọc được (<a href="/courses/kubernetes/learn?lessonSlug=k8s-4-2-secret">bài 4.2</a>). Chặn: chỉ cấp quyền đó cho người và service account thật sự cần.</li><li><strong>Lịch sử shell.</strong> <code>--from-literal</code> để mật khẩu nằm trong lịch sử lệnh. Chỉ dùng cho bài tập với mật khẩu giả như ở đây; việc thật thì nạp từ tệp không đưa vào Git hoặc từ trình quản lý bí mật.</li></ul></div>
<pre><code class="language-bash">kubectl drain labflow-worker --ignore-daemonsets --timeout=120s
kubectl -n labflow-lab10 get pods -o wide
kubectl uncordon labflow-worker
kubectl -n labflow-lab10 get pods -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> node <code>labflow-worker</code> bị cordon; Pod của bốn Deployment dời sang <code>labflow-worker2</code>; có thể thấy thông báo đuổi bị PDB từ chối rồi thử lại. Nếu ổ dữ liệu của postgres nằm đúng trên node bị drain, Pod postgres sẽ Pending cho tới khi uncordon, vì StorageClass mặc định của kind cấp ổ nằm trên chính node đó. Nếu drain từ chối vì Pod khác dùng <code>emptyDir</code> hay Pod lẻ còn sót từ lab trước, đọc tên Pod rồi tự quyết; đừng thêm cờ ép một cách mù quáng. <strong>Đạt khi:</strong> sau uncordon, cả 7 Pod sẵn sàng trở lại, và bạn giải thích được postgres đã đi đâu.</p></div>
<pre><code class="language-bash">kubectl -n labflow-lab10 scale deployment/web --replicas=8
kubectl -n labflow-lab10 get deployment web
kubectl -n labflow-lab10 get events --sort-by=.lastTimestamp
kubectl -n labflow-lab10 scale deployment/web --replicas=2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> web dừng ở 7 trên 8 bản, sự kiện <code>FailedCreate</code> nói vượt quota. Tự tính để kiểm: đang xin 3072Mi; thêm 5 Pod web là 4992Mi, thêm Pod thứ sáu thành 5376Mi, lớn hơn trần 5120Mi. <strong>Đạt khi:</strong> bạn chỉ ra được trần nào chặn Pod đó (có thể nhiều trần cùng vượt). Dọn: <code>kubectl delete namespace labflow-lab10</code>.</p></div>

<h3>9. Trạm 5 — Quyết định, và khi nào một VPS vẫn đủ</h3>
<p>Điền khối <code>quyetDinh</code>. Không có đáp án “đúng” cho VPS hay managed. Có đáp án sai: lý do kiểu “công ty lớn đều dùng”.</p>
<div class="lz-map"><div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Một máy hỏng thì chịu được ngừng bao lâu?</div><div class="lz-nsub">Chịu được vài chục phút để dựng lại: một VPS có sao lưu đã tập khôi phục là hợp lý.</div></div></div><div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Ai trực và ai nâng cấp theo lịch?</div><div class="lz-nsub">Không có tên người cụ thể thì chưa nên nhận một cụm.</div></div></div><div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Bao nhiêu service, deploy dày không?</div><div class="lz-nsub">Càng nhiều, việc tay bớt được càng lớn.</div></div></div><div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Tổng tiền và công mỗi tháng?</div><div class="lz-nsub">So cùng giả định, ghi ngày đọc giá.</div></div></div></div>
<p>Với cuongthai.com (Docker Compose trên một VPS 6 GB RAM): giữ Compose là hợp lý khi một máy vẫn đủ tải và chấp nhận được ngừng ngắn. Đối chiếu việc làm tay với cơ chế của cụm:</p>
<table><thead><tr><th>Chuyện thật</th><th>Cụm chặn được gì</th><th>Cụm KHÔNG chặn được</th></tr></thead><tbody><tr><td>18/08/2026: ảnh backend dựng sai, khởi động lại vô tận, API 502 khoảng bảy phút</td><td>Cập nhật dần + readiness probe giữ bản cũ khi bản mới không sẵn sàng</td><td>Không làm ảnh hỏng thành ảnh đúng</td></tr><tr><td>03/07/2026: hai quy trình deploy đua nhau</td><td>Một đường deploy duy nhất (GitOps)</td><td>Thứ tự migration (đổi schema database) vẫn do bạn</td></tr><tr><td>Build trên VPS hết RAM, exit 137</td><td>Chỉ khi build chạy thành Pod có limit; còn lại cụm không giải quyết (requests/limits của Pod app không giới hạn việc build)</td><td>Cách sửa thật là build ở máy khác hoặc CI, rồi VPS/cụm chỉ kéo ảnh</td></tr></tbody></table>
<p>Một sự cố ở nơi khác để đặt vào mục rủi ro: Reddit ngày 14/03/2023 sập nhiều giờ sau khi nâng cụm từ 1.23 lên 1.24, do cấu hình mạng chọn node theo một nhãn không còn ở bản mới (xem <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a>). Diễn tập drain của bạn không bắt được loại lỗi này. Cần thử nâng cấp ở môi trường giống production.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — máy chấm 8/8 nên hồ sơ “đúng”.</strong> Máy chấm chỉ biết tệp có nhất quán không. Nó không biết web có thật sự chạy được với 384Mi, giá bạn ghi có còn đúng, hay ai sẽ trực lúc 2 giờ sáng. Cách tránh: ghi rõ số nào đo, số nào giả định.</p></div>

<h3>Ở công ty làm thế nào</h3>
<ul><li>Hồ sơ như thế này nằm trong Git, được review như mã. Số requests lấy từ chỉ số đo được, không đoán.</li><li>Nâng cấp chạy ở staging trước, đúng lịch, có người trực và có tiêu chí dừng.</li><li>Mỗi namespace có quota và có đội chịu tiền; chi phí xem lại định kỳ.</li><li>Developer thường chỉ đọc production; thay đổi đi qua CI hoặc GitOps, không <code>kubectl apply</code> tay.</li></ul>

<h3>10. Phỏng vấn viên sẽ hỏi — dùng để chấm C10</h3>
<p><strong>Intern / fresher: “Nâng cấp node mà web không chết bằng cách nào?”</strong> Mẫu: ít nhất 2 bản, readiness probe đúng, PDB còn cho đuổi, đủ chỗ trống, drain từng node. <em>Đào sâu:</em> vì sao có PDB rồi vẫn cần 2 bản? Vì PDB chỉ giới hạn việc đuổi, không tạo thêm bản. <em>Lỗi hay gặp:</em> nói PDB bảo vệ khi máy chết đột ngột; nó chỉ áp cho gián đoạn chủ động.</p>
<p><strong>1–2 năm: “Drain kẹt, bạn làm gì?”</strong> Mẫu: đọc thông báo, xem <code>kubectl get pdb -A</code>, xem Pod nào Pending và vì sao, rồi sửa số bản hoặc thêm node. <em>Đào sâu:</em> vì sao không force? Vì ta chưa biết PDB đang bảo vệ điều gì. <em>Lỗi hay gặp:</em> xoá PDB mà không báo chủ service.</p>
<p><strong>3+ năm: “Thuyết phục tôi KHÔNG dùng Kubernetes cho dự án này.”</strong> Mẫu: nêu số service, tần suất deploy, yêu cầu ngừng, người trực, tổng tiền và công; đưa điều kiện sẽ đổi ý. <em>Đào sâu:</em> giả định nào sai thì kết luận đảo? <em>Lỗi hay gặp:</em> chỉ so tiền máy, quên công người.</p>

<h3>11. Rubric chấm (tổng 10)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Ai chấm</th></tr></thead><tbody><tr><td>C1–C3: manifest, số bản, PDB</td><td>3</td><td>Máy</td></tr><tr><td>C4–C5: số node, quota</td><td>2</td><td>Máy</td></tr><tr><td>C6–C7: hoá đơn, phiên bản</td><td>2</td><td>Máy</td></tr><tr><td>C8: diễn tập drain</td><td>1</td><td>Máy</td></tr><tr><td>C9: quyết định có số, có điều kiện xem lại, nói rõ giả định</td><td>1</td><td>Bạn học chấm chéo</td></tr><tr><td>C10: bảo vệ miệng 3 câu</td><td>1</td><td>Bạn học chấm chéo</td></tr></tbody></table>

<h3>🚀 Thử thách thêm</h3>
<p>Ép bản lời giải xuống 2 node để thấy N+1 có giá trị gì khi nâng không có surge:</p>
<pre><code class="language-bash">SO_NODE=2 node chay/k8s-10-5-lab/03-drain.mjs solution</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
solution, 2 node
  node-1[postgres#1 api#2 web#2]
  node-2[api#1 web#1 redis#1 worker#1]
cordon + drain node-1
    đuổi postgres#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    đuổi api#2 → node-2
    đuổi web#2 → Pending (hết chỗ)
    nâng xong node-1, uncordon
    web#2 chạy lại trên node-1
cordon + drain node-2
    đuổi api#1 → node-1
    đuổi web#1 → node-1
    đuổi redis#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi worker#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi postgres#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi api#2 → Pending (hết chỗ)
    nâng xong node-2, uncordon
    api#2 chạy lại trên node-2
KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại
từng có lúc 0 bản sẵn sàng: postgres, redis, worker</div>
<p>Mô phỏng vẫn báo đi hết, nhưng giữa chừng có Pod Pending: <code>web</code> hoặc <code>api</code> chạy thiếu bản trong lúc nâng. “Không kẹt” chưa phải “không ảnh hưởng”. Làm tiếp: (a) thêm vào <code>drill</code> một dòng in số bản sẵn sàng thấp nhất của mỗi app; (b) thử PDB <code>maxUnavailable: 1</code>; (c) thêm zone cho node và ổ của postgres rồi cấm postgres dời khác zone.</p>

<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p><code>chay/k8s-10-5-lab/solution/labflow.yaml</code></p>
<pre><code class="language-yaml">apiVersion: v1
kind: Namespace
metadata: { name: labflow-lab10 }
---
apiVersion: v1
kind: ResourceQuota
metadata: { name: ngan-sach, namespace: labflow-lab10 }
spec:
  hard:
    pods: "12"
    requests.cpu: 2200m
    requests.memory: 5Gi
    limits.memory: 5Gi
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: api, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: api } }
  template:
    metadata: { labels: { app: api } }
    spec:
      containers:
        - name: api
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 200m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: web, namespace: labflow-lab10 }
spec:
  replicas: 2
  selector: { matchLabels: { app: web } }
  template:
    metadata: { labels: { app: web } }
    spec:
      containers:
        - name: web
          image: nginx:1.27
          readinessProbe: { httpGet: { path: /, port: 80 } }
          resources:
            requests: { cpu: 150m, memory: 384Mi }
            limits: { memory: 384Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: worker, namespace: labflow-lab10 }
spec:
  replicas: 1
  selector: { matchLabels: { app: worker } }
  template:
    metadata: { labels: { app: worker } }
    spec:
      terminationGracePeriodSeconds: 5
      containers:
        - name: worker
          image: busybox:1.36
          command: ["sleep", "3600"]
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: apps/v1
kind: Deployment
metadata: { name: redis, namespace: labflow-lab10 }
spec:
  replicas: 1
  strategy: { type: Recreate }
  selector: { matchLabels: { app: redis } }
  template:
    metadata: { labels: { app: redis } }
    spec:
      containers:
        - name: redis
          image: redis:7.4
          resources:
            requests: { cpu: 100m, memory: 256Mi }
            limits: { memory: 256Mi }
---
apiVersion: v1
kind: Service
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  clusterIP: None
  selector: { app: postgres }
  ports: [{ port: 5432 }]
---
apiVersion: apps/v1
kind: StatefulSet
metadata: { name: postgres, namespace: labflow-lab10 }
spec:
  serviceName: postgres
  replicas: 1
  selector: { matchLabels: { app: postgres } }
  template:
    metadata: { labels: { app: postgres } }
    spec:
      containers:
        - name: postgres
          image: postgres:17
          env:
            - name: POSTGRES_PASSWORD
              valueFrom: { secretKeyRef: { name: postgres-matkhau, key: password } }
          resources:
            requests: { cpu: 500m, memory: 1Gi }
            limits: { memory: 1Gi }
          volumeMounts: [{ name: data, mountPath: /var/lib/postgresql/data }]
  volumeClaimTemplates:
    - metadata: { name: data }
      spec:
        accessModes: [ReadWriteOnce]
        resources: { requests: { storage: 1Gi } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: api, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: api } }
---
apiVersion: policy/v1
kind: PodDisruptionBudget
metadata: { name: web, namespace: labflow-lab10 }
spec:
  minAvailable: 1
  selector: { matchLabels: { app: web } }</code></pre>
<p><code>chay/k8s-10-5-lab/solution/ho-so.yaml</code></p>
<pre><code class="language-yaml"># Hồ sơ của nhóm. MỌI giá và giờ công là GIẢ ĐỊNH, trừ controlPlaneGio
# (Amazon EKS, hỗ trợ chuẩn, USD/cụm/giờ: trang giá đọc ngày 09/12/2026)
homNay: 2026-12-09
cum: { phienBan: "1.36", kubectl: "1.36", nangTruocNgay: 2027-04-30 }
node:
  capacity: { cpu: 2000m, memory: 4096Mi }
  giuChoHeThong: { cpu: 200m, memory: 900Mi }   # kubeReserved + systemReserved + ngưỡng đuổi
  daemonMoiNode: { cpu: 200m, memory: 300Mi }
chiuMatNode: 1
soNode: 3
gia:
  ngayDoc: 2026-12-09
  controlPlaneGio: 0.10
  nodeThang: 30
  vpsThang: 30
  loadBalancerThang: 15
  oDiaThang: 8
  logThang: 10
  raGB: 100
  giaMotGbRa: 0.05
  motGioNguoi: 5
gioCongThang: { vps: 4, managed: 10 }
quyetDinh:
  chon: vps
  lyDo:
    - "managed 251 so với VPS 73 USD/tháng, hơn 178 (bảng 02, giá giả định)"
    - "giờ công giả định 10 so với 4 giờ/tháng, chưa có người trực"
  xemLaiKhi:   # ngưỡng do nhóm đặt
    - "yêu cầu ngừng tối đa dưới 15 phút và có ít nhất 2 người trực"
    - "giờ công VPS đo được từ 40 giờ/tháng trở lên (5 USD/giờ, managed vẫn 10 giờ)"</code></pre>
<p>Nhìn khối <code>quyetDinh</code>: mỗi lý do mang một con số lấy từ phép tính (251 và 73 USD, hơn 178) hoặc từ giả định (10 và 4 giờ). Mỗi điều kiện xem lại có ngưỡng đo được: 15 phút ngừng, 2 người trực, 40 giờ công. Hai ngưỡng đầu là <strong>do nhóm đặt</strong>, không phải chuẩn của Kubernetes. Ngưỡng 40 giờ tính từ bảng: VPS tốn 53 USD ngoài công người, nên 53 + 40 × 5 = 253 USD, vượt 251 của managed (giả định managed vẫn 10 giờ). Đổi giá thì phải tính lại cả lý do lẫn ngưỡng.</p>
<div class="out">Chấm solution: 7 Pod, 3 node
✓ C1 manifest gọn gàng
✓ C2 api, web có ≥ 2 bản
✓ C3 PDB bảo vệ mà không khoá cửa
✓ C4 số node đúng N+1
✓ C5 quota chứa được lúc cập nhật
✓ C6 hoá đơn đủ dòng
✓ C7 phiên bản và lịch nâng
✓ C8 diễn tập drain đi hết
MÁY CHẤM: 8/8 — còn C9 (quyết định) và C10 (bảo vệ) do người chấm</div>
<div class="out">PHÉP TÍNH ƯỚC LƯỢNG (solution) — giá và giờ công là giả định trong ho-so.yaml
mỗi node còn cho app: 1600m CPU, 2896Mi RAM
  api      x2   200m   384Mi
  web      x2   150m   384Mi
  worker   x1   100m   256Mi
  redis    x1   100m   256Mi
  postgres x1   500m  1024Mi
cả app xin: 1400m CPU, 3072Mi RAM, 7 Pod
vừa đủ chỗ 2 node, chịu mất 1 node cần 3; hồ sơ ghi 3

Compose + 1 VPS (USD/tháng)
    30.00  máy
     8.00  ổ đĩa + sao lưu
    10.00  log + chỉ số
     5.00  dữ liệu ra mạng
    20.00  công người
    73.00  TỔNG

K8s managed (USD/tháng)
    73.00  control plane
    90.00  máy (node)
    15.00  load balancer
     8.00  ổ đĩa + sao lưu
    10.00  log + chỉ số
     5.00  dữ liệu ra mạng
    50.00  công người
   251.00  TỔNG

chênh: managed hơn VPS 178.00 USD/tháng

cụm 1.36: hết hỗ trợ 2027-06-28, còn 201 ngày</div>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io: Safely Drain a Node, Disruptions
solution, 3 node
  node-1[postgres#1]
  node-2[api#1 web#1 redis#1]
  node-3[api#2 web#2 worker#1]
cordon + drain node-1
    đuổi postgres#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-1, uncordon
cordon + drain node-2
    đuổi api#1 → node-1
    đuổi web#1 → node-1
    đuổi redis#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    đuổi postgres#1 → node-1   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-2, uncordon
cordon + drain node-3
    đuổi api#2 → node-2
    đuổi web#2 → node-2
    đuổi worker#1 → node-2   (!) 0 bản sẵn sàng trong lúc dời
    nâng xong node-3, uncordon
KẾT QUẢ: nâng hết các node, không Pod nào bị bỏ lại
từng có lúc 0 bản sẵn sàng: postgres, redis, worker</div>
<p>Đọc kỹ ba điều. Một: managed đắt hơn VPS trong bộ giả định này, nên lời giải chọn VPS. Người khác chọn managed vẫn được điểm C9 nếu lý do và số hợp lý. Hai: 8/8 nhưng <code>postgres</code>, <code>redis</code>, <code>worker</code> vẫn có lúc 0 bản. Chúng chỉ có một bản, và thêm node không chữa được. Database cần chạy liên tục thì dùng dịch vụ database được quản lý hoặc cụm database có bản sao (<a href="/courses/kubernetes/learn?lessonSlug=k8s-5-3-postgres">bài 5.3</a>). Ba: <code>postgres</code> bị dời hai lần, vì node nhận nó lại đến lượt nâng.</p>

<h3>🛠 Mốc dự án 10 — bảng chi phí managed cho đề tài của bạn</h3>
<p>Áp vào đề tài bạn đã đăng ký ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">bài mở đầu</a> của dự án “LabFlow lên Kubernetes”.</p>
<table><thead><tr><th>Đề tài</th><th>Khoản dễ bị quên</th><th>Câu phải trả lời trong hồ sơ</th></tr></thead><tbody><tr><td>LabFlow</td><td>Ổ đĩa cho dữ liệu cảm biến tăng dần</td><td>Giữ dữ liệu bao lâu thì xoá?</td></tr><tr><td>Đặt lịch phòng khám / sân</td><td>Node dự phòng cho giờ cao điểm</td><td>Ngoài giờ mở cửa có cần đủ máy không?</td></tr><tr><td>ShopFlow</td><td>Dữ liệu ảnh sản phẩm đi ra Internet</td><td>Ảnh phục vụ từ cụm hay từ kho tệp riêng?</td></tr><tr><td>LMS mini</td><td>Worker chấm bài cần nhiều RAM trong thời gian ngắn</td><td>Chạy bằng Job hay Deployment thường trực?</td></tr><tr><td>IoT</td><td>Log và chỉ số của rất nhiều thiết bị</td><td>Lấy mẫu hay giữ hết?</td></tr><tr><td>Đề tài tự chọn</td><td>Tự tìm một khoản</td><td>Tự đặt một câu và trả lời</td></tr></tbody></table>
<p><strong>Đầu ra nộp được:</strong> <code>ops/labflow.yaml</code> và <code>ops/ho-so.yaml</code> của đề tài bạn (chép khuôn của lab; đổi tên app thì sửa danh sách <code>['api', 'web']</code> trong máy chấm); <code>docs/chi-phi.md</code> gồm bảng hoá đơn hai phương án, nguồn và ngày đọc của từng giá, một trang quyết định.</p>
<p><strong>Đạt khi:</strong> máy chấm in 8/8 trên tệp của bạn; mỗi giá trong tài liệu có ghi “đọc ở đâu, ngày nào” hoặc chữ “giả định”; có ít nhất một điều kiện đo được để xem lại quyết định.</p>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Chạy <code>02-tinh.mjs starter</code>, ghi ra giấy ba dòng đáng ngờ trước khi đọc mục 5.</li><li>Chạy <code>03-drain.mjs starter</code>, chỉ ra dòng làm buổi nâng cấp dừng.</li><li>Sửa <code>solution/</code> tới khi <code>04-cham.mjs solution</code> đạt 8/8.</li><li>Trong <code>solution/ho-so.yaml</code> (không phải <code>starter/</code>, nơi giờ công bằng 0 nên tổng không đổi), đổi <code>motGioNguoi</code> từ 5 thành 25, chạy <code>node chay/k8s-10-5-lab/02-tinh.mjs solution</code> và viết một câu: quyết định có đổi không? Xong thì trả về 5.</li></ol><p><strong>Đạt khi:</strong> bước 3 in <code>MÁY CHẤM: 8/8</code> và bước 4 ra tổng VPS <code>153.00</code>, managed <code>451.00</code>, kèm một câu trả lời nêu hai tổng này.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">Drain / cordon (rút Pod / cấm nhận Pod mới)</span><span class="v">Hai bước chuẩn bị trước khi bảo trì một node.</span></div><div class="kv"><span class="k">Eviction (đuổi Pod có xin phép)</span><span class="v">Yêu cầu xoá Pod có hỏi PDB trước.</span></div><div class="kv"><span class="k">PDB (ngân sách gián đoạn)</span><span class="v">Giới hạn số Pod được đuổi chủ động cùng lúc.</span></div><div class="kv"><span class="k">N+1 (dư một máy)</span><span class="v">Đủ chỗ cho app kể cả khi mất một node.</span></div><div class="kv"><span class="k">ResourceQuota (trần tài nguyên)</span><span class="v">Mức tối đa một namespace được xin.</span></div><div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Khoảng cách cho phép giữa các thành phần, ví dụ kubectl và API server.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Số node tính từ requests và phần node thật sự cấp được, cộng một máy dự phòng.</li><li>Hoá đơn thiếu dòng hoặc thiếu giờ công luôn trông rẻ hơn thật.</li><li>PDB đòi giữ bằng đúng số bản sẽ khoá cửa nâng cấp.</li><li>Quota phải chứa được Pod dư lúc cập nhật dần.</li><li>Workload một bản vẫn gián đoạn khi drain, dù cụm có bao nhiêu node.</li><li>Quyết định tốt nói rõ giả định và điều kiện xem lại, kể cả khi chọn ở lại một VPS.</li></ul>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🚧</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Trang chính thức về drain, uncordon và cách PDB được tôn trọng.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/workloads/pods/disruptions/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡</span>
  <span class="lc-body"><span class="lc-title">Disruptions</span><span class="lc-sub">Phân biệt gián đoạn chủ động và bị động, PDB áp cho cái nào.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Các loại trần đặt được cho một namespace.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/" target="_blank" rel="noopener">
  <span class="lc-ico">🗓</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Releases</span><span class="lc-sub">Tra lại ba bản đang được duy trì và ngày hết hỗ trợ trước khi tin con số trong lab.</span></span>
</a>
<a class="link-card" href="https://aws.amazon.com/eks/pricing/" target="_blank" rel="noopener">
  <span class="lc-ico">💵</span>
  <span class="lc-body"><span class="lc-title">Giá Amazon EKS</span><span class="lc-sub">Đọc lại phí control plane và ghi ngày đọc vào hồ sơ.</span></span>
</a>
</div>
`,
    },
    {
      title: "10.6 — Chapter 10 quiz|||10.6 — Kiểm tra Chương 10",
      slug: "k8s-10-6-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám tình huống về cụm được quản lý, nâng node với PDB, định cỡ node và quota, câu tính HPA, StatefulSet khi mất node và thói quen luyện thi.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 10 · Lesson 10.6 · Chapter 10 Quiz</span>
<h2>Knowing Kubernetes at work means saying who does each job, what it costs and how you would check</h2>
<p class="lead">Eight situations on managed clusters, cost and capacity, interview questions and exam habits, in lesson order. You have 12 minutes; aim for at least 7/8 before <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">Lesson 11.1 — From Compose to manifests</a>, where the capstone project starts.</p>

<div class="callout ok">
<p><strong>How to take it:</strong> answer from memory, with a sheet of paper for the arithmetic and without a cluster. For each question ask three things: <em>who is responsible</em> (the provider, a component of the cluster, or you), <em>what number or object decides the outcome</em>, and <em>how you would verify it</em>. Afterwards read every explanation, including the ones you got right by guessing.</p>
</div>

<h3>Self-check before you start</h3>
<ul>
<li>I can list what a managed cluster looks after for me and what stays mine.</li>
<li>I can explain how a Pod is steered to, or kept away from, a group of nodes.</li>
<li>I can predict whether a drain (moving Pods off a node) will proceed, from replicas and the PodDisruptionBudget.</li>
<li>I can compute the number of nodes from requests, reserved resources and one spare machine.</li>
<li>I can tell a Pod that is waiting from a Pod that was never created.</li>
<li>I can work out an HPA (Horizontal Pod Autoscaler) result by hand, and say what changes when a StatefulSet loses its node.</li>
</ul>

<h3>Chapter 10 map — review the flow</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Lesson 10.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">EKS, GKE, AKS</a></span><span class="lz-d">Shared responsibility, node groups, upgrades. Questions 1–3.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">The real cost</a></span><span class="lz-d">Allocatable (what a node can really give to Pods), spare node, quota, bill. Questions 4–5.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">Interview questions</a></span><span class="lz-d">Answer with a claim, a mechanism, a check and a limit. Questions 6–7.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">CKAD and CKA</a></span><span class="lz-d">Hands-on exams: verify the result, not the feeling. Question 8.</span></div>
<div class="lz-step"><span class="lz-k">Lesson 10.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">Lab 10 and project milestone 10</a></span><span class="lz-d">Put the numbers, the drain rehearsal and the decision into one dossier.</span></div>
</div>

<h3>Where you are in the cluster</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server and etcd</span><span class="lz-v">The front door and the state store: check permission and quota, then record what is accepted.</span></div>
<div class="lz-layer"><span class="lz-k">Controller manager</span><span class="lz-v">Keeps the desired number of Pods; runs the HPA and disruption-budget loops.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler</span><span class="lz-v">Places a Pod using its requests, node labels and taints.</span></div>
<div class="lz-layer"><span class="lz-k">kubelet</span><span class="lz-v">Runs containers on its node, reports capacity and what can be allocated.</span></div>
<div class="lz-layer"><span class="lz-k">Cloud provider, outside the cluster</span><span class="lz-v">Runs the managed parts, supplies machines and disks, and sends the bill.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Trap — the most common mistake: believing that “managed” means “somebody else handles it”.</strong> The provider looks after some layers, and which ones depends on the provider and the mode you chose. Your manifests, permissions, data, requests, probes and disruption budgets remain yours. Before answering, name the owner of that job.</p>
</div>

<div class="note-ct">
<p><strong>And <code>cuongthai.com</code>?</strong> It runs Docker Compose on one VPS (virtual private server) with 6 GB of RAM, so it has no node groups, no cluster fee and no second machine to fail over to. Staying there is reasonable while one machine carries the load, a short outage is acceptable and restores have been rehearsed. A managed cluster is worth reconsidering when losing one machine must not stop the service, several teams deploy, and a named person owns upgrades.</p>
</div>

<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon EKS — Managed node groups</span><span class="lc-sub">Review who upgrades the nodes (question 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Taints and Tolerations</span><span class="lc-sub">Review how nodes repel Pods (question 2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Safely Drain a Node</span><span class="lc-sub">Review drain and disruption budgets (question 3).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Reserve Compute Resources</span><span class="lc-sub">Review what a node keeps for itself (question 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Resource Quotas</span><span class="lc-sub">Review namespace ceilings (question 5).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Horizontal Pod Autoscaling</span><span class="lc-sub">Review the replica formula (question 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/force-delete-stateful-set-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Force Delete StatefulSet Pods</span><span class="lc-sub">Read before ever forcing a deletion (question 7).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — CKAD</span><span class="lc-sub">Check the current exam format before paying.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 10 · Bài 10.6 · Kiểm tra Chương 10</span>
<h2>Biết Kubernetes để đi làm là nói được việc nào của ai, tốn bao nhiêu và kiểm bằng cách nào</h2>
<p class="lead">Tám tình huống về cụm được quản lý, chi phí và định cỡ, câu hỏi phỏng vấn và thói quen luyện thi, theo thứ tự bài. Thời gian 12 phút; hãy nhắm ít nhất 7/8 trước khi sang <a href="/courses/kubernetes/learn?lessonSlug=k8s-11-1-chuyen-doi">Bài 11.1 — Từ Compose sang manifest</a>, nơi dự án cuối khoá bắt đầu.</p>

<div class="callout ok">
<p><strong>Cách làm:</strong> trả lời bằng trí nhớ, chuẩn bị giấy để tính, không cần cụm. Mỗi câu hãy tự hỏi ba điều: <em>việc này ai chịu trách nhiệm</em> (hãng đám mây, một thành phần của cụm, hay chính bạn), <em>con số hoặc đối tượng nào quyết định kết quả</em>, và <em>bạn sẽ kiểm bằng cách nào</em>. Làm xong, đọc lời giải thích của mọi câu, kể cả câu bạn đúng nhờ đoán.</p>
</div>

<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kể được cụm được quản lý (managed cluster) lo hộ những gì và phần nào vẫn là của tôi.</li>
<li>Tôi giải thích được cách đưa một Pod tới, hoặc giữ nó khỏi, một nhóm node (máy chạy Pod).</li>
<li>Tôi đoán đúng một lần drain (rút Pod khỏi node) có đi tiếp được không, từ số bản và PDB (PodDisruptionBudget, ngân sách gián đoạn).</li>
<li>Tôi tính được số node từ requests (mức tài nguyên đăng ký), phần node giữ lại và một máy dự phòng.</li>
<li>Tôi phân biệt được Pod đang chờ với Pod chưa từng được tạo ra.</li>
<li>Tôi tính tay được kết quả của HPA (Horizontal Pod Autoscaler, bộ tự co giãn số Pod), và nói được StatefulSet khác gì khi mất node.</li>
</ul>

<h3>Mạch kiến thức Chương 10</h3>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">Bài 10.1</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-1-managed">EKS, GKE, AKS</a></span><span class="lz-d">Trách nhiệm chia đôi, nhóm node, nâng cấp. Câu 1–3.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.2</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-2-chi-phi">Chi phí thật</a></span><span class="lz-d">Allocatable (phần node thật sự cấp được cho Pod), máy dự phòng, quota (hạn mức), hoá đơn. Câu 4–5.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.3</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-3-phong-van">Câu hỏi phỏng vấn</a></span><span class="lz-d">Trả lời bằng câu chốt, cơ chế, cách kiểm và giới hạn. Câu 6–7.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.4</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-4-chung-chi">CKAD và CKA</a></span><span class="lz-d">Thi làm thật: kiểm kết quả, đừng tin cảm giác. Câu 8.</span></div>
<div class="lz-step"><span class="lz-k">Bài 10.5</span><span class="lz-t"><a href="/courses/kubernetes/learn?lessonSlug=k8s-10-5-lab">Lab 10 và mốc dự án 10</a></span><span class="lz-d">Gom con số, buổi diễn tập drain và quyết định vào một hồ sơ.</span></div>
</div>

<h3>Bạn đang ở đâu trong cụm</h3>
<div class="lz-stack">
<div class="lz-layer"><span class="lz-k">API server và etcd</span><span class="lz-v">Cửa nhận lệnh và kho trạng thái: kiểm quyền, kiểm quota, rồi ghi lại thứ được nhận.</span></div>
<div class="lz-layer"><span class="lz-k">Controller manager (các vòng điều hoà)</span><span class="lz-v">Giữ đủ số Pod mong muốn; chạy vòng lặp của HPA và của ngân sách gián đoạn.</span></div>
<div class="lz-layer"><span class="lz-k">Scheduler (bộ xếp chỗ)</span><span class="lz-v">Đặt Pod dựa trên requests, nhãn node và taint (dấu đẩy Pod ra).</span></div>
<div class="lz-layer"><span class="lz-k">kubelet (người quản lý ca trên node)</span><span class="lz-v">Chạy container trên node của nó, khai tổng tài nguyên và phần cấp được.</span></div>
<div class="lz-layer"><span class="lz-k">Hãng đám mây, ở ngoài cụm</span><span class="lz-v">Chạy phần được quản lý, cấp máy và ổ đĩa, rồi gửi hoá đơn.</span></div>
</div>

<div class="pitfall co-tieu-de">
<p><strong>Bẫy — lỗi hay gặp nhất: tưởng “managed” (được quản lý) nghĩa là “đã có người lo”.</strong> Hãng chỉ lo một số tầng, và lo tầng nào còn tuỳ hãng và chế độ bạn chọn. Manifest (tệp khai báo), quyền, dữ liệu, requests, probe (câu hỏi thăm sức khoẻ) và ngân sách gián đoạn vẫn là của bạn. Trước khi trả lời, hãy gọi tên người chịu trách nhiệm việc đó.</p>
</div>

<div class="note-ct">
<p><strong>Còn <code>cuongthai.com</code>?</strong> Nó chạy Docker Compose trên một VPS (máy chủ ảo) 6 GB RAM, nên không có nhóm node, không có phí cụm và cũng không có máy thứ hai để chuyển sang. Ở lại như vậy là hợp lý khi một máy vẫn đủ tải, chịu được gián đoạn ngắn và việc khôi phục đã được tập. Đáng xem lại chuyện lên cụm được quản lý khi mất một máy cũng không được ngừng dịch vụ, nhiều đội cùng deploy, và có một người cụ thể nhận việc nâng cấp.</p>
</div>

<a class="link-card" href="https://docs.aws.amazon.com/eks/latest/userguide/managed-node-groups.html" target="_blank" rel="noopener">
  <span class="lc-ico">☁️</span>
  <span class="lc-body"><span class="lc-title">Amazon EKS — Managed node groups</span><span class="lc-sub">Ôn ai là người nâng cấp node (câu 1).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">
  <span class="lc-ico">🚪</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Taints and Tolerations</span><span class="lc-sub">Ôn cách node đẩy Pod ra (câu 2).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Safely Drain a Node</span><span class="lc-sub">Ôn drain và ngân sách gián đoạn (câu 3).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/reserve-compute-resources/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Reserve Compute Resources</span><span class="lc-sub">Ôn phần node giữ lại cho chính nó (câu 4).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">🧾</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Resource Quotas</span><span class="lc-sub">Ôn trần tài nguyên của namespace (câu 5).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/horizontal-pod-autoscale/" target="_blank" rel="noopener">
  <span class="lc-ico">📈</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Horizontal Pod Autoscaling</span><span class="lc-sub">Ôn công thức tính số bản (câu 6).</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/run-application/force-delete-stateful-set-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Docs — Force Delete StatefulSet Pods</span><span class="lc-sub">Đọc trước khi định xoá cưỡng bức bất cứ gì (câu 7).</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-application-developer-ckad/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — CKAD</span><span class="lc-sub">Xem thể lệ thi hiện hành trước khi trả tiền.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "Your team uses Amazon EKS with a managed node group (no Auto Mode). On Monday you upgraded the control plane from 1.35 to 1.36 and it succeeded. On Wednesday, kubectl get nodes still shows 1.35 on every node. What is the right reading?|||Nhóm bạn dùng Amazon EKS (Kubernetes được quản lý của AWS) với managed node group (nhóm node do EKS quản), không bật Auto Mode. Thứ Hai bạn nâng control plane (bộ não của cụm) từ 1.35 lên 1.36, thành công. Thứ Tư, kubectl get nodes vẫn ghi 1.35 ở mọi node. Hiểu thế nào là đúng?",
            "options": [
              "AWS replaces managed nodes by itself, so wait a few more days before doing anything|||AWS tự thay node trong nhóm managed, nên cứ chờ thêm vài ngày rồi hẵng làm gì",
              "The control plane upgrade failed silently, so run the same upgrade a second time|||Việc nâng control plane đã hỏng âm thầm, nên chạy lại đúng lần nâng đó thêm lần nữa",
              "This is expected: upgrading the node group is a separate step that you must start|||Đúng như thiết kế: nâng nhóm node là một bước riêng mà bạn phải tự khởi động",
              "Restart the kubelet on each node, and it will download the new version on its own|||Khởi động lại kubelet trên từng node, nó sẽ tự tải phiên bản mới về"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Upgrading an EKS control plane does not upgrade a managed node group. AWS publishes the patched node image; you start the node group update, ideally after testing in staging and checking PodDisruptionBudgets. Nodes one minor version behind the control plane are within the supported skew, so nothing is broken yet. \"Managed\" is the tempting word: it does not mean the nodes move by themselves. Restarting a kubelet does not change its version.|||Nâng control plane của EKS không kéo managed node group lên theo. AWS ra bản ảnh node đã vá; còn bạn khởi động việc cập nhật nhóm node, tốt nhất sau khi thử ở staging (môi trường thử giống thật) và xem lại các PDB. Node thấp hơn control plane một bản minor vẫn nằm trong độ lệch được hỗ trợ, nên chưa có gì hỏng. Chữ “managed” là thứ dễ làm bạn chọn phương án chờ: nó không có nghĩa node tự đi theo. Khởi động lại kubelet (người quản lý ca trên node) không đổi được phiên bản của nó."
          },
          {
            "question": "A node pool for report jobs has the label pool=memory and the taint dedicated=memory:NoSchedule. Your report Pod has only the matching toleration. It starts, but on an ordinary node. What do you add so it runs only in that pool?|||Một nhóm node dành cho việc xử lý báo cáo có nhãn pool=memory và taint (dấu trên node để đẩy Pod ra) dedicated=memory:NoSchedule. Pod báo cáo của bạn chỉ khai toleration (sự chịu được) khớp với taint đó. Nó chạy, nhưng lại nằm trên node thường. Cần thêm gì để nó chỉ chạy trong nhóm kia?",
            "options": [
              "A nodeSelector with pool: memory, keeping the toleration that is already there|||Một nodeSelector pool: memory, và vẫn giữ toleration đang có",
              "A second toleration with operator Exists, so the pull toward that pool is stronger|||Thêm toleration thứ hai dùng operator Exists, để lực kéo về nhóm đó mạnh hơn",
              "The effect changed from NoSchedule to NoExecute on the taint of those nodes|||Đổi effect của taint trên các node đó từ NoSchedule sang NoExecute",
              "A higher memory limit, so the scheduler notices that the Pod needs a big node|||Một limit bộ nhớ cao hơn, để scheduler nhận ra Pod này cần node lớn"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "A toleration only permits a Pod to enter a tainted node; it never pulls it there. The nodeSelector (or node affinity) makes the Pod choose the pool, and the toleration lets it in: you need both. \"Another toleration\" is the common mistake. NoExecute would additionally evict running Pods that do not tolerate it, and still attracts nothing. A limit is not a way to choose nodes.|||Toleration chỉ cho phép Pod vào node có taint, không bao giờ kéo Pod về đó. nodeSelector (chọn node theo nhãn) hoặc node affinity làm Pod chọn đúng nhóm, còn toleration cho nó được vào: cần cả hai. Nghĩ rằng “thêm toleration nữa” là lỗi hay gặp nhất. NoExecute còn đuổi thêm các Pod đang chạy mà không chịu được taint, và vẫn không kéo ai về. Limit không phải cách chọn node."
          },
          {
            "question": "Deployment api has 3 healthy replicas and its PodDisruptionBudget says minAvailable: 3. A node upgrade adds one new surge node first, then every eviction of an api Pod on the old node is refused. Which change lets the drain proceed while 3 Pods stay available?|||Deployment api có 3 bản đang khoẻ, PDB (PodDisruptionBudget, ngân sách gián đoạn) ghi minAvailable: 3. Lần nâng cấp node thêm trước một node mới (surge), nhưng mọi yêu cầu đuổi Pod api khỏi node cũ đều bị từ chối. Đổi gì để drain (rút Pod khỏi node) đi tiếp mà vẫn giữ 3 Pod sẵn sàng?",
            "options": [
              "Add a second surge node, so the evicted Pods have more free room to move into|||Thêm node surge thứ hai, để Pod bị đuổi có nhiều chỗ trống hơn để dời sang",
              "Delete the api Pods by hand one after another until the old node has none left|||Tự tay xoá lần lượt các Pod api cho tới khi node cũ không còn Pod nào",
              "Raise terminationGracePeriodSeconds, so each Pod gets more time to shut down|||Tăng terminationGracePeriodSeconds, để mỗi Pod có thêm thời gian tắt",
              "Raise replicas to 4, keep minAvailable: 3, and wait for the new Pod to be Ready|||Tăng replicas lên 4, giữ minAvailable: 3, rồi chờ Pod mới Ready"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "With 3 healthy Pods and a floor of 3, zero evictions are allowed. A fourth Ready Pod makes it one. A surge node adds room, not Pods, so a second one changes nothing. Deleting Pods directly does not go through the Eviction API, so it bypasses the very protection the budget gives. A longer grace period only matters after an eviction has been accepted.|||3 Pod khoẻ mà sàn cũng là 3 thì được đuổi 0 Pod. Có Pod thứ tư Ready thì được đuổi 1. Node surge thêm chỗ chứ không thêm Pod, nên thêm cái thứ hai chẳng đổi gì. Xoá thẳng Pod không đi qua Eviction API (đường xin đuổi có hỏi PDB), tức là đạp qua đúng thứ PDB đang bảo vệ. Thời gian tắt dài hơn chỉ có ý nghĩa sau khi yêu cầu đuổi đã được chấp nhận."
          },
          {
            "question": "Assumed figures: each node has 8192Mi capacity; kubeReserved 500Mi, systemReserved 300Mi, eviction threshold 100Mi; DaemonSet Pods request 292Mi per node. You run 10 Pods requesting 1500Mi each (CPU is not the limit). How many identical nodes do you need to still fit all Pods after losing one?|||Số giả định: mỗi node có Capacity (tổng bộ nhớ) 8192Mi; kubeReserved (giữ cho Kubernetes) 500Mi, systemReserved (giữ cho hệ điều hành) 300Mi, ngưỡng đuổi 100Mi; các Pod DaemonSet (loại Pod chạy trên mọi node) trên mỗi node request tổng cộng 292Mi. Bạn chạy 10 Pod, mỗi Pod request 1500Mi (CPU không phải giới hạn). Cần mấy node giống nhau để mất một node mà vẫn đủ chỗ cho mọi Pod?",
            "options": [
              "3 nodes, which is enough to place all ten Pods|||3 node, đủ để đặt trọn mười Pod",
              "4 nodes, one more than the bare minimum that fits|||4 node, dư một so với mức tối thiểu đủ chỗ",
              "2 nodes, since 16384Mi is more than 15000Mi|||2 node, vì 16384Mi lớn hơn 15000Mi",
              "5 nodes, two spare so that upgrades are also safe|||5 node, dư hai để nâng cấp cũng an toàn"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The scheduler places Pods by what they request, not by what they actually use, so every Pod figure here is a request. For example, a Pod that requests 1500Mi but uses less still takes up the full 1500Mi when Pods are placed. Left for your app: 8192 - 500 - 300 - 100 - 292 = 7000Mi, so 4 Pods per node (a fifth would need 7500Mi). Ten Pods need 3 nodes, and surviving the loss of one (N+1) needs 4. \"3\" fits only while every node is alive. \"2\" divides total RAM and ignores both the reserved parts and the fact that a Pod cannot be split across nodes. 5 is more than the question requires.|||Scheduler xếp chỗ theo mức Pod request (đăng ký), không theo mức dùng thật, nên mọi con số về Pod ở đây đều là request. Ví dụ một Pod request 1500Mi mà đang dùng ít hơn vẫn chiếm đủ 1500Mi chỗ khi xếp. Phần còn cho app: 8192 − 500 − 300 − 100 − 292 = 7000Mi, nên mỗi node chứa 4 Pod (Pod thứ năm sẽ cần 7500Mi). Mười Pod cần 3 node; chịu mất một node (N+1, đủ cộng một) thì cần 4. “3” chỉ đủ khi node nào cũng còn sống. “2” là lấy tổng RAM chia, quên cả phần giữ lại lẫn việc một Pod không xé được ra hai node. 5 là nhiều hơn mức đề đòi."
          },
          {
            "question": "Namespace nhom-a has a ResourceQuota requests.memory: 2Gi and nothing else in it. You apply a Deployment with 6 replicas, each requesting 512Mi. kubectl apply reports success, 4 Pods run, and there is no Pending Pod. Where is the explanation?|||Namespace nhom-a có ResourceQuota (trần tài nguyên) requests.memory: 2Gi và chưa có gì khác. Bạn apply một Deployment 6 bản, mỗi bản request 512Mi. kubectl apply báo thành công, 4 Pod chạy, và không có Pod nào Pending (đang chờ). Lời giải thích nằm ở đâu?",
            "options": [
              "In the scheduler events of the two Pods that are still waiting for a free node|||Trong sự kiện của scheduler trên hai Pod đang chờ có node trống",
              "In kubectl logs --previous of the four running Pods of this Deployment|||Trong kubectl logs --previous của bốn Pod đang chạy thuộc Deployment này",
              "In the FailedCreate events of the ReplicaSet, which name the exceeded quota|||Trong sự kiện FailedCreate của ReplicaSet, nơi ghi trần nào bị vượt",
              "In kubectl describe node, because one node has probably run out of memory|||Trong kubectl describe node, vì có lẽ một node đã hết bộ nhớ"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "Four Pods use exactly 2Gi. Creating the fifth is rejected by the API server (403), so that Pod object never exists. The Deployment was accepted, and the refusal is recorded as FailedCreate on its ReplicaSet. Looking for scheduler events is the tempting choice, but a Pod that was never created cannot be Pending or reach the scheduler.|||Bốn Pod dùng đúng 2Gi. Yêu cầu tạo Pod thứ năm bị API server (cửa nhận lệnh) từ chối với mã 403, nên đối tượng Pod đó không hề tồn tại. Deployment thì đã được nhận, còn lời từ chối được ghi thành sự kiện FailedCreate ở ReplicaSet (bộ giữ đủ số Pod) của nó. Đi tìm sự kiện của scheduler là phương án dễ chọn nhầm nhất, nhưng Pod chưa được tạo thì không thể Pending, cũng không tới được tay scheduler (bộ xếp chỗ)."
          },
          {
            "question": "Interview, quick calculation: 5 Ready Pods, each with requests.cpu 200m and limits.cpu 500m, use 180m CPU on average. The HPA targets averageUtilization 60, min 2, max 10. How many replicas does it ask for?|||Câu tính nhanh khi phỏng vấn: 5 Pod Ready, mỗi Pod requests.cpu 200m và limits.cpu 500m, đang dùng trung bình 180m CPU. HPA (bộ tự co giãn số Pod) đặt averageUtilization 60, min 2, max 10. Nó muốn bao nhiêu bản?",
            "options": [
              "8 replicas, because usage is 90% of the request|||8 bản, vì mức dùng là 90% của request",
              "3 replicas, because usage is 36% of the limit|||3 bản, vì mức dùng là 36% của limit",
              "5 replicas, because the gap is within tolerance|||5 bản, vì chênh lệch còn trong dung sai",
              "10 replicas, because above target it goes to max|||10 bản, vì vượt mục tiêu thì nhảy lên max"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "Utilization is measured against requests: 180 / 200 = 90%. Then ceil(5 × 90 / 60) = ceil(7.5) = 8, where ceil rounds up (so not 7), and 8 is inside min and max. Using the limit is the most tempting error: 180 / 500 = 36% would give ceil(5 × 36 / 60) = 3. The ratio 1.5 is far outside the 0.1 tolerance, and the HPA computes a number rather than jumping to maxReplicas.|||Utilization (mức sử dụng theo %) được tính so với requests: 180 / 200 = 90%. Sau đó ceil(5 × 90 / 60) = ceil(7,5) = 8 (ceil là làm tròn lên, nên không phải 7), và 8 nằm trong min và max. Lấy limit để tính là lỗi dễ mắc nhất: 180 / 500 = 36% sẽ cho ceil(5 × 36 / 60) = 3. Tỉ lệ 1,5 vượt xa dung sai 0,1, và HPA tính ra một con số chứ không nhảy thẳng lên maxReplicas."
          },
          {
            "question": "PostgreSQL runs as a one-replica StatefulSet on a network disk. Its node has been unreachable for 30 minutes, the Pod shows Terminating and no replacement appears. What is the safe next move?|||PostgreSQL chạy bằng StatefulSet (bộ giữ Pod có tên cố định) một bản, trên ổ đĩa mạng. Node của nó mất liên lạc đã 30 phút, Pod hiện Terminating (đang xoá dở) và không thấy Pod thay thế. Bước tiếp theo nào an toàn?",
            "options": [
              "Force delete the Pod right away, since the cluster has already declared the node dead|||Xoá cưỡng bức Pod ngay, vì cụm đã tuyên bố node đó chết rồi",
              "Confirm the machine is really off, then tell the cluster so it can replace the Pod|||Xác nhận máy đã tắt thật, rồi báo cho cụm biết để nó dựng Pod thay thế",
              "Wait for the 300-second toleration again, after which the replacement is automatic|||Chờ thêm một đợt toleration 300 giây, sau đó Pod thay thế sẽ tự xuất hiện",
              "Scale the StatefulSet to 2 replicas, so the second Pod takes over the same data|||Scale StatefulSet lên 2 bản, để Pod thứ hai tiếp quản đúng dữ liệu đó"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "The cluster cannot tell a dead machine from one that only lost its network. If the old PostgreSQL is still running, a second one with the same identity can corrupt data. So a person (or a fencing mechanism) first confirms the node is shut down, then deletes the Node object, applies the node.kubernetes.io/out-of-service taint, or force deletes the Pod. Force deleting without checking is exactly the danger. The 300 seconds have long passed. Scaling to 2 does not help either: with the default OrderedReady policy, Pod number 1 is not created while Pod number 0 is not Ready; even if it were created, it would be a separate PostgreSQL (usually with its own disk through volumeClaimTemplates) that does not take over the data of Pod 0.|||Cụm không phân biệt được máy đã chết với máy chỉ đứt mạng. Nếu PostgreSQL cũ còn chạy mà dựng thêm một bản cùng danh tính, dữ liệu có thể hỏng. Vì vậy người vận hành (hoặc cơ chế cô lập máy tự động) phải xác nhận node đã tắt hẳn trước, rồi mới xoá đối tượng Node, hoặc gắn taint node.kubernetes.io/out-of-service, hoặc xoá cưỡng bức Pod. Xoá cưỡng bức khi chưa kiểm chính là chỗ nguy hiểm. 300 giây đã qua từ lâu. Scale lên 2 cũng không cứu được: với OrderedReady (tạo Pod lần lượt) mặc định, Pod số 1 không được tạo khi Pod số 0 chưa Ready; kể cả khi tạo được, nó là một PostgreSQL khác (thường có ổ riêng qua volumeClaimTemplates, khuôn xin ổ cho từng Pod), không tiếp quản dữ liệu của Pod 0."
          },
          {
            "question": "A CKAD-style practice task: \"create Deployment web with 3 replicas in namespace thi\". You run kubectl create deployment web --image=nginx:1.27 --replicas=3 -n thi --dry-run=client -o yaml, the printed YAML looks right, and you move on. What is on the cluster?|||Một việc luyện kiểu CKAD (chứng chỉ cho người viết ứng dụng): “tạo Deployment web 3 bản trong namespace thi”. Bạn gõ kubectl create deployment web --image=nginx:1.27 --replicas=3 -n thi --dry-run=client -o yaml, YAML in ra trông đúng, bạn sang việc kế. Trên cụm đang có gì?",
            "options": [
              "A Deployment web in thi with three Pods, though none of them has a probe yet|||Deployment web trong thi cùng ba Pod, chỉ là chưa Pod nào có probe",
              "A Deployment web in namespace default, since dry run ignores the -n flag|||Deployment web trong namespace default, vì dry run bỏ qua cờ -n",
              "A saved Deployment with zero Pods, waiting for you to confirm the creation|||Một Deployment đã lưu nhưng 0 Pod, đang chờ bạn xác nhận việc tạo",
              "Nothing new: you still have to save the YAML, apply it and check the result|||Chưa có gì mới: còn phải lưu YAML, apply rồi kiểm lại kết quả"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "--dry-run=client only builds the object on your machine and prints it; nothing is sent to be stored. Redirect it into a file, edit what the task asks, run kubectl apply -f, then read the state back. The printed namespace: thi shows -n was honoured, which is why the output feels finished. There is no pending-confirmation state in Kubernetes.|||--dry-run=client (chạy nháp phía máy bạn) chỉ dựng đối tượng trên máy rồi in ra; không có gì được gửi đi để lưu. Hãy ghi vào tệp, sửa theo yêu cầu, chạy kubectl apply -f, rồi đọc lại trạng thái. Dòng namespace: thi trong output cho thấy -n vẫn được dùng, nên trông như việc đã xong. Kubernetes không có trạng thái “chờ xác nhận”."
          }
        ]
      },
    },
  ],
};
