/**
 * kubernetes-admin-cka — Chapter 13 — Final project: build, upgrade, back up and rescue the LabFlow cluster / Chương 13 — Dự án cuối khoá: dựng, nâng cấp, sao lưu và cứu cụm LabFlow
 * Soạn: Gemini Neon (agy gemini-4-neon-high) theo scratchpad agy-a-kubernetes-admin-cka/BRIEF.md · máy đo kiem.mjs (output đối chiếu lần chạy thật, URL GET 200, link bài có thật, chống trùng DA-CO.md)
 * · soát kiến thức Gemini Carbon (agy gemini-4-carbon-high). Ghép bằng ghep.mjs 2026-12-10T21:30. GIỮ slug + title chương (seeder neo bằng chúng).
 */
export default {
  title: "Chapter 13 — Final project: build, upgrade, back up and rescue the LabFlow cluster|||Chương 13 — Dự án cuối khoá: dựng, nâng cấp, sao lưu và cứu cụm LabFlow",
  description: "Một cụm thật, một lần nâng cấp thật, một thảm hoạ có chủ đích.",
  lessons: [
    {
      title: "13.1 — Build: a three-node kubeadm cluster with CNI, CoreDNS check, metrics-server and an ingress controller|||13.1 — Dựng: cụm kubeadm ba node có CNI, kiểm CoreDNS, metrics-server và ingress controller",
      slug: "cka-13-1-dung-cum",
      type: "LESSON",
      isFreePreview: true,
      description: "Dựng cụm LabFlow từ bản vẽ trong Git: kiểm chéo cấu hình, kubeadm init/join, Calico, CoreDNS, metrics-server với chứng chỉ kubelet, cổng vào Gateway API, chạy app, danh sách nghiệm thu và runbook — có openssl, kubectl client và mô phỏng chạy thật trên tệp của bài.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.1 — Build: a three-node kubeadm cluster with CNI, CoreDNS, metrics-server and a gateway|||13.1 — Dựng: cụm kubeadm ba node có CNI, kiểm CoreDNS, metrics-server và cổng vào
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.1 · Final project — Build</span>
<h2>Build the LabFlow cluster from a blueprint kept in Git: three kubeadm nodes, CNI, DNS, metrics-server, an entry gateway — and an acceptance checklist that proves it works</h2>
<p class="lead">The twelve earlier chapters taught the pieces one by one. This lesson joins them into ONE continuous build: you write the blueprint, build on three VMs, install the supporting components, run the LabFlow app, then run an acceptance checklist that proves the cluster is usable — and record every command as a runbook (a document that lets anyone redo the work). When you finish you own a cluster that someone else can rebuild from Git, not one that "works on my machine".</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-13-1-dung-cum/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-13-1-dung-cum/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — The cluster architecture in one picture</a>: a cluster has a control plane (the building management office: kube-apiserver is the single front desk, etcd is the ledger, the scheduler assigns rooms, the controller-manager patrols and fixes drift) and workers (floors run by a floor manager, the kubelet). Chapter 2 of this course (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) taught each piece; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">lab 2.6</a> ran the cross-checker for a cluster-build dossier. This lesson does NOT re-teach them — it joins them and adds what chapter 2 did not have: add-ons, the app, acceptance and the runbook.</p></div>
<h3>1. The picture: blueprint → build → acceptance → handbook</h3>
<p>Think of building a show apartment. A good builder does not grab a hammer straight away. They have a <strong>blueprint</strong> (so anyone can build the same flat again), they <strong>build</strong> in order (foundations first, plumbing later), they run <strong>acceptance</strong> (flip every switch, open every tap — "looks finished" is not "usable") and they leave a <strong>handbook</strong> (where the main water valve is, which breaker feeds which room). Building a cluster is the same: the blueprint is a config file in Git, the build is a sequence of kubeadm and kubectl commands, acceptance is a checklist with criteria, and the handbook is the runbook.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Blueprint in Git</span><span class="lz-d">cluster.yaml, the CNI config, versions.env, the app manifests. Cross-check before typing the first command.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Control plane</span><span class="lz-d">kubeadm init --config on cp1 → a kubeconfig for kubectl.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Join workers + approve kubelet CSRs</span><span class="lz-d">kubeadm join on w1, w2 — the nodes appear but are not Ready yet; approve the kubelet certificate requests of all three nodes right away.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">CNI + CoreDNS</span><span class="lz-d">Install Calico → nodes Ready → CoreDNS runs → check DNS.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Add-ons + app</span><span class="lz-d">metrics-server, the Envoy Gateway entry, LabFlow.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Acceptance + runbook</span><span class="lz-d">Run the checklist, keep the evidence, commit.</span></div>
</div>
<div class="note-ct"><p><strong>How will an intern DevOps meet this in the first week on a project?</strong> An illustrative example (not a real event): a mentor on a customer project that self-hosts Kubernetes hands you a ticket — "build a lab cluster for the team, with documentation so someone else can redo it". What gets graded is not how fast you type, but: config in Git, commands recorded, and a clear pass/fail table. This lesson is the template for that ticket.</p></div>
<h3>2. The three machines</h3>
<p>The cluster is one control plane (<code>cp1</code>) and two workers (<code>w1</code>, <code>w2</code>). The sizes below are chosen by this lesson to fit a 16 GiB learning machine — they are not official requirements; re-read the minimums on the kubeadm install page and lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p>
<table><thead><tr><th>Machine</th><th>Role</th><th>Example IP</th><th>CPU / RAM (self-chosen)</th></tr></thead><tbody>
<tr><td>cp1</td><td>control plane: etcd, kube-apiserver, scheduler, controller-manager</td><td>10.0.0.11</td><td>2 / 4 GiB</td></tr>
<tr><td>w1</td><td>worker: runs the LabFlow pods</td><td>10.0.0.12</td><td>2 / 3 GiB</td></tr>
<tr><td>w2</td><td>worker</td><td>10.0.0.13</td><td>2 / 3 GiB</td></tr>
</tbody></table>
<p>The IPs are examples (lesson 2.4 also used 10.0.0.x; lesson 0.1 used 192.168.64.x). <strong>Replace them with your VMs' real IPs EVERYWHERE</strong> — <code>cluster.yaml</code>, <code>nodes.yaml</code>, <code>versions.env</code> — because the checker in section 3 compares them against each other. The control plane keeps its default taint, so LabFlow pods land only on workers: intended, because we want the "management office" kept apart from the "flats".</p>
<h3>3. The blueprint in Git: directory tree and three core files</h3>
<p>The golden rule: <strong>everything that shapes the cluster lives in one Git repo</strong>; the VMs are just where it runs. If you delete the three machines, reading the repo is enough to rebuild. Here is the project tree:</p>
<pre><code class="language-text">labflow-cluster/                 # kho Git của cụm / the cluster's Git repo
├── repo/
│   ├── cluster.yaml                 # kubeadm: Init + Cluster + Kubelet configuration
│   ├── calico-installation.yaml     # CNI: cidr phải bằng podSubnet / cidr must equal podSubnet
│   ├── versions.env                 # một nơi ghi phiên bản / one place for versions
│   ├── nodes.yaml                   # ba máy / the three machines
│   ├── app.yaml                     # Deployment LabFlow
│   ├── labflow-src.generated.yaml   # ConfigMap chứa server.mjs / ConfigMap holding server.mjs
│   ├── labflow-svc.generated.yaml   # Service
│   ├── labflow-pdb.generated.yaml   # PodDisruptionBudget
│   └── gateway.yaml                 # GatewayClass + Gateway + HTTPRoute
├── lenh/                            # lệnh đã gõ, theo thứ tự / the commands, in order
├── acceptance/nghiem-thu.sh         # danh sách nghiệm thu / the acceptance script
└── runbook/                         # đầu ra lệnh + ghi chú / command output + notes</code></pre>
<p>The first file is the kubeadm configuration (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> taught the syntax). Two points this lesson adds to 2.4 — find them in the file:</p>
<pre><code class="language-yaml"># Bản vẽ cụm LabFlow (bài 13.1). KHÔNG đặt token/certificateKey thật vào tệp này: tệp nằm trong Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
apiServer:
  certSANs:
    - 10.0.0.11
    - cp1
    - cp1.labflow.lab
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
serverTLSBootstrap: true</code></pre>
<ul><li><strong>certSANs</strong> (SAN = Subject Alternative Name, the extra names/IPs the apiserver certificate accepts): if you reach the cluster by a name or IP that is not in the list, kubectl fails with an x509 error even though the certificate is still valid. Section 9 reproduces this with openssl.</li>
<li><strong>serverTLSBootstrap: true</strong> in <code>KubeletConfiguration</code>: per the kubeadm-certs page, the kubelet serving certificate kubeadm deploys is <em>self-signed</em> by default; with this flag the kubelet requests its certificate through the <code>certificates.k8s.io</code> API, and those requests are <em>not approved automatically</em> — an administrator approves them by hand. So we approve them right after the join (section 4) — otherwise <code>kubectl logs/exec</code> and metrics-server (section 6) can hit certificate errors.</li></ul>
<p>The second file is the CNI configuration. Calico uses its own pod address range; <strong>it must equal kubeadm's <code>podSubnet</code></strong> (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). The version below is trimmed — only the <code>Installation</code> part; the official Calico <code>custom-resources.yaml</code> has a few more documents:</p>
<pre><code class="language-yaml"># Calico qua operator (bài 2.3). cidr PHẢI bằng podSubnet trong cluster.yaml.
apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet
        natOutgoing: Enabled
        nodeSelector: all()</code></pre>
<p>The third file, <code>versions.env</code>, records the version once so the node-install script, <code>cluster.yaml</code> and the checker all read the same value. <code>v1.37.4</code> is an example (1.37 is the newest branch on the releases page when written); when you build, use the current patch release of the branch you pick:</p>
<pre><code class="language-bash"># Một nơi ghi phiên bản; script cài node đọc tệp này (bài 2.1: ghim gói).
KUBERNETES_VERSION=v1.37.4
KUBEADM_PACKAGE=1.37.4-*
NODE_SUBNET=10.0.0.0/24</code></pre>
<p>Before typing the first command, run the cross-checker. This is a <strong>simulation</strong> that reads the files above (it is not kubeadm): it keeps the rule "podSubnet equals the CNI value and must not overlap the machine network" from the kubeadm install page and "serverTLSBootstrap so kubelets get cluster-CA-signed certificates" from the kubeadm-certs page, and skips full schema validation. The idea is the same as the 13-rule checker in lab 2.6, widened to add-ons and the app. The good blueprint:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — repo: chay/cka-13-1-dung-cum/repo
ĐẠT   podSubnet khớp cidr của Calico
ĐẠT   podSubnet không đè dải mạng node
ĐẠT   serviceSubnet không đè dải node/pod
ĐẠT   kubernetesVersion khớp versions.env
ĐẠT   không có token/certificateKey trong YAML
ĐẠT   certSANs có IP và tên của cp1
ĐẠT   cgroupDriver = systemd
ĐẠT   serverTLSBootstrap = true (cho metrics-server)
ĐẠT   ảnh ghim tag, không :latest
ĐẠT   node: 1 control-plane + 2 worker
ĐẠT   ip node nằm trong NODE_SUBNET
KẾT QUẢ: 11/11 đạt — cho phép commit</div>
<p>A blueprint with eight planted mistakes (<code>repo-hong/</code>) — this is what should block a commit:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — repo: chay/cka-13-1-dung-cum/repo-hong
HỎNG  podSubnet khớp cidr của Calico  →  kubeadm=10.0.0.0/16 calico=192.168.0.0/16
HỎNG  podSubnet không đè dải mạng node  →  10.0.0.0/16 vs 10.0.0.0/24
ĐẠT   serviceSubnet không đè dải node/pod
HỎNG  kubernetesVersion khớp versions.env  →  v1.36.2 vs v1.37.4
HỎNG  không có token/certificateKey trong YAML  →  tệp nằm trong Git
HỎNG  certSANs có IP và tên của cp1  →  certSANs=["10.0.0.11"]
HỎNG  cgroupDriver = systemd  →  cgroupfs
HỎNG  serverTLSBootstrap = true (cho metrics-server)  →  undefined
HỎNG  ảnh ghim tag, không :latest  →  node:latest
ĐẠT   node: 1 control-plane + 2 worker
ĐẠT   ip node nằm trong NODE_SUBNET
KẾT QUẢ: 3/11 đạt — CHẶN COMMIT (8 lỗi)</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — A pretty blueprint does not mean the live cluster follows it.</strong> Someone edits by hand on cp1 (changes the kubeadm-config ConfigMap, edits a static pod manifest) without committing, and Git says one thing while the cluster does another. How to avoid it: treat Git as the source of truth and route every change through a commit; periodically diff the kubeadm-config ConfigMap in the cluster against cluster.yaml (lesson 2.4 has the command). And never put a token or certificateKey in Git — the checker above blocks that.</p></div>
<h3>4. Build 1: init the control plane, then join two workers</h3>
<p>Assume the three machines are prepared as in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (swap off, kernel modules, sysctl, containerd with the systemd cgroup driver, kubeadm/kubelet/kubectl installed at the right version). First job on cp1: fetch the blueprint and run <code>kubeadm init --config</code>. We try a dry run first (<code>--dry-run</code>), then the real run, keeping the output as evidence:</p>
<p>Before <code>kubeadm init</code> comes the pre-condition check — where newcomers trip most often. The first command in the block below (<code>kubeadm config images pull --config …</code>) pulls the control-plane images for exactly your blueprint: if the network or registry is broken, the error shows up here instead of hanging halfway through init. When <code>init</code> runs, kubeadm performs its own <em>preflight</em> checks and prints <code>[WARNING …]</code> or <code>[ERROR …]</code>: swap still on, cgroup driver/containerd not ready, port 6443 (apiserver) or 10250 (kubelet) already taken by another process, missing kernel modules/sysctl. <strong>Read every line and fix the actual cause</strong>; do not use <code>--ignore-preflight-errors</code> to "get past it" before you understand what it says — you only move the failure somewhere harder to find. If init stops halfway, do not run it again on top: fix the cause, run <code>sudo kubeadm reset</code> (then clean CNI and iptables per lesson 2.2) and start over.</p>
<pre><code class="language-bash"># On cp1 (node prepared as in lesson 2.1). The blueprint comes from Git:
git clone &lt;your-repo-url&gt; labflow-cluster &amp;&amp; cd labflow-cluster
mkdir -p ~/runbook
# Pre-flight: pull the control-plane images for exactly this config — network/registry errors show up here, not halfway through init
sudo kubeadm config images pull --config repo/cluster.yaml
# Dry run first: kubeadm prints what it would do without writing anything
sudo kubeadm init --config repo/cluster.yaml --dry-run
# The real run; keep the output as evidence for the runbook
sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes
kubectl get pods -n kube-system
# If init fails halfway: fix what the message says, then clean up and run again (never on top of a half-built cluster)
# sudo kubeadm reset &amp;&amp; sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>images pull</code> lists the images it pulls and ends without error; the <code>--dry-run</code> prints what would be done without writing anything; the real run ends with a line saying the control plane initialised successfully plus a <code>kubeadm join</code> command. Then <code>kubectl get nodes</code> lists ONE node (cp1) as <strong>NotReady</strong>, and <code>kubectl get pods -n kube-system</code> shows etcd, kube-apiserver, kube-controller-manager, kube-scheduler and kube-proxy Running while the two coredns pods are <strong>Pending</strong>. <strong>Done when:</strong> kubectl talks to the cluster and shows exactly that NotReady/Pending state — it is normal, there is no CNI yet (lesson 2.3).</p></div>
<p>Next, join the two workers. The default token lives 24 hours (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>); if it expired, create a new one with the first command below.</p>
<pre><code class="language-bash"># On cp1: print the join command again (the default token lives 24 hours — lesson 2.2)
kubeadm token create --print-join-command
# On w1 and w2 (as root), paste exactly what was printed:
sudo kubeadm join 10.0.0.11:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;hash&gt;
# Back on cp1:
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> on w1 and w2, <code>kubeadm join</code> reports that the node joined the cluster. On cp1, <code>kubectl get nodes -o wide</code> lists three nodes (cp1, w1, w2) — all still <strong>NotReady</strong> because pod networking does not exist; the INTERNAL-IP column matches the IPs you set in <code>nodes.yaml</code>. <strong>Done when:</strong> all three rows, right names, right IPs. If join hangs or reports a certificate/hash error: check the discovery hash and token as in lesson 2.2. The CSR part just below has its own callout.</p></div>
<p><strong>Approve the kubelet CSRs now — do not wait for section 6.</strong> Because we enabled <code>serverTLSBootstrap</code>, every kubelet (cp1, w1, w2) sends a CSR asking for its serving certificate right at init/join. Picture the kubelet as the "floor manager", and its port 10250 as the door the apiserver knocks on whenever you run <code>kubectl logs</code>, <code>exec</code>, <code>attach</code>, <code>run -it</code> or whenever metrics-server asks for numbers. Until approved, the floor manager has <em>no badge at all</em>: with this setting on, the kubelet does not fall back to a self-signed certificate, so every TLS connection to port 10250 fails with <code>remote error: tls: internal error</code>. Section 5 is about to use <code>kubectl run -it</code> for the DNS check, so approving first keeps you from getting stuck on exactly that step with no idea why. The routine: list them, read each request (the requester must be <code>system:node:&lt;node-name&gt;</code>, the IP/names must belong to that very node), then approve one by one:</p>
<pre><code class="language-bash"># Approve the kubelet serving certificates (serverTLSBootstrap) NOW: one CSR per node (cp1, w1, w2). Read names/IPs, then approve.
kubectl get csr
kubectl describe csr &lt;csr-name&gt;
kubectl certificate approve &lt;csr-name&gt;
kubectl get csr</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubectl get csr</code> lists three requests with signer <code>kubernetes.io/kubelet-serving</code> in state <strong>Pending</strong> (one per node). The CSRs appear right after init/join; if you do not see them yet, wait a few tens of seconds and run <code>kubectl get csr</code> again. After <code>approve</code>, run it again: the CONDITION column becomes <strong>Approved,Issued</strong>. <strong>Done when:</strong> no Pending row is left. Later, if <code>logs</code>/<code>exec</code>/<code>run -it</code> reports <code>remote error: tls: internal error</code>, the first thing to do is <code>kubectl get csr</code> and look for Pending rows.</p></div>
<h3>5. Build 2: the CNI makes nodes Ready, then check CoreDNS</h3>
<p>CNI (Container Network Interface) is the plumbing that connects pods between the rooms. Without plumbing the kubelet reports the node as not ready. The sequence you will see as you install:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Apply Calico with the blueprint file</div><div class="lz-nsub">The operator creates a calico-node pod on each node (a DaemonSet) and writes the CNI config onto the machine.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Nodes turn Ready</div><div class="lz-nsub">The kubelet sees pod networking is ready and clears the NotReady flag; the "not ready" taint is removed.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS gets scheduled</div><div class="lz-nsub">The two coredns pods go from Pending to Running.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Check DNS from inside</div><div class="lz-nsub">A throwaway pod asks for kubernetes.default and receives the Service address.</div></div></div>
</div>
<pre><code class="language-bash"># Do the steps of lesson 2.3 (CRDs, tigera-operator) with the version the Calico page states, then apply the BLUEPRINT file:
kubectl create -f repo/calico-installation.yaml
kubectl get tigerastatus
kubectl get nodes
kubectl get pods -n calico-system -o wide</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubectl get tigerastatus</code> shows the calico component turning AVAILABLE = True after a while; <code>kubectl get nodes</code> shows all three nodes <strong>Ready</strong>; <code>kubectl get pods -n calico-system -o wide</code> shows one calico-node Running on EACH node. <strong>Done when:</strong> three Ready nodes and three Running calico-node pods. If a node stays NotReady: read the Conditions of <code>kubectl describe node</code> and the calico-node log; check the cidr equals podSubnet (lesson 2.3).</p></div>
<p>CoreDNS is the "internal phone book": a pod asks for a name (say <code>labflow-web</code>) and gets a Service address. Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> teaches the Corefile in depth; here we only need to confirm it is alive and answering:</p>
<div class="callout warn"><p><strong>If <code>kubectl logs</code>, <code>exec</code>, <code>attach</code> or <code>run -it</code> in the step below reports <code>remote error: tls: internal error</code></strong> (the kubelet has no serving certificate yet): the kubelet certificate CSRs are almost certainly not approved yet. Run <code>kubectl get csr</code>, approve the Pending rows as at the end of section 4, then retry the failed command.</p></div>
<pre><code class="language-bash">kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
kubectl run dnstest --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default
kubectl get configmap coredns -n kube-system -o yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> two coredns pods (label k8s-app=kube-dns) <strong>Running</strong>, READY 1/1, on worker nodes or cp1; <code>nslookup</code> in the throwaway pod prints the name <code>kubernetes.default</code> with an address — with the <code>serviceSubnet</code> of the blueprint that is the first address of the range (10.96.0.1); the <code>coredns</code> ConfigMap holds a Corefile with a <code>kubernetes</code> plugin for the <code>cluster.local</code> domain and a <code>forward</code> line for names outside the cluster. <strong>Done when:</strong> all three hold. The busybox:1.28 image is what many DNS guides use; if <code>nslookup</code> gives odd results, compare with the kubernetes.io DNS-debugging page (lesson 6.3).</p></div>
<h3>6. Build 3: metrics-server and the kubelet serving certificates</h3>
<p><code>kubectl top</code> asks "how much CPU and RAM are nodes/pods using". Those numbers come from <strong>metrics-server</strong>: roughly every 15 seconds (per the project README) it asks the kubelet on each node. With kubeadm it needs two important things: the kubelet must present a certificate signed by the <em>cluster CA</em> (or you skip verification with <code>--kubelet-insecure-tls</code>, which the README calls a testing-only mode), and the control plane must reach port 10250 of the metrics-server pod. Because kubeadm leaves kubelets self-signed by default, we turned on <code>serverTLSBootstrap</code> in section 3 and approved the requests right after the join in section 4 — here is the whole story, and step 1 of the commands only confirms nothing is still Pending:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">The kubelet asks for a certificate</span><span class="lz-d">Starting with serverTLSBootstrap, each kubelet sends a CSR (certificate signing request), signer kubernetes.io/kubelet-serving.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">The CSR waits (Pending)</span><span class="lz-d">Per the kubeadm-certs page, the default signer does NOT auto-approve this kind.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">The admin approves</span><span class="lz-d">Read the names and IPs in the CSR, then kubectl certificate approve — do not approve blindly.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">The cluster CA signs</span><span class="lz-d">The kubelet receives a certificate signed by the cluster CA.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">metrics-server can verify it</span><span class="lz-d">kubectl top nodes returns numbers instead of an error.</span></div>
</div>
<pre><code class="language-bash"># 1) Make sure every kubelet CSR from section 4 is approved: no Pending row may remain (if one does, approve it as in section 4)
kubectl get csr
# 2) Install metrics-server as the project README says
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl -n kube-system rollout status deployment/metrics-server
# 3) Wait one scrape interval (README: 15 seconds), then ask
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubectl get csr</code> lists three requests with signer <code>kubernetes.io/kubelet-serving</code>; since you approved in section 4, every row must be <strong>Approved,Issued</strong> with no Pending left (if one is Pending: approve it now as in section 4, then continue). After the install, the <code>metrics-server</code> deployment in kube-system reports its rollout complete, and <code>kubectl top nodes</code> prints three rows with CPU and MEMORY columns. <strong>Done when:</strong> all three nodes show numbers. If <code>kubectl top</code> says <em>Metrics API not available</em>: check whether the metrics-server pod is Ready, then read its log.</p></div>
<p>The README compatibility table (read on 11 Dec 2026): metrics-server 0.9.x goes with Kubernetes 1.34 and later, 0.8.x from 1.31, 0.7.x from 1.27. The <code>releases/latest</code> path always fetches the newest — fine for a lab, but at work you <em>pin</em> a specific version (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing the metrics-server certificate error with --kubelet-insecure-tls and forgetting it.</strong> That flag turns off kubelet certificate verification: handy for a lab, but in a real environment it leaves a gap for a man-in-the-middle to impersonate a kubelet. The right way is what you just did: enable serverTLSBootstrap and approve the CSRs after reading the names/IPs. The kubeadm-certs page also warns that third-party auto-approvers are only safe if they check the requested IPs and names. Remember that when a kubelet certificate nears expiry new CSRs need approving — put that in the runbook.</p></div>
<h3>7. Build 4: run the LabFlow app on the cluster</h3>
<p>The <a href="/courses/kubernetes">kubernetes</a> course teaches Deployment, Service, probes and PDB in more depth (most of it is still being written, so this lesson explains enough to work). We need exactly four objects: a <strong>ConfigMap</strong> (a bag holding config/code files), a <strong>Deployment</strong> (tells the cluster "always keep 2 copies of the app"), a <strong>Service</strong> (one stable address in front of the pods) and a <strong>PodDisruptionBudget</strong> (PDB — "the minimum that must stay alive when pods are asked to move rooms", used when draining in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</p>
<p>The app is a small Node server standing in for LabFlow. It has two probes — <code>/healthz</code> ("I am alive") and <code>/readyz</code> ("I am ready for visitors") — and shuts down gracefully on SIGTERM (the "please stop" signal the kubelet sends when a pod is evicted):</p>
<pre><code class="language-javascript">// LabFlow mini: app thử cho cụm (probe + tắt êm). Chạy được bằng &#96;node server.mjs&#96;.
import http from 'node:http';
const port = Number(process.env.PORT ?? 8080);
const warmupMs = Number(process.env.WARMUP_MS ?? 300);
let ready = false, draining = false;
const server = http.createServer((req, res) =&gt; {
  const send = (code, body) =&gt; { res.writeHead(code, { 'content-type': 'text/plain' }); res.end(body + '&#92;n'); };
  if (req.url === '/healthz') return send(200, 'ok');
  if (req.url === '/readyz') return ready &amp;&amp; !draining ? send(200, 'ready') : send(503, draining ? 'draining' : 'warming');
  return send(200, &#96;labflow-web (pod &#36;{process.env.HOSTNAME ?? 'local'})&#96;);
});
server.listen(port, '0.0.0.0', () =&gt; { setTimeout(() =&gt; { ready = true; console.log(&#96;ready on :&#36;{port}&#96;); }, warmupMs); });
process.on('SIGTERM', () =&gt; {
  draining = true; console.log('SIGTERM: draining');
  setTimeout(() =&gt; server.close(() =&gt; { console.log('closed'); process.exit(0); }), 200);
});
if (process.env.DEMO_EXIT_MS) setTimeout(() =&gt; process.exit(2), Number(process.env.DEMO_EXIT_MS)).unref(); // chỉ khi chạy demo trên máy; trong cụm KHÔNG đặt biến này / demo only, never set it in the cluster</code></pre>
<p>To avoid needing an image registry in the lab, this code lives in a ConfigMap mounted into a pod running the <code>node:22-alpine</code> image (at work you build an image in CI, push it to a registry and pin the image tag — as cuongthai.com builds at home and pushes to GHCR). This is a REAL run of the server on the authoring machine, port 21000, a single run (not Kubernetes — just that process):</p>
<div class="out">ngay sau khi lên   /healthz → 200 ok |  /readyz → 503 warming
  [server] ready on :21000
sau khi khởi động  /healthz → 200 ok |  /readyz → 200 ready
  [server] SIGTERM: draining
ngay sau SIGTERM   /healthz → 200 ok |  /readyz → 503 draining
  [server] closed
tiến trình thoát: code = 0 signal = null</div>
<p>Read the result: right after start <code>/healthz</code> is already 200 but <code>/readyz</code> is still 503 "warming"; after warm-up it is 200; on SIGTERM <code>/readyz</code> flips to 503 "draining" <em>before</em> the process exits with code 0. In a cluster, a 503 readiness makes the Service stop sending visitors to that pod — that is how it gets "evicted gently". Lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> uses exactly this mechanism when draining a node.</p>
<p>Manifests: <code>app.yaml</code> is handwritten; the ConfigMap, Service and PDB are generated by the real kubectl client (<code>--dry-run=client</code>, kubectl v1.34.1, no cluster needed), then js-yaml re-reads every file in the repo to make sure there are no indentation mistakes:</p>
<div class="out">$ kubectl create configmap labflow-src --from-file=server.mjs=chay/cka-13-1-dung-cum/app/server.mjs --dry-run=client -o yaml
$ kubectl create service clusterip labflow-web --tcp=80:8080 --dry-run=client -o yaml
$ kubectl create poddisruptionbudget labflow-web --selector=app=labflow-web --min-available=1 --dry-run=client -o yaml
…
Đọc lại bằng js-yaml (kind / metadata.name):
  app.yaml                       Deployment/labflow-web
  calico-installation.yaml       Installation/default
  cluster.yaml                   InitConfiguration/kubeadm.k8s.io/v1beta4
  cluster.yaml                   ClusterConfiguration/kubeadm.k8s.io/v1beta4
  cluster.yaml                   KubeletConfiguration/kubelet.config.k8s.io/v1beta1
  gateway.yaml                   GatewayClass/eg
  gateway.yaml                   Gateway/labflow-gw
  gateway.yaml                   HTTPRoute/labflow-web
  labflow-pdb.generated.yaml     PodDisruptionBudget/labflow-web
  labflow-src.generated.yaml     ConfigMap/labflow-src
  labflow-svc.generated.yaml     Service/labflow-web
</div>
<pre><code class="language-bash">kubectl apply -f repo/labflow-src.generated.yaml -f repo/app.yaml -f repo/labflow-svc.generated.yaml -f repo/labflow-pdb.generated.yaml
kubectl rollout status deployment/labflow-web
kubectl get pods -l app=labflow-web -o wide
# Try it through port-forward (second window):
kubectl port-forward service/labflow-web 8080:80
curl -i http://localhost:8080/readyz</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>rollout status</code> says the deployment "successfully rolled out"; <code>get pods -o wide</code> shows two <code>labflow-web-…</code> pods (suffix generated by the cluster), READY 1/1, STATUS Running, NODE column w1 and/or w2 — <strong>not</strong> cp1 (the control-plane taint); <code>curl -i …/readyz</code> through the port-forward returns HTTP 200 and the word ready. <strong>Done when:</strong> two Ready pods on workers and /readyz returns 200. A pod stuck in ImagePullBackOff means the node cannot pull node:22-alpine (check the node network).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "Build is green" does not mean the image runs.</strong> On 18 Aug 2026 cuongthai.com built the backend image with the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine): build green, push green, swap green, then the backend restarted endlessly and the API returned 502 for about seven minutes. On a cluster, what stops that is the readiness probe (a pod that is not Ready gets no visitors) plus post-deploy acceptance — exactly what section 10 does for the whole cluster.</p></div>
<h3>8. Build 5: the entry gateway for LabFlow</h3>
<p>The "entry gateway" is the building's front door: it takes visitors from outside and points them to the right flat. Ingress NGINX has been retired (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> explains why and how to choose), so the project uses Gateway API with the Envoy Gateway controller — the same choice installed in 6.5. Three documents in <code>gateway.yaml</code>: a GatewayClass (picks the controller), a Gateway (port 80) and an HTTPRoute (host <code>labflow.lab</code> → Service <code>labflow-web</code>):</p>
<pre><code class="language-yaml"># Cổng vào cho LabFlow (Gateway API, controller Envoy Gateway — chọn ở bài 6.5).
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: eg
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: labflow-gw
spec:
  gatewayClassName: eg
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
spec:
  parentRefs:
    - name: labflow-gw
  hostnames:
    - labflow.lab
  rules:
    - backendRefs:
        - name: labflow-web
          port: 80</code></pre>
<pre><code class="language-bash"># The Envoy Gateway controller: the version is the one lesson 6.5 recorded on 10 Dec 2026 — open the page for the current one
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available
kubectl apply -f repo/gateway.yaml
kubectl get gatewayclass,gateway,httproute
export ENVOY_SERVICE=$(kubectl get svc -n envoy-gateway-system --selector=gateway.envoyproxy.io/owning-gateway-namespace=default,gateway.envoyproxy.io/owning-gateway-name=labflow-gw -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward service/&#36;{ENVOY_SERVICE} 8888:80
# Second window:
curl -i -H 'Host: labflow.lab' http://localhost:8888/</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after <code>helm install</code> the <code>envoy-gateway</code> deployment becomes Available; <code>get gatewayclass,gateway,httproute</code> shows GatewayClass <code>eg</code> Accepted, Gateway <code>labflow-gw</code> with condition <strong>Programmed = True</strong>, and HTTPRoute <code>labflow-web</code> attached to the Gateway; <code>curl -i -H &#39;Host: labflow.lab&#39; …:8888/</code> returns HTTP 200 with a line <code>labflow-web (pod …)</code>. VMs have no cloud provider so the Gateway Service has no external address — which is why this lesson uses port-forward (lesson 6.5 discusses four ways to expose it). <strong>Done when:</strong> Programmed = True and curl returns 200.</p></div>
<h3>9. The apiserver certificate and "which name you call by": a real openssl run</h3>
<p>Why does <code>certSANs</code> matter? The apiserver certificate is like a card saying "the holder may be addressed by these names/IPs". When you run kubectl from your Mac through a different address, kubectl compares the address against that list; if it is missing it refuses — even though the certificate is still in date. The program below builds a CA + apiserver certificate with <strong>real openssl</strong>, with the name list read from <code>cluster.yaml</code>, then tests four ways of calling. It is not a kubeadm-generated certificate (random key, self-made), but it has the same structure: a 10-year CA, a 365-day certificate, and SANs made of certSANs plus the <code>kubernetes</code> service names. The expiry date is from ONE run:</p>
<div class="out">certSANs đọc từ cluster.yaml: ["10.0.0.11","cp1","cp1.labflow.lab"]
subject=CN=kube-apiserver
notAfter=Dec 10 20:23:42 2027 GMT
X509v3 Subject Alternative Name: 
    IP Address:10.0.0.11, DNS:cp1, DNS:cp1.labflow.lab, DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local, IP Address:10.96.0.1

Gọi apiserver bằng… (openssl verify, giống việc kubectl kiểm chứng chỉ):
  ip   10.0.0.11        → HỢP LỆ
  host cp1.labflow.lab  → HỢP LỆ
  ip   192.168.64.5     → TỪ CHỐI: error 64 at 0 depth lookup: IP address mismatch
  host api.labflow.lab  → TỪ CHỐI: error 62 at 0 depth lookup: hostname mismatch</div>
<p>The first two ways are valid; the last two are rejected with "IP address mismatch" and "hostname mismatch". On a real cluster the matching kubectl error is an x509 sentence saying which names the certificate is valid for and that the one you used is not among them. The fix: add the name/IP to <code>certSANs</code> and regenerate the apiserver certificate (lessons <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>) — far cheaper if you declare everything in <code>cluster.yaml</code> from the start.</p>
<h3>10. The acceptance checklist: "Running" is not enough</h3>
<p>Acceptance is the step that proves the cluster is USABLE, by criteria written in advance, not by feeling. Twelve items by layer — node, control plane, network, add-on, app:</p>
<table><thead><tr><th>ID</th><th>Layer</th><th>Pass condition</th></tr></thead><tbody>
<tr><td>A1</td><td>node</td><td>3 nodes, all Ready</td></tr>
<tr><td>A2</td><td>node</td><td>exactly 1 control-plane node</td></tr>
<tr><td>B1</td><td>control-plane</td><td>etcd, apiserver, controller-manager, scheduler Running</td></tr>
<tr><td>B2</td><td>control-plane</td><td>certificates have > 30 days left</td></tr>
<tr><td>C1</td><td>network</td><td>calico-node Running on all 3 nodes</td></tr>
<tr><td>C2</td><td>network</td><td>2 CoreDNS pods Running</td></tr>
<tr><td>C3</td><td>network</td><td>kubernetes.default resolves</td></tr>
<tr><td>D0</td><td>add-on</td><td>no kubelet CSR left Pending</td></tr>
<tr><td>D1</td><td>add-on</td><td>kubectl top sees 3 nodes</td></tr>
<tr><td>D2</td><td>add-on</td><td>Gateway Programmed = True</td></tr>
<tr><td>E1</td><td>app</td><td>labflow-web READY 2/2</td></tr>
<tr><td>E2</td><td>app</td><td>HTTP 200 through the gateway</td></tr>
</tbody></table>
<p>The script <code>nghiem-thu.sh</code> runs the automatable items (A2 is read by eye in the ROLES column of kubectl get nodes; B2 is read by eye because the certificate-expiry table format differs between versions; D0 is the item that checks every kubelet CSR from section 4 was approved — D1 only checks it indirectly). Item E2 (a call through the gateway) is done by hand with the curl from section 8. I tested the script's syntax and quoting with a stub kubectl on the authoring machine — real results exist only on your cluster:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
#VI # nghiem-thu.sh — chạy trên cp1. Mỗi dòng in OK hoặc FAIL; mã thoát khác 0 nếu có FAIL.
#EN # nghiem-thu.sh — run on cp1. Each line prints OK or FAIL; exit code is non-zero if anything FAILs.
set -u
FAIL=0
ok()  { echo "OK   $1"; }
bad() { echo "FAIL $1"; FAIL=1; }
chk() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }

chk "A1 three nodes, all Ready" '[ "$(kubectl get nodes --no-headers | wc -l | tr -d " ")" = 3 ] &amp;&amp; [ "$(kubectl get nodes --no-headers | awk "&#92;$2==&#92;"Ready&#92;"" | wc -l | tr -d " ")" = 3 ]'
chk "B1 four control-plane pods Running" '[ "$(kubectl get pods -n kube-system --no-headers | grep -E "^(etcd|kube-apiserver|kube-controller-manager|kube-scheduler)-" | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 4 ]'
chk "C1 calico-node Running on 3 nodes" '[ "$(kubectl get pods -n calico-system -l k8s-app=calico-node --no-headers | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 3 ]'
chk "C2 two CoreDNS pods Running" '[ "$(kubectl get pods -n kube-system -l k8s-app=kube-dns --no-headers | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 2 ]'
chk "C3 DNS answers for kubernetes.default" 'kubectl run dnstest --rm -i --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default 2&gt;&amp;1 | grep -q 10.96.0.1'
chk "D0 no kubelet CSR left Pending" '[ "$(kubectl get csr --no-headers | grep -c Pending)" = 0 ]'
chk "D1 kubectl top sees 3 nodes" '[ "$(kubectl top nodes --no-headers | wc -l | tr -d " ")" = 3 ]'
chk "D2 Gateway Programmed=True" '[ "$(kubectl get gateway labflow-gw -o jsonpath="{.status.conditions[?(@.type==&#92;"Programmed&#92;")].status}")" = True ]'
chk "E1 labflow-web ready 2" '[ "$(kubectl get deployment labflow-web -o jsonpath="{.status.readyReplicas}")" = 2 ]'
#VI # B2 (hạn chứng chỉ) đọc bằng mắt: mọi dòng phải còn nhiều ngày
#EN # B2 (certificate expiry) is read by eye: every row must show plenty of days left
sudo kubeadm certs check-expiration
exit $FAIL</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> each line starts with <code>OK</code> or <code>FAIL</code>; at the end <code>kubeadm certs check-expiration</code> prints the table of certificates and CAs with the time left; exit code 0 when nothing FAILs (check with <code>echo $?</code>). <strong>Done when:</strong> all nine automatic items are OK (A1, B1, C1, C2, C3, D0, D1, D2, E1), certificates have close to a year left, and the curl from section 8 returns 200.</p></div>
<p>Why have separate criteria instead of looking at <code>kubectl get pods</code>? Below is a <strong>simulation</strong> grading the same list (reading the real <code>acceptance.yaml</code> of this lesson) against two <em>assumed states written by this lesson</em> — not kubectl output. It keeps the rule "Ready ≠ Running ≠ able to serve" and ignores everything that is not state. The good state:</p>
<div class="out">MÔ PHỎNG (không phải kubectl) — trạng thái giả định: tot
ĐẠT  A1 [node] 3 node, tất cả STATUS = Ready
ĐẠT  A2 [node] đúng 1 node có role control-plane
ĐẠT  B1 [control-plane] etcd, kube-apiserver, kube-controller-manager, kube-scheduler: Running
ĐẠT  B2 [control-plane] mọi chứng chỉ còn &gt; 30 ngày
ĐẠT  C1 [network] calico-node Running trên cả 3 node
ĐẠT  C2 [network] CoreDNS: 2 pod Running
ĐẠT  C3 [network] trả về địa chỉ ClusterIP của Service kubernetes
ĐẠT  D0 [add-on] không còn CSR kubelet nào ở trạng thái Pending
ĐẠT  D1 [add-on] có số CPU/RAM cho cả 3 node
ĐẠT  D2 [add-on] điều kiện Programmed = True
ĐẠT  E1 [app] READY 2/2
ĐẠT  E2 [app] HTTP 200
=&gt; 12/12 đạt — NGHIỆM THU</div>
<p>The second state is a cluster where <em>every kube-system pod is Running</em> but one worker is NotReady, DNS does not resolve, a certificate is close to expiry and the gateway is not Programmed and two kubelet CSRs are still unapproved:</p>
<div class="out">MÔ PHỎNG (không phải kubectl) — trạng thái giả định: hong
HỎNG A1 [node] 3 node, tất cả STATUS = Ready
ĐẠT  A2 [node] đúng 1 node có role control-plane
ĐẠT  B1 [control-plane] etcd, kube-apiserver, kube-controller-manager, kube-scheduler: Running
HỎNG B2 [control-plane] mọi chứng chỉ còn &gt; 30 ngày
HỎNG C1 [network] calico-node Running trên cả 3 node
ĐẠT  C2 [network] CoreDNS: 2 pod Running
HỎNG C3 [network] trả về địa chỉ ClusterIP của Service kubernetes
HỎNG D0 [add-on] không còn CSR kubelet nào ở trạng thái Pending
HỎNG D1 [add-on] có số CPU/RAM cho cả 3 node
HỎNG D2 [add-on] điều kiện Programmed = True
HỎNG E1 [app] READY 2/2
HỎNG E2 [app] HTTP 200
=&gt; 3/12 đạt — CHƯA NGHIỆM THU</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Accepting by glancing at kubectl get pods and saying "done".</strong> In the broken state above the control plane is Running and CoreDNS is Running, yet the cluster is not usable for customers. Each layer needs its own probe: node Ready, DNS really answering, top really returning numbers, Gateway Programmed, and a real request reaching the app. Write the criteria BEFORE building, and keep the acceptance output as hand-over evidence.</p></div>
<h3>11. Record every command as a runbook</h3>
<p>A runbook is a "redo-able" handbook: someone else (or you in three months) opens it and builds, repairs or undoes without asking. Every build step in sections 4–8 gets a file recording six things: purpose, host, command, expectation, proof and how to undo. The template for the init step:</p>
<pre><code class="language-text"># runbook/02-init.md
Mục đích / Purpose : khởi tạo control plane trên cp1 / initialise the control plane on cp1
Máy / Host         : cp1 (10.0.0.11)        Người làm / By : &lt;tên&gt;   Ngày / Date : &lt;YYYY-MM-DD&gt;
Lệnh / Command     : sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log
Kỳ vọng / Expect   : báo thành công + lệnh join / success + a join command
Bằng chứng / Proof : runbook/02-init.log, đầu ra kubectl get nodes
Hoàn tác / Undo    : sudo kubeadm reset  (rồi dọn CNI, iptables theo bài 2.2 / then clean CNI, iptables per lesson 2.2)
Ghi chú / Notes    : &lt;điều bất ngờ, lỗi đã gặp / surprises, errors met&gt;</code></pre>
<ul><li><strong>Proof</strong> is real output, saved with <code>tee</code> (like the init command in section 4), not a story. Before <code>git add</code>, remove the <code>--token</code> value from <code>02-init.log</code>: the join command in it is valid for 24 hours.</li>
<li><strong>Undo</strong> is written BEFORE running the command: if you cannot think of a way back, that is a sign the command needs a change request (a reviewed, approved change).</li>
<li>After each milestone (init done, CNI done, acceptance done) run <code>git commit</code>: the Git history becomes the build diary.</li></ul>
<p>Your runbook will be reused: lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> adds quotas, backups and an upgrade; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> breaks the cluster so you practise repairing it; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4</a> packages everything for whoever is on call.</p>
<h3>12. When the build breaks: symptom → cause → first check</h3>
<table><thead><tr><th>Symptom</th><th>Usual cause</th><th>First check</th></tr></thead><tbody>
<tr><td>kubeadm init stops at preflight or halfway</td><td>Swap still on, port 6443/10250 taken, containerd/cgroup misconfigured, or images cannot be pulled</td><td><code>read the [ERROR]/[WARNING] line and fix the real cause; sudo kubeadm config images pull --config repo/cluster.yaml; then sudo kubeadm reset and init again (no --ignore-preflight-errors until you understand it)</code></td></tr>
<tr><td>Node NotReady after init/join</td><td>No CNI yet, or the CNI is broken</td><td><code>kubectl describe node; kubectl get pods -n calico-system; lesson 2.3</code></td></tr>
<tr><td>CoreDNS Pending</td><td>No Ready node to place the pod on</td><td><code>Fix the nodes first (row above)</code></td></tr>
<tr><td>kubectl says x509 "valid for … not …"</td><td>The name/IP you used is not in certSANs</td><td><code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></td></tr>
<tr><td>kubectl logs/exec/run -it reports <code>remote error: tls: internal error</code></td><td>Kubelet serving-certificate CSRs not approved (serverTLSBootstrap)</td><td><code>kubectl get csr (approve Pending rows, section 4 of this lesson)</code></td></tr>
<tr><td>kubectl top: Metrics API not available</td><td>metrics-server not Ready, or kubelet CSRs not approved</td><td><code>kubectl get csr (approve every Pending) then kubectl -n kube-system logs deployment/metrics-server</code></td></tr>
<tr><td>kubeadm join fails</td><td>Token expired or hash wrong</td><td><code>kubeadm token create --print-join-command (lesson 2.2)</code></td></tr>
<tr><td>Gateway not Programmed</td><td>Controller not running, or GatewayClass not Accepted</td><td><code>kubectl describe gateway labflow-gw; kubectl get gatewayclass</code></td></tr>
<tr><td>Pod ImagePullBackOff</td><td>The node cannot pull the image</td><td><code>kubectl describe pod (Events part); try pulling from the node itself</code></td></tr>
</tbody></table>
<p>Always check bottom-up: node → control plane → network → add-on → app (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> and the whole of chapter 10 teach this method). Write every error you hit into the "Notes" line of the runbook — that is the most valuable part of the handbook.</p>
<h3>13. What if… and real incidents</h3>
<ul><li><strong>What if cp1 dies?</strong> This cluster has only ONE control plane (not HA — lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> teaches the alternative): kube-apiserver does not answer, so nobody can create, change or reschedule pods; the pods already running on workers usually keep running, but the cluster loses its self-healing. That is why backing up etcd (chapter 4) is mandatory after the build.</li>
<li><strong>What if a year passes and nobody remembers the certificates?</strong> Every leaf certificate kubeadm generates (apiserver, etcd, front-proxy, the <code>admin.conf</code> kubeconfig…) expires after 1 year — not just client certificates; only the CAs last 10 years. <code>kubeadm upgrade</code> renews the leaf certificates automatically, and you can check any time with <code>sudo kubeadm certs check-expiration</code>. If you neither upgrade nor check, kubectl will fail with x509 errors and the cluster "suddenly" cannot be reached. Build date + 1 year must be a line in the calendar (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>What if an admission webhook dies?</strong> Per the docs, a webhook has a <code>failurePolicy</code>; set to Fail with a silent webhook, the requests it guards fail — possibly the whole cluster cannot create pods. Any add-on that registers a webhook belongs in your inventory (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li></ul>
<p>Real incidents about "touched the cluster and it broke": on 14 March 2023 Reddit had its "Pi-Day" outage while upgrading a cluster from 1.23 to 1.24 — the label <code>node-role.kubernetes.io/master</code> was gone so a Calico configuration selected the wrong nodes; and on 8 March 2023 Datadog had an incident when a systemd patch affected routes managed by Cilium. Both are listed in the k8s.af catalogue (link at the end). The lesson for your runbook: record the versions and the labels/config that add-ons depend on, and rehearse the upgrade on a lab cluster first (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>
<h3>14. How it is done at a company</h3>
<p>On a customer project that self-hosts Kubernetes (banks, telecoms — said qualitatively), building a cluster is not one person's afternoon:</p>
<ul><li><strong>The kubeadm config lives in Git</strong>, changed through reviewed merge requests; machines are usually created with Terraform/Ansible (the infrastructure-as-code course), not by hand.</li>
<li><strong>A change request</strong> before touching the control plane; <strong>scheduled upgrades</strong> because each minor release is patched only for about a year.</li>
<li><strong>etcd backups taken outside the cluster, automatically, and restore REHEARSALS on a schedule</strong>; <strong>alerts for certificates about to expire</strong>, weeks ahead.</li>
<li><strong>cluster-admin rights</strong> for only a few people, with a recorded emergency path; a <strong>runbook</strong> for each situation such as a NotReady node.</li>
<li>On managed clusters (EKS/GKE/AKS) the provider runs the control plane, but version upgrades, add-ons, quotas and scheduling remain your team's job.</li></ul>
<p><strong>Intern DevOps in week one:</strong> you usually do not yet have rights to change the control plane. The real work is reading the runbook, running the read-only acceptance checks, fixing the documentation wherever following it went wrong, and asking questions with evidence (command output, a description of what you tried). A runbook you can follow from start to end is the best quality test.</p>
<h3>15. What about cuongthai.com, and when does a cluster pay off</h3>
<p>cuongthai.com runs Cloudflare → nginx → Docker Compose on ONE 6 GB VPS; images are built at home and pushed to a registry, the VPS pulls and swaps them, and secrets sit in a <code>.env</code> file on the VPS. Compared with this lesson: the "blueprint" is the Compose file plus the <code>deploy-nha.sh</code> script; "acceptance" is the <strong>post-deploy smoke test</strong> (call the core GET routes, a route returning 404 means the deploy is broken — a consequence of the 2 July 2026 incident); the "runbook" is the operating notes left by the incidents of 3 July, 18 Aug and 23 Sep 2026. The shared lesson: everything needs a written test, do not trust "looks done".</p>
<p><strong>When is a cluster not needed?</strong> A self-built cluster like the table in section 2 already needs a 4 GiB control plane — nearly the whole current 6 GB VPS. While one machine with Compose and a script still serves enough, keep it (lesson <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">deploy-vps 8.5</a> is about building on a small machine that is serving visitors). A cluster pays off when you have several machines, several teams needing isolation, and you need self-healing, rolling updates and automatic placement across machines — and then the next question is self-managed or managed.</p>
<h3>16. Exam-style task (a practice exercise — not a leaked real question)</h3>
<p><strong>Task (suggested 6 minutes):</strong> in a new namespace <code>labflow-exam</code>, create a Deployment <code>web</code> with 2 replicas of the image <code>nginx:1.27</code>, a ClusterIP Service on port 80 for it, and a PodDisruptionBudget guaranteeing at least 1 pod stays up. Prove the pods run on workers.</p>
<pre><code class="language-bash">kubectl create namespace labflow-exam
kubectl -n labflow-exam create deployment web --image=nginx:1.27 --replicas=2
kubectl -n labflow-exam expose deployment web --port=80
kubectl -n labflow-exam create poddisruptionbudget web --selector=app=web --min-available=1
kubectl -n labflow-exam get pods -o wide
kubectl -n labflow-exam get pdb</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> two <code>web-…</code> pods READY 1/1, Running, NODE column w1/w2 and no cp1; <code>get pdb</code> shows MIN AVAILABLE 1 and ALLOWED DISRUPTIONS 1 once both pods are Ready. <strong>Done when:</strong> Service <code>web</code> has a ClusterIP, and the PDB selects the label <code>app=web</code> (the label <code>create deployment</code> attaches itself). Exam tip: use imperative commands like these, and add <code>--dry-run=client -o yaml</code> when you need to edit the YAML.</p></div>
<h3>17. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "After kubeadm init, why is the node NotReady?"</strong><br>Model answer: no CNI is installed so the kubelet reports pod networking not ready; CoreDNS is Pending because there is no Ready node to place it on. Follow-up: "What do you do?" — install exactly ONE CNI with an address range matching podSubnet. Common mistake: re-running <code>kubeadm init</code> or saying "kubeadm is broken".</p>
<p><strong>Question 2 (intern/fresher): "How do you know a freshly built cluster is usable?"</strong><br>Model answer: a layered acceptance checklist — nodes Ready, control-plane components running, DNS answering, <code>kubectl top</code> returning numbers, the gateway Programmed, a real request reaching the app. Follow-up: "A pod is Running but users still get errors — why?" — readiness, DNS, Service, networking. Common mistake: only glancing at <code>kubectl get pods</code>.</p>
<p><strong>Question 3 (1–2 years): "<code>kubectl top</code> says Metrics API not available — what do you check?"</strong><br>Model answer: is the metrics-server pod Ready and what does its log say; were the kubelet serving-certificate CSRs approved; can the control plane reach port 10250. Follow-up: "Why not simply use <code>--kubelet-insecure-tls</code>?" — it turns off certificate verification, acceptable only in a lab. Common mistake: enabling that flag and leaving it on in a real environment.</p>
<p><strong>Question 4 (3+ years): "Design a reproducible cluster-build process for a bank customer."</strong><br>Model answer: config and pinned versions in Git through merge requests; machines built with IaC; automated acceptance with criteria; a runbook; etcd backups taken outside the cluster plus restore rehearsals; certificate-expiry alerts; a change request for the control plane. Follow-up: "How do you detect the cluster drifting from Git?" — compare the kubeadm-config ConfigMap and manifests against the repo, or use GitOps. Common mistake: answering "write a Word document" with no automated check.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>Create a Git repo <code>labflow-cluster</code> with the files of section 3 (change IPs and versions for your machines) and commit — <strong>Project milestone 13a: the blueprint in Git</strong>.</li>
<li>Build the cluster following sections 4–8; for each step create a runbook file using the template in section 11 (with real output via <code>tee</code>).</li>
<li>Run <code>nghiem-thu.sh</code> and save the output under <code>runbook/</code>.</li>
<li>Break something on purpose: <code>kubectl -n kube-system scale deployment coredns --replicas=0</code>, rerun the script, note which items FAIL; then <code>--replicas=2</code> and rerun.</li>
<li>Commit the runbook; write three lines on "the most surprising thing while building".</li></ol>
<p><strong>Done when:</strong> the script exits 0 before the break; with coredns at 0, items C2 and C3 report FAIL; after restoring, every item is OK again; the Git repo holds the blueprint and the runbook.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Runbook</span><span class="v">a step-by-step document so others can redo, repair and undo the work.</span></div>
  <div class="kv"><span class="k">Acceptance check</span><span class="v">a test with criteria written in advance that proves the system is usable.</span></div>
  <div class="kv"><span class="k">SAN — Subject Alternative Name</span><span class="v">the list of names/IPs a certificate accepts; if one is missing, x509 rejects the call.</span></div>
  <div class="kv"><span class="k">CSR — CertificateSigningRequest</span><span class="v">a cluster object asking a CA to sign a certificate; some kinds need manual approval.</span></div>
  <div class="kv"><span class="k">serverTLSBootstrap</span><span class="v">a KubeletConfiguration flag: the kubelet requests its serving certificate through the API instead of self-signing.</span></div>
  <div class="kv"><span class="k">metrics-server</span><span class="v">the component that gathers CPU/RAM from kubelets, feeding kubectl top and HPA.</span></div>
  <div class="kv"><span class="k">Gateway API</span><span class="v">the newer entry API: GatewayClass, Gateway, HTTPRoute.</span></div>
  <div class="kv"><span class="k">PDB — PodDisruptionBudget</span><span class="v">a limit on how many pods may be lost during planned evictions such as drain.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>Building a cluster is a chain: blueprint in Git → init → join → CNI → add-ons → app → acceptance → runbook.</li>
<li>Cross-check the blueprint (CIDR, versions, SANs, secrets) BEFORE typing any kubeadm command.</li>
<li>Nodes become Ready only after a CNI exists; CoreDNS runs only after a Ready node exists.</li>
<li>metrics-server needs kubelet certificates signed by the cluster CA: enable serverTLSBootstrap and approve the CSRs after reading names/IPs.</li>
<li>"Running" is not "usable": accept by layer with criteria written in advance.</li>
<li>The runbook records purpose, command, expectation, proof and undo — and is reused in 13.2–13.4.</li></ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">The official page: init, kubeconfig, installing a pod network, join, checking CoreDNS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Certificate expiry, the kubelet serving certificate, serverTLSBootstrap and approving CSRs.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">How to debug a cluster bottom-up when the build does not go as planned.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents, including the upgrade and network ones mentioned in section 13.</span></span>
</a>
<p>More on this site: the <a href="/courses/kubernetes">kubernetes course</a> (the app that runs on the cluster), <a href="/courses/deploy-vps">deploy-vps</a> (how cuongthai.com runs today), <a href="/courses/networking-for-developers">networking-for-developers</a> (CIDR, DNS, TLS), <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (building machines with code), the <a href="/roadmap/devops">DevOps roadmap</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.1 · Dự án cuối khoá — Dựng</span>
<h2>Dựng cụm LabFlow từ một bản vẽ nằm trong Git: kubeadm ba node, CNI, DNS, metrics-server, cổng vào — và một danh sách nghiệm thu để chứng minh nó chạy</h2>
<p class="lead">Mười hai chương trước dạy từng mảnh. Bài này ghép chúng thành MỘT lần dựng liền mạch: bạn viết bản vẽ, thi công trên ba máy ảo, cài các thành phần phụ, chạy app LabFlow lên, rồi chạy một danh sách nghiệm thu để chứng minh cụm dùng được — và ghi lại mọi lệnh thành sổ tay (runbook, tài liệu "làm lại được"). Học xong, bạn có một cụm mà người khác dựng lại được từ Git, không phải một cụm "chạy được trên máy tôi".</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-13-1-dung-cum/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-13-1-dung-cum/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes/learn?lessonSlug=k8s-0-2-kien-truc">0.2 — Kiến trúc cụm trong một hình</a>: cụm có control plane (ban điều hành toà nhà: kube-apiserver là quầy lễ tân duy nhất, etcd là sổ cái, scheduler xếp phòng, controller-manager đi tuần sửa lệch) và các worker (tầng có quản lý tầng là kubelet). Chương 2 của khoá này (<a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a>) dạy từng mảnh; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-6-lab">lab 2.6</a> chạy bộ kiểm chéo hồ sơ dựng cụm. Bài này KHÔNG dạy lại chúng — nó nối chúng lại và thêm phần chương 2 chưa có: add-on, app, nghiệm thu, runbook.</p></div>
<h3>1. Bức tranh: bản vẽ → thi công → nghiệm thu → sổ tay</h3>
<p>Hãy nghĩ tới việc xây một căn hộ mẫu cho khách. Người thợ giỏi không cầm búa lên làm ngay. Họ có <strong>bản vẽ</strong> (để ai cũng xây lại được căn y hệt), <strong>thi công</strong> theo đúng thứ tự (móng trước, điện nước sau), <strong>nghiệm thu</strong> (bật từng công tắc, mở từng vòi — "trông xong" chưa phải "dùng được") và để lại <strong>sổ tay bàn giao</strong> (van nước tổng ở đâu, cầu dao nào của phòng nào). Dựng cụm giống hệt: bản vẽ là tệp cấu hình trong Git, thi công là chuỗi lệnh kubeadm và kubectl, nghiệm thu là danh sách kiểm có tiêu chí, sổ tay là runbook.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Bản vẽ trong Git</span><span class="lz-d">cluster.yaml, cấu hình CNI, versions.env, manifest app. Kiểm chéo trước khi gõ lệnh đầu tiên.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Control plane</span><span class="lz-d">kubeadm init --config trên cp1 → kubeconfig cho kubectl.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Join worker + duyệt CSR kubelet</span><span class="lz-d">kubeadm join trên w1, w2 — node hiện ra nhưng chưa Ready; duyệt ngay CSR chứng chỉ kubelet của cả ba node.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">CNI + CoreDNS</span><span class="lz-d">Cài Calico → node Ready → CoreDNS chạy → kiểm DNS.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Add-on + app</span><span class="lz-d">metrics-server, cổng vào Envoy Gateway, LabFlow.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Nghiệm thu + runbook</span><span class="lz-d">Chạy danh sách kiểm, lưu bằng chứng, commit.</span></div>
</div>
<div class="note-ct"><p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp thế nào?</strong> Đây là một ví dụ minh hoạ (không phải sự kiện có thật): mentor ở một dự án khách hàng tự host Kubernetes giao ticket "dựng cụm lab cho đội, kèm tài liệu để người khác làm lại". Điều được chấm không phải là bạn gõ nhanh, mà là: tệp cấu hình ở Git, lệnh ghi lại, và một bảng "đạt / không đạt" rõ ràng. Bài này là bản mẫu của ticket đó.</p></div>
<h3>2. Ba máy của cụm</h3>
<p>Cụm gồm một control plane (<code>cp1</code>) và hai worker (<code>w1</code>, <code>w2</code>). Con số dưới đây do bài tự đặt cho vừa một máy học 16 GiB RAM — không phải yêu cầu chính thức; hãy đọc lại yêu cầu tối thiểu ở trang cài kubeadm và bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a>.</p>
<table><thead><tr><th>Máy</th><th>Vai trò</th><th>IP ví dụ</th><th>CPU / RAM (số tự đặt)</th></tr></thead><tbody>
<tr><td>cp1</td><td>control-plane: etcd, kube-apiserver, scheduler, controller-manager</td><td>10.0.0.11</td><td>2 / 4 GiB</td></tr>
<tr><td>w1</td><td>worker: chạy pod của LabFlow</td><td>10.0.0.12</td><td>2 / 3 GiB</td></tr>
<tr><td>w2</td><td>worker</td><td>10.0.0.13</td><td>2 / 3 GiB</td></tr>
</tbody></table>
<p>IP chỉ là ví dụ (bài 2.4 cũng dùng 10.0.0.x; bài 0.1 dùng dải 192.168.64.x). <strong>Hãy thay bằng IP thật của máy ảo bạn ở MỌI nơi</strong> — <code>cluster.yaml</code>, <code>nodes.yaml</code>, <code>versions.env</code> — vì bộ kiểm ở mục 3 so chúng chéo nhau. Control plane giữ taint mặc định nên pod của LabFlow chỉ lên worker: đúng ý, vì ta muốn tách "ban điều hành" khỏi "căn hộ".</p>
<h3>3. Bản vẽ trong Git: cây thư mục và ba tệp cốt lõi</h3>
<p>Quy tắc vàng: <strong>mọi thứ định hình cụm đều nằm trong một kho Git</strong>; máy ảo chỉ là nơi chạy. Nếu bạn xoá ba máy đi, đọc kho là dựng lại được. Đây là cây thư mục của dự án:</p>
<pre><code class="language-text">labflow-cluster/                 # kho Git của cụm / the cluster's Git repo
├── repo/
│   ├── cluster.yaml                 # kubeadm: Init + Cluster + Kubelet configuration
│   ├── calico-installation.yaml     # CNI: cidr phải bằng podSubnet / cidr must equal podSubnet
│   ├── versions.env                 # một nơi ghi phiên bản / one place for versions
│   ├── nodes.yaml                   # ba máy / the three machines
│   ├── app.yaml                     # Deployment LabFlow
│   ├── labflow-src.generated.yaml   # ConfigMap chứa server.mjs / ConfigMap holding server.mjs
│   ├── labflow-svc.generated.yaml   # Service
│   ├── labflow-pdb.generated.yaml   # PodDisruptionBudget
│   └── gateway.yaml                 # GatewayClass + Gateway + HTTPRoute
├── lenh/                            # lệnh đã gõ, theo thứ tự / the commands, in order
├── acceptance/nghiem-thu.sh         # danh sách nghiệm thu / the acceptance script
└── runbook/                         # đầu ra lệnh + ghi chú / command output + notes</code></pre>
<p>Tệp thứ nhất là cấu hình kubeadm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-4-kubeadm-config">2.4</a> đã dạy cú pháp). Hai điểm bài này thêm so với 2.4 — hãy tìm chúng trong tệp:</p>
<pre><code class="language-yaml"># Bản vẽ cụm LabFlow (bài 13.1). KHÔNG đặt token/certificateKey thật vào tệp này: tệp nằm trong Git.
apiVersion: kubeadm.k8s.io/v1beta4
kind: InitConfiguration
localAPIEndpoint:
  advertiseAddress: 10.0.0.11
  bindPort: 6443
nodeRegistration:
  name: cp1
  criSocket: unix:///run/containerd/containerd.sock
---
apiVersion: kubeadm.k8s.io/v1beta4
kind: ClusterConfiguration
clusterName: labflow
kubernetesVersion: v1.37.4
networking:
  serviceSubnet: 10.96.0.0/12
  podSubnet: 10.244.0.0/16
  dnsDomain: cluster.local
apiServer:
  certSANs:
    - 10.0.0.11
    - cp1
    - cp1.labflow.lab
---
apiVersion: kubelet.config.k8s.io/v1beta1
kind: KubeletConfiguration
cgroupDriver: systemd
serverTLSBootstrap: true</code></pre>
<ul><li><strong>certSANs</strong> (SAN = Subject Alternative Name, "tên/IP phụ" mà chứng chỉ apiserver chấp nhận): nếu bạn gọi cụm bằng một tên hay IP không có trong danh sách, kubectl báo lỗi x509 dù chứng chỉ còn hạn. Mục 9 chạy thật điều này bằng openssl.</li>
<li><strong>serverTLSBootstrap: true</strong> trong <code>KubeletConfiguration</code>: theo trang kubeadm-certs, mặc định chứng chỉ phục vụ (serving) của kubelet do kubeadm tạo là <em>tự ký</em>; bật cờ này thì kubelet xin chứng chỉ qua API <code>certificates.k8s.io</code>, và các yêu cầu đó <em>không tự được duyệt</em> — quản trị viên phải duyệt bằng tay. Vì vậy ta duyệt chúng ngay sau khi join (mục 4) — nếu không, <code>kubectl logs/exec</code> và metrics-server (mục 6) có thể gặp lỗi chứng chỉ.</li></ul>
<p>Tệp thứ hai là cấu hình CNI. Calico dùng dải địa chỉ pod của riêng nó; <strong>phải đúng bằng <code>podSubnet</code></strong> của kubeadm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-3-cni-dau-tien">2.3</a>). Bản dưới đây rút gọn — chỉ phần <code>Installation</code>; tệp <code>custom-resources.yaml</code> chính thức của Calico còn thêm vài tài liệu khác:</p>
<pre><code class="language-yaml"># Calico qua operator (bài 2.3). cidr PHẢI bằng podSubnet trong cluster.yaml.
apiVersion: operator.tigera.io/v1
kind: Installation
metadata:
  name: default
spec:
  calicoNetwork:
    ipPools:
      - name: default-ipv4-ippool
        blockSize: 26
        cidr: 10.244.0.0/16
        encapsulation: VXLANCrossSubnet
        natOutgoing: Enabled
        nodeSelector: all()</code></pre>
<p>Tệp thứ ba, <code>versions.env</code>, ghi phiên bản một lần để script cài node, <code>cluster.yaml</code> và bộ kiểm cùng đọc. <code>v1.37.4</code> là ví dụ (1.37 là nhánh mới nhất theo trang phát hành lúc soạn); khi dựng, thay bằng bản vá hiện hành của nhánh bạn chọn:</p>
<pre><code class="language-bash"># Một nơi ghi phiên bản; script cài node đọc tệp này (bài 2.1: ghim gói).
KUBERNETES_VERSION=v1.37.4
KUBEADM_PACKAGE=1.37.4-*
NODE_SUBNET=10.0.0.0/24</code></pre>
<p>Trước khi gõ lệnh đầu tiên, chạy bộ kiểm chéo. Đây là <strong>mô phỏng</strong> đọc chính các tệp trên (không phải kubeadm): nó giữ quy tắc "podSubnet bằng giá trị CNI, không đè dải mạng máy" của trang cài kubeadm và "serverTLSBootstrap để kubelet có chứng chỉ do CA cụm ký" của trang kubeadm-certs, và bỏ qua kiểm schema đầy đủ. Ý tưởng giống bộ 13 quy tắc ở lab 2.6, mở rộng sang add-on và app. Bản vẽ tốt:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — repo: chay/cka-13-1-dung-cum/repo
ĐẠT   podSubnet khớp cidr của Calico
ĐẠT   podSubnet không đè dải mạng node
ĐẠT   serviceSubnet không đè dải node/pod
ĐẠT   kubernetesVersion khớp versions.env
ĐẠT   không có token/certificateKey trong YAML
ĐẠT   certSANs có IP và tên của cp1
ĐẠT   cgroupDriver = systemd
ĐẠT   serverTLSBootstrap = true (cho metrics-server)
ĐẠT   ảnh ghim tag, không :latest
ĐẠT   node: 1 control-plane + 2 worker
ĐẠT   ip node nằm trong NODE_SUBNET
KẾT QUẢ: 11/11 đạt — cho phép commit</div>
<p>Bản vẽ có tám lỗi cài sẵn (<code>repo-hong/</code>) — đây là thứ nên chặn một lần commit:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — repo: chay/cka-13-1-dung-cum/repo-hong
HỎNG  podSubnet khớp cidr của Calico  →  kubeadm=10.0.0.0/16 calico=192.168.0.0/16
HỎNG  podSubnet không đè dải mạng node  →  10.0.0.0/16 vs 10.0.0.0/24
ĐẠT   serviceSubnet không đè dải node/pod
HỎNG  kubernetesVersion khớp versions.env  →  v1.36.2 vs v1.37.4
HỎNG  không có token/certificateKey trong YAML  →  tệp nằm trong Git
HỎNG  certSANs có IP và tên của cp1  →  certSANs=["10.0.0.11"]
HỎNG  cgroupDriver = systemd  →  cgroupfs
HỎNG  serverTLSBootstrap = true (cho metrics-server)  →  undefined
HỎNG  ảnh ghim tag, không :latest  →  node:latest
ĐẠT   node: 1 control-plane + 2 worker
ĐẠT   ip node nằm trong NODE_SUBNET
KẾT QUẢ: 3/11 đạt — CHẶN COMMIT (8 lỗi)</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bản vẽ đẹp không có nghĩa cụm sống đang chạy theo bản vẽ.</strong> Ai đó sửa tay trên cp1 (sửa ConfigMap kubeadm-config, đổi manifest static pod) mà không commit, và Git nói một đằng, cụm làm một nẻo. Cách tránh: coi Git là nguồn sự thật, mọi thay đổi đi qua commit; định kỳ so ConfigMap kubeadm-config trong cụm với cluster.yaml (bài 2.4 đã có lệnh). Và không bao giờ đặt token hay certificateKey vào Git — bộ kiểm trên chặn việc đó.</p></div>
<h3>4. Thi công 1: init control plane rồi join hai worker</h3>
<p>Giả định ba máy đã chuẩn bị xong theo bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-1-chuan-bi-node">2.1</a> (tắt swap, module nhân, sysctl, containerd với cgroup driver systemd, cài kubeadm/kubelet/kubectl đúng phiên bản). Việc đầu tiên trên cp1: lấy bản vẽ về và chạy <code>kubeadm init --config</code>. Ta thử khô (<code>--dry-run</code>) trước, rồi chạy thật và giữ nguyên đầu ra làm bằng chứng:</p>
<p>Trước <code>kubeadm init</code> là bước kiểm tiền điều kiện — chỗ người mới hay vấp nhất. Lệnh đầu của khối dưới (<code>kubeadm config images pull --config …</code>) kéo sẵn ảnh của control plane theo đúng bản vẽ: nếu mạng hoặc registry hỏng thì lỗi lộ ra ngay ở đây, thay vì treo giữa chừng khi init. Khi <code>init</code> chạy, kubeadm tự làm các kiểm tra <em>preflight</em> và in <code>[WARNING …]</code> hoặc <code>[ERROR …]</code>: swap còn bật, cgroup driver/containerd chưa sẵn sàng, cổng 6443 (apiserver) hoặc 10250 (kubelet) đã bị tiến trình khác chiếm, thiếu module nhân/sysctl. <strong>Hãy đọc từng dòng và sửa đúng nguyên nhân</strong>; đừng dùng <code>--ignore-preflight-errors</code> để "cho qua" khi chưa hiểu lỗi đó nói gì — bạn chỉ dời lỗi xuống một chỗ khó tìm hơn. Nếu init dừng giữa chừng, đừng chạy chồng lên: sửa lỗi, chạy <code>sudo kubeadm reset</code> (rồi dọn CNI, iptables theo bài 2.2) và chạy lại từ đầu.</p>
<pre><code class="language-bash"># Trên cp1 (node đã chuẩn bị theo bài 2.1). Bản vẽ lấy từ Git:
git clone &lt;your-repo-url&gt; labflow-cluster &amp;&amp; cd labflow-cluster
mkdir -p ~/runbook
# Kiểm tiền điều kiện: kéo sẵn ảnh control plane theo đúng cấu hình — lỗi mạng/registry lộ ra ở đây, không phải giữa chừng khi init
sudo kubeadm config images pull --config repo/cluster.yaml
# Thử khô trước: kubeadm in ra việc sẽ làm mà chưa ghi gì
sudo kubeadm init --config repo/cluster.yaml --dry-run
# Chạy thật, giữ nguyên đầu ra làm bằng chứng cho runbook
sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log
mkdir -p $HOME/.kube
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config
sudo chown $(id -u):$(id -g) $HOME/.kube/config
kubectl get nodes
kubectl get pods -n kube-system
# Init lỗi giữa chừng: sửa theo thông báo, rồi dọn và chạy lại (không chạy chồng lên cụm dở)
# sudo kubeadm reset &amp;&amp; sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> lệnh <code>images pull</code> in ra các ảnh đang kéo rồi kết thúc không lỗi; lệnh <code>--dry-run</code> in ra các việc sẽ làm mà chưa ghi gì; lệnh thật kết thúc bằng một dòng báo control plane đã khởi tạo thành công kèm lệnh <code>kubeadm join</code>. Sau đó <code>kubectl get nodes</code> liệt kê MỘT node (cp1) ở trạng thái <strong>NotReady</strong>, và <code>kubectl get pods -n kube-system</code> cho thấy các pod etcd, kube-apiserver, kube-controller-manager, kube-scheduler, kube-proxy ở Running còn hai pod coredns ở <strong>Pending</strong>. <strong>Đạt khi:</strong> kubectl nói chuyện được với cụm và đúng tình trạng NotReady/Pending ấy — đó là bình thường, chưa có CNI (bài 2.3).</p></div>
<p>Tiếp theo, join hai worker. Token mặc định sống 24 giờ (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-2-kubeadm-init">2.2</a>); nếu hết hạn, tạo lại bằng lệnh đầu của khối dưới.</p>
<pre><code class="language-bash"># Trên cp1: in lại lệnh join (token mặc định sống 24 giờ — bài 2.2)
kubeadm token create --print-join-command
# Trên w1 và w2 (chạy bằng root), dán đúng lệnh vừa in:
sudo kubeadm join 10.0.0.11:6443 --token &lt;token&gt; --discovery-token-ca-cert-hash sha256:&lt;hash&gt;
# Quay lại cp1:
kubectl get nodes -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> trên w1 và w2, <code>kubeadm join</code> báo node đã tham gia cụm. Trên cp1, <code>kubectl get nodes -o wide</code> liệt kê ba node (cp1, w1, w2) — cả ba còn <strong>NotReady</strong> vì mạng pod chưa có; cột INTERNAL-IP khớp IP bạn đặt ở <code>nodes.yaml</code>. <strong>Đạt khi:</strong> đủ ba dòng, tên đúng, IP đúng. Nếu join treo hoặc báo lỗi chứng chỉ/hash: kiểm hash discovery và token theo bài 2.2. Phần CSR ngay dưới đây có callout riêng.</p></div>
<p><strong>Duyệt CSR kubelet ngay bây giờ — đừng để đến mục 6.</strong> Vì ta bật <code>serverTLSBootstrap</code>, mỗi kubelet (cp1, w1, w2) gửi một CSR xin chứng chỉ phục vụ ngay lúc init/join. Hình dung: kubelet là "quản lý tầng", và cổng 10250 của nó là cửa mà apiserver gõ vào mỗi khi bạn chạy <code>kubectl logs</code>, <code>exec</code>, <code>attach</code>, <code>run -it</code> hay khi metrics-server hỏi số đo. Chưa được duyệt, quản lý tầng <em>chưa có thẻ nào</em>: đã bật cờ này thì kubelet không tự ký chứng chỉ thay thế, nên mọi kết nối TLS tới cổng 10250 đều hỏng với <code>remote error: tls: internal error</code>. Mục 5 sắp dùng <code>kubectl run -it</code> để kiểm DNS, nên duyệt trước sẽ tránh bị kẹt đúng chỗ đó mà không rõ lý do. Quy trình: xem danh sách, đọc yêu cầu (người yêu cầu phải là <code>system:node:&lt;tên-node&gt;</code>, IP/tên phải là của chính node đó), rồi mới duyệt từng cái:</p>
<pre><code class="language-bash"># Duyệt NGAY chứng chỉ phục vụ của kubelet (serverTLSBootstrap): mỗi node một CSR (cp1, w1, w2). Đọc tên/IP rồi mới duyệt.
kubectl get csr
kubectl describe csr &lt;csr-name&gt;
kubectl certificate approve &lt;csr-name&gt;
kubectl get csr</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubectl get csr</code> liệt kê ba yêu cầu signer <code>kubernetes.io/kubelet-serving</code> ở trạng thái <strong>Pending</strong> (mỗi node một yêu cầu). CSR xuất hiện ngay sau init/join; chưa thấy thì chờ vài chục giây rồi chạy lại <code>kubectl get csr</code>. Sau <code>approve</code>, chạy lại lệnh: cột CONDITION thành <strong>Approved,Issued</strong>. <strong>Đạt khi:</strong> không còn dòng Pending nào. Sau này, nếu <code>logs</code>/<code>exec</code>/<code>run -it</code> báo <code>remote error: tls: internal error</code>, việc đầu tiên là <code>kubectl get csr</code> xem còn Pending không.</p></div>
<h3>5. Thi công 2: CNI làm node Ready, rồi kiểm CoreDNS</h3>
<p>CNI (Container Network Interface, "giao diện mạng cho container") là hệ thống ống dẫn nối các pod giữa các phòng. Chưa có ống thì kubelet báo node chưa sẵn sàng. Chuỗi sự kiện bạn sẽ thấy khi cài:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Cài Calico bằng tệp của bản vẽ</div><div class="lz-nsub">Operator tạo pod calico-node trên mỗi node (DaemonSet) và ghi cấu hình CNI vào máy.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Node chuyển sang Ready</div><div class="lz-nsub">Kubelet thấy mạng pod sẵn sàng, bỏ cờ NotReady; taint "chưa sẵn sàng" được gỡ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">CoreDNS được xếp phòng</div><div class="lz-nsub">Hai pod coredns từ Pending sang Running.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm DNS từ trong cụm</div><div class="lz-nsub">Một pod tạm hỏi tên kubernetes.default và nhận địa chỉ Service.</div></div></div>
</div>
<pre><code class="language-bash"># Làm ba bước của bài 2.3 (CRD, tigera-operator) theo đúng phiên bản trang Calico ghi, rồi áp tệp của BẢN VẼ:
kubectl create -f repo/calico-installation.yaml
kubectl get tigerastatus
kubectl get nodes
kubectl get pods -n calico-system -o wide</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubectl get tigerastatus</code> cho thấy thành phần calico chuyển sang AVAILABLE = True sau một lúc; <code>kubectl get nodes</code> cho cả ba node <strong>Ready</strong>; <code>kubectl get pods -n calico-system -o wide</code> cho một pod calico-node Running trên MỖI node. <strong>Đạt khi:</strong> ba node Ready và ba calico-node Running. Nếu node vẫn NotReady: đọc <code>kubectl describe node</code> phần Conditions và log calico-node; kiểm cidr khớp podSubnet (bài 2.3).</p></div>
<p>CoreDNS là "danh bạ nội bộ": pod hỏi tên (ví dụ <code>labflow-web</code>) và nhận địa chỉ Service. Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-3-coredns">6.3</a> dạy Corefile sâu; ở đây ta chỉ cần xác nhận nó sống và trả lời:</p>
<div class="callout warn"><p><strong>Nếu <code>kubectl logs</code>, <code>exec</code>, <code>attach</code> hoặc <code>run -it</code> ở bước dưới báo <code>remote error: tls: internal error</code></strong> (kubelet chưa có chứng chỉ phục vụ): gần như chắc chắn CSR chứng chỉ kubelet chưa được duyệt. Chạy <code>kubectl get csr</code>, duyệt các dòng Pending như ở cuối mục 4, rồi thử lại lệnh vừa lỗi.</p></div>
<pre><code class="language-bash">kubectl get pods -n kube-system -l k8s-app=kube-dns -o wide
kubectl run dnstest --rm -it --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default
kubectl get configmap coredns -n kube-system -o yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> hai pod coredns (nhãn k8s-app=kube-dns) <strong>Running</strong>, READY 1/1, nằm trên các node worker hoặc cp1; <code>nslookup</code> trong pod tạm in tên <code>kubernetes.default</code> kèm một địa chỉ — với <code>serviceSubnet</code> của bản vẽ, đó là địa chỉ đầu tiên của dải (10.96.0.1); ConfigMap <code>coredns</code> có một Corefile với plugin <code>kubernetes</code> cho miền <code>cluster.local</code> và một dòng <code>forward</code> cho tên ngoài cụm. <strong>Đạt khi:</strong> cả ba điều đó đúng. Ảnh busybox:1.28 là ảnh nhiều hướng dẫn DNS dùng; nếu <code>nslookup</code> cho kết quả lạ, so với trang debug DNS của kubernetes.io (bài 6.3).</p></div>
<h3>6. Thi công 3: metrics-server và chứng chỉ phục vụ của kubelet</h3>
<p><code>kubectl top</code> hỏi "node/pod đang dùng bao nhiêu CPU, RAM". Số đó do <strong>metrics-server</strong> thu: cứ khoảng 15 giây (theo README của dự án) nó hỏi kubelet trên từng node. Nó đòi hai điều quan trọng với kubeadm: kubelet phải có chứng chỉ do <em>CA của cụm</em> ký (hoặc bạn bỏ kiểm chứng bằng cờ <code>--kubelet-insecure-tls</code>, README gọi đây là chế độ chỉ để thử), và control plane phải truy cập được cổng 10250 của pod metrics-server. Vì kubeadm mặc định để kubelet tự ký, ta đã bật <code>serverTLSBootstrap</code> ở mục 3 và duyệt các yêu cầu ngay sau khi join ở mục 4 — dưới đây là toàn bộ câu chuyện, và bước 1 của lệnh chỉ để xác nhận không còn Pending:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">1</span><span class="lz-t">kubelet xin chứng chỉ</span><span class="lz-d">Khi khởi động với serverTLSBootstrap, mỗi kubelet gửi một CSR (yêu cầu ký chứng chỉ), signer kubernetes.io/kubelet-serving.</span></div>
  <div class="lz-step"><span class="lz-k">2</span><span class="lz-t">CSR chờ (Pending)</span><span class="lz-d">Theo trang kubeadm-certs, bộ ký mặc định KHÔNG tự duyệt loại này.</span></div>
  <div class="lz-step"><span class="lz-k">3</span><span class="lz-t">Quản trị viên duyệt</span><span class="lz-d">Đọc tên và IP trong CSR rồi kubectl certificate approve — đừng duyệt mù.</span></div>
  <div class="lz-step"><span class="lz-k">4</span><span class="lz-t">CA cụm ký</span><span class="lz-d">Kubelet nhận chứng chỉ có chữ ký của CA cụm.</span></div>
  <div class="lz-step"><span class="lz-k">5</span><span class="lz-t">metrics-server kiểm chứng chỉ được</span><span class="lz-d">kubectl top nodes trả số đo thay vì lỗi.</span></div>
</div>
<pre><code class="language-bash"># 1) Chắc chắn đã duyệt hết CSR kubelet ở mục 4: không được còn dòng Pending (còn thì duyệt như ở mục 4)
kubectl get csr
# 2) Cài metrics-server theo README của dự án
kubectl apply -f https://github.com/kubernetes-sigs/metrics-server/releases/latest/download/components.yaml
kubectl -n kube-system rollout status deployment/metrics-server
# 3) Đợi một chu kỳ thu thập (README: 15 giây) rồi hỏi
kubectl top nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubectl get csr</code> liệt kê ba yêu cầu có signer <code>kubernetes.io/kubelet-serving</code>; vì đã duyệt ở mục 4 nên mọi dòng phải là <strong>Approved,Issued</strong> và không còn Pending (nếu còn Pending: duyệt ngay như ở mục 4, rồi mới cài tiếp). Sau khi cài, deployment <code>metrics-server</code> trong kube-system báo rollout hoàn tất, và <code>kubectl top nodes</code> in ba dòng với cột CPU và MEMORY. <strong>Đạt khi:</strong> đủ ba node có số đo. Nếu <code>kubectl top</code> báo <em>Metrics API not available</em>: xem pod metrics-server có Ready không, rồi đọc log của nó.</p></div>
<p>Bảng tương thích trong README (đọc ngày 11/12/2026): metrics-server 0.9.x dùng với Kubernetes 1.34 trở lên, 0.8.x từ 1.31, 0.7.x từ 1.27. Đường dẫn <code>releases/latest</code> luôn lấy bản mới nhất — đủ cho lab, nhưng ở công ty bạn <em>ghim</em> một phiên bản cụ thể (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-1-addon-helm-kustomize">11.1</a>).</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chữa lỗi chứng chỉ của metrics-server bằng --kubelet-insecure-tls rồi quên.</strong> Cờ này tắt việc kiểm chứng chỉ kubelet: tiện cho lab, nhưng ở môi trường thật nó mở một khe cho kẻ đứng giữa giả kubelet. Cách làm đúng là điều bạn vừa làm: bật serverTLSBootstrap và duyệt CSR sau khi đọc tên/IP. Trang kubeadm-certs cũng cảnh báo các bộ tự duyệt của bên thứ ba chỉ an toàn khi kiểm IP và tên được yêu cầu. Nhớ rằng khi chứng chỉ kubelet gần hết hạn sẽ có CSR mới cần duyệt — cho vào runbook.</p></div>
<h3>7. Thi công 4: chạy app LabFlow lên cụm</h3>
<p>Khoá <a href="/courses/kubernetes">kubernetes</a> dạy Deployment, Service, probe, PDB kỹ hơn (phần lớn còn đang soạn nên bài này tự giải thích đủ dùng). Ở đây ta cần đúng bốn đối tượng: <strong>ConfigMap</strong> (túi chứa tệp cấu hình/mã), <strong>Deployment</strong> (bảo cụm "luôn giữ 2 bản sao của app"), <strong>Service</strong> (một địa chỉ ổn định phía trước các pod) và <strong>PodDisruptionBudget</strong> (PDB — "hạn mức tối thiểu còn sống khi bị mời sang phòng khác", dùng khi drain ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>).</p>
<p>App là một server Node nhỏ giả làm LabFlow. Nó có hai probe — <code>/healthz</code> ("tôi còn sống") và <code>/readyz</code> ("tôi sẵn sàng nhận khách") — và biết tắt êm khi nhận SIGTERM (tín hiệu "xin dừng" mà kubelet gửi khi pod bị đuổi):</p>
<pre><code class="language-javascript">// LabFlow mini: app thử cho cụm (probe + tắt êm). Chạy được bằng &#96;node server.mjs&#96;.
import http from 'node:http';
const port = Number(process.env.PORT ?? 8080);
const warmupMs = Number(process.env.WARMUP_MS ?? 300);
let ready = false, draining = false;
const server = http.createServer((req, res) =&gt; {
  const send = (code, body) =&gt; { res.writeHead(code, { 'content-type': 'text/plain' }); res.end(body + '&#92;n'); };
  if (req.url === '/healthz') return send(200, 'ok');
  if (req.url === '/readyz') return ready &amp;&amp; !draining ? send(200, 'ready') : send(503, draining ? 'draining' : 'warming');
  return send(200, &#96;labflow-web (pod &#36;{process.env.HOSTNAME ?? 'local'})&#96;);
});
server.listen(port, '0.0.0.0', () =&gt; { setTimeout(() =&gt; { ready = true; console.log(&#96;ready on :&#36;{port}&#96;); }, warmupMs); });
process.on('SIGTERM', () =&gt; {
  draining = true; console.log('SIGTERM: draining');
  setTimeout(() =&gt; server.close(() =&gt; { console.log('closed'); process.exit(0); }), 200);
});
if (process.env.DEMO_EXIT_MS) setTimeout(() =&gt; process.exit(2), Number(process.env.DEMO_EXIT_MS)).unref(); // chỉ khi chạy demo trên máy; trong cụm KHÔNG đặt biến này / demo only, never set it in the cluster</code></pre>
<p>Để khỏi cần registry ảnh trong lab, mã này nằm trong ConfigMap rồi gắn vào pod chạy ảnh <code>node:22-alpine</code> (ở công ty bạn build ảnh ở CI, đẩy lên registry và ghim thẻ ảnh — như cuongthai.com build ở máy nhà rồi đẩy GHCR). Đây là bản chạy THẬT của server trên máy soạn, cổng 21000, một lần chạy (không phải Kubernetes — chỉ là chính tiến trình đó):</p>
<div class="out">ngay sau khi lên   /healthz → 200 ok |  /readyz → 503 warming
  [server] ready on :21000
sau khi khởi động  /healthz → 200 ok |  /readyz → 200 ready
  [server] SIGTERM: draining
ngay sau SIGTERM   /healthz → 200 ok |  /readyz → 503 draining
  [server] closed
tiến trình thoát: code = 0 signal = null</div>
<p>Đọc kết quả: lúc vừa lên, <code>/healthz</code> đã 200 nhưng <code>/readyz</code> còn 503 "warming"; sau khởi động thì 200; khi nhận SIGTERM, <code>/readyz</code> chuyển 503 "draining" <em>trước khi</em> tiến trình thoát với mã 0. Trong cụm, readiness 503 khiến Service ngừng gửi khách tới pod đó — đó là cách "đuổi êm". Bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> dùng đúng cơ chế này khi drain node.</p>
<p>Manifest: <code>app.yaml</code> viết tay, còn ConfigMap, Service, PDB sinh bằng kubectl client thật (<code>--dry-run=client</code>, kubectl v1.34.1, không cần cụm), rồi js-yaml đọc lại mọi tệp của repo để chắc không lỗi thụt lề:</p>
<div class="out">$ kubectl create configmap labflow-src --from-file=server.mjs=chay/cka-13-1-dung-cum/app/server.mjs --dry-run=client -o yaml
$ kubectl create service clusterip labflow-web --tcp=80:8080 --dry-run=client -o yaml
$ kubectl create poddisruptionbudget labflow-web --selector=app=labflow-web --min-available=1 --dry-run=client -o yaml
…
Đọc lại bằng js-yaml (kind / metadata.name):
  app.yaml                       Deployment/labflow-web
  calico-installation.yaml       Installation/default
  cluster.yaml                   InitConfiguration/kubeadm.k8s.io/v1beta4
  cluster.yaml                   ClusterConfiguration/kubeadm.k8s.io/v1beta4
  cluster.yaml                   KubeletConfiguration/kubelet.config.k8s.io/v1beta1
  gateway.yaml                   GatewayClass/eg
  gateway.yaml                   Gateway/labflow-gw
  gateway.yaml                   HTTPRoute/labflow-web
  labflow-pdb.generated.yaml     PodDisruptionBudget/labflow-web
  labflow-src.generated.yaml     ConfigMap/labflow-src
  labflow-svc.generated.yaml     Service/labflow-web
</div>
<pre><code class="language-bash">kubectl apply -f repo/labflow-src.generated.yaml -f repo/app.yaml -f repo/labflow-svc.generated.yaml -f repo/labflow-pdb.generated.yaml
kubectl rollout status deployment/labflow-web
kubectl get pods -l app=labflow-web -o wide
# Gọi thử qua port-forward (cửa sổ thứ hai):
kubectl port-forward service/labflow-web 8080:80
curl -i http://localhost:8080/readyz</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>rollout status</code> báo deployment "successfully rolled out"; <code>get pods -o wide</code> cho hai pod <code>labflow-web-…</code> (hậu tố do cụm sinh ra), READY 1/1, STATUS Running, cột NODE là w1 và/hoặc w2 — <strong>không</strong> có cp1 (taint của control plane); <code>curl -i …/readyz</code> qua port-forward trả HTTP 200 và chữ ready. <strong>Đạt khi:</strong> hai pod Ready trên worker và /readyz trả 200. Pod kẹt ImagePullBackOff: node chưa kéo được ảnh node:22-alpine (kiểm mạng của node).</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "Build xanh" không có nghĩa là ảnh chạy được.</strong> Ngày 18/08/2026, cuongthai.com dựng ảnh backend bằng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc): build xanh, đẩy xanh, tráo xanh, rồi backend khởi động lại vô tận và API chết 502 khoảng bảy phút. Điều chặn việc đó trên cụm là readiness probe (pod không Ready thì không nhận khách) cộng nghiệm thu sau triển khai — chính là thứ mục 10 làm cho cả cụm.</p></div>
<h3>8. Thi công 5: cổng vào cho LabFlow</h3>
<p>"Cổng vào" là cửa toà nhà nhận khách từ ngoài rồi chỉ đường tới đúng căn hộ. Ingress NGINX đã ngừng bảo trì (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-6-5-ingress-gateway-van-hanh">6.5</a> kể rõ nguyên nhân và cách chọn), nên dự án dùng Gateway API với controller Envoy Gateway — cùng lựa chọn đã cài ở 6.5. Ba tài liệu trong <code>gateway.yaml</code>: GatewayClass (chọn controller), Gateway (cổng 80) và HTTPRoute (host <code>labflow.lab</code> → Service <code>labflow-web</code>):</p>
<pre><code class="language-yaml"># Cổng vào cho LabFlow (Gateway API, controller Envoy Gateway — chọn ở bài 6.5).
apiVersion: gateway.networking.k8s.io/v1
kind: GatewayClass
metadata:
  name: eg
spec:
  controllerName: gateway.envoyproxy.io/gatewayclass-controller
---
apiVersion: gateway.networking.k8s.io/v1
kind: Gateway
metadata:
  name: labflow-gw
spec:
  gatewayClassName: eg
  listeners:
    - name: http
      protocol: HTTP
      port: 80
---
apiVersion: gateway.networking.k8s.io/v1
kind: HTTPRoute
metadata:
  name: labflow-web
spec:
  parentRefs:
    - name: labflow-gw
  hostnames:
    - labflow.lab
  rules:
    - backendRefs:
        - name: labflow-web
          port: 80</code></pre>
<pre><code class="language-bash"># Controller Envoy Gateway: số phiên bản là số bài 6.5 ghi ngày 10/12/2026 — mở trang để lấy bản hiện hành
helm install eg oci://docker.io/envoyproxy/gateway-helm --version v1.10.1 -n envoy-gateway-system --create-namespace
kubectl wait --timeout=5m -n envoy-gateway-system deployment/envoy-gateway --for=condition=Available
kubectl apply -f repo/gateway.yaml
kubectl get gatewayclass,gateway,httproute
export ENVOY_SERVICE=$(kubectl get svc -n envoy-gateway-system --selector=gateway.envoyproxy.io/owning-gateway-namespace=default,gateway.envoyproxy.io/owning-gateway-name=labflow-gw -o jsonpath='{.items[0].metadata.name}')
kubectl -n envoy-gateway-system port-forward service/&#36;{ENVOY_SERVICE} 8888:80
# Cửa sổ thứ hai:
curl -i -H 'Host: labflow.lab' http://localhost:8888/</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>helm install</code> xong, deployment <code>envoy-gateway</code> đạt Available; <code>get gatewayclass,gateway,httproute</code> cho GatewayClass <code>eg</code> Accepted, Gateway <code>labflow-gw</code> có điều kiện <strong>Programmed = True</strong> và HTTPRoute <code>labflow-web</code> được gắn vào Gateway; <code>curl -i -H &#39;Host: labflow.lab&#39; …:8888/</code> trả HTTP 200 với dòng <code>labflow-web (pod …)</code>. Trên máy ảo không có nhà cung cấp cloud nên Service của Gateway không có địa chỉ ngoài — vì vậy bài dùng port-forward (bài 6.5 bàn bốn cách ra mặt). <strong>Đạt khi:</strong> Programmed = True và curl 200.</p></div>
<h3>9. Chứng chỉ apiserver và "gọi bằng tên nào": chạy thật bằng openssl</h3>
<p>Vì sao <code>certSANs</code> quan trọng? Chứng chỉ apiserver giống thẻ ghi "chủ thẻ được gọi bằng các tên/IP sau". Khi bạn chạy kubectl từ máy Mac qua địa chỉ khác, kubectl đối chiếu địa chỉ với danh sách đó; không có thì từ chối — dù chứng chỉ còn hạn. Chương trình dưới dựng CA + chứng chỉ apiserver bằng <strong>openssl thật</strong> với danh sách tên đọc từ <code>cluster.yaml</code>, rồi kiểm bốn cách gọi. Đây không phải chứng chỉ kubeadm sinh (khoá ngẫu nhiên, tự dựng), nhưng cùng cấu trúc: CA 10 năm, chứng chỉ 365 ngày, SAN gồm certSANs và các tên dịch vụ <code>kubernetes</code>. Ngày hết hạn ở đây là của MỘT lần chạy:</p>
<div class="out">certSANs đọc từ cluster.yaml: ["10.0.0.11","cp1","cp1.labflow.lab"]
subject=CN=kube-apiserver
notAfter=Dec 10 20:23:42 2027 GMT
X509v3 Subject Alternative Name: 
    IP Address:10.0.0.11, DNS:cp1, DNS:cp1.labflow.lab, DNS:kubernetes, DNS:kubernetes.default, DNS:kubernetes.default.svc, DNS:kubernetes.default.svc.cluster.local, IP Address:10.96.0.1

Gọi apiserver bằng… (openssl verify, giống việc kubectl kiểm chứng chỉ):
  ip   10.0.0.11        → HỢP LỆ
  host cp1.labflow.lab  → HỢP LỆ
  ip   192.168.64.5     → TỪ CHỐI: error 64 at 0 depth lookup: IP address mismatch
  host api.labflow.lab  → TỪ CHỐI: error 62 at 0 depth lookup: hostname mismatch</div>
<p>Hai cách gọi đầu hợp lệ; hai cách sau bị từ chối với "IP address mismatch" và "hostname mismatch". Trên cụm thật, lỗi tương ứng của kubectl là một câu x509 nói chứng chỉ hợp lệ cho danh sách nào còn tên bạn gọi không nằm trong đó. Cách sửa: thêm tên/IP vào <code>certSANs</code> rồi tạo lại chứng chỉ apiserver (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-1-pki">5.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>) — rẻ hơn nhiều nếu khai đủ từ <code>cluster.yaml</code> ngay đầu.</p>
<h3>10. Danh sách nghiệm thu: "Running" chưa đủ</h3>
<p>Nghiệm thu là bước chứng minh cụm DÙNG ĐƯỢC, theo tiêu chí viết trước, không theo cảm giác. Mười hai mục chia theo tầng — node, control plane, mạng, add-on, app:</p>
<table><thead><tr><th>Mã</th><th>Tầng</th><th>Điều kiện đạt</th></tr></thead><tbody>
<tr><td>A1</td><td>node</td><td>3 node, tất cả Ready</td></tr>
<tr><td>A2</td><td>node</td><td>đúng 1 node control-plane</td></tr>
<tr><td>B1</td><td>control-plane</td><td>etcd, apiserver, controller-manager, scheduler Running</td></tr>
<tr><td>B2</td><td>control-plane</td><td>chứng chỉ còn > 30 ngày</td></tr>
<tr><td>C1</td><td>network</td><td>calico-node Running trên cả 3 node</td></tr>
<tr><td>C2</td><td>network</td><td>2 pod CoreDNS Running</td></tr>
<tr><td>C3</td><td>network</td><td>tra tên kubernetes.default được</td></tr>
<tr><td>D0</td><td>add-on</td><td>không còn CSR kubelet nào Pending</td></tr>
<tr><td>D1</td><td>add-on</td><td>kubectl top thấy 3 node</td></tr>
<tr><td>D2</td><td>add-on</td><td>Gateway Programmed = True</td></tr>
<tr><td>E1</td><td>app</td><td>labflow-web READY 2/2</td></tr>
<tr><td>E2</td><td>app</td><td>HTTP 200 qua cổng vào</td></tr>
</tbody></table>
<p>Script <code>nghiem-thu.sh</code> chạy các mục tự động được (A2 xem bằng mắt ở cột ROLES của kubectl get nodes; B2 đọc bằng mắt vì định dạng bảng hạn chứng chỉ khác nhau giữa các bản; D0 chính là mục kiểm việc đã duyệt hết CSR kubelet ở mục 4 — D1 chỉ kiểm gián tiếp). Mục E2 (gọi qua cổng vào) thì làm tay bằng lệnh curl ở mục 8. Tôi đã thử cú pháp và cách trích dẫn của script bằng một kubectl giả ở máy soạn — còn kết quả thật chỉ có trên cụm của bạn:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
#VI # nghiem-thu.sh — chạy trên cp1. Mỗi dòng in OK hoặc FAIL; mã thoát khác 0 nếu có FAIL.
#EN # nghiem-thu.sh — run on cp1. Each line prints OK or FAIL; exit code is non-zero if anything FAILs.
set -u
FAIL=0
ok()  { echo "OK   $1"; }
bad() { echo "FAIL $1"; FAIL=1; }
chk() { if eval "$2"; then ok "$1"; else bad "$1"; fi; }

chk "A1 three nodes, all Ready" '[ "$(kubectl get nodes --no-headers | wc -l | tr -d " ")" = 3 ] &amp;&amp; [ "$(kubectl get nodes --no-headers | awk "&#92;$2==&#92;"Ready&#92;"" | wc -l | tr -d " ")" = 3 ]'
chk "B1 four control-plane pods Running" '[ "$(kubectl get pods -n kube-system --no-headers | grep -E "^(etcd|kube-apiserver|kube-controller-manager|kube-scheduler)-" | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 4 ]'
chk "C1 calico-node Running on 3 nodes" '[ "$(kubectl get pods -n calico-system -l k8s-app=calico-node --no-headers | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 3 ]'
chk "C2 two CoreDNS pods Running" '[ "$(kubectl get pods -n kube-system -l k8s-app=kube-dns --no-headers | awk "&#92;$3==&#92;"Running&#92;"" | wc -l | tr -d " ")" = 2 ]'
chk "C3 DNS answers for kubernetes.default" 'kubectl run dnstest --rm -i --restart=Never --image=busybox:1.28 -- nslookup kubernetes.default 2&gt;&amp;1 | grep -q 10.96.0.1'
chk "D0 no kubelet CSR left Pending" '[ "$(kubectl get csr --no-headers | grep -c Pending)" = 0 ]'
chk "D1 kubectl top sees 3 nodes" '[ "$(kubectl top nodes --no-headers | wc -l | tr -d " ")" = 3 ]'
chk "D2 Gateway Programmed=True" '[ "$(kubectl get gateway labflow-gw -o jsonpath="{.status.conditions[?(@.type==&#92;"Programmed&#92;")].status}")" = True ]'
chk "E1 labflow-web ready 2" '[ "$(kubectl get deployment labflow-web -o jsonpath="{.status.readyReplicas}")" = 2 ]'
#VI # B2 (hạn chứng chỉ) đọc bằng mắt: mọi dòng phải còn nhiều ngày
#EN # B2 (certificate expiry) is read by eye: every row must show plenty of days left
sudo kubeadm certs check-expiration
exit $FAIL</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> mỗi dòng bắt đầu bằng <code>OK</code> hoặc <code>FAIL</code>; cuối cùng <code>kubeadm certs check-expiration</code> in bảng chứng chỉ và CA với cột còn lại bao nhiêu; mã thoát 0 khi không có FAIL (kiểm bằng <code>echo $?</code>). <strong>Đạt khi:</strong> chín mục tự động đều OK (A1, B1, C1, C2, C3, D0, D1, D2, E1), chứng chỉ còn gần một năm, và curl ở mục 8 trả 200.</p></div>
<p>Vì sao cần tiêu chí riêng thay vì nhìn <code>kubectl get pods</code>? Bên dưới là <strong>mô phỏng</strong> chấm cùng danh sách (đọc <code>acceptance.yaml</code> thật của bài) trên hai trạng thái <em>giả định do bài tự soạn</em> — không phải output kubectl. Giữ đúng quy tắc "Ready ≠ Running ≠ phục vụ được", bỏ qua mọi thứ không phải trạng thái. Trạng thái tốt:</p>
<div class="out">MÔ PHỎNG (không phải kubectl) — trạng thái giả định: tot
ĐẠT  A1 [node] 3 node, tất cả STATUS = Ready
ĐẠT  A2 [node] đúng 1 node có role control-plane
ĐẠT  B1 [control-plane] etcd, kube-apiserver, kube-controller-manager, kube-scheduler: Running
ĐẠT  B2 [control-plane] mọi chứng chỉ còn &gt; 30 ngày
ĐẠT  C1 [network] calico-node Running trên cả 3 node
ĐẠT  C2 [network] CoreDNS: 2 pod Running
ĐẠT  C3 [network] trả về địa chỉ ClusterIP của Service kubernetes
ĐẠT  D0 [add-on] không còn CSR kubelet nào ở trạng thái Pending
ĐẠT  D1 [add-on] có số CPU/RAM cho cả 3 node
ĐẠT  D2 [add-on] điều kiện Programmed = True
ĐẠT  E1 [app] READY 2/2
ĐẠT  E2 [app] HTTP 200
=&gt; 12/12 đạt — NGHIỆM THU</div>
<p>Trạng thái thứ hai là cụm nơi <em>mọi pod của kube-system đều Running</em> nhưng một worker NotReady, DNS không tra được, chứng chỉ sắp hết hạn, cổng vào chưa Programmed, còn hai CSR kubelet chưa duyệt:</p>
<div class="out">MÔ PHỎNG (không phải kubectl) — trạng thái giả định: hong
HỎNG A1 [node] 3 node, tất cả STATUS = Ready
ĐẠT  A2 [node] đúng 1 node có role control-plane
ĐẠT  B1 [control-plane] etcd, kube-apiserver, kube-controller-manager, kube-scheduler: Running
HỎNG B2 [control-plane] mọi chứng chỉ còn &gt; 30 ngày
HỎNG C1 [network] calico-node Running trên cả 3 node
ĐẠT  C2 [network] CoreDNS: 2 pod Running
HỎNG C3 [network] trả về địa chỉ ClusterIP của Service kubernetes
HỎNG D0 [add-on] không còn CSR kubelet nào ở trạng thái Pending
HỎNG D1 [add-on] có số CPU/RAM cho cả 3 node
HỎNG D2 [add-on] điều kiện Programmed = True
HỎNG E1 [app] READY 2/2
HỎNG E2 [app] HTTP 200
=&gt; 3/12 đạt — CHƯA NGHIỆM THU</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Nghiệm thu bằng cách liếc kubectl get pods rồi báo "xong".</strong> Ở trạng thái hỏng ở trên, control plane Running và CoreDNS Running, nhưng cụm vẫn không dùng được cho khách. Mỗi tầng cần phép thử của riêng nó: node Ready, DNS thật sự trả lời, top thật sự có số, Gateway Programmed, và một request thật tới app. Viết tiêu chí TRƯỚC khi dựng, và lưu đầu ra nghiệm thu làm bằng chứng bàn giao.</p></div>
<h3>11. Ghi lại mọi lệnh thành runbook</h3>
<p>Runbook là sổ tay "làm lại được": người khác (hoặc chính bạn sau ba tháng) mở ra và dựng, sửa, hoàn tác được mà không cần hỏi. Mỗi bước dựng ở mục 4–8 có một tệp ghi sáu thứ: mục đích, máy chạy, lệnh, điều kỳ vọng, bằng chứng và cách hoàn tác. Mẫu cho bước init:</p>
<pre><code class="language-text"># runbook/02-init.md
Mục đích / Purpose : khởi tạo control plane trên cp1 / initialise the control plane on cp1
Máy / Host         : cp1 (10.0.0.11)        Người làm / By : &lt;tên&gt;   Ngày / Date : &lt;YYYY-MM-DD&gt;
Lệnh / Command     : sudo kubeadm init --config repo/cluster.yaml | tee ~/runbook/02-init.log
Kỳ vọng / Expect   : báo thành công + lệnh join / success + a join command
Bằng chứng / Proof : runbook/02-init.log, đầu ra kubectl get nodes
Hoàn tác / Undo    : sudo kubeadm reset  (rồi dọn CNI, iptables theo bài 2.2 / then clean CNI, iptables per lesson 2.2)
Ghi chú / Notes    : &lt;điều bất ngờ, lỗi đã gặp / surprises, errors met&gt;</code></pre>
<ul><li><strong>Bằng chứng</strong> là đầu ra thật, lưu bằng <code>tee</code> (như lệnh init ở mục 4), không phải lời kể. Trước khi <code>git add</code>, xoá giá trị <code>--token</code> trong <code>02-init.log</code>: lệnh join in ở đó còn hiệu lực 24 giờ.</li>
<li><strong>Hoàn tác</strong> viết TRƯỚC khi chạy lệnh: nếu không nghĩ ra cách quay lui, đó là tín hiệu lệnh này cần change request (yêu cầu thay đổi có người duyệt).</li>
<li>Sau mỗi mốc (init xong, CNI xong, nghiệm thu xong) chạy <code>git commit</code>: lịch sử Git thành nhật ký dựng cụm.</li></ul>
<p>Tệp runbook của bạn sẽ được dùng lại: bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> thêm quota, sao lưu và nâng cấp; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a> phá cụm để bạn thực hành sửa; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4</a> gói tất cả cho người trực thay.</p>
<h3>12. Khi dựng hỏng: triệu chứng → nguyên nhân → lệnh kiểm</h3>
<table><thead><tr><th>Triệu chứng</th><th>Nguyên nhân thường gặp</th><th>Lệnh kiểm đầu tiên</th></tr></thead><tbody>
<tr><td>kubeadm init dừng ở preflight hoặc giữa chừng</td><td>Swap còn bật, cổng 6443/10250 bị chiếm, containerd/cgroup chưa đúng, hoặc không kéo được ảnh</td><td><code>đọc dòng [ERROR]/[WARNING] và sửa đúng nguyên nhân; sudo kubeadm config images pull --config repo/cluster.yaml; xong sudo kubeadm reset rồi init lại (không dùng --ignore-preflight-errors khi chưa hiểu)</code></td></tr>
<tr><td>Node NotReady sau init/join</td><td>Chưa có CNI hoặc CNI lỗi</td><td><code>kubectl describe node; kubectl get pods -n calico-system; bài 2.3</code></td></tr>
<tr><td>CoreDNS Pending</td><td>Chưa node nào Ready để xếp pod</td><td><code>Sửa node trước (dòng trên)</code></td></tr>
<tr><td>kubectl báo x509 "valid for … not …"</td><td>Tên/IP gọi không nằm trong certSANs</td><td><code>openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -ext subjectAltName</code></td></tr>
<tr><td>kubectl logs/exec/run -it báo <code>remote error: tls: internal error</code></td><td>CSR chứng chỉ phục vụ của kubelet chưa duyệt (serverTLSBootstrap)</td><td><code>kubectl get csr (duyệt các dòng Pending, bài này mục 4)</code></td></tr>
<tr><td>kubectl top: Metrics API not available</td><td>metrics-server chưa Ready hoặc CSR kubelet chưa duyệt</td><td><code>kubectl get csr (duyệt hết Pending) rồi kubectl -n kube-system logs deployment/metrics-server</code></td></tr>
<tr><td>kubeadm join lỗi</td><td>Token hết hạn hoặc hash sai</td><td><code>kubeadm token create --print-join-command (bài 2.2)</code></td></tr>
<tr><td>Gateway không Programmed</td><td>Controller chưa chạy hoặc GatewayClass chưa Accepted</td><td><code>kubectl describe gateway labflow-gw; kubectl get gatewayclass</code></td></tr>
<tr><td>Pod ImagePullBackOff</td><td>Node không kéo được ảnh</td><td><code>kubectl describe pod (phần Events); thử kéo ảnh từ chính node</code></td></tr>
</tbody></table>
<p>Thứ tự kiểm luôn đi từ dưới lên: node → control plane → mạng → add-on → app (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a> và cả chương 10 dạy phương pháp này). Ghi mỗi lỗi bạn gặp vào cột "Ghi chú" của runbook — đó là phần giá trị nhất của sổ tay.</p>
<h3>13. Nếu… thì sao, và sự cố thật</h3>
<ul><li><strong>Nếu cp1 chết?</strong> Cụm này chỉ có MỘT control plane (không HA — bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-2-5-ha-control-plane">2.5</a> dạy cách khác): kube-apiserver không trả lời nên không ai tạo, sửa hay xếp lại pod được; thường các pod đang chạy trên worker vẫn chạy tiếp, nhưng cụm mất khả năng tự chữa. Vì thế sao lưu etcd (chương 4) là việc bắt buộc sau khi dựng.</li>
<li><strong>Nếu đến sau một năm không ai nhớ chứng chỉ?</strong> Mọi chứng chỉ "lá" do kubeadm sinh (apiserver, etcd, front-proxy, kubeconfig <code>admin.conf</code>…) đều hết hạn sau 1 năm — không chỉ chứng chỉ client; riêng CA thì 10 năm. <code>kubeadm upgrade</code> tự gia hạn các chứng chỉ lá, và bạn kiểm bất cứ lúc nào bằng <code>sudo kubeadm certs check-expiration</code>. Nếu không nâng cấp và không ai kiểm, kubectl sẽ báo lỗi x509 và cụm "đột nhiên" không nói chuyện được. Ngày dựng + 1 năm là một dòng phải có trong lịch (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>).</li>
<li><strong>Nếu một webhook admission chết?</strong> Theo tài liệu, webhook có <code>failurePolicy</code>; đặt Fail mà webhook không trả lời thì các yêu cầu bị nó chặn sẽ thất bại — có thể cả cụm không tạo được pod. Add-on nào đăng ký webhook cũng phải có trong sổ kiểm kê (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-11-3-admission">11.3</a>).</li></ul>
<p>Sự cố thật liên quan đến "đụng vào cụm rồi hỏng": ngày 14/03/2023 Reddit gặp sự cố "Pi-Day" khi nâng cụm từ 1.23 lên 1.24 — nhãn <code>node-role.kubernetes.io/master</code> không còn nên một cấu hình Calico chọn nhầm node; và ngày 08/03/2023 Datadog gặp sự cố khi một bản vá systemd ảnh hưởng tới route do Cilium quản lý. Cả hai được ghi trong danh mục k8s.af (link ở cuối bài). Bài học áp vào runbook của bạn: ghi lại phiên bản và những nhãn/cấu hình mà add-on đang dựa vào, và thử nâng cấp trên cụm lab trước (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>).</p>
<h3>14. Ở công ty làm thế nào</h3>
<p>Ở dự án khách hàng tự host Kubernetes (ngân hàng, viễn thông — nói định tính), dựng cụm không phải việc một buổi chiều của một người:</p>
<ul><li><strong>Tệp cấu hình kubeadm nằm trong Git</strong>, thay đổi qua merge request có người duyệt; máy dựng thường qua Terraform/Ansible (khoá infrastructure-as-code), không gõ tay.</li>
<li><strong>Change request</strong> trước khi động vào control plane; <strong>nâng cấp theo lịch</strong> vì mỗi bản minor chỉ được vá khoảng một năm.</li>
<li><strong>Sao lưu etcd ra ngoài cụm, tự động, và DIỄN TẬP khôi phục định kỳ</strong>; <strong>cảnh báo chứng chỉ sắp hết hạn</strong> trước hàng tuần.</li>
<li><strong>Quyền cluster-admin</strong> chỉ vài người, có lối vào khẩn cấp được ghi lại; <strong>runbook</strong> cho từng tình huống như node NotReady.</li>
<li>Với cụm managed (EKS/GKE/AKS) nhà cung cấp lo control plane, nhưng nâng cấp phiên bản, add-on, quota, lập lịch vẫn là việc của đội bạn.</li></ul>
<p><strong>Intern DevOps tuần đầu:</strong> thường bạn chưa có quyền đổi control plane. Việc thực tế là đọc runbook, chạy danh sách nghiệm thu chỉ-đọc, sửa tài liệu chỗ nào sai khi làm theo, và đặt câu hỏi bằng bằng chứng (đầu ra lệnh, mô tả điều đã thử). Một runbook bạn làm theo được từ đầu tới cuối là bài kiểm tra chất lượng tốt nhất.</p>
<h3>15. Với cuongthai.com thì sao, và khi nào mới đáng dựng cụm</h3>
<p>cuongthai.com chạy Cloudflare → nginx → Docker Compose trên MỘT VPS 6 GB, ảnh build ở máy nhà rồi đẩy lên registry, VPS kéo về và tráo, bí mật ở một tệp <code>.env</code> trên VPS. So với bài này: "bản vẽ" tương đương tệp Compose và script <code>deploy-nha.sh</code>; "nghiệm thu" tương đương <strong>smoke-test sau deploy</strong> (gọi các route GET cốt lõi, route nào trả 404 thì coi deploy hỏng — hậu quả của lần 02/07/2026); "runbook" là các ghi chú vận hành sau những sự cố 03/07, 18/08 và 23/09/2026. Bài học chung: cái gì cũng cần một phép thử ghi sẵn, đừng tin "trông xong".</p>
<p><strong>Khi nào không cần cụm?</strong> Một cụm tự dựng như bảng ở mục 2 đã cần control plane 4 GiB — gần bằng cả cái VPS 6 GB hiện tại. Khi một máy với Compose và script vẫn phục vụ đủ, giữ nó (bài <a href="/courses/deploy-vps/learn?lessonSlug=deploy-8-5-dung-tren-may-nho">deploy-vps 8.5</a> nói về dựng trên máy nhỏ đang phục vụ khách). Cụm đáng giá khi bạn có nhiều máy, nhiều đội cần cô lập, và cần tự lành, cập nhật dần, xếp pod tự động trên nhiều máy — và khi đó câu hỏi tiếp theo là tự quản trị hay dùng managed.</p>
<h3>16. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thật)</h3>
<p><strong>Đề (6 phút gợi ý):</strong> trong namespace <code>labflow-exam</code> (tạo mới) hãy tạo Deployment <code>web</code> với 2 bản sao ảnh <code>nginx:1.27</code>, một Service ClusterIP cổng 80 cho nó, và một PodDisruptionBudget bảo đảm ít nhất 1 pod còn sống. Chứng minh các pod chạy trên worker.</p>
<pre><code class="language-bash">kubectl create namespace labflow-exam
kubectl -n labflow-exam create deployment web --image=nginx:1.27 --replicas=2
kubectl -n labflow-exam expose deployment web --port=80
kubectl -n labflow-exam create poddisruptionbudget web --selector=app=web --min-available=1
kubectl -n labflow-exam get pods -o wide
kubectl -n labflow-exam get pdb</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> hai pod <code>web-…</code> READY 1/1, Running, cột NODE là w1/w2 và không có cp1; <code>get pdb</code> có MIN AVAILABLE 1 và ALLOWED DISRUPTIONS 1 khi cả hai pod Ready. <strong>Đạt khi:</strong> Service <code>web</code> có địa chỉ ClusterIP, PDB chọn đúng nhãn <code>app=web</code> (nhãn do <code>create deployment</code> tự gắn). Mẹo thi: dùng lệnh imperative như trên, thêm <code>--dry-run=client -o yaml</code> khi cần sửa YAML.</p></div>
<h3>17. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Sau kubeadm init vì sao node NotReady?"</strong><br>Mẫu: chưa cài CNI nên kubelet báo mạng pod chưa sẵn sàng; CoreDNS Pending vì chưa có node Ready để xếp. Đào sâu: "Nên làm gì?" — cài đúng MỘT CNI với dải địa chỉ khớp podSubnet. Lỗi hay gặp: chạy lại <code>kubeadm init</code> hoặc nói "kubeadm hỏng".</p>
<p><strong>Câu 2 (intern/fresher): "Làm sao biết cụm mới dựng dùng được?"</strong><br>Mẫu: danh sách nghiệm thu theo tầng — node Ready, thành phần control plane chạy, DNS trả lời, <code>kubectl top</code> có số, cổng vào Programmed, một request thật tới app. Đào sâu: "Pod Running mà người dùng vẫn lỗi vì sao?" — readiness, DNS, Service, mạng. Lỗi hay gặp: chỉ liếc <code>kubectl get pods</code>.</p>
<p><strong>Câu 3 (1–2 năm): "<code>kubectl top</code> báo Metrics API not available, kiểm gì?"</strong><br>Mẫu: pod metrics-server có Ready không và log của nó; CSR chứng chỉ phục vụ của kubelet đã duyệt chưa; control plane tới được cổng 10250. Đào sâu: "Sao không cứ dùng <code>--kubelet-insecure-tls</code>?" — tắt kiểm chứng chỉ, chỉ chấp nhận cho lab. Lỗi hay gặp: bật cờ đó rồi để nguyên ở môi trường thật.</p>
<p><strong>Câu 4 (3+ năm): "Thiết kế quy trình dựng cụm tái lập được cho khách hàng ngân hàng."</strong><br>Mẫu: cấu hình và phiên bản ghim trong Git qua merge request; máy dựng bằng IaC; nghiệm thu tự động có tiêu chí; runbook; sao lưu etcd ra ngoài và diễn tập khôi phục; cảnh báo hạn chứng chỉ; change request cho control plane. Đào sâu: "Làm sao phát hiện cụm lệch khỏi Git?" — so ConfigMap kubeadm-config và các manifest với kho, hoặc GitOps. Lỗi hay gặp: trả lời "viết tài liệu Word" mà không có kiểm tra tự động.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Tạo kho Git <code>labflow-cluster</code> với các tệp ở mục 3 (đổi IP, phiên bản theo máy bạn) và commit — <strong>Mốc dự án 13a: bản vẽ trong Git</strong>.</li>
<li>Dựng cụm theo mục 4–8; mỗi bước tạo một tệp runbook theo mẫu mục 11 (có đầu ra thật qua <code>tee</code>).</li>
<li>Chạy <code>nghiem-thu.sh</code> và lưu đầu ra vào <code>runbook/</code>.</li>
<li>Phá có chủ đích: <code>kubectl -n kube-system scale deployment coredns --replicas=0</code>, chạy lại script, ghi mục nào FAIL; rồi <code>--replicas=2</code> và chạy lại.</li>
<li>Commit runbook; viết ba dòng "điều bất ngờ nhất khi dựng".</li></ol>
<p><strong>Đạt khi:</strong> script thoát mã 0 trước khi phá; khi coredns về 0, mục C2 và C3 báo FAIL; sau khi khôi phục mọi mục OK trở lại; kho Git có bản vẽ và runbook.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Runbook (sổ tay vận hành)</span><span class="v">tài liệu từng bước để người khác làm lại, sửa, hoàn tác được.</span></div>
  <div class="kv"><span class="k">Acceptance check (nghiệm thu)</span><span class="v">phép thử có tiêu chí viết trước, chứng minh hệ thống dùng được.</span></div>
  <div class="kv"><span class="k">SAN — Subject Alternative Name (tên phụ trong chứng chỉ)</span><span class="v">danh sách tên/IP mà chứng chỉ chấp nhận; thiếu thì x509 từ chối.</span></div>
  <div class="kv"><span class="k">CSR — CertificateSigningRequest (yêu cầu ký chứng chỉ)</span><span class="v">đối tượng trong cụm xin CA ký; có loại phải duyệt bằng tay.</span></div>
  <div class="kv"><span class="k">serverTLSBootstrap</span><span class="v">cờ KubeletConfiguration: kubelet xin chứng chỉ phục vụ qua API thay vì tự ký.</span></div>
  <div class="kv"><span class="k">metrics-server</span><span class="v">thành phần thu CPU/RAM từ kubelet, cấp số cho kubectl top và HPA.</span></div>
  <div class="kv"><span class="k">Gateway API</span><span class="v">API cổng vào thế hệ mới: GatewayClass, Gateway, HTTPRoute.</span></div>
  <div class="kv"><span class="k">PDB — PodDisruptionBudget (hạn mức pod tối thiểu)</span><span class="v">giới hạn số pod được phép mất khi bị đuổi có kế hoạch như drain.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Dựng cụm là chuỗi: bản vẽ trong Git → init → join → CNI → add-on → app → nghiệm thu → runbook.</li>
<li>Kiểm chéo bản vẽ (CIDR, phiên bản, SAN, bí mật) TRƯỚC khi gõ lệnh kubeadm.</li>
<li>Node chỉ Ready sau khi có CNI; CoreDNS chỉ chạy sau khi có node Ready.</li>
<li>metrics-server cần chứng chỉ kubelet do CA cụm ký: bật serverTLSBootstrap và duyệt CSR sau khi đọc tên/IP.</li>
<li>"Running" chưa phải "dùng được": nghiệm thu theo tầng với tiêu chí viết trước.</li>
<li>Runbook ghi mục đích, lệnh, kỳ vọng, bằng chứng, hoàn tác — và là tài liệu dùng lại ở 13.2–13.4.</li></ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/setup/production-environment/tools/kubeadm/create-cluster-kubeadm/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Creating a cluster with kubeadm</span><span class="lc-sub">Trang chính thức: init, kubeconfig, cài pod network, join, kiểm CoreDNS.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn chứng chỉ, kubelet serving certificate, serverTLSBootstrap và duyệt CSR.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">🛠</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters</span><span class="lc-sub">Cách gỡ lỗi cụm từ dưới lên khi dựng không như ý.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật, gồm các vụ nâng cấp và mạng nhắc ở mục 13.</span></span>
</a>
<p>Đọc thêm trong web: <a href="/courses/kubernetes">khoá kubernetes</a> (ứng dụng chạy trên cụm), <a href="/courses/deploy-vps">deploy-vps</a> (cách cuongthai.com chạy hôm nay), <a href="/courses/networking-for-developers">networking-for-developers</a> (CIDR, DNS, TLS), <a href="/courses/infrastructure-as-code">infrastructure-as-code</a> (dựng máy bằng mã), <a href="/roadmap/devops">lộ trình DevOps</a>.</p>
</div>
`,
    },
    {
      title: "13.2 — Operate: quotas per team, a scheduled etcd backup, certificate expiry alerts and one minor-version upgrade|||13.2 — Vận hành: quota theo đội, sao lưu etcd theo lịch, cảnh báo chứng chỉ sắp hết hạn và một lần nâng phiên bản phụ",
      slug: "cka-13-2-van-hanh",
      type: "LESSON",
      isFreePreview: true,
      description: "Vận hành cụm LabFlow như một nhịp: quota hai đội chừa chỗ cho pod thay thế, sao lưu etcd ra ngoài cụm có diễn tập, cảnh báo hạn chứng chỉ thành số liệu, bộ kiểm trước nâng cấp và đo gián đoạn khi nâng một bản minor — có kubectl client, openssl và server Node chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.2 — Operate: team quotas, etcd backup, certificate alerts and a minor upgrade|||13.2 — Vận hành: quota theo đội, sao lưu etcd, cảnh báo chứng chỉ và nâng cấp bản minor
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.2 · Final project — Operate</span>
<h2>Operate the LabFlow cluster as a steady rhythm: quotas for two teams, etcd backups shipped off the cluster, certificate-expiry alerts and one minor upgrade — then measure how long the app was interrupted</h2>
<p class="lead">Building the cluster (lesson 13.1) is only opening day. From the next morning the cluster lives on four repeating jobs: sharing space between teams, keeping a copy of the ledger, watching the expiry of the access badges, and replacing the foundations when the old version stops getting patches. This lesson gathers those four jobs into ONE operating rhythm on the LabFlow cluster, then measures with numbers: while the upgrade runs, do customers calling the app get errors, and for how many milliseconds? When you finish you own an operations ledger that someone else can read and cover your shift.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-13-2-van-hanh/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-13-2-van-hanh/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3 (the standard namespace bootstrap kit: Namespace + ResourceQuota + LimitRange + NetworkPolicy + RoleBinding)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 (the script that takes an etcd snapshot, checks it, encrypts it, rotates it, run by a timer)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 (kubeadm certificates live one year, kubeadm certs check-expiration, renewal and restarting the static pods)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> (upgrade order, drain, PDB). This lesson does NOT re-teach them. It puts them into one rhythm and adds four things no other lesson has: (1) the quota must still have room for the "replacement" pods during a rolling update and a drain, (2) a check loop for off-cluster backups that includes a restore drill on a store machine, (3) certificate-expiry scanning turned into numbers for the monitoring system, (4) a pre-upgrade checker and a MEASUREMENT of downtime by a program that really runs.</p></div>
<h3>1. The picture: one rhythm, five steps, one ledger</h3>
<p>Picture the building from lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>: it has a management office (the control plane) and two floors (workers). Now the management has to do four jobs regularly, in the RIGHT order, because each job leans on the one before:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Share the space</span><span class="lz-d">One namespace per team with a utilities cap (quota), defaults (LimitRange) and a locked door (NetworkPolicy). The quota keeps room for replacement pods.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Keep a copy of the ledger</span><span class="lz-d">An etcd snapshot on a schedule, sent to ANOTHER machine, checksum verified, and now and then a restore drill on the store machine.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Watch the badges</span><span class="lz-d">Scan certificate expiry on disk, export it as numbers, and let monitoring warn 30 days ahead instead of kubectl failing with an x509 error at midnight.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Check before the hour</span><span class="lz-d">A home-made checker: version skew, backup fresh enough, does a PDB block the drain, does the quota have room. Any BLOCK item means no upgrade.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Upgrade and MEASURE</span><span class="lz-d">Upgrade one minor version while a prober calls the app steadily; write the failed-request count and the longest failure window into the ledger.</span></div>
</div>
<p>The core of the whole lesson: <strong>no job stands alone</strong>. A quota that is too snug makes the rolling update stall. An old backup makes step 4 block the upgrade. Certificates close to expiry make the upgrade a renewal chance, but you must KNOW beforehand and not live off a side effect. And if you do not measure after the upgrade, all you have is a feeling that "it was probably fine".</p>
<p>For a learner aiming at an Intern DevOps job: in your first week on a project with a customer-hosted cluster you will rarely be allowed to run the upgrade yourself. The real tasks you get are usually: run the pre-upgrade checker and read the result, watch the numbers while the main team upgrades, fill in the operations ledger. This lesson practises exactly those.</p>
<h3>2. Preparation: the cluster at the OLD version, and the operations tree</h3>
<p>To get a real minor upgrade the cluster must start one minor version below the newest. Per lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (Releases page read on 10/12/2026): the cluster goes from <code>1.36.8</code> to <code>1.37.4</code>. The 13.1 blueprint already says <code>v1.37.4</code>, so you have two ways:</p>
<ul><li><strong>Rebuild at 1.36.8</strong> (recommended): when doing 13.1, set <code>KUBERNETES_VERSION=v1.36.8</code> in <code>versions.env</code>, <code>kubernetesVersion: v1.36.8</code> in <code>cluster.yaml</code> and <code>KUBEADM_PACKAGE=1.36.8-*</code>; use the <code>v1.36</code> apt repository.</li>
<li><strong>Keep the 1.37.4 cluster</strong>: you can still finish parts A–C and the pre-upgrade checker. Part D needs the next minor version — look at <a href="https://kubernetes.io/releases/" target="_blank" rel="noopener">kubernetes.io/releases</a> when you study; if it is not out yet, run only the measuring part in section 7 (measure on a patch upgrade or on one drain).</li></ul>
<p>Versions change fast: <code>1.36.8</code> and <code>1.37.4</code> are the numbers of the writing day. Check the Releases page and replace the numbers in the files; do not type along without looking.</p>
<p>The directory tree of this lesson's repo, placed next to the 13.1 blueprint (the same Git repo — operations must be traceable too):</p>
<pre><code class="language-text">labflow-cluster/
  repo/                      # the 13.1 blueprint: cluster.yaml, nodes.yaml, versions.env …
  ops/teams/base/            # quota.yaml limitrange.yaml netpol-default-deny.yaml rolebinding.yaml
  ops/teams/team-a/          # kustomization.yaml namespace.yaml  (web team)
  ops/teams/team-b/          # kustomization.yaml namespace.yaml  (IoT data team)
  apps/                      # labflow-web.yaml netpol-allow-web.yaml iot-ingest.yaml
  app/labflow-mini.mjs       # sample app with /healthz /readyz and graceful shutdown
  probe-lib.mjs probe.mjs    # downtime prober
  quet-han.mjs               # certificate expiry scanner → numbers
  runbook/van-hanh.md        # the operations ledger: paste the result here each time</code></pre>
<h3>3. Part A — The standard namespace for two teams, and a quota that leaves room for replacement pods</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>: a "standard" namespace is Namespace + ResourceQuota (the utilities cap) + LimitRange (the default written in when a household forgot to declare) + a default-deny NetworkPolicy + RoleBinding; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> taught that a quota is a CEILING, not a reservation. Here we reuse that kit for the two LabFlow teams and ask one question 8.3 did not: <strong>during an upgrade, does the quota still have room?</strong></p></div>
<p>Two teams: <strong>team-a</strong> runs <code>labflow-web</code> (two replicas, each pod asks 50m CPU), <strong>team-b</strong> runs <code>iot-ingest</code> (two replicas, each pod asks 200m CPU). The kit is built with Kustomize: one shared <code>base/</code> (four files) and one thin directory per team. Team-b uses the base quota as is (500m CPU, 6 pods); team-a patches it wider (1 CPU, 10 pods).</p>
<p><strong>Why does the quota count <code>requests.cpu</code>?</strong> When a quota has a <code>requests.cpu</code> line, EVERY new pod must declare a CPU request; a pod that does not is rejected at creation. So that a deployer who forgot still gets through the gate, the <strong>LimitRange</strong> (learned in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>) fills in a default request (here 50m CPU) on the container. That way the quota always has a number to add up: the "Used" figure you will see below is the sum of the requests of the pods being counted.</p>
<p>The base quota file and team-a's patch — read them with your eyes before running anything:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-quota
spec:
  hard:
    pods: "6"
    requests.cpu: 500m
    requests.memory: 512Mi
    limits.memory: 1Gi</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: team-a
resources:
  - namespace.yaml
  - ../base
patches:
  - target: {kind: ResourceQuota, name: team-quota}
    patch: |-
      - op: replace
        path: /spec/hard/pods
        value: "10"
      - op: replace
        path: /spec/hard/requests.cpu
        value: "1"
      - op: replace
        path: /spec/hard/requests.memory
        value: 1Gi
      - op: replace
        path: /spec/hard/limits.memory
        value: 2Gi
  - target: {kind: RoleBinding, name: team-edit}
    patch: |-
      - op: replace
        path: /subjects/0/name
        value: team-a-devs</code></pre>
<p>REAL run (kubectl 1.34.1 client only, no cluster needed): build the two-team kit, read it back with js-yaml, and generate two manifests with imperative commands — used in the exam-style task at the end:</p>
<div class="out">== kubectl kustomize ops/teams/team-a
  Namespace      team-a                 ns=(cấp cụm)
  ResourceQuota  team-quota             ns=team-a
  RoleBinding    team-edit              ns=team-a
  LimitRange     team-defaults          ns=team-a
  NetworkPolicy  default-deny-ingress   ns=team-a
== kubectl kustomize ops/teams/team-b
  Namespace      team-b                 ns=(cấp cụm)
  ResourceQuota  team-quota             ns=team-b
  RoleBinding    team-edit              ns=team-b
  LimitRange     team-defaults          ns=team-b
  NetworkPolicy  default-deny-ingress   ns=team-b

== hạn mức hai đội (đọc lại từ tệp vừa dựng)
  team-a: {"limits.memory":"2Gi","pods":"10","requests.cpu":"1","requests.memory":"1Gi"}
  team-b: {"limits.memory":"1Gi","pods":"6","requests.cpu":"500m","requests.memory":"512Mi"}
</div>
<p>Reading the output: each team gets all five objects; a Namespace is cluster-scoped so it has no <code>ns=</code>; every other object is stamped by Kustomize with the team's namespace. The two teams get different caps from the same base — that is the strength of the patch layer.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">The LabFlow cluster</span><span class="lz-v">Shared resources of two workers; a quota does NOT reserve, it is only a ceiling.</span></div>
  <div class="lz-layer"><span class="lz-k">Namespace team-a / team-b</span><span class="lz-v">The boundary of names, permissions and caps of each team.</span></div>
  <div class="lz-layer"><span class="lz-k">ResourceQuota</span><span class="lz-v">Total ceiling: pods, requests.cpu, requests.memory, limits.memory of the whole namespace.</span></div>
  <div class="lz-layer"><span class="lz-k">LimitRange</span><span class="lz-v">Fills in request/limit for containers that forgot, so the quota can count them (8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">NetworkPolicy default-deny</span><span class="lz-v">The locked door: nobody enters until a door is opened; open exactly the doors you need (8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">RoleBinding</span><span class="lz-v">The team's group may edit inside its own namespace, no more.</span></div>
</div>
<h4>The new question: does the quota have room for a replacement pod?</h4>
<p>When you change the image or run <code>rollout restart</code>, a Deployment defaults to <code>maxSurge: 25%</code> and <code>maxUnavailable: 25%</code>. With 2 replicas: surge rounds UP to 1, unavailable rounds DOWN to 0. So the Deployment must create the new pod BEFORE removing an old one, and briefly there are 3 pods. Every new pod must pass the quota gate. Team-b uses 400m of a 500m ceiling; a third pod needs 200m more ⇒ 600m &gt; 500m ⇒ rejected. The rolling update stalls, while <code>kubectl apply</code> still looks "green" because apply only writes the Deployment.</p>
<p>A Node simulation reads the VERY files <code>rendered/team-b.yaml</code> (built by the step above) and <code>apps/iot-ingest.yaml</code>, runs the quota + LimitRange + rolling-update rules, then tries two fixes:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/ và /limit-range/ và /workloads/controllers/deployment/
Bỏ qua: bộ lập lịch/node (pod luôn "chạy được"), thời gian khởi động, pod đang Terminating, ReplicaSet thật (thay bằng vòng lặp tạo từng pod).

== A. labflow-web của team-a (hạn mức rộng)
   team-a: labflow-web replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=128Mi pods=1 requests.cpu=50m requests.memory=64Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=256Mi/2048Mi pods=2/10 requests.cpu=100m/1000m requests.memory=128Mi/1024Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 3 pod cùng tồn tại, requests.cpu cao nhất 150m

== B. iot-ingest của team-b với quota mặc định (500m CPU)
   team-b: iot-ingest replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/500m requests.memory=256Mi/512Mi
   cập nhật dần KẸT ở 0 pod mới / 2 pod cũ. Sự kiện FailedCreate: exceeded quota: team-quota, requested: requests.cpu=200m, used: requests.cpu=400m, limited: requests.cpu=500m

== C. iot-ingest, cách chữa 1: maxSurge=0, maxUnavailable=1 (không cần quota dư)
   team-b: iot-ingest replicas=2 maxSurge=0 maxUnavailable=1; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/500m requests.memory=256Mi/512Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 2 pod cùng tồn tại, requests.cpu cao nhất 400m

== D. iot-ingest, cách chữa 2: nâng requests.cpu lên 700m
   team-b-quota-nang: iot-ingest replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/700m requests.memory=256Mi/1024Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 3 pod cùng tồn tại, requests.cpu cao nhất 600m
</div>
<p>This is a SIMULATION: it keeps the rules of the quota, limit-range and Deployment pages, but ignores the scheduler, start-up time, Terminating pods and the real ReplicaSet (replaced by a loop creating pods one by one). It is not <code>kubectl</code> output.</p>
<p>Two fixes, each with a price: <strong>(C)</strong> set <code>maxSurge: 0</code>, <code>maxUnavailable: 1</code> — no spare quota needed but at some moment only one replica serves; <strong>(D)</strong> raise the quota to 700m — more "utilities" spent but the update does not reduce capacity. Choose by asking: can this team live with one replica fewer, or with paying a bigger cap?</p>
<p>A <strong>drain</strong> is similar: pods are asked to leave and the ReplicaSet creates replacements on another worker. Per the quota page, a Terminating pod is STILL counted against the quota; only a pod that has reached a terminal phase (Succeeded or Failed) releases its quota. So there is a moment when the old pod is shutting down and the replacement is already created, and both are counted. Do not take it on faith: during a drain on your machine, open a second window with <code>kubectl -n team-b describe resourcequota team-quota</code> and watch the Used column.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — A "snug" quota makes the upgrade stall with no alarm.</strong> If the ceiling equals the current usage, every rolling update and every drain that needs a replacement pod hits the ceiling. Rule of thumb: ceiling ≥ normal usage + the cost of maxSurge pods (or the pods evicted at the same time). How to see it early: <code>kubectl describe resourcequota</code> Used/Hard columns, and <code>FailedCreate</code> events in <code>kubectl get events</code>.</p></div>
<p><strong>A locked door needs a key:</strong> the kit creates the NetworkPolicy <code>default-deny-ingress</code> (<code>podSelector: {}</code>) in team-a, so every pod there, <code>labflow-web</code> included, accepts no inbound connection until some policy opens a door. That is why <code>apps/</code> also holds <code>netpol-allow-web.yaml</code>, which allows only ingress TCP 8080 to pods labelled <code>app=labflow-web</code> (and opens nothing else). Without this file, customers and the part-D prober coming in through NodePort 30080 would be blocked (depending on whether your CNI enforces NetworkPolicy, and which node the traffic goes through).</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-web-8080
  namespace: team-a
spec:
  podSelector:
    matchLabels: {app: labflow-web}
  policyTypes:
    - Ingress
  ingress:
    - ports:
        - protocol: TCP
          port: 8080</code></pre>
<p><strong>Not verified on a real cluster:</strong> this lesson only checks the file with js-yaml (the <code>netpol-allow-web.yaml</code> line in the output above). The NodePort + NetworkPolicy path depends on your CNI; if the part-D probe is still blocked, read <code>kubectl -n team-a describe networkpolicy</code> and your CNI's documentation on how NodePort traffic and its source address are treated.</p>
<h4>Step-by-step run (A) — on your cluster</h4>
<pre><code class="language-bash"># Chạy trên máy có kubectl trỏ tới cụm LabFlow (thư mục chứa ops/ và apps/)
# 1. create the bootstrap kit for the two teams (Namespace, quota, LimitRange, NetworkPolicy, RoleBinding)
kubectl apply -k ops/teams/team-a
kubectl apply -k ops/teams/team-b
# 2. the ConfigMap holding the app code (the file app/labflow-mini.mjs), then run the two apps
kubectl -n team-a create configmap labflow-src --from-file=server.mjs=app/labflow-mini.mjs
kubectl apply -f apps/labflow-web.yaml
# 2b. a NetworkPolicy that opens exactly port 8080 to labflow-web (the kit denies all ingress by default; without this step customers and the prober are both blocked)
kubectl apply -f apps/netpol-allow-web.yaml
kubectl apply -f apps/iot-ingest.yaml
# 3. see how much of each quota is used
kubectl -n team-a describe resourcequota team-quota
kubectl -n team-b describe resourcequota team-quota
# 4. trigger a rolling update in team-b and read the events
kubectl -n team-b rollout restart deployment/iot-ingest
kubectl -n team-b rollout status deployment/iot-ingest --timeout=60s
kubectl -n team-b get events --sort-by=.lastTimestamp | tail -n 8</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the <code>apply -k</code>/<code>apply -f</code> commands print "created" lines (or "configured" on a re-run); team-a's <code>labflow-web</code> Deployment reaches two Running pods with READY 1/1 once the readiness probe passes; <code>describe resourcequota</code> in team-b shows Used requests.cpu equal to exactly two times 200m. When <code>rollout restart</code> in team-b meets the 500m quota, <code>rollout status</code> times out and <code>get events</code> shows a <code>FailedCreate</code> event with the words "exceeded quota". <strong>Done when:</strong> you caused the "exceeded quota" error in team-b yourself, then fixed it with ONE of the two ways (C or D) and <code>rollout status</code> reports success.</p></div>
<h3>4. Part B — Snapshot off the cluster: taking it is easy, "stored in the right place and usable" is the work</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: the <code>etcd-backup.sh</code> script takes the snapshot with <code>etcdctl snapshot save</code> (three certificate flags), checks it with <code>etcdutl snapshot status</code>, compresses, encrypts, writes a checksum, rotates, and is run by <code>etcd-snapshot.timer</code>; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> taught restore with <code>etcdutl snapshot restore</code> into a NEW directory. We do not rewrite the script here. We plug it into the operating rhythm: the copy leaves for ANOTHER MACHINE, is verified there, and someone rehearses a restore.</p></div>
<p>The original ledger (etcd) sits in the building's safe: if the safe and its copy are in the same room, a fire takes both. So there are five operating conventions:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">The timer lives OUTSIDE Kubernetes</div><div class="lz-nsub">Use the operating system's systemd timer on the control-plane node (as in 4.2): it is neither a pod nor a CronJob, so it does not need the cluster's scheduler, controllers or apiserver to be alive (it still needs etcd on that node, since etcd is what gets copied). Do not use a CronJob as the main path: when the cluster breaks exactly when you need the copy, nobody is left to run the CronJob. A CronJob may only be a secondary option.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">The copy leaves for ANOTHER MACHINE</div><div class="lz-nsub">Send the encrypted file + checksum to a store machine (another disk, ideally another place altogether). A folk rule often quoted is "3-2-1": 3 copies, 2 kinds of storage, 1 copy offsite — treat it as a way of thinking, not a law.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Verify AT THE FAR END</div><div class="lz-nsub">The checksum must be checked on the store machine: transmission or disk errors show up only when you check the copy that ARRIVED, not the one at the sender.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Drill on the store machine</div><div class="lz-nsub">Decrypt, gunzip, <code>etcdutl snapshot status</code>, then <code>snapshot restore</code> into a scratch directory. The live cluster is untouched. A backup never restored is only hope.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Three numbers to watch</div><div class="lz-nsub">The age of the NEWEST copy on the store machine; the date of the last restore drill; the size trend (a sudden drop is suspicious). Thresholds are set by the team from the RPO — the amount of data you can afford to lose.</div></div></div>
</div>
<p>A REAL run shows why you verify at the far end. The program creates a fake 262144-byte random file (the authoring machine has no etcd, so it is NOT a real snapshot), writes a sha256 checksum, copies it "off the cluster", then flips exactly one bit:</p>
<div class="out">1. tệp giả etcd-20261211T020000Z.db: 262144 byte, sha256 6086c063e706a21c…
2. kiểm bản chép ngoài cụm: etcd-20261211T020000Z.db: OK
3. đổi ĐÚNG MỘT bit của bản chép ngoài cụm (mô phỏng lỗi đường truyền/đĩa)
4. kiểm lại: etcd-20261211T020000Z.db: FAILED | shasum: WARNING: 1 computed checksum did NOT match (mã thoát 1)</div>
<p><strong>Assumption of the check on the store machine:</strong> <code>sha256sum -c &lt;name&gt;.sha256</code> works only when the <code>.sha256</code> file holds the file NAME, not a path. The 4.2 script writes it while already <code>cd</code>-ed into the file's directory, so it does. If your file says <code>/var/backups/etcd/…</code> the store machine reports "No such file"; regenerate it with <code>(cd /var/backups/etcd &amp;&amp; sha256sum &lt;name&gt; &gt; &lt;name&gt;.sha256)</code>. Do not use <code>--ignore-missing</code> to "make it pass": it skips files it cannot find, which can mean nothing was checked at all.</p>
<p>One changed bit and the checksum differs at once — and if you only check at the sender you never learn the arrived copy is damaged. Remember: a checksum proves "same as the original", not that the original "can be restored": that is the job of the drill.</p>
<p><strong>How does an attacker see the backup?</strong> An etcd snapshot is a copy of the WHOLE ledger, and by default Secrets sit unencrypted in etcd (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>). Whoever gets the snapshot file can read every Secret in the cluster. That is why 4.2 encrypts the copy and keeps the decryption password elsewhere; operations adds: the store machine allows one writer account, and that same account cannot delete old copies.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — The copy sits on the same disk as /var/lib/etcd — "we have backups" until the disk dies and takes both.</strong> The nearest store must be another disk/machine. A test: power off cp1 and ask "can the newest copy still be fetched, and how old is it?". If the answer needs cp1 back on, you do not have an off-cluster backup.</p></div>
<h4>Step-by-step run (B) — on your VMs</h4>
<pre><code class="language-bash"># On cp1 (as root). etcd-backup.sh is the script from lesson 4.2; files land in /var/backups/etcd.
sudo systemctl start etcd-snapshot.service
sudo systemctl list-timers etcd-snapshot.timer
ls -l /var/backups/etcd | tail -n 4
# Ship the newest file OUTSIDE the cluster (your "store" machine, e.g. 10.0.0.20) and verify the checksum there.
# ASSUMPTION: the .sha256 file made by the 4.2 script holds only the file NAME (the script cd's into the directory before sha256sum), not a /var/backups/… path.
# Check first: cat "$f.sha256" — if you see an absolute path, regenerate: (cd /var/backups/etcd &amp;&amp; sha256sum "$(basename "$f")" &gt; "$f.sha256")
f=$(ls -1 /var/backups/etcd/etcd-*.db.gz.enc | sort | tail -n 1)
scp "$f" "$f.sha256" backup@10.0.0.20:/srv/etcd-backups/
ssh backup@10.0.0.20 "cd /srv/etcd-backups &amp;&amp; sha256sum -c $(basename "$f").sha256"
# Restore drill on the STORE machine (scratch directory, the live cluster is untouched): decrypt, gunzip, status, restore into a new directory
cd /srv/etcd-backups
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "$(basename "$f")" | gunzip &gt; /tmp/drill.db
etcdutl snapshot status /tmp/drill.db --write-out=table
etcdutl snapshot restore /tmp/drill.db --data-dir /tmp/etcd-drill
ls /tmp/etcd-drill/member</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>systemctl list-timers</code> lists <code>etcd-snapshot.timer</code> with a NEXT column (next run) and a LAST column (last run); <code>ls</code> shows a fresh <code>.db.gz.enc</code> file plus its <code>.sha256</code>; on the store machine <code>sha256sum -c</code> prints <code>OK</code>; <code>etcdutl snapshot status</code> prints a table with HASH, REVISION, TOTAL KEYS, TOTAL SIZE; <code>ls /tmp/etcd-drill/member</code> shows <code>snap</code> and <code>wal</code> directories. <strong>Done when:</strong> a freshly taken snapshot sits on the store machine, the checksum is OK, and the restore into the scratch directory runs through without error. Delete <code>/tmp/etcd-drill</code> and <code>/tmp/drill.db</code> when done.</p></div>
<h3>5. Part C — Certificate-expiry alerts: turn "the date" into numbers the monitoring system can read</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>: kubeadm-issued certificates expire after one year (CAs default to ten); <code>kubeadm certs check-expiration</code> is the expiry ledger; <code>kubeadm certs renew all</code> then restart the static pods; <code>kubeadm upgrade</code> renews automatically; the kubelet rotates its client certificate itself. 5.2 has the script <code>08-kiem-han.sh</code> that prints "OK/WARNING". Here we go one step further: <strong>export the expiry as numbers</strong> so the monitoring system you already have (for example Prometheus, course <a href="/courses/observability-monitoring">observability-monitoring</a>) alerts by itself, instead of waiting for someone to remember to run a script.</p></div>
<p>The program <code>quet-han.mjs</code> scans <code>pki/**/*.crt</code> and the certificates EMBEDDED in <code>*.conf</code> (the <code>client-certificate-data</code> field — base64 of a certificate; kubeadm's <code>admin.conf</code>, <code>scheduler.conf</code>, <code>controller-manager.conf</code> all have one), reads the expiry date with <code>openssl x509 -noout -enddate</code>, then prints a table and writes a <code>.prom</code> file for node_exporter's <em>textfile collector</em> (a directory of <code>.prom</code> files that node_exporter reads and re-exposes as metrics). The metric name <code>cka_cert_expiry_seconds</code> is this lesson's own choice.</p>
<p>To show every level, the demo builds a <code>pki</code> directory LIKE kubeadm's (exact file names per the best-practices/certificates page) with real openssl 4.1.0, but signs the certificates with validity periods this lesson picked: two embedded certificates (one with few days left, one already expired), and one in etcd with 24 days left. This is NOT kubeadm. Output of ONE run on 11/12/2026 — the dates in the table will differ on your machine:</p>
<div class="out">MỨC                  CÒN (ngày)  HẾT HẠN                      CHỨNG CHỈ
ĐÃ HẾT HẠN                 -344  Jan  1 00:00:00 2026 GMT     controller-manager.conf (nhúng)
KHẨN (&lt;7 ngày)                6  Dec 16 20:44:41 2026 GMT     scheduler.conf (nhúng)
CẢNH BÁO (&lt;30 ngày)          24  Jan  3 20:44:41 2027 GMT     etcd/peer.crt
OK                           52  Jan 31 20:44:41 2027 GMT     front-proxy-client.crt
OK                          339  Nov 15 20:44:40 2027 GMT     apiserver.crt
OK                          340  Nov 15 20:44:41 2027 GMT     apiserver-kubelet-client.crt
OK                          340  Nov 15 20:44:41 2027 GMT     etcd/server.crt
OK                          340  Nov 15 20:44:41 2027 GMT     admin.conf (nhúng)
OK                         3649  Dec  7 20:44:40 2036 GMT     ca.crt
OK                         3649  Dec  7 20:44:40 2036 GMT     etcd/ca.crt

tổng cần xử lý: 3/10

== tệp cka_cert.prom (5 dòng đầu, định dạng văn bản Prometheus)
# HELP cka_cert_expiry_seconds Giây còn lại tới khi chứng chỉ hết hạn (âm = đã hết hạn)
# TYPE cka_cert_expiry_seconds gauge
cka_cert_expiry_seconds{name="controller-manager.conf"} -29709881
cka_cert_expiry_seconds{name="scheduler.conf"} 518400
cka_cert_expiry_seconds{name="etcd/peer.crt"} 2073600

== kiểm chéo: openssl x509 -checkend 2592000 (30 ngày) trên apiserver.crt và etcd/peer.crt
  apiserver.crt: mã thoát 0 (còn ≥ 30 ngày)
  etcd/peer.crt: mã thoát 1 (sẽ hết hạn trong 30 ngày)</div>
<p>Reading the table: an expired certificate gets a NEGATIVE number of seconds; the table is sorted by time left so what needs action sits on top. The last lines are a cross-check with <code>openssl x509 -checkend 2592000</code> itself (exit code 1 means it will expire within 30 days) — two independent tools giving the same verdict.</p>
<p>A Prometheus-style alert rule reads the exported numbers. The small simulation below reads the VERY file <code>canh-bao-han.yaml</code> with js-yaml and "scores" each rule against the <code>.prom</code> file just written (it is not a real Prometheus):</p>
<pre><code class="language-yaml"># Luật cảnh báo kiểu Prometheus cho số liệu cka_cert_expiry_seconds (do quet-han.mjs xuất qua node_exporter textfile collector).
groups:
  - name: cka-chung-chi-tren-dia
    rules:
      - alert: ChungChiClusterConDuoi30Ngay
        expr: cka_cert_expiry_seconds &lt; 30 * 86400
        for: 1h
        labels: {severity: warning}
        annotations:
          summary: "Chứng chỉ {{ $labels.name }} còn dưới 30 ngày"
      - alert: ChungChiClusterConDuoi7Ngay
        expr: cka_cert_expiry_seconds &lt; 7 * 86400
        labels: {severity: critical}
        annotations:
          summary: "Chứng chỉ {{ $labels.name }} còn dưới 7 ngày hoặc đã hết hạn"</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — ý nghĩa luật theo https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
đọc 2 luật từ canh-bao-han.yaml và 10 mẫu từ cka_cert.prom

ChungChiClusterConDuoi30Ngay [warning, for 1h] ngưỡng 2592000 giây:
   BẮN: controller-manager.conf (còn -344 ngày)
   BẮN: scheduler.conf (còn 6 ngày)
   BẮN: etcd/peer.crt (còn 24 ngày)
ChungChiClusterConDuoi7Ngay [critical, không for] ngưỡng 604800 giây:
   BẮN: controller-manager.conf (còn -344 ngày)
   BẮN: scheduler.conf (còn 6 ngày)</div>
<p>Two tiers: <em>warning</em> 30 days ahead (time to schedule maintenance), <em>critical</em> under 7 days or already expired (drop everything). <code>for: 1h</code> avoids false alarms when a number flickers.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — A file on disk that is still valid does not mean the running process serves a valid certificate.</strong> After <code>kubeadm certs renew</code> the static pods must be restarted to load the new certificate (5.2 section 6). A script that scans the DISK says OK while the process may still present the old certificate. Check the real endpoint: <code>openssl s_client -connect &lt;ip&gt;:6443 &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -enddate</code> asks port 6443 itself which certificate it presents.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Renewal done, yet kubectl still says x509 expired.</strong> After <code>kubeadm certs renew all</code> (and restarting the static pods), <code>/etc/kubernetes/admin.conf</code> on disk holds the new certificate, but your <code>~/.kube/config</code> is an old COPY, so kubectl keeps presenting the expired certificate and prints <code>x509: certificate has expired</code> — right when you thought you were done. Copy it again: <code>sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config</code> (then chown to the right user). Two companion facts: <code>kubelet.conf</code> is rotated by the kubelet ITSELF, so it is NOT part of <code>renew all</code> (do not panic when it does not change), and kubeconfigs of other people or machines copied from <code>admin.conf</code> must be re-issued too.</p></div>
<h4>Step-by-step run (C) — on your VMs</h4>
<pre><code class="language-bash"># On cp1: read kubeadm's expiry ledger, then scan the pki directory with the script from lesson 5.2 (08-kiem-han.sh)
sudo kubeadm certs check-expiration
sudo bash 08-kiem-han.sh /etc/kubernetes
# Export the numbers for node_exporter (textfile collector). The target directory is whatever your node_exporter is configured with.
sudo node quet-han.mjs /etc/kubernetes /var/lib/node_exporter/textfile/cka_cert.prom
# Ask port 6443 itself which certificate it presents (compare with the date of apiserver.crt on disk)
openssl s_client -connect 10.0.0.11:6443 &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -enddate
# ONLY when you renew (kubeadm certs renew all): restart the static pods (5.2), THEN copy the new admin.conf over your kubeconfig, or kubectl keeps using the old certificate
sudo kubeadm certs renew all
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown "$(id -u):$(id -g)" $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubeadm certs check-expiration</code> prints two tables: certificates (EXPIRES, RESIDUAL TIME) and CAs; the scan script prints an OK line per file; <code>quet-han.mjs</code> prints a table with a level column and creates a <code>.prom</code> file whose <code>head</code> shows the line <code># TYPE cka_cert_expiry_seconds gauge</code>. Then ask the real port: <code>openssl s_client -connect 10.0.0.11:6443</code> prints the expiry date of the apiserver certificate being presented. The last lines of the command file (<code>renew all</code> and copying <code>admin.conf</code>) run only when you REALLY renew; afterwards <code>kubectl get nodes</code> must work without an x509 error. <strong>Done when:</strong> the apiserver.crt expiry on disk equals the date presented on port 6443, and you have exactly one line in the operations ledger: "nearest expiry = … (days)".</p></div>
<h3>6. Part D — Upgrade one minor version while the app keeps serving: what really makes customers see errors?</h3>
<div class="callout ok"><p>↪ Already covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>: the upgrade order (kubeadm → <code>upgrade plan</code> → <code>upgrade apply</code> on the control plane, then per node: drain → kubelet → uncordon), kubeadm upgrades one minor version at a time, and the PDB (a floor of pods that must stay) decides whether a drain proceeds or hangs. This lesson does not repeat those commands; it asks: <strong>at each step, does a customer calling the app notice anything?</strong></p></div>
<p>From the app's point of view the upgrade steps are not equally scary. Classified by layer:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Control plane swaps its static pods (kubeadm upgrade apply)</span><span class="lz-v">The apiserver has a moment of not answering. Pods already running on workers usually keep serving because the kubelet and runtime look after them; what pauses is NEW work: deployments, scheduling, HPA. Customers calling the app usually see nothing.</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet restart on a node</span><span class="lz-v">Restarting the kubelet does not kill running containers (the runtime holds them). Customers usually see nothing; but the node reports its status tens of seconds late.</span></div>
  <div class="lz-layer"><span class="lz-k">drain one worker</span><span class="lz-v">THIS is where customers may see errors: pods are asked to leave, the termination signal reaches the pod, and the Service path is updated IN PARALLEL with shutdown. Whether it breaks depends on replicas, readiness, graceful shutdown and the PDB.</span></div>
  <div class="lz-layer"><span class="lz-k">CNI / kube-proxy upgraded along the way</span><span class="lz-v">Forwarding rules are rebuilt; a short packet-loss moment is possible. Measure, do not guess.</span></div>
</div>
<p>So most "downtime during an upgrade" lives in the <strong>drain</strong>, and it has a recipe: <strong>≥ 2 replicas</strong> spread over several nodes, a <strong>readinessProbe</strong> so a new pod only receives customers when ready, <strong>graceful shutdown</strong> (SIGTERM → report not ready → serve what is in flight → only then close, often with a <code>preStop</code> sleep of a few seconds so the "removed from the Service" news can spread), and a <strong>PDB</strong> so the drain does not evict too many pods at once.</p>
<h4>One control plane or three?</h4>
<p>The LabFlow cluster of 13.1 has ONE control plane (cp1): while <code>kubeadm upgrade apply</code> swaps the static pods the apiserver goes down briefly, so <code>kubectl</code>, <code>rollout</code> and every write to the cluster pause for that moment; pods on the workers keep serving, so customers usually see nothing. On an HA cluster (three control planes) only the FIRST control plane runs <code>upgrade apply</code>; the other two install the new kubeadm and run <code>sudo kubeadm upgrade node</code>, and because another apiserver always answers, kubectl is barely interrupted.</p>
<h4>The pre-flight checker</h4>
<p>Before typing <code>kubeadm upgrade apply</code>, run a checker that does exactly that. It is written for this lesson (a simulation, not <code>kubeadm upgrade plan</code>: that command checks the cluster side, while this one also checks the APPLICATION, BACKUP and QUOTA sides). It reads the VERY state files <code>truoc-nang-cap-tot.yaml</code> and <code>truoc-nang-cap-hong.yaml</code> — on a real cluster you fill them from <code>kubectl get</code>, the expiry ledger and the backup directory:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ , /docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ , /safely-drain-node/ , /resource-quotas/
Bỏ qua: đọc cụm thật, kiểm tra của kubeadm upgrade plan, etcd/CoreDNS/kube-proxy, bộ lập lịch (sức chứa chỉ tính CPU request).

== truoc-nang-cap-tot.yaml: 1.36.8 → 1.37.4
  [QUA ] một bản minor mỗi lần — 1.36.8 → 1.37.4: nhảy 1 bản minor
  [QUA ] kubelet trong dải cho phép sau khi nâng apiserver — mọi kubelet ≤ apiserver và cũ hơn tối đa 3 minor
  [QUA ] bản sao lưu ngoài cụm đủ tươi — bản mới nhất 30 phút tuổi, ngưỡng 60
  [QUA ] đã diễn tập khôi phục gần đây — lần cuối 22 ngày trước, ngưỡng 90
  [QUA ] sổ hạn chứng chỉ — chứng chỉ gần hết hạn nhất còn 51 ngày
  [QUA ] đã đọc ghi chú phát hành của add-on — mọi add-on đã xác nhận
  [QUA ] team-a/labflow-web: PDB — minAvailable=1 &lt; replicas=2
  [QUA ] team-b/iot-ingest: PDB — minAvailable=1 &lt; replicas=2
  [QUA ] team-a: quota còn chỗ cho 1 pod thay thế — CPU còn 900m (cần 50m), pod còn 8
  [QUA ] team-b: quota còn chỗ cho 1 pod thay thế — CPU còn 300m (cần 200m), pod còn 4
  [QUA ] drain w1: worker còn lại đủ chỗ — cần 250m, còn 1550m
  [QUA ] drain w2: worker còn lại đủ chỗ — cần 250m, còn 1500m
  KẾT LUẬN: ĐI — mọi mục đạt

== truoc-nang-cap-hong.yaml: 1.35.12 → 1.37.4
  [CHẶN] một bản minor mỗi lần — 1.35.12 → 1.37.4: nhảy 2 bản minor
  [QUA ] kubelet trong dải cho phép sau khi nâng apiserver — mọi kubelet ≤ apiserver và cũ hơn tối đa 3 minor
  [CHẶN] bản sao lưu ngoài cụm đủ tươi — bản mới nhất 1380 phút tuổi, ngưỡng 60
  [CANH] đã diễn tập khôi phục gần đây — lần cuối 194 ngày trước, ngưỡng 90
  [CANH] sổ hạn chứng chỉ — chứng chỉ gần hết hạn nhất còn 6 ngày
  [CHẶN] đã đọc ghi chú phát hành của add-on — chưa xác nhận: calico
  [QUA ] team-a/labflow-web: PDB — minAvailable=1 &lt; replicas=2
  [CANH] team-b/iot-ingest: số bản sao — replicas=1 — drain sẽ làm app gián đoạn
  [CHẶN] team-b/iot-ingest: PDB — minAvailable=1 ≥ replicas=1 ⇒ không pod nào được phép bị mời đi, drain sẽ treo
  [CANH] team-b/iot-ingest: readinessProbe — không có — pod mới nhận khách trước khi sẵn sàng
  [QUA ] team-a: quota còn chỗ cho 1 pod thay thế — CPU còn 900m (cần 50m), pod còn 8
  [CHẶN] team-b: quota còn chỗ cho 1 pod thay thế — CPU còn 100m (cần 200m), pod còn 4
  [QUA ] drain w1: worker còn lại đủ chỗ — cần 250m, còn 1550m
  [QUA ] drain w2: worker còn lại đủ chỗ — cần 50m, còn 1500m
  KẾT LUẬN: DỪNG — 5 mục chặn
</div>
<p>The deliberately "broken" state collects many real, common faults: skipping two minor versions (kubeadm refuses), a backup more than 23 hours old, an add-on whose release notes were not read, an application with exactly one replica while the PDB says <code>minAvailable: 1</code> (the drain will hang because no pod may leave), and a quota with no room for the replacement pod. The "good" state passes all 12 items. A BLOCK item stops the upgrade; a WARNING item needs a person to sign the accepted risk into the ledger.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Fixing a stuck PDB by deleting the PDB or forcing the drain — and losing the app.</strong> <code>replicas: 1</code> with <code>minAvailable: 1</code> is a contradiction: no pod may leave yet you are trying to drain. The right fix is to raise replicas to 2 (or accept a communicated outage for that one app), not to switch off the safety catch. See the PDB section of 3.3 again.</p></div>
<h3>7. Measuring downtime: a prober, and four ways to replace replicas that give four results</h3>
<p>"No downtime" is a sentence you can check: call the app steadily during the upgrade, count failed requests, measure the longest failure window. The prober <code>probe-lib.mjs</code> (using Node 22+ <code>fetch</code>) does exactly that:</p>
<pre><code class="language-javascript">// Bộ thăm dò: gọi URL đều đặn, ghi lại các "cửa sổ" thất bại liên tiếp. Dùng chung cho demo 05 và cho máy của bạn.
export async function probe({ url, durationMs, intervalMs = 50, timeoutMs = 500 }) {
  const t0 = Date.now(); let total = 0, fail = 0, cur = null; const windows = [];
  while (Date.now() - t0 &lt; durationMs) {
    const t = Date.now(); let ok = false;
    try { const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) }); ok = r.status === 200; await r.arrayBuffer(); } catch { ok = false; }
    total++;
    if (!ok) { fail++; cur ??= { start: t - t0, end: Date.now() - t0 }; cur.end = Date.now() - t0; }
    else if (cur) { windows.push(cur); cur = null; }
    const rest = intervalMs - (Date.now() - t); if (rest &gt; 0) await new Promise((r) =&gt; setTimeout(r, rest));
  }
  if (cur) windows.push(cur);
  const longest = windows.reduce((m, w) =&gt; Math.max(m, w.end - w.start), 0);
  return { total, fail, windows, longest };
}</code></pre>
<p>The sample app <code>labflow-mini.mjs</code> has <code>/healthz</code> (alive), <code>/readyz</code> (ready for customers) and handles SIGTERM. The graceful-shutdown part — the two variables <code>DRAIN_MS</code> and <code>READYZ_503_ON_TERM</code> are this lesson's own names:</p>
<pre><code class="language-javascript">process.on('SIGTERM', () =&gt; {
  ending = true;
  setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), drainMs);
  setTimeout(() =&gt; process.exit(0), drainMs + 2000).unref(); // phòng treo
});</code></pre>
<p>A REAL run, no cluster needed: the program starts real Node servers as child processes, a home-made "Service" that balances round-robin, then replaces each replica with a <strong>real SIGTERM</strong> while the prober calls every 20 ms. There are two deliberate delays (scaled down to run fast): a new replica is ready after 400 ms, and the "remove endpoint" news spreads after 200 ms — like reality, where the Service is updated in parallel with the termination signal. This is NOT Kubernetes and the numbers are from ONE run on the authoring machine (macOS arm64, Node 26.8.1) — yours will differ:</p>
<div class="out">KỊCH BẢN: thay từng bản sao của app khi có khách gọi đều (20 ms/lần). Một lần chạy; thời gian thu nhỏ (khởi động 400 ms, lan tin gỡ endpoint 200 ms) — máy bạn sẽ khác.

1. một bản sao, tắt ngay rồi bật bản mới
   yêu cầu: 58, thất bại: 24, cửa sổ lỗi dài nhất ≈ 490 ms
2. hai bản sao, thay lần lượt, tắt NGAY khi nhận SIGTERM
   yêu cầu: 80, thất bại: 10, cửa sổ lỗi dài nhất ≈ 173 ms
3. hai bản sao, thay lần lượt, còn phục vụ 400 ms sau SIGTERM và báo /readyz 503
   yêu cầu: 78, thất bại: 0, cửa sổ lỗi dài nhất ≈ 0 ms
4. hai bản sao, thay CÙNG LÚC (không PDB), tắt êm
   yêu cầu: 58, thất bại: 14, cửa sổ lỗi dài nhất ≈ 291 ms</div>
<p>Reading the results from the top:</p>
<ul><li><strong>Scenario 1 — one replica:</strong> stop then start the new one; the failure window is about the start-up time. There is no "other place" to take customers.</li>
<li><strong>Scenario 2 — two replicas, replaced one by one, closing IMMEDIATELY:</strong> far fewer errors but NOT zero. The server closes its port before the endpoint-removal news can spread, so a few requests hit a closed port. This is the classic race between SIGTERM and the Service update.</li>
<li><strong>Scenario 3 — two replicas, one by one, keep serving then close, and report /readyz 503:</strong> no failed request in this run. That is the recipe: the "still serving after SIGTERM" time is longer than the time the endpoint-removal news takes to spread.</li>
<li><strong>Scenario 4 — two replicas replaced AT THE SAME TIME:</strong> even graceful shutdown cannot save you, since while the new replicas are not ready there is no endpoint at all. This is exactly what a PDB prevents: it does not let more than the allowed number leave.</li></ul>
<p>Each run gives slightly different numbers (timing, many processes); the four-line pattern above does not change. If scenario 3 shows errors on your machine, that is data: record it and re-measure when the machine is idle, because a busy machine delays both the prober and the servers.</p>
<h4>Switching to the language of a service-level promise</h4>
<p>A "99.9%" promise means the allowed downtime is 30 × 24 × 60 × 0.001 = 43.2 minutes per 30 days; "99.99%" is 4.32 minutes per 30 days. The figures are tied to a 30-day window: a 31-day month or a whole year gives different numbers, so always write the window next to the figure. Recompute it yourself. An upgrade whose longest failure window is a few seconds spends very little of that budget; a drain that kills the app for a minute spends a visible part. The measured number is the evidence you bring to the change-request meeting.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Measuring from inside the cluster, or against a node that is restarting, then concluding "no downtime".</strong> Real customers go through a stable address. If you probe the NodePort of the very node being drained or having its kubelet restarted, the error may come from what you are measuring. Probe the address of a node that is NOT touched at that moment (or the real load balancer if there is one), and measure from OUTSIDE the cluster, like a customer.</p></div>
<p><strong>About <code>preStop: sleep</code> in <code>apps/labflow-web.yaml</code>:</strong> it is Kubernetes' own <code>sleep</code> action (the kubelet keeps the time), NOT an <code>exec</code> command running <code>/bin/sleep</code> inside the container, so the <code>node:22-alpine</code> image needs no shell or utility for it. The field appeared as alpha in 1.29, beta and on by default from 1.30, and GA in 1.34; this lesson's cluster (1.36/1.37) has it. On a cluster older than 1.30 the field may be rejected at validation or ignored; then use <code>exec: {command: ["sleep", "5"]}</code> with an image that has <code>sleep</code>.</p>
<p><strong>Is cp1 your only control plane?</strong> Follow the command file below exactly: <code>upgrade apply</code> only on cp1, the apiserver is briefly down (if kubectl hangs a few seconds, just wait). The FIRST command is a snapshot right before the hour, so the "fresh backup" item of the checker above means something.</p>
<h4>Step-by-step run (D) — upgrade and measure, on your VMs</h4>
<pre><code class="language-bash"># WINDOW 1 (your laptop): the prober runs for 10 minutes, every 200 ms, against the NodePort of a node that is NOT being restarted at that moment
# (10.0.0.13 is w2; when it is w2's turn, stop and rerun with 10.0.0.12 = w1. This NodePort path has NOT been verified on a real cluster.)
node probe.mjs http://10.0.0.13:30080/readyz 600 200 | tee do-nang-cap.txt
# WINDOW 2 (cp1): upgrade in the exact order of lesson 3.2 (the apt repository was already switched to v1.37 on EVERY node)
# FIRST thing: a snapshot right before the hour, then check the age of the newest file (the checker demands a fresh one)
sudo systemctl start etcd-snapshot.service
ls -lt /var/backups/etcd | head -n 3
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.4
kubectl drain cp1 --ignore-daemonsets --delete-emptydir-data   # metrics-server của 13.1 dùng emptyDir / uses emptyDir
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet
kubectl uncordon cp1
# A cluster with a SECOND and THIRD control plane (HA): on each of them install the new kubeadm and run "sudo kubeadm upgrade node" (NOT upgrade apply), then drain/kubelet/uncordon as above
# Each worker (w1, then w2): the order of lesson 3.2 — new kubeadm → upgrade node → drain → new kubelet/kubectl → restart kubelet → uncordon
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm   # (w1)
sudo kubeadm upgrade node                                                                                  # (w1)
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data                                                # (cp1)
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl   # (w1)
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet                                             # (w1)
kubectl uncordon w1                                                                                        # (cp1)</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> window 1 prints a line like <code>yêu cầu: …, thất bại: …, cửa sổ lỗi dài nhất: … ms</code> (requests, failures, longest failure window) when the prober ends; in window 2, <code>kubeadm upgrade plan</code> prints a table of versions you can upgrade to, <code>upgrade apply</code> ends with a success line; after each <code>uncordon</code>, <code>kubectl get nodes</code> shows that node with the new VERSION and STATUS Ready. A few failed requests during a drain are possible — that is exactly what you are measuring. <strong>Done when:</strong> all three nodes report the new VERSION, both teams' pods are Running, and you write three numbers into the ledger: total requests, failed requests, longest failure window (with the start/end time of each upgrade step).</p></div>
<h4>The slip to paste into the operations ledger</h4>
<pre><code class="language-text">Nâng cấp: labflow 1.36.8 -&gt; 1.37.4      Ngày: ____   Người làm: ____   Người duyệt: ____
Trước giờ G : bộ kiểm trước nâng cấp  [ ] ĐI  [ ] DỪNG   (đính kèm kết quả)
              snapshot ngoài cụm      tuổi ____ phút, checksum OK [ ]
Từng bước   : cp1 upgrade apply  ___:___  -&gt; ___:___    w1 drain..uncordon ___:___ -&gt; ___:___    w2 ...
Đo          : tổng yêu cầu ____   lỗi ____   cửa sổ lỗi dài nhất ____ ms   (thăm dò vào ____)
Sau giờ G   : kubectl get nodes (phiên bản)  [ ]   pod hai đội Running  [ ]   quota Used bình thường [ ]
Bất thường  : ____________________   Việc cần làm tiếp: ____________________</code></pre>
<h3>8. The operations ledger: what to do when, and who gets the alert</h3>
<p>The four parts above become a calendar. This is a SUGGESTION for the team to adjust by RPO, number of clusters and the customer's rules — not a mandatory standard:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Daily (machines do it)</div><div class="lz-nsub">The timer takes a snapshot and ships it to the store machine; the expiry scan writes its numbers; alerts on the age of the newest copy and on certificate expiry go to the on-call channel.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Weekly (a person looks, 15 minutes)</div><div class="lz-nsub">Read the week's alerts; run the pre-upgrade checker in "look only" mode; check the quota Used/Hard of both teams; write one line in the ledger.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Monthly</div><div class="lz-nsub">Rehearse a snapshot restore on the store machine (lenh/02); read the release notes of the newest patch; review the cluster-admin group.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quarterly / when a security patch lands</div><div class="lz-nsub">Upgrade the patch version in a maintenance window, with a change ticket; measure downtime and paste it in the ledger.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Every minor version (about one year of patches each)</div><div class="lz-nsub">The minor-upgrade plan: pre-flight checker, a snapshot right before the hour, upgrade node by node, measure, accept, update the blueprint in Git. The detailed calendar is in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4</a>.</div></div></div>
</div>
<p>Why "about one year": per the release policy, since 1.19 each minor version is patched for about a year and the project maintains the three newest branches (at writing: 1.37, 1.36, 1.35). A cluster you never upgrade will, after roughly a year, sit on a branch that no longer gets patches.</p>
<h3>9. What if… and real incidents</h3>
<ul><li><strong>What if the snapshot is fine but the cluster breaks mid-upgrade?</strong> Stop at the current step, read the logs, do not restore in a hurry. Restoring etcd is the last option because you lose every change after the snapshot; the route is in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> and the drill in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>. Thanks to step 4 you know where the snapshot taken right before the hour sits.</li>
<li><strong>What if the quota is enough yet pods stay Pending during a drain?</strong> A quota is a ceiling, not free space: the remaining worker may truly be out of CPU (8.1 section 8). The checker of section 6 has a "remaining workers have room" line to see it ahead.</li>
<li><strong>What if a certificate expires on the very day of the upgrade?</strong> <code>kubeadm upgrade</code> renews the certificates on disk, but do not treat that as a plan: the 30-day alert exists so you do NOT combine two risks in the same night.</li>
<li><strong>What if the cluster has ONE control plane (like LabFlow in 13.1) or three (HA)?</strong> With one control plane, <code>kubeadm upgrade apply</code> takes the apiserver down briefly: kubectl and <code>rollout</code> stop for that moment while pods on the workers keep serving. With HA only the first control plane runs <code>upgrade apply</code>; the others run <code>sudo kubeadm upgrade node</code> and one apiserver always answers.</li>
<li><strong>What if the only copy sits on cp1 and cp1 loses its disk?</strong> You lose both, exactly the trap of section 4.</li></ul>
<p><strong>Real incidents, at the level that was verified:</strong></p>
<ul><li><strong>Reddit, 14/03/2023 ("Pi-Day"):</strong> after upgrading the cluster from 1.23 to 1.24, the label <code>node-role.kubernetes.io/master</code> was dropped, and the Calico configuration relied on that label, so it selected the wrong nodes. (The lesson states only what was verified; it does not claim anything about the internal Calico mechanism behind the specific effects.) Lesson for operations: read the release notes of EACH add-on before the hour (the "add-on notes read" item in the checker), and upgrade a test cluster first.</li>
<li><strong>Datadog, 08/03/2023:</strong> a systemd patch affected routes managed by Cilium. Lesson: upgrading the node's operating system is also a change that needs a maintenance window and measuring, not only upgrading Kubernetes.</li>
<li><strong>Cluster certificates expiring after one year:</strong> a classic — kubectl reports an x509 error and many internal connections break together because the certificates are usually issued the same day. The alert in section 5 is the prevention.</li>
<li><strong>A dead admission webhook (per the documentation):</strong> if a webhook has <code>failurePolicy: Fail</code> and its service does not answer, every pod creation in its scope is rejected. Before an upgrade, list the webhooks and know which one blocks the creation of replacement pods during a drain.</li></ul>
<div class="callout ok"><p>The catalogue of upgrade, network and certificate stories at <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — read enough to recognise the common pattern: nearly all are small changes whose side effects nobody checked.</p></div>
<h3>10. How it is done at a company</h3>
<ul><li><strong>Self-hosted clusters (banks, enterprise customers):</strong> the kubeadm blueprint lives in Git; every change to the control plane goes through a change request with an approver, a maintenance window and a rollback plan; upgrades follow a calendar because each minor version is patched for only about a year; etcd backups run automatically off the cluster and the restore is REHEARSED regularly; certificate alerts go to the on-call channel; cluster-admin rights belong to a few people, with a recorded emergency path; a runbook exists for a NotReady node.</li>
<li><strong>Managed clusters (EKS/GKE/AKS):</strong> the provider runs the control plane and etcd, but the team still owns quotas, PDBs, add-ons, node upgrades and measuring the application's downtime. The "four jobs" of this lesson shrink to quota, the pre-upgrade check and measuring.</li>
<li><strong>An Intern DevOps in the first week:</strong> you are usually asked to read the runbook, run the read-only checker, fill in the ledger, watch the dashboard while the main team upgrades. Being able to read an "exceeded quota" or "FailedCreate" line in the events is already a real skill.</li></ul>
<h3>11. What about cuongthai.com, and when does this pay off</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, deployed by a hand-run script, no cluster. The equivalent jobs there: "sharing space" is the resource limit of each container; "a copy of the ledger" is a PostgreSQL backup stored elsewhere (if you do not have one yet, that comes BEFORE everything in this lesson); "certificate expiry" is the reverse proxy's TLS certificate that must renew itself; "upgrade" is swapping in a new container by script. The wrong update on 18/08/2026 that made the API return 502 for about seven minutes is exactly a failure window — and this lesson's prober can measure it: "build green, swap green" does not prove the app can serve.</p>
<p>When does the lesson's machinery pay off? When several teams share infrastructure (quota), when the downtime of one upgrade must be proven with numbers to a customer, when a contract demands backups and rehearsed restores. One person, one VPS, a few containers: a script with a post-deploy check and an off-machine copy of the database is usually enough and far cheaper than self-managing a cluster.</p>
<h3>12. Exam-style task (a practice exercise — not a leaked real question)</h3>
<p><strong>Task (suggested 12 minutes).</strong> Namespace <code>team-b</code> already has the quota <code>team-quota</code> (requests.cpu 500m). The Deployment <code>iot-ingest</code> has 2 replicas, each pod asks 200m CPU, and <code>rollout restart</code> is stuck. (1) Find the cause with commands. (2) Fix it by raising the quota's requests.cpu to 700m — do NOT create a second quota. (3) Prove the rollout finished. (4) Create a PodDisruptionBudget for <code>labflow-web</code> in <code>team-a</code> with <code>minAvailable: 1</code>.</p>
<p><strong>Solution, command by command:</strong></p>
<pre><code class="language-bash">kubectl -n team-b get events --sort-by=.lastTimestamp | tail -n 5     # thấy FailedCreate ... exceeded quota
kubectl -n team-b describe resourcequota team-quota                   # Used requests.cpu 400m / Hard 500m
kubectl -n team-b patch resourcequota team-quota --type merge -p '{"spec":{"hard":{"requests.cpu":"700m"}}}'
kubectl -n team-b rollout status deployment/iot-ingest --timeout=90s
kubectl -n team-a create poddisruptionbudget labflow-web --selector=app=labflow-web --min-available=1</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the first command prints events containing the words <code>exceeded quota</code>; <code>describe</code> shows Used requests.cpu 400m over Hard 500m; after <code>patch</code> it prints <code>resourcequota/team-quota patched</code>; <code>rollout status</code> ends with "successfully rolled out"; the last command prints <code>poddisruptionbudget.policy/labflow-web created</code>. <strong>Done when:</strong> only ONE ResourceQuota remains in <code>team-b</code> (check with <code>kubectl -n team-b get resourcequota</code>) and the rollout reports success.</p></div>
<p>The manifests for <code>create quota</code> / <code>create poddisruptionbudget</code> were generated for real in section 3 (kubectl <code>--dry-run=client -o yaml</code>). Note: <code>create quota</code> makes a NEW quota; if the namespace already has <code>team-quota</code>, both apply and a pod must pass both — the tighter one wins. That is why the task asks you to <code>patch</code> the old quota.</p>
<h3>13. What the interviewer will ask</h3>
<ol><li><strong>(Intern/fresher) "How do you upgrade a Kubernetes cluster without the app going down?"</strong><br>Model answer: Upgrade the control plane first then each worker; per worker drain → upgrade kubelet → uncordon. The app needs at least two replicas spread over several nodes, a readinessProbe, graceful shutdown on SIGTERM and a PDB. Before all that, snapshot etcd. Follow-up: "Why can two replicas still fail?" — because SIGTERM and removal from the Service happen in parallel, so the app must keep serving after the termination signal. Common mistake: saying only "drain and upgrade" without what the app needs; or forgetting the backup.</li>
<li><strong>(Intern/fresher) "Where do you keep the etcd backup and how do you check it?"</strong><br>Model answer: On another machine, encrypted, with a checksum verified on the receiving machine, and with a restore drill. Follow-up: "Why encrypt?" — a snapshot holds every Secret. Mistake: leaving it on the same disk as etcd, or only checking the file exists without ever restoring it.</li>
<li><strong>(1–2 years) "A rollout restart is stuck while apply was green. What are the possibilities?"</strong><br>Model answer: Check FailedCreate events: the quota has no room for the surge pod; or the image cannot be pulled; or a PDB/resource problem. For the quota: raise the ceiling, or set maxSurge 0 and maxUnavailable 1. Follow-up: "What do the two fixes trade off?" — extra cost versus reduced capacity. Mistake: creating a second quota (both apply) or deleting the quota.</li>
<li><strong>(3+ years) "Design an operating process for thirty self-hosted clusters."</strong><br>Model answer: Blueprints in Git; automate backups, expiry scanning and a shared pre-upgrade checker; upgrade in waves from test clusters to critical ones; measure and store downtime metrics; change tickets; regular drills; consider managed offerings for clusters with no special needs. Follow-up: "How do you know cluster 17's backup can still be restored?" — rotating drills on a schedule with recorded results. Mistake: treating "the backup job is green" as proof of restorability.</li></ol>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol><li>In the lesson folder, run the real demos: <code>node 02-quota-khi-cap-nhat.mjs</code>, <code>node 06-kiem-truoc-nang-cap.mjs</code>, <code>node 05-do-gian-doan.mjs</code> (from the course root; the files sit in <code>chay/cka-13-2-van-hanh/</code>; Node 22+ and kubectl are needed for 01).</li>
<li>Edit <code>truoc-nang-cap-hong.yaml</code> item by item until the verdict becomes GO; write down which item you fixed first and why.</li>
<li>In <code>05-do-gian-doan.mjs</code>, change scenario 3's <code>DRAIN_MS</code> to 100 (below the 200 ms spread time) and run again: do the errors come back?</li>
<li>🛠 Project milestone 13.2: on your LabFlow cluster, paste into <code>runbook/van-hanh.md</code> (a) the <code>kubectl describe resourcequota</code> output of both teams, (b) the age of the newest copy on the store machine plus the drill date, (c) the certificate-expiry table, (d) the upgrade slip filled with the three measured numbers.</li></ol>
<p><strong>Done when:</strong> step 3 gives a different error count than the original scenario 3 and you can explain why; the operations ledger has all four items (a)–(d).</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ResourceQuota</span><span class="v">a total ceiling for a namespace; it does not reserve.</span></div>
  <div class="kv"><span class="k">maxSurge / maxUnavailable</span><span class="v">limits of a rolling update: how many extra pods may be created, how many may be missing.</span></div>
  <div class="kv"><span class="k">PDB — PodDisruptionBudget</span><span class="v">the number of pods that must remain when they are asked to leave on purpose, as in a drain.</span></div>
  <div class="kv"><span class="k">etcd snapshot</span><span class="v">a file capturing all etcd data at one moment.</span></div>
  <div class="kv"><span class="k">RPO — Recovery Point Objective</span><span class="v">how much time of data you can afford to lose; it sets the backup frequency.</span></div>
  <div class="kv"><span class="k">Textfile collector</span><span class="v">a node_exporter mode that reads .prom files in a directory and re-exposes them as metrics.</span></div>
  <div class="kv"><span class="k">Readiness probe</span><span class="v">the test that decides whether a pod may receive customers.</span></div>
  <div class="kv"><span class="k">Change request</span><span class="v">the approval procedure before touching a real system.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>Operating is one rhythm: share space, back up, watch expiry, check before the hour, upgrade and MEASURE.</li>
<li>The quota must leave room for replacement pods, otherwise rolling updates and drains stall while apply stays green.</li>
<li>The etcd copy must leave for another machine, be checksum-verified at the receiving end and be rehearsed by restoring.</li>
<li>Export certificate expiry as numbers for monitoring, and also check the real endpoint with s_client.</li>
<li>Upgrade downtime lives mostly in the drain: two replicas, readiness, graceful shutdown, a PDB.</li>
<li>Without measuring there is no evidence: write total requests, failed requests and the longest failure window into the ledger.</li></ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The official page on the upgrade order for the control plane and nodes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Drain, eviction and PodDisruptionBudget per the official documentation.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">How a quota counts resources and rejects pods.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">etcd snapshot and restore with etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Certificate lifetimes, check-expiration and renewal.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Which components may differ by how many minor versions.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">A catalogue of real incidents, including upgrades and networking.</span></span>
</a>
<p>More on the site: <a href="/courses/kubernetes">the kubernetes course</a>, <a href="/courses/observability-monitoring">observability-monitoring</a> (where alerts live), <a href="/courses/deploy-vps">deploy-vps</a> (how cuongthai.com runs today). Next: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 Game day</a>.</p>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.2 · Dự án cuối khoá — Vận hành</span>
<h2>Vận hành cụm LabFlow như một nhịp đều: hạn mức cho hai đội, sao lưu etcd ra ngoài cụm, cảnh báo chứng chỉ sắp hết hạn và một lần nâng cấp minor — rồi đo xem app gián đoạn bao lâu</h2>
<p class="lead">Dựng cụm (bài 13.1) mới là ngày khai trương. Từ hôm sau, cụm sống bằng bốn việc lặp đi lặp lại: chia chỗ cho các đội, giữ bản sao sổ cái, canh hạn thẻ ra vào, và thay móng khi phiên bản cũ hết được vá. Bài này gom bốn việc đó thành MỘT nhịp vận hành trên cụm LabFlow, rồi đo bằng số: trong lúc nâng cấp, khách gọi app có bị lỗi không, và lỗi kéo dài bao nhiêu mili-giây. Học xong, bạn có một sổ vận hành mà người khác đọc là trực thay được.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-13-2-van-hanh/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-13-2-van-hanh/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3 (bộ khởi tạo namespace chuẩn: Namespace + ResourceQuota + LimitRange + NetworkPolicy + RoleBinding)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2 (script chụp snapshot etcd, kiểm, mã hoá, xoay vòng, chạy bằng timer)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 (chứng chỉ kubeadm sống một năm, kubeadm certs check-expiration, gia hạn và khởi động lại static pod)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> (thứ tự nâng cấp, drain, PDB). Bài này KHÔNG dạy lại chúng. Nó đặt chúng vào cùng một nhịp và thêm bốn thứ chưa có ở bài nào: (1) quota phải còn chỗ cho pod "thay thế" lúc cập nhật dần và drain, (2) vòng kiểm sao lưu ra ngoài cụm có diễn tập khôi phục trên máy kho, (3) quét hạn chứng chỉ thành số liệu cho hệ giám sát, (4) bộ kiểm trước nâng cấp và phép ĐO gián đoạn bằng chương trình chạy thật.</p></div>
<h3>1. Bức tranh: một nhịp, năm bước, một cuốn sổ</h3>
<p>Hình dung toà nhà ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a> đã có ban điều hành (control plane) và hai tầng (worker). Bây giờ ban quản lý phải làm bốn việc đều đặn, và làm theo ĐÚNG thứ tự, vì việc sau dựa vào việc trước:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Chia chỗ</span><span class="lz-d">Mỗi đội một namespace có hạn mức điện nước (quota), mức mặc định (LimitRange), cửa khoá (NetworkPolicy). Quota còn chừa chỗ cho pod thay thế.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Giữ bản sao sổ cái</span><span class="lz-d">Snapshot etcd chụp theo lịch, gửi ra MÁY KHÁC, kiểm checksum, và thỉnh thoảng diễn tập khôi phục trên máy kho.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Canh hạn thẻ</span><span class="lz-d">Quét hạn chứng chỉ trên đĩa, xuất thành số, để hệ giám sát báo trước 30 ngày thay vì để kubectl báo lỗi x509 lúc nửa đêm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Kiểm trước giờ G</span><span class="lz-d">Một bộ kiểm tự viết: lệch phiên bản, sao lưu đủ tươi, PDB có chặn drain không, quota còn chỗ không. Có mục CHẶN thì không nâng.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Nâng cấp và ĐO</span><span class="lz-d">Nâng một bản minor, trong lúc bộ thăm dò gọi app đều đặn; ghi lại số yêu cầu lỗi và cửa sổ lỗi dài nhất vào sổ.</span></div>
</div>
<p>Điểm cốt lõi của cả bài: <strong>không việc nào đứng một mình</strong>. Quota quá vừa khít làm cập nhật dần kẹt. Bản sao lưu cũ làm bước 4 chặn nâng cấp. Chứng chỉ sắp hết hạn thì nâng cấp là dịp gia hạn, nhưng bạn phải BIẾT trước, đừng sống nhờ tác dụng phụ. Và nâng cấp xong mà không đo thì bạn chỉ có cảm giác "chắc ổn".</p>
<p>Với người học ở vị trí Intern DevOps: tuần đầu ở một dự án có cụm tự host của khách hàng, bạn hiếm khi được tự tay nâng cấp. Việc bạn được giao thật thường là: chạy bộ kiểm trước giờ G và đọc kết quả, theo dõi số liệu trong lúc đội chính nâng cấp, điền sổ vận hành. Bài này luyện chính những việc đó.</p>
<h3>2. Chuẩn bị: cụm ở phiên bản TRƯỚC, và cây thư mục vận hành</h3>
<p>Để có một lần nâng cấp minor thật, cụm phải bắt đầu ở bản minor thấp hơn bản mới nhất. Theo bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> (đọc trang Releases ngày 10/12/2026): cụm đi từ <code>1.36.8</code> lên <code>1.37.4</code>. Bản vẽ của 13.1 ghi sẵn <code>v1.37.4</code>, nên có hai cách:</p>
<ul><li><strong>Dựng lại ở 1.36.8</strong> (khuyên dùng): khi làm 13.1, đặt <code>KUBERNETES_VERSION=v1.36.8</code> trong <code>versions.env</code>, <code>kubernetesVersion: v1.36.8</code> trong <code>cluster.yaml</code> và <code>KUBEADM_PACKAGE=1.36.8-*</code>; kho apt dùng nhánh <code>v1.36</code>.</li>
<li><strong>Giữ cụm 1.37.4</strong>: bạn vẫn làm xong phần A–C và bộ kiểm trước nâng cấp. Phần D cần bản minor kế tiếp — hãy xem trang <a href="https://kubernetes.io/releases/" target="_blank" rel="noopener">kubernetes.io/releases</a> lúc bạn học; nếu chưa có, chỉ chạy phần đo ở mục 7 (đo trên một lần nâng bản vá hoặc một lần drain).</li></ul>
<p>Phiên bản đổi nhanh: các số <code>1.36.8</code>, <code>1.37.4</code> là của ngày soạn. Kiểm trang Releases rồi thay số trong tệp, đừng gõ theo bài mà không xem.</p>
<p>Cây thư mục của repo bài này, đặt cạnh bản vẽ của 13.1 (cùng một repo Git — vận hành cũng là thứ phải truy vết được):</p>
<pre><code class="language-text">labflow-cluster/
  repo/                      # bản vẽ của 13.1: cluster.yaml, nodes.yaml, versions.env …
  ops/teams/base/            # quota.yaml limitrange.yaml netpol-default-deny.yaml rolebinding.yaml
  ops/teams/team-a/          # kustomization.yaml namespace.yaml  (đội web)
  ops/teams/team-b/          # kustomization.yaml namespace.yaml  (đội dữ liệu IoT)
  apps/                      # labflow-web.yaml netpol-allow-web.yaml iot-ingest.yaml
  app/labflow-mini.mjs       # app mẫu có /healthz /readyz và tắt êm
  probe-lib.mjs probe.mjs    # bộ thăm dò gián đoạn
  quet-han.mjs               # quét hạn chứng chỉ → số liệu
  runbook/van-hanh.md        # sổ vận hành: nơi bạn dán kết quả mỗi lần</code></pre>
<h3>3. Phần A — Namespace chuẩn cho hai đội, và quota phải chừa chỗ cho lúc thay pod</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-3-da-nguoi-thue">8.3</a>: một namespace "chuẩn" gồm Namespace + ResourceQuota (hạn mức điện nước) + LimitRange (mức ghi sẵn khi hộ quên khai) + NetworkPolicy chặn mặc định + RoleBinding; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-1-resource-quota">8.1</a> dạy quota là TRẦN chứ không phải chỗ đặt trước. Ở đây ta dùng lại bộ đó cho hai đội của LabFlow và hỏi một câu 8.3 chưa hỏi: <strong>khi nâng cấp, quota có còn chỗ không?</strong></p></div>
<p>Hai đội: <strong>team-a</strong> chạy <code>labflow-web</code> (hai bản sao, mỗi pod xin 50m CPU), <strong>team-b</strong> chạy <code>iot-ingest</code> (hai bản sao, mỗi pod xin 200m CPU). Bộ khởi tạo dựng bằng Kustomize: một <code>base/</code> chung (bốn tệp) và mỗi đội một thư mục mỏng. Team-b dùng đúng quota mặc định của base (500m CPU, 6 pod); team-a vá lại cho rộng hơn (1 CPU, 10 pod).</p>
<p><strong>Vì sao quota đếm <code>requests.cpu</code>?</strong> Khi quota có dòng <code>requests.cpu</code>, MỌI pod mới phải khai request CPU; pod không khai thì quota từ chối tạo. Để người triển khai quên khai vẫn qua được cổng, <strong>LimitRange</strong> (đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-8-2-limit-range">8.2</a>) điền sẵn request mặc định (ở đây 50m CPU) vào container. Nhờ vậy quota luôn có con số để cộng: số liệu "Used" bên dưới là tổng request của các pod đang được tính.</p>
<p>Tệp quota của base và đoạn vá của team-a — đọc bằng mắt trước khi chạy:</p>
<pre><code class="language-yaml">apiVersion: v1
kind: ResourceQuota
metadata:
  name: team-quota
spec:
  hard:
    pods: "6"
    requests.cpu: 500m
    requests.memory: 512Mi
    limits.memory: 1Gi</code></pre>
<pre><code class="language-yaml">apiVersion: kustomize.config.k8s.io/v1beta1
kind: Kustomization
namespace: team-a
resources:
  - namespace.yaml
  - ../base
patches:
  - target: {kind: ResourceQuota, name: team-quota}
    patch: |-
      - op: replace
        path: /spec/hard/pods
        value: "10"
      - op: replace
        path: /spec/hard/requests.cpu
        value: "1"
      - op: replace
        path: /spec/hard/requests.memory
        value: 1Gi
      - op: replace
        path: /spec/hard/limits.memory
        value: 2Gi
  - target: {kind: RoleBinding, name: team-edit}
    patch: |-
      - op: replace
        path: /subjects/0/name
        value: team-a-devs</code></pre>
<p>Chạy THẬT (kubectl 1.34.1 chỉ-client, không cần cụm): dựng bộ khởi tạo hai đội, đọc lại bằng js-yaml, và sinh hai manifest bằng lệnh imperative — dùng ở tác vụ kiểu đề thi cuối bài:</p>
<div class="out">== kubectl kustomize ops/teams/team-a
  Namespace      team-a                 ns=(cấp cụm)
  ResourceQuota  team-quota             ns=team-a
  RoleBinding    team-edit              ns=team-a
  LimitRange     team-defaults          ns=team-a
  NetworkPolicy  default-deny-ingress   ns=team-a
== kubectl kustomize ops/teams/team-b
  Namespace      team-b                 ns=(cấp cụm)
  ResourceQuota  team-quota             ns=team-b
  RoleBinding    team-edit              ns=team-b
  LimitRange     team-defaults          ns=team-b
  NetworkPolicy  default-deny-ingress   ns=team-b

== hạn mức hai đội (đọc lại từ tệp vừa dựng)
  team-a: {"limits.memory":"2Gi","pods":"10","requests.cpu":"1","requests.memory":"1Gi"}
  team-b: {"limits.memory":"1Gi","pods":"6","requests.cpu":"500m","requests.memory":"512Mi"}
</div>
<p>Đọc output: mỗi đội có đủ năm đối tượng; Namespace là đối tượng cấp cụm nên không có <code>ns=</code>; mọi đối tượng còn lại được Kustomize đóng dấu đúng namespace của đội. Hạn mức hai đội khác nhau dù cùng một base — đó là cái hay của lớp vá.</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Cụm LabFlow</span><span class="lz-v">Tài nguyên chung của hai worker; quota KHÔNG đặt chỗ trước, chỉ là trần.</span></div>
  <div class="lz-layer"><span class="lz-k">Namespace team-a / team-b</span><span class="lz-v">Ranh giới tên, quyền và hạn mức của từng đội.</span></div>
  <div class="lz-layer"><span class="lz-k">ResourceQuota</span><span class="lz-v">Trần tổng: số pod, requests.cpu, requests.memory, limits.memory của cả namespace.</span></div>
  <div class="lz-layer"><span class="lz-k">LimitRange</span><span class="lz-v">Điền sẵn request/limit cho container quên khai, để quota đếm được (8.2).</span></div>
  <div class="lz-layer"><span class="lz-k">NetworkPolicy default-deny</span><span class="lz-v">Cửa khoá: chưa mở thì chưa ai vào; mở đúng cửa cần dùng (8.3).</span></div>
  <div class="lz-layer"><span class="lz-k">RoleBinding</span><span class="lz-v">Nhóm của đội được quyền edit trong namespace của mình, không hơn.</span></div>
</div>
<h4>Câu hỏi mới: quota còn chỗ cho pod thay thế không?</h4>
<p>Khi bạn đổi ảnh hoặc chạy <code>rollout restart</code>, Deployment mặc định có <code>maxSurge: 25%</code> và <code>maxUnavailable: 25%</code>. Với 2 bản sao: surge làm tròn LÊN thành 1, unavailable làm tròn XUỐNG thành 0. Nghĩa là Deployment phải tạo pod mới TRƯỚC khi xoá pod cũ, nên tạm thời có 3 pod. Mỗi pod mới phải qua cổng quota. Team-b đang dùng 400m trên trần 500m; pod thứ ba cần thêm 200m ⇒ 600m &gt; 500m ⇒ bị từ chối. Cập nhật dần kẹt, và <code>kubectl apply</code> vẫn "xanh" vì apply chỉ ghi Deployment.</p>
<p>Mô phỏng Node đọc CHÍNH hai tệp <code>rendered/team-b.yaml</code> (do bước trên dựng) và <code>apps/iot-ingest.yaml</code>, chạy quy tắc quota + LimitRange + cập nhật dần, rồi thử hai cách chữa:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo https://kubernetes.io/docs/concepts/policy/resource-quotas/ và /limit-range/ và /workloads/controllers/deployment/
Bỏ qua: bộ lập lịch/node (pod luôn "chạy được"), thời gian khởi động, pod đang Terminating, ReplicaSet thật (thay bằng vòng lặp tạo từng pod).

== A. labflow-web của team-a (hạn mức rộng)
   team-a: labflow-web replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=128Mi pods=1 requests.cpu=50m requests.memory=64Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=256Mi/2048Mi pods=2/10 requests.cpu=100m/1000m requests.memory=128Mi/1024Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 3 pod cùng tồn tại, requests.cpu cao nhất 150m

== B. iot-ingest của team-b với quota mặc định (500m CPU)
   team-b: iot-ingest replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/500m requests.memory=256Mi/512Mi
   cập nhật dần KẸT ở 0 pod mới / 2 pod cũ. Sự kiện FailedCreate: exceeded quota: team-quota, requested: requests.cpu=200m, used: requests.cpu=400m, limited: requests.cpu=500m

== C. iot-ingest, cách chữa 1: maxSurge=0, maxUnavailable=1 (không cần quota dư)
   team-b: iot-ingest replicas=2 maxSurge=0 maxUnavailable=1; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/500m requests.memory=256Mi/512Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 2 pod cùng tồn tại, requests.cpu cao nhất 400m

== D. iot-ingest, cách chữa 2: nâng requests.cpu lên 700m
   team-b-quota-nang: iot-ingest replicas=2 maxSurge=1 maxUnavailable=0; mỗi pod tốn limits.memory=256Mi pods=1 requests.cpu=200m requests.memory=128Mi
   triển khai lần đầu: 2/2 pod được tạo; quota đã dùng limits.memory=512Mi/1024Mi pods=2/6 requests.cpu=400m/700m requests.memory=256Mi/1024Mi
   cập nhật dần XONG: 2 pod mới, 0 pod cũ; cao điểm có 3 pod cùng tồn tại, requests.cpu cao nhất 600m
</div>
<p>Đây là MÔ PHỎNG: nó giữ đúng quy tắc của trang quota, limit-range và Deployment, nhưng bỏ qua bộ lập lịch, thời gian khởi động, pod đang Terminating và ReplicaSet thật (thay bằng vòng lặp tạo từng pod). Nó không phải output của <code>kubectl</code>.</p>
<p>Hai cách chữa, mỗi cách một giá: <strong>(C)</strong> đặt <code>maxSurge: 0</code>, <code>maxUnavailable: 1</code> — không cần quota dư nhưng lúc nào đó chỉ còn một bản sao phục vụ; <strong>(D)</strong> nâng quota lên 700m — tốn thêm "điện nước" nhưng cập nhật không giảm công suất. Chọn bằng câu hỏi: đội này chịu được thiếu một bản sao không, hay chịu được trả thêm hạn mức?</p>
<p>Lúc <strong>drain</strong> cũng tương tự: pod bị mời đi, ReplicaSet tạo pod thay thế ở worker khác. Theo trang quota, pod đang Terminating VẪN được tính vào quota; chỉ pod đã ở trạng thái kết thúc (Succeeded hoặc Failed) mới nhả quota. Nên có khoảnh khắc pod cũ đang tắt và pod thay thế đã được tạo, cả hai cùng bị đếm. Đừng tin suông: trong lúc drain ở máy bạn, mở cửa sổ thứ hai chạy <code>kubectl -n team-b describe resourcequota team-quota</code> và nhìn cột Used.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Quota "vừa khít" làm nâng cấp kẹt mà không có báo động.</strong> Trần đặt đúng bằng mức đang dùng thì mọi cập nhật dần và mọi drain cần pod thay thế đều va vào trần. Quy tắc tay: trần ≥ mức dùng bình thường + chi phí của maxSurge pod (hoặc các pod bị mời đi cùng lúc). Cách thấy sớm: <code>kubectl describe resourcequota</code> cột Used/Hard, và sự kiện <code>FailedCreate</code> trong <code>kubectl get events</code>.</p></div>
<p><strong>Cửa khoá phải có chìa:</strong> bộ khởi tạo tạo NetworkPolicy <code>default-deny-ingress</code> (<code>podSelector: {}</code>) trong team-a, nên mọi pod ở đó, kể cả <code>labflow-web</code>, không nhận kết nối vào cho tới khi có policy mở cửa. Vì vậy <code>apps/</code> có thêm <code>netpol-allow-web.yaml</code>, chỉ cho ingress TCP 8080 tới pod <code>app=labflow-web</code> (và không mở gì khác). Thiếu tệp này thì khách và bộ thăm dò của phần D đi vào NodePort 30080 sẽ bị chặn (tuỳ CNI có thực thi NetworkPolicy hay không, và đi qua node nào).</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-web-8080
  namespace: team-a
spec:
  podSelector:
    matchLabels: {app: labflow-web}
  policyTypes:
    - Ingress
  ingress:
    - ports:
        - protocol: TCP
          port: 8080</code></pre>
<p><strong>Chưa kiểm trên cụm thật:</strong> bài chỉ kiểm tệp bằng js-yaml (dòng <code>netpol-allow-web.yaml</code> trong output ở trên). Đường NodePort + NetworkPolicy phụ thuộc CNI của bạn; nếu probe ở phần D vẫn bị chặn, đọc <code>kubectl -n team-a describe networkpolicy</code> và xem tài liệu CNI về cách NodePort/nguồn gói được đối xử.</p>
<h4>Chạy thử từng bước (A) — trên cụm của bạn</h4>
<pre><code class="language-bash"># Chạy trên máy có kubectl trỏ tới cụm LabFlow (thư mục chứa ops/ và apps/)
# 1. tạo bộ khởi tạo cho hai đội (Namespace, quota, LimitRange, NetworkPolicy, RoleBinding)
kubectl apply -k ops/teams/team-a
kubectl apply -k ops/teams/team-b
# 2. ConfigMap chứa mã app (đúng tệp app/labflow-mini.mjs), rồi chạy hai ứng dụng
kubectl -n team-a create configmap labflow-src --from-file=server.mjs=app/labflow-mini.mjs
kubectl apply -f apps/labflow-web.yaml
# 2b. NetworkPolicy mở đúng cổng 8080 tới labflow-web (bộ khởi tạo đã chặn mọi ingress mặc định; thiếu bước này thì khách và bộ thăm dò đều bị chặn)
kubectl apply -f apps/netpol-allow-web.yaml
kubectl apply -f apps/iot-ingest.yaml
# 3. xem hạn mức đã dùng bao nhiêu
kubectl -n team-a describe resourcequota team-quota
kubectl -n team-b describe resourcequota team-quota
# 4. gây cập nhật dần ở team-b rồi đọc sự kiện
kubectl -n team-b rollout restart deployment/iot-ingest
kubectl -n team-b rollout status deployment/iot-ingest --timeout=60s
kubectl -n team-b get events --sort-by=.lastTimestamp | tail -n 8</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> bốn <code>apply -k</code>/<code>apply -f</code> in ra các dòng "created" (hoặc "configured" khi chạy lại); Deployment <code>labflow-web</code> của team-a lên hai pod Running và READY 1/1 sau khi readiness probe qua; <code>describe resourcequota</code> của team-b hiện Used requests.cpu bằng đúng hai lần 200m. Khi <code>rollout restart</code> ở team-b gặp quota 500m, <code>rollout status</code> hết thời gian chờ và <code>get events</code> có sự kiện <code>FailedCreate</code> kèm chữ "exceeded quota". <strong>Đạt khi:</strong> bạn tự gây được lỗi "exceeded quota" ở team-b, rồi chữa bằng MỘT trong hai cách (C hoặc D) và <code>rollout status</code> báo thành công.</p></div>
<h3>4. Phần B — Snapshot ra ngoài cụm: chụp thì dễ, "cất đúng chỗ và dùng được" mới là việc</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-2-snapshot">4.2</a>: script <code>etcd-backup.sh</code> chụp bằng <code>etcdctl snapshot save</code> (ba cờ chứng chỉ), kiểm bằng <code>etcdutl snapshot status</code>, nén, mã hoá, ghi checksum, xoay vòng, chạy bằng <code>etcd-snapshot.timer</code>; <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> dạy khôi phục bằng <code>etcdutl snapshot restore</code> vào thư mục MỚI. Ở đây ta không viết lại script. Ta nối nó vào nhịp vận hành: bản sao đi ra MÁY KHÁC, được kiểm ở đó, và có người diễn tập khôi phục.</p></div>
<p>Sổ cái gốc (etcd) trong két sắt của toà nhà: nếu két và bản sao nằm cùng một phòng, cháy phòng là mất cả hai. Nên có năm quy ước vận hành:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Bộ hẹn giờ nằm NGOÀI Kubernetes</div><div class="lz-nsub">Dùng systemd timer của hệ điều hành trên node control plane (như 4.2): nó không phải pod hay CronJob, nên không cần scheduler, controller hay apiserver của cụm còn sống mới chạy được (nó vẫn cần etcd trên node đó, vì etcd là thứ được chụp). Không dùng CronJob làm đường chính: khi cụm hỏng đúng lúc cần bản sao, CronJob cũng không còn ai chạy. CronJob chỉ nên là phương án phụ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Bản sao đi ra MÁY KHÁC</div><div class="lz-nsub">Gửi bản đã mã hoá + checksum sang một máy kho (đĩa khác, tốt nhất là chỗ khác hẳn). Quy tắc dân gian hay được trích "3-2-1": 3 bản, 2 loại lưu trữ, 1 bản ở nơi khác — coi là hướng nghĩ, không phải luật.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Kiểm Ở ĐẦU BÊN KIA</div><div class="lz-nsub">Checksum phải được kiểm trên máy kho: lỗi đường truyền hay đĩa chỉ lộ ra khi bạn kiểm bản ĐÃ tới nơi, không phải bản ở máy gửi.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Diễn tập trên máy kho</div><div class="lz-nsub">Giải mã, giải nén, <code>etcdutl snapshot status</code>, rồi <code>snapshot restore</code> vào thư mục tạm. Không đụng cụm thật. Bản sao chưa từng được khôi phục thử chỉ là hy vọng.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Ba con số cần canh</div><div class="lz-nsub">Tuổi bản MỚI NHẤT ở máy kho; ngày diễn tập khôi phục lần cuối; xu hướng kích thước (rớt đột ngột là nghi ngờ). Ngưỡng do đội tự đặt từ RPO — mức dữ liệu chịu mất.</div></div></div>
</div>
<p>Chạy THẬT để thấy tại sao phải kiểm ở đầu bên kia. Chương trình tạo một tệp giả 262144 byte ngẫu nhiên (máy soạn không có etcd nên KHÔNG phải snapshot thật), ghi checksum sha256, chép sang "ngoài cụm", rồi lật đúng một bit:</p>
<div class="out">1. tệp giả etcd-20261211T020000Z.db: 262144 byte, sha256 6086c063e706a21c…
2. kiểm bản chép ngoài cụm: etcd-20261211T020000Z.db: OK
3. đổi ĐÚNG MỘT bit của bản chép ngoài cụm (mô phỏng lỗi đường truyền/đĩa)
4. kiểm lại: etcd-20261211T020000Z.db: FAILED | shasum: WARNING: 1 computed checksum did NOT match (mã thoát 1)</div>
<p><strong>Giả định của bước kiểm trên máy kho:</strong> <code>sha256sum -c &lt;tên&gt;.sha256</code> chỉ chạy được khi tệp <code>.sha256</code> chứa TÊN tệp, không chứa đường dẫn. Script 4.2 sinh nó trong lúc đã <code>cd</code> vào thư mục chứa tệp nên đúng như vậy. Nếu tệp của bạn ghi <code>/var/backups/etcd/…</code> thì máy kho báo "No such file"; khi đó sinh lại bằng <code>(cd /var/backups/etcd &amp;&amp; sha256sum &lt;tên&gt; &gt; &lt;tên&gt;.sha256)</code>. Đừng dùng <code>--ignore-missing</code> để "cho qua": nó bỏ qua tệp không tìm thấy, nghĩa là có thể chẳng kiểm gì.</p>
<p>Một bit đổi là checksum lệch ngay — và nếu chỉ kiểm ở máy gửi thì bạn không bao giờ biết bản đến nơi đã hỏng. Nhớ là checksum chứng minh "giống bản gốc", không chứng minh bản gốc "khôi phục được": việc đó là của bước diễn tập.</p>
<p><strong>Kẻ xấu nhìn bản sao lưu thế nào?</strong> Snapshot etcd là bản chụp CẢ sổ cái, mà theo mặc định Secret nằm trong etcd không mã hoá (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-5-audit-ma-hoa">5.5</a>). Ai lấy được tệp snapshot đọc được mọi Secret trong cụm. Vì vậy 4.2 mã hoá bản sao và để mật khẩu giải mã ở chỗ khác; vận hành thì thêm: máy kho chỉ cho một tài khoản ghi, và chính tài khoản đó không xoá được bản cũ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Bản sao nằm cùng đĩa với /var/lib/etcd — "có sao lưu" nhưng đĩa chết là mất cả hai.</strong> Kho gần nhất phải là đĩa/máy khác. Bài tập kiểm: tắt máy cp1, hỏi "bản sao mới nhất còn lấy được không, và tuổi bao nhiêu?". Nếu câu trả lời cần bật lại cp1 thì bạn chưa có sao lưu ngoài cụm.</p></div>
<h4>Chạy thử từng bước (B) — trên máy ảo của bạn</h4>
<pre><code class="language-bash"># Trên cp1 (root). etcd-backup.sh là script ở bài 4.2; tệp lưu trong /var/backups/etcd.
sudo systemctl start etcd-snapshot.service
sudo systemctl list-timers etcd-snapshot.timer
ls -l /var/backups/etcd | tail -n 4
# Gửi bản mới nhất ra NGOÀI cụm (máy "kho" của bạn, ví dụ 10.0.0.20) rồi kiểm checksum ở đó.
# GIẢ ĐỊNH: tệp .sha256 do script 4.2 sinh chỉ chứa TÊN tệp (script cd vào thư mục rồi mới chạy sha256sum), không có đường dẫn /var/backups/….
# Kiểm trước: cat "$f.sha256" — nếu thấy đường dẫn tuyệt đối thì sinh lại: (cd /var/backups/etcd &amp;&amp; sha256sum "$(basename "$f")" &gt; "$f.sha256")
f=$(ls -1 /var/backups/etcd/etcd-*.db.gz.enc | sort | tail -n 1)
scp "$f" "$f.sha256" backup@10.0.0.20:/srv/etcd-backups/
ssh backup@10.0.0.20 "cd /srv/etcd-backups &amp;&amp; sha256sum -c $(basename "$f").sha256"
# Diễn tập khôi phục trên máy KHO (thư mục tạm, không đụng cụm thật): giải mã, giải nén, status, restore vào thư mục mới
cd /srv/etcd-backups
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "$(basename "$f")" | gunzip &gt; /tmp/drill.db
etcdutl snapshot status /tmp/drill.db --write-out=table
etcdutl snapshot restore /tmp/drill.db --data-dir /tmp/etcd-drill
ls /tmp/etcd-drill/member</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>systemctl list-timers</code> liệt kê <code>etcd-snapshot.timer</code> với cột NEXT (lần chạy sau) và LAST (lần vừa chạy); <code>ls</code> thấy tệp <code>.db.gz.enc</code> mới cùng tệp <code>.sha256</code>; trên máy kho <code>sha256sum -c</code> in <code>OK</code>; <code>etcdutl snapshot status</code> in bảng có HASH, REVISION, TOTAL KEYS, TOTAL SIZE; <code>ls /tmp/etcd-drill/member</code> có thư mục <code>snap</code> và <code>wal</code>. <strong>Đạt khi:</strong> một bản snapshot vừa chụp đã nằm trên máy kho, checksum OK, và restore vào thư mục tạm chạy hết không lỗi. Xoá <code>/tmp/etcd-drill</code> và <code>/tmp/drill.db</code> sau khi xong.</p></div>
<h3>5. Phần C — Cảnh báo chứng chỉ sắp hết hạn: biến "hạn" thành số mà hệ giám sát đọc được</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2</a>: chứng chỉ do kubeadm cấp hết hạn sau một năm (CA mặc định mười năm); <code>kubeadm certs check-expiration</code> là sổ hạn; <code>kubeadm certs renew all</code> rồi khởi động lại static pod; <code>kubeadm upgrade</code> tự gia hạn; kubelet tự xoay chứng chỉ client. 5.2 có script <code>08-kiem-han.sh</code> in "OK/CẢNH BÁO". Ở đây ta đi thêm một bước: <strong>xuất hạn thành số</strong> để hệ giám sát đã có (ví dụ Prometheus, bài <a href="/courses/observability-monitoring">observability-monitoring</a>) tự báo, thay vì chờ ai đó nhớ chạy script.</p></div>
<p>Chương trình <code>quet-han.mjs</code> quét <code>pki/**/*.crt</code> và các chứng chỉ NHÚNG trong <code>*.conf</code> (trường <code>client-certificate-data</code> — base64 của chứng chỉ; <code>admin.conf</code>, <code>scheduler.conf</code>, <code>controller-manager.conf</code> của kubeadm đều có), đọc ngày hết hạn bằng <code>openssl x509 -noout -enddate</code>, rồi in bảng và ghi một tệp <code>.prom</code> cho <em>textfile collector</em> của node_exporter (một thư mục chứa tệp <code>.prom</code>, node_exporter đọc và phát lại thành số liệu). Tên metric <code>cka_cert_expiry_seconds</code> là do bài tự đặt.</p>
<p>Để thấy đủ các mức, demo dựng một thư mục <code>pki</code> GIỐNG kubeadm (đúng tên tệp theo trang best-practices/certificates) bằng openssl 4.1.0 thật, nhưng ký chứng chỉ với hạn do bài tự chọn: hai chứng chỉ nhúng (một còn ít ngày, một đã hết hạn), một cái ở etcd còn 24 ngày. Đây KHÔNG phải kubeadm. Output của MỘT lần chạy ngày 11/12/2026 — ngày trong bảng sẽ khác ở máy bạn:</p>
<div class="out">MỨC                  CÒN (ngày)  HẾT HẠN                      CHỨNG CHỈ
ĐÃ HẾT HẠN                 -344  Jan  1 00:00:00 2026 GMT     controller-manager.conf (nhúng)
KHẨN (&lt;7 ngày)                6  Dec 16 20:44:41 2026 GMT     scheduler.conf (nhúng)
CẢNH BÁO (&lt;30 ngày)          24  Jan  3 20:44:41 2027 GMT     etcd/peer.crt
OK                           52  Jan 31 20:44:41 2027 GMT     front-proxy-client.crt
OK                          339  Nov 15 20:44:40 2027 GMT     apiserver.crt
OK                          340  Nov 15 20:44:41 2027 GMT     apiserver-kubelet-client.crt
OK                          340  Nov 15 20:44:41 2027 GMT     etcd/server.crt
OK                          340  Nov 15 20:44:41 2027 GMT     admin.conf (nhúng)
OK                         3649  Dec  7 20:44:40 2036 GMT     ca.crt
OK                         3649  Dec  7 20:44:40 2036 GMT     etcd/ca.crt

tổng cần xử lý: 3/10

== tệp cka_cert.prom (5 dòng đầu, định dạng văn bản Prometheus)
# HELP cka_cert_expiry_seconds Giây còn lại tới khi chứng chỉ hết hạn (âm = đã hết hạn)
# TYPE cka_cert_expiry_seconds gauge
cka_cert_expiry_seconds{name="controller-manager.conf"} -29709881
cka_cert_expiry_seconds{name="scheduler.conf"} 518400
cka_cert_expiry_seconds{name="etcd/peer.crt"} 2073600

== kiểm chéo: openssl x509 -checkend 2592000 (30 ngày) trên apiserver.crt và etcd/peer.crt
  apiserver.crt: mã thoát 0 (còn ≥ 30 ngày)
  etcd/peer.crt: mã thoát 1 (sẽ hết hạn trong 30 ngày)</div>
<p>Đọc bảng: đã hết hạn thì số giây ÂM; bảng sắp theo thời gian còn lại nên thứ cần xử lý nằm trên cùng. Dòng cuối là kiểm chéo bằng chính <code>openssl x509 -checkend 2592000</code> (mã thoát 1 nghĩa là sẽ hết hạn trong 30 ngày) — hai công cụ độc lập cho cùng một kết luận.</p>
<p>Luật cảnh báo kiểu Prometheus đọc số vừa xuất. Mô phỏng nhỏ dưới đây đọc CHÍNH tệp <code>canh-bao-han.yaml</code> bằng js-yaml và "chấm" từng luật trên tệp <code>.prom</code> vừa ghi (không phải Prometheus thật):</p>
<pre><code class="language-yaml"># Luật cảnh báo kiểu Prometheus cho số liệu cka_cert_expiry_seconds (do quet-han.mjs xuất qua node_exporter textfile collector).
groups:
  - name: cka-chung-chi-tren-dia
    rules:
      - alert: ChungChiClusterConDuoi30Ngay
        expr: cka_cert_expiry_seconds &lt; 30 * 86400
        for: 1h
        labels: {severity: warning}
        annotations:
          summary: "Chứng chỉ {{ $labels.name }} còn dưới 30 ngày"
      - alert: ChungChiClusterConDuoi7Ngay
        expr: cka_cert_expiry_seconds &lt; 7 * 86400
        labels: {severity: critical}
        annotations:
          summary: "Chứng chỉ {{ $labels.name }} còn dưới 7 ngày hoặc đã hết hạn"</code></pre>
<div class="out">MÔ PHỎNG (không phải Prometheus thật) — ý nghĩa luật theo https://prometheus.io/docs/prometheus/latest/configuration/alerting_rules/
đọc 2 luật từ canh-bao-han.yaml và 10 mẫu từ cka_cert.prom

ChungChiClusterConDuoi30Ngay [warning, for 1h] ngưỡng 2592000 giây:
   BẮN: controller-manager.conf (còn -344 ngày)
   BẮN: scheduler.conf (còn 6 ngày)
   BẮN: etcd/peer.crt (còn 24 ngày)
ChungChiClusterConDuoi7Ngay [critical, không for] ngưỡng 604800 giây:
   BẮN: controller-manager.conf (còn -344 ngày)
   BẮN: scheduler.conf (còn 6 ngày)</div>
<p>Hai tầng: <em>warning</em> trước 30 ngày (có thời gian lên lịch bảo trì), <em>critical</em> trước 7 ngày hoặc đã hết hạn (dừng việc khác). <code>for: 1h</code> chống báo ảo khi số liệu chớp nháy.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Tệp trên đĩa còn hạn không có nghĩa tiến trình đang dùng chứng chỉ còn hạn.</strong> Sau <code>kubeadm certs renew</code>, các static pod phải được khởi động lại thì mới nạp chứng chỉ mới (5.2 mục 6). Script quét ĐĨA báo OK nhưng tiến trình vẫn có thể đưa ra chứng chỉ cũ. Cách kiểm điểm đến thật: <code>openssl s_client -connect &lt;ip&gt;:6443 &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -enddate</code> hỏi thẳng cổng 6443 đang trình ra chứng chỉ nào.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gia hạn xong mà kubectl vẫn báo x509 expired.</strong> Sau <code>kubeadm certs renew all</code> (và khởi động lại static pod), <code>admin.conf</code> trên đĩa đã là chứng chỉ mới, nhưng <code>~/.kube/config</code> của bạn là BẢN CHÉP cũ nên kubectl vẫn đưa chứng chỉ hết hạn và báo <code>x509: certificate has expired</code> — đúng lúc bạn tưởng đã xong. Chép lại: <code>sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config</code> (rồi chown cho đúng người dùng). Hai điều đi kèm: <code>kubelet.conf</code> do kubelet TỰ xoay nên KHÔNG nằm trong <code>renew all</code> (đừng hoảng khi không thấy nó đổi), và kubeconfig của người khác hay máy khác chép từ <code>admin.conf</code> cũng phải cấp lại.</p></div>
<h4>Chạy thử từng bước (C) — trên máy ảo của bạn</h4>
<pre><code class="language-bash"># Trên cp1: xem sổ hạn của kubeadm, rồi quét thư mục pki bằng script ở bài 5.2 (08-kiem-han.sh)
sudo kubeadm certs check-expiration
sudo bash 08-kiem-han.sh /etc/kubernetes
# Xuất số liệu cho node_exporter (textfile collector). Thư mục đích do cấu hình node_exporter của bạn quyết định.
sudo node quet-han.mjs /etc/kubernetes /var/lib/node_exporter/textfile/cka_cert.prom
# Hỏi thẳng cổng 6443 đang trình chứng chỉ nào (so với ngày của apiserver.crt trên đĩa)
openssl s_client -connect 10.0.0.11:6443 &lt;/dev/null 2&gt;/dev/null | openssl x509 -noout -enddate
# CHỈ KHI bạn gia hạn (kubeadm certs renew all): khởi động lại static pod (5.2), RỒI chép admin.conf mới về kubeconfig, nếu không kubectl vẫn dùng chứng chỉ cũ
sudo kubeadm certs renew all
sudo cp -i /etc/kubernetes/admin.conf $HOME/.kube/config &amp;&amp; sudo chown "$(id -u):$(id -g)" $HOME/.kube/config
kubectl get nodes</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubeadm certs check-expiration</code> in hai bảng: chứng chỉ (EXPIRES, RESIDUAL TIME) và CA; script quét in dòng OK cho từng tệp; <code>quet-han.mjs</code> in bảng có cột MỨC và tạo tệp <code>.prom</code> mà <code>head</code> cho thấy dòng <code># TYPE cka_cert_expiry_seconds gauge</code>. Sau đó hỏi cổng thật: <code>openssl s_client -connect 10.0.0.11:6443</code> in ngày hết hạn của chứng chỉ apiserver đang được trình. Hai dòng cuối của tệp lệnh (<code>renew all</code> và chép <code>admin.conf</code>) chỉ chạy khi bạn THẬT SỰ gia hạn; sau đó <code>kubectl get nodes</code> phải chạy không lỗi x509. <strong>Đạt khi:</strong> ngày hết hạn của apiserver.crt trên đĩa trùng ngày trình ra ở cổng 6443, và bạn có đúng một dòng ghi vào sổ vận hành: "hạn gần nhất = … (ngày)".</p></div>
<h3>6. Phần D — Nâng cấp một bản minor khi app vẫn phục vụ: cái gì thật sự làm khách thấy lỗi?</h3>
<div class="callout ok"><p>↪ Đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a>: thứ tự nâng cấp (kubeadm → <code>upgrade plan</code> → <code>upgrade apply</code> trên control plane, rồi từng node: drain → kubelet → uncordon), kubeadm chỉ nâng từng bản minor một, PDB (hạn mức pod tối thiểu) quyết định drain được hay treo. Bài này không lặp các lệnh đó, mà hỏi: <strong>trong từng bước, khách gọi app có thấy gì không?</strong></p></div>
<p>Nhìn từ app, các bước nâng cấp không đáng sợ như nhau. Phân loại theo tầng:</p>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Control plane thay static pod (kubeadm upgrade apply)</span><span class="lz-v">apiserver có khoảnh khắc không trả lời. Pod đang chạy ở worker thường vẫn phục vụ vì kubelet và runtime lo; thứ tạm dừng là việc MỚI: triển khai, lập lịch, HPA. Khách gọi app thường không thấy.</span></div>
  <div class="lz-layer"><span class="lz-k">kubelet restart trên node</span><span class="lz-v">Khởi động lại kubelet không giết container đang chạy (container do runtime giữ). Khách thường không thấy; nhưng node báo trạng thái muộn vài chục giây.</span></div>
  <div class="lz-layer"><span class="lz-k">drain một worker</span><span class="lz-v">ĐÂY là chỗ khách có thể thấy lỗi: pod bị mời đi, tín hiệu tắt đến pod, đường dẫn của Service được cập nhật SONG SONG với việc tắt. Chết hay không tuỳ app có nhiều bản sao, readiness, tắt êm và PDB.</span></div>
  <div class="lz-layer"><span class="lz-k">CNI / kube-proxy được nâng cùng</span><span class="lz-v">Luật chuyển tiếp được dựng lại; có thể có khoảnh khắc ngắn rớt gói. Đo mới biết, đừng đoán.</span></div>
</div>
<p>Vì vậy phần lớn "gián đoạn khi nâng cấp" nằm ở <strong>drain</strong>, và nó có công thức phòng: <strong>≥ 2 bản sao</strong> trải ra nhiều node, <strong>readinessProbe</strong> để pod mới chỉ nhận khách khi sẵn sàng, <strong>tắt êm</strong> (SIGTERM → báo chưa sẵn sàng → phục vụ nốt rồi mới đóng, thường kèm <code>preStop</code> ngủ vài giây để tin "gỡ khỏi Service" kịp lan), và <strong>PDB</strong> để drain không mời đi quá nhiều pod cùng lúc.</p>
<h4>Một control plane hay ba?</h4>
<p>Với cụm LabFlow của 13.1 chỉ có MỘT control plane (cp1): lúc <code>kubeadm upgrade apply</code> thay static pod, apiserver tắt ngắn, nên <code>kubectl</code>, <code>rollout</code> và mọi việc ghi vào cụm dừng trong khoảnh khắc đó; pod ở worker vẫn phục vụ nên khách thường không thấy. Với cụm HA (ba control plane) thì chỉ control plane ĐẦU TIÊN chạy <code>upgrade apply</code>; hai cái còn lại cài kubeadm mới rồi chạy <code>sudo kubeadm upgrade node</code>, và vì luôn còn apiserver khác trả lời nên kubectl hầu như không gián đoạn.</p>
<h4>Bộ kiểm trước giờ G</h4>
<p>Trước khi gõ <code>kubeadm upgrade apply</code>, chạy một bộ kiểm làm đúng điều trên. Bộ này do bài viết (mô phỏng, không phải <code>kubeadm upgrade plan</code>: lệnh đó kiểm phía cụm, còn bộ này kiểm thêm phía ỨNG DỤNG, SAO LƯU và HẠN MỨC). Nó đọc CHÍNH hai tệp trạng thái <code>truoc-nang-cap-tot.yaml</code> và <code>truoc-nang-cap-hong.yaml</code> — trên cụm thật bạn điền từ <code>kubectl get</code>, sổ hạn và thư mục sao lưu:</p>
<div class="out">MÔ PHỎNG (không phải kubeadm thật) — quy tắc theo https://kubernetes.io/releases/version-skew-policy/ , /docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/ , /safely-drain-node/ , /resource-quotas/
Bỏ qua: đọc cụm thật, kiểm tra của kubeadm upgrade plan, etcd/CoreDNS/kube-proxy, bộ lập lịch (sức chứa chỉ tính CPU request).

== truoc-nang-cap-tot.yaml: 1.36.8 → 1.37.4
  [QUA ] một bản minor mỗi lần — 1.36.8 → 1.37.4: nhảy 1 bản minor
  [QUA ] kubelet trong dải cho phép sau khi nâng apiserver — mọi kubelet ≤ apiserver và cũ hơn tối đa 3 minor
  [QUA ] bản sao lưu ngoài cụm đủ tươi — bản mới nhất 30 phút tuổi, ngưỡng 60
  [QUA ] đã diễn tập khôi phục gần đây — lần cuối 22 ngày trước, ngưỡng 90
  [QUA ] sổ hạn chứng chỉ — chứng chỉ gần hết hạn nhất còn 51 ngày
  [QUA ] đã đọc ghi chú phát hành của add-on — mọi add-on đã xác nhận
  [QUA ] team-a/labflow-web: PDB — minAvailable=1 &lt; replicas=2
  [QUA ] team-b/iot-ingest: PDB — minAvailable=1 &lt; replicas=2
  [QUA ] team-a: quota còn chỗ cho 1 pod thay thế — CPU còn 900m (cần 50m), pod còn 8
  [QUA ] team-b: quota còn chỗ cho 1 pod thay thế — CPU còn 300m (cần 200m), pod còn 4
  [QUA ] drain w1: worker còn lại đủ chỗ — cần 250m, còn 1550m
  [QUA ] drain w2: worker còn lại đủ chỗ — cần 250m, còn 1500m
  KẾT LUẬN: ĐI — mọi mục đạt

== truoc-nang-cap-hong.yaml: 1.35.12 → 1.37.4
  [CHẶN] một bản minor mỗi lần — 1.35.12 → 1.37.4: nhảy 2 bản minor
  [QUA ] kubelet trong dải cho phép sau khi nâng apiserver — mọi kubelet ≤ apiserver và cũ hơn tối đa 3 minor
  [CHẶN] bản sao lưu ngoài cụm đủ tươi — bản mới nhất 1380 phút tuổi, ngưỡng 60
  [CANH] đã diễn tập khôi phục gần đây — lần cuối 194 ngày trước, ngưỡng 90
  [CANH] sổ hạn chứng chỉ — chứng chỉ gần hết hạn nhất còn 6 ngày
  [CHẶN] đã đọc ghi chú phát hành của add-on — chưa xác nhận: calico
  [QUA ] team-a/labflow-web: PDB — minAvailable=1 &lt; replicas=2
  [CANH] team-b/iot-ingest: số bản sao — replicas=1 — drain sẽ làm app gián đoạn
  [CHẶN] team-b/iot-ingest: PDB — minAvailable=1 ≥ replicas=1 ⇒ không pod nào được phép bị mời đi, drain sẽ treo
  [CANH] team-b/iot-ingest: readinessProbe — không có — pod mới nhận khách trước khi sẵn sàng
  [QUA ] team-a: quota còn chỗ cho 1 pod thay thế — CPU còn 900m (cần 50m), pod còn 8
  [CHẶN] team-b: quota còn chỗ cho 1 pod thay thế — CPU còn 100m (cần 200m), pod còn 4
  [QUA ] drain w1: worker còn lại đủ chỗ — cần 250m, còn 1550m
  [QUA ] drain w2: worker còn lại đủ chỗ — cần 50m, còn 1500m
  KẾT LUẬN: DỪNG — 5 mục chặn
</div>
<p>Bản "hỏng" cố ý gom nhiều lỗi thật hay gặp: nhảy hai bản minor (kubeadm không cho), bản sao lưu quá 23 giờ tuổi, add-on chưa đọc ghi chú phát hành, một ứng dụng có đúng một bản sao mà PDB đặt <code>minAvailable: 1</code> (drain sẽ treo vì không pod nào được phép đi), và quota không còn chỗ cho pod thay thế. Bản "tốt" đi qua cả 12 mục. Mục CHẶN thì dừng; mục CẢNH BÁO cần một người ký chấp nhận rủi ro và ghi vào sổ.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Chữa PDB treo bằng cách xoá PDB hoặc ép drain — để rồi mất app.</strong> <code>replicas: 1</code> kèm <code>minAvailable: 1</code> là mâu thuẫn: không pod nào được đi nhưng bạn đang cố drain. Cách chữa đúng là tăng bản sao lên 2 (hoặc chấp nhận gián đoạn có thông báo cho riêng app đó), không phải tắt chốt an toàn. Xem lại 3.3 mục PDB.</p></div>
<h3>7. Đo thời gian gián đoạn: bộ thăm dò, và bốn cách thay bản sao cho bốn kết quả</h3>
<p>"Không gián đoạn" là một câu có thể kiểm: gọi app đều đặn trong lúc nâng cấp, đếm yêu cầu lỗi, đo cửa sổ lỗi dài nhất. Bộ thăm dò <code>probe-lib.mjs</code> (dùng <code>fetch</code> của Node 22+) làm đúng việc đó:</p>
<pre><code class="language-javascript">// Bộ thăm dò: gọi URL đều đặn, ghi lại các "cửa sổ" thất bại liên tiếp. Dùng chung cho demo 05 và cho máy của bạn.
export async function probe({ url, durationMs, intervalMs = 50, timeoutMs = 500 }) {
  const t0 = Date.now(); let total = 0, fail = 0, cur = null; const windows = [];
  while (Date.now() - t0 &lt; durationMs) {
    const t = Date.now(); let ok = false;
    try { const r = await fetch(url, { signal: AbortSignal.timeout(timeoutMs) }); ok = r.status === 200; await r.arrayBuffer(); } catch { ok = false; }
    total++;
    if (!ok) { fail++; cur ??= { start: t - t0, end: Date.now() - t0 }; cur.end = Date.now() - t0; }
    else if (cur) { windows.push(cur); cur = null; }
    const rest = intervalMs - (Date.now() - t); if (rest &gt; 0) await new Promise((r) =&gt; setTimeout(r, rest));
  }
  if (cur) windows.push(cur);
  const longest = windows.reduce((m, w) =&gt; Math.max(m, w.end - w.start), 0);
  return { total, fail, windows, longest };
}</code></pre>
<p>App mẫu <code>labflow-mini.mjs</code> có <code>/healthz</code> (còn sống), <code>/readyz</code> (sẵn sàng nhận khách) và xử lý SIGTERM. Phần tắt êm — hai biến <code>DRAIN_MS</code> và <code>READYZ_503_ON_TERM</code> là của bài đặt tên:</p>
<pre><code class="language-javascript">process.on('SIGTERM', () =&gt; {
  ending = true;
  setTimeout(() =&gt; server.close(() =&gt; process.exit(0)), drainMs);
  setTimeout(() =&gt; process.exit(0), drainMs + 2000).unref(); // phòng treo
});</code></pre>
<p>Chạy THẬT, không cần cụm: chương trình bật server Node thật làm tiến trình con, một "Service" tự viết chia tải vòng tròn, rồi thay từng bản sao bằng <strong>SIGTERM thật</strong> trong lúc bộ thăm dò gọi mỗi 20 ms. Có hai độ trễ cố ý (thu nhỏ để chạy nhanh): bản mới sẵn sàng sau 400 ms, và tin "gỡ endpoint" lan sau 200 ms — giống thực tế, nơi Service được cập nhật song song với tín hiệu tắt. Đây KHÔNG phải Kubernetes và số đo là của MỘT lần chạy trên máy soạn (macOS arm64, Node 26.8.1) — máy bạn sẽ khác:</p>
<div class="out">KỊCH BẢN: thay từng bản sao của app khi có khách gọi đều (20 ms/lần). Một lần chạy; thời gian thu nhỏ (khởi động 400 ms, lan tin gỡ endpoint 200 ms) — máy bạn sẽ khác.

1. một bản sao, tắt ngay rồi bật bản mới
   yêu cầu: 58, thất bại: 24, cửa sổ lỗi dài nhất ≈ 490 ms
2. hai bản sao, thay lần lượt, tắt NGAY khi nhận SIGTERM
   yêu cầu: 80, thất bại: 10, cửa sổ lỗi dài nhất ≈ 173 ms
3. hai bản sao, thay lần lượt, còn phục vụ 400 ms sau SIGTERM và báo /readyz 503
   yêu cầu: 78, thất bại: 0, cửa sổ lỗi dài nhất ≈ 0 ms
4. hai bản sao, thay CÙNG LÚC (không PDB), tắt êm
   yêu cầu: 58, thất bại: 14, cửa sổ lỗi dài nhất ≈ 291 ms</div>
<p>Đọc kết quả từ trên xuống:</p>
<ul><li><strong>Kịch bản 1 — một bản sao:</strong> tắt rồi bật bản mới, cửa sổ lỗi bằng cỡ thời gian khởi động. Không có "chỗ khác" để đón khách.</li>
<li><strong>Kịch bản 2 — hai bản, thay lần lượt, tắt NGAY:</strong> lỗi ít hơn nhiều nhưng KHÔNG bằng 0. Server đóng cổng trước khi tin gỡ endpoint kịp lan, vài yêu cầu đi vào cổng đã đóng. Đây là cuộc đua kinh điển giữa SIGTERM và cập nhật Service.</li>
<li><strong>Kịch bản 3 — hai bản, lần lượt, phục vụ nốt rồi mới đóng và báo /readyz 503:</strong> không yêu cầu lỗi nào ở lần chạy này. Đó là công thức: thời gian "còn phục vụ sau SIGTERM" lớn hơn thời gian tin gỡ endpoint lan.</li>
<li><strong>Kịch bản 4 — hai bản, thay CÙNG LÚC:</strong> tắt êm cũng không cứu được, vì trong khoảng bản mới chưa sẵn sàng không còn endpoint nào. Đây đúng là việc PDB ngăn: không mời đi quá số cho phép.</li></ul>
<p>Mỗi lần chạy sẽ ra con số hơi khác (đo thời gian, nhiều tiến trình); quy luật bốn dòng trên thì không đổi. Nếu bạn thấy kịch bản 3 có lỗi ở máy mình, đó là dữ liệu: ghi lại và đo lại khi máy rảnh, vì máy bận làm trễ cả bộ thăm dò lẫn server.</p>
<h4>Đổi sang ngôn ngữ của cam kết dịch vụ</h4>
<p>Cam kết "99,9%" nghĩa là thời gian gián đoạn cho phép là 30 × 24 × 60 × 0,001 = 43,2 phút mỗi 30 ngày; "99,99%" là 4,32 phút mỗi 30 ngày. Con số gắn với cửa sổ 30 ngày: tháng 31 ngày hay cả năm sẽ ra số khác, nên luôn ghi kèm cửa sổ. Tự tính lại. Một lần nâng cấp mà cửa sổ lỗi dài nhất tính bằng giây thì tiêu rất ít ngân sách đó; một lần drain làm app chết cả phút thì tiêu đáng kể. Con số đo là chứng cứ bạn đưa ra ở buổi change request.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Đo từ trong cụm hoặc đo vào một node đang khởi động lại, rồi kết luận "không gián đoạn".</strong> Khách thật đi qua một địa chỉ ổn định. Nếu bạn thăm dò NodePort của chính node đang drain/khởi động lại kubelet, lỗi có thể do chính cái bạn đang đo. Thăm dò vào địa chỉ của một node KHÔNG bị đụng lúc đó (hoặc vào bộ cân bằng tải thật nếu có), và đo từ NGOÀI cụm, như khách.</p></div>
<p><strong>Về <code>preStop: sleep</code> trong <code>apps/labflow-web.yaml</code>:</strong> đó là hành động <code>sleep</code> do chính Kubernetes thực hiện (kubelet đếm giờ), KHÔNG phải lệnh <code>exec</code> chạy <code>/bin/sleep</code> trong container, nên image <code>node:22-alpine</code> không cần có shell hay tiện ích nào. Trường này xuất hiện ở bản alpha 1.29, beta bật sẵn từ 1.30 và GA từ 1.34; cụm của bài (1.36/1.37) có sẵn. Trên cụm cũ hơn 1.30 trường có thể bị từ chối lúc validate hoặc bị bỏ qua, khi đó dùng <code>exec: {command: ["sleep", "5"]}</code> với image có <code>sleep</code>.</p>
<p><strong>Cụm của bạn chỉ có cp1 làm control plane?</strong> Làm đúng như tệp lệnh dưới: <code>upgrade apply</code> chỉ trên cp1, apiserver tắt ngắn (kubectl treo vài giây thì cứ chờ). Lệnh ĐẦU TIÊN là snapshot ngay trước giờ G, để bộ kiểm "bản sao tươi" ở trên có nghĩa.</p>
<h4>Chạy thử từng bước (D) — nâng cấp và đo, trên máy ảo của bạn</h4>
<pre><code class="language-bash"># CỬA SỔ 1 (laptop của bạn): bộ thăm dò chạy 10 phút, mỗi 200 ms, vào NodePort của một node KHÔNG bị khởi động lại lúc đó
# (10.0.0.13 là w2; tới lượt nâng w2 thì dừng và chạy lại với 10.0.0.12 = w1. Đường NodePort này CHƯA được kiểm trên cụm thật.)
node probe.mjs http://10.0.0.13:30080/readyz 600 200 | tee do-nang-cap.txt
# CỬA SỔ 2 (cp1): nâng cấp theo đúng thứ tự bài 3.2 (đã đổi kho apt sang v1.37 trên MỌI node ở bước trước)
# Việc ĐẦU TIÊN: snapshot ngay trước giờ G, rồi xem tuổi bản mới nhất (bộ kiểm yêu cầu bản còn tươi)
sudo systemctl start etcd-snapshot.service
ls -lt /var/backups/etcd | head -n 3
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm
sudo kubeadm upgrade plan
sudo kubeadm upgrade apply v1.37.4
kubectl drain cp1 --ignore-daemonsets --delete-emptydir-data   # metrics-server của 13.1 dùng emptyDir / uses emptyDir
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet
kubectl uncordon cp1
# Cụm có control plane THỨ HAI, THỨ BA (HA): trên mỗi cái đó cài kubeadm mới rồi chạy "sudo kubeadm upgrade node" (KHÔNG chạy upgrade apply), sau đó drain/kubelet/uncordon như trên
# Mỗi worker (w1 rồi w2): thứ tự của bài 3.2 — kubeadm mới → upgrade node → drain → kubelet/kubectl mới → restart kubelet → uncordon
sudo apt-mark unhold kubeadm &amp;&amp; sudo apt-get install -y kubeadm='1.37.4-*' &amp;&amp; sudo apt-mark hold kubeadm   # (w1)
sudo kubeadm upgrade node                                                                                  # (w1)
kubectl drain w1 --ignore-daemonsets --delete-emptydir-data                                                # (cp1)
sudo apt-mark unhold kubelet kubectl &amp;&amp; sudo apt-get install -y kubelet='1.37.4-*' kubectl='1.37.4-*' &amp;&amp; sudo apt-mark hold kubelet kubectl   # (w1)
sudo systemctl daemon-reload &amp;&amp; sudo systemctl restart kubelet                                             # (w1)
kubectl uncordon w1                                                                                        # (cp1)</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> cửa sổ 1 in dòng kiểu <code>yêu cầu: …, thất bại: …, cửa sổ lỗi dài nhất: … ms</code> khi bộ thăm dò kết thúc; ở cửa sổ 2, <code>kubeadm upgrade plan</code> in bảng phiên bản có thể nâng, <code>upgrade apply</code> kết thúc bằng dòng báo thành công; sau mỗi <code>uncordon</code>, <code>kubectl get nodes</code> hiện VERSION của node đó là bản mới và STATUS Ready. Có thể có vài yêu cầu lỗi lúc drain — đó chính là thứ bạn đang đo. <strong>Đạt khi:</strong> cả ba node báo VERSION mới, pod của cả hai đội về Running, và bạn ghi vào sổ ba số: tổng yêu cầu, số lỗi, cửa sổ lỗi dài nhất (kèm giờ bắt đầu/kết thúc của từng bước nâng cấp).</p></div>
<h4>Mẫu phiếu ghi vào sổ vận hành</h4>
<pre><code class="language-text">Nâng cấp: labflow 1.36.8 -&gt; 1.37.4      Ngày: ____   Người làm: ____   Người duyệt: ____
Trước giờ G : bộ kiểm trước nâng cấp  [ ] ĐI  [ ] DỪNG   (đính kèm kết quả)
              snapshot ngoài cụm      tuổi ____ phút, checksum OK [ ]
Từng bước   : cp1 upgrade apply  ___:___  -&gt; ___:___    w1 drain..uncordon ___:___ -&gt; ___:___    w2 ...
Đo          : tổng yêu cầu ____   lỗi ____   cửa sổ lỗi dài nhất ____ ms   (thăm dò vào ____)
Sau giờ G   : kubectl get nodes (phiên bản)  [ ]   pod hai đội Running  [ ]   quota Used bình thường [ ]
Bất thường  : ____________________   Việc cần làm tiếp: ____________________</code></pre>
<h3>8. Sổ vận hành: cái gì làm khi nào, và ai nhận cảnh báo</h3>
<p>Bốn phần trên thành một lịch. Đây là GỢI Ý để đội tự chỉnh theo RPO, số cụm và quy định của khách hàng — không phải chuẩn bắt buộc:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">Hằng ngày (máy làm)</div><div class="lz-nsub">Timer chụp snapshot và gửi ra máy kho; quét hạn chứng chỉ ghi số liệu; cảnh báo tuổi bản sao mới nhất và hạn chứng chỉ gửi vào kênh trực.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Hằng tuần (người xem, 15 phút)</div><div class="lz-nsub">Đọc cảnh báo tuần; chạy bộ kiểm trước nâng cấp ở chế độ "chỉ xem"; xem quota Used/Hard của hai đội; ghi một dòng vào sổ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Hằng tháng</div><div class="lz-nsub">Diễn tập khôi phục snapshot trên máy kho (lenh/02); đọc ghi chú phát hành của bản vá mới; xem lại nhóm quyền cluster-admin.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi quý / khi có bản vá an ninh</div><div class="lz-nsub">Nâng bản vá trong cửa sổ bảo trì, có phiếu thay đổi; đo gián đoạn và dán vào sổ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Mỗi bản minor (khoảng một năm một nhóm bản vá)</div><div class="lz-nsub">Kế hoạch nâng minor: bộ kiểm trước giờ G, snapshot ngay trước giờ G, nâng từng node, đo, nghiệm thu, cập nhật bản vẽ trong Git. Lịch chi tiết ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4</a>.</div></div></div>
</div>
<p>Vì sao nhắc "khoảng một năm": theo chính sách phát hành, từ bản 1.19 mỗi bản minor được vá khoảng một năm và dự án duy trì ba nhánh mới nhất (lúc soạn: 1.37, 1.36, 1.35). Cụm bạn không nâng thì sau cỡ một năm sẽ ngồi trên nhánh hết được vá.</p>
<h3>9. Nếu… thì sao, và sự cố thật</h3>
<ul><li><strong>Nếu snapshot tốt nhưng cụm hỏng giữa lúc nâng cấp?</strong> Dừng ở bước hiện tại, đọc log, chưa khôi phục vội. Khôi phục etcd là phương án cuối vì mất mọi thay đổi sau snapshot; đường đi ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a> và diễn tập ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>. Nhờ bước 4 bạn biết snapshot ngay trước giờ G nằm ở đâu.</li>
<li><strong>Nếu quota đủ mà pod vẫn Pending khi drain?</strong> Quota là trần, không phải chỗ trống: có thể hết CPU thật ở worker còn lại (8.1 mục 8). Bộ kiểm mục 6 có dòng "worker còn lại đủ chỗ" để thấy trước.</li>
<li><strong>Nếu chứng chỉ hết hạn đúng ngày nâng cấp?</strong> <code>kubeadm upgrade</code> gia hạn các chứng chỉ trên đĩa, nhưng đừng coi đó là kế hoạch: cảnh báo 30 ngày là để bạn KHÔNG phải gộp hai rủi ro vào cùng một đêm.</li>
<li><strong>Nếu cụm chỉ có MỘT control plane (như LabFlow ở 13.1) hay có ba (HA)?</strong> Với một control plane, lúc <code>kubeadm upgrade apply</code> apiserver tắt ngắn: kubectl và <code>rollout</code> dừng trong khoảnh khắc đó, pod ở worker vẫn phục vụ. Với HA, chỉ control plane đầu tiên chạy <code>upgrade apply</code>, các cái còn lại chạy <code>sudo kubeadm upgrade node</code> và luôn còn một apiserver trả lời.</li>
<li><strong>Nếu bản sao nằm đúng cp1 mà cp1 mất đĩa?</strong> Mất cả hai, đúng như bẫy ở mục 4.</li></ul>
<p><strong>Sự cố thật, đúng mức đã kiểm:</strong></p>
<ul><li><strong>Reddit, 14/03/2023 ("Pi-Day"):</strong> sau khi nâng cụm từ 1.23 lên 1.24, nhãn <code>node-role.kubernetes.io/master</code> bị bỏ, mà cấu hình Calico dựa vào nhãn đó nên chọn sai node. (Bài chỉ nêu đúng mức đã kiểm; cơ chế bên trong Calico dẫn tới hậu quả cụ thể thì bài không khẳng định.) Bài học cho vận hành: đọc ghi chú phát hành của MỖI add-on trước giờ G (mục "đã đọc ghi chú add-on" trong bộ kiểm), và nâng ở cụm thử trước.</li>
<li><strong>Datadog, 08/03/2023:</strong> một bản vá của systemd ảnh hưởng route do Cilium quản lý. Bài học: nâng cấp hệ điều hành của node cũng là thay đổi cần cửa sổ bảo trì và đo, không chỉ nâng Kubernetes.</li>
<li><strong>Chứng chỉ cụm hết hạn sau một năm:</strong> chuyện kinh điển — kubectl báo lỗi x509, nhiều kết nối nội bộ đứt cùng lúc vì các chứng chỉ thường cấp cùng ngày. Cảnh báo ở mục 5 chính là cách phòng.</li>
<li><strong>Webhook admission chết (theo tài liệu):</strong> nếu một webhook có <code>failurePolicy: Fail</code> mà dịch vụ của nó không trả lời, mọi lần tạo pod trong phạm vi đó bị từ chối. Trước khi nâng cấp, liệt kê webhook và biết cái nào chặn đường tạo pod thay thế khi drain.</li></ul>
<div class="callout ok"><p>Danh mục câu chuyện nâng cấp, mạng, chứng chỉ ở <a href="https://k8s.af/" target="_blank" rel="noopener">k8s.af</a> — đọc đủ để nhận ra mẫu chung: hầu hết đều là thay đổi nhỏ mà không ai kiểm hậu quả bên cạnh.</p></div>
<h3>10. Ở công ty làm thế nào</h3>
<ul><li><strong>Cụm tự host (ngân hàng, khách hàng doanh nghiệp):</strong> bản vẽ kubeadm nằm trong Git; mọi thay đổi vào control plane đi qua phiếu thay đổi (change request) có người duyệt, cửa sổ bảo trì và kế hoạch lùi; nâng cấp theo lịch vì mỗi bản minor chỉ được vá khoảng một năm; sao lưu etcd tự động ra ngoài cụm và DIỄN TẬP khôi phục định kỳ; cảnh báo chứng chỉ vào kênh trực; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp được ghi lại; có runbook cho node NotReady.</li>
<li><strong>Cụm managed (EKS/GKE/AKS):</strong> nhà cung cấp lo control plane và etcd, nhưng đội vẫn lo quota, PDB, add-on, nâng cấp node, và đo gián đoạn của ứng dụng. Phần "bốn việc" của bài này giảm còn quota, kiểm trước nâng cấp và đo.</li>
<li><strong>Intern DevOps tuần đầu:</strong> bạn thường được giao đọc runbook, chạy bộ kiểm chỉ-đọc, điền sổ, xem bảng giám sát lúc đội chính nâng cấp. Biết đọc dòng "exceeded quota" hay "FailedCreate" trong sự kiện đã là một năng lực thật.</li></ul>
<h3>11. Với cuongthai.com thì sao, và khi nào mới đáng làm vậy</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, deploy bằng một script chạy tay, không có cụm. Việc tương đương ở đó: "chia chỗ" là giới hạn tài nguyên của từng container; "bản sao sổ cái" là sao lưu PostgreSQL ra nơi khác (nếu bạn chưa có thì đó là việc cần làm TRƯỚC mọi thứ trong bài này); "chứng chỉ hết hạn" là chứng chỉ TLS của reverse proxy cần tự gia hạn; "nâng cấp" là tráo container mới bằng script. Lần cập nhật nhầm ngày 18/08/2026 làm API trả 502 khoảng bảy phút đúng là một cửa sổ lỗi — và bộ thăm dò của bài này đo nó được: "build xanh, tráo xanh" chưa chứng minh app phục vụ được.</p>
<p>Khi nào đáng dùng cơ chế của bài? Khi có nhiều đội dùng chung hạ tầng (quota), khi gián đoạn một lần nâng cấp phải được chứng minh bằng số với khách hàng, khi có điều khoản sao lưu/khôi phục phải diễn tập. Một người, một VPS, vài container: một script có bước kiểm sau deploy và một bản sao cơ sở dữ liệu ngoài máy thường là đủ và rẻ hơn nhiều so với tự quản trị cụm.</p>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thật)</h3>
<p><strong>Đề (gợi ý 12 phút).</strong> Namespace <code>team-b</code> đã có quota <code>team-quota</code> (requests.cpu 500m). Deployment <code>iot-ingest</code> có 2 bản sao, mỗi pod xin 200m CPU, và <code>rollout restart</code> bị kẹt. (1) Tìm nguyên nhân bằng lệnh. (2) Chữa bằng cách nâng requests.cpu của quota lên 700m — KHÔNG tạo quota thứ hai. (3) Chứng minh rollout xong. (4) Tạo PodDisruptionBudget cho <code>labflow-web</code> ở <code>team-a</code> với <code>minAvailable: 1</code>.</p>
<p><strong>Lời giải từng lệnh:</strong></p>
<pre><code class="language-bash">kubectl -n team-b get events --sort-by=.lastTimestamp | tail -n 5     # thấy FailedCreate ... exceeded quota
kubectl -n team-b describe resourcequota team-quota                   # Used requests.cpu 400m / Hard 500m
kubectl -n team-b patch resourcequota team-quota --type merge -p '{"spec":{"hard":{"requests.cpu":"700m"}}}'
kubectl -n team-b rollout status deployment/iot-ingest --timeout=90s
kubectl -n team-a create poddisruptionbudget labflow-web --selector=app=labflow-web --min-available=1</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> lệnh đầu in sự kiện có chữ <code>exceeded quota</code>; <code>describe</code> hiện Used requests.cpu 400m trên Hard 500m; sau <code>patch</code> in <code>resourcequota/team-quota patched</code>; <code>rollout status</code> kết thúc bằng "successfully rolled out"; lệnh cuối in <code>poddisruptionbudget.policy/labflow-web created</code>. <strong>Đạt khi:</strong> chỉ còn MỘT ResourceQuota trong <code>team-b</code> (kiểm bằng <code>kubectl -n team-b get resourcequota</code>) và rollout báo thành công.</p></div>
<p>Manifest cho lệnh <code>create quota</code> / <code>create poddisruptionbudget</code> đã được sinh thật ở mục 3 (kubectl <code>--dry-run=client -o yaml</code>). Lưu ý: <code>create quota</code> sinh một quota MỚI; nếu namespace đã có <code>team-quota</code>, hai quota cùng áp và pod phải qua cả hai — quota chặt hơn thắng. Vì thế đề yêu cầu <code>patch</code> quota cũ.</p>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<ol><li><strong>(Intern/fresher) "Nâng cấp cụm Kubernetes mà app không gián đoạn thì làm thế nào?"</strong><br>Mẫu: Nâng control plane trước rồi từng worker; mỗi worker drain → nâng kubelet → uncordon. App cần ít nhất hai bản sao trải ra nhiều node, readinessProbe, tắt êm khi nhận SIGTERM và PDB. Trước đó snapshot etcd. Đào sâu: "Vì sao hai bản sao vẫn có thể lỗi?" — vì SIGTERM và việc gỡ khỏi Service diễn ra song song nên cần phục vụ nốt sau tín hiệu tắt. Lỗi hay gặp: chỉ nói "drain rồi nâng" mà không nói app cần gì; hoặc quên backup.</li>
<li><strong>(Intern/fresher) "Sao lưu etcd để ở đâu, kiểm thế nào?"</strong><br>Mẫu: Ở máy khác, đã mã hoá, có checksum kiểm ở máy nhận, và có diễn tập khôi phục. Đào sâu: "Vì sao mã hoá?" — snapshot chứa mọi Secret. Lỗi: để cùng đĩa với etcd, hoặc chỉ kiểm tệp tồn tại mà chưa khôi phục thử.</li>
<li><strong>(1–2 năm) "Rollout restart kẹt, apply vẫn xanh. Khả năng nào?"</strong><br>Mẫu: Kiểm sự kiện FailedCreate: quota hết chỗ cho pod surge; hoặc ảnh không kéo được; hoặc PDB/tài nguyên. Với quota: tăng trần, hoặc đặt maxSurge 0 và maxUnavailable 1. Đào sâu: "Hai cách chữa đánh đổi gì?" — thêm chi phí hay giảm công suất. Lỗi: tạo quota thứ hai (hai quota cùng áp) hoặc xoá quota.</li>
<li><strong>(3+ năm) "Thiết kế quy trình vận hành cho ba mươi cụm tự host."</strong><br>Mẫu: Bản vẽ trong Git; tự động hoá sao lưu, quét hạn, bộ kiểm trước nâng cấp dùng chung; nâng theo đợt từ cụm thử tới cụm quan trọng; chỉ số gián đoạn được đo và lưu; phiếu thay đổi; diễn tập định kỳ; cân nhắc managed cho cụm ít đặc thù. Đào sâu: "Làm sao biết bản sao của cụm số 17 còn khôi phục được?" — diễn tập luân phiên có lịch và kết quả ghi lại. Lỗi: coi "job sao lưu chạy xanh" là bằng chứng khôi phục được.</li></ol>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol><li>Trong thư mục bài, chạy bộ demo thật: <code>node 02-quota-khi-cap-nhat.mjs</code>, <code>node 06-kiem-truoc-nang-cap.mjs</code>, <code>node 05-do-gian-doan.mjs</code> (từ thư mục gốc của khoá, tệp nằm trong <code>chay/cka-13-2-van-hanh/</code>; cần Node 22+ và kubectl cho 01).</li>
<li>Sửa <code>truoc-nang-cap-hong.yaml</code> từng mục cho tới khi KẾT LUẬN là ĐI; ghi mục nào bạn sửa trước và vì sao.</li>
<li>Trong <code>05-do-gian-doan.mjs</code>, đổi <code>DRAIN_MS</code> của kịch bản 3 thành 100 (nhỏ hơn 200 ms lan tin) rồi chạy lại: số lỗi có quay lại không?</li>
<li>🛠 Mốc dự án 13.2: trên cụm LabFlow của bạn, dán vào <code>runbook/van-hanh.md</code> (a) kết quả <code>kubectl describe resourcequota</code> hai đội, (b) tuổi bản sao mới nhất ở máy kho + ngày diễn tập, (c) bảng hạn chứng chỉ, (d) phiếu nâng cấp đã điền ba số đo.</li></ol>
<p><strong>Đạt khi:</strong> bước 3 cho ra số lỗi khác kịch bản 3 gốc và bạn giải thích được vì sao; sổ vận hành có đủ bốn mục (a)–(d).</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">ResourceQuota (hạn mức tài nguyên)</span><span class="v">trần tổng cho một namespace; không đặt chỗ trước.</span></div>
  <div class="kv"><span class="k">maxSurge / maxUnavailable (số pod vượt / vắng cho phép)</span><span class="v">giới hạn của cập nhật dần: được tạo thêm bao nhiêu, được thiếu bao nhiêu.</span></div>
  <div class="kv"><span class="k">PDB — PodDisruptionBudget (hạn mức pod tối thiểu)</span><span class="v">số pod phải còn lại khi bị mời đi có kế hoạch như drain.</span></div>
  <div class="kv"><span class="k">Snapshot etcd (bản chụp sổ cái)</span><span class="v">tệp chụp toàn bộ dữ liệu etcd tại một thời điểm.</span></div>
  <div class="kv"><span class="k">RPO — Recovery Point Objective (mức dữ liệu chịu mất)</span><span class="v">khoảng thời gian dữ liệu có thể mất, quyết định tần suất sao lưu.</span></div>
  <div class="kv"><span class="k">Textfile collector</span><span class="v">chế độ của node_exporter đọc tệp .prom trong một thư mục rồi phát lại thành số liệu.</span></div>
  <div class="kv"><span class="k">Readiness probe (kiểm tra sẵn sàng)</span><span class="v">phép thử quyết định pod có được nhận khách hay không.</span></div>
  <div class="kv"><span class="k">Change request (phiếu thay đổi)</span><span class="v">thủ tục xin duyệt trước khi động vào hệ thống thật.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Vận hành là một nhịp: chia chỗ, sao lưu, canh hạn, kiểm trước giờ G, nâng cấp và ĐO.</li>
<li>Quota phải chừa chỗ cho pod thay thế, nếu không cập nhật dần và drain kẹt mà apply vẫn xanh.</li>
<li>Bản sao etcd phải ra máy khác, kiểm checksum ở đầu nhận và được diễn tập khôi phục.</li>
<li>Xuất hạn chứng chỉ thành số cho hệ giám sát, và kiểm cả điểm đến thật bằng s_client.</li>
<li>Gián đoạn khi nâng cấp chủ yếu nằm ở drain: hai bản sao, readiness, tắt êm, PDB.</li>
<li>Không đo thì không có bằng chứng: ghi tổng yêu cầu, số lỗi và cửa sổ lỗi dài nhất vào sổ.</li></ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Trang chính thức về thứ tự nâng cấp control plane và node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/safely-drain-node/" target="_blank" rel="noopener">
  <span class="lc-ico">🧹</span>
  <span class="lc-body"><span class="lc-title">Safely Drain a Node</span><span class="lc-sub">Drain, eviction và PodDisruptionBudget theo tài liệu chính thức.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/policy/resource-quotas/" target="_blank" rel="noopener">
  <span class="lc-ico">📏</span>
  <span class="lc-body"><span class="lc-title">Resource Quotas</span><span class="lc-sub">Cách quota đếm tài nguyên và từ chối pod.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/configure-upgrade-etcd/" target="_blank" rel="noopener">
  <span class="lc-ico">🗄</span>
  <span class="lc-body"><span class="lc-title">Operating etcd clusters for Kubernetes</span><span class="lc-sub">Snapshot và khôi phục etcd bằng etcdctl/etcdutl.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">🔐</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn chứng chỉ, check-expiration và gia hạn.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">🧭</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Thành phần nào được lệch bao nhiêu bản minor.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">📚</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories</span><span class="lc-sub">Danh mục sự cố thật, gồm các vụ nâng cấp và mạng.</span></span>
</a>
<p>Đọc thêm trong web: <a href="/courses/kubernetes">khoá kubernetes</a>, <a href="/courses/observability-monitoring">observability-monitoring</a> (nơi đặt cảnh báo), <a href="/courses/deploy-vps">deploy-vps</a> (cách cuongthai.com chạy hôm nay). Kế tiếp: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 Ngày diễn tập</a>.</p>
</div>
`,
    },
    {
      title: "13.3 — Game day: break the control plane, the network and a node — then fix them against the clock|||13.3 — Ngày diễn tập: phá control plane, mạng và một node — rồi sửa trong giới hạn thời gian",
      slug: "cka-13-3-dien-tap-su-co",
      type: "LESSON",
      isFreePreview: true,
      description: "Ngày diễn tập sự cố trên cụm LabFlow: thẻ kịch bản có hoàn tác và bộ kiểm an toàn, bốn lượt phá–sửa (apiserver, mạng egress, kubelet, etcd rỗng) theo đồng hồ, bảng chọn đường cứu, chấm điểm và postmortem không đổ lỗi — có mô phỏng Node, openssl và kubectl client chạy thật.",
      // tiêu đề Gemini đề xuất (chưa dùng): 13.3 — Game day: break the control plane, the network and a node, then fix them against the clock|||13.3 — Ngày diễn tập: phá control plane, mạng và một node rồi sửa theo đồng hồ
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.3 · Final project — Game day</span>
<h2>Break things on purpose, safely, to learn that you can fix them: four scenarios (control plane, network, node, etcd), a breaker and a fixer, a running clock, then a blameless postmortem</h2>
<p class="lead">The LabFlow cluster is built (13.1) and has an operating rhythm (13.2). One question is left, and it is the hardest: when it breaks FOR REAL, can you fix it within the time, or do you only know how once you have read the answer? This lesson turns that question into a day of practice: write scenario cards with an undo, break one thing at a time inside safety rules, fix against a clock, score with numbers, and finish with a postmortem that asks "how did the system let this happen" instead of "whose fault was it". When you finish you own a game day you can run again, and a story to tell in an interview.</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-13-3-dien-tap-su-co/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-13-3-dien-tap-su-co/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1 (the debugging tree from symptom to component)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 (broken static pod manifests, crictl, the dependency ladder kubelet → etcd → apiserver)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 (broken networking, rung by rung)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 (NotReady nodes)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 (etcdutl snapshot restore into a new directory)</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 (a drill for losing the control plane, measuring real recovery time)</a>. This lesson does NOT re-teach how to diagnose each fault. It adds four things no other lesson has: (1) scenario cards with an undo command and a safety checker, (2) how to practise ALONE with a "sealed envelope", (3) a table for choosing the rescue path — fix in place, re-apply from Git, or restore etcd, (4) scoring and a blameless postmortem, with a form checker.</p></div>
<h3>1. The picture: a building's fire drill — with a script, an exit and a clock</h3>
<p>Every building has fire extinguishers. A building that knows how to fight a fire has rehearsed it: the management announces the time, picks a floor, releases fake smoke, starts a stopwatch and watches who leaves by which door and how long it takes. Above all, somebody always holds the key that switches the fake smoke off, and nobody rehearses on a floor with sleeping guests. A <strong>game day</strong> on a Kubernetes cluster is the same: you deliberately break ONE thing, on a plan, on a cluster with no real customers, then practise fixing it within a time limit.</p>
<p>Why do it when lessons 10.x already taught debugging? Because knowing how and doing it under pressure are different things. The CKA exam is a clock-driven task (the real one is 2 hours, hands-on on the command line); a real on-call shift adds a person asking "is it done yet". A game day gives you three things a book cannot: the time you really lose, the places you really get stuck, and the commands you forget the moment someone is watching.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Step 1</span><span class="lz-t">Green first</span><span class="lz-d">Break only when the 13.1 acceptance script is green and a fresh snapshot sits off the cluster. Breaking an already broken cluster means you cannot tell which fault is whose.</span></div>
  <div class="lz-step"><span class="lz-k">Step 2</span><span class="lz-t">Scenario card</span><span class="lz-d">Each scenario is a card: break commands, undo commands, expected symptoms, time limit, emergency-stop conditions. The card must pass a checker.</span></div>
  <div class="lz-step"><span class="lz-k">Step 3</span><span class="lz-t">Break one thing</span><span class="lz-d">The breaker runs exactly the commands on the card and notes the time. One scenario at a time, one target.</span></div>
  <div class="lz-step"><span class="lz-k">Step 4</span><span class="lz-t">Fix against the clock</span><span class="lz-d">The fixer detects, states a hypothesis, fixes, then ACCEPTS. A scribe records every timestamp.</span></div>
  <div class="lz-step"><span class="lz-k">Step 5</span><span class="lz-t">Back to green</span><span class="lz-d">When the round ends (done or out of time) the cluster is returned to green, by fixing it or by the undo commands on the card.</span></div>
  <div class="lz-step"><span class="lz-k">Step 6</span><span class="lz-t">Postmortem</span><span class="lz-d">Write it the same day: timeline, the SYSTEM's root cause, what went well, actions with an owner and a due date.</span></div>
</div>
<p>For an Intern DevOps on an outsourcing project: in your first week you will almost certainly not be the person holding the break switch or rescuing the customer's cluster. The real task you get is <strong>scribe</strong> in a drill or an incident: record exact times, run the acceptance script, draft the postmortem. Doing that role well is the fastest way to be trusted with heavier work, and this lesson practises all four roles.</p>
<h3>2. Breaker, fixer, scribe, facilitator — and how to practise alone</h3>
<p>A full game day has four roles. Each role has one thing it must NOT do, and that ban is the important part:</p>
<table><thead><tr><th>Role</th><th>Job</th><th>Must NOT</th></tr></thead><tbody>
<tr><td>Breaker</td><td>Picks the card, runs the break commands, holds the undo commands, watches and gives hints by tier when asked</td><td>Fix on the fixer's behalf, reveal the card, or break more than the card says</td></tr>
<tr><td>Fixer</td><td>Detects, states a hypothesis BEFORE fixing, fixes, accepts</td><td>Look at the card; skip the acceptance step</td></tr>
<tr><td>Scribe</td><td>Records every timestamp: break, detection, hypothesis, fix, acceptance, hint tiers used</td><td>Help fix — the clock is only accurate when the scribe's hands are free</td></tr>
<tr><td>Facilitator</td><td>Keeps the clock, decides on an emergency stop, runs the undo when needed, opens and closes rounds</td><td>Point the fixer to the answer; only decides stop or continue</td></tr>
</tbody></table>
<p>On a real project there is one more rule: <strong>the breaker is not the person responsible for that cluster</strong>, or at least a second person reviews the card. The reason is the same as code review: whoever writes the card tends to miss the consequences of their own commands.</p>
<h4>When you are alone: the sealed envelope</h4>
<p>Studying alone, breaking it yourself means you already know the answer, so it is no longer a drill. There are two different tools, and you must be clear which solves which problem. <strong>Commit then reveal</strong> only solves <em>changing your mind</em>: you write down the order of scenarios, shuffle it randomly, give each round one line <code>id|nonce</code>, store and publish the SHA-256 HASH of that line first, and later open the original line so anyone can recompute it and check that you did not change your mind midway (for example, noticing round 2 turned out harder and telling yourself "I must have meant to pick the easy one"). It <strong>does not hide the answer</strong>: you generated the id and nonce yourself, and whoever runs <code>04-phong-bi.mjs</code> sees them in plain sight; even if only the hash were printed, you are still the one who knows the data. To truly hide the answer you must separate the person who knows from the person who fixes: let a script run the next round's break command without printing the id (for example the id is only written to a file you promise not to open until the fix is done), or, more sensibly if you have a study partner, swap roles and hand each other sealed cards.</p>
<p>Three terms you will meet in the code. <strong>SHA-256</strong> is a hash function: it turns any string into a fixed 64 hexadecimal characters, changing one letter gives a completely different result, and it cannot be reversed. A <strong>nonce</strong> (number used once) is a random string appended to the id before hashing. Why it is needed: the id has only 4 possible values (S1–S4), so a bare hash is reversed instantly, since anyone can hash all four and compare; a 128-bit nonce makes that search impossible. A <strong>PRNG</strong> (pseudo-random number generator) produces a number sequence from a formula and a seed: the same seed gives exactly the same sequence.</p>
<p>The next step really runs, with <code>node:crypto</code>. The random generator seed is fixed only so you can re-run and get exactly the lines below; for a real drill use <code>crypto.randomBytes</code>. Scenario S4 (etcd) is always last because it wrecks the whole ledger.</p>
<pre><code class="language-javascript">// "Phong bì niêm phong" cho người tự diễn tập một mình: cam kết (commit) rồi mở (reveal). Chạy thật bằng node:crypto.
// LƯU Ý: commit–reveal chỉ chứng minh "không đổi ý"; người chạy mã này vẫn thấy id và nonce trong biến, nên đáp án KHÔNG bị giấu.
import { createHash } from 'node:crypto';
const sha = (s) =&gt; createHash('sha256').update(s).digest('hex');
// PRNG có hạt giống cố định CHỈ để bạn chạy lại ra đúng output này; khi diễn tập thật dùng crypto.randomBytes
function mulberry32(a) { return () =&gt; { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a); t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t; return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296; }; }
const rnd = mulberry32(20261211);
const ds = ['S1', 'S2', 'S3'];
for (let i = ds.length - 1; i &gt; 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
const thuTu = [...ds, 'S4']; // S4 phá cả sổ cái nên luôn ở cuối ngày
console.log('Người phá xáo thứ tự, rồi viết ra MỘT dòng cam kết cho mỗi lượt (id|nonce). Công bố băm trước, mở sau.');
const hex32 = () =&gt; Math.floor(rnd() * 2 ** 32).toString(16).padStart(8, '0');
const nonce = thuTu.map(() =&gt; hex32() + hex32() + hex32() + hex32()); // 128 bit: đủ dài để không ai dò ngược từ băm
const phong = thuTu.map((id, i) =&gt; ({ luot: i + 1, id, nonce: nonce[i], cam_ket: sha(&#96;&#36;{id}|&#36;{nonce[i]}&#96;) }));
for (const p of phong) console.log(&#96;lượt &#36;{p.luot}: cam kết &#36;{p.cam_ket.slice(0, 24)}…&#96;);
console.log('&#92;nHết ngày, người phá mở phong bì; người sửa tự tính lại để chắc không ai đổi ý giữa chừng:');
for (const p of phong) console.log(&#96;lượt &#36;{p.luot}: id=&#36;{p.id} nonce=&#36;{p.nonce.slice(0, 8)}… → &#36;{sha(&#96;&#36;{p.id}|&#36;{p.nonce}&#96;) === p.cam_ket ? 'KHỚP' : 'LỆCH'}&#96;);
const khai = phong[1].id === 'S2' ? 'S3' : 'S2';
console.log(&#96;&#92;nThử nói dối: lượt 2 thật ra là &#36;{phong[1].id}; nếu người phá khai là &#36;{khai} thì → &#36;{sha(&#96;&#36;{khai}|&#36;{phong[1].nonce}&#96;) === phong[1].cam_ket ? 'KHỚP' : 'LỆCH (bị lộ)'}&#96;);</code></pre>
<div class="out">Người phá xáo thứ tự, rồi viết ra MỘT dòng cam kết cho mỗi lượt (id|nonce). Công bố băm trước, mở sau.
lượt 1: cam kết 6fb2cff61634c77d2fedc63b…
lượt 2: cam kết 785fa145ed71aeae1a751c1b…
lượt 3: cam kết ffe5f917aa8af4c8f64f16ff…
lượt 4: cam kết d559a04c4c33acdd00eac74e…

Hết ngày, người phá mở phong bì; người sửa tự tính lại để chắc không ai đổi ý giữa chừng:
lượt 1: id=S1 nonce=839db798… → KHỚP
lượt 2: id=S3 nonce=bdd35a4e… → KHỚP
lượt 3: id=S2 nonce=8bdf8f81… → KHỚP
lượt 4: id=S4 nonce=7cda04b7… → KHỚP

Thử nói dối: lượt 2 thật ra là S3; nếu người phá khai là S2 thì → LỆCH (bị lộ)</div>
<p>The meaning of the last line (it is only proof of not changing your mind): if the breaker wants to claim "round 2 was S2" while it was really S3, the hash does not match and the lie shows at once. (This ran for real with Node on the authoring machine — macOS arm64, Node 26.8.1; the hashes depend on the seed, so your machine produces this exact output if you keep the code unchanged.)</p>
<h3>3. The scenario card and six safety rules</h3>
<p>The card is what turns "breaking things for fun" into "a controlled drill". A card has fourteen fields (see the S1 file below); these are the eight that matter most. The convention is this lesson's own, not a Kubernetes standard; you may change it as long as you keep the spirit.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">inject (break commands)</span><span class="v">The list of commands the breaker runs. They must be reversible: rename, copy aside, stop a service — never delete.</span></div>
  <div class="kv"><span class="k">undo (undo commands)</span><span class="v">The commands that return everything to normal. The breaker KEEPS them, the fixer never sees them. It is the emergency breaker switch.</span></div>
  <div class="kv"><span class="k">expected_symptoms</span><span class="v">The breaker checks them to know the break did what was planned.</span></div>
  <div class="kv"><span class="k">budget_minutes (time limit)</span><span class="v">The suggested time for the round. This lesson uses about 5–45 minutes; longer means the card is too broad and should be split in two.</span></div>
  <div class="kv"><span class="k">abort_when (emergency-stop conditions)</span><span class="v">When the facilitator may stop and run the undo: over time, the ssh path is lost, the fixer starts working outside the card.</span></div>
  <div class="kv"><span class="k">keep_access (access that is preserved)</span><span class="v">What the fixer still needs to work, such as ssh into the node. Breaking the way in also breaks the ability to fix.</span></div>
  <div class="kv"><span class="k">hints (three tiers)</span><span class="v">Tier 1 is a direction of thought, tier 3 is close to the answer. Each tier used costs points.</span></div>
  <div class="kv"><span class="k">accept (acceptance)</span><span class="v">A checkable criterion for "done": the 13.1 acceptance script is green, not "looks fine to me".</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Rule 1 — one thing at a time</span><span class="lz-v">One scenario, one target (one node OR one namespace). Two faults at once make symptoms overlap and nobody learns anything.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule 2 — break by renaming, not by deleting</span><span class="lz-v">Rename the data directory, copy the file aside before editing. Once deleted, the undo command is helpless.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule 3 — keep the way in</span><span class="lz-v">Do not break what the fixer needs to fix (ssh, a kubeconfig on another machine). If you must break the way in too, write down an emergency entrance first.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule 4 — an undo that exists and has been tried</span><span class="lz-v">Run the undo on a copy or right after the first round. An undo that never ran does not exist.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule 5 — time and stop conditions are written in advance</span><span class="lz-v">When time is up you stop, no "ten more minutes". The stop conditions are decided beforehand, while you are still calm.</span></div>
  <div class="lz-layer"><span class="lz-k">Rule 6 — start and end green</span><span class="lz-v">Every round starts and ends with the acceptance script. The next round starts only when the previous one is green again.</span></div>
</div>
<p>The four cards of this lesson (S1–S4) live in the <code>kich-ban/</code> directory, plus one card written badly on purpose to see what the checker catches. The checker below is a Node program written for this lesson (not a Kubernetes tool): it only catches FORM errors — missing fields, a target outside the allowed list, break commands containing <code>rm</code>, editing a manifest without keeping a copy outside the directory kubelet watches. It cannot know whether a break command is truly safe for your cluster, so a human reviewer still has to read the card.</p>
<pre><code class="language-yaml">id: S1
title: "apiserver không đọc được chứng chỉ client của etcd (tên tệp sai một chữ)"
area: control-plane
target: cp1
inject:
  - sudo mkdir -p /root/gameday
  - sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/gameday/kube-apiserver.yaml.goc
  - sudo sed -i 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' /etc/kubernetes/manifests/kube-apiserver.yaml
undo:
  - sudo cp /root/gameday/kube-apiserver.yaml.goc /etc/kubernetes/manifests/kube-apiserver.yaml
expected_symptoms:
  - kubectl treo hoặc báo không kết nối được tới cp1:6443
  - sudo crictl ps -a cho thấy container kube-apiserver thoát và số lần thử (ATTEMPT) tăng
detect_by: kubectl get nodes thất bại; kubectl nằm ngoài cp1 cũng thất bại
budget_minutes: 15
abort_when:
  - quá 25 phút mà chưa có giả thuyết đúng
  - người sửa mất cả ssh vào cp1
blast_radius: một node control plane (cụm một cp nên mọi lệnh kubectl đều chết)
keep_access:
  - ssh vào cp1 bằng khoá riêng
  - crictl và journalctl chạy được trên cp1
hints:
  - "Bậc 1: kubectl chết thì hỏi chính node: kubelet còn chạy không, container apiserver có đang chạy không?"
  - "Bậc 2: đọc log của container apiserver vừa thoát, tìm tên tệp mà nó nói không mở được."
  - "Bậc 3: đối chiếu mọi đường dẫn /etc/kubernetes/pki trong manifest với tệp có thật trên đĩa."
accept: kubectl get nodes trả đủ ba node Ready và bộ nghiệm thu 13.1 xanh</code></pre>
<pre><code class="language-javascript">// Bộ kiểm "thẻ kịch bản" do bài này tự đặt (KHÔNG phải của Kubernetes): thẻ phải đủ trường và đủ an toàn mới được đem ra diễn tập
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co/kich-ban';
const BAT_BUOC = ['id', 'title', 'area', 'target', 'inject', 'undo', 'expected_symptoms', 'detect_by', 'budget_minutes', 'abort_when', 'blast_radius', 'keep_access', 'hints', 'accept'];
const DICH_HOP_LE = /^(cp1|w1|w2|namespace team-a|namespace team-b)$/;
const CAM_TRONG_INJECT = [
  [/(^|&#92;s)rm&#92;s/, 'inject dùng rm: đã xoá thì không hoàn tác được — hãy đổi tên (mv) hoặc sao ra ngoài trước'],
  [/kubeadm&#92;s+reset/, 'inject chạy kubeadm reset: phá không đường về'],
  [/delete&#92;s+node/, 'inject xoá đối tượng node'],
  [/delete&#92;s+(ns|namespace)/, 'inject xoá namespace'],
];
const files = fs.readdirSync(D).filter((f) =&gt; f.endsWith('.yaml')).sort();
let dat = 0;
for (const f of files) {
  const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'));
  const loi = [];
  for (const k of BAT_BUOC) if (c[k] === undefined || (Array.isArray(c[k]) &amp;&amp; c[k].length === 0)) loi.push(&#96;thiếu trường &#36;{k}&#96;);
  if (c.target !== undefined &amp;&amp; !DICH_HOP_LE.test(c.target)) loi.push(&#96;đích "&#36;{c.target}" ngoài danh sách cho phép (một node HOẶC một namespace của đội)&#96;);
  if (typeof c.budget_minutes === 'number' &amp;&amp; (c.budget_minutes &lt; 5 || c.budget_minutes &gt; 45)) loi.push(&#96;giới hạn &#36;{c.budget_minutes} phút ngoài khoảng 5–45&#96;);
  if (Array.isArray(c.hints) &amp;&amp; c.hints.length !== 3) loi.push(&#96;cần đúng 3 bậc gợi ý (có &#36;{c.hints.length})&#96;);
  for (const l of c.inject ?? []) for (const [re, msg] of CAM_TRONG_INJECT) if (re.test(l)) loi.push(&#96;&#36;{msg}: "&#36;{l}"&#96;);
  const dongManifest = (c.inject ?? []).some((l) =&gt; l.includes('/etc/kubernetes/manifests') &amp;&amp; /(sed|mv|rm)&#92;s/.test(l));
  const coBanSao = (c.inject ?? []).some((l) =&gt; /^sudo (cp|mv) .*&#92;/root&#92;/gameday/.test(l));
  if (dongManifest &amp;&amp; !coBanSao) loi.push('sửa/di chuyển manifest static pod mà không giữ bản sao ở /root/gameday trước');
  if (loi.length === 0) { dat++; console.log(&#96;ĐẠT   &#36;{f.padEnd(28)} &#36;{c.id} · &#36;{c.area} · đích=&#36;{c.target} · &#36;{c.budget_minutes} phút · &#36;{c.inject.length} lệnh phá / &#36;{c.undo.length} lệnh hoàn tác&#96;); }
  else { console.log(&#96;LOẠI  &#36;{f.padEnd(28)} &#36;{c.id ?? '?'}&#96;); for (const l of loi) console.log(&#96;        - &#36;{l}&#96;); }
}
console.log(&#96;&#92;n&#36;{dat}/&#36;{files.length} thẻ được phép đem ra diễn tập&#96;);</code></pre>
<div class="out">ĐẠT   s1-apiserver-cert.yaml       S1 · control-plane · đích=cp1 · 15 phút · 3 lệnh phá / 1 lệnh hoàn tác
ĐẠT   s2-netpol-egress.yaml        S2 · network · đích=namespace team-a · 15 phút · 1 lệnh phá / 1 lệnh hoàn tác
ĐẠT   s3-kubelet.yaml              S3 · node · đích=w2 · 10 phút · 2 lệnh phá / 2 lệnh hoàn tác
ĐẠT   s4-etcd-mat-du-lieu.yaml     S4 · etcd · đích=cp1 · 30 phút · 5 lệnh phá / 5 lệnh hoàn tác
LOẠI  x-the-xau.yaml               X1
        - thiếu trường undo
        - thiếu trường abort_when
        - thiếu trường keep_access
        - thiếu trường hints
        - thiếu trường accept
        - đích "all nodes" ngoài danh sách cho phép (một node HOẶC một namespace của đội)
        - giới hạn 120 phút ngoài khoảng 5–45
        - inject dùng rm: đã xoá thì không hoàn tác được — hãy đổi tên (mv) hoặc sao ra ngoài trước: "sudo rm -rf /etc/kubernetes/pki"
        - inject chạy kubeadm reset: phá không đường về: "sudo kubeadm reset -f"

4/5 thẻ được phép đem ra diễn tập</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a card with no undo command still looks like a card.</strong> The x-the-xau.yaml card above lacks <code>undo</code>, <code>abort_when</code>, <code>keep_access</code> — and even runs <code>rm -rf</code> on the certificate directory and <code>kubeadm reset</code> on every node. It is short, sounds "cool", and that is exactly why you need a checker: the most tempting thing to break is often the thing that cannot be reversed. A rule to remember: if you cannot write the <code>undo</code> line, you do not yet understand what you are breaking.</p></div>
<h3>4. Preparing the game day: green, a fresh copy, a marker</h3>
<p>Three jobs before anyone touches a break command. First, <strong>start from green</strong>: run the acceptance script of lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>; if it is not green, fix that first, you may not break anything yet. Second, <strong>take a fresh snapshot</strong> and ship it to the store machine with a checksum check, exactly the chain in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (part B) — because the end-of-day scenario S4 uses this very copy. Third, <strong>plant a marker AFTER the snapshot</strong>: a small ConfigMap named <code>game-day-marker</code>. When the S4 restore finishes, the marker must VANISH: that is the proof you returned to the snapshot's moment, not to some other moment, and that you did not restore the wrong copy.</p>
<p>The marker file is produced by the kubectl client (no cluster needed), then js-yaml re-reads every manifest of the lesson to be sure nothing is mis-indented. This is real output, run on the authoring machine:</p>
<pre><code class="language-javascript">// kubectl client v1.34.1 (KHÔNG cần cụm) sinh "cột mốc sau snapshot"; rồi js-yaml đọc lại mọi manifest của bài để chắc không sai thụt lề.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co';
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
fs.writeFileSync('tmp/kube-trong', '');
const ver = execFileSync('kubectl', ['version', '--client', '-o', 'yaml'], { env, encoding: 'utf8' });
console.log(&#96;kubectl client: &#36;{yaml.load(ver).clientVersion.gitVersion}&#96;);
const cm = execFileSync('kubectl', ['-n', 'team-a', 'create', 'configmap', 'game-day-marker', '--from-literal=note=sau-snapshot', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
fs.writeFileSync(&#96;&#36;{D}/mau/marker.yaml&#96;, cm);
console.log('&#92;n$ kubectl -n team-a create configmap game-day-marker --from-literal=note=sau-snapshot --dry-run=client -o yaml');
console.log(cm.trimEnd());
console.log('&#92;nĐọc lại bằng js-yaml:');
for (const f of ['mau/marker.yaml', 'mang/default-deny-egress.yaml', 'mang/allow-dns.yaml', 'mang/allow-app-egress.yaml', 'mang/allow-dns-sai-or.yaml', 'mang/de-thi-api-egress.yaml', 'cp1/kube-apiserver.yaml']) {
  for (const d of yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'))) console.log(&#96;&#36;{f.padEnd(34)} &#36;{d.apiVersion.padEnd(22)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}
console.log('&#92;nThẻ kịch bản (đọc lại bằng js-yaml):');
for (const f of fs.readdirSync(&#96;&#36;{D}/kich-ban&#96;).sort()) { const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/kich-ban/&#36;{f}&#96;, 'utf8')); console.log(&#96;&#36;{f.padEnd(28)} id=&#36;{c.id} khu=&#36;{c.area}&#96;); }</code></pre>
<div class="out">kubectl client: v1.34.1

$ kubectl -n team-a create configmap game-day-marker --from-literal=note=sau-snapshot --dry-run=client -o yaml
apiVersion: v1
data:
  note: sau-snapshot
kind: ConfigMap
metadata:
  name: game-day-marker
  namespace: team-a

Đọc lại bằng js-yaml:
mau/marker.yaml                    v1                     ConfigMap/game-day-marker
mang/default-deny-egress.yaml      networking.k8s.io/v1   NetworkPolicy/default-deny-egress
mang/allow-dns.yaml                networking.k8s.io/v1   NetworkPolicy/allow-dns-egress
mang/allow-app-egress.yaml         networking.k8s.io/v1   NetworkPolicy/allow-same-namespace-8080
mang/allow-dns-sai-or.yaml         networking.k8s.io/v1   NetworkPolicy/allow-dns-sai-hoac
mang/de-thi-api-egress.yaml        networking.k8s.io/v1   NetworkPolicy/api-egress
cp1/kube-apiserver.yaml            v1                     Pod/kube-apiserver

Thẻ kịch bản (đọc lại bằng js-yaml):
s1-apiserver-cert.yaml       id=S1 khu=control-plane
s2-netpol-egress.yaml        id=S2 khu=network
s3-kubelet.yaml              id=S3 khu=node
s4-etcd-mat-du-lieu.yaml     id=S4 khu=etcd
x-the-xau.yaml               id=X1 khu=control-plane</div>
<p>The commands below run on your cluster (the 3 VMs built in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>). They live in the lesson's <code>lenh/</code> directory.</p>
<pre><code class="language-bash"># Run in a root shell (backup files and the password are root-only): sudo -s; export KUBECONFIG=/etc/kubernetes/admin.conf
# BEFORE the game, on cp1. Preconditions: green cluster (13.1), off-cluster backups (13.2), scenarios S1–S4 passed the card checker.
# 1. start from a GREEN state: if the acceptance script is not green, break nothing
bash nghiem-thu.sh
# 2. take a FRESH snapshot, ship it to the store machine and verify the checksum (as in 13.2, part B)
sudo systemctl start etcd-snapshot.service
f=$(ls -1 /var/backups/etcd/etcd-*.db.gz.enc | sort | tail -n 1)
scp "$f" "$f.sha256" backup@10.0.0.20:/srv/etcd-backups/
ssh backup@10.0.0.20 "cd /srv/etcd-backups &amp;&amp; sha256sum -c $(basename "$f").sha256"
# 3. plant a marker AFTER the snapshot: at the end of the day it must vanish after the restore, which proves you went back to the right moment
kubectl apply -f mau/marker.yaml
# 4. the breaker's directory (outside what kubelet watches) and the time log
sudo mkdir -p /root/gameday
date -u +%FT%TZ | tee -a ~/gameday-gio.log</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>nghiem-thu.sh</code> prints OK on every line and exits 0; <code>systemctl start etcd-snapshot.service</code> returns without an error; <code>sha256sum -c</code> prints <code>OK</code> on the store machine; <code>kubectl apply</code> reports the ConfigMap <code>game-day-marker</code> created. <strong>Done when:</strong> the acceptance script is green, a fresh snapshot sits on the store machine, and the marker exists in the team-a namespace.</p></div>
<h3>5. Round 1 — control plane: one wrong letter in the apiserver manifest</h3>
<p><strong>Scenario S1.</strong> The breaker changes one file ending in the kube-apiserver static pod manifest: <code>apiserver-etcd-client.crt</code> becomes <code>apiserver-etcd-client.cert</code>. One letter, and the <code>--etcd-certfile</code> flag points to a file that does not exist, so the apiserver — the "single reception desk" — cannot come up. This fault is chosen because it looks like the most real administrator mistake: typed by hand, invisible at a glance, and the symptom is far bigger than the cause (all of <code>kubectl</code> dies). The manifest is a trimmed version of the structure kubeadm usually generates (not a real file from your machine); the certificate file names follow the page <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a>.</p>
<p>The path from symptom to cause was taught in depth in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>; here is the against-the-clock version, folded into five stops. The fixer should say the hypothesis out loud (or to the scribe) at stop 3, BEFORE fixing:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl does not answer</div><div class="lz-nsub">Ask: is the error "connection refused", "timeout" or "certificate"? Three answers point three ways. Ssh into cp1 — the way in was preserved.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">is kubelet alive</div><div class="lz-nsub"><code>systemctl is-active kubelet</code>. If kubelet is alive it is trying to bring up the static pod; if it is dead the fault lies one layer down (lesson 10.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">what the apiserver container does</div><div class="lz-nsub"><code>crictl ps -a --name kube-apiserver</code>: is there a container, has it exited, is the ATTEMPT count rising.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">what the log says</div><div class="lz-nsub"><code>crictl logs</code> of the container that just exited: look for the FILE name or FLAG name it complains about. Do not guess which flag — read it.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">compare flags ↔ files</div><div class="lz-nsub">For every <code>/etc/kubernetes/pki/…</code> path in the manifest, check that the file exists. The mismatch is exactly where to fix.</div></div></div>
</div>
<p>The last step of stop 5 can run right on the authoring machine, because it is only sed, diff, grep and file hashing. The lesson builds a FAKE directory tree under <code>tmp/</code> (empty files named as kubeadm names its pki), copies the manifest in, and runs the whole loop — break, detect, fix, compare with the original. This is NOT a cluster: no kubelet, no apiserver; it proves the technique of "compare flags with files" and of "back to the exact byte". Because the authoring machine is macOS, <code>sed</code> is written as read-to-another-file-then-rename so it runs on both macOS and Linux; on your Ubuntu VM use <code>sed -i</code> as in the card.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy thật trên BẢN SAO tệp trong tmp/ (không có cụm, không có kubelet): sed, diff, grep, test -e, shasum.
set -u
R=tmp/gd13-3; rm -rf "$R"; mkdir -p "$R/etc/kubernetes/manifests" "$R/etc/kubernetes/pki/etcd" "$R/root/gameday"
for f in ca.crt ca.key apiserver.crt apiserver.key apiserver-kubelet-client.crt apiserver-kubelet-client.key apiserver-etcd-client.crt apiserver-etcd-client.key sa.key sa.pub front-proxy-ca.crt; do : &gt; "$R/etc/kubernetes/pki/$f"; done
: &gt; "$R/etc/kubernetes/pki/etcd/ca.crt"
M="$R/etc/kubernetes/manifests/kube-apiserver.yaml"
cp chay/cka-13-3-dien-tap-su-co/cp1/kube-apiserver.yaml "$M"
sha() { if command -v shasum &gt;/dev/null; then shasum -a 256 "$1" | cut -c1-16; else sha256sum "$1" | cut -c1-16; fi; }
check() { # mọi đường dẫn /etc/kubernetes/pki/... trong manifest phải có thật trên đĩa
  for p in $(grep -oE '/etc/kubernetes/pki/[^ ,}]+' "$M" | sort -u); do
    if [ -e "$R$p" ]; then :; else echo "THIẾU TỆP: $p"; n=1; fi
  done; [ "&#36;{n:-0}" = 1 ] || echo "mọi đường dẫn pki trong manifest đều có thật"; n=0
}
echo "== 1. trước khi phá: băm bản gốc và kiểm"; echo "sha256 (16 ký tự đầu): $(sha "$M")"; check
echo; echo "== 2. người phá: giữ bản sao NGOÀI thư mục manifests rồi sửa đúng một chữ"
cp "$M" "$R/root/gameday/kube-apiserver.yaml.goc"
sed 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' "$M" &gt; "$M.tmp" &amp;&amp; mv "$M.tmp" "$M"
diff -u "$R/root/gameday/kube-apiserver.yaml.goc" "$M" | grep -E '^[-+][^-+]' 
echo "sha256 (16 ký tự đầu): $(sha "$M")"
echo; echo "== 3. người sửa: đối chiếu cờ &lt;-&gt; tệp có thật"; check
echo; echo "== 4. sửa đúng chỗ rồi kiểm lại"
sed 's#apiserver-etcd-client.cert#apiserver-etcd-client.crt#' "$M" &gt; "$M.tmp" &amp;&amp; mv "$M.tmp" "$M"
check; echo "sha256 (16 ký tự đầu): $(sha "$M")"
cmp -s "$M" "$R/root/gameday/kube-apiserver.yaml.goc" &amp;&amp; echo "khớp từng byte với bản gốc" || echo "KHÁC bản gốc"</code></pre>
<div class="out">== 1. trước khi phá: băm bản gốc và kiểm
sha256 (16 ký tự đầu): 41fe365d852e4add
mọi đường dẫn pki trong manifest đều có thật

== 2. người phá: giữ bản sao NGOÀI thư mục manifests rồi sửa đúng một chữ
-        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
+        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.cert
sha256 (16 ký tự đầu): 3360790f89768600

== 3. người sửa: đối chiếu cờ &lt;-&gt; tệp có thật
THIẾU TỆP: /etc/kubernetes/pki/apiserver-etcd-client.cert

== 4. sửa đúng chỗ rồi kiểm lại
mọi đường dẫn pki trong manifest đều có thật
sha256 (16 ký tự đầu): 41fe365d852e4add
khớp từng byte với bản gốc</div>
<p>Note two things in the output: the <code>THIẾU TỆP</code> line points straight at the fault with no guessing, and the final hash equals the first — "fixed" means back to the original, not just "it runs". The breaker keeps the original outside the manifests directory for that reason; as a safety rule, do not leave copies inside the directory kubelet watches, because kubelet may read a copy as a second manifest.</p>
<h4>A harder variant: the file is there but its content is wrong</h4>
<p>Comparing file names only catches "missing". If someone copies the cluster's <code>ca.crt</code> into the place of <code>etcd/ca.crt</code>, every file exists and every path is right, yet verification still fails. When the log shows a certificate error rather than "cannot open file", the tool you need is <code>openssl verify</code>. This is a real run with <code>openssl 4.1.0</code> on the authoring machine: two separate CAs as kubeadm keeps them, the apiserver's client certificate for etcd (CN and O from the table on the PKI page), verified against the right CA and then against the wrong one. Keys and certificates are random on every run, so the final hash belongs to exactly this run.</p>
<pre><code class="language-javascript">// Chạy thật bằng openssl: chứng chỉ client của apiserver cho etcd, ký bởi CA của etcd; thử xác minh với đúng CA và với CA NHẦM.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const W = 'tmp/gd13-3-ssl'; fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
const o = (...a) =&gt; execFileSync('openssl', a, { cwd: W, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const thu = (...a) =&gt; { try { return { ok: true, s: o(...a) }; } catch (e) { return { ok: false, s: &#96;&#36;{e.stdout ?? ''}&#36;{e.stderr ?? ''}&#96; }; } };
// hai CA tự ký: CA của etcd và CA của cụm (hai CA riêng, đúng như kubeadm tách ra)
for (const [ten, cn] of [['etcd-ca', 'etcd-ca'], ['cluster-ca', 'kubernetes']]) {
  o('req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', &#96;&#36;{ten}.key&#96;, '-out', &#96;&#36;{ten}.crt&#96;, '-subj', &#96;/CN=&#36;{cn}&#96;, '-days', '3650');
}
o('req', '-new', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', 'apiserver-etcd-client.key', '-out', 'c.csr', '-subj', '/O=system:masters/CN=kube-apiserver-etcd-client');
o('x509', '-req', '-in', 'c.csr', '-CA', 'etcd-ca.crt', '-CAkey', 'etcd-ca.key', '-CAcreateserial', '-out', 'apiserver-etcd-client.crt', '-days', '365');
console.log('== chứng chỉ client của apiserver (tên theo tài liệu kubernetes.io/docs/setup/best-practices/certificates/)');
console.log(o('x509', '-in', 'apiserver-etcd-client.crt', '-noout', '-subject', '-issuer').trim().replace(/subject=&#92;s*/, 'chủ thể  : ').replace(/&#92;nissuer=&#92;s*/, '&#92;nbên cấp  : '));
console.log('&#92;n== xác minh với CA ĐÚNG (etcd-ca.crt)');
const a = thu('verify', '-CAfile', 'etcd-ca.crt', 'apiserver-etcd-client.crt'); console.log(a.s.trim());
console.log('&#92;n== xác minh với CA NHẦM (cluster-ca.crt — tệp tồn tại, đọc được, nhưng sai)');
const b = thu('verify', '-CAfile', 'cluster-ca.crt', 'apiserver-etcd-client.crt'); console.log(b.s.trim());
console.log('&#92;n== khoá có khớp chứng chỉ không? so băm khoá công khai');
const h = (a1) =&gt; createHash('sha256').update(o(...a1)).digest('hex').slice(0, 16);
const hc = h(['x509', '-in', 'apiserver-etcd-client.crt', '-noout', '-pubkey']);
const hk = h(['pkey', '-in', 'apiserver-etcd-client.key', '-pubout']);
console.log(&#96;băm khoá công khai lấy từ chứng chỉ        : &#36;{hc}&#96;);
console.log(&#96;băm khoá công khai suy từ khoá bí mật       : &#36;{hk}&#96;);
console.log(hc === hk ? 'KHỚP' : 'LỆCH');</code></pre>
<div class="out">== chứng chỉ client của apiserver (tên theo tài liệu kubernetes.io/docs/setup/best-practices/certificates/)
chủ thể  : O=system:masters, CN=kube-apiserver-etcd-client
bên cấp  : CN=etcd-ca

== xác minh với CA ĐÚNG (etcd-ca.crt)
apiserver-etcd-client.crt: OK

== xác minh với CA NHẦM (cluster-ca.crt — tệp tồn tại, đọc được, nhưng sai)
O=system:masters, CN=kube-apiserver-etcd-client
error 20 at 0 depth lookup: unable to get local issuer certificate
error apiserver-etcd-client.crt: verification failed

== khoá có khớp chứng chỉ không? so băm khoá công khai
băm khoá công khai lấy từ chứng chỉ        : f26b277fae05cec8
băm khoá công khai suy từ khoá bí mật       : f26b277fae05cec8
KHỚP</div>
<p>Commands on your cluster (the breaker runs the first part, the fixer the second; <code>crictl</code> was configured in lesson 10.3):</p>
<pre><code class="language-bash"># ===== BREAKER (on cp1) — S1: note the time, then run exactly the "inject" commands of the card s1-apiserver-cert.yaml =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo mkdir -p /root/gameday
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/gameday/kube-apiserver.yaml.goc
sudo sed -i 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' /etc/kubernetes/manifests/kube-apiserver.yaml
# ===== FIXER (ssh into cp1; kubectl is already dead) =====
# 1. is kubelet alive? is the apiserver container running?
sudo systemctl is-active kubelet
sudo crictl ps -a --name kube-apiserver
# 2. read the tail of the log of the apiserver container that just exited
sudo crictl logs --tail=15 "$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)"
# 3. compare every pki path in the manifest with the files that really exist
for p in $(sudo grep -oE '/etc/kubernetes/pki/[^ ,}]+' /etc/kubernetes/manifests/kube-apiserver.yaml | sort -u); do sudo test -e "$p" || echo "MISSING: $p"; done
# 4. fix exactly that spot (kubelet rescans the manifests directory and recreates the pod), then wait
sudo sed -i 's#apiserver-etcd-client.cert#apiserver-etcd-client.crt#' /etc/kubernetes/manifests/kube-apiserver.yaml
until kubectl get nodes &gt;/dev/null 2&gt;&amp;1; do sleep 3; done; kubectl get nodes
# 5. ACCEPT, do not just look at one command; then compare with the original the breaker kept (the breaker runs this)
bash nghiem-thu.sh
sudo diff /root/gameday/kube-apiserver.yaml.goc /etc/kubernetes/manifests/kube-apiserver.yaml &amp;&amp; echo "identical to the original"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after the break, <code>kubectl get nodes</code> hangs or says it cannot connect to port 6443; <code>crictl ps -a --name kube-apiserver</code> shows a container in the Exited state with an ATTEMPT count that grows over time; the path-check loop prints one <code>MISSING:</code> line pointing at <code>apiserver-etcd-client.cert</code>. After the fix, wait a while (kubelet rescans the manifests directory periodically and still has to recreate the container), then <code>kubectl get nodes</code> shows all three nodes Ready. <strong>Done when:</strong> <code>nghiem-thu.sh</code> is green and the <code>diff</code> against the original prints nothing and then the line <code>identical to the original</code>. Suggested limit: 15 minutes.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — "kubectl works again" is not "done".</strong> Once the apiserver is back, <code>kubectl get nodes</code> stops failing, but the scheduler, the controller-manager or some system pod may still be starting or may have drifted. The fixer runs the whole acceptance script before noting the "accepted" timestamp; the scribe counts the finish from that timestamp, not from the moment the first command started working.</p></div>
<h3>6. Round 2 — network: an egress-deny policy that forgot DNS</h3>
<p><strong>Scenario S2.</strong> A colleague wants to "tighten security" on team-a and applies a NetworkPolicy that blocks all egress (outgoing traffic) of every pod in the namespace. Nobody touches the application, no pod restarts, yet everything that needs to call OUT dies, and DNS is the first dead thing people notice. This is the kind of incident where "someone made a valid config change and the system did exactly what it was told" — a classic at every company. The basics of NetworkPolicy are covered in depth in the <a href="/courses/kubernetes">Kubernetes course</a>; here you only need three rules from the page <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">Network Policies</a>: (1) a pod selected by no policy is not isolated; (2) a pod selected by a policy with <code>Egress</code> may only send what some rule allows; (3) policies add up (a union, no conflicts). The cluster's network plugin (Calico in lesson 13.1) is what enforces them; without a plugin that supports it, a NetworkPolicy is created and does nothing.</p>
<p>What is hard to see in S2 is the symptom: the 13.2 sample app calls nothing outside, so its probes stay green, the pods stay Ready, and customers coming through the port still get answers (the replies of an already open connection are not blocked by egress). The cluster looks normal. Only when a pod inside team-a tries to resolve a name do you see it. That is the most valuable lesson of the round: <strong>probes do not check the way OUT</strong>, so the fixer must build a test from INSIDE the namespace.</p>
<p>The simulation below reads the lesson's YAML files and applies those rules to four pods in a tiny world (a HYPOTHETICAL <code>labflow-api</code> pod so you can see the rule per destination; the real 13.2 sample app only has <code>labflow-web</code>). It is NOT real Kubernetes: it ignores the CNI plugin, the DNAT of Services, reply packets, hostNetwork pods and <code>ipBlock</code>.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-egress
  namespace: team-a
spec:
  podSelector: {}
  policyTypes:
    - Egress</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: team-a
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG chiều ĐI (egress) của NetworkPolicy theo quy tắc trong tài liệu Kubernetes
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co';
const rd = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'));
const world = rd('mang/the-gioi.yaml')[0];
const pol = (f) =&gt; rd(&#96;mang/&#36;{f}&#96;)[0];
const matchLabels = (sel, labels) =&gt; Object.entries(sel?.matchLabels ?? {}).every(([k, v]) =&gt; labels?.[k] === v);
const nsOf = (n) =&gt; world.namespaces.find((x) =&gt; x.name === n);
// một phần tử của "to": podSelector và namespaceSelector cùng nằm trong MỘT phần tử thì là VÀ
function toMatches(el, policyNs, dest) {
  let ok = true;
  if (el.namespaceSelector) ok = ok &amp;&amp; matchLabels(el.namespaceSelector, nsOf(dest.ns).labels);
  else if (el.podSelector) ok = ok &amp;&amp; dest.ns === policyNs; // chỉ podSelector: cùng namespace với chính sách
  if (el.podSelector) ok = ok &amp;&amp; matchLabels(el.podSelector, dest.labels);
  return ok;
}
function portMatches(ports, proto, port) {
  if (!ports?.length) return true;
  return ports.some((p) =&gt; (p.protocol ?? 'TCP') === proto &amp;&amp; Number(p.port) === port);
}
function egressAllowed(policies, src, dest, proto, port) {
  const selecting = policies.filter((p) =&gt; p.metadata.namespace === src.ns
    &amp;&amp; (p.spec.policyTypes ?? ['Ingress']).includes('Egress') &amp;&amp; matchLabels(p.spec.podSelector, src.labels));
  if (selecting.length === 0) return { ok: true, why: 'không chính sách egress nào chọn pod này → không bị cô lập chiều đi' };
  for (const p of selecting) for (const r of p.spec.egress ?? []) {
    const toOk = !r.to?.length || r.to.some((el) =&gt; toMatches(el, p.metadata.namespace, dest));
    if (toOk &amp;&amp; portMatches(r.ports, proto, port)) return { ok: true, why: &#96;quy tắc của &#36;{p.metadata.name}&#96; };
  }
  return { ok: false, why: &#96;bị cô lập chiều đi bởi &#36;{selecting.map((p) =&gt; p.metadata.name).join(', ')} và không quy tắc nào khớp&#96; };
}
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
console.log('Bỏ qua: bộ cắm CNI thật, DNAT của Service, gói trả lời của kết nối đã mở, pod hostNetwork, ipBlock, thứ tự gói.');
const states = [
  ['A. chưa có chính sách nào', []],
  ['B. sau khi tiêm lỗi: chỉ default-deny-egress', ['default-deny-egress.yaml']],
  ['C. thêm allow-dns-egress', ['default-deny-egress.yaml', 'allow-dns.yaml']],
  ['C2. THAY allow-dns-egress bằng bản viết SAI: hai gạch đầu dòng tách namespaceSelector và podSelector', ['default-deny-egress.yaml', 'allow-dns-sai-or.yaml']],
  ['D. thêm allow-same-namespace-8080', ['default-deny-egress.yaml', 'allow-dns.yaml', 'allow-app-egress.yaml']],
];
for (const [ten, files] of states) {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  const policies = files.map(pol);
  for (const pr of world.probes) {
    const src = world.pods.find((p) =&gt; p.name === pr.from), dst = world.pods.find((p) =&gt; p.name === pr.to);
    const r = egressAllowed(policies, src, dst, pr.proto, pr.port);
    console.log(&#96;&#36;{r.ok ? 'ĐI ĐƯỢC ' : 'BỊ CHẶN '} &#36;{pr.name.padEnd(28)} (&#36;{r.why})&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
Bỏ qua: bộ cắm CNI thật, DNAT của Service, gói trả lời của kết nối đã mở, pod hostNetwork, ipBlock, thứ tự gói.

== A. chưa có chính sách nào
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; metrics-server TCP 53 (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; api TCP 8080          (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; iot-ingest TCP 8080   (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)

== B. sau khi tiêm lỗi: chỉ default-deny-egress
BỊ CHẶN  web -&gt; CoreDNS UDP 53        (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; CoreDNS TCP 53        (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)

== C. thêm allow-dns-egress
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-egress)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-egress)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)

== C2. THAY allow-dns-egress bằng bản viết SAI: hai gạch đầu dòng tách namespaceSelector và podSelector
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-sai-hoac)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-sai-hoac)
ĐI ĐƯỢC  web -&gt; metrics-server TCP 53 (quy tắc của allow-dns-sai-hoac)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress, allow-dns-sai-hoac và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-sai-hoac và không quy tắc nào khớp)

== D. thêm allow-same-namespace-8080
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-egress)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-egress)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress, allow-same-namespace-8080 và không quy tắc nào khớp)
ĐI ĐƯỢC  web -&gt; api TCP 8080          (quy tắc của allow-same-namespace-8080)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress, allow-same-namespace-8080 và không quy tắc nào khớp)</div>
<p>Read the output as four states. A is the unrestricted cluster: everything goes through. B is after the fault is injected: one policy, every destination blocked, CoreDNS included. C is the right fix: DNS goes through, but calling other pods is still blocked — exactly "deny by default, open one path at a time". C2 is the trap: writing <code>namespaceSelector</code> and <code>podSelector</code> as TWO separate list items means OR, so the policy accidentally opens port 53 to EVERY pod in kube-system (the <code>metrics-server</code> line goes through), not just CoreDNS. The same two selectors in ONE list item mean AND (the file <code>allow-dns.yaml</code>). One dash, two entirely different meanings.</p>
<p>Commands on your cluster:</p>
<pre><code class="language-bash"># ===== BREAKER (machine with kubectl) — S2 =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
kubectl apply -f mang/default-deny-egress.yaml
# ===== FIXER =====
# 1. is the app still Ready? (the sample app calls nothing outside, so its probes stay green — do not trust probes alone)
kubectl -n team-a get pods
# 2. test FROM INSIDE the namespace: does the name resolve?
kubectl -n team-a run dnstest --rm -i --restart=Never --image=busybox:1.28 --command -- nslookup kubernetes.default
# 3. read the policies that select the pods
kubectl -n team-a get networkpolicy
kubectl -n team-a describe networkpolicy default-deny-egress
# 4. open exactly DNS (UDP and TCP 53 to CoreDNS), then test again
kubectl apply -f mang/allow-dns.yaml
kubectl -n team-a run dnstest --rm -i --restart=Never --image=busybox:1.28 --command -- nslookup kubernetes.default
# 5. was team-b touched? (it should not be)
kubectl -n team-b get pods
bash nghiem-thu.sh
# Undo (the breaker, end of the round): remove both policies added in this round
kubectl delete -f mang/allow-dns.yaml -f mang/default-deny-egress.yaml</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after the break, <code>kubectl -n team-a get pods</code> still shows labflow-web Ready (that is the point worth noticing); the <code>dnstest</code> pod tries to resolve a name and then times out or fails to resolve, instead of returning the address of <code>kubernetes.default</code>. After applying <code>allow-dns.yaml</code>, the same <code>nslookup</code> command returns an address. <strong>Done when:</strong> <code>nslookup</code> from the test pod in team-a succeeds, labflow-web is still Ready, pods in team-b were not touched and <code>nghiem-thu.sh</code> is green. Suggested limit: 15 minutes. If your cluster uses a network plugin that does not support NetworkPolicy, this round has no effect — check the plugin first.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — opening UDP 53 and forgetting TCP 53.</strong> DNS queries usually travel over UDP, but a large or truncated answer must be retried over TCP. A policy that allows UDP only works "sometimes" — the kind of fault that eats a whole afternoon. The file <code>allow-dns.yaml</code> opens both; and remember to target the CoreDNS pods with the label <code>k8s-app: kube-dns</code> plus the automatic namespace label <code>kubernetes.io/metadata.name</code>, inside the same list item.</p></div>
<h3>7. Round 3 — node: the kubelet is stopped and disabled from autostart</h3>
<p><strong>Scenario S3.</strong> The breaker goes onto w2 and runs <code>systemctl stop kubelet</code> then <code>systemctl disable kubelet</code>. Two commands, two halves of one fault: the first makes the node go silent at once, the second is a "time bomb" that goes off on the node's next reboot. Diagnosing a NotReady node was taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>; this round practises something else: <strong>fixing the symptom is not fixing the cause</strong>. Someone who only runs <code>systemctl start kubelet</code> sees the node Ready again, writes "done", and three weeks later the node reboots for an OS patch and does not come back — nobody remembers why.</p>
<p>The clock in this round has a part that does NOT depend on you. The kubelet stops reporting, the control plane's node controller waits for a configurable period before marking the node as no longer trustworthy and tainting it; pods running on that node by default tolerate this taint for another <strong>300 seconds</strong> (the <code>tolerationSeconds</code> that admission adds to the pod, per the page <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a>) before they are evicted. So you get some time before the workload really moves, but that time is not for relaxing: if the node holds local data or single-replica pods, every minute is a risk.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">Kubelet stops</span><span class="lz-d">Containers already running on w2 do not vanish by themselves; there is simply nobody reporting the node's state any more.</span></div>
  <div class="lz-step"><span class="lz-k">After a configurable period</span><span class="lz-t">Node is marked</span><span class="lz-d">The node controller sees a silent node, sets its condition to unknown/NotReady and adds the matching taint.</span></div>
  <div class="lz-step"><span class="lz-k">+ 300 seconds (default)</span><span class="lz-t">Pods are evicted</span><span class="lz-d">Pods that do not declare a longer tolerance are evicted, and the Deployment controller creates replacements on another node.</span></div>
  <div class="lz-step"><span class="lz-k">The next node reboot</span><span class="lz-t">The bomb goes off</span><span class="lz-d">Because kubelet is disabled, the node boots without a kubelet. Only <code>enable</code> prevents this.</span></div>
</div>
<p>Commands on your cluster:</p>
<pre><code class="language-bash"># ===== BREAKER (ssh into w2) — S3 =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo systemctl stop kubelet
sudo systemctl disable kubelet
# ===== FIXER (kubectl from cp1) =====
# 1. which node is odd? what do the node conditions say?
kubectl get nodes
kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'
# 2. go onto the node and ask systemd
ssh w2 'systemctl is-active kubelet; systemctl is-enabled kubelet'
# 3. start it AND enable autostart (a plain "start" survives only until the node's next reboot)
ssh w2 'sudo systemctl enable --now kubelet'
ssh w2 'systemctl is-active kubelet; systemctl is-enabled kubelet'
kubectl get nodes
bash nghiem-thu.sh</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after the break, <code>kubectl get nodes</code> may still show w2 Ready at first and switch to NotReady after a while (do not expect an instant change); <code>kubectl describe node w2</code> in the Conditions section shows a state the kubelet no longer updates. On w2, <code>systemctl is-active kubelet</code> returns <code>inactive</code> and <code>is-enabled</code> returns <code>disabled</code>. After <code>enable --now</code>, both return <code>active</code> and <code>enabled</code>, and the node goes back to Ready. <strong>Done when:</strong> w2 is Ready, <code>is-enabled</code> says <code>enabled</code> (not only <code>is-active</code>), and the acceptance script is green. Suggested limit: 10 minutes. Exactly how many seconds pass before the node is marked depends on the controller's configuration — measure it this time and write it in the log.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — fixing the symptom and leaving the cause.</strong> <code>systemctl start</code> only runs the service now; <code>enable</code> decides whether it runs when the machine boots. The fixer must ask one more question: "what put it in this state, and will it recur after a reboot?". The S3 card scores the root cause separately for exactly this reason.</p></div>
<h3>8. Round 4 — etcd: the ledger is there but EMPTY, and when to use the sledgehammer</h3>
<p><strong>Scenario S4 (end of the day).</strong> The breaker stops etcd, renames the data directory <code>/var/lib/etcd</code> to <code>/var/lib/etcd.gameday</code>, then lets etcd run again. Etcd sees an empty data directory and starts as a brand-new cluster. The mechanism: the kubeadm etcd manifest has <code>--initial-cluster</code> listing exactly one member (itself) and the data directory holds nothing, so etcd forms a new cluster with a new ID; the apiserver connects and recreates the system namespaces and default RBAC on its own, but nothing of yours. <code>kubectl</code> therefore answers normally — except the cluster remembers nothing: the two teams' namespaces, Deployments and ConfigMaps are gone. Unlike S1 there is no error to read and no dead container. <strong>A healthy but empty etcd is not a broken etcd</strong>, and recognising that difference is the first skill of this round. (The symptoms are described here from knowledge of etcd and the apiserver and were not run in the lesson; on your VMs observe and write down what you really see.)</p>
<p>The restore itself (stop the apiserver, <code>etcdutl snapshot restore</code> into a NEW directory, point the etcd manifest, bring the apiserver back) was taught in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. This lesson adds the question that comes BEFORE typing: <strong>is restoring etcd even the right path?</strong> A restore is a sledgehammer: it returns the WHOLE cluster to the snapshot's moment, wipes every change after it, and requires stopping the apiserver. Some incidents look alike yet are cured with a scalpel:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Question 1</span><span class="lz-t">Does etcd still hold data?</span><span class="lz-d">If it does and the apiserver is dead (as in S1), fix the apiserver. A restore overwrites with an OLDER copy — leave it alone.</span></div>
  <div class="lz-step"><span class="lz-k">Question 2</span><span class="lz-t">What was lost, is it in Git?</span><span class="lz-d">If someone deleted a namespace and the blueprint in Git is intact, <code>kubectl apply -k</code> finishes in minutes and loses no change.</span></div>
  <div class="lz-step"><span class="lz-k">Question 3</span><span class="lz-t">Is the snapshot usable?</span><span class="lz-d">Checksum correct, decrypts, <code>etcdutl snapshot status</code> reads it. Not yet verified means not yet "have".</span></div>
  <div class="lz-step"><span class="lz-k">Question 4</span><span class="lz-t">Is the snapshot older than the allowed data-loss window (RPO)?</span><span class="lz-d">You can still restore, but you must re-apply from Git and SAY PLAINLY how much data was lost.</span></div>
  <div class="lz-step"><span class="lz-k">Question 5</span><span class="lz-t">No usable snapshot at all?</span><span class="lz-d">Rebuild the cluster from the blueprint (13.1) and re-apply from Git; data outside Git may be lost.</span></div>
</div>
<p>Those five questions are compressed into a small rule table, written as a program so you can read the logic and try changing the inputs. Note: this is a rule table made up by the LESSON to practise asking the right questions — not a Kubernetes or etcd rule, and an RPO of 1440 minutes (24 hours) is only an example number. The inputs for each case are also made up by the lesson.</p>
<pre><code class="language-javascript">// Bảng luật "chọn đường cứu" do bài tự đặt (KHÔNG phải của Kubernetes) — để tập hỏi đúng câu trước khi gõ lệnh.
const ca = [
  { ten: 'S1 apiserver chết vì tên tệp chứng chỉ', etcd_con_du_lieu: true, apiserver_len: false, mat_tai_nguyen: false, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'Ai đó xoá namespace team-b', etcd_con_du_lieu: true, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'S4 etcd rỗng, snapshot còn mới', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'etcd rỗng, snapshot cũ hơn RPO', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 3000, rpo_phut: 1440 },
  { ten: 'etcd rỗng, snapshot hỏng checksum', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: false, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
];
function chon(c) {
  if (c.etcd_con_du_lieu &amp;&amp; !c.apiserver_len) return ['SỬA apiserver (manifest/chứng chỉ/cờ)', 'dữ liệu còn nguyên — khôi phục sẽ ghi đè bằng bản CŨ hơn, đừng đụng'];
  if (c.etcd_con_du_lieu &amp;&amp; c.mat_tai_nguyen &amp;&amp; c.mat_co_trong_git) return ['ÁP LẠI từ Git (kubectl apply -k)', 'nhanh nhất, không mất thay đổi nào sau snapshot; chỉ đúng nếu mọi thứ mất đều có trong Git'];
  if (c.etcd_con_du_lieu &amp;&amp; c.mat_tai_nguyen) return ['ĐỌC kỹ cái gì mất, khôi phục TỪNG PHẦN nếu được', 'có đối tượng không nằm trong Git; khôi phục toàn bộ sẽ cuốn cả trạng thái khác về quá khứ'];
  if (!c.snapshot_hop_le) return ['DỰNG LẠI cụm từ bản vẽ rồi áp lại từ Git', 'không có snapshot dùng được; dữ liệu nằm ngoài Git (PV, Secret tay) có thể mất'];
  if (c.tuoi_snapshot_phut &lt;= c.rpo_phut) return ['KHÔI PHỤC từ snapshot, rồi đối chiếu với Git', 'snapshot nằm trong mức mất dữ liệu cho phép'];
  return ['KHÔI PHỤC từ snapshot + áp lại từ Git + BÁO khoảng mất dữ liệu', &#96;snapshot cũ &#36;{c.tuoi_snapshot_phut - c.rpo_phut} phút quá RPO — phải nói thẳng với người dùng&#96;];
}
console.log('BẢNG LUẬT do bài tự đặt (không phải quy tắc của Kubernetes). Đầu vào = những gì bạn đã KIỂM trước khi chọn.');
for (const c of ca) { const [duong, vi] = chon(c); console.log(&#96;&#92;n• &#36;{c.ten}&#92;n  → &#36;{duong}&#92;n    vì: &#36;{vi}&#96;); }</code></pre>
<div class="out">BẢNG LUẬT do bài tự đặt (không phải quy tắc của Kubernetes). Đầu vào = những gì bạn đã KIỂM trước khi chọn.

• S1 apiserver chết vì tên tệp chứng chỉ
  → SỬA apiserver (manifest/chứng chỉ/cờ)
    vì: dữ liệu còn nguyên — khôi phục sẽ ghi đè bằng bản CŨ hơn, đừng đụng

• Ai đó xoá namespace team-b
  → ÁP LẠI từ Git (kubectl apply -k)
    vì: nhanh nhất, không mất thay đổi nào sau snapshot; chỉ đúng nếu mọi thứ mất đều có trong Git

• S4 etcd rỗng, snapshot còn mới
  → KHÔI PHỤC từ snapshot, rồi đối chiếu với Git
    vì: snapshot nằm trong mức mất dữ liệu cho phép

• etcd rỗng, snapshot cũ hơn RPO
  → KHÔI PHỤC từ snapshot + áp lại từ Git + BÁO khoảng mất dữ liệu
    vì: snapshot cũ 1560 phút quá RPO — phải nói thẳng với người dùng

• etcd rỗng, snapshot hỏng checksum
  → DỰNG LẠI cụm từ bản vẽ rồi áp lại từ Git
    vì: không có snapshot dùng được; dữ liệu nằm ngoài Git (PV, Secret tay) có thể mất</div>
<p>Note the second case: the team-b namespace was deleted by mistake, but the right path is to re-apply from Git, not to restore etcd — provided everything lost lives in Git. That is why lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> keeps the namespace bootstrap kit in the repo: it turns a "heavy" incident into one command. The third case is this lesson's S4: etcd empty, snapshot recent, so the path is a restore.</p>
<p>Commands on your cluster. Run them only when S1–S3 are done and the cluster is green, and the snapshot from the preparation step already sits on the store machine. The <code>until … crictl ps --name etcd -q</code> loop is a mandatory wait: removing the manifest only tells the kubelet to stop etcd, the container can live a few more seconds and still hold the files in <code>/var/lib/etcd</code> open; rename the directory then and etcd keeps writing into the renamed directory (or is caught mid-write). The card's undo must wait the same way.</p>
<pre><code class="language-bash"># Run in a root shell (backup files and the password are root-only): sudo -s; export KUBECONFIG=/etc/kubernetes/admin.conf
# ===== BREAKER (on cp1) — S4: run ONLY when S1–S3 are done and the cluster is green =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo mkdir -p /root/gameday
sudo mv /etc/kubernetes/manifests/etcd.yaml /root/gameday/etcd.yaml
# wait until the kubelet has fully stopped the etcd container before renaming the data directory (otherwise etcd still has the files open and keeps writing into them)
until [ -z "$(sudo crictl ps --name etcd -q)" ]; do sleep 2; done
sudo mv /var/lib/etcd /var/lib/etcd.gameday
sudo mv /root/gameday/etcd.yaml /etc/kubernetes/manifests/etcd.yaml
# ===== FIXER =====
# 1. kubectl answers — but does the cluster still have its "house"?
kubectl get ns
kubectl -n team-a get deploy,cm
# 2. fetch the newest snapshot from the STORE machine, verify the checksum, decrypt, gunzip, read its status (the 13.2 chain, part B)
scp backup@10.0.0.20:/srv/etcd-backups/'etcd-*.db.gz.enc*' /tmp/
f=$(ls -1 /tmp/etcd-*.db.gz.enc | sort | tail -n 1)
(cd /tmp &amp;&amp; sha256sum -c "$(basename "$f").sha256")
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "$f" | gunzip &gt; /tmp/restore.db
etcdutl snapshot status /tmp/restore.db --write-out=table
# 3. restore with the script from lesson 4.3 (stop the apiserver, restore into a NEW directory, point the etcd manifest, put the apiserver back)
bash khoi-phuc.sh /tmp/restore.db
# 4. proof you went back to the right moment: the namespaces are back, the post-snapshot marker is GONE
kubectl get ns
kubectl -n team-a get configmap game-day-marker
bash nghiem-thu.sh
# The breaker's emergency undo (only if no restore happened yet, and only on an emergency stop): see the "undo" section of card s4</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after the break, <code>kubectl get ns</code> still runs but lists only system namespaces, <strong>without</strong> <code>team-a</code> and <code>team-b</code>; <code>etcdutl snapshot status</code> prints a table (hash, revision, total keys, size) for the snapshot file. After running the lesson 4.3 script and waiting for the apiserver to come back, <code>kubectl get ns</code> shows the two namespaces again, while <code>kubectl -n team-a get configmap game-day-marker</code> reports NotFound — the marker planted AFTER the snapshot has vanished, as expected. <strong>Done when:</strong> both namespaces are back, the marker is gone, the acceptance script is green, and you can state in one sentence what changed after the snapshot (here: only the marker). Suggested limit: 30 minutes. A restore may make pods restart; that is normal.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — restoring when a re-apply from Git was enough.</strong> "Just to be safe" are the most dangerous words in an incident. Restoring etcd sounds like the safest option, but it sweeps the whole cluster into the past: every Secret, every quota, every valid change a colleague made after the snapshot is lost, including things that were NOT broken. Before restoring, the fixer must be able to answer two questions in words: "what will I lose?" and "is there a lighter path?".</p></div>
<h3>9. Scoring with numbers: detection, recovery, and what few people measure</h3>
<p>The scribe records six timestamps per round: break, detection, first hypothesis, fix, acceptance, and every hint tier used. From these come two numbers common in operations. <strong>Time to detect</strong> (often shortened to MTTD, <em>mean time to detect</em> — the average time from failure to knowing about it) and <strong>time to restore</strong> (MTTR, <em>mean time to restore</em> — the average time until the service is healthy again; the R is read as recover or repair in places, so when you talk to someone ask which moment to which moment they count). This lesson chooses: restore is counted up to the ACCEPTANCE timestamp, not up to "the first command that worked".</p>
<p>The points below are this lesson's own for learning (+3 for naming the true root cause, +3 for having acceptance, +3 for finishing within the time, +1 for writing a note, minus 1 for each hint tier). They are NOT an industry standard and must never be used to rank people: the points exist to show you where to practise. The data is a SAMPLE LOG made up for the lesson, not anyone's measurement.</p>
<pre><code class="language-yaml"># NHẬT KÝ MẪU do bài tự đặt để tập tính điểm — KHÔNG phải số đo thật của ai. Giờ tính bằng phút kể từ lúc người phá bấm "bắt đầu".
ngay: "mẫu"
luot:
  - id: S1
    budget_minutes: 15
    injected: 0
    detected: 2
    first_hypothesis: 5
    root_cause_named: true      # người sửa nói đúng nguyên nhân gốc TRƯỚC khi sửa
    fixed: 9
    verified: 11                # chạy bộ nghiệm thu, không chỉ nhìn một lệnh
    hints_used: 1
    note_written: true
  - id: S2
    budget_minutes: 15
    injected: 0
    detected: 6
    first_hypothesis: 14
    root_cause_named: true
    fixed: 19
    verified: 21
    hints_used: 2
    note_written: true
  - id: S3
    budget_minutes: 10
    injected: 0
    detected: 3
    first_hypothesis: 4
    root_cause_named: false     # chạy lại kubelet nhưng quên hỏi enable/disable
    fixed: 6
    verified: 7
    hints_used: 0
    note_written: false
  - id: S4
    budget_minutes: 30
    injected: 0
    detected: 4
    first_hypothesis: 9
    root_cause_named: true
    fixed: 36
    verified: null              # chưa chạy xong bộ nghiệm thu khi hết giờ
    hints_used: 1
    note_written: true</code></pre>
<pre><code class="language-javascript">// Tính MTTD/MTTR và điểm học tập từ nhật ký mẫu. Công thức điểm do bài tự đặt (KHÔNG phải chuẩn ngành): điểm để HỌC, không để xếp hạng người.
import fs from 'node:fs';
import yaml from 'js-yaml';
const nk = yaml.load(fs.readFileSync('chay/cka-13-3-dien-tap-su-co/mau/nhat-ky-dien-tap.yaml', 'utf8'));
console.log(&#96;Nhật ký: &#36;{nk.ngay} (dữ liệu tự đặt, không phải đo thật)&#96;);
console.log('Công thức mỗi lượt (tối đa 10): +3 nêu đúng nguyên nhân gốc, +3 có nghiệm thu, +3 trong giới hạn giờ, +1 có ghi chú; trừ 1 cho mỗi bậc gợi ý đã xem; sàn 0.');
console.log('');
console.log('lượt  phát hiện  khôi phục  giới hạn  đúng giờ  nghiệm thu  gợi ý  điểm');
let tongTtd = 0, tongTtr = 0, nTtr = 0, tongDiem = 0;
for (const l of nk.luot) {
  const ttd = l.detected - l.injected;
  const ttr = l.verified == null ? null : l.verified - l.injected;
  const dungGio = ttr != null &amp;&amp; ttr &lt;= l.budget_minutes;
  let d = (l.root_cause_named ? 3 : 0) + (l.verified != null ? 3 : 0) + (dungGio ? 3 : 0) + (l.note_written ? 1 : 0) - l.hints_used;
  d = Math.max(0, d);
  tongTtd += ttd; tongDiem += d; if (ttr != null) { tongTtr += ttr; nTtr++; }
  console.log(&#96;&#36;{l.id.padEnd(5)} &#36;{(ttd + ' ph').padEnd(10)} &#36;{(ttr == null ? 'chưa xong' : ttr + ' ph').padEnd(10)} &#36;{(l.budget_minutes + ' ph').padEnd(9)} &#36;{(dungGio ? 'có' : 'không').padEnd(9)} &#36;{(l.verified != null ? 'có' : 'không').padEnd(11)} &#36;{String(l.hints_used).padEnd(6)} &#36;{d}&#96;);
}
console.log('');
console.log(&#96;Trung bình thời gian tới lúc phát hiện: &#36;{(tongTtd / nk.luot.length).toFixed(2)} phút (&#36;{nk.luot.length} lượt)&#96;);
console.log(&#96;Trung bình thời gian tới lúc nghiệm thu xong: &#36;{(tongTtr / nTtr).toFixed(2)} phút (chỉ &#36;{nTtr} lượt đã nghiệm thu; lượt chưa xong KHÔNG được tính trung bình — phải ghi riêng)&#96;);
console.log(&#96;Tổng điểm: &#36;{tongDiem}/&#36;{nk.luot.length * 10}&#96;);
const khoang = nk.luot.map((l) =&gt; ({ id: l.id, cho: l.first_hypothesis - l.detected }));
const lau = khoang.sort((a, b) =&gt; b.cho - a.cho)[0];
console.log(&#96;Khoảng "biết có lỗi → có giả thuyết" dài nhất: &#36;{lau.id} (&#36;{lau.cho} phút) — chỗ nên luyện trước&#96;);</code></pre>
<div class="out">Nhật ký: mẫu (dữ liệu tự đặt, không phải đo thật)
Công thức mỗi lượt (tối đa 10): +3 nêu đúng nguyên nhân gốc, +3 có nghiệm thu, +3 trong giới hạn giờ, +1 có ghi chú; trừ 1 cho mỗi bậc gợi ý đã xem; sàn 0.

lượt  phát hiện  khôi phục  giới hạn  đúng giờ  nghiệm thu  gợi ý  điểm
S1    2 ph       11 ph      15 ph     có        có          1      9
S2    6 ph       21 ph      15 ph     không     có          2      5
S3    3 ph       7 ph       10 ph     có        có          0      6
S4    4 ph       chưa xong  30 ph     không     không       1      3

Trung bình thời gian tới lúc phát hiện: 3.75 phút (4 lượt)
Trung bình thời gian tới lúc nghiệm thu xong: 13.00 phút (chỉ 3 lượt đã nghiệm thu; lượt chưa xong KHÔNG được tính trung bình — phải ghi riêng)
Tổng điểm: 23/40
Khoảng "biết có lỗi → có giả thuyết" dài nhất: S2 (8 phút) — chỗ nên luyện trước</div>
<p>Read the output like a facilitator. The last two lines are the most valuable part, not the total. The "from knowing about the fault to having a hypothesis" line shows round S2 lost eight minutes between seeing the fault and stating a hypothesis, meaning most of the time went into THINKING, not typing. That is cured with a printed decision tree, not by typing faster. And the average line says outright that it counts only the three rounds that were accepted: folding in the unfinished S4 would make the number look better than reality.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — dropping unfinished rounds from the average.</strong> An average restore time that counts only the rounds that did restore looks FALSELY GOOD, because the worst round — the one that never finished — disappears from the sample. Always report "N rounds, M unfinished". It is a classic statistics mistake, and a spot where interviewers like to ask a follow-up.</p></div>
<h3>10. A blameless postmortem: ask "how did the system allow this", not "who"</h3>
<p>A postmortem (an analysis after an incident) has one core idea: <strong>the person who broke it was almost always an ordinary person acting correctly on the information they had at that moment</strong>. If a root cause ends with a name, you have only reached the first step. Ask on: why did the system let an ordinary person do that with no guard rail? Why did no tool warn beforehand? A blameless culture does not mean "nobody is responsible"; it puts responsibility on FIXING the system, with an owner and a due date. The chapter "Postmortem Culture: Learning from Failure" in Google's Site Reliability Engineering book describes this practice; the link is at the end of the lesson.</p>
<p>A template of seven sections is enough for a game day and for a real incident: <em>Summary, Impact, Timeline (timestamps in increasing order), Root cause, What went well, What went badly, Actions</em>. The Actions section has three types: <strong>prevent</strong> (so it does not happen), <strong>detect</strong> (so you know sooner), <strong>mitigate</strong> (so a failure hurts less), each row with an owner and a date-form due. Actions like "remind everyone to be more careful" cannot be checked, so they are rejected.</p>
<p>An example straight from cuongthai.com, exactly as the channel owner's operations notes record it. The incident on 18/08/2026: the backend image was built with the wrong Dockerfile (an Alpine base using musl, a glibc build of the Prisma engine), the build was green, the push was green, the swap was green, then the backend restarted endlessly and the API returned 502 for about seven minutes. The blaming way to write it: "Cường built the wrong Dockerfile". The blameless way: "The process allowed an image that had never been run to reach the swap step; only a green build counted as evidence that the image runs." The second sentence leads straight to a checkable action — add a gate before pushing — while the first leads to "be more careful next time".</p>
<p>The checker below is a Node program written for this lesson that reads two sample markdown files. It checks FORM (all sections present, timestamps increasing, actions with owner/due/type, a few well-known blaming phrases) and of course cannot understand the text. Notice that the sentence "Bình quên mở DNS" in the bad sample slips through — it is not in the phrase list — so in the end a human must still read.</p>
<pre><code class="language-text"># Postmortem — S2: pod team-a mất DNS sau khi siết chính sách egress

## Tóm tắt
Trong ngày diễn tập, một chính sách chặn mặc định chiều đi được áp lên namespace team-a. Mọi pod của team-a không phân giải được tên. Cụm phục hồi sau 21 phút (số mẫu).

## Tác động
Ứng dụng labflow-web ở team-a không gọi được dịch vụ nào khác. team-b không bị ảnh hưởng. Không có khách thật (môi trường diễn tập).

## Dòng thời gian
- 00:00 chính sách default-deny-egress được áp lên team-a
- 00:06 người sửa chạy &#96;nslookup&#96; từ pod thử trong team-a thì báo lỗi phân giải tên
- 00:14 người sửa đưa ra giả thuyết: chiều đi bị chặn, DNS là nạn nhân đầu tiên
- 00:19 áp chính sách cho phép DNS tới CoreDNS
- 00:21 bộ nghiệm thu xanh

## Nguyên nhân gốc
Quy trình xét duyệt chính sách mạng không có bước kiểm "pod còn gọi được DNS và các đích cần thiết không". Chính sách được viết đúng cú pháp nhưng chưa ai thử trên namespace giống thật trước khi áp.

## Điều đã làm tốt
- Giữ lệnh hoàn tác sẵn nên phạm vi chỉ một namespace.
- Người sửa tách câu hỏi "IP có tới không" khỏi "tên có phân giải không".

## Điều chưa tốt
- Mất 8 phút từ lúc biết lỗi tới lúc có giả thuyết vì không có cây quyết định in sẵn.

## Hành động
| Việc | Loại | Người nhận | Hạn |
|---|---|---|---|
| Thêm bước thử "nslookup từ pod mẫu" vào danh sách duyệt chính sách mạng | phòng ngừa | An | 2026-12-20 |
| Thêm probe DNS vào bộ nghiệm thu | phát hiện | Bình | 2026-12-22 |
| In cây quyết định "IP trước, tên sau" vào runbook | giảm thiểu | Chi | 2026-12-24 |</code></pre>
<pre><code class="language-javascript">// Bộ kiểm HÌNH THỨC của một postmortem — do bài tự đặt. Nó bắt được thiếu mục, giờ lộn xộn, hành động thiếu người/hạn
// và vài cụm từ đổ lỗi quen thuộc; nó KHÔNG đọc hiểu được văn bản, nên không thay thế người đọc.
import fs from 'node:fs';
const D = 'chay/cka-13-3-dien-tap-su-co/mau';
const MUC = ['Tóm tắt', 'Tác động', 'Dòng thời gian', 'Nguyên nhân gốc', 'Điều đã làm tốt', 'Điều chưa tốt', 'Hành động'];
const DO_LOI = [/lỗi (cẩu thả|bất cẩn)/i, /do [A-ZÀ-Ỹ][a-zà-ỹ]+ (không|quên|sai|làm)/, /(quên|sai|làm hỏng) bởi/i, /không cẩn thận/i, /nhắc [A-ZÀ-Ỹ][a-zà-ỹ]+ /, /cẩn thận hơn/i, /chú ý hơn/i];
function kiem(f) {
  const t = fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'); const loi = [];
  for (const m of MUC) if (!new RegExp(&#96;^## &#36;{m}&#92;&#92;s*$&#96;, 'm').test(t)) loi.push(&#96;thiếu mục "&#36;{m}"&#96;);
  const tl = t.split(/^## Dòng thời gian&#92;s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const gio = [...tl.matchAll(/^- (&#92;d&#92;d):(&#92;d&#92;d)&#92;s/gm)].map((x) =&gt; Number(x[1]) * 60 + Number(x[2]));
  if (gio.length &lt; 3) loi.push(&#96;dòng thời gian có &#36;{gio.length} mốc giờ dạng "- hh:mm", cần ít nhất 3&#96;);
  else if (gio.some((g, i) =&gt; i &amp;&amp; g &lt; gio[i - 1])) loi.push('các mốc giờ không tăng dần');
  const hd = t.split(/^## Hành động&#92;s*$/m)[1] ?? '';
  const dong = hd.split('&#92;n').filter((l) =&gt; l.startsWith('|') &amp;&amp; !/^&#92;|&#92;s*(Việc|-)/.test(l));
  if (dong.length === 0) loi.push('mục Hành động không có hàng nào dạng bảng "việc | loại | người nhận | hạn"');
  for (const l of dong) {
    const o = l.split('|').map((x) =&gt; x.trim()).filter(Boolean);
    if (o.length &lt; 4 || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(o[3] ?? '')) loi.push(&#96;hành động thiếu người nhận hoặc hạn dạng YYYY-MM-DD: "&#36;{(o[0] ?? '').slice(0, 40)}"&#96;);
    if (o[1] &amp;&amp; !/^(phòng ngừa|phát hiện|giảm thiểu)$/.test(o[1])) loi.push(&#96;loại hành động lạ: "&#36;{o[1]}"&#96;);
  }
  if (/^- (Nhắc|Cẩn thận)/m.test(hd)) loi.push('hành động kiểu "nhắc nhở/cẩn thận hơn" không kiểm được — đổi thành thay đổi quy trình hoặc công cụ');
  for (const re of DO_LOI) { const m = t.match(re); if (m) loi.push(&#96;cụm từ đổ lỗi vào người: "&#36;{m[0]}"&#96;); }
  return loi;
}
for (const f of ['postmortem-tot.md', 'postmortem-xau.md']) {
  const loi = kiem(f);
  console.log(&#96;&#36;{f}: &#36;{loi.length === 0 ? 'ĐẠT hình thức' : &#96;&#36;{loi.length} vấn đề&#96;}&#96;);
  for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
}</code></pre>
<div class="out">postmortem-tot.md: ĐẠT hình thức
postmortem-xau.md: 10 vấn đề
  - thiếu mục "Tác động"
  - thiếu mục "Điều đã làm tốt"
  - thiếu mục "Điều chưa tốt"
  - dòng thời gian có 0 mốc giờ dạng "- hh:mm", cần ít nhất 3
  - mục Hành động không có hàng nào dạng bảng "việc | loại | người nhận | hạn"
  - hành động kiểu "nhắc nhở/cẩn thận hơn" không kiểm được — đổi thành thay đổi quy trình hoặc công cụ
  - cụm từ đổ lỗi vào người: "lỗi cẩu thả"
  - cụm từ đổ lỗi vào người: "không cẩn thận"
  - cụm từ đổ lỗi vào người: "Cẩn thận hơn"
  - cụm từ đổ lỗi vào người: "chú ý hơn"</div>
<div class="pitfall co-tieu-de"><p><strong>Trap — a postmortem written and then put in a drawer.</strong> A postmortem with no actions that have an owner and a due date is just a short story. Two weeks later, open the list again: which actions are closed, which drifted? Add a row to the 13.2 operations ledger to review open actions regularly. The form checker catches "no due date", but only a person catches "nobody did it".</p></div>
<h3>11. What if… and real incidents</h3>
<ul><li><strong>What if the breaker also loses the ssh path to the node?</strong> That is why rule 3 exists. If it still happens, the emergency entrance is the virtual-machine platform's console (Multipass, UTM, VirtualBox… each has a way to open a command window without the network). Write how to open it on the card BEFORE the game, not when you need it.</li>
<li><strong>What if a round runs out of time unfinished?</strong> The facilitator runs the card's undo (or finishes it together with the fixer), records the round as "unfinished" and does NOT delete it from the log. An unfinished round often teaches the most, and deleting it makes the average look falsely good (section 9).</li>
<li><strong>What if the snapshot turns out broken right at S4?</strong> The S4 card already carries an emergency-stop condition for this, and because the breaker RENAMED the data directory (did not delete it), the undo puts the old ledger back intact. That is the concrete payoff of rule 2.</li>
<li><strong>What if you want to do this on a customer's or a production cluster?</strong> Never without written approval (a change request), a realistic test environment as the main rehearsal place, and an announced time window. Drills on production should start very small, and that is for the team that owns the cluster.</li>
<li><strong>What if your cluster is managed (EKS, GKE, AKS)?</strong> You have no access to the machines running the control plane, so S1 and S4 cannot be done as written: the provider handles that part. A game day then focuses on nodes, networking, add-ons, quotas, the upgrade process and the channel to the provider — still real work for the team.</li></ul>
<p><strong>Two real incidents, to remember that a game day does not prevent everything.</strong> On 14/03/2023 Reddit had the "Pi-Day" outage while upgrading a cluster from 1.23 to 1.24: a label on the control-plane nodes was dropped, and the Calico configuration relied on that label and picked the wrong nodes. On 08/03/2023 Datadog had an incident connected to a systemd patch that affected routes managed by Cilium. Both companies published public write-ups; the k8s.af catalogue (link at the end of the lesson) collects the URLs. What is worth learning is not "where they went wrong" but the structure: a valid change (an upgrade, a patch) touched an IMPLICIT ASSUMPTION that nobody had written down.</p>
<p><strong>Which mechanism can prevent it, and which cannot?</strong> A game day prevents known process faults: a runbook with a missing step, an unusable snapshot, a lost way in, slow recognition of symptoms. It does NOT prevent what nobody ever thought to put on a card, like the two cases above. What it gives you is different: when something strange happens, the team is used to walking the debugging tree rung by rung, used to recording time, used to writing a blameless postmortem, so the time from "we know something is wrong" to "we have a hypothesis" gets shorter. That is also the only thing measured in section 9.</p>
<h3>12. How it is done at a company</h3>
<p>On a project with a self-hosted Kubernetes cluster (a bank, telecom or large enterprise customer), a game day is rarely "a fun afternoon". It is part of the operating cycle, and usually looks like this:</p>
<ul><li>The kubeadm configuration lives in Git; upgrades follow a calendar (each minor version is patched only for about a year, so an upgrade calendar is mandatory); etcd backups go automatically off the cluster. <strong>The game day is where you check that all three actually work</strong>: rebuild from Git, restore from the off-cluster backup, measure real time.</li>
<li>The drill runs on a test environment resembling production, with a change request, a time window and a dedicated incident channel. The breaker is not the person responsible for that cluster, or a second person reviews the card.</li>
<li>Certificate-expiry alerts and the runbook for NotReady nodes are exercised in drills: a runbook nobody has followed is not yet a runbook.</li>
<li>The cluster-admin role belongs to only a few people and has a recorded emergency entrance; the game day tests that entrance too (and checks the log that records who used it).</li>
<li>For a managed cluster the provider handles the control plane, but upgrades, add-ons, quotas and scheduling are still the team's job — that is what the drill covers.</li>
<li>The postmortem is reviewed in a meeting with leadership present, actions have owners in the work tracker, and they are reviewed on a schedule.</li></ul>
<p><strong>How will an Intern DevOps meet this in the first week on a project?</strong> Almost surely you get the scribe role: record exact times for each milestone, run the acceptance script when told, draft the postmortem from the template. Ask in advance: "which channel is the incident channel, where does the acceptance script live, where is the team's postmortem template?" Those three questions show you understood how the team works, not only the commands.</p>
<h3>13. What about cuongthai.com, and when does this pay off</h3>
<p>cuongthai.com has no cluster: one VPS, Docker Compose, images built on the home machine and then pulled and swapped by the script <code>deploy-nha.sh</code>. So what does its "game day" look like? Much smaller, but the same frame. The incident of 18/08/2026 (a backend image on an Alpine base with a glibc build of the Prisma engine, seven minutes of 502) is already a ready-made scenario card: <em>break</em> = swap in an image that has never been test-run; <em>symptom</em> = the container restarts endlessly; <em>fix</em> = go back to the old image; <em>acceptance</em> = smoke-test the core GET routes; <em>action</em> = a gate before pushing. You lived through exactly this cycle once; what was missing was the clock and a scribe. Another incident on the same day: a deploy died with <code>no space left on device</code> when the VPS disk had 1.8 GB left — and that disk also holds PostgreSQL. That is a relative of etcd running out of space or a slow disk (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>): the place that keeps the "ledger" must not share a disk with whatever eats disk.</p>
<p>For a VPS the right level is: once a quarter, an afternoon of breaking and fixing yourself by short cards (swap in a bad image, stop a container something depends on, fake a full disk with one large file), with a stopwatch, and a short postmortem. If you have a PostgreSQL backup, rehearse restoring it into a temporary database, never touching production. No four roles, no YAML cards needed.</p>
<p>When is a full game day with four roles, cards with a checker and scoring, like this lesson, worth it? When two or more people share the on-call for the cluster, when paying customers or a service-level commitment exist, when the cluster lives long enough for people to leave and new ones to join, and when an hour of downtime costs more than a practice session. Below that threshold, one person who can walk the debugging tree and holds a backup that has been restore-tested is enough. <em>You will study in depth</em> in the course <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (in preparation): on-call, severity levels, postmortem meetings.</p>
<h3>14. Exam-style task (a practice exercise — not a leaked real question)</h3>
<p><strong>A self-written practice task, suggested time 8 minutes.</strong> The namespace <code>payments</code> already has a NetworkPolicy <code>deny-all-egress</code> (empty <code>podSelector</code>, <code>policyTypes: [Egress]</code>). Pods labelled <code>app=api</code> need to resolve DNS (CoreDNS in kube-system, label <code>k8s-app=kube-dns</code>) and call pods labelled <code>app=db</code> on TCP 5432 in the same namespace. You must not edit or delete <code>deny-all-egress</code>. Create a NetworkPolicy named <code>api-egress</code> that selects only the <code>app=api</code> pods.</p>
<p>Solution: NetworkPolicy has no dedicated <code>kubectl create</code> command, so you write YAML (in an exam room, open the documentation page and copy the example), apply it with <code>kubectl apply</code>, then verify. Policies are additive, so the new policy only needs to ADD permission; the deny-all stays. Remember both UDP and TCP for 53, and the two CoreDNS selectors live in the SAME <code>to</code> element.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress
  namespace: payments
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
    - to:
        - podSelector:
            matchLabels:
              app: db
      ports:
        - protocol: TCP
          port: 5432</code></pre>
<pre><code class="language-bash"># Practice task (self-written): 8 minutes. The namespace payments already has the NetworkPolicy deny-all-egress (empty podSelector, policyTypes Egress). Pods app=api need DNS and must call pods app=db on TCP 5432 in the same namespace.
# Solution: do NOT edit/delete deny-all-egress; add ONE new policy selecting only app=api
kubectl -n payments get networkpolicy
kubectl apply -f mang/de-thi-api-egress.yaml
# Verify: the policy has the right selector and two rules; test from an api pod
kubectl -n payments describe networkpolicy api-egress
kubectl -n payments exec deploy/api -- nslookup kubernetes.default</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>kubectl -n payments get networkpolicy</code> lists two policies after applying (deny-all-egress and api-egress); <code>describe</code> shows the pod selector <code>app=api</code> and two egress rules; <code>nslookup</code> from an api pod returns an address. The <code>payments</code> namespace and the api/db pods are assumptions of the task — you build them yourself on a kind cluster or the 3 VMs before you start. <strong>Done when:</strong> the new policy applies, deny-all-egress is untouched, and nslookup succeeds within the suggested time. This is a self-written practice exercise, not a real exam question.</p></div>
<h3>15. What the interviewer will ask</h3>
<p><strong>Question 1 (intern/fresher): "What is a game day, and why not just write a runbook and be done?"</strong></p>
<p><em>Model answer:</em> A game day is a session where you deliberately break one thing in a controlled way, on an environment with no real customers, to practise fixing it against a clock. A runbook is paper; only when someone follows it under pressure do you learn which step is missing and which backup really restores. <em>Follow-up:</em> "How do you know the breaking session is safe?" — the card has an undo command, a narrow target, stop conditions, preserved access, and the session starts and ends green. <em>Common mistake:</em> saying "to see whether the cluster can take it" without mentioning the learning goal and the way back.</p>
<p><strong>Question 2 (fresher → 1 year): "<code>kubectl get nodes</code> says it cannot connect to port 6443. What do you do first?"</strong></p>
<p><em>Model answer:</em> kubectl depends on the apiserver, so I go straight onto the control-plane node over ssh: is kubelet running, <code>crictl ps -a</code> to see whether the apiserver (and etcd) containers run or have exited, <code>crictl logs</code> to read the error, then compare the manifests in <code>/etc/kubernetes/manifests</code> with the certificate files that really exist. <em>Follow-up:</em> "Why not <code>kubectl describe pod</code> on the apiserver?" — because the mirror pod of a static pod is only visible THROUGH the apiserver, and the apiserver is exactly what is dead. <em>Common mistake:</em> restarting kubelet or the whole machine "to be sure", or running <code>kubeadm reset</code> — which deletes the very things needed to diagnose.</p>
<p><strong>Question 3 (1–2 years): "When should you NOT restore etcd from a snapshot?"</strong></p>
<p><em>Model answer:</em> When etcd still holds its data and only the apiserver is broken (a restore overwrites with an older copy), and when what was lost can be re-applied from Git (for example a namespace deleted by mistake). A restore returns the whole cluster to the snapshot's moment and loses every change after it. <em>Follow-up:</em> "After restoring, how do you know you went back to the right copy?" — compare with a marker planted after the snapshot (it must vanish), read <code>etcdutl snapshot status</code> before restoring, and record what changed. <em>Common mistake:</em> restoring "to be safe", or restoring from a copy whose checksum was never verified or that was never unpacked.</p>
<p><strong>Question 4 (3+ years): "Design a game day for a bank customer's production cluster."</strong></p>
<p><em>Model answer:</em> Do it on a production-like test environment first; production only later, very small, with a change request and an announced window. Each scenario is a card: reversible break commands, an undo, a time limit, stop conditions, preserved access, checkable acceptance. There is a breaker, a fixer, a scribe and a facilitator; the breaker is not the cluster owner. It ends with a blameless postmortem, actions with owners and due dates, reviewed on a schedule. <em>Follow-up:</em> "How do you show the game day improved anything?" — the trend of time from detection to hypothesis and to acceptance across sessions, the share of actions closed, the number of runbook steps corrected. <em>Common mistake:</em> turning the scores into a personal ranking, which brings blame culture back and teaches people to hide mistakes.</p>
<h3>16. Related knowledge — where to go next</h3>
<ul><li>The next lesson in the final chapter: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4 — Hand-over: the runbook, the upgrade calendar and presenting the project in an interview</a> — where today's postmortems become runbooks.</li>
<li>Debugging skill in general, not only for clusters: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Which layer is wrong: DNS, TLS, proxy, application</a> — the same "one question isolates one layer" thinking as round S2.</li>
<li>When the cluster is on call for real incidents and needs continuous watching: the course <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (metrics, alerts) and the course <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (in preparation).</li>
<li>Exam preparation: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2 — Tips for the 2-hour exam</a>; every round S1–S4 is a timed practice task.</li></ul>
<h3>🛠 LabFlow project — attached to step 13.3</h3>
<p>The course's running project is "the self-administered LabFlow cluster". In chapter 13 you build (13.1), operate (13.2) and today you rehearse. Hand in: a <code>gameday/</code> directory in the cluster's repo containing (1) the four scenario cards S1–S4 passing <code>01-kiem-the-kich-ban.mjs</code> (your cards, with targets changed to fit your cluster if needed); (2) the real log of one game day in the form of <code>nhat-ky-dien-tap.yaml</code> — your own data, not the sample copied; (3) one postmortem for EACH round, passing the form checker; (4) the "Actions" of the postmortems added to the 13.4 runbook. <strong>Done when:</strong> the card checker reports every card of yours allowed; <code>05-cham-diem.mjs</code> runs on your log and states how many rounds were unfinished; every postmortem passes the form checker, and you re-read them yourself to make sure no sentence ends with a name.</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-13-3-dien-tap-su-co/01-kiem-the-kich-ban.mjs</code>. Open <code>kich-ban/x-the-xau.yaml</code> and fix it until the card PASSES (narrow target, add <code>undo</code>, <code>abort_when</code>, <code>keep_access</code>, three <code>hints</code> tiers, <code>accept</code>, remove <code>rm</code> and <code>kubeadm reset</code>, reduce the time), then run again until it prints 5/5.</li>
<li>Run <code>04-phong-bi.mjs</code>, change the seed <code>20261211</code> to another number and predict how the order of S1–S3 will differ. Recompute one hash yourself with <code>node -e</code> and <code>createHash('sha256')</code>.</li>
<li>On the 3 VMs: prepare (<code>lenh/00-chuan-bi.sh</code>), then do round S1 with a sealed envelope or with a friend. Record the times in a copy of <code>mau/nhat-ky-dien-tap.yaml</code> (change <code>ngay</code>, put in your own numbers).</li>
<li>Run <code>05-cham-diem.mjs</code> on your log (change the file path in the code) and read the line about the gap from knowing the fault to having a hypothesis.</li>
<li>Copy <code>mau/postmortem-tot.md</code> into a postmortem for your S1 round, add the file name to the array in <code>07-kiem-postmortem.mjs</code> and run it.</li></ol>
<p><strong>Done when:</strong> step 1 prints the line <code>5/5 thẻ được phép đem ra diễn tập</code>, and step 5 prints <code>ĐẠT hình thức</code> for your postmortem.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">game day</span><span class="v">A session that deliberately breaks one thing in a controlled way to practise fixing it against a clock.</span></div>
  <div class="kv"><span class="k">blast radius</span><span class="v">The part of the system affected if an action goes wrong; the scenario card keeps it small: one node or one namespace.</span></div>
  <div class="kv"><span class="k">runbook</span><span class="v">A step-by-step document for handling one kind of incident so someone else can cover the shift.</span></div>
  <div class="kv"><span class="k">postmortem</span><span class="v">A record of what happened, why the system allowed it and what will keep it from recurring.</span></div>
  <div class="kv"><span class="k">blameless</span><span class="v">A culture that asks "how did the system allow this" instead of "whose fault was it".</span></div>
  <div class="kv"><span class="k">MTTD / MTTR (time to detect / restore)</span><span class="v">Two average numbers that measure response; always ask "from which moment to which" and whether any round is unfinished.</span></div>
  <div class="kv"><span class="k">RPO (recovery point objective)</span><span class="v">The maximum span of data you accept losing; it decides how often to snapshot.</span></div>
  <div class="kv"><span class="k">commit–reveal</span><span class="v">Store the hash of the answer first and open the answer later to prove you did not change your mind.</span></div>
</div>
<h3>📌 Summary</h3>
<ul><li>A game day turns "knowing how to fix" into "fixing within the time": one thing broken at a time, with a card, an undo, a clock, starting and ending green.</li>
<li>A scenario card must be reversible (rename, never delete), keep the way in and carry stop conditions written in advance; a form checker catches omissions but does not replace a reviewer.</li>
<li>Four rounds: an apiserver manifest with one wrong letter (compare flags ↔ files), an egress policy that forgot DNS (probes do not catch a broken way out), a kubelet stopped and disabled (fix the cause too), an empty etcd (restore selectively).</li>
<li>Restoring etcd is a sledgehammer: before using it ask whether etcd still has data, what was lost, whether it is in Git, whether the snapshot is usable and how fresh it is.</li>
<li>Score with numbers but for learning: report how many rounds were unfinished, and watch the gap from knowing the fault to having a hypothesis.</li>
<li>A blameless postmortem ends at the system, with actions that have an owner, a type and a due date; the simulations and checkers in this lesson are learning tools, not real Kubernetes.</li></ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters (kubernetes.io)</span><span class="lc-sub">The official page on debugging clusters: start from the node and component logs — the base of every round.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Create static Pods (kubernetes.io)</span><span class="lc-sub">Why editing a file in the manifests directory fixes the control plane, and how kubelet scans that directory.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies (kubernetes.io)</span><span class="lc-sub">The pod-selection rules, policies adding up, and the OR/AND rule for selectors in a to element.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Disaster recovery (etcd.io, v3.5)</span><span class="lc-sub">The official documentation on restoring etcd from a snapshot, the base of round S4.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Postmortem Culture: Learning from Failure (Google SRE book)</span><span class="lc-sub">The chapter on blameless culture and how to write a postmortem.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🕳️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of public Kubernetes incident write-ups, including the 2023 Reddit and Datadog cases mentioned here.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.3 · Dự án cuối khoá — Ngày diễn tập</span>
<h2>Phá có kiểm soát để biết mình sửa được: bốn kịch bản (control plane, mạng, node, etcd), người phá và người sửa, đồng hồ chạy, rồi một bản postmortem không đổ lỗi</h2>
<p class="lead">Cụm LabFlow đã dựng (13.1) và có nhịp vận hành (13.2). Câu hỏi còn lại là câu khó nhất: khi nó hỏng THẬT, bạn có sửa được trong giờ không, hay chỉ biết sửa khi đã đọc đáp án? Bài này biến câu hỏi đó thành một ngày diễn tập: viết thẻ kịch bản có hoàn tác, phá từng thứ một trong khuôn khổ an toàn, sửa theo đồng hồ, chấm bằng số, và kết bằng postmortem hỏi "hệ thống cho phép chuyện này xảy ra thế nào" thay vì "lỗi của ai". Học xong, bạn có một ngày diễn tập tự chạy lại được, và một hồ sơ để kể trong buổi phỏng vấn.</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-13-3-dien-tap-su-co/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-13-3-dien-tap-su-co/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-1-phuong-phap">10.1 (cây gỡ lỗi từ triệu chứng tới thành phần)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3 (manifest static pod hỏng, crictl, thang phụ thuộc kubelet → etcd → apiserver)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-4-mang-hong">10.4 (mạng hỏng theo từng nấc)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2 (node NotReady)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3 (etcdutl snapshot restore vào thư mục mới)</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-5-dien-tap">4.5 (diễn tập mất control plane, đo thời gian khôi phục)</a>. Bài này KHÔNG dạy lại cách chẩn đoán từng lỗi. Nó thêm bốn thứ chưa bài nào có: (1) thẻ kịch bản có lệnh hoàn tác và bộ kiểm an toàn, (2) cách diễn tập MỘT MÌNH bằng "phong bì niêm phong", (3) bảng chọn đường cứu — sửa tại chỗ, áp lại từ Git hay khôi phục etcd, (4) chấm điểm và postmortem không đổ lỗi, có bộ kiểm hình thức.</p></div>
<h3>1. Bức tranh: diễn tập cứu hoả của toà nhà — có kịch bản, có lối thoát, có đồng hồ</h3>
<p>Toà nhà nào cũng có bình chữa cháy. Toà nhà biết chữa cháy là toà nhà đã diễn tập: ban quản lý báo trước giờ, chọn một tầng, đặt khói giả, bấm đồng hồ, rồi xem ai ra cửa nào mất bao lâu. Quan trọng hơn mọi thứ: họ luôn có người cầm chìa khoá tắt khói giả, và không ai diễn tập trên tầng đang có khách ngủ. <strong>Game day</strong> (ngày diễn tập sự cố) với một cụm Kubernetes cũng đúng như vậy: bạn chủ động làm hỏng MỘT thứ, có kế hoạch, trên cụm không có khách thật, rồi tập sửa trong giới hạn thời gian.</p>
<p>Vì sao cần, khi bài 10.x đã dạy cách gỡ lỗi? Vì biết cách và làm được dưới áp lực là hai thứ khác nhau. Thi CKA là một tác vụ chạy đồng hồ (thi thật 2 giờ, thực hành trên dòng lệnh); đi trực thật thì có thêm người đang hỏi "xong chưa". Ngày diễn tập cho bạn ba thứ mà đọc sách không cho: thời gian bạn thật sự mất, chỗ bạn thật sự kẹt, và những lệnh bạn quên ngay khi bị nhìn.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Bước 1</span><span class="lz-t">Xanh trước</span><span class="lz-d">Chỉ phá khi bộ nghiệm thu 13.1 xanh và có snapshot mới ngoài cụm. Phá một cụm đã hỏng thì không biết lỗi nào của ai.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 2</span><span class="lz-t">Thẻ kịch bản</span><span class="lz-d">Mỗi kịch bản là một thẻ: lệnh phá, lệnh hoàn tác, triệu chứng kỳ vọng, giới hạn giờ, điều kiện dừng khẩn cấp. Thẻ phải qua bộ kiểm.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 3</span><span class="lz-t">Phá một thứ</span><span class="lz-d">Người phá chạy đúng lệnh trong thẻ, ghi giờ. Một lần chỉ một kịch bản, một đích.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 4</span><span class="lz-t">Sửa theo đồng hồ</span><span class="lz-d">Người sửa phát hiện, nêu giả thuyết, sửa, rồi NGHIỆM THU. Mọi mốc giờ được người ghi chép lại.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 5</span><span class="lz-t">Về xanh</span><span class="lz-d">Hết lượt (xong hoặc hết giờ) thì đưa cụm về xanh, bằng cách sửa hoặc bằng lệnh hoàn tác của thẻ.</span></div>
  <div class="lz-step"><span class="lz-k">Bước 6</span><span class="lz-t">Postmortem</span><span class="lz-d">Viết ngay trong ngày: dòng thời gian, nguyên nhân gốc của HỆ THỐNG, điều làm tốt, hành động có người nhận và hạn.</span></div>
</div>
<p>Với Intern DevOps ở dự án outsourcing: tuần đầu bạn gần như chắc chắn không phải người cầm công tắc phá hay người cứu cụm của khách. Việc thật bạn nhận được là <strong>người ghi chép</strong> trong một buổi diễn tập hoặc một sự cố: ghi giờ chính xác, chạy bộ nghiệm thu, dựng postmortem. Làm tốt vai đó là cách nhanh nhất để được tin giao việc nặng hơn, và bài này luyện đủ cả bốn vai.</p>
<h3>2. Người phá, người sửa, người ghi, người chỉ huy — và cách diễn tập khi chỉ có một mình</h3>
<p>Một ngày diễn tập đủ người có bốn vai. Mỗi vai có một điều KHÔNG được làm, và điều cấm đó mới là phần quan trọng:</p>
<table><thead><tr><th>Vai</th><th>Việc</th><th>Điều KHÔNG được làm</th></tr></thead><tbody>
<tr><td>Người phá (breaker)</td><td>Chọn thẻ, chạy lệnh phá, giữ lệnh hoàn tác, quan sát và gợi ý theo bậc khi được hỏi</td><td>Không sửa hộ, không để lộ thẻ, không phá thêm ngoài thẻ</td></tr>
<tr><td>Người sửa (fixer)</td><td>Phát hiện, nêu giả thuyết TRƯỚC khi sửa, sửa, nghiệm thu</td><td>Không xem thẻ; không bỏ qua bước nghiệm thu</td></tr>
<tr><td>Người ghi (scribe)</td><td>Ghi giờ mọi mốc: phá, phát hiện, giả thuyết, sửa, nghiệm thu, bậc gợi ý đã dùng</td><td>Không tham gia sửa — đồng hồ chỉ chính xác khi người ghi không bận tay</td></tr>
<tr><td>Người chỉ huy (facilitator)</td><td>Giữ đồng hồ, quyết định dừng khẩn cấp, chạy hoàn tác khi cần, mở và đóng lượt</td><td>Không chỉ đường cho người sửa; chỉ quyết định dừng hay tiếp</td></tr>
</tbody></table>
<p>Ở dự án thật có thêm một nguyên tắc: <strong>người phá không phải người chịu trách nhiệm cụm đó</strong>, hoặc ít nhất có người thứ hai duyệt thẻ. Lý do giống kiểm duyệt mã: người viết thẻ dễ bỏ sót hậu quả của chính lệnh mình viết.</p>
<h4>Khi chỉ có một mình: phong bì niêm phong</h4>
<p>Bạn tự học một mình, tự phá thì tự biết đáp án, nên không còn là diễn tập. Có hai cách làm khác nhau, và phải phân biệt rõ cái nào giải quyết việc gì. <strong>Cam kết rồi mở</strong> (commit–reveal) chỉ giải quyết việc <em>đổi ý</em>: bạn viết ra thứ tự các kịch bản, trộn ngẫu nhiên, cho mỗi lượt một dòng <code>id|nonce</code>, lưu và công bố trước BĂM SHA-256 của dòng đó, sau này mở dòng gốc để ai cũng tính lại và kiểm được rằng bạn không đổi ý giữa chừng (ví dụ nhận ra lượt 2 hoá ra khó hơn rồi tự nhủ "chắc ban đầu mình định chọn lượt dễ"). Nó <strong>không giấu đáp án</strong>: chính bạn sinh ra id và nonce, và người chạy <code>04-phong-bi.mjs</code> thấy chúng rõ ràng; kể cả khi chỉ in băm, bạn vẫn là người đã biết dữ liệu. Muốn giấu đáp án thật sự thì phải tách người biết khỏi người sửa: để một script tự chạy lệnh phá của lượt kế tiếp mà không in id ra màn hình (ví dụ id chỉ ghi vào một tệp bạn hứa không mở cho tới khi sửa xong), hoặc, hợp lý hơn nếu có bạn học, đổi vai với một người bạn và đưa nhau thẻ đã niêm phong.</p>
<p>Ba từ sẽ gặp trong mã. <strong>SHA-256</strong> là hàm băm: biến một chuỗi bất kỳ thành 64 ký tự thập lục phân cố định, đổi một chữ thì kết quả khác hẳn, và không có cách đảo ngược. <strong>Nonce</strong> (number used once, số dùng một lần) là chuỗi ngẫu nhiên nối vào id trước khi băm. Vì sao phải có nó: id chỉ có 4 giá trị (S1–S4), nên băm trần dò ra ngay, ai đó băm thử cả bốn rồi so; nonce 128 bit làm việc dò thành bất khả thi. <strong>PRNG</strong> (bộ sinh số giả ngẫu nhiên) sinh dãy số từ một công thức và một hạt giống: cùng hạt giống thì ra đúng cùng dãy.</p>
<p>Bước tiếp theo là chạy thật, bằng <code>node:crypto</code>. Hạt giống của bộ sinh số ngẫu nhiên được cố định chỉ để bạn chạy lại ra đúng những dòng dưới đây; khi diễn tập thật hãy dùng <code>crypto.randomBytes</code>. Kịch bản S4 (etcd) luôn ở cuối vì nó phá cả sổ cái.</p>
<pre><code class="language-javascript">// "Phong bì niêm phong" cho người tự diễn tập một mình: cam kết (commit) rồi mở (reveal). Chạy thật bằng node:crypto.
// LƯU Ý: commit–reveal chỉ chứng minh "không đổi ý"; người chạy mã này vẫn thấy id và nonce trong biến, nên đáp án KHÔNG bị giấu.
import { createHash } from 'node:crypto';
const sha = (s) =&gt; createHash('sha256').update(s).digest('hex');
// PRNG có hạt giống cố định CHỈ để bạn chạy lại ra đúng output này; khi diễn tập thật dùng crypto.randomBytes
function mulberry32(a) { return () =&gt; { a |= 0; a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a &gt;&gt;&gt; 15), 1 | a); t = (t + Math.imul(t ^ (t &gt;&gt;&gt; 7), 61 | t)) ^ t; return ((t ^ (t &gt;&gt;&gt; 14)) &gt;&gt;&gt; 0) / 4294967296; }; }
const rnd = mulberry32(20261211);
const ds = ['S1', 'S2', 'S3'];
for (let i = ds.length - 1; i &gt; 0; i--) { const j = Math.floor(rnd() * (i + 1)); [ds[i], ds[j]] = [ds[j], ds[i]]; }
const thuTu = [...ds, 'S4']; // S4 phá cả sổ cái nên luôn ở cuối ngày
console.log('Người phá xáo thứ tự, rồi viết ra MỘT dòng cam kết cho mỗi lượt (id|nonce). Công bố băm trước, mở sau.');
const hex32 = () =&gt; Math.floor(rnd() * 2 ** 32).toString(16).padStart(8, '0');
const nonce = thuTu.map(() =&gt; hex32() + hex32() + hex32() + hex32()); // 128 bit: đủ dài để không ai dò ngược từ băm
const phong = thuTu.map((id, i) =&gt; ({ luot: i + 1, id, nonce: nonce[i], cam_ket: sha(&#96;&#36;{id}|&#36;{nonce[i]}&#96;) }));
for (const p of phong) console.log(&#96;lượt &#36;{p.luot}: cam kết &#36;{p.cam_ket.slice(0, 24)}…&#96;);
console.log('&#92;nHết ngày, người phá mở phong bì; người sửa tự tính lại để chắc không ai đổi ý giữa chừng:');
for (const p of phong) console.log(&#96;lượt &#36;{p.luot}: id=&#36;{p.id} nonce=&#36;{p.nonce.slice(0, 8)}… → &#36;{sha(&#96;&#36;{p.id}|&#36;{p.nonce}&#96;) === p.cam_ket ? 'KHỚP' : 'LỆCH'}&#96;);
const khai = phong[1].id === 'S2' ? 'S3' : 'S2';
console.log(&#96;&#92;nThử nói dối: lượt 2 thật ra là &#36;{phong[1].id}; nếu người phá khai là &#36;{khai} thì → &#36;{sha(&#96;&#36;{khai}|&#36;{phong[1].nonce}&#96;) === phong[1].cam_ket ? 'KHỚP' : 'LỆCH (bị lộ)'}&#96;);</code></pre>
<div class="out">Người phá xáo thứ tự, rồi viết ra MỘT dòng cam kết cho mỗi lượt (id|nonce). Công bố băm trước, mở sau.
lượt 1: cam kết 6fb2cff61634c77d2fedc63b…
lượt 2: cam kết 785fa145ed71aeae1a751c1b…
lượt 3: cam kết ffe5f917aa8af4c8f64f16ff…
lượt 4: cam kết d559a04c4c33acdd00eac74e…

Hết ngày, người phá mở phong bì; người sửa tự tính lại để chắc không ai đổi ý giữa chừng:
lượt 1: id=S1 nonce=839db798… → KHỚP
lượt 2: id=S3 nonce=bdd35a4e… → KHỚP
lượt 3: id=S2 nonce=8bdf8f81… → KHỚP
lượt 4: id=S4 nonce=7cda04b7… → KHỚP

Thử nói dối: lượt 2 thật ra là S3; nếu người phá khai là S2 thì → LỆCH (bị lộ)</div>
<p>Ý nghĩa của dòng cuối (chỉ là bằng chứng không đổi ý): nếu người phá muốn nói "lượt 2 là S2" trong khi thật ra là S3, băm không khớp và bị lộ ngay. (Đây là chạy thật bằng Node trên máy soạn — macOS arm64, Node 26.8.1; băm phụ thuộc hạt giống nên máy bạn ra đúng chuỗi này nếu giữ nguyên mã.)</p>
<h3>3. Thẻ kịch bản và sáu luật an toàn</h3>
<p>Thẻ là chỗ biến "phá cho vui" thành "diễn tập có kiểm soát". Thẻ có mười bốn trường (xem tệp S1 bên dưới); đây là tám trường quan trọng nhất. Cách đặt này là của bài, không phải chuẩn của Kubernetes; bạn được đổi, miễn giữ tinh thần.</p>
<div class="kv-grid">
  <div class="kv"><span class="k">inject (lệnh phá)</span><span class="v">Danh sách lệnh người phá chạy. Phải đảo ngược được: đổi tên, sao ra ngoài, dừng dịch vụ — không xoá.</span></div>
  <div class="kv"><span class="k">undo (lệnh hoàn tác)</span><span class="v">Lệnh đưa về như cũ, người phá GIỮ, người sửa không thấy. Là cầu dao khẩn cấp.</span></div>
  <div class="kv"><span class="k">expected_symptoms (triệu chứng kỳ vọng)</span><span class="v">Người phá đối chiếu để biết lệnh phá đã có tác dụng đúng như dự kiến.</span></div>
  <div class="kv"><span class="k">budget_minutes (giới hạn giờ)</span><span class="v">Thời gian gợi ý cho lượt. Bài đặt khoảng 5–45 phút; dài hơn thì thẻ quá rộng, nên tách đôi.</span></div>
  <div class="kv"><span class="k">abort_when (điều kiện ngừng khẩn cấp)</span><span class="v">Khi nào chỉ huy được quyền dừng và chạy hoàn tác: quá giờ, mất đường ssh, người sửa định làm việc ngoài thẻ.</span></div>
  <div class="kv"><span class="k">keep_access (đường vào được giữ)</span><span class="v">Thứ người sửa phải còn để làm việc, ví dụ ssh vào node. Phá mất đường vào là phá luôn khả năng sửa.</span></div>
  <div class="kv"><span class="k">hints (gợi ý ba bậc)</span><span class="v">Bậc 1 hướng nghĩ, bậc 3 gần lời giải. Mỗi bậc dùng trừ điểm.</span></div>
  <div class="kv"><span class="k">accept (nghiệm thu)</span><span class="v">Tiêu chí kiểm được để nói "xong": bộ nghiệm thu 13.1 xanh, không phải "tôi thấy ổn".</span></div>
</div>
<div class="lz-stack">
  <div class="lz-layer"><span class="lz-k">Luật 1 — một lần một thứ</span><span class="lz-v">Một kịch bản, một đích (một node HOẶC một namespace). Hai lỗi cùng lúc làm triệu chứng chồng nhau và không ai học được gì.</span></div>
  <div class="lz-layer"><span class="lz-k">Luật 2 — phá bằng đổi tên, không phá bằng xoá</span><span class="lz-v">Đổi tên thư mục dữ liệu, sao tệp ra ngoài trước khi sửa. Đã xoá thì lệnh hoàn tác bất lực.</span></div>
  <div class="lz-layer"><span class="lz-k">Luật 3 — giữ đường vào</span><span class="lz-v">Không phá thứ người sửa cần để sửa (ssh, kubeconfig của máy khác). Nếu cần phá luôn đường vào, phải có lối vào khẩn cấp ghi sẵn.</span></div>
  <div class="lz-layer"><span class="lz-k">Luật 4 — hoàn tác có sẵn và đã thử</span><span class="lz-v">Chạy thử lệnh hoàn tác trên một bản sao hoặc ngay sau lượt đầu tiên. Hoàn tác chưa từng chạy là hoàn tác chưa tồn tại.</span></div>
  <div class="lz-layer"><span class="lz-k">Luật 5 — giờ và điều kiện ngừng viết trước</span><span class="lz-v">Hết giờ là dừng, không "thêm mười phút nữa". Điều kiện ngừng quyết định từ trước, lúc đầu còn tỉnh táo.</span></div>
  <div class="lz-layer"><span class="lz-k">Luật 6 — bắt đầu và kết thúc ở trạng thái xanh</span><span class="lz-v">Mỗi lượt đầu và cuối đều chạy bộ nghiệm thu. Lượt sau chỉ bắt đầu khi lượt trước đã về xanh.</span></div>
</div>
<p>Bốn thẻ của bài (S1–S4) nằm trong thư mục <code>kich-ban/</code>, cộng một thẻ cố tình viết xấu để xem bộ kiểm bắt gì. Bộ kiểm bên dưới là chương trình Node tự viết của bài (không phải công cụ của Kubernetes): nó chỉ bắt lỗi HÌNH THỨC — thiếu trường, đích ngoài danh sách, lệnh phá có <code>rm</code>, sửa manifest mà không giữ bản sao ngoài thư mục kubelet theo dõi. Nó không biết lệnh phá có thật sự an toàn với cụm của bạn, nên người duyệt vẫn phải đọc thẻ.</p>
<pre><code class="language-yaml">id: S1
title: "apiserver không đọc được chứng chỉ client của etcd (tên tệp sai một chữ)"
area: control-plane
target: cp1
inject:
  - sudo mkdir -p /root/gameday
  - sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/gameday/kube-apiserver.yaml.goc
  - sudo sed -i 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' /etc/kubernetes/manifests/kube-apiserver.yaml
undo:
  - sudo cp /root/gameday/kube-apiserver.yaml.goc /etc/kubernetes/manifests/kube-apiserver.yaml
expected_symptoms:
  - kubectl treo hoặc báo không kết nối được tới cp1:6443
  - sudo crictl ps -a cho thấy container kube-apiserver thoát và số lần thử (ATTEMPT) tăng
detect_by: kubectl get nodes thất bại; kubectl nằm ngoài cp1 cũng thất bại
budget_minutes: 15
abort_when:
  - quá 25 phút mà chưa có giả thuyết đúng
  - người sửa mất cả ssh vào cp1
blast_radius: một node control plane (cụm một cp nên mọi lệnh kubectl đều chết)
keep_access:
  - ssh vào cp1 bằng khoá riêng
  - crictl và journalctl chạy được trên cp1
hints:
  - "Bậc 1: kubectl chết thì hỏi chính node: kubelet còn chạy không, container apiserver có đang chạy không?"
  - "Bậc 2: đọc log của container apiserver vừa thoát, tìm tên tệp mà nó nói không mở được."
  - "Bậc 3: đối chiếu mọi đường dẫn /etc/kubernetes/pki trong manifest với tệp có thật trên đĩa."
accept: kubectl get nodes trả đủ ba node Ready và bộ nghiệm thu 13.1 xanh</code></pre>
<pre><code class="language-javascript">// Bộ kiểm "thẻ kịch bản" do bài này tự đặt (KHÔNG phải của Kubernetes): thẻ phải đủ trường và đủ an toàn mới được đem ra diễn tập
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co/kich-ban';
const BAT_BUOC = ['id', 'title', 'area', 'target', 'inject', 'undo', 'expected_symptoms', 'detect_by', 'budget_minutes', 'abort_when', 'blast_radius', 'keep_access', 'hints', 'accept'];
const DICH_HOP_LE = /^(cp1|w1|w2|namespace team-a|namespace team-b)$/;
const CAM_TRONG_INJECT = [
  [/(^|&#92;s)rm&#92;s/, 'inject dùng rm: đã xoá thì không hoàn tác được — hãy đổi tên (mv) hoặc sao ra ngoài trước'],
  [/kubeadm&#92;s+reset/, 'inject chạy kubeadm reset: phá không đường về'],
  [/delete&#92;s+node/, 'inject xoá đối tượng node'],
  [/delete&#92;s+(ns|namespace)/, 'inject xoá namespace'],
];
const files = fs.readdirSync(D).filter((f) =&gt; f.endsWith('.yaml')).sort();
let dat = 0;
for (const f of files) {
  const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'));
  const loi = [];
  for (const k of BAT_BUOC) if (c[k] === undefined || (Array.isArray(c[k]) &amp;&amp; c[k].length === 0)) loi.push(&#96;thiếu trường &#36;{k}&#96;);
  if (c.target !== undefined &amp;&amp; !DICH_HOP_LE.test(c.target)) loi.push(&#96;đích "&#36;{c.target}" ngoài danh sách cho phép (một node HOẶC một namespace của đội)&#96;);
  if (typeof c.budget_minutes === 'number' &amp;&amp; (c.budget_minutes &lt; 5 || c.budget_minutes &gt; 45)) loi.push(&#96;giới hạn &#36;{c.budget_minutes} phút ngoài khoảng 5–45&#96;);
  if (Array.isArray(c.hints) &amp;&amp; c.hints.length !== 3) loi.push(&#96;cần đúng 3 bậc gợi ý (có &#36;{c.hints.length})&#96;);
  for (const l of c.inject ?? []) for (const [re, msg] of CAM_TRONG_INJECT) if (re.test(l)) loi.push(&#96;&#36;{msg}: "&#36;{l}"&#96;);
  const dongManifest = (c.inject ?? []).some((l) =&gt; l.includes('/etc/kubernetes/manifests') &amp;&amp; /(sed|mv|rm)&#92;s/.test(l));
  const coBanSao = (c.inject ?? []).some((l) =&gt; /^sudo (cp|mv) .*&#92;/root&#92;/gameday/.test(l));
  if (dongManifest &amp;&amp; !coBanSao) loi.push('sửa/di chuyển manifest static pod mà không giữ bản sao ở /root/gameday trước');
  if (loi.length === 0) { dat++; console.log(&#96;ĐẠT   &#36;{f.padEnd(28)} &#36;{c.id} · &#36;{c.area} · đích=&#36;{c.target} · &#36;{c.budget_minutes} phút · &#36;{c.inject.length} lệnh phá / &#36;{c.undo.length} lệnh hoàn tác&#96;); }
  else { console.log(&#96;LOẠI  &#36;{f.padEnd(28)} &#36;{c.id ?? '?'}&#96;); for (const l of loi) console.log(&#96;        - &#36;{l}&#96;); }
}
console.log(&#96;&#92;n&#36;{dat}/&#36;{files.length} thẻ được phép đem ra diễn tập&#96;);</code></pre>
<div class="out">ĐẠT   s1-apiserver-cert.yaml       S1 · control-plane · đích=cp1 · 15 phút · 3 lệnh phá / 1 lệnh hoàn tác
ĐẠT   s2-netpol-egress.yaml        S2 · network · đích=namespace team-a · 15 phút · 1 lệnh phá / 1 lệnh hoàn tác
ĐẠT   s3-kubelet.yaml              S3 · node · đích=w2 · 10 phút · 2 lệnh phá / 2 lệnh hoàn tác
ĐẠT   s4-etcd-mat-du-lieu.yaml     S4 · etcd · đích=cp1 · 30 phút · 5 lệnh phá / 5 lệnh hoàn tác
LOẠI  x-the-xau.yaml               X1
        - thiếu trường undo
        - thiếu trường abort_when
        - thiếu trường keep_access
        - thiếu trường hints
        - thiếu trường accept
        - đích "all nodes" ngoài danh sách cho phép (một node HOẶC một namespace của đội)
        - giới hạn 120 phút ngoài khoảng 5–45
        - inject dùng rm: đã xoá thì không hoàn tác được — hãy đổi tên (mv) hoặc sao ra ngoài trước: "sudo rm -rf /etc/kubernetes/pki"
        - inject chạy kubeadm reset: phá không đường về: "sudo kubeadm reset -f"

4/5 thẻ được phép đem ra diễn tập</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — một thẻ "không có lệnh hoàn tác" trông vẫn như thẻ.</strong> Thẻ x-the-xau.yaml ở trên thiếu <code>undo</code>, <code>abort_when</code>, <code>keep_access</code> — và còn chạy <code>rm -rf</code> lên thư mục chứng chỉ rồi <code>kubeadm reset</code> trên mọi node. Nó viết ngắn, nghe "ngầu", và đó là lý do phải có bộ kiểm: thứ hấp dẫn nhất để phá thường là thứ không thể đảo ngược. Quy tắc nhớ: nếu bạn không viết được dòng <code>undo</code>, bạn chưa hiểu mình đang phá cái gì.</p></div>
<h3>4. Chuẩn bị ngày diễn tập: xanh, có bản sao mới, có cột mốc</h3>
<p>Ba việc trước khi ai chạm vào lệnh phá. Thứ nhất, <strong>bắt đầu từ xanh</strong>: chạy bộ nghiệm thu của bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>; chưa xanh thì sửa trước, chưa được phá. Thứ hai, <strong>chụp snapshot mới</strong> rồi gửi ra máy kho và kiểm checksum, đúng chuỗi ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> (mục B) — vì kịch bản S4 cuối ngày dùng chính bản này. Thứ ba, <strong>đặt cột mốc SAU snapshot</strong>: một ConfigMap nhỏ tên <code>game-day-marker</code>. Khi khôi phục xong ở S4, cột mốc phải BIẾN MẤT: đó là bằng chứng bạn đã quay về đúng thời điểm của snapshot, không phải về một thời điểm khác, và không phải bạn khôi phục nhầm bản.</p>
<p>Tệp cột mốc sinh bằng kubectl client (không cần cụm), rồi js-yaml đọc lại mọi manifest của bài để chắc không sai thụt lề. Đây là output thật, chạy trên máy soạn:</p>
<pre><code class="language-javascript">// kubectl client v1.34.1 (KHÔNG cần cụm) sinh "cột mốc sau snapshot"; rồi js-yaml đọc lại mọi manifest của bài để chắc không sai thụt lề.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co';
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
fs.writeFileSync('tmp/kube-trong', '');
const ver = execFileSync('kubectl', ['version', '--client', '-o', 'yaml'], { env, encoding: 'utf8' });
console.log(&#96;kubectl client: &#36;{yaml.load(ver).clientVersion.gitVersion}&#96;);
const cm = execFileSync('kubectl', ['-n', 'team-a', 'create', 'configmap', 'game-day-marker', '--from-literal=note=sau-snapshot', '--dry-run=client', '-o', 'yaml'], { env, encoding: 'utf8' });
fs.writeFileSync(&#96;&#36;{D}/mau/marker.yaml&#96;, cm);
console.log('&#92;n$ kubectl -n team-a create configmap game-day-marker --from-literal=note=sau-snapshot --dry-run=client -o yaml');
console.log(cm.trimEnd());
console.log('&#92;nĐọc lại bằng js-yaml:');
for (const f of ['mau/marker.yaml', 'mang/default-deny-egress.yaml', 'mang/allow-dns.yaml', 'mang/allow-app-egress.yaml', 'mang/allow-dns-sai-or.yaml', 'mang/de-thi-api-egress.yaml', 'cp1/kube-apiserver.yaml']) {
  for (const d of yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'))) console.log(&#96;&#36;{f.padEnd(34)} &#36;{d.apiVersion.padEnd(22)} &#36;{d.kind}/&#36;{d.metadata.name}&#96;);
}
console.log('&#92;nThẻ kịch bản (đọc lại bằng js-yaml):');
for (const f of fs.readdirSync(&#96;&#36;{D}/kich-ban&#96;).sort()) { const c = yaml.load(fs.readFileSync(&#96;&#36;{D}/kich-ban/&#36;{f}&#96;, 'utf8')); console.log(&#96;&#36;{f.padEnd(28)} id=&#36;{c.id} khu=&#36;{c.area}&#96;); }</code></pre>
<div class="out">kubectl client: v1.34.1

$ kubectl -n team-a create configmap game-day-marker --from-literal=note=sau-snapshot --dry-run=client -o yaml
apiVersion: v1
data:
  note: sau-snapshot
kind: ConfigMap
metadata:
  name: game-day-marker
  namespace: team-a

Đọc lại bằng js-yaml:
mau/marker.yaml                    v1                     ConfigMap/game-day-marker
mang/default-deny-egress.yaml      networking.k8s.io/v1   NetworkPolicy/default-deny-egress
mang/allow-dns.yaml                networking.k8s.io/v1   NetworkPolicy/allow-dns-egress
mang/allow-app-egress.yaml         networking.k8s.io/v1   NetworkPolicy/allow-same-namespace-8080
mang/allow-dns-sai-or.yaml         networking.k8s.io/v1   NetworkPolicy/allow-dns-sai-hoac
mang/de-thi-api-egress.yaml        networking.k8s.io/v1   NetworkPolicy/api-egress
cp1/kube-apiserver.yaml            v1                     Pod/kube-apiserver

Thẻ kịch bản (đọc lại bằng js-yaml):
s1-apiserver-cert.yaml       id=S1 khu=control-plane
s2-netpol-egress.yaml        id=S2 khu=network
s3-kubelet.yaml              id=S3 khu=node
s4-etcd-mat-du-lieu.yaml     id=S4 khu=etcd
x-the-xau.yaml               id=X1 khu=control-plane</div>
<p>Các lệnh dưới đây chạy trên cụm của bạn (3 máy ảo dựng ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-0-1-lab">0.1</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1</a>). Chúng nằm trong thư mục <code>lenh/</code> của bài.</p>
<pre><code class="language-bash"># Làm trong shell root (tệp sao lưu và mật khẩu chỉ root đọc được): sudo -s; export KUBECONFIG=/etc/kubernetes/admin.conf
# TRƯỚC giờ G, trên cp1. Điều kiện: cụm xanh (13.1), có sao lưu ra ngoài (13.2), kịch bản S1–S4 đã qua bộ kiểm thẻ.
# 1. bắt đầu từ trạng thái XANH: nếu nghiệm thu chưa xanh thì chưa được phá gì cả
bash nghiem-thu.sh
# 2. chụp snapshot MỚI, gửi ra máy kho và kiểm checksum (đúng như 13.2, mục B)
sudo systemctl start etcd-snapshot.service
f=$(ls -1 /var/backups/etcd/etcd-*.db.gz.enc | sort | tail -n 1)
scp "$f" "$f.sha256" backup@10.0.0.20:/srv/etcd-backups/
ssh backup@10.0.0.20 "cd /srv/etcd-backups &amp;&amp; sha256sum -c $(basename "$f").sha256"
# 3. đặt "cột mốc" SAU snapshot: cuối ngày nó phải biến mất sau khi khôi phục, đó là bằng chứng bạn đã quay về đúng thời điểm
kubectl apply -f mau/marker.yaml
# 4. thư mục của người phá (ngoài thư mục kubelet theo dõi) và sổ ghi giờ
sudo mkdir -p /root/gameday
date -u +%FT%TZ | tee -a ~/gameday-gio.log</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>nghiem-thu.sh</code> in OK ở mọi dòng và thoát mã 0; dòng cuối của <code>systemctl start etcd-snapshot.service</code> không báo lỗi; <code>sha256sum -c</code> in <code>OK</code> ở máy kho; <code>kubectl apply</code> báo ConfigMap <code>game-day-marker</code> đã được tạo. <strong>Đạt khi:</strong> bộ nghiệm thu xanh, bản snapshot mới nằm trên máy kho, và cột mốc có mặt trong namespace team-a.</p></div>
<h3>5. Lượt 1 — control plane: một chữ sai trong manifest của apiserver</h3>
<p><strong>Kịch bản S1.</strong> Người phá đổi một đuôi tệp trong manifest static pod của kube-apiserver: <code>apiserver-etcd-client.crt</code> thành <code>apiserver-etcd-client.cert</code>. Một chữ, cờ <code>--etcd-certfile</code> trỏ vào tệp không tồn tại, và apiserver — "quầy lễ tân duy nhất" — không dựng lên được. Chọn lỗi này vì nó giống lỗi thật nhất của người quản trị: gõ tay, nhìn qua không thấy, và triệu chứng to hơn nguyên nhân rất nhiều (cả <code>kubectl</code> chết). Bản manifest dùng là bản rút gọn theo cấu trúc kubeadm hay sinh (không phải tệp thật của máy bạn); tên tệp chứng chỉ theo trang <a href="https://kubernetes.io/docs/setup/best-practices/certificates/" target="_blank" rel="noopener">PKI certificates and requirements</a>.</p>
<p>Cách đi từ triệu chứng tới nguyên nhân đã dạy kỹ ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-3-control-plane-hong">10.3</a>; ở đây là phiên bản chạy đồng hồ, tóm thành năm chặng. Người sửa nên nói giả thuyết ra miệng (hoặc cho người ghi) ở chặng 3, TRƯỚC khi sửa:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">kubectl không trả lời</div><div class="lz-nsub">Hỏi: lỗi là "từ chối kết nối", "hết thời gian" hay "chứng chỉ"? Ba câu trả lời trỏ ba hướng. Ssh vào cp1 — đường vào đã được giữ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">kubelet còn sống không</div><div class="lz-nsub"><code>systemctl is-active kubelet</code>. Kubelet sống thì nó đang cố dựng static pod; kubelet chết thì lỗi nằm ở tầng dưới (bài 10.2).</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">container apiserver ra sao</div><div class="lz-nsub"><code>crictl ps -a --name kube-apiserver</code>: có container không, đã thoát chưa, số lần thử (ATTEMPT) có tăng không.</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">log nói gì</div><div class="lz-nsub"><code>crictl logs</code> của container vừa thoát: tìm tên TỆP hoặc tên CỜ mà nó phàn nàn. Đừng đoán cờ nào — đọc ra.</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">đối chiếu cờ ↔ tệp</div><div class="lz-nsub">Với mọi đường dẫn <code>/etc/kubernetes/pki/…</code> trong manifest, kiểm xem tệp có thật không. Chỗ lệch chính là chỗ sửa.</div></div></div>
</div>
<p>Bước cuối của chặng 5 là thứ có thể chạy ngay trên máy soạn, vì nó chỉ là sed, diff, grep và băm tệp. Bài dựng một cây thư mục GIẢ trong <code>tmp/</code> (tệp rỗng tên đúng như pki của kubeadm), chép manifest vào, rồi chạy đủ vòng phá — phát hiện — sửa — kiểm bản gốc. Đây KHÔNG phải cụm: không có kubelet, không có apiserver; nó chứng minh kỹ thuật "đối chiếu cờ với tệp" và việc "về đúng từng byte". Vì máy soạn là macOS, <code>sed</code> viết theo dạng đọc ra tệp khác rồi đổi tên để chạy được ở cả macOS lẫn Linux; trên máy ảo Ubuntu của bạn dùng <code>sed -i</code> như trong thẻ.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy thật trên BẢN SAO tệp trong tmp/ (không có cụm, không có kubelet): sed, diff, grep, test -e, shasum.
set -u
R=tmp/gd13-3; rm -rf "$R"; mkdir -p "$R/etc/kubernetes/manifests" "$R/etc/kubernetes/pki/etcd" "$R/root/gameday"
for f in ca.crt ca.key apiserver.crt apiserver.key apiserver-kubelet-client.crt apiserver-kubelet-client.key apiserver-etcd-client.crt apiserver-etcd-client.key sa.key sa.pub front-proxy-ca.crt; do : &gt; "$R/etc/kubernetes/pki/$f"; done
: &gt; "$R/etc/kubernetes/pki/etcd/ca.crt"
M="$R/etc/kubernetes/manifests/kube-apiserver.yaml"
cp chay/cka-13-3-dien-tap-su-co/cp1/kube-apiserver.yaml "$M"
sha() { if command -v shasum &gt;/dev/null; then shasum -a 256 "$1" | cut -c1-16; else sha256sum "$1" | cut -c1-16; fi; }
check() { # mọi đường dẫn /etc/kubernetes/pki/... trong manifest phải có thật trên đĩa
  for p in $(grep -oE '/etc/kubernetes/pki/[^ ,}]+' "$M" | sort -u); do
    if [ -e "$R$p" ]; then :; else echo "THIẾU TỆP: $p"; n=1; fi
  done; [ "&#36;{n:-0}" = 1 ] || echo "mọi đường dẫn pki trong manifest đều có thật"; n=0
}
echo "== 1. trước khi phá: băm bản gốc và kiểm"; echo "sha256 (16 ký tự đầu): $(sha "$M")"; check
echo; echo "== 2. người phá: giữ bản sao NGOÀI thư mục manifests rồi sửa đúng một chữ"
cp "$M" "$R/root/gameday/kube-apiserver.yaml.goc"
sed 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' "$M" &gt; "$M.tmp" &amp;&amp; mv "$M.tmp" "$M"
diff -u "$R/root/gameday/kube-apiserver.yaml.goc" "$M" | grep -E '^[-+][^-+]' 
echo "sha256 (16 ký tự đầu): $(sha "$M")"
echo; echo "== 3. người sửa: đối chiếu cờ &lt;-&gt; tệp có thật"; check
echo; echo "== 4. sửa đúng chỗ rồi kiểm lại"
sed 's#apiserver-etcd-client.cert#apiserver-etcd-client.crt#' "$M" &gt; "$M.tmp" &amp;&amp; mv "$M.tmp" "$M"
check; echo "sha256 (16 ký tự đầu): $(sha "$M")"
cmp -s "$M" "$R/root/gameday/kube-apiserver.yaml.goc" &amp;&amp; echo "khớp từng byte với bản gốc" || echo "KHÁC bản gốc"</code></pre>
<div class="out">== 1. trước khi phá: băm bản gốc và kiểm
sha256 (16 ký tự đầu): 41fe365d852e4add
mọi đường dẫn pki trong manifest đều có thật

== 2. người phá: giữ bản sao NGOÀI thư mục manifests rồi sửa đúng một chữ
-        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.crt
+        - --etcd-certfile=/etc/kubernetes/pki/apiserver-etcd-client.cert
sha256 (16 ký tự đầu): 3360790f89768600

== 3. người sửa: đối chiếu cờ &lt;-&gt; tệp có thật
THIẾU TỆP: /etc/kubernetes/pki/apiserver-etcd-client.cert

== 4. sửa đúng chỗ rồi kiểm lại
mọi đường dẫn pki trong manifest đều có thật
sha256 (16 ký tự đầu): 41fe365d852e4add
khớp từng byte với bản gốc</div>
<p>Chú ý hai thứ trong output: dòng <code>THIẾU TỆP</code> đưa thẳng tới chỗ lỗi mà không cần đoán, và băm cuối trùng băm đầu — "sửa xong" nghĩa là về đúng bản gốc, không chỉ "chạy được". Người phá giữ bản gốc ngoài thư mục manifest chính vì mục đích đó; theo nguyên tắc an toàn, đừng để bản sao trong thư mục kubelet theo dõi, vì kubelet có thể đọc nhầm nó như một manifest thứ hai.</p>
<h4>Biến thể khó hơn: tệp có mặt nhưng sai nội dung</h4>
<p>Đối chiếu tên tệp chỉ bắt được lỗi "thiếu". Nếu ai đó chép nhầm <code>ca.crt</code> của cụm vào chỗ của <code>etcd/ca.crt</code>, tệp có đủ, đường dẫn đúng, mà việc xác minh vẫn hỏng. Khi lần theo log thấy lỗi chứng chỉ chứ không phải "không mở được tệp", công cụ cần là <code>openssl verify</code>. Đây là chạy thật với <code>openssl 4.1.0</code> trên máy soạn: hai CA riêng như kubeadm tách ra, chứng chỉ client của apiserver cho etcd (CN và O theo bảng trong trang PKI), xác minh với CA đúng rồi với CA nhầm. Khoá và chứng chỉ sinh ngẫu nhiên mỗi lần chạy, nên băm cuối là của đúng lần chạy này.</p>
<pre><code class="language-javascript">// Chạy thật bằng openssl: chứng chỉ client của apiserver cho etcd, ký bởi CA của etcd; thử xác minh với đúng CA và với CA NHẦM.
import { execFileSync } from 'node:child_process';
import fs from 'node:fs';
import { createHash } from 'node:crypto';
const W = 'tmp/gd13-3-ssl'; fs.rmSync(W, { recursive: true, force: true }); fs.mkdirSync(W, { recursive: true });
const o = (...a) =&gt; execFileSync('openssl', a, { cwd: W, encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });
const thu = (...a) =&gt; { try { return { ok: true, s: o(...a) }; } catch (e) { return { ok: false, s: &#96;&#36;{e.stdout ?? ''}&#36;{e.stderr ?? ''}&#96; }; } };
// hai CA tự ký: CA của etcd và CA của cụm (hai CA riêng, đúng như kubeadm tách ra)
for (const [ten, cn] of [['etcd-ca', 'etcd-ca'], ['cluster-ca', 'kubernetes']]) {
  o('req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', &#96;&#36;{ten}.key&#96;, '-out', &#96;&#36;{ten}.crt&#96;, '-subj', &#96;/CN=&#36;{cn}&#96;, '-days', '3650');
}
o('req', '-new', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', 'apiserver-etcd-client.key', '-out', 'c.csr', '-subj', '/O=system:masters/CN=kube-apiserver-etcd-client');
o('x509', '-req', '-in', 'c.csr', '-CA', 'etcd-ca.crt', '-CAkey', 'etcd-ca.key', '-CAcreateserial', '-out', 'apiserver-etcd-client.crt', '-days', '365');
console.log('== chứng chỉ client của apiserver (tên theo tài liệu kubernetes.io/docs/setup/best-practices/certificates/)');
console.log(o('x509', '-in', 'apiserver-etcd-client.crt', '-noout', '-subject', '-issuer').trim().replace(/subject=&#92;s*/, 'chủ thể  : ').replace(/&#92;nissuer=&#92;s*/, '&#92;nbên cấp  : '));
console.log('&#92;n== xác minh với CA ĐÚNG (etcd-ca.crt)');
const a = thu('verify', '-CAfile', 'etcd-ca.crt', 'apiserver-etcd-client.crt'); console.log(a.s.trim());
console.log('&#92;n== xác minh với CA NHẦM (cluster-ca.crt — tệp tồn tại, đọc được, nhưng sai)');
const b = thu('verify', '-CAfile', 'cluster-ca.crt', 'apiserver-etcd-client.crt'); console.log(b.s.trim());
console.log('&#92;n== khoá có khớp chứng chỉ không? so băm khoá công khai');
const h = (a1) =&gt; createHash('sha256').update(o(...a1)).digest('hex').slice(0, 16);
const hc = h(['x509', '-in', 'apiserver-etcd-client.crt', '-noout', '-pubkey']);
const hk = h(['pkey', '-in', 'apiserver-etcd-client.key', '-pubout']);
console.log(&#96;băm khoá công khai lấy từ chứng chỉ        : &#36;{hc}&#96;);
console.log(&#96;băm khoá công khai suy từ khoá bí mật       : &#36;{hk}&#96;);
console.log(hc === hk ? 'KHỚP' : 'LỆCH');</code></pre>
<div class="out">== chứng chỉ client của apiserver (tên theo tài liệu kubernetes.io/docs/setup/best-practices/certificates/)
chủ thể  : O=system:masters, CN=kube-apiserver-etcd-client
bên cấp  : CN=etcd-ca

== xác minh với CA ĐÚNG (etcd-ca.crt)
apiserver-etcd-client.crt: OK

== xác minh với CA NHẦM (cluster-ca.crt — tệp tồn tại, đọc được, nhưng sai)
O=system:masters, CN=kube-apiserver-etcd-client
error 20 at 0 depth lookup: unable to get local issuer certificate
error apiserver-etcd-client.crt: verification failed

== khoá có khớp chứng chỉ không? so băm khoá công khai
băm khoá công khai lấy từ chứng chỉ        : f26b277fae05cec8
băm khoá công khai suy từ khoá bí mật       : f26b277fae05cec8
KHỚP</div>
<p>Lệnh trên cụm của bạn (người phá chạy phần đầu, người sửa chạy phần sau; <code>crictl</code> đã cấu hình ở bài 10.3):</p>
<pre><code class="language-bash"># ===== NGƯỜI PHÁ (trên cp1) — S1: ghi giờ, rồi chạy đúng các lệnh "inject" của thẻ s1-apiserver-cert.yaml =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo mkdir -p /root/gameday
sudo cp /etc/kubernetes/manifests/kube-apiserver.yaml /root/gameday/kube-apiserver.yaml.goc
sudo sed -i 's#apiserver-etcd-client.crt#apiserver-etcd-client.cert#' /etc/kubernetes/manifests/kube-apiserver.yaml
# ===== NGƯỜI SỬA (ssh vào cp1; kubectl đã chết) =====
# 1. kubelet còn sống không? container apiserver có chạy không?
sudo systemctl is-active kubelet
sudo crictl ps -a --name kube-apiserver
# 2. đọc cuối log của container apiserver vừa thoát
sudo crictl logs --tail=15 "$(sudo crictl ps -a --name kube-apiserver -q | head -n 1)"
# 3. đối chiếu mọi đường dẫn pki trong manifest với tệp có thật
for p in $(sudo grep -oE '/etc/kubernetes/pki/[^ ,}]+' /etc/kubernetes/manifests/kube-apiserver.yaml | sort -u); do sudo test -e "$p" || echo "MISSING: $p"; done
# 4. sửa đúng chỗ (kubelet quét thư mục manifests và tự tạo lại pod), rồi chờ
sudo sed -i 's#apiserver-etcd-client.cert#apiserver-etcd-client.crt#' /etc/kubernetes/manifests/kube-apiserver.yaml
until kubectl get nodes &gt;/dev/null 2&gt;&amp;1; do sleep 3; done; kubectl get nodes
# 5. NGHIỆM THU chứ không chỉ nhìn một lệnh; rồi so với bản gốc người phá giữ (người phá chạy lệnh này)
bash nghiem-thu.sh
sudo diff /root/gameday/kube-apiserver.yaml.goc /etc/kubernetes/manifests/kube-apiserver.yaml &amp;&amp; echo "identical to the original"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau khi phá, <code>kubectl get nodes</code> treo hoặc báo không kết nối được tới cổng 6443; <code>crictl ps -a --name kube-apiserver</code> có container ở trạng thái Exited với số ATTEMPT tăng dần theo thời gian; vòng lặp kiểm đường dẫn in một dòng <code>MISSING:</code> trỏ vào <code>apiserver-etcd-client.cert</code>. Sau khi sửa, chờ một lúc (kubelet quét thư mục manifest định kỳ và còn phải dựng lại container) rồi <code>kubectl get nodes</code> trả đủ ba node Ready. <strong>Đạt khi:</strong> <code>nghiem-thu.sh</code> xanh và <code>diff</code> với bản gốc không in gì rồi in dòng <code>identical to the original</code>. Giới hạn gợi ý: 15 phút.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — "kubectl chạy lại được" chưa phải "xong".</strong> Apiserver lên lại thì <code>kubectl get nodes</code> hết lỗi, nhưng scheduler, controller-manager hay một pod hệ thống có thể vẫn đang khởi động hoặc đã lệch. Người sửa chạy cả bộ nghiệm thu rồi mới ghi mốc "nghiệm thu"; người ghi chỉ tính giờ xong từ mốc đó, không tính từ lúc lệnh đầu tiên chạy được.</p></div>
<h3>6. Lượt 2 — mạng: chính sách chặn chiều đi quên mở DNS</h3>
<p><strong>Kịch bản S2.</strong> Một đồng nghiệp muốn "siết bảo mật" cho team-a nên áp một NetworkPolicy chặn mọi chiều đi (egress) của mọi pod trong namespace. Không ai chạm vào ứng dụng, không pod nào khởi động lại, mà mọi thứ cần gọi RA NGOÀI đều chết, và DNS là thứ chết đầu tiên người ta nhìn thấy. Đây là kiểu sự cố "ai đó đổi cấu hình hợp lệ, hệ thống làm đúng như được bảo" — loại kinh điển ở mọi công ty. Kiến thức nền về NetworkPolicy ở khoá kubernetes bạn sẽ học kỹ ở <a href="/courses/kubernetes">khoá Kubernetes</a>; ở đây chỉ cần ba luật trong trang <a href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">Network Policies</a>: (1) pod không bị chính sách nào chọn thì không bị cô lập; (2) pod bị chọn bởi chính sách có <code>Egress</code> thì chỉ gửi đi được những gì có quy tắc cho phép; (3) các chính sách cộng dồn với nhau (hợp, không xung đột). Bộ cắm mạng của cụm (Calico ở bài 13.1) mới là thứ thực thi; không có bộ cắm hỗ trợ thì NetworkPolicy tạo ra mà không có tác dụng.</p>
<p>Điều khó thấy của S2 nằm ở triệu chứng: app mẫu của 13.2 không gọi ra ngoài, nên probe vẫn xanh, pod vẫn Ready, khách vào qua cổng vẫn được trả lời (gói trả lời của kết nối đã mở không bị egress chặn). Cụm trông bình thường. Chỉ khi một pod trong team-a thử phân giải tên mới thấy. Đó là bài học đáng giá nhất của lượt này: <strong>probe không kiểm đường ra</strong>, nên người sửa phải tự tạo một phép thử từ BÊN TRONG namespace.</p>
<p>Mô phỏng dưới đây đọc đúng các tệp YAML của bài và áp luật trên cho bốn pod trong một thế giới nhỏ (một pod <code>labflow-api</code> GIẢ ĐỊNH để thấy luật theo từng đích; app mẫu thật của 13.2 chỉ có <code>labflow-web</code>). Nó KHÔNG phải Kubernetes thật: bỏ qua bộ cắm CNI, DNAT của Service, gói trả lời, pod hostNetwork và <code>ipBlock</code>.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: default-deny-egress
  namespace: team-a
spec:
  podSelector: {}
  policyTypes:
    - Egress</code></pre>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: allow-dns-egress
  namespace: team-a
spec:
  podSelector: {}
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53</code></pre>
<pre><code class="language-javascript">// MÔ PHỎNG chiều ĐI (egress) của NetworkPolicy theo quy tắc trong tài liệu Kubernetes
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-3-dien-tap-su-co';
const rd = (f) =&gt; yaml.loadAll(fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'));
const world = rd('mang/the-gioi.yaml')[0];
const pol = (f) =&gt; rd(&#96;mang/&#36;{f}&#96;)[0];
const matchLabels = (sel, labels) =&gt; Object.entries(sel?.matchLabels ?? {}).every(([k, v]) =&gt; labels?.[k] === v);
const nsOf = (n) =&gt; world.namespaces.find((x) =&gt; x.name === n);
// một phần tử của "to": podSelector và namespaceSelector cùng nằm trong MỘT phần tử thì là VÀ
function toMatches(el, policyNs, dest) {
  let ok = true;
  if (el.namespaceSelector) ok = ok &amp;&amp; matchLabels(el.namespaceSelector, nsOf(dest.ns).labels);
  else if (el.podSelector) ok = ok &amp;&amp; dest.ns === policyNs; // chỉ podSelector: cùng namespace với chính sách
  if (el.podSelector) ok = ok &amp;&amp; matchLabels(el.podSelector, dest.labels);
  return ok;
}
function portMatches(ports, proto, port) {
  if (!ports?.length) return true;
  return ports.some((p) =&gt; (p.protocol ?? 'TCP') === proto &amp;&amp; Number(p.port) === port);
}
function egressAllowed(policies, src, dest, proto, port) {
  const selecting = policies.filter((p) =&gt; p.metadata.namespace === src.ns
    &amp;&amp; (p.spec.policyTypes ?? ['Ingress']).includes('Egress') &amp;&amp; matchLabels(p.spec.podSelector, src.labels));
  if (selecting.length === 0) return { ok: true, why: 'không chính sách egress nào chọn pod này → không bị cô lập chiều đi' };
  for (const p of selecting) for (const r of p.spec.egress ?? []) {
    const toOk = !r.to?.length || r.to.some((el) =&gt; toMatches(el, p.metadata.namespace, dest));
    if (toOk &amp;&amp; portMatches(r.ports, proto, port)) return { ok: true, why: &#96;quy tắc của &#36;{p.metadata.name}&#96; };
  }
  return { ok: false, why: &#96;bị cô lập chiều đi bởi &#36;{selecting.map((p) =&gt; p.metadata.name).join(', ')} và không quy tắc nào khớp&#96; };
}
console.log('MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/');
console.log('Bỏ qua: bộ cắm CNI thật, DNAT của Service, gói trả lời của kết nối đã mở, pod hostNetwork, ipBlock, thứ tự gói.');
const states = [
  ['A. chưa có chính sách nào', []],
  ['B. sau khi tiêm lỗi: chỉ default-deny-egress', ['default-deny-egress.yaml']],
  ['C. thêm allow-dns-egress', ['default-deny-egress.yaml', 'allow-dns.yaml']],
  ['C2. THAY allow-dns-egress bằng bản viết SAI: hai gạch đầu dòng tách namespaceSelector và podSelector', ['default-deny-egress.yaml', 'allow-dns-sai-or.yaml']],
  ['D. thêm allow-same-namespace-8080', ['default-deny-egress.yaml', 'allow-dns.yaml', 'allow-app-egress.yaml']],
];
for (const [ten, files] of states) {
  console.log(&#96;&#92;n== &#36;{ten}&#96;);
  const policies = files.map(pol);
  for (const pr of world.probes) {
    const src = world.pods.find((p) =&gt; p.name === pr.from), dst = world.pods.find((p) =&gt; p.name === pr.to);
    const r = egressAllowed(policies, src, dst, pr.proto, pr.port);
    console.log(&#96;&#36;{r.ok ? 'ĐI ĐƯỢC ' : 'BỊ CHẶN '} &#36;{pr.name.padEnd(28)} (&#36;{r.why})&#96;);
  }
}</code></pre>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/docs/concepts/services-networking/network-policies/
Bỏ qua: bộ cắm CNI thật, DNAT của Service, gói trả lời của kết nối đã mở, pod hostNetwork, ipBlock, thứ tự gói.

== A. chưa có chính sách nào
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; metrics-server TCP 53 (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; api TCP 8080          (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)
ĐI ĐƯỢC  web -&gt; iot-ingest TCP 8080   (không chính sách egress nào chọn pod này → không bị cô lập chiều đi)

== B. sau khi tiêm lỗi: chỉ default-deny-egress
BỊ CHẶN  web -&gt; CoreDNS UDP 53        (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; CoreDNS TCP 53        (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress và không quy tắc nào khớp)

== C. thêm allow-dns-egress
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-egress)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-egress)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress và không quy tắc nào khớp)

== C2. THAY allow-dns-egress bằng bản viết SAI: hai gạch đầu dòng tách namespaceSelector và podSelector
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-sai-hoac)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-sai-hoac)
ĐI ĐƯỢC  web -&gt; metrics-server TCP 53 (quy tắc của allow-dns-sai-hoac)
BỊ CHẶN  web -&gt; api TCP 8080          (bị cô lập chiều đi bởi default-deny-egress, allow-dns-sai-hoac và không quy tắc nào khớp)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-sai-hoac và không quy tắc nào khớp)

== D. thêm allow-same-namespace-8080
ĐI ĐƯỢC  web -&gt; CoreDNS UDP 53        (quy tắc của allow-dns-egress)
ĐI ĐƯỢC  web -&gt; CoreDNS TCP 53        (quy tắc của allow-dns-egress)
BỊ CHẶN  web -&gt; metrics-server TCP 53 (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress, allow-same-namespace-8080 và không quy tắc nào khớp)
ĐI ĐƯỢC  web -&gt; api TCP 8080          (quy tắc của allow-same-namespace-8080)
BỊ CHẶN  web -&gt; iot-ingest TCP 8080   (bị cô lập chiều đi bởi default-deny-egress, allow-dns-egress, allow-same-namespace-8080 và không quy tắc nào khớp)</div>
<p>Đọc output theo bốn trạng thái. A là cụm chưa siết: mọi thứ đi được. B là sau khi tiêm lỗi: chỉ một chính sách, mọi đích đều chặn, kể cả CoreDNS. C là bản sửa đúng: DNS đi được, nhưng gọi pod khác vẫn bị chặn — đúng ý "chặn mặc định, mở từng đường". C2 là bẫy: viết <code>namespaceSelector</code> và <code>podSelector</code> thành HAI gạch đầu dòng riêng nghĩa là HOẶC, nên chính sách vô tình mở cổng 53 tới MỌI pod trong kube-system (dòng <code>metrics-server</code> đi được) chứ không chỉ CoreDNS. Cùng hai bộ chọn trong MỘT gạch đầu dòng mới là VÀ (tệp <code>allow-dns.yaml</code>). Một chữ gạch đầu dòng, hai nghĩa khác hẳn.</p>
<p>Lệnh trên cụm của bạn:</p>
<pre><code class="language-bash"># ===== NGƯỜI PHÁ (máy có kubectl) — S2 =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
kubectl apply -f mang/default-deny-egress.yaml
# ===== NGƯỜI SỬA =====
# 1. app còn Ready? (app mẫu không gọi ra ngoài nên probe vẫn xanh — đừng tin mỗi probe)
kubectl -n team-a get pods
# 2. thử TỪ TRONG namespace: tên có phân giải được không?
kubectl -n team-a run dnstest --rm -i --restart=Never --image=busybox:1.28 --command -- nslookup kubernetes.default
# 3. đọc chính sách đang chọn pod
kubectl -n team-a get networkpolicy
kubectl -n team-a describe networkpolicy default-deny-egress
# 4. mở đúng DNS (UDP và TCP 53 tới CoreDNS), rồi thử lại
kubectl apply -f mang/allow-dns.yaml
kubectl -n team-a run dnstest --rm -i --restart=Never --image=busybox:1.28 --command -- nslookup kubernetes.default
# 5. team-b có bị đụng không? (đáng lẽ không)
kubectl -n team-b get pods
bash nghiem-thu.sh
# Hoàn tác (người phá, cuối lượt): gỡ cả hai chính sách thêm trong lượt này
kubectl delete -f mang/allow-dns.yaml -f mang/default-deny-egress.yaml</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau khi phá, <code>kubectl -n team-a get pods</code> vẫn cho thấy labflow-web Ready (đó là điểm đáng chú ý); pod <code>dnstest</code> thử phân giải tên rồi báo hết thời gian chờ hoặc không phân giải được, thay vì trả địa chỉ của <code>kubernetes.default</code>. Sau khi áp <code>allow-dns.yaml</code>, cùng lệnh <code>nslookup</code> trả một địa chỉ. <strong>Đạt khi:</strong> <code>nslookup</code> từ pod thử trong team-a thành công, labflow-web vẫn Ready, pod ở team-b không bị đụng và <code>nghiem-thu.sh</code> xanh. Giới hạn gợi ý: 15 phút. Nếu cụm của bạn dùng bộ cắm không hỗ trợ NetworkPolicy, lượt này không có tác dụng — kiểm bộ cắm trước.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — chỉ mở UDP 53 và quên TCP 53.</strong> Truy vấn DNS thường đi bằng UDP, nhưng câu trả lời lớn hoặc bị cắt phải thử lại bằng TCP. Chính sách chỉ cho UDP thì "lúc được lúc không" — loại lỗi mất cả buổi mới ra. Tệp <code>allow-dns.yaml</code> mở đủ cả hai; và nhớ nhắm đúng pod CoreDNS bằng nhãn <code>k8s-app: kube-dns</code> kèm nhãn namespace tự có <code>kubernetes.io/metadata.name</code>, trong cùng một phần tử.</p></div>
<h3>7. Lượt 3 — node: kubelet bị dừng và bị tắt tự khởi động</h3>
<p><strong>Kịch bản S3.</strong> Người phá vào w2, chạy <code>systemctl stop kubelet</code> rồi <code>systemctl disable kubelet</code>. Hai lệnh, hai nửa của một lỗi: nửa đầu làm node im lặng ngay, nửa sau là "mìn hẹn giờ" nổ ở lần khởi động lại node kế tiếp. Chẩn đoán node NotReady đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-10-2-node-notready">10.2</a>; lượt này luyện thứ khác: <strong>sửa xong triệu chứng chưa phải sửa xong nguyên nhân</strong>. Người chỉ chạy <code>systemctl start kubelet</code> thấy node Ready lại, ghi "xong", và ba tuần sau node khởi động lại để vá hệ điều hành rồi không lên — không ai nhớ vì sao.</p>
<p>Đồng hồ ở lượt này có một phần KHÔNG phụ thuộc bạn. Kubelet ngừng báo cáo, bộ điều khiển node của control plane chờ hết một khoảng thời gian cấu hình được rồi mới đánh dấu node không còn tin cậy được và gắn taint; pod đang chạy trên node đó mặc định chịu được taint này thêm <strong>300 giây</strong> (<code>tolerationSeconds</code> do admission tự thêm vào pod, theo trang <a href="https://kubernetes.io/docs/concepts/scheduling-eviction/taint-and-toleration/" target="_blank" rel="noopener">Taints and Tolerations</a>) rồi mới bị đuổi. Nghĩa là bạn có một khoảng thời gian trước khi workload thật sự di chuyển, nhưng khoảng đó không phải thời gian để thư giãn: nếu node có dữ liệu cục bộ hay pod một bản sao, mỗi phút là rủi ro.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">t = 0</span><span class="lz-t">Kubelet dừng</span><span class="lz-d">Container đã chạy trên w2 chưa tự biến mất; chỉ là không còn ai báo cáo trạng thái của node.</span></div>
  <div class="lz-step"><span class="lz-k">Sau một khoảng cấu hình được</span><span class="lz-t">Node bị đánh dấu</span><span class="lz-d">Bộ điều khiển node thấy node im lặng, chuyển điều kiện sang không rõ/NotReady và gắn taint tương ứng.</span></div>
  <div class="lz-step"><span class="lz-k">+ 300 giây (mặc định)</span><span class="lz-t">Pod bị đuổi</span><span class="lz-d">Pod không tự khai báo khoan dung dài hơn sẽ bị đuổi, và bộ điều khiển Deployment dựng bản thay thế ở node khác.</span></div>
  <div class="lz-step"><span class="lz-k">Lần khởi động lại node kế tiếp</span><span class="lz-t">Mìn nổ</span><span class="lz-d">Vì kubelet bị disable, node lên mà không có kubelet. Chỉ <code>enable</code> mới chặn được điều này.</span></div>
</div>
<p>Lệnh trên cụm của bạn:</p>
<pre><code class="language-bash"># ===== NGƯỜI PHÁ (ssh vào w2) — S3 =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo systemctl stop kubelet
sudo systemctl disable kubelet
# ===== NGƯỜI SỬA (kubectl từ cp1) =====
# 1. node nào lạ? điều kiện của node nói gì?
kubectl get nodes
kubectl describe node w2 | sed -n '/^Conditions:/,/^Addresses:/p'
# 2. vào node, hỏi systemd
ssh w2 'systemctl is-active kubelet; systemctl is-enabled kubelet'
# 3. chạy lại VÀ bật tự khởi động (chỉ "start" sẽ sống đến lần khởi động lại node kế tiếp)
ssh w2 'sudo systemctl enable --now kubelet'
ssh w2 'systemctl is-active kubelet; systemctl is-enabled kubelet'
kubectl get nodes
bash nghiem-thu.sh</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau khi phá, <code>kubectl get nodes</code> ban đầu còn thấy w2 Ready rồi chuyển sang NotReady sau một lúc (đừng mong đổi ngay); <code>kubectl describe node w2</code> ở phần Conditions cho thấy trạng thái không còn được kubelet cập nhật. Trên w2, <code>systemctl is-active kubelet</code> trả <code>inactive</code> và <code>is-enabled</code> trả <code>disabled</code>. Sau <code>enable --now</code>, cả hai trả <code>active</code> và <code>enabled</code>, và node trở lại Ready. <strong>Đạt khi:</strong> w2 Ready, <code>is-enabled</code> là <code>enabled</code> (không chỉ <code>is-active</code>), bộ nghiệm thu xanh. Giới hạn gợi ý: 10 phút. Cụ thể bao nhiêu giây thì node bị đánh dấu phụ thuộc cấu hình bộ điều khiển — hãy tự đo lần này và ghi vào nhật ký.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — sửa triệu chứng, bỏ lại nguyên nhân.</strong> <code>systemctl start</code> chỉ chạy dịch vụ lúc này; <code>enable</code> mới quyết định nó có tự chạy khi máy khởi động. Người sửa phải hỏi thêm một câu: "điều gì đã đưa nó vào trạng thái này, và nó có tái diễn sau khởi động lại không?". Thẻ S3 chấm điểm nguyên nhân gốc riêng chính vì lý do này.</p></div>
<h3>8. Lượt 4 — etcd: sổ cái còn đó nhưng RỖNG, và khi nào được dùng búa tạ</h3>
<p><strong>Kịch bản S4 (cuối ngày).</strong> Người phá dừng etcd, đổi tên thư mục dữ liệu <code>/var/lib/etcd</code> thành <code>/var/lib/etcd.gameday</code>, rồi cho etcd chạy lại. Etcd thấy thư mục dữ liệu trống và khởi động như một cụm mới tinh. Cơ chế: manifest etcd của kubeadm có <code>--initial-cluster</code> chỉ liệt kê đúng một thành viên (chính nó) và thư mục dữ liệu không còn gì, nên etcd lập một cụm mới với ID mới; apiserver nối vào được, tự tạo lại các namespace hệ thống và RBAC mặc định, nhưng không có gì của bạn. <code>kubectl</code> vì thế trả lời bình thường — chỉ có điều cụm không còn nhớ gì: namespace của hai đội, Deployment, ConfigMap đều không còn. Khác hẳn S1: không có lỗi nào để đọc, không có container nào chết. <strong>etcd khoẻ nhưng rỗng khác etcd hỏng</strong>, và nhận ra sự khác biệt đó là kỹ năng đầu tiên của lượt này. (Mô tả triệu chứng ở đây theo hiểu biết về etcd và apiserver, chưa chạy trong bài; trên máy ảo của bạn hãy quan sát và ghi lại điều thật sự thấy.)</p>
<p>Cách khôi phục (dừng apiserver, <code>etcdutl snapshot restore</code> vào thư mục MỚI, trỏ manifest etcd, trả apiserver về) đã học ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-3-khoi-phuc">4.3</a>. Bài này thêm câu hỏi đứng TRƯỚC khi gõ lệnh: <strong>khôi phục etcd có phải đường đúng không?</strong> Khôi phục là búa tạ: nó đưa CẢ cụm về thời điểm snapshot, xoá mọi thay đổi sau đó, và đòi dừng apiserver. Có những sự cố nhìn giống nhau mà chữa bằng dao mổ:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Câu 1</span><span class="lz-t">etcd còn dữ liệu không?</span><span class="lz-d">Còn mà apiserver chết (như S1) thì sửa apiserver. Khôi phục ghi đè bằng bản CŨ hơn — đừng đụng.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 2</span><span class="lz-t">Mất cái gì, có trong Git không?</span><span class="lz-d">Ai đó xoá một namespace mà bản vẽ trong Git còn nguyên thì <code>kubectl apply -k</code> là xong trong vài phút, không mất thay đổi nào.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 3</span><span class="lz-t">Snapshot có dùng được không?</span><span class="lz-d">Còn checksum đúng, giải mã được, <code>etcdutl snapshot status</code> đọc ra. Chưa kiểm thì chưa phải "có".</span></div>
  <div class="lz-step"><span class="lz-k">Câu 4</span><span class="lz-t">Snapshot cũ hơn mức mất dữ liệu cho phép (RPO)?</span><span class="lz-d">Vẫn khôi phục được, nhưng phải áp lại từ Git và NÓI THẲNG khoảng dữ liệu đã mất.</span></div>
  <div class="lz-step"><span class="lz-k">Câu 5</span><span class="lz-t">Không có snapshot nào dùng được?</span><span class="lz-d">Dựng lại cụm từ bản vẽ (13.1) rồi áp lại từ Git; dữ liệu ngoài Git có thể mất.</span></div>
</div>
<p>Năm câu đó nén thành một bảng luật nhỏ, viết thành chương trình để bạn đọc được logic và thử đổi đầu vào. Lưu ý: đây là bảng luật do BÀI tự đặt để tập hỏi đúng câu — không phải quy tắc của Kubernetes hay của etcd, và mức RPO 1440 phút (24 giờ) chỉ là số ví dụ. Dữ liệu vào cũng do bài tự đặt cho từng ca.</p>
<pre><code class="language-javascript">// Bảng luật "chọn đường cứu" do bài tự đặt (KHÔNG phải của Kubernetes) — để tập hỏi đúng câu trước khi gõ lệnh.
const ca = [
  { ten: 'S1 apiserver chết vì tên tệp chứng chỉ', etcd_con_du_lieu: true, apiserver_len: false, mat_tai_nguyen: false, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'Ai đó xoá namespace team-b', etcd_con_du_lieu: true, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'S4 etcd rỗng, snapshot còn mới', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
  { ten: 'etcd rỗng, snapshot cũ hơn RPO', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: true, tuoi_snapshot_phut: 3000, rpo_phut: 1440 },
  { ten: 'etcd rỗng, snapshot hỏng checksum', etcd_con_du_lieu: false, apiserver_len: true, mat_tai_nguyen: true, mat_co_trong_git: true, snapshot_hop_le: false, tuoi_snapshot_phut: 90, rpo_phut: 1440 },
];
function chon(c) {
  if (c.etcd_con_du_lieu &amp;&amp; !c.apiserver_len) return ['SỬA apiserver (manifest/chứng chỉ/cờ)', 'dữ liệu còn nguyên — khôi phục sẽ ghi đè bằng bản CŨ hơn, đừng đụng'];
  if (c.etcd_con_du_lieu &amp;&amp; c.mat_tai_nguyen &amp;&amp; c.mat_co_trong_git) return ['ÁP LẠI từ Git (kubectl apply -k)', 'nhanh nhất, không mất thay đổi nào sau snapshot; chỉ đúng nếu mọi thứ mất đều có trong Git'];
  if (c.etcd_con_du_lieu &amp;&amp; c.mat_tai_nguyen) return ['ĐỌC kỹ cái gì mất, khôi phục TỪNG PHẦN nếu được', 'có đối tượng không nằm trong Git; khôi phục toàn bộ sẽ cuốn cả trạng thái khác về quá khứ'];
  if (!c.snapshot_hop_le) return ['DỰNG LẠI cụm từ bản vẽ rồi áp lại từ Git', 'không có snapshot dùng được; dữ liệu nằm ngoài Git (PV, Secret tay) có thể mất'];
  if (c.tuoi_snapshot_phut &lt;= c.rpo_phut) return ['KHÔI PHỤC từ snapshot, rồi đối chiếu với Git', 'snapshot nằm trong mức mất dữ liệu cho phép'];
  return ['KHÔI PHỤC từ snapshot + áp lại từ Git + BÁO khoảng mất dữ liệu', &#96;snapshot cũ &#36;{c.tuoi_snapshot_phut - c.rpo_phut} phút quá RPO — phải nói thẳng với người dùng&#96;];
}
console.log('BẢNG LUẬT do bài tự đặt (không phải quy tắc của Kubernetes). Đầu vào = những gì bạn đã KIỂM trước khi chọn.');
for (const c of ca) { const [duong, vi] = chon(c); console.log(&#96;&#92;n• &#36;{c.ten}&#92;n  → &#36;{duong}&#92;n    vì: &#36;{vi}&#96;); }</code></pre>
<div class="out">BẢNG LUẬT do bài tự đặt (không phải quy tắc của Kubernetes). Đầu vào = những gì bạn đã KIỂM trước khi chọn.

• S1 apiserver chết vì tên tệp chứng chỉ
  → SỬA apiserver (manifest/chứng chỉ/cờ)
    vì: dữ liệu còn nguyên — khôi phục sẽ ghi đè bằng bản CŨ hơn, đừng đụng

• Ai đó xoá namespace team-b
  → ÁP LẠI từ Git (kubectl apply -k)
    vì: nhanh nhất, không mất thay đổi nào sau snapshot; chỉ đúng nếu mọi thứ mất đều có trong Git

• S4 etcd rỗng, snapshot còn mới
  → KHÔI PHỤC từ snapshot, rồi đối chiếu với Git
    vì: snapshot nằm trong mức mất dữ liệu cho phép

• etcd rỗng, snapshot cũ hơn RPO
  → KHÔI PHỤC từ snapshot + áp lại từ Git + BÁO khoảng mất dữ liệu
    vì: snapshot cũ 1560 phút quá RPO — phải nói thẳng với người dùng

• etcd rỗng, snapshot hỏng checksum
  → DỰNG LẠI cụm từ bản vẽ rồi áp lại từ Git
    vì: không có snapshot dùng được; dữ liệu nằm ngoài Git (PV, Secret tay) có thể mất</div>
<p>Chú ý ca thứ hai: namespace team-b bị xoá nhầm, nhưng đường đúng là áp lại từ Git, không phải khôi phục etcd — điều kiện là mọi thứ mất đều nằm trong Git. Đó là lý do bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a> giữ bộ khởi tạo namespace trong repo: nó biến một sự cố "nặng" thành một lệnh. Ca thứ ba là S4 của bài: etcd rỗng, snapshot còn mới, đường là khôi phục.</p>
<p>Lệnh trên cụm của bạn. Chỉ chạy khi S1–S3 đã xong và cụm xanh, và bản snapshot ở bước chuẩn bị đã nằm trên máy kho. Vòng <code>until … crictl ps --name etcd -q</code> là bước chờ bắt buộc: gỡ manifest chỉ báo kubelet dừng etcd, container có thể còn sống vài giây và vẫn đang mở các tệp trong <code>/var/lib/etcd</code>; đổi tên thư mục lúc đó thì etcd ghi tiếp vào thư mục đã đổi tên (hoặc ghi dở). Phần hoàn tác của thẻ cũng phải chờ như vậy.</p>
<pre><code class="language-bash"># Làm trong shell root (tệp sao lưu và mật khẩu chỉ root đọc được): sudo -s; export KUBECONFIG=/etc/kubernetes/admin.conf
# ===== NGƯỜI PHÁ (trên cp1) — S4: CHỈ chạy khi S1–S3 đã xong và cụm xanh =====
date -u +%FT%TZ | tee -a ~/gameday-gio.log
sudo mkdir -p /root/gameday
sudo mv /etc/kubernetes/manifests/etcd.yaml /root/gameday/etcd.yaml
# chờ kubelet dừng hẳn container etcd rồi mới đổi tên thư mục dữ liệu (nếu không etcd còn mở tệp và vẫn ghi vào đó)
until [ -z "$(sudo crictl ps --name etcd -q)" ]; do sleep 2; done
sudo mv /var/lib/etcd /var/lib/etcd.gameday
sudo mv /root/gameday/etcd.yaml /etc/kubernetes/manifests/etcd.yaml
# ===== NGƯỜI SỬA =====
# 1. kubectl trả lời được — nhưng cụm có còn "nhà" không?
kubectl get ns
kubectl -n team-a get deploy,cm
# 2. lấy snapshot mới nhất từ máy KHO, kiểm checksum, giải mã, giải nén, đọc trạng thái (đúng chuỗi 13.2, mục B)
scp backup@10.0.0.20:/srv/etcd-backups/'etcd-*.db.gz.enc*' /tmp/
f=$(ls -1 /tmp/etcd-*.db.gz.enc | sort | tail -n 1)
(cd /tmp &amp;&amp; sha256sum -c "$(basename "$f").sha256")
openssl enc -d -aes-256-cbc -pbkdf2 -iter 600000 -pass file:/root/.etcd-backup.pass -in "$f" | gunzip &gt; /tmp/restore.db
etcdutl snapshot status /tmp/restore.db --write-out=table
# 3. khôi phục bằng script của bài 4.3 (dừng apiserver, khôi phục vào thư mục MỚI, trỏ manifest etcd, trả apiserver về)
bash khoi-phuc.sh /tmp/restore.db
# 4. bằng chứng quay về đúng thời điểm: namespace trở lại, cột mốc sau snapshot BIẾN MẤT
kubectl get ns
kubectl -n team-a get configmap game-day-marker
bash nghiem-thu.sh
# Hoàn tác khẩn cấp của người phá (chỉ khi chưa khôi phục, và chỉ khi ngừng khẩn cấp): xem thẻ s4 mục "undo" — cũng phải chờ container etcd dừng trước khi đổi tên thư mục</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> sau khi phá, <code>kubectl get ns</code> vẫn chạy nhưng chỉ còn các namespace hệ thống, <strong>không còn</strong> <code>team-a</code> và <code>team-b</code>; <code>etcdutl snapshot status</code> in một bảng (hash, revision, số khoá, kích thước) cho tệp snapshot. Sau khi chạy script của bài 4.3 và chờ apiserver lên lại, <code>kubectl get ns</code> thấy hai namespace trở lại, còn <code>kubectl -n team-a get configmap game-day-marker</code> báo NotFound — cột mốc đặt SAU snapshot đã biến mất, đúng như mong đợi. <strong>Đạt khi:</strong> hai namespace trở lại, cột mốc biến mất, bộ nghiệm thu xanh, và bạn ghi được bằng một câu những thứ đã thay đổi sau snapshot (ở đây: chỉ cột mốc). Giới hạn gợi ý: 30 phút. Khôi phục có thể làm các pod chạy lại, đó là bình thường.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — khôi phục khi chỉ cần áp lại Git.</strong> Ba chữ "để cho chắc" là câu nguy hiểm nhất của sự cố. Khôi phục etcd nghe như phương án an toàn nhất, nhưng nó cuốn cả cụm về quá khứ: mọi Secret, mọi quota, mọi thay đổi hợp lệ của đồng nghiệp sau giờ chụp đều mất, kể cả những thứ KHÔNG hỏng. Trước khi khôi phục, người sửa phải trả lời được hai câu bằng lời: "tôi sẽ mất gì?" và "có đường nào nhẹ hơn không?".</p></div>
<h3>9. Chấm bằng số: phát hiện, khôi phục, và điều ít ai đo</h3>
<p>Người ghi chép sáu mốc giờ cho mỗi lượt: phá, phát hiện, giả thuyết đầu tiên, sửa, nghiệm thu, và mỗi bậc gợi ý đã dùng. Từ đó ra hai số thường dùng trong vận hành. <strong>Thời gian tới lúc phát hiện</strong> (người ta hay gọi tắt là MTTD, <em>mean time to detect</em> — trung bình thời gian từ lúc hỏng tới lúc biết) và <strong>thời gian tới lúc khôi phục</strong> (MTTR, <em>mean time to restore</em> — trung bình tới lúc dịch vụ lành lại; chữ R có chỗ hiểu là recover hay repair, nên khi nói với người khác hãy hỏi họ tính từ mốc nào đến mốc nào). Bài chọn: khôi phục tính tới mốc NGHIỆM THU, không tới mốc "lệnh đầu tiên chạy được".</p>
<p>Điểm bên dưới do bài tự đặt cho mục đích học (+3 nêu đúng nguyên nhân gốc, +3 có nghiệm thu, +3 trong giờ, +1 có ghi chú, trừ 1 mỗi bậc gợi ý). Nó KHÔNG phải chuẩn ngành, và không bao giờ dùng để xếp hạng người: điểm là để bạn thấy chỗ nào cần luyện. Dữ liệu là NHẬT KÝ MẪU tự đặt, không phải số đo của ai.</p>
<pre><code class="language-yaml"># NHẬT KÝ MẪU do bài tự đặt để tập tính điểm — KHÔNG phải số đo thật của ai. Giờ tính bằng phút kể từ lúc người phá bấm "bắt đầu".
ngay: "mẫu"
luot:
  - id: S1
    budget_minutes: 15
    injected: 0
    detected: 2
    first_hypothesis: 5
    root_cause_named: true      # người sửa nói đúng nguyên nhân gốc TRƯỚC khi sửa
    fixed: 9
    verified: 11                # chạy bộ nghiệm thu, không chỉ nhìn một lệnh
    hints_used: 1
    note_written: true
  - id: S2
    budget_minutes: 15
    injected: 0
    detected: 6
    first_hypothesis: 14
    root_cause_named: true
    fixed: 19
    verified: 21
    hints_used: 2
    note_written: true
  - id: S3
    budget_minutes: 10
    injected: 0
    detected: 3
    first_hypothesis: 4
    root_cause_named: false     # chạy lại kubelet nhưng quên hỏi enable/disable
    fixed: 6
    verified: 7
    hints_used: 0
    note_written: false
  - id: S4
    budget_minutes: 30
    injected: 0
    detected: 4
    first_hypothesis: 9
    root_cause_named: true
    fixed: 36
    verified: null              # chưa chạy xong bộ nghiệm thu khi hết giờ
    hints_used: 1
    note_written: true</code></pre>
<pre><code class="language-javascript">// Tính MTTD/MTTR và điểm học tập từ nhật ký mẫu. Công thức điểm do bài tự đặt (KHÔNG phải chuẩn ngành): điểm để HỌC, không để xếp hạng người.
import fs from 'node:fs';
import yaml from 'js-yaml';
const nk = yaml.load(fs.readFileSync('chay/cka-13-3-dien-tap-su-co/mau/nhat-ky-dien-tap.yaml', 'utf8'));
console.log(&#96;Nhật ký: &#36;{nk.ngay} (dữ liệu tự đặt, không phải đo thật)&#96;);
console.log('Công thức mỗi lượt (tối đa 10): +3 nêu đúng nguyên nhân gốc, +3 có nghiệm thu, +3 trong giới hạn giờ, +1 có ghi chú; trừ 1 cho mỗi bậc gợi ý đã xem; sàn 0.');
console.log('');
console.log('lượt  phát hiện  khôi phục  giới hạn  đúng giờ  nghiệm thu  gợi ý  điểm');
let tongTtd = 0, tongTtr = 0, nTtr = 0, tongDiem = 0;
for (const l of nk.luot) {
  const ttd = l.detected - l.injected;
  const ttr = l.verified == null ? null : l.verified - l.injected;
  const dungGio = ttr != null &amp;&amp; ttr &lt;= l.budget_minutes;
  let d = (l.root_cause_named ? 3 : 0) + (l.verified != null ? 3 : 0) + (dungGio ? 3 : 0) + (l.note_written ? 1 : 0) - l.hints_used;
  d = Math.max(0, d);
  tongTtd += ttd; tongDiem += d; if (ttr != null) { tongTtr += ttr; nTtr++; }
  console.log(&#96;&#36;{l.id.padEnd(5)} &#36;{(ttd + ' ph').padEnd(10)} &#36;{(ttr == null ? 'chưa xong' : ttr + ' ph').padEnd(10)} &#36;{(l.budget_minutes + ' ph').padEnd(9)} &#36;{(dungGio ? 'có' : 'không').padEnd(9)} &#36;{(l.verified != null ? 'có' : 'không').padEnd(11)} &#36;{String(l.hints_used).padEnd(6)} &#36;{d}&#96;);
}
console.log('');
console.log(&#96;Trung bình thời gian tới lúc phát hiện: &#36;{(tongTtd / nk.luot.length).toFixed(2)} phút (&#36;{nk.luot.length} lượt)&#96;);
console.log(&#96;Trung bình thời gian tới lúc nghiệm thu xong: &#36;{(tongTtr / nTtr).toFixed(2)} phút (chỉ &#36;{nTtr} lượt đã nghiệm thu; lượt chưa xong KHÔNG được tính trung bình — phải ghi riêng)&#96;);
console.log(&#96;Tổng điểm: &#36;{tongDiem}/&#36;{nk.luot.length * 10}&#96;);
const khoang = nk.luot.map((l) =&gt; ({ id: l.id, cho: l.first_hypothesis - l.detected }));
const lau = khoang.sort((a, b) =&gt; b.cho - a.cho)[0];
console.log(&#96;Khoảng "biết có lỗi → có giả thuyết" dài nhất: &#36;{lau.id} (&#36;{lau.cho} phút) — chỗ nên luyện trước&#96;);</code></pre>
<div class="out">Nhật ký: mẫu (dữ liệu tự đặt, không phải đo thật)
Công thức mỗi lượt (tối đa 10): +3 nêu đúng nguyên nhân gốc, +3 có nghiệm thu, +3 trong giới hạn giờ, +1 có ghi chú; trừ 1 cho mỗi bậc gợi ý đã xem; sàn 0.

lượt  phát hiện  khôi phục  giới hạn  đúng giờ  nghiệm thu  gợi ý  điểm
S1    2 ph       11 ph      15 ph     có        có          1      9
S2    6 ph       21 ph      15 ph     không     có          2      5
S3    3 ph       7 ph       10 ph     có        có          0      6
S4    4 ph       chưa xong  30 ph     không     không       1      3

Trung bình thời gian tới lúc phát hiện: 3.75 phút (4 lượt)
Trung bình thời gian tới lúc nghiệm thu xong: 13.00 phút (chỉ 3 lượt đã nghiệm thu; lượt chưa xong KHÔNG được tính trung bình — phải ghi riêng)
Tổng điểm: 23/40
Khoảng "biết có lỗi → có giả thuyết" dài nhất: S2 (8 phút) — chỗ nên luyện trước</div>
<p>Đọc output như một người chỉ huy. Hai dòng cuối là chỗ đáng giá nhất, không phải tổng điểm. Dòng "khoảng từ biết lỗi tới có giả thuyết" cho thấy lượt S2 mất tám phút giữa lúc thấy lỗi và lúc nêu được giả thuyết, tức là phần lớn thời gian mất ở SUY NGHĨ chứ không ở gõ lệnh. Điều đó chữa bằng cây quyết định in sẵn, không chữa bằng gõ nhanh hơn. Và dòng trung bình ghi rõ chỉ tính ba lượt đã nghiệm thu: nếu gộp lượt S4 chưa xong vào thì con số đẹp hơn thực tế.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — bỏ lượt chưa xong khỏi trung bình.</strong> Trung bình thời gian khôi phục chỉ tính các lượt đã khôi phục sẽ ĐẸP GIẢ, vì lượt tệ nhất — chưa bao giờ xong — biến mất khỏi mẫu. Luôn báo kèm "N lượt, M lượt chưa xong". Đây là lỗi thống kê kinh điển, và là chỗ người phỏng vấn thích hỏi nối.</p></div>
<h3>10. Postmortem không đổ lỗi: hỏi "hệ thống cho phép điều này thế nào", không hỏi "ai"</h3>
<p>Postmortem (bản phân tích sau sự cố) có một ý chính: <strong>người làm hỏng gần như luôn là người bình thường làm đúng theo thông tin họ có lúc đó</strong>. Nếu nguyên nhân gốc kết thúc bằng một cái tên, bạn mới dừng ở bước đầu. Hỏi tiếp: vì sao hệ thống cho phép một người bình thường làm vậy mà không có chốt chặn nào? Vì sao không công cụ nào báo trước? Văn hoá không đổ lỗi (<em>blameless</em>) không phải là "không ai chịu trách nhiệm"; nó là đặt trách nhiệm vào việc SỬA hệ thống, có người nhận và có hạn. Chương "Postmortem Culture: Learning from Failure" trong sách Site Reliability Engineering của Google mô tả cách làm này; link ở cuối bài.</p>
<p>Một mẫu gồm bảy mục, đủ cho một ngày diễn tập và cho một sự cố thật: <em>Tóm tắt, Tác động, Dòng thời gian (mốc giờ tăng dần), Nguyên nhân gốc, Điều đã làm tốt, Điều chưa tốt, Hành động</em>. Mục Hành động chia ba loại: <strong>phòng ngừa</strong> (để chuyện này không xảy ra), <strong>phát hiện</strong> (để biết sớm hơn), <strong>giảm thiểu</strong> (để hỏng thì nhẹ hơn), mỗi hàng có người nhận và hạn dạng ngày. Hành động kiểu "nhắc nhở mọi người cẩn thận hơn" không kiểm được, nên bị loại.</p>
<p>Ví dụ ngay từ cuongthai.com, đúng như tài liệu vận hành của chủ kênh ghi. Sự cố ngày 18/08/2026: dựng ảnh backend bằng nhầm Dockerfile (nền Alpine dùng musl, engine Prisma bản glibc), build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API trả 502 khoảng bảy phút. Cách viết đổ lỗi: "Cường dựng nhầm Dockerfile". Cách viết không đổ lỗi: "Quy trình cho phép một ảnh chưa từng được chạy đi tới bước tráo; chỉ có build xanh được coi là bằng chứng ảnh chạy được." Câu thứ hai dẫn thẳng tới hành động kiểm được — thêm một chốt kiểm trước khi đẩy — còn câu thứ nhất dẫn tới "lần sau cẩn thận hơn".</p>
<p>Bộ kiểm dưới đây là chương trình Node do bài tự viết, đọc hai tệp markdown mẫu. Nó kiểm HÌNH THỨC (đủ mục, mốc giờ tăng dần, hành động có người nhận/hạn/loại, vài cụm từ đổ lỗi quen thuộc) và dĩ nhiên không hiểu được văn bản. Hãy để ý: câu "Bình quên mở DNS" trong bản xấu lọt lưới — nó không nằm trong danh sách cụm từ — nên cuối cùng vẫn phải có người đọc.</p>
<pre><code class="language-text"># Postmortem — S2: pod team-a mất DNS sau khi siết chính sách egress

## Tóm tắt
Trong ngày diễn tập, một chính sách chặn mặc định chiều đi được áp lên namespace team-a. Mọi pod của team-a không phân giải được tên. Cụm phục hồi sau 21 phút (số mẫu).

## Tác động
Ứng dụng labflow-web ở team-a không gọi được dịch vụ nào khác. team-b không bị ảnh hưởng. Không có khách thật (môi trường diễn tập).

## Dòng thời gian
- 00:00 chính sách default-deny-egress được áp lên team-a
- 00:06 người sửa chạy &#96;nslookup&#96; từ pod thử trong team-a thì báo lỗi phân giải tên
- 00:14 người sửa đưa ra giả thuyết: chiều đi bị chặn, DNS là nạn nhân đầu tiên
- 00:19 áp chính sách cho phép DNS tới CoreDNS
- 00:21 bộ nghiệm thu xanh

## Nguyên nhân gốc
Quy trình xét duyệt chính sách mạng không có bước kiểm "pod còn gọi được DNS và các đích cần thiết không". Chính sách được viết đúng cú pháp nhưng chưa ai thử trên namespace giống thật trước khi áp.

## Điều đã làm tốt
- Giữ lệnh hoàn tác sẵn nên phạm vi chỉ một namespace.
- Người sửa tách câu hỏi "IP có tới không" khỏi "tên có phân giải không".

## Điều chưa tốt
- Mất 8 phút từ lúc biết lỗi tới lúc có giả thuyết vì không có cây quyết định in sẵn.

## Hành động
| Việc | Loại | Người nhận | Hạn |
|---|---|---|---|
| Thêm bước thử "nslookup từ pod mẫu" vào danh sách duyệt chính sách mạng | phòng ngừa | An | 2026-12-20 |
| Thêm probe DNS vào bộ nghiệm thu | phát hiện | Bình | 2026-12-22 |
| In cây quyết định "IP trước, tên sau" vào runbook | giảm thiểu | Chi | 2026-12-24 |</code></pre>
<pre><code class="language-javascript">// Bộ kiểm HÌNH THỨC của một postmortem — do bài tự đặt. Nó bắt được thiếu mục, giờ lộn xộn, hành động thiếu người/hạn
// và vài cụm từ đổ lỗi quen thuộc; nó KHÔNG đọc hiểu được văn bản, nên không thay thế người đọc.
import fs from 'node:fs';
const D = 'chay/cka-13-3-dien-tap-su-co/mau';
const MUC = ['Tóm tắt', 'Tác động', 'Dòng thời gian', 'Nguyên nhân gốc', 'Điều đã làm tốt', 'Điều chưa tốt', 'Hành động'];
const DO_LOI = [/lỗi (cẩu thả|bất cẩn)/i, /do [A-ZÀ-Ỹ][a-zà-ỹ]+ (không|quên|sai|làm)/, /(quên|sai|làm hỏng) bởi/i, /không cẩn thận/i, /nhắc [A-ZÀ-Ỹ][a-zà-ỹ]+ /, /cẩn thận hơn/i, /chú ý hơn/i];
function kiem(f) {
  const t = fs.readFileSync(&#96;&#36;{D}/&#36;{f}&#96;, 'utf8'); const loi = [];
  for (const m of MUC) if (!new RegExp(&#96;^## &#36;{m}&#92;&#92;s*$&#96;, 'm').test(t)) loi.push(&#96;thiếu mục "&#36;{m}"&#96;);
  const tl = t.split(/^## Dòng thời gian&#92;s*$/m)[1]?.split(/^## /m)[0] ?? '';
  const gio = [...tl.matchAll(/^- (&#92;d&#92;d):(&#92;d&#92;d)&#92;s/gm)].map((x) =&gt; Number(x[1]) * 60 + Number(x[2]));
  if (gio.length &lt; 3) loi.push(&#96;dòng thời gian có &#36;{gio.length} mốc giờ dạng "- hh:mm", cần ít nhất 3&#96;);
  else if (gio.some((g, i) =&gt; i &amp;&amp; g &lt; gio[i - 1])) loi.push('các mốc giờ không tăng dần');
  const hd = t.split(/^## Hành động&#92;s*$/m)[1] ?? '';
  const dong = hd.split('&#92;n').filter((l) =&gt; l.startsWith('|') &amp;&amp; !/^&#92;|&#92;s*(Việc|-)/.test(l));
  if (dong.length === 0) loi.push('mục Hành động không có hàng nào dạng bảng "việc | loại | người nhận | hạn"');
  for (const l of dong) {
    const o = l.split('|').map((x) =&gt; x.trim()).filter(Boolean);
    if (o.length &lt; 4 || !/^&#92;d{4}-&#92;d&#92;d-&#92;d&#92;d$/.test(o[3] ?? '')) loi.push(&#96;hành động thiếu người nhận hoặc hạn dạng YYYY-MM-DD: "&#36;{(o[0] ?? '').slice(0, 40)}"&#96;);
    if (o[1] &amp;&amp; !/^(phòng ngừa|phát hiện|giảm thiểu)$/.test(o[1])) loi.push(&#96;loại hành động lạ: "&#36;{o[1]}"&#96;);
  }
  if (/^- (Nhắc|Cẩn thận)/m.test(hd)) loi.push('hành động kiểu "nhắc nhở/cẩn thận hơn" không kiểm được — đổi thành thay đổi quy trình hoặc công cụ');
  for (const re of DO_LOI) { const m = t.match(re); if (m) loi.push(&#96;cụm từ đổ lỗi vào người: "&#36;{m[0]}"&#96;); }
  return loi;
}
for (const f of ['postmortem-tot.md', 'postmortem-xau.md']) {
  const loi = kiem(f);
  console.log(&#96;&#36;{f}: &#36;{loi.length === 0 ? 'ĐẠT hình thức' : &#96;&#36;{loi.length} vấn đề&#96;}&#96;);
  for (const l of loi) console.log(&#96;  - &#36;{l}&#96;);
}</code></pre>
<div class="out">postmortem-tot.md: ĐẠT hình thức
postmortem-xau.md: 10 vấn đề
  - thiếu mục "Tác động"
  - thiếu mục "Điều đã làm tốt"
  - thiếu mục "Điều chưa tốt"
  - dòng thời gian có 0 mốc giờ dạng "- hh:mm", cần ít nhất 3
  - mục Hành động không có hàng nào dạng bảng "việc | loại | người nhận | hạn"
  - hành động kiểu "nhắc nhở/cẩn thận hơn" không kiểm được — đổi thành thay đổi quy trình hoặc công cụ
  - cụm từ đổ lỗi vào người: "lỗi cẩu thả"
  - cụm từ đổ lỗi vào người: "không cẩn thận"
  - cụm từ đổ lỗi vào người: "Cẩn thận hơn"
  - cụm từ đổ lỗi vào người: "chú ý hơn"</div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — postmortem viết xong để vào ngăn kéo.</strong> Một postmortem không có hành động có người nhận và có hạn chỉ là truyện ngắn. Hai tuần sau, mở lại danh sách: hành động nào đã đóng, hành động nào trôi? Thêm một hàng vào sổ vận hành của 13.2 để định kỳ rà các hành động còn mở. Bộ kiểm hình thức bắt được "thiếu hạn", nhưng chỉ người mới bắt được "không ai làm".</p></div>
<h3>11. Nếu… thì sao, và những sự cố thật</h3>
<ul><li><strong>Nếu người phá làm mất luôn đường ssh vào node?</strong> Đó là lý do luật 3 tồn tại. Nếu vẫn xảy ra, lối vào khẩn cấp là bảng điều khiển của nền tảng máy ảo (Multipass, UTM, VirtualBox… mỗi cái có cách mở một cửa sổ dòng lệnh không qua mạng). Ghi cách mở nó vào thẻ TRƯỚC giờ G, đừng đợi tới lúc cần.</li>
<li><strong>Nếu lượt hết giờ mà chưa xong?</strong> Người chỉ huy chạy hoàn tác của thẻ (hoặc cùng người sửa làm nốt), ghi lượt là "chưa xong" và KHÔNG xoá khỏi sổ. Lượt chưa xong thường dạy được nhiều nhất, và xoá nó làm trung bình đẹp giả (mục 9).</li>
<li><strong>Nếu bản snapshot hỏng đúng lúc S4?</strong> Thẻ S4 đã viết sẵn điều kiện ngừng khẩn cấp cho trường hợp này, và vì người phá ĐỔI TÊN thư mục dữ liệu (không xoá), lệnh hoàn tác đưa sổ cái cũ về nguyên. Đây là phần thưởng cụ thể của luật 2.</li>
<li><strong>Nếu bạn muốn làm điều này trên cụm của khách hoặc cụm production?</strong> Không bao giờ nếu không có phê duyệt bằng văn bản (change request), một môi trường kiểm thử giống thật làm nơi diễn tập chính, và một cửa sổ thời gian đã báo. Quy mô diễn tập trên production chỉ nên bắt đầu rất nhỏ, và đó là việc của đội có trách nhiệm cụm.</li>
<li><strong>Nếu cụm của bạn là managed (EKS, GKE, AKS)?</strong> Bạn không có quyền vào máy chạy control plane, nên S1 và S4 không thực hiện được như trên: nhà cung cấp lo phần đó. Ngày diễn tập khi đó tập trung vào node, mạng, add-on, quota, quy trình nâng cấp và kênh liên lạc với nhà cung cấp — vẫn là việc thật của đội.</li></ul>
<p><strong>Hai sự cố có thật, để nhớ rằng ngày diễn tập không chặn được mọi thứ.</strong> Ngày 14/03/2023 Reddit gặp sự cố "Pi-Day" khi nâng cụm từ 1.23 lên 1.24: một nhãn của node control plane bị bỏ, cấu hình Calico lại dựa vào nhãn đó nên chọn sai node. Ngày 08/03/2023 Datadog gặp sự cố liên quan tới một bản vá của systemd làm ảnh hưởng tới route do Cilium quản lý. Cả hai công ty công bố bản tường thuật công khai; danh mục k8s.af (link ở cuối bài) gom đường dẫn. Điểm đáng học không phải "họ sai chỗ nào", mà là cấu trúc: một thay đổi hợp lệ (nâng cấp, bản vá) chạm vào một GIẢ ĐỊNH NGẦM mà không ai ghi lại.</p>
<p><strong>Cơ chế nào chặn được, cái nào không?</strong> Ngày diễn tập chặn được lỗi quy trình đã biết: runbook thiếu bước, snapshot không dùng được, mất đường vào, nhận biết triệu chứng chậm. Nó KHÔNG chặn được thứ chưa từng ai nghĩ ra để đưa vào thẻ, như hai vụ trên. Cái nó cho bạn là thứ khác: khi chuyện lạ xảy ra, đội đã quen đi cây gỡ lỗi từng nấc, quen ghi giờ, quen viết postmortem không đổ lỗi, nên thời gian từ "biết có chuyện" tới "có giả thuyết" ngắn hơn. Đó cũng là thứ duy nhất đo được ở mục 9.</p>
<h3>12. Ở công ty làm thế nào</h3>
<p>Ở một dự án có cụm Kubernetes tự host (khách hàng ngân hàng, viễn thông hay doanh nghiệp lớn), ngày diễn tập hiếm khi là "một buổi chiều vui". Nó là một phần của vòng vận hành, và thường trông như sau:</p>
<ul><li>Cấu hình kubeadm nằm trong Git; nâng cấp theo lịch (mỗi bản minor chỉ được vá khoảng một năm nên lịch nâng cấp là việc bắt buộc); sao lưu etcd tự động ra ngoài cụm. <strong>Ngày diễn tập là lúc bạn kiểm cả ba thứ đó có dùng được không</strong>: dựng lại từ Git, khôi phục từ bản sao lưu ngoài cụm, đo thời gian thật.</li>
<li>Diễn tập chạy trên môi trường kiểm thử giống production, có change request, có cửa sổ thời gian, có kênh sự cố riêng. Người phá không phải người chịu trách nhiệm cụm đó, hoặc có người thứ hai duyệt thẻ.</li>
<li>Cảnh báo chứng chỉ sắp hết hạn và runbook cho node NotReady được thử trong diễn tập: một runbook chưa ai làm theo chưa phải runbook.</li>
<li>Quyền cluster-admin chỉ vài người và có lối vào khẩn cấp được ghi lại; ngày diễn tập thử luôn lối vào đó (và kiểm nhật ký ghi lại ai đã dùng nó).</li>
<li>Cụm managed thì nhà cung cấp lo control plane, nhưng nâng cấp, add-on, quota, lập lịch vẫn là việc của đội — đó là nội dung diễn tập.</li>
<li>Postmortem được xem lại trong cuộc họp có người lãnh đạo, hành động có người nhận trong công cụ theo dõi công việc, và rà lại theo lịch.</li></ul>
<p><strong>Intern DevOps tuần đầu ở dự án sẽ gặp cái này thế nào?</strong> Hầu như chắc chắn bạn nhận vai người ghi chép: ghi giờ chính xác từng mốc, chạy bộ nghiệm thu khi được bảo, dựng bản nháp postmortem theo mẫu. Hãy hỏi trước: "kênh sự cố là kênh nào, bộ nghiệm thu nằm ở đâu, mẫu postmortem của đội ở đâu". Ba câu đó cho thấy bạn đã hiểu cách đội làm việc, không chỉ biết lệnh.</p>
<h3>13. Với cuongthai.com thì sao, và khi nào mới đáng làm vậy</h3>
<p>cuongthai.com không có cụm: một VPS, Docker Compose, ảnh build ở máy nhà rồi kéo về tráo bằng script <code>deploy-nha.sh</code>. Vậy "ngày diễn tập" của nó trông thế nào? Nhỏ hơn nhiều, nhưng cùng một khung. Sự cố 18/08/2026 (ảnh backend nền Alpine với engine Prisma bản glibc, bảy phút 502) chính là một thẻ kịch bản sẵn: <em>phá</em> = tráo sang một ảnh chưa từng chạy thử; <em>triệu chứng</em> = container khởi động lại vô tận; <em>sửa</em> = quay về ảnh cũ; <em>nghiệm thu</em> = smoke-test các route GET cốt lõi; <em>hành động</em> = chốt kiểm trước khi đẩy. Bạn đã sống qua đúng chu trình này một lần, chỉ thiếu đồng hồ và người ghi chép. Một sự cố khác cùng ngày: deploy chết vì <code>no space left on device</code> khi đĩa VPS còn 1,8 GB — đĩa đó cũng chứa PostgreSQL. Đó là họ hàng của etcd hết dung lượng hay đĩa chậm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-4-4-bao-tri-etcd">4.4</a>): nơi giữ "sổ cái" không được chung đĩa với thứ ăn đĩa.</p>
<p>Với một VPS, mức phù hợp là: mỗi quý một buổi chiều tự phá và tự sửa theo thẻ ngắn (tráo ảnh hỏng, dừng một container phụ thuộc, đầy đĩa giả bằng một tệp lớn), bấm giờ, viết postmortem ngắn. Nếu bạn có bản sao lưu PostgreSQL, hãy diễn tập khôi phục vào một cơ sở dữ liệu tạm, không đụng production. Không cần bốn vai, không cần thẻ YAML.</p>
<p>Khi nào mới đáng dựng cả ngày diễn tập với bốn vai, thẻ có bộ kiểm và chấm điểm như bài này? Khi có từ hai người trở lên cùng trực cụm, khi có khách hàng trả tiền hoặc cam kết mức dịch vụ, khi cụm sống đủ lâu để người rời đi và người mới vào, và khi chi phí một giờ ngừng lớn hơn chi phí của một buổi tập. Dưới ngưỡng đó, một người biết đi cây gỡ lỗi và có bản sao lưu đã thử khôi phục là đủ. <em>Sẽ học kỹ ở</em> khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (đang soạn): trực sự cố, phân cấp mức nghiêm trọng, họp postmortem.</p>
<h3>14. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thật)</h3>
<p><strong>Đề luyện tự soạn, gợi ý 8 phút.</strong> Namespace <code>payments</code> đã có NetworkPolicy <code>deny-all-egress</code> (<code>podSelector</code> rỗng, <code>policyTypes: [Egress]</code>). Pod có nhãn <code>app=api</code> cần phân giải DNS (CoreDNS ở kube-system, nhãn <code>k8s-app=kube-dns</code>) và gọi pod nhãn <code>app=db</code> cổng TCP 5432 trong cùng namespace. Không được sửa hay xoá <code>deny-all-egress</code>. Tạo một NetworkPolicy tên <code>api-egress</code> chỉ chọn pod <code>app=api</code>.</p>
<p>Lời giải: NetworkPolicy không có lệnh <code>kubectl create</code> riêng nên bạn viết YAML (trong phòng thi, mở trang tài liệu và chép ví dụ), áp bằng <code>kubectl apply</code>, rồi kiểm. Các chính sách cộng dồn, nên chính sách mới chỉ cần THÊM quyền; deny-all giữ nguyên. Nhớ cả UDP lẫn TCP cho 53, và hai bộ chọn của CoreDNS nằm trong CÙNG một phần tử <code>to</code>.</p>
<pre><code class="language-yaml">apiVersion: networking.k8s.io/v1
kind: NetworkPolicy
metadata:
  name: api-egress
  namespace: payments
spec:
  podSelector:
    matchLabels:
      app: api
  policyTypes:
    - Egress
  egress:
    - to:
        - namespaceSelector:
            matchLabels:
              kubernetes.io/metadata.name: kube-system
          podSelector:
            matchLabels:
              k8s-app: kube-dns
      ports:
        - protocol: UDP
          port: 53
        - protocol: TCP
          port: 53
    - to:
        - podSelector:
            matchLabels:
              app: db
      ports:
        - protocol: TCP
          port: 5432</code></pre>
<pre><code class="language-bash"># Đề luyện (tự soạn): 8 phút. Namespace payments đã có NetworkPolicy deny-all-egress (podSelector rỗng, policyTypes Egress). Pod app=api cần DNS và gọi pod app=db cổng TCP 5432 cùng namespace.
# Lời giải: KHÔNG sửa/xoá deny-all-egress; thêm MỘT chính sách mới chỉ chọn app=api
kubectl -n payments get networkpolicy
kubectl apply -f mang/de-thi-api-egress.yaml
# Kiểm tra: chính sách có đúng bộ chọn và hai quy tắc; thử từ pod api
kubectl -n payments describe networkpolicy api-egress
kubectl -n payments exec deploy/api -- nslookup kubernetes.default</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>kubectl -n payments get networkpolicy</code> liệt kê hai chính sách sau khi áp (deny-all-egress và api-egress); <code>describe</code> cho thấy bộ chọn pod <code>app=api</code> và hai quy tắc egress; <code>nslookup</code> từ pod api trả một địa chỉ. Namespace <code>payments</code> và các pod api/db là giả định của đề — bạn tự dựng chúng trên cụm kind hoặc 3 máy ảo trước khi làm. <strong>Đạt khi:</strong> chính sách mới áp được, deny-all-egress không bị đụng, và nslookup thành công trong thời gian gợi ý. Đây là bài luyện tự soạn, không phải đề thi thật.</p></div>
<h3>15. Phỏng vấn viên sẽ hỏi</h3>
<p><strong>Câu 1 (intern/fresher): "Game day là gì, và sao không chỉ viết runbook cho xong?"</strong></p>
<p><em>Trả lời mẫu:</em> Game day là buổi chủ động làm hỏng một thứ có kiểm soát trên môi trường không có khách thật, để tập sửa theo đồng hồ. Runbook là giấy; chỉ khi có người làm theo nó dưới áp lực mới biết nó thiếu bước nào, và bản sao lưu nào thật sự khôi phục được. <em>Đào sâu:</em> "Làm sao biết buổi phá an toàn?" — thẻ có lệnh hoàn tác, đích hẹp, điều kiện ngừng, giữ đường vào, bắt đầu và kết thúc ở trạng thái xanh. <em>Lỗi hay gặp:</em> nói "để thử xem cụm chịu được không" mà không nói tới mục tiêu học và cách quay về.</p>
<p><strong>Câu 2 (fresher → 1 năm): "<code>kubectl get nodes</code> báo không kết nối được tới cổng 6443. Bạn làm gì đầu tiên?"</strong></p>
<p><em>Trả lời mẫu:</em> kubectl phụ thuộc vào apiserver, nên tôi vào thẳng node control plane bằng ssh: kubelet còn chạy không, <code>crictl ps -a</code> xem container apiserver (và etcd) có chạy hay thoát, <code>crictl logs</code> đọc lỗi, rồi đối chiếu manifest ở <code>/etc/kubernetes/manifests</code> với tệp chứng chỉ thật. <em>Đào sâu:</em> "Sao không <code>kubectl describe pod</code> của apiserver?" — vì pod phản chiếu của static pod chỉ nhìn thấy QUA apiserver, mà apiserver chính là cái đang chết. <em>Lỗi hay gặp:</em> khởi động lại kubelet hoặc cả máy cho "chắc", hoặc chạy <code>kubeadm reset</code> — xoá luôn thứ cần để chẩn đoán.</p>
<p><strong>Câu 3 (1–2 năm): "Khi nào KHÔNG nên khôi phục etcd từ snapshot?"</strong></p>
<p><em>Trả lời mẫu:</em> Khi etcd còn dữ liệu mà chỉ apiserver hỏng (khôi phục ghi đè bằng bản cũ hơn), và khi thứ mất có thể áp lại từ Git (ví dụ một namespace bị xoá nhầm). Khôi phục đưa cả cụm về thời điểm snapshot, mất mọi thay đổi sau đó. <em>Đào sâu:</em> "Khôi phục xong, làm sao chắc bạn về đúng bản?" — đối chiếu bằng một dấu mốc đặt sau snapshot (nó phải biến mất), đọc <code>etcdutl snapshot status</code> trước khi khôi phục, và ghi lại những gì đã thay đổi. <em>Lỗi hay gặp:</em> khôi phục "cho chắc", hoặc khôi phục từ bản chưa từng kiểm checksum/giải nén được.</p>
<p><strong>Câu 4 (3+ năm): "Thiết kế một ngày diễn tập sự cố cho cụm production của một khách hàng ngân hàng."</strong></p>
<p><em>Trả lời mẫu:</em> Làm trên môi trường kiểm thử giống production trước; production chỉ sau, rất nhỏ, có change request và cửa sổ đã báo. Mỗi kịch bản là thẻ: lệnh phá đảo ngược được, lệnh hoàn tác, giới hạn giờ, điều kiện ngừng, đường vào được giữ, nghiệm thu kiểm được. Có người phá, người sửa, người ghi, người chỉ huy; người phá không phải người sở hữu cụm. Kết thúc bằng postmortem không đổ lỗi, hành động có người nhận và hạn, rà lại theo lịch. <em>Đào sâu:</em> "Làm sao chứng minh ngày diễn tập đã cải thiện điều gì?" — xu hướng thời gian từ biết lỗi tới có giả thuyết và tới nghiệm thu qua các lần, tỉ lệ hành động đã đóng, số bước runbook được sửa. <em>Lỗi hay gặp:</em> biến điểm số thành xếp hạng cá nhân, làm văn hoá đổ lỗi quay lại và người ta bắt đầu giấu lỗi.</p>
<h3>16. Kiến thức liên quan — đi tiếp đâu</h3>
<ul><li>Bài kế tiếp trong chương cuối: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-4-ban-giao">13.4 — Bàn giao: runbook, lịch nâng cấp và trình bày dự án khi phỏng vấn</a> — nơi các postmortem của ngày hôm nay trở thành runbook.</li>
<li>Kỹ năng gỡ lỗi nói chung, không riêng cụm: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-6-1-phan-tang">6.1 — Tầng nào sai: DNS, TLS, proxy, ứng dụng</a> — cùng tư duy "một câu hỏi tách một tầng" của lượt S2.</li>
<li>Khi cụm trực sự cố thật và cần theo dõi liên tục: khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> (số liệu, cảnh báo) và khoá <a href="/courses/incident-response">Incident Response &amp; SRE On-call</a> (đang soạn).</li>
<li>Ôn thi: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2 — Mẹo làm bài trong 2 giờ</a>; mỗi lượt S1–S4 là một tác vụ luyện bấm giờ.</li></ul>
<h3>🛠 Dự án LabFlow — gắn vào bước 13.3</h3>
<p>Dự án xuyên suốt khoá là "Cụm LabFlow tự quản trị". Ở chương 13 bạn dựng (13.1), vận hành (13.2), và hôm nay diễn tập. Nộp: một thư mục <code>gameday/</code> trong repo của cụm gồm (1) bốn thẻ kịch bản S1–S4 qua <code>01-kiem-the-kich-ban.mjs</code> (thẻ của bạn, có thể đổi đích theo cụm của bạn); (2) nhật ký thật của một ngày diễn tập theo mẫu <code>nhat-ky-dien-tap.yaml</code> — dữ liệu thật của bạn, không chép dữ liệu mẫu; (3) một postmortem cho MỖI lượt, qua bộ kiểm hình thức; (4) mục "Hành động" của các postmortem đã được đưa vào runbook của 13.4. <strong>Đạt khi:</strong> bộ kiểm thẻ báo mọi thẻ của bạn được phép; <code>05-cham-diem.mjs</code> chạy được trên nhật ký của bạn và ghi rõ có mấy lượt chưa xong; mọi postmortem đạt hình thức, và bạn tự đọc lại để chắc không có câu nào kết thúc bằng một cái tên.</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-13-3-dien-tap-su-co/01-kiem-the-kich-ban.mjs</code>. Mở <code>kich-ban/x-the-xau.yaml</code>, sửa cho thẻ ĐẠT (đích hẹp, thêm <code>undo</code>, <code>abort_when</code>, <code>keep_access</code>, ba bậc <code>hints</code>, <code>accept</code>, bỏ <code>rm</code> và <code>kubeadm reset</code>, giảm giờ), chạy lại tới khi in 5/5.</li>
<li>Chạy <code>04-phong-bi.mjs</code>, đổi hạt giống <code>20261211</code> thành số khác và đoán trước thứ tự S1–S3 sẽ khác thế nào. Tự tính lại một băm bằng <code>node -e</code> với <code>createHash('sha256')</code>.</li>
<li>Trên 3 máy ảo: chuẩn bị (<code>lenh/00-chuan-bi.sh</code>), rồi làm lượt S1 theo phong bì hoặc cùng một người bạn. Ghi giờ vào bản sao của <code>mau/nhat-ky-dien-tap.yaml</code> (đổi <code>ngay</code>, thay số liệu của bạn).</li>
<li>Chạy <code>05-cham-diem.mjs</code> trên nhật ký của bạn (đổi đường dẫn tệp trong mã) và đọc dòng "khoảng từ biết lỗi tới có giả thuyết".</li>
<li>Chép <code>mau/postmortem-tot.md</code> thành postmortem cho lượt S1 của bạn, thêm tên tệp vào mảng trong <code>07-kiem-postmortem.mjs</code> và chạy.</li></ol>
<p><strong>Đạt khi:</strong> bước 1 in dòng <code>5/5 thẻ được phép đem ra diễn tập</code>, và bước 5 in <code>ĐẠT hình thức</code> cho postmortem của bạn.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">game day (ngày diễn tập sự cố)</span><span class="v">Buổi chủ động làm hỏng một thứ có kiểm soát để tập sửa theo đồng hồ.</span></div>
  <div class="kv"><span class="k">blast radius (phạm vi ảnh hưởng)</span><span class="v">Phần hệ thống bị ảnh hưởng nếu việc làm sai; thẻ kịch bản giữ nó nhỏ: một node hoặc một namespace.</span></div>
  <div class="kv"><span class="k">runbook (sổ tay xử lý)</span><span class="v">Tài liệu từng bước xử lý một loại sự cố, để người khác trực thay được.</span></div>
  <div class="kv"><span class="k">postmortem (phân tích sau sự cố)</span><span class="v">Bản ghi: chuyện gì xảy ra, vì sao hệ thống cho phép, làm gì để không lặp lại.</span></div>
  <div class="kv"><span class="k">blameless (không đổ lỗi)</span><span class="v">Văn hoá hỏi "hệ thống cho phép điều này thế nào" thay vì "lỗi của ai".</span></div>
  <div class="kv"><span class="k">MTTD / MTTR (thời gian tới lúc phát hiện / khôi phục)</span><span class="v">Hai số trung bình đo phản ứng; luôn hỏi "tính từ mốc nào đến mốc nào" và có lượt nào chưa xong.</span></div>
  <div class="kv"><span class="k">RPO (mức mất dữ liệu cho phép)</span><span class="v">Khoảng thời gian dữ liệu tối đa chấp nhận mất; quyết định tần suất snapshot.</span></div>
  <div class="kv"><span class="k">commit–reveal (cam kết rồi mở)</span><span class="v">Lưu băm của đáp án trước, mở đáp án sau để chứng minh không đổi ý.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul><li>Ngày diễn tập biến "biết cách sửa" thành "sửa được trong giờ": một thứ phá một lần, có thẻ, có hoàn tác, có đồng hồ, bắt đầu và kết thúc ở trạng thái xanh.</li>
<li>Thẻ kịch bản phải đảo ngược được (đổi tên, không xoá), giữ đường vào và có điều kiện ngừng viết trước; bộ kiểm hình thức bắt thiếu sót nhưng không thay người duyệt.</li>
<li>Bốn lượt: apiserver sai một chữ trong manifest (đối chiếu cờ ↔ tệp), chính sách egress quên DNS (probe không bắt được lỗi đường ra), kubelet bị dừng và tắt tự chạy (sửa cả nguyên nhân), etcd rỗng (khôi phục có chọn lọc).</li>
<li>Khôi phục etcd là búa tạ: trước khi dùng hãy hỏi etcd còn dữ liệu không, mất gì, có trong Git không, snapshot có dùng được và tươi tới đâu.</li>
<li>Chấm bằng số nhưng để học: báo kèm số lượt chưa xong, và chú ý khoảng từ biết lỗi tới có giả thuyết.</li>
<li>Postmortem không đổ lỗi kết thúc ở hệ thống, hành động có người nhận, loại và hạn; mô phỏng và bộ kiểm trong bài là công cụ học, không phải Kubernetes thật.</li></ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/debug/debug-cluster/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Troubleshooting Clusters (kubernetes.io)</span><span class="lc-sub">Trang chính thức về gỡ lỗi cụm: bắt đầu từ node và log thành phần — nền cho mọi lượt diễn tập.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/configure-pod-container/static-pod/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Create static Pods (kubernetes.io)</span><span class="lc-sub">Vì sao sửa tệp trong thư mục manifests là sửa được control plane, và kubelet quét thư mục đó thế nào.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/concepts/services-networking/network-policies/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Network Policies (kubernetes.io)</span><span class="lc-sub">Luật chọn pod, cộng dồn chính sách, và quy tắc HOẶC/VÀ của bộ chọn trong phần tử to.</span></span>
</a>
<a class="link-card" href="https://etcd.io/docs/v3.5/op-guide/recovery/" target="_blank" rel="noopener">
  <span class="lc-ico">💾</span>
  <span class="lc-body"><span class="lc-title">Disaster recovery (etcd.io, v3.5)</span><span class="lc-sub">Tài liệu chính thức về khôi phục etcd từ snapshot, nền của lượt S4.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Postmortem Culture: Learning from Failure (Google SRE book)</span><span class="lc-sub">Chương nói về văn hoá không đổ lỗi và cách viết postmortem.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🕳️</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục bản tường thuật sự cố Kubernetes công khai, gồm vụ Reddit và Datadog năm 2023 đã nhắc.</span></span>
</a>
</div>
`,
    },
    {
      title: "13.4 — Hand-over: the runbook, the upgrade calendar and presenting the project in an interview|||13.4 — Bàn giao: runbook, lịch nâng cấp và trình bày dự án khi phỏng vấn",
      slug: "cka-13-4-ban-giao",
      type: "LESSON",
      isFreePreview: true,
      description: "Bàn giao cụm LabFlow: runbook kiểm bằng bộ kiểm và người lạ, lịch chứng chỉ và nâng cấp dựng từ openssl thật, rà quyền bằng kubectl client, kể dự án theo STAR không nói quá, và hướng học tiếp CKS, service mesh, nền tảng nội bộ.",
      content: `
<div class="ml-en">
<span class="eyebrow">Chapter 13 · Lesson 13.4 · Final project — Hand-over</span>
<h2>A cluster is only finished when someone else can cover the shift: a runbook tested by a stranger, a certificate and upgrade calendar, an access list, and an honest project story for the interview</h2>
<p class="lead">You built (13.1), operated (13.2) and broke then fixed (13.3) the LabFlow cluster. One job remains that every real project has and books skip: the <strong>hand-over</strong>. This lesson teaches four things: write a runbook (an incident how-to) detailed enough for someone who has never seen the cluster; build a calendar for certificate renewal and upgrades so you are never surprised; review access so you know who still holds a key; and tell the project with the STAR frame without overclaiming. Each has a checker that runs for real on the lesson's own files, plus where to go next (CKS, service mesh, internal platforms).</p>
<div class="callout ok"><p>📦 <strong>Program files for this lesson.</strong> The programs this lesson runs are not all printed on the page. Download <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>the file pack for the whole course (zip)</a> once, unzip it, open a terminal in that folder and run <code>npm install</code> once (Node.js 22 or later). Commands written as <code>node chay/cka-13-4-ban-giao/…</code> run from that folder; commands without <code>chay/</code> run inside <code>chay/cka-13-4-ban-giao/</code>. The program text is in Vietnamese.</p></div>
<div class="callout ok"><p>↪ Already covered in: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1 (building the cluster, acceptance, turning commands into a runbook)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 (the operating rhythm: off-cluster backups, certificate expiry alerts, one minor upgrade)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 (the game day, blameless postmortems)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 (kubeadm certs check-expiration and renew)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1 (the version skew policy)</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2 (upgrading with kubeadm)</a>. This lesson does not re-teach those commands; it arranges them into a pack another person can receive and use.</p></div>
<h3>1. The picture: a building's shift hand-over</h3>
<p>In a large building the guard hands over to the next shift with a notebook and a walk-round. The notebook says which door often sticks, which lift is being repaired, who holds the key to the electrical room, the number to call in a fire. The receiver cannot ask follow-ups because the giver has gone home. A good notebook is not a thick one; it is one after which <em>a newcomer can do the job</em>.</p>
<p>A Kubernetes cluster is the same. You finished it and you understand it, but understanding in your head cannot be handed over. A <strong>hand-over</strong> turns what you know into something another person can read, run and verify. Four items in the pack:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Item 1</span><span class="lz-t">Runbook</span><span class="lz-d">An incident how-to: symptom, check steps with an expected result, fix step, verification step, when to call someone. Tested by a stranger.</span></div>
  <div class="lz-step"><span class="lz-k">Item 2</span><span class="lz-t">Calendar</span><span class="lz-d">Certificate expiry dates, the upgrade date of each minor version, the restore-drill date. Concrete dates and an owner for each.</span></div>
  <div class="lz-step"><span class="lz-k">Item 3</span><span class="lz-t">Access</span><span class="lz-d">Who holds cluster-admin, who is on the on-call list, whether people who left the team still have access, where the emergency entrance is.</span></div>
  <div class="lz-step"><span class="lz-k">Item 4</span><span class="lz-t">The story</span><span class="lz-d">How you tell the project to an interviewer (STAR): measured results with sources, limits stated plainly.</span></div>
</div>
<p>From the seat of an Intern DevOps on an outsourcing project: in week one you will usually <em>receive</em> a hand-over, not give one. Someone says "this is the customer's cluster, this is the wiki". You will see the wiki's quality through one simple test: does following it get the job done. Learning to write a good pack is learning to read a poor one, and to ask the right questions.</p>
<h3>2. A runbook good enough for someone else to cover the shift</h3>
<p>A <strong>runbook</strong> answers "there is symptom X, what do I do, step by step". It differs from a design document: the design document explains <em>why the cluster is the way it is</em>; the runbook only says <em>what to do at 2 a.m. when your head is no longer clear</em>. A good runbook entry has eight parts, and each one blocks one kind of failure:</p>
<table><thead><tr><th>Field</th><th>Content</th><th>Which failure it blocks</th></tr></thead><tbody>
<tr><td>id, title, severity</td><td>Entry code, a title named after the symptom, severity</td><td>Not finding the right entry in a hurry</td></tr>
<tr><td>owner_role</td><td>The ROLE that owns it (not a person's name)</td><td>The person is on leave and the entry has no owner</td></tr>
<tr><td>symptom</td><td>What the on-call person SEES: an alert, an error line, a status column</td><td>Opening the wrong entry because it was written by cause, which the on-call person does not know yet</td></tr>
<tr><td>steps: run + expect</td><td>Each step is a command AND what you must see if it is fine</td><td>Running a command without knowing whether the result is OK</td></tr>
<tr><td>danger, confirm, undo</td><td>A dangerous step needs a confirmation condition and a way back</td><td>Fixing one fault by causing a bigger one</td></tr>
<tr><td>verify</td><td>A command that confirms the incident is over, with an expected result</td><td>Declaring "done" when it is not</td></tr>
<tr><td>escalate</td><td>Whom to call, after how many minutes</td><td>One person stuck for an hour who does not dare to call</td></tr>
<tr><td>last_drill</td><td>The date the entry was last rehearsed</td><td>A runbook that drifted from the cluster with nobody noticing</td></tr>
</tbody></table>
<p>The <code>expect</code> column matters most. A bare list of commands ("run <code>kubectl get nodes</code>") does not help a newcomer: they run it, see a table, and do not know which line is the sign. When you write "the STATUS column of the suspect node is NotReady" you teach them how to read it. Below is a real entry in the lesson's repo, about certificates close to expiry; lesson 13.2 taught how to measure expiry, this runbook says how to <em>act</em> when the alarm fires:</p>
<pre><code class="language-yaml">id: RB-02
title: Chứng chỉ cụm còn dưới 30 ngày
severity: P2
owner_role: trực nền tảng (on-call platform)
symptom: "Cảnh báo hạn chứng chỉ hoặc kubeadm certs check-expiration có dòng RESIDUAL TIME dưới 30 ngày."
steps:
  - run: sudo kubeadm certs check-expiration
    expect: "Bảng chứng chỉ; xem cột RESIDUAL TIME; ghi chứng chỉ nào sắp hết. Cụm nhiều control plane (HA): làm cả runbook này trên TỪNG control plane, mỗi máy một lần."
  - run: sudo cp -a /etc/kubernetes /root/k8s-truoc-gia-han
    expect: "Có thư mục /root/k8s-truoc-gia-han gồm pki/ và các tệp *.conf (admin.conf, controller-manager.conf, scheduler.conf; kubelet.conf; thêm super-admin.conf nếu có). Đây là bản sao quay lui."
  - run: sudo kubeadm certs renew all
    expect: "Mỗi chứng chỉ in một dòng renewed; kubeadm nhắc cần khởi động lại control plane. Lệnh ghi đè cả pki/ lẫn các tệp *.conf nhúng chứng chỉ."
    danger: true
    confirm: "Có phiếu thay đổi và đã báo kênh trực."
    undo: "sudo cp -a /root/k8s-truoc-gia-han/pki/. /etc/kubernetes/pki/ và sudo sh -c 'cp -a /root/k8s-truoc-gia-han/*.conf /etc/kubernetes/' (dấu * phải do shell root mở, vì /root người thường không đọc được) rồi khởi động lại các static pod control plane."
  - run: "for f in etcd kube-apiserver kube-controller-manager kube-scheduler; do sudo mv /etc/kubernetes/manifests/$f.yaml /tmp/ &amp;&amp; sleep 30 &amp;&amp; sudo mv /tmp/$f.yaml /etc/kubernetes/manifests/; done"
    expect: "Kubelet tạo lại từng static pod; sau mỗi vòng chạy sudo crictl ps để thấy container mới. Cụm một control plane sẽ gián đoạn ngắn."
    danger: true
    confirm: "Chỉ làm trên một control plane mỗi lần."
    undo: "Nếu vòng lặp dừng giữa chừng, đặt lại mọi tệp còn trong /tmp vào /etc/kubernetes/manifests/."
  - run: sudo cp /etc/kubernetes/admin.conf ~/.kube/config
    expect: "Bản kubeconfig của bạn nhận chứng chỉ client mới. Nếu bỏ bước này, ~/.kube/config (đã copy từ admin.conf lúc dựng cụm) vẫn giữ chứng chỉ cũ và kubectl báo x509 dù cụm đã khoẻ."
verify:
  run: sudo kubeadm certs check-expiration &amp;&amp; kubectl get nodes
  expect: "RESIDUAL TIME của mọi chứng chỉ client quay về khoảng một năm; kubectl get nodes chạy được (dùng kubeconfig vừa cập nhật)."
escalate:
  to: trưởng nền tảng (platform lead)
  after_minutes: 30
last_drill: 2026-11-20
drill_ref: "13.2 (cảnh báo hạn chứng chỉ)"</code></pre>
<p>Notice the two <code>danger: true</code> steps. Renewing certificates overwrites files in <code>/etc/kubernetes/pki</code> <em>and</em> the kubeconfig files with embedded certificates (<code>/etc/kubernetes/*.conf</code>), and restarting a static pod (a pod the kubelet reads from a manifest directory, bypassing the apiserver) interrupts the control plane briefly. So the entry demands a rollback copy <em>before</em> the change (the whole <code>/etc/kubernetes</code>, not only <code>pki/</code>), a step that copies the kubeconfig again after renewal, and the dangerous step must carry "a change ticket exists". That is a team rule the checker below enforces.</p>
<h4>A checker for runbooks</h4>
<p>A runbook is code too: it can miss a field, leave a "TODO", or contain a pasted token. The program <code>01-kiem-runbook.mjs</code> reads the YAML files above and those in the <code>hong/</code> folder (a deliberately half-written entry) and scores them against 8 rules L1–L8. It is the lesson's own checker and the rules are team conventions (for example the 180-day limit between two drills is this lesson's choice, not a standard); it is not a Kubernetes tool.</p>
<pre><code class="language-javascript">// Bộ kiểm runbook: đọc các tệp YAML trong runbook/tot và runbook/hong rồi chấm theo 8 luật.
// Đây là bộ kiểm TỰ VIẾT của bài (không phải công cụ của Kubernetes); luật là quy ước của đội.
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-4-ban-giao/runbook';
const HOM_NAY = new Date('2026-12-11T00:00:00Z'); // cố định để chạy lại ra cùng kết quả
const NGAY_TOI_DA = 180; // luật của đội: mục runbook phải được diễn tập trong 180 ngày
const BAT_BUOC = ['id', 'title', 'severity', 'owner_role', 'symptom', 'steps', 'verify', 'escalate', 'last_drill'];
const NGUY_HIEM = [/kubeadm reset/, /rm -rf/, /etcdutl snapshot restore/, /kubeadm certs renew/, /mv &#92;/etc&#92;/kubernetes&#92;/manifests/];
const BI_MAT = [/eyJ[A-Za-z0-9_-]{10,}/, /--token=/, /password=/i, /BEGIN [A-Z ]*PRIVATE KEY/];
const trong = (v) =&gt; v === undefined || v === null || String(v).trim() === '';

function kiem(doc, raw) {
  const loi = [];
  for (const k of BAT_BUOC) if (trong(doc[k])) loi.push(&#96;L1 thiếu trường "&#36;{k}"&#96;);
  (doc.steps ?? []).forEach((s, i) =&gt; { if (trong(s.run) || trong(s.expect)) loi.push(&#96;L2 bước &#36;{i + 1} thiếu run hoặc expect&#96;); });
  if (trong(doc.verify?.run) || trong(doc.verify?.expect)) loi.push('L3 verify thiếu run hoặc expect');
  if (trong(doc.escalate?.to) || !(Number(doc.escalate?.after_minutes) &gt; 0)) loi.push('L4 escalate thiếu "to" hoặc after_minutes &gt; 0');
  if (/TODO|&#92;?&#92;?&#92;?|xem sau/i.test(raw)) loi.push('L5 còn chữ TODO / ??? / xem sau');
  for (const re of BI_MAT) if (re.test(raw)) loi.push(&#96;L6 có dấu hiệu bí mật trong tệp (&#36;{re})&#96;);
  (doc.steps ?? []).forEach((s, i) =&gt; {
    if (NGUY_HIEM.some((re) =&gt; re.test(s.run ?? '')) &amp;&amp; !(s.danger === true &amp;&amp; !trong(s.confirm) &amp;&amp; !trong(s.undo))) loi.push(&#96;L7 bước &#36;{i + 1} là lệnh nguy hiểm nhưng thiếu danger/confirm/undo&#96;);
  });
  const ngay = doc.last_drill ? new Date(&#96;&#36;{doc.last_drill}T00:00:00Z&#96;) : null;
  if (ngay &amp;&amp; !Number.isNaN(ngay.getTime())) {
    const tuoi = Math.round((HOM_NAY - ngay) / 86400000);
    if (tuoi &gt; NGAY_TOI_DA) loi.push(&#96;L8 lần diễn tập cuối cách đây &#36;{tuoi} ngày (&gt; &#36;{NGAY_TOI_DA})&#96;);
  } else if (!trong(doc.last_drill)) loi.push('L8 last_drill không phải ngày hợp lệ');
  return loi;
}

console.log('BỘ KIỂM RUNBOOK (tự viết, không phải công cụ Kubernetes) — hôm nay giả định 2026-12-11, hạn diễn tập 180 ngày');
let tong = 0;
for (const nhom of ['tot', 'hong']) {
  console.log(&#96;&#92;n== thư mục &#36;{nhom} ==&#96;);
  for (const f of fs.readdirSync(&#96;&#36;{D}/&#36;{nhom}&#96;).sort()) {
    const raw = fs.readFileSync(&#96;&#36;{D}/&#36;{nhom}/&#36;{f}&#96;, 'utf8');
    const doc = yaml.load(raw, { schema: yaml.CORE_SCHEMA }); // CORE_SCHEMA giữ ngày ở dạng chuỗi
    const loi = kiem(doc, raw);
    tong += loi.length;
    console.log(&#96;&#36;{loi.length ? 'TRƯỢT' : 'ĐẠT  '} &#36;{f} (id &#36;{doc.id}, &#36;{(doc.steps ?? []).length} bước)&#96;);
    for (const l of loi) console.log(&#96;   - &#36;{l}&#96;);
  }
}
console.log(&#96;&#92;ntổng số lỗi: &#36;{tong}&#96;);</code></pre>
<div class="out">BỘ KIỂM RUNBOOK (tự viết, không phải công cụ Kubernetes) — hôm nay giả định 2026-12-11, hạn diễn tập 180 ngày

== thư mục tot ==
ĐẠT   RB-01-node-notready.yaml (id RB-01, 5 bước)
ĐẠT   RB-02-chung-chi-sap-het-han.yaml (id RB-02, 5 bước)
ĐẠT   RB-03-ban-sao-etcd-cu.yaml (id RB-03, 4 bước)

== thư mục hong ==
TRƯỢT RB-09-viet-ve-xau.yaml (id RB-09, 3 bước)
   - L1 thiếu trường "owner_role"
   - L2 bước 2 thiếu run hoặc expect
   - L3 verify thiếu run hoặc expect
   - L4 escalate thiếu "to" hoặc after_minutes &gt; 0
   - L5 còn chữ TODO / ??? / xem sau
   - L6 có dấu hiệu bí mật trong tệp (/eyJ[A-Za-z0-9_-]{10,}/)
   - L6 có dấu hiệu bí mật trong tệp (/--token=/)
   - L7 bước 1 là lệnh nguy hiểm nhưng thiếu danger/confirm/undo
   - L8 lần diễn tập cuối cách đây 705 ngày (&gt; 180)

tổng số lỗi: 9</div>
<p>The three good entries pass; the bad one fails nine times. Look at the faults it catches that a human eye skips: a missing <code>owner_role</code>, a step without <code>expect</code>, a <code>--token=…</code> pasted straight into a command (secrets never belong in a runbook; see section 5), and a <code>kubeadm reset -f</code> that wipes the cluster with no confirmation or way back. (A real run with Node on the authoring machine — macOS arm64, Node 26.8.1; the result is fixed because "today" is hard-coded in the program.)</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — A runbook written by someone who understands the cluster can only be run by someone who understands the cluster.</strong> The classic fault: a step says "check the kubelet" without naming a command, or "fix the certificate" without saying how. The writer fills the gap from memory and does not see it. The only reliable cure is the stranger test in section 3: give the entry to someone who has never seen the cluster, forbid questions, start a timer. Wherever they hesitate, the runbook is missing something.</p></div>
<h3>3. The stranger test, and the rest of the hand-over pack</h3>
<p>The <strong>stranger test</strong> is the only way to know a runbook is usable. On your lab cluster, one person (a teammate, or yourself after two weeks of forgetting) holds exactly one entry and may not ask questions. The breaker runs exactly one break command and starts a timer. The command below comes from round 3 of lesson 13.3 (stopping the kubelet on w1), so you already have the undo procedure:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# The "stranger test": the breaker runs the line below on w1; the other person has only RB-01 and may not ask anything.
ssh w1 sudo systemctl stop kubelet
# (start the clock; the other person follows RB-01 up to the verify step)
# Undo if the other person is stuck beyond 20 minutes (the escalate threshold of RB-01):
ssh w1 sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> after the kubelet stops, <code>kubectl get nodes</code> shows w1 as NotReady after a delay (measure it yourself; the lesson gives no number because it depends on configuration). The other person follows RB-01. <strong>Done when:</strong> they reach the <code>verify</code> step and see w1 Ready without asking you a single question, in under 20 minutes (the entry's escalate threshold). Wherever they hesitate: fix the runbook, then run it again.</p></div>
<h4>What else goes in the pack besides the runbook</h4>
<p>The runbook answers "what do I do when it breaks". The receiver also needs "what is this cluster, where is it, who may enter". A sufficient pack has seven things, numbered in the order the receiver needs to read them:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">README and diagram in Git</div><div class="lz-nsub">One page: how many nodes, IPs, versions, where the kubeadm config files live (already in 13.1), how to rebuild from zero.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Runbook</div><div class="lz-nsub">The RB-xx entries that passed the checker and the stranger test; each has a drill date.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Calendar</div><div class="lz-nsub">Certificate expiry, upgrade dates, the etcd restore-drill date (section 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Access</div><div class="lz-nsub">The on-call list, the cluster-admin holders, the emergency entrance (section 5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Backup location</div><div class="lz-nsub">Which machine holds the etcd copies, where the decryption key is kept (say WHERE it is kept, never paste it), the most recent restore test.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Known unfinished business</div><div class="lz-nsub">Honest technical debt: "metrics-server does not have full TLS yet", "no alert yet for slow etcd disk". A receiver hates surprises more than debt.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">State snapshot</div><div class="lz-nsub">The output of the check commands on hand-over day, so the receiver can compare "before and after".</div></div></div>
</div>
<p>The last item can be done with a script. It runs read-only commands (it changes nothing), gathers the output into a dated folder, then scans for private keys or tokens. The base rule: <strong>a hand-over pack contains no secrets</strong>. It contains WHERE the secrets are kept.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Run on cp1 as a user with sudo and a configured kubectl. Collects the "state snapshot" for the hand-over pack.
set -euo pipefail
OUT="ban-giao-$(date +%F)"
mkdir -p "$OUT"
kubectl version                                  &gt; "$OUT/01-phien-ban.txt"
kubectl get nodes -o wide                        &gt; "$OUT/02-node.txt"
kubectl get --raw='/readyz?verbose'              &gt; "$OUT/03-readyz.txt"
kubectl get pods -A -o wide                      &gt; "$OUT/04-pod.txt"
# Every binding that points at the cluster-admin role (including kubeadm:cluster-admins), filtered by roleRef, not by name.
kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.name, ([.subjects[]? | .kind+":"+.name] | join(","))] | @tsv' &gt; "$OUT/05-cluster-admin.txt"
sudo kubeadm certs check-expiration              &gt; "$OUT/06-chung-chi.txt"
sudo kubeadm upgrade plan                        &gt; "$OUT/07-nang-cap.txt" 2&gt;&amp;1 || true
sudo ls -l /etc/kubernetes/manifests             &gt; "$OUT/08-manifests.txt"
ls -l /var/backups/etcd | tail -n 5              &gt; "$OUT/09-ban-sao.txt"
# Final check: the pack must not contain private keys or tokens.
if grep -rIlE 'BEGIN [A-Z ]*PRIVATE KEY|eyJ[A-Za-z0-9_-]{10,}' "$OUT"; then echo "SECRET FOUND - remove before sharing"; else echo "no secret pattern found"; fi
ls -l "$OUT"</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> the folder <code>ban-giao-YYYY-MM-DD</code> holds nine files from <code>01-phien-ban.txt</code> to <code>09-ban-sao.txt</code>; the last line of the script prints <code>no secret pattern found</code>. File 03 (<code>/readyz?verbose</code>) lists each apiserver check, one line per check shaped like <code>[+]… ok</code> when the cluster is healthy; file 05 lists every binding that points at the <code>cluster-admin</code> role (filtered by <code>roleRef</code> with <code>jq</code>, so it includes <code>kubeadm:cluster-admins</code>) but does NOT see <code>O=system:masters</code> certificates such as <code>super-admin.conf</code>, because those pass through no binding; file 06 is the certificate expiry table. <strong>Done when:</strong> the nine files have content, the script does not print <code>SECRET FOUND</code>, and a different person can open this folder and read the shape of the cluster within five minutes.</p></div>
<h3>4. A calendar for certificate renewal and upgrades: turn "soon" into a concrete date</h3>
<p>Two clocks run silently in a kubeadm cluster. Clock one: client certificates generated by kubeadm <strong>expire after 1 year</strong> (the CA defaults to 10 years; see the Certificate Management with kubeadm page). When they expire kubectl reports an x509 error and components can no longer talk to each other. Clock two: each Kubernetes minor version is patched for <strong>about one year</strong>, and the project maintains the three newest branches; on a cluster where everyone says "next quarter", the cluster stands still until it is outside the patched range. The link between the clocks: <code>kubeadm upgrade</code> renews certificates by itself, so a cluster that is upgraded regularly almost never meets an expired certificate. The cluster that is "so stable we dare not touch it" is the one that meets both.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Day 0</span><span class="lz-t">Build the cluster</span><span class="lz-d">Client certificates are valid 1 year from this day. Put the date in the calendar, not "a year from now".</span></div>
  <div class="lz-step"><span class="lz-k">Month 10 (week ~43)</span><span class="lz-t">First reminder</span><span class="lz-d">Sample team rule: at about 60 days left (around day 305 of a 365-day certificate), open a ticket; do not wait for the alarm.</span></div>
  <div class="lz-step"><span class="lz-k">Upgrade</span><span class="lz-t">One minor version</span><span class="lz-d">Control plane first, then each worker. kubeadm upgrade renews certificates, so clock 1 restarts.</span></div>
  <div class="lz-step"><span class="lz-k">Each quarter</span><span class="lz-t">Restore drill</span><span class="lz-d">Take the newest etcd copy and restore it somewhere else. Write last_drill into the runbook.</span></div>
  <div class="lz-step"><span class="lz-k">Always</span><span class="lz-t">Check the versions</span><span class="lz-d">Read the releases page: which branch you are on, whether it is still patched, whether the next minor is out.</span></div>
</div>
<p>You will see that a calendar is really a few lines of YAML. What matters is constraints a machine can check. First, read real certificate expiry with <code>openssl</code>. The program below builds five self-signed certificates (not kubeadm's; it only imitates how kubeadm sets lifetimes) with different issue dates, reads <code>notAfter</code> with <code>openssl x509 -enddate</code>, also asks <code>-checkend</code> (openssl itself returns an error code if the certificate will expire within N seconds), then classifies and computes the action deadline. <strong>It needs OpenSSL ≥ 3.4</strong> (check with <code>openssl version</code>): the <code>-not_before</code> and <code>-not_after</code> flags of <code>req -x509</code> only exist from that version; macOS (LibreSSL) or Ubuntu 22.04 (OpenSSL 3.0) will print <code>unknown option</code>. A fallback follows right after the result table.</p>
<pre><code class="language-javascript">// Dựng vài chứng chỉ bằng openssl THẬT (tự ký, trong tmp/) với ngày cấp khác nhau,
// rồi đọc hạn bằng openssl và lập lịch gia hạn. Đây KHÔNG phải chứng chỉ của kubeadm;
// chỉ mô phỏng cách kubeadm đặt hạn (client: 365 ngày, CA: 3650 ngày).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const T = 'tmp/cka-13-4-pki';
fs.rmSync(T, { recursive: true, force: true });
fs.mkdirSync(T, { recursive: true });
const DAY = 86400000;
const now = new Date();
const fmt = (d) =&gt; d.toISOString().replace(/[-:T]/g, '').slice(0, 14) + 'Z';
const ssl = (...a) =&gt; execFileSync('openssl', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// tên, đã cấp cách đây (ngày), hạn hiệu lực (ngày)
const CERTS = [
  ['ca', 100, 3650],
  ['apiserver', 340, 365],
  ['etcd-server', 200, 365],
  ['front-proxy-client', 352, 365],
  ['scheduler.conf', 368, 365],
];
for (const [ten, tuoi, hl] of CERTS) {
  const t = new Date(now - tuoi * DAY), e = new Date(+t + hl * DAY);
  ssl('req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', &#96;&#36;{T}/&#36;{ten}.key&#96;, '-out', &#96;&#36;{T}/&#36;{ten}.crt&#96;,
    '-subj', &#96;/CN=&#36;{ten}&#96;, '-not_before', fmt(t), '-not_after', fmt(e));
}
const ngayConLai = (ten) =&gt; {
  const dong = ssl('x509', '-in', &#96;&#36;{T}/&#36;{ten}.crt&#96;, '-noout', '-enddate').trim().replace('notAfter=', '');
  const het = new Date(dong);
  return { dong, het, con: Math.floor((het - now) / DAY) };
};
const muc = (c) =&gt; (c &lt; 0 ? 'ĐÃ HẾT HẠN' : c &lt;= 14 ? 'KHẨN' : c &lt;= 30 ? 'CẢNH BÁO' : c &lt;= 60 ? 'NHẮC' : 'OK');
console.log('Chứng chỉ dựng bằng openssl', ssl('version').trim().split(' ').slice(0, 2).join(' '), '— ngưỡng của đội: OK &gt; 60, NHẮC 31-60, CẢNH BÁO 15-30, KHẨN &lt;= 14, âm = đã hết');
console.log('tên                   hết hạn (notAfter)         còn(ngày)  mức         checkend 30 ngày');
let som = null;
for (const [ten] of CERTS) {
  const { dong, het, con } = ngayConLai(ten);
  let ck = 'qua';
  try { ssl('x509', '-in', &#96;&#36;{T}/&#36;{ten}.crt&#96;, '-noout', '-checkend', String(30 * 86400)); } catch { ck = 'SẼ HẾT'; }
  console.log(&#96;&#36;{ten.padEnd(21)} &#36;{dong.padEnd(26)} &#36;{String(con).padStart(8)}   &#36;{muc(con).padEnd(11)} &#36;{ck}&#96;);
  if (!ten.startsWith('ca') &amp;&amp; (!som || het &lt; som.het)) som = { ten, het, con };
}
const hanChot = new Date(+som.het - 30 * DAY);
console.log(&#96;&#92;nChứng chỉ hết sớm nhất (không tính CA): &#36;{som.ten}, còn &#36;{som.con} ngày.&#96;);
console.log(som.con &lt; 0 ? 'Nó ĐÃ hết hạn: đây là việc khẩn, không còn "lịch".' : &#96;Luật đội: gia hạn xong trước hạn 30 ngày ⇒ hạn chót hành động: &#36;{hanChot.toISOString().slice(0, 10)}.&#96;);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<div class="out">Chứng chỉ dựng bằng openssl OpenSSL 4.1.0 — ngưỡng của đội: OK &gt; 60, NHẮC 31-60, CẢNH BÁO 15-30, KHẨN &lt;= 14, âm = đã hết
tên                   hết hạn (notAfter)         còn(ngày)  mức         checkend 30 ngày
ca                    Aug 29 21:18:45 2036 GMT       3549   OK          qua
apiserver             Jan  4 21:18:45 2027 GMT         24   CẢNH BÁO    SẼ HẾT
etcd-server           May 24 21:18:45 2027 GMT        164   OK          qua
front-proxy-client    Dec 23 21:18:45 2026 GMT         12   KHẨN        SẼ HẾT
scheduler.conf        Dec  7 21:18:45 2026 GMT         -4   ĐÃ HẾT HẠN  SẼ HẾT

Chứng chỉ hết sớm nhất (không tính CA): scheduler.conf, còn -4 ngày.
Nó ĐÃ hết hạn: đây là việc khẩn, không còn "lịch".</div>
<p>(A real run on the authoring machine, one run, on 11/12/2026. Expiry is computed from the run time, so your machine prints different numbers; what to see is the classification.) The last line gives a practical lesson: <code>scheduler.conf</code> (the oldest in the table) expires first while the CA and <code>etcd-server</code> have a long time left, because each certificate has its own issue date. You cannot guess the whole cluster's expiry from one certificate; read the table.</p>
<p>One note to avoid confusion: the names in the table are FAKE names for readability. In a real cluster <code>scheduler.conf</code> is not a separate <code>.crt</code> file but a kubeconfig file with the scheduler's client certificate <em>embedded</em> (so are <code>admin.conf</code> and <code>controller-manager.conf</code>); <code>kubeadm certs check-expiration</code> lists them on the same table as the <code>.crt</code> files in <code>pki/</code>. The demo only uses <code>.crt</code> files because <code>openssl x509</code> reads them directly.</p>
<p><strong>Fallback for OpenSSL &lt; 3.4:</strong> <code>-days</code> always counts from today so you cannot backdate the issue date; instead build the certificate by days <em>remaining</em> (24 in the example) and keep the <code>-enddate</code> and <code>-checkend</code> reading part unchanged:</p>
<pre><code class="language-bash">openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout apiserver.key -out apiserver.crt -subj /CN=apiserver -days 24
openssl x509 -in apiserver.crt -noout -enddate
openssl x509 -in apiserver.crt -noout -checkend 2592000   # 30 days; exit code 1 means it will expire</code></pre>
<h4>Check the upgrade calendar by machine</h4>
<p>Upgrade plans usually fail in three places: skipping several minor versions, upgrading too late relative to certificate expiry, and leaving one minor version in place too long. This is the LabFlow sample calendar (dates chosen by the lesson for illustration):</p>
<pre><code class="language-yaml"># MẪU do bài tự đặt (không phải số liệu thật của ai). Ngày chỉ để minh hoạ.
cum: labflow
today: 2026-12-11
cert:
  issued_or_last_renewed: 2026-04-14   # lần kubeadm sinh/gia hạn gần nhất (= ngày nâng lên 1.35: kubeadm upgrade đã gia hạn)
  validity_days: 365                   # chứng chỉ client do kubeadm sinh: 1 năm (kubernetes.io, kubeadm-certs)
  renew_margin_days: 30                # luật của đội: gia hạn xong trước hạn ít nhất 30 ngày
policy:
  max_months_on_one_minor: 9           # luật của đội, không phải luật Kubernetes
version_since: 2026-04-14             # ngày cụm lên phiên bản minor hiện tại
versions:
  control_plane: "1.35"
  kubelets:
    cp1: "1.35"
    w1: "1.35"
    w2: "1.35"
supported_branches: ["1.37", "1.36", "1.35"]   # đọc trên kubernetes.io/releases ngày 08/12/2026
target: "1.37"
plan:
  - {date: 2026-12-16, hop: "1.35-&gt;1.36", note: "control plane trước, rồi w1, w2"}
  - {date: 2027-02-17, hop: "1.36-&gt;1.37", note: "control plane trước, rồi w1, w2"}
events:
  - {date: 2026-12-16, kind: upgrade}
  - {date: 2027-02-17, kind: upgrade}</code></pre>
<p>The program <code>03-lich-nang-cap.mjs</code> reads this file and <code>nang-cap-hong.yaml</code> (a calendar with faults). It keeps the documented rules: kubeadm upgrades one minor version at a time; a kubelet may not be newer than kube-apiserver and may be at most 3 minor versions older; kubeadm upgrade renews certificates. The other two rules (at most 9 months on one minor, renew 30 days before expiry) are team conventions. It ignores patch numbers, components other than the kubelet, and the real release dates of each minor:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/releases/version-skew-policy/ và kubeadm-upgrade; ngày trong tệp YAML là MẪU do bài đặt

== labflow (nang-cap-tot.yaml) — hôm nay 2026-12-11, control plane 1.35, đích 1.37 ==
chứng chỉ hết hạn 2027-04-14; hạn chót hành động (trừ 30 ngày): 2027-03-15
ngày        bước         giữa chừng (control plane / kubelet cũ nhất)  chứng chỉ mới hết  ghi chú
2026-12-16  1.35-&gt;1.36  1.36 / 1.35 rồi xong 1.36               2027-12-16         -
2027-02-17  1.36-&gt;1.37  1.37 / 1.36 rồi xong 1.37               2028-02-17         -
việc tiếp theo trên lịch: gia hạn/nâng cấp trước 2028-01-18
KẾT QUẢ: LỊCH HỢP LỆ

== khach-a (nang-cap-hong.yaml) — hôm nay 2026-12-11, control plane 1.35, đích 1.37 ==
chứng chỉ hết hạn 2027-02-03; hạn chót hành động (trừ 30 ngày): 2027-01-04
ngày        bước         giữa chừng (control plane / kubelet cũ nhất)  chứng chỉ mới hết  ghi chú
2027-02-20  1.35-&gt;1.37  1.37 / 1.35 rồi xong 1.37               2028-02-20         -
việc tiếp theo trên lịch: gia hạn/nâng cấp trước 2028-01-21
KẾT QUẢ: LỊCH CÓ LỖI
  - 2027-02-20: 1.35-&gt;1.37 nhảy 2 bản minor — kubeadm chỉ nâng từng bản một
  - 2027-02-20: đã ở minor 1.35 khoảng 12.6 tháng &gt; luật 9 tháng
  - 2027-02-20: SAU ngày chứng chỉ hết hạn (2027-02-03) — kubectl đã báo x509 trước khi tới ngày nâng cấp</div>
<p>The good calendar shows the in-between state too ("1.36 / 1.35" means the control plane is on 1.36 while the oldest kubelet is still on 1.35, which is acceptable) and the new expiry date. The bad calendar is caught on three counts at once, and the last is the scariest: the upgrade date falls after the certificate expiry date, so the cluster breaks before its turn to be upgraded. For the step-by-step upgrade, drain order and measuring disruption, revisit <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> and <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Trap — Renewing certificates and then forgetting to restart the static pods.</strong> Running <code>kubeadm certs renew</code> only writes new files to disk. The running control plane components keep the old certificates in memory until they are restarted (the kubeadm documentation requires restarting the control plane after renewal). So <code>check-expiration</code> looks fine and tomorrow kubectl still reports x509. That is why runbook RB-02 has its own restart step, and the verify step re-checks with <code>check-expiration</code>. <strong>One more easy-to-forget place: your own kubeconfig.</strong> <code>kubeadm certs renew all</code> also re-issues <code>admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> (and <code>super-admin.conf</code> if present). The <code>~/.kube/config</code> you copied from <code>admin.conf</code> when building the cluster keeps the old certificate, so <code>kubectl</code> still reports x509 although the cluster is healthy; run <code>sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code> before verifying. That is why RB-02 backs up all of <code>/etc/kubernetes</code> (not only <code>pki/</code>) and has a kubeconfig copy step. Two more facts: (1) the kubelet rotates its own <em>client</em> certificate (<code>rotateCertificates</code>, switched on by kubeadm), but the kubelet <em>serving</em> certificate is not rotated unless you enable <code>serverTLSBootstrap</code> and approve the CSRs; (2) an HA cluster with several control planes needs the renewal and restart on EACH control plane, one machine at a time.</p></div>
<h3>5. Access: who still holds a key, and why deleting one RBAC line is not enough</h3>
<p>A hand-over also has an uncomfortable question: <em>who can get into this cluster?</em> On a cluster that many people have passed through, the real list is usually longer than the list people believe. The basics of RBAC (role-based access control) were covered in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>; here the problem is an audit. The program <code>05-quyen-ban-giao.mjs</code> uses <code>kubectl create clusterrolebinding … --dry-run=client -o yaml</code> (the real kubectl client, no cluster needed) to generate four bindings for people and one for a group, reads them back with js-yaml, then compares them with the on-call list in <code>quyen/nguoi-truc.yaml</code>. The names are fake; the comparison is the lesson's own checker:</p>
<pre><code class="language-javascript">// Sinh ClusterRoleBinding bằng kubectl client THẬT (--dry-run=client, không cần cụm), đọc lại bằng js-yaml,
// rồi đối chiếu với danh sách trực: ai đang giữ cluster-admin mà không còn trong danh sách?
// Bộ đối chiếu là TỰ VIẾT; đầu vào (tên người) là MẪU giả của bài.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const T = 'tmp/cka-13-4-quyen';
fs.mkdirSync(T, { recursive: true });
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const kc = (...a) =&gt; execFileSync('kubectl', a, { encoding: 'utf8', env });
console.log('kubectl client:', kc('version', '--client', '-o', 'yaml').split('&#92;n').find((l) =&gt; l.includes('gitVersion')).trim());

const nguoi = ['an@lab.local', 'binh@lab.local', 'dung@lab.local', 'huy@lab.local'];
const tep = [];
for (const n of nguoi) {
  const ten = &#96;cluster-admin-&#36;{n.split('@')[0]}&#96;;
  const y = kc('create', 'clusterrolebinding', ten, '--clusterrole=cluster-admin', &#96;--user=&#36;{n}&#96;, '--dry-run=client', '-o', 'yaml');
  fs.writeFileSync(&#96;&#36;{T}/&#36;{ten}.yaml&#96;, y); tep.push(&#96;&#36;{T}/&#36;{ten}.yaml&#96;);
}
fs.writeFileSync(&#96;&#36;{T}/nhom-masters.yaml&#96;, kc('create', 'clusterrolebinding', 'cluster-admin-nhom-cu', '--clusterrole=cluster-admin', '--group=ops-cu', '--dry-run=client', '-o', 'yaml'));
tep.push(&#96;&#36;{T}/nhom-masters.yaml&#96;);

const roster = yaml.load(fs.readFileSync('chay/cka-13-4-ban-giao/quyen/nguoi-truc.yaml', 'utf8'));
const hopLe = new Set([...roster.nguoi_truc, ...roster.lanh_dao_nen_tang]);
console.log(&#96;&#92;nđọc &#36;{tep.length} ClusterRoleBinding từ kubectl; danh sách trực hợp lệ: &#36;{[...hopLe].join(', ')}&#96;);
let dang = 0, thua = [];
for (const f of tep) {
  const d = yaml.load(fs.readFileSync(f, 'utf8'));
  for (const s of d.subjects ?? []) {
    dang++;
    const ok = s.kind === 'User' &amp;&amp; hopLe.has(s.name);
    const dacBiet = roster.nguoi_da_roi_nhom.includes(s.name) ? '  &lt;- ĐÃ RỜI NHÓM' : s.kind === 'Group' ? '  &lt;- NHÓM: không biết ai ở trong' : ok ? '' : '  &lt;- không có trong danh sách trực';
    console.log(&#96;&#36;{d.metadata.name.padEnd(28)} &#36;{s.kind.padEnd(6)} &#36;{s.name.padEnd(14)} &#36;{ok ? 'giữ' : 'THU HỒI?'}&#36;{dacBiet}&#96;);
    if (!ok) thua.push(d.metadata.name);
  }
}
console.log(&#96;&#92;nChủ thể giữ cluster-admin: &#36;{dang}; hợp lệ: &#36;{dang - thua.length}; cần xem lại: &#36;{thua.length}&#96;);
console.log('Việc cần làm (kubectl delete clusterrolebinding …) chỉ in ra, không chạy:');
for (const t of thua) console.log(&#96;  kubectl delete clusterrolebinding &#36;{t}&#96;);
console.log(&#96;Lối vào khẩn cấp ghi ở: &#36;{roster.khan_cap.ghi_o} (&#36;{roster.khan_cap.tai_khoan})&#96;);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<div class="out">kubectl client: gitVersion: v1.34.1

đọc 5 ClusterRoleBinding từ kubectl; danh sách trực hợp lệ: an@lab.local, binh@lab.local, chi@lab.local
cluster-admin-an             User   an@lab.local   giữ
cluster-admin-binh           User   binh@lab.local giữ
cluster-admin-dung           User   dung@lab.local THU HỒI?  &lt;- ĐÃ RỜI NHÓM
cluster-admin-huy            User   huy@lab.local  THU HỒI?  &lt;- không có trong danh sách trực
cluster-admin-nhom-cu        Group  ops-cu         THU HỒI?  &lt;- NHÓM: không biết ai ở trong

Chủ thể giữ cluster-admin: 5; hợp lệ: 2; cần xem lại: 3
Việc cần làm (kubectl delete clusterrolebinding …) chỉ in ra, không chạy:
  kubectl delete clusterrolebinding cluster-admin-dung
  kubectl delete clusterrolebinding cluster-admin-huy
  kubectl delete clusterrolebinding cluster-admin-nhom-cu
Lối vào khẩn cấp ghi ở: runbook/khan-cap.md (kubeconfig-khan-cap (niêm phong))</div>
<p>Three kinds of "excess access" appear: someone who left the team (the <code>dung</code> line), someone who was never on the list (<code>huy</code>), and a <strong>group</strong> where nobody knows who is inside, because the member list lives in an external identity system (<code>ops-cu</code>). The last line points to the emergency entrance (break-glass): a sealed kubeconfig, opened only when every normal path is blocked, and every opening must be recorded. The program only PRINTS the <code>kubectl delete</code> commands and does not run them, because removing access on a real cluster goes through a change ticket. <strong>Limit of this audit:</strong> it only sees <em>bindings</em> that point at the <code>cluster-admin</code> role. A certificate with <code>O=system:masters</code> passes through no binding, so it does not show up here (see the box below); and the state-snapshot script in section 3 filters by <code>roleRef</code> with <code>jq</code> so it also catches the <code>kubeadm:cluster-admins</code> binding that a name-based <code>grep</code> would miss.</p>
<div class="callout danger"><p><strong>Deleting a ClusterRoleBinding revokes access only when the access comes from a binding.</strong> Kubernetes cannot revoke a still-valid client certificate, and what a certificate may do depends on its <code>O=</code> (group) field. Since kubeadm 1.29: <code>admin.conf</code> belongs to the group <code>kubeadm:cluster-admins</code>, which is bound to <code>cluster-admin</code> through a ClusterRoleBinding, so deleting that binding does revoke every <code>admin.conf</code>-style kubeconfig. <code>super-admin.conf</code> belongs to the group <code>system:masters</code>, which the apiserver lets through every RBAC check: <strong>a certificate with <code>O=system:masters</code> cannot be revoked with RBAC</strong>; deleting or editing any binding is useless until the certificate expires or you rotate the CA. So: do not hand out shared kubeconfigs (above all ones with <code>system:masters</code>); issue short-lived personal identities (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>), and give them rights through bindings so they can be revoked; and when a <code>system:masters</code> certificate may have leaked, rotate the keys following the cluster's procedure. That is why the "Access" part of the pack must record <em>how people get in</em>, not just <em>their names</em>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Trap — Pasting a token or kubeconfig into a runbook "for convenience".</strong> A runbook lives in Git, the wiki and chat, and is forwarded to newcomers; a token pasted there outlives every discipline you set. The checker in section 2 catches secret patterns (rule L6), but the best rule is that a runbook records only WHERE to get a secret (e.g. "emergency kubeconfig in the sealed safe, opened by procedure"), never the value.</p></div>
<h3>6. Telling the project with STAR: honest, but not selling yourself short</h3>
<p>In an outsourcing-company DevOps internship interview you will hear "tell me about a project you built". The listener hears a minute or two and then digs into any spot. The <strong>STAR</strong> frame keeps the story short and easy to dig into: <strong>S</strong>ituation (what happened, where), <strong>T</strong>ask (YOUR part of the job), <strong>A</strong>ction (what you did, saying "I" not "we"), <strong>R</strong>esult (measured, with a source that can be checked). Two additions of this lesson: <em>limits</em> (what you have not done) and <em>lesson</em> (what you would do differently).</p>
<p>For a lab project "limits" is the most important part, not the embarrassing part. Interviewers meet many candidates who write "operated a production cluster". The sentence "this is a three-VM lab cluster with no real users; I rehearsed an etcd restore and here is the result" sounds more real and is much harder to attack. Below is the LabFlow story as data (so a machine can check it) and a bad version to compare:</p>
<pre><code class="language-yaml"># Bản kể dự án theo STAR. Số đo phải có nguồn (tệp/chương trình trong repo).
ten: Cụm LabFlow tự quản trị
loai_moi_truong: "phòng thí nghiệm: ba máy ảo trên máy cá nhân, không có người dùng thật"
situation: "Nhóm LabFlow chạy app trên Docker Compose; em muốn hiểu cụm Kubernetes tự dựng vận hành ra sao nên dựng một cụm kubeadm ba node (một control plane, hai worker) làm bài thực hành cuối khoá."
task: "Em chịu trách nhiệm cả vòng đời: dựng, nâng một bản minor, sao lưu etcd ra ngoài, diễn tập sự cố, rồi viết runbook để người khác trực thay."
actions:
  - "Em viết tệp cấu hình kubeadm vào Git và dựng cụm từ đó."
  - "Em đặt sao lưu etcd mỗi ngày ra máy khác và tự khôi phục thử một lần."
  - "Em nâng cụm một bản minor theo thứ tự control plane rồi từng worker, drain từng node."
  - "Em phá có kiểm soát bốn kịch bản và viết ba mục runbook từ những lần sửa đó."
results:
  - {noi_dung: "Mỗi mục runbook qua bộ kiểm 8 luật của bài 13.4 và có ngày diễn tập", do: "3 mục RB-01..RB-03", nguon: "chay/cka-13-4-ban-giao/01-kiem-runbook.txt"}
  - {noi_dung: "Có bản khôi phục etcd từ snapshot chạy được trên cụm lab", do: "1 lần khôi phục", nguon: "ghi chép bài 13.3"}
gioi_han: "Đây là cụm lab; em chưa vận hành cụm có người dùng thật hay tải thật."
bai_hoc: "Runbook chỉ đáng tin khi có ngày diễn tập; em đã thêm cột last_drill vào mọi mục."</code></pre>
<p>The program <code>04-kiem-star.mjs</code> applies seven rules S1–S7 to both versions: all four parts present; an environment and limits stated; each result has a measure (<code>do</code>) and a source (<code>nguon</code>; if it is a path the file must exist in the repo); actions start with "I"; no easily-overclaimed words when the environment is a lab; a lesson present; not longer than 300 syllables (a number this lesson chose; time yourself reading aloud). It is the lesson's own checker, not an interview standard; its purpose is to catch three common faults.</p>
<div class="out">BỘ KIỂM BẢN KỂ STAR (tự viết) — 7 luật S1..S7

ĐẠT   chuyen-tot.yaml — 191 âm tiết (tách theo khoảng trắng), 4 hành động, 2 kết quả

TRƯỢT chuyen-xau.yaml — 40 âm tiết (tách theo khoảng trắng), 2 hành động, 1 kết quả
   - S2 chưa nói môi trường là gì (lab hay có người dùng thật)
   - S2 thiếu "gioi_han": điều em CHƯA làm/chưa biết
   - S3 kết quả 1 thiếu số đo (do) hoặc nguồn kiểm được (nguon)
   - S4 hành động 1 không bắt đầu bằng "Em/Tôi" (ai làm?)
   - S4 hành động 2 không bắt đầu bằng "Em/Tôi" (ai làm?)
   - S5 từ dễ nói quá: "rất tốt"
   - S5 từ dễ nói quá: "tối ưu"
   - S5 từ dễ nói quá: "toàn bộ"
   - S5 từ dễ nói quá: "uptime"
   - S5 từ dễ nói quá: "production"
   - S4 dùng "chúng tôi/chúng em": người nghe không biết phần nào là của bạn
   - S6 thiếu bài học (điều bạn sẽ làm khác)</div>
<p>The good version passes, and each result points to a real file (<code>01-kiem-runbook.txt</code> above). The bad version fails twelve ways: no environment, "we", "uptime", "production", "very good", and results without a number or source. Notice that the bad version is shorter, sounds punchier, and is more dangerous, because one question "what percentage uptime?" leaves no way back.</p>
<h4>Honest phrasing for the lines people overclaim</h4>
<table><thead><tr><th>The overclaim</th><th>The honest line that is still strong</th></tr></thead><tbody>
<tr><td>"I administered a production cluster."</td><td>"I built and operated a three-VM lab cluster with no real users; I practised an administrator's jobs: upgrade, backup, restore."</td></tr>
<tr><td>"The system has very high uptime."</td><td>"When I upgraded one minor version I measured the disruption with a probe program (lesson 13.2); my result is [your number], measured on my machine."</td></tr>
<tr><td>"We did everything."</td><td>"My part was…; my teammate's part was…"</td></tr>
<tr><td>"I know Kubernetes."</td><td>"I can do these things on a kubeadm cluster: … ; I cannot yet do: …"</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Trap — Filling in a number to look good when you have not measured.</strong> The story may contain only numbers you have produced and that you let others reproduce. If you have not measured disruption, say "I have not measured it" and describe how you would. An invented number is exposed by one question, "how did you measure it", and it drags down the trust in every true thing you said.</p></div>
<h3>7. What to bring into the interview room: evidence, not promises</h3>
<p>Interviewers dig in the order "what do you say → show me → what if it breaks". Prepare a folder (or a public repo) so that any question can point at something real. The frame for each length:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">30 seconds</span><span class="lz-t">One opening line</span><span class="lz-d">"I built and operated a three-VM kubeadm cluster to practise a cluster administrator's jobs." Say lab from the very start.</span></div>
  <div class="lz-step"><span class="lz-k">90 seconds</span><span class="lz-t">The STAR story</span><span class="lz-d">Four parts S-T-A-R, one measured result, one sentence of limits.</span></div>
  <div class="lz-step"><span class="lz-k">3 minutes</span><span class="lz-t">Dig into one spot</span><span class="lz-d">Pick one entry to go deep on in advance: etcd restore or the upgrade. Open the runbook and calendar and point.</span></div>
  <div class="lz-step"><span class="lz-k">Hard question</span><span class="lz-t">Say "not yet"</span><span class="lz-d">About what you do not know: say it plainly, then say where you would look it up (which documentation page) and how you would try it.</span></div>
</div>
<p>The next table links common questions to something real in the pack you just made:</p>
<table><thead><tr><th>The interviewer digs</th><th>You point at</th><th>Source lesson</th></tr></thead><tbody>
<tr><td>"How do you upgrade your cluster, and if it breaks?"</td><td>The upgrade calendar + the version-skew checker + a rollback runbook entry</td><td>3.2, 13.2, section 4 of this lesson</td></tr>
<tr><td>"What if etcd is lost?"</td><td>The off-cluster backup script + the restore drill record</td><td>4.2, 4.3, 13.3</td></tr>
<tr><td>"What if the cluster certificates expire?"</td><td>RB-02 + the certificate expiry table + the alert</td><td>5.2, 13.2, sections 2 and 4</td></tr>
<tr><td>"A node is NotReady, what first?"</td><td>RB-01 with its expect column</td><td>10.2, section 2</td></tr>
<tr><td>"Who has cluster-admin?"</td><td>The on-call list + the access review result + the emergency entrance</td><td>5.4, section 5</td></tr>
<tr><td>"What did you learn after an incident?"</td><td>The blameless postmortem from the game day</td><td>13.3</td></tr>
</tbody></table>
<p>Practise with real people: the Interview Prep course has a lab with a mock DevOps interview built around an incident drill, exactly the questions above (see <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">pv-5-5</a>). And a compact way to write a postmortem is in the Debug with Method course: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">dbg-11-3</a>.</p>
<h3>8. Where next: CKS, service mesh, internal platforms — choose by the job you will do, not by the name</h3>
<p>This course stops at cluster administration. Three directions follow, each answering a different question:</p>
<table><thead><tr><th>Direction</th><th>What it is</th><th>When it is worth learning</th><th>Where to learn</th></tr></thead><tbody>
<tr><td>CKS (Certified Kubernetes Security Specialist)</td><td>A hands-on certification about cluster security: hardening, image supply-chain control, runtime monitoring. You need CKA first (the prerequisite is explained in lesson 12.4)</td><td>A project with security requirements (banking, telecom), or you want the DevSecOps direction</td><td>The <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> and <a href="/courses/devsecops">DevSecOps</a> courses; lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a>. The audit log and Secret encryption of this course (chapter 5) are the first step</td></tr>
<tr><td>Service mesh</td><td>An infrastructure layer that handles communication between services: mTLS encryption, retries, traffic measurement, usually through a proxy next to each pod or per node. Examples: Istio, Linkerd</td><td>When many services talk to each other and you need encryption or observability between them without changing application code. For an app with a few services it is usually not needed yet</td><td>The foundation is NetworkPolicy, CNI and CoreDNS (chapter 6) and the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course; read each project's official docs when a customer project requires one</td></tr>
<tr><td>Internal platform (platform engineering)</td><td>A platform team packages the cluster, CI/CD, config templates and rules into a "paved road" that application teams use self-service</td><td>When many teams share a cluster: standard namespaces, quotas and admission policies (chapters 8 and 11) are the raw material</td><td>The <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (building machines and clusters from code) and <a href="/courses/van-hanh-he-thong-lon">Operating Large Systems</a>; <a href="/courses/incident-response">Incident Response</a> for the on-call and incident side</td></tr>
</tbody></table>
<p>A suggested order for a student about to start an internship: <strong>(1)</strong> repeat building the cluster from zero but with code (Terraform/Ansible) so that everything in the hand-over pack is reproducible; <strong>(2)</strong> take CKA if your goal is a cluster-operations role (lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> explains the order and certificate lifetime); <strong>(3)</strong> CKS or service mesh depending on what your first project needs. Do not learn a service mesh because it is "hot": if your first project does not use one you will forget it before you need it. The overall paths are at the <a href="/roadmap/devops">DevOps roadmap</a> and the <a href="/roadmap/kubernetes">Kubernetes roadmap</a>.</p>
<h3>9. What if…, and real incidents</h3>
<ul>
<li><strong>What if the person covering the shift runs the wrong runbook entry?</strong> That is why each entry begins with <code>symptom</code> (what they see) rather than the cause, each step has <code>expect</code> so they notice "wrong place" at step 1, and a dangerous step demands <code>confirm</code> before typing.</li>
<li><strong>What if the runbook drifts from the cluster after an upgrade?</strong> The <code>last_drill</code> column and the 180-day limit in the checker expose the drift with one word, TRƯỢT (FAIL). Add one line to the upgrade checklist: "re-run every related runbook entry".</li>
<li><strong>What if the only cluster-admin holder resigns?</strong> The sealed emergency entrance is the answer; without one, the last path is to enter the control plane directly with operating-system access and use a kubeconfig on that machine: <code>admin.conf</code>, or <code>super-admin.conf</code> (since kubeadm 1.29 it belongs to <code>system:masters</code> and bypasses RBAC) as the emergency route when the <code>admin.conf</code> binding was deleted or broken. That is why SSH access to the control plane also belongs on the access list.</li>
<li><strong>What if nobody remembers when the last upgrade was?</strong> Read the certificate dates in <code>kubeadm certs check-expiration</code> (kubeadm upgrade renews them, so expiry is about a year after the latest upgrade) and compare with the calendar.</li>
<li><strong>What if a worker reports a certificate error after renewal?</strong> The kubelet rotates its own <em>client</em> certificate (<code>rotateCertificates</code>), so workers usually need no action; the kubelet <em>serving</em> certificate is not rotated unless you enable <code>serverTLSBootstrap</code> and approve the CSRs. RB-02 only renews the control-plane side.</li>
<li><strong>What if the cluster has several control planes (HA)?</strong> <code>kubeadm certs renew</code> only renews on the machine where it runs. Do RB-02 on each control plane, one machine at a time, so an etcd majority and at least one apiserver stay up.</li>
</ul>
<h4>Two real incidents about upgrades</h4>
<p><strong>Reddit, 14/03/2023 ("Pi Day")</strong>: after upgrading a cluster from Kubernetes 1.23 to 1.24, a node label (<code>node-role.kubernetes.io/master</code>) was no longer as before; their Calico configuration relied on that label to select nodes, so it selected wrongly. <strong>Datadog, 08/03/2023</strong>: a systemd patch affected routes managed by Cilium. Both companies published public write-ups; the k8s.af collection gathers the links (link-card at the end). The shared lesson for the hand-over pack: an upgrade calendar is not only dates. Each upgrade step needs (1) a step to read the new version's change notes and review places where configuration depends on small details (labels, names, routes), (2) a rehearsal on a realistic cluster first, (3) a rollback runbook entry that has been drilled. On a self-hosted cluster that mechanism blocks incidents that were "known in advance but nobody read"; it does <em>not</em> block faults that live in what you cannot fully rehearse (real load, real timing).</p>
<p>The third classic is told qualitatively, with no company attached: kubeadm cluster certificates expire after one year, and one morning kubectl reports an x509 error on a cluster that "was running fine". The prevention sits entirely in this pack: a calendar with dates, an alert, and a drilled runbook entry RB-02.</p>
<h3>10. How it is done at a company</h3>
<p>On a self-hosted Kubernetes project (banks, telecom, enterprise customers with their own infrastructure; said qualitatively because every place differs), a hand-over is not a weekend but a process:</p>
<ul>
<li><strong>Configuration in Git, changes through tickets.</strong> The kubeadm config files, add-on manifests and the upgrade calendar live in a repo; touching the control plane needs a change request approved by a second person.</li>
<li><strong>An upgrade rhythm with an owner.</strong> Each minor version is patched for only about a year, so the team has an upgrade calendar, a responsible person and a maintenance window announced to the customer.</li>
<li><strong>etcd backups off the cluster, with periodic restore drills</strong>, and the drill result is recorded (like the <code>last_drill</code> column).</li>
<li><strong>Alerts for certificates near expiry</strong> and runbooks for a NotReady node, slow etcd, certificates; cluster-admin held by only a few people, with an emergency entrance recorded on every opening.</li>
<li><strong>A "walk-along" hand-over:</strong> the receiver is on call with the giver for a few shifts (shadowing), then they swap (the giver watches the receiver handle a drill). Only when the receiver passes the stranger test alone is the hand-over considered done.</li>
<li><strong>Managed clusters (EKS, GKE, AKS):</strong> the provider runs the control plane, but version upgrades, add-ons, quotas, scheduling and access are still the team's job; your runbook shifts its weight to those parts.</li>
</ul>
<h4>How an Intern DevOps meets this in week one</h4>
<p>You will almost surely be the person who <em>receives</em> the documents, not the one who writes them. The valuable moves: (1) follow one runbook entry in a test environment, record where you stumble, and send it to your manager as a fix list; (2) run a state-collecting script (like the one in section 3) to get a "day one" snapshot; (3) ask "when was this entry last drilled". Those three show you read documentation like an engineer, and managers remember it.</p>
<h3>11. What about cuongthai.com, and when does this pay off</h3>
<p>cuongthai.com runs on one VPS with Docker Compose, deployed by the <code>deploy-nha.sh</code> script, with secrets in <code>/opt/…/.env</code> on the VPS. There is no cluster, so no cluster certificates and no minor-version upgrade calendar. But the four items of the pack are <em>still true</em>, only much smaller: the runbook is one page per thing that often breaks (deploy, going back to the old image, full disk); the calendar is a few reminders (TLS certificate expiry at the outer layer and the weekly disk cleanup); access is "who has SSH to the VPS and who knows where the <code>.env</code> file is"; the story is the incident that really happened.</p>
<p>A real example from the operations notes: on 18/08/2026 the backend was built from the wrong Dockerfile (an Alpine/musl base but a glibc Prisma engine); the build was green, the push was green, the swap was green, then the backend restarted endlessly and the API was down with 502 for about seven minutes; the lesson was "a green build does not mean the image runs", so a check was added before pushing. That is exactly a runbook entry: symptom (502), check steps, how to return to the previous image, and a <em>gate</em> instead of luck. The difference from a cluster: here the person covering needs only a Markdown file and SSH access; on a cluster the runbook must also cover things that expire (certificates) and things that can lose the whole ledger (etcd).</p>
<p><strong>When is the whole set worth building?</strong> When a second person must cover for you, or when the infrastructure serves customers under a contract. A VPS + script + one runbook page is enough for one person, and do not build a cluster just to have something to write a runbook for. When to administer a cluster yourself instead of using a managed one: when constraints force data or infrastructure to sit somewhere a cloud provider cannot satisfy (many banking and telecom customers) and the team is ready to take on this package of work; otherwise a managed cluster removes the control plane from your plate.</p>
<h3>12. Exam-style task (a practice exercise — not a leaked real question)</h3>
<p><strong>Task (practice, suggested 8 minutes).</strong> On cp1 of a single-control-plane cluster: (1) save the certificate expiry table to <code>/tmp/han.txt</code>; (2) renew ONLY the apiserver certificate; (3) restart kube-apiserver; (4) print the new expiry date of <code>apiserver.crt</code> with <code>openssl</code> and show that <code>kubectl get nodes</code> still works.</p>
<p><strong>Solution, command by command</strong> (a real exam usually adds cluster context; command technique and doc lookup are in lesson <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Practice task: on cp1 (single control plane). Suggested limit: 8 minutes.
sudo kubeadm certs check-expiration | tee /tmp/han.txt
sudo kubeadm certs renew apiserver
# Restart the apiserver static pod: move the manifest out, wait for the container to vanish, put it back.
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/
until [ -z "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done
sudo mv /tmp/kube-apiserver.yaml /etc/kubernetes/manifests/
until kubectl get nodes &gt;/dev/null 2&gt;&amp;1; do sleep 2; done
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate
sudo kubeadm certs check-expiration | grep -E '^apiserver '
# If you ran "kubeadm certs renew all" instead of apiserver only, admin.conf is re-issued too: copy the kubeconfig again before checking.
# sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code></pre>
<div class="callout warn"><p><strong>Not run in this lesson (the authoring machine has no cluster) — on your VMs you should see:</strong> <code>check-expiration</code> prints a table with a <code>RESIDUAL TIME</code> column; <code>renew apiserver</code> prints a line saying it was renewed; <code>crictl ps --name kube-apiserver -q</code> returns no id, then after the manifest is put back <code>kubectl get nodes</code> works again (the <code>until</code> loop exits); <code>enddate</code> is about a year from today; the final <code>apiserver</code> line shows RESIDUAL TIME of about 365 days. <strong>Done when:</strong> the new <code>notAfter</code> date is later than the one in <code>/tmp/han.txt</code> and kubectl still answers. If your cluster has several control planes, do them one at a time. With <code>renew apiserver</code> only, <code>admin.conf</code> does not change so kubectl keeps working; if you run <code>renew all</code> you must <code>sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code> before checking (the comment at the end of the script).</p></div>
<p>What to remember in the exam: the restart step is where people forget (see the trap in section 4). And if <code>kubectl</code> does not answer midway, do not panic: the apiserver is being rebuilt by the kubelet; the <code>until</code> loop exists to wait for it.</p>
<h3>13. What the interviewer will ask</h3>
<h4>Question 1 (intern/fresher): "What is a runbook? Quickly write one entry for a NotReady node."</h4>
<p><strong>Model answer:</strong> A runbook is a step-by-step how-to for one specific symptom. The NotReady entry has: the symptom (<code>kubectl get nodes</code> shows NotReady), check steps (describe node, kubelet status, journalctl for the kubelet), each with what you must see, a fix step (restart the kubelet if that is the cause), a verification step (node Ready, no Unknown pods left) and an escalation threshold (say after 20 minutes). <strong>Dig deeper:</strong> "Why does each step need an expected-result column?" — without it a newcomer cannot tell whether the command went right. <strong>Common mistake:</strong> a bare command list with no verification and no escalation threshold.</p>
<h4>Question 2 (intern/fresher): "This morning kubectl reports an x509 certificate-expired error. What do you do, and how do you stop it happening again?"</h4>
<p><strong>Model answer:</strong> Run <code>kubeadm certs check-expiration</code> on the control plane to see which ones expired, back up the pki directory, <code>kubeadm certs renew</code> (or <code>all</code>), then restart the control-plane static pods, copy <code>admin.conf</code> back to <code>~/.kube/config</code> (if you use a copy) and verify again; on an HA cluster do it on each control plane. To prevent a repeat: a calendar with expiry dates, an alert some tens of days ahead, and regular upgrades because <code>kubeadm upgrade</code> renews them. <strong>Dig deeper:</strong> "Does the kubelet rotate by itself?" — the kubelet rotates its own client certificate (<code>rotateCertificates</code>); its serving certificate is not rotated unless <code>serverTLSBootstrap</code> is on, and the control-plane certificates are not renewed with it. <strong>Common mistake:</strong> renewing without restarting; or saying "reboot the machine" instead of a concrete command.</p>
<h4>Question 3 (1–2 years): "Tell me about a Kubernetes project you built. Does it run in production?"</h4>
<p><strong>Model answer:</strong> With STAR: context (a three-VM kubeadm cluster to practise administration), my task (the cluster lifecycle), the actions I took (config in Git, off-cluster backup, one minor upgrade, incident drills), results with numbers and a place to verify. Then say it plainly: "This is a lab cluster with no real users." <strong>Dig deeper:</strong> "With one more week, what would you do?" — pick a limit you already named (for example an alert for slow etcd disk) and say how. <strong>Common mistake:</strong> overclaiming to sound impressive, inventing numbers.</p>
<h4>Question 4 (3+ years): "You are moving projects; how do you hand the cluster to another team, and how do you know they can cover it?"</h4>
<p><strong>Model answer:</strong> The pack has the README and Git configuration, drilled runbooks, the calendar (certificates, upgrades, restore drill), the access list including the emergency entrance, the backup location, known debt. The process: they are on call with me for a few shifts, then we swap roles: I watch them handle a drill scenario. I know they can cover when they pass the stranger test alone within the entry's time threshold. <strong>Dig deeper:</strong> "How do you show the customer?" — detection and recovery times in the drill (like lesson 13.3) and each entry's last drill date. <strong>Common mistake:</strong> a one-way document dump that is never verified.</p>
<h3>14. Related knowledge — where to go next</h3>
<ul>
<li>Writing postmortems and blameless culture: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>; the Agile &amp; Teamwork course has an incident-report lesson (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">agl-5-4</a>).</li>
<li>On-call, escalation, role assignment: the <a href="/courses/incident-response">Incident Response</a> course (to be learned in depth there).</li>
<li>Rebuilding the whole pack from code: the <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> course (to be learned in depth there).</li>
<li>Alerts and graphs for the cluster: the <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a> course; the certificate-expiry alert was built in <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a>.</li>
<li>Raft and etcd at the theory level: the <a href="/courses/distributed-systems">Distributed Systems</a> course (to be learned in depth there). For cluster-administration interview questions: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a>.</li>
<li>Managed clusters on AWS (EKS) belong to the AWS DevOps Professional course (in preparation, to be learned in depth there); for one VPS and Compose like cuongthai.com: <a href="/courses/deploy-vps">Deploy to a VPS</a>.</li>
</ul>
<h3>🛠 LabFlow project — step 13.4 (the last step of the running project)</h3>
<p>Package the LabFlow cluster as a <strong>hand-over pack</strong> in a <code>ban-giao/</code> folder of the repo, containing: (1) a one-page <code>README.md</code>; (2) <code>runbook/</code> with at least RB-01 to RB-03 passing checker 01 and having passed the stranger test once; (3) <code>lich/</code> with a calendar file passing checker 03; (4) <code>quyen/</code> with the on-call list and an access review like program 05; (5) the state folder produced by the script <code>01-bao-cao-ban-giao.sh</code>; (6) <code>ke/chuyen.yaml</code> passing checker 04.</p>
<p><strong>Done when:</strong> you hand the repo to a friend who has never seen the cluster; they perform RB-01 on your cluster (after you stop the kubelet on w1) and return to green without asking you; and you can tell the STAR story within a time you measured yourself, with each result pointing at a real file. This is the final deliverable of the course: screenshot the checker failing then passing for your CV, and label it "lab cluster".</p>
<h3>🧪 Practice (15–20 min)</h3>
<div class="callout ok"><ol>
<li>Run <code>node chay/cka-13-4-ban-giao/01-kiem-runbook.mjs</code>. Open <code>runbook/tot/RB-01-node-notready.yaml</code>, delete the whole <code>verify</code> block, run again and see which rule fails; put the block back.</li>
<li>Open <code>lich/nang-cap-tot.yaml</code>, change the two step dates to <code>2027-04-20</code> and <code>2027-06-20</code>, then run <code>node chay/cka-13-4-ban-giao/03-lich-nang-cap.mjs</code>; read the line saying the upgrade date is after the certificate expiry. Then change <code>max_months_on_one_minor</code> to <code>6</code> and see which calendar fails.</li>
<li>Open <code>ke/chuyen-tot.yaml</code>, add the word "production" to one action and run <code>node chay/cka-13-4-ban-giao/04-kiem-star.mjs</code>; see rule S5. Then replace it with your own figures and a source.</li>
<li>On your cluster: run <code>lenh/01-bao-cao-ban-giao.sh</code>, then do the stranger test with <code>lenh/03-nguoi-la.sh</code> while a friend holds RB-01.</li>
</ol><p><strong>Done when:</strong> you see rule L3, a calendar error and S5 fail exactly when you break the files on purpose, all three checkers pass once the files are restored; and your friend brings w1 back to Ready using only RB-01 within the 20-minute threshold.</p></div>
<h3>🗂 Key terms</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hand-over</span><span class="v">Turning what you know into a pack others can read, run and verify: runbook, calendar, access, story.</span></div>
  <div class="kv"><span class="k">Runbook</span><span class="v">A step-by-step document for one symptom: check, fix, verify, escalate.</span></div>
  <div class="kv"><span class="k">Stranger test</span><span class="v">Give one runbook entry to someone who has never seen the cluster, forbid questions, start a timer.</span></div>
  <div class="kv"><span class="k">Escalate</span><span class="v">Call someone with authority or deeper knowledge once the recorded time threshold is passed.</span></div>
  <div class="kv"><span class="k">Break-glass</span><span class="v">A sealed access path opened only when every normal path is blocked, and recorded on every opening.</span></div>
  <div class="kv"><span class="k">Version skew</span><span class="v">The permitted version difference between components: the kubelet is not newer than the apiserver and at most 3 minor versions older.</span></div>
  <div class="kv"><span class="k">STAR (Situation, Task, Action, Result)</span><span class="v">A frame for telling something you did, plus limits and a lesson.</span></div>
  <div class="kv"><span class="k">Service mesh</span><span class="v">An infrastructure layer handling encryption, retries and measurement of communication between services.</span></div>
</div>
<h3>📌 Summary</h3>
<ul>
<li>A hand-over turns knowledge in your head into a checkable pack: runbook, calendar, access, story.</li>
<li>Each runbook step needs a command AND what you must see; a dangerous step needs confirmation and a way back; only a stranger test proves a runbook is usable.</li>
<li>kubeadm client certificates expire after 1 year and each minor version is patched for about 1 year; <code>kubeadm upgrade</code> renews certificates, so a regular upgrade calendar is the best renewal calendar.</li>
<li>After renewing certificates you must restart the static pods; remember to copy the kubeconfig again; deleting an RBAC binding only revokes access that comes from a binding, while a <code>O=system:masters</code> certificate cannot be revoked that way.</li>
<li>Tell the project with STAR, with measured results that have sources, and state the limits plainly (a lab cluster); overclaiming is exposed by a single question.</li>
<li>Learn next by the job you will do: CKS for security, a service mesh when there are many services, an internal platform when many teams share a cluster.</li>
</ul>
<h3>📌 Sources</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">The 1-year lifetime, check-expiration, renew, and when to restart the control plane.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">🔼</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">The one-minor-at-a-time procedure, control plane first then nodes.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">How far each component may differ from the apiserver.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Postmortem Culture: Learning from Failure (Google SRE)</span><span class="lc-sub">The chapter on blameless postmortems; read it to write the "lesson" part of your story.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">A catalogue of real Kubernetes failures, including the Reddit and Datadog write-ups.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">The official CKA exam page: format, curriculum, requirements.</span></span>
</a>
</div>
<div class="ml-vi">
<span class="eyebrow">Chương 13 · Bài 13.4 · Dự án cuối khoá — Bàn giao</span>
<h2>Cụm chỉ thật sự xong khi người khác trực thay được: runbook kiểm bằng người lạ, lịch chứng chỉ và nâng cấp, danh sách quyền, và một bản kể dự án trung thực để đem đi phỏng vấn</h2>
<p class="lead">Bạn đã dựng (13.1), vận hành (13.2) và phá rồi sửa (13.3) cụm LabFlow. Còn một việc mà dự án thật nào cũng có và sách hay bỏ qua: <strong>bàn giao</strong>. Bài này dạy bốn thứ: viết runbook (sổ tay xử lý sự cố) đủ chi tiết để một người chưa từng thấy cụm làm theo được; lập lịch gia hạn chứng chỉ và nâng cấp để không bao giờ bị bất ngờ; rà quyền để biết ai còn chìa khoá; và kể dự án theo khung STAR mà không nói quá. Mỗi thứ có bộ kiểm chạy thật trên tệp của bài, kèm hướng đi tiếp (CKS, service mesh, nền tảng nội bộ).</p>
<div class="callout ok"><p>📦 <strong>Tệp chương trình của bài.</strong> Các chương trình bài này chạy không in hết trên trang. Tải <a href="/tai-lieu/kubernetes-admin-cka-tep-bai.zip" download>gói tệp dùng chung cho cả khoá (zip)</a> một lần, giải nén, mở terminal ở thư mục đó và chạy <code>npm install</code> một lần (cần Node.js 22 trở lên). Lệnh dạng <code>node chay/cka-13-4-ban-giao/…</code> gõ ở thư mục đó; lệnh không có <code>chay/</code> thì vào <code>chay/cka-13-4-ban-giao/</code> rồi gõ.</p></div>
<div class="callout ok"><p>↪ Đã học ở: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-1-dung-cum">13.1 (dựng cụm, nghiệm thu, ghi lệnh thành runbook)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2 (nhịp vận hành: sao lưu ra ngoài, cảnh báo hạn chứng chỉ, nâng một bản minor)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3 (ngày diễn tập, postmortem không đổ lỗi)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-2-gia-han">5.2 (kubeadm certs check-expiration và renew)</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-1-lech-phien-ban">3.1 (chính sách lệch phiên bản)</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2 (nâng cấp bằng kubeadm)</a>. Bài này không dạy lại các lệnh đó; nó xếp chúng vào một gói mà người khác nhận và dùng được.</p></div>
<h3>1. Bức tranh: giao ca trực của một toà nhà</h3>
<p>Ở toà nhà lớn, cuối ca bảo vệ giao ca cho người sau bằng một cuốn sổ và một vòng đi cùng. Sổ ghi: cửa nào hay kẹt, thang máy nào đang sửa, ai có chìa khoá phòng điện, số điện thoại khi có cháy. Người nhận không hỏi lại được vì người giao đã về. Cuốn sổ tốt không phải cuốn dày; nó là cuốn mà <em>người mới đọc xong làm được việc</em>.</p>
<p>Cụm Kubernetes cũng vậy. Bạn đã làm xong cụm và hiểu nó, nhưng hiểu trong đầu thì không bàn giao được. <strong>Bàn giao</strong> (hand-over) là biến cái bạn biết thành thứ người khác đọc, chạy và kiểm được. Bốn món trong gói:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Món 1</span><span class="lz-t">Runbook</span><span class="lz-d">Sổ tay xử lý sự cố: triệu chứng, bước kiểm có kết quả mong đợi, bước sửa, bước xác nhận, khi nào gọi người khác. Kiểm bằng người lạ.</span></div>
  <div class="lz-step"><span class="lz-k">Món 2</span><span class="lz-t">Lịch</span><span class="lz-d">Ngày chứng chỉ hết hạn, ngày nâng cấp từng bản minor, ngày diễn tập khôi phục. Có ngày cụ thể và người nhận việc.</span></div>
  <div class="lz-step"><span class="lz-k">Món 3</span><span class="lz-t">Quyền</span><span class="lz-d">Ai đang giữ cluster-admin, ai trong danh sách trực, người đã rời nhóm còn quyền không, lối vào khẩn cấp ở đâu.</span></div>
  <div class="lz-step"><span class="lz-k">Món 4</span><span class="lz-t">Bản kể</span><span class="lz-d">Cách bạn kể dự án (STAR) với người phỏng vấn: số đo có nguồn, giới hạn nói thẳng.</span></div>
</div>
<p>Nhìn từ vị trí Intern DevOps ở dự án outsourcing: tuần đầu bạn thường <em>nhận</em> bàn giao chứ không giao. Ai đó nói "đây là cụm của khách, đây là wiki". Bạn sẽ thấy ngay chất lượng của wiki đó qua một phép thử đơn giản: làm theo nó có ra việc không. Học viết gói bàn giao tốt là học cách đọc gói bàn giao dở, và biết hỏi đúng câu.</p>
<h3>2. Runbook đủ để người khác trực thay</h3>
<p><strong>Runbook</strong> (sổ tay xử lý sự cố) là tài liệu trả lời câu hỏi "đang có triệu chứng X, tôi làm gì, từng bước". Nó khác tài liệu thiết kế: tài liệu thiết kế giải thích <em>vì sao cụm như vậy</em>, runbook chỉ nói <em>làm gì lúc 2 giờ sáng khi đầu óc không còn minh mẫn</em>. Một mục runbook tốt có tám phần, và mỗi phần chặn một kiểu thất bại:</p>
<table><thead><tr><th>Trường</th><th>Nội dung</th><th>Chặn kiểu thất bại nào</th></tr></thead><tbody>
<tr><td>id, title, severity</td><td>Mã mục, tên theo triệu chứng, mức nghiêm trọng</td><td>Không tìm ra mục đúng trong lúc gấp</td></tr>
<tr><td>owner_role</td><td>VAI nhận việc (không phải tên người)</td><td>Người đó nghỉ phép thì mục vô chủ</td></tr>
<tr><td>symptom (triệu chứng)</td><td>Cái người trực THẤY: cảnh báo, câu lỗi, cột trạng thái</td><td>Mở nhầm mục vì runbook viết theo nguyên nhân mà người trực chưa biết nguyên nhân</td></tr>
<tr><td>steps: run + expect</td><td>Mỗi bước là một lệnh VÀ điều phải thấy nếu đúng</td><td>Chạy lệnh mà không biết kết quả có ổn không</td></tr>
<tr><td>danger, confirm, undo</td><td>Bước nguy hiểm phải có điều kiện xác nhận và cách quay lui</td><td>Sửa một lỗi gây lỗi lớn hơn</td></tr>
<tr><td>verify (xác nhận)</td><td>Lệnh xác nhận sự cố đã hết, có kết quả mong đợi</td><td>Tuyên bố "xong" khi chưa xong</td></tr>
<tr><td>escalate (leo thang)</td><td>Gọi ai, sau bao nhiêu phút</td><td>Một người bí cả giờ mà không dám gọi</td></tr>
<tr><td>last_drill (diễn tập cuối)</td><td>Ngày mục này được diễn tập lần cuối</td><td>Runbook lệch cụm mà không ai biết</td></tr>
</tbody></table>
<p>Quan trọng nhất là cột <code>expect</code>. Một danh sách lệnh trần ("chạy <code>kubectl get nodes</code>") không giúp người mới: họ chạy xong, thấy một bảng, và không biết dòng nào là dấu hiệu. Khi ghi "cột STATUS của node nghi ngờ là NotReady", bạn dạy họ cách đọc. Dưới đây là một mục có thật trong repo của bài, về chứng chỉ sắp hết hạn; bài 13.2 đã dạy cách đo hạn, runbook này nói cách <em>hành động</em> khi thấy báo động:</p>
<pre><code class="language-yaml">id: RB-02
title: Chứng chỉ cụm còn dưới 30 ngày
severity: P2
owner_role: trực nền tảng (on-call platform)
symptom: "Cảnh báo hạn chứng chỉ hoặc kubeadm certs check-expiration có dòng RESIDUAL TIME dưới 30 ngày."
steps:
  - run: sudo kubeadm certs check-expiration
    expect: "Bảng chứng chỉ; xem cột RESIDUAL TIME; ghi chứng chỉ nào sắp hết. Cụm nhiều control plane (HA): làm cả runbook này trên TỪNG control plane, mỗi máy một lần."
  - run: sudo cp -a /etc/kubernetes /root/k8s-truoc-gia-han
    expect: "Có thư mục /root/k8s-truoc-gia-han gồm pki/ và các tệp *.conf (admin.conf, controller-manager.conf, scheduler.conf; kubelet.conf; thêm super-admin.conf nếu có). Đây là bản sao quay lui."
  - run: sudo kubeadm certs renew all
    expect: "Mỗi chứng chỉ in một dòng renewed; kubeadm nhắc cần khởi động lại control plane. Lệnh ghi đè cả pki/ lẫn các tệp *.conf nhúng chứng chỉ."
    danger: true
    confirm: "Có phiếu thay đổi và đã báo kênh trực."
    undo: "sudo cp -a /root/k8s-truoc-gia-han/pki/. /etc/kubernetes/pki/ và sudo sh -c 'cp -a /root/k8s-truoc-gia-han/*.conf /etc/kubernetes/' (dấu * phải do shell root mở, vì /root người thường không đọc được) rồi khởi động lại các static pod control plane."
  - run: "for f in etcd kube-apiserver kube-controller-manager kube-scheduler; do sudo mv /etc/kubernetes/manifests/$f.yaml /tmp/ &amp;&amp; sleep 30 &amp;&amp; sudo mv /tmp/$f.yaml /etc/kubernetes/manifests/; done"
    expect: "Kubelet tạo lại từng static pod; sau mỗi vòng chạy sudo crictl ps để thấy container mới. Cụm một control plane sẽ gián đoạn ngắn."
    danger: true
    confirm: "Chỉ làm trên một control plane mỗi lần."
    undo: "Nếu vòng lặp dừng giữa chừng, đặt lại mọi tệp còn trong /tmp vào /etc/kubernetes/manifests/."
  - run: sudo cp /etc/kubernetes/admin.conf ~/.kube/config
    expect: "Bản kubeconfig của bạn nhận chứng chỉ client mới. Nếu bỏ bước này, ~/.kube/config (đã copy từ admin.conf lúc dựng cụm) vẫn giữ chứng chỉ cũ và kubectl báo x509 dù cụm đã khoẻ."
verify:
  run: sudo kubeadm certs check-expiration &amp;&amp; kubectl get nodes
  expect: "RESIDUAL TIME của mọi chứng chỉ client quay về khoảng một năm; kubectl get nodes chạy được (dùng kubeconfig vừa cập nhật)."
escalate:
  to: trưởng nền tảng (platform lead)
  after_minutes: 30
last_drill: 2026-11-20
drill_ref: "13.2 (cảnh báo hạn chứng chỉ)"</code></pre>
<p>Để ý hai bước <code>danger: true</code>. Gia hạn chứng chỉ ghi đè tệp trong <code>/etc/kubernetes/pki</code> <em>và</em> các kubeconfig nhúng chứng chỉ (<code>/etc/kubernetes/*.conf</code>), và khởi động lại static pod (pod tĩnh do kubelet đọc từ thư mục manifest, không qua apiserver) làm control plane gián đoạn ngắn. Vì vậy mục bắt buộc có bản sao quay lui <em>trước</em> khi sửa (cả thư mục <code>/etc/kubernetes</code>, không chỉ <code>pki/</code>), một bước copy lại kubeconfig sau khi gia hạn, và bước nguy hiểm phải có câu "đã có phiếu thay đổi". Đó là luật của đội mà bộ kiểm dưới đây ép thực hiện.</p>
<h4>Một bộ kiểm cho runbook</h4>
<p>Runbook cũng là mã: nó có thể thiếu trường, để sót chữ "TODO", hoặc dán nhầm token. Chương trình <code>01-kiem-runbook.mjs</code> đọc các tệp YAML ở trên và ở thư mục <code>hong/</code> (một mục viết dở có chủ đích) rồi chấm theo 8 luật L1–L8. Đây là bộ kiểm tự viết của bài, luật là quy ước của đội (ví dụ hạn 180 ngày giữa hai lần diễn tập do bài đặt, không phải chuẩn nào); nó không phải công cụ của Kubernetes.</p>
<pre><code class="language-javascript">// Bộ kiểm runbook: đọc các tệp YAML trong runbook/tot và runbook/hong rồi chấm theo 8 luật.
// Đây là bộ kiểm TỰ VIẾT của bài (không phải công cụ của Kubernetes); luật là quy ước của đội.
import fs from 'node:fs';
import yaml from 'js-yaml';
const D = 'chay/cka-13-4-ban-giao/runbook';
const HOM_NAY = new Date('2026-12-11T00:00:00Z'); // cố định để chạy lại ra cùng kết quả
const NGAY_TOI_DA = 180; // luật của đội: mục runbook phải được diễn tập trong 180 ngày
const BAT_BUOC = ['id', 'title', 'severity', 'owner_role', 'symptom', 'steps', 'verify', 'escalate', 'last_drill'];
const NGUY_HIEM = [/kubeadm reset/, /rm -rf/, /etcdutl snapshot restore/, /kubeadm certs renew/, /mv &#92;/etc&#92;/kubernetes&#92;/manifests/];
const BI_MAT = [/eyJ[A-Za-z0-9_-]{10,}/, /--token=/, /password=/i, /BEGIN [A-Z ]*PRIVATE KEY/];
const trong = (v) =&gt; v === undefined || v === null || String(v).trim() === '';

function kiem(doc, raw) {
  const loi = [];
  for (const k of BAT_BUOC) if (trong(doc[k])) loi.push(&#96;L1 thiếu trường "&#36;{k}"&#96;);
  (doc.steps ?? []).forEach((s, i) =&gt; { if (trong(s.run) || trong(s.expect)) loi.push(&#96;L2 bước &#36;{i + 1} thiếu run hoặc expect&#96;); });
  if (trong(doc.verify?.run) || trong(doc.verify?.expect)) loi.push('L3 verify thiếu run hoặc expect');
  if (trong(doc.escalate?.to) || !(Number(doc.escalate?.after_minutes) &gt; 0)) loi.push('L4 escalate thiếu "to" hoặc after_minutes &gt; 0');
  if (/TODO|&#92;?&#92;?&#92;?|xem sau/i.test(raw)) loi.push('L5 còn chữ TODO / ??? / xem sau');
  for (const re of BI_MAT) if (re.test(raw)) loi.push(&#96;L6 có dấu hiệu bí mật trong tệp (&#36;{re})&#96;);
  (doc.steps ?? []).forEach((s, i) =&gt; {
    if (NGUY_HIEM.some((re) =&gt; re.test(s.run ?? '')) &amp;&amp; !(s.danger === true &amp;&amp; !trong(s.confirm) &amp;&amp; !trong(s.undo))) loi.push(&#96;L7 bước &#36;{i + 1} là lệnh nguy hiểm nhưng thiếu danger/confirm/undo&#96;);
  });
  const ngay = doc.last_drill ? new Date(&#96;&#36;{doc.last_drill}T00:00:00Z&#96;) : null;
  if (ngay &amp;&amp; !Number.isNaN(ngay.getTime())) {
    const tuoi = Math.round((HOM_NAY - ngay) / 86400000);
    if (tuoi &gt; NGAY_TOI_DA) loi.push(&#96;L8 lần diễn tập cuối cách đây &#36;{tuoi} ngày (&gt; &#36;{NGAY_TOI_DA})&#96;);
  } else if (!trong(doc.last_drill)) loi.push('L8 last_drill không phải ngày hợp lệ');
  return loi;
}

console.log('BỘ KIỂM RUNBOOK (tự viết, không phải công cụ Kubernetes) — hôm nay giả định 2026-12-11, hạn diễn tập 180 ngày');
let tong = 0;
for (const nhom of ['tot', 'hong']) {
  console.log(&#96;&#92;n== thư mục &#36;{nhom} ==&#96;);
  for (const f of fs.readdirSync(&#96;&#36;{D}/&#36;{nhom}&#96;).sort()) {
    const raw = fs.readFileSync(&#96;&#36;{D}/&#36;{nhom}/&#36;{f}&#96;, 'utf8');
    const doc = yaml.load(raw, { schema: yaml.CORE_SCHEMA }); // CORE_SCHEMA giữ ngày ở dạng chuỗi
    const loi = kiem(doc, raw);
    tong += loi.length;
    console.log(&#96;&#36;{loi.length ? 'TRƯỢT' : 'ĐẠT  '} &#36;{f} (id &#36;{doc.id}, &#36;{(doc.steps ?? []).length} bước)&#96;);
    for (const l of loi) console.log(&#96;   - &#36;{l}&#96;);
  }
}
console.log(&#96;&#92;ntổng số lỗi: &#36;{tong}&#96;);</code></pre>
<div class="out">BỘ KIỂM RUNBOOK (tự viết, không phải công cụ Kubernetes) — hôm nay giả định 2026-12-11, hạn diễn tập 180 ngày

== thư mục tot ==
ĐẠT   RB-01-node-notready.yaml (id RB-01, 5 bước)
ĐẠT   RB-02-chung-chi-sap-het-han.yaml (id RB-02, 5 bước)
ĐẠT   RB-03-ban-sao-etcd-cu.yaml (id RB-03, 4 bước)

== thư mục hong ==
TRƯỢT RB-09-viet-ve-xau.yaml (id RB-09, 3 bước)
   - L1 thiếu trường "owner_role"
   - L2 bước 2 thiếu run hoặc expect
   - L3 verify thiếu run hoặc expect
   - L4 escalate thiếu "to" hoặc after_minutes &gt; 0
   - L5 còn chữ TODO / ??? / xem sau
   - L6 có dấu hiệu bí mật trong tệp (/eyJ[A-Za-z0-9_-]{10,}/)
   - L6 có dấu hiệu bí mật trong tệp (/--token=/)
   - L7 bước 1 là lệnh nguy hiểm nhưng thiếu danger/confirm/undo
   - L8 lần diễn tập cuối cách đây 705 ngày (&gt; 180)

tổng số lỗi: 9</div>
<p>Ba mục tốt đều qua; mục xấu trượt chín lần. Chú ý các lỗi nó bắt được mà mắt người dễ bỏ qua: thiếu <code>owner_role</code>, một bước không có <code>expect</code>, dòng <code>--token=…</code> dán thẳng vào lệnh (bí mật không bao giờ được nằm trong runbook; xem mục 5), và lệnh <code>kubeadm reset -f</code> xoá cụm mà không có xác nhận hay cách quay lui. (Chạy thật bằng Node trên máy soạn — macOS arm64, Node 26.8.1; kết quả cố định vì ngày "hôm nay" được ghi cứng trong chương trình.)</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Runbook viết bởi người hiểu cụm thì chỉ người hiểu cụm chạy được.</strong> Lỗi kinh điển: bước ghi "kiểm kubelet" mà không nói lệnh nào, hay "sửa chứng chỉ" mà không nói sửa thế nào. Người viết điền khoảng trống bằng trí nhớ nên không thấy khoảng trống. Cách tránh duy nhất đáng tin là bài kiểm người lạ ở mục 3: đưa mục cho người chưa từng thấy cụm, cấm họ hỏi, bấm giờ. Chỗ nào họ khựng lại là chỗ runbook thiếu.</p></div>
<h3>3. Bài kiểm người lạ, và phần còn lại của gói bàn giao</h3>
<p><strong>Bài kiểm người lạ</strong> (stranger test) là cách duy nhất biết runbook dùng được. Trên cụm lab của bạn, một người (bạn cùng nhóm đồ án, hoặc chính bạn sau hai tuần quên bẵng) chỉ cầm đúng một mục, không được hỏi. Người phá chạy đúng một lệnh phá, bấm giờ. Lệnh dưới đây lấy từ lượt 3 của bài 13.3 (dừng kubelet trên w1), nên bạn đã có quy trình hoàn tác:</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Bài kiểm "người lạ": người phá chạy lệnh dưới đây trên w1; người kia chỉ có RB-01, không được hỏi gì.
ssh w1 sudo systemctl stop kubelet
# (bấm giờ; người kia làm theo RB-01 tới bước verify)
# Hoàn tác nếu người kia bí quá 20 phút (ngưỡng escalate của RB-01):
ssh w1 sudo systemctl start kubelet</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> chạy <code>kubectl get nodes</code> sau khi kubelet dừng, w1 sẽ chuyển NotReady sau một khoảng (bạn tự đo, bài không ghi số vì phụ thuộc cấu hình). Người kia làm theo RB-01. <strong>Đạt khi:</strong> họ tới được bước <code>verify</code> và thấy w1 Ready mà không hỏi bạn câu nào, trong dưới 20 phút (ngưỡng escalate của mục). Mỗi chỗ họ khựng: sửa runbook, rồi chạy lại.</p></div>
<h4>Gói bàn giao gồm gì ngoài runbook</h4>
<p>Runbook trả lời "hỏng thì làm gì". Người nhận còn cần biết "cụm này là gì, nằm đâu, ai được vào". Một gói đủ dùng có bảy thứ, đánh số theo thứ tự người nhận cần đọc:</p>
<div class="lz-map">
  <div class="lz-node"><span class="lz-badge">1</span><div class="lz-nbody"><div class="lz-ntitle">README và bản vẽ trong Git</div><div class="lz-nsub">Một trang: cụm có mấy node, IP, phiên bản, nơi đặt tệp cấu hình kubeadm (đã có ở 13.1), cách dựng lại từ số 0.</div></div></div>
  <div class="lz-node"><span class="lz-badge">2</span><div class="lz-nbody"><div class="lz-ntitle">Runbook</div><div class="lz-nsub">Các mục RB-xx đã qua bộ kiểm và bài kiểm người lạ; mỗi mục có ngày diễn tập.</div></div></div>
  <div class="lz-node"><span class="lz-badge">3</span><div class="lz-nbody"><div class="lz-ntitle">Lịch</div><div class="lz-nsub">Hạn chứng chỉ, ngày nâng cấp, ngày diễn tập khôi phục etcd (mục 4).</div></div></div>
  <div class="lz-node"><span class="lz-badge">4</span><div class="lz-nbody"><div class="lz-ntitle">Quyền</div><div class="lz-nsub">Danh sách trực, người giữ cluster-admin, lối vào khẩn cấp (mục 5).</div></div></div>
  <div class="lz-node"><span class="lz-badge">5</span><div class="lz-nbody"><div class="lz-ntitle">Nơi sao lưu</div><div class="lz-nsub">Bản sao etcd nằm ở máy nào, giải mã bằng khoá ở đâu (chỉ nói NƠI cất khoá, không dán khoá), lần khôi phục thử gần nhất.</div></div></div>
  <div class="lz-node"><span class="lz-badge">6</span><div class="lz-nbody"><div class="lz-ntitle">Điều đã biết là còn dở</div><div class="lz-nsub">Nợ kỹ thuật thành thật: "metrics-server chưa bật TLS đầy đủ", "chưa có cảnh báo cho etcd đĩa chậm". Người nhận ghét bất ngờ hơn ghét nợ.</div></div></div>
  <div class="lz-node"><span class="lz-badge">7</span><div class="lz-nbody"><div class="lz-ntitle">Ảnh chụp trạng thái</div><div class="lz-nsub">Đầu ra các lệnh kiểm tại ngày bàn giao, để người nhận so sánh "trước và sau".</div></div></div>
</div>
<p>Thứ cuối cùng làm được bằng một script. Nó chạy các lệnh đọc (không sửa gì) và gom đầu ra vào một thư mục theo ngày, rồi quét xem có lọt khoá riêng hay token không. Quy tắc nền: <strong>gói bàn giao không chứa bí mật</strong>. Nó chứa NƠI cất bí mật.</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Chạy trên cp1 bằng tài khoản có sudo và kubectl đã cấu hình. Gom "ảnh chụp trạng thái" cho gói bàn giao.
set -euo pipefail
OUT="ban-giao-$(date +%F)"
mkdir -p "$OUT"
kubectl version                                  &gt; "$OUT/01-phien-ban.txt"
kubectl get nodes -o wide                        &gt; "$OUT/02-node.txt"
kubectl get --raw='/readyz?verbose'              &gt; "$OUT/03-readyz.txt"
kubectl get pods -A -o wide                      &gt; "$OUT/04-pod.txt"
# Mọi binding trỏ tới role cluster-admin (kể cả kubeadm:cluster-admins), lọc theo roleRef chứ không theo tên.
kubectl get clusterrolebindings -o json | jq -r '.items[] | select(.roleRef.name=="cluster-admin") | [.metadata.name, ([.subjects[]? | .kind+":"+.name] | join(","))] | @tsv' &gt; "$OUT/05-cluster-admin.txt"
sudo kubeadm certs check-expiration              &gt; "$OUT/06-chung-chi.txt"
sudo kubeadm upgrade plan                        &gt; "$OUT/07-nang-cap.txt" 2&gt;&amp;1 || true
sudo ls -l /etc/kubernetes/manifests             &gt; "$OUT/08-manifests.txt"
ls -l /var/backups/etcd | tail -n 5              &gt; "$OUT/09-ban-sao.txt"
# Kiểm lần cuối: gói không được chứa khoá riêng hay token.
if grep -rIlE 'BEGIN [A-Z ]*PRIVATE KEY|eyJ[A-Za-z0-9_-]{10,}' "$OUT"; then echo "SECRET FOUND - remove before sharing"; else echo "no secret pattern found"; fi
ls -l "$OUT"</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> thư mục <code>ban-giao-AAAA-MM-DD</code> có chín tệp từ <code>01-phien-ban.txt</code> đến <code>09-ban-sao.txt</code>; dòng cuối của script in <code>no secret pattern found</code>. Tệp 03 (<code>/readyz?verbose</code>) liệt kê từng kiểm tra của apiserver, mỗi kiểm tra một dòng dạng <code>[+]… ok</code> khi cụm khoẻ; tệp 05 liệt kê mọi binding trỏ tới role <code>cluster-admin</code> (lọc theo <code>roleRef</code> bằng <code>jq</code>, nên có cả <code>kubeadm:cluster-admins</code>), nhưng KHÔNG thấy chứng chỉ <code>O=system:masters</code> như <code>super-admin.conf</code> vì chúng không đi qua binding; tệp 06 là bảng hạn chứng chỉ. <strong>Đạt khi:</strong> chín tệp có nội dung, script không báo <code>SECRET FOUND</code>, và một người khác mở thư mục này đọc được hình dạng cụm trong năm phút.</p></div>
<h3>4. Lịch gia hạn chứng chỉ và nâng cấp: biến "sắp tới" thành ngày cụ thể</h3>
<p>Hai đồng hồ chạy ngầm trong cụm kubeadm. Đồng hồ thứ nhất: chứng chỉ client do kubeadm sinh <strong>hết hạn sau 1 năm</strong> (CA thì mặc định 10 năm; xem trang Certificate Management with kubeadm). Hết hạn là kubectl báo lỗi x509 và các thành phần không nói chuyện được với nhau. Đồng hồ thứ hai: mỗi bản minor của Kubernetes được vá <strong>khoảng một năm</strong>, và dự án duy trì ba nhánh mới nhất; ở một cụm mà ai cũng "để quý sau", cụm đứng yên cho tới khi nằm ngoài vùng được vá. Điểm nối hai đồng hồ: <code>kubeadm upgrade</code> tự gia hạn chứng chỉ, nên một cụm nâng cấp đều đặn thì gần như không bao giờ gặp chứng chỉ hết hạn. Cụm "ổn định quá nên không dám đụng" mới là cụm gặp cả hai.</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">Ngày 0</span><span class="lz-t">Dựng cụm</span><span class="lz-d">Chứng chỉ client có hạn 1 năm tính từ ngày này. Ghi ngày vào lịch, không ghi "một năm sau".</span></div>
  <div class="lz-step"><span class="lz-k">Tháng 10 (tuần ~43)</span><span class="lz-t">Nhắc lần 1</span><span class="lz-d">Luật đội mẫu: còn khoảng 60 ngày (tức khoảng ngày 305 của chứng chỉ 365 ngày) thì tạo phiếu việc, không đợi báo động.</span></div>
  <div class="lz-step"><span class="lz-k">Nâng cấp</span><span class="lz-t">Một bản minor</span><span class="lz-d">Control plane trước, rồi từng worker. kubeadm upgrade gia hạn chứng chỉ, đồng hồ 1 chạy lại từ đầu.</span></div>
  <div class="lz-step"><span class="lz-k">Mỗi quý</span><span class="lz-t">Diễn tập khôi phục</span><span class="lz-d">Lấy bản sao etcd mới nhất, khôi phục ở nơi khác. Ghi last_drill vào runbook.</span></div>
  <div class="lz-step"><span class="lz-k">Liên tục</span><span class="lz-t">Soát phiên bản</span><span class="lz-d">Xem trang releases: cụm đang ở nhánh nào, còn được vá không, bản minor kế tiếp ra chưa.</span></div>
</div>
<p>Bạn sẽ thấy lịch thật ra chỉ là vài dòng YAML. Quan trọng là các ràng buộc kiểm được bằng máy. Trước hết là đọc hạn chứng chỉ thật bằng <code>openssl</code>. Chương trình sau dựng năm chứng chỉ tự ký (không phải chứng chỉ của kubeadm; chỉ mô phỏng cách kubeadm đặt hạn) với ngày cấp khác nhau, đọc <code>notAfter</code> bằng <code>openssl x509 -enddate</code>, hỏi thêm <code>-checkend</code> (openssl tự trả mã lỗi nếu chứng chỉ sẽ hết trong N giây), rồi phân mức và tính hạn chót hành động. <strong>Cần OpenSSL ≥ 3.4</strong> (kiểm bằng <code>openssl version</code>): hai cờ <code>-not_before</code> và <code>-not_after</code> của <code>req -x509</code> chỉ có từ bản đó; macOS (LibreSSL) hay Ubuntu 22.04 (OpenSSL 3.0) sẽ báo <code>unknown option</code>. Đường dự phòng ở ngay sau bảng kết quả.</p>
<pre><code class="language-javascript">// Dựng vài chứng chỉ bằng openssl THẬT (tự ký, trong tmp/) với ngày cấp khác nhau,
// rồi đọc hạn bằng openssl và lập lịch gia hạn. Đây KHÔNG phải chứng chỉ của kubeadm;
// chỉ mô phỏng cách kubeadm đặt hạn (client: 365 ngày, CA: 3650 ngày).
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
const T = 'tmp/cka-13-4-pki';
fs.rmSync(T, { recursive: true, force: true });
fs.mkdirSync(T, { recursive: true });
const DAY = 86400000;
const now = new Date();
const fmt = (d) =&gt; d.toISOString().replace(/[-:T]/g, '').slice(0, 14) + 'Z';
const ssl = (...a) =&gt; execFileSync('openssl', a, { encoding: 'utf8', stdio: ['ignore', 'pipe', 'pipe'] });

// tên, đã cấp cách đây (ngày), hạn hiệu lực (ngày)
const CERTS = [
  ['ca', 100, 3650],
  ['apiserver', 340, 365],
  ['etcd-server', 200, 365],
  ['front-proxy-client', 352, 365],
  ['scheduler.conf', 368, 365],
];
for (const [ten, tuoi, hl] of CERTS) {
  const t = new Date(now - tuoi * DAY), e = new Date(+t + hl * DAY);
  ssl('req', '-x509', '-newkey', 'ec', '-pkeyopt', 'ec_paramgen_curve:prime256v1', '-nodes', '-keyout', &#96;&#36;{T}/&#36;{ten}.key&#96;, '-out', &#96;&#36;{T}/&#36;{ten}.crt&#96;,
    '-subj', &#96;/CN=&#36;{ten}&#96;, '-not_before', fmt(t), '-not_after', fmt(e));
}
const ngayConLai = (ten) =&gt; {
  const dong = ssl('x509', '-in', &#96;&#36;{T}/&#36;{ten}.crt&#96;, '-noout', '-enddate').trim().replace('notAfter=', '');
  const het = new Date(dong);
  return { dong, het, con: Math.floor((het - now) / DAY) };
};
const muc = (c) =&gt; (c &lt; 0 ? 'ĐÃ HẾT HẠN' : c &lt;= 14 ? 'KHẨN' : c &lt;= 30 ? 'CẢNH BÁO' : c &lt;= 60 ? 'NHẮC' : 'OK');
console.log('Chứng chỉ dựng bằng openssl', ssl('version').trim().split(' ').slice(0, 2).join(' '), '— ngưỡng của đội: OK &gt; 60, NHẮC 31-60, CẢNH BÁO 15-30, KHẨN &lt;= 14, âm = đã hết');
console.log('tên                   hết hạn (notAfter)         còn(ngày)  mức         checkend 30 ngày');
let som = null;
for (const [ten] of CERTS) {
  const { dong, het, con } = ngayConLai(ten);
  let ck = 'qua';
  try { ssl('x509', '-in', &#96;&#36;{T}/&#36;{ten}.crt&#96;, '-noout', '-checkend', String(30 * 86400)); } catch { ck = 'SẼ HẾT'; }
  console.log(&#96;&#36;{ten.padEnd(21)} &#36;{dong.padEnd(26)} &#36;{String(con).padStart(8)}   &#36;{muc(con).padEnd(11)} &#36;{ck}&#96;);
  if (!ten.startsWith('ca') &amp;&amp; (!som || het &lt; som.het)) som = { ten, het, con };
}
const hanChot = new Date(+som.het - 30 * DAY);
console.log(&#96;&#92;nChứng chỉ hết sớm nhất (không tính CA): &#36;{som.ten}, còn &#36;{som.con} ngày.&#96;);
console.log(som.con &lt; 0 ? 'Nó ĐÃ hết hạn: đây là việc khẩn, không còn "lịch".' : &#96;Luật đội: gia hạn xong trước hạn 30 ngày ⇒ hạn chót hành động: &#36;{hanChot.toISOString().slice(0, 10)}.&#96;);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<div class="out">Chứng chỉ dựng bằng openssl OpenSSL 4.1.0 — ngưỡng của đội: OK &gt; 60, NHẮC 31-60, CẢNH BÁO 15-30, KHẨN &lt;= 14, âm = đã hết
tên                   hết hạn (notAfter)         còn(ngày)  mức         checkend 30 ngày
ca                    Aug 29 21:18:45 2036 GMT       3549   OK          qua
apiserver             Jan  4 21:18:45 2027 GMT         24   CẢNH BÁO    SẼ HẾT
etcd-server           May 24 21:18:45 2027 GMT        164   OK          qua
front-proxy-client    Dec 23 21:18:45 2026 GMT         12   KHẨN        SẼ HẾT
scheduler.conf        Dec  7 21:18:45 2026 GMT         -4   ĐÃ HẾT HẠN  SẼ HẾT

Chứng chỉ hết sớm nhất (không tính CA): scheduler.conf, còn -4 ngày.
Nó ĐÃ hết hạn: đây là việc khẩn, không còn "lịch".</div>
<p>(Chạy thật trên máy soạn, một lần chạy, đúng ngày 11/12/2026. Hạn tính từ thời điểm chạy nên máy bạn ra số khác; điều cần thấy là các mức phân loại.) Dòng cuối cho bạn bài học thực dụng: <code>scheduler.conf</code> (cấp lâu nhất trong bảng) hết trước, trong khi CA và <code>etcd-server</code> còn rất lâu, vì mỗi chứng chỉ có ngày cấp riêng. Bạn không thể đoán hạn của cả cụm từ một cái; phải xem bảng.</p>
<p>Một lưu ý để khỏi hiểu nhầm: cột tên trong bảng là tên GIẢ cho dễ đọc. <code>scheduler.conf</code> trong cụm thật không phải một tệp <code>.crt</code> riêng mà là tệp kubeconfig có <em>nhúng sẵn</em> chứng chỉ client của scheduler (<code>admin.conf</code> và <code>controller-manager.conf</code> cũng vậy); <code>kubeadm certs check-expiration</code> liệt kê chúng cùng hàng với các tệp <code>.crt</code> trong <code>pki/</code>. Bảng demo chỉ dùng <code>.crt</code> vì <code>openssl x509</code> đọc được thẳng loại tệp đó.</p>
<p><strong>Đường dự phòng khi OpenSSL &lt; 3.4:</strong> <code>-days</code> luôn tính từ hôm nay nên không lùi được ngày cấp; thay vào đó bạn dựng chứng chỉ theo số ngày <em>còn lại</em> (24 ngày trong ví dụ) rồi giữ nguyên phần đọc <code>-enddate</code> và <code>-checkend</code>:</p>
<pre><code class="language-bash">openssl req -x509 -newkey ec -pkeyopt ec_paramgen_curve:prime256v1 -nodes &#92;
  -keyout apiserver.key -out apiserver.crt -subj /CN=apiserver -days 24
openssl x509 -in apiserver.crt -noout -enddate
openssl x509 -in apiserver.crt -noout -checkend 2592000   # 30 ngày; mã thoát 1 nghĩa là sẽ hết</code></pre>
<h4>Kiểm lịch nâng cấp bằng máy</h4>
<p>Kế hoạch nâng cấp hay hỏng ở ba chỗ: nhảy cóc nhiều bản minor, nâng quá muộn so với hạn chứng chỉ, và để một bản minor nằm quá lâu. Đây là tệp lịch mẫu của cụm LabFlow (ngày do bài đặt để minh hoạ):</p>
<pre><code class="language-yaml"># MẪU do bài tự đặt (không phải số liệu thật của ai). Ngày chỉ để minh hoạ.
cum: labflow
today: 2026-12-11
cert:
  issued_or_last_renewed: 2026-04-14   # lần kubeadm sinh/gia hạn gần nhất (= ngày nâng lên 1.35: kubeadm upgrade đã gia hạn)
  validity_days: 365                   # chứng chỉ client do kubeadm sinh: 1 năm (kubernetes.io, kubeadm-certs)
  renew_margin_days: 30                # luật của đội: gia hạn xong trước hạn ít nhất 30 ngày
policy:
  max_months_on_one_minor: 9           # luật của đội, không phải luật Kubernetes
version_since: 2026-04-14             # ngày cụm lên phiên bản minor hiện tại
versions:
  control_plane: "1.35"
  kubelets:
    cp1: "1.35"
    w1: "1.35"
    w2: "1.35"
supported_branches: ["1.37", "1.36", "1.35"]   # đọc trên kubernetes.io/releases ngày 08/12/2026
target: "1.37"
plan:
  - {date: 2026-12-16, hop: "1.35-&gt;1.36", note: "control plane trước, rồi w1, w2"}
  - {date: 2027-02-17, hop: "1.36-&gt;1.37", note: "control plane trước, rồi w1, w2"}
events:
  - {date: 2026-12-16, kind: upgrade}
  - {date: 2027-02-17, kind: upgrade}</code></pre>
<p>Chương trình <code>03-lich-nang-cap.mjs</code> đọc tệp này và tệp <code>nang-cap-hong.yaml</code> (lịch có lỗi). Nó giữ các quy tắc của tài liệu: kubeadm chỉ nâng từng bản minor một; kubelet không được mới hơn kube-apiserver và được cũ hơn tối đa 3 bản minor; kubeadm upgrade gia hạn chứng chỉ. Hai luật còn lại (tối đa 9 tháng trên một minor, gia hạn trước hạn 30 ngày) là quy ước đội. Nó bỏ qua số bản vá, các thành phần khác ngoài kubelet, và ngày phát hành thật của từng bản minor:</p>
<div class="out">MÔ PHỎNG (không phải Kubernetes thật) — quy tắc theo kubernetes.io/releases/version-skew-policy/ và kubeadm-upgrade; ngày trong tệp YAML là MẪU do bài đặt

== labflow (nang-cap-tot.yaml) — hôm nay 2026-12-11, control plane 1.35, đích 1.37 ==
chứng chỉ hết hạn 2027-04-14; hạn chót hành động (trừ 30 ngày): 2027-03-15
ngày        bước         giữa chừng (control plane / kubelet cũ nhất)  chứng chỉ mới hết  ghi chú
2026-12-16  1.35-&gt;1.36  1.36 / 1.35 rồi xong 1.36               2027-12-16         -
2027-02-17  1.36-&gt;1.37  1.37 / 1.36 rồi xong 1.37               2028-02-17         -
việc tiếp theo trên lịch: gia hạn/nâng cấp trước 2028-01-18
KẾT QUẢ: LỊCH HỢP LỆ

== khach-a (nang-cap-hong.yaml) — hôm nay 2026-12-11, control plane 1.35, đích 1.37 ==
chứng chỉ hết hạn 2027-02-03; hạn chót hành động (trừ 30 ngày): 2027-01-04
ngày        bước         giữa chừng (control plane / kubelet cũ nhất)  chứng chỉ mới hết  ghi chú
2027-02-20  1.35-&gt;1.37  1.37 / 1.35 rồi xong 1.37               2028-02-20         -
việc tiếp theo trên lịch: gia hạn/nâng cấp trước 2028-01-21
KẾT QUẢ: LỊCH CÓ LỖI
  - 2027-02-20: 1.35-&gt;1.37 nhảy 2 bản minor — kubeadm chỉ nâng từng bản một
  - 2027-02-20: đã ở minor 1.35 khoảng 12.6 tháng &gt; luật 9 tháng
  - 2027-02-20: SAU ngày chứng chỉ hết hạn (2027-02-03) — kubectl đã báo x509 trước khi tới ngày nâng cấp</div>
<p>Lịch tốt hiển thị cả trạng thái giữa chừng ("1.36 / 1.35" nghĩa là control plane đã lên 1.36 còn kubelet cũ nhất vẫn 1.35, chấp nhận được) lẫn ngày chứng chỉ mới hết. Lịch hỏng bị bắt ba lỗi cùng lúc, và lỗi cuối đáng sợ nhất: ngày nâng cấp rơi vào sau ngày chứng chỉ hết hạn, nghĩa là cụm hỏng trước khi tới lượt nâng. Chi tiết từng bước nâng, thứ tự drain, đo gián đoạn: xem lại <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-2-nang-cap">3.2</a>, <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-3-3-drain-cordon">3.3</a> và <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a>.</p>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Gia hạn chứng chỉ xong rồi quên khởi động lại các static pod.</strong> Chạy <code>kubeadm certs renew</code> chỉ ghi tệp mới ra đĩa. Các thành phần control plane đang chạy vẫn giữ chứng chỉ cũ trong bộ nhớ cho tới khi được khởi động lại (tài liệu kubeadm yêu cầu khởi động lại control plane sau khi gia hạn). Vì thế <code>check-expiration</code> báo đẹp mà hôm sau kubectl vẫn báo x509. Đó là lý do runbook RB-02 có bước khởi động lại riêng, và bước verify kiểm lại bằng <code>check-expiration</code>. <strong>Còn một chỗ nữa hay quên: kubeconfig của chính bạn.</strong> <code>kubeadm certs renew all</code> cấp lại cả <code>admin.conf</code>, <code>controller-manager.conf</code>, <code>scheduler.conf</code> (và <code>super-admin.conf</code> nếu có). Bản <code>~/.kube/config</code> bạn đã copy từ <code>admin.conf</code> lúc dựng cụm vẫn giữ chứng chỉ cũ, nên <code>kubectl</code> còn báo x509 dù cụm đã khoẻ; chạy <code>sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code> rồi mới verify. Vì vậy RB-02 sao lưu cả <code>/etc/kubernetes</code> (không chỉ <code>pki/</code>) và có bước copy kubeconfig. Hai điều cần biết thêm: (1) kubelet tự xoay chứng chỉ <em>client</em> của nó (<code>rotateCertificates</code>, kubeadm bật sẵn), nhưng chứng chỉ <em>serving</em> của kubelet thì không tự xoay trừ khi bật <code>serverTLSBootstrap</code> và duyệt CSR; (2) cụm HA có nhiều control plane thì phải gia hạn và khởi động lại trên TỪNG control plane, lần lượt từng máy.</p></div>
<h3>5. Quyền: ai còn chìa khoá, và vì sao xoá một dòng RBAC chưa đủ</h3>
<p>Bàn giao còn có câu hỏi khó chịu: <em>ai đang có quyền vào cụm này?</em> Với cụm có nhiều người qua tay, danh sách thật thường dài hơn danh sách người nghĩ. Phần RBAC (kiểm soát truy cập theo vai trò) cơ bản đã học ở bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-4-rbac-quan-tri">5.4</a>; ở đây là bài toán rà soát. Chương trình <code>05-quyen-ban-giao.mjs</code> dùng <code>kubectl create clusterrolebinding … --dry-run=client -o yaml</code> (kubectl client thật, không cần cụm) để sinh bốn binding cho người và một binding cho một nhóm, đọc lại bằng js-yaml, rồi đối chiếu với danh sách trực trong <code>quyen/nguoi-truc.yaml</code>. Tên người là giả; việc đối chiếu là bộ kiểm tự viết:</p>
<pre><code class="language-javascript">// Sinh ClusterRoleBinding bằng kubectl client THẬT (--dry-run=client, không cần cụm), đọc lại bằng js-yaml,
// rồi đối chiếu với danh sách trực: ai đang giữ cluster-admin mà không còn trong danh sách?
// Bộ đối chiếu là TỰ VIẾT; đầu vào (tên người) là MẪU giả của bài.
import fs from 'node:fs';
import { execFileSync } from 'node:child_process';
import yaml from 'js-yaml';
const T = 'tmp/cka-13-4-quyen';
fs.mkdirSync(T, { recursive: true });
const env = { ...process.env, KUBECONFIG: 'tmp/kube-trong' };
const kc = (...a) =&gt; execFileSync('kubectl', a, { encoding: 'utf8', env });
console.log('kubectl client:', kc('version', '--client', '-o', 'yaml').split('&#92;n').find((l) =&gt; l.includes('gitVersion')).trim());

const nguoi = ['an@lab.local', 'binh@lab.local', 'dung@lab.local', 'huy@lab.local'];
const tep = [];
for (const n of nguoi) {
  const ten = &#96;cluster-admin-&#36;{n.split('@')[0]}&#96;;
  const y = kc('create', 'clusterrolebinding', ten, '--clusterrole=cluster-admin', &#96;--user=&#36;{n}&#96;, '--dry-run=client', '-o', 'yaml');
  fs.writeFileSync(&#96;&#36;{T}/&#36;{ten}.yaml&#96;, y); tep.push(&#96;&#36;{T}/&#36;{ten}.yaml&#96;);
}
fs.writeFileSync(&#96;&#36;{T}/nhom-masters.yaml&#96;, kc('create', 'clusterrolebinding', 'cluster-admin-nhom-cu', '--clusterrole=cluster-admin', '--group=ops-cu', '--dry-run=client', '-o', 'yaml'));
tep.push(&#96;&#36;{T}/nhom-masters.yaml&#96;);

const roster = yaml.load(fs.readFileSync('chay/cka-13-4-ban-giao/quyen/nguoi-truc.yaml', 'utf8'));
const hopLe = new Set([...roster.nguoi_truc, ...roster.lanh_dao_nen_tang]);
console.log(&#96;&#92;nđọc &#36;{tep.length} ClusterRoleBinding từ kubectl; danh sách trực hợp lệ: &#36;{[...hopLe].join(', ')}&#96;);
let dang = 0, thua = [];
for (const f of tep) {
  const d = yaml.load(fs.readFileSync(f, 'utf8'));
  for (const s of d.subjects ?? []) {
    dang++;
    const ok = s.kind === 'User' &amp;&amp; hopLe.has(s.name);
    const dacBiet = roster.nguoi_da_roi_nhom.includes(s.name) ? '  &lt;- ĐÃ RỜI NHÓM' : s.kind === 'Group' ? '  &lt;- NHÓM: không biết ai ở trong' : ok ? '' : '  &lt;- không có trong danh sách trực';
    console.log(&#96;&#36;{d.metadata.name.padEnd(28)} &#36;{s.kind.padEnd(6)} &#36;{s.name.padEnd(14)} &#36;{ok ? 'giữ' : 'THU HỒI?'}&#36;{dacBiet}&#96;);
    if (!ok) thua.push(d.metadata.name);
  }
}
console.log(&#96;&#92;nChủ thể giữ cluster-admin: &#36;{dang}; hợp lệ: &#36;{dang - thua.length}; cần xem lại: &#36;{thua.length}&#96;);
console.log('Việc cần làm (kubectl delete clusterrolebinding …) chỉ in ra, không chạy:');
for (const t of thua) console.log(&#96;  kubectl delete clusterrolebinding &#36;{t}&#96;);
console.log(&#96;Lối vào khẩn cấp ghi ở: &#36;{roster.khan_cap.ghi_o} (&#36;{roster.khan_cap.tai_khoan})&#96;);
fs.rmSync(T, { recursive: true, force: true });</code></pre>
<div class="out">kubectl client: gitVersion: v1.34.1

đọc 5 ClusterRoleBinding từ kubectl; danh sách trực hợp lệ: an@lab.local, binh@lab.local, chi@lab.local
cluster-admin-an             User   an@lab.local   giữ
cluster-admin-binh           User   binh@lab.local giữ
cluster-admin-dung           User   dung@lab.local THU HỒI?  &lt;- ĐÃ RỜI NHÓM
cluster-admin-huy            User   huy@lab.local  THU HỒI?  &lt;- không có trong danh sách trực
cluster-admin-nhom-cu        Group  ops-cu         THU HỒI?  &lt;- NHÓM: không biết ai ở trong

Chủ thể giữ cluster-admin: 5; hợp lệ: 2; cần xem lại: 3
Việc cần làm (kubectl delete clusterrolebinding …) chỉ in ra, không chạy:
  kubectl delete clusterrolebinding cluster-admin-dung
  kubectl delete clusterrolebinding cluster-admin-huy
  kubectl delete clusterrolebinding cluster-admin-nhom-cu
Lối vào khẩn cấp ghi ở: runbook/khan-cap.md (kubeconfig-khan-cap (niêm phong))</div>
<p>Ba kiểu "dư quyền" xuất hiện: người đã rời nhóm (dòng <code>dung</code>), người chưa từng có trong danh sách (<code>huy</code>), và một <strong>nhóm</strong> mà không ai biết ai ở bên trong, vì danh sách thành viên nằm ở hệ thống danh tính bên ngoài (<code>ops-cu</code>). Dòng cuối nhắc lối vào khẩn cấp (break-glass): một kubeconfig niêm phong, chỉ mở khi mọi đường thường đều tắc, và mỗi lần mở phải được ghi lại. Chương trình chỉ IN các lệnh <code>kubectl delete</code>, không chạy, vì xoá quyền trên cụm thật phải qua phiếu thay đổi. <strong>Giới hạn của phép rà này:</strong> nó chỉ thấy các <em>binding</em> trỏ tới role <code>cluster-admin</code>. Chứng chỉ có <code>O=system:masters</code> không đi qua binding nào nên không hiện ở đây (xem hộp dưới); và script gom trạng thái ở mục 3 lọc theo <code>roleRef</code> bằng <code>jq</code> để bắt được cả binding <code>kubeadm:cluster-admins</code> mà <code>grep</code> theo tên sẽ bỏ sót.</p>
<div class="callout danger"><p><strong>Xoá ClusterRoleBinding thu hồi được quyền chỉ khi quyền đó đến từ binding.</strong> Kubernetes không có cơ chế thu hồi một chứng chỉ client còn hạn, và quyền của chứng chỉ phụ thuộc vào trường <code>O=</code> (nhóm) của nó. Từ kubeadm 1.29: <code>admin.conf</code> thuộc nhóm <code>kubeadm:cluster-admins</code>, nhóm này được gán <code>cluster-admin</code> qua một ClusterRoleBinding, nên xoá binding đó là thu hồi được quyền của mọi kubeconfig kiểu <code>admin.conf</code>. Còn <code>super-admin.conf</code> thuộc nhóm <code>system:masters</code>, nhóm mà apiserver cho qua mọi kiểm tra RBAC: <strong>chứng chỉ có <code>O=system:masters</code> thì không thu hồi được bằng RBAC</strong>, xoá hay sửa binding nào cũng vô ích cho tới khi chứng chỉ hết hạn hoặc bạn xoay CA. Vì thế: không phát kubeconfig dùng chung (nhất là bản có <code>system:masters</code>); cấp danh tính cá nhân hạn ngắn (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-5-3-nguoi-dung-csr">5.3</a>), cho họ quyền qua binding để thu hồi được; và khi nghi lộ chứng chỉ <code>system:masters</code>, xoay khoá theo quy trình của cụm. Đó là lý do mục "Quyền" của gói bàn giao phải ghi <em>cách người ta vào</em>, không chỉ <em>tên người</em>.</p></div>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Dán token hay kubeconfig vào runbook "cho tiện".</strong> Runbook nằm trong Git, wiki, chat, rồi được gửi cho người mới; một token dán vào đó sống lâu hơn mọi kỷ luật bạn đặt ra. Bộ kiểm ở mục 2 bắt dấu hiệu bí mật (luật L6), nhưng luật tốt nhất là runbook chỉ ghi NƠI lấy (vd "kubeconfig khẩn cấp trong két niêm phong, mở theo quy trình"), không ghi giá trị.</p></div>
<h3>6. Kể dự án theo STAR: trung thực nhưng không hạ thấp mình</h3>
<p>Phỏng vấn thực tập DevOps ở công ty outsourcing, bạn sẽ gặp câu "kể về một dự án bạn đã làm". Người nghe nghe khoảng một hai phút rồi đào xuống một chỗ bất kỳ. Khung <strong>STAR</strong> giúp bản kể gọn và dễ đào: <strong>S</strong>ituation (bối cảnh: chuyện gì xảy ra, ở đâu), <strong>T</strong>ask (nhiệm vụ: phần VIỆC CỦA BẠN), <strong>A</strong>ction (hành động: bạn làm những gì, nói "em" chứ không nói "chúng em"), <strong>R</strong>esult (kết quả: có số đo, có nguồn kiểm được). Thêm hai ý của riêng bài này: <em>giới hạn</em> (điều bạn chưa làm) và <em>bài học</em> (điều bạn sẽ làm khác).</p>
<p>Với dự án lab thì "giới hạn" là phần quan trọng nhất, không phải phần xấu hổ. Người phỏng vấn gặp rất nhiều ứng viên viết "vận hành cụm production". Một câu "đây là cụm lab ba máy ảo, chưa có người dùng thật, em đã diễn tập khôi phục etcd và đây là kết quả" nghe thật hơn và khó bị bắt bẻ hơn nhiều. Dưới đây là bản kể của dự án LabFlow ở dạng dữ liệu (để máy kiểm được) và bản kể xấu để so:</p>
<pre><code class="language-yaml"># Bản kể dự án theo STAR. Số đo phải có nguồn (tệp/chương trình trong repo).
ten: Cụm LabFlow tự quản trị
loai_moi_truong: "phòng thí nghiệm: ba máy ảo trên máy cá nhân, không có người dùng thật"
situation: "Nhóm LabFlow chạy app trên Docker Compose; em muốn hiểu cụm Kubernetes tự dựng vận hành ra sao nên dựng một cụm kubeadm ba node (một control plane, hai worker) làm bài thực hành cuối khoá."
task: "Em chịu trách nhiệm cả vòng đời: dựng, nâng một bản minor, sao lưu etcd ra ngoài, diễn tập sự cố, rồi viết runbook để người khác trực thay."
actions:
  - "Em viết tệp cấu hình kubeadm vào Git và dựng cụm từ đó."
  - "Em đặt sao lưu etcd mỗi ngày ra máy khác và tự khôi phục thử một lần."
  - "Em nâng cụm một bản minor theo thứ tự control plane rồi từng worker, drain từng node."
  - "Em phá có kiểm soát bốn kịch bản và viết ba mục runbook từ những lần sửa đó."
results:
  - {noi_dung: "Mỗi mục runbook qua bộ kiểm 8 luật của bài 13.4 và có ngày diễn tập", do: "3 mục RB-01..RB-03", nguon: "chay/cka-13-4-ban-giao/01-kiem-runbook.txt"}
  - {noi_dung: "Có bản khôi phục etcd từ snapshot chạy được trên cụm lab", do: "1 lần khôi phục", nguon: "ghi chép bài 13.3"}
gioi_han: "Đây là cụm lab; em chưa vận hành cụm có người dùng thật hay tải thật."
bai_hoc: "Runbook chỉ đáng tin khi có ngày diễn tập; em đã thêm cột last_drill vào mọi mục."</code></pre>
<p>Chương trình <code>04-kiem-star.mjs</code> áp bảy luật S1–S7 cho cả hai bản: đủ bốn phần; có môi trường và giới hạn; mỗi kết quả có số đo (<code>do</code>) và nguồn (<code>nguon</code>, nếu là đường dẫn thì tệp phải tồn tại trong repo); hành động bắt đầu bằng "Em/Tôi"; không dùng từ dễ nói quá khi môi trường là lab; có bài học; không dài quá 300 âm tiết (con số do bài đặt; hãy tự bấm giờ khi đọc to). Đây là bộ kiểm tự viết, không phải chuẩn phỏng vấn nào; mục đích là bắt ba lỗi hay gặp.</p>
<div class="out">BỘ KIỂM BẢN KỂ STAR (tự viết) — 7 luật S1..S7

ĐẠT   chuyen-tot.yaml — 191 âm tiết (tách theo khoảng trắng), 4 hành động, 2 kết quả

TRƯỢT chuyen-xau.yaml — 40 âm tiết (tách theo khoảng trắng), 2 hành động, 1 kết quả
   - S2 chưa nói môi trường là gì (lab hay có người dùng thật)
   - S2 thiếu "gioi_han": điều em CHƯA làm/chưa biết
   - S3 kết quả 1 thiếu số đo (do) hoặc nguồn kiểm được (nguon)
   - S4 hành động 1 không bắt đầu bằng "Em/Tôi" (ai làm?)
   - S4 hành động 2 không bắt đầu bằng "Em/Tôi" (ai làm?)
   - S5 từ dễ nói quá: "rất tốt"
   - S5 từ dễ nói quá: "tối ưu"
   - S5 từ dễ nói quá: "toàn bộ"
   - S5 từ dễ nói quá: "uptime"
   - S5 từ dễ nói quá: "production"
   - S4 dùng "chúng tôi/chúng em": người nghe không biết phần nào là của bạn
   - S6 thiếu bài học (điều bạn sẽ làm khác)</div>
<p>Bản tốt đạt, và trong đó mỗi kết quả trỏ về một tệp có thật (<code>01-kiem-runbook.txt</code> ở trên). Bản xấu trượt mười hai chỗ: không nói môi trường, "chúng tôi", "uptime", "production", "rất tốt", và kết quả không số, không nguồn. Hãy chú ý một điều: bản xấu ngắn hơn, nghe "kêu" hơn, và nguy hiểm hơn, vì chỉ cần một câu "uptime bao nhiêu phần trăm ạ?" là hết đường lui.</p>
<h4>Cách nói trung thực cho các câu hay nói quá</h4>
<table><thead><tr><th>Câu dễ nói quá</th><th>Câu trung thực nhưng vẫn mạnh</th></tr></thead><tbody>
<tr><td>"Em quản trị cụm production."</td><td>"Em dựng và vận hành một cụm lab ba máy ảo, chưa có người dùng thật; em tập các việc của người quản trị: nâng cấp, sao lưu, khôi phục."</td></tr>
<tr><td>"Hệ thống uptime rất cao."</td><td>"Khi nâng một bản minor em đo gián đoạn bằng chương trình thăm dò (bài 13.2); kết quả của em là [số của bạn], đo trên máy của em."</td></tr>
<tr><td>"Chúng em làm toàn bộ."</td><td>"Phần em làm là…; phần bạn trong nhóm làm là…"</td></tr>
<tr><td>"Em biết Kubernetes."</td><td>"Em làm được các việc này trên cụm kubeadm: … ; em chưa làm được: …"</td></tr>
</tbody></table>
<div class="pitfall co-tieu-de"><p><strong>Bẫy — Điền số cho "đẹp" khi chưa đo.</strong> Trong bản kể chỉ được có số mà bạn chạy ra và chỉ được cho người khác chạy lại. Nếu bạn chưa đo gián đoạn, hãy nói "em chưa đo" và kể cách bạn sẽ đo. Một con số bịa bị lộ chỉ sau một câu hỏi "đo bằng cách nào", và nó kéo theo mất tin với mọi điều đúng bạn đã nói.</p></div>
<h3>7. Mang gì vào phòng phỏng vấn: bằng chứng, không phải lời hứa</h3>
<p>Người phỏng vấn đào theo thứ tự "bạn nói gì → chỉ cho tôi xem → nếu hỏng thì sao". Chuẩn bị sẵn một thư mục (hoặc repo công khai) để bất kỳ câu nào cũng trỏ được vào một thứ có thật. Khung kể cho từng độ dài:</p>
<div class="lz-flow">
  <div class="lz-step"><span class="lz-k">30 giây</span><span class="lz-t">Một câu mở</span><span class="lz-d">"Em dựng và vận hành một cụm kubeadm ba máy ảo để tập việc của quản trị viên cụm." Nói rõ lab ngay từ đầu.</span></div>
  <div class="lz-step"><span class="lz-k">90 giây</span><span class="lz-t">Bản STAR</span><span class="lz-d">Bốn phần S-T-A-R, một kết quả có số đo, một câu giới hạn.</span></div>
  <div class="lz-step"><span class="lz-k">3 phút</span><span class="lz-t">Đào một chỗ</span><span class="lz-d">Chọn sẵn một mục để đào sâu: khôi phục etcd hoặc nâng cấp. Mở runbook và lịch ra chỉ.</span></div>
  <div class="lz-step"><span class="lz-k">Câu hỏi khó</span><span class="lz-t">Nói "chưa"</span><span class="lz-d">Điều chưa biết: nói thẳng, rồi nói bạn sẽ tra ở đâu (trang tài liệu nào) và thử thế nào.</span></div>
</div>
<p>Bảng sau nối câu hỏi hay gặp với thứ có thật trong gói bạn vừa làm:</p>
<table><thead><tr><th>Người phỏng vấn đào</th><th>Bạn chỉ vào</th><th>Bài gốc</th></tr></thead><tbody>
<tr><td>"Cụm bạn nâng cấp thế nào, lỡ hỏng thì sao?"</td><td>Lịch nâng cấp + bộ kiểm lệch phiên bản + mục runbook quay lui</td><td>3.2, 13.2, mục 4 bài này</td></tr>
<tr><td>"Etcd mất thì làm gì?"</td><td>Script sao lưu ra ngoài + biên bản diễn tập khôi phục</td><td>4.2, 4.3, 13.3</td></tr>
<tr><td>"Chứng chỉ cụm hết hạn thì sao?"</td><td>RB-02 + bảng hạn chứng chỉ + cảnh báo</td><td>5.2, 13.2, mục 2 và 4</td></tr>
<tr><td>"Node NotReady làm gì đầu tiên?"</td><td>RB-01 với cột expect</td><td>10.2, mục 2</td></tr>
<tr><td>"Ai có quyền cluster-admin?"</td><td>Danh sách trực + kết quả rà quyền + lối vào khẩn cấp</td><td>5.4, mục 5</td></tr>
<tr><td>"Bạn học được gì sau sự cố?"</td><td>Postmortem không đổ lỗi của ngày diễn tập</td><td>13.3</td></tr>
</tbody></table>
<p>Luyện thêm với người thật: khoá Interview Prep có một bài lab phỏng vấn thử DevOps xoay quanh một buổi diễn tập sự cố, đúng loại câu hỏi ở trên (xem <a href="/courses/interview-prep/learn?lessonSlug=pv-5-5-lab-mock-devops">pv-5-5</a>). Và cách viết postmortem gọn ở khoá Debug có phương pháp: <a href="/courses/debug-co-phuong-phap/learn?lessonSlug=dbg-11-3-postmortem-nho">dbg-11-3</a>.</p>
<h3>8. Học tiếp: CKS, service mesh, nền tảng nội bộ — chọn theo việc bạn sẽ làm, không theo tên gọi</h3>
<p>Khoá này dừng ở quản trị cụm. Ba hướng đi tiếp, mỗi hướng trả lời một câu hỏi khác nhau:</p>
<table><thead><tr><th>Hướng</th><th>Là gì</th><th>Khi nào đáng học</th><th>Học ở đâu</th></tr></thead><tbody>
<tr><td>CKS (Certified Kubernetes Security Specialist)</td><td>Chứng chỉ thực hành về bảo mật cụm: cứng hoá, kiểm soát chuỗi cung ứng ảnh, giám sát lúc chạy. Cần có CKA trước (điều kiện dự thi: xem bài 12.4)</td><td>Dự án có yêu cầu bảo mật (ngân hàng, viễn thông), hoặc bạn muốn đi hướng DevSecOps</td><td>Khoá <a href="/courses/cloud-container-security">Cloud &amp; Container Security</a> và <a href="/courses/devsecops">DevSecOps</a>; bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a>. Audit log và mã hoá Secret của khoá này (chương 5) là bước đầu</td></tr>
<tr><td>Service mesh (lưới dịch vụ)</td><td>Lớp hạ tầng lo việc giao tiếp giữa các service: mã hoá mTLS (TLS hai chiều: cả hai bên cùng xuất trình chứng chỉ), thử lại, đo lường lưu lượng, thường bằng một proxy đặt cạnh mỗi pod hoặc theo node. Ví dụ: Istio, Linkerd</td><td>Khi có nhiều service nói chuyện với nhau và bạn cần mã hoá/quan sát giữa chúng mà không sửa mã ứng dụng. Với một app vài service thì thường chưa cần</td><td>Nền tảng là NetworkPolicy, CNI và CoreDNS (chương 6) và khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>; đọc tài liệu chính thức của từng dự án khi dự án khách hàng yêu cầu</td></tr>
<tr><td>Nền tảng nội bộ (platform engineering)</td><td>Đội nền tảng đóng gói cụm, CI/CD, mẫu cấu hình và quy tắc thành "đường lát sẵn" cho các đội ứng dụng tự phục vụ</td><td>Khi nhiều đội dùng chung cụm: namespace chuẩn, quota, chính sách admission (chương 8, 11) chính là nguyên liệu</td><td>Khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (dựng máy và cụm bằng mã) và <a href="/courses/van-hanh-he-thong-lon">Vận hành hệ thống lớn</a>; <a href="/courses/incident-response">Incident Response</a> cho phần trực và sự cố</td></tr>
</tbody></table>
<p>Gợi ý thứ tự cho một sinh viên sắp OJT: <strong>(1)</strong> lặp lại việc dựng cụm từ số 0 nhưng bằng mã (Terraform/Ansible) để mọi thứ trong gói bàn giao tái tạo được; <strong>(2)</strong> thi CKA nếu mục tiêu là vị trí vận hành cụm (bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-4-cka-ckad-cks">12.4</a> nói rõ thứ tự và hạn của chứng chỉ); <strong>(3)</strong> CKS hoặc service mesh tuỳ dự án đầu tiên của bạn cần gì. Đừng học service mesh vì nó "hot": nếu dự án đầu tiên không dùng thì bạn quên trước khi cần. Lộ trình tổng ở <a href="/roadmap/devops">lộ trình DevOps</a> và <a href="/roadmap/kubernetes">lộ trình Kubernetes</a>.</p>
<h3>9. Nếu… thì sao, và những sự cố thật</h3>
<ul>
<li><strong>Nếu người trực thay chạy nhầm mục runbook?</strong> Đó là lý do mỗi mục bắt đầu bằng <code>symptom</code> (cái họ thấy) chứ không bằng nguyên nhân, mỗi bước có <code>expect</code> để họ nhận ra "không đúng chỗ" ngay ở bước 1, và bước nguy hiểm đòi <code>confirm</code> trước khi gõ.</li>
<li><strong>Nếu runbook lệch cụm sau một lần nâng cấp?</strong> Cột <code>last_drill</code> và hạn 180 ngày trong bộ kiểm làm lệch lộ ra bằng một chữ TRƯỢT. Thêm vào checklist nâng cấp một dòng: "chạy lại từng mục runbook liên quan".</li>
<li><strong>Nếu người duy nhất giữ cluster-admin nghỉ việc?</strong> Lối vào khẩn cấp niêm phong là câu trả lời; còn nếu không có, đường cuối là vào thẳng control plane bằng quyền hệ điều hành và dùng kubeconfig trên máy đó: <code>admin.conf</code>, hoặc <code>super-admin.conf</code> (từ kubeadm 1.29, thuộc nhóm <code>system:masters</code>, qua mặt RBAC) làm lối khẩn cấp khi binding của <code>admin.conf</code> đã bị xoá hay hỏng. Vì thế truy cập SSH vào control plane cũng nằm trong danh sách quyền.</li>
<li><strong>Nếu không ai nhớ đã nâng cấp lần cuối khi nào?</strong> Đọc ngày tạo chứng chỉ trong <code>kubeadm certs check-expiration</code> (kubeadm upgrade gia hạn, nên hạn gần đúng một năm sau lần nâng cấp gần nhất) và so với lịch.</li>
<li><strong>Nếu gia hạn xong mà worker báo lỗi chứng chỉ?</strong> Kubelet tự xoay chứng chỉ <em>client</em> của nó (<code>rotateCertificates</code>), nên thường không cần động vào worker; chứng chỉ <em>serving</em> của kubelet thì không tự xoay trừ khi bật <code>serverTLSBootstrap</code> và duyệt CSR. RB-02 chỉ gia hạn phía control plane.</li>
<li><strong>Nếu cụm có nhiều control plane (HA)?</strong> <code>kubeadm certs renew</code> chỉ gia hạn trên máy nó chạy. Làm RB-02 trên từng control plane, lần lượt từng máy, để luôn còn đủ đa số etcd và ít nhất một apiserver chạy.</li>
</ul>
<h4>Hai sự cố thật về nâng cấp</h4>
<p><strong>Reddit, 14/03/2023 ("Pi Day")</strong>: sau khi nâng cụm từ Kubernetes 1.23 lên 1.24, một nhãn node (<code>node-role.kubernetes.io/master</code>) không còn như trước; cấu hình Calico của họ lại dựa vào nhãn đó để chọn node, nên chọn nhầm. <strong>Datadog, 08/03/2023</strong>: một bản vá của systemd tác động tới các route do Cilium quản lý. Cả hai công ty đều công bố bản tường thuật công khai; kho k8s.af gom các đường dẫn đó (link-card cuối bài). Bài học chung cho gói bàn giao: lịch nâng cấp không chỉ có ngày. Mỗi bước nâng phải có (1) bước đọc ghi chú thay đổi của bản mới và rà những chỗ cấu hình phụ thuộc chi tiết nhỏ (nhãn, tên, route), (2) diễn tập trên cụm giống thật trước, (3) mục runbook quay lui đã diễn tập. Với cụm tự host, cơ chế đó chặn được những sự cố "đã biết trước nhưng không ai đọc"; nó <em>không</em> chặn được lỗi nằm ở thứ bạn không thể diễn tập đầy đủ (tải thật, thời điểm thật).</p>
<p>Chuyện kinh điển thứ ba kể định tính, không gắn công ty: chứng chỉ cụm kubeadm hết hạn sau một năm, và một sáng kubectl báo lỗi x509 trên một cụm "đang chạy tốt". Cách phòng nằm trọn trong gói này: lịch có ngày, cảnh báo, runbook RB-02 đã diễn tập.</p>
<h3>10. Ở công ty làm thế nào</h3>
<p>Ở dự án tự host Kubernetes (ngân hàng, viễn thông, khách hàng doanh nghiệp có hạ tầng riêng; nói định tính vì mỗi nơi một khác), bàn giao không phải một buổi cuối tuần mà là một quy trình:</p>
<ul>
<li><strong>Cấu hình trong Git, thay đổi qua phiếu.</strong> Tệp cấu hình kubeadm, manifest add-on, lịch nâng cấp nằm trong repo; động vào control plane phải có change request được người thứ hai duyệt.</li>
<li><strong>Nhịp nâng cấp có chủ.</strong> Mỗi bản minor chỉ được vá khoảng một năm, nên đội có lịch nâng cấp, người chịu trách nhiệm và cửa sổ bảo trì đã báo trước cho khách.</li>
<li><strong>Sao lưu etcd ra ngoài cụm, có diễn tập khôi phục định kỳ</strong>, và kết quả diễn tập được ghi (như cột <code>last_drill</code>).</li>
<li><strong>Cảnh báo chứng chỉ sắp hết hạn</strong> và runbook cho node NotReady, etcd chậm, chứng chỉ; quyền cluster-admin chỉ vài người, có lối vào khẩn cấp được ghi lại mỗi lần mở.</li>
<li><strong>Giao ca theo kiểu "đi cùng":</strong> người nhận trực cùng người giao một vài ca (shadow), rồi đổi vai (người giao ngồi xem người nhận xử lý một lượt diễn tập). Chỉ khi người nhận tự qua bài kiểm người lạ mới coi là bàn giao xong.</li>
<li><strong>Cụm managed (EKS, GKE, AKS):</strong> nhà cung cấp lo phần control plane, nhưng nâng cấp phiên bản, add-on, quota, lập lịch, quyền vẫn là việc của đội; runbook của bạn chuyển trọng tâm sang các phần đó.</li>
</ul>
<h4>Intern DevOps tuần đầu sẽ gặp cái này thế nào</h4>
<p>Bạn gần như chắc chắn là người <em>nhận</em> tài liệu, không phải người viết. Việc có giá trị: (1) làm theo một mục runbook trên môi trường thử, ghi lại chỗ khựng, gửi lại cho người quản lý như một danh sách sửa; (2) chạy script thu trạng thái (như script ở mục 3) để có ảnh chụp "ngày bắt đầu"; (3) hỏi "mục này diễn tập lần cuối khi nào". Ba việc đó chứng minh bạn đọc tài liệu như một kỹ sư, và nó là điều quản lý nhớ.</p>
<h3>11. Với cuongthai.com thì sao, và khi nào mới đáng làm vậy</h3>
<p>cuongthai.com chạy trên một VPS với Docker Compose, deploy bằng script <code>deploy-nha.sh</code>, bí mật nằm ở <code>/opt/…/.env</code> trên VPS. Không có cụm, nên không có chứng chỉ cụm hay lịch nâng cấp minor. Nhưng bốn món của gói bàn giao <em>vẫn đúng</em>, chỉ nhỏ hơn rất nhiều: runbook là một trang cho từng việc hay hỏng (deploy, quay về ảnh cũ, đĩa đầy); lịch là vài dòng nhắc (hạn chứng chỉ TLS ở lớp ngoài và việc dọn đĩa hằng tuần); quyền là "ai có SSH vào VPS và ai biết file <code>.env</code> ở đâu"; bản kể là câu chuyện sự cố đã xảy ra.</p>
<p>Ví dụ có thật trong tài liệu vận hành: ngày 18/08/2026 backend dựng nhầm Dockerfile (nền Alpine/musl nhưng engine Prisma bản glibc), build xanh, đẩy xanh, tráo xanh rồi backend khởi động lại vô tận, API chết 502 khoảng bảy phút; bài học là "build xanh không có nghĩa là ảnh chạy được" nên thêm chốt kiểm trước khi đẩy. Đó chính là một mục runbook: triệu chứng (502), bước kiểm, cách quay lại ảnh trước, và <em>chốt kiểm</em> thay cho sự may mắn. Khác biệt với cụm: ở đây người trực thay chỉ cần một file Markdown và quyền SSH; ở cụm, runbook phải bao thêm những thứ có hạn (chứng chỉ) và thứ có thể mất cả sổ cái (etcd).</p>
<p><strong>Khi nào mới đáng dựng cả bộ này?</strong> Khi có người thứ hai phải trực thay bạn, hoặc khi hạ tầng phục vụ khách có hợp đồng. Một VPS + script + một trang runbook là đủ cho một người, và đừng dựng cụm chỉ để có thứ để viết runbook. Khi nào nên tự quản trị cụm thay vì dùng managed: khi có ràng buộc buộc dữ liệu hoặc hạ tầng nằm ở nơi nhà cung cấp cloud không đáp ứng (nhiều khách hàng ngân hàng, viễn thông) và đội đã sẵn sàng nhận gói việc này; còn lại cụm managed bớt cho bạn phần control plane.</p>
<h3>12. Tác vụ kiểu đề thi (bài tập luyện — không phải đề thật)</h3>
<p><strong>Đề (luyện, gợi ý 8 phút).</strong> Trên cp1 của cụm một control plane: (1) lưu bảng hạn chứng chỉ vào <code>/tmp/han.txt</code>; (2) gia hạn RIÊNG chứng chỉ apiserver; (3) khởi động lại kube-apiserver; (4) in ngày hết hạn mới của <code>apiserver.crt</code> bằng <code>openssl</code> và chứng minh <code>kubectl get nodes</code> vẫn chạy.</p>
<p><strong>Lời giải từng lệnh</strong> (đề thi thật thường cho thêm bối cảnh cụm; kỹ thuật dùng lệnh và tra tài liệu xem bài <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-2-meo-thi">12.2</a>):</p>
<pre><code class="language-bash">#!/usr/bin/env bash
# Tác vụ luyện: trên cp1 (cụm một control plane). Giới hạn gợi ý 8 phút.
sudo kubeadm certs check-expiration | tee /tmp/han.txt
sudo kubeadm certs renew apiserver
# Khởi động lại static pod apiserver: dời manifest ra, chờ container biến mất, đặt lại.
sudo mv /etc/kubernetes/manifests/kube-apiserver.yaml /tmp/
until [ -z "$(sudo crictl ps --name kube-apiserver -q)" ]; do sleep 2; done
sudo mv /tmp/kube-apiserver.yaml /etc/kubernetes/manifests/
until kubectl get nodes &gt;/dev/null 2&gt;&amp;1; do sleep 2; done
sudo openssl x509 -in /etc/kubernetes/pki/apiserver.crt -noout -enddate
sudo kubeadm certs check-expiration | grep -E '^apiserver '
# Nếu bạn chạy "kubeadm certs renew all" thay vì chỉ apiserver, admin.conf cũng được cấp lại: copy lại kubeconfig rồi mới kiểm.
# sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code></pre>
<div class="callout warn"><p><strong>Chưa chạy trong bài (máy soạn không có cụm) — trên máy ảo của bạn, cần thấy:</strong> <code>check-expiration</code> in bảng có cột <code>RESIDUAL TIME</code>; <code>renew apiserver</code> in một dòng báo đã gia hạn; <code>crictl ps --name kube-apiserver -q</code> không còn id nào rồi sau khi đặt manifest lại thì <code>kubectl get nodes</code> chạy lại được (vòng <code>until</code> thoát); <code>enddate</code> là khoảng một năm kể từ hôm nay; dòng <code>apiserver</code> cuối cùng cho thấy RESIDUAL TIME khoảng 365 ngày. <strong>Đạt khi:</strong> ngày <code>notAfter</code> mới hơn ngày trong <code>/tmp/han.txt</code> và kubectl vẫn trả lời. Nếu cụm của bạn có nhiều control plane, làm lần lượt từng máy. Chỉ <code>renew apiserver</code> thì <code>admin.conf</code> không đổi nên kubectl vẫn dùng được; nếu bạn chạy <code>renew all</code> thì phải <code>sudo cp /etc/kubernetes/admin.conf ~/.kube/config</code> trước khi kiểm (dòng chú thích cuối script).</p></div>
<p>Điểm cần nhớ khi thi: bước khởi động lại là chỗ người ta quên (xem bẫy ở mục 4). Và nếu <code>kubectl</code> không trả lời giữa chừng, đừng hoảng: apiserver đang được kubelet dựng lại; vòng <code>until</code> tồn tại để chờ.</p>
<h3>13. Phỏng vấn viên sẽ hỏi</h3>
<h4>Câu 1 (intern/fresher): "Runbook là gì? Viết nhanh một mục cho node NotReady."</h4>
<p><strong>Trả lời mẫu:</strong> Runbook là sổ tay từng bước cho một triệu chứng cụ thể. Mục NotReady có: triệu chứng (<code>kubectl get nodes</code> báo NotReady), bước kiểm (describe node, trạng thái kubelet, journalctl kubelet), mỗi bước kèm điều phải thấy, bước sửa (khởi động lại kubelet nếu đó là nguyên nhân), bước xác nhận (node Ready, không còn pod Unknown), và ngưỡng gọi người (ví dụ sau 20 phút). <strong>Đào sâu:</strong> "Vì sao mỗi bước cần cột kết quả mong đợi?" — vì không có nó người mới không biết lệnh đã chạy đúng hay chưa. <strong>Lỗi hay gặp:</strong> liệt kê lệnh trần, không có xác nhận và không có ngưỡng leo thang.</p>
<h4>Câu 2 (intern/fresher): "Sáng nay kubectl báo lỗi x509 về chứng chỉ hết hạn. Làm gì, và làm sao để không lặp lại?"</h4>
<p><strong>Trả lời mẫu:</strong> Chạy <code>kubeadm certs check-expiration</code> trên control plane để xem cái nào hết, sao lưu thư mục pki, <code>kubeadm certs renew</code> (hoặc <code>all</code>), rồi khởi động lại các static pod control plane, copy lại <code>admin.conf</code> vào <code>~/.kube/config</code> (nếu bạn dùng bản copy) và xác nhận lại; cụm HA thì làm trên từng control plane. Để không lặp lại: có lịch ghi ngày hết hạn, cảnh báo trước vài chục ngày, và nâng cấp đều đặn vì <code>kubeadm upgrade</code> tự gia hạn. <strong>Đào sâu:</strong> "Kubelet có tự xoay không?" — kubelet tự xoay chứng chỉ client của chính nó (<code>rotateCertificates</code>); chứng chỉ serving của kubelet không tự xoay trừ khi bật <code>serverTLSBootstrap</code>, và các chứng chỉ control plane không được gia hạn theo. <strong>Lỗi hay gặp:</strong> gia hạn xong không khởi động lại; hoặc nói "khởi động lại máy" thay vì lệnh cụ thể.</p>
<h4>Câu 3 (1–2 năm): "Kể cho tôi một dự án Kubernetes bạn làm. Cái đó chạy production chưa?"</h4>
<p><strong>Trả lời mẫu:</strong> Theo STAR: bối cảnh (cụm kubeadm ba máy ảo để tập việc quản trị), việc của tôi (vòng đời cụm), các hành động tôi làm (cấu hình trong Git, sao lưu ra ngoài, nâng một bản minor, diễn tập sự cố), kết quả có số và có nơi kiểm. Rồi nói thẳng: "Đây là cụm lab, chưa có người dùng thật." <strong>Đào sâu:</strong> "Nếu có thêm một tuần bạn làm gì?" — chọn một giới hạn đã nêu (ví dụ cảnh báo etcd đĩa chậm) và nói cách làm. <strong>Lỗi hay gặp:</strong> nói quá để nghe "kêu", bịa số.</p>
<h4>Câu 4 (3+ năm): "Bạn chuyển dự án; bàn giao cụm cho đội khác thế nào, và làm sao biết họ trực được?"</h4>
<p><strong>Trả lời mẫu:</strong> Gói gồm README và cấu hình trong Git, runbook đã diễn tập, lịch (chứng chỉ, nâng cấp, diễn tập khôi phục), danh sách quyền gồm lối vào khẩn cấp, nơi sao lưu, nợ kỹ thuật đã biết. Quy trình: họ trực cùng tôi vài ca, rồi đảo vai: tôi xem họ xử lý một kịch bản diễn tập. Biết họ trực được khi họ qua bài kiểm người lạ một mình, trong ngưỡng thời gian của mục. <strong>Đào sâu:</strong> "Đo thế nào cho khách thấy?" — thời gian phát hiện và khôi phục trong buổi diễn tập (như bài 13.3), và ngày diễn tập cuối của từng mục. <strong>Lỗi hay gặp:</strong> bàn giao bằng một tài liệu gửi một chiều, không kiểm.</p>
<h3>14. Kiến thức liên quan — đi tiếp đâu</h3>
<ul>
<li>Viết postmortem và văn hoá không đổ lỗi: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-3-dien-tap-su-co">13.3</a>; khoá Agile &amp; Teamwork có bài báo cáo sau sự cố (<a href="/courses/agile-teamwork/learn?lessonSlug=agl-5-4-postmortem">agl-5-4</a>).</li>
<li>Trực sự cố, leo thang, phân vai: khoá <a href="/courses/incident-response">Incident Response</a> (sẽ học kỹ ở đó).</li>
<li>Dựng lại cả gói bằng mã: khoá <a href="/courses/infrastructure-as-code">Infrastructure as Code</a> (sẽ học kỹ ở đó).</li>
<li>Cảnh báo và đồ thị cho cụm: khoá <a href="/courses/observability-monitoring">Observability &amp; Monitoring</a>; cảnh báo hạn chứng chỉ đã làm ở <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-13-2-van-hanh">13.2</a>.</li>
<li>Raft và etcd ở mức lý thuyết: khoá <a href="/courses/distributed-systems">Distributed Systems</a> (sẽ học kỹ ở đó). Ôn câu hỏi phỏng vấn quản trị cụm: <a href="/courses/kubernetes-admin-cka/learn?lessonSlug=cka-12-3-cau-hoi">12.3</a>.</li>
<li>Cụm managed trên AWS (EKS) nằm trong khoá AWS DevOps Professional (đang soạn, sẽ học kỹ ở đó); với một VPS và Compose như cuongthai.com: <a href="/courses/deploy-vps">Deploy lên VPS</a>.</li>
</ul>
<h3>🛠 Dự án LabFlow — bước 13.4 (bước cuối của dự án xuyên suốt)</h3>
<p>Đóng gói cụm LabFlow thành <strong>gói bàn giao</strong> trong thư mục <code>ban-giao/</code> của repo, gồm: (1) <code>README.md</code> một trang; (2) <code>runbook/</code> với ít nhất RB-01 đến RB-03 qua bộ kiểm 01 và đã qua bài kiểm người lạ một lần; (3) <code>lich/</code> với tệp lịch qua bộ kiểm 03; (4) <code>quyen/</code> với danh sách trực và kết quả rà quyền như bộ 05; (5) thư mục trạng thái do script <code>01-bao-cao-ban-giao.sh</code> sinh; (6) <code>ke/chuyen.yaml</code> qua bộ kiểm 04.</p>
<p><strong>Đạt khi:</strong> bạn đưa repo cho một người bạn chưa từng thấy cụm; họ làm RB-01 trên cụm của bạn (sau khi bạn dừng kubelet w1) và về xanh không hỏi bạn; và bạn kể được bản STAR trong thời gian bạn tự bấm giờ, có mỗi kết quả trỏ về một tệp có thật. Đây là sản phẩm cuối của khoá: chụp màn hình bộ kiểm trượt rồi đạt cho CV, ghi rõ "cụm lab".</p>
<h3>🧪 Thực hành (15–20 phút)</h3>
<div class="callout ok"><ol>
<li>Chạy <code>node chay/cka-13-4-ban-giao/01-kiem-runbook.mjs</code>. Mở <code>runbook/tot/RB-01-node-notready.yaml</code>, xoá cả khối <code>verify</code>, chạy lại và xem luật nào trượt; trả khối lại.</li>
<li>Mở <code>lich/nang-cap-tot.yaml</code>, đổi ngày hai bước thành <code>2027-04-20</code> và <code>2027-06-20</code> rồi chạy <code>node chay/cka-13-4-ban-giao/03-lich-nang-cap.mjs</code>; đọc dòng báo ngày nâng cấp sau hạn chứng chỉ. Sau đó đổi <code>max_months_on_one_minor</code> thành <code>6</code> và xem lịch nào trượt.</li>
<li>Mở <code>ke/chuyen-tot.yaml</code>, thêm chữ "production" vào một hành động rồi chạy <code>node chay/cka-13-4-ban-giao/04-kiem-star.mjs</code>; xem luật S5. Sau đó thay bằng số liệu của bạn kèm nguồn.</li>
<li>Trên cụm của bạn: chạy <code>lenh/01-bao-cao-ban-giao.sh</code>, rồi làm bài kiểm người lạ bằng <code>lenh/03-nguoi-la.sh</code> với một người bạn cầm RB-01.</li>
</ol><p><strong>Đạt khi:</strong> bạn thấy đúng các luật L3, một lỗi lịch và S5 trượt khi bạn cố ý làm hỏng, trả tệp về thì cả ba bộ kiểm báo đạt; và người bạn đưa w1 về Ready chỉ bằng RB-01 trong ngưỡng 20 phút.</p></div>
<h3>🗂 Thuật ngữ trong bài</h3>
<div class="kv-grid">
  <div class="kv"><span class="k">Hand-over (bàn giao)</span><span class="v">Biến điều bạn biết thành gói người khác đọc, chạy và kiểm được: runbook, lịch, quyền, bản kể.</span></div>
  <div class="kv"><span class="k">Runbook (sổ tay xử lý sự cố)</span><span class="v">Tài liệu từng bước cho một triệu chứng: kiểm, sửa, xác nhận, leo thang.</span></div>
  <div class="kv"><span class="k">Stranger test (bài kiểm người lạ)</span><span class="v">Đưa một mục runbook cho người chưa từng thấy cụm, cấm hỏi, bấm giờ.</span></div>
  <div class="kv"><span class="k">Escalate (leo thang)</span><span class="v">Gọi người có thẩm quyền hoặc hiểu sâu hơn khi vượt ngưỡng thời gian đã ghi.</span></div>
  <div class="kv"><span class="k">Break-glass (lối vào khẩn cấp)</span><span class="v">Quyền niêm phong chỉ mở khi mọi đường thường tắc, mỗi lần mở đều được ghi lại.</span></div>
  <div class="kv"><span class="k">Version skew (lệch phiên bản)</span><span class="v">Chênh lệch phiên bản cho phép giữa các thành phần: kubelet không mới hơn apiserver, cũ hơn tối đa 3 minor.</span></div>
  <div class="kv"><span class="k">STAR (bối cảnh–nhiệm vụ–hành động–kết quả)</span><span class="v">Khung kể một việc đã làm, thêm giới hạn và bài học.</span></div>
  <div class="kv"><span class="k">Service mesh (lưới dịch vụ)</span><span class="v">Lớp hạ tầng lo mã hoá, thử lại và đo lường giao tiếp giữa các service.</span></div>
</div>
<h3>📌 Tóm tắt</h3>
<ul>
<li>Bàn giao là biến kiến thức trong đầu thành gói kiểm được: runbook, lịch, quyền, bản kể.</li>
<li>Mỗi bước runbook cần lệnh VÀ điều phải thấy; bước nguy hiểm cần xác nhận và cách quay lui; chỉ bài kiểm người lạ mới chứng minh runbook dùng được.</li>
<li>Chứng chỉ client của kubeadm hết hạn sau 1 năm, mỗi minor chỉ được vá khoảng 1 năm; <code>kubeadm upgrade</code> gia hạn chứng chỉ nên lịch nâng cấp đều đặn là lịch gia hạn tốt nhất.</li>
<li>Gia hạn chứng chỉ xong phải khởi động lại các static pod; nhớ copy lại kubeconfig; xoá binding RBAC chỉ thu hồi được quyền đến từ binding, còn chứng chỉ <code>O=system:masters</code> thì không.</li>
<li>Kể dự án theo STAR với số đo có nguồn và nói thẳng giới hạn (cụm lab); nói quá chỉ cần một câu hỏi là lộ.</li>
<li>Học tiếp theo việc bạn sẽ làm: CKS cho bảo mật, service mesh khi có nhiều service, nền tảng nội bộ khi nhiều đội dùng chung cụm.</li>
</ul>
<h3>📌 Nguồn học</h3>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-certs/" target="_blank" rel="noopener">
  <span class="lc-ico">📜</span>
  <span class="lc-body"><span class="lc-title">Certificate Management with kubeadm</span><span class="lc-sub">Hạn 1 năm, check-expiration, renew và khi nào phải khởi động lại control plane.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/docs/tasks/administer-cluster/kubeadm/kubeadm-upgrade/" target="_blank" rel="noopener">
  <span class="lc-ico">🔼</span>
  <span class="lc-body"><span class="lc-title">Upgrading kubeadm clusters</span><span class="lc-sub">Quy trình nâng từng bản minor, thứ tự control plane rồi node.</span></span>
</a>
<a class="link-card" href="https://kubernetes.io/releases/version-skew-policy/" target="_blank" rel="noopener">
  <span class="lc-ico">📐</span>
  <span class="lc-body"><span class="lc-title">Version Skew Policy</span><span class="lc-sub">Thành phần nào được lệch phiên bản bao nhiêu so với apiserver.</span></span>
</a>
<a class="link-card" href="https://sre.google/sre-book/postmortem-culture/" target="_blank" rel="noopener">
  <span class="lc-ico">📖</span>
  <span class="lc-body"><span class="lc-title">Postmortem Culture: Learning from Failure (Google SRE)</span><span class="lc-sub">Chương về postmortem không đổ lỗi, đọc để viết mục "bài học" trong bản kể của bạn.</span></span>
</a>
<a class="link-card" href="https://k8s.af/" target="_blank" rel="noopener">
  <span class="lc-ico">🧯</span>
  <span class="lc-body"><span class="lc-title">Kubernetes Failure Stories (k8s.af)</span><span class="lc-sub">Danh mục các sự cố Kubernetes thật, gồm bản tường thuật của Reddit và Datadog.</span></span>
</a>
<a class="link-card" href="https://training.linuxfoundation.org/certification/certified-kubernetes-administrator-cka/" target="_blank" rel="noopener">
  <span class="lc-ico">🎓</span>
  <span class="lc-body"><span class="lc-title">Certified Kubernetes Administrator (CKA)</span><span class="lc-sub">Trang chính thức của kỳ thi CKA: hình thức, đề cương, điều kiện.</span></span>
</a>
</div>
`,
    },
  ],
};
