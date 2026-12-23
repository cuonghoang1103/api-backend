/**
 * kubernetes-admin-cka — Section 0 — Why administer the cluster itself / Mục 0 — Vì sao phải quản trị chính cái cụm
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-09T14:40. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Section 0 — Why administer the cluster itself|||Mục 0 — Vì sao phải quản trị chính cái cụm",
  description: "Từ người dùng cụm thành người chịu trách nhiệm cho cụm.",
  lessons: [
    {
      title: "Start here (1/2) — Cluster administration: what it is, where CKA came from, and who does this job|||Bắt đầu tại đây (1/2) — Quản trị cụm là gì, CKA ra đời thế nào, và ai làm việc này",
      slug: "cka-0-8-bat-dau-tai-day",
      type: "LESSON",
      isFreePreview: true,
      description: "Bản đồ nghề quản trị cụm Kubernetes: khác gì người dùng cụm, kỳ thi CKA từ đâu ra, tự host so với managed, chứng chỉ, quorum, nâng cấp và câu hỏi phỏng vấn — kèm demo chạy thật và dự án Cụm LabFlow.",
      // tiêu đề Gemini đề xuất (chưa dùng): Start here (1/2) — Cluster administration, where CKA came from, who does it|||Bắt đầu tại đây (1/2) — Quản trị cụm, CKA ra đời thế nào, ai làm việc này
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (1/2) · Kubernetes cluster administration</span>
<h2>You can already run apps on a cluster — now you become responsible for the cluster itself</h2>
<div class="callout warn"><p>⚠️ <strong>Video correction.</strong> The video (in Vietnamese) has not been re-recorded yet. The text of this lesson is already right; trust it where the two differ.</p><ul><li><strong>At 6:12 · 26:27</strong>, the video says: an expired client certificate, or one from the wrong CA, stops at the TLS handshake with x509, not 401.<br><strong>Correct:</strong> it is <strong>401 Unauthorized</strong>: the apiserver completes the TLS handshake and then rejects the identity. An <code>x509</code> error printed by kubectl is the other direction: kubectl does not trust the apiserver certificate.</li><li><strong>At 5:57</strong>, the video says: sending no certificate gives 401.<br><strong>Correct:</strong> kubeadm clusters allow anonymous access by default, so a request with no credentials becomes <code>system:anonymous</code> and usually gets <strong>403</strong>. A WRONG credential gives 401.</li></ul></div>
<p class="lead">In the Kubernetes course you were a tenant: you submitted a declaration and the cluster did the rest. In this course you hold the keys to the whole building — you build the cluster, upgrade it, back up the etcd ledger, renew the access badges, rescue the cluster when it breaks, and (if you wish) sit the CKA exam. This lesson draws the map: what cluster administration is, where the CKA exam comes from, how a self-built cluster differs from a managed one, who does this job, and what they are asked in interviews.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-0-8-bat-dau-tai-day/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-0-8-bat-dau-tai-day/</code>. The program text is in Vietnamese.</p></div>
<p>This is lesson 1 of 2 at the front door of the course. The next one, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">Start here (2/2)</a>, tells three control-plane disasters and how to study the course. After that, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">Lesson 0.1</a> builds the lab. This lesson does NOT re-teach Pods, Deployments, Services… — you already learned those.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Start here (1/2)</a> and <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: Kubernetes is an operating system for a herd of machines, driven by "desired state" and reconcile loops; the history from Borg (Google) to the CNCF is told there too. Here we only recall: you declare, controllers pull reality back to match. This course opens the black boxes — and shows what happens when the black box itself breaks.</p></div>

<h3>1. Two roles on one cluster: the user and the administrator</h3>
<p>Picture an office building. The <strong>cluster user</strong> is a company renting a floor: they furnish the rooms and place desks (Pods, Deployments, Services), and ask reception to call a technician when a bulb dies. The <strong>cluster administrator</strong> is the building management: they look after the foundations, power and water, lifts, access badges, the tenancy ledger and the maintenance calendar — so dozens of companies can work without touching each other's wiring.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Cluster user (the Kubernetes course)</span><span class="v">Writes manifests, deploys, reads logs, configures probes/HPA (HorizontalPodAutoscaler — adds or removes Pods with load)/Ingress. Lives in their own namespace with limited rights.</span></div>
  <div class="kv"><span class="k">Cluster administrator (this course)</span><span class="v">Builds and upgrades the control plane, looks after etcd, certificates, pod networking (CNI — the network plugin that lets Pods reach each other, see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>), scheduling, quotas and storage; debugs when the cluster itself breaks.</span></div>
  <div class="kv"><span class="k">kube-apiserver (the single reception desk)</span><span class="v">Every request goes through it: badge check (authentication), permission check (authorization), house rules (admission).</span></div>
  <div class="kv"><span class="k">etcd (the master ledger in the safe)</span><span class="v">The only place that stores cluster state. Lose the ledger and you lose the building ⇒ take copies and keep them elsewhere.</span></div>
  <div class="kv"><span class="k">scheduler / controller-manager</span><span class="v">The room allocator and the supervisors on patrol, pulling reality back to match the declaration.</span></div>
  <div class="kv"><span class="k">kubelet (the floor manager)</span><span class="v">Runs on each machine and turns orders into containers. It can also hire its own "staff" (static pods) without going through reception.</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Layer 3 — Your application</span><span class="lz-v">Pods, Deployments, Services, Ingress… (the Kubernetes course — already learned)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 2 — The cluster: control plane + nodes</span><span class="lz-v">apiserver, etcd, scheduler, controller-manager, kubelet, CNI, certificates (THIS COURSE)</span></div>
  <div class="lz-layer"><span class="lz-k">Layer 1 — Machines, network, disks, operating system</span><span class="lz-v">systemd, cgroups, swap, CIDR, DNS, TLS (linux-bash, networking-for-developers)</span></div>
</div>
<p>When layer 3 breaks you fix a manifest. When layer 2 breaks, <code>kubectl</code> may stop answering — and the tool you normally use to debug is the thing that died. That is why cluster administration needs a different way of thinking: knowing the detour through the machine, systemd and the config files.</p>

<h3>2. The building map: the control plane at a glance</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver — the single reception desk</div><div class="lz-nsub">The REST/HTTPS gate. Every other component (kubectl, scheduler, kubelet included) talks only to it; nobody touches etcd directly.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">etcd — the master ledger</div><div class="lz-nsub">A versioned key–value store using Raft consensus. Every object (Pod, Secret, Node…) lives here.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler — the room allocator</div><div class="lz-nsub">Sees a Pod without a node, filters then scores the nodes, and only writes back the chosen node name.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-controller-manager — the supervisors</div><div class="lz-nsub">Many reconcile loops in one process: ReplicaSet, Node, Job… constantly comparing "desired" with "actual".</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet — the floor manager</div><div class="lz-nsub">A systemd unit on every machine; talks to the container runtime (containerd) through CRI (Container Runtime Interface — the standard interface the kubelet uses to give orders to the runtime).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">static pod — staff the floor manager hires directly</div><div class="lz-nsub">A YAML file in the manifests directory on the node; the kubelet runs it without the apiserver. With kubeadm, the apiserver, etcd, scheduler and controller-manager themselves run this way.</div></div></div>
</div>
<p>Each component gets its own lesson in Chapter 1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 etcd</a>). For now remember: there is exactly <strong>one</strong> way in (the apiserver) and exactly <strong>one</strong> place that keeps the truth (etcd).</p>

<h3>3. Which doors a kubectl command goes through</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">Who are you? Client certificate (CN = name, O = group), token…</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authorization</span><span class="lz-d">Are you allowed to do this? Usually RBAC.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Admission (mutating)</span><span class="lz-d">Is anything filled in or changed on the object (defaults)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Schema validation</span><span class="lz-d">Does the object match the shape of the API?</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Admission (validating)</span><span class="lz-d">Does it break any house rule (policy)?</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write to etcd</span><span class="lz-d">Stored in the ledger. Scheduler, controllers and kubelets are told through "watch".</span></div>
</div>
<p>This order follows the kubernetes.io pages on <em>controlling access</em> and <em>admission controllers</em>. Below is a <strong>real run of a Node simulation</strong>: it reads the actual file <code>rbac.yaml</code> (a Role I wrote by hand + a RoleBinding generated by <code>kubectl create rolebinding … --dry-run=client</code>) and takes the identity from the openssl certificate in section 6.</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-editor
  namespace: labflow
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "list", "watch", "create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-pods
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: pod-editor
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</code></pre>
<p>The Role allows <code>get, list, watch, create</code> on <code>pods</code>; the RoleBinding gives it to the group <code>labflow-dev</code> in namespace <code>labflow</code>. (Why a hand-written Role? <code>kubectl create role … --resource=pods</code> asks a cluster for its API list; the authoring machine has no cluster, so it failed to connect — on your kind cluster that command works fine.)</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bỏ qua: TLS, audit, API groups đầy đủ, webhook thật, etcd thật (chỉ là một Map trong bộ nhớ).
đọc Role/pod-editor (ns labflow)
đọc RoleBinding/labflow-dev-pods (ns labflow)
danh tính từ chứng chỉ: user=cuong groups=labflow-dev
--- Cường get pods ở labflow
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3.. đọc từ etcd → 200 OK
--- Cường create pod nginx:1.27
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3 mutating admission: thêm serviceAccountName=default (mặc định)
  4 kiểm schema: hợp lệ
  5 validating admission: đạt
  6 ghi etcd: /registry/pods/labflow/web → 201 Created
--- Cường create pod nginx:latest
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3 mutating admission: thêm serviceAccountName=default (mặc định)
  4 kiểm schema: hợp lệ</div>
<div class="out">  5 validating admission: từ chối — ảnh nginx:latest không ghim tag → 403 admission denied
--- Cường delete pods
  1 xác thực: cuong OK
  2 phân quyền: RBAC không cho delete pods ở ns labflow → 403 Forbidden
--- Cường get pods ở kube-system
  1 xác thực: cuong OK
  2 phân quyền: RBAC không cho get pods ở ns kube-system → 403 Forbidden
--- Không có chứng chỉ
  1 xác thực: KHÔNG có danh tính → 401 Unauthorized
etcd (mô phỏng) hiện có 1 khoá: /registry/pods/labflow/web</div>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> This simulates the rules on <code>kubernetes.io/docs/concepts/security/controlling-access/</code>. It skips TLS, audit, real webhooks and real etcd (just a <code>Map</code>). The "no latest tag" policy is an invented policy for this lesson, not a Kubernetes default. This output is NOT from <code>kubectl</code>.</p></div>
<p>Read the result: <code>delete</code> is stopped at step 2 (403), the request without a certificate dies at step 1 (401; the simulation assumes anonymous access is off, while a kubeadm cluster allows it by default, so there such a request becomes <code>system:anonymous</code> and usually gets 403; see lesson 1.2), and the <code>nginx:latest</code> pod passes authorization but is stopped at step 5. The codes 401 and 403 are often asked about in interviews; the trap right below spells out the difference.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — mixing up 401 and 403.</strong> 401 means the request DID reach the apiserver but "I do not know who you are" (bad token or bad certificate, or no credentials when anonymous access is off). 403 means "I know you, but no" (authorization or admission). An expired or wrong-CA <em>client</em> certificate is also a 401: the apiserver still completes the TLS handshake, then rejects the certificate at step 1, and kubectl prints <code>You must be logged in to the server (Unauthorized)</code>. The message <code>x509: …</code> printed by kubectl is the other direction: kubectl rejects the apiserver's <em>serving</em> certificate (expired, wrong CA, missing name) during the handshake, before any HTTP response exists. Read the message carefully before touching RBAC — editing RBAC for a 401 or an x509 error only wastes time.</p></div>
<p><strong>And when kubectl does not answer at all?</strong> Then none of the six steps above has a road to travel, and you must go around through the machine. Three things to look at: the apiserver container (with <code>crictl</code>, a tool that talks straight to the runtime), the static-pod manifest directory, and the pod logs on the node disk. Chapter 10 (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>) covers it in depth; here is the short version:</p>
<pre><code class="language-bash"># SSH into the control-plane node (kubectl is dead, so go around it through the runtime)
sudo crictl ps -a | grep kube-apiserver     # is the apiserver container still running, or did it just exit?
sudo crictl logs &lt;id&gt;                        # read why it exited (take the id from the first column above)
ls /etc/kubernetes/manifests                 # the static-pod manifests — a typo here is the usual culprit
sudo ls /var/log/pods                        # the pods' logs, right on the node disk</code></pre>

<h3>4. The CNCF, the Linux Foundation and the CKA exam</h3>
<p>Google engineers open-sourced Kubernetes with the first commit on 06/06/2014; on 21/07/2015 v1.0 was released and the project was donated to the CNCF (Cloud Native Computing Foundation), a neutral foundation under the Linux Foundation (LF). The Borg → Kubernetes history is told in the Kubernetes course. What is new for this course is a consequence: when a technology belongs to a neutral foundation, that foundation also builds a <strong>standard certificate</strong> so employers have a common yardstick.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">06/06/2014</span><span class="lz-t">First commit</span><span class="lz-d">Kubernetes goes open source (Google).</span></div>
  <div class="lz-step"><span class="lz-k">21/07/2015</span><span class="lz-t">v1.0 + CNCF</span><span class="lz-d">The project is donated to the CNCF under the Linux Foundation.</span></div>
  <div class="lz-step"><span class="lz-k">v1.24</span><span class="lz-t">dockershim removed</span><span class="lz-d">Nodes run containers through CRI (containerd/CRI-O); on a node you use crictl.</span></div>
  <div class="lz-step"><span class="lz-k">From v1.19</span><span class="lz-t">Each minor patched ~1 year</span><span class="lz-d">That is why upgrading a cluster is a recurring job you cannot dodge.</span></div>
  <div class="lz-step"><span class="lz-k">08/12/2026</span><span class="lz-t">CKA based on v1.37</span><span class="lz-d">Hands-on terminal exam, 2 hours (the LF official page).</span></div>
</div>
<p>About the exam itself — per <code>training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/</code> (read on 08/12/2026): the CKA (Certified Kubernetes Administrator) is an <strong>online, proctored exam done entirely on the command line</strong>: you solve many tasks on real clusters within <strong>2 hours</strong>, based on Kubernetes <strong>v1.37</strong>. The exam environment uses the newest minor release roughly 4–8 weeks after Kubernetes ships it. Five domains:</p>
<table><thead><tr><th>Domain</th><th>Weight</th><th>Covered in this course</th></tr></thead><tbody>
<tr><td>Troubleshooting (cluster, nodes, components, networking)</td><td>30%</td><td>Chapter 10, and throughout</td></tr>
<tr><td>Cluster Architecture, Installation &amp; Configuration (RBAC, kubeadm, lifecycle, HA, Helm/Kustomize, CNI/CSI/CRI, CRDs)</td><td>25%</td><td>Chapters 1–3, 5, 11</td></tr>
<tr><td>Services &amp; Networking (NetworkPolicy, Service, Gateway API, Ingress, CoreDNS)</td><td>20%</td><td>Chapter 6</td></tr>
<tr><td>Workloads &amp; Scheduling (rolling update, ConfigMap/Secret, autoscaling, affinity…)</td><td>15%</td><td>Chapters 7–8</td></tr>
<tr><td>Storage (StorageClass, dynamic provisioning, PV/PVC)</td><td>10%</td><td>Chapter 9</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>One honest detail.</strong> The current curriculum (v1.37, repository github.com/cncf/curriculum) no longer names "etcd backup/restore" or "certificate management" separately. This course still teaches both thoroughly because they are real administrator work — but do not say "it is definitely in the exam". Price, retake rules and certificate validity: check the Linux Foundation page; this lesson does not state them so it cannot be wrong.</p></div>
<p>The CKA has two siblings: CKAD (Certified Kubernetes Application Developer — for people who write applications, linked to the Kubernetes course) and CKS (Certified Kubernetes Security Specialist — security focused, linked to the cloud-container-security course). Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> compares the three certificates.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — memorising commands for the exam without understanding the cluster.</strong> A timed terminal exam tempts people to drill commands like a times table. The result: the first troubleshooting task (30% of the marks) freezes them because they cannot tell which component is broken. How to avoid it: tie every command to "which component does it touch, and where does it read or write" — exactly how this course teaches.</p></div>

<h3>5. Self-hosted or managed: which jobs disappear and which stay</h3>
<p>Managed Kubernetes (AWS EKS, Google Cloud GKE, Azure AKS) means the provider runs the control plane for you: you do not SSH into the machine running the apiserver or etcd. But "managed" does not mean "no work". The table below is a qualitative picture (each provider differs — read the provider's shared-responsibility page):</p>
<table><thead><tr><th>Job</th><th>Self-hosted cluster (kubeadm…)</th><th>Managed cluster</th></tr></thead><tbody>
<tr><td>Run and patch apiserver, etcd, scheduler</td><td>Your team</td><td>The provider</td></tr>
<tr><td>Control-plane certificates</td><td>Your team (they expire after 1 year if not renewed)</td><td>The provider handles the control-plane part</td></tr>
<tr><td>Back up etcd</td><td>Your team, and you must rehearse the restore</td><td>The provider; your application data is still your job</td></tr>
<tr><td>Deciding when to upgrade, checking apps/add-ons still work</td><td>Your team</td><td>STILL your team (the provider only gives you the button)</td></tr>
<tr><td>Upgrade worker nodes, node operating system</td><td>Your team</td><td>Depends on the node-group type — usually you still own part of it</td></tr>
<tr><td>RBAC, quotas, LimitRange, NetworkPolicy, taints/affinity</td><td>Your team</td><td>Your team</td></tr>
<tr><td>Add-ons (CNI, CoreDNS, ingress controller, CSI)</td><td>Your team</td><td>Partly the provider, configuration still yours</td></tr>
<tr><td>Debugging "why is the Pod Pending / the node NotReady"</td><td>Your team</td><td>Your team</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Application + manifests</span><span class="lz-v">Always the project team</span></div>
  <div class="lz-layer"><span class="lz-k">Cluster policy: RBAC, quotas, network, scheduling</span><span class="lz-v">Always the administration team — even when managed</span></div>
  <div class="lz-layer"><span class="lz-k">Add-ons and worker nodes</span><span class="lz-v">Shared: depends on provider and node type</span></div>
  <div class="lz-layer"><span class="lz-k">Control plane (apiserver, etcd…)</span><span class="lz-v">Managed ⇒ the provider; self-hosted ⇒ your team</span></div>
</div>
<p>So why do teams still self-host? Qualitatively: data or regulation forces the infrastructure into the customer's own data centre (banks, telecoms, public bodies…), they need deep control of versions and configuration, or they run on machines outside any public cloud. In an outsourcing project this is when the customer says "our cluster, in our network" and your team must know how to build, upgrade and rescue it. Even if you only ever use managed clusters, understanding the inside helps you read the provider's error messages correctly.</p>

<h3>6. An access badge valid for one year: cluster certificates</h3>
<p>In a kubeadm cluster every component talks over TLS and proves its identity with a certificate. According to <em>Certificate Management with kubeadm</em>: every non-CA certificate generated by kubeadm (the serving certificates of the apiserver, etcd… as well as the client certificates) <strong>expires after 1 year</strong>; the CA certificates default to <strong>10 years</strong>; <code>kubeadm upgrade</code> renews them automatically; the kubelet rotates its own client certificate. Two parameters sit in the ClusterConfiguration <code>kubeadm.k8s.io/v1beta4</code>:</p>
<pre><code class="language-yaml">apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.0
controlPlaneEndpoint: "cp1.lab.local:6443"
certificateValidityPeriod: 8760h
caCertificateValidityPeriod: 87600h
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12</code></pre>
<p>Below is the <strong>real run on the authoring machine</strong> (openssl 4.1.0, 09/12/2026): build a CA named <code>kubernetes</code> valid for 10 years, sign a client certificate with <code>O=labflow-dev</code>, <code>CN=cuong</code> valid for 1 year, then make openssl check the chain at "400 days from now". This is a toy PKI for observation, <em>not</em> the CA of a real cluster. You can retype it with these commands:</p>
<pre><code class="language-bash">mkdir -p lab &amp;&amp; cd lab
openssl ecparam -name prime256v1 -genkey -noout -out ca.key
openssl req -x509 -new -key ca.key -subj '/CN=kubernetes' -days 3650 -out ca.crt
openssl ecparam -name prime256v1 -genkey -noout -out cuong.key
openssl req -new -key cuong.key -subj '/O=labflow-dev/CN=cuong' -out cuong.csr
openssl x509 -req -in cuong.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -out cuong.crt
openssl x509 -in cuong.crt -noout -subject -startdate -enddate
openssl verify -attime "$(( $(date +%s) + 400*86400 ))" -CAfile ca.crt cuong.crt</code></pre>
<div class="out">== CA cụm
subject=CN=kubernetes
notBefore=Dec  9 13:41:47 2026 GMT
notAfter=Dec  6 13:41:47 2036 GMT
== chứng chỉ client của Cường
subject=O=labflow-dev, CN=cuong
notBefore=Dec  9 13:41:47 2026 GMT
notAfter=Dec  9 13:41:47 2027 GMT
== còn hiệu lực sau 30 ngày nữa không? (x509 -checkend 2592000)
Certificate will not expire
== xác minh chuỗi tại thời điểm "400 ngày nữa" (verify -attime)
O=labflow-dev, CN=cuong
error 10 at 0 depth lookup: certificate has expired
error tmp/cka08/cuong.crt: verification failed
exit code = 2
== xác minh ngay bây giờ
tmp/cka08/cuong.crt: OK</div>
<p>The line <code>certificate has expired</code> is how an administrator feels when a year passes and nobody renewed. On a real cluster <code>kubectl</code> returns an x509 error (certificate has expired or is not yet valid) — because the apiserver's own serving certificate expired on the same day, so kubectl stops at the TLS handshake (see the trap in section 3) — told qualitatively because this is a classic kubeadm-cluster incident; the next lesson (2/2) tells three such disasters. One more small simulation reads the exact YAML above, converts <code>8760h</code> to days and sets a warning:</p>
<div class="out">ClusterConfiguration (kubeadm.k8s.io/v1beta4) clusterName=labflow kubernetesVersion=v1.37.0
certificateValidityPeriod=8760h → 365 ngày
caCertificateValidityPeriod=87600h → 3650 ngày
chứng chỉ client demo 01: 365 ngày; CA demo 01: 3650 ngày</div>
<div class="out">sau   0 ngày: còn  365 ngày → ổn
sau 200 ngày: còn  165 ngày → ổn
sau 334 ngày: còn   31 ngày → ổn
sau 336 ngày: còn   29 ngày → CẢNH BÁO — gia hạn ngay
sau 350 ngày: còn   15 ngày → CẢNH BÁO — gia hạn ngay
sau 364 ngày: còn    1 ngày → CẢNH BÁO — gia hạn ngay
sau 365 ngày: còn    0 ngày → HẾT HẠN — kubectl sẽ báo x509
sau 366 ngày: còn   -1 ngày → HẾT HẠN — kubectl sẽ báo x509</div>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> This is NOT <code>kubeadm certs check-expiration</code>. The 30-day threshold is this lesson's own choice, not any tool's default. The real command (on your machine) is in section 9.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "the cluster runs fine so we need not watch certificates".</strong> An expired certificate gives no warning through small errors: on the exact day, one component refuses the other. Prevention: put <code>kubeadm certs check-expiration</code> in a regular check, alert at least 30 days ahead, and upgrade the cluster at least once a year (because <code>kubeadm upgrade</code> renews) — details in Chapter 5.</p></div>

<h3>7. The voting council: etcd quorum</h3>
<p>etcd runs several members and uses the Raft consensus algorithm: a change is written only when a <strong>majority</strong> of members agree. Quorum = ⌊n/2⌋ + 1 (⌊ ⌋ means round down). Worked example: 5 members → 5/2 = 2.5, rounded down to 2, plus 1 = 3, so at least 3 votes are needed and the cluster survives losing 2. Think of an apartment-block committee: with 3 members and 1 absent they can still vote; with 2 absent they are paralysed — not because data is lost but because there are not enough votes.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/ (quorum = đa số). Bỏ qua: bầu leader, log, mạng.
thành_viên  quorum  chịu_mất_tối_đa
         1       1                0
         2       2                0
         3       2                1
         4       3                1
         5       3                2
         6       4                2
         7       4                3
--- kịch bản
3 thành viên, còn sống 3: GHI ĐƯỢC
3 thành viên, còn sống 2: GHI ĐƯỢC
3 thành viên, còn sống 1: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)
4 thành viên, còn sống 3: GHI ĐƯỢC
4 thành viên, còn sống 2: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)
5 thành viên, còn sống 3: GHI ĐƯỢC
5 thành viên, còn sống 2: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)</div>
<p>The last column of the scenario list says "CANNOT WRITE" rather than "read-only": without quorum etcd refuses both writes and linearizable reads (reads guaranteed to see the latest data), so the apiserver can only serve whatever is in its own cache, which may be stale. Two things to read from the table: (1) 3 members tolerate losing 1, 5 tolerate losing 2; (2) 4 members also tolerate losing only 1 — an even number costs another machine without adding fault tolerance, so people choose odd numbers. (Raft in depth comes in the distributed-systems course; Chapter 4 of this course teaches backup and restore.)</p>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> This is only the quorum arithmetic from <em>Operating etcd clusters for Kubernetes</em>; there is no leader election, log or network. It says "can write or not", not "is the data safe" — data is safe thanks to backups, not quorum.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "3 etcd members means we have a backup".</strong> 3 members only protect against losing 1 machine. Delete an object by mistake, or let a disk fault spread, and all three lose it together. The backup must live OUTSIDE the cluster, and must have been restored at least once as a test.</p></div>

<h3>8. Version skew and the upgrade order</h3>
<p>Kubernetes lets components differ in version within limits (the Version Skew Policy): in an HA cluster the kube-apiservers may differ by at most 1 minor version; a kubelet must not be newer than the kube-apiserver and may be at most 3 minor versions older; kubeadm upgrades one minor version at a time. The project maintains the 3 newest branches (currently 1.37, 1.36, 1.35).</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chỉ kiểm số phiên bản minor, bỏ qua kubectl/kube-proxy/scheduler và mọi chi tiết khác.
A. cp 1.36, worker 1.35: hợp lệ
B. cp 1.36 nhưng worker 1.37: KHÔNG HỢP LỆ — kubelet w1 (1.37.0) mới hơn một apiserver
C. HA: apiserver 1.36 + 1.37 (đang nâng dở): hợp lệ
D. HA: apiserver 1.35 + 1.37: KHÔNG HỢP LỆ — apiserver lệch nhau &gt; 1 minor
E. cp 1.37, worker 1.33: KHÔNG HỢP LỆ — kubelet w1 (1.33.9) cũ hơn apiserver &gt; 3 minor
F. cp 1.37, worker 1.34: hợp lệ
--- kế hoạch nâng cp1 từ 1.35 lên 1.37 (kubeadm đi từng minor một)
 1. cp1: nâng gói kubeadm lên 1.36 → kubeadm upgrade plan → kubeadm upgrade apply v1.36.x → nâng kubelet + kubectl của cp1 + restart kubelet
 2.   w1: nâng gói kubeadm 1.36 → kubeadm upgrade node → drain w1 → nâng kubelet + kubectl 1.36 + restart kubelet → uncordon w1
 3.   w2: nâng gói kubeadm 1.36 → kubeadm upgrade node → drain w2 → nâng kubelet + kubectl 1.36 + restart kubelet → uncordon w2
 4. cp1: nâng gói kubeadm lên 1.37 → kubeadm upgrade plan → kubeadm upgrade apply v1.37.x → nâng kubelet + kubectl của cp1 + restart kubelet
 5.   w1: nâng gói kubeadm 1.37 → kubeadm upgrade node → drain w1 → nâng kubelet + kubectl 1.37 + restart kubelet → uncordon w1
 6.   w2: nâng gói kubeadm 1.37 → kubeadm upgrade node → drain w2 → nâng kubelet + kubectl 1.37 + restart kubelet → uncordon w2
(Control plane thứ hai trở đi nếu có: kubeadm upgrade node, KHÔNG dùng upgrade apply.)
(Chỉ in kế hoạch — không chạy lệnh nào; lệnh thật học ở Chương 3.)</div>
<div class="callout warn"><p><strong>Simulation ≠ real.</strong> Rules from <code>kubernetes.io/releases/version-skew-policy/</code>, comparing only minor numbers; kubectl, kube-proxy, the scheduler and everything else are ignored. The plan is only printed, no command runs.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Back up etcd</span><span class="lz-d">Before any control-plane change.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">First control-plane node</span><span class="lz-d">Upgrade kubeadm → <code>kubeadm upgrade plan</code> → <code>kubeadm upgrade apply</code>, then upgrade the kubelet + kubectl of that same node and restart the kubelet. The second and later control-plane nodes use <code>kubeadm upgrade node</code>, NOT apply.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Each worker</span><span class="lz-d">Upgrade kubeadm → <code>kubeadm upgrade node</code> → drain (ask the pods to move) → upgrade kubelet + kubectl and restart the kubelet → uncordon.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify</span><span class="lz-d">Nodes Ready, pods Running, add-ons compatible.</span></div>
</div>
<p>A real incident: Reddit "Pi-Day", 14/03/2023, when upgrading a cluster from 1.23 to 1.24 — the label <code>node-role.kubernetes.io/master</code> was gone and a Calico configuration picked the wrong nodes. Lesson: upgrading is not just "press upgrade"; read the release notes and rehearse on a cluster that looks like production. (The k8s.af catalogue at the end of this lesson links to the story.)</p>

<h3>9. On your machine: look at the real map with a kind cluster</h3>
<p>This part is commands for <strong>you</strong> to type on the kind cluster built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">Lesson 0.1</a> — the authoring machine has no cluster, so the lesson prints no results. Right below is what you should see.</p>
<pre><code class="language-bash">kind create cluster --name cka          # skip if you already have the cluster from lesson 0.1
kubectl get nodes
kubectl -n kube-system get pods -o wide
docker ps --format '{{.Names}}'            # see the real name of the node container (kind usually names it &lt;cluster-name&gt;-control-plane)
docker exec cka-control-plane ls /etc/kubernetes/manifests          # if the name differs, replace cka-control-plane with the name you just saw
docker exec cka-control-plane kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> (0) <code>docker ps --format</code> prints the node container's name — for a cluster named <code>cka</code> usually <code>cka-control-plane</code>; if you see a different name, put it into both <code>docker exec</code> commands. (1) <code>get nodes</code>: one node with role <code>control-plane</code>, STATUS <code>Ready</code>. (2) <code>-n kube-system get pods</code>: Pods <code>etcd-…</code>, <code>kube-apiserver-…</code>, <code>kube-controller-manager-…</code>, <code>kube-scheduler-…</code> (names end with the node name — these are the "mirror pods" of static pods), STATUS <code>Running</code>. (3) <code>ls /etc/kubernetes/manifests</code>: the four matching YAML files. (4) <code>check-expiration</code>: a table with columns CERTIFICATE, EXPIRES, RESIDUAL TIME, with close to one year left for the client certificates and close to ten years for the CA. <strong>Done when:</strong> you count exactly 4 manifest files and can read the expiry date of <code>apiserver</code>.</p></div>
<p><strong>CKA-style task</strong> (a practice exercise written by this course, not a leaked real exam; suggested 6 minutes). Task: "On your cluster, write the names of the control-plane Pods (the four components only) to <code>/tmp/cp-pods.txt</code>; then generate the manifest of a Role <code>pod-editor</code> in namespace <code>labflow</code> allowing get/list/watch/create on pods and save it to <code>role.yaml</code>."</p>
<pre><code class="language-bash"># Task 1: write the control-plane Pod names to /tmp/cp-pods.txt
kubectl -n kube-system get pods -o name | grep -E 'etcd|kube-apiserver|kube-controller-manager|kube-scheduler' &gt; /tmp/cp-pods.txt
wc -l /tmp/cp-pods.txt

# Task 2: generate a Role manifest and read it back
kubectl create role pod-editor --verb=get,list,watch,create --resource=pods -n labflow --dry-run=client -o yaml &gt; role.yaml
grep -A3 rules role.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>wc -l</code> prints <code>4</code> on a one-control-plane cluster; <code>role.yaml</code> has <code>kind: Role</code> with a <code>rules</code> section listing resource <code>pods</code> and the four verbs. <strong>Done when:</strong> both files have the right content and you finished in about 6 minutes with imperative commands, without hand-writing YAML.</p></div>

<h3>10. For cuongthai.com: one VPS, no cluster — how this job is done today</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on one VPS, builds images on a home machine, swaps them with the script <code>deploy-nha.sh</code>, and keeps its secrets in a <code>.env</code> file on the VPS. There is no control plane at all — yet many cluster-administration jobs have a "relative" here. (The TLS certificate has no row of its own: the lesson's source material does not say which certificate is used or who renews it, so the lesson does not claim anything — check it yourself in the Cloudflare/nginx configuration.)</p>
<table><thead><tr><th>Job on a self-administered cluster</th><th>Relative at cuongthai.com</th><th>What differs</th></tr></thead><tbody>
<tr><td>Back up an etcd snapshot</td><td>Backing up PostgreSQL</td><td>Same principle: a copy never restored as a test is not yet a backup</td></tr>
<tr><td>etcd out of quota / slow disk</td><td>The VPS disk dropped to 1.8 GB and killed a deploy halfway (18/08/2026); the build cache once grew to 7.6 GB on the very disk holding PostgreSQL</td><td>On a cluster, a slow or full etcd disk stops the whole cluster from writing</td></tr>
<tr><td>A failed cluster upgrade</td><td>Swapping in the wrong image left the API at 502 for about seven minutes (18/08/2026)</td><td>A cluster has drain, PDBs (PodDisruptionBudget — a limit on how many Pods may be down at once during a drain) and node-by-node upgrades to limit the damage</td></tr>
<tr><td>Secrets in etcd are not encrypted by default</td><td>Secrets in .env on the VPS</td><td>Both are "whoever can read the disk can read the secrets"</td></tr>
<tr><td>kubeadm config file in Git</td><td>The deploy-nha.sh script in Git</td><td>Same spirit: infrastructure is something you can read back</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Do not build kubeadm on the 6 GB VPS of cuongthai.com.</strong> A control plane eats RAM, adds etcd, certificates, CNI and yearly upgrades, and brings none of the benefits of many machines. One VPS + Compose + a script with checks is still the right choice. Administering your own cluster is worth it when: several teams share the infrastructure, a legal or customer rule forces self-hosting, and someone is accountable for being on call — if one of the three is missing, choose managed or do not use Kubernetes.</p></div>

<h3>11. How it is done at a company</h3>
<p>At a bank or telecom customer that self-hosts clusters, administrators do not "type commands for fun". They follow a process:</p>
<ul>
<li><strong>The kubeadm config file lives in Git</strong>; the cluster is rebuilt from the file, not from memory (see <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>).</li>
<li><strong>Upgrades on a calendar</strong>: because each minor release is patched for only about a year, the upgrade calendar is fixed work, with a change request before anyone touches the control plane.</li>
<li><strong>etcd backups go automatically outside the cluster and the restore is rehearsed regularly</strong> — a backup never test-restored does not count.</li>
<li><strong>Alerts for certificates about to expire</strong> run in the monitoring system (Prometheus — see the observability-monitoring course).</li>
<li><strong>A NotReady-node runbook</strong>: who is on call, what to check first, when to escalate.</li>
<li><strong>cluster-admin rights for only a few people</strong>, with a recorded emergency (break-glass — a locked-away high-privilege account opened only during an incident) path reviewed afterwards.</li>
<li>On a managed cluster (EKS/GKE/AKS): the provider runs the control plane, but upgrades, add-ons, quotas and scheduling are still the team's job.</li>
</ul>
<p>The first week of a DevOps intern on such a project is usually: read the runbook, receive a narrow-rights kubeconfig, read logs, watch dashboards, and watch others work through change requests — rarely touching the control plane right away. What you bring into that week is understanding <em>why</em> the processes above exist.</p>

<h3>12. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher) — "What is the path of a <code>kubectl apply</code> command?"</strong></p>
<ul>
<li><em>Model answer:</em> kubectl reads the kubeconfig and sends HTTPS to the kube-apiserver; the apiserver authenticates, authorizes (RBAC), runs mutating admission, then schema validation, then validating admission, and finally writes to etcd. The scheduler, controllers and kubelets receive the change through watch and bring reality to match.</li>
<li><em>Follow-up:</em> "Why does everything talk through the apiserver and never write to etcd directly?" — one door for control and recording; only the apiserver knows the shape of the API.</li>
<li><em>Common mistake:</em> skipping admission, or saying the scheduler "creates the pod" (it only assigns a node).</li>
</ul>
<p><strong>Question 2 (intern → 1 year) — "A node is NotReady: what do you do first?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>kubectl describe node</code> for Conditions and events; then go onto the node itself: <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>, check the container runtime, disk, memory, and network/CNI.</li>
<li><em>Follow-up:</em> "What if kubectl does not answer?" — go around it: SSH into the control-plane node, run <code>crictl ps -a | grep kube-apiserver</code> to see whether the container runs, <code>crictl logs &lt;id&gt;</code> to read why it exited, then look at <code>/etc/kubernetes/manifests</code> (the static-pod manifests, a frequent typo spot) and <code>/var/log/pods</code> (pod logs on disk).</li>
<li><em>Common mistake:</em> deleting the node or rebooting the machine before reading the logs.</li>
</ul>
<p><strong>Question 3 (1–2 years) — "What happens if etcd loses quorum?"</strong></p>
<ul>
<li><em>Model answer:</em> with 3 members and 2 lost, the cluster can no longer write: no creating or changing objects, no self-healing. Pods already running on nodes usually keep running because the kubelets hold them. The fix depends on how many members remain. (a) A majority remains (for example 2 of 3): do NOT restore — the cluster can still write; remove the broken member (<code>etcdctl member remove</code>) and add it back (<code>member add</code>) so it syncs from the live members. (b) The majority is lost for good: restore a snapshot for the whole cluster — stop the apiserver (move its manifest out of <code>/etc/kubernetes/manifests</code>), run <code>etcdutl snapshot restore</code> into a NEW data directory (never over the old one), then edit the etcd static-pod manifest to use the new directory (with kubeadm: change the hostPath of the data volume, or change <code>--data-dir</code> together with the mountPath so they match), and bring the apiserver back. With several control-plane nodes: restore the same snapshot on each node with its own <code>--name</code>/<code>--initial-cluster</code> (details in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><em>Follow-up:</em> "Why are 4 members no better than 3?" — quorum is 3, still tolerating the loss of only 1.</li>
<li><em>Common mistake:</em> saying "data is lost" (losing quorum ≠ losing data), or not mentioning backups at all.</li>
</ul>
<p><strong>Question 4 (3+ years) — "How do you fix expired cluster certificates, and how do you upgrade a cluster without downtime?"</strong></p>
<ul>
<li><em>Model answer:</em> <code>kubeadm certs check-expiration</code>, then <code>kubeadm certs renew all</code>, restart the control-plane static pods and update the kubeconfig. Zero-downtime upgrade: back up etcd, upgrade an HA control plane one node at a time, for each worker: upgrade kubeadm → <code>kubeadm upgrade node</code> → drain → upgrade kubelet + restart → uncordon; workloads with ≥ 2 replicas and a PodDisruptionBudget (PDB — a limit on how many Pods may be down at once during a drain), one minor version at a time.</li>
<li><em>Follow-up:</em> "How do you make sure it never surprises you again?" — certificate-expiry alerts plus a yearly upgrade calendar.</li>
<li><em>Common mistake:</em> skipping minor versions; forgetting to restart the static pods after renewing.</li>
</ul>

<h3>13. Who does this job, and what a certificate gives you</h3>
<p>Cluster administration usually sits in these roles: DevOps engineer, SRE (Site Reliability Engineer), Platform engineer (building an internal platform for other teams), or a system administrator moving to cloud-native. At outsourcing companies such as FPT Software, some customer projects require a self-hosted Kubernetes cluster (banks, telecoms — stated qualitatively); then the team needs someone who can read the control plane, not only run <code>kubectl apply</code>. For a DevOps intern the CKA is not mandatory, but it is evidence that you did the tasks yourself on real clusters under time pressure — something a transcript cannot show.</p>

<h3>14. Big real systems and lessons (the attacker's corner / incidents)</h3>
<ul>
<li><strong>Reddit — 14/03/2023 (Pi-Day):</strong> an incident while upgrading a cluster from 1.23 to 1.24; the label <code>node-role.kubernetes.io/master</code> no longer existed so a network configuration chose wrongly. Lesson: read the release notes, rehearse on a production-like cluster.</li>
<li><strong>Datadog — 08/03/2023:</strong> an automatic systemd update made systemd-networkd delete the routes managed by Cilium, so the affected nodes lost connectivity (per Datadog's own post-mortem; the lesson takes only that much). Lesson: the operating-system layer and the cluster layer are glued together; updating a machine is also a cluster change.</li>
<li><strong>Expired certificates:</strong> a classic kubeadm incident (told qualitatively, no company named): the cluster suddenly refuses kubectl with an x509 error. Prevention: expiry alerts plus regular upgrades.</li>
<li><strong>A dead admission webhook:</strong> per the admission documentation, if a webhook is configured with <code>failurePolicy: Fail</code> and its service does not answer, the request is rejected — which can leave the whole cluster unable to create Pods. Prevention: choose failurePolicy on purpose and exclude system namespaces.</li>
</ul>
<p><strong>Sources, stated plainly.</strong> The Reddit incident is in the k8s.af catalogue (Kubernetes Failure Stories) under the entry "You Broke Reddit: The Pi-Day Outage" — k8s.af is one long list with no per-entry anchors, so open the page and search by name. The Datadog incident is NOT in k8s.af (checked on 09/12/2026); its source is Datadog's own post-mortem, linked by a card at the end.</p>
<p><strong>Who else runs Kubernetes at large scale?</strong> The opening lesson of the course promises big systems with an official source. The kubernetes.io case-studies page returned 404 when checked on 09/12/2026, so this lesson does NOT name any organisation, cluster size or self-hosting claim it could not read at the source; this section therefore contains incidents only. To find examples, read the CNCF case-study catalogue (card at the end) and note for each case yourself: self-hosted or managed, what scale, and what year the write-up is from.</p>

<h3>15. Where this course sits on the map</h3>
<table><thead><tr><th>Course</th><th>Before / alongside / after</th><th>Relation to this course</th></tr></thead><tbody>
<tr><td>kubernetes</td><td>Before</td><td>The APPLICATION BASE, required first (at least Pod → Service → configuration → basic RBAC).</td></tr>
<tr><td>linux-bash</td><td>Before</td><td>systemd, journalctl, cgroups, swap, firewalls — the kubelet is a systemd unit; when a node breaks, go here.</td></tr>
<tr><td>networking-for-developers</td><td>Before (or alongside Chapter 6)</td><td>CIDR, DNS, TLS — the base for pod networking, CoreDNS and the cluster PKI.</td></tr>
<tr><td>docker</td><td>Before</td><td>The container runtime and OCI images the kubelet calls through CRI.</td></tr>
<tr><td>observability-monitoring</td><td>Alongside</td><td>Prometheus for the cluster, certificate-expiry alerting.</td></tr>
<tr><td>distributed-systems</td><td>After</td><td>Raft/etcd in depth — to be studied there (course in preparation).</td></tr>
<tr><td>infrastructure-as-code</td><td>After</td><td>Building machines and clusters with Terraform/Ansible — to be studied there.</td></tr>
<tr><td>cloud-container-security, devsecops</td><td>After</td><td>Deep cluster security, CKS direction — to be studied there.</td></tr>
<tr><td>aws-devops-pro (EKS), cloud-aws</td><td>After</td><td>Managed clusters on AWS.</td></tr>
<tr><td>incident-response</td><td>After</td><td>On-call when the cluster breaks — to be studied there.</td></tr>
</tbody></table>
<p>Prerequisites: the <a href="/courses/kubernetes">Kubernetes</a> course, <a href="/courses/linux-bash">Linux &amp; Bash</a> (systemd, journalctl), <a href="/courses/networking-for-developers">Networking for Developers</a> (IP, CIDR, DNS), <a href="/courses/docker">Docker</a>. Related roadmaps: <a href="/roadmap/kubernetes">Kubernetes</a>, <a href="/roadmap/devops">DevOps</a>.</p>

<h3>16. The course-long project: "The self-administered LabFlow cluster"</h3>
<p>Every chapter ends with a <strong>milestone</strong> of the same project. By the end you own a three-node cluster you built, upgraded, backed up, rehearsed incidents on and handed over.</p>
<ul>
<li><strong>Phase 1 — Build the cluster (Chapters 0–2):</strong> three virtual machines ready → a map of your own cluster's control plane → a kubeadm cluster + CNI + config files in Git.</li>
<li><strong>Phase 2 — Operate and protect (Chapters 3–5):</strong> one minor upgrade + a drain procedure → a scheduled etcd backup + one real restore → kubeconfigs for two users via CSR + audit log + Secret encryption.</li>
<li><strong>Phase 3 — Network, scheduling, storage, debugging (Chapters 6–10):</strong> cluster networking checked layer by layer + CoreDNS → a simulated GPU node using taints/affinity → a standard namespace for two teams (quota, LimitRange, default-deny NetworkPolicy) → StorageClass + dynamic PVC → a debugging handbook from 5 times you break the cluster.</li>
<li><strong>Phase 4 — Finish and hand over (Chapters 11–13):</strong> add-ons via Helm/Kustomize + one admission policy → your own practice-task set and interview question set → build, operate, rehearse incidents, hand over.</li>
</ul>
<p>Suggested topics (pick one or choose your own): <strong>(a)</strong> a cluster for your team's SWP391 project; <strong>(b)</strong> a "simulated bank" cluster needing Secret encryption and audit; <strong>(c)</strong> a two-team cluster with quotas and default-deny NetworkPolicy; <strong>(d)</strong> a cluster with a simulated GPU node for AI work; <strong>(e)</strong> a free-choice slot — propose another topic and the AI will review it.</p>
<div class="callout ok"><p><strong>Please register your final-project topic below.</strong> How to choose: if your team has a real project, take (a); if you have no idea yet, take (c) because it has the fewest dependencies; take (b) or (d) when you want the extra encryption, audit or GPU part. Once chosen, enter the topic in the registration box right below this lesson — the AI will review it. If you pick (e), write 2–3 sentences: who the cluster serves, and what you will prove in each of the four phases above. Choose early so that in every chapter you do exactly your own milestone.</p></div>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build the toy PKI with the seven openssl commands in section 6 and read the client certificate's expiry date.</li>
<li>Run <code>openssl verify</code> with <code>-attime</code> 400 days ahead and copy the error line.</li>
<li>On your kind cluster: run the command block of section 9 (use the exact container name that <code>docker ps</code> prints) and count the files in <code>/etc/kubernetes/manifests</code>.</li>
<li>Do the two CKA-style tasks of section 9 in 6 minutes.</li>
<li>Write down, in your own words, the six-step path of a request.</li>
</ol><p><strong>Done when:</strong> you see <code>certificate has expired</code> in step 2, count exactly 4 manifest files, and can recite the six steps without looking at the lesson.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">control plane</span><span class="v">The group of components that decide cluster state: apiserver, etcd, scheduler, controller-manager.</span></div>
  <div class="kv"><span class="k">kube-apiserver</span><span class="v">The only door into the cluster; authenticates, authorizes, runs admission, then writes etcd.</span></div>
  <div class="kv"><span class="k">etcd</span><span class="v">The key–value store holding the whole cluster state, using Raft.</span></div>
  <div class="kv"><span class="k">quorum</span><span class="v">A majority ⌊n/2⌋+1 of members; below it etcd cannot write.</span></div>
  <div class="kv"><span class="k">static pod</span><span class="v">A Pod the kubelet runs from a YAML file on the node, without the apiserver.</span></div>
  <div class="kv"><span class="k">kubeadm</span><span class="v">The official tool for building and upgrading a Kubernetes cluster.</span></div>
  <div class="kv"><span class="k">CKA</span><span class="v">Certified Kubernetes Administrator — a hands-on terminal exam, 2 hours.</span></div>
  <div class="kv"><span class="k">managed Kubernetes</span><span class="v">EKS/GKE/AKS: the provider runs the control plane for you.</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>A cluster user looks after the application; the administrator looks after the cluster itself — when it breaks, the familiar tool (kubectl) may die with it.</li>
<li>Every request goes through one door (the apiserver): authentication → authorization → admission → schema validation → write to etcd.</li>
<li>CKA: a hands-on terminal exam, 2 hours, based on v1.37, five domains of which Troubleshooting is 30%.</li>
<li>Managed removes running the control plane but not RBAC, quotas, upgrades, add-ons or debugging.</li>
<li>Every non-CA certificate kubeadm generates (client and serving alike) expires after 1 year, so you must renew all of them, not just the client ones; etcd needs an odd number of members and a backup outside the cluster.</li>
<li>For cuongthai.com one VPS + Compose + a script is still enough; administering a cluster pays off only with several teams, mandatory self-hosting and someone on call.</li>
</ul>

<h3>📚 Full documentation</h3>
<p>This course follows the official documentation: kubernetes.io/docs (Administer a Cluster, kubeadm, Upgrading kubeadm clusters, Operating etcd clusters, PKI certificates and requirements, Certificate Management with kubeadm, Version Skew Policy, Debug cluster, Scheduling and Eviction, Resource Quotas, Limit Ranges, Storage Classes, Encrypting Secret Data at Rest, Auditing, Validating Admission Policy), etcd.io/docs/v3.5, the CNCF CKA curriculum, the Calico, Cilium and CoreDNS documentation, the k8s.af catalogue; the book <em>Kubernetes: Up and Running</em> (Brendan Burns, Joe Beda, Kelsey Hightower, Lachlan Evenson).</p>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: format, duration, domains, Kubernetes version.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum — the CKA curriculum (CKA_Curriculum_v1.37.pdf)</span><span class="lc-sub">Read the original curriculum to know exactly what each domain asks.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">The official build procedure that Chapter 2 walks through step by step.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Upgrade order for control plane and workers; the base of Chapter 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Version-skew limits between apiserver, kubelet… used in section 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Quorum, backup and restore of etcd with etcdutl.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">etcd's own documentation on restoring from a snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of cluster certificates and where the files live.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">The 1-year lifetime, check-expiration, renew — the problem of section 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting clusters</span><span class="lc-sub">Where to start debugging when the cluster is broken.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents; look for the entry "You Broke Reddit: The Pi-Day Outage" (Reddit 2023).</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Datadog's own post-mortem: a systemd update made the routes managed by Cilium disappear.</span></span>
</a>
<a class="link-card" href="https://www.cncf.io/case-studies/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">CNCF — Case studies</span><span class="lc-sub">The CNCF case-study catalogue, for finding organisations that run Kubernetes at scale; note self-hosted vs managed and the year of each write-up.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — The cluster architecture in one picture</span><span class="lc-sub">Recap the architecture map before opening each component.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 11.1 — Systemd units</span><span class="lc-sub">The kubelet is a systemd unit: the base for debugging nodes.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (1/2) · Quản trị cụm Kubernetes</span>
<h2>Bạn đã biết chạy ứng dụng trên cụm — giờ là lúc chịu trách nhiệm cho chính cái cụm</h2>
<div class="callout warn"><p>⚠️ <strong>Đính chính video.</strong> Video chưa được dựng lại. Phần chữ của bài đã đúng; chỗ nào hai bên khác nhau thì tin phần chữ.</p><ul><li><strong>Phút 6:12 · 26:27</strong>, video nói: chứng chỉ client hết hạn hoặc sai CA dừng ở bắt tay TLS với lỗi x509, không phải 401.<br><strong>Đúng là:</strong> đó là <strong>401 Unauthorized</strong>: apiserver vẫn bắt tay TLS xong rồi mới từ chối danh tính. Lỗi <code>x509</code> do kubectl in ra là chiều ngược lại: kubectl không tin chứng chỉ của apiserver.</li><li><strong>Phút 5:57</strong>, video nói: không gửi chứng chỉ thì nhận 401.<br><strong>Đúng là:</strong> cụm kubeadm bật truy cập ẩn danh theo mặc định, nên request không gửi gì được coi là <code>system:anonymous</code> và thường nhận <strong>403</strong>. Gửi danh tính SAI mới là 401.</li></ul></div>
<p class="lead">Ở khoá Kubernetes bạn là khách thuê phòng: nộp bản khai báo, cụm lo phần còn lại. Khoá này bạn thành người giữ chìa khoá cả toà nhà — dựng cụm, nâng cấp, sao lưu sổ cái etcd, gia hạn thẻ ra vào, cứu cụm khi nó hỏng, và (nếu muốn) thi chứng chỉ CKA. Bài này vẽ bản đồ: quản trị cụm là việc gì, kỳ thi CKA từ đâu ra, cụm tự dựng khác managed ở chỗ nào, ai làm nghề này và họ bị hỏi gì khi phỏng vấn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-0-8-bat-dau-tai-day/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-0-8-bat-dau-tai-day/</code> rồi gõ.</p></div>
<p>Đây là bài 1/2 ở cửa vào khoá. Bài sau, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">Bắt đầu tại đây (2/2)</a>, kể ba thảm hoạ phía control plane và cách học khoá. Sau đó <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">Bài 0.1</a> dựng lab. Bài này KHÔNG dạy lại Pod, Deployment, Service… — những thứ đó bạn đã học.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-8-bat-dau-tai-day">Kubernetes — Bắt đầu tại đây (1/2)</a> và <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: Kubernetes là hệ điều hành cho cả đàn máy, vận hành theo "trạng thái mong muốn" và các vòng điều hoà; lịch sử từ Borg (Google) tới CNCF cũng ở bài đó. Ở đây chỉ nhắc: bạn khai báo, controller kéo thực tế về khớp. Khoá này mở các hộp đen ra — và đi xem chuyện gì xảy ra khi chính hộp đen hỏng.</p></div>

<h3>1. Hai vai trò trên cùng một cụm: người dùng và quản trị viên</h3>
<p>Hình dung một toà nhà văn phòng. <strong>Người dùng cụm</strong> là công ty thuê phòng: họ trang trí phòng, đặt bàn ghế (Pod, Deployment, Service), nhờ lễ tân gọi thợ khi hỏng bóng đèn. <strong>Quản trị viên cụm</strong> là ban quản lý toà nhà: lo móng, điện nước, thang máy, thẻ ra vào, sổ cái thuê phòng, lịch bảo trì — để hàng chục công ty thuê phòng làm việc mà không ai đụng vào đường điện của nhau.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">Người dùng cụm (khoá kubernetes)</span><span class="v">Viết manifest, deploy, xem log, cấu hình probe/HPA (HorizontalPodAutoscaler — tự tăng giảm số Pod theo tải)/Ingress. Sống trong namespace của mình, quyền giới hạn.</span></div>
  <div class="kv"><span class="k">Quản trị viên cụm (khoá này)</span><span class="v">Dựng và nâng cấp control plane, chăm etcd, chứng chỉ, mạng pod (CNI — plugin mạng cắm vào cụm để Pod gọi được nhau, xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-1-mo-hinh-mang">6.1</a>), lập lịch, quota, lưu trữ; gỡ lỗi khi chính cụm hỏng.</span></div>
  <div class="kv"><span class="k">kube-apiserver (quầy lễ tân duy nhất)</span><span class="v">Mọi yêu cầu phải qua đây: kiểm thẻ (xác thực), kiểm quyền (phân quyền), kiểm nội quy (admission).</span></div>
  <div class="kv"><span class="k">etcd (sổ cái gốc trong két sắt)</span><span class="v">Nơi duy nhất lưu trạng thái cụm. Mất sổ là mất toà nhà ⇒ chụp bản sao và cất ở nơi khác.</span></div>
  <div class="kv"><span class="k">scheduler / controller-manager</span><span class="v">Người xếp phòng và các tổ trưởng đi tuần, kéo thực tế về khớp bản khai báo.</span></div>
  <div class="kv"><span class="k">kubelet (quản lý tầng)</span><span class="v">Chạy trên từng máy, biến lệnh thành container. Có thể tự thuê "nhân viên" (static pod) mà không qua lễ tân.</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 — Ứng dụng của bạn</span><span class="lz-v">Pod, Deployment, Service, Ingress… (khoá kubernetes — đã học)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 — Cụm: control plane + node</span><span class="lz-v">apiserver, etcd, scheduler, controller-manager, kubelet, CNI, chứng chỉ (KHOÁ NÀY)</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 — Máy, mạng, đĩa, hệ điều hành</span><span class="lz-v">systemd, cgroups, swap, CIDR, DNS, TLS (linux-bash, networking-for-developers)</span></div>
</div>
<p>Khi tầng 3 hỏng, bạn sửa manifest. Khi tầng 2 hỏng, <code>kubectl</code> có thể không trả lời nữa — và công cụ bạn quen dùng để sửa lỗi chính là thứ đã chết. Đó là lý do quản trị cụm cần một cách nghĩ khác: biết đường vòng qua máy, systemd và tệp cấu hình.</p>

<h3>2. Bản đồ toà nhà: control plane nhìn một lượt</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kube-apiserver — quầy lễ tân duy nhất</div><div class="lz-nsub">Cổng REST/HTTPS. Mọi thành phần khác (kể cả kubectl, scheduler, kubelet) chỉ nói chuyện với nó, không ai đụng thẳng vào etcd.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">etcd — sổ cái gốc</div><div class="lz-nsub">Kho khoá–giá trị có phiên bản, đồng thuận Raft. Mọi đối tượng (Pod, Secret, Node…) nằm ở đây.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">kube-scheduler — người xếp phòng</div><div class="lz-nsub">Thấy Pod chưa có node thì lọc rồi chấm điểm node, chỉ ghi lại tên node được chọn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">kube-controller-manager — các tổ trưởng</div><div class="lz-nsub">Nhiều vòng điều hoà trong một tiến trình: ReplicaSet, Node, Job… liên tục so "mong muốn" với "thực tế".</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">kubelet — quản lý tầng</div><div class="lz-nsub">Unit systemd trên mỗi máy; nói chuyện với container runtime (containerd) qua CRI (Container Runtime Interface — giao diện chuẩn để kubelet ra lệnh cho runtime).</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">static pod — nhân viên quản lý tầng tự thuê</div><div class="lz-nsub">Tệp YAML trong thư mục manifests trên node; kubelet tự chạy, không cần apiserver. Với kubeadm, chính apiserver, etcd, scheduler, controller-manager chạy kiểu này.</div></div></div>
</div>
<p>Chi tiết từng thành phần nằm ở Chương 1 (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-2-apiserver">1.2 apiserver</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-1-3-etcd">1.3 etcd</a>). Ở đây chỉ cần nhớ: có đúng <strong>một</strong> cửa vào (apiserver) và đúng <strong>một</strong> nơi cất sự thật (etcd).</p>

<h3>3. Một lệnh kubectl đi qua những cửa nào</h3>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">Bạn là ai? Chứng chỉ client (CN = tên, O = nhóm), token…</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền</span><span class="lz-d">Bạn được làm việc này không? Thường là RBAC.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Admission (mutating)</span><span class="lz-d">Có tự điền/sửa gì vào đối tượng không (giá trị mặc định)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm schema</span><span class="lz-d">Đối tượng có đúng khuôn của API không?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Admission (validating)</span><span class="lz-d">Có vi phạm nội quy nào không (chính sách)?</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi etcd</span><span class="lz-d">Lưu sổ cái. Scheduler, controller, kubelet được báo qua "watch".</span></div>
</div>
<p>Trình tự trên theo tài liệu về <em>controlling access</em> và <em>admission controllers</em> của kubernetes.io. Bên dưới là <strong>mô phỏng chạy thật bằng Node</strong>: nó đọc chính tệp <code>rbac.yaml</code> (một Role do tôi viết tay + một RoleBinding do <code>kubectl create rolebinding … --dry-run=client</code> sinh ra) và lấy danh tính từ chứng chỉ openssl ở mục 6.</p>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: pod-editor
  namespace: labflow
rules:
- apiGroups: [""]
  resources: ["pods"]
  verbs: ["get", "list", "watch", "create"]
---
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: labflow-dev-pods
  namespace: labflow
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: pod-editor
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: labflow-dev</code></pre>
<p>Role cho phép <code>get, list, watch, create</code> trên <code>pods</code>; RoleBinding gắn nó cho nhóm <code>labflow-dev</code> trong namespace <code>labflow</code>. (Vì sao Role viết tay? Lệnh <code>kubectl create role … --resource=pods</code> cần hỏi danh sách API của một cụm; máy soạn không có cụm nên báo lỗi kết nối — trên cụm kind của bạn lệnh đó chạy bình thường.)</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — bỏ qua: TLS, audit, API groups đầy đủ, webhook thật, etcd thật (chỉ là một Map trong bộ nhớ).
đọc Role/pod-editor (ns labflow)
đọc RoleBinding/labflow-dev-pods (ns labflow)
danh tính từ chứng chỉ: user=cuong groups=labflow-dev
--- Cường get pods ở labflow
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3.. đọc từ etcd → 200 OK
--- Cường create pod nginx:1.27
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3 mutating admission: thêm serviceAccountName=default (mặc định)
  4 kiểm schema: hợp lệ
  5 validating admission: đạt
  6 ghi etcd: /registry/pods/labflow/web → 201 Created
--- Cường create pod nginx:latest
  1 xác thực: cuong OK
  2 phân quyền: RBAC cho phép
  3 mutating admission: thêm serviceAccountName=default (mặc định)
  4 kiểm schema: hợp lệ</div>
<div class="out">  5 validating admission: từ chối — ảnh nginx:latest không ghim tag → 403 admission denied
--- Cường delete pods
  1 xác thực: cuong OK
  2 phân quyền: RBAC không cho delete pods ở ns labflow → 403 Forbidden
--- Cường get pods ở kube-system
  1 xác thực: cuong OK
  2 phân quyền: RBAC không cho get pods ở ns kube-system → 403 Forbidden
--- Không có chứng chỉ
  1 xác thực: KHÔNG có danh tính → 401 Unauthorized
etcd (mô phỏng) hiện có 1 khoá: /registry/pods/labflow/web</div>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Đây là mô phỏng theo quy tắc ở <code>kubernetes.io/docs/concepts/security/controlling-access/</code>. Nó bỏ qua TLS, audit, webhook thật và etcd thật (chỉ là một <code>Map</code>). Chính sách "không dùng tag latest" là chính sách giả định của bài, không phải mặc định của Kubernetes. Output này KHÔNG phải của <code>kubectl</code>.</p></div>
<p>Nhìn kết quả: <code>delete</code> bị chặn ở bước 2 (403), request không có chứng chỉ chết ngay bước 1 (401; mô phỏng coi như đã tắt truy cập ẩn danh, còn cụm kubeadm mặc định cho phép, nên ở đó request như vậy thành <code>system:anonymous</code> và thường nhận 403, xem bài 1.2), còn pod <code>nginx:latest</code> đi qua phân quyền nhưng bị chặn ở bước 5. Hai mã lỗi 401 và 403 hay bị hỏi trong phỏng vấn; bẫy ngay dưới nói rõ khác nhau ở đâu.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nhầm 401 với 403.</strong> 401 nghĩa là request ĐÃ tới apiserver nhưng "chưa biết bạn là ai" (sai token, sai chứng chỉ, hoặc không gửi gì khi đã tắt truy cập ẩn danh). 403 nghĩa là "biết bạn rồi nhưng không cho" (phân quyền hoặc admission). Chứng chỉ <em>client</em> hết hạn hoặc sai CA cũng là 401: apiserver vẫn bắt tay TLS xong rồi mới từ chối chứng chỉ đó ở bước 1, và kubectl báo <code>You must be logged in to the server (Unauthorized)</code>. Còn thông báo <code>x509: …</code> do kubectl in ra là chiều ngược lại: kubectl từ chối chứng chỉ <em>phục vụ</em> của apiserver (hết hạn, sai CA, thiếu tên) ngay lúc bắt tay, trước khi có phản hồi HTTP. Gặp lỗi, đọc kỹ thông báo trước khi sửa RBAC — sửa RBAC cho một lỗi 401 hay x509 chỉ mất thời gian.</p></div>
<p><strong>Còn khi kubectl không trả lời gì cả?</strong> Khi đó cả sáu bước trên không còn đường để đi, và bạn phải đi vòng qua máy. Ba thứ cần xem: container apiserver (bằng <code>crictl</code>, công cụ nói chuyện thẳng với runtime), thư mục manifest static pod, và log pod trên đĩa node. Chương 10 (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>) làm kỹ; đây là bản rút gọn:</p>
<pre><code class="language-bash"># SSH vào node control plane (kubectl đã chết nên đi vòng bằng runtime)
sudo crictl ps -a | grep kube-apiserver     # container apiserver còn chạy hay vừa thoát?
sudo crictl logs &lt;id&gt;                        # đọc lý do nó thoát (id lấy từ cột đầu của lệnh trên)
ls /etc/kubernetes/manifests                 # manifest static pod — gõ sai ở đây là thủ phạm hay gặp
sudo ls /var/log/pods                        # log của các pod ngay trên đĩa node</code></pre>

<h3>4. CNCF, Linux Foundation và kỳ thi CKA</h3>
<p>Kubernetes do các kỹ sư Google công bố mã nguồn mở với commit đầu tiên ngày 06/06/2014; ngày 21/07/2015 phát hành v1.0 và được tặng cho CNCF (Cloud Native Computing Foundation — Quỹ Điện toán Đám mây Gốc), một quỹ trung lập nằm dưới Linux Foundation (LF). Lịch sử Borg → Kubernetes đã kể ở khoá kubernetes. Phần mới ở khoá này là hệ quả: khi một công nghệ thuộc quỹ trung lập, quỹ đó cũng dựng <strong>chứng chỉ chuẩn</strong> để nhà tuyển dụng có một thước đo chung.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">06/06/2014</span><span class="lz-t">Commit đầu tiên</span><span class="lz-d">Kubernetes mã nguồn mở (Google).</span></div>
  <div class="lz-step"><span class="lz-k">21/07/2015</span><span class="lz-t">v1.0 + CNCF</span><span class="lz-d">Dự án được tặng cho CNCF dưới Linux Foundation.</span></div>
  <div class="lz-step"><span class="lz-k">v1.24</span><span class="lz-t">Gỡ dockershim</span><span class="lz-d">Node chạy container qua CRI (containerd/CRI-O); trên node dùng crictl.</span></div>
  <div class="lz-step"><span class="lz-k">Từ v1.19</span><span class="lz-t">Mỗi minor vá ~1 năm</span><span class="lz-d">Vì thế nâng cấp cụm là việc định kỳ, không né được.</span></div>
  <div class="lz-step"><span class="lz-k">08/12/2026</span><span class="lz-t">CKA dựa trên v1.37</span><span class="lz-d">Thi thực hành trên terminal, 2 giờ (trang chính thức của LF).</span></div>
</div>
<p>Về chính kỳ thi — theo trang <code>training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/</code> (đọc 08/12/2026): CKA (Certified Kubernetes Administrator — Quản trị viên Kubernetes được chứng nhận) là bài thi <strong>trực tuyến, có giám thị, làm hoàn toàn trên dòng lệnh</strong>: bạn giải nhiều tác vụ trên cụm thật, trong <strong>2 giờ</strong>, theo Kubernetes <strong>v1.37</strong>. Môi trường thi dùng bản minor mới nhất trong khoảng 4–8 tuần sau khi Kubernetes phát hành. Năm mảng kiến thức:</p>
<table><thead><tr><th>Mảng (domain)</th><th>Tỉ trọng</th><th>Khoá này phủ ở</th></tr></thead><tbody>
<tr><td>Troubleshooting (gỡ lỗi cụm, node, thành phần, mạng)</td><td>30%</td><td>Chương 10, rải khắp</td></tr>
<tr><td>Cluster Architecture, Installation &amp; Configuration (RBAC, kubeadm, vòng đời, HA, Helm/Kustomize, CNI/CSI/CRI, CRD)</td><td>25%</td><td>Chương 1–3, 5, 11</td></tr>
<tr><td>Services &amp; Networking (NetworkPolicy, Service, Gateway API, Ingress, CoreDNS)</td><td>20%</td><td>Chương 6</td></tr>
<tr><td>Workloads &amp; Scheduling (rolling update, ConfigMap/Secret, autoscaling, affinity…)</td><td>15%</td><td>Chương 7–8</td></tr>
<tr><td>Storage (StorageClass, cấp phát động, PV/PVC)</td><td>10%</td><td>Chương 9</td></tr>
</tbody></table>
<div class="callout warn"><p><strong>Một chi tiết trung thực.</strong> Đề cương hiện hành (v1.37, kho github.com/cncf/curriculum) KHÔNG còn ghi riêng "sao lưu/khôi phục etcd" hay "quản lý chứng chỉ". Khoá này vẫn dạy kỹ cả hai vì đó là việc thật của quản trị viên — nhưng đừng nói "chắc chắn có trong đề". Giá thi, số lần thi lại, thời hạn chứng chỉ: kiểm trang chính thức của Linux Foundation, bài này không ghi để khỏi sai.</p></div>
<p>CKA có hai "anh em": CKAD (Certified Kubernetes Application Developer — dành cho người viết ứng dụng, nối với khoá kubernetes) và CKS (Certified Kubernetes Security Specialist — chuyên bảo mật, nối với khoá cloud-container-security). Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> so sánh ba chứng chỉ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — học thuộc lệnh để thi, không hiểu cụm.</strong> Thi trên terminal có giờ khiến nhiều người luyện lệnh như học thuộc bảng cửu chương. Kết quả: gặp tác vụ gỡ lỗi (30% điểm) là đứng hình vì không biết thành phần nào đang hỏng. Cách tránh: mỗi lệnh gắn với "nó đụng thành phần nào, đọc/ghi ở đâu" — đúng là cách khoá này dạy.</p></div>

<h3>5. Tự host hay managed: việc nào biến mất, việc nào còn</h3>
<p>Managed Kubernetes (EKS của AWS, GKE của Google Cloud, AKS của Azure) nghĩa là nhà cung cấp vận hành control plane hộ bạn: bạn không SSH vào máy chạy apiserver hay etcd. Nhưng "managed" không phải "hết việc". Bảng dưới là bức tranh định tính (chi tiết từng hãng khác nhau — đọc trang chia sẻ trách nhiệm của nhà cung cấp):</p>
<table><thead><tr><th>Việc</th><th>Cụm tự host (kubeadm…)</th><th>Cụm managed</th></tr></thead><tbody>
<tr><td>Chạy và vá apiserver, etcd, scheduler</td><td>Của đội bạn</td><td>Nhà cung cấp</td></tr>
<tr><td>Chứng chỉ của control plane</td><td>Của đội bạn (hết hạn sau 1 năm nếu không gia hạn)</td><td>Nhà cung cấp lo phần control plane</td></tr>
<tr><td>Sao lưu etcd</td><td>Của đội bạn, và phải diễn tập khôi phục</td><td>Nhà cung cấp; dữ liệu ứng dụng vẫn là việc bạn</td></tr>
<tr><td>Quyết định lúc nào nâng cấp, kiểm ứng dụng/add-on còn chạy</td><td>Của đội bạn</td><td>VẪN của đội bạn (nhà cung cấp chỉ cho nút bấm)</td></tr>
<tr><td>Nâng cấp node worker, hệ điều hành node</td><td>Của đội bạn</td><td>Tuỳ loại nhóm node — thường vẫn có phần của bạn</td></tr>
<tr><td>RBAC, quota, LimitRange, NetworkPolicy, taint/affinity</td><td>Của đội bạn</td><td>Của đội bạn</td></tr>
<tr><td>Add-on (CNI, CoreDNS, ingress controller, CSI)</td><td>Của đội bạn</td><td>Một phần do nhà cung cấp, cấu hình vẫn của bạn</td></tr>
<tr><td>Gỡ lỗi "vì sao Pod Pending / node NotReady"</td><td>Của đội bạn</td><td>Của đội bạn</td></tr>
</tbody></table>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Ứng dụng + manifest</span><span class="lz-v">Luôn là việc của đội dự án</span></div>
  <div class="lz-layer"><span class="lz-k">Chính sách cụm: RBAC, quota, mạng, lập lịch</span><span class="lz-v">Luôn là việc của đội quản trị — kể cả khi managed</span></div>
  <div class="lz-layer"><span class="lz-k">Add-on và node worker</span><span class="lz-v">Chia sẻ: tuỳ nhà cung cấp và loại node</span></div>
  <div class="lz-layer"><span class="lz-k">Control plane (apiserver, etcd…)</span><span class="lz-v">Managed ⇒ nhà cung cấp; tự host ⇒ đội bạn</span></div>
</div>
<p>Vậy vì sao vẫn có đội tự host? Định tính: dữ liệu hoặc quy định buộc hạ tầng phải nằm trong trung tâm dữ liệu của khách hàng (ngân hàng, viễn thông, cơ quan nhà nước…), cần kiểm soát phiên bản/cấu hình sâu, hoặc chạy trên máy không thuộc đám mây công cộng. Với dự án outsourcing, đó là lúc khách hàng nói "cụm của chúng tôi, chạy trong mạng của chúng tôi" và đội bạn phải biết dựng, nâng cấp, cứu nó. Kể cả khi bạn chỉ dùng managed, hiểu bên trong giúp bạn đọc đúng thông báo lỗi của nhà cung cấp.</p>

<h3>6. Thẻ ra vào có hạn một năm: chứng chỉ cụm</h3>
<p>Trong cụm kubeadm, mọi thành phần nói chuyện bằng TLS và chứng minh danh tính bằng chứng chỉ. Theo tài liệu <em>Certificate Management with kubeadm</em>: mọi chứng chỉ không phải CA do kubeadm sinh (chứng chỉ phục vụ của apiserver, etcd… lẫn chứng chỉ client) đều <strong>hết hạn sau 1 năm</strong>; chứng chỉ CA mặc định <strong>10 năm</strong>; <code>kubeadm upgrade</code> tự gia hạn; kubelet tự xoay chứng chỉ client của nó. Hai tham số nằm trong ClusterConfiguration <code>kubeadm.k8s.io/v1beta4</code>:</p>
<pre><code class="language-yaml">apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.0
controlPlaneEndpoint: "cp1.lab.local:6443"
certificateValidityPeriod: 8760h
caCertificateValidityPeriod: 87600h
networking:
  podSubnet: 10.244.0.0/16
  serviceSubnet: 10.96.0.0/12</code></pre>
<p>Bên dưới là phần <strong>chạy thật ở máy soạn</strong> (openssl 4.1.0, ngày 09/12/2026): dựng một CA tên <code>kubernetes</code> hạn 10 năm, ký chứng chỉ client với <code>O=labflow-dev</code>, <code>CN=cuong</code> hạn 1 năm, rồi bắt openssl xét chuỗi ở thời điểm "400 ngày nữa". Đây chỉ là PKI đồ chơi để quan sát, <em>không phải</em> CA của cụm thật. Bạn gõ lại được bằng các lệnh sau:</p>
<pre><code class="language-bash">mkdir -p lab &amp;&amp; cd lab
openssl ecparam -name prime256v1 -genkey -noout -out ca.key
openssl req -x509 -new -key ca.key -subj '/CN=kubernetes' -days 3650 -out ca.crt
openssl ecparam -name prime256v1 -genkey -noout -out cuong.key
openssl req -new -key cuong.key -subj '/O=labflow-dev/CN=cuong' -out cuong.csr
openssl x509 -req -in cuong.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -out cuong.crt
openssl x509 -in cuong.crt -noout -subject -startdate -enddate
openssl verify -attime "$(( $(date +%s) + 400*86400 ))" -CAfile ca.crt cuong.crt</code></pre>
<div class="out">== CA cụm
subject=CN=kubernetes
notBefore=Dec  9 13:41:47 2026 GMT
notAfter=Dec  6 13:41:47 2036 GMT
== chứng chỉ client của Cường
subject=O=labflow-dev, CN=cuong
notBefore=Dec  9 13:41:47 2026 GMT
notAfter=Dec  9 13:41:47 2027 GMT
== còn hiệu lực sau 30 ngày nữa không? (x509 -checkend 2592000)
Certificate will not expire
== xác minh chuỗi tại thời điểm "400 ngày nữa" (verify -attime)
O=labflow-dev, CN=cuong
error 10 at 0 depth lookup: certificate has expired
error tmp/cka08/cuong.crt: verification failed
exit code = 2
== xác minh ngay bây giờ
tmp/cka08/cuong.crt: OK</div>
<p>Dòng <code>certificate has expired</code> chính là cảm giác của người quản trị khi một năm trôi qua mà không ai gia hạn. Trên cụm thật, <code>kubectl</code> sẽ trả lỗi x509 (certificate has expired or is not yet valid) — vì chứng chỉ phục vụ của chính apiserver cũng hết hạn cùng ngày, nên kubectl dừng ngay ở bắt tay TLS (xem bẫy ở mục 3) — kể định tính vì đây là sự cố kinh điển của cụm kubeadm; bài (2/2) kể ba thảm hoạ như thế. Thêm một mô phỏng nhỏ đọc đúng tệp YAML ở trên, đổi <code>8760h</code> ra ngày và đặt cảnh báo:</p>
<div class="out">ClusterConfiguration (kubeadm.k8s.io/v1beta4) clusterName=labflow kubernetesVersion=v1.37.0
certificateValidityPeriod=8760h → 365 ngày
caCertificateValidityPeriod=87600h → 3650 ngày
chứng chỉ client demo 01: 365 ngày; CA demo 01: 3650 ngày</div>
<div class="out">sau   0 ngày: còn  365 ngày → ổn
sau 200 ngày: còn  165 ngày → ổn
sau 334 ngày: còn   31 ngày → ổn
sau 336 ngày: còn   29 ngày → CẢNH BÁO — gia hạn ngay
sau 350 ngày: còn   15 ngày → CẢNH BÁO — gia hạn ngay
sau 364 ngày: còn    1 ngày → CẢNH BÁO — gia hạn ngay
sau 365 ngày: còn    0 ngày → HẾT HẠN — kubectl sẽ báo x509
sau 366 ngày: còn   -1 ngày → HẾT HẠN — kubectl sẽ báo x509</div>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Đây KHÔNG phải <code>kubeadm certs check-expiration</code>. Ngưỡng 30 ngày do bài tự chọn, không phải mặc định công cụ nào. Lệnh thật (trên máy của bạn) ở mục 9.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "cụm chạy ổn nên không cần theo dõi chứng chỉ".</strong> Chứng chỉ hết hạn không báo trước bằng lỗi nhỏ: tới đúng ngày, một thành phần từ chối thành phần kia. Phòng: <code>kubeadm certs check-expiration</code> trong lịch kiểm tra định kỳ, cảnh báo ≥ 30 ngày trước, và nâng cấp cụm ít nhất mỗi năm một lần (vì <code>kubeadm upgrade</code> tự gia hạn) — chi tiết ở Chương 5.</p></div>

<h3>7. Hội đồng biểu quyết: quorum của etcd</h3>
<p>etcd chạy nhiều thành viên và dùng thuật toán đồng thuận Raft: một thay đổi chỉ được ghi khi <strong>đa số</strong> thành viên đồng ý. Công thức quorum = ⌊n/2⌋ + 1 (⌊ ⌋ là làm tròn xuống). Ví dụ số: 5 thành viên → 5/2 = 2,5, làm tròn xuống 2, cộng 1 = 3, tức cần ít nhất 3 phiếu và chịu được mất 2. Hãy nghĩ tới hội đồng chung cư: 3 người vắng 1 vẫn biểu quyết được; vắng 2 thì tê liệt — không phải vì mất dữ liệu mà vì không đủ phiếu.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/ (quorum = đa số). Bỏ qua: bầu leader, log, mạng.
thành_viên  quorum  chịu_mất_tối_đa
         1       1                0
         2       2                0
         3       2                1
         4       3                1
         5       3                2
         6       4                2
         7       4                3
--- kịch bản
3 thành viên, còn sống 3: GHI ĐƯỢC
3 thành viên, còn sống 2: GHI ĐƯỢC
3 thành viên, còn sống 1: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)
4 thành viên, còn sống 3: GHI ĐƯỢC
4 thành viên, còn sống 2: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)
5 thành viên, còn sống 3: GHI ĐƯỢC
5 thành viên, còn sống 2: KHÔNG GHI ĐƯỢC (đọc tuyến tính cũng lỗi; apiserver chỉ còn dữ liệu cache)</div>
<p>Cột cuối của bảng kịch bản nói "KHÔNG GHI ĐƯỢC" chứ không nói "chỉ đọc": khi mất quorum etcd từ chối cả ghi lẫn đọc tuyến tính (linearizable — đọc bảo đảm thấy dữ liệu mới nhất), nên apiserver chỉ còn phục vụ được dữ liệu trong cache của nó, có thể cũ. Hai điều đọc ra từ bảng: (1) 3 thành viên chịu mất 1, 5 chịu mất 2; (2) 4 thành viên cũng chỉ chịu mất 1 — số chẵn tốn thêm máy mà không thêm khả năng chịu lỗi, nên người ta chọn số lẻ. (Raft chi tiết sẽ học sâu ở khoá distributed-systems; chương 4 của khoá này dạy sao lưu, khôi phục.)</p>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Đây chỉ là phép tính quorum theo tài liệu <em>Operating etcd clusters for Kubernetes</em>; không có bầu leader, log hay mạng. Nó nói "ghi được hay không", không nói dữ liệu có an toàn không — dữ liệu an toàn nhờ bản sao lưu, không nhờ quorum.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "có 3 thành viên etcd là đã có sao lưu".</strong> 3 thành viên chỉ chống mất 1 máy. Xoá nhầm một đối tượng, hay hỏng đĩa lan ra cả ba, thì cả ba cùng mất. Bản sao lưu phải nằm NGOÀI cụm, và phải từng được khôi phục thử.</p></div>

<h3>8. Lệch phiên bản và thứ tự nâng cấp</h3>
<p>Kubernetes cho phép các thành phần lệch phiên bản trong giới hạn (Version Skew Policy): trong cụm HA các kube-apiserver lệch nhau tối đa 1 bản minor; kubelet không được mới hơn kube-apiserver và được cũ hơn tối đa 3 bản minor; kubeadm chỉ nâng từng bản minor một. Dự án duy trì 3 nhánh mới nhất (hiện là 1.37, 1.36, 1.35).</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chỉ kiểm số phiên bản minor, bỏ qua kubectl/kube-proxy/scheduler và mọi chi tiết khác.
A. cp 1.36, worker 1.35: hợp lệ
B. cp 1.36 nhưng worker 1.37: KHÔNG HỢP LỆ — kubelet w1 (1.37.0) mới hơn một apiserver
C. HA: apiserver 1.36 + 1.37 (đang nâng dở): hợp lệ
D. HA: apiserver 1.35 + 1.37: KHÔNG HỢP LỆ — apiserver lệch nhau &gt; 1 minor
E. cp 1.37, worker 1.33: KHÔNG HỢP LỆ — kubelet w1 (1.33.9) cũ hơn apiserver &gt; 3 minor
F. cp 1.37, worker 1.34: hợp lệ
--- kế hoạch nâng cp1 từ 1.35 lên 1.37 (kubeadm đi từng minor một)
 1. cp1: nâng gói kubeadm lên 1.36 → kubeadm upgrade plan → kubeadm upgrade apply v1.36.x → nâng kubelet + kubectl của cp1 + restart kubelet
 2.   w1: nâng gói kubeadm 1.36 → kubeadm upgrade node → drain w1 → nâng kubelet + kubectl 1.36 + restart kubelet → uncordon w1
 3.   w2: nâng gói kubeadm 1.36 → kubeadm upgrade node → drain w2 → nâng kubelet + kubectl 1.36 + restart kubelet → uncordon w2
 4. cp1: nâng gói kubeadm lên 1.37 → kubeadm upgrade plan → kubeadm upgrade apply v1.37.x → nâng kubelet + kubectl của cp1 + restart kubelet
 5.   w1: nâng gói kubeadm 1.37 → kubeadm upgrade node → drain w1 → nâng kubelet + kubectl 1.37 + restart kubelet → uncordon w1
 6.   w2: nâng gói kubeadm 1.37 → kubeadm upgrade node → drain w2 → nâng kubelet + kubectl 1.37 + restart kubelet → uncordon w2
(Control plane thứ hai trở đi nếu có: kubeadm upgrade node, KHÔNG dùng upgrade apply.)
(Chỉ in kế hoạch — không chạy lệnh nào; lệnh thật học ở Chương 3.)</div>
<div class="callout warn"><p><strong>Mô phỏng ≠ thật.</strong> Quy tắc theo <code>kubernetes.io/releases/version-skew-policy/</code>, chỉ so số minor; bỏ qua kubectl, kube-proxy, scheduler và mọi thành phần khác. Kế hoạch chỉ in ra, không chạy lệnh nào.</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Sao lưu etcd</span><span class="lz-d">Trước mọi thay đổi ở control plane.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Control plane đầu tiên</span><span class="lz-d">Nâng kubeadm → <code>kubeadm upgrade plan</code> → <code>kubeadm upgrade apply</code>, rồi nâng kubelet + kubectl của chính node đó và restart kubelet. Control plane thứ hai trở đi dùng <code>kubeadm upgrade node</code>, KHÔNG dùng apply.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Từng worker</span><span class="lz-d">Nâng kubeadm → <code>kubeadm upgrade node</code> → drain (mời pod sang chỗ khác) → nâng kubelet + kubectl và restart kubelet → uncordon.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm lại</span><span class="lz-d">Node Ready, pod Running, add-on tương thích.</span></div>
</div>
<p>Sự cố thật liên quan: Reddit "Pi-Day" ngày 14/03/2023 khi nâng cụm 1.23 → 1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn, cấu hình Calico chọn nhầm. Bài học: nâng cấp không chỉ là "bấm nâng" mà còn đọc ghi chú phát hành và thử trên cụm giống thật. (Danh mục k8s.af ở cuối bài có liên kết tới câu chuyện này.)</p>

<h3>9. Chạy trên máy bạn: nhìn bản đồ thật bằng cụm kind</h3>
<p>Phần này là lệnh cho <strong>bạn</strong> gõ trên cụm kind dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">Bài 0.1</a> — máy soạn không có cụm nên bài không in kết quả. Ngay dưới là điều bạn cần thấy.</p>
<pre><code class="language-bash">kind create cluster --name cka          # bỏ qua nếu bạn đã có cụm từ bài 0.1
kubectl get nodes
kubectl -n kube-system get pods -o wide
docker ps --format '{{.Names}}'            # xem tên thật của container node (kind thường đặt &lt;tên cụm&gt;-control-plane)
docker exec cka-control-plane ls /etc/kubernetes/manifests          # nếu tên khác, thay cka-control-plane bằng tên vừa thấy
docker exec cka-control-plane kubeadm certs check-expiration</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> (0) <code>docker ps --format</code> in ra tên container node, với cụm đặt tên <code>cka</code> thường là <code>cka-control-plane</code>; nếu bạn thấy tên khác thì thay vào hai lệnh <code>docker exec</code>. (1) <code>get nodes</code>: một node vai trò <code>control-plane</code>, STATUS <code>Ready</code>. (2) <code>-n kube-system get pods</code>: có Pod <code>etcd-…</code>, <code>kube-apiserver-…</code>, <code>kube-controller-manager-…</code>, <code>kube-scheduler-…</code> (tên kết thúc bằng tên node — đây là "pod gương" của static pod), cột STATUS <code>Running</code>. (3) <code>ls /etc/kubernetes/manifests</code>: bốn tệp YAML tương ứng. (4) <code>check-expiration</code>: một bảng gồm các cột CERTIFICATE, EXPIRES, RESIDUAL TIME, với thời gian còn lại gần một năm cho chứng chỉ client và gần mười năm cho CA. <strong>Đạt khi:</strong> bạn đếm đúng 4 tệp manifest và đọc được ngày hết hạn của <code>apiserver</code>.</p></div>
<p><strong>Tác vụ kiểu CKA</strong> (bài tập luyện do khoá tự soạn, không phải đề thật; gợi ý 6 phút). Đề: "Trên cụm của bạn, ghi tên các Pod của control plane (chỉ bốn thành phần) vào <code>/tmp/cp-pods.txt</code>; sau đó sinh manifest một Role <code>pod-editor</code> ở namespace <code>labflow</code> cho phép get/list/watch/create pod, lưu vào <code>role.yaml</code>."</p>
<pre><code class="language-bash"># Tác vụ 1: ghi tên các Pod control plane vào /tmp/cp-pods.txt
kubectl -n kube-system get pods -o name | grep -E 'etcd|kube-apiserver|kube-controller-manager|kube-scheduler' &gt; /tmp/cp-pods.txt
wc -l /tmp/cp-pods.txt

# Tác vụ 2: sinh manifest Role rồi đọc lại
kubectl create role pod-editor --verb=get,list,watch,create --resource=pods -n labflow --dry-run=client -o yaml &gt; role.yaml
grep -A3 rules role.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>wc -l</code> in <code>4</code> trên cụm một control plane; <code>role.yaml</code> có <code>kind: Role</code> với phần <code>rules</code> liệt kê resource <code>pods</code> và bốn verb. <strong>Đạt khi:</strong> cả hai tệp đúng nội dung và bạn làm xong trong khoảng 6 phút bằng lệnh imperative, không soạn YAML tay.</p></div>

<h3>10. Với cuongthai.com: một VPS, không có cụm — việc này đang làm thế nào</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên một VPS, build ảnh ở máy nhà, tráo bằng script <code>deploy-nha.sh</code>, bí mật nằm ở tệp <code>.env</code> trên VPS. Không có control plane nào cả — nhưng nhiều việc của quản trị cụm có "họ hàng" ở đây. (Chứng chỉ TLS không có dòng riêng: tư liệu của bài không nói chứng chỉ nào do ai cấp và gia hạn, nên bài không khẳng định — hãy tự kiểm trong cấu hình Cloudflare/nginx.)</p>
<table><thead><tr><th>Việc ở cụm tự quản trị</th><th>Họ hàng ở cuongthai.com</th><th>Khác ở chỗ nào</th></tr></thead><tbody>
<tr><td>Sao lưu snapshot etcd</td><td>Việc sao lưu PostgreSQL</td><td>Cùng nguyên tắc: bản sao chưa từng khôi phục thử thì chưa phải bản sao</td></tr>
<tr><td>etcd hết quota / đĩa chậm</td><td>Đĩa VPS tụt còn 1,8 GB làm một lần deploy chết giữa chừng (18/08/2026); cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL</td><td>Ở cụm, đĩa chậm hay đầy của etcd làm cả cụm không ghi được</td></tr>
<tr><td>Nâng cấp cụm hỏng</td><td>Tráo nhầm ảnh làm API 502 khoảng bảy phút (18/08/2026)</td><td>Ở cụm có drain, PDB (PodDisruptionBudget — giới hạn số Pod được tắt cùng lúc khi drain) và nâng từng node để thu hẹp tác hại</td></tr>
<tr><td>Secret trong etcd mặc định không mã hoá</td><td>Bí mật ở .env trên VPS</td><td>Cả hai đều là "ai đọc được đĩa là đọc được bí mật"</td></tr>
<tr><td>Tệp kubeadm config trong Git</td><td>Script deploy-nha.sh trong Git</td><td>Cùng tinh thần: hạ tầng là thứ đọc lại được</td></tr>
</tbody></table>
<div class="callout danger"><p><strong>Đừng dựng kubeadm trên VPS 6 GB của cuongthai.com.</strong> Control plane ngốn RAM, thêm etcd, chứng chỉ, CNI và nâng cấp hằng năm mà không đem lại lợi ích của nhiều máy. Một VPS + Compose + script có chốt kiểm vẫn là lựa chọn đúng. Tự quản trị cụm đáng khi: có nhiều đội cùng dùng chung hạ tầng, có yêu cầu pháp lý/khách hàng buộc tự host, và có người chịu trách nhiệm trực — nếu thiếu một trong ba, hãy chọn managed hoặc đừng dùng Kubernetes.</p></div>

<h3>11. Ở công ty làm thế nào</h3>
<p>Ở khách hàng ngân hàng hay viễn thông tự host cụm, quản trị viên không "gõ lệnh cho vui". Họ làm theo quy trình:</p>
<ul>
<li><strong>Tệp cấu hình kubeadm nằm trong Git</strong>; dựng lại cụm từ tệp, không từ trí nhớ (xem <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>).</li>
<li><strong>Nâng cấp theo lịch</strong>: vì mỗi bản minor chỉ được vá khoảng một năm, lịch nâng cấp là việc cố định, đi kèm change request trước khi động vào control plane.</li>
<li><strong>Sao lưu etcd tự động ra ngoài cụm và diễn tập khôi phục định kỳ</strong> — bản sao chưa khôi phục thử thì chưa tính.</li>
<li><strong>Cảnh báo chứng chỉ sắp hết hạn</strong> chạy trong hệ thống giám sát (Prometheus — xem khoá observability-monitoring).</li>
<li><strong>Runbook node NotReady</strong>: ai trực, kiểm gì đầu tiên, khi nào leo thang.</li>
<li><strong>Quyền cluster-admin chỉ vài người</strong>, có lối vào khẩn cấp (break-glass — tài khoản quyền cao cất kín, chỉ mở khi sự cố) được ghi lại để xem xét sau.</li>
<li>Với cụm managed (EKS/GKE/AKS): phần control plane do nhà cung cấp, nhưng nâng cấp, add-on, quota, lập lịch vẫn là việc của đội.</li>
</ul>
<p>Tuần đầu của một intern DevOps ở dự án như vậy thường là: đọc runbook, được cấp kubeconfig quyền hẹp, đọc log, xem dashboard, và nhìn người khác làm change request — hiếm khi được chạm vào control plane ngay. Điều bạn mang vào tuần đó là hiểu <em>vì sao</em> các quy trình trên tồn tại.</p>

<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher) — "Đường đi của một lệnh <code>kubectl apply</code> là gì?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> kubectl đọc kubeconfig, gửi HTTPS tới kube-apiserver; apiserver xác thực, phân quyền (RBAC), chạy admission mutating rồi kiểm schema rồi admission validating, cuối cùng ghi vào etcd. Scheduler, controller và kubelet nhận thay đổi qua cơ chế watch và đưa thực tế về khớp.</li>
<li><em>Đào sâu:</em> "Vì sao mọi thành phần chỉ nói chuyện qua apiserver mà không ghi thẳng etcd?" — một cửa để kiểm soát và ghi nhận; chỉ apiserver biết khuôn của API.</li>
<li><em>Lỗi hay gặp:</em> bỏ sót admission, hoặc nói scheduler "tạo pod" (nó chỉ gán node).</li>
</ul>
<p><strong>Câu 2 (intern → 1 năm) — "Node NotReady: bạn làm gì đầu tiên?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>kubectl describe node</code> xem Conditions và sự kiện; sau đó vào chính node: <code>systemctl status kubelet</code>, <code>journalctl -u kubelet</code>, kiểm container runtime, đĩa, bộ nhớ, và mạng/CNI.</li>
<li><em>Đào sâu:</em> "Nếu kubectl không trả lời thì sao?" — đi vòng bằng SSH vào node control plane: <code>crictl ps -a | grep kube-apiserver</code> xem container có chạy không, <code>crictl logs &lt;id&gt;</code> đọc lý do thoát, rồi xem <code>/etc/kubernetes/manifests</code> (manifest static pod, hay gõ sai) và <code>/var/log/pods</code> (log pod trên đĩa).</li>
<li><em>Lỗi hay gặp:</em> xoá node hoặc khởi động lại máy trước khi đọc log.</li>
</ul>
<p><strong>Câu 3 (1–2 năm) — "etcd mất quorum thì sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> với 3 thành viên mất 2, cụm không ghi được nữa: không tạo/sửa đối tượng, không tự lành. Pod đang chạy trên node thường vẫn chạy vì kubelet giữ chúng. Cách xử lý tuỳ còn bao nhiêu thành viên. (a) Còn đa số (ví dụ 3 thành viên còn 2): KHÔNG restore — cụm vẫn ghi được; xoá thành viên hỏng (<code>etcdctl member remove</code>) rồi thêm lại (<code>member add</code>) để nó đồng bộ từ các thành viên còn sống. (b) Mất đa số, không cứu được: khôi phục từ snapshot cho cả cụm — dừng apiserver (nhấc manifest của nó ra khỏi <code>/etc/kubernetes/manifests</code>), chạy <code>etcdutl snapshot restore</code> ra một thư mục dữ liệu MỚI (không đè thư mục cũ), rồi sửa manifest static pod etcd để dùng thư mục mới (với kubeadm: đổi hostPath của volume dữ liệu, hoặc đổi <code>--data-dir</code> kèm mountPath cho khớp), đưa apiserver về. Cụm nhiều control plane: restore cùng một snapshot trên từng node với <code>--name</code>/<code>--initial-cluster</code> tương ứng (chi tiết ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>).</li>
<li><em>Đào sâu:</em> "Vì sao 4 thành viên không tốt hơn 3?" — quorum 3, vẫn chịu mất 1.</li>
<li><em>Lỗi hay gặp:</em> nói "mất dữ liệu" (mất quorum ≠ mất dữ liệu) hoặc không nhắc gì tới sao lưu.</li>
</ul>
<p><strong>Câu 4 (3+ năm) — "Chứng chỉ cụm hết hạn thì sửa thế nào, và nâng cấp cụm không gián đoạn ra sao?"</strong></p>
<ul>
<li><em>Trả lời mẫu:</em> <code>kubeadm certs check-expiration</code>, rồi <code>kubeadm certs renew all</code>, khởi động lại các static pod control plane và cập nhật kubeconfig. Nâng cấp không gián đoạn: sao lưu etcd, control plane HA nâng lần lượt, mỗi worker: nâng kubeadm → <code>kubeadm upgrade node</code> → drain → nâng kubelet + restart → uncordon; workload có ≥ 2 bản và PodDisruptionBudget (PDB — giới hạn số Pod được tắt cùng lúc khi drain), đi từng minor một.</li>
<li><em>Đào sâu:</em> "Làm sao để lần sau không bị bất ngờ?" — cảnh báo hạn chứng chỉ + lịch nâng cấp hằng năm.</li>
<li><em>Lỗi hay gặp:</em> nhảy cóc phiên bản; quên restart static pod sau khi renew.</li>
</ul>

<h3>13. Ai làm nghề này, và chứng chỉ giúp gì</h3>
<p>Công việc quản trị cụm thường nằm ở các vị trí: DevOps engineer, SRE (Site Reliability Engineer — kỹ sư độ tin cậy hệ thống), Platform engineer (xây nền tảng nội bộ cho các đội), hoặc quản trị viên hệ thống chuyển sang cloud-native. Ở công ty outsourcing như FPT Software, có dự án khách hàng yêu cầu chạy trên cụm Kubernetes tự host (ngân hàng, viễn thông — nói định tính); khi đó đội phải có người đọc được control plane, không chỉ biết <code>kubectl apply</code>. Với intern DevOps, chứng chỉ CKA không bắt buộc, nhưng là bằng chứng cho thấy bạn đã tự tay làm các tác vụ trên cụm thật dưới áp lực thời gian — thứ khó chứng minh bằng bảng điểm.</p>

<h3>14. Hệ thống lớn thật và bài học (góc kẻ xấu / sự cố)</h3>
<ul>
<li><strong>Reddit — 14/03/2023 (Pi-Day):</strong> sự cố khi nâng cụm từ 1.23 lên 1.24; nhãn <code>node-role.kubernetes.io/master</code> không còn nên cấu hình mạng chọn nhầm. Bài học: đọc ghi chú phát hành, thử trên cụm giống thật.</li>
<li><strong>Datadog — 08/03/2023:</strong> một bản cập nhật systemd tự động làm systemd-networkd xoá các route do Cilium quản lý, khiến các node mất kết nối (theo bài hậu kiểm của chính Datadog, bài chỉ lấy đúng mức đó). Bài học: tầng hệ điều hành và tầng cụm dính nhau; cập nhật máy cũng là một thay đổi cụm.</li>
<li><strong>Chứng chỉ hết hạn:</strong> sự cố kinh điển của cụm kubeadm (kể định tính, không gắn tên công ty): cụm "tự nhiên" từ chối kubectl vì lỗi x509. Phòng: cảnh báo hạn + nâng cấp định kỳ.</li>
<li><strong>Admission webhook chết:</strong> theo tài liệu admission, nếu webhook cấu hình <code>failurePolicy: Fail</code> mà dịch vụ webhook không trả lời thì yêu cầu bị từ chối — có thể khiến cả cụm không tạo được Pod. Phòng: chọn failurePolicy có chủ đích, loại trừ namespace hệ thống.</li>
</ul>
<p><strong>Nguồn, nói cho rõ.</strong> Vụ Reddit có trong danh mục k8s.af (Kubernetes Failure Stories) với tên mục "You Broke Reddit: The Pi-Day Outage" — trang k8s.af là một danh sách dài không có neo riêng, nên mở trang và tìm theo tên. Vụ Datadog KHÔNG có trong k8s.af (đã kiểm ngày 09/12/2026); nguồn của nó là bài hậu kiểm của Datadog, có thẻ liên kết ở cuối bài.</p>
<p><strong>Còn ai chạy Kubernetes ở quy mô lớn?</strong> Ý của bài mở đầu khoá là dẫn những hệ thống lớn có nguồn chính thống. Trang case study của kubernetes.io trả lỗi 404 khi kiểm ngày 09/12/2026, nên bài KHÔNG nêu tên tổ chức, quy mô cụm hay chuyện tự host nào mà không đọc được nguồn; phần này vì thế chỉ gồm sự cố. Muốn tìm ví dụ, đọc danh mục case study của CNCF (thẻ liên kết ở cuối bài) và với từng trường hợp tự ghi lại: họ tự host hay managed, quy mô bao nhiêu, bài viết năm nào.</p>

<h3>15. Khoá này nằm đâu trên bản đồ</h3>
<table><thead><tr><th>Khoá</th><th>Học trước / kèm / sau</th><th>Quan hệ với khoá này</th></tr></thead><tbody>
<tr><td>kubernetes</td><td>Học trước</td><td>NỀN ỨNG DỤNG, bắt buộc học trước (ít nhất các chương Pod → Service → cấu hình → RBAC cơ bản).</td></tr>
<tr><td>linux-bash</td><td>Học trước</td><td>systemd, journalctl, cgroups, swap, tường lửa — kubelet là unit systemd, node hỏng thì vào đây.</td></tr>
<tr><td>networking-for-developers</td><td>Học trước (hoặc kèm Chương 6)</td><td>CIDR, DNS, TLS — nền cho mạng pod, CoreDNS, PKI cụm.</td></tr>
<tr><td>docker</td><td>Học trước</td><td>Container runtime và ảnh OCI mà kubelet gọi qua CRI.</td></tr>
<tr><td>observability-monitoring</td><td>Học kèm</td><td>Prometheus cho cụm, cảnh báo chứng chỉ sắp hết hạn.</td></tr>
<tr><td>distributed-systems</td><td>Học sau</td><td>Raft/etcd sâu — sẽ học kỹ ở đó (khoá đang soạn).</td></tr>
<tr><td>infrastructure-as-code</td><td>Học sau</td><td>Dựng máy và cụm bằng Terraform/Ansible — sẽ học kỹ ở đó.</td></tr>
<tr><td>cloud-container-security, devsecops</td><td>Học sau</td><td>Bảo mật cụm sâu, hướng CKS — sẽ học kỹ ở đó.</td></tr>
<tr><td>aws-devops-pro (EKS), cloud-aws</td><td>Học sau</td><td>Cụm managed trên AWS.</td></tr>
<tr><td>incident-response</td><td>Học sau</td><td>Trực sự cố khi cụm hỏng — sẽ học kỹ ở đó.</td></tr>
</tbody></table>
<p>Kiến thức nền cần trước: khoá <a href="/courses/kubernetes">Kubernetes</a>, <a href="/courses/linux-bash">Linux &amp; Bash</a> (systemd, journalctl), <a href="/courses/networking-for-developers">Networking for Developers</a> (IP, CIDR, DNS), <a href="/courses/docker">Docker</a>. Lộ trình liên quan: <a href="/roadmap/kubernetes">Kubernetes</a>, <a href="/roadmap/devops">DevOps</a>.</p>

<h3>16. Dự án xuyên suốt: "Cụm LabFlow tự quản trị"</h3>
<p>Mỗi chương kết thúc bằng một <strong>mốc</strong> của cùng một dự án. Cuối khoá bạn có một cụm ba node tự dựng, nâng cấp, sao lưu, diễn tập sự cố và bàn giao.</p>
<ul>
<li><strong>Giai đoạn 1 — Dựng cụm (Chương 0–2):</strong> ba máy ảo sẵn sàng → bản đồ control plane của chính cụm → cụm kubeadm + CNI + tệp cấu hình trong Git.</li>
<li><strong>Giai đoạn 2 — Vận hành và bảo vệ (Chương 3–5):</strong> một lần nâng cấp minor + quy trình drain → sao lưu etcd theo lịch + một lần khôi phục thật → kubeconfig cho hai người dùng qua CSR + audit log + mã hoá Secret.</li>
<li><strong>Giai đoạn 3 — Mạng, lập lịch, lưu trữ, gỡ lỗi (Chương 6–10):</strong> mạng cụm kiểm từng tầng + CoreDNS → node GPU giả lập bằng taint/affinity → namespace chuẩn cho hai đội (quota, LimitRange, NetworkPolicy chặn mặc định) → StorageClass + PVC động → sổ tay gỡ lỗi từ 5 lần phá cụm.</li>
<li><strong>Giai đoạn 4 — Hoàn thiện và bàn giao (Chương 11–13):</strong> add-on qua Helm/Kustomize + một chính sách admission → bộ tác vụ luyện thi và câu hỏi phỏng vấn của chính bạn → dựng, vận hành, diễn tập sự cố, bàn giao.</li>
</ul>
<p>Đề tài gợi ý (chọn một hoặc tự chọn): <strong>(a)</strong> cụm cho đồ án SWP391 nhóm bạn; <strong>(b)</strong> cụm "ngân hàng giả lập" cần mã hoá Secret và audit; <strong>(c)</strong> cụm hai đội với quota và NetworkPolicy chặn mặc định; <strong>(d)</strong> cụm có node GPU giả lập cho việc AI; <strong>(e)</strong> ô tự chọn — tự đề xuất đề tài khác, AI sẽ duyệt.</p>
<div class="callout ok"><p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong> Cách chọn: nếu nhóm bạn có đồ án thật, chọn (a); nếu chưa có ý gì, chọn (c) vì ít phụ thuộc nhất; chọn (b) hoặc (d) khi bạn muốn thêm phần mã hoá, audit hay GPU. Chọn xong, nhập đề tài vào ô đăng ký ngay dưới bài này — AI sẽ duyệt đề. Nếu chọn (e), hãy viết 2–3 câu: cụm phục vụ ai, và với mỗi giai đoạn trong bốn giai đoạn trên bạn sẽ chứng minh được gì. Chọn sớm để mỗi chương bạn làm đúng mốc của mình.</p></div>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng PKI đồ chơi bằng bảy lệnh openssl ở mục 6 và đọc ngày hết hạn của chứng chỉ client.</li>
<li>Chạy <code>openssl verify</code> với <code>-attime</code> 400 ngày sau và chép dòng lỗi.</li>
<li>Trên cụm kind: chạy khối lệnh ở mục 9 (dùng đúng tên container mà <code>docker ps</code> in ra) và đếm tệp trong <code>/etc/kubernetes/manifests</code>.</li>
<li>Làm hai tác vụ kiểu CKA ở mục 9 trong 6 phút.</li>
<li>Viết ra giấy, bằng lời của bạn, đường đi sáu bước của một request.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy <code>certificate has expired</code> ở bước 2, đếm đúng 4 tệp manifest, và đọc lại được sáu bước mà không nhìn bài.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">control plane (mặt phẳng điều khiển)</span><span class="v">Nhóm thành phần quyết định trạng thái cụm: apiserver, etcd, scheduler, controller-manager.</span></div>
  <div class="kv"><span class="k">kube-apiserver</span><span class="v">Cổng duy nhất vào cụm; xác thực, phân quyền, admission rồi ghi etcd.</span></div>
  <div class="kv"><span class="k">etcd</span><span class="v">Kho khoá–giá trị lưu toàn bộ trạng thái cụm, dùng Raft.</span></div>
  <div class="kv"><span class="k">quorum (số đại biểu tối thiểu)</span><span class="v">Đa số ⌊n/2⌋+1 thành viên; dưới mức này etcd không ghi được.</span></div>
  <div class="kv"><span class="k">static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy từ tệp YAML trên node, không qua apiserver.</span></div>
  <div class="kv"><span class="k">kubeadm</span><span class="v">Công cụ chính thức dựng và nâng cấp cụm Kubernetes.</span></div>
  <div class="kv"><span class="k">CKA</span><span class="v">Certified Kubernetes Administrator — thi thực hành trên terminal, 2 giờ.</span></div>
  <div class="kv"><span class="k">managed Kubernetes (Kubernetes được quản lý)</span><span class="v">EKS/GKE/AKS: nhà cung cấp vận hành control plane hộ bạn.</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Người dùng cụm lo ứng dụng; quản trị viên lo chính cụm — khi cụm hỏng, công cụ quen thuộc (kubectl) có thể chết cùng.</li>
<li>Mọi yêu cầu qua một cửa (apiserver): xác thực → phân quyền → admission → kiểm schema → ghi etcd.</li>
<li>CKA: thi thực hành trên terminal, 2 giờ, dựa trên v1.37, năm mảng trong đó Troubleshooting 30%.</li>
<li>Managed bỏ phần vận hành control plane nhưng không bỏ RBAC, quota, nâng cấp, add-on, gỡ lỗi.</li>
<li>Mọi chứng chỉ không phải CA do kubeadm sinh (client lẫn serving) hết hạn sau 1 năm, nên phải gia hạn tất cả chứ không chỉ client; etcd cần số thành viên lẻ và bản sao lưu ngoài cụm.</li>
<li>Với cuongthai.com, một VPS + Compose + script vẫn đủ; tự quản trị cụm chỉ đáng khi nhiều đội, bắt buộc tự host và có người trực.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<p>Khoá này bám tài liệu chính thức: kubernetes.io/docs (Administer a Cluster, kubeadm, Upgrading kubeadm clusters, Operating etcd clusters, PKI certificates and requirements, Certificate Management with kubeadm, Version Skew Policy, Debug cluster, Scheduling and Eviction, Resource Quotas, Limit Ranges, Storage Classes, Encrypting Secret Data at Rest, Auditing, Validating Admission Policy), etcd.io/docs/v3.5, đề cương CKA của CNCF, tài liệu Calico, Cilium, CoreDNS, danh mục k8s.af; sách <em>Kubernetes: Up and Running</em> (Brendan Burns, Joe Beda, Kelsey Hightower, Lachlan Evenson).</p>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang thi chính thức: hình thức, thời lượng, mảng kiến thức, phiên bản Kubernetes.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum — đề cương CKA (CKA_Curriculum_v1.37.pdf)</span><span class="lc-sub">Đọc đề cương gốc để biết đúng mỗi mảng được hỏi gì.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">🏗️</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Quy trình dựng cụm chính thức mà Chương 2 sẽ làm từng bước.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Thứ tự nâng cấp control plane và worker; nền của Chương 3.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Giới hạn lệch phiên bản giữa apiserver, kubelet… dùng ở mục 8.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Quorum, sao lưu và khôi phục etcd bằng etcdutl.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Tài liệu gốc của etcd về khôi phục từ snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ của cụm và tệp nằm ở đâu.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn 1 năm, check-expiration, renew — bài toán mục 6.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🩺</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting clusters</span><span class="lc-sub">Điểm bắt đầu gỡ lỗi khi cụm hỏng.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật; tìm mục "You Broke Reddit: The Pi-Day Outage" (Reddit 2023).</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Bài hậu kiểm của chính Datadog: bản cập nhật systemd làm mất route do Cilium quản lý.</span></span>
</a>
<a class="link-card" href="https://www.cncf.io/case-studies/" target="_blank" rel="noopener">
  <span class="lc-ico">🏢</span>
  <span class="lc-body"><span class="lc-title">CNCF — Case studies</span><span class="lc-sub">Danh mục case study của CNCF để tự tìm tổ chức chạy Kubernetes quy mô lớn; ghi lại tự host hay managed, năm bài viết.</span></span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes · 0.2 — Kiến trúc cụm trong một hình</span><span class="lc-sub">Ôn lại bản đồ kiến trúc trước khi mở từng thành phần.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
<a class="link-card lien-ket-cheo" href="/courses/linux-bash/learn?lessonSlug=lnx-11-1-systemd-unit" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Linux &amp; Bash · 11.1 — Unit của systemd</span><span class="lc-sub">kubelet là một unit systemd: nền để gỡ lỗi node.</span></span>
  <span class="lc-cta">OPEN →</span>
</a>
</div>
`,
    },
    {
      title: "Start here (2/2) — The day the control plane died, and how to study this course|||Bắt đầu tại đây (2/2) — Ngày control plane chết, và cách học khoá này",
      slug: "cka-0-9-bat-dau-khi-khong-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Bốn ngày đen của cụm tự quản trị (chứng chỉ hết hạn, mất etcd không sao lưu, nâng cấp nhảy cóc, webhook chết) với demo chạy thật, cách học khoá và cụm LabFlow ba node.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Start here (2/2) · The day the control plane died, and how to study this course</span>
<h2>A cluster does not die by surprise — it dies of deadlines, missing backups and one step too long</h2>
<p class="lead">Lesson 0.8 gave you the map of the cluster-administration job. This lesson tells three black days that wait in every self-built cluster — expired certificates, etcd (the cluster's source-of-truth store) lost without a backup, a leapfrog upgrade — plus a classic fourth (a dead admission webhook), each with a demo you can run. Then you learn how to study this course, in which order, and what your three-node LabFlow cluster looks like.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-0-9-bat-dau-khi-khong-co/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-0-9-bat-dau-khi-khong-co/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Kubernetes — Start here (2/2)</a>: the horror stories of running applications on Kubernetes and when NOT to use it. The Reddit Pi-Day (14 March 2023) and Datadog (8 March 2023) incidents are told there (and recapped briefly in 0.8 of this course), so this lesson does not retell them; we go to the OTHER side of the same topic: disasters inside the control plane that the administrator owns.</p></div>
<h3>1. Monday morning: kubectl refuses the whole cluster</h3>
<p>Picture a <strong>hypothetical</strong> scenario (not any company's incident): a team builds a kubeadm cluster for a customer; it runs quietly for a year and nobody touches the control plane. On Monday morning everyone types <code>kubectl get pods</code> and gets a message of the form <code>x509: certificate has expired or is not yet valid</code> — the certificate (the proof of identity used in TLS) has expired. Nobody changed anything last night. The cluster "spontaneously" refuses everyone.</p>
<p>Everyday picture: this building hands out <strong>access badges valid for exactly one year</strong> to the receptionist, the safe, the shift leads and the floor managers. All badges were printed on the day the building was set up, so they all expire on the same day. After that the receptionist rejects the floor managers' badges and the managers stop trusting the receptionist. Everyone is still in their rooms (containers still run), but nobody can coordinate anything.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Day 0</span><span class="lz-t">Build the cluster</span><span class="lz-d">kubeadm issues leaf certificates valid 1 year and CAs valid 10 years</span></div>
  <div class="lz-step"><span class="lz-k">Days 1–364</span><span class="lz-t">Everything runs quietly</span><span class="lz-d">Nothing reminds you; the cluster does not complain</span></div>
  <div class="lz-step"><span class="lz-k">Day 365</span><span class="lz-t">The badges expire</span><span class="lz-d">apiserver, etcd client, admin.conf… all at once</span></div>
  <div class="lz-step"><span class="lz-k">Next morning</span><span class="lz-t">kubectl says x509</span><span class="lz-d">Everyone loses control of the cluster; old pods keep running</span></div>
  <div class="lz-step"><span class="lz-k">Fix</span><span class="lz-t">Renew + restart</span><span class="lz-d">kubeadm certs renew, restart static pods, copy the new admin.conf</span></div>
</div>
<p>This is a "silent" incident: no error, no bad patch — only the clock. The next section lets you see it with certificates made on your own machine.</p>
<h3>2. Why the whole cluster expires at once: look at the PKI tree</h3>
<p>The cluster's PKI (public key infrastructure) is a tree: a few CAs (certificate authorities — the cluster's own certificate issuers) at the root, dozens of leaf certificates below. According to the docs, kubeadm issues client certificates valid <strong>1 year</strong> and CAs valid <strong>10 years</strong> (<code>certificateValidityPeriod: 8760h</code>, <code>caCertificateValidityPeriod: 87600h</code> in <code>ClusterConfiguration</code>, seen in 0.8). What matters: the leaves are born together at <code>kubeadm init</code>, so they die together.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cluster CA (ca.crt) · 10 years</span><span class="lz-v">Signs the certificates of apiserver, kubelet-client, admin…</span></div>
  <div class="lz-layer"><span class="lz-k">etcd CA (etcd/ca.crt) · 10 years</span><span class="lz-v">Signs the etcd server/peer certificates and the apiserver client certificate for etcd</span></div>
  <div class="lz-layer"><span class="lz-k">Leaves valid 1 year</span><span class="lz-v">apiserver · apiserver-kubelet-client · apiserver-etcd-client · etcd server · admin.conf…</span></div>
  <div class="lz-layer"><span class="lz-k">kubeconfig with embedded certificate</span><span class="lz-v">admin.conf carries the client certificate as base64 — it expires with the certificate</span></div>
</div>
<p>Try it: build a toy tree like this with <code>openssl</code> (only inside your own <code>lab</code> directory, touching no cluster). The seven commands below are the short version for one certificate; the lesson's program does the same for five certificates under two CAs.</p>
<pre><code class="language-bash">mkdir -p lab/etcd &amp;&amp; cd lab
openssl ecparam -name prime256v1 -genkey -noout -out ca.key
openssl req -x509 -new -key ca.key -subj '/CN=kubernetes' -days 3650 -out ca.crt
openssl ecparam -name prime256v1 -genkey -noout -out apiserver.key
openssl req -new -key apiserver.key -subj '/CN=kube-apiserver' -out apiserver.csr
openssl x509 -req -in apiserver.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -out apiserver.crt
openssl x509 -in apiserver.crt -noout -subject -enddate
openssl verify -attime "$(( $(date +%s) + 366*86400 ))" -CAfile ca.crt apiserver.crt</code></pre>
<p>Output of the lesson's program (<code>01-han-chung-chi.mjs</code>, calling real <code>openssl</code>). The table is computed by the lesson itself, it is <strong>not</strong> <code>kubeadm</code> output; expiry dates depend on the day of the run (the authoring machine ran it on 9 Dec 2026).</p>
<div class="out">Bảng hạn (giống cột CERTIFICATE / EXPIRES / RESIDUAL TIME của kubeadm certs check-expiration, do bài tự tính bằng openssl):
CERTIFICATE               EXPIRES     RESIDUAL  CA
apiserver                 2027-12-09  365d      ca
apiserver-kubelet-client  2027-12-09  365d      ca
apiserver-etcd-client     2027-12-09  365d      etcd-ca
etcd-server               2027-12-09  365d      etcd-ca
admin.conf                2027-12-09  365d      ca
ca                        2036-12-06  3650d     (tự ký)
etcd-ca                   2036-12-06  3650d     (tự ký)</div>
<div class="out">--- xác minh từng chứng chỉ tại 3 thời điểm (openssl verify -attime)
hôm nay    apiserver=OK  apiserver-kubelet-client=OK  apiserver-etcd-client=OK  etcd-server=OK  admin.conf=OK
+300 ngày  apiserver=OK  apiserver-kubelet-client=OK  apiserver-etcd-client=OK  etcd-server=OK  admin.conf=OK
+366 ngày  apiserver=HẾT HẠN  apiserver-kubelet-client=HẾT HẠN  apiserver-etcd-client=HẾT HẠN  etcd-server=HẾT HẠN  admin.conf=HẾT HẠN</div>
<p>The real <code>kubeadm certs check-expiration</code> table is longer than these five rows (it also lists front-proxy-client, controller-manager.conf, scheduler.conf, <code>super-admin.conf</code> from 1.29…); the lesson trims it to five. One exception to know: <code>kubelet.conf</code> is rotated by the kubelet itself, so it is not on the same “all at once” clock. Reading it: all five leaf certificates expire on the <em>same day</em>; the "+300 days" line is still OK, at "+366 days" they all fail. The CAs have years left — the issuer is not the problem, only the leaves need renewing. The rest of the output proves a kubeconfig is just a certificate wrapped in base64:</p>
<div class="out">--- kubeconfig nhúng chứng chỉ client dưới dạng base64 (admin.conf mẫu, tự dựng)
trường trong users[0].user: client-certificate-data, client-key-data
subject=CN=kubernetes-admin
notAfter=Dec  9 13:59:25 2027 GMT
--- tác vụ luyện: liệt kê *.crt theo hạn, sớm nhất trước</div>
<p>On your kubeadm machine the equivalent command reads <code>admin.conf</code> directly:</p>
<pre><code class="language-bash">sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> a line <code>subject=CN=kubernetes-admin</code> (or a similar name, depending on the kubeadm version) and a <code>notAfter=…</code> line about one year after the cluster was built. <strong>Done when:</strong> you can read the expiry date of <code>admin.conf</code> without opening any file in an editor.</p></div>
<p>The fix on a control-plane node (type 2: you type it, the lesson does not run it). According to the kubeadm docs, <code>kubeadm certs renew</code> works on the files on the node and does not need a live apiserver; afterwards the control-plane static pods must be restarted to load the new certificates, and the new <code>admin.conf</code> must be copied to <code>~/.kube/config</code>. A multi-control-plane cluster needs this on EACH node. <strong>If <code>kubectl</code> is completely dead</strong> (it prints <code>x509: certificate has expired</code>): <code>~/.kube/config</code> is still the old expired copy, so after <code>renew all</code> and before copying <code>admin.conf</code> it keeps failing, with a different message: <code>You must be logged in to the server (Unauthorized)</code> (the apiserver is healthy again and now rejects your expired client certificate). In the first check step use the new file directly: <code>sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code> — if it works the certificates are fine and only the kubeconfig copy is left.</p>
<pre><code class="language-bash">sudo kubeadm certs check-expiration
sudo kubeadm certs renew all
sudo mkdir -p /root/manifests-tam
sudo mv /etc/kubernetes/manifests/*.yaml /root/manifests-tam/
sleep 30
sudo mv /root/manifests-tam/*.yaml /etc/kubernetes/manifests/
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes   # kiểm trước khi chép / check before copying
sudo cp /etc/kubernetes/admin.conf ~/.kube/config
sudo chown "$(id -u):$(id -g)" ~/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> the <code>check-expiration</code> table with certificate, expiry date and time remaining columns; after <code>renew all</code> the remaining time of the leaf certificates is about a year; after the manifests go back, <code>kubectl get nodes</code> lists the nodes again (it may take tens of seconds). <strong>Done when:</strong> <code>kubectl get nodes</code> works with the new <code>~/.kube/config</code>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "renewed, so done".</strong> Renewing only replaces files on disk; the control-plane processes keep the old certificates in memory until restarted, and your <code>kubectl</code> still uses the old <code>~/.kube/config</code>. On a multi-control-plane cluster, forgetting one node means twelve months later it blows up again. Avoid it: put "restart + copy kubeconfig + re-run <code>check-expiration</code>" in the same runbook as the renewal.</p></div>
<p>Two things make this incident rarer on a cared-for cluster: <code>kubeadm upgrade</code> renews certificates automatically (so a cluster upgraded at least once a year never reaches the deadline) and the kubelet rotates its own client certificate under <code>/var/lib/kubelet/pki</code>. Only the "forgotten" cluster dies. Full treatment in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 — Certificate expiry and renewal</a>.</p>
<h3>3. Losing etcd with no backup: the master ledger in the safe</h3>
<p>etcd (the cluster's key–value store, where the apiserver writes every object) is the <strong>master ledger</strong>: Deployments, Secrets, RoleBindings, PVCs, all configuration — each is a record in etcd. Lose the ledger and the cluster forgets who it is, even though machines and containers on the workers are still there. Everyday picture: lose the master ledger with no photocopy kept elsewhere and the building still stands, but you no longer know whose room is whose or who holds which key.</p>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS · 10.2 — RESTORING is the number that matters</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS · 10.4 — The ONLY proof is a restore</a>: a backup is only worth something once you have restored from it. That principle applies unchanged to an etcd snapshot; this lesson only shows how much it weighs at cluster level.</p></div>
<p>"We have Git, just apply again?" — only partly. Manifests in Git rebuild Deployments and Services; but Secrets created by hand with <code>kubectl create secret</code>, users granted through CSRs, which PVC is bound to which PV, CRD (custom resource) data, and every imperative change (typed directly, not from a file) exist only in etcd. Git is the blueprint; etcd is the current state.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Regularly</span><span class="lz-t">etcdctl snapshot save</span><span class="lz-d">Capture etcd state with three certificate flags + endpoints</span></div>
  <div class="lz-step"><span class="lz-k">Check</span><span class="lz-t">etcdutl snapshot status</span><span class="lz-d">Read the file back; a bad one is found today, not on the day of the disaster</span></div>
  <div class="lz-step"><span class="lz-k">Store</span><span class="lz-t">Copy off the machine</span><span class="lz-d">Another machine, another store; a snapshot on the same disk dies with etcd</span></div>
  <div class="lz-step"><span class="lz-k">Disaster</span><span class="lz-t">Stop etcd/apiserver</span><span class="lz-d">Lesson 4.5 drills this: losing the control plane</span></div>
  <div class="lz-step"><span class="lz-k">Restore</span><span class="lz-t">etcdutl snapshot restore</span><span class="lz-d">Into a NEW data directory (--data-dir), edit the static pod manifest to point at it</span></div>
</div>
<p>The simulation below computes one concrete thing: how many changes you lose depends on the <em>backup schedule</em> and <em>where it is stored</em>. A hypothetical scenario: the disk of a single-member etcd dies at 14:30; the day had 6 changes. The simulation is not real etcd; it ignores size, compression and restore time. Two terms to know: <strong>RPO</strong> (recovery point objective — how much data you accept losing, measured in time) and <strong>RTO</strong> (recovery time objective — how long you accept to rebuild). The backup schedule decides the RPO.</p>
<div class="out">MÔ PHỎNG (kịch bản giả định) — sự cố 14:30; mỗi dòng: bản sao gần nhất trước sự cố → số thay đổi mất
--- nơi lưu bản sao: ngoài máy
không sao lưu              không có bản sao nào → mất 6/6 thay đổi trong ngày (và mọi thứ tạo từ hôm trước)
mỗi ngày 02:00             bản gần nhất 02:00 → mất 6/6: 08:10 tạo namespace labflow-dev; 09:30 tạo Secret db-credentials; 10:15 RoleBinding cho người mới vào nhóm; 11:45 Deployment web: 3 → 5 bản sao; 13:20 đổi ResourceQuota của labflow-dev; 14:05 tạo PVC cho báo cáo
mỗi 6 giờ (00,06,12,18)    bản gần nhất 12:00 → mất 2/6: 13:20 đổi ResourceQuota của labflow-dev; 14:05 tạo PVC cho báo cáo
mỗi giờ                    bản gần nhất 14:00 → mất 1/6: 14:05 tạo PVC cho báo cáo
--- nơi lưu bản sao: cùng đĩa với etcd
không sao lưu              không có bản sao nào → mất 6/6 thay đổi trong ngày (và mọi thứ tạo từ hôm trước)
mỗi ngày 02:00             bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày
mỗi 6 giờ (00,06,12,18)    bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày
mỗi giờ                    bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày</div>
<p>Reading it: a daily backup at 02:00 still loses all six changes of today; an hourly one loses one; and if the copy lives on the same disk as etcd, every schedule becomes meaningless. The real commands (type 2) to capture, check and move it off the machine. <strong>Note:</strong> a kubeadm node does <em>not</em> ship <code>etcdctl</code>/<code>etcdutl</code> by default (etcd runs in a static pod), so your first keystroke will hit <code>command not found</code>. Two ways out: download the etcd release binaries that match the cluster's etcd (Ubuntu 24.04's <code>etcd-client</code> package has <code>etcdctl</code> only, no <code>etcdutl</code>), or go through the pod: <code>kubectl -n kube-system exec etcd-cp1 -- etcdctl …</code> (the certificate paths inside the pod are still <code>/etc/kubernetes/pki/etcd/…</code>). Lesson 4.2 teaches this in detail.</p>
<pre><code class="language-bash">sudo mkdir -p /var/backups/etcd
sudo ETCDCTL_API=3 etcdctl snapshot save /var/backups/etcd/etcd-$(date +%F).db &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key
sudo etcdutl snapshot status /var/backups/etcd/etcd-$(date +%F).db
sudo cat /var/backups/etcd/etcd-$(date +%F).db | ssh nguoi-dung@may-khac "umask 077; cat &gt; /sao-luu/etcd/etcd-$(date +%F).db"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no etcd) — on your control-plane node you should see:</strong> <code>snapshot save</code> reports that the snapshot file was written; <code>etcdutl snapshot status</code> prints information about the file (hash, revision, number of keys, size); the file exists on the other machine after the last command (the snapshot is readable by root only, so a plain <code>scp</code> would fail with <code>Permission denied</code>). <strong>Done when:</strong> <code>etcdutl snapshot status</code> reads the file without an error.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — the copy stored next to the thing it should rescue.</strong> A snapshot in <code>/var/backups</code> on the control-plane node itself only protects you from a typo, not from a dead disk or machine. Avoid it: back up automatically to somewhere off the machine (another machine, another bucket) and drill restores regularly — real restores, not just "the file exists". You will do it fully in Chapter 4: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 — Taking snapshots</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 — Restoring</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 — Disaster drill</a>.</p></div>
<h3>4. The leapfrog upgrade: one step too long</h3>
<p>A cluster was built at 1.33 and forgotten. When someone remembers, the project wants 1.37 in one night. It cannot be done because of two rules of Kubernetes itself: (1) <code>kubeadm</code> upgrades <strong>one minor version at a time</strong> (the kubeadm-upgrade page); (2) the version skew policy (the allowed gap between component versions): the kubelet must not be newer than kube-apiserver and may be at most 3 minor versions older. One more fact: the project maintains only the three newest branches (per the official releases page at authoring time: 1.37, 1.36, 1.35 — re-check kubernetes.io/releases) and patches each minor for about a year — a 1.33 cluster is already out of the patched zone.</p>
<p>Everyday picture: climbing three stairs at once can make you fall; climbing one at a time, holding the rail (backup first, re-check after every step), takes you anywhere. Minor releases also remove old APIs (a general example: dockershim was removed in 1.24 — a matter for much older clusters, <strong>not</strong> on the 1.33→1.37 path). For 1.33→1.37, read the release notes of <em>each</em> minor before upgrading, and ask the apiserver itself whether the cluster still calls any API that is about to be removed: <code>kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis</code>. A leap piles every change into one night and you cannot tell which one broke what.</p>
<pre><code class="language-yaml">cluster: labflow-cu
controlPlane:
  - { name: cp1, version: "1.33.0" }
workers:
  - { name: w1, version: "1.33.0" }
  - { name: w2, version: "1.33.0" }
target: "1.37"
supportedMinors: ["1.37", "1.36", "1.35"]</code></pre>
<p>The simulation below reads the very file <code>phien-ban.yaml</code> (js-yaml) and applies the two rules above. It keeps the rules of the Version Skew Policy and kubeadm-upgrade pages; it ignores kube-proxy/kubectl, drain time, PodDisruptionBudgets and APIs removed between releases. The versions in the file are the lesson's example.</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — cụm labflow-cu
hiện tại: control plane 1.33, worker w1=1.33 w2=1.33; đích 1.37
1.33 KHÔNG nằm trong 3 nhánh đang duy trì (1.37, 1.36, 1.35)
--- thử nhảy cóc một phát
kubeadm upgrade apply v1.37.x từ 1.33: bỏ qua 3 bản minor → kubeadm không hỗ trợ → TỪ CHỐI</div>
<div class="out">dù ép được, kubelet 1.33 đứng cạnh apiserver 1.37: lệch 4 minor &gt; 3 → vi phạm chính sách lệch phiên bản
--- đường đúng: từng minor một; mỗi minor = control plane trước, rồi từng worker (drain → nâng → uncordon)
bước 1: control plane → 1.34; worker đang 1.33/1.33 → hợp lệ
         worker → 1.34 (2 lần drain/uncordon)
bước 2: control plane → 1.35; worker đang 1.34/1.34 → hợp lệ
         worker → 1.35 (2 lần drain/uncordon)
bước 3: control plane → 1.36; worker đang 1.35/1.35 → hợp lệ
         worker → 1.36 (2 lần drain/uncordon)
bước 4: control plane → 1.37; worker đang 1.36/1.36 → hợp lệ
         worker → 1.37 (2 lần drain/uncordon)
tổng: 4 lần nâng control plane, 8 lần drain worker</div>
<p>Reading it: the leap is refused; the right path needs 4 control-plane upgrades and 8 drains (each worker × each minor). That is the real time cost of a forgotten cluster — the reason clusters should be upgraded steadily, every minor, never allowed to pile up. Real paths have variants (for example letting workers lag within the 3-minor limit) — you will learn them in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>. The first command you use in every upgrade, on your kubeadm cluster:</p>
<pre><code class="language-bash">sudo kubeadm upgrade plan
kubeadm version -o short
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> <code>kubeadm upgrade plan</code> lists the components, current versions and the versions you can upgrade to (only the next release, no long jump), plus a note that the <code>kubeadm</code> package must be upgraded first; <code>kubectl get nodes -o wide</code> has a VERSION column for each node. <strong>Done when:</strong> you can copy the current version of the control plane and of each worker.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — upgrading workers before the control plane.</strong> The rule kubelet-not-newer-than-apiserver means the control plane always goes first. A worker newer than the apiserver violates the skew policy (the simulation in 0.8 section 8 had it as scenario B). Avoid it: check <code>kubectl get nodes -o wide</code> before and after each step, and read the release notes of each minor to know which APIs were removed.</p></div>
<p>The Reddit Pi-Day outage (14 March 2023, a 1.23→1.24 upgrade, the <code>node-role.kubernetes.io/master</code> label gone) is the classic example that even a one-step upgrade can break something that depended on a detail of the old version. It is documented in the public incident list k8s.af (look for the entry "You Broke Reddit: The Pi-Day Outage") — this lesson does not retell it.</p>
<h3>5. The fourth day: the admission webhook dies and the whole cluster cannot create Pods</h3>
<p>Admission (the apiserver's last review step before writing to etcd) lets you attach a <strong>webhook</strong> (an HTTP service of yours that the apiserver calls to ask "may this pass?"). According to the docs, when the call fails or times out, <code>failurePolicy</code> decides: <code>Fail</code> rejects the request, <code>Ignore</code> lets it through. If the webhook runs inside the cluster and guards every Pod, it guards its own Pod too — once it dies nobody can restart it. Everyday picture: the gate guard is sick, and the rule says "nobody enters unless the guard checks them" — including the replacement guard.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubectl / controller creates a Pod</span><span class="lz-d">A CREATE pods request reaches kube-apiserver</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Authentication → authorization → mutating admission</span><span class="lz-d">Every door must be passed</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Validating webhook</span><span class="lz-d">The apiserver calls your HTTP service</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The webhook does not answer</span><span class="lz-d">timeoutSeconds expires or no connection</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">failurePolicy</span><span class="lz-d">Fail ⇒ reject; Ignore ⇒ allow</span></div>
</div>
<p>The three configurations below differ in exactly two fields. The file <code>webhook.yaml</code> (<code>admissionregistration.k8s.io/v1</code>):</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-tat-ca-pod
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-tru-ns-he-thong
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "labflow-webhook"]
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-bo-qua-khi-loi
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Ignore
    timeoutSeconds: 5
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]</code></pre>
<p>The simulation reads this very file and asks: if the webhook backend is dead, what happens when you create a Pod in each namespace? It keeps the rule in the admission-webhooks documentation (a namespace excluded by <code>namespaceSelector</code> means the webhook is not called; otherwise a failure follows <code>failurePolicy</code>) and ignores matchPolicy, objectSelector, TLS and webhook ordering.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc webhook.yaml
đọc: ValidatingWebhookConfiguration/gat-tat-ca-pod  failurePolicy=Fail  namespaceSelector=không
đọc: ValidatingWebhookConfiguration/gat-tru-ns-he-thong  failurePolicy=Fail  namespaceSelector=có
đọc: ValidatingWebhookConfiguration/gat-bo-qua-khi-loi  failurePolicy=Ignore  namespaceSelector=không
--- backend webhook ĐANG CHẾT; thử tạo Pod ở từng namespace
gat-tat-ca-pod         ns=labflow-dev      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tat-ca-pod         ns=kube-system      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tat-ca-pod         ns=labflow-webhook  → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tru-ns-he-thong    ns=labflow-dev      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tru-ns-he-thong    ns=kube-system      → CHO QUA (webhook không được gọi cho namespace này)
gat-tru-ns-he-thong    ns=labflow-webhook  → CHO QUA (webhook không được gọi cho namespace này)
gat-bo-qua-khi-loi     ns=labflow-dev      → CHO QUA (gọi lỗi + failurePolicy Ignore)
gat-bo-qua-khi-loi     ns=kube-system      → CHO QUA (gọi lỗi + failurePolicy Ignore)
gat-bo-qua-khi-loi     ns=labflow-webhook  → CHO QUA (gọi lỗi + failurePolicy Ignore)
--- vòng luẩn quẩn: Pod của CHÍNH webhook ở ns labflow-webhook bị xoá, ReplicaSet muốn tạo lại
gat-tat-ca-pod         → KHÔNG tạo lại được → backend không bao giờ sống lại (tự khoá)
gat-tru-ns-he-thong    → tạo lại được
gat-bo-qua-khi-loi     → tạo lại được</div>
<p>Reading it: the first configuration (Fail, no excluded namespace) locks even <code>kube-system</code> and the webhook's own namespace — the deadlock. The second (Fail but excluding <code>kube-system</code> and <code>labflow-webhook</code>) stays strict for user namespaces without locking itself. The third (Ignore) is safe for the cluster but means that when the webhook dies the policy stops applying — a trade-off you must choose deliberately. On your cluster, the step that shows which webhooks guard it:</p>
<pre><code class="language-bash">kubectl get validatingwebhookconfigurations
kubectl get validatingwebhookconfiguration TEN-WEBHOOK -o yaml | grep -E 'failurePolicy|timeoutSeconds|namespaceSelector' </code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> a list of <code>ValidatingWebhookConfiguration</code> objects (possibly empty if you installed nothing); for each webhook, the three fields <code>failurePolicy</code>, <code>timeoutSeconds</code>, <code>namespaceSelector</code> (a field that is not set prints no line from grep). <strong>Done when:</strong> for each webhook (if any) you can say what it will do when its backend is dead.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — <code>Fail</code> without excluding system namespaces and the webhook's own namespace.</strong> One webhook outage and the whole cluster cannot create Pods, including the Pod that would rescue it. Avoid it: exclude <code>kube-system</code> and the webhook's namespace with <code>namespaceSelector</code>, keep <code>timeoutSeconds</code> short, run the webhook with two or more replicas, and know the way out (delete the webhook configuration with admin rights — learned and drilled in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a>, together with ValidatingAdmissionPolicy — a policy written as CEL expressions that runs inside the apiserver, with no external service).</p></div>
<h3>6. Four black days, one shared pattern</h3>
<table><thead><tr><th>Black day</th><th>Root cause</th><th>Early sign</th><th>Prevention</th><th>Learned in</th></tr></thead><tbody>
<tr><td>Certificates expire</td><td>The clock + nobody reminds</td><td>check-expiration shows few days</td><td>Expiry alerts, regular upgrades, a renewal runbook</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>etcd lost, no backup</td><td>No backup, or stored in the same place</td><td>Nobody ever restored one</td><td>Automated off-machine snapshots + drills</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a></td></tr>
<tr><td>Leapfrog upgrade</td><td>Forgotten, then crammed into one night</td><td>Cluster out of the patched zone</td><td>One minor at a time, in order, with drain</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a></td></tr>
<tr><td>Dead webhook</td><td>Fail + no excluded namespace</td><td>New Pods cannot be created</td><td>namespaceSelector, replicas, a way out</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a></td></tr>
</tbody></table>
<p>The shared pattern: all four are things you <strong>can know in advance</strong>, not random accidents. A mature team does not "get lucky": it has a calendar (certificate expiry, upgrade schedule), alerts and drills. This course teaches the mechanism behind each.</p>
<h3>7. For cuongthai.com: one VPS, no cluster — what these jobs are today</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, so there is no control plane to die. But each black day has a "twin" there:</p>
<table><thead><tr><th>On a self-run cluster</th><th>At cuongthai.com (per the operations notes)</th><th>Lesson</th></tr></thead><tbody>
<tr><td>Certificates with an expiry, built by hand</td><td>Anything with an expiry (TLS certificates, keys, tokens) that you build yourself needs its expiry written down and warned about in advance. The notes do not say who renews the cuongthai.com certificate — answer that question for your own site</td><td>A silent deadline only blows up when nobody is looking</td></tr>
<tr><td>etcd needs its own fast disk with room</td><td>On 18 Aug 2026 a deploy died on <code>no space left on device</code> (the VPS disk had 1.8 GB left); the build cache had once swollen to 7.6 GB on the disk that holds PostgreSQL. The fix: build on the home machine, the VPS only pulls images</td><td>Side jobs (builds) must not share a disk with the data store; the same holds for etcd</td></tr>
<tr><td>One upgrade procedure, fixed order</td><td>On 3 and 6 July 2026 two deploy flows raced; the fix: deploy only through one hand-run script with a fixed order</td><td>A cluster upgrade = one runbook, one person at the wheel</td></tr>
<tr><td>etcd backup ↔ PostgreSQL backup</td><td>The principle of Deploy VPS 10.x: a restore is the proof</td><td>Same discipline, different data store</td></tr>
</tbody></table>
<p><strong>When is a VPS + script still enough?</strong> When one machine carries the load, a few minutes of downtime per deploy are acceptable, and one person knows how to rebuild everything. When is cluster administration worth it: many teams sharing, many nodes, a need for self-healing and rolling upgrades, or customers who demand self-hosting (banks, enterprises). If the team does not want to carry these four black days, a managed cluster (EKS/GKE/AKS) runs the control plane — but version upgrades, add-ons, quotas and scheduling stay the team's job. See also <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — when you do NOT need Kubernetes</a> and <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — choosing a platform</a>.</p>
<h3>8. How to study this course: four steps for every lesson</h3>
<p>This course follows the habit "see it, then do it yourself". Each lesson has four steps, in order:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Read + study the diagram</span><span class="lz-d">Understand what each component does and how it breaks</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Run the lesson's simulation</span><span class="lz-d">See the rule run on your machine (Node) — remember: a simulation is NOT a real cluster</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Type it on the 3 VMs</span><span class="lz-d">Real kubeadm/etcdctl/crictl commands; compare with the "Done when" criterion</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">One exam-style task</span><span class="lz-d">With a clock; only a terminal and the official docs</span></div>
</div>
<p>There are three kinds of content and the lesson always says which is which: (1) <strong>real output run on the authoring machine</strong> (openssl, manifests generated by the kubectl client, Node simulations); (2) <strong>commands you type on your cluster</strong> (the lesson shows no output; a "you should see" box in words and a "Done when"); (3) <strong>simulations</strong> (always stating which rule they keep and what they ignore). If it says "simulation", do not take it for real kubectl.</p>
<p><strong>Environment.</strong> Built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — Lab setup</a>: three VMs for kubeadm (Chapter 2 onward, close to the exam) and a kind cluster for quick drills. According to the kubeadm docs each machine needs roughly 2 CPUs and 2 GB RAM at minimum (re-check the kubeadm installation page); your computer should have ≥ 16 GB RAM to run three VMs at once.</p>
<p><strong>The planned-breakage rule.</strong> Cluster administration is learned fastest when you break things and fix them yourself. Each chapter has one controlled breakage; before each, take a VM snapshot and an etcd snapshot. Log every breakage in your <strong>incident notebook</strong> (one Markdown file): symptom, checks, cause, fix, prevention. At the end it becomes your troubleshooting handbook (project milestone 10) and the material for your interview stories.</p>
<h3>9. The path: inside → build → operate → rescue</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Inside (Chapter 1)</div><div class="lz-nsub">apiserver, etcd, scheduler, controller-manager, kubelet and static pods — what each does and how it breaks</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Build (Chapters 2, 6)</div><div class="lz-nsub">kubeadm init/join, CNI, config files in Git, cluster networking, CoreDNS</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Operate (Chapters 3, 5, 7, 8, 9, 11)</div><div class="lz-nsub">upgrades and drain, PKI + users + audit + Secret encryption, scheduling, quotas, storage, add-ons and admission</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Rescue (Chapters 4, 10, 13)</div><div class="lz-nsub">etcd backup and restore, troubleshooting nodes/control plane/network, incident drills and hand-over</div></div></div>
</div>
<p>Chapter 12 is the CKA exam and interviews: the current curriculum lists five domains — Troubleshooting 30%, Cluster Architecture/Installation/Configuration 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10% (the Linux Foundation exam page, read 8 Dec 2026). The v1.37 curriculum no longer names "etcd backup" or "certificate management" explicitly, but they remain real administrator work, so the course still teaches them thoroughly.</p>
<p>A suggested rhythm (adjust to your own calendar): about one chapter per week, split into 4–5 sessions of 45–60 minutes: two for reading + simulation, two for typing on the VMs, one for a timed task and the incident notebook. A chapter with a lab + quiz ends with both. Labs ask you to break the cluster, so do not start one right before a deadline for something else.</p>
<table><thead><tr><th>Chapter</th><th>Topic</th><th>Project milestone (LabFlow cluster)</th></tr></thead><tbody>
<tr><td>0</td><td>Why administer the cluster; lab setup</td><td>3 VMs ready</td></tr>
<tr><td>1</td><td>The control plane from the inside</td><td>A map of your own control plane</td></tr>
<tr><td>2</td><td>Building with kubeadm</td><td>kubeadm cluster + CNI + config in Git</td></tr>
<tr><td>3</td><td>Upgrades and maintenance</td><td>One minor upgrade + a drain procedure</td></tr>
<tr><td>4</td><td>etcd</td><td>Scheduled backup + one real restore</td></tr>
<tr><td>5</td><td>PKI, access, security</td><td>Kubeconfig for two users via CSR + audit + Secret encryption</td></tr>
<tr><td>6–9</td><td>Networking, scheduling, quotas, storage</td><td>Layer-by-layer network checks · fake GPU node · two-team namespaces · dynamic StorageClass</td></tr>
<tr><td>10–11</td><td>Troubleshooting, extending</td><td>Troubleshooting handbook · add-ons + an admission policy</td></tr>
<tr><td>12–13</td><td>Exam and final project</td><td>Build, operate, drill, hand over</td></tr>
</tbody></table>
<h3>10. The three-node LabFlow cluster: which machine does what</h3>
<p>The course-long project (introduced in 0.8) is a three-node cluster, named LabFlow like your coursework project. Milestone 0 is tiny but important: three VMs ready so later chapters do not get stuck on infrastructure.</p>
<table><thead><tr><th>Machine</th><th>Role</th><th>Used in</th></tr></thead><tbody>
<tr><td>cp1</td><td>control plane: kube-apiserver, etcd, scheduler, controller-manager (static pods)</td><td>Chapters 1–5, 10, 11, 13</td></tr>
<tr><td>w1</td><td>worker: kubelet + containerd; where application pods run</td><td>Chapter 3 (drain), 6–9</td></tr>
<tr><td>w2</td><td>second worker: for trying drain, taints, topology spread, two-team quotas</td><td>Chapters 3, 7, 8, 13</td></tr>
</tbody></table>
<p>Suggested topics (pick one or choose your own): (a) a cluster for your team's SWP391 coursework; (b) a "toy bank" cluster that needs Secret encryption and audit; (c) a two-team cluster with quotas and default-deny NetworkPolicy; (d) a cluster with a fake GPU node for AI jobs; (e) a free choice — write 2–3 sentences: who the cluster serves and what you will prove in each phase. The topic does not change the three machines, only how heavy each milestone is: (b) leans on chapter 5, (c) on chapter 8, (d) on chapter 7.</p>
<p><strong>Register your final-project topic in the box below.</strong> Choose early so each chapter you do the right milestone.</p>
<h3>11. A CKA-style task (practice, not a leaked exam)</h3>
<p>Task 1 (4 minutes): on the control-plane node, write into <code>/tmp/cert-het-han-som.txt</code> the certificate (under <code>/etc/kubernetes/pki</code>) that expires first. Task 2 (4 minutes): take an etcd snapshot to <code>/tmp/etcd-luyen.db</code> and check it. Solution as commands:</p>
<pre><code class="language-bash">cd /etc/kubernetes/pki
for f in *.crt etcd/*.crt; do echo "$(sudo openssl x509 -enddate -noout -in $f | cut -d= -f2) $f"; done | sort -k4,4n -k1,1M -k2,2n | head -1 | tee /tmp/cert-het-han-som.txt

sudo ETCDCTL_API=3 etcdctl snapshot save /tmp/etcd-luyen.db --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key
sudo etcdutl snapshot status /tmp/etcd-luyen.db</code></pre>
<p>The <code>for … openssl … sort</code> loop above was run for real on the lesson's toy PKI (the last lines of <code>01-han-chung-chi.txt</code>, shown earlier). The output that was run is the version <strong>without <code>head -1</code></strong> (four lines — <code>admin.crt</code>, <code>apiserver*.crt</code> — on the toy PKI, not a kubeadm PKI); in the real task you add <code>head -1</code> to keep only the first, earliest line in the file. All four lines show the same day — exactly the point of section 2. The etcd part was not run in the lesson; remember the node has no <code>etcdctl</code>/<code>etcdutl</code> by default (see section 3).</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kubeadm cluster you should see:</strong> the file <code>/tmp/cert-het-han-som.txt</code> holds one line with an expiry date and a certificate path; <code>/tmp/etcd-luyen.db</code> exists and <code>etcdutl snapshot status</code> reads it. <strong>Done when:</strong> both files have content and you did it in 8 minutes.</p></div>
<h3>12. How it is done at a company</h3>
<ul>
<li><strong>Self-hosted clusters</strong> (banks, telecoms, enterprise customers — described qualitatively): kubeadm configuration files live in Git; control-plane changes go through a change request with a reviewer.</li>
<li><strong>Upgrades on a calendar</strong>, because each minor is patched for only about a year; test on staging first, back up etcd right before, upgrade one minor at a time.</li>
<li><strong>Automated etcd backups off the cluster</strong> and <strong>regular restore drills</strong>, timed — a backup never restored is not yet a backup.</li>
<li><strong>Alerts for certificates close to expiry</strong> (for example weeks ahead) and a renewal runbook per kind.</li>
<li><strong>Runbooks for NotReady nodes</strong> and for a dead control plane; <code>cluster-admin</code> rights for only a few people, with a logged emergency entry ("break-glass").</li>
<li><strong>Managed clusters (EKS/GKE/AKS)</strong>: the provider runs the control plane (most of the black days above are theirs) but version upgrades, add-ons, quotas, scheduling and your own webhooks remain the team's job.</li>
<li><strong>A DevOps intern's first week</strong> is typically reading runbooks, looking at the certificate-expiry table, running read-only commands (<code>kubectl get</code>, <code>check-expiration</code>) and shadowing an upgrade on staging; nobody hands you the etcd delete key.</li>
</ul>
<h3>13. What the interviewer will ask</h3>
<p><strong>Intern/fresher — "How long do kubeadm cluster certificates last? How do you check and renew them?"</strong> Model answer: leaf certificates 1 year, CAs 10 years; check with <code>kubeadm certs check-expiration</code>; renew with <code>kubeadm certs renew</code>, then restart the control-plane static pods and copy the new <code>admin.conf</code>; <code>kubeadm upgrade</code> also renews automatically. Follow-up: "And the kubelet?" — the kubelet rotates its client certificate itself. Common mistake: renewing without restarting; doing it on one control plane when there are several.</p>
<p><strong>Fresher — "etcd is lost and there is no snapshot: what is left, what do you do?"</strong> Model answer: all cluster state is gone; containers on workers may still run but nobody controls them; build a new cluster and re-apply from Git, while hand-made Secrets/users/PVCs must be recreated. Follow-up: "Where is the backup stored? What is the RPO?" Common mistake: thinking Git replaces etcd; storing the snapshot on the same machine; never having restored one.</p>
<p><strong>1–2 years — "A 1.33 cluster, target 1.37: how?"</strong> Model answer: one minor at a time (kubeadm does not skip minors), per minor the control plane first then each worker (drain → upgrade → uncordon), kubelet not newer than the apiserver and at most 3 minors older; back up etcd first; read release notes for removed APIs; try it on staging. Follow-up: "Why not jump straight?" Common mistake: upgrading workers before the control plane; forgetting to drain.</p>
<p><strong>3+ years — "An admission webhook dies and the whole cluster cannot create Pods; how do you prevent that?"</strong> Model answer: check <code>failurePolicy</code>; exclude <code>kube-system</code> and the webhook's namespace via <code>namespaceSelector</code>; short <code>timeoutSeconds</code>; webhook with ≥ 2 replicas; consider ValidatingAdmissionPolicy for simple policy; have a drilled way out. Follow-up: "When do you choose Ignore?" — when the policy is advice rather than a security barrier. Common mistake: leaving <code>Fail</code> without excluding namespaces.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Build a CA and a leaf certificate with the seven <code>openssl</code> commands in section 2; copy the <code>notAfter=</code> line.</li>
<li>Run <code>openssl verify -attime</code> at 366 days ahead; copy the expiry line.</li>
<li>On your kubeadm cluster (or imagine it if not built yet): run the <code>admin.conf</code> command from section 2 and note the expiry date.</li>
<li>Write on paper the four black days and, for each, one early sign and one prevention.</li>
<li>Pick your project topic and enter it in the registration box below.</li>
</ol><p><strong>Done when:</strong> you see the line <code>certificate has expired</code> when verifying at 366 days ahead, and can retell the four black days without looking.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PKI (public key infrastructure)</span><span class="v">The tree of CAs and certificates the cluster uses so components trust each other.</span></div>
  <div class="kv"><span class="k">CA (certificate authority)</span><span class="v">The party that signs certificates; the cluster has its own CAs, 10 years by kubeadm default.</span></div>
  <div class="kv"><span class="k">snapshot</span><span class="v">A file capturing etcd state at one point in time.</span></div>
  <div class="kv"><span class="k">RPO / RTO</span><span class="v">How much data you accept losing / how long you accept to rebuild.</span></div>
  <div class="kv"><span class="k">version skew</span><span class="v">The allowed gap between versions of components.</span></div>
  <div class="kv"><span class="k">admission webhook</span><span class="v">An HTTP service the apiserver calls to ask whether to allow a request.</span></div>
  <div class="kv"><span class="k">failurePolicy</span><span class="v">Fail: reject when the webhook errors; Ignore: let it through.</span></div>
  <div class="kv"><span class="k">runbook</span><span class="v">A step-by-step document for handling a known situation.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>kubeadm leaf certificates expire after 1 year, all at once; CAs after 10 years; after renewing you must restart the control plane and copy admin.conf.</li>
<li>etcd is the master ledger; Git cannot replace it; backups must live off the machine and must have been restored at least once.</li>
<li>kubeadm upgrades one minor at a time; the kubelet is never newer than the apiserver and at most 3 minors older; a forgotten cluster is a hard cluster to upgrade.</li>
<li>A <code>Fail</code> webhook that does not exclude system namespaces can lock the whole cluster; keep a way out and several replicas.</li>
<li>The course goes inside → build → operate → rescue; each lesson has four steps: read, simulate, type, clock.</li>
<li>A simulation is not a real cluster; commands you type on your machine come with a "Done when" criterion.</li>
</ul>
<h3>📚 Full documentation</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">1-year expiry, check-expiration, renew — background for section 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of cluster certificates and where the files live.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Backing up and restoring etcd with etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">etcd's own documentation on restoring from a snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The upgrade order and why kubeadm does not skip minors.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Skew limits between components.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">A public list of real incidents; look for "You Broke Reddit: The Pi-Day Outage".</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Datadog's own post-incident write-up: a systemd update removed the routes managed by Cilium.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">CEL policies that run inside the apiserver, with no external webhook.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official exam page: format, duration, domains.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bắt đầu tại đây (2/2) · Ngày control plane chết, và cách học khoá này</span>
<h2>Cụm không chết vì bất ngờ — nó chết vì hạn chót, bản sao không có và bước nhảy quá dài</h2>
<p class="lead">Bài 0.8 cho bạn bản đồ nghề quản trị cụm. Bài này kể ba ngày đen có thật trong mọi cụm tự dựng — chứng chỉ hết hạn, etcd (kho dữ liệu gốc của cụm) mất mà không có bản sao, nâng cấp nhảy cóc — thêm một ngày thứ tư kinh điển (webhook admission chết), mỗi ngày có demo chạy thật trên máy bạn. Rồi bạn biết khoá này học thế nào, theo lộ trình nào, và cụm LabFlow ba node của bạn trông ra sao.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-0-9-bat-dau-khi-khong-co/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-0-9-bat-dau-khi-khong-co/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-9-bat-dau-khi-khong-co">Kubernetes — Bắt đầu tại đây (2/2)</a>: những chuyện kinh dị khi chạy ứng dụng trên Kubernetes và khi nào KHÔNG nên dùng nó. Hai vụ Reddit Pi-Day (14/03/2023) và Datadog (08/03/2023) đã được kể ở đó (bài 0.8 của khoá này nhắc lại ngắn) nên bài này không kể lại; ta đi vào phía KHÁC của cùng chủ đề: những thảm hoạ nằm ngay trong control plane (mặt phẳng điều khiển) mà người quản trị phải tự chịu trách nhiệm.</p></div>
<h3>1. Sáng thứ Hai: kubectl từ chối cả cụm</h3>
<p>Hãy tưởng tượng một kịch bản <strong>giả định</strong> (không phải sự cố của công ty nào): một đội dựng cụm kubeadm cho khách hàng, chạy êm cả năm, không ai đụng tới control plane. Sáng thứ Hai, mọi người gõ <code>kubectl get pods</code> và nhận một thông báo có dạng <code>x509: certificate has expired or is not yet valid</code> — chứng chỉ (certificate — thẻ chứng minh danh tính trong TLS) đã hết hạn. Không ai sửa gì đêm qua. Cụm "tự nhiên" từ chối tất cả.</p>
<p>Liên tưởng đời thường: toà nhà này phát <strong>thẻ ra vào có hạn đúng một năm</strong> cho lễ tân, két sắt, các tổ trưởng, quản lý tầng. Ngày dựng toà, mọi thẻ được in cùng một ngày, nên cùng hết hạn cùng một ngày. Khi hết hạn thì lễ tân không nhận thẻ của quản lý tầng, quản lý tầng không tin lễ tân. Mọi người vẫn ở trong phòng (container vẫn chạy), nhưng không ai điều phối được gì.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngày 0</span><span class="lz-t">Dựng cụm</span><span class="lz-d">kubeadm in ra chứng chỉ lá hạn 1 năm, CA hạn 10 năm</span></div>
  <div class="lz-step"><span class="lz-k">Ngày 1–364</span><span class="lz-t">Mọi thứ chạy êm</span><span class="lz-d">Không có gì nhắc bạn; cụm không kêu</span></div>
  <div class="lz-step"><span class="lz-k">Ngày 365</span><span class="lz-t">Thẻ hết hạn</span><span class="lz-d">apiserver, etcd client, admin.conf… cùng hết một lúc</span></div>
  <div class="lz-step"><span class="lz-k">Sáng hôm sau</span><span class="lz-t">kubectl báo x509</span><span class="lz-d">Mọi người mất kiểm soát cụm; pod cũ vẫn chạy</span></div>
  <div class="lz-step"><span class="lz-k">Sửa</span><span class="lz-t">Gia hạn + khởi động lại</span><span class="lz-d">kubeadm certs renew, restart static pod, chép admin.conf mới</span></div>
</div>
<p>Đây là loại sự cố "lặng lẽ": không có lỗi, không có bản vá nào gây ra, chỉ có đồng hồ. Phần sau cho bạn nhìn nó bằng chính chứng chỉ do máy bạn tạo ra.</p>
<h3>2. Vì sao cả cụm cùng hết hạn một lúc: nhìn cây PKI</h3>
<p>PKI (public key infrastructure — hạ tầng khoá công khai) của cụm là một cây: vài CA (certificate authority — nhà cấp chứng chỉ riêng của cụm) ở gốc, hàng chục chứng chỉ lá bên dưới. Theo tài liệu, kubeadm sinh chứng chỉ client hạn <strong>1 năm</strong>, CA hạn <strong>10 năm</strong> (<code>certificateValidityPeriod: 8760h</code>, <code>caCertificateValidityPeriod: 87600h</code> trong <code>ClusterConfiguration</code>, đã gặp ở 0.8). Quan trọng: các lá cùng ra đời một lúc ở lúc <code>kubeadm init</code>, nên cùng hết hạn một lúc.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">CA cụm (ca.crt) · 10 năm</span><span class="lz-v">Ký chứng chỉ của apiserver, kubelet-client, admin…</span></div>
  <div class="lz-layer"><span class="lz-k">CA của etcd (etcd/ca.crt) · 10 năm</span><span class="lz-v">Ký chứng chỉ của etcd server/peer và client của apiserver tới etcd</span></div>
  <div class="lz-layer"><span class="lz-k">Lá hạn 1 năm</span><span class="lz-v">apiserver · apiserver-kubelet-client · apiserver-etcd-client · etcd server · admin.conf…</span></div>
  <div class="lz-layer"><span class="lz-k">kubeconfig nhúng chứng chỉ</span><span class="lz-v">admin.conf chứa chứng chỉ client dưới dạng base64 — hết hạn cùng chứng chỉ</span></div>
</div>
<p>Chạy thử: dựng cây đồ chơi giống vậy bằng <code>openssl</code> (chỉ trong thư mục <code>lab</code> của bạn, không đụng cụm nào). Bảy lệnh dưới đây là bản rút gọn cho một chứng chỉ; chương trình của bài làm tương tự cho năm chứng chỉ thuộc hai CA.</p>
<pre><code class="language-bash">mkdir -p lab/etcd &amp;&amp; cd lab
openssl ecparam -name prime256v1 -genkey -noout -out ca.key
openssl req -x509 -new -key ca.key -subj '/CN=kubernetes' -days 3650 -out ca.crt
openssl ecparam -name prime256v1 -genkey -noout -out apiserver.key
openssl req -new -key apiserver.key -subj '/CN=kube-apiserver' -out apiserver.csr
openssl x509 -req -in apiserver.csr -CA ca.crt -CAkey ca.key -CAcreateserial -days 365 -out apiserver.crt
openssl x509 -in apiserver.crt -noout -subject -enddate
openssl verify -attime "$(( $(date +%s) + 366*86400 ))" -CAfile ca.crt apiserver.crt</code></pre>
<p>Kết quả của chương trình bài (<code>01-han-chung-chi.mjs</code>, gọi <code>openssl</code> thật). Bảng này do bài tự tính, <strong>không phải</strong> output của <code>kubeadm</code>; ngày hết hạn phụ thuộc ngày chạy (máy soạn chạy ngày 09/12/2026).</p>
<div class="out">Bảng hạn (giống cột CERTIFICATE / EXPIRES / RESIDUAL TIME của kubeadm certs check-expiration, do bài tự tính bằng openssl):
CERTIFICATE               EXPIRES     RESIDUAL  CA
apiserver                 2027-12-09  365d      ca
apiserver-kubelet-client  2027-12-09  365d      ca
apiserver-etcd-client     2027-12-09  365d      etcd-ca
etcd-server               2027-12-09  365d      etcd-ca
admin.conf                2027-12-09  365d      ca
ca                        2036-12-06  3650d     (tự ký)
etcd-ca                   2036-12-06  3650d     (tự ký)</div>
<div class="out">--- xác minh từng chứng chỉ tại 3 thời điểm (openssl verify -attime)
hôm nay    apiserver=OK  apiserver-kubelet-client=OK  apiserver-etcd-client=OK  etcd-server=OK  admin.conf=OK
+300 ngày  apiserver=OK  apiserver-kubelet-client=OK  apiserver-etcd-client=OK  etcd-server=OK  admin.conf=OK
+366 ngày  apiserver=HẾT HẠN  apiserver-kubelet-client=HẾT HẠN  apiserver-etcd-client=HẾT HẠN  etcd-server=HẾT HẠN  admin.conf=HẾT HẠN</div>
<p>Bảng thật của <code>kubeadm certs check-expiration</code> dài hơn năm dòng này (có thêm front-proxy-client, controller-manager.conf, scheduler.conf, <code>super-admin.conf</code> từ 1.29…); bài rút gọn còn năm dòng. Ngoại lệ cần biết: <code>kubelet.conf</code> do kubelet tự xoay nên không nằm trong cùng nhịp “hết một lúc”. Đọc kết quả: cả năm chứng chỉ lá có <em>cùng một ngày</em> hết hạn; dòng "+300 ngày" vẫn OK, dòng "+366 ngày" thì tất cả hết hạn. CA thì còn nhiều năm — nên nhà cấp không phải vấn đề, chỉ các lá cần gia hạn. Phần còn lại của output chứng minh kubeconfig chỉ là chứng chỉ bọc base64:</p>
<div class="out">--- kubeconfig nhúng chứng chỉ client dưới dạng base64 (admin.conf mẫu, tự dựng)
trường trong users[0].user: client-certificate-data, client-key-data
subject=CN=kubernetes-admin
notAfter=Dec  9 13:59:25 2027 GMT
--- tác vụ luyện: liệt kê *.crt theo hạn, sớm nhất trước</div>
<p>Trên máy kubeadm của bạn, lệnh tương đương đọc thẳng <code>admin.conf</code>:</p>
<pre><code class="language-bash">sudo grep client-certificate-data /etc/kubernetes/admin.conf | awk '{print $2}' | base64 -d | openssl x509 -noout -subject -enddate</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> một dòng <code>subject=CN=kubernetes-admin</code> (hoặc tên tương tự, tuỳ phiên bản kubeadm) và một dòng <code>notAfter=…</code> cách ngày dựng cụm khoảng một năm. <strong>Đạt khi:</strong> bạn đọc được ngày hết hạn của <code>admin.conf</code> mà không mở tệp nào bằng trình soạn thảo.</p></div>
<p>Cách sửa trên node control plane (loại 2: bạn gõ, bài không chạy). Theo tài liệu kubeadm, <code>kubeadm certs renew</code> làm việc với tệp trên node, không cần apiserver sống; sau đó các static pod control plane phải được khởi động lại để nạp chứng chỉ mới, và <code>admin.conf</code> mới phải được chép về <code>~/.kube/config</code>. Cụm nhiều control plane thì làm trên TỪNG node. <strong>Nếu <code>kubectl</code> đã chết hẳn</strong> (báo <code>x509: certificate has expired</code>): <code>~/.kube/config</code> vẫn là bản cũ hết hạn, nên sau <code>renew all</code> mà chưa chép <code>admin.conf</code> thì vẫn lỗi, nhưng thông báo đổi thành <code>You must be logged in to the server (Unauthorized)</code> (apiserver đã khoẻ lại và giờ từ chối chứng chỉ client hết hạn của bạn). Ở bước kiểm đầu tiên, hãy dùng thẳng tệp mới: <code>sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes</code> — chạy được nghĩa là chứng chỉ đã đúng, chỉ còn chép kubeconfig.</p>
<pre><code class="language-bash">sudo kubeadm certs check-expiration
sudo kubeadm certs renew all
sudo mkdir -p /root/manifests-tam
sudo mv /etc/kubernetes/manifests/*.yaml /root/manifests-tam/
sleep 30
sudo mv /root/manifests-tam/*.yaml /etc/kubernetes/manifests/
sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes   # kiểm trước khi chép / check before copying
sudo cp /etc/kubernetes/admin.conf ~/.kube/config
sudo chown "$(id -u):$(id -g)" ~/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> bảng <code>check-expiration</code> có cột chứng chỉ, ngày hết hạn và thời gian còn lại; sau <code>renew all</code> thời gian còn lại của các chứng chỉ lá lên khoảng một năm; sau khi đưa manifest về chỗ cũ, <code>kubectl get nodes</code> trả lại danh sách node (có thể mất vài chục giây). <strong>Đạt khi:</strong> <code>kubectl get nodes</code> chạy được với <code>~/.kube/config</code> mới.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "renew xong là xong".</strong> Gia hạn chứng chỉ chỉ thay tệp trên đĩa; tiến trình control plane vẫn giữ chứng chỉ cũ trong bộ nhớ cho tới khi được khởi động lại, và <code>kubectl</code> của bạn vẫn dùng <code>~/.kube/config</code> cũ. Với cụm nhiều control plane, quên một node là mười hai tháng sau lại nổ tiếp. Cách tránh: bước "khởi động lại + chép kubeconfig + kiểm lại <code>check-expiration</code>" nằm trong cùng runbook (sổ tay xử lý) với bước gia hạn.</p></div>
<p>Hai điều làm cho sự cố này hiếm hơn ở cụm được chăm sóc: <code>kubeadm upgrade</code> tự gia hạn chứng chỉ (nên cụm nâng cấp ít nhất mỗi năm một lần không bao giờ chạm hạn) và kubelet tự xoay (rotate) chứng chỉ client của nó trong <code>/var/lib/kubelet/pki</code>. Cụm "bị quên" mới chết. Sẽ học đầy đủ ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 — Hạn chứng chỉ và gia hạn</a>.</p>
<h3>3. etcd mất mà không có bản sao: sổ cái gốc trong két sắt</h3>
<p>etcd (kho khoá–giá trị của cụm, nơi apiserver ghi mọi đối tượng) là <strong>sổ cái gốc</strong>: Deployment, Secret, RoleBinding, PVC, cấu hình mọi thứ — tất cả là bản ghi trong etcd. Mất sổ cái nghĩa là cụm quên mình là ai, dù máy móc và container trên worker vẫn còn đó. Liên tưởng: mất sổ cái gốc mà không có bản photo cất ở nơi khác thì toà nhà vẫn đứng, nhưng bạn không còn biết phòng nào của ai, khoá nào cấp cho ai.</p>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-2-phuc-hoi">Deploy VPS · 10.2 — PHỤC HỒI mới là con số quan trọng</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-10-4-kiem-chung">Deploy VPS · 10.4 — Bằng chứng DUY NHẤT là một cú phục hồi</a>: bản sao lưu chỉ có giá trị khi bạn đã phục hồi thử từ nó. Nguyên tắc ấy áp nguyên cho snapshot (bản chụp) etcd; bài này chỉ cho thấy nó nặng ký thế nào ở cấp cụm.</p></div>
<p>"Có Git rồi, apply lại là xong?" — chỉ một phần. Manifest trong Git dựng lại được Deployment và Service; nhưng Secret tạo tay bằng <code>kubectl create secret</code>, người dùng được cấp qua CSR, PVC đã gắn với PV nào, dữ liệu các CRD (tài nguyên tự định nghĩa) và mọi thay đổi bằng lệnh imperative (gõ thẳng, không qua tệp) chỉ có trong etcd. Git là bản vẽ; etcd là hiện trạng.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Định kỳ</span><span class="lz-t">etcdctl snapshot save</span><span class="lz-d">Chụp trạng thái etcd bằng ba cờ chứng chỉ + endpoints</span></div>
  <div class="lz-step"><span class="lz-k">Kiểm</span><span class="lz-t">etcdutl snapshot status</span><span class="lz-d">Đọc lại tệp; hỏng thì phát hiện ngay hôm nay, không đợi thảm hoạ</span></div>
  <div class="lz-step"><span class="lz-k">Cất</span><span class="lz-t">Copy ra ngoài máy</span><span class="lz-d">Máy khác, kho khác; snapshot cùng đĩa với etcd thì mất cùng etcd</span></div>
  <div class="lz-step"><span class="lz-k">Thảm hoạ</span><span class="lz-t">Dừng etcd/apiserver</span><span class="lz-d">Bài 4.5 diễn tập: mất control plane</span></div>
  <div class="lz-step"><span class="lz-k">Khôi phục</span><span class="lz-t">etcdutl snapshot restore</span><span class="lz-d">Ra thư mục dữ liệu MỚI (--data-dir), sửa manifest static pod trỏ tới đó</span></div>
</div>
<p>Mô phỏng sau tính một thứ rất cụ thể: mất bao nhiêu thay đổi trong ngày tuỳ <em>lịch sao lưu</em> và <em>nơi cất</em>. Đây là kịch bản giả định: đĩa của cụm etcd một thành viên chết lúc 14:30, trong ngày có 6 thay đổi. Mô phỏng này không phải etcd thật; nó bỏ qua dung lượng, nén và thời gian khôi phục. Hai thuật ngữ cần biết: <strong>RPO</strong> (recovery point objective — lượng dữ liệu bạn chấp nhận mất, tính bằng thời gian) và <strong>RTO</strong> (recovery time objective — thời gian chấp nhận được để dựng lại). Lịch sao lưu quyết định RPO.</p>
<div class="out">MÔ PHỎNG (kịch bản giả định) — sự cố 14:30; mỗi dòng: bản sao gần nhất trước sự cố → số thay đổi mất
--- nơi lưu bản sao: ngoài máy
không sao lưu              không có bản sao nào → mất 6/6 thay đổi trong ngày (và mọi thứ tạo từ hôm trước)
mỗi ngày 02:00             bản gần nhất 02:00 → mất 6/6: 08:10 tạo namespace labflow-dev; 09:30 tạo Secret db-credentials; 10:15 RoleBinding cho người mới vào nhóm; 11:45 Deployment web: 3 → 5 bản sao; 13:20 đổi ResourceQuota của labflow-dev; 14:05 tạo PVC cho báo cáo
mỗi 6 giờ (00,06,12,18)    bản gần nhất 12:00 → mất 2/6: 13:20 đổi ResourceQuota của labflow-dev; 14:05 tạo PVC cho báo cáo
mỗi giờ                    bản gần nhất 14:00 → mất 1/6: 14:05 tạo PVC cho báo cáo
--- nơi lưu bản sao: cùng đĩa với etcd
không sao lưu              không có bản sao nào → mất 6/6 thay đổi trong ngày (và mọi thứ tạo từ hôm trước)
mỗi ngày 02:00             bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày
mỗi 6 giờ (00,06,12,18)    bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày
mỗi giờ                    bản sao nằm trên đĩa đã chết → coi như không có → mất 6/6 thay đổi trong ngày</div>
<p>Đọc kết quả: sao lưu mỗi ngày một lần lúc 02:00 vẫn mất cả sáu thay đổi của hôm nay; mỗi giờ chỉ mất một; còn nếu bản sao nằm cùng đĩa với etcd thì mọi lịch đều thành vô nghĩa. Lệnh thật (loại 2) để chụp, kiểm và đưa ra ngoài máy. <strong>Lưu ý:</strong> node kubeadm mặc định <em>không</em> có sẵn <code>etcdctl</code>/<code>etcdutl</code> (etcd chạy trong static pod), nên lần gõ đầu bạn sẽ gặp <code>command not found</code>. Hai cách: tải binary từ bản phát hành etcd cùng nhánh với etcd của cụm (gói <code>etcd-client</code> của Ubuntu 24.04 chỉ có <code>etcdctl</code>, không có <code>etcdutl</code>), hoặc chạy qua pod: <code>kubectl -n kube-system exec etcd-cp1 -- etcdctl …</code> (đường dẫn chứng chỉ trong pod vẫn là <code>/etc/kubernetes/pki/etcd/…</code>). Bài 4.2 sẽ dạy chi tiết.</p>
<pre><code class="language-bash">sudo mkdir -p /var/backups/etcd
sudo ETCDCTL_API=3 etcdctl snapshot save /var/backups/etcd/etcd-$(date +%F).db &#92;
  --endpoints=https://127.0.0.1:2379 &#92;
  --cacert=/etc/kubernetes/pki/etcd/ca.crt &#92;
  --cert=/etc/kubernetes/pki/etcd/server.crt &#92;
  --key=/etc/kubernetes/pki/etcd/server.key
sudo etcdutl snapshot status /var/backups/etcd/etcd-$(date +%F).db
sudo cat /var/backups/etcd/etcd-$(date +%F).db | ssh nguoi-dung@may-khac "umask 077; cat &gt; /sao-luu/etcd/etcd-$(date +%F).db"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có etcd) — trên node control plane của bạn, cần thấy:</strong> lệnh <code>snapshot save</code> báo đã ghi tệp snapshot; <code>etcdutl snapshot status</code> in các thông tin về tệp (hash, số revision, số khoá, kích thước); tệp có mặt ở máy kia sau lệnh cuối (tệp snapshot chỉ root đọc được nên <code>scp</code> thẳng sẽ báo <code>Permission denied</code>). <strong>Đạt khi:</strong> <code>etcdutl snapshot status</code> đọc được tệp mà không báo lỗi.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bản sao cất cùng chỗ với thứ cần cứu.</strong> Snapshot ở <code>/var/backups</code> trên chính node control plane chỉ bảo vệ bạn khỏi gõ nhầm, không bảo vệ khi đĩa/máy chết. Cách tránh: sao lưu tự động ra ngoài máy (máy khác, bucket khác) và diễn tập khôi phục định kỳ — khôi phục thật, không chỉ "tệp có đó". Sẽ làm đủ ở Chương 4: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 — Chụp snapshot</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 — Khôi phục</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 — Diễn tập thảm hoạ</a>.</p></div>
<h3>4. Nâng cấp nhảy cóc: một bước quá dài</h3>
<p>Cụm dựng bản 1.33 rồi bị bỏ quên. Tới lúc nhớ ra, dự án muốn lên 1.37 trong một đêm. Lý do không làm được nằm ở hai luật của chính Kubernetes: (1) <code>kubeadm</code> chỉ nâng <strong>từng bản minor một</strong> (trang kubeadm-upgrade); (2) chính sách lệch phiên bản (version skew — độ chênh phiên bản giữa các thành phần): kubelet không được mới hơn kube-apiserver và được cũ hơn tối đa 3 bản minor. Thêm một thực tế: dự án chỉ duy trì ba nhánh mới nhất (theo trang phát hành chính thức lúc soạn: 1.37, 1.36, 1.35 — bạn kiểm lại trang kubernetes.io/releases) và mỗi bản minor được vá khoảng một năm — cụm 1.33 đã ngoài vùng được vá.</p>
<p>Liên tưởng: leo thang ba bậc một lúc thì có thể ngã; leo từng bậc, bám tay vịn (backup trước, kiểm lại sau mỗi bậc) thì đi được bao xa cũng được. Các bản minor còn gỡ API cũ (ví dụ chung: dockershim bị gỡ ở 1.24 — chuyện của cụm cũ hơn nhiều, <strong>không</strong> nằm trên đường 1.33→1.37). Với đường 1.33→1.37, hãy đọc release notes (ghi chú phát hành) của <em>từng</em> minor trước khi nâng, và hỏi chính apiserver xem có API sắp bị gỡ mà cụm còn đang gọi không: <code>kubectl get --raw /metrics | grep apiserver_requested_deprecated_apis</code>. Nhảy một phát thì mọi thay đổi dồn vào một đêm, không biết cái nào gây lỗi.</p>
<pre><code class="language-yaml">cluster: labflow-cu
controlPlane:
  - { name: cp1, version: "1.33.0" }
workers:
  - { name: w1, version: "1.33.0" }
  - { name: w2, version: "1.33.0" }
target: "1.37"
supportedMinors: ["1.37", "1.36", "1.35"]</code></pre>
<p>Mô phỏng sau đọc chính tệp <code>phien-ban.yaml</code> (js-yaml) và áp hai luật trên. Nó giữ đúng quy tắc của trang Version Skew Policy và kubeadm-upgrade; nó bỏ qua kube-proxy/kubectl, thời gian drain, PodDisruptionBudget và các API bị gỡ giữa các bản. Số phiên bản trong tệp là ví dụ của bài.</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — cụm labflow-cu
hiện tại: control plane 1.33, worker w1=1.33 w2=1.33; đích 1.37
1.33 KHÔNG nằm trong 3 nhánh đang duy trì (1.37, 1.36, 1.35)
--- thử nhảy cóc một phát
kubeadm upgrade apply v1.37.x từ 1.33: bỏ qua 3 bản minor → kubeadm không hỗ trợ → TỪ CHỐI</div>
<div class="out">dù ép được, kubelet 1.33 đứng cạnh apiserver 1.37: lệch 4 minor &gt; 3 → vi phạm chính sách lệch phiên bản
--- đường đúng: từng minor một; mỗi minor = control plane trước, rồi từng worker (drain → nâng → uncordon)
bước 1: control plane → 1.34; worker đang 1.33/1.33 → hợp lệ
         worker → 1.34 (2 lần drain/uncordon)
bước 2: control plane → 1.35; worker đang 1.34/1.34 → hợp lệ
         worker → 1.35 (2 lần drain/uncordon)
bước 3: control plane → 1.36; worker đang 1.35/1.35 → hợp lệ
         worker → 1.36 (2 lần drain/uncordon)
bước 4: control plane → 1.37; worker đang 1.36/1.36 → hợp lệ
         worker → 1.37 (2 lần drain/uncordon)
tổng: 4 lần nâng control plane, 8 lần drain worker</div>
<p>Đọc kết quả: nhảy một phát bị từ chối; đường đúng cần 4 lần nâng control plane và 8 lần drain (mỗi worker × mỗi minor). Đó là thời gian có thật của một cụm bị bỏ quên — lý do cụm nên được nâng đều, mỗi bản minor, không để dồn. Đường đi thật có nhiều biến thể (ví dụ để worker tụt lại trong giới hạn 3 minor) — sẽ học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>. Lệnh đầu tiên bạn dùng ở mọi lần nâng cấp, trên cụm kubeadm của bạn:</p>
<pre><code class="language-bash">sudo kubeadm upgrade plan
kubeadm version -o short
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> <code>kubeadm upgrade plan</code> liệt kê các thành phần, phiên bản hiện tại và phiên bản có thể nâng tới (chỉ bản kế tiếp, không thấy bước nhảy xa), kèm thông báo cần nâng gói <code>kubeadm</code> trước; <code>kubectl get nodes -o wide</code> có cột VERSION cho từng node. <strong>Đạt khi:</strong> bạn chép được phiên bản hiện tại của control plane và của từng worker.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — nâng worker trước control plane.</strong> Quy tắc kubelet-không-mới-hơn-apiserver nghĩa là control plane luôn đi trước. Nâng worker lên bản mới hơn apiserver là vi phạm chính sách lệch phiên bản (mô phỏng ở 0.8 mục 8 đã có kịch bản B). Cách tránh: kiểm <code>kubectl get nodes -o wide</code> trước và sau mỗi bước, và đọc ghi chú phát hành (release notes) của từng minor để biết API nào bị gỡ.</p></div>
<p>Vụ Reddit Pi-Day (14/03/2023, nâng cụm 1.23→1.24, nhãn <code>node-role.kubernetes.io/master</code> không còn) là ví dụ kinh điển rằng ngay cả nâng cấp đúng một bậc cũng có thể phá thứ phụ thuộc vào chi tiết của bản cũ. Thông tin có nguồn ở danh mục sự cố công khai k8s.af (tìm mục "You Broke Reddit: The Pi-Day Outage") — bài này không kể lại.</p>
<h3>5. Ngày thứ tư: webhook admission chết và cả cụm không tạo được Pod</h3>
<p>Admission (bước kiểm duyệt cuối của apiserver trước khi ghi etcd) cho phép gắn <strong>webhook</strong> (một dịch vụ HTTP của bạn mà apiserver gọi để hỏi "cho qua không?"). Theo tài liệu, khi lời gọi lỗi hoặc quá hạn thì <code>failurePolicy</code> (chính sách khi lỗi) quyết định: <code>Fail</code> thì từ chối yêu cầu, <code>Ignore</code> thì cho qua. Nếu webhook chạy ngay trong cụm và gác mọi Pod, Pod của chính webhook cũng bị gác — nó chết là không ai khởi động lại được nó. Liên tưởng: người gác cổng bị ốm, nội quy ghi "không ai vào nếu gác cổng chưa kiểm" — kể cả người đến thay ca.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubectl / controller tạo Pod</span><span class="lz-d">Yêu cầu CREATE pods tới kube-apiserver</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Xác thực → phân quyền → mutating admission</span><span class="lz-d">Cửa nào cũng cần qua</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Validating webhook</span><span class="lz-d">apiserver gọi dịch vụ HTTP của bạn</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Webhook không trả lời</span><span class="lz-d">Quá hạn timeoutSeconds hoặc không kết nối được</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">failurePolicy</span><span class="lz-d">Fail ⇒ từ chối; Ignore ⇒ cho qua</span></div>
</div>
<p>Ba cấu hình dưới đây khác nhau ở đúng hai trường. Tệp <code>webhook.yaml</code> (<code>admissionregistration.k8s.io/v1</code>):</p>
<pre><code class="language-yaml">apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-tat-ca-pod
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-tru-ns-he-thong
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Fail
    timeoutSeconds: 5
    namespaceSelector:
      matchExpressions:
        - key: kubernetes.io/metadata.name
          operator: NotIn
          values: ["kube-system", "labflow-webhook"]
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]
---
apiVersion: admissionregistration.k8s.io/v1
kind: ValidatingWebhookConfiguration
metadata:
  name: gat-bo-qua-khi-loi
webhooks:
  - name: pod.gat.labflow.example
    admissionReviewVersions: ["v1"]
    sideEffects: None
    failurePolicy: Ignore
    timeoutSeconds: 5
    clientConfig:
      service: { namespace: labflow-webhook, name: gat, path: /validate-pod, port: 443 }
    rules:
      - apiGroups: [""]
        apiVersions: ["v1"]
        operations: ["CREATE"]
        resources: ["pods"]</code></pre>
<p>Mô phỏng đọc chính tệp này và hỏi: nếu backend webhook đang chết, tạo Pod ở từng namespace thì sao? Nó giữ quy tắc trong trang tài liệu admission webhooks (namespace bị <code>namespaceSelector</code> loại thì webhook không được gọi; còn lại, lỗi thì theo <code>failurePolicy</code>) và bỏ qua matchPolicy, objectSelector, TLS, thứ tự các webhook.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — đọc webhook.yaml
đọc: ValidatingWebhookConfiguration/gat-tat-ca-pod  failurePolicy=Fail  namespaceSelector=không
đọc: ValidatingWebhookConfiguration/gat-tru-ns-he-thong  failurePolicy=Fail  namespaceSelector=có
đọc: ValidatingWebhookConfiguration/gat-bo-qua-khi-loi  failurePolicy=Ignore  namespaceSelector=không
--- backend webhook ĐANG CHẾT; thử tạo Pod ở từng namespace
gat-tat-ca-pod         ns=labflow-dev      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tat-ca-pod         ns=kube-system      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tat-ca-pod         ns=labflow-webhook  → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tru-ns-he-thong    ns=labflow-dev      → TỪ CHỐI (gọi lỗi + failurePolicy Fail)
gat-tru-ns-he-thong    ns=kube-system      → CHO QUA (webhook không được gọi cho namespace này)
gat-tru-ns-he-thong    ns=labflow-webhook  → CHO QUA (webhook không được gọi cho namespace này)
gat-bo-qua-khi-loi     ns=labflow-dev      → CHO QUA (gọi lỗi + failurePolicy Ignore)
gat-bo-qua-khi-loi     ns=kube-system      → CHO QUA (gọi lỗi + failurePolicy Ignore)
gat-bo-qua-khi-loi     ns=labflow-webhook  → CHO QUA (gọi lỗi + failurePolicy Ignore)
--- vòng luẩn quẩn: Pod của CHÍNH webhook ở ns labflow-webhook bị xoá, ReplicaSet muốn tạo lại
gat-tat-ca-pod         → KHÔNG tạo lại được → backend không bao giờ sống lại (tự khoá)
gat-tru-ns-he-thong    → tạo lại được
gat-bo-qua-khi-loi     → tạo lại được</div>
<p>Đọc kết quả: cấu hình đầu (Fail, không loại namespace) khoá luôn cả <code>kube-system</code> và namespace của chính webhook — vòng luẩn quẩn. Cấu hình hai (Fail nhưng loại <code>kube-system</code> và <code>labflow-webhook</code>) vẫn nghiêm với namespace người dùng mà không tự khoá. Cấu hình ba (Ignore) an toàn cho cụm nhưng nghĩa là khi webhook chết, chính sách không còn hiệu lực — đây là đánh đổi bạn phải chọn có chủ đích. Trên cụm của bạn, bước xem các webhook đang gác cụm:</p>
<pre><code class="language-bash">kubectl get validatingwebhookconfigurations
kubectl get validatingwebhookconfiguration TEN-WEBHOOK -o yaml | grep -E 'failurePolicy|timeoutSeconds|namespaceSelector' </code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> danh sách <code>ValidatingWebhookConfiguration</code> (có thể rỗng nếu bạn chưa cài gì); với mỗi webhook, ba trường <code>failurePolicy</code>, <code>timeoutSeconds</code>, <code>namespaceSelector</code> (trường không đặt thì grep không in dòng đó). <strong>Đạt khi:</strong> với mỗi webhook (nếu có) bạn nói được nó sẽ làm gì khi backend chết.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — <code>Fail</code> mà không loại namespace hệ thống và namespace của chính webhook.</strong> Một lần webhook sập là cả cụm không tạo được Pod, kể cả Pod cứu nó. Cách tránh: loại <code>kube-system</code> và namespace của webhook bằng <code>namespaceSelector</code>, đặt <code>timeoutSeconds</code> ngắn, chạy webhook từ hai bản sao trở lên, và biết lối thoát (xoá cấu hình webhook bằng quyền admin — sẽ học và diễn tập ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3 — Admission</a>, cùng ValidatingAdmissionPolicy — chính sách viết bằng biểu thức CEL, chạy ngay trong apiserver, không cần dịch vụ ngoài).</p></div>
<h3>6. Bốn ngày đen, một mẫu chung</h3>
<table><thead><tr><th>Ngày đen</th><th>Gốc rễ</th><th>Dấu hiệu sớm</th><th>Phòng</th><th>Học ở</th></tr></thead><tbody>
<tr><td>Chứng chỉ hết hạn</td><td>Đồng hồ + không ai nhắc</td><td>check-expiration còn ít ngày</td><td>Cảnh báo hạn, nâng cấp đều, runbook gia hạn</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a></td></tr>
<tr><td>etcd mất, không bản sao</td><td>Không sao lưu, hoặc cất cùng chỗ</td><td>Chưa ai từng khôi phục thử</td><td>Snapshot tự động ra ngoài + diễn tập</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5</a></td></tr>
<tr><td>Nâng cấp nhảy cóc</td><td>Bỏ quên rồi dồn một đêm</td><td>Cụm ngoài vùng được vá</td><td>Từng minor, đúng thứ tự, có drain</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a></td></tr>
<tr><td>Webhook chết</td><td>Fail + không loại namespace</td><td>Pod mới không tạo được</td><td>namespaceSelector, nhiều bản sao, lối thoát</td><td><a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a></td></tr>
</tbody></table>
<p>Mẫu chung: cả bốn đều là việc <strong>có thể biết trước</strong>, không phải sự cố ngẫu nhiên. Một đội trưởng thành không "may mắn tránh được" mà có lịch (hạn chứng chỉ, lịch nâng cấp), có cảnh báo, có diễn tập. Khoá này dạy từng cơ chế phía sau chúng.</p>
<h3>7. Với cuongthai.com: một VPS, không có cụm — những việc này đang là gì</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, nên không có control plane để chết. Nhưng mỗi ngày đen trên đều có "em song sinh" ở đó:</p>
<table><thead><tr><th>Ở cụm tự quản trị</th><th>Ở cuongthai.com (theo tài liệu vận hành)</th><th>Điều rút ra</th></tr></thead><tbody>
<tr><td>Chứng chỉ có hạn, dựng tay</td><td>Bất cứ thứ gì có hạn (chứng chỉ TLS, khoá, token) mà bạn tự dựng đều cần ngày hết hạn được ghi lại và báo trước. Tài liệu không ghi chứng chỉ của cuongthai.com do ai gia hạn — bạn tự trả lời câu đó cho web của mình</td><td>Hạn chót im lặng chỉ nổ khi không ai đang nhìn</td></tr>
<tr><td>etcd cần đĩa riêng, nhanh, còn chỗ</td><td>Ngày 18/08/2026 một lần deploy chết vì <code>no space left on device</code> (đĩa VPS còn 1,8 GB); cache build từng phình 7,6 GB trên đĩa chứa PostgreSQL. Giải pháp: build ở máy nhà, VPS chỉ kéo ảnh</td><td>Việc phụ (build) không được chung đĩa với kho dữ liệu; etcd cũng vậy</td></tr>
<tr><td>Một quy trình nâng cấp, trình tự cố định</td><td>Ngày 03/07 và 06/07/2026 hai quy trình deploy đua nhau; giải pháp: chỉ deploy bằng một script chạy tay, trình tự cố định</td><td>Nâng cấp cụm = một runbook, một người cầm lái</td></tr>
<tr><td>Sao lưu etcd ↔ sao lưu PostgreSQL</td><td>Nguyên tắc ở Deploy VPS 10.x: phục hồi thử mới là bằng chứng</td><td>Cùng một kỷ luật, khác kho dữ liệu</td></tr>
</tbody></table>
<p><strong>Khi nào một VPS + script vẫn đủ?</strong> Khi một máy chịu được tải, vài phút ngừng khi deploy là chấp nhận được, và một người nắm hết cách dựng lại. Khi nào đáng quản trị cụm: nhiều đội dùng chung, nhiều node, yêu cầu tự lành và nâng cấp cuốn chiếu, hoặc khách hàng bắt tự host (ngân hàng, doanh nghiệp). Nếu đội không muốn gánh bốn ngày đen này, cụm managed (EKS/GKE/AKS) lo control plane — nhưng nâng cấp phiên bản, add-on, quota và lập lịch vẫn là việc của đội. Xem thêm <a href="/courses/docker/learn?lessonSlug=dk-15-4-kubernetes">Docker 15.4 — khi nào bạn KHÔNG cần Kubernetes</a> và <a href="/courses/deploy-vps/learn?lessonSlug=deploy-14-3-paas-vps-kubernetes">Deploy VPS 14.3 — chọn nền tảng</a>.</p>
<h3>8. Cách học khoá này: bốn bước cho mỗi bài</h3>
<p>Khoá này đi theo thói quen "nhìn thấy rồi tự tay làm". Mỗi bài có bốn bước, theo thứ tự:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">Đọc + xem sơ đồ</span><span class="lz-d">Hiểu thành phần nào làm gì, hỏng thế nào</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">Chạy mô phỏng của bài</span><span class="lz-d">Thấy quy tắc chạy trên máy bạn (Node) — nhớ: mô phỏng KHÔNG phải cụm thật</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Gõ lên 3 máy ảo</span><span class="lz-d">Lệnh kubeadm/etcdctl/crictl thật; so với tiêu chí "Đạt khi"</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">Một tác vụ kiểu đề thi</span><span class="lz-d">Có đồng hồ; chỉ dùng terminal và trang tài liệu chính thức</span></div>
</div>
<p>Có ba loại nội dung và bài luôn nói rõ cái nào là cái nào: (1) <strong>output thật chạy ở máy soạn</strong> (openssl, manifest sinh bằng kubectl client, mô phỏng Node); (2) <strong>lệnh bạn gõ trên cụm của bạn</strong> (bài không có output; có khung "cần thấy" bằng lời và "Đạt khi"); (3) <strong>mô phỏng</strong> (luôn ghi nó giữ quy tắc nào, bỏ qua gì). Nếu ghi "mô phỏng" thì đừng coi đó là kubectl thật.</p>
<p><strong>Môi trường.</strong> Dựng ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1 — Dựng lab</a>: ba máy ảo cho kubeadm (Chương 2 trở đi, đủ giống phòng thi) và cụm kind cho bài tập nhanh. Theo tài liệu kubeadm, mỗi máy cần tối thiểu khoảng 2 CPU và 2 GB RAM (kiểm lại trang cài đặt kubeadm); máy nên có ≥ 16 GB RAM để chạy ba máy ảo cùng lúc.</p>
<p><strong>Quy tắc phá có kế hoạch.</strong> Quản trị cụm học nhanh nhất khi bạn tự phá rồi sửa. Mỗi chương có một lần phá có kiểm soát; trước mỗi lần, chụp snapshot máy ảo và snapshot etcd. Ghi mỗi lần phá vào <strong>sổ sự cố</strong> của bạn (một tệp Markdown): triệu chứng, bước kiểm, nguyên nhân, cách sửa, cách phòng. Cuối khoá đó là sổ tay gỡ lỗi của bạn (mốc dự án 10) và là tài liệu để kể trong phỏng vấn.</p>
<h3>9. Lộ trình: bên trong → dựng → vận hành → cứu</h3>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bên trong (Chương 1)</div><div class="lz-nsub">apiserver, etcd, scheduler, controller-manager, kubelet và static pod — mỗi thành phần làm gì và hỏng thế nào</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dựng (Chương 2, 6)</div><div class="lz-nsub">kubeadm init/join, CNI, tệp cấu hình trong Git, mạng cụm, CoreDNS</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Vận hành (Chương 3, 5, 7, 8, 9, 11)</div><div class="lz-nsub">nâng cấp và drain, PKI + người dùng + audit + mã hoá Secret, lập lịch, quota, lưu trữ, add-on và admission</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Cứu (Chương 4, 10, 13)</div><div class="lz-nsub">sao lưu và khôi phục etcd, gỡ lỗi node/control plane/mạng, diễn tập sự cố và bàn giao</div></div></div>
</div>
<p>Chương 12 là kỳ thi CKA và phỏng vấn: đề cương hiện hành ghi năm mảng — Troubleshooting 30%, Cluster Architecture/Installation/Configuration 25%, Services &amp; Networking 20%, Workloads &amp; Scheduling 15%, Storage 10% (trang thi của Linux Foundation, đọc 08/12/2026). Đề cương v1.37 không còn ghi tên riêng "sao lưu etcd" hay "quản lý chứng chỉ", nhưng đó vẫn là việc thật của quản trị viên nên khoá vẫn dạy kỹ.</p>
<p>Nhịp học gợi ý (tự điều chỉnh theo lịch của bạn): khoảng một chương mỗi tuần, chia 4–5 buổi 45–60 phút: hai buổi đọc + mô phỏng, hai buổi gõ lên máy ảo, một buổi tác vụ có đồng hồ và viết sổ sự cố. Chương nào có lab + quiz thì buổi cuối làm cả hai. Bài làm lab đòi bạn phá cụm, nên đừng làm lúc sát giờ nộp một việc khác.</p>
<table><thead><tr><th>Chương</th><th>Chủ đề</th><th>Mốc dự án (cụm LabFlow)</th></tr></thead><tbody>
<tr><td>0</td><td>Vì sao quản trị cụm; dựng lab</td><td>3 máy ảo sẵn sàng</td></tr>
<tr><td>1</td><td>Control plane từ bên trong</td><td>Bản đồ control plane của chính cụm</td></tr>
<tr><td>2</td><td>Dựng bằng kubeadm</td><td>Cụm kubeadm + CNI + cấu hình trong Git</td></tr>
<tr><td>3</td><td>Nâng cấp và bảo trì</td><td>Một lần nâng minor + quy trình drain</td></tr>
<tr><td>4</td><td>etcd</td><td>Sao lưu theo lịch + một lần khôi phục thật</td></tr>
<tr><td>5</td><td>PKI, truy cập, bảo mật</td><td>Kubeconfig hai người dùng qua CSR + audit + mã hoá Secret</td></tr>
<tr><td>6–9</td><td>Mạng, lập lịch, quota, lưu trữ</td><td>Mạng kiểm từng tầng · node GPU giả lập · namespace hai đội · StorageClass động</td></tr>
<tr><td>10–11</td><td>Gỡ lỗi, mở rộng</td><td>Sổ tay gỡ lỗi · add-on + chính sách admission</td></tr>
<tr><td>12–13</td><td>Thi và dự án cuối</td><td>Dựng, vận hành, diễn tập, bàn giao</td></tr>
</tbody></table>
<h3>10. Cụm LabFlow ba node: máy nào làm gì</h3>
<p>Dự án xuyên suốt (đã giới thiệu ở 0.8) là một cụm ba node, cùng tên LabFlow như đồ án của bạn. Mốc dự án 0 rất nhỏ nhưng quan trọng: ba máy ảo sẵn sàng để các chương sau không bị vướng ở hạ tầng.</p>
<table><thead><tr><th>Máy</th><th>Vai trò</th><th>Dùng ở</th></tr></thead><tbody>
<tr><td>cp1</td><td>control plane: kube-apiserver, etcd, scheduler, controller-manager (static pod)</td><td>Chương 1–5, 10, 11, 13</td></tr>
<tr><td>w1</td><td>worker: kubelet + containerd; nơi chạy pod ứng dụng</td><td>Chương 3 (drain), 6–9</td></tr>
<tr><td>w2</td><td>worker thứ hai: để thử drain, taint, topology spread, quota hai đội</td><td>Chương 3, 7, 8, 13</td></tr>
</tbody></table>
<p>Đề tài gợi ý (chọn một hoặc tự chọn): (a) cụm cho đồ án SWP391 của nhóm bạn; (b) cụm "ngân hàng giả lập" cần mã hoá Secret và audit; (c) cụm hai đội với quota và NetworkPolicy chặn mặc định; (d) cụm có node GPU giả lập cho việc AI; (e) ô tự chọn — viết 2–3 câu: cụm phục vụ ai, và mỗi giai đoạn bạn sẽ chứng minh được gì. Chọn đề tài không đổi ba máy, chỉ đổi mốc nặng nhẹ: (b) nặng chương 5, (c) nặng chương 8, (d) nặng chương 7.</p>
<p><strong>Hãy đăng ký đề tài dự án cuối khoá của bạn ở bên dưới.</strong> Chọn sớm để mỗi chương bạn làm đúng mốc của mình.</p>
<h3>11. Tác vụ kiểu CKA (bài tập luyện, không phải đề thi thật)</h3>
<p>Tác vụ 1 (4 phút): trên node control plane, ghi vào <code>/tmp/cert-het-han-som.txt</code> chứng chỉ (trong <code>/etc/kubernetes/pki</code>) hết hạn sớm nhất. Tác vụ 2 (4 phút): chụp một snapshot etcd tới <code>/tmp/etcd-luyen.db</code> và kiểm tra nó. Lời giải bằng lệnh:</p>
<pre><code class="language-bash">cd /etc/kubernetes/pki
for f in *.crt etcd/*.crt; do echo "$(sudo openssl x509 -enddate -noout -in $f | cut -d= -f2) $f"; done | sort -k4,4n -k1,1M -k2,2n | head -1 | tee /tmp/cert-het-han-som.txt

sudo ETCDCTL_API=3 etcdctl snapshot save /tmp/etcd-luyen.db --endpoints=https://127.0.0.1:2379 --cacert=/etc/kubernetes/pki/etcd/ca.crt --cert=/etc/kubernetes/pki/etcd/server.crt --key=/etc/kubernetes/pki/etcd/server.key
sudo etcdutl snapshot status /tmp/etcd-luyen.db</code></pre>
<p>Phần vòng lặp <code>for … openssl … sort</code> trên đã chạy thật trên PKI đồ chơi của bài (output cuối của <code>01-han-chung-chi.txt</code>, ở trên). Output đã chạy thật là bản <strong>không có <code>head -1</code></strong> (bốn dòng <code>admin.crt</code>, <code>apiserver*.crt</code> trên PKI đồ chơi, không phải PKI kubeadm); ở tác vụ thật bạn thêm <code>head -1</code> để chỉ lấy dòng đầu — dòng sớm nhất — ghi vào tệp. Cả bốn dòng ra cùng một ngày — đó chính là điểm của mục 2. Phần etcd chưa chạy trong bài; nhớ lại là node không có sẵn <code>etcdctl</code>/<code>etcdutl</code> (xem mục 3).</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kubeadm của bạn, cần thấy:</strong> tệp <code>/tmp/cert-het-han-som.txt</code> có một dòng ghi ngày hết hạn và đường dẫn một chứng chỉ; <code>/tmp/etcd-luyen.db</code> tồn tại và <code>etcdutl snapshot status</code> đọc được nó. <strong>Đạt khi:</strong> cả hai tệp có nội dung và bạn làm trong 8 phút.</p></div>
<h3>12. Ở công ty làm thế nào</h3>
<ul>
<li><strong>Cụm tự host</strong> (ngân hàng, viễn thông, khách hàng doanh nghiệp — kể định tính): tệp cấu hình kubeadm nằm trong Git; thay đổi control plane đi qua change request (phiếu xin thay đổi) có người duyệt.</li>
<li><strong>Nâng cấp theo lịch</strong>, vì mỗi bản minor chỉ được vá khoảng một năm; thử trên staging trước, sao lưu etcd ngay trước khi nâng, nâng từng minor.</li>
<li><strong>Sao lưu etcd tự động ra ngoài cụm</strong> và <strong>diễn tập khôi phục định kỳ</strong>, có bấm giờ — bản sao chưa từng khôi phục thử chưa phải bản sao.</li>
<li><strong>Cảnh báo chứng chỉ sắp hết hạn</strong> (ví dụ báo từ vài tuần trước) và runbook gia hạn cho từng loại.</li>
<li><strong>Runbook cho node NotReady</strong> và cho control plane chết; trực ca có quyền <code>cluster-admin</code> chỉ vài người, với lối vào khẩn cấp ("kính vỡ" — break-glass) được ghi lại.</li>
<li><strong>Cụm managed (EKS/GKE/AKS)</strong>: nhà cung cấp lo control plane (bốn ngày đen ở trên phần lớn thuộc về họ) nhưng nâng cấp phiên bản, add-on, quota, lập lịch, webhook của bạn vẫn là việc của đội.</li>
<li><strong>Intern DevOps tuần đầu</strong> thường được giao đọc runbook, xem bảng hạn chứng chỉ, chạy lệnh chỉ-đọc (<code>kubectl get</code>, <code>check-expiration</code>), và đi theo một ca nâng cấp ở staging; chưa ai giao bạn xoá etcd.</li>
</ul>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Cấp intern/fresher — "Chứng chỉ của cụm kubeadm hết hạn sau bao lâu? Kiểm và gia hạn thế nào?"</strong> Mẫu: chứng chỉ lá hạn 1 năm, CA 10 năm; kiểm bằng <code>kubeadm certs check-expiration</code>; gia hạn bằng <code>kubeadm certs renew</code>, rồi khởi động lại các static pod control plane và chép <code>admin.conf</code> mới; <code>kubeadm upgrade</code> cũng tự gia hạn. Đào sâu: "Còn kubelet?" — kubelet tự xoay chứng chỉ client. Lỗi hay gặp: gia hạn xong không restart; chỉ làm trên một control plane khi cụm có nhiều.</p>
<p><strong>Cấp fresher — "etcd mất hết và không có snapshot thì còn gì? làm gì?"</strong> Mẫu: mất toàn bộ trạng thái cụm; container trên worker có thể còn chạy nhưng không ai điều khiển; dựng cụm mới và apply lại từ Git, còn Secret/người dùng/PVC tạo tay phải tạo lại. Đào sâu: "Bản sao cất ở đâu? RPO bao nhiêu?" Lỗi hay gặp: nghĩ Git thay etcd; cất snapshot cùng máy; chưa bao giờ khôi phục thử.</p>
<p><strong>Cấp 1–2 năm — "Cụm 1.33, đích 1.37, làm thế nào?"</strong> Mẫu: từng minor một (kubeadm không bỏ minor), mỗi minor control plane trước rồi từng worker (drain → nâng → uncordon), kubelet không mới hơn apiserver và cũ nhất 3 minor; sao lưu etcd trước; đọc release notes tìm API bị gỡ; thử trên staging. Đào sâu: "Vì sao không nhảy thẳng?" Lỗi hay gặp: nâng worker trước control plane; quên drain.</p>
<p><strong>Cấp 3+ năm — "Webhook admission chết làm cả cụm không tạo được Pod; phòng sao?"</strong> Mẫu: kiểm <code>failurePolicy</code>; loại <code>kube-system</code> và namespace của webhook bằng <code>namespaceSelector</code>; <code>timeoutSeconds</code> ngắn; webhook ≥ 2 bản sao; cân nhắc ValidatingAdmissionPolicy cho chính sách đơn giản; có lối thoát đã diễn tập. Đào sâu: "Khi nào chọn Ignore?" — khi chính sách là khuyến nghị, không phải rào chắn bảo mật. Lỗi hay gặp: để <code>Fail</code> mà không loại namespace.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Dựng một CA và một chứng chỉ lá bằng bảy lệnh <code>openssl</code> ở mục 2; chép dòng <code>notAfter=</code>.</li>
<li>Chạy <code>openssl verify -attime</code> với 366 ngày sau; chép dòng báo hết hạn.</li>
<li>Trên cụm kubeadm của bạn (hoặc hình dung nếu chưa dựng): chạy lệnh đọc <code>admin.conf</code> ở mục 2 và ghi ngày hết hạn.</li>
<li>Viết ra giấy bốn "ngày đen" và với mỗi ngày: một dấu hiệu sớm, một cách phòng.</li>
<li>Chọn đề tài dự án và ghi vào ô đăng ký bên dưới.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy dòng <code>certificate has expired</code> khi verify ở thời điểm 366 ngày sau, và nói lại được bốn ngày đen không nhìn bài.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">PKI (hạ tầng khoá công khai)</span><span class="v">Cây CA và chứng chỉ mà cụm dùng để các thành phần tin nhau.</span></div>
  <div class="kv"><span class="k">CA (nhà cấp chứng chỉ)</span><span class="v">Bên ký chứng chỉ; cụm có CA riêng, hạn 10 năm theo mặc định kubeadm.</span></div>
  <div class="kv"><span class="k">snapshot (bản chụp)</span><span class="v">Tệp chụp trạng thái etcd tại một thời điểm.</span></div>
  <div class="kv"><span class="k">RPO / RTO</span><span class="v">Lượng dữ liệu chấp nhận mất / thời gian chấp nhận để dựng lại.</span></div>
  <div class="kv"><span class="k">version skew (độ lệch phiên bản)</span><span class="v">Mức chênh được phép giữa phiên bản các thành phần.</span></div>
  <div class="kv"><span class="k">admission webhook (móc kiểm duyệt)</span><span class="v">Dịch vụ HTTP mà apiserver gọi để hỏi cho qua hay không.</span></div>
  <div class="kv"><span class="k">failurePolicy (chính sách khi lỗi)</span><span class="v">Fail: từ chối khi webhook lỗi; Ignore: cho qua.</span></div>
  <div class="kv"><span class="k">runbook (sổ tay xử lý)</span><span class="v">Tài liệu từng bước xử lý một tình huống đã biết.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Chứng chỉ lá của kubeadm hết hạn sau 1 năm, cùng một lúc; CA 10 năm; gia hạn rồi phải khởi động lại control plane và chép admin.conf.</li>
<li>etcd là sổ cái gốc; Git không thay được; bản sao phải ở ngoài máy và đã từng khôi phục thử.</li>
<li>kubeadm chỉ nâng từng minor; kubelet không mới hơn apiserver, cũ nhất 3 minor; cụm bỏ quên là cụm khó nâng.</li>
<li>Webhook <code>Fail</code> không loại namespace hệ thống có thể khoá cả cụm; có lối thoát và nhiều bản sao.</li>
<li>Khoá đi từ bên trong → dựng → vận hành → cứu; mỗi bài bốn bước: đọc, mô phỏng, gõ, đồng hồ.</li>
<li>Mô phỏng ≠ cụm thật; lệnh gõ trên máy bạn có tiêu chí "Đạt khi".</li>
</ul>
<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn 1 năm, check-expiration, renew — nền của mục 2.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ của cụm và tệp nằm ở đâu.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄️</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Sao lưu và khôi phục etcd bằng etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">🛟</span>
  <span class="lc-body"><span class="lc-title">etcd — Disaster recovery</span><span class="lc-sub">Tài liệu gốc của etcd về khôi phục từ snapshot.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">⬆️</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Thứ tự nâng cấp và lý do kubeadm không nhảy minor.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Giới hạn lệch phiên bản giữa các thành phần.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📕</span>
  <span class="lc-body"><span class="lc-title">k8s.af — Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật; tìm mục "You Broke Reddit: The Pi-Day Outage".</span></span>
</a>
<a class="link-card" href="https://www.datadoghq.com/blog/2023-03-08-multiregion-infrastructure-connectivity-issue/" target="_blank" rel="noopener">
  <span class="lc-ico">🔧</span>
  <span class="lc-body"><span class="lc-title">Datadog — 2023-03-08 multiregion infrastructure connectivity issue</span><span class="lc-sub">Bài hậu kiểm của chính Datadog: bản cập nhật systemd làm mất route do Cilium quản lý.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/validating-admission-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🛡️</span>
  <span class="lc-body"><span class="lc-title">Validating Admission Policy</span><span class="lc-sub">Chính sách CEL chạy trong apiserver, không cần webhook ngoài.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Linux Foundation — Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang thi chính thức: hình thức, thời lượng, mảng kiến thức.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.1 — Lab setup: three VMs for kubeadm, kind for quick drills, and a safe cloud budget|||0.1 — Dựng lab: ba máy ảo cho kubeadm, kind cho bài tập nhanh, và giới hạn ngân sách cloud",
      slug: "cka-0-1-lab",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng lab hai tầng cho khoá quản trị cụm: ba máy ảo (Multipass/Vagrant/UTM) cho kubeadm, kind cho bài nhanh, bộ kiểm kế hoạch mạng/RAM chạy thật, môi trường giống phòng thi và trần chi tiêu cloud.",
      content: `
<div class="ml-en">
<span class="eyebrow">Section 0 · Lesson 0.1 · Lab setup</span>
<h2>Two lab tiers: three VMs to build clusters by hand, kind for quick drills, and a cap on cloud spending</h2>
<p class="lead">This course teaches you to administer the cluster itself: build it with kubeadm, upgrade it, back up etcd, renew certificates. That work needs a real Linux machine with systemd and root access that you are allowed to break. This lesson builds that practice ground: three virtual machines (VMs — computers that run inside your computer), a kind cluster for lighter drills, and rules so a cloud bill never surprises you. When you finish, you have three machines ready for Chapter 2 and you know which machine each lesson of the course should run on.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-0-1-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-0-1-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">Kubernetes 0.1 — A local cluster with kind</a>: installing kind, kubectl and k9s, creating a 1 control-plane + 2 worker cluster, opening ports with <code>extraPortMappings</code>, loading self-built images with <code>kind load docker-image</code>, and the habit of locking the context so you never type into a real cluster by mistake. This lesson does not teach those steps again. We reuse kind as the "quick drill" tier and add the tier the Kubernetes course did not need: full virtual machines on which you run kubeadm yourself.</p></div>

<h3>1. Why two lab tiers, not one</h3>
<p>When you only <em>use</em> a cluster, kind is enough: the cluster lives in Docker containers and is created and deleted in minutes. When you <em>administer</em> a cluster, you must touch what kind hides. Examples: <code>kubeadm init</code> on a blank machine, <code>systemctl status kubelet</code>, the files in <code>/etc/kubernetes/manifests</code>, turning off swap (disk space used as spare RAM), loading kernel modules (the kernel is the core of the operating system) for networking, or "power off suddenly and see how the cluster heals". Every kind node is a container that shares the Linux kernel with the Docker host, so lessons about the kernel or swap cannot be practised for real there.</p>
<p>An everyday picture: kind is a <strong>plastic scale model of the building</strong> on your desk — quick to assemble, you see every room, you smash it and rebuild without regret. The three VMs are a <strong>real show apartment</strong> — it takes more space, but it has real plumbing, a real fuse box and a real electricity meter to learn the trade on. A professional needs both.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tier 3 · Cloud with a spending cap (optional)</span><span class="lz-v">When your machine lacks RAM, or you want a real network. Always with a budget and a deletion schedule.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 2 · Three VMs (cp1, w1, w2)</span><span class="lz-v">For Chapters 2–6 and 10 (Chapters 1 and 9 optional): kubeadm, upgrades, etcd, certificates, NotReady nodes. Has systemd, root access, its own kernel.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 1 · kind cluster, 1 control-plane + 2 workers</span><span class="lz-v">For lessons that only need the API and the scheduler: taints, affinity, quotas, NetworkPolicy, Helm. Delete and rebuild in minutes.</span></div>
  <div class="lz-layer"><span class="lz-k">Tier 0 · Your own machine</span><span class="lz-v">A terminal, kubectl, and a browser on the official documentation — exactly the exam toolkit.</span></div>
</div>
<p>The three VMs are the "home" of the LabFlow cluster that runs through the whole course. Project milestone 0 (the chapter 0 lab) checks that the three machines boot, can ping each other by name, and pass the checks below.</p>

<h3>2. Pick the VM tool for your machine</h3>
<p>Three tools are common. Pick one — do not try all three. The table is a guide; chip and operating-system support changes between versions, so read the tool's official page before installing.</p>
<table><thead><tr><th>Tool</th><th>Fits</th><th>How you use it</th><th>Note</th></tr></thead><tbody>
<tr><td>Multipass (by Canonical)</td><td>macOS (Intel and Apple Silicon), Windows, Linux</td><td>One command, <code>multipass launch</code>, creates an Ubuntu machine; no clicking</td><td>The default for this course because the same commands work on all three operating systems</td></tr>
<tr><td>Vagrant (HashiCorp) + VirtualBox</td><td>Windows, Linux, Intel Mac</td><td>One <code>Vagrantfile</code> describes all three machines; <code>vagrant up</code> builds them</td><td>Apple Silicon Mac: VirtualBox and ready-made boxes are limited — check before choosing</td></tr>
<tr><td>UTM</td><td>macOS only (a good fit for Apple Silicon)</td><td>A graphical app: create a machine, attach an Ubuntu Server installer image, install by hand</td><td>The slowest to do, but you see the whole install; clone the machine after install to get three</td></tr>
</tbody></table>
<p>Why is Multipass the default? "Three identical machines, one command" means you spend your time on Kubernetes instead of on the hypervisor (the program that runs VMs). If you already know Vagrant, use it; the Vagrant steps in section 4 give an equivalent result.</p>
<p>Install Multipass (type 2 — you type it on your machine; on Windows download the installer from the official site):</p>
<pre><code class="language-bash">brew install --cask multipass
sudo snap install multipass
multipass version</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no VMs) — on your machine you should see:</strong> <code>multipass version</code> prints the version of the command-line program and of the background service (daemon). <strong>Done when:</strong> the command runs without "command not found". The first line is for macOS only, the second for Linux; Windows uses the installer.</p></div>

<h3>3. Minimum configuration per node — and why</h3>
<p>The Kubernetes kubeadm installation page sets minimums for each machine: <strong>2 GiB of RAM or more</strong>, <strong>2 CPUs or more for control-plane machines</strong>, full connectivity between machines, a unique hostname, a unique MAC address and <code>product_uuid</code>, and swap turned off (the kubelet by default refuses to run if it sees swap — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> handles it). Re-read that page before building, because requirements can change between versions.</p>
<p>From that, this course proposes the setup below. It is the course's choice, not a Kubernetes rule; adjust it if your machine is weaker or stronger.</p>
<table><thead><tr><th>Machine</th><th>Role</th><th>CPU</th><th>RAM</th><th>Disk</th><th>Why</th></tr></thead><tbody>
<tr><td>cp1</td><td>control plane</td><td>2</td><td>4 GiB</td><td>20 GiB</td><td>Runs apiserver, etcd, scheduler, controller-manager; spare RAM so etcd and add-ons do not choke</td></tr>
<tr><td>w1</td><td>worker</td><td>2</td><td>2 GiB</td><td>20 GiB</td><td>Exactly the minimum; enough for a few LabFlow pods</td></tr>
<tr><td>w2</td><td>worker</td><td>2</td><td>2 GiB</td><td>20 GiB</td><td>A second machine to practise drain: pods have somewhere to move to</td></tr>
</tbody></table>
<p>That adds up to 6 CPUs and 8 GiB of RAM. A machine with 16 GiB of RAM is comfortable; with 8 GiB it is tight. Instead of guessing by eye, the course has a small checker: it reads the file <code>vms.yaml</code> that describes your plan and reports errors. This is a <strong>simulation</strong>: it keeps the rules above (RAM, CPU, hostname, IP, network ranges) and <strong>skips</strong> everything that needs a real VM, such as MAC, ports or swap.</p>
<pre><code class="language-bash">node chay/cka-0-1-lab/02-kiem-ke-hoach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang cài kubeadm, bỏ qua kiểm tra máy ảo thật
=== vms.yaml
tổng cần: 6 CPU · 8 GiB RAM · 60 GiB đĩa (tối đa) ; máy thật: 8 CPU · 16 GiB RAM, chừa 4 GiB cho máy chủ
✓ kế hoạch hợp lệ theo các quy tắc trên
=== vms-loi.yaml
tổng cần: 5 CPU · 6 GiB RAM · 60 GiB đĩa (tối đa) ; máy thật: 4 CPU · 8 GiB RAM, chừa 4 GiB cho máy chủ
✗ RAM: các máy ảo cần 6 GiB nhưng chỉ còn 4 GiB sau khi chừa cho máy chủ
✗ cp1: control plane có 1 CPU &lt; 2
✗ hostname trùng: w1
✗ địa chỉ IP trùng: 192.168.64.10
✗ podCIDR 192.168.0.0/16 đè lên mạng máy ảo 192.168.64.0/24</div>
<p>Reading the output: <code>vms.yaml</code> (a good plan) passes every check; <code>vms-loi.yaml</code> is wrong on purpose and gets five errors at once. You will use the same checker on your own plan: edit <code>vms.yaml</code> to match your machine (its real CPU and RAM) and run it again until no ✗ remains. Note that "reserve 4 GiB for the host" is the course's <em>assumption</em>, because your operating system and browser need RAM too.</p>

<h3>4. Build the three VMs</h3>
<h4>Option A — Multipass (default)</h4>
<p><code>multipass find</code> lists the available images; <code>24.04</code> is an alias for Ubuntu 24.04 LTS in that list — if your machine does not find it, use another name that <code>find</code> prints. The three <code>launch</code> commands create three machines with exactly the configuration in the section 3 table.</p>
<pre><code class="language-bash">multipass find
multipass launch 24.04 --name cp1 --cpus 2 --memory 4G --disk 20G
multipass launch 24.04 --name w1 --cpus 2 --memory 2G --disk 20G
multipass launch 24.04 --name w2 --cpus 2 --memory 2G --disk 20G
multipass list
multipass shell cp1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no VMs) — on your machine you should see:</strong> <code>multipass list</code> prints three lines <code>cp1</code>, <code>w1</code>, <code>w2</code>, the State column is <code>Running</code>, and each machine has an IPv4 address (the exact address depends on your machine). <code>multipass shell cp1</code> opens a prompt inside cp1. <strong>Done when:</strong> all three machines are Running and you can get into cp1.</p></div>
<p>Check each machine the way the kubeadm page asks — distinct names, enough CPU/RAM, able to ping each other by name. The commands below run from the host through <code>multipass exec</code>; if <code>ping w2</code> cannot resolve the name, you will add lines to each machine's <code>/etc/hosts</code> in Chapter 2, when you build the cluster.</p>
<pre><code class="language-bash">multipass exec cp1 -- hostname
multipass exec cp1 -- nproc
multipass exec cp1 -- free -h
multipass exec cp1 -- sudo cat /sys/class/dmi/id/product_uuid
multipass exec w1 -- ping -c 2 w2</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no VMs) — on your machine you should see:</strong> the hostname prints <code>cp1</code>; <code>nproc</code> prints <code>2</code>; <code>free -h</code> shows a Mem line around 4 GiB (the kernel keeps some, so the number is a bit under 4); <code>product_uuid</code> is a different UUID on each machine (if your arm64 VM has no such file, compare MAC addresses with <code>ip link</code>); <code>ping</code> receives 2 replies or reports that the name is not found. <strong>Done when:</strong> the first four values are right; pinging by name may not work yet — you will deal with it when you build the cluster in Chapter 2. If you want it to work now, add three lines to <code>/etc/hosts</code> on each machine, in the form <code>&lt;IP&gt; cp1</code>, <code>&lt;IP&gt; w1</code>, <code>&lt;IP&gt; w2</code>, using the IPs you read from your own tool.</p></div>
<p>Stop, start and delete when a study session ends — this habit saves your machine's RAM:</p>
<pre><code class="language-bash">multipass stop cp1 w1 w2
multipass start cp1 w1 w2
multipass delete cp1 w1 w2
multipass purge</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no VMs) — on your machine you should see:</strong> after <code>stop</code>, <code>multipass list</code> shows State <code>Stopped</code>; after <code>start</code> it is <code>Running</code> again; after <code>delete</code> + <code>purge</code> the three machines disappear from the list. <strong>Done when:</strong> you can switch the three machines on and off with one command. Only <code>delete</code> when you want to throw them away: data inside the machines goes with them.</p></div>
<p><strong>Take a "clean" snapshot to return to.</strong> Later lessons (upgrades, etcd restore, certificate rotation) can break the cluster; instead of rebuilding from scratch, take a snapshot as soon as the three machines are prepared. Tip: stop the machines first, then snapshot, and use a memorable name such as <code>sach</code> ("clean"). When something breaks, <code>restore</code> that snapshot:</p>
<pre><code class="language-bash">multipass stop cp1 w1 w2
multipass snapshot cp1 --name sach
multipass snapshot w1 --name sach
multipass snapshot w2 --name sach
multipass restore cp1.sach
vagrant snapshot save sach
vagrant snapshot restore sach</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no VMs) — and this feature depends on version and driver:</strong> recent Multipass releases have <code>snapshot</code>/<code>restore</code>, but whether it is supported and its exact syntax change with the version and driver; Vagrant has <code>vagrant snapshot save/restore</code> but needs a provider that supports it. Run <code>multipass snapshot --help</code> or <code>vagrant snapshot --help</code> and read the official page of the tool you use. Without snapshots, the fallback is <code>delete</code> + <code>purge</code> and then the three <code>launch</code> commands again. <strong>Done when:</strong> you break one machine (for example delete a file under <code>/etc</code>), run <code>restore</code>, and the machine is back as it was.</p></div>
<h4>Option B — Vagrant</h4>
<p>All three machines live in one text file, so sharing it and putting it in Git is easy (the <code>Vagrantfile</code> is Ruby — you only edit the numbers). The box name <code>bento/ubuntu-24.04</code> is an example: look for a box name that still exists in the Vagrant catalogue, and check that the box supports your machine's chip.</p>
<pre><code class="language-text"># Ba máy ảo cho cụm LabFlow (VirtualBox). Kiểm tên box và hỗ trợ chip của máy bạn trước khi chạy.
Vagrant.configure("2") do |config|
  config.vm.box = "bento/ubuntu-24.04"
  nodes = { "cp1" =&gt; ["192.168.56.10", 4096], "w1" =&gt; ["192.168.56.11", 2048], "w2" =&gt; ["192.168.56.12", 2048] }
  nodes.each do |name, (ip, mem)|
    config.vm.define name do |n|
      n.vm.hostname = name
      n.vm.network "private_network", ip: ip
      n.vm.provider "virtualbox" do |vb|
        vb.cpus = 2
        vb.memory = mem
      end
    end
  end
end</code></pre>
<p><strong>Note on the IP range:</strong> the Vagrantfile above uses <code>192.168.56.x</code> (the range VirtualBox commonly uses), while <code>vms.yaml</code> and the checker in section 3 use <code>192.168.64.0/24</code>. If you choose Vagrant, edit <code>vmSubnet</code> to <code>192.168.56.0/24</code> and the three <code>ip</code> lines to <code>192.168.56.10/11/12</code> so they match your machine (or the real range <code>ip a</code> shows) before running the checker — otherwise the checker compares against addresses that do not exist on your machine.</p>
<div class="callout warn"><p><strong>Vagrant with VirtualBox: two network cards per VM.</strong> The first card is VirtualBox NAT and has the <em>same</em> address <code>10.0.2.15</code> on all three machines; the real shared network is the second card (<code>192.168.56.x</code>). Left to guess, kubeadm, the kubelet and the CNI pick <code>10.0.2.15</code>: join fails or pods on different nodes cannot reach each other. In Chapter 2: run <code>kubeadm init</code> with <code>--apiserver-advertise-address=192.168.56.10</code>; before init/join, put <code>KUBELET_EXTRA_ARGS=--node-ip=192.168.56.1x</code> (each machine's own IP) in <code>/etc/default/kubelet</code>; and tell Calico to use the node IP with <code>nodeAddressAutodetectionV4: {kubernetes: NodeInternalIP}</code> under <code>calicoNetwork</code>. Check: the INTERNAL-IP column of <code>kubectl get nodes -o wide</code> shows three different <code>192.168.56.x</code> addresses.</p></div>
<pre><code class="language-bash">vagrant up
vagrant status
vagrant ssh cp1
vagrant halt
vagrant destroy -f</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster and no VMs) — on your machine you should see:</strong> <code>vagrant status</code> lists <code>cp1</code>, <code>w1</code>, <code>w2</code> as running; <code>vagrant ssh cp1</code> puts you inside cp1. <strong>Done when:</strong> all three machines are running and the private addresses <code>192.168.56.10–12</code> can ping each other.</p></div>
<h4>Option C — UTM (macOS)</h4>
<p>Download UTM from its official site, create a VM from an Ubuntu Server installer image with the same chip architecture as your machine (arm64 on Apple Silicon), give it 2 CPUs and the RAM from the table, and after installing, clone it twice and change the hostname of both clones. A clone still carries the old machine's identifiers, so changing the hostname is mandatory — and you should recheck <code>product_uuid</code> or the MAC address as in the Multipass part. If a clone gets the same IP as the original, run <code>sudo truncate -s 0 /etc/machine-id &amp;&amp; sudo reboot</code> on it (the machine-id was copied too).</p>

<h3>5. The network between the three machines — where beginners trip most</h3>
<p>The three machines must talk to each other, and later you will also assign two virtual address ranges to the cluster: the <strong>Pod</strong> range (one IP per pod) and the <strong>Service</strong> range (one virtual IP per service). The vital rule: these three ranges must not overlap. Everyday picture: three ranges are three different neighbourhoods; if two neighbourhoods both number their houses 1–254, the postman has no idea where to deliver.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">VM network (for example 192.168.64.0/24)</div><div class="lz-nsub">IPs of cp1, w1, w2 handed out by the tool; read them with multipass list or ip a. The exact numbers depend on your machine.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Pod range (for example 10.244.0.0/16)</div><div class="lz-nsub">You declare it when you run kubeadm init (--pod-network-cidr) and the CNI network plugin must use exactly that range — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Service range (kubeadm default 10.96.0.0/12)</div><div class="lz-nsub">Virtual addresses for Services; not attached to any network card.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check before init</div><div class="lz-nsub">Run the checker from section 3: it reports when the Pod or Service range overlaps the VM network.</div></div></div>
</div>
<p>The checker in section 3 caught exactly this error: in <code>vms-loi.yaml</code> the Pod range is <code>192.168.0.0/16</code>, which contains the VMs' <code>192.168.64.0/24</code>. Many sample guides use <code>192.168.0.0/16</code> as a default (check the documentation of the network plugin you choose), so if your lab sits in 192.168.x.x, copying it verbatim creates an unpredictable bug: pods cannot reach other machines. The fix is to choose a Pod range clearly outside the VM network from the start, such as <code>10.244.0.0/16</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — copying the Pod range from a guide without comparing it with the VM network.</strong> The cluster still comes up, nodes are still Ready, but traffic to some addresses takes the wrong route. Before <code>kubeadm init</code>, write the three ranges on paper or in <code>vms.yaml</code> and run the checker. One more thing to know: changing the IP of the control-plane machine after <code>init</code> is painful, because the apiserver certificate is issued for the address used at build time — so avoid a setup where the IP changes at every boot; if <code>multipass list</code> shows a changed IP, write it down and handle it from scratch (you will meet this situation again in Chapter 2, when you build the cluster).</p></div>
<p>In the cloud (tier 3) there is one more security rule: the kubeadm page lists the ports that must be open between machines — 6443 (apiserver), 2379–2380 (etcd), 10250 (kubelet) and a few others. Those ports are open only <em>between your own machines</em>, never to the whole Internet; if 6443 must be open for kubectl, open it only to your own IP address.</p>

<h3>6. kind for quick drills — and which lesson uses which machine</h3>
<p>The kind cluster for this course is like the one you built in the Kubernetes course: 1 control-plane + 2 workers, with the same ports open. The configuration file is pinned in the lesson folder (installing kind was covered in the lesson recalled above and is not repeated):</p>
<pre><code class="language-yaml">kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        protocol: TCP
  - role: worker
  - role: worker</code></pre>
<pre><code class="language-bash">kind create cluster --config kind-labflow.yaml
kind get clusters
kubectl config use-context kind-labflow
kubectl get nodes
docker exec labflow-control-plane ls /etc/kubernetes/manifests
kind delete cluster --name labflow</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kind get clusters</code> prints <code>labflow</code>; <code>kubectl get nodes</code> lists three nodes (one control-plane, two workers) whose STATUS turns <code>Ready</code> after a few dozen seconds; <code>docker exec … ls /etc/kubernetes/manifests</code> prints the four control-plane manifest files (apiserver, controller-manager, scheduler, etcd). This is where kind helps in Chapter 1: you can open real static-pod manifests. <strong>Done when:</strong> you see three Ready nodes and four manifest files.</p></div>
<p>But do not confuse the two: kind <strong>runs kubeadm inside containers</strong>, so it looks like a kubeadm cluster, yet you do not install the kubelet yourself, you cannot tune the kernel or swap, and it is built to be used and thrown away — not to be upgraded in place. So the course splits the work this way (following each chapter's project milestone):</p>
<table><thead><tr><th>Chapter</th><th>Main work</th><th>Do it on</th><th>Reason</th></tr></thead><tbody>
<tr><td>1 · Control plane from the inside</td><td>Read manifests, logs, flags of components</td><td>kind or the three VMs</td><td>Manifest files open on both; kubelet logs through journalctl exist only on a VM</td></tr>
<tr><td>2 · Building a kubeadm cluster</td><td>init, join, CNI, config files</td><td>Three VMs</td><td>It is literally installing kubeadm on blank machines</td></tr>
<tr><td>3 · Upgrades</td><td>upgrade, drain, uncordon</td><td>Three VMs</td><td>Needs a real kubelet and real packages</td></tr>
<tr><td>4 · etcd</td><td>snapshot, restore, drills</td><td>Three VMs</td><td>Needs stopping/starting static pods and disk access</td></tr>
<tr><td>5 · PKI, access, audit</td><td>Certificates, CSR, audit, Secret encryption</td><td>Three VMs</td><td>Edits the apiserver manifest and touches /etc/kubernetes/pki</td></tr>
<tr><td>6 · Cluster networking</td><td>CNI, CoreDNS, Services</td><td>Three VMs (partly kind)</td><td>Networking between nodes is real networking</td></tr>
<tr><td>7–8 · Scheduling, quotas</td><td>taint, affinity, quota, LimitRange</td><td>kind</td><td>Needs only the API and the scheduler</td></tr>
<tr><td>9 · Storage</td><td>StorageClass, dynamic PVC</td><td>kind or three VMs</td><td>Depends on the provisioner; the lesson will say which</td></tr>
<tr><td>10 · Troubleshooting</td><td>Break the cluster, then rescue it</td><td>Three VMs</td><td>Needs root and a real disk</td></tr>
<tr><td>11 · Extending</td><td>Helm/Kustomize, admission</td><td>kind</td><td>Needs only the API</td></tr>
</tbody></table>
<p>A simple rule: <em>if you must touch the machine</em> (systemd, files in /etc, the kernel, the disk) ⇒ a VM; <em>if you only need to call the API</em> ⇒ kind.</p>

<h3>7. An exam-like environment: only a terminal and the official documentation</h3>
<p>The CKA exam is a hands-on, command-line exam: you solve several tasks on a real cluster in two hours, based on the Kubernetes version announced by the Linux Foundation (per the certification page, read on 8 Dec 2026). In the exam you get a terminal and may open some official documentation pages; the exact list of allowed pages and the exam rules are in the Linux Foundation's candidate handbook — read it carefully before the exam date and do not trust memory or third-party posts. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> covers exam tips in depth.</p>
<p>Consequence for your lab: practise that habit <em>from now on</em>. Turn off helpers that suggest commands; keep <code>kubernetes.io/docs</code> open instead of asking another tool; let kubectl generate YAML skeletons and edit them rather than typing everything. A familiar setup:</p>
<pre><code class="language-bash">alias k=kubectl
export do="--dry-run=client -o yaml"
source &lt;(kubectl completion bash)
complete -o default -F __start_kubectl k
k create namespace labflow-dev $do</code></pre>
<p>The first two lines define the short name <code>k</code> for kubectl and a variable <code>do</code> that holds the flags to print YAML without creating anything; the middle two turn on command completion (type half a command and press Tab) for both <code>kubectl</code> and the alias <code>k</code>. The real exam environment may already be partly configured; check when you sit down.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your machine you should see:</strong> after typing the lines above in bash, <code>k create namespace labflow-dev $do</code> prints a YAML snippet with <code>kind: Namespace</code> and <code>name: labflow-dev</code> and <strong>creates nothing</strong> on a cluster (it works even without a cluster because it only builds the skeleton on the client side). <strong>Done when:</strong> you see YAML without connecting to a cluster. (In zsh on macOS use <code>source &lt;(kubectl completion zsh)</code> instead of the two completion lines, and write <code>&#36;{=do}</code> instead of <code>$do</code>: zsh does not split a variable into words, so <code>$do</code> becomes one invalid flag and the command fails.)</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Read the task</span><span class="lz-d">Where to work (which cluster), object names, suggested time — read it all once</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Generate a skeleton</span><span class="lz-d">kubectl create … --dry-run=client -o yaml; open a docs page to copy the hard part if needed</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Edit and apply</span><span class="lz-d">Change a few fields, kubectl apply -f</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Verify</span><span class="lz-d">get/describe to be sure the result matches the task — unverified means unfinished</span></div>
</div>
<p><em>Reading note:</em> the program that produced the output below prints a few of its own status lines in Vietnamese (the line starting <code>đọc lại bằng js-yaml</code> means "read back with js-yaml", and <code>--- đọc kind-labflow.yaml</code> means "--- reading kind-labflow.yaml"; <code>cổng</code> means "ports"). The output is kept verbatim, as the course requires, so it is identical in the Vietnamese block.</p>
<p>Run for real on the authoring machine: the skeleton-generating commands of step 2 need no cluster, so the output below is REAL output of the <code>kubectl</code> client v1.34.1 (measured on the authoring machine, macOS arm64 — your version may differ; the <code>spec: {}</code> and <code>status: {}</code> fields are added by kubectl):</p>
<div class="out">$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}
$ kubectl create quota labflow-quota --hard=pods=10,requests.cpu=2 --namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: labflow-quota
  namespace: labflow-dev
spec:
  hard:
    pods: "10"
    requests.cpu: "2"
status: {}</div>
<div class="out">đọc lại bằng js-yaml: ResourceQuota/labflow-quota hard={"pods":"10","requests.cpu":"2"}
--- đọc kind-labflow.yaml
Cluster/labflow apiVersion=kind.x-k8s.io/v1alpha4
node 1: role=control-plane cổng=8080-&gt;80,8443-&gt;443
node 2: role=worker cổng=—
node 3: role=worker cổng=—</div>
<p>In the last part the lesson reads <code>kind-labflow.yaml</code> back with the js-yaml library to make sure the YAML has no indentation error: cluster name <code>labflow</code>, one control-plane that opens two ports, two workers. This is a real run of a file-reading program, not a real kind cluster.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — a lab that is "too convenient" compared with the exam.</strong> If you only work with k9s, graphical tools and editor autocomplete, you will be slow in the exam. Spend a few sessions each week using only a bare terminal, vim or nano, and the official documentation. Do not let the first time you type <code>kubectl</code> without an alias be exam day.</p></div>

<h3>8. A safe cloud budget: the spending cap first, the cluster second</h3>
<p>Cloud (AWS, Google Cloud, Azure…) fits when your machine is too weak or you want a real network. But cloud bills by the hour a machine runs, even while you sleep. Three layers of defence, in the order you set them up:</p>
<ol>
<li><strong>Set a budget and alerts before creating the first machine.</strong> Each provider has its own tool (for example AWS Budgets, budgets in Google Cloud Billing, Azure Cost Management). Alerts mainly <em>notify</em> you by email and do not stop services on their own unless you configure more — so alerts are only layer one.</li>
<li><strong>Use a separate account or project for the lab</strong>, shared with nothing that holds real money or real data; tag every machine with "lab" and an expiry date.</li>
<li><strong>Have a deletion schedule</strong>: at the end of a session stop or delete the machines; at the end of the week check the list for leftover resources (machines, disks, public IP addresses, load balancers).</li>
</ol>
<p>To see why layer three matters, here is a back-of-the-envelope estimate (a rough calculation with stated assumptions). Assumptions chosen by us: <strong>0.05 USD per hour per small machine, three machines, disks and bandwidth ignored</strong>. The number 0.05 is NOT any provider's price: replace it with a price read from a real pricing page and recompute (run <code>GIA_MOT_GIO=… node chay/cka-0-1-lab/03-ngan-sach.mjs</code>).</p>
<div class="out">giả định: 0.05 USD/giờ/máy × 3 máy
bật khi học: 3 giờ/ngày × 12 ngày                  36 giờ/máy →    5.40 USD
quên tắt cuối tuần: 3 giờ × 12 ngày + 48 giờ       84 giờ/máy →   12.60 USD
để chạy cả tháng: 24 giờ × 30 ngày                720 giờ/máy →  108.00 USD
tỉ lệ "để chạy cả tháng" so với "bật khi học": 20.0 lần</div>
<p>The takeaway is not the absolute number but the <strong>ratio</strong>: leaving the machines on for a month costs twenty times more than switching them on only to study (under these assumptions), and "forgetting them over one weekend" already more than doubles the bill. That is why cloud is only tier 3.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — forgetting resources that are "not machines".</strong> Deleting the machine but leaving a disk, a public IP address or a load balancer still costs money. When you clean up, check every resource type on the cost-management page, not only the list of machines.</p></div>

<h3>9. Run it for real: "desired" versus "actual" inside the lab</h3>
<p>Everything in Kubernetes — and in this lab — follows one idea: you declare the <em>desired state</em>, the system compares it with the <em>actual state</em> and fixes the difference (the reconcile loop). The file <code>kind-labflow.yaml</code> declares three nodes; the simulation below assumes only two are running and points out the missing one. It <strong>keeps</strong> kind's naming rule for node containers (<code>&lt;cluster-name&gt;-control-plane</code>, <code>-worker</code>, <code>-worker2</code>) and <strong>skips</strong> real Docker; the "actual" list is fake.</p>
<div class="out">MÔ PHỎNG (không phải kind thật) — so khai báo với danh sách "đang chạy" giả định
mong muốn : labflow-control-plane, labflow-worker, labflow-worker2
thực tế   : labflow-control-plane, labflow-worker
thiếu     : labflow-worker2 → vòng đối soát sẽ tạo lại</div>
<p>Reading those three comparison lines is already how you read errors across the whole course: when what exists differs from what was declared, look for the cause in the loop that fixes it.</p>

<h3>10. For cuongthai.com: one VPS, no cluster — where does the lab live?</h3>
<p>cuongthai.com runs Docker Compose on <strong>one 6 GB VPS</strong>. The three VMs in this lesson need 8 GiB of RAM for themselves alone — more than the whole VPS — and that VPS is also serving the real website. So the lab does <strong>not</strong> go on the VPS: that VPS has had its build process killed by the operating system for lack of RAM (exit 137) and has had a build cache swell to 7.6 GB on the same disk as PostgreSQL. "Break it for fun" experiments on a real machine are a recipe for an incident.</p>
<p>The lesson of separating environments has also happened: on 10 Oct 2026, running tests on a personal machine with the real R2 key left test junk in the production bucket (98 files cleaned up by hand), and the fix was a "sandbox" mode whenever it is not production. Your lab follows the same principle: <strong>a lab machine holds no keys, passwords or kubeconfig of any real system</strong>. When would cuongthai.com itself need a cluster? When one VPS no longer copes — you need several replicas, self-healing and upgrades without downtime across several machines — and someone is on call and responsible for the cluster; before that, Docker Compose plus scripts is a reasonable choice. Learning cluster administration is learning to understand what you will either hire a provider to do or do yourself, not learning something you are forced to use.</p>

<h3>11. A CKA-style task (practice, not a leaked exam)</h3>
<p><strong>Task (suggested 5 minutes, on your kind cluster):</strong> create the namespace <code>labflow-dev</code> and, in it, a ResourceQuota named <code>labflow-quota</code> that limits it to at most 10 pods and a total <code>requests.cpu</code> of 2. Save the manifests in a file <code>q1.yaml</code>, apply it, then prove the quota is in effect.</p>
<p><strong>Solution:</strong> generate the two manifests with imperative commands (direct commands instead of hand-written YAML), append them to one file, apply, verify.</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev --dry-run=client -o yaml &gt; q1.yaml
echo '---' &gt;&gt; q1.yaml
kubectl create quota labflow-quota --hard=pods=10,requests.cpu=2 --namespace labflow-dev --dry-run=client -o yaml &gt;&gt; q1.yaml
kubectl apply -f q1.yaml
kubectl describe quota labflow-quota --namespace labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your kind cluster you should see:</strong> <code>kubectl apply</code> reports <code>namespace/labflow-dev created</code> and <code>resourcequota/labflow-quota created</code> (two lines, in file order); <code>kubectl describe quota</code> prints a Resource / Used / Hard table where the <code>pods</code> and <code>requests.cpu</code> rows have Hard of 10 and 2, and Used of 0. The content of the two manifests is the real output you saw above. <strong>Done when:</strong> the Hard column shows exactly 10 and 2.</p></div>

<h3>12. How it is done at a company</h3>
<p>On a customer project that self-hosts Kubernetes (banks, telecoms… said qualitatively), environments are always tiered: lab/dev to try and break things, staging that mirrors production to review changes, and production protected by change requests. Test clusters are usually built from configuration in Git (a kubeadm config, a Vagrantfile or infrastructure code) so they can be rebuilt identically and cleaned up when done. A cloud sandbox has a budget and an owner tag, plus a scheduled job that cleans orphaned resources — like the weekly disk-cleanup job of cuongthai.com. cluster-admin rights belong to a few people; in the first week an intern usually gets a kubeconfig limited to one namespace on a dev cluster and does not touch production. With a managed cluster (EKS/GKE/AKS) the control plane is the provider's job, but budget, add-ons and node upgrades are still the team's — so the habit of keeping a spending cap stays with you.</p>

<h3>13. What the interviewer will ask</h3>
<ul>
<li><strong>Intern/fresher — "Where have you built a Kubernetes cluster yourself?"</strong> Model answer: "I built three Ubuntu VMs with Multipass, one control plane and two workers, and ran kubeadm; I use kind for quick drills that only need the API." Follow-up: "Why not just kind?" — because it hides systemd, the kernel, swap and the install process. Common mistake: saying "I ran minikube" without being able to name the components.</li>
<li><strong>Fresher → 1–2 years — "What happens if the Pod CIDR overlaps the nodes' network?"</strong> Model answer: "Routing becomes ambiguous: some addresses may take the wrong route and pods may not reach other machines; I choose a Pod range outside the node network before init and give the CNI the same range." Follow-up: "Can the Service range overlap the Pod range?" — no, also not. Common mistake: copying 192.168.0.0/16 from an example.</li>
<li><strong>1–2 years — "How does kind differ from a kubeadm cluster on VMs, and which lessons can you not do on kind?"</strong> Model answer: "kind runs each node as a container sharing the host kernel, so you cannot practise kernel/swap tuning, node-by-node upgrades through packages, or realistic machine-loss drills." Follow-up: "So what is kind for?" — checking manifests, practising scheduling, CI. Common mistake: calling kind "not real" without saying where it differs.</li>
<li><strong>3+ years — "Design a lab environment for a team of ten without the bill exploding."</strong> Model answer: "A separate sandbox account, a budget with alerts, limits on machine type and count, owner tags and expiry dates, built from code so it can be wiped, and a scheduled job that cleans orphaned resources." Follow-up: "Does a budget alert shut things down?" — by default it only notifies. Common mistake: saying only "switch machines off at the end of the day" with no mechanism to check.</li>
</ul>

<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Copy <code>vms.yaml</code>, edit the CPU/RAM to match your machine, and run the checker <code>02-kiem-ke-hoach.mjs</code> until no ✗ remains.</li>
<li>Install the VM tool you chose and build the three machines <code>cp1</code>, <code>w1</code>, <code>w2</code> as in section 4.</li>
<li>Run the check commands of section 4 on each machine; record in your lab notebook the IP, hostname, RAM, and whether <code>ping</code> by name works.</li>
<li>Create the kind cluster from <code>kind-labflow.yaml</code>, look at the four manifest files in the control plane, then delete the cluster.</li>
<li>Do the task of section 11 in 5 minutes without looking at the solution.</li>
</ol><p><strong>Done when:</strong> the checker says the plan is valid; <code>multipass list</code> (or <code>vagrant status</code>) shows three running machines; <code>kubectl describe quota</code> shows Hard of 10 and 2.</p></div>

<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Virtual machine, VM</span><span class="v">A computer that runs inside software, with its own kernel and operating system</span></div>
  <div class="kv"><span class="k">Multipass</span><span class="v">A Canonical tool that creates Ubuntu VMs quickly with one command</span></div>
  <div class="kv"><span class="k">Vagrant</span><span class="v">A tool that builds VMs from a description file (Vagrantfile)</span></div>
  <div class="kv"><span class="k">UTM</span><span class="v">A graphical app for creating VMs on macOS</span></div>
  <div class="kv"><span class="k">kind</span><span class="v">Runs each Kubernetes node as a Docker container</span></div>
  <div class="kv"><span class="k">CIDR (network address range)</span><span class="v">A way to write an IP range such as 10.244.0.0/16; ranges must not overlap</span></div>
  <div class="kv"><span class="k">Imperative command</span><span class="v">Typing kubectl create … instead of writing YAML yourself</span></div>
  <div class="kv"><span class="k">Budget alert</span><span class="v">A notification when cloud spending reaches a threshold</span></div>
</div>

<h3>📌 Summary</h3>
<ul>
<li>Two lab tiers: three VMs for work that touches the machine (kubeadm, upgrades, etcd, certificates), kind for work that only needs the API.</li>
<li>Proposed setup: cp1 2 CPU/4 GiB, two workers 2 CPU/2 GiB; kubeadm's minimum is 2 GiB of RAM per machine and 2 CPUs for the control plane (re-read the official page).</li>
<li>The three network ranges — VMs, Pods, Services — must not overlap; check before <code>kubeadm init</code>.</li>
<li>An exam-like lab: terminal, alias, <code>--dry-run=client -o yaml</code>, and the official documentation.</li>
<li>Cloud is only tier three: budget and alerts first, a separate account, a deletion schedule; forgotten machines cost many times more.</li>
<li>Lab machines never run on the real VPS and never hold the keys of a real system.</li>
</ul>

<h3>📚 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">The official page: machine requirements, init and join steps — recheck the minimums here before building.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">CKA certification page (Linux Foundation)</span><span class="lc-sub">Exam format, duration and current Kubernetes version — the trustworthy source for the exam environment.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (github.com/cncf)</span><span class="lc-sub">The official CKA curriculum: know the five domains and their weights so your lab practice targets the right things.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Documentation</span><span class="lc-sub">The documentation you will open in the exam — get used to searching it from the lab onwards.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Mục 0 · Bài 0.1 · Dựng lab</span>
<h2>Hai tầng lab: ba máy ảo để dựng cụm bằng tay, kind để tập nhanh, và một trần chi tiêu cloud</h2>
<p class="lead">Khoá này dạy bạn quản trị chính cái cụm: dựng bằng kubeadm, nâng cấp, sao lưu etcd, gia hạn chứng chỉ. Những việc đó cần một máy Linux thật có systemd và quyền root để bạn được phép làm hỏng. Bài này dựng cho bạn chỗ tập ấy: ba máy ảo (virtual machine, VM — máy tính ảo chạy trong máy bạn), thêm cụm kind cho bài nhẹ, cùng luật để hoá đơn cloud không bao giờ làm bạn giật mình. Học xong bạn có ba máy sẵn sàng cho Chương 2 — và biết mỗi bài của khoá nên làm trên máy nào.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-0-1-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-0-1-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-1-cum-cuc-bo">0.1 — Một cụm cục bộ bằng kind</a>: cài kind, kubectl và k9s, tạo cụm 1 control-plane + 2 worker, mở cổng bằng <code>extraPortMappings</code>, nạp ảnh tự build bằng <code>kind load docker-image</code>, và thói quen khoá ngữ cảnh (context) để không gõ nhầm vào cụm thật. Bài này không dạy lại các bước đó. Ta chỉ dùng lại kind như tầng "tập nhanh", rồi thêm tầng mới mà khoá kubernetes chưa cần: máy ảo đầy đủ để tự tay chạy kubeadm.</p></div>

<h3>1. Vì sao cần hai tầng lab, không phải một</h3>
<p>Khi chỉ <em>dùng</em> cụm, kind là đủ: cụm sống trong container Docker, tạo rồi xoá trong vài phút. Khi <em>quản trị</em> cụm, bạn phải chạm vào những thứ mà kind che đi. Ví dụ: <code>kubeadm init</code> chạy trên một máy trắng, <code>systemctl status kubelet</code>, tệp trong <code>/etc/kubernetes/manifests</code>, tắt swap (vùng đĩa dùng làm RAM phụ), nạp module nhân (kernel — lõi hệ điều hành) cho mạng, hay "tắt máy đột ngột rồi bật lại xem cụm tự lành thế nào". Mỗi node của kind là một container dùng chung nhân Linux với máy chủ Docker, nên các bài chỉnh nhân hay swap không tập được thật ở đó.</p>
<p>Liên tưởng đời thường: kind giống <strong>mô hình toà nhà bằng nhựa</strong> đặt trên bàn — dựng nhanh, nhìn được phòng ốc, đập đi làm lại không tiếc. Ba máy ảo giống <strong>căn hộ mẫu xây thật</strong> — tốn chỗ hơn, nhưng có ống nước, cầu dao và công tơ điện thật để bạn học thợ. Người làm nghề cần cả hai.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Tầng 3 · Cloud có trần chi tiêu (tuỳ chọn)</span><span class="lz-v">Khi máy bạn không đủ RAM, hoặc muốn tập trên mạng thật. Luôn kèm ngân sách và lịch xoá.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 2 · Ba máy ảo (cp1, w1, w2)</span><span class="lz-v">Dùng cho Chương 2–6 và 10 (Chương 1 và 9 tuỳ chọn): kubeadm, nâng cấp, etcd, chứng chỉ, node NotReady. Có systemd, quyền root, nhân riêng.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 1 · Cụm kind 1 control-plane + 2 worker</span><span class="lz-v">Dùng cho bài chỉ cần API và lập lịch: taint, affinity, quota, NetworkPolicy, Helm. Xoá và dựng lại trong vài phút.</span></div>
  <div class="lz-layer"><span class="lz-k">Tầng 0 · Máy của bạn</span><span class="lz-v">Terminal, kubectl và trình duyệt mở trang tài liệu chính thức — đúng bộ đồ nghề phòng thi.</span></div>
</div>
<p>Ba máy ảo là "nhà chính" của cụm LabFlow xuyên suốt khoá. Mốc dự án 0 (lab chương 0) chấm bạn ở chỗ: ba máy khởi động được, ping thấy nhau theo tên, và đạt các kiểm tra bên dưới.</p>

<h3>2. Chọn công cụ máy ảo theo máy của bạn</h3>
<p>Có ba công cụ phổ biến. Chọn một cái, đừng thử cả ba. Bảng dưới là hướng dẫn chọn; khả năng hỗ trợ từng chip và hệ điều hành thay đổi theo phiên bản, nên trước khi cài hãy đọc trang chính thức của công cụ.</p>
<table><thead><tr><th>Công cụ</th><th>Hợp với</th><th>Cách dùng</th><th>Lưu ý</th></tr></thead><tbody>
<tr><td>Multipass (do Canonical phát hành)</td><td>macOS (cả Intel và Apple Silicon), Windows, Linux</td><td>Một dòng lệnh <code>multipass launch</code> tạo một máy Ubuntu; không cần bấm chuột</td><td>Lựa chọn mặc định của khoá này vì cùng một bộ lệnh trên cả ba hệ điều hành</td></tr>
<tr><td>Vagrant (HashiCorp) + VirtualBox</td><td>Windows, Linux, Mac chip Intel</td><td>Một tệp <code>Vagrantfile</code> mô tả cả ba máy; <code>vagrant up</code> dựng cả ba</td><td>Mac chip Apple Silicon: hỗ trợ VirtualBox và các hộp (box) có sẵn còn hạn chế — kiểm trước khi chọn</td></tr>
<tr><td>UTM</td><td>Chỉ macOS (rất hợp Apple Silicon)</td><td>Giao diện đồ hoạ: tạo máy, gắn ảnh cài Ubuntu Server, cài bằng tay</td><td>Chậm tay nhất, nhưng giúp bạn thấy trọn quá trình cài máy; nhân bản (clone) máy sau khi cài xong để có ba máy</td></tr>
</tbody></table>
<p>Vì sao khoá chọn Multipass làm mặc định? Vì "ba máy giống nhau, cùng một lệnh" nghĩa là bạn dành thời gian cho Kubernetes thay vì cho trình ảo hoá (hypervisor — chương trình chạy máy ảo). Nếu bạn đã quen Vagrant thì cứ dùng; hướng dẫn Vagrant ở mục 4 cho kết quả tương đương.</p>
<p>Cài Multipass (loại 2 — bạn gõ trên máy bạn; Windows thì tải trình cài từ trang chính thức):</p>
<pre><code class="language-bash">brew install --cask multipass
sudo snap install multipass
multipass version</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có máy ảo) — trên máy bạn, cần thấy:</strong> lệnh <code>multipass version</code> in ra số phiên bản của chương trình dòng lệnh và của dịch vụ nền (daemon — tiến trình chạy ngầm). <strong>Đạt khi:</strong> lệnh chạy không báo "command not found". Dòng đầu chỉ dành cho macOS, dòng thứ hai cho Linux; Windows dùng trình cài.</p></div>

<h3>3. Cấu hình tối thiểu mỗi node — và vì sao</h3>
<p>Trang cài kubeadm của Kubernetes đặt yêu cầu tối thiểu cho mỗi máy: <strong>2 GiB RAM trở lên</strong>, <strong>2 CPU trở lên cho máy control plane</strong>, mọi máy nối được với nhau, hostname (tên máy) không trùng, địa chỉ MAC và <code>product_uuid</code> không trùng, và swap phải tắt (kubelet mặc định không chạy nếu thấy swap — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> xử lý). Hãy đọc lại trang đó trước khi dựng, vì yêu cầu có thể đổi theo phiên bản.</p>
<p>Từ đó khoá này đề nghị cấu hình sau. Đây là lựa chọn của khoá, không phải luật của Kubernetes; bạn chỉnh được nếu máy yếu hoặc mạnh hơn.</p>
<table><thead><tr><th>Máy</th><th>Vai trò</th><th>CPU</th><th>RAM</th><th>Đĩa</th><th>Vì sao</th></tr></thead><tbody>
<tr><td>cp1</td><td>control plane</td><td>2</td><td>4 GiB</td><td>20 GiB</td><td>Chạy apiserver, etcd, scheduler, controller-manager; RAM dư để etcd và add-on khỏi nghẹt</td></tr>
<tr><td>w1</td><td>worker</td><td>2</td><td>2 GiB</td><td>20 GiB</td><td>Đúng mức tối thiểu; đủ chạy vài pod của LabFlow</td></tr>
<tr><td>w2</td><td>worker</td><td>2</td><td>2 GiB</td><td>20 GiB</td><td>Máy thứ hai để tập drain: có chỗ cho pod chuyển sang</td></tr>
</tbody></table>
<p>Cộng lại là 6 CPU và 8 GiB RAM. Máy có 16 GiB RAM là mức thoải mái; máy 8 GiB RAM sẽ chật. Thay vì ước chừng bằng mắt, khoá có một bộ kiểm nhỏ: đọc tệp <code>vms.yaml</code> mô tả kế hoạch của bạn rồi báo lỗi. Đây là <strong>mô phỏng</strong>: nó giữ các quy tắc trên (RAM, CPU, hostname, IP, dải mạng) và <strong>bỏ qua</strong> mọi thứ cần máy ảo thật như MAC, cổng hay swap.</p>
<pre><code class="language-bash">node chay/cka-0-1-lab/02-kiem-ke-hoach.mjs</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo trang cài kubeadm, bỏ qua kiểm tra máy ảo thật
=== vms.yaml
tổng cần: 6 CPU · 8 GiB RAM · 60 GiB đĩa (tối đa) ; máy thật: 8 CPU · 16 GiB RAM, chừa 4 GiB cho máy chủ
✓ kế hoạch hợp lệ theo các quy tắc trên
=== vms-loi.yaml
tổng cần: 5 CPU · 6 GiB RAM · 60 GiB đĩa (tối đa) ; máy thật: 4 CPU · 8 GiB RAM, chừa 4 GiB cho máy chủ
✗ RAM: các máy ảo cần 6 GiB nhưng chỉ còn 4 GiB sau khi chừa cho máy chủ
✗ cp1: control plane có 1 CPU &lt; 2
✗ hostname trùng: w1
✗ địa chỉ IP trùng: 192.168.64.10
✗ podCIDR 192.168.0.0/16 đè lên mạng máy ảo 192.168.64.0/24</div>
<p>Đọc output: tệp <code>vms.yaml</code> (kế hoạch tốt) qua mọi phép thử; tệp <code>vms-loi.yaml</code> cố tình sai nên bị báo năm lỗi cùng lúc. Bạn sẽ dùng chính bộ kiểm này cho kế hoạch của mình: sửa <code>vms.yaml</code> theo máy bạn (số CPU, RAM thật của máy chủ) rồi chạy lại cho tới khi hết dấu ✗. Lưu ý dòng "chừa 4 GiB cho máy chủ" là <em>giả định</em> của khoá, vì hệ điều hành và trình duyệt của bạn cũng cần RAM.</p>

<h3>4. Dựng ba máy ảo</h3>
<h4>Cách A — Multipass (mặc định)</h4>
<p>Lệnh <code>multipass find</code> liệt kê các ảnh có sẵn; <code>24.04</code> là bí danh (alias) của Ubuntu 24.04 LTS trong danh sách đó — nếu máy bạn báo không thấy thì dùng tên khác mà <code>find</code> in ra. Ba lệnh <code>launch</code> tạo ba máy với đúng cấu hình ở bảng mục 3.</p>
<pre><code class="language-bash">multipass find
multipass launch 24.04 --name cp1 --cpus 2 --memory 4G --disk 20G
multipass launch 24.04 --name w1 --cpus 2 --memory 2G --disk 20G
multipass launch 24.04 --name w2 --cpus 2 --memory 2G --disk 20G
multipass list
multipass shell cp1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có máy ảo) — trên máy bạn, cần thấy:</strong> <code>multipass list</code> in ba dòng <code>cp1</code>, <code>w1</code>, <code>w2</code>, cột State là <code>Running</code>, mỗi máy có một địa chỉ IPv4 (địa chỉ cụ thể tuỳ máy bạn). <code>multipass shell cp1</code> mở dấu nhắc lệnh bên trong máy cp1. <strong>Đạt khi:</strong> cả ba máy Running và bạn vào được máy cp1.</p></div>
<p>Kiểm từng máy đúng như trang kubeadm yêu cầu — tên khác nhau, đủ CPU/RAM, ping được nhau theo tên. Lệnh dưới chạy từ máy chủ qua <code>multipass exec</code>; nếu <code>ping w2</code> không thấy tên, bạn sẽ thêm dòng vào <code>/etc/hosts</code> của mỗi máy ở Chương 2, khi dựng cụm.</p>
<pre><code class="language-bash">multipass exec cp1 -- hostname
multipass exec cp1 -- nproc
multipass exec cp1 -- free -h
multipass exec cp1 -- sudo cat /sys/class/dmi/id/product_uuid
multipass exec w1 -- ping -c 2 w2</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có máy ảo) — trên máy bạn, cần thấy:</strong> hostname in <code>cp1</code>; <code>nproc</code> in <code>2</code>; <code>free -h</code> cho thấy dòng Mem khoảng 4 GiB (kernel giữ lại một ít nên số hơi thấp hơn 4); <code>product_uuid</code> là một chuỗi UUID khác giữa các máy (nếu máy ảo arm64 của bạn không có tệp này thì so sánh địa chỉ MAC bằng <code>ip link</code>); <code>ping</code> nhận 2 gói trả lời hoặc báo không tìm thấy tên. <strong>Đạt khi:</strong> bốn thông số đầu đúng; còn ping theo tên có thể chưa được và sẽ gặp khi dựng cụm ở Chương 2. Muốn ping theo tên được ngay, thêm ba dòng vào <code>/etc/hosts</code> trên mỗi máy, dạng <code>&lt;IP&gt; cp1</code>, <code>&lt;IP&gt; w1</code>, <code>&lt;IP&gt; w2</code>, với IP bạn đọc từ công cụ của mình.</p></div>
<p>Dừng, bật, xoá khi hết giờ học — thói quen này tiết kiệm RAM máy bạn:</p>
<pre><code class="language-bash">multipass stop cp1 w1 w2
multipass start cp1 w1 w2
multipass delete cp1 w1 w2
multipass purge</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có máy ảo) — trên máy bạn, cần thấy:</strong> sau <code>stop</code>, <code>multipass list</code> báo State <code>Stopped</code>; sau <code>start</code> lại là <code>Running</code>; sau <code>delete</code> + <code>purge</code> ba máy biến mất khỏi danh sách. <strong>Đạt khi:</strong> bạn tự bật tắt được ba máy trong một lệnh. Chỉ <code>delete</code> khi muốn bỏ hẳn: dữ liệu trong máy mất theo.</p></div>
<p><strong>Chụp trạng thái "sạch" để quay lại.</strong> Các bài sau (nâng cấp, khôi phục etcd, xoay chứng chỉ) đều có thể làm hỏng cụm; thay vì dựng lại từ đầu, hãy chụp một ảnh (snapshot) ngay khi ba máy đã chuẩn bị xong. Mẹo: dừng máy trước rồi chụp, và đặt tên dễ nhớ như <code>sach</code> (sạch). Khi hỏng thì <code>restore</code> về đúng ảnh đó:</p>
<pre><code class="language-bash">multipass stop cp1 w1 w2
multipass snapshot cp1 --name sach
multipass snapshot w1 --name sach
multipass snapshot w2 --name sach
multipass restore cp1.sach
vagrant snapshot save sach
vagrant snapshot restore sach</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy ảo) — và tính năng này tuỳ phiên bản, tuỳ driver:</strong> Multipass có <code>snapshot</code>/<code>restore</code> ở các bản mới nhưng cú pháp và việc có hỗ trợ hay không thay đổi theo phiên bản và driver; Vagrant có <code>vagrant snapshot save/restore</code> nhưng cần provider hỗ trợ. Hãy chạy <code>multipass snapshot --help</code> hoặc <code>vagrant snapshot --help</code> và đọc trang chính thức của công cụ bạn dùng. Nếu không có snapshot, cách dự phòng là <code>delete</code> + <code>purge</code> rồi dựng lại bằng ba lệnh <code>launch</code>. <strong>Đạt khi:</strong> bạn phá một máy (ví dụ xoá một tệp trong <code>/etc</code>), chạy <code>restore</code> và máy trở lại như cũ.</p></div>
<h4>Cách B — Vagrant</h4>
<p>Cả ba máy nằm trong một tệp văn bản, nên chia sẻ và đặt vào Git rất tiện (tệp <code>Vagrantfile</code> là Ruby — bạn chỉ cần sửa các con số). Tên hộp <code>bento/ubuntu-24.04</code> là ví dụ: hãy tìm tên hộp còn tồn tại trên danh mục Vagrant, và kiểm hộp có hỗ trợ chip của máy bạn.</p>
<pre><code class="language-text"># Ba máy ảo cho cụm LabFlow (VirtualBox). Kiểm tên box và hỗ trợ chip của máy bạn trước khi chạy.
Vagrant.configure("2") do |config|
  config.vm.box = "bento/ubuntu-24.04"
  nodes = { "cp1" =&gt; ["192.168.56.10", 4096], "w1" =&gt; ["192.168.56.11", 2048], "w2" =&gt; ["192.168.56.12", 2048] }
  nodes.each do |name, (ip, mem)|
    config.vm.define name do |n|
      n.vm.hostname = name
      n.vm.network "private_network", ip: ip
      n.vm.provider "virtualbox" do |vb|
        vb.cpus = 2
        vb.memory = mem
      end
    end
  end
end</code></pre>
<p><strong>Lưu ý dải IP:</strong> Vagrantfile ở trên dùng dải <code>192.168.56.x</code> (dải thường gặp của VirtualBox), còn <code>vms.yaml</code> và bộ kiểm ở mục 3 dùng <code>192.168.64.0/24</code>. Nếu chọn Vagrant, hãy sửa <code>vmSubnet</code> thành <code>192.168.56.0/24</code> và ba dòng <code>ip</code> thành <code>192.168.56.10/11/12</code> cho khớp máy của bạn (hoặc dải thật mà <code>ip a</code> cho thấy), rồi mới chạy bộ kiểm — nếu không bộ kiểm đang so với một địa chỉ không có thật trên máy bạn.</p>
<div class="callout warn"><p><strong>Vagrant với VirtualBox: mỗi máy có hai card mạng.</strong> Card thứ nhất là NAT của VirtualBox, mang <em>cùng một</em> địa chỉ <code>10.0.2.15</code> trên cả ba máy; mạng chung thật là card thứ hai (<code>192.168.56.x</code>). Để tự dò thì kubeadm, kubelet và CNI chọn <code>10.0.2.15</code>: join hỏng, hoặc pod khác node không tới được nhau. Ở Chương 2: chạy <code>kubeadm init</code> với <code>--apiserver-advertise-address=192.168.56.10</code>; trước init/join, ghi <code>KUBELET_EXTRA_ARGS=--node-ip=192.168.56.1x</code> (IP của chính máy đó) vào <code>/etc/default/kubelet</code>; và bảo Calico dùng IP của node bằng <code>nodeAddressAutodetectionV4: {kubernetes: NodeInternalIP}</code> trong <code>calicoNetwork</code>. Kiểm: cột INTERNAL-IP của <code>kubectl get nodes -o wide</code> là ba địa chỉ <code>192.168.56.x</code> khác nhau.</p></div>
<pre><code class="language-bash">vagrant up
vagrant status
vagrant ssh cp1
vagrant halt
vagrant destroy -f</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm và không có máy ảo) — trên máy bạn, cần thấy:</strong> <code>vagrant status</code> liệt kê <code>cp1</code>, <code>w1</code>, <code>w2</code> ở trạng thái running; <code>vagrant ssh cp1</code> đưa bạn vào máy cp1. <strong>Đạt khi:</strong> cả ba máy running, và địa chỉ nội bộ <code>192.168.56.10–12</code> ping được giữa các máy.</p></div>
<h4>Cách C — UTM (macOS)</h4>
<p>Tải UTM từ trang chính thức, tạo máy ảo từ ảnh cài Ubuntu Server cùng kiến trúc chip với máy bạn (arm64 trên Apple Silicon), cấp 2 CPU và RAM đúng bảng, cài xong thì nhân bản hai lần và đổi hostname của hai bản sao. Bản sao còn nguyên mã định danh máy cũ, nên bước đổi hostname là bắt buộc — và bạn nên kiểm lại <code>product_uuid</code> hay địa chỉ MAC như phần Multipass. Nếu bản sao nhận trùng IP với máy gốc, chạy <code>sudo truncate -s 0 /etc/machine-id &amp;&amp; sudo reboot</code> trên bản sao (machine-id cũng bị chép theo).</p>

<h3>5. Mạng giữa ba máy — chỗ người mới hay vấp nhất</h3>
<p>Ba máy phải nói chuyện được với nhau, và về sau bạn còn gán thêm hai dải địa chỉ ảo cho cụm: dải của <strong>Pod</strong> (mỗi pod một IP) và dải của <strong>Service</strong> (mỗi service một IP ảo). Quy tắc sống còn: ba dải này không được đè lên nhau. Liên tưởng đời thường: ba dải là ba khu phố khác nhau; nếu hai khu phố cùng đánh số nhà 1–254, người đưa thư không biết giao thư vào đâu.</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Mạng máy ảo (ví dụ 192.168.64.0/24)</div><div class="lz-nsub">IP của cp1, w1, w2 do công cụ cấp; bạn xem bằng multipass list hoặc ip a. Con số cụ thể tuỳ máy bạn.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Dải Pod (ví dụ 10.244.0.0/16)</div><div class="lz-nsub">Do bạn khai khi chạy kubeadm init (--pod-network-cidr) và plugin mạng CNI phải dùng đúng dải đó — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Dải Service (mặc định 10.96.0.0/12 theo kubeadm)</div><div class="lz-nsub">Địa chỉ ảo cho Service; không gắn lên card mạng nào.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm tra trước khi init</div><div class="lz-nsub">Chạy bộ kiểm ở mục 3: nó báo nếu dải Pod hoặc Service đè lên mạng máy ảo.</div></div></div>
</div>
<p>Bộ kiểm ở mục 3 đã bắt đúng lỗi này: trong <code>vms-loi.yaml</code> dải Pod là <code>192.168.0.0/16</code> — nó bao trùm luôn <code>192.168.64.0/24</code> của máy ảo. Nhiều hướng dẫn mẫu dùng dải <code>192.168.0.0/16</code> làm mặc định (hãy kiểm lại trong tài liệu plugin mạng bạn chọn), nên nếu lab của bạn nằm trong 192.168.x.x thì chép nguyên sẽ tạo ra lỗi khó đoán: pod không tới được máy khác. Cách tránh là chọn dải Pod nằm hẳn ngoài mạng máy ảo ngay từ đầu, như <code>10.244.0.0/16</code>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chép dải Pod từ hướng dẫn mà không so với mạng máy ảo.</strong> Cụm vẫn lên, node vẫn Ready, nhưng lưu lượng tới một số địa chỉ đi nhầm đường. Trước <code>kubeadm init</code>, ghi ba dải ra giấy hoặc vào <code>vms.yaml</code> và chạy bộ kiểm. Thêm một điều cần biết: đổi địa chỉ IP của máy control plane sau khi đã <code>init</code> là rắc rối, vì chứng chỉ của apiserver được cấp cho địa chỉ lúc dựng — nên đừng dùng cấu hình khiến IP đổi sau mỗi lần bật máy; nếu <code>multipass list</code> cho thấy IP đổi, hãy ghi lại và xử lý từ đầu (bạn sẽ gặp lại tình huống này ở Chương 2, khi dựng cụm).</p></div>
<p>Với cloud (tầng 3) còn thêm luật bảo mật: trang kubeadm liệt kê các cổng cần mở giữa các máy — 6443 (apiserver), 2379–2380 (etcd), 10250 (kubelet) và vài cổng khác. Những cổng này chỉ mở <em>giữa các máy của bạn</em>, không bao giờ mở ra toàn Internet; riêng 6443 nếu phải mở cho kubectl thì chỉ mở cho địa chỉ IP của bạn.</p>

<h3>6. kind cho bài tập nhanh — và bài nào dùng máy nào</h3>
<p>Cụm kind cho khoá này giống cụm bạn đã dựng ở khoá kubernetes: 1 control-plane + 2 worker, cùng cổng mở sẵn. Tệp cấu hình ghim sẵn trong thư mục của bài (cách cài kind đã học ở bài đã nhắc ở trên, không lặp lại):</p>
<pre><code class="language-yaml">kind: Cluster
apiVersion: kind.x-k8s.io/v1alpha4
name: labflow
nodes:
  - role: control-plane
    extraPortMappings:
      - containerPort: 80
        hostPort: 8080
        protocol: TCP
      - containerPort: 443
        hostPort: 8443
        protocol: TCP
  - role: worker
  - role: worker</code></pre>
<pre><code class="language-bash">kind create cluster --config kind-labflow.yaml
kind get clusters
kubectl config use-context kind-labflow
kubectl get nodes
docker exec labflow-control-plane ls /etc/kubernetes/manifests
kind delete cluster --name labflow</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kind get clusters</code> in <code>labflow</code>; <code>kubectl get nodes</code> liệt kê ba node (một control-plane, hai worker), cột STATUS dần chuyển <code>Ready</code> sau vài chục giây; <code>docker exec … ls /etc/kubernetes/manifests</code> in bốn tệp manifest của control plane (apiserver, controller-manager, scheduler, etcd). Đây là chỗ kind hữu ích cho Chương 1: bạn mở được manifest static pod thật. <strong>Đạt khi:</strong> thấy đủ ba node Ready và bốn tệp manifest.</p></div>
<p>Nhưng đừng nhầm: kind <strong>chạy kubeadm bên trong container</strong>, nên nhìn giống một cụm kubeadm, song bạn không tự tay cài kubelet, không chỉnh được nhân hay swap, và nó sinh ra để dùng rồi xoá — không phải để nâng cấp tại chỗ. Vì thế khoá này chia việc như sau (theo mốc dự án của từng chương):</p>
<table><thead><tr><th>Chương</th><th>Việc chính</th><th>Làm trên</th><th>Lý do</th></tr></thead><tbody>
<tr><td>1 · Control plane từ bên trong</td><td>Đọc manifest, log, cờ của thành phần</td><td>kind hoặc ba VM</td><td>Mở file manifest được trên cả hai; log kubelet qua journalctl chỉ có trên VM</td></tr>
<tr><td>2 · Dựng cụm kubeadm</td><td>init, join, CNI, tệp cấu hình</td><td>Ba VM</td><td>Chính là cài kubeadm trên máy trắng</td></tr>
<tr><td>3 · Nâng cấp</td><td>upgrade, drain, uncordon</td><td>Ba VM</td><td>Cần kubelet và gói cài đặt thật</td></tr>
<tr><td>4 · etcd</td><td>snapshot, khôi phục, diễn tập</td><td>Ba VM</td><td>Cần dừng/khởi động lại static pod và truy cập đĩa</td></tr>
<tr><td>5 · PKI, truy cập, audit</td><td>Chứng chỉ, CSR, audit, mã hoá Secret</td><td>Ba VM</td><td>Sửa manifest apiserver và chạm tới /etc/kubernetes/pki</td></tr>
<tr><td>6 · Mạng cụm</td><td>CNI, CoreDNS, Service</td><td>Ba VM (một phần kind)</td><td>Mạng giữa node là mạng thật</td></tr>
<tr><td>7–8 · Lập lịch, quota</td><td>taint, affinity, quota, LimitRange</td><td>kind</td><td>Chỉ cần API và scheduler</td></tr>
<tr><td>9 · Lưu trữ</td><td>StorageClass, PVC động</td><td>kind hoặc ba VM</td><td>Tuỳ provisioner; bài sẽ nói rõ</td></tr>
<tr><td>10 · Gỡ lỗi</td><td>Phá cụm rồi cứu</td><td>Ba VM</td><td>Cần quyền root và đĩa thật</td></tr>
<tr><td>11 · Mở rộng</td><td>Helm/Kustomize, admission</td><td>kind</td><td>Chỉ cần API</td></tr>
</tbody></table>
<p>Quy tắc đơn giản: <em>cần chạm vào máy</em> (systemd, tệp trong /etc, nhân, đĩa) ⇒ máy ảo; <em>chỉ cần gọi API</em> ⇒ kind.</p>

<h3>7. Môi trường giống phòng thi: chỉ terminal và trang tài liệu chính thức</h3>
<p>Kỳ thi CKA là bài thi thực hành trên dòng lệnh, giải nhiều tác vụ trên cụm thật, thời gian hai giờ, căn cứ vào phiên bản Kubernetes do Linux Foundation công bố (theo trang chứng chỉ, đọc ngày 08/12/2026). Trong phòng thi bạn có một terminal và được mở một số trang tài liệu chính thức; danh sách chính xác các trang được mở và quy định thi nằm trong sổ tay thí sinh (candidate handbook) của Linux Foundation — bạn đọc kỹ trước ngày thi, đừng tin trí nhớ hay bài viết bên thứ ba. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a> sẽ nói kỹ về mẹo thi.</p>
<p>Hệ quả cho lab của bạn: tập thói quen đó <em>ngay từ bây giờ</em>. Tắt các tiện ích nhắc lệnh; mở sẵn <code>kubernetes.io/docs</code> thay vì hỏi công cụ khác; dùng kubectl để sinh khung YAML rồi sửa, đỡ gõ tay. Một bộ thiết lập quen thuộc:</p>
<pre><code class="language-bash">alias k=kubectl
export do="--dry-run=client -o yaml"
source &lt;(kubectl completion bash)
complete -o default -F __start_kubectl k
k create namespace labflow-dev $do</code></pre>
<p>Hai dòng đầu đặt tên tắt <code>k</code> cho kubectl và biến <code>do</code> chứa cờ in YAML mà không tạo gì; hai dòng giữa bật tự điền lệnh (completion — gõ nửa chừng rồi bấm Tab) cho cả <code>kubectl</code> lẫn bí danh <code>k</code>. Môi trường thi thật có thể đã cấu hình sẵn một phần; bạn kiểm lúc vào phòng thi.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy bạn, cần thấy:</strong> sau khi gõ các dòng trên trong bash, <code>k create namespace labflow-dev $do</code> in ra một đoạn YAML có <code>kind: Namespace</code> và <code>name: labflow-dev</code> mà <strong>không tạo gì</strong> trên cụm (lệnh này chạy được cả khi chưa có cụm vì chỉ sinh khung ở phía client). <strong>Đạt khi:</strong> bạn thấy YAML mà không cần kết nối cụm. (Ở zsh trên macOS, dùng <code>source &lt;(kubectl completion zsh)</code> thay cho hai dòng completion, và viết <code>&#36;{=do}</code> thay cho <code>$do</code>: zsh không tách biến thành nhiều từ nên <code>$do</code> thành một cờ sai và lệnh báo lỗi.)</p></div>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đọc đề</span><span class="lz-d">Nơi làm (cụm nào), tên đối tượng, thời gian gợi ý — đọc hết một lượt</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Sinh khung</span><span class="lz-d">kubectl create … --dry-run=client -o yaml; nếu cần mở trang tài liệu để chép phần khó</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Sửa và áp</span><span class="lz-d">Chỉnh vài trường, kubectl apply -f</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm chứng</span><span class="lz-d">get/describe để chắc kết quả đúng đề — chưa kiểm là chưa xong</span></div>
</div>
<p>Chạy thật ở máy soạn: lệnh sinh khung của bước 2 không cần cụm, nên output dưới đây là output THẬT của <code>kubectl</code> client v1.34.1 (đo trên máy soạn macOS arm64 — máy bạn có thể khác phiên bản; các trường <code>spec: {}</code> và <code>status: {}</code> do kubectl thêm vào):</p>
<div class="out">$ kubectl create namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: Namespace
metadata:
  name: labflow-dev
spec: {}
status: {}
$ kubectl create quota labflow-quota --hard=pods=10,requests.cpu=2 --namespace labflow-dev --dry-run=client -o yaml
apiVersion: v1
kind: ResourceQuota
metadata:
  name: labflow-quota
  namespace: labflow-dev
spec:
  hard:
    pods: "10"
    requests.cpu: "2"
status: {}</div>
<div class="out">đọc lại bằng js-yaml: ResourceQuota/labflow-quota hard={"pods":"10","requests.cpu":"2"}
--- đọc kind-labflow.yaml
Cluster/labflow apiVersion=kind.x-k8s.io/v1alpha4
node 1: role=control-plane cổng=8080-&gt;80,8443-&gt;443
node 2: role=worker cổng=—
node 3: role=worker cổng=—</div>
<p>Ở đoạn cuối, bài đọc lại tệp <code>kind-labflow.yaml</code> bằng thư viện js-yaml để chắc YAML không sai thụt lề: tên cụm <code>labflow</code>, một control-plane mở hai cổng, hai worker. Đây là bản chạy thật của chương trình đọc tệp, không phải cụm kind thật.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — lab "quá tiện" so với phòng thi.</strong> Nếu bạn chỉ làm việc với k9s, giao diện đồ hoạ và tự động điền của trình soạn thảo, đến phòng thi bạn sẽ chậm. Hãy dành mỗi tuần vài bài chỉ dùng terminal trơn, vim hoặc nano, và trang tài liệu chính thức. Đừng để lần đầu gõ <code>kubectl</code> không bí danh là ngày thi.</p></div>

<h3>8. Ngân sách cloud an toàn: trần chi tiêu trước, cụm sau</h3>
<p>Cloud (AWS, Google Cloud, Azure…) hợp khi máy bạn quá yếu hoặc muốn tập trên mạng thật. Nhưng cloud tính tiền theo giờ máy chạy, kể cả khi bạn ngủ. Ba lớp phòng thủ, theo thứ tự làm:</p>
<ol>
<li><strong>Đặt ngân sách và cảnh báo trước khi tạo máy đầu tiên.</strong> Mỗi nhà cung cấp có công cụ riêng (ví dụ AWS Budgets, ngân sách trong Google Cloud Billing, Azure Cost Management). Cảnh báo chủ yếu là <em>báo</em> bạn qua email chứ không tự ngắt dịch vụ, trừ khi bạn cấu hình thêm — nên cảnh báo chỉ là lớp một.</li>
<li><strong>Dùng tài khoản hoặc dự án riêng cho lab</strong>, không chung với thứ nào đang có tiền thật hoặc dữ liệu thật; gắn nhãn (tag) mỗi máy với "lab" và ngày hết hạn.</li>
<li><strong>Có lịch xoá</strong>: cuối buổi học dừng hoặc xoá máy; cuối tuần kiểm danh sách tài nguyên còn sót (máy, ổ đĩa, địa chỉ IP công cộng, bộ cân bằng tải).</li>
</ol>
<p>Để thấy vì sao lớp ba quan trọng, đây là một phép tính ước lượng (back-of-the-envelope — tính nhẩm có giả định). Giả định tự đặt: <strong>0,05 USD một giờ cho mỗi máy nhỏ, ba máy, bỏ qua ổ đĩa và băng thông</strong>. Con số 0,05 KHÔNG phải giá của nhà cung cấp nào: bạn thay bằng giá đọc trên trang giá thật rồi tự tính lại (chạy <code>GIA_MOT_GIO=… node chay/cka-0-1-lab/03-ngan-sach.mjs</code>).</p>
<div class="out">giả định: 0.05 USD/giờ/máy × 3 máy
bật khi học: 3 giờ/ngày × 12 ngày                  36 giờ/máy →    5.40 USD
quên tắt cuối tuần: 3 giờ × 12 ngày + 48 giờ       84 giờ/máy →   12.60 USD
để chạy cả tháng: 24 giờ × 30 ngày                720 giờ/máy →  108.00 USD
tỉ lệ "để chạy cả tháng" so với "bật khi học": 20.0 lần</div>
<p>Điều rút ra không nằm ở con số tuyệt đối mà ở <strong>tỉ lệ</strong>: để máy chạy cả tháng đắt hơn bật-khi-học tới hai mươi lần (với giả định trên), và "quên tắt một cuối tuần" đã hơn gấp đôi. Đó là lý do cloud chỉ nên là tầng 3.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — quên tài nguyên "không phải máy".</strong> Xoá máy mà để lại ổ đĩa, địa chỉ IP công cộng hay bộ cân bằng tải vẫn bị tính tiền. Khi dọn, đối chiếu từng loại tài nguyên trong trang quản lý chi phí, không chỉ danh sách máy.</p></div>

<h3>9. Chạy thật: "mong muốn" so với "thực tế" ngay trong lab</h3>
<p>Mọi thứ trong Kubernetes — và trong cả lab này — theo một ý: bạn khai báo <em>trạng thái mong muốn</em>, hệ thống so với <em>trạng thái thực tế</em> rồi sửa chỗ lệch (vòng đối soát — reconcile). Tệp <code>kind-labflow.yaml</code> khai báo ba node; mô phỏng dưới đây giả định chỉ có hai đang chạy rồi chỉ ra cái thiếu. Nó <strong>giữ</strong> quy tắc đặt tên container node của kind (<code>&lt;tên-cụm&gt;-control-plane</code>, <code>-worker</code>, <code>-worker2</code>) và <strong>bỏ qua</strong> Docker thật; danh sách "thực tế" là giả.</p>
<div class="out">MÔ PHỎNG (không phải kind thật) — so khai báo với danh sách "đang chạy" giả định
mong muốn : labflow-control-plane, labflow-worker, labflow-worker2
thực tế   : labflow-control-plane, labflow-worker
thiếu     : labflow-worker2 → vòng đối soát sẽ tạo lại</div>
<p>Nhìn ba dòng so sánh là bạn đã hiểu cách đọc lỗi của cả khoá: cái đang có lệch với cái khai báo thì tìm nguyên nhân ở vòng sửa.</p>

<h3>10. Với cuongthai.com: một VPS, không có cụm — lab nằm ở đâu?</h3>
<p>cuongthai.com chạy Docker Compose trên <strong>một VPS 6 GB RAM</strong>. Ba máy ảo bài này đề nghị cần 8 GiB RAM cho riêng chúng — nhiều hơn cả VPS — và VPS đó còn đang phục vụ web thật. Vì vậy lab <strong>không</strong> đặt trên VPS: VPS từng bị hệ điều hành giết tiến trình build vì hết RAM (exit 137) và từng bị cache build phình 7,6 GB trên đĩa chứa PostgreSQL. Thử nghiệm kiểu "phá cho vui" trên máy thật là công thức của sự cố.</p>
<p>Bài học tách môi trường cũng đã xảy ra: ngày 10/10/2026 chạy test ở máy cá nhân với khoá R2 thật khiến rác test nằm trên bucket production (98 tệp phải dọn tay), và cách sửa là "hộp cát" khi không phải production. Lab của bạn cùng nguyên tắc: <strong>máy lab không cầm khoá, mật khẩu hay kubeconfig của hệ thống thật</strong>. Còn khi nào chính cuongthai.com cần cụm? Khi một VPS không còn chịu nổi — cần chạy nhiều bản, tự lành, nâng cấp không gián đoạn trên nhiều máy — và có người trực chịu trách nhiệm cho cụm; trước đó Docker Compose + script là lựa chọn hợp lý. Học quản trị cụm là học để hiểu cái mình sẽ thuê nhà cung cấp lo hoặc tự lo, không phải để phải dùng.</p>

<h3>11. Tác vụ kiểu CKA (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Đề (gợi ý 5 phút, làm trên cụm kind):</strong> tạo namespace <code>labflow-dev</code> và một ResourceQuota tên <code>labflow-quota</code> trong đó, giới hạn tối đa 10 pod và tổng <code>requests.cpu</code> là 2. Lưu manifest vào tệp <code>q1.yaml</code>, áp dụng, rồi chứng minh hạn mức đã có hiệu lực.</p>
<p><strong>Lời giải:</strong> sinh hai manifest bằng lệnh imperative (ra lệnh trực tiếp thay vì viết YAML), nối vào một tệp, áp, kiểm.</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev --dry-run=client -o yaml &gt; q1.yaml
echo '---' &gt;&gt; q1.yaml
kubectl create quota labflow-quota --hard=pods=10,requests.cpu=2 --namespace labflow-dev --dry-run=client -o yaml &gt;&gt; q1.yaml
kubectl apply -f q1.yaml
kubectl describe quota labflow-quota --namespace labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm kind của bạn, cần thấy:</strong> <code>kubectl apply</code> báo <code>namespace/labflow-dev created</code> và <code>resourcequota/labflow-quota created</code> (hai dòng, thứ tự theo tệp); <code>kubectl describe quota</code> in bảng Resource / Used / Hard với các dòng <code>pods</code> và <code>requests.cpu</code> có Hard lần lượt 10 và 2, Used là 0. Nội dung hai manifest bạn đã thấy ở output thật phía trên. <strong>Đạt khi:</strong> cột Hard hiện đúng 10 và 2.</p></div>

<h3>12. Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông… nói định tính), "môi trường" luôn tách tầng: lab/dev để thử và phá, staging giống production để duyệt thay đổi, production được bảo vệ bằng change request. Cụm thử thường được dựng bằng tệp cấu hình trong Git (kubeadm config, Vagrantfile hoặc mã hạ tầng) để dựng lại y hệt, và dọn đi khi xong. Cloud sandbox có ngân sách và nhãn chủ sở hữu, kèm job dọn tài nguyên mồ côi theo lịch — giống job dọn đĩa theo tuần của cuongthai.com. Quyền cluster-admin chỉ vài người; intern tuần đầu thường nhận kubeconfig giới hạn một namespace ở cụm dev, chưa chạm production. Với cụm managed (EKS/GKE/AKS), control plane do nhà cung cấp lo, nhưng ngân sách, add-on và nâng cấp node vẫn là việc của đội — nên thói quen giữ trần chi tiêu đi cùng bạn lâu dài.</p>

<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ul>
<li><strong>Intern/fresher — "Bạn đã tự dựng cụm Kubernetes ở đâu?"</strong> Mẫu: "Em dựng ba máy ảo Ubuntu bằng Multipass, một control plane và hai worker, rồi chạy kubeadm; kind em dùng để tập nhanh phần chỉ cần API." Đào sâu: "Vì sao không chỉ dùng kind?" — vì nó che systemd, nhân, swap và quá trình cài. Lỗi hay gặp: nói "em chạy minikube" mà không kể nổi các thành phần.</li>
<li><strong>Fresher → 1–2 năm — "Pod CIDR trùng với mạng của node thì sao?"</strong> Mẫu: "Định tuyến mơ hồ: một số địa chỉ có thể đi nhầm đường, pod có thể không tới được máy khác; em chọn dải Pod ngoài mạng node trước khi init và cho CNI dùng đúng dải đó." Đào sâu: "Dải Service có đè được dải Pod không?" — cũng không. Lỗi hay gặp: chép 192.168.0.0/16 từ ví dụ.</li>
<li><strong>1–2 năm — "kind khác cụm kubeadm trên máy ảo thế nào, bài nào không làm trên kind được?"</strong> Mẫu: "kind chạy mỗi node như container dùng chung nhân với máy chủ, nên không tập được chỉnh nhân/swap, nâng cấp từng node qua gói cài đặt hay diễn tập mất máy như thật." Đào sâu: "Vậy kind dùng để làm gì?" — kiểm manifest, tập lập lịch, CI. Lỗi hay gặp: nói kind "không thật" mà không nói được khác ở đâu.</li>
<li><strong>3+ năm — "Thiết kế môi trường lab cho đội mười người mà hoá đơn không nổ."</strong> Mẫu: "Tài khoản sandbox riêng, ngân sách có cảnh báo, giới hạn loại và số máy, nhãn chủ sở hữu và hạn xoá, dựng bằng mã để xoá sạch, job dọn tài nguyên mồ côi theo lịch." Đào sâu: "Cảnh báo ngân sách có tự ngắt không?" — mặc định thì chỉ báo. Lỗi hay gặp: chỉ nói "tắt máy cuối ngày" mà không có cơ chế kiểm.</li>
</ul>

<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Sao chép <code>vms.yaml</code>, sửa số CPU/RAM theo máy của bạn, chạy bộ kiểm <code>02-kiem-ke-hoach.mjs</code> cho tới khi hết dấu ✗.</li>
<li>Cài công cụ máy ảo bạn chọn và dựng ba máy <code>cp1</code>, <code>w1</code>, <code>w2</code> như mục 4.</li>
<li>Chạy các lệnh kiểm ở mục 4 trên từng máy; ghi vào sổ lab: IP, hostname, RAM, và có <code>ping</code> theo tên được không.</li>
<li>Dựng cụm kind bằng <code>kind-labflow.yaml</code>, xem bốn tệp manifest trong control-plane, rồi xoá cụm.</li>
<li>Làm tác vụ ở mục 11 trong 5 phút, không nhìn lời giải.</li>
</ol><p><strong>Đạt khi:</strong> bộ kiểm cho "kế hoạch hợp lệ"; <code>multipass list</code> (hoặc <code>vagrant status</code>) hiện ba máy chạy; <code>kubectl describe quota</code> hiện Hard là 10 và 2.</p></div>

<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Virtual machine, VM (máy ảo)</span><span class="v">Máy tính chạy trong phần mềm, có nhân và hệ điều hành riêng</span></div>
  <div class="kv"><span class="k">Multipass</span><span class="v">Công cụ của Canonical tạo nhanh máy ảo Ubuntu bằng một dòng lệnh</span></div>
  <div class="kv"><span class="k">Vagrant</span><span class="v">Công cụ dựng máy ảo từ một tệp mô tả (Vagrantfile)</span></div>
  <div class="kv"><span class="k">UTM</span><span class="v">Ứng dụng đồ hoạ tạo máy ảo trên macOS</span></div>
  <div class="kv"><span class="k">kind</span><span class="v">Chạy mỗi node Kubernetes như một container Docker</span></div>
  <div class="kv"><span class="k">CIDR (dải địa chỉ mạng)</span><span class="v">Cách viết dải IP như 10.244.0.0/16; các dải không được đè nhau</span></div>
  <div class="kv"><span class="k">Imperative command (lệnh ra lệnh trực tiếp)</span><span class="v">Gõ kubectl create … thay vì tự viết YAML</span></div>
  <div class="kv"><span class="k">Budget alert (cảnh báo ngân sách)</span><span class="v">Thông báo khi chi tiêu cloud chạm ngưỡng</span></div>
</div>

<h3>📌 Tóm tắt</h3>
<ul>
<li>Hai tầng lab: ba máy ảo cho việc chạm vào máy (kubeadm, nâng cấp, etcd, chứng chỉ), kind cho việc chỉ cần API.</li>
<li>Cấu hình đề nghị: cp1 2 CPU/4 GiB, hai worker 2 CPU/2 GiB; mức tối thiểu của kubeadm là 2 GiB RAM mỗi máy và 2 CPU cho control plane (đọc lại trang chính thức).</li>
<li>Ba dải mạng — máy ảo, Pod, Service — không được đè nhau; kiểm trước <code>kubeadm init</code>.</li>
<li>Lab giống phòng thi: terminal, bí danh, <code>--dry-run=client -o yaml</code>, và trang tài liệu chính thức.</li>
<li>Cloud chỉ là tầng ba: ngân sách và cảnh báo trước, tài khoản riêng, lịch xoá; để máy chạy quên tắt đắt gấp bội.</li>
<li>Máy lab không bao giờ chạy trên VPS thật và không cầm khoá của hệ thống thật.</li>
</ul>

<h3>📚 Tài liệu đầy đủ</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm (kubernetes.io)</span><span class="lc-sub">Trang chính thức: yêu cầu máy, các bước init và join — kiểm lại yêu cầu tối thiểu ở đây trước khi dựng.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Trang chứng chỉ CKA (Linux Foundation)</span><span class="lc-sub">Định dạng thi, thời gian và phiên bản Kubernetes hiện hành — nguồn đáng tin cho môi trường phòng thi.</span></span>
</a>
<a class="link-card" href="https://github.com/cncf/curriculum" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">CNCF curriculum (github.com/cncf)</span><span class="lc-sub">Đề cương CKA chính thức: biết năm mảng kiến thức và tỉ trọng để lab tập đúng chỗ.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/home/" target="_blank" rel="noopener">
  <span class="lc-ico">📘</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Documentation</span><span class="lc-sub">Trang tài liệu bạn sẽ mở trong phòng thi — làm quen tìm kiếm trong đó ngay từ lab.</span></span>
</a>
</div>
`,
    },
    {
      title: "0.2 — 🧪 Lab 0: Readiness dossier for the three LabFlow machines + 🛠 Project milestone 0|||0.2 — 🧪 Lab 0: Hồ sơ sẵn sàng cho ba máy LabFlow + 🛠 Mốc dự án 0",
      slug: "cka-0-2-lab",
      type: "EXERCISE",
      isFreePreview: true,
      description: "Lab chương 0: đo ba máy ảo bằng preflight.sh, điền hồ sơ YAML, chạy bộ chấm (CIDR, lệch phiên bản, hostname), đặt lịch nhắc chứng chỉ, đọc rủi ro etcd một control plane — nộp Mốc dự án 0 của cụm LabFlow.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.2 · Lab + project milestone 0</span>
<h2>Readiness dossier: prove your three machines are fit before you build the cluster</h2>
<p class="lead">This lab folds everything in chapter 0 into one deliverable: measure your three VMs with a script, fill in a YAML dossier, let a checker that really runs find the faults (overlapping CIDRs, version skew, duplicate hostnames…), set a certificate reminder and read the risk of a one-control-plane cluster. When you finish, the LabFlow cluster has its Milestone 0 in Git.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-0-2-lab/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-0-2-lab/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">lesson 0.1</a> (building the three VMs cp1, w1, w2 and the network plan), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">lesson 0.8</a> (the path of a request, the one-year pass, quorum, version skew) and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">lesson 0.9</a> (four black days of a self-run cluster). This lab does NOT teach them again: each idea becomes a check you can run. The application side (kubectl, Pods, Deployments) was taught in the kubernetes course (see <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — the cluster architecture in one picture</a>) and is not repeated.</p></div>
<h3>1. The brief: first week of the internship, one ticket</h3>
<p class="note-ct">Illustrative scenario (not a real event): the mentor on a client project that self-hosts Kubernetes hands the DevOps intern a ticket — "Before I let you run <code>kubeadm init</code>, submit a readiness dossier for the three lab machines. The numbers must be MEASURED from the machines, not typed from memory. While the checker still shows errors, nobody touches the cluster." This is exactly the kind of job an intern gets in week one: read-only checks, a report, no touching a live system.</p>
<p>You will do six things. Each one maps to an idea from chapter 0:</p>
<table><thead><tr><th>Lesson</th><th>Idea already learned</th><th>Check in this lab</th></tr></thead><tbody><tr><td>0.1</td><td>Three machines with enough CPU/RAM, networks that do not overlap</td><td>Checker <code>01</code>, check groups 1–6</td></tr><tr><td>0.8</td><td>A request passes authentication then authorization; CN and O of a client certificate</td><td>Program <code>03</code></td></tr><tr><td>0.8</td><td>Certificates expire after one year</td><td>Program <code>02</code> + a reminder</td></tr><tr><td>0.8</td><td>etcd quorum</td><td>Program <code>04</code> + a risk report</td></tr><tr><td>0.8</td><td>Version skew between kubelet and apiserver</td><td>Checker <code>01</code>, check group 7</td></tr><tr><td>0.9</td><td>Losing etcd with no copy</td><td>A clean snapshot of the three VMs (check group 8) — the real etcd backup comes in Chapter 4</td></tr></tbody></table>
<div class="callout ok"><p><strong>Six words you meet right away in the checker:</strong> <code>kubelet</code> is the program on EVERY node that takes work from the control plane and starts containers; <code>apiserver</code> (kube-apiserver) is the cluster's single front door — every <code>kubectl</code> command goes through it; <code>podCIDR</code> is the IP address range reserved for Pods; a <code>taint</code> is a "keep-out mark" on a node so ordinary Pods are not placed there unless they declare they tolerate it; a <code>subresource</code> is a part of a resource with its own permission, e.g. <code>pods/log</code> (reading logs) is separate from <code>pods</code>; <code>CN/O</code> are the user-name and group fields of a certificate. The key-terms table at the end explains them in more detail.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Measure</span><span class="lz-d">preflight.sh runs on cp1, w1, w2</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Fill the dossier</span><span class="lz-d">ho-so-moc0.yaml, one block per machine</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Check</span><span class="lz-d">01-cham-moc0.mjs prints PASS / ERROR / WARNING</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix the machine, measure again</span><span class="lz-d">the fault is in the machine, not in the file</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Reminder + risk</span><span class="lz-d">02 sets the certificate reminder, 04 reads the etcd risk</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Submit</span><span class="lz-d">repo + tag moc-0</span></div></div>
<h3>✅ Required</h3>
<ol><li>Run <code>preflight.sh</code> on cp1, w1, w2 and paste the result into <code>ho-so-moc0.yaml</code> (real measurements, not the sample numbers).</li><li>Run the checker <code>01-cham-moc0.mjs</code> on your dossier: no ERROR line left; every WARNING line gets one explanatory sentence in the README.</li><li>Practise reading a report: take <code>ho-so-loi.yaml</code>, find all 8 errors and state the fix on a real machine for each.</li><li>Run <code>02-pki-lich-nhac.mjs</code>, set a calendar reminder to renew certificates 335 days after the day you really build the cluster (write it in the README).</li><li>Run <code>03</code> and <code>04</code>; write <code>docs/rui-ro-moc0.md</code> (5–8 lines): what the cluster loses when cp1 is off and how you would rescue it.</li><li>Do the two CKA-style tasks in section 8 within the suggested time.</li></ol>
<h3>2. Starter code 1 — measure the machine: preflight.sh</h3>
<p>Run it on each VM (Ubuntu). It only READS information and prints YAML lines. You already used <code>free</code>, <code>df</code> and <code>ip</code> in the linux-bash course (see <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3 — disks, file systems and swap</a>); what is new is bundling them into ONE measurement the checker can read.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# preflight.sh — run on EACH VM; prints YAML lines to paste into ho-so-moc0.yaml
set -u
dev=$(ip route show default | awk '/default/ {print $5; exit}')
echo "hostname: $(hostname)"
echo "cpus: $(nproc)"
echo "ramMiBThay: $(free -m | awk '/^Mem:/ {print $2}')"
echo "diskGiB: $(df -BG --output=size / | tail -1 | tr -dc 0-9)"
echo "swapMiB: $(free -m | awk '/^Swap:/ {print $2}')"
echo "ip: $(ip -4 -o addr show dev "$dev" scope global | awk '{print $4}' | head -1)"
echo "mac: &#92;"$(cat /sys/class/net/"$dev"/address)&#92;""
echo "productUuid: &#92;"$(sudo cat /sys/class/dmi/id/product_uuid 2&gt;/dev/null || echo khong-co)&#92;""
echo "timeSync: &#92;"$(timedatectl show -p NTPSynchronized --value)&#92;""</code></pre>
<p>Save it as <code>preflight.sh</code>, then on each machine: <code>bash preflight.sh</code>. The <code>productUuid</code> line needs <code>sudo</code>; if your VM has no such file (possible on ARM VMs) the script writes <code>khong-co</code> ("none") and the checker skips that field — rely on the MAC instead.</p>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Linux VM) — on your VMs you should see:</strong> nine lines of the form <code>key: value</code> (hostname, cpus, ramMiBThay, diskGiB, swapMiB, ip, mac, productUuid, timeSync). <code>ip</code> ends with <code>/24</code> (or your own prefix length), <code>timeSync</code> is <code>"yes"</code> when the clock is synchronised. <strong>Done when:</strong> the nine lines appear on all three machines and <code>hostname</code> and <code>mac</code> differ between machines.</p></div>
<div class="callout warn"><p><strong>Scope of the checker — it does NOT cover everything.</strong> <code>diskGiB</code> is measured for you to read but the checker tests nothing with it. The script also does not measure ports (6443 of the apiserver, 2379–2380 of etcd, 10250 of the kubelet), the kernel modules <code>br_netfilter</code>/<code>overlay</code>, <code>net.ipv4.ip_forward</code> or the container runtime. So you can submit "ĐẠT MỐC 0" and still fail at <code>kubeadm init</code>. Those are taught and checked in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">lesson 2.1</a> (preparing nodes); port 6443 is in the stretch challenges.</p></div>
<h3>3. Starter code 2 — the YAML dossier and the checker</h3>
<p>The dossier is a YAML file: general settings (<code>podCIDR</code>, <code>serviceCIDR</code>, the planned cluster version), then one block per machine. Below is the top of <code>ho-so-mau.yaml</code> — its numbers are set by the lesson, not measured on real machines; the w1 and w2 blocks have the same shape.</p>
<pre><code class="language-yaml"># Readiness dossier — project milestone 0. SAMPLE numbers set by the lesson (not measured on real machines).
# You replace them with numbers measured by preflight.sh on your own three machines.
cum: labflow
deTai:
  ma: a
  ghiChu: cụm cho đồ án SWP391 của nhóm
mang:
  podCIDR: 10.244.0.0/16
  serviceCIDR: 10.96.0.0/12
phienBan:
  cum: "1.36"
daChupSnapshot: true
nodes:
  - name: cp1
    vai: control-plane
    hostname: cp1
    cpus: 2
    ramGiBCapPhat: 4
    ramMiBThay: 3911
    diskGiB: 19
    swapMiB: 0
    ip: 192.168.64.10/24
    mac: "52:54:00:aa:00:10"
    productUuid: "11111111-aaaa-4aaa-8aaa-000000000010"
    timeSync: "yes"
    kubelet: "1.36"
  - name: w1
  # … w1, w2: same shape (see the full file)</code></pre>
<p>Each machine has two RAM fields: <code>ramGiBCapPhat</code> (what you gave the VM) and <code>ramMiBThay</code> (what <code>free -m</code> sees). They differ because some RAM is outside the operating system's reach; the checker raises an error only when the visible figure falls below 80% of the allocation — the 80% is the lesson's own heuristic, NOT a kubeadm threshold.</p>
<p>The checker below reads the dossier with js-yaml and applies nine check groups (groups 1–8 check machines and cluster; group 9 is an administrative check only: the project topic is chosen and has a note, nothing is measured). Each technical group comes from an idea already learned: group 3 (CPU/RAM) and groups 4–5 (networks) from lesson 0.1; group 6 (swap) is a condition for the kubelet to run; group 7 is the version-skew policy of lesson 0.8; group 8 is the lesson of 0.9.</p>
<pre><code class="language-javascript">// Project milestone 0 checker — SIMULATION: reads the YAML dossier and applies the rules from the kubeadm / version-skew docs.
// Usage: node 01-cham-moc0.mjs dossier-1.yaml [dossier-2.yaml ...]
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubernetes.io/releases/version-skew-policy/. Bỏ qua: đo máy thật, kiểm cổng, kiểm mạng giữa các máy.');

const aton = (ip) =&gt; ip.split('.').reduce((a, b) =&gt; a * 256 + Number(b), 0);
function cidr(s) {
  const [ip, bits] = s.split('/');
  const size = 2 ** (32 - Number(bits));
  const start = Math.floor(aton(ip) / size) * size;
  return { start, end: start + size - 1 };
}
const chong = (a, b) =&gt; a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
const minor = (v) =&gt; Number(String(v).split('.')[1]);

function cham(duongDan) {
  const h = yaml.load(fs.readFileSync(duongDan, 'utf8'));
  const kq = [];
  const them = (muc, loai, msg) =&gt; kq.push({ muc, loai, msg });
  const ns = h.nodes;

  // 1. number of machines and their roles
  const cp = ns.filter((n) =&gt; n.vai === 'control-plane');
  const wk = ns.filter((n) =&gt; n.vai === 'worker');
  if (ns.length === 3 &amp;&amp; cp.length === 1 &amp;&amp; wk.length === 2) them(1, 'DAT', 'ba máy: 1 control-plane + 2 worker');
  else them(1, 'LOI', 'cần 3 máy (1 control-plane + 2 worker), đang có ' + cp.length + ' cp + ' + wk.length + ' worker');

  // 2. unique identity
  const trung = (truong) =&gt; {
    const dem = {};
    for (const n of ns) if (n[truong] !== 'khong-co') (dem[n[truong]] ??= []).push(n.name);
    return Object.entries(dem).filter(([, v]) =&gt; v.length &gt; 1);
  };
  for (const t of ['hostname', 'mac', 'productUuid']) {
    const d = trung(t);
    if (d.length) them(2, 'LOI', t + ' trùng: ' + d.map(([g, v]) =&gt; g + ' ở ' + v.join('+')).join('; '));
    else them(2, 'DAT', t + ' khác nhau giữa các máy');
  }
  for (const n of ns) if (n.hostname !== n.name) them(2, 'CANH', 'máy ' + n.name + ' có hostname "' + n.hostname + '" (nên đặt hostname = tên máy)');

  // 3. CPU and RAM
  for (const n of ns) {
    const loi = [];
    if (n.vai === 'control-plane' &amp;&amp; n.cpus &lt; 2) loi.push('control-plane cần &gt;= 2 CPU, đang ' + n.cpus);
    if (n.ramGiBCapPhat &lt; 2) loi.push('cần &gt;= 2 GiB RAM, đang cấp ' + n.ramGiBCapPhat + ' GiB');
    if (n.ramMiBThay &lt; n.ramGiBCapPhat * 1024 * 0.8) loi.push('free -m chỉ thấy ' + n.ramMiBThay + ' MiB so với ' + n.ramGiBCapPhat + ' GiB cấp (ngưỡng 80% là của bài)');
    if (loi.length) them(3, 'LOI', n.name + ': ' + loi.join('; '));
    else them(3, 'DAT', n.name + ': ' + n.cpus + ' CPU, ' + n.ramGiBCapPhat + ' GiB RAM');
  }

  // 4. same subnet
  const mang = ns.map((n) =&gt; cidr(n.ip));
  const mangMa = new Set(mang.map((m) =&gt; m.start));
  if (mangMa.size === 1) them(4, 'DAT', 'ba máy cùng một mạng con');
  else them(4, 'LOI', 'ba máy KHÔNG cùng mạng con: ' + ns.map((n) =&gt; n.name + '=' + n.ip).join(', '));

  // 5. address ranges must not overlap
  const pod = cidr(h.mang.podCIDR), svc = cidr(h.mang.serviceCIDR);
  const cap = [['mạng node', mang[0]], ['podCIDR ' + h.mang.podCIDR, pod], ['serviceCIDR ' + h.mang.serviceCIDR, svc]];
  const dung = [];
  for (let i = 0; i &lt; cap.length; i++) for (let j = i + 1; j &lt; cap.length; j++) if (chong(cap[i][1], cap[j][1])) dung.push(cap[i][0] + ' đè ' + cap[j][0]);
  if (dung.length) them(5, 'LOI', 'dải địa chỉ chồng nhau: ' + dung.join('; '));
  else them(5, 'DAT', 'mạng node, podCIDR, serviceCIDR không chồng nhau');

  // 6. swap and clock
  for (const n of ns) {
    if (n.swapMiB &gt; 0) them(6, 'CANH', n.name + ': swap đang bật (' + n.swapMiB + ' MiB) — kubelet mặc định không chạy khi còn swap; xử lý ở bài chuẩn bị node (2.1)');
    if (n.timeSync !== 'yes') them(6, 'CANH', n.name + ': đồng hồ chưa đồng bộ — lệch giờ làm chứng chỉ TLS bị từ chối oan');
  }
  if (!kq.some((k) =&gt; k.muc === 6)) them(6, 'DAT', 'swap tắt và đồng hồ đồng bộ ở cả ba máy');

  // 7. version skew (a single apiserver)
  const api = minor(h.phienBan.cum);
  const vs = [];
  for (const n of ns) {
    const k = minor(n.kubelet);
    if (k &gt; api) vs.push(n.name + ' (kubelet 1.' + k + ') mới hơn apiserver 1.' + api);
    else if (api - k &gt; 3) vs.push(n.name + ' (kubelet 1.' + k + ') cũ hơn apiserver 1.' + api + ' quá 3 minor');
  }
  if (vs.length) them(7, 'LOI', 'lệch phiên bản: ' + vs.join('; '));
  else them(7, 'DAT', 'kubelet không mới hơn apiserver 1.' + api + ' và không cũ quá 3 minor');

  // 8. clean snapshot, project topic
  if (h.daChupSnapshot === true) them(8, 'DAT', 'đã chụp snapshot "sạch" của ba máy');
  else them(8, 'LOI', 'chưa chụp snapshot sạch — hỏng ở Chương 2 sẽ phải dựng lại từ đầu');
  if (!['a', 'b', 'c', 'd', 'e'].includes(h.deTai.ma)) them(9, 'LOI', 'deTai.ma phải là a, b, c, d hoặc e');
  else if (!String(h.deTai.ghiChu).trim()) them(9, 'CANH', 'đề tài ' + h.deTai.ma + ' chưa có ghi chú 1 dòng');
  else them(9, 'DAT', 'đề tài ' + h.deTai.ma + ': ' + h.deTai.ghiChu);

  console.log('');
  console.log('== ' + duongDan);
  for (const k of kq) console.log('[' + { DAT: 'ĐẠT', LOI: 'LỖI', CANH: 'CẢNH BÁO' }[k.loai] + '] ' + k.muc + '. ' + k.msg);
  const dem = (l) =&gt; kq.filter((k) =&gt; k.loai === l).length;
  const soCp = cp.length, quorum = Math.floor(soCp / 2) + 1;
  console.log('etcd: ' + soCp + ' thành viên (một trên mỗi control-plane), quorum ' + quorum + ', chịu mất tối đa ' + (soCp - quorum) + ' =&gt; mất ' + (soCp - quorum === 0 ? 'cp1 là mất khả năng ghi của cả cụm' : 'một thành viên vẫn ghi được'));
  console.log('Tổng: ' + dem('DAT') + ' đạt, ' + dem('LOI') + ' lỗi, ' + dem('CANH') + ' cảnh báo =&gt; ' + (dem('LOI') ? 'CHƯA ĐẠT MỐC 0' : dem('CANH') ? 'ĐẠT MỐC 0 (mỗi cảnh báo phải có ghi chú trong README)' : 'ĐẠT MỐC 0'));
}
for (const f of process.argv.slice(2)) cham(f);</code></pre>
<p>To run it on your machine: create a folder, <code>npm init -y</code>, <code>npm install js-yaml@4</code> (Node 22+), save the script and the two dossiers, then:</p>
<pre><code class="language-bash">node 01-cham-moc0.mjs ho-so-mau.yaml ho-so-loi.yaml</code></pre>
<p class="note-ct">The output below was measured on the authoring machine (macOS arm64, Node 26.8.1) — on yours only the file paths differ. This is a SIMULATION: its first line says which rules it keeps and what it skips. It does not measure machines, check ports, or test the network between machines. The markers <code>ĐẠT</code>, <code>LỖI</code> and <code>CẢNH BÁO</code> mean PASS, ERROR and WARNING.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubernetes.io/releases/version-skew-policy/. Bỏ qua: đo máy thật, kiểm cổng, kiểm mạng giữa các máy.

== chay/cka-0-2-lab/ho-so-mau.yaml
[ĐẠT] 1. ba máy: 1 control-plane + 2 worker
[ĐẠT] 2. hostname khác nhau giữa các máy
[ĐẠT] 2. mac khác nhau giữa các máy
[ĐẠT] 2. productUuid khác nhau giữa các máy
[ĐẠT] 3. cp1: 2 CPU, 4 GiB RAM
[ĐẠT] 3. w1: 2 CPU, 2 GiB RAM
[ĐẠT] 3. w2: 2 CPU, 2 GiB RAM
[ĐẠT] 4. ba máy cùng một mạng con
[ĐẠT] 5. mạng node, podCIDR, serviceCIDR không chồng nhau
[ĐẠT] 6. swap tắt và đồng hồ đồng bộ ở cả ba máy
[ĐẠT] 7. kubelet không mới hơn apiserver 1.36 và không cũ quá 3 minor
[ĐẠT] 8. đã chụp snapshot "sạch" của ba máy
[ĐẠT] 9. đề tài a: cụm cho đồ án SWP391 của nhóm
etcd: 1 thành viên (một trên mỗi control-plane), quorum 1, chịu mất tối đa 0 =&gt; mất cp1 là mất khả năng ghi của cả cụm
Tổng: 13 đạt, 0 lỗi, 0 cảnh báo =&gt; ĐẠT MỐC 0

== chay/cka-0-2-lab/ho-so-loi.yaml
[ĐẠT] 1. ba máy: 1 control-plane + 2 worker
[LỖI] 2. hostname trùng: ubuntu ở cp1+w1
[LỖI] 2. mac trùng: 52:54:00:aa:00:11 ở w1+w2
[ĐẠT] 2. productUuid khác nhau giữa các máy
[CẢNH BÁO] 2. máy cp1 có hostname "ubuntu" (nên đặt hostname = tên máy)
[CẢNH BÁO] 2. máy w1 có hostname "ubuntu" (nên đặt hostname = tên máy)
[LỖI] 3. cp1: control-plane cần &gt;= 2 CPU, đang 1
[LỖI] 3. w1: cần &gt;= 2 GiB RAM, đang cấp 1 GiB
[ĐẠT] 3. w2: 2 CPU, 2 GiB RAM
[LỖI] 4. ba máy KHÔNG cùng mạng con: cp1=192.168.64.10/24, w1=192.168.64.11/24, w2=192.168.65.12/24
[LỖI] 5. dải địa chỉ chồng nhau: mạng node đè podCIDR 192.168.0.0/16
[CẢNH BÁO] 6. w2: swap đang bật (4096 MiB) — kubelet mặc định không chạy khi còn swap; xử lý ở bài chuẩn bị node (2.1)
[CẢNH BÁO] 6. w2: đồng hồ chưa đồng bộ — lệch giờ làm chứng chỉ TLS bị từ chối oan
[LỖI] 7. lệch phiên bản: w1 (kubelet 1.37) mới hơn apiserver 1.36; w2 (kubelet 1.32) cũ hơn apiserver 1.36 quá 3 minor
[LỖI] 8. chưa chụp snapshot sạch — hỏng ở Chương 2 sẽ phải dựng lại từ đầu
[CẢNH BÁO] 9. đề tài c chưa có ghi chú 1 dòng
etcd: 1 thành viên (một trên mỗi control-plane), quorum 1, chịu mất tối đa 0 =&gt; mất cp1 là mất khả năng ghi của cả cụm
Tổng: 3 đạt, 8 lỗi, 5 cảnh báo =&gt; CHƯA ĐẠT MỐC 0</div>
<p>Read the report for the faulty dossier from top to bottom: the leading number is the check group. There are 8 ERROR lines and 5 WARNING lines — an ERROR blocks the milestone, a WARNING passes if you write the reason. The final <code>etcd:</code> line in each report is not a pass/fail check: it reminds you that a one-control-plane cluster has just ONE etcd member.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — filling in numbers to look good.</strong> The checker only reads a file: it cannot know whether you measured. If you edit the number in the YAML instead of fixing the machine, the report turns green while the machine stays broken — the same as "a green build does not mean the image runs": on 18/08/2026 cuongthai.com built with the wrong Dockerfile, and build, push and swap were all green while the API returned 502 for about seven minutes. How to avoid it: a dossier error is always fixed on the MACHINE (change the hostname, change the VM configuration), then run <code>preflight.sh</code> again and paste the new numbers.</p></div>
<h3>4. Error-reading exercise: the eight errors of the faulty dossier</h3>
<p>Before opening the solution, answer for each ERROR line above: is it a fault of the machine or of the file, and where do you fix it? Try fixing <code>ho-so-loi.yaml</code> (copy it to <code>ho-so-sua.yaml</code>) until the checker shows no ERROR. Three of them (duplicate hostname, duplicate MAC, IP in another subnet) are machine configuration faults on a real setup — which is why in a real dossier you must fix the machine rather than "fix the number".</p>
<h3>5. Starter code 3 — certificate expiry and a reminder</h3>
<p>Lesson 0.9 showed you a whole cluster expiring on one day. Here you write the missing part: an expiry alarm and a reminder date. The program builds a real toy PKI with openssl (CA 3650 days; apiserver, admin and super-admin certificates 365 days; the user <code>cuong</code> certificate 20 days), then asks "how many days are left" at three points in time.</p>
<pre><code class="language-javascript">// Build a toy PKI (real, with openssl, in tmp/cka02), then write an "expiry alarm": warn when a certificate has fewer than 30 days left.
// The 30-day threshold is the lesson's own choice, NOT a kubeadm threshold.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';

const T = 'tmp/cka02';
fs.rmSync(T, { recursive: true, force: true });
fs.mkdirSync(T, { recursive: true });
const ssl = (...a) =&gt; execFileSync('openssl', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const khoa = (p) =&gt; ssl('ecparam', '-name', 'prime256v1', '-genkey', '-noout', '-out', p);

khoa(T + '/ca.key');
ssl('req', '-x509', '-new', '-key', T + '/ca.key', '-subj', '/CN=kubernetes', '-days', '3650', '-out', T + '/ca.crt');
function la(ten, subj, ngay) {
  khoa(T + '/' + ten + '.key');
  ssl('req', '-new', '-key', T + '/' + ten + '.key', '-subj', subj, '-out', T + '/' + ten + '.csr');
  ssl('x509', '-req', '-in', T + '/' + ten + '.csr', '-CA', T + '/ca.crt', '-CAkey', T + '/ca.key', '-CAcreateserial', '-days', String(ngay), '-out', T + '/' + ten + '.crt');
}
la('apiserver', '/CN=kube-apiserver', 365);
// kubeadm &gt;= 1.29: admin.conf carries the group kubeadm:cluster-admins; only super-admin.conf (break-glass) still carries system:masters.
la('admin', '/O=kubeadm:cluster-admins/CN=kubernetes-admin', 365);
la('super-admin', '/O=system:masters/CN=kubernetes-super-admin', 365);
la('cuong', '/O=labflow-dev/CN=cuong', 20);

const NGAY = 86400;
const bay = Math.floor(Date.now() / 1000);
const hetHan = (f) =&gt; Math.floor(new Date(ssl('x509', '-in', T + '/' + f, '-noout', '-enddate').split('=')[1]).getTime() / 1000);
const iso = (s) =&gt; new Date(s * 1000).toISOString().slice(0, 10);
const trangThai = (conLai) =&gt; (conLai &lt;= 0 ? 'HẾT HẠN' : conLai &lt; 30 ? 'SẮP HẾT HẠN — gia hạn ngay' : 'ổn');

const ds = ['ca.crt', 'apiserver.crt', 'admin.crt', 'super-admin.crt', 'cuong.crt'];
console.log('subject của ba chứng chỉ client (CN = tên người dùng, O = nhóm — Kubernetes đọc hai trường này để phân quyền):');
for (const f of ['admin.crt', 'super-admin.crt', 'cuong.crt']) console.log('  ' + f + ': ' + ssl('x509', '-in', T + '/' + f, '-noout', '-subject'));
for (const [nhan, cong] of [['hôm nay', 0], ['sau 340 ngày', 340], ['sau 366 ngày', 366]]) {
  console.log('--- ' + nhan + ' (' + iso(bay + cong * NGAY) + ')');
  for (const f of ds) {
    const conLai = Math.floor((hetHan(f) - (bay + cong * NGAY)) / NGAY);
    console.log('  ' + f.padEnd(16) + 'hết hạn ' + iso(hetHan(f)) + '  còn ' + String(conLai).padStart(5) + ' ngày  ' + trangThai(conLai));
  }
}
const ngayDung = bay;
const nhac = ngayDung + (365 - 30) * NGAY;
console.log('--- lịch nhắc: dựng cụm ' + iso(ngayDung) + ' =&gt; đặt nhắc ' + iso(nhac) + ' (365 - 30 = 335 ngày sau), chứng chỉ lá đầu tiên hết hạn ' + iso(hetHan('admin.crt')));
const r = spawnSync('openssl', ['verify', '-attime', String(bay + 366 * NGAY), '-CAfile', T + '/ca.crt', T + '/apiserver.crt'], { encoding: 'utf8' });
console.log('--- openssl verify tại thời điểm sau 366 ngày (apiserver.crt): exit code ' + r.status);
console.log((r.stdout + r.stderr).trim());</code></pre>
<p class="note-ct">Measured on the authoring machine: openssl 4.1.0, run date 09/12/2026 — the dates in the output are the run date, yours will differ. macOS ships LibreSSL by default and may lack some flags (<code>-attime</code>, <code>-nameopt</code>): if you hit an error, use the Homebrew openssl or run it on your Ubuntu VM.</p>
<div class="out">subject của ba chứng chỉ client (CN = tên người dùng, O = nhóm — Kubernetes đọc hai trường này để phân quyền):
  admin.crt: subject=O=kubeadm:cluster-admins, CN=kubernetes-admin
  super-admin.crt: subject=O=system:masters, CN=kubernetes-super-admin
  cuong.crt: subject=O=labflow-dev, CN=cuong
--- hôm nay (2026-12-09)
  ca.crt          hết hạn 2036-12-06  còn  3650 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn   365 ngày  ổn
  admin.crt       hết hạn 2027-12-09  còn   365 ngày  ổn
  super-admin.crt hết hạn 2027-12-09  còn   365 ngày  ổn
  cuong.crt       hết hạn 2026-12-29  còn    20 ngày  SẮP HẾT HẠN — gia hạn ngay
--- sau 340 ngày (2027-11-14)
  ca.crt          hết hạn 2036-12-06  còn  3310 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  admin.crt       hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  super-admin.crt hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  cuong.crt       hết hạn 2026-12-29  còn  -320 ngày  HẾT HẠN
--- sau 366 ngày (2027-12-10)
  ca.crt          hết hạn 2036-12-06  còn  3284 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  admin.crt       hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  super-admin.crt hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  cuong.crt       hết hạn 2026-12-29  còn  -346 ngày  HẾT HẠN
--- lịch nhắc: dựng cụm 2026-12-09 =&gt; đặt nhắc 2027-11-09 (365 - 30 = 335 ngày sau), chứng chỉ lá đầu tiên hết hạn 2027-12-09
--- openssl verify tại thời điểm sau 366 ngày (apiserver.crt): exit code 2
CN=kube-apiserver
error 10 at 0 depth lookup: certificate has expired
error tmp/cka02/apiserver.crt: verification failed</div>
<p>Three things to read from the output. One: at "after 340 days" apiserver.crt, admin.crt and super-admin.crt all have 25 days left — all three alarm together, because they were created at the same moment. Two: the CA has thousands of days left, so the yearly worry is the LEAF certificates, not the CA. Three: the last lines are a real openssl error for an expired certificate; a real cluster says the equivalent through kubectl's x509 message. Reminder date = cluster build date + 335 days (365 minus a 30-day cushion) — the 30 is this lesson's choice; pick a bigger cushion if your team needs time to get a change approved.</p>
<h4>On a real kubeadm cluster: check and renew</h4><p>The expiry alarm above is a toy. On a kubeadm-built cluster you use two built-in commands (run on the control plane, root needed):</p><pre><code class="language-bash">sudo kubeadm certs check-expiration
sudo kubeadm certs renew all</code></pre><div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no kubeadm cluster) — on your cp1 you should see:</strong> <code>check-expiration</code> prints a table with the columns <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code>, <code>CERTIFICATE AUTHORITY</code>, <code>EXTERNALLY MANAGED</code>; right after the build the leaf certificates show about 364–365 days and the CAs about 9–10 years. <strong>Done when:</strong> you can read out the date the first certificate expires and compare it with this lesson's 335-day reminder.</p></div><ul><li><strong>After <code>renew all</code> you must restart the control-plane static pods</strong> (kube-apiserver, kube-controller-manager, kube-scheduler, etcd) before they load the new certificates — for example move the files in <code>/etc/kubernetes/manifests</code> out and back. <code>admin.conf</code> is reissued too: copy it to <code>~/.kube/config</code> again.</li><li><strong><code>kubeadm upgrade</code> renews automatically</strong> the certificates kubeadm manages (unless you turn it off with <code>--certificate-renewal=false</code>) — a cluster upgraded at least once a year almost never expires.</li><li><strong><code>kubelet.conf</code> rotates on its own:</strong> each node's kubelet client certificate is rotated by the kubelet itself (kubeadm enables this by default) and is not part of the control plane's <code>renew all</code>; checked more closely in Chapter 5.</li><li>Certificates signed by an external CA (<code>EXTERNALLY MANAGED</code> is <code>yes</code>) are not renewed by kubeadm.</li></ul>
<h3>6. Starter code 4 — authentication, authorization and etcd risk</h3>
<p>The last two small programs reuse the certificates from program 02; program 03 needs the <code>kubectl</code> binary installed — the client alone is enough, no cluster. Program 03 does two things. First: it asks <code>kubectl</code> to generate a Namespace, a RoleBinding and a ClusterRoleBinding with <code>--dry-run=client -o yaml</code>, and reads them back with js-yaml together with a hand-written Role. Second: it runs step 1 (certificate → identity, still valid?) and step 2 (RBAC) of a request's path, learned in 0.8. What is new compared with 0.8: a Role for the <code>pods/log</code> subresource, a RoleBinding that only works in its own namespace, an expired certificate stopped at step 1 — it never reaches RBAC — and two different kinds of admin certificate (<code>admin.crt</code> and <code>super-admin.crt</code>, see the note below the output).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Authentication</span><span class="lz-d">Lab: program 03 reads CN/O and checks certificate validity</span></div><div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Authorization</span><span class="lz-d">Lab: program 03 applies Role + RoleBinding + ClusterRoleBinding</span></div><div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Admission (mutating)</span><span class="lz-d">Not simulated in this lab; taught in Chapter 11</span></div><div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Schema validation</span><span class="lz-d">Not simulated in this lab</span></div><div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Admission (validating)</span><span class="lz-d">Not simulated in this lab; taught in Chapter 11</span></div><div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Write to etcd</span><span class="lz-d">Lab: program 04 shows when etcd refuses writes (lost quorum)</span></div></div>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-xem
  namespace: labflow-dev
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]</code></pre>
<p>Why is the Role hand-written? <code>kubectl create role … --dry-run=client</code> still asks a cluster for the API list to confirm the resource exists; on the authoring machine, with no cluster, it fails with a connection error (tried). On your cluster that command runs normally — and in the exam you always have a cluster.</p>
<pre><code class="language-javascript">// Step 1 (authentication) and step 2 (authorization) of a request's path, on the very certificates 02-pki-lich-nhac.mjs just built.
// Manifests: Namespace + RoleBinding generated by the kubectl client (--dry-run=client), Role written by hand (dev-xem-role.yaml).
// The ClusterRoleBinding kubeadm:cluster-admins is also generated by the kubectl client (kubeadm &gt;= 1.29 binds this group to the ClusterRole cluster-admin).
// Run AFTER 02-pki-lich-nhac.mjs (needs tmp/cka02/*.crt).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const T = 'tmp/cka02';
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const kubectl = (...a) =&gt; execFileSync('kubectl', a, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });
console.log('kubectl client: ' + JSON.parse(kubectl('version', '--client', '-o', 'json')).clientVersion.gitVersion + ' (chỉ client, không có cụm)');

fs.writeFileSync(T + '/ns.yaml', kubectl('create', 'namespace', 'labflow-dev', '--dry-run=client', '-o', 'yaml'));
fs.writeFileSync(T + '/rb.yaml', kubectl('create', 'rolebinding', 'cuong-dev-xem', '--role=dev-xem', '--user=cuong', '-n', 'labflow-dev', '--dry-run=client', '-o', 'yaml'));
fs.writeFileSync(T + '/crb.yaml', kubectl('create', 'clusterrolebinding', 'kubeadm:cluster-admins', '--clusterrole=cluster-admin', '--group=kubeadm:cluster-admins', '--dry-run=client', '-o', 'yaml'));
const tai = [T + '/ns.yaml', 'chay/cka-0-2-lab/dev-xem-role.yaml', T + '/rb.yaml', T + '/crb.yaml'];
const docs = tai.map((f) =&gt; yaml.load(fs.readFileSync(f, 'utf8')));
for (const d of docs) console.log('đọc lại bằng js-yaml: ' + d.apiVersion + ' ' + d.kind + '/' + d.metadata.name);
console.log('--- tệp rb.yaml do kubectl sinh:');
console.log(fs.readFileSync(T + '/rb.yaml', 'utf8').trim());
console.log('--- tệp crb.yaml do kubectl sinh:');
console.log(fs.readFileSync(T + '/crb.yaml', 'utf8').trim());
const [, role, rb, crb] = docs;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (mặc định từ chối, quyền chỉ cộng thêm, RoleBinding chỉ có hiệu lực trong namespace của nó, nhóm system:masters là siêu quyền gắn cứng, không cần binding; nhóm kubeadm:cluster-admins của admin.conf phải có ClusterRoleBinding tới cluster-admin). Bỏ qua: admission, mọi ClusterRole ngoài cluster-admin, aggregation, bắt tay TLS thật.');

// step 1: client certificate -&gt; identity (CN = user, O = group); the certificate must still be valid at call time
const NGAY = 86400;
function danhTinh(f, saoNgay) {
  const v = spawnSync('openssl', ['verify', '-attime', String(Math.floor(Date.now() / 1000) + saoNgay * NGAY), '-CAfile', T + '/ca.crt', f], { encoding: 'utf8' });
  if (v.status !== 0) return { loi: (v.stdout + v.stderr).split('&#92;n').find((d) =&gt; d.startsWith('error ')) };
  const s = execFileSync('openssl', ['x509', '-in', f, '-noout', '-subject', '-nameopt', 'multiline'], { encoding: 'utf8' });
  const lay = (k) =&gt; [...s.matchAll(new RegExp('^ *' + k + ' *= *(.+)$', 'gm'))].map((m) =&gt; m[1].trim());
  return { user: lay('commonName')[0], groups: lay('organizationName') };
}
// step 2: RBAC
function choPhep(id, req) {
  if (id.groups.includes('system:masters')) return 'ALLOW (nhóm system:masters, gắn cứng)';
  if (crb.subjects.some((s) =&gt; s.kind === 'Group' &amp;&amp; id.groups.includes(s.name))) return 'ALLOW (ClusterRoleBinding ' + crb.metadata.name + ' -&gt; ' + crb.roleRef.name + ')';
  if (rb.metadata.namespace !== req.ns) return 'DENY (RoleBinding nằm ở namespace ' + rb.metadata.namespace + ')';
  const khop = rb.subjects.some((s) =&gt; s.kind === 'User' &amp;&amp; s.name === id.user);
  if (!khop) return 'DENY (không có binding cho ' + id.user + ')';
  const r = role.rules.find((x) =&gt; x.apiGroups.includes(req.group) &amp;&amp; x.resources.includes(req.resource) &amp;&amp; x.verbs.includes(req.verb));
  return r ? 'ALLOW (Role ' + role.metadata.name + ')' : 'DENY (Role ' + role.metadata.name + ' không có quy tắc này)';
}
const ca = [
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods/log', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'delete', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods', ns: 'default' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'secrets', ns: 'labflow-dev' }],
  ['cuong.crt', 30, { verb: 'get', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['admin.crt', 0, { verb: 'delete', group: '', resource: 'nodes', ns: '' }],
  ['super-admin.crt', 0, { verb: 'delete', group: '', resource: 'nodes', ns: '' }],
];
for (const [f, sau, q] of ca) {
  const id = danhTinh(T + '/' + f, sau);
  const dau = f.padEnd(16) + ('+' + sau + 'd').padEnd(5) + q.verb.padEnd(7) + q.resource.padEnd(9) + 'ns=' + (q.ns || '-').padEnd(12);
  if (id.loi) console.log(dau + 'bước 1 TỪ CHỐI (' + id.loi + ') — không tới được bước 2');
  else console.log(dau + 'user=' + id.user + ' groups=[' + id.groups.join(',') + '] =&gt; ' + choPhep(id, q));
}</code></pre>
<div class="out">kubectl client: v1.34.1 (chỉ client, không có cụm)
đọc lại bằng js-yaml: v1 Namespace/labflow-dev
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 Role/dev-xem
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 RoleBinding/cuong-dev-xem
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 ClusterRoleBinding/kubeadm:cluster-admins
--- tệp rb.yaml do kubectl sinh:
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: cuong-dev-xem
  namespace: labflow-dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-xem
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: User
  name: cuong
--- tệp crb.yaml do kubectl sinh:
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: kubeadm:cluster-admins
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: kubeadm:cluster-admins
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (mặc định từ chối, quyền chỉ cộng thêm, RoleBinding chỉ có hiệu lực trong namespace của nó, nhóm system:masters là siêu quyền gắn cứng, không cần binding; nhóm kubeadm:cluster-admins của admin.conf phải có ClusterRoleBinding tới cluster-admin). Bỏ qua: admission, mọi ClusterRole ngoài cluster-admin, aggregation, bắt tay TLS thật.
cuong.crt       +0d  get    pods     ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; ALLOW (Role dev-xem)
cuong.crt       +0d  get    pods/log ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; ALLOW (Role dev-xem)
cuong.crt       +0d  delete pods     ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; DENY (Role dev-xem không có quy tắc này)
cuong.crt       +0d  get    pods     ns=default     user=cuong groups=[labflow-dev] =&gt; DENY (RoleBinding nằm ở namespace labflow-dev)
cuong.crt       +0d  get    secrets  ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; DENY (Role dev-xem không có quy tắc này)
cuong.crt       +30d get    pods     ns=labflow-dev bước 1 TỪ CHỐI (error 10 at 0 depth lookup: certificate has expired) — không tới được bước 2
admin.crt       +0d  delete nodes    ns=-           user=kubernetes-admin groups=[kubeadm:cluster-admins] =&gt; ALLOW (ClusterRoleBinding kubeadm:cluster-admins -&gt; cluster-admin)
super-admin.crt +0d  delete nodes    ns=-           user=kubernetes-super-admin groups=[system:masters] =&gt; ALLOW (nhóm system:masters, gắn cứng)</div>
<div class="callout warn"><p><strong>Note — the admin model since kubeadm 1.29 (the course's target cluster is 1.36).</strong> <code>admin.conf</code> no longer carries the group <code>system:masters</code>: its certificate has <code>O=kubeadm:cluster-admins</code>, and the full power comes from a ClusterRoleBinding (<code>kubeadm:cluster-admins</code> → ClusterRole <code>cluster-admin</code>) — so it can be revoked by deleting the binding. The group <code>system:masters</code> now lives only in <code>super-admin.conf</code> (the "break glass" file on the control plane): the API server hard-wires full power for that group and bypasses RBAC, so there is no binding to delete. The output above simulates exactly that: <code>admin.crt</code> is allowed through the ClusterRoleBinding, <code>super-admin.crt</code> through <code>system:masters</code>. Older documents and lessons often teach "admin.conf = system:masters": that is the pre-1.29 model.</p></div>
<p>Program 04 reads the sample dossier itself and tries switching off every combination of VMs:</p>
<pre><code class="language-javascript">// Risk report for the dossier: switch off each combination of VMs — can the cluster still be written to, is there still room for application pods?
// Rule: etcd needs a majority of members (quorum = integer part of n/2, plus 1) — kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/
// A kubeadm control plane has the taint node-role.kubernetes.io/control-plane:NoSchedule by default, so application pods run on workers only.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — chỉ đếm thành viên etcd còn sống và worker còn sống. Bỏ qua: bầu leader, thời gian chờ node NotReady, mạng, đĩa.');
const h = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const ten = h.nodes.map((n) =&gt; n.name);
const cp = new Set(h.nodes.filter((n) =&gt; n.vai === 'control-plane').map((n) =&gt; n.name));
const soEtcd = cp.size, quorum = Math.floor(soEtcd / 2) + 1;
console.log('etcd có ' + soEtcd + ' thành viên, quorum ' + quorum);
console.log('máy tắt'.padEnd(14) + 'ghi được vào cụm?'.padEnd(22) + 'worker còn chạy');
for (let mask = 1; mask &lt; 2 ** ten.length; mask++) {
  const tat = ten.filter((_, i) =&gt; mask &amp; (1 &lt;&lt; i));
  const etcdSong = [...cp].filter((n) =&gt; !tat.includes(n)).length;
  const workerSong = h.nodes.filter((n) =&gt; n.vai === 'worker' &amp;&amp; !tat.includes(n.name)).length;
  console.log(tat.join('+').padEnd(14) + (etcdSong &gt;= quorum ? 'có' : 'KHÔNG (mất quorum)').padEnd(22) + workerSong + (workerSong === 0 ? ' =&gt; không còn chỗ chạy pod ứng dụng' : ''));
}
console.log('--- giả định: nếu dựng 3 control-plane (hồ sơ khác, cần thêm RAM)');
const quorum3 = 2;
for (const song of [3, 2, 1]) console.log('còn ' + song + '/3 control-plane: ' + (song &gt;= quorum3 ? 'ghi được' : 'KHÔNG ghi được'));</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chỉ đếm thành viên etcd còn sống và worker còn sống. Bỏ qua: bầu leader, thời gian chờ node NotReady, mạng, đĩa.
etcd có 1 thành viên, quorum 1
máy tắt       ghi được vào cụm?     worker còn chạy
cp1           KHÔNG (mất quorum)    2
w1            có                    1
cp1+w1        KHÔNG (mất quorum)    1
w2            có                    1
cp1+w2        KHÔNG (mất quorum)    1
w1+w2         có                    0 =&gt; không còn chỗ chạy pod ứng dụng
cp1+w1+w2     KHÔNG (mất quorum)    0 =&gt; không còn chỗ chạy pod ứng dụng
--- giả định: nếu dựng 3 control-plane (hồ sơ khác, cần thêm RAM)
còn 3/3 control-plane: ghi được
còn 2/3 control-plane: ghi được
còn 1/3 control-plane: KHÔNG ghi được</div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">cp1 off</span><span class="lz-v">etcd (1 member) loses quorum ⇒ no writes; kubectl cannot change anything; containers already running on the workers keep running, but nothing can be created, changed or moved to another machine</span></div><div class="lz-layer"><span class="lz-k">w1 or w2 off</span><span class="lz-v">the cluster still accepts writes; the node turns <code>NotReady</code>, and after a default wait of ~5 minutes (<code>tolerationSeconds=300</code>) Pods managed by a Deployment/ReplicaSet are recreated on the other machine (if it has room); bare Pods (no controller) are simply lost</span></div><div class="lz-layer"><span class="lz-k">w1 + w2 off</span><span class="lz-v">writes still work but there is nowhere to run application pods (the control plane is tainted by default)</span></div><div class="lz-layer"><span class="lz-k">Rescue</span><span class="lz-v">VM snapshot (fast, loses data after the snapshot) → etcd backup (Chapter 4) → a second/third control plane (Chapter 2)</span></div></div>
<p>Look at the lower half of the 04 output: with three control planes (hypothetical), losing one machine still allows writes, losing two does not. Adding exactly ONE control plane (making two) rescues nothing — two members need a quorum of 2, which tolerates zero losses. Lesson 0.8 said the member count should be odd; here you see it in your own dossier. Raft in more depth comes in the <a href="/courses/distributed-systems">distributed-systems</a> course.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — trusting a "simulation" table like kubectl output.</strong> Outputs 01–04 are computed by the lesson's programs from rules in the documentation; there is no real Kubernetes, no real etcd, no real TLS. They exist to UNDERSTAND the rules and catch dossier errors early. From Chapter 2, when a real cluster runs, every conclusion must be re-checked with <code>kubectl</code> and <code>kubeadm certs check-expiration</code> on your own cluster — if the two disagree, trust the real cluster and fix the simulation.</p></div>
<h3>7. 💡 Hints — three levels, read in order</h3>
<p>Try first. Only when stuck read hint 1, then 2, then 3 (these are not collapsible blocks; discipline yourself to stop).</p>
<h4>Hint 1 — a way of thinking</h4><p>Read each ERROR line. The leading number is the check group, the sentence after it says which rule you broke. Ask: if this were a real machine, which command would I type on it, or what would I change in the VM software?</p>
<h4>Hint 2 — sort them</h4><p>The eight errors fall into three kinds: (a) identity — hostname, MAC; (b) resources and network — CPU, RAM, subnet, overlapping address ranges; (c) process — planned versions and the snapshot. Kind (c) is fixed by a decision of yours, kinds (a) and (b) are fixed on the machine and measured again.</p>
<h4>Hint 3 — almost the solution</h4><p>Hostname: <code>hostnamectl set-hostname</code> on each machine. A duplicate MAC usually comes from copying a VM disk: create the machine from the base image instead of copying. Overlapping ranges: keep <code>podCIDR</code> at 10.244.0.0/16. Versions: every kubelet must be NO newer than the apiserver and no more than three minors older.</p>
<h3>8. CKA-style tasks (practice — not a leaked real exam)</h3>
<p><strong>Task 1 (3 minutes):</strong> on cp1, write exactly one line into <code>/tmp/node-info.txt</code> with three space-separated fields: the hostname, the CPU count, and the RAM in MiB that <code>free -m</code> sees. <strong>Task 2 (4 minutes):</strong> without creating anything on the cluster, produce <code>/tmp/rb.yaml</code> as a RoleBinding named <code>cuong-dev-xem</code> in the namespace <code>labflow-dev</code>, binding the Role <code>dev-xem</code> to the user <code>cuong</code>.</p>
<p>Solution as commands (read after you tried):</p>
<pre><code class="language-bash">echo "$(hostname) $(nproc) $(free -m | awk '/^Mem:/ {print $2}')" &gt; /tmp/node-info.txt
cat /tmp/node-info.txt

kubectl create rolebinding cuong-dev-xem --role=dev-xem --user=cuong -n labflow-dev --dry-run=client -o yaml &gt; /tmp/rb.yaml
cat /tmp/rb.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no Linux VM) — on your cp1 you should see:</strong> <code>/tmp/node-info.txt</code> holds exactly one line of three fields, for example the machine name, a CPU count and a MiB figure; <code>/tmp/rb.yaml</code> has <code>kind: RoleBinding</code>, <code>namespace: labflow-dev</code>, a <code>roleRef</code> pointing at the Role <code>dev-xem</code> and a <code>subjects</code> entry for the user <code>cuong</code>. <strong>Done when:</strong> <code>awk 'NF==3' /tmp/node-info.txt</code> prints that same line, and <code>grep -c cuong /tmp/rb.yaml</code> prints a number greater than 0. The kubectl-client generation of the RoleBinding was run for real in program 03 above (same command, kubectl v1.34.1).</p></div>
<p>Once you have a real cluster (from Chapter 2), verify the authorization part on the cluster itself:</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev
kubectl apply -f dev-xem-role.yaml -f /tmp/rb.yaml
kubectl auth can-i get pods --as cuong -n labflow-dev
kubectl auth can-i delete pods --as cuong -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your cluster you should see:</strong> the first <code>can-i</code> prints <code>yes</code>, the second prints <code>no</code> — the same as the first and third verdicts of output 03. <strong>Done when:</strong> both answers match the simulation; if they differ, the simulation is wrong, not the cluster.</p></div>
<h3>9. Grading rubric (10 points in total)</h3>
<table><thead><tr><th>Criterion</th><th>Points</th><th>Met when</th></tr></thead><tbody><tr><td>Dossier measured from real machines</td><td>2</td><td>All three machines; numbers come from <code>preflight.sh</code>, MACs and hostnames differ</td></tr><tr><td>Checker clean of errors</td><td>3</td><td>No ERROR left; each WARNING has one reason sentence in the README</td></tr><tr><td>Reading the sample faults</td><td>1</td><td>You correctly explain whether each of the 8 errors of <code>ho-so-loi.yaml</code> is a machine fault or a file fault</td></tr><tr><td>Certificate reminder</td><td>1</td><td>Reminder date = cluster build date + 335 days, written in the README</td></tr><tr><td>etcd risk report</td><td>1</td><td><code>docs/rui-ro-moc0.md</code> states: cp1 lost ⇒ no writes; the three-tier rescue</td></tr><tr><td>Two CKA-style tasks</td><td>1</td><td>Both meet their check within the suggested time</td></tr><tr><td>Git and README</td><td>1</td><td>The repo has tag <code>moc-0</code>, the README lists the files and how to rerun</td></tr></tbody></table>
<h3>10. For cuongthai.com: one VPS, no cluster — where does this dossier live?</h3>
<p>cuongthai.com has no "three machines that must share one control plane": one 6 GB VPS, Docker Compose, the script <code>deploy-nha.sh</code>. So there is no overlapping CIDR, no kubelet skew, no quorum. But the spirit of "check the machine before touching it" is real there: on 18/08/2026 a deploy died midway with <code>no space left on device</code> when the VPS disk dropped to 1.8 GB during the Next.js build; earlier, the build cache had once grown to 7.6 GB on the very disk holding PostgreSQL. The weekly disk-cleanup job and moving the build to the home machine are how the team answered — and one <code>df</code> line at the top of a deploy script is cuongthai.com's "small preflight". One VPS + a script is still enough. A YAML dossier and a checker only pay off when MANY machines must agree on configuration, several people build clusters, or a client demands a handover record.</p>
<h3>11. How it is done at a company</h3>
<ul><li><strong>The dossier lives in Git next to the infrastructure code.</strong> Machines are built by Terraform/Ansible (covered in depth in the <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> course); the readiness check runs as a pipeline step and its result is attached to the change request.</li><li><strong>Self-hosting clients (banks, telecoms — said qualitatively):</strong> machines and address ranges are provided by the client's infrastructure team. Receiving the machines means running the checks and writing a record; the Pod/Service ranges must be requested so they do not overlap the client's internal network.</li><li><strong>The intern in week one:</strong> usually does not touch a live cluster; suitable work is read-only checks, recording the results and reading runbooks. A report like "three machines, nine check groups, two warnings with reasons" is what a mentor likes to receive.</li><li><strong>The calendar belongs to the team, not one person:</strong> the certificate renewal date and the upgrade schedule (each minor release is patched for about a year) sit in a shared calendar or a recurring ticket.</li><li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and etcd, so check groups 6–7 and the etcd risk nearly vanish; what remains — address ranges that do not overlap the VPC, add-on versions, node sizes — is still the team's job.</li></ul>
<h3>12. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher):</strong> "What do you check on a machine before running <code>kubeadm init</code>?" <em>Model answer:</em> minimum CPU and RAM, unique hostname/MAC, swap, clock sync, the machines can reach each other, Pod/Service ranges that do not overlap the machine network. <em>Follow-up:</em> "Why must hostnames differ?" — the node name defaults to the hostname, so two nodes with one name collide. <em>Common wrong answer:</em> only "install kubeadm and kubelet", saying nothing about checks.</p><p><strong>Question 2 (intern/fresher):</strong> "Can a kubelet 1.37 join a cluster whose apiserver is 1.36?" <em>Model answer:</em> no — a kubelet must not be newer than the apiserver, and may be at most three minor versions older. <em>Follow-up:</em> "In what order do you upgrade?" — control plane first, nodes after. <em>Common wrong answer:</em> getting the direction backwards (thinking a newer node is "safer").</p><p><strong>Question 3 (1–2 years):</strong> "A cluster has one control plane and one etcd member: if you switch the control plane off, do Pods on the workers die?" <em>Model answer:</em> containers already running on the workers keep running (the kubelet keeps them) but the cluster cannot write: nothing is created, changed, or moved to another machine. <em>Follow-up:</em> "And if you switch off a worker, what happens to its Pods?" — the node turns <code>NotReady</code>; after the default ~5-minute wait (<code>tolerationSeconds=300</code>) the cluster evicts the Pods, and only those managed by a Deployment/ReplicaSet are recreated on the other machine; bare Pods are lost. Then: "Is adding one more control plane better?" — no, two members need a quorum of two and tolerate no loss; you need three. <em>Common wrong answer:</em> "more machines are always safer".</p><p><strong>Question 4 (3+ years):</strong> "How do you manage certificate expiry for twenty clusters?" <em>Model answer:</em> never from memory: check expiry with <code>kubeadm certs check-expiration</code> (read the <code>RESIDUAL TIME</code> column), turn expiry into a metric with an alert, upgrade on schedule because <code>kubeadm upgrade</code> renews certificates, and when renewing by hand with <code>kubeadm certs renew all</code> restart the control-plane static pods, remembering that kubelet.conf rotates separately, and rehearse renewal on a test cluster. <em>Follow-up:</em> "How is an expiring CA different from a leaf certificate?" — the CA lives far longer by default, but dealing with its expiry is heavier and needs its own plan. <em>Common wrong answer:</em> remembering only client certificates and forgetting serving certificates.</p>
<h3>13. 🚀 Stretch challenges</h3>
<ul><li>Add check group 10 to the checker: <code>preflight.sh</code> also prints the result of <code>nc -z</code> to port 6443 of cp1 from w1 and w2; the checker reports an ERROR if a machine cannot reach it.</li><li>Write a GitHub Actions workflow that runs <code>01-cham-moc0.mjs</code> on <code>ho-so-moc0.yaml</code> on every push and fails the build while any ERROR remains (the way cuongthai.com uses Actions for lint/typecheck).</li><li>Extend program 02 to read the real <code>.crt</code> files in <code>/etc/kubernetes/pki</code> after you build the cluster in Chapter 2.</li><li>Predict, then verify: if cp1 has 2 CPUs but only 1 GiB of RAM, which check group catches it and what will the report line say?</li></ul>
<h3>🛠 Project milestone 0 — the three machines of the LabFlow cluster are ready</h3>
<p>This milestone applies to the topic you registered in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (introduced in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">0.8</a>). The three machines do not change with the topic; the topic only changes what you add to the dossier. A self-chosen topic follows the same requirements plus 2–3 sentences: who the cluster serves.</p>
<h4>✅ Required for the milestone</h4><ol><li>A folder <code>labflow-cluster/moc0/</code> in Git holding: <code>ho-so-moc0.yaml</code> (real measurements), <code>preflight.sh</code>, <code>01-cham-moc0.mjs</code>, <code>README.md</code>, <code>docs/rui-ro-moc0.md</code>.</li><li>The checker report for your dossier prints <code>ĐẠT MỐC 0</code> ("milestone 0 passed"); every WARNING has a reason in the README.</li><li>The README records the certificate-renewal reminder date (cluster build date + 335 days) — update it when you really run <code>kubeadm init</code> in Chapter 2.</li><li>The <code>deTai</code> field holds the topic code (a–e) and one note line following the table below.</li><li>A clean snapshot of the three machines has been taken and <code>daChupSnapshot: true</code>.</li></ol>
<h4>⭐ Stretch (optional)</h4><ul><li>A second dossier for a three-control-plane plan (needs more RAM) and a comparison of the two risk tables.</li></ul>
<h4>🧭 What this milestone means for each topic</h4>
<table><thead><tr><th>Topic</th><th>What you add to the dossier</th></tr></thead><tbody><tr><td>(a) Cluster for your team's SWP391 project</td><td>Team name and the number of members who need their own kubeconfig (used in Chapter 5)</td></tr><tr><td>(b) A "pretend bank" cluster</td><td>List the pretend sensitive data that will live in Secrets (Secret encryption in Chapter 5)</td></tr><tr><td>(c) Two teams with quotas and default-deny NetworkPolicy</td><td>The two team names and two planned namespaces (quotas in Chapter 8)</td></tr><tr><td>(d) A cluster with a pretend GPU node for AI work</td><td>Pick w2 as the "pretend GPU machine" in the note (taint/affinity in Chapter 7)</td></tr><tr><td>(e) Self-chosen</td><td>2–3 sentences: who the cluster serves, and what you will prove in each project phase</td></tr></tbody></table>
<div class="callout ok"><p><strong>🎯 Done when</strong></p><ul><li>The checker report for your <code>ho-so-moc0.yaml</code> prints <code>ĐẠT MỐC 0</code> and the dossier was measured by <code>preflight.sh</code>, not the sample numbers.</li><li>The README holds the certificate-renewal reminder date and a reason for each WARNING.</li><li><code>docs/rui-ro-moc0.md</code> states: with cp1 lost the cluster accepts no writes, and the three rescue tiers.</li><li>The repo has the tag <code>moc-0</code>.</li></ul></div>
<h4>📤 Submit</h4><ul><li>repository link + tag <code>moc-0</code></li><li>a screenshot of the checker report with the <code>ĐẠT MỐC 0</code> line</li></ul><p>Paste the repository link (and the tag that completes this milestone) into the submission box below this lesson, tick the "Done when" items, then mark the milestone as done. Chapter 1 starts opening the cluster up: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-3-quiz">take the chapter 0 quiz (0.3)</a> before you move on.</p>
<h3>✅ Reference solution (read only after you finished)</h3>
<p>The eight errors of <code>ho-so-loi.yaml</code>, their kind and the fix on a real machine:</p>
<table><thead><tr><th>#</th><th>Error</th><th>Kind</th><th>Where to fix</th></tr></thead><tbody><tr><td>1</td><td>duplicate hostname (<code>ubuntu</code> on cp1 and w1)</td><td>Machine</td><td><code>sudo hostnamectl set-hostname cp1</code> (and <code>w1</code>), measure again</td></tr><tr><td>2</td><td>duplicate MAC between w1 and w2</td><td>Machine</td><td>Recreate the machine from the base image instead of copying the disk; measure again</td></tr><tr><td>3</td><td>cp1 has only 1 CPU</td><td>Machine</td><td>Change the VM configuration to at least 2 CPUs (section 4 of lesson 0.1)</td></tr><tr><td>4</td><td>w1 allocated 1 GiB of RAM</td><td>Machine</td><td>Change the VM configuration to at least 2 GiB</td></tr><tr><td>5</td><td>w2 on another subnet (192.168.65.x)</td><td>Machine</td><td>Set an IP in the same range as cp1 and w1</td></tr><tr><td>6</td><td>podCIDR 192.168.0.0/16 overlaps the node network</td><td>Decision</td><td>Change <code>podCIDR</code> to 10.244.0.0/16 (also the value that goes into the kubeadm configuration in Chapter 2)</td></tr><tr><td>7</td><td>version skew: w1 newer than the apiserver, w2 more than 3 minors older</td><td>Decision</td><td>Pick one version for the cluster; kubelets on the same minor or at most 3 older</td></tr><tr><td>8</td><td>no clean snapshot yet</td><td>Process</td><td>Snapshot the three machines, then set <code>daChupSnapshot: true</code></td></tr></tbody></table>
<p>After the fixes your dossier will look like <code>ho-so-mau.yaml</code> in the faulty fields, and the report for the sample dossier in section 3 is the shape you want: 13 PASS lines, 0 errors, 0 warnings. A model for <code>docs/rui-ro-moc0.md</code> (rewrite it in your own words):</p>
<pre><code class="language-text">labflow-cluster/moc0/
  ho-so-moc0.yaml
  preflight.sh
  01-cham-moc0.mjs
  README.md              # renewal reminder date + reason for each WARNING
  docs/rui-ro-moc0.md    # cp1 off =&gt; no writes; rescue: VM snapshot -&gt; etcd backup (Ch.4) -&gt; more control planes</code></pre>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Create the folder <code>labflow-cluster/moc0</code>, run <code>npm init -y</code> and <code>npm install js-yaml@4</code>; save <code>01-cham-moc0.mjs</code>, <code>ho-so-mau.yaml</code>, <code>ho-so-loi.yaml</code> and run the checker on both dossiers.</li><li>Count the ERROR and WARNING lines of the faulty dossier; compare with the 8 and 5 in section 3.</li><li>Fix the first three errors in a copy of the faulty dossier and run again: the ERROR count must drop by exactly 3 (if a fix spawns another line, write down why).</li><li>On cp1 run <code>bash preflight.sh</code> and paste the nine lines into the cp1 block of your dossier.</li></ol><p><strong>Done when:</strong> the sample dossier prints <code>ĐẠT MỐC 0</code>, the faulty one prints <code>CHƯA ĐẠT MỐC 0</code> ("milestone 0 not passed") and you can explain why, and <code>preflight.sh</code> prints all nine lines on cp1.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid"><div class="kv"><span class="k">preflight</span><span class="v">A read-only check run before building the cluster to catch machine faults early.</span></div><div class="kv"><span class="k">readiness dossier</span><span class="v">A YAML file with each machine's real measurements, the input of the checker.</span></div><div class="kv"><span class="k">overlapping CIDR</span><span class="v">Two address ranges sharing some addresses; node, Pod and Service ranges must stay apart.</span></div><div class="kv"><span class="k">quorum</span><span class="v">A majority of etcd members; below it the cluster cannot accept writes.</span></div><div class="kv"><span class="k">version skew</span><span class="v">The version gap between components; a kubelet must not be newer than the apiserver.</span></div><div class="kv"><span class="k">CN and O (common name, organization)</span><span class="v">Two subject fields of a client certificate: Kubernetes reads CN as the user and O as the group.</span></div><div class="kv"><span class="k">Role / RoleBinding</span><span class="v">A Role lists permissions inside a namespace; a RoleBinding attaches them to a user or group.</span></div><div class="kv"><span class="k">kubelet</span><span class="v">The program on every node that takes work from the control plane and starts containers.</span></div><div class="kv"><span class="k">apiserver</span><span class="v">The cluster's single front door: every kubectl command and every component calls through it.</span></div><div class="kv"><span class="k">taint</span><span class="v">A mark on a node that keeps ordinary Pods off unless they declare they tolerate it; a kubeadm control plane carries one by default.</span></div><div class="kv"><span class="k">subresource</span><span class="v">A part of a resource with its own permission, e.g. pods/log is separate from pods.</span></div><div class="kv"><span class="k">VM snapshot</span><span class="v">A fast restore point of a whole virtual machine, different from the cluster's etcd backup.</span></div></div>
<h3>📌 Summary</h3>
<ul><li>Milestone 0 is not "machines installed" but a MEASURED dossier proving the three machines are fit to build a cluster.</li><li>Fix dossier errors on the machine and measure again; editing numbers in the YAML only gives a false green report.</li><li>Node, Pod and Service ranges must not overlap; a kubelet must not be newer than the apiserver.</li><li>All leaf certificates expire at nearly the same moment: set a reminder 335 days after the build, do not rely on memory.</li><li>A one-control-plane cluster has one etcd member: losing cp1 means losing the ability to write; rescue with a VM snapshot, an etcd backup, then more control planes.</li><li>Outputs 01–04 are simulations from the documentation; once a real cluster exists, trust the real cluster.</li></ul>
<h3>📚 Further reading</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Official page: machine requirements, the Pod network range and the kubeadm init steps — compare with the checker's groups.</span></span></a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The skew rules check group 7 applies; read the official table before choosing the cluster version.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">The list of certificates and files in /etc/kubernetes/pki — the base for program 02 and Chapter 5.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener"><span class="lc-ico">🛂</span><span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">The Role/RoleBinding rules program 03 simulates, including subresources such as pods/log.</span></span></a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.2 · Lab + Mốc dự án 0</span>
<h2>Hồ sơ sẵn sàng: chứng minh ba máy của bạn đủ điều kiện trước khi dựng cụm</h2>
<p class="lead">Bài này gom mọi thứ của chương 0 vào một việc nộp được: đo ba máy ảo bằng một script, điền hồ sơ YAML, để một bộ chấm chạy thật tìm lỗi (CIDR đè nhau, lệch phiên bản, hostname trùng…), đặt lịch nhắc chứng chỉ và đọc ra rủi ro của cụm chỉ có một control plane. Xong bài, bạn có Mốc dự án 0 của cụm LabFlow trong Git.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-0-2-lab/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-0-2-lab/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">bài 0.1</a> (dựng ba máy ảo cp1, w1, w2 và kế hoạch mạng), <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">bài 0.8</a> (đường đi của một request, thẻ ra vào hết hạn sau một năm, quorum, lệch phiên bản) và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">bài 0.9</a> (bốn ngày đen của cụm tự quản trị). Bài này KHÔNG giảng lại: mỗi ý đó trở thành một phép kiểm chạy được. Phần "kubectl, Pod, Deployment" đã học ở khoá kubernetes (xem <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>) cũng không nhắc lại.</p></div>
<h3>1. Đề bài: tuần đầu thực tập, một ticket</h3>
<p class="note-ct">Tình huống minh hoạ (không phải sự việc có thật): anh mentor ở dự án khách hàng tự host Kubernetes giao ticket cho thực tập sinh DevOps — "Trước khi anh cho chạy <code>kubeadm init</code>, em nộp hồ sơ sẵn sàng của ba máy lab. Số liệu phải ĐO từ máy, không điền theo trí nhớ. Bộ chấm còn lỗi thì chưa động vào cụm." Đây đúng là kiểu việc intern tuần đầu hay được giao: chạy kiểm tra chỉ-đọc, báo cáo, chưa chạm vào hệ thống đang sống.</p>
<p>Bạn sẽ làm sáu việc. Mỗi việc ứng với một ý của chương 0:</p>
<table><thead><tr><th>Bài</th><th>Ý đã học</th><th>Phép kiểm trong lab này</th></tr></thead><tbody><tr><td>0.1</td><td>Ba máy đủ CPU/RAM, mạng không đè dải địa chỉ</td><td>Bộ chấm <code>01</code>, nhóm kiểm 1–6</td></tr><tr><td>0.8</td><td>Request qua xác thực rồi phân quyền; CN và O của chứng chỉ client</td><td>Chương trình <code>03</code></td></tr><tr><td>0.8</td><td>Chứng chỉ hết hạn sau một năm</td><td>Chương trình <code>02</code> + lịch nhắc</td></tr><tr><td>0.8</td><td>Quorum của etcd</td><td>Chương trình <code>04</code> + báo cáo rủi ro</td></tr><tr><td>0.8</td><td>Lệch phiên bản giữa kubelet và apiserver</td><td>Bộ chấm <code>01</code>, nhóm kiểm 7</td></tr><tr><td>0.9</td><td>Mất etcd mà không có bản sao</td><td>Snapshot sạch của ba máy (nhóm kiểm 8) — bản sao etcd thật học ở Chương 4</td></tr></tbody></table>
<div class="callout ok"><p><strong>Sáu từ sẽ gặp ngay ở bộ chấm:</strong> <code>kubelet</code> là chương trình chạy trên MỖI node, nhận việc từ control plane rồi khởi chạy container; <code>apiserver</code> (kube-apiserver) là cửa duy nhất của cụm — mọi lệnh <code>kubectl</code> đều đi qua nó; <code>podCIDR</code> là dải địa chỉ IP dành cho các Pod; <code>taint</code> là "vết đánh dấu" trên node để Pod thường không được xếp vào, trừ Pod khai báo chịu được nó; <code>subresource</code> là phần con của một tài nguyên có quyền riêng, ví dụ <code>pods/log</code> (đọc log) tách khỏi <code>pods</code>; <code>CN/O</code> là hai trường tên người dùng và nhóm trong chứng chỉ. Bảng thuật ngữ cuối bài nói kỹ hơn.</p></div>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Đo</span><span class="lz-d">preflight.sh chạy trên cp1, w1, w2</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Điền hồ sơ</span><span class="lz-d">ho-so-moc0.yaml, một khối cho mỗi máy</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Chấm</span><span class="lz-d">01-cham-moc0.mjs in ĐẠT / LỖI / CẢNH BÁO</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa máy, đo lại</span><span class="lz-d">lỗi nằm ở máy, không ở tệp</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Lịch + rủi ro</span><span class="lz-d">02 đặt nhắc chứng chỉ, 04 đọc rủi ro etcd</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nộp</span><span class="lz-d">repo + tag moc-0</span></div></div>
<h3>✅ Yêu cầu bắt buộc</h3>
<ol><li>Chạy <code>preflight.sh</code> trên cp1, w1, w2 và dán kết quả vào <code>ho-so-moc0.yaml</code> (số đo thật, không phải số mẫu).</li><li>Chạy bộ chấm <code>01-cham-moc0.mjs</code> trên hồ sơ của bạn: không còn dòng LỖI; mỗi dòng CẢNH BÁO có một câu giải thích trong README.</li><li>Luyện đọc báo cáo: lấy <code>ho-so-loi.yaml</code>, tìm đủ 8 lỗi và nêu cách sửa trên máy thật cho từng lỗi.</li><li>Chạy <code>02-pki-lich-nhac.mjs</code>, đặt một lời nhắc lịch gia hạn chứng chỉ 335 ngày sau ngày bạn thực sự dựng cụm (ghi vào README).</li><li>Chạy <code>03</code> và <code>04</code>; viết <code>docs/rui-ro-moc0.md</code> (5–8 dòng): tắt cp1 thì cụm mất gì, bạn cứu bằng cách nào.</li><li>Làm hai tác vụ kiểu CKA ở mục 8 trong thời gian gợi ý.</li></ol>
<h3>2. Mã khởi đầu 1 — đo máy: preflight.sh</h3>
<p>Chạy trên từng máy ảo (Ubuntu). Nó chỉ ĐỌC thông tin và in ra các dòng YAML. Các lệnh <code>free</code>, <code>df</code>, <code>ip</code> bạn đã dùng ở khoá linux-bash (xem <a href="/courses/linux-bash/learn?lessonSlug=lnx-14-3-luu-tru">Linux 14.3 — Đĩa, hệ thống file và swap</a>); điểm mới là gom chúng thành MỘT bản đo để bộ chấm đọc được.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# preflight.sh — chạy trên TỪNG máy ảo; in các dòng YAML để dán vào ho-so-moc0.yaml
set -u
dev=$(ip route show default | awk '/default/ {print $5; exit}')
echo "hostname: $(hostname)"
echo "cpus: $(nproc)"
echo "ramMiBThay: $(free -m | awk '/^Mem:/ {print $2}')"
echo "diskGiB: $(df -BG --output=size / | tail -1 | tr -dc 0-9)"
echo "swapMiB: $(free -m | awk '/^Swap:/ {print $2}')"
echo "ip: $(ip -4 -o addr show dev "$dev" scope global | awk '{print $4}' | head -1)"
echo "mac: &#92;"$(cat /sys/class/net/"$dev"/address)&#92;""
echo "productUuid: &#92;"$(sudo cat /sys/class/dmi/id/product_uuid 2&gt;/dev/null || echo khong-co)&#92;""
echo "timeSync: &#92;"$(timedatectl show -p NTPSynchronized --value)&#92;""</code></pre>
<p>Lưu thành <code>preflight.sh</code>, rồi trên mỗi máy: <code>bash preflight.sh</code>. Dòng <code>productUuid</code> cần <code>sudo</code>; nếu máy ảo của bạn không có tệp đó (có thể gặp trên máy ảo ARM) thì script ghi <code>khong-co</code> và bộ chấm bỏ qua trường này — hãy dựa vào MAC.</p>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy ảo Linux) — trên máy ảo của bạn, cần thấy:</strong> chín dòng dạng <code>khoá: giá trị</code> (hostname, cpus, ramMiBThay, diskGiB, swapMiB, ip, mac, productUuid, timeSync). <code>ip</code> có đuôi <code>/24</code> (hoặc độ dài mặt nạ mạng của bạn), <code>timeSync</code> là <code>"yes"</code> nếu đồng hồ đã đồng bộ. <strong>Đạt khi:</strong> chín dòng ra trên cả ba máy, <code>hostname</code> và <code>mac</code> khác nhau giữa các máy.</p></div>
<div class="callout warn"><p><strong>Phạm vi của bộ chấm — nó KHÔNG phủ hết.</strong> <code>diskGiB</code> được đo để bạn đọc nhưng bộ chấm không kiểm gì với nó. Script cũng không đo cổng (6443 của apiserver, 2379–2380 của etcd, 10250 của kubelet), module nhân <code>br_netfilter</code>/<code>overlay</code>, <code>net.ipv4.ip_forward</code> hay container runtime. Vì vậy bạn có thể nộp "ĐẠT MỐC 0" mà vẫn hỏng ở <code>kubeadm init</code>. Những thứ đó học và kiểm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">bài 2.1</a> (chuẩn bị node); cổng 6443 có trong "Thử thách thêm".</p></div>
<h3>3. Mã khởi đầu 2 — hồ sơ YAML và bộ chấm</h3>
<p>Hồ sơ là một tệp YAML: thông tin chung (<code>podCIDR</code>, <code>serviceCIDR</code>, phiên bản cụm dự định), rồi một khối cho mỗi máy. Dưới đây là phần đầu của <code>ho-so-mau.yaml</code> — các số trong đó do bài đặt, không đo từ máy thật; khối w1, w2 cùng khung.</p>
<pre><code class="language-yaml"># Hồ sơ sẵn sàng — Mốc dự án 0. Số liệu MẪU do bài đặt (không đo từ máy thật).
# Bạn thay bằng số đo từ preflight.sh trên ba máy của chính bạn.
cum: labflow
deTai:
  ma: a
  ghiChu: cụm cho đồ án SWP391 của nhóm
mang:
  podCIDR: 10.244.0.0/16
  serviceCIDR: 10.96.0.0/12
phienBan:
  cum: "1.36"
daChupSnapshot: true
nodes:
  - name: cp1
    vai: control-plane
    hostname: cp1
    cpus: 2
    ramGiBCapPhat: 4
    ramMiBThay: 3911
    diskGiB: 19
    swapMiB: 0
    ip: 192.168.64.10/24
    mac: "52:54:00:aa:00:10"
    productUuid: "11111111-aaaa-4aaa-8aaa-000000000010"
    timeSync: "yes"
    kubelet: "1.36"
  - name: w1
  # … w1, w2: cùng khung (xem tệp đầy đủ)</code></pre>
<p>Mỗi máy có hai ô RAM: <code>ramGiBCapPhat</code> (bạn cấp cho máy ảo) và <code>ramMiBThay</code> (<code>free -m</code> thấy). Chúng khác nhau vì một phần RAM nằm ngoài tầm hệ điều hành; bộ chấm chỉ báo lỗi khi con số thấy được tụt dưới 80% số cấp — ngưỡng 80% là heuristic của bài, KHÔNG phải ngưỡng của kubeadm.</p>
<p>Bộ chấm dưới đây đọc hồ sơ bằng js-yaml và áp chín nhóm kiểm (nhóm 1–8 kiểm máy và cụm; nhóm 9 chỉ kiểm hành chính: đề tài dự án đã chọn và có ghi chú, không đo máy). Mỗi nhóm kỹ thuật lấy từ một ý đã học: nhóm 3 (CPU/RAM) và nhóm 4–5 (mạng) từ bài 0.1; nhóm 6 (swap) là điều kiện để kubelet chạy; nhóm 7 là chính sách lệch phiên bản của bài 0.8; nhóm 8 là bài học của bài 0.9.</p>
<pre><code class="language-javascript">// Bộ chấm Mốc dự án 0 — MÔ PHỎNG: đọc hồ sơ YAML rồi áp quy tắc trong tài liệu kubeadm / version skew.
// Cách chạy: node 01-cham-moc0.mjs ho-so-1.yaml [ho-so-2.yaml ...]
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubernetes.io/releases/version-skew-policy/. Bỏ qua: đo máy thật, kiểm cổng, kiểm mạng giữa các máy.');

const aton = (ip) =&gt; ip.split('.').reduce((a, b) =&gt; a * 256 + Number(b), 0);
function cidr(s) {
  const [ip, bits] = s.split('/');
  const size = 2 ** (32 - Number(bits));
  const start = Math.floor(aton(ip) / size) * size;
  return { start, end: start + size - 1 };
}
const chong = (a, b) =&gt; a.start &lt;= b.end &amp;&amp; b.start &lt;= a.end;
const minor = (v) =&gt; Number(String(v).split('.')[1]);

function cham(duongDan) {
  const h = yaml.load(fs.readFileSync(duongDan, 'utf8'));
  const kq = [];
  const them = (muc, loai, msg) =&gt; kq.push({ muc, loai, msg });
  const ns = h.nodes;

  // 1. số máy và vai
  const cp = ns.filter((n) =&gt; n.vai === 'control-plane');
  const wk = ns.filter((n) =&gt; n.vai === 'worker');
  if (ns.length === 3 &amp;&amp; cp.length === 1 &amp;&amp; wk.length === 2) them(1, 'DAT', 'ba máy: 1 control-plane + 2 worker');
  else them(1, 'LOI', 'cần 3 máy (1 control-plane + 2 worker), đang có ' + cp.length + ' cp + ' + wk.length + ' worker');

  // 2. định danh duy nhất
  const trung = (truong) =&gt; {
    const dem = {};
    for (const n of ns) if (n[truong] !== 'khong-co') (dem[n[truong]] ??= []).push(n.name);
    return Object.entries(dem).filter(([, v]) =&gt; v.length &gt; 1);
  };
  for (const t of ['hostname', 'mac', 'productUuid']) {
    const d = trung(t);
    if (d.length) them(2, 'LOI', t + ' trùng: ' + d.map(([g, v]) =&gt; g + ' ở ' + v.join('+')).join('; '));
    else them(2, 'DAT', t + ' khác nhau giữa các máy');
  }
  for (const n of ns) if (n.hostname !== n.name) them(2, 'CANH', 'máy ' + n.name + ' có hostname "' + n.hostname + '" (nên đặt hostname = tên máy)');

  // 3. CPU và RAM
  for (const n of ns) {
    const loi = [];
    if (n.vai === 'control-plane' &amp;&amp; n.cpus &lt; 2) loi.push('control-plane cần &gt;= 2 CPU, đang ' + n.cpus);
    if (n.ramGiBCapPhat &lt; 2) loi.push('cần &gt;= 2 GiB RAM, đang cấp ' + n.ramGiBCapPhat + ' GiB');
    if (n.ramMiBThay &lt; n.ramGiBCapPhat * 1024 * 0.8) loi.push('free -m chỉ thấy ' + n.ramMiBThay + ' MiB so với ' + n.ramGiBCapPhat + ' GiB cấp (ngưỡng 80% là của bài)');
    if (loi.length) them(3, 'LOI', n.name + ': ' + loi.join('; '));
    else them(3, 'DAT', n.name + ': ' + n.cpus + ' CPU, ' + n.ramGiBCapPhat + ' GiB RAM');
  }

  // 4. cùng mạng con
  const mang = ns.map((n) =&gt; cidr(n.ip));
  const mangMa = new Set(mang.map((m) =&gt; m.start));
  if (mangMa.size === 1) them(4, 'DAT', 'ba máy cùng một mạng con');
  else them(4, 'LOI', 'ba máy KHÔNG cùng mạng con: ' + ns.map((n) =&gt; n.name + '=' + n.ip).join(', '));

  // 5. không đè dải địa chỉ
  const pod = cidr(h.mang.podCIDR), svc = cidr(h.mang.serviceCIDR);
  const cap = [['mạng node', mang[0]], ['podCIDR ' + h.mang.podCIDR, pod], ['serviceCIDR ' + h.mang.serviceCIDR, svc]];
  const dung = [];
  for (let i = 0; i &lt; cap.length; i++) for (let j = i + 1; j &lt; cap.length; j++) if (chong(cap[i][1], cap[j][1])) dung.push(cap[i][0] + ' đè ' + cap[j][0]);
  if (dung.length) them(5, 'LOI', 'dải địa chỉ chồng nhau: ' + dung.join('; '));
  else them(5, 'DAT', 'mạng node, podCIDR, serviceCIDR không chồng nhau');

  // 6. swap và đồng hồ
  for (const n of ns) {
    if (n.swapMiB &gt; 0) them(6, 'CANH', n.name + ': swap đang bật (' + n.swapMiB + ' MiB) — kubelet mặc định không chạy khi còn swap; xử lý ở bài chuẩn bị node (2.1)');
    if (n.timeSync !== 'yes') them(6, 'CANH', n.name + ': đồng hồ chưa đồng bộ — lệch giờ làm chứng chỉ TLS bị từ chối oan');
  }
  if (!kq.some((k) =&gt; k.muc === 6)) them(6, 'DAT', 'swap tắt và đồng hồ đồng bộ ở cả ba máy');

  // 7. lệch phiên bản (một apiserver duy nhất)
  const api = minor(h.phienBan.cum);
  const vs = [];
  for (const n of ns) {
    const k = minor(n.kubelet);
    if (k &gt; api) vs.push(n.name + ' (kubelet 1.' + k + ') mới hơn apiserver 1.' + api);
    else if (api - k &gt; 3) vs.push(n.name + ' (kubelet 1.' + k + ') cũ hơn apiserver 1.' + api + ' quá 3 minor');
  }
  if (vs.length) them(7, 'LOI', 'lệch phiên bản: ' + vs.join('; '));
  else them(7, 'DAT', 'kubelet không mới hơn apiserver 1.' + api + ' và không cũ quá 3 minor');

  // 8. snapshot sạch, đề tài
  if (h.daChupSnapshot === true) them(8, 'DAT', 'đã chụp snapshot "sạch" của ba máy');
  else them(8, 'LOI', 'chưa chụp snapshot sạch — hỏng ở Chương 2 sẽ phải dựng lại từ đầu');
  if (!['a', 'b', 'c', 'd', 'e'].includes(h.deTai.ma)) them(9, 'LOI', 'deTai.ma phải là a, b, c, d hoặc e');
  else if (!String(h.deTai.ghiChu).trim()) them(9, 'CANH', 'đề tài ' + h.deTai.ma + ' chưa có ghi chú 1 dòng');
  else them(9, 'DAT', 'đề tài ' + h.deTai.ma + ': ' + h.deTai.ghiChu);

  console.log('');
  console.log('== ' + duongDan);
  for (const k of kq) console.log('[' + { DAT: 'ĐẠT', LOI: 'LỖI', CANH: 'CẢNH BÁO' }[k.loai] + '] ' + k.muc + '. ' + k.msg);
  const dem = (l) =&gt; kq.filter((k) =&gt; k.loai === l).length;
  const soCp = cp.length, quorum = Math.floor(soCp / 2) + 1;
  console.log('etcd: ' + soCp + ' thành viên (một trên mỗi control-plane), quorum ' + quorum + ', chịu mất tối đa ' + (soCp - quorum) + ' =&gt; mất ' + (soCp - quorum === 0 ? 'cp1 là mất khả năng ghi của cả cụm' : 'một thành viên vẫn ghi được'));
  console.log('Tổng: ' + dem('DAT') + ' đạt, ' + dem('LOI') + ' lỗi, ' + dem('CANH') + ' cảnh báo =&gt; ' + (dem('LOI') ? 'CHƯA ĐẠT MỐC 0' : dem('CANH') ? 'ĐẠT MỐC 0 (mỗi cảnh báo phải có ghi chú trong README)' : 'ĐẠT MỐC 0'));
}
for (const f of process.argv.slice(2)) cham(f);</code></pre>
<p>Để chạy trên máy bạn: tạo thư mục, <code>npm init -y</code>, <code>npm install js-yaml@4</code> (Node 22+), lưu script và hai hồ sơ, rồi:</p>
<pre><code class="language-bash">node 01-cham-moc0.mjs ho-so-mau.yaml ho-so-loi.yaml</code></pre>
<p class="note-ct">Output dưới đây đo trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn chỉ khác ở đường dẫn tệp. Đây là MÔ PHỎNG: dòng đầu nói nó giữ quy tắc nào và bỏ qua gì. Nó không đo máy, không kiểm cổng, không kiểm mạng giữa các máy.</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/ và kubernetes.io/releases/version-skew-policy/. Bỏ qua: đo máy thật, kiểm cổng, kiểm mạng giữa các máy.

== chay/cka-0-2-lab/ho-so-mau.yaml
[ĐẠT] 1. ba máy: 1 control-plane + 2 worker
[ĐẠT] 2. hostname khác nhau giữa các máy
[ĐẠT] 2. mac khác nhau giữa các máy
[ĐẠT] 2. productUuid khác nhau giữa các máy
[ĐẠT] 3. cp1: 2 CPU, 4 GiB RAM
[ĐẠT] 3. w1: 2 CPU, 2 GiB RAM
[ĐẠT] 3. w2: 2 CPU, 2 GiB RAM
[ĐẠT] 4. ba máy cùng một mạng con
[ĐẠT] 5. mạng node, podCIDR, serviceCIDR không chồng nhau
[ĐẠT] 6. swap tắt và đồng hồ đồng bộ ở cả ba máy
[ĐẠT] 7. kubelet không mới hơn apiserver 1.36 và không cũ quá 3 minor
[ĐẠT] 8. đã chụp snapshot "sạch" của ba máy
[ĐẠT] 9. đề tài a: cụm cho đồ án SWP391 của nhóm
etcd: 1 thành viên (một trên mỗi control-plane), quorum 1, chịu mất tối đa 0 =&gt; mất cp1 là mất khả năng ghi của cả cụm
Tổng: 13 đạt, 0 lỗi, 0 cảnh báo =&gt; ĐẠT MỐC 0

== chay/cka-0-2-lab/ho-so-loi.yaml
[ĐẠT] 1. ba máy: 1 control-plane + 2 worker
[LỖI] 2. hostname trùng: ubuntu ở cp1+w1
[LỖI] 2. mac trùng: 52:54:00:aa:00:11 ở w1+w2
[ĐẠT] 2. productUuid khác nhau giữa các máy
[CẢNH BÁO] 2. máy cp1 có hostname "ubuntu" (nên đặt hostname = tên máy)
[CẢNH BÁO] 2. máy w1 có hostname "ubuntu" (nên đặt hostname = tên máy)
[LỖI] 3. cp1: control-plane cần &gt;= 2 CPU, đang 1
[LỖI] 3. w1: cần &gt;= 2 GiB RAM, đang cấp 1 GiB
[ĐẠT] 3. w2: 2 CPU, 2 GiB RAM
[LỖI] 4. ba máy KHÔNG cùng mạng con: cp1=192.168.64.10/24, w1=192.168.64.11/24, w2=192.168.65.12/24
[LỖI] 5. dải địa chỉ chồng nhau: mạng node đè podCIDR 192.168.0.0/16
[CẢNH BÁO] 6. w2: swap đang bật (4096 MiB) — kubelet mặc định không chạy khi còn swap; xử lý ở bài chuẩn bị node (2.1)
[CẢNH BÁO] 6. w2: đồng hồ chưa đồng bộ — lệch giờ làm chứng chỉ TLS bị từ chối oan
[LỖI] 7. lệch phiên bản: w1 (kubelet 1.37) mới hơn apiserver 1.36; w2 (kubelet 1.32) cũ hơn apiserver 1.36 quá 3 minor
[LỖI] 8. chưa chụp snapshot sạch — hỏng ở Chương 2 sẽ phải dựng lại từ đầu
[CẢNH BÁO] 9. đề tài c chưa có ghi chú 1 dòng
etcd: 1 thành viên (một trên mỗi control-plane), quorum 1, chịu mất tối đa 0 =&gt; mất cp1 là mất khả năng ghi của cả cụm
Tổng: 3 đạt, 8 lỗi, 5 cảnh báo =&gt; CHƯA ĐẠT MỐC 0</div>
<p>Đọc báo cáo của hồ sơ lỗi từ trên xuống: số đầu dòng là nhóm kiểm. Có 8 dòng LỖI và 5 dòng CẢNH BÁO — LỖI chặn mốc, CẢNH BÁO được qua nếu bạn viết lý do. Dòng <code>etcd:</code> cuối mỗi báo cáo không phải phép kiểm đạt/trượt: nó nhắc rằng cụm một control plane chỉ có MỘT thành viên etcd.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — điền số cho đẹp.</strong> Bộ chấm chỉ đọc tệp: nó không biết bạn có đo thật hay không. Nếu bạn sửa con số trong YAML thay vì sửa máy, báo cáo xanh nhưng máy vẫn hỏng — giống "build xanh không có nghĩa là ảnh chạy được": ngày 18/08/2026, cuongthai.com dựng nhầm Dockerfile, build, đẩy, tráo đều xanh mà API chết 502 khoảng bảy phút. Cách tránh: lỗi hồ sơ luôn sửa ở MÁY (đổi hostname, đổi cấu hình máy ảo), rồi chạy lại <code>preflight.sh</code> và dán số mới.</p></div>
<h3>4. Bài tập đọc lỗi: tám lỗi của hồ sơ lỗi</h3>
<p>Trước khi mở lời giải, tự trả lời cho từng dòng LỖI ở trên: lỗi này là lỗi của máy hay của tệp, và sửa ở đâu? Thử sửa <code>ho-so-loi.yaml</code> (sao chép thành <code>ho-so-sua.yaml</code>) cho tới khi bộ chấm không còn LỖI. Ba lỗi (hostname trùng, MAC trùng, IP khác mạng con) trên máy thật là lỗi cấu hình máy — vì thế trong hồ sơ thật bạn không được "sửa số" mà phải sửa máy.</p>
<h3>5. Mã khởi đầu 3 — hạn chứng chỉ và lịch nhắc</h3>
<p>Bài 0.9 cho bạn thấy cả cụm hết hạn cùng ngày. Ở đây bạn viết phần còn thiếu: một hàm báo hạn và ngày đặt nhắc. Chương trình dựng một PKI đồ chơi thật bằng openssl (CA 3650 ngày; chứng chỉ apiserver, admin và super-admin 365 ngày; chứng chỉ của người dùng <code>cuong</code> 20 ngày), rồi hỏi "còn bao nhiêu ngày" tại ba thời điểm.</p>
<pre><code class="language-javascript">// Dựng PKI đồ chơi (thật, bằng openssl, trong tmp/cka02), rồi viết "bộ báo hạn": cảnh báo khi chứng chỉ còn dưới 30 ngày.
// Ngưỡng 30 ngày là do bài chọn, KHÔNG phải ngưỡng của kubeadm.
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';

const T = 'tmp/cka02';
fs.rmSync(T, { recursive: true, force: true });
fs.mkdirSync(T, { recursive: true });
const ssl = (...a) =&gt; execFileSync('openssl', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] }).trim();
const khoa = (p) =&gt; ssl('ecparam', '-name', 'prime256v1', '-genkey', '-noout', '-out', p);

khoa(T + '/ca.key');
ssl('req', '-x509', '-new', '-key', T + '/ca.key', '-subj', '/CN=kubernetes', '-days', '3650', '-out', T + '/ca.crt');
function la(ten, subj, ngay) {
  khoa(T + '/' + ten + '.key');
  ssl('req', '-new', '-key', T + '/' + ten + '.key', '-subj', subj, '-out', T + '/' + ten + '.csr');
  ssl('x509', '-req', '-in', T + '/' + ten + '.csr', '-CA', T + '/ca.crt', '-CAkey', T + '/ca.key', '-CAcreateserial', '-days', String(ngay), '-out', T + '/' + ten + '.crt');
}
la('apiserver', '/CN=kube-apiserver', 365);
// kubeadm &gt;= 1.29: admin.conf mang nhóm kubeadm:cluster-admins; chỉ super-admin.conf (break-glass) còn mang system:masters.
la('admin', '/O=kubeadm:cluster-admins/CN=kubernetes-admin', 365);
la('super-admin', '/O=system:masters/CN=kubernetes-super-admin', 365);
la('cuong', '/O=labflow-dev/CN=cuong', 20);

const NGAY = 86400;
const bay = Math.floor(Date.now() / 1000);
const hetHan = (f) =&gt; Math.floor(new Date(ssl('x509', '-in', T + '/' + f, '-noout', '-enddate').split('=')[1]).getTime() / 1000);
const iso = (s) =&gt; new Date(s * 1000).toISOString().slice(0, 10);
const trangThai = (conLai) =&gt; (conLai &lt;= 0 ? 'HẾT HẠN' : conLai &lt; 30 ? 'SẮP HẾT HẠN — gia hạn ngay' : 'ổn');

const ds = ['ca.crt', 'apiserver.crt', 'admin.crt', 'super-admin.crt', 'cuong.crt'];
console.log('subject của ba chứng chỉ client (CN = tên người dùng, O = nhóm — Kubernetes đọc hai trường này để phân quyền):');
for (const f of ['admin.crt', 'super-admin.crt', 'cuong.crt']) console.log('  ' + f + ': ' + ssl('x509', '-in', T + '/' + f, '-noout', '-subject'));
for (const [nhan, cong] of [['hôm nay', 0], ['sau 340 ngày', 340], ['sau 366 ngày', 366]]) {
  console.log('--- ' + nhan + ' (' + iso(bay + cong * NGAY) + ')');
  for (const f of ds) {
    const conLai = Math.floor((hetHan(f) - (bay + cong * NGAY)) / NGAY);
    console.log('  ' + f.padEnd(16) + 'hết hạn ' + iso(hetHan(f)) + '  còn ' + String(conLai).padStart(5) + ' ngày  ' + trangThai(conLai));
  }
}
const ngayDung = bay;
const nhac = ngayDung + (365 - 30) * NGAY;
console.log('--- lịch nhắc: dựng cụm ' + iso(ngayDung) + ' =&gt; đặt nhắc ' + iso(nhac) + ' (365 - 30 = 335 ngày sau), chứng chỉ lá đầu tiên hết hạn ' + iso(hetHan('admin.crt')));
const r = spawnSync('openssl', ['verify', '-attime', String(bay + 366 * NGAY), '-CAfile', T + '/ca.crt', T + '/apiserver.crt'], { encoding: 'utf8' });
console.log('--- openssl verify tại thời điểm sau 366 ngày (apiserver.crt): exit code ' + r.status);
console.log((r.stdout + r.stderr).trim());</code></pre>
<p class="note-ct">Đo trên máy soạn: openssl 4.1.0, ngày chạy 09/12/2026 — ngày trong output là ngày chạy, máy bạn sẽ ra ngày khác. macOS mặc định dùng LibreSSL và có thể thiếu một số cờ (<code>-attime</code>, <code>-nameopt</code>): nếu gặp lỗi, dùng openssl của Homebrew hoặc chạy ngay trên máy ảo Ubuntu của bạn.</p>
<div class="out">subject của ba chứng chỉ client (CN = tên người dùng, O = nhóm — Kubernetes đọc hai trường này để phân quyền):
  admin.crt: subject=O=kubeadm:cluster-admins, CN=kubernetes-admin
  super-admin.crt: subject=O=system:masters, CN=kubernetes-super-admin
  cuong.crt: subject=O=labflow-dev, CN=cuong
--- hôm nay (2026-12-09)
  ca.crt          hết hạn 2036-12-06  còn  3650 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn   365 ngày  ổn
  admin.crt       hết hạn 2027-12-09  còn   365 ngày  ổn
  super-admin.crt hết hạn 2027-12-09  còn   365 ngày  ổn
  cuong.crt       hết hạn 2026-12-29  còn    20 ngày  SẮP HẾT HẠN — gia hạn ngay
--- sau 340 ngày (2027-11-14)
  ca.crt          hết hạn 2036-12-06  còn  3310 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  admin.crt       hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  super-admin.crt hết hạn 2027-12-09  còn    25 ngày  SẮP HẾT HẠN — gia hạn ngay
  cuong.crt       hết hạn 2026-12-29  còn  -320 ngày  HẾT HẠN
--- sau 366 ngày (2027-12-10)
  ca.crt          hết hạn 2036-12-06  còn  3284 ngày  ổn
  apiserver.crt   hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  admin.crt       hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  super-admin.crt hết hạn 2027-12-09  còn    -1 ngày  HẾT HẠN
  cuong.crt       hết hạn 2026-12-29  còn  -346 ngày  HẾT HẠN
--- lịch nhắc: dựng cụm 2026-12-09 =&gt; đặt nhắc 2027-11-09 (365 - 30 = 335 ngày sau), chứng chỉ lá đầu tiên hết hạn 2027-12-09
--- openssl verify tại thời điểm sau 366 ngày (apiserver.crt): exit code 2
CN=kube-apiserver
error 10 at 0 depth lookup: certificate has expired
error tmp/cka02/apiserver.crt: verification failed</div>
<p>Ba điều đọc ra từ output. Một: ở "sau 340 ngày", apiserver.crt, admin.crt và super-admin.crt cùng còn 25 ngày — cả ba cùng cảnh báo, vì cùng sinh một lúc. Hai: CA còn hàng nghìn ngày, nên nỗi lo hằng năm là chứng chỉ LÁ, không phải CA. Ba: dòng cuối là lỗi thật của openssl khi chứng chỉ hết hạn; cụm thật sẽ nói điều tương tự bằng thông báo x509 của kubectl. Ngày nhắc = ngày dựng cụm + 335 ngày (365 trừ 30 ngày đệm) — con số 30 là lựa chọn của bài; tự chọn đệm lớn hơn nếu đội bạn cần nhiều thời gian xin phê duyệt thay đổi.</p>
<h4>Trên cụm kubeadm thật: kiểm hạn và gia hạn</h4><p>Bộ báo hạn ở trên chỉ là đồ chơi. Trên cụm dựng bằng kubeadm bạn dùng hai lệnh có sẵn (chạy trên control plane, cần quyền root):</p><pre><code class="language-bash">sudo kubeadm certs check-expiration
sudo kubeadm certs renew all</code></pre><div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm kubeadm) — trên cp1 của bạn, cần thấy:</strong> <code>check-expiration</code> in một bảng với các cột <code>CERTIFICATE</code>, <code>EXPIRES</code>, <code>RESIDUAL TIME</code> (thời gian còn lại), <code>CERTIFICATE AUTHORITY</code>, <code>EXTERNALLY MANAGED</code>; ngay sau khi dựng, các chứng chỉ lá còn khoảng 364–365 ngày, các CA còn khoảng 9–10 năm. <strong>Đạt khi:</strong> bạn đọc ra được ngày chứng chỉ đầu tiên sẽ hết hạn và so với ngày nhắc 335 ngày của bài.</p></div><ul><li><strong>Sau <code>renew all</code> phải khởi động lại các pod tĩnh của control plane</strong> (kube-apiserver, kube-controller-manager, kube-scheduler, etcd) thì chúng mới nạp chứng chỉ mới — ví dụ tạm dời các tệp trong <code>/etc/kubernetes/manifests</code> ra ngoài rồi trả lại. <code>admin.conf</code> cũng được cấp lại: chép lại vào <code>~/.kube/config</code>.</li><li><strong><code>kubeadm upgrade</code> tự gia hạn</strong> các chứng chỉ do kubeadm quản lý (trừ khi bạn tắt bằng <code>--certificate-renewal=false</code>) — một cụm nâng cấp ít nhất mỗi năm một lần thì hầu như không bao giờ hết hạn.</li><li><strong><code>kubelet.conf</code> xoay riêng:</strong> chứng chỉ client của kubelet mỗi node do kubelet tự xoay (kubeadm bật sẵn việc này), không nằm trong <code>renew all</code> của control plane; kiểm kỹ ở Chương 5.</li><li>Chứng chỉ do CA bên ngoài ký (cột <code>EXTERNALLY MANAGED</code> là <code>yes</code>) thì kubeadm không gia hạn hộ.</li></ul>
<h3>6. Mã khởi đầu 4 — xác thực, phân quyền và rủi ro etcd</h3>
<p>Hai chương trình nhỏ cuối dùng lại các chứng chỉ của chương trình 02; chương trình 03 cần lệnh <code>kubectl</code> cài sẵn trên máy — chỉ cần bản client, không cần cụm. Chương trình 03 làm hai việc. Việc thứ nhất: nhờ <code>kubectl</code> sinh Namespace, RoleBinding và ClusterRoleBinding bằng <code>--dry-run=client -o yaml</code>, rồi đọc lại bằng js-yaml cùng một Role viết tay. Việc thứ hai: chạy bước 1 (chứng chỉ → danh tính, còn hạn không) và bước 2 (RBAC) trong đường đi một request, đã học ở 0.8. Phần mới so với 0.8: Role cho cả subresource <code>pods/log</code>, RoleBinding chỉ có hiệu lực trong namespace của nó, một chứng chỉ hết hạn bị chặn ở bước 1 — không bao giờ tới RBAC — và hai kiểu chứng chỉ quản trị khác nhau (<code>admin.crt</code> và <code>super-admin.crt</code>, xem lưu ý bên dưới output).</p>
<div class="lz-flow"><div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xác thực</span><span class="lz-d">Lab: chương trình 03 đọc CN/O và kiểm hạn chứng chỉ</span></div><div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Phân quyền</span><span class="lz-d">Lab: chương trình 03 áp Role + RoleBinding + ClusterRoleBinding</span></div><div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Admission (mutating)</span><span class="lz-d">Lab không mô phỏng; học ở Chương 11</span></div><div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm schema</span><span class="lz-d">Lab không mô phỏng</span></div><div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Admission (validating)</span><span class="lz-d">Lab không mô phỏng; học ở Chương 11</span></div><div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Ghi etcd</span><span class="lz-d">Lab: chương trình 04 nói khi nào etcd từ chối ghi (mất quorum)</span></div></div>
<pre><code class="language-yaml">apiVersion: rbac.authorization.k8s.io/v1
kind: Role
metadata:
  name: dev-xem
  namespace: labflow-dev
rules:
  - apiGroups: [""]
    resources: ["pods", "pods/log"]
    verbs: ["get", "list", "watch"]</code></pre>
<p>Vì sao Role viết tay? Lệnh <code>kubectl create role … --dry-run=client</code> vẫn hỏi cụm danh sách API để biết tài nguyên có thật không; trên máy soạn không có cụm nó báo lỗi kết nối (đã thử). Trên cụm của bạn lệnh đó chạy bình thường — và trong phòng thi bạn luôn có cụm.</p>
<pre><code class="language-javascript">// Bước 1 (xác thực) và bước 2 (phân quyền) của đường đi một request, trên chính các chứng chỉ do 02-pki-lich-nhac.mjs vừa dựng.
// Manifest: Namespace + RoleBinding do kubectl client sinh (--dry-run=client), Role viết tay (dev-xem-role.yaml).
// ClusterRoleBinding kubeadm:cluster-admins cũng do kubectl client sinh (kubeadm &gt;= 1.29 gắn nhóm này với ClusterRole cluster-admin).
// Chạy SAU 02-pki-lich-nhac.mjs (cần tmp/cka02/*.crt).
import { execFileSync, spawnSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';

const T = 'tmp/cka02';
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const kubectl = (...a) =&gt; execFileSync('kubectl', a, { encoding: 'utf8', env, stdio: ['ignore', 'pipe', 'pipe'] });
console.log('kubectl client: ' + JSON.parse(kubectl('version', '--client', '-o', 'json')).clientVersion.gitVersion + ' (chỉ client, không có cụm)');

fs.writeFileSync(T + '/ns.yaml', kubectl('create', 'namespace', 'labflow-dev', '--dry-run=client', '-o', 'yaml'));
fs.writeFileSync(T + '/rb.yaml', kubectl('create', 'rolebinding', 'cuong-dev-xem', '--role=dev-xem', '--user=cuong', '-n', 'labflow-dev', '--dry-run=client', '-o', 'yaml'));
fs.writeFileSync(T + '/crb.yaml', kubectl('create', 'clusterrolebinding', 'kubeadm:cluster-admins', '--clusterrole=cluster-admin', '--group=kubeadm:cluster-admins', '--dry-run=client', '-o', 'yaml'));
const tai = [T + '/ns.yaml', 'chay/cka-0-2-lab/dev-xem-role.yaml', T + '/rb.yaml', T + '/crb.yaml'];
const docs = tai.map((f) =&gt; yaml.load(fs.readFileSync(f, 'utf8')));
for (const d of docs) console.log('đọc lại bằng js-yaml: ' + d.apiVersion + ' ' + d.kind + '/' + d.metadata.name);
console.log('--- tệp rb.yaml do kubectl sinh:');
console.log(fs.readFileSync(T + '/rb.yaml', 'utf8').trim());
console.log('--- tệp crb.yaml do kubectl sinh:');
console.log(fs.readFileSync(T + '/crb.yaml', 'utf8').trim());
const [, role, rb, crb] = docs;

console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (mặc định từ chối, quyền chỉ cộng thêm, RoleBinding chỉ có hiệu lực trong namespace của nó, nhóm system:masters là siêu quyền gắn cứng, không cần binding; nhóm kubeadm:cluster-admins của admin.conf phải có ClusterRoleBinding tới cluster-admin). Bỏ qua: admission, mọi ClusterRole ngoài cluster-admin, aggregation, bắt tay TLS thật.');

// bước 1: chứng chỉ client -&gt; danh tính (CN = người dùng, O = nhóm); chứng chỉ phải còn hạn tại thời điểm gọi
const NGAY = 86400;
function danhTinh(f, saoNgay) {
  const v = spawnSync('openssl', ['verify', '-attime', String(Math.floor(Date.now() / 1000) + saoNgay * NGAY), '-CAfile', T + '/ca.crt', f], { encoding: 'utf8' });
  if (v.status !== 0) return { loi: (v.stdout + v.stderr).split('&#92;n').find((d) =&gt; d.startsWith('error ')) };
  const s = execFileSync('openssl', ['x509', '-in', f, '-noout', '-subject', '-nameopt', 'multiline'], { encoding: 'utf8' });
  const lay = (k) =&gt; [...s.matchAll(new RegExp('^ *' + k + ' *= *(.+)$', 'gm'))].map((m) =&gt; m[1].trim());
  return { user: lay('commonName')[0], groups: lay('organizationName') };
}
// bước 2: RBAC
function choPhep(id, req) {
  if (id.groups.includes('system:masters')) return 'ALLOW (nhóm system:masters, gắn cứng)';
  if (crb.subjects.some((s) =&gt; s.kind === 'Group' &amp;&amp; id.groups.includes(s.name))) return 'ALLOW (ClusterRoleBinding ' + crb.metadata.name + ' -&gt; ' + crb.roleRef.name + ')';
  if (rb.metadata.namespace !== req.ns) return 'DENY (RoleBinding nằm ở namespace ' + rb.metadata.namespace + ')';
  const khop = rb.subjects.some((s) =&gt; s.kind === 'User' &amp;&amp; s.name === id.user);
  if (!khop) return 'DENY (không có binding cho ' + id.user + ')';
  const r = role.rules.find((x) =&gt; x.apiGroups.includes(req.group) &amp;&amp; x.resources.includes(req.resource) &amp;&amp; x.verbs.includes(req.verb));
  return r ? 'ALLOW (Role ' + role.metadata.name + ')' : 'DENY (Role ' + role.metadata.name + ' không có quy tắc này)';
}
const ca = [
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods/log', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'delete', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'pods', ns: 'default' }],
  ['cuong.crt', 0, { verb: 'get', group: '', resource: 'secrets', ns: 'labflow-dev' }],
  ['cuong.crt', 30, { verb: 'get', group: '', resource: 'pods', ns: 'labflow-dev' }],
  ['admin.crt', 0, { verb: 'delete', group: '', resource: 'nodes', ns: '' }],
  ['super-admin.crt', 0, { verb: 'delete', group: '', resource: 'nodes', ns: '' }],
];
for (const [f, sau, q] of ca) {
  const id = danhTinh(T + '/' + f, sau);
  const dau = f.padEnd(16) + ('+' + sau + 'd').padEnd(5) + q.verb.padEnd(7) + q.resource.padEnd(9) + 'ns=' + (q.ns || '-').padEnd(12);
  if (id.loi) console.log(dau + 'bước 1 TỪ CHỐI (' + id.loi + ') — không tới được bước 2');
  else console.log(dau + 'user=' + id.user + ' groups=[' + id.groups.join(',') + '] =&gt; ' + choPhep(id, q));
}</code></pre>
<div class="out">kubectl client: v1.34.1 (chỉ client, không có cụm)
đọc lại bằng js-yaml: v1 Namespace/labflow-dev
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 Role/dev-xem
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 RoleBinding/cuong-dev-xem
đọc lại bằng js-yaml: rbac.authorization.k8s.io/v1 ClusterRoleBinding/kubeadm:cluster-admins
--- tệp rb.yaml do kubectl sinh:
apiVersion: rbac.authorization.k8s.io/v1
kind: RoleBinding
metadata:
  name: cuong-dev-xem
  namespace: labflow-dev
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: Role
  name: dev-xem
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: User
  name: cuong
--- tệp crb.yaml do kubectl sinh:
apiVersion: rbac.authorization.k8s.io/v1
kind: ClusterRoleBinding
metadata:
  name: kubeadm:cluster-admins
roleRef:
  apiGroup: rbac.authorization.k8s.io
  kind: ClusterRole
  name: cluster-admin
subjects:
- apiGroup: rbac.authorization.k8s.io
  kind: Group
  name: kubeadm:cluster-admins
MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/reference/access-authn-authz/rbac/ (mặc định từ chối, quyền chỉ cộng thêm, RoleBinding chỉ có hiệu lực trong namespace của nó, nhóm system:masters là siêu quyền gắn cứng, không cần binding; nhóm kubeadm:cluster-admins của admin.conf phải có ClusterRoleBinding tới cluster-admin). Bỏ qua: admission, mọi ClusterRole ngoài cluster-admin, aggregation, bắt tay TLS thật.
cuong.crt       +0d  get    pods     ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; ALLOW (Role dev-xem)
cuong.crt       +0d  get    pods/log ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; ALLOW (Role dev-xem)
cuong.crt       +0d  delete pods     ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; DENY (Role dev-xem không có quy tắc này)
cuong.crt       +0d  get    pods     ns=default     user=cuong groups=[labflow-dev] =&gt; DENY (RoleBinding nằm ở namespace labflow-dev)
cuong.crt       +0d  get    secrets  ns=labflow-dev user=cuong groups=[labflow-dev] =&gt; DENY (Role dev-xem không có quy tắc này)
cuong.crt       +30d get    pods     ns=labflow-dev bước 1 TỪ CHỐI (error 10 at 0 depth lookup: certificate has expired) — không tới được bước 2
admin.crt       +0d  delete nodes    ns=-           user=kubernetes-admin groups=[kubeadm:cluster-admins] =&gt; ALLOW (ClusterRoleBinding kubeadm:cluster-admins -&gt; cluster-admin)
super-admin.crt +0d  delete nodes    ns=-           user=kubernetes-super-admin groups=[system:masters] =&gt; ALLOW (nhóm system:masters, gắn cứng)</div>
<div class="callout warn"><p><strong>Lưu ý — mô hình quản trị từ kubeadm 1.29 (cụm mục tiêu của khoá là 1.36).</strong> <code>admin.conf</code> KHÔNG còn mang nhóm <code>system:masters</code>: chứng chỉ của nó có <code>O=kubeadm:cluster-admins</code>, và quyền tối cao đến từ một ClusterRoleBinding (<code>kubeadm:cluster-admins</code> → ClusterRole <code>cluster-admin</code>) — nên thu hồi được bằng cách xoá binding. Nhóm <code>system:masters</code> chỉ còn ở <code>super-admin.conf</code> (tệp "phá kính khẩn cấp" trên control plane): API server gắn cứng quyền tối cao cho nhóm này, bỏ qua RBAC, nên không có binding nào để xoá. Output trên mô phỏng đúng như vậy: <code>admin.crt</code> được phép nhờ ClusterRoleBinding, <code>super-admin.crt</code> được phép nhờ <code>system:masters</code>. Tài liệu và bài cũ hay dạy "admin.conf = system:masters": đó là mô hình trước 1.29.</p></div>
<p>Chương trình 04 đọc chính hồ sơ mẫu và thử tắt mọi tổ hợp máy ảo:</p>
<pre><code class="language-javascript">// Báo cáo rủi ro của hồ sơ: tắt từng tổ hợp máy ảo thì cụm còn ghi được không, còn chỗ chạy pod ứng dụng không?
// Quy tắc: etcd cần đa số thành viên (quorum = số nguyên của n/2, cộng 1) — kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/
// Control plane của kubeadm mặc định có taint node-role.kubernetes.io/control-plane:NoSchedule nên pod ứng dụng chỉ chạy ở worker.
import fs from 'node:fs';
import yaml from 'js-yaml';

console.log('MÔ PHỎNG (không phải Kubernetes thật) — chỉ đếm thành viên etcd còn sống và worker còn sống. Bỏ qua: bầu leader, thời gian chờ node NotReady, mạng, đĩa.');
const h = yaml.load(fs.readFileSync(process.argv[2], 'utf8'));
const ten = h.nodes.map((n) =&gt; n.name);
const cp = new Set(h.nodes.filter((n) =&gt; n.vai === 'control-plane').map((n) =&gt; n.name));
const soEtcd = cp.size, quorum = Math.floor(soEtcd / 2) + 1;
console.log('etcd có ' + soEtcd + ' thành viên, quorum ' + quorum);
console.log('máy tắt'.padEnd(14) + 'ghi được vào cụm?'.padEnd(22) + 'worker còn chạy');
for (let mask = 1; mask &lt; 2 ** ten.length; mask++) {
  const tat = ten.filter((_, i) =&gt; mask &amp; (1 &lt;&lt; i));
  const etcdSong = [...cp].filter((n) =&gt; !tat.includes(n)).length;
  const workerSong = h.nodes.filter((n) =&gt; n.vai === 'worker' &amp;&amp; !tat.includes(n.name)).length;
  console.log(tat.join('+').padEnd(14) + (etcdSong &gt;= quorum ? 'có' : 'KHÔNG (mất quorum)').padEnd(22) + workerSong + (workerSong === 0 ? ' =&gt; không còn chỗ chạy pod ứng dụng' : ''));
}
console.log('--- giả định: nếu dựng 3 control-plane (hồ sơ khác, cần thêm RAM)');
const quorum3 = 2;
for (const song of [3, 2, 1]) console.log('còn ' + song + '/3 control-plane: ' + (song &gt;= quorum3 ? 'ghi được' : 'KHÔNG ghi được'));</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — chỉ đếm thành viên etcd còn sống và worker còn sống. Bỏ qua: bầu leader, thời gian chờ node NotReady, mạng, đĩa.
etcd có 1 thành viên, quorum 1
máy tắt       ghi được vào cụm?     worker còn chạy
cp1           KHÔNG (mất quorum)    2
w1            có                    1
cp1+w1        KHÔNG (mất quorum)    1
w2            có                    1
cp1+w2        KHÔNG (mất quorum)    1
w1+w2         có                    0 =&gt; không còn chỗ chạy pod ứng dụng
cp1+w1+w2     KHÔNG (mất quorum)    0 =&gt; không còn chỗ chạy pod ứng dụng
--- giả định: nếu dựng 3 control-plane (hồ sơ khác, cần thêm RAM)
còn 3/3 control-plane: ghi được
còn 2/3 control-plane: ghi được
còn 1/3 control-plane: KHÔNG ghi được</div>
<div class="lz-stack"><div class="lz-layer"><span class="lz-k">cp1 tắt</span><span class="lz-v">etcd (1 thành viên) mất quorum ⇒ không ghi được; kubectl không thay đổi được gì; container đang chạy trên worker vẫn chạy, nhưng không tạo, không sửa, không dời pod sang máy khác được</span></div><div class="lz-layer"><span class="lz-k">w1 hoặc w2 tắt</span><span class="lz-v">cụm vẫn ghi được; node chuyển NotReady, và sau khoảng chờ mặc định ~5 phút (<code>tolerationSeconds=300</code>) pod do Deployment/ReplicaSet quản lý mới được tạo lại ở máy còn lại (nếu còn đủ chỗ); pod trần (không controller) thì mất luôn</span></div><div class="lz-layer"><span class="lz-k">w1 + w2 tắt</span><span class="lz-v">cụm ghi được nhưng không còn chỗ chạy pod ứng dụng (control plane mặc định có taint)</span></div><div class="lz-layer"><span class="lz-k">Cách cứu</span><span class="lz-v">snapshot VM (nhanh, mất dữ liệu sau mốc chụp) → bản sao etcd (Chương 4) → control plane thứ hai/ba (Chương 2)</span></div></div>
<p>Chú ý nửa dưới của output 04: với ba control plane (giả định), mất một máy vẫn ghi được, mất hai thì không. Thêm đúng MỘT control plane (thành hai) không cứu được gì — hai thành viên cần quorum 2, tức chịu mất 0. Bài 0.8 đã nói số thành viên nên lẻ; ở đây bạn thấy nó trong chính hồ sơ của mình. Raft sâu hơn sẽ học ở khoá <a href="/courses/distributed-systems">distributed-systems</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — tin vào bảng "mô phỏng" như tin kubectl.</strong> Output 01–04 do chương trình của bài tính theo quy tắc trong tài liệu; không có Kubernetes thật, không có etcd thật, không có TLS thật. Chúng dùng để HIỂU quy tắc và bắt lỗi hồ sơ sớm. Đến Chương 2, khi cụm thật chạy, mọi kết luận phải được kiểm lại bằng <code>kubectl</code> và <code>kubeadm certs check-expiration</code> trên cụm của bạn — nếu hai bên mâu thuẫn, tin cụm thật và sửa mô phỏng.</p></div>
<h3>7. 💡 Gợi ý — ba bậc, mở lần lượt</h3>
<p>Tự làm trước. Kẹt mới đọc gợi ý 1, rồi 2, rồi 3 (không phải khối bật-tắt; hãy tự kỷ luật dừng lại).</p>
<h4>Gợi ý 1 — hướng nghĩ</h4><p>Đọc từng dòng LỖI. Số đầu dòng là nhóm kiểm, câu sau số nói bạn vi phạm quy tắc nào. Hỏi: nếu đây là máy thật, tôi gõ lệnh gì trên máy hay đổi gì ở phần mềm máy ảo?</p>
<h4>Gợi ý 2 — chia loại</h4><p>Tám lỗi chia ba loại: (a) định danh — hostname, MAC; (b) tài nguyên và mạng — CPU, RAM, mạng con, dải địa chỉ chồng nhau; (c) quy trình — phiên bản dự định và snapshot. Loại (c) sửa bằng quyết định của bạn, loại (a) và (b) sửa ở máy rồi đo lại.</p>
<h4>Gợi ý 3 — gần lời giải</h4><p>Hostname: <code>hostnamectl set-hostname</code> trên từng máy. MAC trùng thường do sao chép đĩa máy ảo: tạo máy từ ảnh gốc thay vì sao chép. Dải địa chỉ chồng: giữ <code>podCIDR</code> là 10.244.0.0/16. Phiên bản: mọi kubelet phải KHÔNG mới hơn apiserver và không cũ quá ba minor.</p>
<h3>8. Tác vụ kiểu CKA (bài tập luyện — không phải đề thi thật)</h3>
<p><strong>Tác vụ 1 (3 phút):</strong> trên cp1, ghi vào <code>/tmp/node-info.txt</code> đúng một dòng gồm ba trường cách nhau một dấu cách: hostname, số CPU, RAM theo MiB mà <code>free -m</code> thấy. <strong>Tác vụ 2 (4 phút):</strong> không tạo gì lên cụm, sinh ra tệp <code>/tmp/rb.yaml</code> là một RoleBinding tên <code>cuong-dev-xem</code> trong namespace <code>labflow-dev</code>, gắn Role <code>dev-xem</code> cho người dùng <code>cuong</code>.</p>
<p>Lời giải bằng lệnh (đọc sau khi đã thử):</p>
<pre><code class="language-bash">echo "$(hostname) $(nproc) $(free -m | awk '/^Mem:/ {print $2}')" &gt; /tmp/node-info.txt
cat /tmp/node-info.txt

kubectl create rolebinding cuong-dev-xem --role=dev-xem --user=cuong -n labflow-dev --dry-run=client -o yaml &gt; /tmp/rb.yaml
cat /tmp/rb.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có máy ảo Linux) — trên cp1 của bạn, cần thấy:</strong> <code>/tmp/node-info.txt</code> có đúng một dòng ba trường, ví dụ tên máy, một con số CPU và một con số MiB; <code>/tmp/rb.yaml</code> có <code>kind: RoleBinding</code>, <code>namespace: labflow-dev</code>, <code>roleRef</code> trỏ Role <code>dev-xem</code> và <code>subjects</code> có người dùng <code>cuong</code>. <strong>Đạt khi:</strong> <code>awk 'NF==3' /tmp/node-info.txt</code> in ra chính dòng đó, và <code>grep -c cuong /tmp/rb.yaml</code> in ra số lớn hơn 0. Phần sinh RoleBinding bằng kubectl client đã chạy thật ở chương trình 03 phía trên (cùng lệnh, bản kubectl v1.34.1).</p></div>
<p>Khi đã có cụm thật (từ Chương 2), kiểm chứng phần phân quyền bằng chính cụm:</p>
<pre><code class="language-bash">kubectl create namespace labflow-dev
kubectl apply -f dev-xem-role.yaml -f /tmp/rb.yaml
kubectl auth can-i get pods --as cuong -n labflow-dev
kubectl auth can-i delete pods --as cuong -n labflow-dev</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên cụm của bạn, cần thấy:</strong> lệnh <code>can-i</code> thứ nhất in <code>yes</code>, lệnh thứ hai in <code>no</code> — đúng hai phán quyết đầu và thứ ba của output 03. <strong>Đạt khi:</strong> hai câu trả lời khớp mô phỏng; nếu lệch, mô phỏng sai, không phải cụm.</p></div>
<h3>9. Rubric chấm (tổng 10 điểm)</h3>
<table><thead><tr><th>Tiêu chí</th><th>Điểm</th><th>Đạt khi</th></tr></thead><tbody><tr><td>Hồ sơ đo từ máy thật</td><td>2</td><td>Đủ ba máy; số ra từ <code>preflight.sh</code>, MAC và hostname khác nhau</td></tr><tr><td>Bộ chấm sạch lỗi</td><td>3</td><td>Không còn LỖI; mỗi CẢNH BÁO có một câu lý do trong README</td></tr><tr><td>Đọc lỗi hồ sơ mẫu</td><td>1</td><td>Giải thích đúng cả 8 lỗi của <code>ho-so-loi.yaml</code> là lỗi máy hay lỗi tệp</td></tr><tr><td>Lịch nhắc chứng chỉ</td><td>1</td><td>Ngày nhắc = ngày dựng cụm + 335 ngày, ghi trong README</td></tr><tr><td>Báo cáo rủi ro etcd</td><td>1</td><td><code>docs/rui-ro-moc0.md</code> nêu đúng: mất cp1 ⇒ không ghi được; cách cứu theo ba tầng</td></tr><tr><td>Hai tác vụ kiểu CKA</td><td>1</td><td>Cả hai đạt tiêu chí kiểm trong thời gian gợi ý</td></tr><tr><td>Git và README</td><td>1</td><td>Repo có tag <code>moc-0</code>, README liệt kê tệp và cách chạy lại</td></tr></tbody></table>
<h3>10. Với cuongthai.com: một VPS, không có cụm — hồ sơ này nằm ở đâu?</h3>
<p>cuongthai.com không có "ba máy cần chung một mặt phẳng điều khiển": một VPS 6 GB RAM, Docker Compose, script <code>deploy-nha.sh</code>. Nên không có chuyện CIDR đè nhau, kubelet lệch phiên bản hay quorum. Nhưng tinh thần "kiểm máy trước khi động vào" thì có thật: ngày 18/08/2026 một lần deploy chết giữa chừng vì <code>no space left on device</code> khi đĩa VPS tụt còn 1,8 GB lúc build Next.js; trước đó cache build từng phình 7,6 GB trên chính đĩa chứa PostgreSQL. Job dọn đĩa chạy hằng tuần và việc chuyển build về máy nhà là cách đội xử lý — và một dòng <code>df</code> ở đầu script deploy chính là "preflight cỡ nhỏ" của cuongthai.com. Một VPS + script vẫn đủ. Hồ sơ YAML và bộ chấm chỉ đáng khi có NHIỀU máy phải thống nhất cấu hình, nhiều người dựng cụm, hoặc khách hàng đòi biên bản bàn giao.</p>
<h3>11. Ở công ty làm thế nào</h3>
<ul><li><strong>Hồ sơ nằm trong Git cạnh mã hạ tầng.</strong> Máy do Terraform/Ansible dựng (sẽ học kỹ ở khoá <a href="/courses/infrastructure-as-code">infrastructure-as-code</a>); kiểm tra sẵn sàng chạy như một bước của pipeline và kết quả đính vào change request.</li><li><strong>Khách tự host (ngân hàng, viễn thông — nói định tính):</strong> máy và dải mạng do đội hạ tầng của khách cấp. Nhận máy là chạy kiểm tra và lập biên bản; dải Pod/Service phải xin sao cho không đè mạng nội bộ của khách.</li><li><strong>Thực tập sinh tuần đầu:</strong> thường không được chạm vào cụm sống; việc hợp tầm là chạy kiểm tra chỉ-đọc, ghi lại kết quả và đọc runbook. Báo cáo kiểu "ba máy, chín nhóm kiểm, hai cảnh báo có lý do" là thứ mentor thích nhận.</li><li><strong>Lịch là của đội, không của một người:</strong> ngày gia hạn chứng chỉ và lịch nâng cấp (mỗi bản minor được vá khoảng một năm) nằm trong lịch chung hoặc ticket định kỳ.</li><li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và etcd nên nhóm kiểm 6–7 và rủi ro etcd gần như biến mất; còn lại — dải địa chỉ không đè VPC, phiên bản add-on, kích thước node — vẫn là việc của đội.</li></ul>
<h3>12. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher):</strong> "Trước khi chạy <code>kubeadm init</code> bạn kiểm gì trên máy?" <em>Mẫu:</em> CPU và RAM tối thiểu, hostname/MAC duy nhất, swap, đồng hồ đồng bộ, các máy thấy nhau qua mạng, dải Pod/Service không đè mạng máy. <em>Đào sâu:</em> "Vì sao hostname phải khác nhau?" — tên node mặc định lấy từ hostname, hai node cùng tên sẽ đụng nhau. <em>Lỗi hay gặp:</em> chỉ nói "cài kubeadm và kubelet" mà không nói gì tới kiểm tra.</p><p><strong>Câu 2 (intern/fresher):</strong> "kubelet 1.37 gia nhập cụm có apiserver 1.36 được không?" <em>Mẫu:</em> không — kubelet không được mới hơn apiserver, và được cũ hơn tối đa ba bản minor. <em>Đào sâu:</em> "Vậy nâng cấp theo thứ tự nào?" — control plane trước, node sau. <em>Lỗi hay gặp:</em> nhớ ngược chiều (cho rằng node mới hơn thì "an toàn hơn").</p><p><strong>Câu 3 (1–2 năm):</strong> "Cụm một control plane, một thành viên etcd: tắt control plane thì Pod trên worker có chết không?" <em>Mẫu:</em> container đang chạy trên worker vẫn chạy (kubelet giữ chúng) nhưng cụm không ghi được: không tạo, không sửa, không dời pod sang máy khác. <em>Đào sâu:</em> "Còn nếu tắt một worker thì Pod trên đó ra sao?" — node thành <code>NotReady</code>; sau khoảng chờ mặc định ~5 phút (<code>tolerationSeconds=300</code>) cụm đuổi Pod, và chỉ Pod do Deployment/ReplicaSet quản lý được tạo lại ở máy còn lại; Pod trần mất luôn. Tiếp: "Thêm một control plane nữa có tốt hơn không?" — không, hai thành viên cần quorum hai, chịu mất không máy nào; cần ba. <em>Lỗi hay gặp:</em> nói "thêm máy là luôn an toàn hơn".</p><p><strong>Câu 4 (3+ năm):</strong> "Bạn quản lý hạn chứng chỉ cho hai mươi cụm thế nào?" <em>Mẫu:</em> không dựa vào trí nhớ: kiểm hạn bằng <code>kubeadm certs check-expiration</code> (nhìn cột <code>RESIDUAL TIME</code>), đưa hạn thành chỉ số có cảnh báo, nâng cấp đúng lịch vì <code>kubeadm upgrade</code> tự gia hạn, còn gia hạn tay bằng <code>kubeadm certs renew all</code> thì phải khởi động lại pod tĩnh control plane, nhớ kubelet.conf xoay riêng, và diễn tập gia hạn trên cụm thử. <em>Đào sâu:</em> "CA hết hạn thì khác gì chứng chỉ lá?" — CA mặc định dài hơn nhiều nhưng khi hết hạn việc xử lý nặng hơn, phải lên kế hoạch riêng. <em>Lỗi hay gặp:</em> chỉ nhớ chứng chỉ client mà quên chứng chỉ phục vụ (serving).</p>
<h3>13. 🚀 Thử thách thêm</h3>
<ul><li>Thêm nhóm kiểm 10 vào bộ chấm: <code>preflight.sh</code> in thêm kết quả <code>nc -z</code> tới cổng 6443 của cp1 từ w1 và w2; bộ chấm báo LỖI nếu một máy không tới được.</li><li>Viết một workflow GitHub Actions chạy <code>01-cham-moc0.mjs</code> trên <code>ho-so-moc0.yaml</code> mỗi lần push và làm hỏng build nếu còn LỖI (giống cách cuongthai.com dùng Actions cho lint/typecheck).</li><li>Mở rộng chương trình 02 để đọc các tệp <code>.crt</code> thật trong <code>/etc/kubernetes/pki</code> sau khi bạn dựng cụm ở Chương 2.</li><li>Đoán trước, rồi kiểm chứng: nếu cp1 có 2 CPU nhưng chỉ cấp 1 GiB RAM, nhóm kiểm nào bắt được và dòng báo cáo sẽ ghi gì?</li></ul>
<h3>🛠 Mốc dự án 0 — ba máy của cụm LabFlow sẵn sàng</h3>
<p>Mốc này áp vào đề tài bạn đã đăng ký ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co">0.9</a> (và giới thiệu ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-8-bat-dau-tai-day">0.8</a>). Ba máy không đổi theo đề tài; đề tài chỉ đổi điều bạn ghi thêm vào hồ sơ. Đề tài tự chọn làm theo đúng các yêu cầu chung và thêm 2–3 câu: cụm phục vụ ai.</p>
<h4>✅ Yêu cầu bắt buộc của mốc</h4><ol><li>Thư mục <code>labflow-cluster/moc0/</code> trong Git gồm: <code>ho-so-moc0.yaml</code> (số đo thật), <code>preflight.sh</code>, <code>01-cham-moc0.mjs</code>, <code>README.md</code>, <code>docs/rui-ro-moc0.md</code>.</li><li>Báo cáo bộ chấm cho hồ sơ của bạn in <code>ĐẠT MỐC 0</code>; mỗi CẢNH BÁO có lý do trong README.</li><li>README ghi ngày nhắc gia hạn chứng chỉ (ngày dựng cụm + 335 ngày) — cập nhật lại khi bạn thực sự chạy <code>kubeadm init</code> ở Chương 2.</li><li>Trường <code>deTai</code> ghi mã đề tài (a–e) và một dòng ghi chú theo bảng dưới.</li><li>Đã chụp snapshot sạch của ba máy và <code>daChupSnapshot: true</code>.</li></ol>
<h4>⭐ Nâng cao (tuỳ chọn)</h4><ul><li>Một hồ sơ thứ hai cho phương án ba control plane (cần thêm RAM) và so sánh bảng rủi ro hai phương án.</li></ul>
<h4>🧭 Mốc này nghĩa là gì với từng đề tài</h4>
<table><thead><tr><th>Đề tài</th><th>Điều bạn ghi thêm vào hồ sơ</th></tr></thead><tbody><tr><td>(a) Cụm cho đồ án SWP391 của nhóm</td><td>Tên nhóm và số thành viên cần kubeconfig riêng (dùng ở Chương 5)</td></tr><tr><td>(b) Cụm "ngân hàng giả lập"</td><td>Liệt kê dữ liệu nhạy cảm giả lập sẽ nằm trong Secret (mã hoá Secret ở Chương 5)</td></tr><tr><td>(c) Cụm hai đội với quota và NetworkPolicy chặn mặc định</td><td>Tên hai đội và hai namespace dự kiến (quota ở Chương 8)</td></tr><tr><td>(d) Cụm có node GPU giả lập cho việc AI</td><td>Chọn w2 làm "máy GPU giả lập" trong ghi chú (taint/affinity ở Chương 7)</td></tr><tr><td>(e) Tự chọn</td><td>2–3 câu: cụm phục vụ ai, và mỗi giai đoạn của dự án bạn sẽ chứng minh được gì</td></tr></tbody></table>
<div class="callout ok"><p><strong>🎯 Đạt khi</strong></p><ul><li>Báo cáo bộ chấm cho <code>ho-so-moc0.yaml</code> của bạn in <code>ĐẠT MỐC 0</code> và hồ sơ do <code>preflight.sh</code> đo, không phải số mẫu.</li><li>README có ngày nhắc gia hạn chứng chỉ và lý do cho từng CẢNH BÁO.</li><li><code>docs/rui-ro-moc0.md</code> nêu được: mất cp1 thì không ghi được vào cụm, và ba tầng cứu.</li><li>Repo có tag <code>moc-0</code>.</li></ul></div>
<h4>📤 Nộp bài</h4><ul><li>link repo + tag <code>moc-0</code></li><li>ảnh chụp báo cáo bộ chấm có dòng <code>ĐẠT MỐC 0</code></li></ul><p>Dán link repo (và tag hoàn thành mốc này) vào khung nộp bài bên dưới bài này, tick các mục "Đạt khi", rồi đánh dấu mốc đã xong. Chương 1 bắt đầu mở nắp cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-3-quiz">làm bài kiểm tra chương 0 (0.3)</a> trước khi sang.</p>
<h3>✅ Lời giải tham khảo (làm xong mới đọc)</h3>
<p>Tám lỗi của <code>ho-so-loi.yaml</code>, loại lỗi và cách sửa trên máy thật:</p>
<table><thead><tr><th>#</th><th>Lỗi</th><th>Loại</th><th>Sửa ở đâu</th></tr></thead><tbody><tr><td>1</td><td>hostname trùng (<code>ubuntu</code> ở cp1 và w1)</td><td>Máy</td><td><code>sudo hostnamectl set-hostname cp1</code> (và <code>w1</code>), đo lại</td></tr><tr><td>2</td><td>MAC trùng giữa w1 và w2</td><td>Máy</td><td>Tạo lại máy từ ảnh gốc thay vì sao chép đĩa; đo lại</td></tr><tr><td>3</td><td>cp1 chỉ có 1 CPU</td><td>Máy</td><td>Đổi cấu hình máy ảo lên ít nhất 2 CPU (mục 4 của bài 0.1)</td></tr><tr><td>4</td><td>w1 cấp 1 GiB RAM</td><td>Máy</td><td>Đổi cấu hình máy ảo lên ít nhất 2 GiB</td></tr><tr><td>5</td><td>w2 ở mạng con khác (192.168.65.x)</td><td>Máy</td><td>Đặt IP cùng dải với cp1 và w1</td></tr><tr><td>6</td><td>podCIDR 192.168.0.0/16 đè mạng node</td><td>Quyết định</td><td>Đổi <code>podCIDR</code> thành 10.244.0.0/16 (cũng là giá trị sẽ đưa vào cấu hình kubeadm ở Chương 2)</td></tr><tr><td>7</td><td>lệch phiên bản: w1 mới hơn apiserver, w2 cũ hơn quá 3 minor</td><td>Quyết định</td><td>Chọn một bản cho cả cụm; kubelet cùng minor hoặc cũ hơn tối đa 3</td></tr><tr><td>8</td><td>chưa chụp snapshot sạch</td><td>Quy trình</td><td>Chụp snapshot ba máy rồi đặt <code>daChupSnapshot: true</code></td></tr></tbody></table>
<p>Sau khi sửa, hồ sơ của bạn sẽ giống <code>ho-so-mau.yaml</code> ở các trường lỗi, và báo cáo cho hồ sơ mẫu ở mục 3 là dạng bạn muốn thấy: 13 dòng ĐẠT, 0 lỗi, 0 cảnh báo. Mẫu <code>docs/rui-ro-moc0.md</code> (tự viết lại bằng lời của bạn):</p>
<pre><code class="language-text">labflow-cluster/moc0/
  ho-so-moc0.yaml
  preflight.sh
  01-cham-moc0.mjs
  README.md              # ngày nhắc gia hạn + lý do từng CẢNH BÁO
  docs/rui-ro-moc0.md    # tắt cp1 =&gt; không ghi được; cứu: snapshot VM -&gt; sao lưu etcd (Ch.4) -&gt; thêm control plane</code></pre>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo thư mục <code>labflow-cluster/moc0</code>, chạy <code>npm init -y</code> và <code>npm install js-yaml@4</code>; lưu <code>01-cham-moc0.mjs</code>, <code>ho-so-mau.yaml</code>, <code>ho-so-loi.yaml</code> và chạy bộ chấm trên cả hai hồ sơ.</li><li>Đếm dòng LỖI và CẢNH BÁO của hồ sơ lỗi; so với 8 và 5 ở mục 3.</li><li>Sửa ba lỗi đầu tiên trong bản sao của hồ sơ lỗi và chạy lại: số LỖI phải giảm đúng 3 (nếu một lỗi sinh thêm dòng khác, ghi lại vì sao).</li><li>Trên cp1 chạy <code>bash preflight.sh</code> và dán chín dòng vào khối cp1 của hồ sơ của bạn.</li></ol><p><strong>Đạt khi:</strong> báo cáo hồ sơ mẫu in <code>ĐẠT MỐC 0</code>, hồ sơ lỗi in <code>CHƯA ĐẠT MỐC 0</code> và bạn giải thích được vì sao, và <code>preflight.sh</code> ra đủ chín dòng trên cp1.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid"><div class="kv"><span class="k">preflight (kiểm tra trước khi bay)</span><span class="v">Bộ kiểm chỉ-đọc chạy trước khi dựng cụm để bắt lỗi máy sớm.</span></div><div class="kv"><span class="k">hồ sơ sẵn sàng (readiness dossier)</span><span class="v">Tệp YAML ghi số đo thật của từng máy, là đầu vào của bộ chấm.</span></div><div class="kv"><span class="k">CIDR chồng nhau (overlapping CIDR)</span><span class="v">Hai dải địa chỉ dùng chung một phần; mạng node, Pod và Service phải tách nhau.</span></div><div class="kv"><span class="k">quorum (số đại biểu tối thiểu)</span><span class="v">Đa số thành viên etcd; dưới mức này cụm không ghi được.</span></div><div class="kv"><span class="k">lệch phiên bản (version skew)</span><span class="v">Chênh phiên bản giữa các thành phần; kubelet không được mới hơn apiserver.</span></div><div class="kv"><span class="k">CN và O (tên chung và tổ chức)</span><span class="v">Hai trường chủ thể của chứng chỉ client: Kubernetes lấy CN làm người dùng, O làm nhóm.</span></div><div class="kv"><span class="k">Role / RoleBinding (vai trò / gắn vai trò)</span><span class="v">Role liệt kê quyền trong một namespace; RoleBinding gắn quyền đó cho người dùng hoặc nhóm.</span></div><div class="kv"><span class="k">kubelet (tác nhân của node)</span><span class="v">Chương trình chạy trên mỗi node, nhận việc từ control plane và khởi chạy container.</span></div><div class="kv"><span class="k">apiserver (máy chủ API)</span><span class="v">Cửa duy nhất của cụm: mọi lệnh kubectl và mọi thành phần đều gọi qua nó.</span></div><div class="kv"><span class="k">taint (vết đánh dấu node)</span><span class="v">Dấu trên node khiến Pod thường không được xếp vào, trừ Pod khai báo chịu được; control plane kubeadm có sẵn một taint.</span></div><div class="kv"><span class="k">subresource (tài nguyên con)</span><span class="v">Phần con có quyền riêng của một tài nguyên, ví dụ pods/log tách khỏi pods.</span></div><div class="kv"><span class="k">snapshot máy ảo (ảnh chụp trạng thái)</span><span class="v">Điểm khôi phục nhanh của cả máy ảo, khác với bản sao etcd của cụm.</span></div></div>
<h3>📌 Tóm tắt</h3>
<ul><li>Mốc 0 không phải "cài xong máy" mà là hồ sơ ĐO được chứng minh ba máy đủ điều kiện dựng cụm.</li><li>Lỗi hồ sơ sửa ở máy rồi đo lại; sửa số trong YAML chỉ làm báo cáo xanh giả.</li><li>Dải mạng node, Pod và Service không được chồng nhau; kubelet không được mới hơn apiserver.</li><li>Mọi chứng chỉ lá hết hạn gần như cùng lúc: đặt nhắc 335 ngày sau ngày dựng, không dựa vào trí nhớ.</li><li>Cụm một control plane có một thành viên etcd: mất cp1 là mất khả năng ghi; cứu bằng snapshot VM, bản sao etcd, rồi thêm control plane.</li><li>Output 01–04 là mô phỏng theo tài liệu; đến khi có cụm thật, tin cụm thật.</li></ul>
<h3>📚 Tài liệu đọc thêm</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener"><span class="lc-ico">📜</span><span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Trang chính thức: điều kiện máy, dải mạng Pod và các bước kubeadm init — đối chiếu với nhóm kiểm của bộ chấm.</span></span></a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener"><span class="lc-ico">📏</span><span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Quy tắc lệch phiên bản mà nhóm kiểm 7 áp dụng; đọc bảng chính thức trước khi chọn phiên bản cho cụm.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener"><span class="lc-ico">🔐</span><span class="lc-body"><span class="lc-title">PKI certificates and requirements</span><span class="lc-sub">Danh sách chứng chỉ và tệp trong /etc/kubernetes/pki — nền cho chương trình 02 và Chương 5.</span></span></a>
<a class="link-card" href="https://kubernetes.io/docs/reference/access-authn-authz/rbac/" target="_blank" rel="noopener"><span class="lc-ico">🛂</span><span class="lc-body"><span class="lc-title">Using RBAC Authorization</span><span class="lc-sub">Quy tắc Role/RoleBinding mà chương trình 03 mô phỏng, kể cả subresource như pods/log.</span></span></a>
</div>
`,
    },
    {
      title: "0.3 — Chapter 0 quiz (8 questions)|||0.3 — Kiểm tra Chương 0 (8 câu)",
      slug: "cka-0-3-quiz",
      type: "QUIZ",
      isFreePreview: true,
      description: "Tám câu tình huống ôn chương 0: đường đi của request, quorum etcd, nâng cấp từng minor, gia hạn chứng chỉ, sao lưu ngoài máy, webhook Fail, dải mạng không chồng nhau và hồ sơ lab.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 0 · Lesson 0.3 · Quiz</span>
<h2>Check what stuck: eight questions on how a cluster is run, and how it dies</h2>
<p class="lead">Eight scenario questions that follow the order of chapter 0: the request path and quorum (0.8), the black days of a self-managed cluster (0.9), the lab network (0.1) and the readiness dossier (0.2). Answer from memory, then read the explanation of every question, including the ones you got right.</p>
<div class="callout ok"><p>Aim for 7/8. The two that matter most in real work: knowing that a renewed certificate still needs a restart and a fresh kubeconfig (question 4), and knowing that a backup kept beside the disk it protects is not a backup (question 5). You need a kind cluster only for the practice at the bottom; the questions themselves need none.</p></div>
<h3>Self-check before you start</h3>
<ul>
<li>I can name the six steps a kubectl request passes before it is stored, and say that 401 comes from authentication, and that 403 comes from authorization (RBAC) or from an admission rejection, told apart by the wording of the message.</li>
<li>I can compute the quorum of an etcd cluster and explain why an even number of members buys nothing.</li>
<li>I can say why a Kubernetes 1.33 cluster cannot jump straight to 1.37, and which part is upgraded first.</li>
<li>I can list what must follow <code>kubeadm certs renew all</code> before kubectl works again.</li>
<li>I can explain why a snapshot on the same disk as etcd is not a backup, and what a webhook with <code>failurePolicy: Fail</code> can do to a cluster.</li>
<li>I can check that the node, Pod and Service ranges do not overlap before <code>kubeadm init</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Trap — "renew finished, so it is fixed" and "four members is safer than three".</strong> These are two common mistakes in real operations. Renewing replaces files on disk only: the running control-plane processes and your old kubeconfig still hold the expired certificate. And a fourth etcd member raises the quorum from 2 to 3 without raising the number of failures you can survive (still 1). Re-read sections 6 and 7 of lesson 0.8 and section 2 of lesson 0.9 if either surprised you.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.8</span><span class="lz-t">The map</span><span class="lz-d">One door (apiserver), one ledger (etcd), the request path, quorum, version skew.</span></div>
<div class="lz-step"><span class="lz-k">0.9</span><span class="lz-t">Four black days</span><span class="lz-d">Expired certificates, no backup outside the machine, a leap upgrade, a dead webhook.</span></div>
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">The lab</span><span class="lz-d">Three VMs, kind, and three network ranges that must not overlap.</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">The dossier</span><span class="lz-d">Measure the machines, run the grader, fix errors on the machine, not in the file.</span></div>
</div>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Take the quiz without opening the lessons, then note the questions you missed.</li>
<li>For each miss, reopen the lesson named in the explanation and re-run its program (for example the quorum or the version-skew simulation).</li>
<li>On your kind cluster from lesson 0.1, run <code>kubectl -n kube-system get pods</code> and name the four control-plane Pods without looking.</li>
<li>Write, in your own words and in three lines, why cuongthai.com (one VPS, Docker Compose, scripts) needs none of this today.</li>
</ol>
<p><strong>Done when:</strong> you score at least 7/8 and can explain each wrong option of question 4 and question 5 aloud.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quorum</span><span class="v">The majority of etcd members, floor(n/2)+1, needed to write.</span></div>
<div class="kv"><span class="k">Admission</span><span class="v">The last check of the apiserver before a write to etcd.</span></div>
<div class="kv"><span class="k">Version skew</span><span class="v">The allowed version gap between cluster components.</span></div>
<div class="kv"><span class="k">Static pod</span><span class="v">A Pod the kubelet runs from a file on the node, without the apiserver.</span></div>
<div class="kv"><span class="k">failurePolicy</span><span class="v">What the apiserver does when a webhook call fails: Fail or Ignore.</span></div>
<div class="kv"><span class="k">Snapshot</span><span class="v">A point-in-time copy of etcd data, useful only off the machine and after a rehearsed restore.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A request passes authentication, authorization, mutating admission, schema check, validating admission, then etcd.</li>
<li>Quorum is a strict majority; odd member counts are chosen because even ones add cost, not tolerance.</li>
<li>kubeadm upgrades one minor at a time, control plane first, workers after drain.</li>
<li>Renewing certificates needs a restart of the static pods and a new kubeconfig.</li>
<li>A backup off the machine and a rehearsed restore are the only proof; a Fail webhook needs namespace exclusions.</li>
<li>Fix lab errors on the machine and measure again; never edit the report.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">The official rules behind question 3: which components may differ by how many minor versions.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Check, renew and the restart that must follow: the answer to question 4.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Admin · Start here (2/2)</span><span class="lc-sub">The four black days behind questions 4 to 6, with runnable demos.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 0 · Bài 0.3 · Kiểm tra</span>
<h2>Xem thử đọng lại được gì: tám câu về cách một cụm được vận hành, và cách nó chết</h2>
<p class="lead">Tám câu tình huống theo đúng thứ tự chương 0: đường đi của request và quorum (0.8), những ngày đen của cụm tự quản trị (0.9), mạng của lab (0.1) và hồ sơ sẵn sàng (0.2). Trả lời bằng trí nhớ, rồi đọc lời giải thích của MỌI câu, kể cả câu bạn đã làm đúng.</p>
<div class="callout ok"><p>Hãy nhắm 7/8. Hai câu quan trọng nhất trong việc thật: biết rằng chứng chỉ gia hạn xong vẫn cần khởi động lại và chép kubeconfig mới (câu 4), và biết rằng bản sao lưu cất cạnh chính cái đĩa nó bảo vệ thì không phải bản sao lưu (câu 5). Chỉ phần thực hành ở cuối cần cụm kind; còn tám câu hỏi thì không cần cụm nào.</p></div>
<h3>Tự kiểm trước khi làm</h3>
<ul>
<li>Tôi kể được sáu bước một request kubectl đi qua trước khi được lưu, và nói được 401 do xác thực, còn 403 do phân quyền (RBAC) hoặc do admission từ chối, phân biệt qua nội dung thông báo.</li>
<li>Tôi tính được quorum (số đại biểu tối thiểu) của cụm etcd và giải thích được vì sao số thành viên chẵn không mua thêm được gì.</li>
<li>Tôi giải thích được vì sao cụm Kubernetes 1.33 không nhảy thẳng lên 1.37, và phần nào được nâng trước.</li>
<li>Tôi liệt kê được những việc phải làm sau <code>kubeadm certs renew all</code> thì kubectl mới chạy lại.</li>
<li>Tôi giải thích được vì sao snapshot cùng đĩa với etcd không phải bản sao lưu, và một webhook có <code>failurePolicy: Fail</code> có thể làm gì với cụm.</li>
<li>Tôi kiểm được dải của node, Pod và Service không chồng nhau trước <code>kubeadm init</code>.</li>
</ul>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "renew xong là sửa xong" và "bốn thành viên an toàn hơn ba".</strong> Đây là hai sai lầm hay gặp khi vận hành thật. Gia hạn chỉ thay tệp trên đĩa: các tiến trình control plane đang chạy và kubeconfig cũ của bạn vẫn giữ chứng chỉ hết hạn. Còn thành viên etcd thứ tư làm quorum tăng từ 2 lên 3 mà số lỗi chịu được không tăng (vẫn là 1). Nếu một trong hai làm bạn bất ngờ, đọc lại mục 6 và 7 của bài 0.8 và mục 2 của bài 0.9.</p></div>
<div class="lz-flow">
<div class="lz-step"><span class="lz-k">0.8</span><span class="lz-t">Bản đồ</span><span class="lz-d">Một cửa (apiserver), một sổ cái (etcd), đường đi của request, quorum, lệch phiên bản.</span></div>
<div class="lz-step"><span class="lz-k">0.9</span><span class="lz-t">Bốn ngày đen</span><span class="lz-d">Chứng chỉ hết hạn, không có bản sao ngoài máy, nâng cấp nhảy cóc, webhook chết.</span></div>
<div class="lz-step"><span class="lz-k">0.1</span><span class="lz-t">Lab</span><span class="lz-d">Ba máy ảo, kind, và ba dải mạng không được chồng nhau.</span></div>
<div class="lz-step"><span class="lz-k">0.2</span><span class="lz-t">Hồ sơ</span><span class="lz-d">Đo máy, chạy bộ chấm, sửa lỗi ở máy chứ không sửa ở tệp.</span></div>
</div>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Làm quiz mà không mở bài, rồi ghi lại các câu bạn sai.</li>
<li>Với mỗi câu sai, mở lại bài được nêu trong lời giải thích và chạy lại chương trình của bài đó (ví dụ mô phỏng quorum hay mô phỏng lệch phiên bản).</li>
<li>Trên cụm kind dựng ở bài 0.1, chạy <code>kubectl -n kube-system get pods</code> và nói tên bốn Pod của control plane mà không nhìn bài.</li>
<li>Viết ba dòng bằng lời của bạn: vì sao cuongthai.com (một VPS, Docker Compose, script) hiện chưa cần những thứ này.</li>
</ol>
<p><strong>Đạt khi:</strong> bạn được ít nhất 7/8 và giải thích thành lời được từng phương án sai của câu 4 và câu 5.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
<div class="kv"><span class="k">Quorum (số đại biểu tối thiểu)</span><span class="v">Đa số thành viên etcd, ⌊n/2⌋+1, cần có để ghi được.</span></div>
<div class="kv"><span class="k">Admission (kiểm duyệt cuối)</span><span class="v">Bước kiểm cuối của apiserver trước khi ghi etcd.</span></div>
<div class="kv"><span class="k">Version skew (độ lệch phiên bản)</span><span class="v">Khoảng chênh phiên bản được phép giữa các thành phần của cụm.</span></div>
<div class="kv"><span class="k">Static pod (pod tĩnh)</span><span class="v">Pod do kubelet chạy từ một tệp trên node, không qua apiserver.</span></div>
<div class="kv"><span class="k">failurePolicy (chính sách khi lỗi)</span><span class="v">Việc apiserver làm khi lời gọi webhook lỗi: Fail hoặc Ignore.</span></div>
<div class="kv"><span class="k">Snapshot (bản chụp)</span><span class="v">Bản sao dữ liệu etcd tại một thời điểm; chỉ có giá trị khi nằm ngoài máy và đã diễn tập khôi phục.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Một request đi qua xác thực, phân quyền, admission mutating, kiểm schema, admission validating rồi mới tới etcd.</li>
<li>Quorum là đa số tuyệt đối; người ta chọn số thành viên lẻ vì số chẵn chỉ tốn thêm máy chứ không thêm khả năng chịu lỗi.</li>
<li>kubeadm chỉ nâng từng bản minor, control plane trước, worker sau khi drain.</li>
<li>Gia hạn chứng chỉ phải đi kèm khởi động lại static pod và chép kubeconfig mới.</li>
<li>Bản sao ngoài máy và một lần khôi phục đã diễn tập là bằng chứng duy nhất; webhook Fail cần loại trừ namespace.</li>
<li>Lỗi ở lab thì sửa ở máy rồi đo lại; không bao giờ sửa báo cáo.</li>
</ul>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Quy tắc chính thức đằng sau câu 3: các thành phần được lệch nhau bao nhiêu bản minor.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🪪</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Kiểm tra, gia hạn và việc khởi động lại phải đi kèm: đáp án câu 4.</span></span>
</a>
<a class="link-card" href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-9-bat-dau-khi-khong-co" target="_blank" rel="noopener">
  <span class="lc-ico">🔗</span>
  <span class="lc-body"><span class="lc-title">Quản trị cụm · Bắt đầu tại đây (2/2)</span><span class="lc-sub">Bốn ngày đen đứng sau câu 4 tới 6, kèm demo chạy được.</span></span>
</a>
</div>
`,
      quiz: {
        "timeLimitSeconds": 720,
        "questions": [
          {
            "question": "User cuong (valid client certificate) runs kubectl create for a Pod using image nginx:latest. The API server answers 403 with a message from an admission policy: \"image tag not pinned\". Which statement about this request is correct?|||Người dùng cuong (chứng chỉ client hợp lệ) chạy kubectl create một Pod dùng ảnh nginx:latest. API server trả 403 kèm thông báo của một chính sách admission: \"ảnh không ghim tag\". Nhận định nào về request này là đúng?",
            "options": [
              "It failed at authentication: the client certificate was rejected, so the request never reached RBAC or admission|||Nó hỏng ở bước xác thực: chứng chỉ client bị từ chối nên request không bao giờ tới RBAC hay admission",
              "It failed at authorization: RBAC does not allow create on pods, so no admission check ran|||Nó hỏng ở bước phân quyền: RBAC không cho create pods nên không có kiểm tra admission nào chạy",
              "It passed authentication, RBAC and schema checks; validating admission refused it before any write to etcd|||Nó qua xác thực, RBAC và kiểm schema; admission validating từ chối trước khi ghi gì vào etcd",
              "It was written to etcd first, and the scheduler then removed the Pod because of the policy|||Nó được ghi vào etcd trước, rồi scheduler xoá Pod đó vì chính sách"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right. The order is authentication → authorization → mutating admission → schema check → validating admission → write to etcd. A 403 that names an admission policy means the earlier steps already passed, and the write to etcd never happened. B is the tempting one because 403 is often RBAC; but if RBAC had refused, the message would be a Forbidden from authorization and no admission policy would have been consulted. A would be a 401 (or an x509 error at the TLS handshake), not 403. D is wrong because the scheduler only assigns nodes; rejecting happens before the write.|||VI: C đúng. Thứ tự là xác thực → phân quyền → admission mutating → kiểm schema → admission validating → ghi etcd. Một mã 403 nêu tên chính sách admission nghĩa là các bước trước đã qua, và việc ghi etcd chưa hề xảy ra. B hấp dẫn nhất vì 403 hay là RBAC; nhưng nếu RBAC từ chối thì thông báo là Forbidden của phân quyền và chính sách admission chưa được hỏi tới. A sẽ là 401 (hoặc lỗi x509 ở bắt tay TLS), không phải 403. D sai vì scheduler chỉ gán node; việc từ chối xảy ra trước khi ghi."
          },
          {
            "question": "A cluster has 4 etcd members and two of the machines die. Can the cluster still accept writes, and what should the team change?|||Một cụm có 4 thành viên etcd và hai máy chết. Cụm còn ghi được không, và đội nên đổi gì?",
            "options": [
              "No: quorum of 4 is 3 and only 2 are left; use an odd count, such as 5, to survive two losses|||Không: quorum của 4 là 3 mà chỉ còn 2; muốn chịu mất hai máy thì dùng số lẻ, như 5",
              "Yes: 2 of 4 is half, which is enough for a majority; just replace the two dead machines when convenient|||Còn: 2 trên 4 là một nửa, đủ cho đa số; chỉ cần thay hai máy hỏng khi nào tiện",
              "Partly: etcd keeps serving every read and refuses only writes, so four members are fine as they are|||Một phần: etcd vẫn phục vụ mọi lệnh đọc và chỉ từ chối ghi, nên giữ bốn thành viên là ổn",
              "No, and the data is lost because the two survivors delete their copies; restore from a snapshot|||Không, và dữ liệu mất vì hai thành viên còn sống tự xoá bản của mình; phải khôi phục từ snapshot"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. Quorum is floor(n/2)+1, so 4 members need 3 votes and can lose only 1; a fifth member would raise the tolerance to 2. B is tempting because \"half\" feels like enough, but a majority must be MORE than half. C is wrong: without quorum etcd refuses writes and linearizable reads too, so the apiserver can only serve its cache. D confuses losing quorum with losing data: the survivors keep their data, which is why a lost quorum is not the same as lost data.|||VI: A đúng. Quorum là ⌊n/2⌋+1 nên 4 thành viên cần 3 phiếu và chỉ chịu mất 1; thêm thành viên thứ năm mới nâng mức chịu lỗi lên 2. B hấp dẫn vì \"một nửa\" nghe như đủ, nhưng đa số phải LỚN HƠN một nửa. C sai: mất quorum thì etcd từ chối cả ghi lẫn đọc tuyến tính, apiserver chỉ còn phục vụ dữ liệu trong cache. D lẫn mất quorum với mất dữ liệu: các thành viên còn sống vẫn giữ dữ liệu, nên mất quorum không đồng nghĩa mất dữ liệu."
          },
          {
            "question": "A forgotten cluster runs Kubernetes 1.33 (control plane and two workers). The team wants 1.37 tonight and runs kubeadm upgrade apply v1.37.x on the control plane. What is the correct expectation and plan?|||Một cụm bị bỏ quên đang chạy Kubernetes 1.33 (control plane và hai worker). Đội muốn lên 1.37 ngay đêm nay và chạy kubeadm upgrade apply v1.37.x trên control plane. Kỳ vọng và kế hoạch đúng là gì?",
            "options": [
              "It works if both workers are drained first, because draining a node lifts the version skew limit for its kubelet|||Chạy được nếu drain cả hai worker trước, vì drain gỡ giới hạn lệch phiên bản cho kubelet của node đó",
              "It works, and 1.33 kubelets can stay forever because there is no skew limit|||Chạy được, và kubelet 1.33 ở lại mãi vì không có giới hạn lệch phiên bản",
              "Upgrade the workers first and the control plane last, so a kubelet is never behind the apiserver|||Nâng worker trước và control plane sau cùng, để kubelet không bao giờ tụt sau apiserver",
              "kubeadm refuses to skip minors: go 1.34, 1.35, 1.36, 1.37, control plane first and then workers each time|||kubeadm từ chối nhảy minor: đi 1.34, 1.35, 1.36, 1.37, mỗi bậc control plane trước rồi tới worker"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: kubeadm upgrades one minor version at a time, and the version skew policy says a kubelet may not be newer than the apiserver and may be at most 3 minors older. Going 1.33 to 1.37 would leave a 4-minor gap. C is the tempting one because it sounds like \"keep kubelets safe\", but it is backwards: the control plane always goes first, since a kubelet newer than the apiserver is not allowed. A is wrong because draining moves Pods, it does not change any version rule.|||VI: D đúng: kubeadm chỉ nâng từng bản minor, và chính sách lệch phiên bản nói kubelet không được mới hơn apiserver và chỉ được cũ hơn tối đa 3 minor. Nhảy 1.33 lên 1.37 để lại khoảng cách 4 minor. C hấp dẫn nhất vì nghe như \"bảo vệ kubelet\", nhưng ngược: control plane luôn đi trước, vì kubelet mới hơn apiserver là không được phép. A sai vì drain chỉ dời Pod, không đổi quy tắc phiên bản nào."
          },
          {
            "question": "Exactly one year after kubeadm init, every kubectl call fails with \"x509: certificate has expired or is not yet valid\"; Pods keep running. On the single control-plane node an engineer runs kubeadm certs renew all and check-expiration now shows about 365 days, yet kubectl still fails with the same error. What is missing?|||Đúng một năm sau kubeadm init, mọi lệnh kubectl đều lỗi \"x509: certificate has expired or is not yet valid\"; các Pod vẫn chạy. Trên node control plane duy nhất, một kỹ sư chạy kubeadm certs renew all và check-expiration giờ báo khoảng 365 ngày, nhưng kubectl vẫn lỗi y như cũ. Thiếu bước nào?",
            "options": [
              "Nothing is missing: wait about a day for the new certificates to propagate to the CA and to every node|||Không thiếu gì: chờ chừng một ngày để chứng chỉ mới lan sang CA và sang mọi node của cụm",
              "Restart the control-plane static pods, and copy the new admin.conf over the old ~/.kube/config|||Khởi động lại các static pod của control plane, và chép admin.conf mới đè lên ~/.kube/config cũ",
              "The CA must be renewed first with certs renew ca, because leaf certificates cannot outlive an older CA|||Phải gia hạn CA trước bằng certs renew ca, vì chứng chỉ lá không được sống lâu hơn CA cũ đã ký ra nó",
              "Renewal in place is impossible; the cluster must be rebuilt with kubeadm init --force|||Không gia hạn tại chỗ được; phải dựng lại cụm bằng kubeadm init --force"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right. Renewing only replaces files on disk; the running control-plane processes keep the old certificates in memory until their static pods restart, and kubectl still reads the expired client certificate in ~/.kube/config. Test first with sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes. C is tempting but the cluster CA is valid for 10 years by default, so only the leaf certificates expired. A and D invent propagation delays and rebuilds that kubeadm does not need.|||VI: B đúng. Gia hạn chỉ thay tệp trên đĩa; các tiến trình control plane đang chạy vẫn giữ chứng chỉ cũ trong bộ nhớ tới khi static pod được khởi động lại, và kubectl vẫn đọc chứng chỉ client hết hạn trong ~/.kube/config. Kiểm trước bằng sudo kubectl --kubeconfig /etc/kubernetes/admin.conf get nodes. C hấp dẫn nhưng CA của cụm mặc định hạn 10 năm, chỉ các chứng chỉ lá hết hạn. A và D bịa ra độ trễ lan truyền và việc dựng lại mà kubeadm không cần."
          },
          {
            "question": "A team runs etcdctl snapshot save every hour from cron, writing to /var/backups on the same control-plane node. That node's disk fails. What do they have, and what should they have done?|||Một đội chạy etcdctl snapshot save mỗi giờ từ cron, ghi vào /var/backups ngay trên node control plane. Đĩa của node đó hỏng. Họ có gì, và lẽ ra nên làm gì?",
            "options": [
              "A backup at most one hour old: replace the disk, then run etcdutl snapshot restore on the file in /var/backups|||Một bản sao tối đa một giờ tuổi: thay đĩa rồi chạy etcdutl snapshot restore trên tệp trong /var/backups",
              "A partial backup, because snapshots only protect against corruption after a kubeadm upgrade|||Một bản sao một phần, vì snapshot chỉ bảo vệ khỏi hỏng dữ liệu sau khi kubeadm upgrade",
              "Effectively none: the copies died with the disk; ship snapshots off the node and rehearse a restore|||Thực chất không có: bản sao chết cùng đĩa; phải chép snapshot ra ngoài node và diễn tập khôi phục",
              "A backup, because etcd replicates itself and makes snapshot files unnecessary anyway|||Có bản sao, vì etcd tự nhân bản và dù sao cũng khiến tệp snapshot thành thừa"
            ],
            "correctIndex": 2,
            "points": 1,
            "explanation": "EN: C is right: a backup stored beside the thing it protects dies with it, and one that has never been restored is not proven. A is the tempting one because the schedule is good (hourly means at most about an hour of changes lost), but the files lived on the failed disk. D mixes up replication with backup: replication copies mistakes and spreads corruption to every member.|||VI: C đúng: bản sao cất cạnh thứ nó bảo vệ thì chết cùng nó, và bản chưa từng khôi phục thì chưa được chứng minh. A hấp dẫn nhất vì lịch rất tốt (mỗi giờ nghĩa là mất tối đa chừng một giờ thay đổi), nhưng các tệp nằm trên chính đĩa đã hỏng. D lẫn nhân bản với sao lưu: nhân bản cũng sao chép luôn lỗi và lan hỏng sang mọi thành viên."
          },
          {
            "question": "A policy webhook (failurePolicy: Fail, no namespaceSelector) runs as a Deployment inside the cluster. Its Pods crash, and now every Pod creation is rejected, including the webhook's own replacement Pods. What is the fastest way out, and the lasting fix?|||Một webhook chính sách (failurePolicy: Fail, không có namespaceSelector) chạy như một Deployment ngay trong cụm. Các Pod của nó sập, và giờ mọi lần tạo Pod đều bị từ chối, kể cả Pod thay thế của chính webhook. Lối thoát nhanh nhất là gì, và cách sửa lâu dài?",
            "options": [
              "As admin, delete the webhook configuration or set it to Ignore; later exclude its own namespace and add replicas|||Dùng quyền admin xoá cấu hình webhook hoặc đặt Ignore; sau đó loại namespace của nó và thêm bản sao",
              "Restart kube-apiserver, because webhook results are cached in its memory; then raise timeoutSeconds so the cache lasts|||Khởi động lại kube-apiserver, vì kết quả webhook được cache trong bộ nhớ; rồi tăng timeoutSeconds cho cache sống lâu",
              "Renew all cluster certificates, because a webhook failure always means an expired one; then renew them monthly|||Gia hạn mọi chứng chỉ của cụm, vì lỗi webhook luôn do chứng chỉ hết hạn; rồi đặt lịch gia hạn hằng tháng",
              "Delete the webhook's Pods again and again until the apiserver happens to admit one|||Xoá Pod của webhook lặp đi lặp lại cho tới khi apiserver tình cờ cho một Pod qua"
            ],
            "correctIndex": 0,
            "points": 1,
            "explanation": "EN: A is right. With failurePolicy Fail the apiserver rejects whenever the call fails, and since the webhook's own Pods are gated by it, it can never come back by itself. Removing or loosening the configuration (an admin action that the Pod webhook does not gate) breaks the loop; the lasting fix is namespaceSelector exclusions, a short timeout and more replicas. B is tempting because restarts feel safe, but nothing is cached: the call is simply failing. D can never succeed, since each attempt hits the same Fail policy.|||VI: A đúng. Với failurePolicy Fail, apiserver từ chối mỗi khi lời gọi lỗi, và vì Pod của chính webhook cũng bị nó gác nên nó không thể tự sống lại. Xoá hoặc nới cấu hình (thao tác quản trị mà webhook gác Pod không chặn) phá vòng luẩn quẩn; cách sửa lâu dài là loại namespace bằng namespaceSelector, timeout ngắn và nhiều bản sao. B hấp dẫn vì khởi động lại nghe an toàn, nhưng không có gì được cache: lời gọi đơn giản là đang lỗi. D không bao giờ thành công vì mỗi lần thử đều dính cùng chính sách Fail."
          },
          {
            "question": "Three VMs sit on 192.168.64.0/24. A tutorial's kubeadm init --pod-network-cidr=192.168.0.0/16 was copied unchanged. Nodes show Ready, but traffic to some addresses takes the wrong route. What is the cause and the fix?|||Ba máy ảo nằm trong 192.168.64.0/24. Lệnh kubeadm init --pod-network-cidr=192.168.0.0/16 của một hướng dẫn được chép nguyên. Các node báo Ready, nhưng lưu lượng tới một số địa chỉ đi nhầm đường. Nguyên nhân và cách sửa là gì?",
            "options": [
              "w1 has too little RAM, so its routes are dropped; give every worker 4 GiB and reboot|||w1 thiếu RAM nên bảng định tuyến bị rớt; cấp cho mỗi worker 4 GiB rồi khởi động lại",
              "Swap is still on, so packets are delayed; turn swap off on all three machines|||Swap vẫn bật nên gói tin bị trễ; tắt swap trên cả ba máy",
              "The Pod range must equal the VM network so that Pods and VMs can talk; set 192.168.64.0/24 in both init and the CNI|||Dải Pod phải bằng mạng máy ảo thì Pod và máy mới nói chuyện được; đặt 192.168.64.0/24 ở cả init lẫn CNI",
              "192.168.0.0/16 contains the VM network; pick a range outside it, such as 10.244.0.0/16, for init and the CNI|||192.168.0.0/16 bao trùm mạng máy ảo; chọn dải nằm ngoài, như 10.244.0.0/16, cho cả init lẫn CNI"
            ],
            "correctIndex": 3,
            "points": 1,
            "explanation": "EN: D is right: the Pod, Service and VM ranges must not overlap, and 192.168.0.0/16 covers 192.168.64.0/24 entirely. The lab checker catches this before kubeadm init. C is the tempting inversion: making the ranges equal makes the overlap total, not zero. A and B describe real kubeadm requirements, but they cause a refusal to start, not Ready nodes with misrouted traffic.|||VI: D đúng: dải Pod, Service và máy ảo không được chồng nhau, mà 192.168.0.0/16 bao trùm hoàn toàn 192.168.64.0/24. Bộ kiểm của lab bắt lỗi này trước kubeadm init. C là cách đảo ngược hấp dẫn: làm hai dải bằng nhau khiến chồng nhau hoàn toàn chứ không phải bằng không. A và B là yêu cầu thật của kubeadm, nhưng chúng gây từ chối khởi động, không phải node Ready mà lưu lượng đi nhầm đường."
          },
          {
            "question": "In the chapter lab, the grader reports ERROR: duplicate hostname \"ubuntu\" on cp1 and w1. A teammate suggests changing the hostname fields in the YAML dossier so the report turns green. What is the right move?|||Ở lab chương, bộ chấm báo LỖI: hostname trùng \"ubuntu\" ở cp1 và w1. Một bạn đề nghị sửa các ô hostname trong hồ sơ YAML cho báo cáo hết đỏ. Việc đúng cần làm là gì?",
            "options": [
              "Edit the YAML: the grader only reads that file, so the file is the thing to fix; the machines can stay as they are|||Sửa YAML: bộ chấm chỉ đọc tệp đó nên tệp là thứ cần sửa; các máy cứ để nguyên như vậy",
              "Set unique hostnames on the machines, rerun preflight.sh and paste the new measurements|||Đặt hostname khác nhau trên chính các máy, chạy lại preflight.sh và dán số đo mới",
              "Ignore it: kubeadm does not care about hostnames, only cloud providers do|||Bỏ qua: kubeadm không quan tâm hostname, chỉ nhà cung cấp cloud mới quan tâm",
              "Delete w1 and run the grader on two machines|||Xoá w1 và chạy bộ chấm trên hai máy"
            ],
            "correctIndex": 1,
            "points": 1,
            "explanation": "EN: B is right: the dossier must hold measured numbers, so errors are fixed on the machine and then re-measured. A is the tempting shortcut and the exact trap of the lab: the grader cannot tell whether you measured, so a green report on false numbers hides a real fault. C is wrong: the kubeadm install page requires a unique hostname on every machine. D removes the evidence and the worker the project needs.|||VI: B đúng: hồ sơ phải chứa số ĐO được, nên lỗi được sửa ở máy rồi đo lại. A là lối tắt hấp dẫn và đúng là cái bẫy của lab: bộ chấm không biết bạn có đo thật hay không, nên báo cáo xanh trên số giả che mất lỗi thật. C sai: trang cài kubeadm yêu cầu hostname không trùng trên mọi máy. D xoá bằng chứng và cả worker mà dự án cần."
          }
        ]
      },
    },
  ],
};
